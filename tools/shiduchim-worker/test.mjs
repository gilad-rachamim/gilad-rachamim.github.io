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
console.log('כל הבדיקות עברו');
