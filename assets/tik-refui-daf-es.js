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
    return '<label class="tr-f">¿Qué médico o terapeuta? <select data-chg="pickdoc">' + S().doctors.map(function (d) { return '<option value="' + d.id + '"' + (d.id === ui.doctorId ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></label>';
  }
  acts.pickdoc = function (_, el) { ui.doctorId = el.value; C.render(); };
  var noDoc = '<p class="tr-mute">Primero agregue un médico en la pestaña "Médicos".</p>';
  function list(items) { return '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function change(m) { return M.changeText(m); }

  // ========== 6. הדף לפגישה (למטופל) ==========
  views.visit = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    if (x.kind === 'talk') return talkVisit(d, x);
    var h = chooser();
    h += topCard(d, 'El médico');
    h += '<div class="tr-card"><h3>Qué cambió ' + (x.since ? 'Desde ' + M.he(x.since) : 'en el último mes') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Eventos a mostrar</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Ninguno. Agréguelos en la pestaña "Registro".</p>') + '</div>';
    var medLines = x.meds.filter(function (m) { return m.mine; }).map(function (m) {
      var bits = [];
      if (m.left !== null && m.left <= 7) bits.push('Se acaba en ' + m.left + ' días');
      if (m.help) bits.push(m.help);
      if (m.side.length) bits.push('Efectos secundarios: ' + m.side.join(', '));
      return '<b>' + esc(m.n) + '</b> ' + esc(m.d) + (bits.length ? ' – ' + esc(bits.join(' · ')) : '');
    });
    h += '<div class="tr-card"><h3>Medicamentos de este médico</h3>' + (medLines.length ? list(medLines) : '<p class="tr-mute">No hay medicamentos vinculados.</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>Preguntas para el médico</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Quitar', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('q_add', '+ Pregunta', '', 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Solicitudes del médico</h3>' + (x.requests.length ? list(x.requests.map(esc)) : '<p class="tr-mute">Ninguna. Marque los documentos para sus trámites de beneficios en la pestaña "Qué pedir".</p>') + '</div>';
    var open = S().tasks.filter(function (k) { return k.doctorId === d.id && !k.done; });
    if (open.length) h += '<div class="tr-card"><h3>Todavía pendiente de la última vez</h3>' + list(open.map(function (k) { return esc(k.text); })) + '</div>';
    h += '<div class="tr-row">' + btn('remind', 'Recordatorio en el calendario', d.id, 'tr-sm') + btn('godoctor', 'A la página del terapeuta y compartir', '', 'tr-main') + '</div>';
    return h;
  };
  function topCard(d, who) {
    return '<div class="tr-card"><h3>Las 3 cosas más importantes para mí</h3><p class="tr-mute">' + who + ' lee primero el comienzo. Escríbalas en orden de importancia.</p>' +
      [0, 1, 2].map(function (i) { return '<label class="tr-f">' + (i + 1) + '. <input data-chg="top" data-id="' + i + '" maxlength="90" value="' + esc((d.top || [])[i] || '') + '"></label>'; }).join('') + '</div>';
  }
  // הדף לפגישה בקו של טיפול בשיחה
  function talkVisit(d, x) {
    var h = chooser() + topCard(d, 'El terapeuta');
    h += '<div class="tr-card"><h3>Cómo he estado ' + (x.since ? 'Desde ' + M.he(x.since) : 'en el último mes') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Mis objetivos</h3>' + ((d.goals || []).length ? C.goalsHtml(d) : '<p class="tr-mute">Todavía no hay objetivos.</p>') + '<div class="tr-row">' + btn('goals', 'Editar objetivos', d.id, 'tr-sm') + '</div></div>';
    var pr = S().tasks.filter(function (k) { return k.doctorId === d.id && k.type === 'practice' && !k.done; });
    h += '<div class="tr-card"><h3>Práctica entre sesiones</h3>' + (pr.length ? '<ul class="tr-list">' + pr.map(function (k) {
      var n = x.since ? (k.dates || []).filter(function (z) { return z >= x.since; }).length : (k.dates || []).length;
      return '<li><span>' + esc(k.text) + ' <small>Marcado ' + n + ' veces</small></span>' + C.practiceBtn(k) + '</li>';
    }).join('') + '</ul>' : '<p class="tr-mute">No hay práctica registrada.</p>') + '<div class="tr-row">' + btn('practice_new', '+ Práctica', d.id, 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Qué pasó esta semana</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Ninguno. Agréguelos en la pestaña "Registro".</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>De qué hablar en la próxima sesión</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Quitar', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('topic', '+ Tema', d.id, 'tr-sm') + '</div></div>';
    if (x.requests.length) h += '<div class="tr-card"><h3>Solicitudes del terapeuta</h3>' + list(x.requests.map(esc)) + '</div>';
    h += '<p class="tr-mute">' + esc(M.medNoteText(x.medNote)) + '</p>';
    h += '<div class="tr-row">' + btn('session', 'Después de la sesión (un minuto)', d.id, 'tr-sm') + btn('remind', 'Recordatorio en el calendario', d.id, 'tr-sm') + btn('godoctor', 'A la página del terapeuta y compartir', '', 'tr-main') + '</div>';
    return h;
  }
  function goalLine(g) { return esc(g.n) + ': ' + (M.GOAL[g.dir] ? 'Más recientemente ' + M.GOAL[g.dir] + ' <small>(marcado: avance ' + g.up + ', sin cambio ' + g.same + ', retroceso ' + g.down + ')</small>' : 'Aún no marcado'); }
  function graphs(x) { return '<div class="tr-graphs">' + x.metrics.map(function (m) { return '<figure><figcaption>' + esc(m.n) + ' <small>' + change(m) + '</small></figcaption>' + C.spark(m.s, x.span, x.marks) + '</figure>'; }).join('') + '</div>'; }
  acts.top = function (i, el) {
    var d = C.doc(ui.doctorId); d.top = d.top || []; d.top[+i] = el.value.trim();
    if (!S().demo) DB.save(S());
  };
  acts.q_add = function () {
    C.form('Pregunta para el médico', [{ k: 'text', l: 'La pregunta', t: 'area', req: true, mic: true }], function (o) { S().questions.push({ id: DB.uid(), doctorId: ui.doctorId, text: o.text, done: false }); C.used('question'); C.save('Agregado'); });
  };
  acts.q_del = function (id) { S().questions = S().questions.filter(function (q) { return q.id !== id; }); C.save(); };
  acts.godoctor = function () { C.go('doctor'); };

  // ---------- תזכורת: קובץ יומן + יומן גוגל. בלי מידע רפואי בתוך האירוע ----------
  acts.remind = function (id) {
    var d = C.doc(id);
    if (!d || !d.next) { C.toast('Primero agregue una fecha para la próxima cita con el médico.'); return; }
    ui.doctorId = id;
    C.sheet('Recordatorio de cita', '<p>' + esc(d.name) + ' · ' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</p><p class="tr-mute">Una alerta un día antes ("preparar la página") y una hora antes.</p><div class="tr-row">' + btn('ics', 'Al calendario del celular (archivo)', id, 'tr-main') + btn('gcal', 'Agregar a Google Calendar', id) + '</div>');
  };
  function stamp(local) { return local.replace(/[-:]/g, '').slice(0, 8) + 'T' + (local.slice(11, 16).replace(':', '') || '0900') + '00'; }
  function plusHour(local) { var h = +local.slice(11, 13); if (isNaN(h)) h = 9; return local.slice(0, 11) + ('0' + Math.min(23, h + 1)).slice(-2) + (local.slice(13, 16) || ':00'); }
  TR.ics = function (d) {
    var end = plusHour(d.next.length > 10 ? d.next : d.next + 'T09:00');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tik-refui//HE', 'BEGIN:VEVENT', 'UID:' + d.id + '-' + stamp(d.next) + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + stamp(d.next), 'DTEND:' + stamp(end),
      'SUMMARY:Cita: ' + d.name.replace(/[,;\n]/g, ' '), 'DESCRIPTION:Prepare la página de la cita: ' + PAGE,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Prepare la página de la cita', 'TRIGGER:-P1D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Su cita es en una hora', 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  acts.ics = function (id) { C.used('ics'); C.download('tor.ics', new Blob([TR.ics(C.doc(id))], { type: 'text/calendar' })); };
  acts.gcal = function (id) {
    var d = C.doc(id), n = d.next.length > 10 ? d.next : d.next + 'T09:00';
    C.used('gcal');
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Cita: ' + d.name) + '&dates=' + stamp(n) + '/' + stamp(plusHour(n)) + '&details=' + encodeURIComponent('Prepare la página de la cita: ' + PAGE), '_blank', 'noopener');
  };

  // ========== 7. הדף למטפל ==========
  function sheetHtml(x) {
    var h = '<div class="tr-doc"><header><h2>' + esc(x.name || 'Paciente') + (x.age ? ' · Edad ' + esc(x.age) : '') + '</h2><p>' + M.he(x.date) + (x.since ? ' · Desde la consulta del ' + M.he(x.since) : ' · Último mes') + (x.doctor ? ' · Para ' + esc(x.doctor) : '') + (x.allergies ? ' · <b>Alergias: ' + esc(x.allergies) + '</b>' : '') + '</p></header>';
    h += '<p class="tr-overall">Medidas según lo informado por el paciente: <b>' + M.tallyText(x.metrics) + '</b></p>';
    var mk = (x.maakav || []).length ? '<section><h3>Seguimientos personales (' + (x.since ? 'Desde la cita anterior' : 'Últimas 4 semanas') + ')</h3>' + list(x.maakav.map(function (r) { return '<b>' + esc(r[0]) + '</b>: ' + esc(r[1]); })) + '</section>' : '';
    if (x.top.length) h += '<section class="tr-top"><h3>Lo importante que me interesa mencionar</h3><ol>' + x.top.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></section>';
    if (x.kind === 'talk') return h + mk + talkSheet(x);
    h += '<section><h3>Tendencias (0–10)</h3>' + graphs(x) + (x.marks.length ? '<p class="tr-small">La línea vertical en el gráfico = cambio de medicamento: ' + x.marks.map(function (k) { return M.he(M.fromNum(x.from + k[0])) + ' ' + esc(k[1]); }).join(' · ') + '</p>' : '') + '</section>';
    h += mk;
    h += '<section><h3>Medicamentos actuales</h3>' + (x.meds.length ? '<ul>' + x.meds.map(function (m) {
      var bits = [m.help && 'Informado: ' + m.help, m.side.length && 'Efectos secundarios: ' + m.side.join(', '), m.ch.length && m.ch.join('; '), m.taken && 'Adherencia: ' + m.taken, m.stop && 'Suspendido', !m.mine && m.by && 'Recetado por: ' + m.by].filter(Boolean);
      return '<li' + (m.mine ? ' class="mine"' : '') + '><b>' + esc(m.n) + '</b> ' + esc([m.d, m.w].filter(Boolean).join(', ')) + (bits.length ? ' <small>– ' + esc(bits.join(' · ')) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p>No hay medicamentos registrados.</p>') + '</section>';
    if (x.events.length) h += '<section><h3>Eventos durante el período</h3>' + list(x.events.slice(0, 7).map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + (x.events.length > 7 ? '<p class="tr-small">Y también ' + (x.events.length - 7) + '</p>' : '') + '</section>';
    if (x.requests.length || x.questions.length) h += '<section><h3>Solicitudes y preguntas</h3>' + list(x.requests.map(function (r) { return 'Solicitud: ' + esc(r); }).concat(x.questions.map(esc))) + '</section>';
    if (x.last.date || x.last.tasks.length) h += '<section><h3>De la última vez' + (x.last.date ? ' (' + M.he(x.last.date) + ')' : '') + '</h3>' + (x.last.decided ? '<p>' + esc(x.last.decided) + '</p>' : '') + list(x.last.tasks.map(function (t) { return (t[1] ? '✔ ' : '☐ ') + esc(t[0]); })) + '</section>';
    return h + foot(x);
  }
  function foot(x) { return '<footer>Autoinforme del paciente' + (x.companion ? ' (incluye observaciones de una persona de apoyo)' : '') + ' · No es una historia clínica · Generado en hakelim.com</footer></div>'; }
  function talkSheet(x) {
    var h = '<section><h3>Tendencias emocionales y de funcionamiento (0–10)</h3>' + graphs(x) + '</section>';
    if (x.goals.length) h += '<section><h3>Avance hacia los objetivos (según lo informado por el paciente)</h3>' + list(x.goals.map(goalLine)) + '</section>';
    if (x.practice.length) h += '<section><h3>Práctica entre sesiones</h3>' + list(x.practice.map(function (p) { return esc(p.n) + ': hecho ' + p.count + ' veces'; })) + '</section>';
    if (x.events.length) h += '<section><h3>Qué pasó esta semana</h3>' + list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + '</section>';
    if (x.questions.length) h += '<section><h3>De qué hablar</h3>' + list(x.questions.map(esc)) + '</section>';
    if (x.requests.length) h += '<section><h3>Solicitudes</h3>' + list(x.requests.map(esc)) + '</section>';
    var l = x.last;
    if (l.came || l.took || l.decided) h += '<section><h3>De la sesión anterior (' + M.he(l.date) + ')</h3>' + (l.came ? '<p>Lo que surgió: ' + esc(l.came) + '</p>' : '') + (l.took ? '<p>Lo que me llevo: ' + esc(l.took) + '</p>' : '') + (l.decided ? '<p>' + esc(l.decided) + '</p>' : '') + '</section>';
    return h + '<p class="tr-small">' + esc(M.medNoteText(x.medNote)) + '</p>' + foot(x);
  }
  TR.shortText = function (x) {
    var t = ['Resumen de la cita – ' + (x.name || '') + ' · ' + M.he(x.date), 'Medidas: ' + M.tallyText(x.metrics)];
    if (x.top.length) t.push('', 'Importante para mí mencionar:', x.top.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'));
    var ms = x.metrics.filter(function (m) { return m.dir !== 'few'; });
    if (ms.length) t.push('', ms.map(function (m) { return m.n + ': ' + change(m); }).join('\n'));
    if ((x.maakav || []).length) t.push('', x.maakav.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n'));
    var meds = x.meds.filter(function (m) { return !m.stop; });
    if (x.kind === 'talk') {
      if (x.goals.length) t.push('', 'Objetivos:', x.goals.map(function (g) { return g.n + ': ' + (M.GOAL[g.dir] || 'Aún no marcado'); }).join('\n'));
      if (x.practice.length) t.push('', 'Práctica: ' + x.practice.map(function (p) { return p.n + ' (' + p.count + ' veces)'; }).join(', '));
      if (x.questions.length) t.push('', 'Para hablar: ' + x.questions.join(', '));
      t.push('', M.medNoteText(x.medNote));
    }
    if (meds.length) t.push('', 'Medicamentos: ' + meds.map(function (m) { return m.n + ' ' + m.d + (m.help ? ' (' + m.help + ')' : ''); }).join(', '));
    if (x.requests.length) t.push('', 'Solicitudes: ' + x.requests.join(', '));
    return t.join('\n');
  };
  views.doctor = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    TR.x = x;
    TR.printable = sheetHtml(x);
    return chooser() + '<div class="tr-row">' + btn('room', '📱 Modo consultorio', '', 'tr-main') + btn('link', '🔒 Enlace cifrado para el médico') + btn('print', 'Imprimir / PDF') + btn('wa_short', 'WhatsApp (breve)') + '</div>' + TR.printable;
  };
  acts.room = function () { C.used('room'); C.sheet('Para el médico', sheetHtml(M.summary(S(), ui.doctorId, C.today())), 'tr-full'); };
  acts.wa_short = function () { C.used('wa'); C.wa(TR.shortText(TR.x)); };
  acts.link = function () {
    var x = M.summary(S(), ui.doctorId, C.today()), code = DB.linkCode();
    DB.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#d=' + blob; TR.code = DB.showCode(code);
      try { var sent = JSON.parse(localStorage.getItem('tr-sent') || '[]'); sent.unshift({ code: code, at: C.today(), doctorId: x.doctorId }); localStorage.setItem('tr-sent', JSON.stringify(sent.slice(0, 10))); } catch (e) {}
      C.used('link');
      C.sheet('Enlace cifrado para el médico', '<p>Código para abrir: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Entregue el código al médico por separado (en persona, o por un canal distinto al del enlace). Quien reciba el enlace sin el código no podrá leerlo, siempre que el código no se envíe en la misma conversación. Solo el resumen de la página está en el enlace, y no se guarda en ningún servidor. Quien tenga el enlace y el código puede leerlo, así que envíelos solo a su profesional de salud.</p><div class="tr-row">' + btn('link_copy', 'Copiar el enlace', '', 'tr-main') + btn('link_wa', 'Enviar por WhatsApp') + btn('code_copy', 'Copiar el código') + '</div>');
    }, function () { C.toast('Este navegador no admite cifrado. Puede imprimir o guardar como PDF.'); });
  };
  acts.link_copy = function () { C.copy(TR.link, 'Enlace copiado'); };
  acts.code_copy = function () { C.copy(TR.code, 'Código copiado'); };
  acts.link_wa = function () { C.wa('Resumen de la cita (se abre con un código que le daré por separado):\n' + TR.link); };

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
    C.form(title, [{ k: 'code', l: 'Código para abrir', t: 'text', req: true }], function (o) {
      var box = document.querySelector('.tr-sheet .tr-err'), code = DB.cleanCode(o.code);
      box.textContent = 'Abriendo…';
      DB.unseal(blob, code).then(function (x) { C.closeSheet(); done(shape(M.clean(x)), code); }, function () { box.textContent = 'El código no coincide, o el enlace está incompleto.'; });
      return false;
    }, { ok: 'abrir', intro: '<p class="tr-mute">' + intro + '</p>' });
    var inp = document.querySelector('.tr-sheet input'); inp.dir = 'ltr'; inp.maxLength = 20; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; inp.spellcheck = false;
  }
  function doctorView(x, code) {
    C.used('open_link');
    var box = C.sheet('Resumen del paciente', sheetHtml(x) +
      '<form class="tr-reply"><h3>Resumen del terapeuta y tareas hasta la próxima sesión</h3><div class="tr-f"><label for="tr-r-sum">Resumen</label><textarea id="tr-r-sum" rows="4"></textarea></div><div class="tr-f"><label for="tr-r-tasks">Tareas (una por línea)</label><textarea id="tr-r-tasks" rows="3"></textarea></div><div class="tr-f"><label for="tr-r-next">Próxima sesión</label><input id="tr-r-next" type="datetime-local"></div><div class="tr-row"><button type="submit" class="tr-b tr-main">Enviar de vuelta al paciente</button><button type="button" class="tr-b" data-act="print">Imprimir</button></div><div class="tr-out" aria-live="polite"></div></form>', 'tr-full');
    TR.printable = sheetHtml(x);
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return box.querySelector(id).value.trim(); };
      var r = { k: 'r', kind: x.kind || '', doctorId: x.doctorId, doctor: x.doctor, date: C.today(), summary: v('#tr-r-sum'), tasks: v('#tr-r-tasks').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), next: v('#tr-r-next') };
      if (!r.summary && !r.tasks.length && !r.next) { C.toast('Escriba al menos una cosa.'); return; }
      DB.seal(r, code).then(function (blob) {
        TR.link = PAGE + '#r=' + blob;
        var out = box.querySelector('.tr-out');
        out.innerHTML = '<p>El enlace está listo. El paciente lo abre con el mismo código.</p><div class="tr-row">' + btn('link_copy', 'Copiar el enlace', '', 'tr-main') + btn('reply_wa', 'Enviar por WhatsApp') + '</div><div class="tr-qr"></div>';
        C.used('reply');
        qr(out.querySelector('.tr-qr'), TR.link);
        out.scrollIntoView();
      });
    });
  }
  acts.reply_wa = function () { C.wa('Resumen de la consulta (se abre con el mismo código):\n' + TR.link); };
  function qr(el, text) {
    if (text.length > 1800) { el.innerHTML = '<p class="tr-mute">El resumen es demasiado largo para un código QR. Copie el enlace en su lugar.</p>'; return; }
    function draw() { try { new window.QRCode(el, { text: text, width: 260, height: 260, correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) { el.innerHTML = '<p class="tr-mute">No hay código QR para este enlace. Cópielo en su lugar.</p>'; } }
    if (window.QRCode) draw(); else { var s = document.createElement('script'); s.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; s.onload = draw; document.head.appendChild(s); }
  }
  function patientReceive(r) {
    if (TR.locked()) { TR.whenUnlocked(function () { patientReceive(r); }); return; }
    var start = S().demo ? DB.load() : Promise.resolve(S());
    start.then(function (real) {
      var s = real || DB.empty();
      C.form('Resumen devuelto por ' + (r.doctor || 'el terapeuta'), [{ k: 'ok', l: 'Agregar a mi expediente (a la línea de tiempo de consultas y tareas)', t: 'check', v: true }], function (o) {
        if (!o.ok) return;
        var d = M.byId(s.doctors, r.doctorId) || s.doctors.filter(function (z) { return z.name === r.doctor; })[0];
        if (!d) { d = { id: r.doctorId || DB.uid(), name: r.doctor || 'el terapeuta', kind: r.kind === 'talk' ? 'talk' : '', field: 'Otro', metrics: [], top: [] }; s.doctors.push(d); }
        if (s.visits.some(function (v) { return v.doctorId === d.id && v.date === r.date && v.decided === r.summary; })) { C.toast('Este resumen ya está en su expediente.'); return; }
        s.visits.push({ id: DB.uid(), doctorId: d.id, date: r.date, decided: r.summary, fromDoctor: true });
        (r.tasks || []).forEach(function (t) { s.tasks.push({ id: DB.uid(), doctorId: d.id, text: t, type: d.kind === 'talk' ? 'practice' : 'other', dates: [], done: false }); });
        if (r.next) d.next = r.next;
        TR.setState(s); C.used('import_reply'); C.save('Agregado a su expediente ✓'); C.go('home');
      }, { ok: 'OK', intro: '<p>' + esc(r.summary || '') + '</p>' + (r.tasks && r.tasks.length ? list(r.tasks.map(esc)) : '') + (r.next ? '<p>Próxima cita: ' + M.he(r.next) + ' ' + esc(r.next.slice(11, 16)) + '</p>' : '') });
    });
  }
  function handleHash() {
    var h = window.__trHash || '';
    window.__trHash = '';
    var m = /^#([drm])=([A-Za-z0-9_-]+)/.exec(h);
    if (!m) return;
    if (m[1] === 'd') askCode(m[2], 'Resumen de un paciente', 'El resumen está cifrado. Recibió el código del paciente. Nada se guarda en el servidor.', doctorView);
    else if (m[1] === 'm') askCode(m[2], 'Un resumen compartido con usted', 'El resumen está cifrado. Recibió el código de quien lo envió. Nada se guarda.', function (x) { if (TR.showDigest) TR.showDigest(x); });
    else TR.whenUnlocked(function () { askCode(m[2], 'Resumen del terapeuta', 'Este es el mismo código que entregó al enviar el enlace.', function (r) { patientReceive(r); }); });
  }
  window.addEventListener('tr-link', handleHash);
  TR.afterBoot = handleHash;
  TR.sheetHtml = sheetHtml;
})();
