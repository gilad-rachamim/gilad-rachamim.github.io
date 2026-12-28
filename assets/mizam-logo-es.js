/* עיצוב לוגו ותמונת פרופיל: ציור בקנבס והורדה כ-PNG, בלי שרת. */
(function () {
  'use strict';
  var M = window.Mizam, $ = function (id) { return document.getElementById(id); };
  var b = M.load();
  function bindText(id, st, key, redraw, shared) {
    var el = $(id); if (st[key]) el.value = st[key]; else st[key] = el.value;
    el.addEventListener('input', function () { st[key] = el.value; if (shared) { var o = {}; o[shared] = el.value; M.save(o); } redraw(); });
  }
  function initials(name) {
    var w = String(name || '').replace(/["'״׳]/g, '').split(/[\s\-–]+/).filter(Boolean);
    w = w.map(function (s) { return s.length > 2 && s.charAt(0) === 'ה' ? s.slice(1) : s; });
    if (!w.length) return 'A';
    return w.length > 1 ? w[0].charAt(0) + w[1].charAt(0) : w[0].charAt(0);
  }

  // ---------- לוגו ----------
  if ($('lg-canvas')) {
    var cv = $('lg-canvas'), x = cv.getContext('2d');
    var LAYOUTS = [
      { id: 'top', n: 'Símbolo arriba' }, { id: 'side', n: 'Símbolo al lado' }, { id: 'badge', n: 'Sello redondo' },
      { id: 'mono', n: 'Iniciales' }, { id: 'box', n: 'Cuadro de app' }, { id: 'line', n: 'Nombre y línea' }
    ];
    var st = { name: b.name || '', slogan: b.slogan || '', pal: b.pal || 'blue', icon: b.icon || 'bulb', layout: 'top', back: 'white' };

    var draw = function (c, W, H, layout, back) {
      var g = c.getContext('2d'), p = M.pal(st.pal), name = st.name || 'Nombre del proyecto';
      var main = p.id === 'clean' ? p.acc : p.id === 'sun' ? '#c4001a' : p.id === 'night' ? '#23264a' : p.a;
      var dark = '#14141c', onDark = back === 'color';
      c.width = W; c.height = H; g.clearRect(0, 0, W, H);
      if (back === 'white') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }
      if (back === 'color') { M.bg(g, W, H, p); main = p.acc; dark = p.ink; }
      var u = W / 100;
      var T = function (s, cx, cy, size, color, w, o) { return M.text(g, s, cx, cy, Object.assign({ size: size, w: w, lines: 2, color: color }, o || {})); };
      if (layout === 'top') {
        M.icon(g, st.icon, W / 2, H * 0.3, u * 17, main);
        T(name, W / 2, H * 0.63, u * 14, dark, W * 0.9, { h: H * 0.25 });
        T(st.slogan, W / 2, H * 0.82, u * 5.5, onDark ? p.ink : main, W * 0.86, { weight: 600 });
      } else if (layout === 'side') {
        M.icon(g, st.icon, W * 0.8, H / 2, u * 13, main);
        T(name, W * 0.34, H * (st.slogan ? 0.45 : 0.5), u * 13, dark, W * 0.56, { h: H * 0.3 });
        T(st.slogan, W * 0.34, H * 0.66, u * 4.6, onDark ? p.ink : main, W * 0.56, { weight: 600 });
      } else if (layout === 'badge') {
        g.fillStyle = onDark ? '#ffffff' : main; g.beginPath(); g.arc(W / 2, H / 2, u * 46, 0, 7); g.fill();
        var ink = onDark ? p.b : (p.id === 'sun' ? '#fff' : '#ffffff');
        g.strokeStyle = ink; g.lineWidth = u * 0.9; g.beginPath(); g.arc(W / 2, H / 2, u * 41.5, 0, 7); g.stroke();
        M.icon(g, st.icon, W / 2, H * 0.29, u * 10.5, ink);
        T(name, W / 2, H * 0.53, u * 12, ink, W * 0.68, { h: H * 0.26 });
        T(st.slogan, W / 2, H * 0.73, u * 4.6, ink, W * 0.56, { weight: 600 });
      } else if (layout === 'mono') {
        M.roundRect(g, W * 0.31, H * 0.09, W * 0.38, W * 0.38, u * 9); g.fillStyle = onDark ? '#ffffff' : main; g.fill();
        T(initials(name), W / 2, H * 0.09 + W * 0.19, u * 22, onDark ? p.b : '#ffffff', W * 0.34, { lines: 1 });
        T(name, W / 2, H * 0.66, u * 12.5, dark, W * 0.9, { h: H * 0.24 });
        T(st.slogan, W / 2, H * 0.83, u * 5.2, onDark ? p.ink : main, W * 0.86, { weight: 600 });
      } else if (layout === 'box') {
        M.roundRect(g, u * 5, u * 5, W - u * 10, H - u * 10, u * 20);
        var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, p.id === 'clean' ? p.acc : p.a); gr.addColorStop(1, p.id === 'clean' ? '#7a0600' : p.b); g.fillStyle = gr; g.fill();
        var ik = p.id === 'sun' ? '#14141c' : '#ffffff';
        M.icon(g, st.icon, W / 2, H * 0.36, u * 19, p.id === 'clean' ? '#fff' : p.acc);
        T(name, W / 2, H * 0.69, u * 13, ik, W * 0.78, { h: H * 0.22 });
        T(st.slogan, W / 2, H * 0.85, u * 4.6, ik, W * 0.74, { weight: 600, lines: 1 });
      } else {
        T(name, W / 2, H * 0.45, u * 17, dark, W * 0.9, { h: H * 0.34 });
        g.fillStyle = main; M.roundRect(g, W * 0.22, H * 0.66, W * 0.56, u * 2.4, u * 1.2); g.fill();
        M.icon(g, st.icon, W / 2, H * 0.18, u * 8, main);
        T(st.slogan, W / 2, H * 0.78, u * 5.5, dark, W * 0.86, { weight: 600 });
      }
    };
    var grid = $('lg-grid');
    var thumbs = LAYOUTS.map(function (l) {
      var btn = document.createElement('button'), c = document.createElement('canvas');
      btn.type = 'button'; btn.className = 'mz-thumb'; btn.setAttribute('aria-label', l.n); btn.appendChild(c);
      var s = document.createElement('span'); s.textContent = l.n; btn.appendChild(s);
      btn.addEventListener('click', function () { st.layout = l.id; redraw(); cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
      grid.appendChild(btn); return { c: c, btn: btn, id: l.id };
    });
    var redraw = function () {
      draw(cv, 1200, 1200, st.layout, st.back);
      thumbs.forEach(function (t) { draw(t.c, 300, 300, t.id, st.back === 'none' ? 'white' : st.back); t.btn.setAttribute('aria-pressed', t.id === st.layout ? 'true' : 'false'); });
    };
    bindText('lg-name', st, 'name', redraw, 'name');
    bindText('lg-slogan', st, 'slogan', redraw, 'slogan');
    M.palettePicker($('lg-pals'), st.pal, function (v) { st.pal = v; M.save({ pal: v }); redraw(); });
    M.iconPicker($('lg-icons'), st.icon, function (v) { st.icon = v; M.save({ icon: v }); redraw(); });
    M.picker($('lg-back'), [{ id: 'white', label: 'Fondo blanco' }, { id: 'color', label: 'Fondo de color' }, { id: 'none', label: 'Sin fondo (transparente)' }], st.back, function (v) { st.back = v; cv.classList.toggle('mz-check', v === 'none'); redraw(); });
    $('lg-dl').addEventListener('click', function () { M.png(cv, 'logo-hakelim.png'); });
    $('lg-use').addEventListener('click', function () {
      var c = document.createElement('canvas'); draw(c, 500, 500, st.layout, st.back === 'color' ? 'color' : 'none');
      M.setLogo(c.toDataURL('image/png')); $('lg-used').textContent = 'Guardado. Este logotipo aparecerá de ahora en adelante en el video y en el volante.'; M.event('logo_use', {});
    });
    $('lg-share').addEventListener('click', function () { M.share(cv, 'logo-hakelim.png'); });
    M.fontsReady().then(redraw);
  }

  // ---------- תמונת פרופיל ----------
  if ($('pf-canvas')) {
    var pc = $('pf-canvas'), g = pc.getContext('2d');
    var ps = { text: b.name || '', pal: b.pal || 'purple', icon: b.icon || 'star', mode: 'text', ring: 'ring', deco: 'rays', zoom: 1, dx: 0, dy: 0, img: null };
    var pdraw = function () {
      var S = 1080, p = M.pal(ps.pal), c = S / 2;
      pc.width = pc.height = S; M.bg(g, S, S, p);
      if (ps.deco === 'rays') {
        g.save(); g.translate(c, c); g.globalAlpha = 0.12; g.fillStyle = p.acc;
        for (var i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(S, -S * 0.07); g.lineTo(S, S * 0.07); g.fill(); }
        g.restore();
      } else if (ps.deco === 'stars') {
        g.globalAlpha = 0.55;
        for (var j = 0; j < 26; j++) { var a = j * 2.4, r = 250 + (j * 97 % 270); M.icon(g, 'spark', c + Math.cos(a) * r, c + Math.sin(a) * r, 10 + j % 4 * 7, p.acc); }
        g.globalAlpha = 1;
      } else if (ps.deco === 'circles') {
        g.strokeStyle = p.acc; g.globalAlpha = 0.3; g.lineWidth = 14;
        for (var k = 1; k < 6; k++) { g.beginPath(); g.arc(c, c, k * 110, 0, 7); g.stroke(); }
        g.globalAlpha = 1;
      }
      var stroke = p.ink === '#ffffff' ? p.b : '#ffffff';
      if (ps.mode === 'photo' && ps.img) {
        var im = ps.img, sc = Math.max(S / im.width, S / im.height) * ps.zoom * 0.88;
        g.save(); g.beginPath(); g.arc(c, c, S * 0.43, 0, 7); g.clip();
        g.drawImage(im, c - im.width * sc / 2 + ps.dx, c - im.height * sc / 2 + ps.dy, im.width * sc, im.height * sc); g.restore();
        if (ps.text) {
          g.save(); g.beginPath(); g.arc(c, c, S * 0.43, 0, 7); g.clip(); g.fillStyle = p.acc; g.fillRect(0, S * 0.73, S, S * 0.2); g.restore();
          M.text(g, ps.text, c, S * 0.81, { size: 90, w: S * 0.58, lines: 1, color: p.id === 'sun' || p.id === 'clean' ? '#fff' : '#14141c' });
        }
      } else if (ps.mode === 'icon') {
        M.icon(g, ps.icon, c, ps.text ? S * 0.41 : c, ps.text ? 230 : 300, p.acc);
        M.text(g, ps.text, c, S * 0.73, { size: 130, w: S * 0.68, lines: 2, h: S * 0.22, color: p.ink, stroke: stroke });
      } else if (ps.mode === 'initials') {
        M.text(g, initials(ps.text), c, c + 20, { size: 480, w: S * 0.66, lines: 1, color: p.ink, stroke: stroke });
      } else {
        M.text(g, ps.text || 'Mi nombre', c, c, { size: 240, w: S * 0.72, lines: 4, h: S * 0.6, color: p.ink, stroke: stroke });
      }
      if (ps.ring !== 'none') {
        g.strokeStyle = ps.ring === 'white' ? '#ffffff' : p.acc; g.lineWidth = 46; g.beginPath(); g.arc(c, c, S * 0.455, 0, 7); g.stroke();
      }
      var pv = $('pf-preview').getContext('2d'); pv.clearRect(0, 0, 96, 96); pv.save(); pv.beginPath(); pv.arc(48, 48, 48, 0, 7); pv.clip(); pv.drawImage(pc, 0, 0, 96, 96); pv.restore();
    };
    bindText('pf-text', ps, 'text', pdraw, 'name');
    M.palettePicker($('pf-pals'), ps.pal, function (v) { ps.pal = v; M.save({ pal: v }); pdraw(); });
    M.iconPicker($('pf-icons'), ps.icon, function (v) { ps.icon = v; M.save({ icon: v }); setMode('icon'); });
    var setMode = function (v) {
      ps.mode = v; $('pf-photo-box').hidden = v !== 'photo'; $('pf-icon-box').hidden = v !== 'icon';
      modes(); pdraw();
    };
    var modes = function () { M.picker($('pf-mode'), [{ id: 'text', label: 'Nombre o palabras' }, { id: 'initials', label: 'Iniciales' }, { id: 'icon', label: 'Símbolo' }, { id: 'photo', label: 'Mi foto' }], ps.mode, setMode); };
    modes();
    M.picker($('pf-quick'), ['Vaad bayit', '3.º B', 'Familia Cohen', 'Vecinos', 'Gmaj', '¡Abierto!'].map(function (t) { return { id: t, label: t }; }), '', function (v) { ps.text = $('pf-text').value = v; setMode('text'); });
    M.picker($('pf-deco'), [{ id: 'rays', label: 'Rayos' }, { id: 'stars', label: 'Estrellas' }, { id: 'circles', label: 'Círculos' }, { id: 'none', label: 'Liso' }], ps.deco, function (v) { ps.deco = v; pdraw(); });
    M.picker($('pf-ring'), [{ id: 'ring', label: 'Marco de color' }, { id: 'white', label: 'Marco blanco' }, { id: 'none', label: 'Sin marco' }], ps.ring, function (v) { ps.ring = v; pdraw(); });
    $('pf-file').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return;
      var im = new Image(); im.onload = function () { ps.img = im; ps.dx = ps.dy = 0; ps.text = ''; $('pf-text').value = ''; pdraw(); };
      im.src = URL.createObjectURL(f);
    });
    $('pf-zoom').addEventListener('input', function () { ps.zoom = +this.value; pdraw(); });
    var drag = null;
    pc.addEventListener('pointerdown', function (e) { if (ps.mode !== 'photo') return; drag = [e.clientX, e.clientY]; pc.setPointerCapture(e.pointerId); });
    pc.addEventListener('pointermove', function (e) {
      if (!drag) return; var k = 1080 / pc.clientWidth;
      ps.dx += (e.clientX - drag[0]) * k; ps.dy += (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY]; pdraw();
    });
    pc.addEventListener('pointerup', function () { drag = null; });
    pc.addEventListener('pointercancel', function () { drag = null; });
    $('pf-dl').addEventListener('click', function () { M.png(pc, 'profile-hakelim.png'); });
    $('pf-share').addEventListener('click', function () { M.share(pc, 'profile-hakelim.png'); });
    M.fontsReady().then(pdraw);
  }
})();
