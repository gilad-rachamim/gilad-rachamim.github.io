// בדיקה יבשה לשליחה דרך Amazon SES ב-tools/leads-apps-script.gs. בלי רשת ובלי מיילים.
// הרצה: node tools/test_leads_ses.js
const assert = require('assert');
const crypto = require('crypto');
const { load } = require('./parasha_erka/test_parasha_gs.js');

const tests = [], test = (n, f) => tests.push([n, f]);
const signed = (b) => Array.from(b, (x) => (x > 127 ? x - 256 : x));       // כמו Apps Script: בתים עם סימן
const buf = (v) => (typeof v === 'string' ? Buffer.from(v, 'utf8') : Buffer.from(v));

function setup(props = {}) {
  const t = load(), w = t.world;
  Object.assign(w.props, { SES_KEY_ID: 'AKIDEXAMPLE', SES_SECRET: 's', SES_ON: '1' }, props);
  w.calls = []; w.code = 200; w.gmail = []; w.suppressed = [];
  const U = t.ctx.Utilities;
  U.newBlob = (s) => ({ getBytes: () => signed(Buffer.from(s, 'utf8')) });
  U.Charset = { UTF_8: 'utf8' };
  U.DigestAlgorithm = { SHA_256: 'sha256' };
  U.computeDigest = (a, s) => signed(crypto.createHash('sha256').update(buf(s)).digest());
  U.computeHmacSha256Signature = (v, k) => signed(crypto.createHmac('sha256', buf(k)).update(buf(v)).digest());
  U.base64Encode = (s) => buf(s).toString('base64');
  U.base64EncodeWebSafe = (s) => buf(s).toString('base64url');
  const fmt = U.formatDate;
  U.formatDate = (d, tz, f) => (tz === 'UTC' ? new Date(d.getTime()).toISOString().replace(/[-:]|\.\d+/g, '') : fmt(d, tz, f));
  t.ctx.CacheService.getScriptCache = () => ({ get: () => null, put() {}, remove() {} });
  t.ctx.Gmail = { Users: { Messages: { send: (req) => { w.gmail.push(req); return { id: 'g' }; } } } };
  t.ctx.UrlFetchApp.fetch = (url, o) => {
    w.calls.push({ url, o });
    if (w.netDown) throw new Error('timeout');
    const body = /suppression/.test(url) ? JSON.stringify({ SuppressedDestinationSummaries: w.suppressed }) : '{}';
    return { getResponseCode: () => w.code, getContentText: () => body };
  };
  t.run = (code) => require('vm').runInContext(code, t.ctx);
  t.msg = (to = 'a@x.test') => ({ to, subject: 'שלום', htmlBody: '<p>שלום <a href="https://x.test/e?u=abc">הסרה</a></p>', body: 'שלום' });
  t.out = (to) => { t.ctx.__m = t.msg(to); t.run('SERIES_RUN = true; sendOut_(__m)'); };
  return t;
}

test('חתימת SigV4 זהה לדוגמה הרשמית של AWS', () => {
  const t = setup();
  t.ctx.__r = { method: 'GET', path: '/', query: 'Action=ListUsers&Version=2010-05-08', payload: '', region: 'us-east-1', service: 'iam', amzDate: '20150830T123600Z',
    headers: { 'content-type': 'application/x-www-form-urlencoded; charset=utf-8', host: 'iam.amazonaws.com', 'x-amz-date': '20150830T123600Z' } };
  t.ctx.__k = { id: 'AKIDEXAMPLE', secret: 'wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY' };
  assert.ok(t.run('sigV4_(__r, __k)').endsWith('Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7'));
});

test('דלוק: יוצא דרך SES עם Raw, שולח מהתת-דומיין ועם כפתור הסרה', () => {
  const t = setup();
  t.run('SERIES_RUN = true; startBudget_()');
  t.out();
  assert.strictEqual(t.world.gmail.length, 0);
  const body = JSON.parse(t.world.calls[0].o.payload), mime = Buffer.from(body.Content.Raw.Data, 'base64').toString('utf8');
  assert.ok(/^(=\?UTF-8\?B\?[A-Za-z0-9+\/=]+\?= )+<gilad@mail\.hakelim\.com>$/.test(body.FromEmailAddress), body.FromEmailAddress);
  assert.ok(mime.includes('<gilad@mail.hakelim.com>') && mime.includes('List-Unsubscribe-Post') && mime.includes('Reply-To: gilad@hakelim.com'));
  assert.strictEqual(t.world.props['ses-days'], '1');
});

test('בלי SES_ON: הכול כמו קודם, דרך Gmail', () => {
  const t = setup({ SES_ON: '0' });
  t.run('SERIES_RUN = true; startBudget_()');
  t.out();
  assert.strictEqual(t.world.calls.length, 0);
  assert.strictEqual(t.world.gmail.length, 1);
});

test('מכסת היום הראשון 50, ומעבר לה Gmail', () => {
  const t = setup();
  t.run('SERIES_RUN = true; startBudget_(); API_GAP_MS = 0');
  for (let i = 0; i < 53; i++) t.out();
  assert.strictEqual(t.world.calls.length, 50);
  assert.strictEqual(t.world.gmail.length, 3);
});

test('מפתח נדחה (403): עוברים ל-Gmail; תקלת רשת: לא שולחים שוב', () => {
  const t = setup();
  t.run('SERIES_RUN = true; startBudget_()');
  t.world.code = 403; t.out();
  assert.strictEqual(t.world.gmail.length, 1);
  const u = setup();
  u.run('SERIES_RUN = true; startBudget_()');
  u.world.netDown = true;
  assert.throws(() => u.out(), /timeout/);
  assert.strictEqual(u.world.gmail.length, 0);
});

test('חזרה מסומנת פעם אחת בחסומים ובגיליון', () => {
  const t = setup();
  t.add({ 'מייל': 'bad@x.test', 'הסכמה לדיוור': 'כן' });
  t.world.suppressed = [{ EmailAddress: 'Bad@x.test', Reason: 'BOUNCE', LastUpdateTime: t.world.now / 1000 }];
  assert.strictEqual(t.run('sesSync_()'), 1);
  assert.strictEqual(t.run('sesSync_()'), 0);
  const list = t.world.sheets['חסומים'].rows.filter((r) => r[0] === 'bad@x.test');
  assert.strictEqual(list.length, 1);
  assert.ok(/StartDate=\d{4}-\d\d-\d\dT/.test(t.world.calls[0].url));
});

test('יותר מדי חזרות: עוצר את SES לבד', () => {
  const t = setup();
  t.run('SERIES_RUN = true; startBudget_()');
  t.world.props['ses-sent:' + t.run('today_()')] = '100';
  t.world.suppressed = [1, 2, 3].map((i) => ({ EmailAddress: `b${i}@x.test`, Reason: 'BOUNCE', LastUpdateTime: t.world.now / 1000 }));
  t.run('sesSync_()');
  assert.ok(t.world.props.SES_PAUSED);
  assert.strictEqual(t.run('sesOn_()'), false);
});

let ok = 0;
for (const [n, f] of tests) {
  try { f(); ok++; console.log('PASS  ' + n); } catch (e) { console.log('FAIL  ' + n + '\n      ' + e.stack.split('\n').slice(0, 4).join('\n      ')); }
}
console.log(`\n${ok}/${tests.length} passed`);
process.exit(ok === tests.length ? 0 : 1);
