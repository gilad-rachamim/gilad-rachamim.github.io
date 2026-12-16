(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('hz-form')) return;
  var KEY = 'kelim-tiyulim-hotzaot-fr', TOOL = 'tiyulim_hotzaot';
  var st = { demo: 1, title: 'Week-end dans le Nord', people: [{ id: 'p1', name: 'Ori' }, { id: 'p2', name: 'Noam' }, { id: 'p3', name: 'Tal' }, { id: 'p4', name: 'Yaël' }], ex: [
    { id: 'e1', what: 'Le gîte', amt: '2400', payer: 'p1', among: [] },
    { id: 'e2', what: 'Essence', amt: '360', payer: 'p2', among: [] },
    { id: 'e3', what: 'Courses au supermarché', amt: '520', payer: 'p3', among: [] },
    { id: 'e4', what: 'Dîner au restaurant', amt: '480', payer: 'p4', among: ['p1', 'p2', 'p4'] }
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.people) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('hz-demo').hidden = true; } }
  function num(v) { var n = parseFloat(String(v || '').replace(/\s/g, '').replace(/^([^.]*),(\d{1,2})(₪?)$/, '$1.$2$3').replace(/[^\d.]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function money(a) { var r = Math.round(a * 100) / 100; return r.toLocaleString('fr-FR', { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0₪'; }
  function name(id) { for (var i = 0; i < st.people.length; i++) if (st.people[i].id === id) return st.people[i].name || 'Sans nom'; return '?'; }
  function drawPeople() {
    $('hz-people').innerHTML = st.people.map(function (p) {
      return '<div class="ty-pp" data-id="' + p.id + '"><input type="text" data-f="name" maxlength="30" value="' + esc(p.name) + '" placeholder="Nom" aria-label="Nom"><button class="ty-mini" type="button" data-del="1" aria-label="Supprimer">✕</button></div>';
    }).join('');
  }
  function drawEx() {
    var opts = function (sel) { return st.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name || 'Sans nom') + '</option>'; }).join(''); };
    $('hz-list').innerHTML = st.ex.length ? st.ex.map(function (x) {
      var all = !x.among || !x.among.length;
      return '<div class="ty-ex" data-id="' + x.id + '"><input type="text" data-f="what" maxlength="50" value="' + esc(x.what) + '" placeholder="Quoi" aria-label="Quoi">' +
        '<input type="number" inputmode="decimal" min="0" step="any" data-f="amt" value="' + esc(x.amt) + '" placeholder="Montant ₪" aria-label="Montant">' +
        '<label class="full" style="color:var(--muted);font-size:.9rem">Qui a payé <select data-f="payer" aria-label="Qui a payé">' + opts(x.payer) + '</select></label>' +
        '<div class="who full"><span>Partagé entre :</span>' + st.people.map(function (p) {
          return '<label><input type="checkbox" data-am="' + p.id + '"' + (all || x.among.indexOf(p.id) > -1 ? ' checked' : '') + '>' + esc(p.name || 'Sans nom') + '</label>';
        }).join('') + '</div>' +
        '<div class="acts"><button class="ty-mini" type="button" data-del="1">Supprimer</button></div></div>';
    }).join('') : '<p class="ty-empty">Pas encore de dépenses. Ajoutez la première.</p>';
  }
  var text = '';
  function calc() {
    var bal = {}, total = 0;
    st.people.forEach(function (p) { bal[p.id] = 0; });
    st.ex.forEach(function (x) {
      var a = num(x.amt); if (!a || bal[x.payer] == null) return;
      var who = (x.among && x.among.length ? x.among : st.people.map(function (p) { return p.id; })).filter(function (id) { return bal[id] != null; });
      if (!who.length) return;
      total += a; bal[x.payer] += a;
      who.forEach(function (id) { bal[id] -= a / who.length; });
    });
    var cr = [], dr = [], tr = [];
    Object.keys(bal).forEach(function (id) { var v = Math.round(bal[id] * 100) / 100; if (v > 0.009) cr.push([id, v]); else if (v < -0.009) dr.push([id, -v]); });
    while (cr.length && dr.length) {
      cr.sort(function (a, b) { return b[1] - a[1]; }); dr.sort(function (a, b) { return b[1] - a[1]; });
      var m = Math.min(cr[0][1], dr[0][1]);
      tr.push([dr[0][0], cr[0][0], Math.round(m * 100) / 100]);
      cr[0][1] -= m; dr[0][1] -= m;
      if (cr[0][1] < 0.01) cr.shift();
      if (dr[0][1] < 0.01) dr.shift();
    }
    return { bal: bal, total: total, tr: tr };
  }
  function drawRes() {
    $('hz-demo').hidden = !st.demo;
    var r = calc(), n = st.people.length;
    $('hz-sum').innerHTML = '<span>Total <b>' + money(r.total) + '</b></span><span><b>' + n + '</b> amis</span><span><b>' + r.tr.length + '</b> ' + (r.tr.length > 1 ? 'virements' : 'virement') + '</span>';
    $('hz-tr').innerHTML = r.tr.length ? r.tr.map(function (t) { return '<div><span>' + esc(name(t[0])) + ' → ' + esc(name(t[1])) + '</span><b>' + money(t[2]) + '</b></div>'; }).join('') : '<p class="ty-empty" style="padding:0">' + (r.total ? 'Tout est équilibré, personne n’a rien à verser.' : 'Ajoutez des dépenses et vous verrez ici qui rembourse qui.') + '</p>';
    $('hz-bal').innerHTML = st.people.map(function (p) {
      var v = Math.round((r.bal[p.id] || 0) * 100) / 100;
      return '<span><span>' + esc(p.name || 'Sans nom') + '</span><b class="' + (v > 0 ? 'p' : v < 0 ? 'm' : '') + '">' + (v > 0 ? '+' : v < 0 ? '−' : '') + money(Math.abs(v)) + '</b></span>';
    }).join('');
    var title = st.title || 'Partage des dépenses';
    text = '*' + title + '* – partage des dépenses\n\n' +
      st.ex.filter(function (x) { return num(x.amt); }).map(function (x) { return '▫️ ' + (x.what || 'Dépense') + ' : ' + money(num(x.amt)) + ' (payé par ' + name(x.payer) + (x.among && x.among.length ? ', partagé entre ' + x.among.map(name).join(', ') : '') + ')'; }).join('\n') +
      '\n\nTotal : ' + money(r.total) + '\n\n*Qui rembourse qui*\n' +
      (r.tr.length ? r.tr.map(function (t) { return '💸 ' + name(t[0]) + ' → ' + name(t[1]) + ' : ' + money(t[2]); }).join('\n') : 'Tout est équilibré ✓') +
      '\n\nCalculé avec un outil gratuit : ' + location.origin + location.pathname;
    $('hz-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function draw() { drawPeople(); drawEx(); drawRes(); }
  $('hz-title').value = st.title || '';
  $('hz-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); drawRes(); });
  $('hz-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('hz-people').addEventListener('input', function (e) {
    var row = e.target.closest('[data-id]'); if (!row) return;
    var id = row.getAttribute('data-id');
    st.people.forEach(function (p) { if (p.id === id) p.name = e.target.value; });
    undemo(); save(); drawRes();
  });
  $('hz-people').addEventListener('change', function () { drawEx(); });
  $('hz-people').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'), row = e.target.closest('[data-id]'); if (!b || !row) return;
    var id = row.getAttribute('data-id');
    if (st.ex.some(function (x) { return x.payer === id; }) && !confirm('Il y a des dépenses payées par ' + name(id) + '. Les supprimer aussi ?')) return;
    st.people = st.people.filter(function (p) { return p.id !== id; });
    st.ex = st.ex.filter(function (x) { return x.payer !== id; });
    st.ex.forEach(function (x) { if (x.among) x.among = x.among.filter(function (a) { return a !== id; }); });
    undemo(); save(); draw();
  });
  $('hz-padd').addEventListener('click', function () {
    var id = 'p' + Date.now();
    st.people.push({ id: id, name: '' }); undemo(); save(); draw();
    var el = document.querySelector('#hz-people [data-id="' + id + '"] input'); if (el) el.focus();
  });
  var box = $('hz-list');
  box.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-f'), row = e.target.closest('[data-id]'); if (!f || !row) return;
    var id = row.getAttribute('data-id');
    st.ex.forEach(function (x) { if (x.id === id) x[f] = e.target.value; });
    undemo(); save(); drawRes();
  });
  box.addEventListener('change', function (e) {
    var am = e.target.getAttribute('data-am'), row = e.target.closest('[data-id]'); if (!row) return;
    var id = row.getAttribute('data-id');
    if (e.target.getAttribute('data-f') === 'payer') { st.ex.forEach(function (x) { if (x.id === id) x.payer = e.target.value; }); }
    else if (am) {
      var ids = [].map.call(row.querySelectorAll('[data-am]:checked'), function (c) { return c.getAttribute('data-am'); });
      if (!ids.length) { e.target.checked = true; return; }
      st.ex.forEach(function (x) { if (x.id === id) x.among = ids.length === st.people.length ? [] : ids; });
    } else return;
    undemo(); save(); drawRes();
  });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'), row = e.target.closest('[data-id]'); if (!b || !row) return;
    var id = row.getAttribute('data-id');
    st.ex = st.ex.filter(function (x) { return x.id !== id; }); undemo(); save(); draw();
  });
  $('hz-add').addEventListener('click', function () {
    if (!st.people.length) { $('hz-msg').textContent = 'Ajoutez d’abord les amis.'; return; }
    $('hz-msg').textContent = '';
    var id = 'e' + Date.now();
    st.ex.push({ id: id, what: '', amt: '', payer: st.people[0].id, among: [] }); undemo(); save(); draw();
    var el = document.querySelector('#hz-list [data-id="' + id + '"] [data-f="what"]'); if (el) el.focus();
    used('add');
  });
  $('hz-demo-x').addEventListener('click', function () { st = { demo: 0, title: '', people: [{ id: 'p1', name: '' }, { id: 'p2', name: '' }], ex: [] }; $('hz-title').value = ''; save(); draw(); });
  $('hz-wa').addEventListener('click', function () { used('wa'); });
  $('hz-copy').addEventListener('click', function () {
    var b = this; used('copy');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1800); }).catch(function () {});
  });
  draw();
})();
