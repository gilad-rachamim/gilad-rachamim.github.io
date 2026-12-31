/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/?utm_source=landing_app">Open the tool</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'A table that calculates by itself and prints on one sheet. <a class="gold" href="/kesef/tavlat-hotzaot/">To the table</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'The Android app: amount, category, done. <a class="gold" href="#android">Download</a>';
    else if (dev === 'iphone') out.innerHTML = 'The budget tool, added to your home screen through Safari. <a class="gold" href="#install">How to install</a>';
    else if (dev === 'pc') out.innerHTML = 'The budget tool in your browser, and you can install it in its own window. ' + TOOL;
    else out.innerHTML = 'The full budget tool: cash flow forecast, file import and goals. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
