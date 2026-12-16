/* Emergency-alerts checker: 4 questions, answers stay on the device, output = which settings to check.
   Menu names for iPhone come from support.apple.com/he-il (guide iph7c3d96bab). No promises: always follow the Home Front Command. */
(function () {
  var form = document.getElementById('ch-form'); if (!form) return;
  var out = document.getElementById('ch-out'), list = document.getElementById('ch-list'), head = document.getElementById('ch-head');
  var ans = {};
  [].forEach.call(form.querySelectorAll('.ip-chips'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ans[g.getAttribute('data-q')] = b.getAttribute('data-v');
    });
  });
  function li(t, why) { return '<li><b>' + t + '</b>' + (why ? '<br><span class="ip-why">' + why + '</span>' : '') + '</li>'; }
  document.getElementById('ch-go').addEventListener('click', function () {
    var msg = document.getElementById('ch-msg');
    if (!ans.dev || !ans.app || !ans.quiet || !ans.what) { msg.textContent = 'Il reste une question sans réponse. Répondez aux quatre questions et touchez à nouveau le bouton.'; return; }
    msg.textContent = '';
    var h = [], ip = ans.dev === 'ip';
    if (ip) {
      h.push(li('Ouvrez Réglages → Notifications, et faites défiler jusqu’en bas, jusqu’à la section « Alertes du gouvernement » (alertes d’urgence)', 'Vérifiez que les alertes y sont activées. Sur iPhone elles le sont par défaut, mais cela vaut la peine de vérifier.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Entrez dans « Alertes d’urgence » et activez « Toujours émettre un son »', 'Ainsi une alerte d’urgence émet un son même quand l’iPhone est en mode silencieux.'));
      h.push(li('Sur le même écran : activez aussi « Connaissance locale » si l’option apparaît', 'D’après Apple, dans certaines régions cela améliore la précision d’une partie des alertes.'));
      if (ans.quiet !== 'no')
        h.push(li('Vérifiez le mode « Concentration » (Ne pas déranger, Sommeil)', 'Dans Réglages → Concentration, choisissez le mode actif la nuit et regardez quelles applications sont autorisées à vous alerter. Ajoutez l’application de Pikoud HaOref.'));
    } else {
      h.push(li('Ouvrez les paramètres et cherchez « alertes d’urgence » dans la barre de recherche', 'Le nom et l’emplacement changent entre Samsung, Xiaomi, Pixel et les autres, la recherche est donc la voie la plus sûre. Vérifiez que les alertes sont activées.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Vérifiez « Ne pas déranger » et le mode Sommeil', 'Assurez-vous que l’application de Pikoud HaOref est autorisée à alerter dans ce mode aussi, et que le volume des notifications n’est pas à zéro.'));
      h.push(li('Vérifiez que l’économie de batterie ne ferme pas l’application', 'Dans les réglages de batterie de l’application, choisissez de ne pas la restreindre en arrière-plan.'));
    }
    if (ans.app === 'no')
      h.push(li('Installez l’application officielle de Pikoud HaOref', 'Depuis le site officiel oref.org.il, qui contient un lien vers la bonne boutique. N’installez pas d’applications au nom similaire venant d’une autre source sans vérifier qui est derrière.'));
    else
      h.push(li('Ouvrez l’application de Pikoud HaOref et vérifiez les zones d’alerte', 'Assurez-vous que votre zone est définie, que les notifications de l’application sont autorisées dans les réglages du téléphone et que l’application est à jour.'));
    if (ans.what === 'none' || ans.what === 'late')
      h.push(li('Vérifiez la réception et Internet là où vous dormez', 'Une alerte par application a besoin d’une connexion. Là où la réception est faible, mieux vaut avoir aussi le Wi-Fi et un canal supplémentaire : radio, télévision ou la sirène dehors.'));
    h.push(li('Ne comptez pas sur un seul canal', 'Le téléphone est un canal de plus, il ne remplace pas la sirène. Suivez toujours les consignes de Pikoud HaOref.'));
    head.textContent = ip ? 'Ce qu’il faut vérifier maintenant sur iPhone, dans l’ordre' : 'Ce qu’il faut vérifier maintenant sur Android, dans l’ordre';
    list.innerHTML = h.join('');
    out.hidden = false;
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    if (window.toolUsed) window.toolUsed('iphone_hatraot_cherum', { dev: ans.dev, what: ans.what });
  });
})();
