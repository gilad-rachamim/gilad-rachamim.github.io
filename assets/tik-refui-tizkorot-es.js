// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['Primero', 'lunes', 'Tercero', 'miércoles', 'jueves', 'Sexto', 'Shabat'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'Día ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('No pude guardar en su celular.'); }); }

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
    var h = '<div class="tr-card"><h3>Medicamentos de hoy</h3>';
    if (!list.length) return h + '<p class="tr-mute">No hay horarios de toma para hoy. Configúrelos en la pestaña "Medicamentos", con el botón "Recordatorios y calendario".</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">Las marcas de verificación se reinician cada día. Mientras la página esté abierta, aquí aparecerá un recordatorio a su hora. Cuando esté cerrada, solo sonará el calendario.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'Recordatorios de medicamentos al calendario', '', 'tr-main') + btn('tab', 'Todos los recordatorios', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'Una página web no puede escribir en su calendario por sí sola: se descarga un archivo, usted lo abre y confirma "Agregar al calendario". Después de un cambio, vuelva a agregarlo. Algunos calendarios (incluida la importación de archivos en Google Calendar) no actualizan ni eliminan según el archivo, o ignoran la alerta; conviene revisar su calendario después de agregarlo.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>Título discreto en el calendario</span></label>' +
      '<p class="tr-mute">Un calendario sincronizado (Google, Apple, Samsung) se guarda en el proveedor del calendario. Si lo marca, dirá solo "Recordatorio personal".</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ Recordatorios del calendario</h3><p>Tome cada medicamento a su hora y renueve la receta antes de que se acabe.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'Recordatorios de medicamentos al calendario', '', 'tr-main') + btn('tab', 'Todos los recordatorios', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('Todavía no hay nada para agregar: configure horarios o registre cuántas pastillas tiene.'); return null; }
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
    if (r.take) parts.push(r.take + ' recordatorios de toma');
    if (r.renew) parts.push(r.renew + ' fechas de receta');
    C.sheet('Archivo de calendario descargado', '<p><b>Ahora abra el archivo trufot.ics y confirme agregarlo a su calendario.</b></p>' + (parts.length ? '<p>En el archivo: ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">Horarios suspendidos o cambiados para: ' + esc(r.stopped.join(', ')) + '. El archivo los marca como cancelados, pero no todos los calendarios los eliminan. Si el recordatorio anterior sigue ahí, elimínelo en su calendario ("Todos los eventos de la serie").</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Cerrar', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="Hora" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">Quitar</button></div>'; }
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
    if (M.renewal(d, today())) h += btn('gcal_time', 'Google Calendar – renovación de receta', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">Primero elija una hora.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('Recordatorios – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">El medicamento está marcado como suspendido, así que no tiene recordatorios.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">Los horarios se sugirieron a partir de "' + esc(m.when) + '". Puede cambiarlos.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>Horarios</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ Otro horario', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>En qué días (ninguno marcado = todos los días)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>Recordatorios activados</span></label>' +
      (rn ? '<p>Renueve la receta antes del <b>' + when(rn.askBy) + '</b> · se acaba el ' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">Para obtener la fecha de renovación de la receta, ingrese en "Editar" cuántas pastillas toma por día y cuántas tiene.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'Guardar y agregar al calendario', m.id, 'tr-main') + btn('rem_save', 'Solo guardar', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>O directamente a Google Calendar</b> <small>(el texto del recordatorio se envía a Google)</small></p><div class="tr-row tr-gcal"></div></div>');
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
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('Recordatorios guardados ✓'); };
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
      C.sheet('¿Quitar los recordatorios de su calendario?', '<p>' + esc(m.name) + ' fue suspendido. Los recordatorios que agregó a su calendario no desaparecen solos.</p><div class="tr-row">' + btn('cal_one', 'Archivo que los cancela', m.id, 'tr-main') + btn('close', 'Ahora no') + '</div><p class="tr-mute">No todos los calendarios eliminan según un archivo. Si quedan algunos, elimínelos en su calendario.</p>');
      return;
    }
    C.sheet(inCal ? '¿Actualizar los recordatorios en su calendario?' : '¿Agregar recordatorios?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'Tomar a las ' + ltr(times.join(' · ')) : 'Todavía no hay horarios de toma configurados.') + '</p>' + (rn ? '<p>Renueve la receta antes del <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'Actualizar en el calendario' : 'Agregar al calendario', m.id, 'tr-main') : '') + btn('rem', times.length ? 'Cambiar horarios' : 'Elegir horarios', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'Ahora no') + '</div>');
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
      C.sheet('¿Quitar los recordatorios de su calendario?', '<p>' + esc(gone.name) + ' fue eliminado del archivo' + (demo ? ' (ejemplo)' : '') + ', pero los recordatorios del calendario no se eliminan solos.</p><div class="tr-row">' + btn('cal_gone', 'Archivo que los cancela', '', 'tr-main') + btn('close', 'Ahora no') + '</div><p class="tr-mute">No todos los calendarios eliminan según un archivo. Si quedan algunos, elimínelos en su calendario.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 Las notificaciones del navegador están activadas – desactivar' : '🔔 Activar alertas (mientras la página esté abierta)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('Las alertas están desactivadas'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('El navegador no permitió las alertas. Puede usar su calendario en su lugar.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('Las alertas están activadas, solo mientras la página esté abierta');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('Este navegador no admite alertas de página. Use su calendario.'); };
    try { new Notification('Hora de su medicamento', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('Hora de su medicamento', { body: text, tag: 'tr-med' }); else fail(); }, fail);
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
    ring.innerHTML = '<p>⏰ Es hora: ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">Ya lo tomé</button><button type="button" class="tr-b" data-ring="later">Cerrar</button></div>';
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
    notify(due.map(function (x) { return (noName() ? 'Recordatorio personal' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
