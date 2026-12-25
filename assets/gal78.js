(function () {
  var root = document.querySelector('[data-g73]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var KEY = 'g78-' + location.pathname;
  var status = function (t) { $('[data-status]').textContent = t; };
  var own = $('[data-g78-own]'), input = $('[data-g78-add]');
  var items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} };
  var all = function () { return [].slice.call(root.querySelectorAll('.g73-checks input')); };
  var count = function () {
    var b = all(), c = b.filter(function (x) { return x.checked; }).length;
    status('יש בבית ' + c + ' מתוך ' + b.length + ' פריטים.');
  };
  var draw = function () {
    own.textContent = '';
    items.forEach(function (it) {
      var li = document.createElement('li'), lab = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span');
      c.type = 'checkbox';
      c.checked = !!it.d;
      c.addEventListener('change', function () { it.d = c.checked ? 1 : 0; save(); count(); });
      s.textContent = it.t;
      lab.appendChild(c);
      lab.appendChild(s);
      li.appendChild(lab);
      own.appendChild(li);
    });
  };
  var add = function () {
    var t = input.value.trim();
    if (!t) return status('כתבו שם של פריט.');
    items.push({ t: t, d: 0 });
    input.value = '';
    save();
    draw();
    count();
  };
  $('[data-g78-plus]').addEventListener('click', add);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  $('[data-g78-copy]').addEventListener('click', function () {
    var left = all().filter(function (x) { return !x.checked; }).map(function (x) { return x.parentNode.textContent.trim(); });
    if (!left.length) return status('הכול כבר בבית.');
    var fail = function () { status('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText('רשימת קניות לפסח:\n' + left.join('\n')).then(function () { status('הועתקו ' + left.length + ' פריטים.'); }, fail);
  });
  $('[data-g73-reset]').addEventListener('click', function () {
    items.forEach(function (it) { it.d = 0; });
    save();
    draw();
    count();
  });
  root.addEventListener('change', count);
  draw();
  count();
})();
