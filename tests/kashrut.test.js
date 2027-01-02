const assert = require('assert');
const k = require('../assets/kashrut.js');
const e = {};
for (const [id, f] of Object.entries(k.SRC)) e[id] = require('../assets/' + f + '.js');
const cases = [['נפל חלב לסיר בשרי', 'basar'], ['תנור', 'hech'], ['כוס זכוכית', 'tvila'], ['חסה', 'tolaim'], ['לימון מהגינה', 'trumot'],
  ['הפרשת חלה', 'challah'], ['טבילת כלים', 'tvila'], ['מה מברכים על בננה', 'bracha']];
for (const [q, want] of cases) assert.ok(k.route(q, e).includes(want), q + ' -> ' + k.route(q, e));
for (const q of ['זזז', 'מחשב', 'מסעדה', 'גלידה', 'מה', '']) assert.deepStrictEqual(k.route(q, e), [], q);
console.log('test OK ' + (cases.length + 6));
