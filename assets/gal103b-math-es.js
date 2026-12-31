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
  var NAMES = [['Noa', 'lah'], ['iti', 'lo'], ['Tamar', 'lah'], ['Jonatán', 'lo'], ['Michal', 'lah'], ['Ariel', 'lo']];
  var ITEMS = ['calcomanías', 'Gulot', 'estampillas', 'lápices', 'tarjetas'];
  var MAKE = {
    add: function (i) {
      var a, b;
      if (i % 2) { a = r(21, 99); b = r(2, a - 1); return { ex: a + ' - ' + b + ' =', a: a - b }; }
      a = r(11, 80); b = r(3, 100 - a); return { ex: a + ' + ' + b + ' =', a: a + b };
    },
    vert: function (i) {
      var a, b;
      if (i % 2) { a = r(31, 99); b = r(12, a - 5); return { pre: vertical(a, b, '-'), label: a + ' menos ' + b, a: a - b }; }
      a = r(15, 68); b = r(12, 99 - a); return { pre: vertical(a, b, '+'), label: a + ' más ' + b, a: a + b };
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
      if (k === 0) { a = r(20, 55); b = r(8, 40); return { q: 'L' + n[0] + ' Hay ' + a + ' ' + t + ', y agregó ' + n[1] + ' Otro ' + b + '. ¿Cuántos hay ahora?', a: a + b }; }
      if (k === 1) { a = r(40, 90); b = r(8, 35); return { q: 'L' + n[0] + ' tenía ' + a + ' ' + t + ' y regaló ' + b + ' a sus amigos. ¿Cuántos quedan?', a: a - b }; }
      if (k === 2) { a = r(2, 6); b = r(2, 6); return { q: 'Hay ' + a + ' bolsas, y cada bolsa tiene ' + b + ' ' + t + '. ¿Cuántos ' + t + ' hay en total?', a: a * b }; }
      if (k === 3) { a = r(2, 6); b = r(2, 6); return { q: (a * b) + ' ' + t + ' se repartieron en partes iguales entre ' + a + ' niños. ¿Cuántos recibió cada niño?', a: b }; }
      a = r(12, 38); return { q: 'Un libro cuesta ' + a + ' shekels. Pagaron con un billete de 50 shekels. ¿Cuánto vuelto recibirán?', a: 50 - a };
    },
    place: function (i) {
      var h = r(1, 9), t = r(0, 9), u = r(0, 9), n = 100 * h + 10 * t + u, k = i % 5, s;
      if (k === 0) return { q: h + ' centenas, ' + t + ' decenas y ' + u + ' unidades. ¿Qué número es?', a: n };
      if (k === 1) return { q: '¿Cuál es el dígito de las decenas en el número ' + n + '?', a: t };
      if (k === 2) { s = r(10, 700); return { q: 'Continúe la secuencia: ' + s + ', ' + (s + 10) + ', ' + (s + 20) + ', ...', a: s + 30 }; }
      if (k === 3) return { q: '¿Qué número es 100 unidades mayor que ' + (n > 899 ? n - 100 : n) + '?', a: (n > 899 ? n - 100 : n) + 100 };
      s = r(101, 998); return { q: '¿Qué número viene justo después de ' + s + '?', a: s + 1 };
    },
    frac: function (i) {
      var k = i % 4, n = r(2, 20);
      if (k === 0) return { q: '¿Cuánto es la mitad de ' + (2 * n) + '?', a: n };
      if (k === 1) { n = r(2, 10); return { q: '¿Cuánto es la cuarta parte de ' + (4 * n) + '?', a: n }; }
      if (k === 2) { n = r(2, 15); return { q: 'La mitad de un grupo es ' + n + ' estudiantes. ¿Cuántos estudiantes hay en el grupo completo?', a: 2 * n }; }
      n = r(2, 9); return { q: 'La cuarta parte de los pasteles de una bandeja es ' + n + '. ¿Cuántos pasteles hay en la bandeja completa?', a: 4 * n };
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
      inp.setAttribute('aria-label', 'Respuesta a la pregunta ' + (i + 1) + ': ' + id);
      li.appendChild(document.createElement('br')); li.appendChild(inp);
      li.appendChild(el('span', 'g103-blank')); li.appendChild(el('p', 'g103-fb'));
      list.appendChild(li);
      answers.push((i + 1) + ') ' + q.a);
    }
    key.appendChild(el('h3', '', 'Hoja de respuestas'));
    key.appendChild(el('p', '', answers.join('   ·   ')));
  }
  function check() {
    var done = 0, right = 0;
    [].forEach.call(list.children, function (li) {
      var v = li.querySelector('input').value.trim(), f = li.querySelector('.g103-fb');
      if (!v) { f.textContent = ''; f.removeAttribute('data-ok'); return; }
      var ok = Number(v) === Number(li.getAttribute('data-a'));
      done++; if (ok) right++;
      f.setAttribute('data-ok', ok ? '1' : '0'); f.textContent = ok ? '¡Correcto!' : 'Casi. Inténtelo de nuevo.';
    });
    score.textContent = done ? 'Respondidas correctamente: ' + right + ' de ' + done + '.' : 'Escriba al menos una respuesta y luego toque Verificar.';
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
