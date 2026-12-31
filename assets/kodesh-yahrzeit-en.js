// SPDX-License-Identifier: GPL-3.0-or-later
/* מחשבון אזכרה ויארצייט (/kodesh/yahrzeit/): רשימה אישית של יקירים, תאריך הפטירה העברי (או לועזי + אחרי השקיעה),
   ומתי חל יום השנה בחמש השנים הבאות. החישוב: @hebcal/core (getYahrzeit) בדפדפן. הכול נשמר בטלפון (localStorage).
   באפליקציית אנדרואיד (window.HakelimApp.setEvents) נשלחת רשימת התאריכים להתראות: שבוע לפני, ערב לפני, וביום עצמו.
   לא מכריעים מנהג: באדר, בל׳ בחודש ובשנה הראשונה מוצגת הערה "שואלים את הרב". */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('yz-form');
  if (!form) return;
  var KEY = 'kodesh-yahrzeit', TOOL = 'yahrzeit', YEARS = 5;
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'];
  // סדר החודשים בתפריט: מתשרי. הערך: מספר החודש ב-hebcal; "A" = אדר של שנה רגילה.
  var MONTHS = [[7, 'Tishrei'], [8, 'Cheshvan'], [9, 'Kislev'], [10, 'Tevet'], [11, 'Shevat'], ['A', 'Adar (regular year)'], [12, 'Adar I'], [13, 'Adar II'], [1, 'Nisan'], [2, 'Iyar'], [3, 'Sivan'], [4, 'Tammuz'], [5, 'Av'], [6, 'Elul']];
  var MN = { 1: 'Nisan', 2: 'Iyar', 3: 'Sivan', 4: 'Tammuz', 5: 'Av', 6: 'Elul', 7: 'Tishrei', 8: 'Cheshvan', 9: 'Kislev', 10: 'Tevet', 11: 'Shevat', 12: 'Adar I', 13: 'Adar II' };
  var MINHAG = { ma: 'Moroccan custom', ash: 'Ashkenazi custom' };
  var st = { items: [], rem: { on: true, h: 9, m: 0, week: true, eve: true, day: true } };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) { st.items = sv.items; if (sv.rem) st.rem = sv.rem; if (sv.mh) st.mh = sv.mh; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { try { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dmy(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

  function start(H) {
    var HD = H.HDate, today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var hyNow = new HD(today).getFullYear();
    function gem(n) { return H.gematriya(n); }
    function monthName(m, y) { return (m === 12 && !HD.isLeapYear(y)) ? 'Adar' : MN[m]; }
    function hlabel(hd) { return gem(hd.getDate()) + ' in ' + monthName(hd.getMonth(), hd.getFullYear()) + ' ' + gem(hd.getFullYear() % 1000); }

    // ---------- טופס ----------
    var selD = $('yz-d'), selM = $('yz-m'), i;
    for (i = 1; i <= 30; i++) selD.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + gem(i) + '</option>');
    MONTHS.forEach(function (m) { selM.insertAdjacentHTML('beforeend', '<option value="' + m[0] + '">' + m[1] + '</option>'); });
    var nowHd = new HD(today); selD.value = nowHd.getDate();

    var selMh = $('yz-mh'), editId = null, submitBtn = form.querySelector('[type="submit"]'), cancelBtn = $('yz-cancel');
    selMh.value = st.mh || '';
    selMh.addEventListener('change', function () { st.mh = selMh.value; save(); });
    function clearForm() {
      editId = null; submitBtn.textContent = 'Add to list'; cancelBtn.hidden = true;
      $('yz-name').value = ''; $('yz-rel').value = ''; $('yz-greg').value = ''; $('yz-night').checked = false; $('yz-y').value = '';
    }
    function edit(r) {
      editId = r.id; $('yz-name').value = r.name; $('yz-rel').value = r.rel || '';
      selD.value = r.d; selM.value = r.ap ? 'A' : String(r.m); $('yz-y').value = r.y ? gem(r.y % 1000) : ''; selMh.value = r.mh || '';
      submitBtn.textContent = 'Save change'; cancelBtn.hidden = false;
      $('yz-msg').textContent = 'Editing ' + r.name + '. Make your changes and tap "Save change".';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    cancelBtn.addEventListener('click', function () { clearForm(); $('yz-msg').textContent = ''; });

    function parseYear(s) {
      s = String(s || '').trim(); if (!s) return 0;
      if (/^\d{4}$/.test(s)) return +s;
      try { var n = H.gematriyaStrToNum(s.replace(/^ה['׳]?(?=.{2,})/, '')); if (n > 0 && n < 1000) n += 5000; return n > 5000 && n < 6000 ? n : -1; } catch (e) { return -1; }
    }
    $('yz-conv').addEventListener('click', function () {
      var v = $('yz-greg').value, msg = $('yz-msg');
      if (!v) { msg.textContent = 'First choose a Gregorian date.'; return; }
      var p = v.split('-'), hd = new HD(new Date(+p[0], +p[1] - 1, +p[2]));
      if ($('yz-night').checked) hd = hd.next();
      selD.value = hd.getDate();
      var m = hd.getMonth(); selM.value = (m === 12 && !HD.isLeapYear(hd.getFullYear())) ? 'A' : String(m);
      $('yz-y').value = gem(hd.getFullYear() % 1000);
      msg.textContent = 'Hebrew date: ' + hlabel(hd) + '. Now tap "Add to list".';
      used('convert');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('yz-name').value.trim(), msg = $('yz-msg');
      if (!name) { msg.textContent = 'Enter the name of the deceased.'; $('yz-name').focus(); return; }
      var y = parseYear($('yz-y').value);
      if (y < 0) { msg.textContent = 'I couldn\'t read the year. Enter, for example, 5775, or leave it blank.'; return; }
      var mv = selM.value, m = mv === 'A' ? 12 : +mv, d = +selD.value;
      if (y) {
        var leap = HD.isLeapYear(y);
        if (mv === 'A' && leap) { msg.textContent = 'The year ' + gem(y % 1000) + ' was a leap year. Choose Adar I or Adar II.'; return; }
        if (m === 13 && !leap) { msg.textContent = 'In the year ' + gem(y % 1000) + ' there was only one Adar. Choose "Adar (regular year)".'; return; }
        if (m === 12 && mv !== 'A' && !leap) { msg.textContent = 'In the year ' + gem(y % 1000) + ' there was only one Adar. Choose "Adar (regular year)".'; return; }
        if (d > HD.daysInMonth(m, y)) { msg.textContent = 'In the year ' + gem(y % 1000) + ', this month had only 29 days.'; return; }
      }
      var rec = { id: editId || 'y' + Date.now(), name: name.slice(0, 80), rel: $('yz-rel').value.trim().slice(0, 40), d: d, m: m, ap: mv === 'A', y: y, mh: selMh.value };
      var at = -1;
      st.items.forEach(function (r, k) { if (r.id === editId) at = k; });
      if (at >= 0) st.items[at] = rec; else st.items.push(rec);
      msg.textContent = at >= 0 ? 'The change was saved.' : 'Added to the list.';
      save(); clearForm(); draw(); used(at >= 0 ? 'edit' : 'add');
    });

    // ---------- חישוב ----------
    // יום השנה בשנה עברית hy. מחזיר { hd, g, note } או null.
    function occ(r, hy) {
      var note = '', hd = null;
      if (r.y) {
        if (hy <= r.y) return null;
        try { var g0 = H.HebrewCalendar.getYahrzeit(hy, new HD(r.d, r.m, r.y)); if (g0) hd = new HD(g0); } catch (e) {}
        if (!hd) return null;
        if (hd.getDate() !== r.d) note = 'This year the date moves according to the calendar rules';
      } else {
        var m = r.m, leap = HD.isLeapYear(hy);
        if (m === 12 || m === 13) m = leap ? (r.ap ? (r.mh === 'ash' ? 12 : 13) : r.m) : 12;
        var dim = HD.daysInMonth(m, hy), d = r.d;
        if (d > dim) { d = dim; note = 'This year this month has no 30th day'; }
        hd = new HD(d, m, hy);
      }
      if (r.ap && r.mh && HD.isLeapYear(hy)) hd = new HD(r.d, r.mh === 'ash' ? 12 : 13, hy);
      if ((r.m === 12 || r.m === 13) && !r.mh && (HD.isLeapYear(hy) || !r.ap)) note = (note ? note + '; ' : '') + 'Customs differ regarding Adar in a leap year';
      if (r.y && hy === r.y + 1) note = (note ? note + '; ' : '') + 'This is the first year, which has special customs';
      return { hd: hd, g: hd.greg(), note: note ? note + ' – ask a rabbi' : '' };
    }
    function upcoming(r) {
      var out = [];
      for (var hy = hyNow; out.length < YEARS && hy < hyNow + YEARS + 2; hy++) {
        var o = occ(r, hy);
        if (o && o.g >= today) out.push(o);
      }
      return out;
    }
    function daysLeft(g) { return Math.round((g - today) / 864e5); }
    function leftTxt(n) { return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === 2 ? 'In 2 days' : 'In ' + n + ' days'; }
    function when(g) { return 'Day ' + WD[g.getDay()] + ', ' + dmy(g); }
    function deathLabel(r) { return gem(r.d) + ' in ' + (r.ap ? 'Adar' : MN[r.m]) + (r.y ? ' ' + gem(r.y % 1000) : ''); }
    function shabbatBefore(g) { var k = g.getDay() === 6 ? 7 : g.getDay() + 1; return addDays(g, -k); }
    function waText(r, o) {
      return 'Family reminder: on ' + when(o.g) + ' (' + hlabel(o.hd) + ') is the yahrzeit of ' + r.name + ' z"l.\n' +
        'The Hebrew day begins the evening before, and that is when a memorial candle is lit.\n' +
        'Yahrzeit calculator and order of the memorial service: https://hakelim.com/kodesh/yahrzeit/?utm_source=share';
    }

    // ---------- מה עושים, לפי מנהג ----------
    function eleven(r) {
      if (r.mh !== 'ma' || !r.y) return '';
      var e = new HD(r.d, r.m, r.y).add(11, 'month'), g = e.greg();
      if (g < today) return '';
      return '<p><span class="lbl">This year\'s memorial (11 months):</span> ' + esc(hlabel(e)) + ' – ' + esc(when(g)) + '</p>';
    }
    function guide(r, o) {
      var day = o.g.getDay(), li = [];
      if (r.mh === 'ma') {
        li.push(day === 6 || day === 0 ? 'The meal and learning: on Thursday evening (it is not customary to hold a memorial on Saturday night).' : 'The meal and learning: on the evening before the memorial day.');
        li.push(day === 6 ? 'Visiting the grave: it can be moved earlier, to Friday.' : 'Visiting the grave: on the morning of the memorial day. People visit even in the month of Nisan and on Chol Hamoed.');
        li.push(day === 6 ? 'Fasting for parents: when the memorial day falls on Shabbat, one does not fast that year.' : 'Fasting for parents: in Morocco, in most places they were careful to fast on the day of passing.');
        li.push('In the first year, the year\'s memorial is held at the end of 11 months, and again on the day of passing itself. When there is no family custom, follow the day of passing, not the day of burial.');
        li.push('Passed away in Adar of a regular year: in a leap year the memorial is in Adar II. Passed away in a leap year: in the month of passing.');
      } else if (r.mh === 'ash') {
        li.push('Kaddish: at Maariv, Shacharit and Mincha of the yahrzeit day.');
        li.push('On the Shabbat before: it is customary to be called up to the Torah, and many read the haftarah. El Malei Rachamim is recited.');
        li.push('Memorial candle: burns from the evening before until the end of the day.');
        li.push(day === 6 ? 'Visiting the grave: not on Shabbat; go earlier or later according to family custom.' : 'Visiting the grave and studying Mishnayot: on the yahrzeit day.');
        li.push('Passed away in Adar of a regular year: in a leap year, according to the Rema, in Adar I, and some also mark it in Adar II.');
        li.push('In the first year, when the burial was delayed, some follow the day of burial. Ask a rabbi.');
      } else return '';
      return '<details><summary>What to do – ' + MINHAG[r.mh] + '</summary><ul class="yz-more">' + li.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="kh-hint">Compiled by Gilad Rachamim. For a practical question, ask a rabbi.</p></details>';
    }

    // ---------- תצוגה ----------
    var list = $('yz-list');
    function draw() {
      var rows = st.items.map(function (r) { return { r: r, up: upcoming(r) }; }).filter(function (x) { return x.up.length; });
      rows.sort(function (a, b) { return a.up[0].g - b.up[0].g; });
      $('yz-empty').hidden = st.items.length > 0;
      list.innerHTML = rows.map(function (x) {
        var r = x.r, o = x.up[0], n = daysLeft(o.g), sb = shabbatBefore(o.g);
        var more = x.up.slice(1).map(function (u) { return '<li>' + esc(hlabel(u.hd)) + ' – ' + esc(when(u.g)) + (u.note ? ' <span class="warn">(' + esc(u.note) + ')</span>' : '') + '</li>'; }).join('');
        return '<div class="kh-item' + (n <= 7 ? ' soon' : '') + '" data-id="' + r.id + '">' +
          '<div class="top"><b>' + esc(r.name) + ' z"l</b><span>' + esc([r.rel, MINHAG[r.mh]].filter(Boolean).join(' · ')) + '</span></div>' +
          '<p><span class="lbl">Deceased:</span> ' + esc(deathLabel(r)) + '</p>' +
          '<p><span class="lbl">Next yahrzeit:</span> ' + esc(hlabel(o.hd)) + ' – ' + esc(when(o.g)) + ' (' + leftTxt(n) + ')</p>' +
          eleven(r) +
          '<p><span class="lbl">Memorial candle:</span> ' + (o.g.getDay() === 0 ? 'Light it on Saturday night, ' + esc(dmy(addDays(o.g, -1))) : o.g.getDay() === 6 ? 'Light it on Friday before lighting the Shabbat candles, ' + esc(dmy(addDays(o.g, -1))) : 'Light it on the evening before, ' + esc(when(addDays(o.g, -1)))) + '</p>' +
          '<p><span class="lbl">The Shabbat before:</span> ' + esc(dmy(sb)) + '</p>' +
          (o.note ? '<p class="warn">' + esc(o.note) + '</p>' : '') +
          guide(r, o) +
          (more ? '<details><summary>Coming years</summary><ul class="yz-more">' + more + '</ul></details>' : '') +
          '<div class="acts"><a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(waText(r, o)) + '" data-act="wa"><svg class="ic"><use href="#wa"/></svg> Remind the family</a>' +
          '<a class="btn btn-line btn-sm" href="/kodesh/tehillim/shem/">Psalms by the letters of the name</a>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="edit">Edit</button>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="del">Delete</button></div></div>';
      }).join('');
      pushToApp();
    }
    list.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]'); if (!b) return;
      var id = b.closest('.kh-item').getAttribute('data-id');
      if (b.getAttribute('data-act') === 'wa') { used('whatsapp'); return; }
      if (b.getAttribute('data-act') === 'edit') { st.items.forEach(function (r) { if (r.id === id) edit(r); }); return; }
      if (b.getAttribute('data-act') === 'del') {
        // לא window.confirm: באפליקציה החלון לא נפתח והמחיקה לא קרתה. לחיצה שנייה מאשרת.
        if (!b.getAttribute('data-sure')) {
          b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to delete';
          setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = 'Delete'; }, 5000);
          return;
        }
        st.items = st.items.filter(function (r) { return r.id !== id; }); if (editId === id) clearForm(); save(); draw(); used('delete');
      }
    });

    // ---------- חישוב מהיר בלי לשמור (גם למי שרק רוצה תשובה) ----------
    $('yz-quick').addEventListener('click', function () {
      var y = parseYear($('yz-y').value), mv = selM.value, out = $('yz-quick-out');
      var r = { d: +selD.value, m: mv === 'A' ? 12 : +mv, ap: mv === 'A', y: y > 0 ? y : 0, mh: selMh.value };
      var up = upcoming(r);
      out.innerHTML = up.length ? '<ul class="yz-more">' + up.map(function (u) { return '<li><b>' + esc(hlabel(u.hd)) + '</b> – ' + esc(when(u.g)) + (u.note ? ' <span class="warn">(' + esc(u.note) + ')</span>' : '') + '</li>'; }).join('') + '</ul>' : '<p>No date found. Check the year.</p>';
      used('quick');
    });

    // ---------- התראות (באפליקציה בלבד) ----------
    var remBox = $('yz-rem'), A = window.HakelimApp;
    function events() {
      var ev = [];
      st.items.forEach(function (r) {
        if (r.mh === 'ma' && r.y && st.rem.week) {
          var e = new HD(r.d, r.m, r.y).add(11, 'month'), eg = addDays(e.greg(), -7);
          if (eg >= today) ev.push({ date: iso(eg), title: 'In one week: the first-year memorial of ' + r.name, text: hlabel(e) + ', at the end of 11 months.' });
        }
        upcoming(r).forEach(function (o) {
          var lbl = hlabel(o.hd), w = when(o.g);
          if (st.rem.week) ev.push({ date: iso(addDays(o.g, -7)), title: 'In one week: the yahrzeit of ' + r.name, text: lbl + ', ' + w + '. Time to arrange a minyan and a visit to the grave.' });
          if (st.rem.eve) ev.push({ date: iso(addDays(o.g, -1)), title: 'Light a memorial candle this evening', text: 'Tomorrow, ' + lbl + ', is the yahrzeit of ' + r.name + ' of blessed memory.' });
          if (st.rem.day) ev.push({ date: iso(o.g), title: 'Today is the yahrzeit of ' + r.name, text: lbl + '. Kaddish, Torah study for the elevation of the soul, and a visit to the grave.' });
        });
      });
      return ev;
    }
    function pushToApp() {
      if (!A || !A.setEvents) return;
      try { A.setEvents(JSON.stringify(events())); A.setReminder(!!st.rem.on && st.items.length > 0, st.rem.h, st.rem.m); } catch (e) {}
    }
    if (remBox && A && A.setEvents) {
      remBox.hidden = false;
      var on = $('yz-rem-on'), tm = $('yz-rem-time');
      on.checked = !!st.rem.on; tm.value = pad(st.rem.h) + ':' + pad(st.rem.m);
      ['week', 'eve', 'day'].forEach(function (k) {
        var c = $('yz-rem-' + k); c.checked = !!st.rem[k];
        c.addEventListener('change', function () { st.rem[k] = c.checked; save(); pushToApp(); });
      });
      var apply = function () {
        var p = (tm.value || '09:00').split(':');
        st.rem.on = on.checked; st.rem.h = +p[0] || 0; st.rem.m = +p[1] || 0; save(); pushToApp();
        used(on.checked ? 'reminder_on' : 'reminder_off');
      };
      on.addEventListener('change', apply); tm.addEventListener('change', apply);
    }
    draw();
    if (location.hash === '#reshima') $('reshima').scrollIntoView();
  }
  if (window.hebcal) start(window.hebcal);
  else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', function () { start(window.hebcal); }); }
})();
