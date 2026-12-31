(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('pt-BR') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'Depósito mensal', 0, 10000000], ['once', 'Depósito único', 0, 100000000], ['bal', 'Saldo existente', 0, 100000000],
    ['years', 'Número de anos', 1, 60], ['ret', 'Retorno anual', -20, 30], ['fee', 'Taxa de administração sobre o saldo', 0, 5],
    ['dfee', 'Taxa de gestão sobre depósitos', 0, 20], ['inf', 'Inflação anual', 0, 30], ['age', 'Idade atual', 0, 120], ['coef', 'Fator de conversão em renda', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (vazio)' : ' (entre ' + f[2] + ' Para ' + f[3].toLocaleString('pt-BR') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('Quanto do saldo você depositou (um número positivo, ou vazio)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('Informe pelo menos um valor: depósito mensal, depósito único ou saldo existente');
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
      $('[data-g108a-err]').textContent = 'Verifique os campos: ' + r.bad.join(' · ');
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
    var rows = [['Seus depósitos totais', put], ['Valor no fundo ao fim do período (antes do imposto)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'Em parcela única, aos ' + Math.round(endAge) + ' anos, após o imposto';
      rows.push(['Ganho real para fins de imposto', Math.max(bal - basis, 0)], ['Imposto sobre ganho de capital de 25%', tax], ['O que você fica após o imposto', net]);
    } else {
      out.textContent = shek(pension) + ' por mês';
      $('[data-g108a-sub]').textContent = 'Renda isenta de imposto a partir dos ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (estimativa)';
      if (wait > 0) rows.push(['Valor aos 60 anos, sem novos depósitos', pot]);
      rows.push(['Renda mensal estimada', pension], ['Imposto economizado em comparação com o saque em parcela única hoje', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('Depósitos no primeiro ano (' + shek(first) + ') excedem o teto anual, ' + shek(CAP) + '. Você não pode depositar o excedente: divida em dois anos ou reduza.');
    if (yearly > CAP) warn.push('Só o depósito mensal (' + shek(yearly) + ' por ano) já é maior que o teto, então o resultado é maior do que o que é realmente possível.');
    if (v.fee > MAX_FEE) warn.push('A taxa de administração sobre o saldo é maior que o máximo permitido, 1,05%.');
    if (v.dfee > MAX_DEPFEE) warn.push('A taxa de administração sobre os depósitos é maior que o máximo permitido, 4%.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'Você já terá mais de 60 anos: confira a aba de renda, onde não há imposto.' : 'Você pode sacar em qualquer idade. Se esperar até os 60 anos e sacar em forma de renda, não haverá imposto.';
    else note = (wait > 0 ? 'No fim do período você terá ' + Math.round(endAge) + ', então calculamos uma espera de ' + Math.round(wait) + ' anos até os 60 anos. ' : '') + 'Renda = valor dividido pelo fator de conversão (' + v.coef + '). O fator real é definido pelo fundo que paga a renda.';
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
      if ($('[data-g108a-err]').textContent) { st.textContent = 'Corrija os campos antes de copiar'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'Calculadora de Kupat Gemel Lehashkaah (fundo de previdência para investimento)\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'A cópia não funcionou neste navegador'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'Resumo copiado'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
