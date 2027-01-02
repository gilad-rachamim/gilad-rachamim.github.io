/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/?utm_source=landing_app">Ouvrir l\'outil</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'Un tableau qui calcule tout seul et s\'imprime sur une feuille. <a class="gold" href="/kesef/tavlat-hotzaot/">Vers le tableau</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'L\'application Android : montant, catégorie, c\'est fait. <a class="gold" href="#android">Télécharger</a>';
    else if (dev === 'iphone') out.innerHTML = 'L\'outil de budget, ajouté à votre écran d\'accueil via Safari. <a class="gold" href="#install">Comment l\'installer</a>';
    else if (dev === 'pc') out.innerHTML = 'L\'outil de budget dans votre navigateur, que vous pouvez installer dans sa propre fenêtre. ' + TOOL;
    else out.innerHTML = 'L\'outil de budget complet : prévision de trésorerie, import de fichiers et objectifs. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
