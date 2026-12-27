/* עיצוב פרוספקט ופלייר: טופס → דף A4 / תמונה לסטטוס, עם QR, הורדה והדפסה. בלי שרת. */
(function () {
  'use strict';
  var M = window.Mizam, $ = function (id) { return document.getElementById(id); };
  var cv = $('pr-canvas'); if (!cv) return;
  var g = cv.getContext('2d');
  var SIZES = { a4: [1240, 1754], story: [1080, 1920], square: [1240, 1240] };
  var b = M.load();
  var st = { pal: b.pal || 'blue', icon: b.icon || 'bulb', size: 'a4', look: 'cards' };
  var FIELDS = ['name', 'slogan', 'about', 'b1', 'b2', 'b3', 'b4', 'cta', 'contact', 'link'];
  var SHARED = { name: 1, slogan: 1, contact: 1, link: 1 };

  function qr(url, size) {
    if (!url || !window.QRCode) return null;
    var d = document.createElement('div');
    try { new window.QRCode(d, { text: url, width: size, height: size, correctLevel: window.QRCode.CorrectLevel.M }); } catch (e) { return null; }
    return d.querySelector('canvas');
  }

  function draw() {
    var S = SIZES[st.size], W = S[0], H = S[1], p = M.pal(st.pal), u = W / 100;
    cv.width = W; cv.height = H;
    var main = p.id === 'clean' ? p.acc : p.a, dark = p.id === 'clean' ? '#7a0600' : p.b;
    if (p.id === 'sun') { main = '#ffb800'; dark = '#8a1200'; }
    var headInk = p.id === 'sun' ? '#14141c' : '#ffffff';
    var benefits = [st.b1, st.b2, st.b3, st.b4].filter(function (s) { return s && s.trim(); });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);

    // ראש הדף: רקע רווי, סמל, שם ענק וסלוגן
    var hh = H * (st.size === 'square' ? 0.34 : 0.33);
    var gr = g.createLinearGradient(0, 0, W, hh); gr.addColorStop(0, main); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, hh - u * 5); g.quadraticCurveTo(W / 2, hh + u * 5, 0, hh - u * 5); g.closePath(); g.fill();
    g.save(); g.clip(); g.translate(W / 2, hh * 0.4); g.globalAlpha = 0.09; g.fillStyle = '#ffffff';
    for (var i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, -W * 0.07); g.lineTo(W, W * 0.07); g.fill(); }
    g.restore();
    M.mark(g, st.icon, W / 2, hh * 0.2, hh * 0.12, p.id === 'sun' ? '#ffffff' : p.id === 'clean' ? '#ffffff' : p.acc);
    M.text(g, st.name, W / 2, hh * 0.52, { size: u * 13, w: W * 0.9, lines: 2, h: hh * 0.36, color: headInk });
    M.text(g, st.slogan, W / 2, hh * 0.8, { size: u * 5, w: W * 0.84, lines: 2, h: hh * 0.18, color: headInk, weight: 600 });

    // תחתית: כפתור קריאה, פרטי קשר ו-QR
    var fh = st.size === 'square' ? H * 0.2 : H * 0.19, fy = H - fh;
    g.fillStyle = dark; g.fillRect(0, fy, W, fh);
    var code = st.link ? qr(st.link.trim(), 260) : null, qs = Math.min(fh * 0.72, u * 20), tl = code ? u * 5 + qs + u * 4 : u * 5;
    if (code) {
      g.fillStyle = '#ffffff'; M.roundRect(g, u * 4, fy + (fh - qs) / 2 - u, qs + u * 2, qs + u * 2, u * 1.5); g.fill();
      g.drawImage(code, u * 5, fy + (fh - qs) / 2, qs, qs);
    }
    var mid = (tl + W - u * 4) / 2, tw = W - u * 4 - tl;
    var ch = fh * 0.36;
    g.fillStyle = p.id === 'clean' ? '#ffffff' : p.id === 'sun' ? '#ffd400' : p.acc;
    var cf = M.fit(g, st.cta, { size: u * 5.4, w: tw - u * 8, lines: 1 });
    g.font = '800 ' + cf.size + 'px ' + M.F;
    var bw = Math.min(tw, g.measureText(st.cta).width + u * 10);
    if (st.cta) { M.roundRect(g, mid - bw / 2, fy + fh * 0.14, bw, ch, ch / 2); g.fill(); M.text(g, st.cta, mid, fy + fh * 0.14 + ch / 2, { size: cf.size, w: bw, lines: 1, color: '#14141c' }); }
    M.text(g, st.contact, mid, fy + fh * 0.73, { size: u * 3.6, w: tw, lines: 2, h: fh * 0.34, color: '#ffffff', weight: 600 });

    // אמצע: הסבר ויתרונות
    var top = hh + u * 4, bottom = fy - u * 3, mh = bottom - top;
    var aboutH = 0;
    if (st.about) {
      aboutH = M.text(g, st.about, W / 2, top + Math.min(mh * 0.14, u * 11), { size: u * 3.8, w: W * 0.86, lines: 5, h: mh * (benefits.length ? 0.28 : 0.9), color: '#232838', weight: 600 });
      aboutH = Math.max(aboutH, Math.min(mh * 0.28, u * 22)) + u * 2;
    }
    var n = benefits.length; if (!n) return;
    var gy = top + aboutH, gh = bottom - gy;
    var cols = st.look === 'cards' && n > 1 ? 2 : 1, rows = Math.ceil(n / cols), gap = u * 2.4;
    var cw = (W - u * 10 - gap * (cols - 1)) / cols, rh = Math.min((gh - gap * (rows - 1)) / rows, st.look === 'cards' ? u * 30 : u * 16);
    var off = (gh - (rows * rh + (rows - 1) * gap)) / 2;
    benefits.forEach(function (text, k) {
      var col = k % cols, row = Math.floor(k / cols), lx = W - u * 5 - cw - col * (cw + gap), ly = gy + off + row * (rh + gap);
      if (cols === 2 && n % 2 && k === n - 1) lx = (W - cw) / 2;
      g.fillStyle = '#f2f4fa'; M.roundRect(g, lx, ly, cw, rh, u * 2.5); g.fill();
      var r = Math.min(rh * 0.2, u * 5);
      if (st.look === 'cards') {
        g.fillStyle = main; g.beginPath(); g.arc(lx + cw / 2, ly + r + u * 2, r, 0, 7); g.fill();
        M.icon(g, 'check', lx + cw / 2, ly + r + u * 2, r * 0.6, headInk);
        M.text(g, text, lx + cw / 2, ly + r * 2 + u * 2 + (rh - r * 2 - u * 2) / 2, { size: u * 4, w: cw - u * 4, lines: 4, h: rh - r * 2 - u * 4, color: '#14141c' });
      } else {
        r = Math.min(rh * 0.32, u * 4.5);
        g.fillStyle = main; g.beginPath(); g.arc(lx + cw - r - u * 2, ly + rh / 2, r, 0, 7); g.fill();
        M.icon(g, 'check', lx + cw - r - u * 2, ly + rh / 2, r * 0.6, headInk);
        M.text(g, text, lx + cw - r * 2 - u * 4, ly + rh / 2, { size: u * 4.2, w: cw - r * 2 - u * 8, lines: 2, h: rh * 0.9, color: '#14141c', align: 'right' });
      }
    });
  }

  FIELDS.forEach(function (k) {
    var el = $('pr-' + k);
    if (SHARED[k] && b[k]) el.value = b[k];
    st[k] = el.value;
    el.addEventListener('input', function () { st[k] = el.value; if (SHARED[k]) { var o = {}; o[k] = el.value; M.save(o); } draw(); });
  });
  var TPL = [
    { id: 'food', n: 'Panadería casera', pal: 'orange', icon: 'flame', v: ['El Horno de Ruth', 'Jalot y pasteles de Shabat', 'Horneado la misma mañana, en casa, con buenos ingredientes. Pida por WhatsApp y retire el viernes.', 'Jalot, tortas y pasteles', 'Pedido antes del miércoles', 'Opción sin azúcar', 'Envío en el barrio', 'Pedir por WhatsApp'] },
    { id: 'fix', n: 'Técnico u oficio', pal: 'blue', icon: 'house', v: ['Yossi Reparaciones', 'Plomería, electricidad y arreglos', 'Llegamos puntuales, explicamos la falla y damos el precio antes de empezar. En toda la zona.', 'Presupuesto gratis', 'Visita el mismo día', 'Trabajo garantizado', 'Pago con Bit o efectivo', 'Llame ahora'] },
    { id: 'class', n: 'Curso o taller', pal: 'purple', icon: 'star', v: ['Taller de dibujo infantil', 'Los martes por la tarde', 'Grupos pequeños, materiales incluidos y cada niño se lleva su obra. De primero a sexto grado.', 'Clase de prueba gratis', 'Máximo 8 niños por grupo', 'Todos los materiales incluidos', 'Descuento para hermanos', 'Inscribirse'] },
    { id: 'gmach', n: 'Gmaj y jésed', pal: 'red', icon: 'heart', v: ['El Gmaj del barrio', 'Prestar y ayudar, juntos', 'Artículos para bebés, sillas y mesas para eventos, equipo médico. Se pide prestado, se usa y se devuelve.', 'Préstamo gratis', 'Reserva por mensaje', 'Se aceptan donaciones de artículos', 'Voluntarios bienvenidos', 'Reservar un préstamo'] },
    { id: 'group', n: 'Grupo de vecinos', pal: 'green', icon: 'chat', v: ['Vecinos, calle HaGefen', 'El grupo de WhatsApp de la calle', 'Damos, pedimos, recomendamos y nos ayudamos. Escanee el código para unirse al grupo.', 'Buenos profesionales recomendados', 'Objetos para regalar', 'Ayuda entre vecinos', 'Sin publicidad', 'Unirse al grupo'] }
  ];
  M.picker($('pr-tpl'), TPL.map(function (t) { return { id: t.id, label: t.n }; }), '', function (id) {
    var t = TPL.filter(function (q) { return q.id === id; })[0];
    ['name', 'slogan', 'about', 'b1', 'b2', 'b3', 'b4', 'cta'].forEach(function (k, i) { st[k] = $('pr-' + k).value = t.v[i]; });
    st.pal = t.pal; st.icon = t.icon; pick(); draw(); M.event('template', { tpl: id });
  });
  M.logoInput($('pr-logo'), $('pr-logo-x'), draw);
  function pick() {
    M.palettePicker($('pr-pals'), st.pal, function (v) { st.pal = v; M.save({ pal: v }); draw(); });
  M.iconPicker($('pr-icons'), st.icon, function (v) { st.icon = v; M.save({ icon: v }); draw(); });
  }
  pick();
  M.picker($('pr-look'), [{ id: 'cards', label: 'Tarjetas' }, { id: 'list', label: 'Lista' }], st.look, function (v) { st.look = v; draw(); });
  $('pr-size').addEventListener('change', function () { st.size = this.value; draw(); });
  $('pr-dl').addEventListener('click', function () { M.png(cv, 'prospekt-hakelim.png'); });
  $('pr-share').addEventListener('click', function () { M.share(cv, 'prospekt-hakelim.png'); });
  $('pr-print').addEventListener('click', function () {
    M.event('print', { tool: 'prospekt' });
    var w = window.open('', '_blank'); if (!w) return;
    w.document.write('<!DOCTYPE html><title>Folleto</title><style>@page{size:A4;margin:0}body{margin:0}img{display:block;max-width:100%;max-height:100vh;margin:auto}</style>');
    var im = w.document.createElement('img'); im.onload = function () { w.focus(); w.print(); }; im.src = cv.toDataURL('image/png'); w.document.body.appendChild(im);
  });
  M.fontsReady().then(draw);
})();
