/* art.js – ציור מקורי לסרטוני "אבא מספר": דמויות (rig), רקעים בשלוש שכבות ואביזרים.
   הכול Canvas2D + נתיבי SVG. אין קבצים חיצוניים. יחידות עולם: הרצפה y=0, מבוגר בגובה ~520. */
'use strict';
(function () {
  const TAU = Math.PI * 2;
  const INK = '#3a2417';

  /* ---------- עזרי ציור ---------- */
  function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function fill(c, col) { c.fillStyle = col; c.fill(); }
  function ell(c, x, y, rx, ry, col, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); fill(c, col); }
  function rr(c, x, y, w, h, r, col) { c.beginPath(); c.roundRect(x, y, w, h, r); fill(c, col); }
  function P(c, d, col, stroke, lw) { const p = new Path2D(d); if (col) { c.fillStyle = col; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); } }
  function poly(c, pts, col) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); fill(c, col); }
  function line(c, pts, col, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length === 4) c.lineTo(pts[2], pts[3]); else if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function glow(c, x, y, r, col, a) { c.save(); c.globalAlpha *= a == null ? 1 : a; c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }

  /* ---------- דמויות ---------- */
  const SKIN = '#f2c29a';
  const CAST = {
    abba:    { h: 1.00, robe: false, top: '#2f7d86', pants: '#33415c', skin: SKIN, hair: '#5a3620', beard: 'short', hat: 'kippa', kippa: '#24315e', collar: '#f6efe2', strings: true },
    ima:     { h: 0.97, robe: true, top: '#8e4a7d', skin: '#f4c8a4', hair: '#6b3f26', hat: 'mitpachat', cloth: '#1f9e8f', lashes: true },
    yoav:    { h: 0.66, robe: false, top: '#f4f1e8', pants: '#3d5a80', skin: SKIN, hair: '#7a4a28', hat: 'kippa', kippa: '#2d6a4f', tzitzit: true, pajama: '#6aa9d8', kid: true },
    shira:   { h: 0.60, robe: true, top: '#e8697d', skin: '#f6c9a2', hair: '#8a4b22', hat: 'pony', bow: '#ffd166', lashes: true, kid: true, pajama: '#b48ade' },
    yaakov:  { h: 1.00, robe: true, top: '#7d5a9e', sash: '#e0b050', skin: '#e9b48a', hair: '#e9e6df', beard: 'long', hat: 'keffiyeh', cloth: '#f4ead3', band: '#8a5a2b', tzit: true, kip: '#2d6a4f' },
    yosef:   { h: 1.02, robe: true, top: '#fbf6e9', sash: '#d9a21b', skin: '#e8b185', hair: '#3b2314', beard: 'trim', hat: 'nemes', cloth: '#2c6fbb', band: '#f1c232', collarGold: true, cape: '#b8323a', tzit: true },
    yehuda:  { h: 1.04, robe: true, top: '#a2543a', sash: '#3d5a80', skin: '#dfa578', hair: '#2f1c10', beard: 'short', hat: 'keffiyeh', cloth: '#d8c49a', band: '#6b2d1a', tzit: true, kip: '#2d6a4f' },
    ach:     { h: 0.98, robe: true, top: '#5f8a52', sash: '#c9893a', skin: '#e6ad80', hair: '#4a2c18', beard: 'short', hat: 'keffiyeh', cloth: '#e9dcc0', band: '#40513b', tzit: true, kip: '#2d6a4f' },
    roeh:     { h: 0.98, robe: true, top: '#5f8a52', sash: '#c9893a', skin: '#e6ad80', hair: '#4a2c18', beard: 'short', hat: 'keffiyeh', cloth: '#e9dcc0', band: '#40513b' },
    roeh2:    { h: 1.02, robe: true, top: '#3f6c8f', sash: '#d8a13a', skin: '#dfa578', hair: '#d9d4cc', beard: 'long', hat: 'keffiyeh', cloth: '#f1e6cc', band: '#7a3d22' },
    ach2:    { h: 1.02, robe: true, top: '#3f6c8f', sash: '#d8a13a', skin: '#dfa578', hair: '#d9d4cc', beard: 'long', hat: 'keffiyeh', cloth: '#f1e6cc', band: '#7a3d22', tzit: true, kip: '#2d6a4f' },
    ach3:    { h: 0.95, robe: true, top: '#c78a2e', sash: '#4f6d3a', skin: '#e9b48a', hair: '#6b3f26', beard: 'short', hat: 'keffiyeh', cloth: '#b9d3c8', band: '#2d5a4a', tzit: true, kip: '#2d6a4f' },
    eved:    { h: 0.96, robe: true, top: '#e9dfc4', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', hat: 'egypt' },
    memune:  { h: 0.96, robe: true, top: '#e9dfc4', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', hat: 'keffiyeh', cloth: '#f7f4ea', band: '#2a9d8f', tzit: true, kip: '#2d6a4f' },
    paro:    { h: 1.04, robe: true, top: '#f7f0da', sash: '#1d6fa5', skin: '#cf9668', hair: '#1f140c', beard: 'paro', hat: 'crown', collarGold: true, cape: '#6d3aa0' },
    saba:    { h: 0.96, robe: false, top: '#7a6a58', pants: '#3b3b46', skin: SKIN, hair: '#e6e2da', beard: 'long', hat: 'kippa', kippa: '#222', collar: '#fff', strings: true },
    savta:   { h: 0.92, robe: true, top: '#4f7aa8', skin: '#f2c6a4', hair: '#d9d4cc', hat: 'mitpachat', cloth: '#a5c4b4', lashes: true },
    yocheved: { h: 0.97, robe: true, top: '#3f7a6a', sash: '#c9893a', skin: '#e9b48a', hair: '#4a2c18', hat: 'mitpachat', cloth: '#b5485f', lashes: true },
    miriam:  { h: 0.66, robe: true, top: '#d9803a', sash: '#3d5a80', skin: '#e9b48a', hair: '#4a2c18', hat: 'pony', bow: '#2a9d8f', lashes: true, kid: true },
    shifra:  { h: 0.95, robe: true, top: '#c9893a', sash: '#2d5a4a', skin: '#e9b48a', hair: '#4a2c18', hat: 'mitpachat', cloth: '#d96c3b', lashes: true },
    puah:    { h: 0.93, robe: true, top: '#4f8f7a', sash: '#a2543a', skin: '#dfa578', hair: '#2f1c10', hat: 'mitpachat', cloth: '#6aa9d8', lashes: true },
    shomer:  { h: 1.06, robe: true, top: '#e9dfc4', sash: '#a4303a', skin: '#c98e62', hair: '#1f140c', hat: 'egypt' },
    yoetz:   { h: 0.98, robe: true, top: '#6b4f9e', sash: '#f1c232', skin: '#cf9668', hair: '#1f140c', beard: 'trim', hat: 'nemes', cloth: '#efe6cc', band: '#2c6fbb', collarGold: true },
    batpharo: { h: 0.97, robe: true, top: '#f2e7c9', sash: '#1d6fa5', skin: '#d9a070', hair: '#1f140c', hat: 'nemes', cloth: '#f7f0da', band: '#1d6fa5', collarGold: true, lashes: true },
    moshe:   { h: 1.02, robe: true, top: '#b88a4a', sash: '#5a3a1c', skin: '#e0a679', hair: '#3b2314', beard: 'short', hat: 'keffiyeh', cloth: '#efe3c4', band: '#6b4a2a', tzit: true, kip: '#2d6a4f' },
    moshek:  { h: 0.64, robe: true, top: '#e9d8a8', sash: '#a2543a', skin: '#e0a679', hair: '#3b2314', hat: 'kippa', kippa: '#2d6a4f', kid: true, tzit: true },
    aharon:  { h: 1.04, robe: true, top: '#fbf6e9', sash: '#2c6fbb', skin: '#e3ac80', hair: '#cfc9bd', beard: 'long', hat: 'keffiyeh', cloth: '#ffffff', band: '#c9a24a', collarGold: true, tzit: true, kip: '#2d6a4f' },
    yitro:   { h: 1.0, robe: true, top: '#8a6a4a', sash: '#c9893a', skin: '#d9a070', hair: '#ddd8cd', beard: 'long', hat: 'keffiyeh', cloth: '#d9c49a', band: '#7a3d22' },
    achot:   { h: 0.78, robe: true, top: '#d86a8a', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#7ec8a8', lashes: true },
    achot2:  { h: 0.78, robe: true, top: '#3f7ab0', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#f1c232', lashes: true },
    achot3:  { h: 0.78, robe: true, top: '#7b4fa0', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#e8697d', lashes: true },
    achot4:  { h: 0.78, robe: true, top: '#4aa860', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#f4ead3', lashes: true },
    achot5:  { h: 0.78, robe: true, top: '#e9a23b', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#6aa9d8', lashes: true },
    achot6:  { h: 0.78, robe: true, top: '#c0504d', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#d8c49a', lashes: true },
    achot7:  { h: 0.78, robe: true, top: '#2a9d8f', sash: '#f1c232', skin: '#e3ac80', hair: '#3b2314', hat: 'mitpachat', cloth: '#e76f51', lashes: true },
    child:   { h: 0.58, robe: true, top: '#e9a23b', sash: '#a2543a', skin: '#e8b185', hair: '#4a2c18', hat: 'kippa', kippa: '#2d6a4f', kid: true, tzit: true },
    menashe: { h: 0.74, robe: true, top: '#2c7fb8', sash: '#e0b050', skin: '#e8b185', hair: '#3b2314', hat: 'kippa', kippa: '#7a2f4a', kid: true, tzit: true },
    efraim:  { h: 0.56, robe: true, top: '#5aa05a', sash: '#c0504d', skin: '#f0bd94', hair: '#8a5326', hat: 'kippa', kippa: '#24315e', kid: true, tzit: true }
  };

  /* st: {mouth:0..3, blink:0..1, tilt, bob, emotion, pose, look, t, face(1/-1), pj} */
  function arm(c, sx, sy, ex, ey, hx, hy, sleeve, skin, w) {
    line(c, [sx, sy, ex, ey, hx, hy], shade(sleeve, -0.22), w + 6);
    line(c, [sx, sy, ex, ey, hx, hy], sleeve, w);
    ell(c, hx, hy, w * 0.55, w * 0.55, skin);
  }
  function armsFor(pose, side, t, hand) {
    // מחזיר [מרפק, כף] יחסית לכתף; side=-1 שמאל, 1 ימין
    const s = side, sway = Math.sin(t * 1.7 + s) * 5;
    switch (pose) {
      case 'wave': return s > 0 ? [[80, -10], [96 + Math.sin(t * 7) * 18, -95]] : [[-38, 70], [-30, 135 + sway]];
      case 'raise': return [[s * 82, -5], [s * 100 + sway, -92]];
      case 'open': return [[s * 66, 52], [s * 128, 36 + sway]];
      case 'heart': return s > 0 ? [[62, 78], [-30, 52]] : [[-38, 76], [-30, 140]];
      // בשמע ישראל מכסים את העיניים ביד ימין של הדמות (hand), גם כשהדמות הפוכה
      case 'eyes': return s === hand ? [[s * 96, -18], [s * -14, -132]] : [[s * 38, 76], [s * 30, 140]];
      case 'hold': return [[s * 52, 70], [s * 10, 78 + sway * 0.4]];
      case 'shikul': return [[s * 10, 62], [s * -172, s < 0 ? 96 : 62]]; // ידיים שלובות: יד ימין (side=-1) נמוכה יותר
      case 'reach': return [[s * 40 + 40, 40], [s * 20 + 135, 30 + sway]];
      case 'heads': return [[s * 68, 24], [s * 146, s < 0 ? -34 : -44]]; // כף על ראש בצעצוע מכל צד (צעצוע ב-x=±140)
      case 'hips': return [[s * 104, 54], [s * 32, 126]];
      case 'cheeks': return [[s * 78, 10], [s * 14, -92 + sway * 0.3]];
      case 'point': return s > 0 ? [[84, -6], [168 + Math.sin(t * 3) * 8, -34]] : [[-38, 70], [-30, 134]];
      case 'chin': return s > 0 ? [[70, 80], [4, 4]] : [[-30, 70], [26, 100]];
      case 'gesture': return s > 0 ? [[74, 56], [104 + Math.sin(t * 2.6) * 20, 4 + Math.cos(t * 3.1) * 18]] : [[-44, 72], [-24, 122]];
      default: return [[s * 40, 68], [s * 34 + sway * 0.4, 138]];
    }
  }

  function face(c, k, st) {
    const t = st.t || 0, em = st.emotion || 'warm', lk = st.look || 0;
    const closed = em === 'joy' || em === 'sleep' || em === 'pray' || em === 'cry';
    const ex = 31, ey = -4;
    if (em === 'angry') ell(c, 0, 10, 82, 88, 'rgba(232,64,52,.34)');
    if (em === 'cry') ell(c, 0, 12, 82, 86, 'rgba(236,96,96,.24)');
    [-1, 1].forEach(s => {
      const x = s * ex + lk * 6;
      if (closed) {
        if (em === 'joy') line(c, [x - 19, ey + 9, x, ey - 21, x + 19, ey + 9], INK, 8.5);
        else if (em === 'cry') line(c, [x + s * 19, ey - 15, x - s * 12, ey + 3, x + s * 19, ey + 21], INK, 9);
        else line(c, [x - 18, ey - 3, x, ey + 12, x + 18, ey - 3], INK, 7.5);
      } else {
        const bl = Math.max(0.08, 1 - (st.blink || 0)), sq = em === 'angry' ? 0.6 : 1, b2 = bl * sq;
        const big = em === 'wow' ? 1.34 : em === 'worry' ? 1.2 : 1, pr = em === 'wow' ? 0.62 : em === 'worry' ? 0.74 : em === 'angry' ? 0.9 : 1;
        c.save(); c.translate(x, ey); c.scale(1, b2);
        ell(c, 0, 0, 17 * big, 20 * big, '#fff');
        ell(c, lk * 3.5, em === 'worry' ? -3 : 2, 11 * big * pr, 13 * big * pr, k.kid ? '#4a2a14' : '#3f2614');
        ell(c, lk * 3.5 + 4, -4, 4.6, 5, '#fff'); ell(c, lk * 3.5 - 4, 6, 2, 2, '#fff');
        c.restore();
        if (b2 < 0.3) line(c, [x - 15, ey, x, ey + 6, x + 15, ey], INK, 5);
        else { line(c, [x - 17, ey - 8 * b2, x, ey - 27 * b2 * big, x + 17, ey - 8 * b2], INK, k.lashes ? 5.5 : 3.5); if (k.lashes) line(c, [x + s * 15, ey - 11 * b2, x + s * 24, ey - 17 * b2], INK, 4); }
      }
    });
    // לחיים
    const cheek = em === 'joy' || em === 'pray' || em === 'warm' ? 0.62 : 0.42, cs = em === 'joy' ? 1.25 : 1;
    c.save(); c.globalAlpha *= cheek; ell(c, -52 + lk * 5, 24, 17 * cs, 11 * cs, '#ef6f6c'); ell(c, 52 + lk * 5, 24, 17 * cs, 11 * cs, '#ef6f6c'); c.restore();
    // אף
    line(c, [lk * 8 - 7, 18, lk * 8, 27, lk * 8 + 8, 19], shade(k.skin, -0.28), 5);
    if (em === 'cry') { // שני נחלי דמעות עבים שזורמים עד הסנטר ומטפטפים
      [-1, 1].forEach((s, i) => {
        const x0 = s * 34, sw = Math.sin(t * 5 + i) * 3;
        line(c, [x0, 14, s * 60 + sw, 44, s * 52, 96], '#2f8fd0', 21);
        line(c, [x0, 14, s * 60 + sw, 44, s * 52, 96], '#9fe0ff', 15);
        line(c, [x0 + s * 3, 22, s * 58, 48, s * 51, 80], '#fff', 4);
        ell(c, x0, 16, 17, 11, '#9fe0ff');
        for (let j = 0; j < 3; j++) { const d = ((t * 1.4 + j / 3 + i * 0.4) % 1); ell(c, s * 52 + s * d * 8, 96 + d * 52, 8 * (1 - d * 0.4), 12 * (1 - d * 0.3), 'rgba(150,222,255,' + (1 - d * 0.8) + ')'); }
        // התזות החוצה
        for (let j = 0; j < 2; j++) { const d = ((t * 1.1 + j * 0.5 + i * 0.25) % 1); ell(c, s * (62 + d * 56), -2 - d * 26 + d * d * 70, 9 * (1 - d * 0.5), 13 * (1 - d * 0.5), 'rgba(150,222,255,' + (1 - d) + ')'); }
      });
    }
  }

  /* גבות: מצוירות אחרי הכיסוי (כובע/בד) כדי שיראו תמיד, בקו עבה עם מסגרת בצבע העור */
  function brows(c, k, st) {
    const em = st.emotion || 'warm', lk = st.look || 0, bc = k.beard === 'long' ? '#8f897d' : shade(k.hair, -0.25);
    const G = { warm: [-36, -44, -35, 7], joy: [-44, -56, -42, 7], pray: [-45, -48, -34, 6.5], sleep: [-36, -42, -34, 6], wow: [-60, -76, -58, 8.5], worry: [-64, -52, -30, 9], cry: [-66, -54, -28, 10], angry: [-22, -38, -62, 12.5] }[em] || [-36, -44, -35, 7];
    [-1, 1].forEach(s => {
      const x = s * 31 + lk * 6, xi = x - s * 18, xo = x + s * 20, w = k.kid ? G[3] - 1 : G[3];
      const pts = [xi, G[0], x, G[1], xo, G[2]];
      line(c, pts, shade(k.skin, 0.08), w + 7); line(c, pts, bc, w);
    });
  }
  /* סימני רגש בסגנון קומיקס, גדולים כדי שייראו גם בפריים קטן */
  function marks(c, k, st) {
    const em = st.emotion || 'warm', t = st.t || 0;
    if (em === 'angry') {
      c.save(); c.translate(70, -96 + Math.sin(t * 8) * 2); const p = 1 + Math.sin(t * 9) * 0.12; c.scale(p, p);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => line(c, [q[0] * 34, q[1] * 8, q[0] * 8, q[1] * 8, q[0] * 8, q[1] * 34], '#e0242b', 11));
      c.restore();
      [-1, 1].forEach((s, i) => { for (let j = 0; j < 3; j++) { const d = ((t * 0.9 + j / 3 + i * 0.3) % 1); c.save(); c.globalAlpha *= 1 - d; ell(c, s * (98 + j * 6), -30 - d * 90, 14 + d * 18, 14 + d * 18, '#b9b2c8'); ell(c, s * (98 + j * 6), -30 - d * 90, 11 + d * 15, 11 + d * 15, '#ffffff'); c.restore(); } });
    } else if (em === 'worry') {
      const b = Math.sin(t * 3) * 3; [[-92, -52], [92, -76]].forEach(p => { P(c, `M${p[0]} ${p[1] - 26 + b} C${p[0] - 18} ${p[1] + 2 + b} ${p[0] - 14} ${p[1] + 26 + b} ${p[0]} ${p[1] + 26 + b} C${p[0] + 14} ${p[1] + 26 + b} ${p[0] + 18} ${p[1] + 2 + b} ${p[0]} ${p[1] - 26 + b} Z`, '#8fd8ff', '#2f8fd0', 4); ell(c, p[0] - 4, p[1] + 6 + b, 4, 7, '#fff'); });
    } else if (em === 'wow') {
      const pu = 1 + Math.sin(t * 8) * 0.1;
      [-0.9, -0.45, 0, 0.45, 0.9].forEach(a => { const x0 = Math.sin(a) * 118, y0 = -Math.cos(a) * 118 - 6, x1 = Math.sin(a) * 118 * pu * 1.35, y1 = -Math.cos(a) * 118 * pu * 1.35 - 6; line(c, [x0, y0, x1, y1], '#ffcf33', 9); });

    }
  }

  function mouth(c, k, st) {
    let m = st.mouth || 0; m = m > 0 ? Math.min(3, Math.ceil(m * 3)) : 0;  // עוצמת הקול 0..1 ← 4 צורות פה
    const x = (st.look || 0) * 6, em = st.emotion || 'warm', t = st.t || 0;
    const y = (k.beard === 'long' || k.beard === 'short') ? 47 : 45;
    if (em === 'cry') { // בכי בקול: פה פעור רחב, לשון, רעד
      const w = 27 + Math.sin(t * 9) * 2.5, h = 29 + (m ? m * 2 : 0) + Math.sin(t * 9) * 2;
      ell(c, x, y + 14, w + 3, h + 3, '#4a1210'); ell(c, x, y + 14, w, h, '#8c2420'); ell(c, x, y + 28, w * 0.7, h * 0.4, '#f0707e'); rr(c, x - w * 0.6, y - 12, w * 1.2, 9, 3, '#fff');
      return;
    }
    if (m <= 0 || (em === 'joy' && m <= 1)) {  // צחוק נשאר צחוק גם כשהדיבור חלש
      if (em === 'worry') { P(c, `M${x - 22} ${y + 10} Q${x - 11} ${y - 4} ${x} ${y + 7} Q${x + 11} ${y - 4} ${x + 22} ${y + 10}`, null, '#8a2f2a', 7); }
      else if (em === 'angry') { rr(c, x - 27, y - 4, 54, 21, 7, '#2b1410'); rr(c, x - 24, y - 2, 48, 17, 5, '#fff'); [-12, 0, 12].forEach(d => line(c, [x + d, y - 2, x + d, y + 15], '#b9b0b0', 2.4)); line(c, [x - 24, y + 6, x + 24, y + 6], '#b9b0b0', 2.4); line(c, [x - 30, y + 16, x, y - 12, x + 30, y + 16], '#8a2f2a', 5); }
      else if (em === 'wow') { ell(c, x, y + 8, 17, 24, '#4a1210'); ell(c, x, y + 8, 14, 21, '#8c2420'); ell(c, x, y + 22, 9, 6, '#f0707e'); }
      else if (em === 'joy') { P(c, `M${x - 32} ${y - 8} Q${x} ${y + 44} ${x + 32} ${y - 8} Z`, '#7c2320', '#4a1210', 3); P(c, `M${x - 24} ${y - 6} Q${x} ${y + 6} ${x + 24} ${y - 6} Z`, '#fff'); ell(c, x, y + 20, 14, 7, '#e5707a'); }
      else if (em === 'pray') line(c, [x - 15, y, x, y + 10, x + 15, y], '#8a2f2a', 6.5);
      else line(c, [x - 24, y - 3, x, y + 19, x + 24, y - 3], '#8a2f2a', 7);
      return;
    }
    const w = [0, 15, 19, 22][m], h = [0, 8, 15, 23][m];
    ell(c, x, y + h * 0.35, w, h, '#7c2320');
    if (m >= 2) { ell(c, x, y + h * 0.85, w * 0.6, h * 0.38, '#e5707a'); rr(c, x - w * 0.6, y + h * 0.35 - h * 0.97, w * 1.2, h * 0.3, 3, '#fff'); }
    if (em === 'angry') line(c, [x - w - 8, y + h * 0.35 + 8, x - w, y + h * 0.35 - 4], '#8a2f2a', 5);
  }

  function headBack(c, k) {
    if (k.hat === 'pony') { ell(c, 0, 4, 100, 100, k.hair); ell(c, 92, 38, 34, 62, k.hair, -0.4); ell(c, -92, 38, 34, 62, k.hair, 0.4); }
    else if (k.hat === 'mitpachat') { P(c, 'M-98 -10 C-110 -136 110 -136 98 -10 C100 30 92 56 70 70 L-70 70 C-92 56 -100 30 -98 -10 Z', k.cloth); ell(c, 100, 42, 30, 30, k.cloth); P(c, 'M96 60 L132 118 L98 108 L84 66 Z', shade(k.cloth, -0.15)); }
    else if (k.hat === 'keffiyeh') { P(c, 'M-96 -30 C-100 -130 100 -130 96 -30 L112 120 Q80 132 62 110 L-62 110 Q-80 132 -112 120 Z', k.cloth); }
    else if (k.hat === 'nemes' || k.hat === 'crown') { const cl = k.hat === 'crown' ? '#1d6fa5' : k.cloth; P(c, 'M-94 -40 C-100 -132 100 -132 94 -40 L126 108 L62 112 L-62 112 L-126 108 Z', cl); for (let i = 0; i < 5; i++) { line(c, [-96 - i * 5, -10 + i * 26, -70 - i * 2, -4 + i * 26], k.band || '#f1c232', 9); line(c, [96 + i * 5, -10 + i * 26, 70 + i * 2, -4 + i * 26], k.band || '#f1c232', 9); } }
    else if (k.hat === 'egypt') { P(c, 'M-94 -20 C-102 -125 102 -125 94 -20 L100 66 L58 70 L-58 70 L-100 66 Z', k.hair); }
  }
  function headFront(c, k) {
    const h = k.hair;
    if (k.hat === 'kippa') {
      P(c, 'M-86 -26 C-92 -108 92 -108 86 -26 C70 -62 44 -50 24 -64 C-4 -42 -44 -66 -62 -44 C-74 -40 -80 -34 -86 -26 Z', h);
      P(c, 'M-52 -80 C-40 -122 40 -122 52 -80 Q0 -96 -52 -80 Z', k.kippa); line(c, [-48, -82, 0, -96, 48, -82], shade(k.kippa, 0.45), 4);
    } else if (k.hat === 'pony') {
      P(c, 'M-90 -10 C-100 -118 100 -118 90 -10 C70 -44 30 -52 16 -80 C-6 -44 -52 -30 -90 -10 Z', h);
      c.save(); c.translate(52, -86); c.rotate(0.35); ell(c, -17, 0, 19, 13, k.bow, -0.4); ell(c, 17, 0, 19, 13, k.bow, 0.4); ell(c, 0, 0, 8, 8, shade(k.bow, -0.2)); c.restore();
    } else if (k.hat === 'mitpachat') {
      P(c, 'M-90 -34 C-86 -128 86 -128 90 -34 Q0 -92 -90 -34 Z', k.cloth); line(c, [-86, -40, 0, -90, 86, -40], shade(k.cloth, -0.18), 7);
      [[-56, -84], [-20, -98], [20, -98], [56, -84], [0, -101]].forEach(p => ell(c, p[0], p[1], 7, 7, '#fff3c4'));
    } else if (k.hat === 'keffiyeh') {
      P(c, 'M-92 -40 C-90 -132 90 -132 92 -40 Q0 -88 -92 -40 Z', k.cloth); line(c, [-90, -48, 0, -92, 90, -48], k.band, 14);
      if (k.kip) { P(c, 'M-62 -102 C-54 -170 54 -170 62 -102 Q0 -120 -62 -102 Z', k.kip); line(c, [-58, -104, 0, -122, 58, -104], '#ffffff', 5); }
    } else if (k.hat === 'nemes') {
      P(c, 'M-90 -42 C-90 -130 90 -130 90 -42 Q0 -78 -90 -42 Z', k.cloth); line(c, [-90, -44, 0, -80, 90, -44], k.band, 14);
      for (let i = -2; i <= 2; i++) line(c, [i * 26, -80, i * 33, -108], k.band, 6);
    } else if (k.hat === 'crown') {
      P(c, 'M-70 -62 L-62 -150 C-40 -196 40 -196 62 -150 L70 -62 Q0 -88 -70 -62 Z', '#f6f1e2'); line(c, [-76, -58, 0, -86, 76, -58], '#f1c232', 18); ell(c, 0, -74, 11, 13, '#d7263d');
    } else if (k.hat === 'egypt') {
      P(c, 'M-90 -32 C-92 -122 92 -122 90 -32 Q0 -70 -90 -32 Z', k.hair); line(c, [-88, -36, 0, -68, 88, -36], '#2a9d8f', 10);
    } else {
      P(c, 'M-90 -14 C-100 -118 100 -118 90 -14 C60 -66 30 -46 8 -68 C-20 -40 -60 -56 -90 -14 Z', h);
    }
  }

  function beard(c, k) {
    const h = k.beard === 'long' ? '#f1eee8' : k.hair;
    if (k.beard === 'long') {
      P(c, 'M-80 8 C-86 66 -62 130 -22 168 Q0 190 22 168 C62 130 86 66 80 8 C66 40 40 30 24 30 Q0 22 -24 30 C-40 30 -66 40 -80 8 Z', h);
      line(c, [-30, 90, -22, 130, -6, 160], '#d8d3c8', 4); line(c, [30, 90, 22, 130, 8, 158], '#d8d3c8', 4); line(c, [0, 100, 2, 130, 0, 150], '#d8d3c8', 4);
    } else if (k.beard === 'short') {
      P(c, 'M-82 6 C-84 60 -52 106 0 108 C52 106 84 60 82 6 C70 44 46 28 26 30 Q0 22 -26 30 C-46 28 -70 44 -82 6 Z', h);
    } else if (k.beard === 'trim') {
      P(c, 'M-62 40 C-48 86 -22 96 0 96 C22 96 48 86 62 40 C38 74 -38 74 -62 40 Z', h);
    } else if (k.beard === 'paro') {
      rr(c, -14, 84, 28, 56, 10, '#2c6fbb'); line(c, [-14, 100, 14, 100], '#f1c232', 6); line(c, [-14, 118, 14, 118], '#f1c232', 6);
    }
  }
  function moustache(c, k, st) {
    if (k.beard !== 'long' && k.beard !== 'short') return;
    const h = k.beard === 'long' ? '#fbf9f4' : shade(k.hair, 0.06), x = (st.look || 0) * 6;
    P(c, `M${x} 33 C${x - 14} 24 ${x - 36} 30 ${x - 44} 48 C${x - 26} 40 ${x - 10} 46 ${x} 38 C${x + 10} 46 ${x + 26} 40 ${x + 44} 48 C${x + 36} 30 ${x + 14} 24 ${x} 33 Z`, h);
  }

  function head(c, k, st) {
    headBack(c, k);
    ell(c, -86, 8, 15, 20, k.skin); ell(c, 86, 8, 15, 20, k.skin);
    P(c, 'M-86 -8 C-86 -104 86 -104 86 -8 C86 60 48 96 0 96 C-48 96 -86 60 -86 -8 Z', k.skin);
    beard(c, k);
    face(c, k, st);
    mouth(c, k, st);
    moustache(c, k, st);
    headFront(c, k);
    brows(c, k, st);
    marks(c, k, st);
  }

  function torso(c, k, st) {
    const col = st.pj && k.pajama ? k.pajama : k.top;
    if (k.cape) P(c, 'M-86 -292 C-132 -220 -140 -80 -146 -8 L146 -8 C140 -80 132 -220 86 -292 Z', k.cape);
    if (k.robe) {
      P(c, 'M-70 -304 C-96 -240 -100 -120 -122 -16 Q0 12 122 -16 C100 -120 96 -240 70 -304 Q0 -330 -70 -304 Z', col);
      P(c, 'M26 -310 C60 -240 70 -110 92 -8 Q110 -10 122 -16 C100 -120 96 -240 70 -304 Z', shade(col, -0.13));
      if (k.sash) { P(c, 'M-86 -172 Q0 -152 86 -172 L89 -142 Q0 -120 -89 -142 Z', k.sash); P(c, 'M-34 -142 L-48 -70 L-20 -72 L-14 -138 Z', shade(k.sash, -0.12)); }
      line(c, [-50, -40, -56, -100, -48, -128], shade(col, -0.18), 5);
      if (st.barefoot) { [-1, 1].forEach(sd => { ell(c, sd * 46, -8, 34, 15, k.skin); for (let q = 0; q < 5; q++) { ell(c, sd * (22 + q * 13), 4, 9, 11, shade(k.skin, -0.35)); ell(c, sd * (22 + q * 13), 3, 6.5, 8.5, k.skin); } }); }
      else { ell(c, -44, -10, 32, 14, '#6b4226'); ell(c, 44, -10, 32, 14, '#6b4226'); }
      if (k.tzit && st.tzit !== 0) { [-1, 1].forEach((sd, i) => { // כנף לבנה שיוצאת מתחת לאבנט, והחוטים תלויים ממנה על הגלימה
        const sw = Math.sin((st.t || 0) * 2 + i) * 3, kx = sd * 58, ky = k.sash ? -136 : -146;
        P(c, `M${kx - 17} ${ky - 6} L${kx + 17} ${ky - 6} L${kx + 13} ${ky + 20} L${kx - 13} ${ky + 20} Z`, '#fffdf6', '#8fa9d6', 3);
        for (let q = 0; q < 4; q++) { const o = (q - 1.5) * 6, pts = [kx + o, ky + 18, kx + o * 1.2 + sw, ky + 40, kx + o * 1.4 + sw * 1.3, ky + 62, kx + o * 1.6 + sw, ky + 82]; line(c, pts, '#2a5f9e', 7); line(c, pts, q === 1 ? '#bcd6ff' : '#ffffff', 4); }
        ell(c, kx, ky + 22, 9, 6, '#ffffff'); ell(c, kx, ky + 22, 4, 3, '#2a6fbb'); }); }
    } else {
      const pc = st.pj && k.pajama ? shade(k.pajama, -0.1) : k.pants;
      rr(c, -66, -138, 54, 132, 22, pc); rr(c, 12, -138, 54, 132, 22, pc);
      ell(c, -42, -9, 36, 15, st.pj && !st.shoes ? '#f0d9b5' : '#4a2f1d'); ell(c, 42, -9, 36, 15, st.pj && !st.shoes ? '#f0d9b5' : '#4a2f1d');
      P(c, 'M-70 -304 C-94 -260 -90 -180 -86 -118 Q0 -98 86 -118 C90 -180 94 -260 70 -304 Q0 -330 -70 -304 Z', col);
      P(c, 'M30 -312 C58 -250 62 -180 58 -112 Q72 -114 86 -118 C90 -180 94 -260 70 -304 Z', shade(col, -0.11));
      if (k.tzitzit && !st.pj) {
        P(c, 'M-66 -300 L-70 -124 L-30 -118 L-28 -304 Z', '#fffdf6'); P(c, 'M66 -300 L70 -124 L30 -118 L28 -304 Z', '#fffdf6');
        [-66, -30, 30, 66].forEach((x, i) => { const s = Math.sin(st.t * 2 + i) * 4; line(c, [x, -122, x + s, -84, x + s * 1.6, -44], '#2a5f9e', 13); line(c, [x, -122, x + s, -84, x + s * 1.6, -44], '#ffffff', 8); line(c, [x + 8, -122, x + 14 + s, -88, x + 10 + s, -56], '#2a6fbb', 6); ell(c, x + 1, -112, 8, 8, '#ffffff'); ell(c, x + s, -84, 7, 7, '#ffffff'); });
      }
      if (k.strings && !st.pj) { [-80, -60, 60, 80].forEach((x, i) => { const s = Math.sin(st.t * 2 + i) * 4; line(c, [x, -122, x + s, -86, x + s * 1.6, -50], '#5a3a22', 10); line(c, [x, -122, x + s, -86, x + s * 1.6, -50], '#fffdf6', 6); }); }
      if (st.pj) { for (let i = 0; i < 3; i++) ell(c, 0, -266 + i * 46, 7, 7, '#fff6d8'); }
      else if (k.collar) { P(c, 'M-34 -314 L0 -272 L34 -314 L22 -322 Q0 -310 -22 -322 Z', k.collar); }
    }
    if (k.collarGold) { P(c, 'M-62 -308 Q0 -230 62 -308 Q0 -282 -62 -308 Z', '#f1c232'); line(c, [-48, -290, 0, -240, 48, -290], '#1d6fa5', 7); }
  }

  /* o: {who, x, y, s, pose, emotion, face, look, mouth, pj, sit} */
  function person(c, who, o) {
    const k = typeof who === 'object' ? who : (CAST[who] || CAST.ach), t = o.t || 0, ph = o.phase || 0;
    const s = (o.s || 1) * k.h;
    c.save();
    c.translate(o.x || 0, o.y || 0);
    c.save(); c.globalAlpha *= 0.2; ell(c, 0, 0, 130 * s, 18 * s, '#1a0d05'); c.restore();
    c.scale(s * (o.face || 1), s);
    const br = Math.sin(t * 2.1 + ph) * 0.008;
    c.scale(1, 1 + br);
    const walk = o.walk ? Math.abs(Math.sin(t * 5 + ph)) * -12 : 0;
    c.translate(0, walk);
    if (o.lean) c.rotate(o.lean);
    const st = { barefoot: o.barefoot, mouth: o.mouth || 0, blink: o.emotion === 'wow' ? 0 : blinkAt(t, ph), emotion: o.emotion || 'warm', look: o.look || 0, t: t, pj: o.pj, shoes: o.shoes, tzit: o.tzit };
    torso(c, k, st);
    const col = st.pj && k.pajama ? k.pajama : (k.tzitzit ? '#f4f1e8' : k.top);
    const front = [], rightHand = -(o.face || 1);
    const bz = o.hold === 'batzek' ? (o.holdSide || -1) : 0; // בצק בצרור על הכתף: מצויר מאחורי הראש כדי לא להסתיר פנים
    if (bz) { const x = bz * 132;
      P(c, `M${x - 62} -322 C${x - 66} -368 ${x - 26} -392 ${x} -376 C${x + 30} -396 ${x + 68} -366 ${x + 62} -322 Z`, '#fbe7b5', '#b98a45', 6);
      P(c, `M${x - 74} -326 Q${x} -304 ${x + 74} -326 C${x + 72} -270 ${x + 36} -250 ${x} -250 C${x - 36} -250 ${x - 72} -270 ${x - 74} -326 Z`, '#e9ddc0', '#9a7a4a', 7);
      line(c, [x - 46, -310, x - 36, -262], '#c1483c', 11); line(c, [x + 46, -310, x + 36, -262], '#c1483c', 11); }
    [-1, 1].forEach(side => {
      if (side === bz) return; // היד האוחזת בצרור מצוירת בנפרד
      if (o.skip === side || o.skip === 'both' || o.hold === 'baby' || o.hold === 'tof' || o.hold === 'levena' || o.hold === 'tziur') return; // הזרוע הזו מצוירת בנפרד (חיבוק)
      const pose = o.pose || 'down';
      const a = armsFor(pose, side, t + ph, rightHand);
      const sx = side * 66, sy = -272;
      const draw = () => arm(c, sx, sy, sx + a[0][0], sy + a[0][1], sx + a[1][0], sy + a[1][1], col, k.skin, 38);
      if ((pose === 'eyes' && side === rightHand) || pose === 'cheeks' || pose === 'shikul') front.push(draw); else draw();
    });
    const tilt = (o.tilt || 0) + Math.sin(t * 0.9 + ph) * 0.035 + (o.mouth ? Math.sin(t * 3.4) * 0.018 : 0);
    c.save();
    c.translate(0, -318); c.rotate(tilt); c.translate(0, -84 + (o.mouth ? -o.mouth * 1.2 : 0));
    if (k.kid) c.scale(1.14, 1.14);
    head(c, k, st);
    c.restore();
    if (o.pose === 'shikul') front.reverse(); // יד ימין מעל
    front.forEach(f => f());
    if (o.choshen) { line(c, [-52, -300, -44, -240], '#f1c232', 9); line(c, [52, -300, 44, -240], '#f1c232', 9); breastplate(c, { x: 0, y: -128, s: 0.86 }); }
    if (bz) { // היד עולה אל הכתף ואוחזת בצרור
      arm(c, bz * 66, -272, bz * 158, -214, bz * 150, -274, col, k.skin, 38);
    } else if (o.hold === 'baby') { // תינוק בחיק: שתי הזרועות מצוירות מעליו ותומכות בו מלמטה
      const bs = k.kid ? 1.1 : 0.95;
      baby(c, { x: 24, y: -190, s: bs, t: t, kippa: 1, cry: o.babyCry, yawn: o.babyYawn, reach: o.babyReach, awake: o.babyAwake, laugh: o.babyLaugh, clap: o.babyClap, name: o.babyName, fist: o.babyFist, wrap: '#ffd27a' });
      const lf = o.babyCry ? [-1, -168, -138, -46, -190 + 60 * bs] : [-1, -124, -158, -48, -190 + 46 * bs]; // תינוק בוכה: הזרוע עוקפת את הפנים מלמטה
      [lf, [1, 126, -158, 62, -190 + 46 * bs]].forEach(a => arm(c, a[0] * 66, -272, a[1], a[2], a[3], a[4], col, k.skin, 38));
    } else if (o.hold === 'tof') { // תוף מוחזק בשתי ידיים מול החזה
      window.ART.EXTRA.tof(c, { x: 0, y: -196, s: 0.95, t: t });
      [-1, 1].forEach(sd => arm(c, sd * 66, -272, sd * 126, -196, sd * 74, -184, col, k.skin, 38));
    } else if (o.hold === 'levena') { // לבנה בשתי ידיים
      rr(c, -62, -214, 124, 62, 8, '#b5603a'); line(c, [-48, -196, 44, -196], '#d9855a', 5);
      [-1, 1].forEach(sd => arm(c, sd * 66, -272, sd * 118, -200, sd * 66, -180, col, k.skin, 38));
    } else if (o.hold === 'tziur') { // ציור ילדים (פרח והר) בשתי ידיים
      rr(c, -70, -236, 140, 100, 8, '#ffffff'); line(c, [-58, -152, -20, -196, 8, -164, 34, -188, 58, -152], '#5a8f3c', 7);
      ell(c, -34, -212, 11, 11, '#ffb02e'); ell(c, 30, -214, 14, 14, '#e8697d'); ell(c, 30, -214, 5, 5, '#ffd166');
      [-1, 1].forEach(sd => arm(c, sd * 66, -272, sd * 122, -206, sd * 68, -184, col, k.skin, 38));
    } else if (o.hold === 'tik') { // תיק על הכתף: רצועה מהכתף אל התיק
      line(c, [-30, -240, -66, -314, -100, -232], '#7a3a22', 17);
      window.ART.EXTRA.tik(c, { x: -100, y: -122, s: 0.8, t: t });
    } else if (o.hold) { // חפץ ביד: נע ומתהפך יחד עם הדמות
      const a = armsFor(o.pose || 'down', 1, t + ph, rightHand), hx = 66 + a[1][0], hy = -272 + a[1][1];
      if (o.hold === 'cup') cup(c, hx, hy + 24, 1.3, o.cupCol || '#4fb8f5');
      else if (o.hold === 'staff') { line(c, [hx, hy + 196, hx, hy - 330], '#6b4122', 17); ell(c, hx, hy - 336, 21, 21, '#f1c232'); }
      else if (o.hold === 'scroll') { rr(c, hx - 62, hy - 30, 124, 52, 24, '#f2e6cb'); ell(c, hx - 62, hy - 4, 14, 26, '#d9c9a5'); ell(c, hx + 62, hy - 4, 14, 26, '#d9c9a5'); line(c, [hx - 38, hy - 12, hx + 38, hy - 12], '#9a7a4a', 4); line(c, [hx - 38, hy + 2, hx + 30, hy + 2], '#9a7a4a', 4); }
      else if (o.hold === 'napkin') {
        P(c, `M${hx - 50} ${hy - 8} L${hx + 50} ${hy - 14} L${hx + 40} ${hy + 76} L${hx - 40} ${hy + 82} Z`, '#2f86d6');
        P(c, `M${hx - 41} ${hy - 1} L${hx + 41} ${hy - 6} L${hx + 32} ${hy + 68} L${hx - 32} ${hy + 73} Z`, '#ffffff');
        line(c, [hx, hy - 3, hx - 2, hy + 70], '#bcd9f2', 5);
      }
      ell(c, hx, hy, 21, 21, k.skin);
    }
    if (o.pose === 'eyes') { // כף היד על שתי העיניים, צמודה לתנועת הראש
      c.save();
      c.translate(0, -318); c.rotate(tilt); c.translate(0, -84 + (o.mouth ? -o.mouth * 1.2 : 0));
      if (k.kid) c.scale(1.14, 1.14);
      ell(c, rightHand * 6, -4, 59, 27, shade(k.skin, -0.38)); ell(c, rightHand * 6, -4, 56, 24, k.skin);
      [-9, 3, 15].forEach(y => line(c, [-rightHand * 44, y - 3, -rightHand * 10, y - 3], shade(k.skin, -0.18), 3));
      c.restore();
    }
    c.restore();
  }
  function blinkAt(t, ph) { const per = 3.4 + (ph % 1.3); const x = (t + ph * 1.7) % per; return x < 0.16 ? Math.sin(x / 0.16 * Math.PI) : 0; }

  /* חיבוק אבא ובן */
  function hug(c, o) {
    const t = o.t || 0, s = o.s || 1, a = o.a || 'yaakov', b = o.b || 'yosef';
    const ka = CAST[a], kb = CAST[b];
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    const sw = Math.sin(t * 1.1) * 0.022; c.rotate(sw);
    person(c, a, { x: -82, y: 0, pose: 'down', emotion: o.emotion || (o.oneSided ? 'pray' : 'cry'), tilt: 0.17, look: 0.7, t: t, phase: 0.3, skip: o.oneSided ? 0 : 1 });
    person(c, b, { x: 82, y: 0, pose: 'down', emotion: o.emotion || 'cry', tilt: -0.17, look: -0.7, t: t, phase: 1.4, skip: -1 });
    if (!o.oneSided) arm(c, -16, -268, -20, -168, 128, -228, ka.top, ka.skin, 42);
    arm(c, 15, -272, -48, -262, -140, -312, kb.top, kb.skin, 42); // נופל על צווארו
    c.restore();
  }

  /* חיבוק אח ואחות קטנים: לכל ילד שתי ידיים בדיוק (אחת בצד, אחת מקיפה) */
  function kidHug(c, o) {
    const t = o.t || 0, s = o.s || 1;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    person(c, 'yoav', { x: -74, y: 0, pose: 'down', emotion: 'joy', tilt: 0.12, t: t, phase: 0.3, skip: 1 });
    person(c, 'shira', { x: 74, y: 0, pose: 'down', emotion: 'joy', tilt: -0.12, t: t, phase: 1.4, skip: -1 });
    arm(c, -31, -180, 30, -140, 112, -170, '#f4f1e8', CAST.yoav.skin, 26);
    arm(c, 34, -163, -30, -92, -112, -150, CAST.shira.top, CAST.shira.skin, 26);
    c.restore();
  }

  /* מיצי */
  function cat(c, o) {
    const t = o.t || 0, s = o.s || 1, O = '#e8902f', D = '#c46a1c', L = '#fff1dc';
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (o.face || 1), s);
    const tw = Math.sin(t * 2.2), tw2 = Math.sin(t * 2.2 - 1);
    if (o.peek) {
      line(c, [0, -10, 60 + tw * 18, -50, 30 + tw * 34, -150, 70 + tw2 * 44, -175], O, 30);
      c.restore(); return;
    }
    c.save(); c.globalAlpha *= 0.2; ell(c, 0, 0, 100, 14, '#1a0d05'); c.restore();
    line(c, [55, -18, 150, -10, 120 + tw * 28, -90, 150 + tw2 * 40, -128], O, 28);
    line(c, [150 + tw2 * 40, -128, 154 + tw2 * 43, -134], L, 28);
    if (o.sleep) {
      ell(c, 10, -45, 98, 48, O); ell(c, -55, -50, 56, 48, O);
      poly(c, [[-100, -70], [-92, -126], [-60, -94]], O); poly(c, [[-50, -96], [-20, -124], [-12, -70]], O);
      line(c, [-84, -50, -72, -42, -60, -50], INK, 5); line(c, [-46, -50, -34, -42, -22, -50], INK, 5); ell(c, -53, -34, 6, 4, '#e5707a');
      c.restore(); return;
    }
    P(c, 'M-62 0 C-80 -70 -46 -140 0 -140 C46 -140 80 -70 62 0 Z', O);
    ell(c, 0, -48, 32, 46, L);
    ell(c, -30, -8, 22, 13, L); ell(c, 30, -8, 22, 13, L);
    c.translate(0, -165); c.rotate(Math.sin(t * 0.8) * 0.09);
    const ear = (t % 4.3) < 0.25 ? Math.sin((t % 4.3) / 0.25 * Math.PI) * 0.25 : 0;
    [-1, 1].forEach(sd => { c.save(); c.translate(sd * 40, -34); c.rotate(sd * (0.2 + (sd > 0 ? ear : 0))); poly(c, [[-28, 8], [0, -52], [28, 8]], O); poly(c, [[-14, 2], [0, -32], [14, 2]], '#f3a6a0'); c.restore(); });
    ell(c, 0, 0, 74, 62, O);
    line(c, [-8, -60, -6, -42], D, 8); line(c, [10, -60, 8, -44], D, 8); line(c, [-28, -52, -22, -40], D, 7); line(c, [28, -52, 22, -40], D, 7);
    ell(c, -16, 24, 22, 17, L); ell(c, 16, 24, 22, 17, L);
    const bl = Math.max(0.1, 1 - blinkAt(t, 0.9));
    [-30, 30].forEach(x => { c.save(); c.translate(x, -4); c.scale(1, bl); ell(c, 0, 0, 17, 19, '#fff'); ell(c, 0, 1, 12, 16, '#3f8f4a'); ell(c, 0, 1, 6, 12, '#14200f'); ell(c, 4, -6, 4, 4, '#fff'); c.restore(); });
    poly(c, [[-9, 13], [9, 13], [0, 23]], '#d96b6b'); line(c, [-12, 33, -4, 38, 0, 24], INK, 3); line(c, [0, 24, 4, 38, 12, 33], INK, 3);
    [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) line(c, [sd * 38, 18 + i * 8, sd * 96, 8 + i * 15], 'rgba(255,255,255,.85)', 2.4); });
    c.restore();
  }

  /* ---------- אביזרים ---------- */
  function candle(c, x, y, s, t, ph, unlit) {
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 0, 34, 10, '#c9a24a'); rr(c, -7, -66, 14, 66, 5, '#d9b45c'); ell(c, 0, -66, 24, 9, '#e8c870'); rr(c, -9, -130, 18, 64, 5, '#fff8e8');
    if (unlit) { line(c, [0, -130, 0, -142], INK, 4); c.restore(); return; }
    const f = 1 + Math.sin(t * 11 + ph) * 0.08 + Math.sin(t * 17 + ph * 2) * 0.05, dx = Math.sin(t * 7 + ph) * 3;
    glow(c, 0, -158, 110, 'rgba(255,170,60,.5)', 0.8);
    P(c, `M0 -130 C-18 -142 -10 -166 ${dx} ${-130 - 62 * f} C10 -166 18 -142 0 -130 Z`, '#ff9d2e');
    P(c, `M0 -134 C-9 -142 -5 -156 ${dx * .5} ${-134 - 34 * f} C5 -156 9 -142 0 -134 Z`, '#fff3b0');
    c.restore();
  }
  function challah(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, -22, 108, 36, '#b86f22');
    for (let i = -3; i <= 3; i++) { const w = 1 - Math.abs(i) * 0.09; ell(c, i * 27, -30, 22 * w, 34 * w, '#d8912f', 0.55); ell(c, i * 27 - 5, -40, 8 * w, 15 * w, '#f2bb55', 0.55); }
    for (let i = 0; i < 18; i++) ell(c, -78 + (i * 47) % 158, -52 + (i * 13) % 30, 3, 2, '#fff2c8');
    c.restore();
  }
  function coveredChallot(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    [-105, 105].forEach(dx => { challah(c, dx, 0, 0.9);
      P(c, `M${dx - 84} -4 C${dx - 84} -86 ${dx + 84} -86 ${dx + 84} -4 Z`, '#2c4f9e');
      line(c, [dx - 80, -12, dx, -2, dx + 80, -12], '#f1c232', 8); [1, -1].forEach(u => { c.beginPath(); c.moveTo(dx, -38 - 19 * u); c.lineTo(dx + 17, -38 + 10 * u); c.lineTo(dx - 17, -38 + 10 * u); c.closePath(); c.strokeStyle = '#f1c232'; c.lineWidth = 5; c.stroke(); }); });
    c.restore();
  }
  function cup(c, x, y, s, liq) {
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 0, 30, 8, '#b9c0cc'); rr(c, -6, -44, 12, 44, 4, '#cfd5df');
    P(c, 'M-34 -104 L34 -104 C34 -56 18 -40 0 -40 C-18 -40 -34 -56 -34 -104 Z', '#e4e9f1'); ell(c, 0, -104, 34, 9, liq || '#7b1f3a'); line(c, [-20, -92, -18, -66, -8, -54], '#fff', 6);
    c.restore();
  }
  function shabbatTable(c, o) {
    const t = o.t || 0, w = o.w || 1300, y = o.y || -168;
    c.save(); c.translate(o.x || 0, 0);
    rr(c, -w / 2 + 40, y + 60, 40, 200, 10, '#5a3519'); rr(c, w / 2 - 80, y + 60, 40, 200, 10, '#5a3519');
    P(c, `M${-w / 2} ${y} L${w / 2} ${y} L${w / 2 + 34} ${y + 150} Q${w / 4} ${y + 186} 0 ${y + 152} Q${-w / 4} ${y + 188} ${-w / 2 - 34} ${y + 150} Z`, '#fdf9f0');
    for (let i = -4; i <= 4; i++) line(c, [i * w / 10, y + 26, i * w / 10 + 8, y + 90, i * w / 10 - 4, y + 150], '#e8ddc8', 6);
    rr(c, -w / 2 - 6, y - 12, w + 12, 26, 12, '#ffffff'); line(c, [-w / 2, y + 22, w / 2, y + 22], '#d9a21b', 7);
    if (!o.plain) { candle(c, -w * 0.23, y - 4, 0.62, t, 0, o.unlit); candle(c, -w * 0.23 + 52, y - 4, 0.62, t, 2.1, o.unlit);
    coveredChallot(c, w * 0.02, y - 2, o.loaf || 0.86); cup(c, w * 0.45, y - 4, 1); }
    [-w * 0.36, w * 0.33].forEach(x => { ell(c, x, y - 4, 58, 12, '#dfe6ee'); ell(c, x, y - 6, 38, 7, '#f6f8fb'); });
    if (o.plain) [-w * 0.25, -w * 0.08, w * 0.09, w * 0.22].forEach(x => challah(c, x, y - 2, 0.55));
    c.restore();
  }
  function bed(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    rr(c, -430, -300, 56, 300, 24, '#8a5a34'); rr(c, 374, -200, 56, 200, 24, '#8a5a34');
    rr(c, -390, -120, 780, 90, 30, '#fdf6e8'); ell(c, -290, -140, 100, 46, '#ffffff', -0.12);
    P(c, 'M-170 -142 C-40 -168 150 -118 392 -140 L396 -22 Q100 4 -176 -22 Z', '#4d79c7');
    P(c, 'M-170 -142 C-40 -168 150 -118 392 -140 L392 -112 C150 -92 -40 -140 -172 -114 Z', '#7ea3e0');
    for (let i = 0; i < 9; i++) star5(c, -110 + i * 58, -66 + (i % 2) * 30, 13, '#ffe08a');
    c.restore();
  }
  function star5(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fill(c, col); }
  function camel(c, x, y, s, t, ph, col) {
    c.save(); c.translate(x, y); c.scale(s, s); const w = t * 3 + ph; col = col || '#a8672f';
    [[-62, 0], [-34, 2.4], [40, 1.2], [68, 3.6]].forEach(a => { const d = Math.sin(w + a[1]) * 16; line(c, [a[0], -100, a[0] + d * 0.4, -52, a[0] + d, -2], col, 15); });
    ell(c, 0, -118, 98, 48, col); ell(c, -8, -156, 46, 40, col);
    line(c, [78, -122, 140, -116, 124, -208], col, 28); ell(c, 140, -214, 34, 20, col, 0.2); ell(c, 122, -234, 7, 13, col);
    ell(c, 146, -220, 4, 4, INK); line(c, [-96, -122, -122, -100, -112, -70], col, 7);
    P(c, 'M-44 -178 Q-8 -200 28 -178 L40 -108 Q-8 -92 -56 -108 Z', '#b8323a'); line(c, [-50, -120, -8, -106, 36, -120], '#f1c232', 8);
    c.restore();
  }
  function wagon(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    P(c, 'M-130 -150 L130 -150 L112 -62 L-112 -62 Z', '#9a5f2c'); for (let i = -4; i <= 4; i++) line(c, [i * 26, -146, i * 23, -66], '#7a461c', 4);
    P(c, 'M-112 -150 C-112 -262 112 -262 112 -150 Z', '#f2e6cb'); line(c, [-40, -232, -52, -152], '#d9c9a5', 6); line(c, [44, -230, 56, -152], '#d9c9a5', 6);
    [-76, 80].forEach(wx => { c.save(); c.translate(wx, -50); c.rotate(t * 2.2); c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.strokeStyle = '#5a3519'; c.lineWidth = 13; c.stroke(); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); line(c, [0, 0, 44, 0], '#5a3519', 7); } ell(c, 0, 0, 12, 12, '#c9a24a'); c.restore(); });
    c.restore();
  }
  function horse(c, x, y, s, t, ph, col) {
    c.save(); c.translate(x, y); c.scale(s, s); const w = t * 6 + ph; col = col || '#f4ede0'; const D = shade(col, -0.3);
    [[-58, 0], [-38, 1.6], [44, 3], [66, 4.4]].forEach(a => { const d = Math.sin(w + a[1]) * 22; line(c, [a[0], -96, a[0] + d * 0.7, -56, a[0] + d, -6], col, 17); ell(c, a[0] + d, -5, 12, 8, INK); });
    line(c, [-88, -128, -140, -130, -138, -52 + Math.sin(w) * 8], D, 24);
    ell(c, 0, -122, 96, 46, col); line(c, [64, -134, 106, -204], col, 48);
    c.save(); c.translate(128, -214); c.rotate(0.45); ell(c, 0, 0, 52, 27, col); ell(c, 36, 4, 17, 16, D); c.restore();
    poly(c, [[98, -236], [104, -272], [120, -238]], col); ell(c, 124, -224, 6, 7, INK);
    line(c, [100, -238, 62, -200, 56, -150], D, 20);
    P(c, 'M-30 -164 Q10 -176 46 -164 L46 -112 Q8 -100 -30 -112 Z', '#b8323a'); line(c, [-30, -118, 46, -118], '#f1c232', 8);
    c.restore();
  }
  function chariot(c, x, y, s, t, o) {
    c.save(); c.translate(x, y); c.scale(s, s);
    horse(c, 190, 0, 1, t, 0, '#f6f0e4'); horse(c, 250, -6, 0.94, t, 2, '#c89a68');
    line(c, [-40, -90, 150, -120], '#8a5a2b', 14);
    if (!(o && o.empty)) person(c, 'yosef', { x: -105, y: -58, s: 0.72, pose: 'hold', emotion: 'joy', t: t, face: 1, look: 0.6 });
    P(c, 'M-190 -190 L-40 -176 C-26 -120 -30 -74 -52 -56 L-178 -56 Z', '#d9a21b'); line(c, [-188, -188, -42, -174], '#fff0b0', 12);
    star5(c, -112, -118, 30, '#2c6fbb');
    c.save(); c.translate(-112, -54); c.rotate(t * 4); c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.strokeStyle = '#7a461c'; c.lineWidth = 13; c.stroke(); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); line(c, [0, 0, 52, 0], '#7a461c', 7); } ell(c, 0, 0, 13, 13, '#f1c232'); c.restore();
    c.restore();
  }
  function kinor(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.4) * 0.05);
    P(c, 'M-60 0 C-90 -70 -80 -150 -50 -190 L-34 -180 C-56 -140 -54 -80 -34 -44 L34 -44 C54 -80 56 -140 34 -180 L50 -190 C80 -150 90 -70 60 0 Z', '#b9772e');
    line(c, [-48, -170, 48, -170], '#7a461c', 12); for (let i = -2; i <= 2; i++) line(c, [i * 15, -168, i * 15 + Math.sin(t * 20 + i) * 1.2, -46], '#fff0b0', 3);
    c.restore();
  }

  /* ---------- שמות: תינוק עטוף, תיבת גומא, קנים וכלי מריחה ---------- */
  function baby(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s); c.rotate(Math.sin(t * 1.3) * 0.03);
    const wr = o.wrap || '#f7f1e3'; if (o.wrap) { ell(c, 24, 0, 88, 48, shade(wr, -0.3)); ell(c, -56, -6, 51, 49, shade(wr, -0.3)); }
    ell(c, 24, 0, 82, 42, wr); line(c, [-4, -36, 22, 2, 8, 38], '#8fc3e8', 11); line(c, [44, -38, 68, 0, 52, 37], '#8fc3e8', 11);
    ell(c, -56, -6, 45, 43, wr); ell(c, -56, -3, 34, 33, SKIN);
    if (o.cry) {
      ell(c, -56, -3, 34, 33, 'rgba(238,92,84,.38)');
      line(c, [-76, -20, -60, -11, -76, -2], INK, 6); line(c, [-36, -20, -52, -11, -36, -2], INK, 6);
      line(c, [-80, -28, -62, -22], INK, 5); line(c, [-32, -28, -50, -22], INK, 5);
      const w = 13 + Math.sin(t * 9) * 1.5; ell(c, -56, 14, w + 2, 16, '#4a1210'); ell(c, -56, 14, w, 14, '#8c2420'); ell(c, -56, 21, w * 0.6, 6, '#f0707e');
      [-1, 1].forEach((sd, i) => { const x0 = -56 + sd * 22; line(c, [x0, -4, x0 + sd * 11, 16, x0 + sd * 8, 40], '#2f8fd0', 12); line(c, [x0, -4, x0 + sd * 11, 16, x0 + sd * 8, 40], '#9fe0ff', 8);
        for (let j = 0; j < 2; j++) { const d = ((t * 1.3 + j * 0.5 + i * 0.3) % 1); ell(c, -56 + sd * (36 + d * 40), -10 - d * 22 + d * d * 56, 6 * (1 - d * 0.5), 9 * (1 - d * 0.5), 'rgba(150,222,255,' + (1 - d) + ')'); } });
    }
    else if (o.yawn) { line(c, [-73, -10, -66, -5, -59, -10], INK, 4); line(c, [-52, -10, -45, -5, -38, -10], INK, 4); ell(c, -56, 14, 10, 13, '#6e1f1c'); ell(c, -56, 20, 6, 4, '#f0707e'); }
    else if (o.laugh) { line(c, [-75, -5, -67, -15, -59, -5], INK, 5); line(c, [-53, -5, -45, -15, -37, -5], INK, 5); const g = Math.abs(Math.sin(t * 8)) * 3; // צחוק: פה רחב בצורת D (שפה עליונה ישרה, פינות מורמות), לא עיגול כמו פיהוק
      P(c, `M-80 3 Q-56 11 -32 3 C-34 ${31 + g} -78 ${31 + g} -80 3 Z`, '#6e1f1c', INK, 3); ell(c, -56, 20 + g * 0.6, 12, 5, '#f0707e'); line(c, [-70, 9, -56, 11, -42, 9], '#fff', 4); }
    else if (o.awake) { [-70, -42].forEach(x => { ell(c, x, -7, 11, 13, INK); ell(c, x, -7, 9.5, 11.5, '#fff'); ell(c, x, -6, 6, 7.5, INK); ell(c, x - 2, -9, 2, 2.5, '#fff'); }); ell(c, -57, 15, 7, 8, '#8a2f2a'); }
    else { line(c, [-73, -8, -66, -14, -59, -8], INK, 4); line(c, [-52, -8, -45, -14, -38, -8], INK, 4); line(c, [-64, 9, -56, 17, -48, 9], '#8a2f2a', 4); }
    ell(c, -76, 6, 7, 5, 'rgba(239,111,108,.5)'); ell(c, -36, 6, 7, 5, 'rgba(239,111,108,.5)');
    if (o.fist) ell(c, -50, 20, 15, 14, shade(SKIN, -0.08));
    if (o.kippa) { P(c, 'M-86 -20 C-80 -48 -32 -48 -26 -20 Q-56 -32 -86 -20 Z', '#2d6a4f', '#1f4a37', 3); }
    if (o.name) { c.save(); rr(c, -2, -17, 76, 30, 12, '#ffffff'); c.font = 'bold 24px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillStyle = '#3a1768'; c.fillText(o.name, 36, -1); c.restore(); }
    if (o.reach) { line(c, [-8, 12, 62, 40, 128, 22], shade(wr, -0.22), 30); line(c, [-8, 12, 62, 40, 128, 22], wr, 22); ell(c, 140, 20, 17, 15, SKIN); }
    if (o.clap) { const g = 3 + Math.abs(Math.sin(t * 7)) * 12; [-1, 1].forEach(sd => { line(c, [-56 + sd * 42, 30, -56 + sd * g, 42], '#f7f1e3', 16); ell(c, -56 + sd * g, 42, 11, 14, SKIN, sd * 0.4); }); }
    c.restore();
  }
  function teiva(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, (o.y || 0) + (o.rock ? Math.sin(t * 1.8) * 9 : 0)); c.scale(s, s);
    if (o.rock) c.rotate(Math.sin(t * 1.3) * 0.08);
    ell(c, 0, 2, 180, 18, 'rgba(0,0,0,.22)');
    const body = o.tar ? '#3f2c22' : '#c9a258', weave = o.tar ? '#6a503c' : '#8f6b2c', top = o.weave ? -70 : -110;
    const open = o.lid !== 'on';
    if (open) ell(c, 0, top, 168, 32, o.clay ? '#b0713f' : '#8f6b2c');
    if (o.baby) baby(c, { x: 0, y: top - 14, s: 1.05, t: t, cry: o.cry });
    P(c, `M-168 ${top} Q0 ${top + 58} 168 ${top} C160 -30 128 0 90 0 L-90 0 C-128 0 -160 -30 -168 ${top} Z`, body);
    for (let y = top + 48; y < -8; y += 22) line(c, [-148, y - 16, 0, y + 14, 148, y - 16], weave, 7);
    for (let x = -120; x <= 120; x += 40) line(c, [x, top + 34, x * 0.82, -8], weave, 5);
    line(c, [-168, top, 0, top + 58, 168, top], o.tar ? '#2a1c15' : '#a2782f', 16);
    if (o.weave) for (let i = -4; i <= 4; i++) line(c, [i * 36, top + 24, i * 40 + Math.sin(t * 2 + i) * 6, top - 90 - (i & 1) * 40], '#b7a24e', 10);
    if (o.lid) {
      c.save(); c.translate(168, top);
      if (o.lid === 'ajar') c.rotate(0.55 + Math.sin(t * 1.6) * 0.05);
      P(c, 'M-340 4 C-330 -100 -6 -100 4 4 Q-168 36 -340 4 Z', body);
      line(c, [-300, -34, -168, -10, -36, -34], weave, 7); line(c, [-250, -60, -168, -48, -86, -60], weave, 7); line(c, [-340, 4, -168, 36, 4, 4], o.tar ? '#2a1c15' : '#a2782f', 12);
      c.restore();
    }
    c.restore();
  }
  function reeds(c, o) {
    const s = o.s || 1, t = o.t || 0, r = rnd(o.seed || 13), w = o.w || 260, n = o.n || 16;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * w, h = 150 + r() * 190, sw = Math.sin(t * 1.3 + i) * 14 + (r() - 0.5) * 50;
      line(c, [x, 0, x, -h * 0.6, x + sw, -h], i % 2 ? '#3d7a3a' : '#5c9a44', 10); if (i % 3 === 0) ell(c, x + sw, -h - 22, 12, 30, '#8a5a2b'); }
    c.restore();
  }
  function pot(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    ell(c, 0, 0, 70, 12, 'rgba(0,0,0,.22)');
    if (o.drum) { // סיר הפוך כתוף: כף מכה על התחתית, עם קווי צליל
      P(c, 'M-40 -96 C-76 -84 -80 -34 -56 0 L56 0 C80 -34 76 -84 40 -96 Z', '#b5603a'); ell(c, 0, 0, 56, 9, '#8a4526'); ell(c, 0, -96, 40, 11, '#cf7a4e');
      line(c, [18, -103, 62, -176], '#7a4a22', 11); ell(c, 14, -104, 20, 10, '#9a6a3a', -0.5);
      line(c, [-16, -118, -34, -140], '#fff3c4', 7); line(c, [-30, -104, -58, -112], '#fff3c4', 7); line(c, [4, -124, -2, -150], '#fff3c4', 7);
      c.restore(); return;
    }
    P(c, 'M-48 -92 C-88 -60 -70 0 -36 0 L36 0 C70 0 88 -60 48 -92 Z', '#b5603a'); ell(c, 0, -92, 52, 15, '#8a4526'); ell(c, 0, -92, 40, 10, o.col || '#2a1c15');
    line(c, [6, -96, 62, -176], '#7a4a22', 11); ell(c, 4, -93, 14, 8, o.col || '#2a1c15');
    c.restore();
  }


  /* ---------- אביזרים לפרקי משה ---------- */
  function gedi(c, o) {
    const t = o.t || 0, s = o.s || 1, W = '#f4ede0', D = '#cbbfa6';
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (o.face || 1), s);
    c.save(); c.globalAlpha *= 0.2; ell(c, 0, 0, 70, 10, '#1a0d05'); c.restore();
    const w = o.run ? t * 9 : 0;
    [[-34, 0], [-18, 1.6], [24, 3], [40, 4.4]].forEach(a => { const d = Math.sin(w + a[1]) * (o.run ? 14 : 0); line(c, [a[0], -52, a[0] + d * 0.6, -28, a[0] + d, -4], D, 9); });
    ell(c, 0, -66, 52, 30, W); line(c, [-50, -74, -66, -86, -58, -96], W, 12);
    line(c, [44, -76, 58, -102], W, 16); ell(c, 64, -116, 22, 18, W);
    poly(c, [[52, -128], [48, -156], [62, -132]], D); poly(c, [[70, -130], [78, -154], [80, -126]], D);
    ell(c, 70, -118, 3, 3, INK); ell(c, 82, -112, 4, 3, '#e5707a'); line(c, [76, -104, 80, -92], W, 6);
    if (o.tired) line(c, [60, -126, 70, -122], INK, 3);
    c.restore();
  }
  function tzon(c, o) {
    const t = o.t || 0, s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (o.face || 1), s);
    c.save(); c.globalAlpha *= 0.2; ell(c, 0, 0, 78, 10, '#1a0d05'); c.restore();
    [-30, -14, 22, 38].forEach(x => line(c, [x, -40, x, -2], '#4a3a30', 9));
    [[-34, -66, 28], [0, -76, 34], [34, -66, 28], [-14, -90, 26], [18, -92, 26]].forEach(q => ell(c, q[0], q[1], q[2], q[2] * 0.8, '#f6f1e6'));
    ell(c, 62, -80, 24, 22, '#4a3a30'); ell(c, 68, -84, 3, 3, '#fff'); ell(c, 54, -98, 9, 14, '#4a3a30', 0.5);
    c.restore();
  }
  function mateh(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s); c.rotate(o.rot || 0);
    line(c, [0, 0, 4, -260, 36, -330, 66, -300], '#7a4a22', 14); line(c, [0, 0, 4, -260], '#9a6a38', 6);
    c.restore();
  }
  function sneh(c, o) {
    const t = o.t || 0, s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    glow(c, 0, -190, 380, 'rgba(255,150,40,.55)');
    ell(c, 0, 2, 150, 16, 'rgba(0,0,0,.22)');
    const r = rnd(7);
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.19, L = 130 + r() * 90; line(c, [0, -6, Math.cos(a) * L * 0.5, -6 + Math.sin(a) * L * 0.5, Math.cos(a) * L, -6 + Math.sin(a) * L], '#6b4a2a', 8); }
    for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (i - 8.5) * 0.17, L = 100 + (i * 37 % 90), x = Math.cos(a) * L, y = -6 + Math.sin(a) * L; ell(c, x, y, 14, 9, '#5c9a44', a); }
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 28, f = 1 + Math.sin(t * 8 + i * 1.7) * 0.18, y = -120 - (4 - Math.abs(i - 4)) * 22;
      P(c, `M${x - 26} ${y + 40} C${x - 36} ${y - 10} ${x - 6} ${y - 20} ${x} ${y - 110 * f} C${x + 12} ${y - 30} ${x + 40} ${y - 10} ${x + 26} ${y + 40} Z`, '#ff8a1f');
      P(c, `M${x - 14} ${y + 36} C${x - 20} ${y} ${x - 2} ${y - 10} ${x} ${y - 66 * f} C${x + 8} ${y - 10} ${x + 24} ${y} ${x + 14} ${y + 36} Z`, '#ffd23f'); }
    c.restore();
  }
  function beer(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    ell(c, 0, 2, 150, 18, 'rgba(0,0,0,.22)');
    P(c, 'M-120 0 L-104 -110 Q0 -150 104 -110 L120 0 Q0 30 -120 0 Z', '#a89a84'); ell(c, 0, -112, 104, 30, '#3d6f8c'); ell(c, 0, -112, 86, 22, '#6fc0c9');
    for (let i = 0; i < 7; i++) line(c, [-100 + i * 34, -100, -96 + i * 34, -6], 'rgba(90,70,50,.35)', 5);
    line(c, [-110, -118, -110, -250, 110, -250, 110, -118], '#6b4a2a', 14); line(c, [0, -250, 0, -190], '#8a6a3a', 6); rr(c, -22, -196, 44, 52, 8, '#8a6a3a');
    ell(c, 0, -112 + Math.sin(t * 2) * 2, 40, 7, 'rgba(255,255,255,.4)');
    c.restore();
  }
  function breastplate(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    rr(c, -70, -140, 140, 140, 10, '#c9a24a'); rr(c, -62, -132, 124, 124, 6, '#f7e3a1');
    const cols = ['#c0392b', '#e9a23b', '#2a9d8f', '#3b6fd0', '#7b3fa0', '#e8697d', '#4aa860', '#d8c25a', '#6aa9d8', '#b9803f', '#8ac98a', '#f4a261'];
    for (let i = 0; i < 12; i++) { const cx = -46 + (i % 3) * 46, cy = -112 + Math.floor(i / 3) * 34; ell(c, cx, cy, 21, 16, '#8a6a1f'); ell(c, cx, cy, 18, 13, cols[i]); rr(c, cx - 12, cy - 9, 12, 7, 3, 'rgba(255,255,255,.45)'); }
    c.restore();
  }

  function sandals(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    [[-30, -6, -0.12], [34, 2, 0.14]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); ell(c, 0, 0, 40, 17, '#5a3418'); ell(c, 0, -3, 34, 12, '#a86a35'); line(c, [-18, -12, 2, -2, -16, 8], '#3d2210', 7); line(c, [2, -2, 24, -3], '#3d2210', 7); c.restore(); });
    c.restore();
  }

  /* ---------- עריסה וקוביות (חדר ילדים) ---------- */
  function arisa(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    ell(c, 0, 4, 190, 20, 'rgba(0,0,0,.22)');
    [-150, 150].forEach(x => { rr(c, x - 12, -300, 24, 300, 8, '#b9803f'); ell(c, x, -304, 18, 18, '#e2b266'); });
    line(c, [-150, -250, 150, -250], '#b9803f', 16);
    for (let x = -120; x <= 120; x += 30) line(c, [x, -250, x, -110], '#d9a35a', 9);
    rr(c, -150, -128, 300, 30, 10, '#e2b266'); // מזרן
    P(c, 'M-140 -112 Q0 -80 140 -112 L140 -96 Q0 -66 -140 -96 Z', '#fff4d8');
    // חריצי מוביל כוכבים מעל
    line(c, [0, -250, 0, -400], '#9a7a4a', 8); line(c, [-66, -400, 66, -400], '#9a7a4a', 8);
    [[-60, -340], [0, -372], [60, -340]].forEach((p, i) => { const sw = Math.sin(t * 1.6 + i) * 5; line(c, [p[0], -400, p[0] + sw, p[1]], '#9a7a4a', 3); star5(c, p[0] + sw, p[1] + 14, 20, ['#ffd23f', '#ff8fb0', '#7ec8f0'][i]); });
    // מעקה קדמי נמוך כדי שהתינוק ייראה
    for (let x = -130; x <= 130; x += 30) line(c, [x, -60, x, 0], '#d9a35a', 9);
    line(c, [-150, -62, 150, -62], '#b9803f', 14);
    c.restore();
  }
  function kubiyot(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    ell(c, 10, 4, 110, 13, 'rgba(0,0,0,.2)');
    [[-60, -34, '#e8697d'], [14, -34, '#ffd166'], [-22, -102, '#6aa9d8']].forEach(q => { rr(c, q[0] - 34, q[1] - 34, 68, 68, 8, q[2]); rr(c, q[0] - 34, q[1] - 34, 68, 14, 6, 'rgba(255,255,255,.35)'); star5(c, q[0], q[1] + 4, 15, '#ffffff'); });
    ell(c, 98, -30, 30, 30, '#8ac98a'); line(c, [76, -40, 98, -56, 120, -40], '#fff', 5);
    c.restore();
  }
  function lapid(c, x, y, s, t, i) { // לפיד לילה לארמון
    c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -9, -240, 18, 240, 6, '#5a3519'); ell(c, 0, -246, 30, 12, '#c9a24a');
    glow(c, 0, -300, 240, 'rgba(255,150,50,.75)');
    const f = 1 + Math.sin(t * 9 + i * 2) * .14;
    P(c, `M-26 -250 C-34 -296 -6 -300 0 ${-250 - 112 * f} C16 -304 36 -286 26 -250 Z`, '#ff9d2e'); ell(c, 0, -278, 13, 22, '#fff0a0');
    c.restore();
  }

  /* ---------- ויחי: מיטת יעקב, ברכת הבנים, שנים עשר הבנים ---------- */
  function restHand(c, x, y, skin) { // כף פרושה על ראש
    ell(c, x, y, 39, 22, shade(skin, -0.38)); ell(c, x, y, 36, 19, skin);
    [-14, 0, 14].forEach(d => line(c, [x + d, y + 3, x + d * 1.15, y + 17], shade(skin, -0.2), 3));
  }
  function bedFrame(c) {
    ell(c, 0, 6, 470, 24, 'rgba(0,0,0,.22)');
    P(c, 'M-452 0 L-452 -330 Q-412 -392 -372 -330 L-372 0 Z', '#8a5a34', '#5a3519', 6); ell(c, -412, -378, 22, 22, '#c9a24a');
    P(c, 'M388 0 L388 -215 Q418 -252 448 -215 L448 0 Z', '#8a5a34', '#5a3519', 6); ell(c, 418, -244, 17, 17, '#c9a24a');
    rr(c, -390, -82, 796, 50, 12, '#6e4526'); rr(c, -390, -140, 790, 68, 26, '#fdf6e8');
  }
  function quilt(c, top) { // שמיכה של מבוגר: פסים, בלי כוכבים
    const d = `M-240 ${top} C-110 ${top - 22} 90 ${top + 12} 396 ${top - 4} L400 -46 Q90 -22 -246 -46 Z`;
    P(c, d, '#9a3f3a', '#6e2a28', 5);
    c.save(); c.clip(new Path2D(d));
    [-150, -10, 130, 270].forEach(x => { rr(c, x, top - 30, 36, 320, 4, '#c9893a'); rr(c, x + 46, top - 30, 10, 320, 2, '#f4ead3'); });
    rr(c, -250, top - 26, 660, 56, 4, '#f4ead3'); line(c, [-250, top + 34, 400, top + 30], '#c9a24a', 9);
    c.restore();
  }
  /* o: {state:'lie'|'sit'|'empty', x, y, s, emotion, mouth, pose, look, t, who} */
  function mita(c, o) {
    const s = o.s || 1, t = o.t || 0, who = o.who || 'yaakov', k = CAST[who], state = o.state || 'sit';
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    bedFrame(c);
    if (state === 'empty') { ell(c, -300, -168, 82, 36, '#ffffff', -0.1); ell(c, -300, -174, 62, 22, '#f1e8d6', -0.1); quilt(c, -158); c.restore(); return; }
    if (state === 'sit') {
      rr(c, -372, -350, 150, 220, 64, '#ffffff'); rr(c, -340, -300, 170, 170, 60, '#f1e8d6');
      person(c, who, { x: -120, y: -60, pose: o.pose || 'down', emotion: o.emotion, mouth: o.mouth, look: o.look, tilt: o.tilt, t: t, phase: 0.6 });
      quilt(c, -205);
      if (!o.pose || o.pose === 'down') [-1, 1].forEach(sd => restHand(c, -120 + sd * 98, -204, k.skin));
    } else {
      const st = { mouth: o.mouth || 0, blink: blinkAt(t, 0.6), emotion: o.emotion || 'warm', look: o.look == null ? 0.5 : o.look, t: t };
      ell(c, -292, -172, 118, 54, '#ffffff', -0.15);
      const headAt = fn => { c.save(); c.translate(-262, -238 + Math.sin(t * 1.6) * 2); c.rotate(o.tilt == null ? 0.16 : o.tilt); fn(); c.restore(); };
      headAt(() => head(c, k, st));
      quilt(c, -168);
      P(c, 'M-236 -160 C-190 -222 -70 -214 40 -178 C160 -196 300 -186 388 -156 L388 -140 L-236 -140 Z', '#9a3f3a');
      P(c, 'M-240 -166 C-190 -228 -90 -214 -30 -188 L-42 -140 L-244 -132 Z', '#f4ead3');
      line(c, [-205, -158, -150, -112, -66, -130], shade(k.top, -0.22), 44); line(c, [-205, -158, -150, -112, -66, -130], k.top, 36); ell(c, -60, -132, 23, 19, k.skin);
      if (o.pose === 'eyes') headAt(() => { line(c, [34, 150, 118, 66, 30, -2], shade(k.top, -0.22), 44); line(c, [34, 150, 118, 66, 30, -2], k.top, 36); ell(c, -6, -4, 59, 27, shade(k.skin, -0.38)); ell(c, -6, -4, 56, 24, k.skin); });
    }
    c.restore();
  }
  /* שיכול ידיים: יעקב מול המצלמה. ימין שלו (שמאל המסך) על אפרים הקטן שבימין המסך; שמאל שלו על מנשה שבשמאל המסך.
     o: {x, y, s, bed, emotion, mouth, boys (רגש הבנים), lift:0..1 (ידיים לפני ההנחה), t} */
  function shikul(c, o) {
    const s = o.s || 1, t = o.t || 0, y = CAST.yaakov, m = CAST.menashe, e = CAST.efraim, up = o.lift || 0;
    const py = -90, sy = py - 272, floorY = 80, bx = 178;
    c.save(); c.translate(o.x || 0, (o.y || 0) - 40); c.scale(s, s); // y=0: רגלי הבנים מעל הכתוביות
    if (o.bed !== false) { bedFrame(c); rr(c, -190, -390, 380, 270, 90, '#f1e8d6'); }
    person(c, 'yaakov', { x: 0, y: py, skip: 'both', emotion: o.emotion || 'pray', mouth: o.mouth, t: t, phase: 0.6 });
    if (o.bed !== false) quilt(c, -200);
    person(c, 'menashe', { x: -bx, y: floorY, emotion: o.boys || 'warm', look: 0.4, t: t, phase: 1.3 });
    person(c, 'efraim', { x: bx, y: floorY, emotion: o.boys || 'warm', look: -0.4, t: t, phase: 2.2 });
    const top = k => floorY - 505 * k.h - up * 70;
    // היד מונחת על צד הראש הפנימי, כדי שהכיפה תישאר גלויה (בלי זה הילדים נראים בלי כיפה)
    const hands = [[1, -bx + 62 * m.h, top(m) + 16, [112, sy + 26]], [-1, bx - 62 * e.h, top(e) + 14, [-104, sy + 70]]]; // היד הימנית מצוירת אחרונה, מעל
    hands.forEach(([side, hx, hy, el]) => {
      arm(c, side * 66, sy, el[0], el[1], hx, hy, y.top, y.skin, 40);
      restHand(c, hx, hy, y.skin);
    });
    c.restore();
  }
  const BANIM = [ // צבע, כיסוי ראש, פס, זקן, שיער, גובה: שונים לכל אחד
    ['#a93f3f', '#f1e6cc', '#7a3d22', 'short', '#4a2c18', 1.02], ['#3f6c8f', '#d8c49a', '#1d4e6f', 'long', '#d9d4cc', 1.0],
    ['#f4f1e8', '#c9d8ef', '#24315e', 'trim', '#2f1c10', 0.99], ['#a2543a', '#d8c49a', '#6b2d1a', 'short', '#2f1c10', 1.05],
    ['#4f8f7a', '#efe3c4', '#2d5a4a', 'short', '#6b3f26', 0.96], ['#6b4f9e', '#f7f4ea', '#c9a24a', 'trim', '#3b2314', 1.0],
    ['#5f8a52', '#e9dcc0', '#40513b', 'long', '#8a5a34', 1.03], ['#c78a2e', '#b9d3c8', '#2d5a4a', 'short', '#2f1c10', 0.97],
    ['#8e4a6d', '#e9dcc0', '#8a2f4a', 'trim', '#8a4b22', 1.0], ['#35588a', '#f1c9a0', '#a2543a', 'short', '#3b2314', 0.98],
    ['#fbf6e9', '#2c6fbb', '#f1c232', 'trim', '#3b2314', 1.02], ['#d9803a', '#f4ead3', '#3d5a80', 'trim', '#6b3f26', 0.9]
  ].map((b, i) => ({ h: b[5], robe: true, top: b[0], sash: i % 2 ? '#e0b050' : '#5a3a1c', skin: ['#e6ad80', '#dfa578', '#e9b48a'][i % 3], hair: b[4], beard: b[3], hat: 'keffiyeh', cloth: b[1], band: b[2], tzit: true, kip: i % 3 ? '#2d6a4f' : '#24315e' }));
  /* o: {x, y, s, gap (רוחב פנוי באמצע, 0..700), emotion, pose, t}. שתי שורות בכל צד, פנים בלי הסתרה */
  function banim12(c, o) {
    const s = o.s || 1, t = o.t || 0, gap = o.gap == null ? 620 : o.gap, half = 830;
    const step = (half - gap / 2) / 3, ps = Math.min(0.64, step / 250);
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    [-235, 25].forEach((y, row) => {
      for (let i = 0; i < 6; i++) {
        const side = i < 3 ? -1 : 1, j = i < 3 ? i : 5 - i; // j=0 בקצה החיצוני
        const x = side * (half - 70 - j * step - row * step * 0.45);
        person(c, BANIM[row * 6 + i], { x: x, y: y, s: ps, pose: o.pose || 'down', emotion: o.emotion || 'warm', look: -side * 0.6, t: t, phase: i * 0.7 + row * 1.9 });
      }
    });
    c.restore();
  }

  /* ---------- ויחי: חפצים וחיות (מקור הציור: תחתית במרכז). bubble:1 = בתוך בועת דמיון ---------- */
  function prop(draw, cy) {
    return function (c, o) {
      const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
      if (o.bubble) {
        const td = o.tail || -1, puff = (col, d) => { ell(c, 0, cy, 200 + d, 168 + d, col); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ell(c, Math.cos(a) * 186, cy + Math.sin(a) * 154, 50 + d, 46 + d, col); } };
        c.translate(0, Math.sin(t * 1.6) * 6);
        [[150, cy + 225, 27], [195, cy + 280, 17]].forEach(p => { ell(c, td * p[0], p[1], p[2] + 7, p[2] + 7, '#7b5fc0'); ell(c, td * p[0], p[1], p[2], p[2], '#fff'); });
        puff('#7b5fc0', 8); puff('#ffffff', 0);
        c.translate(0, cy); c.scale(0.9, 0.9); c.translate(0, -cy);
      } else ell(c, 0, 2, 120, 13, 'rgba(0,0,0,.2)');
      draw(c, o, t); c.restore();
    };
  }
  function eyes2(c, x, y, dx, r) { [-1, 1].forEach(s => { ell(c, x + s * dx, y, r, r * 1.2, INK); ell(c, x + s * dx + r * 0.3, y - r * 0.4, r * 0.36, r * 0.36, '#fff'); }); [-1, 1].forEach(s => ell(c, x + s * (dx + r * 2), y + r * 2, r * 1.3, r * 0.8, 'rgba(239,111,108,.55)')); }
  const smile = (c, x, y) => line(c, [x - 14, y, x, y + 14, x + 14, y], INK, 4.5);
  const dubi = prop(c => {
    const F = '#b9793f', L = '#f0d2a4';
    [-1, 1].forEach(s => { ell(c, s * 52, -28, 34, 28, F); ell(c, s * 56, -26, 18, 16, L); ell(c, s * 68, -98, 22, 42, F, s * 0.7); ell(c, s * 52, -218, 27, 27, F); ell(c, s * 52, -218, 14, 14, L); });
    ell(c, 0, -80, 62, 72, F); ell(c, 0, -70, 38, 46, L); ell(c, 0, -170, 70, 62, F); ell(c, 0, -150, 34, 27, L); ell(c, 0, -160, 13, 9, INK); smile(c, 0, -147); eyes2(c, 0, -184, 27, 8);
    P(c, 'M-4 -112 L-34 -126 L-34 -98 Z M4 -112 L34 -126 L34 -98 Z', '#e8433f'); ell(c, 0, -112, 9, 9, '#c0302c');
  }, -125);
  const buba = prop(c => {
    [-1, 1].forEach(s => { ell(c, s * 22, -8, 18, 10, '#6b4226'); ell(c, s * 58, -196, 17, 48, '#8a4b22', s * 0.35); });
    P(c, 'M-34 -130 L34 -130 L70 -12 Q0 4 -70 -12 Z', '#e8697d', '#b0435a', 4);
    for (let i = -2; i <= 2; i++) ell(c, i * 24, -30, 7, 7, '#fff3c4');
    [-1, 1].forEach(s => { line(c, [s * 28, -122, s * 60, -92, s * 66, -64], '#e8697d', 23); ell(c, s * 67, -54, 11, 11, SKIN); });
    ell(c, 0, -184, 58, 56, SKIN); P(c, 'M-58 -190 C-60 -268 60 -268 58 -190 Q30 -226 0 -228 Q-30 -226 -58 -190 Z', '#8a4b22'); ell(c, 34, -236, 18, 12, '#ffd166', 0.4);
    eyes2(c, 0, -184, 20, 7); smile(c, 0, -158);
  }, -125);
  const arye = prop((c, o, t) => {
    const F = '#f2b84b', M = '#c4701f', L = '#fff0cf', tx = 140 + Math.sin(t * 2) * 12;
    line(c, [62, -30, 160, -20, tx, -100], F, 16); ell(c, tx, -108, 20, 26, M);
    P(c, 'M-72 0 C-90 -70 -52 -130 0 -130 C52 -130 90 -70 72 0 Z', F); [-1, 1].forEach(s => ell(c, s * 30, -10, 25, 15, L));
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14; ell(c, Math.cos(a) * 72, -165 + Math.sin(a) * 68, 34, 34, M); } ell(c, 0, -165, 80, 76, M);
    [-1, 1].forEach(s => { ell(c, s * 46, -214, 20, 20, F); ell(c, s * 46, -214, 9, 9, L); });
    ell(c, 0, -160, 60, 57, F); ell(c, 0, -138, 32, 24, L); poly(c, [[-12, -152], [12, -152], [0, -140]], '#7a3a22'); smile(c, 0, -134); eyes2(c, 0, -174, 23, 8);
  }, -135);
  const ayala = prop(c => {
    const F = '#d9a066', D = '#8a5a2b', L = '#fff0d8';
    [-64, -36, 22, 50].forEach(x => { line(c, [x, -96, x, -8], F, 15); ell(c, x, -5, 10, 7, D); });
    ell(c, -8, -108, 84, 42, F); ell(c, -92, -124, 18, 14, L); line(c, [44, -118, 72, -182], F, 34);
    [-1, 1].forEach(s => { line(c, [80 + s * 14, -228, 80 + s * 34, -268, 80 + s * 28, -292], D, 8); line(c, [80 + s * 28, -260, 80 + s * 52, -270], D, 7); ell(c, 80 + s * 48, -214, 26, 12, F, s * -0.4); });
    ell(c, 80, -196, 40, 40, F); ell(c, 80, -176, 24, 18, L); ell(c, 80, -186, 10, 7, INK); smile(c, 80, -172); eyes2(c, 80, -206, 17, 6.5);
    [[-40, -120], [-10, -130], [16, -112], [-24, -98]].forEach(p => ell(c, p[0], p[1], 7, 7, L));
  }, -145);
  const zeev = prop((c, o, t) => {
    /* זאב מהצד: חוטם ארוך, אוזניים זקופות, זנב עבות, רגליים ארוכות */
    const F = '#7d8495', D = '#565c6e', L = '#eef0f5', w = Math.sin(t * 3) * 10;
    P(c, `M80 -130 C130 -150 ${150 + w} -230 ${178 + w} -248 C${196 + w} -200 ${205 + w} -130 160 -96 C135 -80 105 -90 82 -100 Z`, F);
    P(c, `M${178 + w} -248 C${188 + w} -226 ${193 + w} -208 ${194 + w} -190 L${180 + w} -202 L${174 + w} -188 L${166 + w} -208 L${154 + w} -202 C${160 + w} -222 ${168 + w} -238 ${178 + w} -248 Z`, L);
    [-18, 90].forEach(x => { line(c, [x, -100, x - 4, -10], D, 24); ell(c, x - 12, -8, 20, 11, D); });
    ell(c, 30, -118, 98, 52, F);
    [-52, 56].forEach(x => { line(c, [x, -100, x - 4, -10], F, 26); ell(c, x - 13, -8, 22, 12, L); });
    P(c, 'M-86 -196 L-4 -150 C10 -110 -20 -76 -62 -82 L-92 -140 Z', F);
    P(c, 'M-90 -150 L-30 -134 L-48 -122 L-32 -108 L-56 -102 L-50 -84 C-78 -94 -92 -120 -90 -150 Z', L);
    poly(c, [[-62, -222], [-30, -318], [-14, -200]], D); poly(c, [[-108, -222], [-98, -322], [-56, -228]], F); poly(c, [[-99, -236], [-94, -296], [-70, -234]], '#f3a6a0');
    ell(c, -74, -190, 58, 52, F);
    P(c, 'M-100 -214 C-132 -200 -160 -194 -196 -188 C-210 -176 -204 -160 -188 -158 C-150 -148 -110 -136 -76 -142 C-50 -150 -50 -190 -100 -214 Z', F);
    P(c, 'M-196 -170 C-160 -172 -120 -174 -92 -186 C-76 -170 -50 -168 -26 -176 L-42 -160 L-28 -152 C-56 -132 -100 -134 -130 -142 C-160 -148 -186 -156 -196 -170 Z', L);
    ell(c, -198, -182, 15, 13, '#2b2b35');
    line(c, [-180, -163, -138, -146, -108, -164], INK, 4.5);
    [-112, -74].forEach(x => { ell(c, x, -206, 8, 11, INK); ell(c, x + 3, -210, 3, 3, '#fff'); });
    ell(c, -66, -176, 13, 8, 'rgba(239,111,108,.55)');
  }, -160);
  const sira = prop((c, o, t) => {
    P(c, 'M-200 -6 Q-90 -26 0 -8 Q100 10 200 -12 L200 24 L-200 24 Z', '#e8c383'); P(c, 'M40 8 Q110 -14 200 -8 L200 30 L40 30 Z', '#6fc0c9');
    for (let i = 0; i < 3; i++) line(c, [70 + i * 36 + Math.sin(t * 2 + i) * 6, 14 + (i % 2) * 9, 98 + i * 36 + Math.sin(t * 2 + i) * 6, 14 + (i % 2) * 9], '#ffffff', 4);
    line(c, [-14, -70, -14, -240], '#7a4a22', 12); P(c, 'M-4 -232 Q92 -168 110 -92 L-4 -92 Z', '#fff7e0', '#c9a86a', 4); poly(c, [[-20, -240], [-72, -222], [-20, -206]], '#e8433f');
    P(c, 'M-150 -84 L150 -84 Q122 -6 60 -4 L-80 -4 Q-126 -18 -150 -84 Z', '#a8672f', '#6e4526', 6); line(c, [-128, -50, 132, -50], '#c9893a', 10); line(c, [-156, -84, 156, -84], '#7a4a22', 14);
  }, -115);
  const lechem = prop(c => {
    [[-72, -112, 66, -0.25], [62, -116, 66, 0.25], [0, -142, 74, 0]].forEach(q => { ell(c, q[0], q[1], q[2], q[2] * 0.6, '#c57d2b', q[3]); ell(c, q[0], q[1] - 8, q[2] * 0.82, q[2] * 0.4, '#eaaa4a', q[3]); [-22, 6, 32].forEach(d => line(c, [q[0] + d - 12, q[1] - 2, q[0] + d + 4, q[1] - 30], '#ffe3a6', 7)); });
    P(c, 'M-150 -100 L150 -100 L116 0 L-116 0 Z', '#c8873f', '#8a5a2b', 5);
    for (let i = -3; i <= 3; i++) line(c, [i * 40, -92, i * 31, -8], '#e0a45a', 9); [-66, -34].forEach(y => line(c, [-136 - (y + 34) * 0.3, y, 136 + (y + 34) * 0.3, y], '#a2652a', 8));
    rr(c, -162, -114, 324, 24, 12, '#a2652a'); P(c, 'M40 -104 L130 -104 L108 -42 L84 -62 L62 -40 Z', '#fffdf6'); line(c, [56, -88, 112, -88], '#2a6fbb', 6);
  }, -100);
  /* עשרה נרות קטנים ועוד נר אחד לחוד. o.lit (0..11) = כמה דולקים, ברירת מחדל כולם */
  function nerot11(c, o) {
    const s = o.s || 1, t = o.t || 0, lit = o.lit == null ? 11 : o.lit; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    rr(c, -430, -4, 620, 30, 12, '#7a4c2c'); rr(c, 290, -4, 140, 30, 12, '#7a4c2c');
    for (let i = 0; i < 10; i++) candle(c, -394 + i * 61, -2, 0.8, t, i * 1.3, i >= lit);
    candle(c, 360, -2, 1.05, t, 4.2, lit < 11);
    c.restore();
  }
  function ner(c, o) { // נר זיכרון בכוס זכוכית
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    ell(c, 0, 2, 76, 12, 'rgba(0,0,0,.22)'); glow(c, 0, -150, 220, 'rgba(255,180,70,.55)');
    P(c, 'M-52 -124 L52 -124 L44 -4 Q0 8 -44 -4 Z', 'rgba(220,240,255,.45)', '#dbeaf5', 5); P(c, 'M-47 -84 L47 -84 L42 -10 Q0 1 -42 -10 Z', '#fff0cf'); ell(c, 0, -84, 47, 9, '#fffaf0'); ell(c, 0, -124, 52, 10, 'rgba(255,255,255,.35)'); line(c, [-36, -112, -30, -24], 'rgba(255,255,255,.8)', 7);
    line(c, [0, -86, 0, -100], INK, 4);
    const f = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 15) * 0.05, dx = Math.sin(t * 6) * 3;
    P(c, `M0 -98 C-20 -110 -10 -136 ${dx} ${-98 - 68 * f} C10 -136 20 -110 0 -98 Z`, '#ff9d2e'); P(c, `M0 -102 C-9 -110 -5 -124 ${dx * .5} ${-102 - 36 * f} C5 -124 9 -110 0 -102 Z`, '#fff3b0');
    c.restore();
  }
  function mapa(c, o) { // מפה פרושה על שמיכה
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    P(c, 'M-330 -150 L330 -150 L410 60 L-410 60 Z', '#4d79c7', '#2c4f9e', 7); line(c, [-346, -122, 346, -122], '#ffd166', 9); line(c, [-386, 30, 386, 30], '#ffd166', 9);
    for (let x = -384; x <= 384; x += 48) line(c, [x, 60, x * 1.02, 82], '#ffd166', 6);
    P(c, 'M-236 -132 L240 -138 Q262 -60 290 30 L-286 36 Q-246 -52 -236 -132 Z', '#f2e2bb', '#b08a4a', 6);
    line(c, [70, -130, 20, -80, 130, -40, 80, 28], '#4fa8d8', 17); ell(c, 76, -106, 26, 13, '#4fa8d8'); ell(c, 108, -20, 34, 17, '#4fa8d8');
    [[-190, -78], [-146, -92], [-110, -70]].forEach(p => { poly(c, [[p[0] - 30, p[1] + 26], [p[0], p[1] - 22], [p[0] + 30, p[1] + 26]], '#b98a52'); poly(c, [[p[0] - 10, p[1] - 6], [p[0], p[1] - 22], [p[0] + 10, p[1] - 6]], '#fff7e6'); });
    line(c, [-188, 0, -110, -40, -40, 14, 24, -18], '#a4303a', 3); for (let i = 0; i <= 8; i++) ell(c, -188 + i * 26, 6 - Math.sin(i * 0.9) * 22, 6, 4, '#a4303a');
    [[188, -92], [200, -4], [-70, -104]].forEach(p => { rr(c, p[0] - 17, p[1] - 14, 34, 24, 3, '#d9a860'); poly(c, [[p[0] - 21, p[1] - 14], [p[0], p[1] - 34], [p[0] + 21, p[1] - 14]], '#a4532f'); });
    line(c, [-208, -10, -174, 22], '#c0302c', 9); line(c, [-174, -10, -208, 22], '#c0302c', 9);
    c.restore();
  }

  /* ---------- רקעים: back / mid / front. V = גבולות נראים בעולם ---------- */
  function sky(c, V, stops) { c.fillStyle = lin(c, 0, V.t, 0, 0, stops); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t); }
  function stars(c, V, t, n, seed, maxy) {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) { const x = V.l + r() * (V.r - V.l), y = V.t + r() * ((maxy == null ? -250 : maxy) - V.t), q = 1.4 + r() * 3.2, a = 0.55 + 0.45 * Math.sin(t * (1 + r() * 2) + i); c.save(); c.globalAlpha *= Math.max(0.15, a); if (q > 3.9) star5(c, x, y, q * 3, '#fff3c4'); else ell(c, x, y, q, q, '#fff'); c.restore(); }
  }
  function hill(c, V, y, amp, freq, ph, col) {
    c.beginPath(); c.moveTo(V.l, V.b);
    for (let x = V.l; x <= V.r + 40; x += 40) c.lineTo(x, y + Math.sin(x * freq + ph) * amp + Math.sin(x * freq * 2.3 + ph * 2) * amp * 0.35);
    c.lineTo(V.r + 40, V.b); c.closePath(); fill(c, col);
  }
  function cloud(c, x, y, s, col) { ell(c, x, y, 90 * s, 34 * s, col); ell(c, x - 40 * s, y - 18 * s, 46 * s, 34 * s, col); ell(c, x + 28 * s, y - 28 * s, 54 * s, 42 * s, col); }
  function palm(c, x, y, s, t, col) {
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [0, 0, 30, -150, 10, -330], col || '#7a4a22', 34);
    for (let i = 0; i < 7; i++) line(c, [0, -62 - i * 38 + 22, 36, -62 - i * 38 + 22], 'rgba(0,0,0,.14)', 5);
    const sw = Math.sin(t * 0.8 + x) * 8;
    [[-190, -300], [-150, -420], [-30, -470], [110, -440], [190, -330], [-120, -230], [150, -240]].forEach((p, i) => { c.beginPath(); c.moveTo(10, -330); c.quadraticCurveTo((p[0] + 10) / 2, p[1] - 50, p[0] + sw, p[1] + 20); c.quadraticCurveTo((p[0] + 10) / 2, p[1] + 20, 10, -310); fill(c, i % 2 ? '#2f7a45' : '#3f9556'); });
    ell(c, -4, -312, 17, 20, '#a8601f'); ell(c, 30, -308, 17, 20, '#8f4f16');
    c.restore();
  }
  function windowArch(c, x, y, w, h, skyStops, t, moon, day, nosun) {
    c.save();
    c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath();
    c.strokeStyle = '#6e4526'; c.lineWidth = 34; c.stroke(); c.clip();
    c.fillStyle = lin(c, 0, y - h, 0, y, skyStops); c.fillRect(x - w / 2, y - h, w, h);
    if (day && !nosun) { glow(c, x + w * 0.2, y - h * 0.36, 130, 'rgba(255,210,110,.7)'); ell(c, x + w * 0.2, y - h * 0.36, 34, 34, '#ffd45e'); }
    const r = rnd(7); for (let i = 0; !day && i < 18; i++) { c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); ell(c, x - w / 2 + r() * w, y - h + r() * h * 0.7, 3, 3, '#fff'); c.restore(); }
    if (moon) { glow(c, x + w * 0.18, y - h * 0.68, 150, 'rgba(255,240,180,.5)'); c.save(); ell(c, x + w * 0.18, y - h * 0.68, 46, 46, '#fff3c0'); ell(c, x + w * 0.18 + 20, y - h * 0.68 - 12, 40, 40, skyStops[0][1]); c.restore(); }
    hill(c, { l: x - w / 2, r: x + w / 2, b: y }, y - h * 0.2, 22, 0.02, 1, day ? '#6f9b55' : '#1d2a4d');
    c.restore();
    line(c, [x, y - h, x, y], '#6e4526', 12); line(c, [x - w / 2, y - h * 0.48, x + w / 2, y - h * 0.48], '#6e4526', 12);
    rr(c, x - w / 2 - 36, y - 6, w + 72, 32, 10, '#8a5a34');
  }
  function floor(c, V, y, col, planks) {
    c.fillStyle = col; c.fillRect(V.l, y, V.r - V.l, V.b - y);
    if (planks) for (let i = 0; i < 7; i++) { const yy = y + 12 + i * i * 7 + i * 14; line(c, [V.l, yy, V.r, yy], shade(planks, -0.18), 3); for (let x = Math.floor(V.l / 380) * 380 + (i % 2) * 190; x < V.r; x += 380) line(c, [x, yy, x - 4, yy + 24 + i * 12], shade(planks, -0.18), 3); }
  }

  const DAYSKY = [[0, '#5aa9e6'], [0.65, '#bfe3f5'], [1, '#ffe6b0']];
  const BG = {
    /* חדר ילדים בלילה */
    cheder: {
      back(c, V, t, day) {
        c.fillStyle = lin(c, 0, V.t, 0, 0, day ? [[0, '#e9b97a'], [1, '#ffe2ae']] : [[0, '#232a5c'], [1, '#4b4a8c']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
        const r = rnd(11); for (let i = 0; !day && i < 46; i++) { c.save(); c.globalAlpha = 0.16; star5(c, V.l + r() * (V.r - V.l), V.t + r() * (-V.t), 8 + r() * 8, '#ffe9a8'); c.restore(); }
        windowArch(c, -430, -250, 330, 470, day ? DAYSKY : [[0, '#0d1440'], [1, '#34408a']], t, !day, day);
        // מדף וספרים
        rr(c, 250, -540, 420, 24, 8, '#7a4c2c'); const cols = ['#e8697d', '#ffd166', '#6aa9d8', '#8ac98a', '#b48ade', '#f4a261'];
        let x = 270; for (let i = 0; i < 9; i++) { const w = 26 + (i * 7) % 18, h = 70 + (i * 23) % 40; rr(c, x, -540 - h, w, h, 5, cols[i % 6]); line(c, [x + 5, -540 - h + 14, x + w - 5, -540 - h + 14], '#fff6', 4); x += w + 5; }
        ell(c, 646, -572, 30, 30, '#caa15f'); ell(c, 626, -600, 12, 12, '#caa15f'); ell(c, 666, -600, 12, 12, '#caa15f'); ell(c, 638, -576, 4, 4, INK); ell(c, 656, -576, 4, 4, INK);
      },
      mid(c, V, t) {
        floor(c, V, -36, '#6b4a3a', '#6b4a3a'); ell(c, 0, 40, 620, 78, '#b5485f'); ell(c, 0, 40, 520, 60, '#d9707f'); ell(c, 0, 40, 380, 40, '#f0a38e');
        rr(c, 600, -190, 190, 170, 16, '#8a5a34'); line(c, [620, -110, 770, -110], '#6e4526', 7); ell(c, 695, -146, 10, 10, '#f1c232'); ell(c, 695, -70, 10, 10, '#f1c232');
        if (!V.day) glow(c, 695, -300, 460, 'rgba(255,180,80,.42)'); rr(c, 686, -260, 18, 76, 7, '#c9a24a'); P(c, 'M640 -250 L750 -250 L724 -346 L666 -346 Z', '#ffdb8a');
      },
      front(c, V, t) { c.save(); c.globalAlpha = 0.96; P(c, `M${V.l} ${V.t} L${V.l + 190} ${V.t} C${V.l + 150} -520 ${V.l + 40} -330 ${V.l + 110} 60 L${V.l} 80 Z`, '#8e3b63'); P(c, `M${V.l + 60} ${V.t} C${V.l + 80} -540 ${V.l} -300 ${V.l + 52} 66 L${V.l + 24} 70 C${V.l - 20} -320 ${V.l + 36} -560 ${V.l + 20} ${V.t} Z`, '#762f52'); c.restore(); }
    },
    /* בית לפני שבת */
    shulchan: {
      back(c, V, t, w) {
        c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#8a4a2f'], [0.6, '#d98f55'], [1, '#e9ad6c']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
        for (let x = Math.floor(V.l / 120) * 120; x < V.r; x += 120) { c.fillStyle = 'rgba(255,240,210,.07)'; c.fillRect(x, V.t, 46, V.b - V.t); }
        const sk = w ? w.sky : [[0, '#2b2a6b'], [0.6, '#b0508a'], [1, '#ff9d5c']];
        windowArch(c, -470, -290, 300, 430, sk, t, !!(w && w.moon), w && w.day, w && w.door);
        if (!(w && w.door)) windowArch(c, 470, -290, 300, 430, sk, t, false, w && w.day, true);
        c.save(); if (w && w.door) c.translate(-130, 0);
        // תמונה של ירושלים
        rr(c, -150, -760, 300, 200, 14, '#7a4c2c'); rr(c, -132, -742, 264, 164, 6, '#9fd0ee'); [[-112, 70], [-62, 104], [-4, 62], [44, 88]].forEach(a => rr(c, a[0], -578 - a[1], 54, a[1], 4, '#f0d9a8')); ell(c, 22, -682, 30, 26, '#f1c232'); rr(c, -132, -596, 264, 18, 2, '#d9b97a');
        c.restore();
        [-300, 300].forEach(x => glow(c, x, -640, 260, 'rgba(255,190,90,.35)'));
      },
      mid(c, V) { floor(c, V, -24, '#7d4b28', '#7d4b28'); },
      front(c, V, t) { glow(c, V.l + 120, V.b - 260, 330, 'rgba(255,200,120,.22)'); }
    },
    /* מדבר ושיירה */
    midbar: {
      back(c, V, t) {
        sky(c, V, [[0, '#3567b5'], [0.55, '#f0a860'], [1, '#ffe0a0']]);
        glow(c, 420, -380, 420, 'rgba(255,230,150,.75)'); ell(c, 420, -380, 92, 92, '#fff0bd');
        [[-700, -690, 1.1], [-150, -760, .8], [760, -640, .9]].forEach((q, i) => cloud(c, q[0] + ((t * 6 * (i + 1)) % 120), q[1], q[2], 'rgba(255,240,225,.75)'));
        hill(c, V, -330, 46, 0.0031, 1.2, '#d98e57');
        hill(c, V, -240, 50, 0.0041, 3.6, '#e5a35c');
      },
      mid(c, V, t) { hill(c, V, -120, 34, 0.0027, 0.4, '#f0bd6b'); hill(c, V, -30, 12, 0.004, 2.2, '#f6cd7d'); const r = rnd(5); for (let i = 0; i < 70; i++) ell(c, V.l + r() * (V.r - V.l), -10 + r() * (V.b), 4 + r() * 6, 3, '#d99e52'); },
      front(c, V, t) { hill(c, V, 170, 40, 0.0036, 4.1, '#c9823f'); palm(c, V.r - 60, 210, 0.9, t); }
    },
    /* דרך ושדה בשקיעה */
    sade: {
      back(c, V, t) {
        sky(c, V, [[0, '#46408f'], [0.5, '#e46b73'], [1, '#ffcf7d']]);
        glow(c, -260, -330, 460, 'rgba(255,200,110,.75)'); ell(c, -260, -330, 110, 110, '#ffe3a0');
        [[-720, -720, 1], [300, -690, 1.2], [820, -780, .8]].forEach((q, i) => cloud(c, q[0] + ((t * 5 * (i + 1)) % 140), q[1], q[2], 'rgba(255,196,190,.7)'));
        hill(c, V, -300, 52, 0.0029, 2.2, '#8a4f7a'); hill(c, V, -215, 42, 0.0044, 0.7, '#9a7a4a');
      },
      mid(c, V, t) {
        hill(c, V, -130, 26, 0.0025, 1.4, '#8fae48'); hill(c, V, -45, 10, 0.004, 3, '#a8bf52');
        P(c, `M-120 -135 C20 -90 -260 -20 -420 ${V.b} L420 ${V.b} C160 -20 80 -80 -60 -135 Z`, '#e8c383');
        const r = rnd(23); for (let i = 0; i < 90; i++) { const x = V.l + r() * (V.r - V.l), y = -30 + r() * (V.b + 20); if (Math.abs(x) < 360 && y > -20) continue; line(c, [x, y, x + Math.sin(t * 2 + i) * 4, y - 22 - r() * 16], '#6f8f34', 4); if (r() > 0.7) ell(c, x + Math.sin(t * 2 + i) * 4, y - 34, 8, 8, r() > 0.5 ? '#fff3d0' : '#ffd23f'); }
        palm(c, -760, -80, 0.8, t); palm(c, 790, -100, 0.66, t);
      },
      front(c, V, t) { const r = rnd(31); for (let i = 0; i < 150; i++) { const x = V.l + r() * (V.r - V.l); if (Math.abs(x) < 520) continue; line(c, [x, V.b, x + Math.sin(t * 1.5 + i) * 10 + (r() - .5) * 40, V.b - 70 - r() * 110], r() > .5 ? '#566f24' : '#6d872e', 9); } }
    },
    /* ארמון במצרים */
    armon: {
      back(c, V, t) {
        c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#a8743a'], [1, '#e9c27a']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
        for (let y = -120; y > V.t; y -= 86) { line(c, [V.l, y, V.r, y], 'rgba(110,70,30,.2)', 4); for (let x = Math.floor(V.l / 200) * 200 + ((y / 86) % 2 ? 100 : 0); x < V.r; x += 200) line(c, [x, y, x, y - 86], 'rgba(110,70,30,.2)', 4); }
        // פתח אל הנוף
        c.save(); c.beginPath(); c.rect(-330, -620, 660, 540); c.clip();
        c.fillStyle = lin(c, 0, -620, 0, -80, [[0, '#3f8fd0'], [1, '#bfe6f2']]); c.fillRect(-330, -620, 660, 540);
        poly(c, [[-250, -190], [-90, -390], [70, -190]], '#e0a95c'); poly(c, [[-90, -390], [70, -190], [-40, -190]], '#c4873f');
        poly(c, [[30, -190], [160, -330], [300, -190]], '#e8b66a'); poly(c, [[160, -330], [300, -190], [200, -190]], '#cc9148');
        c.fillStyle = '#e5bd75'; c.fillRect(-330, -190, 660, 120); palm(c, 250, -130, 0.42, t); palm(c, -270, -120, 0.34, t); c.restore();
        rr(c, -380, -668, 760, 54, 8, '#7a4c24'); rr(c, -366, -620, 40, 540, 6, '#b9854a'); rr(c, 326, -620, 40, 540, 6, '#b9854a');
        for (let x = -360; x < 360; x += 48) poly(c, [[x, -664], [x + 24, -622], [x + 48, -664]], x % 96 ? '#2c6fbb' : '#f1c232');
      },
      mid(c, V, t) {
        floor(c, V, -80, '#c9975a'); for (let i = -9; i <= 9; i++) line(c, [i * 130, -80, i * 330, V.b], 'rgba(120,70,30,.35)', 4); [-60, -10, 60, 160].forEach(y => line(c, [V.l, y, V.r, y], 'rgba(120,70,30,.35)', 4));
        P(c, `M-130 -80 L130 -80 L290 ${V.b} L-290 ${V.b} Z`, '#a4303a'); line(c, [-112, -80, -262, V.b], '#f1c232', 10); line(c, [112, -80, 262, V.b], '#f1c232', 10);
        [-790, -520, 520, 790].forEach(x => column(c, x, -60));
        [-405, 405].forEach((x, i) => { rr(c, x - 6, -330, 12, 270, 4, '#7a4c24'); ell(c, x, -334, 40, 14, '#c9a24a'); glow(c, x, -380, 200, 'rgba(255,160,60,.5)'); const f = 1 + Math.sin(t * 9 + i * 2) * .14; P(c, `M${x - 24} -340 C${x - 30} -380 ${x - 4} -380 ${x} ${-340 - 82 * f} C${x + 14} -386 ${x + 32} -370 ${x + 24} -340 Z`, '#ff9d2e'); ell(c, x, -352, 11, 18, '#fff0a0'); });
      },
      front(c, V) { [V.l + 20, V.r - 20].forEach(x => { rr(c, x - 76, V.t, 152, V.b - V.t, 20, '#8a5a30'); c.fillStyle = 'rgba(255,230,170,.18)'; c.fillRect(x - 40, V.t, 26, V.b - V.t); }); }
    },
    /* שמי כוכבים */
    kochavim: {
      back(c, V, t) { sky(c, V, [[0, '#070b2e'], [0.6, '#1c2a6e'], [1, '#6b4a9a']]); stars(c, V, t, 190, 3, -190); glow(c, -560, -640, 340, 'rgba(190,200,255,.35)'); ell(c, -560, -640, 66, 66, '#fdf6d0'); ell(c, -530, -662, 58, 58, '#101953'); hill(c, V, -230, 54, 0.003, 4, '#2b2560'); },
      mid(c, V, t) { hill(c, V, -80, 30, 0.0026, 1.9, '#2f3a5e'); hill(c, V, -22, 8, 0.004, .3, '#3a4a6a'); },
      front(c, V, t) { hill(c, V, 190, 30, 0.0039, 2.9, '#161c3a'); }
    },
    /* היאור */
    yeor: {
      back(c, V, t, noPyr) {
        sky(c, V, [[0, '#4a86c8'], [0.7, '#ffd59a'], [1, '#ffe9bd']]); glow(c, 520, -520, 330, 'rgba(255,230,150,.7)'); ell(c, 520, -520, 70, 70, '#fff2c0');
        if (!noPyr) { poly(c, [[-700, -250], [-470, -520], [-230, -250]], '#d9a460'); poly(c, [[-470, -520], [-230, -250], [-400, -250]], '#bb8442'); poly(c, [[-330, -250], [-170, -430], [0, -250]], '#e4b470'); }
        c.fillStyle = '#c9a258'; c.fillRect(V.l, -260, V.r - V.l, 60); [-60, 240, 650, 820, -860].forEach((x, i) => palm(c, x, -225, 0.36 + (i % 3) * .05, t));
      },
      mid(c, V, t) {
        c.fillStyle = lin(c, 0, -210, 0, V.b, [[0, '#6fc0c9'], [1, '#1f6f8c']]); c.fillRect(V.l, -210, V.r - V.l, V.b + 210);
        const r = rnd(41); for (let i = 0; i < 80; i++) { const y = -190 + r() * 330, x = V.l + ((r() * (V.r - V.l) + t * 30) % (V.r - V.l)); line(c, [x, y, x + 30 + r() * 60, y], 'rgba(255,255,255,.4)', 4); }
        hill(c, V, -8, 10, 0.004, 1, '#c9a862');
      },
      front(c, V, t) { const r = rnd(9); for (let i = 0; i < 70; i++) { const x = (i % 2 ? V.l : V.r - 300) + r() * 300, h = 180 + r() * 260, sw = Math.sin(t * 1.3 + i) * 16; line(c, [x, V.b, x, V.b - h * .6, x + sw, V.b - h], '#3d7a3a', 10); if (i % 3 === 0) ell(c, x + sw, V.b - h - 24, 13, 34, '#8a5a2b'); } }
    }
  };
  BG.yam_suf = Object.assign({}, BG.yeor, { back: (c, V, t) => BG.yeor.back(c, V, t, true) });
  /* וריאציות לפי שעה: לפני שבת = אור אחר הצהריים; סעודת ליל שבת = לילה */
  BG.shulchan_yom = Object.assign({}, BG.shulchan, { back: (c, V, t) => BG.shulchan.back(c, V, t, { sky: DAYSKY, day: true }) });
  BG.shulchan_delet = Object.assign({}, BG.shulchan, { back: (c, V, t) => BG.shulchan.back(c, V, t, { sky: DAYSKY, day: true, door: true }) });
  BG.shulchan_layla = Object.assign({}, BG.shulchan, { back: (c, V, t) => BG.shulchan.back(c, V, t, { sky: [[0, '#0d1440'], [1, '#34408a']], moon: true }) });
  BG.cheder_yom = { back: (c, V, t) => BG.cheder.back(c, V, t, true), mid: (c, V, t) => BG.cheder.mid(c, Object.assign({ day: true }, V), t), front: BG.cheder.front };
  /* קיר פנוי לאור יום, למקום שבו עומדים ארון ומרפסת */
  BG.kir_yom = {
    back(c, V) { c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#e9b97a'], [1, '#ffe2ae']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t); },
    mid(c, V) { floor(c, V, -36, '#8a6248', '#8a6248'); ell(c, 0, 40, 620, 78, '#b5485f'); ell(c, 0, 40, 520, 60, '#d9707f'); },
    front() {}
  };
  /* בית לבנים של פעם (שמות) */
  function bayit(night) {
    return {
      back(c, V, t) {
        c.fillStyle = lin(c, 0, V.t, 0, 0, night ? [[0, '#4a3350'], [1, '#8a5a48']] : [[0, '#c98f55'], [1, '#ecc184']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
        for (let y = -40, j = 0; y > V.t; y -= 74, j++) { line(c, [V.l, y, V.r, y], 'rgba(90,50,20,.22)', 4); for (let x = Math.floor(V.l / 170) * 170 + (j % 2) * 85; x < V.r; x += 170) line(c, [x, y, x, y - 74], 'rgba(90,50,20,.22)', 4); }
        windowArch(c, -520, -330, 190, 270, night ? [[0, '#0d1440'], [1, '#34408a']] : DAYSKY, t, night, !night);
        rr(c, 380, -500, 300, 22, 8, '#7a4c2c'); [[430, '#b5603a'], [525, '#c9975a'], [615, '#a4532f']].forEach(a => { ell(c, a[0], -542, 34, 44, a[1]); rr(c, a[0] - 18, -596, 36, 18, 6, a[1]); });
        if (night) glow(c, 520, -640, 380, 'rgba(255,180,80,.45)');
      },
      mid(c, V) { floor(c, V, -30, '#9a6a42'); rr(c, -520, -14, 1040, 92, 40, '#b5804f'); for (let i = -6; i <= 6; i++) line(c, [i * 78, -8, i * 80, 70], '#d9a86a', 8); },
      front() {}
    };
  }
  BG.bayit = bayit(false); BG.bayit_layla = bayit(true);

  /* חדר ילדים בבוקר: קירות כחולים בהירים, חלון שמש, מדף צעצועים */
  BG.chadar_boker = {
    back(c, V, t) {
      c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#9fd0ee'], [1, '#dff1fa']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      for (let x = Math.floor(V.l / 140) * 140; x < V.r; x += 140) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, V.t, 56, V.b - V.t); }
      windowArch(c, 380, -250, 360, 480, DAYSKY, t, false, true);
      glow(c, 380, -360, 420, 'rgba(255,230,150,.55)');
      rr(c, -690, -520, 380, 24, 8, '#c9955e'); const cols = ['#e8697d', '#ffd166', '#6aa9d8', '#8ac98a', '#b48ade'];
      cols.forEach((q, i) => { rr(c, -670 + i * 70, -520 - 52 - (i % 2) * 14, 56, 52 + (i % 2) * 14, 8, q); star5(c, -642 + i * 70, -552 - (i % 2) * 7, 12, '#fff'); });
      rr(c, -250, -700, 220, 150, 12, '#c9955e'); rr(c, -236, -686, 192, 122, 6, '#fff7e0'); ell(c, -140, -626, 40, 40, '#ffd23f'); [[-200, '#e8697d'], [-170, '#6aa9d8'], [-80, '#8ac98a']].forEach(a => line(c, [a[0], -600, a[0] + 20, -652], a[1], 10));
    },
    mid(c, V, t) {
      floor(c, V, -36, '#d9a870', '#d9a870'); ell(c, -40, 56, 560, 70, '#6aa9d8'); ell(c, -40, 56, 460, 54, '#ffd166'); ell(c, -40, 56, 330, 38, '#e8697d');
      glow(c, 380, -60, 420, 'rgba(255,235,170,.4)');
      ell(c, 540, -14, 38, 38, '#e8433f'); ell(c, 532, -22, 12, 12, 'rgba(255,255,255,.6)');
    },
    front(c, V, t) { c.save(); P(c, `M${V.r} ${V.t} L${V.r - 150} ${V.t} C${V.r - 120} -540 ${V.r - 40} -300 ${V.r - 90} 70 L${V.r} 80 Z`, '#ffe9a8'); P(c, `M${V.r - 52} ${V.t} C${V.r - 70} -520 ${V.r} -300 ${V.r - 40} 66 L${V.r - 24} 70 C${V.r + 10} -300 ${V.r - 30} -540 ${V.r - 20} ${V.t} Z`, '#f2cf72'); c.restore(); }
  };
  /* חצר הבית: קיר אבן, עץ, חבל כביסה, תנור חימר */
  BG.chatzer = {
    back(c, V, t) {
      sky(c, V, [[0, '#5aa9e6'], [0.7, '#cfeaf8'], [1, '#ffeec2']]);
      cloud(c, -540 + ((t * 5) % 120), -700, 1, 'rgba(255,255,255,.85)'); cloud(c, 420 + ((t * 4) % 100), -640, 0.8, 'rgba(255,255,255,.85)');
      for (let i = 0; i < 6; i++) { const x = -980 + i * 380; rr(c, x, -460 - (i % 3) * 36, 330, 460 + (i % 3) * 36, 6, i % 2 ? '#ecd9b0' : '#e2c795'); rr(c, x + 120, -250, 90, 200, 40, '#7a4c2c'); rr(c, x + 30, -380, 56, 70, 28, '#7aa9c7'); }
      hill(c, V, -160, 14, 0.004, 1, '#c9b27a');
    },
    mid(c, V, t) {
      c.fillStyle = '#d8b878'; c.fillRect(V.l, -50, V.r - V.l, V.b + 50); const r = rnd(8); for (let i = 0; i < 60; i++) ell(c, V.l + r() * (V.r - V.l), -30 + r() * (V.b), 5 + r() * 8, 3, '#c49c58');
      // עץ
      rr(c, 560, -460, 66, 460, 18, '#7a4a22'); [[600, -520, 190, '#4f9a4a'], [520, -580, 150, '#5fae55'], [690, -600, 140, '#459044']].forEach(a => ell(c, a[0], a[1], a[2], a[2] * 0.8, a[3]));
      [[560, -540], [650, -640], [490, -600]].forEach(a => ell(c, a[0], a[1], 9, 9, '#ffb347'));
      // תנור חימר
      P(c, 'M-780 -2 C-800 -150 -720 -250 -640 -250 C-560 -250 -480 -150 -500 -2 Z', '#c27a4a'); ell(c, -640, -110, 62, 56, '#3a2417'); ell(c, -640, -250, 26, 10, '#a35f33');
      // חבל כביסה
      line(c, [-980, -520, -240, -470, 593, -505], '#6b4f35', 5); [[-760, '#e8697d'], [-560, '#6aa9d8'], [-380, '#ffd166'], [-130, '#8ac98a']].forEach((a, i) => { const sw = Math.sin(t * 1.8 + i) * 6, ry = x => { const u = (-1480 + Math.sqrt(1480 * 1480 + 372 * (x + 980))) / 186; return (1 - u) * (1 - u) * -520 + 2 * u * (1 - u) * -470 + u * u * -505; }, yl = ry(a[0] - 36) - 3, yr = ry(a[0] + 36) - 3; P(c, `M${a[0] - 36} ${yl} L${a[0] + 36} ${yr} L${a[0] + 30 + sw} -400 L${a[0] - 30 + sw} -400 Z`, a[1]); });
    },
    front(c, V, t) { const r = rnd(19); for (let i = 0; i < 70; i++) { const x = V.l + r() * (V.r - V.l); if (Math.abs(x) < 420) continue; line(c, [x, V.b, x + Math.sin(t * 1.6 + i) * 8, V.b - 60 - r() * 90], r() > .5 ? '#5a8f3c' : '#6fa648', 8); } }
  };
  /* ארמון בלילה: אותו אולם, כהה, עם לפידים וירח בפתח */
  BG.armon_layla = {
    back(c, V, t) {
      BG.armon.back(c, V, t);
      c.fillStyle = 'rgba(14,16,58,.66)'; c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      c.save(); c.beginPath(); c.rect(-330, -620, 660, 540); c.clip();
      c.fillStyle = lin(c, 0, -620, 0, -80, [[0, '#070b2e'], [1, '#2a2f78']]); c.fillRect(-330, -620, 660, 540);
      stars(c, { l: -330, r: 330, t: -620, b: -80 }, t, 40, 5, -250);
      glow(c, 180, -480, 190, 'rgba(255,245,190,.55)'); ell(c, 180, -480, 44, 44, '#fff3c0'); ell(c, 198, -492, 38, 38, '#101953');
      poly(c, [[-250, -190], [-90, -390], [70, -190]], '#2b2a5e'); poly(c, [[30, -190], [160, -330], [300, -190]], '#34346c');
      c.fillStyle = '#1a1c4a'; c.fillRect(-330, -190, 660, 120); c.restore();
    },
    mid(c, V, t) {
      BG.armon.mid(c, V, t);
      c.fillStyle = 'rgba(10,12,48,.5)'; c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      [-405, 405].forEach((x, i) => { glow(c, x, -360, 330, 'rgba(255,150,50,.8)'); const f = 1 + Math.sin(t * 9 + i * 2) * .14; P(c, `M${x - 24} -340 C${x - 30} -380 ${x - 4} -380 ${x} ${-340 - 82 * f} C${x + 14} -386 ${x + 32} -370 ${x + 24} -340 Z`, '#ff9d2e'); ell(c, x, -352, 11, 18, '#fff0a0'); });
    },
    front(c, V, t) { BG.armon.front(c, V, t); [V.l + 160, V.r - 160].forEach((x, i) => glow(c, x, -300, 380, 'rgba(255,140,50,.28)')); }
  };
  /* אוהל מבפנים: יריעות פסים, מנורות שמן ושטיחים */
  BG.ohel = {
    back(c, V, t) {
      c.fillStyle = lin(c, 0, V.t, 0, 0, [[0, '#6b3f28'], [0.6, '#b97c48'], [1, '#d9a266']]); c.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
      for (let i = -9; i <= 9; i++) poly(c, [[i * 22 - 8, -1000], [i * 22 + 8, -1000], [i * 190 + 44, -60], [i * 190 - 44, -60]], i % 2 ? 'rgba(90,40,20,.28)' : 'rgba(255,225,170,.14)');
      line(c, [V.l, -332, V.r, -332], '#8e3b2f', 14); line(c, [V.l, -268, V.r, -268], '#8e3b2f', 14);
      for (let x = Math.floor(V.l / 70) * 70; x < V.r; x += 70) poly(c, [[x, -300], [x + 35, -322], [x + 70, -300], [x + 35, -278]], '#f1c232');
      [-620, 620].forEach(x => { line(c, [x, -1000, x, -530], '#4a2c18', 7); glow(c, x, -500, 270, 'rgba(255,180,80,.55)'); P(c, `M${x - 52} -520 Q${x} -450 ${x + 52} -520 Z`, '#c9a24a'); const f = 1 + Math.sin(t * 9 + x) * .12; P(c, `M${x - 13} -522 C${x - 18} -548 ${x - 2} -550 ${x} ${-522 - 54 * f} C${x + 8} -550 ${x + 18} -540 ${x + 13} -522 Z`, '#ffd23f'); });
    },
    mid(c, V) {
      floor(c, V, -60, '#a86f42'); line(c, [V.l, -60, V.r, -60], '#6b3f28', 10);
      rr(c, -740, -34, 1480, 190, 24, '#8e3b2f'); rr(c, -700, -12, 1400, 146, 16, '#c9893a'); rr(c, -660, 8, 1320, 106, 12, '#8e3b2f');
      for (let x = -600; x <= 600; x += 150) poly(c, [[x - 50, 62], [x, 22], [x + 50, 62], [x, 102]], '#f4ead3');
      [[-830, '#2c6fbb'], [830, '#5f8a52']].forEach(a => { rr(c, a[0] - 110, -110, 220, 100, 46, a[1]); line(c, [a[0] - 60, -100, a[0] - 60, -20], '#f1c232', 9); line(c, [a[0] + 60, -100, a[0] + 60, -20], '#f1c232', 9); });
    },
    front(c, V) { [-1, 1].forEach(sd => { const e = sd < 0 ? V.l : V.r; P(c, `M${e} ${V.t} L${e - sd * 120} ${V.t} Q${e - sd * 25} -480 ${e - sd * 45} 90 L${e} 110 Z`, '#8a4a2a'); line(c, [e - sd * 115, V.t, e - sd * 27, -480, e - sd * 45, 90], '#f1c232', 9); }); }
  };
  /* פתח האוהל מבחוץ, יריעה מורמת על מוטות. הדמויות עומדות בפתח (x בין -280 ל-280) */
  BG.petach_ohel = {
    back(c, V, t) {
      sky(c, V, [[0, '#5aa9e6'], [0.65, '#bfe3f5'], [1, '#ffe6b0']]);
      cloud(c, -760 + (t * 5) % 120, -700, 0.9, 'rgba(255,255,255,.85)'); cloud(c, 700 + (t * 4) % 100, -760, 0.8, 'rgba(255,255,255,.85)');
      hill(c, V, -260, 40, 0.0033, 2, '#d9a060'); hill(c, V, -170, 24, 0.0045, 4, '#e5b36c');
    },
    mid(c, V, t) {
      hill(c, V, -50, 8, 0.004, 1, '#f0c678');
      P(c, 'M-700 -30 L-520 -560 L0 -720 L520 -560 L700 -30 Z', '#a8714a', '#6b3f28', 9);
      [-600, -480, 480, 600].forEach(x => line(c, [x * 0.82, -560, x, -40], '#8e5a3a', 22));
      P(c, 'M-330 -30 L-300 -440 Q0 -520 300 -440 L330 -30 Z', '#4a2a22'); c.save(); c.globalAlpha *= 0.8; glow(c, 0, -200, 330, 'rgba(255,180,90,.6)'); c.restore();
      rr(c, -300, -46, 600, 40, 10, '#8e3b2f');
      const w = Math.sin(t * 1.4) * 7;
      [-430, 430].forEach(x => { line(c, [x, 0, x, -430], '#7a4a22', 15); line(c, [x, -430, x * 1.62, 0], '#8a6a4a', 4); });
      P(c, `M-300 -440 Q0 -520 300 -440 L432 ${-430 + w} Q0 ${-505 + w} -432 ${-430 + w} Z`, '#c48a58', '#6b3f28', 7);
      line(c, [-428, -434 + w, 0, -506 + w, 428, -434 + w], '#f1c232', 9);
    },
    front(c, V, t) { hill(c, V, 185, 22, 0.0036, 4.1, '#d9a45c'); palm(c, V.r - 40, 200, 0.85, t); }
  };
  /* מערת המכפלה מבחוץ: גבעת סלע בשדה עם עצים, פתח סגור באבן גדולה */
  BG.maara = {
    back(c, V, t) {
      sky(c, V, [[0, '#4a5fa8'], [0.55, '#e99a78'], [1, '#ffdc95']]); glow(c, 560, -600, 380, 'rgba(255,220,140,.65)'); ell(c, 560, -600, 68, 68, '#fff0bd');
      cloud(c, -620 + (t * 5) % 130, -720, 1, 'rgba(255,215,205,.75)'); hill(c, V, -290, 44, 0.003, 1.1, '#8a6a8a'); hill(c, V, -200, 30, 0.0042, 3.3, '#a8885a');
    },
    mid(c, V, t) {
      hill(c, V, -70, 14, 0.003, 2, '#9fae58');
      P(c, 'M-580 -20 C-540 -250 -430 -270 -370 -400 C-290 -540 -120 -500 -30 -560 C120 -600 250 -500 330 -430 C460 -380 540 -240 600 -20 Z', '#c9ad84', '#8a7254', 9);
      [[-420, -190, 130], [-200, -430, 150], [230, -380, 120], [420, -170, 140], [20, -490, 100]].forEach(a => line(c, [a[0] - a[2] / 2, a[1], a[0], a[1] - 18, a[0] + a[2] / 2, a[1] + 6], '#a58c68', 8));
      P(c, 'M-190 -30 L-190 -220 Q-190 -370 0 -370 Q190 -370 190 -220 L190 -30 Z', '#e5cfa6', '#8a7254', 9);
      for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; line(c, [Math.cos(a) * 140, -220 + Math.sin(a) * 100, Math.cos(a) * 188, -220 + Math.sin(a) * 148], '#a58c68', 5); }
      P(c, 'M-132 -30 L-132 -200 Q-132 -310 0 -310 Q132 -310 132 -200 L132 -30 Z', '#4a3428');
      ell(c, 12, -138, 112, 112, '#b59a74'); ell(c, 4, -146, 96, 96, '#c9b08a'); line(c, [-44, -180, -10, -140, -28, -100], '#a58c68', 6);
      [[-700, 1], [710, 1.1], [-850, 0.75]].forEach(a => { rr(c, a[0] - 18 * a[1], -250 * a[1], 36 * a[1], 250 * a[1], 12, '#6b4a2a'); [[0, -300, 120], [-70, -250, 85], [75, -255, 90]].forEach(q => ell(c, a[0] + q[0] * a[1], q[1] * a[1], q[2] * a[1], q[2] * 0.78 * a[1], '#4f7f45')); });
      P(c, `M-110 -30 L110 -30 L260 ${V.b} L-260 ${V.b} Z`, '#e3c58c');
    },
    front(c, V, t) { const r = rnd(29); for (let i = 0; i < 120; i++) { const x = V.l + r() * (V.r - V.l); if (Math.abs(x) < 450) continue; line(c, [x, V.b, x + Math.sin(t * 1.5 + i) * 9, V.b - 55 - r() * 90], r() > .5 ? '#5f7f34' : '#7a9440', 8); if (r() > .8) ell(c, x, V.b - 90, 9, 9, '#fff3d0'); } }
  };
  function column(c, x, y) {
    rr(c, x - 62, y - 26, 124, 34, 8, '#a4703c'); rr(c, x - 46, y - 620, 92, 600, 10, '#e8c98c'); c.fillStyle = 'rgba(120,70,30,.22)'; c.fillRect(x + 16, y - 620, 26, 596);
    [-90, -122, -540, -572].forEach((q, i) => { c.fillStyle = i % 2 ? '#c1483c' : '#2c6fbb'; c.fillRect(x - 47, y + q, 94, 22); });
    P(c, `M${x - 46} ${y - 616} C${x - 50} ${y - 660} ${x - 90} ${y - 676} ${x - 104} ${y - 712} L${x + 104} ${y - 712} C${x + 90} ${y - 676} ${x + 50} ${y - 660} ${x + 46} ${y - 616} Z`, '#2a9d8f');
    [-60, -20, 20, 60].forEach(d => line(c, [x + d * .5, y - 620, x + d, y - 700], '#f1c232', 8)); rr(c, x - 116, y - 740, 232, 30, 8, '#b9854a');
  }

  window.ART = { mita, shikul, banim12, mapa, dubi, buba, arye, ayala, zeev, sira, lechem, nerot11, ner, sandals, gedi, tzon, mateh, sneh, beer, breastplate, arisa, kubiyot, lapid, baby, teiva, reeds, pot, BG, CAST, person, hug, kidHug, DAYSKY, windowArch, cat, candle, challah, cup, shabbatTable, bed, camel, wagon, horse, chariot, kinor, star5, glow, rnd, lin, rad, ell, rr, line, P, poly, shade };
})();
