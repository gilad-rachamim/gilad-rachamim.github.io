/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'Vocabulário aramaico', 'As palavras de cada página e a língua dos Rishonim.', /^r?m\d+u\d+$/], ['munachim', 'Termos da sugiá', 'O papel de cada expressão no debate.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'Pontuação', 'Onde termina a frase e onde começa a pergunta.', /^p\d+$/], ['mivne', 'Estrutura da sugiá', 'Kushiá, terutz e prova, e a que cada um responde.', /^v\d+_\d$/], ['rashei-tevot', 'Abreviaturas', 'As abreviaturas da Guemará e dos comentaristas.', /^rt_/], ['rashi', 'Rashi', 'A escrita Rashi, seu tema e seu método.', /^ra_/], ['tosafot', 'Palavras de Tosafot', 'Reconhecer kushiá, terutz, prova e refutação.', /^ts_/], ['tosafot-mivne', 'Etapas de Tosafot', 'Dividir um Tosafot completo em etapas.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ Meu percurso</h2><p>Três níveis: iniciante, intermediário e avançado. Em cada nível se estuda aramaico, os termos da sugiá, a pontuação e a estrutura. No fim de cada nível há uma prova de 20 perguntas; com 80 você recebe um diploma e pode escolher uma ferramenta de presente.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>Nível ' + st.k + ': ' + st.n + '</b> – palavras, níveis ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' de ' + su[1] + ' unidades de palavras · ' +
        (ok ? '✅ Aprovado com ' + ok.pc : open ? 'Prova disponível' : 'A prova se abre ao completar metade das unidades') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 Diploma e presente' : '🎓 Prova do nível ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 O caminho: a Guemará para iniciantes</h2><p>Oito etapas na ordem do estudo.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' unidades concluídas' : 'Ainda não começou') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 Conquistas</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>Meta do dia: ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' pontos</p></div>';
    h += '<div class="gm-card"><h2>👥 Estudar juntos, em havrutá de ieshivá</h2><p>Envie um desafio aos seus amigos: depois de cada unidade há um botão «Desafiar um amigo». Ele recebe um link com seu resultado, tenta superá-lo e vê na hora quem ganhou. Também é possível convidar o grupo inteiro pelo WhatsApp.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="Seu apelido (sem nome completo)" aria-label="Apelido" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 Convidar um grupo pelo WhatsApp</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>Seus últimos desafios</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · você: ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">Sem cadastro nem servidor: tudo fica salvo no seu celular. A tabela é formada pelos desafios recebidos por link.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('Amigos da ieshivá, há um jogo gratuito para estudar a Guemará: aramaico, termos, pontuação e estrutura. Quem entra na havrutá? 📖\nhttps://hakelim.com/limudim/gemara/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
