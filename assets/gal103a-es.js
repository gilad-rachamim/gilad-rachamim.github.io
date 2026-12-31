(function () {
  'use strict';
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-g103-say]');
    if (!b || !window.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(b.getAttribute('data-g103-say'));
    u.lang = 'en-US';
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  });

  var root = document.querySelector('[data-g103gan]');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var W = 700, H = 960;
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var shuffle = function (a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var text = function (x, y, s, size, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle" font-family="Arial,sans-serif" ' + (extra || '') + '>' + esc(s) + '</text>';
  };
  var dotted = function (x, y, s, size) {
    return text(x, y, s, size, 'fill="none" stroke="#555" stroke-width="2" stroke-dasharray="3 5"');
  };
  var line = 'fill="none" stroke="#000" stroke-width="3"';
  /* ציורים מקוריים קטנים, בתיבה של 40 על 40 סביב (0,0) */
  var ICONS = {
    circle: '<circle r="18"/>',
    square: '<rect x="-17" y="-17" width="34" height="34"/>',
    triangle: '<path d="M0 -19 L19 16 H-19 Z"/>',
    rect: '<rect x="-21" y="-12" width="42" height="24"/>',
    star: '<path d="M0 -20 L5 -6 L19 -6 L8 3 L12 17 L0 9 L-12 17 L-8 3 L-19 -6 L-5 -6 Z"/>',
    heart: '<path d="M0 17 C-30 -3 -12 -26 0 -9 C12 -26 30 -3 0 17 Z"/>',
    house: '<path d="M-18 18 V-3 L0 -19 L18 -3 V18 Z M-5 18 V6 H5 V18"/>',
    flower: '<circle r="6"/><circle cy="-13" r="7"/><circle cy="13" r="7"/><circle cx="-13" r="7"/><circle cx="13" r="7"/>',
    fish: '<path d="M-19 0 C-7 -15 9 -15 14 0 C9 15 -7 15 -19 0 M14 0 L22 -9 V9 Z"/><circle cx="-9" cy="-3" r="2"/>',
    apple: '<path d="M0 -9 C-24 -20 -24 20 -6 18 L0 15 L6 18 C24 20 24 -20 0 -9 Z M0 -9 L4 -20"/>'
  };
  var KEYS = Object.keys(ICONS);
  var SHAPES = { circle: 'los círculos', square: 'los cuadrados', triangle: 'los triángulos', rect: 'los rectángulos' };
  var icon = function (k, x, y, s, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" fill="' + (fill || 'none') + '" stroke="#000" stroke-width="2.5">' + ICONS[k] + '</g>';
  };

  var PAGE = {
    lines: function (lv) {
      var out = '', kinds = lv === 1 ? ['flat', 'slope', 'zig', 'wave', 'flat', 'zig'] : ['zig', 'wave', 'loop', 'saw', 'loop', 'wave'];
      shuffle(kinds).forEach(function (k, i) {
        var y = 175 + i * 130, d = 'M80 ' + y, x;
        if (k === 'flat') d += ' H620';
        else if (k === 'slope') d = 'M80 ' + (y - 30) + ' L620 ' + (y + 30);
        else if (k === 'zig') for (x = 1; x <= 9; x++) d += ' L' + (80 + x * 60) + ' ' + (x % 2 ? y - 35 : y);
        else if (k === 'saw') for (x = 0; x < 6; x++) d += ' v-35 h45 v35 h45';
        else if (k === 'wave') for (x = 0; x < 6; x++) d += ' q22 -48 45 0 t45 0';
        else for (x = 0; x < 6; x++) d += ' c70 0 70 -65 35 -65 s-35 65 55 65';
        out += '<path d="' + d + '" fill="none" stroke="#666" stroke-width="3" stroke-dasharray="6 8"/>' +
          '<circle cx="80" cy="' + (k === 'slope' ? y - 30 : y) + '" r="8"/>';
      });
      return ['Trace la línea con un lápiz, empezando desde el punto negro', out];
    },
    count: function (lv) {
      var out = '', max = lv === 1 ? 5 : 10;
      for (var i = 0; i < 5; i++) {
        var y = 180 + i * 160, n = 1 + rnd(max), k = KEYS[rnd(KEYS.length)], j;
        out += '<rect x="30" y="' + (y - 70) + '" width="640" height="140" rx="14" ' + line + '/>';
        for (j = 0; j < n; j++) out += icon(k, 630 - (j % 5) * 58, n > 5 ? y - 30 + Math.floor(j / 5) * 55 : y, 1);
        var opts = [n];
        while (opts.length < 3) { var c = 1 + rnd(max); if (opts.indexOf(c) < 0) opts.push(c); }
        shuffle(opts).forEach(function (v, m) { out += text(80 + m * 80, y + 14, v, 44); });
      }
      return ['Cuente los dibujos y encierre en un círculo el número correcto', out];
    },
    digits: function (lv) {
      var out = '', start = lv === 1 ? 1 : 5;
      for (var i = 0; i < 5; i++) {
        var y = 195 + i * 160, d = start + i, k = KEYS[rnd(KEYS.length)];
        out += '<path d="M30 ' + (y + 30) + ' H670" stroke="#999" stroke-width="2"/>';
        out += text(630, y + 25, d, 100);
        for (var j = 0; j < 4; j++) out += dotted(500 - j * 90, y + 25, d, 100);
        for (var m = 0; m < d; m++) out += icon(k, 660 - m * 30, y + 55, 0.55);
      }
      return ['Trace los dígitos punteados', out];
    },
    letters: function (lv, name) {
      var all = 'ABCDEFGHIJKLMNOPQRSTUV'.split(''), from = rnd(all.length - 5);
      var rows = lv === 1 ? all.slice(from, from + 5) : shuffle(all.slice()).slice(0, 5);
      var out = '';
      if (name) rows = rows.slice(0, 4);
      rows.forEach(function (ch, i) {
        var y = 200 + i * 145;
        out += '<path d="M30 ' + (y + 30) + ' H670" stroke="#999" stroke-width="2"/>' + text(630, y + 20, ch, 95);
        for (var j = 0; j < 4; j++) out += dotted(500 - j * 95, y + 20, ch, 95);
      });
      if (name) {
        out += '<path d="M30 850 H670" stroke="#999" stroke-width="2"/>' + text(350, 750, 'Mi nombre', 30) +
          dotted(350, 835, name, Math.min(90, Math.floor(900 / Math.max(name.length, 1))));
      }
      return ['Trace las letras punteadas', out];
    },
    shapes: function (lv) {
      var names = Object.keys(SHAPES), want = names[rnd(lv === 1 ? 3 : 4)], out = '';
      var pool = lv === 1 ? names.slice(0, 3) : names.concat(['star', 'heart']);
      var cells = [];
      for (var i = 0; i < 20; i++) cells.push(i < 6 ? want : pool[rnd(pool.length)]);
      shuffle(cells).forEach(function (k, n) {
        out += icon(k, 105 + (n % 4) * 165, 200 + Math.floor(n / 4) * 160, 1.4 + Math.random() * 1.2);
      });
      return ['Pinte solo ' + SHAPES[want], out];
    },
    pairs: function (lv) {
      var n = lv === 1 ? 4 : 6, set = shuffle(KEYS.slice()).slice(0, n), right = shuffle(set.slice()), out = '';
      set.forEach(function (k, i) {
        var y = 200 + i * (700 / n);
        out += icon(k, 580, y, 1.8) + '<circle cx="500" cy="' + y + '" r="6"/>' + icon(right[i], 120, y, 1.8) + '<circle cx="200" cy="' + y + '" r="6"/>';
      });
      return ['Una una con una línea los dibujos iguales', out];
    },
    pattern: function (lv) {
      var out = '', forms = lv === 1 ? [[0, 1]] : [[0, 1, 2], [0, 0, 1], [0, 1, 1]];
      for (var i = 0; i < 5; i++) {
        var y = 190 + i * 155, set = shuffle(KEYS.slice()).slice(0, 3), f = forms[rnd(forms.length)], j;
        for (j = 0; j < 6; j++) out += icon(set[f[j % f.length]], 640 - j * 75, y, 1.3);
        for (j = 6; j < 8; j++) out += '<rect x="' + (640 - j * 75 - 32) + '" y="' + (y - 32) + '" width="64" height="64" rx="8" fill="none" stroke="#666" stroke-width="2" stroke-dasharray="5 5"/>';
      }
      return ['Continúe el patrón en las dos casillas vacías', out];
    },
    more: function (lv) {
      var out = '', max = lv === 1 ? 6 : 10, less = Math.random() < 0.5 && lv === 2;
      for (var i = 0; i < 4; i++) {
        var y = 215 + i * 190, a = 1 + rnd(max), b, k = KEYS[rnd(KEYS.length)];
        do { b = 1 + rnd(max); } while (b === a);
        [a, b].forEach(function (n, side) {
          var x0 = side ? 30 : 370;
          out += '<rect x="' + x0 + '" y="' + (y - 75) + '" width="300" height="160" rx="14" ' + line + '/>';
          for (var j = 0; j < n; j++) out += icon(k, x0 + 265 - (j % 5) * 56, y - 25 + Math.floor(j / 5) * 65, 1);
        });
      }
      return ['Encierre en un círculo el grupo que tiene ' + (less ? 'Menos' : 'Más'), out];
    }
  };

  var draw = function () {
    var type = q('[data-type]').value, lv = +q('[data-level]').value, name = q('[data-name]').value.trim();
    var made = PAGE[type](lv, name);
    q('[data-sheet]').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" direction="rtl" role="img" aria-label="Hoja de trabajo: ' + esc(made[0]) + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/><g fill="#000">' +
      text(350, 45, name ? 'Nombre: ' + name : 'Nombre: ________________', 24) + text(350, 95, made[0], 28, 'font-weight="bold"') +
      made[1] + text(350, H - 8, 'hakelim.com', 16) + '</g></svg>';
  };
  root.addEventListener('change', draw);
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-new')) draw();
    else if (b.hasAttribute('data-print')) window.print();
  });
  draw();
})();
