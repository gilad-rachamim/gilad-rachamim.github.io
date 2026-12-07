/* מסע הגמרא – דף הבית: מפת מסע, הישגים, לומדים יחד, מבחנים */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  function lvDone(l) { var n = 0; for (var u = 0; u < 4; u++) if (S.units['m' + l + 'u' + u]) n++; return n; }
  function stageUnits(st) { var n = 0, t = 0; for (var l = st.w[0]; l <= st.w[1]; l++) { n += lvDone(l); t += 4; } return [n, t]; }
  var STATIONS = [['milim', 'מילים בארמית', 'המילים שחוזרות בכל דף, וגם לשון הראשונים.', /^r?m\d+u\d+$/], ['munachim', 'מונחי הסוגיה', 'מה עושה כל ביטוי בדיון.', /^t(sheela|kushya|teruts|raya|mekor|mach|maskana|mivne)$/], ['pisuk', 'פיסוק', 'איפה נגמר משפט ואיפה מתחילה שאלה.', /^p\d+$/], ['mivne', 'מבנה הסוגיה', 'קושיה, תירוץ וראיה, ועל מה כל אחד עונה.', /^v\d+_\d$/], ['rashei-tevot', 'ראשי תיבות', 'הקיצורים של הגמרא והמפרשים.', /^rt_/], ['rashi', 'רש"י', 'כתב רש"י, על מה הוא מדבר ומה הוא עושה.', /^ra_/], ['tosafot', 'מילות תוספות', 'לזהות קושיא, תירוץ, ראיה ודחייה.', /^ts_/], ['tosafot-mivne', 'שלבי תוספות', 'לפרק תוספות שלם לשלבים.', /^tz_/]];
  function count(re) { return Object.keys(S.units).filter(function (k) { return re.test(k) && S.units[k]; }).length; }
  function home() {
    var h = '<div class="gm-card"><h2>🗺️ המסע שלי</h2><p>שלושה שלבים: מתחיל, מתקדם ובקיא. בכל שלב לומדים מילים בארמית, מונחי סוגיה, פיסוק ומבנה. בסוף כל שלב מבחן של 20 שאלות, ומי שעובר (ציון 80) מקבל תעודה ויכול לבחור כלי במתנה.</p>';
    GM.STAGES.forEach(function (st) {
      var su = stageUnits(st), pc = Math.round(su[0] * 100 / su[1]), ok = S.ex[st.k], open = pc >= 50;
      h += '<div class="gm-un' + (ok ? ' ok' : '') + '"><b>שלב ' + st.k + ': ' + st.n + '</b> – מילים, שלבים ' + st.w[0] + '–' + st.w[1] + '<div class="gm-bar"><i style="width:' + pc + '%"></i></div>' + su[0] + ' מתוך ' + su[1] + ' יחידות מילים · ' +
        (ok ? '✅ עברתם בציון ' + ok.pc : open ? 'המבחן פתוח' : 'המבחן נפתח אחרי חצי מהיחידות') + '<div class="gm-row"><button type="button" class="gm-btn' + (open ? ' g' : ' l') + '" data-ex="' + st.k + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' + (ok ? '📜 לתעודה ולמתנה' : '🎓 למבחן שלב ' + st.n) + '</button></div></div>';
    });
    h += '</div><div class="gm-card"><h2>🧭 המסלול: גמרא למתחילים</h2><p>שמונה תחנות לפי סדר הלימוד.</p>' + STATIONS.map(function (x, i) { var n = count(x[3]); return '<div class="gm-un' + (n ? ' ok' : '') + '"><b>' + (i + 1) + '. <a href="/limudim/gemara/' + x[0] + '/">' + x[1] + '</a></b><div>' + x[2] + '</div><small>' + (n ? '✅ ' + n + ' יחידות הושלמו' : 'עוד לא התחלתם') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="gm-card"><h2>🏆 הישגים</h2><div class="gm-ach">' + GM.ACH.map(function (a) { return '<span class="' + (S.ach[a[0]] ? '' : 'off') + '">' + a[1] + ' ' + a[2] + '</span>'; }).join('') + '</div><p>יעד יומי: ' + [20, 30, 50, 100].map(function (g) { return '<button type="button" class="gm-tab" data-goal="' + g + '" aria-pressed="' + (S.goal === g) + '">' + g + '</button>'; }).join(' ') + ' נקודות</p></div>';
    h += '<div class="gm-card"><h2>👥 לומדים יחד, חברותא מהישיבה</h2><p>שלחו חברים לאתגר: אחרי כל יחידה יש כפתור "לאתגר חבר". הוא מקבל קישור עם התוצאה שלכם, מנסה לעקוף אתכם, ורואה מיד מי ניצח. אפשר גם להזמין את כל הקבוצה בווטסאפ.</p><p><input class="gm-in" id="gm-nick" maxlength="20" placeholder="הכינוי שלכם (בלי שם מלא)" aria-label="כינוי" value="' + GM.esc(S.nick) + '"></p><div class="gm-row"><a class="gm-btn g" id="gm-inv" target="_blank" rel="noopener" href="#">📨 להזמין קבוצה בווטסאפ</a></div>';
    var recent = (S.ch || []).slice(-6).reverse(); if (recent.length) h += '<h3>האתגרים האחרונים שלכם</h3><ul>' + recent.map(function (c) { return '<li>' + GM.esc(c.n) + ': ' + c.s + ' · אתם: ' + c.me + ' ' + (c.me > c.s ? '🏆' : c.me === c.s ? '🤝' : '💪') + '</li>'; }).join('') + '</ul>';
    h += '<p class="gm-note">אין הרשמה ואין שרת: הכול נשמר רק בטלפון שלכם. הטבלה מורכבת מאתגרים שקיבלתם בקישורים.</p></div>';
    main.innerHTML = h;
    Array.prototype.forEach.call(main.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { var st = GM.STAGES[+b.getAttribute('data-ex') - 1]; if (S.ex[st.k]) GM.cert(main, st, S.ex[st.k].pc, home); else GM.exam(main, st, home); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(main.querySelectorAll('[data-goal]'), function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-goal'); GM.save(); GM.hud(); home(); }; });
    var nk = GM.$('#gm-nick', main); nk.onchange = function () { S.nick = nk.value.trim().slice(0, 20); GM.save(); };
    var inv = GM.$('#gm-inv', main); inv.onclick = function () { inv.href = GM.wa('חברים מהישיבה, יש משחק חינם ללימוד גמרא: מילים בארמית, מונחי סוגיה, פיסוק ומבנה. מי מצטרף לחברותא? 📖\nhttps://hakelim.com/limudim/gemara/?utm_source=whatsapp&utm_medium=share&utm_campaign=gemara_group'); GM.ev('gemara_invite', {}); };
  }
  home();
})();
