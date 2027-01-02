/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'Vocabulaire araméen', 'Les mots de chaque page, et la langue des Richonim.', /^r?m\d+u\d+$/], ['munachim', 'Termes de la souguia', 'Le rôle de chaque expression dans le débat.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'Ponctuation', 'Où finit la phrase et où commence la question.', /^p\d+$/], ['mivne', 'Structure de la souguia', 'Kouchia, térouts et preuve, et à quoi chacun répond.', /^v\d+_\d$/], ['rashei-tevot', 'Abréviations', 'Les abréviations de la Guemara et des commentateurs.', /^rt_/], ['rashi', 'Rachi', 'L’écriture Rachi, son sujet et sa démarche.', /^ra_/], ['tosafot', 'Mots des Tossafot', 'Repérer kouchia, térouts, preuve et réfutation.', /^ts_/], ['tosafot-mivne', 'Étapes des Tossafot', 'Découper un Tossafot entier en étapes.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ Mon parcours</h2><p>Trois niveaux : débutant, intermédiaire et avancé. À chaque niveau, on étudie l’araméen, les termes de la souguia, la ponctuation et la structure. À la fin de chaque niveau, un examen de 20 questions ; avec 80, vous recevez un diplôme et pouvez choisir un outil en cadeau.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>Niveau ' + st.k + ': ' + st.n + '</b> – mots, niveaux ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' sur ' + su[1] + ' unités de mots · ' +
        (ok ? '✅ Réussi avec ' + ok.pc : open ? 'Examen ouvert' : 'Examen ouvert après la moitié des unités') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 Diplôme et cadeau' : '🎓 Examen du niveau ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 Le parcours : la Guemara pour débutants</h2><p>Huit étapes dans l’ordre de l’étude.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' unités terminées' : 'Pas encore commencé') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 Succès</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>Objectif du jour : ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' points</p></div>';
    h += '<div class="gm-card"><h2>👥 Étudier ensemble, en havrouta de yéchiva</h2><p>Envoyez un défi à vos amis : après chaque unité, un bouton « Défier un ami ». Il reçoit un lien avec votre résultat, essaie de faire mieux et voit aussitôt qui a gagné. Vous pouvez aussi inviter tout le groupe sur WhatsApp.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="Votre surnom (sans nom complet)" aria-label="Surnom" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 Inviter un groupe sur WhatsApp</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>Vos derniers défis</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · vous : ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">Ni inscription ni serveur : tout est enregistré sur votre téléphone. Le tableau est composé des défis reçus par lien.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('Les amis de la yéchiva, il y a un jeu gratuit pour étudier la Guemara : araméen, termes, ponctuation et structure. Qui rejoint la havrouta ? 📖\nhttps://hakelim.com/limudim/gemara/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
