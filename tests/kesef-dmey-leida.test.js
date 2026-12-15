// node tests/kesef-dmey-leida.test.js
const assert = require('assert'); const m = require('../assets/kesef-dmey-leida.js'); let n = 0;
function near(a, b, t, s) { n++; assert.ok(Math.abs(a - b) <= t, `${s}: ${a} != ${b}`); }
// נוסחת הביטוח הלאומי: הגבוה מבין 3 חודשים/90 ו-6 חודשים/180
near(m.dailyWage(45000, 72000), 500, 1e-9, '3m higher'); near(m.dailyWage(30000, 72000), 400, 1e-9, '6m higher');
// תקרה 1,752.33
let r = m.calc({ sum3: 3 * 60000, sum6: 6 * 60000, m14: 12, m22: 20, kids: 1 });
near(r.daily, 1752.33, 1e-9, 'cap'); assert.ok(r.capped); n++; near(r.total, 1752.33 * 105, 1e-6, 'cap total 105 days');
r = m.calc({ sum3: 3 * 15000, sum6: 6 * 15000, m14: 10, m22: 10, kids: 1 });
near(r.daily, 500, 1e-9, '15k/month'); assert.strictEqual(r.days, 105); near(r.total, 52500, 1e-6, 'total'); near(r.month, 15000, 1e-9, 'month');
// אכשרה
assert.deepStrictEqual([m.kind(10, 0), m.kind(9, 15), m.kind(9, 14), m.kind(6, 6), m.kind(5, 5)], ['full', 'full', 'part', 'part', 'none']); n++;
r = m.calc({ sum3: 45000, sum6: 90000, m14: 6, m22: 6, kids: 1 }); assert.strictEqual(r.days, 56); n++;
// תאומים: 3 שבועות נוספים (מלא), 2 (חלקי)
assert.strictEqual(m.calc({ sum3: 45000, sum6: 90000, m14: 12, m22: 20, kids: 2 }).days, 126); n++;
assert.strictEqual(m.calc({ sum3: 45000, sum6: 90000, m14: 6, m22: 6, kids: 2 }).days, 70); n++;
assert.strictEqual(m.calc({ sum3: 0, sum6: 0, m14: 12, m22: 20 }), null); n++;
console.log('dmey-leida ok', n);
