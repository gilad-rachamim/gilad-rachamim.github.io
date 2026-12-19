// רשימת הפתיחה של "קשר לחיים" (/kelim/shiduchim/) ובקשות הקדשה. Cloudflare Worker + D1, נפרד מכל שרת אחר.
// ברשימה נשמר: מייל, גבר/אישה, גיל, אזור, פנוי/תפוס, קוד הזמנה. כתובת IP רק כ-hash עם סוד (הגבלת ספאם).
// שלב א של המאגר (8.12.2026): מי שבוחר מעלה כרטיס ותמונה, בהסכמה מפורשת. אף נקודת קצה ציבורית לא מחזירה אותם.
// שלב ב: כל עוד env.OPEN אינו '1' רק בעל הכרטיס (token) ורק גילעד (env.ADMIN) רואים אותם. כשפתוח – גם נרשם
// מאומת עם כרטיס מאושר מהמין השני, ודרך הקשר רק אחרי אישור הדדי.
import { DEMO, reviewOn, reviewToken, reviewValid } from './review.js';

const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com', 'https://gilad-rachamim.github.io'];
const AREAS = ['צפון', 'חיפה והקריות', 'שרון', 'מרכז', 'ירושלים והסביבה', 'יהודה ושומרון', 'שפלה', 'דרום', 'חו"ל'];
const KINDS = ['zivug', 'refua', 'ilui', 'hodaya'];
// שאלת רשות בלבד: שמירת שבת. כל ערך אחר נשמר ריק. נמחק יחד עם הרשומה בהסרה.
const SHABBAT = ['shomer', 'masorti', 'lo'];
const JOIN_PER_DAY = 10, HAK_PER_DAY = 5, EV_PER_DAY = 60;
// אירועי מדידה: סוג בלבד + מקור + יום. בלי שם, מייל או טקסט חופשי. ip רק כ-hash להגבלת ספאם ולא יוצא החוצה.
const EVENTS = ['card_built', 'card_download', 'share_click', 'join_click', 'meet_first', 'meet_continue', 'engaged', 'gift_click',
  'shutaf_click', 'hakdasha_click', 'chupa_click', 'mail_back', 'upload_open', 'upload_fail', 'upload_done', 'upload_exists', 'code_ok'];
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

async function body(req, max = 4000) {
  const t = await req.text();
  if (t.length > max) throw new Error('big');
  return JSON.parse(t || '{}');
}

// ה-hash של כתובת ה-IP משמש רק להגבלות קצב של יממה: אחרי 90 יום מוחקים אותו. הסכמות (consents) נשארות כראיה
const IP_KEEP_DAYS = 90;
async function forgetOldIps(env) {
  const before = new Date(Date.now() - IP_KEEP_DAYS * 86400000).toISOString();
  await env.DB.prepare("UPDATE waitlist SET ip = '' WHERE ip != '' AND created < ?").bind(before).run();
  await env.DB.prepare("UPDATE hakdasha SET ip = '' WHERE ip != '' AND created < ?").bind(before).run();
  await env.DB.prepare("UPDATE events SET ip = '' WHERE day < ? AND ip != ''").bind(before.slice(0, 10)).run();
}
async function recent(env, table, ip) {
  const since = new Date(Date.now() - 86400000).toISOString();
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ip = ? AND created > ?`).bind(ip, since).first();
  return r ? r.n : 0;
}

// הכתובת של צינור המיילים (Apps Script). נשלח אליה רק nonce חד-פעמי; את המייל עצמו היא מושכת מ-/claim
const MAILER = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
const GIFT_EVERY = 3;
// סוגי מייל שהם קישור כניסה: בקשת כניסה, "הכרטיס אושר", "צריך תיקון", "מחכה הצעה", "יש תשובה חיובית"
const ENTRY = ['login', 'approved', 'fix', 'offer', 'match', 'open'];

async function referrals(env, code) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE ref = ?').bind(code).first();
  return r.n;
}

async function poke(env, ctx, nonce) {
  const send = fetch(env.MAILER || MAILER, { method: 'POST', body: new URLSearchParams({ 'מקור': 'קשר לחיים: דואר', nonce }) }).catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(send); else await send;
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
    await poke(env, ctx, q.nonce);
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
  const q = nonce.length >= 16 && await env.DB.prepare("UPDATE mailq SET claimed = ? WHERE nonce = ? AND claimed = '' RETURNING who, kind, n, created")
    .bind(new Date().toISOString(), nonce).first();
  if (!q) return json(req, { error: 'nonce' }, 404);
  // התראה לגילעד: בלי שום פרט ובלי כתובת. הסקריפט שולח אותה רק לבעלים שלו
  if (q.kind === 'admin' || q.kind === 'report') return json(req, { ok: true, kind: q.kind, n: q.n });
  if (ENTRY.includes(q.kind)) {
    // קישור כניסה: תקף יום. מחליף את הקישור הישן ברגע השליחה (אם דלף – מפסיק לעבוד), ומכאן המייל מאומת:
    // את הקישור החדש מקבלת רק תיבת הדואר. מי שכבר אומת לא מנותק בגלל מייל אישור או תיקון.
    if (Date.now() - Date.parse(q.created) > 86400000) return json(req, { error: 'old' }, 404);
    await env.DB.prepare("UPDATE waitlist SET token = ?, mail_ok = 1 WHERE id = ? AND (mail_ok = 0 OR ? = 'login')").bind(rand(18), q.who, q.kind).run();
  }
  const w = await env.DB.prepare('SELECT email, code, token FROM waitlist WHERE id = ?').bind(q.who).first();
  if (!w) return json(req, { error: 'gone' }, 404);
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist').first();
  const out = { ok: true, email: w.email, code: w.code, token: w.token, kind: q.kind, n: q.n, total: t.n };
  if (q.kind === 'login') out.otp = await newOtp(env, q.who);
  return json(req, out);
}

// קוד בן 6 ספרות במייל הכניסה: מקלידים אותו בדף שבו מולא הכרטיס (שנשמר רק בדפדפן ההוא), בלי לעבור דפדפן.
// תקף 30 דקות, 5 ניסיונות, פעם אחת. נשמר רק hash; קוד חדש מחליף את הקודם.
const OTP_MINUTES = 30, OTP_TRIES = 5, OTP_IP_PER_DAY = 30;
async function otpHash(env, who, otp) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.SALT || 'dev') + '|otp|' + who + '|' + otp));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
async function newOtp(env, who) {
  const otp = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  const exp = new Date(Date.now() + OTP_MINUTES * 60000).toISOString();
  await env.DB.prepare('INSERT OR REPLACE INTO logincodes (who, hash, exp, tries) VALUES (?,?,?,0)').bind(who, await otpHash(env, who, otp), exp).run();
  return otp;
}
// אותה תשובה לכל כישלון, כדי שאי אפשר לגלות מי רשום
async function loginCode(req, env, d) {
  const email = clip(d.email, 120).toLowerCase(), otp = clip(d.otp, 12).replace(/\D/g, '');
  if (!(await take(env, 0, 'otp-' + await ipHash(req, env), day(), OTP_IP_PER_DAY))) return json(req, { error: 'limit' }, 429);
  const w = otp.length === 6 && await env.DB.prepare('SELECT id, token FROM waitlist WHERE email = ?').bind(email).first();
  const c = w && await env.DB.prepare('UPDATE logincodes SET tries = tries + 1 WHERE who = ? AND tries < ? AND exp > ? RETURNING hash')
    .bind(w.id, OTP_TRIES, new Date().toISOString()).first();
  if (!c || c.hash !== await otpHash(env, w.id, otp)) return json(req, { error: 'code' }, 400);
  await env.DB.prepare('DELETE FROM logincodes WHERE who = ?').bind(w.id).run();
  return json(req, { ok: true, token: w.token });
}

// שליחת מייל הפתיחה נכשלה: ה-nonce חוזר לתור, ו-openMail ידקור אותו שוב. רק kind='open'
async function unclaim(req, env, d) {
  const nonce = clip(d.nonce, 40);
  const q = nonce.length >= 16 && await env.DB.prepare("UPDATE mailq SET claimed = '' WHERE nonce = ? AND kind = 'open' AND claimed != '' RETURNING nonce")
    .bind(nonce).first();
  return q ? json(req, { ok: true }) : json(req, { error: 'nonce' }, 404);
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
  const me = await env.DB.prepare('SELECT id, code, status, gender, seen, mail_ok FROM waitlist WHERE token = ?').bind(token).first();
  if (me && me.seen !== day()) await env.DB.prepare('UPDATE waitlist SET seen = ? WHERE id = ?').bind(day(), me.id).run();
  return me;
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

// ---------- המאגר, שלב א: העלאת כרטיס לאישור ----------
const CONSENT_VER = '2026-12-08';
const PHOTO_MAX = 300 * 1024;
const SAVE_PER_DAY = 3, PHOTO_PER_DAY = 5, LOGIN_PER_HOUR = 3, LOGIN_IP_PER_DAY = 10;
const CARD_MAX = { name: 24, city: 30, height: 8, life: 30, work: 80, family: 100, about: 240, want: 240, ages: 12, contact: 60 };
const MARITAL = { m: ['רווק', 'גרוש', 'אלמן'], f: ['רווקה', 'גרושה', 'אלמנה'] };
const MODES = ['all', 'mutual', 'none'];
// כמו clip, אבל שומר ירידות שורה בטקסטים
const text = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, n);

// תקרה: מגדיל מונה ומחזיר אם עדיין בתוך המכסה לתקופה (יום או שעה)
async function take(env, who, kind, period, cap) {
  const r = await env.DB.prepare('INSERT INTO usage (who, day, kind, n) VALUES (?,?,?,1) ON CONFLICT (who, day, kind) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(who, period, kind).first();
  return r.n <= cap;
}
async function mailHash(env, id) {
  const w = await env.DB.prepare('SELECT email FROM waitlist WHERE id = ?').bind(id).first();
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((env.SALT || 'dev') + '|' + w.email));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
async function logConsent(req, env, id, kinds) {
  const hash = await mailHash(env, id), iph = await ipHash(req, env), at = new Date().toISOString();
  for (const k of kinds) {
    await env.DB.prepare('INSERT INTO consents (mailhash, kind, ver, at, iph) VALUES (?,?,?,?,?)').bind(hash, k, CONSENT_VER, at, iph).run();
  }
}

async function queueMail(env, ctx, who, kind, n) {
  const nonce = rand(32);
  await env.DB.prepare('INSERT OR REPLACE INTO mailq (nonce, who, kind, n, created) VALUES (?,?,?,?,?)').bind(nonce, who, kind, n, new Date().toISOString()).run();
  await poke(env, ctx, nonce);
}
// "כרטיס חדש מחכה": לכל היותר אחת לשעה, רק מספר הממתינים. כשל כאן לא מפיל את השמירה
async function alertAdmin(env, ctx) {
  try {
    if (!(await take(env, 0, 'admin-alert', new Date().toISOString().slice(0, 13), 1))) return;
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM cards WHERE state = 'pending'").first();
    await queueMail(env, ctx, 0, 'admin', r.n);
  } catch (e) {}
}

async function cardSave(req, env, d, me, ctx) {
  const c = d.card || {};
  const mode = d.photoMode;
  if (!MODES.includes(mode)) return json(req, { error: 'mode' }, 400);
  if (d.publish !== true || d.declare !== true || (mode !== 'none' && d.photoOk !== true)) return json(req, { error: 'consent' }, 400);
  if (c.gender !== me.gender) return json(req, { error: 'gender' }, 400);
  const age = Number(c.age);
  if (!Number.isInteger(age) || age < 18 || age > 99) return json(req, { error: 'age' }, 400);
  if (!AREAS.includes(c.area)) return json(req, { error: 'area' }, 400);
  const card = { gender: me.gender, age, area: c.area, status: MARITAL[me.gender].includes(c.status) ? c.status : '' };
  for (const [k, n] of Object.entries(CARD_MAX)) card[k] = text(c[k], n);
  if (card.name.length < 2) return json(req, { error: 'name' }, 400);
  if (card.contact.length < 5) return json(req, { error: 'contact' }, 400);
  if (!(await take(env, me.id, 'card', day(), SAVE_PER_DAY))) return json(req, { error: 'limit' }, 429);
  const now = new Date().toISOString(), suggest = d.suggest === true ? 1 : 0;
  await env.DB.prepare(`INSERT INTO cards (who, data, state, photo_mode, suggest_ok, consent_ver, consent_at, submitted) VALUES (?,?,'pending',?,?,?,?,?)
    ON CONFLICT (who) DO UPDATE SET data = excluded.data, state = CASE WHEN cards.state = 'hidden' THEN 'hidden' ELSE 'pending' END, photo_mode = excluded.photo_mode, suggest_ok = excluded.suggest_ok,
    consent_ver = excluded.consent_ver, consent_at = excluded.consent_at, submitted = excluded.submitted, reviewed = '', note = ''`)
    .bind(me.id, JSON.stringify(card), mode, suggest, CONSENT_VER, now, now).run();
  if (mode === 'none') await env.DB.prepare('DELETE FROM photos WHERE who = ?').bind(me.id).run();
  await logConsent(req, env, me.id, ['publish', 'declare', ...(mode === 'none' ? [] : ['photo']), ...(suggest ? ['suggest'] : [])]);
  await alertAdmin(env, ctx);
  return json(req, { ok: true, state: 'pending' });
}

// JPEG ב-base64 → בתים, או null אם זה לא JPEG
function jpegBytes(v) {
  try {
    const bin = atob(String(v || '').replace(/^data:image\/jpeg;base64,/, ''));
    const b = Uint8Array.from(bin, (x) => x.charCodeAt(0));
    return b.length >= 100 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? b : null;
  } catch (e) { return null; }
}

async function cardPhoto(req, env, d, me, ctx) {
  const c = await env.DB.prepare('SELECT photo_mode FROM cards WHERE who = ?').bind(me.id).first();
  if (!c || c.photo_mode === 'none') return json(req, { error: 'consent' }, 400);
  const bytes = jpegBytes(d.jpg);
  if (!bytes) return json(req, { error: 'photo' }, 400);
  if (bytes.length > PHOTO_MAX) return json(req, { error: 'big' }, 400);
  if (!(await take(env, me.id, 'photo', day(), PHOTO_PER_DAY))) return json(req, { error: 'limit' }, 429);
  const now = new Date().toISOString();
  await env.DB.prepare(`INSERT INTO photos (who, jpg, bytes, uploaded) VALUES (?,?,?,?)
    ON CONFLICT (who) DO UPDATE SET jpg = excluded.jpg, bytes = excluded.bytes, uploaded = excluded.uploaded`).bind(me.id, bytes, bytes.length, now).run();
  await env.DB.prepare("UPDATE cards SET state = CASE WHEN state = 'hidden' THEN 'hidden' ELSE 'pending' END, submitted = ?, reviewed = '', note = '' WHERE who = ?").bind(now, me.id).run();
  await alertAdmin(env, ctx);
  return json(req, { ok: true });
}

// col: קבוע מהקוד בלבד (jpg = מה שהועלה, thumb/live = מה שאושר)
async function photoUrl(env, who, col = 'jpg') {
  const p = await env.DB.prepare(`SELECT ${col} AS jpg FROM photos WHERE who = ?`).bind(who).first();
  if (!p || !p.jpg) return '';
  const b = new Uint8Array(p.jpg);
  let bin = '';
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return 'data:image/jpeg;base64,' + btoa(bin);
}

async function cardMine(req, env, me) {
  const c = await env.DB.prepare('SELECT data, state, photo_mode, suggest_ok, note FROM cards WHERE who = ?').bind(me.id).first();
  if (!c) return json(req, { ok: true, card: null });
  return json(req, { ok: true, card: JSON.parse(c.data), state: c.state, note: c.note, photoMode: c.photo_mode, suggest: !!c.suggest_ok, photo: await photoUrl(env, me.id) });
}

// שינוי הצגת התמונה בלי להעלות מחדש. "בלי תמונה" מוחק אותה; להחזיר תמונה אפשר רק בהעלאה עם הסכמה
async function cardMode(req, env, d, me) {
  const c = await env.DB.prepare('SELECT photo_mode FROM cards WHERE who = ?').bind(me.id).first();
  if (!c || !MODES.includes(d.photoMode) || (c.photo_mode === 'none' && d.photoMode !== 'none')) return json(req, { error: 'mode' }, 400);
  await env.DB.prepare('UPDATE cards SET photo_mode = ? WHERE who = ?').bind(d.photoMode, me.id).run();
  if (d.photoMode === 'none') await env.DB.prepare('DELETE FROM photos WHERE who = ?').bind(me.id).run();
  else if (d.photoMode !== c.photo_mode) await logConsent(req, env, me.id, ['photo-' + d.photoMode]);
  return json(req, { ok: true, photoMode: d.photoMode });
}

// מחיקת כרטיס: גם ההצעות והחסימות שלי. חסימות שאחרים שמו עליי והדיווחים עליי נשארים,
// כדי שמחיקה והעלאה מחדש לא יחזירו אותי למי שחסם
async function dropCard(env, id) {
  await env.DB.prepare('DELETE FROM proposals WHERE lo = ?1 OR hi = ?1').bind(id).run();
  await env.DB.prepare('DELETE FROM blocks WHERE who = ?').bind(id).run();
  await env.DB.prepare('DELETE FROM photos WHERE who = ?').bind(id).run();
  await env.DB.prepare('DELETE FROM cards WHERE who = ?').bind(id).run();
}

// קישור כניסה למייל. התשובה זהה תמיד, כדי שאי אפשר לגלות מי רשום
async function login(req, env, d, ctx) {
  const email = clip(d.email, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(req, { error: 'email' }, 400);
  if (!(await take(env, 0, 'login-' + await ipHash(req, env), day(), LOGIN_IP_PER_DAY))) return json(req, { error: 'limit' }, 429);
  const w = await env.DB.prepare('SELECT id FROM waitlist WHERE email = ?').bind(email).first();
  if (w && await take(env, w.id, 'login', new Date().toISOString().slice(0, 13), LOGIN_PER_HOUR)) {
    await queueMail(env, ctx, w.id, 'login', Date.now());
  }
  return json(req, { ok: true });
}

// ---------- שלב ב: דפדוף, הצעה לשיחה, דיווח וחסימה. סגור עד env.OPEN === '1' ----------
// פתיחה: הסוד OPEN=1 פותח מיד, OPEN=0 סוגר (מתג חירום), ובלי סוד – נפתח לבד בשעה שב-OPEN_AT
const isOpen = (env) => env.OPEN === '1' || (env.OPEN === undefined && Date.parse(env.OPEN_AT || '') <= Date.now());

// מייל "המאגר נפתח" לכל הפנויים. רץ רק כשגילעד הגדיר OPEN_MAIL=1. שורה אחת לכל נרשם, בלי cron (מגבלת החשבון): רץ מהביקור הראשון בדף אחרי הפתיחה
async function openMail(env, ctx) {
  if (env.OPEN_MAIL !== '1' || !isOpen(env) || Date.now() - Date.parse(env.OPEN_AT || '') > 86400000) return;
  await env.DB.prepare(`INSERT OR IGNORE INTO mailq (nonce, who, kind, n, created)
    SELECT lower(hex(randomblob(16))), id, 'open', 0, ? FROM waitlist WHERE status = 'free'`).bind(new Date().toISOString()).run();
  // עד 20 בכל קריאה (מגבלת הבקשות היוצאות של Cloudflare). מי שלא נמשך נדקר שוב בקריאה הבאה
  const q = await rows(env, "SELECT nonce FROM mailq WHERE kind = 'open' AND claimed = '' LIMIT 20");
  for (const r of q) await poke(env, ctx, r.nonce);
}
const BROWSE = ['/browse', '/photo', '/propose', '/answer', '/mine', '/close', '/report', '/block'];
const PER_PAGE = 12, VIEWS_PER_DAY = 40, PROPOSE_PER_DAY = 5, PENDING_MAX = 10, TALKS_MAX = 3, REPORT_PER_DAY = 5, HIDE_AT = 2, EXPIRE_DAYS = 10;
const REASONS = ['fake', 'photo', 'notfree', 'conduct', 'other'];
// רשימה לבנה: רק השדות האלה יוצאים לצד השני. contact לא כאן, ושדה חדש לא ידלוף מעצמו
const PUBLIC = ['name', 'age', 'city', 'area', 'height', 'status', 'life', 'work', 'family', 'about', 'want', 'ages'];
const publicCard = (c) => Object.fromEntries(PUBLIC.map((k) => [k, c[k] == null ? '' : c[k]]));
const ago = (n) => new Date(Date.now() - n * 86400000).toISOString();
const rows = async (env, sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];

// המצב של הצופה עצמו. רק 'open' רואה כרטיסים של אחרים
async function viewer(env, me) {
  const c = await env.DB.prepare('SELECT state, live, note FROM cards WHERE who = ?').bind(me.id).first();
  if (!c) return { state: 'nocard' };
  if (c.state === 'hidden') return { state: 'hidden' };
  if (!c.live) return c.state === 'rejected' ? { state: 'fix', note: c.note } : { state: 'pending' };
  if (!me.mail_ok) return { state: 'mail' };
  if (!isOpen(env)) return { state: 'closed' };
  const contact = JSON.parse(c.live).contact || '';
  return { state: me.status === 'taken' ? 'taken' : 'open', member: true, contact };
}

// מי נראה למי: מין שני, גרסה מאושרת שלא הוסתרה, בלי חסימה באף כיוון. ?1 = הצופה, ?2 = המין שלו
// לא נכנס שנה: הכרטיס לא מוצג לאחרים. לא נמחק כלום, וכניסה אחת מחזירה אותו (byToken מעדכן seen)
const DORMANT_DAYS = 365;
const SEEN_SQL = `SELECT c.who, c.live, c.photo_mode, w.status, w.seen, p.live IS NOT NULL AS has_photo
  FROM cards c JOIN waitlist w ON w.id = c.who LEFT JOIN photos p ON p.who = c.who
  WHERE c.live != '' AND c.state != 'hidden' AND w.gender != ?2
  AND COALESCE(NULLIF(w.seen, ''), substr(w.created, 1, 10)) >= date('now', '-${DORMANT_DAYS} days')
  AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.who = ?1 AND b.whom = c.who) OR (b.who = c.who AND b.whom = ?1))`;
const target = (env, me, id) => env.DB.prepare(SEEN_SQL + ' AND c.who = ?3').bind(me.id, me.gender, id).first();
const pairOf = (env, a, b) => env.DB.prepare('SELECT * FROM proposals WHERE lo = ? AND hi = ?').bind(Math.min(a, b), Math.max(a, b)).first();
const talks = async (env, id) => (await env.DB.prepare("SELECT COUNT(*) AS n FROM proposals WHERE state = 'open' AND (lo = ?1 OR hi = ?1)").bind(id).first()).n;
// תפוגה בלי cron: מחושבת בכל קריאה להצעות
const expire = (env) => env.DB.prepare("UPDATE proposals SET state = 'expired', closed = ? WHERE state = 'sent' AND created < ?")
  .bind(new Date().toISOString(), ago(EXPIRE_DAYS)).run();
// 'incoming' מחכה לי, 'sent' מחכה לצד השני, 'open' שני הצדדים אישרו, 'done' לא התקדם (בלי לומר למה)
function relation(p, me) {
  if (!p) return '';
  if (p.state === 'open') return 'open';
  // סירוב: אצל השולח ממשיך להיראות "נשלח" עד מועד התפוגה, כדי שגם התזמון לא יגלה שסירבו
  if (p.state === 'expired' && p.by === me && p.created >= ago(EXPIRE_DAYS)) return 'sent';
  if (p.state !== 'sent') return 'done';
  return (p.lo === me ? p.lo_ok : p.hi_ok) ? 'sent' : 'incoming';
}
const photoFlag = (r, rel) => (!r.has_photo || r.photo_mode === 'none' ? 'none' : r.photo_mode === 'all' || rel === 'open' ? 'yes' : 'mutual');

async function teaser(env, me) {
  const mine = await env.DB.prepare('SELECT age FROM waitlist WHERE id = ?').bind(me.id).first();
  const all = await rows(env, SEEN_SQL + " AND w.status = 'free'", me.id, me.gender);
  const near = all.filter((r) => Math.abs(JSON.parse(r.live).age - mine.age) <= 5).length;
  return { waiting: all.length, near };
}

// תקרת צפיות: כרטיסים שונים ביום. רענון של אותו כרטיס לא נספר, ורשימת היום נמחקת למחרת
async function viewedToday(env, me) {
  await env.DB.prepare("DELETE FROM usage WHERE who = ? AND kind LIKE 'v:%' AND day != ?").bind(me.id, day()).run();
  return new Set((await rows(env, "SELECT kind FROM usage WHERE who = ? AND kind LIKE 'v:%'", me.id)).map((r) => Number(r.kind.slice(2))));
}
async function canView(env, me, seen, id) {
  if (seen.has(id)) return true;
  if (seen.size >= VIEWS_PER_DAY) return false;
  await take(env, me.id, 'v:' + id, day(), 1);
  seen.add(id);
  return true;
}

async function browse(req, env, d, me) {
  // הצצה למי שאין כרטיס (14.12.2026): רק מספרים, בלי שום פרט על מי מחכה
  const v = await viewer(env, me);
  if (v.state === 'nocard') return json(req, { ok: true, state: v.state, cards: [], ...await teaser(env, me) });
  if (v.state !== 'open') return json(req, { ok: true, state: v.state, note: v.note, cards: [] });
  const min = Number(d.ageMin) || 0, max = Number(d.ageMax) || 999;
  const areas = Array.isArray(d.areas) ? d.areas.filter((a) => AREAS.includes(a)) : [];
  const marital = Array.isArray(d.marital) ? d.marital.map(String) : [];
  const all = (await rows(env, SEEN_SQL + " AND w.status = 'free' ORDER BY w.seen DESC, c.who DESC", me.id, me.gender))
    .map((r) => ({ ...r, card: JSON.parse(r.live) }));
  const match = all.filter((r) => r.card.age >= min && r.card.age <= max && (!areas.length || areas.includes(r.card.area))
    && (!marital.length || marital.includes(r.card.status)));
  const page = Math.max(0, Math.floor(Number(d.page) || 0));
  const seen = await viewedToday(env, me), week = ago(6).slice(0, 10), cards = [];
  let limit = false;
  await expire(env);
  for (const r of match.slice(page * PER_PAGE, (page + 1) * PER_PAGE)) {
    if (!(await canView(env, me, seen, r.who))) { limit = true; continue; }
    const rel = relation(await pairOf(env, me.id, r.who), me.id);
    cards.push({ id: r.who, card: publicCard(r.card), photo: photoFlag(r, rel), active: r.seen >= week, rel });
  }
  // viewer: הקוד שמצויר על התמונות של מי שצופה
  return json(req, { ok: true, state: 'open', viewer: me.code, noContact: !v.contact, total: all.length, found: match.length, page, more: match.length > (page + 1) * PER_PAGE, limit, cards });
}

// התמונה המאושרת בלבד (לא ההעלאה שממתינה), כבתים, בלי כתובת ציבורית ובלי מטמון
async function photo(req, env, d, me) {
  const v = await viewer(env, me);
  if (!v.member) return json(req, { error: v.state }, 403);
  await expire(env);
  const id = Number(d.id) || 0, r = await target(env, me, id);
  const rel = r ? relation(await pairOf(env, me.id, id), me.id) : '';
  const talking = rel === 'open' || rel === 'incoming' || rel === 'sent';
  // מי שתפוס או שהצופה תפוס: רק בתוך הצעה קיימת
  if (!r || photoFlag(r, rel) !== 'yes' || (!talking && (v.state !== 'open' || r.status !== 'free'))) return json(req, { error: 'notfound' }, 404);
  if (!talking && !(await canView(env, me, await viewedToday(env, me), id))) return json(req, { error: 'limit' }, 429);
  const p = await env.DB.prepare(d.size === 'thumb' ? 'SELECT COALESCE(thumb, live) AS jpg FROM photos WHERE who = ?' : 'SELECT live AS jpg FROM photos WHERE who = ?').bind(id).first();
  if (!p || !p.jpg) return json(req, { error: 'notfound' }, 404);
  return new Response(new Uint8Array(p.jpg), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', ...cors(req) } });
}

// מייל שירות בלי שום פרט על הצד השני. לכל היותר אחד ביום מכל סוג, וכשל לא מפיל את הפעולה
async function serviceMail(env, ctx, who, kind, n) {
  try { if (await take(env, who, 'mail-' + kind, day(), 1)) await queueMail(env, ctx, who, kind, n); } catch (e) {}
}

async function propose(req, env, d, me, ctx) {
  const v = await viewer(env, me);
  if (v.state !== 'open') return json(req, { error: v.state }, 403);
  if (!v.contact) return json(req, { error: 'contact' }, 400);
  await expire(env);
  const id = Number(d.id) || 0, r = await target(env, me, id);
  if (!r || r.status !== 'free') return json(req, { error: 'notfound' }, 404);
  const old = await pairOf(env, me.id, id);
  if (old) return json(req, { error: relation(old, me.id) === 'incoming' ? 'incoming' : 'exists' }, 409);
  // גם הצעה שסורבה נספרת עד מועד התפוגה (כמו שהיא נראית לשולח)
  const pending = await env.DB.prepare("SELECT COUNT(*) AS n FROM proposals WHERE by = ? AND (state = 'sent' OR (state = 'expired' AND created >= ?))")
    .bind(me.id, ago(EXPIRE_DAYS)).first();
  if (pending.n >= PENDING_MAX) return json(req, { error: 'pending-limit' }, 429);
  if (await talks(env, me.id) >= TALKS_MAX) return json(req, { error: 'talks-limit' }, 429);
  if (!(await take(env, me.id, 'propose', day(), PROPOSE_PER_DAY))) return json(req, { error: 'limit' }, 429);
  const lo = Math.min(me.id, id), hi = Math.max(me.id, id);
  const p = await env.DB.prepare('INSERT INTO proposals (lo, hi, by, lo_ok, hi_ok, created) VALUES (?,?,?,?,?,?) ON CONFLICT (lo, hi) DO NOTHING RETURNING id')
    .bind(lo, hi, me.id, me.id === lo ? 1 : 0, me.id === hi ? 1 : 0, new Date().toISOString()).first();
  if (!p) return json(req, { error: 'exists' }, 409);
  await serviceMail(env, ctx, id, 'offer', p.id);
  return json(req, { ok: true, id: p.id });
}

// ההצעה לפי מזהה, רק אם אני אחד משני הצדדים
const myProposal = (env, me, id) => env.DB.prepare('SELECT * FROM proposals WHERE id = ?1 AND (lo = ?2 OR hi = ?2)').bind(Number(id) || 0, me.id).first();

async function answer(req, env, d, me, ctx) {
  const v = await viewer(env, me);
  if (!v.member) return json(req, { error: v.state }, 403);
  if (typeof d.yes !== 'boolean') return json(req, { error: 'yes' }, 400);
  await expire(env);
  const p = await myProposal(env, me, d.id);
  if (!p || relation(p, me.id) !== 'incoming') return json(req, { error: 'notfound' }, 404);
  const now = new Date().toISOString();
  if (!d.yes) {
    // סירוב נראה לצד השני בדיוק כמו תפוגה
    await env.DB.prepare("UPDATE proposals SET state = 'expired', answered = ?1, closed = ?1 WHERE id = ?2 AND state = 'sent'").bind(now, p.id).run();
    return json(req, { ok: true, rel: 'done' });
  }
  if (v.state !== 'open') return json(req, { error: v.state }, 403);
  if (!v.contact) return json(req, { error: 'contact' }, 400);
  const other = p.lo === me.id ? p.hi : p.lo;
  const r = await target(env, me, other);
  if (!r || r.status !== 'free') return json(req, { error: 'paused' }, 409);
  if (await talks(env, me.id) >= TALKS_MAX) return json(req, { error: 'talks-limit' }, 429);
  // אותה תשובה כמו "תפוס/ה": לא מגלים כמה שיחות פתוחות יש לצד השני
  if (await talks(env, other) >= TALKS_MAX) return json(req, { error: 'paused' }, 409);
  const u = await env.DB.prepare("UPDATE proposals SET lo_ok = 1, hi_ok = 1, state = 'open', answered = ? WHERE id = ? AND state = 'sent' RETURNING id").bind(now, p.id).first();
  if (!u) return json(req, { error: 'notfound' }, 404);
  await serviceMail(env, ctx, other, 'match', p.id);
  return json(req, { ok: true, rel: 'open' });
}

// ההצעות והשיחות שלי. דרך הקשר (contact) רק בשיחה פתוחה, ומהגרסה המאושרת
async function mine(req, env, me) {
  const v = await viewer(env, me);
  if (!v.member) return json(req, { ok: true, state: v.state, note: v.note, items: [] });
  await expire(env);
  const list = await rows(env, 'SELECT * FROM proposals WHERE lo = ?1 OR hi = ?1 ORDER BY created DESC LIMIT 50', me.id);
  const items = [];
  for (const p of list) {
    const other = p.lo === me.id ? p.hi : p.lo;
    const r = await target(env, me, other);
    if (!r) continue; // נחסם, הוסתר או הוסר
    const rel = relation(p, me.id);
    const item = { id: p.id, who: other, rel, paused: r.status === 'taken' };
    if (rel !== 'done') {
      const card = JSON.parse(r.live);
      item.card = publicCard(card);
      item.photo = photoFlag(r, rel);
      if (rel === 'open') item.contact = card.contact || '';
    } else item.name = JSON.parse(r.live).name;
    items.push(item);
  }
  return json(req, { ok: true, state: v.state, viewer: me.code, items });
}

// "לסיים בנעימות" או לבטל הצעה ששלחתי. מי שקיבל הצעה ו"סוגר" אותה נחשב כמו סירוב
async function close(req, env, d, me) {
  if (!me.mail_ok) return json(req, { error: 'mail' }, 403);
  const p = await myProposal(env, me, d.id);
  if (!p) return json(req, { error: 'notfound' }, 404);
  // גם ביטול של הצעה שסורבה (ונראית לשולח "נשלח") נסגר כרגיל
  await env.DB.prepare("UPDATE proposals SET state = CASE WHEN ?1 THEN 'expired' ELSE 'closed' END, closed = ?2 WHERE id = ?3 AND (state IN ('sent','open') OR (state = 'expired' AND by = ?4))")
    .bind(relation(p, me.id) === 'incoming' ? 1 : 0, new Date().toISOString(), p.id, me.id).run();
  return json(req, { ok: true });
}

// צד שאפשר לדווח עליו או לחסום: מין שני, עם כרטיס
const other = (env, me, id) => env.DB.prepare('SELECT c.who FROM cards c JOIN waitlist w ON w.id = c.who WHERE c.who = ? AND w.gender != ?').bind(id, me.gender).first();

const reportable = (env, me, id) => env.DB.prepare(`SELECT 1 AS x FROM cards c JOIN waitlist w ON w.id = c.who WHERE c.who = ?1 AND c.live != '' AND c.state != 'hidden'
  AND w.status = 'free' AND NOT EXISTS (SELECT 1 FROM blocks b WHERE b.who = ?1 AND b.whom = ?2)`).bind(id, me.id).first();

async function report(req, env, d, me, ctx) {
  const v = await viewer(env, me);
  if (!v.member) return json(req, { error: v.state }, 403);
  const id = Number(d.id) || 0;
  if (!REASONS.includes(d.reason)) return json(req, { error: 'reason' }, 400);
  if (await env.DB.prepare("SELECT 1 AS x FROM reports WHERE who = ? AND about = ? AND state = 'new'").bind(me.id, id).first()) return json(req, { ok: true });
  if (!(await take(env, me.id, 'report', day(), REPORT_PER_DAY))) return json(req, { error: 'limit' }, 429);
  // מדווחים רק על מי שהיה אפשר לראות (גם אחרי שחסמתי) או שיש בינינו הצעה. אחרת אותה תשובה ובלי רישום,
  // כדי שלא יגלו מזהים ולא יסתירו כרטיסים לפי ניחוש
  if (!(await other(env, me, id) && (await pairOf(env, me.id, id) || await reportable(env, me, id)))) return json(req, { ok: true });
  await env.DB.prepare('INSERT INTO reports (who, about, reason, text, created) VALUES (?,?,?,?,?)').bind(me.id, id, d.reason, text(d.text, 300), new Date().toISOString()).run();
  const n = await env.DB.prepare("SELECT COUNT(DISTINCT who) AS n FROM reports WHERE about = ? AND state = 'new' AND who != 0").bind(id).first();
  if (n.n >= HIDE_AT) await env.DB.prepare("UPDATE cards SET state = 'hidden' WHERE who = ?").bind(id).run();
  // התראה לגילעד: לכל היותר אחת לשעה, בלי שום פרט
  try {
    if (await take(env, 0, 'report-alert', new Date().toISOString().slice(0, 13), 1)) {
      const open = await env.DB.prepare("SELECT COUNT(*) AS n FROM reports WHERE state = 'new'").first();
      await queueMail(env, ctx, 0, 'report', open.n);
    }
  } catch (e) {}
  return json(req, { ok: true });
}

// התשובה זהה תמיד, כדי שאי אפשר לגלות מזהים. חסימה סוגרת גם הצעה או שיחה ביניהם
async function block(req, env, d, me) {
  if (!me.mail_ok) return json(req, { error: 'mail' }, 403);
  const id = Number(d.id) || 0;
  if (await other(env, me, id)) {
    await env.DB.prepare('INSERT OR IGNORE INTO blocks (who, whom) VALUES (?,?)').bind(me.id, id).run();
    await env.DB.prepare("UPDATE proposals SET state = 'closed', closed = ? WHERE lo = ? AND hi = ? AND state IN ('sent','open')")
      .bind(new Date().toISOString(), Math.min(me.id, id), Math.max(me.id, id)).run();
  }
  return json(req, { ok: true });
}

async function browsing(req, env, path, d, me, ctx) {
  if (!isOpen(env) && path !== '/browse' && path !== '/mine') return json(req, { error: 'closed' }, 403);
  if (path === '/browse') return browse(req, env, d, me);
  if (path === '/photo') return photo(req, env, d, me);
  if (path === '/propose') return propose(req, env, d, me, ctx);
  if (path === '/answer') return answer(req, env, d, me, ctx);
  if (path === '/mine') return mine(req, env, me);
  if (path === '/close') return close(req, env, d, me);
  if (path === '/report') return report(req, env, d, me, ctx);
  return block(req, env, d, me);
}

// ---------- מנהל: תור האישורים. רק עם env.ADMIN ----------
const isAdmin = (req, env) => { const a = req.headers.get('X-Admin') || ''; return !!env.ADMIN && a.length >= 12 && a === env.ADMIN; };

const PAGE = 20, THUMB_MAX = 20 * 1024;
// טלפון שהוסתר בטקסט חופשי: 7 ספרות ומעלה, גם עם מקפים, נקודות או רווחים
const hasPhone = (c) => ['about', 'want', 'family', 'work', 'life', 'city', 'name'].some((k) => /\d(?:[ .\-]?\d){6,}/.test(c[k] || ''));
const pageOf = (req) => Math.max(0, Math.floor(Number(new URL(req.url).searchParams.get('page')) || 0));
async function counts(env) {
  const r = (await env.DB.prepare('SELECT state, COUNT(*) AS n FROM cards GROUP BY state').all()).results || [];
  return Object.fromEntries(r.map((x) => [x.state, x.n]));
}

async function adminQueue(req, env) {
  const rows = (await env.DB.prepare(`SELECT c.who, c.data, c.photo_mode, c.suggest_ok, c.submitted, c.live != '' AS has_live, w.email, w.age AS reg_age,
    (SELECT COUNT(*) FROM reports r WHERE r.about = c.who AND r.state = 'new') AS reports FROM cards c
    JOIN waitlist w ON w.id = c.who WHERE c.state = 'pending' ORDER BY c.submitted LIMIT ${PAGE} OFFSET ?`).bind(pageOf(req) * PAGE).all()).results || [];
  const cards = [];
  for (const r of rows) {
    const card = JSON.parse(r.data);
    cards.push({ who: r.who, card, photoMode: r.photo_mode, suggest: !!r.suggest_ok, submitted: r.submitted, email: r.email, regAge: r.reg_age,
      edit: !!r.has_live, reports: r.reports, phone: hasPhone(card), photo: await photoUrl(env, r.who) });
  }
  return json(req, { ok: true, cards, counts: await counts(env) });
}

// כל הכרטיסים, כדי שאפשר יהיה להסתיר גם כרטיס שכבר אושר. מוצגת הגרסה המאושרת אם יש
async function adminAll(req, env) {
  const rows = (await env.DB.prepare(`SELECT c.who, c.data, c.live, c.state, c.photo_mode, w.email, w.status, w.seen FROM cards c
    JOIN waitlist w ON w.id = c.who ORDER BY c.submitted DESC LIMIT ${PAGE + 1} OFFSET ?`).bind(pageOf(req) * PAGE).all()).results || [];
  const cards = [];
  for (const r of rows.slice(0, PAGE)) {
    const card = JSON.parse(r.live || r.data);
    cards.push({ who: r.who, card, state: r.state, shown: !!r.live && r.state !== 'hidden', photoMode: r.photo_mode, email: r.email, taken: r.status === 'taken',
      seen: r.seen, phone: hasPhone(card), photo: await photoUrl(env, r.who, r.live ? 'live' : 'jpg') });
  }
  return json(req, { ok: true, cards, more: rows.length > PAGE, counts: await counts(env) });
}

async function adminReview(req, env, d, ctx) {
  const state = d.action === 'approve' ? 'approved' : d.action === 'reject' ? 'rejected' : '';
  const note = text(d.note, 200);
  if (!state) return json(req, { error: 'action' }, 400);
  if (state === 'rejected' && !note) return json(req, { error: 'note' }, 400);
  let thumb = null;
  if (state === 'approved' && d.thumb) {
    thumb = jpegBytes(d.thumb);
    if (!thumb || thumb.length > THUMB_MAX) return json(req, { error: 'thumb' }, 400);
  }
  const now = new Date().toISOString();
  // submitted חייב להתאים: אם הכרטיס השתנה אחרי שנפתח בדף, לא מאשרים משהו שלא נראה. כרטיס מוסתר לא חוזר דרך אישור.
  // דחייה לא נוגעת ב-live: הגרסה המאושרת הקודמת נשארת
  const r = await env.DB.prepare(`UPDATE cards SET state = ?1, note = ?2, reviewed = ?3, live = CASE WHEN ?1 = 'approved' THEN data ELSE live END,
    live_at = CASE WHEN ?1 = 'approved' THEN ?3 ELSE live_at END WHERE who = ?4 AND submitted = ?5 AND state != 'hidden' RETURNING who`)
    .bind(state, state === 'rejected' ? note : '', now, Number(d.who) || 0, clip(d.submitted, 30)).first();
  if (!r) return json(req, { error: 'changed' }, 409);
  if (state === 'approved') await env.DB.prepare('UPDATE photos SET live = jpg, thumb = ? WHERE who = ?').bind(thumb, r.who).run();
  await queueMail(env, ctx, r.who, state === 'approved' ? 'approved' : 'fix', Date.now());
  return json(req, { ok: true, state });
}

// הסתרה מיידית, והחזרה. מי שערך בזמן שהיה מוסתר חוזר לתור האישורים
async function adminHide(req, env, d) {
  const who = Number(d.who) || 0;
  let r = null;
  if (d.action === 'hide') {
    r = await env.DB.prepare("UPDATE cards SET state = 'hidden' WHERE who = ? RETURNING state").bind(who).first();
  } else if (d.action === 'unhide') {
    r = await env.DB.prepare(`UPDATE cards SET state = CASE WHEN live = data AND reviewed != '' THEN 'approved' ELSE 'pending' END
      WHERE who = ? AND state = 'hidden' RETURNING state`).bind(who).first();
  } else return json(req, { error: 'action' }, 400);
  if (!r) return json(req, { error: 'changed' }, 409);
  // החזרה אחרי בדיקה סוגרת את הדיווחים, כדי שדיווח בודד חדש לא יסתיר שוב
  if (d.action === 'unhide') await env.DB.prepare("UPDATE reports SET state = 'done' WHERE about = ?").bind(who).run();
  return json(req, { ok: true, state: r.state });
}

// דיווחים, הפתוחים קודם. about = 0: מי שדווח עליו כבר מחק את החשבון
async function adminReports(req, env) {
  const list = await rows(env, `SELECT r.id, r.who, r.about, r.reason, r.text, r.state, r.created, a.email AS about_email, b.email AS who_email,
    c.state AS card_state, COALESCE(NULLIF(c.live, ''), c.data) AS card FROM reports r
    LEFT JOIN waitlist a ON a.id = r.about LEFT JOIN waitlist b ON b.id = r.who LEFT JOIN cards c ON c.who = r.about
    ORDER BY r.state = 'done', r.id DESC LIMIT ${PAGE + 1} OFFSET ?`, pageOf(req) * PAGE);
  const reports = list.slice(0, PAGE).map((r) => ({ ...r, card: r.card ? JSON.parse(r.card) : null }));
  return json(req, { ok: true, reports, more: list.length > PAGE });
}
async function adminReportDone(req, env, d) {
  const r = await env.DB.prepare("UPDATE reports SET state = 'done' WHERE id = ? RETURNING id").bind(Number(d.id) || 0).first();
  return r ? json(req, { ok: true }) : json(req, { error: 'notfound' }, 404);
}

// דף המנהל נפתח כקובץ מהמחשב (Origin: null). ההרשאה היא הסוד בכותרת בלבד, בלי עוגיות
async function admin(req, env, path, ctx) {
  let res;
  if (!isAdmin(req, env)) res = json(req, { error: 'auth' }, 401);
  else if (req.method === 'GET' && path === '/admin/queue') res = await adminQueue(req, env);
  else if (req.method === 'GET' && path === '/admin/all') res = await adminAll(req, env);
  else if (req.method === 'POST' && path === '/admin/review') res = await adminReview(req, env, await body(req, 40000), ctx);
  else if (req.method === 'POST' && path === '/admin/hide') res = await adminHide(req, env, await body(req));
  else if (req.method === 'GET' && path === '/admin/reports') res = await adminReports(req, env);
  else if (req.method === 'POST' && path === '/admin/reports') res = await adminReportDone(req, env, await body(req));
  else res = json(req, { error: 'notfound' }, 404);
  res.headers.set('Access-Control-Allow-Origin', '*');
  return res;
}

// מצב הבודק: נתיבי /review/* בלבד. אסימון של נרשם נדחה כאן, ואסימון בודק לא קיים באף טבלה
async function review(req, env, path, d) {
  if (!reviewOn(env)) return json(req, { error: 'notfound' }, 404);
  if (path === '/review/enter') {
    if (!(await take(env, 0, 'review:' + await ipHash(req, env), day(), 10))) return json(req, { error: 'limit' }, 429);
    const t = await reviewToken(env, d.code);
    return t ? json(req, { ok: true, t }) : json(req, { error: 'code' }, 403);
  }
  if (path === '/review/browse') {
    return await reviewValid(env, d.t) ? json(req, { ok: true, cards: DEMO }) : json(req, { error: 'token' }, 404);
  }
  return json(req, { error: 'notfound' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') {
      const h = cors(req);
      if (path.startsWith('/admin/')) h['Access-Control-Allow-Origin'] = '*';
      return new Response(null, { status: 204, headers: h });
    }
    try {
      if (path.startsWith('/admin/')) return await admin(req, env, path, ctx);
      if (req.method === 'GET' && path === '/count') {
        const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist').first();
        const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE type = 'card_built'").first();
        const later = openMail(env, ctx).catch(() => console.error('shiduchim openMail'));
        if (ctx && ctx.waitUntil) ctx.waitUntil(later); else await later;
        const scrub = forgetOldIps(env).catch(() => console.error('shiduchim forgetOldIps'));
        if (ctx && ctx.waitUntil) ctx.waitUntil(scrub); else await scrub;
        return json(req, { n: r.n, cards: c ? c.n : 0, open: isOpen(env) });
      }
      if (req.method === 'GET' && path === '/stats') return stats(req, env);
      if (req.method === 'GET' && path === '/netunim') return netunim(req, env);
      if (req.method !== 'POST') return json(req, { error: 'notfound' }, 404);
      const o = req.headers.get('Origin');
      if (o && cors(req)['Access-Control-Allow-Origin'] !== o) return json(req, { error: 'origin' }, 403);
      const d = await body(req, path === '/card/photo' ? 420000 : 4000);
      if (path.startsWith('/review/')) return await review(req, env, path, d);
      if (path === '/login') return await login(req, env, d, ctx);
      if (path === '/login/code') return await loginCode(req, env, d);
      if (BROWSE.includes(path)) {
        const me = await byToken(env, d.t);
        if (!me) return json(req, { error: 'token' }, 404);
        return await browsing(req, env, path, d, me, ctx);
      }
      if (path.startsWith('/card/')) {
        const me = await byToken(env, d.t);
        if (!me) return json(req, { error: 'token' }, 404);
        if (path === '/card/save') return await cardSave(req, env, d, me, ctx);
        if (path === '/card/photo') return await cardPhoto(req, env, d, me, ctx);
        if (path === '/card/mine') return await cardMine(req, env, me);
        if (path === '/card/mode') return await cardMode(req, env, d, me);
        if (path === '/card/delete') { await dropCard(env, me.id); return json(req, { ok: true }); }
        return json(req, { error: 'notfound' }, 404);
      }
      if (path === '/join') return join(req, env, d, ctx);
      if (path === '/sheli') return sheli(req, env, d);
      if (path === '/claim') return claim(req, env, d);
      if (path === '/unclaim') return unclaim(req, env, d);
      if (path === '/hakdasha') return hakdasha(req, env, d);
      if (path === '/ev') return ev(req, env, d);
      if (path === '/me' || path === '/status' || path === '/leave') {
        const me = await byToken(env, d.t);
        if (!me) return json(req, { error: 'token' }, 404);
        if (path === '/leave') {
          await dropCard(env, me.id);
          await env.DB.prepare('DELETE FROM usage WHERE who = ?').bind(me.id).run();
          await env.DB.prepare('DELETE FROM mailq WHERE who = ?').bind(me.id).run();
          await env.DB.prepare('DELETE FROM blocks WHERE whom = ?').bind(me.id).run();
          await env.DB.prepare('DELETE FROM usage WHERE kind = ?').bind('v:' + me.id).run();
          // דיווחים נשארים בלי מזהה
          await env.DB.prepare('UPDATE reports SET about = 0 WHERE about = ?').bind(me.id).run();
          await env.DB.prepare('UPDATE reports SET who = 0 WHERE who = ?').bind(me.id).run();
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
      // רק נתיב וסוג השגיאה. בשגיאת JSON ההודעה עלולה לכלול קטע ממה שנשלח, ולכן לא נרשמת
      console.error('shiduchim', path, e && e.name, e && e.name !== 'SyntaxError' ? e.message : '');
      return json(req, { error: 'server' }, 500);
    }
  },
};
