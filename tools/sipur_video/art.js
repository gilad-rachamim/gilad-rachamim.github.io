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
    yaakov:  { h: 1.00, robe: true, top: '#7d5a9e', sash: '#e0b050', skin: '#e9b48a', hair: '#e9e6df', beard: 'long', hat: 'keffiyeh', cloth: '#f4ead3', band: '#8a5a2b' },
    yosef:   { h: 1.02, robe: true, top: '#fbf6e9', sash: '#d9a21b', skin: '#e8b185', hair: '#3b2314', beard: 'trim', hat: 'nemes', cloth: '#2c6fbb', band: '#f1c232', collarGold: true, cape: '#b8323a' },
    yehuda:  { h: 1.04, robe: true, top: '#a2543a', sash: '#3d5a80', skin: '#dfa578', hair: '#2f1c10', beard: 'short', hat: 'keffiyeh', cloth: '#d8c49a', band: '#6b2d1a' },
    ach:     { h: 0.98, robe: true, top: '#5f8a52', sash: '#c9893a', skin: '#e6ad80', hair: '#4a2c18', beard: 'short', hat: 'keffiyeh', cloth: '#e9dcc0', band: '#40513b' },
    ach2:    { h: 1.02, robe: true, top: '#3f6c8f', sash: '#d8a13a', skin: '#dfa578', hair: '#d9d4cc', beard: 'long', hat: 'keffiyeh', cloth: '#f1e6cc', band: '#7a3d22' },
    ach3:    { h: 0.86, robe: true, top: '#c78a2e', sash: '#4f6d3a', skin: '#e9b48a', hair: '#6b3f26', hat: 'keffiyeh', cloth: '#b9d3c8', band: '#2d5a4a' },
    eved:    { h: 0.96, robe: true, top: '#e9dfc4', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', hat: 'egypt' },
    memune:  { h: 0.96, robe: true, top: '#e9dfc4', sash: '#2a9d8f', skin: '#c98e62', hair: '#1f140c', hat: 'keffiyeh', cloth: '#f7f4ea', band: '#2a9d8f' },
    paro:    { h: 1.04, robe: true, top: '#f7f0da', sash: '#1d6fa5', skin: '#cf9668', hair: '#1f140c', beard: 'paro', hat: 'crown', collarGold: true, cape: '#6d3aa0' },
    saba:    { h: 0.96, robe: false, top: '#7a6a58', pants: '#3b3b46', skin: SKIN, hair: '#e6e2da', beard: 'long', hat: 'kippa', kippa: '#222', collar: '#fff', strings: true },
    savta:   { h: 0.92, robe: true, top: '#4f7aa8', skin: '#f2c6a4', hair: '#d9d4cc', hat: 'mitpachat', cloth: '#a5c4b4', lashes: true },
    yocheved: { h: 0.97, robe: true, top: '#3f7a6a', sash: '#c9893a', skin: '#e9b48a', hair: '#4a2c18', hat: 'mitpachat', cloth: '#b5485f', lashes: true },
    miriam:  { h: 0.66, robe: true, top: '#d9803a', sash: '#3d5a80', skin: '#e9b48a', hair: '#4a2c18', hat: 'pony', bow: '#2a9d8f', lashes: true, kid: true },
    child:   { h: 0.58, robe: true, top: '#e9a23b', sash: '#a2543a', skin: '#e8b185', hair: '#4a2c18', hat: 'none', kid: true }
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
      case 'reach': return [[s * 40 + 40, 40], [s * 20 + 135, 30 + sway]];
      case 'chin': return s > 0 ? [[70, 80], [4, 4]] : [[-30, 70], [26, 100]];
      case 'gesture': return s > 0 ? [[74, 56], [104 + Math.sin(t * 2.6) * 20, 4 + Math.cos(t * 3.1) * 18]] : [[-44, 72], [-24, 122]];
      default: return [[s * 40, 68], [s * 34 + sway * 0.4, 138]];
    }
  }

  function face(c, k, st) {
    const t = st.t || 0, em = st.emotion || 'warm', lk = st.look || 0;
    const closed = em === 'joy' || em === 'sleep' || em === 'pray' || em === 'cry';
    const ex = 31, ey = -4;
    [-1, 1].forEach(s => {
      const x = s * ex + lk * 6;
      if (closed) {
        if (em === 'joy') line(c, [x - 15, ey + 4, x, ey - 13, x + 15, ey + 4], INK, 6);
        else line(c, [x - 15, ey - 2, x, ey + 10, x + 15, ey - 2], INK, 6);
      } else {
        const bl = Math.max(0.08, 1 - (st.blink || 0));
        const big = (em === 'wow' || em === 'worry') ? 1.12 : 1;
        c.save(); c.translate(x, ey); c.scale(1, bl);
        ell(c, 0, 0, 17 * big, 20 * big, '#fff');
        ell(c, lk * 3.5, 2, 11 * big, 13 * big, k.kid ? '#4a2a14' : '#3f2614');
        ell(c, lk * 3.5 + 4, -4, 4.6, 5, '#fff'); ell(c, lk * 3.5 - 4, 6, 2, 2, '#fff');
        c.restore();
        if (bl < 0.3) line(c, [x - 15, ey, x, ey + 6, x + 15, ey], INK, 5);
        else { line(c, [x - 17, ey - 8 * bl, x, ey - 27 * bl * big, x + 17, ey - 8 * bl], INK, k.lashes ? 5.5 : 3.5); if (k.lashes) line(c, [x + s * 15, ey - 11 * bl, x + s * 24, ey - 17 * bl], INK, 4); }
      }
      // גבות
      const bc = k.beard === 'long' ? '#cfc9bd' : shade(k.hair, -0.15);
      const wy = em === 'worry' || em === 'cry' ? -8 : 0, up = em === 'wow' ? -10 : 0;
      line(c, [x - s * 16, -34 + wy + up, x, -41 + up, x + s * 17, -33 - wy + up], bc, k.kid ? 5 : 7.5);
    });
    // לחיים
    c.save(); c.globalAlpha *= 0.42; ell(c, -52 + lk * 5, 24, 17, 11, '#ef6f6c'); ell(c, 52 + lk * 5, 24, 17, 11, '#ef6f6c'); c.restore();
    // אף
    line(c, [lk * 8 - 7, 18, lk * 8, 27, lk * 8 + 8, 19], shade(k.skin, -0.28), 5);
    if (em === 'cry') { const d = (t * 0.6) % 1; ell(c, -40, 18 + d * 40, 5, 8, 'rgba(150,215,255,.95)'); ell(c, 40, 14 + ((d + .5) % 1) * 40, 5, 8, 'rgba(150,215,255,.95)'); }
  }

  function mouth(c, k, st) {
    const m = st.mouth || 0, x = (st.look || 0) * 6, em = st.emotion || 'warm';
    const y = (k.beard === 'long' || k.beard === 'short') ? 47 : 45;
    if (m <= 0) {
      if (em === 'worry' || em === 'cry') line(c, [x - 17, y + 6, x, y - 4, x + 17, y + 6], '#8a2f2a', 5.5);
      else if (em === 'wow') ell(c, x, y + 2, 10, 12, '#7c2320');
      else if (em === 'joy') { P(c, `M${x - 24} ${y - 5} Q${x} ${y + 30} ${x + 24} ${y - 5} Z`, '#7c2320'); P(c, `M${x - 17} ${y - 3} Q${x} ${y + 3} ${x + 17} ${y - 3} Z`, '#fff'); }
      else line(c, [x - 20, y - 2, x, y + 15, x + 20, y - 2], '#8a2f2a', 6);
      return;
    }
    const w = [0, 15, 19, 22][m], h = [0, 8, 15, 23][m];
    ell(c, x, y + h * 0.35, w, h, '#7c2320');
    if (m >= 2) { ell(c, x, y + h * 0.85, w * 0.6, h * 0.38, '#e5707a'); rr(c, x - w * 0.6, y + h * 0.35 - h * 0.97, w * 1.2, h * 0.3, 3, '#fff'); }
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
      [[-56, -84], [-20, -104], [20, -104], [56, -84], [0, -118]].forEach(p => ell(c, p[0], p[1], 7, 7, '#fff3c4'));
    } else if (k.hat === 'keffiyeh') {
      P(c, 'M-92 -40 C-90 -132 90 -132 92 -40 Q0 -88 -92 -40 Z', k.cloth); line(c, [-90, -48, 0, -92, 90, -48], k.band, 14);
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
  }

  function torso(c, k, st) {
    const col = st.pj && k.pajama ? k.pajama : k.top;
    if (k.cape) P(c, 'M-86 -292 C-132 -220 -140 -80 -146 -8 L146 -8 C140 -80 132 -220 86 -292 Z', k.cape);
    if (k.robe) {
      P(c, 'M-70 -304 C-96 -240 -100 -120 -122 -16 Q0 12 122 -16 C100 -120 96 -240 70 -304 Q0 -330 -70 -304 Z', col);
      P(c, 'M26 -310 C60 -240 70 -110 92 -8 Q110 -10 122 -16 C100 -120 96 -240 70 -304 Z', shade(col, -0.13));
      if (k.sash) { P(c, 'M-86 -172 Q0 -152 86 -172 L89 -142 Q0 -120 -89 -142 Z', k.sash); P(c, 'M-34 -142 L-48 -70 L-20 -72 L-14 -138 Z', shade(k.sash, -0.12)); }
      line(c, [-50, -40, -56, -100, -48, -128], shade(col, -0.18), 5);
      ell(c, -44, -10, 32, 14, '#6b4226'); ell(c, 44, -10, 32, 14, '#6b4226');
    } else {
      const pc = st.pj && k.pajama ? shade(k.pajama, -0.1) : k.pants;
      rr(c, -66, -138, 54, 132, 22, pc); rr(c, 12, -138, 54, 132, 22, pc);
      ell(c, -42, -9, 36, 15, st.pj ? '#f0d9b5' : '#4a2f1d'); ell(c, 42, -9, 36, 15, st.pj ? '#f0d9b5' : '#4a2f1d');
      P(c, 'M-70 -304 C-94 -260 -90 -180 -86 -118 Q0 -98 86 -118 C90 -180 94 -260 70 -304 Q0 -330 -70 -304 Z', col);
      P(c, 'M30 -312 C58 -250 62 -180 58 -112 Q72 -114 86 -118 C90 -180 94 -260 70 -304 Z', shade(col, -0.11));
      if (k.tzitzit && !st.pj) {
        P(c, 'M-66 -300 L-70 -124 L-30 -118 L-28 -304 Z', '#fffdf6'); P(c, 'M66 -300 L70 -124 L30 -118 L28 -304 Z', '#fffdf6');
        [-68, -34, 34, 68].forEach((x, i) => { const s = Math.sin(st.t * 2 + i) * 4; line(c, [x, -122, x + s, -90, x + s * 1.6, -62], '#fffdf6', 5); line(c, [x + 5, -122, x + 9 + s, -92, x + 6 + s, -70], '#e9e4d4', 3); });
      }
      if (k.strings && !st.pj) { [-80, -60, 60, 80].forEach((x, i) => { const s = Math.sin(st.t * 2 + i) * 4; line(c, [x, -122, x + s, -86, x + s * 1.6, -50], '#5a3a22', 10); line(c, [x, -122, x + s, -86, x + s * 1.6, -50], '#fffdf6', 6); }); }
      if (st.pj) { for (let i = 0; i < 3; i++) ell(c, 0, -266 + i * 46, 7, 7, '#fff6d8'); }
      else if (k.collar) { P(c, 'M-34 -314 L0 -272 L34 -314 L22 -322 Q0 -310 -22 -322 Z', k.collar); }
    }
    if (k.collarGold) { P(c, 'M-62 -308 Q0 -230 62 -308 Q0 -282 -62 -308 Z', '#f1c232'); line(c, [-48, -290, 0, -240, 48, -290], '#1d6fa5', 7); }
  }

  /* o: {who, x, y, s, pose, emotion, face, look, mouth, pj, sit} */
  function person(c, who, o) {
    const k = CAST[who] || CAST.ach, t = o.t || 0, ph = o.phase || 0;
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
    const st = { mouth: o.mouth || 0, blink: blinkAt(t, ph), emotion: o.emotion || 'warm', look: o.look || 0, t: t, pj: o.pj };
    torso(c, k, st);
    const col = st.pj && k.pajama ? k.pajama : (k.tzitzit ? '#f4f1e8' : k.top);
    const front = [], rightHand = -(o.face || 1);
    [-1, 1].forEach(side => {
      if (o.skip === side) return; // הזרוע הזו מצוירת בנפרד (חיבוק)
      const pose = o.pose || 'down';
      const a = armsFor(pose, side, t + ph, rightHand);
      const sx = side * 66, sy = -272;
      const draw = () => arm(c, sx, sy, sx + a[0][0], sy + a[0][1], sx + a[1][0], sy + a[1][1], col, k.skin, 38);
      if (pose === 'eyes' && side === rightHand) front.push(draw); else draw();
    });
    const tilt = (o.tilt || 0) + Math.sin(t * 0.9 + ph) * 0.035 + (o.mouth ? Math.sin(t * 3.4) * 0.018 : 0);
    c.save();
    c.translate(0, -318); c.rotate(tilt); c.translate(0, -84 + (o.mouth ? -o.mouth * 1.2 : 0));
    if (k.kid) c.scale(1.14, 1.14);
    head(c, k, st);
    c.restore();
    front.forEach(f => f());
    if (o.hold) { // חפץ ביד: נע ומתהפך יחד עם הדמות
      const a = armsFor(o.pose || 'down', 1, t + ph, rightHand), hx = 66 + a[1][0], hy = -272 + a[1][1];
      if (o.hold === 'cup') cup(c, hx, hy + 24, 1.3, '#4fb8f5');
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
    ell(c, 24, 0, 82, 42, '#f7f1e3'); line(c, [-4, -36, 22, 2, 8, 38], '#8fc3e8', 11); line(c, [44, -38, 68, 0, 52, 37], '#8fc3e8', 11);
    ell(c, -56, -6, 45, 43, '#f7f1e3'); ell(c, -56, -3, 34, 33, SKIN);
    if (o.cry) { line(c, [-73, -12, -66, -6, -59, -12], INK, 4); line(c, [-52, -12, -45, -6, -38, -12], INK, 4); ell(c, -56, 14, 10, 12, '#7c2320'); }
    else { line(c, [-73, -8, -66, -14, -59, -8], INK, 4); line(c, [-52, -8, -45, -14, -38, -8], INK, 4); line(c, [-64, 9, -56, 17, -48, 9], '#8a2f2a', 4); }
    ell(c, -76, 6, 7, 5, 'rgba(239,111,108,.5)'); ell(c, -36, 6, 7, 5, 'rgba(239,111,108,.5)');
    c.restore();
  }
  function teiva(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, (o.y || 0) + (o.rock ? Math.sin(t * 1.8) * 9 : 0)); c.scale(s, s);
    if (o.rock) c.rotate(Math.sin(t * 1.3) * 0.08);
    ell(c, 0, 2, 180, 18, 'rgba(0,0,0,.22)');
    const body = o.tar ? '#3f2c22' : '#c9a258', weave = o.tar ? '#6a503c' : '#8f6b2c', top = o.weave ? -70 : -110;
    const open = o.lid !== 'on';
    if (open) ell(c, 0, top, 168, 32, o.clay ? '#b0713f' : '#8f6b2c');
    if (o.baby) baby(c, { x: 0, y: top - 14, s: 1.05, t: t });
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
    P(c, 'M-48 -92 C-88 -60 -70 0 -36 0 L36 0 C70 0 88 -60 48 -92 Z', '#b5603a'); ell(c, 0, -92, 52, 15, '#8a4526'); ell(c, 0, -92, 40, 10, o.col || '#2a1c15');
    line(c, [6, -96, 62, -176], '#7a4a22', 11); ell(c, 4, -93, 14, 8, o.col || '#2a1c15');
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
      back(c, V, t) {
        sky(c, V, [[0, '#4a86c8'], [0.7, '#ffd59a'], [1, '#ffe9bd']]); glow(c, 520, -520, 330, 'rgba(255,230,150,.7)'); ell(c, 520, -520, 70, 70, '#fff2c0');
        poly(c, [[-700, -250], [-470, -520], [-230, -250]], '#d9a460'); poly(c, [[-470, -520], [-230, -250], [-400, -250]], '#bb8442'); poly(c, [[-330, -250], [-170, -430], [0, -250]], '#e4b470');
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
  function column(c, x, y) {
    rr(c, x - 62, y - 26, 124, 34, 8, '#a4703c'); rr(c, x - 46, y - 620, 92, 600, 10, '#e8c98c'); c.fillStyle = 'rgba(120,70,30,.22)'; c.fillRect(x + 16, y - 620, 26, 596);
    [-90, -122, -540, -572].forEach((q, i) => { c.fillStyle = i % 2 ? '#c1483c' : '#2c6fbb'; c.fillRect(x - 47, y + q, 94, 22); });
    P(c, `M${x - 46} ${y - 616} C${x - 50} ${y - 660} ${x - 90} ${y - 676} ${x - 104} ${y - 712} L${x + 104} ${y - 712} C${x + 90} ${y - 676} ${x + 50} ${y - 660} ${x + 46} ${y - 616} Z`, '#2a9d8f');
    [-60, -20, 20, 60].forEach(d => line(c, [x + d * .5, y - 620, x + d, y - 700], '#f1c232', 8)); rr(c, x - 116, y - 740, 232, 30, 8, '#b9854a');
  }

  window.ART = { baby, teiva, reeds, pot, BG, CAST, person, hug, kidHug, DAYSKY, windowArch, cat, candle, challah, cup, shabbatTable, bed, camel, wagon, horse, chariot, kinor, star5, glow, rnd, lin, rad, ell, rr, line, P, poly, shade };
})();
