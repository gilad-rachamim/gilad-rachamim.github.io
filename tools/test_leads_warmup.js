// בדיקה יבשה לחימום Sender ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_leads_warmup.js
const assert = require('assert');
const { load } = require('./parasha_erka/test_parasha_gs.js');

// דצמבר 2026: 7=שני, 11=שישי, 12=שבת
const day = (d, h = 16) => `2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00+02:00`;
const GUIDE = 'עמוד המדריך';
const tests = [], test = (n, f) => tests.push([n, f]);
const plain = (v) => JSON.parse(JSON.stringify(v));

function setup(on = true) {
  const t = load();
  const w = t.world;
  w.api = []; w.inbox = []; w.senderCode = 200;
  w.props.SENDER_TOKEN = 'x';
  if (on) w.props.WARMUP_ON = '1';
  t.ctx.LockService.getUserLock = () => ({ tryLock: () => true, releaseLock() {} });
  t.ctx.UrlFetchApp.fetch = (url, o) => {
    assert.strictEqual(url, 'https://api.sender.net/v2/message/send');
    if (w.senderCode === 200) w.api.push(JSON.parse(o.payload));
    return { getResponseCode: () => w.senderCode, getContentText: () => '{}' };
  };
  t.ctx.Utilities.newBlob = (b) => ({ getDataAsString: () => Buffer.from(b).toString('utf8') });
  t.ctx.Utilities.base64DecodeWebSafe = (s) => Array.from(Buffer.from(s, 'base64url'));
  t.when = (iso) => new t.ctx.Date(Date.parse(iso));
  t.lead = (o) => t.add(Object.assign({ 'מקור': GUIDE, 'סטטוס': 'חדש', 'שם': 'ללא שם', 'תאריך': t.when(day(1)) }, o));
  t.send = (d, h) => { t.at(day(d, h)); return plain(t.ctx.warmSend_(false)); };
  t.replies = (d, h) => { t.at(day(d, h)); return plain(t.ctx.warmReplies_(false)); };
  t.reply = (from, text, headers = []) => {
    w.inbox.unshift({ payload: { mimeType: 'multipart/alternative', headers: [{ name: 'From', value: from }].concat(headers),
      parts: [{ mimeType: 'text/plain', body: { data: Array.from(Buffer.from(text, 'utf8')) } }] } });
  };
  t.ctx.Gmail = { Users: { Messages: {
    list: () => ({ messages: w.inbox.map((_, i) => ({ id: i })) }),
    get: (me, id) => w.inbox[id],
    send: () => { throw new Error('warmup must go through Sender'); }
  } } };
  return t;
}

test('מי שלא אישר דיוור וענה למייל המתנה: מתנה שנייה פעם אחת, בלי הסרה ובלי סדרה; הוסר נשאר חסום', () => {
  const t = setup(false); t.world.props.BRIDGE_ON = '1';
  const gift = { 'מקור': 'מתנה: claude', 'סטטוס': 'מתנה', 'הסכמה לדיוור': 'לא', 'תאריך': t.when(day(6, 18)) };
  const row = t.lead(Object.assign({}, gift, { 'מייל': 'no@x.test' }));
  t.lead(Object.assign({}, gift, { 'מייל': 'gone@x.test' })); t.lead({ 'מייל': 'gone@x.test', 'הסכמה לדיוור': 'הוסר' });
  t.lead(Object.assign({}, gift, { 'מייל': 'old@x.test', 'תאריך': t.when(day(1)) }));          // לפני שהמייל ביקש תשובה
  t.lead(Object.assign({}, gift, { 'מייל': 'guide@x.test', 'מקור': GUIDE }));                   // מייל המדריך לא מבקש תשובה
  ['no', 'gone', 'old', 'guide'].forEach((a) => t.reply(a + '@x.test', 'דנה'));
  assert.deepStrictEqual(t.replies(7), [row + ':warm2']);
  const m = t.world.api[0];
  assert.strictEqual(t.world.api.length, 1);
  assert(!m.html.includes('?u=') && !m.text.includes('להסרה'), 'no unsubscribe');
  assert(/חימום2/.test(t.cell(row, 'הערות')));
  assert.strictEqual(t.cell(row, 'הסכמה לדיוור'), 'לא');
  assert(!t.cell(row, 'מייל הבא') && !t.cell(row, 'שלב בסדרה'), 'no series');
  assert.deepStrictEqual(t.replies(8), []);
});

test('שורה שכבר סומנה "תשובה לגילעד" לא מקבלת מייל אוטומטי', () => {
  const t = setup(false); t.world.props.BRIDGE_ON = '1';
  t.lead({ 'מייל': 'a@x.test', 'מקור': 'מתנה: claude', 'הסכמה לדיוור': 'לא', 'תאריך': t.when(day(6, 18)), 'הערות': 'תשובה לגילעד' });
  t.reply('a@x.test', 'דנה');
  assert.deepStrictEqual(t.replies(7), []);
});

test('מתג כבוי: לא יוצא כלום ולא נקראות תשובות', () => {
  const t = setup(false); t.lead({ 'מייל': 'a@x.test' }); t.reply('a@x.test', 'דנה');
  t.ctx.Gmail.Users.Messages.list = () => { throw new Error('read while off'); };
  t.at(day(7)); t.ctx.dailyNurture();
  assert.deepStrictEqual(t.send(7), []); assert.deepStrictEqual(t.replies(7), []);
  assert(!t.world.api.some((m) => m.subject.includes('מתנה קטנה')));
});

test('המייל הראשון: נוסח, קישור, הסרה, בלי "פרסומת", פעם אחת לכתובת', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' }); t.lead({ 'מייל': 'A@x.test' });
  assert.strictEqual(t.send(7).length, 1);
  const m = t.world.api[0];
  assert.strictEqual(m.subject, 'מתנה קטנה בשבילכם 🎁');
  assert.strictEqual(m.from.email, 'gilad@hakelim.com');
  assert(m.text.includes('ענו למייל הזה במילה אחת: מתנה'));
  assert(/hakelim\.com\/(kelim\/tamlul|go\/e\/tamlul)\//.test(m.html), 'link');
  assert(m.html.includes('?u=tok') && m.headers['List-Unsubscribe'], 'unsubscribe');
  assert(m.html.startsWith('<div dir="rtl">') && !m.html.includes('shmor') && !m.html.includes('wa.me'), 'plain');
  assert(m.text.includes('להסרה: https://') && m.text.includes('?u=tok'), 'plain unsubscribe');
  t.send(8); t.send(9);
  assert.strictEqual(t.world.api.length, 1);
  assert(/חימום1 2026-12-07/.test(t.cell(row, 'הערות') + t.cell(row + 1, 'הערות')));
});

test('מי לא מקבל: בלי הסכמה, משפחת הכלים, הוסר בשורה אחרת, נסגר, נרשם עכשיו, ממתין, בעל האתר', () => {
  const t = setup();
  t.lead({ 'מייל': 'no@x.test', 'הסכמה לדיוור': 'לא' });
  t.lead({ 'מייל': 'fam@x.test', 'הסכמה לדיוור': 'כן – משפחת הכלים' });
  t.lead({ 'מייל': 'gone@x.test' }); t.lead({ 'מייל': 'gone@x.test', 'הסכמה לדיוור': 'הוסר' });
  t.lead({ 'מייל': 'closed@x.test', 'סטטוס': 'לא רלוונטי' });
  t.lead({ 'מייל': 'new@x.test', 'תאריך': t.when(day(6, 20)) });
  t.lead({ 'מייל': 'wait@x.test', 'הערות': 'ממתין למייל' });
  t.lead({ 'מייל': t.ctx.CFG.OWNER_EMAIL });
  assert.deepStrictEqual(t.send(7), []);
});

test('לא ביום שקיבל מייל אחר; למחרת כן', () => {
  const t = setup(); t.lead({ 'מייל': 'a@x.test', 'נשלח לאחרונה': t.when(day(7, 10)) });
  assert.strictEqual(t.send(7).length, 0);
  assert.strictEqual(t.send(8).length, 1);
});

test('ריצה יומית של 16:00: מי שקיבל מייל סדרה באותה ריצה לא מקבל חימום', () => {
  const t = setup(); t.lead({ 'מייל': 'a@x.test', 'מועד לידה': 'unknown' });
  t.at(day(7)); t.ctx.dailyNurture();
  assert.strictEqual(t.sent().length + t.world.api.length, 1);
  assert(!t.world.api.some((m) => m.subject.includes('מתנה קטנה')));
});

test('בוקר, שישי אחר הצהריים ושבת: לא יוצא', () => {
  const t = setup(); t.lead({ 'מייל': 'a@x.test' });
  assert.strictEqual(t.send(7, 10).length, 0);
  assert.strictEqual(t.send(11).length, 0);
  assert.strictEqual(t.send(12).length, 0);
});

test('קצב: 10 ביום הראשון (גם בשתי ריצות), 15 ביום השני, 20 בשלישי', () => {
  const t = setup(); for (let i = 0; i < 60; i++) t.lead({ 'מייל': `p${i}@x.test` });
  assert.strictEqual(t.send(7).length, 10);
  assert.strictEqual(t.send(7, 17).length, 0);
  assert.strictEqual(t.send(8).length, 15);
  assert.strictEqual(t.send(9).length, 20);
});

test('תקלה ב-Sender: הסימון מוחזר ומנסים ביום אחר; 422 מסומן כנכשל', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' });
  t.world.senderCode = 500; assert.strictEqual(t.send(7).length, 0);
  assert.strictEqual(t.cell(row, 'הערות'), '');
  t.world.senderCode = 422; t.send(7);
  assert(/חימום1 נכשל/.test(t.cell(row, 'הערות')));
});

test('פענוח תשובות', () => {
  const t = setup(); const p = (text, from = 'a@x.test') => plain(t.ctx.warmParseReply_(from, text));
  const name = (text, n) => assert.deepStrictEqual(p(text), { name: n }, text);
  name('דנה', 'דנה');
  name('דנה כהן\n\nנשלח מה-iPhone שלי', 'דנה כהן');
  name('שמי יוסי.\n\n‫בתאריך יום ב׳, 7 בדצמ׳ 2026 ב-16:00 מאת גילעד <gilad@hakelim.com>:‬\n> שלום', 'יוסי');
  name('Sarah\n\nOn Mon, Dec 7, 2026 at 4:00 PM Gilad <gilad@hakelim.com> wrote:\n> hi', 'Sarah');
  name('אני בן-חיים 🙂', 'בן-חיים');
  name('קוראים לי ג׳ורג׳', 'ג׳ורג׳');
  ['תודה רבה', 'כן', 'מתנה', 'אשמח למתנה', 'תודה רבה לך גילעד'].forEach((x) => assert.deepStrictEqual(p(x), { short: true }, x));
  ['מה זה?', 'מי אתה', 'איך זה עובד', 'out of office', 'אני מחוץ למשרד עד יום ראשון', 'תודה רבה על כל המיילים, רציתי לספר לך משהו ארוך יותר', 'שלום, ראיתי את הכלי ויש לי שאלה', '052-1234567', 'http://x.test', 'א', '', '> רק ציטוט']
    .forEach((x) => assert.deepStrictEqual(p(x), {}, x));
  ['הסרה', 'נא להסיר אותי', 'stop', 'Unsubscribe'].forEach((x) => assert.deepStrictEqual(p(x), { unsub: true }, x));
  assert.deepStrictEqual(p('דנה', 'Mail Delivery <mailer-daemon@x.test>'), {});
});

test('תשובה עם שם: מתנה שנייה פעם אחת, שם נשמר', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' }); t.send(7);
  t.reply('Dana <a@x.test>', 'דנה'); assert.deepStrictEqual(t.replies(8, 10), [row + ':warm2']);
  const m = t.world.api[1];
  assert.strictEqual(m.subject, 'דנה, הנה המתנה השנייה');
  assert(m.text.includes('דנה, כיף להכיר!') && /tochen\/mail|go\/e\/nisuach/.test(m.html));
  assert.strictEqual(t.cell(row, 'שם'), 'דנה');
  assert(/חימום2/.test(t.cell(row, 'הערות')));
  t.reply('a@x.test', 'דנה לוי'); t.replies(8); t.replies(9);
  assert.strictEqual(t.world.api.length, 2);
});

test('שם קיים בגיליון לא נדרס', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test', 'שם': 'דנה כהן' }); t.send(7);
  t.reply('a@x.test', 'דנוש'); t.replies(8);
  assert.strictEqual(t.cell(row, 'שם'), 'דנה כהן');
  assert(t.cell(row, 'הערות').includes('שם מהמייל: דנוש'));
});

test('שאלה: לא שולחים גם אם אחר כך הגיע שם. מענה אוטומטי וזר: מתעלמים', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' }); const b = t.lead({ 'מייל': 'b@x.test' }); t.send(7);
  t.reply('stranger@x.test', 'משה');
  t.reply('b@x.test', 'דנה', [{ name: 'Auto-Submitted', value: 'auto-replied' }]);
  t.reply('a@x.test', 'איך משתמשים בזה בטלפון?'); t.replies(8);
  t.reply('a@x.test', 'דנה'); t.replies(9);
  assert.strictEqual(t.world.api.length, 2);
  assert(t.cell(row, 'הערות').includes('תשובה לגילעד'));
  assert(!/חימום2/.test(t.cell(b, 'הערות')));
});

test('תשובה קצרה שאינה שם ("תודה"): מתנה שנייה בלי שם, והשם בגיליון לא משתנה', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' }); t.send(7);
  t.reply('a@x.test', 'תודה רבה'); assert.deepStrictEqual(t.replies(8, 10), [row + ':warm2']);
  const m = t.world.api[1];
  assert.strictEqual(m.subject, 'הנה המתנה השנייה שלכם');
  assert(m.text.includes('תודה שעניתם, כיף להכיר!') && /tochen\/mail|go\/e\/nisuach/.test(m.html));
  assert.strictEqual(t.cell(row, 'שם'), 'ללא שם');
  assert(/חימום2 · תשובה קצרה/.test(t.cell(row, 'הערות')));
  t.reply('a@x.test', 'דנה'); assert.deepStrictEqual(t.replies(9, 10), []);
});

test('גשר בכל מייל: בקשת תשובה ו-Reply-To בסדרת המתנות, מתנה שנייה גם בלי הערה, ואחריה לא מבקשים שוב', () => {
  const t = setup(false); t.world.props.BRIDGE_ON = '1';
  const row = t.add({ 'מקור': 'מתנה: kelim', 'מייל': 'k@x.test', 'שם': 'ללא שם', 'תאריך': t.when(day(1)) });
  t.at(day(7, 8)); t.ctx.dailyNurture();
  const d1 = t.sent().filter((m) => m.to === 'k@x.test')[0];
  assert(d1, 'D1 sent');
  assert(d1.htmlBody.includes('ענו למייל הזה במילה אחת: מתנה'), 'ask in D1');
  assert.strictEqual(d1.replyTo, 'gilad@hakelim.com');
  t.ctx.SERIES_START = 0;   // בייצור כל ריצה מתחילה נקייה
  t.reply('k@x.test', 'יעל'); assert.deepStrictEqual(t.replies(7, 20), [row + ':warm2']);
  assert.strictEqual(t.world.api[0].subject, 'יעל, הנה המתנה השנייה');
  assert.strictEqual(t.cell(row, 'שם'), 'יעל');
  t.clear(); t.at(day(8, 8)); t.ctx.dailyNurture();
  const d2 = t.sent().filter((m) => m.to === 'k@x.test')[0];
  assert(d2, 'D2 sent');
  assert(!d2.htmlBody.includes('ענו למייל הזה במילה אחת: מתנה'), 'no ask after reply');
  assert.notStrictEqual(d2.replyTo, 'gilad@hakelim.com');
});

test('גשר כבוי: אין בקשת תשובה בסדרת המתנות, ו-Reply-To נשאר הרגיל', () => {
  const t = setup(false);
  t.add({ 'מקור': 'מתנה: kelim', 'מייל': 'k@x.test', 'תאריך': t.when(day(1)) });
  t.at(day(7, 8)); t.ctx.dailyNurture();
  const d1 = t.sent().filter((m) => m.to === 'k@x.test')[0];
  assert(d1 && !d1.htmlBody.includes('רוצים עוד מתנה?'));
  assert.notStrictEqual(d1.replyTo, 'gilad@hakelim.com');
});

test('מפתח Resend קיים: המתנה השנייה יוצאת דרך Resend מהדומיין', () => {
  const t = setup(); const row = t.lead({ 'מייל': 'a@x.test' }); t.send(7);
  t.world.props.RESEND_KEY = 'k'; const calls = [];
  t.ctx.UrlFetchApp.fetch = (url, o) => { calls.push([url, JSON.parse(o.payload)]); return { getResponseCode: () => 200, getContentText: () => '{"id":"1"}' }; };
  t.reply('a@x.test', 'דנה'); assert.deepStrictEqual(t.replies(8, 10), [row + ':warm2']);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0][0], 'https://api.resend.com/emails');
  assert(calls[0][1].from.includes('<gilad@hakelim.com>') && calls[0][1].to[0] === 'a@x.test');
});

test('תשובת "הסרה" מסירה את כל השורות של הכתובת', () => {
  const t = setup(); const a = t.lead({ 'מייל': 'a@x.test' }), b = t.lead({ 'מייל': 'a@x.test' }); t.send(7);
  t.reply('a@x.test', 'הסרה'); t.replies(8);
  assert.strictEqual(t.cell(a, 'הסכמה לדיוור'), 'הוסר'); assert.strictEqual(t.cell(b, 'הסכמה לדיוור'), 'הוסר');
  assert.strictEqual(t.world.api.length, 1);
});

test('תקלה במייל השני: מנסים שוב בריצה הבאה; בשבת לא שולחים', () => {
  const t = setup(); t.lead({ 'מייל': 'a@x.test' }); t.send(7); t.reply('a@x.test', 'דנה');
  assert.deepStrictEqual(t.replies(12), []);
  t.world.senderCode = 500; t.replies(13);
  t.world.senderCode = 200; assert.strictEqual(t.replies(14).length, 1);
  assert.strictEqual(t.world.api.length, 2);
});

test('testWarm: רק לכתובת של בעל האתר ובלי כתיבה בגיליון', () => {
  const t = setup(false); const row = t.lead({ 'מייל': 'a@x.test' });
  t.ctx.testWarm();
  const me = t.ctx.CFG.OWNER_EMAIL;
  assert.deepStrictEqual(t.world.api.map((m) => m.to.email), [me, me]);
  assert.strictEqual(t.cell(row, 'הערות'), '');
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('PASS  ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + (e.stack || e.message).split('\n').slice(0, 6).join('\n      ')); }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
