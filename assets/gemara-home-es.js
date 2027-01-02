/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'Vocabulario arameo', 'Las palabras de cada página y el lenguaje de los Rishonim.', /^r?m\d+u\d+$/], ['munachim', 'Términos de la sugiá', 'El papel de cada expresión en el debate.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'Puntuación', 'Dónde termina la oración y dónde empieza la pregunta.', /^p\d+$/], ['mivne', 'Estructura de la sugiá', 'Kushiá, terutz y prueba, y a qué responde cada uno.', /^v\d+_\d$/], ['rashei-tevot', 'Abreviaturas', 'Las abreviaturas de la Guemará y de los comentaristas.', /^rt_/], ['rashi', 'Rashí', 'La escritura Rashí, su tema y su método.', /^ra_/], ['tosafot', 'Palabras de Tosafot', 'Reconocer kushiá, terutz, prueba y refutación.', /^ts_/], ['tosafot-mivne', 'Etapas de Tosafot', 'Dividir un Tosafot completo en etapas.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ Mi recorrido</h2><p>Tres niveles: principiante, intermedio y avanzado. En cada nivel se estudia arameo, los términos de la sugiá, la puntuación y la estructura. Al final de cada nivel hay un examen de 20 preguntas; con 80 recibe un diploma y puede elegir una herramienta de regalo.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>Nivel ' + st.k + ': ' + st.n + '</b> – palabras, niveles ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' de ' + su[1] + ' unidades de palabras · ' +
        (ok ? '✅ Aprobado con ' + ok.pc : open ? 'Examen disponible' : 'El examen se abre al completar la mitad de las unidades') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 Diploma y regalo' : '🎓 Examen del nivel ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 El camino: la Guemará para principiantes</h2><p>Ocho etapas en el orden del estudio.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' unidades terminadas' : 'Aún no ha comenzado') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 Logros</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>Meta del día: ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' puntos</p></div>';
    h += '<div class="gm-card"><h2>👥 Estudiar juntos, en javrutá de yeshivá</h2><p>Envíe un desafío a sus amigos: después de cada unidad hay un botón «Desafiar a un amigo». Él recibe un enlace con su resultado, intenta superarlo y ve enseguida quién ganó. También puede invitar a todo el grupo por WhatsApp.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="Su apodo (sin nombre completo)" aria-label="Apodo" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 Invitar a un grupo por WhatsApp</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>Sus últimos desafíos</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · usted: ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">Sin registro ni servidor: todo se guarda en su teléfono. La tabla se arma con los desafíos recibidos por enlace.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('Amigos de la yeshivá, hay un juego gratuito para estudiar Guemará: arameo, términos, puntuación y estructura. ¿Quién se une a la javrutá? 📖\nhttps://hakelim.com/limudim/gemara/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
