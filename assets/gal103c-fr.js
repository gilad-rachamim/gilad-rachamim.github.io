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
    $('[data-status]').textContent = n ? 'Trouvé ' + n + ' plantes adaptées' : 'Aucune correspondance exacte. Choisissez « Peu importe » pour l\'arrosage.';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'Saisissez un volume entre 0,5 et 3 litres'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' ml d\'eau, 1 à 2 cuillères à soupe d\'acide citrique.';
      st = ['Remplir avec ' + h + ' ml d\'eau, faire bouillir, éteindre et débrancher.', 'Ajoutez 1 à 2 cuillères à soupe d\'acide citrique et attendez 15 à 20 minutes.', 'Videz et rincez deux fois.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' ml de vinaigre blanc et ' + v + ' ml d\'eau.';
      st = ['Verser ' + v + ' ml de vinaigre blanc et ' + v + ' ml d\'eau.', 'Faire bouillir et attendre qu\'il refroidisse complètement.', 'Rincer plusieurs fois, puis faire bouillir et vider l\'eau fraîche 2 à 3 fois.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' ml de jus de citron et ' + j + ' ml d\'eau.';
      st = ['Verser ' + j + ' ml de jus de citron et ' + j + ' ml d\'eau.', 'Faire bouillir et laisser reposer environ 30 minutes, jusqu\'à refroidissement.', 'Vider et bien rincer.'];
    }
    $('[data-status]').textContent = 'Pour une bouilloire de ' + cap + ' litres : ' + sum;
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
