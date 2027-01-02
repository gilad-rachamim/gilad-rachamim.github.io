/* "אישור שליחה שלי" (בדף החלופה לפקס): רישום אישי של מה שנשלח, לאן ומתי. נשמר רק בטלפון (HKResult.log).
   זה לא אישור קבלה. תעודת הזהות לא נרשמת, ואם הוקלדה גם בשדה אחר היא מוסרת משם. */
(function (root) {
  'use strict';
  var ID = 'fax-ishur', PAGE = 'https://hakelim.com/kelim/machshev/fax/';
  var LANG = (typeof document !== 'undefined' && document.documentElement.lang || 'he').slice(0, 2);
  var STR = {
    he: { note: 'Un registre personnel, et non une confirmation de réception.', labels: ['À', 'Numéro de fax', 'E-mail', 'Objet', 'Numéro de dossier ou de demande', 'Mode d\'envoi', 'Numéro de référence', 'Le fichier'],
      removed: '(ת״ז הוסרה)', ready: /^הקובץ מוכן:\s*/, title: 'Mon registre d\'envois', wipe: 'Supprimer tous les enregistrements', ask: 'Supprimer tous les registres d\'envoi de ce téléphone ?',
      need: 'Indiquez ci-dessus à qui vous l\'avez envoyé : le nom du bureau (dans le champ « À »), le numéro de fax ou l\'e-mail.', nosave: 'Le navigateur n\'autorise pas l\'enregistrement. Faites une capture d\'écran pour garder les détails.', ok: 'Enregistré ✓ ' },
    en: { note: 'A personal record, not a proof of receipt.', labels: ['To', 'Fax number', 'Email', 'Subject', 'File or case number', 'Sent by', 'Reference number', 'File'],
      removed: '(ID number removed)', ready: /^The file is ready:\s*/, title: 'My sending record', wipe: 'Delete all records', ask: 'Delete all sending records from this phone?',
      need: 'Fill in above where you sent it: the office name (in the "To" field), the fax number or the email.', nosave: 'Your browser does not allow saving. Take a screenshot to keep the details.', ok: 'Recorded ✓ ' },
    fr: { note: 'Une note personnelle, pas un accusé de réception.', labels: ['À', 'Numéro de fax', 'E-mail', 'Objet', 'Numéro de dossier ou de demande', 'Mode d’envoi', 'Référence', 'Fichier'],
      removed: '(numéro d’identité retiré)', ready: /^Le fichier est prêt\s*:\s*/, title: 'Ma preuve d’envoi personnelle', wipe: 'Effacer toutes les notes', ask: 'Effacer toutes les notes d’envoi de ce téléphone ?',
      need: 'Indiquez plus haut à qui vous avez envoyé : le nom du bureau (champ « À »), le numéro de fax ou l’e-mail.', nosave: 'Votre navigateur ne permet pas l’enregistrement. Faites une capture d’écran pour garder les détails.', ok: 'Noté ✓ ' },
    ru: { note: 'Личная запись, а не подтверждение получения.', labels: ['Кому', 'Номер факса', 'Эл. почта', 'Тема', 'Номер дела или обращения', 'Способ отправки', 'Номер подтверждения', 'Файл'],
      removed: '(номер удостоверения удалён)', ready: /^Файл готов:\s*/, title: 'Моя запись об отправке', wipe: 'Удалить все записи', ask: 'Удалить все записи об отправке с телефона?',
      need: 'Укажите выше, куда вы отправили: название учреждения (в поле «Кому»), номер факса или эл. почту.', nosave: 'Браузер не разрешает сохранить. Сделайте снимок экрана, чтобы не потерять данные.', ok: 'Записано ✓ ' }
  };
  var S = STR[LANG] || STR.he;
  if (S !== STR.he && typeof location !== 'undefined') PAGE = 'https://hakelim.com' + location.pathname;
  var NOTE = S.note;
  var LABELS = ['dest', 'fax', 'email', 'subj', 'ref', 'way', 'num', 'file'].map(function (k, i) { return [k, S.labels[i]]; });

  // מוציא את ת"ז (כפי שהוקלדה, גם עם מקפים או רווחים, עם או בלי אפסים בהתחלה) מטקסט חופשי
  function scrub(s, id) {
    var d = String(id || '').replace(/\D/g, '').replace(/^0+/, '');
    s = String(s || '').trim();
    if (d.length < 5) return s;
    return s.replace(new RegExp('(^|\\D)(?:0[ \\-]?)*' + d.split('').join('[ \\-]?') + '(?!\\d)', 'g'), '$1' + S.removed);
  }
  function record(f, id) {
    var d = {};
    LABELS.forEach(function (l) { var v = scrub(f[l[0]], id); if (v) d[l[0]] = v; });
    // שדה החיפוש של הפקס מקבל גם שם של משרד: נרשם רק אם זה מספר
    if (d.fax && d.fax.replace(/\D/g, '').length < 5) delete d.fax;
    if (d.file) d.file = d.file.replace(S.ready, '');
    return d.dest || d.fax || d.email ? d : null;
  }
  function lines(d) { return LABELS.filter(function (l) { return d[l[0]]; }).map(function (l) { return [l[1], d[l[0]]]; }); }

  if (typeof module === 'object' && module.exports) { module.exports = { scrub: scrub, record: record, lines: lines }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var H = root.HKResult, go = $('fx-log-go'), box = $('fx-log-list');
  if (!go || !box || !H) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(id) { var e = $(id); return e ? (e.value !== undefined ? e.value : e.textContent) : ''; }
  function text(x) { return S.title + ' – ' + H.date(x.at) + '\n' + lines(x.d).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + '\n' + NOTE + '\n' + PAGE; }
  function html(x) {
    return lines(x.d).map(function (l) { return '<li><b>' + esc(l[0]) + ':</b> <bdi>' + esc(l[1]) + '</bdi></li>'; }).join('');
  }
  function draw() {
    var all = H.list(ID);
    box.textContent = '';
    all.forEach(function (x) {
      var el = document.createElement('div'); el.className = 'pd-box';
      el.style.overflowWrap = 'anywhere';
      el.innerHTML = '<p class="pd-big">' + esc(H.date(x.at)) + '</p><ul style="list-style:none;padding:0;margin:0">' + html(x) + '</ul><div></div>';
      H.bar(el.lastChild, {
        id: ID, tool: 'machshev_fax', title: S.title, text: function () { return text(x); },
        sheet: function () { return '<h1>' + S.title + '</h1><p>' + esc(H.date(x.at)) + '</p><ul>' + html(x) + '</ul><p><b>' + NOTE + '</b></p><p>' + PAGE + '</p>'; }
      });
      box.appendChild(el);
    });
    if (all.length) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.textContent = S.wipe; b.style.marginTop = '.8rem';
      b.addEventListener('click', function () { if (window.confirm(S.ask)) { H.remove(ID + ':log'); $('fx-log-msg').textContent = ''; draw(); } });
      box.appendChild(b);
    }
  }
  go.addEventListener('click', function () {
    var d = record({
      dest: val('fx-dest'), fax: val('fx-fax'), email: val('fx-email'), subj: val('fx-subj'), ref: val('fx-ref'),
      way: val('fx-log-way'), num: val('fx-log-num'), file: $('fx-out') && !$('fx-out').hidden ? val('fx-size') : ''
    }, val('fx-id'));
    var m = $('fx-log-msg');
    if (!d) { m.className = 'pd-err'; m.textContent = S.need; return; }
    if (!H.log(ID, d)) { m.className = 'pd-err'; m.textContent = S.nosave; return; }
    m.className = 'pd-ok'; m.textContent = S.ok + NOTE;
    $('fx-log-num').value = '';
    draw();
    if (window.toolUsed) window.toolUsed('machshev_fax', { how: 'ishur' });
  });
  draw();
})(typeof window !== 'undefined' ? window : this);
