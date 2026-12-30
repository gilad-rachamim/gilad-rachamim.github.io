// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Шаббат'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'День: ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('Не удалось сохранить в телефоне.'); }); }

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
    var h = '<div class="tr-card"><h3>Лекарства на сегодня</h3>';
    if (!list.length) return h + '<p class="tr-mute">На сегодня нет времени приёма. Задайте его во вкладке «Лекарства», кнопкой «Напоминания и календарь».</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">Отметки сбрасываются каждый день. Пока страница открыта, здесь вовремя появится напоминание. Когда она закрыта, звонит только календарь.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'Напоминания о лекарствах в календарь', '', 'tr-main') + btn('tab', 'Все напоминания', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'Веб-страница не может сама писать в календарь: скачивается файл, вы открываете его и подтверждаете «Добавить в календарь». После изменений добавьте заново. Некоторые календари (в том числе импорт файла в Google Календарь) не обновляют и не удаляют события по файлу или пропускают сигнал – после добавления стоит заглянуть в календарь.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>Нейтральное название в календаре</span></label>' +
      '<p class="tr-mute">Синхронизируемый календарь (Google, Apple, Samsung) хранится у его поставщика. Если поставить отметку, будет написано только «Личное напоминание».</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ Напоминания в календаре</h3><p>Принимать каждое лекарство в своё время и обновлять рецепт, пока оно не закончилось.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'Напоминания о лекарствах в календарь', '', 'tr-main') + btn('tab', 'Все напоминания', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('Пока нечего добавлять: задайте время приёма или запишите, сколько таблеток осталось.'); return null; }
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
    if (r.take) parts.push(r.take + ' напоминаний о приёме');
    if (r.renew) parts.push(r.renew + ' дат по рецептам');
    C.sheet('Файл календаря скачан', '<p><b>Теперь откройте файл trufot.ics и подтвердите добавление в календарь.</b></p>' + (parts.length ? '<p>В файле: ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">Отменены или изменено время: ' + esc(r.stopped.join(', ')) + '. Файл помечает их как отменённые, но не каждый календарь удаляет. Если старое напоминание осталось, удалите его в календаре («все события серии»).</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Закрыть', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="Время" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">Убрать</button></div>'; }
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
    var d = draft(), h = M.remindTimes(d).map(function (t) { return btn('gcal_time', 'Google Календарь <span dir="ltr">' + t + '</span>', t, 'tr-sm'); }).join('');
    if (M.renewal(d, today())) h += btn('gcal_time', 'Google Календарь – обновление рецепта', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">Сначала выберите время.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('Напоминания – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">Лекарство отмечено как отменённое, поэтому напоминаний для него нет.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">Время предложено по записи «' + esc(m.when) + '». Можно изменить.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>Время</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ Другое время', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>В какие дни (без отметки = каждый день)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>Напоминания включены</span></label>' +
      (rn ? '<p>Обновить рецепт не позже <b>' + when(rn.askBy) + '</b> · закончится ' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">Чтобы получить дату обновления рецепта, укажите в «Изменить», сколько таблеток в день и сколько есть.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'Сохранить и добавить в календарь', m.id, 'tr-main') + btn('rem_save', 'Только сохранить', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>или сразу в Google Календарь</b> <small>(текст напоминания отправляется в Google)</small></p><div class="tr-row tr-gcal"></div></div>');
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
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('Напоминания сохранены ✓'); };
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
      C.sheet('Убрать напоминания из календаря?', '<p>' + esc(m.name) + ' – приём отменён. Напоминания, добавленные в календарь, сами не исчезнут.</p><div class="tr-row">' + btn('cal_one', 'Файл, который их отменяет', m.id, 'tr-main') + btn('close', 'Не сейчас') + '</div><p class="tr-mute">Не каждый календарь удаляет по файлу. Если остались, удалите в календаре.</p>');
      return;
    }
    C.sheet(inCal ? 'Обновить напоминания в календаре?' : 'Добавить напоминания?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'Приём в часы: ' + ltr(times.join(' · ')) : 'Время приёма ещё не задано.') + '</p>' + (rn ? '<p>Обновить рецепт не позже <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'Обновить в календаре' : 'Добавить в календарь', m.id, 'tr-main') : '') + btn('rem', times.length ? 'Изменить время' : 'Выбрать время', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'Не сейчас') + '</div>');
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
      C.sheet('Убрать напоминания из календаря?', '<p>' + esc(gone.name) + ' – удалено из карты' + (demo ? ' (пример)' : '') + ', но напоминания в календаре сами не удаляются.</p><div class="tr-row">' + btn('cal_gone', 'Файл, который их отменяет', '', 'tr-main') + btn('close', 'Не сейчас') + '</div><p class="tr-mute">Не каждый календарь удаляет по файлу. Если остались, удалите в календаре.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 Уведомления браузера включены – выключить' : '🔔 Включить уведомления (пока страница открыта)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('Уведомления выключены'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('Браузер не разрешил уведомления. Можно пользоваться календарём.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('Уведомления включены, только пока страница открыта');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('В этом браузере нет уведомлений от страницы. Пользуемся календарём.'); };
    try { new Notification('Пора принять лекарство', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('Пора принять лекарство', { body: text, tag: 'tr-med' }); else fail(); }, fail);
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
    ring.innerHTML = '<p>⏰ Пора: ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">Принял(а)</button><button type="button" class="tr-b" data-ring="later">Закрыть</button></div>';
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
    notify(due.map(function (x) { return (noName() ? 'Личное напоминание' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
