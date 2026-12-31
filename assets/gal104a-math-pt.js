/* תרגילי חשבון לכיתה ג: נוצרים בדפדפן, בדיקה והדפסה. */
(function () {
  'use strict';
  var root = document.querySelector('[data-g104m]');
  if (!root) return;
  var list = root.querySelector('[data-list]'), score = root.querySelector('[data-score]'),
    key = root.querySelector('[data-key]'), withKey = root.querySelector('[data-withkey]');
  var topic = 'vert';
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function vertical(a, b, op) {
    var w = String(Math.max(a, b)).length + 2;
    function pad(s) { while (s.length < w) s = ' ' + s; return s; }
    return pad(String(a)) + '\n' + pad(op + ' ' + b) + '\n' + Array(w + 1).join('-');
  }
  var MAKE = {
    vert: function (i) {
      var a, b;
      if (i % 2) { a = r(1000, 9999); b = r(125, a - 100); return { pre: vertical(a, b, '-'), label: a + ' menos ' + b, a: a - b }; }
      a = r(1000, 6500); b = r(150, 9999 - a); return { pre: vertical(a, b, '+'), label: a + ' mais ' + b, a: a + b };
    },
    table: function (i) {
      var a = r(2, 10), b = r(2, 10);
      return i % 2 ? { ex: (a * b) + ' : ' + b + ' =', a: a } : { ex: a + ' × ' + b + ' =', a: a * b };
    },
    tens: function (i) {
      var a = r(2, 9), b = r(2, 9) * (i % 2 ? 100 : 10);
      return { ex: a + ' × ' + b + ' =', a: a * b };
    },
    mulv: function () {
      var a = r(13, 489), b = r(3, 9);
      return { pre: vertical(a, b, '×'), label: a + ' vezes ' + b, a: a * b };
    },
    rem: function () {
      var d = r(2, 9), q = r(2, Math.floor(99 / d) > 12 ? 12 : Math.floor(99 / d)), m = r(1, d - 1), n = d * q + m;
      if (n > 100) { n -= d; q -= 1; }
      return { ex: n + ' : ' + d + ' = ? (resto ?)', a: q + ' ' + m, two: true };
    },
    order: function (i) {
      var a = r(2, 9), b = r(2, 9), c = r(2, 9), k = i % 4;
      if (k === 0) return { ex: a + ' + ' + b + ' × ' + c + ' =', a: a + b * c };
      if (k === 1) return { ex: '(' + a + ' + ' + b + ') × ' + c + ' =', a: (a + b) * c };
      if (k === 2) return { ex: (a * b + c) + ' - ' + a + ' × ' + b + ' =', a: c };
      return { ex: (a * c) + ' : ' + c + ' + ' + b + ' =', a: a + b };
    },
    words: function (i) {
      var k = i % 6, a, b, c;
      if (k === 0) { a = r(3, 9); b = r(4, 10); c = r(2, a * b - 2); return { q: 'Uma biblioteca tem ' + a + ' prateleiras, e cada prateleira tem ' + b + ' livros. Emprestaram ' + c + ' livros. Quantos livros sobram?', a: a * b - c }; }
      if (k === 1) { a = r(1200, 3500); b = r(150, 900); c = r(100, 700); return { q: 'O caixa tinha ' + a + ' shekels. Acrescentaram ' + b + ' shekels e depois retiraram ' + c + '. Quanto sobrou?', a: a + b - c }; }
      if (k === 2) { a = r(3, 8); b = r(3, 9); c = r(2, a - 1); return { q: a * b + ' alunos são divididos igualmente em ' + a + ' grupos. Quantos alunos há em ' + c + ' grupos?', a: b * c }; }
      if (k === 3) { a = r(12, 45); b = r(3, 6); c = r(10, 40); return { q: 'O ingresso do espetáculo custa ' + a + ' shekels. Compraram ' + b + ' ingressos mais um programa por ' + c + ' shekels. Quanto pagaram?', a: a * b + c }; }
      if (k === 4) { a = r(4, 9); b = r(5, 11); c = r(1, a - 1); return { q: 'Estão embalando ' + (a * b + c) + ' ovos em cartelas de ' + a + '. Quantas cartelas cheias haverá?', a: b }; }
      a = r(250, 900); b = r(40, 200); return { q: 'No domingo, foram vendidos ' + a + ' ingressos, e na segunda-feira, ' + b + ' a menos. Quantos ingressos foram vendidos nos dois dias juntos?', a: 2 * a - b };
    },
    place: function (i) {
      var n = r(1001, 9899), k = i % 4, d;
      if (k === 0) return { q: 'Qual é o algarismo das centenas do número ' + n + '?', a: Math.floor(n / 100) % 10 };
      if (k === 1) return { q: 'Qual número é 100 unidades maior que ' + n + '?', a: n + 100 };
      if (k === 2) { d = r(2, 99); return { q: 'Faça ' + d + ' 100 vezes maior.', a: d * 100 }; }
      d = r(1, 9); return { q: d + ' milhares, ' + (n % 10) + ' centenas e ' + (n % 7) + ' unidades. Qual é o número?', a: d * 1000 + (n % 10) * 100 + (n % 7) };
    },
    frac: function (i) {
      var d = [2, 3, 4, 5, 6, 8, 10][r(0, 6)], n = r(2, 12);
      if (i % 3 === 2) return { q: 'Um sobre ' + d + ' de um grupo é ' + n + ' crianças. Quantas crianças há no grupo inteiro?', a: n * d };
      return { q: 'Qual é 1/' + d + ' de ' + n * d + '?', a: n };
    }
  };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function make() {
    list.textContent = ''; score.textContent = ''; key.textContent = '';
    var seen = {}, answers = [], tries = 0;
    for (var i = 0; i < 12; i++) {
      var q = MAKE[topic](i), id = q.ex || q.q || q.label;
      if (seen[id] && tries++ < 200) { i--; continue; }
      seen[id] = 1;
      var li = el('li', 'g104-q');
      li.setAttribute('data-a', q.a);
      if (q.ex) { var x = el('span', '', q.ex.replace(' = ? (resto ?)', ' =')); x.dir = 'ltr'; x.style.unicodeBidi = 'isolate'; li.appendChild(x); }
      else if (q.pre) li.appendChild(el('pre', 'g104-pre', q.pre));
      else li.appendChild(el('span', '', q.q));
      li.appendChild(document.createElement('br'));
      var labels = q.two ? ['Porção', 'Resto'] : ['Resposta'];
      labels.forEach(function (lab) {
        var inp = el('input', 'g73-in');
        inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('dir', 'ltr'); inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('aria-label', lab + ' da pergunta ' + (i + 1) + ': ' + id);
        inp.placeholder = lab;
        li.appendChild(inp);
      });
      li.appendChild(el('span', 'g104-blank', q.two ? 'Quociente e resto:' : ''));
      li.appendChild(el('p', 'g104-fb'));
      list.appendChild(li);
      answers.push((i + 1) + ') ' + (q.two ? String(q.a).replace(' ', ' resto ') : q.a));
    }
    key.appendChild(el('h3', '', 'Folha de gabarito'));
    key.appendChild(el('p', '', answers.join('   ·   ')));
  }
  function check() {
    var done = 0, right = 0;
    [].forEach.call(list.children, function (li) {
      var vals = [].map.call(li.querySelectorAll('input'), function (x) { return x.value.trim(); }), f = li.querySelector('.g104-fb');
      if (vals.indexOf('') !== -1) { f.textContent = ''; f.removeAttribute('data-ok'); return; }
      var want = li.getAttribute('data-a').split(' ');
      var ok = want.every(function (w, i) { return Number(vals[i]) === Number(w); });
      done++; if (ok) right++;
      f.setAttribute('data-ok', ok ? '1' : '0'); f.textContent = ok ? 'Correto!' : 'Ainda não. Verifique novamente.';
    });
    score.textContent = done ? 'Respondidas corretamente: ' + right + ' de ' + done + '.' : 'Escreva pelo menos uma resposta e depois toque em Verificar.';
  }
  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-topic')) {
      topic = b.getAttribute('data-topic');
      [].forEach.call(root.querySelectorAll('[data-topic]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      make();
    } else if (b.hasAttribute('data-new')) make();
    else if (b.hasAttribute('data-check')) check();
    else if (b.hasAttribute('data-print')) { key.classList.toggle('on', withKey.checked); window.print(); }
  });
  list.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') check(); });
  make();
})();
