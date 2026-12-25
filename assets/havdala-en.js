/* Havdalah (English, French) – /kodesh/havdala/en/ and /fr/ : what to show, big print, share, print. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var L = /^es/i.test(document.documentElement.lang)
    ? { key: 'havdala-es', tool: 'havdala_es', share: 'La Havdalá en hebreo y en fonética: https://hakelim.com/kodesh/havdala/es/' }
    : /^fr/i.test(document.documentElement.lang)
    ? { key: 'havdala-fr', tool: 'havdala_fr', share: 'La Havdala en hébreu et en phonétique : https://hakelim.com/kodesh/havdala/fr/' }
    : { key: 'havdala-en', tool: 'havdala_en', share: 'Havdalah blessings in Hebrew, transliteration and English: https://hakelim.com/kodesh/havdala/en/' };
  var usedOnce = false;
  function used(how) { if (!usedOnce && window.toolUsed) { usedOnce = true; window.toolUsed(L.tool, { how: how }); } }
  var MODES = { all: [], tr: ['kd-nohe', 'kd-noen'], he: ['kd-notr', 'kd-noen'], en: ['kd-nohe', 'kd-notr'] };
  function setMode(m) {
    if (!MODES[m]) m = 'all';
    var b = document.body;
    ['kd-nohe', 'kd-notr', 'kd-noen'].forEach(function (c) { b.classList.remove(c); });
    MODES[m].forEach(function (c) { b.classList.add(c); });
    var btns = document.querySelectorAll('#kd-mode [data-m]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-m') === m));
    try { localStorage.setItem(L.key + '-mode', m); } catch (e) {}
  }
  function init() {
    var mode = $('kd-mode');
    if (mode) mode.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return;
      setMode(b.getAttribute('data-m')); used('mode');
    });
    try { var m = localStorage.getItem(L.key + '-mode'); if (m) setMode(m); } catch (e) {}
    var big = $('kd-big');
    if (big) big.addEventListener('click', function () {
      var on = document.body.classList.toggle('kd-big');
      big.setAttribute('aria-pressed', String(on));
      try { localStorage.setItem(L.key + '-big', on ? '1' : ''); } catch (e) {}
      if (on) { var k = $('kd-txt-h'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      used('big');
    });
    try { if (big && localStorage.getItem(L.key + '-big') === '1') { document.body.classList.add('kd-big'); big.setAttribute('aria-pressed', 'true'); } } catch (e) {}
    var wa = $('kd-wa');
    if (wa) wa.addEventListener('click', function () {
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(L.share);
      used('wa');
    });
    var pr = $('kd-print');
    if (pr) pr.addEventListener('click', function () { used('print'); window.print(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
