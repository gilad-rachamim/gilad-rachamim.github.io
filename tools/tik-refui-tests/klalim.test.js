// בדיקות לכללי קריאת מסמך. כל המסמכים, השמות והמספרים כאן בדויים. הרצה: node tools/tik-refui-tests/klalim.test.js
'use strict';
const assert = require('assert');
const K = require('../../assets/tik-refui-klalim.js');
let n = 0, failed = 0;
function test(name, fn) {
  n++;
  try { fn(); } catch (e) { failed++; console.log('נכשל: ' + name + '\n  ' + e.message.split('\n').join('\n  ')); }
}
const drug = (r, name) => r.drugs.find(d => d.name.toLowerCase() === name.toLowerCase());

const PSYCHIATRY = `מרפאה פסיכיאטרית - סיכום ביקור
תאריך לידה: 01/01/1970
תאריך ביקור: 10:20 04/03/2031
תאריך הדפסה: 11:00 09/03/31
מהלך:
מדווח על שיפור חלקי בשינה.
סטטוס מנטלי:
ערני, אפקט תואם, ללא אובדנות.
טיפול תרופתי:
Cymbalta 30mg בבוקר
Lamictal 25 מ"ג בערב
דיון והמלצות:
העלאה ל-Cymbalta 60 mg.
להמשיך Lamictal 25 מ"ג.
להפסיק Ambien.
להתחיל מלטונין 2 מ"ג לפני השינה.
מעקב בעוד 6 שבועות.
ד"ר פלונית בדויה, מומחית בפסיכיאטריה
מ.ר: 00000`;

test('פסיכיאטר: סוג, תאריך ביקור (לא לידה ולא הדפסה), רופאה', () => {
  const r = K.extract(PSYCHIATRY);
  assert.strictEqual(r.type, 'psychiatry');
  assert.strictEqual(r.date, '2031-03-04');
  assert.strictEqual(r.doctor, 'ד"ר פלונית בדויה');
});
test('פסיכיאטר: תרופות, מינון חדש ושינוי', () => {
  const r = K.extract(PSYCHIATRY);
  assert.deepStrictEqual(drug(r, 'Cymbalta'), { name: 'Cymbalta', dose: '60 מ״ג', change: 'up' });
  assert.deepStrictEqual(drug(r, 'Lamictal'), { name: 'Lamictal', dose: '25 מ״ג', change: 'continue' });
  assert.strictEqual(drug(r, 'Ambien').change, 'stop');
  assert.deepStrictEqual(drug(r, 'מלטונין'), { name: 'מלטונין', dose: '2 מ״ג', change: 'start' });
});
test('פסיכיאטר: סעיפים, מה הוחלט ומתי הלאה', () => {
  const r = K.extract(PSYCHIATRY);
  assert.deepStrictEqual(r.sections.map(s => s.head), ['מהלך', 'סטטוס מנטלי', 'טיפול תרופתי', 'דיון והמלצות'].filter(h => r.sections.some(s => s.head === h)));
  assert.ok(r.sections.length >= 3);
  assert.ok(r.decided.includes('להפסיק'));
  assert.ok(/בעוד 6 שבועות/.test(r.next));
});
test('"מ- ... ל-" לוקח את המינון החדש; הפחתה', () => {
  const r = K.extract('המלצות:\nהפחתה של Topamax מ-150 mg ל-75 mg');
  assert.deepStrictEqual(drug(r, 'Topamax'), { name: 'Topamax', dose: '75 mg'.replace('mg', 'מ״ג'), change: 'down' });
});
test('שם גנרי בסוגריים לא נספר פעמיים; רגישות לא נספרת', () => {
  const r = K.extract('רגישות לתרופות: Augmentin\n\nהמלצות:\nלהמשיך Lipitor (Atorvastatin) 20 mg');
  assert.deepStrictEqual(r.drugs.map(d => d.name), ['Lipitor']);
  assert.strictEqual(r.drugs[0].dose, '20 מ״ג');
});

const PSYCHOLOGY = `סיכום פגישה - טיפול פסיכולוגי
תאריך הפגישה: 7.2.31
מטפלת: ליאם דמיונית
מהלך הפגישה:
בפגישה עסקנו בחזרה לשגרה.
מטרות הטיפול:
1. לצאת מהבית פעם ביום
2. שינה סדירה
משימות לפגישה הבאה:
- תרגול נשימה
- יומן מחשבות
הפגישה הבאה בעוד שבועיים`;

test('טיפול בשיחה: סוג, תאריך, מטפלת בלי תואר, מטרות ומשימות', () => {
  const r = K.extract(PSYCHOLOGY);
  assert.strictEqual(r.type, 'psychology');
  assert.strictEqual(r.date, '2031-02-07');
  assert.strictEqual(r.doctor, 'ליאם דמיונית');
  assert.deepStrictEqual(r.goals, ['לצאת מהבית פעם ביום', 'שינה סדירה']);
  assert.strictEqual(r.tasks[0], 'תרגול נשימה');
  assert.ok(/שבועיים/.test(r.next));
  assert.deepStrictEqual(r.drugs, []);
});
test('חתימה "שם, תפקיד" בלי תואר', () => {
  const r = K.extract('טיפול רגשי\n3 במאי 2031\nתוכן\nנועם בדוי, עו"ס קליני');
  assert.strictEqual(r.doctor, 'נועם בדוי');
  assert.strictEqual(r.date, '2031-05-03');
});

const PHYSICAL = `מרכז רפואי לדוגמה
8.9.2031
תאריך הדפסה: 12:00 10/09/31
אורתופדיה - ד"ר ארז המצאה
בבדיקה - טווח תנועה מוגבל בברך.
צילום ללא שבר.
אבחנות פעילות:
KNEE PAIN
סיכום:
.1 פיזיותרפיה
.2 Arcoxia 90 mg פעם ביום לפי הצורך
.3 ביקורת בעוד 3 חודשים
תאריך ביקור: 09:15 08/09/2031
ד"ר המצאה ארז
מ.ר: 00000
חתימה:`;

test('רפואה גופנית: סוג, תאריך עם שעה לפניו, רופא, תרופה', () => {
  const r = K.extract(PHYSICAL);
  assert.strictEqual(r.type, 'physical');
  assert.strictEqual(r.date, '2031-09-08');
  assert.ok(r.doctor.startsWith('ד"ר') && r.doctor.includes('המצאה'));
  assert.deepStrictEqual(drug(r, 'Arcoxia'), { name: 'Arcoxia', dose: '90 מ״ג', change: '' });
  assert.ok(r.decided === '' || r.decided.includes('פיזיותרפיה'));
  assert.ok(/3 חודשים/.test(r.next));
});
test('אנגלית: continue ומספר כדורים', () => {
  const r = K.extract('CONTINUE TOPAMAX\nARCOXIA 2 TABS DAILY');
  assert.strictEqual(drug(r, 'Topamax').change, 'continue');
  assert.strictEqual(drug(r, 'Arcoxia').dose, '2 כדורים');
});

const REFERRAL = `מס' הפניה : 000
תאריך : 02.04.2031
פרטי הספק: ד"ר גל מומצא
פרטי הזכאי/ת:
תרופות קבועות:
שם התרופה כמות פעמים ימים
30 - X 1.00 LIPITOR 20MG 30TAB
כוחה של הפניה זו יפה מתאריך 05.04.2031 עד תאריך 30.09.2031
ד"ר נכבד/ה,`;

test('הפניה מנהלית: other, תאריך ההפקה, הרופא מ"פרטי הספק", מינון מטבלה', () => {
  const r = K.extract(REFERRAL);
  assert.strictEqual(r.type, 'other');
  assert.strictEqual(r.date, '2031-04-02');
  assert.strictEqual(r.doctor, 'ד"ר גל מומצא');
  assert.deepStrictEqual(r.drugs, [{ name: 'Lipitor', dose: '20 מ״ג', change: '' }]);
});
test('pdf הפוך (סדר חזותי) מתוקן', () => {
  const flipped = 'תאריך ביקור: 04/03/2031\nהמלצות:\nלהמשיך טיפול'.split('\n').map(l => l.split('').reverse().join('').replace(/\d[\d\/]*/g, w => w.split('').reverse().join(''))).join('\n');
  const r = K.extract(flipped);
  assert.strictEqual(r.date, '2031-03-04');
  assert.strictEqual(r.sections[0].head, 'המלצות');
});
test('מילה רגילה שהיא גם תרופה לא נספרת בלי מינון; טקסט ריק', () => {
  assert.deepStrictEqual(K.extract('הותקן בחצר שער ברזל').drugs, []);
  const r = K.extract('');
  assert.deepStrictEqual(r, { type: 'other', date: '', doctor: '', drugs: [], sections: [], decided: '', next: '', goals: [], tasks: [] });
});

const CLINIC_TABLE = `10:20 ,1.5.2031
מעקב
תאריך קבלה: 02/01/2031
תאריך
ביקור מדווח נושא דיווח הערות
15/04/2031
מרפאה פסיכיאטרית
עליה במינון ריספרדל ל-3 מ"ג.
בקורת בעוד 3 שבועות
תרופות
שם תרופה מינון ימים תאריך התחלה תאריך סיום
[FLUVOXAMINE HCL] FAVOXIL 100mg TAB 30 03/02/2031 05/03/2031
1 עד 1 מתוך 1 רשומות
הרופא הרושם: דר זיו בדיוני מ.ר.: 00000`;

test('טבלת מרפאה: תאריך הביקור (לא קבלה ולא טבלת תרופות), "הרופא הרושם", [גנרי] מסחרי', () => {
  const r = K.extract(CLINIC_TABLE);
  assert.strictEqual(r.type, 'psychiatry');
  assert.strictEqual(r.date, '2031-04-15');
  assert.strictEqual(r.doctor, 'ד"ר זיו בדיוני');
  assert.deepStrictEqual(r.drugs.map(d => d.name.toLowerCase()), ['ריספרדל', 'fluvoxamine']);
  assert.strictEqual(drug(r, 'ריספרדל').change, 'up');
  assert.ok(/בעוד 3 שבועות/.test(r.next));
});
test('טופס מעקב: "מדווח:", דיווח / מצב מנטלי / הערכה / תוכנית', () => {
  const r = K.extract('תאריך ביקור: 06/06/2031 מדווח: נטע מומצאת\nדיווח\nישן טוב יותר.\nמצב מנטלי:\nאפקט מלא.\nהערכה:\nשיפור.\nתוכנית:\nיחל ולדוקסן 25 מ"ג.');
  assert.strictEqual(r.doctor, 'נטע מומצאת');
  assert.deepStrictEqual(r.sections.map(s => s.head), ['דיווח', 'מצב מנטלי', 'הערכה', 'תוכנית']);
  assert.deepStrictEqual(drug(r, 'ולדוקסן'), { name: 'ולדוקסן', dose: '25 מ״ג', change: 'start' });
});
test('חותמת בלי תואר, חתימה אחרי "בברכה", ותואר שנשבר ברווח', () => {
  assert.strictEqual(K.extract('מעקב\nרון דמיוני\nאח מומחה בפסיכיאטריה\nמ.ר. 000').doctor, 'רון דמיוני');
  assert.strictEqual(K.extract('לסיכום -\nיש התקדמות.\nבברכה,\nגיל בדוי, מטפל זוגי').doctor, 'גיל בדוי');
  assert.strictEqual(K.extract('בברכה\nד" ר שחר המצאה').doctor, 'ד"ר שחר המצאה');
});
test('נקודה של קיצור (p.o.) לא מנתקת את המינון', () => {
  const r = K.extract('Naproxen ( Naxyn ) p.o. 250 mg x 2 / d');
  assert.deepStrictEqual(r.drugs, [{ name: 'Naproxen', dose: '250 מ״ג', change: '' }]);
});
test('תכשיר משולב בשם מסחרי, וטווח כדורים', () => {
  const r = K.extract('Paracetamol + Codeine ( Rokacet ) 1-2 tabs');
  assert.deepStrictEqual(r.drugs, [{ name: 'Rokacet', dose: '1-2 כדורים', change: '' }]);
});

console.log((n - failed) + '/' + n + ' עברו');
process.exit(failed ? 1 : 0);
