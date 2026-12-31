/* "הפרטים שלי" (בדף עריכת PDF): שם, ת"ז, כתובת וטלפון נשמרים רק במכשיר ונכנסים לקו בלחיצה.
   לא נוגע בקוד העורך: כותב לתיבת הטקסט שנבחרה (אירוע input) – כמו הקלדה ביד. */
(function (root) {
  'use strict';
  var KEY = 'hk-pratim';
  var F = [['name', 'Nombre'], ['id', 'T"Z'], ['addr', 'Dirección'], ['phone', 'Teléfono']];
  var DEMO = { name: 'Israel Israeli', id: '000000018', addr: 'Calle Ejemplo 1, Jerusalén', phone: '050-0000000' };
  function clean(o) { var d = {}; F.forEach(function (f) { var v = String(o && o[f[0]] || '').trim(); if (v) d[f[0]] = v; }); return d; }
  if (typeof module === 'object' && module.exports) { module.exports = { clean: clean }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var sec = $('pr'), bar = $('pr-bar'), pages = $('ch-pages');
  if (!sec || !bar || !pages) return;
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return {}; } }
  function store(d) { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } }
  var data = load(), armed = null, demo = false;
  function say(t) { $('pr-msg').textContent = t; }
  function barSay(t) { $('pr-bar-msg').textContent = t; }
  function selected() { return pages.querySelector('.ch-it.ch-text.sel input'); }
  function put(input, value) {
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true }));
    if (root.toolUsed && !demo) root.toolUsed('machshev_chatima', { how: 'pratim' });
  }
  function arm(key) {
    armed = key;
    [].forEach.call($('pr-chips').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === key)); });
  }
  function chip(f) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.dataset.k = f[0]; b.textContent = f[1];
    b.setAttribute('aria-pressed', 'false');
    // לא לגנוב את המיקוד מתיבת הטקסט (אחרת המקלדת בטלפון קופצת)
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function () {
      var inp = selected(), value = data[f[0]];
      if (inp && !inp.value.trim()) { put(inp, value); arm(null); barSay(f[1] + ' agregado a la página ✓'); return; }
      if (armed === f[0]) { arm(null); barSay(''); return; }
      if (inp) { inp.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }   // מבטלים בחירה כדי שהלחיצה הבאה תוסיף
      var mode = document.querySelector('#ch-modes [data-m="text"]');
      if (mode && mode.getAttribute('aria-pressed') !== 'true') mode.click();
      arm(f[0]); barSay('Ahora toque la línea donde quiere ' + f[1] + '.');
    });
    return b;
  }
  function draw() {
    var box = $('pr-chips'); box.textContent = ''; armed = null; barSay('');
    var has = F.filter(function (f) { return data[f[0]]; });
    has.forEach(function (f) { box.appendChild(chip(f)); });
    bar.hidden = !has.length;
    $('pr-del').hidden = demo || !has.length;
  }
  function fill(d) { F.forEach(function (f) { $('pr-' + f[0]).value = d[f[0]] || ''; }); }
  // בשלב ה-capture: העורך עוצר את הלחיצה על קו ריק, ולכן מאזינים לפניו וממלאים מיד אחריו
  pages.addEventListener('click', function () {
    if (!armed) return;
    setTimeout(function () {
      var inp = selected();
      if (!armed || !inp || inp.value.trim()) return;
      var f = F.filter(function (x) { return x[0] === armed; })[0];
      put(inp, data[armed]); arm(null); barSay(f[1] + ' agregado a la página ✓');
    }, 0);
  }, true);
  $('pr-save').addEventListener('click', function () {
    var d = {}; F.forEach(function (f) { d[f[0]] = $('pr-' + f[0]).value; }); d = clean(d);
    if (!Object.keys(d).length) { say('Ingrese al menos un dato.'); return; }
    data = d; demo = false;
    say(store(d) ? 'Guardado en este dispositivo ✓ Los botones están esperando al final del formulario.' : 'El navegador no permite guardar. Los botones funcionarán hasta que cierre la página.');
    $('pr-form').open = false; draw();
  });
  $('pr-del').addEventListener('click', function () { store(null); data = {}; demo = false; fill({}); draw(); say('Los datos se eliminaron del dispositivo.'); });
  $('pr-demo').addEventListener('click', function () {
    data = clean(DEMO); demo = true; draw();
    say('Datos de muestra, no guardados: toque «Nombre» en la parte inferior del formulario y luego una línea vacía.');
    bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  fill(data); draw();
  if (Object.keys(data).length) say('Sus datos están guardados. Toque un botón en la parte inferior del formulario y luego una línea vacía.');
})(typeof window !== 'undefined' ? window : this);
