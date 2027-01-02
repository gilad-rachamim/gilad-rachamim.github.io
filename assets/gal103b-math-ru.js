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
  var NAMES = [['Ноа', 'ей'], ['Ави', 'ему'], ['Тамар', 'ей'], ['Эли', 'ему'], ['Михаль', 'ей'], ['Ури', 'ему']];
  var ITEMS = ['шт. наклеек', 'шт. шариков', 'шт. марок', 'шт. карандашей', 'шт. карточек'];
  var MAKE = {
    add: function (i) {
      var a, b;
      if (i % 2) { a = r(21, 99); b = r(2, a - 1); return { ex: a + ' - ' + b + ' =', a: a - b }; }
      a = r(11, 80); b = r(3, 100 - a); return { ex: a + ' + ' + b + ' =', a: a + b };
    },
    vert: function (i) {
      var a, b;
      if (i % 2) { a = r(31, 99); b = r(12, a - 5); return { pre: vertical(a, b, '-'), label: a + ' минус ' + b, a: a - b }; }
      a = r(15, 68); b = r(12, 99 - a); return { pre: vertical(a, b, '+'), label: a + ' плюс ' + b, a: a + b };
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
      if (k === 0) { a = r(20, 55); b = r(8, 40); return { q: 'У' + n[0] + ' есть ' + a + ' ' + t + ', и ' + n[1] + ' добавили ещё ' + b + '. Сколько теперь?', a: a + b }; }
      if (k === 1) { a = r(40, 90); b = r(8, 35); return { q: 'У' + n[0] + ' было ' + a + ' ' + t + ' — из них раздали ' + b + ' друзьям. Сколько осталось?', a: a - b }; }
      if (k === 2) { a = r(2, 6); b = r(2, 6); return { q: 'Пакетов: ' + a + ' — в каждом пакете ' + b + ' ' + t + '. Сколько ' + t + ' всего?', a: a * b }; }
      if (k === 3) { a = r(2, 6); b = r(2, 6); return { q: (a * b) + ' ' + t + ' разделили поровну, детей: ' + a + ' чел. Сколько получил каждый ребёнок?', a: b }; }
      a = r(12, 38); return { q: 'Книга стоит ' + a + ' шек. Заплатили купюрой 50 шек. Какую сдачу получат?', a: 50 - a };
    },
    place: function (i) {
      var h = r(1, 9), t = r(0, 9), u = r(0, 9), n = 100 * h + 10 * t + u, k = i % 5, s;
      if (k === 0) return { q: h + ' сот., ' + t + ' дес. и ' + u + ' ед. Какое это число?', a: n };
      if (k === 1) return { q: 'Какая цифра десятков в числе ' + n + '?', a: t };
      if (k === 2) { s = r(10, 700); return { q: 'Продолжите ряд: ' + s + ', ' + (s + 10) + ', ' + (s + 20) + ', ...', a: s + 30 }; }
      if (k === 3) return { q: 'Какое число на 100 больше, чем ' + (n > 899 ? n - 100 : n) + '?', a: (n > 899 ? n - 100 : n) + 100 };
      s = r(101, 998); return { q: 'Какое число идёт сразу после ' + s + '?', a: s + 1 };
    },
    frac: function (i) {
      var k = i % 4, n = r(2, 20);
      if (k === 0) return { q: 'Сколько будет половина от ' + (2 * n) + '?', a: n };
      if (k === 1) { n = r(2, 10); return { q: 'Сколько будет четверть от ' + (4 * n) + '?', a: n }; }
      if (k === 2) { n = r(2, 15); return { q: 'Половина группы — это ' + n + ' уч. Сколько учеников во всей группе?', a: 2 * n }; }
      n = r(2, 9); return { q: 'Четверть пирожных на подносе — это ' + n + 'шт. Сколько пирожных на всём подносе?', a: 4 * n };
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
      inp.setAttribute('aria-label', 'Ответ на вопрос ' + (i + 1) + ': ' + id);
      li.appendChild(document.createElement('br')); li.appendChild(inp);
      li.appendChild(el('span', 'g103-blank')); li.appendChild(el('p', 'g103-fb'));
      list.appendChild(li);
      answers.push((i + 1) + ') ' + q.a);
    }
    key.appendChild(el('h3', '', 'Лист ответов'));
    key.appendChild(el('p', '', answers.join('   ·   ')));
  }
  function check() {
    var done = 0, right = 0;
    [].forEach.call(list.children, function (li) {
      var v = li.querySelector('input').value.trim(), f = li.querySelector('.g103-fb');
      if (!v) { f.textContent = ''; f.removeAttribute('data-ok'); return; }
      var ok = Number(v) === Number(li.getAttribute('data-a'));
      done++; if (ok) right++;
      f.setAttribute('data-ok', ok ? '1' : '0'); f.textContent = ok ? 'Верно!' : 'Почти. Попробуйте ещё.';
    });
    score.textContent = done ? 'Верных ответов: ' + right + ' из ' + done + '.' : 'Напишите хотя бы один ответ и нажмите «Проверить».';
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
