(function () {
  var root = document.querySelector('[data-g73="g83-161"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var CAP = 13750;
  var num = function (k) { var v = parseFloat($('[data-g73-' + k + ']').value); return isFinite(v) && v >= 0 ? v : 0; };
  var nis = function (v) { return Math.round(v).toLocaleString('ru-RU') + ' ₪'; };
  var run = function () {
    var salary = num('salary'), years = num('years'), sum = num('sum');
    if (!salary || !years || !sum) { doc.textContent = ''; status('Укажите зарплату, годы работы и сумму пособия.'); return; }
    var perYear = Math.min(salary * 1.5, CAP);
    var exempt = Math.min(sum, perYear * years);
    doc.textContent = [
      'Оценка освобождения выходного пособия от налога (на 2026 год)',
      'Потолок за год работы: ' + nis(perYear),
      'Расчётное освобождение: ' + nis(exempt),
      'Часть, которая может облагаться налогом: ' + nis(sum - exempt),
      '',
      'Это только оценка, а не налоговая консультация. Решение принимается по тофесу 161 и у налогового инспектора.'
    ].join('\n');
    status('Рассчитано.');
  };
  $('[data-g83-calc]').addEventListener('click', run);
  $('[data-g83-copy]').addEventListener('click', function () {
    if (!doc.textContent) run();
    if (!doc.textContent) return;
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
  });
})();
