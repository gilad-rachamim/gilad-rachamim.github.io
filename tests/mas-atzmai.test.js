// node tests/mas-atzmai.test.js
const assert = require('assert');
const m = require('../assets/kesef-mas-atzmai.js');
let n = 0;
function near(a, b, tol, name) { n++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b} (±${tol})`); }

// 1. הדוגמה הרשמית של ביטוח לאומי: 36,000 לרבעון -> בסיס 34,690, תשלום 3,864 לרבעון
const b = m.bituach(144000);
near(b.base, 34690.3 * 4, 3, 'btl base');
near(b.ni + b.health, 3864 * 4, 4, 'btl total');
// 2. אותו רווח, מס הכנסה בחישוב ידני: 8,412 + 5,124 + 3,608.2 - 6,534 = 10,610
let r = m.calc({ profit: 144000, points: 2.25 });
near(r.tax, 10610, 4, 'tax 144k');
near(r.netAfterTax, 144000 - 10610 - 15456, 8, 'net 144k');
// 3. רווח נמוך: מתחת לסף המס. 60,000 -> בסיס 58,637; מס 0
r = m.calc({ profit: 60000, points: 2.25 });
near(r.niBase, 60000 / (1 + 0.52 * 0.0447), 0.5, 'base 60k');
near(r.tax, 0, 0.01, 'tax 60k');
near(r.ni + r.health, r.niBase * 0.077, 0.5, 'ni 60k');
// 4. הכנסה מזערית
r = m.calc({ profit: 20000, points: 2.25 });
near(r.niBase, 41304, 0.5, 'min base');
// 5. 100,000: בסיס = (100000+0.52*92436*0.0836)/1.066716
r = m.calc({ profit: 100000, points: 2.25 });
const base = (100000 + 0.52 * 92436 * 0.0836) / 1.066716;
const ni = 92436 * 0.0447 + (base - 92436) * 0.1283;
const taxable = 100000 - 0.52 * ni;
near(r.niBase, base, 0.5, 'base 100k');
near(r.tax, Math.max(0, 8412 + (taxable - 84120) * 0.14 - 6534), 1, 'tax 100k');
// 6. 800,000: תקרת ביטוח לאומי ומס יסף
r = m.calc({ profit: 800000, points: 2.25 });
const niCap = 92436 * 0.0447 + (622920 - 92436) * 0.1283;
near(r.niBase, 622920, 0.5, 'cap base');
near(r.ni, niCap, 1, 'cap ni');
const tx = 800000 - 0.52 * niCap;
const gross = 8412 + 5124 + 107280 * 0.20 + 73200 * 0.31 + 259080 * 0.35 + (tx - 560280) * 0.47 + Math.max(0, tx - 721560) * 0.03;
near(r.tax, gross - 6534, 1, 'tax 800k');
// 7. מדרגות בקצוות
near(m.incomeTax(84120), 8412, 0.01, 'edge 1');
near(m.incomeTax(228000), 8412 + 5124 + 21456, 0.01, 'edge 3');
near(m.incomeTax(821560) - m.incomeTax(721560), 50000, 0.01, 'surtax 50%');
// 8. אישה עם 4.75 נקודות משלמת פחות בדיוק בשווי 2 נקודות
const man = m.calc({ profit: 200000, points: 2.75 }), mom = m.calc({ profit: 200000, points: 4.75 });
near(man.tax - mom.tax, 5808, 0.01, 'points');
// 9. פנסיה: ניכוי עד 11%, זיכוי לא עולה על 35% מ-11,640, והתשלום יורד
const no = m.calc({ profit: 200000, points: 2.25 }), pen = m.calc({ profit: 200000, points: 2.25, pension: 33000 });
assert.ok(pen.pensionDeduction <= 22000.01); n++;
assert.ok(pen.pensionCredit <= 11000 * 0.35 + 0.01); n++;
assert.ok(pen.total < no.total - 5000, 'pension saves'); n++;
near(pen.net, pen.profit - pen.total - 33000, 0.01, 'net with pension');
// 10. החלוקה שנבחרה טובה לפחות כמו "הכול ניכוי" ו"הכול זיכוי"
const big = m.calc({ profit: 400000, points: 2.25, pension: 50000 });
near(big.pensionDeduction, 25608, 70, 'max deduction');
near(big.pensionCredit, 11640 * 0.35, 0.01, 'max credit');
// 11. קרן השתלמות: תקרה 13,203, לא משנה ביטוח לאומי
const k = m.calc({ profit: 400000, points: 2.25, keren: 20000 }), k0 = m.calc({ profit: 400000, points: 2.25 });
near(k.kerenDeduction, 13202.9, 1, 'keren cap');
near(k.ni, k0.ni, 0.01, 'keren no ni');
assert.ok(k0.taxable > 301200 && k.taxable > 301200); n++;
near(k0.total - k.total, 13202.9 * 0.35, 2, 'keren saving (35% bracket)');
// 12. אפס ושלילי
assert.strictEqual(m.calc({ profit: 0 }).total, 0); n++;
assert.strictEqual(m.calc({ profit: -5, points: 2 }).total, 0); n++;
// 13. התשלום והנטו עולים עם הרווח (בלי קפיצות הפוכות)
let prev = -1;
for (let p = 45000; p <= 900000; p += 5000) { const x = m.calc({ profit: p, points: 2.25 }); assert.ok(x.netAfterTax > prev, 'monotonic at ' + p); prev = x.netAfterTax; }
n++;
console.log('OK', n, 'checks');
for (const p of [60000, 100000, 144000, 200000, 400000, 800000]) {
  const x = m.calc({ profit: p, points: 2.25 }), mb = m.maxBenefit(p, 2.25);
  console.log(p, 'tax', Math.round(x.tax), 'ni', Math.round(x.ni), 'health', Math.round(x.health), 'net/m', Math.round(x.netAfterTax / 12), 'maxDep', Math.round(mb.pension), Math.round(mb.keren), 'save', Math.round(mb.saving));
}

// 14. שכיר ועצמאי, יישוב, תרומות, מקדמות
let k2 = 0;
function eq(a, b, tol, name) { k2++; assert.ok(Math.abs(a - b) <= tol, `${name}: ${a} != ${b}`); }
// משכורת 120,000 תופסת את כל המדרגה המופחתת: העסק משלם 18% על הבסיס
const s = m.calc({ profit: 60000, salary: 120000, points: 2.25 });
const sb = 60000 / (1 + 0.52 * 0.1283);
eq(s.niBase, sb, 0.5, 'base with salary');
eq(s.ni + s.health, sb * 0.18, 0.5, 'biz ni with salary');
eq(s.salaryNi + s.salaryHealth, 92436 * 0.0427 + (120000 - 92436) * 0.1217, 0.5, 'employee ni');
const tAll = 120000 + 60000 - 0.52 * sb * 0.1283;
eq(s.tax, 8412 + 5124 + (tAll - 120720) * 0.20 - 6534, 1, 'combined tax');
eq(s.salaryTax, 8412 + (120000 - 84120) * 0.14 - 6534, 1, 'salary tax');
eq(s.bizTax, s.tax - s.salaryTax, 0.01, 'biz tax');
eq(s.bizTotal + s.salaryTotal, s.total, 0.01, 'split sums');
// משכורת 40,000: נשארות 52,436 במדרגה המופחתת
const s2 = m.calc({ profit: 100000, salary: 40000, points: 2.25 });
const x2 = (100000 + 0.52 * 52436 * 0.0836) / 1.066716;
eq(s2.niBase, x2, 0.5, 'partial low band');
eq(s2.ni, 52436 * 0.0447 + (x2 - 52436) * 0.1283, 0.5, 'partial ni');
// משכורת מעל התקרה: אין ביטוח לאומי על העסק; ושתי ההכנסות לא עוברות את התקרה
eq(m.calc({ profit: 100000, salary: 700000 }).niBase, 0, 0.01, 'above cap');
eq(m.calc({ profit: 500000, salary: 400000 }).niBase, 222920, 0.5, 'shared cap');
// יישוב: 20% עד 267,840, לא יותר מהמס
const y = m.calc({ profit: 400000, points: 2.25, settleRate: 0.2, settleCap: 267840 }), y0 = m.calc({ profit: 400000, points: 2.25 });
eq(y0.tax - y.tax, 53568, 0.01, 'settlement');
eq(m.calc({ profit: 90000, points: 2.25, settleRate: 0.2, settleCap: 267840 }).tax, 0, 0.01, 'no negative tax');
// תרומות: מתחת ל-207 אין; 35%; תקרה 30% מההכנסה החייבת
eq(m.calc({ profit: 200000, points: 2.25, donation: 200 }).donationCredit, 0, 0.01, 'don min');
eq(m.calc({ profit: 200000, points: 2.25, donation: 1000 }).donationCredit, 350, 0.01, 'don');
const big2 = m.calc({ profit: 400000, points: 2.25, donation: 200000 });
eq(big2.donationCredit, 0.35 * 0.3 * big2.taxable, 0.5, 'don cap');
// מקדמות
const adv = m.calc({ profit: 200000, points: 2.25, advTax: 30000, advNi: 10000 });
eq(adv.dueTax, adv.bizTax - 30000, 0.01, 'adv tax');
eq(adv.dueNi, adv.ni + adv.health - 10000, 0.01, 'adv ni');
// רציפות עם משכורת
let pr = -1;
for (let p = 1000; p <= 700000; p += 3000) { const z = m.calc({ profit: p, salary: 100000, points: 2.25 }); assert.ok(z.netAfterTax > pr, 'mono salary ' + p); pr = z.netAfterTax; }
// יישובים: הקובץ תקין
global.window = {}; require('../assets/kesef-mas-atzmai-yishuvim.js');
const yl = window.MasAtzmaiYishuvim; assert.strictEqual(yl.length, 491);
assert.deepStrictEqual(yl.find(r => r[0] === 'שדרות').slice(1), [20, 267840]);
delete global.window;
console.log('OK', k2, 'extra checks');
console.log('EX', JSON.stringify([s.salaryTotal, s.bizTax, s.ni + s.health, s.bizTotal, s.net / 12].map(Math.round)));
