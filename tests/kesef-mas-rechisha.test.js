// node tests/kesef-mas-rechisha.test.js
const assert = require('assert');
const m = require('../assets/kesef-mas-rechisha.js');
let n = 0;
function near(a, b, tol, name) { n++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b} (±${tol})`); }
// דירה יחידה: חישוב ידני לפי טבלת רשות המסים (מדריך 2026, עמ' 62)
near(m.calc(1978745, 'single').tax, 0, 0.001, 'single at threshold');
near(m.calc(1500000, 'single').tax, 0, 0.001, 'single below');
near(m.calc(2000000, 'single').tax, 743.93, 0.01, 'single 2M');
near(m.calc(2400000, 'single').tax, 15538.33, 0.01, 'single 2.4M (כל-זכות)');
near(m.calc(3000000, 'single').tax, 45538.33, 0.01, 'single 3M');
near(m.calc(6500000, 'single').tax, 233886.23, 0.01, 'single 6.5M');
// מעל 20,183,565: 10% על העודף
const top = m.calc(21000000, 'single').tax;
near(top, 12890.33 + 3708030 * .05 + (20183565 - 6055070) * .08 + (21000000 - 20183565) * .10, 0.01, 'single 21M');
// דירה נוספת
near(m.calc(2000000, 'additional').tax, 160000, 0.001, 'additional 2M');
near(m.calc(7000000, 'additional').tax, 6055070 * .08 + (7000000 - 6055070) * .10, 0.01, 'additional 7M');
// עולה
near(m.calc(3000000, 'oleh').tax, 5106.275, 0.01, 'oleh 3M');
near(m.calc(7000000, 'oleh').tax, 20381.625 + 944930 * .08, 0.01, 'oleh 7M');
assert.strictEqual(m.calc(21000000, 'oleh').relief, false); n++;
// מקרקעין אחרים 6%
near(m.calc(3000000, 'other').tax, 180000, 0.001, 'other 3M');
// קלט לא תקין
assert.strictEqual(m.calc(0, 'single'), null); assert.strictEqual(m.calc(5, 'xx'), null); n += 2;
// המדרגות מסתכמות לסך
const r = m.calc(6500000, 'single');
near(r.rows.reduce((s, x) => s + x.tax, 0), r.tax, 1e-6, 'rows sum'); near(r.rows.reduce((s, x) => s + x.part, 0), 6500000, 1e-6, 'parts sum');
console.log('kesef-mas-rechisha: ' + n + ' בדיקות עברו');
