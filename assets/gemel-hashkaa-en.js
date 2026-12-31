(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('en-US') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'Monthly deposit', 0, 10000000], ['once', 'One-time deposit', 0, 100000000], ['bal', 'Existing balance', 0, 100000000],
    ['years', 'Number of years', 1, 60], ['ret', 'Annual return', -20, 30], ['fee', 'Management fee on balance', 0, 5],
    ['dfee', 'Management fee on deposits', 0, 20], ['inf', 'Annual inflation', 0, 30], ['age', 'Current age', 0, 120], ['coef', 'Annuity conversion factor', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (empty)' : ' (between ' + f[2] + ' For ' + f[3].toLocaleString('en-US') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('How much of the balance you deposited (a positive number, or empty)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('Enter at least one amount: monthly deposit, one-time deposit or existing balance');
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
      $('[data-g108a-err]').textContent = 'Check the fields: ' + r.bad.join(' · ');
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
    var rows = [['Your total deposits', put], ['Value in the fund at the end of the period (before tax)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'As a lump sum, at age ' + Math.round(endAge) + ', after tax';
      rows.push(['Real gain for tax purposes', Math.max(bal - basis, 0)], ['25% capital gains tax', tax], ['What you keep after tax', net]);
    } else {
      out.textContent = shek(pension) + ' per month';
      $('[data-g108a-sub]').textContent = 'Tax-exempt annuity from age ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (estimate)';
      if (wait > 0) rows.push(['Value at age 60, with no further deposits', pot]);
      rows.push(['Estimated monthly annuity', pension], ['Tax saved compared with a lump-sum withdrawal today', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('Deposits in the first year (' + shek(first) + ') exceed the annual cap, ' + shek(CAP) + '. You can\'t deposit the excess: split it over two years or reduce it.');
    if (yearly > CAP) warn.push('Even the monthly deposit alone (' + shek(yearly) + ' per year) is higher than the cap, so the result is higher than what is actually possible.');
    if (v.fee > MAX_FEE) warn.push('The management fee on the balance is higher than the maximum allowed, 1.05%.');
    if (v.dfee > MAX_DEPFEE) warn.push('The management fee on deposits is higher than the maximum allowed, 4%.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'You\'ll already be over age 60: check the annuity tab, where there is no tax.' : 'You can withdraw at any age. If you wait until age 60 and withdraw it as an annuity, there will be no tax.';
    else note = (wait > 0 ? 'At the end of the period you\'ll be age ' + Math.round(endAge) + ', so we calculated a wait of ' + Math.round(wait) + ' years until age 60. ' : '') + 'Annuity = value divided by the conversion factor (' + v.coef + '). The actual factor is set by the fund that pays the annuity.';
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
      if ($('[data-g108a-err]').textContent) { st.textContent = 'Fix the fields before copying'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'Kupat gemel lehashkaah (investment provident fund) calculator\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'Copying didn\'t work in this browser'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'Summary copied'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
