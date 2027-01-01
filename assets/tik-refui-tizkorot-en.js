// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['First', 'Monday', 'Third', 'Wednesday', 'Thursday', 'Sixth', 'Shabbat'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'Day ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('I couldn\'t save to your phone.'); }); }

  // ---------- התרופות של היום ----------
  function takenKeys() {
    var t = st().profile.took;
    return t && t.date === today() && Array.isArray(t.keys) ? t.keys : [];
  }
  function setTaken(key, on) {
    var keys = takenKeys().filter(function (k) { return k !== key; });
    if (on) keys.push(key);
    st().profile.took = { date: today(), keys: keys };
  }
  TR.homeMeds = function () {
    var list = M.dueToday(st(), today()), taken = takenKeys();
    if (!st().meds.some(function (m) { return !m.stop; })) return '';
    var h = '<div class="tr-card"><h3>Today\'s medications</h3>';
    if (!list.length) return h + '<p class="tr-mute">No intake times for today. Set them in the "Medications" tab, with the "Reminders and calendar" button.</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">The checkmarks reset every day. While the page is open, a reminder will appear here on time. When it\'s closed, only the calendar rings.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'Medication reminders to calendar', '', 'tr-main') + btn('tab', 'All reminders', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'A web page can\'t write to your calendar on its own: a file is downloaded, you open it and confirm "Add to calendar". After a change, add it again. Some calendars (including file import in Google Calendar) don\'t update or delete based on the file, or ignore the alert – it\'s worth checking your calendar after adding.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>Discreet title in the calendar</span></label>' +
      '<p class="tr-mute">A synced calendar (Google, Apple, Samsung) is stored with the calendar provider. When checked, it will say only "Personal reminder".</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ Calendar reminders</h3><p>Take each medication at its time, and renew the prescription before it runs out.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'Medication reminders to calendar', '', 'tr-main') + btn('tab', 'All reminders', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('Nothing to add yet: set times, or record how many pills you have.'); return null; }
    C.download('trufot.ics', new Blob([r.text], { type: 'text/calendar;charset=utf-8' }));
    r.meds.forEach(function (x) {
      var m = C.med(x.id);
      if (m) { m.calTimes = x.times; m.calRx = x.rx; if (TR.merkaz) m.calSig = TR.merkaz.medSig(m, today(), noName()); }
    });
    persist();
    C.used('med_ics');
    return r;
  }
  function done(r) {
    var parts = [];
    if (r.take) parts.push(r.take + ' intake reminders');
    if (r.renew) parts.push(r.renew + ' prescription dates');
    C.sheet('Calendar file downloaded', '<p><b>Now open the file trufot.ics and confirm adding it to your calendar.</b></p>' + (parts.length ? '<p>In the file: ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">Stopped or changed times for: ' + esc(r.stopped.join(', ')) + '. The file marks them as canceled, but not every calendar deletes them. If the old reminder is still there – delete it in your calendar ("All events in the series").</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Close', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="Time" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">Remove</button></div>'; }
  function box() { return document.querySelector('.tr-sheet'); }
  function readTimes() { return M.cleanTimes([].map.call(box().querySelectorAll('.tr-times input'), function (i) { return i.value.slice(0, 5); })); }
  function draft() {
    var m = C.med(box().querySelector('[data-med]').getAttribute('data-med'));
    var copy = Object.assign({}, m);
    copy.times = readTimes();
    copy.days = [].map.call(box().querySelectorAll('[name=day]:checked'), function (c) { return +c.value; });
    copy.remind = box().querySelector('[name=remind]').checked;
    return copy;
  }
  function googleRow() {
    var d = draft(), h = M.remindTimes(d).map(function (t) { return btn('gcal_time', 'Google Calendar <span dir="ltr">' + t + '</span>', t, 'tr-sm'); }).join('');
    if (M.renewal(d, today())) h += btn('gcal_time', 'Google Calendar – prescription renewal', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">First choose a time.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('Reminders – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">The medication is marked as stopped, so it has no reminders.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">The times were suggested based on "' + esc(m.when) + '". You can change them.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>Times</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ Another time', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>On which days (none checked = every day)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>Reminders on</span></label>' +
      (rn ? '<p>Renew the prescription by <b>' + when(rn.askBy) + '</b> · runs out on ' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">To get a prescription renewal date, enter under "Edit" how many pills you take per day and how many you have.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'Save and add to calendar', m.id, 'tr-main') + btn('rem_save', 'Just save', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>Or straight to Google Calendar</b> <small>(the reminder text is sent to Google)</small></p><div class="tr-row tr-gcal"></div></div>');
    s.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-chg') === 'noname') acts.noname('', e.target);
      else googleRow();
    });
    googleRow();
  };
  acts.time_quick = function (i) {
    var set = M.QUICK[+i][1], now = readTimes();
    var all = set.every(function (t) { return now.indexOf(t) >= 0; });
    var next = all ? now.filter(function (t) { return set.indexOf(t) < 0; }) : M.cleanTimes(now.concat(set));
    box().querySelector('.tr-times').innerHTML = next.map(timeRow).join('');
    googleRow();
  };
  acts.time_add = function () {
    var list = box().querySelector('.tr-times');
    list.insertAdjacentHTML('beforeend', timeRow(''));
    list.lastElementChild.querySelector('input').focus();
  };
  acts.time_del = function (_, el) { el.parentNode.remove(); googleRow(); };
  function keep(id) {
    var d = draft(), m = C.med(id);
    m.times = d.times; m.days = d.days; m.remind = d.remind;
    C.used('med_times');
    return m;
  }
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('Reminders saved ✓'); };
  acts.rem_cal = function (id) {
    keep(id); C.save();
    var r = exportCal(st().meds, id);
    if (r) done(r); else C.closeSheet();
  };
  acts.gcal_time = function (t) {
    var url = M.gcalUrl(draft(), t === 'rx' ? '' : t, { today: today(), noName: noName() });
    if (!url) return;
    C.used('med_gcal');
    window.open(url, '_blank', 'noopener');
  };

  // ---------- הצעה אוטומטית אחרי שינוי בתרופה ----------
  TR.remSig = function (m) {
    var r = M.renewal(m, today());
    return JSON.stringify([m.name, m.dose, m.when, m.stop || '', M.remindTimes(m), r && r.out]);
  };
  TR.offerRem = function (m, before) {
    if (!m || TR.remSig(m) === before) return;
    var times = M.remindTimes(m), rn = M.renewal(m, today()), inCal = (m.calTimes || []).length || m.calRx;
    if (m.stop) {
      if (!inCal) return;
      C.sheet('Remove the reminders from your calendar?', '<p>' + esc(m.name) + ' was stopped. Reminders you added to your calendar don\'t disappear on their own.</p><div class="tr-row">' + btn('cal_one', 'File that cancels them', m.id, 'tr-main') + btn('close', 'Not now') + '</div><p class="tr-mute">Not every calendar deletes based on a file. If any remain – delete them in your calendar.</p>');
      return;
    }
    C.sheet(inCal ? 'Update the reminders in your calendar?' : 'Add reminders?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'Take at ' + ltr(times.join(' · ')) : 'No intake times set yet.') + '</p>' + (rn ? '<p>Renew the prescription by <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'Update in calendar' : 'Add to calendar', m.id, 'tr-main') : '') + btn('rem', times.length ? 'Change times' : 'Choose times', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'Not now') + '</div>');
    var s = box();
    s.addEventListener('change', function (e) { if (e.target.getAttribute('data-chg') === 'noname') acts.noname('', e.target); });
  };
  // תרופה שנמחקת: אם כבר נכנסה ליומן, מציעים קובץ ביטול (אחרי שהטופס נסגר)
  TR.offerCancel = function (m) {
    if (!(m.calTimes || []).length && !m.calRx) return;
    var gone = { id: m.id, name: m.name, dose: m.dose, calTimes: m.calTimes, calRx: m.calRx, times: [], stop: today() };
    var demo = st().demo;
    setTimeout(function () {
      TR.gone = gone;
      C.sheet('Remove the reminders from your calendar?', '<p>' + esc(gone.name) + ' was deleted from the file' + (demo ? ' (example)' : '') + ', but the calendar reminders aren\'t deleted on their own.</p><div class="tr-row">' + btn('cal_gone', 'File that cancels them', '', 'tr-main') + btn('close', 'Not now') + '</div><p class="tr-mute">Not every calendar deletes based on a file. If any remain – delete them in your calendar.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 Browser notifications are on – turn off' : '🔔 Turn on alerts (while the page is open)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('Alerts are off'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('The browser didn\'t allow alerts. You can use your calendar instead.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('Alerts are on, only while the page is open');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('This browser doesn\'t support page alerts. Use your calendar.'); };
    try { new Notification('Time for your medication', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('Time for your medication', { body: text, tag: 'tr-med' }); else fail(); }, fail);
      else fail();
    }
  }
  var rung = {}, ring = null, seenDay = '';
  function closeRing() { if (ring) { ring.remove(); ring = null; } }
  function minutes(t) { return +t.slice(0, 2) * 60 + +t.slice(3); }
  TR.tick = function (date) {
    var app = document.getElementById('tr-app');
    if (!TR.state || !app || app.classList.contains('locked')) { closeRing(); return; }
    var now = date || new Date(), day = M.iso(now), mins = now.getHours() * 60 + now.getMinutes();
    // יום חדש כשהדף פתוח: הסימונים מתאפסים
    if (seenDay && seenDay !== day && TR.ui.tab === 'home') C.render();
    seenDay = day;
    if (st().demo) return;
    var taken = takenKeys();
    var due = M.dueToday(st(), day).filter(function (x) {
      var late = mins - minutes(x.time);
      return late >= 0 && late <= LATE && taken.indexOf(x.key) < 0 && !rung[day + x.key];
    });
    if (!due.length) return;
    due.forEach(function (x) { rung[day + x.key] = 1; });
    closeRing();
    ring = document.createElement('div');
    ring.id = 'tr-ring'; ring.setAttribute('role', 'alert'); ring.setAttribute('data-noread', '');
    ring.innerHTML = '<p>⏰ It\'s time: ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">I took it</button><button type="button" class="tr-b" data-ring="later">Close</button></div>';
    ring.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ring]');
      if (!b) return;
      if (b.getAttribute('data-ring') === 'took') {
        due.forEach(function (x) { setTaken(x.key, true); });
        C.used('took');
        // לא מציירים מחדש לשונית אחרת, כדי לא למחוק רישום באמצע
        if (TR.ui.tab === 'home') C.save(); else persist();
      }
      closeRing();
    });
    document.body.appendChild(ring);
    notify(due.map(function (x) { return (noName() ? 'Personal reminder' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
