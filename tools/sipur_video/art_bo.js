/* art_bo.js – תוספות ציור לפרשת בא: ארבה, חושך ואור, לבנה, לוח, פתח הבית מבפנים, מצות, בצק וכלים.
   נטען אחרי art_yitro.js ולפני engine.js. אביזר: A.EXTRA['name'] = (c, o). מקור = תחתית במרכז. */
'use strict';
(function () {
  const A = window.ART, TAU = Math.PI * 2, INK = '#3a2417';
  const { ell, rr, line, P, poly, lin, glow, rnd, shade, star5 } = A;
  A.EXTRA = A.EXTRA || {};
  function prop(name, shadow, draw, noflip) {
    A.EXTRA[name] = (c, o) => {
      const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (noflip ? 1 : o.face || 1), s);
      if (shadow) ell(c, 0, 2, shadow, shadow * 0.09 + 4, 'rgba(0,0,0,.2)');
      draw(c, o, o.t || 0); c.restore();
    };
  }
  const blink = (t, ph) => ((t + ph) % 3.7) < 0.14 ? 0.15 : 1;
  function eye(c, x, y, r, t, ph) { const b = blink(t, ph || 0); ell(c, x, y, r, r * 1.2 * b, INK); if (b === 1) ell(c, x + r * 0.3, y - r * 0.45, r * 0.38, r * 0.38, '#fff'); }
  function text(c, s, x, y, px, col) { c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${px}px RubikH, RubikL, sans-serif`; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  const twinkle = (c, t, pts, col) => pts.forEach((p, i) => { c.save(); c.globalAlpha *= 0.55 + 0.45 * Math.sin(t * 4 + i * 2); star5(c, p[0], p[1], p[2] || 16, col || '#fff3a8'); c.restore(); });

  /* ---------- ארבה: חגב ירוק וחייכן ---------- */
  function hopper(c, t, ph) {
    const G = '#8cc63f', D = '#4f8a2c', L = '#e3f59a';
    const flap = Math.sin(t * 16 + ph) * 0.16;
    ell(c, -46, -104, 78, 24, 'rgba(235,250,255,.85)', 0.42 + flap); line(c, [-4, -86, -100, -130 - flap * 60], '#9fc4d8', 3);
    line(c, [-40, -54, -92, -104, -116, -8, -138, -4], D, 13);
    ell(c, -42, -58, 80, 33, D, -0.08); ell(c, -40, -61, 76, 29, G, -0.08); ell(c, -34, -48, 58, 13, L, -0.08);
    [-70, -44, -18].forEach(x => line(c, [x, -86, x - 8, -40], 'rgba(60,100,30,.35)', 5));
    [[0, -46], [34, -44]].forEach(p => line(c, [p[0], p[1], p[0] + 14, -24, p[0] + 8, -4, p[0] + 24, -3], D, 8));
    ell(c, 46, -84, 46, 45, D); ell(c, 46, -86, 43, 42, G);
    [[30, -1], [62, 1]].forEach(([x, d]) => { line(c, [x, -122, x + d * 14, -158, x + 24 + d * 10, -168 + Math.sin(t * 3 + ph + d) * 5], D, 6); ell(c, x + 24 + d * 10, -168 + Math.sin(t * 3 + ph + d) * 5, 8, 8, D); });
    ell(c, 34, -96, 15, 17, '#fff'); ell(c, 66, -96, 15, 17, '#fff'); eye(c, 37, -95, 8, t, ph); eye(c, 68, -95, 8, t, ph);
    line(c, [38, -66, 52, -57, 68, -68], INK, 5); ell(c, 22, -72, 10, 7, 'rgba(239,111,108,.55)'); ell(c, 80, -74, 9, 7, 'rgba(239,111,108,.55)');
  }
  prop('chagav', 0, (c, o, t) => {
    if (o.bubble) { [[0, -90, 150], [-110, -70, 80], [112, -74, 82], [-50, -170, 92], [70, -165, 88]].forEach(p => ell(c, p[0], p[1], p[2], p[2] * 0.82, '#ffffff')); ell(c, -150, 40, 28, 23, '#ffffff'); ell(c, -196, 92, 16, 13, '#ffffff'); }
    else ell(c, 0, 2, 110, 14, 'rgba(0,0,0,.2)');
    hopper(c, t, 0);
  });
  /* דמות יושבת על שרפרף */
  prop('yoshev', 120, (c, o, t) => {
    const k = A.CAST[o.who || 'mitzri'];
    [-84, 84].forEach(x => rr(c, x - 12, -92, 24, 92, 6, '#6e4526')); rr(c, -106, -108, 212, 26, 10, '#a8692f');
    c.save(); c.beginPath(); c.rect(-400, -900, 800, 800); c.clip(); A.person(c, o.who || 'mitzri', { x: 0, y: 92, pose: 'down', emotion: o.emotion || 'worry', t: t }); c.restore();
    [-36, 36].forEach(x => { rr(c, x - 17, -80, 34, 74, 14, k.skin); ell(c, x, -6, 26, 12, '#7a4a22'); });
    rr(c, -88, -122, 176, 56, 26, k.top); line(c, [0, -112, 0, -74], 'rgba(90,60,30,.3)', 5);
  });
  /* להקה מעופפת: w,h = פיזור; y = תחתית הלהקה */
  prop('arbe', 0, (c, o, t) => {
    const n = o.n || 26, w = o.w || 1400, h = o.h || 520, r = rnd(o.seed || 19), cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const x = (((i % cols) + 0.15 + r() * 0.7) / cols - 0.5) * w, y = -h + ((Math.floor(i / cols) + 0.2 + r() * 0.6) / rows) * h, s = 0.3 + r() * 0.2, ph = r() * 6;
      const dx = o.still ? 0 : Math.sin(t * 1.3 + ph) * 46, dy = o.still ? 0 : Math.sin(t * 3 + ph * 2) * 22;
      c.save(); c.translate(x + dx, y + dy); c.scale(s * (o.face || 1), s); hopper(c, t, ph); c.restore();
    }
  }, true);
  /* עץ: ירוק, או אחרי הארבה (state: eaten) – ענפים חשופים */
  prop('etz', 110, (c, o, t) => {
    const T = '#8a5a2b', eaten = o.state === 'eaten';
    line(c, [0, -6, 0, -250], T, 46); line(c, [0, -170, -90, -270, -120, -330], T, 22); line(c, [0, -200, 90, -280, 130, -330], T, 22); line(c, [0, -240, 10, -390], T, 24); line(c, [-90, -270, -160, -280], T, 11); line(c, [90, -280, 160, -276], T, 11); line(c, [8, -330, -50, -390], T, 11);
    if (eaten) { [[-126, -340], [138, -338], [-52, -394], [-168, -282]].forEach((p, i) => ell(c, p[0], p[1], 14, 8, '#8cc63f', i)); [[-90, -8], [50, -4], [96, -10]].forEach((p, i) => ell(c, p[0], p[1], 15, 7, '#8cc63f', i * 2)); return; }
    const puffs = [[-130, -330, 90], [130, -330, 90], [0, -420, 110], [-70, -400, 80], [80, -395, 80], [0, -320, 90]], sw = Math.sin(t * 1.2) * 4;
    puffs.forEach(p => ell(c, p[0] + sw, p[1], p[2] + 6, p[2] * 0.82 + 6, '#3f7f34')); puffs.forEach(p => ell(c, p[0] + sw, p[1], p[2], p[2] * 0.82, '#5fae46'));
    [[-150, -350], [-40, -450], [60, -380], [140, -310], [-60, -310]].forEach(p => ell(c, p[0] + sw, p[1], 17, 17, '#e8433f'));
  });

  /* ---------- חושך: שכבה מעל כל הפריים (לא מפחיד: כחול-סגול רך) ---------- */
  prop('choshech', 0, (c, o, t) => {
    const a = o.a == null ? 0.6 : o.a;
    c.fillStyle = `rgba(22,16,62,${a})`; c.fillRect(-3000, -2400, 6000, 3600);
    if (o.heavy) { const r = rnd(29); for (let i = 0; i < 34; i++) { const x = -1000 + r() * 2000 + Math.sin(t * 0.5 + i) * 40, y = -850 + r() * 950; ell(c, x, y, 140 + r() * 130, 60 + r() * 50, 'rgba(52,40,104,.28)'); } }
  }, true);

  /* ---------- מנורת חרס קטנה. lit:0 = כבויה ---------- */
  prop('menora_ktana', 70, (c, o, t) => {
    const lit = o.lit !== 0;
    if (o.stand) { [-88, 88].forEach(x => rr(c, x - 9, -112, 18, 112, 6, '#7a4a24')); rr(c, -126, -122, 252, 24, 9, '#a8692f'); c.translate(0, -122); }
    if (lit) glow(c, 50, -104, 230, 'rgba(255,200,90,.75)');
    P(c, 'M-80 -52 C-78 -4 -38 0 0 0 C38 0 56 -12 68 -36 L96 -56 C92 -70 66 -68 56 -58 C30 -76 -46 -78 -80 -52 Z', '#c8733f', '#8a4a28', 6);
    ell(c, -16, -61, 38, 10, '#8a4a28'); line(c, [-78, -46, -106, -50, -102, -20, -72, -22], '#a85a30', 11); line(c, [-56, -30, -30, -20, -4, -30, 22, -20, 46, -30], '#f2c48a', 5);
    line(c, [80, -60, 84, -76], '#3a2417', 6);
    if (lit) { const f = 1 + Math.sin(t * 9) * 0.1; P(c, `M62 -84 C56 -112 80 -118 85 ${-84 - 72 * f} C92 -118 112 -108 106 -84 C100 -68 68 -68 62 -84 Z`, '#ff9d2e'); ell(c, 84, -92, 9, 17, '#fff0a0'); }
  });

  /* ---------- לבנה. phase: dak (ברירה) / male. מקור = מרכז ---------- */
  function moon(c, r, phase, t) {
    glow(c, 0, 0, r * 2.6, 'rgba(255,238,170,.45)');
    if (phase === 'male') { ell(c, 0, 0, r, r, '#fff1b8'); [[-0.35, -0.3, 0.2], [0.3, 0.1, 0.26], [-0.15, 0.45, 0.14], [0.42, -0.45, 0.1]].forEach(q => ell(c, q[0] * r, q[1] * r, q[2] * r, q[2] * r, 'rgba(214,180,110,.4)')); }
    else P(c, `M0 ${-r} C${r * 1.34} ${-r} ${r * 1.34} ${r} 0 ${r} C${r * 0.86} ${r * 0.64} ${r * 0.86} ${-r * 0.64} 0 ${-r} Z`, '#fff1b8', '#ffdf7a', r * 0.05);
  }
  prop('levana', 0, (c, o, t) => { moon(c, 100, o.phase || 'dak', t); if (o.sparkle) twinkle(c, t, [[-130, -90], [170, -50], [-90, 110], [130, 120]]); }, true);

  /* ---------- חלון של לילה עם לבנה. phase: dak / male / none ---------- */
  prop('chalon', 0, (c, o, t) => {
    const path = 'M-200 0 L-200 -340 C-200 -470 -110 -540 0 -540 C110 -540 200 -470 200 -340 L200 0 Z';
    P(c, path, '#1c2a6e');
    const r = rnd(13); for (let i = 0; i < 24; i++) { const x = -170 + r() * 340, y = -470 + r() * 320; c.save(); c.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 2 + i); ell(c, x, y, 4, 4, '#fff'); c.restore(); }
    if (o.phase !== 'none') { c.save(); c.translate(72, -348); moon(c, 68, o.phase || 'dak', t); c.restore(); }
    P(c, 'M-200 -90 Q-90 -150 10 -96 Q110 -50 200 -110 L200 0 L-200 0 Z', '#2b2560');
    P(c, path, null, '#8a5a34', 30); line(c, [-4, -530, -4, -10], '#8a5a34', 12); line(c, [-195, -230, 195, -230], '#8a5a34', 12);
    rr(c, -240, -10, 480, 34, 10, '#a8692f');
  }, true);

  /* ---------- דף לוח שנה. month, day (מספר או אות), moon:1 לבנה קטנה ---------- */
  function page(c, month, day, moonIcon) {
    rr(c, -156, -386, 312, 386, 22, '#8a5a34'); rr(c, -146, -376, 292, 366, 16, '#fffaf0'); rr(c, -146, -376, 292, 100, 16, '#e8433f'); rr(c, -146, -300, 292, 24, 2, '#e8433f');
    [-80, 80].forEach(x => { ell(c, x, -376, 13, 13, '#5a3418'); line(c, [x, -376, x, -408], '#b9b4a8', 11); });
    text(c, month, 0, -326, 72, '#fff');
    if (moonIcon) { c.save(); c.translate(-20, -150); ell(c, 14, 0, 100, 100, '#2b3a80'); moon(c, 70, 'dak', 0); c.restore(); }
    else text(c, String(day), 0, -146, 180, '#3a1768');
  }
  prop('luach', 150, (c, o) => (line(c, [-80, -408, 0, -470], '#7a5a34', 6), line(c, [0, -470, 80, -408], '#7a5a34', 6), ell(c, 0, -470, 13, 13, '#5a3418'), page(c, o.month || 'ניסן', o.day == null ? 'א' : o.day, o.moon)), true);
  /* מקרר עם לוח שנה ומגנטים */
  prop('mekarer', 190, (c, o) => {
    rr(c, -172, -640, 344, 640, 40, '#9fc4d0'); rr(c, -162, -630, 324, 620, 32, '#eef8fa');
    line(c, [-162, -440, 162, -440], '#9fc4d0', 9); rr(c, 118, -580, 18, 100, 9, '#7a9aa8'); rr(c, 118, -400, 18, 120, 9, '#7a9aa8');
    c.save(); c.translate(-30, -150); c.scale(0.64, 0.64); page(c, o.month || 'ניסן', o.day == null ? 'א' : o.day, o.moon); c.restore();
    [[-110, -560, '#e8433f'], [-50, -530, '#ffd166'], [20, -570, '#6aa9d8'], [80, -100, '#8ac98a']].forEach(m => ell(c, m[0], m[1], 22, 22, m[2]));
  }, true);

  /* ---------- פתח הבית מבפנים: שתי מזוזות ומשקוף. mark:1 סימן רך, open:1 לילה בחוץ, hi: left/right/top ---------- */
  function mark(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a);
    glow(c, 0, 0, 90, 'rgba(255,214,110,.6)');
    [[-44, -14, 46, -18], [-48, 2, 42, -2], [-38, 17, 48, 13]].forEach(q => line(c, q, '#a63d28', 12));
    c.restore();
  }
  prop('petach', 0, (c, o, t) => {
    const W = '#b9803f', D = '#7a4a22';
    rr(c, -270, -700, 540, 700, 16, '#e8c58c');
    if (o.open) {
      c.fillStyle = lin(c, 0, -600, 0, 0, [[0, '#101953'], [1, '#4a4a92']]); c.fillRect(-170, -590, 340, 590);
      const r = rnd(8); for (let i = 0; i < 18; i++) ell(c, -150 + r() * 300, -570 + r() * 320, 4, 4, '#fff3c4');
      c.save(); c.translate(60, -470); moon(c, 40, 'male', t); c.restore();
    } else {
      rr(c, -170, -590, 340, 590, 6, '#a8692f');
      [-85, 0, 85].forEach(x => line(c, [x, -582, x, -6], D, 6));
      [-470, -130].forEach(y => { rr(c, -168, y - 20, 336, 40, 8, D); [-130, -44, 44, 130].forEach(x => ell(c, x, y, 8, 8, '#f1c232')); });
      ell(c, 118, -300, 17, 17, '#f1c232');
    }
    [-1, 1].forEach(s => { rr(c, s * 210 - 46, -606, 92, 606, 10, D); rr(c, s * 210 - 40, -600, 80, 596, 8, W); line(c, [s * 210 - 16, -560, s * 210 - 18, -40], 'rgba(90,50,20,.25)', 5); });
    rr(c, -286, -684, 572, 98, 14, D); rr(c, -278, -678, 556, 86, 10, W); line(c, [-240, -656, 230, -658], 'rgba(90,50,20,.25)', 5);
    rr(c, -270, -12, 540, 20, 6, D);
    if (o.mark) { mark(c, -210, -380, -0.1); mark(c, 210, -380, 0.1); mark(c, 0, -634, 0); }
    const H = { left: [-210, -380], right: [210, -380], top: [0, -634] }[o.hi];
    if (H) { glow(c, H[0], H[1], 140, 'rgba(255,240,150,.7)'); twinkle(c, t, [[H[0] - 60, H[1] - 56, 24], [H[0] + 66, H[1] - 30, 18], [H[0] + 40, H[1] + 62, 20]], '#ffe14d'); }
  }, true);

  /* ---------- מצות, מרור ושולחן ליל היציאה ---------- */
  function matza(c, x, y, rx, ry) {
    ell(c, x, y + 8, rx, ry, '#b98236'); ell(c, x, y, rx, ry, '#f2d593');
    const r = rnd(Math.abs(Math.round(y * 7 + x)) + 3);
    for (let i = 0; i < 9; i++) ell(c, x + (r() - 0.5) * rx * 1.4, y + (r() - 0.5) * ry * 1.1, rx * 0.085, ry * 0.11, 'rgba(176,104,38,.75)');
    for (let k = -2; k <= 2; k++) line(c, [x + k * rx * 0.3, y - ry * 0.6, x + k * rx * 0.3, y + ry * 0.6], 'rgba(176,120,50,.25)', 3);
  }
  function stack(c, n) { for (let i = 0; i < n; i++) matza(c, (i % 2 ? 8 : -8), -36 - i * 26, 130, 40); }
  prop('matzot', 140, (c, o) => stack(c, o.n || 4));
  function lettuce(c, x, y, s) { [[-46, -26, -0.7], [46, -26, 0.7], [-22, -50, -0.3], [24, -52, 0.3], [0, -34, 0]].forEach((q, i) => { ell(c, x + q[0] * s, y + q[1] * s, 26 * s, 48 * s, i % 2 ? '#3f7f34' : '#5fae46', q[2]); line(c, [x, y, x + q[0] * s, y + (q[1] - 24) * s], '#cdeb9a', 4 * s); }); }
  prop('maror', 80, (c) => { lettuce(c, 0, -18, 1.1); ell(c, 0, -12, 84, 18, '#e8eef8'); ell(c, 0, -15, 66, 11, '#ffffff'); });
  prop('seder', 420, (c) => {
    [-330, 330].forEach(x => rr(c, x - 18, -170, 36, 170, 10, '#7a4a24'));
    rr(c, -430, -216, 860, 44, 16, '#a8692f'); P(c, 'M-410 -212 L410 -212 L384 -112 Q300 -84 220 -112 Q140 -84 60 -112 Q0 -84 -60 -112 Q-140 -84 -220 -112 Q-300 -84 -384 -112 Z', '#fff7e6'); line(c, [-396, -150, 396, -150], '#6aa9d8', 9);
    ell(c, -210, -218, 150, 22, '#c9d4e0'); c.save(); c.translate(-210, -206); c.scale(0.92, 0.92); stack(c, 3); c.restore();
    ell(c, 40, -220, 86, 16, '#c9d4e0'); c.save(); c.translate(40, -228); c.scale(0.9, 0.9); lettuce(c, 0, 0, 1); c.restore();
    ell(c, 250, -220, 130, 20, '#c9d4e0'); P(c, 'M158 -226 Q166 -318 250 -318 Q334 -318 342 -226 Z', '#c58b3c', '#8a5a28', 6); ell(c, 250, -324, 24, 14, '#8a5a28'); line(c, [190, -266, 216, -288, 250, -294], '#f2c87a', 7);
  });

  /* ---------- בצק בקערה. rise 0..1: כמה תפח ---------- */
  prop('batzek', 140, (c, o, t) => {
    const k = o.rise == null ? 1 : o.rise, h = 14 + k * 84 + Math.sin(t * 2) * 2 * k;
    ell(c, 0, -112, 150, 36, '#1f6aa8');
    P(c, `M-132 -110 C-134 ${-112 - h * 1.25} -40 ${-120 - h * 1.35} 6 ${-112 - h * 1.1} C70 ${-118 - h * 1.35} 136 ${-112 - h} 132 -110 C90 -84 -90 -84 -132 -110 Z`, '#f7e2b4', '#c99c5c', 6);
    if (k > 0.45) [[-58, -0.72], [44, -0.8], [6, -0.36]].forEach(p => ell(c, p[0], -112 + p[1] * h, 11, 7, '#e2bf82'));
    ell(c, -48, -108 - h * 0.62, 22, 10, 'rgba(255,255,255,.65)', -0.4);
    P(c, 'M-150 -112 C-132 -76 132 -76 150 -112 C140 -34 92 0 0 0 C-92 0 -140 -34 -150 -112 Z', '#2f86d6', '#1f6aa8', 6);
    line(c, [-112, -48, -76, -36, -40, -48, -4, -36, 32, -48, 68, -36, 108, -50], '#bfe3ff', 8);
  });
  /* צרור בצק בבד, לנשיאה על הכתף (מקור = תחתית הצרור) */
  prop('tzrur', 0, (c, o, t) => {
    const sw = Math.sin(t * 2.2) * 0.02; c.rotate(sw);
    P(c, 'M-24 -150 C-96 -122 -116 -40 -74 -10 C-30 14 46 12 82 -14 C116 -48 86 -124 24 -150 Z', '#e9ddc0', '#9a7a4a', 7);
    line(c, [-56, -116, -70, -40], '#c1483c', 13); line(c, [44, -126, 66, -36], '#c1483c', 13); line(c, [-12, -132, -6, -60], 'rgba(154,122,74,.5)', 6);
    P(c, 'M-16 -150 L-52 -196 Q-20 -200 -2 -166 Q16 -204 50 -190 L18 -150 Z', '#e9ddc0', '#9a7a4a', 6); ell(c, 1, -152, 30, 15, '#9a6a38');
  });

  /* ---------- כלי כסף, כלי זהב ובגדים ---------- */
  prop('kelim_kesef', 260, (c, o, t) => {
    const Au = '#f4c542', AuD = '#b8860b', Ag = '#dfe7ef', AgD = '#8c9bab';
    [['#8e6bc0', -46], ['#e8697d', -80], ['#2a9d8f', -114]].forEach(q => { rr(c, 92, q[1] - 2, 176, 40, 14, shade(q[0], -0.25)); rr(c, 96, q[1], 168, 30, 10, q[0]); line(c, [110, q[1] + 8, 250, q[1] + 8], '#ffd166', 5); });
    P(c, 'M-176 -10 C-236 -50 -228 -130 -188 -150 L-192 -190 L-112 -190 L-116 -150 C-76 -130 -68 -50 -128 -10 Z', Ag, AgD, 7); line(c, [-214, -110, -250, -140, -196, -168], AgD, 12); line(c, [-204, -72, -100, -72], AgD, 6); ell(c, -176, -116, 13, 30, '#fff', 0.3);
    P(c, 'M-58 -144 L58 -144 Q56 -76 12 -68 L12 -22 L44 -6 L-44 -6 L-12 -22 L-12 -68 Q-56 -76 -58 -144 Z', Au, AuD, 7); ell(c, 0, -144, 58, 13, '#ffe082'); [-24, 4, 30].forEach((x, i) => ell(c, x, -108, 9, 9, ['#c0392b', '#3b6fd0', '#2a9d8f'][i]));
    ell(c, 66, -24, 54, 20, AuD); ell(c, 66, -30, 54, 18, Au); ell(c, 66, -32, 34, 10, '#ffe082');
    twinkle(c, t, [[-214, -196, 20], [34, -180, 22], [118, -150, 15]], '#fff3a8');
  });

  /* ---------- מקל הליכה ותיק גב ---------- */
  prop('makel', 40, (c) => {
    line(c, [6, -6, -4, -200, 4, -420], '#6e4526', 24); line(c, [6, -6, -4, -200, 4, -420], '#a8742f', 16);
    line(c, [4, -420, 8, -470, 52, -474, 62, -438], '#6e4526', 24); line(c, [4, -420, 8, -470, 52, -474, 62, -438], '#a8742f', 16);
    [-330, -308, -286].forEach(y => line(c, [-14, y, 14, y - 6], '#e8433f', 8));
  });
  prop('tik', 90, (c) => {
    line(c, [-44, -150, -40, -206, 40, -206, 44, -150], '#7a3a22', 15);
    rr(c, -92, -176, 184, 176, 54, '#a8462f'); rr(c, -84, -170, 168, 164, 48, '#e0663f'); rr(c, -62, -88, 124, 74, 24, '#c1483c'); line(c, [-44, -70, 44, -70], '#ffd166', 7); ell(c, 0, -70, 10, 10, '#ffd166');
    ell(c, -40, -138, 20, 12, 'rgba(255,255,255,.3)', -0.6);
  });

  /* ציור "פסח": שלושה בתים עם סימן על הפתח, וקשתות דילוג מעליהם (בלי שום דמות) */
  function pesachDrawing(c) {
    text(c, 'פסח', 0, -236, 62, '#c1483c');
    c.save(); c.setLineDash([13, 11]);
    [-100, 0, 100].forEach(x => { c.beginPath(); c.moveTo(x - 50, -112); c.quadraticCurveTo(x, -236, x + 50, -112); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#2c6fbb'; c.stroke(); });
    c.restore();
    line(c, [130, -126, 150, -112, 154, -138], '#2c6fbb', 8);
    [-100, 0, 100].forEach(x => {
      rr(c, x - 35, -108, 70, 88, 4, '#f0d9a8'); poly(c, [[x - 43, -104], [x, -142], [x + 43, -104]], '#b5603a');
      rr(c, x - 17, -76, 34, 56, 3, '#8a5a34');
      [[x - 20, -74, x - 20, -52], [x + 20, -74, x + 20, -52], [x - 13, -83, x + 13, -83]].forEach(q => line(c, q, '#e8433f', 6));
    });
    line(c, [-156, -18, 156, -18], '#5fae46', 8);
    [[-150, -272], [150, -272]].forEach(p => ell(c, p[0], p[1], 15, 15, '#e8433f'));
  }

  /* ---------- ציור של מצה מהגן ---------- */
  prop('tziur_matza', 0, (c, o) => {
    if (o.y < 0) { const h = -o.y / (o.s || 1); line(c, [-120, -20, -168, h], '#8a5a34', 18); line(c, [120, -20, 168, h], '#8a5a34', 18); line(c, [-150, -6, 150, -6], '#8a5a34', 18); }
    c.rotate(-0.04);
    rr(c, -172, -282, 344, 282, 8, '#c9b98f'); rr(c, -166, -278, 332, 270, 6, '#ffffff');
    if (o.ver === 'pesach') { pesachDrawing(c); return; }
    matza(c, 0, -136, 118, 80);
    [[-28, -150], [28, -150]].forEach(p => ell(c, p[0], p[1], 9, 11, INK)); line(c, [-34, -114, 0, -96, 34, -114], INK, 7);
    text(c, 'מצה', 0, -244, 54, '#2c6fbb');
    ell(c, -128, -232, 20, 20, '#ffd23f'); line(c, [-140, -34, -100, -26, -60, -38, -20, -26], '#5fae46', 8); star5(c, 126, -46, 22, '#e8697d');
    [[-150, -272], [150, -272]].forEach(p => ell(c, p[0], p[1], 15, 15, '#e8433f'));
  }, true);

  /* ---------- רקעים ---------- */
  const floorY = -50;
  const fillV = (c, V, stops) => { c.fillStyle = lin(c, 0, V.t, 0, 0, stops); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t); };
  function house(c, x, w, h, wall, roof, lit, t) {
    rr(c, x - w / 2, floorY - h, w, h, 8, wall); rr(c, x - w / 2 - 14, floorY - h - 22, w + 28, 30, 9, roof);
    rr(c, x - 36, floorY - 140, 72, 140, 34, lit ? '#8a5a34' : '#161440'); ell(c, x + 20, floorY - 66, 6, 6, lit ? '#f1c232' : '#35306a');
    [-1, 1].forEach(s => {
      const wx = x + s * w * 0.3;
      if (lit) glow(c, wx, floorY - h + 68, 90 + Math.sin(t * 2 + wx) * 6, 'rgba(255,205,90,.75)');
      rr(c, wx - 24, floorY - h + 40, 48, 56, 22, lit ? '#ffe07a' : '#1a1748'); line(c, [wx, floorY - h + 42, wx, floorY - h + 94], lit ? '#8a5a34' : '#35306a', 5);
    });
  }
  const HOUSES = [[-760, 250, 300], [-390, 210, 240], [380, 230, 260], [730, 260, 320]];
  /* מצרים בחושך: צלליות רכות, כחול-סגול עמוק */
  A.BG.mitzrayim_choshech = {
    back(c, V) {
      fillV(c, V, [[0, '#17123f'], [1, '#3b3277']]);
      poly(c, [[-820, -60], [-540, -440], [-260, -60]], '#2c2565'); poly(c, [[-420, -60], [-220, -320], [-20, -60]], '#332b70');
    },
    mid(c, V, t) {
      c.fillStyle = '#2a2460'; c.fillRect(V.l, floorY, V.r - V.l, V.b - floorY);
      HOUSES.forEach(q => house(c, q[0], q[1], q[2], '#3a3178', '#2c2565', false, t));
    },
    front(c, V, t) { for (let i = 0; i < 7; i++) { const x = V.l + ((i * 390 + t * 14) % (V.r - V.l + 500)) - 250; ell(c, x, -260 + (i % 3) * 130, 280, 66, 'rgba(70,56,130,.22)'); } }
  };
  /* שכונת בני ישראל בלילה: בחלונות אור */
  A.BG.goshen_layla = {
    back(c, V, t) {
      fillV(c, V, [[0, '#101953'], [1, '#58519c']]);
      const r = rnd(6); for (let i = 0; i < 90; i++) { const x = V.l + r() * (V.r - V.l), y = V.t + r() * (-260 - V.t); c.save(); c.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 2 + i); ell(c, x, y, 3.5, 3.5, '#fff'); c.restore(); }
      ell(c, -500, -90, 760, 230, '#36406e'); ell(c, 640, -70, 720, 200, '#2f3862');
    },
    mid(c, V, t) {
      c.fillStyle = '#8a7290'; c.fillRect(V.l, floorY, V.r - V.l, V.b - floorY);
      HOUSES.forEach((q, i) => house(c, q[0], q[1], q[2], ['#c9a882', '#b99672', '#d2b28a', '#bf9d76'][i], '#8a5a48', true, t));
      P(c, `M-90 ${floorY} L90 ${floorY} L260 ${V.b} L-260 ${V.b} Z`, '#a58aa0');
    },
    front() {}
  };
  /* בית מואר בזמן החושך: בפנים אור חם, בחלון לילה כהה */
  A.BG.bayit_or = {
    back(c, V, t) {
      fillV(c, V, [[0, '#e8a94f'], [1, '#ffe3a6']]);
      for (let y = -40, j = 0; y > V.t; y -= 74, j++) { line(c, [V.l, y, V.r, y], 'rgba(150,90,30,.2)', 4); for (let x = Math.floor(V.l / 170) * 170 + (j % 2) * 85; x < V.r; x += 170) line(c, [x, y, x, y - 74], 'rgba(150,90,30,.2)', 4); }
      A.windowArch(c, -560, -330, 210, 300, [[0, '#14103a'], [1, '#2e2866']], t, false, false);
      rr(c, 420, -520, 300, 22, 8, '#8a5a34');
      c.save(); c.translate(565, -520); c.scale(0.9, 0.9); A.EXTRA.menora_ktana(c, { x: 0, y: 0, t }); c.restore();
      glow(c, 0, -460, 800, 'rgba(255,244,190,.55)');
    },
    mid(c, V) { c.fillStyle = '#b57c48'; c.fillRect(V.l, -30, V.r - V.l, V.b + 30); rr(c, -620, -14, 1240, 96, 44, '#c1583f'); rr(c, -570, 0, 1140, 68, 34, '#e08a58'); },
    front() {}
  };
  /* בית בליל ט"ו: כמו bayit_layla, עם לבנה מלאה בחלון */
  A.BG.bayit_pesach = Object.assign({}, A.BG.bayit_layla, {
    back(c, V, t) {
      A.BG.bayit_layla.back(c, V, t);
      /* גדול ומוסט מעט: מכסה את כל הסהר ואת העיגול הכהה של החלון */
      c.save(); c.translate(-479, -519); moon(c, 55, 'male', t); c.restore();
      line(c, [-520, -600, -520, -330], '#6e4526', 12);
    }
  });
  /* ארמון בליל ט"ו: כמו armon_layla, עם לבנה מלאה בפתח (אחרי שכבת ההחשכה) */
  A.BG.armon_pesach = Object.assign({}, A.BG.armon_layla, {
    mid(c, V, t) {
      A.BG.armon_layla.mid(c, V, t);
      c.save(); c.translate(188, -485); moon(c, 56, 'male', t); c.restore();
    }
  });
  /* שמי לילה פתוחים בלי לבנה (את הלבנה שמים עם levana) */
  A.BG.shamayim_layla = {
    back(c, V, t) {
      fillV(c, V, [[0, '#070b2e'], [0.65, '#1c2a6e'], [1, '#6b4a9a']]);
      const r = rnd(33); for (let i = 0; i < 170; i++) { const x = V.l + r() * (V.r - V.l), y = V.t + r() * (-200 - V.t), q = 1.4 + r() * 3; c.save(); c.globalAlpha *= 0.55 + 0.45 * Math.sin(t * (1 + r() * 2) + i); if (q > 3.8) star5(c, x, y, q * 3, '#fff3c4'); else ell(c, x, y, q, q, '#fff'); c.restore(); }
    },
    mid(c, V) { ell(c, -560, 90, 820, 250, '#2f3a5e'); ell(c, 600, 110, 800, 240, '#3a4a6a'); c.fillStyle = '#3a4a6a'; c.fillRect(V.l, 30, V.r - V.l, V.b - 30); },
    front() {}
  };
})();
