// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'מבוגרים / צוות מקצועי', kids: 'ילדים בבית ספר יסודי', teens: 'נוער / חטיבה ותיכון', gan: 'גיל הרך / גן', students: 'סטודנטים' };
  var KIND = { know: 'ידע והבנה', skill: 'מיומנות מעשית', soft: 'מיומנויות רכות', mix: 'משולב' };
  var EX = null, cur = null, busy = false;

  function used(how, x) { try { if (window.toolUsed) { var d = { how: how }; for (var k in x || {}) d[k] = x[k]; window.toolUsed('maarach_shiur', d); } } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function input() {
    return {
      topic: $('ms-topic').value.trim(), aud: $('ms-aud').value, audText: $('ms-audtext').value.trim(),
      kind: $('ms-kind').value, minutes: +$('ms-min').value || 45, count: +$('ms-count').value || 1, notes: $('ms-notes').value.trim()
    };
  }
  function setInput(i) {
    $('ms-topic').value = i.topic || ''; $('ms-aud').value = i.aud || 'kids'; $('ms-audtext').value = i.audText || '';
    $('ms-kind').value = i.kind || 'know'; $('ms-min').value = String(i.minutes || 45); $('ms-count').value = String(i.count || 1);
    $('ms-notes').value = i.notes || '';
  }

  // ---------- שלד מקומי ----------
  function split(total, parts) { // parts: [[name, weight], ...] -> דקות שלמות שסכומן total
    var w = parts.reduce(function (a, p) { return a + p[1]; }, 0), out = [], used = 0;
    parts.forEach(function (p, i) { var m = i === parts.length - 1 ? total - used : Math.max(2, Math.round(total * p[1] / w)); used += m; out.push([p[0], m, p[2]]); });
    return out;
  }
  function stepsFor(i, n, last) {
    var t = i.topic || 'הנושא', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['פתיחה', 1, adult ? 'שאלה מהניסיון של הלומדים על ' + t + ': איפה נתקלתם בזה? כותבים את התשובות על הלוח.' : 'פתיחה מעוררת סקרנות: תמונה, חפץ או שאלה מפתיעה על ' + t + '.'],
             ['הקנייה', 2.2, 'הסבר קצר וברור של ' + t + ', עם דוגמה אחת מלאה. בודקים הבנה בשאלה אחרי כל רעיון.'],
             ['תרגול', 2.4, adult ? 'עבודה בזוגות על מקרה אמיתי מהעבודה, ואז הצגה קצרה.' : 'תרגול בזוגות או בקבוצות, מהקל אל הקשה. המורה עובר/ת בין הקבוצות.'],
             ['דיון ועיבוד', 1.2, 'מה גילינו? איפה טעינו ולמה? מה הכלל שאפשר לנסח?'],
             ['סיכום ובדיקת הבנה', 1, 'שלוש נקודות לסיכום, ושאלה אחת שכל לומד עונה עליה לבד (כרטיס יציאה).']],
      skill: [['פתיחה ובטיחות', 1, 'מה נלמד היום ולמה זה חשוב בשטח. תדריך בטיחות קצר לפי נוהלי הארגון.'],
              ['הדגמה', 1.6, 'המדריך/ה מדגים/ה את ' + t + ' צעד אחרי צעד, פעם בקצב רגיל ופעם לאט עם הסבר.'],
              ['ביצוע מודרך', 2.4, 'כל לומד מבצע עם ליווי צמוד. עוצרים ומתקנים מיד.'],
              ['ביצוע עצמאי', 2, 'תרגול לבד או בצוות, בתרחיש שמתקרב למציאות.'],
              ['תחקיר', 1.3, 'מה קרה? למה? מה עבד ומה משפרים בפעם הבאה?'],
              ['סיכום', 0.7, 'הנקודות החשובות, ומה מתרגלים עד המפגש הבא.']],
      soft: [['פתיחה', 1, 'שאלה אישית: ספרו על פעם ש' + t + ' הצליח או לא הצליח לכם.'],
             ['רעיון מרכזי', 1.4, 'מודל קצר ופשוט (3–4 עקרונות) עם דוגמה.'],
             ['תרחיש / משחק תפקידים', 2.6, 'בשלשות: אחד משחק, אחד מגיב, אחד צופה ונותן משוב. מחליפים תפקידים.'],
             ['עיבוד', 1.6, 'מה היה קשה? מה עבד? מה הייתם עושים אחרת?'],
             ['סיכום ויישום', 1, 'כל משתתף כותב דבר אחד שיעשה כבר השבוע.']],
      mix: [['פתיחה', 1, young ? 'מפגש במעגל: שיר, חפץ מסתורי או תמונה על ' + t + '.' : 'שאלה מעוררת סקרנות על ' + t + '.'],
            ['הסבר והמחשה', 1.6, young ? 'סיפור או המחשה בחפצים אמיתיים.' : 'הסבר קצר עם דוגמה והמחשה.'],
            ['פעילות', 2.4, young ? 'פעילות תנועה, יצירה או משחק בתחנות.' : 'פעילות בקבוצות: משימה מעשית קצרה.'],
            ['שיחה', 1, 'מה עשינו? מה למדנו? מה הכי אהבנו?'],
            ['סיכום', 0.8, young ? 'שיר או משפט סיכום שכולם חוזרים עליו יחד.' : 'סיכום בשלוש נקודות ובדיקת הבנה קצרה.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['סיכום הנושא כולו', 1.2, 'חזרה על כל המפגשים, ומשימה קצרה שבודקת את כל הנושא.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' במפגש ' + (n === 1 ? '' : 'הזה') + ' – חלק ממסלול של כמה מפגשים.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'הנושא', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['הלומד יבצע את ' + t + ' לפי הסדר הנכון', 'הלומד יזהה טעויות נפוצות ויתקן אותן', 'הלומד יסביר למה כל שלב חשוב']
        : i.kind === 'soft' ? ['הלומד יזהה מה עובד ומה לא ב' + t, 'הלומד יתרגל את המיומנות בתרחיש', 'הלומד יבחר צעד אחד ליישום']
        : ['הלומד יסביר במילים שלו את ' + t, 'הלומד ייתן דוגמה משלו', 'הלומד יפתור משימה קצרה בנושא לבד'];
      S.push({ title: i.count > 1 ? 'מפגש ' + n + ' מתוך ' + i.count + ': ' + t : t, goals: goals, check: 'שאלת סיכום שכל לומד עונה לבד, או משימה קצרה בסוף.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'מערך שיעור: ' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['זה שלד מהיר. לחצו "✨ למלא תוכן מלא" כדי לקבל דוגמאות, שאלות ותרגילים אמיתיים בנושא.'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">קהל: ' + esc(d.audience || AUD[i.aud]) + ' · סוג: ' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'מפגשים' : 'מפגש') + ' של ' + i.minutes + ' דקות</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">מטרות אופרטיביות</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">זמן</th><th scope="col">שלב</th><th scope="col">מה עושים</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' דק׳</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">עזרים: ' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>בדיקת הבנה:</b> ' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>דף סיכום ללומדים</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>הערות למנחה:</b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">נבנה בחינם ב-hakelim.com/limudim/maarach-shiur</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'אני ' + (i.aud === 'adults' ? 'מדריך/ה של ' : 'מורה של ') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'בנה/בני לי מערך ' + (i.count > 1 ? 'של ' + i.count + ' מפגשים, כל אחד ' : 'שיעור של ') + i.minutes + ' דקות, בנושא: ' + (i.topic || '[נושא]') + '.\n' +
      'סוג הלמידה: ' + KIND[i.kind] + '.\n' +
      'בכל מפגש: 2–4 מטרות אופרטיביות, טבלת זמנים (פתיחה, הקנייה או הדגמה, תרגול, דיון, סיכום), מה המנחה עושה ומה הלומדים עושים, שאלות לדיון, ובדיקת הבנה בסוף.\n' +
      'בסוף: דף סיכום ללומדים של 5 נקודות.' + (i.notes ? '\nהערות: ' + i.notes : '') + '\nכתוב/כתבי בעברית פשוטה.';
  }

  function docHtml() {
    var css = 'body{font-family:Arial,sans-serif;direction:rtl}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;vertical-align:top;text-align:right}h2{color:#1d3557}';
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>' + css + '</style></head><body dir="rtl">' + $('ms-doc').innerHTML + '</body></html>';
  }
  function download(name, html) {
    var b = new Blob(['﻿' + html], { type: 'application/msword' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function templateHtml() {
    var rows = ['פתיחה', 'הקנייה / הדגמה', 'תרגול / פעילות', 'דיון ועיבוד', 'סיכום ובדיקת הבנה'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:rtl}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:right;vertical-align:top}</style></head><body dir="rtl">' +
      '<h2>תבנית מערך שיעור</h2><p>נושא: ____________________ &nbsp; קהל: ______________ &nbsp; משך: ______ דקות &nbsp; תאריך: ________</p>' +
      '<p><b>מטרות אופרטיביות</b> (הלומד יוכל ל...):</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>עזרים וחומרים:</b> ________________________________</p>' +
      '<table><tr><th>זמן</th><th>שלב</th><th>מה עושים (מנחה ולומדים)</th><th>עזרים</th></tr>' + rows + '</table>' +
      '<p><b>בדיקת הבנה:</b> ________________________________</p><p><b>רפלקציה אחרי השיעור:</b> מה עבד? מה לשפר?</p>' +
      '<p style="color:#777;font-size:11px">התבנית מ-hakelim.com/limudim/maarach-shiur – בחינם, בלי הרשמה</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'כתבו קודם נושא.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ כותב את המערך המלא... ' + Math.round((Date.now() - t0) / 1000) + ' שניות (בדרך כלל עד דקה וחצי)'; }, 1000);
    $('ms-st').textContent = '✨ כותב את המערך המלא...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('המכסה היומית נגמרה. השלד נשאר כאן, ומחר אפשר למלא שוב.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('השרת עמוס כרגע. נסו שוב בעוד דקה, או העתיקו את הבקשה ל-Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ המערך המלא מוכן. אפשר להוריד ל-Word או להדפיס.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'לקח יותר מדי זמן. נסו שוב.' : (e && e.message && /[א-ת]/.test(e.message) ? e.message : 'משהו לא עבד. נסו שוב בעוד דקה.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'זו דוגמה מלאה. שנו את הנושא ולחצו "לבנות מערך".';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'כתבו נושא לשיעור.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'השלד מוכן. רוצים תוכן מלא? "✨ למלא תוכן מלא".';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('מערך שיעור.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('תבנית מערך שיעור.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ הועתק – מדביקים ב-Claude'; }, function () { window.prompt('להעתיק:', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
