// רשימת ציוד דת לשטח: סימונים ופריטים אישיים נשמרים בטלפון (localStorage), שיתוף בווטסאפ.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('tz-list');
  if (!box) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    he: { mine: 'Mes articles', of: ' sur ', del: 'Supprimer', miss: 'Ce qui me manque encore (', reset: 'Décocher toutes les cases ? Les articles que vous avez ajoutés resteront.' },
    en: { mine: 'My own items', of: ' of ', del: 'Delete', miss: 'Still missing (', reset: 'Clear all the ticks? The items you added will stay.' },
    fr: { mine: 'Mes points', of: ' sur ', del: 'Supprimer', miss: 'Ce qui me reste (', reset: 'Effacer toutes les coches ? Les points que vous avez ajoutés resteront.' },
    ru: { mine: 'Мои пункты', of: ' из ', del: 'Удалить', miss: 'Что ещё осталось (', reset: 'Снять все отметки? Добавленные вами пункты останутся.' }
  };
  var T = TX[LG] || TX.he;
  // דף אחר יכול לתת רשימה משלו: <script type="application/json" id="tz-data">, ו-data-key / data-title / data-tool על #tz-list
  var KEY = box.getAttribute('data-key') || 'kodesh-tziyud', TITLE = box.getAttribute('data-title') || 'Liste d’équipement religieux pour le terrain', TOOL = box.getAttribute('data-tool') || 'tziyud';
  var UNIT = box.getAttribute('data-unit') || 'emballés', DONE = box.getAttribute('data-done') || 'Tout est emballé ✓ Bon départ et revenez en paix';
  var GROUPS = [
    ['Prière', [
      ['tfilin', 'Téfilines', 'Dans un sac étanche'], ['tzitzit', 'Tsitsit (talit katan) + un de rechange'], ['talit', 'Talit'],
      ['kipa', 'Kippa + kippa de rechange', 'Ainsi qu’une casquette qui couvre la tête'], ['sidur', 'Siddour de poche'], ['tehilim', 'Tehilim de poche'],
      ['tfiladerech', 'Feuille de la prière du voyage', 'Imprimable avec l’outil « Fiche du soldat »']]],
    ['Chabbat sur le terrain', [
      ['nerot', 'Bougies de Chabbat + allumettes', 'Veilleuses en verre, résistantes au vent'], ['yayin', 'Jus de raisin ou vin pour le Kiddouch'], ['kos', 'Verre de Kiddouch'],
      ['lechem', 'Deux ’halot ou petits pains (lé’hem michné)'], ['havdala', 'Bougie de Havdala et aromates'], ['shaon', 'Montre-bracelet classique', 'Pour connaître l’heure à Chabbat sans téléphone'],
      ['ochel', 'Nourriture prête pour Chabbat', 'Aucune cuisson nécessaire pendant Chabbat'], ['panas', 'Lampe allumée dès la veille de Chabbat ou bâton lumineux']]],
    ['Cacherout', [
      ['manot', 'Rations de combat / nourriture avec une cacherout reconnue'], ['kelim', 'Vaisselle jetable', 'Assiettes, verres et couverts'], ['netila', 'Verre pour les ablutions des mains'],
      ['bracha', 'Livret de Birkat Hamazone de poche']]],
    ['Étude et renforcement', [
      ['sefer', 'Petit livre d’étude', 'Michna, ’Houmach ou livre de halakha'], ['alon', 'Feuillets de Chabbat à distribuer'], ['tzedaka', 'Pièces pour la tsedaka']]]
  ];
  var custom = document.getElementById('tz-data');
  if (custom) try { GROUPS = JSON.parse(custom.textContent); } catch (e) {}
  var st = { on: {}, mine: [] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.on = sv.on || {}; st.mine = sv.mine || []; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function all() {
    var g = GROUPS.map(function (x) { return [x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]; });
    if (st.mine.length) g.push([T.mine, st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="' + T.del + '">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    box.innerHTML = all().map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="tz-g"><h2>' + g[0] + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="tz">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    meter();
  }
  function items() { return all().reduce(function (a, g) { return a.concat(g[1]); }, []); }
  function meter() {
    var it = items(), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('tz-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('tz-txt').textContent = n === it.length && n ? DONE : n + T.of + it.length + ' ' + UNIT;
    var link = '\n\n' + location.origin + location.pathname;
    var miss = all().map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = all().map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return '▫️ ' + i.name; }).join('\n'); }).join('\n\n');
    $('tz-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent((miss ? T.miss + TITLE + '):\n\n' + miss : DONE) + link);
    $('tz-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(TITLE + ':\n\n' + full + '\n\n' + (box.getAttribute('data-mark') || 'Cochez sur le téléphone ce qui est emballé :') + link);
  }
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    save(); draw();
    if (window.toolUsed && !used) { used = 1; window.toolUsed(TOOL, { how: 'check' }); }
  });
  var used = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('tz-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('tz-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('tz-new').value = ''; save(); draw();
  });
  $('tz-reset').addEventListener('click', function () { if (confirm(T.reset)) { st.on = {}; save(); draw(); } });
  ['tz-wa-miss', 'tz-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { if (window.toolUsed) window.toolUsed(TOOL, { how: id }); }); });
  draw();
})();
