import { DurableObject } from 'cloudflare:workers';

// אישורי הגעה ולוח מעקב למחולל ההזמנות לכל אירוע (/kelim/eruim/hazmana/) – Cloudflare Worker + KV.
// נפרד משרת הברית של המוהל (tools/rsvp-worker), שלא משתנה.
// פרטי האירוע במפתח KV אחד, ונמחקים מעצמם 30 יום אחרי האירוע.
// התשובות ב-Durable Object של האירוע, רשומה לכל תשובה: ב-KV שתי תשובות באותו רגע דרסו זו את זו.
// תשובות ישנות שנשארו ב-KV (ev.answers) רק נקראות ומתמזגות.
// רשימת המוזמנים המשותפת (שמות, טלפונים, צדדים, שיוכים) ב-Durable Object לכל אירוע (GuestList):
// עקביות מלאה כששני בני הזוג עורכים, נגישה רק עם טוקן הניהול, ונמחקת ב-alarm באותו מועד.
//
// ציבורי:
//   POST /ev                    {d}                      -> {id, tok}   יצירת אירוע (tok = טוקן ניהול, נשמר רק כ-hash)
//   GET  /ev/:id                                         -> {d}         פרטי האירוע לדף האורחים
//   POST /ev/:id/rsvp           {n, c, ok, note, aid?, g?, s?} -> {aid}     אישור הגעה (aid נשמר בטלפון של האורח כדי לעדכן)
//                               ok: 1 מגיעים, 0 לא, 2 אולי (מגרסה 2). g: קוד המוזמן מהקישור האישי. s: צד (1/2) מקישור של צד
// ניהול (?t=<tok>):
//   GET  /ev/:id/admin                                   -> האירוע עם כל התשובות
//   POST /ev/:id/update         {d}                      -> {ok}
//   POST /ev/:id/delete                                  -> {ok}        מחיקה מיידית
//   GET  /ev/:id/list                                    -> {v, sides, g}  רשימת המוזמנים המשותפת
//   POST /ev/:id/list           {ops:[...]}              -> {v, sides, g}  פעולות add / del / set / side שמתמזגות בשרת
//
// תמונת ההזמנה (ציבורית למי שיש לו את הקישור, נמחקת עם האירוע):
//   POST /ev/:id/image?t=<tok>  (גוף: JPEG)              -> {img}       העלאה / החלפה
//   POST /ev/:id/image?t=<tok>&og=1                      -> {img}       תמונה ריבועית לתצוגה המקדימה (אחרי ההעלאה)
//   POST /ev/:id/noimage?t=<tok>                         -> {ok}        הסרה
//   GET  /img/:id.jpg                                    -> התמונה
//   GET  /i/:id?s=&g=&n=|h=&v=h                          -> דף קטן עם תצוגה מקדימה לווטסאפ (og) שמעביר לדף האורח
//
// KV: ev:<id> -> האירוע (JSON) · img:<id> -> תמונת ההזמנה · rl:<ip>:<kind> -> מונה לקצב
const ORIGINS = ['https://gilad-rachamim.github.io', 'https://hakelim.com', 'https://www.hakelim.com'];
// rsvp/create גבוהים כי בחתונה הרבה אורחים עונים מאותה רשת (אולם, בית כנסת)
const LIM = { name: 60, note: 200, field: 140, answers: 1500, count: 30, create: 8, rsvp: 60, windowSec: 600 };
const KINDS = ['chatuna', 'bar-mitzva', 'bat-mitzva', 'erusin', 'china', 'sheva-brachot', 'yom-huledet', 'chalake', 'sefer-torah', 'chanukat-bayit'];
const PUB = ['k', 'vr', 'nm1', 'nm2', 'p1', 'p2', 'fam', 'gp', 'host', 'age', 'lzn', 'dt', 'tm', 't2', 'pl', 'pl2', 'ad', 'a_dt', 'a_par', 'a_pl', 'fm', 'vs', 'op', 'fr', 'end', 'st', 'nobsd'];
const KEEP_DAYS = 30;
const LIST = { guests: 1500, ops: 2000, phone: 24, side: 30 };
const IMG_MAX = 600 * 1024;
const SITE = 'https://hakelim.com';
const OG_FALLBACK = { url: SITE + '/assets/og-ishurim-hazmana.jpg?v=1', w: 1200, h: 630 };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req.headers.get('Origin') || '', env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      const pic = url.pathname.match(/^\/img\/([a-z0-9]{6,12})(-og)?\.jpg$/);
      const inv = url.pathname.match(/^\/i\/([a-z0-9]{6,12})\/?$/);
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (pic) return await getImage(pic[1], !!pic[2], env);
        if (inv) return await invitePage(inv[1], url, env);
      }
      const m = url.pathname.match(/^\/ev(?:\/([a-z0-9]{6,12}))?(?:\/(rsvp|admin|update|delete|list|image|noimage))?\/?$/);
      if (!m) res = json({ error: 'not found' }, 404);
      else if (!m[1] && req.method === 'POST') res = await createEvent(req, env);
      else if (m[1] && !m[2] && req.method === 'GET') res = await getEvent(m[1], env);
      else if (m[2] === 'rsvp' && req.method === 'POST') res = await rsvp(m[1], req, env);
      else if (m[1] && m[2] && m[2] !== 'rsvp') res = await admin(m[1], m[2], url, req, env);
      else res = json({ error: 'not found' }, 404);
    } catch (e) {
      res = json({ error: 'שגיאה פנימית: ' + (e && e.message || e) }, 500);
    }
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};

function corsHeaders(origin, env) {
  const extra = (env.EXTRA_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = ORIGINS.includes(origin) || extra.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = { 'Vary': 'Origin' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
const clean = (s, max) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const evKey = id => 'ev:' + id;
const listStub = (env, id) => env.GUESTS.get(env.GUESTS.idFromName(id));
// מועד מחיקת הרשימה: 30 יום אחרי האירוע (עריכה אחרי האירוע לא מאריכה)
const listExpiry = d => Math.max(Date.parse(d.dt + 'T23:59:59Z') + KEEP_DAYS * 86400e3, Date.now() + 3600e3);
const sideOf = v => (+v === 1 || +v === 2 ? +v : 0);
const codeOk = c => typeof c === 'string' && /^[a-z0-9]{3,10}$/.test(c);
const answerId = a => typeof a === 'string' && /^a[a-z0-9]{5,11}$/.test(a);
const normName = s => String(s || '').replace(/["'״׳.,\-–()]/g, ' ').replace(/^\s*(משפחת|משפ|מש)\s+/, '').replace(/\s+/g, ' ').trim();
const normPhone = s => String(s || '').replace(/\D/g, '').replace(/^972/, '0');

// סימון ידני של בעל האירוע: תשובה שהגיעה בצ'אט ולא בקישור
function cleanMark(m) {
  if (!m || !(+m.t > 0)) return null;
  const ok = +m.ok === 2 ? 2 : +m.ok === 1 ? 1 : 0;
  return { ok, c: ok ? Math.min(LIM.count, Math.max(1, parseInt(m.c, 10) || 1)) : 0, t: Math.round(+m.t) };
}

function cleanGuest(x) {
  if (!x || !codeOk(x.c)) return null;
  const n = clean(x.n, LIM.name);
  if (!n) return null;
  const g = { c: x.c, n, p: clean(x.p, LIST.phone).replace(/[^\d+]/g, ''), sd: sideOf(x.sd) };
  if (+x.s > 0) g.s = Math.round(+x.s);
  if (answerId(x.a)) g.a = x.a;
  if (cleanMark(x.m)) g.m = cleanMark(x.m);
  return g;
}

// פעולה אחת על הרשימה. כל הפעולות בטוחות לשליחה חוזרת.
function applyOp(st, op) {
  if (!op) return;
  const find = c => st.g.find(g => g.c === c || (g.al || []).includes(c));
  if (op.op === 'add') {
    const g = cleanGuest(op.g);
    if (!g || find(g.c)) return;
    const same = st.g.find(x => normName(x.n) === normName(g.n) && normPhone(x.p) === normPhone(g.p));
    if (same) { // אותו מוזמן משני הטלפונים: הקוד השני נשמר, כדי שגם הקישור האישי ששלחו ממנו יזוהה
      same.al = (same.al || []).concat(g.c).slice(-5);
      if (!same.sd) same.sd = g.sd;
      if (g.s && !(same.s > g.s)) same.s = g.s;
      if (g.m && !same.m) same.m = g.m;
    } else if (st.g.length < LIST.guests) st.g.push(g);
  } else if (op.op === 'del') {
    const g = find(op.c);
    if (g) st.g.splice(st.g.indexOf(g), 1);
  } else if (op.op === 'set') {
    const g = find(op.c), f = op.f || {};
    if (!g) return;
    if ('sd' in f) g.sd = sideOf(f.sd);
    if (+f.s > 0) g.s = Math.round(+f.s);
    if ('m' in f) { const mk = cleanMark(f.m); if (mk) g.m = mk; else delete g.m; }
    if ('a' in f) {
      if (answerId(f.a)) { for (const x of st.g) if (x.a === f.a) delete x.a; g.a = f.a; } else delete g.a;
    }
  } else if (op.op === 'side' && sideOf(op.i)) {
    st.sides[sideOf(op.i) - 1] = clean(op.name, LIST.side);
  }
}

export class GuestList extends DurableObject {
  async read() {
    return (await this.ctx.storage.get('list')) || { v: 0, sides: ['', ''], g: [] };
  }
  async apply(ops, exp) {
    const st = await this.read();
    for (const op of ops) applyOp(st, op);
    st.v++;
    await this.ctx.storage.put('list', st);
    await this.ctx.storage.setAlarm(exp);
    return st;
  }
  async answers(old) { // old = תשובות ישנות מ-KV; מה שנשמר כאן גובר
    const out = Object.assign({}, old);
    for (const [k, v] of await this.ctx.storage.list({ prefix: 'a:' })) out[k.slice(2)] = v;
    return out;
  }
  async answer(aid, rec, old, exp) { // הוספה או עדכון של תשובה אחת, בלי לגעת באחרות
    const all = await this.answers(old);
    if (!all[aid]) {
      if (Object.keys(all).length >= LIM.answers) return null;
      aid = 'a' + shortId(6);
    }
    const prev = all[aid] || {}, s = rec.s || prev.s, g = rec.g || prev.g;
    delete rec.s; delete rec.g;
    if (g) rec.g = g;
    if (s) rec.s = s;
    await this.ctx.storage.put('a:' + aid, rec);
    await this.ctx.storage.setAlarm(exp);
    return aid;
  }
  async expire(exp) { // תאריך האירוע השתנה
    if ((await this.ctx.storage.list({ limit: 1 })).size) await this.ctx.storage.setAlarm(exp);
  }
  async wipe() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
function shortId(len) {
  const a = crypto.getRandomValues(new Uint8Array(len));
  let s = '';
  for (const b of a) s += ALPHA[b % ALPHA.length];
  return s;
}
async function sha(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function rateLimit(req, env, kind, max) {
  const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const key = 'rl:' + ip + ':' + kind;
  const n = parseInt((await env.ERSVP.get(key)) || '0', 10);
  if (n >= max) return json({ error: 'יותר מדי פעולות ברצף. נסו שוב בעוד כמה דקות.' }, 429);
  await env.ERSVP.put(key, String(n + 1), { expirationTtl: LIM.windowSec });
  return null;
}
async function readJson(req) { try { return await req.json(); } catch (e) { return null; } }

// פרטי האירוע הציבוריים, רק השדות המוכרים
function pubDetails(d) {
  if (!d || typeof d !== 'object') return null;
  const o = {};
  for (const k of PUB) {
    const v = d[k];
    if (v === undefined || v === null || v === '' || v === 0) continue;
    o[k] = typeof v === 'number' ? (v ? 1 : 0) : clean(String(v), LIM.field);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.dt || '')) return null;
  if (!KINDS.includes(o.k)) o.k = 'chatuna';
  return o;
}
function ttlFor(d) {
  const day = Date.parse(d.dt + 'T23:59:59Z');
  const end = Math.max(day, Date.now()) + KEEP_DAYS * 86400e3;
  return Math.max(3600, Math.round((end - Date.now()) / 1000));
}
async function save(env, ev) { await env.ERSVP.put(evKey(ev.id), JSON.stringify(ev), { expirationTtl: ttlFor(ev.d) }); }
async function load(env, id) { const raw = await env.ERSVP.get(evKey(id)); return raw ? JSON.parse(raw) : null; }

async function createEvent(req, env) {
  const rl = await rateLimit(req, env, 'create', LIM.create);
  if (rl) return rl;
  const b = await readJson(req);
  if (!b) return json({ error: 'גוף הבקשה לא תקין' }, 400);
  if (b.website) return json({ ok: true, id: shortId(7), tok: shortId(24) }, 201); // honeypot
  const d = pubDetails(b.d);
  if (!d) return json({ error: 'חסר תאריך האירוע' }, 400);
  let id;
  for (let i = 0; i < 5; i++) { id = shortId(7); if (!(await env.ERSVP.get(evKey(id)))) break; }
  const tok = shortId(24);
  await save(env, { id, th: await sha(tok), d, created: new Date().toISOString(), answers: {} });
  return json({ ok: true, id, tok }, 201);
}

async function getEvent(id, env) {
  const ev = await load(env, id);
  if (!ev) return json({ error: 'האירוע לא נמצא, או שהנתונים כבר נמחקו' }, 404);
  return json({ d: ev.d, exp: KEEP_DAYS, v: 2, img: ev.img || null }); // v: 2 = יודע "אולי" וקוד מוזמן
}

async function rsvp(id, req, env) {
  const rl = await rateLimit(req, env, 'rsvp', LIM.rsvp);
  if (rl) return rl;
  const b = await readJson(req);
  if (!b) return json({ error: 'גוף הבקשה לא תקין' }, 400);
  if (b.website) return json({ ok: true, aid: 'a' + shortId(6) }, 201); // honeypot
  const ev = await load(env, id);
  if (!ev) return json({ error: 'האירוע לא נמצא' }, 404);
  const ok = +b.ok === 2 ? 2 : b.ok ? 1 : 0, n = clean(b.n, LIM.name), note = clean(b.note, LIM.note);
  const g = /^[a-z0-9]{3,10}$/.test(b.g || '') ? b.g : '';
  let c = parseInt(b.c, 10);
  if (!ok) c = 0; else if (!(c >= 1)) c = 1; else if (c > LIM.count) c = LIM.count;
  if (n.length < 2) return json({ error: 'כתבו שם (לפחות 2 אותיות)' }, 400);
  const asked = clean(b.aid, 12), rec = { n, c, ok, note, ts: new Date().toISOString() };
  if (g) rec.g = g;
  if (sideOf(b.s)) rec.s = sideOf(b.s);
  const aid = await listStub(env, id).answer(/^a[a-z0-9]{5,}$/.test(asked) ? asked : '', rec, ev.answers || {}, listExpiry(ev.d));
  if (!aid) return json({ error: 'הרשימה מלאה' }, 400);
  return json({ ok: true, aid }, 201);
}

async function admin(id, action, url, req, env) {
  const ev = await load(env, id);
  if (!ev) return json({ error: 'האירוע לא נמצא, או שהנתונים כבר נמחקו' }, 404);
  const tok = url.searchParams.get('t') || '';
  if (!tok || (await sha(tok)) !== ev.th) return json({ error: 'קישור הניהול לא תקין' }, 403);
  if (action === 'admin' && req.method === 'GET') return json({ d: ev.d, created: ev.created, answers: await listStub(env, id).answers(ev.answers || {}), exp: KEEP_DAYS, img: ev.img || null });
  if (action === 'list' && req.method === 'GET') return json(await listStub(env, id).read());
  if (req.method !== 'POST') return json({ error: 'not found' }, 404);
  if (action === 'image') return putImage(ev, url.searchParams.get('og') === '1', url.searchParams.get('auto') || '', req, env);
  if (action === 'noimage') {
    delete ev.img;
    await save(env, ev);
    await dropImages(env, id);
    return json({ ok: true });
  }
  const b = (await readJson(req)) || {};
  if (action === 'list') {
    if (!Array.isArray(b.ops) || b.ops.length > LIST.ops) return json({ error: 'גוף הבקשה לא תקין' }, 400);
    return json(await listStub(env, id).apply(b.ops, listExpiry(ev.d)));
  }
  if (action === 'update') {
    const d = pubDetails(b.d);
    if (!d) return json({ error: 'חסר תאריך האירוע' }, 400);
    const moved = ev.d.dt !== d.dt;
    ev.d = d;
    await save(env, ev);
    if (moved && ev.img) { // התמונה נמחקת יחד עם האירוע
      for (const key of [imgKey(id), ogKey(id)]) {
        const buf = await env.ERSVP.get(key, 'arrayBuffer');
        if (buf) await env.ERSVP.put(key, buf, { expirationTtl: ttlFor(d) });
      }
    }
    await listStub(env, id).expire(listExpiry(d));
    return json({ ok: true });
  }
  if (action === 'delete') { await listStub(env, id).wipe(); await env.ERSVP.delete(evKey(id)); await dropImages(env, id); return json({ ok: true }); }
  return json({ error: 'not found' }, 404);
}

// ---------- תמונת ההזמנה ----------
const imgKey = id => 'img:' + id;
const ogKey = id => 'imgog:' + id;
const dropImages = (env, id) => Promise.all([env.ERSVP.delete(imgKey(id)), env.ERSVP.delete(ogKey(id))]);
// רוחב וגובה מתוך כותרות ה-JPEG עצמו
function jpegSize(a) {
  if (a.length < 4 || a[0] !== 0xff || a[1] !== 0xd8 || a[2] !== 0xff) return null;
  let i = 2;
  while (i + 9 < a.length) {
    if (a[i] !== 0xff) return null;
    const m = a[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = (a[i + 5] << 8) | a[i + 6], w = (a[i + 7] << 8) | a[i + 8];
      return w && h ? { w, h } : null;
    }
    i += 2 + ((a[i + 2] << 8) | a[i + 3]);
  }
  return null;
}
// auto = תמונה שהמחולל העלה לבד (ערכו: שפת הנוסח). היא לא דורסת תמונה שבעל האירוע העלה ידנית.
async function putImage(ev, og, auto, req, env) {
  const rl = await rateLimit(req, env, 'img', LIM.rsvp * 6);
  if (rl) return rl;
  auto = /^(he|en|fr|ru)$/.test(auto) ? auto : '';
  if (auto && ev.img && !ev.img.auto) return json({ ok: true, img: ev.img, kept: true });
  if (+(req.headers.get('Content-Length') || 0) > IMG_MAX) return json({ error: 'התמונה גדולה מדי' }, 413);
  const buf = await req.arrayBuffer();
  if (buf.byteLength > IMG_MAX) return json({ error: 'התמונה גדולה מדי' }, 413);
  const size = jpegSize(new Uint8Array(buf));
  if (!size) return json({ error: 'הקובץ אינו תמונת JPEG תקינה' }, 400);
  if (og) {
    if (!ev.img) return json({ error: 'קודם מעלים את תמונת ההזמנה' }, 400);
    ev.img.og = { w: size.w, h: size.h };
  } else {
    ev.img = { w: size.w, h: size.h, v: Date.now().toString(36) };
    if (auto) ev.img.auto = auto;
    await env.ERSVP.delete(ogKey(ev.id)); // התצוגה המקדימה הישנה לא מתאימה לתמונה החדשה
  }
  await env.ERSVP.put(og ? ogKey(ev.id) : imgKey(ev.id), buf, { expirationTtl: ttlFor(ev.d) });
  await save(env, ev);
  return json({ ok: true, img: ev.img });
}
async function getImage(id, og, env) {
  const buf = await env.ERSVP.get(og ? ogKey(id) : imgKey(id), 'arrayBuffer');
  const h = { 'Access-Control-Allow-Origin': '*' };
  if (!buf) return new Response('not found', { status: 404, headers: Object.assign(h, { 'Cache-Control': 'no-store' }) });
  return new Response(buf, { headers: Object.assign(h, { 'Content-Type': 'image/jpeg', 'Content-Length': String(buf.byteLength), 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex' }) });
}

// ---------- דף ההזמנה: תצוגה מקדימה לווטסאפ, והעברה לדף האורח ----------
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const MONTHS = { tishri: 'תשרי', tishrei: 'תשרי', heshvan: 'חשוון', cheshvan: 'חשוון', kislev: 'כסלו', tevet: 'טבת', shevat: 'שבט', 'adar i': 'אדר א׳', 'adar ii': 'אדר ב׳', adar: 'אדר', nisan: 'ניסן', iyar: 'אייר', sivan: 'סיוון', tamuz: 'תמוז', av: 'אב', elul: 'אלול' };
function gem(n) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hunds = ['', 'ק', 'ר', 'ש', 'ת'];
  let s = '';
  while (n >= 400) { s += 'ת'; n -= 400; }
  s += hunds[Math.floor(n / 100)]; n %= 100;
  if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
  return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
}
function whenText(d) {
  const t = new Date(d.dt + 'T12:00:00Z');
  if (isNaN(t)) return '';
  let heb = '';
  try {
    const o = {};
    new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatToParts(t).forEach(p => { o[p.type] = p.value; });
    heb = gem(parseInt(o.day, 10)) + ' ב' + (MONTHS[(o.month || '').toLowerCase()] || o.month) + ' ' + gem(parseInt(o.year, 10) % 1000);
  } catch (e) {}
  const g = t.getUTCDate() + '.' + (t.getUTCMonth() + 1) + '.' + t.getUTCFullYear();
  return (t.getUTCDay() === 6 ? 'בשבת קודש, ' : 'ביום ' + DAYS[t.getUTCDay()] + ', ') + (heb ? heb + ' (' + g + ')' : g) + (d.tm ? ', בשעה ' + d.tm.replace(/^0(\d)/, '$1') : '');
}
const noUrl = s => String(s || '').replace(/(?:https?:\/\/|waze\.com|maps\.app\.goo\.gl)\S*/gi, ' ').replace(/\s+/g, ' ').trim();
const escHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// שם קצר בקישור (h=): אות עברית = תו לטיני אחד, רווח = קו תחתון
const HEB = 'אבגדהוזחטיךכלםמןנסעףפץצקרשת', LAT = 'abcdefghijklmnopqrstuvwxyzA';
const unpackName = h => String(h).slice(0, LIM.name).split('').map(c => (c === '_' ? ' ' : c === '-' ? '-' : LAT.indexOf(c) >= 0 ? HEB[LAT.indexOf(c)] : '')).join('');

// ?l=en|fr|ru (רק עם v=h): התצוגה המקדימה ודף האורח בשפת המזמינים
const L10N = {
  en: { loc: 'en-GB', og: 'en_US', site: "Gilad Rachamim's tools", and: ' & ', invite: 'Invitation to a celebration', rsvp: 'RSVP to a celebration', at: ' at ', tap: 'Tap to RSVP.', alt: 'Invitation image: ', opening: 'Opening the invitation…', link: 'RSVP' },
  fr: { loc: 'fr-FR', og: 'fr_FR', site: 'Les outils de Gilad Rachamim', and: ' et ', invite: 'Invitation à une fête', rsvp: 'Confirmation de présence', at: ' à ', tap: 'Touchez pour confirmer votre présence.', alt: "Image de l'invitation : ", opening: "Ouverture de l'invitation…", link: 'Confirmer ma présence' },
  ru: { loc: 'ru-RU', og: 'ru_RU', site: 'Инструменты Гилада Рахамима', and: ' и ', invite: 'Приглашение на торжество', rsvp: 'Подтверждение участия', at: ' в ', tap: 'Нажмите, чтобы ответить на приглашение.', alt: 'Приглашение: ', opening: 'Открываем приглашение…', link: 'Ответить на приглашение' }
};
function dateIn(d, L, weekday) {
  const t = new Date(d.dt + 'T12:00:00Z');
  if (isNaN(t)) return '';
  const o = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
  if (weekday) o.weekday = 'long';
  return new Intl.DateTimeFormat(L.loc, o).format(t);
}

async function invitePage(id, url, env) {
  const ev = await load(env, id);
  const q = url.searchParams, p = new URLSearchParams({ e: id });
  const s = sideOf(q.get('s')), g = q.get('g') || '', n = clean(q.get('n') || unpackName(q.get('h') || ''), LIM.name);
  if (s) p.set('s', String(s));
  if (codeOk(g)) p.set('g', g);
  if (n) p.set('n', n);
  const site = env.SITE || SITE;
  const l = q.get('v') === 'h' && Object.prototype.hasOwnProperty.call(L10N, q.get('l') || '') ? q.get('l') : '';
  const L = l ? L10N[l] : null;
  const target = site + (q.get('v') === 'h' ? '/kelim/eruim/hazmana/v/' + (l ? l + '/' : '') : '/kelim/eruim/ishurim/a/') + '?' + p.toString();
  const d = ev ? ev.d : null;
  const name = d ? d.host || [d.nm1, d.nm2].filter(Boolean).join(L ? L.and : ' ו') || (L ? L.invite : 'הזמנה לשמחה') : L ? L.rsvp : 'אישור הגעה לשמחה';
  const dt = d ? d.dt.split('-') : null;
  const title = dt ? name + ' · ' + (L ? dateIn(d, L) : +dt[2] + '.' + +dt[1] + '.' + dt[0]) : name;
  const when = !d ? '' : L ? dateIn(d, L, true) + (d.tm ? L.at + d.tm.replace(/^0(\d)/, '$1') : '') : whenText(d);
  const desc = (d ? [when, noUrl(d.pl)].filter(Boolean).join(' · ') + '. ' : '') + (L ? L.tap : ev && ev.img && ev.img.auto === 'en' ? 'Tap to RSVP.' : 'לחצו לאישור הגעה.');
  const sq = ev && ev.img && ev.img.og;
  const img = ev && ev.img ? { url: url.origin + '/img/' + id + (sq ? '-og' : '') + '.jpg?v=' + ev.img.v, w: (sq || ev.img).w, h: (sq || ev.img).h } : OG_FALLBACK;
  const meta = (k, v) => '<meta property="' + k + '" content="' + escHtml(v) + '">';
  const js = JSON.stringify(target).replace(/</g, '\\u003c');
  const html = '<!doctype html><html lang="' + (l || 'he') + '" dir="' + (l ? 'ltr' : 'rtl') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
    '<title>' + escHtml(title) + '</title><meta name="description" content="' + escHtml(desc) + '">' +
    meta('og:type', 'website') + meta('og:locale', L ? L.og : 'he_IL') + meta('og:site_name', L ? L.site : 'הכלים של גילעד רחמים') +
    meta('og:title', title) + meta('og:description', desc) + meta('og:url', url.href) +
    meta('og:image', img.url) + meta('og:image:secure_url', img.url) + meta('og:image:type', 'image/jpeg') +
    meta('og:image:width', img.w) + meta('og:image:height', img.h) + meta('og:image:alt', (L ? L.alt : 'תמונת ההזמנה: ') + name) +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<script>location.replace(' + js + ')</script><noscript><meta http-equiv="refresh" content="0;url=' + escHtml(target) + '"></noscript></head>' +
    '<body style="margin:0;font-family:Arial,sans-serif;text-align:center;padding:3rem 1rem"><p>' + escHtml(L ? L.opening : 'פותחים את ההזמנה…') + '</p><p><a href="' + escHtml(target) + '">' + escHtml(L ? L.link : 'לאישור ההגעה') + '</a></p></body></html>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' } });
}
