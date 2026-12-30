/* Havdalah (English, French) – /kodesh/havdala/en/ and /fr/ : what to show, big print, share, print. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var L = /^es/i.test(document.documentElement.lang)
    ? { key: 'havdala-es', tool: 'havdala_es', share: 'La Havdalá en hebreo y en fonética: https://hakelim.com/kodesh/havdala/es/' }
    : /^fr/i.test(document.documentElement.lang)
    ? { key: 'havdala-fr', tool: 'havdala_fr', locale: 'fr-FR', ends: 'Sortie de Chabbat à ', colon: ' : ', fail: 'Impossible de calculer l’heure pour cette ville.', share: 'La Havdala en hébreu et en phonétique : https://hakelim.com/kodesh/havdala/fr/' }
    : { key: 'havdala-en', tool: 'havdala_en', locale: 'en-US', ends: 'Shabbat ends in ', colon: ': ', fail: 'We could not work out the time for this city.', share: 'Havdalah blessings in Hebrew, transliteration and English: https://hakelim.com/kodesh/havdala/en/' };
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
  // צאת השבת לפי עיר (כמו #hv-box בדף העברי): 8.5°, מעוגל לדקה למעלה
  function havdalaTime() {
    var sel = $('hv-city'), res = $('hv-res'), H = window.hebcal, list = window.US_CITIES;
    if (!sel || !res || !H || !list) return;
    var KEY = L.key + '-city';
    sel.innerHTML = list.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + ', ' + c[2] + '</option>'; }).join('');
    try { var v = localStorage.getItem(KEY); if (v && list.some(function (c) { return c[0] === v; })) sel.value = v; } catch (e) {}
    function calc() {
      var c = list.filter(function (x) { return x[0] === sel.value; })[0] || list[0], tz = c[5];
      var gl = new H.GeoLocation('', c[3], c[4], 0, tz), now = new Date();
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-');
      var sat = new Date(+p[0], +p[1] - 1, +p[2], 12);
      sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7));
      function end() { return new Date(Math.ceil(new H.Zmanim(gl, sat, false).tzeit(8.5).getTime() / 60000) * 60000); }
      var t = end();
      if (now > t) { sat.setDate(sat.getDate() + 7); t = end(); }
      if (isNaN(t)) { res.textContent = L.fail; return; }
      var time = new Intl.DateTimeFormat(L.locale, { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(t);
      var date = new Intl.DateTimeFormat(L.locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(t);
      res.textContent = L.ends + sel.options[sel.selectedIndex].text + L.colon + time + ', ' + date;
    }
    sel.addEventListener('change', function () { try { localStorage.setItem(KEY, sel.value); } catch (e) {} calc(); used('city'); });
    calc();
  }
  function init() {
    havdalaTime();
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
