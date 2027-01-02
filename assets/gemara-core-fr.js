/* מסע הגמרא – מנוע משותף: נקודות, רצף, לבבות, צלילים, חידון, מבחנים, תעודה, פרס. אחסון רק ב-localStorage (gemara_*). */
(function () {
  'use strict';
  var P = 'gemara_', EP = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
  var GM = window.GM = { data: {}, G: {} };
  function ld() { try { return JSON.parse(localStorage.getItem(P + 'state')) || {}; } catch (e) { return {}; } }
  var S = GM.S = ld();
  S.xp = S.xp || 0; S.streak = S.streak || 0; S.dxp = S.dxp || {}; S.goal = S.goal || 30; S.ach = S.ach || {}; S.srs = S.srs || {}; S.units = S.units || {};
  S.nick = S.nick || ''; S.ex = S.ex || {}; S.ch = S.ch || []; S.sound = S.sound === 0 ? 0 : 1; S.pz = S.pz || {}; S.mv = S.mv || {}; S.tm = S.tm || {};
  function sv() { try { localStorage.setItem(P + 'state', JSON.stringify(S)); } catch (e) {} }
  GM.save = sv;
  function day(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  GM.day = day;
  var lastEv = {};
  GM.ev = function (name, p) {
    var k = name, now = Date.now(); if (lastEv[k] && now - lastEv[k] < 30000) return; lastEv[k] = now;
    try { if (window.toolUsed) window.toolUsed(name, p || {}); else if (window.gtag) gtag('event', name, p || {}); } catch (e) {}
  };
  GM.$ = function (s, r) { return (r || document).querySelector(s); };
  GM.el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  GM.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  GM.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  GM.level = function () { return Math.floor(Math.sqrt(S.xp / 25)) + 1; };
  GM.sefaria = function (ref) { return 'https://www.sefaria.org/' + ref + '?lang=he'; };
  GM.load = function (name) {
    if (GM.data[name]) return Promise.resolve(GM.data[name]);
    return fetch('/assets/gemara-' + name + '.json').then(function (r) { return r.json(); }).then(function (d) { GM.data[name] = d; return d; });
  };
  GM.ROLES = { mishna: 'Michna', braita: 'Baraïta', amora: 'Enseignement d’un Amora', sheela: 'Question', kushya: 'Kouchia', teruts: 'Térouts', raya: 'Preuve', dchiya: 'Réfutation', mach: 'Controverse', maskana: 'Conclusion' };
  GM.CATS = { mekor: 'Citation d’une source (michna ou baraïta)', sheela: 'Question', kushya: 'Kouchia', teruts: 'Térouts', raya: 'Preuve', dchiya: 'Réfutation', mach: 'Controverse', maskana: 'Conclusion', mivne: 'Transition et structure' };

  /* ---------- צליל ---------- */
  var AC = null;
  function tone(f, t0, d, type, v) {
    if (!S.sound) return; try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .15, AC.currentTime + t0); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t0 + d);
      o.connect(g); g.connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + .02);
    } catch (e) {}
  }
  GM.snd = function (k) {
    if (k === 'ok') { tone(660, 0, .12); tone(880, .1, .18); }
    else if (k === 'bad') { tone(180, 0, .25, 'sawtooth', .1); }
    else if (k === 'win') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .12, .25); }); }
    else if (k === 'lvl') { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .09, .3, 'triangle'); }); }
    else if (k === 'tap') { tone(440, 0, .05, 'square', .06); }
  };

  /* ---------- מוזיקת רקע (נוצרת בדפדפן, בלי קבצים) ---------- */
  var MUS = { none: 'Sans musique', calm: 'Mélodie calme', nigun: 'Niggoun de yéchiva rythmé', focus: 'Concentration paisible' };
  GM.MUS = MUS; var mt = null, mi = 0;
  var SC = { calm: [0, 3, 5, 7, 10, 12], nigun: [0, 1, 4, 5, 7, 8, 11, 12], focus: [0, 2, 4, 7, 9, 12] };
  function mstep() {
    var k = S.music || 'none'; if (k === 'none' || !S.sound) { mt = null; return; }
    var sc = SC[k], base = k === 'nigun' ? 220 : 196, n = sc[Math.floor(Math.random() * sc.length)], f = base * Math.pow(2, n / 12), d = k === 'nigun' ? .28 : k === 'calm' ? .9 : 1.4;
    if (!window.__GM_TEST_NOAUDIO) { tone(f, 0, d * 1.6, k === 'nigun' ? 'triangle' : 'sine', .05); if (mi % 4 === 0) tone(base / 2, 0, d * 3, 'sine', .04); if (k === 'nigun' && mi % 2 === 0) tone(f * 1.5, d / 2, d, 'triangle', .03); }
    mi++; mt = setTimeout(mstep, d * 1000);
  }
  document.addEventListener('pointerdown', function f1() { document.removeEventListener('pointerdown', f1); GM.musicStart(); });
  GM.musicStart = function () { if (mt) clearTimeout(mt); mt = null; if ((S.music || 'none') !== 'none' && S.sound) { mi = 0; mt = setTimeout(mstep, 50); } };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (mt) clearTimeout(mt); mt = null; } else GM.musicStart(); });
  GM.pop = function (text, node) {
    var r = node ? node.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    var p = GM.el('div', 'gm-pop', GM.esc(text)); p.style.left = Math.max(8, r.left + r.width / 2 - 20) + 'px'; p.style.top = Math.max(60, r.top) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1000);
  };
  GM.confetti = function () {
    var E = ['🎉', '⭐', '✨', '📜', '🌟', '🎊']; for (var i = 0; i < 26; i++) {
      var c = GM.el('div', 'gm-cf', E[i % E.length]); c.style.left = Math.random() * 96 + 'vw'; c.style.animationDelay = Math.random() * .8 + 's'; document.body.appendChild(c); (function (c) { setTimeout(function () { c.remove(); }, 3200); })(c);
    }
  };
  GM.toast = function (m) { var t = GM.el('div', 'gm-toast', m); document.body.appendChild(t); GM.snd('lvl'); setTimeout(function () { t.remove(); }, 3600); };

  /* ---------- נקודות, רצף, הישגים ---------- */
  var ACH = [
    ['first', '🌱', 'Première unité', function () { return GM.units() >= 1; }], ['s3', '🔥', 'Série de 3 jours', function () { return S.streak >= 3; }],
    ['s7', '🏅', 'Série d’une semaine', function () { return S.streak >= 7; }], ['x100', '⭐', '100 points', function () { return S.xp >= 100; }],
    ['x500', '🌟', '500 points', function () { return S.xp >= 500; }], ['x2000', '👑', '2 000 points', function () { return S.xp >= 2000; }],
    ['w50', '📖', '50 mots appris', function () { return GM.learned() >= 50; }], ['w150', '📚', '150 mots appris', function () { return GM.learned() >= 150; }],
    ['perf', '💎', 'Unité sans faute', function () { return S.perfect; }], ['pz', '✍️', 'Ponctuation 90 et plus', function () { return S.pz90; }],
    ['cert', '📜', 'Examen réussi', function () { return Object.keys(S.ex).some(function (k) { return S.ex[k]; }); }]
  ];
  GM.ACH = ACH;
  GM.units = function () { var n = 0; for (var k in S.units) n += S.units[k]; return n; };
  GM.learned = function () { var n = 0; for (var k in S.srs) if (S.srs[k].ok > 0) n++; return n; };
  GM.addXp = function (n, tool, node) {
    if (n <= 0) return; var t = day(), lv0 = GM.level();
    if (S.last !== t) { var y = new Date(); y.setDate(y.getDate() - 1); S.streak = (S.last === day(y)) ? S.streak + 1 : 1; S.last = t; }
    S.xp += n; S.dxp[t] = (S.dxp[t] || 0) + n; GM.pop('+' + n, node);
    ACH.forEach(function (a) { if (!S.ach[a[0]] && a[3]()) { S.ach[a[0]] = t; setTimeout(function () { GM.toast('🏆 Nouveau succès : ' + a[2] + ' ' + a[1]); }, 600); } });
    if (GM.level() > lv0) setTimeout(function () { GM.toast('⬆️ Vous passez au niveau ' + GM.level() + '!'); GM.confetti(); }, 300);
    sv(); GM.hud(); GM.ev('gemara_xp', { tool: tool || '' });
  };
  GM.hud = function (box) {
    if (box) GM._hudBox = box; box = GM._hudBox; if (!box) return;
    var t = day(), dx = S.dxp[t] || 0, pc = Math.min(100, Math.round(dx * 100 / S.goal));
    var streakOn = S.last === t || S.last === (function () { var y = new Date(); y.setDate(y.getDate() - 1); return day(y); })();
    box.className = 'gm-hud'; box.innerHTML = '<span class="it">🔥 Série <b>' + (streakOn ? S.streak : 0) + '</b></span><span class="it">⭐ <b>' + S.xp + '</b> points</span><span class="it">🎖 Niveau <b>' + GM.level() + '</b></span>' +
      '<button type="button" class="gm-snd" aria-pressed="' + (S.sound ? 'true' : 'false') + '">' + (S.sound ? '🔊 Sons' : '🔇 Muet') + '</button><label class="gm-snd">🎵 <select class="gm-ms" aria-label="Musique de fond">' + Object.keys(GM.MUS).map(function (k) { return '<option value="' + k + '"' + ((S.music || 'none') === k ? ' selected' : '') + '>' + GM.MUS[k] + '</option>'; }).join('') + '</select></label>' +
      '<div class="gm-goal" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '" aria-label="Objectif du jour"><i style="width:' + pc + '%"></i></div><div class="gm-goal-t">Objectif du jour : ' + Math.min(dx, S.goal) + ' sur ' + S.goal + ' points' + (dx >= S.goal ? ' ✅' : '') + '</div>';
    GM.$('.gm-snd', box).onclick = function () { S.sound = S.sound ? 0 : 1; sv(); GM.hud(); if (S.sound) GM.snd('ok'); GM.musicStart(); };
    GM.$('.gm-ms', box).onchange = function () { S.music = this.value; sv(); GM.musicStart(); if (S.music !== 'none') GM.snd('ok'); GM.ev('gemara_music', { k: S.music }); };
  };

  /* ---------- חזרה מרווחת ---------- */
  var BOX = [0, 1, 3, 7, 14, 30];
  GM.srsMark = function (key, ok) {
    var r = S.srs[key] || { box: 0, ok: 0, bad: 0, next: 0 }; if (ok) { r.box = Math.min(5, r.box + 1); r.ok++; } else { r.box = 0; r.bad++; }
    r.next = Date.now() + BOX[r.box] * 864e5; S.srs[key] = r; sv();
  };
  GM.due = function (prefix) { var out = [], now = Date.now(); for (var k in S.srs) { if (k.indexOf(prefix) === 0 && S.srs[k].next <= now && (S.srs[k].bad > 0)) out.push(k.slice(prefix.length)); } return out; };

  /* ---------- יוצרי שאלות ---------- */
  function pick(arr, n, not) { var o = GM.shuffle(arr.filter(function (x) { return not.indexOf(x) < 0; })); return o.slice(0, n); }
  function mcq(q, correct, wrongs, extra) { var o = GM.shuffle([correct].concat(wrongs)); var r = { t: 'mcq', q: q, opts: o, a: o.indexOf(correct) }; for (var k in extra) r[k] = extra[k]; return r; }
  function blank(ex, w) { var parts = ex.split(' '), wt = w.split(' '); for (var i = 0; i <= parts.length - wt.length; i++) { if (parts.slice(i, i + wt.length).join(' ') === w) { parts.splice(i, wt.length, '_____'); return parts.join(' '); } } return null; }
  var G = GM.G;
  GM.X = { tips: {}, uses: {}, avoid: {}, build: [] };
  GM.loadX = function () { return GM.load('milim-extra').then(function (x) { GM.X = x; return x; }, function () { return GM.X; }); };
  function meanings(w) { var u = GM.X.uses[w.w]; return [w.he].concat(GM.X.avoid[w.w] || [], u ? u.list.map(function (x) { return x.he; }) : []); }
  function clash(a, b) { var m = meanings(b); return meanings(a).some(function (x) { return m.indexOf(x) >= 0; }); }
  G.word = function (w, pool, type) {
    var hes = pool.filter(function (x) { return x.he !== w.he && x.w !== w.w && !clash(w, x); }), src = { sh: w.sh, ref: w.src, ex: w.ex }, key = 'w:' + w.w, why = w.w + ' = ' + w.he + (w.note ? ' (' + w.note + ')' : '');
    var heW = pick(Array.from(new Set(hes.map(function (x) { return x.he; }))), 3, meanings(w)), arW = pick(hes.map(function (x) { return x.w; }), 3, [w.w]);
    var from = w.track ? 'Chez les Richonim' : 'Dans la Guemara', more = { key: key, why: why, src: src, word: w, pool: pool };
    function q(text, correct, wrongs, extra) { for (var k in more) if (!(k in extra)) extra[k] = more[k]; return mcq(text, correct, wrongs, extra); }
    if (type === 'h2a') return q((w.track ? 'Quel mot des Richonim signifie : ' : 'Comment dit-on en araméen : ') + w.he + '?', w.w, arW, { big: w.he, ar: 1 });
    if (type === 'ctx') {
      var u = !w.track && GM.X.uses[w.w];
      if (u) {
        var x = u.list[Math.floor(Math.random() * u.list.length)];
        var other = pick(u.list.map(function (y) { return y.he; }), 1, [x.he]);
        var rest = pick(Array.from(new Set(hes.map(function (y) { return y.he; }))), 3 - other.length, meanings(w));
        return q('Le mot «' + w.w + '» a plusieurs emplois. Que signifie-t-il dans cette phrase ?', x.he, other.concat(rest), { ex: x.ex, exmark: x.mark, use: x, why: w.w + ' ici = ' + x.he, src: { sh: x.sh, ref: x.ref } });
      }
      return q('Que signifie le mot «' + w.w + '» dans cette phrase ' + from + '?', w.he, heW, { ex: w.ex, exmark: w.w });
    }
    if (type === 'cloze') { var b = blank(w.ex, w.w); if (b) return q('Quel mot manque dans la phrase ' + from + '?', w.w, arW, { ex: b, ar: 1 }); }
    return q('Que signifie ce mot ?', w.he, heW, { w: w.w });
  };
  /* ---------- הסבר: המילה בתוך משפט, שימושים נוספים, ומה שנבחר בטעות ---------- */
  function marked(ex, m) { var h = ' ' + GM.esc(ex) + ' ', k = m && GM.esc(m); return (k ? h.replace(' ' + k + ' ', ' <b class="gm-kw">' + k + '</b> ') : h).trim(); }
  function link(sh, ref) { return '<a href="' + GM.sefaria(ref) + '" target="_blank" rel="noopener">' + GM.esc(sh) + '</a>'; }
  /* תרגום לעברית לכל משפט, ופירוש ליד כל אפשרות אחרי המענה (הצעות של איתן) */
  GM.T = {}; GM.load('targum').then(function (t) { GM.T = t; }, function () {});
  function after(q, why) { var s = q.src; return GM.esc(why) + (s && s.ex && GM.T[s.ex] ? sent(s.ex, q.word ? q.word.w : q.exmark, s.sh, s.ref) : '<br>' + srcLine(q)); }
  function srcLine(q) { if (!q.src) return ''; return '<small>Source : <a href="' + GM.sefaria(q.src.ref) + '" target="_blank" rel="noopener">' + GM.esc(q.src.sh) + ' sur Sefaria</a></small>'; }
  function gloss(q, t) {
    var w = q.word, u = !w.track && GM.X.uses[w.w];
    if (!q.ar && (t === q.opts[q.a] || (q.use && u && u.list.some(function (x) { return x.he === t; })))) return w.w;
    if (q.ar && t === w.w) return w.he;
    var o = q.pool.filter(function (x) { return q.ar ? x.w === t : x.he === t; })[0];
    return o ? (q.ar ? o.he : o.w) : '';
  }
  function sent(ex, m, sh, ref, mean) { mean = mean || GM.T[ex]; return '<div class="gm-sn"><span lang="arc">' + marked(ex, m) + '</span>' + (mean ? '<span class="mn">' + GM.esc(mean) + '</span>' : '') + '<small>' + link(sh, ref) + '</small></div>'; }
  GM.wordCard = function (w) {
    var u = !w.track && GM.X.uses[w.w], tip = !w.track && ((u && u.tip) || GM.X.tips[w.w]);
    var h = '<div class="gm-wc"><div class="hd"><b lang="arc">' + GM.esc(w.w) + '</b> ' + (u ? '– un mot à plusieurs emplois' : '= ' + GM.esc(w.he) + (w.note ? ' (' + GM.esc(w.note) + ')' : '')) + '</div>';
    if (tip) h += '<div class="tip">💡 ' + GM.esc(tip) + '</div>';
    if (u) h += '<div class="sub">Voici comment le mot fonctionne dans chaque phrase :</div>' + u.list.map(function (x, j) { return (j && u.list[j - 1].he === x.he ? '' : '<div class="sense">' + GM.esc(x.he) + '</div>') + sent(x.ex, x.mark, x.sh, x.ref, x.mean); }).join('');
    else h += sent(w.ex, w.w, w.sh, w.src);
    return h + '</div>';
  };
  function chosenCard(q, chosen) {
    var w = q.word, u = !w.track && GM.X.uses[w.w];
    if (q.use && u && u.list.some(function (x) { return x.he === chosen; })) return '<p class="gm-pick">Vous avez choisi «' + GM.esc(chosen) + '». C’est bien l’un des emplois de «' + GM.esc(w.w) + '», mais pas dans cette phrase.</p>';
    var o = q.pool.filter(function (x) { return q.ar ? x.w === chosen : x.he === chosen; })[0];
    if (!o || o.w === w.w) return '<p class="gm-pick">Vous avez choisi «' + GM.esc(chosen) + '".</p>';
    var tip = !o.track && GM.X.tips[o.w];
    return '<div class="gm-wc other"><div class="sub">' + (q.ar ? 'Et ce que vous avez choisi :' : 'Pour dire «' + GM.esc(chosen) + '», on dit :') + '</div><div class="hd"><b lang="arc">' + GM.esc(o.w) + '</b> = ' + GM.esc(o.he) + '</div>' + (tip ? '<div class="tip">💡 ' + GM.esc(tip) + '</div>' : '') + sent(o.ex, o.w, o.sh, o.src) + '</div>';
  }
  G.build = function (level, n) {
    var all = GM.X.build || [], l = all.filter(function (b) { return !level || b.level === level; });
    if (l.length < n) l = all;
    return GM.shuffle(l).slice(0, n).map(function (b) { return { t: 'build', q: 'Composez la phrase en araméen : touchez les mots dans l’ordre', s: b.s, mean: b.mean, src: { sh: b.sh, ref: b.ref } }; });
  };
  G.wordPairs = function (ws) { return { t: 'pairs', q: ws[0].track ? 'Associez chaque mot à son sens' : 'Associez chaque mot araméen à son sens', words: ws, pairs: ws.map(function (w) { return [w.w, w.he]; }), keys: ws.map(function (w) { return 'w:' + w.w; }), why: ws.map(function (w) { return w.w + ' = ' + w.he; }).join(' · '), src: { sh: ws[0].sh, ref: ws[0].src } }; };
  G.words = function (list, pool, n) {
    var types = ['a2h', 'cloze', 'h2a', 'ctx'], qs = [], i = 0;
    GM.shuffle(list).slice(0, n).forEach(function (w) { qs.push(G.word(w, pool, types[i++ % types.length])); });
    if (list.length >= 4 && n >= 5) { var four = GM.shuffle(list).slice(0, 4); if (four.every(function (w, i) { return four.slice(0, i).every(function (v) { return v.he !== w.he && !clash(v, w); }); })) qs.splice(Math.min(3, qs.length), 0, G.wordPairs(four)); }
    return qs;
  };
  function signOf(p) { var m = [['סימן שאלה', '?'], ['סימן קריאה', '!'], ['נקודתיים', ':'], ['נקודה', '.'], ['פסיק', ',']], best = null, bi = 1e9; m.forEach(function (x) { var i = p.indexOf(x[0]); if (i >= 0 && i < bi) { bi = i; best = x; } }); return best; }
  G.term = function (t, pool, type) {
    var key = 't:' + t.t, src = { sh: t.sh, ref: t.src, ex: t.ex }, others = pool.filter(function (x) { return x.t !== t.t; });
    if (type === 'cat') { var cats = Object.keys(GM.CATS).filter(function (c) { return c !== t.cat; }); return mcq('Quel est le rôle de «' + t.t + '» dans la souguia ?', GM.CATS[t.cat], pick(cats, 3, []).map(function (c) { return GM.CATS[c]; }), { key: key, why: t.t + ': ' + t.mean + '.', src: src, ex: t.ex, exmark: t.t }); }
    if (type === 'read') { var rd = /שאלה/.test(t.read) ? 'Ton de question' : /תמיהה/.test(t.read) ? 'Ton d’étonnement' : 'Affirmation posée'; return mcq('Comment lit-on «' + t.t + '"?', rd, ['Ton de question', 'Ton d’étonnement', 'Affirmation posée'].filter(function (x) { return x !== rd; }), { key: key, why: t.read + '. ' + t.punct + '.', src: src }); }
    if (type === 'sign') { var s = signOf(t.punct); if (s) return mcq('Quel signe de ponctuation convient à la fin de la phrase avec «' + t.t + '» ? (selon l’usage courant)', s[1], ['.', ',', '?', ':', '!'].filter(function (x) { return x !== s[1]; }).slice(0, 3), { key: key, why: t.punct + '.', src: src }); }
    return mcq('Que signifie le terme «' + t.t + '"?', t.mean, pick(others.map(function (x) { return x.mean; }), 3, [t.mean]), { key: key, why: t.t + ' = ' + t.mean + '.', src: src, w: t.t });
  };
  G.terms = function (list, pool, n) { var ty = ['mean', 'cat', 'read', 'sign'], i = 0, out = []; GM.shuffle(list).slice(0, n).forEach(function (t) { var q = G.term(t, pool, ty[i++ % 4]); out.push(q || G.term(t, pool, 'mean')); }); return out; };
  G.role = function (sg, u) {
    var words = u.t.split(' '), short = words.length > 22 ? words.slice(0, 22).join(' ') + '…' : u.t, others = Object.keys(GM.ROLES).filter(function (r) { return r !== u.r; });
    return mcq('Quel est le rôle de ce passage dans la souguia ?', GM.ROLES[u.r], pick(others, 3, []).map(function (r) { return GM.ROLES[r]; }), { key: 'm:' + sg.id, why: u.w, src: { sh: sg.sh, ref: sg.ref }, ex: short });
  };

  /* ---------- חידון (לבבות, התקדמות, סיכום) ---------- */
  GM.quiz = function (box, qs, o) {
    o = o || {}; GM._qs = qs; GM._qi = 0; var i = 0, hearts = o.hearts == null ? 5 : o.hearts, ok = 0, bad = 0, tot = qs.length, xp = 0;
    function head() { return '<div class="gm-bar" aria-hidden="true"><i style="width:' + Math.round(i * 100 / tot) + '%"></i></div>' + (hearts < 99 ? '<div class="gm-hearts" aria-label="Cœurs : ' + hearts + '">' + '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(Math.max(0, (o.hearts == null ? 5 : o.hearts) - hearts)) + '</div>' : ''); }
    function fin(failed) {
      var perfect = !failed && bad === 0; if (perfect) { S.perfect = 1; }
      var bonus = failed ? 0 : (perfect ? 10 : 0); if (bonus) GM.addXp(bonus, o.tool); sv();
      GM.snd(failed ? 'bad' : 'win'); if (!failed) GM.confetti();
      var pc = Math.round(ok * 100 / tot);
      box.innerHTML = '<div class="gm-card"><h2>' + (failed ? 'Plus de cœurs 💔' : (perfect ? 'Parfait ! 💎' : 'Bravo ! 🎉')) + '</h2><p>Bonnes réponses : <b>' + ok + '</b> sur <b>' + tot + '</b> (' + pc + '%). Vous avez gagné <b>' + (xp + bonus) + '</b> points.</p>' + (failed ? '<p>Ce n’est pas grave, on apprend de ses erreurs. Les mots ratés vous seront reproposés.</p>' : '') + '<div class="gm-row" id="gm-end"></div></div>';
      var end = GM.$('#gm-end', box); if (o.onDone) o.onDone({ ok: ok, total: tot, xp: xp + bonus, failed: failed, perfect: perfect, pc: pc }, end);
    }
    function show() {
      GM._qi = i; if (i >= tot) return fin(false); var q = qs[i]; box.innerHTML = head() + '<div class="gm-card" id="gm-qc"></div>'; var c = GM.$('#gm-qc', box); try { var rb = box.getBoundingClientRect(); if (rb.top < 0) window.scrollTo(0, window.scrollY + rb.top - 8); } catch (e) {}
      if (q.t === 'pairs') return pairs(q, c);
      if (q.t === 'build') return build(q, c);
      var h = '<div class="gm-q">' + GM.esc(q.q) + '</div>'; if (q.w) h += '<div class="gm-w" lang="arc">' + GM.esc(q.w) + '</div>'; if (q.big) h += '<div class="gm-w" style="color:#1f2937">' + GM.esc(q.big) + '</div>';
      if (q.ex) { var ex = GM.esc(q.ex); if (q.exmark) ex = ex.replace(GM.esc(q.exmark), '<b class="gm-kw">' + GM.esc(q.exmark) + '</b>'); h += '<div class="gm-ex" lang="arc">' + (q.exmark ? marked(q.ex, q.exmark) : ex) + '</div>'; }
      h += '<div class="gm-opts" role="group" aria-label="Réponses">' + q.opts.map(function (t, k) { return '<button type="button" class="gm-opt" data-k="' + k + '">' + GM.esc(t) + '</button>'; }).join('') + '</div><div class="gm-fb" role="status" aria-live="polite"></div><div class="gm-row"><button type="button" class="gm-btn g" id="gm-nx" hidden>Continuer →</button></div>';
      c.innerHTML = h; var done = false;
      Array.prototype.forEach.call(c.querySelectorAll('.gm-opt'), function (b) {
        b.onclick = function () {
          if (done) return; done = true; var k = +b.getAttribute('data-k'), good = k === q.a, fb = GM.$('.gm-fb', c);
          Array.prototype.forEach.call(c.querySelectorAll('.gm-opt'), function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('ok'); var gl = q.word && gloss(q, q.opts[j]); if (gl) x.insertAdjacentHTML('beforeend', '<span class="gm-gl">= ' + GM.esc(gl) + '</span>'); });
          if (good) { ok++; var g = o.xpPer || 10; xp += g; b.classList.add('ok'); fb.className = 'gm-fb ok'; fb.innerHTML = '✅ Exact ! +' + g + ' points<br>' + (q.word && !q.word.track && GM.X.uses[q.word.w] ? GM.wordCard(q.word) : after(q, q.why || '')); GM.snd('ok'); GM.addXp(g, o.tool, b); }
          else { bad++; hearts--; b.classList.add('bad'); c.classList.add('gm-shake'); fb.className = 'gm-fb bad'; fb.innerHTML = q.word ? '❌ Pas tout à fait. ' + (q.use ? 'Dans cette phrase : ' + GM.esc(q.use.he) + '. ' + GM.esc(q.use.mean || '') : 'Voici comment cela fonctionne :') + GM.wordCard(q.word) + chosenCard(q, q.opts[k]) : '❌ Pas tout à fait. ' + after(q, q.why || ''); GM.snd('bad'); }
          if (q.key) GM.srsMark(q.key, good); if (o.onAnswer) o.onAnswer(q, good);
          var nx = GM.$('#gm-nx', c); nx.hidden = false; try { nx.focus({ preventScroll: true }); } catch (e) { nx.focus(); } nx.onclick = function () { i++; if (hearts <= 0) return fin(true); show(); };
        };
      });
    }
    function build(q, c) {
      var toks = q.s.split(' '), bank = GM.shuffle(toks.map(function (t, k) { return { t: t, k: k }; })), put = [], done = false;
      for (var n = 0; n < 6 && bank.map(function (x) { return x.t; }).join(' ') === q.s; n++) bank = GM.shuffle(bank);
      c.innerHTML = '<div class="gm-q">' + GM.esc(q.q) + '</div><div class="gm-ex">' + GM.esc(q.mean) + '</div><div class="gm-ans" id="gm-ans" lang="arc" aria-label="La phrase que vous avez composée" aria-live="polite"></div><div class="gm-bank" id="gm-bank" lang="arc" role="group" aria-label="Mots au choix"></div><div class="gm-fb" role="status" aria-live="polite"></div><div class="gm-row"><button type="button" class="gm-btn" id="gm-chk" disabled>Vérifier</button><button type="button" class="gm-btn g" id="gm-nx" hidden>Continuer →</button></div>';
      var ans = GM.$('#gm-ans', c), bk = GM.$('#gm-bank', c), chk = GM.$('#gm-chk', c);
      function chip(x, fn, used) { var b = GM.el('button', 'gm-chip' + (used ? ' used' : ''), GM.esc(x.t)); b.type = 'button'; b.disabled = !!used || done; b.onclick = fn; return b; }
      function draw() {
        ans.innerHTML = ''; bk.innerHTML = '';
        put.forEach(function (x, j) { ans.appendChild(chip(x, function () { if (done) return; put.splice(j, 1); GM.snd('tap'); draw(); })); });
        bank.forEach(function (x) { bk.appendChild(chip(x, function () { if (done) return; put.push(x); GM.snd('tap'); draw(); }, put.indexOf(x) >= 0)); });
        chk.disabled = put.length !== toks.length;
      }
      draw();
      chk.onclick = function () {
        done = true; chk.hidden = true; var good = put.map(function (x) { return x.t; }).join(' ') === q.s, fb = GM.$('.gm-fb', c); draw();
        var full = sent(q.s, null, q.src.sh, q.src.ref, q.mean);
        if (good) { ok++; var g = o.xpPer || 10; xp += g; fb.className = 'gm-fb ok'; fb.innerHTML = '✅ Exact ! +' + g + ' points' + full; ans.classList.add('ok'); GM.snd('ok'); GM.addXp(g, o.tool, ans); }
        else { bad++; hearts--; fb.className = 'gm-fb bad'; fb.innerHTML = '❌ Pas tout à fait. Voici le texte de la Guemara :' + full; ans.classList.add('bad'); c.classList.add('gm-shake'); GM.snd('bad'); }
        if (o.onAnswer) o.onAnswer(q, good);
        var nx = GM.$('#gm-nx', c); nx.hidden = false; try { nx.focus({ preventScroll: true }); } catch (e) {} nx.onclick = function () { i++; if (hearts <= 0) return fin(true); show(); };
      };
    }
    function pairs(q, c) {
      var L = GM.shuffle(q.pairs.map(function (p, k) { return [p[0], k]; })), R = GM.shuffle(q.pairs.map(function (p, k) { return [p[1], k]; })), sel = null, left = q.pairs.length, mist = 0;
      c.innerHTML = '<div class="gm-q">' + GM.esc(q.q) + '</div><div class="gm-opts" id="gm-pr"></div><div class="gm-fb" role="status" aria-live="polite"></div><div class="gm-row"><button type="button" class="gm-btn g" id="gm-nx" hidden>Continuer →</button></div>';
      var gr = GM.$('#gm-pr', c); var col1 = GM.el('div'), col2 = GM.el('div'); col1.style.cssText = col2.style.cssText = 'display:grid;gap:8px'; gr.appendChild(col1); gr.appendChild(col2);
      function mk(arr, col, side) { arr.forEach(function (x) { var b = GM.el('button', 'gm-opt', GM.esc(x[0])); b.type = 'button'; b.setAttribute('data-k', x[1]); b.setAttribute('data-s', side); if (side === 'l') b.lang = 'arc'; col.appendChild(b); b.onclick = function () { if (b.classList.contains('ok')) return; GM.snd('tap'); if (side === 'l') { Array.prototype.forEach.call(col1.children, function (z) { z.style.outline = ''; }); sel = b; b.style.outline = '3px solid #1ea7fd'; return; } if (!sel) return; if (sel.getAttribute('data-k') === b.getAttribute('data-k')) { sel.classList.add('ok'); b.classList.add('ok'); sel.style.outline = ''; sel = null; left--; GM.snd('ok'); GM.addXp(3, o.tool, b); xp += 3; if (!left) { done(); } } else { b.classList.add('bad'); var wr = q.words && q.words[+sel.getAttribute('data-k')]; if (wr) { var pf = GM.$('.gm-fb', c); pf.className = 'gm-fb bad'; pf.innerHTML = '❌ Pas tout à fait. Voici comment cela fonctionne :' + GM.wordCard(wr); } sel.style.outline = ''; sel = null; mist++; hearts--; GM.snd('bad'); setTimeout(function () { b.classList.remove('bad'); }, 500); if (hearts <= 0) { i = tot; fin(true); } } }; }); }
      mk(L, col1, 'l'); mk(R, col2, 'r');
      function done() { if (mist === 0) ok++; else bad++; q.keys.forEach(function (k) { GM.srsMark(k, mist === 0); }); var fb = GM.$('.gm-fb', c); fb.className = 'gm-fb ok'; fb.innerHTML = '✅ Toutes les paires sont correctes. ' + GM.esc(q.why) + '<br>' + srcLine(q); var nx = GM.$('#gm-nx', c); nx.hidden = false; nx.onclick = function () { i++; show(); }; }
    }
    show();
  };

  /* ---------- אתגר לחבר וקישורים ---------- */
  GM.chLink = function (path, obj) { obj.n = S.nick || ''; return 'https://hakelim.com' + path + '#ch=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(obj))))); };
  GM.chRead = function () { var m = /#ch=([^&]+)/.exec(location.hash); if (!m) return null; try { return JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))); } catch (e) { return null; } };
  GM.wa = function (text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); };
  GM.chEnd = function (end, tool, path, extra, pc, title) {
    var b = GM.el('a', 'gm-btn l', '📨 Défier un ami de la yéchiva'); b.target = '_blank'; b.rel = 'noopener'; b.href = '#';
    b.onclick = function () { var o = { t: tool, s: pc }; for (var k in extra) o[k] = extra[k]; b.href = GM.wa('J’ai obtenu ' + pc + ' à «' + title + ' » dans le Voyage dans la Guemara. À toi de jouer 😉\n' + GM.chLink(path, o)); GM.ev('gemara_challenge', { tool: tool }); }; end.appendChild(b);
  };
  GM.chBanner = function (box, tool) {
    var c = GM.chRead(); if (!c || c.t !== tool) return null; var d = GM.el('div', 'gm-ban', (c.n ? GM.esc(c.n) : 'Un ami') + ' a obtenu ' + c.s + ' à cette unité. À vous maintenant, montrez-lui ! 💪'); box.insertBefore(d, box.firstChild); return c;
  };
  GM.chScore = function (c, pc, end) { if (!c) return; var m = pc > c.s ? 'Vous avez battu ' + (c.n || 'votre ami') + '! 🏆' : pc === c.s ? 'Égalité avec ' + (c.n || 'votre ami') + ' 🤝' : (c.n || 'Votre ami') + ' vous devance (' + c.s + '). Réessayez !'; end.insertAdjacentHTML('beforebegin', '<p><b>' + m + '</b></p>'); S.ch.push({ n: c.n || 'Ami', s: c.s, me: pc, t: c.t, ts: Date.now() }); S.ch = S.ch.slice(-40); sv(); };

  /* ---------- מבחן, תעודה ופרס ---------- */
  GM.STAGES = [{ k: 1, n: 'Débutant', w: [1, 4], t: 25, m: [0, 5] }, { k: 2, n: 'Intermédiaire', w: [5, 7], t: 73, m: [5, 10] }, { k: 3, n: 'Avancé', w: [8, 10], t: 73, m: [10, 15] }];
  GM.exam = function (box, st, back) {
    Promise.all([GM.load('milim'), GM.load('munachim'), GM.load('mivne'), GM.loadX()]).then(function (d) {
      var W = d[0], T = d[1], M = d[2], wl = W.filter(function (w) { return w.level >= st.w[0] && w.level <= st.w[1]; }), tl = T.slice(0, st.t), qs = [];
      qs = qs.concat(G.words(wl, W, 9)).concat(G.terms(tl, T, 6));
      GM.shuffle(M.slice(st.m[0], st.m[1])).forEach(function (sg) { if (qs.length < 20) { var u = sg.units[Math.floor(Math.random() * sg.units.length)]; qs.push(G.role(sg, u)); } });
      qs = GM.shuffle(qs.filter(Boolean)).slice(0, 20); if (qs.length < 20) { qs = qs.concat(G.words(wl, W, 20 - qs.length)); }
      box.innerHTML = ''; var qb = GM.el('div'); box.appendChild(qb); GM.ev('gemara_exam_start', { stage: st.k });
      GM.quiz(qb, qs, { hearts: 99, xpPer: 2, tool: 'exam', onDone: function (r, end) {
        if (r.pc >= 80) { S.ex[st.k] = { pc: r.pc, d: day() }; sv(); GM.addXp(40, 'exam'); end.innerHTML = '<p><b>Vous avez réussi l’examen du niveau «' + st.n + '» avec la note de ' + r.pc + '!</b></p>'; var b = GM.el('button', 'gm-btn g', '📜 Vers le diplôme et le prix'); b.type = 'button'; b.onclick = function () { GM.cert(box, st, r.pc, back); }; end.appendChild(b); GM.ev('gemara_exam_pass', { stage: st.k }); }
        else { end.innerHTML = '<p>La note requise est 80. Entraînez-vous encore un peu et réessayez.</p>'; var b2 = GM.el('button', 'gm-btn', 'Nouvel examen'); b2.type = 'button'; b2.onclick = function () { GM.exam(box, st, back); }; end.appendChild(b2); }
        var bk = GM.el('button', 'gm-btn l', 'Retour'); bk.type = 'button'; bk.onclick = back; end.appendChild(bk);
      } });
    });
  };
  GM.cert = function (box, st, pc, back) {
    box.innerHTML = '<div class="gm-card"><h2>📜 Diplôme « Voyage dans la Guemara » – niveau ' + st.n + '</h2><p>Quel nom inscrire sur le diplôme ? (prénom ou surnom seulement)</p><input class="gm-in" id="gm-nm" maxlength="24" placeholder="Votre nom" aria-label="Nom sur le diplôme" value="' + GM.esc(S.nick) + '"><div class="gm-row"><button class="gm-btn g" type="button" id="gm-mk">Créer le diplôme</button></div><div id="gm-cv"></div></div>';
    GM.$('#gm-mk', box).onclick = function () {
      var nm = (GM.$('#gm-nm', box).value || '').trim().slice(0, 24) || 'Élève'; S.nick = nm; sv();
      var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; cv.className = 'gm-cert'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Diplôme : ' + nm + ' a réussi le niveau ' + st.n);
      var x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 900, 620); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffd37a'); x.fillStyle = g; x.fillRect(0, 0, 900, 620);
      x.strokeStyle = '#ff8a00'; x.lineWidth = 14; x.strokeRect(20, 20, 860, 580); x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#1f2937';
      x.font = '800 54px Arial,sans-serif'; x.fillText('Diplôme d’excellence', 450, 120); x.font = '700 34px Arial,sans-serif'; x.fillText('Voyage dans la Guemara – niveau ' + st.n, 450, 180);
      x.font = '800 70px Arial,sans-serif'; x.fillStyle = '#c24a00'; x.fillText(nm, 450, 300); x.fillStyle = '#1f2937'; x.font = '600 32px Arial,sans-serif';
      x.fillText('a réussi l’examen avec la note de ' + pc + ' le' + new Date().toLocaleDateString('fr-FR'), 450, 380); x.fillText('Araméen, termes de la souguia, ponctuation et structure', 450, 430);
      x.font = '700 28px Arial,sans-serif'; x.fillStyle = '#9a4b00'; x.fillText('Le projet d’outils de Gilad Rachamim · hakelim.com', 450, 540); x.font = '60px Arial'; x.fillText('⭐ 📜 ⭐', 450, 500);
      var holder = GM.$('#gm-cv', box); holder.innerHTML = ''; holder.appendChild(cv); GM.confetti(); GM.snd('win');
      var row = GM.el('div', 'gm-row'); holder.appendChild(row);
      var a = GM.el('a', 'gm-btn', '⬇️ Télécharger le diplôme'); a.href = '#'; a.download = 'teudat-gemara.png'; a.onclick = function () { a.href = cv.toDataURL('image/png'); GM.ev('gemara_cert_dl', { stage: st.k }); }; row.appendChild(a);
      var w = GM.el('a', 'gm-btn l', '📨 Partager avec des amis'); w.target = '_blank'; w.rel = 'noopener'; w.href = GM.wa('J’ai réussi le niveau ' + st.n + ' du Voyage dans la Guemara et reçu un diplôme 🎓 À toi de jouer !\nhttps://hakelim.com/limudim/gemara/'); row.appendChild(w);
      GM.prize(holder, st);
    };
  };
  GM.prize = function (box, st) {
    var d = GM.el('div', 'gm-card'); d.innerHTML = '<h3>🎁 Un cadeau de Gilad Rachamim</h3><p>Après un examen réussi, vous pouvez choisir un outil numérique en cadeau (issu du projet d’outils). Gilad Rachamim l’offre lui-même, avec affection. C’est un projet de bienfaisance, à but non lucratif.</p><form id="gm-pf" novalidate><div class="gm-hp" style="position:absolute;left:-9999px" aria-hidden="true"><input name="_honey" tabindex="-1" autocomplete="off"></div>' +
      '<p><input class="gm-in" name="שם" autocomplete="given-name" placeholder="Prénom" aria-label="Prénom"></p><p><input class="gm-in" name="email" type="email" dir="ltr" autocomplete="email" placeholder="E-mail (ou téléphone ci-dessous)" aria-label="E-mail"></p><p><input class="gm-in" name="טלפון" type="tel" autocomplete="tel" placeholder="Numéro WhatsApp (facultatif avec e-mail)" aria-label="Téléphone"></p>' +
      '<p><input class="gm-in" name="הכלי" placeholder="Quel outil aimeriez-vous en cadeau ?" aria-label="Quel outil" maxlength="120"></p><p class="gm-note" role="alert" id="gm-pe"></p><label class="gm-note" style="display:flex;gap:.5rem;align-items:flex-start"><input type="checkbox" name="ok" style="width:22px;height:22px;flex:none"><span>J’accepte de recevoir le cadeau par e-mail, ainsi que des actualités et des offres (y compris publicitaires). Je peux me désinscrire à tout moment.</span></label><button class="gm-btn g" type="submit">Envoyez-moi le cadeau</button></form><p class="gm-note">Les informations sont transmises à Gilad Rachamim Aviad pour vous contacter et vous remettre le cadeau. Rien n’est obligatoire. Vous pouvez demander à les consulter, les corriger ou les supprimer. <a href="/kelim/pratiut/">Confidentialité</a> (en hébreu)</p>';
    box.appendChild(d); var f = GM.$('#gm-pf', d);
    f.onsubmit = function (e) {
      e.preventDefault(); var fd = new FormData(f), mail = (fd.get('email') || '').trim(), ph = (fd.get('טלפון') || '').replace(/[^\d+]/g, ''), err = GM.$('#gm-pe', d);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail) && !/^(\+972|0)\d{8,9}$/.test(ph)) { err.textContent = 'Veuillez saisir un e-mail ou un téléphone valide.'; return; }
      if (!(fd.get('הכלי') || '').trim()) { err.textContent = 'Veuillez indiquer l’outil souhaité.'; return; }
      if (mail && !fd.get('ok')) { err.textContent = 'Pour recevoir le cadeau, cochez la case de consentement'; return; } var p = new URLSearchParams(); p.set('מקור', 'כלים: gemara-pras'); if (mail) p.set('הסכמה למשפחת הכלים', 'כן'); p.set('_page', location.pathname); p.set('שם', (fd.get('שם') || '').trim()); p.set('email', mail); p.set('טלפון', ph); p.set('כלי מבוקש', (fd.get('הכלי') || '').trim()); p.set('שלב', st.n); p.set('_honey', fd.get('_honey') || '');
      if (window.__GM_TEST) { window.__GM_TEST(p.toString()); } else { try { fetch(EP, { method: 'POST', mode: 'no-cors', body: p }); } catch (x) {} }
      GM.ev('gemara_prize_submit', { stage: st.k }); S.prize = day(); sv(); d.innerHTML = '<h3>Merci ! 🙏</h3><p>Votre demande a bien été reçue. Gilad Rachamim reviendra bientôt vers vous avec le cadeau.</p>';
    };
  };
})();
