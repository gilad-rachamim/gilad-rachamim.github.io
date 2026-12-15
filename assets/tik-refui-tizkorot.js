// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'יום ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('לא הצלחתי לשמור בטלפון.'); }); }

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
    var h = '<div class="tr-card"><h3>התרופות של היום</h3>';
    if (!list.length) return h + '<p class="tr-mute">אין להיום שעות לקיחה. קובעים בלשונית "תרופות", בכפתור "תזכורות ויומן".</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">הסימון מתאפס בכל יום. כשהדף פתוח תופיע כאן תזכורת בזמן. כשהוא סגור מצלצל רק היומן.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'תזכורות התרופות ליומן', '', 'tr-main') + btn('tab', 'כל התזכורות', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'דף אינטרנט לא יכול לכתוב ליומן לבד: יורד קובץ, פותחים אותו ומאשרים "הוספה ליומן". אחרי שינוי מכניסים שוב. יש יומנים (ובהם ייבוא קובץ ביומן גוגל) שלא מעדכנים ולא מוחקים לפי הקובץ, או מתעלמים מהצלצול – כדאי להציץ ביומן אחרי ההוספה.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>כותרת דיסקרטית ביומן</span></label>' +
      '<p class="tr-mute">יומן מסונכרן (גוגל, אפל, סמסונג) נשמר אצל ספק היומן. כשמסמנים, יהיה כתוב רק "תזכורת אישית".</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ תזכורות ביומן</h3><p>לקחת כל תרופה בשעה שלה, ולחדש מרשם לפני שנגמר.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'תזכורות התרופות ליומן', '', 'tr-main') + btn('tab', 'כל התזכורות', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('עוד אין מה להכניס: קובעים שעות, או רושמים כמה כדורים יש.'); return null; }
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
    if (r.take) parts.push(r.take + ' תזכורות לקחת');
    if (r.renew) parts.push(r.renew + ' תאריכים של מרשם');
    C.sheet('קובץ היומן ירד', '<p><b>עכשיו פותחים את הקובץ trufot.ics ומאשרים הוספה ליומן.</b></p>' + (parts.length ? '<p>בקובץ: ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">הופסקו או השתנו שעות ב: ' + esc(r.stopped.join(', ')) + '. הקובץ מסמן אותן כמבוטלות, אבל לא כל יומן מוחק. אם התזכורת הישנה עוד שם – מוחקים אותה ביומן ("כל האירועים בסדרה").</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'סגירה', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="שעה" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">הסרה</button></div>'; }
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
    var d = draft(), h = M.remindTimes(d).map(function (t) { return btn('gcal_time', 'יומן גוגל <span dir="ltr">' + t + '</span>', t, 'tr-sm'); }).join('');
    if (M.renewal(d, today())) h += btn('gcal_time', 'יומן גוגל – חידוש מרשם', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">קודם בוחרים שעה.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('תזכורות – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">התרופה סומנה כהופסקה, ולכן אין לה תזכורות.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">השעות הוצעו לפי "' + esc(m.when) + '". אפשר לשנות.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>השעות</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ שעה אחרת', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>באילו ימים (בלי סימון = כל יום)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>תזכורות פעילות</span></label>' +
      (rn ? '<p>לחדש מרשם עד <b>' + when(rn.askBy) + '</b> · נגמר ב' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">כדי לקבל תאריך לחידוש מרשם, רושמים ב"עריכה" כמה כדורים ביום וכמה יש.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'לשמור ולהכניס ליומן', m.id, 'tr-main') + btn('rem_save', 'רק לשמור', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>או ישר ליומן גוגל</b> <small>(מה שכתוב בתזכורת נשלח לגוגל)</small></p><div class="tr-row tr-gcal"></div></div>');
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
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('התזכורות נשמרו ✓'); };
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
      C.sheet('להוריד את התזכורות מהיומן?', '<p>' + esc(m.name) + ' הופסקה. התזכורות שהכנסתם ליומן לא נעלמות לבד.</p><div class="tr-row">' + btn('cal_one', 'קובץ שמבטל אותן', m.id, 'tr-main') + btn('close', 'לא עכשיו') + '</div><p class="tr-mute">לא כל יומן מוחק לפי קובץ. אם נשארו – מוחקים ביומן.</p>');
      return;
    }
    C.sheet(inCal ? 'לעדכן את התזכורות ביומן?' : 'להוסיף תזכורות?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'לקחת בשעות ' + ltr(times.join(' · ')) : 'עוד לא נקבעו שעות לקיחה.') + '</p>' + (rn ? '<p>לחדש מרשם עד <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'לעדכן ביומן' : 'להוסיף ליומן', m.id, 'tr-main') : '') + btn('rem', times.length ? 'לשנות שעות' : 'לבחור שעות', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'לא עכשיו') + '</div>');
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
      C.sheet('להוריד את התזכורות מהיומן?', '<p>' + esc(gone.name) + ' נמחקה מהתיק' + (demo ? ' (דוגמה)' : '') + ', אבל התזכורות ביומן לא נמחקות לבד.</p><div class="tr-row">' + btn('cal_gone', 'קובץ שמבטל אותן', '', 'tr-main') + btn('close', 'לא עכשיו') + '</div><p class="tr-mute">לא כל יומן מוחק לפי קובץ. אם נשארו – מוחקים ביומן.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 התראות דפדפן פועלות – לכבות' : '🔔 להפעיל התראות (כשהדף פתוח)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('ההתראות כובו'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('הדפדפן לא אישר התראות. אפשר להשתמש ביומן.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('ההתראות פועלות, רק כשהדף פתוח');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('בדפדפן הזה אין התראות מהדף. משתמשים ביומן.'); };
    try { new Notification('הגיע הזמן לתרופה', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('הגיע הזמן לתרופה', { body: text, tag: 'tr-med' }); else fail(); }, fail);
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
    ring.innerHTML = '<p>⏰ הגיע הזמן: ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">לקחתי</button><button type="button" class="tr-b" data-ring="later">סגירה</button></div>';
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
    notify(due.map(function (x) { return (noName() ? 'תזכורת אישית' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
