(function () {
  var root = document.querySelector('[data-g73="tvia"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var nis = function (n) { return n.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₪'; };
  var fee = function () {
    var n = parseFloat($('[data-g73-sum]').value);
    var out = $('[data-fee]');
    if (!(n > 0)) { out.textContent = ''; return 0; }
    if (n > 39900) { out.textContent = 'Сумма выше предела (39900 ₪). Уменьшите сумму или обратитесь в мировой суд.'; return n; }
    out.textContent = 'Примерный судебный сбор: ' + nis(Math.max(50, n * 0.01));
    return n;
  };
  var make = function () {
    var n = fee(), d = $('[data-g73-date]').value;
    doc.textContent = [
      'Исковое заявление — малый иск (черновик)', '',
      'Истец: ' + val('name') + ', уд. личности № ' + val('tz'),
      'Адрес и телефон истца: ' + val('addr'),
      'Ответчик: ' + val('def'),
      'Адрес ответчика: ' + val('defaddr'),
      'Сумма иска: ' + (n > 0 ? nis(n) : '______________'), '',
      'Что произошло:',
      'Дата: ' + (d ? new Date(d + 'T12:00:00').toLocaleDateString('ru-RU') : '______________') + ':',
      val('story'), '',
      'Требование: обязать ответчика выплатить истцу сумму иска вместе с судебными расходами.',
      'Приложенные доказательства: ' + val('proof'), '',
      'Подтверждаю, что данные верны.', '',
      'Дата: ______________          Подпись: ______________'
    ].join('\n');
    status(n > 39900 ? 'Внимание: сумма превышает предел малого иска.' : 'Черновик готов. Прочитайте, исправьте и перенесите в форму подачи.');
  };
  $('[data-g73-sum]').addEventListener('input', fee);
  $('[data-g77-make]').addEventListener('click', make);
  $('[data-g77-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Скопировано.'); }, fail);
  });
  window.addEventListener('beforeprint', function () {
    if (!doc.textContent) return;
    document.body.appendChild(doc);
    document.body.classList.add('g74-printing');
  });
  window.addEventListener('afterprint', function () {
    home.appendChild(doc);
    document.body.classList.remove('g74-printing');
  });
})();
