// SPDX-License-Identifier: GPL-3.0-or-later
/* "הלוח המשפחתי" (/kodesh/luach-ivri/): ימי הולדת ואזכרות לפי תאריך עברי, בתוך הלוח ובהדפסה.
   החישוב: @hebcal/core (window.hebcal). הרשימה נשמרת רק בטלפון (HKResult), שום דבר לא נשלח לשרת.
   הקובץ נטען גם ב-node לבדיקות (module.exports). */
(function (root) {
  'use strict';

  // מילים לדפים בשפה אחרת (לפי <html lang>); בעברית אין כאן כלום והטקסט נשאר כמו בקוד
  function ord(n) { var b = n % 100, a = n % 10; return n + (b > 10 && b < 14 ? 'th' : a === 1 ? 'st' : a === 2 ? 'nd' : a === 3 ? 'rd' : 'th'); }
  function ru(n, a, b, c) { var x = n % 100, y = n % 10; return n + ' ' + (x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c); }
  var LANGS = {
    en: {
      thirty: 'This month has no 30th day. Choose another day.',
      wasLeap: 'That year was a leap year. Choose Adar I or Adar II.',
      oneAdar: 'That year had only one Adar. Choose “Adar (regular year)”.',
      noDay: 'That year the month did not have this day. Check the day.',
      regular: ' (regular year)',
      bday: function (n, name) { return 'Hebrew birthday' + (n > 0 ? ' (age ' + n + ')' : '') + ' – ' + name; },
      azk: function (n, name) { return 'Yahrzeit – ' + name + (n > 0 ? ' (' + ord(n) + ' year)' : ''); },
      when: function (n) { return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'; },
      pickG: 'Choose a Gregorian date.', checkY: 'Check the year.',
      badY: 'Saisissez une année hébraïque, par exemple 5750 ou תש״נ, ou laissez vide.',
      next: 'Next date: ', listH: 'Birthdays and yahrzeits by the Hebrew date:', eve: 'The Hebrew day begins the evening before.',
      url: 'hakelim.com/kodesh/luach-ivri/en', see: 'View in calendar', del: 'Delete', of: ': ',
      name: 'Type a name.', added: function (n) { return n + ' is on the calendar.'; },
      noSave: ' Your browser does not allow saving, so the list will be erased when you close the page.',
      exName: 'Grandma Rachel', example: 'This is an example. To add it, tap “Add to calendar”.',
      gone: function (n) { return n + ' was removed from the list.'; },
      ask: 'Delete the whole list from this phone?', cleared: 'The list was deleted.',
      barTitle: 'Birthdays and yahrzeits', sheetH: 'Birthdays and yahrzeits by the Hebrew date', thE: 'Event', thN: 'Next date'
    },
    fr: {
      thirty: 'Ce mois n’a pas de 30e jour. Choisissez un autre jour.',
      wasLeap: 'Cette année était embolismique. Choisissez Adar I ou Adar II.',
      oneAdar: 'Cette année n’avait qu’un seul Adar. Choisissez « Adar (année ordinaire) ».',
      noDay: 'Cette année-là, le mois n’avait pas ce jour. Vérifiez le jour.',
      regular: ' (année ordinaire)',
      bday: function (n, name) { return 'Anniversaire hébraïque' + (n > 0 ? ' (' + n + (n > 1 ? ' ans' : ' an') + ')' : '') + ' – ' + name; },
      azk: function (n, name) { return 'Azkara – ' + name + (n > 0 ? ' (' + (n === 1 ? '1re' : n + 'e') + ' année)' : ''); },
      when: function (n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; },
      pickG: 'Choisissez une date grégorienne.', checkY: 'Vérifiez l’année.',
      badY: 'Écrivez une année hébraïque, par exemple 5750 ou תש״נ, ou laissez vide.',
      next: 'Prochaine date\u00a0: ', listH: 'Anniversaires et azkarot selon la date hébraïque\u00a0:', eve: 'Le jour hébraïque commence la veille au soir.',
      url: 'hakelim.com/kodesh/luach-ivri/fr', see: 'Voir dans le calendrier', del: 'Supprimer', of: '\u00a0: ',
      name: 'Écrivez un nom.', added: function (n) { return n + ' est dans le calendrier.'; },
      noSave: ' Le navigateur ne permet pas d’enregistrer\u00a0: la liste sera effacée quand vous fermerez la page.',
      exName: 'Grand-mère Rachel', example: 'Ceci est un exemple. Pour l’ajouter, touchez « Ajouter au calendrier ».',
      gone: function (n) { return n + ' a été retiré de la liste.'; },
      ask: 'Supprimer toute la liste de ce téléphone\u00a0?', cleared: 'La liste a été supprimée.',
      barTitle: 'Anniversaires et azkarot', sheetH: 'Anniversaires et azkarot selon la date hébraïque', thE: 'Événement', thN: 'Prochaine date'
    },
    ru: {
      thirty: 'В этом месяце нет 30-го числа. Выберите другой день.',
      wasLeap: 'Тот год был високосным. Выберите Адар I или Адар II.',
      oneAdar: 'В том году был только один Адар. Выберите «Адар (обычный год)».',
      noDay: 'В том году в этом месяце не было такого дня. Проверьте день.',
      regular: ' (обычный год)',
      bday: function (n, name) { return 'День рождения по еврейскому календарю' + (n > 0 ? ' (' + ru(n, 'год', 'года', 'лет') + ')' : '') + ' – ' + name; },
      azk: function (n, name) { return 'Йорцайт – ' + name + (n > 0 ? ' (' + n + '-й год)' : ''); },
      when: function (n) { return n === 0 ? 'сегодня' : n === 1 ? 'завтра' : 'через ' + ru(n, 'день', 'дня', 'дней'); },
      pickG: 'Выберите григорианскую дату.', checkY: 'Проверьте год.',
      badY: 'Saisissez une année hébraïque, par exemple 5750 ou תש״נ, ou laissez vide.',
      next: 'Ближайшая дата: ', listH: 'Дни рождения и йорцайты по еврейской дате:', eve: 'Еврейский день начинается накануне вечером.',
      url: 'hakelim.com/kodesh/luach-ivri/ru', see: 'Показать в календаре', del: 'Удалить', of: ': ',
      name: 'Напишите имя.', added: function (n) { return 'Добавлено в календарь: ' + n + '.'; },
      noSave: ' Браузер не разрешает сохранять, поэтому список сотрётся, когда вы закроете страницу.',
      exName: 'Бабушка Рахель', example: 'Это пример. Чтобы добавить его, нажмите «Добавить в календарь».',
      gone: function (n) { return 'Удалено из списка: ' + n + '.'; },
      ask: 'Удалить весь список из телефона?', cleared: 'Список удалён.',
      barTitle: 'Дни рождения и йорцайты', sheetH: 'Дни рождения и йорцайты по еврейской дате', thE: 'Событие', thN: 'Ближайшая дата'
    }
  };
  var LG = typeof document === 'undefined' ? '' : (document.documentElement.lang || 'he').slice(0, 2);
  var W = LANGS[LG] || null;

  // ---------- חישוב ----------
  // פריט: { n: שם, t: 'b' יום הולדת / 'y' אזכרה, d, m: מספר חודש ב-hebcal או 'A' (אדר של שנה רגילה), y: שנה עברית או 0, a: '2' / '1' / 'b' }
  // מחזיר את הימים (HDate) שבהם חל האירוע בשנה העברית hy.
  function occ(H, it, hy) {
    var HD = H.HDate, leap = HD.isLeapYear(hy), m, d, dim, hd, g;
    if (it.y && (it.t === 'y' ? hy <= it.y : hy < it.y)) return [];
    if (it.m === 'A' && leap) {
      return (it.a === 'b' ? [12, 13] : it.a === '1' ? [12] : [13]).map(function (k) { return new HD(it.d, k, hy); });
    }
    m = it.m === 'A' ? 12 : it.m;
    if (it.y) {
      hd = new HD(it.d, m, it.y);
      if (hy === it.y) return [hd];
      g = it.t === 'y' ? H.HebrewCalendar.getYahrzeit(hy, hd) : H.HebrewCalendar.getBirthdayOrAnniversary(hy, hd);
      return g ? [new HD(g)] : [];
    }
    if (m === 13 && !leap) m = 12;
    d = it.d; dim = HD.daysInMonth(m, hy);
    if (d <= dim) return [new HD(d, m, hy)];
    hd = new HD(dim, m, hy);   // אין ל׳ השנה: אזכרה בכ״ט, יום הולדת למחרת (א׳ בחודש הבא)
    return [it.t === 'y' ? hd : new HD(hd.abs() + 1)];
  }
  // '' כשהתאריך אפשרי, אחרת הסבר
  function check(H, it) {
    var HD = H.HDate, leap;
    if (!it.y) return it.d > 29 && [1, 3, 5, 7, 8, 9, 11, 12].indexOf(it.m) < 0 ? (W ? W.thirty : 'Ce mois n\'a pas de 30e jour. Choisissez un autre jour.') : '';
    leap = HD.isLeapYear(it.y);
    if (it.m === 'A' && leap) return W ? W.wasLeap : 'Cette année était une année embolismique. Choisissez Adar I ou Adar II.';
    if ((it.m === 12 || it.m === 13) && !leap) return W ? W.oneAdar : 'Cette année n\'avait qu\'un seul Adar. Choisissez « Adar (année ordinaire) ».';
    if (it.d > HD.daysInMonth(it.m === 'A' ? 12 : it.m, it.y)) return W ? W.noDay : 'Cette année-là, ce mois n\'avait pas ce jour. Vérifiez le jour.';
    return '';
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { occ: occ, check: check };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('li-fam')) return;

  function init() {
    var H = root.hebcal, HD = H.HDate, R = root.HKResult, ID = 'luach-fam';
    var L = W ? root.KODESH_IVRI_L : null, TOOL = 'luach_ivri' + (W ? '_' + LG : '');
    var WD = ['Dimanche', 'Lundi', 'Mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
    var MONTHS = [[7, 'Tichri'], [8, 'Heshvan'], [9, 'Kislev'], [10, 'Tevet'], [11, 'Chevat'], ['A', 'Adar (année ordinaire)'], [12, 'Adar I'], [13, 'Adar II'], [1, 'Nissan'], [2, 'Iyar'], [3, 'Sivan'], [4, 'Tamouz'], [5, 'Av'], [6, 'Eloul']];
    var stored = R && R.load(ID), items = stored && Array.isArray(stored.d) ? stored.d.filter(valid) : [], cache = {}, shownDay = '';

    function valid(it) { return !!(it && typeof it.n === 'string' && (it.t === 'b' || it.t === 'y') && it.d >= 1 && it.d <= 30 && (it.m === 'A' || (it.m >= 1 && it.m <= 13))); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function gem(n) { return H.gematriya(n); }
    function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
    function monthName(m, y) {
      if (L) return L.mon(m === 'A' ? 12 : m, m === 'A' ? false : y ? HD.isLeapYear(y) : true);
      if (m === 'A') return 'Adar';
      if (y && m === 12 && !HD.isLeapYear(y)) return 'Adar';
      return MONTHS.filter(function (x) { return x[0] === m; })[0][1];
    }
    function hlabel(hd) { if (L) return L.heb(hd.getDate(), hd.getMonth(), HD.isLeapYear(hd.getFullYear()), hd.getFullYear()); return gem(hd.getDate()) + ' à ' + monthName(hd.getMonth(), hd.getFullYear()) + ' ' + gem(hd.getFullYear()); }
    function noon(g) { return new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12); }
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function key(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
    function dmy(g) { return g.getDate() + '.' + (g.getMonth() + 1) + '.' + g.getFullYear(); }
    function save() { cache = {}; if (R) return R.save(ID, items); return false; }
    function title(it, hy) {
      var n = it.y ? hy - it.y : 0;
      if (W) return (it.t === 'b' ? W.bday : W.azk)(n, it.n);
      if (it.t === 'b') return 'Anniversaire' + (n > 0 ? ' ' + n : '') + ' – ' + it.n;
      return 'Commémoration – ' + it.n + (n > 0 ? ' (année ' + n + ')' : '');
    }
    // כל האירועים של שנה עברית, לפי תאריך לועזי
    function yearMap(hy) {
      if (cache[hy]) return cache[hy];
      var map = {};
      items.forEach(function (it) {
        occ(H, it, hy).forEach(function (hd) { var k = key(hd.greg()); (map[k] = map[k] || []).push({ it: it, text: title(it, hy) }); });
      });
      return (cache[hy] = map);
    }
    function onDay(k) {
      var p = k.split('-'), d = new Date(2000, 0, 1, 12);
      d.setFullYear(+p[0], +p[1] - 1, +p[2]);
      return yearMap(new HD(d).getFullYear())[k] || [];
    }

    // ---------- בתוך הלוח ----------
    function decorate(box) {
      if (!box) return;
      [].forEach.call(box.querySelectorAll('.iv-d[data-d]'), function (b) {
        var base = b.getAttribute('data-base');
        if (base !== null) b.setAttribute('aria-label', base);
        [].forEach.call(b.querySelectorAll('.k-fam'), function (x) { x.remove(); });
        var list = onDay(b.getAttribute('data-d'));
        if (!list.length) return;
        if (base === null) b.setAttribute('data-base', b.getAttribute('aria-label') || '');
        b.setAttribute('aria-label', (b.getAttribute('data-base') || '') + ', ' + list.map(function (e) { return e.text; }).join(', '));
        list.forEach(function (e) {
          var s = document.createElement('span');
          s.className = 'ev k-fam k-fam-' + e.it.t; s.textContent = e.it.n;
          b.appendChild(s);
        });
      });
    }
    function decorateDay() {
      var box = $('li-day'), old = box.querySelector('.fam-day');
      if (old) old.remove();
      if (!shownDay || box.hidden) return;
      var list = onDay(shownDay);
      if (!list.length) return;
      var ul = document.createElement('ul'); ul.className = 'fam-day';
      list.forEach(function (e) { var li = document.createElement('li'); li.textContent = e.text; ul.appendChild(li); });
      box.insertBefore(ul, box.children[2] || null);
    }
    document.addEventListener('iv-grid', function (e) { decorate(e.detail); });
    document.addEventListener('iv-day', function (e) { shownDay = e.detail; decorateDay(); });

    // ---------- טופס ----------
    var form = $('fam-form'), name = $('fam-name'), day = $('fam-d'), mon = $('fam-m'), year = $('fam-y'), gd = $('fam-g'), after = $('fam-after'), adar = $('fam-adar');
    var dayOpts = '';
    for (var i = 1; i <= 30; i++) dayOpts += '<option value="' + i + '">' + (W ? i : gem(i)) + '</option>';
    day.innerHTML = dayOpts;
    mon.innerHTML = MONTHS.map(function (x) { return '<option value="' + x[0] + '">' + (L ? L.mon(x[0] === 'A' ? 12 : x[0], x[0] !== 'A') + (x[0] === 'A' ? W.regular : '') : x[1]) + '</option>'; }).join('');
    function radio(n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }
    function parseYear(v) {
      v = v.trim();
      if (!v) return 0;
      var n;
      if (/^\d+$/.test(v)) n = +v;
      else {
        var val = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'et un': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 };
        var s = v.replace(/["'׳״\s]/g, ''), thousands = /^ה/.test(s) && s.length > 3;
        if (thousands) s = s.slice(1);
        n = 0;
        for (var j = 0; j < s.length; j++) { if (!val[s[j]]) return NaN; n += val[s[j]]; }
      }
      if (n < 1000) n += 5000;
      return n >= 5001 && n <= 5999 ? n : NaN;
    }
    // קורא את הטופס: { it } או { err }
    function read() {
      var it = { n: name.value.trim(), t: radio('fam-t'), a: radio('fam-a') || 'b' };
      if (radio('fam-src') === 'g') {
        var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(gd.value);
        if (!p) return { err: W ? W.pickG : 'Choisissez une date grégorienne.' };
        var hd = new HD(new Date(+p[1], +p[2] - 1, +p[3], 12));
        if (after.checked) hd = new HD(hd.abs() + 1);
        it.d = hd.getDate(); it.y = hd.getFullYear();
        it.m = hd.getMonth() === 12 && !HD.isLeapYear(it.y) ? 'A' : hd.getMonth();
        if (it.y < 5001 || it.y > 5999) return { err: W ? W.checkY : 'Vérifier l\'année.' };
      } else {
        it.d = +day.value; it.m = mon.value === 'A' ? 'A' : +mon.value; it.y = parseYear(year.value);
        if (isNaN(it.y)) return { err: W ? W.badY : 'Saisissez une année hébraïque, comme תש״נ ou 5750, ou laissez vide.' };
        var bad = check(H, it);
        if (bad) return { err: bad };
      }
      return { it: it };
    }
    function todayAbs() { return new HD(new Date()).abs(); }
    // המופע הבא: { hd, hy } או null
    function nextOf(it) {
      var now = todayAbs(), hy = Math.max(new HD(new Date()).getFullYear(), it.y || 0);
      for (var y = hy; y < hy + 3; y++) {
        var l = occ(H, it, y);
        for (var k = 0; k < l.length; k++) if (l[k].abs() >= now) return { hd: l[k], hy: y };
      }
      return null;
    }
    function gLabel(g) { return W ? cap(L.WD[g.getDay()]) + ', ' + L.greg(g) : 'Jour ' + WD[g.getDay()] + ', ' + dmy(g); }
    function whenText(hd) {
      var g = hd.greg(), n = hd.abs() - todayAbs();
      if (W) return gLabel(g) + ' · ' + hlabel(hd) + ' · ' + W.when(n);
      return 'Jour ' + WD[g.getDay()] + ', ' + dmy(g) + ' · ' + hlabel(hd) + ' · ' + (n === 0 ? 'Aujourd\'hui' : n === 1 ? 'Demain' : 'Dans ' + n + ' jours');
    }
    function deathDate(it) { if (L) return L.heb(it.d, it.m === 'A' ? 12 : it.m, it.m === 'A' ? false : it.y ? HD.isLeapYear(it.y) : true, it.y, !it.y); return gem(it.d) + ' à ' + monthName(it.m, it.y) + (it.y ? ' ' + gem(it.y) : ''); }
    function preview() {
      var g = radio('fam-src') === 'g';
      $('fam-heb').hidden = g; $('fam-greg').hidden = !g;
      var r = read(), isA = r.it ? r.it.m === 'A' : (!g && mon.value === 'A');
      adar.hidden = !isA;
      var out = $('fam-prev');
      if (r.err) { out.textContent = g && !gd.value ? '' : r.err; return; }
      var nx = nextOf(r.it);
      out.textContent = nx ? (W ? W.next : 'Date suivante : ') + whenText(nx.hd) : '';
    }

    // ---------- רשימה ----------
    var list = $('fam-list'), foot = $('fam-foot');
    function rows() {
      return items.map(function (it, i) { return { it: it, i: i, nx: nextOf(it) }; })
        .sort(function (a, b) { return (a.nx ? a.nx.hd.abs() : 1e9) - (b.nx ? b.nx.hd.abs() : 1e9); });
    }
    function textList() {
      return (W ? W.listH : 'Anniversaires et azkarot selon la date hébraïque :') + '\n' + rows().map(function (x) {
        return x.nx ? '• ' + title(x.it, x.nx.hy) + (W ? W.of : ': ') + (W ? L.greg(x.nx.hd.greg()) : dmy(x.nx.hd.greg())) + ' (' + hlabel(x.nx.hd) + ')' : '• ' + x.it.n;
      }).join('\n') + '\n' + (W ? W.eve + '\n' + W.url : 'La date hébraïque commence la veille au soir.\nhakelim.com/kodesh/luach-ivri');
    }
    function draw() {
      list.innerHTML = rows().map(function (x) {
        var g = x.nx && x.nx.hd.greg();
        return '<li><span class="fam-n">' + esc(x.nx ? title(x.it, x.nx.hy) : x.it.n) + '</span>' +
          '<span class="fam-w">' + esc(x.nx ? whenText(x.nx.hd) : deathDate(x.it)) + '</span>' +
          '<span class="fam-act">' + (g ? '<a class="btn btn-line btn-sm" href="#g' + g.getFullYear() + '-' + (g.getMonth() + 1) + '">' + (W ? W.see + '<span class="vh">' + W.of : 'Voir dans le calendrier<span class="vh">: ') + esc(x.it.n) + '</span></a>' : '') +
          '<button type="button" class="btn btn-line btn-sm" data-del="' + x.i + '">' + (W ? W.del + '<span class="vh">' + W.of : 'Supprimer<span class="vh">: ') + esc(x.it.n) + '</span></button></span></li>';
      }).join('');
      foot.hidden = !items.length;
      decorate($('li-grid')); decorateDay();
    }
    function used(how) { if (root.toolUsed) root.toolUsed(TOOL, { how: how }); }

    form.addEventListener('input', preview);
    form.addEventListener('change', preview);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = read(), msg = $('fam-msg');
      if (!name.value.trim()) { msg.textContent = W ? W.name : 'Saisissez un nom.'; name.focus(); return; }
      if (r.err) { msg.textContent = r.err; return; }
      items.push(r.it);
      var ok = save();
      msg.textContent = (W ? W.added(r.it.n) : r.it.n + ' dans le calendrier.') + (ok ? '' : W ? W.noSave : ' Votre navigateur ne permet pas l\'enregistrement, la liste sera effacée à la fermeture de la page.');
      name.value = ''; draw(); preview(); used('fam_add');
    });
    $('fam-example').addEventListener('click', function () {
      name.value = W ? W.exName : 'Grand-mère Rachel';
      form.querySelector('input[name="fam-t"][value="y"]').checked = true;
      form.querySelector('input[name="fam-src"][value="h"]').checked = true;
      day.value = '10'; mon.value = 'A'; year.value = W ? '5756' : '5756';
      $('fam-msg').textContent = W ? W.example : 'Ceci est un exemple. Pour l\'ajouter, appuyez sur « Ajouter au calendrier ».';
      preview();
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (!b) return;
      var gone = items.splice(+b.getAttribute('data-del'), 1)[0];
      save(); draw(); $('fam-msg').textContent = W ? W.gone(gone.n) : gone.n + ' a été retiré de la liste.'; used('fam_del');
    });
    $('fam-clear').addEventListener('click', function () {
      if (!root.confirm(W ? W.ask : 'Supprimer toute la liste de votre téléphone ?')) return;
      items = []; cache = {}; if (R) R.remove(ID);
      draw(); $('fam-msg').textContent = W ? W.cleared : 'La liste a été supprimée.'; used('fam_clear');
    });
    if (R) R.bar($('fam-share'), {
      tool: TOOL, title: W ? W.barTitle : 'Anniversaires et azkarot', text: textList,
      sheet: function () {
        return '<h1>' + (W ? W.sheetH : 'Anniversaires et azkarot selon la date hébraïque') + '</h1><table><tr><th>' + (W ? W.thE : 'Événement') + '</th><th>' + (W ? W.thN : 'Date suivante') + '</th></tr>' + rows().map(function (x) {
          return '<tr><td>' + esc(x.nx ? title(x.it, x.nx.hy) : x.it.n) + '</td><td>' + (x.nx ? esc(gLabel(x.nx.hd.greg()) + ' · ' + hlabel(x.nx.hd)) : '') + '</td></tr>';
        }).join('') + '</table><p>' + (W ? W.eve + ' ' + W.url : 'La date hébraïque commence la veille au soir. hakelim.com/kodesh/luach-ivri') + '</p>';
      }
    });
    draw(); preview();
  }

  if (root.hebcal) init(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', init); }
})(typeof window !== 'undefined' ? window : globalThis);
