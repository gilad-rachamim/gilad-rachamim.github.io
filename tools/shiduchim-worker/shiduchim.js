// רשימת הפתיחה של "לחופה" (/kelim/shiduchim/) ובקשות הקדשה. Cloudflare Worker + D1, נפרד מכל שרת אחר.
// נשמר: מייל, גבר/אישה, גיל, אזור, פנוי/תפוס, קוד הזמנה. בלי שם, טלפון או תמונה. כתובת IP רק כ-hash עם סוד (הגבלת ספאם).
const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com', 'https://gilad-rachamim.github.io'];
const AREAS = ['צפון', 'חיפה והקריות', 'שרון', 'מרכז', 'ירושלים והסביבה', 'יהודה ושומרון', 'שפלה', 'דרום', 'חו"ל'];
const KINDS = ['zivug', 'refua', 'ilui', 'hodaya'];
const JOIN_PER_DAY = 10, HAK_PER_DAY = 5;

function cors(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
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

async function join(req, env, d) {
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
  await env.DB.prepare('INSERT INTO waitlist (email, gender, age, area, code, token, ref, status, created, ip) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(email, d.gender, age, d.area, code, token, ref, d.status === 'taken' ? 'taken' : 'free', new Date().toISOString(), ip).run();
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

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (req.method === 'GET' && path === '/count') {
        const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist').first();
        return json(req, { n: r.n });
      }
      if (req.method !== 'POST') return json(req, { error: 'notfound' }, 404);
      const o = req.headers.get('Origin');
      if (o && cors(req)['Access-Control-Allow-Origin'] !== o) return json(req, { error: 'origin' }, 403);
      const d = await body(req);
      if (path === '/join') return join(req, env, d);
      if (path === '/hakdasha') return hakdasha(req, env, d);
      if (path === '/me' || path === '/status' || path === '/leave') {
        const me = await byToken(env, d.t);
        if (!me) return json(req, { error: 'token' }, 404);
        if (path === '/leave') {
          await env.DB.prepare('DELETE FROM waitlist WHERE id = ?').bind(me.id).run();
          return json(req, { ok: true });
        }
        if (path === '/status') {
          if (d.status !== 'free' && d.status !== 'taken') return json(req, { error: 'status' }, 400);
          await env.DB.prepare('UPDATE waitlist SET status = ? WHERE id = ?').bind(d.status, me.id).run();
          me.status = d.status;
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
