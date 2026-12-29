// SPDX-License-Identifier: GPL-3.0-or-later
// סדר הנחת תפילין + תזכורת לפני השקיעה (כלי קודש, /kodesh/tefillin/).
// הכול בטלפון: המיקום, השעות ומה שסימנתם נשמרים ב-localStorage ולא נשלחים לשום מקום.
// השקיעה ומשיכיר מ-@hebcal/core (אותו קובץ כמו /kodesh/zmanim/).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('tf');
  if (!root) return;
  var H = window.hebcal, KEY = 'kodesh-tefillin', TZ = 'Asia/Jerusalem';
  var CITIES = [['31.778,35.235', 'Jerusalén'], ['32.08,34.78', 'Tel Aviv'], ['32.79,34.99', 'Haifa'], ['31.25,34.79', 'Beer Sheva'], ['32.09,34.88', 'Petaj Tikva'], ['31.97,34.79', 'Rishon LeZion'], ['32.32,34.85', 'Netanya'], ['31.8,34.65', 'Ashdod'], ['31.67,34.57', 'Ashkelon'], ['32.08,34.83', 'Bnei Brak'], ['31.9,35.0', 'Modiin'], ['31.71,35.0', 'Beit Shemesh'], ['31.89,34.81', 'Rejovot'], ['32.17,34.84', 'Herzliya'], ['32.965,35.496', 'Safed'], ['32.79,35.53', 'Tiberíades'], ['29.557,34.952', 'Eilat'], ['31.53,35.1', 'Hebrón y Kiryat Arba'], ['32.3,35.2', 'Samaria'], ['33.2,35.57', 'Kiryat Shmona'], ['32.6,35.29', 'Afula'], ['19.433,-99.133', 'Ciudad de México'], ['20.66,-103.35', 'Guadalajara'], ['-34.604,-58.382', 'Buenos Aires'], ['-31.417,-64.183', 'Córdoba (Argentina)'], ['-32.944,-60.65', 'Rosario'], ['-34.901,-56.165', 'Montevideo'], ['-33.449,-70.669', 'Santiago de Chile'], ['-12.046,-77.043', 'Lima'], ['4.711,-74.072', 'Bogotá'], ['10.488,-66.879', 'Caracas'], ['8.983,-79.52', 'Ciudad de Panamá'], ['25.762,-80.192', 'Miami'], ['40.713,-74.006', 'Nueva York'], ['34.052,-118.244', 'Los Ángeles'], ['40.417,-3.704', 'Madrid'], ['41.388,2.17', 'Barcelona']];
  var st = { place: '31.778,35.235', name: 'Jerusalén', done: {}, ptur: {}, minhag: '', morningOn: true, morning: '07:30', noonOn: false, noon: '13:00', before: 30, lock: false, checked: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  if (!st.ptur || typeof st.ptur !== 'object') st.ptur = {};
  // דף עיר (/kodesh/tefillin/<עיר>/): נפתח עם העיר של הדף, בלי לדרוס את מה ששמור בטלפון עד שמשנים
  var dp = root.getAttribute('data-place');
  if (dp) { st.place = dp; st.name = root.getAttribute('data-name') || st.name; if (!CITIES.some(function (c) { return c[0] === dp; })) CITIES.push([dp, st.name]); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tefillin', { how: how }); } catch (e) {} }

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  var tf = new Intl.DateTimeFormat('es-419', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function hm(s, d) { var p = String(s || '').split(':'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0] || 0, +p[1] || 0); }
  function left(ms) { var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); m = m % 60; return (h ? h + ' h' + (m ? ' y ' : '') : '') + (m || !h ? m + ' min' : ''); }
  function ll() { var a = String(st.place).split(',').map(Number); return (a.length === 2 && !isNaN(a[0]) && !isNaN(a[1])) ? a : [31.778, 35.235]; }
  function zm(d) { var a = ll(); return new H.Zmanim(new H.GeoLocation(st.name || '', a[0], a[1], 0, TZ), noon(d), false); }
  function he(s) { try { return H.Locale.gettext(s, 'he-x-NoNikud'); } catch (e) { return s; } }

  // יום בלי תפילין: שבת ויום טוב. חול המועד – לפי המנהג (בארץ רוב הנוהגים לא מניחים). תשעה באב – רק במנחה.
  function dayKind(d) {
    if (d.getDay() === 6) return { off: true, why: 'Shabat' };
    try {
      var ev = H.HebrewCalendar.getHolidaysOnDate(new H.HDate(noon(d)), true) || [];
      for (var i = 0; i < ev.length; i++) {
        var f = ev[i].getFlags();
        if (f & H.flags.CHAG) return { off: true, why: (({'Pesach':'Pésaj','Sukkot':'Sucot','Shavuot':'Shavuot','Rosh Hashana':'Rosh Hashaná','Yom Kippur':'Yom Kipur','Shmini Atzeret':'Sheminí Atzéret','Simchat Torah':'Simjat Torá'})[ev[i].basename()] || ev[i].basename()) };
        if (f & H.flags.CHOL_HAMOED) return { off: false, moed: true, why: 'Jol HaMoed ' + (({'Pesach':'Pésaj','Sukkot':'Sucot','Shavuot':'Shavuot','Rosh Hashana':'Rosh Hashaná','Yom Kippur':'Yom Kipur','Shmini Atzeret':'Sheminí Atzéret','Simchat Torah':'Simjat Torá'})[ev[i].basename()] || ev[i].basename()) };
        if (/^Tish'a B'Av/.test(ev[i].getDesc())) return { off: false, av: true, why: 'el 9 de Av' };
      }
    } catch (e) {}
    return { off: false };
  }
  function streak() {
    var n = 0, d = new Date(), k = 0;
    if (!st.done[iso(d)] && !st.ptur[iso(d)]) d = add(d, -1);
    while (k++ < 400) {
      if (dayKind(d).off || st.ptur[iso(d)]) { d = add(d, -1); continue; }
      if (!st.done[iso(d)]) break;
      n++; d = add(d, -1);
    }
    return n;
  }

  // ---- משחק הנקודות: הכול מחושב מההיסטוריה, אף פעם לא מורידים נקודות ----
  var MILES = [[3, 15], [7, 40], [18, 100], [40, 250], [100, 700]];
  var LEVELS = [[0, 'Primer paso'], [100, 'En progreso'], [300, 'Constante'], [700, 'Pilar'], [1500, 'Señal en el brazo'], [3000, 'Héroe de los tefilín']];
  function score() {
    var keys = Object.keys(st.done).concat(Object.keys(st.ptur)).sort(), r = { pts: 0, run: 0, back: false, missed: false, today: [] };
    if (!keys.length) return r;
    var p0 = keys[0].split('-'), d = new Date(+p0[0], +p0[1] - 1, +p0[2]), end = iso(new Date()), guard = 0;
    while (guard++ < 4000) {
      var k = iso(d), ev = [];
      if (st.done[k]) {
        r.pts += 10; ev.push('+10');
        if (r.run === 0 && r.missed) { r.back = true; r.pts += 30; ev.push('+30 bono de regreso 💪'); }
        r.run++;
        MILES.forEach(function (m) { if (r.run === m[0]) { var b = m[1] * (r.back ? 2 : 1); r.pts += b; ev.push('+' + b + ' bono por racha de ' + m[0] + (r.back ? ' (doble, después de regresar)' : '')); } });
        r.missed = false;
      } else if (!(st.ptur[k] || dayKind(d).off) && k !== end) {
        r.missed = true; r.run = 0; r.back = false;
      }
      if (k >= end) { r.today = ev; break; }
      d = add(d, 1);
    }
    return r;
  }
  function level(p) { var i = 0; while (i + 1 < LEVELS.length && p >= LEVELS[i + 1][0]) i++; return i; }
  function toast(msg) { var o = $('tf-toast'); if (!o) return; o.textContent = msg; o.hidden = !msg; clearTimeout(toast.t); if (msg) toast.t = setTimeout(function () { o.hidden = true; }, 9000); }
  function drawGame() {
    var r = score(), i = level(r.pts), nx = LEVELS[i + 1];
    $('tf-pts').textContent = r.pts; $('tf-lvl').textContent = 'Nivel ' + (i + 1) + ': ' + LEVELS[i][1];
    $('tf-bar').style.width = (nx ? Math.round(100 * (r.pts - LEVELS[i][0]) / (nx[0] - LEVELS[i][0])) : 100) + '%';
    $('tf-next').textContent = nx ? 'Faltan ' + (nx[0] - r.pts) + ' puntos para el nivel "' + nx[1] + '"' : 'Usted alcanzó el nivel más alto. ¡Muy bien!';
    var c = '', x = today();
    if (!x.done && !x.k.off && !x.ptur && r.missed) c = '¿No lo logró estos últimos días? Le pasa a todos. Hashem lo ama exactamente con el mismo amor. Hoy usted regresa, con un bono de regreso de +30, y todos los siguientes bonos de racha valen el doble 💪';
    else if (r.back && r.run > 0) c = 'Usted regresó y su racha es de ' + r.run + '. Eso es verdadero valor: sus bonos ahora valen el doble.';
    $('tf-cheer').textContent = c;
    var sh = document.querySelector('[data-share-tool="wa"]');
    if (sh) { var s0 = streak(); sh.setAttribute('data-text', s0 > 1 ? 'Llevo una racha de ' + s0 + ' días de tefilín 💪 Seamos socios y recordémonoslo mutuamente. Recordatorio antes de la puesta del sol, gratis:' : 'Seamos socios de tefilín y recordémonoslo cada día. Recordatorio antes de la puesta del sol según la ubicación, gratis:'); }
    return r;
  }

  // ---- המקום ----
  var sel = $('tf-city');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>Mi ubicación</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  sel.addEventListener('change', function () {
    var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0];
    if (c) { st.place = c[0]; st.name = c[1]; save(); draw(); plan(); }
  });
  $('tf-gps').addEventListener('click', function () {
    var s = $('tf-gps-msg');
    if (!navigator.geolocation) { s.textContent = 'Este navegador no proporciona la ubicación. Elija una ciudad de la lista.'; return; }
    s.textContent = 'Buscando la ubicación…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3); st.name = 'Mi ubicación';
      save(); syncSel(); s.textContent = 'Ubicación guardada solo en este celular ✓'; draw(); plan(); used('gps');
    }, function () { s.textContent = 'No se recibió la ubicación. Permita la ubicación en el navegador o elija una ciudad de la lista.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });

  // ---- המצב של היום ----
  function today() {
    var d = new Date(), z = zm(d), k = dayKind(d);
    var sr = z.sunrise(), ss = z.sunset(), sz = (ss - sr) / 720;
    return { d: d, k: k, ss: ss, msh: z.misheyakir(), msh2: new Date(sr.getTime() - 66 * sz), tz: z.tzeit(), done: st.done[iso(d)], ptur: st.ptur[iso(d)] };
  }
  function draw() {
    if (!H) return;
    var x = today(), now = new Date(), box = $('tf-status'), tm = $('tf-times'), btn = $('tf-done');
    box.className = 'tf-status';
    if (x.k.off) {
      box.classList.add('off'); box.innerHTML = '<b>Hoy: ' + x.k.why + '</b><span>No se ponen tefilín. Shabat shalom y felices fiestas.</span>';
      btn.hidden = true;
    } else if (x.ptur) {
      box.classList.add('off'); box.innerHTML = '<b>Hoy usted está exento, y está muy bien</b><span>Quien está exento también cumple la voluntad de Hashem. Su racha se conserva. Mañana, con la ayuda de Dios, seguimos.</span>';
      btn.hidden = false; btn.textContent = 'Me los puse de todos modos ✓'; btn.classList.remove('ghost');
    } else if (x.done) {
      box.classList.add('ok'); box.innerHTML = '<b>✓ Tefilín puestos hoy</b><span>Marcado: ' + x.done + '. ¡Muy bien!</span>';
      btn.hidden = false; btn.textContent = 'Quitar la marca'; btn.classList.add('ghost');
    } else if (now > x.ss) {
      box.classList.add('late'); box.innerHTML = now < x.tz
        ? '<b>El sol ya se puso (' + t(x.ss) + ')</b><span>Quien de verdad no pudo todavía puede ponérselos hasta la salida de las estrellas (<bdi>' + t(x.tz) + '</bdi>), pero sin bendición.</span>'
        : '<b>El día ya pasó</b><span>Mañana por la mañana se empieza de nuevo, sin culparse. Hashem lo ama.</span>';
      btn.hidden = false; btn.textContent = 'Hecho hoy ✓'; btn.classList.remove('ghost');
    } else {
      var m = x.ss - now;
      box.classList.add(m < 3600000 ? 'urgent' : 'todo');
      box.innerHTML = '<b>Todavía no se ha puesto los tefilín hoy</b><span>Falta para la puesta del sol <strong>' + left(m) + '</strong></span>' +
        (x.k.av ? '<span>El 9 de Av se ponen los tefilín en Minjá, no por la mañana.</span>' : '') +
        (x.k.moed ? '<span>' + x.k.why + ': en Israel, la mayoría no se los pone. Cada uno según su costumbre.</span>' : '');
      btn.hidden = false; btn.textContent = 'Me puse los tefilín ✓'; btn.classList.remove('ghost');
    }
    tm.innerHTML = '<span>' + (st.name || 'Lugar') + '</span><span>A partir de (misheyakir): <bdi>' + t(x.msh) + '</bdi></span><span>Puesta del sol: <bdi>' + t(x.ss) + '</bdi></span><span>Salida de las estrellas: <bdi>' + t(x.tz) + '</bdi></span><span class="tf-alt">Misheyakir según algunas autoridades halájicas actuales (66 min proporcionales antes del amanecer): <bdi>' + t(x.msh2) + '</bdi></span>';
    // שבוע אחרון
    var w = '', d0 = add(new Date(), -6), names = ['D', 'L', 'Ma', 'Mi', 'J', 'V', 'S'];
    for (var i = 0; i < 7; i++) {
      var d = add(d0, i), off = dayKind(d).off, ok = st.done[iso(d)], pt = st.ptur[iso(d)], isT = i === 6, tag = off || isT ? 'span' : 'button';
      w += '<' + tag + (tag === 'button' ? ' type="button" data-day="' + iso(d) + '" aria-label="Día ' + names[d.getDay()] + ': ' + (ok ? 'hecho' : pt ? 'exento' : 'sin marcar') + '. Toque para cambiar"' : '') + ' class="tf-d' + (off ? ' off' : ok ? ' ok' : pt ? ' pt' : isT ? ' now' : ' miss') + '" title="' + iso(d) + '"><i>' + names[d.getDay()] + '</i>' + (off ? '–' : ok ? '✓' : pt ? '🤍' : isT ? '•' : '') + '</' + tag + '>';
    }
    $('tf-week').innerHTML = w;
    drawGame();
    $('tf-ptur').hidden = !!(x.k.off || x.done || x.ptur);
    if ($('tf-quick')) $('tf-quick').hidden = !!(x.k.off || x.done || new Date() > x.tz);
    var s = streak();
    $('tf-streak').textContent = s ? 'Racha: ' + s + (s === 1 ? ' día' : ' días') + ' (Shabat, las fiestas y las exenciones no rompen la racha)' : 'Cada día marcado cuenta para la racha. Shabat, las fiestas y las exenciones no la rompen.';
    lockCheck();
  }
  // מדידה: מי שקורא את הסדר עצמו (15 שניות על המסך) משתמש בכלי, גם בלי ללחוץ על שום כפתור
  (function () {
    var sec = $('tefillin'); if (!sec || !window.IntersectionObserver) return;
    var tm = 0, ob = new IntersectionObserver(function (es) {
      clearTimeout(tm);
      if (es[es.length - 1].isIntersecting) tm = setTimeout(function () { ob.disconnect(); used('read'); }, 15000);
    }, { rootMargin: '0px 0px -30% 0px' });
    ob.observe(sec);
  })();
  $('tf-done').addEventListener('click', function () {
    var k = iso(new Date());
    if (st.done[k]) { delete st.done[k]; toast(''); } else { st.done[k] = t(new Date()); delete st.ptur[k]; used('done'); }
    save(); draw(); unlock();
    if (st.done[k]) toast('¡Muy bien! ' + score().today.join(' · ') + ' ✨');
  });

  $('tf-ptur').addEventListener('click', function () {
    var k = iso(new Date()); st.ptur[k] = 1; delete st.done[k]; save(); used('ptur'); draw(); unlock();
    toast('Racha conservada 🤍 Quien está exento, lo está con amor. Mañana seguimos.');
  });
  $('tf-week').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-day]') : null; if (!b) return;
    var k = b.getAttribute('data-day');
    if (st.done[k]) { delete st.done[k]; st.ptur[k] = 1; } else if (st.ptur[k]) { delete st.ptur[k]; } else { st.done[k] = 'Marcado después'; }
    save(); draw();
  });

  // ---- הגדרות התזכורת ----
  var F = { morningOn: 'tf-m-on', morning: 'tf-m', noonOn: 'tf-n-on', noon: 'tf-n', before: 'tf-before', lock: 'tf-lock-on', checked: 'tf-checked' };
  Object.keys(F).forEach(function (k) {
    var el = $(F[k]); if (!el) return;
    if (el.type === 'checkbox') el.checked = !!st[k]; else el.value = st[k];
    el.addEventListener('change', function () {
      st[k] = el.type === 'checkbox' ? el.checked : (k === 'before' ? +el.value : el.value);
      save(); plan(); drawCheck(); if (k === 'lock') { if (el.checked) used('lock'); lockCheck(); }
    });
  });
  function drawCheck() {
    var o = $('tf-check-msg'); if (!o) return;
    if (!st.checked) { o.textContent = ''; return; }
    var p = st.checked.split('-'), due = new Date(+p[0], +p[1] - 1 + 42, 1);
    o.textContent = 'Próxima revisión (dos veces cada siete años): alrededor de ' + (due.getMonth() + 1) + '/' + due.getFullYear() + (due < new Date() ? ' – ya es el momento ✋' : '');
  }

  // ---- יומן: קובץ ics לחצי שנה, לפי השקיעה במקום שבחרתם ----
  function z2(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function esc(s) { return String(s).replace(/([,;\\])/g, '\\$1'); }
  function ev(uid, start, mins, title, note) {
    return ['BEGIN:VEVENT', 'UID:' + uid + '@hakelim.com', 'DTSTAMP:' + z2(new Date()), 'DTSTART:' + z2(start), 'DTEND:' + z2(new Date(start.getTime() + mins * 60000)),
      'SUMMARY:' + esc(title), 'DESCRIPTION:' + esc(note) + '\\n' + esc('Orden completo: https://hakelim.com/kodesh/tefillin/'), 'URL:https://hakelim.com/kodesh/tefillin/', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }
  function ics() {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tefillin//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Recordatorio de tefilín'], d = new Date(), n = 0;
    for (var i = 0; i < 183; i++) {
      var day = add(d, i), k = dayKind(day);
      if (k.off) continue;
      var ss = zm(day).sunset(), id = iso(day).replace(/-/g, '');
      if (st.morningOn && !k.av) { var m = hm(st.morning, day); if (m > d) { out.push(ev('tf-m-' + id, m, 10, 'Tefilín 🙏', '¡Buenos días! ¿Ya se puso los tefilín? Hoy el sol se pone a las ' + t(ss))); n++; } }
      if (st.noonOn) { var nn = hm(st.noon, day); if (nn > d && nn < ss) { out.push(ev('tf-n-' + id, nn, 10, 'Tefilín – recordatorio de mediodía', 'Si todavía no lo ha hecho, tiene hasta las ' + t(ss))); n++; } }
      var b = new Date(ss.getTime() - (+st.before || 30) * 60000);
      if (b > d) { out.push(ev('tf-s-' + id, b, 15, 'Tefilín – ' + (+st.before || 30) + ' min antes de la puesta del sol (' + t(ss) + ')', '¿Todavía no? Es el momento. El sol se pone a las ' + t(ss))); n++; }
    }
    var end = hm('20:00', add(d, 180));
    out.push(ev('tf-renew-' + iso(end), end, 10, 'Renovar el recordatorio de tefilín', 'Pasaron los seis meses. Vuelva a la página y toque otra vez «Agregar al calendario».'));
    out.push('END:VCALENDAR');
    return { text: out.join('\r\n'), n: n };
  }
  $('tf-ics').addEventListener('click', function () {
    var r = ics(), blob = new Blob([r.text], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'recordatorio-tefilin.ics'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    $('tf-ics-msg').textContent = 'Se crearon ' + r.n + ' recordatorios para seis meses, según la puesta del sol en ' + (st.name || 'el lugar elegido') + '. Abra el archivo descargado y elija «Agregar todo» al calendario.';
    used('ics');
  });

  // ---- התראות בזמן שהדף פתוח (או מותקן במסך הבית) ----
  var timers = [];
  function notify(title, body) {
    var opt = { body: body, icon: '/assets/apple-touch-icon.png', tag: 'tefillin', renotify: true, data: { url: '/kodesh/tefillin/' } };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(title, opt); else new Notification(title, opt); }).catch(function () { try { new Notification(title, opt); } catch (e) {} });
      else new Notification(title, opt);
    } catch (e) {}
  }
  function plan() {
    timers.forEach(clearTimeout); timers = [];
    if (!H || !('Notification' in window) || Notification.permission !== 'granted') return;
    var x = today(); if (x.k.off) return;
    var now = Date.now(), list = [];
    if (st.morningOn) list.push([hm(st.morning, x.d), '¡Buenos días! ¿Ya se puso los tefilín?']);
    if (st.noonOn) list.push([hm(st.noon, x.d), 'Recordatorio de mediodía: tefilín']);
    list.push([new Date(x.ss.getTime() - (+st.before || 30) * 60000), 'Faltan ' + (+st.before || 30) + ' min para la puesta del sol – tefilín']);
    list.forEach(function (it) {
      var ms = it[0] - now; if (ms <= 0 || ms > 86400000) return;
      timers.push(setTimeout(function () { if (!st.done[iso(new Date())] && !st.ptur[iso(new Date())]) { notify(it[1], 'Hoy el sol se pone a las ' + t(x.ss) + '. El orden completo está en la página.'); lockCheck(); } draw(); }, ms));
    });
  }
  var nb = $('tf-notif');
  if (!('Notification' in window)) { nb.hidden = true; } else {
    function nbUi() { nb.textContent = Notification.permission === 'granted' ? '🔔 Notificaciones activadas ✓' : '🔔 Activar notificaciones'; }
    nbUi();
    nb.addEventListener('click', function () {
      Notification.requestPermission().then(function (p) { nbUi(); plan(); if (p === 'granted') { used('notif'); notify('Recordatorio de tefilín activado ✓', 'Cuando el sitio esté abierto o instalado en la pantalla de inicio, usted recibirá aquí una notificación.'); } else $('tf-ics-msg').textContent = 'Las notificaciones están bloqueadas en el navegador. Puede usar el calendario: siempre funciona.'; });
    });
  }

  // ---- מסך "נעילה": כשנכנסים לדף/לאפליקציה בזמן שבחרתם ועוד לא הנחתם ----
  var lk = $('tf-lock'), snoozeUntil = 0;
  function lockWanted() {
    if (!st.lock || !H) return false;
    var x = today(), now = new Date();
    if (x.k.off || x.done || x.ptur || now > x.ss || now < snoozeUntil) return false;
    var from = st.morningOn ? hm(st.morning, x.d) : x.msh;
    return now >= from;
  }
  function lockCheck() {
    if (!lk || quick) return;
    var on = lockWanted();
    if (on && lk.hidden) {
      var x = today();
      $('tf-lock-ss').textContent = 'Hoy el sol se pone a las ' + t(x.ss) + ' · faltan ' + left(x.ss - new Date());
      lk.hidden = false; document.documentElement.classList.add('tf-locked');
      setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
    } else if (!on && !lk.hidden) unlock();
  }
  var quick = false;
  function unlock() { if (!lk) return; lk.hidden = true; document.documentElement.classList.remove('tf-locked'); if (quick) { quick = false; lk.classList.remove('quick'); $('tf-lock-h').textContent = 'Todavía no se ha puesto los tefilín hoy'; $('tf-lock-read').textContent = 'Abrir el orden completo'; } }
  function openQuick() {
    if (!lk) return; quick = true; lk.classList.add('quick');
    $('tf-lock-h').textContent = 'Versión breve, para cuando no se siente bien';
    $('tf-lock-ss').textContent = 'Se los pone, dice la bendición y el Shemá Israel, y luego puede quitárselos. Es una mitzvá completa.';
    $('tf-lock-read').textContent = 'Cerrar';
    lk.hidden = false; document.documentElement.classList.add('tf-locked'); used('quick');
    setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
  }
  if ($('tf-quick')) $('tf-quick').addEventListener('click', openQuick);
  if (lk) {
    $('tf-lock-done').addEventListener('click', function () { var k = iso(new Date()); st.done[k] = t(new Date()); delete st.ptur[k]; save(); used('done'); unlock(); draw(); toast('¡Muy bien! ' + score().today.join(' · ') + ' ✨'); });
    $('tf-lock-read').addEventListener('click', function () { if (quick) { unlock(); return; } unlock(); snoozeUntil = Date.now() + 20 * 60000; var s = $('tefillin'); if (s) s.scrollIntoView({ behavior: 'instant', block: 'start' }); });
    // "לא עכשיו": צריך להחזיק 3 שניות – כדי שזה יהיה החלטה, לא לחיצה בטעות
    var hold = $('tf-lock-later'), ht = null;
    function hStart(e) { e.preventDefault(); hold.classList.add('holding'); ht = setTimeout(function () { snoozeUntil = Date.now() + 30 * 60000; hold.classList.remove('holding'); unlock(); used('snooze'); }, 3000); }
    function hEnd() { clearTimeout(ht); hold.classList.remove('holding'); }
    hold.addEventListener('pointerdown', hStart); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { hold.addEventListener(n, hEnd); });
    hold.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { snoozeUntil = Date.now() + 30 * 60000; unlock(); } });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { draw(); plan(); } });
  setInterval(draw, 60000);

  // ---- נוסח, גודל אות ומסך שלא נכבה (כמו בדף הבוקר) ----
  var paper = $('bk-paper'), nst = { n: 'ash', fs: 1.3 };
  try { var bk = JSON.parse(localStorage.getItem('kodesh-boker') || 'null'); if (bk && bk.n) nst.n = bk.n; if (bk && bk.fs) nst.fs = bk.fs; } catch (e) {}
  var seg = [].slice.call(document.querySelectorAll('[data-set-m]'));
  if (!/^(ash|sf|em)$/.test(st.minhag)) st.minhag = nst.n === 'em' ? 'em' : 'ash';
  function napply() { nst.n = st.minhag === 'ash' ? 'ash' : 'em'; paper.setAttribute('data-nusach', nst.n); paper.setAttribute('data-minhag', st.minhag); paper.style.setProperty('--fs', nst.fs + 'rem'); seg.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-m') === st.minhag ? 'true' : 'false'); }); [].slice.call(document.querySelectorAll('[data-sid]')).forEach(function (a) { a.hidden = a.getAttribute('data-sid') !== nst.n && a.getAttribute('data-sid') !== 'all'; }); }
  function nsave() { try { var bk = JSON.parse(localStorage.getItem('kodesh-boker') || '{}') || {}; bk.n = nst.n; bk.fs = nst.fs; localStorage.setItem('kodesh-boker', JSON.stringify(bk)); } catch (e) {} }
  if (paper) { // בדפי העיר אין את הסדר עצמו
    seg.forEach(function (b) { b.addEventListener('click', function () { st.minhag = b.getAttribute('data-set-m'); napply(); nsave(); save(); used('minhag-' + st.minhag); }); });
    $('bk-plus').addEventListener('click', function () { nst.fs = Math.min(2.4, +(nst.fs + 0.15).toFixed(2)); napply(); nsave(); });
    $('bk-minus').addEventListener('click', function () { nst.fs = Math.max(1, +(nst.fs - 0.15).toFixed(2)); napply(); nsave(); });
    $('bk-dark').addEventListener('click', function () { var on = !paper.classList.contains('dark'); paper.classList.toggle('dark', on); this.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    napply();
  }
  var wakeBtn = $('bk-wake');
  if ('wakeLock' in navigator && wakeBtn) {
    var wl = null, want = false; wakeBtn.hidden = false;
    function wUi() { wakeBtn.setAttribute('aria-pressed', wl ? 'true' : 'false'); wakeBtn.textContent = wl ? '✓ Pantalla encendida' : 'Mantener la pantalla encendida'; }
    function req() { navigator.wakeLock.request('screen').then(function (l) { wl = l; wUi(); l.addEventListener('release', function () { wl = null; wUi(); }); }).catch(function () { wl = null; wUi(); }); }
    wakeBtn.addEventListener('click', function () { want = !want; if (want) req(); else if (wl) wl.release(); });
    document.addEventListener('visibilitychange', function () { if (want && !wl && document.visibilityState === 'visible') req(); });
  }

  function start() { H = window.hebcal; syncSel(); draw(); plan(); drawCheck(); }
  if (H) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
  // לבדיקות ב-node / בדף בדיקה
  window.__tf = { ics: ics, dayKind: function (d) { return dayKind(d); }, st: st, score: score, today: today, draw: draw };
})();
