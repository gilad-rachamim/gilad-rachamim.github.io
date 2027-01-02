// בדיקות לקוד הקישור המוצפן ולמסך הנעילה (הקוד האמיתי, עם DOM ומסד מדומים).
// הרצה: node tools/tik-refui-tests/kod.test.js
'use strict';
const assert = require('assert');
const DB = require('../../assets/tik-refui-db.js');

// ---------- DOM מדומה: כל בורר מחזיר תמיד את אותו אלמנט ----------
const node = () => {
  const kids = {}, on = {};
  const el = { value: '', textContent: '', hidden: false, disabled: false, innerHTML: '', on,
    addEventListener: (k, fn) => { on[k] = fn; },
    querySelector: (s) => kids[s] || (kids[s] = node()),
    classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); }, contains(c) { return this.set.has(c); } } };
  return el;
};
const app = node();
let lockEl = null;
app.insertBefore = (el) => { lockEl = el; el.remove = () => { lockEl = null; }; };
const store = {};
global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
global.document = { getElementById: () => app, createElement: node, querySelector: () => lockEl, addEventListener() {} };
let reloads = 0, wipes = 0, saved = [];
global.location = { reload: () => { reloads++; } };
const fakeDB = {
  importBackup: (str, pass) => (pass === 'secret1' ? Promise.resolve({ from: str }) : Promise.reject(new Error('bad'))),
  save: (s) => { saved.push(s); return Promise.resolve(); },
  dropPrev: () => Promise.resolve(), // שחזור מהמסך הנעול לא משאיר עותק לביטול
  wipe: () => { wipes++; return Promise.resolve(); }
};
global.window = { TR: { m: {}, db: fakeDB, views: {}, acts: {}, ui: {}, core: { esc: String, btn: () => '', closeSheet() {}, used() {} } } };
require('../../assets/tik-refui-zchuyot.js');
const TR = window.TR;

const wait = () => new Promise((r) => setTimeout(r, 30));
const q = (s) => lockEl.querySelector(s);
const click = (s) => q(s).on.click();
async function pinHash(pin) { return Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tik-refui:' + pin))).toString('hex'); }
async function unlock(pin) { q('[data-pin]').value = pin; q('[data-unlock]').on.submit({ preventDefault() {} }); await wait(); }

async function main() {
  // קוד חדש: 10 תווים בלי דומים, מוצג בשתי קבוצות
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const c = DB.linkCode();
    assert.ok(/^[2-9A-HJKMNP-Z]{10}$/.test(c), c);
    for (const ch of c) seen.add(ch);
  }
  assert.strictEqual(seen.size, 31);
  assert.strictEqual(DB.showCode('ABCDE23456'), 'ABCDE-23456');

  // דגימה בלי הטיה: בתים מ-248 ומעלה נזרקים
  const real = crypto.getRandomValues;
  let call = 0;
  crypto.getRandomValues = (a) => { a.fill(call++ ? 247 : 248); return a; };
  assert.strictEqual(DB.linkCode(), 'ZZZZZZZZZZ');
  assert.strictEqual(call, 2);
  crypto.getRandomValues = real;

  // מוצפן בלי המקף; הקלדה עם מקף, רווחים ואותיות קטנות פותחת; קוד ישן נשאר
  const code = DB.linkCode();
  const blob = await DB.seal({ a: 1 }, code);
  assert.deepStrictEqual(await DB.unseal(blob, DB.cleanCode(' ' + DB.showCode(code).toLowerCase() + ' ')), { a: 1 });
  assert.strictEqual(DB.cleanCode('123 456'), '123456');
  assert.deepStrictEqual(await DB.unseal(await DB.seal({ old: true }, '012345'), DB.cleanCode('012345')), { old: true });

  // מסך הנעילה
  const hash = await pinHash('1234');
  localStorage.setItem('tr-pin', hash);
  TR.afterBoot();
  assert.ok(TR.locked());
  assert.ok(!/<button(?![^>]*type="(button|submit)")/.test(lockEl.innerHTML));
  assert.strictEqual((lockEl.innerHTML.match(/type="submit"/g) || []).length, 1);

  // "שכחתי" לא מוחק כלום
  click('[data-forgot]');
  assert.strictEqual(wipes, 0);

  // סיסמה שגויה לקובץ: הקוד נשאר ושום דבר לא נשמר
  q('[data-bk]').files = [{ text: () => Promise.resolve('FILE') }];
  q('[data-bk-pass]').value = 'wrong';
  click('[data-bk-go]'); await wait();
  assert.strictEqual(localStorage.getItem('tr-pin'), hash);
  assert.strictEqual(saved.length + reloads, 0);

  // בקשת מחיקה: רק עם המילה, ורק אחרי 24 שעות
  click('[data-wipe-go]');
  assert.strictEqual(localStorage.getItem('tr-wipe-at'), null);
  q('[data-wipe-word]').value = 'למחוק';
  click('[data-wipe-go]');
  assert.ok(Number(localStorage.getItem('tr-wipe-at')) > Date.now() + 86000000);
  assert.ok(q('[data-wipe-go]').disabled);
  q('[data-wipe-word]').value = 'למחוק';
  click('[data-wipe-go]'); await wait();
  assert.strictEqual(wipes, 0);

  // פתיחה עם הקוד מבטלת את הבקשה
  await unlock('0000');
  assert.ok(localStorage.getItem('tr-wipe-at'));
  await unlock('1234');
  assert.ok(!TR.locked());
  assert.strictEqual(localStorage.getItem('tr-wipe-at'), null);

  // אחרי 24 שעות אפשר למחוק
  TR.acts.lock_now();
  localStorage.setItem('tr-wipe-at', String(Date.now() - 1));
  click('[data-forgot]');
  q('[data-wipe-word]').value = 'למחוק';
  click('[data-wipe-go]'); await wait();
  assert.strictEqual(wipes, 1);
  assert.strictEqual(localStorage.getItem('tr-pin'), null);

  // שחזור מוצלח: נשמר, והקוד מתאפס
  lockEl = null; reloads = 0;
  localStorage.setItem('tr-pin', hash);
  TR.acts.lock_now();
  q('[data-bk]').files = [{ text: () => Promise.resolve('FILE') }];
  q('[data-bk-pass]').value = 'secret1';
  click('[data-bk-go]'); await wait();
  assert.deepStrictEqual(saved, [{ from: 'FILE' }]);
  assert.strictEqual(localStorage.getItem('tr-pin'), null);
  assert.strictEqual(reloads, 1);

  console.log('kod: הכל עבר');
}
main().catch((e) => { console.error(e); process.exit(1); });
