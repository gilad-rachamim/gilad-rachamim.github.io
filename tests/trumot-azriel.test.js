// תרומות ומעשרות: מילה לא מוכרת מביאה ל"שאלו רב". הרצה: node tests/trumot-azriel.test.js
const assert = require('assert');
const t = require('../assets/trumot-azriel.js');
const cases = [
  ['עגבניות מהגינה', '', 'b'], ['פירות מהשוק', '', 's'], ['תפוחים בסופר', '', 'q'], ['ירקות בלי השגחה', '', 's'],
  ['חנות בלי השגחה', '', 's'], ['נענע בעציץ בבית', '', 'q'], ['עציץ לא נקוב', '', 'q'], ['נענע באדנית', '', 'b'],
  ['לואיזה', '', 'n'], ['עלי גפן', '', 'n'], ['פטריות מהשוק', '', 'n'], ['בננה מחוץ לארץ', '', 'n'], ['לימון ליד העץ', 'tree', 'n'],
  ['מתנה משכן', '', 'd'], ['קטיף תותים', '', 'd'], ['רוזמרין מהגינה', '', 'c'], ['ירקות מערבי', '', 'n'], ['', 'shuk', 's'],
  ['קינואה מהשוק', '', 'q'], ['בלה בלה', 'mine', 'q'], ['אורז', 'shuk', 'q'], ['קפה', '', 'q'], ['עגבניה', '', ''],
];
for (const [q, src, want] of cases) {
  const r = t.decide(q, src);
  assert.strictEqual(r && r.code, want, q + ' / ' + src + ' => ' + (r && r.code));
}
assert.strictEqual(t.decide('', ''), null);
console.log('OK', cases.length);
