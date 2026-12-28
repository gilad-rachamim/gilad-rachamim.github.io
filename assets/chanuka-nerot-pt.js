// SPDX-License-Identifier: GPL-3.0-or-later
// לוח שמונה נרות: זמני הדלקה לפי מקום (@hebcal/core מקומי), הנר של הלילה, הברכות והשירים מהמקור,
// וקובץ יומן עם תזכורת לכל לילה (בשישי – לפני כניסת שבת). המקום נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var H = window.hebcal, KEY = 'kodesh-chanuka-nerot';
  if (!$('cn-place')) return;
  var CITIES = [['31.778,35.235', 'Jerusalém', 40], ['32.08,34.78', 'Tel Aviv', 20], ['32.79,34.99', 'Haifa', 30], ['31.25,34.79', 'Be\'er Sheva', 20], ['32.965,35.496', 'Safed', 20], ['32.79,35.53', 'Tiberíades', 20], ['29.557,34.952', 'Eilat', 20], ['31.8,34.65', 'Ashdod', 20], ['31.67,34.57', 'Ashkelon', 20], ['31.9,35.0', 'Modiin', 20], ['32.18,34.87', 'Netanya e o Sharon', 20], ['32.08,34.83', 'Bnei Brak e Petach Tikva', 20], ['31.53,35.1', 'Hebron e Kiryat Arba', 20], ['32.3,35.2', 'Samaria', 20], ['32.9,35.75', 'Colinas de Golan', 20]];
  var DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Shabat'];
  var NUM = ['', '1.ª', '2.ª', '3.ª', '4.ª', '5.ª', '6.ª', '7.ª', '8.ª'];
  var st = { place: CITIES[0][0], name: 'Jerusalém' };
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
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>Minha localização</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  syncSel();
  sel.onchange = function () { st.place = sel.value; st.name = sel.options[sel.selectedIndex].text; save(); draw(); };
  $('cn-gps').onclick = function () {
    var s = $('cn-st');
    if (!navigator.geolocation) { s.textContent = 'O celular não fornece a localização. Escolha uma cidade da lista.'; return; }
    s.textContent = 'Buscando localização…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(4) + ',' + p.coords.longitude.toFixed(4); st.name = 'Minha localização';
      save(); syncSel(); s.textContent = 'Encontrada ✓'; draw();
      if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'gps' });
    }, function () { s.textContent = 'Não foi recebida a localização. Permita a localização no navegador ou escolha uma cidade da lista.'; }, { timeout: 15000, maximumAge: 600000 });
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
    return { list: out, where: city ? city[1] : 'Minha localização', first: f };
  }
  function when(o) {
    if (o.kind === 'erev') return { big: 'Antes das ' + t(o.candle), small: 'Véspera de Shabat: as velas de Chanucá são acesas antes das de Shabat (' + t(o.candle) + ')' };
    if (o.kind === 'motzash') return { big: 'Depois das ' + t(o.havdala), small: 'Saída do Shabat: acende-se depois que termina o Shabat (' + t(o.havdala) + ')' };
    return { big: t(o.tzeit), small: 'Saída das estrelas · pôr do sol ' + t(o.sunset) };
  }
  function candles(n) {
    var h = '<div class="cn-menorah" role="img" aria-label="' + n + ' velas e shamash">';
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
      top = '<p class="cn-k">Esta noite</p><h2>Vela nº ' + cur.n + ' de Chanucá</h2>' + candles(cur.n) +
        '<p class="cn-time">' + w.big + '</p><p class="cn-sm">' + w.small + '</p>' +
        (cur.n === 1 ? '<p class="cn-sm">A primeira noite também se diz «Shehecheyanu».</p>' : '');
    } else if (today < L[0].d) {
      var days = Math.round((L[0].d - today) / 864e5), w1 = when(L[0]);
      top = '<p class="cn-k">' + (days === 1 ? 'Amanhã à noite' : 'Em ' + days + ' dias') + '</p><h2>Primeira vela de Chanucá</h2>' + candles(1) +
        '<p class="cn-sm">' + DAYS[L[0].d.getDay()] + ', ' + dm(L[0].d) + ' à noite · ' + w1.small + '</p>';
    } else {
      top = '<p class="cn-k">Chanucá terminou</p><h2>Chag Chanucá sameach!</h2><p class="cn-sm">A tabela do próximo ano aparecerá aqui.</p>';
    }
    var sn = cur ? cur.n : 1;
    if (!(today > L[7].d)) top += '<p class="cn-sm"><a class="gold" href="/kodesh/chanuka/sipurim/?n=' + sn + '">📖 A história ' + (cur ? 'desta noite' : 'da primeira noite') + ', para ler depois do acendimento</a></p>';
    $('cn-today').innerHTML = top;
    $('cn-where').textContent = data.where;
    $('cn-rows').innerHTML = L.map(function (o) {
      var w = when(o);
      return '<tr id="nerot-' + o.n + '"' + (cur && cur.n === o.n ? ' class="now"' : '') + '><td><b>Vela nº ' + o.n + '</b><small>' + (o.n === 1 ? '1 vela' : o.n + ' velas') + ' e shamash</small><a class="cn-sp" href="/kodesh/chanuka/sipurim/?n=' + o.n + '">📖 A história da noite</a></td>' +
        '<td>' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + '<small>véspera do ' + o.heb + '</small></td><td class="t">' + w.big + '</td></tr>';
    }).join('');
    lastText = 'Chanucá – horários de acendimento (' + data.where + ')\n\n' + L.map(function (o) {
      return 'Vela nº ' + o.n + ' – ' + DAYS[o.d.getDay()] + ' ' + dm(o.d) + ': ' + when(o).big;
    }).join('\n') + '\n\nChag Chanucá sameach! A tabela completa, as brachot e o lembrete no calendário:\n' + location.origin + '/kodesh/chanuka/nerot/';
    $('cn-wa').href = 'https://wa.me/?text=' + encodeURIComponent(lastText);
  }

  // ---------- הנוסח ----------
  var N = window.CHANUKA_NUSACH;
  if (N) {
    ['brachot', 'halalu', 'mizmor', 'maoz'].forEach(function (k) {
      var el = $('cn-' + k); if (el) el.innerHTML = N.parts[k].map(function (s) { return '<p>' + s.h + '</p>'; }).join('');
    });
    $('cn-src').textContent = 'Texto: ' + N.src + '. O nome de Deus é escrito ה׳.';
  }

  // ---------- קובץ יומן ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); }
  function fold(line) { var out = [], s = line; while (s.length > 30) { out.push(s.slice(0, 30)); s = ' ' + s.slice(30); } out.push(s); return out.join('\r\n'); }
  function buildIcs() {
    var url = location.origin + '/kodesh/chanuka/nerot/', dst = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kodesh//chanuka//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Acendimento das velas de Chanucá', 'X-WR-TIMEZONE:Asia/Jerusalem'];
    data.list.forEach(function (o) {
      var at, title, desc = 'Acenda ' + (o.n === 1 ? '1 vela' : o.n + ' velas') + ' e o shamash.' + (o.n === 1 ? ' Nesta noite também se diz Shehecheyanu.' : '');
      if (o.kind === 'erev') { at = new Date(o.candle.getTime() - 30 * 60000); title = 'Vela nº ' + o.n + ' de Chanucá – antes do Shabat'; desc += '\nNa véspera do Shabat, as velas de Chanucá são acesas antes das de Shabat (' + t(o.candle) + ').'; }
      else if (o.kind === 'motzash') { at = o.havdala; title = 'Vela nº ' + o.n + ' de Chanucá – saída do Shabat'; desc += '\nAcende-se depois que termina o Shabat.'; }
      else { at = o.tzeit; title = 'Acendimento da vela nº ' + o.n + ' de Chanucá'; }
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
    $('cn-ics-note').innerHTML = '<b>Arquivo baixado.</b> Abra-o pelos downloads, escolha «Google Calendar» ou «Calendário» e confirme «Adicionar». As oito noites são adicionadas de uma só vez.';
    if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'ics' });
  };
  $('cn-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'wa' }); };
  $('cn-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_nerot', { how: 'print' }); window.print(); };

  function start() { H = window.hebcal; if (H) draw(); else setTimeout(start, 120); }
  start();
})();
