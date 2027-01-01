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
      if (im.mean < 70) tip('warn', '💡', 'Muito escuro. Tente sentar de frente para uma janela ou acender um abajur à sua frente.');
      else if (im.mean > 200) tip('warn', '☀️', 'Muito claro. Tente afastar-se um pouco da luz ou fechar parcialmente a cortina.');
      else tip('ok', '✓', 'A quantidade de luz está boa.');
      if (im.edge - im.center > 35) tip('warn', '🪟', 'A luz está atrás de você, então seu rosto fica escuro. Vire-se para que a janela fique à sua frente.');
      var side = im.camLeft - im.camRight;
      if (Math.abs(side) > 40) tip('warn', '◐', 'Um lado do seu rosto está escuro. Adicione luz do seu lado ' + (side > 0 ? 'left' : 'direito') + ' também, ou vire-se um pouco para a luz.');
      if (im.burn > 0.12) tip('warn', '⚪', 'Há uma área branca estourada na imagem. Mova a câmera para que ela não capte diretamente uma janela ou lâmpada.');
      var st = stream && stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings();
      if (st && st.width && st.height) tip('ok', '▭', (st.height > st.width ? 'O celular está em pé: bom para Status e Shorts.' : 'O celular está deitado: bom para o YouTube. Para Status, segure-o em pé.') + ' (' + st.width + '×' + st.height + ')');
    }
    if (peak < -38) tip('warn', '🎙', 'Sua voz está fraca ao falar. Aproxime-se do celular ou fale um pouco mais alto.');
    else if (peak > -4) tip('warn', '📢', 'Sua voz está alta demais e pode soar ríspida. Afaste-se um pouco do celular.');
    else if (peak > -30) tip('ok', '✓', 'O volume da sua fala está bom.');
    if (noise !== null) {
      if (noise > -48) tip('warn', '🌀', 'Há ruído de fundo (' + Math.round(noise) + ' dB). Um ar-condicionado, ventilador ou janela aberta? Desligue ou feche.');
      else tip('ok', '✓', 'O ambiente está silencioso (' + Math.round(noise) + ' dB).');
    } else tip('', 'ⓘ', 'Para checar ruído: toque em "5 segundos de silêncio" e não fale.');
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
      .catch(function () { tips.innerHTML = ''; $('mr-panel').hidden = false; tip('warn', '⚠', 'A câmera ou o microfone não abriram. Permita o acesso no seu navegador (o ícone de cadeado ao lado do endereço).'); });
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
    var b = this; quietRun = []; b.disabled = true; b.textContent = 'Silêncio… 5';
    var n = 5, t = setInterval(function () {
      n--; b.textContent = n ? 'Silêncio… ' + n : 'Verificar ruído: 5 segundos de silêncio';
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
