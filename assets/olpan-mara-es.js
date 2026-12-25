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
      if (im.mean < 70) tip('warn', '💡', 'Demasiado oscuro. Siéntese frente a una ventana o encienda una lámpara delante de usted.');
      else if (im.mean > 200) tip('warn', '☀️', 'Demasiada luz. Aléjese un poco de la luz o cierre parte de la cortina.');
      else tip('ok', '✓', 'La cantidad de luz es buena');
      if (im.edge - im.center > 35) tip('warn', '🪟', 'La luz está detrás de usted y el rostro sale oscuro. Gírese para tener la ventana de frente.');
      var side = im.camLeft - im.camRight;
      if (Math.abs(side) > 40) tip('warn', '◐', 'Un lado del rostro está oscuro. Agregue luz también del lado ' + (side > 0 ? 'izquierdo' : 'derecho') + ' de su rostro, o gírese un poco hacia la luz.');
      if (im.burn > 0.12) tip('warn', '⚪', 'Hay una zona blanca «quemada» en la imagen. Mueva la cámara para que no apunte directamente a una ventana o lámpara.');
      var st = stream && stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings();
      if (st && st.width && st.height) tip('ok', '▭', (st.height > st.width ? 'Celular en vertical: perfecto para estados y Shorts.' : 'Celular en horizontal: perfecto para YouTube. Para estados, sosténgalo en vertical.') + ' (' + st.width + '×' + st.height + ')');
    }
    if (peak < -38) tip('warn', '🎙', 'Cuando habla, la voz se oye débil. Acérquese al celular o hable un poco más fuerte.');
    else if (peak > -4) tip('warn', '📢', 'La voz está demasiado fuerte y puede distorsionarse. Aléjese un poco del celular.');
    else if (peak > -30) tip('ok', '✓', 'El volumen de la voz es bueno.');
    if (noise !== null) {
      if (noise > -48) tip('warn', '🌀', 'Hay ruido de fondo (' + Math.round(noise) + ' dB). ¿Aire acondicionado, ventilador o ventana abierta? Apague o cierre.');
      else tip('ok', '✓', 'La habitación está en silencio (' + Math.round(noise) + ' dB).');
    } else tip('', 'ⓘ', 'Para medir el ruido: toque «Medir ruido: 5 segundos de silencio» y no hable.');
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
      .catch(function () { tips.innerHTML = ''; $('mr-panel').hidden = false; tip('warn', '⚠', 'No se abrieron la cámara o el micrófono. Autorice el acceso en el navegador (ícono del candado junto a la dirección).'); });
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
    var b = this; quietRun = []; b.disabled = true; b.textContent = 'Silencio… 5';
    var n = 5, t = setInterval(function () {
      n--; b.textContent = n ? 'Silencio… ' + n : 'Medir ruido: 5 segundos de silencio';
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
