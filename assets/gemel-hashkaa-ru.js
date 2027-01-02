(function () {
  'use strict';
  var root = document.querySelector('[data-g108a]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var CAP = 83641, AGE_FREE = 60, MAX_FEE = 1.05, MAX_DEPFEE = 4;
  var way = 'lump';
  var shek = function (n) { return '\u200E' + Math.round(n).toLocaleString('ru-RU') + ' ₪'; };

  /* [מפתח, שם, מינימום, מקסימום] */
  var FIELDS = [
    ['month', 'Ежемесячный взнос', 0, 10000000], ['once', 'Разовый взнос', 0, 100000000], ['bal', 'Имеющиеся накопления', 0, 100000000],
    ['years', 'Число лет', 1, 60], ['ret', 'Годовая доходность', -20, 30], ['fee', 'Комиссия с накоплений', 0, 5],
    ['dfee', 'Комиссия со взноса', 0, 20], ['inf', 'Годовая инфляция', 0, 30], ['age', 'Возраст сегодня', 0, 120], ['coef', 'Коэффициент выплаты', 100, 400]
  ];

  function read() {
    var v = {}, bad = [];
    FIELDS.forEach(function (f) {
      var el = $('[data-g108a-' + f[0] + ']');
      var s = String(el.value).replace(/[,\s₪%]/g, '');
      var n = s === '' ? NaN : Number(s);
      var ok = isFinite(n) && n >= f[2] && n <= f[3];
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(f[1] + (s === '' ? ' (пусто)' : ' (от ' + f[2] + ' до ' + f[3].toLocaleString('ru-RU') + ')'));
      v[f[0]] = n;
    });
    var c = $('[data-g108a-cost]');
    var cs = String(c.value).replace(/[,\s₪]/g, '');
    v.cost = cs === '' ? v.bal : Number(cs);
    var okc = isFinite(v.cost) && v.cost >= 0;
    c.setAttribute('aria-invalid', String(!okc));
    if (!okc) bad.push('Сколько из накопленного вы внесли (положительное число или пусто)');
    if (!bad.length && v.month + v.once + v.bal === 0) bad.push('Введите хотя бы одну сумму: ежемесячный взнос, разовый взнос или накопления');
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
      $('[data-g108a-err]').textContent = 'Проверьте поля: ' + r.bad.join(' · ');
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
    var rows = [['Сумма ваших взносов', put], ['Стоимость в кассе в конце срока (до налога)', bal]];
    if (way === 'lump') {
      out.textContent = shek(net);
      $('[data-g108a-sub]').textContent = 'Одной суммой, в возрасте ' + Math.round(endAge) + ', после налога';
      rows.push(['Реальная прибыль для налога', Math.max(bal - basis, 0)], ['Налог на прирост капитала 25%', tax], ['Вам остаётся после налога', net]);
    } else {
      out.textContent = shek(pension) + ' в месяц';
      $('[data-g108a-sub]').textContent = 'Освобождённая от налога выплата с возраста ' + Math.round(Math.max(endAge, AGE_FREE)) + ' (оценка)';
      if (wait > 0) rows.push(['Стоимость в 60 лет без новых взносов', pot]);
      rows.push(['Ориентировочная ежемесячная выплата', pension], ['Сэкономленный налог по сравнению со снятием одной суммой сегодня', tax]);
    }
    var tbody = $('[data-g108a-rows]');
    tbody.textContent = '';
    rows.forEach(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = shek(x[1]);
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
    });

    var yearly = v.month * 12, first = yearly + v.once, warn = [];
    if (first > CAP) warn.push('Взносы за первый год (' + shek(first) + ') превышают годовой лимит, ' + shek(CAP) + '. Излишек внести нельзя: разделите на два года или уменьшите.');
    if (yearly > CAP) warn.push('Даже один только ежемесячный взнос (' + shek(yearly) + ' в год) выше лимита, поэтому результат больше того, что возможно на деле.');
    if (v.fee > MAX_FEE) warn.push('Комиссия с накоплений выше допустимого максимума 1,05%.');
    if (v.dfee > MAX_DEPFEE) warn.push('Комиссия со взноса выше допустимого максимума 4%.');
    $('[data-g108a-cap]').textContent = warn.join(' ');

    var note;
    if (way === 'lump') note = endAge >= AGE_FREE ? 'Вам уже будет больше 60: проверьте вкладку выплаты, там нет налога.' : 'Снять можно в любом возрасте. Если подождать до 60 лет и получать выплатой, налога не будет.';
    else note = (wait > 0 ? 'К концу срока ваш возраст составит ' + Math.round(endAge) + ', поэтому мы учли ожидание до 60 лет, в годах: ' + Math.round(wait) + '. ' : '') + 'Выплата = стоимость, делённая на коэффициент (' + v.coef + '). Фактический коэффициент устанавливает касса, которая платит выплату.';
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
      if ($('[data-g108a-err]').textContent) { st.textContent = 'Исправьте поля перед копированием'; return; }
      var rows = all('[data-g108a-rows] tr').map(function (tr) { return tr.cells[0].textContent + ': ' + tr.cells[1].textContent; });
      var text = 'Калькулятор купат гемель ле ашкаа\n' + $('[data-g108a-total]').textContent + ' – ' + $('[data-g108a-sub]').textContent + '\n' + rows.join('\n') + '\nhttps://hakelim.com/kesef/kupat-gemel-lehashkaa/';
      var fail = function () { st.textContent = 'Копирование в этом браузере не удалось'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { st.textContent = 'Сводка скопирована'; }, fail);
      else fail();
    }
    if (b.hasAttribute('data-g108a-print')) window.print();
  });
  run();
})();
