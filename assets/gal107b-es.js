(function () {
  var root = document.querySelector('[data-g107b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var say = function (a, t) { $('[' + a + ']').textContent = t; };
  var press = function (sel, b) { all(sel).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
  var data = $('[data-events]'), events = data ? JSON.parse(data.textContent) : [], next = 0, miss = 0;

  function start() {
    next = 0; miss = 0;
    var pool = $('[data-pool]');
    pool.textContent = '';
    $('[data-order]').textContent = '';
    events.map(function (n, i) { return { n: n, i: i, r: Math.random() }; }).sort(function (a, b) { return a.r - b.r; }).forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'g73-b'; b.textContent = m.n; b.setAttribute('data-n', m.i);
      pool.appendChild(b);
    });
    say('data-game', '¿Qué ocurrió primero?');
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.w !== undefined) { press('[data-w]', b); say('data-status', d.t); }
    else if (d.m !== undefined) { press('[data-m]', b); say('data-term', d.t); }
    else if (d.start !== undefined) { start(); }
    else if (d.n !== undefined) {
      if (+d.n === next) {
        var li = document.createElement('li'); li.textContent = events[next]; $('[data-order]').appendChild(li);
        b.remove(); next++;
        say('data-game', next === events.length ? '¡Muy bien! Ordenó todo. Errores: ' + miss : 'Correcto. ¿Qué ocurrió después?');
      } else { miss++; say('data-game', 'Esa no. Intente de nuevo.'); }
    } else if (d.i !== undefined) {
      var q = b.parentNode, ok = d.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      say('data-score', (ok ? '¡Correcto! ' : 'No es correcto, intente de nuevo. ') + 'Con puntos vocálicos: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' de ' + qs.length);
    }
  });
})();
