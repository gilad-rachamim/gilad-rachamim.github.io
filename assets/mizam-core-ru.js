/* הסטודיו למיזם: בסיס משותף לאנימציה, לוגו, תמונת פרופיל ופרוספקט. הכול בדפדפן, בלי שרת. */
(function () {
  'use strict';
  var F = 'Assistant, Arial, sans-serif';
  var PALETTES = [
    { id: 'red', n: 'Яркий красный', a: '#e3120b', b: '#5a0000', acc: '#ffe14d', ink: '#ffffff' },
    { id: 'blue', n: 'Электрический синий', a: '#1565ff', b: '#061a52', acc: '#ffe14d', ink: '#ffffff' },
    { id: 'green', n: 'Сочный зелёный', a: '#0a9d58', b: '#03432a', acc: '#eaff3d', ink: '#ffffff' },
    { id: 'purple', n: 'Праздничный фиолетовый', a: '#8a2be2', b: '#2a0860', acc: '#ffd23f', ink: '#ffffff' },
    { id: 'orange', n: 'Весёлый оранжевый', a: '#ff6a00', b: '#a61b00', acc: '#fff3b0', ink: '#ffffff' },
    { id: 'pink', n: 'Живой розовый', a: '#ff2d77', b: '#6e0037', acc: '#ffe9f0', ink: '#ffffff' },
    { id: 'teal', n: 'Бирюзовый', a: '#00a7b5', b: '#00394a', acc: '#ffe66d', ink: '#ffffff' },
    { id: 'sun', n: 'Солнечный жёлтый', a: '#ffd400', b: '#ff9500', acc: '#c4001a', ink: '#14141c' },
    { id: 'night', n: 'Ночь и золото', a: '#23264a', b: '#05060f', acc: '#f5c85a', ink: '#ffffff' },
    { id: 'clean', n: 'Чистый белый', a: '#ffffff', b: '#e9edf5', acc: '#e3120b', ink: '#14141c' }
  ];
  function pal(id) { for (var i = 0; i < PALETTES.length; i++) if (PALETTES[i].id === id) return PALETTES[i]; return PALETTES[0]; }

  // ---------- המותג נשמר בדפדפן ומשותף לכל ארבעת הכלים ----------
  var KEY = 'mizam_brand';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { var b = load(); for (var k in o) b[k] = o[k]; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {} }

  // ---------- סמלים: מצוירים בקוד (לא אימוג'י), כך שהם נראים זהה בכל מכשיר. ריבוע יחידה -1..1 ----------
  function P(x, pts, close) { x.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); if (close !== false) x.closePath(); }
  var ICONS = {
    star: { n: 'Звезда', f: function (x) { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); } },
    heart: { n: 'Сердце', f: function (x) { x.moveTo(0, 0.9); x.bezierCurveTo(-1.4, 0, -0.9, -1, 0, -0.35); x.bezierCurveTo(0.9, -1, 1.4, 0, 0, 0.9); x.closePath(); } },
    bolt: { n: 'Молния', f: function (x) { P(x, [0.25, -1, -0.65, 0.15, -0.05, 0.15, -0.3, 1, 0.65, -0.2, 0.05, -0.2]); } },
    book: { n: 'Книга', f: function (x) { P(x, [-1, -0.7, -0.06, -0.45, -0.06, 0.85, -1, 0.6]); P(x, [1, -0.7, 0.06, -0.45, 0.06, 0.85, 1, 0.6]); } },
    flame: { n: 'Пламя', f: function (x) { x.moveTo(0.05, -1); x.bezierCurveTo(0.2, -0.4, 0.85, -0.2, 0.75, 0.35); x.bezierCurveTo(0.7, 0.8, 0.35, 1, 0, 1); x.bezierCurveTo(-0.5, 1, -0.8, 0.65, -0.75, 0.2); x.bezierCurveTo(-0.7, -0.15, -0.45, -0.3, -0.35, -0.55); x.bezierCurveTo(-0.15, -0.3, -0.1, -0.15, 0, 0); x.bezierCurveTo(0.25, -0.3, 0.2, -0.65, 0.05, -1); x.closePath(); } },
    house: { n: 'Дом', f: function (x) { P(x, [-1, -0.05, 0, -0.95, 1, -0.05, 0.68, -0.05, 0.68, 0.9, 0.18, 0.9, 0.18, 0.3, -0.18, 0.3, -0.18, 0.9, -0.68, 0.9, -0.68, -0.05]); } },
    gift: { n: 'Подарок', f: function (x) { x.rect(-0.95, -0.45, 0.83, 0.3); x.rect(0.12, -0.45, 0.83, 0.3); x.rect(-0.8, -0.02, 0.68, 0.95); x.rect(0.12, -0.02, 0.68, 0.95); x.moveTo(0, -0.5); x.bezierCurveTo(-0.2, -1.2, -1, -0.9, -0.55, -0.55); x.closePath(); x.moveTo(0, -0.5); x.bezierCurveTo(0.2, -1.2, 1, -0.9, 0.55, -0.55); x.closePath(); } },
    leaf: { n: 'Лист', f: function (x) { x.moveTo(-0.85, 0.85); x.bezierCurveTo(-1, -0.3, -0.1, -1, 0.95, -0.9); x.bezierCurveTo(1, 0.2, 0.3, 1, -0.85, 0.85); x.closePath(); } },
    bulb: { n: 'Идея', f: function (x) { x.arc(0, -0.25, 0.68, Math.PI * 0.75, Math.PI * 2.25); x.lineTo(0.3, 0.5); x.lineTo(-0.3, 0.5); x.closePath(); x.rect(-0.3, 0.62, 0.6, 0.16); x.rect(-0.22, 0.86, 0.44, 0.14); } },
    music: { n: 'Нота', f: function (x) { x.ellipse(-0.5, 0.65, 0.35, 0.27, -0.3, 0, 7); x.moveTo(0.95, 0.45); x.ellipse(0.6, 0.45, 0.35, 0.27, -0.3, 0, 7); P(x, [-0.27, -0.7, 0.95, -0.95, 0.95, 0.45, 0.74, 0.45, 0.74, -0.55, -0.06, -0.38, -0.06, 0.65, -0.27, 0.65]); } },
    chat: { n: 'Сообщение', f: function (x) { x.ellipse(0, -0.1, 0.98, 0.75, 0, 0, 7); P(x, [-0.55, 0.45, -0.75, 1, -0.05, 0.62]); } },
    shield: { n: 'Щит', f: function (x) { x.moveTo(0, -1); x.lineTo(0.85, -0.68); x.bezierCurveTo(0.85, 0.3, 0.45, 0.75, 0, 1); x.bezierCurveTo(-0.45, 0.75, -0.85, 0.3, -0.85, -0.68); x.closePath(); } },
    crown: { n: 'Корона', f: function (x) { P(x, [-0.95, 0.6, -1, -0.55, -0.45, -0.05, 0, -0.85, 0.45, -0.05, 1, -0.55, 0.95, 0.6]); x.rect(-0.95, 0.72, 1.9, 0.2); } },
    person: { n: 'Человек', f: function (x) { x.arc(0, -0.45, 0.42, 0, 7); x.moveTo(-0.85, 0.95); x.bezierCurveTo(-0.85, -0.15, 0.85, -0.15, 0.85, 0.95); x.closePath(); } },
    check: { n: 'Галочка', f: function (x) { P(x, [-0.95, 0.05, -0.62, -0.3, -0.25, 0.08, 0.65, -0.8, 0.98, -0.45, -0.25, 0.8]); } },
    spark: { n: 'Искра', f: function (x) { x.moveTo(0, -1); x.quadraticCurveTo(0.12, -0.12, 1, 0); x.quadraticCurveTo(0.12, 0.12, 0, 1); x.quadraticCurveTo(-0.12, 0.12, -1, 0); x.quadraticCurveTo(-0.12, -0.12, 0, -1); x.closePath(); } }
  };
  function icon(x, id, cx, cy, r, color) {
    x.save(); x.translate(cx, cy); x.scale(r, r); x.fillStyle = color; x.beginPath(); (ICONS[id] || ICONS.star).f(x); x.fill('nonzero'); x.restore();
  }

  // הלוגו של המשתמש: נשמר מוקטן בדפדפן, ומחליף את הסמל בסרטון ובפרוספקט
  var logo = null, logoCbs = [];
  function setLogo(dataUrl) {
    if (!dataUrl) { logo = null; save({ logo: '' }); logoCbs.forEach(function (f) { f(); }); return; }
    var im = new Image(); im.onload = function () { logo = im; save({ logo: dataUrl }); logoCbs.forEach(function (f) { f(); }); }; im.src = dataUrl;
  }
  function loadLogoFile(file) {
    var im = new Image(), url = URL.createObjectURL(file);
    im.onload = function () {
      var k = Math.min(1, 500 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); setLogo(c.toDataURL('image/png'));
    };
    im.src = url;
  }
  function mark(x, id, cx, cy, r, color) {
    if (!logo || r <= 0) return icon(x, id, cx, cy, r, color);
    var k = r * 2.3 / Math.max(logo.width, logo.height), w = logo.width * k, h = logo.height * k;
    x.save(); x.fillStyle = '#ffffff'; roundRect(x, cx - w / 2 - r * 0.15, cy - h / 2 - r * 0.15, w + r * 0.3, h + r * 0.3, r * 0.3); x.fill();
    x.drawImage(logo, cx - w / 2, cy - h / 2, w, h); x.restore();
  }
  // שדה "הלוגו שלי": קובץ וכפתור הסרה
  function logoInput(input, remove, redraw) {
    logoCbs.push(function () { remove.hidden = !logo; redraw(); });
    input.addEventListener('change', function () { if (this.files[0]) loadLogoFile(this.files[0]); this.value = ''; });
    remove.addEventListener('click', function () { setLogo(''); });
    remove.hidden = true; if (load().logo) setLogo(load().logo);
  }

  function roundRect(x, l, t, w, h, r) {
    x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
  }
  function wrap(x, s, maxW) {
    var out = [];
    String(s).split('\n').forEach(function (p) {
      var cur = '';
      p.split(/\s+/).filter(Boolean).forEach(function (w) {
        var t = cur ? cur + ' ' + w : w;
        if (cur && x.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
      });
      if (cur) out.push(cur);
    });
    return out;
  }
  // טקסט ממורכז שמקטין את עצמו עד שהוא נכנס ברוחב, בגובה ובמספר השורות
  function fit(x, s, o) {
    var size = o.size, lines;
    for (;;) {
      x.font = (o.weight || 800) + ' ' + size + 'px ' + (o.font || F);
      lines = wrap(x, s, o.w);
      var wide = lines.some(function (l) { return x.measureText(l).width > o.w; });
      if ((!wide && lines.length <= (o.lines || 3) && (!o.h || lines.length * size * (o.lh || 1.15) <= o.h)) || size <= 10) break;
      size *= 0.93;
    }
    return { size: size, lines: lines, height: lines.length * size * (o.lh || 1.15), lh: size * (o.lh || 1.15) };
  }
  function text(x, s, cx, cy, o) {
    if (!s) return 0;
    var f = fit(x, s, o);
    x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.lineJoin = 'round';
    var y = cy - f.height / 2 + f.lh / 2;
    f.lines.forEach(function (l, i) {
      if (o.stroke) { x.lineWidth = f.size * 0.16; x.strokeStyle = o.stroke; x.strokeText(l, cx, y + i * f.lh); }
      x.fillStyle = o.color || '#fff'; x.fillText(l, cx, y + i * f.lh);
    });
    return f.height;
  }
  function bg(x, W, H, p) {
    var g = x.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.05, W / 2, H * 0.42, Math.max(W, H) * 0.8);
    g.addColorStop(0, p.a); g.addColorStop(1, p.b); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['800 40px Assistant', '600 40px Assistant'].map(function (f) { return document.fonts.load(f, 'АБВ'); })).catch(function () {});
  }
  function event(name, extra) { if (window.gtag) window.gtag('event', name, extra || {}); }
  function saveBlob(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  function png(cv, name) { cv.toBlob(function (b) { saveBlob(b, name); event('file_download', { file: name }); }, 'image/png'); }
  function shareBlob(blob, name) {
    var file; try { file = new File([blob], name, { type: blob.type }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      event('share_file', { file: name });
      return navigator.share({ files: [file] }).catch(function () {});
    }
    saveBlob(blob, name); return Promise.resolve();
  }
  function share(cv, name) { cv.toBlob(function (b) { shareBlob(b, name); }, 'image/png'); }

  // כפתורי בחירה (צבעים, סמלים, סגנונות). items: [{id, label, html}]
  function picker(el, items, value, onPick) {
    el.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mz-pick' + (it.cls ? ' ' + it.cls : '');
      b.setAttribute('aria-pressed', it.id === value ? 'true' : 'false'); b.setAttribute('aria-label', it.label); b.title = it.label;
      if (it.draw) b.appendChild(it.draw()); else b.textContent = it.label;
      if (it.style) b.setAttribute('style', it.style);
      b.addEventListener('click', function () {
        [].forEach.call(el.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); onPick(it.id);
      });
      el.appendChild(b);
    });
  }
  function palettePicker(el, value, onPick) {
    picker(el, PALETTES.map(function (p) { return { id: p.id, label: p.n, cls: 'mz-sw', draw: function () { var s = document.createElement('span'); s.style.background = 'linear-gradient(135deg,' + p.a + ' 60%,' + p.acc + ' 60%)'; return s; } }; }), value, onPick);
  }
  function iconPicker(el, value, onPick, extra) {
    picker(el, (extra || []).concat(Object.keys(ICONS).map(function (k) {
      return { id: k, label: ICONS[k].n, cls: 'mz-ic', draw: function () { var c = document.createElement('canvas'); c.width = c.height = 56; icon(c.getContext('2d'), k, 28, 28, 22, '#1d2433'); return c; } };
    })), value, onPick);
  }

  window.Mizam = { F: F, PALETTES: PALETTES, pal: pal, ICONS: ICONS, icon: icon, roundRect: roundRect, wrap: wrap, fit: fit, text: text, bg: bg,
    load: load, save: save, png: png, share: share, shareBlob: shareBlob, saveBlob: saveBlob, fontsReady: fontsReady, event: event,
    picker: picker, mark: mark, setLogo: setLogo, logoInput: logoInput, palettePicker: palettePicker, iconPicker: iconPicker };
})();
