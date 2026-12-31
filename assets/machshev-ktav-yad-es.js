// פענוח כתב יד (/kelim/machshev/ktav-yad/): הדף לא שולח כלום. מעתיקים בקשה ל-claude.ai, מדביקים את התשובה ומורידים Word.
// מדידה: window.toolUsed – open / paste / word / copy, פעם אחת לכל פעולה בביקור. בלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ky-open')) return;
  var done = {};
  var KIND = {
    auto: 'La página está escrita a mano en hebreo.',
    cursive: 'La página está en letra hebrea cotidiana manuscrita (cursiva actual).',
    rashi: 'La página está en letra rashí o sefaradí. Observe las diferencias en esta letra entre mem final y samej, entre dálet y reish, y la letra alef.',
    torah: 'La página contiene jidushim (ideas originales) de Torá manuscritos: hebreo y arameo, abreviaturas y referencias a fuentes. No complete un versículo ni una cita de memoria; copie solo lo escrito.'
  };
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('machshev_ktav_yad', { action: x }); }
  function msg(id, t, warn) { var m = $(id); m.textContent = t; m.className = 'ky-msg' + (warn ? ' warn' : ''); }
  function prompt() {
    var kind = document.querySelector('input[name=ky-script]:checked').value;
    var first = $('ky-first').value.trim();
    return 'Transcriba exactamente la escritura de la imagen que adjunté. ' + KIND[kind] + '\n' +
      'Reglas:\n' +
      '1. Copie lo escrito letra por letra. No corrija la ortografía, no mejore la redacción y no desarrolle las abreviaturas.\n' +
      '2. Mantenga los saltos de línea y de párrafo tal como están en la página.\n' +
      '3. No adivine: para una palabra que no se pueda leer, escriba [?]. Para una palabra dudosa, escríbala seguida inmediatamente de [?].\n' +
      '4. Omita las palabras tachadas, y coloque en su lugar los agregados que estén entre líneas o en los márgenes.\n' +
      '5. Devuelva solo la transcripción, sin introducción, sin notas y sin formato.' +
      (first ? '\nLa primera línea de la página es exactamente: "' + first + '". Aprenda de ella cómo el autor forma las letras.' : '');
  }
  function show() { $('ky-prompt').value = prompt(); }
  // הקישור נפתח כרגיל (בלי חוסם חלונות); ההעתקה נעשית באותה לחיצה.
  $('ky-open').addEventListener('click', function () {
    var text = prompt(); used('open');
    var fail = function () { var a = $('ky-prompt'); a.closest('details').open = true; a.focus(); a.select(); msg('ky-msg1', 'Se bloqueó la copia. Copie la solicitud del cuadro de abajo.', true); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { msg('ky-msg1', 'La solicitud se copió. Péguela en Claude junto con la foto.'); }, fail);
  });
  // ניקוי עיצוב Markdown שמגיע לפעמים בתשובה
  function clean(t) {
    return t.replace(/\r\n?/g, '\n').replace(/^```.*$/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6} /gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function marks() { return ($('ky-text').value.match(/\[\?\]/g) || []).length; }
  function sync() {
    var has = !!$('ky-text').value.trim(), n = marks();
    $('ky-word').disabled = !has; $('ky-copy').disabled = !has; $('ky-next').disabled = !n;
    msg('ky-msg', !has ? '' : n ? 'Marcas [?] para revisar contra el original: ' + n : 'Sin marcas [?]. Igual conviene comparar con el original.', !!n);
  }
  function add(t) {
    var a = $('ky-text'), c = clean(t || '');
    if (!c) return;
    a.value = a.value.trim() ? a.value.trim() + '\n\n' + c : c;
    used('paste'); sync();
  }
  $('ky-paste').addEventListener('click', function () {
    var manual = function () { $('ky-text').focus(); msg('ky-msg', 'Mantenga presionado el cuadro y elija "Pegar" (en computadora: Ctrl+V).', true); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
    navigator.clipboard.readText().then(function (t) {
      if (t.replace(/\r/g, '').trim() === prompt()) return msg('ky-msg', 'El portapapeles todavía tiene la solicitud. Copie la respuesta en Claude y regrese aquí.', true);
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
    var a = document.createElement('a'); a.href = URL.createObjectURL(window.kelimDocx(blocks, { rtl: true })); a.download = 'Transcripción de manuscrito.docx';
    document.body.appendChild(a); a.click(); a.remove(); used('word');
  });
  $('ky-copy').addEventListener('click', function () { navigator.clipboard.writeText($('ky-text').value).then(function () { msg('ky-msg', 'Copiado.'); used('copy'); }); });
  [].forEach.call(document.querySelectorAll('input[name=ky-script]'), function (r) { r.addEventListener('change', show); });
  $('ky-first').addEventListener('input', show);
  show();
})();
