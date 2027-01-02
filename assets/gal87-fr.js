/* גל 87: סורק מסמכים, לוח המאה, הצהרת הון. הכול בדפדפן, שום דבר לא נשלח. */
(function () {
  'use strict';
  var root = document.querySelector('[data-g87]');
  if (!root) return;
  function $(s) { return root.querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function say(t) { var s = $('[data-g87-status]'); if (s) s.textContent = t; }
  function on(sel, fn) { var b = $(sel); if (b) b.addEventListener('click', fn); }
  function copyText(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { say('Copié.'); }, function () { say('La copie a été bloquée par le navigateur. Sélectionnez et copiez manuellement.'); });
    else say('Ce navigateur ne prend pas en charge la copie automatique.');
  }
  function save(blob, name) {
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* ---------- סורק מסמכים ---------- */
  function canvas(w, h) { var c = el('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function ctx(c) { return c.getContext('2d', { willReadFrequently: true }); }

  function solve(m) { /* גאוס על מטריצה 8x9 */
    var n = m.length, i, j, k;
    for (i = 0; i < n; i++) {
      var best = i;
      for (k = i + 1; k < n; k++) if (Math.abs(m[k][i]) > Math.abs(m[best][i])) best = k;
      var t = m[i]; m[i] = m[best]; m[best] = t;
      for (k = i + 1; k < n; k++) { var f = m[k][i] / m[i][i]; for (j = i; j <= n; j++) m[k][j] -= f * m[i][j]; }
    }
    var x = new Array(n);
    for (i = n - 1; i >= 0; i--) { var s = m[i][n]; for (j = i + 1; j < n; j++) s -= m[i][j] * x[j]; x[i] = s / m[i][i]; }
    return x;
  }

  function warp(src, q) { /* q: ארבע פינות בפיקסלים: שמאל-עליון, ימין-עליון, ימין-תחתון, שמאל-תחתון */
    function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    var W = Math.max(40, Math.round((d(q[0], q[1]) + d(q[3], q[2])) / 2));
    var H = Math.max(40, Math.round((d(q[0], q[3]) + d(q[1], q[2])) / 2));
    var dst = [[0, 0], [W - 1, 0], [W - 1, H - 1], [0, H - 1]], m = [];
    for (var i = 0; i < 4; i++) {
      var x = dst[i][0], y = dst[i][1], u = q[i][0], v = q[i][1];
      m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
      m.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    }
    var h = solve(m), sw = src.width, sh = src.height;
    var s = ctx(src).getImageData(0, 0, sw, sh).data;
    var out = canvas(W, H), o = ctx(out).createImageData(W, H), od = o.data, p = 0;
    for (var Y = 0; Y < H; Y++) {
      for (var X = 0; X < W; X++, p += 4) {
        var w = h[6] * X + h[7] * Y + 1;
        var sx = Math.min(sw - 1.001, Math.max(0, (h[0] * X + h[1] * Y + h[2]) / w));
        var sy = Math.min(sh - 1.001, Math.max(0, (h[3] * X + h[4] * Y + h[5]) / w));
        var x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, a = (y0 * sw + x0) * 4, b = a + 4, c = a + sw * 4, e = c + 4;
        for (var k = 0; k < 3; k++) od[p + k] = (s[a + k] * (1 - fx) + s[b + k] * fx) * (1 - fy) + (s[c + k] * (1 - fx) + s[e + k] * fx) * fy;
        od[p + 3] = 255;
      }
    }
    ctx(out).putImageData(o, 0, 0);
    return out;
  }

  function filter(c, mode) {
    if (mode === 'color') return c;
    var w = c.width, h = c.height, g = ctx(c), img = g.getImageData(0, 0, w, h), d = img.data, i, x, y;
    var gray = new Uint8ClampedArray(w * h);
    for (i = 0; i < w * h; i++) gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    if (mode === 'clean') { /* צבע עם רקע מולבן: מתיחה לפי האחוזון ה-90 */
      var hist = new Array(256).fill(0), acc = 0, top = 255;
      for (i = 0; i < w * h; i++) hist[gray[i]]++;
      for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc > w * h * 0.35) { top = Math.max(90, i); break; } }
      var gain = 252 / top;
      for (i = 0; i < w * h * 4; i += 4) { d[i] = d[i] * gain; d[i + 1] = d[i + 1] * gain; d[i + 2] = d[i + 2] * gain; }
    } else if (mode === 'gray') {
      for (i = 0; i < w * h; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = gray[i];
    } else { /* שחור-לבן מסתגל: משווים כל נקודה לממוצע הסביבה, כך צללים נעלמים */
      var sum = new Float64Array((w + 1) * (h + 1));
      for (y = 0; y < h; y++) { var row = 0; for (x = 0; x < w; x++) { row += gray[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; } }
      var r = Math.max(8, Math.round(Math.max(w, h) / 80));
      for (y = 0; y < h; y++) {
        var y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
        for (x = 0; x < w; x++) {
          var x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
          var avg = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
          i = y * w + x;
          d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = gray[i] < avg * 0.87 ? 0 : 255;
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function scanner() {
    var pages = [], cur = -1, edit = $('[data-g87-edit]'), result = $('[data-g87-result]'), thumbs = $('[data-g87-thumbs]'), mode = $('[data-g87-mode]'), tools = $('[data-g87-tools]');
    var START = [[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96]];
    function copyQuad(q) { return q.map(function (p) { return p.slice(); }); }
    function build(pg) {
      var s = pg.src, q = pg.q.map(function (p) { return [p[0] * (s.width - 1), p[1] * (s.height - 1)]; });
      pg.out = filter(warp(s, q), pg.mode);
    }
    function showResult() {
      result.textContent = '';
      var pg = pages[cur]; if (!pg) return;
      var c = canvas(pg.out.width, pg.out.height); ctx(c).drawImage(pg.out, 0, 0);
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Aperçu de la page numérisée');
      result.appendChild(c);
    }
    function drawThumbs() {
      thumbs.textContent = '';
      pages.forEach(function (pg, i) {
        var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === cur ? 'true' : 'false');
        var c = canvas(64, 64 * pg.out.height / pg.out.width); ctx(c).drawImage(pg.out, 0, 0, c.width, c.height);
        b.appendChild(c); b.appendChild(el('span', '', 'Page ' + (i + 1)));
        b.addEventListener('click', function () { cur = i; show(); });
        thumbs.appendChild(b);
      });
    }
    function showEditor() {
      edit.textContent = '';
      var pg = pages[cur]; if (!pg) return;
      var view = canvas(pg.src.width, pg.src.height); ctx(view).drawImage(pg.src, 0, 0);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'La photo d\'origine. Faites glisser les quatre coins vers les coins de la page.');
      var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), poly = document.createElementNS(NS, 'polygon');
      svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); svg.appendChild(poly);
      edit.appendChild(view); edit.appendChild(svg);
      function draw() { poly.setAttribute('points', pg.q.map(function (p) { return (p[0] * 100) + ',' + (p[1] * 100); }).join(' ')); }
      var names = ['En haut à gauche', 'En haut à droite', 'En bas à droite', 'En bas à gauche'];
      pg.q.forEach(function (p, i) {
        var h = el('button', 'g87-h'); h.type = 'button'; h.setAttribute('aria-label', 'Coin ' + names[i] + ', vous pouvez le déplacer avec les touches fléchées');
        function place() { h.style.left = (pg.q[i][0] * 100) + '%'; h.style.top = (pg.q[i][1] * 100) + '%'; draw(); }
        function move(x, y) { pg.q[i] = [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))]; place(); }
        h.addEventListener('pointerdown', function (e) {
          e.preventDefault(); h.setPointerCapture(e.pointerId);
          h.onpointermove = function (ev) { var r = view.getBoundingClientRect(); move((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); };
          h.onpointerup = h.onpointercancel = function () { h.onpointermove = null; refresh(); };
        });
        h.addEventListener('keydown', function (e) {
          var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          if (!k) return;
          e.preventDefault(); move(pg.q[i][0] + k[0] * 0.01, pg.q[i][1] + k[1] * 0.01); refresh();
        });
        edit.appendChild(h); place();
      });
    }
    var timer;
    function refresh() {
      clearTimeout(timer);
      timer = setTimeout(function () { var pg = pages[cur]; if (!pg) return; build(pg); showResult(); drawThumbs(); }, 120);
    }
    function show() {
      tools.hidden = !pages.length;
      if (pages[cur]) mode.value = pages[cur].mode;
      drawThumbs(); showEditor(); showResult();
    }
    function add(img) {
      var k = Math.min(1, 1800 / Math.max(img.width, img.height)), s = canvas(img.width * k, img.height * k);
      ctx(s).drawImage(img, 0, 0, s.width, s.height);
      var pg = { src: s, q: copyQuad(START), mode: mode.value };
      build(pg); pages.push(pg); cur = pages.length - 1; show();
      say('Page ajoutée ' + pages.length + '. Faites glisser les coins vers les coins de la page.');
    }
    function load(files) {
      var list = Array.prototype.slice.call(files).filter(function (f) { return /^image\//.test(f.type); });
      if (!list.length) { say('Choisissez un fichier image.'); return; }
      var chain = Promise.resolve();
      list.forEach(function (f) {
        chain = chain.then(function () {
          return new Promise(function (done) {
            var url = URL.createObjectURL(f), img = new Image();
            img.onload = function () { add(img); URL.revokeObjectURL(url); done(); };
            img.onerror = function () { say('Impossible d\'ouvrir ' + f.name + '. Essayez en JPG ou PNG.'); URL.revokeObjectURL(url); done(); };
            img.src = url;
          });
        });
      });
    }
    Array.prototype.forEach.call(root.querySelectorAll('[data-g87-file]'), function (inp) {
      inp.addEventListener('change', function () { load(inp.files); inp.value = ''; });
    });
    mode.addEventListener('change', function () { if (pages[cur]) { pages[cur].mode = mode.value; refresh(); } });
    on('[data-g87-rotate]', function () {
      var pg = pages[cur]; if (!pg) return;
      var s = pg.src, r = canvas(s.height, s.width), g = ctx(r);
      g.translate(r.width, 0); g.rotate(Math.PI / 2); g.drawImage(s, 0, 0);
      var q = pg.q.map(function (p) { return [1 - p[1], p[0]]; });
      pg.src = r; pg.q = [q[3], q[0], q[1], q[2]]; build(pg); show();
    });
    on('[data-g87-full]', function () { var pg = pages[cur]; if (!pg) return; pg.q = [[0, 0], [1, 0], [1, 1], [0, 1]]; build(pg); show(); });
    on('[data-g87-up]', function () { if (cur < 1) return; var t = pages[cur]; pages[cur] = pages[cur - 1]; pages[cur - 1] = t; cur--; show(); });
    on('[data-g87-del]', function () { if (cur < 0) return; pages.splice(cur, 1); cur = Math.min(cur, pages.length - 1); show(); say(pages.length ? 'La page a été supprimée.' : 'Aucune page. Choisissez une image.'); });
    on('[data-g87-jpg]', function () { if (pages[cur]) pages[cur].out.toBlob(function (b) { save(b, 'amud-' + (cur + 1) + '.jpg'); }, 'image/jpeg', 0.9); });
    function withPdf(fn) {
      if (window.jspdf) return fn();
      var s = el('script'); s.src = '/assets/vendor/jspdf/jspdf-2.5.1.umd.min.js';
      s.onload = fn; s.onerror = function () { say('La bibliothèque PDF ne s\'est pas chargée. Vérifiez votre connexion et réessayez.'); };
      document.head.appendChild(s);
    }
    on('[data-g87-pdf]', function () {
      if (!pages.length) return;
      say('Préparation du fichier...');
      withPdf(function () {
        var doc = null;
        pages.forEach(function (pg) {
          var c = pg.out, land = c.width > c.height, o = land ? 'l' : 'p';
          if (!doc) doc = new window.jspdf.jsPDF({ orientation: o, unit: 'mm', format: 'a4', compress: true });
          else doc.addPage('a4', o);
          var W = land ? 297 : 210, H = land ? 210 : 297, k = Math.min((W - 10) / c.width, (H - 10) / c.height);
          doc.addImage(c.toDataURL('image/jpeg', 0.85), 'JPEG', (W - c.width * k) / 2, (H - c.height * k) / 2, c.width * k, c.height * k);
        });
        doc.save('srika.pdf');
        say('Le fichier srika.pdf a été téléchargé, ' + pages.length + ' pages.');
      });
    });
  }

  /* ---------- לוח המאה ---------- */
  function hundred() {
    var grid = $('[data-g87-grid]'), modeSel = $('[data-g87-mode]'), step = $('[data-g87-step]'), target = 0, right = 0, tries = 0;
    function cell(tag, n, text) { var c = el(tag, '', text); c.dataset.n = n; grid.appendChild(c); return c; }
    function ask() { target = 1 + Math.floor(Math.random() * 100); say('Trouvez le nombre ' + target + '. Correct : ' + right + ' sur ' + tries); }
    function draw() {
      var m = modeSel.value, k = Math.max(2, Math.min(20, parseInt(step.value, 10) || 2));
      grid.textContent = ''; right = 0; tries = 0;
      $('[data-g87-steprow]').hidden = m !== 'jumps';
      $('[data-g87-check]').hidden = m !== 'fill';
      var hide = {};
      if (m === 'fill') { while (Object.keys(hide).length < 20) hide[1 + Math.floor(Math.random() * 100)] = 1; }
      for (var n = 1; n <= 100; n++) {
        if (m === 'fill' && hide[n]) {
          var inp = cell('input', n); inp.type = 'number'; inp.inputMode = 'numeric'; inp.setAttribute('aria-label', 'Case manquante, ligne ' + Math.ceil(n / 10));
        } else if (m === 'find') {
          var b = cell('button', n, '?'); b.type = 'button'; b.setAttribute('aria-label', 'Ligne ' + Math.ceil(n / 10) + ', colonne ' + ((n - 1) % 10 + 1));
          b.addEventListener('click', pick);
        } else if (m === 'empty') {
          cell('div', n, n === 1 || n === 100 ? String(n) : '');
        } else {
          var d = cell('div', n, String(n));
          if (m === 'jumps' && n % k === 0) d.className = 'is-mark';
        }
      }
      if (m === 'find') ask();
      else if (m === 'jumps') say('En couleur : sauts de ' + k + '. Il y a ' + Math.floor(100 / k) + ' cases colorées.');
      else if (m === 'fill') say('20 nombres manquent. Complétez-les puis cliquez sur « Vérifier ».');
      else say('');
    }
    function pick(e) {
      var b = e.currentTarget, n = +b.dataset.n; tries++;
      b.textContent = n;
      if (n === target) { right++; b.className = 'is-ok'; ask(); }
      else { b.className = 'is-no'; say('Il s\'agit de ' + n + '. Cherchez ' + target + '. Correct : ' + right + ' sur ' + tries); setTimeout(function () { if (b.className === 'is-no') { b.className = ''; b.textContent = '?'; } }, 900); }
    }
    on('[data-g87-check]', function () {
      var list = grid.querySelectorAll('input'), ok = 0;
      Array.prototype.forEach.call(list, function (i) { var good = +i.value === +i.dataset.n; i.className = good ? 'is-ok' : (i.value ? 'is-no' : ''); if (good) ok++; });
      say(ok === list.length ? 'Bravo ! Les ' + ok + ' nombres sont tous corrects.' : 'Correct : ' + ok + ' sur ' + list.length + '. Les rouges attendent d\'être corrigés.');
    });
    on('[data-g87-new]', draw);
    on('[data-g87-print]', function () { document.body.classList.add('g87-printgrid'); window.print(); });
    window.addEventListener('afterprint', function () { document.body.classList.remove('g87-printgrid'); });
    modeSel.addEventListener('change', draw);
    step.addEventListener('input', draw);
    draw();
  }

  /* ---------- דף עבודה להצהרת הון ---------- */
  function capital() {
    var KEY = 'g87-hon', boxes = Array.prototype.slice.call(root.querySelectorAll('[data-g87-cat]')), prev = $('[data-g87-prev]');
    function money(n) { return Math.round(n).toLocaleString('fr-FR') + ' ₪'; }
    function addLine(box, name, sum) {
      var row = el('div', 'g87-line'), a = el('input', 'g73-in'), b = el('input', 'g73-in'), x = el('button', '', '✕');
      var title = box.dataset.title;
      a.type = 'text'; a.placeholder = box.dataset.hint; a.setAttribute('aria-label', title + ' : détails'); a.value = name || '';
      b.type = 'number'; b.min = '0'; b.inputMode = 'decimal'; b.placeholder = 'Montant'; b.setAttribute('aria-label', title + ' : montant en shekels'); b.value = sum || '';
      x.type = 'button'; x.setAttribute('aria-label', 'Supprimer la ligne de ' + title);
      x.addEventListener('click', function () { row.remove(); total(); });
      row.appendChild(a); row.appendChild(b); row.appendChild(x);
      box.querySelector('.g87-lines').appendChild(row);
    }
    function data() {
      return boxes.map(function (box) {
        return { title: box.dataset.title, side: box.dataset.g87Cat, rows: Array.prototype.map.call(box.querySelectorAll('.g87-line'), function (r) { var i = r.querySelectorAll('input'); return [i[0].value, i[1].value]; }) };
      });
    }
    function sums() {
      var a = 0, l = 0;
      data().forEach(function (c) { c.rows.forEach(function (r) { var v = parseFloat(r[1]) || 0; if (c.side === 'asset') a += v; else l += v; }); });
      return [a, l];
    }
    function total() {
      var s = sums(), net = s[0] - s[1], p = parseFloat(prev.value);
      $('[data-g87-sum]').textContent = 'Total des actifs : ' + money(s[0]) + ' · Total des passifs : ' + money(s[1]) + ' · Valeur nette : ' + money(net)
        + (isNaN(p) ? '' : ' · Variation par rapport à la déclaration précédente : ' + money(net - p));
      try { localStorage.setItem(KEY, JSON.stringify({ c: data(), p: prev.value })); } catch (e) { /* אחסון חסום: ממשיכים בלי שמירה */ }
    }
    function lines() {
      var out = [];
      data().forEach(function (c) {
        var rows = c.rows.filter(function (r) { return r[0] || r[1]; });
        rows.forEach(function (r) { out.push([c.side === 'asset' ? 'Bien' : 'Passif', c.title, r[0], r[1] || '0']); });
      });
      return out;
    }
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    boxes.forEach(function (box, i) {
      var rows = saved && saved.c && saved.c[i] ? saved.c[i].rows : [['', '']];
      if (!rows.length) rows = [['', '']];
      rows.forEach(function (r) { addLine(box, r[0], r[1]); });
      box.querySelector('[data-g87-add]').addEventListener('click', function () { addLine(box); total(); });
    });
    if (saved) prev.value = saved.p || '';
    root.addEventListener('input', total);
    total();
    on('[data-g87-copy]', function () {
      var l = lines();
      if (!l.length) { say('Remplissez au moins une ligne.'); return; }
      copyText(l.map(function (r) { return r.join(' | '); }).join('\n') + '\n' + $('[data-g87-sum]').textContent);
    });
    on('[data-g87-csv]', function () {
      var l = lines();
      if (!l.length) { say('Remplissez au moins une ligne.'); return; }
      var csv = [['Type', 'Catégorie', 'Détails', 'Montant']].concat(l).map(function (r) { return r.map(function (v) { v = String(v).replace(/"/g, '""'); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v + '"'; }).join(','); }).join('\r\n');
      save(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), 'hatzharat-hon.csv');
      say('Le fichier a été téléchargé et s\'ouvre dans Excel.');
    });
    on('[data-g87-printdoc]', function () { window.print(); });
    on('[data-g87-clear]', function () {
      if (!window.confirm('Effacer tout ce que vous avez saisi ici ?')) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* אין אחסון */ }
      boxes.forEach(function (box) { box.querySelector('.g87-lines').textContent = ''; addLine(box); });
      prev.value = ''; total(); say('Effacé.');
    });
  }

  var kind = root.getAttribute('data-g87');
  if (kind === 'scan') scanner();
  else if (kind === 'hundred') hundred();
  else if (kind === 'capital') capital();
})();
