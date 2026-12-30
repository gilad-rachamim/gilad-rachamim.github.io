/* מודעה להדפסה של "החדשות ב-3 דקות": קוד QR לדף (utm_source=qr) ונוסח קצר לקבוצות (utm_source=share). */
(function () {
  'use strict';
  var TOOL = 'chadashot_moda';
  var PAGE = 'https://hakelim.com/kelim/machshev/chadashot/';
  var $ = function (id) { return document.getElementById(id); };
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  var TEXT = '📰 L\'actualité en 3 minutes\n' +
    'Vous voulez savoir ce qui se passe sans rafraîchir les sites d\'actualité toute la journée ?\n' +
    'Un résumé serein en 5 points, 3 fois par jour (07:00, 13:00, 20:00). Ligne éditoriale casher : pas de potins, de faits divers ni de divertissement. Gratuit et sans publicité.\n' +
    '👈 ' + PAGE + '?utm_source=share\n' +
    '☎️ Sur un téléphone casher : 077-2253345 poste 8 (en hébreu)';

  function init() {
    if (window.QRCode) new window.QRCode($('md-qr'), { text: PAGE + '?utm_source=qr', width: 600, height: 600, correctLevel: window.QRCode.CorrectLevel.M });
    $('md-txt').value = TEXT;
    $('md-wa').href = 'https://wa.me/?text=' + encodeURIComponent(TEXT);
    $('md-print').addEventListener('click', function () { used('print'); window.print(); });
    $('md-wa').addEventListener('click', function () { used('wa'); });
    $('md-copy').addEventListener('click', function () {
      var btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(TEXT) : Promise.reject()).then(function () {
        btn.textContent = 'Copié ✓'; setTimeout(function () { btn.textContent = 'Copier le message'; }, 2000);
      }).catch(function () { $('md-txt').select(); });
      used('copy');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
