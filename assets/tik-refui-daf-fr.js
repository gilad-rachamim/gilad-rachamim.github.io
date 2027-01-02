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
    return '<label class="tr-f">Quel médecin ou thérapeute <select data-chg="pickdoc">' + S().doctors.map(function (d) { return '<option value="' + d.id + '"' + (d.id === ui.doctorId ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></label>';
  }
  acts.pickdoc = function (_, el) { ui.doctorId = el.value; C.render(); };
  var noDoc = '<p class="tr-mute">Ajoutez d\'abord un médecin dans l\'onglet « Médecins ».</p>';
  function list(items) { return '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function change(m) { return M.changeText(m); }

  // ========== 6. הדף לפגישה (למטופל) ==========
  views.visit = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    if (x.kind === 'talk') return talkVisit(d, x);
    var h = chooser();
    h += topCard(d, 'Le médecin');
    h += '<div class="tr-card"><h3>Ce qui a changé ' + (x.since ? 'Depuis ' + M.he(x.since) : 'le mois dernier') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Événements à afficher</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Aucun. Ajoutez-les dans l\'onglet « Journal ».</p>') + '</div>';
    var medLines = x.meds.filter(function (m) { return m.mine; }).map(function (m) {
      var bits = [];
      if (m.left !== null && m.left <= 7) bits.push('Épuisé dans ' + m.left + ' jours');
      if (m.help) bits.push(m.help);
      if (m.side.length) bits.push('Effets secondaires : ' + m.side.join(', '));
      return '<b>' + esc(m.n) + '</b> ' + esc(m.d) + (bits.length ? ' – ' + esc(bits.join(' · ')) : '');
    });
    h += '<div class="tr-card"><h3>Médicaments prescrits par ce médecin</h3>' + (medLines.length ? list(medLines) : '<p class="tr-mute">Aucun médicament lié.</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>Questions pour le médecin</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Retirer', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('q_add', '+ Question', '', 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Demandes au médecin</h3>' + (x.requests.length ? list(x.requests.map(esc)) : '<p class="tr-mute">Aucune. Marquez les documents pour vos demandes de droits dans l\'onglet « Quoi demander ».</p>') + '</div>';
    var open = S().tasks.filter(function (k) { return k.doctorId === d.id && !k.done; });
    if (open.length) h += '<div class="tr-card"><h3>Toujours non fait depuis la dernière fois</h3>' + list(open.map(function (k) { return esc(k.text); })) + '</div>';
    h += '<div class="tr-row">' + btn('remind', 'Rappel dans l\'agenda', d.id, 'tr-sm') + btn('godoctor', 'Vers la page du thérapeute et le partage', '', 'tr-main') + '</div>';
    return h;
  };
  function topCard(d, who) {
    return '<div class="tr-card"><h3>Les 3 choses les plus importantes pour moi</h3><p class="tr-mute">' + who + ' lit d\'abord le début. Écrivez-les par ordre d\'importance.</p>' +
      [0, 1, 2].map(function (i) { return '<label class="tr-f">' + (i + 1) + '. <input data-chg="top" data-id="' + i + '" maxlength="90" value="' + esc((d.top || [])[i] || '') + '"></label>'; }).join('') + '</div>';
  }
  // הדף לפגישה בקו של טיפול בשיחה
  function talkVisit(d, x) {
    var h = chooser() + topCard(d, 'Le thérapeute');
    h += '<div class="tr-card"><h3>Comment j\'ai été ' + (x.since ? 'Depuis ' + M.he(x.since) : 'le mois dernier') + '</h3>' + list(x.metrics.map(function (m) { return esc(m.n) + ': ' + change(m); })) + '</div>';
    h += '<div class="tr-card"><h3>Mes objectifs</h3>' + ((d.goals || []).length ? C.goalsHtml(d) : '<p class="tr-mute">Aucun objectif pour l\'instant.</p>') + '<div class="tr-row">' + btn('goals', 'Modifier les objectifs', d.id, 'tr-sm') + '</div></div>';
    var pr = S().tasks.filter(function (k) { return k.doctorId === d.id && k.type === 'practice' && !k.done; });
    h += '<div class="tr-card"><h3>Exercices entre les séances</h3>' + (pr.length ? '<ul class="tr-list">' + pr.map(function (k) {
      var n = x.since ? (k.dates || []).filter(function (z) { return z >= x.since; }).length : (k.dates || []).length;
      return '<li><span>' + esc(k.text) + ' <small>Marqué ' + n + ' fois</small></span>' + C.practiceBtn(k) + '</li>';
    }).join('') + '</ul>' : '<p class="tr-mute">Aucun exercice enregistré.</p>') + '<div class="tr-row">' + btn('practice_new', '+ Exercice', d.id, 'tr-sm') + '</div></div>';
    h += '<div class="tr-card"><h3>Ce qui s\'est passé cette semaine</h3>' + (x.events.length ? list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) : '<p class="tr-mute">Aucun. Ajoutez-les dans l\'onglet « Journal ».</p>') + '</div>';
    var qs = S().questions.filter(function (q) { return q.doctorId === d.id && !q.done; });
    h += '<div class="tr-card"><h3>Sujets à aborder à la prochaine séance</h3>' + (qs.length ? '<ul class="tr-list">' + qs.map(function (q) { return '<li><span>' + esc(q.text) + '</span>' + btn('q_del', 'Retirer', q.id, 'tr-sm') + '</li>'; }).join('') + '</ul>' : '') + '<div class="tr-row">' + btn('topic', '+ Sujet', d.id, 'tr-sm') + '</div></div>';
    if (x.requests.length) h += '<div class="tr-card"><h3>Demandes au thérapeute</h3>' + list(x.requests.map(esc)) + '</div>';
    h += '<p class="tr-mute">' + esc(M.medNoteText(x.medNote)) + '</p>';
    h += '<div class="tr-row">' + btn('session', 'Après la séance (une minute)', d.id, 'tr-sm') + btn('remind', 'Rappel dans l\'agenda', d.id, 'tr-sm') + btn('godoctor', 'Vers la page du thérapeute et le partage', '', 'tr-main') + '</div>';
    return h;
  }
  function goalLine(g) { return esc(g.n) + ': ' + (M.GOAL[g.dir] ? 'Le plus récent ' + M.GOAL[g.dir] + ' <small>(marqué : progrès ' + g.up + ', sans changement ' + g.same + ', recul ' + g.down + ')</small>' : 'Pas encore noté'); }
  function graphs(x) { return '<div class="tr-graphs">' + x.metrics.map(function (m) { return '<figure><figcaption>' + esc(m.n) + ' <small>' + change(m) + '</small></figcaption>' + C.spark(m.s, x.span, x.marks) + '</figure>'; }).join('') + '</div>'; }
  acts.top = function (i, el) {
    var d = C.doc(ui.doctorId); d.top = d.top || []; d.top[+i] = el.value.trim();
    if (!S().demo) DB.save(S());
  };
  acts.q_add = function () {
    C.form('Question pour le médecin', [{ k: 'text', l: 'La question', t: 'area', req: true, mic: true }], function (o) { S().questions.push({ id: DB.uid(), doctorId: ui.doctorId, text: o.text, done: false }); C.used('question'); C.save('Ajouté'); });
  };
  acts.q_del = function (id) { S().questions = S().questions.filter(function (q) { return q.id !== id; }); C.save(); };
  acts.godoctor = function () { C.go('doctor'); };

  // ---------- תזכורת: קובץ יומן + יומן גוגל. בלי מידע רפואי בתוך האירוע ----------
  acts.remind = function (id) {
    var d = C.doc(id);
    if (!d || !d.next) { C.toast('Ajoutez d\'abord une date pour le prochain rendez-vous avec le médecin.'); return; }
    ui.doctorId = id;
    C.sheet('Rappel de rendez-vous', '<p>' + esc(d.name) + ' · ' + M.he(d.next) + ' ' + esc(d.next.slice(11, 16)) + '</p><p class="tr-mute">Une alerte la veille (« préparer la page ») et une heure avant.</p><div class="tr-row">' + btn('ics', 'Vers l\'agenda de votre téléphone (fichier)', id, 'tr-main') + btn('gcal', 'Ajouter à Google Agenda', id) + '</div>');
  };
  function stamp(local) { return local.replace(/[-:]/g, '').slice(0, 8) + 'T' + (local.slice(11, 16).replace(':', '') || '0900') + '00'; }
  function plusHour(local) { var h = +local.slice(11, 13); if (isNaN(h)) h = 9; return local.slice(0, 11) + ('0' + Math.min(23, h + 1)).slice(-2) + (local.slice(13, 16) || ':00'); }
  TR.ics = function (d) {
    var end = plusHour(d.next.length > 10 ? d.next : d.next + 'T09:00');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tik-refui//HE', 'BEGIN:VEVENT', 'UID:' + d.id + '-' + stamp(d.next) + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + stamp(d.next), 'DTEND:' + stamp(end),
      'SUMMARY:Rendez-vous : ' + d.name.replace(/[,;\n]/g, ' '), 'DESCRIPTION:Préparer la page du rendez-vous : ' + PAGE,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Préparer la page du rendez-vous', 'TRIGGER:-P1D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Votre rendez-vous est dans une heure', 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  acts.ics = function (id) { C.used('ics'); C.download('tor.ics', new Blob([TR.ics(C.doc(id))], { type: 'text/calendar' })); };
  acts.gcal = function (id) {
    var d = C.doc(id), n = d.next.length > 10 ? d.next : d.next + 'T09:00';
    C.used('gcal');
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Rendez-vous : ' + d.name) + '&dates=' + stamp(n) + '/' + stamp(plusHour(n)) + '&details=' + encodeURIComponent('Préparer la page du rendez-vous : ' + PAGE), '_blank', 'noopener');
  };

  // ========== 7. הדף למטפל ==========
  function sheetHtml(x) {
    var h = '<div class="tr-doc"><header><h2>' + esc(x.name || 'Patient') + (x.age ? ' · Âge ' + esc(x.age) : '') + '</h2><p>' + M.he(x.date) + (x.since ? ' · Depuis la visite du ' + M.he(x.since) : ' · Le mois dernier') + (x.doctor ? ' · Pour ' + esc(x.doctor) : '') + (x.allergies ? ' · <b>Allergies : ' + esc(x.allergies) + '</b>' : '') + '</p></header>';
    h += '<p class="tr-overall">Mesures telles que rapportées par le patient : <b>' + M.tallyText(x.metrics) + '</b></p>';
    var mk = (x.maakav || []).length ? '<section><h3>Suivis personnels (' + (x.since ? 'Depuis le rendez-vous précédent' : '4 dernières semaines') + ')</h3>' + list(x.maakav.map(function (r) { return '<b>' + esc(r[0]) + '</b>: ' + esc(r[1]); })) + '</section>' : '';
    if (x.top.length) h += '<section class="tr-top"><h3>Ce qui est important pour moi d\'aborder</h3><ol>' + x.top.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></section>';
    if (x.kind === 'talk') return h + mk + talkSheet(x);
    h += '<section><h3>Tendances (0–10)</h3>' + graphs(x) + (x.marks.length ? '<p class="tr-small">La ligne verticale sur le graphique = changement de médicament : ' + x.marks.map(function (k) { return M.he(M.fromNum(x.from + k[0])) + ' ' + esc(k[1]); }).join(' · ') + '</p>' : '') + '</section>';
    h += mk;
    h += '<section><h3>Médicaments actuels</h3>' + (x.meds.length ? '<ul>' + x.meds.map(function (m) {
      var bits = [m.help && 'Signalé : ' + m.help, m.side.length && 'Effets secondaires : ' + m.side.join(', '), m.ch.length && m.ch.join('; '), m.taken && 'Observance : ' + m.taken, m.stop && 'Arrêté', !m.mine && m.by && 'Prescrit par : ' + m.by].filter(Boolean);
      return '<li' + (m.mine ? ' class="mine"' : '') + '><b>' + esc(m.n) + '</b> ' + esc([m.d, m.w].filter(Boolean).join(', ')) + (bits.length ? ' <small>– ' + esc(bits.join(' · ')) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p>Aucun médicament enregistré.</p>') + '</section>';
    if (x.events.length) h += '<section><h3>Événements pendant la période</h3>' + list(x.events.slice(0, 7).map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + (x.events.length > 7 ? '<p class="tr-small">Et aussi ' + (x.events.length - 7) + '</p>' : '') + '</section>';
    if (x.requests.length || x.questions.length) h += '<section><h3>Demandes et questions</h3>' + list(x.requests.map(function (r) { return 'Demande : ' + esc(r); }).concat(x.questions.map(esc))) + '</section>';
    if (x.last.date || x.last.tasks.length) h += '<section><h3>Depuis la dernière fois' + (x.last.date ? ' (' + M.he(x.last.date) + ')' : '') + '</h3>' + (x.last.decided ? '<p>' + esc(x.last.decided) + '</p>' : '') + list(x.last.tasks.map(function (t) { return (t[1] ? '✔ ' : '☐ ') + esc(t[0]); })) + '</section>';
    return h + foot(x);
  }
  function foot(x) { return '<footer>Auto-déclaration du patient' + (x.companion ? ' (comprend les observations d\'une personne de soutien)' : '') + ' · Ce n\'est pas un dossier médical · Généré sur hakelim.com</footer></div>'; }
  function talkSheet(x) {
    var h = '<section><h3>Tendances émotionnelles et fonctionnelles (0–10)</h3>' + graphs(x) + '</section>';
    if (x.goals.length) h += '<section><h3>Progrès vers les objectifs (selon le patient)</h3>' + list(x.goals.map(goalLine)) + '</section>';
    if (x.practice.length) h += '<section><h3>Exercices entre les séances</h3>' + list(x.practice.map(function (p) { return esc(p.n) + ' : fait ' + p.count + ' fois'; })) + '</section>';
    if (x.events.length) h += '<section><h3>Ce qui s\'est passé cette semaine</h3>' + list(x.events.map(function (e) { return e[0] + ' · ' + esc(e[1]); })) + '</section>';
    if (x.questions.length) h += '<section><h3>Sujets à aborder</h3>' + list(x.questions.map(esc)) + '</section>';
    if (x.requests.length) h += '<section><h3>Demandes</h3>' + list(x.requests.map(esc)) + '</section>';
    var l = x.last;
    if (l.came || l.took || l.decided) h += '<section><h3>De la séance précédente (' + M.he(l.date) + ')</h3>' + (l.came ? '<p>Ce qui est ressorti : ' + esc(l.came) + '</p>' : '') + (l.took ? '<p>Ce que j\'en retiens : ' + esc(l.took) + '</p>' : '') + (l.decided ? '<p>' + esc(l.decided) + '</p>' : '') + '</section>';
    return h + '<p class="tr-small">' + esc(M.medNoteText(x.medNote)) + '</p>' + foot(x);
  }
  TR.shortText = function (x) {
    var t = ['Résumé du rendez-vous – ' + (x.name || '') + ' · ' + M.he(x.date), 'Mesures : ' + M.tallyText(x.metrics)];
    if (x.top.length) t.push('', 'Important pour moi à aborder :', x.top.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'));
    var ms = x.metrics.filter(function (m) { return m.dir !== 'few'; });
    if (ms.length) t.push('', ms.map(function (m) { return m.n + ': ' + change(m); }).join('\n'));
    if ((x.maakav || []).length) t.push('', x.maakav.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n'));
    var meds = x.meds.filter(function (m) { return !m.stop; });
    if (x.kind === 'talk') {
      if (x.goals.length) t.push('', 'Objectifs :', x.goals.map(function (g) { return g.n + ': ' + (M.GOAL[g.dir] || 'Pas encore noté'); }).join('\n'));
      if (x.practice.length) t.push('', 'Exercice : ' + x.practice.map(function (p) { return p.n + ' (' + p.count + ' fois)'; }).join(', '));
      if (x.questions.length) t.push('', 'À aborder : ' + x.questions.join(', '));
      t.push('', M.medNoteText(x.medNote));
    }
    if (meds.length) t.push('', 'Médicaments : ' + meds.map(function (m) { return m.n + ' ' + m.d + (m.help ? ' (' + m.help + ')' : ''); }).join(', '));
    if (x.requests.length) t.push('', 'Demandes : ' + x.requests.join(', '));
    return t.join('\n');
  };
  views.doctor = function () {
    var d = pickDoctor();
    if (!d) return noDoc;
    var x = M.summary(S(), d.id, C.today());
    TR.x = x;
    TR.printable = sheetHtml(x);
    return chooser() + '<div class="tr-row">' + btn('room', '📱 Mode salle d\'examen', '', 'tr-main') + btn('link', '🔒 Lien chiffré pour le médecin') + btn('print', 'Imprimer / PDF') + btn('wa_short', 'WhatsApp (bref)') + '</div>' + TR.printable;
  };
  acts.room = function () { C.used('room'); C.sheet('Pour le médecin', sheetHtml(M.summary(S(), ui.doctorId, C.today())), 'tr-full'); };
  acts.wa_short = function () { C.used('wa'); C.wa(TR.shortText(TR.x)); };
  acts.link = function () {
    var x = M.summary(S(), ui.doctorId, C.today()), code = DB.linkCode();
    DB.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#d=' + blob; TR.code = DB.showCode(code);
      try { var sent = JSON.parse(localStorage.getItem('tr-sent') || '[]'); sent.unshift({ code: code, at: C.today(), doctorId: x.doctorId }); localStorage.setItem('tr-sent', JSON.stringify(sent.slice(0, 10))); } catch (e) {}
      C.used('link');
      C.sheet('Lien chiffré pour le médecin', '<p>Code pour ouvrir : <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Donnez le code au médecin séparément (en personne, ou par un autre canal que le lien). Quelqu\'un qui reçoit le lien sans le code ne peut pas le lire, tant que le code n\'est pas envoyé dans la même conversation. Seul le résumé affiché sur la page est dans le lien, et il n\'est stocké sur aucun serveur. Toute personne qui a à la fois le lien et le code peut le lire : ne les envoyez qu\'à votre soignant.</p><div class="tr-row">' + btn('link_copy', 'Copier le lien', '', 'tr-main') + btn('link_wa', 'Envoyer sur WhatsApp') + btn('code_copy', 'Copier le code') + '</div>');
    }, function () { C.toast('Ce navigateur ne prend pas en charge le chiffrement. Vous pouvez imprimer ou enregistrer en PDF.'); });
  };
  acts.link_copy = function () { C.copy(TR.link, 'Lien copié'); };
  acts.code_copy = function () { C.copy(TR.code, 'Code copié'); };
  acts.link_wa = function () { C.wa('Résumé du rendez-vous (s\'ouvre avec un code que je vous donnerai séparément) :\n' + TR.link); };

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
    C.form(title, [{ k: 'code', l: 'Code pour ouvrir', t: 'text', req: true }], function (o) {
      var box = document.querySelector('.tr-sheet .tr-err'), code = DB.cleanCode(o.code);
      box.textContent = 'Ouverture…';
      DB.unseal(blob, code).then(function (x) { C.closeSheet(); done(shape(M.clean(x)), code); }, function () { box.textContent = 'Le code ne correspond pas, ou le lien a été coupé.'; });
      return false;
    }, { ok: 'to open', intro: '<p class="tr-mute">' + intro + '</p>' });
    var inp = document.querySelector('.tr-sheet input'); inp.dir = 'ltr'; inp.maxLength = 20; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; inp.spellcheck = false;
  }
  function doctorView(x, code) {
    C.used('open_link');
    var box = C.sheet('Résumé du patient', sheetHtml(x) +
      '<form class="tr-reply"><h3>Résumé du thérapeute et tâches jusqu\'à la prochaine séance</h3><div class="tr-f"><label for="tr-r-sum">Résumé</label><textarea id="tr-r-sum" rows="4"></textarea></div><div class="tr-f"><label for="tr-r-tasks">Tâches (une par ligne)</label><textarea id="tr-r-tasks" rows="3"></textarea></div><div class="tr-f"><label for="tr-r-next">Prochaine séance</label><input id="tr-r-next" type="datetime-local"></div><div class="tr-row"><button type="submit" class="tr-b tr-main">Renvoyer au patient</button><button type="button" class="tr-b" data-act="print">Imprimer</button></div><div class="tr-out" aria-live="polite"></div></form>', 'tr-full');
    TR.printable = sheetHtml(x);
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return box.querySelector(id).value.trim(); };
      var r = { k: 'r', kind: x.kind || '', doctorId: x.doctorId, doctor: x.doctor, date: C.today(), summary: v('#tr-r-sum'), tasks: v('#tr-r-tasks').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), next: v('#tr-r-next') };
      if (!r.summary && !r.tasks.length && !r.next) { C.toast('Écrivez au moins une chose.'); return; }
      DB.seal(r, code).then(function (blob) {
        TR.link = PAGE + '#r=' + blob;
        var out = box.querySelector('.tr-out');
        out.innerHTML = '<p>Le lien est prêt. Le patient l\'ouvre avec le même code.</p><div class="tr-row">' + btn('link_copy', 'Copier le lien', '', 'tr-main') + btn('reply_wa', 'Envoyer sur WhatsApp') + '</div><div class="tr-qr"></div>';
        C.used('reply');
        qr(out.querySelector('.tr-qr'), TR.link);
        out.scrollIntoView();
      });
    });
  }
  acts.reply_wa = function () { C.wa('Résumé de la visite (s\'ouvre avec le même code) :\n' + TR.link); };
  function qr(el, text) {
    if (text.length > 1800) { el.innerHTML = '<p class="tr-mute">Le résumé est trop long pour un QR code. Copiez plutôt le lien.</p>'; return; }
    function draw() { try { new window.QRCode(el, { text: text, width: 260, height: 260, correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) { el.innerHTML = '<p class="tr-mute">Pas de QR code pour ce lien. Copiez-le à la place.</p>'; } }
    if (window.QRCode) draw(); else { var s = document.createElement('script'); s.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; s.onload = draw; document.head.appendChild(s); }
  }
  function patientReceive(r) {
    if (TR.locked()) { TR.whenUnlocked(function () { patientReceive(r); }); return; }
    var start = S().demo ? DB.load() : Promise.resolve(S());
    start.then(function (real) {
      var s = real || DB.empty();
      C.form('Résumé renvoyé par ' + (r.doctor || 'le thérapeute'), [{ k: 'ok', l: 'Ajouter à mon dossier (à la chronologie des visites et aux tâches)', t: 'check', v: true }], function (o) {
        if (!o.ok) return;
        var d = M.byId(s.doctors, r.doctorId) || s.doctors.filter(function (z) { return z.name === r.doctor; })[0];
        if (!d) { d = { id: r.doctorId || DB.uid(), name: r.doctor || 'le thérapeute', kind: r.kind === 'talk' ? 'talk' : '', field: 'Autre', metrics: [], top: [] }; s.doctors.push(d); }
        if (s.visits.some(function (v) { return v.doctorId === d.id && v.date === r.date && v.decided === r.summary; })) { C.toast('Ce résumé est déjà dans votre dossier.'); return; }
        s.visits.push({ id: DB.uid(), doctorId: d.id, date: r.date, decided: r.summary, fromDoctor: true });
        (r.tasks || []).forEach(function (t) { s.tasks.push({ id: DB.uid(), doctorId: d.id, text: t, type: d.kind === 'talk' ? 'practice' : 'other', dates: [], done: false }); });
        if (r.next) d.next = r.next;
        TR.setState(s); C.used('import_reply'); C.save('Ajouté à votre dossier ✓'); C.go('home');
      }, { ok: 'OK', intro: '<p>' + esc(r.summary || '') + '</p>' + (r.tasks && r.tasks.length ? list(r.tasks.map(esc)) : '') + (r.next ? '<p>Prochain rendez-vous : ' + M.he(r.next) + ' ' + esc(r.next.slice(11, 16)) + '</p>' : '') });
    });
  }
  function handleHash() {
    var h = window.__trHash || '';
    window.__trHash = '';
    var m = /^#([drm])=([A-Za-z0-9_-]+)/.exec(h);
    if (!m) return;
    if (m[1] === 'd') askCode(m[2], 'Résumé d\'un patient', 'Le résumé est chiffré. Vous avez reçu le code du patient. Rien n\'est stocké sur le serveur.', doctorView);
    else if (m[1] === 'm') askCode(m[2], 'Un résumé partagé avec vous', 'Le résumé est chiffré. Vous avez reçu le code de l\'expéditeur. Rien n\'est stocké.', function (x) { if (TR.showDigest) TR.showDigest(x); });
    else TR.whenUnlocked(function () { askCode(m[2], 'Résumé du thérapeute', 'C\'est le même code que vous avez donné lors de l\'envoi du lien.', function (r) { patientReceive(r); }); });
  }
  window.addEventListener('tr-link', handleHash);
  TR.afterBoot = handleHash;
  TR.sheetHtml = sheetHtml;
})();
