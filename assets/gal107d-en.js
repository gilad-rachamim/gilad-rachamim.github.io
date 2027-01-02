/* גל 107ד: ארנב ננסי, דג זהב. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g107]');
  if (!box) return;
  var kind = box.getAttribute('data-g107'), KEY = 'g107-' + kind;
  function $(s) { return box.querySelector(s); }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  var boxes = Array.prototype.slice.call(box.querySelectorAll('input[type=checkbox]'));
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    boxes.forEach(function (c) { c.checked = saved.indexOf(c.value) > -1; });
  } catch (e) {}
  function upd() {
    var done = boxes.filter(function (c) { return c.checked; });
    try { localStorage.setItem(KEY, JSON.stringify(done.map(function (c) { return c.value; }))); } catch (e) {}
    status('Ready: ' + done.length + ' of ' + boxes.length + ' items.');
  }
  boxes.forEach(function (c) { c.addEventListener('change', upd); });
  upd();
  $('[data-print]').addEventListener('click', function () { window.print(); });
  $('[data-reset]').addEventListener('click', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  $('[data-copy]').addEventListener('click', function () {
    var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
    if (!left.length) { status('Everything is ready, there\'s nothing to copy.'); return; }
    var fail = function () { status('The browser blocked copying.'); };
    if (!navigator.clipboard) { fail(); return; }
    navigator.clipboard.writeText('Still missing:\n' + left.join('\n')).then(function () { status('Copied.'); }, fail);
  });
  var len = $('[data-len]'), num = $('[data-num]');
  function calc() {
    var l = parseFloat(len.value), n = parseInt(num.value, 10), out = $('[data-res]');
    if (!(l >= 5 && l <= 45 && n >= 1 && n <= 20)) { out.textContent = 'Enter a length between 5 and 45 cm and a number of fish between 1 and 20.'; return; }
    var one = Math.max(50, 4 * l * 2 * l * 3 * l / 1000), v = Math.ceil(one * n);
    out.textContent = (n === 1 ? 'For one fish' : 'le-' + n + ' fish') + ' of ' + l + ' cm: at least ' + v + ' liters, with a weekly water change of ' + Math.round(v * 0.1) + ' to ' + Math.round(v * 0.25) + ' liters.';
  }
  if (len) { len.addEventListener('input', calc); num.addEventListener('input', calc); calc(); }
})();
