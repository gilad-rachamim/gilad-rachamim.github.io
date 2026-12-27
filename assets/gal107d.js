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
    status('מוכנים ' + done.length + ' מתוך ' + boxes.length + ' פריטים.');
  }
  boxes.forEach(function (c) { c.addEventListener('change', upd); });
  upd();
  $('[data-print]').addEventListener('click', function () { window.print(); });
  $('[data-reset]').addEventListener('click', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  $('[data-copy]').addEventListener('click', function () {
    var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
    if (!left.length) { status('הכול מוכן, אין מה להעתיק.'); return; }
    var fail = function () { status('ההעתקה נחסמה בדפדפן.'); };
    if (!navigator.clipboard) { fail(); return; }
    navigator.clipboard.writeText('עוד חסר:\n' + left.join('\n')).then(function () { status('הועתק.'); }, fail);
  });
  var len = $('[data-len]'), num = $('[data-num]');
  function calc() {
    var l = parseFloat(len.value), n = parseInt(num.value, 10), out = $('[data-res]');
    if (!(l >= 5 && l <= 45 && n >= 1 && n <= 20)) { out.textContent = 'הזינו אורך בין 5 ל־45 ס״מ ומספר דגים בין 1 ל־20.'; return; }
    var one = Math.max(50, 4 * l * 2 * l * 3 * l / 1000), v = Math.ceil(one * n);
    out.textContent = (n === 1 ? 'לדג אחד' : 'ל־' + n + ' דגים') + ' באורך ' + l + ' ס״מ: לפחות ' + v + ' ליטר, והחלפה שבועית של ' + Math.round(v * 0.1) + ' עד ' + Math.round(v * 0.25) + ' ליטר.';
  }
  if (len) { len.addEventListener('input', calc); num.addEventListener('input', calc); calc(); }
})();
