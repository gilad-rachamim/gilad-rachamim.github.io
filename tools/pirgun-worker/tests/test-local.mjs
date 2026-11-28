// בדיקות לשרת פרגון. הרצה: node tests/test-local.mjs
import assert from 'node:assert/strict';
import worker, { TERMS_VERSION, cleanup, dailyCleanup, makeToken, validName } from '../pirgun-worker.js';
import { moderateImage, moderateText } from '../moderator.js';
import { cleanJpeg } from '../jpeg.js';
import { makeD1, makeR2, tinyJpeg } from './harness.mjs';

const BASE = 'http://localhost:8787';
const ORIGIN = 'http://localhost:5500';
const env = {
  DB: makeD1(), FILES: makeR2(), DEV_LOGIN: '1', SESSION_SECRET: 'test-secret-'.repeat(4),
  ADMIN_EMAILS: 'admin@example.test', GOOGLE_CLIENT_ID: 'test-client', MODERATOR_ENGINE: 'human',
};
console.log = ((log) => (...a) => { if (a[0] !== 'ERR') log(...a); else log('ERR', String(a[1]).slice(0, 400)); })(console.log);

async function call(who, method, path, data, extra = {}) {
  const headers = { Origin: ORIGIN, ...(who && who.token ? { Authorization: 'Bearer ' + who.token } : {}), ...(who && who.ip ? { 'CF-Connecting-IP': who.ip } : {}) };
  let payload;
  if (data instanceof Uint8Array) { headers['Content-Type'] = 'image/jpeg'; payload = data; }
  else if (data !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(data); }
  Object.assign(headers, extra.headers || {});
  const res = await worker.fetch(new Request((extra.base || BASE) + path, { method, headers, body: payload }), extra.env || env);
  const type = res.headers.get('Content-Type') || '';
  const body = type.startsWith('image/') ? new Uint8Array(await res.arrayBuffer()) : type.includes('json') ? await res.json() : null;
  return { status: res.status, body, headers: res.headers };
}
const ok = async (...a) => { const r = await call(...a); assert.equal(r.status, 200, `${a[1]} ${a[2]} → ${r.status} ${JSON.stringify(r.body)}`); return r.body; };
const fails = async (status, error, ...a) => {
  const r = await call(...a);
  assert.equal(r.status, status, `${a[1]} ${a[2]} → ${r.status} ${JSON.stringify(r.body && r.body.error)} (ציפינו ל-${status})`);
  if (error) assert.equal(r.body.error, error, `${a[1]} ${a[2]}`);
  return r.body;
};
const hidden = (...a) => fails(404, 'not_found', ...a);
const row = (sql, ...a) => env.DB.raw.prepare(sql).get(...a);

let seq = 0;
async function signUp(fullName, invite, email) {
  const who = { ip: '10.0.0.' + ++seq, sub: 'u' + seq };
  const r = await ok(who, 'POST', '/auth', { dev: { sub: who.sub, email: email || `u${seq}@example.test` }, fullName, adultOk: true, invite });
  who.token = r.token; who.id = r.user.id;
  await ok(who, 'POST', '/terms/accept', { version: TERMS_VERSION });
  return who;
}
const invite = async (by, c) => (await ok(by, 'POST', '/invite', { c, vouch: true })).code;
const newPost = async (who, c, text, hasImages) => (await ok(who, 'POST', '/post', { c, text, hasImages })).post;
const newImage = async (who, post) => (await ok(who, 'POST', '/image?post=' + post, tinyJpeg())).image;
const approve = (who, type, id) => ok(who, 'POST', '/queue/decide', { type, id, action: 'approve' });
const feedOf = async (who, c) => (await ok(who, 'GET', '/feed?c=' + c)).posts;

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const S = {};

/* ---------- הקמה: שתי קהילות נפרדות ---------- */
test('הקמה: נאמן, שתי קהילות, מנהלים וחברים', async () => {
  S.admin = await signUp('נאמן הרשת', undefined, 'admin@example.test');
  S.A = (await ok(S.admin, 'POST', '/community', { name: 'משפחת אלף', type: 'family' })).community.id;
  S.B = (await ok(S.admin, 'POST', '/community', { name: 'כיתת בית', type: 'class' })).community.id;
  S.aM = await signUp('אבי מנהל', await invite(S.admin, S.A));
  S.bM = await signUp('בני מנהל', await invite(S.admin, S.B));
  await ok(S.admin, 'POST', '/community/role', { c: S.A, person: S.aM.id, role: 'manager' });
  await ok(S.admin, 'POST', '/community/role', { c: S.B, person: S.bM.id, role: 'manager' });
  await ok(S.admin, 'POST', '/community/leave', { c: S.A });
  await ok(S.admin, 'POST', '/community/leave', { c: S.B });
  S.a1 = await signUp('אורי חבר', await invite(S.aM, S.A));
  S.a2 = await signUp('איתן חבר', await invite(S.aM, S.A));
  S.b1 = await signUp('ברק חבר', await invite(S.bM, S.B));
  S.b2 = await signUp('בועז חבר', await invite(S.bM, S.B));

  // תוכן בקהילה ב׳: פוסט, תמונה מאושרת, תמונה ממתינה, תגובה
  S.bPost = (await newPost(S.b1, S.B, 'שבת שלום לכולם', true)).id;
  S.bImg = (await newImage(S.b1, S.bPost)).id;
  S.bPend = (await newImage(S.b1, S.bPost)).id;
  await approve(S.bM, 'image', S.bImg);
  S.bCom = (await ok(S.b2, 'POST', '/comment', { post: S.bPost, text: 'איזה יופי' })).comment.id;
});

/* ---------- הרשאות: קהילה א׳ מול קהילה ב׳ ---------- */
test('בקרה: חברי קהילה ב׳ רואים, מגיבים ומורידים תמונה', async () => {
  const posts = await feedOf(S.b2, S.B);
  assert.equal(posts.length, 1);
  assert.deepEqual(posts[0].images.map(i => i.id), [S.bImg]);
  const img = await call(S.b2, 'GET', '/image/' + S.bImg);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('Cache-Control'), 'private, no-store');
  assert.ok(img.body.length > 4);
});

for (const [label, pick] of [['חבר בקהילה א׳', () => S.a1], ['מנהל קהילה א׳', () => S.aM], ['נאמן רשת שאינו חבר', () => S.admin]]) {
  test(`${label} לא קורא את קהילה ב׳`, async () => {
    const who = pick();
    await hidden(who, 'GET', '/feed?c=' + S.B);
    await hidden(who, 'GET', '/community/members?c=' + S.B);
    await hidden(who, 'GET', '/queue?c=' + S.B);
  });
  test(`${label} לא מוריד תמונה מקהילה ב׳`, async () => {
    const who = pick();
    await hidden(who, 'GET', '/image/' + S.bImg);
    await hidden(who, 'GET', '/image/' + S.bPend);
    await hidden(who, 'GET', '/queue/image/' + S.bPend);
    await hidden(who, 'GET', '/queue/image/' + S.bImg);
  });
  test(`${label} לא מגיב ולא משנה כלום בקהילה ב׳`, async () => {
    const who = pick();
    const before = JSON.stringify(snapshot());
    await hidden(who, 'POST', '/comment', { post: S.bPost, text: 'שלום' });
    await hidden(who, 'POST', '/pargun', { post: S.bPost, kind: 'heart' });
    await hidden(who, 'POST', '/pargun', { post: S.bPost, kind: null });
    await hidden(who, 'POST', '/post', { c: S.B, text: 'שלום' });
    await hidden(who, 'POST', '/image?post=' + S.bPost, tinyJpeg());
    await hidden(who, 'DELETE', '/post?id=' + S.bPost);
    await hidden(who, 'DELETE', '/comment?id=' + S.bCom);
    await hidden(who, 'POST', '/report', { type: 'post', id: S.bPost, reason: 'kids' });
    await hidden(who, 'POST', '/report', { type: 'comment', id: S.bCom, reason: 'hurt' });
    await hidden(who, 'POST', '/report', { type: 'image', id: S.bImg, reason: 'kids' });
    await hidden(who, 'POST', '/report', { type: 'person', id: S.b1.id, reason: 'hurt', c: S.B });
    await hidden(who, 'POST', '/block', { person: S.b1.id });
    await hidden(who, 'POST', '/appeal', { image: S.bPend });
    await hidden(who, 'POST', '/queue/decide', { type: 'image', id: S.bPend, action: 'approve' });
    await hidden(who, 'POST', '/invite', { c: S.B, vouch: true });
    await hidden(who, 'POST', '/community/remove', { c: S.B, person: S.b1.id });
    await hidden(who, 'POST', '/community/leave', { c: S.B });
    if (who !== S.admin) {
      await hidden(who, 'POST', '/community/role', { c: S.B, person: S.b1.id, role: 'manager' });
      await hidden(who, 'POST', '/admin/freeze', { person: S.b1.id, action: 'freeze' });
      await hidden(who, 'POST', '/admin/rename', { person: S.b1.id, fullName: 'שם אחר' });
      await hidden(who, 'GET', '/admin/reports');
      await hidden(who, 'POST', '/community', { name: 'קהילה חדשה' });
    }
    assert.equal(JSON.stringify(snapshot()), before, 'משהו במסד השתנה');
  });
}
function snapshot() {
  return ['people', 'communities', 'memberships', 'invites', 'posts', 'images', 'comments', 'pargunim', 'reports', 'blocks']
    .map(t => env.DB.raw.prepare(`SELECT * FROM ${t}`).all().map(r => { const { seen_at, ...rest } = r; return rest; }));
}

test('מזהה שלא קיים ומזהה אסור מחזירים אותה תשובה', async () => {
  for (const [real, path] of [[S.bImg, '/image/'], [S.B, '/feed?c=']]) {
    const x = await call(S.a1, 'GET', path + real);
    const y = await call(S.a1, 'GET', path + 'zzzzzzzzzzzzzzzz');
    assert.deepEqual([x.status, x.body], [y.status, y.body]);
  }
});

test('בקשה ששולחת קהילה משלה לא עוקפת את הקהילה של הפוסט', async () => {
  await hidden(S.a1, 'POST', '/comment', { post: S.bPost, c: S.A, text: 'שלום' });
  await hidden(S.a1, 'POST', '/report', { type: 'comment', id: S.bCom, c: S.A, reason: 'hurt' });
});

/* ---------- כניסה, כרטיס ומקור ---------- */
test('בלי כרטיס, עם כרטיס מזויף או פג – אין גישה', async () => {
  await fails(401, 'login', null, 'GET', '/image/' + S.bImg);
  await fails(401, 'login', { token: 'abc.def' }, 'GET', '/feed?c=' + S.B);
  const forged = Buffer.from(JSON.stringify({ u: S.b1.id, e: Date.now() + 1e6 })).toString('base64url') + '.' + S.a1.token.split('.')[1];
  await fails(401, 'login', { token: forged }, 'GET', '/feed?c=' + S.B);
  await fails(401, 'login', { token: await makeToken(env, S.b1.id, Date.now() - 1000) }, 'GET', '/feed?c=' + S.B);
});

test('כתיבה ממקור זר נחסמת', async () => {
  await fails(403, 'origin', S.a1, 'POST', '/post', { c: S.A, text: 'שלום' }, { headers: { Origin: 'https://evil.example' } });
  const r = await call(S.a1, 'GET', '/me', undefined, { headers: { Origin: 'https://evil.example' } });
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), null);
});

test('כניסת בדיקה עובדת רק על המחשב עצמו', async () => {
  const live = { base: 'https://pirgun.example.workers.dev', headers: { Origin: 'https://hakelim.com' } };
  await fails(400, 'credential', { ip: '10.9.0.1' }, 'POST', '/auth', { dev: { sub: 'x' }, fullName: 'שם מלא', adultOk: true }, live);
  await fails(400, 'credential', { ip: '10.9.0.2' }, 'POST', '/auth', { dev: { sub: 'x' }, fullName: 'שם מלא', adultOk: true }, { ...live, base: BASE, env: { ...env, DEV_LOGIN: undefined } });
});

test('הצטרפות: רק בהזמנה, פעם אחת, עם שם מלא ואישור 18', async () => {
  const who = { ip: '10.8.0.1' };
  const base = { dev: { sub: 'new1', email: 'new1@example.test' }, fullName: 'נועם חדש', adultOk: true };
  await fails(403, 'invite', who, 'POST', '/auth', base);
  await fails(403, 'invite', who, 'POST', '/auth', { ...base, invite: 'a'.repeat(24) });
  const code = await invite(S.a1, S.A);
  assert.equal(row('SELECT COUNT(*) n FROM invites WHERE code_hash=?', code).n, 0, 'הקוד נשמר גלוי');
  await fails(400, 'name', who, 'POST', '/auth', { ...base, invite: code, fullName: 'נועם' });
  await fails(400, 'adult', who, 'POST', '/auth', { ...base, invite: code, adultOk: 'true' });
  const r = await ok(who, 'POST', '/auth', { ...base, invite: code });
  assert.deepEqual(r.communities.map(c => c.id), [S.A]);
  assert.equal(r.terms.accepted, false);
  const fresh = { token: r.token };
  await fails(403, 'terms', fresh, 'GET', '/feed?c=' + S.A);
  await fails(400, 'version', fresh, 'POST', '/terms/accept', { version: 'ישן' });
  await fails(403, 'invite', { ip: '10.8.0.2' }, 'POST', '/auth', { ...base, dev: { sub: 'new2' }, invite: code });
});

test('הזמנה שפג תוקפה או שהמזמין הוסר – לא תקפה', async () => {
  const old = await invite(S.a1, S.A);
  env.DB.raw.prepare('UPDATE invites SET expires_at=? WHERE inviter_id=? AND used_by IS NULL').run(Date.now() - 1, S.a1.id);
  await fails(403, 'invite', S.b2, 'POST', '/invite/redeem', { code: old });
  const t = await signUp('תמר זמנית', await invite(S.aM, S.A));
  const code = await invite(t, S.A);
  await ok(S.aM, 'POST', '/community/remove', { c: S.A, person: t.id });
  await fails(403, 'invite', S.b2, 'POST', '/invite/redeem', { code });
  await hidden(t, 'GET', '/feed?c=' + S.A);
});

test('בלי "אני ערב לו" אין הזמנה, ויש מכסה', async () => {
  await fails(400, 'vouch', S.a2, 'POST', '/invite', { c: S.A });
  for (let i = 0; i < 5; i++) await invite(S.a2, S.A);
  await fails(429, 'quota', S.a2, 'POST', '/invite', { c: S.A, vouch: true });
});

/* ---------- תמונות ---------- */
test('תמונה מחכה לאדם, נקייה ממידע נסתר, ועוברת מהסגר למדף', async () => {
  const p = (await newPost(S.a1, S.A, '', true)).id;
  const img = await newImage(S.a1, p);
  assert.equal(img.status, 'pending');
  assert.equal((await feedOf(S.a2, S.A)).filter(x => x.id === p).length, 0, 'פוסט בלי תמונה מאושרת נראה לאחרים');
  await hidden(S.a2, 'GET', '/image/' + img.id);
  await hidden(S.a1, 'GET', '/image/' + img.id);
  await hidden(S.a2, 'GET', '/queue/image/' + img.id);
  await hidden(S.a1, 'POST', '/queue/decide', { type: 'image', id: img.id, action: 'approve' });
  const seen = await call(S.aM, 'GET', '/queue/image/' + img.id);
  assert.equal(seen.status, 200);
  assert.ok(!Buffer.from(seen.body).includes('SECRET'), 'מידע נסתר לא נמחק');
  assert.match(row('SELECT r2_key k FROM images WHERE id=?', img.id).k, /^quarantine\//);
  await approve(S.aM, 'image', img.id);
  const k = row('SELECT r2_key k FROM images WHERE id=?', img.id).k;
  assert.match(k, /^shelf\//);
  assert.ok(env.FILES.files.has(k));
  assert.ok(!env.FILES.files.has(k.replace('shelf', 'quarantine')));
  assert.equal((await call(S.a2, 'GET', '/image/' + img.id)).status, 200);
  await fails(409, 'not_pending', S.aM, 'POST', '/queue/decide', { type: 'image', id: img.id, action: 'reject' });
  S.aPost = p; S.aImg = img.id;
});

test('העלאה: רק של בעל הפוסט, רק JPEG תקין, עד 4', async () => {
  const p = (await newPost(S.a1, S.A, 'עוד תמונות', true)).id;
  await hidden(S.a2, 'POST', '/image?post=' + p, tinyJpeg());
  await fails(415, 'type', S.a1, 'POST', '/image?post=' + p, tinyJpeg(), { headers: { 'Content-Type': 'image/png' } });
  await fails(415, 'bad_image', S.a1, 'POST', '/image?post=' + p, new Uint8Array([1, 2, 3, 4, 5]));
  await fails(413, 'too_big', S.a1, 'POST', '/image?post=' + p, new Uint8Array(1600 * 1024));
  for (let i = 0; i < 4; i++) await newImage(S.a1, p);
  await fails(400, 'too_many', S.a1, 'POST', '/image?post=' + p, tinyJpeg());
  assert.equal(cleanJpeg(tinyJpeg(2001, 10)), null);
});

test('דחייה, ערעור פעם אחת, ומחיקה אחרי 14 יום', async () => {
  const p = (await newPost(S.a2, S.A, 'תמונה לדחייה', true)).id;
  const img = (await newImage(S.a2, p)).id;
  await ok(S.aM, 'POST', '/queue/decide', { type: 'image', id: img, action: 'reject' });
  await hidden(S.a1, 'POST', '/appeal', { image: img });
  await ok(S.a2, 'POST', '/appeal', { image: img });
  await ok(S.aM, 'POST', '/queue/decide', { type: 'image', id: img, action: 'reject' });
  await hidden(S.a2, 'POST', '/appeal', { image: img });
  const key = row('SELECT r2_key k FROM images WHERE id=?', img).k;
  await cleanup(env, Date.now() + 13 * 864e5);
  assert.ok(env.FILES.files.has(key));
  await cleanup(env, Date.now() + 15 * 864e5);
  assert.ok(!env.FILES.files.has(key));
});

/* ---------- תוכן, דיווח וחסימה ---------- */
test('טקסט: אסור לא נשמר, ספק מחכה למנהל', async () => {
  const n = () => row('SELECT COUNT(*) n FROM posts').n;
  const before = n();
  await fails(422, 'forbidden_language', S.a1, 'POST', '/post', { c: S.A, text: 'איזה ז.ו.נ.ה' });
  await fails(422, 'forbidden_link', S.a1, 'POST', '/comment', { post: S.aPost, text: 'chat.whatsapp.com/abc' });
  assert.equal(n(), before);
  const p = await newPost(S.a1, S.A, 'המספר שלי 050-1234567');
  assert.equal(p.status, 'pending');
  assert.ok(!(await feedOf(S.a2, S.A)).some(x => x.id === p.id));
  await hidden(S.a2, 'POST', '/comment', { post: p.id, text: 'שלום' });
  await approve(S.aM, 'post', p.id);
  assert.ok((await feedOf(S.a2, S.A)).some(x => x.id === p.id));
});

test('דיווח: שני מדווחים מסתירים, והמנהל מחזיר', async () => {
  const p = (await newPost(S.aM, S.A, 'הודעה מהמנהל')).id;
  const q = (await newPost(S.a1, S.A, 'פוסט לדיווח')).id;
  await ok(S.a2, 'POST', '/report', { type: 'post', id: q, reason: 'hurt' });
  await ok(S.a2, 'POST', '/report', { type: 'post', id: q, reason: 'hurt' });
  assert.equal(row('SELECT status s FROM posts WHERE id=?', q).s, 'visible', 'אותו מדווח נספר פעמיים');
  await ok(S.aM, 'POST', '/report', { type: 'post', id: q, reason: 'other' });
  assert.equal(row('SELECT status s FROM posts WHERE id=?', q).s, 'hidden');
  const rep = (await ok(S.aM, 'GET', '/queue?c=' + S.A)).reports.find(r => r.target === q);
  await ok(S.aM, 'POST', '/queue/decide', { type: 'report', id: rep.id, action: 'keep' });
  assert.equal(row('SELECT status s FROM posts WHERE id=?', q).s, 'visible');
  // דיווח על המנהל לא מגיע אליו, אלא לנאמן
  await ok(S.a1, 'POST', '/report', { type: 'post', id: p, reason: 'hurt' });
  assert.ok(!(await ok(S.aM, 'GET', '/queue?c=' + S.A)).reports.some(r => r.target === p));
  const own = (await ok(S.admin, 'GET', '/admin/reports')).reports.find(r => r.target === p);
  await hidden(S.aM, 'POST', '/queue/decide', { type: 'report', id: own.id, action: 'keep' });
  await ok(S.admin, 'POST', '/queue/decide', { type: 'report', id: own.id, action: 'remove' });
});

test('פגיעה בילד: מסתיר מיד, נועל ראיות, ורק הנאמן סוגר', async () => {
  const p = (await newPost(S.a1, S.A, 'תוכן חמור', true)).id;
  const img = (await newImage(S.a1, p)).id;
  await approve(S.aM, 'image', img);
  // קודם דיווח רגיל, אחריו דיווח חמור – המנהל לא יכול לעקוף דרך הדיווח הרגיל
  await ok(S.aM, 'POST', '/report', { type: 'post', id: p, reason: 'other' });
  await ok(S.a2, 'POST', '/report', { type: 'post', id: p, reason: 'kids' });
  assert.equal(row('SELECT status s FROM posts WHERE id=?', p).s, 'hidden');
  assert.equal(row('SELECT hold h FROM images WHERE id=?', img).h, 1);
  await hidden(S.a2, 'GET', '/image/' + img);
  for (const r of env.DB.raw.prepare(`SELECT id FROM reports WHERE target_id=? AND status='open'`).all(p)) {
    await fails(403, 'admin_only', S.aM, 'POST', '/queue/decide', { type: 'report', id: r.id, action: 'keep' });
    await ok(S.aM, 'POST', '/queue/decide', { type: 'report', id: r.id, action: 'remove' });
  }
  assert.equal(row(`SELECT COUNT(*) n FROM reports WHERE target_id=? AND status='open'`, p).n, 2);
  assert.equal(row('SELECT status s FROM posts WHERE id=?', p).s, 'hidden');
  // המפרסם מוחק – הראיות נשארות
  const key = row('SELECT r2_key k FROM images WHERE id=?', img).k;
  await ok(S.a1, 'DELETE', '/post?id=' + p);
  assert.equal(row('SELECT text t FROM posts WHERE id=?', p).t, 'תוכן חמור');
  assert.ok(env.FILES.files.has(key));
  assert.equal((await call(S.admin, 'GET', '/queue/image/' + img)).status, 200);
  await hidden(S.a2, 'GET', '/image/' + img);
  const r = row(`SELECT id FROM reports WHERE target_id=? AND reason='kids'`, p);
  await ok(S.admin, 'POST', '/queue/decide', { type: 'report', id: r.id, action: 'remove' });
  assert.equal(row('SELECT status s FROM posts WHERE id=?', p).s, 'deleted', 'פוסט שנמחק חזר לחיים');
});

test('חסימה: לא רואים זה את זה, גם לא תמונות', async () => {
  await ok(S.a2, 'POST', '/block', { person: S.a1.id });
  assert.ok(!(await feedOf(S.a2, S.A)).some(x => x.authorId === S.a1.id));
  assert.ok(!(await feedOf(S.a1, S.A)).some(x => x.authorId === S.a2.id));
  await hidden(S.a2, 'GET', '/image/' + S.aImg);
  await hidden(S.a2, 'POST', '/comment', { post: S.aPost, text: 'שלום' });
  await ok(S.a2, 'POST', '/block', { person: S.a1.id, on: false });
  assert.equal((await call(S.a2, 'GET', '/image/' + S.aImg)).status, 200);
});

test('מנהל לא מאשר את שלו כשיש בודק אחר', async () => {
  const p = (await newPost(S.aM, S.A, 'תמונה של המנהל', true)).id;
  const img = (await newImage(S.aM, p)).id;
  await hidden(S.aM, 'POST', '/queue/decide', { type: 'image', id: img, action: 'approve' });
  assert.ok((await ok(S.admin, 'GET', '/admin/reports')).images.some(i => i.id === img));
  await approve(S.admin, 'image', img);
});

test('הקפאה: חוסמת מיד ומסתירה את התוכן', async () => {
  await hidden(S.aM, 'POST', '/admin/freeze', { person: S.a1.id, action: 'expel' });
  await ok(S.aM, 'POST', '/admin/freeze', { person: S.a1.id, action: 'freeze' });
  await fails(403, 'frozen', S.a1, 'GET', '/feed?c=' + S.A);
  await hidden(S.a2, 'GET', '/image/' + S.aImg);
  assert.ok(!(await feedOf(S.a2, S.A)).some(x => x.authorId === S.a1.id));
  await ok(S.admin, 'POST', '/admin/freeze', { person: S.a1.id, action: 'unfreeze' });
  assert.equal((await call(S.a2, 'GET', '/image/' + S.aImg)).status, 200);
});

test('מנהל לא יוצא אם הוא היחיד', async () => {
  await fails(409, 'last_manager', S.bM, 'POST', '/community/leave', { c: S.B });
  await fails(409, 'last_manager', S.admin, 'POST', '/community/role', { c: S.B, person: S.bM.id, role: 'member' });
});

/* ---------- ניהול: מקרי קצה ---------- */
test('מנהל לא מקפיא מי שמנהל קהילה אחרת', async () => {
  const m = await signUp('גדי מנהל', await invite(S.aM, S.A));
  const c = (await ok(S.admin, 'POST', '/community', { name: 'כיתת גימל', type: 'class' })).community.id;
  await ok(m, 'POST', '/invite/redeem', { code: await invite(S.admin, c) });
  await ok(S.admin, 'POST', '/community/role', { c, person: m.id, role: 'manager' });
  await fails(403, 'admin_only', S.aM, 'POST', '/admin/freeze', { person: m.id, action: 'freeze' });
  assert.equal(row('SELECT status s FROM people WHERE id=?', m.id).s, 'active');
  await ok(S.admin, 'POST', '/admin/freeze', { person: m.id, action: 'freeze' });
});

test('דיווח על הנאמן: מגיע למנהל, ובלי אף בודק המדווח יודע ומופנה החוצה', async () => {
  const c = (await ok(S.admin, 'POST', '/community', { name: 'בית כנסת', type: 'synagogue' })).community.id;
  const m = await signUp('דן חבר', await invite(S.admin, c));
  const alone = await ok(m, 'POST', '/report', { type: 'person', id: S.admin.id, c, reason: 'hurt' });
  assert.equal(alone.noReviewer, true, 'הנאמן הוא המנהל היחיד ואין נאמן אחר');
  assert.equal(row(`SELECT COUNT(*) n FROM audit_log WHERE action='report_no_reviewer'`).n, 1);

  // נאמן שני רואה וסוגר, גם כשהנאמן הראשון אינו מנהל שם
  env.ADMIN_EMAILS = 'admin@example.test,second@example.test';
  const second = await signUp('נאמן שני', undefined, 'second@example.test');
  const rep = (await ok(second, 'GET', '/admin/reports')).reports.find(r => r.target === S.admin.id && r.c === c);
  assert.ok(rep);
  await ok(second, 'POST', '/queue/decide', { type: 'report', id: rep.id, action: 'keep' });
  env.ADMIN_EMAILS = 'admin@example.test';

  // מנהל קהילה אחר – הדיווח אצלו בתור
  const mgr = await signUp('זיו מנהל', await invite(S.admin, c));
  await ok(S.admin, 'POST', '/community/role', { c, person: mgr.id, role: 'manager' });
  const got = await ok(m, 'POST', '/report', { type: 'person', id: S.admin.id, c, reason: 'privacy' });
  assert.equal(got.noReviewer, undefined);
});

test('קהילה בלי מנהל פעיל: דיווח על חבר מגיע לנאמן', async () => {
  const c = (await ok(S.admin, 'POST', '/community', { name: 'קהילה ריקה', type: 'other' })).community.id;
  const x = await signUp('חן חבר', await invite(S.admin, c));
  const y = await signUp('טל חבר', await invite(S.admin, c));
  env.DB.raw.prepare(`DELETE FROM memberships WHERE community_id=? AND person_id=?`).run(c, S.admin.id);
  await ok(x, 'POST', '/report', { type: 'person', id: y.id, c, reason: 'hurt' });
  const rep = (await ok(S.admin, 'GET', '/admin/reports')).reports.find(r => r.target === y.id);
  assert.ok(rep);
  await ok(S.admin, 'POST', '/queue/decide', { type: 'report', id: rep.id, action: 'keep' });
});

test('מחיקת חשבון של מנהל יחיד: קודם ממנים, וקהילה ריקה נסגרת', async () => {
  const boss = await signUp('הלל מנהל', await invite(S.aM, S.A));
  const c = (await ok(S.admin, 'POST', '/community', { name: 'משפחת הא', type: 'family' })).community.id;
  await ok(boss, 'POST', '/invite/redeem', { code: await invite(S.admin, c) });
  await ok(S.admin, 'POST', '/community/role', { c, person: boss.id, role: 'manager' });
  await ok(S.admin, 'POST', '/community/leave', { c });
  const m = await signUp('ורד חברה', await invite(boss, c));
  const p = (await newPost(boss, c, 'שלום לכולם')).id;
  await fails(409, 'last_manager', boss, 'DELETE', '/me', { confirm: 'מחיקה' });
  assert.equal(row('SELECT text t FROM posts WHERE id=?', p).t, 'שלום לכולם', 'שום דבר לא נמחק');
  await ok(m, 'POST', '/community/leave', { c });
  await ok(boss, 'DELETE', '/me', { confirm: 'מחיקה' });
  assert.equal(row('SELECT status s FROM communities WHERE id=?', c).s, 'closed');
});

test('מסך הנאמן: רק לנאמן, קהילה בלי מנהל למעלה, מינוי ושחרור בלי חברות', async () => {
  const c = (await ok(S.admin, 'POST', '/community', { name: 'ועד השכונה', type: 'other' })).community.id;
  const x = await signUp('ישי חבר', await invite(S.admin, c));
  await ok(x, 'POST', '/post', { c, text: 'תוכן פרטי של הקהילה' });
  env.DB.raw.prepare(`DELETE FROM memberships WHERE community_id=? AND person_id=?`).run(c, S.admin.id);
  for (const who of [S.aM, x]) {
    await hidden(who, 'GET', '/admin/overview');
    await hidden(who, 'GET', '/admin/members?c=' + c);
  }
  const o = await ok(S.admin, 'GET', '/admin/overview');
  assert.deepEqual(o.communities.find(k => k.id === c).managers, []);
  assert.equal(o.communities[0].managers.length, 0);
  assert.ok(!JSON.stringify(o).includes('תוכן פרטי') && !JSON.stringify(o).includes('@'));
  await ok(S.admin, 'POST', '/admin/freeze', { person: x.id, action: 'freeze' });
  assert.ok((await ok(S.admin, 'GET', '/admin/overview')).frozen.some(f => f.id === x.id && f.communities === 'ועד השכונה'));
  await ok(S.admin, 'POST', '/admin/freeze', { person: x.id, action: 'unfreeze' });
  assert.deepEqual((await ok(S.admin, 'GET', '/admin/members?c=' + c)).members.map(m => m.id), [x.id]);
  await ok(S.admin, 'POST', '/community/role', { c, person: x.id, role: 'manager' });
  await hidden(S.admin, 'GET', '/feed?c=' + c);
});

test('כפתור ההקפאה: רק ליד מי שבאמת אפשר להקפיא', async () => {
  const m = await signUp('כרמל מנהל', await invite(S.aM, S.A));
  const c = (await ok(S.admin, 'POST', '/community', { name: 'מניין', type: 'synagogue' })).community.id;
  await ok(m, 'POST', '/invite/redeem', { code: await invite(S.admin, c) });
  await ok(S.admin, 'POST', '/community/role', { c, person: m.id, role: 'manager' });
  const list = (await ok(S.aM, 'GET', '/community/members?c=' + S.A)).members;
  assert.equal(list.find(x => x.id === m.id).canFreeze, false);
  assert.equal(list.find(x => x.id === S.a2.id).canFreeze, true);
  assert.equal(list.find(x => x.id === S.aM.id).canFreeze, false);
  assert.equal((await ok(S.a2, 'GET', '/community/members?c=' + S.A)).members[0].canFreeze, undefined);
});

/* ---------- המידע שלי ---------- */
test('ייצוא: רק המידע שלי', async () => {
  const r = await call(S.a2, 'GET', '/me/export');
  assert.equal(r.status, 200);
  const s = JSON.stringify(r.body);
  assert.ok(!s.includes(S.bPost) && !s.includes('google_sub') && !s.includes('b1@'));
});

test('מחיקת חשבון: התוכן והקבצים נמחקים, הכרטיס מת', async () => {
  await fails(400, 'confirm', S.b1, 'DELETE', '/me', {});
  const keys = env.DB.raw.prepare('SELECT r2_key k FROM images WHERE uploader_id=?').all(S.b1.id).map(x => x.k);
  await ok(S.b1, 'DELETE', '/me', { confirm: 'מחיקה' });
  for (const k of keys) assert.ok(!env.FILES.files.has(k));
  const p = row('SELECT * FROM people WHERE id=?', S.b1.id);
  assert.deepEqual([p.status, p.email, p.google_sub], ['deleted', null, null]);
  assert.equal(row('SELECT text t FROM posts WHERE id=?', S.bPost).t, '');
  await fails(401, 'login', S.b1, 'GET', '/me');
});

/* ---------- שונות ---------- */
test('קיר: 20 בעמוד, בלי כפילויות', async () => {
  const insert = env.DB.raw.prepare(`INSERT INTO posts (id,community_id,author_id,text,status,created_at) VALUES (?,?,?,?,'visible',?)`);
  for (let i = 0; i < 25; i++) insert.run('page' + String(i).padStart(12, '0'), S.B, S.b2.id, 'פוסט ' + i, 1700000000000 + (i >> 1));
  const one = await ok(S.b2, 'GET', '/feed?c=' + S.B);
  const two = await ok(S.b2, 'GET', `/feed?c=${S.B}&before=${one.next}`);
  assert.equal(one.posts.length, 20);
  assert.equal(two.next, null);
  assert.equal(new Set([...one.posts, ...two.posts].map(p => p.id)).size, one.posts.length + two.posts.length);
  assert.equal(one.posts.length + two.posts.length, 25);
});

test('מגבלת קצב', async () => {
  const who = { ip: '10.7.0.1' };
  for (let i = 0; i < 20; i++) await call(who, 'POST', '/auth', {});
  await fails(429, 'slow_down', who, 'POST', '/auth', {});
});

test('ניקוי יומי: פעם אחת ביום', async () => {
  const day = 864e5, now = Date.now() + 30 * day;
  assert.notEqual(await dailyCleanup(env, now), null);
  assert.equal(await dailyCleanup(env, now + 1000), null);
  assert.notEqual(await dailyCleanup(env, now + day), null);
});

test('יומן הפעולות: רק מוסיפים', async () => {
  assert.throws(() => env.DB.raw.exec('UPDATE audit_log SET action=1'), /append only/);
  assert.throws(() => env.DB.raw.exec('DELETE FROM audit_log'), /append only/);
});

test('בודק התוכן: תקלה או תשובה לא ברורה = ספק', async () => {
  const bytes = tinyJpeg();
  const run = (name, engines, meta) => moderateImage({ MODERATOR_ENGINE: name }, bytes, meta, engines);
  assert.equal((await run('human', undefined)).verdict, 'doubt');
  assert.equal((await run('none', {})).verdict, 'doubt');
  assert.equal((await run('constructor', {})).verdict, 'doubt');
  assert.equal((await run('x', { x: async () => { throw new Error('x'); } })).verdict, 'doubt');
  assert.equal((await run('x', { x: async () => ({ verdict: 'fine' }) })).verdict, 'doubt');
  assert.equal((await run('x', { x: () => new Promise(() => {}) }, { timeoutMs: 10 })).verdict, 'doubt');
  assert.equal(moderateText('מזל טוב לחתן ולכלה').verdict, 'ok');
  assert.equal(moderateText('https://evil.example.com').verdict, 'doubt');
  assert.equal(validName('ישראל ישראלי'), 'ישראל ישראלי');
  assert.equal(validName('user 123'), '');
});

let failed = 0;
for (const t of tests) {
  try { await t.fn(); console.log('✔ ' + t.name); }
  catch (e) { failed++; console.log('✖ ' + t.name + '\n    ' + String(e.message).split('\n').slice(0, 6).join('\n    ')); }
}
console.log(`\n${tests.length - failed}/${tests.length} עברו`);
process.exit(failed ? 1 : 0);
