// בדיקות ל-rega-core. הרצה: node tools/tik-refui-tests/rega.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const store = {};
globalThis.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); }
};
// שעון מדומה, כדי להריץ סבבי נשימה בלי לחכות
let queue = [];
globalThis.setTimeout = fn => { const t = { fn }; queue.push(t); return t; };
globalThis.clearTimeout = t => { queue = queue.filter(x => x !== t); };
const tick = () => { const t = queue.shift(); if (t) t.fn(); return !!t; };

const R = require('../../assets/rega-core.js');
const root = path.join(__dirname, '..', '..');
let n = 0, failed = 0;
function test(name, fn) {
  n++;
  queue = [];
  Object.keys(store).forEach(k => delete store[k]);
  try { fn(); } catch (e) { failed++; console.log('נכשל: ' + name + '\n  ' + e.message.split('\n').join('\n  ')); }
}

test('קצבים: שלבים ושניות', () => {
  const secs = k => R.PATTERNS[k].phases.map(p => p[1]);
  assert.deepStrictEqual(secs('478'), [4, 7, 8]);
  assert.deepStrictEqual(secs('box'), [4, 4, 4, 4]);
  assert.deepStrictEqual(secs('slow'), [4, 6]);
  assert.deepStrictEqual(R.PATTERNS['478'].phases, [['לשאוף באף', 4, 2.15], ['להחזיק', 7, 2.15], ['לנשוף לאט מהפה', 8, 1]]);
});

function fakeBreath(opts) {
  const ball = { style: {} }, say = { innerHTML: '' }, cap = { textContent: '' }, stops = [];
  const el = { querySelector: s => (/ball/.test(s) ? ball : say) };
  const b = R.breath(el, Object.assign({ caption: cap, onStop: r => stops.push(r) }, opts));
  return { b, ball, say, cap, stops };
}

for (const key of ['478', 'box', 'slow']) {
  test('נשימה ' + key + ': סדר השלבים, האורך הכולל והסיום', () => {
    const f = fakeBreath({ pattern: key, cycles: 2, count: true, doneText: 'סוף' });
    const seen = [];
    f.b.start();
    let seconds = 0;
    do { if (f.cap.textContent !== seen[seen.length - 1]) seen.push(f.cap.textContent); seconds++; } while (tick() && f.b.running());
    const ph = R.PATTERNS[key].phases;
    const want = [0, 1].flatMap(c => ph.map(p => p[0] + ' (' + p[1] + ')  ·  סבב ' + (c + 1) + ' מתוך 2'));
    assert.deepStrictEqual(seen, want);
    assert.strictEqual(seconds, 2 * ph.reduce((a, p) => a + p[1], 0));
    assert.strictEqual(f.cap.textContent, 'סוף');
    assert.deepStrictEqual(f.stops, [{ cycle: 2, done: true }]);
  });
}

test('נשימה כמו בדף rega: ספירה בעיגול, גודל, עצירה והתחלה מחדש', () => {
  const f = fakeBreath({ pattern: '478', count: true });
  f.b.start();
  assert.strictEqual(f.say.innerHTML, '<span>לשאוף<small>4</small></span>');
  assert.strictEqual(f.ball.style.transform, 'scale(2.15)');
  assert.strictEqual(f.ball.style.transitionDuration, '4s');
  tick();
  assert.strictEqual(f.say.innerHTML, '<span>לשאוף<small>3</small></span>');
  f.b.stop('עצרנו');
  assert.strictEqual(f.say.innerHTML, '');
  assert.strictEqual(f.cap.textContent, 'עצרנו');
  assert.strictEqual(f.ball.style.transform, 'scale(1)');
  assert.deepStrictEqual(f.stops, [{ cycle: 0, done: false }]);
  assert.strictEqual(queue.length, 0);
  f.b.start(); f.b.start();
  assert.strictEqual(queue.length, 1);
});

test('בלי count אין מספרים (בלי ספירה לאחור)', () => {
  const f = fakeBreath({ pattern: 'slow' });
  f.b.start(); tick();
  assert.strictEqual(f.say.innerHTML, '<span>לשאוף</span>');
  assert.ok(!/\(/.test(f.cap.textContent));
});

test('LINES זהים לקווים בדף /nefesh/rega/', () => {
  const html = fs.readFileSync(path.join(root, 'src/pages/nefesh/rega/index.html'), 'utf8');
  const page = {};
  const re = /<a[^>]*href="([^"]+)"[^>]*data-line="([^"]+)"[^>]*><b>([^<]*)<\/b><span>([^<]*)<\/span><small>([^<]*)<\/small><\/a>/g;
  for (let m; (m = re.exec(html));) page[m[2]] = { id: m[2], num: m[3], href: m[1], name: m[4], text: m[5] };
  assert.deepStrictEqual(R.LINES.map(l => l.id), ['8944', '1201', '3362', '101']);
  for (const l of R.LINES) assert.deepStrictEqual(l, page[l.id]);
});

test('plan: ריק, שמירה, מיזוג, ורק ארבעת השדות', () => {
  assert.deepStrictEqual(R.plan.get(), { signs: '', helps: '', place: '', call: '' });
  assert.strictEqual(R.plan.set({ helps: 'מים קרים' }), true);
  R.plan.set({ place: 'מרפסת', other: 'x', signs: 5 });
  assert.deepStrictEqual(R.plan.get(), { signs: '', helps: 'מים קרים', place: 'מרפסת', call: '' });
  assert.deepStrictEqual(Object.keys(JSON.parse(store['nefesh-plan'])), ['signs', 'helps', 'place', 'call']);
  R.plan.set({ call: 'א'.repeat(900) });
  assert.strictEqual(R.plan.get().call.length, 600);
});

test('plan: ערך פגום באחסון לא מפיל', () => {
  store['nefesh-plan'] = '{לא json';
  assert.strictEqual(R.plan.get().helps, '');
  store['nefesh-plan'] = 'null';
  assert.strictEqual(R.plan.get().helps, '');
});

test('prefs: קול ורטט כבויים כברירת מחדל', () => {
  assert.deepStrictEqual(R.prefs.get(), { pattern: 'slow', vibrate: false, sound: false });
  R.prefs.set({ pattern: 'box', vibrate: true });
  assert.deepStrictEqual(R.prefs.get(), { pattern: 'box', vibrate: true, sound: false });
  assert.ok('nefesh-rega-prefs' in store);
});

test('mine: קריאה בלבד, מסנן שורות ריקות', () => {
  store['nefesh-words'] = JSON.stringify(['זה יעבור', '', 3]);
  store['nefesh-people'] = JSON.stringify([{ n: 'דני', p: '050-0000000' }, { n: '', p: '1' }, null]);
  const before = JSON.stringify(store);
  assert.deepStrictEqual(R.mine(), { words: ['זה יעבור'], people: [{ n: 'דני', p: '050-0000000' }] });
  assert.strictEqual(JSON.stringify(store), before);
});

console.log((n - failed) + '/' + n + ' עברו');
process.exit(failed ? 1 : 0);
