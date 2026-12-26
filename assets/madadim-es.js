// יומן מדדים: רישום מדידות לפי סוג, רשימה מהחדש לישן, שליחה בווטסאפ. נשמר בטלפון (localStorage). לא מפרש ערכים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('md-form');
  if (!form) return;
  var KEY = 'kelim-madadim';
  // [מפתח, שם, שדות: [מפתח, תווית, מינימום, מקסימום]]
  var TYPES = [
    ['bp', 'Presión arterial', [['a', 'Sistólica', 50, 260], ['b', 'Diastólica', 30, 160], ['p', 'Pulso (opcional)', 30, 220]]],
    ['sug', 'Glucosa', [['a', 'mg/dL', 20, 600]]],
    ['kg', 'Peso', [['a', 'kg', 2, 300]]],
    ['hr', 'Pulso', [['a', 'latidos por minuto', 30, 220]]],
    ['tmp', 'Temperatura', [['a', 'grados', 34, 43]]]
  ];
  var st = { type: 'bp', list: [] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function type() { return TYPES.filter(function (t) { return t[0] === st.type; })[0] || TYPES[0]; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function nowLocal() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function fmt(s) { var d = new Date(s); return d.getDate() + '.' + (d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function val(e) { return e.k === 'bp' ? e.a + '/' + e.b + (e.p ? ' · pulso ' + e.p : '') : String(e.a); }
  function tabs() {
    $('md-type').innerHTML = TYPES.map(function (t) { return '<button type="button" role="tab" data-type="' + t[0] + '" aria-selected="' + (t[0] === st.type) + '">' + t[1] + '</button>'; }).join('');
    var t = type();
    $('md-vals').style.gridTemplateColumns = 'repeat(' + t[2].length + ',1fr)';
    $('md-vals').innerHTML = t[2].map(function (f) { return '<div class="field"><label for="md-' + f[0] + '">' + f[1] + '</label><input id="md-' + f[0] + '" type="number" inputmode="decimal" step="any" min="' + f[2] + '" max="' + f[3] + '" dir="ltr"></div>'; }).join('');
  }
  var text = '';
  function draw() {
    var t = type(), items = st.list.filter(function (e) { return e.k === st.type; }).sort(function (a, b) { return a.w < b.w ? 1 : -1; });
    $('md-h').textContent = t[1] + ' · ' + items.length + ' mediciones';
    $('md-list').innerHTML = items.length ? items.map(function (e) {
      return '<li><span class="v">' + esc(val(e)) + '</span><span>' + fmt(e.w) + (e.n ? '<small>' + esc(e.n) + '</small>' : '') + '</span><button class="x" type="button" data-del="' + e.id + '" aria-label="Eliminar">×</button></li>';
    }).join('') : '<li><span></span><span>Todavía no hay mediciones de: ' + t[1] + '.</span><i></i></li>';
    text = 'Cuaderno de salud – ' + t[1] + '\n\n' + items.map(function (e) { return fmt(e.w) + '  ' + val(e) + (e.n ? ' (' + e.n + ')' : ''); }).join('\n');
    $('md-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  $('md-type').addEventListener('click', function (e) { var b = e.target.closest('[data-type]'); if (!b) return; st.type = b.getAttribute('data-type'); save(); tabs(); draw(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = type(), msg = $('md-msg'), en = { id: 'e' + Date.now(), k: t[0], w: $('md-when').value || nowLocal(), n: $('md-note').value.trim() };
    for (var i = 0; i < t[2].length; i++) {
      var f = t[2][i], raw = $('md-' + f[0]).value, num = parseFloat(raw);
      if (f[0] === 'p' && raw === '') continue;
      if (isNaN(num)) { msg.textContent = 'Falta un número en "' + f[1] + '".'; return; }
      if (num < f[2] || num > f[3]) { msg.textContent = 'El número en "' + f[1] + '" parece poco probable (' + num + '). Conviene revisarlo.'; return; }
      en[f[0]] = num;
    }
    st.list.push(en); save(); draw();
    msg.textContent = 'Guardado ✓ ' + val(en);
    t[2].forEach(function (f) { $('md-' + f[0]).value = ''; }); $('md-note').value = ''; $('md-when').value = nowLocal();
    if (window.toolUsed) window.toolUsed('madadim', { how: 'add', type: t[0] });
  });
  $('md-list').addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]'); if (!d) return;
    if (confirm('¿Eliminar esta medición?')) { var id = d.getAttribute('data-del'); st.list = st.list.filter(function (x) { return x.id !== id; }); save(); draw(); }
  });
  $('md-wa').addEventListener('click', function () { if (window.toolUsed) window.toolUsed('madadim', { how: 'wa' }); });
  $('md-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800); }).catch(function () {});
  });
  // טבלה ריקה להדפסה: עותק עם 24 שורות ישירות תחת body, כדי שיודפס רק הוא
  var sheet;
  function done() { document.body.classList.remove('md-printing'); if (sheet) sheet.remove(); sheet = null; }
  $('md-print').addEventListener('click', function () {
    done();
    var t = $('md-table').cloneNode(true), body = t.tBodies[0];
    t.removeAttribute('id');
    while (body.rows.length < 24) body.appendChild(body.rows[0].cloneNode(true));
    sheet = document.createElement('div');
    sheet.id = 'md-pr';
    sheet.innerHTML = '<h2>Tabla de control de la presión arterial</h2><p>Nombre: ______________________</p>';
    sheet.appendChild(t);
    sheet.insertAdjacentHTML('beforeend', '<p>hakelim.com/kelim/briut/madadim/</p>');
    document.body.appendChild(sheet);
    document.body.classList.add('md-printing');
    if (window.toolUsed) window.toolUsed('madadim', { how: 'print' });
    window.print();
  });
  window.addEventListener('afterprint', done);
  $('md-when').value = nowLocal();
  tabs(); draw();
})();
