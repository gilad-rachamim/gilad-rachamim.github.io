(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ty-list');
  if (!box) return;
  var KEY = 'kelim-tiyulim-tziyud-fr', TOOL = 'tiyulim_tziyud';
  var TYPES = [['yom', 'Excursion d’une journée'], ['laila', 'Nuit en pleine nature'], ['tzimer', 'Gîte ou hôtel'], ['chul', 'Étranger'], ['yeladim', 'Avec des enfants']];
  var LISTS = {
    base: [['Toujours', [
      ['mayim', 'De l’eau, au moins 3 litres par personne', 'plus en été'], ['kova', 'Chapeau et crème solaire'], ['naalayim', 'Chaussures confortables et fermées'],
      ['telefon', 'Téléphone chargé et batterie externe'], ['mapa', 'Carte ou itinéraire enregistré sur le téléphone', 'il n’y a pas toujours de réseau'], ['ezra', 'Petite trousse de premiers secours'],
      ['trufot', 'Médicaments habituels', 'même pour un seul jour'], ['ochel', 'Nourriture et en-cas'], ['sakit', 'Sac à déchets', 'on laisse les lieux propres'],
      ['tfila', 'Prière du voyageur', 'dans la poche ou sur le téléphone']]]],
    yom: [['Excursion d’une journée', [
      ['tik', 'Petit sac à dos'], ['magvonim', 'Lingettes et mouchoirs'], ['bgadim', 'Tee-shirt de rechange'], ['mishkafei', 'Lunettes de soleil'],
      ['dmei', 'Petite monnaie pour le parking ou l’entrée'], ['mayim2', 'Maillot de bain et serviette', 's’il y a de l’eau sur le parcours']]]],
    laila: [['Nuit en pleine nature', [
      ['ohel', 'Tente et piquets'], ['sakshina', 'Sac de couchage et matelas'], ['panas', 'Lampe frontale et piles'], ['chamim', 'Vêtements chauds pour le soir', 'même en été, la nuit est froide'],
      ['gaz', 'Réchaud, gaz et briquet'], ['sir', 'Casserole, vaisselle et couverts'], ['kafe', 'Café, thé et sucre'], ['tzidanit', 'Glacière et glace'],
      ['kisot', 'Chaises pliantes'], ['chevel', 'Corde et pinces à linge'], ['niyar', 'Papier toilette et petite pelle']]]],
    tzimer: [['Gîte ou hôtel', [
      ['ishur', 'Confirmation de réservation et téléphone du lieu'], ['mitanim', 'Chargeurs de tous les appareils'], ['bgadim2', 'Des vêtements pour chaque jour et une tenue en plus'],
      ['pijama', 'Pyjama et maillot pour le jacuzzi'], ['hygiena', 'Brosse à dents et trousse de toilette'], ['ochel2', 'Courses pour le matin', 's’il n’y a pas de petit-déjeuner'],
      ['shabat', 'Pour Chabbat : bougies, vin, ’halot et plaque chauffante', 'vérifiez ce qu’il y a sur place']]]],
    chul: [['Étranger', [
      ['darkon', 'Passeport valide', 'vérifiez la validité des mois à l’avance'], ['kartis', 'Billets d’avion et confirmations d’hôtel, sur le téléphone et imprimés'], ['bituach', 'Assurance voyage'],
      ['matbea', 'Monnaie locale et carte de crédit'], ['mataem', 'Adaptateur de prise'], ['sim', 'Forfait internet ou carte SIM locale'],
      ['trufot2', 'Médicaments pour tous les jours et ordonnance en anglais'], ['kasher', 'Nourriture cachère pour les premiers jours', 'et repérez à l’avance où en trouver'],
      ['tzilum', 'Photo du passeport sur le téléphone et dans la messagerie']]]],
    yeladim: [['Avec des enfants', [
      ['bgadimy', 'Vêtements de rechange pour chaque enfant'], ['chatifimy', 'En-cas et boisson pour chaque enfant'], ['mischakim', 'Jeu ou livre pour la route'],
      ['agala', 'Poussette ou porte-bébé'], ['chitulim', 'Couches et lingettes'], ['shem', 'Papier avec le téléphone des parents dans la poche de l’enfant'],
      ['kova2', 'Un chapeau pour chaque enfant'], ['tikenot', 'Pansements et crème contre les piqûres']]]]
  };
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!st || !st.types) st = { demo: 1, title: 'Camping dans le Golan avec la famille Lévy', types: ['laila', 'yeladim'], on: { mayim: 1, kova: 1, telefon: 1, ohel: 1, sakshina: 1, panas: 1, bgadimy: 1 }, mine: [{ id: 'm1', name: 'Barbecue et charbon' }, { id: 'm2', name: 'Guitare' }] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ty-demo').hidden = true; } }
  function groups() {
    var g = [];
    ['base'].concat(TYPES.map(function (t) { return t[0]; }).filter(function (k) { return st.types.indexOf(k) > -1; })).forEach(function (k) {
      LISTS[k].forEach(function (x) { g.push([x[0], x[1].map(function (i) { return { id: i[0], name: i[1], note: i[2] || '' }; })]); });
    });
    if (st.mine.length) g.push(['Mes objets', st.mine.map(function (m) { return { id: m.id, name: m.name, note: '', mine: 1 }; })]);
    return g;
  }
  function li(i) {
    return '<li><label><input type="checkbox" data-id="' + i.id + '"' + (st.on[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + (i.note ? '<small>' + esc(i.note) + '</small>' : '') + '</span>' +
      (i.mine ? '<button class="x" type="button" data-del="' + i.id + '" aria-label="Supprimer">×</button>' : '<i></i>') + '</label></li>';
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
    $('ty-txt').textContent = n === it.length && n ? 'Tout est prêt ✓ Bonne route !' : n + ' sur ' + it.length + ' dans le sac';
    var title = st.title || 'Liste valise voyage', link = '\n\n' + location.origin + location.pathname;
    var miss = gs.map(function (g) { var m = g[1].filter(function (i) { return !st.on[i.id]; }); return m.length ? '*' + g[0] + '*\n' + m.map(function (i) { return '▫️ ' + i.name; }).join('\n') : ''; }).filter(Boolean).join('\n\n');
    var full = gs.map(function (g) { return '*' + g[0] + '*\n' + g[1].map(function (i) { return (st.on[i.id] ? '✅ ' : '▫️ ') + i.name; }).join('\n'); }).join('\n\n');
    $('ty-wa-miss').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(miss ? 'Ce qui manque encore (' + title + ') :\n\n' + miss + link : title + ' : tout est prêt ✓ Bonne route !' + link);
    $('ty-wa-all').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent('*' + title + '*\n\n' + full + '\n\nCochez sur le téléphone ce qui est prêt :' + link);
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
  $('ty-reset').addEventListener('click', function () { if (confirm('Tout décocher pour le prochain voyage ? Les objets ajoutés restent.')) { st.on = {}; save(); draw(); } });
  $('ty-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', types: ['yom'], on: {}, mine: [] }; save(); $('ty-title').value = ''; draw(); });
  ['ty-wa-miss', 'ty-wa-all'].forEach(function (id) { $(id).addEventListener('click', function () { used('wa'); }); });
  $('ty-title').value = st.title || '';
  draw();
})();
