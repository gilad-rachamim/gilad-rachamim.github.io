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
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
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
      text(x, 'Le gouvernement', cx, base - 112 * u, 36 * u, '#fff', 140 * u, false);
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
    var hit = t >= 9.15 && t < 10.6 ? 1 - (t - 9.15) / 1.45 : 0;
    x.save(); x.translate(Math.sin(t * 90) * hit * W * 0.035, Math.cos(t * 70) * hit * W * 0.025);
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
    text(x, 'L’ordre de l’heure !', 0, 0, W * 0.2, '#ffe14d', W * 0.9);
    x.restore();
    var cap = t < 2.6 ? 'Maintenant. Pas demain.' : t < 5.4 ? 'On s’assoit et on étudie la Torah' : t < 7.6 ? 'Une page de plus. Un étudiant de plus.' :
      t < 9.2 ? 'Et ça commence à trembler…' : 'Jusqu’à la chute du mauvais gouvernement !';
    if (t > 0.6 && t < 11.6) text(x, cap, W / 2, H * 0.215, W * 0.085, '#fff', W * 0.92);
    if (t >= 11.6) {
      var a = seg(t, 11.6, 12.2);
      x.globalAlpha = a;
      x.fillStyle = 'rgba(40,0,0,.82)'; x.fillRect(0, H * 0.18, W, H * 0.46);
      text(x, 'Choisissez une petite part', W / 2, H * 0.26, W * 0.1, '#fff', W * 0.9);
      text(x, 'Étudiez et cochez', W / 2, H * 0.35, W * 0.1, '#fff', W * 0.9);
      text(x, 'Étudiez jusqu’à ce qu’il tombe !', W / 2, H * 0.46, W * 0.12, '#ffe14d', W * 0.92);
      x.fillStyle = '#ffe14d'; x.fillRect(W * 0.12, H * 0.53, W * 0.76, H * 0.085);
      text(x, 'Prenez une part maintenant ⬇', W / 2, H * 0.574, W * 0.085, '#5a0000', W * 0.7, false);
      text(x, 'hakelim.com/tzav', W / 2, H * 0.68, W * 0.1, '#fff', W * 0.9);
      x.globalAlpha = 1;
    }
    x.restore();
    if (t >= 9.15 && t < 9.6) { x.globalAlpha = (9.6 - t) / 0.45; x.fillStyle = '#fff6cf'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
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
  box.setAttribute('aria-label', 'L’ordre de l’heure : on étudie la Torah jusqu’à la chute du mauvais gouvernement');
  box.innerHTML = '<canvas width="720" height="900" role="img" aria-label="Animation : une foule étudie la Torah, et le fauteuil du gouvernement tremble, se fissure et tombe"></canvas>' +
    '<p class="tz-tap">👆 Appuyez sur l’animation et prenez une part</p><div class="tz-ctl"><button type="button" data-sound>🔊 Voir avec le son</button><button type="button" data-skip>Aller directement à l’étude ⬇</button><button type="button" data-again>Revoir ↻</button></div>' +
    '<p class="tz-made">Illustration. L’animation n’a pas été dessinée à la main pour l’occasion : comme tout l’« ordre de l’heure », elle a été créée avec les outils du <a href="/kelim/">projet d’outils</a>. Vous en voulez une pareille ? <a href="/esek/animatzia/">Créez une animation gratuitement (en hébreu)</a></p>';
  var main = document.getElementById('main');
  main.parentNode.insertBefore(box, main);
  // שלושה דברים מתחת לאנימציה: סרטון לסטטוס, פס יעד וספירה לאחור
  var extra = document.createElement('div');
  extra.className = 'tz-extra';
  extra.innerHTML = '<button type="button" class="tz-status">📲 Partager la vidéo en statut</button>' +
    '<div class="tz-goal"><p data-goal>Chargement du compteur…</p><div class="ch-bar"><i style="width:0"></i></div></div>' +
    '<p class="tz-left" data-left></p>';
  box.insertBefore(extra, box.querySelector('.tz-made'));
  var VIDEO = '/assets/tzav-video.mp4?v=7', file = null, loading = null;
  function load() {
    if (!loading) loading = fetch(VIDEO).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { file = new File([b], 'tzav.mp4', { type: 'video/mp4' }); }).catch(function () { loading = null; });
    return loading;
  }
  if (navigator.canShare) setTimeout(load, 4000);
  var sb = extra.querySelector('.tz-status');
  sb.onclick = function () {
    if (window.gtag) window.gtag('event', 'tzav_share', { kind: 'video' });
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], text: 'L’ordre de l’heure ! On étudie jusqu’à ce qu’il tombe : https://hakelim.com/tzav/' }).catch(function () {});
    } else if (navigator.canShare && !file) {
      sb.textContent = 'Préparation de la vidéo…';
      load().then(function () { sb.textContent = file ? '📲 Prêt ! Appuyez encore pour partager' : 'Échec du chargement, réessayez'; });
    } else {
      var l = document.createElement('a'); l.href = VIDEO; l.download = 'tzav.mp4'; l.click();
    }
  };
  var left = null;
  function clock() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (q) { p[q.type] = q.value; });
    var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    var sec = (7 - dow) * 86400 - (+p.hour) * 3600 - (+p.minute) * 60 - (+p.second);
    function two(n) { return (n < 10 ? '0' : '') + n; }
    var d = Math.floor(sec / 86400);
    extra.querySelector('[data-left]').innerHTML = '⏳ Avant motsaé Chabbat : <b>' + (d === 1 ? '1 jour et ' : d ? d + ' jours et ' : '') +
      '<span dir="ltr">' + two(Math.floor(sec % 86400 / 3600)) + ':' + two(Math.floor(sec % 3600 / 60)) + ':' + two(sec % 60) + '</span></b>' +
      (left === null ? '' : '<br>Encore ' + left + ' parts pour atteindre l’objectif');
  }
  function goal() {
    if (document.hidden) return;
    fetch('https://kelim-chaluka.gilad4049.workers.dev/b/h6rsbwr2').then(function (r) { return r.json(); }).then(function (r) {
      // נטו: רק חלקים שכרגע במצב "נלקח" או "נלמד" השבוע; חלק שהוחזר חוזר לפנוי ויורד מהספירה (השרת מוחק אותו)
      var net = r.s.taken || 0;
      // היעד נקבע פעם אחת בשבוע לפי הנטו שנמדד (25 ומעלה: 100, מתחת: 70); שבוע שלא ברשימה ממשיך ביעד האחרון, בלי להעלות מעצמו
      var TARGETS = { '2026-12-13': 100 }, wk = Object.keys(TARGETS).sort().filter(function (k) { return k <= r.s.week; }).pop() || '2026-12-13';
      var target = TARGETS[wk], siyum = Math.floor(net / target), cur = net - siyum * target;
      left = target - cur;
      var ORD = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième'], nm = function (i) { return 'n° ' + i; };
      extra.querySelector('[data-goal]').innerHTML = (siyum ? '🎉 <b>Siyoum ' + nm(siyum) + ' terminé ! On commence le siyoum ' + nm(siyum + 1) + '</b><br>' : '') +
        '🎯 Prises et étudiées cette semaine : <b>' + (siyum ? cur : net) + '</b> sur un objectif de <b>' + target + '</b> parts' + (siyum ? ' au siyoum ' + nm(siyum + 1) : '');
      extra.querySelector('.ch-bar i').style.width = Math.max(2, Math.round(cur / target * 100)) + '%';
      clock();
    }).catch(function () { if (left === null) extra.querySelector('.tz-goal').hidden = true; });
  }
  clock(); goal(); setInterval(clock, 1000); setInterval(goal, 60000);
  var c = box.querySelector('canvas'), x = c.getContext('2d'), start = 0, raf = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.style.cursor = 'pointer';
  c.onclick = function () {
    var el = document.querySelector('[data-act]') && document.getElementById('main');
    el = document.querySelector('#main .ch-grp, #main .ch-go, #main .ch-item') || el || document.getElementById('main');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  function tick(now) {
    if (!start) start = now;
    var t = (now - start) / 1000;
    frame(x, c.width, c.height, Math.min(t, LEN));
    raf = t < LEN ? requestAnimationFrame(tick) : 0;
  }
  function play() { cancelAnimationFrame(raf); start = 0; raf = requestAnimationFrame(tick); }
  function go() { if (calm) frame(x, c.width, c.height, LEN); else play(); }
  if (document.fonts && document.fonts.load) document.fonts.load('800 40px Assistant', 'צו').then(go, go); else go();
  var au = new Audio('/assets/tzav-sound.m4a?v=7');
  au.preload = 'none';
  box.querySelector('[data-sound]').onclick = function () { au.currentTime = 0; var p = au.play(); if (p) p.catch(function () {}); play(); };
  box.querySelector('[data-again]').onclick = function () { au.pause(); play(); };
  box.querySelector('[data-skip]').onclick = function () { au.pause(); main.scrollIntoView({ behavior: 'smooth' }); };
})();
