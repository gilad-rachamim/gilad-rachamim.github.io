// בדיקה יבשה לסדרת "30 שאלות לפגישה ראשונה" (slug sheelot) ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_sheelot_series.js
const assert = require('assert');
const { load: loadAll } = require('./parasha_erka/test_parasha_gs.js');
const load = () => { const t = loadAll(); t.ctx.KURS_ONCE_ON = false; return t; };   // המייל החד-פעמי של הקורס (7.12) לא נבדק כאן
const SRC = 'מתנה: sheelot';
const tests = [], test = (n, f) => tests.push([n, f]);
const day = (d, h = 10) => `2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00+02:00`;
const JOIN = (n) => `https://hakelim.com/kelim/matanot/30-sheelot/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m${n}#kit`;
const KS = 'קשר לחיים: הצטרפות';
const common = (m, n) => {
  assert(m.htmlBody.includes(JOIN(n)), 'join link m' + n);
  assert(m.htmlBody.includes('מתנה שנייה מחכה לך: מה כותבים אחרי הפגישה?'), 'join title');
  assert(m.htmlBody.includes('ערכת הפגישה השנייה'), 'second gift promised');
  assert(m.htmlBody.includes('כבר הצטרפתם? תודה רבה, אין צורך לעשות דבר.'), 'join small line');
  assert(m.htmlBody.includes('?u='), 'unsubscribe link');
  assert(!/^פרסומת/.test(m.subject), 'no ad label');
  assert(!/(^|[ >"])ה?רב([ <.,])|סגולה/.test(m.htmlBody.replace(/https?:\/\/\S+/g, '')), 'no forbidden words');
  assert(m.htmlBody.indexOf(JOIN(n)) < m.htmlBody.indexOf('?u='), 'join before footer');
  extras(m, n, '');
};
const shareUrl = (m) => { const x = m.htmlBody.match(/href="https:\/\/wa\.me\/\?text=([^"]+)"/); assert(x, 'share button'); return decodeURIComponent(x[1]).split('\n')[1]; };
const extras = (m, n, code) => {
  assert(m.htmlBody.includes('להעביר לחבר/ה בווטסאפ'), 'share label');
  assert.strictEqual(shareUrl(m), `https://hakelim.com/kelim/shiduchim/?utm_source=whatsapp&utm_medium=nirshamim&utm_campaign=mail_m${n}` + (code ? '&h=' + code : ''));
  assert(m.htmlBody.includes('כל שותף במיזם, בכל סכום, מקבל ממני מתנה שווה'), 'partner line');
  assert(m.htmlBody.includes(`https://hakelim.com/kelim/shutafim/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m${n}"`), 'partner link');
  assert(m.htmlBody.includes(encodeURIComponent('שותף 💚 הצטרפתי כשותף במיזם הכלים (#shutaf-kesher)')), 'partner wa');
  assert(m.htmlBody.includes('מיזם חסד, בלי כוונת רווח'), 'chesed');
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

test('סדרה: 4 מיילים משלה, ואז D5-D14 מסדרת kelim, ונגמרת ב-14 בלי "dailyMail חסר"', () => {
  const t = load(); t.at(day(7)); t.post('a@x.test', { 'מקור': SRC }); t.clear();
  [8, 9, 10, 14].forEach((d, i) => { t.at(day(d)); t.ctx.dailyNurture(); assert.strictEqual(t.sent().length, i + 1, 'day ' + d); });
  t.sent().forEach((m, i) => common(m, i + 1));
  assert.deepStrictEqual(t.sent().map((m) => m.subject), ['מתנה נוספת: כרטיס שידוכים מעוצב', 'מה כותבים בהודעה הראשונה? 3 נוסחים', 'תמונה טובה לכרטיס, ישר מהטלפון', 'מהפגישה הראשונה ועד החופה: ליווי בחינם']);
  const hk = 'https://hakelim.com/kelim/shiduchim/hakdasha/?utm_source=mail&utm_medium=series&utm_campaign=sheelot_m3';
  assert.deepStrictEqual(t.sent().map((m) => m.htmlBody.includes(hk)), [false, false, true, false]);
  assert(t.sent()[2].htmlBody.includes('אפשר להקדיש יום לזיווג של חבר/ה, בן או בת'));
  assert(t.sent()[2].htmlBody.includes('התמונה נשארת אצלכם במכשיר'));
  assert(!t.sent()[3].htmlBody.includes('המייל האחרון'), 'm4 is no longer the last');
  assert(t.sent()[3].htmlBody.includes('מכאן יגיעו אליכם כלים שימושיים מהמיזם'));
  assert.strictEqual(t.cell(2, 'שלב בסדרה'), 'D4');
  assert.notStrictEqual(t.cell(2, 'מייל הבא'), '');
  assert.strictEqual(t.ctx.seriesLen_('sheelot'), 14);
  for (let i = 5; i <= 14; i++) {
    const a = t.ctx.dailyMail_('sheelot', 'D' + i, 'x'), b = t.ctx.dailyMail_('kelim', 'D' + i, 'x');
    assert(a && a[0] === b[0] && a[1] === b[1], 'D' + i);
    assert(!/10 הכלים|עשרת הכלים/.test(a[1]), 'no kelim gift assumption D' + i);
  }
  t.clear();
  t.world.props.CONT_ON = '0';
  for (let d = 15; d <= 31; d++) { t.at(day(d)); t.ctx.dailyNurture(); }
  assert.strictEqual(t.sent().length, 10, 'D5-D14');
  t.sent().forEach((m) => assert(m.htmlBody.includes('?u='), 'unsubscribe'));
  assert.strictEqual(t.cell(2, 'שלב בסדרה'), 'D14');
  assert.strictEqual(t.cell(2, 'מייל הבא'), '');
  assert(!/dailyMail חסר/.test(t.log()), t.log());
  assert.deepStrictEqual(Array.from(t.ctx.giftSeries_(true)), []);
});

test('קוד הזמנה: נשמר בהערות, מופיע במייל המתנה השנייה ובקישורי השיתוף של הסדרה; קוד לא תקין נדחה', () => {
  const t = load(); t.at(day(7));
  t.post('i@x.test', { 'מקור': SRC }); t.clear();
  t.ctx.doPost({ parameter: { 'email': 'i@x.test', 'מקור': KS, 'מגדר': 'm', 'קוד': 'AbC123xyz789', 'הזמנה': 'abc2345' } });
  const m = t.sent()[0];
  extras(m, 'kit', 'abc2345');
  assert(t.cell(3, 'הערות').includes('קוד הזמנה: abc2345'), 'stored');
  t.clear(); t.at(day(8)); t.ctx.dailyNurture();
  extras(t.sent()[0], 1, 'abc2345');
  t.clear();
  ['ab', 'abc 2345', '<script>', 'a'.repeat(13)].forEach((bad, i) => {
    t.ctx.doPost({ parameter: { 'email': `z${i}@x.test`, 'מקור': KS, 'הזמנה': bad } });
  });
  t.sent().forEach((x) => extras(x, 'kit', ''));
  assert.strictEqual((JSON.stringify(t.world.sheets).match(/קוד הזמנה:/g) || []).length, 1);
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

test('הצטרפות לקשר לחיים: מייל המתנה השנייה בגרסת אישה, קישור אישי, סימון, ושורת תודה בסדרה', () => {
  const t = load(); t.at(day(7));
  t.ctx.doPost({ parameter: { 'שם': 'נועה', 'email': 'n@x.test', 'מקור': SRC, 'מאשר/ת קבלת עדכונים': 'כן' } }); t.clear();
  assert.strictEqual(t.ctx.doPost({ parameter: { 'email': 'N@x.test', 'מקור': KS, 'מגדר': 'f', 'קוד': 'AbC123xyz789<b>' } }).getContent(), 'ok');
  assert.strictEqual(t.sent().length, 1);
  const m = t.sent()[0];
  assert.strictEqual(m.subject, 'מה כותבים אחרי הפגישה? המתנה השנייה');
  assert(m.htmlBody.includes('שלום נועה'), 'name from sheet');
  assert(m.htmlBody.includes('אני עדיין חושבת על הצחוק'), 'female version');
  assert(!m.htmlBody.includes('[['), 'no raw tokens');
  assert(m.htmlBody.includes('https://hakelim.com/kelim/shiduchim/#me=AbC123xyz789b'), 'personal link, cleaned');
  assert.strictEqual((m.htmlBody.match(/<li>/g) || []).length, 20, '20 ideas');
  assert(!/(^|[ >"])ה?רב([ <.,])|סגולה/.test(m.htmlBody.replace(/https?:\/\/\S+/g, '')), 'no forbidden words');
  assert(t.cell(2, 'הערות').includes('הצטרף/ה לקשר לחיים'), 'gift row marked');
  assert.strictEqual(t.cell(3, 'מקור'), KS);
  assert(!JSON.stringify(t.world.sheets).includes('AbC123'), 'token not stored');
  t.clear(); t.at(day(8)); t.ctx.dailyNurture();
  assert.strictEqual(t.sent().length, 1, 'series continues');
  assert(t.sent()[0].htmlBody.includes('תודה שהצטרפת ל"קשר לחיים"'), 'thank-you line');
  assert(!t.sent()[0].htmlBody.includes('#kit'), 'no join block for joined');
});

test('הצטרפות: גרסת גבר, בלי קוד (כבר ברשימה) – בלי קישור אישי; מייל לא תקין נדחה', () => {
  const t = load(); t.at(day(7));
  t.ctx.doPost({ parameter: { 'email': 'm@x.test', 'מקור': KS, 'מגדר': 'm', 'קוד': '' } });
  const m = t.sent()[0];
  assert(m.htmlBody.includes('אני עדיין חושב על הצחוק'));
  assert(!m.htmlBody.includes('#me='));
  assert.strictEqual(t.ctx.doPost({ parameter: { 'email': 'bad', 'מקור': KS } }).getContent(), 'missing');
});

test('קשר לחיים: דואר – claim לפי nonce, המייל החד-פעמי ומייל המתנה, בלי שמירת טוקן', () => {
  const t = load(); t.at(day(8));
  const asked = []; let code = 200, kind = 'once';
  t.ctx.UrlFetchApp = { fetch: (u, o) => { if (!/\/claim$/.test(u)) throw new Error('blocked'); asked.push(JSON.parse(o.payload).nonce);
    return { getResponseCode: () => code, getContentText: () => JSON.stringify({ email: 'q@x.test', code: 'abc2345', token: 'TOKENsecret12345', kind, n: kind === 'gift' ? 3 : 0, total: 19 }) }; } };
  const post = (nonce) => t.ctx.doPost({ parameter: { 'מקור': 'קשר לחיים: דואר', nonce } }).getContent();
  assert.strictEqual(post('short'), 'missing'); assert.strictEqual(asked.length, 0);
  assert.strictEqual(post('a'.repeat(32)), 'sent');
  const m = t.sent()[0];
  assert.strictEqual(m.subject, 'אנחנו כבר 19, חסר רק עוד אחד לפתיחה! 💚');
  assert.strictEqual(m.to, 'q@x.test');
  ['https://hakelim.com/kelim/shiduchim/?h=abc2345&utm_source=whatsapp&utm_medium=nirshamim',
    'https://hakelim.com/kelim/shiduchim/sheli/?c=abc2345&utm_source=mail&utm_medium=once&utm_campaign=kesher_once',
    'https://hakelim.com/kelim/shiduchim/#me=TOKENsecret12345', '"בפנים"', 'כבר 19 נרשמים', 'חסר רק עוד אחד כדי לפתוח', 'מתנה שווה נוספת', 'הקפה הראשון עלינו', 'https://wa.me/?text=', 'shiduchim/kartis/?utm_source=mail'].forEach((s) => assert(m.htmlBody.includes(s), s));
  kind = 'gift'; assert.strictEqual(post('b'.repeat(32)), 'sent');
  assert.strictEqual(t.sent()[1].subject, 'מגיעה לך מתנה שווה 🎁');
  assert(t.sent()[1].htmlBody.includes('#me=TOKENsecret12345'));
  code = 404; assert.strictEqual(post('c'.repeat(32)), 'gone'); assert.strictEqual(t.sent().length, 2);
  assert(!JSON.stringify(t.world.sheets).includes('TOKENsecret'), 'token not stored');
});

test('שורת "קשר לחיים" במיילים היומיים של שאר הלידים, ולא ב-sheelot 1-4', () => {
  const t = load(); const c = t.ctx;
  ['claude', 'kelim', 'esek', 'roe', 'orchei-din', 'mohel-kurs'].forEach((s) => {
    for (let i = 1; i <= 14; i++) {
      const m = c.dailyMail_(s, 'D' + i, 'x'); if (!m) continue;
      assert.strictEqual(m[1].split('utm_campaign=kesher_' + s + '"').length, 2, s + ' D' + i);
    }
  });
  for (let i = 1; i <= 4; i++) assert(!c.dailyMail_('sheelot', 'D' + i, 'x')[1].includes('utm_campaign=kesher_'), 'sheelot D' + i);
});

test('תוכן המתנה השנייה זהה בדף ובמייל', () => {
  const fs = require('fs'), path = require('path');
  const js = fs.readFileSync(path.join(__dirname, '..', 'assets', 'matanot-30.js'), 'utf8');
  const t = load();
  const grab = (n) => JSON.parse(js.match(new RegExp('var ' + n + ' = (\\[.*?\\]);'))[1]);
  assert.deepStrictEqual(grab('KIT_MSGS'), JSON.parse(JSON.stringify(t.ctx.KIT_MSGS)));
  assert.deepStrictEqual(grab('KIT_IDEAS'), JSON.parse(JSON.stringify(t.ctx.KIT_IDEAS)));
  assert.strictEqual(t.ctx.KIT_MSGS.length, 10); assert.strictEqual(t.ctx.KIT_IDEAS.length, 20);
});

test('פנייה ראשונה בווטסאפ: בלי מייל – קישור ישיר (go/kesher), עם מייל – שאלת "המייל הגיע?"', () => {
  const t = load();
  const noMail = t.ctx.waGiftFirst_('מיכל', 'sheelot', '');
  assert(noMail.includes('https://hakelim.com/go/kesher'), 'direct kesher link');
  assert(!noMail.includes('המייל הגיע'), 'no mail question');
  assert(noMail.includes('שמור את המספר שלי'), 'save-contact line');
  const withMail = t.ctx.waGiftFirst_('מיכל', 'sheelot', 'a@x.test');
  assert(withMail.includes('המייל הגיע'), 'mail question kept');
  assert(!withMail.includes('http'), 'no link with mail');
  const other = t.ctx.waGiftFirst_('', 'parasha', undefined);
  assert(other.includes('https://hakelim.com/matana/parasha/?utm_source=whatsapp&utm_medium=pniya1'), 'parasha direct link');
  assert.strictEqual(t.ctx.waGiftNext_('sheelot').split('\n')[0], 'https://hakelim.com/kelim/matanot/30-sheelot/?utm_source=whatsapp&utm_medium=pniya');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  - ' + n); } catch (e) { fail++; console.log('FAIL - ' + n + '\n' + (e.stack || e)); } }
console.log((tests.length - fail) + '/' + tests.length + ' passed');
process.exit(fail ? 1 : 0);
