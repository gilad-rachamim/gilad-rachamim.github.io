// התיק הרפואי: תזכורות לתרופות. "התרופות של היום", שעות לכל תרופה, קובץ יומן, יומן גוגל ותזכורת כשהדף פתוח.
// הכול נשאר בטלפון. שום דבר לא נשלח מעצמו; שם תרופה יוצא רק כשהמשתמש בוחר להכניס אותו ליומן.
(function () {
  'use strict';
  var TR = window.TR, C = TR && TR.core;
  if (!C) return;
  var M = TR.m, DB = TR.db, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var WEEK = ['Premier', 'lundi', 'Troisième', 'mercredi', 'jeudi', 'Sixième', 'Chabbat'];
  var LATE = 30; // כמה דקות אחרי השעה עוד מזכירים

  function st() { return TR.state; }
  function today() { return C.today(); }
  function noName() { return !!st().profile.calNoName; }
  function ltr(t) { return '<b dir="ltr">' + esc(t) + '</b>'; }
  function when(date) { return 'Jour ' + C.weekday(date) + ' ' + M.he(date); }
  function persist() { if (!st().demo) DB.save(st()).catch(function () { C.toast('Je n\'ai pas pu enregistrer sur votre téléphone.'); }); }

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
    var h = '<div class="tr-card"><h3>Médicaments du jour</h3>';
    if (!list.length) return h + '<p class="tr-mute">Aucun horaire de prise pour aujourd\'hui. Réglez-les dans l\'onglet « Médicaments », avec le bouton « Rappels et calendrier ».</p></div>';
    h += '<ul class="tr-list">' + list.map(function (x) {
      var on = taken.indexOf(x.key) >= 0;
      return '<li><label class="tr-check' + (on ? ' tr-taken' : '') + '"><input type="checkbox" data-chg="took" data-id="' + esc(x.key) + '"' + (on ? ' checked' : '') + '> <span>' + ltr(x.time) + ' · ' + esc(x.med.name) + (x.med.dose ? ' <small>' + esc(x.med.dose) + '</small>' : '') + '</span></label></li>';
    }).join('') + '</ul><p class="tr-mute">Les cases cochées se réinitialisent chaque jour. Tant que la page est ouverte, un rappel apparaît ici à l\'heure prévue. Quand elle est fermée, seul le calendrier sonne.</p>';
    return h + '<div class="tr-row">' + btn('cal_all', 'Rappels de médicaments vers le calendrier', '', 'tr-main') + btn('tab', 'Tous les rappels', 'reminders') + notifyBtn() + '</div></div>';
  };
  acts.took = function (key, el) { setTaken(key, el.checked); C.used('took'); C.save(); };

  // ---------- קובץ יומן ----------
  var HONEST = 'Une page web ne peut pas écrire dans votre calendrier seule : un fichier est téléchargé, vous l\'ouvrez et confirmez « Ajouter au calendrier ». Après une modification, ajoutez-le à nouveau. Certains calendriers (y compris l\'import de fichier dans Google Agenda) ne mettent pas à jour ni ne suppriment d\'après le fichier, ou ignorent l\'alerte : vérifiez votre calendrier après l\'ajout.';
  function nameCheck() {
    return '<label class="tr-check"><input type="checkbox" data-chg="noname"' + (noName() ? ' checked' : '') + '> <span>Titre discret dans le calendrier</span></label>' +
      '<p class="tr-mute">Un calendrier synchronisé (Google, Apple, Samsung) est stocké chez le fournisseur du calendrier. Si vous cochez la case, il indiquera seulement « Rappel personnel ».</p>';
  }
  acts.noname = function (_, el) { st().profile.calNoName = el.checked; persist(); };
  TR.calCard = function () {
    return '<div class="tr-card"><h3>⏰ Rappels de calendrier</h3><p>Prenez chaque médicament à son heure, et renouvelez l\'ordonnance avant la fin du traitement.</p>' + nameCheck() +
      '<div class="tr-row">' + btn('cal_all', 'Rappels de médicaments vers le calendrier', '', 'tr-main') + btn('tab', 'Tous les rappels', 'reminders') + notifyBtn() + '</div><p class="tr-mute">' + HONEST + '</p></div>';
  };
  // מוריד את הקובץ וזוכר מה נכנס, כדי שבפעם הבאה אפשר יהיה לבטל שעות שהוסרו
  function exportCal(meds, only) {
    var r = M.medsIcs(meds, { today: today(), noName: noName(), only: only, url: PAGE });
    if (!r.take && !r.renew && !r.cancelled) { C.toast('Rien à ajouter pour l\'instant : réglez des horaires, ou indiquez combien de comprimés vous avez.'); return null; }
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
    if (r.take) parts.push(r.take + ' rappels de prise');
    if (r.renew) parts.push(r.renew + ' dates d\'ordonnance');
    C.sheet('Fichier de calendrier téléchargé', '<p><b>Ouvrez maintenant le fichier trufot.ics et confirmez son ajout à votre calendrier.</b></p>' + (parts.length ? '<p>Dans le fichier : ' + parts.join(', ') + '.</p>' : '') +
      (r.cancelled ? '<p class="tr-soft">Horaires arrêtés ou modifiés pour : ' + esc(r.stopped.join(', ')) + '. Le fichier les marque comme annulés, mais tous les calendriers ne les suppriment pas. Si l\'ancien rappel est toujours là, supprimez-le dans votre calendrier (« Tous les événements de la série »).</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Fermer', '', 'tr-main') + '</div>');
  }
  acts.cal_all = function () { var r = exportCal(st().meds); if (r) done(r); };
  acts.cal_one = function (id) { var r = exportCal(st().meds, id); if (r) done(r); };

  // ---------- שעות לתרופה אחת ----------
  function timeRow(t) { return '<div><input type="time" aria-label="Heure" value="' + esc(t) + '"><button type="button" class="tr-b tr-sm" data-act="time_del">Supprimer</button></div>'; }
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
    var d = draft(), h = M.remindTimes(d).map(function (t) { return btn('gcal_time', 'Google Agenda <span dir="ltr">' + t + '</span>', t, 'tr-sm'); }).join('');
    if (M.renewal(d, today())) h += btn('gcal_time', 'Google Agenda – renouvellement d\'ordonnance', 'rx', 'tr-sm');
    box().querySelector('.tr-gcal').innerHTML = h || '<span class="tr-mute">Choisissez d\'abord une heure.</span>';
  }
  acts.rem = function (id) {
    var m = C.med(id);
    if (!m) return;
    var times = M.medTimes(m), days = m.days || [], rn = M.renewal(m, today());
    var s = C.sheet('Rappels – ' + m.name,
      '<div data-med="' + esc(m.id) + '">' + (m.stop ? '<p class="tr-soft">Le médicament est marqué comme arrêté, il n\'a donc aucun rappel.</p>' : '') +
      (!Array.isArray(m.times) && times.length ? '<p class="tr-mute">Les horaires ont été suggérés à partir de « ' + esc(m.when) + ' ». Vous pouvez les modifier.</p>' : '') +
      '<div class="tr-row">' + M.QUICK.map(function (q, i) { return btn('time_quick', q[0], String(i), 'tr-sm'); }).join('') + '</div>' +
      '<fieldset class="tr-f"><legend>Horaires</legend><div class="tr-times">' + times.map(timeRow).join('') + '</div><div class="tr-row">' + btn('time_add', '+ Un autre horaire', '', 'tr-sm') + '</div></fieldset>' +
      '<fieldset class="tr-f"><legend>Quels jours (aucune case cochée = tous les jours)</legend><div class="tr-chips">' + WEEK.map(function (d, i) { return '<label class="tr-chip"><input type="checkbox" name="day" value="' + i + '"' + (days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="tr-check"><input type="checkbox" name="remind"' + (m.remind === false ? '' : ' checked') + '> <span>Rappels activés</span></label>' +
      (rn ? '<p>Renouvelez l\'ordonnance avant le <b>' + when(rn.askBy) + '</b> · elle se termine le ' + when(rn.out) + '</p>' : m.kind === 'treatment' ? '' : '<p class="tr-mute">Pour obtenir une date de renouvellement d\'ordonnance, indiquez sous « Modifier » combien de comprimés vous prenez par jour et combien vous en avez.</p>') +
      nameCheck() +
      '<div class="tr-row">' + btn('rem_cal', 'Enregistrer et ajouter au calendrier', m.id, 'tr-main') + btn('rem_save', 'Enregistrer seulement', m.id) + '</div>' +
      '<p class="tr-mute">' + HONEST + '</p><p><b>Ou directement dans Google Agenda</b> <small>(le texte du rappel est envoyé à Google)</small></p><div class="tr-row tr-gcal"></div></div>');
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
  acts.rem_save = function (id) { keep(id); C.closeSheet(); C.save('Rappels enregistrés ✓'); };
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
      C.sheet('Supprimer les rappels de votre calendrier ?', '<p>' + esc(m.name) + ' a été arrêté. Les rappels ajoutés à votre calendrier ne disparaissent pas d\'eux-mêmes.</p><div class="tr-row">' + btn('cal_one', 'Fichier qui les annule', m.id, 'tr-main') + btn('close', 'Pas maintenant') + '</div><p class="tr-mute">Tous les calendriers ne suppriment pas d\'après un fichier. S\'il en reste, supprimez-les dans votre calendrier.</p>');
      return;
    }
    C.sheet(inCal ? 'Mettre à jour les rappels dans votre calendrier ?' : 'Ajouter les rappels ?',
      '<p><b>' + esc(m.name) + '</b></p><p>' + (times.length ? 'Prise à ' + ltr(times.join(' · ')) : 'Aucun horaire de prise défini pour l\'instant.') + '</p>' + (rn ? '<p>Renouvelez l\'ordonnance avant le <b>' + when(rn.askBy) + '</b></p>' : '') +
      (times.length || rn || inCal ? nameCheck() : '') +
      '<div class="tr-row">' + (times.length || rn || inCal ? btn('cal_one', inCal ? 'Mettre à jour dans le calendrier' : 'Ajouter au calendrier', m.id, 'tr-main') : '') + btn('rem', times.length ? 'Modifier les horaires' : 'Choisir les horaires', m.id, times.length || rn ? '' : 'tr-main') + btn('close', 'Pas maintenant') + '</div>');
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
      C.sheet('Supprimer les rappels de votre calendrier ?', '<p>' + esc(gone.name) + ' a été supprimé du fichier' + (demo ? ' (exemple)' : '') + ', mais les rappels du calendrier ne sont pas supprimés d\'eux-mêmes.</p><div class="tr-row">' + btn('cal_gone', 'Fichier qui les annule', '', 'tr-main') + btn('close', 'Pas maintenant') + '</div><p class="tr-mute">Tous les calendriers ne suppriment pas d\'après un fichier. S\'il en reste, supprimez-les dans votre calendrier.</p>');
    }, 0);
  };
  acts.cal_gone = function () { var r = exportCal([TR.gone]); if (r) done(r); };

  // ---------- תזכורת כשהדף פתוח ----------
  function canNotify() { return 'Notification' in window; }
  function notifyOn() { return canNotify() && !!st().profile.notify && Notification.permission === 'granted'; }
  function notifyBtn() {
    return canNotify() ? btn('notify', notifyOn() ? '🔔 Notifications du navigateur activées – désactiver' : '🔔 Activer les alertes (tant que la page est ouverte)', '', 'tr-sm') : '';
  }
  acts.notify = function () {
    if (notifyOn()) { st().profile.notify = false; C.used('notify_off'); C.save('Alertes désactivées'); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') { C.toast('Le navigateur n\'a pas autorisé les alertes. Vous pouvez utiliser votre calendrier à la place.'); return; }
      st().profile.notify = true; C.used('notify_on'); C.save('Alertes activées, uniquement tant que la page est ouverte');
    });
  };
  function notify(text) {
    if (!notifyOn()) return;
    var fail = function () { C.toast('Ce navigateur ne prend pas en charge les alertes de page. Utilisez votre calendrier.'); };
    try { new Notification('Heure de votre médicament', { body: text, tag: 'tr-med', lang: 'he', dir: 'rtl' }); } catch (e) {
      // באנדרואיד אפשר רק דרך service worker, אם כבר קיים באתר
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.showNotification('Heure de votre médicament', { body: text, tag: 'tr-med' }); else fail(); }, fail);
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
    ring.innerHTML = '<p>⏰ C\'est l\'heure : ' + due.map(function (x) { return esc(x.med.name) + ' ' + ltr(x.time); }).join(', ') + '</p><div class="tr-row"><button type="button" class="tr-b tr-main" data-ring="took">Je l\'ai pris</button><button type="button" class="tr-b" data-ring="later">Fermer</button></div>';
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
    notify(due.map(function (x) { return (noName() ? 'Rappel personnel' : x.med.name) + ' ' + x.time; }).join(', '));
  };
  setInterval(function () { TR.tick(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) TR.tick(); });
  setTimeout(function () { TR.tick(); }, 1500);
})();
