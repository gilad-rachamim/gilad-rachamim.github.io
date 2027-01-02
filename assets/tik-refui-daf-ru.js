// התיק הרפואי: "הדף לפגישה", "הדף למטפל", קישור מוצפן לשני הכיוונים, הדפסה, ווטסאפ ותזכורת ליומן.
// התקציר נמצא רק אחרי ה-# בקישור (לא נשלח לשרת), והכתובת מנוקה לפני שמדידת הכניסות נטענת (ראו head_pre בדף).
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  var PAGE = location.origin + location.pathname;

  function S() { return TR.state; }
  function pickDoctor() {
    var s = S();
    if (!C.doc(ui.doctorId)) { var n = C.nextDoctors()[0] || s.doctors[0]; ui.doctorId = n ? n.id : ''; }
    return C.doc(ui.doctorId);
  }
  function chooser() {
    return '<label class="tr-f">Для какого врача или специалиста <select data-chg="pickdoc">' + S().doctors.map(function (d) { return '<option value="' + d.id + '"' + (d.id === ui.doctorId ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></label>';
  }
  acts.pickdoc = function (_, el) { ui.doctorId = el.value; C.render(); };
  var noDoc = '<p class="tr-mute">Сначала добавьте врача на вкладке «Врачи».</p>';
  function list(items) { return '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function change(m) { return M.changeText(m); }

  // ========== 6. הדף לפגישה (למטופל) ==========
  views.visit = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    if (x.kind === 'talk') return talkVisit(d, x);
    var h = chooser();
    h += topCard(d, 'Врач');
    h += '<div class="tr-card"><h3>Что изменилось ' + (x.since ? 'с ' + M.he(x.since) : 'за последний месяц') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>События, которые показать</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Нет. Добавляйте на вкладке «Записи».</p>') + '</div>';
    var medLines = x.meds.filter(function (m) { return m.mine; }).map(function (m) {
      var bits = [];
      if (m.left !== null && m.left <= 7) bits.push('Закончится через ' + m.left + ' дн.');
      if (m.help) bits.push(m.help);
      if (m.side.length) bits.push('Побочные эффекты: ' + m.side.join(', '));
      return '<b>' + esc(m.n) + '</b> ' + esc(m.d) + (bits.length ? ' – ' + esc(bits.join(' · ')) : '');
    });
    h += '<div class="tr-card"><h3>Лекарства у этого врача</h3>' + (medLines.length ? list(medLines) : '<p class="tr-mute">Нет привязанных лекарств.</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>Вопросы врачу</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Убрать', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('q_add', '+ Вопрос', '', 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Просьбы к врачу</h3>' + (x.requests.length ? list(x.requests.map(esc)) : '<p class="tr-mute">Нет. Документы для получения прав отмечаются на вкладке «Что запросить».</p>') + '</div>';
    var open = S().tasks.filter(function (k) { return k.doctorId === d.id && !k.done; });
    if (open.length) h += '<div class="tr-card"><h3>Ещё не выполнено с прошлого раза</h3>' + list(open.map(function (k) { return esc(k.text); })) + '</div>';
    h += '<div class="tr-row">' + btn('remind', 'Напоминание в календарь', d.id, 'tr-sm') + btn('godoctor', 'На страницу для специалиста и для отправки', '', 'tr-main') + '</div>';
    return h;
  };
  function topCard(d, who) {
    return '<div class="tr-card"><h3>3 самые важные для меня вещи</h3><p class="tr-mute">' + who + ' сначала читает начало. Пишите по порядку важности.</p>' +
      [0, 1, 2].map(function (i) { return '<label class="tr-f">' + (i + 1) + '. <input data-chg="top" data-id="' + i + '" maxlength="90" value="' + esc((d.top || [])[i] || '') + '"></label>'; }).join('') + '</div>';
  }
  // הדף לפגישה בקו של טיפול בשיחה
  function talkVisit(d, x) {
    var h = chooser() + topCard(d, 'Специалист');
    h += '<div class="tr-card"><h3>Каким было моё состояние ' + (x.since ? 'с ' + M.he(x.since) : 'за последний месяц') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Мои цели</h3>' + ((d.goals || []).length ? C.goalsHtml(d) : '<p class="tr-mute">Целей пока нет.</p>') + '<div class="tr-row">' + btn('goals', 'Изменить цели', d.id, 'tr-sm') + '</div></div>';
    var pr = S().tasks.filter(function (k) { return k.doctorId === d.id && k.type === 'practice' && !k.done; });
    h += '<div class="tr-card"><h3>Упражнения между встречами</h3>' + (pr.length ? '<ul class="tr-list">' + pr.map(function (k) {
      var n = x.since ? (k.dates || []).filter(function (z) { return z >= x.since; }).length : (k.dates || []).length;
      return '<li><span>' + esc(k.text) + ' <small>отмечено ' + n + ' р.</small></span>' + C.practiceBtn(k) + '</li>';
    }).join('') + '</ul>' : '<p class="tr-mute">Нет записанных упражнений.</p>') + '<div class="tr-row">' + btn('practice_new', '+ Упражнение', d.id, 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Что было на этой неделе</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Нет. Добавляйте на вкладке «Записи».</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>О чём поговорить на следующей встрече</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Убрать', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('topic', '+ Тема', d.id, 'tr-sm') + '</div></div>';
    if (x.requests.length) h += '<div class="tr-card"><h3>Просьбы к специалисту</h3>' + list(x.requests.map(esc)) + '</div>';
    h += '<p class="tr-mute">' + esc(M.medNoteText(x.medNote)) + '</p>';
    h += '<div class="tr-row">' + btn('session', 'После встречи (минута)', d.id, 'tr-sm') + btn('remind', 'Напоминание в календарь', d.id, 'tr-sm') + btn('godoctor', 'На страницу для специалиста и для отправки', '', 'tr-main') + '</div>';
    return h;
  }
  function goalLine(g) { return esc(g.n) + ': ' + (M.GOAL[g.dir] ? 'в последнее время: ' + M.GOAL[g.dir] + ' <small>(отмечено: прогресс ' + g.up + ', без изменений ' + g.same + ', откат ' + g.down + ')</small>' : 'ещё не отмечено'); }
  function graphs(x) { return '<div class="tr-graphs">' + x.metrics.map(function (m) { return '<figure><figcaption>' + esc(m.n) + ' <small>' + change(m) + '</small></figcaption>' + C.spark(m.s, x.span, x.marks) + '</figure>'; }).join('') + '</div>'; }
  acts.top = function (i, el) {
    var d = C.doc(ui.doctorId); d.top = d.top || []; d.top[+i] = el.value.trim();
    if (!S().demo) DB.save(S());
  };
  acts.q_add = function () {
    C.form('Вопрос врачу', [{ k: 'text', l: 'Вопрос', t: 'area', req: true, mic: true }], function (o) { S().questions.push({ id: DB.uid(), doctorId: ui.doctorId, text: o.text, done: false }); C.used('question'); C.save('Добавлено'); });
  };
  acts.q_del = function (id) { S().questions = S().questions.filter(function (q) { return q.id !== id; }); C.save(); };
  acts.godoctor = function () { C.go('doctor'); };

  // ---------- תזכורת: קובץ יומן + יומן גוגל. בלי מידע רפואי בתוך האירוע ----------
  acts.remind = function (id) {
    var d = C.doc(id);
    if (!d || !d.next) { C.toast('Сначала добавьте дату следующей встречи у врача.'); return; }
    ui.doctorId = id;
    C.sheet('Напоминание о встрече', '<p>' + esc(d.name) + ' · ' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</p><p class="tr-mute">Уведомление за день («подготовить страницу») и за час.</p><div class="tr-row">' + btn('ics', 'В календарь телефона (файл)', id, 'tr-main') + btn('gcal', 'Добавить в Google Календарь', id) + '</div>');
  };
  function stamp(local) { return local.replace(/[-:]/g, '').slice(0, 8) + 'T' + (local.slice(11, 16).replace(':', '') || '0900') + '00'; }
  function plusHour(local) { var h = +local.slice(11, 13); if (isNaN(h)) h = 9; return local.slice(0, 11) + ('0' + Math.min(23, h + 1)).slice(-2) + (local.slice(13, 16) || ':00'); }
  TR.ics = function (d) {
    var end = plusHour(d.next.length > 10 ? d.next : d.next + 'T09:00');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tik-refui//HE', 'BEGIN:VEVENT', 'UID:' + d.id + '-' + stamp(d.next) + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + stamp(d.next), 'DTEND:' + stamp(end),
      'SUMMARY:Приём: ' + d.name.replace(/[,;\n]/g, ' '), 'DESCRIPTION:Подготовить страницу к встрече: ' + PAGE,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Подготовить страницу к встрече', 'TRIGGER:-P1D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Приём через час', 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  acts.ics = function (id) { C.used('ics'); C.download('tor.ics', new Blob([TR.ics(C.doc(id))], { type: 'text/calendar' })); };
  acts.gcal = function (id) {
    var d = C.doc(id), n = d.next.length > 10 ? d.next : d.next + 'T09:00';
    C.used('gcal');
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Приём: ' + d.name) + '&dates=' + stamp(n) + '/' + stamp(plusHour(n)) + '&details=' + encodeURIComponent('Подготовить страницу к встрече: ' + PAGE), '_blank', 'noopener');
  };

  // ========== 7. הדף למטפל ==========
  function sheetHtml(x) {
    var h = '<div class="tr-doc"><header><h2>' + esc(x.name || 'Пациент') + (x.age ? ' · возраст ' + esc(x.age) : '') + '</h2><p>' + M.he(x.date) + (x.since ? ' · с визита ' + M.he(x.since) : ' · последний месяц') + (x.doctor ? ' · для: ' + esc(x.doctor) : '') + (x.allergies ? ' · <b>Аллергии: ' + esc(x.allergies) + '</b>' : '') + '</p></header>';
    h += '<p class="tr-overall">Показатели по словам пациента: <b>' + M.tallyText(x.metrics) + '</b></p>';
    var mk = (x.maakav || []).length ? '<section><h3>Личные наблюдения (' + (x.since ? 'с прошлой встречи' : 'последние 4 недели') + ')</h3>' + list(x.maakav.map(function (r) { return '<b>' + esc(r[0]) + '</b>: ' + esc(r[1]); })) + '</section>' : '';
    if (x.top.length) h += '<section class="tr-top"><h3>Что мне важно поднять</h3><ol>' + x.top.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></section>';
    if (x.kind === 'talk') return h + mk + talkSheet(x);
    h += '<section><h3>Динамика (0–10)</h3>' + graphs(x) + (x.marks.length ? '<p class="tr-small">Вертикальная линия на графике = изменение лекарства: ' + x.marks.map(function (k) { return M.he(M.fromNum(x.from + k[0])) + ' ' + esc(k[1]); }).join(' · ') + '</p>' : '') + '</section>';
    h += mk;
    h += '<section><h3>Лекарства сегодня</h3>' + (x.meds.length ? '<ul>' + x.meds.map(function (m) {
      var bits = [m.help && 'Сообщает: ' + m.help, m.side.length && 'Побочные эффекты: ' + m.side.join(', '), m.ch.length && m.ch.join('; '), m.taken && 'Приём по назначению: ' + m.taken, m.stop && 'Отменено', !m.mine && m.by && 'Назначил: ' + m.by].filter(Boolean);
      return '<li' + (m.mine ? ' class="mine"' : '') + '><b>' + esc(m.n) + '</b> ' + esc([m.d, m.w].filter(Boolean).join(', ')) + (bits.length ? ' <small>– ' + esc(bits.join(' · ')) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p>Записанных лекарств нет.</p>') + '</section>';
    if (x.events.length) h += '<section><h3>События за период</h3>' + list(x.events.slice(0, 7).map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + (x.events.length > 7 ? '<p class="tr-small">И ещё ' + (x.events.length - 7) + '</p>' : '') + '</section>';
    if (x.requests.length || x.questions.length) h += '<section><h3>Просьбы и вопросы</h3>' + list(x.requests.map(function (r) { return 'Просьба: ' + esc(r); }).concat(x.questions.map(esc))) + '</section>';
    if (x.last.date || x.last.tasks.length) h += '<section><h3>С прошлого раза' + (x.last.date ? ' (' + M.he(x.last.date) + ')' : '') + '</h3>' + (x.last.decided ? '<p>' + esc(x.last.decided) + '</p>' : '') + list(x.last.tasks.map(function (t) { return (t[1] ? '✔ ' : '☐ ') + esc(t[0]); })) + '</section>';
    return h + foot(x);
  }
  function foot(x) { return '<footer>Самоотчёт пациента' + (x.companion ? ' (включая наблюдения сопровождающего)' : '') + ' · не медицинская карта учреждения · создано на hakelim.com</footer></div>'; }
  function talkSheet(x) {
    var h = '<section><h3>Эмоциональное состояние и функционирование (0–10)</h3>' + graphs(x) + '</section>';
    if (x.goals.length) h += '<section><h3>Прогресс по целям (по словам пациента)</h3>' + list(x.goals.map(goalLine)) + '</section>';
    if (x.practice.length) h += '<section><h3>Упражнения между встречами</h3>' + list(x.practice.map(function (p) { return esc(p.n) + ': выполнено ' + p.count + ' р.'; })) + '</section>';
    if (x.events.length) h += '<section><h3>Что было на этой неделе</h3>' + list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + '</section>';
    if (x.questions.length) h += '<section><h3>О чём поговорить</h3>' + list(x.questions.map(esc)) + '</section>';
    if (x.requests.length) h += '<section><h3>Просьбы</h3>' + list(x.requests.map(esc)) + '</section>';
    var l = x.last;
    if (l.came || l.took || l.decided) h += '<section><h3>С прошлой встречи (' + M.he(l.date) + ')</h3>' + (l.came ? '<p>Что обсуждалось: ' + esc(l.came) + '</p>' : '') + (l.took ? '<p>Что мне это дало: ' + esc(l.took) + '</p>' : '') + (l.decided ? '<p>' + esc(l.decided) + '</p>' : '') + '</section>';
    return h + '<p class="tr-small">' + esc(M.medNoteText(x.medNote)) + '</p>' + foot(x);
  }
  TR.shortText = function (x) {
    var t = ['Сводка к встрече – ' + (x.name || '') + ' · ' + M.he(x.date), 'Показатели: ' + M.tallyText(x.metrics)];
    if (x.top.length) t.push('', 'Мне важно поднять:', x.top.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'));
    var ms = x.metrics.filter(function (m) { return m.dir !== 'few'; });
    if (ms.length) t.push('', ms.map(function (m) { return m.n + ': ' + change(m); }).join('\n'));
    if ((x.maakav || []).length) t.push('', x.maakav.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n'));
    var meds = x.meds.filter(function (m) { return !m.stop; });
    if (x.kind === 'talk') {
      if (x.goals.length) t.push('', 'Цели:', x.goals.map(function (g) { return g.n + ': ' + (M.GOAL[g.dir] || 'ещё не отмечено'); }).join('\n'));
      if (x.practice.length) t.push('', 'Упражнение: ' + x.practice.map(function (p) { return p.n + ' (' + p.count + ' р.)'; }).join(', '));
      if (x.questions.length) t.push('', 'О чём поговорить: ' + x.questions.join(', '));
      t.push('', M.medNoteText(x.medNote));
    }
    if (meds.length) t.push('', 'Лекарства: ' + meds.map(function (m) { return m.n + ' ' + m.d + (m.help ? ' (' + m.help + ')' : ''); }).join(', '));
    if (x.requests.length) t.push('', 'Просьбы: ' + x.requests.join(', '));
    return t.join('\n');
  };
  views.doctor = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    TR.x = x;
    TR.printable = sheetHtml(x);
    return chooser() + '<div class="tr-row">' + btn('room', '📱 Режим кабинета врача', '', 'tr-main') + btn('link', '🔒 Зашифрованная ссылка для врача') + btn('print', 'Распечатать / PDF') + btn('wa_short', 'WhatsApp (кратко)') + '</div>' + TR.printable;
  };
  acts.room = function () { C.used('room'); C.sheet('Врачу', sheetHtml(M.summary(S(), ui.doctorId, C.today())), 'tr-full'); };
  acts.wa_short = function () { C.used('wa'); C.wa(TR.shortText(TR.x)); };
  acts.link = function () {
    var x = M.summary(S(), ui.doctorId, C.today()), code = DB.linkCode();
    DB.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#d=' + blob; TR.code = DB.showCode(code);
      try { var sent = JSON.parse(localStorage.getItem('tr-sent') || '[]'); sent.unshift({ code: code, at: C.today(), doctorId: x.doctorId }); localStorage.setItem('tr-sent', JSON.stringify(sent.slice(0, 10))); } catch (e) {}
      C.used('link');
      C.sheet('Зашифрованная ссылка для врача', '<p>Код для открытия: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Передайте код врачу отдельно (устно или другим способом, не тем, что ссылку). Получивший ссылку без кода не сможет прочитать – пока код не отправлен в той же переписке. В ссылке только краткая сводка со страницы, и она не сохраняется ни на каком сервере. Тот, у кого есть и ссылка, и код, может прочитать – отправляйте только специалисту.</p><div class="tr-row">' + btn('link_copy', 'Копировать ссылку', '', 'tr-main') + btn('link_wa', 'Отправить в WhatsApp') + btn('code_copy', 'Копировать код') + '</div>');
    }, function () { C.toast('Этот браузер не поддерживает шифрование. Можно распечатать или сохранить PDF.'); });
  };
  acts.link_copy = function () { C.copy(TR.link, 'Ссылка скопирована'); };
  acts.code_copy = function () { C.copy(TR.code, 'Код скопирован'); };
  acts.link_wa = function () { C.wa('Сводка к встрече (открывается кодом, который я передам отдельно):\n' + TR.link); };

  // ---------- פתיחת קישור: צד הרופא (d) וצד המטופל שקולט תשובה (r) ----------
  // קישור חסר או משובש לא יפיל את הדף
  function shape(x) {
    x = x && typeof x === 'object' ? x : {};
    var arr = function (v) { return Array.isArray(v) ? v : []; };
    if (x.k === 'r') { x.tasks = arr(x.tasks); return x; }
    ['metrics', 'meds', 'top', 'events', 'marks', 'requests', 'questions', 'goals', 'practice', 'maakav'].forEach(function (k) { x[k] = arr(x[k]); });
    x.metrics.forEach(function (m) { m.s = arr(m.s); });
    x.meds.forEach(function (m) { m.side = arr(m.side); m.ch = arr(m.ch); });
    x.events = x.events.map(arr);
    x.last = x.last && typeof x.last === 'object' ? x.last : {};
    x.last.tasks = arr(x.last.tasks).map(arr);
    x.overall = x.overall || 'few';
    return x;
  }
  function askCode(blob, title, intro, done) {
    C.form(title, [{ k: 'code', l: 'Код для открытия', t: 'text', req: true }], function (o) {
      var box = document.querySelector('.tr-sheet .tr-err'), code = DB.cleanCode(o.code);
      box.textContent = 'Открываем…';
      DB.unseal(blob, code).then(function (x) { C.closeSheet(); done(shape(M.clean(x)), code); }, function () { box.textContent = 'Код не подходит, или ссылка обрезана.'; });
      return false;
    }, { ok: 'Открыть', intro: '<p class="tr-mute">' + intro + '</p>' });
    var inp = document.querySelector('.tr-sheet input'); inp.dir = 'ltr'; inp.maxLength = 20; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; inp.spellcheck = false;
  }
  function doctorView(x, code) {
    C.used('open_link');
    var box = C.sheet('Сводка от пациента', sheetHtml(x) +
      '<form class="tr-reply"><h3>Резюме специалиста и задания до следующей встречи</h3><div class="tr-f"><label for="tr-r-sum">Резюме</label><textarea id="tr-r-sum" rows="4"></textarea></div><div class="tr-f"><label for="tr-r-tasks">Задания (по одному в строке)</label><textarea id="tr-r-tasks" rows="3"></textarea></div><div class="tr-f"><label for="tr-r-next">Следующая встреча</label><input id="tr-r-next" type="datetime-local"></div><div class="tr-row"><button type="submit" class="tr-b tr-main">Вернуть пациенту</button><button type="button" class="tr-b" data-act="print">Распечатать</button></div><div class="tr-out" aria-live="polite"></div></form>', 'tr-full');
    TR.printable = sheetHtml(x);
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return box.querySelector(id).value.trim(); };
      var r = { k: 'r', kind: x.kind || '', doctorId: x.doctorId, doctor: x.doctor, date: C.today(), summary: v('#tr-r-sum'), tasks: v('#tr-r-tasks').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), next: v('#tr-r-next') };
      if (!r.summary && !r.tasks.length && !r.next) { C.toast('Напишите хотя бы что-нибудь одно.'); return; }
      DB.seal(r, code).then(function (blob) {
        TR.link = PAGE + '#r=' + blob;
        var out = box.querySelector('.tr-out');
        out.innerHTML = '<p>Ссылка готова. У пациента она откроется тем же кодом.</p><div class="tr-row">' + btn('link_copy', 'Копировать ссылку', '', 'tr-main') + btn('reply_wa', 'Отправить в WhatsApp') + '</div><div class="tr-qr"></div>';
        C.used('reply');
        qr(out.querySelector('.tr-qr'), TR.link);
        out.scrollIntoView();
      });
    });
  }
  acts.reply_wa = function () { C.wa('Резюме визита (открывается тем же кодом):\n' + TR.link); };
  function qr(el, text) {
    if (text.length > 1800) { el.innerHTML = '<p class="tr-mute">Резюме слишком длинное для QR-кода – скопируйте ссылку.</p>'; return; }
    function draw() { try { new window.QRCode(el, { text: text, width: 260, height: 260, correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) { el.innerHTML = '<p class="tr-mute">Для этой ссылки нет QR-кода – скопируйте её.</p>'; } }
    if (window.QRCode) draw(); else { var s = document.createElement('script'); s.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; s.onload = draw; document.head.appendChild(s); }
  }
  function patientReceive(r) {
    if (TR.locked()) { TR.whenUnlocked(function () { patientReceive(r); }); return; }
    var start = S().demo ? DB.load() : Promise.resolve(S());
    start.then(function (real) {
      var s = real || DB.empty();
      C.form('Резюме, вернувшееся от: ' + (r.doctor || 'специалиста'), [{ k: 'ok', l: 'Добавить в мою карту (в ленту визитов и в задачи)', t: 'check', v: true }], function (o) {
        if (!o.ok) return;
        var d = M.byId(s.doctors, r.doctorId) || s.doctors.filter(function (z) { return z.name === r.doctor; })[0];
        if (!d) { d = { id: r.doctorId || DB.uid(), name: r.doctor || 'Специалист', kind: r.kind === 'talk' ? 'talk' : '', field: 'Другое', metrics: [], top: [] }; s.doctors.push(d); }
        if (s.visits.some(function (v) { return v.doctorId === d.id && v.date === r.date && v.decided === r.summary; })) { C.toast('Это резюме уже есть в карте.'); return; }
        s.visits.push({ id: DB.uid(), doctorId: d.id, date: r.date, decided: r.summary, fromDoctor: true });
        (r.tasks || []).forEach(function (t) { s.tasks.push({ id: DB.uid(), doctorId: d.id, text: t, type: d.kind === 'talk' ? 'practice' : 'other', dates: [], done: false }); });
        if (r.next) d.next = r.next;
        TR.setState(s); C.used('import_reply'); C.save('Добавлено в карту ✓'); C.go('home');
      }, { ok: 'Подтвердить', intro: '<p>' + esc(r.summary || '') + '</p>' + (r.tasks && r.tasks.length ? list(r.tasks.map(esc)) : '') + (r.next ? '<p>Следующая встреча: ' + M.he(r.next) + ' ' + esc(r.next.slice(11, 16)) + '</p>' : '') });
    });
  }
  function handleHash() {
    var h = window.__trHash || '';
    window.__trHash = '';
    var m = /^#([drm])=([A-Za-z0-9_-]+)/.exec(h);
    if (!m) return;
    if (m[1] === 'd') askCode(m[2], 'Сводка от пациента', 'Сводка зашифрована. Код вы получили от пациента. Ничего не сохраняется на сервере.', doctorView);
    else if (m[1] === 'm') askCode(m[2], 'Сводка, которой с вами поделились', 'Сводка зашифрована. Код вы получили от отправителя. Ничего не сохраняется.', function (x) { if (TR.showDigest) TR.showDigest(x); });
    else TR.whenUnlocked(function () { askCode(m[2], 'Резюме от специалиста', 'Это тот же код, который вы передали, когда отправляли ссылку.', function (r) { patientReceive(r); }); });
  }
  window.addEventListener('tr-link', handleHash);
  TR.afterBoot = handleHash;
  TR.sheetHtml = sheetHtml;
})();
