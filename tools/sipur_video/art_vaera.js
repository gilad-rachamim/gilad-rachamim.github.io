/* art_vaera.js – תוספות ציור לסדרת וארא: צפרדעים, כינים, בהמות, מטה-תנין, ברד, מפה ועוד.
   נטען אחרי art.js ולפני engine.js. אביזר: A.EXTRA['name'] = (c, o), o = {x, y, s, t, ...פרמטרים}. */
'use strict';
(function () {
  const A = window.ART, TAU = Math.PI * 2, INK = '#3a2417';
  const { ell, rr, line, P, poly, lin, glow, rnd, shade, star5 } = A;
  A.EXTRA = A.EXTRA || {};

  /* החרטומים: דמויות מלאות (אותו rig, כל התנוחות והרגשות). הפורמט נקרא גם ב-plan.py וב-common.py */
  Object.assign(A.CAST, {
    itamar:   { h: 0.44, robe: false, top: '#ffd166', pants: '#6aa9d8', skin: '#f4c8a4', hair: '#7a4a28', hat: 'kippa', kippa: '#2d6a4f', kid: true },
    mitzri:   { h: 0.96, robe: true, top: '#e9dfc4', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', hat: 'nemes', cloth: '#f3ead2', band: '#2a9d8f' },
    mitzri2:  { h: 0.93, robe: true, top: '#efe2c0', sash: '#c9893a', skin: '#cf9668', hair: '#2f1c10', hat: 'nemes', cloth: '#e3cf9e', band: '#a2543a' },
    chartom:  { h: 0.98, robe: true, top: '#4a3f8f', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', beard: 'trim', hat: 'nemes', cloth: '#8e6bc0', band: '#f1c232', cape: '#2b2a5e' },
    chartom2: { h: 0.93, robe: true, top: '#2f6f62', sash: '#f1c232', skin: '#cf9668', hair: '#2f1c10', hat: 'nemes', cloth: '#e9a23b', band: '#4a3f8f', collarGold: true }
  });

  /* מקור הציור: תחתית במרכז. face:-1 הופך את הציור */
  function prop(name, shadow, draw, noflip) {
    A.EXTRA[name] = (c, o) => {
      const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (noflip ? 1 : o.face || 1), s);
      if (shadow) ell(c, 0, 2, shadow, shadow * 0.09 + 4, 'rgba(0,0,0,.2)');
      draw(c, o, o.t || 0); c.restore();
    };
  }
  const blink = (t, ph) => ((t + ph) % 3.7) < 0.14 ? 0.15 : 1;
  function eye(c, x, y, r, t, ph) { const b = blink(t, ph || 0); ell(c, x, y, r, r * 1.2 * b, INK); if (b === 1) ell(c, x + r * 0.3, y - r * 0.45, r * 0.38, r * 0.38, '#fff'); }
  const cheek = (c, x, y, r) => ell(c, x, y, r * 1.35, r, 'rgba(239,111,108,.55)');
  const smile = (c, x, y, w, lw) => line(c, [x - w, y, x, y + w * 0.9, x + w, y], INK, lw || 5);
  function text(c, s, x, y, px, col) { c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${px}px RubikH, RubikL, sans-serif`; c.lineJoin = 'round'; c.lineWidth = px * 0.22; c.strokeStyle = '#fff8e6'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }

  /* ---------- צפרדעים ---------- */
  function frog(c, t, ph, croak) {
    const G = '#5cb848', D = '#3c8a34', L = '#dff2a8';
    const br = 1 + Math.sin(t * 2.6 + ph) * 0.02;
    [-1, 1].forEach(s => { ell(c, s * 98, -48, 58, 44, D, s * 0.5); ell(c, s * 118, -10, 54, 14, G); [0, 1, 2].forEach(i => ell(c, s * (146 + i * 12), -12 + i * 7, 11, 9, G)); });
    ell(c, 0, -92, 106, 90 * br, G); ell(c, 0, -70, 70, 60, L);
    [-1, 1].forEach(s => { line(c, [s * 56, -82, s * 66, -40, s * 46, -10], D, 30); [-18, 0, 18].forEach(d => ell(c, s * 46 + d, -8, 10, 9, G)); });
    [-1, 1].forEach(s => { ell(c, s * 54, -188, 45, 45, G); ell(c, s * 54, -190, 31, 33, '#fff'); eye(c, s * 50, -188, 15, t, ph); });
    ell(c, 0, -142, 92, 58, G);
    if (croak) { const p = 0.5 + 0.5 * Math.sin(t * 7 + ph); ell(c, 0, -92, 46 + p * 18, 26 + p * 20, '#f4f7b8'); }
    if (croak && Math.sin(t * 7 + ph) > 0) { P(c, 'M-48 -138 Q0 -126 48 -138 Q30 -88 0 -90 Q-30 -88 -48 -138 Z', '#8c2f2a'); ell(c, 0, -102, 22, 9, '#f0707e'); }
    else smile(c, 0, -136, 46, 6);
    cheek(c, -66, -134, 13); cheek(c, 66, -134, 13);
    ell(c, -10, -166, 3, 4, D); ell(c, 10, -166, 3, 4, D);
  }
  prop('tzfardea', 160, (c, o, t) => frog(c, t, 0, o.croak));
  /* המון צפרדעים קטנות, קופצות. w,h = פיזור; y הוא השורה הקדמית */
  prop('tzfardeim', 0, (c, o, t) => {
    const n = o.n || 14, w = o.w || 1200, h = o.h == null ? 110 : o.h, r = rnd(o.seed || 17), list = [];
    for (let i = 0; i < n; i++) list.push({ x: ((i + 0.2 + r() * 0.6) / n - 0.5) * w, y: -r() * h, s: 0.26 + r() * 0.12, ph: r() * 6, f: r() < 0.5 ? -1 : 1 });
    list.sort((a, b) => a.y - b.y).forEach(f => {
      const j = o.still ? 0 : Math.max(0, Math.sin(t * 4 + f.ph * 2)) * 70;
      ell(c, f.x, f.y + 2, 44 * f.s * 3, 8, 'rgba(0,0,0,.18)');
      c.save(); c.translate(f.x, f.y - j); c.scale(f.s * f.f, f.s); frog(c, t, f.ph, false); c.restore();
    });
  });

  /* ---------- כינים: נקודות זעירות ומרקדות, בלי פרטים מפחידים ---------- */
  prop('kinim', 0, (c, o, t) => {
    const n = o.n || 70, w = o.w || 500, h = o.h || 200, r = rnd(o.seed || 23);
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * w + Math.sin(t * 5 + i) * 7, y = -r() * h - Math.abs(Math.sin(t * 6 + i * 1.7)) * 16, q = 4 + r() * 4;
      ell(c, x, y, q + 2.5, q + 2.5, 'rgba(255,248,225,.8)'); ell(c, x, y, q, q * 0.85, '#4a3428');
    }
  });

  /* ---------- בהמות חמודות ---------- */
  prop('para', 170, (c, o, t) => {
    const W = '#fbf6ee', B = '#8a5a3a', D = '#4a3428';
    line(c, [-128, -160, -178, -140, -168 + Math.sin(t * 2) * 10, -66], W, 12); ell(c, -168 + Math.sin(t * 2) * 10, -58, 13, 20, B);
    [-100, -60, 30, 74].forEach(x => { line(c, [x, -100, x, -16], W, 30); rr(c, x - 17, -22, 34, 22, 7, D); });
    ell(c, -20, -130, 130, 76, W);
    c.save(); c.beginPath(); c.ellipse(-20, -130, 130, 76, 0, 0, TAU); c.clip(); ell(c, -100, -170, 52, 40, B); ell(c, -20, -92, 44, 34, B); ell(c, 40, -182, 34, 26, B); c.restore();
    ell(c, -30, -62, 34, 20, '#f4a7b0');
    [-1, 1].forEach(s => { ell(c, 92 + s * 80, -224, 36, 18, B, s * 0.35); ell(c, 92 + s * 82, -224, 22, 10, '#f4a7b0', s * 0.35); line(c, [92 + s * 34, -264, 92 + s * 54, -284, 92 + s * 46, -304], '#e9d3a0', 15); });
    ell(c, 92, -204, 68, 74, W); ell(c, 66, -228, 26, 30, B);
    ell(c, 92, -156, 62, 40, '#f4a7b0'); ell(c, 72, -164, 7, 10, '#b5606e'); ell(c, 112, -164, 7, 10, '#b5606e'); smile(c, 92, -144, 20);
    eye(c, 66, -220, 11, t, 0.6); eye(c, 118, -220, 11, t, 0.6);
  });
  prop('kivsa', 130, (c, o, t) => {
    const W = '#fdf8ee', S = '#e6dccb', F = '#5a4636';
    [-62, -30, 28, 58].forEach(x => { line(c, [x, -70, x, -10], F, 17); ell(c, x, -7, 12, 8, INK); });
    const puffs = [[-74, -100, 46], [-40, -134, 50], [14, -144, 52], [60, -116, 46], [-52, -72, 42], [2, -74, 50], [52, -76, 40], [-10, -110, 70]];
    puffs.forEach(p => ell(c, p[0], p[1], p[2] + 5, p[2] + 5, S)); puffs.forEach(p => ell(c, p[0], p[1], p[2], p[2], W));
    [-1, 1].forEach(s => ell(c, 68 + s * 54, -158, 30, 15, F, s * 0.4));
    ell(c, 68, -148, 44, 52, '#f2dcc0'); [[40, -192], [68, -204], [96, -192]].forEach(p => ell(c, p[0], p[1], 22, 20, W));
    eye(c, 51, -156, 8, t, 1.4); eye(c, 85, -156, 8, t, 1.4); ell(c, 68, -132, 9, 6, '#d9808a'); smile(c, 68, -122, 13, 4); cheek(c, 38, -134, 8); cheek(c, 98, -134, 8);
  });
  prop('sus', 130, (c, o, t) => { A.horse(c, 0, 0, 1, o.walk ? t : 0, o.walk ? 0 : 0.0001, o.col || '#b9773f'); if (!o.walk) { ell(c, 118, -226, 9, 10, '#fff'); ell(c, 121, -225, 5, 6, INK); line(c, [132, -200, 150, -194, 162, -204], INK, 4); } });

  /* ---------- מטה שנהפך לתנין ידידותי ---------- */
  function staff(c, x0, y0, x1, y1, col, knob) { line(c, [x0, y0, x1, y1], shade(col, -0.3), 24); line(c, [x0, y0, x1, y1], col, 16); ell(c, x1, y1, 21, 21, knob || '#f1c232'); }
  function croc(c, t) {
    const G = '#6fae4a', D = '#4d8535', L = '#e4efac', sw = Math.sin(t * 2.4) * 14;
    P(c, `M-80 -86 C-160 -96 -230 -60 ${-290} ${-70 + sw} C-240 -20 -150 -14 -80 -24 Z`, G);
    [-90, 40].forEach(x => { line(c, [x, -46, x - 6, -10], D, 30); ell(c, x + 4, -9, 26, 11, D); });
    for (let i = 0; i < 6; i++) ell(c, -130 + i * 36, -92 + (i < 2 ? 14 : 0), 17, 17, D);
    ell(c, -20, -56, 126, 48, G); ell(c, -20, -34, 104, 24, L);
    [-50, 86].forEach(x => { line(c, [x, -46, x, -10], G, 30); ell(c, x + 8, -9, 26, 11, G); });
    rr(c, 90, -100, 200, 74, 36, G); rr(c, 112, -52, 170, 24, 12, L); ell(c, 108, -84, 56, 50, G);
    [118, 170].forEach((x, i) => { ell(c, x, -128 - i * 2, 28, 28, G); ell(c, x, -130 - i * 2, 19, 20, '#fff'); eye(c, x + 3, -129 - i * 2, 10, t, 2); });
    line(c, [120, -60, 190, -38, 274, -62], INK, 5); ell(c, 262, -92, 7, 5, D); ell(c, 238, -94, 7, 5, D); cheek(c, 128, -66, 12);
  }
  /* state: mateh / mid (באמצע ההפיכה) / tanin */
  prop('tanin', 0, (c, o, t) => {
    const st = o.state || 'tanin';
    const spark = () => [[-190, -170], [-60, -210], [90, -190], [230, -160], [10, -140]].forEach((p, i) => { c.save(); c.globalAlpha *= 0.55 + 0.45 * Math.sin(t * 5 + i * 2); star5(c, p[0], p[1], 22, '#ffe14d'); c.restore(); });
    if (st === 'mateh') { ell(c, 0, 2, 50, 10, 'rgba(0,0,0,.2)'); staff(c, 0, -4, 0, -490, '#8a5a2b'); if (o.sparkle) spark(); return; }
    ell(c, 0, 2, 270, 22, 'rgba(0,0,0,.2)');
    if (st === 'mid') {
      // חצי מטה עץ וחצי תנין: ראש ירוק צומח בקצה המטה
      staff(c, -250, -40, 0, -46, '#8a5a2b', '#8a5a2b'); line(c, [-20, -46, 150, -60], '#4d8535', 50); line(c, [-20, -46, 150, -60], '#6fae4a', 38);
      rr(c, 130, -96, 140, 62, 30, '#6fae4a'); [160, 204].forEach(x => { ell(c, x, -100, 23, 23, '#6fae4a'); ell(c, x, -102, 15, 16, '#fff'); eye(c, x + 2, -101, 8, t, 2); }); line(c, [170, -58, 214, -44, 256, -60], INK, 5); spark(); return;
    }
    croc(c, t);
    if (o.sparkle) spark();
  });
  /* מטות החרטומים: n מטות עומדים בשורה, או state: down מונחים */
  prop('matot', 0, (c, o) => {
    const n = o.n || 3, w = o.w || 260;
    for (let i = 0; i < n; i++) {
      const x = n > 1 ? (i / (n - 1) - 0.5) * w : 0;
      if (o.state === 'down') staff(c, x - 90, -10 - (i % 2) * 18, x + 90, -22 - (i % 3) * 12, '#5a3a5e', '#8e6bc0');
      else staff(c, x, -4, x + (i - (n - 1) / 2) * 14, -350, '#5a3a5e', '#8e6bc0');
    }
  });

  /* ---------- קוביות ומגדל ---------- */
  const BLOCK = ['#e8433f', '#ffd166', '#6aa9d8', '#8ac98a', '#b48ade', '#f4a261'];
  function block(c, x, y, col, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); rr(c, -37, -37, 74, 74, 9, shade(col, -0.3)); rr(c, -33, -33, 66, 66, 7, col); rr(c, -33, -33, 66, 14, 6, 'rgba(255,255,255,.35)'); star5(c, 0, 5, 15, '#fff'); c.restore(); }
  prop('kubiya', 44, (c, o) => block(c, 0, -37, o.col || BLOCK[0]));
  prop('migdal', 0, (c, o) => {
    const n = o.n || 5;
    if (o.state === 'fallen') {
      ell(c, 0, 0, 260, 18, 'rgba(0,0,0,.2)');
      const at = [[-190, -37, 0.3], [-96, -37, -0.12], [-6, -40, 0.7], [-60, -96, 0.45], [96, -37, 0.05], [190, -42, -0.6], [140, -100, 0.9], [240, -37, 0.15]];
      at.slice(0, Math.max(3, n)).forEach((q, i) => block(c, q[0], q[1], BLOCK[i % 6], q[2]));
    } else { ell(c, 0, 0, 80, 12, 'rgba(0,0,0,.2)'); for (let i = 0; i < n; i++) block(c, (i % 2 ? 7 : -6), -37 - i * 72, BLOCK[(i + 1) % 6]); }
  });

  /* ---------- יד עם אצבעות (ספירה). n = 1..5 ---------- */
  prop('yad', 0, (c, o, t) => {
    const n = o.n == null ? 4 : o.n, K = '#f6c9a2', E = shade(K, -0.3), col = o.col || '#e8697d';
    if (o.bubble) { [[0, -215, 225, 250]].forEach(b => ell(c, b[0], b[1], b[2], b[3], '#ffffff')); ell(c, -235, -40, 34, 30, '#ffffff'); ell(c, -285, 4, 20, 18, '#ffffff'); }
    if (o.card) { rr(c, -208, -452, 400, 466, 40, '#7b5fc0'); rr(c, -198, -442, 380, 446, 32, '#fffaf0'); }
    c.rotate(Math.sin(t * 1.8) * 0.025);
    const limb = (x0, y0, x1, y1, w) => { line(c, [x0, y0, x1, y1], E, w + 8); line(c, [x0, y0, x1, y1], K, w); };
    const F = [[-66, -212, -92, -336], [-22, -224, -30, -372], [24, -224, 32, -368], [66, -208, 92, -322]];
    F.forEach((f, i) => { const up = i < Math.min(n, 4); if (up) limb(f[0], f[1], f[2], f[3], 36); });
    if (n >= 5) limb(-70, -130, -158, -208, 40);
    rr(c, -96, -250, 192, 184, 76, E); rr(c, -92, -246, 184, 176, 72, K);
    F.forEach((f, i) => { if (i < n) line(c, [f[0], f[1], f[0] + (f[2] - f[0]) * 0.2, f[1] + (f[3] - f[1]) * 0.2], K, 36); else { ell(c, f[0], -226, 24, 26, E); ell(c, f[0], -228, 20, 22, K); } });
    if (n < 5) { limb(-78, -132, -6, -154, 40); }
    line(c, [-40, -108, 6, -124, 54, -176], shade(K, -0.16), 5);
    rr(c, -80, -96, 160, 96, 18, col); rr(c, -88, -102, 176, 28, 12, shade(col, -0.2));
  });

  /* ---------- לבנים ---------- */
  function brick(c, x, y, i) { const col = ['#c27a4a', '#b56a3c', '#cd8a58'][i % 3]; rr(c, x, y - 40, 86, 40, 6, '#8a4a28'); rr(c, x + 3, y - 37, 80, 34, 5, col); rr(c, x + 8, y - 33, 60, 6, 3, 'rgba(255,255,255,.22)'); }
  prop('levenim', 0, (c, o) => {
    const rows = o.rows || 4, cols = o.cols || 4;
    ell(c, 0, 2, cols * 52, 16, 'rgba(0,0,0,.2)');
    for (let r = 0; r < rows; r++) { const m = cols - (r % 2); for (let i = 0; i < m; i++) brick(c, -m * 45 + i * 90 + 2, -r * 42, r * 5 + i); }
  });

  /* ---------- מפה: ארץ גושן והגבול ---------- */
  prop('mapa_goshen', 0, (c, o, t) => {
    rr(c, -372, -502, 744, 502, 28, '#8a5a34'); rr(c, -352, -482, 704, 462, 16, '#f2e2bb');
    line(c, [-190, -20, -240, -180, -120, -250, -150, -330], '#4fa8d8', 26);
    [[-290, -482], [-160, -482], [-20, -482]].forEach(p => line(c, [-150, -330, -150, -400, p[0], p[1]], '#4fa8d8', 15));
    [[-285, -150], [-245, -110]].forEach(p => { poly(c, [[p[0] - 42, p[1] + 34], [p[0], p[1] - 30], [p[0] + 42, p[1] + 34]], '#d9a460'); poly(c, [[p[0], p[1] - 30], [p[0] + 42, p[1] + 34], [p[0] + 8, p[1] + 34]], '#bb8442'); });
    text(c, 'מצרים', -20, -82, 56, '#8a4a28');
    const d = 'M40 -420 C140 -464 300 -440 318 -340 C340 -230 280 -150 180 -160 C70 -170 -10 -250 6 -330 C10 -380 20 -406 40 -420 Z';
    P(c, d, '#b9dc7a');
    c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -t * 20; P(c, d, null, '#c0302c', 12); c.restore();
    [[80, -280], [160, -262], [242, -290]].forEach((p, i) => { rr(c, p[0] - 27, p[1] - 30, 54, 42, 5, '#fff3d6'); poly(c, [[p[0] - 34, p[1] - 30], [p[0], p[1] - 60], [p[0] + 34, p[1] - 30]], '#a4532f'); rr(c, p[0] - 8, p[1] - 12, 16, 24, 6, '#7a4c2c'); });
    ell(c, 258, -390, 27, 27, '#ffc93c'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, [258 + Math.cos(a) * 36, -390 + Math.sin(a) * 36, 258 + Math.cos(a) * 48, -390 + Math.sin(a) * 48], '#ffc93c', 7); }
    text(c, 'גושן', 140, -374, 72, '#2f6b2a');
  }, true);

  /* ---------- תנור עם פיח, ענן אבק ---------- */
  prop('tanur', 160, (c, o, t) => {
    P(c, 'M-150 0 C-166 -170 -100 -285 0 -285 C100 -285 166 -170 150 0 Z', '#c27a4a', '#8a4a28', 7);
    ell(c, 0, -284, 46, 17, '#8a4a28'); ell(c, 0, -286, 32, 10, '#3a2417');
    P(c, 'M-70 -14 L-70 -96 Q-70 -170 0 -170 Q70 -170 70 -96 L70 -14 Z', '#3a2417', '#a35f33', 12);
    if (o.lit) { glow(c, 0, -50, 120, 'rgba(255,160,60,.8)'); [-30, 0, 30].forEach((x, i) => { const f = 1 + Math.sin(t * 9 + i * 2) * 0.16; P(c, `M${x - 20} -18 C${x - 24} -52 ${x - 4} -54 ${x} ${-18 - 76 * f} C${x + 10} -58 ${x + 26} -46 ${x + 20} -18 Z`, '#ff9d2e'); ell(c, x, -34, 7, 14, '#fff0a0'); }); }
    else [[-30, -30, 30], [20, -34, 36], [46, -24, 22]].forEach(p => ell(c, p[0], p[1], p[2], p[2] * 0.6, '#6a5f58'));
    [[-100, -150, 22], [96, -186, 18], [-60, -228, 14], [112, -84, 16]].forEach(p => ell(c, p[0], p[1], p[2], p[2] * 0.7, 'rgba(58,36,23,.45)'));
    [[-130, -6, 34], [128, -8, 40], [170, -2, 24]].forEach(p => ell(c, p[0], p[1], p[2], p[2] * 0.3, '#5a514c'));
  });
  prop('avak', 0, (c, o, t) => {
    const w = o.w || 520, h = o.h || 260, r = rnd(o.seed || 5), col = o.col || '150,130,112';
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * w + Math.sin(t * 0.9 + i) * 22, y = -h * 0.5 + (r() - 0.5) * h * 0.8 + Math.cos(t * 0.7 + i) * 12, q = 34 + r() * 52; ell(c, x, y, q, q * 0.76, `rgba(${col},.34)`); }
    for (let i = 0; i < 70; i++) ell(c, (r() - 0.5) * w * 1.25 + Math.sin(t * 2 + i) * 9, -r() * h * 1.1, 3 + r() * 4, 3 + r() * 3, `rgba(${col},.9)`);
  });

  /* ---------- עננים כהים, ברק עדין, ברד עם אש ---------- */
  prop('anan', 0, (c, o, t) => {
    const bolt = o.barak == null ? 1 : o.barak;
    if (bolt) {
      c.save(); c.globalAlpha *= 0.7 + 0.3 * Math.sin(t * 2.2);
      [-90, 120].forEach(x => { glow(c, x, 100, 110, 'rgba(255,230,120,.5)'); poly(c, [[x, 20], [x - 46, 116], [x - 12, 112], [x - 40, 196], [x + 40, 86], [x + 6, 90], [x + 34, 20]], '#ffe56b'); });
      c.restore();
    }
    const puffs = [[-200, 0, 110, 66], [-90, -50, 120, 90], [60, -66, 130, 100], [190, -16, 120, 76], [-20, 16, 190, 66], [120, 20, 140, 56]];
    puffs.forEach(p => ell(c, p[0], p[1], p[2] + 7, p[3] + 7, '#b9b4d8')); puffs.forEach(p => ell(c, p[0], p[1], p[2], p[3], '#3f3d62'));
    puffs.slice(0, 4).forEach(p => ell(c, p[0], p[1] - 14, p[2] * 0.72, p[3] * 0.6, '#57547f'));
  }, true);
  function hail(c, x, y, q, t, ph) {
    ell(c, x, y, q, q, '#7fb8e0'); ell(c, x, y, q * 0.9, q * 0.9, '#e4f6ff');
    glow(c, x, y + q * 0.1, q * 0.95, 'rgba(255,150,40,.7)');
    const f = 1 + Math.sin(t * 10 + ph) * 0.14;
    P(c, `M${x} ${y + q * 0.55} C${x - q * 0.55} ${y + q * 0.45} ${x - q * 0.35} ${y - q * 0.05} ${x} ${y - q * 0.6 * f} C${x + q * 0.35} ${y - q * 0.05} ${x + q * 0.55} ${y + q * 0.45} ${x} ${y + q * 0.55} Z`, '#ff8a1f');
    ell(c, x, y + q * 0.26, q * 0.17, q * 0.26, '#ffe25a');
    ell(c, x - q * 0.45, y - q * 0.45, q * 0.2, q * 0.13, '#ffffff', -0.7);
  }
  /* n אבני ברד נופלות בתחום w×h שמעל y. n:1 = אבן אחת גדולה (תקריב) */
  prop('barad', 0, (c, o, t) => {
    const n = o.n || 14;
    if (n === 1) { hail(c, 0, -110, 110, t, 0); return; }
    const w = o.w || 1500, h = o.h || 700, r = rnd(o.seed || 31);
    for (let i = 0; i < n; i++) {
      const x = ((i + r()) / n - 0.5) * w, base = r() * h, q = 36 + r() * 24, y = -h + ((base + (o.still ? 0 : t * 210)) % h);
      [[-0.55, 2.0], [0, 2.3], [0.55, 1.9]].forEach(p => line(c, [x + q * p[0], y - q * p[1], x + q * p[0], y - q * (p[1] - 0.6)], 'rgba(220,240,255,.45)', 5)); hail(c, x, y, q, t, i);
    }
  }, true);

  /* ---------- שדה חיטה רכה / שעורה ---------- */
  prop('chita', 0, (c, o, t) => {
    const w = o.w || 700, n = o.n || Math.round(w / 9), r = rnd(o.seed || 41), seora = o.kind === 'seora';
    const stem = seora ? '#b9a04a' : '#6fa63e', head = seora ? '#e8c35a' : '#a8cf55';
    for (let i = 0; i < n; i++) {
      const x = (i / n - 0.5) * w + (r() - 0.5) * 24, h = 110 + r() * 80, y = -r() * 26, sw = Math.sin(t * 1.5 + x * 0.012) * 18;
      line(c, [x, y, x, y - h * 0.6, x + sw, y - h], stem, 5);
      for (let k = 0; k < 4; k++) [-1, 1].forEach(s => ell(c, x + sw + s * 6, y - h - k * 11, 5, 10, head, s * 0.5));
      ell(c, x + sw, y - h - 46, 5, 11, head);
      if (seora) [-1, 0, 1].forEach(s => line(c, [x + sw + s * 6, y - h - 30, x + sw + s * 20, y - h - 82], '#d8b85a', 2));
    }
  });

  /* ---------- רפת ושער ארמון ---------- */
  prop('refet', 0, c => {
    ell(c, 0, 4, 330, 24, 'rgba(0,0,0,.2)');
    rr(c, -300, -390, 600, 390, 10, '#d8b07a');
    for (let y = -60; y > -380; y -= 64) line(c, [-296, y, 296, y], 'rgba(90,50,20,.22)', 4);
    poly(c, [[-350, -370], [0, -560], [350, -370]], '#a4532f'); line(c, [-350, -370, 0, -560, 350, -370], '#7a3a22', 18);
    ell(c, 0, -440, 34, 34, '#4a2c18');
    P(c, 'M-170 0 L-170 -240 Q-170 -340 0 -340 Q170 -340 170 -240 L170 0 Z', '#4a2c18', '#7a4a24', 16);
    [[-110, -20, 60], [90, -18, 70], [0, -8, 80]].forEach(p => ell(c, p[0], p[1], p[2], 26, '#e8bd45'));
    for (let i = 0; i < 22; i++) line(c, [-150 + (i * 47) % 300, -10 - (i % 4) * 7, -134 + (i * 53) % 300, -32 - (i % 3) * 8], '#f4d46a', 4);
    [-1, 1].forEach(s => { poly(c, [[s * 172, -300], [s * 268, -262], [s * 268, 14], [s * 172, 0]], '#9a5f2c'); line(c, [s * 186, -250, s * 256, -20], '#6e4526', 10); });
  }, true);
  prop('shaar', 0, (c, o, t) => {
    [-1, 1].forEach(s => {
      poly(c, [[s * 190, 0], [s * 410, 0], [s * 372, -640], [s * 205, -640]], '#e8c98c');
      rr(c, s * 289 - 104, -678, 208, 40, 8, '#b9854a');
      [-520, -480].forEach((y, i) => rr(c, s * 289 - 78, y, 156, 22, 4, i ? '#c1483c' : '#2c6fbb'));
      line(c, [s * 290, -678, s * 290, -790], '#7a4c24', 9); const w = Math.sin(t * 2 + s) * 10; poly(c, [[s * 290, -790], [s * 290 + 74, -768 + w], [s * 290, -744]], '#a4303a');
    });
    rr(c, -205, -560, 410, 80, 10, '#b9854a'); for (let x = -190; x < 180; x += 46) poly(c, [[x, -548], [x + 23, -494], [x + 46, -548]], '#2a9d8f'); ell(c, 0, -522, 30, 30, '#f1c232');
    rr(c, -190, -480, 380, 480, 6, '#7a4c24');
    line(c, [0, -476, 0, -4], '#4a2c18', 9);
    [-420, -300, -180, -60].forEach(y => { line(c, [-184, y, 184, y], '#c9a24a', 10); [-140, -48, 48, 140].forEach(x => ell(c, x, y, 9, 9, '#f1c232')); });
    [-30, 30].forEach(x => { c.beginPath(); c.arc(x, -228, 18, 0, TAU); c.strokeStyle = '#f1c232'; c.lineWidth = 8; c.stroke(); });
  }, true);

  /* ---------- רקעים חדשים ---------- */
  /* היאור אחרי המכה: אותו יאור, המים אדמדמים */
  A.BG.yeor_dam = {
    back: (c, V, t) => A.BG.yeor.back(c, V, t),
    mid(c, V, t) {
      A.BG.yeor.mid(c, V, t);
      c.fillStyle = 'rgba(176,32,40,.78)'; c.fillRect(V.l, -210, V.r - V.l, 190);
    },
    front: (c, V, t) => A.BG.yeor.front(c, V, t)
  };
  const floorY = -50;
  /* בתים שקטים בגושן, שמש */
  A.BG.goshen = {
    back(c, V, t) {
      c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#4f9fe0'], [0.7, '#cdeaf8'], [1, '#fff0c4']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      glow(c, 520, -640, 360, 'rgba(255,230,140,.8)'); ell(c, 520, -640, 76, 76, '#fff0a8');
      [[-600, -700], [-60, -760]].forEach((q, i) => { const x = q[0] + (t * (5 + i)) % 120; [[0, 0, 90, 32], [-44, -18, 48, 34], [30, -28, 56, 42]].forEach(p => ell(c, x + p[0], q[1] + p[1], p[2], p[3], 'rgba(255,255,255,.9)')); });
      ell(c, -500, -90, 760, 250, '#9cc46a'); ell(c, 640, -70, 720, 220, '#8ab85c');
    },
    mid(c, V, t) {
      c.fillStyle = '#e3c58c'; c.fillRect(V.l, floorY, V.r - V.l, V.b - floorY);
      [[-760, 250, 300, '#f4e2bc'], [-390, 210, 240, '#e9cf9c'], [380, 230, 260, '#f7e8c8'], [730, 260, 320, '#ecd5a4']].forEach((h, i) => {
        const [x, w, ht, col] = h;
        rr(c, x - w / 2, floorY - ht, w, ht, 8, col); rr(c, x - w / 2 - 14, floorY - ht - 22, w + 28, 30, 9, '#b5804f');
        rr(c, x - 36, floorY - 140, 72, 140, 34, '#7a4c2c'); ell(c, x + 20, floorY - 66, 6, 6, '#f1c232');
        [-1, 1].forEach(s => { rr(c, x + s * w * 0.3 - 24, floorY - ht + 40, 48, 56, 22, '#7aa9c7'); line(c, [x + s * w * 0.3, floorY - ht + 42, x + s * w * 0.3, floorY - ht + 94], '#5a3a22', 5); });
        if (i % 2) { rr(c, x + w / 2 - 26, floorY - 44, 40, 44, 6, '#b5603a'); ell(c, x + w / 2 - 6, floorY - 58, 28, 24, '#4f9a4a'); }
      });
      P(c, `M-90 ${floorY} L90 ${floorY} L260 ${V.b} L-260 ${V.b} Z`, '#f0d9a8');
    },
    front() {}
  };
  /* שדה תחת שמיים מעוננים (לפני הברד ובזמנו) */
  A.BG.sade_anan = {
    back(c, V, t) {
      c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#343258'], [0.6, '#6a6690'], [1, '#c9a9a0']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      for (let i = 0; i < 9; i++) { const x = V.l + ((i * 310 + t * 12) % (V.r - V.l + 400)) - 200, y = V.t + 90 + (i % 3) * 90; [[0, 0, 190, 70], [-90, -30, 110, 66], [70, -46, 130, 84]].forEach(p => ell(c, x + p[0], y + p[1], p[2], p[3], i % 2 ? '#4d4b72' : '#5b5980')); }
      ell(c, -520, -100, 780, 190, '#6f8450'); ell(c, 600, -80, 760, 170, '#647a48');
    },
    mid(c, V, t) {
      c.fillStyle = '#8a9a52'; c.fillRect(V.l, floorY - 30, V.r - V.l, V.b - floorY + 30);
      const r = rnd(12); for (let i = 0; i < 120; i++) { const x = V.l + r() * (V.r - V.l), y = -50 + r() * (V.b + 40); line(c, [x, y, x + Math.sin(t * 2 + i) * 6, y - 18 - r() * 16], '#667a38', 4); }
    },
    front() {}
  };
})();
