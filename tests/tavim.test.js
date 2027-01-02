'use strict';
var assert = require('assert');
var E = require('../assets/tavim-engine.js');
var S = require('../assets/tavim-score.js');

// מנגינה סינתטית: מזהים בדיוק את התווים, כולל תו חוזר עם הפסקה קצרה
function tone(seq, sr) {
  var out = [], ph = 0;
  seq.forEach(function (n) {
    var len = Math.round(n[1] * sr);
    for (var i = 0; i < len; i++) {
      if (n[0] == null) { out.push(0); continue; }
      ph += 2 * Math.PI * 440 * Math.pow(2, (n[0] - 69) / 12) / sr;
      var env = Math.min(1, i / 300, (len - i) / 300);
      out.push(env * (0.4 * Math.sin(ph) + 0.15 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph)));
    }
  });
  return Float32Array.from(out);
}
var mel = [[60, 0.45], [null, 0.05], [60, 0.45], [null, 0.05], [67, 0.5], [69, 0.5], [67, 1.0], [null, 0.5], [65, 0.5], [64, 0.5]];
var got = E.transcribe(tone(mel, 44100), 44100);
assert.deepStrictEqual(got.map(function (n) { return n.midi; }), [60, 60, 67, 69, 67, 65, 64]);

// קצב 120: רבע = חצי שנייה
var q = S.quantize(got, 120, 'orig');
assert.deepStrictEqual(q.map(function (n) { return [n.midi, n.units]; }),
  [[60, 4], [60, 4], [67, 4], [69, 4], [67, 8], [null, 4], [65, 4], [64, 4]]);

// רמת מתחיל: דו מז'ור / לה מינור, רבעים וחצאים, אוקטבה אחת
var high = got.map(function (n) { return { on: n.on, off: n.off, midi: n.midi + 3 }; });
var easy = S.arrange(high, 120, 'easy');
easy.notes.forEach(function (n) {
  assert(n.units === 4 || n.units === 8 || n.midi == null);
  if (n.midi != null) assert(n.midi >= 60 && n.midi <= 72 && [0, 2, 4, 5, 7, 9, 11].indexOf(n.midi % 12) >= 0);
});
// בינוני: עד 2 סימני היתק
for (var t = 0; t < 12; t++) {
  var r = S.arrange(got.map(function (n) { return { on: n.on, off: n.off, midi: n.midi + t }; }), 120, 'mid');
  assert(Math.abs(S.fifthsOf(r.key)) <= 2, 'key ' + S.abcKey(r.key));
}

var a = S.toAbc(q, { tonic: 0, mode: 'maj' }, { bpm: 120 });
assert(/K:C\nC4 C4 G4 A4 \| G8 z4 F4 \| E4 z12 \|\]/.test(a.abc), a.abc);
assert.strictEqual(S.solfege(61, 2), 'דו♯');
assert.strictEqual(S.solfege(70, -1), 'סי♭');
var m = S.toMidi(q, 120);
assert.strictEqual(String.fromCharCode.apply(null, m.slice(0, 4)), 'MThd');
assert.strictEqual(m.length, 22 + ((m[18] << 24) | (m[19] << 16) | (m[20] << 8) | m[21]));
// חלופה שנייה: בצד שאליו נטה הקול, ובמתחיל נשארת בסולם
var bent = got.map(function (n) { return { on: n.on, off: n.off, midi: n.midi, m: n.midi + 0.4, dev: 0.4 }; });
S.arrange(bent, 120, 'orig').notes.forEach(function (n) { if (n.midi != null) assert.strictEqual(n.alt, n.midi + 1); });
S.arrange(bent, 120, 'easy').notes.forEach(function (n) {
  if (n.midi != null) assert(n.alt !== n.midi && n.alt >= 60 && n.alt <= 72 && [0, 2, 4, 5, 7, 9, 11].indexOf(n.alt % 12) >= 0, 'alt ' + n.alt);
});
assert(got.every(function (n) { return Math.abs(n.dev) <= 0.5; }));
// קצב נאמד מהמרווח החציוני, ותו צפוף נדחף ולא נמחק
var fast = [0, 0.33, 0.66, 0.99, 1.32, 1.65].map(function (on) { return { on: on, off: on + 0.3, midi: 60 }; });
assert.strictEqual(S.guessBpm(fast), 182);
assert.strictEqual(S.quantize([{ on: 0, off: 0.2, midi: 60 }, { on: 0.2, off: 0.4, midi: 62 }, { on: 1, off: 1.4, midi: 64 }], 100, 'easy').filter(function (n) { return n.midi != null; }).length, 3);
// הדוגמה "יונתן הקטן": דו מז'ור, ובכל הרמות אותה מנגינה בלי שינוי צלילים
var yon = [[67, 4], [64, 4], [64, 8], [65, 4], [62, 4], [62, 8], [60, 4], [62, 4], [64, 4], [65, 4], [67, 4], [67, 4], [67, 8]], at = 0;
var demo = yon.map(function (n) { var on = at; at += n[1] * 0.15; return { midi: n[0], on: on, off: at - 0.02 }; });
function pitches(r) { return r.notes.filter(function (n) { return n.midi != null; }).map(function (n) { return n.midi; }); }
var yonMidi = yon.map(function (n) { return n[0]; });
['easy', 'mid', 'orig'].forEach(function (lv) {
  var r = S.arrange(demo, 100, lv);
  assert.deepStrictEqual(r.key, { tonic: 0, mode: 'maj' }, lv);
  assert.deepStrictEqual(pitches(r), yonMidi, lv);
});
// בכל גובה שירה: מתחיל שומר על המנגינה
for (var tr = -6; tr < 6; tr++) {
  var moved = demo.map(function (n) { return { on: n.on, off: n.off, midi: n.midi + tr }; });
  assert.deepStrictEqual(pitches(S.arrange(moved, 100, 'easy')), yonMidi, 'tr ' + tr);
}
console.log('tavim: ok');
