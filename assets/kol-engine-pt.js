/* מנוע הקול: זיהוי גובה (MPM), תו, החלקה, ניקוד, מנעד וסוג קול. פונקציות טהורות, נבדקות ב-node tests/kol-engine.test.js */
(function (root) {
  'use strict';
  var HE = ['Do', 'Dó♯', 'Re', 'Ré♯', 'Mi', 'Fa', 'Fá♯', 'Sol', 'Sol♯', 'La', 'Lá♯', 'Si'];
  var EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  function midiOf(f) { return 69 + 12 * Math.log(f / 440) / Math.LN2; }
  function freqOf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function note(m) {
    var n = Math.round(m), pc = ((n % 12) + 12) % 12;
    return { midi: n, he: HE[pc], sci: EN[pc] + (Math.floor(n / 12) - 1), cents: Math.round((m - n) * 100) };
  }

  // McLeod Pitch Method: מחזיר {f, clarity} או null (שקט / אין גובה ברור)
  function detect(b, sr, o) {
    o = o || {};
    var n = b.length, i, t, e = 0;
    for (i = 0; i < n; i++) e += b[i] * b[i];
    if (Math.sqrt(e / n) < (o.gate || 0.008)) return null;
    var maxT = Math.min(Math.floor(sr / (o.fmin || 55)), n >> 1), minT = Math.max(2, Math.floor(sr / (o.fmax || 1400)));
    var d = new Float64Array(maxT + 2), m = 2 * e;
    for (t = 0; t <= maxT + 1; t++) {
      var r = 0;
      for (i = 0; i < n - t; i++) r += b[i] * b[i + t];
      d[t] = m > 0 ? 2 * r / m : 0;
      m -= b[t] * b[t] + b[n - 1 - t] * b[n - 1 - t];
    }
    var peaks = [], top = 0;
    t = 1;
    while (t <= maxT && d[t] > 0) t++;
    for (; t <= maxT; t++) {
      if (d[t] <= 0) continue;
      var p = t;
      while (t <= maxT && d[t] > 0) { if (d[t] > d[p]) p = t; t++; }
      if (p >= minT && p <= maxT && d[p] >= d[p - 1] && d[p] >= d[p + 1]) { peaks.push(p); if (d[p] > top) top = d[p]; }
    }
    if (!peaks.length) return null;
    var k = 0;
    while (d[peaks[k]] < 0.9 * top) k++;
    var q = peaks[k], a = d[q - 1], c = d[q], z = d[q + 1], den = a - 2 * c + z, sh = den ? (a - z) / (2 * den) : 0;
    var clarity = Math.min(1, c - (a - z) * sh / 4);
    if (clarity < (o.clarity || 0.8)) return null;
    return { f: sr / (q + sh), clarity: clarity };
  }

  // חציון על 5 מסגרות ודחיית קפיצת אוקטבה קצרה (טעות נפוצה במיקרופון של טלפון)
  function smoother() {
    var win = [], last = null, jumpAt = null;
    return function (m, ms) {
      if (m == null) { win = []; jumpAt = null; last = null; return null; }
      if (last != null) {
        var diff = m - last;
        if (Math.abs(Math.abs(diff) - 12) < 0.7 || Math.abs(Math.abs(diff) - 19) < 0.7) {
          if (jumpAt == null) jumpAt = ms;
          if (ms - jumpAt < 80) return last;
          win = [];
        }
        jumpAt = null;
      }
      win.push(m); if (win.length > 5) win.shift();
      var s = win.slice().sort(function (x, y) { return x - y; });
      last = s[Math.floor(s.length / 2)];
      return last;
    };
  }

  // כמה סנטים מהתו המבוקש; anyOctave = שירה אוקטבה אחת מעל או מתחת נחשבת
  function centsOff(m, target, anyOctave) {
    var c = (m - target) * 100;
    if (anyOctave) c -= 1200 * Math.round(c / 1200);
    return c;
  }
  function grade(c) {
    var a = Math.abs(c);
    if (a <= 10) return 'exact';
    if (a <= 25) return 'good';
    if (a <= 50) return 'close';
    return c < 0 ? 'low' : 'high';
  }
  // סיכום ניסיון: frames = [{m, ms}] מרגע שהתחילה ההאזנה
  function attempt(frames, target, anyOctave) {
    if (frames.length < 8) return null;
    var cs = frames.map(function (x) { return centsOff(x.m, target, anyOctave); });
    var tail = cs.slice(Math.floor(cs.length * 0.25));
    var s = tail.slice().sort(function (x, y) { return x - y; }), med = s[Math.floor(s.length / 2)];
    var mean = tail.reduce(function (p, x) { return p + x; }, 0) / tail.length;
    var sd = Math.sqrt(tail.reduce(function (p, x) { return p + (x - mean) * (x - mean); }, 0) / tail.length);
    var first = null;
    for (var i = 0; i < cs.length; i++) if (Math.abs(cs[i]) <= 50) { first = frames[i].ms - frames[0].ms; break; }
    var score = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, Math.abs(med) - 8) * 1.3 - Math.max(0, sd - 15) * 0.6)));
    return { cents: Math.round(med), sd: Math.round(sd), grade: grade(med), score: score, firstMs: first };
  }

  // מנעד: תו נספר רק אחרי שהוחזק 500ms ברצף (עם סובלנות של 150ms)
  function rangeTracker(holdMs) {
    holdMs = holdMs || 500;
    var cur = null, since = 0, seen = 0, held = {};
    return {
      push: function (m, ms) {
        if (m == null) { if (cur != null && ms - seen > 150) cur = null; return; }
        var n = Math.round(m);
        if (n !== cur) {
          if (cur != null && ms - seen <= 150 && Math.abs(m - cur) < 0.7) { seen = ms; return; }
          cur = n; since = ms;
        }
        seen = ms;
        if (ms - since >= holdMs) held[n] = true;
      },
      result: function () {
        var k = Object.keys(held).map(Number).sort(function (a, b) { return a - b; });
        return k.length ? { lo: k[0], hi: k[k.length - 1], notes: k } : null;
      }
    };
  }
  function octaves(lo, hi) { return Math.round((hi - lo) / 12 * 10) / 10; }

  // טווחים מקובלים (MIDI) לפי סוג קול
  var TYPES = [
    { id: 'bass', he: 'Baixo', sex: 'm', lo: 40, hi: 64 },
    { id: 'baritone', he: 'Barítono', sex: 'm', lo: 45, hi: 69 },
    { id: 'tenor', he: 'Tenor', sex: 'm', lo: 48, hi: 72 },
    { id: 'alto', he: 'Contralto', sex: 'f', lo: 53, hi: 77 },
    { id: 'mezzo', he: 'Mezzo-soprano', sex: 'f', lo: 57, hi: 81 },
    { id: 'soprano', he: 'Soprano', sex: 'f', lo: 60, hi: 84 }
  ];
  // sex: 'm' | 'f' | 'child'. speak = גובה הדיבור (MIDI) אם נמדד. לפי מנעד בלבד זו הערכה, לא קביעה.
  function classify(lo, hi, sex, speak) {
    if (sex === 'child') return { best: null, second: null, part: null, close: false };
    var list = TYPES.filter(function (t) { return t.sex === sex; }).map(function (t) {
      var d = Math.abs(lo - t.lo) + Math.abs(hi - t.hi);
      if (speak != null) d += Math.abs(speak - (t.lo + 5)) * 0.8;
      return { t: t, d: d };
    }).sort(function (a, b) { return a.d - b.d; });
    var best = list[0].t, second = list[1].t;
    // קול ראשון/שני במקהלה: איפה אמצע המנעד ביחס לאמצע המקובל של הקבוצה
    var group = sex === 'm' ? ((lo + hi) / 2 >= 56.5 ? 'Tenor' : 'Baixo') : ((lo + hi) / 2 >= 69 ? 'Soprano' : 'Contralto');
    var mids = { 'Tenor': 60, 'Baixo': 53, 'Soprano': 72, 'Contralto': 65 };
    var part = group + ((lo + hi) / 2 >= mids[group] ? ' 1' : ' 2');
    return { best: best, second: second, part: part, close: list[1].d - list[0].d <= 4 };
  }

  var api = { HE: HE, midiOf: midiOf, freqOf: freqOf, note: note, detect: detect, smoother: smoother, centsOff: centsOff, grade: grade, attempt: attempt, rangeTracker: rangeTracker, octaves: octaves, classify: classify, TYPES: TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KolEngine = api;
})(this);
