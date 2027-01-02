// "מאגר שידוכים בנתונים": ספירות מצטברות בלבד מ-GET /netunim (tools/shiduchim-worker). תא קטן מוחזר כ-"<5".
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function el(tag, text) { var n = document.createElement(tag); n.textContent = text; return n; }
  var show = function (v) { return v === '<5' ? 'moins de 5' : String(v); };
  var NAMES = { gender: { m: 'Hommes', f: 'Femmes' }, shabbat: { shomer: 'Observent le Chabbat', masorti: 'Traditionalistes', lo: 'N’observent pas', none: 'Sans réponse' } };
  var share = $('nt-share');
  if (share) share.href = 'https://wa.me/?text=' + encodeURIComponent('Kesher LaHaïm : des chidoukhim gratuits pour qui veut se marier. Voici les vrais chiffres de la liste : ' + (window.shInvite ? window.shInvite('netunim') : 'https://hakelim.com/kelim/shiduchim/netunim/?utm_source=whatsapp'));
  if (!window.shApi) return;
  window.shApi('/netunim').then(function (j) {
    if (!j || !j.gender) throw 0;
    var t = $('nt-total');
    t.textContent = '';
    t.appendChild(el('b', show(j.total))); t.appendChild(document.createTextNode(' sur la liste d’ouverture en ce moment'));
    ['gender', 'age', 'area', 'shabbat'].forEach(function (k) {
      var box = $('nt-' + k);
      box.textContent = '';
      Object.keys(j[k]).forEach(function (key) {
        var row = el('div', '');
        row.appendChild(el('dt', (NAMES[k] && NAMES[k][key]) || key)); row.appendChild(el('dd', show(j[k][key])));
        box.appendChild(row);
      });
    });
  }).catch(function () { $('nt-total').textContent = 'Impossible de charger les chiffres pour l’instant. Réessayez dans quelques minutes.'; });
})();
