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
    msg.textContent = 'Affichage de ' + part.length + ' sur ' + m.length + ' idées correspondantes.';
  }

  who.addEventListener('change', function () { from = 0; show(); });
  bud.addEventListener('change', function () { from = 0; show(); });
  q('[data-g101g-more]').addEventListener('click', function () { from += SHOW; show(); });
  q('[data-g101g-copy]').addEventListener('click', function () {
    var text = [].map.call(list.children, function (li) { return '- ' + li.textContent; }).join('\n');
    if (!navigator.clipboard) { msg.textContent = 'La copie n\'est pas prise en charge par ce navigateur.'; return; }
    navigator.clipboard.writeText(text).then(
      function () { msg.textContent = 'Les idées ont été copiées.'; },
      function () { msg.textContent = 'Échec de la copie. Sélectionnez le texte et copiez-le manuellement.'; });
  });
  // הדפדפן עשוי לשחזר בחירה קודמת
  if (who.selectedIndex || bud.selectedIndex) show();
})();
