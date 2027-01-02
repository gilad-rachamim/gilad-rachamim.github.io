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
    if (!H) { say('The Hebrew calendar is still loading, try again in a moment.'); return; }
    var born = new H.HDate(new Date(+m[1], m[2] - 1, +m[3] + (+eve.value)));
    var day = H.HebrewCalendar.getBirthdayOrAnniversary(born.getFullYear() + age, born);
    if (!day) { say('We couldn\'t work out that date.'); return; }
    var sat = day.onOrAfter(6);
    var r = new H.Sedra(sat.getFullYear(), true).lookup(sat);
    var he = function (s) { return H.Locale.gettext(s, 'en').replace(/[֑-ׇ]/g, ''); };
    var names = r.parsha.map(he).join(' and');
    var label = r.chag ? 'Shabbat' + names : 'Parashat' + names.replace(/ and /g, '-');
    var n = (br && br.value.trim()) || (boy ? 'Dear bar mitzvah boy' : 'Bat mitzvah girl');
    var text = n + (boy ? ', our dear one,\nyou are taking on' : ', our dear one,\nyou are taking on') + ' the mitzvot in the week of' + label + '.\n' +
      'May you find' + (boy ? '' : '') + ' in the Torah a way of life, and grow' + (boy ? '' : '') + ' in love of the Jewish people and good character, and may we have from you' + (boy ? '' : '') + ' much joy.\nMazal tov!';
    out.textContent = '';
    var p = el('p'); p.appendChild(el('b', (boy ? 'Bar' : 'Bat') + ' mitzvah:' + day.render('en') + ' (' + day.greg().toLocaleDateString('en-US') + '). ' + label + '.'));
    out.appendChild(p);
    var card = el('div', '', 'nusach'); card.id = 'pr-card';
    card.appendChild(el('pre', text));
    var acts = el('div', '', 'acts');
    [['btn btn-gold', 'data-copy', 'Copy'], ['btn btn-line', 'data-wa', 'WhatsApp']].forEach(function (a) { var b = el('button', a[2], a[0]); b.type = 'button'; b.setAttribute(a[1], ''); acts.appendChild(b); });
    card.appendChild(acts); out.appendChild(card);
    if (window.gtag) window.gtag('event', 'brachot_parasha', { page: location.pathname });
  }
  [date, eve].forEach(function (i) { i.addEventListener('change', calc); });
  if (br) br.addEventListener('input', calc);
})();
