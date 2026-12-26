/* מערכת שעות: מזינים פעם אחת, שמור במכשיר, נפתח על היום, כמה ילדים וכיתות, שיתוף והדפסה.
   באפליקציית אנדרואיד (window.HakelimApp) המערכת נשלחת גם להתראת הבוקר "מה יש היום". */
(function () {
  var host = document.getElementById('ms-host'); if (!host) return;
  var OLD = 'kelim_maarechet_shaot_es', KEY = 'kelim_maarechet_v2_es';
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  function tx(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var DAYS = tx({ he: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    es: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    ru: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"] });
  function blank(name) { return { name: name || '', rows: 8, fri: true, hours: false, color: '#e8f0ff', c: {} }; }
  var S = { v: 2, cur: 0, ps: [blank()], rem: { on: false, h: 7, m: 0 } };
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.ps && s.ps.length) { S = s; if (!S.rem) S.rem = { on: false, h: 7, m: 0 }; return; }
      var o = JSON.parse(localStorage.getItem(OLD) || 'null');
      if (o) { var p = blank(); for (var k in o) p[k] = o[k]; S.ps = [p]; }
    } catch (e) {}
  }
  load();
  function P() { return S.ps[S.cur] || S.ps[0]; }
  function esc(v) { return String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function used(how) { try { window.toolUsed && window.toolUsed('maarechet_shaot' + (LG === 'he' ? '' : '_' + LG), { how: how }); } catch (e) {} }

  // ---------- שיעורים של יום ----------
  function lessons(p, d) {
    var out = [];
    if (d > 5 || (d === 5 && !p.fri)) return out;
    for (var r = 0; r < p.rows; r++) {
      var v = (p.c[r + '_' + d] || '').trim();
      if (v) out.push({ n: r + 1, t: v, h: (p.c['h' + r] || '').trim() });
    }
    return out;
  }
  var todayD = new Date().getDay(); // 0 = ראשון
  var view = todayD;
  function nextStudyDay(d) {
    var p = P(), guard = 0;
    while (guard++ < 7 && (d > 5 || (d === 5 && !p.fri))) d = (d + 1) % 7;
    return d;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    pushToApp();
  }

  // ---------- גשר לאפליקציה ----------
  function pushToApp() {
    var A = window.HakelimApp; if (!A || !A.setSchedule) return;
    try {
      var data = { profiles: S.ps.map(function (p) {
        var days = {};
        for (var d = 0; d < 6; d++) days[d] = lessons(p, d).map(function (l) { return l.t; }).join(' · ');
        return { name: p.name || '', days: days };
      }) };
      A.setSchedule(JSON.stringify(data));
    } catch (e) {}
  }

  // ---------- ציור ----------
  var tabsEl = document.getElementById('ms-views'), todayEl = document.getElementById('ms-today');
  var profEl = document.getElementById('ms-profiles');

  function drawProfiles() {
    var h = '';
    S.ps.forEach(function (p, i) {
      h += '<button type="button" data-i="' + i + '" aria-pressed="' + (i === S.cur) + '">' + esc(p.name || (tx({ he: 'Horario ', en: 'Timetable ', es: 'Horario ', ru: 'Расписание ' }) + (i + 1))) + '</button>';
    });
    h += '<button type="button" data-add="1" class="ms-add" aria-label="' + tx({ he: 'Agregar un niño o una clase', en: 'Add a child or class', es: 'Agregar un niño o una clase', ru: 'Добавить ребёнка или класс' }) + '">' + tx({ he: '+ Niño / clase', en: '+ Add child / class', es: '+ Niño / clase', ru: '+ Ребёнок / класс' }) + '</button>';
    profEl.innerHTML = h;
  }
  profEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.add) {
      if (S.ps.length >= 8) return;
      S.ps.push(blank()); S.cur = S.ps.length - 1; save(); used('profile_add'); syncControls(); drawAll(); setTab('week'); return;
    }
    S.cur = +b.dataset.i; save(); syncControls(); drawAll();
  });
  var delBtn = document.getElementById('ms-del');
  delBtn.addEventListener('click', function () {
    if (S.ps.length < 2) return;
    if (!confirm(tx({ he: '¿Eliminar el horario «', en: 'Delete the timetable “', es: '¿Eliminar el horario «', ru: 'Удалить расписание «' }) + (P().name || tx({ he: 'Sin nombre', en: 'untitled', es: 'sin nombre', ru: 'без названия' })) + tx({ he: '"?', en: '”?', es: '»?', ru: '»?' }))) return;
    S.ps.splice(S.cur, 1); S.cur = 0; save(); syncControls(); drawAll();
  });

  function drawToday() {
    var p = P(), d = view, L = lessons(p, d), label = DAYS[d];
    var isToday = d === todayD;
    var navNext = '<button type="button" class="btn btn-line btn-sm" data-go="1" aria-label="' + tx({ he: 'Día siguiente', en: 'Next day', es: 'Día siguiente', ru: 'Следующий день' }) + '">' + tx({ he: 'Día siguiente', en: 'Next day', es: 'Día siguiente', ru: 'Следующий' }) + ' ›</button>';
    var navPrev = '<button type="button" class="btn btn-line btn-sm" data-go="-1" aria-label="' + tx({ he: 'Día anterior', en: 'Previous day', es: 'Día anterior', ru: 'Предыдущий день' }) + '">‹ ' + tx({ he: 'Día anterior', en: 'Previous day', es: 'Día anterior', ru: 'Предыдущий' }) + '</button>';
    var h = '<div class="ms-daynav">' + (LG === 'he' ? navNext : navPrev) +
      '<div class="ms-dayname"><b>' + (isToday ? tx({ he: 'Hoy · ', en: 'Today · ', es: 'Hoy · ', ru: 'Сегодня · ' }) : '') + tx({ he: '', en: '', es: '', ru: '' }) + label + '</b>' + (p.name ? '<span>' + esc(p.name) + '</span>' : '') + '</div>' +
      (LG === 'he' ? navPrev : navNext) + '</div>';
    if (d > 5 || (d === 5 && !p.fri)) {
      h += '<p class="ms-empty">' + tx({ he: 'No hay clases el ', en: 'No school on ', es: 'No hay clases este día: ', ru: 'Нет занятий: ' }) + label + '. <button type="button" class="btn btn-gold btn-sm" data-go="next">' + tx({ he: 'Ver el próximo día de clases', en: 'Show the next school day', es: 'Mostrar el próximo día de clases', ru: 'Показать следующий учебный день' }) + '</button></p>';
    } else if (!L.length) {
      h += '<p class="ms-empty">' + tx({ he: 'No ha escrito materias para el ', en: 'No subjects entered yet for ', es: 'No ha escrito materias para: ', ru: 'Предметы ещё не вписаны: ' }) + label + '. <button type="button" class="btn btn-gold btn-sm" data-edit="1">' + tx({ he: 'Completar el horario', en: 'Fill in the timetable', es: 'Completar el horario', ru: 'Заполнить расписание' }) + '</button></p>';
    } else {
      h += '<ol class="ms-list">';
      L.forEach(function (l) { h += '<li><span class="ms-ln">' + l.n + '</span><b>' + esc(l.t) + '</b>' + (l.h ? '<em dir="ltr">' + esc(l.h) + '</em>' : '') + '</li>'; });
      h += '</ol>';
    }
    todayEl.innerHTML = h;
  }
  todayEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.edit) { setTab('week'); return; }
    if (b.dataset.go === 'next') { view = nextStudyDay((view + 1) % 7); drawToday(); return; }
    if (b.dataset.go) { view = (view + (+b.dataset.go) + 7) % 7; drawToday(); }
  });

  function drawTable() {
    var p = P(), days = p.fri ? DAYS.slice(0, 6) : DAYS.slice(0, 5);
    var h = '<table class="ms-tbl" style="--ms-c:' + p.color + '"><thead><tr><th style="width:34px">#</th>';
    if (p.hours) h += '<th style="width:70px">' + tx({ he: 'Hora', en: 'Time', es: 'Hora', ru: 'Время' }) + '</th>';
    days.forEach(function (d) { h += '<th>' + d + '</th>'; });
    h += '</tr></thead><tbody>';
    for (var r = 0; r < p.rows; r++) {
      h += '<tr><td class="ms-n">' + (r + 1) + '</td>';
      if (p.hours) h += '<td><input data-k="h' + r + '" value="' + esc(p.c['h' + r]) + '" aria-label="' + tx({ he: 'Hora, clase ', en: 'Time, lesson ', es: 'Hora, clase ', ru: 'Время, урок ' }) + (r + 1) + '" dir="ltr"></td>';
      days.forEach(function (d, i) { h += '<td><input data-k="' + r + '_' + i + '" value="' + esc(p.c[r + '_' + i]) + '" aria-label="' + tx({ he: '', en: '', es: '', ru: '' }) + d + tx({ he: ', clase ', en: ', lesson ', es: ', clase ', ru: ', урок ' }) + (r + 1) + '"></td>'; });
      h += '</tr>';
    }
    host.innerHTML = h + '</tbody></table>';
  }
  host.addEventListener('input', function (e) {
    var k = e.target.dataset.k; if (k) { P().c[k] = e.target.value; save(); }
  });

  function drawAll() { drawProfiles(); drawToday(); drawTable(); delBtn.hidden = S.ps.length < 2; }

  function setTab(t) {
    document.getElementById('ms-pane-today').hidden = t !== 'today';
    document.getElementById('ms-pane-week').hidden = t !== 'week';
    [].forEach.call(tabsEl.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.dataset.t === t); });
    if (t === 'today') drawToday();
  }
  tabsEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); });

  // ---------- בקרות ----------
  var nm = document.getElementById('ms-name'), rw = document.getElementById('ms-rows'),
      fr = document.getElementById('ms-fri'), hr = document.getElementById('ms-hours');
  function syncControls() {
    var p = P(); nm.value = p.name; rw.value = p.rows; fr.checked = p.fri; hr.checked = p.hours;
    [].forEach.call(document.querySelectorAll('#ms-colors button'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === p.color); });
  }
  nm.addEventListener('input', function () { P().name = nm.value; save(); drawProfiles(); });
  rw.addEventListener('change', function () { P().rows = +rw.value; save(); drawTable(); });
  fr.addEventListener('change', function () { P().fri = fr.checked; save(); drawTable(); });
  hr.addEventListener('change', function () { P().hours = hr.checked; save(); drawTable(); });
  [].forEach.call(document.querySelectorAll('#ms-colors button'), function (b) {
    b.style.background = b.dataset.v;
    b.addEventListener('click', function () { P().color = b.dataset.v; save(); syncControls(); drawTable(); });
  });
  document.getElementById('ms-print').addEventListener('click', function () { used('print'); window.print(); });
  document.getElementById('ms-clear').addEventListener('click', function () {
    if (confirm(tx({ he: '¿Borrar todo lo que escribió en este horario?', en: 'Delete everything you typed in this timetable?', es: '¿Borrar todo lo que escribió en este horario?', ru: 'Удалить всё, что вы вписали в это расписание?' }))) { var p = P(); p.c = {}; p.name = ''; save(); syncControls(); drawAll(); }
  });

  // ---------- שיתוף בווטסאפ ----------
  function shareText(whole) {
    var p = P(), t = '🗓️ ' + (p.name || tx({ he: 'Horario', en: 'School timetable', es: 'Horario', ru: 'Расписание уроков' })) + '\n';
    var from = whole ? 0 : view, to = whole ? (p.fri ? 5 : 4) : view;
    for (var d = from; d <= to; d++) {
      var L = lessons(p, d); if (!L.length) continue;
      t += '\n' + tx({ he: '', en: '', es: '', ru: '' }) + DAYS[d] + ':\n' + L.map(function (l) { return l.n + '. ' + l.t + (l.h ? ' (' + l.h + ')' : ''); }).join('\n') + '\n';
    }
    return t + '\nhttps://hakelim.com/kelim/hadpasa/' + (LG === 'he' ? '' : LG + '/') + 'maarechet-shaot/';
  }
  function wa(whole) {
    used(whole ? 'wa_week' : 'wa_day');
    window.open('https://wa.me/?text=' + encodeURIComponent(shareText(whole)), '_blank', 'noopener');
  }
  document.getElementById('ms-wa-day').addEventListener('click', function () { wa(false); });
  document.getElementById('ms-wa-week').addEventListener('click', function () { wa(true); });

  // ---------- התראת בוקר (באפליקציה בלבד) ----------
  var remBox = document.getElementById('ms-rem');
  if (remBox && window.HakelimApp && window.HakelimApp.setReminder) {
    remBox.hidden = false;
    var on = document.getElementById('ms-rem-on'), tm = document.getElementById('ms-rem-time');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    on.checked = !!S.rem.on; tm.value = pad(S.rem.h) + ':' + pad(S.rem.m);
    var applyRem = function () {
      var p = (tm.value || '07:00').split(':');
      S.rem = { on: on.checked, h: +p[0] || 0, m: +p[1] || 0 };
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      try { window.HakelimApp.setReminder(S.rem.on, S.rem.h, S.rem.m); } catch (e) {}
      used(on.checked ? 'reminder_on' : 'reminder_off');
    };
    on.addEventListener('change', applyRem); tm.addEventListener('change', applyRem);
    try { window.HakelimApp.setReminder(S.rem.on, S.rem.h, S.rem.m); } catch (e) {}
  }

  syncControls(); drawAll(); pushToApp();
  var has = Object.keys(P().c).some(function (k) { return (P().c[k] || '').trim(); });
  setTab(has ? 'today' : 'week');
})();
