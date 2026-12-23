/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'Aramaic words', 'The words that return on every page, plus the language of the Rishonim.', /^r?m\d+u\d+$/], ['munachim', 'Sugya terms', 'What each expression does in the discussion.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'Punctuation', 'Where a sentence ends and where a question begins.', /^p\d+$/], ['mivne', 'Sugya structure', 'Question, answer and proof, and what each one responds to.', /^v\d+_\d$/], ['rashei-tevot', 'Abbreviations', 'The abbreviations of the Gemara and the commentators.', /^rt_/], ['rashi', 'Rashi', 'Rashi script, what he is talking about and what he is doing.', /^ra_/], ['tosafot', 'Tosafot words', 'Spot a question, answer, proof and rejection.', /^ts_/], ['tosafot-mivne', 'Steps of Tosafot', 'Break a whole Tosafot into steps.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ My journey</h2><p>Three stages: beginner, advanced and expert. In each stage you learn Aramaic words, sugya terms, punctuation and structure. Each stage ends with a 20-question test, and if you pass (score 80) you get a certificate and can choose a tool as a gift.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>Stage ' + st.k + ': ' + st.n + '</b> – words, stages ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' of ' + su[1] + ' word units · ' +
        (ok ? '✅ You passed with ' + ok.pc : open ? 'The test is open' : 'The test opens after half of the units') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 Certificate and gift' : '🎓 Take the test for stage ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 The track: Gemara for beginners</h2><p>Eight stations in study order.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' units completed' : 'Not started yet') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 Achievements</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>Daily goal: ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' points</p></div>';
    h += '<div class="gm-card"><h2>👥 Learn together with a chavruta from yeshiva</h2><p>Send friends a challenge: after each unit there is a “Challenge a friend” button. They get a link with your score, try to beat you, and see right away who won. You can also invite the whole group on WhatsApp.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="Your nickname (no full name)" aria-label="Nickname" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 Invite a group on WhatsApp</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>Your latest challenges</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · You: ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">No sign-up and no server: everything is saved only on your phone. The table is built from challenges you received through links.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('Friends from yeshiva, there is a free game for learning Gemara: Aramaic words, sugya terms, punctuation and structure. Who is joining the chavruta? 📖\nhttps://hakelim.com/limudim/gemara/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
