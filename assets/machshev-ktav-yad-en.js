// פענוח כתב יד (/kelim/machshev/ktav-yad/): הדף לא שולח כלום. מעתיקים בקשה ל-claude.ai, מדביקים את התשובה ומורידים Word.
// מדידה: window.toolUsed – open / paste / word / copy, פעם אחת לכל פעולה בביקור. בלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ky-open')) return;
  var done = {};
  var KIND = {
    auto: 'The page is handwritten in Hebrew.',
    cursive: 'The page is in ordinary Hebrew handwriting (present-day cursive).',
    rashi: 'The page is in Rashi script or Sephardic script. Note the differences in this script between final mem and samekh, between dalet and resh, and the letter alef.',
    torah: 'The page contains handwritten Torah novellae: Hebrew and Aramaic, abbreviations and source references. Don\'t complete a verse or quotation from memory; copy only what is written.'
  };
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('machshev_ktav_yad', { action: x }); }
  function msg(id, t, warn) { var m = $(id); m.textContent = t; m.className = 'ky-msg' + (warn ? ' warn' : ''); }
  function prompt() {
    var kind = document.querySelector('input[name=ky-script]:checked').value;
    var first = $('ky-first').value.trim();
    return 'Transcribe exactly the handwriting in the image I attached. ' + KIND[kind] + '\n' +
      'Rules:\n' +
      '1. Copy what is written letter for letter. Don\'t correct spelling, don\'t improve wording and don\'t expand abbreviations.\n' +
      '2. Keep the line and paragraph breaks as they are on the page.\n' +
      '3. Don\'t guess: for a word that can\'t be read, write [?]. For a doubtful word, write it followed immediately by [?].\n' +
      '4. Skip crossed-out words, and put additions from between the lines or in the margins in their place.\n' +
      '5. Return only the transcription, with no introduction, no notes and no formatting.' +
      (first ? '\nThe first line on the page is exactly: "' + first + '". Learn from it how the writer forms the letters.' : '');
  }
  function show() { $('ky-prompt').value = prompt(); }
  // הקישור נפתח כרגיל (בלי חוסם חלונות); ההעתקה נעשית באותה לחיצה.
  $('ky-open').addEventListener('click', function () {
    var text = prompt(); used('open');
    var fail = function () { var a = $('ky-prompt'); a.closest('details').open = true; a.focus(); a.select(); msg('ky-msg1', 'Copying was blocked. Copy the request from the box below.', true); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { msg('ky-msg1', 'The request was copied. Paste it into Claude along with the photo.'); }, fail);
  });
  // ניקוי עיצוב Markdown שמגיע לפעמים בתשובה
  function clean(t) {
    return t.replace(/\r\n?/g, '\n').replace(/^```.*$/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6} /gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function marks() { return ($('ky-text').value.match(/\[\?\]/g) || []).length; }
  function sync() {
    var has = !!$('ky-text').value.trim(), n = marks();
    $('ky-word').disabled = !has; $('ky-copy').disabled = !has; $('ky-next').disabled = !n;
    msg('ky-msg', !has ? '' : n ? '[?] marks to check against the original: ' + n : 'No [?] marks. It\'s still a good idea to compare with the original.', !!n);
  }
  function add(t) {
    var a = $('ky-text'), c = clean(t || '');
    if (!c) return;
    a.value = a.value.trim() ? a.value.trim() + '\n\n' + c : c;
    used('paste'); sync();
  }
  $('ky-paste').addEventListener('click', function () {
    var manual = function () { $('ky-text').focus(); msg('ky-msg', 'Long-press the box and choose "Paste" (on a computer: Ctrl+V).', true); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
    navigator.clipboard.readText().then(function (t) {
      if (t.replace(/\r/g, '').trim() === prompt()) return msg('ky-msg', 'The clipboard still holds the request. Copy the answer in Claude and come back here.', true);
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
    var a = document.createElement('a'); a.href = URL.createObjectURL(window.kelimDocx(blocks, { rtl: true })); a.download = 'Handwriting transcription.docx';
    document.body.appendChild(a); a.click(); a.remove(); used('word');
  });
  $('ky-copy').addEventListener('click', function () { navigator.clipboard.writeText($('ky-text').value).then(function () { msg('ky-msg', 'Copied.'); used('copy'); }); });
  [].forEach.call(document.querySelectorAll('input[name=ky-script]'), function (r) { r.addEventListener('change', show); });
  $('ky-first').addEventListener('input', show);
  show();
})();
