/* דפי צביעה: מנדלות. viewBox 400x520, מרכז 200,260. פריט שהוא פונקציה(רמה) נוצר מחדש בכל לחיצה */
(function () {
  var CX = 200, CY = 260, TAU = Math.PI * 2, UP = -Math.PI / 2, W = ' fill="#fff"';
  function f(v) { return Math.round(v * 10) / 10; }
  function ri(n) { return Math.floor(Math.random() * n); }
  function any(a) { return a[ri(a.length)]; }
  function P(r, a, x, y) { return f((x === undefined ? CX : x) + r * Math.cos(a)) + ' ' + f((y === undefined ? CY : y) + r * Math.sin(a)); }
  function path(d, fill) { return '<path d="' + d + '"' + (fill ? W : '') + '/>'; }
  function circ(x, y, r, fill) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '"' + (fill ? W : '') + '/>'; }
  function dot(r, a, s) { return circ(CX + r * Math.cos(a), CY + r * Math.sin(a), s, true); }
  function each(n, off, fn) { var o = ''; for (var i = 0; i < n; i++) o += fn(UP + (i + off) * TAU / n, i); return o; }
  function star(x, y, R, r, n, rot, fill) { var p = []; for (var i = 0; i < n * 2; i++) p.push(P(i % 2 ? r : R, UP + (rot || 0) + i * Math.PI / n, x, y).replace(' ', ',')); return '<polygon points="' + p.join(' ') + '"' + (fill ? W : '') + '/>'; }
  /* עלה מחודד מרדיוס r0 עד r1 בכיוון a, חצי רוחב זוויתי h */
  function leaf(r0, r1, a, h, fill, x, y) { var m = r0 + (r1 - r0) * .5; return path('M' + P(r0, a, x, y) + 'Q' + P(m / Math.cos(h), a - h, x, y) + ' ' + P(r1, a, x, y) + 'Q' + P(m / Math.cos(h), a + h, x, y) + ' ' + P(r0, a, x, y) + 'Z', fill); }
  /* עלה כותרת עגול */
  function petal(r0, r1, a, h, fill, x, y) { var d = r1 - r0; return path('M' + P(r0, a, x, y) + 'C' + P(r0 + d * .45, a - h * 1.2, x, y) + ' ' + P(r1 + d * .08, a - h * 1.05, x, y) + ' ' + P(r1, a, x, y) + 'C' + P(r1 + d * .08, a + h * 1.05, x, y) + ' ' + P(r0 + d * .45, a + h * 1.2, x, y) + ' ' + P(r0, a, x, y) + 'Z', fill); }

  /* טבעות: כל מוטיב נשאר בתוך הרצועה r0..r1, לכן אין קווים שחוצים */
  var BANDS = {
    leaves: function (a, s, r0, r1) { var h = r1 - r0, o = leaf(r0, r1, a, s * .42, false); if (h > 26 && s * r0 > 18) o += leaf(r0 + h * .25, r1 - h * .25, a, s * .17); return o + dot(r1 - h * .26, a + s / 2, Math.min(h * .18, s * r0 * .22)); },
    petals: function (a, s, r0, r1) { var h = r1 - r0, o = petal(r0, r1 - 1, a, s * .46, false); if (h > 28 && s * r0 > 18) o += petal(r0 + h * .2, r1 - h * .28, a, s * .24); return o; },
    pearls: function (a, s, r0, r1) { var m = (r0 + r1) / 2, q = Math.min((r1 - r0) / 2, m * Math.sin(s / 2)) * .94, o = dot(m, a, q); if (q > 11) o += dot(m, a, q * .48); return o; },
    teeth: function (a, s, r0, r1) { var o = path('M' + P(r0, a - s / 2) + 'L' + P(r1, a) + 'L' + P(r0, a + s / 2)); if (r1 - r0 > 24 && s * r0 > 18) o += path('M' + P(r0, a - s * .24) + 'L' + P(r0 + (r1 - r0) * .52, a) + 'L' + P(r0, a + s * .24)); return o; },
    arches: function (a, s, r0, r1) { var h = r1 - r0, o = path('M' + P(r0, a - s / 2) + 'C' + P(r1 + h * .3, a - s / 2) + ' ' + P(r1 + h * .3, a + s / 2) + ' ' + P(r0, a + s / 2)); if (h > 22) o += path('M' + P(r0, a - s * .25) + 'C' + P(r0 + h * .8, a - s * .25) + ' ' + P(r0 + h * .8, a + s * .25) + ' ' + P(r0, a + s * .25)); return o; },
    diamonds: function (a, s, r0, r1) { var m = (r0 + r1) / 2, h = r1 - r0, o = path('M' + P(r0, a) + 'L' + P(m, a + s / 2) + 'L' + P(r1, a) + 'L' + P(m, a - s / 2) + 'Z'); if (h > 24 && s * m > 24) o += dot(m, a, Math.min(h, s * m) * .17); return o; },
    drops: function (a, s, r0, r1) { var h = r1 - r0; return path('M' + P(r0, a) + 'C' + P(r0 + h * .5, a - s * .15) + ' ' + P(r1, a - s * .65) + ' ' + P(r1 - 1, a) + 'C' + P(r1, a + s * .65) + ' ' + P(r0 + h * .5, a + s * .15) + ' ' + P(r0, a)) + dot(r1 - h * .34, a, Math.min(h * .15, s * r0 * .16)); },
    weave: function (a, s, r0, r1) { var m = (r0 + r1) / 2; return path('M' + P(r0, a - s / 2) + 'Q' + P(r0 + (r1 - r0) * .1, a) + ' ' + P(m, a) + 'T' + P(r1, a + s / 2)) + path('M' + P(r0, a + s / 2) + 'Q' + P(r0 + (r1 - r0) * .1, a) + ' ' + P(m, a) + 'T' + P(r1, a - s / 2)); },
    stars: function (a, s, r0, r1) { var m = (r0 + r1) / 2, q = Math.min((r1 - r0) / 2, m * Math.sin(s / 2)) * .9; return star(CX + m * Math.cos(a), CY + m * Math.sin(a), q, q * .5, 5, a - UP, false) + path('M' + P(r0, a + s / 2) + 'L' + P(r1, a + s / 2)); }
  };
  var KEYS = Object.keys(BANDS);
  function band(type, r0, r1, n, ratio) {
    var m = (r0 + r1) / 2, k = n * Math.max(1, Math.round(TAU * m / (n * (r1 - r0) * (ratio || .95))));
    while (k > n && TAU * r0 / k < 13) k -= n;
    var s = TAU / k;
    return circ(CX, CY, r1) + each(k, 0, function (a) { return BANDS[type](a, s, r0, r1); });
  }
  /* מסגרת ופינות כדי למלא את הדף */
  function corners(kind) {
    var o = '<rect x="12" y="12" width="376" height="496" rx="6"/>';
    [[12, 12, 0], [388, 12, 1], [388, 508, 2], [12, 508, 3]].forEach(function (c) {
      var x = c[0], y = c[1], a0 = c[2] * Math.PI / 2, i, R = 84;
      function arc(r) { return path('M' + P(r, a0, x, y) + 'A' + r + ' ' + r + ' 0 0 1 ' + P(r, a0 + Math.PI / 2, x, y)); }
      o += arc(R) + arc(24);
      for (i = 0; i < 3; i++) { var a = a0 + (i + .5) * Math.PI / 6; o += kind % 2 ? petal(24, R - 4, a, .25, false, x, y) + leaf(38, 66, a, .09, false, x, y) : leaf(24, R, a, .24, false, x, y) + circ(x + 56 * Math.cos(a), y + 56 * Math.sin(a), 6); }
    });
    return o;
  }
  function pick(detail) { return any(detail === 1 ? [6, 8] : detail === 2 ? [8, 10, 12] : [10, 12, 16]); }

  function random(detail) {
    var n = pick(detail), rings = [3, 4, 6][detail - 1], R = 178, r = 30, o = corners(ri(2)) + circ(CX, CY, R + 7) + circ(CX, CY, r);
    o += each(Math.min(n, 8), 0, function (a) { return leaf(0, r, a, .32); }) + circ(CX, CY, 9, true);
    var wt = [], sum = 0, i; for (i = 0; i < rings; i++) { wt.push(.8 + Math.random() * .6 + i * .08); sum += wt[i]; }
    var bag = KEYS.slice().sort(function () { return Math.random() - .5; });
    for (i = 0; i < rings; i++) { var r1 = r + wt[i] / sum * (R - 30); o += band(bag[i], r, r1, n, detail === 1 ? 1 : .9); r = r1; }
    return o;
  }
  function blossom(detail) {
    var n = any([8, 10, 12]), L = detail + 2, o = corners(1), i, step = 150 / L;
    for (i = 0; i < L; i++) {
      var r = 184 - i * step, off = i % 2 ? .5 : 0, inner = any([0, 1, 2]), h = Math.PI / n * any([1, 1.12]);
      o += circ(CX, CY, r * .74, true) + each(n, off, function (a) {
        var g = petal(10, r, a, h, true);
        if (inner === 0) g += leaf(r - step * .95, r - step * .2, a, Math.PI / n * .3);
        else if (inner === 1) g += dot(r - step * .42, a, Math.min(9, step * .18));
        else g += petal(r - step * .9, r - step * .16, a, h * .45);
        return g;
      });
    }
    return o + circ(CX, CY, 30, true) + each(8, 0, function (a) { return dot(19, a, 6); }) + circ(CX, CY, 9, true);
  }
  function starry(detail) {
    var n = any(detail === 1 ? [6, 8] : [8, 10, 12]), L = detail + 2, o = corners(0) + circ(CX, CY, 184), i, R = 184, k = any([.62, .7, .76]);
    o += each(n, .5, function (a) { return dot(160, a, detail === 1 ? 16 : 13) + (detail > 1 ? dot(160, a, 6) : ''); });
    for (i = 0; i < L && R > 34; i++) {
      var rot = i % 2 ? Math.PI / n : 0, r = R * k;
      o += star(CX, CY, R, r, n, rot, true);
      if (R > 60) o += each(n, rot / TAU * n, function (a) { return leaf(r * .99, R * .9, a, Math.PI / n * .22); });
      R = r * .97; o += circ(CX, CY, R, true); R -= detail === 3 ? 6 : 3;
    }
    return o + star(CX, CY, R, R * .45, n, 0, true) + circ(CX, CY, 8, true);
  }
  function scales(detail) {
    var n = [12, 16, 18][detail - 1], L = detail + 3, o = corners(0), i, step = 150 / L, inner = any([0, 1]);
    for (i = 0; i < L; i++) {
      var r = 182 - i * step, q = Math.max(9, r * Math.sin(Math.PI / n) * 1.12), c = r - q;
      o += each(n, i % 2 ? .5 : 0, function (a) {
        var x = CX + c * Math.cos(a), y = CY + c * Math.sin(a), g = circ(x, y, q, true);
        if (q > 14) g += inner ? circ(CX + (c + q * .42) * Math.cos(a), CY + (c + q * .42) * Math.sin(a), q * .3) : leaf(c, r - q * .15, a, q * .3 / r);
        return g;
      });
    }
    var z = 182 - L * step + 6;
    return o + circ(CX, CY, z, true) + star(CX, CY, z - 6, (z - 6) * .45, 8) + circ(CX, CY, 8, true);
  }
  function flower(x, y, r, k, rot, face) { return each(k, rot * k / TAU, function (a) { return petal(r * .2, r, a, Math.PI / k * 1.05, true, x, y) + (r > 34 ? leaf(r * .4, r * .76, a, Math.PI / k * .25, false, x, y) : ''); }) + circ(x, y, r * .3, true) + (face && r > 30 ? circ(x, y, r * .13) : ''); }
  function floral(detail) {
    var n = any([6, 8]), k = any([5, 6, 8]), o = corners(1) + circ(CX, CY, 184) + circ(CX, CY, 174);
    var d = 130, q = Math.min(42, d * Math.sin(Math.PI / n) * .94);
    o += each(n, .5, function (a) { return leaf(80, 172, a, .14, true) + path('M' + P(84, a) + 'L' + P(166, a)); });
    o += each(n, 0, function (a) { var x = CX + d * Math.cos(a), y = CY + d * Math.sin(a); return flower(x, y, q, detail === 1 ? 5 : k, a - UP, true) + (detail === 3 ? dot(167, a + Math.PI / n, 5) + dot(91, a + Math.PI / n, 7) : ''); });
    o += circ(CX, CY, 76, true);
    if (detail === 3) o += each(n * 2, .5, function (a) { return leaf(48, 75, a, .13); });
    return o + flower(CX, CY, detail === 3 ? 50 : 72, detail === 1 ? 6 : n, 0, true) + (detail > 1 ? circ(CX, CY, 7) : '');
  }
  /* אריח סימטרי בגודל 2s סביב x,y */
  function tile(t, x, y, s, lvl) {
    var o = '<rect x="' + f(x - s) + '" y="' + f(y - s) + '" width="' + f(2 * s) + '" height="' + f(2 * s) + '"/>', q = Math.PI / 4;
    function four(off, fn) { var g = ''; for (var i = 0; i < 4; i++) g += fn(UP + off + i * Math.PI / 2); return g; }
    if (t === 0) o += circ(x, y, s * .94) + four(0, function (a) { return leaf(0, s * .94, a, .34, false, x, y); }) + four(q, function (a) { return leaf(s * .2, s * .8, a, .2, false, x, y); });
    else if (t === 1) o += star(x, y, s, s * .5, 8) + circ(x, y, s * .42) + star(x, y, s * .4, s * .18, 8, Math.PI / 8);
    else if (t === 2) o += four(q, function (a) { return petal(0, s * 1.22, a, .36, false, x, y) + (lvl > 1 ? leaf(s * .4, s * .95, a, .13, false, x, y) : ''); }) + four(0, function (a) { return circ(x + s * .7 * Math.cos(a), y + s * .7 * Math.sin(a), s * .2); });
    else o += path('M' + f(x) + ' ' + f(y - s) + 'L' + f(x + s) + ' ' + f(y) + 'L' + f(x) + ' ' + f(y + s) + 'L' + f(x - s) + ' ' + f(y) + 'Z') + circ(x, y, s * .68) + star(x, y, s * .66, s * .26, 4, q) + four(q, function (a) { return circ(x + s * 1.02 * Math.cos(a), y + s * 1.02 * Math.sin(a), s * .17); });
    if (lvl > 2) o += circ(x, y, s * .13, true);
    return o;
  }
  function tiles(detail) {
    var c = [120, 90, 72][detail - 1], nx = 360 / c, ny = Math.floor(480 / c), y0 = (520 - ny * c) / 2, a = ri(4), b = (a + 1 + ri(3)) % 4, o = '<rect x="12" y="' + f(y0 - 8) + '" width="376" height="' + f(ny * c + 16) + '" rx="6"/>', i, j;
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) o += tile((i + j) % 2 ? a : b, 20 + c * (i + .5), y0 + c * (j + .5), c / 2, detail);
    return o;
  }
  function honey(detail) {
    var cols = detail + 2, s = 360 / (Math.sqrt(3) * (cols + .5)), w = s * Math.sqrt(3), o = '<rect x="12" y="12" width="376" height="496" rx="6"/>', row, col, style = [ri(3), ri(3), ri(3)];
    var rows = Math.floor((480 - 2 * s) / (1.5 * s)) + 1, y0 = 260 - (rows - 1) * .75 * s, x0 = 200 - (cols - .5) * w / 2;
    for (row = 0; row < rows; row++) for (col = 0; col < cols; col++) {
      var x = x0 + (col + (row % 2) / 2) * w, y = y0 + row * 1.5 * s, t = style[(col - Math.floor(row / 2) + 30) % 3], p = [], i, m = w / 2;
      for (i = 0; i < 6; i++) p.push(P(s, UP + i * Math.PI / 3, x, y).replace(' ', ','));
      o += '<polygon points="' + p.join(' ') + '"/>';
      for (i = 0; i < 6; i++) {
        var a = UP + i * Math.PI / 3;
        if (t === 0) o += petal(s * .16, s * .86, a, .42, false, x, y) + (detail > 1 && s > 44 ? leaf(s * .34, s * .66, a, .13, false, x, y) : '');
        else if (t === 1) o += leaf(0, m * .94, a + Math.PI / 6, .36, false, x, y) + circ(x + s * .72 * Math.cos(a), y + s * .72 * Math.sin(a), s * .11);
      }
      if (t === 2) o += circ(x, y, m * .9) + star(x, y, m * .88, m * .45, 6) + circ(x, y, m * .32);
      o += circ(x, y, s * .16, true);
    }
    return o;
  }

  /* ציורים קבועים */
  function magen() {
    var o = corners(0) + circ(CX, CY, 184) + circ(CX, CY, 168) + each(36, 0, function (a) { return dot(176, a, 5.5); });
    function tri(r, rot) { return 'M' + P(r, UP + rot) + 'L' + P(r, UP + rot + TAU / 3) + 'L' + P(r, UP + rot + 2 * TAU / 3) + 'Z'; }
    o += each(6, .5, function (a) { return petal(96, 164, a, .24) + leaf(112, 148, a, .08); });
    o += path(tri(166, 0)) + path(tri(166, Math.PI)) + path(tri(132, 0)) + path(tri(132, Math.PI));
    o += circ(CX, CY, 66, true) + each(12, 0, function (a) { return leaf(24, 66, a, .2); }) + circ(CX, CY, 24, true) + star(CX, CY, 22, 12, 6);
    return o;
  }
  function snow() {
    var o = corners(0) + circ(CX, CY, 184) + each(6, .5, function (a) { return dot(150, a, 20) + star(CX + 150 * Math.cos(a), CY + 150 * Math.sin(a), 17, 7, 6); });
    o += each(6, 0, function (a) {
      var g = '', c = Math.cos(a), s = Math.sin(a);
      [[62, 62], [106, 48], [146, 32]].forEach(function (b) { [-1, 1].forEach(function (d) { g += leaf(0, b[1], a + d * Math.PI / 3.2, .26, true, CX + b[0] * c, CY + b[0] * s); }); });
      return g + leaf(20, 182, a, .075, true) + dot(166, a, 7);
    });
    return o + star(CX, CY, 54, 30, 6, Math.PI / 6, true) + circ(CX, CY, 24, true) + each(6, 0, function (a) { return leaf(0, 24, a, .34); });
  }
  function sun() {
    var o = corners(1) + each(16, .5, function (a) { return leaf(90, 184, a, .11, true); });
    o += each(16, 0, function (a) { var s = Math.PI / 16; return path('M' + P(108, a - s) + 'Q' + P(132, a + s * .8) + ' ' + P(180, a) + 'Q' + P(140, a + s * 1.5) + ' ' + P(108, a + s) + 'Z', true); });
    return o + circ(CX, CY, 110, true) + band('pearls', 86, 110, 8, 1) + circ(CX, CY, 86, true) + band('teeth', 60, 86, 8, .9) + circ(CX, CY, 60, true) + each(8, 0, function (a) { return petal(14, 58, a, .4, false) + leaf(26, 46, a, .11); }) + circ(CX, CY, 14, true);
  }
  function windowRose() {
    var o = '', i;
    o += path('M16 508V200C16 90 100 30 200 12C300 30 384 90 384 200V508Z') + path('M30 494V202C30 100 108 46 200 27C292 46 370 100 370 202V494Z');
    var R = 160, y = 214;
    o += circ(200, y, R) + circ(200, y, R - 12);
    o += each(12, 0, function (a) { return petal(46, 146, a, .27, false, 200, y) + leaf(66, 122, a, .1, false, 200, y); });
    o += each(12, .5, function (a) { return circ(200 + 128 * Math.cos(a), y + 128 * Math.sin(a), 15) + leaf(46, 108, a, .1, false, 200, y); });
    o += circ(200, y, 46, true) + each(8, 0, function (a) { return leaf(0, 46, a, .33, false, 200, y); }) + circ(200, y, 13, true);
    for (i = 0; i < 3; i++) { var x = 46 + i * 104; o += path('M' + x + ' 482V420C' + x + ' 398 ' + (x + 24) + ' 388 ' + (x + 50) + ' 380C' + (x + 76) + ' 388 ' + (x + 100) + ' 398 ' + (x + 100) + ' 420V482Z') + circ(x + 50, 432, 26) + star(x + 50, 432, 24, 11, 6) + path('M' + x + ' 464H' + (x + 100)); }
    return o;
  }
  function easy() {
    var o = corners(0) + circ(CX, CY, 182);
    o += each(8, .5, function (a) { return dot(148, a, 24); });
    o += each(8, 0, function (a) { return petal(40, 176, a, .36, true); });
    o += circ(CX, CY, 88, true) + each(8, .5, function (a) { return petal(30, 84, a, .38); });
    return o + circ(CX, CY, 34, true) + star(CX, CY, 30, 14, 8);
  }

  window.TZ = [
    ['mitchalefet', 'Mandala que muda', random],
    ['koteret', 'Mandala de pétalas', blossom],
    ['kochavim', 'Mandala de estrelas', starry],
    ['prachim', 'Mandala de flores', floral],
    ['kaskasim', 'Mandala de escamas', scales],
    ['arichim', 'Azulejos geométricos', tiles],
    ['kaveret', 'Favo de mel decorado', honey],
    ['kala', 'Mandala fácil para crianças', easy()],
    ['magen', 'Mandala da Estrela de Davi', magen()],
    ['sheleg', 'Flocos de neve', snow()],
    ['shemesh', 'Mandala do sol', sun()],
    ['chalon', 'Vitral', windowRose()]
  ];
})();
