// "שדכנית בירושלים": בונה פנייה לשדכנית. הכול נשאר בדפדפן; שום שדה לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var out = $('sy-out'); if (!out) return;
  function val(id) { return $(id).value.trim(); }
  function build() {
    var who = val('sy-who'), f = val('sy-g') === 'f';
    var forWho = who === 'me' ? 'для себя' : who === 'son' ? 'для моего сына' : who === 'daughter' ? 'для моей дочери' : f ? 'для моей подруги' : 'для моего друга';
    var lead = who === 'me' ? 'Я' : f ? 'Она' : 'Он';
    var lines = ['Здравствуйте, обращаюсь по поводу шидуха ' + forWho + '.'];
    if (val('sy-age')) lines.push(lead + ' ' + (f ? '– возраст ' : '– возраст ') + val('sy-age') + (val('sy-place') ? ', ' + (f ? 'место жительства' : 'место жительства') + ': ' + val('sy-place') : '') + '.');
    if (val('sy-style')) lines.push('Образ жизни: ' + val('sy-style') + '.');
    if (val('sy-work')) lines.push('Род занятий: ' + val('sy-work') + '.');
    if (val('sy-want')) lines.push('Что для нас важно: ' + val('sy-want') + '.');
    lines.push('Буду рад(а) узнать, как вы работаете и какова оплата. Могу отправить анкету для шидуха. Большое спасибо!');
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
      b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = 'Скопировать'; }, 2000);
    }).catch(function () { out.select(); });
    used('copy');
  });
  $('sy-wa').addEventListener('click', function () { used('wa'); });
  build(); link();
  if (window.shApi) window.shApi('/netunim').then(function (j) {
    var v = j && j.area && j.area['ירושלים והסביבה'];
    if (v === undefined) return;
    var p = $('sy-count'), b = document.createElement('b');
    b.textContent = v === '<5' ? 'меньше 5' : String(v);
    p.textContent = 'Из района Иерусалима в листе ожидания «Кешер ле-хаим»: '; p.appendChild(b); p.hidden = false;
  }).catch(function () {});
})();
