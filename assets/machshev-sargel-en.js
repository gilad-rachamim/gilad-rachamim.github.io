// סרגל אונליין (/kelim/machshev/sargel/) – סרגל בגודל אמיתי על המסך, בס"מ ובאינץ'.
// כיול: מניחים כרטיס אשראי (ISO/IEC 7810 ID-1: 85.60 × 53.98 מ"מ) על המסך ומשנים את המסגרת עד שהיא בגודל הכרטיס.
// הכיול נשמר רק במכשיר (localStorage), לכל מסך בנפרד (רוחב×גובה@צפיפות). שום דבר לא נשלח.
// מדידה: window.toolUsed – calibrate / fullscreen / print / measure, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sr-cv')) return;
  var KEY = 'kelim-machshev-sargel', CARD_W = 85.6, CARD_H = 53.98;
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  var GUESS = coarse ? 160 / 25.4 : 96 / 25.4;   // הערכה לפני כיול (פיקסלים של CSS למילימטר)
  var done = {}, unit = 'cm', markMm = CARD_W, calPx = null, fs = null;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_sargel', { action: x }); }
  function sig() { return screen.width + 'x' + screen.height + '@' + (window.devicePixelRatio || 1); }
  function store() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saved() { var v = store()[sig()]; return v && v > 1 && v < 30 ? v : null; }
  function pxmm() { return calPx || saved() || GUESS; }
  function fmt(n, d) { return n.toFixed(d).replace(/\.0+$/, ''); }
  function lenText(mm) {
    var cm = mm / 10, inch = mm / 25.4;
    return unit === 'cm' ? fmt(cm, 2) + L10N({ he: ' cm (', fr: ' cm (' }) + fmt(mm, 1) + L10N({ he: ' mm) · ', fr: ' mm) · ' }) + fmt(inch, 2) + L10N({ he: ' in', fr: ' po' })
                         : fmt(inch, 2) + L10N({ he: ' in · ', fr: ' po · ' }) + fmt(cm, 2) + L10N({ he: ' cm', fr: ' cm' });
  }
  function status() {
    var s = $('sr-status');
    if (saved()) { s.textContent = L10N({ he: '✅ The ruler is calibrated for this screen – measurements are true size.', fr: '✅ La règle est calibrée pour cet écran : les mesures sont à taille réelle.' }); s.className = 'sr-status ok'; }
    else { s.textContent = L10N({ he: '⚠️ Not calibrated yet: measurements are approximate only. Calibration takes 10 seconds with a credit card.', fr: '⚠️ Pas encore calibrée : les mesures sont approximatives. Le calibrage prend 10 secondes avec une carte bancaire.' }); s.className = 'sr-status warn'; }
  }

  // ---------- ציור סרגל על קנבס ----------
  // vertical=true: 0 למעלה, המידות יורדות; אחרת 0 בשמאל.
  function draw(cv, w, h, vertical, mark) {
    var dpr = window.devicePixelRatio || 1, k = pxmm();
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#f7ecd0'; c.fillRect(0, 0, w, h);
    var len = vertical ? h : w, depth = vertical ? w : h;
    if (mark != null) {
      c.fillStyle = 'rgba(216,178,90,.35)';
      if (vertical) c.fillRect(0, 0, w, mark * k); else c.fillRect(0, 0, mark * k, h);
    }
    c.strokeStyle = '#2a2116'; c.fillStyle = '#2a2116'; c.lineWidth = 1;
    c.font = '600 ' + (coarse ? 13 : 12) + 'px system-ui, sans-serif';
    c.textBaseline = 'middle'; c.textAlign = 'center';
    var step, n, i, p, t;
    if (unit === 'cm') {
      n = Math.floor(len / k);
      for (i = 0; i <= n; i++) {
        p = i * k; t = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.28 : 0.17;
        line(c, vertical, p, depth * t);
        if (i % 10 === 0 && i > 0) label(c, vertical, p, depth * 0.58, String(i / 10));
      }
    } else {
      step = 25.4 / 16 * k; n = Math.floor(len / step);
      for (i = 0; i <= n; i++) {
        p = i * step; t = i % 16 === 0 ? 0.42 : i % 8 === 0 ? 0.32 : i % 4 === 0 ? 0.24 : i % 2 === 0 ? 0.17 : 0.11;
        line(c, vertical, p, depth * t);
        if (i % 16 === 0 && i > 0) label(c, vertical, p, depth * 0.58, String(i / 16));
      }
    }
    c.save(); c.globalAlpha = .7; label(c, vertical, unit === 'cm' ? 0.45 * k * 10 : 0.5 * 25.4 * k, depth * 0.8, unit === 'cm' ? L10N({ he: 'cm', fr: 'cm' }) : L10N({ he: 'in', fr: 'po' })); c.restore();
    if (mark != null) {
      c.strokeStyle = '#d0342c'; c.lineWidth = 2.5; c.beginPath();
      if (vertical) { c.moveTo(0, mark * k); c.lineTo(w, mark * k); } else { c.moveTo(mark * k, 0); c.lineTo(mark * k, h); }
      c.stroke();
    }
  }
  function line(c, v, p, l) {
    p = Math.round(p) + 0.5; c.beginPath();
    if (v) { c.moveTo(0, p); c.lineTo(l, p); } else { c.moveTo(p, 0); c.lineTo(p, l); }
    c.stroke();
  }
  function label(c, v, p, d, s) {
    if (v) { c.save(); c.translate(d, p); c.rotate(Math.PI / 2); c.fillText(s, 0, 0); c.restore(); } else c.fillText(s, p, d);
  }

  function render() {
    var wrap = $('sr-wrap'), w = wrap.clientWidth || 320;
    draw($('sr-cv'), w, coarse ? 96 : 88, false, markMm);
    $('sr-read').textContent = '📏 ' + lenText(markMm) + (Math.abs(markMm - CARD_W) < 0.05 ? L10N({ he: ' – exactly the length of a credit card', fr: ' – exactement la longueur d’une carte bancaire' }) : '');
    if (fs) renderFs();
  }
  function posToMm(cv, e, vertical) {
    var r = cv.getBoundingClientRect();
    var px = vertical ? e.clientY - r.top : e.clientX - r.left;
    return Math.max(0, px / pxmm());
  }
  function dragOn(cv, vertical, set) {
    var down = false;
    cv.addEventListener('pointerdown', function (e) { down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} set(posToMm(cv, e, vertical)); used('measure'); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (down) set(posToMm(cv, e, vertical)); });
    cv.addEventListener('pointerup', function () { down = false; });
    cv.addEventListener('pointercancel', function () { down = false; });
  }
  dragOn($('sr-cv'), false, function (mm) { markMm = Math.round(mm * 2) / 2; render(); });
  $('sr-cv').addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; e.preventDefault(); markMm = Math.max(0, markMm + d * (e.shiftKey ? 10 : 1)); render();
  });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="sr-u"]'), function (r) {
    r.addEventListener('change', function () { unit = r.value; render(); });
  });

  // ---------- כיול ----------
  function card() {
    var k = calPx || pxmm(), c = $('sr-card');
    c.style.width = (CARD_W * k) + 'px'; c.style.height = (CARD_H * k) + 'px';
    $('sr-range').value = k;
    $('sr-calnum').textContent = fmt(k * 25.4, 1);
  }
  $('sr-cal').addEventListener('click', function () {
    var box = $('sr-calbox'); box.hidden = !box.hidden;
    if (!box.hidden) { calPx = pxmm(); card(); box.scrollIntoView({ block: 'nearest' }); }
    else { calPx = null; render(); }
  });
  $('sr-range').addEventListener('input', function () { calPx = parseFloat(this.value); card(); render(); });
  function nudge(d) { calPx = Math.max(2, Math.min(15, (calPx || pxmm()) * (1 + d))); card(); render(); }
  $('sr-minus').addEventListener('click', function () { nudge(-0.004); });
  $('sr-plus').addEventListener('click', function () { nudge(0.004); });
  $('sr-save').addEventListener('click', function () {
    var s = store(); s[sig()] = Math.round(calPx * 10000) / 10000;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    calPx = null; $('sr-calbox').hidden = true; used('calibrate'); status(); render();
    $('sr-status').textContent = L10N({ he: '✅ Saved! The ruler is calibrated for this screen – measurements are true size.', fr: '✅ Enregistré ! La règle est calibrée pour cet écran : les mesures sont à taille réelle.' });
  });
  $('sr-reset').addEventListener('click', function () {
    var s = store(); delete s[sig()];
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    calPx = null; $('sr-calbox').hidden = true; status(); render();
  });

  // ---------- מסך מלא: הסרגל לאורך הצד הארוך, 0 בקצה המסך ----------
  function renderFs() {
    var w = window.innerWidth, h = window.innerHeight, vertical = h > w;
    fs.vertical = vertical;
    var cv = fs.cv, k = pxmm();
    if (vertical) { cv.style.left = '0'; cv.style.top = '0'; draw(cv, Math.min(110, w * 0.32), h, true, fs.mark); }
    else { cv.style.left = '0'; cv.style.top = '0'; draw(cv, w, Math.min(110, h * 0.32), false, fs.mark); }
    var lenMm = (vertical ? h : w) / k;
    fs.read.textContent = (fs.mark != null ? lenText(fs.mark) : L10N({ he: 'Touch the ruler to measure', fr: 'Touchez la règle pour mesurer' })) + L10N({ he: ' · screen length: ', fr: ' · longueur de l’écran : ' }) + fmt(lenMm / 10, 1) + L10N({ he: ' cm', fr: ' cm' });
  }
  function openFs() {
    var o = document.createElement('div'); o.className = 'sr-fs'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', L10N({ he: 'Full-screen ruler', fr: 'Règle en plein écran' }));
    var cv = document.createElement('canvas'); cv.className = 'sr-fs-cv'; cv.dir = 'ltr';
    var read = document.createElement('p'); read.className = 'sr-fs-read'; read.setAttribute('aria-live', 'polite');
    var x = document.createElement('button'); x.type = 'button'; x.className = 'btn btn-gold sr-fs-x'; x.textContent = L10N({ he: '✕ Close', fr: '✕ Fermer' });
    o.appendChild(cv); o.appendChild(read); o.appendChild(x); document.body.appendChild(o);
    fs = { el: o, cv: cv, read: read, mark: null, vertical: false };
    dragOn(cv, false, function () {});
    cv.addEventListener('pointerdown', function (e) { fs.mark = Math.round(posToMm(cv, e, fs.vertical) * 2) / 2; renderFs(); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pressure) { fs.mark = Math.round(posToMm(cv, e, fs.vertical) * 2) / 2; renderFs(); } });
    x.addEventListener('click', closeFs);
    if (o.requestFullscreen) { o.requestFullscreen().catch(function () {}); }
    renderFs(); used('fullscreen'); x.focus();
  }
  function closeFs() {
    if (!fs) return;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    fs.el.remove(); fs = null; $('sr-full').focus();
  }
  $('sr-full').addEventListener('click', openFs);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fs) closeFs(); });
  document.addEventListener('fullscreenchange', function () { if (fs && !document.fullscreenElement) closeFs(); });

  // ---------- הדפסה: סרגל 20 ס"מ ביחידות מ"מ אמיתיות (מדפסת לא צריכה כיול) ----------
  $('sr-print').addEventListener('click', function () {
    var L = 200, s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (L + 10) + 'mm" height="32mm" viewBox="-5 0 ' + (L + 10) + ' 32" font-family="Arial" font-size="3.2">';
    s += '<rect x="0" y="0" width="' + L + '" height="30" fill="none" stroke="#000" stroke-width=".25"/>';
    for (var i = 0; i <= L; i++) {
      var t = i % 10 === 0 ? 9 : i % 5 === 0 ? 6 : 3.5;
      s += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="' + t + '" stroke="#000" stroke-width=".18"/>';
      if (i % 10 === 0) s += '<text x="' + i + '" y="13" text-anchor="middle">' + (i / 10) + '</text>';
    }
    var I = L / 25.4;
    for (i = 0; i <= Math.floor(I * 8); i++) {
      var x = i * 25.4 / 8, tt = i % 8 === 0 ? 8 : i % 4 === 0 ? 6 : i % 2 === 0 ? 4 : 2.5;
      s += '<line x1="' + x.toFixed(3) + '" y1="30" x2="' + x.toFixed(3) + '" y2="' + (30 - tt) + '" stroke="#000" stroke-width=".18"/>';
      if (i % 8 === 0 && i) s += '<text x="' + x.toFixed(3) + '" y="19.5" text-anchor="middle">' + (i / 8) + '"</text>';
    }
    s += '<text x="1" y="25" font-size="2.6">cm</text><text x="' + (L - 1) + '" y="25" font-size="2.4" text-anchor="end">hakelim.com · 100%</text></svg>';
    $('sr-printarea').innerHTML = s;
    used('print');
    window.print();
  });

  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(render, 80); });
  status(); render();
  window.__sargel = { pxmm: pxmm, sig: sig };
})();
