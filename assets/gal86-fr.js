/* גל 86: מחשבון טרינום */
(function () {
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function sign(n) { return n < 0 ? '−' + Math.abs(n) : '+' + n; }
  function num(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }
  function factor(p, q) { var x = (q === 1 ? '' : q) + 'x'; return p === 0 ? x : '(' + x + (p < 0 ? '+' : '−') + Math.abs(p) + ')'; }
  function poly(a, b, c) {
    var s = (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x²';
    if (b) s += (b < 0 ? '−' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) s += sign(c);
    return s;
  }
  function solve(a, b, c) {
    var D = b * b - 4 * a * c, L = ['Le problème : ' + poly(a, b, c), 'Discriminant : b²−4ac = ' + num(D)];
    if (D < 0) return { lines: L.concat('D est négatif : il n\'existe pas de racines réelles, l\'expression ne peut donc pas être factorisée.'), answer: 'Ne peut pas être factorisé' };
    var s = Math.sqrt(D), ans;
    if (s !== Math.round(s)) {
      var x1 = (-b + s) / (2 * a), x2 = (-b - s) / (2 * a);
      L.push('D n\'est pas un carré parfait, les racines ne sont donc pas des fractions simples.');
      L.push('x₁ = (' + num(-b) + '+√' + D + ')/' + num(2 * a) + ' ≈ ' + x1.toFixed(3));
      L.push('x₂ = (' + num(-b) + '−√' + D + ')/' + num(2 * a) + ' ≈ ' + x2.toFixed(3));
      ans = (a === 1 ? '' : num(a)) + '(x−x₁)(x−x₂)';
      return { lines: L, answer: ans };
    }
    var m = (b + s) / 2, n = (b - s) / 2;
    L.push('Cherchez deux nombres dont le produit est a·c=' + num(a * c) + ' et dont la somme est b=' + num(b) + ': ' + num(m) + ' et ' + num(n));
    var r1 = frac(-b + s, 2 * a), r2 = frac(-b - s, 2 * a);
    var k = a / (r1[1] * r2[1]), f1 = factor(r1[0], r1[1]), f2 = factor(r2[0], r2[1]);
    var head = k === 1 ? '' : k === -1 ? '−' : num(k);
    if (f2 === 'x') { var t = f1; f1 = f2; f2 = t; }
    ans = head + (f1 === f2 ? (f1 === 'x' ? 'x²' : f1 + '²') : f1 + f2);
    var x = function (r) { return r[1] === 1 ? num(r[0]) : num(r[0]) + '/' + r[1]; };
    L.push('Les racines : x = ' + x(r1) + (D ? ' , x = ' + x(r2) : ' (racine double)'));
    L.push('Vérification : en développant les parenthèses, on obtient ' + poly(a, b, c));
    return { lines: L, answer: ans };
  }
  window.g86Solve = solve;

  function ltr(el, text) { var d = document.createElement('p'); d.dir = 'auto'; d.textContent = text; el.appendChild(d); }

  var tri = document.querySelector('[data-g73="trinom"]');
  if (tri) {
    var q = function (s) { return tri.querySelector(s); };
    var out = q('[data-g86-out]'), st = q('[data-g86-status]'), last = '', quiz = null;
    var show = function (r) {
      out.textContent = '';
      r.lines.forEach(function (l) { ltr(out, l); });
      var b = document.createElement('p'); b.className = 'g86-answer'; b.dir = 'ltr'; b.textContent = r.answer; out.appendChild(b);
      last = r.lines.concat('Forme factorisée : ' + r.answer).join('\n');
    };
    var run = function () {
      var v = ['a', 'b', 'c'].map(function (k) { var x = q('[data-g86-' + k + ']').value.trim(); return x === '' ? NaN : Number(x); });
      if (!v.every(function (x) { return Number.isInteger(x) && Math.abs(x) <= 100000; })) { st.textContent = 'Saisissez trois nombres entiers (les négatifs sont autorisés, et 0 lorsqu\'un terme est absent).'; out.textContent = ''; return; }
      if (!v[0]) { st.textContent = 'a ne peut pas être 0, sinon ce n\'est pas un trinôme.'; out.textContent = ''; return; }
      st.textContent = ''; show(solve(v[0], v[1], v[2]));
    };
    q('[data-g86-run]').addEventListener('click', run);
    q('[data-g86-copy]').addEventListener('click', function () {
      if (!last) run();
      if (last && navigator.clipboard) navigator.clipboard.writeText(last).then(function () { st.textContent = 'Solution copiée'; });
    });
    var rnd = function (n) { return Math.floor(Math.random() * n) + 1; };
    var pm = function (n) { return rnd(n) * (Math.random() < 0.5 ? -1 : 1); };
    q('[data-g86-new]').addEventListener('click', function () {
      var hard = q('[data-g86-hard]').checked, p = hard ? rnd(3) + 1 : 1, r = 1, m = pm(9), n = pm(9);
      quiz = [p * r, p * n + r * m, m * n];
      q('[data-g86-quiz]').textContent = poly(quiz[0], quiz[1], quiz[2]);
      q('[data-g86-reveal]').disabled = false;
      st.textContent = 'Essayez de factoriser vous-même, puis cliquez sur « Afficher la solution ».'; out.textContent = '';
    });
    q('[data-g86-reveal]').addEventListener('click', function () { if (quiz) { st.textContent = ''; show(solve(quiz[0], quiz[1], quiz[2])); } });
  }
})();
