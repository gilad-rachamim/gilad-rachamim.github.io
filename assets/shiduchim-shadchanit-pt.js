// "שדכנית בירושלים": בונה פנייה לשדכנית. הכול נשאר בדפדפן; שום שדה לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var out = $('sy-out'); if (!out) return;
  function val(id) { return $(id).value.trim(); }
  function build() {
    var who = val('sy-who'), f = val('sy-g') === 'f';
    var forWho = who === 'me' ? 'para mim' : who === 'son' ? 'para meu filho' : who === 'daughter' ? 'para minha filha' : f ? 'para uma amiga' : 'para um amigo';
    var lead = who === 'me' ? 'Eu' : f ? 'Ela' : 'Ele';
    var lines = ['Olá, entro em contato com você por um shiduch ' + forWho + '.'];
    if (val('sy-age')) lines.push(lead + ' ' + (f ? '– idade: ' : '– idade: ') + val('sy-age') + (val('sy-place') ? ', ' + (f ? 'mora em' : 'mora em') + ': ' + val('sy-place') : '') + '.');
    if (val('sy-style')) lines.push('Estilo de vida: ' + val('sy-style') + '.');
    if (val('sy-work')) lines.push('Ocupação: ' + val('sy-work') + '.');
    if (val('sy-want')) lines.push('O que é importante para nós: ' + val('sy-want') + '.');
    lines.push('Gostaria de saber como você trabalha e qual é a sua tarifa. Posso enviar uma ficha de shiduch. Muito obrigado!');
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
      b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 2000);
    }).catch(function () { out.select(); });
    used('copy');
  });
  $('sy-wa').addEventListener('click', function () { used('wa'); });
  build(); link();
  if (window.shApi) window.shApi('/netunim').then(function (j) {
    var v = j && j.area && j.area['Jerusalém e arredores'];
    if (v === undefined) return;
    var p = $('sy-count'), b = document.createElement('b');
    b.textContent = v === '<5' ? 'menos de 5' : String(v);
    p.textContent = 'Da região de Jerusalém na lista de abertura do «Kesher LeJaim»: '; p.appendChild(b); p.hidden = false;
  }).catch(function () {});
})();
