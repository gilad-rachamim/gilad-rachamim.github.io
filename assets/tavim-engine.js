/* מנגינה לתווים: מהקלטה של קול אחד לרשימת תווים. פונקציות טהורות (נבדקות ב-node), מעל kol-engine.js */
(function (root) {
  'use strict';
  var Kol = typeof require === 'function' ? require('./kol-engine.js') : root.KolEngine;

  var RATE = 16000, WIN = 1024, HOP = 160; // מסגרת כל 10 מילישניות
  var P = {
    clarity: 0.6,   // סף בהירות למסגרת "יש גובה"
    gate: 0.008,    // סף עוצמה מוחלט
    rel: 0.08,      // סף עוצמה ביחס לחלקים החזקים בהקלטה
    sigma: 1.1,     // רוחב בחצאי טונים
    cap: 4,         // תקרת קנס למסגרת
    unv: 3,       // קנס לתו על מסגרת בלי גובה
    sil: 2.5,       // קנס לשקט על מסגרת עם גובה
    change: 8,      // קנס מעבר בין תווים
    gap: 2,         // קנס כניסה לשקט ויציאה ממנו
    minDur: 0.08,    // תו קצר מזה נבלע
    dip: 0.7,       // שקע בעוצמה שמפריד שני תווים באותו גובה
    med: 1          // חציון לפני החלוקה (מסגרות)
  };

  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  }

  // דגימה מחדש ל-16k עם ממוצע (מסנן נמוכים פשוט)
  function resample(x, sr) {
    if (sr === RATE) return x;
    var step = sr / RATE, n = Math.floor(x.length / step), out = new Float32Array(n), i, j;
    for (i = 0; i < n; i++) {
      var a = i * step, b = a + step, s = 0, c = 0;
      for (j = Math.floor(a); j < b && j < x.length; j++) { s += x[j]; c++; }
      out[i] = c ? s / c : 0;
    }
    return out;
  }

  // מסגרת אחת במקום start: {m: גובה ב-MIDI או null, rms, c}
  function frameAt(x, start) {
    var w = x.subarray(start, start + WIN), e = 0, i;
    for (i = 0; i < w.length; i++) e += w[i] * w[i];
    var rms = Math.sqrt(e / WIN);
    var d = Kol.detect(w, RATE, { gate: 0.002, clarity: 0.3, fmin: 65, fmax: 1100 });
    return { m: d ? Kol.midiOf(d.f) : null, c: d ? d.clarity : 0, rms: rms };
  }

  // כל המסגרות. x כבר ב-16k. מסגרת i ממורכזת בזמן i*HOP
  function frames(x) {
    var pad = new Float32Array(x.length + WIN), out = [], i;
    pad.set(x, WIN / 2);
    for (i = 0; i * HOP < x.length; i++) out.push(frameAt(pad, i * HOP));
    return out;
  }

  // כוונון: כמה הזמר רחוק מ-440 (ממוצע מעגלי של השברים)
  function tuning(ms) {
    var s = 0, c = 0, i;
    for (i = 0; i < ms.length; i++) if (ms[i] != null) { var a = 2 * Math.PI * ms[i]; s += Math.sin(a); c += Math.cos(a); }
    return s || c ? Math.atan2(s, c) / (2 * Math.PI) : 0;
  }

  // Viterbi: מצב 0 שקט, ושאר המצבים חצאי טונים
  function path(ms, p) {
    var lo = 200, hi = 0, i, k;
    for (i = 0; i < ms.length; i++) if (ms[i] != null) { lo = Math.min(lo, Math.round(ms[i])); hi = Math.max(hi, Math.round(ms[i])); }
    if (hi < lo) return ms.map(function () { return null; });
    var S = hi - lo + 2, cost = new Float64Array(S), next = new Float64Array(S), back = [];
    for (i = 0; i < ms.length; i++) {
      var m = ms[i], bp = new Int16Array(S), best = 1, bestV = Infinity;
      for (k = 1; k < S; k++) if (cost[k] < bestV) { bestV = cost[k]; best = k; }
      for (k = 0; k < S; k++) {
        var v = cost[k], from = k, em;
        if (k === 0) {
          if (bestV + p.gap < v) { v = bestV + p.gap; from = best; }
          em = m == null ? 0 : p.sil;
        } else {
          if (bestV + p.change < v) { v = bestV + p.change; from = best; }
          if (cost[0] + p.gap < v) { v = cost[0] + p.gap; from = 0; }
          if (m == null) em = p.unv;
          else { var d = (m - (lo + k - 1)) / p.sigma; em = Math.min(p.cap, d * d / 2); }
        }
        next[k] = v + em; bp[k] = from;
      }
      cost.set(next); back.push(bp);
    }
    var cur = 0;
    for (k = 1; k < S; k++) if (cost[k] < cost[cur]) cur = k;
    var out = new Array(ms.length);
    for (i = ms.length - 1; i >= 0; i--) { out[i] = cur ? lo + cur - 1 : null; cur = back[i][cur]; }
    return out;
  }

  // מהמסגרות לתווים: [{on, off, m (גובה מדויק), midi (אחרי כוונון)}]
  function segment(fr, opts) {
    var p = {}, k;
    for (k in P) p[k] = opts && opts[k] != null ? opts[k] : P[k];
    var loud = fr.map(function (f) { return f.rms; }).sort(function (a, b) { return a - b; });
    var ref = loud.length ? loud[Math.floor(loud.length * 0.9)] : 0;
    var gate = Math.max(p.gate, ref * p.rel);
    var raw = fr.map(function (f) { return f.m != null && f.c >= p.clarity && f.rms >= gate ? f.m : null; });
    var half = p.med >> 1;
    var ms = raw.map(function (m, i) {
      if (m == null) return null;
      var w = [];
      for (var j = i - half; j <= i + half; j++) if (raw[j] != null) w.push(raw[j]);
      return median(w);
    });
    var off = tuning(ms);
    var st = path(ms.map(function (m) { return m == null ? null : m - off; }), p);

    var segs = [], i, s = null;
    for (i = 0; i <= st.length; i++) {
      var n = i < st.length ? st[i] : null;
      if (s && n !== s.n) { s.b = i; segs.push(s); s = null; }
      if (!s && n != null) s = { n: n, a: i };
    }

    // תו חוזר: שקע ברור בעוצמה באמצע תו
    var minF = Math.round(p.minDur * RATE / HOP), split = [];
    segs.forEach(function (g) {
      var from = g.a;
      for (var i = g.a + minF; i < g.b - minF; i++) {
        var v = fr[i].rms;
        if (v > fr[i - 1].rms || v >= fr[i + 1].rms) continue;
        var l = 0, r = 0, j;
        for (j = Math.max(from, i - 15); j < i; j++) l = Math.max(l, fr[j].rms);
        for (j = i + 1; j < Math.min(g.b, i + 16); j++) r = Math.max(r, fr[j].rms);
        if (v < p.dip * Math.min(l, r) && i - from >= minF) { split.push({ n: g.n, a: from, b: i }); from = i; }
      }
      split.push({ n: g.n, a: from, b: g.b });
    });

    // קצרים מדי: נבלעים בשכן צמוד, אחרת נמחקים
    var keep = [];
    split.forEach(function (g, i) {
      if (g.b - g.a >= minF) { keep.push(g); return; }
      var prev = keep[keep.length - 1], nxt = split[i + 1];
      if (nxt && nxt.a === g.b && Math.abs(nxt.n - g.n) <= 1) nxt.a = g.a;
      else if (prev && prev.b === g.a && Math.abs(prev.n - g.n) <= 1) prev.b = g.b;
    });

    return keep.map(function (g) {
      var all = [], mid = [], len = g.b - g.a;
      for (var i = g.a; i < g.b; i++) if (raw[i] != null) {
        all.push(raw[i]);
        if (i >= g.a + len * 0.2 && i < g.b - len * 0.2) mid.push(raw[i]);
      }
      if (!all.length) return null;
      var m = median(mid.length ? mid : all);
      var midi = Math.round(m - off);
      return { on: g.a * HOP / RATE, off: g.b * HOP / RATE, m: m, midi: midi, dev: m - off - midi };
    }).filter(Boolean);
  }

  function transcribe(x, sr, opts) { return segment(frames(resample(x, sr)), opts); }

  var api = { RATE: RATE, WIN: WIN, HOP: HOP, P: P, resample: resample, frameAt: frameAt, frames: frames, segment: segment, tuning: tuning, transcribe: transcribe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TavimEngine = api;
})(this);
