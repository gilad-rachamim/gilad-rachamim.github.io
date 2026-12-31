(function () {
  'use strict';
  var root = document.querySelector('[data-g105a]');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function pressed(list, b) { list.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }
  function printArea() {
    document.body.classList.add('g105a-printing');
    window.print();
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('g105a-printing'); });
  var pb = q('[data-print]');
  if (pb) pb.addEventListener('click', printArea);

  /* ── שעון ── */
  function face(mins, hands) {
    var h = Math.floor(mins / 60) % 12, m = mins % 60, s = '<svg viewBox="0 0 200 200" role="img" aria-label="Reloj analógico"><circle cx="100" cy="100" r="96" class="g105a-dial"/>';
    function pt(a, r) { var x = a * Math.PI / 180; return [(100 + r * Math.sin(x)).toFixed(1), (100 - r * Math.cos(x)).toFixed(1)]; }
    for (var i = 0; i < 60; i++) {
      var p1 = pt(i * 6, 92), p2 = pt(i * 6, i % 5 ? 88 : 84);
      s += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" class="g105a-tick"/>';
    }
    for (var n = 1; n <= 12; n++) { var p = pt(n * 30, 70); s += '<text x="' + p[0] + '" y="' + p[1] + '">' + n + '</text>'; }
    if (hands) {
      var a = pt(h * 30 + m * 0.5, 46), b = pt(m * 6, 80);
      s += '<line x1="100" y1="100" x2="' + a[0] + '" y2="' + a[1] + '" class="g105a-hh"/><line x1="100" y1="100" x2="' + b[0] + '" y2="' + b[1] + '" class="g105a-mh"/>';
    }
    return s + '<circle cx="100" cy="100" r="4" class="g105a-pin"/></svg>';
  }
  var HOURS = ['doce', 'Uno', 'dos', 'shalosh', 'cuatro', 'cinco', 'seis', 'siete', 'Ocho', 'nueve', 'diez', 'once'];
  function digits(t) { var h = Math.floor(t / 60) % 12 || 12, m = t % 60; return h + ':' + (m < 10 ? '0' : '') + m; }
  function words(t) {
    var h = Math.floor(t / 60) % 12, m = t % 60, cur = HOURS[h], next = HOURS[(h + 1) % 12];
    if (m === 0) return cur + ' en punto';
    if (m === 15) return cur + ' y quince';
    if (m === 30) return cur + ' y treinta';
    if (m === 45) return 'las ' + next;
    if (m === 1) return cur + ' y un minuto';
    if (m === 59) return 'un minuto para las ' + next;
    if (m > 30 && m % 5 === 0) return (60 - m) + ' minutos para las ' + next;
    return cur + ' y ' + m + ' minutos';
  }
  function clock() {
    var t = 195, level = 'h', kind = 'read', answer = 0, right = 0, total = 0, done = false;
    var steps = { h: [0], half: [0, 30], q: [0, 15, 30, 45] };
    function random(lv) {
      var m = steps[lv] ? steps[lv][rnd(steps[lv].length)] : lv === '5' ? rnd(12) * 5 : rnd(60);
      return rnd(12) * 60 + m;
    }
    function show() {
      q('[data-face]').innerHTML = face(t, true);
      q('[data-digits]').textContent = digits(t);
      q('[data-words]').textContent = words(t);
    }
    qa('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { t = (t + Number(b.getAttribute('data-step')) + 720) % 720; show(); });
    });
    q('[data-now]').addEventListener('click', function () { var d = new Date(); t = (d.getHours() % 12) * 60 + d.getMinutes(); show(); });
    function ask() {
      answer = random(level); done = false;
      q('[data-qface]').innerHTML = face(answer, true);
      q('[data-msg]').textContent = '';
      var opts = [answer], h = Math.floor(answer / 60), m = answer % 60;
      var cand = shuffle([((h + 1) % 12) * 60 + m, ((h + 11) % 12) * 60 + m, (answer + 30) % 720, (answer + 15) % 720,
        (Math.floor(m / 5) % 12) * 60 + (h * 5) % 60, (answer + 120) % 720, (answer + 300) % 720]);
      for (var i = 0; opts.length < 4 && i < cand.length; i++) if (opts.indexOf(cand[i]) < 0) opts.push(cand[i]);
      var box = q('[data-opts]');
      box.textContent = '';
      shuffle(opts).forEach(function (v) {
        var b = el('button', digits(v), 'g73-b');
        b.type = 'button';
        b.addEventListener('click', function () {
          var ok = v === answer;
          if (!done) { done = true; total++; if (ok) right++; }
          q('[data-msg]').textContent = ok ? '¡Correcto! ' + words(answer) : 'No. La manecilla corta indica las horas y la larga los minutos. Intente de nuevo.';
          q('[data-score]').textContent = 'Correcto al primer intento: ' + right + ' de ' + total;
        });
        box.appendChild(b);
      });
    }
    function sheet() {
      var list = [], guard = 0;
      while (list.length < 12) {
        var v = random(level);
        if (list.indexOf(v) < 0 || ++guard > 60) list.push(v);
      }
      q('[data-sheet]').innerHTML = list.map(function (v) {
        return '<figure>' + face(v, kind === 'read') + '<figcaption>' + (kind === 'read' ? '<span class="g105a-line"></span>' : '<bdi>' + digits(v) + '</bdi>') + '</figcaption></figure>';
      }).join('');
      q('[data-key]').innerHTML = '<h3>Respuestas</h3><ol>' + list.map(function (v) { return '<li><bdi>' + digits(v) + '</bdi> ' + words(v) + '</li>'; }).join('') + '</ol>';
    }
    qa('[data-level]').forEach(function (b) {
      b.addEventListener('click', function () { level = b.getAttribute('data-level'); pressed(qa('[data-level]'), b); ask(); sheet(); });
    });
    qa('[data-kind]').forEach(function (b) {
      b.addEventListener('click', function () { kind = b.getAttribute('data-kind'); pressed(qa('[data-kind]'), b); sheet(); });
    });
    q('[data-withkey]').addEventListener('change', function (e) { q('[data-key]').classList.toggle('on', e.target.checked); });
    q('[data-next]').addEventListener('click', ask);
    q('[data-new]').addEventListener('click', sheet);
    show(); ask(); sheet();
  }

  /* ── חודשים: התאמה ── */
  function months() {
    var pairs = JSON.parse(q('[data-pairs]').textContent);
    function round() {
      var set = shuffle(pairs.slice()).slice(0, 6), box = q('[data-match]'), pick = null, left = set.length;
      box.textContent = '';
      q('[data-msg]').textContent = '';
      var cols = [el('div'), el('div')];
      set.forEach(function (p) {
        var b = el('button', p[0], 'g73-b');
        b.type = 'button'; b.lang = 'en'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { pick = { b: b, he: p[1] }; pressed(qa('[data-match] [lang=en]'), b); });
        cols[0].appendChild(b);
      });
      shuffle(set.slice()).forEach(function (p) {
        var b = el('button', p[1], 'g73-b');
        b.type = 'button';
        b.addEventListener('click', function () {
          if (!pick) { q('[data-msg]').textContent = 'Primero elija un mes en inglés.'; return; }
          if (pick.he !== p[1]) { q('[data-msg]').textContent = 'No coincide, intente de nuevo.'; return; }
          b.disabled = pick.b.disabled = true; pick = null; left--;
          q('[data-msg]').textContent = left ? '¡Correcto! Restantes: ' + left : 'Muy bien, las emparejó todas.';
        });
        cols[1].appendChild(b);
      });
      box.appendChild(cols[0]); box.appendChild(cols[1]);
    }
    q('[data-new]').addEventListener('click', round);
    round();
  }

  /* ── צבעים ── */
  function colors() {
    var list = JSON.parse(q('[data-colors]').textContent), bag = [], right = 0, total = 0, done = false, cur;
    q('[data-hide]').addEventListener('click', function () {
      var on = root.classList.toggle('g105a-nohe');
      this.setAttribute('aria-pressed', on ? 'true' : 'false');
      this.textContent = on ? 'Mostrar el hebreo' : 'Ocultar el hebreo';
    });
    function ask() {
      if (!bag.length) bag = shuffle(list.slice());
      cur = bag.pop(); done = false;
      q('[data-sw]').style.background = cur[2];
      q('[data-msg]').textContent = '';
      var opts = [cur].concat(shuffle(list.filter(function (c) { return c !== cur; })).slice(0, 3)), box = q('[data-opts]');
      box.textContent = '';
      shuffle(opts).forEach(function (c) {
        var b = el('button', c[0], 'g73-b');
        b.type = 'button';
        b.addEventListener('click', function () {
          var ok = c === cur;
          if (!done) { done = true; total++; if (ok) right++; }
          q('[data-msg]').textContent = ok ? '¡Correcto! ' + cur[0] + ' = ' + cur[1] : 'No, ' + c[0] + ' es ' + c[1] + '. Intente de nuevo.';
          q('[data-score]').textContent = 'Correcto al primer intento: ' + right + ' de ' + total;
        });
        box.appendChild(b);
      });
    }
    q('[data-next]').addEventListener('click', ask);
    ask();
  }

  ({ clock: clock, months: months, colors: colors })[root.getAttribute('data-g105a')]();
})();
