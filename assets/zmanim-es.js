// SPDX-License-Identifier: GPL-3.0-or-later
// זמנים לבסיס: זמני היום ושבת לפי GPS או קואורדינטות, מ-@hebcal/core 6.14.7 (jsdelivr), כמו בלוח השבועי.
// המיקום האחרון נשמר בטלפון (localStorage) ולא נשלח לשום מקום.
(function () {
  'use strict';
  // Nombres en español (hebcal no tiene locale es)
  var ES_PAR = {"Bereshit":"Bereshit","Noach":"Noaj","Lech-Lecha":"Lej Lejá","Vayera":"Vayerá","Chayei Sara":"Jayei Sará","Toldot":"Toledot","Vayetzei":"Vayetzé","Vayishlach":"Vayishlaj","Vayeshev":"Vayéshev","Miketz":"Mikétz","Vayigash":"Vayigash","Vayechi":"Vayejí","Shemot":"Shemot","Vaera":"Vaerá","Bo":"Bo","Beshalach":"Beshalaj","Yitro":"Yitró","Mishpatim":"Mishpatim","Terumah":"Terumá","Tetzaveh":"Tetzavé","Ki Tisa":"Ki Tisá","Vayakhel":"Vayakhel","Pekudei":"Pekudei","Vayikra":"Vayikrá","Tzav":"Tzav","Shmini":"Sheminí","Tazria":"Tazría","Metzora":"Metzorá","Achrei Mot":"Ajarei Mot","Kedoshim":"Kedoshim","Emor":"Emor","Behar":"Behar","Bechukotai":"Bejukotai","Bamidbar":"Bamidbar","Nasso":"Nasó","Beha’alotcha":"Behaalotejá","Beha'alotcha":"Behaalotejá","Sh’lach":"Shelaj Lejá","Sh'lach":"Shelaj Lejá","Korach":"Kóraj","Chukat":"Jukat","Balak":"Balak","Pinchas":"Pinjás","Matot":"Matot","Masei":"Masei","Devarim":"Devarim","Vaetchanan":"Vaetjanán","Eikev":"Ékev","Re’eh":"Reé","Re'eh":"Reé","Shoftim":"Shoftim","Ki Teitzei":"Ki Tetzé","Ki Tavo":"Ki Tavó","Nitzavim":"Nitzavim","Vayeilech":"Vayélej","Ha'azinu":"Haazinu","Ha’azinu":"Haazinu","Pesach":"Pésaj","Sukkot":"Sucot","Shavuot":"Shavuot","Rosh Hashana":"Rosh Hashaná","Yom Kippur":"Yom Kipur","Shmini Atzeret":"Sheminí Atzéret","Simchat Torah":"Simjat Torá"};
  var ES_MON = {"Tishri":"Tishrei","Heshvan":"Jeshván","Kislev":"Kislev","Tevet":"Tevet","Shevat":"Shevat","Adar":"Adar","Adar I":"Adar I","Adar II":"Adar II","Nisan":"Nisán","Iyar":"Iyar","Sivan":"Siván","Tamuz":"Tamuz","Av":"Av","Elul":"Elul"};
  function esName(H, s) { var e = H.Locale.gettext(s, 'en'); return ES_PAR[e] || e; }
  function esDate(d) { var o = {}; new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d).forEach(function (q) { o[q.type] = q.value; }); return o.day + ' ' + (ES_MON[o.month] || o.month) + ' ' + o.year; }
  var $ = function (id) { return document.getElementById(id); };
  var form = $('zm-form'), res = $('zm-res');
  if (!form) return;
  var H = window.hebcal, KEY = 'kodesh-zmanim';
  // הערים: אותה רשימה כמו בדפי השבת (assets/kodesh-shabat.js), ועוד אזורים לחיילים בשטח.
  var CITIES = [['31.778,35.235', 'Jerusalén', 40, 'yerushalaim'], ['32.08,34.78', 'Tel Aviv', 20, 'tel-aviv'], ['32.79,34.99', 'Haifa', 30, 'haifa'], ['31.25,34.79', 'Beer Sheva', 20, 'beer-sheva'], ['32.09,34.88', 'Petah Tikva', 20, 'petah-tikva'], ['31.97,34.79', 'Rishon LeZion', 20, 'rishon-lezion'], ['32.32,34.85', 'Netanya', 20, 'netanya'], ['31.8,34.65', 'Ashdod', 20, 'ashdod'], ['32.08,34.83', 'Bnei Brak', 20, 'bnei-brak'], ['32.02,34.78', 'Holon', 20, 'holon'], ['32.07,34.82', 'Ramat Gan', 20, 'ramat-gan'], ['32.02,34.75', 'Bat Yam', 20, 'bat-yam'], ['31.89,34.81', 'Rehovot', 20, 'rehovot'], ['31.67,34.57', 'Ashkelon', 20, 'ashkelon'], ['31.71,35', 'Beit Shemesh', 30, 'beit-shemesh'], ['31.9,35', 'Modiín', 20, 'modiin'], ['32.17,34.84', 'Herzliya', 20, 'herzliya'], ['32.18,34.91', 'Kfar Saba', 20, 'kfar-saba'], ['32.18,34.87', 'Raanana', 20, 'raanana'], ['32.44,34.92', 'Hadera', 20, 'hadera'], ['31.95,34.89', 'Lod', 20, 'lod'], ['31.93,34.87', 'Ramla', 20, 'ramla'], ['31.61,34.77', 'Kiryat Gat', 20, 'kiryat-gat'], ['31.07,35.03', 'Dimona', 20, 'dimona'], ['29.557,34.952', 'Eilat', 20, 'eilat'], ['31.53,35.1', 'Hebrón y Kiryat Arba', 20, 'hevron'], ['32.79,35.53', 'Tiberíades', 20, 'tveria'], ['32.965,35.496', 'Safed', 20, 'tzfat'], ['32.61,35.29', 'Afula', 20, 'afula'], ['32.93,35.08', 'Acre', 20, 'akko'], ['33.01,35.1', 'Nahariya', 20, 'nahariya'], ['32.92,35.3', 'Karmiel', 20, 'karmiel'], ['33.2,35.57', 'Kiryat Shmona', 20, 'kiryat-shmona'], ['31.35,34.3', 'Zona fronteriza de Gaza', 20], ['32.3,35.2', 'Samaria', 20], ['31.0,34.8', 'Néguev (Tzeelim)', 20], ['32.9,35.75', 'Altos del Golán', 20]], NCITY = 33;
  // בדף של עיר (/kodesh/zmanim/<עיר>/) הטופס מסומן data-city, והעיר קבועה. מעבר לעיר אחרת = מעבר לדף שלה.
  var FIXED = form.getAttribute('data-city') || '', PAGES = '/kodesh/zmanim/';
  var ZM = [
    ['Alba (alot hashájar)', function (z) { return z.alotHaShachar(); }],
    ['Hora de tzitzit y tefilín (misheyakir)', function (z) { return z.misheyakir(); }],
    ['Salida del sol (netz)', function (z) { return z.sunrise(); }, 1],
    ['Fin del horario del Shemá', function (z) { return z.sofZmanShma(); }, 0, function (z) { return z.sofZmanShmaMGA(); }],
    ['Fin del horario de la tefilá', function (z) { return z.sofZmanTfilla(); }, 0, function (z) { return z.sofZmanTfillaMGA(); }],
    ['Mediodía (jatzot)', function (z) { return z.chatzot(); }],
    ['Minjá guedolá', function (z) { return z.minchaGedola(); }],
    ['Minjá ketaná', function (z) { return z.minchaKetana(); }],
    ['Plag haminjá', function (z) { return z.plagHaMincha(); }],
    ['Puesta del sol', function (z) { return z.sunset(); }, 1],
    ['Salida de las estrellas', function (z) { return z.tzeit(8.5); }],
    ['Salida de las estrellas según Rabenu Tam (72 minutos)', function (z) { return new Date(z.sunset().getTime() + 72 * 60000); }]
  ];
  var st = { place: CITIES[0][0], name: 'Jerusalén', candle: 'auto', elev: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  if (FIXED) { var fc = CITIES.filter(function (c) { return c[3] === FIXED; })[0]; if (fc) { st.place = fc[0]; st.name = fc[1]; } }
  function save() {
    try {
      var o = st;
      if (FIXED) { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; o.candle = st.candle; o.elev = st.elev; }  // בדף עיר לא דורסים את המקום השמור של הדף הראשי
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }

  var sel = $('zm-place');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="manual">Coordenadas (base sin nombre)</option>' + '<option value="gps" hidden>Mi ubicación</option>';
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  $('zm-date').value = iso(new Date());
  $('zm-candle').value = st.candle || 'auto';
  $('zm-elev').value = st.elev || '';
  $('zm-elev').addEventListener('input', function () { var v = this.value.trim(); st.elev = /^-?\d{1,4}$/.test(v) ? v : ''; save(); draw(); });
  function syncSel() {
    var city = CITIES.some(function (c) { return c[0] === st.place; });
    sel.value = city ? st.place : (st.name === 'Mi ubicación' ? 'gps' : 'manual');
    $('zm-coords-row').hidden = sel.value !== 'manual';
    if (!city) $('zm-coords').value = st.place;
    if (sel.value === 'gps') $('zm-st').textContent = 'Ubicación guardada: ' + st.place;
  }
  syncSel();

  sel.addEventListener('change', function () {
    var to = CITIES.filter(function (c) { return c[0] === sel.value; })[0];
    if (FIXED && to && to[3] && to[3] !== FIXED) { location.href = PAGES + to[3] + '/es/'; return; }
    if (sel.value === 'manual') { $('zm-coords-row').hidden = false; st.name = 'Coordenadas'; if ($('zm-coords').value) st.place = $('zm-coords').value; }
    else { $('zm-coords-row').hidden = true; st.place = sel.value; st.name = sel.options[sel.selectedIndex].text; }
    save(); draw();
  });
  $('zm-coords').addEventListener('input', function () { var v = this.value.replace(/\s/g, ''); if (/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(v)) { st.place = v; st.name = 'Coordenadas'; save(); draw(); } });
  $('zm-date').addEventListener('change', draw);
  $('zm-candle').addEventListener('change', function () { st.candle = this.value; save(); draw(); });
  $('zm-gps').addEventListener('click', function () {
    var s = $('zm-st');
    if (!navigator.geolocation) { s.textContent = 'El celular no proporciona su ubicación. Puede elegir un lugar o escribir las coordenadas.'; return; }
    s.textContent = 'Localizando…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(4) + ',' + p.coords.longitude.toFixed(4); st.name = 'Mi ubicación';
      if (p.coords.altitude != null && !isNaN(p.coords.altitude)) { st.elev = String(Math.round(p.coords.altitude)); $('zm-elev').value = st.elev; }
      save(); syncSel(); s.textContent = 'Ubicación encontrada ✓ ' + st.place; draw();
      if (window.toolUsed) window.toolUsed('zmanim', { how: 'gps' });
    }, function () { s.textContent = 'No se recibió la ubicación. Permita la localización en el navegador o elija un lugar de la lista.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });

  var tf = new Intl.DateTimeFormat('es-419', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
  function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var tfs = new Intl.DateTimeFormat('es-419', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
  function ts(d) { return d && !isNaN(d) ? tfs.format(d) : '—'; }
  function km(a, b) { var r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.sqrt(x * x + y * y) * 6371; }
  function secs(n) { var a = Math.abs(n), m = Math.floor(a / 60), s = a % 60; return (m ? m + ' min' + (s ? ' y ' : '') : '') + (s || !m ? s + ' segundos' : ''); }
  var DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'];
  var lastText = '';

  // השקיעה בדיוק של שניות, וההבדל מהמקום הקרוב ברשימה: כל מקום מקבל זמן משלו.
  // העיר הקרובה (בדף עיר – העיר של הדף): [עיר, ק״מ]
  function nearest(ll) {
    var list = CITIES.slice(0, NCITY).filter(function (c) { return !FIXED || c[3] === FIXED; });
    return list.map(function (c) { return [c, km(ll, c[0].split(',').map(Number))]; }).sort(function (a, b) { return a[1] - b[1]; })[0];
  }
  function exact(gl, d, ll, city) {
    var ss = new H.Zmanim(gl, d, false).sunset(), out = '<div class="zm-ex"><p><b>Puesta del sol exacta: <bdi>' + ts(ss) + '</bdi></b> (al nivel del mar)</p>';
    var el = parseInt(st.elev, 10);
    if (!isNaN(el) && el > 0) {
      var ge = new H.GeoLocation('', ll[0], ll[1], el, 'Asia/Jerusalem'), ze = new H.Zmanim(ge, d, true);
      out += '<p>Para una altitud de ' + el + ' m: salida del sol <bdi>' + ts(ze.sunrise()) + '</bdi>, puesta del sol <bdi>' + ts(ze.sunset()) + '</bdi>. En altura, la puesta del sol se ve ' + secs(Math.round((ze.sunset() - ss) / 1000)) + ' después de la observada al nivel del mar.</p>';
    }
    if (city) out += '<p>Se trata del centro de la ciudad: ' + city[1] + '. De un barrio a otro de la misma ciudad, la puesta del sol puede variar unas decenas de segundos, y en altura, algunos minutos. Para la hora del lugar exacto: «Mi ubicación actual».</p>';
    else {
      var n0 = nearest(ll), near = [n0[0], n0[0][0].split(',').map(Number), n0[1]];
      var sc = new H.Zmanim(new H.GeoLocation('', near[1][0], near[1][1], 0, 'Asia/Jerusalem'), d, false).sunset(), df = Math.round((ss - sc) / 1000);
      out += '<p>Centro de la ciudad: ' + near[0][1] + ' (a unos ' + Math.max(1, Math.round(near[2])) + ' km de aquí): puesta del sol <bdi>' + ts(sc) + '</bdi>. ' + (df === 0 ? 'En el mismo segundo.' : 'Donde usted está, el sol se pone ' + secs(df) + ' ' + (df < 0 ? 'antes' : 'después') + '.') + '</p>';
    }
    return out + '</div>';
  }

  function draw() {
    if (!H) return;
    var ll = String(st.place).split(',').map(Number);
    if (ll.length !== 2 || isNaN(ll[0]) || isNaN(ll[1])) ll = [31.778, 35.235];
    var gl = new H.GeoLocation(st.name || '', ll[0], ll[1], 0, 'Asia/Jerusalem');
    var d = parse($('zm-date').value || iso(new Date()));
    var z = new H.Zmanim(gl, d, false);
    var city = CITIES.filter(function (c) { return c[0] === st.place; })[0];
    var nc = city ? [city, 0] : nearest(ll);  // במיקום מהטלפון: עד 10 ק״מ מעיר הולכים לפי מנהג ההדלקה שלה (ירושלים 40)
    var mins = st.candle === 'auto' ? (nc[1] <= 10 ? nc[0][2] : 20) : +st.candle;
    // השבת הקרובה (אם היום שבת – השבת הזו)
    var fri = add(d, (5 - d.getDay() + 7) % 7); if (d.getDay() === 6) fri = add(d, -1);
    var sat = add(fri, 1);
    var candle = down(new Date(new H.Zmanim(gl, fri, false).sunset().getTime() - mins * 60000));
    var havdala = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
    var parsha = '';
    try { var sd = H.getSedra(new H.HDate(sat).getFullYear(), true).lookup(new H.HDate(sat)); parsha = sd.chag ? '' : 'Parashá ' + sd.parsha.map(function (p) { return esName(H, p); }).join('-'); } catch (e) {}
    var hd = esDate(d);
    var where = city ? city[1] : (st.name === 'Mi ubicación' ? 'Según mi ubicación' : 'Según las coordenadas') + ' (' + ll[0].toFixed(3) + ', ' + ll[1].toFixed(3) + ')';
    var rows = ZM.map(function (x) {
      var main = t(x[1](z)), alt = x[3] ? ' <small>Maguén Avraham: ' + t(x[3](z)) + '</small>' : '';
      return '<tr' + (x[2] ? ' class="hl"' : '') + '><td>' + x[0] + alt + '</td><td class="t">' + main + '</td></tr>';
    }).join('');
    res.innerHTML = '<h2>' + DAYS[d.getDay()] + ', ' + hd + '</h2><p class="zm-st">' + where + '</p>' +
      '<table class="zm-tbl">' + rows + '</table>' + exact(gl, d, ll, city) +
      '<h2 style="margin-top:1.2rem">Shabat' + (parsha ? ' ' + parsha : '') + '</h2>' +
      '<div class="zm-shab"><div><b>' + t(candle) + '</b><span>Encendido de velas, viernes<br>(' + mins + ' min antes de la puesta del sol)</span></div><div><b>' + t(havdala) + '</b><span>Salida de Shabat</span></div></div>';
    lastText = 'Zmanim del día – ' + DAYS[d.getDay()] + ', ' + hd + '\n' + where + '\n\n' +
      ZM.map(function (x) { return x[0] + ': ' + t(x[1](z)); }).join('\n') +
      '\n\nShabat' + (parsha ? ' ' + parsha : '') + ':\nEncendido de velas: ' + t(candle) + '\nSalida de Shabat: ' + t(havdala) +
      '\n\nDesde las herramientas de kódesh: ' + location.origin + '/kodesh/zmanim/es/';
    $('zm-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(lastText);
  }
  $('zm-wa').addEventListener('click', function () { if (window.toolUsed) window.toolUsed('zmanim', { how: 'wa' }); });
  $('zm-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(lastText) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800); }).catch(function () {});
    if (window.toolUsed) window.toolUsed('zmanim', { how: 'copy' });
  });
  function sunTable() {  // טבלת 30 ימי השקיעה בדף עיר: מתחילה תמיד מהיום, כדי שלא תתיישן
    var tb = document.querySelector('[aria-labelledby="zm-sun-h"] table');
    var c = CITIES.filter(function (x) { return x[3] === FIXED; })[0];
    if (!tb || !c) return;
    var ll = c[0].split(',').map(Number), gl = new H.GeoLocation('', ll[0], ll[1], 0, 'Asia/Jerusalem');
    var days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'], d0 = parse(iso(new Date())), rows = [tb.rows[0].outerHTML];
    for (var i = 0; i < 30; i++) {
      var d = add(d0, i), z = new H.Zmanim(gl, d, false);
      rows.push('<tr><td>' + days[d.getDay()] + ', ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '</td><td class="t">' + t(z.sunset()) + '</td><td class="t">' + t(z.tzeit(8.5)) + '</td></tr>');
    }
    tb.innerHTML = rows.join('');
  }
  function start() { H = window.hebcal; draw(); sunTable(); }
  if (H) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
})();
