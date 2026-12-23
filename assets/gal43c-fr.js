/* גל 43, קבוצה c: כפל מקוצר, דיסטנס, קינמטיקה, פתרון משולש */
(function () {
  'use strict';

  function num(s) {
    s = String(s == null ? '' : s).replace(/\s/g, '').replace(/,/g, '.').replace(/\u2212/g, '-');
    if (s === '') return null;
    var m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(?:\/(\d+\.?\d*|\.\d+))?$/);
    if (!m) return NaN;
    var v = Number(m[1]);
    if (m[2] !== undefined) v = v / Number(m[2]);
    return isFinite(v) ? v : NaN;
  }
  function clean(v) {
    if (!isFinite(v)) return v;
    var r = Number(v.toPrecision(12));
    return Math.abs(r) < 1e-10 ? 0 : r;
  }
  function fmt(v, d) {
    var r = Number(clean(v).toFixed(d === undefined ? 4 : d));
    if (r === 0) r = 0;
    return String(r).replace('-', '\u2212');
  }
  function par(v) { return v < 0 ? '(' + fmt(v) + ')' : fmt(v); }
  function isInt(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function ltr(s) { return '<span class="g43-ltr">' + s + '</span>'; }

  /* ---------- כפל מקוצר ---------- */
  // איבר: מקדם ומשתנים. terms = [[coef, 'x²'], ...]
  function poly(terms) {
    var out = '';
    terms.forEach(function (t) {
      var c = clean(t[0]), v = t[1];
      if (c === 0) return;
      var abs = Math.abs(c);
      var body = (abs === 1 && v) ? v : fmt(abs, 6) + v;
      if (!out) out = (c < 0 ? '\u2212' : '') + body;
      else out += (c < 0 ? ' \u2212 ' : ' + ') + body;
    });
    return out || '0';
  }

  // mode: 'sq+' | 'sq-' | 'diff' | 'cube+' | 'cube-' ; second: 'num' | 'y'
  function expand(mode, a, b, second) {
    var y = second === 'y' ? 'y' : '';
    var y2 = y ? 'y²' : '', y3 = y ? 'y³' : '';
    var t1 = poly([[a, 'x']]), t2 = poly([[b, y]]);
    var wrap = function (s) { return '(' + s + ')'; };
    var steps = [], res;
    var minus = mode === 'sq-' || mode === 'cube-';
    var expr = poly([[a, 'x'], [minus ? -b : b, y]]);
    if (mode === 'diff') {
      var expr2 = poly([[a, 'x'], [-b, y]]);
      res = poly([[a * a, 'x²'], [-b * b, y2]]);
      steps.push('Formule : (A + B)(A − B) = A² − B²');
      steps.push('Ici A = ' + t1 + ' , B = ' + t2);
      steps.push('A² = ' + wrap(t1) + '² = ' + poly([[a * a, 'x²']]) + ' ; B² = ' + wrap(t2) + '² = ' + poly([[b * b, y2]]));
      return { title: wrap(poly([[a, 'x'], [b, y]])) + wrap(expr2) + ' = ' + res, result: res, steps: steps };
    }
    var s = minus ? -1 : 1;
    if (mode === 'sq+' || mode === 'sq-') {
      res = poly([[a * a, 'x²'], [s * 2 * a * b, 'x' + y], [b * b, y2]]);
      steps.push('Formule : (A ' + (minus ? '−' : '+') + ' B)² = A² ' + (minus ? '−' : '+') + ' 2AB + B²');
      steps.push('Ici A = ' + t1 + ' , B = ' + t2);
      steps.push('A² = ' + wrap(t1) + '² = ' + poly([[a * a, 'x²']]));
      steps.push((minus ? '−2AB = −' : '2AB = ') + '2 · ' + wrap(t1) + ' · ' + wrap(t2) + ' = ' + poly([[s * 2 * a * b, 'x' + y]]));
      steps.push('B² = ' + wrap(t2) + '² = ' + poly([[b * b, y2]]));
      return { title: wrap(expr) + '² = ' + res, result: res, steps: steps };
    }
    res = poly([[a * a * a, 'x³'], [s * 3 * a * a * b, 'x²' + y], [3 * a * b * b, 'x' + y2], [s * b * b * b, y3]]);
    steps.push('Formule : (A ' + (minus ? '−' : '+') + ' B)³ = A³ ' + (minus ? '−' : '+') + ' 3A²B + 3AB² ' + (minus ? '−' : '+') + ' B³');
    steps.push('Ici A = ' + t1 + ' , B = ' + t2);
    steps.push('A³ = ' + poly([[a * a * a, 'x³']]) + ' ; 3A²B = ' + poly([[3 * a * a * b, 'x²' + y]]));
    steps.push('3AB² = ' + poly([[3 * a * b * b, 'x' + y2]]) + ' ; B³ = ' + poly([[b * b * b, y3]]));
    return { title: wrap(expr) + '³ = ' + res, result: res, steps: steps };
  }

  function isSquare(n) { if (n < 0) return false; var r = Math.round(Math.sqrt(n)); return r * r === n; }

  // פירוק של A·x² + B·x(y) + C(y²), מקדמים שלמים
  function factor(A, B, C, second) {
    var y = second === 'y' ? 'y' : '';
    var y2 = y ? 'y²' : '';
    var orig = poly([[A, 'x²'], [B, 'x' + y], [C, y2]]);
    if (![A, B, C].every(isInt)) return { error: 'La factorisation exige des coefficients entiers.' };
    if (!A && !B && !C) return { error: 'Tous les coefficients sont nuls, il n’y a rien à factoriser.' };
    var g = gcd(gcd(A, B), C);
    var lead = A !== 0 ? A : (B !== 0 ? B : C);
    if (lead < 0) g = -g;
    var a = A / g, b = B / g, c = C / g;
    var pre = g === 1 ? '' : (g === -1 ? '\u2212' : fmt(g));
    var steps = [];
    if (g !== 1) steps.push('On met en facteur commun ' + fmt(g) + ': ' + orig + ' = ' + pre + '(' + poly([[a, 'x²'], [b, 'x' + y], [c, y2]]) + ')');
    var ra, rc, out;
    if (b === 0 && a > 0 && c < 0 && isSquare(a) && isSquare(-c)) {
      ra = Math.sqrt(a); rc = Math.sqrt(-c);
      out = pre + '(' + poly([[ra, 'x'], [rc, y]]) + ')(' + poly([[ra, 'x'], [-rc, y]]) + ')';
      steps.push('Différence de carrés : ' + poly([[a, 'x²']]) + ' = (' + poly([[ra, 'x']]) + ')² et ' + poly([[-c, y2]]) + ' = (' + poly([[rc, y]]) + ')²');
      steps.push('Selon A² − B² = (A + B)(A − B)');
      return { title: orig + ' = ' + out, result: out, steps: steps, kind: 'diff' };
    }
    if (a > 0 && c > 0 && isSquare(a) && isSquare(c)) {
      ra = Math.sqrt(a); rc = Math.sqrt(c);
      if (Math.abs(b) === 2 * ra * rc) {
        var s = b < 0 ? -1 : 1;
        out = pre + '(' + poly([[ra, 'x'], [s * rc, y]]) + ')²';
        steps.push('Deux carrés : A = ' + poly([[ra, 'x']]) + ' , B = ' + poly([[rc, y]]));
        steps.push('On vérifie le terme central : 2AB = ' + poly([[2 * ra * rc, 'x' + y]]) + ', ce qui correspond à ' + poly([[b, 'x' + y]]));
        return { title: orig + ' = ' + out, result: out, steps: steps, kind: 'square' };
      }
    }
    var msg = 'L’expression ' + orig + ' n’est ni un carré parfait ni une différence de carrés à coefficients entiers.';
    if (g !== 1) msg += ' On peut seulement mettre en facteur commun : ' + pre + '(' + poly([[a, 'x²'], [b, 'x' + y], [c, y2]]) + ').';
    return { error: msg };
  }

  /* ---------- מרחק ואמצע קטע ---------- */
  function radical(n) {
    var k = 1, m = n, i = 2;
    while (i * i <= m) { if (m % (i * i) === 0) { m /= i * i; k *= i; } else i++; }
    return { k: k, m: m };
  }
  function distance(x1, y1, x2, y2) {
    var dx = clean(x2 - x1), dy = clean(y2 - y1);
    var s = clean(dx * dx + dy * dy), d = Math.sqrt(s);
    var exact = '';
    if (isInt(s) && s > 0 && s < 1e12) {
      var r = radical(Math.round(s));
      if (r.m === 1) exact = fmt(r.k);
      else exact = (r.k === 1 ? '' : r.k) + '√' + r.m;
    } else if (s === 0) exact = '0';
    return { dx: dx, dy: dy, s: s, d: d, exact: exact, mx: clean((x1 + x2) / 2), my: clean((y1 + y2) / 2) };
  }

  function sketch(x1, y1, x2, y2) {
    var W = 320, H = 240, pad = 34;
    var mnx = Math.min(x1, x2), mxx = Math.max(x1, x2), mny = Math.min(y1, y2), mxy = Math.max(y1, y2);
    var span = Math.max(mxx - mnx, (mxy - mny) * (W - 2 * pad) / (H - 2 * pad)) || 2;
    var k = (W - 2 * pad) / span;
    var cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2;
    var X = function (x) { return (W / 2 + (x - cx) * k).toFixed(1); };
    var Y = function (y) { return (H / 2 - (y - cy) * k).toFixed(1); };
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Schéma des deux points et du milieu du segment" direction="ltr" style="display:block;width:100%;max-width:420px;height:auto;margin:0 auto;background:#fff">';
    var ax = Number(X(0)), ay = Number(Y(0));
    if (ax >= 0 && ax <= W) o += '<line x1="' + ax + '" y1="0" x2="' + ax + '" y2="' + H + '" stroke="#94a3b8"/>';
    if (ay >= 0 && ay <= H) o += '<line x1="0" y1="' + ay + '" x2="' + W + '" y2="' + ay + '" stroke="#94a3b8"/>';
    o += '<path d="M' + X(x1) + ' ' + Y(y1) + 'L' + X(x2) + ' ' + Y(y1) + 'L' + X(x2) + ' ' + Y(y2) + '" fill="none" stroke="#c2410c" stroke-width="2" stroke-dasharray="5 4"/>';
    o += '<line x1="' + X(x1) + '" y1="' + Y(y1) + '" x2="' + X(x2) + '" y2="' + Y(y2) + '" stroke="#0a3fb5" stroke-width="3"/>';
    var dot = function (x, y, name, color) {
      var px = Number(X(x)), py = Number(Y(y));
      return '<circle cx="' + px + '" cy="' + py + '" r="5" fill="' + color + '"/><text x="' + Math.min(W - 14, Math.max(14, px)) + '" y="' + Math.max(14, py - 9) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#14213d">' + name + '</text>';
    };
    o += dot(x1, y1, 'A', '#0a3fb5') + dot(x2, y2, 'B', '#0a3fb5') + dot((x1 + x2) / 2, (y1 + y2) / 2, 'M', '#c2410c');
    return o + '</svg>';
  }

  /* ---------- קינמטיקה: תאוצה קבועה ---------- */
  var UNIT = { v0: 'm/s', v: 'm/s', a: 'm/s²', t: 's', x: 'm' };
  var NAME = { v0: 'v₀', v: 'v', a: 'a', t: 't', x: 'x' };

  // k: אובייקט עם שלושה מתוך v0,v,a,t,x. מחזיר {sols:[{v0,v,a,t,x}], steps:[[..]]} או {error}
  function kinematics(k) {
    var keys = ['v0', 'v', 'a', 't', 'x'].filter(function (n) { return k[n] !== null && k[n] !== undefined; });
    if (keys.length !== 3) return { error: 'Saisissez exactement trois des cinq grandeurs et laissez-en deux vides.' };
    var has = function (n) { return keys.indexOf(n) >= 0; };
    var v0 = k.v0, v = k.v, a = k.a, t = k.t, x = k.x;
    if (has('t') && t < 0) return { error: 'Le temps ne peut pas être négatif.' };
    var sols = [], steps = [];
    var none = { error: 'Pas de solution : les données se contredisent.' };
    var open = { error: 'Les données ne déterminent pas une réponse unique. Il faut une autre donnée.' };
    var add = function (o, st) {
      var r = {};
      ['v0', 'v', 'a', 't', 'x'].forEach(function (n) { r[n] = clean(o[n]); });
      if (r.t < 0) return;
      if (sols.some(function (s) { return Math.abs(s.t - r.t) < 1e-9 && Math.abs(s.v - r.v) < 1e-9 && Math.abs(s.v0 - r.v0) < 1e-9; })) return;
      sols.push(r); steps.push(st);
    };
    var z = function (q) { return Math.abs(q) < 1e-12; };
    var root, q;

    if (has('v0') && has('v') && has('a')) {
      if (z(a)) return Math.abs(v - v0) < 1e-12 ? open : none;
      t = (v - v0) / a; x = (v * v - v0 * v0) / (2 * a);
      if (t < -1e-12) return { error: 'Pas de solution à temps positif : avec cette accélération, la vitesse ne change pas dans ce sens.' };
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['t = (v − v₀) / a = (' + fmt(v) + ' − ' + par(v0) + ') / ' + par(a) + ' = ' + fmt(t), 'x = (v² − v₀²) / 2a = (' + par(v) + '² − ' + par(v0) + '²) / (2 · ' + par(a) + ') = ' + fmt(x)]);
    } else if (has('v0') && has('v') && has('t')) {
      if (z(t)) return Math.abs(v - v0) < 1e-12 ? open : none;
      a = (v - v0) / t; x = (v0 + v) * t / 2;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['a = (v − v₀) / t = (' + fmt(v) + ' − ' + par(v0) + ') / ' + fmt(t) + ' = ' + fmt(a), 'x = (v₀ + v)·t / 2 = (' + fmt(v0) + ' + ' + par(v) + ') · ' + fmt(t) + ' / 2 = ' + fmt(x)]);
    } else if (has('v0') && has('v') && has('x')) {
      if (z(v0 + v)) return z(x) ? open : none;
      t = 2 * x / (v0 + v);
      if (t < -1e-12) return { error: 'Pas de solution à temps positif. Vérifiez le signe du déplacement.' };
      if (z(t)) return Math.abs(v - v0) < 1e-12 ? open : none;
      a = (v - v0) / t;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['t = 2x / (v₀ + v) = 2 · ' + par(x) + ' / (' + fmt(v0) + ' + ' + par(v) + ') = ' + fmt(t), 'a = (v − v₀) / t = (' + fmt(v) + ' − ' + par(v0) + ') / ' + fmt(t) + ' = ' + fmt(a)]);
    } else if (has('v0') && has('a') && has('t')) {
      v = v0 + a * t; x = v0 * t + a * t * t / 2;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['v = v₀ + a·t = ' + fmt(v0) + ' + ' + par(a) + ' · ' + fmt(t) + ' = ' + fmt(v), 'x = v₀·t + ½·a·t² = ' + par(v0) + ' · ' + fmt(t) + ' + ½ · ' + par(a) + ' · ' + fmt(t) + '² = ' + fmt(x)]);
    } else if (has('v0') && has('a') && has('x')) {
      if (z(a)) {
        if (z(v0)) return z(x) ? open : none;
        add({ v0: v0, v: v0, a: 0, t: x / v0, x: x }, ['Sans accélération : v = v₀ = ' + fmt(v0), 't = x / v₀ = ' + par(x) + ' / ' + par(v0) + ' = ' + fmt(x / v0)]);
      } else {
        q = v0 * v0 + 2 * a * x;
        if (q < -1e-9) return { error: 'Pas de solution : le corps s’arrête et change de sens avant d’atteindre ce déplacement.' };
        root = Math.sqrt(Math.max(0, q));
        [root, -root].forEach(function (vv) {
          var tt = (vv - v0) / a;
          if (Math.abs(tt) < 1e-10) tt = 0;
          add({ v0: v0, v: vv, a: a, t: tt, x: x }, ['v² = v₀² + 2a·x = ' + par(v0) + '² + 2 · ' + par(a) + ' · ' + par(x) + ' = ' + fmt(q), 'v = ' + fmt(clean(vv)) + ' (racine ' + (vv < 0 ? 'négative' : 'positive') + ')', 't = (v − v₀) / a = (' + fmt(vv) + ' − ' + par(v0) + ') / ' + par(a) + ' = ' + fmt(tt)]);
        });
      }
    } else if (has('v0') && has('t') && has('x')) {
      if (z(t)) return z(x) ? open : none;
      a = 2 * (x - v0 * t) / (t * t); v = v0 + a * t;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['a = 2(x − v₀·t) / t² = 2 · (' + fmt(x) + ' − ' + par(v0) + ' · ' + fmt(t) + ') / ' + fmt(t) + '² = ' + fmt(a), 'v = v₀ + a·t = ' + fmt(v0) + ' + ' + par(a) + ' · ' + fmt(t) + ' = ' + fmt(v)]);
    } else if (has('v') && has('a') && has('t')) {
      v0 = v - a * t; x = v * t - a * t * t / 2;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['v₀ = v − a·t = ' + fmt(v) + ' − ' + par(a) + ' · ' + fmt(t) + ' = ' + fmt(v0), 'x = v·t − ½·a·t² = ' + par(v) + ' · ' + fmt(t) + ' − ½ · ' + par(a) + ' · ' + fmt(t) + '² = ' + fmt(x)]);
    } else if (has('v') && has('a') && has('x')) {
      if (z(a)) {
        if (z(v)) return z(x) ? open : none;
        add({ v0: v, v: v, a: 0, t: x / v, x: x }, ['Sans accélération : v₀ = v = ' + fmt(v), 't = x / v = ' + par(x) + ' / ' + par(v) + ' = ' + fmt(x / v)]);
      } else {
        q = v * v - 2 * a * x;
        if (q < -1e-9) return { error: 'Pas de solution : aucune vitesse initiale ne convient à ces données.' };
        root = Math.sqrt(Math.max(0, q));
        [root, -root].forEach(function (u) {
          var tt = (v - u) / a;
          if (Math.abs(tt) < 1e-10) tt = 0;
          add({ v0: u, v: v, a: a, t: tt, x: x }, ['v₀² = v² − 2a·x = ' + par(v) + '² − 2 · ' + par(a) + ' · ' + par(x) + ' = ' + fmt(q), 'v₀ = ' + fmt(clean(u)) + ' (racine ' + (u < 0 ? 'négative' : 'positive') + ')', 't = (v − v₀) / a = (' + fmt(v) + ' − ' + par(u) + ') / ' + par(a) + ' = ' + fmt(tt)]);
        });
      }
    } else if (has('v') && has('t') && has('x')) {
      if (z(t)) return z(x) ? open : none;
      a = 2 * (v * t - x) / (t * t); v0 = v - a * t;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['a = 2(v·t − x) / t² = 2 · (' + fmt(v) + ' · ' + fmt(t) + ' − ' + par(x) + ') / ' + fmt(t) + '² = ' + fmt(a), 'v₀ = v − a·t = ' + fmt(v) + ' − ' + par(a) + ' · ' + fmt(t) + ' = ' + fmt(v0)]);
    } else if (has('a') && has('t') && has('x')) {
      if (z(t)) return z(x) ? open : none;
      v0 = (x - a * t * t / 2) / t; v = v0 + a * t;
      add({ v0: v0, v: v, a: a, t: t, x: x }, ['v₀ = (x − ½·a·t²) / t = (' + fmt(x) + ' − ½ · ' + par(a) + ' · ' + fmt(t) + '²) / ' + fmt(t) + ' = ' + fmt(v0), 'v = v₀ + a·t = ' + fmt(v0) + ' + ' + par(a) + ' · ' + fmt(t) + ' = ' + fmt(v)]);
    }
    if (!sols.length) return { error: 'Pas de solution à temps non négatif.' };
    var pairs = sols.map(function (s, i) { return [s, steps[i]]; }).sort(function (p, r) { return p[0].t - r[0].t; });
    sols = pairs.map(function (p) { return p[0]; });
    steps = pairs.map(function (p) { return p[1]; });
    return { sols: sols, steps: steps, found: ['v0', 'v', 'a', 't', 'x'].filter(function (n) { return !has(n); }) };
  }

  /* ---------- פתרון משולש ---------- */
  var RAD = Math.PI / 180;
  var SIDE = ['a', 'b', 'c'], ANG = ['A', 'B', 'C'];
  function acosd(v) { return Math.acos(Math.max(-1, Math.min(1, v))) / RAD; }
  function f(v) { return fmt(v, 3); }

  // s: [a,b,c], g: [A,B,C] במעלות, null = לא ידוע
  function triangle(s, g) {
    s = s.slice(); g = g.slice();
    var si = [], gi = [], i;
    for (i = 0; i < 3; i++) { if (s[i] !== null) si.push(i); if (g[i] !== null) gi.push(i); }
    if (si.length + gi.length !== 3) return { error: 'Saisissez exactement trois données, dont au moins un côté.' };
    if (!si.length) return { error: 'Trois angles ne fixent que la forme, pas la taille. Il faut au moins un côté.' };
    if (si.some(function (j) { return !(s[j] > 0); })) return { error: 'Un côté doit être un nombre positif.' };
    if (gi.some(function (j) { return !(g[j] > 0 && g[j] < 180); })) return { error: 'Un angle doit être compris entre 0 et 180 degrés.' };
    var sols = [], steps = [], j, k, m;
    var done = function (S, G, st) {
      var area = 0.5 * S[0] * S[1] * Math.sin(G[2] * RAD);
      sols.push({ a: S[0], b: S[1], c: S[2], A: G[0], B: G[1], C: G[2], area: area, per: S[0] + S[1] + S[2], R: S[0] / (2 * Math.sin(G[0] * RAD)) });
      steps.push(st);
    };
    if (si.length === 3) {
      var a = s[0], b = s[1], c = s[2];
      var eps = 1e-9 * (a + b + c);
      if (a + b <= c + eps || a + c <= b + eps || b + c <= a + eps) return { error: 'Ce triangle n’existe pas : chaque côté doit être plus petit que la somme des deux autres.' };
      var A = acosd((b * b + c * c - a * a) / (2 * b * c)), B = acosd((a * a + c * c - b * b) / (2 * a * c)), C = 180 - A - B;
      done(s, [A, B, C], ['Loi des cosinus : cos A = (b² + c² − a²) / 2bc = (' + f(b) + '² + ' + f(c) + '² − ' + f(a) + '²) / (2·' + f(b) + '·' + f(c) + '), donc A = ' + f(A) + '°',
        'cos B = (a² + c² − b²) / 2ac, donc B = ' + f(B) + '°', 'C = 180° − A − B = ' + f(C) + '°']);
    } else if (si.length === 2) {
      var ang = gi[0];
      if (si.indexOf(ang) < 0) {
        // צלע־זווית־צלע: הזווית כלואה
        j = si[0]; k = si[1];
        var x = s[j], y = s[k], th = g[ang];
        var z = Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(th * RAD));
        s[ang] = z;
        g[j] = acosd((y * y + z * z - x * x) / (2 * y * z));
        g[k] = 180 - th - g[j];
        done(s, g, ['L’angle ' + ANG[ang] + ' est compris entre les côtés. Loi des cosinus : ' + SIDE[ang] + '² = ' + f(x) + '² + ' + f(y) + '² − 2·' + f(x) + '·' + f(y) + '·cos ' + f(th) + '°, donc ' + SIDE[ang] + ' = ' + f(z),
          'De nouveau les cosinus : ' + ANG[j] + ' = ' + f(g[j]) + '°', ANG[k] + ' = 180° − ' + f(th) + '° − ' + f(g[j]) + '° = ' + f(g[k]) + '°']);
      } else {
        // צלע־צלע־זווית: הזווית מול אחת הצלעות
        j = ang; k = si[0] === ang ? si[1] : si[0]; m = 3 - j - k;
        var sinY = s[k] * Math.sin(g[j] * RAD) / s[j];
        if (sinY > 1 + 1e-9) return { error: 'Ce triangle n’existe pas : la loi des sinus donne sin ' + ANG[k] + ' = ' + f(sinY) + ', supérieur à 1.' };
        var y1;
        if (Math.abs(sinY - 1) <= 1e-9) y1 = [90];
        else { var q = Math.asin(sinY) / RAD; y1 = [q, 180 - q]; }
        y1.forEach(function (Y) {
          var Z = 180 - g[j] - Y;
          if (Z <= 1e-7) return;
          var S = s.slice(), G = g.slice();
          G[k] = Y; G[m] = Z; S[m] = S[j] * Math.sin(Z * RAD) / Math.sin(G[j] * RAD);
          done(S, G, ['Loi des sinus : sin ' + ANG[k] + ' = ' + SIDE[k] + '·sin ' + ANG[j] + ' / ' + SIDE[j] + ' = ' + f(s[k]) + '·sin ' + f(g[j]) + '° / ' + f(s[j]) + ' = ' + fmt(sinY, 4),
            ANG[k] + ' = ' + f(Y) + '°' + (Y > 90 + 1e-7 ? ' (angle obtus, 180° moins l’angle aigu)' : ''), ANG[m] + ' = 180° − ' + f(g[j]) + '° − ' + f(Y) + '° = ' + f(Z) + '°',
            SIDE[m] + ' = ' + SIDE[j] + '·sin ' + ANG[m] + ' / sin ' + ANG[j] + ' = ' + f(S[m])]);
        });
        if (!sols.length) return { error: 'Ce triangle n’existe pas : la somme des angles atteint 180° ou plus.' };
      }
    } else {
      var third = 180 - g[gi[0]] - g[gi[1]];
      if (third <= 1e-9) return { error: 'La somme des deux angles doit être inférieure à 180 degrés.' };
      m = 3 - gi[0] - gi[1];
      g[m] = third;
      j = si[0];
      var ratio = s[j] / Math.sin(g[j] * RAD);
      var st = [ANG[m] + ' = 180° − ' + f(g[gi[0]]) + '° − ' + f(g[gi[1]]) + '° = ' + f(third) + '°'];
      for (i = 0; i < 3; i++) if (i !== j) {
        s[i] = ratio * Math.sin(g[i] * RAD);
        st.push('Loi des sinus : ' + SIDE[i] + ' = ' + SIDE[j] + '·sin ' + ANG[i] + ' / sin ' + ANG[j] + ' = ' + f(s[i]));
      }
      done(s, g, st);
    }
    return { sols: sols, steps: steps };
  }

  var API = { num: num, fmt: fmt, expand: expand, factor: factor, distance: distance, sketch: sketch, kinematics: kinematics, triangle: triangle };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document === 'undefined') return;

  /* ---------- חיבור לדף ---------- */
  function $(root, sel) { return root.querySelector(sel); }
  function read(root, name) { return num($(root, '[data-g43-f="' + name + '"]').value); }
  // עוטף כל רצף נוסחה (בלי עברית, עם =) כדי שלא יתהפך בשורה מימין לשמאל
  function mathify(s) {
    return String(s).replace(/[A-Za-z0-9√(\u2212½\u0394][^\u0590-\u05FF]*/g, function (run) {
      if (run.indexOf('=') < 0) return run;
      var tail = run.match(/[\s(,;:.]*$/)[0];
      return ltr(run.slice(0, run.length - tail.length)) + tail;
    });
  }
  function lines(arr) { return '<ol>' + arr.map(function (s) { return '<li>' + mathify(s) + '</li>'; }).join('') + '</ol>'; }
  function show(root, head, body) {
    $(root, '[data-g43-out]').innerHTML = head;
    $(root, '[data-g43-steps]').innerHTML = body || '';
  }
  function bind(root, run) {
    $(root, '[data-g43-go]').addEventListener('click', run);
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); run(); } });
  }

  function initKefel(root) {
    var mode = 'exp';
    function run() {
      var second = $(root, '[data-g43-f="second"]').value, r, a, b, c;
      if (mode === 'exp') {
        var op = $(root, '[data-g43-f="op"]').value;
        a = read(root, 'a'); b = read(root, 'b');
        if (a === null || b === null || isNaN(a) || isNaN(b)) return show(root, 'Saisissez des nombres pour a et b.');
        r = expand(op, a, b, second);
      } else {
        a = read(root, 'A'); b = read(root, 'B'); c = read(root, 'C');
        if (b === null) b = 0;
        if (c === null) c = 0;
        if (a === null || isNaN(a) || isNaN(b) || isNaN(c)) return show(root, 'Saisissez des nombres. B et C peuvent rester vides s’ils valent zéro.');
        r = factor(a, b, c, second);
      }
      if (r.error) return show(root, mathify(r.error));
      show(root, ltr(r.title), lines(r.steps));
    }
    Array.prototype.forEach.call(root.querySelectorAll('[data-g43-mode]'), function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-g43-mode');
        Array.prototype.forEach.call(root.querySelectorAll('[data-g43-mode]'), function (o) { o.setAttribute('aria-pressed', o === btn ? 'true' : 'false'); });
        $(root, '[data-g43-exp]').hidden = mode !== 'exp';
        $(root, '[data-g43-fac]').hidden = mode !== 'fac';
        run();
      });
    });
    bind(root, run);
    run();
  }

  function initDist(root) {
    function run() {
      var v = ['x1', 'y1', 'x2', 'y2'].map(function (n) { return read(root, n); });
      if (v.some(function (q) { return q === null || isNaN(q) || Math.abs(q) > 1e7; })) {
        $(root, '[data-g43-svg]').innerHTML = '';
        return show(root, 'Saisissez les quatre coordonnées sous forme de nombres.');
      }
      var x1 = v[0], y1 = v[1], x2 = v[2], y2 = v[3], r = distance(x1, y1, x2, y2);
      var approx = isInt(r.d) ? fmt(r.d) : '≈ ' + fmt(r.d);
      var dtxt = r.exact && !isInt(r.d) ? r.exact + ' ' + approx : approx;
      var head = 'Distance : ' + ltr('d = ' + dtxt) + '<br>Milieu du segment : ' + ltr('M(' + fmt(r.mx) + ', ' + fmt(r.my) + ')');
      var steps = [
        'Δx = x₂ − x₁ = ' + fmt(x2) + ' − ' + par(x1) + ' = ' + fmt(r.dx),
        'Δy = y₂ − y₁ = ' + fmt(y2) + ' − ' + par(y1) + ' = ' + fmt(r.dy),
        'd² = ' + par(r.dx) + '² + ' + par(r.dy) + '² = ' + fmt(r.s),
        'd = √' + fmt(r.s) + (r.exact && !isInt(r.d) ? ' = ' + r.exact : '') + (isInt(r.d) ? ' = ' : ' ≈ ') + fmt(r.d),
        'Mx = (' + fmt(x1) + ' + ' + par(x2) + ') / 2 = ' + fmt(r.mx),
        'My = (' + fmt(y1) + ' + ' + par(y2) + ') / 2 = ' + fmt(r.my)
      ];
      show(root, head, lines(steps));
      $(root, '[data-g43-svg]').innerHTML = sketch(x1, y1, x2, y2);
    }
    bind(root, run);
    run();
  }

  function initPhys(root) {
    var names = ['v0', 'v', 'a', 't', 'x'];
    function run() {
      var k = {}, bad = false;
      names.forEach(function (n) { k[n] = read(root, n); if (k[n] !== null && isNaN(k[n])) bad = true; });
      if (bad) return show(root, 'Saisissez uniquement des nombres, avec un point décimal et un signe moins pour le sens opposé.');
      var r = kinematics(k);
      if (r.error) return show(root, r.error);
      var head = r.sols.map(function (s, i) {
        return (r.sols.length > 1 ? 'Solution ' + (i + 1) + ': ' : '') + r.found.map(function (n) { return ltr(NAME[n] + ' = ' + fmt(s[n])) + ' ' + UNIT[n]; }).join(' · ');
      }).join('<br>');
      var body = r.steps.map(function (st, i) {
        return (r.steps.length > 1 ? '<p>Solution ' + (i + 1) + '</p>' : '') + lines(st);
      }).join('');
      show(root, head, body);
    }
    bind(root, run);
    $(root, '[data-g43-clear]').addEventListener('click', function () {
      names.forEach(function (n) { $(root, '[data-g43-f="' + n + '"]').value = ''; });
      show(root, 'Saisissez trois données et cliquez sur calculer.');
    });
    run();
  }

  function initTrigo(root) {
    var names = ['a', 'b', 'c', 'A', 'B', 'C'];
    function run() {
      var v = names.map(function (n) { return read(root, n); });
      if (v.some(function (q) { return q !== null && isNaN(q); })) return show(root, 'Saisissez uniquement des nombres. Angles en degrés.');
      var r = triangle(v.slice(0, 3), v.slice(3));
      if (r.error) return show(root, mathify(r.error));
      var head = r.sols.map(function (s, i) {
        return (r.sols.length > 1 ? 'Triangle ' + (i + 1) + ': ' : '') +
          ltr('a = ' + f(s.a) + ', b = ' + f(s.b) + ', c = ' + f(s.c)) + '<br>' +
          ltr('A = ' + f(s.A) + '°, B = ' + f(s.B) + '°, C = ' + f(s.C) + '°') +
          '<br>Aire ' + ltr(f(s.area)) + ' · Périmètre ' + ltr(f(s.per)) + ' · Rayon du cercle circonscrit ' + ltr(f(s.R));
      }).join('<hr>');
      var body = r.steps.map(function (st, i) {
        return (r.steps.length > 1 ? '<p>Méthode pour le triangle ' + (i + 1) + '</p>' : '') + lines(st);
      }).join('');
      show(root, head, body);
    }
    bind(root, run);
    $(root, '[data-g43-clear]').addEventListener('click', function () {
      names.forEach(function (n) { $(root, '[data-g43-f="' + n + '"]').value = ''; });
      show(root, 'Saisissez trois données et cliquez sur résoudre.');
    });
    run();
  }

  var INIT = { kefel: initKefel, dist: initDist, phys: initPhys, trigo: initTrigo };
  Object.keys(INIT).forEach(function (kind) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-g43="' + kind + '"]'), INIT[kind]);
  });
})();
