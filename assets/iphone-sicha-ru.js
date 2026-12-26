/* Call recording page: method picker + on-device summary and calendar reminders from a transcript.
   The transcript itself comes from the shared tamlul engine (/assets/tamlul.js). Summary and dates
   are computed here, in the browser; nothing from this file is sent to any server. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; try { if (window.toolUsed) window.toolUsed('iphone_hakltat_sichot', { how: a }); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. method picker ---------- */
  var M = {
    ios18: '<h3>📱 iPhone с iOS 18.1 и новее: есть встроенная запись</h3><ol class="ip-steps">' +
      '<li>Во время разговора нажмите <b>«Ещё»</b>, затем <b>«Записать вызов»</b>.</li>' +
      '<li>Обе стороны слышат голосовое уведомление о записи. Так сделала Apple, и отключить уведомление нельзя.</li>' +
      '<li>Чтобы остановить: <b>«Стоп»</b> или просто завершите разговор. Запись сохраняется в <b>«Заметках»</b>, в папке <b>«Записи вызовов»</b>.</li>' +
      '<li>Для расшифровки на иврите: откройте заметку, нажмите на запись и в её меню сохраните аудио в <b>«Файлы»</b>. Затем здесь ниже: <b>выберите файл</b>.</li></ol>' +
      '<p class="ip-why">Расшифровка и краткое содержание Apple работают только на некоторых языках, и иврита в списке нет. Поэтому загружайте сюда. Названия в меню могут немного отличаться между версиями.</p>',
    iosold: '<h3>📱 iPhone с iOS старше 18.1: кнопки записи нет</h3><ol class="ip-steps">' +
      '<li>Если возможно, обновите: <b>«Настройки»</b> → <b>«Основные»</b> → <b>«Обновление ПО»</b>. С iOS 18.1 есть встроенная запись.</li>' +
      '<li>Нельзя обновить? Записывайте на втором устройстве, по способу «у меня нет записи» (кнопка выше).</li>' +
      '<li>Приложения для записи звонков в магазине обычно работают через конференц-звонок с их сервером, и большинство платные. Здесь это бесплатно.</li></ol>',
    samsung: '<h3>🤖 Samsung Galaxy: запись есть в приложении «Телефон»</h3><ol class="ip-steps">' +
      '<li>Во время разговора нажмите <b>⋮</b> (три точки) и выберите <b>«Запись вызова»</b>.</li>' +
      '<li>Чтобы записывать все звонки автоматически: приложение <b>«Телефон»</b> → <b>⋮</b> → <b>«Настройки»</b> → <b>«Запись вызовов»</b>.</li>' +
      '<li>Записи находятся в приложении <b>«Мои файлы»</b>, в папке записей. Выберите файл здесь ниже.</li></ol>' +
      '<p class="ip-why">Названия могут немного отличаться в зависимости от модели и версии.</p>',
    android: '<h3>🤖 Другой Android (Xiaomi, Pixel, Huawei и др.)</h3><ol class="ip-steps">' +
      '<li>Во время разговора найдите кнопку <b>«Запись»</b> или в настройках приложения «Телефон» пункт <b>«Запись вызовов»</b>.</li>' +
      '<li>В приложении «Телефон» от Google запись есть только в части стран, и собеседник слышит уведомление.</li>' +
      '<li>Нет кнопки? Записывайте на втором устройстве, по способу «у меня нет записи».</li></ol>',
    none: '<h3>🎙 Нет записи звонков: запишите здесь, на втором устройстве</h3><ol class="ip-steps">' +
      '<li>Откройте эту страницу на <b>другом</b> устройстве: компьютере, планшете или телефоне кого-то из домашних.</li>' +
      '<li>На телефоне, по которому говорите, включите <b>громкую связь</b> и положите его рядом со вторым устройством.</li>' +
      '<li>На втором устройстве нажмите здесь ниже <b>«Записать сейчас»</b>. В конце разговора остановите, и расшифровка начнётся сама.</li></ol>' +
      '<p class="ip-why">Почему второе устройство? Во время телефонного разговора ни iPhone, ни Android не дают сайту или другому приложению пользоваться микрофоном. Это защита системы. И конечно: скажите собеседнику, что идёт запись.</p>'
  };
  var pick = $('ip-pick'), out = $('ip-how');
  if (pick && out) {
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = M[b.getAttribute('data-k')]; out.hidden = false; used('pick_' + b.getAttribute('data-k'));
    });
    var guess = IOS ? (/OS (1[89]|[2-9]\d)_/.test(navigator.userAgent) ? 'ios18' : 'iosold') : /SM-|Samsung/i.test(navigator.userAgent) ? 'samsung' : /android/i.test(navigator.userAgent) ? 'android' : '';
    if (guess) { var g = pick.querySelector('[data-k="' + guess + '"]'); if (g) { g.setAttribute('aria-pressed', 'true'); out.innerHTML = M[guess]; out.hidden = false; } }
  }

  /* ---------- 2–4. summary, dates, calendar: shared in /assets/sicha-core.js ---------- */
  var C = window.SichaCore;
  if (!C) return;
  var summarize = C.summarize, findDates = C.findDates, gcal = C.gcal;
  var CAL = { prodid: 'iphone-sicha', desc: 'Из записанного разговора. hakelim.com/kelim/iphone/hakltat-sichot/ru/' };
  function ics(items) { return C.ics(items, CAL); }
  function download(items) { C.download(items, CAL); }
  var ymd = C.ymd;

  /* ---------- 5. wiring ---------- */
  var box = $('ip-sum'), src = $('ip-paste'), reminders = [];
  if (!box) return;
  function rowHtml(it, i) {
    return '<li data-i="' + i + '"><div style="flex:1"><div class="ip-field"><label for="ipr-t' + i + '">Что запомнить</label><input id="ipr-t' + i + '" data-f="title" value="' + esc(it.title) + '"></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><div class="ip-field"><label for="ipr-d' + i + '">Дата</label><input type="date" id="ipr-d' + i + '" data-f="date" value="' + it.date + '"></div>' +
      '<div class="ip-field"><label for="ipr-h' + i + '">Время</label><input type="time" id="ipr-h' + i + '" data-f="time" value="' + it.time + '"></div></div>' +
      '<div class="actions" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-one>📅 В календарь телефона</button><a class="btn btn-line btn-sm" data-g href="#" target="_blank" rel="noopener">В Google Календарь</a><button class="btn btn-line btn-sm" type="button" data-del aria-label="Удалить напоминание">🗑</button></div></div></li>';
  }
  function drawRem() {
    var ul = $('ip-rem'); ul.innerHTML = reminders.map(rowHtml).join('');
    $('ip-rem-none').hidden = reminders.length > 0; $('ip-rem-all').hidden = reminders.length < 2;
  }
  function analyze(t) {
    t = (t || '').trim(); if (t.length < 40) return;
    var sum = summarize(t);
    $('ip-sum-list').innerHTML = sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') || '<li>Запись слишком короткая для краткого содержания.</li>';
    reminders = findDates(t); drawRem(); box.hidden = false; used('summary');
  }
  var tx = $('tl-text');
  if (tx && window.MutationObserver) {
    var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { analyze(tx.innerText); }, 400); }).observe(tx, { childList: true, subtree: true, characterData: true });
  }
  $('ip-paste-go').addEventListener('click', function () { analyze(src.value); if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); used('paste'); });
  $('ip-rem').addEventListener('input', function (e) {
    var li = e.target.closest('li[data-i]'), f = e.target.getAttribute('data-f'); if (li && f) reminders[+li.getAttribute('data-i')][f] = e.target.value;
  });
  $('ip-rem').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (!li) return; var i = +li.getAttribute('data-i');
    if (e.target.closest('[data-one]')) { download([reminders[i]]); used('ics'); }
    else if (e.target.closest('[data-g]')) { e.target.closest('[data-g]').href = gcal(reminders[i]); used('gcal'); }
    else if (e.target.closest('[data-del]')) { reminders.splice(i, 1); drawRem(); }
  });
  $('ip-rem-add').addEventListener('click', function () {
    var d = new Date(); d.setDate(d.getDate() + 1); reminders.push({ title: '', date: ymd(d), time: '09:00' }); drawRem();
    var last = $('ipr-t' + (reminders.length - 1)); if (last) last.focus();
  });
  $('ip-rem-all').addEventListener('click', function () { download(reminders); used('ics_all'); });
  function sumText() { return 'Краткое содержание разговора:\n' + Array.prototype.map.call($('ip-sum-list').querySelectorAll('li'), function (li) { return '• ' + li.textContent; }).join('\n'); }
  $('ip-sum-copy').addEventListener('click', function () {
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(sumText()) : Promise.reject()).then(function () { b.textContent = '✓ Скопировано'; setTimeout(function () { b.textContent = 'Скопировать краткое содержание'; }, 1800); }).catch(function () {});
    used('copy');
  });
  $('ip-sum-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sumText()); used('wa'); });
  window.__ipSicha = { summarize: summarize, findDates: findDates, ics: ics };
})();
