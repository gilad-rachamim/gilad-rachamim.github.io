(function () {
  var root = document.querySelector('[data-g107e]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var fmt = function (n, d) { return n.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 3 : d }); };
  var C = 299792.458, start = 0;

  function duration(s) {
    if (s < 60) return fmt(s, s < 1 ? 4 : 1) + ' secondes';
    if (s >= 31557600) return fmt(s / 31557600, 1) + ' ans';
    var t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), out = [];
    if (h) out.push(h + ' heures');
    out.push(m + ' minutes');
    out.push((t % 60) + ' secondes');
    return out.join(', ');
  }
  function conv() {
    var v = parseFloat($('[data-val]').value), ms = v * parseFloat($('[data-unit]').value);
    $('[data-conv]').textContent = v >= 0 ? fmt(ms) + ' mètres par seconde = ' + fmt(ms / 1000, 6) + ' km par seconde = ' + fmt(ms * 3.6, 0) + ' km/h' +
      (ms > 299792458 ? '. Remarque : c\'est plus rapide que la lumière dans le vide.' : '') : 'Saisissez un nombre.';
  }
  function travel(own) {
    var k = parseFloat($('[data-km]').value);
    var km = own && k >= 0 ? k : parseFloat($('[data-dest]').value);
    $('[data-time]').textContent = 'La lumière parcourt la distance en ' + duration(km / C) + '.';
  }
  function dist() {
    var s = parseFloat($('[data-sec]').value), t = parseFloat($('[data-temp]').value);
    if (isNaN(t)) t = 20;
    var v = 331.5 + 0.6 * t;
    $('[data-dist]').textContent = s >= 0 ? 'L\'éclair était à environ ' + fmt(s * v / 1000, 1) + ' km (vitesse du son : ' + fmt(v, 1) + ' mètres par seconde).' : 'Saisissez un nombre de secondes.';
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
      $('[data-dist]').textContent = 'Comptage… appuyez quand vous entendez le tonnerre.';
    } else if (b.hasAttribute('data-bang')) {
      $('[data-sec]').value = ((Date.now() - start) / 1000).toFixed(1); b.disabled = true; dist();
    } else if (b.dataset.i !== undefined) {
      var q = b.parentNode, ok = b.dataset.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Correct ! ' : 'Pas tout à fait, réessayez. ') + 'Avec les points voyelles : ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' sur ' + qs.length;
    }
  });
})();
