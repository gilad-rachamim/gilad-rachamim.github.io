// SPDX-License-Identifier: GPL-3.0-or-later
// לוח שמונה נרות: זמני הדלקה לפי מקום (@hebcal/core מקומי), הנר של הלילה, הברכות והשירים מהמקור,
// וקובץ יומן עם תזכורת לכל לילה (בשישי – לפני כניסת שבת). המקום נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var H = window.hebcal, KEY = 'kodesh-chanuka-nerot';
  if (!$('cn-place')) return;
  var CITIES = [['31.778,35.235', 'Jerusalén', 40], ['32.08,34.78', 'Tel Aviv', 20], ['32.79,34.99', 'Haifa', 30], ['31.25,34.79', 'Beer Sheva', 20], ['32.965,35.496', 'Safed', 20], ['32.79,35.53', 'Tiberíades', 20], ['29.557,34.952', 'Eilat', 20], ['31.8,34.65', 'Ashdod', 20], ['31.67,34.57', 'Ascalón', 20], ['31.9,35.0', 'Modiín', 20], ['32.18,34.87', 'Netania y el Sharón', 20], ['32.08,34.83', 'Bnei Brak y Petaj Tikva', 20], ['31.53,35.1', 'Hebrón y Kiryat Arba', 20], ['32.3,35.2', 'Samaria', 20], ['32.9,35.75', 'Altos del Golán', 20]];
  var DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'];
  var NUM = ['', '1.ª', '2.ª', '3.ª', '4.ª', '5.ª', '6.ª', '7.ª', '8.ª'];
  var st = { place: CITIES[0][0], name: 'Jerusalén' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.place = sv.place || st.place; st.name = sv.name || st.name; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var tf = new Intl.DateTimeFormat('es-419', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
  function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function dm(d) { return d.getDate() + '.' + (d.getMonth() + 1); }

  // ---------- המקום ----------
  var sel = $('cn-place');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>Mi ubicación</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  syncSel();
  sel.onchange = function () { st.place = sel.value; st.name = sel.options[sel.selectedIndex].text; save(); draw(); };
  $('cn-gps').onclick = function () {
    var s = $('cn-st');
    if (!navigator.geolocation) { s.textContent = 'El celular no proporciona la ubicación. Elija una ciudad de la lista.'; return; }
    s.textContent = 'Buscando ubicación…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(4) + ',' + p.coords.longitude.toFixed(4); st.name = 'Mi ubicación';
      save(); syncSel(); s.textContent = 'Encontrada ✓'; draw();
      if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'gps' });
    }, function () { s.textContent = 'No se recibió la ubicación. Permita la ubicación en el navegador o elija una ciudad de la lista.'; }, { timeout: 15000, maximumAge: 600000 });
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
    return { list: out, where: city ? city[1] : 'Mi ubicación', first: f };
  }
  function when(o) {
    if (o.kind === 'erev') return { big: 'Antes de las ' + t(o.candle), small: 'Víspera de Shabat: las velas de Janucá se encienden antes que las de Shabat (' + t(o.candle) + ')' };
    if (o.kind === 'motzash') return { big: 'Después de las ' + t(o.havdala), small: 'Salida de Shabat: se enciende después de que termina Shabat (' + t(o.havdala) + ')' };
    return { big: t(o.tzeit), small: 'Salida de las estrellas · puesta del sol ' + t(o.sunset) };
  }
  function candles(n) {
    var h = '<div class="cn-menorah" role="img" aria-label="' + n + ' velas y shamash">';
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
      top = '<p class="cn-k">Esta noche</p><h2>Vela n.° ' + cur.n + ' de Janucá</h2>' + candles(cur.n) +
        '<p class="cn-time">' + w.big + '</p><p class="cn-sm">' + w.small + '</p>' +
        (cur.n === 1 ? '<p class="cn-sm">La primera noche se dice también «Shehejeyanu».</p>' : '');
    } else if (today < L[0].d) {
      var days = Math.round((L[0].d - today) / 864e5), w1 = when(L[0]);
      top = '<p class="cn-k">' + (days === 1 ? 'Mañana por la noche' : 'En ' + days + ' días') + '</p><h2>Primera vela de Janucá</h2>' + candles(1) +
        '<p class="cn-sm">' + DAYS[L[0].d.getDay()] + ', ' + dm(L[0].d) + ' por la noche · ' + w1.small + '</p>';
    } else {
      top = '<p class="cn-k">Janucá terminó</p><h2>¡Jag Janucá saméaj!</h2><p class="cn-sm">La tabla del próximo año aparecerá aquí.</p>';
    }
    var sn = cur ? cur.n : 1;
    if (!(today > L[7].d)) top += '<p class="cn-sm"><a class="gold" href="/kodesh/chanuka/sipurim/?n=' + sn + '">📖 El cuento ' + (cur ? 'de esta noche' : 'de la primera noche') + ', para leer después del encendido</a></p>';
    $('cn-today').innerHTML = top;
    $('cn-where').textContent = data.where;
    $('cn-rows').innerHTML = L.map(function (o) {
      var w = when(o);
      return '<tr id="nerot-' + o.n + '"' + (cur && cur.n === o.n ? ' class="now"' : '') + '><td><b>Vela n.° ' + o.n + '</b><small>' + (o.n === 1 ? '1 vela' : o.n + ' velas') + ' y shamash</small><a class="cn-sp" href="/kodesh/chanuka/sipurim/?n=' + o.n + '">📖 El cuento de la noche</a></td>' +
        '<td>' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + '<small>víspera del ' + o.heb + '</small></td><td class="t">' + w.big + '</td></tr>';
    }).join('');
    lastText = 'Janucá – horarios de encendido (' + data.where + ')\n\n' + L.map(function (o) {
      return 'Vela n.° ' + o.n + ' – ' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + ': ' + when(o).big;
    }).join('\n') + '\n\n¡Jag Janucá saméaj! La tabla completa, las brajot y el recordatorio en el calendario:\n' + location.origin + '/kodesh/chanuka/nerot/';
    $('cn-wa').href = 'https://wa.me/?text=' + encodeURIComponent(lastText);
  }

  // ---------- הנוסח ----------
  var N = window.CHANUKA_NUSACH;
  if (N) {
    ['brachot', 'halalu', 'mizmor', 'maoz'].forEach(function (k) {
      var el = $('cn-' + k); if (el) el.innerHTML = N.parts[k].map(function (s) { return '<p>' + s.h + '</p>'; }).join('');
    });
    $('cn-src').textContent = 'Texto: ' + N.src + '. El nombre de Dios se escribe ה׳.';
  }

  // ---------- קובץ יומן ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); }
  function fold(line) { var out = [], s = line; while (s.length > 30) { out.push(s.slice(0, 30)); s = ' ' + s.slice(30); } out.push(s); return out.join('\r\n'); }
  function buildIcs() {
    var url = location.origin + '/kodesh/chanuka/nerot/', dst = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kodesh//chanuka//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Encendido de las velas de Janucá', 'X-WR-TIMEZONE:Asia/Jerusalem'];
    data.list.forEach(function (o) {
      var at, title, desc = 'Encienda ' + (o.n === 1 ? '1 vela' : o.n + ' velas') + ' y el shamash.' + (o.n === 1 ? ' Esta noche se dice también Shehejeyanu.' : '');
      if (o.kind === 'erev') { at = new Date(o.candle.getTime() - 30 * 60000); title = 'Vela n.° ' + o.n + ' de Janucá – antes de Shabat'; desc += '\nEn la víspera de Shabat, las velas de Janucá se encienden antes que las de Shabat (' + t(o.candle) + ').'; }
      else if (o.kind === 'motzash') { at = o.havdala; title = 'Vela n.° ' + o.n + ' de Janucá – salida de Shabat'; desc += '\nSe enciende después de que termina Shabat.'; }
      else { at = o.tzeit; title = 'Encendido de la vela n.° ' + o.n + ' de Janucá'; }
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
    $('cn-ics-note').innerHTML = '<b>Archivo descargado.</b> Ábralo desde las descargas, elija «Google Calendar» o «Calendario» y confirme «Agregar». Las ocho noches se agregan de una sola vez.';
    if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'ics' });
  };
  $('cn-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'wa' }); };
  $('cn-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'print' }); window.print(); };

  function start() { H = window.hebcal; if (H) draw(); else setTimeout(start, 120); }
  start();
})();
