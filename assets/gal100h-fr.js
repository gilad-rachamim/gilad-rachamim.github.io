// גל 100h: בחירה, הדפסה, אותיות באנגלית ומתכון בועות
(function () {
  var box = document.querySelector('[data-g73="gal100h"]');
  if (!box) return;
  var picks = {};

  function val(key) { var s = box.querySelector('[data-h-pick="' + key + '"]'); return s ? s.value : ''; }

  function apply() {
    box.querySelectorAll('[data-h-show]').forEach(function (el) {
      var kv = el.getAttribute('data-h-show').split(':');
      el.hidden = val(kv[0]) !== kv[1];
    });
  }

  var grid = box.querySelector('[data-h-grid]');
  var cell = grid && grid.firstElementChild.cloneNode(true);
  function flags() {
    if (!grid) return;
    var n = Number(val('n')) || 1;
    grid.textContent = '';
    grid.setAttribute('data-n', n);
    for (var i = 0; i < n; i++) grid.appendChild(cell.cloneNode(true));
  }

  var sheet = box.querySelector('[data-h-abc]');
  var tmpl = sheet && sheet.querySelector('svg').cloneNode(true);
  function row(txt) {
    var s = tmpl.cloneNode(true);
    s.setAttribute('aria-label', txt);
    s.querySelectorAll('text').forEach(function (t) { t.textContent = txt; });
    return s;
  }
  function abc() {
    if (!sheet) return;
    var name = box.querySelector('[data-h-name]').value.replace(/[^A-Za-z]/g, '');
    var mode = val('case'), i;
    sheet.textContent = '';
    if (name) {
      for (i = 0; i < 10; i++) sheet.appendChild(row(name));
      return;
    }
    for (i = 0; i < 26; i++) {
      var u = String.fromCharCode(65 + i), l = u.toLowerCase();
      sheet.appendChild(row(mode === 'up' ? u : mode === 'low' ? l : u + ' ' + l));
    }
  }

  var list = box.querySelector('[data-h-recipe]');
  function spoons(n) { return n === 1 ? '1 cuillère à soupe' : n + ' cuillères à soupe'; }
  function recipe() {
    if (!list) return;
    var cups = Math.min(20, Math.max(1, Math.round(Number(box.querySelector('[data-h-cups]').value) || 1)));
    var big = val('kind') === 'big', sweet = val('sweet');
    var lines = ['Eau : ' + (cups === 1 ? '1 tasse' : cups + ' tasses'), 'Liquide vaisselle : ' + spoons(cups * (big ? 3 : 2))];
    if (sweet === 'gly') lines.push('Glycérine : ' + spoons(cups));
    if (sweet === 'sug') lines.push('Sucre : ' + spoons(cups) + ', dissoudre complètement dans l\'eau');
    if (sweet === 'none') lines.push('Sans additif : les bulles éclateront plus vite');
    lines.push(big ? 'Temps de repos : une nuit entière' : 'Temps de repos : au moins une heure');
    list.textContent = '';
    lines.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
  }

  box.addEventListener('change', function (ev) {
    var key = ev.target.getAttribute('data-h-pick');
    if (key === 'n') flags();
    apply();
    if (key === 'case') abc();
    recipe();
  });
  box.addEventListener('input', function (ev) {
    if (ev.target.hasAttribute('data-h-name')) abc();
    if (ev.target.hasAttribute('data-h-cups')) recipe();
  });
  box.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-h-print]')) window.print();
  });
  // דפדפן שמשחזר בחירות אחרי רענון
  flags(); apply(); abc(); recipe();
})();
