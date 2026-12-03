// node tests/kesef-mana-c.test.js
const assert = require('assert'); let n = 0;
function near(a, b, t, s) { n++; assert.ok(Math.abs(a - b) <= t, `${s}: ${a} != ${b}`); }
// קצבת זקנה - דוגמאות מאתר הביטוח הלאומי
const z = require('../assets/kesef-kitzbat-zikna.js');
near(z.calc({ years: 0 }).total, 1838, 1e-9, 'יחיד בסיס');
near(z.calc({ years: 15 }).vetekPct, 30, 0, '15 שנים = 30%');
near(z.calc({ years: 40 }).total, 2757, 1e-9, 'ותק מקסימלי 50% = 2,757');
near(z.calc({ years: 40, under70: true, income: 11113 }).total, 2157, 1e-9, 'קצבה חלקית מהדוגמה הרשמית');
assert.strictEqual(z.calc({ years: 40, under70: true, income: 14402 }).status, 'none'); n++;
near(z.calc({ couple: true }).total, 2762, 1e-9, 'זוג');
near(z.calc({ couple: true, kids: 1 }).total, 3343, 1e-9, 'זוג + ילד');
near(z.calc({ kids: 3 }).total, 3000, 1e-9, 'יחיד + 2 ילדים ויותר');
near(z.calc({ age80: true }).total, 1941, 1e-9, 'יחיד 80+');
near(z.calc({ couple: true, age80: true }).total, 2865, 1e-9, 'זוג 80+');
near(z.calc({ years: 10, defer: 2 }).defer, 1838 * 1.2 * 0.1, 1e-9, 'דחייה 5% לשנה כולל ותק');
near(z.calc({ years: 0, under70: true, income: 14000 }).total, 184, 1e-9, 'מינימום קצבה חלקית');
// מענק שחרור ופיקדון - סכומי אוקטובר 2026 כפול חודשים
const m = require('../assets/miluim-maanak-shichrur.js');
let r = m.calc({ months: { lochem: 28, tomech: 4 }, sex: 'm' });
near(r.grant, 28 * 687.61 + 4 * 572.60, 1e-6, 'לוחם 32 חודשים: מענק'); near(r.deposit, 28 * 994.41 + 4 * 828.67, 1e-6, 'לוחם: פיקדון');
r = m.calc({ months: { acher: 24 }, sex: 'f' });
near(r.grant, 24 * 457.58, 1e-6, 'חיילת עורף 24: מענק'); near(r.deposit, 24 * 662.94, 1e-6, 'חיילת עורף: פיקדון');
r = m.calc({ months: { tomech: 36 }, sex: 'm' });
assert.ok(r.capped); n++; near(r.deposit, 32 * 828.67, 1e-6, 'תקרת פיקדון 32'); near(r.grant, 36 * 572.60, 1e-6, 'מענק לפי כל החודשים');
assert.strictEqual(m.calc({ months: { acher: 8 } }).total, 0); n++;
assert.ok(m.calc({ months: { acher: 8 }, medical: true }).total > 0); n++;
assert.strictEqual(m.calc({ months: {} }), null); n++;
// תגמולי מילואים - כללי הביטוח הלאומי
const t = require('../assets/miluim-tagmul.js');
assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7, 14, 20].map(t.extra), [0.4, 0.8, 1.2, 1.6, 2, 1, 0, 0, 1]); n++;
r = t.calc('s', 15000, 20, 0); near(r.paid, 21, 1e-9, 'דוגמה רשמית: 20 ימים = 21'); near(r.total, 10500, 1e-6, '15,000 ש"ח, 20 ימים');
near(t.calc('s', 60000, 7, 0).total, 7 * 1730.33, 1e-6, 'תקרה יומית');
near(t.calc('m', 0, 5, 0).total, 7 * 328.76, 1e-6, 'סטודנט 5 ימים = 7');
near(t.calc('s', 3000, 7, 0).daily, 328.76, 1e-9, 'מינימום');
near(t.calc('s', 15000, 0, 2).total, 500, 1e-6, 'חצי יום');
r = t.calc('a', 15000, 7, 0); near(r.comp, 7 * 500 * 0.25, 1e-6, 'עצמאי 25%');
r = t.calc('a', 48000, 7, 0); near(r.total, 7 * 1730.33, 1e-6, 'עצמאי: יחד עד התקרה');
console.log('kesef mana c ok', n);
