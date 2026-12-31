(function () {
  var root = document.querySelector('[data-g106c]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var say = function (t) { $('[data-status]').textContent = t; };
  var press = function (sel, b) { all(sel).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
  var data = $('[data-kings]'), kings = data ? JSON.parse(data.textContent) : null, game = [], next = 0, miss = 0;

  function start(k) {
    game = kings[k]; next = 0; miss = 0;
    var mix = game.map(function (n, i) { return { n: n, i: i, r: Math.random() }; }).sort(function (a, b) { return a.r - b.r; });
    var pool = $('[data-pool]');
    pool.textContent = '';
    $('[data-order]').textContent = '';
    mix.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'g73-b'; b.textContent = m.n; b.setAttribute('data-n', m.i);
      pool.appendChild(b);
    });
    say('Quem reinou primeiro? Clique no nome.');
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.v) {
      all('[data-part]').forEach(function (x) { x.classList.toggle('hi', x.getAttribute('data-part') === d.v); });
      press('[data-v]', b); say(d.t);
    } else if (d.s) {
      all('[data-st]').forEach(function (x) {
        if (x.getAttribute('data-st') === d.s) x.removeAttribute('hidden'); else x.setAttribute('hidden', '');
      });
      press('[data-s]', b); say(d.t);
    } else if (d.w !== undefined) {
      press('[data-w]', b); say(d.t);
    } else if (d.k) {
      press('[data-k]', b); start(d.k);
    } else if (d.n !== undefined) {
      if (game[+d.n] === game[next]) {
        var li = document.createElement('li'); li.textContent = game[next]; $('[data-order]').appendChild(li);
        b.remove(); next++;
        say(next === game.length ? 'Muito bem! Você colocou tudo em ordem. Erros: ' + miss : 'Correto. Quem vem depois?');
      } else { miss++; say('Não é esse. Tente de novo.'); }
    } else if (d.i !== undefined) {
      var q = b.parentNode, ok = d.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Correto! ' : 'Não exatamente, tente de novo. ') + 'Com pontos vocálicos: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' de ' + qs.length;
    }
  });
})();
