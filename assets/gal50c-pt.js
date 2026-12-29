/* גל 50, קבוצה c: זוויות קודקודיות, היקף משולש, מידות טלוויזיה. */
(function (root) {
  'use strict';
  var INCH = 2.54, DIAG = Math.sqrt(337), KW = 16 / DIAG, KH = 9 / DIAG;

  function fmt(n) { return String(Math.round(n * 100) / 100); }
  function ltr(s) { return '<span class="g50-ltr">' + s + '</span>'; }
  function num(v) {
    if (v === '' || v === null || v === undefined) return NaN;
    return Number(v);
  }

  /* ---------- זוויות ---------- */
  function angles(a) {
    a = num(a);
    if (!(a > 0 && a < 180)) return { ok: false, text: 'Digite um ângulo maior que 0 e menor que 180 graus.' };
    var b = 180 - a;
    return { ok: true, a: a, b: b, text: 'Ângulo oposto pelo vértice: ' + fmt(a) + '°. Os dois ângulos adjacentes: ' + fmt(b) + '° cada um. Soma em torno do ponto: 360°.' };
  }
  function expr(k, m) {
    var s = k === 0 ? '' : (k === 1 ? 'x' : k === -1 ? '-x' : fmt(k) + 'x');
    if (!s) return fmt(m);
    return m === 0 ? s : s + (m > 0 ? ' + ' : ' - ') + fmt(Math.abs(m));
  }
  /* שתי הבעות a·x+b ו־c·x+d, רל = vert (שוות) או adj (סכום 180) */
  function solve(a, b, c, d, rel) {
    a = num(a); b = num(b); c = num(c); d = num(d);
    if (![a, b, c, d].every(isFinite)) return { ok: false, steps: ['Preencha os quatro números.'] };
    var adj = rel === 'adj';
    var k = adj ? a + c : a - c;
    var rhs = adj ? 180 - b - d : d - b;
    if (k === 0) return { ok: false, steps: ['O x se cancela na equação, então não há uma solução única. Revise os números.'] };
    var x = rhs / k, v1 = a * x + b, v2 = c * x + d;
    if (!(v1 > 0 && v1 < 180 && v2 > 0 && v2 < 180)) return { ok: false, x: x, steps: ['Resulta x = ' + fmt(x) + ', mas então um dos ângulos não está entre 0 e 180. Revise os dados.'] };
    var first = adj ? '(' + expr(a, b) + ') + (' + expr(c, d) + ') = 180' : expr(a, b) + ' = ' + expr(c, d);
    return {
      ok: true, x: x, v1: v1, v2: v2,
      steps: [
        (adj ? 'Os ângulos adjacentes são suplementares (180): ' : 'Os ângulos opostos pelo vértice são iguais: ') + ltr(first),
        'Agrupam-se os x de um lado: ' + ltr(fmt(k) + 'x = ' + fmt(rhs)),
        'Divide-se por ' + ltr(fmt(k)) + ': ' + ltr('x = ' + fmt(x)),
        'Substitui-se: o primeiro ângulo ' + ltr(fmt(v1) + '°') + ', o segundo ' + ltr(fmt(v2) + '°') + '.'
      ]
    };
  }
  function angleSvg(a) {
    var r = angles(a);
    if (!r.ok) return '';
    var cx = 160, cy = 120, L = 110, t = r.a * Math.PI / 180;
    function pt(ang, len) { return [cx + len * Math.cos(ang), cy - len * Math.sin(ang)]; }
    function line(p, q) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="#14213d" stroke-width="3"/>'; }
    function arc(from, to, rad, color) {
      var p = pt(from, rad), q = pt(to, rad);
      return '<path d="M' + cx + ' ' + cy + 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'A' + rad + ' ' + rad + ' 0 0 0 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'Z" fill="' + color + '" fill-opacity=".45"/>';
    }
    function label(mid, deg) {
      var p = pt(mid, 62);
      return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#0b1330" direction="ltr">' + fmt(deg) + '°</text>';
    }
    var P = Math.PI;
    return arc(0, t, 38, '#0a5cff') + arc(P, P + t, 38, '#0a5cff') + arc(t, P, 28, '#ff7a00') + arc(P + t, 2 * P, 28, '#ff7a00') +
      line(pt(0, L), pt(P, L)) + line(pt(t, L), pt(t + P, L)) +
      label(t / 2, r.a) + label(P + t / 2, r.a) + label((t + P) / 2, r.b) + label((t + 3 * P) / 2, r.b);
  }

  /* ---------- היקף משולש ---------- */
  function pos(list) { return list.every(function (x) { return x > 0 && isFinite(x) && x <= 1e9; }); }
  function kinds(a, b, c) {
    var s = [a, b, c].sort(function (x, y) { return x - y; }), eps = 1e-9 * s[2];
    var side = Math.abs(s[0] - s[2]) <= eps ? 'equilátero' : (Math.abs(s[0] - s[1]) <= eps || Math.abs(s[1] - s[2]) <= eps) ? 'isósceles' : 'escaleno';
    var d = s[0] * s[0] + s[1] * s[1] - s[2] * s[2], ang = Math.abs(d) <= 1e-7 * s[2] * s[2] ? 'rectángulo' : d > 0 ? 'acutángulo' : 'obtusángulo';
    return side + ', ' + ang;
  }
  function heron(a, b, c) {
    var s = (a + b + c) / 2;
    return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
  }
  var FIELDS = {
    sss: ['Lado a', 'Lado b', 'Lado c'],
    legs: ['Cateto a', 'Cateto b'],
    hyp: ['Cateto', 'Hipotenusa'],
    equi: ['Lado'],
    iso: ['Base', 'Lados iguais'],
    rev: ['Perímetro', 'Lado a', 'Lado b']
  };
  function tri(mode, x, y, z) {
    var v = [num(x), num(y), num(z)].slice(0, (FIELDS[mode] || FIELDS.sss).length);
    var bad = { ok: false, steps: ['Digite números maiores que zero em todos os campos.'] };
    if (!pos(v)) return bad;
    var a = v[0], b = v[1], c = v[2], steps = [];
    if (mode === 'legs') {
      c = Math.sqrt(a * a + b * b);
      steps.push('Hipotenusa segundo Pitágoras: ' + ltr('√(' + fmt(a) + '² + ' + fmt(b) + '²) = ' + fmt(c)));
    } else if (mode === 'hyp') {
      if (b <= a) return { ok: false, steps: ['A hipotenusa deve ser mais longa que o cateto.'] };
      var hyp = b;
      b = Math.sqrt(hyp * hyp - a * a); c = hyp;
      steps.push('Segundo cateto: ' + ltr('√(' + fmt(hyp) + '² - ' + fmt(a) + '²) = ' + fmt(b)));
    } else if (mode === 'equi') {
      b = a; c = a;
      steps.push('Em um triângulo equilátero, os três lados medem ' + ltr(fmt(a)) + '.');
    } else if (mode === 'iso') {
      c = b;
      steps.push('Os dois lados iguais medem: ' + ltr(fmt(b)) + ' cada um.');
    } else if (mode === 'rev') {
      var P = a;
      a = b; b = c; c = P - a - b;
      if (c <= 0) return { ok: false, steps: ['O perímetro é menor ou igual à soma dos dois lados. Esse triângulo não existe.'] };
      steps.push('Lado faltante: ' + ltr(fmt(P) + ' - ' + fmt(a) + ' - ' + fmt(b) + ' = ' + fmt(c)));
    }
    var max = Math.max(a, b, c);
    if (!(a + b + c - max > max * (1 + 1e-12))) return { ok: false, steps: ['Esse triângulo não existe: dois lados juntos devem sempre ser mais longos que o terceiro.'] };
    var per = a + b + c, area = heron(a, b, c);
    steps.push('Perímetro: ' + ltr(fmt(a) + ' + ' + fmt(b) + ' + ' + fmt(c) + ' = ' + fmt(per)));
    return { ok: true, a: a, b: b, c: c, per: per, area: area, kind: kinds(a, b, c), steps: steps };
  }
  function triSvg(a, b, c) {
    /* c הוא הבסיס; b מהקצה השמאלי, a מהימני */
    var x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - x * x));
    var minX = Math.min(0, x), maxX = Math.max(c, x), k = Math.min(240 / (maxX - minX), 150 / (h || 1));
    var ox = 160 - (minX + maxX) / 2 * k, base = 105 + h * k / 2;
    var A = [ox, base], B = [ox + c * k, base], C = [ox + x * k, base - h * k];
    function txt(p, q, val) {
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      var gx = (A[0] + B[0] + C[0]) / 3, gy = (A[1] + B[1] + C[1]) / 3, dx = mx - gx, dy = my - gy, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var tx = Math.min(290, Math.max(30, mx + dx / len * 20)), ty = Math.min(210, Math.max(14, my + dy / len * 16 + 5));
      return '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#0b1330">' + fmt(val) + '</text>';
    }
    return '<polygon points="' + [A, B, C].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="#cfe0ff" stroke="#0a3fb5" stroke-width="3"/>' +
      txt(A, B, c) + txt(A, C, b) + txt(B, C, a);
  }

  /* ---------- טלוויזיה ---------- */
  function tv(inch) {
    inch = num(inch);
    if (!(inch >= 10 && inch <= 200)) return { ok: false, text: 'Digite uma diagonal entre 10 e 200 polegadas.' };
    var diag = inch * INCH, w = diag * KW, h = diag * KH, pix = w / 3840;
    var r = {
      ok: true, inch: inch, diag: diag, w: w, h: h, area: w * h / 10000,
      smpte: w / (2 * Math.tan(15 * Math.PI / 180)),
      thx: w / (2 * Math.tan(20 * Math.PI / 180)),
      sharp4k: pix / Math.tan(Math.PI / (180 * 60))
    };
    r.text = fmt(inch) + ' polegadas: diagonal ' + Math.round(diag) + ' cm, largura da imagem ' + Math.round(w) + ' cm, altura ' + Math.round(h) + ' cm.';
    return r;
  }
  function fit(width, height, frame) {
    width = num(width); height = num(height); frame = num(frame);
    if (!(width > 0 && height > 0 && frame >= 0)) return { ok: false, text: 'Digite a largura e a altura do local em centímetros.' };
    var max = Math.min((width - 2 * frame) / KW, (height - 2 * frame) / KH) / INCH;
    if (!(max >= 10)) return { ok: false, text: 'O local é pequeno demais para uma TV.' };
    var down = Math.floor(max);
    return { ok: true, max: down, text: 'Cabe uma TV de até cerca de ' + down + ' polegadas (antes de verificar os pés e a ventilação).' };
  }
  function seat(dist) {
    dist = num(dist);
    if (!(dist >= 0.5 && dist <= 10)) return { ok: false, text: 'Digite uma distância de visão entre meio metro e dez metros.' };
    var cm = dist * 100;
    var lo = cm * 2 * Math.tan(15 * Math.PI / 180) / KW / INCH;
    var hi = cm * 2 * Math.tan(20 * Math.PI / 180) / KW / INCH;
    return { ok: true, lo: lo, hi: hi, text: 'A ' + fmt(dist) + ' metros de distância: entre cerca de ' + Math.round(lo) + ' e cerca de ' + Math.round(hi) + ' polegadas.' };
  }
  function tvSvg(inch) {
    var r = tv(inch);
    if (!r.ok) return '';
    var k = 240 / Math.max(r.w, 150), w = r.w * k, h = r.h * k, x = 160 - w / 2, y = 88 - h / 2;
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#cfe0ff" stroke="#0a3fb5" stroke-width="4" rx="3"/>' +
      '<line x1="' + x.toFixed(1) + '" y1="' + (y + h).toFixed(1) + '" x2="' + (x + w).toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#ff7a00" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<text x="160" y="' + (y + h + 18).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#0b1330">Largura ' + Math.round(r.w) + ' cm</text>' +
      '<text x="160" y="' + (y - 7).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#0b1330">Altura ' + Math.round(r.h) + ' cm</text>';
  }

  var api = { angles: angles, solve: solve, angleSvg: angleSvg, tri: tri, triSvg: triSvg, FIELDS: FIELDS, tv: tv, fit: fit, seat: seat, tvSvg: tvSvg, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g50-' + s + ']'); }
  function listen(nodes, fn) {
    nodes.forEach(function (n) { n.addEventListener('input', fn); n.addEventListener('change', fn); });
  }
  function press(el, attr, fn) {
    var btns = el.querySelectorAll('[data-g50-' + attr + ']');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        fn(b.getAttribute('data-g50-' + attr));
      });
    });
  }
  function items(list) { return list.map(function (s) { return '<li>' + s + '</li>'; }).join(''); }

  function zaviot(el) {
    var val = $(el, 'angle'), range = $(el, 'range');
    function draw(source) {
      var r = angles(source.value);
      $(el, 'out').textContent = r.text;
      $(el, 'svg').innerHTML = angleSvg(source.value);
    }
    val.addEventListener('input', function () { range.value = val.value; draw(val); });
    range.addEventListener('input', function () { val.value = range.value; draw(range); });
    var rel = 'vert', inputs = ['a', 'b', 'c', 'd'].map(function (k) { return $(el, k); });
    function eq() { $(el, 'steps').innerHTML = items(solve(inputs[0].value, inputs[1].value, inputs[2].value, inputs[3].value, rel).steps); }
    listen(inputs, eq);
    press(el, 'rel', function (v) { rel = v; eq(); });
    var secret = 0;
    $(el, 'new').addEventListener('click', function () {
      secret = 20 + Math.floor(Math.random() * 141);
      var adj = Math.random() < 0.5;
      $(el, 'q').textContent = 'Um ângulo na interseção mede ' + secret + '°. Quanto mede o seu ângulo ' + (adj ? 'adyacente?' : 'oposto pelo vértice?');
      $(el, 'q').setAttribute('data-answer', String(adj ? 180 - secret : secret));
      $(el, 'guess').value = '';
      $(el, 'res').textContent = '';
    });
    $(el, 'check').addEventListener('click', function () {
      var want = $(el, 'q').getAttribute('data-answer'), got = $(el, 'guess').value;
      $(el, 'res').textContent = got === '' ? 'Digite uma resposta.' : Number(got) === Number(want) ? 'Muito bem!' : 'Ainda não. Lembre-se: os ângulos opostos pelo vértice são iguais e os adjacentes somam 180.';
    });
  }
  function hekef(el) {
    var mode = 'sss', fs = [0, 1, 2].map(function (i) { return $(el, 'v' + i); });
    var labels = [0, 1, 2].map(function (i) { return $(el, 'l' + i); });
    var unit = $(el, 'unit');
    function draw() {
      var r = tri(mode, fs[0].value, fs[1].value, fs[2].value), u = unit.value;
      $(el, 'out').textContent = r.ok ? 'Perímetro: ' + fmt(r.per) + ' ' + u : r.steps[0];
      $(el, 'steps').innerHTML = r.ok ? items(r.steps.concat(['Tipo de triângulo: ' + r.kind + '.', 'Área (fórmula de Heron): ' + ltr(fmt(r.area)) + ' ' + u + ' quadrados.'])) : '';
      $(el, 'svg').innerHTML = r.ok ? triSvg(r.a, r.b, r.c) : '';
    }
    press(el, 'mode', function (v) {
      mode = v;
      var names = FIELDS[v], start = { sss: [3, 4, 5], legs: [6, 8], hyp: [5, 13], equi: [7], iso: [6, 5], rev: [30, 8, 12] }[v];
      fs.forEach(function (f, i) {
        f.parentNode.hidden = i >= names.length;
        if (i < names.length) { labels[i].textContent = names[i]; f.value = start[i]; }
      });
      draw();
    });
    listen(fs.concat([unit]), draw);
    draw();
  }
  function screens(el) {
    var inch = $(el, 'inch');
    function draw() {
      var r = tv(inch.value);
      $(el, 'out').textContent = r.text;
      $(el, 'svg').innerHTML = tvSvg(inch.value);
      $(el, 'dist').innerHTML = r.ok ? items([
        'Visão confortável (ângulo de 30 graus): cerca de ' + ltr(fmt(Math.round(r.smpte / 10) / 10)) + ' metros.',
        'Sensação de cinema (ângulo de 40 graus): cerca de ' + ltr(fmt(Math.round(r.thx / 10) / 10)) + ' metros.',
        'Distância a partir da qual o olho já não distingue os pixels em 4K: cerca de ' + ltr(fmt(Math.round(r.sharp4k / 10) / 10)) + ' metros ou mais.'
      ]) : '';
      el.querySelectorAll('[data-g50-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g50-size') === inch.value)); });
    }
    listen([inch], draw);
    press(el, 'size', function (v) { inch.value = v; draw(); });
    var niche = ['nw', 'nh', 'frame'].map(function (k) { return $(el, k); });
    listen(niche, function () { $(el, 'fit').textContent = fit(niche[0].value, niche[1].value, niche[2].value).text; });
    var sd = $(el, 'seat');
    listen([sd], function () { $(el, 'rec').textContent = seat(sd.value).text; });
    draw();
  }
  root.document.querySelectorAll('[data-g50="zaviot"]').forEach(zaviot);
  root.document.querySelectorAll('[data-g50="hekef"]').forEach(hekef);
  root.document.querySelectorAll('[data-g50="tv"]').forEach(screens);
})(typeof window !== 'undefined' ? window : {});
