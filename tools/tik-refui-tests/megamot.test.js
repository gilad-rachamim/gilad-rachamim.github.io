// מגמות: הכיוון של המספר נפרד מהמשמעות, ספירה במקום פסק דין, ומינימום רישומים. הרצה: node tools/tik-refui-tests/megamot.test.js
'use strict';
const assert = require('assert');
const M = require('../../assets/tik-refui-megamot.js');

const TODAY = '2026-12-07';
const day = (back) => M.fromNum(M.num(TODAY) - back);
const rows = (id, backs, v) => backs.map((b) => ({ date: day(b), values: { [id]: v } }));
const logs = (id, older, newer, n = 3) => rows(id, [26, 23, 20, 17].slice(0, n), older).concat(rows(id, [11, 8, 5, 2].slice(0, n), newer));
const noArrows = (s) => assert.ok(!/[↑↓←→]/.test(s), 'חץ בטקסט: ' + s);

// כל מדד שבו פחות = טוב, כולל מדד אישי
const down = M.METRICS.filter((m) => m.good === 'down').concat([{ id: 'c1', name: 'סיוטים', good: 'down' }]);
assert.deepStrictEqual(down.map((m) => m.id), ['pain', 'anxiety', 'c1']);
down.forEach((m) => {
  const worse = M.trend(logs(m.id, 5, 7), m, TODAY);
  assert.strictEqual(worse.dir, 'worse', m.id);
  assert.strictEqual(M.changeText(worse), 'עלייה מ-5 ל-7 · הוחמר (רישומים: 3 קודם, 3 לאחרונה)');
  const better = M.trend(logs(m.id, 7, 5), m, TODAY);
  assert.strictEqual(better.dir, 'better', m.id);
  assert.strictEqual(M.changeText(better), 'ירידה מ-7 ל-5 · הוטב (רישומים: 3 קודם, 3 לאחרונה)');
  noArrows(M.changeText(worse) + M.changeText(better));

  // אותו ניסוח גם ב"החודש בשורה", בדף לרופא ובלפני ואחרי
  const state = {
    profile: { metrics: [m.id], custom: m.id === 'c1' ? [m] : [] }, logs: logs(m.id, 5, 7, 4),
    doctors: [{ id: 'd', name: 'רופא', metrics: [m.id] }], meds: [{ id: 'x', name: 'א', start: day(13), metrics: [m.id] }]
  };
  const month = M.monthSummary(state, TODAY);
  assert.ok(month.lines[0].startsWith(m.name + ': עלייה מ-5 ל-7 · הוחמר'), month.lines[0]);
  const x = M.summary(state, 'd', TODAY);
  assert.ok(M.changeText(x.metrics[0]).startsWith('עלייה מ-5 ל-7 · הוחמר'));
  const ba = M.beforeAfter(state, state.meds[0], TODAY);
  assert.strictEqual(ba.rows[0].dir, 'worse');
  assert.ok(ba.question.includes(m.name + ': עלייה מ-5 ל-7 (4 רישומים לפני, 4 מאז)'), ba.question);
  noArrows(month.lines.join() + ba.question);
});

// מינימום 3 בכל צד
const pain = M.METRICS.filter((m) => m.id === 'pain')[0];
assert.strictEqual(M.trend(logs('pain', 5, 7, 2), pain, TODAY).dir, 'few');
assert.strictEqual(M.trend(logs('pain', 5, 7, 3), pain, TODAY).dir, 'worse');
assert.strictEqual(M.changeText(M.trend(logs('pain', 5, 7, 2), pain, TODAY)), 'אין מספיק נתונים (רישומים: 2 קודם, 2 לאחרונה)');

// ספירה, לא "מצב כללי"
assert.strictEqual(M.tallyText([{ dir: 'better', na: 3, nb: 3 }, { dir: 'same' }, { dir: 'same' }, { dir: 'same' }, { dir: 'same' }]),
  'מדד אחד הוטב, 0 הוחמרו, 4 יציבים (לפי עד 6 רישומים למדד)');
assert.strictEqual(M.tallyText([{ dir: 'few' }]), 'אין מספיק נתונים');
const sum = M.summary({ doctors: [{ id: 'd', metrics: ['pain'] }], logs: logs('pain', 5, 7) }, 'd', TODAY);
const round = M.clean(JSON.parse(JSON.stringify(sum))).metrics[0];
assert.ok(round.na === 3 && round.nb === 3, 'מספר הרישומים נשמר בקישור');

// לפני ואחרי: מינימום 4, ושינוי מקביל בתרופה אחרת
const med = { id: 'x', name: 'א', start: day(13), metrics: ['pain'] };
assert.strictEqual(M.beforeAfter({ meds: [med], logs: logs('pain', 5, 7, 3) }, med, TODAY).rows[0].dir, 'few');
assert.strictEqual(M.beforeAfter({ meds: [med], logs: logs('pain', 5, 7, 4) }, med, TODAY).rows[0].dir, 'worse');
const meds = [med, { id: 'y', name: 'ב', start: day(300) }, { id: 'z', name: 'ג', start: day(10) },
  { id: 'w', name: 'ד', start: day(300) }, { id: 'old', name: 'ה', start: day(300), stop: day(100) }];
const ba = M.beforeAfter({ meds, changes: [{ medId: 'y', date: day(20), type: 'up' }], logs: [] }, med, TODAY);
assert.deepStrictEqual(ba.also, ['ב', 'ג']);
assert.ok(ba.question.includes('באותה תקופה השתנתה גם: ב, ג'));
assert.ok(M.BA_NOTE.includes('בלי הרופא'));

console.log('בדיקות המגמות עברו');
