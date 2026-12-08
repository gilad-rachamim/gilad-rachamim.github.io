// מלווה וייבוא: רק מעתיקים, לא דורסים, ולמלווה יוצא רק מה שסומן. נתונים בדויים בלבד.
var assert = require('assert');
var X = require('../../assets/tik-refui-melave.js');
var D = require('../../assets/tik-refui-db.js');
var Z = require('../../assets/tik-refui-merkaz.js');

var today = '2026-12-08';
var store = {
  'kelim-trufot': { meds: [{ n: 'תרופה א', d: '5', t: 'b' }], allerg: 'אין' },
  'kelim-tizkorot': { items: [
    { id: 'ex1', n: 'דוגמה', ex: 1, r: 'd', s: today, times: ['08:00'] },
    { id: 'q1', n: 'לשתות', r: 'd', s: today, e: '2026-12-10', times: ['10:00', '13:00'] },
    { id: 'q2', n: 'עבר', r: 'o', s: '2026-01-01', times: ['10:00'] }
  ] },
  'nefesh-koach': { '2026-12-07': { v: 2 }, '2026-12-08': { v: 4 } }
};
var before = JSON.stringify(store);
var get = function (k) { return store[k] || null; };

var s = D.empty();
var f = X.found(s, get, today);
assert.deepStrictEqual(f.map(function (x) { return [x.id, x.n]; }), [['trufot', 1], ['tizkorot', 2], ['koach', 2]]);
assert.strictEqual(s.meds.length, 0, 'בדיקה לא משנה את התיק');
f.forEach(function (x) { X.bring(s, x.id, get, today); });
assert.strictEqual(X.found(s, get, today).length, 0, 'ייבוא שני לא מכפיל');
assert.strictEqual(JSON.stringify(store), before, 'המקור לא השתנה');
assert.strictEqual(s.logs.length, 2);
assert.strictEqual(s.profile.custom[0].name, 'כוח');

var r = s.profile.rem.own[0];
assert.strictEqual(Z.nextOn(r, '2026-12-10'), '2026-12-10');
assert.strictEqual(Z.nextOn(r, '2026-12-11'), '', 'אחרי תאריך הסיום אין צלצול');
assert.ok(/UNTIL=20261210T235959/.test(Z.rrule(r)));

s.profile.name = 'דני';
s.profile.settings = { mode: 'simple' };
s.events.push({ id: 'e1', date: today, text: 'סוד', doctorIds: [] }, { id: 'e2', date: today, text: 'לשתף', doctorIds: [] });
var empty = X.digest(s, today, {});
assert.deepStrictEqual([empty.parts, empty.name, empty.note], [[], '', '']);
var some = JSON.stringify(X.digest(s, today, { events: ['e2'], week: true }));
assert.ok(some.indexOf('לשתף') > 0 && some.indexOf('סוד') < 0 && some.indexOf('דני') < 0 && some.indexOf('תרופה א') < 0 && some.indexOf('simple') < 0);

assert.ok(X.week(s, today).length >= 1);
assert.ok(X.facts(s, 0, 1e6).some(function (x) { return x[0] === 'כוח'; }));
console.log('melave ok');
