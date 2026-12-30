/* Авдала по-русски – /kodesh/havdala/ru/ : что показывать, крупный шрифт, WhatsApp, печать. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var usedOnce = false;
  function used(how) { if (!usedOnce && window.toolUsed) { usedOnce = true; window.toolUsed('havdala_ru', { how: how }); } }
  var MODES = { all: [], tr: ['kd-nohe', 'kd-noen'], he: ['kd-notr', 'kd-noen'], ht: ['kd-noen'] };
  function setMode(m) {
    if (!MODES[m]) m = 'all';
    var b = document.body;
    ['kd-nohe', 'kd-notr', 'kd-noen'].forEach(function (c) { b.classList.remove(c); });
    MODES[m].forEach(function (c) { b.classList.add(c); });
    var btns = document.querySelectorAll('#kd-mode [data-m]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-m') === m));
    try { localStorage.setItem('havdala-ru-mode', m); } catch (e) {}
  }
  // צאת השבת לפי עיר (כמו #hv-box בדף העברי): 8.5°, מעוגל לדקה למעלה
  function havdalaTime() {
    var sel = $('hv-city'), res = $('hv-res'), H = window.hebcal, list = window.RU_CITIES;
    if (!sel || !res || !H || !list) return;
    var KEY = 'havdala-ru-city';
    sel.innerHTML = list.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('');
    try { var v = localStorage.getItem(KEY); if (v && list.some(function (c) { return c[0] === v; })) sel.value = v; } catch (e) {}
    function calc() {
      var c = list.filter(function (x) { return x[0] === sel.value; })[0] || list[0], tz = 'Asia/Jerusalem';
      var gl = new H.GeoLocation('', c[2], c[3], 0, tz), now = new Date();
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-');
      var sat = new Date(+p[0], +p[1] - 1, +p[2], 12);
      sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7));
      function end() { return new Date(Math.ceil(new H.Zmanim(gl, sat, false).tzeit(8.5).getTime() / 60000) * 60000); }
      var t = end();
      if (now > t) { sat.setDate(sat.getDate() + 7); t = end(); }
      if (isNaN(t)) { res.textContent = 'Не удалось вычислить время для этого города.'; return; }
      var time = new Intl.DateTimeFormat('ru-RU', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(t);
      var date = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(t);
      res.textContent = 'Исход субботы – ' + sel.options[sel.selectedIndex].text + ': ' + time + ', ' + date;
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
    try { var m = localStorage.getItem('havdala-ru-mode'); if (m) setMode(m); } catch (e) {}
    var big = $('kd-big');
    if (big) big.addEventListener('click', function () {
      var on = document.body.classList.toggle('kd-big');
      big.setAttribute('aria-pressed', String(on));
      try { localStorage.setItem('havdala-ru-big', on ? '1' : ''); } catch (e) {}
      if (on) { var k = $('h1'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      used('big');
    });
    try { if (big && localStorage.getItem('havdala-ru-big') === '1') { document.body.classList.add('kd-big'); big.setAttribute('aria-pressed', 'true'); } } catch (e) {}
    var wa = $('kd-wa');
    if (wa) wa.addEventListener('click', function () {
      wa.href = 'https://wa.me/?text=' + encodeURIComponent('Авдала на иврите с транслитерацией русскими буквами, строка за строкой: https://hakelim.com/kodesh/havdala/ru/');
      used('wa');
    });
    var pr = $('kd-print');
    if (pr) pr.addEventListener('click', function () { used('print'); window.print(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
