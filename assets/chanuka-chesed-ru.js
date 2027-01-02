// SPDX-License-Identifier: GPL-3.0-or-later
// נר של חסד: מעשה טוב משפחתי קטן לכל לילה של חנוכה. בכל לילה שלוש הצעות לבחירה,
// מסמנים "עשינו" ונר נדלק בחנוכייה. הכול נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ch-app')) return;
  var KEY = 'kodesh-chanuka-chesed';
  var NUM = ['', 'первая', 'вторая', 'третья', 'четвёртая', 'пятая', 'шестая', 'седьмая', 'восьмая'];
  var DAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'шаббат'];
  // [נושא הלילה, [שלוש הצעות]]
  var N = [
    ['Свет в доме', ['Каждый одной фразой благодарит каждого из домашних.', 'Вместе накрываем на стол и готовим всё к зажиганию.', 'Пишем записочку «Я тебя люблю» и прячем для кого-то из домашних.']],
    ['Бабушка и дедушка', ['Звоним бабушке и дедушке и поём им ханукальную песню.', 'Отправляем им фото горящей ханукии с поздравлением.', 'Рисуем им рисунок и отправляем или приносим в следующий визит.']],
    ['Соседи', ['Приносим соседу суфганию или латкес с запиской «Благословенной Хануки».', 'Спрашиваем пожилого соседа, не нужна ли помощь с покупками.', 'Делаем поздравительную открытку для подъезда и вешаем у входа.']],
    ['Тот, кто один', ['Звоним тому, кто живёт один, и спрашиваем, как дела.', 'Приглашаем того, кто один, на зажигание или на ужин.', 'Отправляем тёплое сообщение тому, с кем давно не говорили.']],
    ['Цдака', ['Каждый опускает монетку из ханукальных денег в копилку цдаки.', 'Вместе выбираем игрушку или одежду, которой не пользуемся, и отдаём нуждающимся.', 'Покупаем один продукт и относим на общинный сбор.']],
    ['Солдаты и их семьи', ['Пишем благодарственное письмо солдату или солдатке.', 'Рисуем рисунок для солдат и передаём через школу или общину.', 'Помогаем семье, где папа или мама на милуиме: пирог, игра с детьми, тёплое сообщение.']],
    ['Доброе слово', ['Каждый письменно хвалит учителя, воспитателя или вожатого.', 'Вечер без единого дурного слова о ком-либо: кто справится, получает суфганию.', 'Каждый говорит что-то хорошее о том, кто сидит рядом.']],
    ['Свет миру', ['Вместе выходим убрать мусор в саду или на улице.', 'Делимся семейным рецептом с друзьями или соседями.', 'Садимся вместе и рассказываем: какое доброе дело этой недели понравилось нам больше всего?']]
  ];
  var st = { done: {}, pick: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.done = sv.done || {}; st.pick = sv.pick || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var first = null;
  function firstEvening(H, now) {
    var hy = new H.HDate(now).getFullYear();
    var f = noon(new H.HDate(24, H.months.KISLEV, hy).greg());
    if (add(f, 8) < noon(now)) f = noon(new H.HDate(24, H.months.KISLEV, hy + 1).greg());
    return f;
  }
  function tonight() {
    if (!first) return 0;
    var d = Math.round((noon(new Date()) - first) / 864e5) + 1;
    return d >= 1 && d <= 8 ? d : 0;
  }
  function menorah() {
    var h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (st.done[i] ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function count() { var c = 0; for (var i = 1; i <= 8; i++) if (st.done[i]) c++; return c; }

  function draw() {
    var t = tonight(), c = count();
    $('ch-top').innerHTML = menorah() + '<p class="ch-cnt"><b>' + c + '</b> из 8 свечей добра' + (c === 8 ? ' – Отличная работа! 🕎' : '') + '</p>' +
      (t ? '<p class="cn-sm">Сегодня вечером: свеча ' + NUM[t] + '</p>' : (first && noon(new Date()) < first ? '<p class="cn-sm">Начинаем с первой свечи: ' + DAYS[first.getDay()] + ' ' + first.getDate() + '.' + (first.getMonth() + 1) + ' вечером</p>' : ''));
    var h = '';
    for (var n = 1; n <= 8; n++) {
      var p = st.pick[n] || 0, idea = N[n - 1][1][p], dt = first ? add(first, n - 1) : null;
      h += '<article class="ch-n' + (n === t ? ' now' : '') + (st.done[n] ? ' done' : '') + '" id="n' + n + '">' +
        '<p class="ch-k">Свеча ' + NUM[n] + (dt ? ' · ' + DAYS[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) : '') + (n === t ? ' · <b>Сегодня</b>' : '') + '</p>' +
        '<h3>' + esc(N[n - 1][0]) + '</h3><p class="ch-idea">' + esc(idea) + '</p>' +
        '<div class="ch-act no-print"><button type="button" class="btn btn-sm ' + (st.done[n] ? 'btn-gold' : 'btn-line') + '" data-done="' + n + '">' + (st.done[n] ? '✓ Сделано!' : 'Сделано') + '</button>' +
        '<button type="button" class="btn btn-sm btn-line" data-next="' + n + '">Другая идея</button>' +
        '<a class="btn btn-sm btn-line" target="_blank" rel="noopener" data-wa="' + n + '" href="https://wa.me/?text=' + encodeURIComponent('Свеча добра – свеча ' + NUM[n] + ' Хануки 🕎\n' + idea + '\n\nМаленькое доброе дело на каждый вечер, для семьи:\n' + location.origin + '/kodesh/chanuka/chesed/ru/') + '"><svg class="ic"><use href="#wa"/></svg> Поделиться</a></div></article>';
    }
    $('ch-app').innerHTML = h;
    [].forEach.call(document.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-done'); st.done[n] = !st.done[n]; save(); draw(); if (st.done[n] && window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'add' }); };
    });
    [].forEach.call(document.querySelectorAll('[data-next]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-next'); st.pick[n] = ((st.pick[n] || 0) + 1) % 3; save(); draw(); };
    });
    [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'wa' }); }; });
  }
  $('ch-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'print' }); window.print(); };
  $('ch-reset').onclick = function () { if (confirm('Сбросить отметки и начать заново?')) { st = { done: {}, pick: {} }; save(); draw(); } };

  draw();
  (function wait() {
    if (window.hebcal) { try { first = firstEvening(window.hebcal, new Date()); } catch (e) {} draw(); var m = /^#n(\d)$/.exec(location.hash); var t = m ? +m[1] : tonight(); if (t && $('n' + t) && location.hash) $('n' + t).scrollIntoView(); }
    else setTimeout(wait, 120);
  })();
})();
