// פענוח כתב יד (/kelim/machshev/ktav-yad/): הדף לא שולח כלום. מעתיקים בקשה ל-claude.ai, מדביקים את התשובה ומורידים Word.
// מדידה: window.toolUsed – open / paste / word / copy, פעם אחת לכל פעולה בביקור. בלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ky-open')) return;
  var done = {};
  var KIND = {
    auto: 'בדף כתב יד בעברית.',
    cursive: 'בדף כתב יד עברי רגיל (כתב מחובר של ימינו).',
    rashi: 'בדף כתב רש"י או כתב ספרדי. שים לב להבדלים בין ם לס, בין ד לר ובין האות א בכתב הזה.',
    torah: 'בדף חידושי תורה בכתב יד: לשון הקודש וארמית, ראשי תיבות ומראי מקומות. אל תשלים פסוק או מאמר מהזיכרון, העתק רק את מה שכתוב.'
  };
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('machshev_ktav_yad', { action: x }); }
  function msg(id, t, warn) { var m = $(id); m.textContent = t; m.className = 'ky-msg' + (warn ? ' warn' : ''); }
  function prompt() {
    var kind = document.querySelector('input[name=ky-script]:checked').value;
    var first = $('ky-first').value.trim();
    return 'תמלל בדיוק את כתב היד שבתמונה שצירפתי. ' + KIND[kind] + '\n' +
      'כללים:\n' +
      '1. להעתיק אות באות את מה שכתוב. לא לתקן כתיב, לא לשפר ניסוח ולא לפתוח ראשי תיבות.\n' +
      '2. לשמור על חלוקת השורות והפסקאות כמו בדף.\n' +
      '3. לא לנחש: מילה שאי אפשר לקרוא – לכתוב [?]. מילה שיש בה ספק – לכתוב אותה ומיד אחריה [?].\n' +
      '4. לדלג על מילים מחוקות, ולהכניס תוספות שבין השורות או בשוליים למקומן.\n' +
      '5. להחזיר רק את התמלול, בלי הקדמה, בלי הערות ובלי עיצוב.' +
      (first ? '\nהשורה הראשונה בדף היא בדיוק: "' + first + '". למד ממנה איך הכותב מצייר את האותיות.' : '');
  }
  function show() { $('ky-prompt').value = prompt(); }
  // הקישור נפתח כרגיל (בלי חוסם חלונות); ההעתקה נעשית באותה לחיצה.
  $('ky-open').addEventListener('click', function () {
    var text = prompt(); used('open');
    var fail = function () { var a = $('ky-prompt'); a.closest('details').open = true; a.focus(); a.select(); msg('ky-msg1', 'ההעתקה נחסמה. העתיקו את הבקשה מהתיבה למטה.', true); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { msg('ky-msg1', 'הבקשה הועתקה. מדביקים אותה ב-Claude יחד עם הצילום.'); }, fail);
  });
  // ניקוי עיצוב Markdown שמגיע לפעמים בתשובה
  function clean(t) {
    return t.replace(/\r\n?/g, '\n').replace(/^```.*$/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6} /gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function marks() { return ($('ky-text').value.match(/\[\?\]/g) || []).length; }
  function sync() {
    var has = !!$('ky-text').value.trim(), n = marks();
    $('ky-word').disabled = !has; $('ky-copy').disabled = !has; $('ky-next').disabled = !n;
    msg('ky-msg', !has ? '' : n ? 'סימני [?] לבדיקה מול המקור: ' + n : 'אין סימני [?]. עדיין כדאי להשוות למקור.', !!n);
  }
  function add(t) {
    var a = $('ky-text'), c = clean(t || '');
    if (!c) return;
    a.value = a.value.trim() ? a.value.trim() + '\n\n' + c : c;
    used('paste'); sync();
  }
  $('ky-paste').addEventListener('click', function () {
    var manual = function () { $('ky-text').focus(); msg('ky-msg', 'לחצו לחיצה ארוכה בתיבה ובחרו "הדבקה" (במחשב: Ctrl+V).', true); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
    navigator.clipboard.readText().then(function (t) {
      if (t.replace(/\r/g, '').trim() === prompt()) return msg('ky-msg', 'בלוח נמצאת עדיין הבקשה. העתיקו ב-Claude את התשובה וחזרו לכאן.', true);
      if (!t.trim()) return manual();
      add(t);
    }, manual);
  });
  // הדבקה ידנית לתיבה ריקה: מנקים עיצוב. בתיבה מלאה ההדבקה הרגילה של הדפדפן.
  $('ky-text').addEventListener('paste', function (e) {
    var t = e.clipboardData && e.clipboardData.getData('text');
    if (!t || $('ky-text').value.trim()) return;
    e.preventDefault(); add(t);
  });
  $('ky-text').addEventListener('input', function () { if ($('ky-text').value.trim()) used('paste'); sync(); });
  $('ky-next').addEventListener('click', function () {
    var a = $('ky-text'), i = a.value.indexOf('[?]', a.selectionEnd);
    if (i < 0) i = a.value.indexOf('[?]');
    if (i < 0) return;
    // גלילה לסימן: מודדים את גובה הטקסט שלפניו
    var full = a.value; a.value = full.slice(0, i); a.scrollTop = a.scrollHeight; var y = a.scrollTop; a.value = full;
    a.focus(); a.setSelectionRange(i, i + 3); a.scrollTop = y;
  });
  $('ky-word').addEventListener('click', function () {
    var blocks = $('ky-text').value.split(/\n{2,}/).map(function (p) { return { t: p }; });
    var a = document.createElement('a'); a.href = URL.createObjectURL(window.kelimDocx(blocks, { rtl: true })); a.download = 'פענוח כתב יד.docx';
    document.body.appendChild(a); a.click(); a.remove(); used('word');
  });
  $('ky-copy').addEventListener('click', function () { navigator.clipboard.writeText($('ky-text').value).then(function () { msg('ky-msg', 'הועתק.'); used('copy'); }); });
  [].forEach.call(document.querySelectorAll('input[name=ky-script]'), function (r) { r.addEventListener('change', show); });
  $('ky-first').addEventListener('input', show);
  show();
})();
