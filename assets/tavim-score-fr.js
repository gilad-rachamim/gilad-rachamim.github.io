/* מתווים גולמיים לדף תווים: קצב, סולם, שלוש רמות, ABC ו-MIDI. פונקציות טהורות (tests/tavim.test.js) */
(function (root) {
  'use strict';
  // משכים ביחידות של שש-עשרית (4 = רבע)
  var LEVELS = {
    easy: { grid: 4, lens: [4, 8] },
    mid: { grid: 2, lens: [2, 4, 6, 8, 12, 16] },
    orig: { grid: 1, lens: [1, 2, 3, 4, 6, 8, 12, 16] }
  };
  // טוניקה (0=דו) → מספר סימני היתק במז'ור (+ דיאזים, - במולים)
  var FIFTHS = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
  var KEYNAME = { '-6': 'Gb', '-5': 'Db', '-4': 'Ab', '-3': 'Eb', '-2': 'Bb', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#' };
  var MINNAME = { '-6': 'Ebm', '-5': 'Bbm', '-4': 'Fm', '-3': 'Cm', '-2': 'Gm', '-1': 'Dm', 0: 'Am', 1: 'Em', 2: 'Bm', 3: 'F#m', 4: 'C#m', 5: 'G#m', 6: 'D#m' };
  var HEKEY = ['Do', 'R♭', 'Ré', 'Mi♭', 'Public', 'Bouche', 'Fa♯', 'Sol', 'La♭', 'lah', 'Si♭', 'Si'];
  var MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  var MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  var SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };
  var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function mod(a, n) { return ((a % n) + n) % n; }

  // סולם לפי Krumhansl, משוקלל באורך התווים
  function findKey(notes) {
    var h = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], i;
    notes.forEach(function (n) { if (n.midi != null) h[mod(n.midi, 12)] += n.units || (n.off - n.on) || 1; });
    function corr(prof, t) {
      var mh = 0, mp = 0, a = 0, b = 0, c = 0;
      for (i = 0; i < 12; i++) { mh += h[i] / 12; mp += prof[i] / 12; }
      for (i = 0; i < 12; i++) { var x = h[mod(t + i, 12)] - mh, y = prof[i] - mp; a += x * y; b += x * x; c += y * y; }
      return b ? a / Math.sqrt(b * c) : 0;
    }
    // תו שלא שייך לסולם מוריד את הציון: אחרת מנגינה עם הרבה סול ופה טבעי נראית כמו סול מז'ור
    var total = h.reduce(function (s, v) { return s + v; }, 0) || 1;
    function fit(prof, t, sc) {
      var out = 0;
      for (var k = 0; k < 12; k++) if (sc.indexOf(k) < 0) out += h[mod(t + k, 12)];
      return corr(prof, t) - 2 * out / total;
    }
    var best = { t: 0, mode: 'maj', r: -Infinity };
    for (var t = 0; t < 12; t++) {
      var r = fit(MAJ, t, SCALE.maj); if (r > best.r) best = { t: t, mode: 'maj', r: r };
      r = fit(MIN, t, SCALE.min.concat(11)); if (r > best.r) best = { t: t, mode: 'min', r: r }; // במינור גם הטון המוביל
    }
    return { tonic: best.t, mode: best.mode };
  }
  function fifthsOf(key) { return FIFTHS[key.mode === 'min' ? mod(key.tonic + 3, 12) : key.tonic]; }
  function abcKey(key) { return (key.mode === 'min' ? MINNAME : KEYNAME)[fifthsOf(key)]; }
  function heKey(key) { return HEKEY[key.tonic] + (key.mode === 'min' ? ' mineur' : ' majeur'); }

  // תזוזה הקרובה ביותר (בחצאי טונים, -6..5) מטוניקה אחת לאחרת
  function shiftTo(from, to) { return mod(to - from + 6, 12) - 6; }

  function nearestLen(u, lens) {
    var best = lens[0];
    lens.forEach(function (l) { if (Math.abs(l - u) < Math.abs(best - u)) best = l; });
    return best;
  }

  // הקצב לפי המרווח החציוני בין תחילות תווים (מרווח טיפוסי = רבע). 0 כשאין די תווים
  function guessBpm(notes) {
    var iv = notes.slice(1).map(function (n, i) { return n.on - notes[i].on; }).sort(function (a, b) { return a - b; });
    if (iv.length < 3) return 0;
    var v = 60 / iv[iv.length >> 1];
    while (v > 200) v /= 2;
    while (v < 60) v *= 2;
    return Math.round(v);
  }

  // שניות → רשת הקצב. מחזיר [{midi|null, units}] כשהתו הראשון על הפעימה הראשונה
  function quantize(notes, bpm, level) {
    var L = LEVELS[level], unit = 15 / bpm, out = [], pos = 0;
    if (!notes.length) return out;
    var t0 = notes[0].on;
    var on = notes.map(function (n) { return Math.round((n.on - t0) / unit / L.grid) * L.grid; });
    notes.forEach(function (n, i) {
      var start = Math.max(on[i], pos);
      var nextOn = i + 1 < notes.length ? on[i + 1] : null;
      // תו שמתנגש עם שכנו נדחף משבצת אחת לכל היותר, ורק אחרת נבלע (ונספר)
      if (start > on[i] + L.grid) { out.merged = (out.merged || 0) + 1; return; }
      var crowded = nextOn != null && nextOn <= start;
      var want = Math.max(L.grid, Math.round((n.off - n.on) / unit / L.grid) * L.grid);
      var gap = nextOn == null || crowded ? 0 : nextOn - start;
      var len = crowded ? L.lens[0] : nearestLen(want, L.lens);
      // רווח קטן לפני התו הבא הוא נשימה ולא הפסקה כתובה
      if (gap && (len >= gap || gap - len <= L.grid)) len = nearestLen(gap, L.lens) <= gap ? nearestLen(gap, L.lens) : gap;
      if (start > pos) out.push({ midi: null, units: start - pos });
      // sung/dev/tune: מה ששרו בפועל, לחלופה השנייה ולניגון מעל ההקלטה
      out.push({ midi: n.midi, units: len, sung: n.midi, dev: n.dev, on: n.on, off: n.off, tune: n.dev == null ? 0 : n.m - n.midi - n.dev });
      pos = start + len;
    });
    return out;
  }

  // מתחיל: ההעברה שמשאירה הכי מעט תווים מחוץ לקלידים הלבנים (כדי לא לשנות את המנגינה); בשוויון, לפי הסולם
  function whiteShift(q, byKey) {
    function out(s) {
      return q.reduce(function (sum, n) { return n.midi != null && SCALE.maj.indexOf(mod(n.midi + s, 12)) < 0 ? sum + n.units : sum; }, 0);
    }
    var best = byKey;
    for (var s = -6; s < 6; s++) if (out(s) < out(best)) best = s;
    return best;
  }

  // רמה: החלפת סולם, תווים זרים לתוך הסולם (במתחיל) וקיפול לאוקטבה
  function arrange(notes, bpm, level) {
    var q = quantize(notes, bpm, level);
    var key = findKey(q.length ? q : notes), shift = 0;
    if (level === 'easy') {
      var t = key.mode === 'min' ? 9 : 0;
      shift = whiteShift(q, shiftTo(key.tonic, t)); key = { tonic: t, mode: key.mode };
    } else if (level === 'mid' && Math.abs(fifthsOf(key)) > 2) {
      var bestT = null;
      for (var c = 0; c < 12; c++) {
        var cand = { tonic: c, mode: key.mode };
        if (Math.abs(fifthsOf(cand)) <= 2 && (bestT == null || Math.abs(shiftTo(key.tonic, c)) < Math.abs(shiftTo(key.tonic, bestT)))) bestT = c;
      }
      shift = shiftTo(key.tonic, bestT); key = { tonic: bestT, mode: key.mode };
    }
    var ms = q.filter(function (n) { return n.midi != null; }).map(function (n) { return n.midi + shift; }).sort(function (a, b) { return a - b; });
    var oct = 0;
    if (ms.length) {
      var med = ms[ms.length >> 1];
      oct = 12 * Math.round((67 - med) / 12); // מרכז המנגינה סביב סול של האוקטבה המרכזית
    }
    var sc = SCALE[key.mode];
    function inScale(m) { return sc.indexOf(mod(m - key.tonic, 12)) >= 0; }
    q.forEach(function (n) {
      if (n.midi == null) return;
      var m = n.midi + shift + oct, v = m + (n.dev || 0); // v = הגובה המדויק ששרו, אחרי ההעברה
      if (level === 'easy') {
        if (!inScale(m)) m += sc.indexOf(mod(m - key.tonic - 1, 12)) >= 0 ? -1 : 1;
        while (m < 60) { m += 12; v += 12; }
        while (m > 72) { m -= 12; v -= 12; }
      }
      n.midi = n.base = m;
      if (n.dev == null) return;
      // חלופה שנייה: התו הסמוך מהצד שאליו נטה הקול (במתחיל: הבא בסולם)
      var dir = v > m ? 1 : -1, alt = m + dir;
      if (level === 'easy') {
        if (!inScale(alt)) alt += dir;
        if (alt < 60 || alt > 72) { alt = m - dir; if (!inScale(alt)) alt -= dir; }
      }
      n.alt = alt;
      n.doubt = Math.abs(n.dev) > 0.3 || n.off - n.on < 0.15;
    });
    return { notes: q, key: key, shift: shift + oct, merged: q.merged || 0 };
  }

  // איות התו בתוך הסולם: {L: אות, a: -1|0|1, oct}
  function spell(midi, fifths) {
    var names = fifths < 0 ? ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] : ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var n = names[mod(midi, 12)], L = n[0], a = n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0;
    // בסולמות עם הרבה סימנים: מי♯, סי♯, דו♭, פה♭
    if (fifths >= 6 && n === 'F') { L = 'E'; a = 1; }
    if (fifths <= -6 && n === 'B') { L = 'C'; a = -1; }
    var oct = Math.floor((midi - a) / 12) - 1;
    return { L: L, a: a, oct: oct };
  }
  function keyAcc(letter, fifths) {
    var sharps = 'FCGDAEB', flats = 'BEADGCF';
    if (fifths > 0 && sharps.indexOf(letter) < fifths) return 1;
    if (fifths < 0 && flats.indexOf(letter) < -fifths) return -1;
    return 0;
  }
  var SOL = { C: 'Do', D: 'Ré', E: 'Public', F: 'Bouche', G: 'Sol', A: 'lah', B: 'Si' };
  function solfege(midi, fifths) {
    var s = spell(midi, fifths || 0);
    return SOL[s.L] + (s.a > 0 ? '♯' : s.a < 0 ? '♭' : '');
  }

  // משבצות (כולל פיצול בקו תיבה עם קשת). מחזיר {abc, map: מיקום תו ב-abc → אינדקס}
  function toAbc(notes, key, opts) {
    opts = opts || {};
    var f = fifthsOf(key), bar = (opts.beats || 4) * 4, map = [], perLine = opts.perLine || 4;
    var head = 'X:1\n' + (opts.title ? 'T:' + String(opts.title).replace(/[\r\n]+/g, ' ') + '\n' : '') +
      'M:' + (opts.beats || 4) + '/4\nL:1/16\n' + (opts.bpm ? 'Q:1/4=' + Math.round(opts.bpm) + '\n' : '') + 'K:' + abcKey(key) + '\n';
    var body = '', pos = 0, bars = 0, acc = {};
    notes.forEach(function (n, idx) {
      var left = n.units;
      while (left > 0) {
        var room = bar - pos, take = Math.min(left, room);
        // ריפוד בתוך התיבה לאורכים שאפשר לכתוב בתו אחד
        var ok = [16, 12, 8, 6, 4, 3, 2, 1], i = 0;
        while (ok[i] > take) i++;
        take = ok[i];
        var tok;
        if (n.midi == null) tok = 'z' + take;
        else {
          var s = spell(n.midi, f), id = s.L + s.oct;
          var cur = acc[id] != null ? acc[id] : keyAcc(s.L, f), mark = '';
          if (s.a !== cur) { mark = s.a > 0 ? '^' : s.a < 0 ? '_' : '='; acc[id] = s.a; }
          var p = s.oct >= 5 ? s.L.toLowerCase() + "'".repeat(s.oct - 5) : s.L + ','.repeat(4 - s.oct);
          tok = mark + p + take + (left > take ? '-' : '');
        }
        map.push({ at: head.length + body.length, i: idx });
        body += tok;
        left -= take; pos += take;
        if (pos % 4 === 0) body += ' ';
        if (pos >= bar) {
          pos = 0; acc = {}; bars++;
          body += '|' + (bars % perLine === 0 ? '\n' : ' ');
        }
      }
    });
    if (pos > 0) body += 'z' + '' + (bar - pos) + ' |';
    body = body.replace(/\|\s*$/, '|]');
    return { abc: head + body + '\n', map: map };
  }

  // קובץ MIDI (פורמט 0)
  function toMidi(notes, bpm) {
    var T = 120; // טיקים לשש-עשרית
    function vlq(n) { var b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; }
    var us = Math.round(60000000 / bpm), ev = [0, 0xFF, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255], wait = 0;
    notes.forEach(function (n) {
      if (n.midi == null) { wait += n.units * T; return; }
      ev = ev.concat(vlq(wait), [0x90, n.midi, 90], vlq(n.units * T), [0x80, n.midi, 0]);
      wait = 0;
    });
    ev.push(0, 0xFF, 0x2F, 0);
    var len = ev.length;
    return new Uint8Array([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0x01, 0xE0, 0x4D, 0x54, 0x72, 0x6B,
      (len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255].concat(ev));
  }

  var api = { LEVELS: LEVELS, findKey: findKey, guessBpm: guessBpm, fifthsOf: fifthsOf, abcKey: abcKey, heKey: heKey, quantize: quantize, arrange: arrange, spell: spell, solfege: solfege, toAbc: toAbc, toMidi: toMidi };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TavimScore = api;
})(this);
