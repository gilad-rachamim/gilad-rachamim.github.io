// רשימת ציוד דת לשטח: סימונים ופריטים אישיים נשמרים בטלפון (localStorage), שיתוף בווטסאפ.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('tz-list');
  if (!box) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    he: { mine: 'Mis artículos', of: ' de ', del: 'Eliminar', miss: 'Lo que todavía me falta (', reset: '¿Desmarcar todas las casillas? Los artículos que agregó se mantendrán.' },
    en: { mine: 'My own items', of: ' of ', del: 'Delete', miss: 'Still missing (', reset: 'Clear all the ticks? The items you added will stay.' },
    es: { mine: 'Mis puntos', of: ' de ', del: 'Eliminar', miss: 'Lo que me queda (', reset: '¿Borrar todas las marcas? Los puntos que agregó se mantendrán.' },
    ru: { mine: 'Мои пункты', of: ' из ', del: 'Удалить', miss: 'Что ещё осталось (', reset: 'Снять все отметки? Добавленные вами пункты останутся.' }
  };
  var T = TX[LG] || TX.he;
  // דף אחר יכול לתת רשימה משלו: <script type="application/json" id="tz-data">, ו-data-key / data-title / data-tool על #tz-list
  var KEY = box.getAttribute('data-key') || 'kodesh-tziyud-es', TITLE = box.getAttribute('data-title') || 'Lista de equipo religioso para el campo', TOOL = box.getAttribute('data-tool') || 'tziyud';
  var UNIT = box.getAttribute('data-unit') || 'empacados', DONE = box.getAttribute('data-done') || 'Todo está empacado ✓ Buen viaje y que regrese en paz';
  var GROUPS = [
    ['Rezo', [
      ['tfilin', 'Tefilín', 'En una bolsa impermeable'], ['tzitzit', 'Tzitzit (talit katán) + uno de repuesto'], ['talit', 'Talit'],
      ['kipa', 'Kipá + kipá de repuesto', 'Y también una gorra que cubra la cabeza'], ['sidur', 'Sidur de bolsillo'], ['tehilim', 'Tehilim de bolsillo'],
      ['tfiladerech', 'Hoja con la plegaria del viajero', 'Se imprime con la herramienta «Ficha del soldado»']]],
    ['Shabat en el campo', [
      ['nerot', 'Velas de Shabat + fósforos', 'Velas en vaso de vidrio, resistentes al viento'], ['yayin', 'Jugo de uva o vino para el kidush'], ['kos', 'Copa de kidush'],
      ['lechem', 'Dos jalot o panecillos (léjem mishné)'], ['havdala', 'Vela de havdalá y especias'], ['shaon', 'Reloj de pulsera clásico', 'Para saber la hora en Shabat sin celular'],
      ['ochel', 'Comida lista para Shabat', 'No hace falta cocinar durante Shabat'], ['panas', 'Lámpara encendida desde la víspera de Shabat o barra luminosa']]],
    ['Kashrut', [
      ['manot', 'Raciones de combate / comida con kashrut reconocida'], ['kelim', 'Vajilla desechable', 'Platos, vasos y cubiertos'], ['netila', 'Jarra para el lavado de manos'],
      ['bracha', 'Birkat HaMazón de bolsillo']]],
    ['Estudio y fortalecimiento', [
      ['sefer', 'Librito de estudio', 'Mishná, Jumash o libro de halajá'], ['alon', 'Hojas de Shabat para repartir'], ['tzedaka', 'Monedas para tzedaká']]]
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
    $('tz-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(TITLE + ':\n\n' + full + '\n\n' + (box.getAttribute('data-mark') || 'Marque en el celular lo que ya empacó:') + link);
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
