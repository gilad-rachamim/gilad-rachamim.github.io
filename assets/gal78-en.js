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
    status('Already at home: ' + c + ' of ' + b.length + ' items.');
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
    if (!t) return status('Enter an item name.');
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
    if (!left.length) return status('You already have everything at home.');
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText('Passover shopping list:\n' + left.join('\n')).then(function () { status('Copied ' + left.length + ' items.'); }, fail);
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
