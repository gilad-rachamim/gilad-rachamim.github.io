(function () {
  'use strict';
  var root = document.querySelector('[data-g106a]');
  if (!root) return;
  var q = function (s, r) { return (r || root).querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  function pressed(list, b) { list.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }

  var pb = q('[data-print]');
  if (pb) pb.addEventListener('click', function () {
    var closed = qa('details:not([open])');
    closed.forEach(function (d) { d.open = true; });
    document.body.classList.add('g106a-printing');
    window.print();
    closed.forEach(function (d) { d.open = false; });
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('g106a-printing'); });

  var box = q('[data-quiz]');
  if (box) {
    var items = JSON.parse(q('[data-items]', box).textContent), i = 0, right = 0, done = 0;
    var opts = q('[data-opts]', box), msg = q('[data-msg]', box), next = q('[data-next]', box);
    var show = function () {
      var it = items[i];
      q('[data-qt]', box).textContent = it[0];
      msg.textContent = '';
      opts.textContent = '';
      var order = it[1].map(function (t, k) { return [Math.random(), t, k]; }).sort(function (a, b) { return a[0] - b[0]; });
      var answered = false;
      order.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'g73-b';
        b.textContent = o[1];
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          done++;
          if (o[2] === it[2]) { right++; msg.textContent = 'Correct !'; }
          else msg.textContent = 'Non. La réponse : ' + it[1][it[2]];
          q('[data-score]', box).textContent = 'Vous avez répondu correctement le ' + right + ' sur ' + done;
        });
        opts.appendChild(b);
      });
    };
    next.addEventListener('click', function () { i = (i + 1) % items.length; show(); });
    show();
  }

  var x = q('[data-x]');
  if (x) {
    var moon = q('[data-moon]'), state = q('[data-state]'), far = false, bs = qa('[data-far]');
    var draw = function () {
      var v = Number(x.value), r = far ? 44 : 51, d = Math.abs(v);
      moon.setAttribute('cx', 150 + v);
      moon.setAttribute('r', r);
      var t = d >= 50 + r ? 'Pas d\'éclipse' : d > 4 ? 'Éclipse partielle' : far ? 'Éclipse annulaire' : 'Éclipse totale';
      if (state.textContent !== t) state.textContent = t;
      root.classList.toggle('g106a-total', t === 'Éclipse totale');
    };
    x.addEventListener('input', draw);
    bs.forEach(function (b) { b.addEventListener('click', function () { far = b.getAttribute('data-far') === '1'; pressed(bs, b); draw(); }); });
    draw();
  }

  var days = qa('[data-day]');
  days.forEach(function (b) {
    b.addEventListener('click', function () {
      pressed(days, b);
      qa('[data-d]').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-d') === b.getAttribute('data-day')); });
    });
  });

  var fs = qa('[data-f]');
  fs.forEach(function (b) {
    b.addEventListener('click', function () {
      pressed(fs, b);
      var f = b.getAttribute('data-f');
      qa('[data-r]').forEach(function (tr) { tr.hidden = f !== '' && tr.getAttribute('data-r') !== f; });
    });
  });
})();
