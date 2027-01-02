// בדיקה מקומית בלי Cloudflare: node tools/shiduchim-worker/test.mjs  (D1 מדומה מעל node:sqlite)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from './shiduchim.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    let args = [];
    const q = {
      bind(...a) { args = a; return q; },
      async first() { return db.prepare(sql).get(...args) || null; },
      async all() { return { results: db.prepare(sql).all(...args) }; },
      async run() { db.prepare(sql).run(...args); return {}; },
    };
    return q;
  },
};
const env = { DB, SALT: 'test', ADMIN: 'test-admin-secret-123' };
async function call(path, data, ip = '1.1.1.1', origin = 'https://hakelim.com', extra = {}) {
  const init = { method: data ? 'POST' : 'GET', headers: { 'CF-Connecting-IP': ip, Origin: origin, ...extra } };
  if (data) init.body = JSON.stringify(data);
  const r = await worker.fetch(new Request('https://x' + path, init), env);
  return [r.status, await r.json()];
}
const base = { email: 'a@example.com', gender: 'm', age: 27, area: 'מרכז', agree: true };

assert.equal((await call('/count'))[1].n, 0);
for (const [k, v] of [['age', 17], ['email', 'x'], ['gender', 'z'], ['area', 'אחר'], ['agree', 'yes']]) {
  assert.deepEqual(await call('/join', { ...base, [k]: v }), [400, { error: k }]);
}
const [s, a] = await call('/join', base);
assert.equal(s, 200); assert.ok(a.code && a.token); assert.ok(a.token.length <= 20);
const again = (await call('/join', base))[1];
assert.equal(again.exists, true); assert.equal(again.token, undefined);
for (const i of [1, 2]) await call('/join', { ...base, email: `f${i}@example.com`, gender: 'f', ref: a.code });
await call('/join', { ...base, email: 'f3@example.com', ref: 'nope' });
let me = (await call('/me', { t: a.token }))[1];
assert.equal(me.referrals, 2); assert.equal(me.status, 'free');
me = (await call('/status', { t: a.token, status: 'taken' }))[1];
assert.equal(me.status, 'taken');
assert.equal((await call('/me', { t: 'wrong-token-123' }))[0], 404);
assert.equal((await call('/leave', { t: a.token }))[1].ok, true);
assert.equal((await call('/me', { t: a.token }))[0], 404);
assert.equal((await call('/count'))[1].n, 3);
assert.equal((await call('/join', base, '1.1.1.1', 'https://evil.example'))[0], 403);
// שמירת שבת: רשות, ערך לא מוכר נשמר ריק, ואי-מילוי לא חוסם
assert.equal((await call('/join', { ...base, email: 'sh1@example.com', shabbat: 'masorti' }, '7.7.7.7'))[0], 200);
assert.equal((await call('/join', { ...base, email: 'sh2@example.com', shabbat: 'zzz' }, '7.7.7.7'))[0], 200);
assert.equal(db.prepare("SELECT shabbat FROM waitlist WHERE email='sh1@example.com'").get().shabbat, 'masorti');
assert.equal(db.prepare("SELECT shabbat FROM waitlist WHERE email='sh2@example.com'").get().shabbat, '');
db.exec("DELETE FROM waitlist WHERE email LIKE 'sh%@example.com'");
for (let i = 0; i < 10; i++) await call('/join', { ...base, email: `l${i}@example.com` }, '2.2.2.2');
assert.equal((await call('/join', { ...base, email: 'l11@example.com' }, '2.2.2.2'))[0], 429);
const hak = { name: 'פלוני בן פלונית', kind: 'zivug', span: 'day', date: '2026-12-10', contact: 'c@example.com' };
assert.equal((await call('/hakdasha', hak))[1].ok, true);
assert.equal((await call('/hakdasha', { ...hak, date: '10/12' }))[0], 400);
// מדידה: אירועים, מקור, /stats מוגן
assert.equal((await call('/ev', { t: 'bad' }))[0], 400);
assert.equal((await call('/ev', { t: 'card_built', src: 'Meta|Test!' }, '3.3.3.3'))[1].ok, true);
await call('/ev', { t: 'meet_first' }, '3.3.3.3');
const j2 = (await call('/join', { ...base, email: 'src@example.com', gender: 'f', src: 'test' }, '4.4.4.4'))[1];
await call('/join', { ...base, email: 'src2@example.com', src: 'test', ref: j2.code }, '5.5.5.5');
assert.equal((await call('/stats'))[0], 401);
assert.equal((await call('/stats', null, '1.1.1.1', 'https://hakelim.com', { 'X-Admin': 'wrong-secret-xxxx' }))[0], 401);
const st = (await call('/stats', null, '1.1.1.1', 'https://hakelim.com', { 'X-Admin': 'test-admin-secret-123' }))[1];
assert.equal(st.ok, true); assert.equal(st.totals.card_built.all, 1); assert.ok(st.totals.join.all >= 2);
assert.ok(st.totals.invite_join.all >= 1); assert.equal(st.totals.meet_first.today, 1);
assert.ok(st.bySrc.some((r) => r.src === 'test' && r.type === 'join' && r.n === 2));
assert.ok(st.bySrc.some((r) => r.src === 'meta|test' && r.type === 'card_built'));
assert.ok(!JSON.stringify(st).includes('@'));
for (let i = 0; i < 65; i++) await call('/ev', { t: 'share_click' }, '6.6.6.6');
assert.ok((await call('/stats', null, '1.1.1.1', 'https://hakelim.com', { 'X-Admin': 'test-admin-secret-123' }))[1].totals.share_click.all <= 60);
// מינוף: שבוע מול שבוע קודם
await call('/ev', { t: 'shutaf_click' }, '8.8.8.8');
await call('/ev', { t: 'chupa_click' }, '8.8.8.8');
db.prepare("INSERT INTO events (type, src, day, ip) VALUES ('shutaf_click','',?, '')").run(new Date(Date.now() - 9 * 86400000).toISOString().slice(0, 10));
const mi = (await call('/stats', null, '1.1.1.1', 'https://hakelim.com', { 'X-Admin': 'test-admin-secret-123' }))[1].minuf;
assert.deepEqual(mi.shutaf_click, { week: 1, prev: 1, all: 2 });
assert.equal(mi.chupa_click.week, 1);
// /netunim ציבורי: רק מספרים, תאים קטנים מוסתרים, ובלי אפשרות לחשב תא מוסתר יחיד מהסך
db.exec('DELETE FROM waitlist');
const add = (i, g, age, area, sh) => db.prepare('INSERT INTO waitlist (email,gender,age,area,code,token,created,ip,shabbat) VALUES (?,?,?,?,?,?,?,?,?)')
  .run(`n${i}@example.com`, g, age, area, 'c' + i, 'token-secret-' + i, '2026-12-07', 'iphash', sh);
for (let i = 0; i < 12; i++) add(i, 'm', 27, 'מרכז', 'shomer');
for (let i = 12; i < 19; i++) add(i, 'f', 33, 'ירושלים והסביבה', 'masorti');
add(19, 'f', 45, 'דרום', '');
const [ns, nj] = await call('/netunim');
assert.equal(ns, 200); assert.equal(nj.total, 20);
assert.deepEqual(nj.gender, { m: 12, f: 8 });
assert.equal(nj.area['דרום'], '<5'); assert.equal(nj.area['צפון'], '<5'); assert.equal(nj.area['מרכז'], 12);
assert.equal(nj.age['18-24'], '<5'); assert.equal(nj.age['40+'], '<5');
const raw = JSON.stringify(nj);
for (const bad of ['@', 'token-secret', 'iphash', 'example', '"c1"']) assert.ok(!raw.includes(bad), bad);
db.exec('DELETE FROM waitlist');
for (let i = 0; i < 9; i++) add(i, 'm', 27, 'מרכז', '');
for (let i = 9; i < 11; i++) add(i, 'f', 27, 'מרכז', '');
const g2 = (await call('/netunim'))[1].gender;
assert.deepEqual(g2, { m: '<5', f: '<5' });
// הדף האישי, מתנה על 3, claim פעם אחת, התארסתי
db.exec('DELETE FROM waitlist; DELETE FROM mailq');
const posted = [];
globalThis.fetch = async (u, o) => { posted.push([String(u), o.body.get('מקור'), o.body.get('nonce')]); return new Response('ok'); };
const boss = (await call('/join', { ...base, email: 'boss@example.com' }, '11.0.0.1'))[1];
assert.deepEqual(await call('/sheli', { c: boss.code }), [200, { ok: true, joined: 0, first: false }]);
assert.equal((await call('/sheli', { c: 'nope123' }))[0], 404);
assert.equal((await call('/sheli', {}))[0], 404);
for (const i of [1, 2]) await call('/join', { ...base, email: `r${i}@example.com`, ref: boss.code }, `11.0.1.${i}`);
assert.equal(posted.length, 0);
const r3 = (await call('/join', { ...base, email: 'r3@example.com', ref: boss.code }, '11.0.1.3'))[1];
assert.equal(posted.length, 1); assert.equal(posted[0][1], 'קשר לחיים: דואר'); assert.ok(posted[0][2].length >= 16);
const mine3 = (await call('/sheli', { c: boss.code }))[1];
assert.deepEqual(mine3, { ok: true, joined: 3, first: true });
const cl = (await call('/claim', { nonce: posted[0][2] }, '9.9.9.9', ''))[1];
assert.deepEqual(cl, { ok: true, email: 'boss@example.com', code: boss.code, token: boss.token, kind: 'gift', n: 3, total: 4 });
assert.equal((await call('/claim', { nonce: posted[0][2] }))[0], 404);
assert.equal((await call('/claim', { nonce: 'x'.repeat(32) }))[0], 404);
// מי שיצא וחזר לא מקבל את אותה מתנה פעמיים
await call('/leave', { t: r3.token });
await call('/join', { ...base, email: 'r4@example.com', ref: boss.code }, '11.0.1.4');
assert.equal(posted.length, 1);
// כשל בצינור המיילים לא מפיל הרשמה
globalThis.fetch = async () => { throw new Error('down'); };
for (const i of [5, 6, 7]) assert.equal((await call('/join', { ...base, email: `r${i}@example.com`, ref: boss.code }, `11.0.1.${i}`))[0], 200);
assert.equal((await call('/status', { t: boss.token, status: 'engaged' }))[1].status, 'taken');
assert.ok(db.prepare("SELECT engaged FROM waitlist WHERE email='boss@example.com'").get().engaged);
assert.equal((await call('/status', { t: boss.token, status: 'free' }))[1].status, 'free');
assert.equal(db.prepare("SELECT engaged FROM waitlist WHERE email='boss@example.com'").get().engaged, '');
await call('/leave', { t: boss.token });
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mailq').get().n, 0);
// ---------- המאגר, שלב א: כרטיס, תמונה, הסכמות, מנהל, כניסה ----------
db.exec('DELETE FROM waitlist; DELETE FROM mailq; DELETE FROM usage; DELETE FROM consents');
const ADM = { 'X-Admin': 'test-admin-secret-123' };
const u = (await call('/join', { ...base, email: 'card@example.com' }, '20.0.0.1'))[1];
const card = { gender: 'm', name: 'בדיקה', age: '27', area: 'מרכז', status: 'רווק', about: 'שורה\nשנייה <b>', contact: 'דרך אמא' };
const save = { t: u.token, card, publish: true, declare: true, photoOk: true, photoMode: 'all' };
for (const k of ['publish', 'declare', 'photoOk']) assert.deepEqual(await call('/card/save', { ...save, [k]: false }), [400, { error: 'consent' }]);
assert.deepEqual(await call('/card/save', { ...save, card: { ...card, age: 17 } }), [400, { error: 'age' }]);
assert.deepEqual(await call('/card/save', { ...save, card: { ...card, gender: 'f' } }), [400, { error: 'gender' }]);
assert.equal((await call('/card/save', { ...save, t: 'wrong-token-123' }))[0], 404);
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(500, 7)]).toString('base64');
assert.deepEqual(await call('/card/photo', { t: u.token, jpg }), [400, { error: 'consent' }]); // תמונה לפני הסכמה
assert.equal((await call('/card/save', save))[1].state, 'pending');
assert.deepEqual(await call('/card/photo', { t: u.token, jpg: Buffer.from('PNG-not-jpeg'.repeat(20)).toString('base64') }), [400, { error: 'photo' }]);
assert.deepEqual(await call('/card/photo', { t: u.token, jpg: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(310000)]).toString('base64') }), [400, { error: 'big' }]);
assert.equal((await call('/card/photo', { t: u.token, jpg }))[1].ok, true);
const got = (await call('/card/mine', { t: u.token }))[1];
assert.equal(got.state, 'pending'); assert.equal(got.card.about, 'שורה\nשנייה  b'); assert.equal(got.photo, 'data:image/jpeg;base64,' + jpg);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM consents').get().n, 3);
assert.ok(!JSON.stringify(db.prepare('SELECT * FROM consents').all()).includes('@'));
// כרטיס ממתין לא חוזר באף נקודת קצה ציבורית, ו-/stats לא מכיל כרטיסים
for (const p of ['/count', '/netunim']) assert.ok(!JSON.stringify((await call(p))[1]).includes('בדיקה'), p);
assert.ok(!JSON.stringify((await call('/sheli', { c: u.code }))[1]).includes('בדיקה'));
const st2 = JSON.stringify((await call('/stats', null, '1.1.1.1', 'https://hakelim.com', ADM))[1]);
assert.ok(!st2.includes('בדיקה') && !st2.includes('דרך אמא') && !st2.includes('data:image'));
// מנהל
assert.equal((await call('/admin/queue'))[0], 401);
assert.equal((await call('/admin/review', { who: 1, action: 'approve' }))[0], 401);
const q = (await call('/admin/queue', null, '1.1.1.1', 'null', ADM))[1];
assert.equal(q.cards.length, 1); assert.equal(q.cards[0].email, 'card@example.com'); assert.ok(q.cards[0].photo);
const rv = { who: q.cards[0].who, submitted: q.cards[0].submitted };
assert.equal((await call('/admin/review', { ...rv, action: 'reject' }, '1.1.1.1', 'null', ADM))[0], 400);
assert.equal((await call('/admin/review', { ...rv, submitted: '2000', action: 'approve' }, '1.1.1.1', 'null', ADM))[0], 409);
assert.equal((await call('/admin/review', { ...rv, action: 'reject', note: 'תמונה לא ברורה' }, '1.1.1.1', 'null', ADM))[1].state, 'rejected');
assert.equal((await call('/card/mine', { t: u.token }))[1].note, 'תמונה לא ברורה');
assert.equal((await call('/card/save', save))[1].ok, true);
const q2 = (await call('/admin/queue', null, '1.1.1.1', 'null', ADM))[1].cards[0];
assert.equal((await call('/admin/review', { who: q2.who, submitted: q2.submitted, action: 'approve' }, '1.1.1.1', 'null', ADM))[1].state, 'approved');
assert.equal((await call('/card/mode', { t: u.token, photoMode: 'mutual' }))[1].photoMode, 'mutual');
assert.equal((await call('/card/mine', { t: u.token }))[1].state, 'approved');
assert.equal((await call('/card/mode', { t: u.token, photoMode: 'none' }))[1].ok, true);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM photos').get().n, 0);
assert.equal((await call('/card/mode', { t: u.token, photoMode: 'all' }))[0], 400);
assert.equal((await call('/card/save', save))[1].ok, true);   // שמירה שלישית היום
assert.equal((await call('/card/save', save))[0], 429);       // רביעית נחסמת
assert.equal((await call('/card/photo', { t: u.token, jpg }))[1].ok, true);
// כניסה: אותה תשובה לרשום ולא רשום, הקישור הישן מוחלף רק בשליחה
const mails = [];
globalThis.fetch = async (_u, o) => { mails.push(o.body.get('nonce')); return new Response('ok'); };
assert.deepEqual(await call('/login', { email: 'nobody@example.com' }, '30.0.0.1'), [200, { ok: true }]);
assert.equal(mails.length, 0);
for (let i = 0; i < 5; i++) assert.deepEqual(await call('/login', { email: 'CARD@example.com' }, '30.0.0.2'), [200, { ok: true }]);
assert.equal(mails.length, 3);
assert.equal((await call('/me', { t: u.token }))[0], 200);
const li = (await call('/claim', { nonce: mails[2] }, '9.9.9.9', ''))[1];
assert.equal(li.kind, 'login'); assert.notEqual(li.token, u.token);
assert.match(li.otp, /^\d{6}$/);
const bad = li.otp === '000000' ? '111111' : '000000';
assert.equal((await call('/login/code', { email: li.email, otp: bad }, '31.0.0.1'))[1].error, 'code');
assert.equal((await call('/login/code', { email: 'nobody@example.com', otp: li.otp }, '31.0.0.1'))[1].error, 'code');
assert.deepEqual(await call('/login/code', { email: li.email.toUpperCase(), otp: li.otp }, '31.0.0.1'), [200, { ok: true, token: li.token }]);
assert.equal((await call('/login/code', { email: li.email, otp: li.otp }, '31.0.0.1'))[1].error, 'code');
assert.equal((await call('/me', { t: u.token }))[0], 404);
assert.equal((await call('/card/mine', { t: li.token }))[1].state, 'pending');
db.prepare("UPDATE mailq SET created = '2000-01-01T00:00:00Z' WHERE nonce = ?").run(mails[1]);
assert.equal((await call('/claim', { nonce: mails[1] }, '9.9.9.9', ''))[0], 404);
for (let i = 0; i < 12; i++) await call('/login', { email: 'x@example.com' }, '30.0.0.3');
assert.equal((await call('/login', { email: 'x@example.com' }, '30.0.0.3'))[0], 429);
// /leave מוחק כרטיס ותמונה; תיעוד ההסכמה המגובב נשאר
await call('/leave', { t: li.token });
for (const tbl of ['cards', 'photos', 'waitlist']) assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${tbl}`).get().n, 0, tbl);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mailq WHERE who != 0').get().n, 0);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM usage WHERE who != 0').get().n, 0);
assert.ok(db.prepare('SELECT COUNT(*) AS n FROM consents').get().n > 0);
// ---------- שלב ב, יסודות: גרסה מאושרת, התראה, מיילי אישור/תיקון, אימות מייל, כניסה אחרונה, הסתרה ----------
db.exec('DELETE FROM waitlist; DELETE FROM mailq; DELETE FROM usage; DELETE FROM cards; DELETE FROM photos');
const sent = [];
globalThis.fetch = async (_u, o) => { sent.push(o.body.get('nonce')); return new Response('ok'); };
const kindOf = (n) => db.prepare('SELECT kind FROM mailq WHERE nonce = ?').get(n).kind;
const row = (sql) => db.prepare(sql).get();
const adm = async (path, data) => call(path, data, '1.1.1.1', 'null', ADM);
const queued = async () => (await adm('/admin/queue'))[1].cards[0];
const claimIt = async (n) => (await call('/claim', { nonce: n }, '9.9.9.9', ''))[1];
const v = (await call('/join', { ...base, email: 'live@example.com' }, '40.0.0.1'))[1];
assert.equal(row('SELECT mail_ok, seen FROM waitlist').mail_ok, 0);
const form = { t: v.token, card: { ...card, about: 'גרסה ראשונה' }, publish: true, declare: true, photoOk: true, photoMode: 'all' };
await call('/card/save', form);
await call('/card/photo', { t: v.token, jpg });
assert.equal(row('SELECT seen FROM waitlist').seen, new Date().toISOString().slice(0, 10));
// התראה אחת לשעה, בלי כתובת ובלי פרטים
assert.deepEqual(sent.map(kindOf), ['admin']);
assert.deepEqual(await claimIt(sent[0]), { ok: true, kind: 'admin', n: 1 });
// אישור: live נשמר, ממוזערת, ומייל שהוא קישור כניסה מאמת
const thumb = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 3)]).toString('base64');
let it = await queued();
assert.equal(it.edit, false); assert.equal(it.phone, false);
assert.equal((await adm('/admin/review', { ...it, action: 'approve', thumb: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(21000)]).toString('base64') }))[0], 400);
assert.equal((await adm('/admin/review', { who: it.who, submitted: it.submitted, action: 'approve', thumb }))[1].state, 'approved');
assert.ok(row('SELECT live FROM cards').live.includes('גרסה ראשונה'));
assert.equal(Buffer.from(row('SELECT live FROM photos').live).toString('base64'), jpg);
assert.equal(Buffer.from(row('SELECT thumb FROM photos').thumb).toString('base64'), thumb);
assert.equal(kindOf(sent[1]), 'approved');
const ap = await claimIt(sent[1]);
assert.notEqual(ap.token, v.token); assert.equal(ap.email, 'live@example.com');
assert.equal(row('SELECT mail_ok FROM waitlist').mail_ok, 1);
assert.equal((await call('/me', { t: v.token }))[0], 404);
// עריכה: ממתינה לאישור, והגרסה המאושרת והתמונה שלה נשארות
const jpg2 = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(500, 9)]).toString('base64');
await call('/card/save', { ...form, t: ap.token, card: { ...card, about: 'גרסה שנייה 050-123-4567' } });
await call('/card/photo', { t: ap.token, jpg: jpg2 });
assert.equal(row('SELECT state FROM cards').state, 'pending');
assert.ok(row('SELECT live FROM cards').live.includes('גרסה ראשונה'));
assert.equal(Buffer.from(row('SELECT live FROM photos').live).toString('base64'), jpg);
it = await queued();
assert.equal(it.edit, true); assert.equal(it.phone, true); assert.equal(it.photo, 'data:image/jpeg;base64,' + jpg2);
let all = (await adm('/admin/all'))[1];
assert.ok(all.cards[0].shown); assert.equal(all.cards[0].card.about, 'גרסה ראשונה'); assert.equal(all.more, false);
// דחיית עריכה: הקודמת נשארת; מי שכבר אומת לא מנותק
assert.equal((await adm('/admin/review', { who: it.who, submitted: it.submitted, action: 'reject', note: 'להוריד טלפון' }))[1].state, 'rejected');
assert.ok(row('SELECT live FROM cards').live.includes('גרסה ראשונה'));
const fixMail = sent[sent.length - 1];
assert.equal(kindOf(fixMail), 'fix');
assert.equal((await claimIt(fixMail)).token, ap.token);
// הסתרה: מיידית, עריכה ואישור ישן לא מחזירים; החזרה שולחת לתור
assert.equal((await call('/admin/hide', { who: it.who, action: 'hide' }))[0], 401);
assert.equal((await call('/admin/all'))[0], 401);
assert.equal((await adm('/admin/hide', { who: it.who, action: 'hide' }))[1].state, 'hidden');
await call('/card/save', { ...form, t: ap.token, card: { ...card, about: 'גרסה שלישית' } });
assert.equal(row('SELECT state FROM cards').state, 'hidden');
const stale = row('SELECT submitted FROM cards').submitted;
assert.equal((await adm('/admin/review', { who: it.who, submitted: stale, action: 'approve' }))[0], 409);
assert.equal((await adm('/admin/all'))[1].cards[0].shown, false);
assert.equal((await adm('/admin/hide', { who: it.who, action: 'unhide' }))[1].state, 'pending');
// "בלי תמונה" מוחק מיד גם את התמונה המאושרת
await call('/card/mode', { t: ap.token, photoMode: 'none' });
assert.equal(row('SELECT COUNT(*) AS n FROM photos').n, 0);
// כשל בצינור המיילים לא מפיל שמירה או אישור
globalThis.fetch = async () => { throw new Error('down'); };
db.exec('DELETE FROM usage');
assert.equal((await call('/card/save', { ...form, t: ap.token }))[0], 200);
it = await queued();
assert.equal((await adm('/admin/review', { who: it.who, submitted: it.submitted, action: 'approve' }))[0], 200);
// ---------- שלב ב: דפדוף, הצעה לשיחה, דיווח וחסימה ----------
const wipe = () => db.exec('DELETE FROM waitlist; DELETE FROM mailq; DELETE FROM usage; DELETE FROM cards; DELETE FROM photos; DELETE FROM proposals; DELETE FROM reports; DELETE FROM blocks');
wipe();
const out = [];
globalThis.fetch = async (_u, o) => { out.push(o.body.get('nonce')); return new Response('ok'); };
const today = new Date().toISOString().slice(0, 10);
const jpegOf = (fill) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(300, fill)]).toString('base64');
let serial = 0;
// נרשם עם כרטיס. approve: אישור מנהל. verify: מימוש מייל האישור (מאמת ומחליף קישור)
async function member(gender, { approve = true, verify = true, mode = 'all', withCard = true } = {}) {
  const i = ++serial;
  const j = (await call('/join', { ...base, gender, email: `b${i}@example.com` }, `50.0.${i}.1`))[1];
  const m = { i, t: j.token, id: db.prepare('SELECT id FROM waitlist WHERE code = ?').get(j.code).id, contact: `CONTACT-${i}-ZZ`, name: `שם${i}`, jpg: jpegOf(i % 250) };
  m.form = { card: { gender, name: m.name, age: 27, area: 'מרכז', status: gender === 'm' ? 'רווק' : 'רווקה', about: 'מאושר ' + i, contact: m.contact }, publish: true, declare: true, photoOk: true, photoMode: mode };
  if (!withCard) return m;
  await call('/card/save', { ...m.form, t: m.t });
  if (mode !== 'none') await call('/card/photo', { t: m.t, jpg: m.jpg });
  if (!approve) return m;
  const submitted = db.prepare('SELECT submitted FROM cards WHERE who = ?').get(m.id).submitted;
  assert.equal((await adm('/admin/review', { who: m.id, submitted, action: 'approve' }))[0], 200);
  if (verify) {
    const nonce = db.prepare("SELECT nonce FROM mailq WHERE who = ? AND kind = 'approved'").get(m.id).nonce;
    const token = (await claimIt(nonce)).token;
    assert.notEqual(token, m.t);
    m.t = token;
  }
  return m;
}
const as = (m, path, data = {}) => call(path, { t: m.t, ...data }, '60.0.0.1');
const photoOf = async (m, who, size) => {
  const r = await worker.fetch(new Request('https://x/photo', { method: 'POST', headers: { Origin: 'https://hakelim.com' }, body: JSON.stringify({ t: m.t, id: who.id, size }) }), env);
  const bytes = Buffer.from(await r.arrayBuffer());
  return { status: r.status, type: r.headers.get('Content-Type'), cache: r.headers.get('Cache-Control'), b64: bytes.toString('base64'), text: bytes.toString('utf8') };
};
const seenBy = async (m) => (await as(m, '/browse'))[1].cards.map((c) => c.id).sort((x, y) => x - y);
const relOf = async (m, who) => (await as(m, '/mine'))[1].items.find((x) => x.who === who.id);
const stateOf = (m) => db.prepare('SELECT state FROM cards WHERE who = ?').get(m.id).state;
const count = (sql, ...b) => db.prepare(sql).get(...b).n;
const fresh = () => db.exec('DELETE FROM proposals; DELETE FROM reports; DELETE FROM blocks; DELETE FROM usage');

const him = await member('m'), him2 = await member('m');
const her = await member('f'), her2 = await member('f', { mode: 'mutual' });
const raw1 = await member('f', { verify: false }), none = await member('m', { withCard: false }), waiting = await member('m', { approve: false });

// OPEN לא מוגדר או '0': ריק, וכל פעולה נדחית
for (const value of [undefined, '0']) {
  env.OPEN = value;
  let [code, j] = await as(him, '/browse');
  assert.equal(code, 200); assert.equal(j.state, 'closed'); assert.deepEqual(j.cards, []); assert.equal(j.total, undefined);
  [code, j] = await as(him, '/mine');
  assert.deepEqual(j.items, []);
  for (const p of ['/photo', '/propose', '/answer', '/close', '/report', '/block']) {
    assert.deepEqual(await as(him, p, { id: her.id, yes: true, reason: 'fake' }), [403, { error: 'closed' }], p);
  }
}
env.OPEN = '1';
assert.equal((await call('/browse', { t: 'wrong-token-123' }))[0], 404);
// מי לא רואה: בלי אימות מייל, בלי כרטיס, כרטיס שממתין
for (const [m, state] of [[raw1, 'mail'], [none, 'nocard'], [waiting, 'pending']]) {
  const j = (await as(m, '/browse'))[1];
  assert.equal(j.state, state); assert.deepEqual(j.cards, []);
  if (state === 'nocard') { assert.ok(j.waiting >= 1 && j.near <= j.waiting); assert.ok(!JSON.stringify(j).includes(her.name)); }
  else assert.equal(j.waiting, undefined);
  assert.deepEqual((await as(m, '/mine'))[1].items, []);
  assert.equal((await photoOf(m, her)).status, 403, state);
  assert.equal((await as(m, '/propose', { id: her.id }))[0], 403, state);
}
// גברים רואים רק נשים, ובלי דרך קשר
assert.deepEqual(await seenBy(him), [her.id, her2.id, raw1.id]);
assert.deepEqual(await seenBy(her), [him.id, him2.id]);
// לא פעיל שנה: מוסתר מאחרים בלי להימחק, וכניסה אחת מחזירה אותו
db.prepare("UPDATE waitlist SET seen = '2000-01-01' WHERE id = ?").run(him2.id);
assert.deepEqual(await seenBy(her), [him.id]);
assert.ok(db.prepare('SELECT 1 AS x FROM cards WHERE who = ?').get(him2.id));
await seenBy(him2);
assert.deepEqual(await seenBy(her), [him.id, him2.id]);
// hash של IP ישן נמחק בביקור הבא, הרשומה נשארת
db.prepare("INSERT INTO events (type, src, day, ip) VALUES ('card_built','old','2000-01-01','abc')").run();
await call('/count');
assert.equal(db.prepare("SELECT ip FROM events WHERE src = 'old'").get().ip, '');
db.prepare("DELETE FROM events WHERE src = 'old'").run();
const b1 = (await as(him, '/browse'))[1];
assert.ok(!JSON.stringify(b1).includes('CONTACT-') && !JSON.stringify(b1).includes('@'));
assert.equal(b1.cards.find((c) => c.id === her.id).photo, 'yes');
assert.equal(b1.cards.find((c) => c.id === her2.id).photo, 'mutual');
assert.equal((await photoOf(him, him2)).status, 404);
const p1 = await photoOf(him, her);
assert.equal(p1.status, 200); assert.equal(p1.type, 'image/jpeg'); assert.equal(p1.cache, 'private, no-store'); assert.equal(p1.b64, her.jpg);
assert.ok(!p1.text.includes('CONTACT-'));
assert.equal((await photoOf(him, her2)).status, 404);
// אחרי עריכה: מוצגת הגרסה המאושרת, לא זו שממתינה
await as(her, '/card/save', { ...her.form, card: { ...her.form.card, about: 'ממתין לאישור', contact: 'CONTACT-NEW-ZZ' } });
await as(her, '/card/photo', { jpg: jpegOf(251) });
assert.equal(stateOf(her), 'pending');
const edited = (await as(him, '/browse'))[1].cards.find((c) => c.id === her.id);
assert.equal(edited.card.about, 'מאושר ' + her.i);
assert.equal((await photoOf(him, her)).b64, her.jpg);
assert.equal((await photoOf(him, her, 'thumb')).b64, her.jpg);

// הצעה: אין דרך קשר באף צד לפני אישור הדדי, ויש אחריו
out.length = 0;
const offer = (await as(him, '/propose', { id: her2.id }))[1];
assert.ok(offer.ok);
assert.deepEqual(await as(him, '/propose', { id: her2.id }), [409, { error: 'exists' }]);
assert.deepEqual(await as(her2, '/propose', { id: him.id }), [409, { error: 'incoming' }]);
assert.equal(out.length, 1);
const offerMail = await claimIt(out[0]);
assert.equal(offerMail.kind, 'offer'); assert.equal(offerMail.token, her2.t);
assert.ok(!JSON.stringify(offerMail).includes('CONTACT-'));
assert.equal((await relOf(him, her2)).rel, 'sent'); assert.equal((await relOf(her2, him)).rel, 'incoming');
for (const m of [him, her2]) assert.ok(!JSON.stringify((await as(m, '/mine'))[1]).includes('CONTACT-'));
assert.ok(!JSON.stringify((await as(him, '/browse'))[1]).includes('CONTACT-'));
assert.equal((await photoOf(him, her2)).status, 404);   // photo_mode mutual לפני אישור
assert.equal((await as(him, '/answer', { id: offer.id, yes: true }))[0], 404);   // השולח לא מאשר לעצמו
assert.equal((await as(him2, '/answer', { id: offer.id, yes: true }))[0], 404);  // זר
assert.equal((await as(him2, '/close', { id: offer.id }))[0], 404);
assert.deepEqual(await as(her2, '/answer', { id: offer.id, yes: true }), [200, { ok: true, rel: 'open' }]);
assert.equal(db.prepare('SELECT kind FROM mailq WHERE nonce = ?').get(out[1]).kind, 'match');
assert.equal((await relOf(him, her2)).contact, her2.contact); assert.equal((await relOf(her2, him)).contact, him.contact);
assert.equal((await photoOf(him, her2)).b64, her2.jpg);
assert.ok(!JSON.stringify((await as(him, '/browse'))[1]).includes('CONTACT-'));
assert.ok(!JSON.stringify((await as(him2, '/mine'))[1]).includes('CONTACT-'));
await as(him, '/close', { id: offer.id });
assert.equal((await relOf(her2, him)).rel, 'done'); assert.equal((await relOf(her2, him)).contact, undefined);
assert.equal((await photoOf(him, her2)).status, 404);

// סירוב נראה לשולח כמו הצעה שלא נענתה, ואחרי מועד התפוגה כמו תפוגה
fresh();
const no = (await as(him, '/propose', { id: her.id }))[1], silent = (await as(him, '/propose', { id: her2.id }))[1];
assert.deepEqual(await as(her, '/answer', { id: no.id, yes: false }), [200, { ok: true, rel: 'done' }]);
const shape = (x) => [Object.keys(x).sort(), x.rel, x.paused];   // אותם שדות ואותו מצב; השמות שונים מטבעם
assert.deepEqual(shape(await relOf(him, her)), shape(await relOf(him, her2)));
assert.equal((await relOf(her, him)).rel, 'done');
db.prepare("UPDATE proposals SET created = '2000-01-01T00:00:00.000Z' WHERE id IN (?, ?)").run(no.id, silent.id);
assert.deepEqual(shape(await relOf(him, her)), shape(await relOf(him, her2)));
assert.equal((await relOf(him, her)).rel, 'done');
// ביטול של הצעה שסורבה מתנהג כמו ביטול רגיל
fresh();
const no2 = (await as(him, '/propose', { id: her.id }))[1];
await as(her, '/answer', { id: no2.id, yes: false });
await as(him, '/close', { id: no2.id });
assert.equal((await relOf(him, her)).rel, 'done');

// תקרות: 5 הצעות ביום, 10 ממתינות, 3 שיחות פתוחות
fresh();
const more = [];
for (let i = 0; i < 4; i++) more.push(await member('f'));
const six = [her, her2, ...more];
for (const w of six.slice(0, 5)) assert.equal((await as(him, '/propose', { id: w.id }))[0], 200);
assert.deepEqual(await as(him, '/propose', { id: six[5].id }), [429, { error: 'limit' }]);
fresh();
for (let i = 0; i < 10; i++) db.prepare('INSERT INTO proposals (lo, hi, by, created) VALUES (?,?,?,?)').run(him.id, 9000 + i, him.id, new Date().toISOString());
assert.deepEqual(await as(him, '/propose', { id: her.id }), [429, { error: 'pending-limit' }]);
fresh();
const ids = [];
for (const w of six.slice(0, 4)) ids.push((await as(him, '/propose', { id: w.id }))[1].id);
for (let i = 0; i < 3; i++) assert.equal((await as(six[i], '/answer', { id: ids[i], yes: true }))[0], 200);
assert.deepEqual(await as(six[3], '/answer', { id: ids[3], yes: true }), [409, { error: 'paused' }]);
assert.deepEqual(await as(him, '/propose', { id: six[4].id }), [429, { error: 'talks-limit' }]);
// תקרת צפיות
fresh();
for (let i = 0; i < 40; i++) db.prepare('INSERT INTO usage (who, day, kind, n) VALUES (?,?,?,1)').run(him.id, today, 'v:' + (9000 + i));
const capped = (await as(him, '/browse'))[1];
assert.equal(capped.limit, true); assert.deepEqual(capped.cards, []);
assert.equal((await photoOf(him, her)).status, 429);

// חסימה מסתירה בשני הכיוונים וסוגרת הצעה
fresh();
const blocked = (await as(him, '/propose', { id: her.id }))[1];
assert.deepEqual(await as(him, '/block', { id: her.id }), [200, { ok: true }]);
assert.deepEqual(await as(him, '/block', { id: 99999 }), [200, { ok: true }]);
assert.ok(!(await seenBy(him)).includes(her.id)); assert.ok(!(await seenBy(her)).includes(him.id));
assert.equal(await relOf(him, her), undefined); assert.equal(await relOf(her, him), undefined);
assert.equal((await photoOf(him, her)).status, 404); assert.equal((await photoOf(her, him)).status, 404);
assert.equal((await as(her, '/answer', { id: blocked.id, yes: true }))[0], 404);
assert.equal((await as(her, '/propose', { id: him.id }))[0], 404);

// דיווח: אי אפשר לפי ניחוש מזהה; אותו מדווח פעמיים לא מסתיר; שני מדווחים כן
fresh();
db.prepare('INSERT INTO blocks (who, whom) VALUES (?,?)').run(her.id, him.id);   // היא חסמה אותו: הוא לא רואה אותה
for (const id of [her.id, him2.id, 99999]) assert.deepEqual(await as(him, '/report', { id, reason: 'fake' }), [200, { ok: true }]);
assert.equal(count('SELECT COUNT(*) AS n FROM reports'), 0);
fresh();
out.length = 0;
assert.equal((await as(him, '/report', { id: her.id, reason: 'zzz' }))[0], 400);
await as(him, '/block', { id: her.id });   // חוסמים ואז מדווחים
await as(him, '/report', { id: her.id, reason: 'fake', text: 'לבדוק' });
await as(him, '/report', { id: her.id, reason: 'photo' });
assert.equal(count('SELECT COUNT(*) AS n FROM reports'), 1);
assert.notEqual(stateOf(her), 'hidden');
assert.equal(out.length, 1);
const alertMail = await claimIt(out[0]);
assert.deepEqual(alertMail, { ok: true, kind: 'report', n: 1 });
await as(him2, '/report', { id: her.id, reason: 'conduct' });
assert.equal(stateOf(her), 'hidden');
assert.ok(!(await seenBy(him2)).includes(her.id));
assert.equal((await as(her, '/browse'))[1].state, 'hidden');
// /admin/reports מוגן
assert.equal((await call('/admin/reports'))[0], 401);
assert.equal((await call('/admin/reports', { id: 1 }))[0], 401);
const rep = (await adm('/admin/reports'))[1];
assert.equal(rep.reports.length, 2); assert.equal(rep.reports[0].card_state, 'hidden'); assert.equal(rep.more, false);
assert.equal((await adm('/admin/reports', { id: rep.reports[0].id }))[1].ok, true);
assert.equal((await adm('/admin/reports', { id: 99999 }))[0], 404);
assert.equal((await adm('/admin/hide', { who: her.id, action: 'unhide' }))[0], 200);
assert.equal(count("SELECT COUNT(*) AS n FROM reports WHERE state = 'new'"), 0);
// מחיקה והעלאה מחדש: התור מראה למנהל שיש דיווחים פתוחים
await as(him2, '/report', { id: her2.id, reason: 'other' });
await as(her2, '/card/delete');
await as(her2, '/card/save', her2.form);
assert.equal((await adm('/admin/queue'))[1].cards.find((c) => c.who === her2.id).reports, 1);

// /card/delete: הצעות וחסימות שלי נמחקות, חסימות שאחרים שמו עליי נשארות
fresh();
await as(him, '/propose', { id: her.id });
db.prepare('INSERT INTO blocks (who, whom) VALUES (?,?), (?,?)').run(him.id, more[0].id, more[1].id, him.id);
await as(him, '/card/delete');
assert.equal(count('SELECT COUNT(*) AS n FROM proposals WHERE lo = ?1 OR hi = ?1', him.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM blocks WHERE who = ?', him.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM blocks WHERE whom = ?', him.id), 1);
assert.equal((await as(him, '/browse'))[1].state, 'nocard');
// /leave: הכול נמחק, ובדיווחים המזהה מתאפס
fresh();
await as(him2, '/propose', { id: her.id });
await as(him2, '/report', { id: her.id, reason: 'fake' });
await as(her, '/report', { id: him2.id, reason: 'fake' });
db.prepare('INSERT INTO blocks (who, whom) VALUES (?,?), (?,?)').run(him2.id, more[0].id, more[1].id, him2.id);
await as(more[2], '/browse');
await as(him2, '/leave');
assert.equal(count('SELECT COUNT(*) AS n FROM proposals WHERE lo = ?1 OR hi = ?1', him2.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM blocks WHERE who = ?1 OR whom = ?1', him2.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM usage WHERE who = ? OR kind = ?', him2.id, 'v:' + him2.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM reports'), 2);
assert.equal(count('SELECT COUNT(*) AS n FROM reports WHERE who = ?1 OR about = ?1', him2.id), 0);
assert.equal(count('SELECT COUNT(*) AS n FROM reports WHERE who = 0 OR about = 0'), 2);
for (const [tbl, col] of [['cards', 'who'], ['photos', 'who'], ['mailq', 'who'], ['waitlist', 'id']]) assert.equal(count(`SELECT COUNT(*) AS n FROM ${tbl} WHERE ${col} = ?`, him2.id), 0, tbl);
delete env.OPEN;
// פתיחה לפי שעה, מתג חירום, ומייל פתיחה רק עם OPEN_MAIL
env.OPEN_AT = new Date(Date.now() - 60000).toISOString();
assert.equal((await as(her, '/browse'))[1].state, 'open');
env.OPEN = '0';
assert.equal((await as(her, '/browse'))[1].state, 'closed');
delete env.OPEN;
const openRows = () => count("SELECT COUNT(*) AS n FROM mailq WHERE kind = 'open'");
const visit = () => worker.fetch(new Request('https://x/count'), env);
await visit(); assert.equal(openRows(), 0);
env.OPEN_MAIL = '1';
await visit(); await visit();
assert.equal(openRows(), count("SELECT COUNT(*) AS n FROM waitlist WHERE status = 'free'"));
// שליחה שנכשלה: unclaim מחזיר לתור, והביקור הבא דוקר שוב. רק kind='open'
{
  const n = db.prepare("SELECT nonce, who FROM mailq WHERE kind = 'open' LIMIT 1").get();
  const claimed = () => db.prepare('SELECT claimed FROM mailq WHERE nonce = ?').get(n.nonce).claimed;
  assert.equal((await call('/unclaim', { nonce: n.nonce }, '9.9.9.9', ''))[0], 404);   // עוד לא נמשך
  assert.equal((await call('/claim', { nonce: n.nonce }, '9.9.9.9', ''))[0], 200);
  assert.deepEqual(await call('/unclaim', { nonce: n.nonce }, '9.9.9.9', ''), [200, { ok: true }]);
  assert.equal(claimed(), '');
  const poked = [], realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { poked.push(o.body.get('nonce')); return new Response('ok'); };
  await visit();
  globalThis.fetch = realFetch;
  assert.ok(poked.includes(n.nonce));
  const again = (await call('/claim', { nonce: n.nonce }, '9.9.9.9', ''))[1];
  assert.equal(again.token, db.prepare('SELECT token FROM waitlist WHERE id = ?').get(n.who).token);
  db.prepare("INSERT INTO mailq (nonce, who, kind, n, claimed, created) VALUES (?, ?, 'gift', 99, 'x', 'x')").run('g'.repeat(32), n.who);
  assert.equal((await call('/unclaim', { nonce: 'g'.repeat(32) }))[0], 404);
  assert.equal(db.prepare('SELECT claimed FROM mailq WHERE nonce = ?').get('g'.repeat(32)).claimed, 'x');
  assert.equal((await call('/unclaim', { nonce: 'z'.repeat(32) }))[0], 404);
  db.prepare("DELETE FROM mailq WHERE nonce = ?").run('g'.repeat(32));
}
delete env.OPEN_MAIL;
env.OPEN_AT = new Date(Date.now() + 3600000).toISOString();
assert.equal((await as(her, '/browse'))[1].state, 'closed');
delete env.OPEN_AT;
// נוסחי המיילים בסקריפט: כל סוג שהשרת שולח מוכר שם
const gs = readFileSync(new URL('../leads-apps-script.gs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = gs.slice(gs.indexOf('function kesherMailBody_'), gs.indexOf('function kesherMail_('));
const mailBody = new Function('CFG', 'gBtn', 'KESHER_OPEN_AT', fn + '; return kesherMailBody_;')({ SITE: 'https://hakelim.com' }, (u2, t) => `<a href="${u2}">${t}</a>`, 20);
for (const kind of ['login', 'approved', 'fix', 'cards', 'offer', 'match', 'open']) {
  const [subject, html] = mailBody({ kind, token: 'TKN', code: 'CODE', n: 0, total: 20 });
  assert.ok(subject && html.includes('#me=TKN'), kind);
  assert.ok(!html.includes('undefined'), kind);
  if (kind === 'offer' || kind === 'match') assert.ok(!subject.includes('אנחנו כבר') && !html.includes('?h=') && !/אישור|אישר|בדק/.test(subject + html), kind);
}
// 'report' הוא התראה לבעלים בלבד: מטופל לפני בניית מייל לנרשם
const send = gs.slice(gs.indexOf('function kesherMail_('), gs.indexOf('var m = kesherMailBody_(j)'));
assert.ok(send.includes("j.kind === 'report'") && send.includes('CFG.OWNER_EMAIL'));
const known = gs.match(/KESHER_KINDS = \[([^\]]*)\]/)[1];
for (const kind of ['once', 'gift', 'login', 'approved', 'fix', 'admin', 'cards', 'offer', 'match', 'report', 'open']) assert.ok(known.includes(`'${kind}'`), kind);
// מצב הבודק: כבוי בלי סוד; אסימון בודק נדחה בכל נתיב אמיתי, ואסימון נרשם נדחה ב-/review/*
assert.equal((await call('/review/enter', { code: 'x' }, '9.9.9.1'))[0], 404);
env.REVIEW_CODE = 'review-code-for-test';
const rvMember = (await call('/join', { ...base, email: 'rv@example.com' }, '9.9.9.2'))[1].token;
assert.ok(rvMember);
assert.equal((await call('/review/enter', { code: 'wrong' }, '9.9.9.3'))[0], 403);
const rt = (await call('/review/enter', { code: env.REVIEW_CODE }, '9.9.9.3'))[1].t;
assert.ok(rt.startsWith('rv.'));
const snapshot = () => JSON.stringify(['waitlist', 'cards', 'photos', 'proposals', 'reports', 'blocks', 'mailq'].map((x) => db.prepare('SELECT * FROM ' + x).all()));
const before = snapshot();
const shown = (await call('/review/browse', { t: rt }))[1];
assert.equal(shown.cards.length, 6);
assert.ok(shown.cards.every((c) => c.card.name.startsWith('דוגמה') && !('contact' in c.card)));
for (const path of ['/me', '/status', '/leave', '/card/mine', '/card/save', '/card/delete', '/browse', '/photo', '/propose', '/answer', '/mine', '/close', '/report', '/block']) {
  assert.deepEqual(await call(path, { t: rt, id: 1 }), [404, { error: 'token' }], path);
}
assert.equal((await call('/review/browse', { t: rvMember }))[0], 404);
assert.equal((await call('/review/browse', { t: rt.slice(0, -1) + (rt.endsWith('0') ? '1' : '0') }))[0], 404);
assert.equal((await call('/review/browse', { t: 'rv.1.' + rt.split('.')[2] }))[0], 404);
assert.equal(snapshot(), before);
for (let i = 0; i < 10; i++) await call('/review/enter', { code: 'wrong' }, '9.9.9.4');
assert.equal((await call('/review/enter', { code: env.REVIEW_CODE }, '9.9.9.4'))[0], 429);
delete env.REVIEW_CODE;
assert.equal((await call('/review/browse', { t: rt }))[0], 404);
console.log('כל הבדיקות עברו');
