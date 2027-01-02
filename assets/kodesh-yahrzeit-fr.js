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
  var WD = ['Dimanche', 'Lundi', 'Mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  // סדר החודשים בתפריט: מתשרי. הערך: מספר החודש ב-hebcal; "A" = אדר של שנה רגילה.
  var MONTHS = [[7, 'Tichri'], [8, 'Heshvan'], [9, 'Kislev'], [10, 'Tevet'], [11, 'Chevat'], ['A', 'Adar (année ordinaire)'], [12, 'Adar I'], [13, 'Adar II'], [1, 'Nissan'], [2, 'Iyar'], [3, 'Sivan'], [4, 'Tamouz'], [5, 'Av'], [6, 'Eloul']];
  var MN = { 1: 'Nissan', 2: 'Iyar', 3: 'Sivan', 4: 'Tamouz', 5: 'Av', 6: 'Eloul', 7: 'Tichri', 8: 'Heshvan', 9: 'Kislev', 10: 'Tevet', 11: 'Chevat', 12: 'Adar I', 13: 'Adar II' };
  var MINHAG = { ma: 'Usage marocain', ash: 'Usage ashkénaze' };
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
    function hlabel(hd) { return gem(hd.getDate()) + ' à ' + monthName(hd.getMonth(), hd.getFullYear()) + ' ' + gem(hd.getFullYear() % 1000); }

    // ---------- טופס ----------
    var selD = $('yz-d'), selM = $('yz-m'), i;
    for (i = 1; i <= 30; i++) selD.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + gem(i) + '</option>');
    MONTHS.forEach(function (m) { selM.insertAdjacentHTML('beforeend', '<option value="' + m[0] + '">' + m[1] + '</option>'); });
    var nowHd = new HD(today); selD.value = nowHd.getDate();

    var selMh = $('yz-mh'), editId = null, submitBtn = form.querySelector('[type="submit"]'), cancelBtn = $('yz-cancel');
    selMh.value = st.mh || '';
    selMh.addEventListener('change', function () { st.mh = selMh.value; save(); });
    function clearForm() {
      editId = null; submitBtn.textContent = 'Ajouter à la liste'; cancelBtn.hidden = true;
      $('yz-name').value = ''; $('yz-rel').value = ''; $('yz-greg').value = ''; $('yz-night').checked = false; $('yz-y').value = '';
    }
    function edit(r) {
      editId = r.id; $('yz-name').value = r.name; $('yz-rel').value = r.rel || '';
      selD.value = r.d; selM.value = r.ap ? 'A' : String(r.m); $('yz-y').value = r.y ? gem(r.y % 1000) : ''; selMh.value = r.mh || '';
      submitBtn.textContent = 'Enregistrer la modification'; cancelBtn.hidden = false;
      $('yz-msg').textContent = 'Modification de ' + r.name + '. Faites vos modifications puis appuyez sur « Enregistrer la modification ».';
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
      if (!v) { msg.textContent = 'Choisissez d\'abord une date grégorienne.'; return; }
      var p = v.split('-'), hd = new HD(new Date(+p[0], +p[1] - 1, +p[2]));
      if ($('yz-night').checked) hd = hd.next();
      selD.value = hd.getDate();
      var m = hd.getMonth(); selM.value = (m === 12 && !HD.isLeapYear(hd.getFullYear())) ? 'A' : String(m);
      $('yz-y').value = gem(hd.getFullYear() % 1000);
      msg.textContent = 'Date hébraïque : ' + hlabel(hd) + '. Appuyez maintenant sur « Ajouter à la liste ».';
      used('convert');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('yz-name').value.trim(), msg = $('yz-msg');
      if (!name) { msg.textContent = 'Saisissez le nom du défunt.'; $('yz-name').focus(); return; }
      var y = parseYear($('yz-y').value);
      if (y < 0) { msg.textContent = 'Je n\'ai pas pu lire l\'année. Saisissez par exemple 5775, ou laissez vide.'; return; }
      var mv = selM.value, m = mv === 'A' ? 12 : +mv, d = +selD.value;
      if (y) {
        var leap = HD.isLeapYear(y);
        if (mv === 'A' && leap) { msg.textContent = 'L\'année ' + gem(y % 1000) + ' était une année embolismique. Choisissez Adar I ou Adar II.'; return; }
        if (m === 13 && !leap) { msg.textContent = 'L\'année ' + gem(y % 1000) + ' ne comptait qu\'un seul Adar. Choisissez « Adar (année ordinaire) ».'; return; }
        if (m === 12 && mv !== 'A' && !leap) { msg.textContent = 'L\'année ' + gem(y % 1000) + ' ne comptait qu\'un seul Adar. Choisissez « Adar (année ordinaire) ».'; return; }
        if (d > HD.daysInMonth(m, y)) { msg.textContent = 'L\'année ' + gem(y % 1000) + ', ce mois ne comptait que 29 jours.'; return; }
      }
      var rec = { id: editId || 'y' + Date.now(), name: name.slice(0, 80), rel: $('yz-rel').value.trim().slice(0, 40), d: d, m: m, ap: mv === 'A', y: y, mh: selMh.value };
      var at = -1;
      st.items.forEach(function (r, k) { if (r.id === editId) at = k; });
      if (at >= 0) st.items[at] = rec; else st.items.push(rec);
      msg.textContent = at >= 0 ? 'La modification a été enregistrée.' : 'Ajouté à la liste.';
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
        if (hd.getDate() !== r.d) note = 'Cette année, la date se déplace selon les règles du calendrier';
      } else {
        var m = r.m, leap = HD.isLeapYear(hy);
        if (m === 12 || m === 13) m = leap ? (r.ap ? (r.mh === 'ash' ? 12 : 13) : r.m) : 12;
        var dim = HD.daysInMonth(m, hy), d = r.d;
        if (d > dim) { d = dim; note = 'Cette année, ce mois n\'a pas de 30e jour'; }
        hd = new HD(d, m, hy);
      }
      if (r.ap && r.mh && HD.isLeapYear(hy)) hd = new HD(r.d, r.mh === 'ash' ? 12 : 13, hy);
      if ((r.m === 12 || r.m === 13) && !r.mh && (HD.isLeapYear(hy) || !r.ap)) note = (note ? note + '; ' : '') + 'Les usages diffèrent concernant Adar dans une année embolismique';
      if (r.y && hy === r.y + 1) note = (note ? note + '; ' : '') + 'C\'est la première année, qui comporte des coutumes particulières';
      return { hd: hd, g: hd.greg(), note: note ? note + ' – demander à un rav' : '' };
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
    function leftTxt(n) { return n === 0 ? 'Aujourd\'hui' : n === 1 ? 'Demain' : n === 2 ? 'Dans 2 jours' : 'Dans ' + n + ' jours'; }
    function when(g) { return 'Jour ' + WD[g.getDay()] + ', ' + dmy(g); }
    function deathLabel(r) { return gem(r.d) + ' à ' + (r.ap ? 'Adar' : MN[r.m]) + (r.y ? ' ' + gem(r.y % 1000) : ''); }
    function shabbatBefore(g) { var k = g.getDay() === 6 ? 7 : g.getDay() + 1; return addDays(g, -k); }
    function waText(r, o) {
      return 'Rappel familial : le ' + when(o.g) + ' (' + hlabel(o.hd) + ') est l\'azkara de ' + r.name + ' z"l.\n' +
        'La journée hébraïque commence la veille au soir, et c\'est alors qu\'on allume la bougie de commémoration.\n' +
        'Calculateur d\'azkara et ordre de l\'office de commémoration : https://hakelim.com/kodesh/yahrzeit/?utm_source=share';
    }

    // ---------- מה עושים, לפי מנהג ----------
    function eleven(r) {
      if (r.mh !== 'ma' || !r.y) return '';
      var e = new HD(r.d, r.m, r.y).add(11, 'month'), g = e.greg();
      if (g < today) return '';
      return '<p><span class="lbl">Commémoration de cette année (11 mois) :</span> ' + esc(hlabel(e)) + ' – ' + esc(when(g)) + '</p>';
    }
    function guide(r, o) {
      var day = o.g.getDay(), li = [];
      if (r.mh === 'ma') {
        li.push(day === 6 || day === 0 ? 'Le repas et l\'étude : le jeudi soir (il n\'est pas d\'usage de tenir une commémoration le samedi soir).' : 'Le repas et l\'étude : la veille au soir du jour de commémoration.');
        li.push(day === 6 ? 'Visite de la tombe : elle peut être avancée au vendredi.' : 'Visite de la tombe : le matin du jour de commémoration. On se rend sur la tombe même au mois de Nissan et à Hol Hamoed.');
        li.push(day === 6 ? 'Jeûne pour les parents : lorsque le jour de commémoration tombe un Chabbat, on ne jeûne pas cette année-là.' : 'Jeûne pour les parents : au Maroc, on veillait en général à jeûner le jour du décès.');
        li.push('La première année, la commémoration annuelle se tient à la fin des 11 mois, et de nouveau le jour du décès lui-même. En l\'absence de coutume familiale, on suit le jour du décès, et non le jour de l\'enterrement.');
        li.push('Décès en Adar d\'une année ordinaire : en année embolismique, la commémoration a lieu en Adar II. Décès en année embolismique : au mois du décès.');
      } else if (r.mh === 'ash') {
        li.push('Kaddich : à Maariv, Chahrit et Min\'ha du jour de l\'azkara.');
        li.push('Le Chabbat précédent : il est d\'usage d\'être appelé à la Torah, et beaucoup lisent la haftara. On récite El Malé Rahamim.');
        li.push('Bougie de commémoration : elle brûle depuis la veille au soir jusqu\'à la fin de la journée.');
        li.push(day === 6 ? 'Visite de la tombe : pas le Chabbat ; on y va plus tôt ou plus tard selon la coutume familiale.' : 'Visite de la tombe et étude des Michnayot : le jour de l\'azkara.');
        li.push('Décès en Adar d\'une année ordinaire : en année embolismique, selon le Rama, en Adar I, et certains la marquent aussi en Adar II.');
        li.push('La première année, lorsque l\'enterrement a été retardé, certains suivent le jour de l\'enterrement. Demander à un rav.');
      } else return '';
      return '<details><summary>Que faire – ' + MINHAG[r.mh] + '</summary><ul class="yz-more">' + li.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="kh-hint">Compilé par Gilad Rachamim. Pour une question pratique, demander à un rav.</p></details>';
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
          '<p><span class="lbl">Défunt :</span> ' + esc(deathLabel(r)) + '</p>' +
          '<p><span class="lbl">Prochaine azkara :</span> ' + esc(hlabel(o.hd)) + ' – ' + esc(when(o.g)) + ' (' + leftTxt(n) + ')</p>' +
          eleven(r) +
          '<p><span class="lbl">Bougie de commémoration :</span> ' + (o.g.getDay() === 0 ? 'Allumer-la le samedi soir, ' + esc(dmy(addDays(o.g, -1))) : o.g.getDay() === 6 ? 'L\'allumer le vendredi avant d\'allumer les bougies de Chabbat, ' + esc(dmy(addDays(o.g, -1))) : 'Allumer-la la veille au soir, ' + esc(when(addDays(o.g, -1)))) + '</p>' +
          '<p><span class="lbl">Le Chabbat précédent :</span> ' + esc(dmy(sb)) + '</p>' +
          (o.note ? '<p class="warn">' + esc(o.note) + '</p>' : '') +
          guide(r, o) +
          (more ? '<details><summary>Années à venir</summary><ul class="yz-more">' + more + '</ul></details>' : '') +
          '<div class="acts"><a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(waText(r, o)) + '" data-act="wa"><svg class="ic"><use href="#wa"/></svg> Rappeler à la famille</a>' +
          '<a class="btn btn-line btn-sm" href="/kodesh/tehillim/shem/">Psaumes selon les lettres du nom</a>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="edit">Modifier</button>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="del">Supprimer</button></div></div>';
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
          b.setAttribute('data-sure', '1'); b.textContent = 'Appuyer à nouveau pour supprimer';
          setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = 'Supprimer'; }, 5000);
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
      out.innerHTML = up.length ? '<ul class="yz-more">' + up.map(function (u) { return '<li><b>' + esc(hlabel(u.hd)) + '</b> – ' + esc(when(u.g)) + (u.note ? ' <span class="warn">(' + esc(u.note) + ')</span>' : '') + '</li>'; }).join('') + '</ul>' : '<p>Aucune date trouvée. Vérifier l\'année.</p>';
      used('quick');
    });

    // ---------- התראות (באפליקציה בלבד) ----------
    var remBox = $('yz-rem'), A = window.HakelimApp;
    function events() {
      var ev = [];
      st.items.forEach(function (r) {
        if (r.mh === 'ma' && r.y && st.rem.week) {
          var e = new HD(r.d, r.m, r.y).add(11, 'month'), eg = addDays(e.greg(), -7);
          if (eg >= today) ev.push({ date: iso(eg), title: 'Dans une semaine : la commémoration de la première année de ' + r.name, text: hlabel(e) + ', à la fin des 11 mois.' });
        }
        upcoming(r).forEach(function (o) {
          var lbl = hlabel(o.hd), w = when(o.g);
          if (st.rem.week) ev.push({ date: iso(addDays(o.g, -7)), title: 'Dans une semaine : l\'azkara de ' + r.name, text: lbl + ', ' + w + '. Il est temps d\'organiser un minian et une visite à la tombe.' });
          if (st.rem.eve) ev.push({ date: iso(addDays(o.g, -1)), title: 'Allumer une bougie de commémoration ce soir', text: 'Demain, ' + lbl + ', c\'est l\'azkara de ' + r.name + ' de mémoire bénie.' });
          if (st.rem.day) ev.push({ date: iso(o.g), title: 'Aujourd\'hui c\'est l\'azkara de ' + r.name, text: lbl + '. Kaddich, étude de la Torah pour l\'élévation de l\'âme, et visite à la tombe.' });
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
