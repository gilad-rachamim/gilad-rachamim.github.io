/* גל 51 קבוצה a: לוחות חודש. הלוח עצמו ב-HTML; כאן: הדפסה, פרטי יום, סימון היום והסתרת אירועים. */
(function () {
  'use strict';
  var root = document.querySelector('[data-g51="luach"]');
  if (!root) return;
  var out = root.querySelector('[data-g51-out]');
  var days = root.querySelectorAll('[data-g51-day]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  function distance(iso) {
    var p = iso.split('-');
    var n = Math.round((Date.UTC(+p[0], p[1] - 1, +p[2]) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    if (n === 0) return 'aujourd’hui';
    if (n === 1) return 'demain';
    if (n === -1) return 'hier';
    return n > 0 ? 'dans ' + n + ' jours' : 'il y a ' + (-n) + ' jours';
  }
  function show(btn) {
    for (var i = 0; i < days.length; i++) days[i].setAttribute('aria-pressed', days[i] === btn ? 'true' : 'false');
    if (out) out.textContent = btn.getAttribute('data-g51-info') + ' · ' + distance(btn.getAttribute('data-g51-day'));
  }
  Array.prototype.forEach.call(days, function (btn) {
    btn.addEventListener('click', function () { show(btn); });
    if (btn.getAttribute('data-g51-day') === today) {
      btn.parentNode.classList.add('g51-today');
      show(btn);
    }
  });
  var toggle = root.querySelector('[data-g51-ev]');
  if (toggle) toggle.addEventListener('change', function () { root.classList.toggle('g51-plain', !toggle.checked); });
  var print = root.querySelector('[data-g51-print]');
  if (print) print.addEventListener('click', function () { window.print(); });
})();
