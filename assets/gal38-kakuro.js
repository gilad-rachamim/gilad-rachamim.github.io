// מחולל קאקורו עם פתרון יחיד. נטען לפני gal38.js, ורץ גם ב-node לבדיקה.
(function (root) {
  'use strict';
  function runs(n, white) {
    var out = [];
    [1, n].forEach(function (step) {
      for (var i = 0; i < n * n; i++) {
        if (white[i]) continue;
        var cells = [], j = i + step;
        while (j < n * n && white[j] && (step === n || Math.floor(j / n) === Math.floor(i / n))) { cells.push(j); j += step; }
        if (cells.length) out.push({ clue: i, dir: step === 1 ? 0 : 1, cells: cells });
      }
    });
    return out;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function connected(n, white) {
    var first = white.indexOf(1); if (first < 0) return false;
    var seen = {}, st = [first], c = 0; seen[first] = 1;
    while (st.length) {
      var i = st.pop(); c++;
      [i - 1, i + 1, i - n, i + n].forEach(function (j) { if (white[j] && !seen[j]) { seen[j] = 1; st.push(j); } });
    }
    return c === white.filter(Boolean).length;
  }
  function shape(n) {
    for (;;) {
      var w = [], i;
      for (i = 0; i < n * n; i++) w.push(i % n && i >= n ? 1 : 0);
      var want = Math.round((n - 1) * (n - 1) * (n > 7 ? 0.3 : 0.2)), tries = 0, black = 0;
      while (black < want && tries++ < 200) {
        var r = 1 + Math.floor(Math.random() * (n - 1)), c = 1 + Math.floor(Math.random() * (n - 1));
        var a = r * n + c, b = (n - r) * n + (n - c);
        if (!w[a]) continue;
        var old = w.slice(); w[a] = 0; w[b] = 0;
        if (runs(n, w).some(function (x) { return x.cells.length < 2; }) || !connected(n, w)) { w = old; continue; }
        black = w.reduce(function (s, v, k) { return s + (k % n && k >= n && !v ? 1 : 0); }, 0);
      }
      if (black >= want * 0.7) return w;
    }
  }
  var BITS = [], SUM = [];
  for (var m = 0; m < 1024; m++) {
    var b = 0, s = 0;
    for (var d = 1; d <= 9; d++) if (m & (1 << d)) { b++; s += d; }
    BITS[m] = b; SUM[m] = s;
  }
  var TABLE = {};
  for (m = 0; m < 1024; m += 2) (TABLE[BITS[m] * 100 + SUM[m]] = TABLE[BITS[m] * 100 + SUM[m]] || []).push(m);

  // פותר: מחזיר עד שני פתרונות. budget מגביל חיפוש ארוך מדי
  function solve(n, white, rs, sums, budget) {
    var dom = [], i, found = [], nodes = 0;
    for (i = 0; i < n * n; i++) dom.push(white[i] ? 1022 : 0);
    function propagate(dm) {
      var changed = true;
      while (changed) {
        changed = false;
        for (var k = 0; k < rs.length; k++) {
          var cells = rs[k].cells, list = TABLE[cells.length * 100 + sums[k]], fixed = 0, any = 0, q;
          if (!list) return false;
          for (q = 0; q < cells.length; q++) {
            var x = dm[cells[q]];
            any |= x;
            if (BITS[x] === 1) { if (fixed & x) return false; fixed |= x; }
          }
          var allow = 0;
          for (var c = 0; c < list.length; c++) {
            var cm = list[c];
            if ((cm & fixed) !== fixed || (cm & any) !== cm) continue;
            var fit = true;
            for (q = 0; q < cells.length; q++) if (!(dm[cells[q]] & cm)) { fit = false; break; }
            if (fit) allow |= cm;
          }
          for (q = 0; q < cells.length; q++) {
            var cur = dm[cells[q]], nx = cur & allow;
            if (BITS[cur] !== 1) nx &= ~fixed;
            if (!nx) return false;
            if (nx !== cur) { dm[cells[q]] = nx; changed = true; }
          }
        }
      }
      return true;
    }
    (function search(dm) {
      if (found.length > 1 || nodes > budget) return;
      nodes++;
      if (!propagate(dm)) return;
      var best = -1, size = 10;
      for (var j = 0; j < n * n; j++) if (white[j] && BITS[dm[j]] > 1 && BITS[dm[j]] < size) { best = j; size = BITS[dm[j]]; }
      if (best < 0) { found.push(dm.map(function (x) { for (var d = 1; d <= 9; d++) if (x === 1 << d) return d; return 0; })); return; }
      for (var d = 1; d <= 9; d++) if (dm[best] & (1 << d)) { var copy = dm.slice(); copy[best] = 1 << d; search(copy); }
    })(dom);
    return { found: found, complete: nodes <= budget };
  }
  function fill(n, white, rs, sol, only) {
    var mine = [];
    rs.forEach(function (r) { r.cells.forEach(function (i) { (mine[i] = mine[i] || []).push(r); }); });
    var order = only || white.map(function (v, i) { return v ? i : -1; }).filter(function (i) { return i >= 0; });
    var steps = 0;
    return (function rec(k) {
      if (k === order.length) return true;
      if (steps++ > 3000) return false;
      var i = order[k], used = 0;
      mine[i].forEach(function (r) { r.cells.forEach(function (j) { if (sol[j]) used |= 1 << sol[j]; }); });
      // ספרות קיצוניות קודם: סכומים קטנים וגדולים נותנים פתרון יחיד בקלות
      var ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (d) { return !(used & (1 << d)); })
        .map(function (d) { return { d: d, w: Math.random() * (1 + Math.abs(d - 5) * 1.2) }; })
        .sort(function (a, b) { return b.w - a.w; });
      for (var q = 0; q < ds.length; q++) { sol[i] = ds[q].d; if (rec(k + 1)) return true; sol[i] = 0; }
      return false;
    })(0);
  }
  function sumsOf(rs, sol) { return rs.map(function (r) { return r.cells.reduce(function (a, i) { return a + sol[i]; }, 0); }); }
  function make(n) {
    for (;;) {
      var white = shape(n), rs = runs(n, white), sol = white.map(function () { return 0; });
      if (!fill(n, white, rs, sol)) continue;
      for (var round = 0; round < 60; round++) {
        var sums = sumsOf(rs, sol), res = solve(n, white, rs, sums, 1500);
        if (res.complete && res.found.length === 1) {
          var clues = {};
          rs.forEach(function (r, k) { var c = clues[r.clue] || (clues[r.clue] = [0, 0]); c[r.dir] = sums[k]; });
          return { sol: sol, clues: clues, white: white };
        }
        // מחליפים ספרות רק סביב המקומות שבהם יש יותר מפתרון אחד
        var diff = [];
        var other = res.found.filter(function (f) { return f.some(function (v, i) { return v !== sol[i]; }); })[0];
        if (other) other.forEach(function (v, i) { if (v !== sol[i]) diff.push(i); });
        else diff = shuffle(white.map(function (v, i) { return v ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 6);
        var pick = shuffle(diff).slice(0, 4), saved = sol.slice();
        pick.forEach(function (i) { sol[i] = 0; });
        if (!fill(n, white, rs, sol, pick)) sol = saved;
      }
    }
  }
  root.G38Kakuro = { make: make, solve: solve, runs: runs };
})(typeof window !== 'undefined' ? window : module.exports);
