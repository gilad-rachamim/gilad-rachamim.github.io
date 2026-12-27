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
    if (!t) { status('אין מה להעתיק.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('הועתק.'); }, function () { status('ההעתקה נחסמה. סמנו את הטקסט והעתיקו ידנית.'); });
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
      status('נארזו ' + done.length + ' מתוך ' + boxes.length + ' פריטים.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      copy(left.length ? 'עוד חסר בתיק הלידה:\n' + left.join('\n') : '');
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'kfitza') {
    var doc = $('[data-doc]');
    on('[data-calc]', function () {
      var v = $('[data-birth]').value;
      var b = v ? new Date(v + 'T00:00:00') : null;
      var now = new Date(); now.setHours(0, 0, 0, 0);
      if (!b || isNaN(b.getTime()) || b > now) { doc.textContent = ''; status('בחרו תאריך לידה שכבר עבר.'); return; }
      function addDays(n) { var d = new Date(b); d.setDate(d.getDate() + n); return d; }
      function addMonths(n) { var d = new Date(b); d.setMonth(d.getMonth() + n); if (d.getDate() !== b.getDate()) d.setDate(0); return d; }
      var items = [['10 ימים', addDays(10)], ['3 שבועות', addDays(21)], ['6 שבועות', addDays(42)], ['3 חודשים', addMonths(3)], ['6 חודשים', addMonths(6)]];
      var next = null;
      var lines = items.map(function (it) {
        var diff = Math.round((it[1] - now) / 86400000);
        if (diff >= 0 && !next) next = it;
        var when = diff === 0 ? 'היום' : diff > 0 ? 'בעוד ' + diff + ' ימים' : 'כבר עבר';
        return 'בסביבות ' + it[0] + ': ' + it[1].toLocaleDateString('he-IL') + ' (' + when + ')';
      });
      doc.textContent = 'זמנים שכיחים לקפיצת גדילה (בקירוב):\n' + lines.join('\n');
      status(next ? 'הזמן השכיח הבא: בסביבות ' + next[0] + ', ' + next[1].toLocaleDateString('he-IL') + '.' : 'עברו כל הזמנים ברשימה. קפיצות יכולות להתרחש בכל שלב.');
    });
    on('[data-copy]', function () { copy(doc.textContent); });
  }

  if (kind === 'gmila') {
    on('[data-check]', function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      var head = 'סימנתם ' + n + ' מתוך ' + boxes.length + ' סימנים. ';
      status(head + (n > boxes.length / 2
        ? 'רוב הסימנים מופיעים. אפשר לשקול להתחיל, בקצב של הילד.'
        : 'עדיין לא רוב הסימנים. אפשר להמתין כמה שבועות ולבדוק שוב.') + ' זו תצפית ולא אבחון.');
    });
  }
})();
