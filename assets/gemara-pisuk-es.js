/* מסע הגמרא – משימות פיסוק */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var P = [], T = [], lv = 1, ch = null, cur = null;
  var SIGNS = ['.', ',', '?', ':', '!', '“', '”'], NAMES = { '.': 'Punto', ',': 'Coma', '?': 'Signo de interrogación', ':': 'Dos puntos', '!': 'Signo de exclamación', '“': 'Apertura de cita', '”': 'Cierre de cita' }, ORDER = { '.': 1, ',': 1, '?': 1, ':': 1, '!': 1, ';': 1, '”': 2, '“': 3 };
  function parse(p) { var tk = p.split(' '), g = []; for (var i = 0; i <= tk.length; i++) g.push([]); tk.forEach(function (t, i) { var m = /^(“?)(.*?)([\.,\?:!;”]*)$/.exec(t); if (m[1]) g[i].push('“'); m[3].split('').forEach(function (s) { g[i + 1].push(s === ';' ? ',' : s); }); }); g.forEach(function (x) { x.sort(function (a, b) { return ORDER[a] - ORDER[b]; }); }); return g; }
  function eq(a, b) { return a === b ? 1 : ((a === ',' && b === ';') ? 1 : ((a === '.' && b === ':') || (a === ':' && b === '.') ? .5 : 0)); }
  function home() {
    var h = '<div class="gm-card"><h2>✍️ Puntuación de la Guemará</h2><p>La Guemará llega sin puntuación. Haga clic entre las palabras y agregue un punto, una coma, un signo de interrogación, dos puntos o comillas. Hay 3 pistas, y cada una resta puntos.</p><div class="gm-tabs" role="group" aria-label="Nivel">';
    [[1, 'Nivel 1: una línea'], [2, 'Nivel 2: diálogo corto'], [3, 'Nivel 3: pasaje completo']].forEach(function (x) { h += '<button type="button" class="gm-tab" data-l="' + x[0] + '" aria-pressed="' + (lv === x[0]) + '">' + x[1] + '</button>'; });
    h += '</div><div class="gm-opts">'; P.filter(function (p) { return p.l === lv; }).forEach(function (p, i) { var b = S.pz[p.id]; h += '<button type="button" class="gm-opt" data-id="' + p.id + '">' + (b != null ? (b >= 80 ? '✅ ' : '▫️ ') : '') + 'Pasaje ' + (i + 1) + ' – ' + GM.esc(p.sh) + (b != null ? ' (' + b + ')' : '') + '</button>'; });
    h += '</div></div>'; main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('.gm-tab'), function (b) { b.onclick = function () { lv = +b.getAttribute('data-l'); home(); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { start(+b.getAttribute('data-id')); }; });
  }
  function start(id) {
    var p = P.filter(function (x) { return x.id === id; })[0]; if (!p) return home(); GM.ev('gemara_pisuk_start', { id: id });
    var tk = p.c.split(' '), A = parse(p.p), M = tk.concat(['']).map(function () { return []; }), sel = -1, hints = { n: 0, kw: 0, one: 0 }, hl = {}, checked = false, cost = 0;
    main.innerHTML = '<div class="gm-card"><h2>Puntuación: ' + GM.esc(p.sh) + '</h2><p class="gm-note">Haga clic en un espacio entre dos palabras para elegir un signo. Puede haber varios signos en el mismo lugar (por ejemplo, cierre de cita y luego punto).</p><div class="gm-row"><button class="gm-btn l" data-h="1" type="button">💡 ¿Cuántos signos faltan? (−5)</button><button class="gm-btn l" data-h="2" type="button">💡 Resaltar las palabras clave (−10)</button><button class="gm-btn l" data-h="3" type="button">💡 Mostrar un signo (−15)</button></div><div id="gm-hn" class="gm-note" role="status" aria-live="polite" style="text-align:center"></div><div class="gm-pz" id="gm-pz" lang="arc"></div><div id="gm-pal"></div><div class="gm-row"><button class="gm-btn g" id="gm-ck" type="button">✔️ Verificar</button><button class="gm-btn l" id="gm-bk" type="button">← Lista</button></div><div id="gm-res"></div></div>';
    var pz = GM.$('#gm-pz', main), pal = GM.$('#gm-pal', main);
    function kwSet() { var s = {}; T.forEach(function (t) { var w = t.t.replace(/["']/g, '').split(' '); for (var i = 0; i <= tk.length - w.length; i++) { var ok = true; for (var j = 0; j < w.length; j++) if (tk[i + j].replace(/["']/g, '') !== w[j]) { ok = false; break; } if (ok) for (j = 0; j < w.length; j++) s[i + j] = 1; } }); return s; }
    function draw(res) {
      var h = ''; for (var g = 0; g <= tk.length; g++) {
        var cls = 'gm-gap' + (M[g].length ? ' has' : '') + (g === sel ? ' hint' : ''), txt = M[g].length ? M[g].join('') : '▫';
        if (res) { var r = res[g]; if (r) { cls = 'gm-gap ' + r.c; txt = r.t || txt; } else if (!A[g].length && !M[g].length) { cls = 'gm-gap'; txt = '▫'; } }
        if (res && !A[g].length && !M[g].length) { } else h += '<button type="button" class="' + cls + '" data-g="' + g + '" aria-label="Lugar para un signo antes de la palabra ' + (g < tk.length ? GM.esc(tk[g]) : 'final') + '"' + (res ? ' disabled' : '') + '>' + txt + '</button>';
        if (g < tk.length) h += '<span class="gm-tk' + (hl[g] ? ' gm-kw' : '') + '"> ' + GM.esc(tk[g]) + ' </span>';
      } pz.innerHTML = h;
      Array.prototype.forEach.call(pz.querySelectorAll('.gm-gap'), function (b) { b.onclick = function () { if (checked) return; sel = +b.getAttribute('data-g'); GM.snd('tap'); draw(); palette(); }; });
    }
    function palette() {
      if (sel < 0 || checked) { pal.innerHTML = ''; return; } var h = '<div class="gm-pal" role="group" aria-label="Signos de puntuación"><div class="nm">El signo que va ' + (sel < tk.length ? 'antes de "' + GM.esc(tk[sel]) + '"' : 'al final del pasaje') + ':</div>';
      SIGNS.forEach(function (s) { h += '<button type="button" data-s="' + s + '" class="' + (M[sel].indexOf(s) >= 0 ? 'sel' : '') + '" aria-label="' + NAMES[s] + '">' + s + '</button>'; }); h += '<button type="button" data-s="x" aria-label="Borrar los signos">🗑</button></div>'; pal.innerHTML = h;
      Array.prototype.forEach.call(pal.querySelectorAll('button'), function (b) { b.onclick = function () { var s = b.getAttribute('data-s'); if (s === 'x') M[sel] = []; else { var k = M[sel].indexOf(s); if (k >= 0) M[sel].splice(k, 1); else M[sel].push(s); M[sel].sort(function (a, b) { return ORDER[a] - ORDER[b]; }); } GM.snd('tap'); draw(); palette(); }; });
    }
    Array.prototype.forEach.call(main.querySelectorAll('[data-h]'), function (b) {
      b.onclick = function () {
        if (checked) return; var h = b.getAttribute('data-h'), hn = GM.$('#gm-hn', main);
        if (h === '1') { var n = 0; A.forEach(function (x) { n += x.length; }); if (!hints.n) { cost += 5; hints.n = 1; } hn.textContent = 'Este pasaje tiene ' + n + ' signos (comillas incluidas).'; }
        if (h === '2') { if (!hints.kw) { cost += 10; hints.kw = 1; } hl = kwSet(); draw(); hn.textContent = 'Las palabras clave están resaltadas: junto a ellas suelen ir dos puntos, comillas o un signo de interrogación.'; if (sel >= 0) palette(); }
        if (h === '3') { var miss = -1, ms = ''; for (var g = 0; g <= tk.length && miss < 0; g++) A[g].forEach(function (s) { if (miss < 0 && M[g].indexOf(s) < 0) { miss = g; ms = s; } }); if (miss < 0) { hn.textContent = 'Todos los signos ya están en su lugar 👍'; return; } cost += 15; hints.one++; M[miss].push(ms); M[miss].sort(function (a, b) { return ORDER[a] - ORDER[b]; }); sel = miss; draw(); palette(); hn.textContent = 'Se agregó un signo en el lugar correcto (en azul).'; }
        GM.snd('tap');
      };
    });
    draw(); GM.$('#gm-bk', main).onclick = home;
    GM.$('#gm-ck', main).onclick = function () {
      if (checked) return; checked = true; sel = -1; pal.innerHTML = ''; var cr = 0, poss = 0, pen = 0, res = [];
      for (var g = 0; g <= tk.length; g++) {
        var a = A[g].slice(), m = M[g].slice(), gc = 0, txt = '';
        a.forEach(function (s) { poss++; var k = m.indexOf(s); if (k >= 0) { gc += 1; m.splice(k, 1); return; } var best = -1, bv = 0; m.forEach(function (z, j) { var v = eq(s, z); if (v > bv) { bv = v; best = j; } }); if (best >= 0) { gc += bv; m.splice(best, 1); } });
        pen += m.length * .5; cr += gc;
        if (a.length || M[g].length) { var c = m.length && !a.length ? 'bad' : gc >= a.length ? (m.length ? 'part' : 'ok') : gc > 0 ? 'part' : (M[g].length ? 'bad' : 'miss'); res[g] = { c: c, t: (a.length ? a.join('') : '✗' + M[g].join('')) + (c !== 'ok' && M[g].length && a.length ? '' : '') }; }
      }
      var score = poss ? Math.max(0, Math.min(1, (cr - pen) / poss)) : 1, pc = Math.round(score * 100), pts = Math.max(0, pc - cost), xp = Math.round(pts / 4);
      draw(res); GM.snd(pc >= 80 ? 'win' : pc >= 50 ? 'ok' : 'bad'); if (pc >= 80) GM.confetti(); if (xp) GM.addXp(xp, 'pisuk', GM.$('#gm-ck', main));
      if (S.pz[p.id] == null || pc > S.pz[p.id]) S.pz[p.id] = pc; if (pc >= 90) S.pz90 = 1; S.units['p' + p.id] = pc >= 70 ? 1 : 0; GM.save(); GM.hud();
      var r = GM.$('#gm-res', main); r.innerHTML = '<div class="gm-fb ' + (pc >= 70 ? 'ok' : 'bad') + '"><b>Resultado: ' + pc + '%</b> · Puntos: ' + pts + (cost ? ' (restados: ' + cost + ' por las pistas)' : '') + '<br>Verde = correcto · Naranja = parcial · Rojo = inadecuado · Marco rojo = falta un signo.</div>' +
        '<h3>El pasaje puntuado</h3><p class="gm-ex" lang="arc" style="text-align:right">' + GM.esc(p.p) + '</p><h3>¿Por qué así?</h3><p>' + GM.esc(p.why) + '</p><h3>Traducción libre</h3><p>' + GM.esc(p.tr) + '</p><p class="gm-note">Fuente del texto: <a href="' + GM.sefaria(p.ref) + '" target="_blank" rel="noopener">' + GM.esc(p.sh) + ' en Sefaria</a>. La puntuación, la explicación y la traducción se redactaron para el sitio y se verificaron con los comentaristas reconocidos.</p><div class="gm-row" id="gm-end"></div>';
      var end = GM.$('#gm-end', r), idx = P.indexOf(p), nx = P[idx + 1];
      if (nx) { var n = GM.el('button', 'gm-btn g', 'Pasaje siguiente ←'); n.type = 'button'; n.onclick = function () { start(nx.id); }; end.appendChild(n); }
      var again = GM.el('button', 'gm-btn l', 'Intentar de nuevo'); again.type = 'button'; again.onclick = function () { start(p.id); }; end.appendChild(again);
      var b = GM.el('a', 'gm-btn l', '📨 Desafiar a un amigo'); b.target = '_blank'; b.rel = 'noopener'; b.href = '#'; b.onclick = function () { b.href = GM.wa('Obtuve ' + pc + ' en la puntuación de la Guemará en El recorrido por la Guemará. Ahora juegue usted 😉\n' + GM.chLink('/limudim/gemara/pisuk/', { t: 'pisuk', id: p.id, s: pc })); GM.ev('gemara_challenge', { tool: 'pisuk' }); }; end.appendChild(b);
      if (ch && ch.id === p.id) { var m = pc > ch.s ? '¡Usted superó a ' + (ch.n || 'su amigo') + '! 🏆' : pc === ch.s ? 'Empate 🤝' : (ch.n || 'Su amigo') + ' va adelante de usted (' + ch.s + ')'; r.insertAdjacentHTML('afterbegin', '<p><b>' + GM.esc(m) + '</b></p>'); ch = null; }
      r.scrollIntoView({ block: 'start' });
    };
  }
  Promise.all([GM.load('pisuk'), GM.load('munachim')]).then(function (d) { P = d[0]; T = d[1]; ch = GM.chBanner(app, 'pisuk'); if (ch && ch.id) return start(ch.id); home(); });
})();
