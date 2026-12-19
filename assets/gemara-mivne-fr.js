/* מסע הגמרא – מבנה הסוגיה */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var M = [], ch = null;
  var RK = Object.keys(GM.ROLES), RC = { mishna: 'mishna', braita: 'braita', amora: 'amora', sheela: 'sheela', kushya: 'kushya', teruts: 'teruts', raya: 'raya', dchiya: 'dchiya', mach: 'mach', maskana: 'maskana' };
  function rb(r) { return '<span class="gm-role r-' + RC[r] + '">' + GM.ROLES[r] + '</span>'; }
  function home() {
    var h = '<div class="gm-card"><h2>🧩 Structure de la souguia</h2><p>Chaque souguia est faite de parties : michna, question, kouchia, térouts, preuve, etc. Trois étapes pour chacune : le rôle de chaque passage, ce sur quoi il porte et où commence un nouveau sujet.</p><div class="gm-opts">';
    M.forEach(function (s) { var d = S.mv['s' + s.id] || {}; h += '<button type="button" class="gm-opt" data-id="' + s.id + '">' + ((d.a && d.b && d.c) ? '✅ ' : '') + GM.esc(s.title) + '<br><small>' + GM.esc(s.sh) + '</small></button>'; });
    main.innerHTML = h + '</div></div>'; Array.prototype.forEach.call(main.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { stage(+b.getAttribute('data-id'), 1); }; });
  }
  function sg(id) { return M.filter(function (s) { return s.id === id; })[0]; }
  function stage(id, st) {
    var s = sg(id), ans = {}, N = s.units.length; GM.ev('gemara_mivne_stage', { id: id, stage: st });
    var h = '<div class="gm-card"><h2>' + GM.esc(s.title) + '</h2><p class="gm-note">' + GM.esc(s.sh) + ' · <a href="' + GM.sefaria(s.ref) + '" target="_blank" rel="noopener">Ouvrir sur Sefaria</a></p><div class="gm-tabs"><span class="gm-tab" aria-pressed="' + (st === 1) + '">1. Rôle</span><span class="gm-tab" aria-pressed="' + (st === 2) + '">2. Porte sur</span><span class="gm-tab" aria-pressed="' + (st === 3) + '">3. Sujets</span></div>';
    h += '<p><b>' + (st === 1 ? 'Pour chaque passage, choisissez son rôle dans la souguia.' : st === 2 ? 'Pour chaque question, kouchia, térouts ou preuve, choisissez le passage auquel il répond ou sur lequel il porte. Vous pouvez ignorer les passages qui sont une michna ou un enseignement autonome.' : 'Marquez où commence un nouveau sujet (le premier passage ouvre toujours un sujet).') + '</b></p><div id="gm-us">';
    s.units.forEach(function (u, i) {
      var short = u.t.split(' ').length > 26 ? u.t.split(' ').slice(0, 26).join(' ') + '…' : u.t, ctl = '';
      if (st === 1) ctl = '<select data-i="' + i + '" aria-label="Rôle du passage ' + (i + 1) + '"><option value="">Choisissez un rôle…</option>' + RK.map(function (r) { return '<option value="' + r + '">' + GM.ROLES[r] + '</option>'; }).join('') + '</select>';
      if (st === 2) { if (u.a >= 0) ctl = '<select data-i="' + i + '" aria-label="Sur quoi porte le passage ' + (i + 1) + '"><option value="">Sur quel passage ?</option>' + s.units.map(function (z, j) { return j < i ? '<option value="' + j + '">Passage ' + (j + 1) + ': ' + GM.esc(z.t.split(' ').slice(0, 5).join(' ')) + '…</option>' : ''; }).join('') + '</select>'; else ctl = rb(u.r) + ' <small>(autonome)</small>'; }
      if (st === 3) ctl = i === 0 ? '<small>Ouvre le premier sujet</small>' : '<label><input type="checkbox" data-i="' + i + '"> Ici commence un nouveau sujet</label>';
      h += '<div class="gm-un" id="u' + i + '"><div class="t" lang="arc"><b>' + (i + 1) + '.</b> ' + GM.esc(short) + '</div>' + (st > 1 ? '<div>' + rb(u.r) + '</div>' : '') + ctl + '<div class="gm-w2 gm-note" id="w' + i + '"></div></div>';
    });
    h += '</div><div class="gm-row"><button class="gm-btn g" id="gm-ck" type="button">✔️ Vérifier</button><button class="gm-btn l" id="gm-bk" type="button">← Vers la liste</button></div><div id="gm-res"></div></div>'; main.innerHTML = h;
    GM.$('#gm-bk', main).onclick = home;
    GM.$('#gm-ck', main).onclick = function () {
      var good = 0, tot = 0;
      s.units.forEach(function (u, i) {
        var box = GM.$('#u' + i, main), inp = box.querySelector('[data-i]'), ok = null, why = '';
        if (st === 1) { var v = inp.value; ok = v === u.r; why = (ok ? '✅ ' : '❌ Réponse : ' + GM.ROLES[u.r] + '. ') + u.w; }
        if (st === 2 && u.a >= 0) { var v2 = inp.value === '' ? -9 : +inp.value; ok = v2 === u.a; why = (ok ? '✅ Exact. ' : '❌ Il porte sur le passage ' + (u.a + 1) + '. ') + u.w; }
        if (st === 3 && i > 0) { var on = inp.checked, should = s.topics.indexOf(i) >= 0; ok = on === should; why = ok ? (should ? '✅ Ici commence bien un nouveau sujet.' : '✅ On reste sur le même sujet.') : (should ? '❌ Ici commence un nouveau sujet.' : '❌ C’est encore le même sujet.'); }
        if (ok !== null) { tot++; if (ok) good++; box.className = 'gm-un ' + (ok ? 'ok' : 'bad'); GM.$('#w' + i, main).textContent = why; } Array.prototype.forEach.call(box.querySelectorAll('select,input'), function (x) { x.disabled = true; });
      });
      var pc = tot ? Math.round(good * 100 / tot) : 100, xp = Math.round(pc / 5); GM.snd(pc >= 70 ? 'win' : 'bad'); if (pc >= 70) GM.confetti(); GM.addXp(xp, 'mivne', GM.$('#gm-ck', main));
      var d = S.mv['s' + id] || {}; if (pc >= 60) { d[st === 1 ? 'a' : st === 2 ? 'b' : 'c'] = 1; S.mv['s' + id] = d; S.units['v' + id + '_' + st] = 1; } GM.save(); GM.hud();
      var r = GM.$('#gm-res', main); r.innerHTML = '<div class="gm-fb ' + (pc >= 70 ? 'ok' : 'bad') + '"><b>' + good + ' sur ' + tot + ' (' + pc + '%)</b> · +' + xp + ' points</div>';
      if (st === 3 || pc >= 0) { r.innerHTML += '<h3>Schéma de la souguia</h3><div class="gm-flow">' + s.units.map(function (u, i) { return rb(u.r) + (i < N - 1 ? ' ← ' : ''); }).join('') + '</div><p class="gm-note">' + GM.esc(s.flow) + '</p>'; }
      r.innerHTML += '<div class="gm-row" id="gm-end"></div>'; var end = GM.$('#gm-end', r);
      if (st < 3) { var n = GM.el('button', 'gm-btn g', 'Étape suivante →'); n.type = 'button'; n.onclick = function () { stage(id, st + 1); }; end.appendChild(n); } else { var i2 = M.indexOf(s), nx = M[i2 + 1]; if (nx) { var n2 = GM.el('button', 'gm-btn g', 'Encore une souguia ! →'); n2.type = 'button'; n2.onclick = function () { stage(nx.id, 1); }; end.appendChild(n2); } }
      var a = GM.el('a', 'gm-btn l', '📨 Défier un ami'); a.target = '_blank'; a.rel = 'noopener'; a.href = '#'; a.onclick = function () { a.href = GM.wa('J’ai obtenu ' + pc + ' à la structure de la souguia dans le Voyage dans la Guemara. À toi de jouer 😉\n' + GM.chLink('/limudim/gemara/mivne/', { t: 'mivne', id: id, st: st, s: pc })); GM.ev('gemara_challenge', { tool: 'mivne' }); }; end.appendChild(a);
      if (ch && ch.id === id && ch.st === st) { r.insertAdjacentHTML('afterbegin', '<p><b>' + (pc > ch.s ? 'Vous avez battu ' + GM.esc(ch.n || 'votre ami') + '! 🏆' : pc === ch.s ? 'Égalité 🤝' : GM.esc(ch.n || 'Votre ami') + ' vous devance (' + ch.s + ')') + '</b></p>'); ch = null; }
      r.scrollIntoView({ block: 'start' });
    };
  }
  GM.load('mivne').then(function (d) { M = d; ch = GM.chBanner(app, 'mivne'); if (ch && ch.id) return stage(ch.id, ch.st || 1); home(); });
})();
