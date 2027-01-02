// SPDX-License-Identifier: GPL-3.0-or-later
// כלים ללימודים – כרטיסיות חזרה, מתכנן למבחן, טיימר למידה, לימוד יומי לסיום.
// הכול רץ בטלפון. הנתונים נשמרים ב-localStorage בלבד, לא נשלחים לשום מקום.
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function used(tool, extra) { if (window.toolUsed) window.toolUsed(tool, extra); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- תאריכים ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function today() { return ymd(new Date()); }
  var DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'שבת'];
  var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  var LANG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2), FOREIGN = LANG === 'en' || LANG === 'fr' || LANG === 'es';
  function dayLabel(s) { var d = parse(s); var w = d.getDay(); if (FOREIGN || LANG === 'pt') return d.toLocaleDateString(LANG === 'fr' ? 'fr-FR' : LANG === 'es' ? 'es-419' : LANG === 'pt' ? 'pt-BR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); return (w === 6 ? 'שבת' : 'יום ' + DAYS[w]) + ' ' + d.getDate() + '.' + (d.getMonth() + 1); }
  function longDate(s) { var d = parse(s); return d.getDate() + ' ב' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }

  // ---------- גימטריה למספרי פרקים ----------
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hund = ['', 'ק', 'ר', 'ש', 'ת'];
    var s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    if (n >= 100) { s += hund[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) return s + 'טו';
    if (n === 16) return s + 'טז';
    return s + tens[Math.floor(n / 10)] + ones[n % 10];
  }

  // ---------- קובץ ליומן (ics) ----------
  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) { var out = [], i = 0; while (line.length - i > 34) { out.push((i ? ' ' : '') + line.slice(i, i + 34)); i += 34; } out.push((i ? ' ' : '') + line.slice(i)); return out.join('\r\n'); }
  function icsDownload(file, calName, events) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kelim//limudim//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsText(calName), 'X-WR-TIMEZONE:Asia/Jerusalem'];
    events.forEach(function (ev, i) {
      var d = ev.date.replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:' + d + '-' + i + '-' + Math.random().toString(36).slice(2, 8) + '@limudim', 'DTSTAMP:' + stamp);
      if (ev.time) {
        var t = ev.time.split(':'), st = new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8), +t[0], +t[1]), en = new Date(st.getTime() + (ev.mins || 30) * 6e4);
        var f = function (x) { return ymd(x).replace(/-/g, '') + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00'; };
        L.push('DTSTART:' + f(st), 'DTEND:' + f(en));
      } else {
        L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + ymd(addDays(parse(ev.date), 1)).replace(/-/g, ''));
      }
      L.push(fold('SUMMARY:' + icsText(ev.title)));
      if (ev.desc) L.push(fold('DESCRIPTION:' + icsText(ev.desc)));
      if (ev.time && ev.alarm !== false) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold('DESCRIPTION:' + icsText(ev.title)), 'TRIGGER:-PT' + (ev.alarm || 0) + 'M', 'END:VALARM');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    var blob = new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function fileDownload(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000);
  }

  // =====================================================================
  // 1. כרטיסיות חזרה (חזרה מרווחת בשיטת הקופסאות)
  // =====================================================================
  function flashcards() {
    var KEY = 'limudim-cards' + L10N({ he: '', fr: '-fr', es: '-es', en: '-en' });
    var INT = [0, 1, 3, 7, 14, 30]; // כמה ימים עד החזרה הבאה בכל קופסה
    var st = load(KEY, null);
    if (!st || !st.decks) {
      st = { decks: [{ id: 'd1', name: L10N({ he: 'דוגמה: מילים באנגלית', fr: 'Exemple : mots anglais', es: 'Ejemplo: palabras en inglés', en: 'Sample: Hebrew words' }), cards: L10N({
        he: [['apple', 'תפוח'], ['to borrow', 'לשאול (חפץ), ללוות'], ['although', 'למרות ש...'], ['improve', 'לשפר'], ['knowledge', 'ידע']],
        fr: [['apple', 'pomme'], ['to borrow', 'emprunter'], ['although', 'bien que'], ['improve', 'améliorer'], ['knowledge', 'connaissance, savoir']], es: [['apple', 'manzana'], ['to borrow', 'pedir prestado'], ['although', 'aunque'], ['improve', 'mejorar'], ['knowledge', 'conocimiento, saber']], en: [['תפוח', 'apple'], ['לשאול', 'to borrow'], ['למרות ש...', 'although'], ['לשפר', 'to improve'], ['ידע', 'knowledge']] }).map(function (p) { return { q: p[0], a: p[1], b: 0, due: today() }; }) }], cur: 'd1' };
    }
    function persist() { save(KEY, st); }
    function deck() { var d = st.decks.filter(function (x) { return x.id === st.cur; })[0]; if (!d && st.decks.length) { d = st.decks[0]; st.cur = d.id; } return d; }
    function dueCards(d) { var t = today(); return d.cards.filter(function (c) { return c.due <= t; }); }

    var sel = $('fc-deck'), play = $('fc-play'), home = $('fc-home');
    function renderDecks() {
      sel.innerHTML = st.decks.map(function (d) { return '<option value="' + d.id + '"' + (d.id === st.cur ? ' selected' : '') + '>' + esc(d.name) + ' (' + d.cards.length + ')</option>'; }).join('') || '<option value="">' + L10N({ he: 'אין עדיין חפיסות', fr: 'Aucun paquet pour le moment', es: 'Todavía no hay mazos', en: 'No decks yet' }) + '</option>';
      var d = deck();
      var due = d ? dueCards(d).length : 0, total = d ? d.cards.length : 0, known = d ? d.cards.filter(function (c) { return c.b >= 3; }).length : 0;
      $('fc-n-due').textContent = due; $('fc-n-all').textContent = total; $('fc-n-known').textContent = known;
      $('fc-start').textContent = due ? L10N({ he: 'להתחיל חזרה (' + due + ' להיום)', fr: 'Commencer la révision (' + due + ' aujourd\'hui)', es: 'Empezar el repaso (' + due + ' para hoy)', en: 'Start reviewing (' + due + ' due today)' }) : L10N({ he: 'אין כרטיסים להיום ✓', fr: 'Aucune carte pour aujourd\'hui ✓', es: 'No hay tarjetas para hoy ✓', en: 'No cards due today ✓' });
      $('fc-start').disabled = !due;
      $('fc-all').disabled = !total;
      var list = $('fc-list');
      $('fc-list-n').textContent = total;
      list.innerHTML = d ? d.cards.map(function (c, i) {
        return '<li><span>' + esc(c.q) + L10N({ he: ' ← ', fr: ' → ', es: ' → ', en: ' → ' }) + esc(c.a) + '</span><small>' + (c.b >= 3 ? L10N({ he: 'יודע', fr: 'acquise', es: 'aprendida', en: 'known' }) : c.due <= today() ? L10N({ he: 'להיום', fr: 'aujourd\'hui', es: 'para hoy', en: 'due today' }) : L10N({ he: longDate(c.due).replace(/ \d{4}$/, ''), fr: parse(c.due).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }), es: parse(c.due).toLocaleDateString('es-419', { day: 'numeric', month: 'long' }), en: parse(c.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) })) + '</small><button type="button" data-del="' + i + '" aria-label="' + L10N({ he: 'למחוק', fr: 'Supprimer', es: 'Eliminar', en: 'Delete' }) + '">×</button></li>';
      }).join('') : '';
    }
    sel.addEventListener('change', function () { st.cur = sel.value; persist(); renderDecks(); });
    $('fc-new').addEventListener('click', function () {
      var n = prompt(L10N({ he: 'שם החפיסה החדשה (למשל: אנגלית יחידה 3, הלכות שבת)', fr: 'Nom du nouveau paquet (par exemple : anglais unité 3, lois du Chabbat)', es: 'Nombre del nuevo mazo (por ejemplo: inglés unidad 3, leyes de Shabat)', en: 'Name of the new deck (for example: English unit 3, laws of Shabbat)' }));
      if (!n || !n.trim()) return;
      var id = 'd' + Date.now(); st.decks.push({ id: id, name: n.trim().slice(0, 50), cards: [] }); st.cur = id; persist(); renderDecks();
      $('fc-text').focus();
    });
    $('fc-ren').addEventListener('click', function () {
      var d = deck(); if (!d) return; var n = prompt(L10N({ he: 'שם חדש לחפיסה', fr: 'Nouveau nom du paquet', es: 'Nuevo nombre del mazo', en: 'New name for the deck' }), d.name); if (!n || !n.trim()) return; d.name = n.trim().slice(0, 50); persist(); renderDecks();
    });
    $('fc-delete').addEventListener('click', function () {
      var d = deck(); if (!d) return;
      if (!confirm(L10N({ he: 'למחוק את החפיסה "' + d.name + '" עם ' + d.cards.length + ' כרטיסים? אי אפשר לבטל.', fr: 'Supprimer le paquet « ' + d.name + ' » avec ' + d.cards.length + ' cartes ? Cette action est irréversible.', es: '¿Eliminar el mazo «' + d.name + '» con ' + d.cards.length + ' tarjetas? No se puede deshacer.', en: 'Delete the deck “' + d.name + '” with ' + d.cards.length + ' cards? This can’t be undone.' }))) return;
      st.decks = st.decks.filter(function (x) { return x !== d; }); st.cur = st.decks[0] ? st.decks[0].id : ''; persist(); renderDecks();
    });
    $('fc-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return; var d = deck(); d.cards.splice(+b.getAttribute('data-del'), 1); persist(); renderDecks();
    });

    // הוספת כרטיסים מהדבקה
    var SEPS = { tab: '\t', dash: ' - ', colon: ':', eq: '=', pipe: '|', semi: ';' };
    function splitLine(line, how) {
      if (how === 'auto') {
        var tries = ['\t', ' - ', ' – ', ' — ', '=', ':', '|', ';', ' -', '- ', '-', ','];
        for (var i = 0; i < tries.length; i++) { var k = line.indexOf(tries[i]); if (k > 0 && k < line.length - tries[i].length) return [line.slice(0, k), line.slice(k + tries[i].length)]; }
        return null;
      }
      var s = how === 'custom' ? ($('fc-sep-c').value || '') : SEPS[how];
      if (!s) return null;
      var j = line.indexOf(s); if (j <= 0) return null; return [line.slice(0, j), line.slice(j + s.length)];
    }
    $('fc-sep').addEventListener('change', function () { $('fc-sep-c-wrap').hidden = $('fc-sep').value !== 'custom'; });
    $('fc-add').addEventListener('click', function () {
      var lines = $('fc-text').value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) { $('fc-add-st').textContent = L10N({ he: 'צריך להדביק לפחות שורה אחת: שאלה, מפריד, תשובה.', fr: 'Collez au moins une ligne : question, séparateur, réponse.', es: 'Pegue al menos una línea: pregunta, separador, respuesta.', en: 'Paste at least one line: question, separator, answer.' }); return; }
      var d = deck();
      if (!d) { d = { id: 'd' + Date.now(), name: L10N({ he: 'החפיסה שלי', fr: 'Mon paquet', es: 'Mi mazo', en: 'My deck' }), cards: [] }; st.decks.push(d); st.cur = d.id; }
      var how = $('fc-sep').value, ok = 0, bad = [];
      lines.forEach(function (l) {
        var p = splitLine(l, how);
        if (!p || !p[0].trim() || !p[1].trim()) { bad.push(l); return; }
        d.cards.push({ q: p[0].trim().slice(0, 400), a: p[1].trim().slice(0, 600), b: 0, due: today() }); ok++;
      });
      persist(); renderDecks();
      $('fc-add-st').textContent = L10N({ he: 'נוספו ' + ok + ' כרטיסים לחפיסה "' + d.name + '".', fr: ok + ' cartes ajoutées au paquet « ' + d.name + ' ».', es: ok + ' tarjetas agregadas al mazo «' + d.name + '».', en: ok + ' cards added to the deck “' + d.name + '”.' }) + (bad.length === 1 ? L10N({ he: ' שורה אחת בלי מפריד נשארה בתיבה, לתקן ולהוסיף שוב.', fr: ' Une ligne sans séparateur est restée dans la zone de texte : corrigez-la et ajoutez-la à nouveau.', es: ' Una línea sin separador quedó en el cuadro de texto: corríjala y agréguela de nuevo.', en: ' One line without a separator stayed in the text box: fix it and add it again.' }) : bad.length ? L10N({ he: ' ' + bad.length + ' שורות בלי מפריד נשארו בתיבה, לתקן ולהוסיף שוב.', fr: ' ' + bad.length + ' lignes sans séparateur sont restées dans la zone de texte : corrigez-les et ajoutez-les à nouveau.', es: ' ' + bad.length + ' líneas sin separador quedaron en el cuadro de texto: corríjalas y agréguelas de nuevo.', en: ' ' + bad.length + ' lines without a separator stayed in the text box: fix them and add them again.' }) : '');
      $('fc-text').value = bad.join('\n');
      if (ok) used('kartisiot', { action: 'add', n: ok });
    });

    // תרגול
    var queue = [], pos = 0, right = 0, wrong = 0, missed = {}, reversed = false, cur = null;
    function speakable(t) { return 'speechSynthesis' in window && t; }
    function say(t) {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = /[a-z]/i.test(t) && !/[\u0590-\u05FF]/.test(t) ? 'en-US' : 'he-IL'; u.rate = .9; speechSynthesis.speak(u);
    }
    function start(all) {
      var d = deck(); if (!d) return;
      var cards = all ? d.cards.slice() : dueCards(d);
      // ערבוב
      for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
      queue = cards; pos = 0; right = 0; wrong = 0; missed = {}; reversed = $('fc-rev').checked; $('fc-hk').innerHTML = ''; $('fc-hk').hidden = true;
      home.hidden = true; play.hidden = false; $('fc-end').hidden = true; $('fc-cardbox').hidden = false;
      show(); used('kartisiot', { action: all ? 'practice_all' : 'practice_due', n: cards.length });
      play.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function show() {
      if (pos >= queue.length) return end();
      cur = queue[pos];
      $('fc-q').textContent = reversed ? cur.a : cur.q;
      $('fc-a').textContent = reversed ? cur.q : cur.a;
      $('fc-a').hidden = true; $('fc-show').hidden = false; $('fc-judge').hidden = true;
      $('fc-pos').textContent = L10N({ he: 'כרטיס ' + (pos + 1) + ' מתוך ' + queue.length, fr: 'Carte ' + (pos + 1) + ' sur ' + queue.length, es: 'Tarjeta ' + (pos + 1) + ' de ' + queue.length, en: 'Card ' + (pos + 1) + ' of ' + queue.length });
      $('fc-say').hidden = !speakable(cur.q);
    }
    function reveal() { $('fc-a').hidden = false; $('fc-show').hidden = true; $('fc-judge').hidden = false; $('fc-yes').focus(); }
    function judge(knew) {
      if (!cur) return;
      if (knew) {
        if (!missed[cur.q]) right++;
        cur.b = missed[cur.q] ? 1 : Math.min(cur.b + 1, 5);
        cur.due = ymd(addDays(new Date(), INT[cur.b]));
      } else {
        if (!missed[cur.q]) wrong++;
        missed[cur.q] = 1; cur.b = 0; cur.due = today();
        queue.push(cur); // חוזר שוב בסוף הסבב
      }
      persist(); pos++; show();
    }
    function end() {
      $('fc-cardbox').hidden = true; $('fc-end').hidden = false;
      var d = deck(), tm = ymd(addDays(new Date(), 1));
      var next = d.cards.filter(function (c) { return c.due <= tm; }).length;
      $('fc-end-t').textContent = L10N({ he: 'סיימת את הסבב! ', fr: 'Série terminée ! ', es: '¡Ronda terminada! ', en: 'Round complete! ' }) + (right + wrong ? L10N({ he: 'ידעת ' + right + ' מתוך ' + (right + wrong) + ' כבר בפעם הראשונה.', fr: 'Vous en saviez ' + right + ' sur ' + (right + wrong) + ' du premier coup.', es: 'Usted sabía ' + right + ' de ' + (right + wrong) + ' al primer intento.', en: 'You knew ' + right + ' of ' + (right + wrong) + ' on the first try.' }) : '');
      $('fc-end-n').textContent = next ? L10N({ he: 'מחר מחכים לך ' + next + ' כרטיסים לחזרה.', fr: 'Demain, ' + next + ' cartes à réviser vous attendent.', es: 'Mañana le esperan ' + next + ' tarjetas para repasar.', en: 'Tomorrow you have ' + next + ' cards to review.' }) : L10N({ he: 'מחר אין כרטיסים לחזרה. כל הכבוד.', fr: 'Aucune carte à réviser demain. Bravo.', es: 'Mañana no hay tarjetas para repasar. Muy bien.', en: 'No cards to review tomorrow. Well done.' });
      used('kartisiot', { action: 'done', right: right, wrong: wrong });
      // התקדמות יומית: סבב שהסתיים = יום של חזרה (assets/hitkadmut.js)
      if (window.HK && right + wrong) HK.done('kartisiot', { el: $('fc-hk'), title: L10N({ he: 'עוד יום של חזרה ✓', fr: 'Encore un jour de révision ✓', es: 'Un día más de repaso ✓', en: 'Another day of review ✓' }), help: L10N({ he: 'הכרטיסיות כאן בחינם ובלי פרסומות', fr: 'Les cartes sont gratuites et sans publicité', es: 'Las tarjetas son gratis y sin publicidad', en: 'The flashcards here are free and ad-free' }), share: L10N({ he: 'סיימתי היום סבב חזרה בכרטיסיות החכמות, בחינם. מתרגלים כמה דקות ביום וזוכרים לאורך זמן:', fr: 'J\'ai terminé aujourd\'hui une série de révision avec les cartes mémoire, gratuitement. Quelques minutes par jour et on retient durablement :', es: 'Hoy terminé una ronda de repaso con las tarjetas, gratis. Unos minutos al día y se recuerda por mucho tiempo:', en: 'I finished a review round today with these free flashcards. A few minutes a day and it really sticks:' }) });
      renderDecks();
    }
    function back() { play.hidden = true; home.hidden = false; renderDecks(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
    $('fc-start').addEventListener('click', function () { start(false); });
    $('fc-all').addEventListener('click', function () { start(true); });
    $('fc-show').addEventListener('click', reveal);
    $('fc-yes').addEventListener('click', function () { judge(true); });
    $('fc-no').addEventListener('click', function () { judge(false); });
    $('fc-say').addEventListener('click', function () { say($('fc-a').hidden ? $('fc-q').textContent : $('fc-q').textContent + '. ' + $('fc-a').textContent); });
    $('fc-stop').addEventListener('click', back);
    $('fc-back').addEventListener('click', back);
    $('fc-again').addEventListener('click', function () { start(true); });
    document.addEventListener('keydown', function (e) {
      if (play.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ' || e.key === 'Enter') { if (!$('fc-show').hidden) { e.preventDefault(); reveal(); } }
      else if (!$('fc-judge').hidden && (e.key === '1' || e.key === 'ArrowRight')) judge(true);
      else if (!$('fc-judge').hidden && (e.key === '2' || e.key === 'ArrowLeft')) judge(false);
    });

    // גיבוי ושיתוף
    $('fc-export').addEventListener('click', function () { fileDownload('kartisiot.json', JSON.stringify(st, null, 1)); });
    $('fc-import').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        try {
          var x = JSON.parse(r.result); if (!x.decks) throw 0;
          x.decks.forEach(function (d) { d.id = 'd' + Date.now() + Math.random().toString(36).slice(2, 5); st.decks.push(d); });
          persist(); renderDecks(); $('fc-add-st').textContent = L10N({ he: 'נוספו ' + x.decks.length + ' חפיסות מהקובץ.', fr: x.decks.length + ' paquets ajoutés depuis le fichier.', es: x.decks.length + ' mazos agregados desde el archivo.', en: x.decks.length + ' decks added from the file.' });
        } catch (e) { $('fc-add-st').textContent = L10N({ he: 'הקובץ לא נראה כמו גיבוי של הכרטיסיות.', fr: 'Ce fichier ne ressemble pas à une sauvegarde des cartes.', es: 'Este archivo no parece una copia de seguridad de las tarjetas.', en: 'This file doesn’t look like a flashcard backup.' }); }
      };
      r.readAsText(f);
    });
    $('fc-copy').addEventListener('click', function () {
      var d = deck(); if (!d) return; var t = d.cards.map(function (c) { return c.q + ' - ' + c.a; }).join('\n');
      var btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { btn.textContent = L10N({ he: 'הועתק ✓ אפשר להדביק לחבר בווטסאפ', fr: 'Copié ✓ Vous pouvez le coller à un ami sur WhatsApp', es: 'Copiado ✓ Puede pegarlo a un amigo en WhatsApp', en: 'Copied ✓ You can paste it to a friend on WhatsApp' }); }).catch(function () { $('fc-text').value = t; btn.textContent = L10N({ he: 'הטקסט בתיבה למעלה, להעתיק משם', fr: 'Le texte est dans la zone ci-dessus, copiez-le de là', es: 'El texto está en el cuadro de arriba, cópielo desde allí', en: 'The text is in the box above, copy it from there' }); });
    });
    // ---------- שיתוף חפיסה בקישור (הכרטיסים בתוך הקישור עצמו, בלי שרת) ----------
    function b64u(bytes) { var bin = ''; for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function unb64u(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var bin = atob(t), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
    function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
    function encodeDeck(d) {
      var raw = new TextEncoder().encode(JSON.stringify({ n: d.name, c: d.cards.map(function (c) { return [c.q, c.a]; }) }));
      if (window.CompressionStream) return pipe(raw, new CompressionStream('deflate-raw')).then(function (z) { return 'z' + b64u(z); }).catch(function () { return 'j' + b64u(raw); });
      return Promise.resolve('j' + b64u(raw));
    }
    function decodeDeck(t) {
      var kind = t.charAt(0), bytes = unb64u(t.slice(1));
      var p = kind === 'z' ? pipe(bytes, new DecompressionStream('deflate-raw')) : Promise.resolve(bytes);
      return p.then(function (u) { var x = JSON.parse(new TextDecoder().decode(u)); if (!x.n || !Array.isArray(x.c)) throw 0; return x; });
    }
    $('fc-share').addEventListener('click', function () {
      var d = deck(); if (!d || !d.cards.length) { $('fc-add-st').textContent = L10N({ he: 'אין עדיין כרטיסים בחפיסה לשתף.', fr: 'Ce paquet ne contient pas encore de cartes à partager.', es: 'Este mazo todavía no tiene tarjetas para compartir.', en: 'There are no cards in this deck to share yet.' }); return; }
      encodeDeck(d).then(function (code) {
        var url = location.origin + '/limudim/kartisiot/' + (document.documentElement.lang === 'fr' ? 'fr/' : '') + '#d=' + code;
        var box = $('fc-share-box'); box.hidden = false;
        $('fc-share-url').value = url;
        $('fc-share-n').textContent = d.cards.length + L10N({ he: ' כרטיסים', fr: ' cartes', es: ' tarjetas', en: ' cards' }) + (url.length > 6000 ? L10N({ he: '. החפיסה גדולה, ואם הקישור לא נפתח, עדיף לשלוח גיבוי בקובץ', fr: '. Le paquet est volumineux ; si le lien ne s\'ouvre pas, mieux vaut envoyer un fichier de sauvegarde', es: '. El mazo es grande; si el enlace no se abre, es mejor enviar un archivo de respaldo', en: '. The deck is large; if the link doesn’t open, it’s better to send a backup file' }) : '');
        $('fc-share-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(L10N({ he: 'חפיסת כרטיסיות לחזרה: ' + d.name + ' (' + d.cards.length + ' כרטיסים). לוחצים על הקישור, והיא נכנסת לטלפון:\n', fr: 'Paquet de cartes à réviser : ' + d.name + ' (' + d.cards.length + ' cartes). Touchez le lien pour l\'ajouter à votre téléphone :\n', es: 'Mazo de tarjetas para repasar: ' + d.name + ' (' + d.cards.length + ' tarjetas). Toque el enlace para agregarlo a su celular:\n', en: 'Flashcard deck to review: ' + d.name + ' (' + d.cards.length + ' cards). Tap the link to add it to your phone:\n' }) + url);
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        used('kartisiot', { action: 'share_link', n: d.cards.length });
      });
    });
    $('fc-share-copy').addEventListener('click', function () {
      var b = this, v = $('fc-share-url').value;
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { b.textContent = L10N({ he: 'הועתק ✓', fr: 'Copié ✓', es: 'Copiado ✓', en: 'Copied ✓' }); }).catch(function () { $('fc-share-url').select(); b.textContent = L10N({ he: 'לסמן ולהעתיק', fr: 'Sélectionnez et copiez', es: 'Seleccione y copie', en: 'Select and copy' }); });
    });
    var incoming = null;
    if (/^#d=/.test(location.hash)) {
      decodeDeck(location.hash.slice(3)).then(function (x) {
        incoming = x;
        $('fc-in-t').textContent = L10N({ he: 'קיבלת חפיסה: "' + x.n + '", ' + x.c.length + ' כרטיסים', fr: 'Vous avez reçu un paquet : « ' + x.n + ' », ' + x.c.length + ' cartes', es: 'Usted recibió un mazo: «' + x.n + '», ' + x.c.length + ' tarjetas', en: 'You’ve received a deck: “' + x.n + '”, ' + x.c.length + ' cards' });
        $('fc-in-ex').textContent = x.c.slice(0, 3).map(function (c) { return c[0] + L10N({ he: ' ← ', fr: ' → ', es: ' → ', en: ' → ' }) + c[1]; }).join(' · ');
        $('fc-incoming').hidden = false;
      }).catch(function () { $('fc-add-st').textContent = L10N({ he: 'הקישור נקטע או לא תקין. אפשר לבקש מהשולח לשלוח שוב.', fr: 'Le lien est tronqué ou invalide. Demandez à l\'expéditeur de le renvoyer.', es: 'El enlace está cortado o no es válido. Pida al remitente que lo envíe de nuevo.', en: 'The link is cut off or invalid. Ask the sender to send it again.' }); });
    }
    $('fc-in-add').addEventListener('click', function () {
      if (!incoming) return;
      var id = 'd' + Date.now();
      st.decks.push({ id: id, name: String(incoming.n).slice(0, 50), cards: incoming.c.filter(function (c) { return c && c[0] && c[1]; }).map(function (c) { return { q: String(c[0]).slice(0, 400), a: String(c[1]).slice(0, 600), b: 0, due: today() }; }) });
      st.cur = id; persist(); renderDecks();
      $('fc-incoming').hidden = true; history.replaceState(null, '', location.pathname);
      $('fc-add-st').textContent = L10N({ he: 'החפיסה נוספה ✓ אפשר להתחיל חזרה.', fr: 'Paquet ajouté ✓ Vous pouvez commencer à réviser.', es: 'Mazo agregado ✓ Puede empezar a repasar.', en: 'Deck added ✓ You can start reviewing.' });
      used('kartisiot', { action: 'import_link', n: incoming.c.length });
    });
    $('fc-in-no').addEventListener('click', function () { $('fc-incoming').hidden = true; history.replaceState(null, '', location.pathname); });
    renderDecks();
  }

  // =====================================================================
  // 2. מתכנן למידה למבחן
  // =====================================================================
  function examPlanner() {
    var KEY = 'limudim-mivchan';
    // מחרוזות המתכנן לדפי השפה. עברית = הטקסט שבקוד.
    var TR = L10N({ he: {},
      en: { exam: 'The exam', part: ' (part {0} of {1})', rest: 'Review what you have learned so far', short: 'Short review (10 minutes) of: ', light: 'Light review, a practice test, and an early night', full: 'General review of all the material', past: 'Go over your notes and solve past exam questions', theExam: 'Exam: ', luck: 'good luck!', left: '{0} days to {1}', today: 'The exam is today. Good luck!', over: 'The exam has passed', sum: '{0} topics, {1} study days, {2} minutes a day. You have checked {3} of {4}.', studied: 'Studied on ', noDate: 'Please choose the exam date.', noTopic: 'Write at least one topic, one per line.', after: 'The exam date must be after the start date.', noDays: 'There are no study days between the start and the exam. Try not skipping Friday or Shabbat.', doneT: 'Another day of exam study ✓', doneL: 'Step by step. Good luck on ', doneH: 'The exam planner is free here, with no ads', share: 'I am preparing for {0} with the exam study planner: what to study each day, until the exam. Free:', del: 'Delete the plan "{0}"?', cal: 'Study for ', study: 'Study: ', made: 'Created with the study tools: ' },
      es: { exam: 'El examen', part: ' (parte {0} de {1})', rest: 'Repaso de lo estudiado hasta ahora', short: 'Repaso corto (10 minutos) de: ', light: 'Repaso suave, un examen de práctica y a dormir temprano', full: 'Repaso general de todo el material', past: 'Repase los resúmenes y resuelva preguntas de exámenes anteriores', theExam: 'Examen: ', luck: '¡mucho éxito!', left: 'Faltan {0} días para {1}', today: 'El examen es hoy. ¡Mucho éxito!', over: 'El examen ya pasó', sum: '{0} temas, {1} días de estudio, {2} minutos al día. Marcó {3} de {4}.', studied: 'Estudié el ', noDate: 'Elija la fecha del examen.', noTopic: 'Escriba al menos un tema, uno por línea.', after: 'La fecha del examen debe ser posterior al día de inicio.', noDays: 'No quedan días de estudio entre el inicio y el examen. Pruebe sin saltar el viernes o Shabat.', doneT: 'Otro día de estudio para el examen ✓', doneL: 'Paso a paso. Éxito en ', doneH: 'El planificador de exámenes es gratis y sin anuncios', share: 'Me preparo para {0} con el planificador de estudio: qué estudiar cada día hasta el examen. Gratis:', del: '¿Borrar el plan "{0}"?', cal: 'Estudio para ', study: 'Estudio: ', made: 'Creado con las herramientas de estudio: ' },
      fr: { exam: 'L’examen', part: ' (partie {0} sur {1})', rest: 'Révision de ce qui a été appris jusqu’ici', short: 'Révision rapide (10 minutes) de : ', light: 'Révision légère, un examen blanc, et au lit tôt', full: 'Révision générale de toute la matière', past: 'Relisez vos fiches et faites des sujets d’examens précédents', theExam: 'Examen : ', luck: 'bonne chance !', left: 'Encore {0} jours avant {1}', today: 'L’examen est aujourd’hui. Bonne chance !', over: 'L’examen est passé', sum: '{0} thèmes, {1} jours de travail, {2} minutes par jour. Vous avez coché {3} sur {4}.', studied: 'Étudié le ', noDate: 'Choisissez la date de l’examen.', noTopic: 'Écrivez au moins un thème, un par ligne.', after: 'La date de l’examen doit être après le jour de début.', noDays: 'Aucun jour de travail entre le début et l’examen. Essayez sans sauter le vendredi ou le Chabbat.', doneT: 'Un jour de révision de plus ✓', doneL: 'Pas à pas. Bonne chance pour ', doneH: 'Le planificateur d’examen est gratuit et sans publicité', share: 'Je prépare {0} avec le planificateur de révision : quoi étudier chaque jour jusqu’à l’examen. Gratuit :', del: 'Supprimer le plan « {0} » ?', cal: 'Révision pour ', study: 'Révision : ', made: 'Créé avec les outils d’étude : ' },
      pt: { exam: 'A prova', part: ' (parte {0} de {1})', rest: 'Revisão do que foi estudado até agora', short: 'Revisão rápida (10 minutos) de: ', light: 'Revisão leve, um simulado e dormir cedo', full: 'Revisão geral de toda a matéria', past: 'Releia os resumos e resolva questões de provas anteriores', theExam: 'Prova: ', luck: 'boa sorte!', left: 'Faltam {0} dias para {1}', today: 'A prova é hoje. Boa sorte!', over: 'A prova já passou', sum: 'Temas: {0}. Dias de estudo: {1}. Minutos por dia: {2}. Você marcou {3} de {4}.', studied: 'Estudei em ', noDate: 'Escolha a data da prova.', noTopic: 'Escreva pelo menos um tema, um por linha.', after: 'A data da prova precisa ser depois do dia de início.', noDays: 'Não sobram dias de estudo entre o início e a prova. Tente não pular a sexta-feira ou o Shabat.', doneT: 'Mais um dia de estudo para a prova ✓', doneL: 'Passo a passo. Boa sorte em ', doneH: 'O planejador de provas é gratuito e sem anúncios', share: 'Estou me preparando para {0} com o planejador de estudos: o que estudar em cada dia, até a prova. Grátis:', del: 'Excluir o plano "{0}"?', cal: 'Estudo para ', study: 'Estudo: ', made: 'Criado com as ferramentas de estudo: ' } });
    function tx(k, he) { var v = TR[k] || he; for (var i = 2; i < arguments.length; i++) v = v.split('{' + (i - 2) + '}').join(arguments[i]); return v; }
    var st = load(KEY, { plans: [], cur: '' });
    var form = $('mv-form');
    $('mv-start').value = today();
    function cfgFromForm() {
      return {
        name: $('mv-name').value.trim() || tx('exam', 'המבחן'), exam: $('mv-date').value, start: $('mv-start').value || today(),
        topics: $('mv-topics').value.split(/\r?\n/).map(function (s) { return s.replace(/^[\s\d.)\-•*]+/, '').trim(); }).filter(Boolean),
        rev: +$('mv-rev').value, noShabbat: $('mv-shabbat').checked, noFri: $('mv-fri').checked, time: $('mv-time').value || '18:00', mins: +$('mv-mins').value || 60
      };
    }
    function fill(c) {
      $('mv-name').value = c.name; $('mv-date').value = c.exam; $('mv-start').value = c.start; $('mv-topics').value = c.topics.join('\n');
      $('mv-rev').value = c.rev; $('mv-shabbat').checked = c.noShabbat; $('mv-fri').checked = !!c.noFri; $('mv-time').value = c.time; $('mv-mins').value = c.mins;
    }
    function build(c) {
      var days = [], d = parse(c.start), ex = parse(c.exam);
      for (; d < ex; d = addDays(d, 1)) { if (c.noShabbat && d.getDay() === 6) continue; if (c.noFri && d.getDay() === 5) continue; days.push(ymd(d)); }
      if (!days.length) return null;
      var R = Math.min(c.rev, Math.max(0, days.length - 1)), learn = days.slice(0, days.length - R), revDays = days.slice(days.length - R);
      var T = c.topics.length, Ln = learn.length, rows = [];
      var plan = learn.map(function (x) { return { date: x, items: [], review: [] }; });
      if (T <= Ln) {
        c.topics.forEach(function (t, i) {
          var a = Math.floor(i * Ln / T), b = Math.floor((i + 1) * Ln / T) - 1, parts = b - a + 1;
          for (var k = a; k <= b; k++) plan[k].items.push(parts > 1 ? t + tx('part', ' (חלק {0} מתוך {1})', k - a + 1, parts) : t);
          if (b + 1 < Ln) plan[b + 1].review.push(t);
        });
      } else {
        for (var j = 0; j < Ln; j++) {
          var s = Math.floor(j * T / Ln), e = Math.floor((j + 1) * T / Ln);
          plan[j].items = c.topics.slice(s, e);
          if (j + 1 < Ln) plan[j + 1].review = c.topics.slice(s, e);
        }
      }
      plan.forEach(function (p) {
        var txt = p.items.length ? p.items.join(' · ') : tx('rest', 'חזרה על מה שנלמד עד עכשיו');
        rows.push({ date: p.date, kind: 'learn', text: txt, sub: p.review.length ? tx('short', 'חזרה קצרה (10 דקות) על: ') + p.review.join(', ') : '' });
      });
      revDays.forEach(function (x, i) {
        var last = i === revDays.length - 1;
        rows.push({ date: x, kind: 'rev', text: last ? tx('light', 'חזרה קלה, מבחן לדוגמה, ולישון מוקדם') : tx('full', 'חזרה כללית על כל החומר'), sub: last ? '' : tx('past', 'לעבור על הסיכומים ולפתור שאלות מבחנים קודמים') });
      });
      rows.push({ date: c.exam, kind: 'exam', text: (/מבחן|בחינה|בגרות|exam|prova|bagrut/i.test(c.name) ? c.name : tx('theExam', 'המבחן: ') + c.name) + ' · ' + tx('luck', 'בהצלחה!'), sub: '' });
      return rows;
    }
    function plan() { return st.plans.filter(function (p) { return p.id === st.cur; })[0]; }
    function renderList() {
      $('mv-plans-wrap').hidden = !st.plans.length;
      $('mv-plans').innerHTML = st.plans.map(function (p) { return '<option value="' + p.id + '"' + (p.id === st.cur ? ' selected' : '') + '>' + esc(p.cfg.name) + ' · ' + dayLabel(p.cfg.exam) + '</option>'; }).join('');
    }
    function render() {
      var p = plan(), out = $('mv-out');
      renderList();
      if (!p) { out.hidden = true; return; }
      var rows = build(p.cfg); if (!rows) { out.hidden = true; return; }
      var t = today(), left = daysBetween(t, p.cfg.exam), learnRows = rows.filter(function (r) { return r.kind !== 'exam'; });
      var done = learnRows.filter(function (r) { return p.done[r.date]; }).length;
      $('mv-sum').innerHTML = '<div class="big-n">' + (left > 0 ? tx('left', 'עוד {0} ימים ל{1}', left, esc(p.cfg.name)) : left === 0 ? tx('today', 'המבחן היום. בהצלחה!') : tx('over', 'המבחן עבר')) + '</div>' +
        '<p>' + tx('sum', '{0} נושאים, {1} ימי לימוד, {2} דקות ביום. סימנת {3} מתוך {4}.', p.cfg.topics.length, learnRows.length, p.cfg.mins, done, learnRows.length) + '</p><div class="bar" style="margin-top:.6rem"><i style="width:' + Math.round(done * 100 / Math.max(1, learnRows.length)) + '%"></i></div>';
      $('mv-table').innerHTML = rows.map(function (r) {
        var cls = [r.kind === 'rev' ? 'rev' : r.kind === 'exam' ? 'exam' : '', r.date === t ? 'today' : '', p.done[r.date] ? 'done' : ''].join(' ');
        return '<tr class="' + cls + '"><td class="d">' + dayLabel(r.date) + '</td><td>' + esc(r.text) + (r.sub ? '<br><small style="color:var(--muted)">' + esc(r.sub) + '</small>' : '') + '</td><td class="x">' +
          (r.kind === 'exam' ? '🎯' : '<input type="checkbox" data-d="' + r.date + '"' + (p.done[r.date] ? ' checked' : '') + ' aria-label="' + tx('studied', 'למדתי ב') + dayLabel(r.date) + '">') + '</td></tr>';
      }).join('');
      out.hidden = false;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = cfgFromForm(), msg = $('mv-st');
      if (!c.exam) { msg.textContent = tx('noDate', 'צריך לבחור את תאריך המבחן.'); return; }
      if (!c.topics.length) { msg.textContent = tx('noTopic', 'צריך לכתוב לפחות נושא אחד, שורה לכל נושא.'); return; }
      if (c.exam <= c.start) { msg.textContent = tx('after', 'תאריך המבחן צריך להיות אחרי היום שמתחילים.'); return; }
      if (!build(c)) { msg.textContent = tx('noDays', 'אין ימי לימוד בין ההתחלה למבחן. אולי לבטל את הדילוג על שישי או שבת?'); return; }
      var p = plan();
      if (p && p.cfg.name === c.name && p.cfg.exam === c.exam) p.cfg = c;
      else { p = { id: 'm' + Date.now(), cfg: c, done: {} }; st.plans.push(p); st.cur = p.id; }
      save(KEY, st); msg.textContent = ''; render();
      used('mivchan', { topics: c.topics.length, days: daysBetween(c.start, c.exam) });
      $('mv-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('mv-table').addEventListener('change', function (e) {
      var cb = e.target; if (!cb.dataset.d) return; var p = plan(); if (cb.checked) p.done[cb.dataset.d] = 1; else delete p.done[cb.dataset.d]; save(KEY, st); render();
      // התקדמות יומית: כל יום שמסמנים בו לימוד נספר לרצף (assets/hitkadmut.js)
      if (cb.checked && window.HK) HK.done('mivchan', { el: $('mv-hk'), title: tx('doneT', 'עוד יום של לימוד למבחן ✓'), line: tx('doneL', 'צעד אחרי צעד. בהצלחה ב') + p.cfg.name + '!', help: tx('doneH', 'המתכנן למבחן כאן בחינם ובלי פרסומות'), share: tx('share', 'אני מתכונן ל{0} עם מתכנן הלמידה למבחן: מה ללמוד בכל יום, עד המבחן. בחינם:', p.cfg.name) });
    });
    $('mv-plans').addEventListener('change', function () { st.cur = this.value; save(KEY, st); var p = plan(); if (p) fill(p.cfg); render(); });
    $('mv-newplan').addEventListener('click', function () { st.cur = ''; save(KEY, st); form.reset(); $('mv-start').value = today(); render(); $('mv-name').focus(); });
    $('mv-del').addEventListener('click', function () {
      var p = plan(); if (!p || !confirm(tx('del', 'למחוק את התוכנית "{0}"?', p.cfg.name))) return;
      st.plans = st.plans.filter(function (x) { return x !== p; }); st.cur = st.plans[0] ? st.plans[0].id : ''; save(KEY, st); var q = plan(); if (q) fill(q.cfg); else { form.reset(); $('mv-start').value = today(); } render();
    });
    $('mv-ics').addEventListener('click', function () {
      var p = plan(); if (!p) return; var rows = build(p.cfg);
      icsDownload('mivchan.ics', tx('cal', 'לימוד ל') + p.cfg.name, rows.map(function (r) {
        return r.kind === 'exam' ? { date: r.date, title: '🎯 ' + r.text } : { date: r.date, time: p.cfg.time, mins: p.cfg.mins, alarm: 5, title: tx('study', 'לימוד: ') + r.text, desc: (r.sub ? r.sub + '\n' : '') + tx('made', 'נוצר בכלים ללימודים: ') + 'https://hakelim.com/limudim/mivchan/' + (LANG === 'he' ? '' : LANG + '/') };
      }));
      $('mv-tip').hidden = false; used('mivchan', { action: 'ics' });
    });
    $('mv-print').addEventListener('click', function () { window.print(); });
    var p0 = plan(); if (p0) fill(p0.cfg);
    render();
  }

  // =====================================================================
  // 3. טיימר למידה
  // =====================================================================
  function studyTimer() {
    var MODES = { '25': [25, 5, 15], '50': [50, 10, 20], '15': [15, 3, 10] };
    var RUN = 'limudim-timer', LOG = 'limudim-timer-log';
    var cfg = load('limudim-timer-cfg', { mode: '25', f: 25, b: 5, l: 15, why: '', wake: true, sound: true, noise: false, auto: true });
    var run = load(RUN, null); // {phase, endAt, left, round, running}
    var clock = $('tm-clock'), wakeLock = null, tick = null, audio = null, noiseNode = null;
    var baseTitle = window.__baseTitle || document.title, titled = false;
    $('tm-why').value = cfg.why || '';
    $('tm-wake').checked = cfg.wake; $('tm-sound').checked = cfg.sound; $('tm-noise').checked = cfg.noise; $('tm-auto').checked = cfg.auto;
    $('tm-cf').value = cfg.f; $('tm-cb').value = cfg.b;
    function saveCfg() { save('limudim-timer-cfg', cfg); }
    function lens() { return cfg.mode === 'custom' ? [Math.max(1, +cfg.f || 25), Math.max(1, +cfg.b || 5), Math.max(1, +cfg.l || 15)] : MODES[cfg.mode]; }
    function phaseLen(ph) { var L = lens(); return (ph === 'focus' ? L[0] : ph === 'long' ? L[2] : L[1]) * 60000; }
    function fresh() { return { phase: 'focus', left: phaseLen('focus'), endAt: 0, round: 0, running: false }; }
    if (!run) run = fresh();
    function remaining() { return run.running ? Math.max(0, run.endAt - Date.now()) : run.left; }
    function fmt(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return pad(m) + ':' + pad(s % 60); }
    function paint() {
      var ms = remaining(), brk = run.phase !== 'focus';
      $('tm-t').textContent = fmt(ms);
      $('tm-lbl').textContent = brk ? (run.phase === 'long' ? L10N({ he: 'הפסקה ארוכה. לקום, לשתות, לזוז', en: 'Long break. Stand up, drink, move', fr: 'Longue pause. Levez-vous, buvez, bougez', es: 'Descanso largo. Levántese, tome agua, muévase', ru: 'Длинный перерыв. Встаньте, попейте, подвигайтесь' }) : L10N({ he: 'הפסקה. לקום מהכיסא, לנשום', en: 'Break. Get up from your chair and breathe', fr: 'Pause. Levez-vous de la chaise, respirez', es: 'Descanso. Levántese de la silla y respire', ru: 'Перерыв. Встаньте со стула, подышите' })) : L10N({ he: 'זמן לימוד', en: 'Study time', fr: 'Temps d\'étude', es: 'Tiempo de estudio', ru: 'Время учёбы' });
      $('tm-whyshow').textContent = brk ? '' : (cfg.why ? '"' + cfg.why + '"' : '');
      clock.classList.toggle('brk', brk);
      $('tm-ring').style.width = (100 - ms * 100 / phaseLen(run.phase)) + '%';
      $('tm-go').textContent = run.running ? L10N({ he: 'הפסקה רגעית ⏸', en: 'Quick pause ⏸', fr: 'Petite pause ⏸', es: 'Pausa corta ⏸', ru: 'Короткая пауза ⏸' }) : (ms < phaseLen(run.phase) ? L10N({ he: 'להמשיך ▶', en: 'Resume ▶', fr: 'Reprendre ▶', es: 'Continuar ▶', ru: 'Продолжить ▶' }) : brk ? L10N({ he: 'להתחיל הפסקה ▶', en: 'Start break ▶', fr: 'Commencer la pause ▶', es: 'Empezar el descanso ▶', ru: 'Начать перерыв ▶' }) : L10N({ he: 'להתחיל ללמוד ▶', en: 'Start studying ▶', fr: 'Commencer à étudier ▶', es: 'Empezar a estudiar ▶', ru: 'Начать учиться ▶' }));
      var dots = '', r = run.round % 4; for (var i = 0; i < 4; i++) dots += '<i class="' + (i < r ? 'on' : '') + '"></i>';
      $('tm-dots').innerHTML = dots;
      // הכותרת של הדף (מה שגוגל רואה) נשארת כמו שהיא; רק בזמן שהטיימר רץ מוצג בה הזמן
      if (run.running) { document.title = fmt(ms) + L10N({ he: ' · טיימר למידה', en: ' · study timer', fr: ' · minuteur d\'étude', es: ' · temporizador de estudio', ru: ' · таймер учёбы' }); titled = true; } else if (titled) { document.title = baseTitle; titled = false; }
    }
    function logStats() {
      var lg = load(LOG, {}), t = today(), tt = lg[t] || { m: 0, n: 0 }, wk = 0;
      for (var i = 0; i < 7; i++) { var k = ymd(addDays(new Date(), -i)); if (lg[k]) wk += lg[k].m; }
      $('tm-s-today').textContent = tt.m; $('tm-s-n').textContent = tt.n; $('tm-s-week').textContent = wk;
    }
    function chime() {
      if (!cfg.sound) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        [0, .35, .7].forEach(function (t, i) {
          var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = [660, 880, 990][i]; o.type = 'sine';
          g.gain.setValueAtTime(0.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.35, audio.currentTime + t + .03); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + .6);
          o.connect(g); g.connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .65);
        });
      } catch (e) {}
    }
    function notify(text) {
      if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      var opt = { body: text, icon: '/assets/icon-limudim-192.png', tag: 'limudim-timer', renotify: true, vibrate: [300, 150, 300] };
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(L10N({ he: 'טיימר למידה', en: 'Study timer', fr: 'Minuteur d\'étude', es: 'Temporizador de estudio', ru: 'Таймер учёбы' }), opt); else new Notification(L10N({ he: 'טיימר למידה', en: 'Study timer', fr: 'Minuteur d\'étude', es: 'Temporizador de estudio', ru: 'Таймер учёбы' }), opt); }).catch(function () {});
      else try { new Notification(L10N({ he: 'טיימר למידה', en: 'Study timer', fr: 'Minuteur d\'étude', es: 'Temporizador de estudio', ru: 'Таймер учёбы' }), opt); } catch (e) {}
    }
    function setWake(on) {
      if (on && cfg.wake && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        if (!wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; w.addEventListener('release', function () { wakeLock = null; }); }).catch(function () {});
      } else if (!on && wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
    }
    // רעש רקע חום ושקט: עוזר להתרכז, ומחזיק את הדף ער גם כשהמסך כבוי (באנדרואיד)
    function setNoise(on) {
      try {
        if (on && cfg.noise && !noiseNode) {
          audio = audio || new (window.AudioContext || window.webkitAudioContext)();
          var len = audio.sampleRate * 4, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0), last = 0;
          for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
          var src = audio.createBufferSource(), g = audio.createGain(); src.buffer = buf; src.loop = true; g.gain.value = 0.18;
          src.connect(g); g.connect(audio.destination); src.start(); noiseNode = src;
          if (audio.state === 'suspended') audio.resume();
        } else if (!on && noiseNode) { noiseNode.stop(); noiseNode = null; }
      } catch (e) {}
    }
    function persist() { save(RUN, run); }
    function finishPhase() {
      var was = run.phase;
      if (was === 'focus') {
        run.round++;
        var lg = load(LOG, {}), t = today(); lg[t] = lg[t] || { m: 0, n: 0 }; lg[t].m += Math.round(phaseLen('focus') / 60000); lg[t].n++; save(LOG, lg);
        used('timer', { action: 'focus_done', mins: Math.round(phaseLen('focus') / 60000) });
        // התקדמות יומית: סבב לימוד שהסתיים = יום של לימוד (assets/hitkadmut.js)
        if (window.HK) HK.done('timer', { el: $('tm-hk'), title: L10N({ he: 'עוד סבב לימוד ✓ כל הכבוד!', en: 'One more study round ✓ Well done!', fr: 'Un cycle d\'étude de plus ✓ Bravo !', es: 'Un ciclo de estudio más ✓ ¡Muy bien!', ru: 'Ещё один круг учёбы ✓ Молодец!' }), help: L10N({ he: 'טיימר הלימוד כאן בחינם ובלי פרסומות', en: 'The study timer is here, free and without ads', fr: 'Le minuteur d\'étude est ici gratuit et sans publicité', es: 'El temporizador de estudio está aquí gratis y sin publicidad', ru: 'Таймер учёбы здесь бесплатный и без рекламы' }), share: L10N({ he: 'למדתי היום עם טיימר הלימוד: 25 דקות ריכוז והפסקה קטנה. בחינם:', en: 'I studied today with the study timer: 25 minutes of focus and a short break. Free:', fr: 'J\'ai étudié aujourd\'hui avec le minuteur d\'étude : 25 minutes de concentration et une petite pause. Gratuit :', es: 'Hoy estudié con el temporizador de estudio: 25 minutos de concentración y un descanso corto. Gratis:', ru: 'Сегодня я занимался с таймером учёбы: 25 минут концентрации и короткий перерыв. Бесплатно:' }) });
        run.phase = run.round % 4 === 0 ? 'long' : 'break';
      } else run.phase = 'focus';
      run.left = phaseLen(run.phase);
      chime();
      notify(was === 'focus' ? L10N({ he: 'כל הכבוד! עכשיו הפסקה של ', en: 'Well done! Now a break of ', fr: 'Bravo ! Maintenant, une pause de ', es: '¡Muy bien! Ahora un descanso de ', ru: 'Отлично! Теперь перерыв ' }) + Math.round(run.left / 60000) + L10N({ he: ' דקות.', en: ' minutes.', fr: ' minutes.', es: ' minutos.', ru: ' мин.' }) : L10N({ he: 'ההפסקה נגמרה. חוזרים ללמוד', en: 'Break is over. Back to studying', fr: 'La pause est finie. On reprend l\'étude', es: 'Terminó el descanso. Volvemos a estudiar', ru: 'Перерыв окончен. Возвращаемся к учёбе' }) + (cfg.why ? ': ' + cfg.why : '.'));
      var autoGo = cfg.auto || was === 'focus';
      run.running = false;
      if (autoGo) startRun(); else { setNoise(false); setWake(false); }
      persist(); logStats(); paint();
    }
    function loop() {
      if (run.running && remaining() <= 0) finishPhase();
      paint();
    }
    function startRun() {
      run.endAt = Date.now() + run.left; run.running = true; persist();
      setWake(true); setNoise(run.phase === 'focus');
      if (!tick) tick = setInterval(loop, 500);
    }
    function pause() { run.left = remaining(); run.running = false; persist(); setWake(false); setNoise(false); paint(); }
    $('tm-go').addEventListener('click', function () {
      if (audio && audio.state === 'suspended') audio.resume();
      if (run.running) pause(); else { startRun(); if (!run.round && run.phase === 'focus') used('timer', { action: 'start', mode: cfg.mode }); }
      paint();
    });
    $('tm-reset').addEventListener('click', function () { setNoise(false); setWake(false); run = fresh(); persist(); paint(); });
    $('tm-skip').addEventListener('click', function () {
      if (run.phase === 'focus' && !confirm(L10N({ he: 'לדלג להפסקה עכשיו? הסבב לא ייספר.', en: 'Skip to the break now? This round will not be counted.', fr: 'Passer à la pause maintenant ? Le cycle ne sera pas compté.', es: '¿Pasar ahora al descanso? El ciclo no se contará.', ru: 'Перейти к перерыву сейчас? Этот круг не засчитается.' }))) return;
      run.phase = run.phase === 'focus' ? 'break' : 'focus'; run.left = phaseLen(run.phase); var r = run.running; run.running = false; if (r) startRun(); else { setNoise(false); } persist(); paint();
    });
    document.querySelectorAll('[data-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.mode === cfg.mode);
      b.addEventListener('click', function () {
        cfg.mode = b.dataset.mode; saveCfg();
        document.querySelectorAll('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('tm-custom').hidden = cfg.mode !== 'custom';
        if (!run.running) { run = fresh(); persist(); }
        paint();
      });
    });
    $('tm-custom').hidden = cfg.mode !== 'custom';
    ['tm-cf', 'tm-cb'].forEach(function (id) {
      $(id).addEventListener('change', function () { cfg.f = +$('tm-cf').value; cfg.b = +$('tm-cb').value; cfg.l = Math.max(cfg.b * 3, 10); saveCfg(); if (!run.running) { run = fresh(); persist(); } paint(); });
    });
    $('tm-why').addEventListener('input', function () { cfg.why = this.value.trim().slice(0, 120); saveCfg(); paint(); });
    $('tm-wake').addEventListener('change', function () { cfg.wake = this.checked; saveCfg(); setWake(run.running); });
    $('tm-sound').addEventListener('change', function () { cfg.sound = this.checked; saveCfg(); if (this.checked) chime(); });
    $('tm-auto').addEventListener('change', function () { cfg.auto = this.checked; saveCfg(); });
    $('tm-noise').addEventListener('change', function () { cfg.noise = this.checked; saveCfg(); setNoise(run.running && run.phase === 'focus'); });
    $('tm-notif').addEventListener('click', function () {
      var b = this;
      if (!('Notification' in window)) { b.textContent = L10N({ he: 'הדפדפן הזה לא תומך בהתראות', en: 'This browser does not support notifications', fr: 'Ce navigateur ne gère pas les notifications', es: 'Este navegador no admite notificaciones', ru: 'Этот браузер не поддерживает уведомления' }); return; }
      Notification.requestPermission().then(function (p) { b.textContent = p === 'granted' ? L10N({ he: 'התראות פעילות ✓', en: 'Notifications on ✓', fr: 'Notifications activées ✓', es: 'Notificaciones activadas ✓', ru: 'Уведомления включены ✓' }) : L10N({ he: 'ההתראות חסומות. אפשר לאשר בהגדרות הדפדפן', en: 'Notifications are blocked. You can allow them in the browser settings', fr: 'Notifications bloquées. Autorisez-les dans les réglages du navigateur', es: 'Las notificaciones están bloqueadas. Autorícelas en los ajustes del navegador', ru: 'Уведомления заблокированы. Разрешите их в настройках браузера' }); });
    });
    if ('Notification' in window && Notification.permission === 'granted') $('tm-notif').textContent = L10N({ he: 'התראות פעילות ✓', en: 'Notifications on ✓', fr: 'Notifications activées ✓', es: 'Notificaciones activadas ✓', ru: 'Уведомления включены ✓' });
    $('tm-full').addEventListener('click', function () {
      document.body.classList.toggle('focus-mode');
      var on = document.body.classList.contains('focus-mode');
      this.textContent = on ? L10N({ he: 'לצאת ממסך הריכוז', en: 'Leave focus screen', fr: 'Quitter l\'écran de concentration', es: 'Salir de la pantalla de concentración', ru: 'Выйти из режима концентрации' }) : L10N({ he: 'מסך ריכוז (בלי כל השאר)', en: 'Focus screen (hides everything else)', fr: 'Écran de concentration (sans le reste)', es: 'Pantalla de concentración (sin lo demás)', ru: 'Экран концентрации (без остального)' });
      if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
      else if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () {});
      window.scrollTo(0, 0);
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { if (run.running) setWake(true); loop(); } });
    if (run.running) {
      if (remaining() <= 0) finishPhase();
      else { tick = setInterval(loop, 500); setWake(true); }
    }
    logStats(); paint();
  }

  // =====================================================================
  // 4. לימוד יומי לסיום (תנ"ך / משנה / ספר אחר)
  // =====================================================================
  function dailyLearning() {
    var B = window.LIMUD_BOOKS, EN = window.LIMUD_EN;
    if (!B) return;
    var KEY = 'limudim-yomi';
    var st = load(KEY, { plans: [], cur: '' });
    var PARTS = {
      tanakh: [['all', 'כל התנ״ך (929 פרקים)'], ['torah', 'תורה (187 פרקים)'], ['neviim', 'נביאים (380 פרקים)'], ['ketuvim', 'כתובים (362 פרקים)']],
      mishnah: [['all', 'כל ששה סדרי משנה (525 פרקים)'], ['zeraim', 'סדר זרעים'], ['moed', 'סדר מועד'], ['nashim', 'סדר נשים'], ['nezikin', 'סדר נזיקין'], ['kodashim', 'סדר קדשים'], ['tahorot', 'סדר טהרות']],
      rambam: [['all', 'כל משנה תורה (1,006 פרקים)'], ['madda', 'ספר המדע'], ['ahavah', 'ספר אהבה'], ['zemanim', 'ספר זמנים'], ['nashim', 'ספר נשים'], ['kedushah', 'ספר קדושה'], ['haflaah', 'ספר הפלאה'], ['zeraim', 'ספר זרעים'], ['avodah', 'ספר עבודה'], ['korbanot', 'ספר קרבנות'], ['taharah', 'ספר טהרה'], ['nezikim', 'ספר נזיקין'], ['kinyan', 'ספר קנין'], ['mishpatim', 'ספר משפטים'], ['shoftim', 'ספר שופטים']],
      bavli: [['all', 'כל הש״ס הבבלי (2,684 דפים)'], ['zeraim', 'סדר זרעים (ברכות)'], ['moed', 'סדר מועד'], ['nashim', 'סדר נשים'], ['nezikin', 'סדר נזיקין'], ['kodashim', 'סדר קדשים'], ['tahorot', 'סדר טהרות (נדה)']]
    };
    var GROUP = { tanakh: 'ספר אחד', mishnah: 'מסכת אחת', rambam: 'הלכות', bavli: 'מסכת אחת' };
    var TR_P = {"en": {"parts": {"tanakh": [["all", "The whole Tanakh (929 chapters)"], ["torah", "Torah (187 chapters)"], ["neviim", "Prophets (380 chapters)"], ["ketuvim", "Writings (362 chapters)"]], "mishnah": [["all", "All six orders of the Mishnah (525 chapters)"], ["zeraim", "Order of Zeraim"], ["moed", "Order of Moed"], ["nashim", "Order of Nashim"], ["nezikin", "Order of Nezikin"], ["kodashim", "Order of Kodashim"], ["tahorot", "Order of Tahorot"]], "rambam": [["all", "All of Mishneh Torah (1,006 chapters)"], ["madda", "Book of Knowledge"], ["ahavah", "Book of Love"], ["zemanim", "Book of Seasons"], ["nashim", "Book of Women"], ["kedushah", "Book of Holiness"], ["haflaah", "Book of Utterances"], ["zeraim", "Book of Seeds"], ["avodah", "Book of Temple Service"], ["korbanot", "Book of Offerings"], ["taharah", "Book of Purity"], ["nezikim", "Book of Damages"], ["kinyan", "Book of Acquisition"], ["mishpatim", "Book of Civil Laws"], ["shoftim", "Book of Judges"]], "bavli": [["all", "The whole Babylonian Talmud (2,684 pages)"], ["zeraim", "Order of Zeraim (Berakhot)"], ["moed", "Order of Moed"], ["nashim", "Order of Nashim"], ["nezikin", "Order of Nezikin"], ["kodashim", "Order of Kodashim"], ["tahorot", "Order of Tahorot (Niddah)"]]}, "group": {"tanakh": "One book", "mishnah": "One tractate", "rambam": "Halakhot", "bavli": "One tractate"}, "daf": " pages", "perek": " chapters"}, "es": {"parts": {"tanakh": [["all", "Todo el Tanaj (929 capítulos)"], ["torah", "Torá (187 capítulos)"], ["neviim", "Profetas (380 capítulos)"], ["ketuvim", "Escritos (362 capítulos)"]], "mishnah": [["all", "Los seis órdenes de la Mishná (525 capítulos)"], ["zeraim", "Orden Zeraim"], ["moed", "Orden Moed"], ["nashim", "Orden Nashim"], ["nezikin", "Orden Nezikin"], ["kodashim", "Orden Kodashim"], ["tahorot", "Orden Tahorot"]], "rambam": [["all", "Todo el Mishné Torá (1.006 capítulos)"], ["madda", "Libro de el Conocimiento"], ["ahavah", "Libro de el Amor"], ["zemanim", "Libro de los Tiempos"], ["nashim", "Libro de las Mujeres"], ["kedushah", "Libro de la Santidad"], ["haflaah", "Libro de los Votos"], ["zeraim", "Libro de las Semillas"], ["avodah", "Libro de el Servicio"], ["korbanot", "Libro de las Ofrendas"], ["taharah", "Libro de la Pureza"], ["nezikim", "Libro de los Daños"], ["kinyan", "Libro de la Adquisición"], ["mishpatim", "Libro de las Leyes Civiles"], ["shoftim", "Libro de los Jueces"]], "bavli": [["all", "Todo el Talmud de Babilonia (2.684 folios)"], ["zeraim", "Orden Zeraim (Berajot)"], ["moed", "Orden Moed"], ["nashim", "Orden Nashim"], ["nezikin", "Orden Nezikin"], ["kodashim", "Orden Kodashim"], ["tahorot", "Orden Tahorot (Nidá)"]]}, "group": {"tanakh": "Un libro", "mishnah": "Un tratado", "rambam": "Halajot", "bavli": "Un tratado"}, "daf": " folios", "perek": " capítulos"}, "fr": {"parts": {"tanakh": [["all", "Tout le Tanakh (929 chapitres)"], ["torah", "Torah (187 chapitres)"], ["neviim", "Prophètes (380 chapitres)"], ["ketuvim", "Hagiographes (362 chapitres)"]], "mishnah": [["all", "Les six ordres de la Michna (525 chapitres)"], ["zeraim", "Ordre Zeraim"], ["moed", "Ordre Moed"], ["nashim", "Ordre Nashim"], ["nezikin", "Ordre Nezikin"], ["kodashim", "Ordre Kodashim"], ["tahorot", "Ordre Tahorot"]], "rambam": [["all", "Tout le Michné Torah (1 006 chapitres)"], ["madda", "Livre de la Connaissance"], ["ahavah", "Livre de l'Amour"], ["zemanim", "Livre de les Temps"], ["nashim", "Livre de les Femmes"], ["kedushah", "Livre de la Sainteté"], ["haflaah", "Livre de les Vœux"], ["zeraim", "Livre de les Semences"], ["avodah", "Livre de le Service"], ["korbanot", "Livre de les Offrandes"], ["taharah", "Livre de la Pureté"], ["nezikim", "Livre de les Dommages"], ["kinyan", "Livre de l'Acquisition"], ["mishpatim", "Livre de les Lois civiles"], ["shoftim", "Livre de les Juges"]], "bavli": [["all", "Tout le Talmud de Babylone (2 684 pages)"], ["zeraim", "Ordre Zeraim (Berakhot)"], ["moed", "Ordre Moed"], ["nashim", "Ordre Nashim"], ["nezikin", "Ordre Nezikin"], ["kodashim", "Ordre Kodashim"], ["tahorot", "Ordre Tahorot (Nidda)"]]}, "group": {"tanakh": "Un livre", "mishnah": "Un traité", "rambam": "Halakhot", "bavli": "Un traité"}, "daf": " pages", "perek": " chapitres"}, "pt": {"parts": {"tanakh": [["all", "Todo o Tanach (929 capítulos)"], ["torah", "Torá (187 capítulos)"], ["neviim", "Profetas (380 capítulos)"], ["ketuvim", "Escritos (362 capítulos)"]], "mishnah": [["all", "As seis ordens da Mishná (525 capítulos)"], ["zeraim", "Ordem Zeraim"], ["moed", "Ordem Moed"], ["nashim", "Ordem Nashim"], ["nezikin", "Ordem Nezikin"], ["kodashim", "Ordem Kodashim"], ["tahorot", "Ordem Tahorot"]], "rambam": [["all", "Todo o Mishnê Torá (1.006 capítulos)"], ["madda", "Livro de Conhecimento"], ["ahavah", "Livro de Amor"], ["zemanim", "Livro de Tempos"], ["nashim", "Livro de Mulheres"], ["kedushah", "Livro de Santidade"], ["haflaah", "Livro de Votos"], ["zeraim", "Livro de Sementes"], ["avodah", "Livro de Serviço"], ["korbanot", "Livro de Oferendas"], ["taharah", "Livro de Pureza"], ["nezikim", "Livro de Danos"], ["kinyan", "Livro de Aquisição"], ["mishpatim", "Livro de Leis Civis"], ["shoftim", "Livro de Juízes"]], "bavli": [["all", "Todo o Talmud Babilônico (2.684 folhas)"], ["zeraim", "Ordem Zeraim (Berachot)"], ["moed", "Ordem Moed"], ["nashim", "Ordem Nashim"], ["nezikin", "Ordem Nezikin"], ["kodashim", "Ordem Kodashim"], ["tahorot", "Ordem Tahorot (Nidá)"]]}, "group": {"tanakh": "Um livro", "mishnah": "Um tratado", "rambam": "Halachot", "bavli": "Um tratado"}, "daf": " folhas", "perek": " capítulos"}, "ru": {"parts": {"tanakh": [["all", "Весь Танах (929 глав)"], ["torah", "Тора (187 глав)"], ["neviim", "Пророки (380 глав)"], ["ketuvim", "Писания (362 главы)"]], "mishnah": [["all", "Все шесть разделов Мишны (525 глав)"], ["zeraim", "Раздел Zeraim"], ["moed", "Раздел Moed"], ["nashim", "Раздел Nashim"], ["nezikin", "Раздел Nezikin"], ["kodashim", "Раздел Kodashim"], ["tahorot", "Раздел Tahorot"]], "rambam": [["all", "Вся Мишне Тора (1006 глав)"], ["madda", "Книга Знания"], ["ahavah", "Книга Любви"], ["zemanim", "Книга Времён"], ["nashim", "Книга Женщин"], ["kedushah", "Книга Святости"], ["haflaah", "Книга Обетов"], ["zeraim", "Книга Посевов"], ["avodah", "Книга Служения"], ["korbanot", "Книга Жертв"], ["taharah", "Книга Чистоты"], ["nezikim", "Книга Ущерба"], ["kinyan", "Книга Приобретения"], ["mishpatim", "Книга Гражданских законов"], ["shoftim", "Книга Судей"]], "bavli": [["all", "Весь Вавилонский Талмуд (2684 листа)"], ["zeraim", "Раздел Zeraim (Брахот)"], ["moed", "Раздел Moed"], ["nashim", "Раздел Nashim"], ["nezikin", "Раздел Nezikin"], ["kodashim", "Раздел Kodashim"], ["tahorot", "Раздел Tahorot (Нида)"]]}, "group": {"tanakh": "Одна книга", "mishnah": "Один трактат", "rambam": "Законы", "bavli": "Один трактат"}, "daf": " листов", "perek": " глав"}}[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)];
    if (TR_P) { PARTS = TR_P.parts; GROUP = TR_P.group; }
    function fillParts() {
      var w = $('ly-what').value;
      $('ly-part-wrap').hidden = w === 'other'; $('ly-other').hidden = w !== 'other'; $('ly-unit-wrap').hidden = w !== 'mishnah';
      if (w === 'other') return;
      var opts = PARTS[w].map(function (p) { return '<option value="' + p[0] + '">' + p[1] + '</option>'; }).join('');
      opts += '<optgroup label="' + GROUP[w] + '">' + B[w].map(function (b, i) { return '<option value="b' + i + '">' + b[0] + ' (' + b[1] + (w === 'bavli' ? (TR_P ? TR_P.daf : ' דפים') : (TR_P ? TR_P.perek : ' פרקים')) + ')</option>'; }).join('') + '</optgroup>';
      $('ly-part').innerHTML = opts;
    }
    $('ly-what').addEventListener('change', fillParts);
    $('ly-len').addEventListener('change', function () { $('ly-end-wrap').hidden = this.value !== 'date'; });
    $('ly-start').value = today();

    function cfgFromForm() {
      var w = $('ly-what').value;
      return { what: w, part: $('ly-part').value, unit: $('ly-unit').value, oname: $('ly-oname').value.trim(), ocount: +$('ly-ocount').value, ofirst: +$('ly-ofirst').value || 1, ounit: $('ly-ounit').value,
        start: $('ly-start').value || today(), len: $('ly-len').value, end: $('ly-end').value, shabbat: $('ly-shabbat').checked, time: $('ly-time').value || '21:00' };
    }
    function fill(c) {
      $('ly-what').value = c.what; fillParts(); if (c.what !== 'other') $('ly-part').value = c.part;
      $('ly-unit').value = c.unit; $('ly-oname').value = c.oname; $('ly-ocount').value = c.ocount || ''; $('ly-ofirst').value = c.ofirst; $('ly-ounit').value = c.ounit;
      $('ly-start').value = c.start; $('ly-len').value = c.len; $('ly-end').value = c.end || ''; $('ly-end-wrap').hidden = c.len !== 'date'; $('ly-shabbat').checked = c.shabbat; $('ly-time').value = c.time;
    }
    function title(c) {
      if (c.what === 'other') return c.oname || 'הספר שלי';
      var lbl = c.part.charAt(0) === 'b' ? B[c.what][+c.part.slice(1)][0] : PARTS[c.what].filter(function (p) { return p[0] === c.part; })[0][1].replace(/ \(.*/, '');
      var one = c.part.charAt(0) === 'b';
      return (one && c.what === 'mishnah' ? 'משנה ' : one && c.what === 'bavli' ? 'מסכת ' : '') + lbl + (c.what === 'mishnah' && c.unit === 'm' ? ' (משנה ליום)' : '');
    }
    // כל יחידות הלימוד, לפי הסדר: {b: מספר ספר, c: פרק, m: משנה}
    function units(c) {
      var u = [];
      if (c.what === 'other') { for (var k = 0; k < c.ocount; k++) u.push({ b: -1, c: c.ofirst + k }); return u; }
      B[c.what].forEach(function (b, i) {
        var inPart = c.part === 'all' || c.part === b[2] || c.part === 'b' + i;
        if (!inPart) return;
        if (c.what === 'bavli') { for (var df = b[3]; df < b[3] + b[1]; df++) u.push({ b: i, c: df }); return; }
        for (var ch = 1; ch <= b[1]; ch++) {
          if (c.what === 'mishnah' && c.unit === 'm') for (var m = 1; m <= b[3][ch - 1]; m++) u.push({ b: i, c: ch, m: m });
          else u.push({ b: i, c: ch });
        }
      });
      return u;
    }
    function endDate(c) {
      var s = parse(c.start);
      var map = { m1: [0, 1], m3: [0, 3], m6: [0, 6], y1: [1, 0], y2: [2, 0], y3: [3, 0] };
      if (c.len === 'date') return c.end;
      var p = map[c.len]; return ymd(addDays(new Date(s.getFullYear() + p[0], s.getMonth() + p[1], s.getDate()), -1));
    }
    var UNIT_NAMES = { c: ['פרק', 'פרקים'], m: ['משנה', 'משניות'], daf: ['דף', 'דפים'], amud: ['עמוד', 'עמודים'], shiur: ['שיעור', 'שיעורים'], perek: ['פרק', 'פרקים'], siman: ['סימן', 'סימנים'] };
    function unitName(c) { return c.what === 'other' ? UNIT_NAMES[c.ounit] : c.what === 'mishnah' && c.unit === 'm' ? UNIT_NAMES.m : c.what === 'bavli' ? UNIT_NAMES.daf : UNIT_NAMES.c; }
    function bookName(c, i) { return i < 0 ? (c.oname || '') : B[c.what][i][0]; }
    function pos(x) { return gem(x.c) + (x.m ? ':' + gem(x.m) : ''); }
    function rangeText(c, list) {
      if (!list.length) return '';
      if (c.what === 'other') { var un = UNIT_NAMES[c.ounit][0]; var a = list[0].c, z = list[list.length - 1].c; return (c.oname ? c.oname + ', ' : '') + un + ' ' + gem(a) + (z !== a ? '–' + gem(z) : ''); }
      var segs = [], s = list[0], prev = list[0];
      for (var i = 1; i <= list.length; i++) {
        var x = list[i];
        if (!x || x.b !== s.b) { segs.push(bookName(c, s.b) + (c.what === 'bavli' ? ' דף ' : ' ') + pos(s) + (prev !== s ? '–' + pos(prev) : '')); s = x; }
        prev = x;
      }
      return segs.join(', ');
    }
    function sefaria(c, x) {
      if (c.what === 'other' || !EN) return '';
      return 'https://www.sefaria.org/' + encodeURIComponent(EN[c.what][x.b].replace(/ /g, '_')) + '.' + x.c + (c.what === 'bavli' ? 'a' : '') + (x.m ? '.' + x.m : '') + '?lang=he';
    }
    // ---------- הטקסט של היום, מספריא ----------
    function refsOf(c, x) {
      var b = EN[c.what][x.b];
      if (c.what === 'bavli') return [b + '.' + x.c + 'a', b + '.' + x.c + 'b'];
      return [b + '.' + x.c + (x.m ? '.' + x.m : '')];
    }
    function flat(t) { return Array.isArray(t) ? t.reduce(function (a, x) { return a.concat(flat(x)); }, []) : [t]; }
    function clean(h) { var d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<i class="footnote"[^>]*>.*?<\/i>/g, ''); return d.textContent.replace(/\{[פס]\}/g, '').replace(/\s+/g, ' ').trim(); }
    var textCache = {};
    function getText(ref) {
      if (textCache[ref]) return Promise.resolve(textCache[ref]);
      return fetch('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(ref) + '?version=hebrew').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.versions || !d.versions.length) return null;
        var v = flat(d.versions[0].text).map(clean).filter(Boolean); textCache[ref] = v; return v;
      }).catch(function () { return null; });
    }
    var txtOpt = load('limudim-yomi-text', { size: 1.25, nikud: true });
    function showText(c, list) {
      var box = $('ly-text'); box.hidden = false;
      box.innerHTML = '<div class="txt-bar"><button type="button" class="say" data-ts="1">א+</button><button type="button" class="say" data-ts="-1">א−</button><label class="checks" style="display:flex"><input type="checkbox" id="ly-nikud"' + (txtOpt.nikud ? ' checked' : '') + '> <span>ניקוד וטעמים</span></label></div><div class="txt-body" id="ly-txt-body" style="font-size:' + txtOpt.size + 'rem"><p class="note">טוען מספריא…</p></div>';
      var items = list.slice(0, 12), jobs = [];
      items.forEach(function (x) { refsOf(c, x).forEach(function (ref, k) { jobs.push({ x: x, ref: ref, k: k }); }); });
      Promise.all(jobs.map(function (j) { return getText(j.ref); })).then(function (res) {
        var html = '';
        jobs.forEach(function (j, i) {
          var head = c.what === 'bavli' ? bookName(c, j.x.b) + ' דף ' + gem(j.x.c) + (j.k ? ' עמוד ב' : ' עמוד א') : bookName(c, j.x.b) + ' ' + pos(j.x);
          var v = res[i];
          html += '<h3>' + esc(head) + '</h3>' + (v ? v.map(function (t, n) { return '<p>' + (v.length > 1 && c.what !== 'bavli' ? '<span class="vn">' + gem(n + 1) + '</span> ' : '') + esc(txtOpt.nikud ? t : t.replace(/[֑-ֽֿ-ׇ]/g, '')) + '</p>'; }).join('') : '<p class="note">לא הצלחתי לטעון. אפשר לפתוח בספריא.</p>');
        });
        if (list.length > items.length) html += '<p class="note">ועוד ' + (list.length - items.length) + ', בספריא.</p>';
        html += '<p class="note" style="margin-top:1rem">הטקסט מספריא (sefaria.org), ברישיון פתוח.</p>';
        $('ly-txt-body').innerHTML = html;
        used('yomi', { action: 'text', what: c.what });
      });
    }
    function todayRow(c) { var s = schedule(c), t = today(); return s ? s.rows.filter(function (r) { return r.date >= t; })[0] : null; }
    $('ly-today').addEventListener('click', function (e) {
      var p = plan(); if (!p) return;
      if (e.target.closest('#ly-show-text')) { var tr = todayRow(p.cfg); if (tr) showText(p.cfg, tr.u); return; }
      var ts = e.target.closest('[data-ts]');
      if (ts) { txtOpt.size = Math.max(.9, Math.min(2.4, txtOpt.size + .15 * +ts.dataset.ts)); save('limudim-yomi-text', txtOpt); $('ly-txt-body').style.fontSize = txtOpt.size + 'rem'; }
    });
    $('ly-today').addEventListener('change', function (e) {
      if (e.target.id !== 'ly-nikud') return; txtOpt.nikud = e.target.checked; save('limudim-yomi-text', txtOpt);
      var p = plan(), tr = p && todayRow(p.cfg); if (tr) showText(p.cfg, tr.u);
    });
    function schedule(c) {
      var all = units(c), end = endDate(c), days = [], start = c.restFrom || c.start;
      var u = c.rest ? c.rest.map(function (i) { return all[i]; }).filter(Boolean) : all;
      if (!u.length || !end || end < start) return null;
      for (var d = parse(start), e = parse(end); d <= e; d = addDays(d, 1)) { if (!c.shabbat && d.getDay() === 6) continue; days.push(ymd(d)); }
      if (!days.length) return null;
      var N = u.length, D = days.length, rows = [];
      if (N >= D) {
        for (var i = 0; i < D; i++) rows.push({ date: days[i], u: u.slice(Math.floor(i * N / D), Math.floor((i + 1) * N / D)) });
      } else {
        var by = {};
        u.forEach(function (x, k) { var di = Math.floor(k * D / N); (by[di] = by[di] || []).push(x); });
        Object.keys(by).forEach(function (di) { rows.push({ date: days[+di], u: by[di] }); });
      }
      return { rows: rows, N: N, D: D, end: end };
    }
    function plan() { return st.plans.filter(function (p) { return p.id === st.cur; })[0]; }
    function perDay(s, c) {
      var un = unitName(c), r = s.N / s.D;
      if (r >= 1) {
        var lo = Math.floor(r), hi = Math.ceil(r);
        return lo === hi ? lo + ' ' + (lo === 1 ? un[0] : un[1]) + ' ביום' : 'בין ' + lo + ' ל-' + hi + ' ' + un[1] + ' ביום, בממוצע ' + (Math.round(r * 10) / 10);
      }
      var every = Math.round(1 / r * 10) / 10;
      return un[0] + ' אחד כל ' + (every === 2 ? 'יומיים' : every + ' ימים') + ' בערך';
    }
    function render() {
      var p = plan(), out = $('ly-out');
      $('ly-plans-wrap').hidden = !st.plans.length;
      $('ly-plans').innerHTML = st.plans.map(function (q) { return '<option value="' + q.id + '"' + (q.id === st.cur ? ' selected' : '') + '>' + esc(title(q.cfg)) + ' · עד ' + longDate(endDate(q.cfg)) + '</option>'; }).join('');
      if (!p) { out.hidden = true; return; }
      var s = schedule(p.cfg); if (!s) { out.hidden = true; return; }
      var c = p.cfg, t = today(), done = s.rows.filter(function (r) { return p.done[r.date]; }).length;
      var shouldBe = s.rows.filter(function (r) { return r.date < t; }).length, behind = s.rows.filter(function (r) { return r.date < t && !p.done[r.date]; }).length;
      var un = unitName(c);
      $('ly-sum').innerHTML = '<div class="big-n">' + esc(perDay(s, c)) + '</div><p>' + esc(title(c)) + ': ' + s.N + ' ' + un[1] + ', ' + s.rows.length + ' ימי לימוד, מ-' + longDate(c.restFrom || c.start) + ' עד ' + longDate(s.end) + '.</p>' +
        (c.rest ? '<p>חולק מחדש ב-' + longDate(c.restFrom) + '. לפני כן למדת ' + ((c.prevDone || 0) === 1 ? 'יום אחד' : (c.prevDone || 0) + ' ימים') + ' ✓</p>' : '') +
        '<p>למדת ' + done + ' מתוך ' + s.rows.length + ' ימים' + (behind ? ' · אפשר להמשיך מכאן בכל הכוח 💪' : shouldBe ? ' · בדיוק בזמן ✓' : '') + '</p>' +
        (behind ? '<button class="btn btn-line btn-sm no-print" type="button" id="ly-redo" style="margin-top:.6rem">להתחיל נקי מהיום: לחלק מחדש את מה שנשאר</button>' : '') + '<div class="bar" style="margin-top:.6rem"><i style="width:' + Math.round(done * 100 / s.rows.length) + '%"></i></div>';
      var tr = s.rows.filter(function (r) { return r.date >= t; })[0];
      var tb = $('ly-today');
      if (tr) {
        var link = sefaria(c, tr.u[0]);
        tb.innerHTML = '<div style="color:var(--accent);font-weight:700">' + (tr.date === t ? 'היום' : 'הלימוד הבא: ' + dayLabel(tr.date)) + '</div><b>' + esc(rangeText(c, tr.u)) + '</b>' +
          '<div class="btns" style="margin-top:.7rem"><label class="checks" style="display:flex"><input type="checkbox" data-d="' + tr.date + '"' + (p.done[tr.date] ? ' checked' : '') + '> <span>למדתי ✓</span></label>' + (link ? '<button class="btn btn-gold btn-sm" type="button" id="ly-show-text">📜 הטקסט כאן</button><a class="btn btn-line btn-sm" href="' + link + '" target="_blank" rel="noopener">בספריא</a>' : '') + '</div><div id="ly-text" class="txt" hidden></div>';
        tb.hidden = false;
      } else { tb.innerHTML = '<b>סיימת את התוכנית! מזל טוב 🎉</b>'; tb.hidden = false; }
      // טבלה לפי חודשים
      var months = {}, order = [];
      s.rows.forEach(function (r) { var k = r.date.slice(0, 7); if (!months[k]) { months[k] = []; order.push(k); } months[k].push(r); });
      var curM = t.slice(0, 7);
      $('ly-table').innerHTML = order.map(function (k, idx) {
        var rs = months[k], dn = rs.filter(function (r) { return p.done[r.date]; }).length, d0 = parse(k + '-01');
        var open = k === curM || (idx === 0 && curM < order[0]);
        return '<details class="month"' + (open ? ' open' : '') + '><summary><span>' + MONTHS[d0.getMonth()] + ' ' + d0.getFullYear() + '</span><span class="pill">' + dn + '/' + rs.length + '</span></summary><table class="plan"><tbody>' +
          rs.map(function (r) { return '<tr class="' + (r.date === t ? 'today ' : '') + (p.done[r.date] ? 'done' : '') + '"><td class="d">' + dayLabel(r.date) + '</td><td>' + esc(rangeText(c, r.u)) + '</td><td class="x"><input type="checkbox" data-d="' + r.date + '"' + (p.done[r.date] ? ' checked' : '') + ' aria-label="למדתי ב' + dayLabel(r.date) + '"></td></tr>'; }).join('') +
          '</tbody></table></details>';
      }).join('');
      out.hidden = false;
    }
    $('ly-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var c = cfgFromForm(), msg = $('ly-st');
      if (c.what === 'other' && !(c.ocount > 0)) { msg.textContent = 'צריך לכתוב כמה יחידות יש בספר (למשל 150 פרקים).'; return; }
      if (c.len === 'date' && !c.end) { msg.textContent = 'צריך לבחור עד איזה תאריך לסיים.'; return; }
      var s = schedule(c); if (!s) { msg.textContent = 'תאריך הסיום צריך להיות אחרי תאריך ההתחלה.'; return; }
      var p = plan();
      if (p && title(p.cfg) === title(c) && p.cfg.start === c.start) p.cfg = c;
      else { p = { id: 'y' + Date.now(), cfg: c, done: {} }; st.plans.push(p); st.cur = p.id; }
      save(KEY, st); msg.textContent = ''; render();
      used('yomi', { what: c.what, part: c.part, len: c.len, units: s.N, days: s.rows.length });
      $('ly-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    function onCheck(e) {
      var cb = e.target; if (!cb.dataset || !cb.dataset.d) return; var p = plan(); if (!p) return;
      if (cb.checked) p.done[cb.dataset.d] = 1; else delete p.done[cb.dataset.d];
      save(KEY, st);
      var open = Array.prototype.map.call(document.querySelectorAll('#ly-table details'), function (d) { return d.open; });
      render();
      document.querySelectorAll('#ly-table details').forEach(function (d, i) { d.open = open[i]; });
      if (cb.checked) used('yomi', { action: 'done' });
      // התקדמות יומית: כל יום שמסמנים בו לימוד נספר לרצף (assets/hitkadmut.js)
      if (cb.checked && window.HK) HK.done('yomi', { el: $('ly-hk'), title: 'למדת היום ✓ כל הכבוד!', help: 'הלימוד היומי כאן בחינם ובלי פרסומות', share: 'למדתי היום בלימוד היומי לסיום ' + title(p.cfg) + '. מצטרפים? כמה דקות ביום, בחינם:' });
    }
    $('ly-table').addEventListener('change', onCheck);
    $('ly-sum').addEventListener('click', function (e) {
      if (!e.target.closest('#ly-redo')) return;
      var p = plan(); if (!p) return; var c = p.cfg, s = schedule(c), t = today();
      if (endDate(c) <= t) { alert('תאריך הסיום כבר עבר. אפשר לבחור תאריך סיום חדש בטופס ולבנות שוב.'); return; }
      var all = units(c), key = function (x) { return x.b + ':' + x.c + ':' + (x.m || 0); }, idx = {};
      all.forEach(function (x, i) { idx[key(x)] = i; });
      var left = [], doneN = 0;
      s.rows.forEach(function (r) { if (p.done[r.date]) doneN++; else r.u.forEach(function (x) { left.push(idx[key(x)]); }); });
      if (!confirm('לחלק מחדש ' + left.length + ' ' + unitName(c)[1] + ' שנשארו, מהיום ועד ' + longDate(endDate(c)) + '?')) return;
      c.prevDone = (c.prevDone || 0) + doneN; c.rest = left; c.restFrom = t; p.done = {};
      save(KEY, st); render(); used('yomi', { action: 'redistribute', left: left.length });
    });
    // קיצורים מוכנים
    document.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.preset.split('|'), w = a[0], part = a[1];
        $('ly-what').value = w; fillParts();
        if (part.charAt(0) === '=') { var i = B[w].map(function (x) { return x[0]; }).indexOf(part.slice(1)); part = 'b' + i; }
        $('ly-part').value = part; $('ly-unit').value = a[3] || 'c'; $('ly-len').value = a[2]; $('ly-end-wrap').hidden = true; $('ly-start').value = today();
        $('ly-form').requestSubmit();
      });
    });
    $('ly-today').addEventListener('change', onCheck);
    $('ly-plans').addEventListener('change', function () { st.cur = this.value; save(KEY, st); var p = plan(); if (p) fill(p.cfg); render(); });
    $('ly-newplan').addEventListener('click', function () { st.cur = ''; save(KEY, st); $('ly-form').reset(); $('ly-start').value = today(); fillParts(); render(); window.scrollTo({ top: $('ly-form').offsetTop - 80, behavior: 'smooth' }); });
    $('ly-del').addEventListener('click', function () {
      var p = plan(); if (!p || !confirm('למחוק את התוכנית "' + title(p.cfg) + '" ואת הסימונים שלה?')) return;
      st.plans = st.plans.filter(function (x) { return x !== p; }); st.cur = st.plans[0] ? st.plans[0].id : ''; save(KEY, st); var q = plan(); if (q) fill(q.cfg); render();
    });
    $('ly-ics').addEventListener('click', function () {
      var p = plan(); if (!p) return; var s = schedule(p.cfg), c = p.cfg, t = today();
      var rows = s.rows.filter(function (r) { return r.date >= t; });
      if ($('ly-ics-range').value !== 'all') { var lim = ymd(addDays(new Date(), +$('ly-ics-range').value)); rows = rows.filter(function (r) { return r.date <= lim; }); }
      icsDownload('limud-yomi.ics', 'לימוד יומי: ' + title(c), rows.map(function (r) {
        var link = sefaria(c, r.u[0]);
        return { date: r.date, time: c.time, mins: 20, alarm: 0, title: '📖 ' + rangeText(c, r.u), desc: 'לימוד יומי לסיום ' + title(c) + (link ? '\nללמוד בספריא: ' + link : '') + '\nהתוכנית שלך: https://hakelim.com/limudim/yomi/' };
      }));
      $('ly-tip').hidden = false; used('yomi', { action: 'ics', n: rows.length });
    });
    $('ly-print').addEventListener('click', function () { document.querySelectorAll('#ly-table details').forEach(function (d) { d.open = true; }); window.print(); });
    fillParts();
    var p0 = plan(); if (p0) fill(p0.cfg);
    render();
  }

  // =====================================================================
  // 5. לומדים עם כל העולם: דף יומי, רמב"ם יומי, משנה יומית ועוד (חישוב: @hebcal/learning, עותק מקומי ב-assets/vendor/hebcal, טקסט: ספריא)
  // =====================================================================
  function olami() {
    var KEY = 'limudim-olami';
    // כל הטקסט שהגולש רואה, לפי שפת הדף (שמות המסכתות והמקורות מגיעים מהספרייה ומספריא)
    var T = L10N({
      he: {
        cyc: {
          dafyomi: ['הדף היומי', 'תלמוד בבלי, דף ביום', 'מסכת חדשה'],
          rambam3: ['רמב״ם יומי, 3 פרקים', 'משנה תורה בשנה', 'ספר חדש'],
          rambam1: ['רמב״ם יומי, פרק אחד', 'משנה תורה בשלוש שנים', 'ספר חדש'],
          mishnayomi: ['משנה יומית', 'שתי משניות ביום', 'מסכת חדשה'],
          perekyomi: ['פרק משנה ביום', 'פרק אחד ביום', 'מסכת חדשה'],
          '929': ['תנ״ך ביחד (929)', 'פרק תנ״ך ביום', 'ספר חדש'],
          nachyomi: ['נ״ך יומי', 'פרק נביאים וכתובים ביום', 'ספר חדש'],
          'yerushalmi-vilna': ['ירושלמי יומי', 'דף ביום', 'מסכת חדשה'],
          psalms: ['תהילים לפי ימי החודש', 'כל התהילים בכל חודש', 'חודש חדש'],
          chofetzchaim: ['חפץ חיים יומי', 'הלכות שמירת הלשון', 'פרק חדש']
        },
        sefer: { madda: 'ספר המדע', ahavah: 'ספר אהבה', zemanim: 'ספר זמנים', nashim: 'ספר נשים', kedushah: 'ספר קדושה', haflaah: 'ספר הפלאה', zeraim: 'ספר זרעים', avodah: 'ספר עבודה', korbanot: 'ספר קרבנות', taharah: 'ספר טהרה', nezikim: 'ספר נזיקין', kinyan: 'ספר קנין', mishpatim: 'ספר משפטים', shoftim: 'ספר שופטים' },
        newRambam: 'מחזור חדש של הרמב״ם',
        loading: 'טוען את לוח הלימוד העולמי…',
        loadFail: 'לא הצלחתי לטעון את הלוח. צריך אינטרנט בפעם הראשונה. לנסות שוב בעוד רגע.',
        inDays: function (k) { return k === 0 ? 'היום' : k === 1 ? 'מחר' : 'בעוד ' + k + ' ימים'; },
        today: function (h, d) { return 'היום ' + h + ' · ' + d; },
        freshTitle: function (now, c) { return (now ? 'היום' : 'מחר') + ' מתחילים ' + c.fresh + ' ב' + c.name; },
        freshText: 'לא משנה מה היה עד עכשיו. זה הרגע להצטרף מחדש, בכל הכוח.',
        cleanFrom: function (now) { return 'להתחיל נקי מ' + (now ? 'היום' : 'מחר'); },
        learned: 'למדתי היום ✓', textHere: '📜 הטקסט כאן', sefaria: 'בספריא', read: 'לקריאה',
        streak: function (n) { return '🔥 רצף: ' + n + (n === 1 ? ' יום' : ' ימים') + ' · '; },
        next: function (c, when, date, what) { return c.fresh + ' ' + when + ' (' + date + '): ' + what; },
        behind: function (n, c, when) { return 'יש ' + (n === 1 ? 'יום אחד' : n + ' ימים') + ' שלא סומנו. לא צריך להשלים הכול כדי להמשיך. ' + (when ? 'כשמתחילים ' + c.fresh + ' (' + when + ') אפשר להצטרף מחדש בלי פיגור, ' : '') + 'או ממש עכשיו:'; },
        resetNow: 'להתחיל נקי מהיום, בלי הפיגור',
        none: 'בוחרים למטה מה ללמוד.',
        pickHead: 'מה ללמוד?', pickNote: 'אפשר כמה. כל מחזור מתחיל לספור מהיום שבחרת בו.',
        upHead: '🌱 מתי מתחילים מחדש', upNote: 'כל מסכת חדשה וכל ספר חדש הם הזדמנות להצטרף בלי פיגור.',
        remHead: 'תזכורות ביומן', time: 'באיזו שעה?', icsFresh: '🌱 התראה לכל התחלה חדשה (שנה קדימה)', icsDaily: 'תזכורת יומית עם מה לומדים (חודש קדימה)',
        icsNote: 'ההתראה על התחלה חדשה מגיעה גם בערב שלפני, כדי שתהיה מוכן להתחיל בכל הכוח.',
        icsTip: 'הקובץ ירד. פותחים אותו, והיומן מציע להוסיף את האירועים. ביומן גוגל במחשב: הגדרות ← ייבוא.',
        textLoading: 'טוען מספריא…', textFail: 'לא הצלחתי לטעון. אפשר לפתוח בספריא.', side: ['עמוד א', 'עמוד ב'], textCredit: 'הטקסט מספריא (sefaria.org), ברישיון פתוח.',
        evFresh: function (c, what) { return '🌱 מתחילים ' + c.fresh + ' ב' + c.name + ': ' + what; },
        calFresh: 'מתחילים מחדש', calDaily: 'הלימוד היומי שלי'
      },
      en: {
        cyc: {
          dafyomi: ['Daf Yomi', 'Talmud Bavli, a page a day', 'New tractate'],
          rambam3: ['Daily Rambam, 3 chapters', 'Mishneh Torah in a year', 'New book'],
          rambam1: ['Daily Rambam, 1 chapter', 'Mishneh Torah in three years', 'New book'],
          mishnayomi: ['Mishnah Yomit', 'Two mishnayot a day', 'New tractate'],
          perekyomi: ['Daily Mishnah chapter', 'One chapter a day', 'New tractate'],
          '929': ['Tanakh together (929)', 'A Tanakh chapter a day', 'New book'],
          nachyomi: ['Nach Yomi', 'A chapter of Prophets and Writings a day', 'New book'],
          'yerushalmi-vilna': ['Yerushalmi Yomi', 'A page a day', 'New tractate'],
          psalms: ['Tehillim by day of the month', 'All of Psalms every month', 'New month'],
          chofetzchaim: ['Daily Chofetz Chaim', 'The laws of proper speech', 'New section']
        },
        sefer: { madda: 'Sefer HaMadda', ahavah: 'Sefer Ahavah', zemanim: 'Sefer Zemanim', nashim: 'Sefer Nashim', kedushah: 'Sefer Kedushah', haflaah: 'Sefer Haflaah', zeraim: 'Sefer Zeraim', avodah: 'Sefer Avodah', korbanot: 'Sefer Korbanot', taharah: 'Sefer Taharah', nezikim: 'Sefer Nezikin', kinyan: 'Sefer Kinyan', mishpatim: 'Sefer Mishpatim', shoftim: 'Sefer Shoftim' },
        newRambam: 'A new Rambam cycle',
        loading: 'Loading the worldwide study calendar…',
        loadFail: 'The calendar did not load. You need an internet connection the first time. Please try again in a moment.',
        inDays: function (k) { return k === 0 ? 'today' : k === 1 ? 'tomorrow' : 'in ' + k + ' days'; },
        today: function (h, d) { return 'Today: ' + h + ' · ' + d; },
        freshTitle: function (now, c) { return (now ? 'Today' : 'Tomorrow') + ' a ' + c.fresh.toLowerCase() + ' starts in ' + c.name; },
        freshText: 'Whatever happened until now, this is the moment to join again at full strength.',
        cleanFrom: function (now) { return 'Start fresh from ' + (now ? 'today' : 'tomorrow'); },
        learned: 'I learned today ✓', textHere: '📜 Read the text here', sefaria: 'On Sefaria', read: 'Read',
        streak: function (n) { return '🔥 Streak: ' + n + (n === 1 ? ' day' : ' days') + ' · '; },
        next: function (c, when, date, what) { return c.fresh + ' ' + when + ' (' + date + '): ' + what; },
        behind: function (n, c, when) { return (n === 1 ? 'One day is' : n + ' days are') + ' not marked. You do not have to catch up on everything to continue. ' + (when ? 'When the ' + c.fresh.toLowerCase() + ' starts (' + when + ') you can join again with no backlog, ' : '') + 'or right now:'; },
        resetNow: 'Start fresh from today, without the backlog',
        none: 'Choose below what to learn.',
        pickHead: 'What do you want to learn?', pickNote: 'You can choose several. Each cycle starts counting from the day you chose it.',
        upHead: '🌱 Upcoming fresh starts', upNote: 'Every new tractate and every new book is a chance to join with no backlog.',
        remHead: 'Calendar reminders', time: 'At what time?', icsFresh: '🌱 A reminder for every fresh start (one year ahead)', icsDaily: 'A daily reminder with what to learn (one month ahead)',
        icsNote: 'The fresh-start reminder also arrives the evening before, so you are ready to begin.',
        icsTip: 'The file was downloaded. Open it and your calendar will offer to add the events. In Google Calendar on a computer: Settings, then Import.',
        textLoading: 'Loading from Sefaria…', textFail: 'The text did not load. You can open it on Sefaria.', side: ['Side a', 'Side b'], textCredit: 'Text from Sefaria (sefaria.org), under an open license.',
        evFresh: function (c, what) { return '🌱 ' + c.fresh + ' in ' + c.name + ': ' + what; },
        calFresh: 'Fresh starts', calDaily: 'My daily learning'
      },
      es: {
        cyc: {
          dafyomi: ['Daf Yomi', 'Talmud de Babilonia, una página al día', 'Nuevo tratado'],
          rambam3: ['Rambam diario, 3 capítulos', 'El Mishné Torá en un año', 'Nuevo libro'],
          rambam1: ['Rambam diario, 1 capítulo', 'El Mishné Torá en tres años', 'Nuevo libro'],
          mishnayomi: ['Mishná Yomit', 'Dos mishnayot al día', 'Nuevo tratado'],
          perekyomi: ['Un capítulo de Mishná al día', 'Un capítulo por día', 'Nuevo tratado'],
          '929': ['La Biblia juntos (929)', 'Un capítulo de la Biblia al día', 'Nuevo libro'],
          nachyomi: ['Naj Yomi', 'Un capítulo de Profetas y Escritos al día', 'Nuevo libro'],
          'yerushalmi-vilna': ['Yerushalmi Yomi', 'Una página al día', 'Nuevo tratado'],
          psalms: ['Tehilim según el día del mes', 'Todos los Salmos cada mes', 'Nuevo mes'],
          chofetzchaim: ['Jafetz Jaim diario', 'Las leyes del habla', 'Nuevo capítulo']
        },
        sefer: { madda: 'Sefer HaMadá', ahavah: 'Sefer Ahavá', zemanim: 'Sefer Zemanim', nashim: 'Sefer Nashim', kedushah: 'Sefer Kedushá', haflaah: 'Sefer Haflaá', zeraim: 'Sefer Zeraim', avodah: 'Sefer Avodá', korbanot: 'Sefer Korbanot', taharah: 'Sefer Tahará', nezikim: 'Sefer Nezikín', kinyan: 'Sefer Kinián', mishpatim: 'Sefer Mishpatim', shoftim: 'Sefer Shoftim' },
        newRambam: 'Un nuevo ciclo del Rambam',
        loading: 'Cargando el calendario mundial de estudio…',
        loadFail: 'No fue posible cargar el calendario. La primera vez se necesita conexión a internet. Vuelva a intentarlo en un momento.',
        inDays: function (k) { return k === 0 ? 'hoy' : k === 1 ? 'mañana' : 'en ' + k + ' días'; },
        today: function (h, d) { return 'Hoy: ' + h + ' · ' + d; },
        freshTitle: function (now, c) { return (now ? 'Hoy' : 'Mañana') + ' comienza un ' + c.fresh.toLowerCase() + ' (' + c.name + ')'; },
        freshText: 'No importa lo que haya pasado hasta ahora: es el momento de volver a empezar junto con todos.',
        cleanFrom: function (now) { return 'Empezar de cero desde ' + (now ? 'hoy' : 'mañana'); },
        learned: 'Hoy estudié ✓', textHere: '📜 El texto aquí', sefaria: 'En Sefaria', read: 'Leer',
        streak: function (n) { return '🔥 Racha: ' + n + (n === 1 ? ' día' : ' días') + ' · '; },
        next: function (c, when, date, what) { return c.fresh + ' ' + when + ' (' + date + '): ' + what; },
        behind: function (n, c, when) { return (n === 1 ? 'Hay un día sin marcar. ' : 'Hay ' + n + ' días sin marcar. ') + 'No hace falta recuperarlo todo para continuar. ' + (when ? 'En el próximo ' + c.fresh.toLowerCase() + ' (' + when + ') podrá retomar sin atraso, ' : '') + 'o ahora mismo:'; },
        resetNow: 'Empezar desde hoy, sin el atraso',
        none: 'Elija abajo lo que quiere estudiar.',
        pickHead: '¿Qué estudiar?', pickNote: 'Puede elegir varios. Cada ciclo se cuenta desde el día en que lo eligió.',
        upHead: '🌱 Los próximos nuevos comienzos', upNote: 'Cada nuevo tratado y cada nuevo libro permiten sumarse sin atraso.',
        remHead: 'Recordatorios en el calendario', time: '¿A qué hora?', icsFresh: '🌱 Un recordatorio en cada nuevo comienzo (durante un año)', icsDaily: 'Un recordatorio diario con el estudio del día (durante un mes)',
        icsNote: 'El recordatorio de un nuevo comienzo llega también la noche anterior, para estar listo.',
        icsTip: 'El archivo se descargó. Ábralo y el calendario le propondrá agregar los eventos. En Google Calendar en la computadora: Configuración y luego Importar.',
        textLoading: 'Cargando desde Sefaria…', textFail: 'No fue posible cargar el texto. Puede abrirlo en Sefaria.', side: ['Lado a', 'Lado b'], textCredit: 'Texto de Sefaria (sefaria.org), con licencia abierta.',
        evFresh: function (c, what) { return '🌱 ' + c.fresh + ' en ' + c.name + ': ' + what; },
        calFresh: 'Nuevos comienzos', calDaily: 'Mi estudio diario'
      },
      fr: {
        cyc: {
          dafyomi: ['Daf Yomi', 'Talmud de Babylone, une page par jour', 'Nouveau traité'],
          rambam3: ['Rambam quotidien, 3 chapitres', 'Le Michné Torah en un an', 'Nouveau livre'],
          rambam1: ['Rambam quotidien, 1 chapitre', 'Le Michné Torah en trois ans', 'Nouveau livre'],
          mishnayomi: ['Michna Yomit', 'Deux michnayot par jour', 'Nouveau traité'],
          perekyomi: ['Un chapitre de Michna par jour', 'Un chapitre par jour', 'Nouveau traité'],
          '929': ['La Bible ensemble (929)', 'Un chapitre de la Bible par jour', 'Nouveau livre'],
          nachyomi: ['Nakh Yomi', 'Un chapitre des Prophètes et Hagiographes par jour', 'Nouveau livre'],
          'yerushalmi-vilna': ['Yerouchalmi Yomi', 'Une page par jour', 'Nouveau traité'],
          psalms: ['Tehilim selon le jour du mois', 'Tous les Psaumes chaque mois', 'Nouveau mois'],
          chofetzchaim: ['Hafets Haïm quotidien', 'Les lois de la parole', 'Nouveau chapitre']
        },
        sefer: { madda: 'Sefer HaMadda', ahavah: 'Sefer Ahavah', zemanim: 'Sefer Zemanim', nashim: 'Sefer Nashim', kedushah: 'Sefer Kedushah', haflaah: 'Sefer Haflaah', zeraim: 'Sefer Zeraim', avodah: 'Sefer Avodah', korbanot: 'Sefer Korbanot', taharah: 'Sefer Taharah', nezikim: 'Sefer Nezikin', kinyan: 'Sefer Kinyan', mishpatim: 'Sefer Mishpatim', shoftim: 'Sefer Shoftim' },
        newRambam: 'Un nouveau cycle du Rambam',
        loading: 'Chargement du calendrier d’étude mondial…',
        loadFail: 'Le calendrier n’a pas pu être chargé. Une connexion internet est nécessaire la première fois. Réessayez dans un instant.',
        inDays: function (k) { return k === 0 ? 'aujourd’hui' : k === 1 ? 'demain' : 'dans ' + k + ' jours'; },
        today: function (h, d) { return 'Aujourd’hui : ' + h + ' · ' + d; },
        freshTitle: function (now, c) { return (now ? 'Aujourd’hui' : 'Demain') + ' commence un ' + c.fresh.toLowerCase() + ' (' + c.name + ')'; },
        freshText: 'Peu importe ce qui s’est passé jusqu’ici, c’est le moment de reprendre avec tout le monde.',
        cleanFrom: function (now) { return 'Repartir de zéro dès ' + (now ? 'aujourd’hui' : 'demain'); },
        learned: 'J’ai étudié aujourd’hui ✓', textHere: '📜 Le texte ici', sefaria: 'Sur Sefaria', read: 'Lire',
        streak: function (n) { return '🔥 Série : ' + n + (n === 1 ? ' jour' : ' jours') + ' · '; },
        next: function (c, when, date, what) { return c.fresh + ' ' + when + ' (' + date + ') : ' + what; },
        behind: function (n, c, when) { return (n === 1 ? 'Un jour n’est pas coché. ' : n + ' jours ne sont pas cochés. ') + 'Inutile de tout rattraper pour continuer. ' + (when ? 'Au prochain ' + c.fresh.toLowerCase() + ' (' + when + '), vous pourrez reprendre sans retard, ' : '') + 'ou tout de suite :'; },
        resetNow: 'Repartir d’aujourd’hui, sans le retard',
        none: 'Choisissez ci-dessous ce que vous voulez étudier.',
        pickHead: 'Qu’étudier ?', pickNote: 'Vous pouvez en choisir plusieurs. Chaque cycle compte à partir du jour où vous l’avez choisi.',
        upHead: '🌱 Les prochains nouveaux départs', upNote: 'Chaque nouveau traité et chaque nouveau livre permet de rejoindre sans retard.',
        remHead: 'Rappels dans l’agenda', time: 'À quelle heure ?', icsFresh: '🌱 Un rappel à chaque nouveau départ (sur un an)', icsDaily: 'Un rappel quotidien avec l’étude du jour (sur un mois)',
        icsNote: 'Le rappel d’un nouveau départ arrive aussi la veille au soir, pour être prêt à commencer.',
        icsTip: 'Le fichier est téléchargé. Ouvrez-le et l’agenda proposera d’ajouter les événements. Dans Google Agenda sur ordinateur : Paramètres, puis Importer.',
        textLoading: 'Chargement depuis Sefaria…', textFail: 'Le texte n’a pas pu être chargé. Vous pouvez l’ouvrir sur Sefaria.', side: ['Page a', 'Page b'], textCredit: 'Texte de Sefaria (sefaria.org), sous licence libre.',
        evFresh: function (c, what) { return '🌱 ' + c.fresh + ' (' + c.name + ') : ' + what; },
        calFresh: 'Nouveaux départs', calDaily: 'Mon étude quotidienne'
      }
    });
    var PAGE = 'https://hakelim.com/limudim/olami/' + (LANG === 'en' ? 'en/' : LANG === 'es' ? 'es/' : '');
    var CYC = [
      { id: 'dafyomi', key: function (e) { return e.daf.name; } },
      { id: 'rambam3', key: function (e) { return sefer(e.readings[e.readings.length - 1].name); }, pre: function (e) { return seferName(e.readings[e.readings.length - 1].name); } },
      { id: 'rambam1', key: function (e) { return sefer(e.reading.name); }, pre: function (e) { return seferName(e.reading.name); } },
      { id: 'mishnayomi', key: function (e) { return e.mishnaYomi[e.mishnaYomi.length - 1].k; } },
      { id: 'perekyomi', key: function (e) { return e.k; } },
      { id: '929', key: function (e) { return e.reading.book; } },
      { id: 'nachyomi', key: function (e) { return e.k; } },
      { id: 'yerushalmi-vilna', key: function (e) { return e.daf.name; } },
      { id: 'psalms', key: function (e, hd) { return hd.getMonth(); } },
      { id: 'chofetzchaim', key: function (e) { return e.reading.k; } }
    ];
    CYC.forEach(function (c) { var x = T.cyc[c.id]; c.name = x[0]; c.sub = x[1]; c.fresh = x[2]; });
    // ברמב"ם, "התחלה חדשה" היא ספר חדש (14 ספרים), לא כל הלכות: לפי רשימת ספריא ב-limudim-data.js
    var SEFER = T.sefer;
    var RB = {};
    if (window.LIMUD_EN && window.LIMUD_EN.rambam) window.LIMUD_EN.rambam.forEach(function (en, i) { RB[en.replace('Mishneh Torah, ', '').toLowerCase()] = window.LIMUD_BOOKS.rambam[i][2]; });
    function sefer(name) { return RB[String(name).toLowerCase()] || name; }
    function seferName(name) { if (/Transmission of the Oral Law/i.test(name)) return T.newRambam; var k = RB[String(name).toLowerCase()]; return k ? SEFER[k] : ''; }
    var st = load(KEY, { sel: ['dafyomi', 'rambam3'], since: {}, done: {}, time: '07:00' });
    var t = today();
    st.sel.forEach(function (id) { if (!st.since[id]) st.since[id] = t; });
    save(KEY, st);
    var H = null, DL = null;
    var box = $('ol-app');
    box.innerHTML = '<p class="note">' + T.loading + '</p>';
    Promise.all([
      import('/assets/vendor/hebcal/hebcal_hdate0-23-1.js'),
      import('/assets/vendor/hebcal/hebcal_learning6-13-1.js')
    ]).then(function (m) {
      H = m[0];
      return import('/assets/vendor/hebcal/hebcal_core6-14-7_dist_esm_DailyLearning.js');
    }).then(function (m) { DL = m.DailyLearning; render(); }).catch(function () {
      box.innerHTML = '<p class="status">' + T.loadFail + '</p>';
    });

    function cyc(id) { return CYC.filter(function (c) { return c.id === id; })[0]; }
    function hd(dateStr) { return new H.HDate(parse(dateStr)); }
    function ev(id, dateStr) { try { return DL.lookup(id, hd(dateStr)); } catch (e) { return null; } }
    function heb(dateStr) { var x = hd(dateStr); if (FOREIGN) return x.getDate() + ' ' + x.getMonthName() + ' ' + x.getFullYear(); return x.renderGematriya(true).replace(/[֑-ׇ]/g, ''); }
    function noYear(s) { return s.replace(FOREIGN ? / \d{4}$/ : / ת[^ ]*$/, ''); }
    function txt(e) {
      if (FOREIGN) return e.render('en').replace(/^Daf Yomi:\s*/, '').replace(/\s*\(\d+\)\s*$/, '');
      var s = e.render('he').replace(/[֑-ֽֿ-ׇ]/g, '').replace(/^דף יומי:\s*/, '').replace(/\s*\(\d+\)\s*$/, '');
      return s.replace(/\d+/g, function (n) { return H.gematriya(+n).replace(/[׳״]/g, ''); });
    }
    function full(c, e) { var p = c.pre ? c.pre(e) : ''; return (p ? p + ', ' : '') + txt(e); }
    function isFresh(c, dateStr) {
      var e = ev(c.id, dateStr), y = ev(c.id, ymd(addDays(parse(dateStr), -1)));
      if (!e || !y) return false;
      try { return c.key(e, hd(dateStr)) !== c.key(y, hd(ymd(addDays(parse(dateStr), -1)))); } catch (x) { return false; }
    }
    function nextFresh(c, from, max) {
      var out = [];
      for (var i = 0; i < 420 && out.length < max; i++) { var d = ymd(addDays(parse(from), i)); if (isFresh(c, d)) out.push(d); }
      return out;
    }
    function behind(id) {
      var n = 0, since = st.since[id] || t, done = st.done[id] || {};
      for (var d = parse(since); ymd(d) < t; d = addDays(d, 1)) if (!done[ymd(d)]) n++;
      return n;
    }
    function streak(id) {
      var done = st.done[id] || {}, n = 0, d = parse(t);
      if (!done[t]) d = addDays(d, -1);
      while (done[ymd(d)]) { n++; d = addDays(d, -1); }
      return n;
    }
    function inDays(d) { return T.inDays(daysBetween(t, d)); }

    function render() {
      var chips = CYC.map(function (c) { return '<button type="button" data-cyc="' + c.id + '" aria-pressed="' + (st.sel.indexOf(c.id) >= 0) + '">' + c.name + '</button>'; }).join('');
      var fresh = [];
      st.sel.forEach(function (id) {
        var c = cyc(id);
        [t, ymd(addDays(parse(t), 1))].forEach(function (d) { if (isFresh(c, d)) { var e = ev(id, d); fresh.push({ c: c, d: d, e: e }); } });
      });
      var html = '<div class="today-heb">' + T.today(esc(heb(t)), dayLabel(t)) + '</div>';
      if (fresh.length) html += fresh.map(function (f) {
        return '<div class="fresh">🌱 <b>' + T.freshTitle(f.d === t, f.c) + ': ' + esc(full(f.c, f.e)) + '.</b><br>' + T.freshText +
          (behind(f.c.id) ? '<br><button class="btn btn-gold btn-sm" type="button" data-reset="' + f.c.id + '" data-from="' + f.d + '" style="margin-top:.5rem">' + T.cleanFrom(f.d === t) + '</button>' : '') + '</div>';
      }).join('');
      html += st.sel.map(function (id) {
        var c = cyc(id), e = ev(id, t); if (!e) return '';
        var done = (st.done[id] || {})[t], b = behind(id), sk = streak(id), nf = nextFresh(c, ymd(addDays(parse(t), 1)), 1)[0], url = e.url ? e.url() : '';
        var sef = /sefaria\.org/.test(url);
        return '<div class="ol-card' + (done ? ' is-done' : '') + '"><div class="ol-h"><b>' + c.name + '</b><span class="pill">' + c.sub + '</span></div>' +
          '<div class="ol-today">' + esc(txt(e)) + '</div>' +
          '<div class="btns"><label class="checks" style="display:flex"><input type="checkbox" data-done="' + id + '"' + (done ? ' checked' : '') + '> <span>' + T.learned + '</span></label>' +
          (sef ? '<button class="btn btn-gold btn-sm" type="button" data-text="' + id + '">' + T.textHere + '</button>' : '') + (url ? '<a class="btn btn-line btn-sm" href="' + esc(FOREIGN ? url : url.replace('lang=bi', 'lang=he')) + '" target="_blank" rel="noopener">' + (sef ? T.sefaria : T.read) + '</a>' : '') + '</div>' +
          '<div class="ol-meta">' + (sk ? T.streak(sk) : '') + (nf ? T.next(c, inDays(nf), esc(noYear(heb(nf))), esc(full(c, ev(id, nf)))) : '') + '</div>' +
          (b ? '<div class="ol-back">' + T.behind(b, c, nf ? inDays(nf) : '') +
            '<br><button class="linkish" type="button" data-reset="' + id + '" data-from="' + t + '">' + T.resetNow + '</button></div>' : '') +
          '<div class="ol-text" id="ol-text-' + id + '" hidden></div></div>';
      }).join('') || '<p class="note">' + T.none + '</p>';
      html += '<div class="panel"><h3>' + T.pickHead + '</h3><p class="note">' + T.pickNote + '</p><div class="modes" style="justify-content:flex-start">' + chips + '</div></div>';
      var up = [];
      st.sel.forEach(function (id) { var c = cyc(id); nextFresh(c, ymd(addDays(parse(t), 1)), 3).forEach(function (d) { up.push({ d: d, c: c }); }); });
      up.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      if (up.length) html += '<div class="panel"><h3>' + T.upHead + '</h3><p class="note">' + T.upNote + '</p><table class="plan"><tbody>' +
        up.slice(0, 10).map(function (u) { return '<tr><td class="d">' + dayLabel(u.d) + '<br><small>' + esc(noYear(heb(u.d))) + '</small></td><td><b>' + u.c.name + '</b><br>' + esc(full(u.c, ev(u.c.id, u.d))) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      html += '<div class="panel"><h3>' + T.remHead + '</h3><div class="row2"><div class="field"><label for="ol-time">' + T.time + '</label><input id="ol-time" type="time" value="' + (st.time || '07:00') + '"></div></div>' +
        '<div class="btns"><button class="btn btn-gold btn-sm" type="button" id="ol-ics-fresh">' + T.icsFresh + '</button><button class="btn btn-line btn-sm" type="button" id="ol-ics-daily">' + T.icsDaily + '</button></div>' +
        '<p class="note">' + T.icsNote + '</p><p class="ios-tip" id="ol-tip" hidden>' + T.icsTip + '</p></div>';
      box.innerHTML = html;
    }

    function showText(id) {
      var e = ev(id, t), el = $('ol-text-' + id); if (!e || !el) return;
      var m = (e.url() || '').match(/sefaria\.org\/([^?]+)/); if (!m) return;
      var ref = decodeURIComponent(m[1]).replace(/_/g, ' '), refs = [ref];
      if (/\d+a$/.test(ref)) refs.push(ref.replace(/a$/, 'b'));
      el.hidden = false; el.innerHTML = '<p class="note">' + T.textLoading + '</p>';
      Promise.all(refs.map(function (r) {
        return fetch('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(r) + '?version=hebrew').then(function (x) { return x.ok ? x.json() : null; }).catch(function () { return null; });
      })).then(function (res) {
        var flat = function (a) { return Array.isArray(a) ? a.reduce(function (o, x) { return o.concat(flat(x)); }, []) : [a]; };
        var html = res.map(function (d, i) {
          if (!d || !d.versions || !d.versions.length) return '<p class="note">' + T.textFail + '</p>';
          return (refs.length > 1 ? '<h3>' + T.side[i ? 1 : 0] + '</h3>' : '') + '<div lang="he" dir="rtl">' + flat(d.versions[0].text).map(function (h) { var x = document.createElement('div'); x.innerHTML = String(h || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<i class="footnote"[^>]*>.*?<\/i>/g, ''); return x.textContent.trim(); }).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
        }).join('');
        el.innerHTML = '<div class="txt-body">' + html + '<p class="note">' + T.textCredit + '</p></div>';
        used('olami', { action: 'text', cycle: id });
      });
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cyc]');
      if (b) {
        var id = b.dataset.cyc, i = st.sel.indexOf(id);
        if (i >= 0) st.sel.splice(i, 1); else { st.sel.push(id); st.since[id] = t; used('olami', { action: 'add', cycle: id }); }
        save(KEY, st); render(); return;
      }
      var r = e.target.closest('[data-reset]');
      if (r) { st.since[r.dataset.reset] = r.dataset.from; save(KEY, st); render(); used('olami', { action: 'fresh_start', cycle: r.dataset.reset }); return; }
      var x = e.target.closest('[data-text]'); if (x) { showText(x.dataset.text); return; }
      if (e.target.id === 'ol-ics-fresh' || e.target.id === 'ol-ics-daily') {
        var time = ($('ol-time') && $('ol-time').value) || '07:00'; st.time = time; save(KEY, st);
        var evs = [];
        if (e.target.id === 'ol-ics-fresh') {
          st.sel.forEach(function (id) {
            var c = cyc(id);
            nextFresh(c, t, 40).forEach(function (d) {
              if (daysBetween(t, d) > 366) return;
              evs.push({ date: d, time: time, mins: 30, alarm: 720, title: T.evFresh(c, full(c, ev(id, d))), desc: T.freshText + '\n' + PAGE });
            });
          });
          evs.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          icsDownload('matchilim-mechadash.ics', T.calFresh, evs);
        } else {
          for (var k = 0; k < 31; k++) {
            var d = ymd(addDays(parse(t), k));
            var lines = st.sel.map(function (id) { var q = ev(id, d); return q ? cyc(id).name + ': ' + txt(q) : ''; }).filter(Boolean);
            if (lines.length) evs.push({ date: d, time: time, mins: 20, alarm: 0, title: '📖 ' + lines.join(' · '), desc: lines.join('\n') + '\n' + PAGE });
          }
          icsDownload('limud-olami.ics', T.calDaily, evs);
        }
        $('ol-tip').hidden = false; used('olami', { action: 'ics', kind: e.target.id, n: evs.length });
      }
    });
    box.addEventListener('change', function (e) {
      var id = e.target.dataset && e.target.dataset.done; if (!id) return;
      st.done[id] = st.done[id] || {};
      if (e.target.checked) st.done[id][t] = 1; else delete st.done[id][t];
      save(KEY, st); render(); if (e.target.checked) used('olami', { action: 'done', cycle: id });
    });
  }

  if ($('ol-app')) olami();
  if ($('fc-deck')) flashcards();
  if ($('mv-form')) examPlanner();
  if ($('tm-clock')) studyTimer();
  if ($('ly-form')) dailyLearning();
})();
