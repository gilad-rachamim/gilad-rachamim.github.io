/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/ru/?utm_source=landing_app">Открыть инструмент</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'Таблица, которая считает сама и печатается на одном листе. <a class="gold" href="/kesef/tavlat-hotzaot/ru/">К таблице</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'Приложение для Android: сумма, категория – и всё. <a class="gold" href="#android">Скачать</a>';
    else if (dev === 'iphone') out.innerHTML = 'Инструмент бюджета, установленный на главный экран через Safari. <a class="gold" href="#install">Как установить</a>';
    else if (dev === 'pc') out.innerHTML = 'Инструмент бюджета в браузере, его можно установить в отдельном окне. ' + TOOL;
    else out.innerHTML = 'Полный инструмент бюджета: денежный поток наперёд, импорт файлов и цели. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
