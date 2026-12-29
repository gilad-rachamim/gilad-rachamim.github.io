// פענוח כתב יד (/kelim/machshev/ktav-yad/): הדף לא שולח כלום. מעתיקים בקשה ל-claude.ai, מדביקים את התשובה ומורידים Word.
// מדידה: window.toolUsed – open / paste / word / copy, פעם אחת לכל פעולה בביקור. בלי הטקסט.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ky-open')) return;
  var done = {};
  var KIND = {
    auto: 'На странице рукописный текст на иврите.',
    cursive: 'На странице обычный рукописный иврит (современная скоропись).',
    rashi: 'На странице шрифт Раши или сефардское письмо. Обрати внимание на различия между ם и ס, между ד и ר и на букву א в этом письме.',
    torah: 'На странице рукописные комментарии к Торе: лошон а-кодеш и арамейский, сокращения и ссылки на источники. Не дополняй стих или изречение по памяти, копируй только то, что написано.'
  };
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed('machshev_ktav_yad', { action: x }); }
  function msg(id, t, warn) { var m = $(id); m.textContent = t; m.className = 'ky-msg' + (warn ? ' warn' : ''); }
  function prompt() {
    var kind = document.querySelector('input[name=ky-script]:checked').value;
    var first = $('ky-first').value.trim();
    return 'Точно расшифруй рукописный текст на прикреплённой фотографии. ' + KIND[kind] + '\n' +
      'Правила:\n' +
      '1. Копируй написанное буква в букву. Не исправляй орфографию, не улучшай формулировки и не раскрывай сокращения.\n' +
      '2. Сохраняй деление на строки и абзацы, как на странице.\n' +
      '3. Не угадывай: слово, которое нельзя прочитать, обозначь [?]. Слово, в котором есть сомнение, напиши и сразу после него поставь [?].\n' +
      '4. Пропускай зачёркнутые слова, а вставки между строками или на полях помещай на их место.\n' +
      '5. Верни только расшифровку, без вступления, без замечаний и без оформления.' +
      (first ? '\nПервая строка страницы в точности такая: "' + first + '". Узнай по ней, как пишущий выводит буквы.' : '');
  }
  function show() { $('ky-prompt').value = prompt(); }
  // הקישור נפתח כרגיל (בלי חוסם חלונות); ההעתקה נעשית באותה לחיצה.
  $('ky-open').addEventListener('click', function () {
    var text = prompt(); used('open');
    var fail = function () { var a = $('ky-prompt'); a.closest('details').open = true; a.focus(); a.select(); msg('ky-msg1', 'Копирование заблокировано. Скопируйте запрос из поля ниже.', true); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { msg('ky-msg1', 'Запрос скопирован. Вставьте его в Claude вместе с фотографией.'); }, fail);
  });
  // ניקוי עיצוב Markdown שמגיע לפעמים בתשובה
  function clean(t) {
    return t.replace(/\r\n?/g, '\n').replace(/^```.*$/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,6} /gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function marks() { return ($('ky-text').value.match(/\[\?\]/g) || []).length; }
  function sync() {
    var has = !!$('ky-text').value.trim(), n = marks();
    $('ky-word').disabled = !has; $('ky-copy').disabled = !has; $('ky-next').disabled = !n;
    msg('ky-msg', !has ? '' : n ? 'Знаки [?] для сверки с оригиналом: ' + n : 'Знаков [?] нет. Всё равно стоит сверить с оригиналом.', !!n);
  }
  function add(t) {
    var a = $('ky-text'), c = clean(t || '');
    if (!c) return;
    a.value = a.value.trim() ? a.value.trim() + '\n\n' + c : c;
    used('paste'); sync();
  }
  $('ky-paste').addEventListener('click', function () {
    var manual = function () { $('ky-text').focus(); msg('ky-msg', 'Долго нажмите на поле и выберите «Вставить» (на компьютере: Ctrl+V).', true); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return manual();
    navigator.clipboard.readText().then(function (t) {
      if (t.replace(/\r/g, '').trim() === prompt()) return msg('ky-msg', 'В буфере обмена всё ещё запрос. Скопируйте в Claude ответ и вернитесь сюда.', true);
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
    var a = document.createElement('a'); a.href = URL.createObjectURL(window.kelimDocx(blocks, { rtl: true })); a.download = 'Расшифровка рукописи.docx';
    document.body.appendChild(a); a.click(); a.remove(); used('word');
  });
  $('ky-copy').addEventListener('click', function () { navigator.clipboard.writeText($('ky-text').value).then(function () { msg('ky-msg', 'Скопировано.'); used('copy'); }); });
  [].forEach.call(document.querySelectorAll('input[name=ky-script]'), function (r) { r.addEventListener('change', show); });
  $('ky-first').addEventListener('input', show);
  show();
})();
