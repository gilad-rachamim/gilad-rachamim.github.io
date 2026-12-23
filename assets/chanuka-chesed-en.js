// SPDX-License-Identifier: GPL-3.0-or-later
// נר של חסד: מעשה טוב משפחתי קטן לכל לילה של חנוכה. בכל לילה שלוש הצעות לבחירה,
// מסמנים "עשינו" ונר נדלק בחנוכייה. הכול נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ch-app')) return;
  var KEY = 'kodesh-chanuka-chesed';
  var NUM = ['', '1', '2', '3', '4', '5', '6', '7', '8'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'];
  // [נושא הלילה, [שלוש הצעות]]
  var N = [
    ['Light at home', ['Everyone says thank you to everyone at home, in one sentence.', 'Set the table together and prepare the candle lighting.', 'Write a small note saying “I love you” and hide it for someone at home.']],
    ['Grandparents', ['Call Grandma and Grandpa and sing them a Chanukah song.', 'Send them a photo of the lit menorah with a blessing.', 'Draw them a picture and send it, or bring it on your next visit.']],
    ['Neighbors', ['Bring a neighbor a sufganiyah or a latke with a note: “Happy Chanukah”.', 'Ask an elderly neighbor whether they need help with shopping.', 'Make a greeting card for the building and hang it at the entrance.']],
    ['Someone alone', ['Call someone who lives alone and ask how they are.', 'Invite someone who is alone to the candle lighting or a meal.', 'Send a warm message to someone you haven’t talked to in a long time.']],
    ['Tzedakah', ['Everyone puts a coin from their Chanukah gelt in the charity box.', 'Choose together a game or garment you don’t use and give it to someone who needs it.', 'Buy one food item and bring it to the community collection.']],
    ['Soldiers and their families', ['Write a thank-you letter to a soldier.', 'Draw pictures for soldiers and send them through school or the community.', 'Help a family whose dad or mom is on reserve duty: a cake, playing with the children, a warm message.']],
    ['A kind word', ['Everyone writes words of praise to a teacher, kindergarten teacher or youth leader.', 'An evening without a bad word about anyone – whoever manages it gets a sufganiyah.', 'Everyone says something good about the person sitting next to them.']],
    ['Light for the world', ['Go out together and pick up litter in the garden or street.', 'Share a family recipe with friends or neighbors.', 'Sit together and tell: which act of kindness this week did we love most?']]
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
    $('ch-top').innerHTML = menorah() + '<p class="ch-cnt"><b>' + c + '</b> of 8 candles of kindness' + (c === 8 ? ' – well done! 🕎' : '') + '</p>' +
      (t ? '<p class="cn-sm">Tonight: candle ' + NUM[t] + '</p>' : (first && noon(new Date()) < first ? '<p class="cn-sm">We begin with the first candle, ' + DAYS[first.getDay()] + ' ' + first.getDate() + '.' + (first.getMonth() + 1) + ' in the evening</p>' : ''));
    var h = '';
    for (var n = 1; n <= 8; n++) {
      var p = st.pick[n] || 0, idea = N[n - 1][1][p], dt = first ? add(first, n - 1) : null;
      h += '<article class="ch-n' + (n === t ? ' now' : '') + (st.done[n] ? ' done' : '') + '" id="n' + n + '">' +
        '<p class="ch-k">Candle ' + NUM[n] + (dt ? ' · ' + DAYS[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) : '') + (n === t ? ' · <b>Tonight</b>' : '') + '</p>' +
        '<h3>' + esc(N[n - 1][0]) + '</h3><p class="ch-idea">' + esc(idea) + '</p>' +
        '<div class="ch-act no-print"><button type="button" class="btn btn-sm ' + (st.done[n] ? 'btn-gold' : 'btn-line') + '" data-done="' + n + '">' + (st.done[n] ? '✓ We did it!' : 'We did it') + '</button>' +
        '<button type="button" class="btn btn-sm btn-line" data-next="' + n + '">Another idea</button>' +
        '<a class="btn btn-sm btn-line" target="_blank" rel="noopener" data-wa="' + n + '" href="https://wa.me/?text=' + encodeURIComponent('A candle of kindness – candle ' + NUM[n] + ' of Chanukah 🕎\n' + idea + '\n\nOne small good deed for each night, for the family:\n' + location.origin + '/kodesh/chanuka/chesed/') + '"><svg class="ic"><use href="#wa"/></svg> Share</a></div></article>';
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
  $('ch-reset').onclick = function () { if (confirm('Clear the checkmarks and start over?')) { st = { done: {}, pick: {} }; save(); draw(); } };

  draw();
  (function wait() {
    if (window.hebcal) { try { first = firstEvening(window.hebcal, new Date()); } catch (e) {} draw(); var m = /^#n(\d)$/.exec(location.hash); var t = m ? +m[1] : tonight(); if (t && $('n' + t) && location.hash) $('n' + t).scrollIntoView(); }
    else setTimeout(wait, 120);
  })();
})();
