(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var num = function (el) { var n = parseFloat(String(el.value).replace(',', '.')); return isFinite(n) && n >= 0 ? n : NaN; };
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };

  /* מונית: מחירים מרביים בהוראת השעה עד 31.3.2027 */
  function taxi(root) {
    var RATE = { A: [1.65, 3.21], B: [1.98, 3.54], C: [2.31, 3.87] }, NAME = { A: 'U', B: 'No ', C: 'C' };
    function tariff(day, hm) {
      var p = hm.split(':'), m = (+p[0]) * 60 + (+p[1]);
      var night = m < 360;
      if (day === 'w') return !night && m <= 1260 ? 'A' : 'B';
      if (day === 't') return !night && m <= 1260 ? 'A' : (!night && m <= 1380 ? 'B' : 'C');
      if (day === 'e') return !night && m <= 960 ? 'A' : (!night && m <= 1260 ? 'B' : 'C');
      return !night && m <= 1140 ? 'B' : 'C';
    }
    function run() {
      var km = num($(root, '[data-km]')), min = num($(root, '[data-min]')), time = $(root, '[data-time]').value;
      var total = $(root, '[data-total]'), table = $(root, '[data-parts]'), note = $(root, '[data-note]');
      if (isNaN(km) || isNaN(min) || !time) {
        total.textContent = 'Informe distância, duração e hora do dia'; table.innerHTML = ''; note.textContent = ''; return;
      }
      var t = tariff($(root, '[data-day]').value, time), r = RATE[t];
      var extra = 0;
      all(root, '[data-extra]').forEach(function (c) { if (c.checked) extra += parseFloat(c.getAttribute('data-extra')); });
      var rows = [['Bandeirada inicial', 10.56], ['Tempo', min * r[0]], ['Primeiros 10 km', Math.min(km, 10) * r[0]],
        ['km acima de 10', Math.max(km - 10, 0) * r[1]], ['Extras', extra]];
      var sum = rows.reduce(function (s, x) { return s + x[1]; }, 0);
      total.textContent = 'Cerca de ' + sum.toFixed(2) + ' ₪ (tarifa ' + NAME[t] + ')';
      table.innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1].toFixed(2) + ' ₪</td></tr>'; }).join('');
      note.textContent = new Date() > new Date(2027, 2, 31, 23, 59) ? 'Observação: os preços aqui estiveram em vigor até 31 de março de 2027. Confira a tarifa atual.' : 'Estimativa para corrida particular com taxímetro. O preço real é definido pelo taxímetro.';
    }
    root.addEventListener('input', run); root.addEventListener('change', run); run();
  }

  /* כתיב בה"א */
  function sisma(root) {
    var W = [['Senha', 'sismaot'], ['kufsah (caixa)', 'Kufsot ou kufsa\'ot (caixas)'], ['Exemplo', 'Dugmot ou dugma\'ot (exemplos)'], ['Tabela', ''], ['girsah (com he)', ''],
      ['sadnah (com he)', ''], ['kursah (com he)', ''], ['iskah (com he)', 'Iskot ou iska\'ot (negócios)'], ['Uvda', ''], ['piskah (com he)', '']];
    var input = $(root, '[data-word]'), ans = $(root, '[data-ans]');
    function check() {
      var v = input.value.trim().replace(/[\u0591-\u05C7]/g, '');
      if (v.indexOf('ssm') === 0) v = 'sism' + v.slice(3);
      var hit = W.filter(function (w) {
        var base = w[0].slice(0, -1);
        return v === w[0] || v === base + 'U';
      })[0];
      if (!v) ans.textContent = '';
      else if (!hit) ans.textContent = 'Esta palavra não está na nossa lista. Consulte o dicionário da Academia da Língua Hebraica.';
      else ans.textContent = (v === hit[0] ? 'Correto: ' : 'Escrito com hei: ') + hit[0] + (hit[1] ? ' (plural: ' + hit[1] + ')' : '');
    }
    input.addEventListener('input', check); check();
    var q = $(root, '[data-q]'), opts = $(root, '[data-opts]'), score = $(root, '[data-score]');
    var i = 0, good = 0, total = 0;
    function next() {
      var w = W[i % W.length][0], pair = [w, w.slice(0, -1) + 'U'];
      if (Math.random() < 0.5) pair.reverse();
      q.textContent = 'Como se escreve?';
      opts.innerHTML = '';
      pair.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = o;
        b.addEventListener('click', function () {
          total++; if (o === w) good++;
          score.textContent = (o === w ? 'Correto! ' : 'Não, escreve-se ' + w + '. ') + 'Com pontos vocálicos: ' + good + ' de ' + total;
          i++; next();
        });
        opts.appendChild(b);
      });
    }
    next();
  }

  /* טו בשבט */
  function tu(root) {
    var sel = $(root, '[data-year]'), head = $(root, '[data-next]'), pick = $(root, '[data-pick]');
    var DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Shabat'];
    function date(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function show(iso) { var d = date(iso); return 'Dia ' + DAYS[d.getDay()] + ', ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
    function name(o) { return o.textContent.replace(/ \(.*/, ''); }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var opt = all(sel, 'option').filter(function (o) { return date(o.value) >= today; })[0];
    if (opt) {
      var n = Math.round((date(opt.value) - today) / 864e5);
      head.textContent = 'Tu BiShvat ' + name(opt) + ': ' + show(opt.value) + (n === 0 ? '. É hoje!' : n === 1 ? '. Amanhã' : '. Dias restantes: ' + n + ' dias');
      sel.value = opt.value;
    }
    function upd() { pick.textContent = 'Tu BiShvat ' + name(sel.options[sel.selectedIndex]) + ' cai em ' + show(sel.value) + ', e começa ao pôr do sol da véspera.'; }
    sel.addEventListener('change', upd); upd();
    var btn = $(root, '[data-copy]');
    btn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(pick.textContent).then(function () { btn.textContent = 'Copiado'; });
    });
  }

  /* חשבון כיתה ה: כל תרגיל מחזיר [שאלה, תשובה מספרית, תשובה לתצוגה] */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  var GEN = {
    frac: function () {
      var b = rnd(2, 8), d = rnd(2, 8), a = rnd(1, b - 1), c = rnd(1, d - 1), minus = Math.random() < 0.5;
      if (minus && a * d < c * b) { var x = a; a = c; c = x; x = b; b = d; d = x; }
      var n = minus ? a * d - c * b : a * d + c * b, m = b * d, g = gcd(n, m) || 1;
      return [a + '/' + b + (minus ? ' − ' : ' + ') + c + '/' + d + ' =', n / m, (n / g) + (m / g === 1 ? '' : '/' + (m / g))];
    },
    reduce: function () {
      var m = rnd(2, 9), n = rnd(1, m - 1), k = rnd(2, 9), g = gcd(n, m);
      n /= g; m /= g;
      return ['Simplifique: ' + (n * k) + '/' + (m * k), n / m, n + '/' + m, true];
    },
    dec: function () {
      var a = rnd(105, 995), b = rnd(5, a - 5), minus = Math.random() < 0.5, r = minus ? a - b : a + b;
      return [(a / 100) + (minus ? ' − ' : ' + ') + (b / 100) + ' =', r / 100, String(r / 100)];
    },
    div: function () {
      var d = rnd(11, 48), q = rnd(12, 79);
      return [(d * q) + ' : ' + d + ' =', q, String(q)];
    },
    order: function () {
      var a = rnd(2, 30), b = rnd(2, 9), c = rnd(2, 9), k = rnd(0, 2);
      if (k === 0) return [a + ' + ' + b + ' × ' + c + ' =', a + b * c, String(a + b * c)];
      if (k === 1) return ['(' + a + ' + ' + b + ') × ' + c + ' =', (a + b) * c, String((a + b) * c)];
      return [(b * c) + ' : ' + c + ' + ' + a + ' =', b + a, String(b + a)];
    },
    avg: function () {
      var m = rnd(60, 90), x = rnd(1, 9), y = rnd(1, 9), list = [m - x, m + y, m + x - y];
      return ['Média de ' + list.join(', '), m, String(m)];
    },
    area: function () {
      var b = rnd(3, 15), h = rnd(2, 12) * 2, k = rnd(0, 2);
      var name = ['Um retângulo com comprimento ' + b + ' cm e largura ' + h + ' cm', 'Um paralelogramo com base ' + b + ' cm e altura ' + h + ' cm', 'Um triângulo com base ' + b + ' cm e altura ' + h + ' cm'][k];
      var s = k === 2 ? b * h / 2 : b * h;
      return ['Área ' + name + ' (em cm²)', s, String(s)];
    }
  };

  function math(root) {
    var list = $(root, '[data-list]'), score = $(root, '[data-score]'), topic = 'frac', items = [];
    function make() {
      items = []; list.innerHTML = ''; score.textContent = '';
      for (var i = 0; i < 10; i++) {
        var it = GEN[topic](), li = document.createElement('li'), s = document.createElement('span'), inp = document.createElement('input');
        s.className = 'g104-q'; s.textContent = it[0];
        if (topic !== 'avg' && topic !== 'area' && topic !== 'reduce') s.dir = 'ltr';
        inp.setAttribute('dir', 'ltr'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('aria-label', 'Resposta do exercício ' + (i + 1));
        li.appendChild(s); li.appendChild(inp); list.appendChild(li); items.push(it);
      }
    }
    function parse(v) {
      v = v.trim().replace(',', '.');
      var m = v.match(/^(\d+)\s*\/\s*(\d+)$/);
      if (m) return +m[2] ? m[1] / m[2] : NaN;
      return /^\d+(\.\d+)?$/.test(v) ? +v : NaN;
    }
    $(root, '[data-check]').addEventListener('click', function () {
      var good = 0;
      all(list, 'li').forEach(function (li, i) {
        var v = $(li, 'input').value, it = items[i];
        var ok = Math.abs(parse(v) - it[1]) < 1e-9 && (!it[3] || v.replace(/\s/g, '') === it[2]);
        li.setAttribute('data-ok', ok ? '1' : '0'); if (ok) good++;
      });
      score.textContent = 'Você respondeu corretamente em ' + good + ' de ' + items.length;
    });
    $(root, '[data-new]').addEventListener('click', make);
    $(root, '[data-print]').addEventListener('click', function () { window.print(); });
    all(root, '[data-topic]').forEach(function (b) {
      b.addEventListener('click', function () {
        topic = b.getAttribute('data-topic');
        all(root, '[data-topic]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        make();
      });
    });
    make();
  }

  [['[data-g104t]', taxi], ['[data-g104s]', sisma], ['[data-g104u]', tu], ['[data-g104m]', math]].forEach(function (p) {
    var el = document.querySelector(p[0]); if (el) p[1](el);
  });
})();
