(function () {
  var root = document.querySelector('.g54');
  if (!root) return;
  var q = root.querySelector('[data-g54-q]');
  // minúsculas y sin acentos, para que "brocoli" encuentre "Brócoli"
  function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  if (q) {
    var rows = [].slice.call(root.querySelectorAll('tr[data-g54-name]'));
    var none = root.querySelector('[data-g54-none]');
    q.addEventListener('input', function () {
      var v = fold(q.value.trim()), n = 0;
      rows.forEach(function (r) {
        var hit = !v || fold(r.getAttribute('data-g54-name')).indexOf(v) > -1;
        r.hidden = !hit;
        if (hit) n++;
      });
      none.hidden = n > 0;
    });
  }
  var opts = [].slice.call(root.querySelectorAll('[data-g54-opt]'));
  opts.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-g54-opt');
      opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      [].forEach.call(root.querySelectorAll('[data-g54-case]'), function (d) { d.hidden = d.getAttribute('data-g54-case') !== k; });
    });
  });
})();
