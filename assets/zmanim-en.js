// SPDX-License-Identifier: GPL-3.0-or-later
/* Zmanim (halachic times) for the USA (/kodesh/zmanim/en/).
   זמני היום לארה"ב. החישוב: hebcal-core, הכל בדפדפן. רשימת הערים: assets/shabbat-en.js (US_CITIES).
   אותו קוד רץ גם ב-node (tools/zmanim_en.js) כדי לכתוב לוח קבוע של ניו יורק בתוך הדף לגוגל. */
(function (root) {
  'use strict';
  // [key, name, short note, rounding]. rounding: 'up' = זמן התחלה (מעגלים קדימה), 'down' = סוף זמן (מעגלים אחורה)
  var ZMANIM = [
    ['alot', 'Alot Hashachar (dawn)', 'sun 16.1° below the horizon', 'up'],
    ['alot72', 'Alot Hashachar, 72 min', '72 minutes before sunrise', 'up'],
    ['misheyakir', 'Misheyakir (earliest tallit and tefillin)', 'sun 11.5° below the horizon', 'up'],
    ['sunrise', 'Sunrise (Netz Hachama)', 'sea-level sunrise', 'up'],
    ['shmaMGA', 'Latest Shema (Magen Avraham)', '3 halachic hours, day from 72 min before sunrise to 72 min after sunset', 'down'],
    ['shmaGRA', 'Latest Shema (Gra)', '3 halachic hours, day from sunrise to sunset', 'down'],
    ['tfilaMGA', 'Latest Shacharit (Magen Avraham)', '4 halachic hours, Magen Avraham day', 'down'],
    ['tfilaGRA', 'Latest Shacharit (Gra)', '4 halachic hours, Gra day', 'down'],
    ['chatzot', 'Chatzot (midday)', 'halfway between sunrise and sunset', 'near'],
    ['minchaG', 'Mincha Gedola (earliest Mincha)', '6½ halachic hours', 'up'],
    ['minchaK', 'Mincha Ketana', '9½ halachic hours', 'up'],
    ['plag', 'Plag Hamincha', '10¾ halachic hours', 'up'],
    ['sunset', 'Sunset (Shkiah)', 'sea-level sunset', 'down'],
    ['tzeit', 'Nightfall (Tzeit Hakochavim)', 'three stars, sun 8.5° below the horizon', 'up'],
    ['rt', 'Rabbeinu Tam', '72 minutes after sunset', 'up'],
    ['chatzotN', 'Chatzot Halaila (midnight)', 'halfway between sunset and sunrise', 'near']
  ];
  // ---- צרפתית (/kodesh/zmanim/fr/), לפי <html lang>; אותם מפתחות ואותו עיגול ----
  var ZMANIM_FR = [
    ['alot', 'Alot Hacha’har (aube)', 'soleil à 16,1° sous l’horizon', 'up'],
    ['alot72', 'Alot Hacha’har, 72 min', '72 minutes avant le lever du soleil', 'up'],
    ['misheyakir', 'Michéyakir (début du talit et des téfilines)', 'soleil à 11,5° sous l’horizon', 'up'],
    ['sunrise', 'Lever du soleil (Nets Ha’hama)', 'lever au niveau de la mer', 'up'],
    ['shmaMGA', 'Fin du Chema (Maguen Avraham)', '3 heures halakhiques, jour de 72 min avant le lever à 72 min après le coucher', 'down'],
    ['shmaGRA', 'Fin du Chema (Gra)', '3 heures halakhiques, jour du lever au coucher', 'down'],
    ['tfilaMGA', 'Fin de Cha’harit (Maguen Avraham)', '4 heures halakhiques, jour du Maguen Avraham', 'down'],
    ['tfilaGRA', 'Fin de Cha’harit (Gra)', '4 heures halakhiques, jour du Gra', 'down'],
    ['chatzot', '‘Hatsot (midi)', 'à mi-chemin entre le lever et le coucher', 'near'],
    ['minchaG', 'Min’ha Guedola (début de Min’ha)', '6½ heures halakhiques', 'up'],
    ['minchaK', 'Min’ha Ketana', '9½ heures halakhiques', 'up'],
    ['plag', 'Plag Hamin’ha', '10¾ heures halakhiques', 'up'],
    ['sunset', 'Coucher du soleil (Chkia)', 'coucher au niveau de la mer', 'down'],
    ['tzeit', 'Tombée de la nuit (Tset Hakokhavim)', 'trois étoiles, soleil à 8,5° sous l’horizon', 'up'],
    ['rt', 'Rabbénou Tam', '72 minutes après le coucher du soleil', 'up'],
    ['chatzotN', '‘Hatsot Halayla (minuit halakhique)', 'à mi-chemin entre le coucher et le lever', 'near']
  ];
  var ZMANIM_ES = [
    ['alot', 'Alot Hashájar (alba)', 'sol 16,1° bajo el horizonte', 'up'],
    ['alot72', 'Alot Hashájar, 72 min', '72 minutos antes de la salida del sol', 'up'],
    ['misheyakir', 'Misheyakir (inicio de talit y tefilín)', 'sol 11,5° bajo el horizonte', 'up'],
    ['sunrise', 'Salida del sol (Netz Hajamá)', 'salida del sol al nivel del mar', 'up'],
    ['shmaMGA', 'Fin del Shemá (Maguén Avraham)', '3 horas halájicas, día desde 72 min antes de la salida hasta 72 min después de la puesta', 'down'],
    ['shmaGRA', 'Fin del Shemá (Gra)', '3 horas halájicas, día desde la salida hasta la puesta del sol', 'down'],
    ['tfilaMGA', 'Fin de Shajarit (Maguén Avraham)', '4 horas halájicas, día según el Maguén Avraham', 'down'],
    ['tfilaGRA', 'Fin de Shajarit (Gra)', '4 horas halájicas, día según el Gra', 'down'],
    ['chatzot', 'Jatzot (mediodía)', 'a mitad de camino entre la salida y la puesta del sol', 'near'],
    ['minchaG', 'Minjá Guedolá (inicio de Minjá)', '6½ horas halájicas', 'up'],
    ['minchaK', 'Minjá Ketaná', '9½ horas halájicas', 'up'],
    ['plag', 'Plag Haminjá', '10¾ horas halájicas', 'up'],
    ['sunset', 'Puesta del sol (Shkiá)', 'puesta del sol al nivel del mar', 'down'],
    ['tzeit', 'Anochecer (Tzet Hakojavim)', 'tres estrellas, sol 8,5° bajo el horizonte', 'up'],
    ['rt', 'Rabenu Tam', '72 minutos después de la puesta del sol', 'up'],
    ['chatzotN', 'Jatzot Halaila (medianoche halájica)', 'a mitad de camino entre la puesta y la salida del sol', 'near']
  ];
  var LANG = (typeof document !== 'undefined' && document.documentElement && (document.documentElement.getAttribute('lang') || '').slice(0, 2)) || 'en';
  var HM_FR = { 'Nisan': 'Nissan', 'Iyyar': 'Iyar', 'Sivan': 'Sivan', 'Tamuz': 'Tamouz', 'Av': 'Av', 'Elul': 'Eloul', 'Tishrei': 'Tichri', 'Cheshvan': '‘Hechvan', 'Kislev': 'Kislev', 'Tevet': 'Tévet', "Sh'vat": 'Chevat', 'Adar': 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II' };
  var HM_ES = { 'Nisan': 'Nisán', 'Iyyar': 'Iyar', 'Sivan': 'Siván', 'Tamuz': 'Tamuz', 'Av': 'Av', 'Elul': 'Elul', 'Tishrei': 'Tishrei', 'Cheshvan': 'Jeshván', 'Kislev': 'Kislev', 'Tevet': 'Tevet', "Sh'vat": 'Shevat', 'Adar': 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II' };

  function core(H, lang) {
    var fr = (lang || LANG) === 'fr', es = (lang || LANG) === 'es';
    function fmt(tz, o) { return new Intl.DateTimeFormat(es ? 'es-419' : fr ? 'fr-FR' : 'en-US', Object.assign({ timeZone: tz }, o)); }
    function rnd(d, how) {
      if (!d || isNaN(d.getTime())) return null;
      var f = how === 'up' ? Math.ceil : how === 'down' ? Math.floor : Math.round;
      return new Date(f(d.getTime() / 60000) * 60000);
    }
    // התאריך המקומי בעיר (שנה/חודש/יום) – כדי שלא יתבלבל אצל מי שהמחשב שלו באזור זמן אחר
    function localDay(tz, d) {
      var a = fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d), o = {};
      a.forEach(function (x) { o[x.type] = x.value; });
      return new Date(+o.year, +o.month - 1, +o.day, 12);
    }
    function day(p, date) {
      var loc = new H.Location(p.lat, p.lon, !!p.il, p.tz, p.name);
      var z = new H.Zmanim(loc, date, false), ss = z.sunset();
      var raw = {
        alot: z.alotHaShachar(), alot72: z.alotHaShachar72(), misheyakir: z.misheyakir(), sunrise: z.sunrise(),
        shmaMGA: z.sofZmanShmaMGA(), shmaGRA: z.sofZmanShma(), tfilaMGA: z.sofZmanTfillaMGA(), tfilaGRA: z.sofZmanTfilla(),
        chatzot: z.chatzot(), minchaG: z.minchaGedola(), minchaK: z.minchaKetana(), plag: z.plagHaMincha(),
        sunset: ss, tzeit: z.tzeit(8.5), rt: new Date(ss.getTime() + 72 * 60000), chatzotN: z.chatzotNight()
      };
      var out = {};
      ZMANIM.forEach(function (r) { out[r[0]] = rnd(raw[r[0]], r[3]); });
      var hd = new H.HDate(date);
      out.hdate = es ? hd.getDate() + ' de ' + (HM_ES[hd.getMonthName()] || hd.getMonthName()) + ' de ' + hd.getFullYear() : fr ? (hd.getDate() === 1 ? '1er' : hd.getDate()) + ' ' + (HM_FR[hd.getMonthName()] || hd.getMonthName()) + ' ' + hd.getFullYear() : hd.render('en');
      return out;
    }
    return { day: day, fmt: fmt, localDay: localDay };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { ZMANIM: ZMANIM, ZMANIM_FR: ZMANIM_FR, ZMANIM_ES: ZMANIM_ES, core: core }; return; }
  var FR = LANG === 'fr', ES = LANG === 'es', HOME_CITY = ES ? 'mexico-city' : FR ? 'paris' : 'new-york', HOME_TZ = ES ? 'America/Mexico_City' : FR ? 'Europe/Paris' : 'America/New_York';
  if (FR) ZMANIM = ZMANIM_FR;
  if (ES) ZMANIM = ZMANIM_ES;
  var S = ES ? {
    mine: 'Mi ubicación', hour: ' hora ', hours: ' horas ', sunrise: 'Salida del sol', shema: 'Fin del Shemá: ', sunset: 'Puesta del sol', night: 'Anochecer: ',
    next: 'Siguiente: ', at: ' – ', inn: ', en ', cap: 'Zmanim para ',
    share: function (n, a, b, c, d) { return 'Zmanim de hoy en ' + n + ': salida del sol ' + a + ', fin del Shemá ' + b + ' / ' + c + ', puesta del sol ' + d + '. Gratis, sin anuncios:'; },
    noGeo: 'Este navegador no puede compartir la ubicación. Elija su ciudad en la lista.', finding: 'Buscando su ubicación…',
    denied: 'No se compartió la ubicación. Elija su ciudad en la lista.', colon: ': ', copied: 'Copiado ✓', failed: 'No se pudo copiar'
  } : FR ? {
    mine: 'Ma position', hour: ' heure ', hours: ' heures ', sunrise: 'Lever du soleil', shema: 'Fin du Chema : ', sunset: 'Coucher du soleil', night: 'Nuit : ',
    next: 'Prochain : ', at: ' à ', inn: ', dans ', cap: 'Zmanim pour ',
    share: function (n, a, b, c, d) { return 'Zmanim du jour à ' + n + ' : lever du soleil ' + a + ', fin du Chema ' + b + ' / ' + c + ', coucher ' + d + '. Gratuit, sans publicité :'; },
    noGeo: 'Ce navigateur ne peut pas partager la position. Choisissez votre ville dans la liste.', finding: 'Recherche de votre position…',
    denied: 'La position n’a pas été partagée. Choisissez votre ville dans la liste.', colon: ' : ', copied: 'Copié ✓', failed: 'Échec de la copie'
  } : {
    mine: 'My location', hour: ' hour ', hours: ' hours ', sunrise: 'Sunrise', shema: 'Latest Shema: ', sunset: 'Sunset', night: 'Nightfall: ',
    next: 'Next: ', at: ' at ', inn: ', in ', cap: 'Zmanim for ',
    share: function (n, a, b, c, d) { return 'Zmanim for ' + n + ' today: sunrise ' + a + ', latest Shema ' + b + ' / ' + c + ', sunset ' + d + '. Free, no ads:'; },
    noGeo: 'This browser cannot share a location. Pick your city from the list.', finding: 'Finding your location…',
    denied: 'Location was not shared. Pick your city from the list.', colon: ': ', copied: 'Copied ✓', failed: 'Copy failed'
  };

  // ---- בדפדפן ----
  var $ = function (id) { return document.getElementById(id); };
  var CITIES = root.US_CITIES;
  if (!$('zm-place') || !root.hebcal || !CITIES) return;
  var C = core(root.hebcal), KEY = ES ? 'zmanim-es' : FR ? 'zmanim-fr' : 'zmanim-en';
  var st = { city: HOME_CITY, gps: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { if (sv.city) st.city = sv.city; if (sv.gps) st.gps = sv.gps; } } catch (e) {}
  var q = (location.search.match(/[?&]city=([a-z-]+)/) || [])[1];
  if (q && CITIES.some(function (c) { return c[0] === q; })) { st.city = q; st.gps = null; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function used(how) { if (root.toolUsed) root.toolUsed(ES ? 'zmanim_es' : FR ? 'zmanim_fr' : 'zmanim_en', { how: how }); }
  function place() {
    if (st.gps) {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_TZ;
      return { name: S.mine, lat: st.gps[0], lon: st.gps[1], tz: tz, slug: '', il: (FR || ES) && tz === 'Asia/Jerusalem' };
    }
    var c = CITIES.filter(function (x) { return x[0] === st.city; })[0] || CITIES[0];
    return { name: c[1] + ', ' + c[2], lat: c[3], lon: c[4], tz: c[5], slug: c[0], il: !!c[7] };
  }
  var sel = $('zm-place'), dt = $('zm-date');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + ', ' + c[2] + '</option>'; }).join('') + '<option value="gps" hidden>' + S.mine + '</option>';
  sel.value = st.gps ? 'gps' : st.city;

  var chosen = null; // null = היום
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function span(ms) {
    var m = Math.round(ms / 60000), h = Math.floor(m / 60), mm = m % 60;
    return (h ? h + (h === 1 ? S.hour : S.hours) : '') + (mm || !h ? mm + ' min' : '');
  }
  var last = null;
  function draw() {
    var p = place(), now = new Date(), today = C.localDay(p.tz, now);
    var d = chosen || today, isToday = iso(d) === iso(today);
    var z = C.day(p, d);
    var T = C.fmt(p.tz, { hour: 'numeric', minute: '2-digit' }), D = C.fmt(p.tz, { weekday: 'short', month: 'short', day: 'numeric' });
    var L = new Intl.DateTimeFormat(ES ? 'es-419' : FR ? 'fr-FR' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    dt.value = iso(d);
    last = { p: p, z: z, d: d, T: T, L: L };
    var next = null;
    if (isToday) ZMANIM.some(function (r) { if (z[r[0]] && z[r[0]] > now && r[0] !== 'alot72') { next = r; return true; } });
    $('zm-hero').innerHTML = '<p class="sh-where">' + p.name + ' · ' + L.format(d) + ' · ' + z.hdate + '</p>' +
      '<div class="sh-two"><div><strong>' + S.sunrise + '</strong><b>' + (z.sunrise ? T.format(z.sunrise) : '—') + '</b><span>' + S.shema + T.format(z.shmaMGA) + ' / ' + T.format(z.shmaGRA) + '</span></div>' +
      '<div><strong>' + S.sunset + '</strong><b>' + (z.sunset ? T.format(z.sunset) : '—') + '</b><span>' + S.night + T.format(z.tzeit) + '</span></div></div>' +
      (next ? '<p class="sh-count">' + S.next + next[1] + S.at + T.format(z[next[0]]) + S.inn + span(z[next[0]] - now) + '</p>' : '');
    $('zm-rows').innerHTML = ZMANIM.map(function (r) {
      var t = z[r[0]], past = isToday && t && t < now;
      return '<tr' + (next && next[0] === r[0] ? ' class="now"' : past ? ' class="zm-past"' : '') + '><th scope="row">' + r[1] + '<span>' + r[2] + '</span></th><td><b>' + (t ? T.format(t) : '—') + '</b></td></tr>';
    }).join('');
    $('zm-cap').textContent = S.cap + p.name + ', ' + L.format(d) + ' (' + p.tz.replace(/_/g, ' ') + ')';
    var wk = [];
    for (var i = 0; i < 7; i++) { var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12); wk.push([dd, C.day(p, dd)]); }
    $('zm-week').innerHTML = wk.map(function (x) {
      var y = x[1];
      return '<tr><th scope="row">' + D.format(x[0]) + '</th><td>' + T.format(y.alot) + '</td><td>' + T.format(y.sunrise) + '</td><td>' + T.format(y.shmaMGA) + '</td><td>' + T.format(y.shmaGRA) + '</td><td>' + T.format(y.chatzot) + '</td><td>' + T.format(y.plag) + '</td><td>' + T.format(y.sunset) + '</td><td>' + T.format(y.tzeit) + '</td></tr>';
    }).join('');
    var sh = document.querySelector('[data-share-tool]');
    if (sh) sh.setAttribute('data-text', S.share(p.name, T.format(z.sunrise), T.format(z.shmaMGA), T.format(z.shmaGRA), T.format(z.sunset)));
    if (p.slug && history.replaceState) history.replaceState(null, '', location.pathname + (p.slug === HOME_CITY ? '' : '?city=' + p.slug));
  }
  sel.addEventListener('change', function () { if (sel.value === 'gps') return; st.city = sel.value; st.gps = null; save(); used('city'); draw(); });
  dt.addEventListener('change', function () { var m = dt.value.match(/^(\d{4})-(\d\d)-(\d\d)$/); if (!m) return; chosen = new Date(+m[1], +m[2] - 1, +m[3], 12); used('date'); draw(); });
  function shift(n) { var b = chosen || C.localDay(place().tz, new Date()); chosen = new Date(b.getFullYear(), b.getMonth(), b.getDate() + n, 12); used('day'); draw(); }
  $('zm-prev').addEventListener('click', function () { shift(-1); });
  $('zm-next').addEventListener('click', function () { shift(1); });
  $('zm-today').addEventListener('click', function () { chosen = null; draw(); });
  var gb = $('zm-gps');
  if (gb) gb.addEventListener('click', function () {
    if (!navigator.geolocation) { $('zm-gps-msg').textContent = S.noGeo; return; }
    $('zm-gps-msg').textContent = S.finding;
    navigator.geolocation.getCurrentPosition(function (pos) {
      st.gps = [+pos.coords.latitude.toFixed(3), +pos.coords.longitude.toFixed(3)]; save(); sel.value = 'gps'; $('zm-gps-msg').textContent = ''; used('gps'); draw();
    }, function () { $('zm-gps-msg').textContent = S.denied; }, { timeout: 15000, maximumAge: 6e5 });
  });
  var cp = $('zm-copy');
  if (cp) cp.addEventListener('click', function () {
    var txt = 'Zmanim – ' + last.p.name + ', ' + last.L.format(last.d) + '\n' + ZMANIM.map(function (r) { return r[1] + S.colon + (last.z[r[0]] ? last.T.format(last.z[r[0]]) : '—'); }).join('\n') + '\n' + location.href;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cp.textContent = S.copied; }, function () { cp.textContent = S.failed; });
    used('copy');
  });
  draw();
  setInterval(function () { if (!chosen) draw(); }, 60000);
})(typeof window !== 'undefined' ? window : this);
