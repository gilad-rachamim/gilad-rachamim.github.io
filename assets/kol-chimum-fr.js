/* חימום קול: תרגילים שהטלפון מנגן ושרים אחריו, חצי טון בכל סבב בתוך המנעד. ההקלטה לא נשמרת ולא נשלחת.
   החלק הראשון (plan) טהור ונבדק ב-node tests/kol-engine.test.js */
(function (w) {
  'use strict';

  // lo/hi ברירת מחדל (MIDI) כשעדיין לא בדקו מנעד
  var DEF = { m: [45, 64], f: [57, 76], child: [60, 74] };
  var MA = ['ma', 'ma', 'ma', 'ma', 'ma', 'ma', 'ma', 'ma', 'ma'];
  var EX = {
    breath: { name: 'Respiration', kind: 'breath', big: 'expirez', how: 'Inspirez calmement par le nez, épaules détendues. Expirez lentement et sans bruit par la bouche.' },
    stretch: { name: 'Détendre le visage et la langue', kind: 'still', big: '😛', how: 'Mâchoire relâchée. Sortez la langue et bougez-la à droite et à gauche. « Ou-i » avec les lèvres, sans son.' },
    yawn: { name: 'Bâillement et soupir', kind: 'still', big: '🥱', how: 'Inspirez comme au début d’un bâillement, puis lâchez un léger soupir du haut vers le bas. Trois à quatre fois.' },
    sss: { name: 'Son long sur sss', kind: 'breath', big: 'sss', how: 'Inspirez 4 secondes et expirez sur un « sss » régulier, lèvres étirées comme pour sourire.' },
    shh: { name: 'Son long sur chhh', kind: 'breath', big: 'chhh', how: 'Inspirez 4 secondes et expirez sur un « chhh » régulier, lèvres arrondies vers l’avant, comme pour dire « chut ».' },
    lips: { name: 'Vibration des lèvres', kind: 'glide', big: 'brrr', how: 'Lèvres détendues qui vibrent ensemble, montez et descendez avec le son. Difficile ? Soutenez vos joues avec les doigts.', path: [0, 7, 0], secs: 3 },
    straw: { name: 'Chant à la paille', kind: 'glide', big: 'ou', how: 'Chantez « ou » dans une paille, en montant et descendant. Pas de paille ? Lèvres comme pour siffler.', path: [0, 7, 0], secs: 3 },
    hum: { name: 'Bourdonnement', kind: 'notes', how: 'Lèvres fermées, dents légèrement écartées. Sentez la vibration dans les lèvres et le nez.', pat: [0, 2, 4, 2, 0], syl: ['mmm', 'mmm', 'mmm', 'mmm', 'mmm'], dur: 0.5, last: 1 },
    ma1: { name: 'Ma ma ma ma sur une note', kind: 'notes', how: 'Quatre fois « ma » sur la même note. Mâchoire libre, le son sort vers l’avant.', pat: [0, 0, 0, 0], syl: MA, dur: 0.45, last: 0.9 },
    ma5: { name: 'Ma ma ma sur la gamme', kind: 'notes', how: 'Cinq notes en montant et descendant, « ma » sur chaque note. Ne forcez pas sur les notes aiguës.', pat: [0, 2, 4, 5, 7, 5, 4, 2, 0], syl: MA, short: [0, 2, 4, 2, 0], dur: 0.4, last: 0.8 },
    mime: { name: 'Mi ma mo', kind: 'notes', how: 'Même note, la voyelle change : mi, ma, mo. Le son reste au même endroit.', pat: [0, 0, 0, 0, 0], syl: ['mi', 'ma', 'mo', 'ma', 'mi'], dur: 0.5, last: 0.9 },
    arp: { name: 'Arpège sur ya', kind: 'notes', how: 'Sauts entre les notes de l’accord. Léger et souple, à puissance moyenne.', pat: [0, 4, 7, 12, 7, 4, 0], syl: ['ya', 'ya', 'ya', 'ya', 'ya', 'ya', 'ya'], short: [0, 4, 7, 4, 0], dur: 0.4, last: 0.8 },
    siren: { name: 'Sirène', kind: 'siren', big: 'ou', how: 'Un seul glissé du grave vers l’aigu et retour, d’un trait, sur « ou » ou « ng ».', secs: 6 },
    cool: { name: 'Retour au calme', kind: 'glide', big: 'mmm', how: 'Un bourdonnement doux qui glisse vers le bas. Ici on chante doucement.', path: [7, 0], secs: 3.5 }
  };
  var PLANS = {
    5: [['sss', 24], ['shh', 24], ['lips', 40], ['hum', 40], ['ma1', 40], ['ma5', 80], ['siren', 40], ['cool', 30]],
    10: [['breath', 30], ['stretch', 30], ['yawn', 30], ['sss', 36], ['shh', 36], ['lips', 50], ['straw', 40], ['hum', 45], ['ma1', 45], ['ma5', 80], ['mime', 45], ['arp', 55], ['siren', 45], ['cool', 40]]
  };

  // מקטעים: [{t0,t1,m0,m1,syl}] בשניות מתחילת התבנית, m יחסי לתו הבסיס
  function segments(ex, pat, span) {
    var out = [], t = 0;
    if (ex.kind === 'notes') {
      pat.forEach(function (s, i) { var d = i === pat.length - 1 ? ex.last : ex.dur; out.push({ t0: t, t1: t + d, m0: s, m1: s, syl: ex.syl[i] }); t += d; });
      return out;
    }
    var path = ex.kind === 'siren' ? [0, span, 0] : ex.path, d = ex.secs / (path.length - 1);
    for (var i = 0; i < path.length - 1; i++) out.push({ t0: i * d, t1: (i + 1) * d, m0: path[i], m1: path[i + 1], syl: ex.big });
    return out;
  }
  function roundSecs(len) { return 0.7 + len + 0.3 + len + 0.5; } // רמז, ניגון, נשימה, תורכם, רווח

  // בסיסים: עולים חצי טון עד התקרה ואז יורדים בחזרה
  function roots(low, top, n) {
    var out = [], r = low, dir = 1;
    for (var i = 0; i < n; i++) {
      out.push(r);
      if (top > low) { if (r + dir > top || r + dir < low) dir = -dir; r += dir; }
    }
    return out;
  }
  function plan(minutes, lo, hi) {
    return PLANS[minutes].map(function (p) {
      var id = p[0], ex = EX[id], o = { id: id, name: ex.name, kind: ex.kind, how: ex.how, big: ex.big, secs: p[1] };
      if (ex.kind === 'breath' || ex.kind === 'still') return o;
      var low = lo + 3, top, pat = ex.pat, span = 0;
      if (ex.kind === 'siren') { low = lo + 2; span = Math.max(5, hi - 2 - low); top = low; }
      else if (ex.kind === 'glide') { top = hi - 1 - Math.max.apply(null, ex.path); if (id === 'cool') { low = lo + 2; top = low + 2; } }
      else {
        top = hi - 3 - Math.max.apply(null, pat);
        if (ex.short && top - low < 2) { pat = ex.short; top = hi - 3 - Math.max.apply(null, pat); }
      }
      o.segs = segments(ex, pat, span);
      o.len = o.segs[o.segs.length - 1].t1;
      var n = Math.max(2, Math.round(p[1] / roundSecs(o.len)));
      o.roots = roots(low, Math.max(low, top), n);
      o.secs = n * roundSecs(o.len);
      return o;
    });
  }
  function total(list) { return list.reduce(function (s, x) { return s + x.secs; }, 0); }
  function targetAt(segs, t) {
    for (var i = 0; i < segs.length; i++) { var s = segs[i]; if (t < s.t1 || i === segs.length - 1) return { i: i, m: s.m0 + (s.m1 - s.m0) * Math.max(0, Math.min(1, (t - s.t0) / (s.t1 - s.t0))), syl: s.syl }; }
  }

  var api = { plan: plan, total: total, roots: roots, targetAt: targetAt, roundSecs: roundSecs, DEF: DEF };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---------- מסך ----------
  var K = w.KolEngine, box = document.getElementById('kch'); if (!box || !K) return;
  var LS = 'kol:v1', AC = w.AudioContext || w.webkitAudioContext;
  var ctx = null, stream = null, an = null, buf = null, playing = [], timer = 0, lock = null, S = null;
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} }
  function today() { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function used(how) { if (w.toolUsed) w.toolUsed(document.getElementById('kv') ? 'kol_pituach' : 'kol_chimum', { how: how }); }
  function $(id) { return document.getElementById(id); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  box.innerHTML =
    '<div id="kch-start">' +
    '<div id="kch-who"><label for="kch-sex">Qui chante ?</label><select id="kch-sex"><option value="m">Homme</option><option value="f">Femme</option><option value="child">Garçon ou fille</option></select></div>' +
    '<p class="ns-sub" id="kch-range"></p>' +
    '<div id="kch-resume" hidden><button type="button" class="btn btn-gold btn-block" id="kch-cont"></button><p class="ns-sub">Ou recommencez depuis le début :</p></div>' +
    '<button type="button" class="btn btn-gold btn-block" data-min="5">🔥 Échauffement de 5 minutes</button>' +
    '<button type="button" class="btn btn-gold btn-block" data-min="10">🔥 Échauffement complet de 10 minutes</button>' +
    '<label><input type="checkbox" id="kch-mic"> Afficher la note que je chante (avec micro)</label>' +
    '<label><input type="checkbox" id="kch-with"> Jouer aussi pendant mon tour (débutants, sans micro)</label>' +
    '<p class="ns-sub" id="kch-err" aria-live="polite"></p>' +
    '<ol class="kch-list" id="kch-list"></ol></div>' +
    '<div id="kch-run" hidden>' +
    '<p class="kch-top"><span id="kch-idx"></span><span id="kch-left" dir="ltr"></span></p>' +
    '<div class="kch-bar"><i id="kch-fill"></i></div>' +
    '<h3 id="kch-name"></h3><p class="kch-how" id="kch-how"></p>' +
    '<p class="kch-phase" id="kch-phase" aria-live="polite"></p>' +
    '<div class="kch-big" id="kch-big"></div>' +
    '<p class="kch-note" id="kch-note"></p>' +
    '<canvas id="kch-cv" width="320" height="150" role="img" aria-label="Ligne des notes de l’exercice"></canvas>' +
    '<p class="kch-you" id="kch-you"></p>' +
    '<div class="kch-ctl"><button type="button" class="btn btn-gold" id="kch-pause">⏸ Pause</button><button type="button" class="btn btn-line" id="kch-skip">Exercice suivant ⏭</button>' +
    '<button type="button" class="btn btn-line" id="kch-down">⬇ Plus grave</button><button type="button" class="btn btn-line" id="kch-up">⬆ Plus aigu</button></div>' +
    '<button type="button" class="btn btn-line btn-block" id="kch-end">✖ Terminer</button></div>' +
    '<div id="kch-done" hidden></div>' +
    '<p class="ns-sub">Douleur, enrouement ou tension dans la gorge ? Arrêtez.</p>';

  function range() {
    var r = load().range;
    if (r && r.hi - r.lo >= 10) return { lo: r.lo, hi: r.hi, mine: true };
    var d = DEF[$('kch-sex').value];
    return { lo: d[0], hi: d[1], mine: false };
  }
  // רצף: איפה עצרנו (עד 7 ימים), כדי להמשיך משם
  function saved() {
    var p = load().resume;
    return p && (p.min === 5 || p.min === 10) && (p.i > 0 || p.r > 0) && Date.now() - p.at < 7 * 864e5 ? p : null;
  }
  function mark() { var d = load(); d.resume = { min: S.min, i: S.i, r: S.r, shift: S.shift, at: Date.now() }; save(d); }
  function offer(r) {
    var p = saved(), list = p && plan(p.min, r.lo, r.hi), x = list && list[p.i];
    $('kch-resume').hidden = !x;
    if (x) $('kch-cont').textContent = '▶ Reprendre où je me suis arrêté : ' + x.name + ' (' + (p.i + 1) + ' sur ' + list.length + ')';
  }
  function intro() {
    var r = range();
    $('kch-who').hidden = r.mine;
    $('kch-range').innerHTML = r.mine ? 'Les exercices sont adaptés à la tessiture mesurée : de ' + K.note(r.lo).he + ' à ' + K.note(r.hi).he + '.' : 'Vous n’avez pas encore mesuré votre tessiture : choisissez qui chante. <a href="/kelim/shir/menad-kol/">Tester ma tessiture</a>';
    offer(r);
    $('kch-list').innerHTML = plan(5, r.lo, r.hi).map(function (x) { return '<li><b>' + x.name + '</b> · ' + x.how + '</li>'; }).join('');
  }

  // ---------- צליל ----------
  function ac() {
    try { if (navigator.audioSession) navigator.audioSession.type = $('kch-mic').checked ? 'play-and-record' : 'playback'; } catch (e) {}
    if (!ctx) ctx = new AC();
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }
  function tone(m0, m1, at, sec, vol) {
    var g = ctx.createGain(); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.03);
    g.gain.setValueAtTime(vol, at + Math.max(0.04, sec - 0.06)); g.gain.linearRampToValueAtTime(0.0001, at + sec);
    [[1, 1], [2, 0.35], [3, 0.15]].forEach(function (h) {
      var o = ctx.createOscillator(), hg = ctx.createGain();
      o.frequency.setValueAtTime(K.freqOf(m0) * h[0], at);
      if (m1 !== m0) o.frequency.exponentialRampToValueAtTime(K.freqOf(m1) * h[0], at + sec);
      hg.gain.value = h[1]; o.connect(hg); hg.connect(g); o.start(at); o.stop(at + sec + 0.02); playing.push(o);
    });
  }
  function hush() { playing.forEach(function (o) { try { o.stop(); } catch (e) {} }); playing = []; }
  function micOff() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; an = null; }
  function micOn() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject();
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      stream = st; an = ctx.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(an.fftSize);
      ctx.createMediaStreamSource(st).connect(an);
    });
  }
  function wake(on) {
    if (on && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }, function () {});
    else if (!on && lock) { lock.release(); lock = null; }
  }

  // ---------- מהלך ----------
  function start(min, from) {
    ac(); // בתוך הלחיצה, בגלל אייפון
    var wantMic = $('kch-mic').checked && !$('kch-with').checked;
    $('kch-err').textContent = '';
    var go = function () {
      var r = range();
      S = { list: plan(min, r.lo, r.hi), min: min, i: 0, r: 0, shift: 0, done: 0, paused: false, with: $('kch-with').checked, you: [] };
      S.total = total(S.list);
      if (from) { S.i = Math.min(from.i, S.list.length - 1); S.shift = from.shift || 0; S.done = total(S.list.slice(0, S.i)); }
      $('kch-start').hidden = true; $('kch-done').hidden = true; $('kch-run').hidden = false;
      $('kch-pause').textContent = '⏸ Pause';
      used(from ? 'warm_resume' : 'warm' + min); wake(true); exercise(from && from.r);
      clearInterval(timer); timer = setInterval(tick, 40);
      $('kch-run').scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    if (wantMic && !stream) micOn().then(go, function () { $('kch-err').textContent = 'Pas d’accès au micro : on continue sans afficher les notes.'; go(); });
    else go();
  }
  function exercise(r) {
    var x = S.list[S.i];
    S.r = x.roots ? Math.min(r || 0, x.roots.length - 1) : 0;
    $('kch-idx').textContent = 'Exercice ' + (S.i + 1) + ' sur ' + S.list.length;
    $('kch-name').textContent = x.name; $('kch-how').textContent = x.how;
    var sung = !!x.segs;
    $('kch-cv').hidden = !sung; $('kch-up').hidden = !sung; $('kch-down').hidden = !sung;
    $('kch-note').textContent = ''; $('kch-you').textContent = ''; $('kch-phase').textContent = '';
    round();
  }
  function round() {
    var x = S.list[S.i];
    hush(); S.you = []; S.sm = K.smoother(); mark();
    S.t0 = ctx.currentTime + 0.1;
    if (!x.segs) { tone(72, 72, S.t0, 0.25, 0.15); return; }
    S.root = x.roots[S.r] + S.shift;
    [0, 4, 7].forEach(function (s) { tone(S.root + s, S.root + s, S.t0, 0.5, 0.12); });
    S.play = S.t0 + 0.7;
    S.echo = S.play + x.len + 0.3;
    x.segs.forEach(function (s) { var d = s.t1 - s.t0; tone(S.root + s.m0, S.root + s.m1, S.play + s.t0, x.kind === 'notes' ? d * 0.92 : d, 0.3); });
    if (S.with) x.segs.forEach(function (s) { tone(S.root + s.m0, S.root + s.m1, S.echo + s.t0, s.t1 - s.t0, 0.1); });
  }
  function next() {
    S.done += S.list[S.i].secs; S.i++;
    if (S.i >= S.list.length) return finish();
    exercise();
  }
  function tick() {
    if (!S || S.paused) return;
    var x = S.list[S.i], now = ctx.currentTime, t = now - S.t0, inEx;
    if (!x.segs) {
      inEx = Math.max(0, t);
      var big = $('kch-big');
      if (x.kind === 'breath') {
        var c = inEx % 12, inhale = c < 4;
        big.textContent = inhale ? 'Inspirez ' + Math.ceil(4 - c) : x.big + ' ' + Math.ceil(12 - c);
        big.style.transform = 'scale(' + (inhale ? 0.7 + c / 4 * 0.3 : 1 - (c - 4) / 8 * 0.3) + ')';
      } else { big.textContent = x.big; big.style.transform = ''; }
      $('kch-note').textContent = mmss(x.secs - inEx);
      if (inEx >= x.secs) return next();
    } else {
      inEx = S.r * roundSecs(x.len) + Math.max(0, t);
      var mine = now >= S.echo, rel = now - (mine ? S.echo : S.play);
      var at = targetAt(x.segs, Math.max(0, rel));
      $('kch-phase').textContent = now < S.play ? '👂 Préparez-vous' : mine ? '🎤 À vous' : '🔊 Écoutez';
      $('kch-phase').className = 'kch-phase' + (mine ? ' me' : '');
      $('kch-big').textContent = at.syl; $('kch-big').style.transform = '';
      var lbl = x.kind === 'notes' ? K.note(S.root + at.m).he : 'de ' + K.note(S.root + x.segs[0].m0).he + (x.kind === 'siren' ? ' à ' + K.note(S.root + x.segs[0].m1).he + ' et retour' : '');
      $('kch-note').textContent = (x.kind === 'notes' ? 'La note : ' : '') + lbl;
      if (an && !S.with && now >= S.echo + 0.2) {
        an.getFloatTimeDomainData(buf);
        var p = K.detect(buf, ctx.sampleRate, { fmin: 60 }), v = S.sm(p ? K.midiOf(p.f) : null, now * 1000);
        if (v != null && rel <= x.len) {
          var cents = K.centsOff(v, S.root + at.m, true), ok = Math.abs(cents) <= 50;
          S.you.push({ t: rel, m: S.root + at.m + cents / 100 });
          $('kch-you').textContent = 'Vous chantez : ' + K.note(v).he + (x.kind === 'notes' ? (ok ? ' ✓' : cents < 0 ? ' ↑ monter' : ' ↓ baisser') : '');
        }
      } else if (!mine) $('kch-you').textContent = '';
      draw(x, now < S.play ? 0 : Math.min(x.len, Math.max(0, rel)), mine);
      if (now >= S.echo + x.len + 0.5) {
        S.r++;
        if (S.r >= x.roots.length) return next();
        round();
      }
    }
    var spent = S.done + Math.min(inEx, x.secs);
    $('kch-left').textContent = mmss(S.total - spent);
    $('kch-fill').style.width = Math.min(100, spent / S.total * 100) + '%';
  }
  function draw(x, t, mine) {
    var cv = $('kch-cv'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    var ms = []; x.segs.forEach(function (s) { ms.push(s.m0, s.m1); });
    var lo = Math.min.apply(null, ms) - 2, hi = Math.max.apply(null, ms) + 2;
    var X = function (s) { return 6 + s / x.len * (W - 12); }, Y = function (m) { return H - (m - lo) / (hi - lo) * H; };
    g.clearRect(0, 0, W, H);
    g.lineCap = 'round'; g.lineWidth = 7;
    x.segs.forEach(function (s) {
      g.strokeStyle = 'rgba(150,150,160,.55)'; g.beginPath(); g.moveTo(X(s.t0) + 3, Y(s.m0)); g.lineTo(X(s.t1) - 3, Y(s.m1)); g.stroke();
    });
    g.fillStyle = '#4cc38a';
    S.you.forEach(function (q) { var y = Y(q.m - S.root); if (y > 0 && y < H) g.fillRect(X(q.t) - 2, y - 2, 4, 4); });
    g.fillStyle = mine ? '#4cc38a' : '#e0b34a';
    g.beginPath(); g.arc(X(t), Y(targetAt(x.segs, t).m), 9, 0, 7); g.fill();
  }
  function pause(on) {
    if (!S || S.paused === on) return;
    S.paused = on;
    if (on) { hush(); wake(false); }
    else { ac(); wake(true); if (S.list[S.i].segs) round(); else S.t0 = ctx.currentTime - S.held; }
    if (on) S.held = Math.max(0, ctx.currentTime - S.t0);
    $('kch-pause').textContent = on ? '▶ Reprendre' : '⏸ Pause';
    if (on) $('kch-phase').textContent = 'En pause';
  }
  function end() {
    clearInterval(timer); hush(); micOff(); wake(false); S = null;
    $('kch-run').hidden = true; $('kch-start').hidden = false; intro();
  }
  function finish() {
    var min = S.min;
    end(); used('warm_done');
    var d = load(); delete d.resume; d.warm = today(); d.warmups = (d.warmups || []).concat({ d: today(), min: min }).slice(-60); save(d);
    var inPage = !!document.querySelector('#kv [data-tab="game"]');
    $('kch-start').hidden = true;
    $('kch-done').innerHTML = '<p class="kch-phase me">🎉 Vous avez terminé un échauffement de ' + min + ' minutes. La voix est prête.</p>' +
      (inPage ? '<button type="button" class="btn btn-gold btn-block" data-tab="game">🎯 À présent l’exercice : viser la note</button>' : '<a class="btn btn-gold btn-block" href="/kelim/shir/pituach-kol/">🎯 Continuer avec le travail de la voix</a>') +
      '<button type="button" class="btn btn-line btn-block" data-again>🔁 Un autre échauffement</button>';
    $('kch-done').hidden = false;
  }
  function stop() { if (S) end(); }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.min) return start(+b.dataset.min);
    if (b.id === 'kch-cont') { var p = saved(); return p && start(p.min, p); }
    if (b.hasAttribute('data-again')) { $('kch-done').hidden = true; $('kch-start').hidden = false; return; }
    if (!S) return;
    if (b.id === 'kch-pause') pause(!S.paused);
    else if (b.id === 'kch-end') end();
    else if (b.id === 'kch-skip') { pause(false); next(); }
    else if (b.id === 'kch-up' || b.id === 'kch-down') { S.shift += b.id === 'kch-up' ? 1 : -1; if (!S.paused) round(); }
  });
  $('kch-sex').addEventListener('change', intro);
  document.addEventListener('kol:tab', function (e) { if (e.detail !== 'chimum') stop(); else intro(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });
  intro();
})(this);
