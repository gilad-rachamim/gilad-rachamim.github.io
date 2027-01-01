// SPDX-License-Identifier: GPL-3.0-or-later
// כניסת שבת וצאת שבת לפי עיר (/kodesh/shabat/ ודף לכל עיר).
// אותו חישוב בדיוק כמו ב"זמנים לבסיס" (assets/zmanim.js), מ-@hebcal/core 6.14.7:
//   הדלקת נרות = שקיעה מישורית בגובה פני הים, פחות X דקות (ירושלים 40, חיפה ובית שמש 30, שאר המקומות 20), מעוגל למטה לדקה.
//   צאת השבת  = השמש 8.5° מתחת לאופק, מעוגל למעלה לדקה.
//   רבנו תם   = 72 דקות שוות אחרי השקיעה המישורית של שבת, מעוגל למעלה לדקה (כמו בלוחות הנפוצים בארץ).
// הקובץ נטען גם ב-node (tools/shabat_pages.js) כדי שהטבלאות שבדף עצמו ייצאו מאותו קוד.
(function (root) {
  'use strict';
  // [כתובת, שם, "ב..." , רוחב, אורך, דקות לפני השקיעה]. הדקות והמיקומים כמו בשאר הכלים באתר (zmanim.js, beit-knesset.js).
  var CITIES = [
    ['yerushalaim', 'Jerusalem', 'in Jerusalem', 31.778, 35.235, 40],
    ['tel-aviv', 'Tel Aviv', 'in Tel Aviv', 32.08, 34.78, 20],
    ['haifa', 'Haifa', 'in Haifa', 32.79, 34.99, 30],
    ['beer-sheva', 'Beer Sheva', 'in Beer Sheva', 31.25, 34.79, 20],
    ['petah-tikva', 'Petah Tikva', 'in Petah Tikva', 32.09, 34.88, 20],
    ['rishon-lezion', 'Rishon LeZion', 'in Rishon LeZion', 31.97, 34.79, 20],
    ['netanya', 'Netanya', 'in Netanya', 32.32, 34.85, 20],
    ['ashdod', 'Ashdod', 'in Ashdod', 31.8, 34.65, 20],
    ['bnei-brak', 'Bnei Brak', 'in Bnei Brak', 32.08, 34.83, 20],
    ['holon', 'Holon', 'in Holon', 32.02, 34.78, 20],
    ['ramat-gan', 'Ramat Gan', 'in Ramat Gan', 32.07, 34.82, 20],
    ['bat-yam', 'Bat Yam', 'in Bat Yam', 32.02, 34.75, 20],
    ['rehovot', 'Rehovot', 'in Rehovot', 31.89, 34.81, 20],
    ['ashkelon', 'Ashkelon', 'in Ashkelon', 31.67, 34.57, 20],
    ['beit-shemesh', 'Beit Shemesh', 'in Beit Shemesh', 31.71, 35.0, 30],
    ['modiin', 'Modi’in', 'in Modi’in', 31.9, 35.0, 20],
    ['herzliya', 'Herzliya', 'in Herzliya', 32.17, 34.84, 20],
    ['kfar-saba', 'Kfar Saba', 'in Kfar Saba', 32.18, 34.91, 20],
    ['raanana', 'Ra’anana', 'in Ra’anana', 32.18, 34.87, 20],
    ['hadera', 'Hadera', 'in Hadera', 32.44, 34.92, 20],
    ['lod', 'Lod', 'in Lod', 31.95, 34.89, 20],
    ['ramla', 'Ramla', 'in Ramla', 31.93, 34.87, 20],
    ['kiryat-gat', 'Kiryat Gat', 'in Kiryat Gat', 31.61, 34.77, 20],
    ['dimona', 'Dimona', 'in Dimona', 31.07, 35.03, 20],
    ['eilat', 'Eilat', 'in Eilat', 29.557, 34.952, 20],
    ['hevron', 'Hebron and Kiryat Arba', 'in Hebron and Kiryat Arba', 31.53, 35.1, 20],
    ['tveria', 'Tiberias', 'in Tiberias', 32.79, 35.53, 20],
    ['tzfat', 'Safed', 'in Safed', 32.965, 35.496, 20],
    ['afula', 'Afula', 'in Afula', 32.61, 35.29, 20],
    ['akko', 'Akko', 'in Akko', 32.93, 35.08, 20],
    ['nahariya', 'Nahariya', 'in Nahariya', 33.01, 35.1, 20],
    ['karmiel', 'Karmiel', 'in Karmiel', 32.92, 35.3, 20],
    ['kiryat-shmona', 'Kiryat Shmona', 'in Kiryat Shmona', 33.2, 35.57, 20]
  ];
  var HOME = '/kodesh/shabat/';

  function core(H) {
    var tf = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
    function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
    function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
    function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
    function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
    function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
    function dm(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
    function he(s) { return H.Locale.gettext(s, 'en'); }
    function chagOn(d) {
      var ev = H.HebrewCalendar.getHolidaysOnDate(new H.HDate(d), true) || [];
      for (var i = 0; i < ev.length; i++) if (ev[i].getFlags() & (H.flags.CHAG | H.flags.CHOL_HAMOED)) return ev[i];
      return null;
    }
    // שבת אחת במקום אחד
    function week(lat, lon, fri, mins) {
      var gl = new H.GeoLocation('', lat, lon, 0, 'Asia/Jerusalem'), sat = add(fri, 1), hd = new H.HDate(sat);
      var w = {
        fri: fri, sat: sat, mins: mins,
        candle: down(new Date(new H.Zmanim(gl, fri, false).sunset().getTime() - mins * 60000)),
        havdala: up(new H.Zmanim(gl, sat, false).tzeit(8.5)),
        rt: up(new Date(new H.Zmanim(gl, sat, false).sunset().getTime() + 72 * 60000)),
        hdate: (function(p){var o={};p.forEach(function(q){o[q.type]=q.value});return o.day+' '+o.month+' '+o.year})(new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'}).formatToParts(sat)), name: '', title: 'Saturday', notes: []
      };
      try {
        var sd = H.getSedra(hd.getFullYear(), true).lookup(hd);
        if (!sd.chag) { w.name = sd.parsha.map(function (x) { return H.Locale.gettext(x, 'en'); }).join('-'); w.title = 'Shabbat Parashat ' + w.name; }
        else {
          var e = chagOn(sat);
          if (e) { w.name = ((e.getFlags() & H.flags.CHOL_HAMOED) ? 'Chol HaMoed ' : '') + H.Locale.gettext(e.basename(), 'en'); w.title = 'Shabbat ' + w.name; }
        }
        var ef = chagOn(fri), es = chagOn(add(sat, 1));
        if (ef && (ef.getFlags() & H.flags.CHAG)) w.notes.push('This Friday is a Jewish holiday (' + he(ef.basename()) + ').');
        if (es && (es.getFlags() & H.flags.CHAG)) w.notes.push('Saturday night after this Shabbat is the eve of a Jewish holiday (' + he(es.basename()) + ').');
      } catch (x) {}
      return w;
    }
    // יום שישי של השבת הקרובה. בשבת עצמה: השבת הזו, ואחרי צאת השבת: השבת הבאה.
    function firstFriday(now, lat, lon) {
      var d = noon(now), fri = d.getDay() === 6 ? add(d, -1) : add(d, (5 - d.getDay() + 7) % 7);
      if (d.getDay() === 6 && now > week(lat, lon, fri, 20).havdala) fri = add(fri, 7);
      return fri;
    }
    function weeks(lat, lon, fri, mins, n) { var a = []; for (var i = 0; i < n; i++) a.push(week(lat, lon, add(fri, 7 * i), mins)); return a; }
    function span(ms) {
      var m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
      function hrs(n) { return n === 1 ? '1 hour' : n === 2 ? '2 hours' : n + ' hours'; }
      if (d >= 2) return d + ' days' + (h % 24 ? ' and ' + (h % 24 === 1 || h % 24 === 2 ? '' : '-') + hrs(h % 24) : '');
      if (d === 1) return 'day' + (h % 24 ? ' and ' + (h % 24 === 1 || h % 24 === 2 ? '' : '-') + hrs(h % 24) : '');
      if (h >= 1) return hrs(h) + (m % 60 ? ' and' + (m % 60) + ' min' : '');
      return m === 1 ? 'one minute' : m + ' min';
    }
    function countText(w, now) {
      if (!now) return '';
      if (now < w.candle) return 'Shabbat begins in ' + span(w.candle - now);
      if (now < w.havdala) return 'Shabbat shalom! Shabbat ends at ' + t(w.havdala);
      return '';
    }
    // ---- HTML (משמש גם את הדף החי וגם את המחולל) ----
    function heroHtml(w, where, now) {
      var c = countText(w, now);
      return '<h2 class="sb-h">' + w.title + '</h2>' +
        '<p class="sb-st">' + where + ' · Shabbat, ' + w.hdate + ' (' + dm(w.sat) + '.' + w.sat.getFullYear() + ')</p>' +
        '<div class="sb-two"><div><strong>Shabbat begins</strong><b>' + t(w.candle) + '</b><span>Candle lighting, Friday ' + dm(w.fri) + '<br>' + w.mins + ' min before sunset</span></div>' +
        '<div><strong>Shabbat ends</strong><b>' + t(w.havdala) + '</b><span>Saturday night, ' + dm(w.sat) + '<br>Nightfall (tzeit hakochavim)</span><span class="sb-rt">Rabbeinu Tam: <bdi>' + t(w.rt) + '</bdi></span></div></div>' +
        (c ? '<p class="sb-count">' + c + '</p>' : '') +
        w.notes.map(function (n) { return '<p class="sb-note">' + n + '</p>'; }).join('');
    }
    function weeksHtml(list) {
      return '<table class="sb-tbl"><thead><tr><th scope="col">Shabbat</th><th scope="col" class="c">Begins</th><th scope="col" class="c">Ends</th><th scope="col" class="c rt"><abbr title="According to Rabbeinu Tam">RT</abbr></th></tr></thead><tbody>' +
        list.map(function (w, i) {
          return '<tr' + (i === 0 ? ' class="now"' : '') + '><th scope="row">' + (w.name || 'Saturday') + '<small>' + w.hdate + ' · ' + dm(w.sat) + '</small></th><td class="t">' + t(w.candle) + '</td><td class="t">' + t(w.havdala) + '</td><td class="t rt">' + t(w.rt) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    function citiesHtml(fri) {
      return '<table class="sb-tbl"><thead><tr><th scope="col">City</th><th scope="col" class="c">Shabbat begins</th><th scope="col" class="c">Shabbat ends</th><th scope="col" class="c rt">Rabbeinu Tam</th></tr></thead><tbody>' +
        CITIES.map(function (c) {
          var w = week(c[3], c[4], fri, c[5]);
          return '<tr><th scope="row"><a href="' + HOME + c[0] + '/">' + c[1] + '</a></th><td class="t">' + t(w.candle) + '</td><td class="t">' + t(w.havdala) + '</td><td class="t rt">' + t(w.rt) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    function shareText(w, where, url) {
      return w.title + ' (' + w.hdate + ')\n' + where + '\n\nShabbat begins (candle lighting): ' + t(w.candle) + '\nShabbat ends: ' + t(w.havdala) + '\nShabbat ends (Rabbeinu Tam): ' + t(w.rt) +
        (w.notes.length ? '\n' + w.notes.join('\n') : '') + '\n\nShabbat times for every city: ' + url;
    }
    return { t: t, dm: dm, add: add, week: week, weeks: weeks, firstFriday: firstFriday, heroHtml: heroHtml, weeksHtml: weeksHtml, citiesHtml: citiesHtml, shareText: shareText, countText: countText };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { CITIES: CITIES, HOME: HOME, core: core }; return; }

  // ---------------- הדף עצמו ----------------
  var $ = function (id) { return document.getElementById(id); };
  var box = $('sb');
  if (!box) return;
  var KEY = 'kodesh-shabat', fixed = box.getAttribute('data-city') || '', C = null, shown = 12, lastText = '', lastSay = '';
  function say() { var l = $('sb-live'); if (l) l.textContent = lastSay; }
  var st = { city: 'yerushalaim', gps: null, candle: 'auto' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  // בדף של עיר: אפשר מיקום מדויק בתוך העיר. הוא נשמר לכל עיר בנפרד (gps:<עיר>), ולא נוגע במיקום של הדף הראשי.
  if (fixed) { st.city = fixed; st.gps = (sv && sv['gps:' + fixed]) || null; }
  function save() { if (fixed) { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; o.candle = st.candle; o['gps:' + fixed] = st.gps; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} return; } try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  // העיר הקרובה למיקום (בדף עיר – העיר של הדף). עד 10 ק״מ ממנה הולכים לפי מנהג ההדלקה שלה (ירושלים 40, חיפה 30).
  function nearCity(lat, lon) {
    if (fixed) return [cityOf(fixed), 0];
    var best = CITIES[0], bd = 1e9;
    CITIES.forEach(function (c) { var r = Math.PI / 180, x = (c[4] - lon) * r * Math.cos((c[3] + lat) / 2 * r), y = (c[3] - lat) * r, d = Math.sqrt(x * x + y * y) * 6371; if (d < bd) { bd = d; best = c; } });
    return [best, bd];
  }
  function used(how) { if (window.toolUsed) window.toolUsed('shabat', { how: how }); }
  function cityOf(slug) { return CITIES.filter(function (c) { return c[0] === slug; })[0] || CITIES[0]; }
  function place() {
    if (st.gps) { var nc = nearCity(st.gps[0], st.gps[1]); return { name: fixed ? 'My location ' + nc[0][2] : 'Based on my location', lat: st.gps[0], lon: st.gps[1], mins: nc[1] <= 10 ? nc[0][5] : 20, url: HOME + (fixed ? fixed + '/' : ''), ref: nc }; }
    var c = cityOf(st.city);
    return { name: c[1], lat: c[3], lon: c[4], mins: c[5], url: HOME + c[0] + '/' };
  }
  var sel = $('sb-place'), cand = $('sb-candle');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + (fixed ? '' : '<option value="gps" hidden>My location</option>');
  sel.value = st.gps && !fixed ? 'gps' : cityOf(st.city)[0];
  cand.value = st.candle || 'auto';
  if (cand.value !== String(st.candle || 'auto')) { st.candle = 'auto'; cand.value = 'auto'; }

  function draw() {
    if (!C) return;
    var p = place(), now = new Date(), mins = st.candle === 'auto' ? p.mins : +st.candle;
    var fri = C.firstFriday(now, p.lat, p.lon), list = C.weeks(p.lat, p.lon, fri, mins, shown), w = list[0];
    $('sb-res').innerHTML = C.heroHtml(w, p.name, now);
    $('sb-weeks').innerHTML = C.weeksHtml(list);
    $('sb-more').hidden = shown >= 60;
    if ($('sb-cities')) { $('sb-cities').innerHTML = C.citiesHtml(fri); var cap = $('sb-cities-h'); if (cap) cap.textContent = 'Shabbat times in every city, ' + w.title.replace(/^שבת /, '') + ' (' + C.dm(w.sat) + ')'; }
    lastText = C.shareText(w, p.name, location.origin + p.url);
    lastSay = p.name + ', ' + w.title + ': Shabbat begins ' + C.t(w.candle) + ', Shabbat ends ' + C.t(w.havdala) + ', Rabbeinu Tam ' + C.t(w.rt);
    $('sb-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(lastText);
    diff(p, w, mins);
  }
  // כמה המיקום המדויק שונה ממרכז העיר הקרובה, בשניות (לפני העיגול לדקה)
  function diff(p, w, mins) {
    var el = $('sb-diff'), back = $('sb-center');
    if (back) back.hidden = !(fixed && st.gps);
    if (!el) return;
    if (!p.ref || p.ref[1] > 25) { el.hidden = true; return; }
    var H = window.hebcal, c = p.ref[0];
    function z(lat, lon, d) { return new H.Zmanim(new H.GeoLocation('', lat, lon, 0, 'Asia/Jerusalem'), d, false); }
    var dSet = Math.round((z(p.lat, p.lon, w.fri).sunset() - z(c[3], c[4], w.fri).sunset()) / 1000);
    var dOut = Math.round((z(p.lat, p.lon, w.sat).tzeit(8.5) - z(c[3], c[4], w.sat).tzeit(8.5)) / 1000);
    var cw = C.week(c[3], c[4], w.fri, mins);
    function sec(n) { if (n === 0) return 'identical to the second'; var a = Math.abs(n), m = Math.floor(a / 60), s = a % 60; return (m ? m + ' min' + (s ? ' and' + s + ' sec' : '') : s + ' seconds') + (n < 0 ? ' earlier' : ' later'); }
    el.innerHTML = 'Compared with central ' + c[1] + ': sunset on Friday where you are is ' + sec(dSet) + ', and the end of Shabbat is ' + sec(dOut) + '. In the city center: candle lighting <bdi>' + C.t(cw.candle) + '</bdi>, Shabbat ends <bdi>' + C.t(cw.havdala) + '</bdi>.' +
      (C.t(cw.candle) !== C.t(w.candle) || C.t(cw.havdala) !== C.t(w.havdala) ? ' <b>Where you are, the time falls on a different minute.</b>' : ' To the minute, the times are the same.') +
      (p.ref[1] > 10 ? ' (you are about ' + Math.round(p.ref[1]) + ' km from ' + c[1] + ', so candle lighting is set to 20 minutes before sunset. You can change this below.)' : '');
    el.hidden = false;
  }
  sel.addEventListener('change', function () {
    if (sel.value === 'gps') return;
    if (fixed) { used('city'); location.href = HOME + sel.value + '/'; return; }
    st.city = sel.value; st.gps = null; if ($('sb-st')) $('sb-st').textContent = ''; save(); draw(); say(); used('city');
  });
  cand.addEventListener('change', function () { st.candle = cand.value; save(); draw(); say(); used('candle'); });
  $('sb-more').addEventListener('click', function () { shown = Math.min(60, shown + 12); draw(); used('more'); });
  var gps = $('sb-gps');
  if (gps) gps.addEventListener('click', function () {
    var s = $('sb-st');
    if (!navigator.geolocation) { s.textContent = 'Your phone is not sharing its location. You can choose a city from the list.'; return; }
    s.textContent = 'Locating…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      st.gps = [+pos.coords.latitude.toFixed(4), +pos.coords.longitude.toFixed(4)];
      save(); if (!fixed) sel.value = 'gps'; s.textContent = 'Found ✓ The times are for where you are'; draw(); say(); used('gps');
    }, function () { s.textContent = 'No location received. Allow location access in your browser, or choose a city from the list.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });
  var back = $('sb-center');
  if (back) back.addEventListener('click', function () { st.gps = null; save(); if ($('sb-st')) $('sb-st').textContent = ''; draw(); say(); used('center'); });
  $('sb-wa').addEventListener('click', function () { used('wa'); });
  $('sb-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(lastText) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = 'Copy'; }, 1800); }).catch(function () {});
    used('copy');
  });
  function start() { C = core(window.hebcal); draw(); setInterval(draw, 60000); }
  if (window.hebcal) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
})(this);
