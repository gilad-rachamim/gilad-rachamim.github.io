/* כיוון גיטרה: זיהוי גובה צליל מהמיקרופון (אוטו-קורלציה) וצלילי ייחוס */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var LG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2), EN = LG === 'en', FR = LG === 'fr';
  var T = function (he, en, fr) { return FR ? (fr || en) : EN ? en : he; };
  var SOL = { 'mi': 'mi', 'la': 'la', 'ré': 'ré', 'sol': 'sol', 'si': 'si', 'do': 'do', 'fa dièse': 'fa dièse' };
  var NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function sci(f) { var n = Math.round(12 * Math.log(f / 440) / Math.LN2) + 57; return NN[n % 12] + Math.floor(n / 12); }
  function lab(s) { return EN ? sci(s[2]) : FR ? (SOL[s[1]] || s[1]) : s[1]; }
  var SETS = {
    gitara: [['E', 'mi', 82.41], ['A', 'la', 110], ['D', 'ré', 146.83], ['G', 'sol', 196], ['B', 'si', 246.94], ['E', 'mi', 329.63]],
    ukulele: [['G', 'sol', 392], ['C', 'do', 261.63], ['E', 'mi', 329.63], ['A', 'la', 440]],
    bass: [['E', 'mi', 41.2], ['A', 'la', 55], ['D', 'ré', 73.42], ['G', 'sol', 98]],
    ukulow: [['G', 'sol', 196], ['C', 'do', 261.63], ['E', 'mi', 329.63], ['A', 'la', 440]],
    ukud6: [['A', 'la', 440], ['D', 'ré', 293.66], ['F#', 'fa dièse', 369.99], ['B', 'si', 493.88]],
    bariton: [['D', 'ré', 146.83], ['G', 'sol', 196], ['B', 'si', 246.94], ['E', 'mi', 329.63]]
  };
  var set = (SETS[$('gt').getAttribute('data-set')] && $('gt').getAttribute('data-set')) || 'gitara', ctx = null, an = null, buf = null, mic = false, raf = 0, osc = null, target = -1, stream = null;
  function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function strs() {
    var S = SETS[set], h = '';
    for (var i = 0; i < S.length; i++) h += '<button type="button" data-i="' + i + '" aria-label="' + T('Corde ', 'String ', 'Corde ') + (S.length - i) + ', ' + lab(S[i]) + '">' + S[i][0] + '<small>' + lab(S[i]) + '</small></button>';
    $('gt-strs').style.gridTemplateColumns = 'repeat(' + S.length + ',1fr)'; $('gt-strs').innerHTML = h; target = -1;
  }
  function tone(i) {
    var c = ac(); if (osc) { try { osc.stop(); } catch (e) {} }
    var o = c.createOscillator(), g = c.createGain(), f = SETS[set][i][2];
    o.type = 'triangle'; o.frequency.value = f < 100 ? f * 2 : f; o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 2.4);
    o.start(); o.stop(c.currentTime + 2.5); osc = o; target = i;
    [].forEach.call($('gt-strs').children, function (b, k) { b.className = k === i ? 'on' : ''; });
  }
  function pitch(b, sr) {
    var n = b.length, rms = 0, i, j;
    for (i = 0; i < n; i++) rms += b[i] * b[i];
    if (Math.sqrt(rms / n) < 0.012) return -1;
    var lo = Math.floor(sr / 1200), hi = Math.min(Math.floor(sr / 35), n >> 1), best = -1, bv = 0, c = new Float32Array(hi + 2);
    for (j = lo; j <= hi + 1; j++) { var s = 0; for (i = 0; i < n - j; i++) s += b[i] * b[i + j]; c[j] = s; }
    var d = lo; while (d < hi && c[d] > c[d + 1]) d++;
    for (j = d; j <= hi; j++) if (c[j] > bv) { bv = c[j]; best = j; }
    if (best < 1 || bv < 0.2 * c[lo] && bv <= 0) return -1;
    var a = c[best - 1], m = c[best], z = c[best + 1], sh = (a - z) / (2 * (a - 2 * m + z) || 1);
    return sr / (best + sh);
  }
  function loop() {
    an.getFloatTimeDomainData(buf);
    var f = pitch(buf, ctx.sampleRate), S = SETS[set], nd = $('gt-needle');
    if (f > 0) {
      var k = target, bd = 1e9;
      if (k < 0) for (var i = 0; i < S.length; i++) { var dd = Math.abs(1200 * Math.log(f / S[i][2]) / Math.LN2); if (dd < bd) { bd = dd; k = i; } }
      var cents = 1200 * Math.log(f / S[k][2]) / Math.LN2;
      if (Math.abs(cents) < 400) {
        var cl = Math.max(-50, Math.min(50, cents));
        nd.style.left = (50 + cl) + '%'; nd.className = 'gt-needle ' + (Math.abs(cents) < 5 ? 'ok' : 'off');
        $('gt-note').textContent = S[k][0] + ' · ' + lab(S[k]);
        $('gt-msg').textContent = Math.abs(cents) < 5 ? T('✓ Accordé', '✓ In tune', '✓ Accordé') : (cents < 0 ? T('Trop bas : tendez la corde', 'Too low: tighten the string', 'Trop bas : tendez la corde') : T('Trop haut : détendez la corde', 'Too high: loosen the string', 'Trop haut : détendez la corde'));
        [].forEach.call($('gt-strs').children, function (b, q) { b.className = q === k ? 'on' : ''; });
      }
    }
    raf = requestAnimationFrame(loop);
  }
  function micOn() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('gt-msg').textContent = T('Ce navigateur ne donne pas accès au micro. Vous pouvez accorder à l’oreille avec les sons ci-dessous.', 'This browser does not allow microphone access. You can tune by ear with the notes below.', 'Ce navigateur n\'autorise pas l\'accès au micro. Vous pouvez accorder à l\'oreille avec les notes ci-dessous.'); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      stream = st; var c = ac(), src = c.createMediaStreamSource(st);
      an = c.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(an.fftSize); src.connect(an);
      mic = true; $('gt-mic').textContent = T('⏹ Couper le micro', '⏹ Turn off the microphone', '⏹ Couper le micro'); $('gt-msg').textContent = T('Jouez une seule corde, près du téléphone…', 'Play one string, close to the phone…', 'Jouez une seule corde, près du téléphone…'); loop();
    }).catch(function () { $('gt-msg').textContent = T('Pas d’accès au micro. Autorisez-le dans les réglages du navigateur, ou accordez à l’oreille avec les sons ci-dessous.', 'No microphone access. Allow it in your browser settings, or tune by ear with the notes below.', 'Pas d\'accès au micro. Autorisez-le dans les réglages du navigateur, ou accordez à l\'oreille avec les notes ci-dessous.'); });
  }
  function micOff() {
    mic = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    $('gt-mic').textContent = T('🎤 Accorder avec le micro', '🎤 Tune with the microphone', '🎤 Accorder avec le micro'); $('gt-msg').textContent = ''; $('gt-note').textContent = '–';
  }
  $('gt-mic').addEventListener('click', function () { mic ? micOff() : micOn(); });
  $('gt-strs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tone(+b.dataset.i); });
  [].forEach.call(document.querySelectorAll('#gt-set button'), function (b) {
    b.addEventListener('click', function () {
      set = b.dataset.s; strs();
      [].forEach.call(document.querySelectorAll('#gt-set button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
  });
  [].forEach.call(document.querySelectorAll('#gt-set button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.s === set)); });
  strs();
})();
