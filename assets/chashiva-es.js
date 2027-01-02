// משחקי חשיבה (/kelim/chashiva/) – משותף לשלושת המשחקים:
// מחולל אקראי עם זרע (אותו לוח לכולם לפי התאריך), שמירה בטלפון, רצף ימים, שעון,
// וחלון "פתרתם!" עם תוצאה לשיתוף בלי ספוילר ובקשה חמה לעזור למיזם.
(function () {
  'use strict';
  var CH = window.CH = {};

  // ---------- שפה: לפי <html lang> (he ברירת מחדל). CH.t({he, en, es, ru}) ----------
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
  CH.days = function (n) { return CH.t({he: n === 1 ? '1 día' : n + ' días', en: n === 1 ? '1 day' : n + ' days', es: n === 1 ? '1 día' : n + ' días', ru: n + ' ' + CH.plural(n, 'день', 'дня', 'дней')}); };
  CH.allStreak =function () { return streakOf(CH.load('all').days || {}); };

  // ---------- האתגר השבועי: מטרה אחת משותפת לכל המשחקים, מתחלפת כל יום ראשון ----------
  // כולם מקבלים את אותה מטרה באותו שבוע. מי שמשלים מקבל תג לאוסף.
  var GOALS = [
    { id: 'five', icon: '⭐', t: CH.t({he: 'Resolver 5 retos del día', en: 'Solve 5 daily challenges', es: 'Resolver 5 retos del día', ru: 'Решить 5 ежедневных заданий'}), n: 5, f: function (L) { return L.length; } },
    { id: 'games3', icon: '🎯', t: CH.t({he: 'Resolver el reto del día en 3 juegos distintos', en: 'Solve the daily challenge in 3 different games', es: 'Resolver el reto del día en 3 juegos distintos', ru: 'Решить задание дня в 3 разных играх'}), n: 3, f: function (L) { return uniq(L, 'g'); } },
    { id: 'days4', icon: '📅', t: CH.t({he: 'Resolver un reto del día en 4 días distintos', en: 'Solve a daily challenge on 4 different days', es: 'Resolver un reto del día en 4 días distintos', ru: 'Решать задание дня в 4 разных дня'}), n: 4, f: function (L) { return uniq(L, 'd'); } },
    { id: 'clean3', icon: '🧠', t: CH.t({he: 'Resolver 3 retos del día sin ninguna pista', en: 'Solve 3 daily challenges without a single hint', es: 'Resolver 3 retos del día sin ninguna pista', ru: 'Решить 3 задания дня без единой подсказки'}), n: 3, f: function (L) { return L.filter(function (x) { return !x.h; }).length; } },
    // all4: ארבעת משחקי הפתרון (מילה, שחור ופתור, תשחצים, סודוקו). משחקי הלוח והקלפים נספרים בשאר המטרות
    { id: 'all4', icon: '🏆', t: CH.t({he: 'Resolver el reto del día en los cuatro juegos de ingenio (palabra, nonograma, crucigrama, sudoku)', en: 'Solve the daily challenge in all four puzzle games (word, nonogram, crossword, Sudoku)', es: 'Resolver el reto del día en los cuatro juegos de ingenio (palabra, nonograma, crucigrama, sudoku)', ru: 'Решить задание дня во всех четырёх головоломках (слово, японский кроссворд, кроссворд, судоку)'}), n: 4, f: function (L) { return uniq(L.filter(function (x) { return PUZ[x.g]; }), 'g'); } }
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
    if (w.done) return CH.t({he: '🏅 ¡Reto de la semana superado! ' + w.goal.icon + ' ' + w.goal.t + '. Nuevo objetivo el domingo.', en: '🏅 Weekly challenge done! ' + w.goal.icon + ' ' + w.goal.t + '. New goal on Sunday.', es: '🏅 ¡Reto de la semana superado! ' + w.goal.icon + ' ' + w.goal.t + '. Nuevo objetivo el domingo.', ru: '🏅 Задание недели выполнено! ' + w.goal.icon + ' ' + w.goal.t + '. Новая цель в воскресенье.'});
    return CH.t({he: '🏅 Reto de la semana: ' + w.goal.t + ' · ' + w.have + ' de ' + w.goal.n + ' · ' + (w.left === 1 ? 'queda 1 día' : 'quedan ' + w.left + ' días'), en: '🏅 Weekly challenge: ' + w.goal.t + ' · ' + w.have + ' of ' + w.goal.n + ' · ' + (w.left === 1 ? '1 day left' : w.left + ' days left'), es: '🏅 Reto de la semana: ' + w.goal.t + ' · ' + w.have + ' de ' + w.goal.n + ' · ' + (w.left === 1 ? 'queda 1 día' : 'quedan ' + w.left + ' días'), ru: '🏅 Задание недели: ' + w.goal.t + ' · ' + w.have + ' из ' + w.goal.n + ' · дней до конца: ' + w.left});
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
  function tries(t) { return CH.t({he: t > 6 ? '✕' : t === 1 ? '1 intento' : t + ' intentos', en: t > 6 ? '✕' : t === 1 ? '1 try' : t + ' tries', es: t > 6 ? '✕' : t === 1 ? '1 intento' : t + ' intentos', ru: t > 6 ? '✕' : t + ' ' + CH.plural(t, 'попытка', 'попытки', 'попыток')}); }
  function vsScore(o) { if (o.q === 'pts') return CH.t({he: 'terminó con ' + o.t + ' puntos', en: 'finished with ' + o.t + ' points', es: 'terminó con ' + o.t + ' puntos', ru: '— счёт: ' + o.t}); return o.q === 'tries' ? (CH.t({he: o.t > 6 ? 'no se adivinó' : 'se adivinó en ' + tries(o.t), en: o.t > 6 ? 'was not guessed' : 'was guessed in ' + tries(o.t), es: o.t > 6 ? 'no se adivinó' : 'se adivinó en ' + tries(o.t), ru: o.t > 6 ? '— не угадано' : '— угадано, попыток: ' + o.t})) : CH.t({he: 'se resolvió en ' + CH.fmt(o.t), en: 'was solved in ' + CH.fmt(o.t), es: 'se resolvió en ' + CH.fmt(o.t), ru: '— решено за ' + CH.fmt(o.t)}); }
  CH.vsStart = function (tool, what) {
    var v = CH.vsIn, el = document.getElementById('ch-vsbanner'); CH.vsActive = true;
    if (el) { el.hidden = false; el.innerHTML = CH.t({he: '⚔️ <b>' + (v.m ? 'Reto de ' + esc(v.m) : 'Reto de un amigo') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (con pistas)' : '') + '. ' + (v.q === 'pts' ? '¿Logrará más puntos?' : v.q === 'tries' ? (v.t > 6 ? '¿Podrá adivinarlo?' : '¿Lo logrará en menos intentos?') : '¿Será usted más rápido?'), en: '⚔️ <b>Challenge from ' + esc(v.m || 'a friend') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (with hints)' : '') + '. ' + (v.q === 'pts' ? 'Can you score more?' : v.q === 'tries' ? (v.t > 6 ? 'Can you guess it?' : 'Can you do it in fewer tries?') : 'Can you do it faster?'), es: '⚔️ <b>' + (v.m ? 'Reto de ' + esc(v.m) : 'Reto de un amigo') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (con pistas)' : '') + '. ' + (v.q === 'pts' ? '¿Logrará más puntos?' : v.q === 'tries' ? (v.t > 6 ? '¿Podrá adivinarlo?' : '¿Lo logrará en menos intentos?') : '¿Será usted más rápido?'), ru: '⚔️ <b>Вызов от ' + esc(v.m || 'друга') + '</b>: ' + what + ' ' + vsScore(v) + (v.h ? ' (с подсказками)' : '') + '. ' + (v.q === 'pts' ? 'Сможете набрать больше?' : v.q === 'tries' ? (v.t > 6 ? 'Сможете угадать?' : 'Сможете за меньшее число попыток?') : 'Сможете быстрее?')}); }
    CH.used(tool, 'vs_open');
  };
  CH.vsReset = function () { CH.vsActive = false; var el = document.getElementById('ch-vsbanner'); if (el) el.hidden = true; };
  function vsResult(o) {
    var v = CH.vsIn; if (!o.vsMine || !CH.vsActive || !v) return '';
    var me = o.vsMine.t, them = v.t, nm = esc(v.m || CH.t({he: 'su amigo', en: 'your friend', es: 'su amigo', ru: 'ваш друг'}));
    var show = function (t) { return o.vsMine.q === 'tries' ? tries(t) : o.vsMine.q === 'pts' ? CH.t({he: t + ' puntos', en: t + ' points', es: t + ' puntos', ru: t + ' ' + CH.plural(t, 'очко', 'очка', 'очков')}) : CH.fmt(t); };
    // בנקודות: יותר = טוב. בזמן ובניסיונות: פחות = טוב
    if (o.vsMine.q === 'pts') { me = -me; them = -them; }
    var head = CH.t({he: me < them ? '🏆 ¡Le ganó a ' + nm + '!' : me === them ? '🤝 ¡Empate con ' + nm + '!' : '💪 Esta vez gana ' + nm + '.', en: me < them ? '🏆 You beat ' + nm + '!' : me === them ? '🤝 A tie with ' + nm + '!' : '💪 This time ' + nm + ' wins.', es: me < them ? '🏆 ¡Le ganó a ' + nm + '!' : me === them ? '🤝 ¡Empate con ' + nm + '!' : '💪 Esta vez gana ' + nm + '.', ru: me < them ? '🏆 Вы победили! Соперник: ' + nm : me === them ? '🤝 Ничья! Соперник: ' + nm : '💪 В этот раз победа за соперником: ' + nm + '.'});
    if (o.vsMine.q === 'pts') { me = -me; them = -them; }
    CH.used(o.tool, 'vs_done', { win: (o.vsMine.q === 'pts' ? me > them : me < them) ? 1 : 0 });
    return '<div class="ch-vsres"><b>' + head + CH.t({he: '</b><span>Usted: ', en: '</b><span>You: ', es: '</b><span>Usted: ', ru: '</b><span>Вы: '}) + show(me) + ' · ' + nm + ': ' + show(them) + '</span></div>';
  }
  function vsBox(o) {
    if (!o.vs) return '';
    var nm = ''; try { nm = localStorage.getItem('chashiva-name') || ''; } catch (e) {}
    return CH.t({he: '<div class="ch-vs"><b>⚔️ Rete a un amigo con exactamente ' + o.vsWhat + '</b><span>Su amigo recibe ' + o.vsWhat + ' y su resultado, y al final ve quién ganó.</span>', en: '<div class="ch-vs"><b>⚔️ Challenge a friend on exactly ' + o.vsWhat + '</b><span>Your friend gets ' + o.vsWhat + ' and your result, and at the end sees who won.</span>', es: '<div class="ch-vs"><b>⚔️ Rete a un amigo con exactamente ' + o.vsWhat + '</b><span>Su amigo recibe ' + o.vsWhat + ' y su resultado, y al final ve quién ganó.</span>', ru: '<div class="ch-vs"><b>⚔️ Бросьте вызов другу: ' + o.vsWhat + ', точь-в-точь</b><span>Друг получит ' + o.vsWhat + ' и ваш результат, а в конце увидит, кто победил.</span>'}) +
      CH.t({he: '<input type="text" maxlength="20" placeholder="Su nombre (opcional)" value="' + esc(nm) + '" data-vs-name aria-label="Su nombre">', en: '<input type="text" maxlength="20" placeholder="Your name (optional)" value="' + esc(nm) + '" data-vs-name aria-label="Your name">', es: '<input type="text" maxlength="20" placeholder="Su nombre (opcional)" value="' + esc(nm) + '" data-vs-name aria-label="Su nombre">', ru: '<input type="text" maxlength="20" placeholder="Ваше имя (необязательно)" value="' + esc(nm) + '" data-vs-name aria-label="Ваше имя">'}) +
      '<div class="actions"><a class="btn btn-gold" href="#" target="_blank" rel="noopener" data-vs-wa><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Enviar el reto por WhatsApp', en: ' Send the challenge on WhatsApp', es: ' Enviar el reto por WhatsApp', ru: ' Отправить вызов в WhatsApp'}) + '</a><button class="btn btn-line" type="button" data-vs-copy>🔗 ' + CH.t({he: 'Copiar el enlace', en: 'Copy link', es: 'Copiar el enlace', ru: 'Скопировать ссылку'}) + '</button></div></div>';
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
    box.querySelector('[data-vs-copy]').addEventListener('click', function () { var t = msg(); if (window.kelimCopy) window.kelimCopy(t, this, CH.t({he: 'Enlace copiado ✓ Péguelo para su amigo', en: 'Link copied ✓ Paste it to your friend', es: 'Enlace copiado ✓ Péguelo para su amigo', ru: 'Ссылка скопирована ✓ Отправьте её другу'})); CH.used(o.tool, 'vs_send', { how: 'copy' }); });
  }

  // ---------- משחק לפי תורות בקישור (שחמט, דמקה, שש-בש) ----------
  // אותו מנגנון ?vs= כמו האתגר, רק שבמקום תוצאה הקישור נושא את מצב הלוח (z) אחרי המהלך.
  // החבר פותח, משחק את התור שלו, ושולח קישור בחזרה. אין שרת: הכול בתוך הקישור.
  CH.vsLink = function (p, tag) { return location.origin + location.pathname + '?vs=' + b64e(JSON.stringify(p)) + '&utm_source=share&utm_medium=friend&utm_campaign=turn_' + (tag || p.g); };
  CH.myName = function () { try { return localStorage.getItem('chashiva-name') || ''; } catch (e) { return ''; } };
  // o: {el, tool, p (האובייקט לקישור, בלי שם), msg(name) -> טקסט, title, sub}
  CH.turnSend = function (o) {
    var el = o.el; if (!el) return;
    el.innerHTML = '<div class="ch-vs ch-turn"><b>' + (o.title || CH.t({he: '📨 Es el turno de su amigo', en: '📨 Now it’s your friend’s turn', es: '📨 Es el turno de su amigo', ru: '📨 Теперь ход друга'})) + '</b><span>' + (o.sub || CH.t({he: 'Envíele el tablero por WhatsApp. Él juega su turno y le devuelve un enlace.', en: 'Send them the board on WhatsApp. They play their turn and send you a link back.', es: 'Envíele el tablero por WhatsApp. Él juega su turno y le devuelve un enlace.', ru: 'Отправьте другу доску в WhatsApp. Он сделает свой ход и пришлёт ссылку обратно.'})) + '</span>' +
      CH.t({he: '<input type="text" maxlength="20" placeholder="Su nombre (opcional)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Su nombre">', en: '<input type="text" maxlength="20" placeholder="Your name (optional)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Your name">', es: '<input type="text" maxlength="20" placeholder="Su nombre (opcional)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Su nombre">', ru: '<input type="text" maxlength="20" placeholder="Ваше имя (необязательно)" value="' + esc(CH.myName()) + '" data-vs-name aria-label="Ваше имя">'}) +
      '<div class="actions"><a class="btn btn-gold" href="#" target="_blank" rel="noopener" data-vs-wa><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Enviar mi jugada por WhatsApp', en: ' Send your move on WhatsApp', es: ' Enviar mi jugada por WhatsApp', ru: ' Отправить ход в WhatsApp'}) + '</a><button class="btn btn-line" type="button" data-vs-copy>🔗 ' + CH.t({he: 'Copiar el enlace', en: 'Copy link', es: 'Copiar el enlace', ru: 'Скопировать ссылку'}) + '</button></div></div>';
    var inp = el.querySelector('[data-vs-name]');
    function msg() {
      var name = (inp.value || '').trim().slice(0, 20); try { localStorage.setItem('chashiva-name', name); } catch (e) {}
      var p = Object.assign({}, o.p); if (name) p.m = name;
      return o.msg(name) + '\n' + CH.vsLink(p);
    }
    CH.turnMsg = msg;
    el.querySelector('[data-vs-wa]').addEventListener('click', function () { this.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(msg()); CH.used(o.tool, 'turn_send', { how: 'wa' }); });
    el.querySelector('[data-vs-copy]').addEventListener('click', function () { var t = msg(); if (window.kelimCopy) window.kelimCopy(t, this, CH.t({he: 'Enlace copiado ✓ Péguelo para su amigo', en: 'Link copied ✓ Paste it to your friend', es: 'Enlace copiado ✓ Péguelo para su amigo', ru: 'Ссылка скопирована ✓ Отправьте её другу'})); CH.used(o.tool, 'turn_send', { how: 'copy' }); });
  };
  // באנר למי שפתח תור מחבר
  CH.turnBanner = function (html) { var el = document.getElementById('ch-vsbanner'); if (el) { el.hidden = !html; el.innerHTML = html || ''; } };

  // ---------- חלון "פתרתם!" ----------
  // o: {tool, el, title, line, share, daily, next:[{label, fn}]}
  function weekBox(o) {
    var e = CH.justEarned; CH.justEarned = null;
    if (e) { o.share = (o.share || '') + CH.t({he: '\n🏅 Superé el reto de la semana: ', en: '\n🏅 I completed the weekly challenge: ', es: '\n🏅 Superé el reto de la semana: ', ru: '\n🏅 Задание недели выполнено: '}) + e.goal.t; return '<div class="ch-badge-new"><b>' + e.goal.icon + CH.t({he: ' ¡Reto de la semana superado!</b><span>', en: ' You completed the weekly challenge!</b><span>', es: ' ¡Reto de la semana superado!</b><span>', ru: ' Задание недели выполнено!</b><span>'}) + e.goal.t + CH.t({he: '. La insignia ya está en su colección, en la página de juegos.</span></div>', en: '. The badge is now in your collection on the games page.</span></div>', es: '. La insignia ya está en su colección, en la página de juegos.</span></div>', ru: '. Значок добавлен в вашу коллекцию на странице игр.</span></div>'}); }
    return '<p class="ch-weekline">' + CH.weekLine() + '</p>';
  }
  CH.win = function (o) {
    var el = o.el; if (!el) return;
    var st = o.stats || {};
    var streakTxt = o.daily && st.streak ? CH.t({he: '<span>🔥 Racha: <b>', en: '<span>🔥 Streak <b>', es: '<span>🔥 Racha: <b>', ru: '<span>🔥 Серия: <b>'}) + CH.days(st.streak) + '</b></span>' : '';
    el.innerHTML =
      '<div class="ch-win" role="status">' +
        '<h2>' + (o.title || CH.t({he: '¡Resuelto! 🎉', en: 'Solved! 🎉', es: '¡Resuelto! 🎉', ru: 'Решено! 🎉'})) + '</h2>' + vsResult(o) +
        '<div class="ch-pills">' + (o.line || '') + streakTxt + '</div>' +
        (o.daily ? weekBox(o) : '') +
        (o.extra || '') +
        '<div class="ch-next"></div>' + vsBox(o) +
        '<div class="ch-help"' + (L === 'he' ? '' : ' style="text-align:left"') + '>' +
          CH.t({he: '<b>Un momento, de todo corazón 🙏</b>', en: '<b>One moment, from the heart 🙏</b>', es: '<b>Un momento, de todo corazón 🙏</b>', ru: '<b>Минутку, от всего сердца 🙏</b>'}) +
          CH.t({he: '<p>Los juegos de aquí son gratis y sin anuncios. Soy Gilad Rachamim, fui herido en Jan Yunis y construyo este sitio yo solo, con cariño. Además, me cuesta dinero cada mes. Si le gustó, aquí tiene dos maneras de ayudar:</p>', en: '<p>The games here are free and have no ads. I’m Gilad Rachamim, I was wounded in Khan Younis, and I build this site on my own, with love. It also costs me money every month. If you enjoyed it, here are two ways to help:</p>', es: '<p>Los juegos de aquí son gratis y sin anuncios. Soy Gilad Rachamim, fui herido en Jan Yunis y construyo este sitio yo solo, con cariño. Además, me cuesta dinero cada mes. Si le gustó, aquí tiene dos maneras de ayudar:</p>', ru: '<p>Игры здесь бесплатные и без рекламы. Я Гилад Рахамим, был ранен в Хан-Юнисе, и делаю этот сайт сам, с любовью. Мне он тоже стоит денег каждый месяц. Если вам понравилось, есть два способа помочь:</p>'}) +
          CH.t({he: '<ol><li><b>Enviárselo a un amigo</b> que disfrute de los juegos de ingenio. Es lo que más ayuda, y el resultado no revela la solución.</li>', en: '<ol><li><b>Send it to one friend</b> who likes puzzles. That helps the most, and the result doesn’t give away the solution.</li>', es: '<ol><li><b>Enviárselo a un amigo</b> que disfrute de los juegos de ingenio. Es lo que más ayuda, y el resultado no revela la solución.</li>', ru: '<ol><li><b>Отправить одному другу</b>, который любит головоломки. Это помогает больше всего, а результат не раскрывает решение.</li>'}) +
          CH.t({he: '<li>Si lo desea y puede: <b>apoyar el proyecto</b>, con cualquier monto.</li></ol>', en: '<li>If you wish and are able: <b>support the project</b>, any amount.</li></ol>', es: '<li>Si lo desea y puede: <b>apoyar el proyecto</b>, con cualquier monto.</li></ol>', ru: '<li>Если хотите и можете: <b>поддержать проект</b> любой суммой.</li></ol>'}) +
          '<pre class="ch-res" dir="' + (L === 'he' ? 'rtl' : 'ltr" style="text-align:left') + '"></pre>' +
          '<div class="actions"><a class="btn btn-gold" href="#" data-share-tool="wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Enviar a un amigo por WhatsApp', en: ' Send to a friend on WhatsApp', es: ' Enviar a un amigo por WhatsApp', ru: ' Отправить другу в WhatsApp'}) + '</a>' +
          CH.t({he: '<button class="btn btn-line" type="button" data-ch-give>💛 Apoyar el proyecto</button></div>', en: '<button class="btn btn-line" type="button" data-ch-give>💛 Support the project</button></div>', es: '<button class="btn btn-line" type="button" data-ch-give>💛 Apoyar el proyecto</button></div>', ru: '<button class="btn btn-line" type="button" data-ch-give>💛 Поддержать проект</button></div>'}) +
          CH.t({he: '<div class="ch-give" hidden><p>Por Bit o PayBox, al <b dir="ltr">058-404-9049</b>. Puede escribir «juegos» en el comentario, para que yo lo sepa y pueda darle las gracias.</p>', en: '<div class="ch-give" hidden><p>By Bit or PayBox, to <b dir="ltr">058-404-9049</b>. You can write “games” in the note, so I’ll know and can thank you.</p>', es: '<div class="ch-give" hidden><p>Por Bit o PayBox, al <b dir="ltr">058-404-9049</b>. Puede escribir «juegos» en el comentario, para que yo lo sepa y pueda darle las gracias.</p>', ru: '<div class="ch-give" hidden><p>Через Bit или PayBox на номер <b dir="ltr">058-404-9049</b>. В примечании можно написать «игры», чтобы я знал и мог вас поблагодарить.</p>'}) +
          CH.t({he: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copiar el número</button> ', en: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copy the number</button> ', es: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copiar el número</button> ', ru: '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Скопировать номер</button> '}) +
          CH.t({he: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Tarjeta / PayPal</a> ', en: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Card / PayPal</a> ', es: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Tarjeta / PayPal</a> ', ru: '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Карта / PayPal</a> '}) +
          CH.t({he: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">Más maneras de ayudar (en hebreo)</a></div>', en: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">More ways to help (Hebrew)</a></div>', es: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">Más maneras de ayudar (en hebreo)</a></div>', ru: '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">Другие способы помочь (иврит)</a></div>'}) +
        '</div>' +
      '</div>';
    el.querySelector('.ch-res').textContent = o.share || '';
    var wl = document.getElementById('ch-weekline'); if (wl) wl.textContent = CH.weekLine();
    el.querySelector('[data-share-tool]').setAttribute('data-text', o.share || CH.t({he: 'Juegos de ingenio gratis', en: 'Free brain games', es: 'Juegos de ingenio gratis', ru: 'Бесплатные логические игры'}));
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
    var shareTxt = (CH.t({he: 'Superé el reto de la semana de los juegos de ingenio: ', en: 'I completed the weekly challenge in the brain games: ', es: 'Superé el reto de la semana de los juegos de ingenio: ', ru: 'Задание недели в логических играх выполнено: '}) + w.goal.t + ' ' + w.goal.icon + CH.t({he: ' ¿Se anima a acompañarme?', en: ' Will you join me?', es: ' ¿Se anima a acompañarme?', ru: ' Присоединяйтесь!'})).replace(/"/g, '&quot;');
    wb.innerHTML = '<div class="ch-weekcard' + (w.done ? ' done' : '') + '"><div class="ic">' + w.goal.icon + '</div><div><b>' + w.goal.t + '</b>' +
      '<div class="ch-meter"><i style="width:' + pct + '%"></i></div>' +
      '<span>' + (CH.t({he: w.done ? '✓ ¡Superado! Su insignia está en la colección de abajo. Nuevo objetivo el domingo.' : w.have + ' de ' + w.goal.n + ' · ' + (w.left === 1 ? 'queda 1 día' : 'quedan ' + w.left + ' días'), en: w.done ? '✓ Done! Your badge is in the collection below. New goal on Sunday.' : w.have + ' of ' + w.goal.n + ' · ' + (w.left === 1 ? '1 day left' : w.left + ' days left'), es: w.done ? '✓ ¡Superado! Su insignia está en la colección de abajo. Nuevo objetivo el domingo.' : w.have + ' de ' + w.goal.n + ' · ' + (w.left === 1 ? 'queda 1 día' : 'quedan ' + w.left + ' días'), ru: w.done ? '✓ Выполнено! Ваш значок в коллекции ниже. Новая цель в воскресенье.' : w.have + ' из ' + w.goal.n + ' · дней до конца: ' + w.left})) + '</span></div></div>' +
      CH.t({he: '<div class="ch-badges"><b>Su colección de insignias</b>', en: '<div class="ch-badges"><b>Your badge collection</b>', es: '<div class="ch-badges"><b>Su colección de insignias</b>', ru: '<div class="ch-badges"><b>Ваши значки</b>'}) + (keys.length ? '<div>' + keys.slice(0, 24).map(function (k) { var d = k.split('-'); return CH.t({he: '<span title="Semana del ', en: '<span title="Week of ', es: '<span title="Semana del ', ru: '<span title="Неделя с '}) + (+d[2]) + '.' + (+d[1]) + '">' + CH.badgeIcon(w.badges[k]) + '<small>' + (+d[2]) + '.' + (+d[1]) + '</small></span>'; }).join('') + '</div>' : CH.t({he: '<p class="ch-hint">Todavía no hay insignias. Supere el reto de la semana y la primera aparecerá aquí.</p>', en: '<p class="ch-hint">No badges yet. Complete the weekly challenge and your first badge appears here.</p>', es: '<p class="ch-hint">Todavía no hay insignias. Supere el reto de la semana y la primera aparecerá aquí.</p>', ru: '<p class="ch-hint">Значков пока нет. Выполните задание недели, и первый появится здесь.</p>'})) + '</div>' +
      (w.done ? '<div class="actions"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="' + shareTxt + '" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Contárselo a los amigos', en: ' Tell your friends', es: ' Contárselo a los amigos', ru: ' Рассказать друзьям'}) + '</a></div>' : '');
  }

  // ---------- דף התחום: ההתקדמות שלכם ----------
  var box = document.getElementById('ch-progress');
  if (box) {
    var games = [['mila', CH.t({he: 'Palabra del día', en: 'Word of the day', es: 'Palabra del día', ru: 'Слово дня'}), '/kelim/chashiva/mila/'], ['nono', CH.t({he: 'Nonograma', en: 'Nonogram', es: 'Nonograma', ru: 'Японский кроссворд'}), '/kelim/chashiva/shachor/'], ['tash', CH.t({he: 'Crucigramas', en: 'Crosswords', es: 'Crucigramas', ru: 'Кроссворды'}), '/kelim/chashiva/tashchetz/'], ['sudoku', CH.t({he: 'Sudoku', en: 'Sudoku', es: 'Sudoku', ru: 'Судоку'}), '/kelim/chashiva/sudoku/'],
      ['shachmat', CH.t({he: 'Ajedrez', en: 'Chess', es: 'Ajedrez', ru: 'Шахматы'}), '/kelim/chashiva/shachmat/'], ['damka', CH.t({he: 'Damas', en: 'Checkers', es: 'Damas', ru: 'Шашки'}), '/kelim/chashiva/damka/'], ['shesh', CH.t({he: 'Backgammon', en: 'Backgammon', es: 'Backgammon', ru: 'Нарды'}), '/kelim/chashiva/shesh-besh/'], ['chidon', CH.t({he: 'Trivia y cultura general', en: 'Quiz and trivia', es: 'Trivia y cultura general', ru: 'Викторина'}), '/kelim/chashiva/chidon/'],
      ['blackjack', CH.t({he: 'Blackjack', en: 'Blackjack', es: 'Blackjack', ru: 'Блэкджек'}), '/kelim/chashiva/blackjack/'], ['reviiot', CH.t({he: 'Cuartetos', en: 'Quartets', es: 'Cuartetos', ru: 'Четвёрки'}), '/kelim/chashiva/reviiot/'], ['yaniv', CH.t({he: 'Yaniv', en: 'Yaniv', es: 'Yaniv', ru: 'Янив'}), '/kelim/chashiva/yaniv/'], ['avanim', CH.t({he: 'Rummy con fichas', en: 'Rummy tiles', es: 'Rummy con fichas', ru: 'Руммикуб'}), '/kelim/chashiva/avanim/'], ['poker', CH.t({he: 'Póquer', en: 'Poker', es: 'Póquer', ru: 'Покер'}), '/kelim/chashiva/poker/']];
    var any = false;
    box.innerHTML = '<div class="ch-prog">' + games.map(function (g) {
      var s = CH.stats(g[0]); if (s.solved) any = true;
      var duel = !PUZ[g[0]] && !DAILY[g[0]];
      return '<a href="' + g[2] + (duel ? '' : '#daily') + '"><b>' + g[1] + '</b><span>' + (CH.t({he: duel ? (s.doneToday ? '✓ Hoy ganó' : '⭐ Una victoria hoy cuenta para el reto de la semana') : (s.doneToday ? '✓ Reto del día resuelto' : '⭐ El reto del día le espera'), en: duel ? (s.doneToday ? '✓ You won today' : '⭐ A win today counts toward the weekly challenge') : (s.doneToday ? '✓ Today’s challenge solved' : '⭐ Today’s challenge is waiting'), es: duel ? (s.doneToday ? '✓ Hoy ganó' : '⭐ Una victoria hoy cuenta para el reto de la semana') : (s.doneToday ? '✓ Reto del día resuelto' : '⭐ El reto del día le espera'), ru: duel ? (s.doneToday ? '✓ Сегодня вы победили' : '⭐ Сегодняшняя победа засчитается в задание недели') : (s.doneToday ? '✓ Задание дня решено' : '⭐ Задание дня ждёт')})) + '</span>' +
        CH.t({he: '<span>🔥 Racha ' + s.streak + ' · ' + (duel ? 'victorias: ' : 'resueltos: ') + s.solved + '</span></a>', en: '<span>🔥 Streak ' + s.streak + ' · ' + (duel ? 'wins ' : 'solved ') + s.solved + '</span></a>', es: '<span>🔥 Racha ' + s.streak + ' · ' + (duel ? 'victorias: ' : 'resueltos: ') + s.solved + '</span></a>', ru: '<span>🔥 Серия: ' + s.streak + ' · ' + (duel ? 'побед: ' : 'решено: ') + s.solved + '</span></a>'});
    }).join('') + '</div>' + (any ? '' : CH.t({he: '<p class="ch-hint">Todavía no ha jugado aquí. El progreso se guarda en este celular, sin registro.</p>', en: '<p class="ch-hint">You haven’t played here yet. Progress is saved on this phone only, with no sign-up.</p>', es: '<p class="ch-hint">Todavía no ha jugado aquí. El progreso se guarda en este celular, sin registro.</p>', ru: '<p class="ch-hint">Вы здесь ещё не играли. Прогресс хранится только в этом телефоне, без регистрации.</p>'}));
  }
})();
