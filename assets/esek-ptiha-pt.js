// E7 – צ'ק-ליסט פתיחת עסק קטן (כלים לעסק קטן). הסימונים נשמרים בטלפון (localStorage), בלי שרת.
(function () {
  'use strict';
  var KEY = 'esek-ptiha';
  var boxes = [].slice.call(document.querySelectorAll('.ck input[type=checkbox]'));
  if (!boxes.length) return;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  boxes.forEach(function (b) { if (saved[b.value]) b.checked = true; });
  var bar = document.getElementById('ck-bar'), txt = document.getElementById('ck-txt'), wa = document.getElementById('ck-wa');
  var first = true;

  function update() {
    var done = boxes.filter(function (b) { return b.checked; }).length, pct = Math.round(done * 100 / boxes.length);
    bar.style.width = pct + '%';
    txt.textContent = done + ' de ' + boxes.length + 'pronto' + (pct === 100 ? ' – desejando muito sucesso com o seu negócio!' : '');
    var o = {}; boxes.forEach(function (b) { if (b.checked) o[b.value] = 1; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.ck-g'), function (g) {
      var all = g.querySelectorAll('input[type=checkbox]'), on = g.querySelectorAll('input:checked');
      g.querySelector('.ck-count').textContent = on.length + '/' + all.length;
    });
    var left = boxes.filter(function (b) { return !b.checked; }).map(function (b) { return '☐ ' + b.parentNode.querySelector('b').textContent; });
    var msg = left.length ? 'O que ainda falta fazer para abrir o negócio:\n' + left.join('\n') : 'Concluí tudo da lista de abertura do negócio ✓';
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg + '\n\n' + location.origin + location.pathname);
    if (!first && window.toolUsed) window.toolUsed('esek_ptiha', { action: 'check', done: done });
    first = false;
  }
  boxes.forEach(function (b) { b.addEventListener('change', update); });
  wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('esek_ptiha', { action: 'wa_left' }); });
  document.getElementById('ck-reset').addEventListener('click', function () {
    if (!confirm('Limpar todas as marcações?')) return;
    boxes.forEach(function (b) { b.checked = false; }); update();
  });
  update();
})();
