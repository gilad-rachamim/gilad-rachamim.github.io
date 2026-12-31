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
    $('[data-status]').textContent = n ? 'Encontradas ' + n + ' plantas adecuadas' : 'No hay coincidencia exacta. Elija "No importa" para el riego.';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'Ingrese un volumen entre 0,5 y 3 litros'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' ml de agua, de 1 a 2 cucharadas de ácido cítrico.';
      st = ['Llene con ' + h + ' ml de agua, hierva, apague y desenchufe.', 'Agregue de 1 a 2 cucharadas de ácido cítrico y espere de 15 a 20 minutos.', 'Vacíe y enjuague dos veces.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' ml de vinagre blanco y ' + v + ' ml de agua.';
      st = ['Vierta ' + v + ' ml de vinagre blanco y ' + v + ' ml de agua.', 'Hierva y espere hasta que se enfríe por completo.', 'Enjuague varias veces, luego hierva y vacíe el agua fresca 2 o 3 veces.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' ml de jugo de limón y ' + j + ' ml de agua.';
      st = ['Vierta ' + j + ' ml de jugo de limón y ' + j + ' ml de agua.', 'Hierva y deje reposar unos 30 minutos, hasta que se enfríe.', 'Vacíe y enjuague bien.'];
    }
    $('[data-status]').textContent = 'Para una tetera de ' + cap + ' litros: ' + sum;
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
