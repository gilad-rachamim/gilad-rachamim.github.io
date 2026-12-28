// "אף ליד בלי מסלול" (28.12.2026): שבועי אחרי הסדרה, מיילי המשך לקונים, חסומים והבדיקה היומית. בלי רשת ובלי מיילים.
// הרצה: node tools/test_leads_continue.js
const assert = require('assert');
const { load } = require('./parasha_erka/test_parasha_gs.js');

const tests = [], test = (n, f) => tests.push([n, f]);
const at = (d, h) => `${d}T${String(h || 8).padStart(2, '0')}:00:00+02:00`;
const THU = '2026-12-31';
function setup() {
  const t = load();
  t.when = (iso) => new t.ctx.Date(Date.parse(iso));
  t.now = (iso) => t.at(iso);
  t.lead = (o) => t.add(Object.assign({ 'מקור': 'מתנה: claude', 'שלב בסדרה': 'D14', 'מייל': 'a@x.test', 'נשלח לאחרונה': t.when(at('2026-12-27')) }, o));
  t.dry = (fn) => Array.from(t.ctx[fn](true));
  t.ctx.startBudget_();                                     // בריצה אמיתית dailyNurtureRun_ קובע את התקציב
  return t;
}
const names = (t) => { const tr = t.ctx.tracks_(t.ctx.sheet(t.ctx.SpreadsheetApp.getActive(), t.ctx.CFG.SHEET_LEADS, t.ctx.COLS).getDataRange().getValues(), new t.ctx.Date()); return Object.fromEntries(Object.keys(tr).map((k) => [k, tr[k].name])); };

test('מסלול אחד לכל כתובת זכאית; בלי הסכמה, הוסר וחסום – בלי מסלול', () => {
  const t = setup(); t.now(at(THU));
  t.lead({ 'מייל': 'done@x.test' });
  t.lead({ 'מייל': 'mid@x.test', 'שלב בסדרה': 'D5' });
  t.lead({ 'מייל': 'par@x.test', 'מקור': 'מתנה: parasha', 'שלב בסדרה': 'K2027-01-02' });
  t.lead({ 'מייל': 'fam@x.test', 'מקור': 'כלים: משהו', 'סטטוס': 'כלים', 'הסכמה לדיוור': 'כן – משפחת הכלים', 'שלב בסדרה': '' });
  t.lead({ 'מייל': 'no@x.test', 'הסכמה לדיוור': 'לא' });
  t.lead({ 'מייל': 'gone@x.test', 'הסכמה לדיוור': 'הוסר' });
  t.lead({ 'מייל': 'bl@x.test', 'טלפון': '050-7110541' });
  const bl = t.ctx.sheet(t.ctx.SpreadsheetApp.getActive(), 'חסומים', ['מייל או טלפון']); bl.appendRow(['0507110541']);
  assert.deepStrictEqual(names(t), { 'done@x.test': 'cont', 'mid@x.test': 'series', 'par@x.test': 'parasha', 'fam@x.test': 'cont' });
});

test('שבועי: חמישי בלבד, פעם אחת, עם הסבר והסרה בפעם הראשונה', () => {
  const t = setup(); const row = t.lead({});
  t.now(at('2026-12-30')); assert.strictEqual(t.dry('contWeekly_').length, 0);
  t.now(at(THU)); t.ctx.contWeekly_(false); t.ctx.contWeekly_(false);
  assert.strictEqual(t.sent().length, 1);
  const m = t.sent()[0];
  assert(m.htmlBody.includes('להסרה בלחיצה אחת') && m.htmlBody.includes('?u=') && m.htmlBody.includes('מעכשיו, פעם בשבוע'));
  assert(!m.subject.includes('פרסומת'), m.subject);
  assert.strictEqual(t.cell(row, 'המשך'), 'K2027-01-02');
  assert.strictEqual(t.cell(row, 'שלב בסדרה'), 'D14');
  t.clear(); t.now(at('2027-01-07')); t.ctx.contWeekly_(false);
  assert.strictEqual(t.sent().length, 1);
  assert(!t.sent()[0].htmlBody.includes('מעכשיו, פעם בשבוע'));
});

test('ההצעה: פעם בשלושה שבועות, לפי מי שהוא, ואז "פרסומת"', () => {
  const t = setup(); t.now(at(THU));
  const kit = t.ctx.PARASHA_KITS.filter((k) => k.date === '2027-01-09')[0];
  const offers = [0, 1, 2].map((i) => {
    const k = Object.assign({}, kit, { date: ['2027-01-02', '2027-01-09', '2027-01-16'][i] });
    return /ולמי שרוצה להמשיך/.test(t.ctx.contMail_('דנה', k, [], false, 'u')[1]);
  });
  assert.strictEqual(offers.filter(Boolean).length, 1);
  const r = (src, stage, st) => { const x = t.ctx.COLS.map(() => ''); x[t.ctx.C['מקור']] = src; x[t.ctx.C['שלב']] = stage || ''; x[t.ctx.C['סטטוס']] = st || 'מתנה'; return x; };
  assert(/קורס/.test(t.ctx.nextOffer_([r('מתנה: claude')], 'W').text));
  assert(/39 ₪/.test(t.ctx.nextOffer_([r('מתנה: roe')], 'W').text));
  assert(/290/.test(t.ctx.nextOffer_([r('מתנה: roe', 'קנה קטן', 'קנה')], 'W').text));
  assert.strictEqual(t.ctx.nextOffer_([r('מתנה: claude', 'קנה גדול', 'קנה')], 'W'), null);
});

test('קונים: 6 מיילים בימים 16–36, ואז השבועי', () => {
  const t = setup(); t.now(at('2027-01-03'));
  const row = t.lead({ 'מייל': 'b@x.test', 'סטטוס': 'קנה', 'שלב': 'קנה קטן', 'שלב בסדרה': 'B4', 'נשלח לאחרונה': t.when(at('2027-01-02')) });
  const days = [];
  for (let i = 0; i < 40; i++) {
    const d = new Date(Date.parse('2027-01-03') + i * 864e5).toISOString().slice(0, 10);
    t.now(at(d)); if (t.ctx.isShabbatOrHoliday(new t.ctx.Date())) continue;
    const n = t.sent().length; t.ctx.buyerFollow_(false); if (t.sent().length > n) days.push(i + 8);
  }
  assert.strictEqual(days.length, 6, days.join());
  assert(days[0] >= 16 && days[5] >= 36 && days[5] <= 40, days.join());
  assert(t.sent().every((m) => m.htmlBody.includes('?u=')));
  assert.strictEqual(new Set(t.sent().map((m) => m.subject)).size, 6);
  assert(/^F6\|/.test(t.cell(row, 'המשך קונים')));
  Object.keys(t.ctx.BUYER_INFO).forEach((s) => [2, 5].forEach((n) => assert(/href=/.test(t.ctx.followMail_(s, n, [])[1]), s + ' F' + n + ' בלי קישור')));
  assert.strictEqual(names(t)['b@x.test'], 'cont');
});

test('בדיקה יומית: מי שזכאי ולא קיבל 10 ימים מדווח', () => {
  const t = setup(); t.now(at(THU));
  t.lead({ 'מייל': 'old@x.test', 'תאריך': t.when(at('2026-12-01')), 'נשלח לאחרונה': t.when(at('2026-12-10')) });
  t.lead({ 'מייל': 'ok@x.test' });
  const d = t.ctx.sheet(t.ctx.SpreadsheetApp.getActive(), t.ctx.CFG.SHEET_LEADS, t.ctx.COLS).getDataRange().getValues();
  assert.deepStrictEqual(Array.from(t.ctx.trackAudit_(d, new t.ctx.Date()).stuck), ['old@x.test']);
  assert(t.ctx.trackDigest_(d).includes('old@x.test'));
});

let ok = 0;
for (const [n, f] of tests) { try { f(); ok++; console.log('PASS ', n); } catch (e) { console.log('FAIL ', n, '\n', e.stack.split('\n').slice(0, 6).join('\n')); } }
console.log(`${ok}/${tests.length} passed`);
process.exit(ok === tests.length ? 0 : 1);
