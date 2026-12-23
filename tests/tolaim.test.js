// תולעים: ההתאמה לא מחזירה פסק של ירק אחר, ומילה לא מוכרת מביאה ל"שאלו רב". הרצה: node tests/tolaim.test.js
const assert = require('assert');
const t = require('../assets/tolaim.js');
const first = q => (t.find(q)[0] || [])[0];
const SUP = 'ירק מפוקח מחרקים (חסלט, גוש קטיף)';
const cases = {
  'חסה': 'חסה', 'תולעים בחסה': 'חסה', 'איך מנקים חסה מחרקים': 'חסה', 'עלי חסה': 'חסה',
  'חסה חסלט': SUP, 'כוסברה גוש קטיף': SUP, 'תותים': 'תותים', 'איך מנקים תותים': 'תותים', 'תותים טחונים': 'תותים בשייק או טחונים',
  'תולעים בקמח': 'קמח', 'אורז': 'אורז', 'כרוב': 'כרוב', 'כרוב סגול': 'כרוב', 'כרובית': 'כרובית',
  'כרובית קפואה': 'כרובית וברוקולי קפואים', 'ברוקולי קפוא': 'כרובית וברוקולי קפואים', 'ברוקולי': 'ברוקולי', 'עלי גפן': 'עלי גפן',
  'תאנים מיובשות': 'תאנים מיובשות', 'נענע לתה': 'נענע, לואיזה ושיבא לתה', 'בצל ירוק': undefined, 'עדשים': 'עדשים',
  'מלפפון': undefined, 'תותים קפואים': undefined, 'תפוח': undefined, 'אורז בסמטי ויטמין': undefined, 'ארטישוק חסלט': undefined, 'קינואה': undefined, 'חסה במילוי שוקולד': undefined,
};
cases['בצל'] = undefined;
cases['סלק'] = 'מנגולד וסלק עלים';
for (const [q, want] of Object.entries(cases)) assert.strictEqual(first(q), want, q + ' => ' + first(q));
assert.strictEqual(t.find('תולעים').length, 0);
for (const it of t.ITEMS) assert.ok(it[4].startsWith('https://ravazriel.co.il/') && t.CODES[it[2]], it[0]);
console.log('OK', Object.keys(cases).length);
