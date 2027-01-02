// node tests/kesef-dmey-avtala.test.js
const assert = require('assert');
const m = require('../assets/kesef-dmey-avtala.js');
let n = 0;
function near(a, b, tol, name) { n++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b} (±${tol})`); }
// הדוגמה מהאתר של ביטוח לאומי: שכר יומי 450, גיל 28 ומעלה: 166.00 + 51.87 + 46.68 + 10.50 = 275.05
near(m.formula(450, true), 275.05, 0.02, 'btl example 450 / 28+');
// שכר יומי 300, גיל 28 ומעלה
near(m.formula(300, true), 212.25, 1e-9, '300 / 28+');
// מתחת ל-28, שכר יומי 450
near(m.formula(450, false), 211.0625, 1e-9, '450 / <28');
// מתחת לחצי הבסיס: 80% / 60%
near(m.formula(100, true), 80, 1e-9, '100 / 28+'); near(m.formula(100, false), 60, 1e-9, '100 / <28');
// תקרת שכר יומי 2,075: הנוסחה נותנת 762.56, והתקרה היומית 550.76 קובעת
near(m.formula(2075, true), 762.5625, 1e-9, 'formula at 5x base');
near(m.formula(9999, true), 762.5625, 1e-9, 'wage over 5x base not counted');
let r = m.calc({ age: 40, monthly: 2075 * 25, deps3: true, months: 12 });
near(r.rate1, 550.76, 1e-9, 'cap 1'); near(r.rate2, 367.17, 1e-9, 'cap 2'); assert.ok(r.capped); n++;
// ימי זכאות
const age = (a, d) => m.maxDays(a, d);
assert.deepStrictEqual([age(24, 0), age(24, 1), age(25, 0), age(27, 0), age(28, 0), age(34, 1), age(35, 0), age(35, 1), age(44, 0), age(45, 0), age(60, 1)], [50, 138, 67, 67, 100, 138, 138, 175, 138, 175, 175]); n++;
// גיל 28 בשורה של 28 ומעלה
near(m.calc({ age: 28, monthly: 450 * 25, deps3: false, months: 12 }).rate1, 275.0625, 1e-9, 'age 28 = 28+');
near(m.calc({ age: 27, monthly: 450 * 25, deps3: false, months: 12 }).rate1, 211.0625, 1e-9, 'age 27 = under 28');
// סך הכול: גיל 30, עד 2 תלויים: 100 ימים, שכר יומי 450
r = m.calc({ age: 30, monthly: 450 * 25, deps3: false, months: 12 });
assert.strictEqual(r.days, 100); n++; near(r.total, 100 * 275.0625, 1e-6, 'total 100 days');
assert.strictEqual(r.days2, 0); n++;
// גיל 45, 3 תלויים, שכר גבוה: 125 ימים בתקרה הראשונה ו-50 בשנייה
r = m.calc({ age: 45, monthly: 2000 * 25, deps3: true, months: 12 });
assert.strictEqual(r.days, 175); n++; assert.strictEqual(r.days2, 50); n++;
near(r.total, 125 * 550.76 + 50 * 367.17, 1e-6, 'total with cap 2');
// שכר נמוך: הקצבה מתחת לשתי התקרות, בלי שינוי אחרי יום 125
r = m.calc({ age: 45, monthly: 100 * 25, deps3: false, months: 12 });
near(r.total, 175 * 80, 1e-6, 'low wage total');
// זכאות
assert.strictEqual(m.calc({ age: 19, monthly: 9000, months: 12 }).eligible, false); n++;
assert.strictEqual(m.calc({ age: 67, monthly: 9000, months: 12 }).eligible, false); n++;
assert.strictEqual(m.calc({ age: 30, monthly: 9000, months: 11 }).eligible, false); n++;
assert.strictEqual(m.calc({ age: 30, monthly: 9000, months: 12 }).eligible, true); n++;
assert.strictEqual(m.calc({ age: 30, monthly: 0, months: 12 }), null); n++;
console.log('kesef-dmey-avtala: ' + n + ' בדיקות עברו');
