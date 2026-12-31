/* גל 88 (ב): המרת תבניות, תרגול למחוננים, שיפוע, שכר מינימום. הכול בדפדפן. */
(function () {
  'use strict';
  var root = document.querySelector('[data-gal88]');
  if (!root) return;
  function $(s, from) { return (from || root).querySelector(s); }
  function all(s, from) { return Array.prototype.slice.call((from || root).querySelectorAll(s)); }
  function on(sel, fn) { var b = $(sel); if (b) b.addEventListener('click', fn); }
  function say(t) { var s = $('[data-gal88-status]'); if (s) s.textContent = t; }
  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { say('Copiado.'); }, function () { say('Se bloqueó la copia. Seleccione y copie manualmente.'); });
    else say('Su navegador no admite copiar automáticamente.');
  }
  function num(v) {
    v = String(v).trim().replace(',', '.');
    var f = v.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (f) return +f[2] ? +f[1] / +f[2] : NaN;
    return /^-?(\d+(\.\d*)?|\.\d+)$/.test(v) ? +v : NaN;
  }
  function fmt(n, d) { var p = Math.pow(10, d === undefined ? 2 : d); return String(Math.round(n * p) / p + 0); }

  /* ---------- המרת תבניות ---------- */
  function volume(box) {
    var shape = $('[data-gal88-shape]', box).value, v = {};
    all('[data-gal88-dims]', box).forEach(function (d) { d.hidden = d.getAttribute('data-gal88-dims') !== shape; });
    all('[data-gal88-dims="' + shape + '"] [data-gal88-dim]', box).forEach(function (i) { v[i.getAttribute('data-gal88-dim')] = num(i.value); });
    for (var k in v) if (!(v[k] > 0) && !(k === 'i' && v[k] === 0)) return NaN;
    if (shape === 'round') return Math.PI * v.d * v.d / 4 * v.h / 1000;
    if (shape === 'rect') return v.a * v.b * v.h / 1000;
    if (shape === 'loaf') return v.h / 6 * (v.a * v.b + v.c * v.e + (v.a + v.c) * (v.b + v.e)) / 1000;
    if (shape === 'ring') return v.i < v.d ? Math.PI * (v.d * v.d - v.i * v.i) / 4 * v.h / 1000 : NaN;
    return v.l;
  }
  function scaleLine(line, k) {
    var fr = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };
    line = line.replace(/(\d)?([½¼¾⅓⅔])/g, function (m, d, f) { return (d ? d + ' ' : '') + fr[f]; });
    var done = false, note = '';
    return line.replace(/(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|\d+(?:\.\d+)?/, function (m, w, a, b, c, d) {
      done = true;
      var x = (w ? +w + a / b : c ? c / d : +m) * k;
      if (/ביצ|חלמון|חלבון/.test(line)) { if (Math.abs(x - Math.round(x)) > 0.05) note = ' (exactamente ' + fmt(x, 1) + ')'; return fmt(Math.max(1, Math.round(x)), 0); }
      return fmt(x, x >= 20 ? 0 : 1);
    }) + note;
  }
  function pan() {
    var boxes = all('[data-gal88-pan]'), out = $('[data-gal88-out]'), list = $('[data-gal88-list]');
    function run() {
      var a = volume(boxes[0]), b = volume(boxes[1]);
      if (!(a > 0 && b > 0)) { out.textContent = 'Complete todas las medidas con números mayores que cero (en un molde de anillo, el tubo central es menor que el diámetro).'; list.textContent = ''; return; }
      var k = b / a;
      out.innerHTML = '<p><b>Multiplique cada ingrediente por ' + fmt(k) + '.</b> El molde de la receta: alrededor de ' + fmt(a) + ' litros. Su molde: alrededor de ' + fmt(b) + ' litros.</p>';
      list.textContent = $('[data-gal88-ing]').value.split('\n').map(function (l) { return scaleLine(l, k); }).join('\n');
    }
    root.addEventListener('input', run);
    root.addEventListener('change', run);
    on('[data-gal88-copy]', function () { copy(list.textContent); });
    on('[data-gal88-print]', function () { window.print(); });
    run();
  }

  /* ---------- תרגול למחוננים ---------- */
  function gift() {
    var bank = JSON.parse($('[data-gal88-bank]').textContent), set = [], at = 0, score = 0, done = false;
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function show() {
      var q = set[at];
      done = false;
      $('[data-gal88-count]').textContent = 'Pregunta ' + (at + 1) + ' de ' + set.length;
      $('[data-gal88-q]').textContent = q.q;
      var box = $('[data-gal88-opts]');
      box.textContent = '';
      q.o.forEach(function (o, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.setAttribute('data-gal88-opt', i); b.textContent = o;
        box.appendChild(b);
      });
      $('[data-gal88-explain]').textContent = '';
    }
    function start() {
      var cat = $('[data-gal88-cat]').value;
      set = shuffle(bank.filter(function (q) { return cat === 'all' || q.t === cat; })).slice(0, 10);
      at = 0; score = 0; show();
    }
    $('[data-gal88-opts]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-gal88-opt]');
      if (!b || done) return;
      done = true;
      var q = set[at], i = +b.getAttribute('data-gal88-opt'), ok = i === q.c;
      if (ok) score++;
      all('[data-gal88-opt]').forEach(function (x, j) { x.classList.toggle('is-ok', j === q.c); x.setAttribute('aria-disabled', 'true'); });
      if (!ok) b.classList.add('is-no');
      $('[data-gal88-explain]').textContent = (ok ? '¡Correcto! ' : 'Esta vez no. La respuesta: ' + q.o[q.c] + '. ') + q.e + (at === set.length - 1 ? ' Terminó: ' + score + ' de ' + set.length + '.' : '');
    });
    on('[data-gal88-next]', function () {
      if (at < set.length - 1) { at++; show(); }
      else $('[data-gal88-explain]').textContent = 'Terminó: ' + score + ' de ' + set.length + '. Toque "Nueva ronda".';
    });
    on('[data-gal88-new]', start);
    $('[data-gal88-cat]').addEventListener('change', start);
    start();
  }

  /* ---------- שיפוע ---------- */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function exact(n, d) { /* n/d כשבר מצומצם, או עשרוני */
    var k = 1;
    while (k < 1e6 && (Math.abs(n * k - Math.round(n * k)) > 1e-9 || Math.abs(d * k - Math.round(d * k)) > 1e-9)) k *= 10;
    var a = Math.round(n * k), b = Math.round(d * k), g = Math.abs(gcd(a, b)) || 1;
    a /= g; b /= g;
    if (b < 0) { a = -a; b = -b; }
    if (b === 1) return String(a);
    return Math.abs(b) <= 1000 ? a + '/' + b : fmt(n / d, 4);
  }
  function par(v) { return v < 0 ? '(' + fmt(v, 4) + ')' : fmt(v, 4); }
  function graph(x1, y1, x2, y2) {
    var xs = [x1, x2, 0], ys = [y1, y2, 0];
    var span = Math.max(Math.max.apply(null, xs) - Math.min.apply(null, xs), Math.max.apply(null, ys) - Math.min.apply(null, ys), 2) * 1.3;
    var cx = (Math.max.apply(null, xs) + Math.min.apply(null, xs)) / 2, cy = (Math.max.apply(null, ys) + Math.min.apply(null, ys)) / 2;
    function X(x) { return 160 + (x - cx) / span * 300; }
    function Y(y) { return 160 - (y - cy) / span * 300; }
    function line(a, b, c, d, cls) { return '<line class="' + cls + '" x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '"/>'; }
    var s = '<svg viewBox="0 0 320 320" role="img" aria-label="Gráfica de la recta y los dos puntos" direction="ltr">';
    s += line(0, Y(0), 320, Y(0), 'g88b-axis') + line(X(0), 0, X(0), 320, 'g88b-axis') + '<text x="308" y="' + (Y(0) - 6) + '">x</text><text x="' + (X(0) + 6) + '" y="14">y</text>';
    if (x1 === x2) s += line(X(x1), 0, X(x1), 320, 'g88b-line');
    else {
      var m = (y2 - y1) / (x2 - x1), l = cx - span, r = cx + span;
      s += line(X(l), Y(y1 + m * (l - x1)), X(r), Y(y1 + m * (r - x1)), 'g88b-line');
    }
    [[x1, y1], [x2, y2]].forEach(function (p) {
      var px = X(p[0]), right = px > 200;
      s += '<circle cx="' + px + '" cy="' + Y(p[1]) + '" r="5"/><text x="' + (px + (right ? -8 : 8)) + '" y="' + (Y(p[1]) + 16) + '" text-anchor="' + (right ? 'end' : 'start') + '">(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')</text>';
    });
    return s + '</svg>';
  }
  function slope() {
    var out = $('[data-gal88-out]'), plain = '';
    var ids = ['x1', 'y1', 'x2', 'y2'].map(function (n) { return $('[data-gal88-' + n + ']'); });
    function run() {
      var v = ids.map(function (i) { return num(i.value); }), x1 = v[0], y1 = v[1], x2 = v[2], y2 = v[3];
      var g = $('[data-gal88-graph]');
      say('');
      if (v.some(function (n) { return !isFinite(n) || Math.abs(n) > 1e6; })) { out.textContent = 'Complete cuatro números (se permiten negativos, decimales o fracciones como 3/4).'; g.textContent = ''; plain = ''; return; }
      if (x1 === x2 && y1 === y2) { out.textContent = 'Los dos puntos son idénticos. Infinitas rectas pasan por un solo punto, así que necesita un segundo punto distinto.'; g.textContent = ''; plain = ''; return; }
      var head, eq, steps, extra;
      var mid = 'Punto medio del segmento: (' + fmt((x1 + x2) / 2, 4) + ', ' + fmt((y1 + y2) / 2, 4) + '). Longitud del segmento: ' + fmt(Math.hypot(x2 - x1, y2 - y1), 3) + '.';
      if (x1 === x2) {
        head = 'Recta vertical: no tiene pendiente'; eq = 'x = ' + fmt(x1, 4);
        steps = ['x1 = x2 = ' + fmt(x1, 4), 'x2 - x1 = 0', eq];
        extra = 'Una recta perpendicular a ella es horizontal, con pendiente 0. ' + mid;
      } else {
        var dy = y2 - y1, dx = x2 - x1, m = dy / dx, ms = exact(dy, dx), bn = y1 * dx - dy * x1, bs = exact(bn, dx), b = bn / dx;
        var mx = ms === '0' ? '' : ms === '1' ? 'x' : ms === '-1' ? '-x' : (ms.indexOf('/') > 0 ? '(' + ms + ')' : ms) + 'x';
        eq = 'y = ' + (mx ? mx + (Math.abs(b) < 1e-12 ? '' : (b < 0 ? ' - ' : ' + ') + bs.replace('-', '')) : bs);
        head = 'Pendiente m = ' + ms + (ms.indexOf('/') > 0 ? ' (aproximadamente ' + fmt(m, 4) + ')' : '');
        steps = ['m = (' + fmt(y2, 4) + ' - ' + par(y1) + ') / (' + fmt(x2, 4) + ' - ' + par(x1) + ') = ' + fmt(dy, 4) + ' / ' + par(dx) + ' = ' + ms,
          'y - ' + par(y1) + ' = ' + ms + ' · (x - ' + par(x1) + ')', eq];
        var ang = Math.atan(m) * 180 / Math.PI;
        extra = 'Ángulo con el eje x: ' + fmt(ang < 0 ? ang + 180 : ang, 2) + ' grados. ' + (dy === 0 ? 'Una recta perpendicular a ella es vertical. ' : 'Pendiente perpendicular: ' + exact(-dx, dy) + '. ') + mid;
      }
      out.innerHTML = '<p><b>' + head + '</b></p><p dir="ltr" class="g88b-eq">' + eq + '</p><ol>' + steps.map(function (t) { return '<li dir="ltr">' + t + '</li>'; }).join('') + '</ol><p>' + extra + '</p>';
      g.innerHTML = graph(x1, y1, x2, y2);
      plain = head + '\n' + steps.join('\n') + '\n' + extra;
    }
    root.addEventListener('input', run);
    on('[data-gal88-calc]', run);
    on('[data-gal88-swap]', function () {
      var a = ids.map(function (i) { return i.value; });
      ids[0].value = a[2]; ids[1].value = a[3]; ids[2].value = a[0]; ids[3].value = a[1];
      run();
    });
    on('[data-gal88-copy]', function () { copy(plain); });
    run();
  }

  /* ---------- שכר מינימום (מ-1.4.2026) ---------- */
  var RATES = { adult: [6443.85, 35.40, 182], u18: [5348.40, 30.92, 173], u17: [4832.89, 27.94, 173], u16: [4510.70, 26.07, 173], app: [3866.31, 22.35, 173] };
  function money(n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }) + ' ₪'; }
  function wage() {
    var out = $('[data-gal88-out]'), hours = $('[data-gal88-hours]'), age = $('[data-gal88-age]'), paid = $('[data-gal88-paid]');
    function run() {
      var r = RATES[age.value], h = num(hours.value), got = num(paid.value);
      say('');
      if (!(h > 0 && h <= 400)) { out.textContent = 'Ingrese cuántas horas trabajó en el mes.'; return; }
      var full = h >= r[2], min = full ? r[0] : Math.round(h * r[1] * 100) / 100;
      var t = '<p><b>El mínimo para ' + fmt(h) + ' horas: ' + money(min) + ' bruto</b></p><p>' + money(r[1]) + ' por hora, a partir del 1 de abril de 2026.' +
        (full ? ' Este es un puesto de tiempo completo (' + r[2] + ' horas).' : '') + (h > r[2] ? ' Las horas por encima de la jornada completa no se calcularon aquí.' : '') + '</p>';
      if (got >= 0) {
        var gap = Math.round((min - got) * 100) / 100;
        t += gap > 0.5 ? '<p class="g88b-bad"><b>Le faltan ' + money(gap) + ' en comparación con el salario mínimo.</b></p>' : '<p class="g88b-good"><b>El monto pagado no está por debajo del mínimo.</b></p>';
      }
      out.innerHTML = t;
    }
    function set(k) { hours.value = Math.round(RATES[age.value][2] * k * 100) / 100; run(); }
    root.addEventListener('input', run);
    age.addEventListener('change', run);
    on('[data-gal88-full]', function () { set(1); });
    on('[data-gal88-half]', function () { set(0.5); });
    on('[data-gal88-copy]', function () { copy(out.innerText); });
    run();
  }

  var kind = root.getAttribute('data-gal88');
  if (kind === 'pan') pan();
  else if (kind === 'gift') gift();
  else if (kind === 'slope') slope();
  else if (kind === 'wage') wage();
})();
