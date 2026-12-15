// node tests/kesef-hatzmada.test.js
const assert = require('assert');
const m = require('../assets/kesef-hatzmada.js');
let n = 0;
function near(a, b, tol, name) { n++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b} (±${tol})`); }
// 1. אותו חודש: הסכום לא משתנה
let r = m.link(1000, { y: 2025, m: 3 }, { y: 2025, m: 3 }, false);
near(r.result, 1000, 1e-9, 'same month');
// 2. מעבר 2024-12 ל-2025-01: 101.5 / 100.931
r = m.link(100000, { y: 2024, m: 12 }, { y: 2025, m: 1 }, false);
near(r.ratio, 101.5 / 100.931, 1e-4, 'ratio dec24-jan25');
near(r.result, 100000 * 101.5 / 100.931, 5, 'result dec24-jan25');
// 3. ירידת מדד: ספטמבר 2026 לאוקטובר 2026 (-0.1%), עם ובלי רצפה
const a = m.series['2026-09'], b = m.series['2026-10'];
assert.ok(b < a, 'index fell');
r = m.link(10000, { y: 2026, m: 9 }, { y: 2026, m: 10 }, false);
near(r.result, 10000 * b / a, 1e-6, 'fall no floor'); assert.ok(r.result < 10000); n++;
r = m.link(10000, { y: 2026, m: 9 }, { y: 2026, m: 10 }, true);
near(r.result, 10000, 1e-9, 'fall floor'); assert.ok(r.floored); n++;
// 4. חודש שלא קיים או קלט לא תקין
assert.strictEqual(m.link(1000, { y: 2026, m: 11 }, { y: 2026, m: 12 }, false), null); n++;
assert.strictEqual(m.link(-5, { y: 2025, m: 1 }, { y: 2026, m: 1 }, false), null); n++;
// 5. הטווח
assert.strictEqual(m.first, '1999-01'); assert.strictEqual(m.last, '2026-10'); n++;
near(m.series['2026-10'], 105.2, 1e-9, 'last value');
console.log('kesef-hatzmada: ' + n + ' בדיקות עברו');
