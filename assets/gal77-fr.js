(function () {
  var root = document.querySelector('[data-g73="tvia"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var nis = function (n) { return n.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' ₪'; };
  var fee = function () {
    var n = parseFloat($('[data-g73-sum]').value);
    var out = $('[data-fee]');
    if (!(n > 0)) { out.textContent = ''; return 0; }
    if (n > 39900) { out.textContent = 'Le montant dépasse le plafond (39 900 ₪). Vous pouvez réduire le montant ou saisir le tribunal de première instance (Beit Michpat HaShalom).'; return n; }
    out.textContent = 'Frais estimés : ' + nis(Math.max(50, n * 0.01));
    return n;
  };
  var make = function () {
    var n = fee(), d = $('[data-g73-date]').value;
    doc.textContent = [
      'Demande en justice - petite créance (brouillon)', '',
      'Demandeur : ' + val('name') + ', numéro de carte d\'identité ' + val('tz'),
      'Adresse et téléphone du demandeur : ' + val('addr'),
      'Défendeur : ' + val('def'),
      'Adresse du défendeur : ' + val('defaddr'),
      'Montant de la demande : ' + (n > 0 ? nis(n) : '______________'), '',
      'Les faits :',
      'Le ' + (d ? new Date(d + 'T12:00:00').toLocaleDateString('fr-FR') : '______________') + ':',
      val('story'), '',
      'Demande : condamner le défendeur à payer au demandeur le montant réclamé, ainsi que les frais de justice.',
      'Pièces jointes : ' + val('proof'), '',
      'Je déclare que les éléments ci-dessus sont exacts.', '',
      'Date : ______________          Signature : ______________'
    ].join('\n');
    status(n > 39900 ? 'Remarque : le montant dépasse le plafond des petites créances.' : 'Le projet est prêt. Relisez-le, corrigez-le et recopiez-le dans le formulaire de dépôt.');
  };
  $('[data-g73-sum]').addEventListener('input', fee);
  $('[data-g77-make]').addEventListener('click', make);
  $('[data-g77-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Nous n\'avons pas pu le copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copié.'); }, fail);
  });
  window.addEventListener('beforeprint', function () {
    if (!doc.textContent) return;
    document.body.appendChild(doc);
    document.body.classList.add('g74-printing');
  });
  window.addEventListener('afterprint', function () {
    home.appendChild(doc);
    document.body.classList.remove('g74-printing');
  });
})();
