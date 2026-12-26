// שומר החזרות: סיווג, תיקון טעות ברורה, חסימה. בלי רשת ובלי מיילים. הרצה: node tools/test_bounce_watch.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, 'leads-apps-script.gs'), 'utf8');
const ctx = vm.createContext({ console, SpreadsheetApp: { flush: () => {} }, PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) } });
vm.runInContext(src, ctx);
const C = vm.runInContext('C', ctx), N = vm.runInContext('COLS.length', ctx);

assert.strictEqual(ctx.typoFix_('a@ail.com'), 'a@gmail.com');
assert.strictEqual(ctx.typoFix_('a@walla.vo.il'), 'a@walla.co.il');
assert.strictEqual(ctx.typoFix_('a@gimal.com'), 'a@gmail.com');
assert.strictEqual(ctx.typoFix_('a@jmail.com'), 'a@gmail.com');
assert.strictEqual(ctx.typoFix_('a@gmail.com'), '');
assert.strictEqual(ctx.bounceKind_("Address not found Your message wasn't delivered because the address couldn't be found. 550 5.1.1"), 'dead');
assert.strictEqual(ctx.bounceKind_("wasn't delivered because the domain x.co couldn't be found"), 'domain');
assert.strictEqual(ctx.bounceKind_('452 4.2.2 The email account is over quota'), 'full');
assert.strictEqual(ctx.bounceKind_('550 5.7.1 message blocked as spam'), 'other');

function run(rows, addr, kind, blocked = {}) {
  const data = [new Array(N).fill('h'), ...rows.map((o) => { const r = new Array(N).fill(''); for (const k in o) r[C[k]] = o[k]; return r; })];
  const added = [], sent = [];
  const sh = { getDataRange: () => ({ getValues: () => data.map((r) => r.slice()) }), getRange: (i, j) => ({ setValue: (v) => { data[i - 1][j - 1] = v; } }) };
  ctx.sendNow_ = (name, email) => { sent.push(email); return ''; };
  const line = ctx.bounceOne_(addr, kind, sh, { appendRow: (r) => added.push(r[0]) }, blocked, '19.12', false);
  return { line, added, sent, row: (n) => (k) => data[n][C[k]] };
}
const lead = (m, extra) => Object.assign({ 'מייל': m, 'מקור': 'מתנה: x', 'הסכמה לדיוור': 'כן' }, extra);

let r = run([lead('a@ail.com'), lead('a@ail.com')], 'a@ail.com', 'domain');        // טעות ברורה: מתקנים, שולחים פעם אחת
assert.deepStrictEqual(r.sent, ['a@gmail.com']); assert.strictEqual(r.row(2)('מייל'), 'a@gmail.com'); assert.strictEqual(r.added.length, 0);
r = run([lead('a@gmail.com', { 'הערות': 'תוקן מייל 18.12' })], 'a@gmail.com', 'other');   // מתוקנת שחזרה שוב
assert.deepStrictEqual(r.added, ['a@gmail.com']); assert.strictEqual(r.row(1)('הסכמה לדיוור'), 'הוסר'); assert.strictEqual(r.sent.length, 0);
r = run([lead('b@gmail.com')], 'b@gmail.com', 'dead'); assert.deepStrictEqual(r.added, ['b@gmail.com']);
for (const k of ['full', 'other']) { r = run([lead('b@gmail.com')], 'b@gmail.com', k); assert.strictEqual(r.added.length, 0); assert.strictEqual(r.row(1)('הסכמה לדיוור'), 'כן'); }
r = run([], 'c@x.co.il', 'dead'); assert(r.line.includes('לא בגיליון')); assert.strictEqual(r.added.length, 0);
r = run([lead('a@gmail.com')], 'a@ail.com', 'dead'); assert.strictEqual(r.line, '');      // כבר תוקן ידנית
assert.strictEqual(ctx.bounceKind_('הכתובת לא נמצאה ההודעה שלך לא נמסרה אל a@x.com מפני שהכתובת לא נמצאה. 550 5.1.1'), 'dead');
assert.strictEqual(ctx.bounceKind_('לא נמסרה אל a@gmal.com מפני שהדומיין gmal.com לא נמצא.'), 'domain');
r = run([lead('a@ail.com')], 'a@ail.com', 'other'); assert.deepStrictEqual(r.sent, ['a@gmail.com']);   // שרת לא ענה, טעות ברורה
r = run([lead('b@gmail.com', { 'טלפון': '050-000-0000', 'שם': 'דנה' })], 'b@gmail.com', 'dead'); assert(r.line.includes('https://wa.me/972500000000?text='));
console.log('OK bounce-watch');
