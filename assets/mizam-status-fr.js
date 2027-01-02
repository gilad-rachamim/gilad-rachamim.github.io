/* מעצב סטטוסים לפרסום: עד שלושה שקפים 1080x1920, בלי שרת. */
(function () {
  'use strict';
  var M = window.Mizam, $ = function (id) { return document.getElementById(id); };
  var cv = $('st-canvas'); if (!cv) return;
  var g = cv.getContext('2d'), W = 1080, H = 1920;
  var b = M.load();
  var TPL = [
    { id: 'sale', n: 'Promo', pal: 'sun', icon: 'bolt', v: ['PROMO !', '1+1 sur les pâtisseries\nJusqu’à jeudi', 'Venez vite', 'Comment ça marche', 'Commandez par message\nRetrait le vendredi', 'Commander'] },
    { id: 'open', n: 'Ouverture', pal: 'blue', icon: 'house', v: ['C’EST OUVERT !', 'Nouveau dans le quartier\nVenez nous voir', 'On vous attend', 'Chez nous', 'Service personnalisé\nPrix juste', 'Écrivez-nous'] },
    { id: 'new', n: 'Nouveauté', pal: 'purple', icon: 'star', v: ['NOUVEAU !', 'Ce que vous attendiez\nest arrivé', 'Les détails', 'Pourquoi venir', 'Belle qualité\nQuantité limitée', 'Commander'] },
    { id: 'event', n: 'Événement', pal: 'pink', icon: 'spark', v: ['Invitation', 'Soirée portes ouvertes\nMardi à 20:00', 'Confirmez', 'Au programme', 'Buffet, musique\net bonne compagnie', 'À bientôt'] },
    { id: 'help', n: 'Appel à l’aide', pal: 'red', icon: 'heart', v: ['Besoin de vous', 'Une famille du quartier\ncherche des bénévoles', 'Qui peut ?', 'Comment aider', 'Une heure par semaine\nchange tout', 'Écrivez-nous'] },
    { id: 'rec', n: 'Avis clients', pal: 'teal', icon: 'chat', v: ['Avis clients', '« Arrivés à l’heure,\nexcellent travail »', 'Vous aussi ?', 'Chez nous', 'Devis gratuit\nGarantie complète', 'Prendre rendez-vous'] }
  ];
  var st = { pal: 'sun', icon: 'bolt', slides: 2, cur: 0, name: b.name || '', contact: b.contact || '' };

  function draw(i) {
    var p = M.pal(st.pal), u = W / 100;
    cv.width = W; cv.height = H;
    var stroke = p.ink === '#ffffff' ? p.b : '#ffffff';
    M.bg(g, W, H, p);
    g.save(); g.translate(W / 2, H * 0.36); g.globalAlpha = 0.11; g.fillStyle = p.acc;
    for (var k = 0; k < 16; k++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(H, -H * 0.06); g.lineTo(H, H * 0.06); g.fill(); }
    g.restore();
    var head = $('st-h' + (i + 1)), body = $('st-b' + (i + 1)), cta = $('st-c' + (i + 1));
    M.mark(g, st.icon, W / 2, H * 0.15, u * 11, p.acc);
    M.text(g, head.value, W / 2, H * 0.31, { size: u * 21, w: W * 0.9, lines: 2, h: H * 0.17, color: p.ink, stroke: stroke });
    var f = M.fit(g, body.value, { size: u * 9, w: W * 0.82, lines: 6, h: H * 0.3 });
    if (body.value) {
      g.fillStyle = '#ffffff'; M.roundRect(g, u * 5, H * 0.55 - f.height / 2 - u * 4, W - u * 10, f.height + u * 8, u * 5); g.fill();
      M.text(g, body.value, W / 2, H * 0.55, { size: f.size, w: W * 0.82, lines: 6, h: H * 0.3, color: '#14141c' });
    }
    if (cta.value) {
      var cf = M.fit(g, cta.value, { size: u * 8, w: W * 0.7, lines: 1 });
      g.font = '800 ' + cf.size + 'px ' + M.F;
      var w = g.measureText(cta.value).width + u * 14, h = cf.size * 2;
      g.fillStyle = p.acc; M.roundRect(g, (W - w) / 2, H * 0.75 - h / 2, w, h, h / 2); g.fill();
      M.text(g, cta.value, W / 2, H * 0.75, { size: cf.size, w: w, lines: 1, color: p.id === 'sun' || p.id === 'clean' ? '#ffffff' : '#14141c' });
    }
    M.text(g, st.name, W / 2, H * 0.83, { size: u * 6, w: W * 0.9, lines: 1, color: p.ink });
    M.text(g, st.contact, W / 2, H * 0.875, { size: u * 4.6, w: W * 0.9, lines: 2, color: p.ink, weight: 600 });
    if (st.slides > 1) for (var d = 0; d < st.slides; d++) {
      g.globalAlpha = d === i ? 1 : 0.35; g.fillStyle = p.ink;
      M.roundRect(g, W / 2 - (st.slides * u * 9) / 2 + (st.slides - 1 - d) * u * 9, H * 0.935, u * 7, u * 1.2, u * 0.6); g.fill();
    }
    g.globalAlpha = 1;
  }
  function show() {
    for (var i = 0; i < 3; i++) $('st-box' + (i + 1)).hidden = i !== st.cur;
    M.picker($('st-tabs'), [0, 1, 2].slice(0, st.slides).map(function (i) { return { id: i, label: 'Écran ' + (i + 1) }; }), st.cur, function (i) { st.cur = i; show(); });
    draw(st.cur);
  }
  function looks() {
    M.palettePicker($('st-pals'), st.pal, function (v) { st.pal = v; draw(st.cur); });
    M.iconPicker($('st-icons'), st.icon, function (v) { st.icon = v; draw(st.cur); });
  }
  function apply(id) {
    var t = TPL.filter(function (q) { return q.id === id; })[0];
    ['h1', 'b1', 'c1', 'h2', 'b2', 'c2'].forEach(function (k, i) { $('st-' + k).value = t.v[i]; });
    st.pal = t.pal; st.icon = t.icon; st.cur = 0; looks(); show();
  }
  M.picker($('st-tpl'), TPL.map(function (t) { return { id: t.id, label: t.n }; }), 'sale', function (id) { apply(id); M.event('template', { tpl: id }); });
  M.picker($('st-num'), [1, 2, 3].map(function (n) { return { id: n, label: n === 1 ? '1 écran' : n + ' écrans' }; }), st.slides, function (n) { st.slides = n; if (st.cur >= n) st.cur = 0; show(); });
  ['h', 'b', 'c'].forEach(function (k) { [1, 2, 3].forEach(function (n) { $('st-' + k + n).addEventListener('input', function () { draw(st.cur); }); }); });
  ['name', 'contact'].forEach(function (k) {
    var el = $('st-' + k); el.value = st[k];
    el.addEventListener('input', function () { st[k] = el.value; var o = {}; o[k] = el.value; M.save(o); draw(st.cur); });
  });
  M.logoInput($('st-logo'), $('st-logo-x'), function () { draw(st.cur); });

  function blobs() {
    var out = [];
    return [0, 1, 2].slice(0, st.slides).reduce(function (chain, i) {
      return chain.then(function () { draw(i); return new Promise(function (res) { cv.toBlob(function (bl) { out.push(bl); res(); }, 'image/png'); }); });
    }, Promise.resolve()).then(function () { draw(st.cur); return out; });
  }
  var ready = null;
  $('st-dl').addEventListener('click', function () {
    blobs().then(function (list) { list.forEach(function (bl, i) { setTimeout(function () { M.saveBlob(bl, 'status-' + (i + 1) + '.png'); }, i * 500); }); M.event('file_download', { file: 'status', n: list.length }); });
  });
  $('st-share').addEventListener('click', function () {
    blobs().then(function (list) {
      var files = list.map(function (bl, i) { return new File([bl], 'status-' + (i + 1) + '.png', { type: 'image/png' }); });
      if (navigator.canShare && navigator.canShare({ files: files })) { M.event('share_file', { file: 'status' }); return navigator.share({ files: files }).catch(function () {}); }
      list.forEach(function (bl, i) { M.saveBlob(bl, 'status-' + (i + 1) + '.png'); });
    });
  });
  ready = M.fontsReady().then(function () { $('st-h3').value = 'On vous attend'; $('st-b3').value = 'Partagez ce statut\navec qui ça intéresse'; $('st-c3').value = 'Écrivez-nous'; apply('sale'); });
})();
