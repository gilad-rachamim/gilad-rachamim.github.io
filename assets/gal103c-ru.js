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
    $('[data-status]').textContent = n ? 'Подходящих растений: ' + n + ' шт.' : 'Точного совпадения нет. Выберите в поливе «Неважно».';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'Введите объём от 0,5 до 3 литров'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' мл воды, 1–2 столовые ложки лимонной кислоты.';
      st = ['Налейте ' + h + ' мл воды, вскипятите, выключите и отключите от сети.', 'Добавьте 1–2 столовые ложки лимонной кислоты и подождите 15–20 минут.', 'Вылейте и сполосните два раза.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' мл белого уксуса и ' + v + ' мл воды.';
      st = ['Влейте ' + v + ' мл белого уксуса и ' + v + ' мл воды.', 'Вскипятите и дайте полностью остыть.', 'Несколько раз сполосните, затем 2–3 раза вскипятите чистую воду и вылейте её.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' мл лимонного сока и ' + j + ' мл воды.';
      st = ['Влейте ' + j + ' мл лимонного сока и ' + j + ' мл воды.', 'Вскипятите и оставьте примерно на 30 минут, пока не остынет.', 'Вылейте и хорошо сполосните.'];
    }
    $('[data-status]').textContent = 'Для чайника ' + cap + ' л: ' + sum;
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
