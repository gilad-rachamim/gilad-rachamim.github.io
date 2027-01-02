// "שדכנית בירושלים": בונה פנייה לשדכנית. הכול נשאר בדפדפן; שום שדה לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var out = $('sy-out'); if (!out) return;
  function val(id) { return $(id).value.trim(); }
  function build() {
    var who = val('sy-who'), f = val('sy-g') === 'f';
    var forWho = who === 'me' ? 'pour moi' : who === 'son' ? 'pour mon fils' : who === 'daughter' ? 'pour ma fille' : f ? 'pour une amie' : 'pour un ami';
    var lead = who === 'me' ? 'Moi' : f ? 'Elle' : 'Lui';
    var lines = ['Bonjour, je vous contacte pour un chidoukh ' + forWho + '.'];
    if (val('sy-age')) lines.push(lead + ' ' + (f ? '– âge : ' : '– âge : ') + val('sy-age') + (val('sy-place') ? ', ' + (f ? 'domicile' : 'domicile') + ' : ' + val('sy-place') : '') + '.');
    if (val('sy-style')) lines.push('Mode de vie : ' + val('sy-style') + '.');
    if (val('sy-work')) lines.push('Profession : ' + val('sy-work') + '.');
    if (val('sy-want')) lines.push('Ce qui compte pour nous : ' + val('sy-want') + '.');
    lines.push('J’aimerais savoir comment vous travaillez et quel est votre tarif. Je peux envoyer une fiche chidoukh. Merci beaucoup !');
    out.value = lines.join('\n');
  }
  function link() { $('sy-wa').href = 'https://wa.me/?text=' + encodeURIComponent(out.value); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_shadchanit', { how: how }); }
  $('sy-who').addEventListener('change', function () { var w = this.value; if (w === 'son') $('sy-g').value = 'm'; if (w === 'daughter') $('sy-g').value = 'f'; });
  $('sy-form').addEventListener('input', function (e) { if (e.target !== out) build(); link(); });
  $('sy-form').addEventListener('change', function (e) { if (e.target !== out) { build(); link(); } });
  $('sy-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(out.value) : Promise.reject()).then(function () {
      b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 2000);
    }).catch(function () { out.select(); });
    used('copy');
  });
  $('sy-wa').addEventListener('click', function () { used('wa'); });
  build(); link();
  if (window.shApi) window.shApi('/netunim').then(function (j) {
    var v = j && j.area && j.area['Jérusalem et environs'];
    if (v === undefined) return;
    var p = $('sy-count'), b = document.createElement('b');
    b.textContent = v === '<5' ? 'moins de 5' : String(v);
    p.textContent = 'De la région de Jérusalem sur la liste d’ouverture de « Kesher LaHaïm » : '; p.appendChild(b); p.hidden = false;
  }).catch(function () {});
})();
