/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/?utm_source=landing_app">Abrir la herramienta</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'Una tabla que calcula sola e imprime en una hoja. <a class="gold" href="/kesef/tavlat-hotzaot/">Ir a la tabla</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'La aplicación para Android: monto, categoría, listo. <a class="gold" href="#android">Descargar</a>';
    else if (dev === 'iphone') out.innerHTML = 'La herramienta de presupuesto, agregada a su pantalla de inicio desde Safari. <a class="gold" href="#install">Cómo instalarla</a>';
    else if (dev === 'pc') out.innerHTML = 'La herramienta de presupuesto en su navegador, y puede instalarla en su propia ventana. ' + TOOL;
    else out.innerHTML = 'La herramienta completa de presupuesto: pronóstico de flujo de caja, importación de archivos y metas. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
