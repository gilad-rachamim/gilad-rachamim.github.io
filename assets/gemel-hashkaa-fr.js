(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('fr-FR') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'Dépôt mensuel', 0, 10000000], ['once', 'Dépôt ponctuel', 0, 100000000], ['bal', 'Solde existant', 0, 100000000],
    ['years', 'Nombre d\'années', 1, 60], ['ret', 'Rendement annuel', -20, 30], ['fee', 'Frais de gestion sur le solde', 0, 5],
    ['dfee', 'Frais de gestion sur les dépôts', 0, 20], ['inf', 'Inflation annuelle', 0, 30], ['age', 'Âge actuel', 0, 120], ['coef', 'Coefficient de conversion en rente', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (vide)' : ' (entre ' + f[2] + ' Pour ' + f[3].toLocaleString('fr-FR') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('Quelle part du solde vous avez déposée (un nombre positif, ou vide)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('Saisissez au moins un montant : dépôt mensuel, dépôt ponctuel ou solde existant');
    return { v: v, bad: bad };
  }

  function clear() {
    $('[data-g108a-rows]').textContent = '';
    ['cap', 'note'].forEach(function (k) { $('[data-g108a-' + k + ']').textContent = ''; });
    $('[data-g108a-sub]').textContent = '';
  }

  function run() {
    var r = read(), v = r.v;
    var out = $('[data-g108a-total]');
    if (r.bad.length) {
      clear();
      out.textContent = '—';
      $('[data-g108a-err]').textContent = 'Vérifiez les champs : ' + r.bad.join(' · ');
      return;
    }
    $('[data-g108a-err]').textContent = '';
    var n = Math.round(v.years * 12);
    var g = Math.pow(1 + (v.ret - v.fee) / 100, 1 / 12), p = Math.pow(1 + v.inf / 100, 1 / 12);
    var keep = 1 - v.dfee / 100;
    var bal = v.bal + v.once * keep, basis = v.cost + v.once;
    for (var i = 0; i < n; i++) {
      bal = bal * g + v.month * keep;
      basis = basis * p + v.month;
    }
    var put = v.cost + v.once + v.month * n;
    var tax = Math.max(bal - basis, 0) * 0.25;
    var net = bal - tax;
    var endAge = v.age + v.years;
    var wait = Math.max(AGE_FREE - endAge, 0);
    var pot = bal * Math.pow(g, Math.round(wait * 12));
    var pension = pot / v.coef;
    var rows = [['Vos dépôts totaux', put], ['Valeur dans le fonds à la fin de la période (avant impôt)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'En capital, à l\'âge de ' + Math.round(endAge) + ', après impôt';
      rows.push(['Gain réel pour l\'impôt', Math.max(bal - basis, 0)], ['Impôt sur la plus-value de 25 %', tax], ['Ce que vous conservez après impôt', net]);
    } else {
      out.textContent = shek(pension) + ' par mois';
      $('[data-g108a-sub]').textContent = 'Rente exonérée d\'impôt à partir de ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (estimation)';
      if (wait > 0) rows.push(['Valeur à 60 ans, sans nouveaux dépôts', pot]);
      rows.push(['Rente mensuelle estimée', pension], ['Impôt économisé par rapport à un retrait en capital aujourd\'hui', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('Les dépôts de la première année (' + shek(first) + ') dépassent le plafond annuel, ' + shek(CAP) + '. Vous ne pouvez pas déposer l\'excédent : répartissez-le sur deux ans ou réduisez-le.');
    if (yearly > CAP) warn.push('Le seul dépôt mensuel (' + shek(yearly) + ' par an) dépasse déjà le plafond : le résultat est donc supérieur à ce qui est réellement possible.');
    if (v.fee > MAX_FEE) warn.push('Les frais de gestion sur le solde sont supérieurs au maximum autorisé, 1,05 %.');
    if (v.dfee > MAX_DEPFEE) warn.push('Les frais de gestion sur les dépôts sont supérieurs au maximum autorisé, 4 %.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'Vous aurez déjà plus de 60 ans : consultez l\'onglet rente, où il n\'y a pas d\'impôt.' : 'Vous pouvez retirer à tout âge. Si vous attendez 60 ans et que vous le percevez sous forme de rente, il n\'y aura pas d\'impôt.';
    else note = (wait > 0 ? 'À la fin de la période, vous aurez ' + Math.round(endAge) + ', donc nous avons calculé une attente de ' + Math.round(wait) + ' ans jusqu\'à 60 ans. ' : '') + 'Rente = valeur divisée par le coefficient de conversion (' + v.coef + '). Le coefficient réel est fixé par le fonds qui verse la rente.';
    $('[data-g108a-note]').textContent = note;
  }

  function setWay(w) {
    way = w;
    all('[data-g108a-way]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g108a-way') === w)); });
    run();
  }

  root.addEventListener('input', run);
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108a-way')) setWay(b.getAttribute('data-g108a-way'));
    if (b.hasAttribute('data-g108a-copy')) {
      var st = $('[data-status]');
      if ($('[data-g108a-err]').textContent) { st.textContent = 'Corrigez les champs avant de copier'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'Calculateur de kupat gemel lehashkaah (fonds de prévoyance d\'investissement)\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'La copie n\'a pas fonctionné dans ce navigateur'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'Résumé copié'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
