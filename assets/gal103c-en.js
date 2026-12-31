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
    $('[data-status]').textContent = n ? 'Found ' + n + ' suitable plants' : 'No exact match. Choose "Doesn\'t matter" for watering.';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'Enter a volume between 0.5 and 3 liters'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' ml of water, 1 to 2 tablespoons of citric acid.';
      st = ['Fill with ' + h + ' ml of water, boil, switch off and unplug.', 'Add 1 to 2 tablespoons of citric acid and wait 15 to 20 minutes.', 'Pour out and rinse twice.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' ml of white vinegar and ' + v + ' ml of water.';
      st = ['Pour in ' + v + ' ml of white vinegar and ' + v + ' ml of water.', 'Boil and wait until it cools completely.', 'Rinse several times, then boil and pour out fresh water 2 to 3 times.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' ml of lemon juice and ' + j + ' ml of water.';
      st = ['Pour in ' + j + ' ml of lemon juice and ' + j + ' ml of water.', 'Boil and leave for about 30 minutes, until it cools.', 'Empty and rinse well.'];
    }
    $('[data-status]').textContent = 'For a kettle of ' + cap + ' liters: ' + sum;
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
