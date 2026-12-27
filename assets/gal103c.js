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
    $('[data-status]').textContent = n ? 'נמצאו ' + n + ' צמחים מתאימים' : 'אין התאמה מדויקת. בחרו "לא משנה" בהשקיה.';
  }
  function kettle() {
    var cap = parseFloat($('[data-cap]').value), m = $('[data-method]').value, st, sum;
    if (!(cap >= 0.5 && cap <= 3)) { $('[data-status]').textContent = 'הקלידו נפח בין 0.5 ל-3 ליטר'; $('[data-steps]').textContent = ''; return; }
    var ml = function (x) { return Math.round(x * 100) * 10; };
    if (m === 'citric') {
      var h = ml(cap / 2);
      sum = h + ' מ"ל מים, 1 עד 2 כפות מלח לימון.';
      st = ['ממלאים ' + h + ' מ"ל מים, מרתיחים, מכבים ומנתקים מהחשמל.', 'מוסיפים 1 עד 2 כפות מלח לימון וממתינים 15 עד 20 דקות.', 'שופכים ושוטפים פעמיים.'];
    } else if (m === 'vinegar') {
      var v = ml(cap * 3 / 8);
      sum = v + ' מ"ל חומץ לבן ו-' + v + ' מ"ל מים.';
      st = ['מוזגים ' + v + ' מ"ל חומץ לבן ו-' + v + ' מ"ל מים.', 'מרתיחים ומחכים שיתקרר לגמרי.', 'שוטפים כמה פעמים, ואז מרתיחים ושופכים מים נקיים 2 עד 3 פעמים.'];
    } else {
      var j = ml(cap / 4);
      sum = j + ' מ"ל מיץ לימון ו-' + j + ' מ"ל מים.';
      st = ['מוזגים ' + j + ' מ"ל מיץ לימון ו-' + j + ' מ"ל מים.', 'מרתיחים ומשאירים כ-30 דקות, עד שמתקרר.', 'מרוקנים ושוטפים היטב.'];
    }
    $('[data-status]').textContent = 'לקומקום ' + cap + ' ליטר: ' + sum;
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
