// בדיקה יבשה למשפך הפרשה בתוך tools/leads-apps-script.gs: טוען את הסקריפט עם תחליפים, בלי רשת ובלי מיילים.
// הרצה: node tools/parasha_erka/test_parasha_gs.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const CODE = fs.readFileSync(process.env.LEADS_GS || path.join(__dirname, '..', 'leads-apps-script.gs'), 'utf8');
const OWNER = 'gilad4049@gmail.com';
const SRC = 'מתנה: parasha';
// שעון ישראל בדצמבר-ינואר: UTC+2
const WED = '2026-12-09T10:00:00+02:00';
const THU = '2026-12-10T10:00:00+02:00';
const THU16 = '2026-12-10T16:00:00+02:00';

function load() {
  const world = { now: Date.parse(THU), mails: [], props: {}, sheets: {}, quota: 1000, logs: [] };
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(world.now); }
    static now() { return world.now; }
  }
  function makeSheet() {
    const rows = [];
    const cell = (r, c, nr = 1, nc = 1) => ({
      getValue: () => (rows[r - 1] || [])[c - 1] || '',
      setValue(v) { while (rows.length < r) rows.push([]); rows[r - 1][c - 1] = v; return this; },
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = (rows[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? '' : v; })),
      setValues(vs) { vs.forEach((row, i) => { while (rows.length < r + i) rows.push([]); row.forEach((v, j) => { rows[r - 1 + i][c - 1 + j] = v; }); }); return this; },
      setNumberFormat() { return this; }
    });
    return {
      rows,
      appendRow: (x) => { rows.push(Array.from(x, (v) => (v === undefined ? '' : v))); },
      setFrozenRows() {}, setRightToLeft() {},
      getLastRow: () => rows.length,
      getRange: cell,
      getDataRange: () => ({ getValues: () => rows.map((r) => Array.from({ length: 18 }, (_, i) => (r[i] === undefined ? '' : r[i]))) })
    };
  }
  const ss = {
    getSheetByName: (n) => world.sheets[n] || null,
    insertSheet: (n) => (world.sheets[n] = makeSheet()),
    getUrl: () => 'https://sheet.invalid/'
  };
  function formatDate(d, tz, f) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(new Date(d.getTime())).forEach((x) => { p[x.type] = x.value; });
    const u = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
    const map = { u: String(u), H: String(Number(p.hour)), d: String(Number(p.day)), M: String(Number(p.month)), 'yyyy-MM-dd': `${p.year}-${p.month}-${p.day}`, 'd.M': `${Number(p.day)}.${Number(p.month)}`, 'dd.MM.yyyy': `${p.day}.${p.month}.${p.year}` };
    if (!(f in map)) throw new Error('unknown format ' + f);
    return map[f];
  }
  let uid = 0;
  const cache = {};
  const ctx = {
    Date: FakeDate,
    SpreadsheetApp: { getActive: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in world.props ? world.props[k] : null), setProperty: (k, v) => { world.props[k] = String(v); } }) },
    Utilities: { formatDate, getUuid: () => (String(++uid).padStart(8, '0') + '-').repeat(4), sleep() {} },
    MailApp: {
      getRemainingDailyQuota: () => world.quota,
      sendEmail: (m) => { world.quota--; world.mails.push(Object.assign({}, m)); }
    },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock() { return true; }, releaseLock() {} }) },
    ContentService: { createTextOutput: (s) => ({ getContent: () => s }) },
    HtmlService: { createHtmlOutput: (s) => s },
    UrlFetchApp: { fetch: () => { throw new Error('network is blocked in tests'); } },
    People: { People: { Connections: { list: () => ({}) }, createContact() {} } },
    Logger: { log() {} }
  };
  vm.createContext(ctx);
  vm.runInContext(CODE, ctx);
  // מתגים חד-פעמיים שתלויים בתאריך – כבויים בבדיקות: קידום הקורס (עד 14.12) והשהיית הסדרות (13.12)
  ctx.KURS_ONCE_ON = false;
  ctx.SERIES_HOLD_DAY = '';

  const C = ctx.C;
  const leads = () => ctx.sheet(ss, ctx.CFG.SHEET_LEADS, ctx.COLS);
  const api = {
    ctx, world,
    at(iso) { world.now = Date.parse(iso); },
    add(o) {
      const r = ctx.COLS.map(() => '');
      const vals = Object.assign({ 'תאריך': new FakeDate(Date.parse('2026-12-06T12:00:00+02:00')), 'שם': 'דנה', 'מקור': SRC, 'הסכמה לדיוור': 'כן', 'סטטוס': 'מתנה', 'טוקן': 'tok' + (++uid) }, o);
      Object.keys(vals).forEach((k) => { assert(k in C, 'unknown column ' + k); r[C[k]] = vals[k]; });
      leads().appendRow(r);
      return leads().getLastRow();
    },
    cell: (row, col) => leads().getRange(row, C[col] + 1).getValue(),
    post(email, extra) { return ctx.doPost({ parameter: Object.assign({ email, 'שם': 'נועם', 'מקור': SRC, 'מאשר/ת קבלת עדכונים': 'כן' }, extra || {}) }).getContent(); },
    // מיילים לנרשמים בלבד (בלי ההתראות לגילעד)
    sent: () => world.mails.filter((m) => m.to !== OWNER),
    toOwner: (re) => world.mails.filter((m) => m.to === OWNER && re.test(m.subject)),
    clear() { world.mails.length = 0; },
    log: () => ((world.sheets[ctx.CFG.SHEET_LOG] || { rows: [] }).rows.map((r) => r[1]).join('\n'))
  };
  return api;
}

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const eq = (a, b, msg) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, msg);

test('חישוב שבוע: ראשון, חמישי, שישי, שבת ומוצאי שבת', () => {
  const t = load(), w = (iso) => t.ctx.parashaWeek_(new t.ctx.Date(Date.parse(iso)));
  eq(w('2026-12-06T07:00:00+02:00'), '2026-12-12');
  eq(w(THU), '2026-12-12');
  eq(w('2026-12-11T23:30:00+02:00'), '2026-12-12');
  eq(w('2026-12-12T09:00:00+02:00'), '2026-12-12');
  eq(w('2026-12-12T19:00:00+02:00'), '2026-12-19');
  eq(w('2026-12-13T00:10:00+02:00'), '2026-12-19');
});

test('יום רביעי: אין משלוח שבועי', () => {
  const t = load(); t.add({ 'מייל': 'a@x.test' }); t.at(WED);
  t.ctx.dailyNurture();
  eq(t.sent().length, 0);
});

test('יום חמישי, dryRun: מדווח בלי לשלוח ובלי לכתוב', () => {
  const t = load(); const row = t.add({ 'מייל': 'a@x.test' });
  const out = t.ctx.dailyNurture(true);
  eq(Array.from(out), [row + ':parasha:K2026-12-12']);
  eq(t.world.mails.length, 0);
  eq(t.cell(row, 'שלב בסדרה'), '');
});

test('יום חמישי: נשלח פעם אחת, מסומן, וריצת 16:00 לא כופלת', () => {
  const t = load(); const row = t.add({ 'מייל': 'a@x.test' });
  t.ctx.dailyNurture();
  eq(t.sent().length, 1);
  const m = t.sent()[0];
  eq(m.subject, 'פרשת מקץ: שולחן השבת מוכן 🕯️');
  assert(m.htmlBody.includes('https://hakelim.com/assets/erka/miketz-5787.pdf'));
  assert(m.htmlBody.includes('https://hakelim.com/shmor/'));
  assert(/https:\/\/wa\.me\/972\d+\?text=[^"]*%D7%9E%D7%A7%D7%A5/.test(m.htmlBody), 'wa gift button with parasha name');
  assert(m.htmlBody.includes('בקשו באהבה') && m.htmlBody.includes('זמני השבת'), 'wa gift box');
  assert(m.htmlBody.includes('?u=tok'), 'unsubscribe link');
  assert(m.htmlBody.includes('להקדיש את דברי התורה של השבוע הבא') && m.htmlBody.includes('מיזם חסד, בלי כוונת רווח'));
  assert(m.htmlBody.includes('נ.ב.') && m.htmlBody.includes('מכירים משפחה'), 'first PS');
  assert(m.htmlBody.includes('קורס חינם: מה אומרים כשהילד לא מקשיב') && m.htmlBody.includes('hadrachat-horim'), 'horut course button');
  assert(m.htmlBody.includes('/matana/parasha/?utm_source=share&utm_medium=email&utm_campaign=parasha'), 'share line');
  eq(t.cell(row, 'שלב בסדרה'), 'K2026-12-12');
  t.at(THU16); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
});

test('אותה כתובת בכמה שורות: מייל אחד; סימון בשורה ישנה חוסם', () => {
  const t = load();
  t.add({ 'מייל': 'a@x.test' }); t.add({ 'מייל': 'A@X.test' });
  t.add({ 'מייל': 'b@x.test', 'שלב בסדרה': 'K2026-12-12' }); t.add({ 'מייל': 'b@x.test' });
  t.ctx.dailyNurture();
  eq(t.sent().map((m) => m.to.toLowerCase()), ['a@x.test']);
});

test('הוסר (גם משורה אחרת), בלי הסכמה, "לא רלוונטי": לא נשלח', () => {
  const t = load();
  t.add({ 'מייל': 'gone@x.test' });
  t.add({ 'מייל': 'gone@x.test', 'מקור': 'מתנה: esek', 'הסכמה לדיוור': 'הוסר' });
  t.add({ 'מייל': 'noconsent@x.test', 'הסכמה לדיוור': 'לא' });
  t.add({ 'מייל': 'closed@x.test', 'סטטוס': 'לא רלוונטי' });
  t.add({ 'מייל': 'click@x.test', 'טוקן': 'clicktoken' });
  t.ctx.doGet({ parameter: { u: 'clicktoken' } });
  t.ctx.dailyNurture();
  eq(t.sent().length, 0);
});

test('חג ביום חמישי ושבת: אין משלוח', () => {
  const t = load(); t.add({ 'מייל': 'a@x.test' });
  t.ctx.HOLIDAYS.push('2026-12-10');
  t.ctx.dailyNurture(); eq(Array.from(t.ctx.parashaWeekly_(false)), []);
  t.at('2026-12-12T10:00:00+02:00'); t.ctx.dailyNurture();
  eq(t.sent().length, 0);
});

test('אין ערכה לשבוע: לא נשלח, התראה אחת לגילעד', () => {
  const t = load(); const row = t.add({ 'מייל': 'a@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.at('2027-01-14T10:00:00+02:00'); t.ctx.dailyNurture();
  t.at('2027-01-14T16:00:00+02:00'); t.ctx.dailyNurture();
  eq(t.sent().length, 0);
  eq(t.toOwner(/חסרה ערכת פרשה לשבת 16\.01\.2027/).length, 1);
  eq(t.cell(row, 'שלב בסדרה'), 'K2026-12-12');
});

test('אין ערכה, dryRun: בלי התראה', () => {
  const t = load(); t.add({ 'מייל': 'a@x.test' });
  t.at('2026-12-17T10:00:00+02:00'); t.ctx.dailyNurture(true);
  eq(t.world.mails.length, 0);
});

test('שבוע חדש: נשלח שוב; הקדשה מלאה בראש המייל בלי הזמנה; נ.ב. מתחלף', () => {
  const t = load(); const row = t.add({ 'מייל': 'a@x.test', 'שלב בסדרה': 'K2026-12-12+F' });
  t.ctx.PARASHA_KITS.push({ date: '2027-01-16', name: 'שבוע בדיקה', pdf: 'https://hakelim.com/assets/erka/test.pdf', dedication: 'לעילוי נשמת <בדיקה>' });
  t.at('2027-01-14T10:00:00+02:00'); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
  const h = t.sent()[0].htmlBody;
  assert(h.indexOf('הערכה השבוע מוקדשת לעילוי נשמת &lt;בדיקה&gt;') > -1 && h.indexOf('מוקדשת') < h.indexOf('שלום'), 'dedication on top, escaped');
  assert(!h.includes('עוד לא הוקדשה'));
  assert(h.includes('שותפים במיזם') && h.includes('/matana/parasha/toda/'), 'second PS');
  eq(t.cell(row, 'שלב בסדרה'), 'K2027-01-16+F');
});

test('ארבעה נ.ב. שונים ומחזוריים, כולם עם utm', () => {
  const t = load(), ps = ['2026-12-12', '2026-12-19', '2026-12-26', '2027-01-02', '2027-01-09'].map((d) => t.ctx.parashaPs_({ date: d }));
  eq(new Set(ps.slice(0, 4)).size, 4); eq(ps[4], ps[0]);
  assert(ps.every((p) => p.includes('utm_source=email')));
});

test('נרשם לפני השבוע הראשון (2.12): מקבל מיד את וישב; ב-3.12 לא שוב; ב-10.12 מקץ פעם אחת, בלי התראה', () => {
  const t = load(); t.at('2026-12-02T08:00:00+02:00'); t.post('early@x.test');
  eq(t.sent().length, 1);
  assert(t.sent()[0].htmlBody.includes('vayeshev-5787.pdf') && t.sent()[0].htmlBody.includes('שבת 5.12'));
  eq(t.cell(2, 'שלב בסדרה'), 'K2026-12-05');
  t.at('2026-12-03T10:00:00+02:00'); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
  t.at(THU); t.ctx.dailyNurture(); t.at(THU16); t.ctx.dailyNurture();
  eq(t.sent().length, 2);
  assert(t.sent()[1].htmlBody.includes('miketz-5787.pdf'));
  eq(t.cell(2, 'שלב בסדרה'), 'K2026-12-12');
  eq(t.toOwner(/חסרה ערכת פרשה/).length, 0);
});

test('"איך היה?": רק בראשון שאחרי שבת הערכה, פעם אחת', () => {
  const t = load(); t.add({ 'מייל': 'a@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.add({ 'מייל': 'A@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.at('2026-12-06T10:00:00+02:00'); t.ctx.dailyNurture(); eq(t.sent().length, 0);       // לפני שבת הערכה
  t.at('2026-12-13T10:00:00+02:00');
  eq(Array.from(t.ctx.dailyNurture(true)).filter((x) => /:F$/.test(x)).length, 1); eq(t.sent().length, 0);
  t.ctx.dailyNurture(); t.at('2026-12-13T16:00:00+02:00'); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
  const m = t.sent()[0];
  eq(m.subject, 'איך היה בשולחן השבת?');
  ['אני קורא הכול', 'השבוע הקרוב עוד פנוי', '/matana/parasha/toda/?utm_source=email', 'מיזם חסד, בלי כוונת רווח', '?u=tok'].forEach((x) => assert(m.htmlBody.includes(x), x));
  t.at('2026-12-20T10:00:00+02:00'); t.ctx.parashaFeedback_(false); eq(t.sent().length, 1);
});

test('"איך היה?": לא לפני יומיים מההרשמה, לא בלי הסכמה, לא להוסר, לא בלי ערכה', () => {
  const t = load();
  t.add({ 'מייל': 'new@x.test', 'שלב בסדרה': 'K2026-12-12', 'תאריך': new t.ctx.Date(Date.parse('2026-12-12T20:00:00+02:00')) });
  t.add({ 'מייל': 'no@x.test', 'שלב בסדרה': 'K2026-12-12', 'הסכמה לדיוור': 'לא' });
  t.add({ 'מייל': 'gone@x.test', 'שלב בסדרה': 'K2026-12-12', 'הסכמה לדיוור': 'הוסר' });
  t.add({ 'מייל': 'nokit@x.test' });
  t.at('2026-12-13T10:00:00+02:00'); eq(Array.from(t.ctx.parashaFeedback_(false)), []);
});

test('הרשמה: מייל מיידי עם PDF, הקדשה ושמירה; בלי "שלושה ימים", בלי "מייל הבא", עם סימון', () => {
  const t = load(); t.at('2026-12-07T12:00:00+02:00');
  eq(t.post('new@x.test'), 'ok');
  eq(t.sent().length, 1);
  const m = t.sent()[0];
  eq(m.subject, 'הערכה שלכם בפנים 🕯️ שולחן השבת לפרשת מקץ');
  assert(m.htmlBody.includes('הדפיסו עוד הערב'));
  assert(/https:\/\/wa\.me\/972\d+\?text=/.test(m.htmlBody) && m.htmlBody.includes('בקשו באהבה'), 'wa gift box in signup mail');
  ['assets/erka/miketz-5787.pdf', 'https://hakelim.com/matana/parasha/toda/?utm_source=email', 'https://hakelim.com/shmor/', '?u='].forEach((s) => assert(m.htmlBody.includes(s), s));
  assert(!/שלושה ימים|מוהל|(^|[ >])רב /.test(m.htmlBody), 'no tutorial / mohel / rav');
  eq(t.cell(2, 'מייל הבא'), '');
  eq(t.cell(2, 'שלב בסדרה'), 'K2026-12-12');
});

test('מייל מיידי דרך SES כשהוא דולק; 500 נופל ל-Gmail, 400 ותקלת רשת לא', () => {
  for (const [code, viaSes, viaMail] of [[0, 1, 0], [500, 0, 1], [400, 0, 0], [null, 0, 0]]) {
    const t = load(); t.at('2026-12-07T12:00:00+02:00');
    const ses = [];
    t.ctx.sesOn_ = () => true;
    t.ctx.sesSend_ = (m) => { if (code === 0) { ses.push(m); return; } const e = new Error('x'); if (code) e.sesCode = code; throw e; };
    try { t.post('ses@x.test'); } catch (e) {}
    eq(ses.length, viaSes); eq(t.sent().length, viaMail);
  }
});

test('הרשמה ביום חמישי 10.12: לא מקבלים את מקץ פעם שנייה', () => {
  const t = load(); t.at('2026-12-10T08:00:00+02:00'); t.post('thu@x.test');
  t.at(THU); t.ctx.dailyNurture(); t.at(THU16); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
});

test('הרשמה בשבוע בלי ערכה: מייל בלי PDF, בלי סימון, התראה אחת', () => {
  const t = load(); t.at('2027-05-31T12:00:00+03:00');   // שבוע רחוק בלי ערכה (ערכות נבנות 3 שבתות מראש)
  t.post('late1@x.test'); t.post('late2@x.test');
  eq(t.sent().length, 2);
  assert(t.sent().every((m) => !m.htmlBody.includes('.pdf') && m.subject === 'נרשמתם לערכת שולחן השבת'));
  eq(t.cell(2, 'שלב בסדרה'), '');
  eq(t.toOwner(/חסרה ערכת פרשה/).length, 1);
});

test('מייל מתנה ממתין: הריצה בחמישי שולחת פעם אחת בלבד ומסמנת', () => {
  const t = load(); const row = t.add({ 'מייל': 'wait@x.test', 'הערות': 'ממתין למייל' });
  t.ctx.dailyNurture(); t.at(THU16); t.ctx.dailyNurture();
  eq(t.sent().length, 1);
  eq(t.cell(row, 'שלב בסדרה'), 'K2026-12-12');
});

test('נרשמי הפרשה לא בסדרות העסקים; ליד עסקי של אותה כתובת ממשיך כרגיל', () => {
  const t = load(); t.at('2026-12-23T10:00:00+02:00');
  t.add({ 'מייל': 'only@x.test' });
  eq(Array.from(t.ctx.giftSeries_(true)), []);
  eq(Array.from(t.ctx.dailyNurture(true)), []);
  const biz = t.add({ 'מייל': 'both@x.test', 'מקור': 'מתנה: esek' });
  t.add({ 'מייל': 'both@x.test' });                 // שורת פרשה חדשה יותר לא חוסמת את הסדרה העסקית
  eq(Array.from(t.ctx.giftSeries_(true)), [biz + ':esek:D1']);   // מ-3.12 הסדרה היומית (D1..D14) במקום G1
  t.ctx.dailyNurture();
  eq(t.sent().map((m) => m.to), ['both@x.test']);
});

test('markBuyer לא דורס את שורת הפרשה', () => {
  const t = load(); const row = t.add({ 'מייל': 'buy@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.add({ 'מייל': 'buy@x.test', 'מקור': 'מתנה: esek' });
  eq(t.ctx.markBuyer('buy@x.test', 39), 1);
  eq(t.cell(row, 'שלב בסדרה'), 'K2026-12-12');
  eq(t.cell(row, 'סטטוס'), 'מתנה');
});

test('חמישי: הפרשה לפני שאר הסדרות', () => {
  const t = load(); t.world.quota = 6;           // מקום למייל אחד (שומרים 5)
  t.add({ 'מייל': 'biz@x.test', 'מקור': 'מתנה: esek' });
  t.add({ 'מייל': 'par@x.test' });
  t.add({ 'מייל': 'guide@x.test', 'מקור': 'האתר', 'סטטוס': 'חדש', 'מועד לידה': 'unknown' });
  t.ctx.dailyNurture();
  eq(t.sent().map((m) => m.to), ['par@x.test']);
});

test('מעל המכסה של ריצה אחת: 16:00 משלימה, בלי כפילויות, ונספר באותה מכסה', () => {
  const t = load();
  for (let i = 0; i < 60; i++) t.add({ 'מייל': `u${i}@x.test` });
  t.ctx.dailyNurture(); eq(t.sent().length, 50);
  t.at(THU16); t.ctx.dailyNurture();
  eq(t.sent().length, 60);
  eq(new Set(t.sent().map((m) => m.to)).size, 60);
});

test('"פרסומת": רק עם קישור ישיר לדף מכירה, בלי כפילות', () => {
  const t = load(), c = t.ctx;
  const subj = (href, s) => c.adLabel_({ subject: s || 'נושא', htmlBody: '<a href="' + href + '">x</a>' }).subject;
  ['https://payhip.com/b/mXida', 'https://hakelim.com/go/e/p-knyeo/?c=a', 'https://hakelim.com/go/e/shidrug-esek/', 'https://hakelim.com/matana/esek/shidrug/', 'https://hakelim.com/go/e/kurs-claude/']
    .forEach((h) => eq(subj(h), 'פרסומת: נושא'));
  ['https://hakelim.com/go/e/kvutza/', 'https://hakelim.com/claude-kvutza/', 'https://hakelim.com/matana/parasha/toda/', 'https://hakelim.com/go/e/kartis-mohel/', 'https://wa.me/972584049049', 'https://hakelim.com/kelim/#litmoch']
    .forEach((h) => eq(subj(h), 'נושא'));
  eq(subj('https://payhip.com/b/x', 'פרסומת: כבר'), 'פרסומת: כבר');
});

module.exports = { load };
test('שדה "ערכה" מהדף: ביום שישי מקבלים את הערכה שבדף, גם במייל שממתין; ערך ישן או רחוק – לפי התאריך', () => {
  const t = load(); t.at('2026-12-11T12:00:00+02:00');
  t.post('fri@x.test', { 'ערכה': '2026-12-19' });
  t.post('old@x.test', { 'ערכה': '2026-12-05' });
  t.post('far@x.test', { 'ערכה': '2027-01-09' });
  eq(t.sent().map((m) => /erka\/(\w+)-/.exec(m.htmlBody)[1]), ['vayigash', 'miketz', 'miketz']);
  eq([2, 3, 4].map((r) => t.cell(r, 'שלב בסדרה')), ['K2026-12-19', 'K2026-12-12', 'K2026-12-12']);
  t.clear(); t.world.quota = 0;
  t.post('wait@x.test', { 'ערכה': '2026-12-19' });
  assert(t.cell(5, 'הערות').includes('ערכה בדף: 2026-12-19'));
  t.world.quota = 100; t.ctx.startBudget_(); t.ctx.catchUp_();
  assert(t.sent()[0].htmlBody.includes('vayigash-5787.pdf'));
  eq(t.cell(5, 'שלב בסדרה'), 'K2026-12-19');
});
test('parashaSendOnce_: dryRun סופר בלי לשלוח; שליחה פעם אחת; ריצה שנייה 0; שלב בסדרה לא משתנה', () => {
  const t = load(); t.at('2026-12-03T18:00:00+02:00');
  const a = t.add({ 'מייל': 'a@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.add({ 'מייל': 'A@x.test' });                                  // אותה כתובת – מייל אחד
  t.add({ 'מייל': 'b@x.test', 'שלב בסדרה': 'K2026-12-12' });
  t.add({ 'מייל': 'no@x.test', 'הסכמה לדיוור': 'לא' });
  t.add({ 'מייל': 'biz@x.test', 'מקור': 'מתנה: esek' });
  eq(Array.from(t.ctx.parashaSendOnce_('2026-12-05', true)).length, 2);
  eq(t.sent().length, 0);
  eq(Array.from(t.ctx.parashaSendOnce_('2026-12-05', false)).length, 2);
  eq(t.sent().map((m) => m.to.toLowerCase()).sort(), ['a@x.test', 'b@x.test']);
  assert(t.sent().every((m) => m.htmlBody.includes('vayeshev-5787.pdf')));
  eq(Array.from(t.ctx.parashaSendOnce_('2026-12-05', false)).length, 0);
  eq(t.sent().length, 2);
  eq(t.cell(a, 'שלב בסדרה'), 'K2026-12-12');
  eq(Array.from(t.ctx.parashaSendOnce_('2027-06-05', false)).length, 0);   // אין ערכה – כלום
});

if (require.main !== module) return;   // test_leads_dedupe.js משתמש בתחליפים בלבד

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('PASS  ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + (e.stack || e.message).split('\n').slice(0, 6).join('\n      ')); }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
