(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ty-list');
  if (!box) return;
  var KEY = 'kelim-tiyulim-tziyud-es', TOOL = 'tiyulim_tziyud';
  var TYPES = [['yom', 'Excursión de un día'], ['laila', 'Noche al aire libre'], ['tzimer', 'Cabaña u hotel'], ['chul', 'Extranjero'], ['yeladim', 'Con niños']];
  var LISTS = {
    base: [['Siempre', [
      ['mayim', 'Agua, al menos 3 litros por persona', 'más en verano'], ['kova', 'Sombrero y protector solar'], ['naalayim', 'Zapatos cómodos y cerrados'],
      ['telefon', 'Teléfono cargado y batería externa'], ['mapa', 'Mapa o ruta guardada en el teléfono', 'no siempre hay señal'], ['ezra', 'Botiquín pequeño de primeros auxilios'],
      ['trufot', 'Medicamentos habituales', 'incluso para un solo día'], ['ochel', 'Comida y refrigerios'], ['sakit', 'Bolsa para la basura', 'se deja el lugar limpio'],
      ['tfila', 'Tefilat HaDérej (rezo del viajero)', 'en el bolsillo o en el teléfono']]]],
    yom: [['Excursión de un día', [
      ['tik', 'Mochila pequeña'], ['magvonim', 'Toallitas y pañuelos'], ['bgadim', 'Camiseta de repuesto'], ['mishkafei', 'Gafas de sol'],
      ['dmei', 'Monedas para el estacionamiento o la entrada'], ['mayim2', 'Traje de baño y toalla', 'si hay agua en el recorrido']]]],
    laila: [['Noche al aire libre', [
      ['ohel', 'Carpa y estacas'], ['sakshina', 'Bolsa de dormir y colchoneta'], ['panas', 'Linterna frontal y pilas'], ['chamim', 'Ropa abrigada para la noche', 'incluso en verano, la noche es fría'],
      ['gaz', 'Hornillo, gas y encendedor'], ['sir', 'Olla, vajilla y cubiertos'], ['kafe', 'Café, té y azúcar'], ['tzidanit', 'Hielera y hielo'],
      ['kisot', 'Sillas plegables'], ['chevel', 'Cuerda y pinzas de ropa'], ['niyar', 'Papel higiénico y pala pequeña']]]],
    tzimer: [['Cabaña u hotel', [
      ['ishur', 'Confirmación de la reserva y teléfono del lugar'], ['mitanim', 'Cargadores de todos los aparatos'], ['bgadim2', 'Ropa para cada día y una muda extra'],
      ['pijama', 'Pijama y traje de baño para el jacuzzi'], ['hygiena', 'Cepillo de dientes y neceser'], ['ochel2', 'Compras para la mañana', 'si no incluye desayuno'],
      ['shabat', 'Para Shabat: velas, vino, jalot y placa calefactora', 'verifique qué hay en el lugar']]]],
    chul: [['Extranjero', [
      ['darkon', 'Pasaporte vigente', 'revise la fecha de vencimiento con meses de anticipación'], ['kartis', 'Boletos de avión y confirmaciones de hotel, en el teléfono e impresos'], ['bituach', 'Seguro de viaje'],
      ['matbea', 'Moneda local y tarjeta de crédito'], ['mataem', 'Adaptador de enchufe'], ['sim', 'Plan de internet o tarjeta SIM local'],
      ['trufot2', 'Medicamentos para todos los días y receta en inglés'], ['kasher', 'Comida kósher para los primeros días', 'y averigüe de antemano dónde conseguirla'],
      ['tzilum', 'Foto del pasaporte en el teléfono y en el correo']]]],
    yeladim: [['Con niños', [
      ['bgadimy', 'Ropa de repuesto para cada niño'], ['chatifimy', 'Refrigerios y bebida para cada niño'], ['mischakim', 'Juego o libro para el camino'],
      ['agala', 'Coche o portabebés'], ['chitulim', 'Pañales y toallitas'], ['shem', 'Papel con el teléfono de los padres en el bolsillo del niño'],
      ['kova2', 'Un sombrero para cada niño'], ['tikenot', 'Curitas y crema para picaduras']]]]
  };
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!st || !st.types) st = { demo: 1, title: 'Campamento en el Golán con la familia Levy', types: ['laila', 'yeladim'], on: { mayim: 1, kova: 1, telefon: 1, ohel: 1, sakshina: 1, panas: 1, bgadimy: 1 }, mine: [{ id: 'm1', name: 'Parrilla y carbón' }, { id: 'm2', name: 'Guitarra' }] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ty-demo').hidden = true; } }
  function groups() {
    var g = [];
    ['base'].concat(TYPES.map(function (t) { return t[0]; }).filter(function (k) { return st.types.indexOf(k) > -1; })).forEach(function (k) {
      LISTS[k].forEach(function (x) { g.push([x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]); });
    });
    if (st.mine.length) g.push(['Mis cosas', st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="Eliminar">×</button>' : '<i></i>') + '</label></li>';
  }
  function draw() {
    $('ty-demo').hidden = !st.demo;
    [].forEach.call($('ty-types').children, function (b) { b.classList.toggle('on', st.types.indexOf(b.getAttribute('data-k')) > -1); });
    var gs = groups();
    box.innerHTML = gs.map(function (g) {
      var n = g[1].filter(function (i) { return st.on[i.id]; }).length;
      return '<div class="ty-grp"><h2>' + esc(g[0]) + ' <small>' + n + '/' + g[1].length + '</small></h2><ul class="ty-ck">' + g[1].map(li).join('') + '</ul></div>';
    }).join('');
    var it = gs.reduce(function (a, g) { return a.concat(g[1]); }, []), n = it.filter(function (i) { return st.on[i.id]; }).length;
    $('ty-bar').style.width = (it.length ? n / it.length * 100 : 0) + '%';
    $('ty-txt').textContent = n === it.length && n ? 'Todo listo ✓ ¡Buen viaje!' : n + ' de ' + it.length + ' en la mochila';
    var title = st.title || 'Lista de equipaje de viaje', link = '\n\n' + location.origin + location.pathname;
    var miss = gs.map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = gs.map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return (st.on[i.id] ? '✅ ' : '▫️ ') + i.name; }).join('\n'); }).join('\n\n');
    $('ty-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(miss ? 'Lo que todavía falta (' + title + '):\n\n' + miss + link : title + ': todo listo ✓ ¡Buen viaje!' + link);
    $('ty-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('*' + title + '*\n\n' + full + '\n\nMarque en el teléfono lo que ya está listo:' + link);
  }
  $('ty-types').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), i = st.types.indexOf(k);
    if (i > -1) st.types.splice(i, 1); else st.types.push(k);
    undemo(); save(); draw(); used('type');
  });
  $('ty-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); draw(); });
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    undemo(); save(); draw();
    if (!checked) { checked = 1; used('check'); }
  });
  var checked = 0;
  box.addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    e.preventDefault();
    var id = d.getAttribute('data-del');
    st.mine = st.mine.filter(function (m) { return m.id !== id; }); delete st.on[id]; save(); draw();
  });
  $('ty-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('ty-new').value.trim(); if (!v) return;
    st.mine.push({ id: 'm' + Date.now(), name: v }); $('ty-new').value = ''; undemo(); save(); draw(); used('add');
  });
  $('ty-reset').addEventListener('click', function () { if (confirm('¿Desmarcar todo para el próximo viaje? Los artículos agregados se conservan.')) { st.on = {}; save(); draw(); } });
  $('ty-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', types: ['yom'], on: {}, mine: [] }; save(); $('ty-title').value = ''; draw(); });
  ['ty-wa-miss', 'ty-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { used('wa'); }); });
  $('ty-title').value = st.title || '';
  draw();
})();
