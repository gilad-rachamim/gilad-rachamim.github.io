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
      a = r(1000, 6500); b = r(150, 9999 - a); return { pre: vertical(a, b, '+'), label: a + ' más ' + b, a: a + b };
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
      return { pre: vertical(a, b, '×'), label: a + ' por ' + b, a: a * b };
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
      if (k === 0) { a = r(3, 9); b = r(4, 10); c = r(2, a * b - 2); return { q: 'Una biblioteca tiene ' + a + ' estantes, y cada estante tiene ' + b + ' libros. Prestaron ' + c + ' libros. ¿Cuántos libros quedan?', a: a * b - c }; }
      if (k === 1) { a = r(1200, 3500); b = r(150, 900); c = r(100, 700); return { q: 'La caja registradora tenía ' + a + ' shekels. Agregaron ' + b + ' shekels y luego sacaron ' + c + '. ¿Cuánto queda?', a: a + b - c }; }
      if (k === 2) { a = r(3, 8); b = r(3, 9); c = r(2, a - 1); return { q: a * b + ' estudiantes se dividen en partes iguales en ' + a + ' grupos. ¿Cuántos estudiantes hay en ' + c + ' grupos?', a: b * c }; }
      if (k === 3) { a = r(12, 45); b = r(3, 6); c = r(10, 40); return { q: 'Una entrada para el espectáculo cuesta ' + a + ' shekels. Compraron ' + b + ' entradas más un programa por ' + c + ' shekels. ¿Cuánto pagaron?', a: a * b + c }; }
      if (k === 4) { a = r(4, 9); b = r(5, 11); c = r(1, a - 1); return { q: 'Están empacando ' + (a * b + c) + ' huevos en cartones de ' + a + '. ¿Cuántos cartones completos habrá?', a: b }; }
      a = r(250, 900); b = r(40, 200); return { q: 'El domingo, ' + a + ' entradas se vendieron, y el lunes, ' + b + ' menos. ¿Cuántas entradas se vendieron en total en ambos días?', a: 2 * a - b };
    },
    place: function (i) {
      var n = r(1001, 9899), k = i % 4, d;
      if (k === 0) return { q: '¿Cuál es el dígito de las centenas en el número ' + n + '?', a: Math.floor(n / 100) % 10 };
      if (k === 1) return { q: '¿Qué número es 100 unidades mayor que ' + n + '?', a: n + 100 };
      if (k === 2) { d = r(2, 99); return { q: 'Multiplique ' + d + ' por 100.', a: d * 100 }; }
      d = r(1, 9); return { q: d + ' millares, ' + (n % 10) + ' centenas y ' + (n % 7) + ' unidades. ¿Qué número es?', a: d * 1000 + (n % 10) * 100 + (n % 7) };
    },
    frac: function (i) {
      var d = [2, 3, 4, 5, 6, 8, 10][r(0, 6)], n = r(2, 12);
      if (i % 3 === 2) return { q: 'Uno sobre ' + d + ' de un grupo es ' + n + ' niños. ¿Cuántos niños hay en el grupo completo?', a: n * d };
      return { q: '¿Cuál es 1/' + d + ' de ' + n * d + '?', a: n };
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
      var labels = q.two ? ['Porción', 'Resto'] : ['Respuesta'];
      labels.forEach(function (lab) {
        var inp = el('input', 'g73-in');
        inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('dir', 'ltr'); inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('aria-label', lab + ' a la pregunta ' + (i + 1) + ': ' + id);
        inp.placeholder = lab;
        li.appendChild(inp);
      });
      li.appendChild(el('span', 'g104-blank', q.two ? 'Cociente y resto:' : ''));
      li.appendChild(el('p', 'g104-fb'));
      list.appendChild(li);
      answers.push((i + 1) + ') ' + (q.two ? String(q.a).replace(' ', ' resto ') : q.a));
    }
    key.appendChild(el('h3', '', 'Hoja de respuestas'));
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
      f.setAttribute('data-ok', ok ? '1' : '0'); f.textContent = ok ? '¡Correcto!' : 'Todavía no. Verifique de nuevo.';
    });
    score.textContent = done ? 'Respondidas correctamente: ' + right + ' de ' + done + '.' : 'Escriba al menos una respuesta y luego toque Verificar.';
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
