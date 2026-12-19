// מחולל ממים בעברית – מיזם הכלים (/kelim/tochen/memim/). הכול בדפדפן: התמונה לא עולה לשום שרת.
// התבניות מצוירות כאן בקוד (בלי תמונות מוגנות). בטלפון נשמרים רק הכיתובים והבחירות, לא התמונה.
(function () {
  'use strict';
  var STORE = 'tochen-memim', MAXW = 1080;
  var FONT = '"Assistant", Arial, sans-serif';

  // ---------- ציור עזר ----------
  function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function line(c, pts, w, color) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3]);
    c.lineWidth = w; c.strokeStyle = color; c.lineCap = 'round'; c.stroke();
  }
  function bg(c, x, y, w, h, a, b) {
    var g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function rays(c, cx, cy, color) {
    c.fillStyle = color;
    for (var i = 0; i < 16; i += 2) {
      c.beginPath(); c.moveTo(cx, cy);
      c.arc(cx, cy, 1600, i * Math.PI / 8, (i + 1) * Math.PI / 8); c.closePath(); c.fill();
    }
  }
  // פרצוף צהוב פשוט. mood: wow / happy / tired / no / yes / sus / calm
  function face(c, x, y, r, mood) {
    var ink = '#3a2a12', ex = r * .38, ey = y - r * .18, i, s;
    circle(c, x, y, r, '#ffd23f');
    c.lineWidth = r * .05; c.strokeStyle = '#c98f00'; c.stroke();
    for (i = 0; i < 2; i++) {
      s = i ? 1 : -1;
      var px = x + s * ex;
      if (mood === 'wow') {
        circle(c, px, ey, r * .2, '#fff'); circle(c, px, ey, r * .08, ink);
        line(c, [px - r * .2, ey - r * .36, px, ey - r * .52, px + r * .2, ey - r * .36], r * .07, ink);
      } else if (mood === 'tired') {
        line(c, [px - r * .17, ey, px, ey + r * .06, px + r * .17, ey], r * .08, ink);
        line(c, [px - r * .13, ey + r * .2, px, ey + r * .28, px + r * .13, ey + r * .2], r * .04, '#c98f00');
      } else if (mood === 'happy' || mood === 'yes' || mood === 'calm') {
        line(c, [px - r * .16, ey + r * .05, px, ey - r * .2, px + r * .16, ey + r * .05], r * .08, ink);
      } else if (mood === 'sus') {
        line(c, [px - r * .2, ey, px + r * .2, ey], r * .05, ink); circle(c, px + r * .08, ey + r * .08, r * .08, ink);
        line(c, [px - r * .22, ey - r * (i ? .34 : .16), px + r * .22, ey - r * (i ? .34 : .2)], r * .07, ink);
      } else {
        circle(c, px, ey, r * .09, ink); line(c, [px - s * r * .2, ey - r * .16, px + s * r * .18, ey - r * .34], r * .08, ink);
      }
    }
    var my = y + r * .42;
    if (mood === 'wow') { c.beginPath(); c.ellipse(x, my, r * .17, r * .26, 0, 0, 7); c.fillStyle = ink; c.fill(); }
    else if (mood === 'happy' || mood === 'yes') {
      c.beginPath(); c.arc(x, y + r * .22, r * .45, 0, Math.PI); c.closePath(); c.fillStyle = ink; c.fill();
    } else if (mood === 'no') line(c, [x - r * .32, my + r * .12, x, my - r * .18, x + r * .32, my + r * .12], r * .08, ink);
    else if (mood === 'calm') line(c, [x - r * .3, my - r * .04, x, my + r * .22, x + r * .3, my - r * .04], r * .08, ink);
    else line(c, [x - r * .28, my + r * .06, x + r * .28, my - (mood === 'sus' ? r * .04 : -r * .06)], r * .08, ink);
  }
  function mark(c, x, y, ok) {
    circle(c, x, y, 78, ok ? '#1f9d55' : '#d93025');
    if (ok) { line(c, [x - 38, y + 2, x - 10, y + 30], 20, '#fff'); line(c, [x - 10, y + 30, x + 40, y - 28], 20, '#fff'); }
    else { line(c, [x - 30, y - 30, x + 30, y + 30], 20, '#fff'); line(c, [x - 30, y + 30, x + 30, y - 30], 20, '#fff'); }
  }

  // ---------- תבניות (1080×1080) ----------
  function T(t, x, y, extra) { var o = { t: t, x: x, y: y, size: 76, color: '#ffffff', style: 'outline', w: .92 }; for (var k in extra) o[k] = extra[k]; return o; }
  var TEMPLATES = [
    { id: 'wow', name: 'Surpris', draw: function (c) { bg(c, 0, 0, 1080, 1080, '#2457c5', '#10285f'); rays(c, 540, 560, 'rgba(255,255,255,.08)'); face(c, 540, 560, 300, 'wow'); },
      texts: [T('Quand on me dit « juste cinq minutes »', .5, .11), T('Et je sais déjà que ce sera une heure', .5, .9)] },
    { id: 'two', name: 'Non / oui', draw: function (c) {
        bg(c, 0, 0, 1080, 540, '#f7e3e0', '#efd0cb'); bg(c, 0, 540, 1080, 540, '#ddf1e3', '#c6e8d2');
        c.fillStyle = '#222'; c.fillRect(0, 536, 1080, 8); face(c, 820, 270, 180, 'no'); face(c, 820, 810, 180, 'yes'); mark(c, 975, 440, false); mark(c, 975, 980, true); },
      texts: [T('Ranger la chambre', .32, .25, { color: '#111111', style: 'plain', w: .55 }), T('Ranger un seul tiroir et aller se reposer', .32, .75, { color: '#111111', style: 'plain', w: .55 })] },
    { id: 'tired', name: 'Dimanche', draw: function (c) {
        bg(c, 0, 0, 1080, 1080, '#5b4a7d', '#2b2342'); circle(c, 880, 220, 90, '#f6edc8'); circle(c, 925, 190, 80, '#554575'); face(c, 540, 570, 290, 'tired');
        c.fillStyle = '#fff'; c.font = '800 70px ' + FONT; c.textAlign = 'center'; c.fillText('z', 190, 470); c.font = '800 100px ' + FONT; c.fillText('Z', 140, 370); },
      texts: [T('Dimanche matin', .5, .1), T('Où est mon café', .5, .9)] },
    { id: 'sus', name: 'Méfiant', draw: function (c) { bg(c, 0, 0, 1080, 1080, '#d97706', '#7c2d12'); rays(c, 540, 560, 'rgba(0,0,0,.08)'); face(c, 540, 560, 300, 'sus'); },
      texts: [T('« Maman, tout va bien, n’entre pas dans la cuisine »', .5, .12), T('Hmm.', .5, .9, { size: 100 })] },
    { id: 'calm', name: 'Tout va bien', draw: function (c) {
        bg(c, 0, 0, 1080, 1080, '#7c1d10', '#f59e0b');
        for (var i = 0; i < 7; i++) {
          var x = i * 190 - 30, h = 260 + (i % 3) * 110;
          c.beginPath(); c.moveTo(x - 120, 1080); c.quadraticCurveTo(x - 90, 1080 - h * .6, x + 10, 1080 - h); c.quadraticCurveTo(x + 20, 1080 - h * .5, x + 150, 1080); c.closePath();
          c.fillStyle = i % 2 ? '#fbbf24' : '#ef4444'; c.fill();
        }
        face(c, 540, 540, 270, 'calm'); },
      texts: [T('Trois examens, deux exposés et un devoir', .5, .12), T('Je suis totalement zen', .5, .9)] },
    { id: 'happy', name: 'Fête', draw: function (c) {
        bg(c, 0, 0, 1080, 1080, '#0f766e', '#134e4a'); var col = ['#fbbf24', '#f472b6', '#93c5fd', '#fff'];
        for (var i = 0; i < 70; i++) { c.save(); c.translate((i * 397) % 1080, (i * 211) % 1080); c.rotate(i); c.fillStyle = col[i % 4]; c.fillRect(-14, -7, 28, 14); c.restore(); }
        face(c, 540, 560, 290, 'happy'); },
      texts: [T('Quand j’apprends qu’il n’y a pas cours demain', .5, .11), T('La vie est belle', .5, .9)] },
    { id: 'panel', name: 'Attentes contre réalité', draw: function (c) {
        bg(c, 0, 0, 540, 1080, '#bae6fd', '#fef3c7'); bg(c, 540, 0, 540, 1080, '#9ca3af', '#4b5563'); c.fillStyle = '#111'; c.fillRect(536, 0, 8, 1080);
        face(c, 810, 620, 190, 'happy'); face(c, 270, 620, 190, 'tired'); },
      texts: [T('L’attente', .75, .14, { w: .45, size: 82 }), T('La réalité', .25, .14, { w: .45, size: 82 }), T('Je fais des hallot parfaites', .75, .88, { w: .44, size: 62 }), T('De la farine au plafond', .25, .88, { w: .44, size: 62 })] },
    { id: 'blank', name: 'Fond uni', draw: function (c) { bg(c, 0, 0, 1080, 1080, '#111827', '#374151'); },
      texts: [T('Écrivez votre blague ici', .5, .5, { size: 90 })] }
  ];

  var canvas = document.getElementById('mm-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  function $(id) { return document.getElementById(id); }
  var S = { tpl: 'wow', texts: [], sel: 0, bar: false };
  var img = null, boxes = [];

  function tplById(id) { return TEMPLATES.filter(function (t) { return t.id === id; })[0] || TEMPLATES[0]; }
  function copyTexts(a) { return a.map(function (x) { var o = {}; for (var k in x) o[k] = x[k]; return o; }); }
  try {
    var sv = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (sv && Array.isArray(sv.texts)) {
      S.tpl = tplById(sv.tpl).id; S.bar = !!sv.bar;
      S.texts = sv.texts.slice(0, 12).filter(function (x) { return x && typeof x.t === 'string'; });
    }
  } catch (e) {}
  if (!S.texts.length) S.texts = copyTexts(tplById(S.tpl).texts);
  function save() { try { localStorage.setItem(STORE, JSON.stringify({ tpl: S.tpl, bar: S.bar, texts: S.texts })); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tochen_memim', { how: how }); } catch (e) {} }

  function wrap(text, max) {
    var out = [];
    String(text).split('\n').forEach(function (par) {
      var cur = '';
      par.split(/\s+/).filter(Boolean).forEach(function (w) {
        var t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width <= max) { cur = t; return; }
        if (cur) out.push(cur);
        // מילה ארוכה מהשורה: נשברת לפי אותיות
        while (ctx.measureText(w).width > max && w.length > 1) {
          var n = w.length - 1;
          while (n > 1 && ctx.measureText(w.slice(0, n)).width > max) n--;
          out.push(w.slice(0, n)); w = w.slice(n);
        }
        cur = w;
      });
      out.push(cur);
    });
    return out;
  }

  function render(clean) {
    var barH = S.bar ? 220 : 0, W = MAXW, H = 1080;
    if (img) H = Math.round(Math.max(.4, Math.min(2, img.naturalHeight / img.naturalWidth)) * W);
    if (canvas.width !== W || canvas.height !== H + barH) { canvas.width = W; canvas.height = H + barH; }
    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, canvas.height);
    ctx.save(); ctx.translate(0, barH);
    if (img) {
      // תמונה ארוכה או רחבה מאוד: ממלאים את המסגרת בלי לעוות
      var k = Math.max(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else tplById(S.tpl).draw(ctx);
    ctx.restore();
    boxes = S.texts.map(function (b, i) {
      var size = b.size, lines, max = W * (b.w || .92);
      ctx.font = '800 ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
      lines = wrap(b.t, max);
      var lh = size * 1.18, h = lines.length * lh, wd = 0;
      lines.forEach(function (l) { wd = Math.max(wd, ctx.measureText(l).width); });
      wd = Math.max(wd, 80);
      var cx = b.x * W, cy = b.y * canvas.height;
      if (b.style === 'box') { ctx.fillStyle = b.color === '#111111' ? '#ffffff' : 'rgba(0,0,0,.75)'; ctx.fillRect(cx - wd / 2 - 24, cy - h / 2 - 12, wd + 48, h + 24); }
      lines.forEach(function (l, j) {
        var y = cy - h / 2 + lh * j + lh / 2;
        if (b.style === 'outline') {
          ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(6, size * .18); ctx.strokeStyle = b.color === '#111111' ? '#ffffff' : '#000000';
          ctx.strokeText(l, cx, y);
        }
        ctx.fillStyle = b.color; ctx.fillText(l, cx, y);
      });
      var box = { x: cx - wd / 2 - 20, y: cy - h / 2 - 14, w: wd + 40, h: h + 28 };
      if (!clean && i === S.sel) {
        ctx.save(); ctx.setLineDash([18, 12]); ctx.lineWidth = 5; ctx.strokeStyle = '#22d3ee'; ctx.strokeRect(box.x, box.y, box.w, box.h); ctx.restore();
      }
      return box;
    });
    canvas.setAttribute('aria-label', 'Aperçu du mème. Textes : ' + S.texts.map(function (b) { return b.t; }).join(' | ') + '. Les touches fléchées déplacent le texte sélectionné.');
  }

  // ---------- פקדים ----------
  function syncForm() {
    var b = S.texts[S.sel];
    var tabs = $('mm-tabs'); tabs.textContent = '';
    S.texts.forEach(function (x, i) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'Texte ' + (i + 1); bt.setAttribute('aria-pressed', String(i === S.sel));
      bt.addEventListener('click', function () { S.sel = i; syncForm(); render(); });
      tabs.appendChild(bt);
    });
    ['mm-text', 'mm-size', 'mm-color', 'mm-style', 'mm-del'].forEach(function (id) { $(id).disabled = !b; });
    $('mm-text').value = b ? b.t : '';
    if (b) { $('mm-size').value = b.size; $('mm-color').value = b.color; $('mm-style').value = b.style; }
    $('mm-bar').checked = S.bar;
    [].forEach.call(document.querySelectorAll('[data-tpl]'), function (el) { el.setAttribute('aria-pressed', String(!img && el.getAttribute('data-tpl') === S.tpl)); });
  }
  function change(id, fn, ev) {
    $(id).addEventListener(ev || 'input', function () { var b = S.texts[S.sel]; if (b) { fn(b, $(id).value); render(); save(); } });
  }
  change('mm-text', function (b, v) { b.t = v; });
  change('mm-size', function (b, v) { b.size = +v; });
  change('mm-color', function (b, v) { b.color = v; }, 'change');
  change('mm-style', function (b, v) { b.style = v; }, 'change');
  $('mm-add').addEventListener('click', function () {
    if (S.texts.length >= 12) return;
    S.texts.push(T('Nouveau texte', .5, .5)); S.sel = S.texts.length - 1; syncForm(); render(); save(); $('mm-text').focus(); $('mm-text').select();
  });
  $('mm-del').addEventListener('click', function () { S.texts.splice(S.sel, 1); S.sel = Math.max(0, S.sel - 1); syncForm(); render(); save(); });
  $('mm-bar').addEventListener('change', function () {
    S.bar = this.checked;
    if (S.bar && S.texts[0]) { var b = S.texts[0]; b.y = 110 / ((img ? Math.max(.4, Math.min(2, img.naturalHeight / img.naturalWidth)) * MAXW : 1080) + 220); b.x = .5; b.color = '#111111'; b.style = 'plain'; b.size = 70; b.w = .92; S.sel = 0; }
    else if (S.texts[0] && S.texts[0].style === 'plain' && S.texts[0].color === '#111111') { S.texts[0].color = '#ffffff'; S.texts[0].style = 'outline'; S.texts[0].y = .11; }
    syncForm(); render(); save();
  });
  var tplBox = $('mm-tpls');
  TEMPLATES.forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-tpl', t.id);
    var c = document.createElement('canvas'); c.width = c.height = 144; c.setAttribute('aria-hidden', 'true');
    var x = c.getContext('2d'); x.scale(144 / 1080, 144 / 1080); t.draw(x);
    var s = document.createElement('span'); s.textContent = t.name;
    b.appendChild(c); b.appendChild(s);
    b.addEventListener('click', function () {
      img = null; S.tpl = t.id; S.bar = false; S.texts = copyTexts(t.texts); S.sel = 0; $('mm-file').value = '';
      syncForm(); render(); save(); canvas.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    tplBox.appendChild(b);
  });
  function load(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { say('Ce n’est pas un fichier image. Choisissez un JPG, PNG ou WebP.'); return; }
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      img = im; URL.revokeObjectURL(url);
      // תמונה אישית: אם עוד לא כתבו כלום משלהם, שני כיתובים ריקים להתחלה
      if (JSON.stringify(S.texts) === JSON.stringify(tplById(S.tpl).texts)) S.texts = [T('Ligne du haut', .5, .12), T('Ligne du bas', .5, .88)];
      S.sel = 0; syncForm(); render(); save(); say('Image chargée. Écrivez maintenant et glissez.'); used('add');
    };
    im.onerror = function () { URL.revokeObjectURL(url); say('Le navigateur n’a pas pu ouvrir l’image. Essayez un JPG ou un PNG.'); };
    im.src = url;
  }
  $('mm-file').addEventListener('change', function () { load(this.files[0]); });
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.files) || [];
    if (items.length && /^image\//.test(items[0].type)) { e.preventDefault(); load(items[0]); }
  });

  // ---------- גרירה ----------
  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
  }
  function hitBox(p) {
    for (var i = boxes.length - 1; i >= 0; i--) { var b = boxes[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return i; }
    return -1;
  }
  var drag = null;
  // נגיעה על כיתוב גוררת אותו; נגיעה במקום אחר בתמונה ממשיכה לגלול את הדף
  canvas.addEventListener('touchstart', function (e) { if (e.touches.length === 1 && hitBox(point(e.touches[0])) > -1) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', function (e) {
    var p = point(e), i = hitBox(p);
    if (i < 0) return;
    e.preventDefault();
    S.sel = i; drag = { dx: S.texts[i].x * canvas.width - p.x, dy: S.texts[i].y * canvas.height - p.y };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    syncForm(); render();
  });
  function move(x, y) { var b = S.texts[S.sel]; b.x = Math.max(.03, Math.min(.97, x)); b.y = Math.max(.03, Math.min(.97, y)); render(); }
  canvas.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = point(e); move((p.x + drag.dx) / canvas.width, (p.y + drag.dy) / canvas.height);
  });
  function end() { if (drag) { drag = null; save(); } }
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], b = S.texts[S.sel];
    if (!d || !b) return;
    e.preventDefault(); move(b.x + d[0] * .02, b.y + d[1] * .02); save();
  });

  // ---------- הורדה ושיתוף ----------
  function say(t) { $('mm-msg').textContent = t; }
  function blob(cb) {
    render(true);
    canvas.toBlob(function (b) { render(); if (b) cb(b); else say('Impossible de préparer l’image. Essayez une image plus petite.'); }, 'image/png');
  }
  function download(b) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'meme.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  }
  $('mm-down').addEventListener('click', function () { blob(function (b) { download(b); say('Le mème est téléchargé sur l’appareil, sans filigrane ✓'); used('download'); }); });
  $('mm-share').addEventListener('click', function () {
    blob(function (b) {
      var f = null; try { f = new File([b], 'meme.png', { type: 'image/png' }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f] }).then(function () { used('wa'); }).catch(function () {});
      } else { download(b); say('Pas de partage direct dans ce navigateur. L’image est téléchargée, vous pouvez la joindre dans WhatsApp.'); used('download'); }
    });
  });
  syncForm(); render();
  if (document.fonts && document.fonts.load) document.fonts.load('800 70px "Assistant"', 'ABC').then(function () { render(); }, function () {});
})();
