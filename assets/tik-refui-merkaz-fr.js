// התיק הרפואי: מרכז התזכורות. מסך אחד "מה מחכה לי", וקובץ יומן אחד לכל התזכורות.
// הכול נשאר בטלפון. כותרות יוצאות רק לקובץ או ליומן שהמשתמש בוחר. המנוע (למעלה) טהור ונבדק ב-node.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  if (!M) return;
  var QUIET = 'Rappel personnel';
  var BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var TIME = /^([01]\d|2[0-3]):[0-5]\d$/, DATE = /^\d{4}-\d{2}-\d{2}$/;

  function cfg(s) { return (s.profile && s.profile.rem) || {}; }
  function own(s) { return (cfg(s).own || []).filter(function (r) { return r && DATE.test(r.date || '') && r.text; }); }
  function add(date, n) { return M.fromNum(M.num(date) + n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function safe(id) { return String(id).replace(/[^A-Za-z0-9_-]/g, ''); }
  function weekday(date) { return new Date(M.num(date) * 864e5).getUTCDay(); }
  function addMonths(date, n) {
    var y = +date.slice(0, 4), m = +date.slice(5, 7) - 1 + n, d = +date.slice(8, 10);
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(d, new Date(Date.UTC(y, m + 1, 0)).getUTCDate()));
  }
  function every(r) { return Math.max(1, Math.min(99, parseInt(r.every, 10) || 1)); }
  // המופע הראשון של תזכורת אישית מתאריך from והלאה. '' = אין
  function nextOn(r, from) {
    var d = anyNext(r, from);
    return r.till && d > r.till ? '' : d;
  }
  function anyNext(r, from) {
    var start = r.date, n = every(r), i, d;
    if (!r.freq || r.freq === 'once') return start >= from ? start : '';
    if (r.freq === 'day') return start >= from ? start : add(start, Math.ceil((M.num(from) - M.num(start)) / n) * n);
    if (r.freq === 'week') {
      var days = (r.days || []).map(Number);
      if (!days.length) days = [weekday(start)];
      var base = M.num(start) - weekday(start);
      d = start >= from ? start : from;
      for (i = 0; i <= 7 * n + 7; i++, d = add(d, 1)) {
        if (days.indexOf(weekday(d)) >= 0 && Math.floor((M.num(d) - base) / 7) % n === 0) return d;
      }
      return '';
    }
    var step = r.freq === 'year' ? 12 * n : n;
    for (i = 0; i < 1300; i++) { d = addMonths(start, i * step); if (d >= from) return d; }
    return '';
  }
  // המופע שעוד לא סומן: אם עבר, מוצג המאוחר ביותר שעבר (ולא ערימה של כל מה שפוספס)
  function pending(r, today) {
    var from = r.last ? add(r.last, 1) : r.date, d = nextOn(r, from > r.date ? from : r.date);
    if (!r.freq || r.freq === 'once') return r.last ? '' : r.date;
    while (d && d < today) {
      var n = nextOn(r, add(d, 1));
      if (!n || n > today) break;
      d = n;
    }
    return d;
  }

  // כל מה שמחכה, ממוין. opts: {backup (תאריך הגיבוי האחרון), hasData, demo}
  function items(s, today, opts) {
    opts = opts || {};
    var out = [], c = cfg(s), did = (s.profile && s.profile.did) || {}, later = (s.profile && s.profile.later) || {};
    var took = s.profile && s.profile.took, taken = took && took.date === today ? took.keys || [] : [];
    function push(x) {
      // דחייה מזיזה רק קדימה, ושורה שנדחתה אומרת מה התאריך המקורי
      if (later[x.key] > today && later[x.key] > x.date) {
        x.sub = 'Reporté (initialement ' + M.he(x.date) + ')' + (x.sub ? ' · ' + x.sub : '');
        x.date = later[x.key];
      } else if (x.date < today) { x.late = true; x.date = today; }
      out.push(x);
    }
    var meds = (s.meds || []).filter(function (m) { return !m.stop; });
    M.dueToday({ meds: meds }, today).forEach(function (x) {
      if (taken.indexOf(x.key) >= 0) return;
      push({ key: 'm_' + x.key, kind: 'med', id: x.med.id, take: x.key, date: today, time: x.time, title: x.med.name, sub: x.med.dose || '' });
    });
    meds.forEach(function (m) {
      var r = M.renewal(m, today), rx = m.rx || 'ok';
      if (m.kind === 'treatment' || rx === 'asked') return;
      if (rx === 'need') push({ key: 'rx_' + m.id, kind: 'rx', id: m.id, date: today, title: 'Demander une ordonnance : ' + m.name, sub: '' });
      else if (r && !(rx === 'got' && r.low)) push({ key: 'rx_' + m.id, kind: 'rx', id: m.id, date: r.askBy, title: 'Demander une ordonnance : ' + m.name, sub: 'Se termine vers le ' + M.he(r.out) });
    });
    (s.doctors || []).forEach(function (d) {
      var date = String(d.next || '').slice(0, 10), time = String(d.next || '').slice(11, 16);
      if (!DATE.test(date) || date < today) return;
      var key = 'v_' + d.id + '_' + date, prep = 'prep_' + d.id + '_' + date;
      if (!did[prep] && !did[key]) push({ key: prep, kind: 'prep', id: d.id, date: add(date, -1), title: 'Préparer la page du rendez-vous : ' + d.name, sub: 'Rendez-vous le ' + M.he(date) });
      if (!did[key]) push({ key: key, kind: 'visit', id: d.id, date: date, time: TIME.test(time) ? time : '', title: 'Rendez-vous : ' + d.name, sub: d.place || '' });
    });
    (s.tasks || []).forEach(function (k) {
      if (k.done) return;
      if (k.type === 'practice') {
        if ((k.dates || []).indexOf(today) < 0) push({ key: 'p_' + k.id, kind: 'practice', id: k.id, date: today, time: TIME.test(c.practiceTime || '') ? c.practiceTime : '', title: 'Exercice : ' + k.text, sub: '' });
        return;
      }
      if (k.expires) push({ key: 't_' + k.id, kind: 'task', id: k.id, date: add(k.expires, -7), title: k.text, sub: (k.expires < today ? 'Expire le ' : 'Valable jusqu\'au ') + M.he(k.expires) });
      else if (k.waiting) push({ key: 't_' + k.id, kind: 'task', id: k.id, date: k.due || today, title: 'Vérifier si une réponse est arrivée : ' + k.text, sub: '' });
      else if (k.due) push({ key: 't_' + k.id, kind: 'task', id: k.id, date: k.due, title: k.text, sub: k.due < today ? 'Pas encore marqué comme fait' : '' });
    });
    if (TIME.test(c.logTime || '') && !(s.logs || []).some(function (l) { return l.date === today; })) {
      push({ key: 'log_' + today, kind: 'log', date: today, time: c.logTime, title: 'Journal du jour : comment je vais aujourd\'hui', sub: '' });
    }
    if (c.backup !== false && !opts.demo && opts.hasData) {
      push({ key: 'backup', kind: 'backup', date: opts.backup ? add(opts.backup, 30) : today, title: 'Enregistrer une sauvegarde de votre fichier', sub: opts.backup ? 'Dernière sauvegarde : ' + M.he(opts.backup) : 'Aucune sauvegarde enregistrée pour l\'instant' });
    }
    own(s).forEach(function (r) {
      var key = 'o_' + r.id;
      if (r.kind === 'vaada') {
        [14, 2, 0].forEach(function (n) {
          var d = add(r.date, -n), k = key + '_' + n;
          if (d < today || did[k]) return;
          push({ key: k, kind: 'vaada', id: r.id, date: d, time: n ? '' : r.time || '', title: (n === 14 ? 'Deux semaines avant la commission : ' : n === 2 ? 'Deux jours avant la commission : ' : 'Commission médicale : ') + r.text, sub: 'La commission a lieu le ' + M.he(r.date) });
        });
        return;
      }
      var d = pending(r, today);
      if (d) push({ key: key, kind: 'own', id: r.id, occ: d, date: d, time: r.time || '', title: r.text, sub: freqText(r) });
    });
    return out.sort(function (a, b) { var x = a.date + (a.time || '99'), y = b.date + (b.time || '99'); return x < y ? -1 : x > y ? 1 : 0; });
  }
  function groups(list, today) {
    var week = add(today, 7);
    return {
      today: list.filter(function (x) { return x.date <= today; }),
      week: list.filter(function (x) { return x.date > today && x.date <= week; }),
      later: list.filter(function (x) { return x.date > week; })
    };
  }
  var UNIT = { day: ['Tous les jours', 'jours'], week: ['Toutes les semaines', 'Semaines'], month: ['Tous les mois', 'mois'], year: ['Tous les ans', 'ans'] };
  function freqText(r) {
    var u = UNIT[r.freq];
    return !u ? '' : every(r) === 1 ? u[0] : 'Tous les ' + every(r) + ' ' + u[1];
  }

  // ---------- יומן ----------
  function rrule(r) {
    if (!UNIT[r.freq]) return '';
    var q = 'FREQ=' + { day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY', year: 'YEARLY' }[r.freq], n = every(r), d = +r.date.slice(8, 10);
    if (n > 1) q += ';INTERVAL=' + n;
    if (r.freq === 'week') {
      if (r.days && r.days.length) q += ';BYDAY=' + r.days.map(function (x) { return BYDAY[x]; }).join(',');
      q += ';WKST=SU';
    }
    // 29-31 בחודש: בחודש קצר מצלצל ביום האחרון, ולא מדלג
    if (d > 28 && (r.freq === 'month' || r.freq === 'year')) {
      var days = []; for (var i = 28; i <= d; i++) days.push(i);
      q += (r.freq === 'year' ? ';BYMONTH=' + +r.date.slice(5, 7) : '') + ';BYMONTHDAY=' + days.join(',') + ';BYSETPOS=-1';
    }
    if (r.till) q += ';UNTIL=' + r.till.replace(/-/g, '') + 'T235959';
    return q;
  }
  // האירועים שאינם תרופות (התרופות נבנות ב-M.medsIcs). alarms יחסית לתחילת האירוע
  function events(s, today, opts) {
    opts = opts || {};
    var out = [], c = cfg(s);
    function ev(uid, date, time, title, rule, alarms) {
      out.push({ uid: uid, date: date, time: TIME.test(time || '') ? time : '', title: title, rule: rule || '', alarms: alarms || (TIME.test(time || '') ? ['PT0M'] : ['PT9H']) });
    }
    (s.doctors || []).forEach(function (d) {
      var date = String(d.next || '').slice(0, 10), time = String(d.next || '').slice(11, 16);
      if (!DATE.test(date) || date < today) return;
      var timed = TIME.test(time);
      ev('trv-' + safe(d.id) + '-' + date, date, time, 'Rendez-vous : ' + d.name, '', timed ? ['-P1D', '-PT1H'] : ['-PT15H', 'PT9H']);
      if (add(date, -1) >= today) ev('trp-' + safe(d.id) + '-' + date, add(date, -1), '', 'Préparer la page du rendez-vous : ' + d.name);
    });
    (s.tasks || []).forEach(function (k) {
      if (k.done) return;
      var id = 'trt-' + safe(k.id);
      if (k.type === 'practice') { if (TIME.test(c.practiceTime || '')) ev(id + '-pr', today, c.practiceTime, 'Exercice : ' + k.text, 'FREQ=DAILY'); return; }
      if (k.expires) { if (k.expires >= today) { ev(id + '-exp', add(k.expires, -7) > today ? add(k.expires, -7) : today, '', 'Expire le ' + M.he(k.expires) + ': ' + k.text); out[out.length - 1].slide = true; } }
      else if (k.due && k.due >= today) ev(id + '-due', k.due, '', (k.waiting ? 'Vérifier si une réponse est arrivée : ' : '') + k.text);
    });
    if (TIME.test(c.logTime || '')) ev('trl-log', today, c.logTime, 'Journal du jour : comment je vais aujourd\'hui', 'FREQ=DAILY');
    if (c.backup !== false) {
      var due = opts.backup && add(opts.backup, 30) > today ? add(opts.backup, 30) : today;
      if (+due.slice(8, 10) > 28) due = due.slice(0, 8) + '28';
      ev('trb-backup', due, '', 'Enregistrer une sauvegarde de votre fichier', 'FREQ=MONTHLY');
    }
    own(s).forEach(function (r) {
      var uid = 'tro-' + safe(r.id), timed = TIME.test(r.time || '');
      if (r.kind === 'vaada') {
        if (r.date >= today) ev(uid, r.date, r.time, 'Commission médicale : ' + r.text, '', timed ? ['-P14D', '-P2D', '-PT2H'] : ['-P13DT15H', '-P1DT15H', 'PT9H']);
        return;
      }
      var rule = rrule(r), from = nextOn(r, today);
      if (from) ev(uid, rule ? from : r.date, r.time, r.text, rule);
    });
    return out;
  }
  // חתימה: מה שאם השתנה צריך לייצא שוב. תאריך ההתחלה של אירוע חוזר זז מעצמו ולכן לא נכלל
  function sig(e, quiet) { return [e.rule || e.slide ? '' : e.date, e.time, e.title, e.rule, e.alarms.join(' '), quiet ? 1 : 0].join('|'); }
  function medSig(m, today, quiet) {
    var r = M.renewal(m, today);
    return JSON.stringify([m.name, m.dose, m.stop || '', M.remindTimes(m), m.days || [], r && r.out, quiet ? 1 : 0]);
  }

  // קובץ אחד. opts: {today, now, quiet, url, onlyNew, backup}. מחזיר גם מה לזכור (sent, meds)
  function calendar(s, opts) {
    var today = opts.today, quiet = !!opts.quiet, now = opts.now || new Date();
    var before = cfg(s).sent || {}, sent = {}, count = 0, cancelled = 0;
    var meds = (s.meds || []).filter(function (m) { return !opts.onlyNew || m.calSig !== medSig(m, today, quiet); });
    var med = M.medsIcs(meds, { today: today, now: now, noName: quiet, url: opts.url });
    var stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var seq = Math.max(0, Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 60000));
    var lines = [];
    function compact(d) { return d.replace(/-/g, ''); }
    function write(uid, date, time, title, rule, alarms, cancel) {
      lines.push('BEGIN:VEVENT', 'UID:' + uid + '@hakelim.com', 'DTSTAMP:' + stamp, 'SEQUENCE:' + seq);
      if (time) lines.push('DTSTART:' + compact(date) + 'T' + time.replace(':', '') + '00', 'DURATION:PT30M');
      else lines.push('DTSTART;VALUE=DATE:' + compact(date), 'DTEND;VALUE=DATE:' + compact(add(date, 1)), 'TRANSP:TRANSPARENT');
      if (rule) lines.push('RRULE:' + rule);
      lines.push('SUMMARY:' + M.icsText(title));
      if (opts.url && !quiet) lines.push('DESCRIPTION:' + M.icsText('Créé dans le dossier médical personnel : ' + opts.url));
      if (cancel) lines.push('STATUS:CANCELLED');
      alarms.forEach(function (a) { lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + M.icsText(title), 'TRIGGER:' + a, 'END:VALARM'); });
      lines.push('END:VEVENT');
    }
    events(s, today, opts).forEach(function (e) {
      var g = sig(e, quiet);
      sent[e.uid] = [g, e.rule ? '9999-12-31' : e.date];
      if (opts.onlyNew && before[e.uid] && before[e.uid][0] === g) return;
      write(e.uid, e.date, e.time, quiet ? QUIET : e.title, e.rule, e.alarms);
      count++;
    });
    // מה שיצא בעבר וכבר לא קיים (פגישה שהוזזה, תזכורת שנמחקה או בוטלה): קובץ ביטול. מה שעבר נשאר כמו שהוא
    Object.keys(before).forEach(function (uid) {
      if (sent[uid] || before[uid][1] < today) return;
      write(uid, before[uid][1] === '9999-12-31' ? today : before[uid][1], '', 'Annulé : ' + QUIET, '', [], true);
      cancelled++;
    });
    var extra = lines.map(M.icsFold).join('\r\n');
    var text = extra ? med.text.replace('END:VCALENDAR\r\n', function () { return extra + '\r\nEND:VCALENDAR\r\n'; }) : med.text;
    var total = count + med.take + med.renew;
    return { text: text, count: total, cancelled: cancelled + med.cancelled, sent: sent, meds: med.meds };
  }
  function gcalUrl(e, quiet) {
    function compact(d) { return d.replace(/-/g, ''); }
    var dates;
    if (e.time) {
      var mins = +e.time.slice(0, 2) * 60 + +e.time.slice(3) + 30;
      dates = compact(e.date) + 'T' + e.time.replace(':', '') + '00/' + compact(add(e.date, Math.floor(mins / 1440))) + 'T' + pad(Math.floor(mins / 60) % 24) + pad(mins % 60) + '00';
    } else dates = compact(e.date) + '/' + compact(add(e.date, 1));
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(quiet ? QUIET : e.title) + '&dates=' + dates + (e.rule ? '&recur=' + encodeURIComponent('RRULE:' + e.rule) : '');
  }
  // האירוע ביומן שמתאים לשורה במסך
  function eventFor(list, x) {
    var uid = x.kind === 'visit' ? 'trv-' + safe(x.id) + '-' + x.key.slice(-10) : x.kind === 'prep' ? 'trp-' + safe(x.id) + '-' + x.key.slice(-10) :
      x.kind === 'log' ? 'trl-log' : x.kind === 'backup' ? 'trb-backup' : x.kind === 'own' || x.kind === 'vaada' ? 'tro-' + safe(x.id) : '';
    var task = x.kind === 'task' || x.kind === 'practice' ? 'trt-' + safe(x.id) + '-' : '';
    return list.filter(function (e) { return e.uid === uid || (task && e.uid.indexOf(task) === 0); })[0] || null;
  }

  var api = { QUIET: QUIET, nextOn: nextOn, pending: pending, items: items, groups: groups, events: events, calendar: calendar, medSig: medSig, rrule: rrule, gcalUrl: gcalUrl, eventFor: eventFor };
  if (node) { module.exports = api; return; }

  // ---------- המסך ----------
  var TR = root.TR, C = TR && TR.core;
  if (!C) return;
  TR.merkaz = api;
  var views = TR.views, acts = TR.acts, esc = C.esc, btn = C.btn;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  var HONEST = 'Votre téléphone vous rappellera via son calendrier. La page elle-même ne peut pas sonner lorsqu\'elle est fermée.';
  var WEEK = ['Premier', 'lundi', 'Troisième', 'mercredi', 'jeudi', 'Sixième', 'Chabbat'];
  var undo = null;
  function S() { return TR.state; }
  function today() { return C.today(); }
  function quiet() { return !!S().profile.calNoName; }
  function rem() { var p = S().profile; return p.rem && typeof p.rem === 'object' ? p.rem : (p.rem = {}); }
  function backupDate() { try { return (root.localStorage.getItem('tr-backup') || '').slice(0, 10); } catch (e) { return ''; } }
  function hasData() { var s = S(); return ['meds', 'doctors', 'logs', 'docs', 'tasks'].some(function (k) { return (s[k] || []).length; }); }
  function list() { return items(S(), today(), { backup: backupDate(), hasData: hasData(), demo: S().demo }); }
  function calList() { return events(S(), today(), { backup: backupDate() }); }
  function commit(msg) { if (S().demo) C.render(); else C.save(msg); }
  function find(key) { return list().filter(function (x) { return x.key === key; })[0]; }
  function record(key) { return (rem().own || []).filter(function (r) { return r.id === key; })[0]; }

  var DONE = { med: 'Je l\'ai pris', rx: 'Demandé', visit: 'Je suis allé', backup: 'Enregistrer une copie', log: 'Noter' };
  function row(x, cal) {
    var e = eventFor(cal, x);
    return '<li><span>' + (x.time ? '<b dir="ltr">' + esc(x.time) + '</b> · ' : '') + '<b>' + esc(x.title) + '</b> <small>' + (x.date > today() ? 'Jour ' + C.weekday(x.date) + ' ' + M.he(x.date) : x.late ? '⚠️ En retard' : '') + (x.sub ? ' · ' + esc(x.sub) : '') + '</small></span>' +
      '<div class="tr-row">' + btn('mz_done', DONE[x.kind] || 'Fait', x.key, 'tr-sm') + btn('mz_later', 'Reporter', x.key, 'tr-sm') +
      (x.kind === 'prep' ? btn('prep', 'Préparer maintenant', x.id, 'tr-sm') : '') + (x.kind === 'rx' ? btn('rx', 'Formulation de la demande', x.id, 'tr-sm') : '') +
      (x.kind === 'med' ? btn('rem', 'heures', x.id, 'tr-sm') : '') +
      (e ? btn('mz_gcal', 'Vers Google Agenda', x.key, 'tr-sm') : '') + (x.kind === 'own' || x.kind === 'vaada' ? btn('mz_edit', 'Modifier', x.id, 'tr-sm') : '') + '</div></li>';
  }
  views.reminders = function () {
    if (TR.locked && TR.locked()) return '';
    var g = groups(list(), today()), cal = calList(), sentBefore = Object.keys(rem().sent || {}).length > 0;
    function block(title, a, empty) { return '<div class="tr-card"><h3>' + title + '</h3>' + (a.length ? '<ul class="tr-list">' + a.map(function (x) { return row(x, cal); }).join('') + '</ul>' : '<p class="tr-mute">' + empty + '</p>') + '</div>'; }
    var time = function (k, label) { return '<div class="tr-f"><label for="mz-' + k + '">' + label + '</label><input id="mz-' + k + '" type="time" data-chg="mz_time" data-id="' + k + '" value="' + esc(rem()[k] || '') + '"></div>'; };
    return '<div class="tr-bayit"><h3 tabindex="-1">Ce qui m\'attend</h3>' + btn('tab', '← Retour', 'home', 'tr-quiet') + '</div>' +
      (S().demo ? '<p class="tr-soft">Ceci est un exemple : les modifications faites ici ne sont pas enregistrées. ' + btn('start', 'Ouvrir mon propre fichier', '', 'tr-sm') + '</p>' : '') +
      (undo ? '<p class="tr-soft" role="status">Marqué. ' + btn('mz_undo', 'Annuler', '', 'tr-sm') + '</p>' : '') +
      '<div class="tr-row">' + btn('mz_edit', '+ Rappel personnel', '', 'tr-main') + btn('mz_vaada', '+ Commission médicale') + '</div>' +
      block('Aujourd\'hui', g.today, 'Rien pour aujourd\'hui. Vous pouvez vous reposer.') + block('Cette semaine', g.week, 'Rien cette semaine.') + (g.later.length ? block('Plus tard', g.later, '') : '') +
      '<div class="tr-card"><h3>⏰ Vers le calendrier de votre téléphone</h3><p><b>' + HONEST + '</b></p>' +
      '<label class="tr-check"><input type="checkbox" data-chg="mz_quiet"' + (quiet() ? ' checked' : '') + '> <span>Titre discret : le calendrier affichera seulement « ' + QUIET + '"</span></label>' +
      '<p class="tr-mute">Pour toute personne dont le calendrier est partagé ou visible sur l\'écran verrouillé. Un calendrier synchronisé est stocké chez le fournisseur du calendrier.</p>' +
      '<div class="tr-row">' + (sentBefore ? btn('mz_cal', 'Seulement ce qui a changé depuis la dernière fois', 'new', 'tr-main') + btn('mz_cal', 'Tout à nouveau', 'all') : btn('mz_cal', 'Ajouter tous les rappels au calendrier', 'all', 'tr-main')) + btn('mz_send', 'Envoyer à une personne de soutien', '') + '</div>' +
      '<p class="tr-mute">Un fichier va être téléchargé. Ouvrez-le et confirmez « Ajouter au calendrier ». Certains calendriers ne mettent pas à jour ni ne suppriment d\'après un fichier, créent des doublons ou ignorent l\'alarme : vérifiez votre calendrier après l\'ajout.</p></div>' +
      '<div class="tr-card"><h3>De quoi vous rappeler</h3>' + time('logTime', 'Journal du jour à (vide = aucun)') + time('practiceTime', 'Exercice entre les séances à (vide = aucune alarme)') +
      '<label class="tr-check"><input type="checkbox" data-chg="mz_backup"' + (rem().backup === false ? '' : ' checked') + '> <span>Sauvegarder une fois par mois</span></label>' +
      '<p class="tr-mute">Médicaments, ordonnances, rendez-vous, orientations et examens sont ajoutés automatiquement à partir de ce qui est noté dans votre fichier.</p></div>';
  };

  acts.mz_time = function (k, el) { rem()[k] = el.value.slice(0, 5); C.used('mz_time'); commit('Enregistré ✓'); };
  acts.mz_backup = function (_, el) { rem().backup = el.checked; commit(); };
  acts.mz_quiet = function (_, el) { S().profile.calNoName = el.checked; commit(); };

  acts.mz_done = function (key) {
    var x = find(key), s = S(), t = today();
    if (!x) { C.render(); return; }
    if (s.profile.later) delete s.profile.later[key];
    if (x.kind === 'backup') { C.used('mz_done'); acts.backup(); return; }
    if (x.kind === 'log') { C.go('log'); return; }
    if (x.kind === 'med') {
      var was = s.profile.took, keys = was && was.date === t ? was.keys : [];
      s.profile.took = { date: t, keys: keys.concat(x.take) };
      undo = function () { s.profile.took = { date: t, keys: s.profile.took.keys.filter(function (k) { return k !== x.take; }) }; };
    } else if (x.kind === 'rx') {
      var m = C.med(x.id), rx = m.rx; m.rx = 'asked';
      undo = function () { m.rx = rx || 'ok'; };
    } else if (x.kind === 'task') {
      var k = M.byId(s.tasks, x.id), at = k.doneAt; k.done = true; k.doneAt = t;
      undo = function () { k.done = false; k.doneAt = at || ''; };
    } else if (x.kind === 'practice') {
      var p = M.byId(s.tasks, x.id); p.dates = (p.dates || []).concat(t);
      undo = function () { p.dates = p.dates.filter(function (d) { return d !== t; }); };
    } else if (x.kind === 'own') {
      var r = record(x.id), last = r.last;
      r.last = x.occ > t ? x.occ : t;
      undo = function () { r.last = last || ''; };
    } else {
      var did = s.profile.did = s.profile.did || {};
      did[x.key] = t;
      undo = function () { delete s.profile.did[x.key]; };
    }
    C.used('mz_done'); commit();
  };
  acts.mz_undo = function () { if (!undo) return; undo(); undo = null; commit(); };
  acts.mz_later = function (key) {
    C.sheet('Reporter', '<p>Reporter de combien de temps ?</p><div class="tr-row">' + [[1, '1 jour'], [3, '3 jours'], [7, '1 semaine']].map(function (o) { return btn('mz_later_set', o[1], o[0] + ':' + key, o[0] === 1 ? 'tr-main' : ''); }).join('') + btn('close', 'Annuler') + '</div><p class="tr-mute">Cela reporte ici, dans votre fichier. Un rappel déjà présent dans le calendrier de votre téléphone ne sera pas déplacé.</p>');
  };
  acts.mz_later_set = function (v) {
    var i = v.indexOf(':'), p = S().profile, later = p.later = p.later || {}, t = today();
    Object.keys(later).forEach(function (k) { if (later[k] <= t) delete later[k]; });
    var key = v.slice(i + 1), x = find(key);
    later[key] = add(x && x.date > t ? x.date : t, +v.slice(0, i));
    undo = null; C.closeSheet(); C.used('mz_later'); commit('Reporté ✓');
  };

  function edit(r, vaada) {
    var isNew = !r.id;
    var fields = [
      { k: 'text', l: vaada ? 'Quelle commission' : 'De quoi vous rappeler', v: r.text, req: true, ph: vaada ? 'Commission médicale' : 'Autre chose' },
      { k: 'date', l: vaada ? 'Date de la commission' : 'Quand (ou à partir de quelle date)', t: 'date', v: r.date || today(), req: true },
      { k: 'time', l: 'Heure (facultatif)', t: 'time', v: r.time }
    ];
    if (!vaada) fields.push(
      { k: 'freq', l: 'Fréquence', t: 'select', o: [['once', 'Une fois'], ['day', 'Tous les quelques jours'], ['week', 'Toutes les quelques semaines'], ['month', 'Tous les quelques mois'], ['year', 'Tous les quelques ans']], v: r.freq || 'once' },
      { k: 'every', l: 'Intervalle (1 = chaque jour / semaine / mois)', t: 'number', v: r.every || 1 },
      { k: 'days', l: 'Hebdomadaire : quels jours (aucune case cochée = le jour de la date)', t: 'checks', o: WEEK.map(function (d, i) { return [String(i), d]; }), v: (r.days || []).map(String) });
    C.form(vaada ? 'Commission médicale' : 'Rappel personnel', fields, function (o) {
      if (!o.date || !o.text) return 'Un texte et une date sont requis.';
      var all = rem().own = rem().own || [], x = isNew ? { id: TR.db.uid(), kind: vaada ? 'vaada' : 'free' } : r;
      x.text = o.text; x.date = o.date; x.time = String(o.time || '').slice(0, 5);
      if (!vaada) { x.freq = o.freq; x.every = every(o); x.days = o.freq === 'week' ? (o.days || []).map(Number) : []; }
      x.last = '';
      if (isNew) all.push(x);
      C.used(vaada ? 'mz_vaada' : 'mz_own'); commit('Enregistré ✓');
    }, isNew ? (vaada ? { intro: '<p class="tr-mute">Rappels deux semaines avant et deux jours avant.</p>' } : {}) : { del: function () { rem().own = (rem().own || []).filter(function (z) { return z.id !== r.id; }); commit(); } });
  }
  acts.mz_edit = function (id) { var r = id && record(id); edit(r || {}, !!r && r.kind === 'vaada'); };
  acts.mz_vaada = function () { edit({}, true); };

  acts.mz_gcal = function (key) {
    var x = find(key), e = x && eventFor(calList(), x);
    if (!e) return;
    C.used('mz_gcal');
    root.open(gcalUrl(e, quiet()), '_blank', 'noopener');
  };

  function build(onlyNew) {
    var r = calendar(S(), { today: today(), quiet: quiet(), url: PAGE, onlyNew: onlyNew, backup: backupDate() });
    if (!r.count && !r.cancelled) { C.toast(onlyNew ? 'Rien n\'a changé depuis la dernière fois.' : 'Rien à ajouter au calendrier pour l\'instant.'); return null; }
    return r;
  }
  function remember(r) {
    r.meds.forEach(function (x) { var m = C.med(x.id); if (m) { m.calTimes = x.times; m.calRx = x.rx; } });
    S().meds.forEach(function (m) { m.calSig = medSig(m, today(), quiet()); });
    rem().sent = r.sent;
    commit();
  }
  function done(r) {
    C.sheet('Fichier de calendrier téléchargé', '<p><b>Ouvrez maintenant le fichier tizkorot.ics et confirmez son ajout à votre calendrier.</b></p><p>Dans le fichier : ' + r.count + ' rappels' + (r.cancelled ? ', et ' + r.cancelled + ' annulations' : '') + '.</p>' +
      (r.cancelled ? '<p class="tr-soft">Tous les calendriers ne suppriment pas d\'après un fichier. Si un ancien rappel est toujours là, supprimez-le dans le calendrier.</p>' : '') +
      '<p class="tr-mute">' + HONEST + '</p><div class="tr-row">' + btn('close', 'Fermer', '', 'tr-main') + '</div>');
  }
  function download(r) { C.download('tizkorot.ics', new Blob([r.text], { type: 'text/calendar;charset=utf-8' })); }
  acts.mz_cal = function (mode) {
    var r = build(mode === 'new');
    if (!r) return;
    download(r); C.used('mz_ics'); remember(r); done(r);
  };
  // למלווה תמיד הקובץ המלא; זה לא משנה את מה שרשום כ"כבר אצלי ביומן"
  acts.mz_send = function () {
    C.sheet('Envoyer les rappels à une personne de soutien', '<p>Le même fichier de calendrier, pour que leur téléphone sonne aussi.</p><p class="tr-soft">' + (quiet() ? 'Titre discret activé : le fichier indique seulement « ' + QUIET + '".' : 'Le fichier contient les noms des médicaments, rendez-vous et rappels. Toute personne qui le reçoit peut les voir.') + '</p><div class="tr-row">' + btn('mz_share', 'to send', '', 'tr-main') + btn('close', 'Annuler') + '</div>');
  };
  acts.mz_share = function () {
    var r = build(false);
    if (!r) return;
    C.used('mz_share');
    var nav = root.navigator, file = root.File && new root.File([r.text], 'tizkorot.ics', { type: 'text/calendar' });
    C.closeSheet();
    var fallback = function () { download(r); C.toast('Le fichier a été téléchargé. Joignez-le à un message.'); };
    if (file && nav.canShare && nav.canShare({ files: [file] })) nav.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); });
    else fallback();
  };
})(typeof window !== 'undefined' ? window : this);
