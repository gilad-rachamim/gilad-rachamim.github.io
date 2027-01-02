(function () {
  var root = document.querySelector('[data-g107g]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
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
    $('[data-game]').textContent = 'Что произошло первым? Нажмите на это.';
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.w !== undefined) {
      all('[data-w]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('[data-status]').textContent = d.t;
    } else if (d.start !== undefined) {
      start();
    } else if (d.print !== undefined) {
      window.print();
    } else if (d.n !== undefined) {
      if (+d.n === next) {
        var li = document.createElement('li'); li.textContent = events[next]; $('[data-order]').appendChild(li);
        b.remove(); next++;
        $('[data-game]').textContent = next === events.length ? 'Молодцы! Вы всё расставили. Ошибок: ' + miss : 'Верно. Что было после этого?';
      } else { miss++; $('[data-game]').textContent = 'Пока нет. Попробуйте ещё раз.'; }
    } else if (d.i !== undefined) {
      var q = b.parentNode, ok = d.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Верно! ' : 'Не совсем, попробуйте ещё раз. ') + 'Счёт: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' из ' + qs.length;
    }
  });
})();
