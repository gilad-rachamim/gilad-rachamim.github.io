// מעקבים אישיים: ניקוי, כיוון, ספירה, ומה נכנס לדף של איזה מטפל. הרצה: node tools/tik-refui-tests/maakavim.test.js
const assert = require('assert');
const M = require('../../assets/tik-refui-megamot.js');
const K = require('../../assets/tik-refui-maakavim.js');
const DB = require('../../assets/tik-refui-db.js');

const s = DB.empty();
s.doctors.push({ id: 'd1', name: 'א', metrics: [] }, { id: 'd2', name: 'ב', metrics: ['mood'] });
const today = '2026-12-08', t = M.num(today);
K.put(s, { name: 'טריגרים', type: 'count', good: 'down', freq: 'any' }, 'c1');
K.put(s, { name: 'הערה', type: 'text', good: 'none', doctorId: 'd1' }, 'c2');
K.put(s, { name: 'סוד', type: 'count', good: 'none', share: false }, 'c3');
K.put(s, { name: 'סולם', good: 'none', doctorId: 'd1' }, 'c4');
['23:10', '02:00', '14:00'].forEach((time, i) => s.logs.push({ id: 'l' + i, date: today, time, values: { c1: 1 }, what: 'פרט פרטי', level: 6 }));
s.logs.push({ id: 'x', date: today, time: '10:00', values: { c2: 'טקסט "עם" <b>', c3: 1 } });

// ניקוי גיבוי: טקסט ושעה נשמרים, כיוון none נשמר
const c = M.cleanBackup(JSON.parse(JSON.stringify(s)));
assert.strictEqual(c.logs[3].values.c2, 'טקסט "עם" ‹b›');
assert.strictEqual(M.clean({ values: { a: '14:30', b: '5', c: '', d: 3 } }).values.a, '14:30');
assert.deepStrictEqual(M.clean({ values: { b: '5', c: '', d: 3 } }).values, { b: 5, d: 3 });
assert.strictEqual(c.profile.custom[1].good, 'none');
assert.strictEqual(c.profile.custom[2].share, false);
assert.strictEqual(c.logs[0].time, '23:10');
assert.deepStrictEqual(M.clean({ extra: [{ n: 'מכשיר', v: 'סטימולטור' }] }).extra, [{ n: 'מכשיר', v: 'סטימולטור' }]);

assert.strictEqual(M.trackFact(s, s.profile.custom[0], t - 13, t), '3 אירועים, 2 מהם בלילה · עוצמה ממוצעת 6 מתוך 10');
// רק סולם נכנס למדדים
assert.deepStrictEqual(M.metrics(s).slice(6).map((m) => m.id), ['c4']);

// מה נכנס לדף: של מטפל אחר ו"לא להציג" – לא
const a = M.summary(s, 'd1', today), b = M.summary(s, 'd2', today);
assert.deepStrictEqual(a.maakav.map((r) => r[0]), ['טריגרים', 'הערה']);
assert.deepStrictEqual(b.maakav.map((r) => r[0]), ['טריגרים']);
assert(a.metrics.some((m) => m.n === 'סולם'));
assert(!b.metrics.some((m) => m.n === 'סולם'));
assert(!JSON.stringify(a).includes('פרט פרטי'), 'פרטי האירוע לא נשלחים למטפל');
assert(!JSON.stringify(a).includes('סוד'));

// בלי כיוון: רק עלה / ירד
const logs = [];
for (let i = 0; i < 28; i++) logs.push({ date: M.fromNum(t - i), values: { c4: i < 14 ? 8 : 2 } });
const r = M.trend(logs, s.profile.custom[3], today);
assert.strictEqual(r.dir, 'up');
assert(!/הוטב|הוחמר/.test(M.changeText(r) + M.tallyText([r])));

// תזכורת ומחיקה
K.setReminder(s, s.profile.custom[0], '20:00', today);
assert.strictEqual(K.reminderOf(s, 'c1').time, '20:00');
K.remove(s, 'c1');
assert(!K.reminderOf(s, 'c1') && !s.logs.some((l) => l.values.c1) && s.profile.custom.length === 3);
console.log('maakavim: ok');
