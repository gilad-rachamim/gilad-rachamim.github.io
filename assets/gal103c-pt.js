(function () {
  var root = document.querySelector('[data-g103c]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var kind = root.getAttribute('data-g103c');
  function plants() {
    var l = $('[data-light]').value, w = $('[data-water]').value, s = $('[data-size]').value, n = 0;
    all('[data-res] li').forEach(function (li) {
      var ok = li.dataset.l.split(' ').indexOf(l) > -1 && (s === 'big' || li.dataset.s === 'small') && (w === 'any' || li.dataset.w === w);
      li.hidden = !ok;
      if (ok) n++;
    });
    $('[data-status]').textContent = n ? 'Encontradas ' + n + ' plantas adequadas' : 'Não há correspondência exata. Escolha "Não importa" para a rega.';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'Digite um volume entre 0,5 e 3 litros'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' ml de água, 1 a 2 colheres de sopa de ácido cítrico.';
      st = ['Encha com ' + h + ' ml de água, ferva, desligue e tire da tomada.', 'Adicione 1 a 2 colheres de sopa de ácido cítrico e aguarde de 15 a 20 minutos.', 'Despeje e enxágue duas vezes.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' ml de vinagre branco e ' + v + ' ml de água.';
      st = ['Despeje ' + v + ' ml de vinagre branco e ' + v + ' ml de água.', 'Ferva e aguarde até esfriar completamente.', 'Enxágue várias vezes, depois ferva e despeje a água fora 2 a 3 vezes.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' ml de suco de limão e ' + j + ' ml de água.';
      st = ['Despeje ' + j + ' ml de suco de limão e ' + j + ' ml de água.', 'Ferva e deixe por cerca de 30 minutos, até esfriar.', 'Esvazie e enxágue bem.'];
    }
    $('[data-status]').textContent = 'Para uma chaleira de ' + cap + ' litros: ' + sum;
    $('[data-steps]').innerHTML = st.map(function (x) { return '<li>' + x + '</li>'; }).join('');
  }
  function fruit() {
    var v = $('[data-fruit]').value;
    all('[data-f]').forEach(function (d) { d.hidden = v !== 'all' && d.dataset.f !== v; });
  }
  var run = { plants: plants, kettle: kettle, fruit: fruit }[kind];
  root.addEventListener('input', run);
  root.addEventListener('change', run);
  run();
})();
