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
// נוסחי המיילים בסקריפט: כל סוג שהשרת שולח מוכר שם
const gs = readFileSync(new URL('../leads-apps-script.gs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const fn = gs.slice(gs.indexOf('function kesherMailBody_'), gs.indexOf('function kesherMail_('));
const mailBody = new Function('CFG', 'gBtn', 'KESHER_OPEN_AT', fn + '; return kesherMailBody_;')({ SITE: 'https://hakelim.com' }, (u2, t) => `<a href="${u2}">${t}</a>`, 20);
for (const kind of ['login', 'approved', 'fix', 'cards']) {
  const [subject, html] = mailBody({ kind, token: 'TKN', code: 'CODE', n: 0, total: 20 });
  assert.ok(subject && html.includes('#me=TKN'), kind);
  assert.ok(!html.includes('undefined'), kind);
}
const known = gs.match(/KESHER_KINDS = \[([^\]]*)\]/)[1];
for (const kind of ['once', 'gift', 'login', 'approved', 'fix', 'admin', 'cards']) assert.ok(known.includes(`'${kind}'`), kind);
console.log('כל הבדיקות עברו');
