// "מדביקים שאלות, מקבלים קובץ Kahoot" (/limudim/kahoot/): טקסט מוורד או מווטסאפ -> אותה רשימת שאלות ואותו קובץ אקסל.
(function () {
  'use strict';
  // דפים בשפות en/fr/ru/es: סימונים, מילים והודעות בשפת הדף. עברית (וכל שפה אחרת) – כמו שהיה.
  var LANG = typeof document !== 'undefined' ? (document.documentElement.getAttribute('lang') || 'he').slice(0, 2) : 'he';
  var F = {
    en: {
      mark: '\\(correct\\)|\\(correct answer\\)', flags: 'i', letters: 'abcd',
      qword: /^question(?:\s*(?:no\.?|#)?\s*\d+)?\s*[.):\-]\s*/i,
      ans: /^(?:the\s+)?(?:correct\s+)?answer\s*[:\-]\s*(.+)$/i,
      demo: '1. What is the capital of Israel?\nA. Tel Aviv\nB. Jerusalem *\nC. Haifa\nD. Eilat\n\n2. How many days does Hanukkah last?\n✓ Eight\nSeven\nThree',
      demoMsg: 'This is an example. Press "Turn into a Kahoot file".',
      many: function (n, c) { return 'Question ' + n + ' has ' + c + ' answers, and Kahoot accepts up to 4. 4 were kept, including the correct one.'; },
      multi: function (n) { return 'Several answers were marked in question ' + n + '. The first one was used.'; },
      empty: 'No questions yet. Paste them into the box.',
      head: function (c) { return c === 1 ? '1 question was read. ' : c + ' questions were read. '; },
      done: 'The file was downloaded.',
      fix: 'Check and fix them in the list below, then press "Download file for Kahoot".'
    },
    fr: {
      mark: '\\(correct\\)|\\(correcte\\)|\\(bonne réponse\\)', flags: 'i', letters: 'abcd',
      qword: /^question(?:\s*(?:n[o°]\.?)?\s*\d+)?\s*[.):\-]\s*/i,
      ans: /^(?:la\s+)?(?:bonne\s+)?réponse(?:\s+correcte)?\s*[:\-]\s*(.+)$/i,
      demo: '1. Quelle est la capitale d’Israël ?\nA. Tel Aviv\nB. Jérusalem *\nC. Haïfa\nD. Eilat\n\n2. Combien de jours dure Hanoucca ?\n✓ Huit\nSept\nTrois',
      demoMsg: 'Ceci est un exemple. Appuyez sur « Créer le fichier Kahoot ».',
      many: function (n, c) { return 'La question ' + n + ' a ' + c + ' réponses, et Kahoot en accepte 4 au maximum. 4 ont été gardées, dont la bonne.'; },
      multi: function (n) { return 'Plusieurs réponses sont marquées dans la question ' + n + '. La première a été retenue.'; },
      empty: 'Il n’y a pas encore de questions. Collez-les dans la case.',
      head: function (c) { return c === 1 ? '1 question a été lue. ' : c + ' questions ont été lues. '; },
      done: 'Le fichier a été téléchargé.',
      fix: 'Vérifiez et corrigez dans la liste ci-dessous, puis appuyez sur « Télécharger le fichier pour Kahoot ».'
    },
    es: {
      mark: '\\(correct[ao]\\)|\\(respuesta correcta\\)', flags: 'i', letters: 'abcd',
      qword: /^pregunta(?:\s*(?:n[o°º]\.?|#)?\s*\d+)?\s*[.):\-]\s*/i,
      ans: /^(?:la\s+)?(?:respuesta(?:\s+correcta)?)\s*[:\-]\s*(.+)$/i,
      demo: '1. ¿Cuál es la capital de Israel?\nA. Tel Aviv\nB. Jerusalén *\nC. Haifa\nD. Eilat\n\n2. ¿Cuántos días dura Janucá?\n✓ Ocho\nSiete\nTres',
      demoMsg: 'Esto es un ejemplo. Pulse «Convertir en archivo de Kahoot».',
      many: function (n, c) { return 'La pregunta ' + n + ' tiene ' + c + ' respuestas, y Kahoot acepta hasta 4. Se conservaron 4, incluida la correcta.'; },
      multi: function (n) { return 'En la pregunta ' + n + ' se marcaron varias respuestas. Se tomó la primera.'; },
      empty: 'Todavía no hay preguntas. Péguelas en el recuadro.',
      head: function (c) { return c === 1 ? 'Se leyó 1 pregunta. ' : 'Se leyeron ' + c + ' preguntas. '; },
      done: 'El archivo se descargó.',
      fix: 'Revíselas y corríjalas en la lista de abajo, y luego pulse «Descargar archivo para Kahoot».'
    },
    ru: {
      mark: '\\(верно\\)|\\(правильно\\)|\\(правильный ответ\\)', flags: 'i', letters: 'абвг', bullet: 'а-еА-Е',
      qword: /^вопрос(?:\s*№?\s*\d+)?\s*[.):\-]\s*/i,
      ans: /^(?:правильный\s+)?ответ\s*[:\-]\s*(.+)$/i,
      demo: '1. Какой город является столицей Израиля?\nА. Тель-Авив\nБ. Иерусалим *\nВ. Хайфа\nГ. Эйлат\n\n2. Сколько дней длится Ханука?\n✓ Восемь\nСемь\nТри',
      demoMsg: 'Это пример. Нажмите «Сделать файл Kahoot».',
      many: function (n, c) { return 'Вариантов ответа в вопросе ' + n + ': ' + c + ', а Kahoot принимает не больше 4. Оставлены 4, включая правильный.'; },
      multi: function (n) { return 'В вопросе ' + n + ' отмечено несколько ответов. Взят первый.'; },
      empty: 'Вопросов пока нет. Вставьте их в поле.',
      head: function (c) { return 'Прочитано вопросов: ' + c + '. '; },
      done: 'Файл скачан.',
      fix: 'Проверьте и исправьте их в списке ниже, затем нажмите «Скачать файл для Kahoot».'
    }
  }[LANG];
  var MARK = '(?:\\*|✓|✔|✅|☑|\\(נכון\\)|\\(התשובה הנכונה\\)' + (F ? '|' + F.mark : '') + ')';
  var HEAD = new RegExp('^\\s*' + MARK + '\\s*', F ? F.flags : ''), TAIL = new RegExp('\\s*' + MARK + '\\s*$', F ? F.flags : '');
  var LET = '[א-ו]|[a-fA-F]' + (F && F.bullet ? '|[' + F.bullet + ']' : '');
  var BULLET = new RegExp('^(?:[-–—•▪●○◦·]\\s*|\\(?(' + LET + '|\\d{1,2})\\s*[.)\\]:]\\s+|(' + LET + ')\\s*-\\s+)');
  var QWORD = F ? F.qword : /^שאלה(?:\s*(?:מס(?:פר|')\s*)?\d+)?\s*[.):\-]\s*/;
  var NUM = /^(\d{1,3})\s*[.)\-:]\s+/;
  var ANSLINE = F ? F.ans : /^(?:ה?תשובה(?:\s+ה?נכונה)?)\s*[:\-]\s*(.+)$/;

  function clean(l) {
    return l.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFE0F\uFEFF]/g, '').replace(/\u00A0/g, ' ')
      .replace(/^\s*\[\d{1,2}[\/.]\d{1,2}[^\]]*\]\s*[^:]{1,40}:\s*/, '')       // [25/12/2026, 12:03] שם:
      .replace(/^\s*\[\d{1,2}:\d{2}[^\]]*\]\s*[^:]{1,40}:\s*/, '')             // [12:03, 25/12/2026] שם:
      .replace(/^\s*\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},? \d{1,2}:\d{2}(?::\d{2})? - [^:]{1,40}:\s*/, '') // קובץ ייצוא
      .trim();
  }
  // מסיר סימוני "נכון" ותבליט, בכל סדר ("*ב. ירושלים*", "ב. ✓ ירושלים")
  function strip(l) {
    var ok = false, mark = '', num = 0, again = true;
    while (again) {
      again = false;
      if (HEAD.test(l)) { l = l.replace(HEAD, ''); ok = true; again = true; }
      if (TAIL.test(l)) { l = l.replace(TAIL, ''); ok = true; again = true; }
      var x = /^[✗✘❌☐]\s*/.exec(l); if (x) { l = l.slice(x[0].length); again = true; }
      var b = !mark && BULLET.exec(l);
      if (b && l.length > b[0].length) { var k = b[1] || b[2]; mark = !k ? 'dot' : /\d/.test(k) ? 'num' : 'abc'; if (mark === 'num') num = +k; l = l.slice(b[0].length); again = true; }
    }
    return { s: l.trim(), ok: ok, mark: mark, num: num };
  }
  // מחזיר {qs: [{q, a:[4], c}], notes: [הערות בעברית]}
  function parse(text) {
    var qs = [], notes = [], cur = null, blank = false;
    function start(s, num) { cur = { q: s, a: [], ok: [], marks: [], num: num, key: '' }; qs.push(cur); }
    String(text || '').split(/\r\n|\r|\n/).forEach(function (raw) {
      var l = clean(raw); if (!l) { blank = true; return; }
      var bare = l.replace(HEAD, '').replace(TAIL, '').trim();
      var qw = QWORD.exec(bare), nm = NUM.exec(bare), al = ANSLINE.exec(bare);
      if (al && cur && cur.a.length) { cur.key = al[1].trim(); blank = false; return; }
      var x = strip(l), question = false, num = 0, qtext = bare;
      if (qw && bare.length > qw[0].length) { question = true; qtext = bare.slice(qw[0].length); }
      else {
        if (nm) { num = +nm[1]; qtext = bare.slice(nm[0].length); }
        var endsQ = /[?؟:]$/.test(qtext), lettered = x.mark === 'abc' || x.mark === 'dot';
        if (!cur) question = true;
        else if (lettered) question = false;
        else if (endsQ && !(x.ok && !num)) question = true;
        else if (cur.a.length >= 2) {
          var nextNum = num && cur.num && num === cur.num + 1 && !(cur.marks[cur.marks.length - 1] === 'num' && x.num === cur.lastNum + 1);
          var unmarkedList = cur.marks[0] === 'abc' || cur.marks[0] === 'dot';
          question = !!nextNum || (num && unmarkedList) || (blank && !x.mark && (cur.marks[0] ? true : !x.ok)) || (unmarkedList && !x.mark && !x.ok) || cur.a.length >= 4 && !x.ok;
        }
      }
      blank = false;
      if (question) { start(qtext.replace(HEAD, '').replace(TAIL, '').trim(), num); return; }
      cur.a.push(x.s); cur.ok.push(x.ok); cur.marks.push(x.mark); cur.lastNum = x.num;
    });
    var out = qs.map(function (it, i) {
      var n = i + 1, c = it.ok.indexOf(true);
      if (c < 0 && it.key) {
        var k = it.key.replace(/[.)\s]+$/, ''), at = F ? F.letters.indexOf(k.toLowerCase()) : 'ABCD'.indexOf(k); if (at < 0 || k.length !== 1) at = /^[1-4]$/.test(k) ? +k - 1 : it.a.indexOf(k);
        if (at >= 0 && at < it.a.length) c = at;
      }
      var a = it.a.slice(), many = it.ok.filter(Boolean).length > 1;
      if (a.length > 4) {
        notes.push(F ? F.many(n, a.length) : 'Question ' + n + ' Il y a ' + a.length + ' réponses, et Kahoot en accepte jusqu\'à 4. 4 ont été conservées, dont la bonne.');
        var right = c >= 0 ? a[c] : null; a = a.slice(0, 4);
        if (c >= 4) { a[3] = right; c = 3; }
      }
      if (many) notes.push(F ? F.multi(n) : 'Question ' + n + ' avait plusieurs réponses marquées. La première a été utilisée.');
      while (a.length < 4) a.push('');
      return { q: it.q, a: a, c: c };
    });
    return { qs: out, notes: notes };
  }

  if (typeof module !== 'undefined') { module.exports = { parse: parse }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var ta = $('kh-paste-t'); if (!ta) return;
  var DEMO = '1. Quelle est la capitale d\'Israël ?\nA. Tel-Aviv\nB. Jérusalem *\nC. Haïfa\nD. Eilat\n\n2. Combien de jours dure la fête de Hanoucca ?\n✓ Huit\nSept\nTrois';
  $('kh-paste-demo').addEventListener('click', function () { ta.value = F ? F.demo : DEMO; $('kh-paste-msg').textContent = F ? F.demoMsg : 'Ceci est un exemple. Cliquez sur « Transformer en fichier Kahoot ».'; });
  $('kh-paste-go').addEventListener('click', function () {
    var msg = $('kh-paste-msg'), r = parse(ta.value);
    if (!r.qs.length) { msg.textContent = F ? F.empty : 'Aucune question pour le moment. Collez-les dans la zone de texte.'; return; }
    if (!window.__khSet) return;
    var ok = window.__khSet(r.qs);
    var head = F ? F.head(r.qs.length) : (r.qs.length === 1 ? 'Une question chargée. ' : 'Chargé : ' + r.qs.length + ' questions. ');
    var clean0 = ok && !r.notes.length;
    msg.textContent = head + (r.notes.length ? r.notes.slice(0, 4).join(' ') + ' ' : '') + (clean0 ? (F ? F.done : 'Le fichier a été téléchargé.') : F ? F.fix : 'Vérifiez-les et corrigez-les dans la liste ci-dessous, puis cliquez sur « Télécharger le fichier Kahoot ».');
    if (clean0) $('kh-xlsx').click();
    $('kh-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
