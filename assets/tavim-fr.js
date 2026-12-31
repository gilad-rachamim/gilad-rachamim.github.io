/* מנגינה לתווים – הממשק: הקלטה או קובץ → תווים, שלוש רמות, תיקון, נגינה, הדפסה ו-MIDI */
(function () {
  'use strict';
  var E = window.TavimEngine, S = window.TavimScore, K = window.KolEngine;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('tv-rec') || !E) return;

  var ctx = null, raw = null, score = null, level = 'easy', sel = -1, isDemo = true;
  var ownBpm = false, audioBuf = null, src = null, marks = [];
  var rec = null, stream = null, chunks = [], timers = [], playing = [], taps = [];
  var MAX_SEC = 90;

  // דוגמה: "יונתן הקטן" (מנגינה עממית, נחלת הכלל), בקצב 100
  var DEMO = (function () {
    var seq = [[67, 4], [64, 4], [64, 8], [65, 4], [62, 4], [62, 8], [60, 4], [62, 4], [64, 4], [65, 4], [67, 4], [67, 4], [67, 8]], t = 0;
    return seq.map(function (n) { var on = t; t += n[1] * 0.15; return { midi: n[0], on: on, off: t - 0.02 }; });
  })();

  function audio() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function track(name) { if (window.gtag) window.gtag('event', name, { tool: 'shir_tavim' }); }
  function status(t) { $('tv-status').textContent = t; }
  function bpm() { return +$('tv-bpm').value; }
  function setBpm(v) { $('tv-bpm').value = v; $('tv-bpm-val').textContent = $('tv-bpm').value; }

  function beep(at, f, dur, vol, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + dur + 0.02);
    return o;
  }

  /* ---------- הקלטה ---------- */
  function clearTimers() { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; }

  function startRec() {
    if (rec) { stopRec(); return; }
    stopPlay(); audio();
    if (!navigator.mediaDevices || !window.MediaRecorder) { status('Ce navigateur ne prend pas en charge l\'enregistrement. Vous pouvez importer un fichier.'); return; }
    status('Demande d\'autorisation d\'utiliser le microphone…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      stream = s; chunks = [];
      var beat = 60 / bpm(), i;
      rec = new MediaRecorder(s);
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var blob = new Blob(chunks, { type: rec ? rec.mimeType : chunks[0] && chunks[0].type });
        cleanupRec();
        process(blob);
      };
      $('tv-rec').textContent = 'Arrêter';
      $('tv-rec').classList.add('on');
      // צליל פתיחה (לבחירה) לפני הספירה, כדי שיהיה ממה להתחיל לשיר. נגמר לפני שההקלטה מתחילה
      var tone = +$('tv-tone').value, pre = tone ? 1.8 : 0;
      if (tone) { beep(ctx.currentTime + 0.1, K.freqOf(tone), 1.5, 0.5, 'triangle'); status('Voici la note de départ. Commencez à chanter à partir d\'elle.'); }
      for (i = 0; i < 4; i++) {
        beep(ctx.currentTime + 0.1 + pre + i * beat, i ? 900 : 1300, 0.07, 0.4);
        (function (n) { timers.push(setTimeout(function () { status('Préparez-vous… ' + (4 - n)); pulse(); }, 100 + (pre + n * beat) * 1000)); })(i);
      }
      timers.push(setTimeout(function () {
        rec.start();
        status('Enregistrement. Chantez en suivant le rythme, et appuyez sur « Arrêter » à la fin.');
        var n = 0;
        timers.push(setInterval(function () {
          pulse();
          if ($('tv-click').checked) beep(ctx.currentTime, n % 4 ? 900 : 1300, 0.05, 0.25);
          n++;
        }, beat * 1000));
        timers.push(setTimeout(stopRec, MAX_SEC * 1000));
        live(s);
      }, 100 + (pre + 4 * beat) * 1000));
    }).catch(function () { status('Pas d\'accès au microphone. Autorisez-le dans les paramètres de votre navigateur, ou importez un fichier.'); });
  }
  function pulse() {
    var d = $('tv-beat'); d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit');
  }
  // תו חי בזמן ההקלטה
  function live(s) {
    var src = ctx.createMediaStreamSource(s), an = ctx.createAnalyser();
    an.fftSize = 2048; src.connect(an);
    var buf = new Float32Array(an.fftSize);
    timers.push(setInterval(function () {
      an.getFloatTimeDomainData(buf);
      var d = K.detect(buf, ctx.sampleRate, { fmin: 65, fmax: 1100 });
      $('tv-live').textContent = d ? K.note(K.midiOf(d.f)).he : '–';
    }, 120));
  }
  function stopRec() {
    if (!rec) return;
    clearTimers();
    if (rec.state === 'recording') rec.stop(); else cleanupRec();
  }
  function cleanupRec() {
    clearTimers();
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null; rec = null;
    $('tv-rec').textContent = 'Enregistrer';
    $('tv-rec').classList.remove('on');
    $('tv-live').textContent = '';
    status('');
  }

  /* ---------- ניתוח ---------- */
  function process(blob, fromFile) {
    status('Analyse de l\'enregistrement…');
    audio();
    blob.arrayBuffer().then(function (ab) {
      return new Promise(function (ok, bad) { ctx.decodeAudioData(ab, ok, bad); });
    }).then(function (b) {
      var len = Math.min(b.length, Math.floor(b.sampleRate * MAX_SEC * 2)), x = new Float32Array(len);
      for (var c = 0; c < b.numberOfChannels; c++) {
        var d = b.getChannelData(c);
        for (var i = 0; i < len; i++) x[i] += d[i] / b.numberOfChannels;
      }
      var small = E.resample(x, b.sampleRate), pad = new Float32Array(small.length + E.WIN), out = [], at = 0;
      pad.set(small, E.WIN / 2);
      // במנות קטנות כדי שהדף לא ייתקע
      (function step() {
        var until = Date.now() + 40;
        while (at * E.HOP < small.length && Date.now() < until) out.push(E.frameAt(pad, at++ * E.HOP));
        if (at * E.HOP < small.length) { status('Analyse de l\'enregistrement… ' + Math.round(100 * at * E.HOP / small.length) + '%'); setTimeout(step, 0); return; }
        var notes = E.segment(out);
        if (!notes.length) { status('Aucune note détectée. Chantez plus fort, près du microphone, sans musique de fond.'); return; }
        stopPlay(); raw = notes; audioBuf = b; isDemo = false; sel = -1;
        // בקובץ, ובהקלטה בלי תקתוק ובלי קצב שנקבע ביד: הקצב נאמד מהשירה עצמה
        var g = !ownBpm && (fromFile || !$('tv-click').checked) ? S.guessBpm(notes) : 0;
        if (g) setBpm(g);
        build();
        status('Détecté : ' + notes.length + ' notes' + (g ? ', à un tempo d\'environ ' + bpm() + ' (vous pouvez le modifier dans la barre d\'outils)' : '') + '. Il s\'agit d\'un brouillon : appuyez sur une note pour la corriger.');
        track('tavim_made');
        $('tv-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
      })();
    }).catch(function () { status('Impossible d\'ouvrir le fichier. Essayez MP3, WAV ou M4A.'); });
  }

  /* ---------- תצוגה ---------- */
  function build() {
    score = S.arrange(raw, bpm(), level);
    sel = -1;
    draw();
  }
  function draw() {
    var f = S.fifthsOf(score.key);
    var narrow = $('tv-sheet').clientWidth < 500;
    var a = S.toAbc(score.notes, score.key, { bpm: bpm(), title: $('tv-title').value, perLine: narrow ? 2 : 4 });
    $('tv-demo').hidden = !isDemo;
    $('tv-key').textContent = 'Tonalité : ' + S.heKey(score.key);
    $('tv-names').innerHTML = '';
    score.notes.forEach(function (n, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tv-n' + (i === sel ? ' on' : '') + (n.midi == null ? ' rest' : '') + (n.doubt ? ' doubt' : '');
      b.textContent = n.midi == null ? 'hafsakah (pause)' : S.solfege(n.midi, f);
      var s = document.createElement('small'); s.textContent = LEN[n.units] || n.units + '/16'; b.appendChild(s);
      b.onclick = function () { select(i); };
      $('tv-names').appendChild(b);
    });
    $('tv-edit').hidden = sel < 0;
    var cur = score.notes[sel], other = cur && cur.midi != null && cur.alt != null && cur.alt !== cur.midi;
    $('tv-alt').hidden = !other;
    if (other) $('tv-alt').textContent = 'Ou : ' + S.solfege(cur.alt, f) + (cur.alt > cur.midi ? ' ▲' : ' ▼');
    $('tv-both').hidden = !audioBuf || isDemo;
    $('tv-doubt').hidden = !score.notes.some(function (n) { return n.doubt; });
    $('tv-merged').hidden = isDemo || !score.merged;
    $('tv-merged').textContent = score.merged + ' notes courtes ont été fusionnées à ce tempo et à ce niveau. Pour les voir, utilisez le niveau « Original » ou un tempo plus rapide.';
    if (!window.ABCJS) { $('tv-sheet').textContent = 'Chargement de la partition…'; return; }
    window.ABCJS.renderAbc('tv-sheet', a.abc, {
      responsive: 'resize', add_classes: true, paddingleft: 4, paddingright: 4, staffwidth: narrow ? 340 : 660,
      clickListener: function (el) {
        var hit = null;
        a.map.forEach(function (m) { if (m.at <= el.startChar + 1) hit = m.i; });
        if (hit != null) select(hit);
      }
    });
  }
  var LEN = { 1: 'Seizième', 2: 'Croche', 3: 'Croche pointée', 4: 'Noire', 6: 'Noire pointée', 8: 'moitié', 12: 'Blanche pointée', 16: 'Entier' };
  function select(i) {
    sel = i; draw();
    var n = score.notes[i];
    if (n && n.midi != null) { audio(); beep(ctx.currentTime, K.freqOf(n.midi), 0.45, 0.3, 'triangle'); }
  }

  /* ---------- תיקון ידני ---------- */
  function edit(what) {
    var n = score.notes[sel];
    if (!n) return;
    stopPlay();
    if (what === 'alt') { var t = n.midi; n.midi = n.alt; n.alt = t; n.doubt = false; track('tavim_alt'); return select(sel); }
    if (what === 'restup') return shiftRest(1);
    if (what === 'restdown') return shiftRest(-1);
    var lens = [1, 2, 3, 4, 6, 8, 12, 16], at = lens.indexOf(n.units);
    if (at < 0) at = 3;
    if (what === 'up') n.midi = n.midi == null ? 67 : Math.min(96, n.midi + 1);
    if (what === 'down') n.midi = n.midi == null ? 65 : Math.max(36, n.midi - 1);
    if (what === 'longer') n.units = lens[Math.min(lens.length - 1, at + 1)];
    if (what === 'shorter') n.units = lens[Math.max(0, at - 1)];
    if (what === 'rest') n.midi = n.midi == null ? 67 : null;
    if (what === 'add') { score.notes.splice(sel + 1, 0, { midi: n.midi == null ? 67 : n.midi, units: 4 }); sel++; }
    if (what === 'del' && score.notes.length > 1) { score.notes.splice(sel, 1); sel = Math.min(sel, score.notes.length - 1); }
    select(sel);
  }
  // הקול "זחל" באמצע השירה: מזיזים בבת אחת את כל התווים מהתו שנבחר ועד הסוף
  function shiftRest(d) {
    for (var i = sel; i < score.notes.length; i++) if (score.notes[i].midi != null) {
      var n = score.notes[i];
      n.midi = Math.max(36, Math.min(96, n.midi + d)); if (n.alt != null) n.alt += d;
    }
    select(sel);
  }

  /* ---------- נגינה ---------- */
  function stopPlay() {
    clearMarks();
    if (src) { src.onended = null; try { src.stop(); } catch (e) { } src = null; }
    $('tv-both').textContent = 'Écouter avec l\'enregistrement';
    playing.forEach(function (o) { try { o.stop(); } catch (e) { } });
    playing = [];
    $('tv-play').textContent = 'Écouter';
  }
  function play() {
    if (playing.length) { stopPlay(); return; }
    audio();
    var t = ctx.currentTime + 0.1, unit = 15 / bpm();
    score.notes.forEach(function (n) {
      if (n.midi != null) playing.push(beep(t, K.freqOf(n.midi), n.units * unit * 0.95, 0.3, 'triangle'));
      t += n.units * unit;
    });
    if (!playing.length) return;
    $('tv-play').textContent = 'Arrêter';
    playing[playing.length - 1].onended = function () { playing = []; $('tv-play').textContent = 'Écouter'; };
  }

  /* ---------- ניגון התווים מעל ההקלטה ---------- */
  function clearMarks() {
    marks.forEach(clearTimeout); marks = [];
    [].forEach.call(document.querySelectorAll('.tv-n.now'), function (b) { b.classList.remove('now'); });
  }
  // מהתו שנבחר (או מההתחלה). התווים בזמנים ובגובה ששרו, לא לפי הקצב והסולם של הדף
  function playBoth() {
    if (src) { stopPlay(); return; }
    stopPlay(); audio();
    var from = 0, i;
    for (i = Math.max(0, sel); sel >= 0 && i < score.notes.length; i++) if (score.notes[i].on != null) { from = Math.max(0, score.notes[i].on - 0.3); break; }
    var t = ctx.currentTime + 0.15, g = ctx.createGain();
    src = ctx.createBufferSource(); src.buffer = audioBuf; g.gain.value = 0.8;
    src.connect(g); g.connect(ctx.destination);
    score.notes.forEach(function (n, k) {
      if (n.midi == null || n.on == null || n.on < from) return;
      var at = t + n.on - from;
      playing.push(beep(at, K.freqOf(n.sung + (n.midi - n.base) + n.tune), Math.max(0.12, (n.off - n.on) * 0.95), 0.2, 'triangle'));
      marks.push(setTimeout(function () {
        [].forEach.call($('tv-names').children, function (b, j) { b.classList.toggle('now', j === k); });
      }, (at - ctx.currentTime) * 1000));
    });
    src.onended = stopPlay;
    src.start(t, from);
    $('tv-both').textContent = 'Arrêter';
    track('tavim_both');
  }

  function midiFile() {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([S.toMidi(score.notes, bpm())], { type: 'audio/midi' }));
    a.download = ($('tv-title').value.trim() || 'manginah') + '.mid';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    track('tavim_midi');
  }

  /* ---------- חיבורים ---------- */
  $('tv-rec').onclick = startRec;
  $('tv-file').onchange = function () { if (this.files[0]) process(this.files[0], true); this.value = ''; };
  $('tv-bpm').oninput = function () { ownBpm = true; $('tv-bpm-val').textContent = this.value; };
  $('tv-bpm').onchange = function () { stopPlay(); build(); };
  $('tv-tap').onclick = function () {
    var now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
    taps.push(now); if (taps.length > 6) taps.shift();
    if (taps.length < 3) return;
    var v = Math.round(60000 * (taps.length - 1) / (taps[taps.length - 1] - taps[0]));
    ownBpm = true; setBpm(Math.max(50, Math.min(200, v)));
    build();
  };
  [].forEach.call(document.querySelectorAll('[data-level]'), function (b) {
    b.onclick = function () {
      level = b.getAttribute('data-level');
      [].forEach.call(document.querySelectorAll('[data-level]'), function (x) { x.setAttribute('aria-pressed', x === b); });
      stopPlay(); build();
    };
  });
  [].forEach.call(document.querySelectorAll('[data-edit]'), function (b) { b.onclick = function () { edit(b.getAttribute('data-edit')); }; });
  $('tv-title').oninput = draw;
  $('tv-play').onclick = play;
  $('tv-both').onclick = playBoth;
  $('tv-print').onclick = function () { sel = -1; draw(); track('tavim_print'); window.print(); };
  $('tv-midi').onclick = midiFile;

  raw = DEMO;
  build();
  var lib = document.createElement('script');
  lib.src = 'https://cdn.jsdelivr.net/npm/abcjs@6.4.4/dist/abcjs-basic-min.js';
  lib.onload = draw;
  lib.onerror = function () { $('tv-sheet').textContent = 'La notation graphique ne s\'est pas chargée (vérifiez votre connexion Internet). Les noms des notes apparaissent ci-dessous.'; };
  document.head.appendChild(lib);
})();
