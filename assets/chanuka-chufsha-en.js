// SPDX-License-Identifier: GPL-3.0-or-later
// לוח פעילות לחופשת חנוכה – /kodesh/chanuka/chufsha/
// רעיון לכל יום, בבית ובחינם, לשלוש קבוצות גיל. מסמנים "עשינו" (נשמר בטלפון).
(function () {
  'use strict';
  var TOOL = 'chanuka_chufsha', KEY = 'kodesh-chanuka-chufsha';
  function $(id) { return document.getElementById(id); }
  var AGES = ['Little ones (3–6)', 'School age (7–10)', 'Older (11 and up)'];
  var DAYS = [
    { t: 'Build a chanukiah', a: [
      'A chanukiah from play dough or modelling clay: eight lumps in a row and a taller one for the shamash.',
      'A chanukiah from bottle caps, cardboard and foil. Glue, color and set it by the window (no flame).',
      'A chanukiah from Lego or cardboard, sketched on paper before building. Photograph it and send it to Grandma and Grandpa.'] },
    { t: 'Color and tell', a: [
      'Hanukkah coloring pages – on the phone or printed. <a href="/kodesh/chanuka/tzviya/">To the coloring pages</a>',
      'Sock puppet theatre: tell the story of the Hasmoneans, with each child voicing a character.',
      'A four-panel comic about the miracle of the jar of oil. Add speech bubbles if you like.'] },
    { t: 'Dreidel day', a: [
      'Dreidel race on the table: whose spins longest? <a href="/kodesh/chanuka/sevivon/">Dreidel on your phone</a>',
      'Play dreidel with a pot of candies or beans, by the real rules.',
      'Make a dreidel from cardboard and a stick, and test how the shape changes the spin.'] },
    { t: 'Hanukkah kitchen', a: [
      'Decorate cookies or bread slices cut like dreidels, with spread and sprinkles.',
      'Knead dough and roll balls for doughnuts with an adult (only the adult fries).',
      'Make latkes for the whole family yourselves, with an adult by the pan. <a href="/kodesh/chanuka/matkonim/">To the recipes</a>'] },
    { t: 'A small kindness', a: [
      'Draw a "Happy Hanukkah" picture for a neighbor or Grandma and deliver it together.',
      'Make a thank-you note for your teacher or the guard, and add a candy.',
      'Call an elderly or lonely person and wish them a happy Hanukkah. <a href="/kodesh/chanuka/chesed/">More kindness ideas</a>'] },
    { t: 'Chanukiah tour', a: [
      'After candle lighting, take a short walk around the neighborhood and count chanukiot in the windows.',
      'Who can spot the most chanukiot in windows? Everyone keeps count and compares at the end.',
      'Photograph the prettiest chanukiah in the neighborhood (from the street, without going in) and make a family holiday album.'] },
    { t: 'Song night', a: [
      'Sing together by the candles, with hand motions for each song.',
      'Each child picks a song and teaches it to the whole family. <a href="/kodesh/chanuka/shiron/">To the songbook</a>',
      'Record the family singing Maoz Tzur and send it to Grandma and Grandpa.'] },
    { t: 'Zot Chanukah', a: [
      'Each person shares a small miracle from this year, then light together.',
      'A family quiz in two teams, with a small prize for the winners. <a href="/kodesh/chanuka/chidon/">To the quiz</a>',
      'Write yourself a letter, "What I want to add next year", and keep it until next Hanukkah.'] }
  ];
  var st = { done: {}, cur: 0 }, first = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.done) st.done = sv.done; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ done: st.done })); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, day: st.cur + 1 }); }
  var NUM = ['1', '2', '3', '4', '5', '6', '7', '8'];

  function tabs() {
    $('cf-tabs').innerHTML = DAYS.map(function (d, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === st.cur) + '"' + (st.done[i] ? ' class="done"' : '') + '>Day ' + NUM[i] + (st.done[i] ? ' ✓' : '') + '</button>';
    }).join('');
    $('cf-tabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.cur = +b.getAttribute('data-i'); show(); used('day'); }; });
  }
  function show() {
    var d = DAYS[st.cur];
    $('cf-title').textContent = 'Day ' + NUM[st.cur] + ' of Hanukkah: ' + d.t;
    $('cf-ideas').innerHTML = d.a.map(function (x, j) { return '<li><b>' + AGES[j] + '</b><span>' + x + '</span></li>'; }).join('');
    $('cf-done').textContent = st.done[st.cur] ? '✓ Done! (undo)' : 'We did it today ✓';
    $('cf-done').className = 'btn ' + (st.done[st.cur] ? 'btn-line' : 'btn-gold');
    var plain = d.a.map(function (x, j) { return '• ' + AGES[j] + ': ' + x.replace(/<[^>]+>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').trim(); }).join('\n');
    $('cf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('An idea for Hanukkah break – day ' + NUM[st.cur] + ': ' + d.t + '\n' + plain + '\n\nAn idea for every day, at home and free:\n' + location.origin + '/kodesh/chanuka/chufsha/');
    var sh = '';
    if (first) {
      var dd = new Date(first.getFullYear(), first.getMonth(), first.getDate() + st.cur);
      sh = (dd.getDay() === 6 ? '🕯️ This year this day falls on Shabbat: choose only what\'s permitted on Shabbat (no play dough, gluing, writing, photos or recording). ' : '') + 'This year: ' + dd.getDate() + '.' + (dd.getMonth() + 1) + '.';
    }
    $('cf-shabbat').textContent = sh;
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $('cf-count').textContent = n ? 'You\'ve done ' + n + ' of 8 days' + (n === 8 ? ' – well done! 🎉' : '') : '';
    tabs();
  }
  $('cf-done').onclick = function () { st.done[st.cur] = st.done[st.cur] ? 0 : 1; save(); show(); if (st.done[st.cur]) used('done'); };
  $('cf-wa').addEventListener('click', function () { used('wa'); });
  $('cf-print').onclick = function () {
    $('cf-all').innerHTML = DAYS.map(function (d, i) {
      return '<div class="cf-p"><h3>Day ' + NUM[i] + ': ' + d.t + '</h3><ul>' + d.a.map(function (x, j) { return '<li><b>' + AGES[j] + ':</b> ' + x.replace(/<a [^>]*>.*?<\/a>/g, '') + '</li>'; }).join('') + '</ul></div>';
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
    else if (d < 0) $('cf-when').textContent = 'The first day of Hanukkah this year: ' + f.getDate() + '.' + (f.getMonth() + 1) + ' (the first candle is the evening before).';
  }
  show();
  (function wait(n) { if (window.hebcal) today(); else if (n < 40) setTimeout(function () { wait(n + 1); }, 120); })(0);
})();
