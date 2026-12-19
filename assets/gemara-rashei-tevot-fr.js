/* מסע הגמרא – ראשי תיבות בגמרא, ברש"י ובתוספות: חיפוש + משחק */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var T = [], ch = null, chUsed = false, SIZE = 24, sent = '';
  function norm(s) { return s.replace(/["'״׳]/g, ''); }
  function pick(a, n, not) { var seen = {}; return GM.shuffle(a).filter(function (x) { if (x === not || seen[x]) return false; seen[x] = 1; return true; }).slice(0, n); }
  function mcq(q, c, w, x) { var o = GM.shuffle([c].concat(w)); x.t = 'mcq'; x.q = q; x.opts = o; x.a = o.indexOf(c); return x; }
  function question(t, type) {
    var x = { key: 'rt:' + t.t, why: t.t + ' = ' + t.full + ' (' + t.mean + ').', src: { sh: t.sh, ref: t.src } };
    if (type === 1) { x.big = t.full; return mcq('Comment écrit-on cela en abrégé ?', t.t, pick(T.map(function (z) { return z.t; }), 3, t.t), x); }
    if (type === 2) { x.ex = t.ex; x.exmark = t.t; return mcq('Que signifie «' + t.t + ' » dans ce passage ?', t.full, pick(T.map(function (z) { return z.full; }), 3, t.full), x); }
    x.w = t.t; return mcq('Que signifie cette abréviation ?', t.full, pick(T.map(function (z) { return z.full; }), 3, t.full), x);
  }
  function card(t) { return '<li><b>' + GM.esc(t.t) + '</b> – ' + GM.esc(t.full) + ' <small>(' + GM.esc(t.mean) + ')</small><br><small>' + GM.esc(t.ex) + ' · <a href="' + GM.sefaria(t.src) + '" target="_blank" rel="noopener">' + GM.esc(t.sh) + '</a></small></li>'; }
  function home() {
    var n = Math.ceil(T.length / SIZE);
    var h = '<div class="gm-card gm-dict"><h2>🔎 Recherche d’abréviations</h2><input class="gm-in" id="gm-fq" placeholder="Tapez : אעג, קמל, וי&quot;ל…" aria-label="Recherche d’abréviations" autocomplete="off"><p class="gm-note" id="gm-cnt" role="status" aria-live="polite"></p><ul id="gm-dl"></ul></div>';
    h += '<div class="gm-card"><h2>🎮 Le jeu des abréviations</h2><p>' + T.length + ' abréviations, 8 questions par unité.</p><div class="gm-map">';
    for (var i = 0; i < n; i++) h += '<button type="button" class="gm-lv ' + (S.units['rt_' + i] ? 'done' : 'cur') + '" data-g="' + i + '"><b>' + (i + 1) + '</b>Groupe ' + (i + 1) + '<small>' + (S.units['rt_' + i] ? '✅ Terminé' : 'À commencer') + '</small></button>';
    h += '</div><div class="gm-row"><button class="gm-btn g" id="gm-all" type="button">🎲 Unité mixte</button><button class="gm-btn l" id="gm-rv" type="button">🔁 Revoir les erreurs</button></div></div>';
    main.innerHTML = h;
    var inp = GM.$('#gm-fq', main), timer = null;
    function draw() {
      var q = norm(inp.value.trim()), l;
      if (!q) l = T.slice(0, 8);
      else {
        l = T.filter(function (t) { return norm(t.t).indexOf(q) === 0; }).concat(T.filter(function (t) { return norm(t.t).indexOf(q) !== 0 && (norm(t.t).indexOf(q) > 0 || norm(t.full).indexOf(q) >= 0); })).slice(0, 25);
      }
      GM.$('#gm-dl', main).innerHTML = l.map(card).join('');
      GM.$('#gm-cnt', main).textContent = q ? (l.length ? l.length + ' résultats' : 'Introuvable. Essayez sans guillemets ou avec une partie du mot.') : 'Exemples courants. Tapez pour chercher parmi les ' + T.length + '.';
      clearTimeout(timer); if (q && q !== sent) timer = setTimeout(function () { sent = q; GM.ev('gemara_rt_search', { q: q.slice(0, 20), found: l.length }); }, 900);
    }
    inp.oninput = draw; draw();
    Array.prototype.forEach.call(main.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-g'); go(T.slice(i * SIZE, i * SIZE + SIZE), i); }; });
    GM.$('#gm-all', main).onclick = function () { go(T, null); };
    GM.$('#gm-rv', main).onclick = function () { var l = GM.due('rt:').map(function (k) { return T.filter(function (t) { return t.t === k; })[0]; }).filter(Boolean); if (!l.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">Aucune abréviation à revoir pour le moment 👍</div>'); return; } go(l, null, true); };
  }
  function go(list, g, noMark) {
    var l = GM.shuffle(list).slice(0, 8); if (l.length < 8) l = l.concat(GM.shuffle(T.filter(function (t) { return l.indexOf(t) < 0; })).slice(0, 8 - l.length));
    var qs = l.map(function (t, i) { return question(t, i % 3); }); GM.ev('gemara_rt_unit', { g: g == null ? 'mix' : g });
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'rt', onDone: function (r, end) {
      if (!r.failed && g != null && !noMark) { S.units['rt_' + g] = 1; GM.save(); GM.addXp(5, 'rt'); }
      if (!r.failed) GM.chEnd(end, 'rt', '/limudim/gemara/rashei-tevot/', { g: g }, r.pc, 'Abréviations de la guemara');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var a = GM.el('button', 'gm-btn g', 'Encore une unité ! ←'); a.type = 'button'; a.onclick = function () { go(list, g, noMark); }; end.appendChild(a);
      var b = GM.el('button', 'gm-btn l', 'Retour'); b.type = 'button'; b.onclick = home; end.appendChild(b);
    } });
  }
  GM.load('rashei-tevot').then(function (d) { T = d; ch = GM.chBanner(app, 'rt'); if (ch) return go(ch.g != null ? T.slice(ch.g * SIZE, ch.g * SIZE + SIZE) : T, ch.g != null ? ch.g : null, true); home(); });
})();
