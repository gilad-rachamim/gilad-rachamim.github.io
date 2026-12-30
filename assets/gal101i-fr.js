(function () {
  'use strict';
  var root = document.querySelector('[data-gal101i]');
  if (!root) return;
  var kind = root.getAttribute('data-gal101i');
  var el = function (name) { return root.querySelector('[data-gal101i-' + name + ']'); };
  var all = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  var on = function (name, ev, f) { var e = el(name); if (e) e.addEventListener(ev, f); };
  var say = function (t, name) { var e = el(name || 'msg'); if (e) e.textContent = t; };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  var copy = function (text) {
    var done = function () { say('Copié : ' + (text.length > 30 ? 'Toute la palette' : text)); };
    var fail = function () { say('Impossible de copier. Sélectionnez et copiez manuellement : ' + text); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  };

  if (kind === 'pal') {
    var colors = [];
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
    var toHsl = function (h) {
      var c = rgb(h).map(function (v) { return v / 255; }), mx = Math.max.apply(null, c), mn = Math.min.apply(null, c), d = mx - mn, l = (mx + mn) / 2, hue = 0;
      if (d) {
        if (mx === c[0]) hue = ((c[1] - c[2]) / d + 6) % 6;
        else if (mx === c[1]) hue = (c[2] - c[0]) / d + 2;
        else hue = (c[0] - c[1]) / d + 4;
      }
      return [hue * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
    };
    var toHex = function (h, s, l) {
      h = (h % 360 + 360) % 360;
      var f = function (n) {
        var k = (n + h / 30) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return ('0' + Math.round(v * 255).toString(16)).slice(-2);
      };
      return '#' + f(0) + f(8) + f(4);
    };
    var lum = function (h) {
      var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    var ratio = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    var build = function () {
      var base = el('pick').value, c = toHsl(base), h = c[0], s = c[1], l = c[2], mode = el('mode').value;
      var sets = { near: [-60, -30, 30, 60], comp: [180], split: [150, 210], tri: [120, 240], quad: [90, 180, 270] };
      if (mode === 'mono') colors = [0.2, 0.35, 0.65, 0.85].map(function (x) { return toHex(h, s, x); });
      else colors = sets[mode].map(function (d) { return toHex(h + d, s, l); });
      colors.unshift(base);
      var soft = Math.min(s, 0.3), extra = [toHex(h, soft, 0.95), toHex(h, soft, 0.15), toHex(h, s, 0.78)];
      while (colors.length < 5) colors.push(extra.shift());
      var box = el('sw');
      box.textContent = '';
      colors.forEach(function (hex) {
        var q = toHsl(hex), btn = make('button', 'g101i-c');
        btn.type = 'button';
        btn.style.background = hex;
        btn.style.color = ratio(hex, '#000000') > ratio(hex, '#ffffff') ? '#000' : '#fff';
        btn.appendChild(make('span', '', hex.toUpperCase()));
        btn.appendChild(make('small', '', 'hsl ' + Math.round(q[0]) + ' ' + Math.round(q[1] * 100) + '% ' + Math.round(q[2] * 100) + '%'));
        btn.setAttribute('aria-label', 'Copier ' + hex);
        btn.addEventListener('click', function () { copy(hex.toUpperCase()); });
        box.appendChild(btn);
      });
    };
    var contrast = function () {
      var f = el('fg').value, b = el('bg').value, r = ratio(f, b), d = el('demo');
      d.style.color = f; d.style.background = b;
      var v = r >= 4.5 ? 'Convient à tout texte' : r >= 3 ? 'Convient uniquement aux grands textes' : 'Insuffisant, difficile à lire';
      say('Rapport de contraste ' + (Math.floor(r * 100) / 100).toFixed(2) + ':1. ' + v + '.', 'ratio');
    };
    on('pick', 'input', function () { el('hex').value = el('pick').value; build(); });
    on('hex', 'input', function () {
      var v = el('hex').value.trim().toLowerCase();
      if (v.charAt(0) !== '#') v = '#' + v;
      if (/^#[0-9a-f]{6}$/.test(v)) { el('pick').value = v; build(); say(''); } else say('Un code HEX commence par # suivi de six caractères, 0-9 ou A-F.');
    });
    on('mode', 'change', build);
    on('rand', 'click', function () { var v = toHex(rnd(360), 0.45 + Math.random() * 0.4, 0.38 + Math.random() * 0.25); el('pick').value = v; el('hex').value = v; build(); });
    on('css', 'click', function () { copy(':root {\n' + colors.map(function (c, i) { return '  --color-' + (i + 1) + ': ' + c + ';'; }).join('\n') + '\n}'); });
    on('fg', 'input', contrast);
    on('bg', 'input', contrast);
    build(); contrast();
  }

  if (kind === 'luach') {
    var groups = all('[data-gal101i-group]').map(function (d) {
      return { el: d, key: d.getAttribute('data-gal101i-group'), open: d.open, rows: Array.prototype.slice.call(d.querySelectorAll('tbody tr')) };
    });
    var filter = function () {
      var q = el('q').value.trim(), cat = el('cat').value, n = 0;
      groups.forEach(function (g) {
        var hit = 0;
        g.rows.forEach(function (r) {
          var ok = !q || r.textContent.indexOf(q) >= 0;
          r.hidden = !ok;
          if (ok) hit++;
        });
        var show = (!cat || cat === g.key) && hit > 0;
        g.el.hidden = !show;
        g.el.open = q || cat ? show : g.open;
        if (show) n += hit;
      });
      say(q || cat ? (n ? '' + n + ' panneaux de signalisation' : 'Aucun panneau correspondant trouvé') : '', 'count');
    };
    var right = 0, asked = 0;
    var quiz = function () {
      var cat = el('cat').value;
      var pool = groups.filter(function (g) { return !cat || g.key === cat; });
      var g = pool[rnd(pool.length)];
      var rows = shuffle(g.rows.slice()).slice(0, 4).map(function (r) { return [r.cells[0].textContent, r.cells[1].textContent]; });
      var ans = rows[rnd(rows.length)], byNum = Math.random() < 0.5, done = false;
      say(byNum ? 'Que signifie ce panneau de signalisation : ' + ans[0] + '?' : 'Quel numéro correspond à : ' + ans[1] + '?', 'quest');
      say('');
      var box = el('opts');
      box.textContent = '';
      rows.forEach(function (r) {
        var b = make('button', 'g73-b', byNum ? r[1] : r[0]);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (done) return;
          done = true; asked++;
          if (r === ans) right++;
          b.classList.add(r === ans ? 'g101i-ok' : 'g101i-no');
          say((r === ans ? 'Bravo ! ' : 'Non. La réponse : ' + ans[0] + ', ' + ans[1] + '. ') + 'Score : ' + right + ' sur ' + asked + '.');
        });
        box.appendChild(b);
      });
    };
    on('q', 'input', filter);
    on('cat', 'change', filter);
    on('next', 'click', quiz);
  }

  if (kind === 'hevd') {
    var NS = 'http://www.w3.org/2000/svg';
    var COL = ['#d1342f', '#1f6fd1', '#2e8b3a', '#e08a00', '#8a3ffc', '#d63384'];
    // כל ציור: [צורות קבועות], [פרט שאפשר להסיר]. C = הצבע המשתנה
    var ART = [
      [[['rect', { x: 22, y: 42, width: 56, height: 40, fill: 'C' }], ['polygon', { points: '16,44 50,16 84,44', fill: '#6b3e26' }], ['rect', { x: 43, y: 60, width: 14, height: 22, fill: '#3b2417' }]], [['rect', { x: 28, y: 50, width: 12, height: 12, fill: '#fff' }]]],
      [[['rect', { x: 44, y: 55, width: 12, height: 30, fill: '#6b3e26' }], ['circle', { cx: 50, cy: 40, r: 28, fill: '#2e8b3a' }]], [['circle', { cx: 40, cy: 34, r: 7, fill: 'C' }], ['circle', { cx: 62, cy: 46, r: 7, fill: 'C' }]]],
      [[['circle', { cx: 50, cy: 50, r: 20, fill: '#f5b800' }]], [['path', { d: 'M50 12v12M50 76v12M12 50h12M76 50h12M23 23l9 9M68 68l9 9M77 23l-9 9M32 68l-9 9', stroke: '#e08a00', 'stroke-width': 6, fill: 'none' }]]],
      [[['rect', { x: 12, y: 46, width: 76, height: 24, rx: 8, fill: 'C' }], ['rect', { x: 28, y: 30, width: 40, height: 20, rx: 6, fill: 'C' }], ['circle', { cx: 30, cy: 72, r: 10, fill: '#222' }], ['circle', { cx: 70, cy: 72, r: 10, fill: '#222' }]], [['rect', { x: 34, y: 34, width: 28, height: 12, fill: '#fff' }]]],
      [[['ellipse', { cx: 46, cy: 50, rx: 30, ry: 20, fill: 'C' }], ['polygon', { points: '72,50 92,32 92,68', fill: 'C' }]], [['circle', { cx: 30, cy: 44, r: 6, fill: '#fff' }], ['circle', { cx: 29, cy: 44, r: 3, fill: '#111' }]]],
      [[['ellipse', { cx: 50, cy: 36, rx: 22, ry: 27, fill: 'C' }], ['polygon', { points: '50,62 45,70 55,70', fill: 'C' }]], [['path', { d: 'M50 70q-12 10 0 20', stroke: '#222', 'stroke-width': 3, fill: 'none' }]]],
      [[['rect', { x: 48, y: 50, width: 4, height: 38, fill: '#2e8b3a' }], ['circle', { cx: 50, cy: 24, r: 13, fill: 'C' }], ['circle', { cx: 32, cy: 40, r: 13, fill: 'C' }], ['circle', { cx: 68, cy: 40, r: 13, fill: 'C' }], ['circle', { cx: 50, cy: 55, r: 13, fill: 'C' }]], [['circle', { cx: 50, cy: 40, r: 10, fill: '#ffd400' }]]],
      [[['polygon', { points: '14,62 86,62 72,84 28,84', fill: '#6b3e26' }], ['rect', { x: 48, y: 14, width: 4, height: 48, fill: '#333' }], ['polygon', { points: '52,24 80,56 52,56', fill: 'C' }]], [['polygon', { points: '48,14 30,22 48,30', fill: '#c4005a' }]]],
      [[['rect', { x: 30, y: 22, width: 40, height: 48, rx: 6, fill: 'C' }], ['rect', { x: 36, y: 70, width: 6, height: 16, fill: '#333' }], ['rect', { x: 58, y: 70, width: 6, height: 16, fill: '#333' }]], [['circle', { cx: 50, cy: 38, r: 9, fill: '#fff' }]]]
    ];
    var total = 3, found = 0, diffs = [], items = [], cols = 3, t0 = 0, timer = null, size = 100;
    var svg = function (tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return e;
    };
    var draw = function (host, changed, label) {
      var s = svg('svg', { viewBox: '0 0 300 300', role: 'group', 'aria-label': label });
      s.appendChild(svg('rect', { x: 0, y: 250, width: 300, height: 50, fill: '#bfe3a8' }));
      items.forEach(function (it, i) {
        var d = changed ? diffs.filter(function (x) { return x.i === i; })[0] : null;
        var g = svg('g', { transform: 'translate(' + (i % cols) * size + ',' + Math.floor(i / cols) * size + ')', role: 'button', tabindex: '0', 'aria-label': 'Ligne ' + (Math.floor(i / cols) + 1) + ' point ' + (i % cols + 1), 'data-i': i });
        g.appendChild(svg('rect', { x: 2, y: 2, width: 96, height: 96, fill: 'transparent', 'class': 'g101i-hit' }));
        if (!d || d.type !== 'gone') {
          var inner = svg('g', d && d.type === 'small' ? { transform: 'translate(22,22) scale(.56)' } : {});
          var color = d && d.type === 'color' ? it.alt : it.color;
          var parts = ART[it.a][0].concat(d && d.type === 'detail' ? [] : ART[it.a][1]);
          parts.forEach(function (p) {
            var a = {};
            Object.keys(p[1]).forEach(function (k) { a[k] = p[1][k] === 'C' ? color : p[1][k]; });
            inner.appendChild(svg(p[0], a));
          });
          g.appendChild(inner);
        }
        var pick = function () { choose(i); };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        s.appendChild(g);
      });
      host.textContent = '';
      host.appendChild(s);
    };
    var circle = function (i, cls) {
      return all('.g101i-pics g[data-i="' + i + '"]').map(function (g) {
        var c = svg('circle', { cx: 50, cy: 50, r: 46, 'class': cls });
        g.appendChild(c);
        return c;
      });
    };
    var stamp = function () { var s = Math.floor((Date.now() - t0) / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var status = function () { say('' + found + ' sur ' + total, 'left'); };
    var choose = function (i) {
      var d = diffs.filter(function (x) { return x.i === i; })[0];
      if (!d) return say('Les deux images sont identiques ici. Essayez un autre endroit.');
      if (d.found) return say('Vous avez déjà trouvé cette différence.');
      d.found = true; found++; circle(i, 'g101i-mark'); status();
      if (found === total) { clearInterval(timer); timer = null; say('Bravo ! Vous avez trouvé toutes les différences dans ' + stamp() + '.'); }
      else say('Vous avez trouvé une différence ! Restantes : ' + (total - found) + '.');
    };
    var fresh = function () {
      total = +el('level').value;
      var arts = shuffle(ART.map(function (_, i) { return i; }));
      items = arts.map(function (a) { var c = shuffle(COL.slice()); return { a: a, color: c[0], alt: c[1] }; });
      // שינוי צבע רק בציור שיש בו צבע משתנה
      diffs = shuffle(items.map(function (_, i) { return i; })).slice(0, total).map(function (i, n) {
        var types = ['detail', 'gone', 'small', 'color'];
        var type = types[(n + rnd(2)) % 4];
        if (type === 'color' && items[i].a === 2) type = 'detail';
        return { i: i, type: type, found: false };
      });
      found = 0;
      draw(el('a'), false, 'L\'image d\'origine');
      draw(el('b'), true, 'L\'image avec les différences');
      status(); say(''); say('0:00', 'time');
      clearInterval(timer); timer = null;
      t0 = Date.now();
      timer = setInterval(function () { say(stamp(), 'time'); }, 1000);
    };
    on('new', 'click', fresh);
    on('level', 'change', fresh);
    on('hint', 'click', function () {
      var left = diffs.filter(function (d) { return !d.found; });
      if (!left.length) return say('Vous les avez déjà toutes trouvées.');
      var marks = circle(left[rnd(left.length)].i, 'g101i-hint');
      setTimeout(function () { marks.forEach(function (m) { m.remove(); }); }, 2500);
    });
    fresh();
  }

  if (kind === 'chiluk') {
    var active = 0;
    var mult = function () { return +el('range').value; };
    var list = function () {
      var box = el('list');
      box.textContent = '';
      if (!active) return;
      for (var q = 1; q <= 10; q++) box.appendChild(make('li', '', (active * q * mult()) + ' : ' + active + ' = ' + q * mult()));
    };
    var table = function () {
      var rows = el('table').querySelectorAll('tr');
      for (var d = 0; d <= 10; d++) {
        for (var q = 1; q <= 10; q++) rows[d].children[q].textContent = d ? d * q * mult() : q * mult();
      }
    };
    var sheet = function () {
      var by = +el('by').value, n = +el('n').value, m = mult(), box = el('sheet'), pool = [];
      for (var d = by || 2; d <= (by || 10); d++) for (var q = 1; q <= 10; q++) pool.push([d, q * m]);
      var picked = [];
      while (picked.length < n) picked = picked.concat(shuffle(pool.slice()).slice(0, n - picked.length));
      box.textContent = '';
      var block = function (title, answers, cls) {
        var wrap = make('div', cls);
        wrap.appendChild(make('p', 'g73-l', title));
        var ol = make('ol');
        picked.forEach(function (x) {
          var li = make('li');
          li.appendChild(make('span', '', (x[0] * x[1]) + ' : ' + x[0] + ' = ' + (answers ? x[1] : '_____')));
          ol.appendChild(li);
        });
        wrap.appendChild(ol);
        box.appendChild(wrap);
      };
      block('Fiche d\'exercices sur la division. Nom : ____________  Date : ________', false, '');
      if (el('ans').checked) block('Réponses', true, 'g101i-key');
    };
    all('[data-gal101i-d]').forEach(function (b) {
      b.addEventListener('click', function () {
        active = +b.getAttribute('data-gal101i-d');
        all('[data-gal101i-d]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        list();
      });
    });
    on('range', 'change', function () { table(); list(); sheet(); });
    on('by', 'change', sheet);
    on('n', 'change', sheet);
    on('ans', 'change', sheet);
    on('gen', 'click', sheet);
    var clean = function () {
      document.body.classList.remove('g101i-printing');
      var old = document.querySelector('.g101i-print');
      if (old) old.remove();
    };
    on('print', 'click', function () {
      clean();
      var copySheet = el('sheet').cloneNode(true);
      copySheet.className = 'g101i-sheet g101i-print';
      document.body.appendChild(copySheet);
      document.body.classList.add('g101i-printing');
      window.print();
    });
    window.addEventListener('afterprint', clean);
    sheet();
  }

  if (kind === 'kombi') {
    var big = typeof BigInt === 'function';
    var fact = function (n) { var r = BigInt(1); for (var i = 2; i <= n; i++) r *= BigInt(i); return r; };
    var show = function (v) {
      var s = v.toString();
      if (s.length > 60) return 'Nombre à ' + s.length + ' chiffres : ' + s.slice(0, 8) + '...' + s.slice(-4);
      return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };
    var calc = function () {
      var n = Number(el('nn').value), k = Number(el('kk').value), o = el('order').value === '1', rep = el('rep').value === '1';
      var steps = el('steps');
      steps.textContent = '';
      var bad = el('nn').value === '' || el('kk').value === '' || !(n >= 0 && k >= 0 && n <= 1000 && k <= 1000) || n % 1 || k % 1;
      if (bad) return say('Saisissez deux nombres entiers de 0 à 1000.', 'res');
      var v, f;
      if (rep && n === 0) { v = BigInt(k === 0 ? 1 : 0); f = 'Aucun élément à choisir'; }
      else if (!rep && k > n) { v = BigInt(0); f = 'Vous ne pouvez pas choisir ' + k + ' sur ' + n + ' sans répétition'; }
      else if (o && rep) { v = BigInt(n) ** BigInt(k); f = n + '^' + k; }
      else if (o) { v = fact(n) / fact(n - k); f = n + '! / ' + (n - k) + '!'; }
      else if (rep) { v = fact(n + k - 1) / (fact(k) * fact(n - 1)); f = (n + k - 1) + '! / (' + k + '! × ' + (n - 1) + '!)'; }
      else { v = fact(n) / (fact(k) * fact(n - k)); f = n + '! / (' + k + '! × ' + (n - k) + '!)'; }
      say(show(v) + ' possibilités', 'res');
      steps.appendChild(make('li', '', f + (f.indexOf('!') >= 0 || f.indexOf('^') >= 0 ? ' = ' + show(v) : '')));
    };
    var word = function () {
      var w = el('word').value.replace(/\s/g, ''), c = {}, letters = Array.from(w);
      letters.forEach(function (ch) { c[ch] = (c[ch] || 0) + 1; });
      if (!letters.length) { say('', 'wsteps'); return say('Saisissez un mot.', 'wres'); }
      var den = BigInt(1), parts = [];
      Object.keys(c).forEach(function (ch) { if (c[ch] > 1) { den *= fact(c[ch]); parts.push(c[ch] + '!'); } });
      say(show(fact(letters.length) / den) + ' ordres différents', 'wres');
      say(letters.length + '!' + (parts.length ? ' / (' + parts.join(' × ') + ')' : ''), 'wsteps');
    };
    if (!big) return say('Votre navigateur est trop ancien pour ce calcul. Veuillez le mettre à jour.', 'res');
    ['nn', 'kk', 'order', 'rep'].forEach(function (x) { on(x, 'input', calc); on(x, 'change', calc); });
    on('word', 'input', word);
    calc(); word();
  }
})();
