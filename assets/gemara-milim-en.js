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
    var h = '<div class="gm-card"><h2>🗺️ Word map</h2><div class="gm-tabs"><button type="button" class="gm-tab" data-tr="" aria-pressed="' + !TR + '">Language of the Gemara</button><button type="button" class="gm-tab" data-tr="r" aria-pressed="' + !!TR + '">Language of the Rishonim</button></div><p>' + (TR ? 'Words that Rashi and Tosafot use again and again. Each word comes with a real sentence and source.' : '10 levels, 4 units in each. Each unit: 6 Aramaic words from the Gemara, with a real sentence and source.') + ' Finish a level and the next one opens.</p><div class="gm-map">';
    for (var l = 1; l <= maxL(); l++) { var d = done(l), un = unlocked(l), full = d >= nu(l); h += '<button type="button" class="gm-lv ' + (full ? 'done' : un ? 'cur' : 'lock') + '" data-l="' + l + '"' + (un ? '' : ' disabled aria-disabled="true"') + '><b>' + (un ? l : '🔒') + '</b>Level ' + l + '<small>' + (full ? '⭐⭐⭐ Completed' : un ? d + ' of ' + nu(l) : 'Locked') + '</small></button>'; }
    h += '</div></div><div class="gm-row">' + (TR ? '' : '<button class="gm-btn" id="gm-bld" type="button">🧩 Build an Aramaic sentence</button>') + '<button class="gm-btn g" id="gm-rev" type="button">🔁 Review my mistakes</button><button class="gm-btn l" id="gm-dic" type="button">📖 My dictionary</button></div><div class="gm-note" style="text-align:center">' + W.filter(function (w) { return S.srs['w:' + w.w] && S.srs['w:' + w.w].ok > 0; }).length + ' words learned out of ' + W.length + '</div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('.gm-lv'), function (b) { b.onclick = function () { levelView(+b.getAttribute('data-l')); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-tr]'), function (b) { b.onclick = function () { pickTrack(b.getAttribute('data-tr')); }; });
    GM.$('#gm-rev', main).onclick = review; GM.$('#gm-dic', main).onclick = dict;
    if (!TR) GM.$('#gm-bld', main).onclick = sentences;
  }
  function levelView(l) {
    var h = '<div class="gm-card"><h2>Level ' + l + '</h2><div class="gm-row">';
    for (var u = 0; u < nu(l); u++) h += '<button type="button" class="gm-btn' + (S.units[uk(l, u)] ? ' g' : '') + '" data-u="' + u + '">' + (S.units[uk(l, u)] ? '✅ ' : '') + 'Unit ' + (u + 1) + '</button>';
    h += '</div><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← To the map</button></div></div>'; main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { unit(l, +b.getAttribute('data-u')); }; });
    GM.$('#gm-bk', main).onclick = home;
  }
  function unit(l, u) {
    var list = lvWords(l).slice(u * 6, u * 6 + 6), pool = W.filter(function (w) { return w.level >= Math.max(1, l - 1) && w.level <= l + 1; }), qs = GM.G.words(list, pool.length > 12 ? pool : W, 6);
    var due = GM.due('w:').filter(function (k) { return list.every(function (w) { return w.w !== k; }); }).slice(0, 2).map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean);
    due.forEach(function (w) { qs.push(GM.G.word(w, pool, 'a2h')); });
    if (!TR) qs = qs.concat(GM.G.build(l <= 3 ? 1 : l <= 6 ? 2 : 3, 1));
    GM.ev('gemara_milim_unit', { level: l, unit: u }); run(qs, { l: l, u: u, mark: true, title: 'Word unit' });
  }
  function run(qs, o) {
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'milim', onDone: function (r, end) {
      if (!r.failed && o.mark) { S.units[uk(o.l, o.u)] = 1; GM.save(); GM.addXp(5, 'milim'); }
      if (o.mark && !r.failed) { var nx = GM.el('button', 'gm-btn g', 'One more unit! →'); nx.type = 'button'; nx.onclick = function () { var n2 = o.u + 1, nl = o.l; if (n2 > nu(o.l) - 1) { n2 = 0; nl++; } if (nl > maxL() || !unlocked(nl)) return home(); unit(nl, n2); }; end.appendChild(nx); }
      if (!r.failed && o.mark) GM.chEnd(end, 'milim', '/limudim/gemara/milim/', { l: o.l, u: o.u, tr: TR }, r.pc, TR ? 'Language of the Rishonim' : 'Aramaic word game');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var again = GM.el('button', 'gm-btn l', r.failed ? 'Try again' : 'Practice again'); again.type = 'button'; again.onclick = function () { o.build ? sentences() : o.mark ? unit(o.l, o.u) : review(); }; end.appendChild(again);
      var bk = GM.el('button', 'gm-btn l', 'To the map'); bk.type = 'button'; bk.onclick = home; end.appendChild(bk);
    } });
  }
  function review() {
    var keys = GM.due('w:'), ws = keys.map(function (k) { return W.filter(function (w) { return w.w === k; })[0]; }).filter(Boolean).slice(0, 8);
    if (!ws.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">No words to review right now. Every word you get wrong will come back here 👍</div>'); return; }
    run(GM.G.words(ws, W, ws.length), { mark: false });
  }
  function sentences() { GM.ev('gemara_milim_build', {}); run(GM.G.build(0, 6), { mark: false, build: true }); }
  function dict() {
    var learned = W.filter(function (w) { return S.srs['w:' + w.w] && S.srs['w:' + w.w].ok > 0; });
    main.innerHTML = '<div class="gm-card gm-dict"><h2>📖 My dictionary</h2><p>' + learned.length + ' words you answered correctly.</p><input id="gm-fq" placeholder="Search a word or meaning" aria-label="Search the dictionary"><ul id="gm-dl"></ul><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← To the map</button></div></div>';
    function draw() { var q = GM.$('#gm-fq', main).value.trim(); GM.$('#gm-dl', main).innerHTML = learned.filter(function (w) { return !q || w.w.indexOf(q) >= 0 || w.he.indexOf(q) >= 0; }).map(function (w) { return '<li><b lang="arc">' + GM.esc(w.w) + '</b> – ' + GM.esc(w.he) + ' <small>(<a href="' + GM.sefaria(w.src) + '" target="_blank" rel="noopener">' + GM.esc(w.sh) + '</a>)</small></li>'; }).join('') || '<li>No words yet. Start your first unit!</li>'; }
    GM.$('#gm-fq', main).oninput = draw; draw(); GM.$('#gm-bk', main).onclick = home;
  }
  ch = GM.chRead(); if (ch && ch.t === 'milim' && ch.tr) TR = 'r';
  Promise.all([GM.load(TR ? 'rishonim' : 'milim'), GM.loadX()]).then(function (a) { W = a[0]; ch = GM.chBanner(app, 'milim'); if (ch && ch.l && ch.u != null) { return unit(ch.l, ch.u); } if (/#build/.test(location.hash)) return sentences(); home(); });
})();
