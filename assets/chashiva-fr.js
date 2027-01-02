// משחקי חשיבה (/kelim/chashiva/) – משותף לשלושת המשחקים:
// מחולל אקראי עם זרע (אותו לוח לכולם לפי התאריך), שמירה בטלפון, רצף ימים, שעון,
// וחלון "פתרתם!" עם תוצאה לשיתוף בלי ספוילר ובקשה חמה לעזור למיזם.
(function () {
  'use strict';
  var CH = window.CH = {};

  // ---------- שפה: לפי <html lang> (he ברירת מחדל). CH.t({he, en, fr, ru}) ----------
  var L = CH.L = ((document.documentElement && document.documentElement.lang) || 'he').slice(0, 2);
  CH.t = function (d) { return d[L] === undefined ? d.he : d[L]; };
  CH.plural = function (n, one, few, many) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };

  // ---------- אקראי עם זרע ----------
  function hash(s) { var h = 1779033703 ^ s.length; for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }; }
  CH.rng = function (seed) {
    var a = hash(String(seed))();
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  CH.shuffle = function (arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  // ---------- תאריך ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  CH.dateKey = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  CH.today = function () { return CH.dateKey(); };
  CH.shortDate = function () { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1); };
  // מספר האתגר: יום 1 = 10.11.2026, יום פתיחת המשחקים
  CH.dayNum = function () { var a = new Date(2026, 10, 10), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5) + 1; };

  // ---------- שמירה (בטלפון בלבד) ----------
  CH.load = function (game) { try { return JSON.parse(localStorage.getItem('chashiva-' + game) || '{}') || {}; } catch (e) { return {}; } };
  CH.save = function (game, obj) { try { localStorage.setItem('chashiva-' + game, JSON.stringify(obj)); } catch (e) {} };

  // ---------- רצף ימים ----------
  function streakOf(days) {
    var n = 0, d = new Date();
    if (!days[CH.dateKey(d)]) d.setDate(d.getDate() - 1); // עוד לא שיחקו היום – הרצף של אתמול עדיין חי
    while (days[CH.dateKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  CH.stats = function (game) {
    var s = CH.load(game), days = s.days || {};
    return { streak: streakOf(days), best: s.bestStreak || 0, solved: s.solved || 0, todaySec: days[CH.today()] || 0, doneToday: !!days[CH.today()] };
  };
  // רושם פתרון. daily=true – גם לרצף ולאתגר של היום
  CH.record = function (game, daily, sec, hints) {
    var s = CH.load(game);
    s.solved = (s.solved || 0) + 1;
    if (daily) {
      s.days = s.days || {};
      if (!s.days[CH.today()]) s.days[CH.today()] = Math.max(1, sec | 0);
      var keys = Object.keys(s.days).sort(); while (keys.length > 400) delete s.days[keys.shift()];
      s.bestStreak = Math.max(s.bestStreak || 0, streakOf(s.days));
    }
    CH.save(game, s);
    // רצף כללי: יום שבו נפתר לפחות אתגר יומי אחד
    if (daily) { var all = CH.load('all'); all.days = all.days || {}; all.days[CH.today()] = 1; CH.save('all', all); logDaily(game, hints); }
    return CH.stats(game);
  };
  CH.days = function (n) { return CH.t({he: n === 1 ? '1 jour' : n + ' jours', en: n === 1 ? '1 day' : n + ' days', fr: n === 1 ? '1 jour' : n + ' jours', ru: n + ' ' + CH.plural(n, 'день', 'дня', 'дней')}); };
  CH.allStreak =function () { return streakOf(CH.load('all').days || {}); };

  // ---------- האתגר השבועי: מטרה אחת משותפת לכל המשחקים, מתחלפת כל יום ראשון ----------
  // כולם מקבלים את אותה מטרה באותו שבוע. מי שמשלים מקבל תג לאוסף.
  var GOALS = [
    { id: 'five', icon: '⭐', t: CH.t({he: 'Réussir 5 défis du jour', en: 'Solve 5 daily challenges', fr: 'Réussir 5 défis du jour', ru: 'Решить 5 ежедневных заданий'}), n: 5, f: function (L) { return L.length; } },
    { id: 'games3', icon: '🎯', t: CH.t({he: 'Réussir le défi du jour dans 3 jeux différents', en: 'Solve the daily challenge in 3 different games', fr: 'Réussir le défi du jour dans 3 jeux différents', ru: 'Решить задание дня в 3 разных играх'}), n: 3, f: function (L) { return uniq(L, 'g'); } },
    { id: 'days4', icon: '📅', t: CH.t({he: 'Réussir un défi du jour 4 jours différents', en: 'Solve a daily challenge on 4 different days', fr: 'Réussir un défi du jour 4 jours différents', ru: 'Решать задание дня в 4 разных дня'}), n: 4, f: function (L) { return uniq(L, 'd'); } },
    { id: 'clean3', icon: '🧠', t: CH.t({he: 'Réussir 3 défis du jour sans aucun indice', en: 'Solve 3 daily challenges without a single hint', fr: 'Réussir 3 défis du jour sans aucun indice', ru: 'Решить 3 задания дня без единой подсказки'}), n: 3, f: function (L) { return L.filter(function (x) { return !x.h; }).length; } },
    // all4: ארבעת משחקי הפתרון (מילה, שחור ופתור, תשחצים, סודוקו). משחקי הלוח והקלפים נספרים בשאר המטרות
    { id: 'all4', icon: '🏆', t: CH.t({he: 'Réussir le défi du jour dans les quatre jeux de réflexion (mot, logimage, mots croisés, sudoku)', en: 'Solve the daily challenge in all four puzzle games (word, nonogram, crossword, Sudoku)', fr: 'Réussir le défi du jour dans les quatre jeux de réflexion (mot, logimage, mots croisés, sudoku)', ru: 'Решить задание дня во всех четырёх головоломках (слово, японский кроссворд, кроссворд, судоку)'}), n: 4, f: function (L) { return uniq(L.filter(function (x) { return PUZ[x.g]; }), 'g'); } }
  ];
  var PUZ = { mila: 1, nono: 1, tash: 1, sudoku: 1 }, DAILY = { blackjack: 1 };
  function uniq(L, k) { var o = {}; L.forEach(function (x) { o[x[k]] = 1; }); return Object.keys(o).length; }
  function sunday(d) { d = new Date(d || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  CH.week = function () {
    var s0 = sunday(), wk = CH.dateKey(s0), idx = Math.round((s0 - new Date(2026, 10, 8)) / 6048e5);
    var goal = GOALS[((idx % GOALS.length) + GOALS.length) % GOALS.length];
    var all = CH.load('all'), L = (all.log || []).filter(function (x) { return x.d >= wk; });
    var have = Math.min(goal.n, goal.f(L)), end = new Date(s0); end.setDate(end.getDate() + 6);
    var left = Math.round((end - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5) + 1;
    return { key: wk, goal: goal, have: have, done: have >= goal.n, left: left, badges: all.badges || {} };
  };
  // נקרא מתוך CH.record: רושם פתרון יומי ביומן ובודק אם המטרה של השבוע הושלמה עכשיו
  function logDaily(game, hints) {
    var all = CH.load('all'); all.log = all.log || [];
    if (!all.log.some(function (x) { return x.d === CH.today() && x.g === game; })) all.log.push({ d: CH.today(), g: game, h: hints ? 1 : 0 });
    while (all.log.length > 200) all.log.shift();
    CH.save('all', all);
    var w = CH.week();
    if (w.done && !w.badges[w.key]) { all = CH.load('all'); all.badges = all.badges || {}; all.badges[w.key] = w.goal.id; CH.save('all', all); CH.justEarned = w; CH.used('chashiva_week', 'badge', { goal: w.goal.id }); }
  }
  CH.badgeIcon = function (id) { var g = GOALS.filter(function (x) { return x.id === id; })[0]; return g ? g.icon : '🏅'; };
  CH.weekLine = function () {
    var w = CH.week();
    if (w.done) return CH.t({he: '🏅 Défi de la semaine réussi ! ' + w.goal.icon + ' ' + w.goal.t + '. Nouvel objectif dimanche.', en: '🏅 Weekly challenge done! ' + w.goal.icon + ' ' + w.goal.t + '. New goal on Sunday.', fr: '🏅 Défi de la semaine réussi\u202f! ' + w.goal.icon + ' ' + w.goal.t + '. Nouvel objectif dimanche.', ru: '🏅 Задание недели выполнено! ' + w.goal.icon + ' ' + w.goal.t + '. Новая цель в воскресенье.'});
    return CH.t({he: '🏅 Défi de la semaine : ' + w.goal.t + ' · ' + w.have + ' sur ' + w.goal.n + ' · ' + (w.left === 1 ? 'plus qu’un jour' : 'encore ' + w.left + ' jours'), en: '🏅 Weekly challenge: ' + w.goal.t + ' · ' + w.have + ' of ' + w.goal.n + ' · ' + (w.left === 1 ? '1 day left' : w.left + ' days left'), fr: '🏅 Défi de la semaine\u202f: ' + w.goal.t + ' · ' + w.have + ' sur ' + w.goal.n + ' · ' + (w.left === 1 ? 'plus qu’un jour' : 'encore ' + w.left + ' jours'), ru: '🏅 Задание недели: ' + w.goal.t + ' · ' + w.have + ' из ' + w.goal.n + ' · дней до конца: ' + w.left});
  };

  // ---------- שעון ----------
  CH.fmt = function (sec) { sec = sec | 0; var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + pad(s); };
  CH.clock = function (el) {
    var c = { sec: 0, on: false };
    setInterval(function () { if (c.on && !document.hidden) { c.sec++; if (el) el.textContent = CH.fmt(c.sec); } }, 1000);
    c.set = function (s) { c.sec = s | 0; if (el) el.textContent = CH.fmt(c.sec); };
    return c;
  };

  // ---------- מדידה ----------
  // רמז / בדיקה / גילוי: לכל היותר אירוע אחד בחצי דקה, כדי לא להציף את הנתונים
  var lastEv = {};
  CH.used = function (tool, how, extra) {
    if (/^(hint|check|reveal)$/.test(how)) { var k = tool + how, t = Date.now(); if (lastEv[k] && t - lastEv[k] < 30000) return; lastEv[k] = t; }
    if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {}));
  };

  // ---------- משחק עם חבר: קישור שפותח את אותו לוח בדיוק, עם התוצאה של מי ששלח ----------
  // הקישור נושא רק את מספר הלוח (זרע), את התוצאה ואת השם אם הוקלד. אין שרת: הכול בתוך הקישור.
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  CH.esc = esc;
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  CH.vsIn = (function () {
    try { var q = new URLSearchParams(location.search).get('vs'); if (!q) return null; var o = JSON.parse(b64d(q)); if (!o || !o.g || (typeof o.t !== 'number' && typeof o.z !== 'string')) return null; if (o.m) o.m = String(o.m).slice(0, 20); return o; } catch (e) { return null; }
  })();
  CH.vsActive = false;
  function tries(t) { return CH.t({he: t > 6 ? '✕' : t === 1 ? '1 essai' : t + ' essais', en: t > 6 ? '✕' : t === 1 ? '1 try' : t + ' tries', fr: t > 6 ? '✕' : t === 1 ? '1 essai' : t + ' essais', ru: t > 6 ? '✕' : t + ' ' + CH.plural(t, 'попытка', 'попытки', 'попыток')}); }
  function vsScore(o) { if (o.q === 'pts') return CH.t({he: 'a terminé avec ' + o.t + ' points', en: 'finished with ' + o.t + ' points', fr: 'a terminé avec ' + o.t + ' points', ru: '— счёт: ' + o.t}); return o.q === 'tries' ? (CH.t({he: o.t > 6 ? 'n’a pas été trouvé' : 'a été trouvé en ' + (o.t === 1 ? '1 essai' : '-' + o.t + ' essais'), en: o.t > 6 ? 'was not guessed' : 'was guessed in ' + tries(o.t), fr: o.t > 6 ? 'n’a pas été trouvé' : 'a été trouvé en ' + tries(o.t), ru: o.t > 6 ? '— не угадано' : '— угадано, попыток: ' + o.t})) : CH.t({he: 'a été résolu en ' + CH.fmt(o.t), en: 'was solved in ' + CH.fmt(o.t), fr: 'a été résolu en ' + CH.fmt(o.t), ru: '— решено за ' + CH.fmt(o.t)}); }
  CH.vsStart = function (tool, what) {
    var v = CH.vsIn, el = document.getElementById('ch-vsbanner'); CH.vsActive = true;
    if (el) { el.hidden = false; el.innerHTML = CH.t({he: '⚔️ <b>Défi lancé par ' + esc(v.m || 'un ami') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (avec indices)' : '') + '. ' + (v.q === 'pts' ? 'Ferez-vous mieux ?' : v.q === 'tries' ? (v.t > 6 ? 'Saurez-vous le trouver ?' : 'Y arriverez-vous en moins d’essais ?') : 'Serez-vous plus rapide ?'), en: '⚔️ <b>Challenge from ' + esc(v.m || 'a friend') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (with hints)' : '') + '. ' + (v.q === 'pts' ? 'Can you score more?' : v.q === 'tries' ? (v.t > 6 ? 'Can you guess it?' : 'Can you do it in fewer tries?') : 'Can you do it faster?'), fr: '⚔️ <b>' + (v.m ? 'Défi de ' + esc(v.m) : 'Défi d’un ami') + '</b>\u202f: ' + what + ' ' + vsScore(v) + (v.h ? ' (avec indices)' : '') + '. ' + (v.q === 'pts' ? 'Ferez-vous mieux\u202f?' : v.q === 'tries' ? (v.t > 6 ? 'Saurez-vous le trouver\u202f?' : 'Y arriverez-vous en moins d’essais\u202f?') : 'Serez-vous plus rapide\u202f?'), ru: '⚔️ <b>Вызов от ' + esc(v.m || 'друга') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (с подсказками)' : '') + '. ' + (v.q === 'pts' ? 'Сможете набрать больше?' : v.q === 'tries' ? (v.t > 6 ? 'Сможете угадать?' : 'Сможете за меньшее число попыток?') : 'Сможете быстрее?')}); }
    CH.used(tool, 'vs_open');
  };
  CH.vsReset = function () { CH.vsActive = false; var el = document.getElementById('ch-vsbanner'); if (el) el.hidden = true; };
  function vsResult(o) {
    var v = CH.vsIn; if (!o.vsMine || !CH.vsActive || !v) return '';
    var me = o.vsMine.t, them = v.t, nm = esc(v.m || CH.t({he: 'votre ami', en: 'your friend', fr: 'votre ami', ru: 'ваш друг'}));
    var show = function (t) { return o.vsMine.q === 'tries' ? tries(t) : o.vsMine.q === 'pts' ? CH.t({he: t + ' points', en: t + ' points', fr: t + ' points', ru: t + ' ' + CH.plural(t, 'очко', 'очка', 'очков')}) : CH.fmt(t); };
    // בנקודות: יותר = טוב. בזמן ובניסיונות: פחות = טוב
    if (o.vsMine.q === 'pts') { me = -me; them = -them; }
    var head = CH.t({he: me < them ? '🏆 Vous avez battu ' + nm + '!' : me === them ? '🤝 Égalité avec ' + nm + '!' : '💪 Cette fois, victoire de ' + nm + '.', en: me < them ? '🏆 You beat ' + nm + '!' : me === them ? '🤝 A tie with ' + nm + '!' : '💪 This time ' + nm + ' wins.', fr: me < them ? '🏆 Vous avez battu ' + nm + '\u202f!' : me === them ? '🤝 Égalité avec ' + nm + '\u202f!' : '💪 Cette fois, victoire de ' + nm + '.', ru: me < them ? '🏆 Вы победили! Соперник: ' + nm : me === them ? '🤝 Ничья! Соперник: ' + nm : '💪 В этот раз победа за соперником: ' + nm + '.'});
    if (o.vsMine.q === 'pts') { me = -me; them = -them; }
    CH.used(o.tool, 'vs_done', { win: (o.vsMine.q === 'pts' ? me > them : me < them) ? 1 : 0 });
    return '<div class="ch-vsres"><b>' + head + CH.t({he: '</b><span>Vous : ', en: '</b><span>You: ', fr: '</b><span>Vous\u202f: ', ru: '</b><span>Вы: '}) + show(me) + ' · ' + nm + ': ' + show(them) + '</span></div>';
  }
  function vsBox(o) {
    if (!o.vs) return '';
    var nm = ''; try { nm = localStorage.getItem('chashiva-name') || ''; } catch (e) {}
    return CH.t({he: '<div class="ch-vs"><b>⚔️ Défiez un ami sur exactement ' + o.vsWhat + '</b><span>Votre ami reçoit ' + o.vsWhat + ' et votre résultat, et voit à la fin qui a gagné.</span>', en: '<div class="ch-vs"><b>⚔️ Challenge a friend on exactly ' + o.vsWhat + '</b><span>Your friend gets ' + o.vsWhat + ' and your result, and at the end sees who won.</span>', fr: '<div class="ch-vs"><b>⚔️ Défiez un ami sur exactement ' + o.vsWhat + '</b><span>Votre ami reçoit ' + o.vsWhat + ' et votre résultat, et voit à la fin qui a gagné.</span>', ru: '<div class="ch-vs"><b>⚔️ Бросьте вызов другу: ' + o.vsWhat + ', точь-в-точь</b><span>Друг получит ' + o.vsWhat + ' и ваш результат, а в конце увидит, кто победил.</span>'}) +
      CH.t({he: '<input type="text" maxlength="20" placeholder="Votre prénom (facultatif)" value="' + esc(nm) + '" data-vs-name aria-label="Votre prénom">', en: '<input type="text" maxlength="20" placeholder="Your name (optional)" value="' + esc(nm) + '" data-vs-name aria-label="Your name">', fr: '<input type="text" maxlength="20" placeholder="Votre prénom (facultatif)" value="' + esc(nm) + '" data-vs-name aria-label="Votre prénom">', ru: '<input type="text" maxlength="20" placeholder="Ваше имя (необязательно)" value="' + esc(nm) + '" data-vs-name aria-label="Ваше имя">'}) +
      '<div class="actions"><a class="btn btn-gold" href="#" target="_blank" rel="noopener" data-vs-wa><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Envoyer le défi sur WhatsApp', en: ' Send the challenge on WhatsApp', fr: ' Envoyer le défi sur WhatsApp', ru: ' Отправить вызов в WhatsApp'}) + '</a><button class="btn btn-line" type="button" data-vs-copy>🔗 ' + CH.t({he: 'Copier le lien', en: 'Copy link', fr: 'Copier le lien', ru: 'Скопировать ссылку'}) + '</button></div></div>';
  }
  function vsWire(el, o) {
    var box = el.querySelector('.ch-vs'); if (!box) return;
    var inp = box.querySelector('[data-vs-name]');
    function msg() {
      var name = (inp.value || '').trim().slice(0, 20); try { localStorage.setItem('chashiva-name', name); } catch (e) {}
      var p = Object.assign({}, o.vs, o.vsMine); if (name) p.m = name;
      var link = location.origin + location.pathname + '?vs=' + b64e(JSON.stringify(p)) + '&utm_source=share&utm_medium=friend&utm_campaign=vs_' + o.vs.g;
      return o.vsMsg + '\n' + link;
    }
    box.querySelector('[data-vs-wa]').addEventListener('click', function () { this.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(msg()); CH.used(o.tool, 'vs_send', { how: 'wa' }); });
    box.querySelector('[data-vs-copy]').addEventListener('click', function () { var t = msg(); if (window.kelimCopy) window.kelimCopy(t, this, CH.t({he: 'Lien copié ✓ Collez-le à votre ami', en: 'Link copied ✓ Paste it to your friend', fr: 'Lien copié ✓ Collez-le à votre ami', ru: 'Ссылка скопирована ✓ Отправьте её другу'})); CH.used(o.tool, 'vs_send', { how: 'copy' }); });
  }

  // ---------- משחק לפי תורות בקישור (שחמט, דמקה, שש-בש) ----------
  // אותו מנגנון ?vs= כמו האתגר, רק שבמקום תוצאה הקישור נושא את מצב הלוח (z) אחרי המהלך.
  // החבר פותח, משחק את התור שלו, ושולח קישור בחזרה. אין שרת: הכול בתוך הקישור.
  CH.vsLink = function (p, tag) { return location.origin + location.pathname + '?vs=' + b64e(JSON.stringify(p)) + '&utm_source=share&utm_medium=friend&utm_campaign=turn_' + (tag || p.g); };
  CH.myName = function () { try { return localStorage.getItem('chashiva-name') || ''; } catch (e) { return ''; } };
  // o: {el, tool, p (האובייקט לקישור, בלי שם), msg(name) -> טקסט, title, sub}
  CH.turnSend = function (o) {
    var el = o.el; if (!el) return;
    el.innerHTML = '<div class="ch-vs ch-turn"><b>' + (o.title || CH.t({he: '📨 Au tour de votre ami', en: '📨 Now it’s your friend’s turn', fr: '📨 Au tour de votre ami', ru: '📨 Теперь ход друга'})) + '</b><span>' + (o.sub || CH.t({he: 'Envoyez-lui le plateau sur WhatsApp. Il joue son tour et vous renvoie un lien.', en: 'Send them the board on WhatsApp. They play their turn and send you a link back.', fr: 'Envoyez-lui le plateau sur WhatsApp. Il joue son tour et vous renvoie un lien.', ru: 'Отправьте другу доску в WhatsApp. Он сделает свой ход и пришлёт ссылку обратно.'})) + '</span>' +
      CH.t({he: '<input type="text" maxlength="20" placeholder="Votre prénom (facultatif)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Votre prénom">', en: '<input type="text" maxlength="20" placeholder="Your name (optional)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Your name">', fr: '<input type="text" maxlength="20" placeholder="Votre prénom (facultatif)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Votre prénom">', ru: '<input type="text" maxlength="20" placeholder="Ваше имя (необязательно)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Ваше имя">'}) +
      '<div class="actions"><a class="btn btn-gold" href="#" target="_blank" rel="noopener" data-vs-wa><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Envoyer mon tour sur WhatsApp', en: ' Send your move on WhatsApp', fr: ' Envoyer mon tour sur WhatsApp', ru: ' Отправить ход в WhatsApp'}) + '</a><button class="btn btn-line" type="button" data-vs-copy>🔗 ' + CH.t({he: 'Copier le lien', en: 'Copy link', fr: 'Copier le lien', ru: 'Скопировать ссылку'}) + '</button></div></div>';
    var inp = el.querySelector('[data-vs-name]');
    function msg() {
      var name = (inp.value || '').trim().slice(0, 20); try { localStorage.setItem('chashiva-name', name); } catch (e) {}
      var p = Object.assign({}, o.p); if (name) p.m = name;
      return o.msg(name) + '\n' + CH.vsLink(p);
    }
    CH.turnMsg = msg;
    el.querySelector('[data-vs-wa]').addEventListener('click', function () { this.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(msg()); CH.used(o.tool, 'turn_send', { how: 'wa' }); });
    el.querySelector('[data-vs-copy]').addEventListener('click', function () { var t = msg(); if (window.kelimCopy) window.kelimCopy(t, this, CH.t({he: 'Lien copié ✓ Collez-le à votre ami', en: 'Link copied ✓ Paste it to your friend', fr: 'Lien copié ✓ Collez-le à votre ami', ru: 'Ссылка скопирована ✓ Отправьте её другу'})); CH.used(o.tool, 'turn_send', { how: 'copy' }); });
  };
  // באנר למי שפתח תור מחבר
  CH.turnBanner = function (html) { var el = document.getElementById('ch-vsbanner'); if (el) { el.hidden = !html; el.innerHTML = html || ''; } };

  // ---------- חלון "פתרתם!" ----------
  // o: {tool, el, title, line, share, daily, next:[{label, fn}]}
  function weekBox(o) {
    var e = CH.justEarned; CH.justEarned = null;
    if (e) { o.share = (o.share || '') + CH.t({he: '\n🏅 J’ai réussi le défi de la semaine : ', en: '\n🏅 I completed the weekly challenge: ', fr: '\n🏅 J’ai réussi le défi de la semaine\u202f: ', ru: '\n🏅 Задание недели выполнено: '}) + e.goal.t; return '<div class="ch-badge-new"><b>' + e.goal.icon + CH.t({he: ' Défi de la semaine réussi !</b><span>', en: ' You completed the weekly challenge!</b><span>', fr: ' Défi de la semaine réussi\u202f!</b><span>', ru: ' Задание недели выполнено!</b><span>'}) + e.goal.t + CH.t({he: '. Le badge rejoint votre collection sur la page des jeux.</span></div>', en: '. The badge is now in your collection on the games page.</span></div>', fr: '. Le badge rejoint votre collection sur la page des jeux.</span></div>', ru: '. Значок добавлен в вашу коллекцию на странице игр.</span></div>'}); }
    return '<p class="ch-weekline">' + CH.weekLine() + '</p>';
  }
  CH.win = function (o) {
    var el = o.el; if (!el) return;
    var st = o.stats || {};
    var streakTxt = o.daily && st.streak ? CH.t({he: '<span>🔥 Série : <b>', en: '<span>🔥 Streak <b>', fr: '<span>🔥 Série\u202f: <b>', ru: '<span>🔥 Серия: <b>'}) + CH.days(st.streak) + '</b></span>' : '';
    el.innerHTML =
      '<div class="ch-win" role="status">' +
        '<h2>' + (o.title || CH.t({he: 'Résolu ! 🎉', en: 'Solved! 🎉', fr: 'Résolu\u202f! 🎉', ru: 'Решено! 🎉'})) + '</h2>' + vsResult(o) +
        '<div class="ch-pills">' + (o.line || '') + streakTxt + '</div>' +
        (o.daily ? weekBox(o) : '') +
        (o.extra || '') +
        '<div class="ch-next"></div>' + vsBox(o) +
        '<div class="ch-help"' + (L === 'he' ? '' : ' style="text-align:left"') + '>' +
          CH.t({he: '<b>Un instant, du fond du cœur 🙏</b>', en: '<b>One moment, from the heart 🙏</b>', fr: '<b>Un instant, du fond du cœur 🙏</b>', ru: '<b>Минутку, от всего сердца 🙏</b>'}) +
          CH.t({he: '<p>Les jeux ici sont gratuits et sans publicité. Je suis Gilad Rachamim, j’ai été blessé à Khan Younès, et je construis ce site seul, avec amour. Il me coûte aussi de l’argent chaque mois. Si vous avez aimé, voici deux façons d’aider :</p>', en: '<p>The games here are free and have no ads. I’m Gilad Rachamim, I was wounded in Khan Younis, and I build this site on my own, with love. It also costs me money every month. If you enjoyed it, here are two ways to help:</p>', fr: '<p>Les jeux ici sont gratuits et sans publicité. Je suis Gilad Rachamim, j’ai été blessé à Khan Younès, et je construis ce site seul, avec amour. Il me coûte aussi de l’argent chaque mois. Si vous avez aimé, voici deux façons d’aider\u202f:</p>', ru: '<p>Игры здесь бесплатные и без рекламы. Я Гилад Рахамим, был ранен в Хан-Юнисе, и делаю этот сайт сам, с любовью. Мне он тоже стоит денег каждый месяц. Если вам понравилось, есть два способа помочь:</p>'}) +
          CH.t({he: '<ol><li><b>L’envoyer à un ami</b> qui aime les jeux de réflexion. C’est ce qui aide le plus, et le résultat ne dévoile pas la solution.</li>', en: '<ol><li><b>Send it to one friend</b> who likes puzzles. That helps the most, and the result doesn’t give away the solution.</li>', fr: '<ol><li><b>L’envoyer à un ami</b> qui aime les jeux de réflexion. C’est ce qui aide le plus, et le résultat ne dévoile pas la solution.</li>', ru: '<ol><li><b>Отправить одному другу</b>, который любит головоломки. Это помогает больше всего, а результат не раскрывает решение.</li>'}) +
          CH.t({he: '<li>Si vous le souhaitez et le pouvez : <b>soutenir le projet</b>, quel que soit le montant.</li></ol>', en: '<li>If you wish and are able: <b>support the project</b>, any amount.</li></ol>', fr: '<li>Si vous le souhaitez et le pouvez\u202f: <b>soutenir le projet</b>, quel que soit le montant.</li></ol>', ru: '<li>Если хотите и можете: <b>поддержать проект</b> любой суммой.</li></ol>'}) +
          '<pre class="ch-res" dir="' + (L === 'he' ? 'rtl' : 'ltr" style="text-align:left') + '"></pre>' +
          '<div class="actions"><a class="btn btn-gold" href="#" data-share-tool="wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Envoyer à un ami sur WhatsApp', en: ' Send to a friend on WhatsApp', fr: ' Envoyer à un ami sur WhatsApp', ru: ' Отправить другу в WhatsApp'}) + '</a>' +
          CH.t({he: '<button class="btn btn-line" type="button" data-ch-give>💛 Soutenir le projet</button></div>', en: '<button class="btn btn-line" type="button" data-ch-give>💛 Support the project</button></div>', fr: '<button class="btn btn-line" type="button" data-ch-give>💛 Soutenir le projet</button></div>', ru: '<button class="btn btn-line" type="button" data-ch-give>💛 Поддержать проект</button></div>'}) +
          CH.t({he: '<div class="ch-give" hidden><p>Par Bit ou PayBox, au <b dir="ltr">058-404-9049</b>. Vous pouvez écrire « jeux » en commentaire, pour que je le sache et vous remercie.</p>', en: '<div class="ch-give" hidden><p>By Bit or PayBox, to <b dir="ltr">058-404-9049</b>. You can write “games” in the note, so I’ll know and can thank you.</p>', fr: '<div class="ch-give" hidden><p>Par Bit ou PayBox, au <b dir="ltr">058-404-9049</b>. Vous pouvez écrire «\u00a0jeux\u00a0» en commentaire, pour que je le sache et vous remercie.</p>', ru: '<div class="ch-give" hidden><p>Через Bit или PayBox на номер <b dir="ltr">058-404-9049</b>. В примечании можно написать «игры», чтобы я знал и мог вас поблагодарить.</p>'}) +
          CH.t({he: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copier le numéro</button> ', en: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copy the number</button> ', fr: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copier le numéro</button> ', ru: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Скопировать номер</button> '}) +
          CH.t({he: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Carte / PayPal</a> ', en: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Card / PayPal</a> ', fr: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Carte / PayPal</a> ', ru: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Карта / PayPal</a> '}) +
          CH.t({he: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">D’autres façons d’aider (en hébreu)</a></div>', en: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">More ways to help (Hebrew)</a></div>', fr: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">D’autres façons d’aider (en hébreu)</a></div>', ru: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">Другие способы помочь (иврит)</a></div>'}) +
        '</div>' +
      '</div>';
    el.querySelector('.ch-res').textContent = o.share || '';
    var wl = document.getElementById('ch-weekline'); if (wl) wl.textContent = CH.weekLine();
    el.querySelector('[data-share-tool]').setAttribute('data-text', o.share || CH.t({he: 'Jeux de réflexion gratuits', en: 'Free brain games', fr: 'Jeux de réflexion gratuits', ru: 'Бесплатные логические игры'}));
    var nx = el.querySelector('.ch-next');
    (o.next || []).forEach(function (n, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (i ? 'btn-line' : 'btn-gold'); b.textContent = n.label;
      b.onclick = function () { el.innerHTML = ''; CH.vsReset(); n.fn(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      nx.appendChild(b);
    });
    vsWire(el, o); CH.vsActive = false;
    el.querySelector('[data-ch-give]').onclick = function () { el.querySelector('.ch-give').hidden = false; CH.used(o.tool, 'give_open'); };
    el.querySelector('[data-share-tool]').addEventListener('click', function () { CH.used(o.tool, 'share_result', { daily: o.daily ? 1 : 0 }); });
    setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250);
  };

  // ---------- שורת האתגר השבועי בכל משחק ----------
  var wl0 = document.getElementById('ch-weekline'); if (wl0) wl0.textContent = CH.weekLine();

  // ---------- דף התחום: האתגר השבועי ואוסף התגים ----------
  var wb = document.getElementById('ch-week');
  if (wb) {
    var w = CH.week(), keys = Object.keys(w.badges).sort().reverse();
    var pct = Math.round(w.have / w.goal.n * 100);
    var shareTxt = (CH.t({he: 'J’ai réussi le défi de la semaine des jeux de réflexion : ', en: 'I completed the weekly challenge in the brain games: ', fr: 'J’ai réussi le défi de la semaine des jeux de réflexion\u202f: ', ru: 'Задание недели в логических играх выполнено: '}) + w.goal.t + ' ' + w.goal.icon + CH.t({he: ' Vous me rejoignez ?', en: ' Will you join me?', fr: ' Vous me rejoignez\u202f?', ru: ' Присоединяйтесь!'})).replace(/"/g, '&quot;');
    wb.innerHTML = '<div class="ch-weekcard' + (w.done ? ' done' : '') + '"><div class="ic">' + w.goal.icon + '</div><div><b>' + w.goal.t + '</b>' +
      '<div class="ch-meter"><i style="width:' + pct + '%"></i></div>' +
      '<span>' + (CH.t({he: w.done ? '✓ Réussi ! Votre badge est dans la collection ci-dessous. Nouvel objectif dimanche.' : w.have + ' sur ' + w.goal.n + ' · ' + (w.left === 1 ? 'plus qu’un jour' : 'encore ' + w.left + ' jours'), en: w.done ? '✓ Done! Your badge is in the collection below. New goal on Sunday.' : w.have + ' of ' + w.goal.n + ' · ' + (w.left === 1 ? '1 day left' : w.left + ' days left'), fr: w.done ? '✓ Réussi\u202f! Votre badge est dans la collection ci-dessous. Nouvel objectif dimanche.' : w.have + ' sur ' + w.goal.n + ' · ' + (w.left === 1 ? 'plus qu’un jour' : 'encore ' + w.left + ' jours'), ru: w.done ? '✓ Выполнено! Ваш значок в коллекции ниже. Новая цель в воскресенье.' : w.have + ' из ' + w.goal.n + ' · дней до конца: ' + w.left})) + '</span></div></div>' +
      CH.t({he: '<div class="ch-badges"><b>Votre collection de badges</b>', en: '<div class="ch-badges"><b>Your badge collection</b>', fr: '<div class="ch-badges"><b>Votre collection de badges</b>', ru: '<div class="ch-badges"><b>Ваши значки</b>'}) + (keys.length ? '<div>' + keys.slice(0, 24).map(function (k) { var d = k.split('-'); return CH.t({he: '<span title="Semaine du ', en: '<span title="Week of ', fr: '<span title="Semaine du ', ru: '<span title="Неделя с '}) + (+d[2]) + '.' + (+d[1]) + '">' + CH.badgeIcon(w.badges[k]) + '<small>' + (+d[2]) + '.' + (+d[1]) + '</small></span>'; }).join('') + '</div>' : CH.t({he: '<p class="ch-hint">Pas encore de badge. Réussissez le défi de la semaine et le premier arrivera ici.</p>', en: '<p class="ch-hint">No badges yet. Complete the weekly challenge and your first badge appears here.</p>', fr: '<p class="ch-hint">Pas encore de badge. Réussissez le défi de la semaine et le premier arrivera ici.</p>', ru: '<p class="ch-hint">Значков пока нет. Выполните задание недели, и первый появится здесь.</p>'})) + '</div>' +
      (w.done ? '<div class="actions"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="' + shareTxt + '" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Le dire aux amis', en: ' Tell your friends', fr: ' Le dire aux amis', ru: ' Рассказать друзьям'}) + '</a></div>' : '');
  }

  // ---------- דף התחום: ההתקדמות שלכם ----------
  var box = document.getElementById('ch-progress');
  if (box) {
    var games = [['mila', CH.t({he: 'Mot du jour', en: 'Word of the day', fr: 'Mot du jour', ru: 'Слово дня'}), '/kelim/chashiva/mila/'], ['nono', CH.t({he: 'Logimage', en: 'Nonogram', fr: 'Logimage', ru: 'Японский кроссворд'}), '/kelim/chashiva/shachor/'], ['tash', CH.t({he: 'Mots croisés', en: 'Crosswords', fr: 'Mots croisés', ru: 'Кроссворды'}), '/kelim/chashiva/tashchetz/'], ['sudoku', CH.t({he: 'Sudoku', en: 'Sudoku', fr: 'Sudoku', ru: 'Судоку'}), '/kelim/chashiva/sudoku/'],
      ['shachmat', CH.t({he: 'Échecs', en: 'Chess', fr: 'Échecs', ru: 'Шахматы'}), '/kelim/chashiva/shachmat/'], ['damka', CH.t({he: 'Dames', en: 'Checkers', fr: 'Dames', ru: 'Шашки'}), '/kelim/chashiva/damka/'], ['shesh', CH.t({he: 'Backgammon', en: 'Backgammon', fr: 'Backgammon', ru: 'Нарды'}), '/kelim/chashiva/shesh-besh/'], ['chidon', CH.t({he: 'Quiz et culture générale', en: 'Quiz and trivia', fr: 'Quiz et culture générale', ru: 'Викторина'}), '/kelim/chashiva/chidon/'],
      ['blackjack', CH.t({he: 'Blackjack', en: 'Blackjack', fr: 'Blackjack', ru: 'Блэкджек'}), '/kelim/chashiva/blackjack/'], ['reviiot', CH.t({he: 'Jeu des quatre', en: 'Quartets', fr: 'Jeu des quatre', ru: 'Четвёрки'}), '/kelim/chashiva/reviiot/'], ['yaniv', CH.t({he: 'Yaniv', en: 'Yaniv', fr: 'Yaniv', ru: 'Янив'}), '/kelim/chashiva/yaniv/'], ['avanim', CH.t({he: 'Rami à tuiles', en: 'Rummy tiles', fr: 'Rami à tuiles', ru: 'Руммикуб'}), '/kelim/chashiva/avanim/'], ['poker', CH.t({he: 'Poker', en: 'Poker', fr: 'Poker', ru: 'Покер'}), '/kelim/chashiva/poker/']];
    var any = false;
    box.innerHTML = '<div class="ch-prog">' + games.map(function (g) {
      var s = CH.stats(g[0]); if (s.solved) any = true;
      var duel = !PUZ[g[0]] && !DAILY[g[0]];
      return '<a href="' + g[2] + (duel ? '' : '#daily') + '"><b>' + g[1] + '</b><span>' + (CH.t({he: duel ? (s.doneToday ? '✓ Vous avez gagné aujourd’hui' : '⭐ Une victoire aujourd’hui compte pour le défi de la semaine') : (s.doneToday ? '✓ Défi du jour réussi' : '⭐ Le défi du jour vous attend'), en: duel ? (s.doneToday ? '✓ You won today' : '⭐ A win today counts toward the weekly challenge') : (s.doneToday ? '✓ Today’s challenge solved' : '⭐ Today’s challenge is waiting'), fr: duel ? (s.doneToday ? '✓ Vous avez gagné aujourd’hui' : '⭐ Une victoire aujourd’hui compte pour le défi de la semaine') : (s.doneToday ? '✓ Défi du jour réussi' : '⭐ Le défi du jour vous attend'), ru: duel ? (s.doneToday ? '✓ Сегодня вы победили' : '⭐ Сегодняшняя победа засчитается в задание недели') : (s.doneToday ? '✓ Задание дня решено' : '⭐ Задание дня ждёт')})) + '</span>' +
        CH.t({he: '<span>🔥 Série ' + s.streak + ' · ' + (duel ? 'victoires : ' : 'réussis : ') + s.solved + '</span></a>', en: '<span>🔥 Streak ' + s.streak + ' · ' + (duel ? 'wins ' : 'solved ') + s.solved + '</span></a>', fr: '<span>🔥 Série ' + s.streak + ' · ' + (duel ? 'victoires\u202f: ' : 'réussis\u202f: ') + s.solved + '</span></a>', ru: '<span>🔥 Серия: ' + s.streak + ' · ' + (duel ? 'побед: ' : 'решено: ') + s.solved + '</span></a>'});
    }).join('') + '</div>' + (any ? '' : CH.t({he: '<p class="ch-hint">Vous n’avez pas encore joué ici. La progression reste sur ce téléphone, sans inscription.</p>', en: '<p class="ch-hint">You haven’t played here yet. Progress is saved on this phone only, with no sign-up.</p>', fr: '<p class="ch-hint">Vous n’avez pas encore joué ici. La progression reste sur ce téléphone, sans inscription.</p>', ru: '<p class="ch-hint">Вы здесь ещё не играли. Прогресс хранится только в этом телефоне, без регистрации.</p>'}));
  }
})();
