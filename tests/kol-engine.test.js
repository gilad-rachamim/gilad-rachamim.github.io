// בדיקות מנוע הקול: node tests/kol-engine.test.js
'use strict';
const K = require('../assets/kol-engine.js');
let n = 0, bad = 0;
function ok(cond, name) { n++; if (!cond) { bad++; console.log('FAIL', name); } }
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;

// צליל דמוי קול: הרמוניות (השנייה חזקה מהיסוד, מקור לטעויות אוקטבה) ורעש
function voice(f, sr, len, noise, amps) {
  const a = amps || [0.5, 0.8, 0.5, 0.3, 0.2], b = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    let s = 0;
    for (let h = 0; h < a.length; h++) s += a[h] * Math.sin(2 * Math.PI * f * (h + 1) * i / sr + h);
    b[i] = 0.15 * s + noise * rnd();
  }
  return b;
}
let worst = 0, oct = 0, total = 0, missed = 0;
for (const sr of [44100, 48000]) {
  for (let m = 36; m <= 84; m++) { // דו2 עד דו6
    for (const noise of [0, 0.02, 0.04]) {
      const r = K.detect(voice(K.freqOf(m + 0.13), sr, 4096, noise), sr);
      total++;
      if (!r) { missed++; continue; }
      const err = Math.abs((K.midiOf(r.f) - (m + 0.13)) * 100);
      if (err > 600) oct++; else worst = Math.max(worst, err);
    }
  }
}
console.log('detect: total', total, 'missed', missed, 'octave', oct, 'worst cents', worst.toFixed(2));
ok(missed === 0, 'no missed frames');
ok(oct === 0, 'no octave errors');
ok(worst < 5, 'error under 5 cents');
ok(K.detect(new Float32Array(4096), 48000) === null, 'silence');
const noiseOnly = new Float32Array(4096).map(() => 0.1 * rnd());
ok(K.detect(noiseOnly, 48000) === null, 'white noise');

ok(K.note(69).sci === 'A4' && K.note(69).he === 'לה', 'A4');
ok(K.note(40).sci === 'E2', 'E2');
ok(K.note(60.3).cents === 30, 'cents');

const sm = K.smoother();
let v; for (let i = 0; i < 6; i++) v = sm(60, i * 30);
ok(sm(72, 200) === 60, 'short octave jump rejected');
ok(sm(60, 230) === 60, 'back');
for (let i = 0; i < 8; i++) v = sm(72, 300 + i * 30);
ok(v === 72, 'real octave change accepted');
ok(sm(null, 600) === null, 'reset on silence');

ok(K.centsOff(72.2, 60, true) > 19 && K.centsOff(72.2, 60, true) < 21, 'any octave');
ok(K.centsOff(72, 60, false) === 1200, 'strict octave');
ok(K.grade(5) === 'exact' && K.grade(-20) === 'good' && K.grade(40) === 'close' && K.grade(-80) === 'low' && K.grade(80) === 'high', 'grades');
const fr = []; for (let i = 0; i < 30; i++) fr.push({ m: 60.05, ms: i * 30 });
const at = K.attempt(fr, 60, false);
ok(at.grade === 'exact' && at.score === 100 && at.firstMs === 0, 'perfect attempt');
ok(K.attempt(fr, 62, false).grade === 'low', 'low attempt');
ok(K.attempt(fr.slice(0, 3), 60, false) === null, 'too short');

const rt = K.rangeTracker(500);
let ms = 0;
const hold = (m, d) => { for (let t = 0; t < d; t += 30) rt.push(m, ms += 30); };
hold(45, 700); hold(57, 200); hold(69, 700); hold(76, 300); hold(null, 400);
const rr = rt.result();
ok(rr.lo === 45 && rr.hi === 69, 'range counts only held notes');
ok(K.octaves(40, 70) === 2.5, '2.5 octaves');

ok(K.classify(45, 69, 'm').best.id === 'baritone', 'baritone');
ok(K.classify(40, 62, 'm').best.id === 'bass', 'bass');
ok(K.classify(49, 72, 'm').best.id === 'tenor', 'tenor');
ok(K.classify(60, 83, 'f').best.id === 'soprano', 'soprano');
ok(K.classify(53, 76, 'f').best.id === 'alto', 'alto');
ok(/^בס [12]$/.test(K.classify(43, 65, 'm').part), 'choir part');
ok(K.classify(55, 80, 'child').best === null, 'child not classified');

const C = require('../assets/kol-chimum.js');
for (const [lo, hi] of [C.DEF.m, C.DEF.f, C.DEF.child, [43, 73], [52, 63], [48, 58]]) {
  for (const min of [5, 10]) {
    const p = C.plan(min, lo, hi), tot = C.total(p);
    ok(Math.abs(tot - min * 60) <= 45, `warm ${min} min length ${lo}-${hi}: ${Math.round(tot)}s`);
    for (const x of p) {
      if (!x.segs) continue;
      const tops = x.roots.map((r) => r + Math.max(...x.segs.map((s) => Math.max(s.m0, s.m1))));
      const lows = x.roots.map((r) => r + Math.min(...x.segs.map((s) => Math.min(s.m0, s.m1))));
      if (hi - lo >= 12) ok(Math.max(...tops) <= hi && Math.min(...lows) >= lo, `warm ${x.id} inside ${lo}-${hi}: ${Math.min(...lows)}-${Math.max(...tops)}`);
      ok(x.roots.every((r, i) => i === 0 || Math.abs(r - x.roots[i - 1]) <= 1), 'half tone steps ' + x.id);
    }
  }
}
ok(C.roots(48, 50, 6).join() === '48,49,50,49,48,49', 'up then down');
ok(C.targetAt([{ t0: 0, t1: 2, m0: 0, m1: 4, syl: 'a' }], 1).m === 2, 'glide target');

console.log((n - bad) + '/' + n + ' passed');
process.exit(bad ? 1 : 0);
