// SPDX-License-Identifier: GPL-3.0-or-later
// לוח שמונה נרות: זמני הדלקה לפי מקום (@hebcal/core מקומי), הנר של הלילה, הברכות והשירים מהמקור,
// וקובץ יומן עם תזכורת לכל לילה (בשישי – לפני כניסת שבת). המקום נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var H = window.hebcal, KEY = 'kodesh-chanuka-nerot';
  if (!$('cn-place')) return;
  var CITIES = [['31.778,35.235', 'Jérusalem', 40], ['32.08,34.78', 'Tel-Aviv', 20], ['32.79,34.99', 'Haïfa', 30], ['31.25,34.79', 'Beer-Sheva', 20], ['32.965,35.496', 'Safed', 20], ['32.79,35.53', 'Tibériade', 20], ['29.557,34.952', 'Eilat', 20], ['31.8,34.65', 'Ashdod', 20], ['31.67,34.57', 'Ashkelon', 20], ['31.9,35.0', 'Modiin', 20], ['32.18,34.87', 'Netanya et le Sharon', 20], ['32.08,34.83', 'Bné Brak et Petah Tikva', 20], ['31.53,35.1', 'Hébron et Kiryat Arba', 20], ['32.3,35.2', 'Samarie', 20], ['32.9,35.75', 'Plateau du Golan', 20]];
  var DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  var NUM = ['', '1re', '2e', '3e', '4e', '5e', '6e', '7', '8'];
  var st = { place: CITIES[0][0], name: 'Jérusalem' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.place = sv.place || st.place; st.name = sv.name || st.name; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var tf = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
  function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function dm(d) { return d.getDate() + '.' + (d.getMonth() + 1); }

  // ---------- המקום ----------
  var sel = $('cn-place');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>Ma position</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  syncSel();
  sel.onchange = function () { st.place = sel.value; st.name = sel.options[sel.selectedIndex].text; save(); draw(); };
  $('cn-gps').onclick = function () {
    var s = $('cn-st');
    if (!navigator.geolocation) { s.textContent = 'Le téléphone ne fournit pas de position. Choisissez une ville dans la liste.'; return; }
    s.textContent = 'Localisation…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(4) + ',' + p.coords.longitude.toFixed(4); st.name = 'Ma position';
      save(); syncSel(); s.textContent = 'Trouvée ✓'; draw();
      if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'gps' });
    }, function () { s.textContent = 'Position non reçue. Autorisez la localisation dans le navigateur ou choisissez une ville dans la liste.'; }, { timeout: 15000, maximumAge: 600000 });
  };

  // ---------- החישוב ----------
  // הלילה הראשון = הערב של כ"ד בכסלו. אחרי ג' בטבת עוברים לשנה הבאה.
  function firstEvening(now) {
    var hy = new H.HDate(now).getFullYear();
    var f = noon(new H.HDate(24, H.months.KISLEV, hy).greg());
    if (add(f, 8) < noon(now)) f = noon(new H.HDate(24, H.months.KISLEV, hy + 1).greg());
    return f;
  }
  function nights() {
    var ll = String(st.place).split(',').map(Number);
    if (ll.length !== 2 || isNaN(ll[0])) ll = [31.778, 35.235];
    var gl = new H.GeoLocation(st.name || '', ll[0], ll[1], 0, 'Asia/Jerusalem');
    var city = CITIES.filter(function (c) { return c[0] === st.place; })[0], mins = city ? city[2] : 20;
    var f = firstEvening(new Date()), out = [];
    for (var n = 1; n <= 8; n++) {
      var d = add(f, n - 1), z = new H.Zmanim(gl, d, false);
      var o = { n: n, d: d, sunset: z.sunset(), tzeit: up(z.tzeit(7.083)), kind: 'chol',
        heb: (function (h) { return h.getDate() + ' ' + h.getMonthName(); })(new H.HDate(add(d, 1))) };
      if (d.getDay() === 5) { o.kind = 'erev'; o.candle = down(new Date(z.sunset().getTime() - mins * 60000)); o.mins = mins; }
      if (d.getDay() === 6) { o.kind = 'motzash'; o.havdala = up(z.tzeit(8.5)); }
      out.push(o);
    }
    return { list: out, where: city ? city[1] : 'Ma position', first: f };
  }
  function when(o) {
    if (o.kind === 'erev') return { big: 'Avant ' + t(o.candle), small: 'Veille de Chabbat : on allume les bougies de Hanouka avant celles de Chabbat (' + t(o.candle) + ')' };
    if (o.kind === 'motzash') return { big: 'Après ' + t(o.havdala), small: 'Sortie de Chabbat : on allume après la fin de Chabbat (' + t(o.havdala) + ')' };
    return { big: t(o.tzeit), small: 'Sortie des étoiles · coucher du soleil ' + t(o.sunset) };
  }
  function candles(n) {
    var h = '<div class="cn-menorah" role="img" aria-label="' + n + ' bougies et chamach">';
    // בדף מימין לשמאל: הנר הראשון בימין, השמש באמצע וגבוה יותר
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= n ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }

  var data, lastText = '';
  function draw() {
    if (!H) return;
    data = nights();
    var today = noon(new Date()), L = data.list, cur = null;
    L.forEach(function (o) { if (+o.d === +today) cur = o; });
    var top;
    if (cur) {
      var w = when(cur);
      top = '<p class="cn-k">Ce soir</p><h2>Bougie n° ' + cur.n + ' de Hanouka</h2>' + candles(cur.n) +
        '<p class="cn-time">' + w.big + '</p><p class="cn-sm">' + w.small + '</p>' +
        (cur.n === 1 ? '<p class="cn-sm">Le premier soir, on dit aussi « Chéhé’héyanou ».</p>' : '');
    } else if (today < L[0].d) {
      var days = Math.round((L[0].d - today) / 864e5), w1 = when(L[0]);
      top = '<p class="cn-k">' + (days === 1 ? 'Demain soir' : 'Dans ' + days + ' jours') + '</p><h2>Première bougie de Hanouka</h2>' + candles(1) +
        '<p class="cn-sm">' + DAYS[L[0].d.getDay()] + ', ' + dm(L[0].d) + ' au soir · ' + w1.small + '</p>';
    } else {
      top = '<p class="cn-k">Hanouka est terminée</p><h2>’Hanoucca saméa’h !</h2><p class="cn-sm">Le tableau de l’an prochain apparaîtra ici.</p>';
    }
    var sn = cur ? cur.n : 1;
    if (!(today > L[7].d)) top += '<p class="cn-sm"><a class="gold" href="/kodesh/chanuka/sipurim/?n=' + sn + '">📖 L’histoire ' + (cur ? 'de ce soir' : 'du premier soir') + ', à lire après l’allumage</a></p>';
    $('cn-today').innerHTML = top;
    $('cn-where').textContent = data.where;
    $('cn-rows').innerHTML = L.map(function (o) {
      var w = when(o);
      return '<tr id="nerot-' + o.n + '"' + (cur && cur.n === o.n ? ' class="now"' : '') + '><td><b>Bougie n° ' + o.n + '</b><small>' + (o.n === 1 ? '1 bougie' : o.n + ' bougies') + ' et chamach</small><a class="cn-sp" href="/kodesh/chanuka/sipurim/?n=' + o.n + '">📖 L’histoire du soir</a></td>' +
        '<td>' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + '<small>veille du ' + o.heb + '</small></td><td class="t">' + w.big + '</td></tr>';
    }).join('');
    lastText = 'Hanouka – horaires d’allumage (' + data.where + ')\n\n' + L.map(function (o) {
      return 'Bougie n° ' + o.n + ' – ' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + ': ' + when(o).big;
    }).join('\n') + '\n\n’Hanoucca saméa’h ! Le tableau complet, les bénédictions et le rappel dans l’agenda :\n' + location.origin + '/kodesh/chanuka/nerot/';
    $('cn-wa').href = 'https://wa.me/?text=' + encodeURIComponent(lastText);
  }

  // ---------- הנוסח ----------
  var N = window.CHANUKA_NUSACH;
  if (N) {
    ['brachot', 'halalu', 'mizmor', 'maoz'].forEach(function (k) {
      var el = $('cn-' + k); if (el) el.innerHTML = N.parts[k].map(function (s) { return '<p>' + s.h + '</p>'; }).join('');
    });
    $('cn-src').textContent = 'Texte : ' + N.src + '. Le nom de Dieu est écrit ה׳.';
  }

  // ---------- קובץ יומן ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); }
  function fold(line) { var out = [], s = line; while (s.length > 30) { out.push(s.slice(0, 30)); s = ' ' + s.slice(30); } out.push(s); return out.join('\r\n'); }
  function buildIcs() {
    var url = location.origin + '/kodesh/chanuka/nerot/', dst = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kodesh//chanuka//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Allumage des bougies de Hanouka', 'X-WR-TIMEZONE:Asia/Jerusalem'];
    data.list.forEach(function (o) {
      var at, title, desc = 'Allumer ' + (o.n === 1 ? '1 bougie' : o.n + ' bougies') + ' et le chamach.' + (o.n === 1 ? ' Ce soir, on dit aussi Chéhé’héyanou.' : '');
      if (o.kind === 'erev') { at = new Date(o.candle.getTime() - 30 * 60000); title = 'Bougie n° ' + o.n + ' de Hanouka – avant Chabbat'; desc += '\nLa veille de Chabbat, on allume les bougies de Hanouka avant celles de Chabbat (' + t(o.candle) + ').'; }
      else if (o.kind === 'motzash') { at = o.havdala; title = 'Bougie n° ' + o.n + ' de Hanouka – sortie de Chabbat'; desc += '\nOn allume après la fin de Chabbat.'; }
      else { at = o.tzeit; title = 'Allumage de la bougie n° ' + o.n + ' de Hanouka'; }
      var end = new Date(at.getTime() + 15 * 60000);
      L.push('BEGIN:VEVENT', 'UID:chanuka-' + o.n + '-' + data.first.getFullYear() + '@kodesh', 'DTSTAMP:' + dst, 'DTSTART:' + stamp(at), 'DTEND:' + stamp(end),
        fold('SUMMARY:' + icsEsc(title)), fold('DESCRIPTION:' + icsEsc(desc + '\n' + url)), 'URL:' + url,
        'BEGIN:VALARM', 'ACTION:DISPLAY', fold('DESCRIPTION:' + icsEsc(title)), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }
  $('cn-ics').onclick = function () {
    if (!data) return;
    var blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chanuka-' + data.first.getFullYear() + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    $('cn-ics-note').innerHTML = '<b>Fichier téléchargé.</b> Ouvrez-le depuis les téléchargements, choisissez « Google Agenda » ou « Calendrier » et confirmez « Ajouter ». Les huit soirs sont ajoutés d’un coup.';
    if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'ics' });
  };
  $('cn-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'wa' }); };
  $('cn-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'print' }); window.print(); };

  function start() { H = window.hebcal; if (H) draw(); else setTimeout(start, 120); }
  start();
})();
