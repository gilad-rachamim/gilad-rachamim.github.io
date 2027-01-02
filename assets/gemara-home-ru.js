/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'Слова на арамейском', 'Слова, которые повторяются на каждом листе, и язык ришоним.', /^r?m\d+u\d+$/], ['munachim', 'Термины сугии', 'Что делает каждое выражение в обсуждении.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'Пунктуация', 'Где кончается предложение и где начинается вопрос.', /^p\d+$/], ['mivne', 'Структура сугии', 'Вопрос, ответ и доказательство — и на что каждый отвечает.', /^v\d+_\d$/], ['rashei-tevot', 'Сокращения', 'Сокращения Гемары и комментаторов.', /^rt_/], ['rashi', 'Раши', 'Шрифт Раши, о чём он говорит и что делает.', /^ra_/], ['tosafot', 'Слова Тосафот', 'Распознавать вопрос, ответ, доказательство и опровержение.', /^ts_/], ['tosafot-mivne', 'Этапы Тосафот', 'Разобрать целый Тосафот по этапам.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ Мой путь</h2><p>Три этапа: начинающий, продвинутый и знаток. На каждом этапе изучают арамейские слова, термины сугии, пунктуацию и структуру. В конце каждого этапа экзамен из 20 вопросов, и тот, кто сдал (оценка 80), получает сертификат и может выбрать инструмент в подарок.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>Этап ' + st.k + ': ' + st.n + '</b> – слова, этапы ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' из ' + su[1] + ' ед. слов · ' +
        (ok ? '✅ Сдано с оценкой ' + ok.pc : open ? 'Экзамен открыт' : 'Экзамен открывается после половины единиц') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 К сертификату и подарку' : '🎓 К экзамену этапа ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 Маршрут: Гемара для начинающих</h2><p>Восемь станций в порядке учёбы.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' ед. пройдено' : 'Вы ещё не начали') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 Достижения</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>Дневная цель: ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' б.</p></div>';
    h += '<div class="gm-card"><h2>👥 Учимся вместе: хеврута из ешивы</h2><p>Отправляйте друзьям вызов: после каждой единицы есть кнопка «Бросить вызов другу». Он получает ссылку с вашим результатом, пытается обогнать вас и сразу видит, кто победил. Можно также пригласить всю группу в WhatsApp.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="Ваше прозвище (без полного имени)" aria-label="Прозвище" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 Пригласить группу в WhatsApp</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>Ваши последние вызовы</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · вы: ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">Нет регистрации и нет сервера: всё хранится только в вашем телефоне. Таблица состоит из вызовов, которые вы получили по ссылкам.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('Друзья из ешивы, есть бесплатная игра для изучения Гемары: арамейские слова, термины сугии, пунктуация и структура. Кто присоединится к хевруте? 📖\nhttps://hakelim.com/limudim/gemara/ru/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
