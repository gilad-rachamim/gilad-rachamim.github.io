(function () {
  var root = document.querySelector('[data-g107e]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var fmt = function (n, d) { return n.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 3 : d }); };
  var C = 299792.458, start = 0;

  function duration(s) {
    if (s < 60) return fmt(s, s < 1 ? 4 : 1) + ' с';
    if (s >= 31557600) return fmt(s / 31557600, 1) + ' лет';
    var t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), out = [];
    if (h) out.push(h + ' ч');
    out.push(m + ' мин');
    out.push((t % 60) + ' с');
    return out.join(', ');
  }
  function conv() {
    var v = parseFloat($('[data-val]').value), ms = v * parseFloat($('[data-unit]').value);
    $('[data-conv]').textContent = v >= 0 ? fmt(ms) + ' метров в секунду = ' + fmt(ms / 1000, 6) + ' км в секунду = ' + fmt(ms * 3.6, 0) + ' км/ч' +
      (ms > 299792458 ? '. Обратите внимание: это быстрее света в вакууме.' : '') : 'Введите число.';
  }
  function travel(own) {
    var k = parseFloat($('[data-km]').value);
    var km = own && k >= 0 ? k : parseFloat($('[data-dest]').value);
    $('[data-time]').textContent = 'Свет проходит это расстояние за ' + duration(km / C).replace(/\.$/, '') + '.';
  }
  function dist() {
    var s = parseFloat($('[data-sec]').value), t = parseFloat($('[data-temp]').value);
    if (isNaN(t)) t = 20;
    var v = 331.5 + 0.6 * t;
    $('[data-dist]').textContent = s >= 0 ? 'Молния ударила на расстоянии около ' + fmt(s * v / 1000, 1) + ' км (скорость звука: ' + fmt(v, 1) + ' м/с).' : 'Введите число секунд.';
  }

  root.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-val],[data-unit]')) conv();
    else if (t.matches('[data-km]')) travel(true);
    else if (t.matches('[data-dest]')) { $('[data-km]').value = ''; travel(false); }
    else if (t.matches('[data-sec],[data-temp]')) dist();
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-flash')) {
      start = Date.now(); $('[data-bang]').disabled = false;
      $('[data-dist]').textContent = 'Считаем... нажмите, когда услышите гром.';
    } else if (b.hasAttribute('data-bang')) {
      $('[data-sec]').value = ((Date.now() - start) / 1000).toFixed(1); b.disabled = true; dist();
    } else if (b.dataset.i !== undefined) {
      var q = b.parentNode, ok = b.dataset.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Верно! ' : 'Не совсем, попробуйте ещё раз. ') + 'Счёт: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' из ' + qs.length;
    }
  });
})();
