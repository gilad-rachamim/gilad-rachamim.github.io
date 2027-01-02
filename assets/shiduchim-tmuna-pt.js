// תמונה לכרטיס שידוכים (/kelim/shiduchim/tmuna/): חיתוך לפנים, הבהרה, רקע. הכול בדפדפן – שום תמונה לא נשלחת.
// זיהוי הפנים וההפרדה מהרקע: MediaPipe מקומי (assets/vendor/mediapipe), נטען רק אחרי שבוחרים תמונה.
(function () {
  'use strict';
  var MP = '/assets/vendor/mediapipe/';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_tmuna', { how: how }); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var src = null, face = null, person = null, mpP = null, landmarker = null, segmenter = null;
  var st = { bg: 'orig', ratio: 0.8, light: 0, contrast: 0, warm: 0, zoom: 1, dx: 0, dy: 0 };
  var out = $('st-canvas');

  function say(t, bad) { var m = $('st-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }

  function ensureModels() {
    if (mpP) return mpP;
    var loading = import(MP + 'vision_bundle.mjs').then(function (m) {
      return m.FilesetResolver.forVisionTasks(MP + 'wasm').then(function (fs) {
        function make(Cls, file, extra) {
          var o = { baseOptions: { modelAssetPath: MP + file, delegate: 'CPU' }, runningMode: 'IMAGE' };
          for (var k in extra) o[k] = extra[k];
          return Cls.createFromOptions(fs, o);
        }
        return make(m.FaceLandmarker, 'face_landmarker.task', { numFaces: 1 }).then(function (l) {
          landmarker = l;
          return make(m.ImageSegmenter, 'selfie_segmenter.tflite', { outputConfidenceMasks: true, outputCategoryMask: false }).then(function (s) { segmenter = s; }, function () {});
        });
      });
    });
    mpP = Promise.race([loading, new Promise(function (ok, no) { setTimeout(no, 60000); })]);
    mpP.catch(function () { mpP = null; });
    return mpP;
  }
  function analyse() {
    var r = landmarker.detect(src);
    if (r.faceLandmarks && r.faceLandmarks.length) {
      var L = r.faceLandmarks[0], W = src.width, H = src.height;
      var top = L[10].y * H, chin = L[152].y * H;
      face = { x: (L[234].x + L[454].x) / 2 * W, y: (top + chin) / 2, h: chin - top };
    }
    if (segmenter) {
      var sr = segmenter.segment(src), m = sr.confidenceMasks[0], arr = m.getAsFloat32Array(), mw = m.width, mh = m.height;
      var mc = mk(mw, mh), mx = mc.getContext('2d'), id = mx.createImageData(mw, mh);
      for (var i = 0; i < arr.length; i++) id.data[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, (arr[i] - 0.35) / 0.4)) * 255);
      mx.putImageData(id, 0, 0);
      person = mk(src.width, src.height);
      var p = person.getContext('2d');
      p.drawImage(src, 0, 0);
      p.globalCompositeOperation = 'destination-in'; p.imageSmoothingQuality = 'high'; p.drawImage(mc, 0, 0, src.width, src.height);
      if (m.close) m.close();
    }
  }

  // חלון החיתוך: סביב הפנים אם נמצאו (הפנים בערך 42% מגובה התמונה), אחרת מרכז
  function crop() {
    var W = src.width, H = src.height, r = st.ratio, ch, cx, cy;
    if (face) { ch = Math.min(face.h / 0.42, H); cx = face.x; cy = face.y + ch * 0.07; }
    else { ch = H; cx = W / 2; cy = H / 2; }
    var cw = ch * r;
    if (cw > W) { cw = W; ch = cw / r; }
    cw /= st.zoom; ch /= st.zoom;
    var x = cx - cw / 2 + st.dx / 100 * cw, y = cy - ch / 2 + st.dy / 100 * ch;
    x = Math.max(0, Math.min(W - cw, x)); y = Math.max(0, Math.min(H - ch, y));
    return { x: x, y: y, w: cw, h: ch };
  }
  function blurred(c) { // טשטוש שעובד בכל דפדפן: הקטנה חזקה והגדלה
    var a = mk(Math.max(2, c.width >> 4), Math.max(2, c.height >> 4)), ax = a.getContext('2d');
    ax.imageSmoothingQuality = 'high'; ax.drawImage(c, 0, 0, a.width, a.height);
    var b = mk(c.width >> 1, c.height >> 1), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, b.width, b.height);
    return b;
  }
  var COLORS = { white: ['#ffffff', '#eef0f2'], tchelet: ['#dcecff', '#a9c9ee'], krem: ['#fbf1e1', '#e8d3b1'], menta: ['#e0f4ea', '#aed9c4'] };
  function tone(x, w, h) {
    var im = x.getImageData(0, 0, w, h), d = im.data;
    var gamma = Math.pow(2, -st.light / 60), c = 1 + st.contrast / 100, wr = st.warm * 0.35, lut = new Uint8ClampedArray(256);
    for (var i = 0; i < 256; i++) lut[i] = (Math.pow(i / 255, gamma) - 0.5) * c * 255 + 127.5;
    for (var p = 0; p < d.length; p += 4) { d[p] = lut[d[p]] + wr; d[p + 1] = lut[d[p + 1]]; d[p + 2] = lut[d[p + 2]] - wr; }
    x.putImageData(im, 0, 0);
  }
  function draw() {
    if (!src) return;
    var k = crop(), h = Math.round(Math.min(1500, Math.max(600, k.h))), w = Math.round(h * st.ratio);
    out.width = w; out.height = h;
    var x = out.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
    function put(img) { x.drawImage(img, k.x, k.y, k.w, k.h, 0, 0, w, h); }
    if (st.bg === 'orig' || !person) { put(src); tone(x, w, h); }
    else {
      var fg = mk(w, h), f = fg.getContext('2d', { willReadFrequently: true }); f.imageSmoothingQuality = 'high';
      f.drawImage(person, k.x, k.y, k.w, k.h, 0, 0, w, h); tone(f, w, h);
      if (st.bg === 'blur') { var base = mk(w, h); base.getContext('2d').drawImage(src, k.x, k.y, k.w, k.h, 0, 0, w, h); x.drawImage(blurred(base), 0, 0, w, h); }
      else { var gr = x.createRadialGradient(w / 2, h * 0.35, 10, w / 2, h * 0.45, h * 0.8); gr.addColorStop(0, COLORS[st.bg][0]); gr.addColorStop(1, COLORS[st.bg][1]); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
      x.drawImage(fg, 0, 0);
    }
  }
  var pending = false;
  function later() { if (pending) return; pending = true; setTimeout(function () { pending = false; draw(); }, 40); }

  // שיפור אוטומטי: מכוון את בהירות אזור הפנים לטווח נעים
  function auto() {
    if (!src) return;
    var k = crop(), c = mk(64, 80), x = c.getContext('2d', { willReadFrequently: true });
    var r = face ? { x: face.x - face.h * 0.3, y: face.y - face.h * 0.35, w: face.h * 0.6, h: face.h * 0.7 } : k;
    x.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, 64, 80);
    var d = x.getImageData(0, 0, 64, 80).data, sum = 0;
    for (var i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    var mean = Math.max(0.05, Math.min(0.95, sum / (d.length / 4) / 255));
    var gamma = Math.log(0.6) / Math.log(mean);
    st.light = Math.round(Math.max(-20, Math.min(45, -60 * Math.log(gamma) / Math.LN2)));
    st.contrast = 6; st.warm = 12; sync(); draw();
  }
  function sync() { ['light', 'contrast', 'warm', 'zoom', 'dx', 'dy'].forEach(function (k) { $('st-' + k).value = st[k]; }); }

  function take(file) {
    if (!file) return;
    say('Leyendo la foto…');
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1800 / Math.max(im.width, im.height));
      src = mk(Math.round(im.width * k), Math.round(im.height * k)); src.getContext('2d').drawImage(im, 0, 0, src.width, src.height);
      URL.revokeObjectURL(u);
      face = null; person = null; st.zoom = 1; st.dx = 0; st.dy = 0; st.light = 0; st.contrast = 0; st.warm = 0; sync();
      $('st-work').hidden = false; $('st-demo').hidden = true; draw(); used('add');
      say('Buscando o rosto… (a primeira vez leva alguns segundos)');
      var mine = src;
      ensureModels().then(function () {
        if (mine !== src) return;
        analyse(); auto(); bgState();
        say(face ? 'Recortei em volta do rosto e clareei a foto. Você pode ajustá-la manualmente abaixo.' : 'Nenhum rosto foi detectado. Você pode movê-la e ampliá-la manualmente.');
      }).catch(function () { say('A detecção automática não carregou. O recorte e a luz funcionam manualmente; para mudar o fundo, é preciso recarregar a página.', true); });
      $('st-work').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    im.onerror = function () { URL.revokeObjectURL(u); say('Não foi possível ler o arquivo. Tente uma imagem em formato JPG ou PNG.', true); };
    im.src = u;
  }
  function bgState() { Array.prototype.forEach.call(document.querySelectorAll('#st-bg button'), function (b) { b.disabled = b.value !== 'orig' && !person; }); }
  $('st-file').addEventListener('change', function () { take(this.files[0]); });
  ['light', 'contrast', 'warm', 'zoom', 'dx', 'dy'].forEach(function (k) { $('st-' + k).addEventListener('input', function () { st[k] = parseFloat(this.value); later(); }); });
  function group(id, key, parse) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = parse(b.value); draw();
    });
  }
  group('st-bg', 'bg', String); group('st-ratio', 'ratio', parseFloat);
  $('st-auto').onclick = auto;
  $('st-dl').onclick = function () {
    out.toBlob(function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'tmuna-lekartis.jpg'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    }, 'image/jpeg', 0.93);
    used('download');
  };
  $('st-card').onclick = function () {
    var k = Math.min(1, 800 / out.height), c = mk(Math.round(out.width * k), Math.round(out.height * k));
    c.getContext('2d').drawImage(out, 0, 0, c.width, c.height);
    try { localStorage.setItem('sh-photo', c.toDataURL('image/jpeg', 0.88)); } catch (e) { say('Não há espaço para salvar no navegador. Baixe a foto e anexe-a à ficha.', true); return; }
    used('to_card'); location.href = '/kelim/shiduchim/kartis/pt/';
  };

  // ---------- דוגמה מצוירת: לפני / אחרי ----------
  function demo(id, after) {
    var c = $(id); if (!c) return; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 500);
    if (after) { g.addColorStop(0, '#e6f2ff'); g.addColorStop(1, '#b4d2f2'); } else { g.addColorStop(0, '#4a4238'); g.addColorStop(1, '#2b2722'); }
    x.fillStyle = g; x.fillRect(0, 0, 400, 500);
    if (!after) { x.fillStyle = '#5d5245'; x.fillRect(20, 40, 90, 170); x.fillStyle = '#39332b'; x.fillRect(290, 90, 95, 260); x.fillRect(40, 300, 70, 120); }
    x.save(); if (!after) { x.translate(95, 150); x.scale(0.55, 0.55); }
    x.fillStyle = after ? '#2f6f9f' : '#27424f'; x.beginPath(); x.ellipse(200, 520, 170, 175, 0, Math.PI, 0); x.fill();
    x.fillStyle = after ? '#e8b999' : '#8d6e5c'; x.fillRect(172, 270, 56, 80);
    x.beginPath(); x.ellipse(200, 205, 92, 112, 0, 0, 7); x.fill();
    x.fillStyle = after ? '#4a2f20' : '#241710'; x.beginPath(); x.ellipse(200, 140, 100, 62, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#2a1c14'; x.beginPath(); x.arc(166, 200, 8, 0, 7); x.arc(234, 200, 8, 0, 7); x.fill();
    x.strokeStyle = '#8a3f35'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(200, 238, 36, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke();
    x.restore();
  }
  demo('st-before', false); demo('st-after', true);
})();
