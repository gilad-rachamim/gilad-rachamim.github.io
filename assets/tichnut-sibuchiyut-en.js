var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
// מחשבון סיבוכיות: לכל O(...) – כמה פעולות וכמה זמן עבור n, ועד איזה n עוד נכנסים במגבלת זמן.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sibuchiyut', $ = function (id) { return document.getElementById(id); };
  var C = [
    ['O(1)', function () { return 1; }, L10N({ he: 'Array access by index, hash lookup', fr: 'Accès à un tableau par indice, recherche dans une table de hachage' })],
    ['O(log n)', function (n) { return Math.log2(Math.max(n, 1)); }, L10N({ he: 'Binary search, an operation in a balanced tree', fr: 'Recherche dichotomique, opération dans un arbre équilibré' })],
    ['O(√n)', function (n) { return Math.sqrt(n); }, L10N({ he: 'Naive primality test', fr: 'Test de primalité naïf' })],
    ['O(n)', function (n) { return n; }, L10N({ he: 'One pass over the array', fr: 'Un seul parcours du tableau' })],
    ['O(n log n)', function (n) { return n * Math.log2(Math.max(n, 2)); }, L10N({ he: 'A good sort (merge, heap, quick on average)', fr: 'Bon tri (fusion, tas, rapide en moyenne)' })],
    ['O(n²)', function (n) { return n * n; }, L10N({ he: 'Two nested loops, bubble sort', fr: 'Deux boucles imbriquées, tri à bulles' })],
    ['O(n³)', function (n) { return n * n * n; }, L10N({ he: 'Naive matrix multiplication, Floyd–Warshall', fr: 'Produit matriciel naïf, Floyd–Warshall' })],
    ['O(2ⁿ)', function (n) { return Math.pow(2, n); }, L10N({ he: 'All subsets', fr: 'Tous les sous-ensembles' })],
    ['O(n!)', function (n) { var r = 1; for (var i = 2; i <= n && r < 1e300; i++) r *= i; return r; }, L10N({ he: 'All arrangements (permutations)', fr: 'Tous les arrangements (permutations)' })]
  ];
  var st = T.load(KEY, { n: 100000, ops: 1e8, lim: 1 });
  function fmt(x) {
    if (!isFinite(x) || x > 1e300) return '∞';
    if (x < 1000) return (Math.round(x * 10) / 10).toLocaleString('en');
    var e = Math.floor(Math.log10(x)); return e < 7 ? Math.round(x).toLocaleString('en') : (x / Math.pow(10, e)).toFixed(1) + '×10^' + e;
  }
  function dur(s) {
    if (!isFinite(s) || s > 1e15 * 3.15e7) return L10N({ he: 'More than the age of the universe', fr: 'Plus que l’âge de l’univers' });
    if (s < 1e-6) return L10N({ he: 'Less than a microsecond', fr: 'Moins d’une microseconde' });
    if (s < 1e-3) return Math.round(s * 1e6) + L10N({ he: ' microseconds', fr: ' microsecondes' });
    if (s < 1) return Math.round(s * 1000) + L10N({ he: ' milliseconds', fr: ' millisecondes' });
    if (s < 60) return s.toFixed(1) + L10N({ he: ' seconds', fr: ' secondes' });
    if (s < 3600) return Math.round(s / 60) + L10N({ he: ' min', fr: ' minutes' });
    if (s < 86400) return Math.round(s / 3600) + L10N({ he: ' hours', fr: ' heures' });
    if (s < 3.15e7) return Math.round(s / 86400) + L10N({ he: ' days', fr: ' jours' });
    return fmt(s / 3.15e7) + L10N({ he: ' years', fr: ' ans' });
  }
  function maxN(f) { // חיפוש בינארי על n: הכי גדול שעוד עומד במגבלה
    var budget = st.ops * st.lim; if (f(1) > budget) return 0;
    var lo = 1, hi = 1; while (hi < 1e18 && f(hi) <= budget) hi *= 2;
    if (hi >= 1e18) return Infinity;
    for (var it = 0; it < 200 && hi - lo > Math.max(1, hi * 1e-12); it++) { /* מעל 2^53 אין דיוק של 1 – עוצרים בדיוק יחסי */ var mid = Math.floor((lo + hi) / 2); if (f(mid) <= budget) lo = mid; else hi = mid; }
    return lo;
  }
  function render() {
    $('sb-n-v').textContent = Number(st.n).toLocaleString('en');
    $('sb-rows').innerHTML = C.map(function (c) {
      var ops = c[1](st.n), s = ops / st.ops, ok = s <= st.lim, mx = maxN(c[1]);
      return '<tr class="' + (ok ? 'ok' : 'bad') + '"><th dir="ltr">' + c[0] + '</th><td dir="ltr">' + fmt(ops) + '</td><td>' + (ok ? '✓ ' : '✗ ') + dur(s) + '</td><td dir="ltr">' + (mx === Infinity ? '∞' : fmt(mx)) + '</td></tr>' +
        '<tr class="ex"><td colspan="4">' + c[2] + '</td></tr>';
    }).join('');
    $('sb-lim-l').textContent = st.lim;
    T.save(KEY, st);
  }
  function fill() { $('sb-n').value = Math.log10(st.n).toFixed(2); $('sb-nn').value = st.n; $('sb-ops').value = String(st.ops); $('sb-lim').value = st.lim; }
  fill(); render();
  $('sb-print').addEventListener('click', function () { T.used('tichnut_sibuchiyut', 'print'); window.print(); });
  $('sb-n').addEventListener('input', function () { st.n = Math.round(Math.pow(10, +$('sb-n').value)); $('sb-nn').value = st.n; render(); });
  $('sb-nn').addEventListener('input', function () { var v = parseInt($('sb-nn').value, 10); if (v > 0) { st.n = v; $('sb-n').value = Math.log10(v).toFixed(2); render(); } });
  $('sb-ops').addEventListener('change', function () { st.ops = +$('sb-ops').value; render(); });
  $('sb-lim').addEventListener('input', function () { var v = parseFloat($('sb-lim').value); if (v > 0) { st.lim = v; render(); } });
  ['sb-n', 'sb-nn', 'sb-ops', 'sb-lim'].forEach(function (id) { $(id).addEventListener('change', function () { T.used('tichnut_sibuchiyut', 'add'); }); });
})();
