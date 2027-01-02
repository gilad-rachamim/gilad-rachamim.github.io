// שולחן משותף למשחקי קלפים ואבנים (רביעיות, יניב, אבני מספרים, פוקר) – /kelim/chashiva/
// כל משחק נותן: init, view, act, turn, bot, over, render. השולחן נותן את השאר:
//  🤖 מול המחשב · 📱 כמה שחקנים על טלפון אחד (עם מסך הסתרה בין תורות) · 🌐 חדר אונליין עם חברים (שרת tools/chashiva-live-worker).
// בחדר אונליין: מי שפתח את החדר מחזיק את המשחק ושולח לכל שחקן רק את מה שמותר לו לראות.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8790' : 'https://chashiva-live.gilad4049.workers.dev';
  var esc = CH.esc;
  var CUR = 'cur' + (CH.L === 'he' ? '' : '_' + CH.L); // המשחק השמור מכיל טקסט (יומן, שמות) – נשמר לפי שפה

  // ---------- קלפים ----------
  var SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  // קלף = 0..51 (צורה*13 + ערך), ג'וקר = 52, 53
  CH.cards = {
    SUITS: SUITS, RANKS: RANKS,
    deck: function (jokers) { var a = []; for (var c = 0; c < 52 + (jokers || 0); c++) a.push(c); return a; },
    rank: function (c) { return c >= 52 ? -1 : c % 13; }, suit: function (c) { return c >= 52 ? -1 : Math.floor(c / 13); },
    name: function (c) { return c >= 52 ? CH.t({he: 'Joker', en: 'Joker', fr: 'Joker', ru: 'Джокер'}) : RANKS[c % 13] + SUITS[Math.floor(c / 13)]; },
    html: function (c, o) {
      o = o || {};
      var cls = 'cd' + (o.cls ? ' ' + o.cls : '');
      if (o.hidden) return '<span class="' + cls + ' back"></span>';
      if (c >= 52) return '<span class="' + cls + ' jk"' + (o.data || '') + '><b>🃏</b><i>' + CH.t({he: 'Joker', en: 'Joker', fr: 'Joker', ru: 'Джокер'}) + '</i></span>';
      var s = Math.floor(c / 13);
      return '<span class="' + cls + (s === 1 || s === 2 ? ' red' : '') + '"' + (o.data || '') + ' aria-label="' + RANKS[c % 13] + ' ' + SUITS[s] + '"><b>' + RANKS[c % 13] + '</b><i>' + SUITS[s] + '︎</i></span>';
    }
  };
  CH.cardHtml = function (c, hidden) { return CH.cards.html(c, { hidden: hidden }); };

  // ---------- השולחן ----------
  // cfg: {g, tool, name, minP, maxP, defP, init(seed, n, names), view(st, seat), act(st, seat, a) -> st | 'שגיאה',
  //       turn(st) -> seat, bot(st, seat) -> a, over(st) -> null | {w:[seats], text}, render(v, el, ctx), share(st, w), how}
  CH.table = function (cfg) {
    var root = document.getElementById('tb'); if (!root) return;
    var G = cfg.g, TOOL = cfg.tool;
    root.innerHTML =
      CH.t({he: '<div class="ch-tabs" id="tb-tabs" role="tablist"><button type="button" role="tab" data-m="bot" aria-selected="true">🤖 Contre l’ordinateur</button><button type="button" role="tab" data-m="phone" aria-selected="false">📱 À plusieurs sur un téléphone</button><button type="button" role="tab" data-m="live" aria-selected="false">🌐 Salon entre amis</button></div>', en: '<div class="ch-tabs" id="tb-tabs" role="tablist"><button type="button" role="tab" data-m="bot" aria-selected="true">🤖 Vs. computer</button><button type="button" role="tab" data-m="phone" aria-selected="false">📱 Several on one phone</button><button type="button" role="tab" data-m="live" aria-selected="false">🌐 Room with friends</button></div>', fr: '<div class="ch-tabs" id="tb-tabs" role="tablist"><button type="button" role="tab" data-m="bot" aria-selected="true">🤖 Contre l’ordinateur</button><button type="button" role="tab" data-m="phone" aria-selected="false">📱 À plusieurs sur un téléphone</button><button type="button" role="tab" data-m="live" aria-selected="false">🌐 Salon entre amis</button></div>', ru: '<div class="ch-tabs" id="tb-tabs" role="tablist"><button type="button" role="tab" data-m="bot" aria-selected="true">🤖 Против компьютера</button><button type="button" role="tab" data-m="phone" aria-selected="false">📱 Вместе на одном телефоне</button><button type="button" role="tab" data-m="live" aria-selected="false">🌐 Комната с друзьями</button></div>'}) +
      '<p class="ch-weekline" id="ch-weekline"></p><div class="ch-vsbanner" id="ch-vsbanner" hidden></div>' +
      '<div id="tb-opts" class="tb-opts"></div>' +
      '<div class="ch-bar"><span id="tb-status"></span><span id="tb-score"></span></div>' +
      '<p class="ch-msg tb-recon" id="tb-recon" role="status" hidden></p>' +
      '<div class="ch-felt tb-felt" id="tb-felt"><div id="tb-board"></div><div class="tb-cover" id="tb-cover" hidden></div></div>' +
      '<ol class="tb-log" id="tb-log"></ol>' +
      '<p class="ch-msg" id="tb-msg" aria-live="polite"></p>' +
      CH.t({he: '<div class="ch-tools"><button type="button" id="tb-new">🎲 Nouvelle partie</button></div>', en: '<div class="ch-tools"><button type="button" id="tb-new">🎲 New game</button></div>', fr: '<div class="ch-tools"><button type="button" id="tb-new">🎲 Nouvelle partie</button></div>', ru: '<div class="ch-tools"><button type="button" id="tb-new">🎲 Новая игра</button></div>'}) +
      '<div id="tb-win"></div>';
    var $ = function (id) { return document.getElementById(id); };
    var data = CH.load(G); data.n = Math.min(cfg.maxP, Math.max(cfg.minP, data.n || cfg.defP)); data.names = data.names || ['', '', '', '', '', ''];
    var T = { mode: 'bot', st: null, seats: [], me: 0, shown: -1, seed: '', mv: 0, watch: [], turnEnd: 0 }, botTimer = null, finished = false, started = false;
    var clockT = 0, clockKey = '';
    var live = null; // {ws, id, pid, host, members, seats}

    function say(t) { $('tb-msg').textContent = t || ''; }
    function persist() { if (T.mode === 'live' && !(live && live.isHost)) return; var d = CH.load(G); d.n = data.n; d.names = data.names; d.tab = T.mode; d[CUR] = d[CUR] || {}; d[CUR][T.mode] = { st: T.st, seats: T.seats, seed: T.seed }; if (T.mode === 'live' && live) d[CUR].live.room = live.id; CH.save(G, d); }
    function myName() { return CH.myName() || CH.t({he: 'Vous', en: 'You', fr: 'Vous', ru: 'Вы'}); }
    function viewer() { return T.mode === 'phone' ? T.shown : T.me; }

    // ---------- תצוגה ----------
    function draw() {
      if (!T.st) { $('tb-board').innerHTML = ''; return; }
      var v = viewer(), turn = cfg.turn(T.st), ov = cfg.over(T.st);
      if (T.mode === 'phone' && !ov && T.shown !== turn) { cover(turn); return; }
      $('tb-cover').hidden = true;
      var view = T.remoteView || cfg.view(T.st, v);
      var isLive = T.mode === 'live' && !!live;
      cfg.render(view, $('tb-board'), { act: act, seat: v, mine: !ov && turn === v && canAct(), over: !!ov, names: names(), say: say, mode: T.mode,
        send: isLive ? function (d) { live.send('*', d); } : null,
        seatInfo: isLive ? (T.remoteView ? T.info || [] : seatOn()) : null,
        turnEnd: isLive ? T.turnEnd : 0, turnSec: cfg.turnSec, pendingMe: !!T.pendingMe });
      var log = view.log || [];
      $('tb-log').innerHTML = log.slice(-4).map(function (x) { return '<li>' + x + '</li>'; }).join('');
      $('tb-status').textContent = CH.t({he: ov ? '🏁 Partie terminée' : turn === v ? (T.mode === 'phone' ? '👉 Au tour de ' + names()[v] : '👉 À vous de jouer') : '⏳ Au tour de ' + (names()[turn] || ''), en: ov ? '🏁 Game over' : turn === v ? (T.mode === 'phone' ? '👉 Turn: ' + names()[v] : '👉 Your turn') : '⏳ Turn: ' + (names()[turn] || ''), fr: ov ? '🏁 Partie terminée' : turn === v ? (T.mode === 'phone' ? '👉 Au tour de ' + names()[v] : '👉 À vous de jouer') : '⏳ Au tour de ' + (names()[turn] || ''), ru: ov ? '🏁 Игра окончена' : turn === v ? (T.mode === 'phone' ? '👉 Ход: ' + names()[v] : '👉 Ваш ход') : '⏳ Ход: ' + (names()[turn] || '')});
      $('tb-score').textContent = view.score || '';
    }
    function names() { return T.seats.map(function (s) { return s.name; }); }
    function canAct() { if (T.mode === 'live') return true; return T.seats[cfg.turn(T.st)] && T.seats[cfg.turn(T.st)].kind !== 'bot'; }
    function cover(seat) {
      var c = $('tb-cover'); c.hidden = false;
      $('tb-board').innerHTML = '';
      c.innerHTML = CH.t({he: '<div><b>📱 Passez le téléphone à ' + esc(names()[seat]) + '</b><p>Les autres ne regardent pas 🙈</p><button class="btn btn-gold" type="button">Je suis ' + esc(names()[seat]) + ' – voir mes cartes</button></div>', en: '<div><b>📱 Pass the phone to ' + esc(names()[seat]) + '</b><p>Everyone else, look away 🙈</p><button class="btn btn-gold" type="button">I’m ' + esc(names()[seat]) + ' – show my cards</button></div>', fr: '<div><b>📱 Passez le téléphone à ' + esc(names()[seat]) + '</b><p>Les autres ne regardent pas 🙈</p><button class="btn btn-gold" type="button">Je suis ' + esc(names()[seat]) + ' – voir mes cartes</button></div>', ru: '<div><b>📱 Передайте телефон. Ходит: ' + esc(names()[seat]) + '</b><p>Остальные не подглядывают 🙈</p><button class="btn btn-gold" type="button">Я ' + esc(names()[seat]) + ' – показать мои карты</button></div>'});
      c.querySelector('button').onclick = function () { T.shown = seat; draw(); };
      $('tb-status').textContent = CH.t({he: '👉 Au tour de ' + names()[seat], en: '👉 Turn: ' + names()[seat], fr: '👉 Au tour de ' + names()[seat], ru: '👉 Ход: ' + names()[seat]});
    }

    // ---------- מהלכים ----------
    function act(a) {
      if (T.mode === 'live' && live && !live.isHost) { live.send(live.host, { k: 'act', a: a }); return; }
      apply(T.mode === 'live' ? T.me : viewer(), a);
    }
    function apply(seat, a) {
      if (!T.st || cfg.over(T.st)) return;
      if (cfg.turn(T.st) !== seat && !(cfg.anyTurn && cfg.anyTurn(T.st, seat, a))) { if (seat === viewer()) say(CH.t({he: 'Un instant, ce n’est pas votre tour', en: 'Hold on, it’s not your turn', fr: 'Un instant, ce n’est pas votre tour', ru: 'Подождите, сейчас не ваш ход'})); return; }
      var r = cfg.act(T.st, seat, a);
      if (typeof r === 'string') { if (T.mode === 'live' && live && live.isHost && seat !== T.me) live.sendSeat(seat, { k: 'err', m: r }); else say(r); return; }
      if (!started) { started = true; CH.used(TOOL, 'start', { mode: T.mode, n: T.seats.length }); }
      T.st = r; say(''); T.mv++; armClock();
      if (T.mode === 'phone' && cfg.turn(T.st) !== seat) T.shown = -1;
      persist(); broadcast(); draw(); loop();
    }
    function loop() {
      clearTimeout(botTimer);
      if (!T.st) return;
      var ov = cfg.over(T.st); if (ov) return finish(ov);
      var t = cfg.turn(T.st);
      if (T.seats[t] && T.seats[t].kind === 'bot' && (T.mode !== 'live' || (live && live.isHost))) botTimer = setTimeout(function () { var a = cfg.bot(T.st, t); if (a) apply(t, a); }, window.CHTEST ? 20 : (cfg.botDelayFor && cfg.botDelayFor(T.st)) || cfg.botDelay || 900);
    }
    function finish(ov) {
      if (finished) return; finished = true;
      var v = T.mode === 'phone' ? -1 : T.me, iWon = ov.w.indexOf(v) >= 0, all = names();
      var wn = ov.w.map(function (s) { return all[s]; }), many = ov.w.length > 1;
      var head = CH.t({he: wn.join(' et ') + (many ? ' ont gagné' : ' a gagné'), en: (many ? 'Winners: ' : 'Winner: ') + wn.join(' and '), fr: (many ? 'Gagnants\u202f: ' : 'Gagnant\u202f: ') + wn.join(' et '), ru: (many ? 'Победители: ' : 'Победитель: ') + wn.join(' и ')});
      if (T.mode === 'phone' || !iWon) {
        if (T.mode !== 'phone' && v >= 0) CH.used(TOOL, 'end', { mode: T.mode, r: 'lose' });
        $('tb-win').innerHTML = '<div class="ch-win"><h2>' + (T.mode === 'phone' ? '🏆 ' + esc(head) + '!' : v < 0 ? '🏁 ' + esc(head) + '!' : CH.t({he: '💪 ', en: '💪 ', fr: '💪 ', ru: '💪 '}) + esc(head)) + '</h2><p class="ch-hint">' + (ov.text || '') + CH.t({he: '</p><div class="ch-next"><button class="btn btn-gold" type="button" id="tb-again">Nouvelle partie</button></div></div>', en: '</p><div class="ch-next"><button class="btn btn-gold" type="button" id="tb-again">New game</button></div></div>', fr: '</p><div class="ch-next"><button class="btn btn-gold" type="button" id="tb-again">Nouvelle partie</button></div></div>', ru: '</p><div class="ch-next"><button class="btn btn-gold" type="button" id="tb-again">Новая игра</button></div></div>'});
        $('tb-again').onclick = function () { newGame(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        if (T.mode === 'phone') CH.used(TOOL, 'end', { mode: 'phone' });
        return;
      }
      var st = CH.record(G, true, 0, 0);
      CH.used(TOOL, 'win', { mode: T.mode, n: T.seats.length });
      var vs = CH.t({he: T.mode === 'bot' ? 'l’ordinateur' : 'vos amis', en: T.mode === 'bot' ? 'the computer' : 'your friends', fr: T.mode === 'bot' ? 'l’ordinateur' : 'vos amis', ru: T.mode === 'bot' ? 'компьютера' : 'друзей'});
      CH.win({ tool: TOOL, el: $('tb-win'), daily: true, stats: st, title: CH.t({he: '🏆 Vous avez battu ' + vs + ' au ' + cfg.name + '! 🎉', en: '🏆 You beat ' + vs + ' at ' + cfg.name + '! 🎉', fr: '🏆 Vous avez battu ' + vs + ' au ' + cfg.name + '\u202f! 🎉', ru: '🏆 ' + cfg.name + ': вы обыграли ' + vs + '! 🎉'}),
        line: '<span>' + (ov.text || '') + '</span>', share: cfg.share ? cfg.share(T.st, ov) : CH.t({he: 'J’ai gagné au ' + cfg.name + ' ! Gratuit et sans publicité. Venez jouer avec moi :', en: 'I won at ' + cfg.name + '! Free, no ads. Come play with me:', fr: 'J’ai gagné au ' + cfg.name + '\u202f! Gratuit et sans publicité. Venez jouer avec moi\u202f:', ru: 'Победа в игре «' + cfg.name + '»! Бесплатно и без рекламы. Сыграйте со мной:'}),
        next: [{ label: CH.t({he: 'Nouvelle partie', en: 'New game', fr: 'Nouvelle partie', ru: 'Новая игра'}), fn: newGame }] });
    }

    // ---------- התחלה ----------
    function seatsFor(mode) {
      var s = [];
      if (mode === 'bot') { s.push({ name: myName(), kind: 'me' }); var bn = cfg.botNames || CH.t({he: ['Roni', 'Noa', 'Itaï', 'Maya', 'Omer'], en: ['Roni', 'Noa', 'Itai', 'Maya', 'Omer'], fr: ['Roni', 'Noa', 'Itaï', 'Maya', 'Omer'], ru: ['Рони', 'Ноа', 'Итай', 'Майя', 'Омер']}); for (var k = 1; k < data.n; k++) s.push({ name: '🤖 ' + bn[k - 1], kind: 'bot' }); }
      else for (var j = 0; j < data.n; j++) s.push({ name: data.names[j] || CH.t({he: 'Joueur ' + (j + 1), en: 'Player ' + (j + 1), fr: 'Joueur ' + (j + 1), ru: 'Игрок ' + (j + 1)}), kind: 'human' });
      return s;
    }
    function newGame() {
      clearTimeout(botTimer); finished = false; started = false; $('tb-win').innerHTML = ''; say('');
      if (T.mode === 'live') { liveLobby(); return; }
      T.seats = seatsFor(T.mode); T.me = 0; T.shown = -1; T.remoteView = null;
      T.seed = G + '-' + Date.now().toString(36);
      T.st = cfg.init(T.seed, T.seats.length, names());
      persist(); drawOpts(); draw(); loop();
    }
    $('tb-new').onclick = function () { if (T.st && !cfg.over(T.st) && started && !confirm(CH.t({he: 'Commencer une nouvelle partie ?', en: 'Start a new game?', fr: 'Commencer une nouvelle partie\u202f?', ru: 'Начать новую игру?'}))) return; newGame(); };
    function drawOpts() {
      var o = $('tb-opts');
      if (T.mode === 'live') return;
      var h = '<div class="ch-chips">' + (function () { var x = ''; for (var n = cfg.minP; n <= cfg.maxP; n++) x += '<button type="button" data-n="' + n + '" class="' + (data.n === n ? 'on' : '') + '">' + CH.t({he: n + ' joueurs</button>', en: n + ' players</button>', fr: n + ' joueurs</button>', ru: n + ' ' + CH.plural(n, 'игрок', 'игрока', 'игроков') + '</button>'}); return x; })() + '</div>';
      if (T.mode === 'phone') {
        h += '<div class="tb-names">';
        for (var j = 0; j < data.n; j++) h += CH.t({he: '<input type="text" maxlength="14" data-j="' + j + '" placeholder="Joueur ' + (j + 1) + '" value="' + esc(data.names[j] || '') + '" aria-label="Prénom du joueur ' + (j + 1) + '">', en: '<input type="text" maxlength="14" data-j="' + j + '" placeholder="Player ' + (j + 1) + '" value="' + esc(data.names[j] || '') + '" aria-label="Name of player ' + (j + 1) + '">', fr: '<input type="text" maxlength="14" data-j="' + j + '" placeholder="Joueur ' + (j + 1) + '" value="' + esc(data.names[j] || '') + '" aria-label="Prénom du joueur ' + (j + 1) + '">', ru: '<input type="text" maxlength="14" data-j="' + j + '" placeholder="Игрок ' + (j + 1) + '" value="' + esc(data.names[j] || '') + '" aria-label="Имя игрока ' + (j + 1) + '">'});
        h += CH.t({he: '<button class="btn btn-line btn-sm" type="button" id="tb-names-go">Commencer avec ces prénoms</button></div>', en: '<button class="btn btn-line btn-sm" type="button" id="tb-names-go">Start with these names</button></div>', fr: '<button class="btn btn-line btn-sm" type="button" id="tb-names-go">Commencer avec ces prénoms</button></div>', ru: '<button class="btn btn-line btn-sm" type="button" id="tb-names-go">Начать с этими именами</button></div>'});
      }
      o.innerHTML = h;
      o.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { data.n = +b.getAttribute('data-n'); persist(); newGame(); }; });
      o.querySelectorAll('[data-j]').forEach(function (i) { i.oninput = function () { data.names[+i.getAttribute('data-j')] = i.value.trim().slice(0, 14); persist(); }; });
      var go = $('tb-names-go'); if (go) go.onclick = newGame;
    }
    function tab(m) {
      CH.vsReset(); clearTimeout(botTimer); clearTimeout(clockT); clockKey = ''; finished = false; T.mode = m; T.remoteView = null; T.turnEnd = 0; T.watch = []; T.pendingMe = false; T.info = null;
      document.querySelectorAll('#tb-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
      $('tb-win').innerHTML = ''; say(''); $('tb-opts').innerHTML = ''; $('tb-cover').hidden = true;
      if (m !== 'live' && live) { live.close(); live = null; }
      if (m === 'live') { liveLobby(); return; }
      var cur = (CH.load(G)[CUR] || {})[m];
      if (cur && cur.st && cur.seats) { T.st = cur.st; T.seats = cur.seats; T.seed = cur.seed; T.me = 0; T.shown = -1; started = true; drawOpts(); draw(); loop(); }
      else newGame();
      var d = CH.load(G); d.tab = m; CH.save(G, d);
    }
    document.querySelectorAll('#tb-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });

    // ---------- חדר אונליין ----------
    // מי שפתח את החדר ("המארח") מחזיק את המשחק: סופר את שעון התור, מושיב מצטרפים ושולח לכל אחד רק את מה שמותר לו לראות.
    function seatOn() { return T.seats.map(function (s) { return { on: !(s.kind === 'remote' && s.on === false) }; }); }
    function seatsOut() { return T.seats.map(function (x) { return { name: x.name, kind: x.kind === 'bot' ? 'bot' : 'p', sid: x.pid ? x.pid.slice(0, 6) : '' }; }); }
    function broadcast() {
      if (T.mode !== 'live' || !live || !live.isHost || !T.st) return;
      var base = { seats: seatsOut(), turn: cfg.turn(T.st), over: cfg.over(T.st), te: T.turnEnd ? Math.max(0, T.turnEnd - Date.now()) : 0, info: seatOn() };
      T.seats.forEach(function (s, k) {
        if (s.kind !== 'remote') return;
        var v = cfg.view(T.st, k); if (s.pend && v && v.seat === k) delete s.pend;
        live.send(s.pid, Object.assign({ k: 'view', v: v, seat: s.pend ? -1 : k, pm: !!s.pend }, base));
      });
      if (T.watch.length) { var wv = cfg.view(T.st, -1); T.watch.forEach(function (p) { live.send(p, Object.assign({ k: 'view', v: wv, seat: -1, pm: false }, base)); }); }
    }
    // שעון תור (רק אצל המארח): נגמר הזמן – הפעולה הבטוחה (בפוקר: צ'ק אם אפשר, אחרת קיפול). מי שהתנתק – כמעט מיד.
    function armClock() {
      var on = cfg.turnSec && cfg.timeoutAct && T.mode === 'live' && live && live.isHost && T.st && !cfg.over(T.st);
      var t = on ? cfg.turn(T.st) : -1, s = T.seats[t];
      if (!on || !s || s.kind === 'bot') { clearTimeout(clockT); clockKey = ''; T.turnEnd = 0; return; }
      var off = s.kind === 'remote' && s.on === false, key = T.mv + ':' + t + ':' + off;
      if (key === clockKey) return;
      clockKey = key; clearTimeout(clockT);
      var ms = off ? Math.max(1000, (cfg.botDelayFor && cfg.botDelayFor(T.st)) || 1000) : cfg.turnSec * 1000;
      if (window.CHTEST && window.CHTEST_TURN) ms = Math.min(ms, window.CHTEST_TURN);
      T.turnEnd = Date.now() + ms;
      clockT = setTimeout(function () {
        if (clockKey !== key || !T.st || cfg.over(T.st)) return;
        var mv = T.mv, a = cfg.timeoutAct(T.st, t);
        if (a) { if (!off) CH.used(TOOL, 'turn_timeout'); apply(t, a); }
        if (T.mv === mv) { clockKey = ''; armClock(); broadcast(); draw(); }
      }, ms);
    }
    // מישהו נכנס לחדר באמצע משחק: בשולחן פתוח – מושב ביד הבאה; אחרת – צופה
    function seatNew(p) {
      if (!p || p === live.pid || T.seats.some(function (s) { return s.pid === p; }) || T.watch.indexOf(p) >= 0) return;
      var mem = live.members.filter(function (x) { return x.pid === p; })[0], nm = mem ? mem.name : CH.t({he: 'Invité', en: 'Guest', fr: 'Invité', ru: 'Гость'});
      if (cfg.liveSeats && cfg.join && !cfg.over(T.st)) {
        var r = cfg.join(T.st, nm);
        if (r && typeof r === 'object' && r.seat === T.seats.length) { T.st = r.st; T.seats.push({ name: nm, kind: 'remote', pid: p, on: true, pend: true }); CH.used(TOOL, 'room_midjoin'); return; }
      }
      if (cfg.liveSeats) T.watch.push(p);
    }
    // המארח רענן את הדף: המשחק חוזר מהשמירה בטלפון שלו
    function restoreHost() {
      var cur = (CH.load(G)[CUR] || {}).live;
      if (!cur || cur.room !== live.id || !cur.st || !cur.seats || cfg.over(cur.st)) return;
      T.st = cur.st; T.seats = cur.seats; T.seed = cur.seed; T.me = 0; T.watch = []; started = true; finished = false; T.mv++;
      $('tb-opts').innerHTML = CH.t({he: '<p class="ch-hint">🌐 Salon ' + esc(live.id) + ' · ' + T.seats.length + ' joueurs · partie reprise</p>', en: '<p class="ch-hint">🌐 Room ' + esc(live.id) + ' · ' + T.seats.length + ' players · game restored</p>', fr: '<p class="ch-hint">🌐 Salon ' + esc(live.id) + ' · ' + T.seats.length + ' joueurs · partie reprise</p>', ru: '<p class="ch-hint">🌐 Комната ' + esc(live.id) + ' · игроков: ' + T.seats.length + ' · игра восстановлена</p>'});
      live.members.forEach(function (x) { if (x.on && x.pid !== live.pid) seatNew(x.pid); });
      CH.used(TOOL, 'room_restore'); loop();
    }
    function relay(from, d) {
      if (!cfg.onMsg) return;
      var now = Date.now(); T.emoAt = T.emoAt || {};
      if (d.k === 'emo') { if (now - (T.emoAt[from] || 0) < 2500) return; T.emoAt[from] = now; }
      var sid = String(from || '').slice(0, 6), seat = -1;
      T.seats.forEach(function (s, k) { if (seat < 0 && (s.pid ? s.pid === from : s.sid && s.sid === sid)) seat = k; });
      cfg.onMsg(d, seat);
    }
    function forgetRoom() { var d = CH.load(G); delete d.room; if (d.tab === 'live') d.tab = 'bot'; CH.save(G, d); }
    function recon(t) { var e = $('tb-recon'); if (!e) return; e.hidden = !t; e.textContent = t || ''; }

    function liveLobby(code) {
      T.st = null; T.remoteView = null; T.watch = []; T.pendingMe = false; armClock();
      $('tb-board').innerHTML = ''; $('tb-log').innerHTML = ''; $('tb-status').textContent = ''; $('tb-score').textContent = '';
      var o = $('tb-opts');
      if (live && live.id) { if (live.isHost) live.send('*', { k: 'lobby' }); lobbyDraw(); return; }
      o.innerHTML = CH.t({he: '<div class="tb-live"><p>Ouvrez un salon, envoyez le lien à vos amis sur WhatsApp, et chacun joue sur son téléphone. Chacun ne voit que ses propres cartes.</p>', en: '<div class="tb-live"><p>Open a room, send your friends a link on WhatsApp, and everyone plays on their own phone. Each player sees only their own cards.</p>', fr: '<div class="tb-live"><p>Ouvrez un salon, envoyez le lien à vos amis sur WhatsApp, et chacun joue sur son téléphone. Chacun ne voit que ses propres cartes.</p>', ru: '<div class="tb-live"><p>Откройте комнату, отправьте друзьям ссылку в WhatsApp, и каждый играет со своего телефона. Каждый видит только свои карты.</p>'}) +
        CH.t({he: '<input type="text" maxlength="14" id="tb-myname" placeholder="Votre prénom" value="' + esc(CH.myName()) + '" aria-label="Votre prénom">', en: '<input type="text" maxlength="14" id="tb-myname" placeholder="Your name" value="' + esc(CH.myName()) + '" aria-label="Your name">', fr: '<input type="text" maxlength="14" id="tb-myname" placeholder="Votre prénom" value="' + esc(CH.myName()) + '" aria-label="Votre prénom">', ru: '<input type="text" maxlength="14" id="tb-myname" placeholder="Ваше имя" value="' + esc(CH.myName()) + '" aria-label="Ваше имя">'}) +
        CH.t({he: '<div class="actions"><button class="btn btn-gold" type="button" id="tb-open">🌐 Ouvrir un salon</button></div><p class="ch-hint" id="tb-livemsg"></p></div>', en: '<div class="actions"><button class="btn btn-gold" type="button" id="tb-open">🌐 Open a room</button></div><p class="ch-hint" id="tb-livemsg"></p></div>', fr: '<div class="actions"><button class="btn btn-gold" type="button" id="tb-open">🌐 Ouvrir un salon</button></div><p class="ch-hint" id="tb-livemsg"></p></div>', ru: '<div class="actions"><button class="btn btn-gold" type="button" id="tb-open">🌐 Открыть комнату</button></div><p class="ch-hint" id="tb-livemsg"></p></div>'});
      $('tb-open').onclick = function () { saveName(); openRoom(); };
      if (code) { saveName(); joinRoom(code); }
    }
    function saveName() { var i = $('tb-myname'); if (i && i.value.trim()) try { localStorage.setItem('chashiva-name', i.value.trim().slice(0, 14)); } catch (e) {} }
    function liveMsg(t) { var e = $('tb-livemsg'); if (e) e.textContent = t; else say(t); }
    function pid() { try { var p = localStorage.getItem('chashiva-pid'); if (!p) { p = Math.random().toString(36).slice(2, 12); localStorage.setItem('chashiva-pid', p); } return p; } catch (e) { return 'p' + Math.random().toString(36).slice(2, 10); } }
    function openRoom() {
      liveMsg(CH.t({he: 'Ouverture du salon…', en: 'Opening a room…', fr: 'Ouverture du salon…', ru: 'Открываем комнату…'}));
      fetch(API + '/r', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ g: G }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.id) throw new Error(j.error || 'x');
        CH.used(TOOL, 'room_open'); joinRoom(j.id);
      }).catch(function () { liveMsg(CH.t({he: '😕 Les salons en ligne ne sont pas encore ouverts (serveur en préparation). En attendant, jouez contre l’ordinateur ou à plusieurs sur un téléphone.', en: '😕 Online rooms aren’t open yet (the server is being set up). Meanwhile you can play against the computer or share one phone.', fr: '😕 Les salons en ligne ne sont pas encore ouverts (serveur en préparation). En attendant, jouez contre l’ordinateur ou à plusieurs sur un téléphone.', ru: '😕 Онлайн-комнаты пока не работают (сервер готовится). А пока играйте против компьютера или вместе на одном телефоне.'})); });
    }
    function joinRoom(id) {
      if (live && live.close) live.close();
      var L = live = { id: id, pid: pid(), members: [], isHost: false, host: '', tries: 0, ok: false, down: 0 };
      L.send = function (to, d) { if (L.ws && L.ws.readyState === 1) L.ws.send(JSON.stringify({ t: 'to', to: to, d: d })); };
      L.sendSeat = function (seat, d) { var s = T.seats[seat]; if (s && s.pid) L.send(s.pid, d); };
      L.close = function () { L.closed = true; clearTimeout(L.rt); recon(''); try { L.ws.close(); } catch (e) {} };
      // חיבור שנפל מתחבר שוב לבד: 1 → 2 → 4 → 8 שניות, עד דקה
      function retry() {
        if (!L.down) L.down = Date.now();
        if (Date.now() - L.down > 60000) { recon(''); say(CH.t({he: 'La connexion au salon est coupée. Rechargez la page pour revenir.', en: 'The connection to the room was lost. Refresh the page to get back.', fr: 'La connexion au salon est coupée. Rechargez la page pour revenir.', ru: 'Связь с комнатой прервана. Обновите страницу, чтобы вернуться.'})); return; }
        var w = [1, 2, 4, 8][Math.min(L.tries, 3)] * 1000; L.tries++;
        recon(CH.t({he: '🔄 Connexion perdue – reconnexion…', en: '🔄 Connection dropped – reconnecting…', fr: '🔄 Connexion perdue – reconnexion…', ru: '🔄 Связь пропала – переподключаемся…'}));
        clearTimeout(L.rt); L.rt = setTimeout(L.connect, window.CHTEST ? 50 : w);
      }
      L.retryNow = function () { if (L.closed || !L.ok || live !== L || (L.ws && L.ws.readyState < 2)) return; L.tries = 0; L.down = Date.now(); clearTimeout(L.rt); L.connect(); };
      L.connect = function () {
        clearTimeout(L.rt);
        var url = API.replace(/^http/, 'ws') + '/r/' + id + '/ws?pid=' + encodeURIComponent(L.pid) + '&name=' + encodeURIComponent(myName()) + '&g=' + G;
        var ws; try { ws = new WebSocket(url); } catch (e) { if (L.ok) retry(); else liveMsg(CH.t({he: '😕 Pas de connexion au serveur des salons.', en: '😕 No connection to the room server.', fr: '😕 Pas de connexion au serveur des salons.', ru: '😕 Нет связи с сервером комнат.'})); return; }
        L.ws = ws;
        ws.onerror = function () { if (!L.ok && live === L && L.ws === ws) { forgetRoom(); liveMsg(CH.t({he: '😕 Pas de connexion au serveur des salons. Le lien est peut-être ancien, ou le serveur encore en préparation.', en: '😕 No connection to the room server. The link may be old, or the server is still being set up.', fr: '😕 Pas de connexion au serveur des salons. Le lien est peut-être ancien, ou le serveur encore en préparation.', ru: '😕 Нет связи с сервером комнат. Возможно, ссылка устарела или сервер ещё готовится.'})); } };
        ws.onclose = function (ev) {
          if (L.closed || live !== L || L.ws !== ws || T.mode !== 'live') return;
          if (ev.code === 4000) { recon(''); say(CH.t({he: 'Le salon a été ouvert dans une autre fenêtre ; la connexion est fermée ici.', en: 'The room was opened in another window, so this connection was closed.', fr: 'Le salon a été ouvert dans une autre fenêtre\u202f; la connexion est fermée ici.', ru: 'Комната открыта в другом окне, здесь соединение закрыто.'})); return; }
          if (ev.code === 4001) { recon(''); forgetRoom(); say(CH.t({he: 'Le salon est fermé – 24 heures sont passées. Vous pouvez en ouvrir un nouveau.', en: 'The room closed – 24 hours have passed. You can open a new one.', fr: 'Le salon est fermé – 24 heures sont passées. Vous pouvez en ouvrir un nouveau.', ru: 'Комната закрыта – прошло 24 часа. Можно открыть новую.'})); return; }
          if (!L.ok) return;
          if (!cfg.reconnect) { say(CH.t({he: 'La connexion au salon est coupée. Rechargez la page pour revenir.', en: 'The connection to the room was lost. Refresh the page to get back.', fr: 'La connexion au salon est coupée. Rechargez la page pour revenir.', ru: 'Связь с комнатой прервана. Обновите страницу, чтобы вернуться.'})); return; }
          retry();
        };
        ws.onmessage = onMsg;
      };
      function onMsg(e) {
        if (live !== L) return;
        var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.t === 'members' || m.t === 'hello') {
          L.members = m.members || []; L.host = m.host; L.isHost = m.host === L.pid;
          if (m.t === 'hello') {
            if (L.ok) CH.used(TOOL, 'room_reconnect');
            L.ok = true; L.tries = 0; L.down = 0; recon('');
            var d0 = CH.load(G); d0.tab = 'live'; d0.room = { id: L.id, at: (d0.room && d0.room.id === L.id && d0.room.at) || Date.now() }; CH.save(G, d0);
            if (L.isHost && !T.st && cfg.reconnect) restoreHost();
          }
          if (L.isHost && T.st) {
            T.seats.forEach(function (s) { if (s.kind === 'remote') s.on = L.members.some(function (x) { return x.pid === s.pid && x.on; }); });
            T.watch = T.watch.filter(function (p) { return L.members.some(function (x) { return x.pid === p && x.on; }); });
            armClock(); broadcast(); draw();
          }
          if (!L.isHost && T.remoteView) { var hm = L.members.filter(function (x) { return x.pid === L.host; })[0]; say(hm && !hm.on ? CH.t({he: '⏳ Le créateur du salon s’est déconnecté – on attend son retour…', en: '⏳ The room host disconnected – waiting for them to return…', fr: '⏳ Le créateur du salon s’est déconnecté – on attend son retour…', ru: '⏳ Создатель комнаты отключился – ждём его возвращения…'}) : ''); }
          if (!T.st && !T.remoteView) lobbyDraw();
          if (m.t === 'hello' && !L.isHost) L.send(L.host, { k: 'hi' });
        } else if (m.t === 'msg') {
          var d = m.d || {};
          if (d.k === 'emo' || d.k === 'av') { relay(m.from, d); return; }
          if (L.isHost) {
            if (d.k === 'act') { var seat = T.seats.findIndex(function (s) { return s.pid === m.from; }); if (seat >= 0) apply(seat, d.a); }
            if (d.k === 'hi' && T.st) { seatNew(m.from); persist(); broadcast(); }
          } else {
            if (d.k === 'view') {
              T.remoteView = d.v; T.me = d.seat; T.seats = d.seats; if (!d.over) finished = false;
              T.turnEnd = d.te ? Date.now() + d.te : 0; T.info = d.info || null; T.pendingMe = !!d.pm;
              T.st = { _remote: true, turn: d.turn, over: d.over };
              $('tb-opts').innerHTML = CH.t({he: '<p class="ch-hint">🌐 Salon ' + esc(L.id) + (d.seat < 0 ? ' · 👀 ' + (d.pm ? 'vous entrez à la prochaine main' : 'vous regardez') : '') + '</p>', en: '<p class="ch-hint">🌐 Room ' + esc(L.id) + (d.seat < 0 ? ' · 👀 ' + (d.pm ? 'you join next hand' : 'watching') : '') + '</p>', fr: '<p class="ch-hint">🌐 Salon ' + esc(L.id) + (d.seat < 0 ? ' · 👀 ' + (d.pm ? 'vous entrez à la prochaine main' : 'vous regardez') : '') + '</p>', ru: '<p class="ch-hint">🌐 Комната ' + esc(L.id) + (d.seat < 0 ? ' · 👀 ' + (d.pm ? 'вы вступите со следующей раздачи' : 'вы наблюдаете') : '') + '</p>'});
              draw(); if (d.over) finish(d.over);
            }
            if (d.k === 'err') say(d.m);
            if (d.k === 'lobby') {
              T.st = null; T.remoteView = null; T.pendingMe = false; T.turnEnd = 0; finished = false;
              $('tb-win').innerHTML = ''; $('tb-board').innerHTML = ''; $('tb-log').innerHTML = ''; $('tb-status').textContent = ''; $('tb-score').textContent = '';
              lobbyDraw();
            }
          }
        }
      }
      L.connect();
    }
    function lobbyDraw() {
      if (!live) return;
      var link = CH.vsLink({ g: G, z: 'room:' + live.id }, 'room_' + G);
      var ppl = live.members.filter(function (x) { return x.on; }), np = Math.min(ppl.length, cfg.maxP);
      var want = Math.min(cfg.maxP, Math.max(cfg.minP, np, data.liveN || 0)), bots = want - np;
      var h = CH.t({he: '<div class="tb-live"><p class="ch-hint" style="margin:0">Code du salon</p><b dir="ltr" style="display:block;text-align:center;font-size:2.1rem;letter-spacing:.18em;line-height:1.15">', en: '<div class="tb-live"><p class="ch-hint" style="margin:0">Room code</p><b dir="ltr" style="display:block;text-align:center;font-size:2.1rem;letter-spacing:.18em;line-height:1.15">', fr: '<div class="tb-live"><p class="ch-hint" style="margin:0">Code du salon</p><b dir="ltr" style="display:block;text-align:center;font-size:2.1rem;letter-spacing:.18em;line-height:1.15">', ru: '<div class="tb-live"><p class="ch-hint" style="margin:0">Код комнаты</p><b dir="ltr" style="display:block;text-align:center;font-size:2.1rem;letter-spacing:.18em;line-height:1.15">'}) + esc(live.id) + '</b>' +
        CH.t({he: '<p style="margin:0">Dans le salon (', en: '<p style="margin:0">In the room (', fr: '<p style="margin:0">Dans le salon (', ru: '<p style="margin:0">В комнате ('}) + ppl.length + '):</p><ul style="list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:.35rem">' + ppl.map(function (x) {
          return '<li style="border:1px solid var(--line);border-radius:99px;padding:.25rem .7rem">' + (x.pid === live.host ? '👑 ' : '🙂 ') + esc(x.name) + (x.pid === live.pid ? CH.t({he: ' (vous)', en: ' (you)', fr: ' (vous)', ru: ' (вы)'}) : '') + '</li>';
        }).join('') + '</ul>' +
        '<div class="actions"><a class="btn btn-gold" target="_blank" rel="noopener" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(CH.t({he: '🃏 Venez jouer au ' + cfg.name + ' avec moi – salon ' + live.id + ':\n' + link, en: '🃏 Come play ' + cfg.name + ' with me – room ' + live.id + ':\n' + link, fr: '🃏 Venez jouer au ' + cfg.name + ' avec moi – salon ' + live.id + '\u202f:\n' + link, ru: '🃏 Сыграйте со мной в игру «' + cfg.name + '» – комната ' + live.id + ':\n' + link})) + '" id="tb-invite"><svg class="ic"><use href="#wa"/></svg>' + CH.t({he: ' Inviter des amis sur WhatsApp', en: ' Invite friends on WhatsApp', fr: ' Inviter des amis sur WhatsApp', ru: ' Пригласить друзей в WhatsApp'}) + '</a>' +
        CH.t({he: '<button class="btn btn-line" type="button" id="tb-copy">🔗 Copier le lien</button></div>', en: '<button class="btn btn-line" type="button" id="tb-copy">🔗 Copy link</button></div>', fr: '<button class="btn btn-line" type="button" id="tb-copy">🔗 Copier le lien</button></div>', ru: '<button class="btn btn-line" type="button" id="tb-copy">🔗 Скопировать ссылку</button></div>'});
      if (live.isHost) {
        h += CH.t({he: '<div id="tb-lx"></div><p class="ch-hint" style="margin:0">Combien de places à la table ? (l’ordinateur complète)</p><div class="ch-chips">', en: '<div id="tb-lx"></div><p class="ch-hint" style="margin:0">How many seats at the table? (the computer fills empty ones)</p><div class="ch-chips">', fr: '<div id="tb-lx"></div><p class="ch-hint" style="margin:0">Combien de places à la table\u202f? (l’ordinateur complète)</p><div class="ch-chips">', ru: '<div id="tb-lx"></div><p class="ch-hint" style="margin:0">Сколько мест за столом? (свободные займёт компьютер)</p><div class="ch-chips">'});
        for (var n = Math.max(cfg.minP, np); n <= cfg.maxP; n++) h += '<button type="button" data-ln="' + n + '" class="' + (n === want ? 'on' : '') + '" aria-pressed="' + (n === want) + '">' + n + '</button>';
        h += CH.t({he: '</div><div class="actions"><button class="btn btn-gold" type="button" id="tb-go">▶️ Commencer – ', en: '</div><div class="actions"><button class="btn btn-gold" type="button" id="tb-go">▶️ Start – ', fr: '</div><div class="actions"><button class="btn btn-gold" type="button" id="tb-go">▶️ Commencer – ', ru: '</div><div class="actions"><button class="btn btn-gold" type="button" id="tb-go">▶️ Начать – игроков: '}) + want + CH.t({he: ' joueurs' + (bots ? ' (' + bots + ' à l’ordinateur)' : '') + '</button></div>', en: ' players' + (bots ? ' (computer: ' + bots + ')' : '') + '</button></div>', fr: ' joueurs' + (bots ? ' (ordinateur\u202f: ' + bots + ')' : '') + '</button></div>', ru: (bots ? ' (компьютер: ' + bots + ')' : '') + '</button></div>'}) +
          '<p class="ch-hint">' + (CH.t({he: cfg.liveSeats ? 'Ceux qui arrivent après le début regardent et, à une table ouverte, entrent à la main suivante.' : 'Commencez quand tout le monde est là. Jusqu’à ' + cfg.maxP + ' joueurs.', en: cfg.liveSeats ? 'Anyone arriving after you start watches, and at an open table joins the next hand.' : 'Start when everyone is in. Up to ' + cfg.maxP + ' players.', fr: cfg.liveSeats ? 'Ceux qui arrivent après le début regardent et, à une table ouverte, entrent à la main suivante.' : 'Commencez quand tout le monde est là. Jusqu’à ' + cfg.maxP + ' joueurs.', ru: cfg.liveSeats ? 'Кто придёт после начала, наблюдает, а за открытым столом вступает со следующей раздачи.' : 'Начинайте, когда все соберутся. До ' + cfg.maxP + ' игроков.'})) + '</p>';
      } else h += CH.t({he: '<p class="ch-hint">On attend que le créateur du salon lance la partie…</p>', en: '<p class="ch-hint">Waiting for the room host to start…</p>', fr: '<p class="ch-hint">On attend que le créateur du salon lance la partie…</p>', ru: '<p class="ch-hint">Ждём, когда создатель комнаты начнёт игру…</p>'});
      h += '</div>';
      $('tb-opts').innerHTML = h;
      $('tb-invite').onclick = function () { CH.used(TOOL, 'room_invite'); };
      $('tb-copy').onclick = function () {
        var b = this; CH.used(TOOL, 'room_copy');
        var done = function () { b.textContent = CH.t({he: '✅ Lien copié', en: '✅ Link copied', fr: '✅ Lien copié', ru: '✅ Ссылка скопирована'}); setTimeout(function () { b.textContent = CH.t({he: '🔗 Copier le lien', en: '🔗 Copy link', fr: '🔗 Copier le lien', ru: '🔗 Скопировать ссылку'}); }, 2500); };
        try { navigator.clipboard.writeText(link).then(done, function () { window.prompt(CH.t({he: 'Copiez le lien :', en: 'Copy the link:', fr: 'Copiez le lien\u202f:', ru: 'Скопируйте ссылку:'}), link); }); } catch (e) { window.prompt(CH.t({he: 'Copiez le lien :', en: 'Copy the link:', fr: 'Copiez le lien\u202f:', ru: 'Скопируйте ссылку:'}), link); }
      };
      if (cfg.lobbyExtra && $('tb-lx')) cfg.lobbyExtra($('tb-lx'), live.isHost);
      $('tb-opts').querySelectorAll('[data-ln]').forEach(function (b) { b.onclick = function () { data.liveN = +b.getAttribute('data-ln'); var d = CH.load(G); d.liveN = data.liveN; CH.save(G, d); lobbyDraw(); }; });
      var go = $('tb-go'); if (go) go.onclick = liveStart;
    }
    function liveStart() {
      var ppl = live.members.filter(function (x) { return x.on; }).slice(0, cfg.maxP);
      // מי שפתח את החדר ראשון
      ppl.sort(function (a, b) { return (a.pid === live.pid ? -1 : 0) - (b.pid === live.pid ? -1 : 0); });
      T.seats = ppl.map(function (x) { return { name: x.name, kind: x.pid === live.pid ? 'me' : 'remote', pid: x.pid, on: true }; });
      var want = Math.min(cfg.maxP, Math.max(cfg.minP, T.seats.length, data.liveN || 0));
      var bn = cfg.botNames || CH.t({he: ['Roni', 'Noa', 'Itaï', 'Maya', 'Omer'], en: ['Roni', 'Noa', 'Itai', 'Maya', 'Omer'], fr: ['Roni', 'Noa', 'Itaï', 'Maya', 'Omer'], ru: ['Рони', 'Ноа', 'Итай', 'Майя', 'Омер']}); var k = 0;
      while (T.seats.length < want) { T.seats.push({ name: '🤖 ' + (bn[k] || CH.t({he: 'Ordinateur ' + (k + 1), en: 'Computer ' + (k + 1), fr: 'Ordinateur ' + (k + 1), ru: 'Компьютер ' + (k + 1)})), kind: 'bot' }); k++; }
      T.me = 0; T.watch = []; T.mv++; T.seed = G + '-' + Date.now().toString(36); T.st = cfg.init(T.seed, T.seats.length, names()); finished = false; started = false;
      $('tb-opts').innerHTML = CH.t({he: '<p class="ch-hint">🌐 Salon ' + esc(live.id) + ' · ' + T.seats.length + ' joueurs</p>', en: '<p class="ch-hint">🌐 Room ' + esc(live.id) + ' · ' + T.seats.length + ' players</p>', fr: '<p class="ch-hint">🌐 Salon ' + esc(live.id) + ' · ' + T.seats.length + ' joueurs</p>', ru: '<p class="ch-hint">🌐 Комната ' + esc(live.id) + ' · игроков: ' + T.seats.length + '</p>'});
      CH.used(TOOL, 'room_start', { n: T.seats.length });
      armClock(); persist(); broadcast(); draw(); loop();
    }
    // השחקן המרוחק: turn/over מגיעים מהמארח
    var _turn = cfg.turn, _over = cfg.over;
    cfg.turn = function (st) { return st && st._remote ? st.turn : _turn(st); };
    cfg.over = function (st) { return st && st._remote ? st.over : _over(st); };

    // ---------- פתיחה ----------
    var V = CH.vsIn && CH.vsIn.g === G && typeof CH.vsIn.z === 'string' && /^room:[a-z0-9]{4,10}$/.test(CH.vsIn.z) ? CH.vsIn : null;
    // חדר שהיינו בו בשעות האחרונות (רענון, טלפון שנרדם) – חוזרים אליו לבד
    var R = (function () { var d = CH.load(G), r = d.room; return cfg.reconnect && r && r.id && Date.now() - (r.at || 0) < 23.5 * 3600e3 ? { id: r.id, tab: d.tab } : null; })();
    function liveResume(id) {
      T.mode = 'live';
      document.querySelectorAll('#tb-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === 'live'); });
      liveLobby(); liveMsg(CH.t({he: '🔄 Retour au salon ' + id + '…', en: '🔄 Returning to room ' + id + '…', fr: '🔄 Retour au salon ' + id + '…', ru: '🔄 Возвращаемся в комнату ' + id + '…'})); joinRoom(id);
    }
    window.addEventListener('online', function () { if (live && live.retryNow) live.retryNow(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && live && live.retryNow) live.retryNow(); });
    if (V && R && R.id === V.z.slice(5)) liveResume(R.id);
    else if (V) {
      T.mode = 'live';
      document.querySelectorAll('#tb-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === 'live'); });
      CH.turnBanner(CH.t({he: '🌐 <b>Vous êtes invité au salon ' + esc(V.z.slice(5)) + '</b>' + (V.m ? ' par ' + esc(V.m) : '') + '. Écrivez votre prénom et entrez.', en: '🌐 <b>You’re invited to room ' + esc(V.z.slice(5)) + '</b>' + (V.m ? ' by ' + esc(V.m) : '') + '. Type your name and join.', fr: '🌐 <b>Vous êtes invité au salon ' + esc(V.z.slice(5)) + '</b>' + (V.m ? ' par ' + esc(V.m) : '') + '. Écrivez votre prénom et entrez.', ru: '🌐 <b>Вас пригласили в комнату ' + esc(V.z.slice(5)) + '</b>' + (V.m ? ', приглашает ' + esc(V.m) : '') + '. Напишите своё имя и заходите.'}));
      liveLobby();
      var o = $('tb-opts'); o.querySelector('.actions').innerHTML = CH.t({he: '<button class="btn btn-gold" type="button" id="tb-join">🌐 Entrer dans le salon</button>', en: '<button class="btn btn-gold" type="button" id="tb-join">🌐 Join the room</button>', fr: '<button class="btn btn-gold" type="button" id="tb-join">🌐 Entrer dans le salon</button>', ru: '<button class="btn btn-gold" type="button" id="tb-join">🌐 Войти в комнату</button>'});
      $('tb-join').onclick = function () { saveName(); CH.used(TOOL, 'room_join'); joinRoom(V.z.slice(5)); };
    } else if (R && R.tab === 'live') liveResume(R.id);
    else tab(CH.load(G).tab === 'phone' ? 'phone' : 'bot');
    return T;
  };
})();
