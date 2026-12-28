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
    status('Готово: ' + done.length + ' из ' + boxes.length + ' пунктов.');
  }
  boxes.forEach(function (c) { c.addEventListener('change', upd); });
  upd();
  $('[data-print]').addEventListener('click', function () { window.print(); });
  $('[data-reset]').addEventListener('click', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  $('[data-copy]').addEventListener('click', function () {
    var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
    if (!left.length) { status('Всё готово, копировать нечего.'); return; }
    var fail = function () { status('Браузер заблокировал копирование.'); };
    if (!navigator.clipboard) { fail(); return; }
    navigator.clipboard.writeText('Ещё не хватает:\n' + left.join('\n')).then(function () { status('Скопировано.'); }, fail);
  });
  var len = $('[data-len]'), num = $('[data-num]');
  function calc() {
    var l = parseFloat(len.value), n = parseInt(num.value, 10), out = $('[data-res]');
    if (!(l >= 5 && l <= 45 && n >= 1 && n <= 20)) { out.textContent = 'Введите длину от 5 до 45 см и количество рыб от 1 до 20.'; return; }
    var one = Math.max(50, 4 * l * 2 * l * 3 * l / 1000), v = Math.ceil(one * n);
    out.textContent = (n === 1 ? 'Для одной рыбы' : 'Для ' + n + ' рыб') + ' длиной ' + l + ' см: не менее ' + v + ' л, еженедельная подмена воды от ' + Math.round(v * 0.1) + ' до ' + Math.round(v * 0.25) + ' л.';
  }
  if (len) { len.addEventListener('input', calc); num.addEventListener('input', calc); calc(); }
})();
