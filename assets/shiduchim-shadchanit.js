// "שדכנית בירושלים": בונה פנייה לשדכנית. הכול נשאר בדפדפן; שום שדה לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var out = $('sy-out'); if (!out) return;
  function val(id) { return $(id).value.trim(); }
  function build() {
    var who = val('sy-who'), f = val('sy-g') === 'f';
    var forWho = who === 'me' ? 'בשבילי' : who === 'son' ? 'בשביל הבן שלי' : who === 'daughter' ? 'בשביל הבת שלי' : f ? 'בשביל חברה שלי' : 'בשביל חבר שלי';
    var lead = who === 'me' ? 'אני' : f ? 'היא' : 'הוא';
    var lines = ['שלום, פנייה לגבי שידוך ' + forWho + '.'];
    if (val('sy-age')) lines.push(lead + ' ' + (f ? 'בת ' : 'בן ') + val('sy-age') + (val('sy-place') ? ', ' + (f ? 'גרה' : 'גר') + ' ב' + val('sy-place') : '') + '.');
    if (val('sy-style')) lines.push('אורח חיים: ' + val('sy-style') + '.');
    if (val('sy-work')) lines.push('עיסוק: ' + val('sy-work') + '.');
    if (val('sy-want')) lines.push('מה חשוב לנו: ' + val('sy-want') + '.');
    lines.push('אשמח לדעת איך את עובדת ומה התשלום. אפשר לשלוח כרטיס שידוכים. תודה רבה!');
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
      b.textContent = 'הועתק ✓'; setTimeout(function () { b.textContent = 'להעתיק'; }, 2000);
    }).catch(function () { out.select(); });
    used('copy');
  });
  $('sy-wa').addEventListener('click', function () { used('wa'); });
  build(); link();
  if (window.shApi) window.shApi('/netunim').then(function (j) {
    var v = j && j.area && j.area['ירושלים והסביבה'];
    if (v === undefined) return;
    var p = $('sy-count'), b = document.createElement('b');
    b.textContent = v === '<5' ? 'פחות מ-5' : String(v);
    p.textContent = 'מאזור ירושלים ברשימת הפתיחה של "קשר לחיים": '; p.appendChild(b); p.hidden = false;
  }).catch(function () {});
})();
