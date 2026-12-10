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
    A.ell(c, -2, -24, 14, 11, '#fff'); [-16, 0, 14].forEach(x => A.ell(c, x, -38, 5, 6, '#fff'));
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
  function bigq(c, o, t) {
    c.save(); c.translate(o.x || 0, (o.y || 0) + Math.sin(t * 2.4) * 14); c.rotate(Math.sin(t * 1.7) * 0.08);
    c.font = FONT(220 * (o.s || 1)); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = '#3a1768'; c.strokeText('?', 0, 0); c.fillStyle = '#ffe14d'; c.fillText('?', 0, 0); c.restore();
  }

  function item(c, it, t, k, mouth, vx) {
    const x = (it.from != null ? it.from + (it.x - it.from) * ease(clamp(k * 1.7, 0, 1)) : it.x || 0) * vx;
    const y = (it.y || 0) - (it.hop ? Math.abs(Math.sin(t * 5.2 + (it.x || 0))) * 46 : 0);
    const o = Object.assign({}, it, { x, y, t });
    switch (it.k) {
      case 'hug': return A.hug(c, o);
      case 'cat': return A.cat(c, o);
      case 'table': return A.shabbatTable(c, Object.assign(o, { y: undefined, w: (it.w || 1300) * Math.max(vx, 0.8) }));
      case 'bed': return A.bed(c, o);
      case 'cup': return A.cup(c, x, y, it.s || 1);
      case 'bowl': return bowl(c, o);
      case 'basket': return basket(c, o);
      case 'q': return bigq(c, o, t);
      case 'camel': return A.camel(c, x, y, it.s || 1, t, it.ph || 0);
      case 'wagon': return A.wagon(c, x, y, it.s || 1, t);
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
    const fy = (V ? 1330 : 880) * H / (V ? 1920 : 1080) + (zr - 1) * 190 * base;
    const bg = A.BG[sh.bg || 'shulchan'];
    const layer = (par, zk, fn) => {
      const z = (1 + (zr - 1) * zk) * base, lx = camx * par;
      c.save(); c.translate(W / 2 - lx * z, fy); c.scale(z, z);
      fn({ l: lx - W / 2 / z - 20, r: lx + W / 2 / z + 20, t: -fy / z - 20, b: (H - fy) / z + 20 });
      c.restore();
    };
    layer(0.4, 0.5, v => bg.back(c, v, t));
    layer(1, 1, v => { bg.mid(c, v, t); (sh.a || []).forEach(it => item(c, it, t, k, mouth, vx)); });
    layer(1.25, 1.15, v => bg.front(c, v, t));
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
    lines.forEach((l, i) => stroked(c, l, x, y + (i - (lines.length - 1) / 2) * px * 1.12, col, px * 0.2, stroke));
    c.restore(); return lines.length * px * 1.12;
  }
  function caption(c, W, H, t) {
    const cap = D.caps.find(q => t >= q.t0 && t < q.t1); if (!cap) return;
    let px = D.vertical ? 98 : 100; const y = D.vertical ? 1540 : 985;
    c.save(); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle';
    const meas = () => { c.font = FONT(px); const sp = px * 0.3, ws = cap.words.map(w => c.measureText(w.w).width); return { sp, ws, tot: ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1) }; };
    let m = meas(); while (m.tot > W * 0.9 && px > 40) { px -= 4; m = meas(); }
    let x = W / 2 + m.tot / 2;
    const pop = 1 + 0.07 * (1 - clamp((t - cap.t0) / 0.14, 0, 1));
    c.translate(W / 2, y); c.scale(pop, pop); c.translate(-W / 2, -y);
    cap.words.forEach((w, i) => {
      const on = t >= w.t0 && (t < w.t1 || i === cap.words.length - 1);
      if (on) { c.fillStyle = '#ff2e74'; c.beginPath(); c.roundRect(x - m.ws[i] - 14, y - px * 0.66, m.ws[i] + 28, px * 1.32, 24); c.fill(); }
      stroked(c, w.w, x, y, on ? '#ffe600' : '#ffffff', px * 0.2);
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

  function openCard(c, W, H, t) {
    const o = D.open, V = D.vertical;
    scene(c, W, H, o.shot, t / o.t1, t, 0);
    const y = V ? 420 : 215;
    band(c, W, y - (V ? 330 : 240), V ? 660 : 480, 0.86);
    const pop = 1 + 0.12 * (1 - ease(clamp(t / 0.35, 0, 1)));
    c.save(); c.translate(W / 2, y); c.scale(pop, pop);
    block(c, o.q, 0, 0, V ? 170 : 165, W * 0.92, '#ffe600'); c.restore();
  }
  function endCard(c, W, H, t) {
    const o = D.end, V = D.vertical, u = t - o.t0;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5b1fb0'); g.addColorStop(0.55, '#d6246e'); g.addColorStop(1, '#ff8a1f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = A.rnd(4); for (let i = 0; i < 70; i++) { c.save(); c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 2 + i); A.star5(c, r() * W, r() * H, 8 + r() * 18, '#fff3a8'); c.restore(); }
    block(c, o.q, W / 2, V ? 560 : 300, V ? 108 : 100, W * 0.88, '#ffffff');
    if (u >= (o.sub_at || 0)) block(c, o.sub, W / 2, V ? 1060 : 640, V ? 150 : 170, W * 0.92, '#ffe600');
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W / 2 - 330, V ? 1440 : 860, 660, 130, 65); c.fill();
    c.save(); c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(o.url ? 58 : 82, 800); c.fillStyle = '#3a1768'; c.fillText(o.url || 'hakelim.com', W / 2, (V ? 1440 : 860) + 68); c.restore();
  }

  /* כתובת צרובה: הסרטון מסתובב בווטסאפ בלי הדף, וכך חוזרים אלינו */
  function mark(c, W) {
    const V = D.vertical, px = V ? 46 : 40;
    c.save(); c.direction = 'ltr'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = FONT(px, 800);
    const w = c.measureText(D.mark).width, x = 28, y = V ? 96 : 52;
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
    else { const s = D.shots[key]; scene(c, W, H, s, (t - s.t0) / (s.t1 - s.t0), t, mouth); }
  }

  window.draw = n => {
    const t = n / D.fps, W = cv.width, H = cv.height, mouth = D.env[n] || 0;
    const key = frameAt(cx, W, H, t);
    const t0 = key === 'open' ? 0 : key === 'end' ? D.end.t0 : D.shots[key].t0;
    cx.clearRect(0, 0, W, H);
    paint(cx, W, H, key, t, mouth);
    if (t0 > 0 && t - t0 < 0.3) {
      const pk = frameAt(cx, W, H, t0 - 0.001);
      ox.clearRect(0, 0, W, H); paint(ox, W, H, pk, t0 - 0.001, 0);
      cx.save(); cx.globalAlpha = 1 - ease((t - t0) / 0.3); cx.drawImage(off, 0, 0); cx.restore();
    }
    sparkle(cx, W, H, t);
    if (key !== 'open' && key !== 'end') caption(cx, W, H, t);
    if (D.mark && key !== 'end') mark(cx, W);
  };
  window.jpg = n => { window.draw(n); return cv.toDataURL('image/jpeg', 0.92).slice(23); };

  window.sheet = (frames, cols, tw) => {
    const th = Math.round(tw * cv.height / cv.width), s = document.createElement('canvas'); s.width = cols * tw; s.height = Math.ceil(frames.length / cols) * th;
    const c = s.getContext('2d');
    frames.forEach((n, i) => { window.draw(n); const x = (i % cols) * tw, y = Math.floor(i / cols) * th; c.drawImage(cv, x, y, tw, th); c.fillStyle = '#000'; c.fillRect(x, y, 44, 22); c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.fillText(String(i), x + 6, y + 17); c.strokeStyle = '#000'; c.strokeRect(x, y, tw, th); });
    return s.toDataURL('image/jpeg', 0.8).slice(23);
  };

  window.thumb = th => {
    const W = 1280, H = 720, s = document.createElement('canvas'); s.width = W; s.height = H; const c = s.getContext('2d');
    D.vertical = false;
    c.save(); c.filter = 'saturate(1.55) contrast(1.08) brightness(1.05)';
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; scene(tmp.getContext('2d'), W, H, th.shot, 1, 1.3, 0); c.drawImage(tmp, 0, 0); c.restore();
    const g = c.createLinearGradient(W, 0, W * 0.3, 0); g.addColorStop(0, 'rgba(70,10,160,.96)'); g.addColorStop(0.7, 'rgba(210,20,110,.75)'); g.addColorStop(1, 'rgba(210,20,110,0)'); c.fillStyle = g; c.fillRect(W * 0.3, 0, W * 0.7, H);
    const draw = (txt, y, px, col) => { c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; let p = px; c.font = FONT(p); while (c.measureText(txt).width > 660) { p -= 4; c.font = FONT(p); } stroked(c, txt, 910, y, col, p * 0.22, '#16052e'); c.restore(); };
    draw(th.title[0], 185, 170, '#ffffff'); draw(th.title[1], 385, 230, '#ffe600');
    c.save(); c.translate(950, 600); c.rotate(-0.06); c.fillStyle = '#00c853'; c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.roundRect(-220, -68, 440, 136, 36); c.fill(); c.stroke(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(100); c.fillStyle = '#fff'; c.fillText('בחינם!', 0, 6); c.restore();
    return s.toDataURL('image/jpeg', 0.93).slice(23);
  };

  window.init = async data => {
    D = data;
    for (const [fam, b64] of Object.entries(D.fonts)) { const f = new FontFace(fam, `url(data:font/woff2;base64,${b64})`, { weight: '300 900' }); await f.load(); document.fonts.add(f); }
    cv = document.getElementById('c'); cv.width = D.vertical ? 1080 : 1920; cv.height = D.vertical ? 1920 : 1080; cx = cv.getContext('2d');
    off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; ox = off.getContext('2d');
    return true;
  };
})();
