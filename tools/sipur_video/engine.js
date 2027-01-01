/* מנוע הבמה: draw(frame) דטרמיניסטי. הנתונים מגיעים מ-render.py */
(() => {
  const A = window.ART, TAU = Math.PI * 2;
  let D, cv, cx, off, ox;
  const FONT = (px, w) => `${w || 900} ${px}px RubikH, RubikL, sans-serif`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => k * k * (3 - 2 * k);

  /* ---------- אביזרים שחסרים ב-art.js ---------- */
  function bowl(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.ell(c, 0, 2, 100, 14, 'rgba(0,0,0,.22)');
    A.P(c, 'M-82 -50 L82 -50 L62 0 L-62 0 Z', '#2f86d6'); A.ell(c, 0, -50, 82, 20, '#7cc0ff'); A.ell(c, 0, -52, 66, 13, '#8a4f22');
    for (let i = 0; i < 12; i++) A.ell(c, -48 + (i * 37) % 98, -60 - (i % 3) * 6, 12, 9, i % 2 ? '#b9712f' : '#9b5a26');
    if (o.bread) { A.ell(c, -36, -66, 40, 22, '#d99a45'); A.ell(c, 32, -68, 42, 23, '#e3a852'); A.ell(c, -2, -84, 36, 20, '#eab868'); [-12, 0, 12].forEach(d => A.line(c, [d - 4, -96, d + 4, -76], '#a86a22', 4)); } else { A.ell(c, -2, -24, 14, 11, '#fff'); [-16, 0, 14].forEach(x => A.ell(c, x, -38, 5, 6, '#fff')); }
    c.restore();
  }
  function donkey(c, o) {
    const s = o.s || 1, g = '#9a948c', d = '#6f6a63'; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s * (o.face || 1), s);
    [-56, -34, 40, 62].forEach(x => { A.line(c, [x, -88, x, -6], g, 17); A.ell(c, x, -5, 12, 8, '#2b2320'); });
    A.line(c, [-84, -118, -112, -60], d, 10); A.ell(c, 0, -112, 94, 46, g); A.line(c, [62, -122, 100, -178], g, 46);
    A.ell(c, 108, -232, 11, 40, d, -0.2); A.ell(c, 136, -230, 11, 40, g, 0.25);
    A.ell(c, 128, -180, 50, 28, g, 0.5); A.ell(c, 160, -162, 22, 20, '#e6ded2'); A.ell(c, 128, -192, 6, 7, '#2b2320');
    for (let i = 0; i < 26; i++) A.line(c, [150 + (i * 23) % 90, -4 - (i % 4) * 9, 168 + (i * 31) % 90, -22 - (i % 5) * 8], i % 2 ? '#e8bd45' : '#c9962a', 6);
    c.restore();
  }
  function basin(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.ell(c, 0, 4, 118, 18, 'rgba(0,0,0,.22)');
    A.P(c, 'M-110 -62 L110 -62 L82 0 L-82 0 Z', '#c58b3c'); A.ell(c, 0, -62, 110, 26, '#e3b062'); A.ell(c, 0, -62, 92, 18, '#4fb8f5');
    [[-44, -92], [10, -112], [52, -88]].forEach(p => A.ell(c, p[0], p[1], 7, 11, '#9fdcff'));
    c.restore();
  }
  function door(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    A.rr(c, -190, -660, 380, 660, 24, '#6b4122'); A.rr(c, -160, -630, 320, 630, 14, '#1d2a52');
    if (o.day) { // אור יום בפתח: שמיים, שמש ודשא
      c.fillStyle = A.lin(c, 0, -630, 0, 0, A.DAYSKY); c.fillRect(-160, -620, 320, 620);
      A.glow(c, -70, -520, 150, 'rgba(255,220,110,.85)'); A.ell(c, -70, -520, 46, 46, '#ffd23f');
      c.fillStyle = '#8fbf52'; c.fillRect(-160, -90, 320, 90);
    } else for (let i = 0; i < 9; i++) A.ell(c, -130 + (i * 97) % 270, -600 + (i * 61) % 230, 5, 5, '#fff3b0');
    A.P(c, 'M160 -630 L262 -596 L262 22 L160 0 Z', '#a8692f'); A.ell(c, 244, -300, 11, 11, '#f1c232');
    if (!o.nomez) { c.save(); c.translate(-175, -535); c.rotate(0.22); A.rr(c, -15, -52, 30, 104, 12, '#2b1708'); A.rr(c, -11, -48, 22, 96, 9, '#f4f6fa'); A.line(c, [0, -34, 0, 34], '#d9a21b', 6); c.restore(); }
    c.restore();
  }
  function chair(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    A.ell(c, 0, 4, 110, 16, 'rgba(0,0,0,.2)');
    [-80, 62].forEach(x => A.rr(c, x, -320, 18, 320, 8, '#7a4a24'));
    [-300, -240].forEach(y => A.rr(c, -70, y, 140, 26, 10, '#a8692f'));
    A.rr(c, -94, -112, 188, 26, 10, '#8a5a34');
    c.restore();
  }
  function chanukiah(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.rr(c, -50, -10, 100, 12, 6, '#c9a24a'); A.rr(c, -7, -50, 14, 42, 5, '#d9b45c'); A.rr(c, -128, -58, 256, 12, 6, '#e8c870');
    [-112, -84, -56, -28, 28, 56, 84, 112].forEach(x => { A.rr(c, x - 5, -84, 10, 28, 4, '#d9b45c'); A.ell(c, x, -86, 11, 6, '#f1d58a'); });
    A.rr(c, -6, -124, 12, 70, 5, '#d9b45c'); A.ell(c, 0, -126, 13, 7, '#f1d58a');
    c.restore();
  }
  function basket(c, o) {
    const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.ell(c, 0, 0, 170, 20, 'rgba(0,0,0,.22)');
    if (o.tail) A.cat(c, { x: 40, y: -170, s: 0.9, t, peek: 1 });
    A.ell(c, -60, -176, 78, 40, '#7fd1c4'); A.ell(c, 62, -170, 82, 36, '#ff9fb2'); A.ell(c, 4, -186, 70, 34, '#fff3d6');
    if (o.cat) A.cat(c, { x: 0, y: -150, s: 1.05, t, sleep: 1 });
    A.P(c, 'M-150 -170 L150 -170 L118 0 L-118 0 Z', '#c8873f');
    for (let i = 0; i < 4; i++) A.line(c, [-140 + i * 8, -135 + i * 36, 140 - i * 8, -135 + i * 36], '#a2652a', 10);
    for (let i = -3; i <= 3; i++) A.line(c, [i * 40, -164, i * 32, -6], '#e0a45a', 9);
    A.rr(c, -160, -184, 320, 26, 13, '#a2652a');
    c.restore();
  }
  function sock(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.ell(c, 14, 6, 70, 10, 'rgba(0,0,0,.25)');
    A.line(c, [-26, -58, -20, -14], '#e8433f', 36); A.line(c, [-20, -14, 48, -10], '#e8433f', 34);
    A.line(c, [-40, -52, -12, -55], '#fff', 9); A.line(c, [-38, -36, -10, -39], '#fff', 9); A.ell(c, 50, -10, 17, 17, '#ffd166');
    c.restore();
  }
  function curtain(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    A.windowArch(c, 0, -230, 280, 420, A.DAYSKY, o.t || 0, false, true);
    A.rr(c, -230, -700, 460, 18, 9, '#6e4526');
    A.P(c, 'M-210 -690 L-40 -690 C-60 -470 -120 -330 -90 -30 L-220 -30 C-190 -300 -230 -500 -210 -690 Z', '#8e3b63');
    A.P(c, 'M210 -690 L110 -690 C120 -470 170 -330 130 -30 L220 -30 C190 -300 230 -500 210 -690 Z', '#8e3b63');
    [-180, -130, 175].forEach(x => A.line(c, [x, -660, x + 12, -360, x - 4, -60], '#a85480', 10));
    c.restore();
  }
  function closet(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    A.rr(c, -170, -620, 340, 620, 18, '#8a5a34'); A.rr(c, -148, -596, 296, 560, 8, '#4a2d18');
    A.line(c, [-140, -540, 140, -540], '#d9b97a', 8);
    [['#6aa9d8', -112], ['#ffd166', -46], ['#e8697d', 20], ['#8ac98a', 86]].forEach(a => { A.line(c, [a[1] + 22, -540, a[1] + 22, -512], '#d9b97a', 4); A.P(c, `M${a[1]} -514 L${a[1] + 46} -514 L${a[1] + 58} -300 L${a[1] - 12} -300 Z`, a[0]); });
    A.rr(c, -134, -190, 268, 66, 10, '#a8692f'); A.rr(c, -134, -112, 268, 66, 10, '#a8692f'); A.ell(c, 0, -157, 10, 10, '#f1c232'); A.ell(c, 0, -79, 10, 10, '#f1c232');
    A.P(c, 'M-170 -620 L-252 -590 L-252 22 L-170 0 Z', '#a8692f'); A.P(c, 'M170 -620 L252 -590 L252 22 L170 0 Z', '#a8692f');
    A.ell(c, -234, -300, 10, 10, '#f1c232'); A.ell(c, 234, -300, 10, 10, '#f1c232');
    c.restore();
  }
  function balcony(c, o) {
    c.save(); c.translate(o.x || 0, o.y || 0);
    A.rr(c, -180, -660, 360, 660, 20, '#fdf6e8'); c.fillStyle = A.lin(c, 0, -636, 0, -40, A.DAYSKY); c.fillRect(-154, -636, 308, 612);
    A.glow(c, 70, -520, 140, 'rgba(255,210,110,.7)'); A.ell(c, 70, -520, 40, 40, '#ffd45e');
    [[-154, 120, 150], [-34, 90, 210], [56, 98, 120]].forEach(a => A.rr(c, a[0], -230 - a[2], a[1], a[2] + 40, 4, '#f0d9a8'));
    c.fillStyle = '#c9a97c'; c.fillRect(-154, -190, 308, 166);
    A.line(c, [-154, -210, 154, -210], '#4a4f66', 16); for (let x = -130; x <= 130; x += 44) A.line(c, [x, -210, x, -30], '#4a4f66', 9);
    A.rr(c, 100, -92, 46, 62, 8, '#b5603a'); [[104, -112], [124, -128], [142, -108]].forEach(p => A.ell(c, p[0], p[1], 18, 18, '#4f9a4a'));
    A.line(c, [0, -636, 0, -214], '#fdf6e8', 12);
    c.restore();
  }
  function foot(c, o) {
    const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(s, s);
    A.line(c, [-60, 4, -6, -8], '#6aa9d8', 40); A.ell(c, 14, -22, 22, 34, '#f2c29a', 0.35);
    [[10, -58, 10], [25, -53, 8], [36, -44, 7], [43, -33, 6]].forEach(p => A.ell(c, p[0], p[1], p[2], p[2], '#f2c29a'));
    c.restore();
  }
  function bigq(c, o, t) {
    c.save(); c.translate(o.x || 0, (o.y || 0) + Math.sin(t * 2.4) * 14); c.rotate(Math.sin(t * 1.7) * 0.08);
    c.font = FONT(220 * (o.s || 1)); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = '#3a1768'; c.strokeText('?', 0, 0); c.fillStyle = '#ffe14d'; c.fillText('?', 0, 0); c.restore();
  }

  function item(c, it, t, k, mouth, vx) {
    const x = (it.from != null ? it.from + (it.x - it.from) * ease(clamp(k * 1.7, 0, 1)) : it.x || 0) * vx;
    const y = (it.y || 0) - (it.hop ? Math.abs(Math.sin(t * 5.2 + (it.x || 0))) * 46 : 0);
    const o = Object.assign({}, it, { x, y, t });
    if (window.FACES) { const C = A.CAST && A.CAST[it.k], T = c.getTransform(), s = it.s || 1; let p = null;
      if (C) p = [x, y - 402 * s * C.h, 92 * s * C.h * (C.kid ? 1.14 : 1)];
      else if (it.k === 'cat') p = [x, y - 95 * s, 75 * s];
      else if (it.k === 'baby') p = [x - 56 * s, y, 40 * s];
      if (p) window.FACES.push({ k: it.k, x: T.a * p[0] + T.c * p[1] + T.e, y: T.b * p[0] + T.d * p[1] + T.f, r: p[2] * T.a }); }
    if (A.EXTRA && A.EXTRA[it.k]) return A.EXTRA[it.k](c, o);
    switch (it.k) {
      case 'baby': return A.baby(c, Object.assign({ kippa: 1 }, o));
      case 'sandals': return A.sandals(c, o);
      case 'teiva': return A.teiva(c, o);
      case 'reeds': return A.reeds(c, o);
      case 'pot': return A.pot(c, o);
      case 'cat': return A.cat(c, o);
      case 'table': return A.shabbatTable(c, Object.assign(o, { y: undefined, w: (it.w || 1300) * Math.max(vx, 0.8), loaf: vx < 1 ? 0.55 : 0.86 }));
      case 'bed': return A.bed(c, o);
      case 'hug': return A.hug(c, o);
      case 'kidhug': return A.kidHug(c, o);
      case 'sock': return sock(c, o);
      case 'curtain': return curtain(c, o);
      case 'closet': return closet(c, o);
      case 'balcony': return balcony(c, o);
      case 'foot': return foot(c, o);
      case 'cup': return A.cup(c, x, y, it.s || 1, it.water ? '#4fb8f5' : null);
      case 'donkey': return donkey(c, o);
      case 'basin': return basin(c, o);
      case 'door': return door(c, o);
      case 'bowl': return bowl(c, o);
      case 'basket': return basket(c, o);
      case 'chair': return chair(c, o);
      case 'chanukiah': return chanukiah(c, o);
      case 'gedi': return A.gedi(c, o);
      case 'tzon': return A.tzon(c, o);
      case 'mateh': return A.mateh(c, o);
      case 'sneh': return A.sneh(c, o);
      case 'beer': return A.beer(c, o);
      case 'choshen': return A.breastplate(c, o);
      case 'arisa': return A.arisa(c, o);
      case 'kubiyot': return A.kubiyot(c, o);
      case 'lapid': return A.lapid(c, x, y, it.s || 1, t, it.ph || 0);
      case 'q': return bigq(c, o, t);
      case 'camel': return A.camel(c, x, y, it.s || 1, t, it.ph || 0);
      case 'wagon': return A.wagon(c, x, y, it.s || 1, t);
      case 'mita': case 'shikul': o.mouth = it.talk ? mouth : 0; return A[it.k](c, o);
      case 'banim12': case 'mapa': case 'dubi': case 'buba': case 'arye': case 'ayala': case 'zeev': case 'sira': case 'lechem': case 'nerot11': case 'ner': return A[it.k](c, o);
      default:
        o.mouth = it.talk ? mouth : 0; o.walk = it.from != null && k < 0.55; o.phase = it.phase != null ? it.phase : Math.abs(it.x || 0) / 97;
        return A.person(c, it.k, o);
    }
  }

  /* ציור שוט: k = התקדמות 0..1 */
  function scene(c, W, H, sh, k, t, mouth) {
    const V = D.vertical, base = (V ? 1.3 : 1) * W / (V ? 1080 : 1920), vx = V ? 0.55 : 1;
    const m = sh.cam || [0, 1.05, 0, 1.15], e = ease(clamp(k, 0, 1));
    const camx = (m[0] + (m[2] - m[0]) * e) * vx, zr = m[1] + (m[3] - m[1]) * e;
    const fy = (V ? 1330 : 840) * H / (V ? 1920 : 1080) + (zr - 1) * (V ? 190 : 120) * base + (sh.dy || 0) * (V ? 0 : 1) * W / 1920;
    const bg = A.BG[sh.bg || 'shulchan'];
    const layer = (par, zk, fn) => {
      const z = (1 + (zr - 1) * zk) * base, lx = camx * par;
      c.save(); c.translate(W / 2 - lx * z, fy); c.scale(z, z);
      fn({ l: lx - W / 2 / z - 20, r: lx + W / 2 / z + 20, t: -fy / z - 20, b: (H - fy) / z + 20 });
      c.restore();
    };
    if (!sh.nobg) layer(0.4, 0.5, v => bg.back(c, v, t));
    layer(1, 1, v => { if (!sh.nobg) bg.mid(c, v, t); (sh.a || []).forEach(it => item(c, it, t, k, mouth, vx)); });
    if (!sh.nobg) layer(1.25, 1.15, v => bg.front(c, v, t));
    if (sh.dream) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(255,235,180,0)'); g.addColorStop(1, 'rgba(255,225,150,.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  }

  /* ---------- טקסט ---------- */
  function wrap(c, text, maxw) {
    const out = []; text.split(' ').forEach(w => { const l = out.length ? out[out.length - 1] + ' ' + w : w; if (out.length && c.measureText(l).width <= maxw) out[out.length - 1] = l; else out.push(w); }); return out;
  }
  function stroked(c, s, x, y, col, lw, stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke || '#241047'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  function block(c, text, x, y, px, maxw, col, stroke) {
    c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(px);
    let lines = wrap(c, text, maxw);
    if (lines.length > 1) { let lo = maxw * 0.4, hi = maxw; const n0 = lines.length; for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (wrap(c, text, mid).length <= n0) hi = mid; else lo = mid; } lines = wrap(c, text, hi); }
    lines.forEach((l, i) => stroked(c, l, x, y + (i - (lines.length - 1) / 2) * px * 1.12, col, px * 0.2, stroke));
    c.restore(); return lines.length * px * 1.12;
  }
  /* נקודה/פסיק אחרי ו' נראים כמו ן': רק למילים כאלה ריווח אותיות רחב יותר (בלי רווח) */
  const spacing = (w, px) => Math.round(px * (/ו[.,]"?$/.test(w) ? 0.11 : 0.05)) + 'px';
  const sh = w => w;  /* פיסוק ומירכאות צמודים למילה; ההפרדה מ-ו' נעשית בריווח אותיות (letterSpacing), לא ברווח */
  function caption(c, W, H, t) {
    const cap = D.caps.find(q => t >= q.t0 && t < q.t1); if (!cap) return;
    let px = D.vertical ? 98 : (cap.intro ? 120 : 92); const y = D.vertical ? 1540 : (cap.intro ? 1000 : 1005);
    c.save(); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle';
    const meas = () => { c.font = FONT(px); const sp = px * 0.3, ws = cap.words.map(w => { c.letterSpacing = spacing(w.w, px); return c.measureText(sh(w.w)).width; }); return { sp, ws, tot: ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1) }; };
    let m = meas(); while (m.tot > W * 0.9 && px > 40) { px -= 4; m = meas(); }
    let x = W / 2 + m.tot / 2;
    const pop = 1 + 0.07 * (1 - clamp((t - cap.t0) / 0.14, 0, 1));
    c.translate(W / 2, y); c.scale(pop, pop); c.translate(-W / 2, -y);
    cap.words.forEach((w, i) => {
      const on = t >= w.t0 && (t < w.t1 || i === cap.words.length - 1);
      if (on) { c.fillStyle = '#6a1bd0'; c.beginPath(); c.roundRect(x - m.ws[i] - 14, y - px * 0.66, m.ws[i] + 28, px * 1.32, 24); c.fill(); }
      c.letterSpacing = spacing(w.w, px);
      stroked(c, sh(w.w), x, y, on ? '#ffe600' : '#ffffff', px * 0.2);
      x -= m.ws[i] + m.sp;
    });
    c.restore();
  }
  function sparkle(c, W, H, t) {
    (D.wows || []).forEach(w0 => {
      const k = (t - w0) / 1.5; if (k < 0 || k > 1) return;
      const r = A.rnd(77);
      c.save(); A.glow(c, W / 2, H * 0.55, W * 0.4, 'rgba(255,225,120,.55)', Math.sin(k * Math.PI));
      for (let i = 0; i < 46; i++) { const a = r() * TAU, d = (0.12 + r() * 0.5) * Math.min(W, H * 1.2) * (0.3 + ease(k) * 0.8); c.globalAlpha = Math.sin(k * Math.PI); A.star5(c, W / 2 + Math.cos(a) * d, H * 0.55 + Math.sin(a) * d * 0.7, (10 + r() * 26) * (1 - k * 0.5), i % 3 ? '#ffe14d' : '#ffffff'); }
      c.restore();
    });
  }
  function band(c, W, y, h, a) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(75,20,140,0)'); g.addColorStop(0.2, `rgba(75,20,140,${a})`); g.addColorStop(0.8, `rgba(200,30,120,${a})`); g.addColorStop(1, 'rgba(200,30,120,0)'); c.fillStyle = g; c.fillRect(0, y, W, h); }

  /* שורה אחת שמתכווצת עד שנכנסת ברוחב (בלי שבירת שורה) */
  function line1(c, text, x, y, px, maxw, col, stroke) {
    c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = FONT(px); while (c.measureText(text).width > maxw && px > 30) { px -= 4; c.font = FONT(px); }
    stroked(c, text, x, y, col, px * 0.2, stroke); c.restore(); return px;
  }
  function burst(c, W, H, t, cx0, cy0, col) {
    c.save(); c.translate(cx0, cy0); c.rotate(t * 0.1); c.fillStyle = col;
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 2400, Math.sin(a) * 2400); c.lineTo(Math.cos(a + TAU / 32) * 2400, Math.sin(a + TAU / 32) * 2400); c.closePath(); c.fill(); }
    c.restore();
  }
  function openCard(c, W, H, t) {
    const o = D.open, V = D.vertical;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffd400'); g.addColorStop(0.5, '#ff8a1f'); g.addColorStop(1, '#ff2e74'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    burst(c, W, H, t, W / 2, H * 0.62, 'rgba(255,255,255,.17)');
    const r = A.rnd(9); for (let i = 0; i < 40; i++) { c.save(); c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i); A.star5(c, r() * W, r() * H, 8 + r() * 16, '#ffffff'); c.restore(); }
    scene(c, W, H, Object.assign({}, o.shot, { nobg: true, dy: 40, cam: [0, 0.75, 0, 0.78] }), t / o.t1, t, 0);
    const pop = 1 + 0.1 * (1 - ease(clamp(t / 0.35, 0, 1)));
    if (o.tag) line1(c, o.tag, W / 2, V ? 250 : 215, V ? 130 : 130, W * 0.94, '#ffffff', '#5b1fb0');
    const qy = V ? 560 : 350;
    c.save(); c.translate(W / 2, qy); c.scale(pop, pop);
    line1(c, o.q, 0, 0, V ? 150 : 170, W * 0.82, '#ffe600', '#5b1fb0'); c.restore();
  }
  function endCard(c, W, H, t) {
    const o = D.end, V = D.vertical, u = t - o.t0;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5b1fb0'); g.addColorStop(0.55, '#d6246e'); g.addColorStop(1, '#ff8a1f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = A.rnd(4); for (let i = 0; i < 70; i++) { c.save(); c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 2 + i); A.star5(c, r() * W, r() * H, 8 + r() * 18, '#fff3a8'); c.restore(); }
    if (o.more) {  /* כרטיס סיום מלא, כל שורה גדולה (מעל 6% מגובה הפריים) ושוליים של לפחות 6% */
      const Y = V ? [330, 560, 760, 1050, 1250, 1450, 1650] : [95, 230, 440, 640, 700, 775, 925];
      const mw = W * 0.8;
      line1(c, o.more, W / 2, Y[0], V ? 130 : 130, mw, '#ffe600', '#241047');
      if (o.table) { line1(c, 'שאלה לשולחן השבת:', W / 2, Y[1], V ? 84 : 100, mw, '#ffffff', '#241047'); block(c, o.table, W / 2, Y[2], V ? 100 : 104, mw, '#ffe600', '#241047'); }
      line1(c, o.next || o.sub, W / 2, Y[3], V ? 90 : 100, mw, '#ffffff', '#241047');
      line1(c, o.parents, W / 2, Y[5], V ? 76 : 96, mw, '#ffffff', '#241047');
      const url = o.url || 'hakelim.com', ph = V ? 130 : 130; c.font = FONT(76, 800); const pw = Math.max(760, c.measureText(url).width + 120);
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W / 2 - pw / 2, Y[6] - ph / 2, pw, ph, ph / 2); c.fill();
      c.save(); c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(76, 800); c.fillStyle = '#3a1768'; c.fillText(url, W / 2, Y[6] + 4); c.restore();
      return;
    }
    if (o.more_at != null && u >= o.more_at) {
      block(c, 'עוד סיפור לשבת', W / 2, V ? 600 : 260, V ? 150 : 160, W * 0.92, '#ffe600');
      block(c, 'להורים: המקורות ועוד סיפורים באתר', W / 2, V ? 1000 : 560, V ? 90 : 100, W * 0.92, '#ffffff');
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W / 2 - 440, V ? 1300 : 720, 880, 170, 85); c.fill();
      c.save(); c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(110, 900); c.fillStyle = '#3a1768'; if (o.more_url) c.font = FONT(64, 900); c.fillText(o.more_url || 'hakelim.com', W / 2, (V ? 1300 : 720) + 90); c.restore();
      return;
    }
    block(c, o.q, W / 2, V ? 560 : 300, V ? 108 : 100, W * 0.88, '#ffffff');
    if (u >= (o.sub_at || 0)) block(c, o.sub, W / 2, V ? 1060 : 640, V ? 150 : 170, W * 0.92, '#ffe600');
    c.font = FONT(o.url ? 58 : 82, 800); const pw = Math.max(660, c.measureText(o.url || 'hakelim.com').width + 120); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W / 2 - pw / 2, V ? 1440 : 860, pw, 130, 65); c.fill();
    c.save(); c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(o.url ? 58 : 82, 800); c.fillStyle = '#3a1768'; c.fillText(o.url || 'hakelim.com', W / 2, (V ? 1440 : 860) + 68); c.restore();
  }

  /* כתובת צרובה: הסרטון מסתובב בווטסאפ בלי הדף, וכך חוזרים אלינו */
  function mark(c, W) {
    const V = D.vertical, px = V ? 56 : 92;
    c.save(); c.direction = 'ltr'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = FONT(px, 800);
    const w = c.measureText(D.mark).width, x = V ? 28 : W - w - 68, y = V ? 96 : 64;
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(x, y - px * 0.8, w + 40, px * 1.6, px * 0.8); c.fill();
    c.fillStyle = '#3a1768'; c.fillText(D.mark, x + 20, y + 2); c.restore();
  }
  function frameAt(c, W, H, t) {
    if (t < D.open.t1) return 'open';
    if (t >= D.end.t0) return 'end';
    let i = 0; while (i + 1 < D.shots.length && t >= D.shots[i + 1].t0) i++; return i;
  }
  function paint(c, W, H, key, t, mouth) {
    if (key === 'open') openCard(c, W, H, t);
    else if (key === 'end') endCard(c, W, H, t);
    else {
      const s = D.shots[key]; scene(c, W, H, s, (t - s.t0) / (s.t1 - s.t0), t, mouth);
      if (s.banner) { const V = D.vertical; { const bx = V ? W / 2 : W * 0.36, by = V ? 240 : 212, px = V ? 100 : 84; c.save(); c.font = FONT(px); const bw = Math.min(W * 0.56, c.measureText(s.banner).width + 90); c.fillStyle = 'rgba(91,31,176,.94)'; c.beginPath(); c.roundRect(bx - bw / 2, by - px * 0.75, bw, px * 1.5, px * 0.75); c.fill(); c.restore(); line1(c, s.banner, bx, by, px, bw - 70, '#ffffff', '#d6246e'); } }
    }
  }

  window.draw = n => {
    const t = n / D.fps, W = cv.width, H = cv.height, mouth = D.env[n] || 0;
    const key = frameAt(cx, W, H, t);
    const t0 = key === 'open' ? 0 : key === 'end' ? D.end.t0 : D.shots[key].t0;
    cx.clearRect(0, 0, W, H);
    paint(cx, W, H, key, t, mouth);
    if (false) {
      const pk = frameAt(cx, W, H, t0 - 0.001);
      ox.clearRect(0, 0, W, H); paint(ox, W, H, pk, t0 - 0.001, 0);
      cx.save(); cx.globalAlpha = 1 - ease((t - t0) / 0.3); cx.drawImage(off, 0, 0); cx.restore();
    }
    sparkle(cx, W, H, t);
    if (key === 'open' ? true : (key !== 'end' && t - D.open.t1 >= 0.3)) caption(cx, W, H, t);
    if (D.mark && key !== 'end') mark(cx, W);
  };
  /* שוליים בטוחים: רוחב הכתובית הרחבה ביותר ביחס לרוחב המסך (אחרי הקטנת הגופן) */
  window.capFits = () => {
    const W = cv.width, c = cx; let worst = 0;
    c.save(); c.direction = 'rtl';
    D.caps.forEach(cap => { let px = D.vertical ? 98 : (cap.intro ? 120 : 92); const meas = () => { c.font = FONT(px); return cap.words.reduce((a, w) => a + c.measureText(sh(w.w)).width, 0) + px * 0.3 * (cap.words.length - 1); };
      c.letterSpacing = Math.round(px * 0.05) + 'px'; let m = meas(); while (m > W * 0.9 && px > 40) { px -= 4; m = meas(); } worst = Math.max(worst, (m + 28) / W); });
    c.restore(); return worst;
  };
  /* בדיקות קוד (31.12): פנים חתוכות או מוסתרות, תינוק בלי ידיים שמחזיקות, יום באמצע לילה */
  window.lint = () => {
    const W = cv.width, H = cv.height, off = document.createElement('canvas'); off.width = W; off.height = H;
    const c = off.getContext('2d'), out = new Set(), night = s => /_layla$/.test(s.bg || '') || s.bg === 'cheder', day = s => /_yom$/.test(s.bg || '');
    D.shots.forEach((sh, i) => {
      const where = 'שוט ' + (i + 1) + ' (שנייה ' + sh.t0.toFixed(1) + ', ' + (sh.bg || 'shulchan') + ')';
      if ((sh.a || []).some(a => a.k === 'baby')) out.add(where + ': תינוק חופשי בסצנה, להשתמש ב-hold="baby"');
      const p = D.shots[i - 1], q = D.shots[i + 1];
      if (day(sh) && p && q && night(p) && night(q)) out.add(where + ': רקע יום בין שני שוטי לילה');
      [0.6, 0.999].forEach(k => {
        window.FACES = []; scene(c, W, H, sh, k, sh.t0 + (sh.t1 - sh.t0) * k, 0);
        const F = window.FACES; window.FACES = null;
        F.forEach((f, a) => {
          if (f.x - f.r * 0.8 < 0 || f.x + f.r * 0.8 > W || f.y - f.r * 0.8 < 0 || f.y + f.r * 0.8 > H) out.add(where + ': הפנים של ' + f.k + ' נחתכות בשוליים');
          F.slice(a + 1).forEach(g => { if (Math.hypot(f.x - g.x, f.y - g.y) < (f.r + g.r) * 0.55) out.add(where + ': הפנים של ' + f.k + ' ושל ' + g.k + ' חופפות'); });
        });
      });
    });
    return [...out];
  };
  window.jpg = n => { window.draw(n); return cv.toDataURL('image/jpeg', 0.92).slice(23); };

  window.sheet = (frames, cols, tw, labels) => {
    const th = Math.round(tw * cv.height / cv.width), s = document.createElement('canvas'); s.width = cols * tw; s.height = Math.ceil(frames.length / cols) * th;
    const c = s.getContext('2d');
    frames.forEach((n, i) => { window.draw(n); const x = (i % cols) * tw, y = Math.floor(i / cols) * th; c.drawImage(cv, x, y, tw, th); c.fillStyle = '#000'; c.fillRect(x, y, 64, 34); c.fillStyle = '#fff'; c.font = '26px sans-serif'; c.fillText(String(labels ? labels[i] : i), x + 8, y + 26); c.strokeStyle = '#000'; c.strokeRect(x, y, tw, th); });
    return s.toDataURL('image/jpeg', 0.8).slice(23);
  };

  /* תמונה ממוזערת (29.12.2026): תקריב פנים גדולות, שאלה של שתי שורות, צבע לכל פרק.
     אופציונלי ב-spec.thumb: lines, hero, side, colors. */
  const PAL = [['#35d0ff', '#0a4fd0'], ['#2fe6c8', '#046a86'], ['#ff7ab8', '#b0106a'], ['#ffb02e', '#d8450a'], ['#b47cff', '#4a12a0'], ['#8be83a', '#16803a']];
  const sprite = item => {
    const N = 4200, s = document.createElement('canvas'); s.width = N; s.height = N; const c = s.getContext('2d', { willReadFrequently: true });
    scene(c, N, N, { bg: 'sade', nobg: 1, cam: [0, 1.2, 0, 1.2], a: [Object.assign({}, item, { x: 0, y: 0, s: 1 })] }, 0.5, 1.3, 0);
    const im = c.getImageData(0, 0, N, N), d = im.data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4 + 3; if (d[i] <= 110) d[i] = 0; else { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < x0) return null;
    c.putImageData(im, 0, 0);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(s, -x0, -y0); return o;
  };
  const splitQ = q => { const w = q.trim().split(/\s+/); let best = [q, ''], bd = 1e9; for (let i = 1; i < w.length; i++) { const l = w.slice(0, i).join(' '), r = w.slice(i).join(' '), df = Math.abs(l.length - r.length); if (df < bd) { bd = df; best = [l, r]; } } return best; };
  window.thumb = th => {
    const W = 1280, H = 720, s = document.createElement('canvas'); s.width = W; s.height = H; const c = s.getContext('2d');
    D.vertical = false;
    // דמות ראשית: תמיד אדם ובהפתעה; מיטה נעשית יעקב אבינו, רקעים כמו קנים לא נחשבים
    const AS = { mita: 'yaakov', shikul: 'yaakov' }, SKIP = ['q', 'reeds', 'arisa'];
    const PROP = ['baby', 'teiva', 'beer', 'sneh', 'cat', 'gedi', 'bowl', 'mateh', 'sandals', 'tzon', 'kubiyot', 'lapid', 'table', 'bed', 'lechem', 'mapa', 'nerot11', 'pot', 'arye', 'ayala', 'zeev', 'sira', 'dubi', 'buba'];
    const acts = (th.shot.a || []).filter(a => !SKIP.includes(a.k)).map(a => AS[a.k] ? Object.assign({}, a, { k: AS[a.k], state: undefined, pose: undefined }) : a);
    const main = th.hero || acts.find(a => !PROP.includes(a.k)) || acts[0];
    const hero = th.hero || Object.assign({}, main, { emotion: 'wow', talk: 0 }), side = th.side || acts.find(a => a.k !== hero.k);
    const col = th.colors || PAL[(th.n - 1) % PAL.length];
    const g = c.createRadialGradient(330, 325, 40, 330, 325, 1000); g.addColorStop(0, col[0]); g.addColorStop(0.78, col[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.15)';
    for (let k = 0; k < 360; k += 18) { c.beginPath(); c.moveTo(333, 324); c.arc(333, 324, 1500, k * Math.PI / 180, (k + 7) * Math.PI / 180); c.fill(); }
    const put = (img, x, y, w, h) => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 20; c.drawImage(img, x, y, w, h); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 28; c.shadowOffsetY = 14; c.drawImage(img, x, y, w, h); c.restore(); };
    const h = sprite(hero);
    if (h) { const k = Math.min(600 / h.width, 1000 / h.height); put(h, 50 + (600 - h.width * k) / 2, 34, h.width * k, h.height * k); }
    const sd = side && sprite(side);
    if (sd) {
      const r = sd.width / sd.height;
      if (r > 0.8) { const w = r > 2.5 ? 640 : 380, hh = w / r; put(sd, 20, H - 14 - hh, w, hh); }
      else put(sd, -10, H + 170 - 520, 520 * r, 520);
    }
    const [l1, l2] = th.lines || splitQ(th.q || th.title.join(' '));
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const line = (txt, y, colr) => { let px = Math.min(230, Math.round(1600 / Math.max(txt.length, 1))); c.font = FONT(px); while (c.measureText(txt).width > 600 && px > 80) { px -= 4; c.font = FONT(px); } stroked(c, txt, 936, y + 9, '#14042b', 22, '#14042b'); stroked(c, txt, 936, y, colr, 22, '#14042b'); };
    if (l2) { line(l1, 230, '#ffffff'); line(l2, 425, '#ffe600'); } else line(l1, 327, '#ffe600');
    const pill = (txt, cx, cy, px, fg, bg, pad, r, edge) => { c.font = FONT(px); const w = c.measureText(txt).width + pad * 2, hh = px * 1.3; c.fillStyle = bg; c.beginPath(); c.roundRect(cx - w / 2, cy - hh / 2, w, hh, r); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 6; c.stroke(); } c.fillStyle = fg; c.fillText(txt, cx, cy + px * 0.04); return w; };
    const tag = (th.parasha || '') + ' לילדים'; c.font = FONT(46); pill(tag, W - 34 - (c.measureText(tag).width + 44) / 2, 56, 46, '#14042b', '#ffffff', 22, 18);
    c.save(); c.translate(955, 628); c.rotate(-3 * Math.PI / 180); pill('בחינם!', 0, 0, 76, '#ffffff', '#ff1f6b', 44, 28, '#ffffff'); c.restore();
    c.direction = 'ltr'; pill('hakelim.com', 690, 692, 27, '#ffffff', 'rgba(20,4,43,.8)', 12, 10);
    return s.toDataURL('image/jpeg', 0.93).slice(23);
  };

  // תמונה בודדת של שוט, בלי טקסט (לחוברת ההדפסה)
  window.still = (sh, W, H) => { const s = document.createElement('canvas'); s.width = W; s.height = H; D = D || {}; D.vertical = false; scene(s.getContext('2d'), W, H, sh, 0.5, 1.3, 0); return s.toDataURL('image/png').slice(22); };
  window.init = async data => {
    D = data;
    for (const [fam, b64] of Object.entries(D.fonts)) { const f = new FontFace(fam, `url(data:font/woff2;base64,${b64})`, { weight: '300 900' }); await f.load(); document.fonts.add(f); }
    cv = document.getElementById('c'); cv.width = D.vertical ? 1080 : 1920; cv.height = D.vertical ? 1920 : 1080; cx = cv.getContext('2d');
    off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; ox = off.getContext('2d');
    return true;
  };
})();
