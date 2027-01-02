(function () {
  var root = document.querySelector('[data-g107a]');
  if (!root) return;
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  window.addEventListener('afterprint', function () { document.body.classList.remove('g107a-print'); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.w !== undefined) {
      all('[data-w]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      root.querySelector('[data-status]').textContent = d.t;
    } else if (d.f !== undefined) {
      all('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      all('[data-w]').forEach(function (x) { x.hidden = d.f !== 'all' && x.dataset.g !== d.f; });
    } else if (d.print !== undefined) {
      document.body.classList.add('g107a-print');
      window.print();
    } else if (d.i !== undefined) {
      var q = b.parentNode, ok = d.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      root.querySelector('[data-score]').textContent = (ok ? 'Correcto. ' : 'No es correcto, intente de nuevo. ') + 'Con puntos vocálicos: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' de ' + qs.length;
    }
  });
})();
