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
      async run() { db.prepare(sql).run(...args); return {}; },
    };
    return q;
  },
};
const env = { DB, SALT: 'test' };
async function call(path, data, ip = '1.1.1.1', origin = 'https://hakelim.com') {
  const init = { method: data ? 'POST' : 'GET', headers: { 'CF-Connecting-IP': ip, Origin: origin } };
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
for (let i = 0; i < 10; i++) await call('/join', { ...base, email: `l${i}@example.com` }, '2.2.2.2');
assert.equal((await call('/join', { ...base, email: 'l11@example.com' }, '2.2.2.2'))[0], 429);
const hak = { name: 'פלוני בן פלונית', kind: 'zivug', span: 'day', date: '2026-12-10', contact: 'c@example.com' };
assert.equal((await call('/hakdasha', hak))[1].ok, true);
assert.equal((await call('/hakdasha', { ...hak, date: '10/12' }))[0], 400);
console.log('כל הבדיקות עברו');
