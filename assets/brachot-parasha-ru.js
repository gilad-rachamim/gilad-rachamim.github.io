// SPDX-License-Identifier: GPL-3.0-or-later
// ברכה לפי פרשת בר/בת המצווה: מתאריך לידה לועזי לתאריך העברי, ולפרשה של השבת הקרובה (לוח ארץ ישראל).
(function () {
  'use strict';
  var box = document.getElementById('parasha');
  if (!box) return;
  var age = +box.getAttribute('data-age'), boy = age === 13;
  var date = document.getElementById('pr-date'), eve = document.getElementById('pr-eve'), out = document.getElementById('pr-out');
  var br = document.getElementById('br-name');
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function say(t) { out.textContent = ''; out.appendChild(el('p', t)); }
  function calc() {
    var H = window.hebcal, m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date.value);
    if (!m) return;
    if (!H) { say('Еврейский календарь ещё загружается, попробуйте снова чуть позже.'); return; }
    var born = new H.HDate(new Date(+m[1], m[2] - 1, +m[3] + (+eve.value)));
    var day = H.HebrewCalendar.getBirthdayOrAnniversary(born.getFullYear() + age, born);
    if (!day) { say('Не удалось вычислить эту дату.'); return; }
    var sat = day.onOrAfter(6);
    var r = new H.Sedra(sat.getFullYear(), true).lookup(sat);
    var he = function (s) { return H.Locale.gettext(s, 'he').replace(/[֑-ׇ]/g, ''); };
    var names = r.parsha.map(he).join(' и ');
    var label = r.chag ? 'Шаббат ' + names : 'Недельная глава ' + names.replace(/ ו/g, '-');
    var n = (br && br.value.trim()) || (boy ? 'Юный бар-мицва' : 'Юная бат-мицва');
    var text = n + (boy ? ', наш дорогой,\nты принимаешь' : ', наша дорогая,\nты принимаешь') + ' на себя заповеди на этой неделе: ' + label + '.\n' +
      'Пусть ты найдёшь' + (boy ? '' : '') + ' в Торе путь жизни, вырастешь' + (boy ? '' : '') + ' в любви к народу Израиля и с добрыми качествами, а мы пусть получим от тебя' + (boy ? '' : '') + ' много радости.\nМазаль тов!';
    out.textContent = '';
    var p = el('p'); p.appendChild(el('b', (boy ? 'Бар' : 'Бат') + '-мицва: ' + day.renderGematriya(true) + ' (' + day.greg().toLocaleDateString('ru-RU') + '). ' + label + '.'));
    out.appendChild(p);
    var card = el('div', '', 'nusach'); card.id = 'pr-card';
    card.appendChild(el('pre', text));
    var acts = el('div', '', 'acts');
    [['btn btn-gold', 'data-copy', 'Скопировать'], ['btn btn-line', 'data-wa', 'В WhatsApp']].forEach(function (a) { var b = el('button', a[2], a[0]); b.type = 'button'; b.setAttribute(a[1], ''); acts.appendChild(b); });
    card.appendChild(acts); out.appendChild(card);
    if (window.gtag) window.gtag('event', 'brachot_parasha', { page: location.pathname });
  }
  [date, eve].forEach(function (i) { i.addEventListener('change', calc); });
  if (br) br.addEventListener('input', calc);
})();
