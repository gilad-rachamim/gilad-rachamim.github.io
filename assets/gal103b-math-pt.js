/* תרגילי חשבון לכיתה ב: נוצרים בדפדפן, בדיקה והדפסה. */
(function () {
  'use strict';
  var root = document.querySelector('[data-g103m]');
  if (!root) return;
  var list = root.querySelector('[data-list]'), score = root.querySelector('[data-score]'),
    key = root.querySelector('[data-key]'), withKey = root.querySelector('[data-withkey]');
  var topic = 'add';
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[r(0, a.length - 1)]; }
  function vertical(a, b, op) {
    var w = Math.max(String(a).length, String(b).length) + 2;
    function pad(s) { while (s.length < w) s = ' ' + s; return s; }
    return pad(String(a)) + '\n' + pad(op + ' ' + b) + '\n' + Array(w + 1).join('-');
  }
  var NAMES = [['Noa', 'lah'], ['iti', 'lo'], ['Tamar', 'lah'], ['Jônatas', 'lo'], ['Michal', 'lah'], ['Ariel', 'lo']];
  var ITEMS = ['adesivos', 'Gulot', 'selos', 'lápis', 'cartões'];
  var MAKE = {
    add: function (i) {
      var a, b;
      if (i % 2) { a = r(21, 99); b = r(2, a - 1); return { ex: a + ' - ' + b + ' =', a: a - b }; }
      a = r(11, 80); b = r(3, 100 - a); return { ex: a + ' + ' + b + ' =', a: a + b };
    },
    vert: function (i) {
      var a, b;
      if (i % 2) { a = r(31, 99); b = r(12, a - 5); return { pre: vertical(a, b, '-'), label: a + ' menos ' + b, a: a - b }; }
      a = r(15, 68); b = r(12, 99 - a); return { pre: vertical(a, b, '+'), label: a + ' mais ' + b, a: a + b };
    },
    mul: function (i) {
      var a = r(1, i < 6 ? 6 : 10), b = r(1, i < 6 ? 6 : 10);
      return { ex: a + ' × ' + b + ' =', a: a * b };
    },
    div: function (i) {
      var a = r(1, i < 6 ? 6 : 10), b = r(2, i < 6 ? 6 : 10);
      return { ex: (a * b) + ' : ' + b + ' =', a: a };
    },
    words: function (i) {
      var n = pick(NAMES), t = pick(ITEMS), k = i % 5, a, b;
      if (k === 0) { a = r(20, 55); b = r(8, 40); return { q: 'L' + n[0] + ' Há ' + a + ' ' + t + ', e acrescentou ' + n[1] + ' Outro(a) ' + b + '. Quantos há agora?', a: a + b }; }
      if (k === 1) { a = r(40, 90); b = r(8, 35); return { q: 'L' + n[0] + ' tinha ' + a + ' ' + t + ' e distribuiu ' + b + ' para amigos. Quantos sobram?', a: a - b }; }
      if (k === 2) { a = r(2, 6); b = r(2, 6); return { q: 'Há ' + a + ' sacolas, e cada sacola tem ' + b + ' ' + t + '. Quantos ' + t + ' há no total?', a: a * b }; }
      if (k === 3) { a = r(2, 6); b = r(2, 6); return { q: (a * b) + ' ' + t + ' foram divididos igualmente entre ' + a + ' crianças. Quantos recebeu cada criança?', a: b }; }
      a = r(12, 38); return { q: 'Um livro custa ' + a + ' shekels. Eles pagaram com uma nota de 50 shekels. Quanto de troco vão receber?', a: 50 - a };
    },
    place: function (i) {
      var h = r(1, 9), t = r(0, 9), u = r(0, 9), n = 100 * h + 10 * t + u, k = i % 5, s;
      if (k === 0) return { q: h + ' centenas, ' + t + ' dezenas e ' + u + ' unidades. Qual é o número?', a: n };
      if (k === 1) return { q: 'Qual é o algarismo das dezenas do número ' + n + '?', a: t };
      if (k === 2) { s = r(10, 700); return { q: 'Continue a sequência: ' + s + ', ' + (s + 10) + ', ' + (s + 20) + ', ...', a: s + 30 }; }
      if (k === 3) return { q: 'Qual número é 100 unidades maior que ' + (n > 899 ? n - 100 : n) + '?', a: (n > 899 ? n - 100 : n) + 100 };
      s = r(101, 998); return { q: 'Qual número vem logo depois de ' + s + '?', a: s + 1 };
    },
    frac: function (i) {
      var k = i % 4, n = r(2, 20);
      if (k === 0) return { q: 'Qual é a metade de ' + (2 * n) + '?', a: n };
      if (k === 1) { n = r(2, 10); return { q: 'Qual é um quarto de ' + (4 * n) + '?', a: n }; }
      if (k === 2) { n = r(2, 15); return { q: 'Metade de um grupo é ' + n + ' alunos. Quantos alunos há no grupo inteiro?', a: 2 * n }; }
      n = r(2, 9); return { q: 'Um quarto dos bolos de uma bandeja é ' + n + '. Quantos bolos há na bandeja inteira?', a: 4 * n };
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
      var li = el('li', 'g103-q');
      li.setAttribute('data-a', q.a);
      if (q.ex) li.appendChild(el('span', 'g103-ex', q.ex));
      else if (q.pre) li.appendChild(el('pre', '', q.pre));
      else li.appendChild(el('span', '', q.q));
      var inp = el('input', 'g73-in');
      inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('dir', 'ltr'); inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('aria-label', 'Resposta da pergunta ' + (i + 1) + ': ' + id);
      li.appendChild(document.createElement('br')); li.appendChild(inp);
      li.appendChild(el('span', 'g103-blank')); li.appendChild(el('p', 'g103-fb'));
      list.appendChild(li);
      answers.push((i + 1) + ') ' + q.a);
    }
    key.appendChild(el('h3', '', 'Folha de gabarito'));
    key.appendChild(el('p', '', answers.join('   ·   ')));
  }
  function check() {
    var done = 0, right = 0;
    [].forEach.call(list.children, function (li) {
      var v = li.querySelector('input').value.trim(), f = li.querySelector('.g103-fb');
      if (!v) { f.textContent = ''; f.removeAttribute('data-ok'); return; }
      var ok = Number(v) === Number(li.getAttribute('data-a'));
      done++; if (ok) right++;
      f.setAttribute('data-ok', ok ? '1' : '0'); f.textContent = ok ? 'Correto!' : 'Quase. Tente novamente.';
    });
    score.textContent = done ? 'Respondidas corretamente: ' + right + ' de ' + done + '.' : 'Escreva pelo menos uma resposta e depois toque em Verificar.';
    if (window.toolUsed) window.toolUsed('cheshbon_kita_bet', { action: 'check' });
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
