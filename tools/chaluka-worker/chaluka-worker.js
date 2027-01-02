// חלוקת לימוד משותפת – Cloudflare Worker + Durable Object. מחובר ל-/limudim/chaluka/.
// כל לוח יושב ב-Durable Object משלו, ולכן התפיסה אטומית: שני אנשים לא מקבלים אותו חלק.
//
//   POST /b                  {m}                      -> {id, a}     לוח חדש (a = מפתח ניהול, נשמר רק כ-hash)
//   GET  /b/:id[?t=tok]                               -> מצב השבוע הנוכחי
//   POST /b/:id/take         {t, w, set, i?, rep?, ref?}  -> {got}   חלק (בלי i = הפנוי הבא). rep = לומד פעם נוספת, בלי לתפוס
//   POST /b/:id/done         {t, k:[...]}             -> {ok}        "למדתי"
//   POST /b/:id/free         {t, k:[...]}             -> {ok}        החזרת חלק
//   POST /b/:id/forget       {t}                      -> {ok}        מחיקת הנתונים שלי
//   POST /b/:id/admin        {a, op:'delete'} · {a, op:'hide', k} הסתרת כינוי · {a, op:'board', on} הסתרת הטבלה · {a, op:'sets', sets:[...]} הוספת סוגי לימוד (בלי הסרה)
// פעילים: 20 נקודות על מצטרף שלמד לראשונה (עד 10 בשבוע), 5 על שבוע רצוף. "למדתי" מהיר מ-45 שניות לא מזכה.
//   GET  /j/:id                                       -> דף שיתוף (כותרת ותמונה לווטסאפ) ומעבר ללוח
//
// שבוע: מראשון 00:00 שעון ישראל עד מוצ"ש 24:00. מפתח חלק: "<סוג>.<סבב>.<מספר>".
// לוח מצטבר (st.keep): כל הסוגים חוץ מתהילים לא מתאפסים – מה שנלמד בשבועות קודמים נשאר מסומן.
// זה מחושב בזמן קריאה מתוך רשומות ה-w: של כל השבועות, בלי לשכתב אותן.
// מה שלא סומן עד חמישי 20:00 חוזר למאגר בתג "דחוף" (בבדיקה בזמן קריאה, בלי משימה מתוזמנת).

export const SETS = { avot: 6, tehillim: 150, mishnah: 525, teshuva: 10, deot: 7, peirush: 525,
  torah: 187, neviim: 380, ketuvim: 362, bavli: 2684, rambam: 1006, orach: 697, yoreh: 403, ezer: 178, choshen: 427 };
export const WEEKLY = ['tehillim']; // גם בלוח מצטבר מתחילים מחדש כל שבוע
const ORIGINS = ['https://gilad-rachamim.github.io', 'https://hakelim.com', 'https://www.hakelim.com'];
const PAGE = 'https://hakelim.com/limudim/chaluka/';
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const MAX_OPEN = 3;
const MAX_ROUNDS = 100;
const MAX_UNITS_WEEK = 10000; // כל השבוע נשמר כערך אחד, עד 2MB
const KEEP_MS = 180 * 864e5;
const NEW_PER_HOUR = 8;
const MIN_LEARN_MS = 45e3;
const BRING_PTS = 20;
const STREAK_PTS = 5;
const BRING_CAP = 10;
const MAX_PLAYERS = 5000;
export const RANKS = [[3, 'שותף'], [10, 'מוביל'], [25, 'ראש חבורה']];
const BAD_NICK = /[0-9@]|זונה|שרמוט|מניאק|בן ?זונה|כוס|זין|תחת|fuck|sex/i;

// ---------- זמן (שעון ישראל) ----------
export function ilParts(ms) {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms))) p[x.type] = x.value;
  return p;
}
// מפתח השבוע = תאריך יום ראשון שלו; late = אחרי חמישי 20:00
export function week(ms) {
  const p = ilParts(ms);
  const day = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  const dow = day.getUTCDay();
  const sunday = new Date(day.getTime() - dow * 864e5).toISOString().slice(0, 10);
  return { key: sunday, late: dow > 4 || (dow === 4 && +p.hour >= 20) };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req.headers.get('Origin') || '');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      const m = url.pathname.match(/^\/b(?:\/([a-z0-9]{8}))?(?:\/(take|done|free|forget|admin))?\/?$/);
      const j = url.pathname.match(/^\/j\/([a-z0-9]{8})\/?$/);
      const stub = name => env.BOARD.get(env.BOARD.idFromName(name));
      if (url.pathname === '/' || url.pathname === '/ping') res = json({ ok: true, name: 'kelim-chaluka', v: 1 });
      else if (j && req.method === 'GET') res = await stub('b:' + j[1]).fetch('https://do/og');
      else if (m && !m[1] && !m[2] && req.method === 'POST') {
        const ip = req.headers.get('CF-Connecting-IP') || 'x';
        const rl = await stub('rl:' + ip).fetch('https://do/rl', { method: 'POST' });
        if (rl.status === 429) res = json({ error: 'נפתחו הרבה לוחות ברצף. נסו שוב בעוד שעה.' }, 429);
        else {
          const id = shortId(8);
          res = await stub('b:' + id).fetch('https://do/create?id=' + id, { method: 'POST', body: await req.text() });
        }
      } else if (m && m[1]) {
        const op = m[2] || 'get';
        if ((op === 'get') !== (req.method === 'GET')) res = json({ error: 'not found' }, 404);
        else res = await stub('b:' + m[1]).fetch('https://do/' + op + url.search, { method: req.method, body: req.method === 'POST' ? await req.text() : undefined });
      } else res = json({ error: 'not found' }, 404);
    } catch (e) {
      res = json({ error: 'שגיאה פנימית, נסו שוב.' }, 500);
    }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};

export class Board {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  now() { return Date.now(); }

  async fetch(req) {
    const url = new URL(req.url);
    const op = url.pathname.slice(1);
    if (op === 'rl') return this.rateLimit();
    const body = req.method === 'POST' ? await readJson(req) : null;
    if (req.method === 'POST' && !body) return json({ error: 'בקשה לא תקינה' }, 400);
    if (op === 'create') return this.create(url.searchParams.get('id'), body);
    const st = await this.ctx.storage.get('st');
    if (!st) return op === 'og' ? sharePage(null) : json({ error: 'הלוח לא נמצא. אולי הקישור לא שלם, או שהלוח נמחק.' }, 404);
    if (op === 'og') return sharePage(st);
    if (op === 'admin') return this.admin(st, body);

    const now = this.now(), wk = week(now);
    const w = (await this.ctx.storage.get('w:' + wk.key)) || { u: {}, rep: 0 };
    let dirty = wk.late ? release(w) : false;
    const past = st.keep ? await this.learnedBefore(wk.key) : {};
    const t = clean(body ? body.t : url.searchParams.get('t'), 40);
    let extra = {};

    // מונה פתיחות לדף המעקב: מזהה מגובב אחד לכל מכשיר, לשבוע
    if (op === 'get' && t.length >= 8) {
      const vk = 'v:' + wk.key, v = (await this.ctx.storage.get(vk)) || { since: new Date(now).toISOString().slice(0, 10), t: {} };
      const who = await tag(t);
      if (!v.t[who] && Object.keys(v.t).length < 5000) { v.t[who] = 1; await this.ctx.storage.put(vk, v); }
    }

    if (op === 'take') {
      if (t.length < 8) return json({ error: 'חסר מזהה' }, 400);
      const set = st.m.sets.includes(body.set) ? body.set : null;
      if (!set) return json({ error: 'סוג לימוד לא בלוח הזה' }, 400);
      const N = SETS[set];
      const i = body.i === undefined || body.i === null ? null : Number(body.i);
      if (i !== null && !(Number.isInteger(i) && i >= 0 && i < N)) return json({ error: 'חלק לא קיים' }, 400);
      if (body.rep) {
        // לומד פעם נוספת: נספר בנפרד, לא תופס מקום ולא נכנס לסיום
        if (w.rep >= MAX_UNITS_WEEK) return json({ error: 'הגעתם לתקרה השבועית' }, 400);
        w.rep++; dirty = true; extra = { rep: true };
      } else {
        const open = Object.values(w.u).filter(e => e[1] === t && !e[2]).length;
        if (open >= MAX_OPEN) return json({ error: 'יש לכם כבר ' + MAX_OPEN + ' חלקים פתוחים. סמנו "למדתי" ואז קחו עוד.' }, 400);
        if (Object.keys(w.u).length >= MAX_UNITS_WEEK) return json({ error: 'הלוח מלא השבוע' }, 400);
        const key = pick(w, set, N, i, overlay(past, w));
        if (!key) return json({ error: 'החלק הזה כבר נלקח. בחרו אחר.' }, 409);
        const urgent = w.back && w.back[key] ? 1 : 0;
        w.u[key] = [clean(body.w, 30), t, 0, now];
        const pl = (await this.ctx.storage.get('pl')) || {};
        const me = await tag(t);
        if (pl[me] || Object.keys(pl).length < MAX_PLAYERS) {
          const p = pl[me] = pl[me] || {};
          const nick = nickname(body.w);
          if (nick) p.n = nick;
          await this.ctx.storage.put('pl', pl);
        }
        if (urgent) delete w.back[key];
        const ref = clean(body.ref, 12);
        if (ref && ref !== await tag(t)) {
          const joined = (await this.ctx.storage.get('ref')) || {};
          if (!joined[t] && Object.keys(joined).length < 5000) { joined[t] = ref; await this.ctx.storage.put('ref', joined); }
        }
        dirty = true; extra = { got: key, urgent };
      }
    } else if (op === 'done' || op === 'free') {
      let n = 0, real = 0, fast = 0;
      for (const k of (Array.isArray(body.k) ? body.k : []).slice(0, 50)) {
        const e = Object.prototype.hasOwnProperty.call(w.u, k) ? w.u[k] : null;
        if (!e || e[1] !== t || e[2]) continue;
        if (op === 'done') { e[2] = 1; st.total = (st.total || 0) + 1; w.last = [k, now]; if (now - e[3] >= MIN_LEARN_MS) real++; else fast++; }
        else delete w.u[k];
        n++;
      }
      if (n) { dirty = true; if (op === 'done') await this.ctx.storage.put('st', st); }
      if (real || fast) await this.score(t, real, fast, now, wk);
      extra = { n };
    } else if (op === 'forget') {
      if (t.length < 8) return json({ error: 'חסר מזהה' }, 400);
      // הכינוי והמזהה נמחקים מכל השבועות; מה שנלמד נשאר בספירה בלי שם
      const all = await this.ctx.storage.list({ prefix: 'w:' });
      for (const [sk, val] of all) {
        const cur = sk === 'w:' + wk.key ? w : val;
        for (const [k, e] of Object.entries(cur.u)) if (e[1] === t) { if (e[2]) { e[0] = ''; e[1] = ''; } else delete cur.u[k]; }
        await this.ctx.storage.put(sk, cur);
      }
      const joined = await this.ctx.storage.get('ref');
      if (joined && joined[t]) { delete joined[t]; await this.ctx.storage.put('ref', joined); }
      const pl = await this.ctx.storage.get('pl');
      const gone = await tag(t);
      if (pl && pl[gone]) { delete pl[gone]; await this.ctx.storage.put('pl', pl); }
      for (const [vk, v] of await this.ctx.storage.list({ prefix: 'v:' })) if (v.t[gone]) { delete v.t[gone]; await this.ctx.storage.put(vk, v); }
      extra = { ok: true };
    } else if (op !== 'get') return json({ error: 'not found' }, 404);

    if (dirty) {
      await this.ctx.storage.put('w:' + wk.key, w);
      await this.ctx.storage.setAlarm(now + KEEP_MS);
    }
    const joined = (await this.ctx.storage.get('ref')) || {};
    const me = t ? await tag(t) : '';
    const pl = (await this.ctx.storage.get('pl')) || {};
    const s = view(st, overlay(past, w), w, wk, t, me, me ? Object.values(joined).filter(r => r === me).length : 0);
    const seen = await this.ctx.storage.get('v:' + wk.key);
    if (seen) { s.visitors = Object.keys(seen.t).length; s.since = seen.since; }
    s.act = activists(st, pl, me, now);
    // מתי ומה נלמד לאחרונה (רק בשעה האחרונה), בלי שום פרט על מי
    s.last = w.last && now - w.last[1] < 3600e3 ? [w.last[0], Math.max(1, Math.round((now - w.last[1]) / 60e3))] : null;
    // החבורה: מי שהצטרף דרך אותו קישור אישי כמוני (או דרכי), ומה נלמד שם השבוע
    s.circle = circle(w, joined, t, me);
    return json({ ...extra, s });
  }

  // מה שנלמד בשבועות קודמים בסוגים המצטברים. אותו חלק שנלמד בשני שבועות נספר לסבב הבא.
  async learnedBefore(key) {
    const past = {};
    for (const [sk, val] of await this.ctx.storage.list({ prefix: 'w:' })) {
      if (sk >= 'w:' + key) continue;
      for (const [k, e] of Object.entries(val.u)) if (e[2] && !WEEKLY.includes(k.split('.')[0])) place(past, k, 2);
    }
    return past;
  }

  // ניקוד: רק על לימוד אמיתי. מצטרף מזכה את מי שהביא אותו פעם אחת בלבד.
  async score(t, real, fast, now, wk) {
    const pl = (await this.ctx.storage.get('pl')) || {};
    const me = await tag(t);
    if (!pl[me] && Object.keys(pl).length >= MAX_PLAYERS) return;
    const p = pl[me] = pl[me] || {};
    if (fast) p.sus = (p.sus || 0) + fast;
    if (real) {
      const month = monthKey(now);
      if (!p.l) {
        p.l = 1;
        const joined = (await this.ctx.storage.get('ref')) || {};
        const r = joined[t] && joined[t] !== me ? pl[joined[t]] : null;
        if (r) {
          if (!r.qw || r.qw[0] !== wk.key) r.qw = [wk.key, 0];
          if (r.qw[1] < BRING_CAP) { r.qw[1]++; r.q = (r.q || 0) + 1; addPoints(r, month, BRING_PTS); }
        }
      }
      if (p.wk !== wk.key) {
        const prev = new Date(Date.parse(wk.key) - 7 * 864e5).toISOString().slice(0, 10);
        p.st = p.wk === prev ? (p.st || 1) + 1 : 1;
        p.wk = wk.key;
        if (p.st >= 2) addPoints(p, month, STREAK_PTS);
      }
    }
    await this.ctx.storage.put('pl', pl);
  }

  async rateLimit() {
    const now = this.now();
    let r = (await this.ctx.storage.get('rl')) || { s: now, n: 0 };
    if (now - r.s > 3600e3) r = { s: now, n: 0 };
    r.n++;
    await this.ctx.storage.put('rl', r);
    await this.ctx.storage.setAlarm(r.s + 2 * 3600e3);
    return r.n > NEW_PER_HOUR ? json({ error: 'rate' }, 429) : json({ ok: true });
  }

  async create(id, b) {
    if (await this.ctx.storage.get('st')) return json({ error: 'קיים' }, 409);
    const m = cleanMeta(b && b.m);
    if (!m) return json({ error: 'חסר שם ללוח או סוג לימוד' }, 400);
    const a = shortId(16);
    await this.ctx.storage.put('st', { id, m, at: this.now(), ah: await sha(a), total: 0, keep: 1 });
    await this.ctx.storage.setAlarm(this.now() + KEEP_MS);
    return json({ id, a });
  }

  async admin(st, b) {
    if (!b.a || (await sha(clean(b.a, 40))) !== st.ah) return json({ error: 'אין הרשאה' }, 403);
    if (b.op === 'hide') {
      const pl = (await this.ctx.storage.get('pl')) || {};
      const k = clean(b.k, 10);
      if (!Object.prototype.hasOwnProperty.call(pl, k)) return json({ error: 'לא נמצא' }, 404);
      pl[k].h = 1;
      await this.ctx.storage.put('pl', pl);
      return json({ ok: true });
    }
    if (b.op === 'board') {
      st.noBoard = b.on ? 0 : 1;
      await this.ctx.storage.put('st', st);
      return json({ ok: true });
    }
    if (b.op === 'sets') {
      st.m.sets = Object.keys(SETS).filter(s => st.m.sets.includes(s) || (Array.isArray(b.sets) && b.sets.includes(s)));
      await this.ctx.storage.put('st', st);
      return json({ ok: true, sets: st.m.sets });
    }
    if (b.op === 'keep') {
      st.keep = b.on ? 1 : 0;
      await this.ctx.storage.put('st', st);
      return json({ ok: true, keep: st.keep });
    }
    if (b.op === 'sub') {
      st.m.sub = clean(b.sub, 140);
      await this.ctx.storage.put('st', st);
      return json({ ok: true, sub: st.m.sub });
    }
    // גיבוי: כל מה ששמור בלוח, למנהל בלבד
    if (b.op === 'export') return json({ ok: true, data: Object.fromEntries(await this.ctx.storage.list()) });
    if (b.op !== 'delete') return json({ error: 'פעולה לא מוכרת' }, 400);
    await this.ctx.storage.deleteAll();
    return json({ ok: true, deleted: true });
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}

// כינוי לטבלה הציבורית: בלי ספרות (טלפון) ובלי מילים פוגעניות, ועד 14 תווים
export function nickname(s) {
  const n = clean(s, 30);
  return !n || BAD_NICK.test(n) ? '' : n.slice(0, 14).trim();
}
export const autoName = k => 'לומד ' + (parseInt(k.slice(0, 6), 16) % 900 + 100);
export function monthKey(ms) { const p = ilParts(ms); return p.year + '-' + p.month; }
function addPoints(p, month, n) {
  p.pts = (p.pts || 0) + n;
  p.m = p.m && p.m[0] === month ? [month, p.m[1] + n] : [month, n];
}
export const rankOf = q => RANKS.reduce((r, [need, name]) => q >= need ? name : r, '');

export function circle(w, joined, t, me) {
  if (!t) return null;
  const code = joined[t] || me;
  const people = new Set(Object.keys(joined).filter(x => joined[x] === code));
  if (!people.size) return null;
  if (code === me) people.add(t);
  const done = Object.values(w.u).filter(e => e[2] && people.has(e[1])).length;
  return { done, people: people.size };
}

// מסך הפעילים: מה שלי, וטבלת החודש בכינויים בלבד
export function activists(st, pl, me, now) {
  const month = monthKey(now);
  const mp = p => p.m && p.m[0] === month ? p.m[1] : 0;
  const name = k => !pl[k].h && pl[k].n ? pl[k].n : autoName(k);
  const p = (me && pl[me]) || {};
  const q = p.q || 0;
  const next = RANKS.find(r => q < r[0]);
  const top = st.noBoard ? [] : Object.keys(pl).filter(k => mp(pl[k]) > 0)
    .sort((a, b) => mp(pl[b]) - mp(pl[a])).slice(0, 10)
    .map(k => ({ k, n: name(k), p: mp(pl[k]), r: rankOf(pl[k].q || 0) }));
  return {
    me: { name: me ? (p.n && !p.h ? p.n : autoName(me)) : '', pts: p.pts || 0, month: mp(p), q, streak: p.st || 0, rank: rankOf(q), next: next ? [next[0] - q, next[1]] : null },
    top, hidden: !!st.noBoard,
  };
}

// חלקים שנתפסו ולא סומנו חוזרים למאגר, פעם אחת בשבוע (חמישי 20:00)
function release(w) {
  if (w.released) return false;
  w.released = 1;
  w.back = w.back || {};
  for (const [k, e] of Object.entries(w.u)) if (!e[2]) { delete w.u[k]; w.back[k] = 1; }
  return true;
}

// החלק הפנוי הבא: קודם "דחוף", אחר כך לפי הסדר; כשסבב נלקח כולו נפתח סבב חדש
export function pick(w, set, N, i, map = overlay({}, w)) {
  const busy = k => map[k] || w.u[k];
  if (i === null) {
    const urgent = Object.keys(w.back || {}).find(k => k.startsWith(set + '.') && !busy(k));
    if (urgent) return urgent;
  }
  for (let r = 0; r < MAX_ROUNDS; r++) {
    let full = true;
    for (let k = 0; k < N; k++) if (!busy(set + '.' + r + '.' + k)) { full = false; break; }
    if (full) continue;
    if (i !== null) return busy(set + '.' + r + '.' + i) ? null : set + '.' + r + '.' + i;
    for (let k = 0; k < N; k++) if (!busy(set + '.' + r + '.' + k)) return set + '.' + r + '.' + k;
  }
  return null;
}

// מפה של מצב החלקים (1 נלקח, 2 נלמד). אם המקום בסבב תפוס – עוברים לסבב הבא
function place(map, k, v) {
  const [set, r, i] = k.split('.');
  let n = +r;
  while (map[set + '.' + n + '.' + i] && n < MAX_ROUNDS - 1) n++;
  map[set + '.' + n + '.' + i] = v;
}
export function overlay(past, w) {
  const map = { ...past };
  for (const [k, e] of Object.entries(w.u)) place(map, k, e[2] ? 2 : 1);
  return map;
}

// מה שכל אחד רואה: בלי מזהים של אחרים
function view(st, map, w, wk, t, me, brought) {
  const sets = {}, mine = [], people = new Set();
  let taken = 0, done = 0;
  for (const set of st.m.sets) sets[set] = { n: SETS[set], rounds: 0, round: 0, taken: '', done: 0 };
  const count = {};
  for (const [k, v] of Object.entries(map)) if (v === 2) { const [set, r] = k.split('.'); count[set + '.' + r] = (count[set + '.' + r] || 0) + 1; }
  for (const [k, e] of Object.entries(w.u)) {
    taken++; if (e[2]) done++;
    if (e[1]) people.add(e[1]);
    if (t && e[1] === t) mine.push([k, e[2]]);
  }
  for (const set of st.m.sets) {
    const s = sets[set];
    if (st.keep && !WEEKLY.includes(set)) s.keep = 1;
    for (let r = 0; r < MAX_ROUNDS; r++) {
      if (count[set + '.' + r] === s.n) s.rounds++;
      let str = '', full = true;
      for (let k = 0; k < s.n; k++) { const v = map[set + '.' + r + '.' + k]; str += v || '0'; if (!v) full = false; }
      if (!full) { s.round = r; s.taken = str; break; }
    }
    s.done = Object.entries(count).filter(([k]) => k.startsWith(set + '.')).reduce((a, [, n]) => a + n, 0);
  }
  const urgent = Object.keys(w.back || {}).filter(k => !map[k] && !w.u[k]).length;
  return { id: st.id, keep: st.keep ? 1 : 0, m: st.m, week: wk.key, late: wk.late, sets, mine, taken, done, rep: w.rep || 0, urgent, people: people.size, learners: new Set(Object.values(w.u).filter(e => e[2] && e[1]).map(e => e[1])).size, total: st.total || 0, me, brought };
}

function sharePage(st) {
  const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const title = st ? st.m.title : 'חלוקת לימוד משותפת';
  const desc = st && st.m.sub ? st.m.sub : 'כל אחד לוקח חלק, לומד ומסמן. ביחד מסיימים.';
  const to = st ? PAGE + '?b=' + st.id : PAGE;
  const html = '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + h(title) + '</title><meta name="robots" content="noindex"><meta name="description" content="' + h(desc) + '">' +
    '<meta property="og:type" content="website"><meta property="og:locale" content="he_IL"><meta property="og:site_name" content="hakelim.com">' +
    '<meta property="og:title" content="' + h(title) + '"><meta property="og:description" content="' + h(desc) + '">' +
    '<meta property="og:image" content="https://hakelim.com/assets/og-chaluka.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta property="og:url" content="' + h(to) + '"><meta name="twitter:card" content="summary_large_image">' +
    '<meta http-equiv="refresh" content="0;url=' + h(to) + '"></head><body><p><a href="' + h(to) + '">' + h(title) + '</a></p></body></html>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
}

export function cleanMeta(b) {
  if (!b) return null;
  const title = clean(b.title, 60);
  const sets = Object.keys(SETS).filter(s => Array.isArray(b.sets) && b.sets.includes(s));
  if (!title || !sets.length) return null;
  return { title, sub: clean(b.sub, 140), by: clean(b.by, 40), sets };
}

function corsHeaders(origin) {
  const ok = ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = { Vary: 'Origin' };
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
const clean = (s, max) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
async function readJson(req) { try { const t = await req.text(); if (t.length > 4000) return null; const o = t ? JSON.parse(t) : {}; return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
function shortId(len) {
  let s = '';
  for (const b of crypto.getRandomValues(new Uint8Array(len))) s += ALPHA[b % ALPHA.length];
  return s;
}
async function sha(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// תג קצר לקישור האישי של שגריר, שלא חושף את המזהה
async function tag(t) { return (await sha('ref|' + t)).slice(0, 10); }
