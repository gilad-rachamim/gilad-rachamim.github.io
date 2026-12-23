/* חותמת דיגיטלית: יוצרים חותמת עגולה או מלבנית, מורידים PNG שקוף. הכול בדפדפן. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('ct-cv'); if (!cv) return;
  var ctx = cv.getContext('2d');
  var F = { shape: $('ct-shape'), color: $('ct-color'), ring: $('ct-ring'), l1: $('ct-l1'), l2: $('ct-l2'), l3: $('ct-l3'), l4: $('ct-l4'), star: $('ct-star') };
  var KEY = 'hakelim_chotemet_v1', COL = { blue: '#1b3a8f', red: '#b3261e', black: '#111111' };
  var FONT = '"Heebo","Assistant","Arial Hebrew",Arial,sans-serif';
  var used = {};
  function track(how) { if (used[how] || !window.toolUsed) return; used[how] = 1; try { window.toolUsed('tochen_chotemet', { how: how }); } catch (e) {} }
  function heb(s) { return /[\u0590-\u05FF]/.test(s); }

  function arcText(s, cx, cy, r, font, top, rtl) {
    var chars = Array.from(s); if (!chars.length) return;
    ctx.font = font;
    var w = chars.map(function (c) { return ctx.measureText(c).width; });
    var tot = w.reduce(function (a, b) { return a + b; }, 0) / r;
    var maxA = Math.PI * 1.25;
    if (tot > maxA) { return false; }
    var dir, a;
    if (top) { dir = rtl ? -1 : 1; a = -Math.PI / 2 + (rtl ? tot / 2 : -tot / 2); }
    else { dir = rtl ? 1 : -1; a = Math.PI / 2 + (rtl ? -tot / 2 : tot / 2); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    chars.forEach(function (c, i) {
      var step = w[i] / r, mid = a + dir * step / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(mid), cy + r * Math.sin(mid));
      ctx.rotate(top ? mid + Math.PI / 2 : mid - Math.PI / 2);
      ctx.fillText(c, 0, 0); ctx.restore();
      a += dir * step;
    });
    return true;
  }
  function fit(s, maxW, size, weight) {
    var f = size;
    for (; f > 12; f -= 2) { ctx.font = weight + ' ' + f + 'px ' + FONT; if (ctx.measureText(s).width <= maxW) break; }
    return f;
  }
  function fitArc(s, cx, cy, r, top, size) {
    var rtl = heb(s);
    for (var f = size; f >= 16; f -= 2) {
      var font = '700 ' + f + 'px ' + FONT;
      ctx.font = font;
      var tot = Array.from(s).reduce(function (a, c) { return a + ctx.measureText(c).width; }, 0) / r;
      if (tot <= Math.PI * 1.25) { arcText(s, cx, cy, r, font, top, rtl); return; }
    }
    arcText(s, cx, cy, r, '700 16px ' + FONT, top, rtl);
  }
  function lines(arr, cx, cy, maxW, y0) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var sizes = [58, 34, 30], ws = [800, 600, 600];
    var items = arr.map(function (s, i) { return s ? { s: s, i: i } : null; }).filter(Boolean);
    if (!items.length) return;
    var fs = items.map(function (o) { return fit(o.s, maxW, sizes[o.i], ws[o.i]); });
    var gap = 10, total = fs.reduce(function (a, b) { return a + b; }, 0) + gap * (fs.length - 1);
    var y = cy + y0 - total / 2;
    items.forEach(function (o, k) { ctx.font = ws[o.i] + ' ' + fs[k] + 'px ' + FONT; ctx.fillText(o.s, cx, y + fs[k] / 2); y += fs[k] + gap; });
  }
  function draw() {
    var col = COL[F.color.value] || COL.blue, W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineJoin = 'round';
    var l1 = F.l1.value.trim(), l2 = F.l2.value.trim(), l3 = F.l3.value.trim(), l4 = F.l4.value.trim();
    var dbl = F.ring.value === 'double';
    if (F.shape.value === 'round') {
      var cx = W / 2, cy = H / 2, R = 280;
      ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      if (dbl) { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R - 20, 0, 7); ctx.stroke(); }
      var inner = dbl ? R - 30 : R - 14, innerR = 175;
      ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, 7); ctx.stroke();
      var band = inner - innerR;
      var fsz = Math.min(46, band - 22);
      var rTop = innerR + 12, rBot = inner - 12;
      if (l1) fitArc(l1, cx, cy, rTop, true, fsz);
      if (l4) fitArc(l4, cx, cy, rBot, false, fsz);
      if (F.star.checked) { ctx.font = '700 ' + (fsz - 6) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; var mr = (inner + innerR) / 2; ctx.fillText('★', cx - mr, cy); ctx.fillText('★', cx + mr, cy); }
      lines([l2, '', l3], cx, cy, innerR * 1.6, 0);
    } else {
      var x = 12, y = 12, w = W - 24, h = H - 24;
      ctx.lineWidth = 12; rr(x, y, w, h, 24); ctx.stroke();
      if (dbl) { ctx.lineWidth = 4; rr(x + 20, y + 20, w - 40, h - 40, 14); ctx.stroke(); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var sz = [44, 66, 40, 34], pad = dbl ? 60 : 44, maxW = w - pad * 2;
      var idx = [l1, l2, l3, l4].map(function (s, i) { return s ? i : -1; }).filter(function (i) { return i >= 0; });
      var raw = [l1, l2, l3, l4], fs = idx.map(function (i) { return fit(raw[i], maxW, sz[i], i === 1 ? 800 : 600); });
      var gap = 10, tot = fs.reduce(function (a, b) { return a + b; }, 0) + gap * (fs.length - 1), yy = H / 2 - tot / 2;
      idx.forEach(function (i, k) { ctx.font = (i === 1 ? 800 : 600) + ' ' + fs[k] + 'px ' + FONT; ctx.fillText(raw[i], W / 2, yy + fs[k] / 2); yy += fs[k] + gap; });
    }
    save();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function save() { try { var o = {}; Object.keys(F).forEach(function (k) { o[k] = F[k].type === 'checkbox' ? F[k].checked : F[k].value; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) Object.keys(F).forEach(function (k) { if (k in o) { if (F[k].type === 'checkbox') F[k].checked = !!o[k]; else F[k].value = o[k]; } }); } catch (e) {} }
  function fileName() { var n = (F.l2.value || F.l1.value || 'chotemet').replace(/[^\w\u00C0-\u024F\u0590-\u05FF]+/g, '-').slice(0, 30); return 'tampon-' + n + '.png'; }
  load();
  Object.keys(F).forEach(function (k) { F[k].addEventListener('input', draw); F[k].addEventListener('change', draw); });
  function sizeFor() { var round = F.shape.value === 'round'; cv.width = 600; cv.height = round ? 600 : 340; }
  F.shape.addEventListener('change', function () { sizeFor(); draw(); });
  $('ct-dl').addEventListener('click', function (e) {
    e.preventDefault(); draw();
    cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); track('png'); }, 'image/png');
  });
  $('ct-print').addEventListener('click', function () { track('print'); window.print(); });
  sizeFor();
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fonts.then(draw); draw();
})();
