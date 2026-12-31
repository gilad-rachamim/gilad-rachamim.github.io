// מסלול אישי להעברת בעלות: רק השלבים שמתאימים למצב. נשמר בטלפון.
(function () {
  'use strict';
  var box = document.getElementById('bl');
  if (!box) return;
  var C = JSON.parse(document.getElementById('bl-data').textContent), KEY = 'rechev-baalut', used = 0;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  var TX = {
    he: { of: ' de ', done: ' pasos completados', head: '*Transferencia de titularidad del vehículo – nuestros pasos*\n', tool: 'rechev_baalut' },
    en: { of: ' of ', done: ' steps done', head: '*Car ownership transfer – our steps*\n', tool: 'rechev_baalut_en' },
    fr: { of: ' sur ', done: ' étapes faites', head: '*Changement de propriétaire – nos étapes*\n', tool: 'rechev_baalut_fr' },
    ru: { of: ' из ', done: ' шагов выполнено', head: '*Переоформление машины – наши шаги*\n', tool: 'rechev_baalut_ru' }
  };
  var T = TX[LG] || TX.he;
  var st = { a: {}, on: {} };
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) st = { a: s.a || {}, on: s.on || {} }; } catch (e) {}
  C.q.forEach(function (q) { if (!st.a[q[0]]) st.a[q[0]] = q[2][0][0]; });
  function steps() {
    return C.steps.filter(function (x) { var w = x[3]; return !w || Object.keys(w).every(function (k) { return st.a[k] === w[k]; }); });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function draw() {
    var list = steps(), n = list.filter(function (x) { return st.on[x[0]]; }).length;
    box.innerHTML = C.q.map(function (q) {
      return '<p><b>' + q[1] + '</b></p><div class="bl-q" role="group" aria-label="' + q[1] + '">' + q[2].map(function (o) {
        return '<button type="button" class="btn btn-line btn-sm" data-q="' + q[0] + '" data-v="' + o[0] + '" aria-pressed="' + (st.a[q[0]] === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    }).join('') + '<p class="rb-msg">' + n + T.of + list.length + T.done + '</p><ol class="bl">' + list.map(function (x) {
      return '<li><label><input type="checkbox" data-id="' + x[0] + '"' + (st.on[x[0]] ? ' checked' : '') + '><span>' + x[1] + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ol>';
    var t = T.head + list.map(function (x) { return (st.on[x[0]] ? '✅ ' : '▫️ ') + x[1]; }).join('\n') + '\n\n' + location.origin + location.pathname;
    document.getElementById('bl-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
  }
  function use(how) { if (window.toolUsed) window.toolUsed(T.tool, { how: how }); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    st.a[b.getAttribute('data-q')] = b.getAttribute('data-v'); save(); draw();
    var again = box.querySelector('[data-q="' + b.getAttribute('data-q') + '"][data-v="' + b.getAttribute('data-v') + '"]'); if (again) again.focus();
  });
  box.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'); if (!id) return;
    if (e.target.checked) st.on[id] = 1; else delete st.on[id];
    save(); draw(); if (!used) { used = 1; use('add'); }
  });
  document.getElementById('bl-wa').addEventListener('click', function () { use('wa'); });
  document.getElementById('bl-print').addEventListener('click', function () { use('print'); window.print(); });
  draw();
})();
