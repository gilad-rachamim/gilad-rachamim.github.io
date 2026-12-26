/* מסע הגמרא – משחק המילים בארמית */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'); var main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var W = [], ch = null, chUsed = false, TR = '';
  try { if (/[?&]track=rishonim/.test(location.search) || /#rishonim/.test(location.hash)) TR = 'r'; } catch (e) {}
  function maxL() { return W.reduce(function (a, w) { return Math.max(a, w.level); }, 1); }
  function nu(l) { return Math.min(4, Math.ceil(lvWords(l).length / 6)); }
  function uk(l, u) { return TR + 'm' + l + 'u' + u; }
  function pickTrack(t) { TR = t; GM.load(t ? 'rishonim' : 'milim').then(function (d) { W = d; home(); }); }
  function lvWords(l) { return W.filter(function (w) { return w.level === l; }); }
  function done(l) { var n = 0; for (var u = 0; u < nu(l); u++) if (S.units[uk(l, u)]) n++; return n; }
  function unlocked(l) { return l === 1 || done(l - 1) >= nu(l - 1); }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ El mapa de las palabras</h2><div class="gm-tabs"><button type="button" class="gm-tab" data-tr="" aria-pressed="' + !TR + '">Lengua de la Guemará</button><button type="button" class="gm-tab" data-tr="r" aria-pressed="' + !!TR + '">Lengua de los Rishonim</button></div><p>' + (TR ? 'Las palabras que Rashi y Tosafot usan sin parar. Cada palabra con una frase real y su fuente.' : '10 niveles, 4 unidades por nivel. Cada unidad: 6 palabras arameas de la Guemará, con una frase real y la fuente.') + ' Complete un nivel y se abrirá el siguiente.</p><div class="gm-map">';
    for (var l = 1; l <= maxL(); l++) { var d = done(l), un = unlocked(l), full = d >= nu(l); h += '<button type="button" class="gm-lv ' + (full ? 'done' : un ? 'cur' : 'lock') + '" data-l="' + l + '"' + (un ? '' : ' disabled aria-disabled="true"') + '><b>' + (un ? l : '🔒') + '</b>Nivel ' + l + '<small>' + (full ? '⭐⭐⭐ Completado' : un ? d + ' de ' + nu(l) : 'Bloqueado') + '</small></button>'; }
    h += '</div></div><div class="gm-row">' + (TR ? '' : '<button class="gm-btn" id="gm-bld" type="button">🧩 Formar una frase en arameo</button>') + '<button class="gm-btn g" id="gm-rev" type="button">🔁 Repasar mis errores</button><button class="gm-btn l" id="gm-dic" type="button">📖 Mi glosario</button></div><div class="gm-note" style="text-align:center">' + W.filter(function (w) { return S.srs['w:' + w.w] && S.srs['w:' + w.w].ok > 0; }).length + ' palabras aprendidas de ' + W.length + '</div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('.gm-lv'), function (b) { b.onclick = function () { levelView(+b.getAttribute('data-l')); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-tr]'), function (b) { b.onclick = function () { pickTrack(b.getAttribute('data-tr')); }; });
    GM.$('#gm-rev', main).onclick = review; GM.$('#gm-dic', main).onclick = dict;
    if (!TR) GM.$('#gm-bld', main).onclick = sentences;
  }
  function levelView(l) {
    var h = '<div class="gm-card"><h2>Nivel ' + l + '</h2><div class="gm-row">';
    for (var u = 0; u < nu(l); u++) h += '<button type="button" class="gm-btn' + (S.units[uk(l, u)] ? ' g' : '') + '" data-u="' + u + '">' + (S.units[uk(l, u)] ? '✅ ' : '') + 'Unidad ' + (u + 1) + '</button>';
    h += '</div><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← Al mapa</button></div></div>'; main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { unit(l, +b.getAttribute('data-u')); }; });
    GM.$('#gm-bk', main).onclick = home;
  }
  function unit(l, u) {
    var list = lvWords(l).slice(u * 6, u * 6 + 6), pool = W.filter(function (w) { return w.level >= Math.max(1, l - 1) && w.level <= l + 1; }), qs = GM.G.words(list, pool.length > 12 ? pool : W, 6);
    var due = GM.due('w:').filter(function (k) { return list.every(function (w) { return w.w !== k; }); }).slice(0, 2).map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean);
    due.forEach(function (w) { qs.push(GM.G.word(w, pool, 'a2h')); });
    if (!TR) qs = qs.concat(GM.G.build(l <= 3 ? 1 : l <= 6 ? 2 : 3, 1));
    GM.ev('gemara_milim_unit', { level: l, unit: u }); run(qs, { l: l, u: u, mark: true, title: 'Unidad de palabras' });
  }
  function run(qs, o) {
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'milim', onDone: function (r, end) {
      if (!r.failed && o.mark) { S.units[uk(o.l, o.u)] = 1; GM.save(); GM.addXp(5, 'milim'); }
      if (o.mark && !r.failed) { var nx = GM.el('button', 'gm-btn g', '¡Otra unidad! →'); nx.type = 'button'; nx.onclick = function () { var n2 = o.u + 1, nl = o.l; if (n2 > nu(o.l) - 1) { n2 = 0; nl++; } if (nl > maxL() || !unlocked(nl)) return home(); unit(nl, n2); }; end.appendChild(nx); }
      if (!r.failed && o.mark) GM.chEnd(end, 'milim', '/limudim/gemara/milim/', { l: o.l, u: o.u, tr: TR }, r.pc, TR ? 'Lengua de los Rishonim' : 'Juego de vocabulario arameo');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var again = GM.el('button', 'gm-btn l', r.failed ? 'Intentar de nuevo' : 'Practicar más'); again.type = 'button'; again.onclick = function () { o.build ? sentences() : o.mark ? unit(o.l, o.u) : review(); }; end.appendChild(again);
      var bk = GM.el('button', 'gm-btn l', 'Al mapa'); bk.type = 'button'; bk.onclick = home; end.appendChild(bk);
    } });
  }
  function review() {
    var keys = GM.due('w:'), ws = keys.map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean).slice(0, 8);
    if (!ws.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">Por ahora no hay palabras para repasar. Cada palabra fallada volverá aquí 👍</div>'); return; }
    run(GM.G.words(ws, W, ws.length), { mark: false });
  }
  function sentences() { GM.ev('gemara_milim_build', {}); run(GM.G.build(0, 6), { mark: false, build: true }); }
  function dict() {
    var learned = W.filter(function (w) { return S.srs['w:' + w.w] && S.srs['w:' + w.w].ok > 0; });
    main.innerHTML = '<div class="gm-card gm-dict"><h2>📖 Mi glosario</h2><p>' + learned.length + ' palabras que ha respondido bien.</p><input id="gm-fq" placeholder="Buscar una palabra o un significado" aria-label="Buscar en el glosario"><ul id="gm-dl"></ul><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← Al mapa</button></div></div>';
    function draw() { var q = GM.$('#gm-fq', main).value.trim(); GM.$('#gm-dl', main).innerHTML = learned.filter(function (w) { return !q || w.w.indexOf(q) >= 0 || w.he.indexOf(q) >= 0; }).map(function (w) { return '<li><b lang="arc">' + GM.esc(w.w) + '</b> – ' + GM.esc(w.he) + ' <small>(<a href="' + GM.sefaria(w.src) + '" target="_blank" rel="noopener">' + GM.esc(w.sh) + '</a>)</small></li>'; }).join('') || '<li>Todavía no hay palabras. ¡Comience una primera unidad!</li>'; }
    GM.$('#gm-fq', main).oninput = draw; draw(); GM.$('#gm-bk', main).onclick = home;
  }
  ch = GM.chRead(); if (ch && ch.t === 'milim' && ch.tr) TR = 'r';
  Promise.all([GM.load(TR ? 'rishonim' : 'milim'), GM.loadX()]).then(function (a) { W = a[0]; ch = GM.chBanner(app, 'milim'); if (ch && ch.l && ch.u != null) { return unit(ch.l, ch.u); } if (/#build/.test(location.hash)) return sentences(); home(); });
})();
