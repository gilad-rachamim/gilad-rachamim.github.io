/* Omer count (Hebrew) - /kodesh/omer/ : tonight's count from the Hebrew date, three nusachim, big print, share, print. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var usedOnce = false;
  function used(how) { if (!usedOnce && window.toolUsed) { usedOnce = true; window.toolUsed('kodesh-omer', { how: how }); } }

  /* Hebrew calendar helpers (same logic as /assets/omer-en.js) */
  var fEn = null;
  try { fEn = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) {}
  function hp(d) { var o = {}; fEn.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return o; }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function dayOnly(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function nisan16(y) {
    for (var d = new Date(y, 2, 10, 12); d.getMonth() < 5; d = addDays(d, 1)) {
      var p = hp(d); if (/^Nisan/.test(p.month) && +p.day === 16) return d;
    }
    return null;
  }
  function pickStart(now) {
    var s = nisan16(now.getFullYear());
    if (s && dayOnly(now) > addDays(s, 48)) s = nisan16(now.getFullYear() + 1);
    return s;
  }
  var fDate = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
  var current = 0;

  function showDay(n, title, sub) {
    var box = $('om-tn-box'), src = $('day-' + n), tpl = $('om-tpl').content;
    $('om-tn-title').textContent = title;
    $('om-tn-sub').textContent = sub;
    box.innerHTML = '';
    if (!src) return;
    current = n;
    box.appendChild(tpl.querySelector('#om-bless').cloneNode(true));
    var c = src.cloneNode(true);
    c.removeAttribute('id');
    box.appendChild(c);
    box.appendChild(tpl.querySelector('#om-hara').cloneNode(true));
  }

  function tonight() {
    var m = /^#day-(\d{1,2})$/.exec(location.hash);
    if (m && +m[1] >= 1 && +m[1] <= 49) {
      showDay(+m[1], 'Hoy es el día ' + m[1] + ' del Ómer', 'Usted abrió un día desde un enlace. Para la cuenta de esta noche, abra la página sin número de día.');
      return;
    }
    if (!fEn) return;
    var now = new Date(), late = now.getHours() < 5;
    var today = late ? addDays(now, -1) : dayOnly(now), start = pickStart(today);
    if (!start) return;
    var n = Math.round((today - start) / 864e5) + 2; /* the count said on the evening of "today" */
    if (n < 1) {
      showDay(1, 'La cuenta del Ómer comienza al anochecer del ' + fDate.format(addDays(start, -1)), 'La segunda noche de Pésaj. Así se ve la cuenta de la primera noche:');
      current = 0;
      return;
    }
    if (n > 49) {
      showDay(49, 'La cuenta del Ómer se completó', 'Esta noche es la festividad de Shavuot. Esta es la cuenta de la última noche:');
      current = 0;
      return;
    }
    showDay(n, (late ? 'Esta noche' : 'Al anochecer de hoy') + ' se cuenta: hoy es el día ' + n + ' del Ómer',
      late ? 'La cuenta de la noche que comenzó al anochecer del ' + fDate.format(today) + '.'
           : 'Para el anochecer del ' + fDate.format(today) + '. Si abre la página antes de la puesta del sol: ahora todavía ' + (n > 1 ? 'es el día ' + (n - 1) + ' del Ómer.' : 'no ha comenzado la cuenta.'));
  }

  function setNus(n) {
    if (n !== 's' && n !== 'a') n = 'e';
    document.body.classList.toggle('om-sf', n === 's');
    document.body.classList.toggle('om-ak', n === 'a');
    var btns = document.querySelectorAll('#om-nus [data-n]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-n') === n));
    try { localStorage.setItem('omer-he-nusach', n); } catch (e) {}
  }

  function init() {
    try { var nn = localStorage.getItem('omer-he-nusach'); if (nn) setNus(nn); } catch (e) {}
    tonight();
    window.addEventListener('hashchange', tonight);
    $('om-nus').addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      setNus(b.getAttribute('data-n')); used('nusach');
    });
    $('om-list').addEventListener('click', function (e) {
      var d = e.target.closest('.om-d'); if (!d) return;
      var n = +d.getAttribute('data-n');
      showDay(n, 'Hoy es el día ' + n + ' del Ómer', 'Usted eligió un día de la lista.');
      $('om-tonight').scrollIntoView({ behavior: 'smooth', block: 'start' });
      used('pick');
    });
    var big = $('kd-big');
    big.addEventListener('click', function () {
      big.setAttribute('aria-pressed', String(document.body.classList.toggle('kd-big')));
      used('big');
    });
    var wa = $('kd-wa');
    wa.addEventListener('click', function () {
      var url = 'https://hakelim.com/kodesh/omer/' + (current ? '#day-' + current : '');
      wa.href = 'https://wa.me/?text=' + encodeURIComponent((current ? 'Cuenta del Ómer, hoy es el día ' + current + ': ' : 'Cuenta del Ómer, brajá y texto: ') + url);
      used('wa');
    });
    $('kd-print').addEventListener('click', function () { used('print'); $('om-all').open = true; window.print(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
