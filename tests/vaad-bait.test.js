// בדיקות ללוגיקה הטהורה של הודעה לדיירים (assets/vaad-bait.js)
const assert = require('assert');
const L = require('../assets/vaad-bait.js');
assert.strictEqual(L.fmtDate('2026-12-08'), 'יום שלישי, 8.12.2026');
assert.strictEqual(L.tomorrow(new Date(2026, 11, 7, 23, 30)), '2026-12-08');
assert.strictEqual(L.gem(27), 'כ״ז'); assert.strictEqual(L.gem(15), 'ט״ו'); assert.strictEqual(L.gem(787), 'תשפ״ז');
assert.ok(/כ״ח בכסלו תשפ״ז/.test(L.fmtHeb('2026-12-08')), L.fmtHeb('2026-12-08'));
assert.strictEqual(L.fmtTime({ from: '08:00', to: '14:00' }), 'בין השעות 08:00–14:00');
assert.strictEqual(L.fmtTime({ from: '20:30' }), 'בשעה 20:30'); assert.strictEqual(L.fmtTime({ allDay: true, from: '08:00' }), 'כל היום');
assert.strictEqual(L.markup('לא *לשתות* <b>'), 'לא <b class="rd">לשתות</b> &lt;b&gt;');
assert.ok(L.fmtRange('2026-12-08', '2026-12-10').includes('עד'));
const t = L.waText({ title: 'הפסקת מים', date: '2026-12-08', from: '08:00', to: '14:00', place: 'כל הבניין', body: 'שלום', important: 'אין מים\nכבו דוד', requests: 'מלאו בקבוקים', extras: [{ l: 'קומה', v: '3' }], phone: '' }, { name: 'הרימון 12', sign: 'ועד הבית', phone: '050-1', fixedText: 'ביט: 050' });
assert.ok(t.includes('*הפסקת מים*') && t.includes('⚠️ *חשוב:*') && t.includes('• *אין מים*') && t.includes('ביט: 050') && t.includes('— ועד הבית · 050-1'), t);
const o = { p: { name: 'א״ב' }, m: { title: 'כותרת 😀', x: [1] } }; assert.deepStrictEqual(JSON.parse(L.b64d(L.b64e(JSON.stringify(o)))), o);
assert.deepStrictEqual(L.parseFixed('תווית: ערך\nשורה ללא נקודתיים'), [{ l: 'תווית', v: 'ערך' }, { l: '', v: 'שורה ללא נקודתיים' }]);
assert.ok(Object.keys(L.TEMPLATES).length >= 13);
Object.values(L.TEMPLATES).forEach(x => assert.ok(L.LINKS[x.link], x.n));
console.log('vaad-bait: OK');
