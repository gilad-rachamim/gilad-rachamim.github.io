// פרגון – רשת חברתית נקייה ובלי פרסומות. מיזם חסד, בלי כוונת רווח.
// Cloudflare Worker + D1 (DB) + R2 (FILES, בלי כתובת ציבורית). שלב 1: מבוגרים בלבד, בהזמנה.
//
// כל בקשה נבדקת בשרת בלבד, לפי הסדר:
//   1. כרטיס חתום ולא פג   2. האדם פעיל (לפי המסד)   3. אישר את התקנון העדכני
//   4. חבר בקהילה של הדבר – הקהילה נלקחת מהמסד לפי המזהה, לא מהדפדפן
//   5. תפקיד וחסימות       6. מגבלת קצב
// "לא קיים" ו"אסור לך" מחזירים אותה תשובה (404 not_found).
//
//  POST /auth {credential, invite?, fullName?, adultOk?}   GET /me · GET /me/export · DELETE /me
//  POST /terms/accept
//  POST /community · GET /community/members?c= · POST /community/role · /community/remove · /community/leave
//  POST /invite · POST /invite/redeem
//  GET  /link?c= · POST /link · /link/revoke      (קישור קהילה – למנהל)
//  POST /auth {credential, join, fullName, adultOk} · POST /join/request · POST /join/decide
//  GET  /pending?c= · GET /stats?c= · POST /welcome
//  GET  /push/key · POST /push · POST /push/off
//  GET  /feed?c=&before= · POST /post · DELETE /post?id= · POST /image?post= · GET /image/:id
//  POST /pargun · POST /comment · DELETE /comment?id=
//  POST /report · POST /block · GET /blocks · POST /appeal
//  GET  /queue?c= · GET /queue/image/:id · POST /queue/decide
//  GET  /admin/reports · GET /admin/overview · GET /admin/members?c= · POST /admin/freeze · POST /admin/rename
//
// סודות: SESSION_SECRET, ADMIN_EMAILS (פסיקים; רצוי שני נאמנים), BACKUP_CONTACT (לא חובה:
// אדם מחוץ לרשת, מוצג למדווח כשאין ברשת מי שיבדוק). משתנים: GOOGLE_CLIENT_ID, MODERATOR_ENGINE.
// VAPID_PUBLIC, VAPID_PRIVATE (לא חובה: התראות לטלפון, ראו push.js).
// DEV_LOGIN=1 (רק ב-.dev.vars מקומי) מאפשר כניסת בדיקה, ורק כשהשרת רץ על המחשב עצמו.

import { moderateImage, moderateText } from './moderator.js';
import { cleanJpeg, MAX_BYTES } from './jpeg.js';
import { isQuiet, pushEndpointOk, pushReady, sendPush } from './push.js';

export const TERMS_VERSION = '2026-11-29-טיוטה';
const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com'];
const HOUR = 36e5, DAY = 864e5;
const SESSION_DAYS = 30;
const INVITE_DAYS = 7;
const INVITES_OPEN = 5;          // הזמנות פתוחות בו-זמנית לאדם
const INVITES_WEEK = 10;
const LINK_DAYS = 14;            // קישור קהילה
const JOIN_PENDING_MAX = 50;     // בקשות ממתינות לקהילה
const JOIN_WAIT_DAYS = 14;       // בקשה שלא טופלה נמחקת
const JOIN_DECLINED_DAYS = 30;   // אחרי סירוב אפשר לבקש שוב רק אחרי התקופה הזאת
const PUSH_GAP = 10 * 60000;     // לא יותר מהתראה אחת בעשר דקות (חוץ מפגיעה בילד)
const PUSH_DEVICES = 5;
const PAGE = 20;
const MAX_IMAGES = 4;
const PURGE_REJECTED_DAYS = 14;  // ⚖ לאישור עורך דין
const TYPES = ['family', 'class', 'synagogue', 'other'];
const KINDS = ['heart', 'clap', 'smile', 'thanks'];
const REASONS = ['kids', 'my_photo', 'hurt', 'immodest', 'privacy', 'ads', 'other'];
const HIDE_AT_ONCE = ['kids', 'my_photo'];
const HIDE_AFTER = 2;            // שני מדווחים שונים מסתירים
const LIMITS = { auth: 20, post: 20, image: 40, comment: 60, pargun: 200, report: 20, invite: 20, block: 30, write: 200, export: 5, join: 10 };

export default {
  async fetch(req, env, ctx) {
    if (ctx) ctx.waitUntil(dailyCleanup(env).catch(e => console.log('ERR', (e && e.stack) || e)));
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const local = isLocal(env, url);
    const cors = corsHeaders(origin, local);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      if (req.method !== 'GET' && !cors['Access-Control-Allow-Origin']) bad('origin', 403);
      res = await route(req, env, url, local);
    } catch (e) {
      if (e instanceof HttpError) res = json({ error: e.message }, e.status);
      else { console.log('ERR', (e && e.stack) || e); res = json({ error: 'internal' }, 500); }
    }
    // התראה למנהלים נשלחת אחרי התשובה, ותקלה בה לא פוגעת בפעולה עצמה
    if (res.notify) {
      const job = notify(env, res.notify).catch(e => console.log('ERR', (e && e.stack) || e));
      if (ctx) ctx.waitUntil(job); else await job;
    }
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  },
};

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg, status = 400) => { throw new HttpError(status, msg); };
const nope = () => bad('not_found', 404);

async function route(req, env, url, local) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;
  const q = (k) => str(url.searchParams.get(k), 60);
  if (p === '/auth' && m === 'POST') return auth(req, env, local);

  const me = await session(req, env);                 // 1 + 2
  if (p === '/me' && m === 'GET') return json(await meOut(env, me));
  if (p === '/me' && m === 'DELETE') return deleteMe(req, env, me);
  if (p === '/me/export' && m === 'GET') { await limit(env, me.id, 'export'); return exportMe(env, me); }
  if (p === '/terms/accept' && m === 'POST') return acceptTerms(req, env, me);
  if (!(await consented(env, me.id))) bad('terms', 403);   // 3

  let mm;
  if (m === 'GET') {
    if (p === '/feed') return feed(env, me, q('c'), q('before'));
    if (p === '/community/members') return members(env, me, q('c'));
    if (p === '/blocks') return blockList(env, me);
    if (p === '/queue') return queue(env, me, q('c'));
    if (p === '/admin/reports') return adminReports(env, me);
    if (p === '/admin/overview') return adminOverview(env, me);
    if (p === '/admin/members') return adminMembers(env, me, q('c'));
    if (p === '/link') return linkState(env, me, q('c'));
    if (p === '/pending') return pending(env, me, q('c'));
    if (p === '/stats') return stats(env, me, q('c'));
    if (p === '/push/key') return json({ key: pushReady(env) ? env.VAPID_PUBLIC : null });
    if ((mm = p.match(/^\/image\/([a-z0-9]{16})$/))) return getImage(env, me, mm[1]);
    if ((mm = p.match(/^\/queue\/image\/([a-z0-9]{16})$/))) return getQueueImage(env, me, mm[1]);
    nope();
  }
  if (m === 'DELETE') {
    await limit(env, me.id, 'write');
    if (p === '/post') return deletePost(env, me, q('id'));
    if (p === '/comment') return deleteComment(env, me, q('id'));
    nope();
  }
  if (m !== 'POST') nope();
  if (p === '/image') return uploadImage(req, env, me, q('post'));
  const b = await body(req);
  switch (p) {
    case '/community': return createCommunity(b, env, me);
    case '/community/role': return setRole(b, env, me);
    case '/community/remove': return removeMember(b, env, me);
    case '/community/leave': return leave(b, env, me);
    case '/invite': return createInvite(b, env, me);
    case '/invite/redeem': return redeem(b, env, me);
    case '/post': return createPost(b, env, me);
    case '/pargun': return pargun(b, env, me);
    case '/comment': return createComment(b, env, me);
    case '/report': return report(b, env, me);
    case '/block': return block(b, env, me);
    case '/appeal': return appeal(b, env, me);
    case '/queue/decide': return decide(b, env, me);
    case '/admin/freeze': return freeze(b, env, me);
    case '/admin/rename': return rename(b, env, me);
    case '/link': return createLink(b, env, me);
    case '/link/revoke': return revokeLink(b, env, me);
    case '/join/request': return joinRequest(b, env, me);
    case '/join/decide': return joinDecide(b, env, me);
    case '/welcome': return welcome(b, env, me);
    case '/push': return pushOn(b, env, me);
    case '/push/off': return pushOff(b, env, me);
  }
  nope();
}

/* ---------- עזרים ---------- */
function isLocal(env, url) {
  return env.DEV_LOGIN === '1' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
}
function corsHeaders(origin, local) {
  const ok = ORIGINS.includes(origin) || (local && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  const h = { Vary: 'Origin' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
async function body(req) {
  const raw = await req.text();
  if (raw.length > 20000) bad('too_big', 413);
  let b; try { b = JSON.parse(raw); } catch (e) { bad('bad_json'); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) bad('bad_json');
  return b;
}
const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f‪-‮⁦-⁩]/g, ' ').trim().slice(0, max) : '');
const longText = (v, max) => { const s = str(v, max + 1); if (s.length > max) bad('text_long'); return s; };
export function newId(len = 16) {
  const ABC = '0123456789abcdefghijklmnopqrstuvwxyz';
  let out = '';
  while (out.length < len) for (const x of crypto.getRandomValues(new Uint8Array(len))) if (x < 252 && out.length < len) out += ABC[x % 36];
  return out;
}
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const one = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).first();
const all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results;
const run = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).run();
const audit = (env, actor, action, target) => run(env, 'INSERT INTO audit_log (actor_id,action,target,at) VALUES (?,?,?,?)', actor, action, target || null, Date.now());

async function limit(env, who, action) {
  const hour = Math.floor(Date.now() / HOUR);
  await run(env, 'INSERT INTO rate (who,action,hour,n) VALUES (?,?,?,1) ON CONFLICT(who,action,hour) DO UPDATE SET n=n+1', who, action, hour);
  const r = await one(env, 'SELECT n FROM rate WHERE who=? AND action=? AND hour=?', who, action, hour);
  if (r.n > LIMITS[action]) bad('slow_down', 429);
}

/* ---------- כניסה, כרטיס והזמנה ---------- */
async function hmac(env, data) {
  if (!env.SESSION_SECRET) bad('not_configured', 500);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function makeToken(env, id, exp = Date.now() + SESSION_DAYS * DAY) {
  const payload = b64u(new TextEncoder().encode(JSON.stringify({ u: id, e: exp })));
  return payload + '.' + await hmac(env, 'session.' + payload);
}
async function session(req, env) {
  const h = req.headers.get('Authorization') || '';
  const [payload, sig, extra] = (h.startsWith('Bearer ') ? h.slice(7) : '').split('.');
  if (!payload || !sig || extra !== undefined) bad('login', 401);
  if (!same(await hmac(env, 'session.' + payload), sig)) bad('login', 401);
  let o; try { o = JSON.parse(unb64u(payload)); } catch (e) { bad('login', 401); }
  if (!o || typeof o.u !== 'string' || !(o.e > Date.now())) bad('login', 401);
  const person = await one(env, 'SELECT * FROM people WHERE id=?', o.u);
  if (!person || person.status === 'deleted') bad('login', 401);
  if (person.status !== 'active') bad('frozen', 403);
  return person;
}
async function googleIdentity(b, env, local) {
  if (local && b.dev && typeof b.dev === 'object') {
    const sub = str(b.dev.sub, 40), email = str(b.dev.email, 80);
    if (!sub) bad('credential');
    return { sub: 'dev-' + sub, email };
  }
  const cred = str(b.credential, 4000);
  if (!cred) bad('credential');
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
  if (!r.ok) bad('google', 401);
  const g = await r.json();
  if (!env.GOOGLE_CLIENT_ID || g.aud !== env.GOOGLE_CLIENT_ID) bad('google', 401);
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(g.iss)) bad('google', 401);
  if (!(+g.exp * 1000 > Date.now())) bad('google', 401);
  if (!g.sub || (g.email_verified !== 'true' && g.email_verified !== true)) bad('google', 401);
  return { sub: g.sub, email: g.email || '' };
}
// שם מלא: לפחות שתי מילים של אותיות
export function validName(s) {
  const n = str(s, 60).replace(/\s+/g, ' ');
  return /^[\p{L}][\p{L}'’׳"״.\-]*( [\p{L}][\p{L}'’׳"״.\-]*)+$/u.test(n) && moderateText(n).verdict === 'ok' ? n : '';
}
const inviteHash = (env, code) => hmac(env, 'invite.' + code);
async function openInvite(env, code) {
  if (!/^[a-z0-9]{24}$/.test(code)) bad('invite', 403);
  const hash = await inviteHash(env, code);
  const inv = await one(env,
    `SELECT i.* FROM invites i
       JOIN people p ON p.id=i.inviter_id AND p.status='active' AND p.can_invite=1
       JOIN memberships m ON m.community_id=i.community_id AND m.person_id=i.inviter_id
       JOIN communities c ON c.id=i.community_id AND c.status='active'
     WHERE i.code_hash=? AND i.used_by IS NULL AND i.expires_at>?`, hash, Date.now());
  if (!inv) bad('invite', 403);
  return inv;
}
// תפיסה אטומית: רק בקשה אחת מצליחה להשתמש בהזמנה
async function claimInvite(env, inv, uid) {
  const r = await run(env, 'UPDATE invites SET used_by=?, used_at=? WHERE code_hash=? AND used_by IS NULL', uid, Date.now(), inv.code_hash);
  if (!r.meta.changes) bad('invite', 403);
}
async function auth(req, env, local) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  await limit(env, 'ip:' + (await hmac(env, 'ip.' + ip)).slice(0, 20), 'auth');
  const b = await body(req);
  const g = await googleIdentity(b, env, local);
  const found = await one(env, 'SELECT * FROM people WHERE google_sub=?', g.sub);
  if (found) {
    if (found.status !== 'active') bad('frozen', 403);
    return json({ token: await makeToken(env, found.id), ...(await meOut(env, found)) });
  }
  // אדם חדש: רק עם הזמנה תקפה, או כתובת של נאמן רשת
  const admins = String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const isAdmin = !!g.email && admins.includes(g.email.toLowerCase());
  const code = str(b.invite, 40);
  if (!code && !isAdmin) {
    // קישור קהילה: לא נוצר חשבון, רק בקשה שמחכה למנהל
    const join = str(b.join, 40);
    if (join) {
      const link = await openLink(env, join);
      const name = validName(b.fullName) || bad('name');
      if (b.adultOk !== true) bad('adult');
      return addRequest(env, link, g, name, null);
    }
    const waiting = await all(env, `SELECT c.name FROM join_requests j JOIN communities c ON c.id=j.community_id AND c.status='active'
       WHERE j.sub_hash=? AND j.status='pending'`, await subHash(env, g.sub));
    if (waiting.length) return json({ requested: true, community: waiting.map(w => w.name).join(', ') });
    bad('invite', 403);
  }
  const inv = code ? await openInvite(env, code) : null;
  const name = validName(b.fullName);
  if (!name) bad('name');
  if (b.adultOk !== true) bad('adult');
  const id = newId(), now = Date.now();
  if (inv) await claimInvite(env, inv, id);
  try {
    const stmts = [env.DB.prepare('INSERT INTO people (id,google_sub,email,full_name,invited_by,adult_confirmed_by,is_admin,created_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(id, g.sub, g.email, name, inv ? inv.inviter_id : null, inv ? inv.inviter_id : id, isAdmin ? 1 : 0, now)];
    if (inv) stmts.push(env.DB.prepare('INSERT INTO memberships (community_id,person_id,role,joined_at) VALUES (?,?,?,?)').bind(inv.community_id, id, 'member', now));
    await env.DB.batch(stmts);
  } catch (e) {
    if (inv) await run(env, 'UPDATE invites SET used_by=NULL, used_at=NULL WHERE code_hash=? AND used_by=?', inv.code_hash, id);
    throw e;
  }
  await audit(env, id, 'join', inv ? inv.community_id : 'admin');
  const person = await one(env, 'SELECT * FROM people WHERE id=?', id);
  return json({ token: await makeToken(env, id), ...(await meOut(env, person)) });
}
const consented = async (env, id) => !!(await one(env, 'SELECT 1 x FROM consents WHERE person_id=? AND doc_version=?', id, TERMS_VERSION));
async function acceptTerms(req, env, me) {
  const b = await body(req);
  if (b.version !== TERMS_VERSION) bad('version');
  await run(env, 'INSERT OR IGNORE INTO consents (person_id,doc_version,accepted_at) VALUES (?,?,?)', me.id, TERMS_VERSION, Date.now());
  return json({ ok: true });
}
async function meOut(env, me) {
  const communities = await all(env,
    `SELECT c.id, c.name, c.type, c.strictness, m.role, m.welcomed FROM memberships m JOIN communities c ON c.id=m.community_id
     WHERE m.person_id=? AND c.status='active' ORDER BY m.joined_at`, me.id);
  for (const c of communities) c.welcomed = !!c.welcomed;
  return {
    user: { id: me.id, name: me.full_name, admin: !!me.is_admin, canInvite: !!me.can_invite },
    communities, terms: { version: TERMS_VERSION, accepted: await consented(env, me.id) },
  };
}

/* ---------- שייכות וחסימות ---------- */
// הבדיקה המרכזית: חבר בקהילה פעילה. כל פעולה על תוכן עוברת כאן.
async function member(env, me, cid) {
  const r = cid && await one(env,
    `SELECT m.*, c.name community_name FROM memberships m JOIN communities c ON c.id=m.community_id AND c.status='active'
     WHERE m.community_id=? AND m.person_id=?`, cid, me.id);
  return r || nope();
}
async function manager(env, me, cid) {
  const r = await member(env, me, cid);
  if (r.role !== 'manager') nope();
  return r;
}
const blockedEither = async (env, a, b) => a !== b && !!(await one(env,
  'SELECT 1 x FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)', a, b, b, a));
async function blockSet(env, me) {
  const rows = await all(env, 'SELECT blocker_id a, blocked_id b FROM blocks WHERE blocker_id=? OR blocked_id=?', me.id, me.id);
  return new Set(rows.map(r => (r.a === me.id ? r.b : r.a)));
}
// פוסט שאחרים רואים: גלוי, ויש בו טקסט או לפחות תמונה אחת שאושרה
const SHOWN = `p.status='visible' AND (p.text<>'' OR EXISTS (SELECT 1 FROM images i WHERE i.post_id=p.id AND i.status='visible'))`;
// פוסט שהאדם רשאי לראות ולהגיב עליו
async function seePost(env, me, id) {
  const post = id && await one(env, 'SELECT * FROM posts WHERE id=?', id);
  if (!post) nope();
  await member(env, me, post.community_id);
  if (await blockedEither(env, me.id, post.author_id)) nope();
  if (post.status === 'deleted') nope();
  if (post.author_id !== me.id && !(await one(env, `SELECT 1 x FROM posts p WHERE p.id=? AND ${SHOWN}`, post.id))) nope();
  return post;
}

/* ---------- קהילות והזמנות ---------- */
async function createCommunity(b, env, me) {
  if (!me.is_admin) nope();                       // שלב 1: קהילה נפתחת רק באישור
  await limit(env, me.id, 'write');
  const name = str(b.name, 60), type = TYPES.includes(b.type) ? b.type : 'other';
  if (name.length < 2 || moderateText(name).verdict !== 'ok') bad('name');
  const id = newId(), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO communities (id,name,type,strictness,created_by,created_at) VALUES (?,?,?,?,?,?)').bind(id, name, type, str(b.strictness, 500), me.id, now),
    env.DB.prepare('INSERT INTO memberships (community_id,person_id,role,joined_at,welcomed) VALUES (?,?,?,?,1)').bind(id, me.id, 'manager', now),
  ]);
  await audit(env, me.id, 'community_create', id);
  return json({ community: { id, name, type, role: 'manager' } });
}
async function members(env, me, cid) {
  const mine = await member(env, me, cid);
  const blocked = await blockSet(env, me);
  const iBlocked = new Set((await all(env, 'SELECT blocked_id b FROM blocks WHERE blocker_id=?', me.id)).map(r => r.b));
  const rows = await all(env,
    `SELECT p.id, p.full_name name, m.role, p.status, v.full_name invitedBy FROM memberships m
       JOIN people p ON p.id=m.person_id LEFT JOIN people v ON v.id=p.invited_by
     WHERE m.community_id=? AND p.status<>'deleted' ORDER BY m.role DESC, p.full_name`, cid);
  const isMgr = mine.role === 'manager';
  // את מי אי אפשר להקפיא (אותם כללים כמו ב-freeze), כדי לא להציג כפתור שייכשל
  const untouchable = new Set(!isMgr ? [] : (await all(env,
    `SELECT p.id FROM memberships m JOIN people p ON p.id=m.person_id WHERE m.community_id=?1 AND (p.is_admin=1
       OR (?2=0 AND EXISTS (SELECT 1 FROM memberships x WHERE x.person_id=p.id AND x.role='manager')))`, cid, me.is_admin ? 1 : 0)).map(r => r.id));
  return json({
    members: rows.filter(r => isMgr || (r.status === 'active' && (!blocked.has(r.id) || iBlocked.has(r.id))))
      .map(r => ({ id: r.id, name: r.name, role: r.role, invitedBy: r.invitedBy, blocked: iBlocked.has(r.id), ...(isMgr ? { status: r.status, canFreeze: r.id !== me.id && r.status === 'active' && !untouchable.has(r.id) } : {}) })),
  });
}
// נאמן רשת או מנהל הקהילה ממנים מנהל. אי אפשר להשאיר קהילה בלי מנהל.
async function setRole(b, env, me) {
  await limit(env, me.id, 'write');
  const cid = str(b.c, 40), pid = str(b.person, 40), role = b.role === 'manager' ? 'manager' : 'member';
  if (me.is_admin) { if (!(await one(env, 'SELECT 1 x FROM communities WHERE id=?', cid))) nope(); }
  else await manager(env, me, cid);
  const t = await one(env, `SELECT m.role FROM memberships m JOIN people p ON p.id=m.person_id AND p.status='active' WHERE m.community_id=? AND m.person_id=?`, cid, pid) || nope();
  if (t.role === 'manager' && role === 'member') await keepAManager(env, cid, pid);
  await run(env, 'UPDATE memberships SET role=? WHERE community_id=? AND person_id=?', role, cid, pid);
  await audit(env, me.id, 'role_' + role, cid + ':' + pid);
  return json({ ok: true });
}
async function keepAManager(env, cid, leaving) {
  const n = await one(env, `SELECT COUNT(*) n FROM memberships m JOIN people p ON p.id=m.person_id AND p.status='active'
     WHERE m.community_id=? AND m.role='manager' AND m.person_id<>?`, cid, leaving);
  if (!n.n) bad('last_manager', 409);
}
async function dropMember(env, cid, pid) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM memberships WHERE community_id=? AND person_id=?').bind(cid, pid),
    env.DB.prepare('DELETE FROM invites WHERE community_id=? AND inviter_id=? AND used_by IS NULL').bind(cid, pid),
    env.DB.prepare('DELETE FROM community_links WHERE community_id=? AND created_by=?').bind(cid, pid),
  ]);
}
async function removeMember(b, env, me) {
  await limit(env, me.id, 'write');
  const cid = str(b.c, 40), pid = str(b.person, 40);
  await manager(env, me, cid);
  const t = await one(env, 'SELECT role FROM memberships WHERE community_id=? AND person_id=?', cid, pid) || nope();
  if (t.role === 'manager' && !me.is_admin) nope();
  if (pid === me.id) bad('use_leave');
  await dropMember(env, cid, pid);
  await audit(env, me.id, 'member_remove', cid + ':' + pid);
  return json({ ok: true });
}
async function leave(b, env, me) {
  await limit(env, me.id, 'write');
  const cid = str(b.c, 40);
  const mine = await member(env, me, cid);
  if (mine.role === 'manager') await keepAManager(env, cid, me.id);
  await dropMember(env, cid, me.id);
  return json({ ok: true });
}
async function createInvite(b, env, me) {
  const cid = str(b.c, 40);
  await member(env, me, cid);
  await limit(env, me.id, 'invite');
  if (!me.can_invite) bad('no_invites', 403);
  if (b.vouch !== true) bad('vouch');             // "המוזמן מעל 18, אני מכיר אותו וערב לו"
  const now = Date.now();
  const n = await one(env, `SELECT
      (SELECT COUNT(*) FROM invites WHERE inviter_id=? AND used_by IS NULL AND expires_at>?) open,
      (SELECT COUNT(*) FROM invites WHERE inviter_id=? AND created_at>?) week`, me.id, now, me.id, now - 7 * DAY);
  if (n.open >= INVITES_OPEN || n.week >= INVITES_WEEK) bad('quota', 429);
  const code = newId(24);
  await run(env, 'INSERT INTO invites (code_hash,community_id,inviter_id,created_at,expires_at) VALUES (?,?,?,?,?)',
    await inviteHash(env, code), cid, me.id, now, now + INVITE_DAYS * DAY);
  await audit(env, me.id, 'invite_create', cid);
  return json({ code, expiresAt: now + INVITE_DAYS * DAY });
}
async function redeem(b, env, me) {
  await limit(env, me.id, 'invite');
  const inv = await openInvite(env, str(b.code, 40));
  if (await one(env, 'SELECT 1 x FROM memberships WHERE community_id=? AND person_id=?', inv.community_id, me.id)) bad('already', 409);
  await claimInvite(env, inv, me.id);
  await run(env, 'INSERT INTO memberships (community_id,person_id,role,joined_at) VALUES (?,?,?,?)', inv.community_id, me.id, 'member', Date.now());
  await audit(env, me.id, 'join', inv.community_id);
  return json({ ok: true, community: inv.community_id });
}

/* ---------- הקיר ---------- */
const marks = (a) => a.map(() => '?').join(',');
async function feed(env, me, cid, before) {
  const mine = await member(env, me, cid);
  let cur = null;
  if (before) {
    const x = before.match(/^(\d{10,16})_([a-z0-9]{16})$/) || bad('before');
    cur = [+x[1], x[2]];
  }
  const args = [cid, me.id, me.id, me.id];
  if (cur) args.push(cur[0], cur[0], cur[1]);
  const rows = await all(env,
    `SELECT p.*, u.full_name author FROM posts p JOIN people u ON u.id=p.author_id
     WHERE p.community_id=? AND p.status<>'deleted'
       AND (p.author_id=? OR (u.status='active' AND ${SHOWN}
            AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.author_id) OR (b.blocker_id=p.author_id AND b.blocked_id=?))))
       ${cur ? 'AND (p.published_at<? OR (p.published_at=? AND p.id<?))' : ''}
     ORDER BY p.published_at DESC, p.id DESC LIMIT ${PAGE + 1}`, ...args);
  const more = rows.length > PAGE;
  const page = rows.slice(0, PAGE);
  const posts = await decorate(env, me, page);
  if (!cur) await run(env, 'UPDATE memberships SET seen_at=? WHERE community_id=? AND person_id=?', Date.now(), cid, me.id);
  const last = page[page.length - 1];
  return json({ posts, next: more ? `${last.published_at}_${last.id}` : null, seenAt: mine.seen_at, role: mine.role });
}
async function decorate(env, me, rows) {
  if (!rows.length) return [];
  const ids = rows.map(r => r.id), blocked = await blockSet(env, me);
  const imgs = await all(env, `SELECT id, post_id, uploader_id, status, reason, appealed, w, h FROM images WHERE post_id IN (${marks(ids)}) AND status<>'deleted' ORDER BY created_at, id`, ...ids);
  const parg = await all(env, `SELECT g.post_id, g.person_id, g.kind, u.full_name name FROM pargunim g JOIN people u ON u.id=g.person_id AND u.status='active' WHERE g.post_id IN (${marks(ids)}) ORDER BY g.created_at`, ...ids);
  const coms = await all(env, `SELECT c.id, c.post_id, c.author_id, c.text, c.status, c.created_at, u.full_name author, u.status ustatus FROM comments c JOIN people u ON u.id=c.author_id WHERE c.post_id IN (${marks(ids)}) AND c.status<>'deleted' ORDER BY c.created_at, c.id`, ...ids);
  return rows.map(r => {
    const own = r.author_id === me.id;
    const g = parg.filter(x => x.post_id === r.id && !blocked.has(x.person_id));
    const counts = {}; for (const x of g) counts[x.kind] = (counts[x.kind] || 0) + 1;
    return {
      id: r.id, author: r.author, authorId: r.author_id, mine: own, text: r.text, at: r.created_at, pub: r.published_at,
      ...(own ? { status: r.status, reason: r.reason } : {}),
      images: imgs.filter(i => i.post_id === r.id && (i.status === 'visible' || own))
        .map(i => ({ id: i.id, w: i.w, h: i.h, ...(own ? { status: i.status, reason: i.reason, canAppeal: i.status === 'rejected' && !i.appealed } : { status: 'visible' }) })),
      pargunim: { counts, mine: (g.find(x => x.person_id === me.id) || {}).kind || null, names: g.map(x => ({ name: x.name, kind: x.kind })) },
      comments: coms.filter(c => c.post_id === r.id && !blocked.has(c.author_id) && (c.author_id === me.id || (c.status === 'visible' && c.ustatus === 'active')))
        .map(c => ({ id: c.id, author: c.author, authorId: c.author_id, mine: c.author_id === me.id, text: c.text, at: c.created_at, ...(c.author_id === me.id ? { status: c.status } : {}) })),
    };
  });
}
const statusFor = { ok: 'visible', doubt: 'pending', forbidden: 'rejected' };
async function createPost(b, env, me) {
  const cid = str(b.c, 40);
  await member(env, me, cid);
  await limit(env, me.id, 'post');
  const text = longText(b.text, 2000);
  if (!text && b.hasImages !== true) bad('empty');
  const mod = text ? moderateText(text) : { verdict: 'ok', reason: '' };
  if (mod.verdict === 'forbidden') bad('forbidden_' + mod.reason, 422);   // לא נשמר בכלל
  const id = newId();
  const now = Date.now();
  await run(env, 'INSERT INTO posts (id,community_id,author_id,text,status,reason,created_at,published_at) VALUES (?,?,?,?,?,?,?,?)',
    id, cid, me.id, text, statusFor[mod.verdict], mod.reason || null, now, now);
  return alsoNotify(json({ post: { id, status: statusFor[mod.verdict] } }), statusFor[mod.verdict] === 'pending' && { c: cid, owner: me.id });
}
async function uploadImage(req, env, me, postId) {
  const post = postId && await one(env, 'SELECT * FROM posts WHERE id=?', postId);
  if (!post) nope();
  await member(env, me, post.community_id);
  if (post.author_id !== me.id || post.status === 'deleted') nope();
  await limit(env, me.id, 'image');
  if (!env.FILES) bad('storage_off', 503);
  if ((req.headers.get('Content-Type') || '') !== 'image/jpeg') bad('type', 415);   // בשלב 1 אין וידאו
  if (+(req.headers.get('Content-Length') || 0) > MAX_BYTES) bad('too_big', 413);
  const clean = cleanJpeg(await readCapped(req, MAX_BYTES)) || bad('bad_image', 415);
  const n = await one(env, `SELECT COUNT(*) n FROM images WHERE post_id=? AND status<>'deleted'`, post.id);
  if (n.n >= MAX_IMAGES) bad('too_many');
  const id = newId(), now = Date.now(), key = `quarantine/${post.community_id}/${id}.jpg`;
  await env.FILES.put(key, clean.bytes, { httpMetadata: { contentType: 'image/jpeg' } });
  const mod = await moderateImage(env, clean.bytes, {});
  // בשלב הזה גם "תקין" מחכה למנהל. שום תמונה לא עולה בלי עין של אדם.
  const status = mod.verdict === 'forbidden' ? 'rejected' : 'pending';
  await run(env, 'INSERT INTO images (id,post_id,uploader_id,r2_key,status,verdict,reason,engine,purge_at,w,h,bytes,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
    id, post.id, me.id, key, status, mod.verdict, mod.reason, mod.engine, status === 'rejected' ? now + PURGE_REJECTED_DAYS * DAY : null, clean.w, clean.h, clean.bytes.length, now);
  return alsoNotify(json({ image: { id, status } }), status === 'pending' && { c: post.community_id, owner: me.id });
}
async function readCapped(req, max) {
  const chunks = []; let size = 0;
  if (!req.body) bad('bad_image', 415);
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) { reader.cancel(); bad('too_big', 413); }
    chunks.push(value);
  }
  const out = new Uint8Array(size); let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}
async function sendFile(env, key) {
  const obj = env.FILES && key && await env.FILES.get(key);
  if (!obj) nope();
  return new Response(obj.body, {
    headers: {
      'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'Content-Disposition': 'inline',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
// הורדת תמונה: רק תמונה שאושרה, בפוסט שהאדם רשאי לראות
async function getImage(env, me, id) {
  const img = await one(env, 'SELECT * FROM images WHERE id=?', id) || nope();
  const post = await seePost(env, me, img.post_id);
  if (img.status !== 'visible' || post.status !== 'visible') nope();
  if (await blockedEither(env, me.id, img.uploader_id)) nope();
  if (img.uploader_id !== me.id && !(await one(env, `SELECT 1 x FROM people WHERE id=? AND status='active'`, img.uploader_id))) nope();
  return sendFile(env, img.r2_key);
}
async function wipeImage(env, img) {
  if (img.hold) return run(env, `UPDATE images SET status='deleted' WHERE id=?`, img.id);
  if (img.r2_key && env.FILES) await env.FILES.delete(img.r2_key);
  return run(env, `UPDATE images SET status='deleted', r2_key=NULL, purge_at=NULL WHERE id=?`, img.id);
}
const openReport = async (env, type, id) => !!(await one(env, `SELECT 1 x FROM reports WHERE target_type=? AND target_id=? AND status='open'`, type, id));
// מחיקה: התוכן נמחק באמת, אלא אם הוא נעול כראיה או שיש עליו דיווח פתוח
async function erasePost(env, post) {
  const held = post.hold || await openReport(env, 'post', post.id);
  const imgs = await all(env, 'SELECT * FROM images WHERE post_id=?', post.id);
  for (const i of imgs) await wipeImage(env, { ...i, hold: held || i.hold || await openReport(env, 'image', i.id) ? 1 : 0 });
  await run(env, `UPDATE posts SET status='deleted'${held ? '' : ", text=''"} WHERE id=?`, post.id);
  if (!held) {
    await run(env, 'DELETE FROM pargunim WHERE post_id=?', post.id);
    for (const c of await all(env, 'SELECT * FROM comments WHERE post_id=?', post.id)) await eraseComment(env, c);
  }
}
async function eraseComment(env, c) {
  const held = c.hold || await openReport(env, 'comment', c.id);
  await run(env, `UPDATE comments SET status='deleted'${held ? '' : ", text=''"} WHERE id=?`, c.id);
}
async function deletePost(env, me, id) {
  const post = await one(env, `SELECT * FROM posts WHERE id=? AND status<>'deleted'`, id) || nope();
  const mine = await member(env, me, post.community_id);
  if (post.author_id !== me.id && mine.role !== 'manager') nope();
  await erasePost(env, post);
  if (post.author_id !== me.id) await audit(env, me.id, 'post_delete', post.id);
  return json({ ok: true });
}
async function deleteComment(env, me, id) {
  const c = await one(env, `SELECT c.*, p.community_id FROM comments c JOIN posts p ON p.id=c.post_id WHERE c.id=? AND c.status<>'deleted'`, id) || nope();
  const mine = await member(env, me, c.community_id);
  if (c.author_id !== me.id && mine.role !== 'manager') nope();
  await eraseComment(env, c);
  if (c.author_id !== me.id) await audit(env, me.id, 'comment_delete', c.id);
  return json({ ok: true });
}
async function pargun(b, env, me) {
  const post = await seePost(env, me, str(b.post, 40));
  await limit(env, me.id, 'pargun');
  if (post.status !== 'visible') nope();
  if (b.kind === null) await run(env, 'DELETE FROM pargunim WHERE post_id=? AND person_id=?', post.id, me.id);
  else {
    if (!KINDS.includes(b.kind)) bad('kind');
    await run(env, 'INSERT INTO pargunim (post_id,person_id,kind,created_at) VALUES (?,?,?,?) ON CONFLICT(post_id,person_id) DO UPDATE SET kind=excluded.kind', post.id, me.id, b.kind, Date.now());
  }
  return json({ ok: true });
}
async function createComment(b, env, me) {
  const post = await seePost(env, me, str(b.post, 40));
  await limit(env, me.id, 'comment');
  if (post.status !== 'visible') nope();
  const text = longText(b.text, 600);
  if (!text) bad('empty');
  const mod = moderateText(text);
  if (mod.verdict === 'forbidden') bad('forbidden_' + mod.reason, 422);
  const id = newId();
  await run(env, 'INSERT INTO comments (id,post_id,author_id,text,status,reason,created_at) VALUES (?,?,?,?,?,?,?)',
    id, post.id, me.id, text, statusFor[mod.verdict], mod.reason || null, Date.now());
  return alsoNotify(json({ comment: { id, status: statusFor[mod.verdict] } }), statusFor[mod.verdict] === 'pending' && { c: post.community_id, owner: me.id });
}

/* ---------- דיווח, חסימה, ערעור ---------- */
const TABLE = { post: 'posts', comment: 'comments', image: 'images' };
const shareCommunity = (env, a, b) => one(env,
  `SELECT x.community_id FROM memberships x JOIN memberships y ON y.community_id=x.community_id
     JOIN communities c ON c.id=x.community_id AND c.status='active' WHERE x.person_id=? AND y.person_id=? LIMIT 1`, a, b);
async function report(b, env, me) {
  await limit(env, me.id, 'report');
  const type = str(b.type, 10), id = str(b.id, 40), reason = REASONS.includes(b.reason) ? b.reason : bad('reason');
  let owner, cid, postId = null;
  if (type === 'person') {
    // מותר לדווח גם על מי שחסמתי או שחסם אותי
    const s = await shareCommunity(env, me.id, id) || nope();
    if (id === me.id) bad('self');
    owner = id;
    cid = str(b.c, 40) && await one(env, `SELECT 1 x FROM memberships x JOIN memberships y ON y.community_id=x.community_id WHERE x.community_id=? AND x.person_id=? AND y.person_id=?`, str(b.c, 40), me.id, id) ? str(b.c, 40) : s.community_id;
  } else if (type === 'post' || type === 'comment' || type === 'image') {
    if (type === 'post') postId = id;
    else postId = ((await one(env, `SELECT post_id FROM ${TABLE[type]} WHERE id=?`, id)) || nope()).post_id;
    const post = await seePost(env, me, postId);
    cid = post.community_id;
    if (type === 'post') owner = post.author_id;
    else {
      const t = await one(env, `SELECT * FROM ${TABLE[type]} WHERE id=?`, id);
      owner = type === 'comment' ? t.author_id : t.uploader_id;
      if (t.status !== 'visible' && owner !== me.id) nope();
      if (await blockedEither(env, me.id, owner)) nope();
    }
  } else bad('type');
  const r = await run(env, 'INSERT OR IGNORE INTO reports (id,community_id,target_type,target_id,target_owner,reporter_id,reason,note,created_at) VALUES (?,?,?,?,?,?,?,?,?)',
    newId(), cid, type, id, owner, me.id, reason, str(b.note, 500), Date.now());
  if (r.meta.changes && type !== 'person') {
    const n = await one(env, `SELECT COUNT(*) n FROM reports WHERE target_type=? AND target_id=? AND status='open'`, type, id);
    if (HIDE_AT_ONCE.includes(reason) || n.n >= HIDE_AFTER) await run(env, `UPDATE ${TABLE[type]} SET status='hidden' WHERE id=? AND status='visible'`, id);
    if (reason === 'kids') {
      await run(env, `UPDATE ${TABLE[type]} SET hold=1 WHERE id=?`, id);
      if (type === 'post') await run(env, 'UPDATE images SET hold=1 WHERE post_id=?', id);
    }
  }
  // אין אף אדם אחר שיכול לבדוק (למשל דיווח על הנאמן היחיד): לא מבטיחים טיפול,
  // מפנים את המדווח החוצה, ורושמים ביומן
  if (!(await hasReviewer(env, cid, owner))) {
    if (r.meta.changes) await audit(env, me.id, 'report_no_reviewer', type + ':' + id);
    return json({ ok: true, urgent: reason === 'kids', noReviewer: true, contact: str(env.BACKUP_CONTACT, 120) });
  }
  return alsoNotify(json({ ok: true, urgent: reason === 'kids' }), !!r.meta.changes && { c: cid, owner, report: true, kids: reason === 'kids' });
}
async function block(b, env, me) {
  await limit(env, me.id, 'block');
  const pid = str(b.person, 40);
  if (pid === me.id) bad('self');
  if (b.on === false) await run(env, 'DELETE FROM blocks WHERE blocker_id=? AND blocked_id=?', me.id, pid);
  else {
    (await shareCommunity(env, me.id, pid)) || nope();
    await run(env, 'INSERT OR IGNORE INTO blocks (blocker_id,blocked_id,created_at) VALUES (?,?,?)', me.id, pid, Date.now());
  }
  return json({ ok: true });
}
async function blockList(env, me) {
  return json({ blocked: await all(env, 'SELECT p.id, p.full_name name FROM blocks b JOIN people p ON p.id=b.blocked_id WHERE b.blocker_id=? ORDER BY b.created_at', me.id) });
}
// בקשה לבדיקה חוזרת של תמונה שנדחתה – פעם אחת
async function appeal(b, env, me) {
  await limit(env, me.id, 'write');
  const img = await one(env, 'SELECT * FROM images WHERE id=?', str(b.image, 40)) || nope();
  const post = await one(env, `SELECT * FROM posts WHERE id=? AND status<>'deleted'`, img.post_id) || nope();
  await member(env, me, post.community_id);
  if (img.uploader_id !== me.id || img.status !== 'rejected' || img.appealed || !img.r2_key) nope();
  await run(env, `UPDATE images SET status='pending', appealed=1, purge_at=NULL WHERE id=?`, img.id);
  return alsoNotify(json({ ok: true }), { c: post.community_id, owner: me.id });
}

/* ---------- תור המנהל ---------- */
// מי רשאי להכריע בתוכן של אדם:
//   מנהל הקהילה – בתוכן של אחרים. תוכן של עצמו – מנהל אחר או נאמן רשת;
//   אם אין אף אחד כזה, מותר לו, וזה נרשם ביומן כ-self.
//   נאמן רשת שאינו מנהל – רק בתוכן של מנהלים ושל נאמנים, בדיווחי "פגיעה בילד",
//   ובקהילה שאין בה מנהל פעיל אחר מלבד בעל התוכן.
async function roleIn(env, cid, pid) {
  const r = await one(env, 'SELECT role FROM memberships WHERE community_id=? AND person_id=?', cid, pid);
  return r ? r.role : null;
}
async function otherReviewer(env, cid, me) {
  return !!(await one(env, `SELECT 1 x FROM people p WHERE p.status='active' AND p.id<>? AND
    (p.is_admin=1 OR EXISTS (SELECT 1 FROM memberships m WHERE m.person_id=p.id AND m.community_id=? AND m.role='manager')) LIMIT 1`, me.id, cid));
}
async function mayReview(env, me, cid, owner, kids = false) {
  const mgr = (await roleIn(env, cid, me.id)) === 'manager';
  if (!(await one(env, `SELECT 1 x FROM communities WHERE id=? AND status='active'`, cid))) return false;
  if (owner === me.id) return (mgr || !!me.is_admin) && !(await otherReviewer(env, cid, me));
  if (mgr) return true;
  return !!me.is_admin && (kids || !!(await one(env, `SELECT 1 x FROM people p WHERE p.id=? AND (p.is_admin=1
    OR EXISTS (SELECT 1 FROM memberships m WHERE m.community_id=? AND m.person_id=p.id AND m.role='manager')
    OR NOT ${hasManager('?', 'p.id')})`, owner, cid, cid)));
}
// יש בקהילה מנהל פעיל שאינו האדם הזה?
const hasManager = (cid, except) => `EXISTS (SELECT 1 FROM memberships hm JOIN people hp ON hp.id=hm.person_id AND hp.status='active'
  WHERE hm.community_id=${cid} AND hm.role='manager' AND hm.person_id<>${except})`;
// האם יש בכלל אדם, מלבד בעל התוכן, שהדיווח יגיע אליו
async function hasReviewer(env, cid, owner) {
  return !!(await one(env, `SELECT 1 x FROM people p WHERE p.status='active' AND p.id<>? AND
    (p.is_admin=1 OR EXISTS (SELECT 1 FROM memberships m WHERE m.person_id=p.id AND m.community_id=? AND m.role='manager')) LIMIT 1`, owner, cid));
}
async function queue(env, me, cid) {
  await manager(env, me, cid);
  const solo = !(await otherReviewer(env, cid, me)) ? 1 : 0;
  const images = await all(env, `SELECT i.id, i.uploader_id, u.full_name author, p.id post, p.text, i.reason, i.appealed, i.created_at at FROM images i
     JOIN posts p ON p.id=i.post_id JOIN people u ON u.id=i.uploader_id
     WHERE p.community_id=? AND i.status='pending' AND p.status<>'deleted' AND u.status='active' AND (i.uploader_id<>? OR ?=1) ORDER BY i.created_at LIMIT 50`, cid, me.id, solo);
  const posts = await all(env, `SELECT p.id, p.author_id, u.full_name author, p.text, p.reason, p.created_at at FROM posts p JOIN people u ON u.id=p.author_id
     WHERE p.community_id=? AND p.status='pending' AND u.status='active' AND (p.author_id<>? OR ?=1) ORDER BY p.created_at LIMIT 50`, cid, me.id, solo);
  const comments = await all(env, `SELECT c.id, c.author_id, u.full_name author, c.text, c.reason, c.created_at at FROM comments c
     JOIN posts p ON p.id=c.post_id JOIN people u ON u.id=c.author_id
     WHERE p.community_id=? AND c.status='pending' AND p.status<>'deleted' AND u.status='active' AND (c.author_id<>? OR ?=1) ORDER BY c.created_at LIMIT 50`, cid, me.id, solo);
  // דיווח על המנהל עצמו לא מגיע אליו
  const reports = await reportRows(env, `r.community_id=? AND r.status='open' AND r.target_owner<>?`, cid, me.id);
  const joins = await all(env, `SELECT id, full_name name, email, person_id IS NOT NULL existing, created_at at FROM join_requests
     WHERE community_id=? AND status='pending' ORDER BY created_at LIMIT 50`, cid);
  return json({ images, posts, comments, reports, joins });
}
async function reportRows(env, where, ...args) {
  const rows = await all(env, `SELECT r.id, r.community_id c, r.target_type type, r.target_id target, r.target_owner owner, o.full_name ownerName,
      v.full_name reporter, r.reason, r.note, r.created_at at FROM reports r
      JOIN people o ON o.id=r.target_owner JOIN people v ON v.id=r.reporter_id
    WHERE ${where} ORDER BY (r.reason='kids') DESC, r.created_at LIMIT 100`, ...args);
  for (const r of rows) {
    if (r.type === 'post' || r.type === 'comment') r.text = ((await one(env, `SELECT text FROM ${TABLE[r.type]} WHERE id=?`, r.target)) || {}).text || '';
    r.images = r.type === 'image' ? [r.target] : r.type === 'post' ? (await all(env, `SELECT id FROM images WHERE post_id=? AND r2_key IS NOT NULL`, r.target)).map(x => x.id) : [];
  }
  return rows;
}
async function adminReports(env, me) {
  if (!me.is_admin) nope();
  const reports = await reportRows(env,
    `r.status='open' AND r.target_owner<>? AND (r.reason='kids' OR o.is_admin=1
      OR EXISTS (SELECT 1 FROM memberships m WHERE m.community_id=r.community_id AND m.person_id=r.target_owner AND m.role='manager')
      OR NOT ${hasManager('r.community_id', 'r.target_owner')})`, me.id);
  // תוכן של מנהלים שמחכה, ואין לו מנהל אחר שיבדוק
  const images = await all(env, `SELECT i.id, i.uploader_id, u.full_name author, p.id post, p.text, i.created_at at, p.community_id c FROM images i
     JOIN posts p ON p.id=i.post_id JOIN people u ON u.id=i.uploader_id
     JOIN memberships m ON m.community_id=p.community_id AND m.person_id=i.uploader_id AND m.role='manager'
     WHERE i.status='pending' AND p.status<>'deleted' AND i.uploader_id<>? ORDER BY i.created_at LIMIT 50`, me.id);
  return json({ reports, images });
}
// כל הקהילות וכל המוקפאים – לנאמן בלבד. שמות ותפקידים, בלי תוכן
async function adminOverview(env, me) {
  if (!me.is_admin) nope();
  const communities = await all(env, `SELECT c.id, c.name, c.type,
      (SELECT COUNT(*) FROM memberships m JOIN people p ON p.id=m.person_id AND p.status<>'deleted' WHERE m.community_id=c.id) members
    FROM communities c WHERE c.status='active' ORDER BY c.name`);
  const managers = await all(env, `SELECT m.community_id c, p.full_name name FROM memberships m
    JOIN people p ON p.id=m.person_id AND p.status='active' WHERE m.role='manager' ORDER BY p.full_name`);
  for (const c of communities) c.managers = managers.filter(m => m.c === c.id).map(m => m.name);
  communities.sort((a, b) => !!a.managers.length - !!b.managers.length);   // בלי מנהל – למעלה
  const frozen = await all(env, `SELECT p.id, p.full_name name, GROUP_CONCAT(c.name, ', ') communities FROM people p
    LEFT JOIN memberships m ON m.person_id=p.id LEFT JOIN communities c ON c.id=m.community_id
    WHERE p.status='frozen' GROUP BY p.id ORDER BY p.full_name`);
  return json({ communities, frozen });
}
async function adminMembers(env, me, cid) {
  if (!me.is_admin) nope();
  (cid && await one(env, `SELECT 1 x FROM communities WHERE id=? AND status='active'`, cid)) || nope();
  const members = await all(env, `SELECT p.id, p.full_name name, m.role, p.status, p.is_admin admin FROM memberships m
    JOIN people p ON p.id=m.person_id AND p.status<>'deleted' WHERE m.community_id=? ORDER BY m.role DESC, p.full_name`, cid);
  await audit(env, me.id, 'admin_members_view', cid);
  return json({ members });
}
// תמונה לצורך בדיקה בלבד: ממתינה (למי שרשאי להכריע) או תמונה שדווחה
async function getQueueImage(env, me, id) {
  const img = await one(env, 'SELECT i.*, p.community_id c FROM images i JOIN posts p ON p.id=i.post_id WHERE i.id=?', id) || nope();
  const rep = await one(env, `SELECT MAX(reason='kids') kids, COUNT(*) n FROM reports WHERE status='open' AND target_owner<>? AND
      ((target_type='image' AND target_id=?) OR (target_type='post' AND target_id=?))`, me.id, img.id, img.post_id);
  if (img.status !== 'pending' && !rep.n) nope();
  if (!(await mayReview(env, me, img.c, img.uploader_id, !!rep.kids))) nope();
  await audit(env, me.id, 'review_view', img.id);
  return sendFile(env, img.r2_key);
}
async function decide(b, env, me) {
  await limit(env, me.id, 'write');
  const type = str(b.type, 10), id = str(b.id, 40), action = str(b.action, 10);
  const now = Date.now();
  if (type === 'report') {
    const r = await one(env, `SELECT * FROM reports WHERE id=? AND status='open'`, id) || nope();
    // כל דיווח פתוח על פגיעה בילד על אותו דבר קובע – אי אפשר לעקוף דרך דיווח אחר
    const kids = !!(await one(env, `SELECT 1 x FROM reports WHERE target_type=? AND target_id=? AND status='open' AND reason='kids'`, r.target_type, r.target_id));
    if (r.target_owner === me.id || !(await mayReview(env, me, r.community_id, r.target_owner, kids))) nope();
    if (action !== 'remove' && action !== 'keep') bad('action');
    // דיווח על פגיעה בילד: מנהל קהילה יכול להסתיר, רק נאמן רשת סוגר
    if (kids && !me.is_admin) {
      if (action === 'keep') bad('admin_only', 403);
      if (r.target_type !== 'person') await run(env, `UPDATE ${TABLE[r.target_type]} SET status='hidden', hold=1 WHERE id=? AND status<>'deleted'`, r.target_id);
      await audit(env, me.id, 'report_hide_kids', r.id);
      return json({ ok: true, stillOpen: true });
    }
    if (r.target_type !== 'person') {
      if (action === 'remove') await run(env, `UPDATE ${TABLE[r.target_type]} SET status='hidden' WHERE id=? AND status<>'deleted'`, r.target_id);
      else await run(env, `UPDATE ${TABLE[r.target_type]} SET status='visible' WHERE id=? AND status='hidden'`, r.target_id);
    }
    await run(env, `UPDATE reports SET status=?, handled_by=?, handled_at=? WHERE target_type=? AND target_id=? AND status='open'`,
      action === 'remove' ? 'removed' : 'kept', me.id, now, r.target_type, r.target_id);
    await audit(env, me.id, 'report_' + action, r.id);
    return json({ ok: true });
  }
  if (!TABLE[type]) bad('type');
  if (action !== 'approve' && action !== 'reject') bad('action');
  const row = await one(env, type === 'post'
    ? 'SELECT t.*, t.community_id c, t.author_id owner FROM posts t WHERE t.id=?'
    : `SELECT t.*, p.community_id c, t.${type === 'comment' ? 'author_id' : 'uploader_id'} owner, p.status post_status FROM ${TABLE[type]} t JOIN posts p ON p.id=t.post_id WHERE t.id=?`, id) || nope();
  if (!(await mayReview(env, me, row.c, row.owner))) nope();
  if (row.status !== 'pending' || row.post_status === 'deleted') bad('not_pending', 409);
  const status = action === 'approve' ? 'visible' : 'rejected';
  if (type === 'image') {
    let key = row.r2_key;
    if (status === 'visible') {                       // מההסגר למדף הגלוי
      const obj = env.FILES && await env.FILES.get(key);
      if (!obj) bad('storage_off', 503);
      key = `shelf/${row.c}/${row.id}.jpg`;
      await env.FILES.put(key, await obj.arrayBuffer(), { httpMetadata: { contentType: 'image/jpeg' } });
    }
    const r = await run(env, `UPDATE images SET status=?, r2_key=?, reviewed_by=?, reviewed_at=?, reason=?, purge_at=? WHERE id=? AND status='pending'`,
      status, key, me.id, now, status === 'rejected' ? str(b.reason, 80) || 'not_fit' : null,
      status === 'rejected' && !row.hold ? now + PURGE_REJECTED_DAYS * DAY : null, row.id);
    if (!r.meta.changes) bad('not_pending', 409);
    if (key !== row.r2_key) await env.FILES.delete(row.r2_key);
  } else {
    await run(env, `UPDATE ${TABLE[type]} SET status=?, reason=? WHERE id=? AND status='pending'`, status, status === 'rejected' ? str(b.reason, 80) || 'not_fit' : null, row.id);
  }
  // מה שאושר עכשיו חוזר לראש הקיר ומסומן "חדש", גם אם נכתב לפני שעות
  if (status === 'visible' && type !== 'comment') await run(env, 'UPDATE posts SET published_at=? WHERE id=?', now, type === 'post' ? row.id : row.post_id);
  await audit(env, me.id, `${type}_${action}${row.owner === me.id ? '_self' : ''}`, row.id);
  return json({ ok: true, status });
}

/* ---------- קישור קהילה ובקשות הצטרפות ---------- */
// קישור אחד לכל הקהילה. הוא לא מכניס אף אחד: הוא רק מאפשר לבקש,
// ומנהל מאשר כל אדם בנפרד ו"ערב לו" – כלל הערבות נשאר.
const subHash = (env, sub) => hmac(env, 'sub.' + sub);
const linkHash = (env, code) => hmac(env, 'link.' + code);
async function openLink(env, code) {
  if (!/^[a-z0-9]{24}$/.test(code)) bad('link', 403);
  return await one(env,
    `SELECT l.*, c.name community_name FROM community_links l
       JOIN communities c ON c.id=l.community_id AND c.status='active'
       JOIN people p ON p.id=l.created_by AND p.status='active'
       JOIN memberships m ON m.community_id=l.community_id AND m.person_id=l.created_by AND m.role='manager'
     WHERE l.code_hash=? AND l.expires_at>?`, await linkHash(env, code), Date.now()) || bad('link', 403);
}
async function linkState(env, me, cid) {
  await manager(env, me, cid);
  const l = await one(env, 'SELECT expires_at FROM community_links WHERE community_id=? AND expires_at>?', cid, Date.now());
  return json({ expiresAt: l ? l.expires_at : null });
}
// קישור חדש מבטל את הקודם. הקוד לא נשמר, ולכן רואים אותו רק ברגע היצירה
async function createLink(b, env, me) {
  const cid = str(b.c, 40);
  await manager(env, me, cid);
  await limit(env, me.id, 'invite');
  if (!me.can_invite) bad('no_invites', 403);
  const code = newId(24), now = Date.now(), expiresAt = now + LINK_DAYS * DAY;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM community_links WHERE community_id=?').bind(cid),
    env.DB.prepare('INSERT INTO community_links (code_hash,community_id,created_by,created_at,expires_at) VALUES (?,?,?,?,?)')
      .bind(await linkHash(env, code), cid, me.id, now, expiresAt),
  ]);
  await audit(env, me.id, 'link_create', cid);
  return json({ code, expiresAt });
}
async function revokeLink(b, env, me) {
  const cid = str(b.c, 40);
  await manager(env, me, cid);
  await limit(env, me.id, 'write');
  await run(env, 'DELETE FROM community_links WHERE community_id=?', cid);
  await audit(env, me.id, 'link_revoke', cid);
  return json({ ok: true });
}
async function addRequest(env, link, g, name, personId) {
  const cid = link.community_id, hash = await subHash(env, g.sub), now = Date.now();
  const done = () => json({ requested: true, community: link.community_name });
  const old = await one(env, 'SELECT * FROM join_requests WHERE community_id=? AND sub_hash=?', cid, hash);
  if (old && old.status === 'pending') return done();
  if (old && old.status === 'rejected' && old.decided_at > now - JOIN_DECLINED_DAYS * DAY) bad('declined', 403);
  const n = await one(env, `SELECT COUNT(*) n FROM join_requests WHERE community_id=? AND status='pending'`, cid);
  if (n.n >= JOIN_PENDING_MAX) bad('queue_full', 429);
  await run(env, `INSERT OR REPLACE INTO join_requests (id,community_id,sub_hash,google_sub,email,person_id,full_name,status,created_at) VALUES (?,?,?,?,?,?,?,'pending',?)`,
    newId(), cid, hash, personId ? null : g.sub, g.email || '', personId, name, now);
  return alsoNotify(done(), { c: cid, owner: personId || '' });
}
async function joinRequest(b, env, me) {
  await limit(env, me.id, 'join');
  const link = await openLink(env, str(b.code, 40));
  if (await one(env, 'SELECT 1 x FROM memberships WHERE community_id=? AND person_id=?', link.community_id, me.id)) bad('already', 409);
  return addRequest(env, link, { sub: me.google_sub, email: me.email }, me.full_name, me.id);
}
async function joinDecide(b, env, me) {
  const r = await one(env, `SELECT * FROM join_requests WHERE id=? AND status='pending'`, str(b.id, 40)) || nope();
  await manager(env, me, r.community_id);
  await limit(env, me.id, 'write');
  const action = b.action === 'approve' || b.action === 'reject' ? b.action : bad('action');
  if (action === 'approve') {
    if (b.vouch !== true) bad('vouch');
    if (!me.can_invite) bad('no_invites', 403);
  }
  const now = Date.now();
  let person = null;
  if (action === 'approve') {
    person = r.person_id ? await one(env, 'SELECT * FROM people WHERE id=?', r.person_id) : await one(env, 'SELECT * FROM people WHERE google_sub=?', r.google_sub);
    // מוקפא, מורחק או חשבון שנמחק – לא נכנסים דרך בקשה
    if ((person && person.status !== 'active') || (r.person_id && !person)) bad('frozen', 409);
  }
  // תפיסה אטומית: שני מנהלים לא מטפלים באותה בקשה. הפרטים המזהים נמחקים אחרי ההחלטה
  const taken = await run(env, `UPDATE join_requests SET status=?, decided_by=?, decided_at=?, google_sub=NULL, email='' WHERE id=? AND status='pending'`,
    action === 'approve' ? 'approved' : 'rejected', me.id, now, r.id);
  if (!taken.meta.changes) bad('not_pending', 409);
  if (action === 'approve') {
    const id = person ? person.id : newId();
    const stmts = [];
    if (!person) stmts.push(env.DB.prepare('INSERT INTO people (id,google_sub,email,full_name,invited_by,adult_confirmed_by,is_admin,created_at) VALUES (?,?,?,?,?,?,0,?)')
      .bind(id, r.google_sub, r.email, r.full_name, me.id, me.id, now));
    stmts.push(env.DB.prepare('INSERT OR IGNORE INTO memberships (community_id,person_id,role,joined_at) VALUES (?,?,?,?)').bind(r.community_id, id, 'member', now));
    try { await env.DB.batch(stmts); }
    catch (e) {
      await run(env, `UPDATE join_requests SET status='pending', decided_by=NULL, decided_at=NULL, google_sub=?, email=? WHERE id=?`, r.google_sub, r.email, r.id);
      throw e;
    }
  }
  await audit(env, me.id, 'join_' + action, r.community_id);
  return json({ ok: true });
}
async function welcome(b, env, me) {
  const cid = str(b.c, 40);
  await member(env, me, cid);
  await limit(env, me.id, 'write');
  await run(env, 'UPDATE memberships SET welcomed=1 WHERE community_id=? AND person_id=?', cid, me.id);
  return json({ ok: true });
}

/* ---------- מונים והתראות ---------- */
// כמה מחכה: לקהילה (למנהל שלה), ולנאמן – דיווחים שמגיעים אליו
async function pending(env, me, cid) {
  const out = { n: 0, admin: 0 };
  if (cid && (await roleIn(env, cid, me.id)) === 'manager') {
    await member(env, me, cid);
    const solo = !(await otherReviewer(env, cid, me)) ? 1 : 0;
    out.n = (await one(env, `SELECT
      (SELECT COUNT(*) FROM images i JOIN posts p ON p.id=i.post_id JOIN people u ON u.id=i.uploader_id
         WHERE p.community_id=?1 AND i.status='pending' AND p.status<>'deleted' AND u.status='active' AND (i.uploader_id<>?2 OR ?3=1))
    + (SELECT COUNT(*) FROM posts p JOIN people u ON u.id=p.author_id
         WHERE p.community_id=?1 AND p.status='pending' AND u.status='active' AND (p.author_id<>?2 OR ?3=1))
    + (SELECT COUNT(*) FROM comments c JOIN posts p ON p.id=c.post_id JOIN people u ON u.id=c.author_id
         WHERE p.community_id=?1 AND c.status='pending' AND p.status<>'deleted' AND u.status='active' AND (c.author_id<>?2 OR ?3=1))
    + (SELECT COUNT(*) FROM reports WHERE community_id=?1 AND status='open' AND target_owner<>?2)
    + (SELECT COUNT(*) FROM join_requests WHERE community_id=?1 AND status='pending') n`, cid, me.id, solo)).n;
  }
  if (me.is_admin) out.admin = (await one(env, `SELECT COUNT(*) n FROM reports r JOIN people o ON o.id=r.target_owner
      WHERE r.status='open' AND r.target_owner<>? AND (r.reason='kids' OR o.is_admin=1
        OR EXISTS (SELECT 1 FROM memberships m WHERE m.community_id=r.community_id AND m.person_id=r.target_owner AND m.role='manager')
        OR NOT ${hasManager('r.community_id', 'r.target_owner')})`, me.id)).n;
  return json(out);
}
// מדדים בלי מעקב אישי: רק ספירות ממה שהשרת שומר בכל מקרה
async function stats(env, me, cid) {
  await manager(env, me, cid);
  const now = Date.now(), week = now - 7 * DAY;
  const n = await one(env, `SELECT
    (SELECT COUNT(*) FROM memberships m JOIN people p ON p.id=m.person_id AND p.status='active' WHERE m.community_id=?1) members,
    (SELECT COUNT(*) FROM memberships m JOIN people p ON p.id=m.person_id AND p.status='active' WHERE m.community_id=?1 AND m.seen_at>?2) entered,
    (SELECT COUNT(DISTINCT author_id) FROM posts WHERE community_id=?1 AND created_at>?2 AND status<>'deleted') posted,
    (SELECT MIN(i.created_at) FROM images i JOIN posts p ON p.id=i.post_id WHERE p.community_id=?1 AND i.status='pending' AND i.appealed=0 AND p.status<>'deleted') oldest`, cid, week);
  const waits = (await all(env, `SELECT i.reviewed_at - i.created_at w FROM images i JOIN posts p ON p.id=i.post_id
     WHERE p.community_id=? AND i.reviewed_at>? AND i.appealed=0 ORDER BY w LIMIT 500`, cid, now - 30 * DAY)).map(r => r.w);
  const mid = waits.length >> 1;
  return json({
    members: n.members, entered7: n.entered, posted7: n.posted, reviewed30: waits.length,
    medianWait: !waits.length ? null : waits.length % 2 ? waits[mid] : Math.round((waits[mid - 1] + waits[mid]) / 2),
    oldestPending: n.oldest === null ? null : now - n.oldest,
  });
}
const reviewerAnywhere = async (env, me) => !!me.is_admin || !!(await one(env, `SELECT 1 x FROM memberships WHERE person_id=? AND role='manager'`, me.id));
async function pushOn(b, env, me) {
  await limit(env, me.id, 'write');
  if (!pushReady(env)) bad('push_off', 503);
  if (!(await reviewerAnywhere(env, me))) nope();    // בגל הזה התראות רק למי שבודק תוכן
  const endpoint = str(b.endpoint, 601);
  if (endpoint.length > 600 || !pushEndpointOk(endpoint)) bad('push_endpoint');
  await run(env, 'INSERT INTO push_subs (endpoint,person_id,created_at) VALUES (?,?,?) ON CONFLICT(endpoint) DO UPDATE SET person_id=excluded.person_id', endpoint, me.id, Date.now());
  await run(env, `DELETE FROM push_subs WHERE person_id=?1 AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE person_id=?1 ORDER BY created_at DESC, rowid DESC LIMIT ${PUSH_DEVICES})`, me.id);
  return json({ ok: true });
}
async function pushOff(b, env, me) {
  await limit(env, me.id, 'write');
  await run(env, 'DELETE FROM push_subs WHERE endpoint=? AND person_id=?', str(b.endpoint, 600), me.id);
  return json({ ok: true });
}
const alsoNotify = (res, what) => { if (what) res.notify = what; return res; };
// למי: מנהלי הקהילה (לא בעל התוכן). נאמן רשת – בפגיעה בילד, בדיווח על מנהל או נאמן,
// וכשאין בקהילה מנהל אחר. בשבת ובחג לא שולחים; המונה באפליקציה מחכה.
export async function notify(env, { c, owner, report = false, kids = false }, now = Date.now()) {
  if (!pushReady(env) || isQuiet(now)) return 0;
  const up = kids || (report && !!(await one(env, `SELECT 1 x FROM people p WHERE p.id=?1 AND (p.is_admin=1
    OR EXISTS (SELECT 1 FROM memberships m WHERE m.community_id=?2 AND m.person_id=p.id AND m.role='manager'))`, owner, c)));
  const subs = await all(env, `SELECT s.endpoint FROM push_subs s JOIN people p ON p.id=s.person_id AND p.status='active'
     WHERE s.person_id<>?1 AND s.last_sent<=?3 AND (
       EXISTS (SELECT 1 FROM memberships m WHERE m.community_id=?2 AND m.person_id=s.person_id AND m.role='manager')
       OR (p.is_admin=1 AND (?4=1 OR NOT ${hasManager('?2', '?1')})))
     ORDER BY s.last_sent LIMIT 10`, owner, c, kids ? now : now - PUSH_GAP, up ? 1 : 0);
  for (const s of subs) {
    await run(env, 'UPDATE push_subs SET last_sent=? WHERE endpoint=?', now, s.endpoint);
    const status = await sendPush(env, s.endpoint).catch(() => 0);
    if (status === 404 || status === 410) await run(env, 'DELETE FROM push_subs WHERE endpoint=?', s.endpoint);
  }
  return subs.length;
}

/* ---------- הקפאה ונאמן רשת (נוהל חירום) ---------- */
async function freeze(b, env, me) {
  await limit(env, me.id, 'write');
  const pid = str(b.person, 40), action = ['freeze', 'unfreeze', 'expel'].includes(b.action) ? b.action : bad('action');
  if (pid === me.id) bad('self');
  const t = await one(env, `SELECT * FROM people WHERE id=? AND status<>'deleted'`, pid) || nope();
  if (!me.is_admin) {
    // מנהל קהילה: רק להקפיא, ורק חבר רגיל בקהילה שלו
    const ok = action === 'freeze' && !t.is_admin && await one(env,
      `SELECT 1 x FROM memberships a JOIN memberships b ON b.community_id=a.community_id WHERE a.person_id=? AND a.role='manager' AND b.person_id=? AND b.role='member'`, me.id, pid);
    if (!ok) nope();
    // ההקפאה חלה בכל הרשת, ולכן מי שמנהל קהילה כלשהי – רק הנאמן
    if (await one(env, `SELECT 1 x FROM memberships WHERE person_id=? AND role='manager'`, pid)) bad('admin_only', 403);
  } else if (t.is_admin) nope();
  if (action === 'unfreeze' && t.status !== 'frozen') bad('not_frozen', 409);
  await run(env, 'UPDATE people SET status=? WHERE id=?', action === 'freeze' ? 'frozen' : action === 'expel' ? 'expelled' : 'active', pid);
  await run(env, 'DELETE FROM invites WHERE inviter_id=? AND used_by IS NULL', pid);
  if (action !== 'unfreeze') await run(env, 'DELETE FROM community_links WHERE created_by=?', pid);
  // מי שהזמין אדם שהורחק מאבד את הזכות להזמין
  if (action === 'expel' && t.invited_by) {
    await run(env, 'UPDATE people SET can_invite=0 WHERE id=? AND is_admin=0', t.invited_by);
    await run(env, 'DELETE FROM invites WHERE inviter_id=? AND used_by IS NULL AND EXISTS (SELECT 1 FROM people WHERE id=? AND can_invite=0)', t.invited_by, t.invited_by);
  }
  await audit(env, me.id, action, pid);
  return json({ ok: true });
}
async function rename(b, env, me) {
  if (!me.is_admin) nope();
  await limit(env, me.id, 'write');
  const name = validName(b.fullName) || bad('name');
  const r = await run(env, `UPDATE people SET full_name=? WHERE id=? AND status<>'deleted'`, name, str(b.person, 40));
  if (!r.meta.changes) nope();
  await audit(env, me.id, 'rename', str(b.person, 40));
  return json({ ok: true });
}

/* ---------- המידע שלי ---------- */
async function exportMe(env, me) {
  const q = (sql) => all(env, sql, me.id);
  const data = {
    exportedAt: new Date().toISOString(),
    profile: { id: me.id, name: me.full_name, email: me.email, invitedBy: me.invited_by, createdAt: me.created_at },
    communities: await q('SELECT c.id, c.name, m.role, m.joined_at FROM memberships m JOIN communities c ON c.id=m.community_id WHERE m.person_id=?'),
    posts: await q(`SELECT id, community_id, text, status, created_at FROM posts WHERE author_id=? AND status<>'deleted'`),
    images: await q(`SELECT id, post_id, status, created_at FROM images WHERE uploader_id=? AND status<>'deleted'`),
    comments: await q(`SELECT id, post_id, text, status, created_at FROM comments WHERE author_id=? AND status<>'deleted'`),
    pargunim: await q('SELECT post_id, kind, created_at FROM pargunim WHERE person_id=?'),
    invites: await q('SELECT community_id, created_at, expires_at, used_at FROM invites WHERE inviter_id=?'),
    reportsISent: await q('SELECT target_type, reason, note, status, created_at FROM reports WHERE reporter_id=?'),
    blocks: await q('SELECT blocked_id, created_at FROM blocks WHERE blocker_id=?'),
    consents: await q('SELECT doc_version, accepted_at FROM consents WHERE person_id=?'),
    joinRequests: await q('SELECT community_id, status, created_at FROM join_requests WHERE person_id=?'),
    pushDevices: await q('SELECT created_at FROM push_subs WHERE person_id=?'),
    note: 'תמונות: אפשר לשמור אותן מהקיר לפני מחיקת החשבון.',
  };
  const res = json(data);
  res.headers.set('Content-Disposition', 'attachment; filename="pirgun-my-data.json"');
  return res;
}
async function deleteMe(req, env, me) {
  const b = await body(req);
  if (b.confirm !== 'מחיקה') bad('confirm');
  // לפני שנוגעים בתוכן: קהילה שהוא מנהל יחיד שלה
  const alone = await all(env, `SELECT c.id,
      (SELECT COUNT(*) FROM memberships x JOIN people p ON p.id=x.person_id AND p.status='active' WHERE x.community_id=c.id AND x.person_id<>?1) active,
      (SELECT COUNT(*) FROM memberships x JOIN people p ON p.id=x.person_id AND p.status<>'deleted' WHERE x.community_id=c.id AND x.person_id<>?1) others
    FROM memberships m JOIN communities c ON c.id=m.community_id AND c.status='active'
    WHERE m.person_id=?1 AND m.role='manager' AND NOT ${hasManager('c.id', '?1')}`, me.id);
  // יש את מי למנות – קודם ממנים. אין אף אחד אחר – הקהילה נסגרת. נשארו רק מוקפאים – הנאמן ימנה
  if (alone.some(c => c.active)) bad('last_manager', 409);
  for (const p of await all(env, `SELECT * FROM posts WHERE author_id=? AND status<>'deleted'`, me.id)) await erasePost(env, p);
  for (const c of await all(env, `SELECT * FROM comments WHERE author_id=? AND status<>'deleted'`, me.id)) await eraseComment(env, c);
  for (const i of await all(env, `SELECT * FROM images WHERE uploader_id=? AND status<>'deleted'`, me.id)) await wipeImage(env, i);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM pargunim WHERE person_id=?').bind(me.id),
    env.DB.prepare('DELETE FROM memberships WHERE person_id=?').bind(me.id),
    env.DB.prepare('DELETE FROM invites WHERE inviter_id=? AND used_by IS NULL').bind(me.id),
    env.DB.prepare('DELETE FROM blocks WHERE blocker_id=?').bind(me.id),
    env.DB.prepare('DELETE FROM community_links WHERE created_by=?').bind(me.id),
    env.DB.prepare('DELETE FROM join_requests WHERE person_id=? OR sub_hash=?').bind(me.id, await subHash(env, me.google_sub || me.id)),
    env.DB.prepare('DELETE FROM push_subs WHERE person_id=?').bind(me.id),
    env.DB.prepare(`UPDATE people SET status='deleted', google_sub=NULL, email=NULL, full_name='חשבון שנמחק', is_admin=0, deleted_at=? WHERE id=?`).bind(Date.now(), me.id),
  ]);
  for (const c of alone) {
    if (!c.others) await run(env, `UPDATE communities SET status='closed' WHERE id=?`, c.id);
    await audit(env, me.id, c.others ? 'community_no_manager' : 'community_close', c.id);
  }
  await audit(env, me.id, 'account_delete', me.id);
  return json({ ok: true });
}

/* ---------- ניקוי יומי ---------- */
// בלי תזמון (מכסת התזמונים בחשבון החינמי מלאה): הבקשה הראשונה בכל יום מנקה.
// השורה בטבלת rate היא המנעול, כך שרק בקשה אחת מריצה
export async function dailyCleanup(env, now = Date.now()) {
  const r = await run(env, `INSERT OR IGNORE INTO rate (who,action,hour,n) VALUES ('system','cleanup',?,1)`, Math.floor(now / DAY) * 24);
  return r.meta.changes ? cleanup(env, now) : null;
}
export async function cleanup(env, now = Date.now()) {
  const due = await all(env, `SELECT i.* FROM images i JOIN people u ON u.id=i.uploader_id
     WHERE i.status='rejected' AND i.hold=0 AND i.purge_at IS NOT NULL AND i.purge_at<=? AND u.status NOT IN ('frozen','expelled') LIMIT 200`, now);
  for (const i of due) if (!(await openReport(env, 'image', i.id))) await wipeImage(env, i);
  await run(env, `DELETE FROM join_requests WHERE (status='pending' AND created_at<?) OR (status<>'pending' AND decided_at<?)`,
    now - JOIN_WAIT_DAYS * DAY, now - JOIN_DECLINED_DAYS * DAY);
  await run(env, 'DELETE FROM community_links WHERE expires_at<?', now);
  await run(env, 'DELETE FROM rate WHERE hour<?', Math.floor(now / HOUR) - 48);
  return due.length;
}
