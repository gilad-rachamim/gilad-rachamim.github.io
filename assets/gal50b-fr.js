/* גל 50, קבוצה b: סליחות, כפרות, תרומות ומעשרות */
(function () {
  'use strict';

  var HEB = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  var DAY = 86400000;

  function heb(t) {
    var o = {};
    HEB.formatToParts(new Date(t)).forEach(function (x) { o[x.type] = x.value; });
    return { d: parseInt(o.day, 10), m: o.month, y: parseInt(o.year, 10) };
  }
  function weekday(t) { return new Date(t).getUTCDay(); }
  function dmy(t) {
    var d = new Date(t);
    return d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.' + d.getUTCFullYear();
  }
  function find(from, month, day) {
    for (var i = 0; i < 800; i++) {
      var h = heb(from + i * DAY);
      if (h.m === month && h.d === day) return from + i * DAY;
    }
    return null;
  }
  // תאריכי הסליחות של המחזור הנוכחי או הקרוב (עד ערב יום הכיפורים)
  function selichot(now) {
    var yk = find(now, 'Tishri', 9);
    var elul = find(yk - 60 * DAY, 'Elul', 1);
    var rh = find(elul, 'Tishri', 1);
    var sef = elul + DAY;
    if (weekday(sef) === 6) sef += DAY;
    var ash = rh - DAY;
    while (weekday(ash) !== 0) ash -= DAY;
    if (weekday(rh) === 1 || weekday(rh) === 2) ash -= 7 * DAY;
    return { sef: sef, ash: ash, end: yk, year: heb(rh).y };
  }
  // שנת המעשר: ירקות לפי א' בתשרי, פירות ואתרוג לפי ט"ו בשבט
  function tithe(t, kind) {
    var h = heb(t), y = h.y;
    var beforeShevat15 = ['Tishri', 'Heshvan', 'Kislev', 'Tevet'].indexOf(h.m) >= 0 || (h.m === 'Shevat' && h.d < 15);
    if (kind !== 'veg' && beforeShevat15) y -= 1;
    var c = y % 7;
    var type = (c === 0 || h.y % 7 === 0) ? 'shmita' : (c === 3 || c === 6) ? 'ani' : 'sheni';
    return { year: y, cycle: c, type: type };
  }
  function hebYear(y) {
    var letters = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [16, 'טז'], [15, 'טו'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    var n = y % 1000, s = '';
    letters.forEach(function (l) { while (n >= l[0]) { s += l[1]; n -= l[0]; } });
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { selichot: selichot, tithe: tithe, hebYear: hebYear, heb: heb };
  if (typeof document === 'undefined') return;

  function noonToday() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  }

  function initSlichot(root) {
    var q = function (a) { return root.querySelector('[data-g50-' + a + ']'); };
    var book = q('book'), jump = q('jump'), size = 1.25;
    var now = noonToday(), s = selichot(now);
    var msg = now >= s.sef && now <= s.end ? 'Nous sommes dans les jours des Séli’hot. ' : '';
    q('when').textContent = msg + 'Séli’hot avant Roch Hachana ' + hebYear(s.year) + ' : Séfarades à partir du ' + dmy(s.sef) + ', Ashkénazes à partir du ' + dmy(s.ash) + ', jusqu’à la veille de Yom Kippour, le ' + dmy(s.end) + '. On les dit à partir de la nuit ou de l’aube de ce jour.';
    function go(id) {
      var h = root.querySelector('#' + id);
      book.scrollTop += h.getBoundingClientRect().top - book.getBoundingClientRect().top - 6;
    }
    jump.addEventListener('change', function () { go(jump.value); });
    q('top').addEventListener('click', function () { book.scrollTop = 0; jump.selectedIndex = 0; });
    function resize(step) { size = Math.min(2.2, Math.max(1, size + step)); book.style.fontSize = size + 'rem'; }
    q('bigger').addEventListener('click', function () { resize(0.15); });
    q('smaller').addEventListener('click', function () { resize(-0.15); });
  }

  function initKaparot(root) {
    var q = function (a) { return root.querySelector('[data-g50-' + a + ']'); };
    var who = q('who'), what = q('what'), n = q('n'), sum = q('sum'), said = 0;
    function count() { q('count').textContent = said >= 3 ? 'Dit 3 fois sur 3. Vous pouvez passer à la personne suivante.' : 'Dit ' + said + ' fois sur 3'; }
    function show() {
      var key = what.value + who.value;
      root.querySelectorAll('[data-g50-txt]').forEach(function (p) { p.hidden = p.getAttribute('data-g50-txt') !== key; });
      q('blood').hidden = what.value !== 't';
      said = 0;
      count();
    }
    function total() {
      var people = Math.floor(Number(n.value)), money = Number(sum.value);
      var ok = people >= 1 && money >= 0 && n.value !== '' && sum.value !== '';
      q('total').textContent = ok ? people + ' personnes × ' + money + ' ₪ = ' + Math.round(people * money * 100) / 100 + ' ₪ pour la tsédaka' : 'Indiquez le nombre de personnes et la somme.';
    }
    who.addEventListener('change', show);
    what.addEventListener('change', show);
    q('said').addEventListener('click', function () { if (said < 3) said++; count(); });
    q('reset').addEventListener('click', function () { said = 0; count(); });
    n.addEventListener('input', total);
    sum.addEventListener('input', total);
    show();
    total();
  }

  function initTrumot(root) {
    var q = function (a) { return root.querySelector('[data-g50-' + a + ']'); };
    var status = q('status'), kind = q('kind'), date = q('date'), gram = q('gram'), revai = q('revai');
    var names = { veg: 'Légumes cueillis', fruit: 'Fruits de l’arbre formés', etrog: 'Étrog cueilli' };
    var now = new Date(noonToday()).toISOString().slice(0, 10);
    date.value = now;
    function block(k, on) { root.querySelector('[data-g50-block="' + k + '"]').hidden = !on; }
    function update() {
      q('datelabel').textContent = kind.value === 'fruit' ? 'Date de formation du fruit' : 'Date de cueillette';
      revai.parentNode.hidden = kind.value === 'veg';
      var t = Date.parse(date.value + 'T12:00:00Z');
      var r = isNaN(t) ? null : tithe(t, kind.value);
      var ok = r && r.type !== 'shmita';
      var vadai = status.value === 'vadai';
      block('safek', ok && !vadai);
      block('bracha', ok && vadai);
      block('sheni', ok && vadai && r.type === 'sheni');
      block('ani', ok && vadai && r.type === 'ani');
      block('revai', ok && vadai && kind.value !== 'veg' && revai.checked);
      var out = q('result');
      if (!r) { out.textContent = 'Choisissez une date.'; return; }
      var head = names[kind.value] + ' le ' + dmy(t) + ': ';
      if (!ok) { out.textContent = head + 'C’est une année de chemita ou un produit de chemita. Les règles diffèrent : n’utilisez pas ce texte et demandez à un rav.'; return; }
      var g = Number(gram.value);
      out.textContent = head + 'Année ' + hebYear(r.year) + ', année ' + r.cycle + ' du cycle de la chemita, ' + (r.type === 'ani' ? 'maasser ani' : 'maasser chéni') + '.' +
        (g > 0 ? ' On prélève un peu plus de ' + Math.round(g) / 100 + ' g (un pour cent).' : '');
    }
    [status, kind, date, revai].forEach(function (e) { e.addEventListener('change', update); });
    gram.addEventListener('input', update);
    update();
  }

  var init = { slichot: initSlichot, kaparot: initKaparot, trumot: initTrumot };
  document.querySelectorAll('[data-g50]').forEach(function (root) {
    var f = init[root.getAttribute('data-g50')];
    if (f) f(root);
  });
})();
