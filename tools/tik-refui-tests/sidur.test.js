// בדיקות לסידור מסמכים: אזור ותאריך. כל הטקסטים והשמות בדויים. הרצה: node tools/tik-refui-tests/sidur.test.js
'use strict';
const assert = require('assert');
const K = require('../../assets/tik-refui-klalim.js');
let n = 0, failed = 0;
function test(name, fn) {
  n++;
  try { fn(); } catch (e) { failed++; console.log('נכשל: ' + name + '\n  ' + e.message); }
}
const area = (text, name) => K.classify(text, name || 'scan.pdf').area;
const PSY = 'מרפאה פסיכיאטרית - סיכום ביקור\nסטטוס מנטלי:\nאפקט תואם, ללא אובדנות.\nהמלצות: מעקב אצל פסיכיאטר';
const BODY = 'מרפאה אורתופדית - דוגמה\nבדיקה גופנית: טווחי תנועה מלאים בברך.\nהמלצות: פיזיותרפיה';

test('נפש, עם סיבה', () => { const r = K.classify(PSY, 'a.pdf'); assert.strictEqual(r.area, 'nefesh'); assert.ok(r.why); });
test('גוף', () => assert.strictEqual(area(BODY), 'guf'));
test('ועדה גוברת על מונחים פסיכיאטריים', () => { const r = K.classify('ועדה רפואית - דוגמה\n' + PSY, 'a.pdf'); assert.strictEqual(r.area, 'vaadot'); assert.strictEqual(r.why, 'ועדה רפואית'); });
test('ועדה לפי שם הקובץ', () => assert.strictEqual(area('', 'אגף_השיקום_דוגמה.pdf'), 'vaadot'));
test('מרשם בראש המסמך', () => assert.strictEqual(area('מרשם - דוגמה\nשם התרופה ומינון כפי שנרשם על ידי הרופא'), 'trufot'));
test('שלוש תרופות בלי כותרות סיכום', () => assert.strictEqual(area('רשימה לדוגמה\nCymbalta 30mg\nLamictal 25mg\nNurofen 400mg'), 'trufot'));
test('טקסט לא ברור', () => assert.strictEqual(area('שלום רב, זה מכתב כללי לדוגמה בלי שום מונח מיוחד בכלל'), 'iyun'));
test('שם קובץ חד-משמעי בלי טקסט', () => {
  assert.strictEqual(area('', 'MRI_dugma.jpg'), 'guf');
  assert.strictEqual(area('', 'מרשם דוגמה.jpg'), 'trufot');
  assert.strictEqual(area('', 'פסיכיאטר.pdf'), 'nefesh');
});
test('שם קובץ לא ברור', () => assert.strictEqual(area('', 'IMG_20310301.jpg'), 'iyun'));
test('עברית הפוכה מ-PDF', () => {
  const rev = ['ועדה רפואית - דוגמה', 'סיכום ביקור', 'המלצות'].map(l => l.split('').reverse().join('')).join('\n');
  assert.strictEqual(area(rev), 'vaadot');
});
test('תאריך בשם הקובץ', () => {
  for (const x of ['2031-03-01.pdf', 'dugma 01.03.31.pdf', '20310301.pdf', 'IMG_20310301_102030.jpg', 'Screenshot_20310301-102030.png', 'WhatsApp Image 2031-03-01 at 10.20.30.jpeg']) assert.strictEqual(K.dateFromName(x), '2031-03-01', x);
});
test('מספרים שאינם תאריך', () => {
  for (const x of ['IMG_1234.jpg', '0501234567.pdf', '123456789012.pdf', 'scan.pdf']) assert.strictEqual(K.dateFromName(x), '', x);
});
test('שרשרת התאריך', () => {
  const now = Date.UTC(2031, 5, 1), old = new Date(2031, 0, 5, 12).getTime();
  assert.deepStrictEqual(K.pickDate('תאריך ביקור: 04/03/2031', '2030-01-01.pdf', old, now), { date: '2031-03-04', dateSrc: 'doc' });
  assert.deepStrictEqual(K.pickDate('', '2030-01-01.pdf', old, now), { date: '2030-01-01', dateSrc: 'name' });
  assert.deepStrictEqual(K.pickDate('', 'a.pdf', old, now), { date: '2031-01-05', dateSrc: 'file' });
  assert.deepStrictEqual(K.pickDate('', 'a.pdf', now - 1000, now), { date: '', dateSrc: '' });
});

console.log((n - failed) + '/' + n + ' עברו');
if (failed) process.exit(1);
