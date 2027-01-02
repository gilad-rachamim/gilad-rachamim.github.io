// טשטוש תמונה ופנים (/kelim/machshev/tishtush/) – מוצאים את כל הפנים בתמונה ומטשטשים אותן בלחיצה, או מטשטשים אזור או את כל התמונה.
// זיהוי הפנים: MediaPipe Face Detector (BlazeFace, Apache-2.0) מתוך assets/vendor/mediapipe, נטען רק בלחיצה. שום תמונה לא עולה לשרת.
// כדי למצוא גם פנים קטנות בתמונה קבוצתית: סורקים באריחים בשלושה גדלים, ממזגים כפולים, ומאמתים כל פנים בחיתוך מוגדל (ציון 0.6 ומעלה).
// לחיצה על פנים מבטלת/מחזירה; לחיצה על מקום ריק מוסיפה סימון; גרירה מסמנת אזור. הקובץ שיורד בלי מסגרות ובלי מידע EXIF/מיקום.
// מדידה: window.toolUsed – file / sample / detect / edit / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ts-file')) return;
  var MP = '/assets/vendor/mediapipe/';
  var SAMPLE = '/assets/demo/tishtush-dugma.jpg';
  var KEY = 'kelim-machshev-tishtush';
  var MAXL = 4000;
  var cv = $('ts-cv'), busy = false, done = {}, detP = null, src = null, srcName = 'photo', srcType = 'image/jpeg', boxes = [], outBlob = null, outUrl = null, blobT = 0, loaded = false, stale = false, wantDl = false, gen = 0;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_tishtush', { action: x }); }
  function msg(t, cls) { var m = $('ts-msg'); m.textContent = t; m.className = cls || ''; $('ts-box').hidden = !t && !loaded; }
  function radio(n, d) { var r = document.querySelector('input[name=' + n + ']:checked'); return r ? r.value : d; }
  function style() { return radio('ts-style', 'pix'); }
  function shape() { return radio('ts-shape', 'oval'); }
  function strength() { return +radio('ts-str', '2') || 2; }
  function whole() { var w = $('ts-whole'); return !!(w && w.checked); }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(x / 1024)) + ' Ko'; }
  function nextFrame() { return new Promise(function (r) { setTimeout(r, 0); }); }

  // ---- טעינת התמונה לקנבס מקור (עד 4000 פיקסלים בצלע הארוכה)
  function loadImage(blobOrUrl) {
    var u = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    return new Promise(function (ok, bad) {
      var im = new Image();
      im.onload = function () {
        var W = im.naturalWidth, H = im.naturalHeight, k = Math.min(1, MAXL / Math.max(W, H));
        var c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
        var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
        if (typeof blobOrUrl !== 'string') URL.revokeObjectURL(u);
        ok(c);
      };
      im.onerror = function () { if (typeof blobOrUrl !== 'string') URL.revokeObjectURL(u); bad(new Error('img')); };
      im.src = u;
    });
  }

  // ---- גלאי פנים
  function detector() {
    if (detP) return detP;
    detP = import(MP + 'vision_bundle.mjs').then(function (m) {
      return m.FilesetResolver.forVisionTasks(MP + 'wasm').then(function (fs) {
        return m.FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: MP + 'blaze_face_short_range.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: 0.5 });
      });
    });
    detP.catch(function () { detP = null; });
    return detP.catch(function () { throw new Error('load'); });
  }
  function iou(a, b) { var x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h); var i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1); return i / (a.w * a.h + b.w * b.h - i); }
  function tile(img, x, y, S) {
    var t = document.createElement('canvas'); t.width = 256; t.height = 256; var g = t.getContext('2d');
    g.fillStyle = '#888'; g.fillRect(0, 0, 256, 256); g.drawImage(img, x, y, S, S, 0, 0, 256, 256); return t;
  }
  function findFaces(det, img, onp) {
    var W = img.width, H = img.height, M = Math.max(W, H), found = [], scales = [M / 2, M / 4, M / 8].filter(function (S) { return S >= 120; });
    // התמונה כולה (פנים גדולות, סלפי)
    var k0 = Math.min(1, 1024 / M), c0 = document.createElement('canvas'); c0.width = Math.round(W * k0); c0.height = Math.round(H * k0);
    c0.getContext('2d').drawImage(img, 0, 0, c0.width, c0.height);
    det.detect(c0).detections.forEach(function (d) { var b = d.boundingBox; found.push({ x: b.originX / k0, y: b.originY / k0, w: b.width / k0, h: b.height / k0, s: d.categories[0].score }); });
    var jobs = [];
    scales.forEach(function (S) { for (var y = 0; y < H; y += S / 2) for (var x = 0; x < W; x += S / 2) jobs.push([x, y, S]); });
    var j = 0;
    function step() {
      var end = Math.min(jobs.length, j + 12);
      for (; j < end; j++) {
        var x = jobs[j][0], y = jobs[j][1], S = jobs[j][2], k = S / 256;
        det.detect(tile(img, x, y, S)).detections.forEach(function (d) { var b = d.boundingBox; found.push({ x: x + b.originX * k, y: y + b.originY * k, w: b.width * k, h: b.height * k, s: d.categories[0].score }); });
      }
      onp(0.8 * j / jobs.length);
      return j < jobs.length ? nextFrame().then(step) : nextFrame();
    }
    return step().then(function () {
      found.sort(function (a, b) { return b.s - a.s; });
      var keep = [];
      var near = function (k, b) { return Math.hypot(k.x + k.w / 2 - b.x - b.w / 2, k.y + k.h / 2 - b.y - b.h / 2) < 0.5 * Math.max(k.w, b.w); };
      found.forEach(function (b) { if (b.w > 6 && !keep.some(function (k) { return iou(k, b) > 0.2 || near(k, b); })) keep.push(b); });
      // אימות: חיתוך מוגדל סביב כל פנים וזיהוי חוזר
      return keep.filter(function (k, i) {
        if (i % 8 === 0) onp(0.8 + 0.2 * i / keep.length);
        var C = k.w * 3.2, cx = k.x + k.w / 2, cy = k.y + k.h / 2, f = C / 256, best = 0;
        det.detect(tile(img, cx - C / 2, cy - C / 2, C)).detections.forEach(function (d) {
          var b = d.boundingBox, w = b.width * f, dx = (b.originX + b.width / 2) * f - C / 2, dy = (b.originY + b.height / 2) * f - C / 2;
          if (Math.hypot(dx, dy) < 0.35 * k.w && w > 0.6 * k.w && w < 1.6 * k.w) best = Math.max(best, d.categories[0].score);
        });
        return best >= 0.6;
      });
    });
  }

  // ---- ציור
  function area(b) {
    if (b.manual) return { x: b.x, y: b.y, w: b.w, h: b.h };
    var w = b.w * 1.25, h = b.h * 1.45, cx = b.x + b.w / 2, cy = b.y + b.h / 2 - b.h * 0.06;
    return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
  }
  function clip(g, a) {
    g.beginPath();
    if (shape() === 'oval') g.ellipse(a.x + a.w / 2, a.y + a.h / 2, a.w / 2, a.h / 2, 0, 0, Math.PI * 2);
    else g.rect(a.x, a.y, a.w, a.h);
    g.clip();
  }
  // טשטוש/פיקסלים של אזור: הקטנה והגדלה (בלי ctx.filter – עובד גם בספארי)
  function effect(g, a, kind, base) {
    var x = Math.max(0, Math.floor(a.x)), y = Math.max(0, Math.floor(a.y)), w = Math.min(base.width - x, Math.ceil(a.w + a.x - x)), h = Math.min(base.height - y, Math.ceil(a.h + a.y - y));
    if (w < 2 || h < 2) return;
    var st = strength(), small = document.createElement('canvas'), sg = small.getContext('2d');
    if (kind === 'pix') {
      var cell = Math.max(4, Math.min(w, h) / ([0, 14, 9, 6][st]));
      small.width = Math.max(1, Math.round(w / cell)); small.height = Math.max(1, Math.round(h / cell));
      sg.drawImage(base, x, y, w, h, 0, 0, small.width, small.height);
      g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, small.width, small.height, x, y, w, h); g.imageSmoothingEnabled = true;
    } else {
      var div = [0, 6, 12, 22][st];
      if (w >= base.width * 0.9 && h >= base.height * 0.9) div = Math.max(div, Math.max(w, h) / [0, 160, 90, 50][st]);
      var pad = Math.round(Math.max(w, h) / div);
      var X = Math.max(0, x - pad), Y = Math.max(0, y - pad), W2 = Math.min(base.width, x + w + pad) - X, H2 = Math.min(base.height, y + h + pad) - Y;
      var sw = Math.max(2, Math.round(W2 / div)), sh = Math.max(2, Math.round(H2 / div));
      small.width = sw; small.height = sh; sg.imageSmoothingQuality = 'high'; sg.drawImage(base, X, Y, W2, H2, 0, 0, sw, sh);
      var mid = document.createElement('canvas'); mid.width = sw * 3; mid.height = sh * 3; var mg = mid.getContext('2d');
      mg.imageSmoothingQuality = 'high'; mg.drawImage(small, 0, 0, mid.width, mid.height);
      sg.clearRect(0, 0, sw, sh); sg.drawImage(mid, 0, 0, sw, sh);
      g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, sw, sh, X, Y, W2, H2);
    }
  }
  function paint(g, withMarks) {
    var base = src, s = style();
    g.drawImage(base, 0, 0);
    if (whole()) effect(g, { x: 0, y: 0, w: base.width, h: base.height }, s === 'pix' ? 'pix' : 'blur', base);
    boxes.forEach(function (b) {
      if (!b.on) return;
      var a = area(b);
      if (s === 'emoji') {
        var sz = Math.max(a.w, a.h) * 0.95;
        g.save(); g.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('🙂', a.x + a.w / 2, a.y + a.h / 2 + sz * 0.05); g.restore();
        return;
      }
      g.save(); clip(g, a);
      if (s === 'black') { g.fillStyle = '#111'; g.fillRect(a.x, a.y, a.w, a.h); }
      else effect(g, a, s, base);
      g.restore();
    });
    if (!withMarks) return;
    var lw = Math.max(2, base.width / 400);
    boxes.forEach(function (b) {
      var a = area(b);
      g.save(); g.lineWidth = lw; g.strokeStyle = b.on ? '#d8b25a' : 'rgba(255,255,255,.85)'; if (!b.on) g.setLineDash([lw * 3, lw * 2]);
      g.beginPath(); if (shape() === 'oval') g.ellipse(a.x + a.w / 2, a.y + a.h / 2, a.w / 2, a.h / 2, 0, 0, Math.PI * 2); else g.rect(a.x, a.y, a.w, a.h);
      g.stroke(); g.restore();
    });
  }
  function render() {
    if (!src) return;
    if (cv.width !== src.width || cv.height !== src.height) { cv.width = src.width; cv.height = src.height; cv.style.aspectRatio = src.width + '/' + src.height; }
    paint(cv.getContext('2d'), true);
    var on = boxes.filter(function (b) { return b.on; }).length;
    $('ts-size').textContent = boxes.length ? on + ' sur ' + boxes.length + ' sélectionnés' : (whole() ? 'Toute la photo est floutée' : 'Aucun visage trouvé');
    stale = true; gen++; clearTimeout(blobT); if (!busy) blobT = setTimeout(makeBlob, 250);
  }
  function makeBlob() {
    if (!src) return;
    var c = document.createElement('canvas'), myGen = gen; c.width = src.width; c.height = src.height; paint(c.getContext('2d'), false);
    var png = srcType === 'image/png', t = png ? 'image/png' : 'image/jpeg';
    c.toBlob(function (b) {
      if (!b) return;
      if (myGen === gen) stale = false; outBlob = b; if (outUrl) URL.revokeObjectURL(outUrl); outUrl = URL.createObjectURL(b);
      var dl = $('ts-dl'); dl.href = outUrl; dl.download = srcName.replace(/\.[^.]+$/, '') + ' – flouté' + (png ? '.png' : '.jpg'); dl.hidden = false;
      $('ts-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([b], dl.download, { type: t })] }));
      $('ts-size').textContent = $('ts-size').textContent.split(' · ')[0] + ' · ' + mb(b.size);
      c.width = c.height = 0;
      if (wantDl && !stale) { wantDl = false; dl.click(); }
    }, t, 0.92);
  }

  // ---- לחיצה וגרירה על התמונה
  var down = null;
  function pt(ev) { var r = cv.getBoundingClientRect(), k = cv.width / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k, k: k }; }
  cv.addEventListener('pointerdown', function (ev) { if (!src || busy) return; down = pt(ev); down.id = ev.pointerId; down.cur = down; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
  cv.addEventListener('pointermove', function (ev) {
    if (!down || ev.pointerId !== down.id) return;
    var p = pt(ev); down.cur = p;
    if (Math.hypot(p.x - down.x, p.y - down.y) < 10 * p.k) return;
    render();
    var g = cv.getContext('2d'); g.save(); g.setLineDash([8 * p.k, 5 * p.k]); g.lineWidth = 2 * p.k; g.strokeStyle = '#d8b25a';
    g.strokeRect(Math.min(down.x, p.x), Math.min(down.y, p.y), Math.abs(p.x - down.x), Math.abs(p.y - down.y)); g.restore();
  });
  function up(ev) {
    if (!down || ev.pointerId !== down.id) return;
    var d = down, p = pt(ev); down = null;
    if (Math.hypot(p.x - d.x, p.y - d.y) >= 10 * p.k) {
      boxes.push({ x: Math.min(d.x, p.x), y: Math.min(d.y, p.y), w: Math.abs(p.x - d.x), h: Math.abs(p.y - d.y), on: true, manual: true });
    } else {
      var hit = null;
      for (var i = boxes.length - 1; i >= 0; i--) { var a = area(boxes[i]); if (p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h) { hit = boxes[i]; break; } }
      if (hit) hit.on = !hit.on;
      else {
        var ws = boxes.filter(function (b) { return !b.manual; }).map(function (b) { return b.w; }).sort(function (a, b) { return a - b; });
        var w = ws.length ? ws[ws.length >> 1] : Math.max(src.width, src.height) / 12;
        boxes.push({ x: p.x - w / 2, y: p.y - w * 0.55, w: w, h: w * 1.1, on: true });
      }
    }
    used('edit'); render();
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', function () { down = null; render(); });

  function start(get, name, type, isSample) {
    if (busy) return;
    busy = true; $('ts-go').disabled = true; boxes = []; outBlob = null; $('ts-dl').hidden = true; $('ts-share').hidden = true;
    msg(isSample ? 'Chargement de la photo d’exemple et recherche des visages…' : 'Recherche des visages…', '');
    $('ts-box').hidden = false;
    var p = $('ts-prog'); if (p) { p.hidden = false; p.value = 0; }
    Promise.all([get.then(loadImage), detector()]).then(function (z) {
      src = z[0]; srcName = name; srcType = type; loaded = true;
      cv.classList.add('on'); render();
      return findFaces(z[1], src, function (v) { if (p) p.value = v; });
    }).then(function (faces) {
      boxes = faces.map(function (f) { return { x: f.x, y: f.y, w: f.w, h: f.h, on: true }; });
      render();
      msg((boxes.length ? 'Visages trouvés : ' + boxes.length + ', tous floutés. ' : 'Aucun visage trouvé sur la photo. ') + 'Un clic sur un visage annule ou rétablit le floutage ; un clic ailleurs ajoute une marque ; un glissement sélectionne une zone.' + (isSample ? ' C’était un exemple – choisissez maintenant votre propre photo ci-dessus.' : ' Tout se fait sur votre appareil, rien n’a été envoyé sur internet.'), boxes.length ? 'ok' : 'warn');
      used(isSample ? 'sample' : 'detect');
    }).catch(function (e) {
      var s = e ? String(e.name) + ' ' + String(e.message) : '';
      msg(e && e.message === 'load' ? 'Impossible de charger le module de détection des visages. Vérifiez la connexion internet et réessayez. Vous pouvez aussi marquer les visages à la main d’un clic.' :
        /memory|allocation|RangeError/i.test(s) ? 'La photo est trop grande pour la mémoire de l’appareil. Essayez une photo plus petite.' :
        e && e.message === 'img' ? 'Impossible d’ouvrir la photo. Choisissez un JPG, PNG ou WEBP (photo HEIC – convertissez-la d’abord en JPG).' :
        'Un problème est survenu pendant la détection. Vous pouvez marquer les visages à la main en cliquant sur la photo.', 'warn');
      if (src) render();
    }).then(function () { busy = false; $('ts-go').disabled = false; if (p) p.hidden = true; if (src) makeBlob(); });
  }
  function useFile(f) {
    if (!f || !f.size) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name)) { msg(/heic|heif/i.test(f.name + f.type) ? 'Photo HEIC d’un iPhone – convertissez-la d’abord en JPG avec notre outil HEIC en JPG.' : 'Choisissez une photo – JPG, PNG ou WEBP.', 'warn'); $('ts-box').hidden = false; return; }
    used('file'); $('ts-info').textContent = f.name + ' · ' + mb(f.size);
    start(Promise.resolve(f), f.name, f.type === 'image/png' ? 'image/png' : 'image/jpeg', false);
  }
  $('ts-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('ts-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) useFile(ev.dataTransfer.files[0]); });
  $('ts-go').addEventListener('click', function () {
    if (src && !busy) { boxes.forEach(function (b) { b.on = true; }); }
    if (!src) start(Promise.resolve(SAMPLE), 'photo-exemple.jpg', 'image/jpeg', true);
    else render();
  });
  $('ts-all').addEventListener('click', function () { boxes.forEach(function (b) { b.on = true; }); render(); });
  $('ts-none').addEventListener('click', function () { boxes = boxes.filter(function (b) { return !b.manual; }); boxes.forEach(function (b) { b.on = false; }); render(); });
  [].forEach.call(document.querySelectorAll('input[name=ts-style],input[name=ts-shape],input[name=ts-str],#ts-whole'), function (r) {
    r.addEventListener('change', function () {
      try { localStorage.setItem(KEY, JSON.stringify({ s: style(), h: shape(), t: strength() })); } catch (e) {}
      if (src) render();
    });
  });
  // תמונה שעוד לא עודכנה אחרי שינוי – מחכים לגרסה החדשה ואז מורידים
  $('ts-dl').addEventListener('click', function (ev) { if (stale && !busy) { ev.preventDefault(); wantDl = true; clearTimeout(blobT); makeBlob(); return; } used('download'); });
  $('ts-share').addEventListener('click', function () {
    if (!outBlob) return;
    var n = $('ts-dl').download;
    navigator.share({ files: [new File([outBlob], n, { type: outBlob.type })], title: n }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) [['ts-style', sv.s], ['ts-shape', sv.h], ['ts-str', sv.t]].forEach(function (x) { var a = document.querySelector('input[name=' + x[0] + '][value="' + x[1] + '"]'); if (a) a.checked = true; });
  } catch (e) {}
})();
