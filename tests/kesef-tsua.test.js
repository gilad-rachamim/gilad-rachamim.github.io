// node tests/kesef-tsua.test.js
const assert = require('assert'); const m = require('../assets/kesef-tsua.js'); let n = 0;
function near(a, b, t, s) { n++; assert.ok(Math.abs(a - b) <= t, `${s}: ${a} != ${b}`); }
near(m.cagr(100, 200, 10), 0.0717735, 1e-6, '100->200 10y');      // 2^(0.1)-1
near(m.cagr(1000, 1000, 5), 0, 1e-12, 'flat');
near(m.cagr(100, 50, 2), Math.sqrt(0.5) - 1, 1e-12, 'loss');
let r = m.calc({ start: 100000, end: 150000, years: 5, infl: 0, tax: 25 });
near(r.total, 0.5, 1e-12, 'total'); near(r.tax, 12500, 1e-9, 'tax no inflation'); near(r.net, 137500, 1e-9, 'net');
r = m.calc({ start: 100000, end: 150000, years: 5, infl: 3, tax: 25 });
near(r.realGain, 150000 - 100000 * Math.pow(1.03, 5), 1e-6, 'real gain'); near(r.tax, 0.25 * r.realGain, 1e-6, 'tax on real gain');
near(r.real, 1.0844 / 1.03 - 1 + 0, 0.01, 'real cagr approx');
r = m.calc({ start: 100000, end: 110000, years: 5, infl: 5, tax: 25 }); near(r.tax, 0, 1e-12, 'no tax when real loss');
assert.strictEqual(m.calc({ start: 0, end: 5, years: 3 }), null); assert.strictEqual(m.calc({ start: 5, end: 5, years: 0 }), null); n += 2;
console.log('tsua ok', n);
