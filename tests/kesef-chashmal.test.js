// node tests/kesef-chashmal.test.js
const assert = require('assert'); const m = require('../assets/kesef-chashmal.js'); let n = 0;
function near(a, b, t, s) { n++; assert.ok(Math.abs(a - b) <= t, `${s}: ${a} != ${b}`); }
near(m.TARIFF, 53.83 * 1.18 / 100, 0.0001, 'tariff incl vat');   // 63.52 אג' כולל מע"מ
let r = m.cost(1000, 6, 30);   // 180 קוט"ש
near(r.kwh, 180, 1e-9, 'kwh'); near(r.month, 180 * 0.6352, 1e-9, 'month'); near(r.year, 12 * 180 * 0.6352, 1e-9, 'year');
near(m.perUse(2000, 30), 1 * 0.6352, 1e-9, '2kW 30min'); near(m.perUse(100, 60, 1), 0.1, 1e-12, 'custom tariff');
near(m.cost(0, 5, 30).month, 0, 1e-12, 'zero');
assert.ok(m.DEVICES.length >= 10); n++;
console.log('chashmal ok', n);
