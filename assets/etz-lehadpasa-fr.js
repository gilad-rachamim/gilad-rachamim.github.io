// עץ משפחה להדפסה: תבנית SVG ל-3, 4 או 5 דורות. השמות נשמרים במכשיר בלבד; אפשר לייבא מאילן היוחסין (IndexedDB "yochasin").
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg', KEY = 'etz-lehadpasa';
  var PAPER = { a4: [210, 297], a3: [297, 420] }, MARGIN = 8;
  var DEF = { 3: ['a4', 'portrait'], 4: ['a4', 'landscape'], 5: ['a3', 'landscape'] };
  var st = { gen: 4, style: 'classic', paper: 'a4', orient: 'landscape', title: '', names: {} };
  var tree = null, editing = 0;

  /* ---------- קרבה: מספור אהננטאפל (1 = אני, 2n = אבא, 2n+1 = אמא) ---------- */
  function path(n) { var out = []; while (n > 1) { out.push(n % 2 ? 'imma (maman)' : 'abba (papa)'); n >>= 1; } return out; }
  function short(n) {
    if (n === 1) return 'Je suis';
    var d = path(n).length, f = n % 2 === 0;
    if (d === 1) return f ? 'abba (papa)' : 'imma (maman)';
    if (d === 2) return f ? 'Grand-père' : 'Grand-mère';
    if (d === 3) return f ? 'Arrière-grand-père' : 'Arrière-grand-mère';
    return f ? 'Arrière-arrière-grand-père' : 'Mère de la grand-mère';
  }
  function long(n) {
    var p = path(n);
    return p.length < 2 ? short(n) : short(n) + ': ' + p.join(' sur ');
  }

  /* ---------- שמירה ---------- */
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!s) return;
      if (DEF[s.gen]) st.gen = s.gen;
      if (/^(classic|kids|color)$/.test(s.style)) st.style = s.style;
      if (PAPER[s.paper]) st.paper = s.paper;
      if (/^(portrait|landscape)$/.test(s.orient)) st.orient = s.orient;
      st.title = String(s.title || '').slice(0, 40);
      if (s.names && typeof s.names === 'object') st.names = s.names;
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); }
    catch (e) { status('Votre navigateur ne permet pas d\'enregistrer ici. Imprimez avant de fermer la page.'); }
  }
  function status(s) { $('et-status').textContent = s; }

  /* ---------- ציור ---------- */
  function add(parent, tag, attrs, text) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  var THEMES = {
    classic: { bg: '#fffdf6', frame: '#7c4a1e', ink: '#1f2937', cap: '#5b3713', line: '#7c4a1e', cloud: '#e4efd9', cloudS: '#8aa873', box: ['#fff8e7'], boxS: '#7c4a1e', trunk: '#b98a5a', leaf: '#9dbd83', title: '#3f2a10' },
    kids: { bg: '#f0f9ff', frame: '#f97316', ink: '#0f172a', cap: '#7c2d12', line: '#8a5a2b', cloud: '#bbf7d0', cloudS: '#22c55e', box: ['#fef08a', '#bae6fd', '#fbcfe8', '#fed7aa'], boxS: '#1d4ed8', trunk: '#d6a06a', leaf: '#4ade80', title: '#1d4ed8' },
    color: { bg: '#ffffff', frame: '#000000', ink: '#000000', cap: '#000000', line: '#000000', cloud: '#ffffff', cloudS: '#000000', box: ['#ffffff'], boxS: '#000000', trunk: '#ffffff', leaf: '#ffffff', title: '#000000' }
  };

  // מיקום התיבות (במילימטרים של A4; ל-A3 הכול גדל יחד). ימין = צד האבא.
  function layout(W, H) {
    var g = st.gen, boxes = [], lines = [], top = 27, bottom = H - 17;
    var sideways = st.orient === 'portrait' && g > 3;
    var k, i, n;
    if (sideways) {
      var colW = (W - 8) / g, avail = H - 9 - top;
      for (k = 0; k < g; k++) {
        n = 1 << k;
        var slot = avail / n, h = Math.min(slot - 2, 24), w = colW - 6;
        for (i = 0; i < n; i++) boxes.push({ n: n + i, k: k, x: W - 4 - (k + 1) * colW + 3, y: top + (i + 0.5) * slot - h / 2, w: w, h: h });
      }
    } else {
      var usable = W - 8, topN = 1 << (g - 1), stack = usable / topN < 22;
      var rows = stack ? g + 1 : g, rowH = (bottom - top) / rows;
      for (k = 0; k < g; k++) {
        n = 1 << k;
        var pair = stack && k === g - 1, cols = pair ? n / 2 : n, sw = usable / cols;
        var bw = Math.min(sw - 3, 62), bh = Math.min(rowH * 0.64, 24);
        for (i = 0; i < n; i++) {
          var c = pair ? i >> 1 : i;
          var row = pair ? i % 2 : (stack ? g - k : g - 1 - k);
          boxes.push({ n: n + i, k: k, x: W - 4 - (c + 0.5) * sw - bw / 2, y: top + row * rowH + (rowH - bh) / 2, w: bw, h: bh, pair: pair });
        }
      }
    }
    var by = {};
    boxes.forEach(function (b) { by[b.n] = b; });
    boxes.forEach(function (b) {
      var p = by[b.n >> 1];
      if (!p) return;
      if (sideways) {
        var ax = p.x, ay = p.y + p.h / 2, bx = b.x + b.w, byy = b.y + b.h / 2, mx = (ax + bx) / 2;
        lines.push('M' + ax + ' ' + ay + 'H' + mx + 'V' + byy + 'H' + bx);
      } else {
        // זוג מוערם: קו אחד עולה מהילד אל התיבה התחתונה, ומשם אל העליונה
        if (b.pair && b.n % 2 === 0) { var m = by[b.n + 1]; lines.push('M' + (b.x + b.w / 2) + ' ' + (b.y + b.h) + 'V' + m.y); return; }
        var cx = p.x + p.w / 2, py = p.y, tx = b.x + b.w / 2, ty = b.y + b.h, my = (py + ty) / 2;
        lines.push('M' + cx + ' ' + py + 'V' + my + 'H' + tx + 'V' + ty);
      }
    });
    return { boxes: boxes, lines: lines.join(''), sideways: sideways };
  }

  function nameLines(name, w, h) {
    var words = name.split(/\s+/), lines = [name];
    if (words.length > 1 && name.length * 2.3 > w && h >= 14) {
      var cut = Math.ceil(words.length / 2);
      lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    }
    var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var size = Math.min(lines.length > 1 ? Math.min(4.6, h * 0.25) : Math.min(5.6, h * 0.34), (w - 3) / (longest * 0.52));
    return { lines: lines, size: Math.max(size, 2) };
  }

  function draw() {
    var p = PAPER[st.paper], land = st.orient === 'landscape';
    var W = 210 - 2 * MARGIN, H = 297 - 2 * MARGIN;
    if (land) { var t = W; W = H; H = t; }
    var T = THEMES[st.style], L = layout(W, H);
    var box = $('et-sheet');
    box.textContent = '';
    var svg = add(box, 'svg', { viewBox: '0 0 ' + W + ' ' + H, direction: 'rtl', role: 'group', 'aria-label': 'Modèle d\'arbre généalogique, ' + st.gen + ' générations. Appuyez sur une case pour y écrire un nom.' });
    add(svg, 'rect', { x: 0.6, y: 0.6, width: W - 1.2, height: H - 1.2, rx: 6, fill: T.bg, stroke: T.frame, 'stroke-width': 1.2 });
    add(svg, 'rect', { x: 2.4, y: 2.4, width: W - 4.8, height: H - 4.8, rx: 4.5, fill: 'none', stroke: T.frame, 'stroke-width': 0.35 });
    var title = st.title || (st.names[1] ? 'Arbre généalogique de ' + st.names[1] : 'Mon arbre généalogique');
    add(svg, 'text', { x: W / 2, y: 16, 'text-anchor': 'middle', 'font-size': Math.min(10, (W - 50) / (title.length * 0.52)), 'font-weight': 800, fill: T.title }, title);
    // עלים בפינות ובכותרת, גם לצביעה
    [[14, 12, -35], [24, 17, 20], [W - 14, 12, 35], [W - 24, 17, -20], [10, H - 12, 30], [W - 10, H - 12, -30]].forEach(function (a) {
      add(svg, 'path', { d: 'M0 -6C5 -3 5 3 0 6C-5 3 -5 -3 0 -6ZM0 -5V5', fill: T.leaf, stroke: T.cloudS, 'stroke-width': 0.45, transform: 'translate(' + a[0] + ' ' + a[1] + ') rotate(' + a[2] + ')' });
    });
    var me = L.boxes[0];
    if (!L.sideways) {
      var mx = me.x + me.w / 2, yb = me.y + me.h - 1;
      add(svg, 'path', { d: 'M' + (mx - 8) + ' ' + yb + 'C' + (mx - 7) + ' ' + (yb + 8) + ' ' + (mx - 11) + ' ' + (H - 7) + ' ' + (mx - 24) + ' ' + (H - 4) + 'H' + (mx + 24) + 'C' + (mx + 11) + ' ' + (H - 7) + ' ' + (mx + 7) + ' ' + (yb + 8) + ' ' + (mx + 8) + ' ' + yb + 'Z', fill: T.trunk, stroke: T.line, 'stroke-width': 0.6 });
    }
    // ענני עלווה מאחורי התיבות
    L.boxes.forEach(function (b) {
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 1.2, ry = b.h / 2 + 2.6, d = '', j, N = 14;
      for (j = 0; j <= N; j++) {
        var a = j / N * 2 * Math.PI, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
        d += j ? 'A' + (rx * 0.3) + ' ' + (ry * 0.4) + ' 0 0 1 ' + x + ' ' + y : 'M' + x + ' ' + y;
      }
      add(svg, 'path', { d: d + 'Z', fill: T.cloud, stroke: T.cloudS, 'stroke-width': 0.4 });
    });
    add(svg, 'path', { d: L.lines, fill: 'none', stroke: T.line, 'stroke-width': st.style === 'color' ? 0.7 : 1, 'stroke-linejoin': 'round' });
    L.boxes.forEach(function (b) {
      var name = st.names[b.n] || '';
      var g = add(svg, 'g', { 'class': 'et-box', tabindex: '0', role: 'button', 'data-n': b.n, 'aria-label': short(b.n) + ' ' + (name || 'Dans le vide') + (path(b.n).length < 2 ? '' : ' (' + path(b.n).join(' sur ') + ')') });
      add(g, 'rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: st.style === 'kids' ? 5 : 2, fill: T.box[b.k % T.box.length], stroke: T.boxS, 'stroke-width': b.n === 1 ? 1 : 0.55 });
      var cap = Math.min(3.4, b.h * 0.24, (b.w - 2) / (short(b.n).length * 0.55));
      add(g, 'text', { x: b.x + b.w / 2, y: b.y + cap + 0.7, 'text-anchor': 'middle', 'font-size': cap, fill: T.cap, 'font-weight': 700 }, short(b.n));
      g.appendChild(document.createTextNode(' ')); // רווח בין השורות, לשם הנגיש
      if (name) {
        var n = nameLines(name, b.w, b.h), rest = b.h - cap - 1.4;
        var y0 = b.y + cap + 1.4 + rest / 2 - (n.lines.length - 1) * n.size * 0.55 + n.size * 0.32;
        n.lines.forEach(function (l, i) {
          add(g, 'text', { x: b.x + b.w / 2, y: y0 + i * n.size * 1.1, 'text-anchor': 'middle', 'font-size': n.size, fill: T.ink, 'font-weight': 700 }, l);
          g.appendChild(document.createTextNode(' '));
        });
      } else {
        add(g, 'path', { d: 'M' + (b.x + 2) + ' ' + (b.y + b.h - 2.4) + 'h' + (b.w - 4), stroke: T.boxS, 'stroke-width': 0.25, 'stroke-dasharray': '1 0.8' });
      }
    });
    add(svg, 'text', { x: W - 20, y: H - 4.5, 'text-anchor': 'middle', 'font-size': 3, fill: T.ink, direction: 'ltr' }, 'hakelim.com');
    tree = svg;

    // גודל הדף להדפסה: @page לפי הבחירה, והציור ממלא עמוד אחד בדיוק
    var pw = land ? p[1] : p[0], ph = land ? p[0] : p[1];
    $('et-page').textContent = '@page{size:' + st.paper.toUpperCase() + ' ' + st.orient + ';margin:' + MARGIN + 'mm}' +
      '@media print{#et-sheet svg{width:' + (pw - 2 * MARGIN) + 'mm;height:' + (ph - 2 * MARGIN - 1) + 'mm}}';
  }

  /* ---------- טופס שמות ---------- */
  function fields() {
    var box = $('et-fields'), n;
    box.textContent = '';
    for (n = 1; n < (1 << st.gen); n++) {
      var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      s.textContent = long(n);
      i.type = 'text'; i.maxLength = 40; i.autocomplete = 'off'; i.value = st.names[n] || '';
      i.setAttribute('data-n', n);
      l.appendChild(s); l.appendChild(i); box.appendChild(l);
    }
  }
  function setName(n, v) {
    v = String(v).slice(0, 40).trim();
    if (v) st.names[n] = v; else delete st.names[n];
  }
  function edit(n) {
    editing = n;
    $('et-edit-l').textContent = long(n);
    $('et-edit-i').value = st.names[n] || '';
    $('et-edit').showModal();
    $('et-edit-i').focus();
  }

  function controls() {
    $('et-gen').value = st.gen; $('et-style').value = st.style; $('et-paper').value = st.paper; $('et-orient').value = st.orient; $('et-title').value = st.title;
  }
  function all() { controls(); fields(); draw(); }

  /* ---------- ייבוא מאילן היוחסין ---------- */
  function readTree() {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(null);
      var r = indexedDB.open('yochasin', 1);
      // אין אילן שמור: לבטל, כדי לא ליצור מסד ריק שיפריע לאילן עצמו
      r.onupgradeneeded = function () { r.transaction.abort(); };
      r.onerror = function (e) { e.preventDefault(); ok(null); };
      r.onsuccess = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains('s')) { d.close(); return ok(null); }
        var q = d.transaction('s').objectStore('s').get('db');
        q.onsuccess = function () { d.close(); ok(q.result || null); };
        q.onerror = function () { d.close(); ok(null); };
      };
    });
  }
  var imported = null;
  function full(p) { return ((p.first || '') + ' ' + (p.last || '')).trim(); }
  function fill(root) {
    var fams = Object.keys(imported.families || {}).map(function (k) { return imported.families[k]; });
    var names = {}, count = 0;
    (function walk(id, n) {
      var p = imported.people[id];
      if (!p || n > 31) return;
      if (full(p)) { names[n] = full(p).slice(0, 40); count++; }
      var f = fams.filter(function (x) { return (x.children || []).indexOf(id) >= 0; })[0];
      if (!f) return;
      if (f.husb) walk(f.husb, 2 * n);
      if (f.wife) walk(f.wife, 2 * n + 1);
    })(root, 1);
    st.names = names; st.title = '';
    save(); all();
    var hidden = Object.keys(names).filter(function (n) { return +n >= (1 << st.gen); }).length;
    status('Importé : ' + count + ' noms de votre arbre généalogique.' + (hidden ? ' Un autre ' + hidden + ' des générations précédentes apparaîtra lorsque vous choisirez davantage de générations.' : ''));
  }
  function doImport() {
    readTree().then(function (db) {
      if (!db || !db.people || !Object.keys(db.people).length) {
        status('Aucun arbre généalogique enregistré n\'a été trouvé dans ce navigateur. Créez-en un sur la page de l\'arbre généalogique (lien sous le modèle), puis revenez ici.');
        return;
      }
      if (Object.keys(st.names).length && !window.confirm('Les noms de votre arbre généalogique remplaceront les noms actuellement inscrits dans le modèle. Continuer ?')) return;
      imported = db;
      var sel = $('et-root'), ids = Object.keys(db.people);
      sel.textContent = '';
      ids.forEach(function (id) {
        var o = document.createElement('option');
        o.value = id; o.textContent = full(db.people[id]) || 'Sans nom';
        sel.appendChild(o);
      });
      $('et-root-row').hidden = ids.length < 2;
      fill(ids[0]);
    });
  }

  /* ---------- חיבורים ---------- */
  $('et-gen').addEventListener('change', function () {
    st.gen = +this.value; st.paper = DEF[st.gen][0]; st.orient = DEF[st.gen][1];
    save(); all();
  });
  ['style', 'paper', 'orient'].forEach(function (k) {
    $('et-' + k).addEventListener('change', function () { st[k] = this.value; save(); draw(); });
  });
  $('et-title').addEventListener('input', function () { st.title = this.value.slice(0, 40); save(); draw(); });
  $('et-fields').addEventListener('input', function (e) {
    setName(+e.target.getAttribute('data-n'), e.target.value); save(); draw();
  });
  $('et-sheet').addEventListener('click', function (e) {
    var g = e.target.closest('.et-box');
    if (g) edit(+g.getAttribute('data-n'));
  });
  $('et-sheet').addEventListener('keydown', function (e) {
    var g = e.target.closest('.et-box');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); edit(+g.getAttribute('data-n')); }
  });
  $('et-edit-f').addEventListener('submit', function (e) {
    e.preventDefault();
    setName(editing, $('et-edit-i').value);
    $('et-edit').close(); save(); fields(); draw();
    var g = tree.querySelector('[data-n="' + editing + '"]');
    if (g) g.focus();
  });
  $('et-edit-x').addEventListener('click', function () { $('et-edit').close(); });
  $('et-print').addEventListener('click', function () { window.print(); });
  $('et-import').addEventListener('click', doImport);
  $('et-root').addEventListener('change', function () { fill(this.value); });
  $('et-clear').addEventListener('click', function () {
    if (!window.confirm('Supprimer tous les noms du modèle ?')) return;
    st.names = {}; st.title = ''; save(); all(); status('Le modèle est vide.');
  });

  load(); all();
})();
