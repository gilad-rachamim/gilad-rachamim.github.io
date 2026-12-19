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
  var CITIES = [['31.778,35.235', 'Jerusalem'], ['32.08,34.78', 'Tel Aviv'], ['32.79,34.99', 'Haifa'], ['31.25,34.79', 'Be’er Sheva'], ['32.09,34.88', 'Petah Tikva'], ['31.97,34.79', 'Rishon LeZion'], ['32.32,34.85', 'Netanya'], ['31.8,34.65', 'Ashdod'], ['31.67,34.57', 'Ashkelon'], ['32.08,34.83', 'Bnei Brak'], ['31.9,35.0', 'Modiin'], ['31.71,35.0', 'Beit Shemesh'], ['31.89,34.81', 'Rehovot'], ['32.17,34.84', 'Herzliya'], ['32.965,35.496', 'Safed'], ['32.79,35.53', 'Tiberias'], ['29.557,34.952', 'Eilat'], ['31.53,35.1', 'Hebron and Kiryat Arba'], ['32.3,35.2', 'Samaria'], ['33.2,35.57', 'Kiryat Shmona'], ['32.6,35.29', 'Afula']];
  var st = { place: '31.778,35.235', name: 'Jerusalem', done: {}, ptur: {}, minhag: '', morningOn: true, morning: '07:30', noonOn: false, noon: '13:00', before: 30, lock: false, checked: '' };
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
  var tf = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function hm(s, d) { var p = String(s || '').split(':'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0] || 0, +p[1] || 0); }
  function left(ms) { var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); m = m % 60; return (h ? h + ' h' + (m ? ' ' : '') : '') + (m || !h ? m + ' min' : ''); }
  function ll() { var a = String(st.place).split(',').map(Number); return (a.length === 2 && !isNaN(a[0]) && !isNaN(a[1])) ? a : [31.778, 35.235]; }
  function zm(d) { var a = ll(); return new H.Zmanim(new H.GeoLocation(st.name || '', a[0], a[1], 0, TZ), noon(d), false); }
  function he(s) { try { return H.Locale.gettext(s, 'he-x-NoNikud'); } catch (e) { return s; } }

  // יום בלי תפילין: שבת ויום טוב. חול המועד – לפי המנהג (בארץ רוב הנוהגים לא מניחים). תשעה באב – רק במנחה.
  function dayKind(d) {
    if (d.getDay() === 6) return { off: true, why: 'Shabbat' };
    try {
      var ev = H.HebrewCalendar.getHolidaysOnDate(new H.HDate(noon(d)), true) || [];
      for (var i = 0; i < ev.length; i++) {
        var f = ev[i].getFlags();
        if (f & H.flags.CHAG) return { off: true, why: ev[i].basename() };
        if (f & H.flags.CHOL_HAMOED) return { off: false, moed: true, why: 'Chol HaMoed ' + ev[i].basename() };
        if (/^Tish'a B'Av/.test(ev[i].getDesc())) return { off: false, av: true, why: 'Tisha B’Av' };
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
  var LEVELS = [[0, 'First step'], [100, 'Growing stronger'], [300, 'Steady'], [700, 'Pillar'], [1500, 'A sign on the hand'], [3000, 'Tefillin hero']];
  function score() {
    var keys = Object.keys(st.done).concat(Object.keys(st.ptur)).sort(), r = { pts: 0, run: 0, back: false, missed: false, today: [] };
    if (!keys.length) return r;
    var p0 = keys[0].split('-'), d = new Date(+p0[0], +p0[1] - 1, +p0[2]), end = iso(new Date()), guard = 0;
    while (guard++ < 4000) {
      var k = iso(d), ev = [];
      if (st.done[k]) {
        r.pts += 10; ev.push('+10');
        if (r.run === 0 && r.missed) { r.back = true; r.pts += 30; ev.push('+30 comeback bonus 💪'); }
        r.run++;
        MILES.forEach(function (m) { if (r.run === m[0]) { var b = m[1] * (r.back ? 2 : 1); r.pts += b; ev.push('+' + b + ' streak bonus ' + m[0] + (r.back ? ' (doubled, after coming back)' : '')); } });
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
    $('tf-pts').textContent = r.pts; $('tf-lvl').textContent = 'Level ' + (i + 1) + ': ' + LEVELS[i][1];
    $('tf-bar').style.width = (nx ? Math.round(100 * (r.pts - LEVELS[i][0]) / (nx[0] - LEVELS[i][0])) : 100) + '%';
    $('tf-next').textContent = nx ? 'Another ' + (nx[0] - r.pts) + ' points to level "' + nx[1] + '"' : 'You reached the highest level. Well done!';
    var c = '', x = today();
    if (!x.done && !x.k.off && !x.ptur && r.missed) c = 'Didn’t manage in the last few days? It happens to everyone. God loves you exactly the same. Come back today – and get a +30 comeback bonus, with all streak bonuses after it doubled 💪';
    else if (r.back && r.run > 0) c = 'You’re back, with a streak of ' + r.run + '. That is real heroism – your bonuses are now doubled.';
    $('tf-cheer').textContent = c;
    var sh = document.querySelector('[data-share-tool="wa"]');
    if (sh) { var s0 = streak(); sh.setAttribute('data-text', s0 > 1 ? 'I’m on a streak of ' + s0 + ' days of tefillin 💪 Let’s be partners and remind each other. A reminder before sunset, free:' : 'Let’s be tefillin partners and remind each other every day. A reminder before sunset for your location, free:'); }
    return r;
  }

  // ---- המקום ----
  var sel = $('tf-city');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps" hidden>My location</option>';
  function syncSel() { sel.value = CITIES.some(function (c) { return c[0] === st.place; }) ? st.place : 'gps'; }
  sel.addEventListener('change', function () {
    var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0];
    if (c) { st.place = c[0]; st.name = c[1]; save(); draw(); plan(); }
  });
  $('tf-gps').addEventListener('click', function () {
    var s = $('tf-gps-msg');
    if (!navigator.geolocation) { s.textContent = 'This browser doesn’t provide location. Choose a city from the list.'; return; }
    s.textContent = 'Looking for your location…';
    navigator.geolocation.getCurrentPosition(function (p) {
      st.place = p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3); st.name = 'My location';
      save(); syncSel(); s.textContent = 'Location is saved on this phone only ✓'; draw(); plan(); used('gps');
    }, function () { s.textContent = 'I didn’t get a location. Allow location for the browser, or choose a city from the list.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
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
      box.classList.add('off'); box.innerHTML = '<b>Today: ' + x.k.why + '</b><span>No tefillin today. Shabbat shalom, chag sameach.</span>';
      btn.hidden = true;
    } else if (x.ptur) {
      box.classList.add('off'); box.innerHTML = '<b>You are exempt today, and that is perfectly fine</b><span>Someone who is exempt is also doing God’s will. Your streak is safe. Tomorrow, with God’s help, we carry on.</span>';
      btn.hidden = false; btn.textContent = 'I put them on anyway ✓'; btn.classList.remove('ghost');
    } else if (x.done) {
      box.classList.add('ok'); box.innerHTML = '<b>✓ You put on tefillin today</b><span>Marked at ' + x.done + '. Yishar koach (well done)!</span>';
      btn.hidden = false; btn.textContent = 'Undo the mark'; btn.classList.add('ghost');
    } else if (now > x.ss) {
      box.classList.add('late'); box.innerHTML = now < x.tz
        ? '<b>Sunset has passed (' + t(x.ss) + ')</b><span>Someone who really didn’t manage may still put them on until nightfall (<bdi>' + t(x.tz) + '</bdi>) – but without a blessing.</span>'
        : '<b>The day is over</b><span>Tomorrow morning we start fresh, without beating yourself up. God loves you.</span>';
      btn.hidden = false; btn.textContent = 'I put them on today ✓'; btn.classList.remove('ghost');
    } else {
      var m = x.ss - now;
      box.classList.add(m < 3600000 ? 'urgent' : 'todo');
      box.innerHTML = '<b>You haven’t put on tefillin yet today</b><span>Time left until sunset: <strong>' + left(m) + '</strong></span>' +
        (x.k.av ? '<span>On Tisha B’Av tefillin are put on at Mincha, not in the morning.</span>' : '') +
        (x.k.moed ? '<span>' + x.k.why + ': in Israel most do not put them on. Each according to his custom.</span>' : '');
      btn.hidden = false; btn.textContent = 'I put on tefillin ✓'; btn.classList.remove('ghost');
    }
    tm.innerHTML = '<span>' + (st.name || 'Place') + '</span><span>Earliest time (misheyakir): <bdi>' + t(x.msh) + '</bdi></span><span>Sunset: <bdi>' + t(x.ss) + '</bdi></span><span>Nightfall: <bdi>' + t(x.tz) + '</bdi></span><span class="tf-alt">Misheyakir according to some contemporary authorities (66 halachic min before sunrise): <bdi>' + t(x.msh2) + '</bdi></span>';
    // שבוע אחרון
    var w = '', d0 = add(new Date(), -6), names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    for (var i = 0; i < 7; i++) {
      var d = add(d0, i), off = dayKind(d).off, ok = st.done[iso(d)], pt = st.ptur[iso(d)], isT = i === 6, tag = off || isT ? 'span' : 'button';
      w += '<' + tag + (tag === 'button' ? ' type="button" data-day="' + iso(d) + '" aria-label="Day ' + names[d.getDay()] + ': ' + (ok ? 'put on' : pt ? 'exempt' : 'not marked') + '. Tap to change"' : '') + ' class="tf-d' + (off ? ' off' : ok ? ' ok' : pt ? ' pt' : isT ? ' now' : ' miss') + '" title="' + iso(d) + '"><i>' + names[d.getDay()] + '</i>' + (off ? '–' : ok ? '✓' : pt ? '🤍' : isT ? '•' : '') + '</' + tag + '>';
    }
    $('tf-week').innerHTML = w;
    drawGame();
    $('tf-ptur').hidden = !!(x.k.off || x.done || x.ptur);
    if ($('tf-quick')) $('tf-quick').hidden = !!(x.k.off || x.done || new Date() > x.tz);
    var s = streak();
    $('tf-streak').textContent = s ? 'Streak: ' + s + (s === 1 ? ' day' : ' days') + ' (Shabbat, holidays and exempt days don’t break the streak)' : 'Every day you mark counts toward your streak. Shabbat, holidays and exempt days don’t break it.';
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
    if (st.done[k]) toast('Yishar koach! ' + score().today.join(' · ') + ' ✨');
  });

  $('tf-ptur').addEventListener('click', function () {
    var k = iso(new Date()); st.ptur[k] = 1; delete st.done[k]; save(); used('ptur'); draw(); unlock();
    toast('Your streak is safe 🤍 Whoever is exempt is exempt, with love. We carry on tomorrow.');
  });
  $('tf-week').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-day]') : null; if (!b) return;
    var k = b.getAttribute('data-day');
    if (st.done[k]) { delete st.done[k]; st.ptur[k] = 1; } else if (st.ptur[k]) { delete st.ptur[k]; } else { st.done[k] = 'marked later'; }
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
    o.textContent = 'Next check (twice every seven years): around ' + (due.getMonth() + 1) + '/' + due.getFullYear() + (due < new Date() ? ' – it’s time ✋' : '');
  }

  // ---- יומן: קובץ ics לחצי שנה, לפי השקיעה במקום שבחרתם ----
  function z2(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function esc(s) { return String(s).replace(/([,;\\])/g, '\\$1'); }
  function ev(uid, start, mins, title, note) {
    return ['BEGIN:VEVENT', 'UID:' + uid + '@hakelim.com', 'DTSTAMP:' + z2(new Date()), 'DTSTART:' + z2(start), 'DTEND:' + z2(new Date(start.getTime() + mins * 60000)),
      'SUMMARY:' + esc(title), 'DESCRIPTION:' + esc(note) + '\\n' + esc('Full order: https://hakelim.com/kodesh/tefillin/'), 'URL:https://hakelim.com/kodesh/tefillin/', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }
  function ics() {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tefillin//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Tefillin reminder'], d = new Date(), n = 0;
    for (var i = 0; i < 183; i++) {
      var day = add(d, i), k = dayKind(day);
      if (k.off) continue;
      var ss = zm(day).sunset(), id = iso(day).replace(/-/g, '');
      if (st.morningOn && !k.av) { var m = hm(st.morning, day); if (m > d) { out.push(ev('tf-m-' + id, m, 10, 'Tefillin 🙏', 'Good morning! Did you put on tefillin? Sunset today at ' + t(ss))); n++; } }
      if (st.noonOn) { var nn = hm(st.noon, day); if (nn > d && nn < ss) { out.push(ev('tf-n-' + id, nn, 10, 'Tefillin – midday reminder', 'If you haven’t put them on yet, you have until ' + t(ss))); n++; } }
      var b = new Date(ss.getTime() - (+st.before || 30) * 60000);
      if (b > d) { out.push(ev('tf-s-' + id, b, 15, 'Tefillin – ' + (+st.before || 30) + ' min to sunset (' + t(ss) + ')', 'Haven’t put them on yet? Now is the time. Sunset at ' + t(ss))); n++; }
    }
    var end = hm('20:00', add(d, 180));
    out.push(ev('tf-renew-' + iso(end), end, 10, 'Renew the tefillin reminder', 'The half year is over. Open the page and tap "Add to my calendar" again.'));
    out.push('END:VCALENDAR');
    return { text: out.join('\r\n'), n: n };
  }
  $('tf-ics').addEventListener('click', function () {
    var r = ics(), blob = new Blob([r.text], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'tefillin-tizkoret.ics'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    $('tf-ics-msg').textContent = 'Created ' + r.n + ' reminders for half a year, based on sunset in ' + (st.name || 'the place you chose') + '. Open the downloaded file and "Add all" to your calendar.';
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
    if (st.morningOn) list.push([hm(st.morning, x.d), 'Good morning! Did you put on tefillin?']);
    if (st.noonOn) list.push([hm(st.noon, x.d), 'Midday reminder: tefillin']);
    list.push([new Date(x.ss.getTime() - (+st.before || 30) * 60000), 'In ' + (+st.before || 30) + ' min: sunset – tefillin']);
    list.forEach(function (it) {
      var ms = it[0] - now; if (ms <= 0 || ms > 86400000) return;
      timers.push(setTimeout(function () { if (!st.done[iso(new Date())] && !st.ptur[iso(new Date())]) { notify(it[1], 'Sunset today at ' + t(x.ss) + '. The full order is on the page.'); lockCheck(); } draw(); }, ms));
    });
  }
  var nb = $('tf-notif');
  if (!('Notification' in window)) { nb.hidden = true; } else {
    function nbUi() { nb.textContent = Notification.permission === 'granted' ? '🔔 Notifications are on ✓' : '🔔 Turn on notifications on this phone'; }
    nbUi();
    nb.addEventListener('click', function () {
      Notification.requestPermission().then(function (p) { nbUi(); plan(); if (p === 'granted') { used('notif'); notify('The tefillin reminder is on ✓', 'When the site is open or installed on your home screen, you will get a notification here.'); } else $('tf-ics-msg').textContent = 'Notifications are blocked in the browser. You can use the calendar – it always works.'; });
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
      $('tf-lock-ss').textContent = 'Sunset today at ' + t(x.ss) + ' · time left: ' + left(x.ss - new Date());
      lk.hidden = false; document.documentElement.classList.add('tf-locked');
      setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
    } else if (!on && !lk.hidden) unlock();
  }
  var quick = false;
  function unlock() { if (!lk) return; lk.hidden = true; document.documentElement.classList.remove('tf-locked'); if (quick) { quick = false; lk.classList.remove('quick'); $('tf-lock-h').textContent = 'You haven’t put on tefillin today'; $('tf-lock-read').textContent = 'Open the full order'; } }
  function openQuick() {
    if (!lk) return; quick = true; lk.classList.add('quick');
    $('tf-lock-h').textContent = 'In short, when you don’t feel well';
    $('tf-lock-ss').textContent = 'Put them on, say the blessing, say Shema Yisrael – and you may take them off. That is a complete mitzvah.';
    $('tf-lock-read').textContent = 'Close';
    lk.hidden = false; document.documentElement.classList.add('tf-locked'); used('quick');
    setTimeout(function () { var b = $('tf-lock-done'); if (b) b.focus(); }, 50);
  }
  if ($('tf-quick')) $('tf-quick').addEventListener('click', openQuick);
  if (lk) {
    $('tf-lock-done').addEventListener('click', function () { var k = iso(new Date()); st.done[k] = t(new Date()); delete st.ptur[k]; save(); used('done'); unlock(); draw(); toast('Yishar koach! ' + score().today.join(' · ') + ' ✨'); });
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
    function wUi() { wakeBtn.setAttribute('aria-pressed', wl ? 'true' : 'false'); wakeBtn.textContent = wl ? '✓ Screen stays on' : 'Keep screen on'; }
    function req() { navigator.wakeLock.request('screen').then(function (l) { wl = l; wUi(); l.addEventListener('release', function () { wl = null; wUi(); }); }).catch(function () { wl = null; wUi(); }); }
    wakeBtn.addEventListener('click', function () { want = !want; if (want) req(); else if (wl) wl.release(); });
    document.addEventListener('visibilitychange', function () { if (want && !wl && document.visibilityState === 'visible') req(); });
  }

  function start() { H = window.hebcal; syncSel(); draw(); plan(); drawCheck(); }
  if (H) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
  // לבדיקות ב-node / בדף בדיקה
  window.__tf = { ics: ics, dayKind: function (d) { return dayKind(d); }, st: st, score: score, today: today, draw: draw };
})();
