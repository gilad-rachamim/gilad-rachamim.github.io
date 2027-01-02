(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('es-ES') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'Depósito mensual', 0, 10000000], ['once', 'Depósito único', 0, 100000000], ['bal', 'Saldo existente', 0, 100000000],
    ['years', 'Cantidad de años', 1, 60], ['ret', 'Rentabilidad anual', -20, 30], ['fee', 'Comisión de gestión sobre saldo', 0, 5],
    ['dfee', 'Comisión de gestión sobre depósitos', 0, 20], ['inf', 'Inflación anual', 0, 30], ['age', 'Edad actual', 0, 120], ['coef', 'Factor de conversión a renta', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (vacío)' : ' (entre ' + f[2] + ' Para ' + f[3].toLocaleString('es-ES') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('Cuánto del saldo depositó (un número positivo, o vacío)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('Ingrese al menos un monto: depósito mensual, depósito único o saldo existente');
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
      $('[data-g108a-err]').textContent = 'Revise los campos: ' + r.bad.join(' · ');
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
    var rows = [['Sus depósitos totales', put], ['Valor en el fondo al final del período (antes de impuestos)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'En un pago único, a los ' + Math.round(endAge) + ', después de impuestos';
      rows.push(['Ganancia real a efectos fiscales', Math.max(bal - basis, 0)], ['Impuesto del 25% sobre ganancias de capital', tax], ['Lo que le queda después de impuestos', net]);
    } else {
      out.textContent = shek(pension) + ' por mes';
      $('[data-g108a-sub]').textContent = 'Renta exenta de impuestos desde los ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (estimación)';
      if (wait > 0) rows.push(['Valor a los 60 años, sin nuevos depósitos', pot]);
      rows.push(['Renta mensual estimada', pension], ['Ahorro fiscal frente a un retiro en pago único hoy', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('Depósitos en el primer año (' + shek(first) + ') superan el tope anual, ' + shek(CAP) + '. No puede depositar el excedente: divídalo en dos años o redúzcalo.');
    if (yearly > CAP) warn.push('Incluso el depósito mensual solo (' + shek(yearly) + ' por año) es superior al tope, por lo que el resultado es mayor de lo que realmente es posible.');
    if (v.fee > MAX_FEE) warn.push('La comisión de gestión sobre el saldo es mayor que el máximo permitido, 1,05%.');
    if (v.dfee > MAX_DEPFEE) warn.push('La comisión de gestión sobre los depósitos es mayor que el máximo permitido, 4%.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'Ya tendrá más de 60 años: revise la pestaña de renta, donde no hay impuesto.' : 'Puede retirarlo a cualquier edad. Si espera hasta los 60 años y lo retira como renta, no habrá impuesto.';
    else note = (wait > 0 ? 'Al final del período tendrá ' + Math.round(endAge) + ', por lo que calculamos una espera de ' + Math.round(wait) + ' años hasta los 60. ' : '') + 'Renta = valor dividido por el factor de conversión (' + v.coef + '). El factor real lo fija el fondo que paga la renta.';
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
      if ($('[data-g108a-err]').textContent) { st.textContent = 'Corrija los campos antes de copiar'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'Calculadora de Kupat Gemel Lehashkaá (fondo de previsión para inversión)\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'No se pudo copiar en este navegador'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'Resumen copiado'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
