// צילום מסך (/kelim/machshev/tzilum-masach/) – מצלמים את המסך מהדפדפן (רק במחשב), או מעלים/מדביקים צילום,
// מסמנים עליו (חץ, מלבן, הדגשה, טשטוש, טקסט) ומורידים PNG או מעתיקים. הכול בדפדפן – שום תמונה לא עולה לשרת.
// getDisplayMedia: פריים אחד ומיד עוצרים את השיתוף. בכניסה מוצג צילום מסך לדוגמה שמצויר ב-canvas, עם סימונים.
// מדידה: window.toolUsed – capture / file / paste / mark / download / copy / share, פעם אחת לכל פעולה. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('tm-cv')) return;
  var cv = $('tm-cv'), g = cv.getContext('2d'), base = null, marks = [], tool = 'arrow', color = '#e5383b', cur = null, isSample = true;
  var done = {}, outBlob = null;
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_tzilum_masach', { action: a }); }
  function msg(t, c) { var m = $('tm-msg'); m.textContent = t; m.className = c || ''; }

  // ---- צילום מסך לדוגמה: חלון דפדפן עם טופס, מצויר בקוד
  function sample() {
    var c = document.createElement('canvas'), W = 960, H = 600, x = c.getContext('2d');
    c.width = W; c.height = H;
    x.fillStyle = '#eef1f5'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#dfe3ea'; x.fillRect(0, 0, W, 46);
    ['#ff5f57', '#febc2e', '#28c840'].forEach(function (col, i) { x.fillStyle = col; x.beginPath(); x.arc(24 + i * 22, 23, 7, 0, 7); x.fill(); });
    x.fillStyle = '#fff'; x.fillRect(110, 10, 640, 26);
    x.fillStyle = '#556'; x.font = '15px Arial'; x.textAlign = 'left'; x.fillText('https://example.co.il/tofes', 124, 28);
    x.fillStyle = '#fff'; x.fillRect(60, 80, 840, 480);
    x.strokeStyle = '#d0d5dd'; x.strokeRect(60, 80, 840, 480);
    x.direction = 'ltr'; x.textAlign = 'right';
    x.fillStyle = '#1d2433'; x.font = 'bold 30px Arial'; x.fillText('Formulaire de demande', 860, 132);
    x.font = '19px Arial'; x.fillStyle = '#556';
    [['Nom complet', 'Jean Dupont'], ['Numéro de téléphone', '050-0000000'], ['Numéro de référence', '4815-162342']].forEach(function (r, i) {
      var y = 190 + i * 88;
      x.fillStyle = '#556'; x.fillText(r[0], 860, y);
      x.strokeStyle = '#c5ccd6'; x.lineWidth = 2; x.strokeRect(440, y + 12, 420, 42);
      x.fillStyle = '#1d2433'; x.fillText(r[1], 845, y + 40);
    });
    x.fillStyle = '#2a6df4'; x.fillRect(640, 470, 220, 54);
    x.fillStyle = '#fff'; x.font = 'bold 21px Arial'; x.textAlign = 'center'; x.fillText('Envoyer', 750, 504);
    x.fillStyle = '#b42318'; x.font = '17px Arial'; x.textAlign = 'right'; x.fillText('⚠ Erreur : le champ « Numéro de référence » n’est pas valide', 860, 455);
    return c;
  }

  function lw() { return Math.max(3, Math.round(cv.width / 220)); }
  function setBase(img, smp) {
    var w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, s = Math.min(1, 4096 / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    base = c; cv.width = c.width; cv.height = c.height; marks = []; isSample = !!smp;
    if (smp) {
      marks.push({ t: 'rect', c: '#e5383b', a: [430, 348], b: [870, 420], w: 4 });
      marks.push({ t: 'arrow', c: '#e5383b', a: [250, 300], b: [425, 375], w: 5 });
      marks.push({ t: 'text', c: '#e5383b', a: [250, 285], s: 'Le problème', z: 30 });
      marks.push({ t: 'blur', a: [440, 190], b: [860, 244] });
    }
    render(); $('tm-out').hidden = false; outBlob = null;
    $('tm-state').textContent = smp ? 'Ceci est une capture d’exemple annotée. Faites ou importez votre propre capture ci-dessus.' : 'La capture est prête. Annotez-la, puis téléchargez-la ou copiez-la.';
  }

  function arrow(x, a, b, w, col) {
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = w * 4.5;
    x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = 'round';
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] - Math.cos(ang) * hl * 0.8, b[1] - Math.sin(ang) * hl * 0.8); x.stroke();
    x.beginPath(); x.moveTo(b[0], b[1]);
    x.lineTo(b[0] - hl * Math.cos(ang - 0.45), b[1] - hl * Math.sin(ang - 0.45));
    x.lineTo(b[0] - hl * Math.cos(ang + 0.45), b[1] - hl * Math.sin(ang + 0.45)); x.closePath(); x.fill();
  }
  function box(m) { return [Math.min(m.a[0], m.b[0]), Math.min(m.a[1], m.b[1]), Math.abs(m.b[0] - m.a[0]), Math.abs(m.b[1] - m.a[1])]; }
  function draw(x, m) {
    var r;
    if (m.t === 'arrow') arrow(x, m.a, m.b, m.w, m.c);
    else if (m.t === 'rect') { r = box(m); x.strokeStyle = m.c; x.lineWidth = m.w; x.strokeRect(r[0], r[1], r[2], r[3]); }
    else if (m.t === 'hl') { r = box(m); x.save(); x.globalAlpha = 0.35; x.fillStyle = m.c === '#ffffff' ? '#ffe14d' : m.c; x.fillRect(r[0], r[1], r[2], r[3]); x.restore(); }
    else if (m.t === 'blur') {
      r = box(m); if (r[2] < 2 || r[3] < 2) return;
      var px = Math.max(6, Math.round(Math.max(r[2], r[3]) / 14)), sw = Math.max(1, Math.round(r[2] / px)), sh = Math.max(1, Math.round(r[3] / px));
      var t = document.createElement('canvas'); t.width = sw; t.height = sh;
      t.getContext('2d').drawImage(base, r[0], r[1], r[2], r[3], 0, 0, sw, sh);
      x.save(); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, sw, sh, r[0], r[1], r[2], r[3]); x.restore();
    } else if (m.t === 'text') {
      x.save(); x.font = 'bold ' + m.z + 'px Arial, sans-serif'; x.direction = 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = Math.max(3, m.z / 6); x.strokeStyle = m.c === '#ffffff' ? '#000' : '#fff'; x.strokeText(m.s, m.a[0], m.a[1]);
      x.fillStyle = m.c; x.fillText(m.s, m.a[0], m.a[1]); x.restore();
    }
  }
  function render() {
    if (!base) return;
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
    marks.forEach(function (m) { draw(g, m); });
    if (cur) draw(g, cur);
    $('tm-undo').disabled = !marks.length;
  }

  // ---- סימון בעכבר או באצבע
  function pt(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * cv.width, (ev.clientY - r.top) / r.height * cv.height]; }
  cv.addEventListener('pointerdown', function (ev) {
    if (!base) return;
    ev.preventDefault();
    var p = pt(ev);
    if (tool === 'text') {
      var s = ($('tm-text').value || '').trim();
      if (!s) { $('tm-text').focus(); msg('Écrivez d’abord le texte dans le champ, puis cliquez à l’endroit voulu sur l’image.', 'warn'); return; }
      marks.push({ t: 'text', c: color, a: p, s: s, z: Math.max(18, Math.round(cv.width / 32)) }); outBlob = null; render(); used('mark'); msg(''); return;
    }
    cur = { t: tool, c: color, a: p, b: p, w: lw() }; cv.setPointerCapture(ev.pointerId);
  });
  cv.addEventListener('pointermove', function (ev) { if (!cur) return; cur.b = pt(ev); render(); });
  function end() {
    if (!cur) return;
    var d = Math.hypot(cur.b[0] - cur.a[0], cur.b[1] - cur.a[1]);
    if (d > cv.width / 100) { marks.push(cur); outBlob = null; used('mark'); }
    cur = null; render();
  }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', function () { cur = null; render(); });
  [].forEach.call(document.querySelectorAll('[data-tm-tool]'), function (b) {
    b.addEventListener('click', function () {
      tool = b.getAttribute('data-tm-tool');
      [].forEach.call(document.querySelectorAll('[data-tm-tool]'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      $('tm-tf').hidden = tool !== 'text';
    });
  });
  $('tm-color').addEventListener('change', function () { color = this.value; });
  $('tm-undo').addEventListener('click', function () { marks.pop(); outBlob = null; render(); });

  // ---- מקורות: צילום מהדפדפן, קובץ, הדבקה, גרירה
  function fromBlob(b, how) {
    if (!b || !/^image\//.test(b.type)) { msg('Ce n’est pas un fichier image. Choisissez une capture d’écran (PNG ou JPG).', 'warn'); return; }
    var u = URL.createObjectURL(b), im = new Image();
    im.onload = function () { setBase(im, false); URL.revokeObjectURL(u); msg(''); used(how); };
    im.onerror = function () { URL.revokeObjectURL(u); msg('Impossible d’ouvrir l’image.', 'warn'); };
    im.src = u;
  }
  $('tm-file').addEventListener('change', function () { fromBlob(this.files[0], 'file'); this.value = ''; });
  document.addEventListener('paste', function (ev) {
    var it = ev.clipboardData && [].filter.call(ev.clipboardData.items || [], function (i) { return /^image\//.test(i.type); })[0];
    if (!it) return;
    ev.preventDefault(); fromBlob(it.getAsFile(), 'paste');
  });
  var drop = $('tm-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) fromBlob(ev.dataTransfer.files[0], 'file'); });

  var md = navigator.mediaDevices, touch = window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  if (md && md.getDisplayMedia && !touch) {
    $('tm-cap').hidden = false; $('tm-cap-note').hidden = false; $('tm-phone').hidden = true;
    $('tm-cap').addEventListener('click', function () {
      msg('Dans la fenêtre qui s’ouvre, choisissez quoi capturer : tout l’écran, une fenêtre ou un onglet.');
      md.getDisplayMedia({ video: true, audio: false }).then(function (stream) {
        var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream;
        var stopAll = function () { stream.getTracks().forEach(function (t) { t.stop(); }); };
        return v.play().then(function () {
          return new Promise(function (ok) { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { ok(); }); else setTimeout(ok, 250); setTimeout(ok, 1200); });
        }).then(function () { setBase(v, false); stopAll(); msg('Capture faite ! Vous pouvez maintenant annoter et télécharger.', 'ok'); used('capture'); })
          .catch(function (e) { stopAll(); throw e; });
      }).catch(function (e) {
        msg(e && e.name === 'NotAllowedError' ? 'La capture a été annulée. Cliquez à nouveau, ou utilisez les touches – voir le guide ci-dessous.' : 'Le navigateur n’a pas permis la capture. Utilisez les touches (guide ci-dessous) et collez ici avec Ctrl+V.', 'warn');
      });
    });
  }

  // ---- יצוא
  function png() {
    if (outBlob) return Promise.resolve(outBlob);
    return new Promise(function (ok, bad) { cv.toBlob(function (b) { if (b) { outBlob = b; ok(b); } else bad(); }, 'image/png'); });
  }
  function fname() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'Capture d’écran ' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + p(d.getMinutes()) + '.png'; }
  $('tm-dl').addEventListener('click', function () {
    png().then(function (b) {
      var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = fname(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      msg(isSample ? 'Vous avez téléchargé l’exemple. Faites ou importez maintenant votre propre capture.' : 'L’image a été enregistrée dans le dossier Téléchargements.', 'ok'); used('download');
    });
  });
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    $('tm-copy').hidden = false;
    $('tm-copy').addEventListener('click', function () {
      navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]).then(function () {
        msg('Copié ! Collez dans WhatsApp, un e-mail ou un document avec Ctrl+V.', 'ok'); used('copy');
      }).catch(function () { msg('Le navigateur n’a pas permis la copie. Téléchargez plutôt l’image.', 'warn'); });
    });
  }
  png.can = navigator.canShare && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'a.png', { type: 'image/png' })] });
  if (png.can) {
    $('tm-share').hidden = false;
    $('tm-share').addEventListener('click', function () {
      png().then(function (b) { return navigator.share({ files: [new File([b], fname(), { type: 'image/png' })] }); }).then(function () { used('share'); }).catch(function () {});
    });
  }
  setBase(sample(), true);
})();
