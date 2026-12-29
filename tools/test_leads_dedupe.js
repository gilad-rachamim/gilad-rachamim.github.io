// בדיקה יבשה למניעת מיילים כפולים לאותה כתובת ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_leads_dedupe.js
const assert = require('assert');
const { load } = require('./parasha_erka/test_parasha_gs.js');

const day = (d, h = 10) => `2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00+02:00`;
const GUIDE = 'עמוד המדריך', GIFT = 'מתנה: orchei-din';
const tests = [], test = (n, f) => tests.push([n, f]);
function setup() {
  const t = load();
  t.when = (iso) => new t.ctx.Date(Date.parse(iso));
  t.guide = (o) => t.add(Object.assign({ 'מקור': GUIDE, 'סטטוס': 'חדש', 'מועד לידה': 'unknown', 'תאריך': t.when(day(1)) }, o));
  t.gift = (o) => t.add(Object.assign({ 'מקור': GIFT, 'תאריך': t.when(day(1)) }, o));
  t.run = (d, h) => { t.at(day(d, h)); t.ctx.dailyNurture(); };
  t.register = (d, h, email, src) => { t.at(day(d, h)); return t.post(email, { 'מקור': src }); };
  return t;
}

test('סדרת הברית: שתי שורות לאותה כתובת – מייל אחד בלבד', () => {
  const t = setup(); const a = t.guide({ 'מייל': 'a@x.test' }), b = t.guide({ 'מייל': 'a@x.test', 'סטטוס': 'חוזר' });
  t.run(7); t.run(7, 16);
  assert.strictEqual(t.sent().length, 1);
  assert.strictEqual(t.cell(b, 'שלב בסדרה'), 'E1');
  assert.strictEqual(t.cell(a, 'שלב בסדרה'), '');
});

test('סדרת הברית: הרשמה חוזרת לא שולחת את E1 שוב, והמרווח לפי כל השורות', () => {
  const t = setup(); t.guide({ 'מייל': 'a@x.test', 'שלב בסדרה': 'E1', 'נשלח לאחרונה': t.when(day(6)) });
  const b = t.guide({ 'מייל': 'a@x.test', 'תאריך': t.when(day(6, 12)) });
  for (const d of [7, 8, 9, 10]) t.run(d);
  assert.strictEqual(t.sent().length, 0);
  t.run(14);                                   // E-6w (7 ימים מההרשמה, 5 ימים מהמייל האחרון)
  assert.strictEqual(t.sent().length, 1);
  assert.strictEqual(t.cell(b, 'שלב בסדרה'), 'E-6w');
});

test('סדרת הברית: E1 לא יוצא ביום שבו יצא מייל אחר לאותה כתובת', () => {
  const t = setup(); t.guide({ 'מייל': 'a@x.test', 'תאריך': t.when(day(6)), 'נשלח לאחרונה': t.when(day(8, 8)) });
  t.run(8); assert.strictEqual(t.sent().length, 0);
  t.run(9); assert.strictEqual(t.sent().length, 1);
});

test('סדרת הברית: שתי כתובות שונות מקבלות כל אחת', () => {
  const t = setup(); t.guide({ 'מייל': 'a@x.test' }); t.guide({ 'מייל': 'b@x.test' });
  t.run(7); assert.strictEqual(t.sent().length, 2);
});

test('סדרת הברית: "לא רלוונטי" בשורה אחת עוצר את הכתובת', () => {
  const t = setup(); t.guide({ 'מייל': 'a@x.test', 'סטטוס': 'לא רלוונטי' }); t.guide({ 'מייל': 'a@x.test', 'סטטוס': 'חוזר' });
  t.run(7); assert.strictEqual(t.sent().length, 0);
});

test('סדרת המתנה: "לא רלוונטי" בשורה אחת עוצר את הכתובת באותו דף', () => {
  const t = setup(); t.gift({ 'מייל': 'g@x.test', 'סטטוס': 'לא רלוונטי' }); t.gift({ 'מייל': 'g@x.test' });
  t.run(7); assert.strictEqual(t.sent().length, 0);
});

test('סדרת המתנה: ארבע שורות – כל שלב פעם אחת, גם אחרי ששורה חדשה סיימה', () => {
  const t = setup(); t.world.props.CONT_ON = '0';                    // השבועי שאחרי הסדרה נבדק ב-test_leads_continue.js
  for (let i = 0; i < 4; i++) t.gift({ 'מייל': 'g@x.test' });
  for (let d = 2; d <= 31; d++) { t.run(d); t.run(d, 16); }
  assert.strictEqual(t.sent().length, 14);                         // הסדרה היומית D1..D14 (מ-3.12)
  assert.strictEqual(new Set(t.sent().map((m) => m.subject)).size, 14);
});

test('סדרת המתנה: הרשמה חוזרת ממשיכה מהשלב שהגיעו אליו', () => {
  const t = setup(); t.gift({ 'מייל': 'g@x.test', 'שלב בסדרה': 'G2' });
  const b = t.gift({ 'מייל': 'g@x.test', 'תאריך': t.when(day(2)) });
  t.run(10); assert.strictEqual(t.cell(b, 'שלב בסדרה'), 'D5');   // G2 = D4 בסדרה היומית (STEP_ALIAS)
});

test('הרשמה חוזרת לאותו דף בתוך שבוע: מייל המתנה יוצא פעם אחת', () => {
  const t = setup();
  t.register(1, 8, 'r@x.test', GIFT); t.register(1, 9, 'R@x.test ', GIFT);
  assert.strictEqual(t.sent().length, 1);
  assert.ok(String(t.cell(3, 'הערות')).includes('כפול, המייל כבר נשלח'));
});

test('הרשמה לדף אחר, או אחרי יותר משבוע: המייל יוצא', () => {
  const t = setup();
  t.register(1, 8, 'r@x.test', GIFT); t.register(1, 9, 'r@x.test', 'מתנה: roe');
  assert.strictEqual(t.sent().length, 2);
  const u = setup(); u.register(1, 8, 'r@x.test', GIFT); u.register(9, 8, 'r@x.test', GIFT);
  assert.strictEqual(u.sent().length, 2);
});

test('שורות "כפול" לא מאריכות את החלון', () => {
  const t = setup();
  t.register(1, 8, 'r@x.test', GIFT); t.at(day(6)); t.post('r@x.test', { 'מקור': GIFT });
  t.at(day(9)); t.ctx.CacheService.getScriptCache().put('rl:r@x.test', '0'); t.post('r@x.test', { 'מקור': GIFT });
  assert.strictEqual(t.sent().length, 2);
});

test('שליחה קודמת שנכשלה לא חוסמת הרשמה חדשה', () => {
  const t = setup(); t.gift({ 'מייל': 'r@x.test', 'הערות': 'מייל נכשל', 'תאריך': t.when(day(1)) });
  t.register(1, 12, 'r@x.test', GIFT); assert.strictEqual(t.sent().length, 1);
});

test('הרשמה חוזרת כשהראשונה עוד ממתינה: יוצא פעם אחת בריצה היומית', () => {
  const t = setup(); t.gift({ 'מייל': 'r@x.test', 'הסכמה לדיוור': 'לא', 'הערות': 'ממתין למייל' });
  t.register(2, 8, 'r@x.test', GIFT); assert.strictEqual(t.sent().length, 0);
  t.run(2, 10); t.run(2, 16); assert.strictEqual(t.sent().length, 1);
});

test('catchUp: שורה ממתינה לא נשלחת אם שורה אחרת קיבלה באיחור בריצה קודמת', () => {
  const t = setup();
  t.gift({ 'מייל': 'r@x.test', 'הסכמה לדיוור': 'לא', 'הערות': 'מייל נשלח באיחור 1.12', 'נשלח לאחרונה': t.when(day(1)) });
  const b = t.gift({ 'מייל': 'r@x.test', 'הסכמה לדיוור': 'לא', 'הערות': 'ממתין למייל' });
  t.run(2); assert.strictEqual(t.sent().length, 0);
  assert.ok(String(t.cell(b, 'הערות')).includes('כפול'));
});

test('kursOnce: ארבע שורות לאותה כתובת – קידום אחד בלבד; הוסר ואחרי 14.12 לא מקבלים', () => {
  const run = (d, rows) => {
    const t = setup(); t.ctx.KURS_ONCE_ON = true; rows.forEach((o) => t.gift(o));
    t.at(day(d, 10)); t.ctx.startBudget_(); t.ctx.kursOnce_(false); t.at(day(d, 16)); t.ctx.startBudget_(); t.ctx.kursOnce_(false); return t.sent().length;
  };
  const four = Array(4).fill({ 'מייל': 'k@x.test' });
  assert.strictEqual(run(14, four), 1);
  assert.strictEqual(run(15, four), 0);
  assert.strictEqual(run(14, [{ 'מייל': 'k@x.test', 'סטטוס': 'לא רלוונטי' }, { 'מייל': 'k@x.test' }]), 0);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('PASS  ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + (e.stack || e.message).split('\n').slice(0, 6).join('\n      ')); }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
