// יצירת חתימה בכתב יד – חותמים באצבע/בעכבר או מקלידים שם ובוחרים סגנון. הכול בדפדפן.
// החתימה נשמרת ב-localStorage תחת 'chatima-sigs' – אותו מקום שבו "חתימה על PDF" שומר חתימות,
// כך שחתימה שיצרתם כאן מוכנה גם לחתימה על מסמך וגם לחתימת המייל.
(function () {
  'use strict';
  var LANG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function L(o) { return o[LANG] || o.he; }
  var TOOL = 'ktav_yad', SIGS = 'chatima-sigs', STATE = 'hk_ktav_yad_v1' + (LANG === 'he' ? '' : '_' + LANG), MAIL = 'hk_chatimat_mail_v1';
  var $ = function (id) { return document.getElementById(id); };
  var HE = /[֐-׿]/;
  var STYLES = [
    { id: 'gv', label: 'Great Vibes', fam: '"KY Great Vibes"', size: 64, slant: 0, fl: true, latin: true },
    { id: 'ds', label: 'Dancing Script', fam: '"KY Dancing Script"', size: 56, slant: 0, fl: false, latin: true },
    { id: 'sa', label: 'Sacramento', fam: '"KY Sacramento"', size: 66, slant: 0, fl: true, latin: true },
    { id: 'al', label: 'Allura', fam: '"KY Allura"', size: 66, slant: 0, fl: false, latin: true },
    { id: 'md', label: 'Mr Dafoe', fam: '"KY Mr Dafoe"', size: 62, slant: 0, fl: true, latin: true },
    { id: 'am', label: L({ he: 'כתב יד דק', fr: 'Écriture fine' }), fam: '"KY Amatic"', size: 66, slant: -0.18, fl: true, he: true, latin: true, w: 700 },
    { id: 'ka', label: L({ he: 'כתב יד מודגש', fr: 'Écriture épaisse' }), fam: '"KY Karantina"', size: 64, slant: -0.2, fl: false, he: true, latin: true, w: 700 },
    { id: 'ra', label: L({ he: 'כתב רש״י', fr: 'Écriture Rachi' }), fam: '"KY Rashi"', size: 50, slant: -0.12, fl: true, he: true },
    { id: 'dv', label: L({ he: 'דוד נטוי', fr: 'David penché' }), fam: '"KY David"', size: 50, slant: -0.25, fl: false, he: true, latin: true, w: 700 },
    { id: 'am2', label: L({ he: 'כתב יד עם קו', fr: 'Écriture avec trait' }), fam: '"KY Amatic"', size: 70, slant: -0.28, fl: true, he: true, latin: true, w: 400, line: true }
  ];
  var PENS = { blue: '#1b3a8f', black: '#16130f', navy: '#0f2a5c', green: '#0f5a3a' };

  var st = { mode: 'type', name: L({ he: 'נועה לוי', fr: 'Marie Dupont' }), style: 'am', pen: 'blue', w: 3, white: false };
  try { var o = JSON.parse(localStorage.getItem(STATE) || 'null'); if (o) for (var k in o) st[k] = o[k]; } catch (e) {}
  function saveSt() { try { localStorage.setItem(STATE, JSON.stringify(st)); } catch (e) {} }
  function msg(t) { var m = $('ky-msg'); if (m) m.textContent = t; }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, mode: st.mode }); }
  function style() { return STYLES.filter(function (s) { return s.id === st.style; })[0] || STYLES[5]; }

  // ---------- ציור טקסט בסגנון חתימה ----------
  function drawName(g, W, H, s, name, color, scale) {
    scale = scale || 1;
    g.save();
    var size = s.size * scale;
    g.font = (s.w || 400) + ' ' + size + 'px ' + s.fam + ', cursive';
    var tw = g.measureText(name).width;
    var max = W * 0.86;
    if (tw > max) { size = size * max / tw; g.font = (s.w || 400) + ' ' + size + 'px ' + s.fam + ', cursive'; tw = g.measureText(name).width; }
    var rtl = HE.test(name);
    g.direction = rtl ? 'rtl' : 'ltr';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = color; g.strokeStyle = color;
    var cx = W / 2, by = H * 0.62;
    g.translate(cx, by); g.transform(1, 0, s.slant, 1, 0, 0);
    g.fillText(name, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (s.fl || s.line) {
      g.lineCap = 'round'; g.lineWidth = Math.max(1.4, size / 26);
      var x0 = cx - tw / 2 - size * 0.1, x1 = cx + tw / 2 + size * 0.25, y = by + size * 0.18;
      g.beginPath();
      if (s.line) { g.moveTo(x0, y); g.lineTo(x1, y - size * 0.06); }
      else if (rtl) { g.moveTo(x1, y - size * 0.05); g.bezierCurveTo(cx + tw * 0.1, y + size * 0.22, cx - tw * 0.3, y - size * 0.08, x0 - size * 0.1, y + size * 0.04); }
      else { g.moveTo(x0, y - size * 0.05); g.bezierCurveTo(cx - tw * 0.1, y + size * 0.22, cx + tw * 0.3, y - size * 0.08, x1 + size * 0.1, y + size * 0.04); }
      g.stroke();
    }
    g.restore();
  }

  // ---------- לוח ציור ----------
  var pad, pg, strokes = [], cur = null, dpr = 1;
  function padSize() {
    var r = pad.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 3);
    pad.width = Math.max(300, Math.round(r.width * dpr)); pad.height = Math.max(150, Math.round(r.height * dpr));
    redraw();
  }
  function seg(g, s, scale) {
    var p = s.pts; if (!p.length) return;
    g.strokeStyle = g.fillStyle = PENS[s.c] || PENS.blue; g.lineCap = g.lineJoin = 'round';
    if (p.length === 1) { g.beginPath(); g.arc(p[0].x * scale, p[0].y * scale, s.w * scale / 2, 0, 7); g.fill(); return; }
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], b = p[i], d = Math.hypot(b.x - a.x, b.y - a.y), dt = Math.max(1, b.t - a.t), v = d / dt;
      var w = s.w * Math.max(0.45, Math.min(1.35, 1.3 - v * 0.35));
      b.lw = a.lw ? a.lw * 0.6 + w * 0.4 : w;
      g.lineWidth = b.lw * scale;
      var m0 = i > 1 ? { x: (p[i - 2].x + a.x) / 2, y: (p[i - 2].y + a.y) / 2 } : a, m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      g.beginPath(); g.moveTo(m0.x * scale, m0.y * scale); g.quadraticCurveTo(a.x * scale, a.y * scale, m1.x * scale, m1.y * scale); g.stroke();
    }
  }
  function redraw() {
    if (!pg) return;
    pg.clearRect(0, 0, pad.width, pad.height);
    strokes.forEach(function (s) { seg(pg, s, dpr); }); if (cur) seg(pg, cur, dpr);
    var hint = $('ky-hint'); if (hint) hint.hidden = strokes.length > 0 || !!cur;
  }
  function bindPad() {
    pad = $('ky-pad'); if (!pad) return; pg = pad.getContext('2d');
    function pt(e) { var r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp || Date.now() }; }
    pad.addEventListener('pointerdown', function (e) { cur = { c: st.pen, w: st.w, pts: [pt(e)] }; try { pad.setPointerCapture(e.pointerId); } catch (x) {} redraw(); e.preventDefault(); });
    pad.addEventListener('pointermove', function (e) {
      if (!cur) return;
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (!evs || !evs.length) evs = [e];
      evs.forEach(function (ev) { cur.pts.push(pt(ev)); });
      redraw(); e.preventDefault();
    });
    function up() { if (!cur) return; strokes.push(cur); cur = null; redraw(); out(); }
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('pointerleave', function (e) { if (e.buttons === 0) up(); });
    window.addEventListener('resize', padSize);
  }

  // ---------- תוצאה ----------
  function render(scale) {   // מחזיר canvas חתוך בגודל אמיתי
    scale = scale || 3;
    var W, H, cv = document.createElement('canvas'), g;
    if (st.mode === 'photo') {
      return photo ? trim(photo) : null;
    } else if (st.mode === 'draw') {
      if (!strokes.length) return null;
      var r = pad.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); g = cv.getContext('2d');
      strokes.forEach(function (s) { seg(g, s, scale); });
    } else {
      var name = (st.name || '').trim(); if (!name) return null;
      W = 600; H = 220; cv.width = W * scale; cv.height = H * scale; g = cv.getContext('2d');
      drawName(g, cv.width, cv.height, style(), name, PENS[st.pen], scale);
    }
    return trim(cv);
  }
  function trim(cv) {
    var g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data, x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
    for (var y = 0; y < cv.height; y += 1) for (var x = 0; x < cv.width; x += 1) if (d[(y * cv.width + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    var m = 12, w = x1 - x0 + 1 + 2 * m, h = y1 - y0 + 1 + 2 * m, o = document.createElement('canvas'); o.width = w; o.height = h;
    var og = o.getContext('2d');
    if (st.white) { og.fillStyle = '#ffffff'; og.fillRect(0, 0, w, h); }
    og.drawImage(cv, x0 - m, y0 - m, w, h, 0, 0, w, h);
    return o;
  }
  var lastOut = null;

  // ---------- חתימה מצילום: מסירים את הנייר ומשאירים את הדיו ----------
  var photo = null, photoImg = null;
  function fromPhoto() {
    if (!photoImg) return;
    var k = Math.min(1, 1400 / Math.max(photoImg.width, photoImg.height));
    var W = Math.max(1, Math.round(photoImg.width * k)), H = Math.max(1, Math.round(photoImg.height * k));
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(photoImg, 0, 0, W, H);
    var img = g.getImageData(0, 0, W, H), d = img.data, n = W * H, lum = new Float32Array(n), sum = new Float64Array((W + 1) * (H + 1)), x, y, i;
    for (y = 0; y < H; y++) {
      var row = 0;
      for (x = 0; x < W; x++) {
        i = y * W + x; lum[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
        row += lum[i]; sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + row;
      }
    }
    // בהירות הנייר נמדדת בסביבה של כל נקודה, כך שצל על הדף לא הופך לדיו
    var R = Math.max(12, Math.round(Math.max(W, H) / 16)), T = +($('ky-ink') || {}).value || 28, mask = new Uint8Array(n);
    for (y = 0; y < H; y++) {
      var y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1);
      for (x = 0; x < W; x++) {
        var x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1);
        var bg = (sum[y1 * (W + 1) + x1] - sum[y0 * (W + 1) + x1] - sum[y1 * (W + 1) + x0] + sum[y0 * (W + 1) + x0]) / ((y1 - y0) * (x1 - x0));
        i = y * W + x; var diff = bg - lum[i];
        if (diff > T) mask[i] = Math.min(255, 120 + Math.round((diff - T) * 6));
      }
    }
    // כתמים זעירים (גרגרי נייר) נמחקים
    var seen = new Uint8Array(n), stack = [], min = Math.max(8, Math.round(n / 40000));
    for (i = 0; i < n; i++) {
      if (!mask[i] || seen[i]) continue;
      var part = [i]; stack.push(i); seen[i] = 1;
      while (stack.length) {
        var p = stack.pop(), px = p % W, py = (p - px) / W;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = px + dx, ny = py + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          var q = ny * W + nx; if (mask[q] && !seen[q]) { seen[q] = 1; stack.push(q); part.push(q); }
        }
      }
      if (part.length < min) part.forEach(function (q) { mask[q] = 0; });
    }
    var hex = PENS[st.pen], cr = parseInt(hex.slice(1, 3), 16), cg = parseInt(hex.slice(3, 5), 16), cb = parseInt(hex.slice(5, 7), 16);
    for (i = 0; i < n; i++) { d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb; d[i * 4 + 3] = mask[i]; }
    g.putImageData(img, 0, 0);
    photo = cv;
  }
  function loadPhoto(file) {
    if (!file) return;
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () { photoImg = im; fromPhoto(); URL.revokeObjectURL(url); out(); msg(photo && trim(photo) ? L({ he: '✓ החתימה נחתכה מהצילום. אפשר להוריד אותה או לחתום איתה על PDF.', fr: '✓ La signature a été découpée dans la photo. Vous pouvez la télécharger ou signer un PDF avec.' }) : L({ he: 'לא מצאתי דיו בצילום. נסו להזיז את מחוון הרגישות, או לצלם באור טוב.', fr: 'Je n’ai pas trouvé d’encre sur la photo. Déplacez le curseur de sensibilité ou reprenez la photo avec un bon éclairage.' })); used('photo'); };
    im.onerror = function () { URL.revokeObjectURL(url); msg(L({ he: 'לא הצלחתי לפתוח את התמונה. נסו צילום JPG או PNG.', fr: 'Impossible d’ouvrir l’image. Essayez une photo JPG ou PNG.' })); };
    im.src = url;
  }
  function out() {
    var box = $('ky-out'); if (!box) return;
    var c = render(2);
    lastOut = c;
    box.innerHTML = '';
    if (!c) { box.innerHTML = '<p class="ky-empty">' + (st.mode === 'photo' ? L({ he: 'מצלמים את החתימה למעלה', fr: 'Photographiez la signature ci-dessus' }) : st.mode === 'draw' ? L({ he: 'חותמים בתוך המסגרת למעלה', fr: 'Signez dans le cadre ci-dessus' }) : L({ he: 'כותבים שם למעלה', fr: 'Écrivez un nom ci-dessus' })) + L({ he: ' – והחתימה תופיע כאן.</p>', fr: ' : la signature apparaîtra ici.</p>' }); return; }
    var im = new Image(); im.alt = L({ he: 'החתימה שלכם', fr: 'Votre signature' }); im.src = c.toDataURL('image/png'); box.appendChild(im);
    box.classList.toggle('ky-white', !!st.white);
  }

  // ---------- סגנונות להקלדה ----------
  function stylesGrid() {
    var grid = $('ky-styles'); if (!grid) return;
    var name = (st.name || '').trim() || L({ he: 'החתימה שלי', fr: 'Ma signature' }), he = HE.test(name);
    grid.innerHTML = '';
    STYLES.filter(function (s) { return he ? s.he : s.latin; }).forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ky-st'; b.setAttribute('aria-pressed', String(s.id === st.style));
      b.setAttribute('aria-label', L({ he: 'סגנון ', fr: 'Style ' }) + s.label);
      var cv = document.createElement('canvas'); cv.width = 520; cv.height = 180; drawName(cv.getContext('2d'), 520, 180, s, name, PENS[st.pen], 1.6);
      var l = document.createElement('span'); l.textContent = s.label;
      b.appendChild(cv); b.appendChild(l);
      b.addEventListener('click', function () { st.style = s.id; saveSt(); stylesGrid(); out(); used('style'); });
      grid.appendChild(b);
    });
    if (!STYLES.some(function (s) { return s.id === st.style && (he ? s.he : s.latin); })) { st.style = he ? 'am' : 'gv'; stylesGrid(); }
  }

  // ---------- חתימות שמורות ----------
  function sigs() { try { return JSON.parse(localStorage.getItem(SIGS) || '[]'); } catch (e) { return []; } }
  function keep(c) {
    var url = c.toDataURL('image/png'), l = sigs().filter(function (s) { return s.url !== url; });
    l.unshift({ url: url, ratio: c.height / c.width });
    try { localStorage.setItem(SIGS, JSON.stringify(l.slice(0, 3))); return true; } catch (e) { return false; }
  }
  function savedList() {
    var box = $('ky-saved'); if (!box) return;
    var l = sigs(); box.innerHTML = '';
    $('ky-saved-wrap').hidden = !l.length;
    l.forEach(function (s, i) {
      var d = document.createElement('div'); d.className = 'ky-sv';
      var im = new Image(); im.src = s.url; im.alt = L({ he: 'חתימה שמורה ', fr: 'Signature enregistrée ' }) + (i + 1);
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', L({ he: 'למחוק את החתימה השמורה', fr: 'Supprimer la signature enregistrée' }));
      x.addEventListener('click', function () { var a = sigs(); a.splice(i, 1); try { localStorage.setItem(SIGS, JSON.stringify(a)); } catch (e) {} savedList(); });
      d.appendChild(im); d.appendChild(x); box.appendChild(d);
    });
  }

  function mode(m) {
    st.mode = m; saveSt();
    if ($('ky-photo')) { $('ky-photo').hidden = m !== 'photo'; $('ky-tab-photo').setAttribute('aria-pressed', String(m === 'photo')); }
    $('ky-draw').hidden = m !== 'draw'; $('ky-type').hidden = m !== 'type';
    $('ky-tab-draw').setAttribute('aria-pressed', String(m === 'draw')); $('ky-tab-type').setAttribute('aria-pressed', String(m === 'type'));
    if (m === 'draw') padSize(); else if (m === 'type') stylesGrid();
    out();
  }

  function init() {
    if (!$('ky-out')) return;
    var root = document.querySelector('[data-ky-start]');
    if (root && root.dataset.kyMode && !localStorage.getItem(STATE)) st.mode = root.dataset.kyMode;
    bindPad();
    $('ky-name').value = st.name || '';
    $('ky-w').value = st.w; $('ky-white').checked = !!st.white;
    [].forEach.call(document.querySelectorAll('[data-pen]'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.pen === st.pen));
      b.addEventListener('click', function () {
        st.pen = b.dataset.pen; saveSt();
        [].forEach.call(document.querySelectorAll('[data-pen]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        strokes.forEach(function (s) { s.c = st.pen; }); redraw(); if (st.mode === 'photo') fromPhoto(); if (st.mode === 'type') stylesGrid(); out();
      });
    });
    $('ky-tab-draw').addEventListener('click', function () { mode('draw'); });
    $('ky-tab-type').addEventListener('click', function () { mode('type'); });
    if ($('ky-photo')) {
      $('ky-tab-photo').addEventListener('click', function () { mode('photo'); });
      $('ky-file').addEventListener('change', function () { loadPhoto(this.files[0]); this.value = ''; });
      $('ky-ink').addEventListener('input', function () { fromPhoto(); out(); });
    }
    $('ky-name').addEventListener('input', function () { st.name = this.value; saveSt(); stylesGrid(); out(); });
    $('ky-w').addEventListener('input', function () { st.w = +this.value || 3; saveSt(); strokes.forEach(function (s) { s.w = st.w; }); redraw(); out(); });
    $('ky-white').addEventListener('change', function () { st.white = this.checked; saveSt(); out(); });
    $('ky-undo').addEventListener('click', function () { strokes.pop(); redraw(); out(); });
    $('ky-clear').addEventListener('click', function () { strokes = []; redraw(); out(); });
    function need() { var c = render(3); if (!c) msg(st.mode === 'photo' ? L({ he: 'קודם מצלמים או בוחרים תמונה של החתימה.', fr: 'Prenez ou choisissez d’abord une photo de la signature.' }) : st.mode === 'draw' ? L({ he: 'קודם חותמים בתוך המסגרת.', fr: 'Signez d\'abord dans le cadre.' }) : L({ he: 'קודם כותבים שם.', fr: 'Écrivez d\'abord un nom.' })); return c; }
    $('ky-png').addEventListener('click', function () {
      var c = need(); if (!c) return;
      var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = st.white ? 'chatima.png' : 'chatima-shkufa.png';
      document.body.appendChild(a); a.click(); a.remove(); used('download');
      msg(L({ he: '✓ החתימה ירדה כקובץ PNG', fr: '✓ La signature a été téléchargée en PNG' }) + (st.white ? L({ he: ' עם רקע לבן.', fr: ' sur fond blanc.' }) : L({ he: ' עם רקע שקוף – אפשר לשים אותה על כל מסמך.', fr: ' sur fond transparent : vous pouvez la placer sur n\'importe quel document.' })));
    });
    $('ky-copy').addEventListener('click', function () {
      var c = need(); if (!c) return;
      if (!(navigator.clipboard && window.ClipboardItem)) { msg(L({ he: 'הדפדפן הזה לא מעתיק תמונות. מורידים כ-PNG.', fr: 'Ce navigateur ne copie pas les images. Téléchargez en PNG.' })); return; }
      c.toBlob(function (b) {
        navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { msg(L({ he: '✓ החתימה הועתקה כתמונה. מדביקים (Ctrl+V) בוורד, במייל או במסמך.', fr: '✓ Signature copiée comme image. Collez-la (Ctrl+V) dans Word, un e-mail ou un document.' })); used('copy'); },
          function () { msg(L({ he: 'ההעתקה לא עבדה. מורידים כ-PNG.', fr: 'La copie a échoué. Téléchargez en PNG.' })); });
      }, 'image/png');
    });
    $('ky-save').addEventListener('click', function () {
      var c = need(); if (!c) return;
      msg(keep(c) ? L({ he: '✓ נשמרה בדפדפן. עכשיו היא מחכה לכם בכלי "חתימה על PDF" ובחתימת המייל.', fr: '✓ Enregistrée dans le navigateur. Elle vous attend dans l\'outil « Signer un PDF » et dans la signature d\'e-mail.' }) : L({ he: 'לא הצלחתי לשמור בדפדפן הזה (אולי מצב גלישה פרטית).', fr: 'Impossible d\'enregistrer dans ce navigateur (peut-être en navigation privée).' }));
      savedList(); used('save');
    });
    $('ky-pdf').addEventListener('click', function () { var c = render(3); if (c) keep(c); used('to_pdf'); location.href = '/kelim/machshev/chatima/'; });
    $('ky-mail').addEventListener('click', function () {
      var c = need(); if (!c) return;
      keep(c);
      try { var m = JSON.parse(localStorage.getItem(MAIL) || 'null'); if (m) { m.hand = true; localStorage.setItem(MAIL, JSON.stringify(m)); } } catch (e) {}
      used('to_mail'); location.href = '/kelim/tochen/chatimat-mail/';
    });
    savedList();
    var go = function () { mode(st.mode === 'draw' ? 'draw' : 'type'); };
    if (document.fonts && document.fonts.load) {
      Promise.all(STYLES.map(function (s) { return document.fonts.load((s.w || 400) + ' 40px ' + s.fam, HE.test(s.label) ? L({ he: 'אב', fr: 'Ab' }) : 'Ab').catch(function () {}); })).then(go, go);
      setTimeout(function () { if (st.mode === 'type') stylesGrid(); out(); }, 1500);
    } else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
