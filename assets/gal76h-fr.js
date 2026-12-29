(function () {
  var root = document.querySelector('[data-g73="briut"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k, blank) { return $('[data-g73-' + k + ']').value.trim() || blank || '______________'; };
  var make = function () {
    var born = $('[data-g73-birth]').value;
    doc.textContent = [
      'Déclaration de santé', '',
      'Nom : ' + val('name'),
      'Numéro de carte d\'identité : ' + val('tz'),
      'Date de naissance : ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('fr-FR') : '______________'),
      'Parent / tuteur (pour un mineur) : ' + val('parent'),
      'Téléphone d\'urgence : ' + val('phone'),
      'Activité : ' + val('act'), '',
      'Allergies : ' + val('allergy', 'Aucune'),
      'Traitements réguliers : ' + val('meds', 'Aucune'),
      'Limitation ou affection médicale : ' + val('cond', 'Aucune'), '',
      'Je déclare que les informations que j\'ai indiquées sont exactes et que je ne connais aucune autre raison de santé qui m\'empêche de participer à l\'activité. Je signalerai aux organisateurs tout changement.', '',
      'Date : ______________          Signature : ______________'
    ].join('\n');
    status('La déclaration est prête. Relisez-la, imprimez-la et signez-la.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Nous n\'avons pas pu le copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copié.'); }, fail);
  });
  // בהדפסה יוצאת רק ההצהרה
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
