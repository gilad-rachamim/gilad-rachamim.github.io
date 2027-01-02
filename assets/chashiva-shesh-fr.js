// שש-בש – /kelim/chashiva/shesh-besh/
// חוקים מלאים: הכאה, עלייה מהבר, הוצאה הביתה, חובה לנצל כמה שיותר קוביות (ואם רק אחת – את הגבוהה), מרס.
// הקוביות נקבעות מראש לפי מספר המשחק ומספר התור (זרע), כך שאי אפשר "להטיל שוב" גם במשחק עם חבר בקישור.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_shesh', G = 'shesh';
  function $(id) { return document.getElementById(id); }
  if (!$('sb-board')) return;

  // ---------- מנוע ----------
  // p[0..23]: חיובי = לבן, שלילי = שחור. לבן נע מ-23 ל-0 (הבית: 0-5), שחור מ-0 ל-23 (הבית: 18-23).
  function startPos(seed) {
    var p = new Array(24).fill(0); p[23] = 2; p[12] = 5; p[7] = 3; p[5] = 5; p[0] = -2; p[11] = -5; p[16] = -3; p[18] = -5;
    return { p: p, bar: { w: 0, b: 0 }, off: { w: 0, b: 0 }, t: 'w', n: 1, s: seed };
  }
  function clone(s) { return { p: s.p.slice(), bar: { w: s.bar.w, b: s.bar.b }, off: { w: s.off.w, b: s.off.b }, t: s.t, n: s.n, s: s.s }; }
  function dice(s) { var r = CH.rng(s.s + ':' + s.n); return [1 + Math.floor(r() * 6), 1 + Math.floor(r() * 6)]; }
  function diceList(d) { return d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : [d[0], d[1]]; }
  function mine(s, i) { return s.t === 'w' ? s.p[i] > 0 : s.p[i] < 0; }
  function cnt(s, i) { return Math.abs(s.p[i]); }
  function allHome(s) {
    if (s.bar[s.t]) return false;
    for (var i = 0; i < 24; i++) if (mine(s, i) && (s.t === 'w' ? i > 5 : i < 18)) return false;
    return true;
  }
  // מהלך בודד: from = -1 (בר) או 0..23; to = 0..23 או 'off'
  function single(s, from, d) {
    var w = s.t === 'w';
    if (s.bar[s.t] && from !== -1) return null;
    if (from === -1) { if (!s.bar[s.t]) return null; var e = w ? 24 - d : d - 1; return open(s, e) ? { f: -1, to: e, d: d } : null; }
    if (!mine(s, from)) return null;
    var to = w ? from - d : from + d;
    if (to >= 0 && to < 24) return open(s, to) ? { f: from, to: to, d: d } : null;
    if (!allHome(s)) return null;
    if (to === -1 || to === 24) return { f: from, to: 'off', d: d };
    // קובייה גדולה מהנדרש: רק מהכלי הרחוק ביותר
    for (var i = 0; i < 24; i++) if (mine(s, i) && (w ? i > from : i < from)) return null;
    return { f: from, to: 'off', d: d };
  }
  function open(s, i) { var v = s.p[i]; return s.t === 'w' ? v >= -1 : v <= 1; }
  function apply(s, m) {
    var n = clone(s), w = s.t === 'w', sg = w ? 1 : -1, op = w ? 'b' : 'w';
    if (m.f === -1) n.bar[s.t]--; else n.p[m.f] -= sg;
    if (m.to === 'off') n.off[s.t]++;
    else { if (n.p[m.to] === -sg) { n.p[m.to] = 0; n.bar[op]++; m.hit = 1; } n.p[m.to] += sg; }
    return n;
  }
  function singles(s, ds) {
    var out = [], seen = {};
    ds.forEach(function (d) {
      if (seen[d]) return; seen[d] = 1;
      if (s.bar[s.t]) { var m = single(s, -1, d); if (m) out.push(m); return; }
      for (var i = 0; i < 24; i++) { var x = single(s, i, d); if (x) out.push(x); }
    });
    return out;
  }
  function without(ds, d) { var a = ds.slice(); a.splice(a.indexOf(d), 1); return a; }
  function maxUse(s, ds) {
    if (!ds.length || s.off[s.t] === 15) return 0;
    var best = 0, L = singles(s, ds);
    for (var k = 0; k < L.length; k++) { var v = 1 + maxUse(apply(s, L[k]), without(ds, L[k].d)); if (v > best) best = v; if (best === ds.length) break; }
    return best;
  }
  // המהלכים המותרים עכשיו, לפי חובת ניצול הקוביות
  function legalNow(s, ds) {
    var M = maxUse(s, ds); if (!M) return [];
    var L = singles(s, ds).filter(function (m) { return 1 + maxUse(apply(s, m), without(ds, m.d)) === M; });
    if (M === 1 && ds.length === 2 && ds[0] !== ds[1]) { var hi = Math.max(ds[0], ds[1]), H = L.filter(function (m) { return m.d === hi; }); if (H.length) L = H; }
    return L;
  }
  function pips(s, t) { var v = t === 'w' ? s.bar.w * 25 : s.bar.b * 25; for (var i = 0; i < 24; i++) { if (t === 'w' && s.p[i] > 0) v += s.p[i] * (i + 1); if (t === 'b' && s.p[i] < 0) v += -s.p[i] * (24 - i); } return v; }

  // ---------- המחשב: עובר על כל סדרות המהלכים ובוחר את העמדה הטובה ביותר ----------
  function sequences(s, ds, acc, out, seen) {
    var L = legalNow(s, ds);
    if (!L.length) { var k = JSON.stringify([s.p, s.bar, s.off]); if (!seen[k]) { seen[k] = 1; out.push({ s: s, ms: acc }); } return; }
    L.forEach(function (m) { sequences(apply(s, m), without(ds, m.d), acc.concat([m]), out, seen); });
  }
  function evalFor(s, me) {
    var op = me === 'w' ? 'b' : 'w', sg = me === 'w' ? 1 : -1, v = (pips(s, op) - pips(s, me)) * 1.0;
    v += (s.off[me] - s.off[op]) * 6 + (s.bar[op] - s.bar[me]) * 14;
    for (var i = 0; i < 24; i++) {
      var c = s.p[i] * sg; if (c <= 0) continue;
      var home = me === 'w' ? i <= 5 : i >= 18;
      if (c >= 2) v += home ? 7 : 4;
      if (c === 1) {
        // כמה כלים של היריב יכולים להגיע אליו (עד 12 צעדים)
        var shots = 0; for (var k = 1; k <= 12; k++) { var j = me === 'w' ? i + k : i - k; if (j >= 0 && j < 24 && s.p[j] * sg < 0) shots++; }
        if (s.bar[op]) shots++;
        v -= 3 + shots * 2.2 * (me === 'w' ? (24 - i) / 24 + .5 : (i + 1) / 24 + .5);
      }
    }
    return v;
  }
  var LEVELS = { 1: { name: 'facile', who: 'Le petit-fils', noise: 40 }, 2: { name: 'moyen', who: 'La voisine', noise: 6 }, 3: { name: 'difficile', who: 'L’oncle du marché', noise: 0 } };
  var SAY = {
    1: { hit: ['Oups, j’ai frappé ! Pardon 🙈', 'Waouh, touché !'], dbl: ['Double ! Quel bonheur !'], got: ['Ah ! C’était mon pion 😅'] },
    2: { hit: ['Rien de personnel, voisin 😉', 'Tu as laissé la case ouverte, j’en ai profité.'], dbl: ['Double, va préparer le café.'], got: ['Bon, je l’avais mérité.'] },
    3: { hit: ['Mon chéri, un pion seul, c’est un cadeau 😎', 'Sur la barre ! Prépare le thé en attendant.'], dbl: ['Le backgammon, c’est un art ! Double !', 'C’est comme ça qu’on lance chez nous, au marché.'], got: ['Pas de souci, je reviens.', 'La chance du débutant !'] }
  };
  function quip(lv, k) { var a = SAY[lv][k]; return '🤖 ' + LEVELS[lv].who + ': ' + a[Math.floor(Math.random() * a.length)]; }
  var COACH = window.SHC({ apply: apply, singles: singles, without: without, clone: clone, evalFor: evalFor, TH1: 6, TH2: 3 });
  function ilDay() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function shortDay(d) { return +d.slice(8, 10) + '.' + +d.slice(5, 7); }
  function botPlan(s, ds, lv) {
    var out = []; sequences(s, ds, [], out, {});
    var best = null, bv = -Infinity;
    out.forEach(function (o) { var v = evalFor(o.s, s.t) + (Math.random() - .5) * LEVELS[lv].noise; if (v > bv) { bv = v; best = o; } });
    return best ? best.ms : [];
  }

  // ---------- קידוד לקישור ----------
  function enc(s) { return JSON.stringify([s.t, s.n, s.p, s.bar.w, s.bar.b, s.off.w, s.off.b, s.s]); }
  function dec(z) {
    try {
      var a = JSON.parse(z); if (!Array.isArray(a) || a.length !== 8 || !Array.isArray(a[2]) || a[2].length !== 24) return null;
      var s = { t: a[0] === 'b' ? 'b' : 'w', n: a[1] | 0 || 1, p: a[2].map(function (x) { return Math.max(-15, Math.min(15, x | 0)); }), bar: { w: a[3] | 0, b: a[4] | 0 }, off: { w: a[5] | 0, b: a[6] | 0 }, s: String(a[7] || 'x').slice(0, 24) };
      var w = s.bar.w + s.off.w, b = s.bar.b + s.off.b; s.p.forEach(function (x) { if (x > 0) w += x; else b -= x; });
      return w === 15 && b === 15 ? s : null;
    } catch (e) { return null; }
  }

  // ---------- תחושה: קוביות, תנועת כלים, צלילים וקונפטי ----------
  var PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  var gen = 0, fresh = false, AC = null;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function die(x, used, k) {
    var h = ''; for (var i = 0; i < 9; i++) h += PIPS[x].indexOf(i) > -1 ? '<i></i>' : '<b></b>';
    return '<span class="die' + (used ? ' used' : '') + (fresh ? ' roll' : '') + '" style="--k:' + k + '" role="img" aria-label="' + x + '">' + h + '</span>';
  }
  function audio() {
    if (data.mute) return null;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; }
  }
  function tone(f, at, len, vol, type, f2) {
    var a = audio(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len);
  }
  function snd(k) {
    if (k === 'dice') { for (var i = 0; i < 7; i++) tone(500 + Math.random() * 900, i * .055 + Math.random() * .02, .04, .12, 'square', 180); }
    else if (k === 'move') tone(330, 0, .09, .25, 'triangle', 120);
    else if (k === 'hit') { tone(160, 0, .22, .35, 'sawtooth', 50); tone(720, .03, .12, .12, 'square', 240); }
    else if (k === 'win') [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, i * .13, .3, .2); });
  }
  function buzz(ms) { if (!data.mute && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  // מקום של אלמנט בתוך #sb-play (לא מושפע מסיבוב הלוח)
  function spot(el) {
    var x = 0, y = 0, root = $('sb-play'), n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; if (n && n !== root) { x += n.clientLeft; y += n.clientTop; } }
    return { x: x, y: y, w: el.offsetWidth };
  }
  function place(i) {
    if (i === 'off') return $('sb-off').firstElementChild;
    var box = $('sb-board').querySelector('[data-i="' + i + '"]'); if (!box) return null;
    var c = box.querySelectorAll('.ck'); return c.length ? c[c.length - 1] : box;
  }
  function ghost(t, a, b, hide) {
    var g = document.createElement('i'), w = a.w < 40 ? a.w : 26;
    if (b.w >= 40) b = { x: b.x + b.w / 2 - w / 2, y: b.y + 8, w: w };
    g.className = 'ck sb-fly ' + t; g.style.cssText = 'left:' + a.x + 'px;top:' + a.y + 'px;width:' + w + 'px';
    $('sb-play').appendChild(g); if (hide) hide.style.visibility = 'hidden';
    void g.offsetWidth; g.style.transform = 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y) + 'px)';
    setTimeout(function () { g.remove(); if (hide) hide.style.visibility = ''; }, 300);
  }
  // מבצע מהלך על הלוח עם תנועה: הכלי "עף" מהמקום הישן לחדש, וכלי מוכה עף לבר
  function moveFx(m, t, update) {
    var from = place(m.f), a = from && from.classList.contains('ck') ? spot(from) : null;
    update(); draw();
    snd(m.hit ? 'hit' : 'move'); buzz(m.hit ? 60 : 12);
    if (calm || !a) return;
    var to = place(m.to); if (!to) return;
    var b = spot(to); ghost(t, a, b, to.classList.contains('ck') ? to : null);
    if (m.hit) { var o = t === 'w' ? 'b' : 'w', bar = $('sb-board').querySelector('.sb-bar .ck.' + o); if (bar) ghost(o, { x: b.x, y: b.y, w: b.w }, spot(bar), bar); }
  }
  function confetti() {
    snd('win'); if (calm) return;
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    var col = ['#ffd23f', '#ff5a5f', '#0ec5c5', '#ffffff', '#d81b60', '#6c8cff'], P = [], t0 = Date.now();
    for (var i = 0; i < 170; i++) P.push({ x: Math.random() * W, y: -Math.random() * H * .8, vx: Math.random() * 3 - 1.5, vy: 2 + Math.random() * 4, s: 6 + Math.random() * 8, r: Math.random() * 6, c: col[i % col.length] });
    c.className = 'sb-confetti'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    (function f() {
      x.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.sin(p.r)) + 2); x.restore(); });
      if (Date.now() - t0 < 3200) requestAnimationFrame(f); else c.remove();
    })();
  }
  var THEMES = { sea: '🌊 Turquoise', wood: '🪵 Bois', night: '🌌 Nuit' };
  function drawLook() {
    $('sb-board').parentNode.setAttribute('data-theme', data.theme);
    $('sb-mute').textContent = data.mute ? '🔇 Son coupé' : '🔊 Son activé';
    $('sb-mute').setAttribute('aria-pressed', !data.mute);
    document.querySelectorAll('#sb-themes button').forEach(function (b) { var on = b.getAttribute('data-t') === data.theme; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }

  // ---------- תצוגה ----------
  var data = CH.load(G); data.lv = LEVELS[data.lv] ? data.lv : 2; data.col = data.col === 'b' ? 'b' : 'w';
  data.seat = data.seat === 'pass' || data.seat === 'same' ? data.seat : 'face';
  data.theme = data.theme === 'wood' || data.theme === 'night' ? data.theme : 'sea'; data.mute = data.mute ? 1 : 0;
  var day = ilDay(), turns = 0, notes = [], official = false;
  var mode = 'bot', S, T0, rem = [], rolled = false, sel = null, moved = [], over = null, busy = false, friend = null, started = false;
  var clock = CH.clock(null);
  function newSeed() { return Math.random().toString(36).slice(2, 10); }
  function persist() { var d = CH.load(G); d.lv = data.lv; d.col = data.col; d.cur = d.cur || {}; d.cur[mode] = { z: enc(T0 || S), over: over, fr: friend, sec: clock.sec, day: day, turns: turns, notes: notes, off: official }; d.seat = data.seat; d.theme = data.theme; d.mute = data.mute; CH.save(G, d); }
  function solo() { return mode === 'bot' || mode === 'daily'; }
  function myCol() { return mode === 'daily' ? 'w' : data.col; }
  function botLv() { return mode === 'daily' ? 3 : data.lv; }
  function viewer() { return solo() ? myCol() : mode === 'friend' ? (friend ? friend.me : 'w') : (data.seat === 'pass' ? S.t : 'w'); }
  function canAct() {
    if (over || busy) return false;
    if (mode === 'phone') return true;
    if (mode === 'friend') return friend && !friend.sent && S.t === friend.me;
    return S.t === myCol();
  }
  function who(t) { return t === 'w' ? 'Blancs' : 'Noirs'; }
  function legal() { return rolled ? legalNow(S, rem) : []; }
  function chk(t, n) {
    var h = '', show = Math.min(n, 5);
    for (var k = 0; k < show; k++) h += '<i class="ck ' + t + '">' + (k === show - 1 && n > 5 ? n : '') + '</i>';
    return h;
  }
  function draw() {
    var v = viewer(), L = legal(), from = {}, to = {};
    L.forEach(function (m) { from[m.f] = 1; if (sel !== null && m.f === sel) to[m.to] = 1; });
    // סדר העמודות: למטה מימין לשמאל, למעלה משמאל לימין (הבית של מי שמחזיק את הטלפון – למטה מימין)
    var bottom = [], top = [];
    for (var k = 0; k < 12; k++) { bottom.push(v === 'w' ? k : 23 - k); top.push(v === 'w' ? 12 + k : 11 - k); }
    bottom.reverse();
    var turned = mode === 'phone' && data.seat === 'face' && S.t === 'b' && !over;
    var nv = turned ? 'b' : v;
    $('sb-play').classList.toggle('turned', turned);
    function pt(i, up) {
      var c = S.p[i], t = c > 0 ? 'w' : 'b', cls = 'pt ' + (up ? 'up' : 'dn') + ' ' + (i % 2 ? 'o' : 'e') + (sel === i ? ' sel' : '') + (to[i] ? ' to' : '') + (canAct() && sel === null && from[i] ? ' can' : '');
      return '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="Case ' + (nv === 'w' ? i + 1 : 24 - i) + (c ? ', ' + Math.abs(c) + ' ' + who(t) : '') + '"><span class="tri"></span><span class="stack">' + (c ? chk(t, Math.abs(c)) : '') + '</span><small>' + (nv === 'w' ? i + 1 : 24 - i) + '</small></button>';
    }
    var h = '<div class="sb-half">' + top.slice(0, 6).map(function (i) { return pt(i, false); }).join('') + '</div>' +
      '<button type="button" class="sb-bar' + (sel === -1 ? ' sel' : '') + (canAct() && sel === null && from[-1] ? ' can' : '') + '" data-i="-1" aria-label="Barre"><span class="stack">' + chk(v === 'w' ? 'b' : 'w', S.bar[v === 'w' ? 'b' : 'w']) + '</span><span class="stack">' + chk(v, S.bar[v]) + '</span></button>' +
      '<div class="sb-half">' + top.slice(6).map(function (i) { return pt(i, false); }).join('') + '</div>' +
      '<div class="sb-half">' + bottom.slice(0, 6).map(function (i) { return pt(i, true); }).join('') + '</div>' +
      '<div class="sb-half">' + bottom.slice(6).map(function (i) { return pt(i, true); }).join('') + '</div>';
    $('sb-board').innerHTML = h;
    $('sb-off').innerHTML = '<button type="button" class="sb-offb' + (to.off ? ' to' : '') + '" data-i="off">🏠 Sortie<br><b>' + who(nv) + ' ' + S.off[nv] + '/15</b><small>' + who(nv === 'w' ? 'b' : 'w') + ' ' + S.off[nv === 'w' ? 'b' : 'w'] + '/15</small></button>';
    // קוביות
    var d = dice(S), used = diceList(d).length - rem.length;
    var dk = rolled ? [S.s, S.n, used].join(':') : '';
    if ($('sb-dice').getAttribute('data-k') !== dk) { $('sb-dice').innerHTML = rolled ? diceList(d).map(function (x, k) { return die(x, k < used, k); }).join('') : ''; $('sb-dice').setAttribute('data-k', dk); }
    fresh = false;
    $('sb-roll').hidden = !(canAct() && !rolled);
    $('sb-end').hidden = !(canAct() && rolled && !L.length);
    $('sb-reset').hidden = !(canAct() && rolled && moved.length);
    $('sb-coach').hidden = !(mode === 'bot' && canAct() && rolled && !L.length && moved.length);
    var tb = $('sb-turnbar'); tb.hidden = mode !== 'phone' || !!over; tb.className = 'sb-turnbar ' + S.t; tb.textContent = (S.t === 'w' ? '⚪ Au tour des Blancs' : '⚫ Au tour des Noirs');
    status();
  }
  function status() {
    var t;
    if (over) t = '🏁 ' + who(over.r) + ' : victoire' + (over.mars ? ' – gammon !' : '');
    else if (busy) t = '🤖 ' + LEVELS[botLv()].who + ' (ordinateur) joue…';
    else if (mode === 'friend' && friend && friend.sent) t = '📨 Envoyé. On attend le tour de ' + (friend.op || 'votre ami');
    else if (mode === 'friend' && friend && S.t !== friend.me) t = '⏳ Au tour de ' + (friend.op || 'votre ami');
    else if (!rolled) t = (mode === 'phone' ? 'Au tour des ' + who(S.t) : 'À vous de jouer (' + who(S.t) + ')') + ' · lancez les dés';
    else if (!legal().length) t = rem.length && !moved.length ? 'Aucun coup possible avec ces dés' : 'Terminé. Cliquez sur « Fin du tour »';
    else t = (mode === 'phone' ? who(S.t) + ': ' : '') + 'Choisissez un pion et sa destination' + (S.bar[S.t] ? ' (d’abord depuis la barre !)' : '');
    $('sb-status').textContent = t;
    $('sb-pips').textContent = 'Pips restants : ⚪ ' + pips(S, 'w') + ' · ⚫ ' + pips(S, 'b');
  }
  function say(t) { $('sb-msg').textContent = t || ''; }

  function roll() {
    if (!canAct() || rolled) return;
    if (!started) { started = true; clock.on = true; CH.used(TOOL, 'start', { mode: mode, level: solo() ? botLv() : 0 });
      if (mode === 'daily' && official) { var dd = CH.load(G); dd.dstart = day; CH.save(G, dd); } }
    rolled = true; fresh = true; snd('dice'); buzz(25); rem = diceList(dice(S)); moved = []; T0 = clone(S); sel = null;
    var st = $('sb-board').getBoundingClientRect(); if (st.top < 0 || st.bottom > window.innerHeight) $('sb-board').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    var L = legal(); say(L.length ? '' : '😕 Aucun coup possible. Cliquez sur « Fin du tour ».'); $('sb-tip').hidden = true;
    if (L.length && L.every(function (m) { return m.f === L[0].f; })) sel = L[0].f;
    draw();
  }
  $('sb-roll').onclick = roll;
  function tapAt(i) {
    if (!canAct() || !rolled) return;
    var L = legal();
    if (sel !== null) {
      var ms = L.filter(function (m) { return m.f === sel && String(m.to) === String(i); });
      if (ms.length) {
        // אם כמה קוביות מובילות לאותו מקום (אין דבר כזה במהלך בודד) – לוקחים את הראשונה
        var m = ms[0];
        moveFx(m, S.t, function () {
          S = apply(S, m); rem = without(rem, m.d); moved.push(m); sel = null;
          if (S.off[S.t] === 15) return;
          var L2 = legal();
          sel = L2.length && L2.some(function (x) { return x.f === m.to; }) ? m.to : (L2.length && L2.every(function (x) { return x.f === L2[0].f; }) ? L2[0].f : null);
          if (sel === 'off') sel = null;
        });
        say(m.hit ? (solo() ? quip(botLv(), 'got') : '💥 Pion frappé ! Le pion adverse est parti sur la barre') : m.to === 'off' ? '🏠 Un pion est sorti' : '');
        if (S.off[S.t] === 15) return endTurn();
        return;
      }
    }
    if (i === 'off') return;
    i = +i;
    if (L.some(function (m) { return m.f === i; })) { sel = sel === i ? null : i; say(''); }
    else { sel = null; if (S.bar[S.t]) say('D’abord, remettez le pion de la barre en jeu'); }
    draw();
  }
  $('sb-board').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) tapAt(b.getAttribute('data-i')); });
  $('sb-off').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) tapAt('off'); });
  $('sb-reset').onclick = function () { if (!T0) return; S = clone(T0); rem = diceList(dice(S)); moved = []; sel = null; say('↶ Le tour est revenu au début'); $('sb-tip').hidden = true; draw(); };
  $('sb-coach').onclick = function () {
    var box = $('sb-tip'), a = clone(T0), b = clone(S);
    box.hidden = false; box.textContent = '💡 Le coach réfléchit…';
    setTimeout(function () {
    if (S.n !== b.n || !moved.length) return;
    var r = COACH.review(a, diceList(dice(a)), b);
    box.innerHTML = r ? '<b>💡 Le coach :</b> ' + r.why + '<br>L’ordinateur aurait préféré : <b>' + r.move + '</b>.<br><small>Vous pouvez cliquer sur « Recommencer le tour » pour réessayer, ou continuer tel quel.</small>'
      : '<b>💡 Le coach :</b> Bon coup, rien à signaler. ✓';
    CH.used(TOOL, 'coach', { found: r ? 1 : 0 });
    }, 40);
  };
  $('sb-play').addEventListener('animationend', function () { this.classList.remove('spin'); });
  $('sb-end').onclick = function () { endTurn(); };
    $('sb-new').onclick = function () { if (!over && started && !confirm('Commencer une nouvelle partie ?')) return; newGame(); };

  function endTurn() {
    var who0 = S.t;
    $('sb-tip').hidden = true;
    if (mode === 'daily' && who0 === 'w') {
      turns++;
      if (moved.length && T0) (function (a, b, n, list) {
        // אחרי הציור, כדי שהמסך לא ייתקע בזמן שהמאמן חושב
        setTimeout(function () { var rv = COACH.review(a, diceList(dice(a)), b); if (rv && list === notes) { notes.push({ n: n, why: rv.why, move: rv.move, gap: rv.gap, d: dice(a) }); if (mode === 'daily') persist(); } }, 60);
      })(clone(T0), clone(S), turns, notes);
    } else if (solo() && who0 === myCol()) turns++;
    if (S.off[who0] === 15) { over = { r: who0, mars: S.off[who0 === 'w' ? 'b' : 'w'] === 0 }; }
    else { S.t = who0 === 'w' ? 'b' : 'w'; S.n++; }
    rolled = false; rem = []; sel = null; T0 = null; var last = moved; moved = [];
    persist(); draw();
    if (over) return finish();
    if (solo() && S.t !== myCol()) { busy = true; draw(); botSoon(500); }
    if (mode === 'friend') sendTurn(last);
    if (mode === 'phone') {
      say(data.seat === 'face' ? '🎲 Au tour des ' + who(S.t) + '. Le plateau a pivoté vers vous.' : data.seat === 'pass' ? '📱 Passez le téléphone aux ' + who(S.t) + '.' : '🎲 Au tour des ' + who(S.t) + '.');
      if (data.seat === 'face') { $('sb-play').classList.add('spin'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} }
    }
  }
  function botSoon(ms) { var g = gen; setTimeout(function () { if (g === gen) botTurn(); }, ms); }
  function botTurn() {
    var ds = diceList(dice(S)), lv = botLv(), plan = botPlan(S, ds, lv), d = dice(S);
    say(d[0] === d[1] ? quip(lv, 'dbl') : '🤖 ' + LEVELS[lv].who + ' a lancé ' + d[0] + ' et ' + d[1] + (plan.length ? '' : ' – et n’a aucun coup possible'));
    var k = 0, g = gen;
    function step() {
      if (g !== gen) return;
      if (k < plan.length) {
        var m = plan[k++], t = S.t; moveFx(m, t, function () { S = apply(S, m); rem = ds.slice(k); }); if (m.hit) say(quip(lv, 'hit'));
        setTimeout(step, 460); return;
      }
      busy = false; endTurn();
    }
    rolled = true; fresh = true; rem = ds.slice(); snd('dice'); draw();
    setTimeout(step, 750);
  }

  // ---------- עם חבר ----------
  function sendTurn(last) {
    friend.sent = true; persist(); draw();
    var d = dice({ s: S.s, n: S.n - 1 });
    CH.turnSend({ el: $('sb-send'), tool: TOOL, p: { g: G, z: enc(S), i: friend.id, o: friend.op || '' },
      title: over ? '📨 Envoyer le dernier tour à votre ami' : '📨 Maintenant, au tour de ' + (friend.op || 'votre ami'),
      msg: function (nm) { return '🎲 ' + (nm || 'Un ami') + ' a lancé ' + d[0] + ' et ' + d[1] + ' au backgammon' + (over ? ' – et a gagné ! 😉' : '') + '. À vous de jouer :'; } });
    CH.used(TOOL, 'turn', { n: S.n });
  }
  function friendStart(theyStart) {
    S = startPos(newSeed()); T0 = null; rolled = false; rem = []; moved = []; sel = null; over = null; started = false; clock.set(0);
    friend = { id: Math.random().toString(36).slice(2, 9), me: theyStart ? 'b' : 'w', op: '' };
    $('sb-send').innerHTML = ''; $('sb-win').innerHTML = '';
    if (theyStart) { sendTurn([]); say('Envoyez le lien à votre ami. Il joue les blancs et commence.'); } else say('Vous jouez les blancs et commencez. Lancez les dés, jouez, puis envoyez à votre ami.');
    persist(); draw();
  }
  $('sb-fr-me').onclick = function () { friendStart(false); };
  $('sb-fr-them').onclick = function () { friendStart(true); };

  function finish() {
    clock.on = false; $('sb-send').innerHTML = '';
    if (mode === 'daily') return finishDaily();
    var me = viewer(), iWon = mode === 'phone' || over.r === me;
    if (mode === 'friend' && over.r === me) sendTurn([]);
    if (!iWon) {
      $('sb-win').innerHTML = '<div class="ch-win"><h2>' + (mode === 'friend' ? '💪 Cette fois, victoire de ' + CH.esc(friend.op || 'votre ami') : '💪 Cette fois, ' + LEVELS[data.lv].who + ' (ordinateur) a gagné') + (over.mars ? ' (gammon)' : '') + '</h2><div class="ch-next"><button class="btn btn-gold" type="button" id="sb-again">Nouvelle partie</button></div></div>';
      $('sb-again').onclick = function () { newGame(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      CH.used(TOOL, 'end', { mode: mode, r: 'lose' }); return;
    }
    confetti();
    var st = mode === 'phone' ? CH.stats(G) : CH.record(G, true, clock.sec, 0);
    CH.used(TOOL, 'win', { mode: mode, level: mode === 'bot' ? data.lv : 0, mars: over.mars ? 1 : 0 });
    var vs = mode === 'bot' ? 'contre l’ordinateur de niveau ' + LEVELS[data.lv].name : mode === 'friend' ? 'contre ' + (friend.op || 'mon ami') : '';
    CH.win({ tool: TOOL, el: $('sb-win'), daily: mode !== 'phone', stats: st,
      title: mode === 'phone' ? '🏁 ' + who(over.r) + ' : victoire !' + (over.mars ? ' Gammon !' : '') : '🎲 Vous avez gagné' + (vs ? ' ' + vs : '') + (over.mars ? ' – par gammon !' : '!') + ' 🎉',
      line: '<span>🏠 <b>15/15 à la maison</b></span><span>⏱ ' + CH.fmt(clock.sec) + '</span>' + (over.mars ? '<span>✌️ Gammon – victoire double</span>' : ''),
      share: '🎲 J’ai gagné ' + (vs || '') + ' au backgammon' + (over.mars ? ' – par gammon !' : '!') + '\nGratuit et sans publicité. Venez jouer avec moi :',
      next: [{ label: 'Nouvelle partie', fn: newGame }].concat(mode === 'bot' && data.lv < 3 ? [{ label: 'Essayer le niveau ' + LEVELS[data.lv + 1].name, fn: function () { data.lv++; newGame(); } }] : []) });
  }
  // ---------- אתגר יומי: אותן קוביות לכולם ----------
  function finishDaily() {
    var won = over.r === 'w', margin = pips(S, won ? 'b' : 'w'), acc = turns ? Math.round(100 * (turns - notes.length) / turns) : 100;
    var res = (won ? 'J’ai battu l’oncle du marché' : 'L’oncle du marché m’a battu') + (over.mars ? ' par gammon' : '') + ' avec un écart de ' + margin + ' pips, en ' + turns + ' tours, précision ' + acc + '%';
    var msg = '🎲 Backgammon du jour ' + shortDay(day) + ': ' + res + '.\nLes mêmes dés pour tout le monde. Saurez-vous faire mieux ?\nhttps://hakelim.com/kelim/chashiva/shesh-besh/fr/#daily';
    var d = CH.load(G); if (official && !(d.daily && d.daily.day === day)) { d.daily = { day: day, text: res }; CH.save(G, d); if (won) CH.record(G, true, clock.sec, 0); }
    var list = notes.slice().sort(function (a, b) { return b.gap - a.gap; }).slice(0, 3).map(function (x) {
      return '<li><b>Tour ' + x.n + ' (' + x.d[0] + ' et ' + x.d[1] + '):</b> ' + x.why + ' L’ordinateur aurait préféré : ' + x.move + '.</li>';
    }).join('');
    if (won) confetti();
    $('sb-win').innerHTML = '<div class="ch-win"><h2>' + (won ? '🎉 Vous avez gagné !' : '💪 Cette fois, l’oncle a gagné') + (over.mars ? ' Gammon !' : '') + '</h2><p>Écart : <b>' + margin + '</b> pips · <b>' + turns + '</b> tours · précision <b>' + acc + '%</b></p>' +
      (official ? '<p>C’est votre résultat officiel du jour. Demain, de nouveaux dés.</p>' : '<p>Partie d’entraînement. Le résultat officiel est celui du premier essai.</p>') +
      (list ? '<div class="sb-notes"><b>💡 Le coach dit :</b><ul>' + list + '</ul></div>' : '<p>💡 Le coach : je n’ai trouvé aucune erreur évidente. Bravo !</p>') +
      '<div class="ch-next"><a class="btn btn-gold" data-share-tool="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">📤 Défier des amis sur WhatsApp</a><button class="btn btn-line" type="button" id="sb-again">Rejouer pour s’entraîner</button></div></div>';
    $('sb-again').onclick = function () { newGame(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    CH.used(TOOL, 'daily_end', { r: won ? 'win' : 'lose', acc: acc, off: official ? 1 : 0 });
  }
  function newGame() {
    gen++;
    $('sb-win').innerHTML = ''; $('sb-send').innerHTML = ''; CH.turnBanner(''); $('sb-tip').hidden = true; turns = 0; notes = [];
    if (mode === 'daily') day = ilDay();
    if (mode === 'friend') { friendStart(false); return; }
    S = startPos(mode === 'daily' ? 'daily-' + day + '-v1' : newSeed()); T0 = null; rolled = false; rem = []; moved = []; sel = null; over = null; started = false; busy = false; clock.set(0); clock.on = false;
    if (mode === 'daily') {
      var dl = CH.load(G); official = dl.dstart !== day;
      say((official ? '⭐ Le défi du ' + shortDay(day) + ' : vous jouez les blancs contre l’oncle du marché (ordinateur). Cet essai est l’essai officiel.' : 'Partie d’entraînement avec les dés du jour. ' + (dl.daily && dl.daily.day === day ? 'Votre résultat : ' + dl.daily.text + '.' : '')));
      persist(); drawOpts(); draw(); return;
    }
    say(mode === 'bot' ? (data.col === 'b' ? 'Vous jouez les noirs. ' + LEVELS[data.lv].who + ' (ordinateur) commence.' : 'Vous jouez les blancs contre ' + LEVELS[data.lv].who + ' (ordinateur). Lancez les dés !') : data.seat === 'face' ? 'Posez le téléphone entre vous. Les blancs commencent.' : 'Les blancs commencent.');
    persist(); drawOpts(); draw();
    if (mode === 'bot' && data.col === 'b') { busy = true; draw(); botSoon(600); }
  }
  function drawOpts() {
    $('sb-botopts').hidden = mode !== 'bot'; $('sb-fropts').hidden = mode !== 'friend'; $('sb-phopts').hidden = mode !== 'phone';
    document.querySelectorAll('#sb-seats button').forEach(function (b) {
      var on = b.getAttribute('data-s') === data.seat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.onclick = function () { data.seat = b.getAttribute('data-s'); persist(); drawOpts(); draw(); CH.used(TOOL, 'seat', { seat: data.seat }); };
    });
    $('sb-levels').innerHTML = [1, 2, 3].map(function (l) { return '<button type="button" data-l="' + l + '" class="' + (data.lv == l ? 'on' : '') + '">🤖 ' + LEVELS[l].who + ' · ' + LEVELS[l].name + '</button>'; }).join('') +
      '<span class="ch-sep"></span>' + ['w', 'b'].map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (data.col === c ? 'on' : '') + '">' + (c === 'w' ? '⚪ Je suis les blancs' : '⚫ Je suis les noirs') + '</button>'; }).join('');
    $('sb-levels').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { if (b.hasAttribute('data-l')) data.lv = +b.getAttribute('data-l'); else data.col = b.getAttribute('data-c'); newGame(); CH.used(TOOL, 'level', { level: data.lv, col: data.col }); };
    });
  }
  function tab(m) {
    gen++; CH.vsReset(); mode = m;
    document.querySelectorAll('#sb-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    $('sb-win').innerHTML = ''; $('sb-send').innerHTML = ''; say('');
    var cur = (CH.load(G).cur || {})[m];
    if (cur && dec(cur.z) && !(m === 'friend' && !cur.fr) && !(m === 'daily' && cur.day !== ilDay())) {
      turns = cur.turns || 0; notes = cur.notes || []; official = !!cur.off; day = cur.day || ilDay(); $('sb-tip').hidden = true;
      S = dec(cur.z); T0 = null; over = cur.over || null; friend = cur.fr || null; rolled = false; rem = []; moved = []; sel = null; busy = false; started = true; clock.set(cur.sec || 0); clock.on = !over;
      drawOpts(); draw();
      if (m === 'friend' && friend.sent && !over) sendTurn([]); if (m === 'daily') say('⭐ Vous reprenez le défi du ' + shortDay(day) + ' contre l’oncle du marché (ordinateur).'); if (m === 'daily' && over) finishDaily();
      if (solo() && !over && S.t !== myCol()) { busy = true; draw(); botSoon(500); }
    } else newGame();
    var d = CH.load(G); d.tab = m; CH.save(G, d);
  }
  document.querySelectorAll('#sb-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });

  $('sb-themes').innerHTML = Object.keys(THEMES).map(function (k) { return '<button type="button" data-t="' + k + '">' + THEMES[k] + '</button>'; }).join('');
  $('sb-themes').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; data.theme = b.getAttribute('data-t'); var d = CH.load(G); d.theme = data.theme; CH.save(G, d); drawLook(); CH.used(TOOL, 'theme', { theme: data.theme }); });
  $('sb-mute').onclick = function () { data.mute = data.mute ? 0 : 1; var d = CH.load(G); d.mute = data.mute; CH.save(G, d); drawLook(); snd('move'); };
  drawLook();

  var V = CH.vsIn && CH.vsIn.g === G ? CH.vsIn : null, P0 = V && dec(V.z);
  if (P0) {
    mode = 'friend';
    document.querySelectorAll('#sb-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === 'friend'); });
    var prev = ((CH.load(G).cur || {}).friend) || {}, same = prev.fr && prev.fr.id === V.i;
    S = P0; T0 = null; rolled = false; rem = []; moved = []; sel = null;
    friend = { id: String(V.i || '').slice(0, 12) || 'x', me: S.t, op: V.m || (same && prev.fr.op) || '' };
    started = true; clock.set(same ? prev.sec || 0 : 0); clock.on = true;
    over = null; ['w', 'b'].forEach(function (t) { if (S.off[t] === 15) over = { r: t, mars: S.off[t === 'w' ? 'b' : 'w'] === 0 }; });
    var pd = S.n > 1 ? dice({ s: S.s, n: S.n - 1 }) : null;
    CH.turnBanner('🎲 <b>' + (over ? 'La partie est terminée' : 'C’est votre tour !') + '</b> ' + (pd ? CH.esc(friend.op || 'Votre ami') + ' a lancé ' + pd[0] + ' et ' + pd[1] + '.' : CH.esc(friend.op || 'Votre ami') + ' vous a invité à jouer au backgammon.') + (over ? '' : ' Vous jouez les ' + who(S.t) + '.'));
    CH.used(TOOL, 'turn_open');
    persist(); drawOpts(); draw();
    if (over) finish();
  } else tab(location.hash === '#daily' ? 'daily' : CH.load(G).tab || 'daily');
})();
