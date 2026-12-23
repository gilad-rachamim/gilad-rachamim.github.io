// טבילת כלים: ההתאמה לא מחזירה פסק של כלי אחר. הרצה: node tests/tvila.test.js
const assert = require('assert');
const t = require('../assets/tvila.js');
const first = q => (t.find(q)[0] || [])[0];
const cases = {
  'קומקום': 'קומקום חשמלי', 'קומקום פלסטיק': 'קומקום חשמלי', 'האם צריך לטבול טוסטר': 'טוסטר', 'סיר': 'כלי מתכת', 'סיר לחץ': 'כלי מתכת',
  'כוס זכוכית': 'כלי זכוכית', 'כוס פלסטיק': 'כלי פלסטיק', 'בקבוק פלסטיק': 'כלי פלסטיק', 'כף עץ': 'כלי עץ', 'מגש עץ': 'כלי עץ',
  'כוס חרסינה': 'פורצלן וחרסינה', 'מחבת טפלון': 'כלי מתכת', 'תבנית תנור': 'תבנית ורשת של תנור', 'קרש חיתוך': 'כלי עץ',
  'מקציף': 'מקציף חלב', 'מכונת קפה': 'מכונת קפה', 'פלטה': 'פלטה של שבת', 'מסננת תה': undefined, 'מגרדת': undefined,
};
for (const [q, want] of Object.entries(cases)) assert.strictEqual(first(q), want, q + ' => ' + first(q));
assert.ok(t.blessing(1).endsWith('כְּלִי') && t.blessing(2).endsWith('כֵּלִים'));
console.log('OK', Object.keys(cases).length);
