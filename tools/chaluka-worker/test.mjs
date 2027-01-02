// בדיקות לוגיקה עם שעון מדומה ואחסון בזיכרון:  node test.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('./chaluka-worker.js', import.meta.url), 'utf8');
const { Board, week, SETS } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));

const mem = new Map();
const copy = v => v === undefined ? v : structuredClone(v);
const storage = {
  get: async k => copy(mem.get(k)), put: async (k, v) => { mem.set(k, copy(v)); },
  list: async ({ prefix = '' } = {}) => new Map([...mem].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k, copy(v)])),
  setAlarm: async () => {}, deleteAll: async () => mem.clear(),
};
let clock = Date.parse('2026-12-14T10:00:00+02:00'); // יום שני
const b = new Board({ storage });
b.now = () => clock;
const call = async (op, body, q = '') => {
  const r = await b.fetch(new Request('https://do/' + op + q, body ? { method: 'POST', body: JSON.stringify(body) } : undefined));
  return { status: r.status, ...(r.headers.get('content-type').includes('json') ? await r.json() : { html: await r.text() }) };
};

// שבוע
assert.equal(week(Date.parse('2026-12-19T23:59:00+02:00')).key, '2026-12-13');
assert.equal(week(Date.parse('2026-12-20T00:00:00+02:00')).key, '2026-12-20');
assert.equal(week(Date.parse('2026-12-17T19:59:00+02:00')).late, false);
assert.equal(week(Date.parse('2026-12-17T20:00:00+02:00')).late, true);
assert.equal(week(Date.parse('2026-06-13T23:59:00+03:00')).key, '2026-06-07'); // שעון קיץ

const made = await call('create', { m: { title: 'לוח לרפואה', sets: ['avot', 'deot', 'junk'] } }, '?id=abcdefgh');
assert.ok(made.a);
const A = 'token-aaaaaaaa', B = 'token-bbbbbbbb';
let r = await call('take', { t: A, w: 'א', set: 'avot' });
assert.equal(r.got, 'avot.0.0');
r = await call('take', { t: B, set: 'avot', i: 0 });
assert.equal(r.status, 409);
r = await call('take', { t: B, set: 'tehillim' });
assert.equal(r.status, 400);
await call('take', { t: A, set: 'avot' }); await call('take', { t: A, set: 'avot' });
r = await call('take', { t: A, set: 'avot' });
assert.equal(r.status, 400, 'עד 3 פתוחים');
// לומד פעמיים לא תופס מקום
r = await call('take', { t: A, set: 'avot', i: 0, rep: 1 });
assert.equal(r.s.rep, 1); assert.equal(r.s.taken, 3);
// אי אפשר לסמן חלק של אחר, ולא מפתחות מובנים של אובייקט
r = await call('done', { t: B, k: ['avot.0.0', '__proto__', 'constructor'] });
assert.equal(r.n, 0);
r = await call('done', { t: A, k: ['avot.0.0', 'avot.0.1', 'avot.0.2'] });
assert.equal(r.n, 3);
// סבב מלא פותח חדש; "סבב הושלם" רק כשהכול סומן
for (let i = 3; i < 6; i++) await call('take', { t: B, set: 'avot' });
r = await call('take', { t: A, set: 'avot' });
assert.equal(r.got, 'avot.1.0');
assert.equal(r.s.sets.avot.rounds, 0);
await call('free', { t: A, k: ['avot.1.0'] });
// חמישי 20:00: מה שלא סומן חוזר בתג דחוף, וניתן לתפוס מחדש בלי להשתחרר שוב
clock = Date.parse('2026-12-17T20:05:00+02:00');
r = await call('get', null, '?t=' + B);
assert.equal(r.s.mine.length, 0); assert.equal(r.s.urgent, 3);
r = await call('take', { t: A, set: 'avot' });
assert.equal(r.got, 'avot.0.3'); assert.equal(r.urgent, 1);
r = await call('get', null, '?t=' + A);
assert.equal(r.s.mine.filter(m => !m[1]).length, 1);
// שגריר
const me = r.s.me;
r = await call('take', { t: 'token-cccccccc', set: 'deot', ref: me });
r = await call('get', null, '?t=' + A);
assert.equal(r.s.brought, 1);
// שבוע חדש מתאפס
clock = Date.parse('2026-12-20T00:01:00+02:00');
r = await call('get', null, '?t=' + A);
assert.equal(r.s.taken, 0); assert.equal(r.s.total, 3);
// מחיקת הנתונים שלי
await call('forget', { t: A });
assert.ok(![...mem.values()].some(v => JSON.stringify(v).includes(A)));
// שיתוף ומחיקה
assert.match((await call('og')).html, /noindex/);
assert.equal((await call('admin', { a: 'wrong', op: 'delete' })).status, 403);
assert.equal((await call('admin', { a: made.a, op: 'delete' })).deleted, true);
assert.equal((await call('get')).status, 404);
// פעילים: נקודות רק על לימוד אמיתי
{
  mem.clear();
  clock = Date.parse('2026-12-14T10:00:00+02:00');
  const m = await call('create', { m: { title: 'צו', sets: ['tehillim'] } }, '?id=abcdefgh');
  const L = 'leader-aaaaaaa';
  let x = await call('take', { t: L, set: 'tehillim', w: 'יוסי 0501234567' });
  const code = x.s.me;
  assert.match(x.s.act.me.name, /^לומד \d{3}$/, 'כינוי עם ספרות מוחלף');
  const join = async (tok, wait = 60e3) => {
    const t = await call('take', { t: tok, set: 'tehillim', ref: code, w: 'דני' });
    clock += wait;
    return call('done', { t: tok, k: [t.got] });
  };
  const mine = async () => (await call('get', null, '?t=' + L)).s.act;
  await call('take', { t: 'join-000000000', set: 'tehillim', ref: code });
  assert.equal((await mine()).me.pts, 0, 'לקיחה בלבד לא מזכה');
  await join('join-fast00000', 5e3);
  assert.equal((await mine()).me.q, 0, 'סימון מהיר לא מזכה');
  await join('join-fast00000');
  assert.equal((await mine()).me.pts, 20, 'לימוד אמיתי אחרי זה מזכה');
  await join('join-fast00000');
  assert.equal((await mine()).me.pts, 20, 'פעם אחת לכל מצטרף');
  for (let i = 1; i <= 12; i++) await join('join-many' + String(i).padStart(5, '0'));
  let a = await mine();
  assert.equal(a.me.q, 10, 'תקרה שבועית'); assert.equal(a.me.rank, 'מוביל'); assert.deepEqual(a.me.next, [15, 'ראש חבורה']);
  assert.equal(a.top[0].n.startsWith('לומד'), true); assert.equal(a.top[0].p, 200);
  // רצף שבועות
  const own = async () => { const t = await call('take', { t: L, set: 'tehillim' }); clock += 60e3; await call('done', { t: L, k: [t.got] }); };
  await own();
  clock += 7 * 864e5; await own();
  assert.equal((await mine()).me.pts, 205);
  // דופק חי וחבורה
  let v = (await call('get', null, '?t=' + L)).s;
  assert.equal(v.last[0].startsWith('tehillim.'), true);
  assert.equal(v.circle.people, 15); // 14 מצטרפים ואני
  assert.ok(v.circle.done >= 1);
  assert.equal((await call('get', null, '?t=nobody-000000')).s.circle, null);
  // ניהול
  assert.equal((await call('admin', { a: 'x', op: 'board', on: 0 })).status, 403);
  await call('admin', { a: m.a, op: 'board', on: 0 });
  assert.equal((await mine()).hidden, true); assert.equal((await mine()).top.length, 0);
  await call('admin', { a: m.a, op: 'board', on: 1 });
  await call('take', { t: L, set: 'tehillim', w: 'אריה' });
  assert.equal((await mine()).me.name, 'אריה');
  await call('admin', { a: m.a, op: 'hide', k: code });
  assert.match((await mine()).me.name, /^לומד/);
  await call('forget', { t: L });
  assert.equal((await mine()).me.pts, 0);
}
// גדלי הסוגים בשרת זהים ללקוח, וכל קישור וחלוקה לספרים תקינים
{
  const vm = await import('node:vm');
  const read = f => fs.readFileSync(new URL('../../assets/' + f, import.meta.url), 'utf8');
  const window = {};
  const ctx = vm.createContext({ window, location: { hostname: 'x', search: '' }, localStorage: { getItem: () => null, setItem() {} }, crypto, URLSearchParams, document: { getElementById: () => null } });
  vm.runInContext(read('limudim-data.js'), ctx);
  vm.runInContext(read('chaluka.js'), ctx);
  const C = window.CHALUKA_SETS;
  assert.deepEqual(Object.fromEntries(Object.entries(C).map(([k, s]) => [k, s.n])), SETS);
  for (const [k, s] of Object.entries(C)) {
    if (s.books) assert.equal(s.books.reduce((a, b) => a + b[1], 0), s.n, k);
    for (let i = 0; i < s.n; i++) { assert.ok(!/undefined|NaN/.test(s.label(i) + s.url(i)), k + ' ' + i); }
  }
  assert.equal(C.torah.n + C.neviim.n + C.ketuvim.n, 929);
  assert.equal(C.bavli.url(0), 'https://www.sefaria.org/Berakhot.2a');
  assert.ok([...Array(C.bavli.n).keys()].some(i => C.bavli.url(i).endsWith('/Tamid.25b')));
  assert.equal(C.orach.label(696), 'אורח חיים סימן תרצז');
  assert.equal(C.orach.url(696), 'https://www.sefaria.org/Shulchan_Arukh,_Orach_Chayim.697');
  const hf = fs.readFileSync(new URL('../../tzav/hafatza/index.html', import.meta.url), 'utf8');
  const names = vm.runInNewContext('(' + hf.match(/var NAMES=(\{[\s\S]*?\});/)[1] + ')');
  assert.deepEqual(Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v[1]])), { ...SETS });
}
// הוספת סוגי לימוד ללוח קיים: רק מוסיפה
{
  mem.clear();
  const m = await call('create', { m: { title: 'צו', sets: ['tehillim', 'avot'] } }, '?id=abcdefgh');
  assert.equal((await call('admin', { a: 'x', op: 'sets', sets: ['bavli'] })).status, 403);
  let x = await call('admin', { a: m.a, op: 'sets', sets: ['bavli', 'junk', '__proto__'] });
  assert.deepEqual(x.sets, ['avot', 'tehillim', 'bavli']);
  x = await call('admin', { a: m.a, op: 'sets', sets: [] });
  assert.deepEqual(x.sets, ['avot', 'tehillim', 'bavli']);
  x = await call('admin', { a: m.a, op: 'sets', sets: Object.keys(SETS) });
  assert.deepEqual(x.sets, Object.keys(SETS));
  assert.equal((await call('take', { t: 'token-dddddddd', set: 'bavli', i: 2683 })).got, 'bavli.0.2683');
}
// לוח מצטבר: מה שנלמד נשאר, תהילים מתחיל מחדש, מה שלא נלמד חוזר
{
  mem.clear();
  clock = Date.parse('2026-12-14T10:00:00+02:00');
  const m = await call('create', { m: { title: 'מצטבר', sets: ['avot', 'tehillim'] } }, '?id=abcdefgh');
  const T = 'token-eeeeeeee', U = 'token-ffffffff';
  await call('take', { t: T, set: 'avot' }); await call('take', { t: T, set: 'avot' }); await call('take', { t: T, set: 'tehillim' });
  await call('done', { t: T, k: ['avot.0.0', 'tehillim.0.0'] });
  clock = Date.parse('2026-12-21T10:00:00+02:00'); // שבוע חדש
  let x = await call('get', null, '?t=' + T);
  assert.equal(x.s.sets.avot.taken, '200000'); assert.equal(x.s.sets.avot.done, 1);
  assert.equal(x.s.sets.tehillim.taken[0], '0'); assert.equal(x.s.taken, 0); assert.equal(x.s.mine.length, 0);
  assert.equal((await call('take', { t: U, set: 'avot', i: 0 })).status, 409);
  assert.equal((await call('take', { t: U, set: 'avot' })).got, 'avot.0.1');
  // כיבוי ההצטברות מחזיר ללוח שבועי, בלי למחוק כלום
  await call('admin', { a: m.a, op: 'keep', on: false });
  assert.equal((await call('get', null, '?t=' + U)).s.sets.avot.taken, '010000');
  // אותו חלק בשני שבועות נספר לסבב הבא, ומפתח של השבוע לא נדרס
  assert.equal((await call('take', { t: U, set: 'avot', i: 0 })).got, 'avot.0.0');
  await call('done', { t: U, k: ['avot.0.0'] });
  await call('admin', { a: m.a, op: 'keep', on: true });
  x = await call('get', null, '?t=' + U);
  assert.equal(x.s.sets.avot.taken, '210000');
  assert.equal((await call('take', { t: T, set: 'avot' })).got, 'avot.0.2');
  for (const [a, b] of [[T, 3], [T, 4], [U, 5]]) await call('take', { t: a, set: 'avot', i: b });
  assert.equal((await call('take', { t: U, set: 'avot' })).got, 'avot.1.1'); // avot.1.0 כבר נלמד (הלימוד הכפול)
  assert.ok((await call('admin', { a: m.a, op: 'export' })).data.st);
  assert.equal((await call('admin', { a: 'x', op: 'export' })).status, 403);
}
console.log('עבר');
