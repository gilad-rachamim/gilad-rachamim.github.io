// בדיקות למרכז התזכורות. הרצה: node tools/tik-refui-tests/merkaz.test.js
'use strict';
const assert = require('assert');
const Z = require('../../assets/tik-refui-merkaz.js');
const B = require('../../assets/tik-refui-bayit.js');

const T = '2026-12-08'; // יום שלישי
const NOW = new Date('2026-12-08T09:00:00Z');
const state = () => ({
  profile: { rem: { logTime: '21:00', practiceTime: '19:00', own: [
    { id: 'a', kind: 'free', text: 'להשקות, ולאוורר', date: '2026-12-01', freq: 'week', every: 1, days: [2] },
    { id: 'v', kind: 'vaada', text: 'ועדה לדוגמה', date: '2027-01-10' }
  ] } },
  meds: [{ id: 'm1', name: 'תרופה-סודית', times: ['08:00'] }],
  doctors: [{ id: 'd1', name: 'מטפל-סודי', next: '2026-12-12T10:30' }],
  tasks: [{ id: 't1', type: 'referral', text: 'הפניה', expires: '2026-12-20' }, { id: 't2', type: 'test', text: 'בדיקה', due: '2026-12-01' }, { id: 't3', type: 'practice', text: 'נשימה', dates: [] }],
  logs: []
});

// תדירויות
assert.strictEqual(Z.nextOn({ date: '2026-12-01', freq: 'day', every: 3 }, T), '2026-12-10');
assert.strictEqual(Z.nextOn({ date: '2026-12-01', freq: 'week', every: 2 }, T), '2026-12-15');
assert.strictEqual(Z.nextOn({ date: '2026-01-31', freq: 'month' }, '2026-02-01'), '2026-02-28');
assert.strictEqual(Z.nextOn({ date: '2026-12-01', freq: 'once' }, T), '');
assert.strictEqual(Z.pending({ date: '2026-11-01', freq: 'day' }, T), T);
assert.strictEqual(Z.pending({ date: '2026-12-01', freq: 'week', last: T }, T), '2026-12-15');
assert.ok(Z.rrule({ date: '2026-01-31', freq: 'month' }).endsWith('BYMONTHDAY=28,29,30,31;BYSETPOS=-1'));

// המסך: היום / השבוע / בהמשך
const s = state();
const g = Z.groups(Z.items(s, T, { hasData: true }), T);
const keys = (a) => a.map((x) => x.key);
['m_m1-0800', 'p_t3', 't_t2', 'log_' + T, 'o_a', 'backup'].forEach((k) => assert.ok(keys(g.today).includes(k), k));
['v_d1_2026-12-12', 'prep_d1_2026-12-12', 't_t1'].forEach((k) => assert.ok(keys(g.week).includes(k), k));
assert.ok(keys(g.later).includes('o_v_14') && keys(g.later).includes('o_v_2'));
s.profile.later = { o_a: '2026-12-11' };
assert.ok(keys(Z.groups(Z.items(s, T, {}), T).week).includes('o_a'));

// "מה עכשיו" מכיר תזכורת אישית, ומכבד דחייה
const only = { profile: { rem: { own: [{ id: 'a', text: 'x', date: T, freq: 'once' }] } } };
assert.strictEqual(B.nextThing(only, T, 12).key, 'o_a');
only.profile.later = { o_a: '2026-12-09' };
assert.strictEqual(B.nextThing(only, T, 12), null);

// קובץ אחד לכל התזכורות
const all = Z.calendar(state(), { today: T, now: NOW, url: 'https://x' });
const uids = all.text.match(/^UID:.*$/gm);
assert.strictEqual(new Set(uids).size, uids.length);
['trm-m1-0800', 'trv-d1-2026-12-12', 'trp-d1-2026-12-12', 'trt-t1-exp', 'trt-t3-pr', 'trl-log', 'trb-backup', 'tro-a', 'tro-v'].forEach((u) => assert.ok(all.text.includes('UID:' + u + '@'), u));
assert.strictEqual(all.text.match(/BEGIN:VCALENDAR/g).length, 1);
assert.ok(all.text.endsWith('END:VCALENDAR\r\n') && all.text.includes('RRULE:FREQ=WEEKLY') && all.text.includes('TRIGGER:-P13DT15H'));
all.text.split('\r\n').forEach((l) => assert.ok(Buffer.byteLength(l) <= 75, l));

// כותרת דיסקרטית: שום שם ושום טקסט
const q = Z.calendar(state(), { today: T, now: NOW, quiet: true, url: 'https://x' }).text.replace(/\r\n /g, '');
assert.ok(!/סודי|הפניה|בדיקה|נשימה|להשקות|ועדה|רישום|גיבוי|רפואי|מרשם/.test(q), 'discreet leaks');
q.match(/^SUMMARY:.*$/gm).forEach((l) => assert.strictEqual(l, 'SUMMARY:תזכורת אישית'));

// רק מה שהשתנה, וביטול מה שנמחק
const after = state();
after.profile.rem.sent = all.sent;
after.meds[0].calSig = Z.medSig(after.meds[0], T, false);
const none = Z.calendar(after, { today: T, now: NOW, onlyNew: true });
assert.strictEqual(none.count + none.cancelled, 0);
after.doctors[0].next = '2026-12-14T11:00';
const moved = Z.calendar(after, { today: T, now: NOW, onlyNew: true });
assert.strictEqual(moved.count, 2);
assert.strictEqual(moved.cancelled, 2);
assert.ok(moved.text.includes('STATUS:CANCELLED'));

assert.ok(Z.gcalUrl(Z.events(state(), T)[0], true).includes(encodeURIComponent('תזכורת אישית')));
// תוקף שמתקרב לא נחשב "השתנה" בכל יום
const e1 = state();
e1.profile.rem.sent = Z.calendar(e1, { today: '2026-12-15', now: NOW }).sent;
e1.meds = [];
const e2 = Z.calendar(e1, { today: '2026-12-16', now: NOW, onlyNew: true });
assert.ok(!e2.text.includes('UID:trt-t1-exp@'));
// דחייה לא מקדימה את המופע הבא
const w = { profile: { later: { o_a: '2026-12-09' }, rem: { own: [{ id: 'a', text: 'x', date: T, freq: 'week', last: T }] } } };
assert.strictEqual(Z.items(w, T, {})[0].date, '2026-12-15');
console.log('merkaz: ok');
