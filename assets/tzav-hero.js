/* צו השעה: אנימציית פתיחה (קריקטורה) + ציור לוגו ותמונות מאותו קוד */
(function () {
  var F = 'Assistant, Arial, sans-serif';
  var LEN = 14;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function back(p) { var s = 1.9; p -= 1; return p * p * ((s + 1) * p + s) + 1; }
  function rnd(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function text(x, s, cx, cy, size, color, maxW, stroke) {
    x.font = '800 ' + size + 'px ' + F;
    var w = x.measureText(s).width;
    if (w > maxW) { size = size * maxW / w; x.font = '800 ' + size + 'px ' + F; }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
    x.lineJoin = 'round';
    if (stroke !== false) { x.lineWidth = size * 0.16; x.strokeStyle = '#3a0000'; x.strokeText(s, cx, cy); }
    x.fillStyle = color; x.fillText(s, cx, cy);
  }

  function bg(x, W, H, t) {
    var g = x.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, H * 0.8);
    g.addColorStop(0, '#e3120b'); g.addColorStop(1, '#5a0000');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H * 0.45); x.rotate(t * 0.06);
    x.fillStyle = 'rgba(255,225,77,.07)';
    for (var i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(0, 0); x.lineTo(H, -H * 0.07); x.lineTo(H, H * 0.07); x.fill(); }
    x.restore();
  }

  /* לומד אחד: ראש, כתפיים וספר פתוח זוהר */
  function learner(x, cx, cy, s, sway) {
    x.save(); x.translate(cx, cy); x.rotate(sway);
    x.fillStyle = '#160305';
    x.beginPath(); x.ellipse(0, s * 0.55, s * 0.75, s * 0.75, 0, Math.PI, 0); x.fill();
    x.beginPath(); x.arc(0, -s * 0.38, s * 0.36, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, -s * 0.66, s * 0.22, s * 0.09, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#fff6cf'; x.shadowColor = '#ffe14d'; x.shadowBlur = s * 0.6;
    x.beginPath(); x.moveTo(0, s * 0.24); x.lineTo(-s * 0.58, s * 0.08); x.lineTo(-s * 0.58, s * 0.46); x.lineTo(0, s * 0.62);
    x.lineTo(s * 0.58, s * 0.46); x.lineTo(s * 0.58, s * 0.08); x.closePath(); x.fill();
    x.restore();
  }

  function crowd(x, W, H, t, p) {
    var rows = 6, n = 0;
    for (var r = 0; r < rows; r++) {
      var s = W * (0.036 + r * 0.008), y = H * 0.66 + r * H * 0.058, step = s * 1.7;
      for (var cx = (r % 2) * step / 2; cx < W + s; cx += step) {
        n++;
        var a = seg(p, rnd(n) * 0.75 + r * 0.02, rnd(n) * 0.75 + r * 0.02 + 0.12);
        if (!a) continue;
        learner(x, cx, y + (1 - back(a)) * s * 3, s, Math.sin(t * 3 + n) * 0.07);
      }
    }
  }

  /* אותיות עולות מהלומדים אל הכיסא */
  function letters(x, W, H, t, power) {
    var abc = 'אבגדהוזחטיכלמנסעפצקרשת';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < Math.round(70 * power); i++) {
      var q = (t * (0.35 + rnd(i) * 0.35) + rnd(i + 9)) % 1;
      var x0 = rnd(i + 3) * W, x1 = W / 2 + (rnd(i + 5) - 0.5) * W * 0.4;
      x.globalAlpha = Math.sin(q * Math.PI);
      x.font = '800 ' + (W * (0.03 + rnd(i + 7) * 0.035)) + 'px ' + F;
      x.fillStyle = i % 3 ? '#ffe14d' : '#fff';
      x.fillText(abc[i % abc.length], x0 + (x1 - x0) * q, H * 0.75 - q * H * 0.33);
    }
    x.globalAlpha = 1;
  }

  /* הכיסא של הממשלה: רועד, נסדק, נופל ונשבר */
  function chair(x, W, H, t, shake, crack, fall) {
    var u = W * 0.0022, cx = W / 2 + Math.sin(t * 38) * shake * W * 0.014, base = H * 0.55;
    function part(px, py, w, h, dx, dy, rot) {
      x.save();
      x.translate(cx + (px + dx * fall) * u, base + (py + dy * fall * fall) * u);
      x.rotate(rot * fall);
      x.fillStyle = '#24262e'; x.strokeStyle = '#cfd3dd'; x.lineWidth = 3 * u;
      x.beginPath(); x.rect(-w * u / 2, -h * u / 2, w * u, h * u); x.fill(); x.stroke();
      x.restore();
    }
    x.save();
    x.translate(cx, base); x.rotate(Math.sin(t * 9) * 0.05 * shake + fall * 0.35); x.translate(-cx, -base);
    part(0, -112, 150, 130, 40, 190, 1.3);
    part(0, -34, 190, 34, -50, 150, -0.5);
    part(-74, 16, 24, 68, -130, 90, -1.6);
    part(74, 16, 24, 68, 130, 100, 1.9);
    x.restore();
    if (fall < 0.15) {
      text(x, 'הממשלה', cx, base - 112 * u, 36 * u, '#fff', 140 * u, false);
      if (crack) {
        x.strokeStyle = '#ffe14d'; x.lineWidth = 5 * u; x.beginPath();
        var pts = [[0, -178], [-18, -140], [12, -96], [-22, -62], [6, -36], [-10, -16]];
        x.moveTo(cx, base + pts[0][1] * u);
        for (var i = 1; i < Math.ceil(pts.length * crack); i++) x.lineTo(cx + pts[i][0] * u, base + pts[i][1] * u);
        x.stroke();
      }
    }
  }

  function frame(x, W, H, t) {
    bg(x, W, H, t);
    var p = seg(t, 1.5, 7.5);
    var shake = seg(t, 4, 8.6) * (t < 9.2 ? 1 : 0), crack = seg(t, 6, 8.8), fall = seg(t, 9, 10.2);
    if (t < 11.6) {
      chair(x, W, H, t, shake, crack, fall);
      letters(x, W, H, t, seg(t, 2.5, 6.5));
    }
    crowd(x, W, H, t, p);
    var z = back(seg(t, 0, 0.6));
    x.save(); x.translate(W / 2, H * 0.11); x.scale(2 - z, 2 - z);
    text(x, 'צו השעה!', 0, 0, W * 0.2, '#ffe14d', W * 0.9);
    x.restore();
    var cap = t < 2.6 ? 'עכשיו. לא מחר.' : t < 5.4 ? 'יושבים ולומדים תורה' : t < 7.6 ? 'עוד דף. עוד לומד.' :
      t < 9.2 ? 'וזה מתחיל לרעוד…' : 'עד שהממשלה הרעה תיפול!';
    if (t > 0.6 && t < 11.6) text(x, cap, W / 2, H * 0.215, W * 0.085, '#fff', W * 0.92);
    if (t >= 11.6) {
      var a = seg(t, 11.6, 12.2);
      x.globalAlpha = a;
      x.fillStyle = 'rgba(40,0,0,.82)'; x.fillRect(0, H * 0.18, W, H * 0.46);
      text(x, 'בוחרים חלק קטן', W / 2, H * 0.26, W * 0.1, '#fff', W * 0.9);
      text(x, 'לומדים ומסמנים', W / 2, H * 0.35, W * 0.1, '#fff', W * 0.9);
      text(x, 'לומדים עד שתיפול!', W / 2, H * 0.46, W * 0.12, '#ffe14d', W * 0.92);
      x.fillStyle = '#ffe14d'; x.fillRect(W * 0.12, H * 0.53, W * 0.76, H * 0.085);
      text(x, 'קחו חלק עכשיו ⬇', W / 2, H * 0.574, W * 0.085, '#5a0000', W * 0.7, false);
      x.globalAlpha = 1;
    }
  }

  /* תמונה קבועה: לוגו (ריבוע), שיתוף (רוחב) או סטטוס (גבוה) */
  function still(x, W, H, o) {
    bg(x, W, H, 0);
    if (W > H) {
      var H2 = H * 1.5;
      x.save(); x.translate(0, H - H2); crowd(x, W * 0.5, H2, 0, 1); x.restore();
      x.save(); x.translate(0, -H * 0.02); chair(x, W * 0.5, H, 0, 0, 1, 0); x.restore();
      letters(x, W * 0.5, H, 1, 0.6);
      text(x, o.title, W * 0.73, H * 0.27, H * 0.2, '#ffe14d', W * 0.48);
      text(x, o.line1, W * 0.73, H * 0.52, H * 0.12, '#fff', W * 0.48);
      text(x, o.line2, W * 0.73, H * 0.68, H * 0.1, '#fff', W * 0.48);
      text(x, 'hakelim.com/tzav', W * 0.73, H * 0.87, H * 0.075, '#ffe14d', W * 0.46);
      return;
    }
    var logo = H === W;
    crowd(x, W, H * (logo ? 1.04 : 1), 0, 1);
    letters(x, W, H, 1, logo ? 0.6 : 0.9);
    x.save(); x.translate(0, logo ? H * 0.04 : 0); chair(x, W, H, 0, 0, 1, 0); x.restore();
    text(x, o.title, W / 2, H * (logo ? 0.16 : 0.11), W * 0.22, '#ffe14d', W * (logo ? 0.74 : 0.9));
    if (o.line1) text(x, o.line1, W / 2, H * (logo ? 0.64 : 0.21), W * (logo ? 0.11 : 0.09), '#fff', W * (logo ? 0.76 : 0.92));
    if (o.line2) text(x, o.line2, W / 2, H * 0.27, W * 0.07, '#ffe14d', W * 0.92);
    if (o.badge) {
      x.fillStyle = '#ffe14d'; x.fillRect(W * 0.3, H * 0.73, W * 0.4, H * 0.11);
      text(x, o.badge, W / 2, H * 0.787, W * 0.09, '#5a0000', W * 0.36, false);
      text(x, 'hakelim.com/tzav', W / 2, H * 0.9, W * 0.055, '#fff', W * 0.55);
    }
    if (o.cta) {
      x.fillStyle = '#ffe14d'; x.fillRect(W * 0.08, H * 0.85, W * 0.84, H * 0.07);
      text(x, o.cta, W / 2, H * 0.886, W * 0.078, '#5a0000', W * 0.78, false);
      text(x, 'hakelim.com/tzav', W / 2, H * 0.955, W * 0.064, '#fff', W * 0.8);
    }
  }

  window.TzavArt = { frame: frame, still: still, LEN: LEN };

  if (!/[?&]b=h6rsbwr2\b/.test(location.search)) return;
  document.body.classList.add('tz');
  var meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = '#8a0000';

  var box = document.createElement('section');
  box.className = 'tz-hero';
  box.setAttribute('aria-label', 'צו השעה: לומדים תורה עד שהממשלה הרעה תיפול');
  box.innerHTML = '<canvas width="720" height="900" role="img" aria-label="אנימציה: המוני לומדים תורה, וכיסא הממשלה רועד, נסדק ונופל"></canvas>' +
    '<div class="tz-ctl"><button type="button" data-sound>🔊 לצפות עם קול</button><button type="button" data-skip>לדלג אל הלימוד ⬇</button><button type="button" data-again>לצפות שוב ↻</button></div>' +
    '<p class="tz-made">איור להמחשה · נבנה באהבה ובחינם ב<a href="/kelim/">מיזם הכלים</a></p>';
  var main = document.getElementById('main');
  main.parentNode.insertBefore(box, main);
  var c = box.querySelector('canvas'), x = c.getContext('2d'), start = 0, raf = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now) {
    if (!start) start = now;
    var t = (now - start) / 1000;
    frame(x, c.width, c.height, Math.min(t, LEN));
    raf = t < LEN ? requestAnimationFrame(tick) : 0;
  }
  function play() { cancelAnimationFrame(raf); start = 0; raf = requestAnimationFrame(tick); }
  function go() { if (calm) frame(x, c.width, c.height, LEN); else play(); }
  if (document.fonts && document.fonts.load) document.fonts.load('800 40px Assistant', 'צו').then(go, go); else go();
  var au = new Audio('/assets/tzav-sound.m4a');
  au.preload = 'none';
  box.querySelector('[data-sound]').onclick = function () { au.currentTime = 0; var p = au.play(); if (p) p.catch(function () {}); play(); };
  box.querySelector('[data-again]').onclick = function () { au.pause(); play(); };
  box.querySelector('[data-skip]').onclick = function () { au.pause(); main.scrollIntoView({ behavior: 'smooth' }); };
})();
