// רשימת הפתיחה של "קשר לחיים" (/kelim/shiduchim/) ובקשות הקדשה. Cloudflare Worker + D1, נפרד מכל שרת אחר.
// נשמר: מייל, גבר/אישה, גיל, אזור, פנוי/תפוס, קוד הזמנה. בלי שם, טלפון או תמונה. כתובת IP רק כ-hash עם סוד (הגבלת ספאם).
const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com', 'https://gilad-rachamim.github.io'];
const AREAS = ['צפון', 'חיפה והקריות', 'שרון', 'מרכז', 'ירושלים והסביבה', 'יהודה ושומרון', 'שפלה', 'דרום', 'חו"ל'];
const KINDS = ['zivug', 'refua', 'ilui', 'hodaya'];
// שאלת רשות בלבד: שמירת שבת. כל ערך אחר נשמר ריק. נמחק יחד עם הרשומה בהסרה.
const SHABBAT = ['shomer', 'masorti', 'lo'];
const JOIN_PER_DAY = 10, HAK_PER_DAY = 5, EV_PER_DAY = 60;
// אירועי מדידה: סוג בלבד + מקור + יום. בלי שם, מייל או טקסט חופשי. ip רק כ-hash להגבלת ספאם ולא יוצא החוצה.
const EVENTS = ['card_built', 'card_download', 'share_click', 'join_click', 'meet_first', 'meet_continue', 'engaged', 'gift_click',
  'shutaf_click', 'hakdasha_click', 'chupa_click', 'mail_back'];
// פאנל "מינוף" בלוח: 7 הימים האחרונים מול 7 שלפניהם
const MINUF = ['join', 'share_click', 'invite_join', 'shutaf_click', 'hakdasha_click', 'chupa_click', 'mail_back'];

function cors(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin',
    'Vary': 'Origin',
  };
}
function json(req, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(req) },
  });
}
function rand(n) {
  const abc = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => abc[b % abc.length]).join('');
}
async function ipHash(req, env) {
  const ip = req.headers.get('CF-Connecting-IP') || '0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.SALT || 'dev') + '|' + ip));
  return Array.from(new Uint8Array(buf).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
}
const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
const day = () => new Date().toISOString().slice(0, 10);
const cleanSrc = (v) => clip(v, 40).toLowerCase().replace(/[^a-z0-9_.|-]/g, '');
async function addEvent(env, type, src, ip) {
  await env.DB.prepare('INSERT INTO events (type, src, day, ip) VALUES (?,?,?,?)').bind(type, src || '', day(), ip || '').run();
}

async function body(req) {
  const t = await req.text();
  if (t.length > 4000) throw new Error('big');
  return JSON.parse(t || '{}');
}

async function recent(env, table, ip) {
  const since = new Date(Date.now() - 86400000).toISOString();
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ip = ? AND created > ?`).bind(ip, since).first();
  return r ? r.n : 0;
}

// הכתובת של צינור המיילים (Apps Script). נשלח אליה רק nonce חד-פעמי; את המייל עצמו היא מושכת מ-/claim
const MAILER = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
const GIFT_EVERY = 3;

async function referrals(env, code) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE ref = ?').bind(code).first();
  return r.n;
}

// מתנה על כל 3 שהצטרפו דרך אותו קוד. כשל כאן לא מפיל את ההרשמה
async function gift(env, ctx, ref) {
  try {
    const n = await referrals(env, ref);
    if (!n || n % GIFT_EVERY) return;
    const who = await env.DB.prepare('SELECT id FROM waitlist WHERE code = ?').bind(ref).first();
    await env.DB.prepare('UPDATE waitlist SET first_in = 1 WHERE id = ?').bind(who.id).run();
    await env.DB.prepare("INSERT OR IGNORE INTO mailq (nonce, who, kind, n, created) VALUES (?,?,'gift',?,?)")
      .bind(rand(32), who.id, n, new Date().toISOString()).run();
    const q = await env.DB.prepare("SELECT nonce FROM mailq WHERE who = ? AND kind = 'gift' AND n = ? AND claimed = ''").bind(who.id, n).first();
    if (!q) return;
    const send = fetch(env.MAILER || MAILER, { method: 'POST', body: new URLSearchParams({ 'מקור': 'קשר לחיים: דואר', nonce: q.nonce }) }).catch(() => {});
    if (ctx && ctx.waitUntil) ctx.waitUntil(send); else await send;
  } catch (e) {}
}

// הדף האישי: מספרים בלבד. שום פרט על בעל הקוד או על המצטרפים
async function sheli(req, env, d) {
  const code = clip(d.c, 12);
  const me = code && await env.DB.prepare('SELECT first_in FROM waitlist WHERE code = ?').bind(code).first();
  if (!me) return json(req, { error: 'code' }, 404);
  return json(req, { ok: true, joined: await referrals(env, code), first: !!me.first_in });
}

// פעם אחת לכל nonce: רק מי שמחזיק nonce שנוצר בשרת מקבל כתובת לשליחה
async function claim(req, env, d) {
  const nonce = clip(d.nonce, 40);
  const q = nonce.length >= 16 && await env.DB.prepare("UPDATE mailq SET claimed = ? WHERE nonce = ? AND claimed = '' RETURNING who, kind, n")
    .bind(new Date().toISOString(), nonce).first();
  if (!q) return json(req, { error: 'nonce' }, 404);
  const w = await env.DB.prepare('SELECT email, code, token FROM waitlist WHERE id = ?').bind(q.who).first();
  if (!w) return json(req, { error: 'gone' }, 404);
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist').first();
  return json(req, { ok: true, email: w.email, code: w.code, token: w.token, kind: q.kind, n: q.n, total: t.n });
}

async function join(req, env, d, ctx) {
  const email = clip(d.email, 120).toLowerCase();
  const age = Number(d.age);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(req, { error: 'email' }, 400);
  if (d.gender !== 'm' && d.gender !== 'f') return json(req, { error: 'gender' }, 400);
  if (!Number.isInteger(age) || age < 18 || age > 99) return json(req, { error: 'age' }, 400);
  if (!AREAS.includes(d.area)) return json(req, { error: 'area' }, 400);
  if (d.agree !== true) return json(req, { error: 'agree' }, 400);
  const ip = await ipHash(req, env);
  if (await recent(env, 'waitlist', ip) >= JOIN_PER_DAY) return json(req, { error: 'limit' }, 429);
  // מייל שכבר ברשימה: לא מחזירים את הקישור האישי, כדי שאף אחד לא ייכנס לרשומה של אחר
  if (await env.DB.prepare('SELECT 1 AS x FROM waitlist WHERE email = ?').bind(email).first()) return json(req, { ok: true, exists: true });
  let ref = clip(d.ref, 12);
  if (ref && !(await env.DB.prepare('SELECT 1 AS x FROM waitlist WHERE code = ?').bind(ref).first())) ref = '';
  const code = rand(7), token = rand(18);
  const shabbat = SHABBAT.includes(d.shabbat) ? d.shabbat : '';
  await env.DB.prepare('INSERT INTO waitlist (email, gender, age, area, code, token, ref, status, created, ip, src, shabbat) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(email, d.gender, age, d.area, code, token, ref, d.status === 'taken' ? 'taken' : 'free', new Date().toISOString(), ip, cleanSrc(d.src), shabbat).run();
  await addEvent(env, 'join', cleanSrc(d.src), '');
  if (ref) await addEvent(env, 'invite_join', cleanSrc(d.src), '');
  if (ref) await gift(env, ctx, ref);
  return json(req, { ok: true, code, token });
}

async function byToken(env, t) {
  const token = clip(t, 24);
  if (token.length < 10) return null;
  return env.DB.prepare('SELECT id, code, status, gender FROM waitlist WHERE token = ?').bind(token).first();
}

async function hakdasha(req, env, d) {
  const name = clip(d.name, 80), contact = clip(d.contact, 80), note = clip(d.note, 200), date = clip(d.date, 10);
  if (name.length < 2) return json(req, { error: 'name' }, 400);
  if (!KINDS.includes(d.kind)) return json(req, { error: 'kind' }, 400);
  if (d.span !== 'day' && d.span !== 'week') return json(req, { error: 'span' }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(req, { error: 'date' }, 400);
  if (contact.length < 5) return json(req, { error: 'contact' }, 400);
  const ip = await ipHash(req, env);
  if (await recent(env, 'hakdasha', ip) >= HAK_PER_DAY) return json(req, { error: 'limit' }, 429);
  await env.DB.prepare('INSERT INTO hakdasha (name, kind, date, span, contact, note, status, created, ip) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(name, d.kind, date, d.span, contact, note, 'pending', new Date().toISOString(), ip).run();
  return json(req, { ok: true });
}

async function ev(req, env, d) {
  if (!EVENTS.includes(d.t)) return json(req, { error: 'type' }, 400);
  const ip = await ipHash(req, env);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM events WHERE ip = ? AND day = ?').bind(ip, day()).first();
  if (n && n.n >= EV_PER_DAY) return json(req, { ok: true });
  await addEvent(env, d.t, cleanSrc(d.src), ip);
  return json(req, { ok: true });
}

// ---------- GET /netunim: מספרים ציבוריים. ספירות מצטברות בלבד, ממד אחד בכל פעם (בלי חיתוכים), בלי שום שדה מזהה ----------
const MIN_CELL = 5;
// תא קטן מ-5 (כולל 0) מוחזר כ-"<5". אם רק תא אחד מוסתר אפשר לחשב אותו מהסך הכול, ולכן מסתירים גם את הקטן שאחריו.
function mask(keys, counts) {
  const out = keys.map((k) => ({ k, n: counts[k] || 0 }));
  const hidden = out.filter((x) => x.n < MIN_CELL);
  if (hidden.length === 1) {
    const next = out.filter((x) => x.n >= MIN_CELL).sort((a, b) => a.n - b.n)[0];
    if (next) hidden.push(next);
  }
  return Object.fromEntries(out.map((x) => [x.k, hidden.includes(x) ? '<5' : x.n]));
}
async function netunim(req, env) {
  const rows = (await env.DB.prepare('SELECT gender, age, area, shabbat FROM waitlist').all()).results || [];
  const by = (f) => rows.reduce((m, r) => { const k = f(r); m[k] = (m[k] || 0) + 1; return m; }, {});
  const AGES = ['18-24', '25-29', '30-39', '40+'];
  const body = {
    total: rows.length < MIN_CELL ? '<5' : rows.length,
    gender: mask(['m', 'f'], by((r) => r.gender)),
    age: mask(AGES, by((r) => (r.age < 25 ? AGES[0] : r.age < 30 ? AGES[1] : r.age < 40 ? AGES[2] : AGES[3]))),
    area: mask(AREAS, by((r) => r.area)),
    shabbat: mask([...SHABBAT, 'none'], by((r) => (SHABBAT.includes(r.shabbat) ? r.shabbat : 'none'))),
    updated: new Date().toISOString().slice(0, 13) + ':00Z',
  };
  const res = json(req, body);
  res.headers.set('Cache-Control', 'public, max-age=3600');
  return res;
}

// לוח המספרים של גילעד: רק עם הסוד (env.ADMIN). לא מחזיר מייל, קוד או כתובת – רק מספרים מצטברים.
async function stats(req, env) {
  const a = req.headers.get('X-Admin') || '';
  if (!env.ADMIN || a.length < 12 || a !== env.ADMIN) return json(req, { error: 'auth' }, 401);
  const all = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
  const one = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).first()) || {};
  const d0 = day();
  const ago = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const cnt = async (t, from) => (await one('SELECT COUNT(*) AS n FROM events WHERE type = ? AND day >= ?', t, from)).n;
  const types = ['card_built', 'card_download', 'share_click', 'join', 'invite_join', 'meet_first', 'meet_continue', 'engaged', 'gift_click'];
  const totals = {};
  for (const t of types) totals[t] = { today: await cnt(t, d0), week: await cnt(t, ago(6)), all: await cnt(t, '0000') };
  const byDay = await all("SELECT day, type, COUNT(*) AS n FROM events WHERE day >= ? GROUP BY day, type ORDER BY day", ago(29));
  const bySrc = await all("SELECT src, type, COUNT(*) AS n FROM events WHERE type IN ('card_built','join') GROUP BY src, type");
  const gender = await all('SELECT gender, COUNT(*) AS n FROM waitlist GROUP BY gender');
  const area = await all('SELECT area, COUNT(*) AS n FROM waitlist GROUP BY area ORDER BY n DESC');
  const taken = (await one("SELECT COUNT(*) AS n FROM waitlist WHERE status = 'taken'")).n;
  const top = await all("SELECT substr(code,1,3) AS c, COUNT(*) AS n FROM waitlist WHERE ref != '' GROUP BY ref ORDER BY n DESC LIMIT 5");
  const waitlist = (await one('SELECT COUNT(*) AS n FROM waitlist')).n;
  const hak = await all('SELECT status, COUNT(*) AS n FROM hakdasha GROUP BY status');
  const minuf = {};
  for (const t of MINUF) {
    const week = await cnt(t, ago(6));
    minuf[t] = { week, prev: (await cnt(t, ago(13))) - week, all: await cnt(t, '0000') };
  }
  return json(req, { ok: true, minuf, day: d0, waitlist, taken, totals, byDay, bySrc, gender, area, topInviters: top, hakdasha: hak });
}

export default {
  async fetch(req, env, ctx) {
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (req.method === 'GET' && path === '/count') {
        const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist').first();
        const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'card_built'").first();
        return json(req, { n: r.n, cards: c ? c.n : 0 });
      }
      if (req.method === 'GET' && path === '/stats') return stats(req, env);
      if (req.method === 'GET' && path === '/netunim') return netunim(req, env);
      if (req.method !== 'POST') return json(req, { error: 'notfound' }, 404);
      const o = req.headers.get('Origin');
      if (o && cors(req)['Access-Control-Allow-Origin'] !== o) return json(req, { error: 'origin' }, 403);
      const d = await body(req);
      if (path === '/join') return join(req, env, d, ctx);
      if (path === '/sheli') return sheli(req, env, d);
      if (path === '/claim') return claim(req, env, d);
      if (path === '/hakdasha') return hakdasha(req, env, d);
      if (path === '/ev') return ev(req, env, d);
      if (path === '/me' || path === '/status' || path === '/leave') {
        const me = await byToken(env, d.t);
        if (!me) return json(req, { error: 'token' }, 404);
        if (path === '/leave') {
          await env.DB.prepare('DELETE FROM mailq WHERE who = ?').bind(me.id).run();
          await env.DB.prepare('DELETE FROM waitlist WHERE id = ?').bind(me.id).run();
          return json(req, { ok: true });
        }
        if (path === '/status') {
          if (!['free', 'taken', 'engaged'].includes(d.status)) return json(req, { error: 'status' }, 400);
          // "התארסתי": סימון בלבד (תאריך + תפוס). לא שולחים שום הודעה
          const st = d.status === 'free' ? 'free' : 'taken';
          await env.DB.prepare('UPDATE waitlist SET status = ?, engaged = ? WHERE id = ?').bind(st, d.status === 'engaged' ? day() : '', me.id).run();
          me.status = st;
        }
        const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE ref = ?').bind(me.code).first();
        return json(req, { ok: true, code: me.code, status: me.status, gender: me.gender, referrals: r.n });
      }
      return json(req, { error: 'notfound' }, 404);
    } catch (e) {
      return json(req, { error: 'server' }, 500);
    }
  },
};
