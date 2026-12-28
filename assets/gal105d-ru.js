/* גל 105ד: תיק לידה, קפיצת גדילה, גמילה מחיתולים. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g105]');
  if (!box) return;
  var kind = box.getAttribute('data-g105');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Копировать нечего.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Скопировано.'); }, function () { status('Копирование заблокировано. Выделите текст и скопируйте вручную.'); });
  }
  on('[data-print]', function () { window.print(); });
  var boxes = all('input[type=checkbox]');

  if (kind === 'tik') {
    var KEY = 'g105-tik';
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      boxes.forEach(function (c) { c.checked = saved.indexOf(c.value) > -1; });
    } catch (e) {}
    var upd = function () {
      var done = boxes.filter(function (c) { return c.checked; });
      try { localStorage.setItem(KEY, JSON.stringify(done.map(function (c) { return c.value; }))); } catch (e) {}
      status('Собрано: ' + done.length + ' из ' + boxes.length + ' вещей.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      copy(left.length ? 'В сумке в роддом ещё не хватает:\n' + left.join('\n') : '');
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'kfitza') {
    var doc = $('[data-doc]');
    on('[data-calc]', function () {
      var v = $('[data-birth]').value;
      var b = v ? new Date(v + 'T00:00:00') : null;
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (!b || isNaN(b.getTime()) || b > now) { doc.textContent = ''; status('Выберите уже прошедшую дату рождения.'); return; }
      function addDays(n) { var d = new Date(b); d.setDate(d.getDate() + n); return d; }
      function addMonths(n) { var d = new Date(b); d.setMonth(d.getMonth() + n); if (d.getDate() !== b.getDate()) d.setDate(0); return d; }
      var items = [['10 дней', addDays(10)], ['3 недели', addDays(21)], ['6 недель', addDays(42)], ['3 месяца', addMonths(3)], ['6 месяцев', addMonths(6)]];
      var next = null;
      var lines = items.map(function (it) {
        var diff = Math.round((it[1] - now) / 86400000);
        if (diff >= 0 && !next) next = it;
        var when = diff === 0 ? 'Сегодня' : diff > 0 ? 'Через ' + diff + ' дн.' : 'Уже прошло';
        return 'Примерно ' + it[0] + ': ' + it[1].toLocaleDateString('ru-RU') + ' (' + when + ')';
      });
      doc.textContent = 'Типичные сроки скачков роста (приблизительно):\n' + lines.join('\n');
      status(next ? 'Ближайший типичный срок: примерно ' + next[0] + ', ' + next[1].toLocaleDateString('ru-RU') + '.' : 'Все сроки из списка прошли. Скачки роста возможны на любом этапе.');
    });
    on('[data-copy]', function () { copy(doc.textContent); });
  }

  if (kind === 'gmila') {
    on('[data-check]', function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      var head = 'Отмечено: ' + n + ' из ' + boxes.length + ' признаков. ';
      status(head + (n > boxes.length / 2
        ? 'Большинство признаков есть. Можно подумать о начале, в темпе ребёнка.'
        : 'Пока не большинство признаков. Можно подождать несколько недель и проверить снова.') + ' Это наблюдение, а не диагноз.');
    });
  }
})();
