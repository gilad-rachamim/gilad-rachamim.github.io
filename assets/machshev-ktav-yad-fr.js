// פענוח כתב יד (/kelim/machshev/ktav-yad/): הדף לא שולח כלום. מעתיקים בקשה ל-claude.ai, מדביקים את התשובה ומורידים Word.
// מדידה: window.toolUsed – open / paste / word / copy, פעם אחת לכל פעולה בביקור. בלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ky-open')) return;
  var done = {};
  var KIND = {
    auto: 'La page est manuscrite en hébreu.',
    cursive: 'La page est écrite dans une écriture manuscrite hébraïque courante (cursive actuelle).',
    rashi: 'La page est écrite en script rachi ou en script séfarade. Remarquez les différences dans ce script entre mem final et samekh, entre daleth et resh, et la lettre alef.',
    torah: 'La page contient des novelles talmudiques manuscrites : hébreu et araméen, abréviations et références aux sources. Ne complétez pas un verset ou une citation de mémoire ; copiez uniquement ce qui est écrit.'
  };
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('machshev_ktav_yad', { action: x }); }
  function msg(id, t, warn) { var m = $(id); m.textContent = t; m.className = 'ky-msg' + (warn ? ' warn' : ''); }
  function prompt() {
    var kind = document.querySelector('input[name=ky-script]:checked').value;
    var first = $('ky-first').value.trim();
    return 'Transcrivez exactement l\'écriture manuscrite de l\'image jointe. ' + KIND[kind] + '\n' +
      'Règles :\n' +
      '1. Copiez ce qui est écrit lettre pour lettre. Ne corrigez pas l\'orthographe, n\'améliorez pas la formulation et ne développez pas les abréviations.\n' +
      '2. Conservez les sauts de ligne et de paragraphe tels qu\'ils sont sur la page.\n' +
      '3. Ne devinez pas : pour un mot illisible, écrivez [?]. Pour un mot douteux, écrivez-le suivi immédiatement de [?].\n' +
      '4. Omettez les mots barrés, et placez les ajouts entre les lignes ou dans les marges à leur emplacement.\n' +
      '5. Renvoyez uniquement la transcription, sans introduction, sans notes et sans mise en forme.' +
      (first ? '\nLa première ligne de la page est exactement : « ' + first + ' ». Inspirez-vous-en pour voir comment le scripteur forme les lettres.' : '');
  }
  function show() { $('ky-prompt').value = prompt(); }
  // הקישור נפתח כרגיל (בלי חוסם חלונות); ההעתקה נעשית באותה לחיצה.
  $('ky-open').addEventListener('click', function () {
    var text = prompt(); used('open');
    var fail = function () { var a = $('ky-prompt'); a.closest('details').open = true; a.focus(); a.select(); msg('ky-msg1', 'La copie a été bloquée. Copiez la demande depuis la case ci-dessous.', true); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { msg('ky-msg1', 'La demande a été copiée. Collez-la dans Claude avec la photo.'); }, fail);
  });
  // ניקוי עיצוב Markdown שמגיע לפעמים בתשובה
  function clean(t) {
    return t.replace(/\r\n?/g, '\n').replace(/^```.*$/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6} /gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function marks() { return ($('ky-text').value.match(/\[\?\]/g) || []).length; }
  function sync() {
    var has = !!$('ky-text').value.trim(), n = marks();
    $('ky-word').disabled = !has; $('ky-copy').disabled = !has; $('ky-next').disabled = !n;
    msg('ky-msg', !has ? '' : n ? 'Marques [?] à vérifier sur l\'original : ' + n : 'Aucune marque [?]. Il est tout de même bon de comparer avec l\'original.', !!n);
  }
  function add(t) {
    var a = $('ky-text'), c = clean(t || '');
    if (!c) return;
    a.value = a.value.trim() ? a.value.trim() + '\n\n' + c : c;
    used('paste'); sync();
  }
  $('ky-paste').addEventListener('click', function () {
    var manual = function () { $('ky-text').focus(); msg('ky-msg', 'Appuyez longuement sur la case et choisissez « Coller » (sur ordinateur : Ctrl+V).', true); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
    navigator.clipboard.readText().then(function (t) {
      if (t.replace(/\r/g, '').trim() === prompt()) return msg('ky-msg', 'Le presse-papiers contient toujours la demande. Copiez la réponse dans Claude et revenez ici.', true);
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
    var a = document.createElement('a'); a.href = URL.createObjectURL(window.kelimDocx(blocks, { rtl: true })); a.download = 'Transcription manuscrite.docx';
    document.body.appendChild(a); a.click(); a.remove(); used('word');
  });
  $('ky-copy').addEventListener('click', function () { navigator.clipboard.writeText($('ky-text').value).then(function () { msg('ky-msg', 'Copié.'); used('copy'); }); });
  [].forEach.call(document.querySelectorAll('input[name=ky-script]'), function (r) { r.addEventListener('change', show); });
  $('ky-first').addEventListener('input', show);
  show();
})();
