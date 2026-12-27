// "מאגר שידוכים בנתונים": ספירות מצטברות בלבד מ-GET /netunim (tools/shiduchim-worker). תא קטן מוחזר כ-"<5".
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function el(tag, text) { var n = document.createElement(tag); n.textContent = text; return n; }
  var show = function (v) { return v === '<5' ? 'menos de 5' : String(v); };
  var NAMES = { area: { 'צפון': 'Norte', 'חיפה והקריות': 'Haifa y las Krayot', 'שרון': 'Sharón', 'מרכז': 'Centro', 'ירושלים והסביבה': 'Jerusalén y alrededores', 'יהודה ושומרון': 'Judea y Samaria', 'שפלה': 'Shefelá', 'דרום': 'Sur', 'חו"ל': 'Extranjero' }, gender: { m: 'Hombres', f: 'Mujeres' }, shabbat: { shomer: 'Guardan Shabat', masorti: 'Tradicionalistas', lo: 'No guardan', none: 'Sin respuesta' } };
  var share = $('nt-share');
  if (share) share.href = 'https://wa.me/?text=' + encodeURIComponent('Kesher LeJaim: shidujim gratis para quien quiere casarse. Estas son las cifras reales de la lista: ' + (window.shInvite ? window.shInvite('netunim') : 'https://hakelim.com/kelim/shiduchim/netunim/?utm_source=whatsapp'));
  if (!window.shApi) return;
  window.shApi('/netunim').then(function (j) {
    if (!j || !j.gender) throw 0;
    var t = $('nt-total');
    t.textContent = '';
    t.appendChild(el('b', show(j.total))); t.appendChild(document.createTextNode(' en la lista inicial en este momento'));
    ['gender', 'age', 'area', 'shabbat'].forEach(function (k) {
      var box = $('nt-' + k);
      box.textContent = '';
      Object.keys(j[k]).forEach(function (key) {
        var row = el('div', '');
        row.appendChild(el('dt', (NAMES[k] && NAMES[k][key]) || key)); row.appendChild(el('dd', show(j[k][key])));
        box.appendChild(row);
      });
    });
  }).catch(function () { $('nt-total').textContent = 'No pudimos cargar las cifras en este momento. Inténtelo de nuevo en unos minutos.'; });
})();
