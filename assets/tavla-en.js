/* טבלת הוצאות והכנסות: מחשבת, שומרת במכשיר בלבד, מדפיסה ומייצאת CSV */
(function () {
  var KEY = 'hk-tavla-v1';
  var GROUPS = [
    { id: 'in', title: 'Income', rows: ['Net salary', 'Spouse\'s salary', 'Benefits', 'Additional income'] },
    { id: 'fix', title: 'Fixed expenses', rows: ['Rent or mortgage', 'Arnona and building fees', 'Electricity, water and gas', 'Phone and internet', 'Insurance', 'Preschool, school and after-care', 'Loan repayments'] },
    { id: 'var', title: 'Variable expenses', rows: ['Supermarket and groceries', 'Car and transportation', 'Health and medication', 'Clothing and shoes', 'Leisure and entertainment', 'Gifts and tzedakah', 'Miscellaneous'] },
    { id: 'save', title: 'Savings and annual expenses', rows: ['Monthly savings', 'Holidays and events', 'Repairs and annual expenses'] }
  ];
  var DEMO = {
    in: [11800, 7600, 390, 0], fix: [4800, 820, 610, 260, 540, 1900, 1100],
    var: [3200, 1100, 350, 400, 700, 500, 300], save: [800, 500, 400]
  };

  var root = document.getElementById('tv'), box = document.getElementById('tv-groups');
  if (!root || !box) return;
  var monthEl = document.getElementById('tv-month'), printBox = document.getElementById('tv-print');
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  var now = new Date();
  monthEl.value = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2);
  var month = monthEl.value, data;

  function fresh() {
    var d = {};
    GROUPS.forEach(function (g) { d[g.id] = g.rows.map(function (n) { return { n: n, p: '', a: '' }; }); });
    return d;
  }
  function load() { data = store[month] ? JSON.parse(JSON.stringify(store[month])) : fresh(); }
  function save() {
    store[month] = data;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { msg('Your browser doesn\'t allow saving. The table works, but it will be erased when you close it.'); }
  }
  function num(v) { var x = parseFloat(String(v).replace(/[^\d.\-]/g, '')); return isFinite(x) ? x : 0; }
  function money(x) { return Math.round(x).toLocaleString('en-US') + ' ₪'; }
  function val(r) { return r.a !== '' ? num(r.a) : num(r.p); }
  function sum(rows, f) { return rows.reduce(function (s, r) { return s + f(r); }, 0); }
  function msg(t) { document.getElementById('tv-msg').textContent = t; }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  function totals() {
    GROUPS.forEach(function (g) {
      document.getElementById('tv-t-' + g.id).textContent =
        'Planned ' + money(sum(data[g.id], function (r) { return num(r.p); })) + ' · In total ' + money(sum(data[g.id], val));
    });
    var inc = sum(data.in, val), out = sum(data.fix, val) + sum(data.var, val) + sum(data.save, val), left = inc - out;
    document.getElementById('tv-in').textContent = money(inc);
    document.getElementById('tv-out').textContent = money(out);
    document.getElementById('tv-left').textContent = money(Math.abs(left));
    document.getElementById('tv-left-t').textContent = left < 0 ? 'Short' : 'Left';
    root.classList.toggle('tv-neg', left < 0);
  }

  function row(g, r, i) {
    var li = el('li', { 'class': 'tv-row' });
    var name = el('input', { type: 'text', 'class': 'tv-n', value: r.n, 'aria-label': 'Item name, ' + g.title + ' ' + (i + 1), maxlength: '40' });
    name.addEventListener('input', function () { r.n = name.value; save(); });
    li.appendChild(name);
    [['p', 'Planned'], ['a', 'Actual']].forEach(function (c) {
      var lab = el('label', {}, c[1]);
      var inp = el('input', { type: 'text', inputmode: 'decimal', value: r[c[0]], 'aria-label': c[1] + ': ' + (r.n || g.title + ' ' + (i + 1)) });
      inp.addEventListener('input', function () { r[c[0]] = inp.value.trim(); save(); totals(); });
      lab.appendChild(inp);
      li.appendChild(lab);
    });
    var del = el('button', { type: 'button', 'class': 'tv-del', 'aria-label': 'Delete the row ' + (r.n || i + 1) }, '×');
    del.addEventListener('click', function () { data[g.id].splice(i, 1); save(); render(); });
    li.appendChild(del);
    return li;
  }

  function render() {
    box.textContent = '';
    GROUPS.forEach(function (g) {
      var sec = el('section', { 'class': 'tv-group', 'aria-label': g.title });
      sec.appendChild(el('h2', {}, g.title));
      var ul = el('ul');
      data[g.id].forEach(function (r, i) { ul.appendChild(row(g, r, i)); });
      sec.appendChild(ul);
      var add = el('button', { type: 'button', 'class': 'btn btn-line btn-sm no-print' }, '+ Add line');
      add.addEventListener('click', function () {
        data[g.id].push({ n: '', p: '', a: '' }); save(); render();
        var all = box.querySelectorAll('.tv-group')[GROUPS.indexOf(g)].querySelectorAll('.tv-n');
        all[all.length - 1].focus();
      });
      sec.appendChild(add);
      sec.appendChild(el('p', { 'class': 'tv-tot', id: 'tv-t-' + g.id }));
      box.appendChild(sec);
    });
    totals();
  }

  function buildPrint(blank) {
    printBox.textContent = '';
    var t = el('table');
    var cap = el('caption', {}, 'Expense and income table · ' + (blank ? 'Month: ________' : month.split('-').reverse().join('/')));
    t.appendChild(cap);
    var head = el('tr');
    ['Section', 'Planned', 'Actual'].forEach(function (h) { head.appendChild(el('th', { scope: 'col' }, h)); });
    t.appendChild(head);
    function tr(cells, cls) {
      var e = el('tr', cls ? { 'class': cls } : {});
      cells.forEach(function (c) { e.appendChild(el('td', {}, c)); });
      t.appendChild(e);
    }
    GROUPS.forEach(function (g) {
      var h = el('tr', { 'class': 'tv-ph' });
      h.appendChild(el('th', { colspan: '3', scope: 'colgroup' }, g.title));
      t.appendChild(h);
      data[g.id].forEach(function (r) { tr([r.n, blank ? '' : r.p, blank ? '' : r.a]); });
      if (blank) tr(['', '', '']);
      tr(['Total ' + g.title,
        blank ? '' : money(sum(data[g.id], function (r) { return num(r.p); })),
        blank ? '' : money(sum(data[g.id], val))], 'tv-ps');
    });
    var inc = sum(data.in, val), out = sum(data.fix, val) + sum(data.var, val) + sum(data.save, val);
    tr([!blank && inc < out ? 'Short at month\'s end' : 'Left at month\'s end', '', blank ? '' : money(Math.abs(inc - out))], 'tv-ps');
    printBox.appendChild(t);
    printBox.appendChild(el('p', {}, 'hakelim.com/kesef/tavlat-hotzaot · Gilad Rachamim\'s tools project'));
  }

  function csv() {
    function cell(v) {
      v = String(v);
      if (/^[=+\-@\t]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    }
    var lines = [['Part', 'Section', 'Planned', 'Actual'].map(cell).join(',')];
    GROUPS.forEach(function (g) {
      data[g.id].forEach(function (r) {
        lines.push([cell(g.title), cell(r.n), r.p === '' ? '' : num(r.p), r.a === '' ? '' : num(r.a)].join(','));
      });
    });
    var a = el('a', { download: 'tavlat-hotzaot-' + month + '.csv' });
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function filled() {
    return GROUPS.some(function (g) { return data[g.id].some(function (r) { return r.p !== '' || r.a !== ''; }); });
  }

  var blankPrint = false;
  window.addEventListener('beforeprint', function () { buildPrint(blankPrint); });
  window.addEventListener('afterprint', function () { blankPrint = false; });

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tv]');
    if (!b) return;
    var a = b.getAttribute('data-tv');
    if (a === 'print' || a === 'blank') { blankPrint = a === 'blank'; buildPrint(blankPrint); window.print(); }
    else if (a === 'csv') csv();
    else if (a === 'clear') {
      if (!confirm('Delete this month\'s amounts and rows?')) return;
      delete store[month]; data = fresh(); save(); render(); msg('The month was cleared.');
    } else if (a === 'demo') {
      if (filled() && !confirm('Replace what you wrote with the example?')) return;
      data = fresh();
      GROUPS.forEach(function (g) { data[g.id].forEach(function (r, i) { if (DEMO[g.id][i]) r.p = String(DEMO[g.id][i]); }); });
      data.var[0].a = '3450';
      save(); render(); msg('This is an example. Change the amounts to your own.');
    } else if (a === 'copy') {
      var p = month.split('-'), y = +p[0], m = +p[1] - 1;
      if (!m) { m = 12; y--; }
      var prev = y + '-' + ('0' + m).slice(-2);
      if (!store[prev]) { msg('There is no saved data for the previous month.'); return; }
      if (filled() && !confirm('Replace this month with the previous month\'s items and plan?')) return;
      data = JSON.parse(JSON.stringify(store[prev]));
      GROUPS.forEach(function (g) { data[g.id].forEach(function (r) { r.a = ''; }); });
      save(); render(); msg('The items and plan were copied. The "Actual" column is empty.');
    }
    if (window.gtag) window.gtag('event', 'tool_use', { tool: 'tavlat_hotzaot', action: a });
  });
  monthEl.addEventListener('change', function () { if (!monthEl.value) return; month = monthEl.value; load(); render(); });

  load();
  render();
})();
