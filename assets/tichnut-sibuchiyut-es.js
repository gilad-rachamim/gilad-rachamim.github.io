var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
// מחשבון סיבוכיות: לכל O(...) – כמה פעולות וכמה זמן עבור n, ועד איזה n עוד נכנסים במגבלת זמן.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sibuchiyut', $ = function (id) { return document.getElementById(id); };
  var C = [
    ['O(1)', function () { return 1; }, L10N({ he: 'Acceso a arreglo por índice, búsqueda en tabla hash', fr: 'Accès à un tableau par indice, recherche dans une table de hachage', es: 'Acceso a un arreglo por índice, búsqueda en una tabla hash' })],
    ['O(log n)', function (n) { return Math.log2(Math.max(n, 1)); }, L10N({ he: 'Búsqueda binaria, operación en árbol balanceado', fr: 'Recherche dichotomique, opération dans un arbre équilibré', es: 'Búsqueda binaria, operación en un árbol balanceado' })],
    ['O(√n)', function (n) { return Math.sqrt(n); }, L10N({ he: 'Prueba de primalidad ingenua', fr: 'Test de primalité naïf', es: 'Prueba de primalidad ingenua' })],
    ['O(n)', function (n) { return n; }, L10N({ he: 'Una pasada sobre el arreglo', fr: 'Un seul parcours du tableau', es: 'Un solo recorrido del arreglo' })],
    ['O(n log n)', function (n) { return n * Math.log2(Math.max(n, 2)); }, L10N({ he: 'Ordenamiento eficiente (merge, heap, quick en promedio)', fr: 'Bon tri (fusion, tas, rapide en moyenne)', es: 'Buen ordenamiento (merge, heap, quick en promedio)' })],
    ['O(n²)', function (n) { return n * n; }, L10N({ he: 'Dos ciclos anidados, ordenamiento de burbuja', fr: 'Deux boucles imbriquées, tri à bulles', es: 'Dos bucles anidados, bubble sort' })],
    ['O(n³)', function (n) { return n * n * n; }, L10N({ he: 'Multiplicación de matrices ingenua, Floyd–Warshall', fr: 'Produit matriciel naïf, Floyd–Warshall', es: 'Multiplicación ingenua de matrices, Floyd–Warshall' })],
    ['O(2ⁿ)', function (n) { return Math.pow(2, n); }, L10N({ he: 'Todos los subconjuntos', fr: 'Tous les sous-ensembles', es: 'Todos los subconjuntos' })],
    ['O(n!)', function (n) { var r = 1; for (var i = 2; i <= n && r < 1e300; i++) r *= i; return r; }, L10N({ he: 'Todos los órdenes posibles (permutaciones)', fr: 'Tous les arrangements (permutations)', es: 'Todas las ordenaciones (permutaciones)' })]
  ];
  var st = T.load(KEY, { n: 100000, ops: 1e8, lim: 1 });
  function fmt(x) {
    if (!isFinite(x) || x > 1e300) return '∞';
    if (x < 1000) return (Math.round(x * 10) / 10).toLocaleString('en');
    var e = Math.floor(Math.log10(x)); return e < 7 ? Math.round(x).toLocaleString('en') : (x / Math.pow(10, e)).toFixed(1) + '×10^' + e;
  }
  function dur(s) {
    if (!isFinite(s) || s > 1e15 * 3.15e7) return L10N({ he: 'Más largo que la edad del universo', fr: 'Plus que l’âge de l’univers', es: 'Más que la edad del universo' });
    if (s < 1e-6) return L10N({ he: 'Menos de un microsegundo', fr: 'Moins d’une microseconde', es: 'Menos de un microsegundo' });
    if (s < 1e-3) return Math.round(s * 1e6) + L10N({ he: ' microsegundos', fr: ' microsecondes', es: ' microsegundos' });
    if (s < 1) return Math.round(s * 1000) + L10N({ he: ' milisegundos', fr: ' millisecondes', es: ' milisegundos' });
    if (s < 60) return s.toFixed(1) + L10N({ he: ' segundos', fr: ' secondes', es: ' segundos' });
    if (s < 3600) return Math.round(s / 60) + L10N({ he: ' minutos', fr: ' minutes', es: ' minutos' });
    if (s < 86400) return Math.round(s / 3600) + L10N({ he: ' horas', fr: ' heures', es: ' horas' });
    if (s < 3.15e7) return Math.round(s / 86400) + L10N({ he: ' días', fr: ' jours', es: ' días' });
    return fmt(s / 3.15e7) + L10N({ he: ' años', fr: ' ans', es: ' años' });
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
