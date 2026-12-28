// רשימת ציוד דת לשטח: סימונים ופריטים אישיים נשמרים בטלפון (localStorage), שיתוף בווטסאפ.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('tz-list');
  if (!box) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    he: { mine: 'Meus artigos', of: ' de ', del: 'Excluir', miss: 'O que ainda me falta (', reset: 'Desmarcar todas as caixas? Os artigos que você adicionou serão mantidos.' },
    en: { mine: 'My own items', of: ' of ', del: 'Delete', miss: 'Still missing (', reset: 'Clear all the ticks? The items you added will stay.' },
    es: { mine: 'Meus pontos', of: ' de ', del: 'Excluir', miss: 'O que me resta (', reset: 'Apagar todas as marcas? Os pontos que você adicionou serão mantidos.' },
    ru: { mine: 'Мои пункты', of: ' из ', del: 'Удалить', miss: 'Что ещё осталось (', reset: 'Снять все отметки? Добавленные вами пункты останутся.' }
  };
  var T = TX[LG] || TX.he;
  // דף אחר יכול לתת רשימה משלו: <script type="application/json" id="tz-data">, ו-data-key / data-title / data-tool על #tz-list
  var KEY = box.getAttribute('data-key') || 'kodesh-tziyud-es', TITLE = box.getAttribute('data-title') || 'Lista de equipamento religioso para o campo', TOOL = box.getAttribute('data-tool') || 'tziyud';
  var UNIT = box.getAttribute('data-unit') || 'empacados', DONE = box.getAttribute('data-done') || 'Tudo embalado ✓ Boa viagem e que volte em paz';
  var GROUPS = [
    ['Reza', [
      ['tfilin', 'Tefilin', 'Em uma bolsa impermeável'], ['tzitzit', 'Tzitzit (talit katan) + um reserva'], ['talit', 'Talit'],
      ['kipa', 'Kipá + kipá reserva', 'E também um boné que cubra a cabeça'], ['sidur', 'Sidur de bolso'], ['tehilim', 'Tehilim de bolso'],
      ['tfiladerech', 'Folha com a oração do viajante', 'Imprime com a ferramenta «Ficha do soldado»']]],
    ['Shabat no campo', [
      ['nerot', 'Velas de Shabat + fósforos', 'Velas em copo de vidro, resistentes ao vento'], ['yayin', 'Suco de uva ou vinho para o kidush'], ['kos', 'Cálice de kidush'],
      ['lechem', 'Dois chalot ou pães (léchem mishné)'], ['havdala', 'Vela de havdalá e especiarias'], ['shaon', 'Relógio de pulso clássico', 'Para saber a hora no Shabat sem celular'],
      ['ochel', 'Comida pronta para Shabat', 'Não precisa cozinhar durante o Shabat'], ['panas', 'Lâmpada acesa desde a véspera de Shabat ou barra luminosa']]],
    ['Kashrut', [
      ['manot', 'Rações de combate / comida com kashrut reconhecida'], ['kelim', 'Louça descartável', 'Pratos, copos e talheres'], ['netila', 'Jarra para lavar as mãos'],
      ['bracha', 'Birkat HaMazón de bolso']]],
    ['Estudo e fortalecimento', [
      ['sefer', 'Livrinho de estudo', 'Mishná, Chumash ou livro de halachá'], ['alon', 'Folhas de Shabat para distribuir'], ['tzedaka', 'Moedas para tsedacá']]]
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
    $('tz-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(TITLE + ':\n\n' + full + '\n\n' + (box.getAttribute('data-mark') || 'Marque no celular o que você já embalou:') + link);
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
