// בדיקה יבשה לסדרת "30 שאלות לפגישה ראשונה" (slug sheelot) ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_sheelot_series.js
const assert = require('assert');
const { load } = require('./parasha_erka/test_parasha_gs.js');
const SRC = 'מתנה: sheelot';
const tests = [], test = (n, f) => tests.push([n, f]);
const day = (d, h = 10) => `2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00+02:00`;
const JOIN = (n) => `https://hakelim.com/kelim/shiduchim/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m${n}#join`;
const common = (m, n) => {
  assert(m.htmlBody.includes(JOIN(n)), 'join link m' + n);
  assert(m.htmlBody.includes('עוד לא ברשימת הפתיחה של "קשר לחיים"?'), 'join title');
  assert(m.htmlBody.includes('כבר הצטרפתם? תודה רבה, אין צורך לעשות דבר.'), 'join small line');
  assert(m.htmlBody.includes('?u='), 'unsubscribe link');
  assert(!/^פרסומת/.test(m.subject), 'no ad label');
  assert(!/(^|[ >"])ה?רב([ <.,])|סגולה/.test(m.htmlBody.replace(/https?:\/\/\S+/g, '')), 'no forbidden words');
  assert(m.htmlBody.indexOf(JOIN(n)) < m.htmlBody.indexOf('?u='), 'join before footer');
};

test('מייל מיידי: נושא, פתיחה, כפתור עם utm לפני העוגן, בלוק הצטרפות והסרה', () => {
  const t = load(); t.at(day(7));
  assert.strictEqual(t.post('a@x.test', { 'מקור': SRC }), 'ok');
  assert.strictEqual(t.sent().length, 1);
  const m = t.sent()[0];
  assert.strictEqual(m.subject, '30 השאלות שלך לפגישה ראשונה 🎁');
  assert(m.htmlBody.includes('https://hakelim.com/kelim/matanot/30-sheelot/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m0#matana'));
  assert(m.htmlBody.includes('לא שואלים את כולן: בוחרים שתיים או שלוש'));
  common(m, 0);
});

test('ליד בלי מייל (טלפון בלבד): נשמר בלי שגיאה ובלי מייל', () => {
  const t = load(); t.at(day(7));
  assert.strictEqual(t.ctx.doPost({ parameter: { 'שם': 'דנה', 'טלפון': '0521234567', 'email': '', 'מקור': SRC, 'מאשר/ת קבלת עדכונים': 'כן' } }).getContent(), 'ok');
  assert.strictEqual(t.sent().length, 0);
  assert.strictEqual(t.cell(2, 'מקור'), SRC);
});

test('סדרה: 4 מיילים בארבעה ימים, אחר כך נגמר בלי שגיאה ובלי "dailyMail חסר"', () => {
  const t = load(); t.at(day(7)); t.post('a@x.test', { 'מקור': SRC }); t.clear();
  const subj = [];
  [8, 9, 10, 14, 15, 16].forEach((d, i) => {
    t.at(day(d)); t.ctx.dailyNurture();
    if (i < 4) { assert.strictEqual(t.sent().length, i + 1, 'day ' + d); }
  });
  assert.strictEqual(t.sent().length, 4, 'exactly 4 series mails');
  t.sent().forEach((m, i) => { common(m, i + 1); subj.push(m.subject); });
  assert.deepStrictEqual(subj, ['מתנה נוספת: כרטיס שידוכים מעוצב', 'מה כותבים בהודעה הראשונה? 3 נוסחים מוכנים', 'תמונה טובה לכרטיס, ישר מהטלפון', 'מהפגישה הראשונה ועד החופה: ליווי בחינם']);
  assert(t.sent()[2].htmlBody.includes('התמונה נשארת אצלכם במכשיר'));
  assert.strictEqual(t.cell(2, 'שלב בסדרה'), 'D4');
  assert.strictEqual(t.cell(2, 'מייל הבא'), '');
  assert(!/dailyMail חסר/.test(t.log()), t.log());
  assert.deepStrictEqual(Array.from(t.ctx.giftSeries_(true)), []);   // שלב 5: אין מועמדים
  assert.strictEqual(t.ctx.dailyMail_('sheelot', 'D5', 'x'), null);
});

test('דף קיים (kelim): שלבים 1 ו-14 כמו קודם, והסדרה נגמרת ב-14', () => {
  const t = load(); const c = t.ctx;
  const a = c.dailyMail_('kelim', 'D1', 'דנה'), z = c.dailyMail_('kelim', 'D14', 'דנה');
  assert(a && a[0] && a[1].length > 100);
  assert(z && z[0] && z[1].includes('wa.me'));
  assert(!JSON.stringify(a + z).includes('sheelot'));
  assert.strictEqual(c.seriesLen_('kelim'), 14); assert.strictEqual(c.seriesLen_('claude'), 14);
  ['roe', 'orchei-din', 'esek', 'kelim', 'claude', 'mohel-kurs'].forEach((s) => { assert(c.hasSeries_(s), s); assert.strictEqual(c.seriesLen_(s), c.DAILY.plan[s].length); });
  assert(!c.hasSeries_('לא-קיים'));
  t.at(day(8)); t.add({ 'מקור': 'מתנה: kelim', 'מייל': 'k@x.test' });
  assert.deepStrictEqual(Array.from(c.giftSeries_(true)), ['2:kelim:D1']);
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  - ' + n); } catch (e) { fail++; console.log('FAIL - ' + n + '\n' + (e.stack || e)); } }
console.log((tests.length - fail) + '/' + tests.length + ' passed');
process.exit(fail ? 1 : 0);
