/* מודעה להדפסה של "החדשות ב-3 דקות": קוד QR לדף (utm_source=qr) ונוסח קצר לקבוצות (utm_source=share). */
(function () {
  'use strict';
  var TOOL = 'chadashot_moda';
  var PAGE = 'https://hakelim.com/kelim/machshev/chadashot/';
  var $ = function (id) { return document.getElementById(id); };
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  var TEXT = '📰 As notícias em 3 minutos\n' +
    'Quer saber o que está acontecendo sem ficar atualizando sites de notícias o dia todo?\n' +
    'Um resumo tranquilo de 5 pontos, 3 vezes por dia (07:00, 13:00, 20:00). Linha editorial kosher: sem fofoca, crime ou entretenimento. Grátis e sem anúncios.\n' +
    '👈 ' + PAGE + '?utm_source=share\n' +
    '☎️ Em um celular kosher: 077-2253345 ramal 8 (em hebraico)';

  function init() {
    if (window.QRCode) new window.QRCode($('md-qr'), { text: PAGE + '?utm_source=qr', width: 600, height: 600, correctLevel: window.QRCode.CorrectLevel.M });
    $('md-txt').value = TEXT;
    $('md-wa').href = 'https://wa.me/?text=' + encodeURIComponent(TEXT);
    $('md-print').addEventListener('click', function () { used('print'); window.print(); });
    $('md-wa').addEventListener('click', function () { used('wa'); });
    $('md-copy').addEventListener('click', function () {
      var btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(TEXT) : Promise.reject()).then(function () {
        btn.textContent = 'Copiado ✓'; setTimeout(function () { btn.textContent = 'Copiar a mensagem'; }, 2000);
      }).catch(function () { $('md-txt').select(); });
      used('copy');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
