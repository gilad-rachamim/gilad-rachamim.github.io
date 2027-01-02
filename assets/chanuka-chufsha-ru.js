// SPDX-License-Identifier: GPL-3.0-or-later
// לוח פעילות לחופשת חנוכה – /kodesh/chanuka/chufsha/
// רעיון לכל יום, בבית ובחינם, לשלוש קבוצות גיל. מסמנים "עשינו" (נשמר בטלפון).
(function () {
  'use strict';
  var TOOL = 'chanuka_chufsha', KEY = 'kodesh-chanuka-chufsha';
  function $(id) { return document.getElementById(id); }
  var AGES = ['Малыши (3–6)', 'Младшие школьники (7–10)', 'Старшие (от 11 лет)'];
  var DAYS = [
    { t: 'Мастерим ханукию', a: [
      'Ханукия из теста для лепки или пластилина: восемь комочков в ряд и один повыше – для шамаша.',
      'Ханукия из пробок, картона и фольги. Склеиваем, раскрашиваем и ставим у окна (без огня).',
      'Ханукия из конструктора или картона с чертежом на бумаге перед сборкой. Фотографируем и отправляем бабушке и дедушке.'] },
    { t: 'Раскрашиваем и рассказываем', a: [
      'Раскраски на Хануку – в телефоне или распечатанные. <a href="/kodesh/chanuka/tzviya/ru/">К раскраскам</a>',
      'Кукольный театр из носков: рассказываем историю Хасмонеев, и каждый ребёнок озвучивает персонажа.',
      'Комикс из четырёх квадратов о чуде с кувшинчиком масла. Кто хочет, добавляет реплики в облачках.'] },
    { t: 'День дрейдла', a: [
      'Гонка дрейдлов на столе: чей крутится дольше всех? <a href="/kodesh/chanuka/sevivon/ru/">Дрейдл в телефоне</a>',
      'Игра в дрейдл с банком из конфет или фасоли, по настоящим правилам.',
      'Делаем дрейдл из картона и палочки и проверяем, как форма влияет на вращение.'] },
    { t: 'Ханукальная кухня', a: [
      'Украшаем печенье или ломтики хлеба в форме дрейдла пастой и конфетами.',
      'Замешиваем тесто и вместе со взрослым катаем шарики для суфганийот (жарит только взрослый).',
      'Сами готовим латкес на всю семью, а взрослый стоит рядом со сковородой. <a href="/kodesh/chanuka/matkonim/ru/">К рецептам</a>'] },
    { t: 'Маленькое доброе дело', a: [
      'Рисуем открытку «Радостной Хануки» соседу или бабушке и вместе её относим.',
      'Готовим записку с благодарностью воспитательнице, учителю или охраннику и добавляем конфету.',
      'Звоним пожилому или одинокому человеку и желаем радостной Хануки. <a href="/kodesh/chanuka/chesed/ru/">Ещё идеи добрых дел</a>'] },
    { t: 'Прогулка по ханукиям', a: [
      'После зажигания свечей идём на короткую прогулку по району и считаем ханукии в окнах.',
      'Кто найдёт больше всего ханукий в окнах? Каждый записывает, а в конце сравниваем.',
      'Фотографируем самую красивую ханукию в районе (с улицы, не заходя внутрь) и собираем семейный альбом праздника.'] },
    { t: 'Вечер песен', a: [
      'Поём вместе у свечей, придумав движения руками к каждой песне.',
      'Каждый ребёнок выбирает песню и разучивает её со всей семьёй. <a href="/kodesh/chanuka/shiron/ru/">К сборнику песен</a>',
      'Записываем, как семья поёт «Маоз цур», и отправляем бабушке и дедушке.'] },
    { t: 'Зот Ханука', a: [
      'Каждый рассказывает о маленьком чуде, случившемся с ним за год, и все вместе зажигают свечи.',
      'Семейная викторина в двух командах и маленький приз победителям. <a href="/kodesh/chanuka/chidon/ru/">К викторине</a>',
      'Пишем себе письмо «Что я хочу прибавить в следующем году» и храним его до следующей Хануки.'] }
  ];
  var st = { done: {}, cur: 0 }, first = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.done) st.done = sv.done; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ done: st.done })); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, day: st.cur + 1 }); }
  var NUM = ['1', '2', '3', '4', '5', '6', '7', '8'];

  function tabs() {
    $('cf-tabs').innerHTML = DAYS.map(function (d, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === st.cur) + '"' + (st.done[i] ? ' class="done"' : '') + '>День ' + NUM[i] + (st.done[i] ? ' ✓' : '') + '</button>';
    }).join('');
    $('cf-tabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.cur = +b.getAttribute('data-i'); show(); used('day'); }; });
  }
  function show() {
    var d = DAYS[st.cur];
    $('cf-title').textContent = 'День ' + NUM[st.cur] + ' Хануки: ' + d.t;
    $('cf-ideas').innerHTML = d.a.map(function (x, j) { return '<li><b>' + AGES[j] + '</b><span>' + x + '</span></li>'; }).join('');
    $('cf-done').textContent = st.done[st.cur] ? '✓ Сделали! (отменить)' : 'Сделали сегодня ✓';
    $('cf-done').className = 'btn ' + (st.done[st.cur] ? 'btn-line' : 'btn-gold');
    var plain = d.a.map(function (x, j) { return '• ' + AGES[j] + ': ' + x.replace(/<[^>]+>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').trim(); }).join('\n');
    $('cf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Идея на ханукальные каникулы – день ' + NUM[st.cur] + ': ' + d.t + '\n' + plain + '\n\nИдея на каждый день, дома и бесплатно:\n' + location.origin + '/kodesh/chanuka/chufsha/ru/');
    var sh = '';
    if (first) {
      var dd = new Date(first.getFullYear(), first.getMonth(), first.getDate() + st.cur);
      sh = (dd.getDay() === 6 ? '🕯️ В этом году этот день выпадает на Шаббат: выбирайте только то, что разрешено в Шаббат (без лепки из теста, склеивания, письма, фотографирования и записи). ' : '') + 'В этом году: ' + dd.getDate() + '.' + (dd.getMonth() + 1) + '.';
    }
    $('cf-shabbat').textContent = sh;
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $('cf-count').textContent = n ? 'Отмечено: ' + n + ' из 8 дней' + (n === 8 ? ' – молодцы! 🎉' : '') : '';
    tabs();
  }
  $('cf-done').onclick = function () { st.done[st.cur] = st.done[st.cur] ? 0 : 1; save(); show(); if (st.done[st.cur]) used('done'); };
  $('cf-wa').addEventListener('click', function () { used('wa'); });
  $('cf-print').onclick = function () {
    $('cf-all').innerHTML = DAYS.map(function (d, i) {
      return '<div class="cf-p"><h3>День ' + NUM[i] + ': ' + d.t + '</h3><ul>' + d.a.map(function (x, j) { return '<li><b>' + AGES[j] + ':</b> ' + x.replace(/<a [^>]*>.*?<\/a>/g, '') + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    used('print'); window.print();
  };

  // היום הנוכחי של חנוכה, אם אנחנו בתוך החג
  function today() {
    var H = window.hebcal; if (!H) return;
    var now = new Date(), hy = new H.HDate(now).getFullYear();
    var f = new H.HDate(25, H.months.KISLEV, hy).greg(), d = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(f.getFullYear(), f.getMonth(), f.getDate())) / 864e5);
    first = f;
    if (d >= 0 && d < 8) st.cur = d;
    show();
    if (d >= 0 && d < 8) return;
    else if (d < 0) $('cf-when').textContent = 'Первый день Хануки в этом году: ' + f.getDate() + '.' + (f.getMonth() + 1) + ' (первую свечу зажигают накануне вечером).';
  }
  show();
  (function wait(n) { if (window.hebcal) today(); else if (n < 40) setTimeout(function () { wait(n + 1); }, 120); })(0);
})();
