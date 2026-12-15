// "ענו עם השם" גם בערכת הפרשה ובסדרת sheelot (7.12.2026). בדיקה סטטית, בלי רשת ובלי מיילים.
// הרצה: node tools/test_reply_ask.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, 'leads-apps-script.gs'), 'utf8');
const out = [], props = { BRIDGE_ON: '1' };
const ctx = vm.createContext({
  console,
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  Utilities: { formatDate: (d) => d.toISOString().slice(0, 10) },
});
vm.runInContext(src, ctx);
ctx.deliver_ = (m) => out.push(m);
ctx.wrapGift = (inner) => inner;
ctx.unsubLink = () => 'https://x.test/u';
const last = () => out[out.length - 1];

ctx.parashaSend_('a@x.test', 's', 'גוף', '', true);
assert(last().htmlBody.includes('ענו למייל הזה במילה אחת: מתנה'));
assert.strictEqual(last().replyTo, 'gilad@hakelim.com');
ctx.parashaSend_('a@x.test', 's', 'גוף', '', false);
assert(!last().htmlBody.includes('ענו למייל הזה במילה אחת: מתנה'));
assert.notStrictEqual(last().replyTo, 'gilad@hakelim.com');

assert(ctx.dailyMail_('sheelot', 'D1', 'x', false, true)[1].includes('ענו למייל הזה במילה אחת: מתנה'));
assert(!ctx.dailyMail_('sheelot', 'D1', 'x', false, false)[1].includes('ענו למייל הזה במילה אחת: מתנה'));
assert.strictEqual(ctx.dailyMail_('sheelot', 'D5', 'x', false, true)[0], ctx.dailyMail_('kelim', 'D5', 'x', false, true)[0]);  // מ-D5 הסדרה של kelim

ctx.sendSheelotGift_('x', 'a@x.test', 't', 'לא');
assert(last().htmlBody.includes('ענו למייל הזה במילה אחת: מתנה'));
assert.strictEqual(last().replyTo, 'gilad@hakelim.com');

// מי שנרשם מ-7.12 זכאי למתנה השנייה גם בלי הסכמה לדיוור; מי שנרשם קודם לא התבקש
const COL = vm.runInContext('C', ctx);
const row = (s, day) => { const r = []; r[COL['מקור']] = 'מתנה: ' + s; r[COL['תאריך']] = vm.runInContext(`new Date('${day}T12:00:00Z')`, ctx); return r; };
const now = vm.runInContext(`new Date('2026-12-09T12:00:00Z')`, ctx);
for (const s of ['parasha', 'sheelot']) {
  assert.strictEqual(ctx.askedAtSignup_(row(s, '2026-12-08'), now), true, s);
  assert.strictEqual(ctx.askedAtSignup_(row(s, '2026-12-06'), now), false, s);
}
console.log('OK reply-ask');
