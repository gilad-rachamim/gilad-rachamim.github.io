/* מסע הגמרא – מונחי הסוגיה */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var T = [], ch = null, chUsed = false, GROUPS = [['sheela', 'Preguntas'], ['kushya', 'Objeciones'], ['teruts', 'Respuestas'], ['raya', 'Pruebas'], ['mekor', 'Citas de fuentes'], ['mach', 'Controversias'], ['maskana', 'Conclusiones'], ['mivne', 'Transiciones y estructura']];
  function done(k) { return S.tm['u' + k] ? 1 : 0; }
  function home() {
    var h = '<div class="gm-card"><h2>🧭 Los términos de la suguiá</h2><p>' + T.length + ' términos que le muestran lo que ocurre en la suguiá y cómo leer y puntuar. Cada unidad tiene 8 preguntas: significado, función, entonación y signo de puntuación.</p><div class="gm-map">';
    GROUPS.forEach(function (g, i) { var n = T.filter(function (t) { return t.cat === g[0]; }).length; h += '<button type="button" class="gm-lv ' + (done(g[0]) ? 'done' : 'cur') + '" data-c="' + g[0] + '"><b>' + n + '</b>' + g[1] + '<small>' + (done(g[0]) ? '✅ Terminado' : 'Por empezar') + '</small></button>'; });
    h += '</div></div><div class="gm-row"><button class="gm-btn g" id="gm-all" type="button">🎲 Unidad mixta</button><button class="gm-btn l" id="gm-ref" type="button">📖 Glosario de términos</button><button class="gm-btn l" id="gm-rv" type="button">🔁 Repasar los errores</button></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { go(T.filter(function (t) { return t.cat === b.getAttribute('data-c'); }), b.getAttribute('data-c')); }; });
    GM.$('#gm-all', main).onclick = function () { go(T, null); }; GM.$('#gm-ref', main).onclick = ref;
    GM.$('#gm-rv', main).onclick = function () { var ks = GM.due('t:'), l = ks.map(function (k) { return T.filter(function (t) { return t.t === k; })[0]; }).filter(Boolean); if (!l.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">No hay términos para repasar por ahora 👍</div>'); return; } go(l, null, true); };
  }
  function go(list, cat, noMark) {
    var qs = GM.G.terms(list, T, 8); if (qs.length < 8) qs = qs.concat(GM.G.terms(T, T, 8 - qs.length)); GM.ev('gemara_munachim_unit', { cat: cat || 'mix' });
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'munachim', onDone: function (r, end) {
      if (!r.failed && cat && !noMark) { S.tm['u' + cat] = 1; GM.save(); GM.addXp(5, 'munachim'); GM.units(); S.units['t' + cat] = 1; GM.save(); }
      if (!r.failed) { GM.chEnd(end, 'munachim', '/limudim/gemara/munachim/', { c: cat }, r.pc, 'Términos de la suguiá'); }
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var a = GM.el('button', 'gm-btn g', '¡Otra unidad! ←'); a.type = 'button'; a.onclick = function () { go(list, cat, noMark); }; end.appendChild(a);
      var b = GM.el('button', 'gm-btn l', 'Volver'); b.type = 'button'; b.onclick = home; end.appendChild(b);
    } });
  }
  function ref() {
    main.innerHTML = '<div class="gm-card gm-dict"><h2>📖 Glosario de términos</h2><input id="gm-fq" placeholder="Buscar un término" aria-label="Buscar un término"><ul id="gm-dl"></ul><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← Volver</button></div></div>';
    function draw() { var q = GM.$('#gm-fq', main).value.trim(); GM.$('#gm-dl', main).innerHTML = T.filter(function (t) { return !q || t.t.indexOf(q) >= 0 || t.mean.indexOf(q) >= 0; }).map(function (t) { return '<li><b lang="arc">' + GM.esc(t.t) + '</b> – ' + GM.esc(t.mean) + '<br><small><span class="gm-role r-' + (t.cat === 'mekor' ? 'mishna' : t.cat === 'mivne' ? 'maskana' : t.cat) + '">' + GM.CATS[t.cat] + '</span> ' + GM.esc(t.read) + '. ' + GM.esc(t.punct) + '.</small><br><small lang="arc">' + GM.esc(t.ex) + ' (<a href="' + GM.sefaria(t.src) + '" target="_blank" rel="noopener">' + GM.esc(t.sh) + '</a>)</small></li>'; }).join(''); }
    GM.$('#gm-fq', main).oninput = draw; draw(); GM.$('#gm-bk', main).onclick = home;
  }
  GM.load('munachim').then(function (d) { T = d; ch = GM.chBanner(app, 'munachim'); if (ch) return go(ch.c ? T.filter(function (t) { return t.cat === ch.c; }) : T, ch.c || null, true); home(); });
})();
