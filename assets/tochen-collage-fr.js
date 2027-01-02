// קולאז' תמונות (/kelim/tochen/collage/) – מסדרים כמה תמונות בתבנית אחת ומורידים JPG.
// הכול ב-canvas בתוך הדפדפן: תבניות של 2 עד 9 תמונות, מרווח, פינות מעוגלות, צבע רקע, יחס (ריבוע, סטורי, הדפסה) וכיתוב בעברית.
// גוררים תמונה בתוך המשבצת כדי למקם אותה, ומגדילים עם המחוון. התמונות לא עולות לשום שרת.
// בכניסה מחכה קולאז' לדוגמה עם 4 "תמונות" שמצוירות בקוד – בלי להוריד קבצים.
// מדידה: window.toolUsed – file / layout / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // תבניות: [x, y, w, h] כשבר מהשטח, משמאל לימין; בציור הופכים לימין-לשמאל (התמונה הראשונה מימין)
  var LAYOUTS = {
    '2a': { n: 2, name: '2 côte à côte', r: [[0, 0, .5, 1], [.5, 0, .5, 1]] },
    '2b': { n: 2, name: '2 l’une sur l’autre', r: [[0, 0, 1, .5], [0, .5, 1, .5]] },
    '3a': { n: 3, name: '1 grande et 2', r: [[0, 0, .6, 1], [.6, 0, .4, .5], [.6, .5, .4, .5]] },
    '3b': { n: 3, name: '3 colonnes', r: [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]] },
    '3c': { n: 3, name: '1 grande en haut', r: [[0, 0, 1, .6], [0, .6, .5, .4], [.5, .6, .5, .4]] },
    '4a': { n: 4, name: '2×2', r: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]] },
    '4b': { n: 4, name: '1 grande et 3 en bas', r: [[0, 0, 1, .62], [0, .62, 1 / 3, .38], [1 / 3, .62, 1 / 3, .38], [2 / 3, .62, 1 / 3, .38]] },
    '4c': { n: 4, name: '1 grande et 3 sur le côté', r: [[0, 0, .64, 1], [.64, 0, .36, 1 / 3], [.64, 1 / 3, .36, 1 / 3], [.64, 2 / 3, .36, 1 / 3]] },
    '5a': { n: 5, name: '2 et 3', r: [[0, 0, .5, .55], [.5, 0, .5, .55], [0, .55, 1 / 3, .45], [1 / 3, .55, 1 / 3, .45], [2 / 3, .55, 1 / 3, .45]] },
    '6a': { n: 6, name: '3×2', r: [[0, 0, 1 / 3, .5], [1 / 3, 0, 1 / 3, .5], [2 / 3, 0, 1 / 3, .5], [0, .5, 1 / 3, .5], [1 / 3, .5, 1 / 3, .5], [2 / 3, .5, 1 / 3, .5]] },
    '6b': { n: 6, name: '1 grande et 5', r: [[0, 0, 2 / 3, 2 / 3], [2 / 3, 0, 1 / 3, 1 / 3], [2 / 3, 1 / 3, 1 / 3, 1 / 3], [0, 2 / 3, 1 / 3, 1 / 3], [1 / 3, 2 / 3, 1 / 3, 1 / 3], [2 / 3, 2 / 3, 1 / 3, 1 / 3]] },
    '9a': { n: 9, name: '3×3', r: [] }
  };
  for (var yy = 0; yy < 3; yy++) for (var xx = 0; xx < 3; xx++) LAYOUTS['9a'].r.push([xx / 3, yy / 3, 1 / 3, 1 / 3]);
  var RATIOS = { '1:1': [1, 1], '4:5': [4, 5], '9:16': [9, 16], '3:2': [3, 2], '2:3': [2, 3], '16:9': [16, 9], 'a4': [210, 297] };
  // מבחר ברירת מחדל לפי מספר התמונות
  function bestLayout(n) { return n <= 2 ? '2a' : n === 3 ? '3a' : n === 4 ? '4a' : n === 5 ? '5a' : n <= 8 ? '6a' : '9a'; }
  window.kelimCollage = { layouts: LAYOUTS, best: bestLayout };
  if (!$('cl-cv')) return;

  var cv = $('cl-cv'), g = cv.getContext('2d'), KEY = 'kelim-tochen-collage';
  var st = { layout: '4a', ratio: '1:1', gap: 2, radius: 0, bg: '#ffffff', caption: 'Nos vacances · exemple' };
  var cells = [], sel = 0, isSample = true, done = {}, drag = null, url = null, blob = null, outName = '', pickFor = -1;
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'tochen_collage', { action: a }); }
  function msg(t, c) { var m = $('cl-msg'); m.textContent = t; m.className = c || ''; }
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(b / 1024)) + ' Ko'; }
  function cell(i) { if (!cells[i]) cells[i] = { img: null, z: 1, ox: 0, oy: 0 }; return cells[i]; }

  // ---- "תמונות" לדוגמה: ציורים פשוטים בקוד (שקיעה בים, הרים, עיר בלילה, פרחים)
  function sampleImgs() {
    function mk(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
    function grad(x, h, a, b) { var q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); return q; }
    return [
      mk(900, 700, function (x, w, h) {
        x.fillStyle = grad(x, h * .62, '#ff9a56', '#ffd36b'); x.fillRect(0, 0, w, h * .62);
        x.fillStyle = '#fff4c2'; x.beginPath(); x.arc(w * .55, h * .58, 70, Math.PI, 0); x.fill();
        x.fillStyle = grad(x, h, '#2a6f97', '#013a63'); x.fillRect(0, h * .6, w, h * .4);
        x.strokeStyle = 'rgba(255,230,160,.55)'; x.lineWidth = 5;
        for (var i = 0; i < 7; i++) { x.beginPath(); x.moveTo(w * .55 - 90 + i * 8, h * .66 + i * 26); x.lineTo(w * .55 + 90 - i * 8, h * .66 + i * 26); x.stroke(); }
      }),
      mk(800, 800, function (x, w, h) {
        x.fillStyle = grad(x, h, '#a9def9', '#e4f6ff'); x.fillRect(0, 0, w, h);
        x.fillStyle = '#5c7f67'; x.beginPath(); x.moveTo(0, h * .75); x.lineTo(w * .3, h * .35); x.lineTo(w * .55, h * .7); x.lineTo(w * .8, h * .3); x.lineTo(w, h * .6); x.lineTo(w, h); x.lineTo(0, h); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * .3, h * .35); x.lineTo(w * .36, h * .44); x.lineTo(w * .24, h * .44); x.fill();
        x.beginPath(); x.moveTo(w * .8, h * .3); x.lineTo(w * .87, h * .4); x.lineTo(w * .73, h * .4); x.fill();
        x.fillStyle = '#3d5a45'; x.fillRect(0, h * .85, w, h * .15);
      }),
      mk(700, 900, function (x, w, h) {
        x.fillStyle = grad(x, h, '#0b1d3a', '#3b2a5c'); x.fillRect(0, 0, w, h);
        x.fillStyle = '#fff8d6'; x.beginPath(); x.arc(w * .78, h * .14, 38, 0, 7); x.fill();
        var bx = [0, 90, 170, 280, 360, 470, 560, 640], bh = [.45, .6, .38, .7, .5, .62, .42, .55];
        for (var i = 0; i < bx.length; i++) {
          x.fillStyle = i % 2 ? '#1c2541' : '#243b55'; var top = h * (1 - bh[i]); x.fillRect(bx[i], top, 85, h - top);
          x.fillStyle = '#ffd166';
          for (var r = top + 20; r < h - 20; r += 38) for (var c = bx[i] + 12; c < bx[i] + 75; c += 24) if ((r + c + i * 7) % 3) x.fillRect(c, r, 10, 16);
        }
      }),
      mk(800, 800, function (x, w, h) {
        x.fillStyle = grad(x, h, '#d8f3dc', '#95d5b2'); x.fillRect(0, 0, w, h);
        var cols = ['#e63946', '#f4a261', '#e9c46a', '#c77dff', '#ff70a6'];
        for (var i = 0; i < 9; i++) {
          var cx = 110 + (i % 3) * 290 + (i % 2) * 30, cy = 150 + Math.floor(i / 3) * 250;
          x.strokeStyle = '#2d6a4f'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 10, cy + 200); x.stroke();
          x.fillStyle = cols[i % cols.length];
          for (var p = 0; p < 6; p++) { x.beginPath(); x.ellipse(cx + Math.cos(p) * 34, cy + Math.sin(p) * 34, 30, 18, p, 0, 7); x.fill(); }
          x.fillStyle = '#ffd60a'; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill();
        }
      })
    ];
  }

  // ---- גאומטריה: מלבני המשבצות בפיקסלים, מימין לשמאל
  function capH(W, H) { return st.caption.trim() ? Math.round(Math.min(W, H) * .12) : 0; }
  function rects(W, H) {
    var L = LAYOUTS[st.layout], pad = Math.round(Math.min(W, H) * st.gap / 100), ch = capH(W, H);
    var iw = W - 2 * pad, ih = H - 2 * pad - ch, half = pad / 2;
    return L.r.map(function (q) {
      var x0 = q[0] * iw, x1 = (q[0] + q[2]) * iw, y0 = q[1] * ih, y1 = (q[1] + q[3]) * ih;
      var l = pad + x0 + (q[0] > 0.001 ? half : 0), r = pad + x1 - (q[0] + q[2] < 0.999 ? half : 0);
      var t = pad + y0 + (q[1] > 0.001 ? half : 0), b = pad + y1 - (q[1] + q[3] < 0.999 ? half : 0);
      return { x: W - r, y: t, w: r - l, h: b - t }; // היפוך אופקי: התמונה הראשונה מימין
    });
  }
  function rr(x, X, Y, w, h, rad) {
    x.beginPath();
    if (!rad) { x.rect(X, Y, w, h); return; }
    rad = Math.min(rad, w / 2, h / 2);
    x.moveTo(X + rad, Y); x.arcTo(X + w, Y, X + w, Y + h, rad); x.arcTo(X + w, Y + h, X, Y + h, rad); x.arcTo(X, Y + h, X, Y, rad); x.arcTo(X, Y, X + w, Y, rad); x.closePath();
  }
  function ink(bg) { var n = parseInt(bg.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255; return (r * 299 + gg * 587 + b * 114) / 1000 > 140 ? '#1d1d1f' : '#ffffff'; }
  function size(longSide) { var q = RATIOS[st.ratio], k = longSide / Math.max(q[0], q[1]); return [Math.round(q[0] * k), Math.round(q[1] * k)]; }

  function paint(x, W, H, ui) {
    x.fillStyle = st.bg; x.fillRect(0, 0, W, H);
    var R = rects(W, H), rad = Math.round(Math.min(W, H) * st.radius / 100);
    R.forEach(function (q, i) {
      var c = cell(i);
      x.save(); rr(x, q.x, q.y, q.w, q.h, rad); x.clip();
      if (c.img) {
        var iw = c.img.naturalWidth || c.img.width, ih = c.img.naturalHeight || c.img.height;
        var s = Math.max(q.w / iw, q.h / ih) * c.z, dw = iw * s, dh = ih * s;
        var mx = (dw - q.w) / 2, my = (dh - q.h) / 2;
        x.drawImage(c.img, q.x - mx + c.ox * mx, q.y - my + c.oy * my, dw, dh);
      } else {
        x.fillStyle = 'rgba(128,128,128,.22)'; x.fillRect(q.x, q.y, q.w, q.h);
        if (ui) {
          x.fillStyle = ink(st.bg); x.globalAlpha = .7; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          x.font = '700 ' + Math.round(Math.min(q.w, q.h) * .28) + 'px sans-serif'; x.fillText('+', q.x + q.w / 2, q.y + q.h / 2 - q.h * .08);
          x.font = Math.round(Math.max(11, Math.min(q.w, q.h) * .085)) + 'px sans-serif'; x.fillText('Ajouter une photo', q.x + q.w / 2, q.y + q.h / 2 + q.h * .16);
          x.globalAlpha = 1;
        }
      }
      x.restore();
      if (ui && i === sel && R.length > 1) { x.save(); x.strokeStyle = '#d8b25a'; x.lineWidth = Math.max(3, W / 160); x.setLineDash([W / 50, W / 80]); rr(x, q.x + 2, q.y + 2, q.w - 4, q.h - 4, rad); x.stroke(); x.restore(); }
    });
    var ch = capH(W, H);
    if (ch) {
      var pad = Math.round(Math.min(W, H) * st.gap / 100);
      x.fillStyle = ink(st.bg); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      var fs = Math.round(ch * .5), ff = getComputedStyle(document.body).fontFamily || 'sans-serif';
      x.font = '700 ' + fs + 'px ' + ff;
      while (fs > 10 && x.measureText(st.caption).width > W - 2 * pad - 20) { fs -= 2; x.font = '700 ' + fs + 'px ' + ff; }
      x.fillText(st.caption.trim(), W / 2, H - pad - ch / 2);
    }
  }
  function draw() {
    var s = size(1080);
    if (cv.width !== s[0] || cv.height !== s[1]) { cv.width = s[0]; cv.height = s[1]; }
    paint(g, cv.width, cv.height, true);
    var c = cell(sel), has = !!c.img;
    $('cl-zoom').disabled = !has; $('cl-zoom').value = c.z;
    $('cl-sel').textContent = LAYOUTS[st.layout].n > 1 ? 'Case ' + (sel + 1) + ' sur ' + LAYOUTS[st.layout].n + (has ? '' : ' (vide)') : '';
    $('cl-prev').disabled = sel === 0; $('cl-next').disabled = sel >= LAYOUTS[st.layout].n - 1;
    $('cl-rm').disabled = !has;
    var filled = 0; for (var i = 0; i < LAYOUTS[st.layout].n; i++) if (cells[i] && cells[i].img) filled++;
    $('cl-count').textContent = filled + ' sur ' + LAYOUTS[st.layout].n + ' cases remplies';
    [].forEach.call(document.querySelectorAll('[data-cl-layout]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cl-layout') === st.layout ? 'true' : 'false'); });
  }
  function dirty() { if (url) { URL.revokeObjectURL(url); url = null; } blob = null; $('cl-dl').hidden = true; $('cl-share').hidden = true; $('cl-size').textContent = ''; $('cl-box').hidden = true; }

  // ---- תמונות מהמשתמש
  function loadImg(f) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); bad(f); };
      im.decoding = 'async'; im.src = u;
    });
  }
  function addFiles(list, at) {
    var fs = [].filter.call(list || [], function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test(f.name); });
    if (!fs.length) { msg('Aucune photo choisie. Choisissez des fichiers JPG, PNG ou WEBP.', 'warn'); return; }
    if (isSample) { cells = []; isSample = false; st.caption = ''; $('cl-cap').value = ''; sel = 0; }
    var bad = 0;
    Promise.all(fs.map(function (f) { return loadImg(f).catch(function () { bad++; return null; }); })).then(function (imgs) {
      imgs = imgs.filter(Boolean);
      if (at >= 0 && imgs.length) { var c = cell(at); c.img = imgs.shift(); c.z = 1; c.ox = c.oy = 0; sel = at; }
      var total = 0; cells.forEach(function (c) { if (c && c.img) total++; });
      total += imgs.length;
      if (at < 0 || imgs.length) { var want = bestLayout(total); if (LAYOUTS[want].n > LAYOUTS[st.layout].n || at < 0) st.layout = want; }
      var n = LAYOUTS[st.layout].n;
      imgs.forEach(function (im) { for (var i = 0; i < 9; i++) if (!cell(i).img) { cells[i].img = im; cells[i].z = 1; cells[i].ox = cells[i].oy = 0; break; } });
      var extra = 0; cells.forEach(function (c, i) { if (c && c.img && i >= n) extra++; });
      dirty(); draw(); used('file');
      msg((bad ? bad + ' fichiers n’ont pas pu être ouverts (les photos HEIC d’iPhone ne s’ouvrent pas dans tous les navigateurs : enregistrez-les en JPG ou choisissez « Le plus compatible » dans les réglages de l’appareil photo). ' : '') +
        (extra ? 'Vous avez choisi plus de photos que le modèle n’en contient : prenez un modèle plus grand pour les voir toutes. ' : '') +
        'Touchez une case pour la sélectionner, puis faites glisser pour positionner la photo.', bad || extra ? 'warn' : '');
      $('cl-box').hidden = false;
    });
  }
  $('cl-file').addEventListener('change', function () { addFiles(this.files, pickFor); pickFor = -1; this.value = ''; });
  var drop = $('cl-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer) addFiles(ev.dataTransfer.files, -1); });
  drop.addEventListener('click', function () { pickFor = -1; });

  // ---- גרירה על הקנבס: לחיצה בוחרת משבצת, גרירה ממקמת את התמונה
  function hit(ev) {
    var b = cv.getBoundingClientRect(), px = (ev.clientX - b.left) * cv.width / b.width, py = (ev.clientY - b.top) * cv.height / b.height;
    var R = rects(cv.width, cv.height);
    for (var i = 0; i < R.length; i++) if (px >= R[i].x && px <= R[i].x + R[i].w && py >= R[i].y && py <= R[i].y + R[i].h) return { i: i, q: R[i], k: cv.width / b.width };
    return null;
  }
  cv.addEventListener('pointerdown', function (ev) {
    var h = hit(ev); if (!h) return;
    sel = h.i; var c = cell(sel);
    if (!c.img) { draw(); pickFor = sel; $('cl-file').click(); return; }
    drag = { x: ev.clientX, y: ev.clientY, ox: c.ox, oy: c.oy, q: h.q, k: h.k, moved: false };
    try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    ev.preventDefault(); draw();
  });
  cv.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    var c = cell(sel), iw = c.img.naturalWidth || c.img.width, ih = c.img.naturalHeight || c.img.height, q = drag.q;
    var s = Math.max(q.w / iw, q.h / ih) * c.z, mx = (iw * s - q.w) / 2, my = (ih * s - q.h) / 2;
    var dx = (ev.clientX - drag.x) * drag.k, dy = (ev.clientY - drag.y) * drag.k;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    c.ox = mx > 0.5 ? Math.max(-1, Math.min(1, drag.ox + dx / mx)) : 0;
    c.oy = my > 0.5 ? Math.max(-1, Math.min(1, drag.oy + dy / my)) : 0;
    dirty(); draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (e) { cv.addEventListener(e, function () { drag = null; }); });
  cv.addEventListener('keydown', function (ev) {
    var c = cell(sel), k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[ev.key];
    if (k && c.img) { c.ox = Math.max(-1, Math.min(1, c.ox + k[0])); c.oy = Math.max(-1, Math.min(1, c.oy + k[1])); dirty(); draw(); ev.preventDefault(); }
  });

  // ---- כפתורים
  $('cl-zoom').addEventListener('input', function () { var c = cell(sel); if (c.img) { c.z = +this.value; dirty(); draw(); } });
  function swap(d) { var j = sel + d; if (j < 0 || j >= LAYOUTS[st.layout].n) return; var t = cell(sel); cells[sel] = cell(j); cells[j] = t; sel = j; dirty(); draw(); }
  $('cl-prev').addEventListener('click', function () { swap(-1); });
  $('cl-next').addEventListener('click', function () { swap(1); });
  $('cl-rm').addEventListener('click', function () { cells[sel] = { img: null, z: 1, ox: 0, oy: 0 }; dirty(); draw(); });
  $('cl-rep').addEventListener('click', function () { pickFor = sel; $('cl-file').click(); });
  $('cl-layouts').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-cl-layout]'); if (!b) return;
    st.layout = b.getAttribute('data-cl-layout'); if (sel >= LAYOUTS[st.layout].n) sel = 0; dirty(); draw(); used('layout'); save();
  });
  function radio(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r && r.value; }
  [].forEach.call(document.querySelectorAll('input[name="cl-ratio"]'), function (r) { r.addEventListener('change', function () { st.ratio = radio('cl-ratio'); dirty(); draw(); save(); }); });
  $('cl-gap').addEventListener('input', function () { st.gap = +this.value; dirty(); draw(); });
  $('cl-rad').addEventListener('input', function () { st.radius = +this.value; dirty(); draw(); });
  $('cl-gap').addEventListener('change', save); $('cl-rad').addEventListener('change', save);
  $('cl-bgs').addEventListener('click', function (ev) { var b = ev.target.closest('[data-cl-bg]'); if (!b) return; st.bg = b.getAttribute('data-cl-bg'); $('cl-bg').value = st.bg; dirty(); draw(); save(); });
  $('cl-bg').addEventListener('input', function () { st.bg = this.value; dirty(); draw(); });
  $('cl-bg').addEventListener('change', save);
  $('cl-cap').addEventListener('input', function () { st.caption = this.value.slice(0, 60); dirty(); draw(); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ ratio: st.ratio, gap: st.gap, radius: st.radius, bg: st.bg })); } catch (e) {} }

  // ---- הורדה: JPG בצלע ארוכה של 2400 פיקסלים
  $('cl-go').addEventListener('click', function () {
    var s = size(2400), c = document.createElement('canvas'); c.width = s[0]; c.height = s[1];
    paint(c.getContext('2d'), s[0], s[1], false);
    c.toBlob(function (bl) {
      c.width = c.height = 0;
      if (!bl) { $('cl-box').hidden = false; msg('Impossible de préparer l’image. Essayez avec moins de photos ou actualisez la page.', 'warn'); return; }
      dirty(); blob = bl; url = URL.createObjectURL(bl);
      var d = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      outName = 'Collage ' + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + '.jpg';
      var a = $('cl-dl'); a.href = url; a.download = outName; a.hidden = false;
      $('cl-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([bl], outName, { type: 'image/jpeg' })] }));
      $('cl-size').textContent = s[0] + '×' + s[1] + ' · ' + mb(bl.size);
      $('cl-box').hidden = false;
      msg(isSample ? 'C’est prêt ! C’était un collage d’exemple : choisissez maintenant vos photos en haut.' : 'Votre collage est prêt ! Il a été créé sur votre appareil, aucune photo n’a été envoyée sur Internet.', 'ok');
      a.focus();
    }, 'image/jpeg', 0.92);
  });
  $('cl-dl').addEventListener('click', function () { used('download'); });
  $('cl-share').addEventListener('click', function () {
    if (!blob) return;
    navigator.share({ files: [new File([blob], outName, { type: 'image/jpeg' })], title: 'Collage' }).then(function () { used('share'); }).catch(function () {});
  });

  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) {
      if (RATIOS[sv.ratio]) st.ratio = sv.ratio;
      if (sv.gap != null) st.gap = +sv.gap; if (sv.radius != null) st.radius = +sv.radius;
      if (/^#[0-9a-f]{6}$/i.test(sv.bg || '')) st.bg = sv.bg;
    }
  } catch (e) {}
  var rq = document.querySelector('input[name="cl-ratio"][value="' + st.ratio + '"]'); if (rq) rq.checked = true;
  $('cl-gap').value = st.gap; $('cl-rad').value = st.radius; $('cl-bg').value = st.bg; $('cl-cap').value = st.caption;
  sampleImgs().forEach(function (im, i) { cell(i).img = im; });
  draw();
})();
