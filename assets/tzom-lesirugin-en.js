// טיימר צום לסירוגין (/kelim/briut/tzom-lesirugin/). הכול נשמר במכשיר בלבד; שום ערך של המשתמש לא נשלח למדידה.
(function () {
  'use strict';
  var KEY = 'hk-tzom', H = 3600000, DAY = 86400000, MAX_H = 24;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('tz-app');
  if (!app) return;

  var blank = function () {
    return { v: 1, gate: false, hours: 16, start: null, target: 16, history: [], water: {}, weights: [], rest: {}, shabbat: false };
  };
  var st = blank(), canSave = true, announced = false;

  function num(x) { return typeof x === 'number' && isFinite(x); }
  // ניקוי נתונים שנקראו מהאחסון או מקובץ גיבוי – רק צורה מוכרת נכנסת
  function clean(d) {
    var o = blank();
    if (!d || typeof d !== 'object') return o;
    o.gate = d.gate === true;
    if (num(d.hours) && d.hours >= 1 && d.hours <= MAX_H) o.hours = d.hours;
    if (num(d.start) && d.start > 0 && d.start <= Date.now() + 60000) o.start = d.start;
    if (num(d.target) && d.target >= 1 && d.target <= MAX_H) o.target = d.target;
    o.shabbat = d.shabbat === true;
    if (Array.isArray(d.history)) {
      o.history = d.history.filter(function (r) {
        return r && num(r.s) && num(r.e) && r.e > r.s && num(r.t) && /^(done|partial|unwell)$/.test(r.st);
      }).map(function (r) { return { s: r.s, e: r.e, t: r.t, st: r.st }; }).slice(-1000);
    }
    if (Array.isArray(d.weights)) {
      o.weights = d.weights.filter(function (w) {
        return w && /^\d{4}-\d\d-\d\d$/.test(w.d) && num(w.kg) && w.kg >= 30 && w.kg <= 300;
      }).map(function (w) { return { d: w.d, kg: w.kg }; }).slice(-1000);
    }
    ['water', 'rest'].forEach(function (k) {
      if (d[k] && typeof d[k] === 'object') Object.keys(d[k]).forEach(function (day) {
        if (/^\d{4}-\d\d-\d\d$/.test(day) && num(d[k][day])) o[k][day] = d[k][day];
      });
    });
    return o;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) st = clean(JSON.parse(raw)); } catch (e) { canSave = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; }
    catch (e) { canSave = false; say('The browser won\'t allow saving (possibly private mode). The data will be deleted when you close it.'); }
  }
  function used(how) { try { if (window.toolUsed) window.toolUsed('tzom_lesirugin', { how: how }); } catch (e) {} }
  function say(t) { $('tz-msg').textContent = t; }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function when(ms) {
    return new Date(ms).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'numeric' }) + ' ' + hm(ms);
  }
  function dur(ms, sec) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h + ':' + pad(m) + (sec ? ':' + pad(s % 60) : '');
  }
  function planName(h) { return (h === Math.round(h) ? h + ':' + (24 - h) : h + ' fasting hours'); }
  function noonAfter(ms, days) { var d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); }

  /* ---------- תעניות ציבור לפי הלוח העברי של הדפדפן ---------- */
  var hebFmt = null;
  try { hebFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) {}
  function heb(ms) {
    var o = {};
    hebFmt.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { d: parseInt(o.day, 10), m: o.month };
  }
  function fastName(ms) {
    if (!hebFmt) return '';
    var h = heb(ms), w = new Date(ms).getDay(), d = h.d, m = h.m;
    if (m === 'Tishri' && d === 10) return 'Yom Kippur';
    if (m === 'Tevet' && d === 10) return 'Fast of the Tenth of Tevet';
    if (w !== 6) {
      if (m === 'Tishri' && d === 3) return 'Fast of Gedaliah';
      if (m === 'Tamuz' && d === 17) return 'Fast of the Seventeenth of Tammuz';
      if (m === 'Av' && d === 9) return 'Tisha B\'Av';
      if ((m === 'Adar' || m === 'Adar II') && d === 13) return 'Fast of Esther';
    }
    if (w === 0) {
      if (m === 'Tishri' && d === 4) return 'Fast of Gedaliah (postponed)';
      if (m === 'Tamuz' && d === 18) return 'Fast of the Seventeenth of Tammuz (postponed)';
      if (m === 'Av' && d === 10) return 'Tisha B\'Av (postponed)';
    }
    if (w === 4 && (m === 'Adar' || m === 'Adar II') && d === 11) return 'Fast of Esther (observed early)';
    return '';
  }

  /* ---------- רצף סלחני ---------- */
  function streak() {
    var done = {}, rest = {};
    st.history.forEach(function (r) {
      if (r.st === 'done') done[key(r.e)] = 1;
      if (r.st === 'unwell') rest[key(r.e)] = 1;
    });
    var n = 0, miss = 0, now = Date.now();
    for (var i = 0; i < 730; i++) {
      var t = noonAfter(now, -i), k = key(t);
      if (done[k]) { n++; miss = 0; continue; }
      if (i === 0 || rest[k] || st.rest[k] || (st.shabbat && (new Date(t).getDay() === 6 || fastName(t)))) continue;
      if (++miss > 1) break;
    }
    return n;
  }

  /* ---------- תצוגה ---------- */
  function isDemo() { return !st.gate && !st.history.length && !st.start; }

  function paintClock() {
    var now = Date.now(), elapsed = 0, target = st.hours, label, sub, extra = '';
    if (st.start) {
      elapsed = now - st.start; target = st.target;
      var end = st.start + target * H;
      if (elapsed >= target * H) {
        label = 'You reached your goal';
        sub = 'You\'re ' + dur(elapsed - target * H) + ' past your goal. You can eat and end the fast.';
        if (!announced) { announced = true; say('You\'ve reached your fasting goal.'); }
      } else {
        label = 'Fasting now';
        sub = 'Time left: ' + dur(end - now) + '. The eating window opens at ' + when(end) + '.';
      }
      if (elapsed >= MAX_H * H) extra = 'More than 24 hours have passed. End the fast and eat. If you simply forgot the timer, correct the end time below.';
    } else if (isDemo()) {
      elapsed = 11.5 * H; target = 16;
      label = 'Example: a 16:8 fast halfway through';
      sub = 'Last meal at 20:00, it\'s now 07:30, and the eating window opens at 12:00. This is a demo only.';
    } else {
      label = 'In eating window';
      var last = st.history[st.history.length - 1];
      sub = last ? 'Time since your last fast ended: ' + dur(now - last.e) + ' hours.' : 'Tap "I started fasting" after your last meal.';
    }
    var pct = Math.min(100, elapsed / (target * H) * 100);
    $('tz-label').textContent = label;
    $('tz-time').textContent = dur(elapsed, !!st.start || isDemo());
    $('tz-of').textContent = 'Out of ' + target + ' hours';
    $('tz-sub').textContent = sub;
    $('tz-over').textContent = extra;
    $('tz-over').hidden = !extra;
    $('tz-fill').style.width = pct + '%';
    $('tz-bar').setAttribute('aria-valuenow', Math.round(pct));
  }

  function paintToday() {
    var now = Date.now(), t = fastName(now), note = '';
    if (t) note = 'Today is ' + t + '. Don\'t add intermittent fasting on top of it, and today won\'t break your streak in Shabbat and fast days mode.';
    else if (fastName(noonAfter(now, 1))) note = 'Tomorrow is ' + fastName(noonAfter(now, 1)) + '. It\'s best not to start a long fast today before it.';
    else if (st.shabbat && (new Date(now).getDay() === 5 || new Date(now).getDay() === 6))
      note = 'Shabbat mode: Shabbat meals come before the timer. You can enter the times after Shabbat ends, and Shabbat doesn\'t break your streak.';
    var next = '';
    for (var i = 1; i < 200 && hebFmt; i++) {
      var d = noonAfter(now, i), n = fastName(d);
      if (n) { next = 'Next fast day on the calendar: ' + n + ', ' + new Date(d).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'; break; }
    }
    $('tz-heb').textContent = (note ? note + ' ' : '') + next;
  }

  function paintHistory() {
    var demo = isDemo(), list = $('tz-hist');
    list.textContent = '';
    var rows = st.history.slice(-14).reverse();
    if (demo) {
      var base = new Date(); base.setHours(12, 0, 0, 0);
      rows = [1, 2, 3].map(function (i) {
        var e = base.getTime() - i * DAY, h = i === 2 ? 14.5 : 16;
        return { s: e - h * H, e: e, t: 16, st: i === 2 ? 'partial' : 'done', demo: true };
      });
    }
    rows.forEach(function (r) {
      var li = el('li');
      var mark = r.st === 'done' ? '✅ Completed' : r.st === 'unwell' ? '🩺 Stopped – I didn\'t feel well' : '◐ Partial';
      li.appendChild(el('span', (r.demo ? 'Example · ' : '') + when(r.s) + ' to ' + hm(r.e) + ' · ' + dur(r.e - r.s) + ' of ' + r.t + ' · ' + mark));
      if (!r.demo) {
        var b = el('button', '✕', 'tz-del');
        b.type = 'button';
        b.setAttribute('aria-label', 'Delete the fast from ' + when(r.s));
        b.addEventListener('click', function () {
          if (!window.confirm('Delete this entry?')) return;
          st.history.splice(st.history.indexOf(r), 1); save(); paint();
        });
        li.appendChild(b);
      }
      list.appendChild(li);
    });
    if (!rows.length) list.appendChild(el('li', 'No saved fasts yet.'));
    var done = st.history.filter(function (r) { return r.st === 'done'; }).length;
    $('tz-stats').textContent = demo ? 'Example: a 2-day streak. Your history will appear here.'
      : 'Streak: ' + streak() + ' days · Completed fasts: ' + done + ' of ' + st.history.length;
  }

  function paintWeights() {
    var list = $('tz-wlist');
    list.textContent = '';
    st.weights.slice(-10).reverse().forEach(function (w) {
      var li = el('li');
      li.appendChild(el('span', w.d.split('-').reverse().join('.') + ' · ' + w.kg + ' kg'));
      var b = el('button', '✕', 'tz-del');
      b.type = 'button';
      b.setAttribute('aria-label', 'Delete the weigh-in from ' + w.d);
      b.addEventListener('click', function () { st.weights.splice(st.weights.indexOf(w), 1); save(); paintWeights(); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function paint() {
    var fixed = [12, 14, 16, 18].indexOf(st.hours) >= 0;
    Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
      r.checked = r.value === (fixed ? String(st.hours) : 'custom');
    });
    $('tz-custom-wrap').hidden = fixed && !$('tz-plan-custom').checked;
    if (!fixed) $('tz-custom').value = st.hours;
    $('tz-gate').hidden = st.gate;
    $('tz-start').hidden = !st.gate || !!st.start;
    $('tz-end').hidden = !st.start;
    $('tz-unwell').hidden = !st.start;
    $('tz-cancel').hidden = !st.start;
    $('tz-when-wrap').hidden = !st.gate;
    $('tz-when-label').textContent = st.start ? 'End time, if not now' : 'Start time, if not now';
    $('tz-rest').hidden = !st.gate;
    $('tz-rest').textContent = st.rest[key(Date.now())] ? 'Cancel today\'s day off' : 'Day off / I\'m sick today';
    $('tz-shabbat').checked = st.shabbat;
    $('tz-water').textContent = (st.water[key(Date.now())] || 0) + ' cups today';
    paintClock(); paintToday(); paintHistory(); paintWeights(); paintEvent();
  }

  /* ---------- שער בטיחות ---------- */
  var risks = app.querySelectorAll('input[name="tz-risk"]');
  function gateState() {
    var any = Array.prototype.some.call(risks, function (c) { return c.checked; });
    $('tz-stop').hidden = !any;
    $('tz-pass').disabled = any || !$('tz-none').checked;
  }
  Array.prototype.forEach.call(risks, function (c) { c.addEventListener('change', gateState); });
  $('tz-none').addEventListener('change', gateState);
  $('tz-pass').addEventListener('click', function () {
    if ($('tz-pass').disabled) return;
    st.gate = true; save(); paint(); used('gate');
    say('Thank you. You can now start a fast.');
    $('tz-start').focus();
  });

  /* ---------- תוכנית, התחלה וסיום ---------- */
  function setHours(h) {
    if (!(h >= 1 && h <= MAX_H)) { say('You can choose between 1 and 24 hours.'); return; }
    st.hours = h;
    if (st.start) st.target = h;
    announced = false; save(); paint();
  }
  Array.prototype.forEach.call(app.querySelectorAll('input[name="tz-plan"]'), function (r) {
    r.addEventListener('change', function () {
      if (r.value === 'custom') { $('tz-custom-wrap').hidden = false; $('tz-custom').focus(); return; }
      setHours(Number(r.value)); $('tz-custom-wrap').hidden = true;
    });
  });
  $('tz-custom').addEventListener('change', function () {
    var h = Math.round(Number(this.value) * 2) / 2;
    if (h > MAX_H) { h = MAX_H; this.value = h; say('The maximum here is 24 hours.'); }
    setHours(h);
  });
  function chosenTime() {
    var v = $('tz-when').value;
    if (!v) return Date.now();
    var t = new Date(v).getTime();
    return isNaN(t) ? Date.now() : t;
  }
  $('tz-start').addEventListener('click', function () {
    var t = chosenTime();
    if (t > Date.now() + 60000 || t < Date.now() - MAX_H * H) { say('The start time needs to be within the last 24 hours.'); return; }
    st.start = t; st.target = st.hours; announced = false; $('tz-when').value = '';
    save(); paint(); used('start');
    say('The fast has started. You can close the page – time is counted from the start time.');
    persist();
  });
  function finish(status) {
    var t = chosenTime();
    if (t <= st.start || t > Date.now() + 60000) { say('The end time needs to be after the start and not in the future.'); return false; }
    st.history.push({ s: st.start, e: t, t: st.target, st: status || (t - st.start >= st.target * H ? 'done' : 'partial') });
    st.start = null; $('tz-when').value = ''; save(); paint();
    return true;
  }
  $('tz-end').addEventListener('click', function () { if (finish()) { used('end'); say('The fast was saved to your history.'); } });
  $('tz-unwell').addEventListener('click', function () {
    $('tz-when').value = '';
    if (finish('unwell')) { $('tz-help').hidden = false; $('tz-help').focus(); used('unwell'); }
  });
  $('tz-cancel').addEventListener('click', function () {
    if (!window.confirm('Cancel the current fast without saving?')) return;
    st.start = null; save(); paint();
  });
  $('tz-rest').addEventListener('click', function () {
    var k = key(Date.now());
    if (st.rest[k]) delete st.rest[k]; else st.rest[k] = 1;
    save(); paint(); used('rest');
    say(st.rest[k] ? 'Marked as a day off. Your streak isn\'t affected.' : 'Day off canceled.');
  });
  $('tz-shabbat').addEventListener('change', function () { st.shabbat = this.checked; save(); paint(); used('shabbat'); });

  /* ---------- אירוע בערב ---------- */
  function eventPlan() {
    var v = $('tz-event').value;
    if (!/^\d\d:\d\d$/.test(v)) return null;
    var p = v.split(':'), d = new Date();
    d.setHours(Number(p[0]), Number(p[1]), 0, 0);
    if (Number(p[0]) < 5) d.setDate(d.getDate() + 1);
    var h = st.start ? st.target : st.hours;
    return { s: d.getTime(), e: d.getTime() + h * H, h: h };
  }
  function paintEvent() {
    var p = eventPlan();
    $('tz-event-out').textContent = p ? 'Finish eating at ' + when(p.s) + ', and the next fast (' + p.h + ' hours) ends at ' + when(p.e) + '.'
      + (st.start && st.start + st.target * H > p.s ? ' If you eat at an event before reaching your goal, the current fast will be recorded as partial, and that\'s okay.' : '') : '';
    $('tz-event-ics').disabled = !p;
  }
  $('tz-event').addEventListener('input', function () { paintEvent(); });
  $('tz-event').addEventListener('change', function () { paintEvent(); used('event'); });

  /* ---------- קבצים ---------- */
  function download(name, type, body) {
    var a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: type }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function ics(events) {
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tzom//HE'];
    events.forEach(function (ev, i) {
      out.push('BEGIN:VEVENT', 'UID:tzom-' + ev.t + '-' + i + '@hakelim.com', 'DTSTAMP:' + stamp(Date.now()),
        'DTSTART:' + stamp(ev.t), 'DTEND:' + stamp(ev.t + 600000), 'SUMMARY:' + ev.title,
        'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + ev.title, 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('tzom-lesirugin.ics', 'text/calendar', out.join('\r\n') + '\r\n');
    used('ics');
    say('The reminder file was downloaded. Open it and add it to your calendar.');
  }
  $('tz-ics').addEventListener('click', function () {
    var s = st.start || Date.now(), e = s + (st.start ? st.target : st.hours) * H;
    var list = [{ t: e, title: 'You can eat – end of fast' }];
    if (!st.start) list.unshift({ t: s + 600000, title: 'Start of intermittent fast' });
    ics(list);
  });
  $('tz-event-ics').addEventListener('click', function () {
    var p = eventPlan();
    if (p) ics([{ t: p.s, title: 'End of eating – fast begins' }, { t: p.e, title: 'You can eat – end of fast' }]);
  });

  $('tz-wplus').addEventListener('click', function () { water(1); });
  $('tz-wminus').addEventListener('click', function () { water(-1); });
  function water(d) {
    var k = key(Date.now());
    st.water[k] = Math.max(0, Math.min(40, (st.water[k] || 0) + d));
    save(); paint(); used('water');
  }
  $('tz-wadd').addEventListener('click', function () {
    var kg = Math.round(Number($('tz-kg').value) * 10) / 10;
    if (!(kg >= 30 && kg <= 300)) { say('Enter a weight in kg, between 30 and 300.'); return; }
    var k = key(Date.now());
    st.weights = st.weights.filter(function (w) { return w.d !== k; });
    st.weights.push({ d: k, kg: kg });
    $('tz-kg').value = ''; save(); paintWeights(); used('weight'); say('The weight is saved on this device.');
  });

  function persist() {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) {}
  }
  $('tz-export').addEventListener('click', function () {
    download('tzom-lesirugin-' + key(Date.now()) + '.json', 'application/json', JSON.stringify(st, null, 1));
    persist(); used('export'); say('The backup file was downloaded. Keep it somewhere safe.');
  });
  $('tz-import').addEventListener('change', function () {
    var input = this, f = input.files && input.files[0];
    if (!f) return;
    if (f.size > 1000000) { say('The file is too large to be a backup from this tool.'); input.value = ''; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var d;
      try { d = JSON.parse(rd.result); } catch (e) { d = null; }
      input.value = '';
      if (!d || d.v !== 1 || !Array.isArray(d.history)) { say('This isn\'t a backup file from this tool.'); return; }
      if (!window.confirm('The data in the file will replace what\'s saved here. Continue?')) return;
      var gate = st.gate;
      st = clean(d); st.gate = gate;  // שער הבטיחות לא עובר בקובץ
      save(); paint(); used('import'); say('Backup loaded.');
    };
    rd.readAsText(f);
  });
  $('tz-wipe').addEventListener('click', function () {
    if (!window.confirm('Delete all fasting data from this device? It can\'t be restored without a backup.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    st = blank();
    Array.prototype.forEach.call(risks, function (c) { c.checked = false; });
    $('tz-none').checked = false; gateState(); paint(); say('Data deleted.');
  });

  /* ---------- דף סיכום לרופא ---------- */
  function table(head, rows) {
    var t = el('table'), tr = el('tr');
    head.forEach(function (h) { var th = el('th', h); th.scope = 'col'; tr.appendChild(th); });
    t.appendChild(tr);
    rows.forEach(function (r) { var line = el('tr'); r.forEach(function (c) { line.appendChild(el('td', String(c))); }); t.appendChild(line); });
    return t;
  }
  $('tz-print-btn').addEventListener('click', function () {
    if (!st.history.length && !st.weights.length) { say('No data to summarize yet. Start a fast or add a weigh-in.'); return; }
    var old = $('tz-print');
    if (old) old.remove();
    var box = el('div'); box.id = 'tz-print';
    var from = Date.now() - 30 * DAY;
    box.appendChild(el('h2', 'Intermittent fasting summary – last 30 days'));
    box.appendChild(el('p', 'Generated on ' + new Date().toLocaleDateString('en-US') + ' on this device only, from manually entered data. Not a medical document.'));
    box.appendChild(table(['Onset', 'End', 'Fasting hours', 'Target', 'Mode'], st.history.filter(function (r) { return r.e >= from; }).map(function (r) {
      return [when(r.s), when(r.e), dur(r.e - r.s), r.t, r.st === 'done' ? 'Completed' : r.st === 'unwell' ? 'Stopped – felt unwell' : 'Partial'];
    })));
    var w = Object.keys(st.water).filter(function (d) { return d >= key(from); }).sort();
    if (w.length) box.appendChild(table(['Date', 'Cups of water'], w.map(function (d) { return [d.split('-').reverse().join('.'), st.water[d]]; })));
    var kg = st.weights.filter(function (x) { return x.d >= key(from); });
    if (kg.length) box.appendChild(table(['Date', 'Weight (kg)'], kg.map(function (x) { return [x.d.split('-').reverse().join('.'), x.kg]; })));
    box.appendChild(el('p', 'Questions for the doctor or dietitian: ______________________________________'));
    document.body.appendChild(box);
    document.body.classList.add('tz-printing');
    used('print');
    window.print();
  });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('tz-printing');
    var p = $('tz-print'); if (p) p.remove();
  });

  load();
  gateState();
  paint();
  if (!canSave) say('The browser is blocking saving. The timer will work only while the page is open.');
  setInterval(paintClock, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { st = blank(); load(); paint(); } });
})();
