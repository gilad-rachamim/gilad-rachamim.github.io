// "שדכנית בירושלים": בונה פנייה לשדכנית. הכול נשאר בדפדפן; שום שדה לא נשלח לשרת ולא נשמר.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var out = $('sy-out'); if (!out) return;
  function val(id) { return $(id).value.trim(); }
  function build() {
    var who = val('sy-who'), f = val('sy-g') === 'f';
    var forWho = who === 'me' ? 'for myself' : who === 'son' ? 'for my son' : who === 'daughter' ? 'for my daughter' : f ? 'for a friend of mine (a woman)' : 'for a friend of mine (a man)';
    var lead = who === 'me' ? 'I am' : f ? 'She is' : 'He is';
    var lines = ['Hello, I am writing about a shidduch ' + forWho + '.'];
    if (val('sy-age')) lines.push(lead + ' ' + (f ? 'aged ' : 'aged ') + val('sy-age') + (val('sy-place') ? ', ' + (f ? 'living' : 'living') + ' in ' + val('sy-place') : '') + '.');
    if (val('sy-style')) lines.push('Religious lifestyle: ' + val('sy-style') + '.');
    if (val('sy-work')) lines.push('Occupation: ' + val('sy-work') + '.');
    if (val('sy-want')) lines.push('What matters to us: ' + val('sy-want') + '.');
    lines.push('I would be glad to know how you work and what the fee is. I can send a shidduch resume. Thank you very much!');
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
      b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = 'Copy'; }, 2000);
    }).catch(function () { out.select(); });
    used('copy');
  });
  $('sy-wa').addEventListener('click', function () { used('wa'); });
  build(); link();
  if (window.shApi) window.shApi('/netunim').then(function (j) {
    var v = j && j.area && j.area['ירושלים והסביבה'];
    if (v === undefined) return;
    var p = $('sy-count'), b = document.createElement('b');
    b.textContent = v === '<5' ? 'fewer than 5' : String(v);
    p.textContent = 'From the Jerusalem area on the "Kesher LaChaim" opening list: '; p.appendChild(b); p.hidden = false;
  }).catch(function () {});
})();
