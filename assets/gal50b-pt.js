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
    return d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCFullYear();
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
    return String(y);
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
    var msg = now >= s.sef && now <= s.end ? 'Estamos nos dias de Selichot. ' : '';
    q('when').textContent = msg + 'Selichot antes de Rosh Hashaná ' + hebYear(s.year) + ': sefarditas desde o ' + dmy(s.sef) + ', asquenazitas desde o ' + dmy(s.ash) + ', até a véspera de Yom Kipur, o ' + dmy(s.end) + '. Recitam-se a partir da noite ou da alvorada desse dia.';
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
    function count() { q('count').textContent = said >= 3 ? 'Dito 3 de 3 vezes. Pode passar à pessoa seguinte.' : 'Dito ' + said + ' de 3 vezes'; }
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
      q('total').textContent = ok ? 'Pessoas: ' + people + ' × ' + money + ' ₪ = ' + Math.round(people * money * 100) / 100 + ' ₪ para tsedacá' : 'Indique a quantidade de pessoas e o valor.';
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
    var names = { veg: 'Verduras colhidas', fruit: 'Frutos da árvore formados', etrog: 'Etrog colhido' };
    var now = new Date(noonToday()).toISOString().slice(0, 10);
    date.value = now;
    function block(k, on) { root.querySelector('[data-g50-block="' + k + '"]').hidden = !on; }
    function update() {
      q('datelabel').textContent = kind.value === 'fruit' ? 'Data de formação do fruto' : 'Data da colheita';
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
      if (!r) { out.textContent = 'Escolha uma data.'; return; }
      var head = names[kind.value] + ' em ' + dmy(t) + ': ';
      if (!ok) { out.textContent = head + 'É ano de shemitá ou um produto de shemitá. As regras são diferentes: não use este texto e consulte um rabino.'; return; }
      var g = Number(gram.value);
      out.textContent = head + 'Ano ' + hebYear(r.year) + ', ano ' + r.cycle + ' do ciclo de shemitá, ' + (r.type === 'ani' ? 'maaser aní' : 'maaser sheni') + '.' +
        (g > 0 ? ' Separa-se um pouco mais de ' + Math.round(g) / 100 + ' g (um por cento).' : '');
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
