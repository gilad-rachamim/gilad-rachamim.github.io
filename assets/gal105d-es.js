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
    if (!t) { status('No hay nada que copiar.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copiado.'); }, function () { status('Se bloqueó la copia. Seleccione el texto y cópielo manualmente.'); });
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
      status('Empacado ' + done.length + ' de ' + boxes.length + ' elementos.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      copy(left.length ? 'Todavía faltan en la maleta del hospital:\n' + left.join('\n') : '');
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'kfitza') {
    var doc = $('[data-doc]');
    on('[data-calc]', function () {
      var v = $('[data-birth]').value;
      var b = v ? new Date(v + 'T00:00:00') : null;
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (!b || isNaN(b.getTime()) || b > now) { doc.textContent = ''; status('Elija una fecha de nacimiento que ya haya pasado.'); return; }
      function addDays(n) { var d = new Date(b); d.setDate(d.getDate() + n); return d; }
      function addMonths(n) { var d = new Date(b); d.setMonth(d.getMonth() + n); if (d.getDate() !== b.getDate()) d.setDate(0); return d; }
      var items = [['10 días', addDays(10)], ['3 semanas', addDays(21)], ['6 semanas', addDays(42)], ['3 meses', addMonths(3)], ['6 meses', addMonths(6)]];
      var next = null;
      var lines = items.map(function (it) {
        var diff = Math.round((it[1] - now) / 86400000);
        if (diff >= 0 && !next) next = it;
        var when = diff === 0 ? 'Hoy' : diff > 0 ? 'En ' + diff + ' días' : 'Ya pasó';
        return 'Alrededor de ' + it[0] + ': ' + it[1].toLocaleDateString('es-ES') + ' (' + when + ')';
      });
      doc.textContent = 'Épocas comunes de crecimiento (aproximadas):\n' + lines.join('\n');
      status(next ? 'La próxima época común: alrededor de ' + next[0] + ', ' + next[1].toLocaleDateString('es-ES') + '.' : 'Ya pasaron todas las fechas de la lista. Los brotes de crecimiento pueden ocurrir en cualquier etapa.');
    });
    on('[data-copy]', function () { copy(doc.textContent); });
  }

  if (kind === 'gmila') {
    on('[data-check]', function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      var head = 'Marcó ' + n + ' de ' + boxes.length + ' señales. ';
      status(head + (n > boxes.length / 2
        ? 'Están presentes la mayoría de las señales. Puede considerar empezar, al ritmo del niño.'
        : 'Todavía no están la mayoría de las señales. Puede esperar unas semanas y volver a revisar.') + ' Esto es una observación, no un diagnóstico.');
    });
  }
})();
