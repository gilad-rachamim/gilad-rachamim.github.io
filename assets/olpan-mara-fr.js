// מראה חכמה (אולפן לרב): בודקת תאורה, תאורה מאחור, צד חשוך, אזורים שרופים, עוצמת דיבור ורעש רקע. הכול בטלפון, בלי הקלטה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('mr-start')) return;
  var video = $('mr-video'), grid = $('mr-grid'), tips = $('mr-tips');
  var stream = null, ac = null, an = null, buf = null, timer = null, levels = [], noise = null, quietRun = null;
  var small = document.createElement('canvas'); small.width = 64; small.height = 48;
  var sctx = small.getContext('2d', { willReadFrequently: true });

  function drawGrid() {
    var w = grid.clientWidth, h = grid.clientHeight; grid.width = w; grid.height = h;
    var g = grid.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.setLineDash([6, 6]);
    [1 / 3, 2 / 3].forEach(function (f) { g.beginPath(); g.moveTo(w * f, 0); g.lineTo(w * f, h); g.stroke(); g.beginPath(); g.moveTo(0, h * f); g.lineTo(w, h * f); g.stroke(); });
    g.setLineDash([]); g.strokeStyle = 'rgba(230,197,126,.6)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(w / 2, h * 0.45, w * 0.2, h * 0.22, 0, 0, Math.PI * 2); g.stroke();
  }

  function analyzeImage() {
    if (!video.videoWidth) return null;
    sctx.drawImage(video, 0, 0, 64, 48);
    var d = sctx.getImageData(0, 0, 64, 48).data, sum = 0, n = 0, c = 0, cn = 0, edge = 0, en = 0, left = 0, right = 0, burn = 0;
    for (var y = 0; y < 48; y++) for (var x = 0; x < 64; x++) {
      var i = (y * 64 + x) * 4, L = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      sum += L; n++; if (L > 250) burn++;
      var inC = x > 18 && x < 46 && y > 8 && y < 36;
      if (inC) { c += L; cn++; } else if (x < 8 || x > 55 || y < 6) { edge += L; en++; }
      if (x < 32) left += L; else right += L;
    }
    // התמונה במסך הפוכה כמו מראה: הצד השמאלי במצלמה הוא הצד הימני שלכם
    return { mean: sum / n, center: c / cn, edge: edge / en, camLeft: left / (n / 2), camRight: right / (n / 2), burn: burn / n };
  }
  function db() {
    if (!an) return -100;
    an.getFloatTimeDomainData(buf);
    var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-9);
  }

  function tip(kind, icon, text) { var li = document.createElement('li'); li.className = kind; li.innerHTML = '<b>' + icon + '</b><span></span>'; li.lastChild.textContent = text; tips.appendChild(li); }
  function update() {
    var im = analyzeImage(), now = db();
    levels.push(now); if (levels.length > 30) levels.shift();
    var peak = Math.max.apply(null, levels);
    $('mr-meter').firstChild.style.width = Math.max(0, Math.min(100, (now + 60) / 60 * 100)) + '%';
    $('mr-db').textContent = '(' + Math.round(now) + ' dB)';
    if (quietRun) quietRun.push(now);
    tips.innerHTML = '';
    if (im) {
      if (im.mean < 70) tip('warn', '💡', 'Trop sombre. Asseyez-vous face à une fenêtre ou allumez une lampe devant vous.');
      else if (im.mean > 200) tip('warn', '☀️', 'Trop clair. Éloignez-vous un peu de la lumière ou tirez en partie le rideau.');
      else tip('ok', '✓', 'La quantité de lumière est bonne.');
      if (im.edge - im.center > 35) tip('warn', '🪟', 'La lumière est derrière vous et le visage sort sombre. Tournez-vous pour avoir la fenêtre face à vous.');
      var side = im.camLeft - im.camRight;
      if (Math.abs(side) > 40) tip('warn', '◐', 'Un côté du visage est sombre. Ajoutez aussi de la lumière du côté ' + (side > 0 ? 'gauche' : 'droit') + ' de votre visage, ou tournez-vous un peu vers la lumière.');
      if (im.burn > 0.12) tip('warn', '⚪', 'Il y a une zone blanche « brûlée » dans l’image. Déplacez la caméra pour qu’elle ne voie pas directement de fenêtre ou de lampe.');
      var st = stream && stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings();
      if (st && st.width && st.height) tip('ok', '▭', (st.height > st.width ? 'Téléphone à la verticale : parfait pour le statut et les Shorts.' : 'Téléphone à l’horizontale : parfait pour YouTube. Pour le statut, tenez-le à la verticale.') + ' (' + st.width + '×' + st.height + ')');
    }
    if (peak < -38) tip('warn', '🎙', 'Quand vous parlez, la voix est faible. Rapprochez-vous du téléphone ou parlez un peu plus fort.');
    else if (peak > -4) tip('warn', '📢', 'La voix est trop forte et risque de saturer. Éloignez-vous un peu du téléphone.');
    else if (peak > -30) tip('ok', '✓', 'Le volume de la parole est bon.');
    if (noise !== null) {
      if (noise > -48) tip('warn', '🌀', 'Il y a du bruit de fond (' + Math.round(noise) + ' dB). Climatiseur, ventilateur ou fenêtre ouverte ? Éteignez ou fermez.');
      else tip('ok', '✓', 'La pièce est calme (' + Math.round(noise) + ' dB).');
    } else tip('', 'ⓘ', 'Pour tester le bruit : touchez « 5 secondes de silence » et ne parlez pas.');
  }

  function start() {
    stop();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: $('mr-face').value, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then(function (s) {
        stream = s; video.srcObject = s; video.play();
        video.style.transform = $('mr-face').value === 'user' ? 'scaleX(-1)' : 'none';
        $('mr-wrap').hidden = false; $('mr-panel').hidden = false;
        var A = window.AudioContext || window.webkitAudioContext;
        if (A) { ac = new A(); an = ac.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(an.fftSize); ac.createMediaStreamSource(s).connect(an); }
        video.onloadedmetadata = drawGrid; setTimeout(drawGrid, 500);
        timer = setInterval(update, 150);
        if (window.toolUsed) window.toolUsed('mara', { how: 'start' });
      })
      .catch(function () { tips.innerHTML = ''; $('mr-panel').hidden = false; tip('warn', '⚠', 'La caméra ou le micro ne se sont pas ouverts. Autorisez l’accès dans le navigateur (icône du cadenas à côté de l’adresse).'); });
  }
  function stop() {
    clearInterval(timer); timer = null;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null;
    if (ac) { ac.close(); ac = null; an = null; }
  }
  $('mr-start').addEventListener('click', start);
  $('mr-face').addEventListener('change', function () { if (stream) start(); });
  $('mr-stop').addEventListener('click', function () { stop(); $('mr-wrap').hidden = true; $('mr-panel').hidden = true; });
  $('mr-quiet').addEventListener('click', function () {
    var b = this; quietRun = []; b.disabled = true; b.textContent = 'Silence… 5';
    var n = 5, t = setInterval(function () {
      n--; b.textContent = n ? 'Silence… ' + n : 'Tester le bruit : 5 secondes de silence';
      if (!n) {
        clearInterval(t); b.disabled = false;
        var a = quietRun.slice().sort(function (x, y) { return x - y; }); quietRun = null;
        noise = a.length ? a[Math.floor(a.length * 0.5)] : null;
        if (window.toolUsed) window.toolUsed('mara', { how: 'noise', db: Math.round(noise) });
      }
    }, 1000);
  });
  window.addEventListener('resize', function () { if (stream) drawGrid(); });
})();
