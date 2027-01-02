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
    return '<label class="tr-f">Qual médico ou terapeuta <select data-chg="pickdoc">' + S().doctors.map(function (d) { return '<option value="' + d.id + '"' + (d.id === ui.doctorId ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></label>';
  }
  acts.pickdoc = function (_, el) { ui.doctorId = el.value; C.render(); };
  var noDoc = '<p class="tr-mute">Primeiro adicione um médico na aba "Médicos".</p>';
  function list(items) { return '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function change(m) { return M.changeText(m); }

  // ========== 6. הדף לפגישה (למטופל) ==========
  views.visit = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    if (x.kind === 'talk') return talkVisit(d, x);
    var h = chooser();
    h += topCard(d, 'O médico');
    h += '<div class="tr-card"><h3>O que mudou ' + (x.since ? 'Desde ' + M.he(x.since) : 'no último mês') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Eventos a mostrar</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Nenhum. Adicione na aba "Registro".</p>') + '</div>';
    var medLines = x.meds.filter(function (m) { return m.mine; }).map(function (m) {
      var bits = [];
      if (m.left !== null && m.left <= 7) bits.push('Acaba em ' + m.left + ' dias');
      if (m.help) bits.push(m.help);
      if (m.side.length) bits.push('Efeitos colaterais: ' + m.side.join(', '));
      return '<b>' + esc(m.n) + '</b> ' + esc(m.d) + (bits.length ? ' – ' + esc(bits.join(' · ')) : '');
    });
    h += '<div class="tr-card"><h3>Medicamentos deste médico</h3>' + (medLines.length ? list(medLines) : '<p class="tr-mute">Nenhum medicamento vinculado.</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>Perguntas para o médico</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Remover', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('q_add', '+ Pergunta', '', 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Pedidos do médico</h3>' + (x.requests.length ? list(x.requests.map(esc)) : '<p class="tr-mute">Nenhum. Marque os documentos para seus pedidos de benefício na aba "O que pedir".</p>') + '</div>';
    var open = S().tasks.filter(function (k) { return k.doctorId === d.id && !k.done; });
    if (open.length) h += '<div class="tr-card"><h3>Ainda não feito desde a última vez</h3>' + list(open.map(function (k) { return esc(k.text); })) + '</div>';
    h += '<div class="tr-row">' + btn('remind', 'Lembrete no calendário', d.id, 'tr-sm') + btn('godoctor', 'Para a página do terapeuta e compartilhamento', '', 'tr-main') + '</div>';
    return h;
  };
  function topCard(d, who) {
    return '<div class="tr-card"><h3>As 3 coisas mais importantes para mim</h3><p class="tr-mute">' + who + ' lê o início primeiro. Escreva-as em ordem de importância.</p>' +
      [0, 1, 2].map(function (i) { return '<label class="tr-f">' + (i + 1) + '. <input data-chg="top" data-id="' + i + '" maxlength="90" value="' + esc((d.top || [])[i] || '') + '"></label>'; }).join('') + '</div>';
  }
  // הדף לפגישה בקו של טיפול בשיחה
  function talkVisit(d, x) {
    var h = chooser() + topCard(d, 'O terapeuta');
    h += '<div class="tr-card"><h3>Como tenho estado ' + (x.since ? 'Desde ' + M.he(x.since) : 'no último mês') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Minhas metas</h3>' + ((d.goals || []).length ? C.goalsHtml(d) : '<p class="tr-mute">Nenhuma meta ainda.</p>') + '<div class="tr-row">' + btn('goals', 'Editar objetivos', d.id, 'tr-sm') + '</div></div>';
    var pr = S().tasks.filter(function (k) { return k.doctorId === d.id && k.type === 'practice' && !k.done; });
    h += '<div class="tr-card"><h3>Prática entre as sessões</h3>' + (pr.length ? '<ul class="tr-list">' + pr.map(function (k) {
      var n = x.since ? (k.dates || []).filter(function (z) { return z >= x.since; }).length : (k.dates || []).length;
      return '<li><span>' + esc(k.text) + ' <small>Marcado ' + n + ' vezes</small></span>' + C.practiceBtn(k) + '</li>';
    }).join('') + '</ul>' : '<p class="tr-mute">Nenhuma prática registrada.</p>') + '<div class="tr-row">' + btn('practice_new', '+ Prática', d.id, 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>O que aconteceu esta semana</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Nenhum. Adicione na aba "Registro".</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>O que falar na próxima sessão</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Remover', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('topic', '+ Tema', d.id, 'tr-sm') + '</div></div>';
    if (x.requests.length) h += '<div class="tr-card"><h3>Pedidos do terapeuta</h3>' + list(x.requests.map(esc)) + '</div>';
    h += '<p class="tr-mute">' + esc(M.medNoteText(x.medNote)) + '</p>';
    h += '<div class="tr-row">' + btn('session', 'Depois da sessão (um minuto)', d.id, 'tr-sm') + btn('remind', 'Lembrete no calendário', d.id, 'tr-sm') + btn('godoctor', 'Para a página do terapeuta e compartilhamento', '', 'tr-main') + '</div>';
    return h;
  }
  function goalLine(g) { return esc(g.n) + ': ' + (M.GOAL[g.dir] ? 'Mais recente ' + M.GOAL[g.dir] + ' <small>(marcado: progresso ' + g.up + ', sem mudança ' + g.same + ', retrocesso ' + g.down + ')</small>' : 'Ainda não marcado'); }
  function graphs(x) { return '<div class="tr-graphs">' + x.metrics.map(function (m) { return '<figure><figcaption>' + esc(m.n) + ' <small>' + change(m) + '</small></figcaption>' + C.spark(m.s, x.span, x.marks) + '</figure>'; }).join('') + '</div>'; }
  acts.top = function (i, el) {
    var d = C.doc(ui.doctorId); d.top = d.top || []; d.top[+i] = el.value.trim();
    if (!S().demo) DB.save(S());
  };
  acts.q_add = function () {
    C.form('Pergunta para o médico', [{ k: 'text', l: 'A pergunta', t: 'area', req: true, mic: true }], function (o) { S().questions.push({ id: DB.uid(), doctorId: ui.doctorId, text: o.text, done: false }); C.used('question'); C.save('Adicionado'); });
  };
  acts.q_del = function (id) { S().questions = S().questions.filter(function (q) { return q.id !== id; }); C.save(); };
  acts.godoctor = function () { C.go('doctor'); };

  // ---------- תזכורת: קובץ יומן + יומן גוגל. בלי מידע רפואי בתוך האירוע ----------
  acts.remind = function (id) {
    var d = C.doc(id);
    if (!d || !d.next) { C.toast('Primeiro adicione uma data para a próxima consulta com o médico.'); return; }
    ui.doctorId = id;
    C.sheet('Lembrete de consulta', '<p>' + esc(d.name) + ' · ' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</p><p class="tr-mute">Um alerta um dia antes ("preparar a página") e uma hora antes.</p><div class="tr-row">' + btn('ics', 'Para a agenda do seu celular (arquivo)', id, 'tr-main') + btn('gcal', 'Adicionar ao Google Agenda', id) + '</div>');
  };
  function stamp(local) { return local.replace(/[-:]/g, '').slice(0, 8) + 'T' + (local.slice(11, 16).replace(':', '') || '0900') + '00'; }
  function plusHour(local) { var h = +local.slice(11, 13); if (isNaN(h)) h = 9; return local.slice(0, 11) + ('0' + Math.min(23, h + 1)).slice(-2) + (local.slice(13, 16) || ':00'); }
  TR.ics = function (d) {
    var end = plusHour(d.next.length > 10 ? d.next : d.next + 'T09:00');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tik-refui//HE', 'BEGIN:VEVENT', 'UID:' + d.id + '-' + stamp(d.next) + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + stamp(d.next), 'DTEND:' + stamp(end),
      'SUMMARY:Consulta: ' + d.name.replace(/[,;\n]/g, ' '), 'DESCRIPTION:Preparar a página da consulta: ' + PAGE,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Preparar a página da consulta', 'TRIGGER:-P1D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Sua consulta é daqui a uma hora', 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  acts.ics = function (id) { C.used('ics'); C.download('tor.ics', new Blob([TR.ics(C.doc(id))], { type: 'text/calendar' })); };
  acts.gcal = function (id) {
    var d = C.doc(id), n = d.next.length > 10 ? d.next : d.next + 'T09:00';
    C.used('gcal');
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Consulta: ' + d.name) + '&dates=' + stamp(n) + '/' + stamp(plusHour(n)) + '&details=' + encodeURIComponent('Preparar a página da consulta: ' + PAGE), '_blank', 'noopener');
  };

  // ========== 7. הדף למטפל ==========
  function sheetHtml(x) {
    var h = '<div class="tr-doc"><header><h2>' + esc(x.name || 'Paciente') + (x.age ? ' · Idade ' + esc(x.age) : '') + '</h2><p>' + M.he(x.date) + (x.since ? ' · Desde a consulta de ' + M.he(x.since) : ' · Último mês') + (x.doctor ? ' · Para ' + esc(x.doctor) : '') + (x.allergies ? ' · <b>Alergias: ' + esc(x.allergies) + '</b>' : '') + '</p></header>';
    h += '<p class="tr-overall">Medidas relatadas pelo paciente: <b>' + M.tallyText(x.metrics) + '</b></p>';
    var mk = (x.maakav || []).length ? '<section><h3>Acompanhamentos pessoais (' + (x.since ? 'Desde a consulta anterior' : 'Últimas 4 semanas') + ')</h3>' + list(x.maakav.map(function (r) { return '<b>' + esc(r[0]) + '</b>: ' + esc(r[1]); })) + '</section>' : '';
    if (x.top.length) h += '<section class="tr-top"><h3>O que é importante eu trazer à tona</h3><ol>' + x.top.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></section>';
    if (x.kind === 'talk') return h + mk + talkSheet(x);
    h += '<section><h3>Tendências (0–10)</h3>' + graphs(x) + (x.marks.length ? '<p class="tr-small">Linha vertical no gráfico = troca de medicamento: ' + x.marks.map(function (k) { return M.he(M.fromNum(x.from + k[0])) + ' ' + esc(k[1]); }).join(' · ') + '</p>' : '') + '</section>';
    h += mk;
    h += '<section><h3>Medicamentos atuais</h3>' + (x.meds.length ? '<ul>' + x.meds.map(function (m) {
      var bits = [m.help && 'Relatado: ' + m.help, m.side.length && 'Efeitos colaterais: ' + m.side.join(', '), m.ch.length && m.ch.join('; '), m.taken && 'Adesão: ' + m.taken, m.stop && 'Suspenso', !m.mine && m.by && 'Prescrito por: ' + m.by].filter(Boolean);
      return '<li' + (m.mine ? ' class="mine"' : '') + '><b>' + esc(m.n) + '</b> ' + esc([m.d, m.w].filter(Boolean).join(', ')) + (bits.length ? ' <small>– ' + esc(bits.join(' · ')) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p>Nenhum medicamento registrado.</p>') + '</section>';
    if (x.events.length) h += '<section><h3>Eventos durante o período</h3>' + list(x.events.slice(0, 7).map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + (x.events.length > 7 ? '<p class="tr-small">E também ' + (x.events.length - 7) + '</p>' : '') + '</section>';
    if (x.requests.length || x.questions.length) h += '<section><h3>Pedidos e perguntas</h3>' + list(x.requests.map(function (r) { return 'Pedido: ' + esc(r); }).concat(x.questions.map(esc))) + '</section>';
    if (x.last.date || x.last.tasks.length) h += '<section><h3>Da última vez' + (x.last.date ? ' (' + M.he(x.last.date) + ')' : '') + '</h3>' + (x.last.decided ? '<p>' + esc(x.last.decided) + '</p>' : '') + list(x.last.tasks.map(function (t) { return (t[1] ? '✔ ' : '☐ ') + esc(t[0]); })) + '</section>';
    return h + foot(x);
  }
  function foot(x) { return '<footer>Autorrelato do paciente' + (x.companion ? ' (inclui observações de uma pessoa de apoio)' : '') + ' · Não é prontuário médico · Gerado em hakelim.com</footer></div>'; }
  function talkSheet(x) {
    var h = '<section><h3>Tendências emocionais e de funcionamento (0–10)</h3>' + graphs(x) + '</section>';
    if (x.goals.length) h += '<section><h3>Progresso em relação às metas (relatado pelo paciente)</h3>' + list(x.goals.map(goalLine)) + '</section>';
    if (x.practice.length) h += '<section><h3>Prática entre as sessões</h3>' + list(x.practice.map(function (p) { return esc(p.n) + ': feito ' + p.count + ' vezes'; })) + '</section>';
    if (x.events.length) h += '<section><h3>O que aconteceu esta semana</h3>' + list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + '</section>';
    if (x.questions.length) h += '<section><h3>O que falar</h3>' + list(x.questions.map(esc)) + '</section>';
    if (x.requests.length) h += '<section><h3>Pedidos</h3>' + list(x.requests.map(esc)) + '</section>';
    var l = x.last;
    if (l.came || l.took || l.decided) h += '<section><h3>Da sessão anterior (' + M.he(l.date) + ')</h3>' + (l.came ? '<p>O que surgiu: ' + esc(l.came) + '</p>' : '') + (l.took ? '<p>O que levei: ' + esc(l.took) + '</p>' : '') + (l.decided ? '<p>' + esc(l.decided) + '</p>' : '') + '</section>';
    return h + '<p class="tr-small">' + esc(M.medNoteText(x.medNote)) + '</p>' + foot(x);
  }
  TR.shortText = function (x) {
    var t = ['Resumo da consulta – ' + (x.name || '') + ' · ' + M.he(x.date), 'Medidas: ' + M.tallyText(x.metrics)];
    if (x.top.length) t.push('', 'Importante para mim trazer à tona:', x.top.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'));
    var ms = x.metrics.filter(function (m) { return m.dir !== 'few'; });
    if (ms.length) t.push('', ms.map(function (m) { return m.n + ': ' + change(m); }).join('\n'));
    if ((x.maakav || []).length) t.push('', x.maakav.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n'));
    var meds = x.meds.filter(function (m) { return !m.stop; });
    if (x.kind === 'talk') {
      if (x.goals.length) t.push('', 'Metas:', x.goals.map(function (g) { return g.n + ': ' + (M.GOAL[g.dir] || 'Ainda não marcado'); }).join('\n'));
      if (x.practice.length) t.push('', 'Exercício: ' + x.practice.map(function (p) { return p.n + ' (' + p.count + ' vezes)'; }).join(', '));
      if (x.questions.length) t.push('', 'Para falar: ' + x.questions.join(', '));
      t.push('', M.medNoteText(x.medNote));
    }
    if (meds.length) t.push('', 'Medicamentos: ' + meds.map(function (m) { return m.n + ' ' + m.d + (m.help ? ' (' + m.help + ')' : ''); }).join(', '));
    if (x.requests.length) t.push('', 'Pedidos: ' + x.requests.join(', '));
    return t.join('\n');
  };
  views.doctor = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    TR.x = x;
    TR.printable = sheetHtml(x);
    return chooser() + '<div class="tr-row">' + btn('room', '📱 Modo consultório', '', 'tr-main') + btn('link', '🔒 Link criptografado para o médico') + btn('print', 'Imprimir / PDF') + btn('wa_short', 'WhatsApp (resumido)') + '</div>' + TR.printable;
  };
  acts.room = function () { C.used('room'); C.sheet('Para o médico', sheetHtml(M.summary(S(), ui.doctorId, C.today())), 'tr-full'); };
  acts.wa_short = function () { C.used('wa'); C.wa(TR.shortText(TR.x)); };
  acts.link = function () {
    var x = M.summary(S(), ui.doctorId, C.today()), code = DB.linkCode();
    DB.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#d=' + blob; TR.code = DB.showCode(code);
      try { var sent = JSON.parse(localStorage.getItem('tr-sent') || '[]'); sent.unshift({ code: code, at: C.today(), doctorId: x.doctorId }); localStorage.setItem('tr-sent', JSON.stringify(sent.slice(0, 10))); } catch (e) {}
      C.used('link');
      C.sheet('Link criptografado para o médico', '<p>Código para abrir: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Entregue o código ao médico separadamente (pessoalmente, ou por um canal diferente do link). Quem receber o link sem o código não consegue ler, desde que o código não seja enviado na mesma conversa. Só o resumo da página está no link, e ele não é armazenado em nenhum servidor. Quem tiver o link e o código pode ler, então envie-os apenas ao seu profissional de saúde.</p><div class="tr-row">' + btn('link_copy', 'Copiar o link', '', 'tr-main') + btn('link_wa', 'Enviar pelo WhatsApp') + btn('code_copy', 'Copiar o código') + '</div>');
    }, function () { C.toast('Este navegador não oferece suporte a criptografia. Você pode imprimir ou salvar como PDF.'); });
  };
  acts.link_copy = function () { C.copy(TR.link, 'Link copiado'); };
  acts.code_copy = function () { C.copy(TR.code, 'Código copiado'); };
  acts.link_wa = function () { C.wa('Resumo da consulta (abre com um código que eu vou te passar separadamente):\n' + TR.link); };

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
      box.textContent = 'Abrindo…';
      DB.unseal(blob, code).then(function (x) { C.closeSheet(); done(shape(M.clean(x)), code); }, function () { box.textContent = 'O código não confere, ou o link foi cortado.'; });
      return false;
    }, { ok: 'abrir', intro: '<p class="tr-mute">' + intro + '</p>' });
    var inp = document.querySelector('.tr-sheet input'); inp.dir = 'ltr'; inp.maxLength = 20; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; inp.spellcheck = false;
  }
  function doctorView(x, code) {
    C.used('open_link');
    var box = C.sheet('Resumo do paciente', sheetHtml(x) +
      '<form class="tr-reply"><h3>Resumo do terapeuta e tarefas até a próxima sessão</h3><div class="tr-f"><label for="tr-r-sum">Resumo</label><textarea id="tr-r-sum" rows="4"></textarea></div><div class="tr-f"><label for="tr-r-tasks">Tarefas (uma por linha)</label><textarea id="tr-r-tasks" rows="3"></textarea></div><div class="tr-f"><label for="tr-r-next">Próxima sessão</label><input id="tr-r-next" type="datetime-local"></div><div class="tr-row"><button type="submit" class="tr-b tr-main">Enviar de volta ao paciente</button><button type="button" class="tr-b" data-act="print">Imprimir</button></div><div class="tr-out" aria-live="polite"></div></form>', 'tr-full');
    TR.printable = sheetHtml(x);
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return box.querySelector(id).value.trim(); };
      var r = { k: 'r', kind: x.kind || '', doctorId: x.doctorId, doctor: x.doctor, date: C.today(), summary: v('#tr-r-sum'), tasks: v('#tr-r-tasks').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), next: v('#tr-r-next') };
      if (!r.summary && !r.tasks.length && !r.next) { C.toast('Escreva pelo menos uma coisa.'); return; }
      DB.seal(r, code).then(function (blob) {
        TR.link = PAGE + '#r=' + blob;
        var out = box.querySelector('.tr-out');
        out.innerHTML = '<p>O link está pronto. O paciente abre com o mesmo código.</p><div class="tr-row">' + btn('link_copy', 'Copiar o link', '', 'tr-main') + btn('reply_wa', 'Enviar pelo WhatsApp') + '</div><div class="tr-qr"></div>';
        C.used('reply');
        qr(out.querySelector('.tr-qr'), TR.link);
        out.scrollIntoView();
      });
    });
  }
  acts.reply_wa = function () { C.wa('Resumo da consulta (abre com o mesmo código):\n' + TR.link); };
  function qr(el, text) {
    if (text.length > 1800) { el.innerHTML = '<p class="tr-mute">O resumo é longo demais para um QR code. Copie o link.</p>'; return; }
    function draw() { try { new window.QRCode(el, { text: text, width: 260, height: 260, correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) { el.innerHTML = '<p class="tr-mute">Sem QR code para este link. Copie-o.</p>'; } }
    if (window.QRCode) draw(); else { var s = document.createElement('script'); s.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; s.onload = draw; document.head.appendChild(s); }
  }
  function patientReceive(r) {
    if (TR.locked()) { TR.whenUnlocked(function () { patientReceive(r); }); return; }
    var start = S().demo ? DB.load() : Promise.resolve(S());
    start.then(function (real) {
      var s = real || DB.empty();
      C.form('Resumo devolvido por ' + (r.doctor || 'o terapeuta'), [{ k: 'ok', l: 'Adicionar ao meu arquivo (à linha do tempo das consultas e tarefas)', t: 'check', v: true }], function (o) {
        if (!o.ok) return;
        var d = M.byId(s.doctors, r.doctorId) || s.doctors.filter(function (z) { return z.name === r.doctor; })[0];
        if (!d) { d = { id: r.doctorId || DB.uid(), name: r.doctor || 'o terapeuta', kind: r.kind === 'talk' ? 'talk' : '', field: 'Outro', metrics: [], top: [] }; s.doctors.push(d); }
        if (s.visits.some(function (v) { return v.doctorId === d.id && v.date === r.date && v.decided === r.summary; })) { C.toast('Este resumo já está no seu arquivo.'); return; }
        s.visits.push({ id: DB.uid(), doctorId: d.id, date: r.date, decided: r.summary, fromDoctor: true });
        (r.tasks || []).forEach(function (t) { s.tasks.push({ id: DB.uid(), doctorId: d.id, text: t, type: d.kind === 'talk' ? 'practice' : 'other', dates: [], done: false }); });
        if (r.next) d.next = r.next;
        TR.setState(s); C.used('import_reply'); C.save('Adicionado ao seu arquivo ✓'); C.go('home');
      }, { ok: 'OK', intro: '<p>' + esc(r.summary || '') + '</p>' + (r.tasks && r.tasks.length ? list(r.tasks.map(esc)) : '') + (r.next ? '<p>Próxima consulta: ' + M.he(r.next) + ' ' + esc(r.next.slice(11, 16)) + '</p>' : '') });
    });
  }
  function handleHash() {
    var h = window.__trHash || '';
    window.__trHash = '';
    var m = /^#([drm])=([A-Za-z0-9_-]+)/.exec(h);
    if (!m) return;
    if (m[1] === 'd') askCode(m[2], 'Resumo de um paciente', 'O resumo está criptografado. Você recebeu o código do paciente. Nada é armazenado no servidor.', doctorView);
    else if (m[1] === 'm') askCode(m[2], 'Um resumo compartilhado com você', 'O resumo está criptografado. Você recebeu o código de quem enviou. Nada é armazenado.', function (x) { if (TR.showDigest) TR.showDigest(x); });
    else TR.whenUnlocked(function () { askCode(m[2], 'Resumo do terapeuta', 'Este é o mesmo código que você passou ao enviar o link.', function (r) { patientReceive(r); }); });
  }
  window.addEventListener('tr-link', handleHash);
  TR.afterBoot = handleHash;
  TR.sheetHtml = sheetHtml;
})();
