(function () {
  var root = document.querySelector('[data-g107h]');
  if (!root) return;
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var $ = function (s) { return root.querySelector(s); };
  var say = function (s, t) { $(s).textContent = t; };
  var data = $('[data-pm]'), pm = data ? JSON.parse(data.textContent) : null, next = 0, miss = 0;
  var pick = null, done = 0, wrong = 0;

  function start() {
    next = 0; miss = 0;
    var mix = pm.map(function (n, i) { return { n: n, i: i, r: Math.random() }; }).sort(function (a, b) { return a.r - b.r; });
    $('[data-pool]').textContent = '';
    $('[data-order]').textContent = '';
    mix.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'g73-b'; b.textContent = m.n; b.setAttribute('data-n', m.i);
      $('[data-pool]').appendChild(b);
    });
    say('[data-status]', 'Who came first? Click the name.');
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.t !== undefined) {
      all('[data-t]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      say('[data-status]', d.t);
    } else if (d.m !== undefined) {
      pick = b;
      all('[data-m]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    } else if (d.x !== undefined) {
      if (!pick) { say('[data-score]', 'First click an inventor.'); return; }
      if (pick.dataset.m === d.x) {
        pick.classList.add('ok'); b.classList.add('ok'); pick.disabled = b.disabled = true;
        pick.setAttribute('aria-pressed', 'false'); pick = null; done++;
        say('[data-score]', done === all('[data-m]').length ? 'Well done! All the pairs are correct. Mistakes: ' + wrong : 'Correct! Pairs: ' + done);
      } else { wrong++; say('[data-score]', 'Not a match, try again.'); }
    } else if (d.reset !== undefined) {
      pick = null; done = 0; wrong = 0;
      all('[data-m],[data-x]').forEach(function (x) { x.disabled = false; x.classList.remove('ok'); if (x.dataset.m !== undefined) x.setAttribute('aria-pressed', 'false'); });
      say('[data-score]', 'You haven\'t matched any pairs yet.');
    } else if (d.start !== undefined) {
      start();
    } else if (d.n !== undefined) {
      if (+d.n === next) {
        var li = document.createElement('li'); li.textContent = pm[next]; $('[data-order]').appendChild(li);
        b.remove(); next++;
        say('[data-status]', next === pm.length ? 'Well done! You put everything in order. Mistakes: ' + miss : 'Correct. Who comes after?');
      } else { miss++; say('[data-status]', 'Not that one. Try again.'); }
    }
  });
})();
