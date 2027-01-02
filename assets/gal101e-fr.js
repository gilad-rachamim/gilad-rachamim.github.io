(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'Licence', ma: 'Master', phd: 'Doctorat ou médecine en cursus direct' }[deg];
      var line = function (y, pts) {
        return 'Année ' + y + ': ' + pts + ' points de crédit d\'impôt' + (y === 2026 ? ', jusqu\'en ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', terminé en ' + end + ' : l\'avantage porte sur ' + years + ' années fiscales';
      } else if (deg === 'phd') {
        head = name + ', terminé en ' + end + ' : un point la première année et un demi-point la deuxième';
        items = ['À partir de ' + (end + 1) + ' ou en ' + (end + 2) + ', au choix.', 'Première année : 1 point, deuxième année : 0,5 point.'];
      } else {
        head = name + ', terminé en ' + end + ' : une année fiscale de votre choix';
        items = ['Vous choisissez entre ' + (end + 1) + ' et ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' points de crédit d\'impôt la même année.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'Demande d\'allocation chômage', lida: 'Demande d\'allocation de maternité', pgia: 'Demande de rappel d\'indemnité pour accident du travail', tium: 'Coordination des cotisations d\'assurance' }[w];
      head = 'Bonjour, je vous prie de transmettre le formulaire 100 au Bitouah Leoumi (assurance nationale) pour ' + what + '. Nom : ____ n° d\'identité : ____. Je vous serais reconnaissant de bien vouloir me confirmer la transmission et sa date. Merci d\'avance.';
      items = [{
        avt: 'Vous pouvez déposer la demande séparément : le formulaire arrive directement de l\'employeur.',
        lida: 'Il peut aussi être envoyé pendant la grossesse si vous avez cessé de travailler, au plus tôt 9 semaines avant la date prévue de l\'accouchement.',
        pgia: 'La demande de rappel doit être déposée dans les 12 mois suivant le versement des rappels de salaire.',
        tium: 'Pour la coordination, le formulaire 100 est accepté par transmission électronique, sauf cas particuliers.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'Saisissez un montant, un nombre de versements et des pourcentages valides'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'Sans intérêt : ' + fmt(s / n) + ' ₪ par mois';
      items = ['Frais de dossier : ' + fmt(f) + ' ₪, vous recevez en réalité ' + fmt(s - f) + ' ₪',
        'À la banque : ' + fmt(m) + ' ₪ par mois, intérêts totaux ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'Écart en faveur de l\'option sans intérêt : ' + fmt(diff) + ' ₪' : 'Avec ces chiffres, la banque est moins chère de ' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'Il existe deux façons de vérifier votre propre situation';
        items = ['En ligne : via un service gouvernemental, après identification nationale.', 'Par téléphone : *3450, réponse automatisée 24 h/24.', 'Vous connaissez une affaire en cours au Bureau d\'exécution et de recouvrement ? Vérifiez aussi au *35592.'];
      } else if (w === 'child') {
        head = 'Pour un enfant mineur, vérifiez par téléphone';
        items = ['*3450, le centre de service de l\'Autorité de la population, 24 h/24.', 'Les informations concernent les enfants de moins de 18 ans.'];
      } else {
        head = 'Il n\'existe pas de vérification de ce type pour un autre adulte';
        items = ['Chacun vérifie pour soi, en ligne ou au *3450.', 'Un créancier dans un dossier du bureau d\'exécution (Hotza\'a LaPoal) qui demande une ordonnance dépose le formulaire 506 accompagné d\'une déclaration sous serment.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copié.'; }, fail);
  });
})();
