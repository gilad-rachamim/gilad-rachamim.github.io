(function () {
  var root = document.querySelector('[data-g107e]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var fmt = function (n, d) { return n.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 3 : d }); };
  var C = 299792.458, start = 0;

  function duration(s) {
    if (s < 60) return fmt(s, s < 1 ? 4 : 1) + ' segundos';
    if (s >= 31557600) return fmt(s / 31557600, 1) + ' anos';
    var t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), out = [];
    if (h) out.push(h + ' horas');
    out.push(m + ' minutos');
    out.push((t % 60) + ' segundos');
    return out.join(', ');
  }
  function conv() {
    var v = parseFloat($('[data-val]').value), ms = v * parseFloat($('[data-unit]').value);
    $('[data-conv]').textContent = v >= 0 ? fmt(ms) + ' metros por segundo = ' + fmt(ms / 1000, 6) + ' km por segundo = ' + fmt(ms * 3.6, 0) + ' km/h' +
      (ms > 299792458 ? '. Observação: isso é mais rápido que a luz no vácuo.' : '') : 'Digite um número.';
  }
  function travel(own) {
    var k = parseFloat($('[data-km]').value);
    var km = own && k >= 0 ? k : parseFloat($('[data-dest]').value);
    $('[data-time]').textContent = 'A luz percorre a distância em ' + duration(km / C) + '.';
  }
  function dist() {
    var s = parseFloat($('[data-sec]').value), t = parseFloat($('[data-temp]').value);
    if (isNaN(t)) t = 20;
    var v = 331.5 + 0.6 * t;
    $('[data-dist]').textContent = s >= 0 ? 'O relâmpago estava a cerca de ' + fmt(s * v / 1000, 1) + ' km de distância (velocidade do som: ' + fmt(v, 1) + ' metros por segundo).' : 'Digite um número de segundos.';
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
      $('[data-dist]').textContent = 'Contando... toque quando ouvir o trovão.';
    } else if (b.hasAttribute('data-bang')) {
      $('[data-sec]').value = ((Date.now() - start) / 1000).toFixed(1); b.disabled = true; dist();
    } else if (b.dataset.i !== undefined) {
      var q = b.parentNode, ok = b.dataset.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Correto! ' : 'Não exatamente, tente de novo. ') + 'Com pontos vocálicos: ' + qs.filter(function (x) { return x.querySelector('.ok'); }).length + ' de ' + qs.length;
    }
  });
})();
