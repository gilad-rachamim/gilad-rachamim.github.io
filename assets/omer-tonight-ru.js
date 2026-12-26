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
  var fDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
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
      showDay(+m[1], 'День ' + m[1] + ' омера', 'Вы открыли день по ссылке. Чтобы увидеть счёт сегодняшнего вечера, откройте страницу без номера дня.');
      return;
    }
    if (!fEn) return;
    var now = new Date(), late = now.getHours() < 5;
    var today = late ? addDays(now, -1) : dayOnly(now), start = pickStart(today);
    if (!start) return;
    var n = Math.round((today - start) / 864e5) + 2; /* the count said on the evening of "today" */
    if (n < 1) {
      showDay(1, 'Счёт омера начинается вечером ' + fDate.format(addDays(start, -1)), 'второй ночи Песаха. Так выглядит счёт первой ночи:');
      current = 0;
      return;
    }
    if (n > 49) {
      showDay(49, 'Счёт омера завершён', 'Сегодня вечером праздник Шавуот. Это счёт последней ночи:');
      current = 0;
      return;
    }
    showDay(n, (late ? 'сегодня вечером' : 'Сегодня вечером') + ' считаем: день ' + n + ' омера',
      late ? 'Счёт ночи, начавшейся вечером ' + fDate.format(today) + '.'
           : 'Для вечера ' + fDate.format(today) + '. Кто открывает до захода солнца: сейчас ещё ' + (n > 1 ? 'день ' + (n - 1) + ' омера.' : 'счёт ещё не начался.'));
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
      showDay(n, 'День ' + n + ' омера', 'Вы выбрали день из списка.');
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
      wa.href = 'https://wa.me/?text=' + encodeURIComponent((current ? 'Счёт омера, день ' + current + ': ' : 'Счёт омера, благословение и текст: ') + url);
      used('wa');
    });
    $('kd-print').addEventListener('click', function () { used('print'); $('om-all').open = true; window.print(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
