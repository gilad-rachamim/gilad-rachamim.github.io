// SPDX-License-Identifier: GPL-3.0-or-later
/* "הלוח המשפחתי" (/kodesh/luach-ivri/): ימי הולדת ואזכרות לפי תאריך עברי, בתוך הלוח ובהדפסה.
   החישוב: @hebcal/core (window.hebcal). הרשימה נשמרת רק בטלפון (HKResult), שום דבר לא נשלח לשרת.
   הקובץ נטען גם ב-node לבדיקות (module.exports). */
(function (root) {
  'use strict';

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
    if (!it.y) return it.d > 29 && [1, 3, 5, 7, 8, 9, 11, 12].indexOf(it.m) < 0 ? 'בחודש הזה אין ל׳. בחרו יום אחר.' : '';
    leap = HD.isLeapYear(it.y);
    if (it.m === 'A' && leap) return 'השנה הזו הייתה מעוברת. בחרו אדר א׳ או אדר ב׳.';
    if ((it.m === 12 || it.m === 13) && !leap) return 'בשנה הזו היה רק אדר אחד. בחרו "אדר (שנה רגילה)".';
    if (it.d > HD.daysInMonth(it.m === 'A' ? 12 : it.m, it.y)) return 'בשנה הזו לא היה היום הזה בחודש. בדקו את היום.';
    return '';
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { occ: occ, check: check };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('li-fam')) return;

  function init() {
    var H = root.hebcal, HD = H.HDate, R = root.HKResult, ID = 'luach-fam';
    var WD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
    var MONTHS = [[7, 'תשרי'], [8, 'חשוון'], [9, 'כסלו'], [10, 'טבת'], [11, 'שבט'], ['A', 'אדר (שנה רגילה)'], [12, 'אדר א׳'], [13, 'אדר ב׳'], [1, 'ניסן'], [2, 'אייר'], [3, 'סיוון'], [4, 'תמוז'], [5, 'אב'], [6, 'אלול']];
    var stored = R && R.load(ID), items = stored && Array.isArray(stored.d) ? stored.d.filter(valid) : [], cache = {}, shownDay = '';

    function valid(it) { return !!(it && typeof it.n === 'string' && (it.t === 'b' || it.t === 'y') && it.d >= 1 && it.d <= 30 && (it.m === 'A' || (it.m >= 1 && it.m <= 13))); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function gem(n) { return H.gematriya(n); }
    function monthName(m, y) {
      if (m === 'A') return 'אדר';
      if (y && m === 12 && !HD.isLeapYear(y)) return 'אדר';
      return MONTHS.filter(function (x) { return x[0] === m; })[0][1];
    }
    function hlabel(hd) { return gem(hd.getDate()) + ' ב' + monthName(hd.getMonth(), hd.getFullYear()) + ' ' + gem(hd.getFullYear()); }
    function noon(g) { return new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12); }
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function key(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
    function dmy(g) { return g.getDate() + '.' + (g.getMonth() + 1) + '.' + g.getFullYear(); }
    function save() { cache = {}; if (R) return R.save(ID, items); return false; }
    function title(it, hy) {
      var n = it.y ? hy - it.y : 0;
      if (it.t === 'b') return 'יום הולדת' + (n > 0 ? ' ' + n : '') + ' – ' + it.n;
      return 'אזכרה – ' + it.n + (n > 0 ? ' (שנה ' + n + ')' : '');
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
    for (var i = 1; i <= 30; i++) dayOpts += '<option value="' + i + '">' + gem(i) + '</option>';
    day.innerHTML = dayOpts;
    mon.innerHTML = MONTHS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('');
    function radio(n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }
    function parseYear(v) {
      v = v.trim();
      if (!v) return 0;
      var n;
      if (/^\d+$/.test(v)) n = +v;
      else {
        var val = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 };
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
        if (!p) return { err: 'בחרו תאריך לועזי.' };
        var hd = new HD(new Date(+p[1], +p[2] - 1, +p[3], 12));
        if (after.checked) hd = new HD(hd.abs() + 1);
        it.d = hd.getDate(); it.y = hd.getFullYear();
        it.m = hd.getMonth() === 12 && !HD.isLeapYear(it.y) ? 'A' : hd.getMonth();
        if (it.y < 5001 || it.y > 5999) return { err: 'בדקו את השנה.' };
      } else {
        it.d = +day.value; it.m = mon.value === 'A' ? 'A' : +mon.value; it.y = parseYear(year.value);
        if (isNaN(it.y)) return { err: 'כתבו שנה עברית, למשל תש״נ או 5750, או השאירו ריק.' };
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
    function whenText(hd) {
      var g = hd.greg(), n = hd.abs() - todayAbs();
      return 'יום ' + WD[g.getDay()] + ', ' + dmy(g) + ' · ' + hlabel(hd) + ' · ' + (n === 0 ? 'היום' : n === 1 ? 'מחר' : 'בעוד ' + n + ' ימים');
    }
    function deathDate(it) { return gem(it.d) + ' ב' + monthName(it.m, it.y) + (it.y ? ' ' + gem(it.y) : ''); }
    function preview() {
      var g = radio('fam-src') === 'g';
      $('fam-heb').hidden = g; $('fam-greg').hidden = !g;
      var r = read(), isA = r.it ? r.it.m === 'A' : (!g && mon.value === 'A');
      adar.hidden = !isA;
      var out = $('fam-prev');
      if (r.err) { out.textContent = g && !gd.value ? '' : r.err; return; }
      var nx = nextOf(r.it);
      out.textContent = nx ? 'המועד הקרוב: ' + whenText(nx.hd) : '';
    }

    // ---------- רשימה ----------
    var list = $('fam-list'), foot = $('fam-foot');
    function rows() {
      return items.map(function (it, i) { return { it: it, i: i, nx: nextOf(it) }; })
        .sort(function (a, b) { return (a.nx ? a.nx.hd.abs() : 1e9) - (b.nx ? b.nx.hd.abs() : 1e9); });
    }
    function textList() {
      return 'ימי הולדת ואזכרות לפי התאריך העברי:\n' + rows().map(function (x) {
        return x.nx ? '• ' + title(x.it, x.nx.hy) + ': ' + dmy(x.nx.hd.greg()) + ' (' + hlabel(x.nx.hd) + ')' : '• ' + x.it.n;
      }).join('\n') + '\nהיום העברי מתחיל בערב שלפני.\nhakelim.com/kodesh/luach-ivri';
    }
    function draw() {
      list.innerHTML = rows().map(function (x) {
        var g = x.nx && x.nx.hd.greg();
        return '<li><span class="fam-n">' + esc(x.nx ? title(x.it, x.nx.hy) : x.it.n) + '</span>' +
          '<span class="fam-w">' + esc(x.nx ? whenText(x.nx.hd) : deathDate(x.it)) + '</span>' +
          '<span class="fam-act">' + (g ? '<a class="btn btn-line btn-sm" href="#g' + g.getFullYear() + '-' + (g.getMonth() + 1) + '">לראות בלוח<span class="vh"> את ' + esc(x.it.n) + '</span></a>' : '') +
          '<button type="button" class="btn btn-line btn-sm" data-del="' + x.i + '">למחוק<span class="vh"> את ' + esc(x.it.n) + '</span></button></span></li>';
      }).join('');
      foot.hidden = !items.length;
      decorate($('li-grid')); decorateDay();
    }
    function used(how) { if (root.toolUsed) root.toolUsed('luach_ivri', { how: how }); }

    form.addEventListener('input', preview);
    form.addEventListener('change', preview);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = read(), msg = $('fam-msg');
      if (!name.value.trim()) { msg.textContent = 'כתבו שם.'; name.focus(); return; }
      if (r.err) { msg.textContent = r.err; return; }
      items.push(r.it);
      var ok = save();
      msg.textContent = r.it.n + ' בלוח.' + (ok ? '' : ' הדפדפן לא מאפשר לשמור, ולכן הרשימה תימחק כשתסגרו את הדף.');
      name.value = ''; draw(); preview(); used('fam_add');
    });
    $('fam-example').addEventListener('click', function () {
      name.value = 'סבתא רחל';
      form.querySelector('input[name="fam-t"][value="y"]').checked = true;
      form.querySelector('input[name="fam-src"][value="h"]').checked = true;
      day.value = '10'; mon.value = 'A'; year.value = 'תשנ״ה';
      $('fam-msg').textContent = 'זו דוגמה. כדי להוסיף אותה לוחצים "להוסיף ללוח".';
      preview();
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (!b) return;
      var gone = items.splice(+b.getAttribute('data-del'), 1)[0];
      save(); draw(); $('fam-msg').textContent = gone.n + ' נמחק מהרשימה.'; used('fam_del');
    });
    $('fam-clear').addEventListener('click', function () {
      if (!root.confirm('למחוק את כל הרשימה מהטלפון?')) return;
      items = []; cache = {}; if (R) R.remove(ID);
      draw(); $('fam-msg').textContent = 'הרשימה נמחקה.'; used('fam_clear');
    });
    if (R) R.bar($('fam-share'), {
      tool: 'luach_ivri', title: 'ימי הולדת ואזכרות', text: textList,
      sheet: function () {
        return '<h1>ימי הולדת ואזכרות לפי התאריך העברי</h1><table><tr><th>אירוע</th><th>המועד הקרוב</th></tr>' + rows().map(function (x) {
          return '<tr><td>' + esc(x.nx ? title(x.it, x.nx.hy) : x.it.n) + '</td><td>' + (x.nx ? esc('יום ' + WD[x.nx.hd.greg().getDay()] + ', ' + dmy(x.nx.hd.greg()) + ' · ' + hlabel(x.nx.hd)) : '') + '</td></tr>';
        }).join('') + '</table><p>היום העברי מתחיל בערב שלפני. hakelim.com/kodesh/luach-ivri</p>';
      }
    });
    draw(); preview();
  }

  if (root.hebcal) init(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', init); }
})(typeof window !== 'undefined' ? window : globalThis);
