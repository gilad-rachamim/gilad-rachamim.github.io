/* גל 52: טאבים לנוסחים, גודל אות, ניקוד, העתקה, הדפסה, מועדי עירוב תבשילין והסתברות מותנית */
(function () {
  'use strict';
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var box = document.querySelector('[data-g52]');
  if (!box) return;

  function show(id) {
    all('[data-g52-panel]', box).forEach(function (p) { p.hidden = p.getAttribute('data-g52-panel') !== id; });
    all('[data-g52-tab]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g52-tab') === id)); });
  }
  var first = all('[data-g52-tab]', box)[0];
  if (first) show(first.getAttribute('data-g52-tab'));

  function visibleText() {
    return all('.g52-print', box).filter(function (e) { return !e.hidden; })
      .map(function (e) { return all('p:not(.g52-rub)', e).map(function (x) { return x.textContent; }).join('\n'); }).join('\n');
  }

  var size = 1.45;
  box.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g52-tab')) show(b.getAttribute('data-g52-tab'));
    if (b.hasAttribute('data-g52-size')) {
      size = Math.min(2.4, Math.max(1.1, size + 0.15 * Number(b.getAttribute('data-g52-size'))));
      box.style.setProperty('--g52fs', size.toFixed(2) + 'rem');
    }
    if (b.hasAttribute('data-g52-nikud')) {
      var off = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', String(!off));
      all('.g52-text p', box).forEach(function (p) {
        if (!p.dataset.full) p.dataset.full = p.textContent;
        p.textContent = off ? p.dataset.full : p.dataset.full.replace(/[֑-ׇ]/g, function (c) { return c === '־' ? c : ''; });
      });
    }
    if (b.hasAttribute('data-g52-copy') && navigator.clipboard) {
      navigator.clipboard.writeText(visibleText()).then(function () { b.textContent = 'Copiado'; });
    }
    if (b.hasAttribute('data-g52-print')) window.print();
  });

  /* מועדים שבהם יום טוב (בארץ ישראל) חל ביום שישי */
  var list = box.querySelector('[data-g52-eruv]');
  if (list) {
    var heb = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    var greg = new Intl.DateTimeFormat('es-419', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    var NAMES = { '1 Tishri': 'Rosh Hashaná', '15 Tishri': 'Sucot', '22 Tishri': 'Sheminí Atzéret', '15 Nisan': 'Pésaj', '21 Nisan': 'Séptimo día de Pésaj', '6 Sivan': 'Shavuot' };
    var key = function (d) {
      var o = {};
      heb.formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
      return o.day + ' ' + o.month;
    };
    var now = new Date(), day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12), found = [];
    for (var i = 0; i < 1500 && found.length < 4; i++) {
      var d = new Date(day + i * 864e5);
      if (d.getUTCDay() !== 5) continue;
      var k = key(d), name = NAMES[k], when = 1;
      if (k === '2 Tishri') { name = 'Rosh Hashaná'; when = 2; }
      if (name) found.push([name, d, new Date(d.getTime() - when * 864e5)]);
    }
    list.innerHTML = found.map(function (f) {
      return '<li><b>' + f[0] + '</b>: el eruv se coloca el ' + greg.format(f[2]) + ', antes de la entrada de la festividad</li>';
    }).join('');
  }

  /* הסתברות מותנית ומשפט בייס */
  function val(n) {
    var e = box.querySelector('[data-g52-in="' + n + '"]');
    return e && e.value.trim() !== '' ? Number(e.value.replace(',', '.')) : NaN;
  }
  function out(n, t) { var e = box.querySelector('[data-g52-res="' + n + '"]'); if (e) e.textContent = t; }
  function fmt(x) { return (Math.round(x * 10000) / 10000) + ' (' + (Math.round(x * 10000) / 100) + '%)'; }
  function ok(x) { return x >= 0 && x <= 1; }
  function calc() {
    var ab = val('ab'), b = val('b');
    out('cond', !ok(ab) || !ok(b) ? 'Escriba dos números entre 0 y 1' : b === 0 ? 'No está definido cuando P(B)=0' : ab > b ? 'P(A∩B) no puede ser mayor que P(B)' : 'P(A|B) = ' + fmt(ab / b));
    var a = val('a'), ba = val('ba'), bn = val('bn');
    if (!ok(a) || !ok(ba) || !ok(bn)) { out('bayes', 'Escriba tres números entre 0 y 1'); return; }
    var pb = a * ba + (1 - a) * bn;
    out('bayes', pb === 0 ? 'No está definido cuando P(B)=0' : 'P(B) = ' + fmt(pb) + ' · P(A|B) = ' + fmt(a * ba / pb));
  }
  if (box.querySelector('[data-g52-in]')) { box.addEventListener('input', calc); calc(); }
})();
