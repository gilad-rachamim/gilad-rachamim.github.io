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
    var letters = [[400, 'а'], [300, 'В'], [200, 'к'], [100, 'ק'], [90, 'צ'], [80, 'Р'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'от '], [30, 'тебе'], [20, 'а'], [16, 'טז'], [15, 'טו'], [10, 'а'], [9, 'ט'], [8, 'ח'], [7, 'Ж'], [6, 'мне'], [5, 'а'], [4, 'Ср'], [3, 'Вт'], [2, 'Дата: '], [1, 'А']];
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
    var msg = now >= s.sef && now <= s.end ? 'Сейчас дни Слихот. ' : '';
    q('when').textContent = msg + 'Слихот перед Рош ха-Шана ' + hebYear(s.year) + ': восточные общины с ' + dmy(s.sef) + ', ашкеназы с ' + dmy(s.ash) + ', и до кануна Йом Кипура ' + dmy(s.end) + '. Читать начинают ночью или перед рассветом этого дня.';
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
    function count() { q('count').textContent = said >= 3 ? 'Произнесено 3 раза из 3. Можно переходить к следующему человеку.' : 'Произнесено ' + said + ' из 3 раз'; }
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
      q('total').textContent = ok ? people + ' чел. × ' + money + ' ₪ = ' + Math.round(people * money * 100) / 100 + ' ₪ на цдаку' : 'Укажите число людей и сумму.';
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
    var names = { veg: 'Сорванные овощи', fruit: 'Завязавшиеся плоды деревьев', etrog: 'Сорванный этрог' };
    var now = new Date(noonToday()).toISOString().slice(0, 10);
    date.value = now;
    function block(k, on) { root.querySelector('[data-g50-block="' + k + '"]').hidden = !on; }
    function update() {
      q('datelabel').textContent = kind.value === 'fruit' ? 'Дата завязи плодов' : 'Дата сбора';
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
      if (!r) { out.textContent = 'Выберите дату.'; return; }
      var head = names[kind.value] + ' в' + dmy(t) + ': ';
      if (!ok) { out.textContent = head + 'Это год шмиты или урожай года шмиты. Законы здесь другие: не пользуйтесь этим текстом и спросите раввина.'; return; }
      var g = Number(gram.value);
      out.textContent = head + 'Год ' + hebYear(r.year) + ', год ' + r.cycle + ' цикла шмиты, ' + (r.type === 'ani' ? 'маасер ани' : 'Маасер шени') + '.' +
        (g > 0 ? ' Отделяют чуть больше ' + Math.round(g) / 100 + ' г (один процент).' : '');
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
