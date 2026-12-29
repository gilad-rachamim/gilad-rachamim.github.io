/* פיתוח קול: איזה תו אני שר, לפגוע בתו, בדיקת מנעד. ההקלטה לא נשמרת ולא נשלחת; רק תוצאות נשמרות בטלפון. */
(function () {
  'use strict';
  var K = window.KolEngine, $ = function (i) { return document.getElementById(i); };
  var root = $('kv'); if (!root || !K) return;
  var LS = 'kol:v1', AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, stream = null, an = null, buf = null, timer = 0, onFrame = null, playing = [], runId = 0;

  function used(how) { if (window.toolUsed) window.toolUsed('kol_pituach', { how: how }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} }
  function today() { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function name(m) { var x = K.note(m); return x.he + ' <small dir="ltr">' + x.sci + '</small>'; }
  function ac() { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }

  // ---------- מיקרופון ----------
  function micOn(msgEl) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msgEl.textContent = 'Este navegador não permite usar o microfone. Abra a página no Chrome ou no Safari.'; return Promise.reject(); }
    ac();
    if (stream) return Promise.resolve();
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      stream = st;
      var src = ac().createMediaStreamSource(st);
      an = ctx.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(an.fftSize); src.connect(an);
    }, function (e) { msgEl.textContent = 'Não há acesso ao microfone. Permita-o nas configurações do navegador e tente de novo.'; throw e; });
  }
  function listen(fn) {
    onFrame = fn; var sm = K.smoother();
    clearInterval(timer);
    timer = setInterval(function () {
      if (!an || !onFrame) return;
      an.getFloatTimeDomainData(buf);
      var r = K.detect(buf, ctx.sampleRate, { fmin: 60 }), now = performance.now();
      onFrame(sm(r ? K.midiOf(r.f) : null, now), now, r ? r.clarity : 0);
    }, 33);
  }
  function quiet() { clearInterval(timer); onFrame = null; }
  function stopAll() {
    runId++; quiet();
    playing.forEach(function (o) { try { o.stop(); } catch (e) {} }); playing = [];
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null; an = null;
    $('kv-free-btn').textContent = '🎤 Começar a cantar';
  }
  function play(m, sec) {
    var c = ac(), t = c.currentTime, f = K.freqOf(m), g = c.createGain();
    g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.03);
    g.gain.setValueAtTime(0.3, t + sec - 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    [[1, 1], [2, 0.35], [3, 0.12]].forEach(function (h) {
      var o = c.createOscillator(), hg = c.createGain();
      o.type = 'sine'; o.frequency.value = f * h[0]; hg.gain.value = h[1];
      o.connect(hg); hg.connect(g); o.start(t); o.stop(t + sec + 0.05); playing.push(o);
    });
  }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  // ---------- לשוניות ----------
  function tab(id) {
    stopAll();
    document.dispatchEvent(new CustomEvent('kol:tab', { detail: id }));
    [].forEach.call(root.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === id)); });
    [].forEach.call(root.querySelectorAll('[data-pane]'), function (p) { p.hidden = p.dataset.pane !== id; });
    if (id === 'history') drawHistory();
  }

  // ---------- 1. איזה תו אני שר ----------
  var trail = [];
  function drawTrail() {
    var cv = $('kv-trail'), g = cv.getContext('2d'), w = cv.width, h = cv.height;
    g.clearRect(0, 0, w, h);
    var vals = trail.filter(function (x) { return x != null; });
    if (!vals.length) return;
    var mid = vals[vals.length - 1], lo = mid - 6, hi = mid + 6, y = function (m) { return h - (m - lo) / (hi - lo) * h; };
    g.font = '18px sans-serif'; g.textAlign = 'right';
    for (var n = Math.ceil(lo); n <= hi; n++) {
      g.fillStyle = 'rgba(128,128,128,.25)'; g.fillRect(0, y(n), w, 1);
      g.fillStyle = 'rgba(160,160,160,.9)'; g.fillText(K.note(n).he, w - 4, y(n) - 3);
    }
    g.fillStyle = '#e0b34a';
    trail.forEach(function (m, i) { if (m != null && m > lo && m < hi) g.fillRect(i * 3, y(m) - 3, 4, 6); });
  }
  function freeToggle() {
    var btn = $('kv-free-btn');
    if (onFrame) { stopAll(); return; }
    micOn($('kv-free-msg')).then(function () {
      used('free'); trail = []; btn.textContent = '⏹ Parar';
      $('kv-free-msg').textContent = 'Cante ou cantarole um som longo…';
      listen(function (m) {
        trail.push(m); if (trail.length > 100) trail.shift();
        var nd = $('kv-needle');
        if (m != null) {
          var x = K.note(m);
          $('kv-note').textContent = x.he; $('kv-sci').textContent = x.sci;
          nd.style.left = (50 + x.cents) + '%'; nd.className = 'gt-needle ' + (Math.abs(x.cents) <= 15 ? 'ok' : 'off');
          $('kv-free-msg').textContent = Math.abs(x.cents) <= 15 ? '✓ Exatamente na nota' : (x.cents < 0 ? 'Um pouco baixo, suba' : 'Um pouco alto, desça');
        }
        drawTrail();
      });
    });
  }

  // ---------- 2. לפגוע בתו ----------
  var game = { queue: [], i: 0, scores: [], any: true };
  function comfy() {
    var r = load().range;
    if (r) return [r.lo + 3, r.hi - 3];
    var s = $('kv-level-voice').value;
    return s === 'f' ? [57, 72] : s === 'child' ? [60, 72] : [48, 62];
  }
  function newQueue() {
    var c = comfy(), lo = c[0], hi = Math.max(c[1], c[0] + 7), q = [];
    if ($('kv-ex').value === 'scale') {
      var start = 12 * Math.ceil(lo / 12); // הסולם מתחיל בדו, אם הוא נכנס בטווח
      if (start + 12 > hi + 2) start = 12 * Math.round(lo / 12);
      [0, 2, 4, 5, 7, 9, 11, 12].forEach(function (s) { q.push(start + s); });
    } else {
      var white = []; for (var m = lo; m <= hi; m++) if ([1, 3, 6, 8, 10].indexOf(m % 12) < 0) white.push(m);
      var last = -1;
      while (q.length < 8) { var p = white[Math.floor(Math.random() * white.length)]; if (p !== last) { q.push(p); last = p; } }
    }
    game = { queue: q, i: 0, scores: [], any: $('kv-any').checked };
  }
  function round() {
    var id = ++runId, m = game.queue[game.i], frames = [], msg = $('kv-game-msg');
    quiet();
    $('kv-target').innerHTML = name(m);
    $('kv-count').textContent = 'Nota ' + (game.i + 1) + ' de ' + game.queue.length;
    $('kv-live').textContent = ''; $('kv-res').textContent = '';
    $('kv-next').hidden = true; $('kv-again').hidden = true;
    msg.textContent = '🔊 Ouça a nota…';
    play(m, 1.3);
    wait(1300 + 200).then(function () {
      if (id !== runId) return;
      msg.textContent = '🎤 Cante-a agora e sustente-a';
      var t0 = performance.now(), first = null;
      listen(function (v, now) {
        if (v != null) {
          if (first == null) first = now;
          frames.push({ m: v, ms: now });
          var c = K.centsOff(v, m, game.any);
          $('kv-live').textContent = K.note(v).he + (Math.abs(c) <= 25 ? ' ✓' : c < 0 ? ' ↑ suba' : ' ↓ desça');
        }
        if ((first != null && now - first > 2000) || now - t0 > 7000) finish(id, m, frames);
      });
    });
  }
  function finish(id, m, frames) {
    if (id !== runId) return;
    quiet();
    var a = K.attempt(frames, m, game.any), res = $('kv-res'), msg = $('kv-game-msg');
    $('kv-again').hidden = false;
    if (!a) { msg.textContent = 'Não se ouviu o suficiente. Aproxime-se do celular e tente de novo.'; return; }
    var t = { exact: 'Perfeito!', good: 'Muito bem', close: 'Quase', low: 'Baixo demais ↑', high: 'Alto demais ↓' }[a.grade];
    res.innerHTML = '<b class="kv-score">' + a.score + '</b> ' + t +
      '<br>Desvio: ' + (a.cents > 0 ? '+' : '') + a.cents + ' cents (100 cents = um semitom) · estabilidade: ' + (a.sd <= 20 ? 'estable' : a.sd <= 45 ? 'um pouco oscilante' : 'inestable');
    msg.textContent = '';
    game.scores[game.i] = a.score;
    if (game.i < game.queue.length - 1) $('kv-next').hidden = false;
    else {
      var avg = Math.round(game.scores.reduce(function (p, x) { return p + (x || 0); }, 0) / game.queue.length);
      msg.textContent = 'Concluído! Pontuação média: ' + avg + ' de 100';
      var d = load(); d.games = (d.games || []).concat({ d: today(), avg: avg }).slice(-60); save(d);
    }
  }

  // ---------- 3. בדיקת מנעד ----------
  var test = null;
  function step(n) {
    var texts = [
      'Passo 1 de 3: diga com a sua voz normal, como numa conversa: «Olá, hoje estou testando minha voz»',
      'Passo 2 de 3: cante «a» descendo devagar, nota por nota, o mais grave possível. Pare um segundo em cada nota.',
      'Passo 3 de 3: cante «o» subindo devagar, nota por nota, o mais agudo possível sem gritar. Pare um segundo em cada nota.'
    ];
    test.step = n;
    $('kv-step').textContent = texts[n];
    $('kv-range-next').hidden = false;
    $('kv-range-next').textContent = n === 2 ? '✓ Terminei, ver o resultado' : '✓ Passo concluído';
    var speak = [];
    test.speak = test.speak || [];
    listen(function (m, now) {
      if (n === 0) { if (m != null) { speak.push(m); test.speak = speak; } }
      else test.tracker.push(m, now);
      var r = test.tracker.result();
      $('kv-now').innerHTML = (m != null ? name(m) : '–') + (r ? '<br><span class="ns-sub">Até agora: ' + name(r.lo) + ' a ' + name(r.hi) + '</span>' : '');
    });
  }
  function rangeStart() {
    var sex = $('kv-sex').value;
    micOn($('kv-step')).then(function () {
      used('range'); test = { sex: sex, tracker: K.rangeTracker(500) };
      $('kv-range-start').hidden = true; $('kv-result').hidden = true;
      step(0);
    });
  }
  function rangeNext() {
    if (test.step < 2) { step(test.step + 1); return; }
    var r = test.tracker.result(), sp = test.speak.slice().sort(function (a, b) { return a - b; });
    var speak = sp.length > 10 ? sp[Math.floor(sp.length / 2)] : null;
    stopAll();
    $('kv-range-next').hidden = true; $('kv-range-start').hidden = false; $('kv-range-start').textContent = '🔁 Repetir o teste';
    $('kv-now').textContent = '';
    if (!r || r.hi - r.lo < 5) { $('kv-step').textContent = 'Não foi captado som suficiente. Procure um lugar tranquilo, com o celular a poucos centímetros da boca, e segure cada nota um segundo.'; return; }
    $('kv-step').textContent = '';
    showRange(r.lo, r.hi, test.sex, speak, false);
    var d = load(); d.range = { lo: r.lo, hi: r.hi, sex: test.sex, d: today() };
    d.ranges = (d.ranges || []).concat(d.range).slice(-30); save(d);
  }
  function keys(lo, hi) {
    var h = '';
    for (var m = 36; m <= 84; m++) h += '<i class="' + ([1, 3, 6, 8, 10].indexOf(m % 12) >= 0 ? 'b ' : '') + (m >= lo && m <= hi ? 'on' : '') + '">' + (m % 12 === 0 ? '<small>do' + (m / 12 - 1) + '</small>' : '') + '</i>';
    return '<div class="kv-keys" aria-hidden="true">' + h + '</div>';
  }
  function showRange(lo, hi, sex, speak, demo) {
    var oct = K.octaves(lo, hi), c = K.classify(lo, hi, sex, speak), h = '';
    if (demo) h += '<p class="kv-demo">Assim é um resultado (exemplo)</p>';
    h += '<p class="kv-oct">Registro ' + (demo ? '' : 'da sua voz') + ': <b>' + oct + '</b> oitavas</p>';
    h += '<p>Nota mais grave: <b>' + name(lo) + '</b><br>Nota mais aguda: <b>' + name(hi) + '</b></p>';
    h += keys(lo, hi);
    if (c.best) {
      h += '<p class="kv-type">Provavelmente <b>' + c.best.he + '</b>' + (c.close ? ', talvez ' + c.second.he : '') + '</p>';
      h += '<p>Em um coro, só pelo registro: <b>' + c.part + '</b></p>';
      h += '<p class="ns-sub">É uma estimativa. O tipo de voz depende também do timbre e da zona de conforto, que um professor de canto determina ao ouvir.</p>';
    } else h += '<p>Nas crianças a voz ainda está mudando, por isso não se determina o tipo de voz.</p>';
    if (!demo) h += '<button type="button" class="btn btn-gold btn-block" id="kv-share">📤 Compartilhar o resultado</button>';
    var el = $('kv-result'); el.innerHTML = h; el.hidden = false;
    if (!demo) $('kv-share').addEventListener('click', function () {
      var t = 'Testei meu registro vocal: ' + oct + ' oitavas, de ' + K.note(lo).he + ' a ' + K.note(hi).he + (c.best ? ' (provavelmente ' + c.best.he + ')' : '') + '. Teste o seu de graça: https://hakelim.com' + location.pathname;
      used('share');
      if (navigator.share) navigator.share({ text: t }).catch(function () {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
    });
  }

  // ---------- 4. ההתקדמות שלי ----------
  function drawHistory() {
    var d = load(), h = '';
    if (d.ranges && d.ranges.length) h += '<h3>Registro vocal</h3><ul>' + d.ranges.slice(-8).reverse().map(function (r) { return '<li>' + r.d + ': ' + K.octaves(r.lo, r.hi) + ' oitavas (' + K.note(r.lo).he + ' a ' + K.note(r.hi).he + ')</li>'; }).join('') + '</ul>';
    if (d.games && d.games.length) h += '<h3>Precisão nos exercícios</h3><ul>' + d.games.slice(-8).reverse().map(function (g) { return '<li>' + g.d + ': ' + g.avg + ' de 100</li>'; }).join('') + '</ul>';
    if (d.warmups && d.warmups.length) h += '<h3>Aquecimento vocal</h3><ul>' + d.warmups.slice(-8).reverse().map(function (x) { return '<li>' + x.d + ': ' + x.min + ' minutos</li>'; }).join('') + '</ul>';
    $('kv-history').innerHTML = h || '<p class="ns-sub">Depois de um teste ou exercício, seus resultados aparecerão aqui. Eles são salvos somente no seu celular.</p>';
  }

  root.addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
  $('kv-free-btn').addEventListener('click', freeToggle);
  $('kv-game-start').addEventListener('click', function () {
    micOn($('kv-game-msg')).then(function () { used('game'); newQueue(); $('kv-game-start').textContent = '🔁 Novo exercício'; round(); });
  });
  $('kv-next').addEventListener('click', function () { micOn($('kv-game-msg')).then(function () { game.i++; round(); }); });
  $('kv-again').addEventListener('click', function () { micOn($('kv-game-msg')).then(round); });
  $('kv-range-start').addEventListener('click', rangeStart);
  $('kv-range-next').addEventListener('click', rangeNext);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopAll(); });

  var saved = load().range;
  if (saved) showRange(saved.lo, saved.hi, saved.sex, null, false); else showRange(43, 73, 'm', null, true);
  var start = root.dataset.start || 'range';
  if (start === 'chimum' && load().warm === today()) start = 'game'; // כבר התחממו היום
  tab(start);
})();
