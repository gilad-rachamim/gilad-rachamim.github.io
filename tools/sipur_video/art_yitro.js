/* art_yitro.js – תוספות ציור לפרשת יתרו: הר, נשר עם גוזלים. נטען אחרי art_vaera.js ולפני engine.js.
   מקור = תחתית במרכז. har: {w, h, col, grass, flowers}; nesher: {s}; shofar: {s, waves:0 בלי גלי קול}.
   רישום דרך prop(...) כדי ש-plan.py יזהה את האביזרים. */
'use strict';
(function () {
  const A = window.ART, TAU = Math.PI * 2, INK = '#3a2417';
  const { ell, line, P, rnd } = A;
  A.EXTRA = A.EXTRA || {};
  function prop(name, draw) { A.EXTRA[name] = draw; }
  prop('har', (c, o) => {
    const s = o.s || 1, w = o.w || 700, h = o.h || 450, col = o.col || '#b98a5a';
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    P(c, `M${-w / 2} 0 C${-w * 0.3} ${-h * 0.25} ${-w * 0.2} ${-h} 0 ${-h} C${w * 0.2} ${-h} ${w * 0.3} ${-h * 0.25} ${w / 2} 0 Z`, col, INK, 7);
    if (o.grass !== 0) P(c, `M${-w * 0.36} ${-h * 0.2} Q${-w * 0.18} ${-h * 0.34} 0 ${-h * 0.2} Q${w * 0.18} ${-h * 0.08} ${w * 0.36} ${-h * 0.2} L${w / 2} 0 L${-w / 2} 0 Z`, '#8ab85c', INK, 5);
    if (o.flowers) {
      const r = rnd(o.flowers);
      for (let i = 0; i < 16; i++) {
        const y = -h * (0.04 + r() * 0.78), half = w * 0.5 * (1 + y / h) * 0.55, x = (r() * 2 - 1) * half;
        for (let k = 0; k < 5; k++) ell(c, x + Math.cos(k * TAU / 5) * 13, y + Math.sin(k * TAU / 5) * 13, 10, 10, i % 2 ? '#ff8fb1' : '#fff4a8');
        ell(c, x, y, 8, 8, '#e9861d');
      }
    }
    c.restore();
  });
  prop('nesher', (c, o) => {
    const s = o.s || 1, t = o.t || 0, flap = Math.sin(t * 2) * 14;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    if (o.stand) { /* עומד על הקרקע בכנפיים מקופלות, הגוזלים לידו */
      ell(c, 0, 72, 270, 24, 'rgba(0,0,0,.18)');
      [-32, 32].forEach(x => { line(c, [x, -10, x, 66], '#e9961d', 18); [-26, 0, 26].forEach(f => line(c, [x, 62, x + f, 76], '#e9961d', 10)); });
      P(c, 'M-45 -10 L-25 45 L0 20 L25 45 L45 -10 Z', '#6b4226', INK, 6);
      ell(c, 0, -65, 92, 92, '#8a5a34');
      [-1, 1].forEach(d => P(c, `M${d * 55} -130 C${d * 125} -105 ${d * 115} -10 ${d * 70} 35 L${d * 62} 5 L${d * 42} 15 C${d * 45} -40 ${d * 40} -95 ${d * 55} -130 Z`, '#6b4226', INK, 6));
      ell(c, 0, -170, 62, 58, '#fdf6e6');
      P(c, 'M-20 -165 Q0 -177 20 -165 Q18 -133 0 -117 Q-2 -135 -20 -165 Z', '#f1b32b', INK, 5);
      [-26, 26].forEach(x => { ell(c, x, -187, 8, 10, INK); ell(c, x + 3, -191, 3, 3, '#fff'); });
      [-215, 150, 235].forEach(x => {
        ell(c, x, 34, 46, 40, '#ffe08a'); ell(c, x, -10, 34, 32, '#ffe08a');
        [-12, 12].forEach(e => ell(c, x + e, -16, 5, 6, INK));
        P(c, `M${x - 10} -6 L${x + 10} -6 L${x} 10 Z`, '#f1902b', INK, 3);
      });
      c.restore(); return;
    }
    [-1, 1].forEach(d => {
      P(c, `M${d * 40} -90 C${d * 160} ${-230 - flap} ${d * 330} ${-230 - flap} ${d * 470} ${-190 - flap} L${d * 420} ${-150 - flap} L${d * 450} ${-120 - flap} L${d * 370} -105 L${d * 385} -70 C${d * 260} -40 ${d * 140} -30 ${d * 40} -40 Z`, '#8a5a34', INK, 7);
    });
    P(c, 'M-60 -10 L-30 60 L0 30 L30 60 L60 -10 Z', '#6b4226', INK, 6);
    ell(c, 0, -60, 90, 80, '#8a5a34');
    ell(c, 0, -165, 62, 58, '#fdf6e6');
    P(c, 'M-20 -160 Q0 -172 20 -160 Q18 -128 0 -112 Q-2 -130 -20 -160 Z', '#f1b32b', INK, 5);
    [-26, 26].forEach(x => { ell(c, x, -182, 8, 10, INK); ell(c, x + 3, -186, 3, 3, '#fff'); });
    // גוזלים על הגב ועל הכנפיים
    [[-230, -185], [-125, -175], [150, -180]].forEach(([x, y], i) => {
      const b = y - Math.abs(Math.sin(t * 3 + i)) * 6;
      ell(c, x, b, 46, 40, '#ffe08a'); ell(c, x, b - 44, 34, 32, '#ffe08a');
      [-12, 12].forEach(e => ell(c, x + e, b - 50, 5, 6, INK));
      P(c, `M${x - 10} ${b - 40} L${x + 10} ${b - 40} L${x} ${b - 24} Z`, '#f1902b', INK, 3);
    });
    c.restore();
  });
  /* ציפור אחרת (לא נשר) שמחזיקה את הגוזלים ברגליים, מתחת לגוף */
  prop('tzipor', (c, o) => {
    const s = o.s || 1, t = o.t || 0, flap = Math.sin(t * 3) * 18;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    [-1, 1].forEach(d => {
      P(c, `M${d * 40} -110 C${d * 120} ${-240 - flap} ${d * 230} ${-240 - flap} ${d * 330} ${-200 - flap} C${d * 260} -110 ${d * 150} -50 ${d * 40} -50 Z`, '#6f8fb0', INK, 7);
    });
    [-1, 1].forEach(d => {
      line(c, [d * 35, -10, d * 75, 60], '#e9961d', 16);
      const x = d * 80, b = 140 + Math.sin(t * 3 + d) * 5;
      ell(c, x, b, 46, 40, '#ffe08a'); ell(c, x, b - 44, 34, 32, '#ffe08a');
      [-12, 12].forEach(e => ell(c, x + e, b - 50, 5, 6, INK));
      P(c, `M${x - 10} ${b - 40} L${x + 10} ${b - 40} L${x} ${b - 24} Z`, '#f1902b', INK, 3);
      [-22, 0, 22].forEach(f => line(c, [d * 75, 58, x + f, b - 66], '#e9961d', 10));
    });
    ell(c, 0, -75, 78, 82, '#6f8fb0');
    ell(c, 0, -45, 44, 46, '#dbe7f2');
    ell(c, 0, -170, 52, 50, '#6f8fb0');
    P(c, 'M-18 -165 L18 -165 L0 -136 Z', '#f1b32b', INK, 5);
    [-20, 20].forEach(x => { ell(c, x, -184, 8, 10, INK); ell(c, x + 3, -188, 3, 3, '#fff'); });
    c.restore();
  });
  /* שופר (קרן איל) וגלי קול קטנים בפתחו */
  prop('shofar', (c, o) => {
    const s = o.s || 1, t = o.t || 0;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (o.face || 1), s);
    P(c, 'M-210 -150 C-150 -20 40 10 150 -60 C190 -86 215 -130 220 -190 L130 -215 C125 -170 100 -135 60 -118 C-20 -85 -110 -105 -180 -165 Z', '#d9a860', INK, 8);
    ell(c, 175, -203, 50, 22, '#7a4c24');
    line(c, [-168, -142, -140, -105], '#a9763c', 9); line(c, [-105, -105, -90, -60], '#a9763c', 9); line(c, [-25, -90, -20, -40], '#a9763c', 9);
    line(c, [-212, -152, -182, -168], '#7a4c24', 18);
    if (o.waves !== 0) for (let i = 0; i < 3; i++) {
      const r = 55 + i * 48 + (t * 40) % 48;
      c.beginPath(); c.arc(185, -215, r, -Math.PI * 0.72, -Math.PI * 0.12);
      c.strokeStyle = 'rgba(255,255,255,' + (0.95 - i * 0.25) + ')'; c.lineWidth = 12; c.lineCap = 'round'; c.stroke();
    }
    c.restore();
  });
  /* מלך (לא מצרי): דמות עם גלימה וכתר שיושב על הראש */
  Object.assign(A.CAST, {
    melech_guf: { h: 1.04, robe: true, top: '#5b4b9a', sash: '#f1c232', skin: '#e6ad80', hair: '#4a2c18', beard: 'long', hat: 'keffiyeh', cloth: '#f4ead3', band: '#7a3d22', collarGold: true, cape: '#b8323a' }
  });
  prop('melech', (c, o) => {
    A.person(c, 'melech_guf', o);
    const k = (o.s || 1) * A.CAST.melech_guf.h;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(k, k);
    P(c, 'M-62 -494 L-74 -584 L-36 -544 L0 -600 L36 -544 L74 -584 L62 -494 Q0 -520 -62 -494 Z', '#f1c232', INK, 6);
    [[-30, -522, '#3f8fd2'], [0, -528, '#d7263d'], [30, -522, '#3f8fd2']].forEach(a => ell(c, a[0], a[1], 9, 9, a[2]));
    c.restore();
  });
  /* פיהוק של התינוק: אותם x, y, s של התינוק */
  prop('pihuk', (c, o) => {
    const s = o.s || 1, t = o.t || 0, w = 13 + Math.sin(t * 3) * 2;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s); c.rotate(Math.sin(t * 1.3) * 0.03);
    ell(c, -56, 12, w + 2, w + 5, '#4a1210'); ell(c, -56, 12, w, w + 3, '#8c2420'); ell(c, -56, 20, w * 0.55, 6, '#f0707e');
    c.restore();
  });
  /* גלי קול סביב פסגת ההר (x, y = הפסגה) */
  prop('kol', (c, o) => {
    const s = o.s || 1, t = o.t || 0;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    for (let i = 0; i < 3; i++) {
      const r = 260 + i * 70 + (t * 46) % 70;
      [[-1.22, -0.78], [-0.22, 0.22]].forEach(a => { c.beginPath(); c.arc(0, 0, r, Math.PI * a[0], Math.PI * a[1]); c.strokeStyle = 'rgba(255,244,200,' + (0.9 - i * 0.24) + ')'; c.lineWidth = 16; c.lineCap = 'round'; c.stroke(); });
    }
    c.restore();
  });
  /* ארמון שאינו מצרי: קיר אבן, שני חלונות קשת אל גבעות ושטיח אדום */
  A.BG.armon_melech = {
    back(c, V) {
      c.fillStyle = A.lin(c, 0, V.t, 0, 0, [[0, '#8d6f9e'], [1, '#e8cfa8']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      for (let y = -120; y > V.t; y -= 96) line(c, [V.l, y, V.r, y], 'rgba(80,50,70,.18)', 4);
      [-430, 430].forEach(x => {
        P(c, `M${x - 150} -200 L${x - 150} -520 Q${x - 150} -690 ${x} -690 Q${x + 150} -690 ${x + 150} -520 L${x + 150} -200 Z`, '#8fc9ee', '#7a4c24', 18);
        ell(c, x, -230, 130, 70, '#7ea65c'); c.fillStyle = '#7ea65c'; c.fillRect(x - 140, -230, 280, 30);
      });
      [-170, 170].forEach(x => { A.rr(c, x - 28, -760, 56, 700, 14, '#f2e2bb'); A.rr(c, x - 46, -780, 92, 40, 8, '#f1c232'); });
    },
    mid(c, V) {
      c.fillStyle = '#b98a5a'; c.fillRect(V.l, -80, V.r - V.l, V.b + 80);
      P(c, `M-150 -80 L150 -80 L360 ${V.b} L-360 ${V.b} Z`, '#a4303a', '#f1c232', 10);
    },
    front() {}
  };
  /* כרית (מוחזקת בידיים: x, y = מרכז הכרית) */
  prop('karit', (c, o) => {
    const s = o.s || 1;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    /* כרית תפוחה: פינות עם גדילים, כפתור במרכז וקפלים – בלי קווים מקבילים (נראה כמו דף) */
    [[-112, -74], [112, -74], [-112, 74], [112, 74]].forEach(p => { line(c, [p[0] * 0.9, p[1] * 0.9, p[0] * 1.13, p[1] * 1.2], '#f1c232', 12); ell(c, p[0] * 1.13, p[1] * 1.2, 10, 10, '#f1c232'); });
    P(c, 'M-105 -70 C-55 -58 -35 -92 0 -92 C35 -92 55 -58 105 -70 C90 -30 118 -25 118 0 C118 25 90 30 105 70 C55 58 35 92 0 92 C-35 92 -55 58 -105 70 C-90 30 -118 25 -118 0 C-118 -25 -90 -30 -105 -70 Z', '#8fd0b0', INK, 7);
    ell(c, -30, -40, 44, 24, 'rgba(255,255,255,.35)', -0.4);
    [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * TAU / 6 + 0.5; line(c, [Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 52, Math.sin(a) * 46], '#4f9c7c', 7); });
    ell(c, 0, 0, 20, 20, '#f1c232');
    c.restore();
  });
  /* שור: חום כהה, קרניים גדולות וטבעת באף, בלי עטין (מקור = בין הרגליים) */
  prop('shor', (c, o) => {
    const s = o.s || 1, W = '#8a532f', B = '#6b3d22', D = '#2f1c12', H = '#f3e4bb';
    const box = (x, y, w, h, col) => { c.beginPath(); c.roundRect(x, y, w, h, 7); c.fillStyle = col; c.fill(); };
    const sw = Math.sin((o.t || 0) * 2) * 10;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    line(c, [-148, -170, -196, -140, -188 + sw, -70], B, 12); ell(c, -188 + sw, -60, 14, 22, D);
    [-110, -68, 24, 70].forEach(x => { line(c, [x, -100, x, -18], B, 36); box(x - 20, -22, 40, 22, D); });
    ell(c, -30, -138, 140, 82, W); ell(c, 26, -188, 78, 60, W);
    [-1, 1].forEach(d => { ell(c, 92 + d * 76, -206, 30, 15, B, d * 0.3);
      P(c, `M${92 + d * 38} -260 C${92 + d * 112} -262 ${92 + d * 128} -300 ${92 + d * 112} -338 C${92 + d * 94} -302 ${92 + d * 70} -292 ${92 + d * 30} -288 Z`, H, INK, 6); });
    ell(c, 92, -200, 74, 78, W); ell(c, 92, -266, 34, 18, D);
    ell(c, 92, -152, 68, 44, '#d9a77c'); ell(c, 68, -160, 8, 11, D); ell(c, 116, -160, 8, 11, D);
    c.beginPath(); c.arc(92, -137, 22, 0, Math.PI); c.strokeStyle = '#f1c232'; c.lineWidth = 8; c.stroke();
    [66, 118].forEach(x => { ell(c, x, -218, 12, 13, '#fff'); ell(c, x, -216, 7, 9, D); ell(c, x + 3, -220, 3, 3, '#fff'); });
    line(c, [52, -240, 78, -232], D, 8); line(c, [132, -240, 106, -232], D, 8);
    c.restore();
  });
  /* ים שקט וחוף, בלי מבנים */
  A.BG.yam = {
    back(c, V) {
      c.fillStyle = A.lin(c, 0, V.t, 0, -210, A.DAYSKY); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      A.glow(c, 380, -620, 300, 'rgba(255,230,150,.75)'); ell(c, 380, -620, 80, 80, '#fff0bd');
    },
    mid(c, V) {
      c.fillStyle = A.lin(c, 0, -360, 0, V.b, [[0, '#6fc0c9'], [1, '#1f6f8c']]); c.fillRect(V.l, -360, V.r - V.l, V.b + 360);
      const r = rnd(23); for (let i = 0; i < 70; i++) { const x = V.l + r() * (V.r - V.l), y = -330 + r() * 420; line(c, [x, y, x + 30 + r() * 60, y], 'rgba(255,255,255,.45)', 4); }
      P(c, `M${V.l} -40 Q0 -90 ${V.r} -30 L${V.r} ${V.b} L${V.l} ${V.b} Z`, '#f0d9a8');
    },
    front() {}
  };
  /* דמות יושבת על כיסא (ל-art.js אין ישיבה): ראש וגוף עליון, ברכיים ורגליים, והמטה לצד הכיסא */
  prop('moshe_yoshev', (c, o) => {
    const s = o.s || 1, x = o.x || 0, y = o.y || 0, who = o.who || 'moshe', k = A.CAST[who];
    const box = (bx, by, w, h, r, col) => { c.beginPath(); c.roundRect(bx, by, w, h, r); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); };
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 4, 185, 22, 'rgba(0,0,0,.2)');
    box(-165, -400, 30, 400, 10, '#7a4a24'); box(135, -400, 30, 400, 10, '#7a4a24');
    box(-165, -385, 330, 40, 14, '#a8692f'); box(-180, -130, 360, 36, 12, '#8a5a34');
    c.save(); c.beginPath(); c.rect(-600, -900, 1200, 795); c.clip();
    A.person(c, who, Object.assign({}, o, { k: who, x: 0, y: 62, s: 1, hold: undefined }));
    c.restore();
    [-70, 70].forEach(lx => { box(lx - 34, -75, 68, 70, 14, k.top); ell(c, lx, -4, 44, 18, '#6b4122'); });
    box(-128, -128, 256, 68, 30, k.top);
    [-58, 58].forEach(kx => { /* ציציות כמו אצל עומד (art.js) */
      P(c, `M${kx - 17} -122 L${kx + 17} -122 L${kx + 13} -96 L${kx - 13} -96 Z`, '#fffdf6', '#8fa9d6', 3);
      for (let q = 0; q < 4; q++) { const d = (q - 1.5) * 6, pts = [kx + d, -98, kx + d * 1.2, -76, kx + d * 1.4, -54, kx + d * 1.6, -34]; line(c, pts, '#2a5f9e', 7); line(c, pts, q === 1 ? '#bcd6ff' : '#ffffff', 4); }
    });
    line(c, [-205, 0, -205, -520], '#6b4122', 17); ell(c, -205, -526, 21, 21, '#f1c232');
    c.restore();
    if (window.FACES) { const T = c.getTransform(), p = [x, y + (62 - 402 * k.h) * s, 92 * k.h * s]; window.FACES.push({ k: who, x: T.a * p[0] + T.c * p[1] + T.e, y: T.b * p[0] + T.d * p[1] + T.f, r: p[2] * T.a }); }
  });
  /* בקבוק של תינוק */
  prop('bakbuk', (c, o) => {
    const s = o.s || 1;
    c.save(); c.translate(o.x || 0, o.y || 0); c.rotate(o.rot || 0); c.scale(s, s);
    const box = (bx, by, w, h, r, col) => { c.beginPath(); c.roundRect(bx, by, w, h, r); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); };
    ell(c, 0, -66, 14, 24, '#e9a15b');
    box(-34, -30, 68, 128, 24, '#eef8ff'); box(-28, 16, 56, 76, 18, '#fff4c9'); box(-30, -54, 60, 28, 10, '#4fb8f5');
    [34, 52, 70].forEach(ly => line(c, [4, ly, 24, ly], INK, 4));
    c.restore();
  });
})();
