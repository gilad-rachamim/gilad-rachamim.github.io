// בדיקות למנוע של התיק הרפואי. הרצה: node tools/tik-refui-tests/engine.test.js
'use strict';
const assert = require('assert');
const M = require('../../assets/tik-refui-megamot.js');
const DB = require('../../assets/tik-refui-db.js');

const TODAY = '2026-12-07';
const day = (back) => M.fromNum(M.num(TODAY) - back);
const logs = (older, newer) => [26, 22, 18].map((b) => ({ date: day(b), values: { mood: older } }))
  .concat([10, 6, 2].map((b) => ({ date: day(b), values: { mood: newer } })));
const mood = M.METRICS[0];

async function main() {
  // דוגמה
  const s = DB.demo(TODAY);
  assert.strictEqual(s.demo, true);
  assert.ok(s.doctors.length >= 3 && s.meds.length >= 3 && s.logs.length > 20);
  const talk = s.doctors.find((d) => d.kind === 'talk');
  assert.ok(talk && /בדויה/.test(talk.name) && talk.goals.length >= 2);
  assert.ok(!s.meds.some((m) => m.doctorId === talk.id), 'אין תרופות אצל מטפל בשיחה');

  // מגמות
  assert.strictEqual(M.trend(logs(3, 7), mood, TODAY).dir, 'better');
  assert.strictEqual(M.trend(logs(7, 3), mood, TODAY).dir, 'worse');
  assert.strictEqual(M.trend(logs(5, 5), mood, TODAY).dir, 'same');
  assert.strictEqual(M.trend([{ date: day(1), values: { mood: 5 } }], mood, TODAY).dir, 'few');
  assert.strictEqual(M.trend(logs(3, 7), { id: 'mood', good: 'down' }, TODAY).dir, 'worse');

  // לפני ואחרי
  const ba = M.beforeAfter(s, M.byId(s.meds, 'm1'), TODAY);
  assert.ok(ba.question.includes('דולוקסטין') && ba.question.includes('מה דעתך'));

  // מלאי
  const st = M.stock({ perDay: 2, pillsLeft: 30, leftDate: day(10) }, TODAY);
  assert.strictEqual(st.days, 5);
  assert.strictEqual(st.low, true);
  assert.strictEqual(M.stock({ perDay: 0 }, TODAY), null);

  // הצפנה
  const x = M.summary(s, 'd1', TODAY);
  const sealed = await DB.seal(x, '123456');
  assert.ok(/^[A-Za-z0-9_-]+$/.test(sealed));
  assert.deepStrictEqual(await DB.unseal(sealed, '123456'), JSON.parse(JSON.stringify(x)));
  await assert.rejects(DB.unseal(sealed, '654321'));

  // ניקוי לא פוגע בתקציר ובתיק תקינים
  assert.deepStrictEqual(M.clean(JSON.parse(JSON.stringify(x))), JSON.parse(JSON.stringify(x)));
  const t = M.summary(s, talk.id, TODAY);
  assert.deepStrictEqual(M.clean(JSON.parse(JSON.stringify(t))).goals.map((g) => g.up), t.goals.map((g) => g.up));
  const back = DB.normalize(M.clean(JSON.parse(JSON.stringify(s))));
  assert.deepStrictEqual(back.logs, s.logs);
  assert.deepStrictEqual(back.doctors, s.doctors);
  assert.deepStrictEqual(back.tasks, s.tasks);

  // ניקוי מול מטען זדוני
  const bad = '"><img src=x onerror=alert(1)>';
  const evil = JSON.parse(JSON.stringify({
    k: 'd', name: bad, date: bad, since: bad, overall: bad, from: bad, span: bad, doctorId: bad,
    metrics: [{ n: bad, dir: bad, a: bad, b: bad, s: [[bad, bad]] }], marks: [[bad, bad]],
    events: [[bad, bad]], meds: [{ n: bad, left: bad, side: [bad] }], last: { date: bad, tasks: [[bad, true]] },
    doctors: [{ id: bad, next: bad, metrics: [bad], goals: [{ id: bad, text: bad, marks: [[bad, bad], [TODAY, bad]] }] }],
    logs: [{ id: bad, date: bad, values: { mood: bad, '<b>': 3 } }], events2: [{ doctorIds: [bad], dates: [bad], type: bad }],
    custom: [{ id: bad, name: bad, good: bad }]
  }).replace('{', '{"__proto__":{"polluted":1},'));
  const c = M.clean(evil);
  assert.ok(!/[<>`']/.test(JSON.stringify(c)), 'נשארו תווים מסוכנים');
  const walk = (v) => { if (typeof v === 'string') assert.ok(!/["<>]/.test(v)); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(c);
  assert.strictEqual(c.overall, 'few');
  assert.strictEqual(c.metrics[0].dir, 'few');
  assert.strictEqual(c.metrics[0].a, null);
  assert.deepStrictEqual(c.metrics[0].s, [[0, 0]]);
  assert.strictEqual(c.date, '');
  assert.ok(/^[A-Za-z0-9_-]*$/.test(c.doctorId + c.doctors[0].id + c.logs[0].id));
  assert.deepStrictEqual(c.logs[0].values, {});
  assert.strictEqual(c.polluted, undefined);

  // מטפל בשיחה: בלי תרופות
  assert.strictEqual(t.kind, 'talk');
  assert.deepStrictEqual(t.meds, []);
  assert.deepStrictEqual(t.marks, []);
  assert.deepStrictEqual(t.metrics.map((m) => m.n), ['מצב רוח', 'שינה', 'חרדה', 'תפקוד יומי']);
  assert.ok(t.goals.length === 2 && t.practice[0].count === 3 && t.questions.length === 1 && t.events.length === 1);
  s.meds.forEach((m) => assert.ok(!JSON.stringify(t).includes(m.name), 'שם תרופה דלף: ' + m.name));
  assert.strictEqual(M.medNoteText(t.medNote), 'שינוי תרופתי מאז הפגישה הקודמת: לא');
  s.changes.push({ id: 'z', medId: 'm1', date: day(1), type: 'up', dose: '60' });
  const t2 = M.summary(s, talk.id, TODAY);
  assert.ok(t2.medNote.changed && M.medNoteText(t2.medNote).includes('ד״ר לוי'));
  assert.ok(!JSON.stringify(t2).includes('דולוקסטין'));

  console.log('כל הבדיקות עברו');
}
main().catch((e) => { console.error(e); process.exit(1); });

{
  const assert = require('assert');
  const M = require('../../assets/tik-refui-megamot.js');
  const out = M.cleanBackup({ meds: [{ id: 'a"b', dose: '30 מ"ג <x>', start: '"x' }] }).meds[0];
  assert.strictEqual(out.dose, '30 מ"ג ‹x›');
  assert.strictEqual(out.id, 'ab');
  assert.strictEqual(out.start, '');
  assert.strictEqual(M.clean({ dose: 'מ"ג' }).dose, 'מ״ג');
  console.log('גיבוי: מירכאות נשמרות');
}
