(function () {
  'use strict';
  var root = document.querySelector('[data-g101g-tool]');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var all = JSON.parse(q('script[data-g101g-json]').textContent);
  var who = q('[data-g101g="who"]'), bud = q('[data-g101g="bud"]');
  var list = q('[data-g101g-out] ul'), msg = q('[data-g101g-msg]');
  var SHOW = 6, from = 0;

  function match() {
    var g = who.value, b = +bud.value;
    return all.filter(function (x) { return x[1].indexOf(g) > -1 && (!b || x[2] === b); });
  }
  function show() {
    var m = match();
    if (from >= m.length) from = 0;
    var part = m.slice(from, from + SHOW);
    list.textContent = '';
    part.forEach(function (x) {
      var li = document.createElement('li');
      li.textContent = x[0];
      list.appendChild(li);
    });
    msg.textContent = 'Mostrando ' + part.length + ' de ' + m.length + ' ideias correspondentes.';
  }

  who.addEventListener('change', function () { from = 0; show(); });
  bud.addEventListener('change', function () { from = 0; show(); });
  q('[data-g101g-more]').addEventListener('click', function () { from += SHOW; show(); });
  q('[data-g101g-copy]').addEventListener('click', function () {
    var text = [].map.call(list.children, function (li) { return '- ' + li.textContent; }).join('\n');
    if (!navigator.clipboard) { msg.textContent = 'A cópia não é compatível com este navegador.'; return; }
    navigator.clipboard.writeText(text).then(
      function () { msg.textContent = 'As ideias foram copiadas.'; },
      function () { msg.textContent = 'Falha ao copiar. Selecione o texto e copie manualmente.'; });
  });
  // הדפדפן עשוי לשחזר בחירה קודמת
  if (who.selectedIndex || bud.selectedIndex) show();
})();
