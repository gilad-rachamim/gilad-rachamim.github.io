/* מסע הגמרא – מילות המפתח של תוספות */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var T = [], ch = null, chUsed = false;
  var R = { kushya: 'Objeción', teretz: 'Respuesta', raaya: 'Prueba', dchiya: 'Rechazo', nosaf: 'Argumento o respuesta adicional', shita: 'Cita de una opinión', hafnaya: 'Remisión a otro pasaje' };
  var CL = { kushya: 'kushya', teretz: 'teruts', raaya: 'raya', dchiya: 'dchiya', nosaf: 'maskana', shita: 'amora', hafnaya: 'braita' };
  function rb(r) { return '<span class="gm-role r-' + CL[r] + '">' + R[r] + '</span>'; }
  function pick(a, n, not) { var seen = {}; return GM.shuffle(a).filter(function (x) { if (x === not || seen[x]) return false; seen[x] = 1; return true; }).slice(0, n); }
  function mcq(q, c, w, x) { var o = GM.shuffle([c].concat(w)); x.t = 'mcq'; x.q = q; x.opts = o; x.a = o.indexOf(c); return x; }
  function ok(t) { return !t.noquiz; }
  function question(t, type) {
    var x = { key: 'ts:' + t.t, why: t.t + ': ' + t.mean + '. Función: ' + R[t.role] + '.', src: { sh: t.sh, ref: t.src } };
    if (type === 0) { x.ex = t.ex; x.exmark = t.t; return mcq('¿Qué hace Tosafot cuando escribe "' + t.t + '"?', R[t.role], pick(Object.keys(R).map(function (k) { return R[k]; }), 3, R[t.role]), x); }
    if (type === 1) { x.w = t.t; return mcq('¿Qué significa esta expresión?', t.mean, pick(T.filter(ok).map(function (z) { return z.mean; }), 3, t.mean), x); }
    x.why += ' ' + t.read + '. ' + t.punct + '.';
    return mcq('¿Qué expresión abre o señala aquí "' + R[t.role] + '" y significa ' + t.mean.split('–')[0].trim() + '?', t.t, pick(T.filter(function (z) { return ok(z) && z.role !== t.role; }).map(function (z) { return z.t; }), 3, t.t), x);
  }
  function home() {
    var h = '<div class="gm-card"><h2>🔑 Las palabras clave de Tosafot</h2><p>Ejemplo: este es un Tosafot corto (Berajot 2a) con las palabras ya identificadas.</p>' +
      '<p>' + rb('kushya') + ' <b>וא"ת</b> הא תנינא חדא זימנא (la regla ya se enseñó en otro lugar)</p><p>' + rb('teretz') + ' <b>וי"ל</b> דרגילות של משניות לאשמועינן בקוצר (las mishnayot acostumbran enseñar de forma breve)</p>' +
      '<p>' + T.length + ' expresiones en siete grupos. Elija un grupo: 8 preguntas cortas.</p><div class="gm-map">';
    Object.keys(R).forEach(function (k) { var n = T.filter(function (t) { return t.role === k; }).length; h += '<button type="button" class="gm-lv ' + (S.units['ts_' + k] ? 'done' : 'cur') + '" data-c="' + k + '"><b>' + n + '</b>' + R[k] + '<small>' + (S.units['ts_' + k] ? '✅ Completado' : 'Por empezar') + '</small></button>'; });
    h += '</div></div><div class="gm-row"><button class="gm-btn g" id="gm-all" type="button">🎲 Unidad mixta</button><button class="gm-btn l" id="gm-ref" type="button">📖 Todas las expresiones</button><button class="gm-btn l" id="gm-rv" type="button">🔁 Repasar los errores</button></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-c'); go(T.filter(function (t) { return t.role === k; }), k); }; });
    GM.$('#gm-all', main).onclick = function () { go(T, null); }; GM.$('#gm-ref', main).onclick = ref;
    GM.$('#gm-rv', main).onclick = function () { var l = GM.due('ts:').map(function (k) { return T.filter(function (t) { return t.t === k; })[0]; }).filter(Boolean).filter(ok); if (!l.length) { main.insertAdjacentHTML('afterbegin', '<div class="gm-ban">Por ahora no hay expresiones para repasar 👍</div>'); return; } go(l, null, true); };
  }
  function go(list, cat, noMark) {
    var l = GM.shuffle(list.filter(ok)).slice(0, 8); if (l.length < 8) l = l.concat(GM.shuffle(T.filter(function (t) { return ok(t) && l.indexOf(t) < 0; })).slice(0, 8 - l.length));
    var qs = l.map(function (t, i) { return question(t, i % 3); }); GM.ev('gemara_tosafot_unit', { cat: cat || 'mix' });
    main.innerHTML = ''; var qb = GM.el('div'); main.appendChild(qb);
    GM.quiz(qb, qs, { tool: 'tosafot', onDone: function (r, end) {
      if (!r.failed && cat && !noMark) { S.units['ts_' + cat] = 1; GM.save(); GM.addXp(5, 'tosafot'); }
      if (!r.failed) GM.chEnd(end, 'tosafot', '/limudim/gemara/tosafot/', { c: cat }, r.pc, 'Palabras de Tosafot');
      if (ch && !chUsed) { chUsed = true; GM.chScore(ch, r.pc, end); }
      var a = GM.el('button', 'gm-btn g', '¡Otra unidad! ←'); a.type = 'button'; a.onclick = function () { go(list, cat, noMark); }; end.appendChild(a);
      var b = GM.el('button', 'gm-btn l', 'Volver'); b.type = 'button'; b.onclick = home; end.appendChild(b);
    } });
  }
  function ref() {
    main.innerHTML = '<div class="gm-card gm-dict"><h2>📖 Todas las expresiones de Tosafot</h2><input class="gm-in" id="gm-fq" placeholder="Buscar una expresión" aria-label="Buscar una expresión de Tosafot"><ul id="gm-dl"></ul><div class="gm-row"><button class="gm-btn l" id="gm-bk" type="button">← Volver</button></div></div>';
    function draw() { var q = GM.$('#gm-fq', main).value.trim(); GM.$('#gm-dl', main).innerHTML = T.filter(function (t) { return !q || t.t.indexOf(q) >= 0 || t.mean.indexOf(q) >= 0 || R[t.role].indexOf(q) >= 0; }).map(function (t) { return '<li><b>' + GM.esc(t.t) + '</b> – ' + GM.esc(t.mean) + '<br><small>' + rb(t.role) + (t.noquiz ? ' (según el contexto)' : '') + ' ' + GM.esc(t.read) + '. ' + GM.esc(t.punct) + '.</small><br><small>' + GM.esc(t.ex) + ' (<a href="' + GM.sefaria(t.src) + '" target="_blank" rel="noopener">' + GM.esc(t.sh) + '</a>)</small></li>'; }).join(''); }
    GM.$('#gm-fq', main).oninput = draw; draw(); GM.$('#gm-bk', main).onclick = home;
  }
  GM.load('tosafot').then(function (d) { T = d; ch = GM.chBanner(app, 'tosafot'); if (ch) return go(ch.c ? T.filter(function (t) { return t.role === ch.c; }) : T, ch.c || null, true); home(); });
})();
