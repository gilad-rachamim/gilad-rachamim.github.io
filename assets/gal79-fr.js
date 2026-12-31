(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copié.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('Vérifiez ce qui vous concerne.'); return; }
      doc.textContent = ['Vérification du remboursement d\'impôt : à préparer',
        '- Formulaire 106 de chaque employeur pour l\'année',
        '- Une copie de votre carte d\'identité avec l\'annexe (sefah)',
        '- Coordonnées bancaires',
        '- Documents liés aux éléments que vous avez cochés :'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('Vous avez marqué ' + picked.length + ' éléments. Il vaut la peine de vérifier un éventuel remboursement d\'impôt.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('Cochez d\'abord au moins un élément.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('Saisissez au moins un héritier.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['Volonté', '',
      'Je soussigné(e), ' + val('name') + ', n° d\'identité ' + val('tz') + ', demeurant à ' + val('addr') + ', sain d\'esprit et de mon plein gré, sans pression ni influence d\'autrui, dispose comme suit :', '',
      '1. Je révoque par la présente tout testament antérieur.',
      '2. Je lègue mes biens comme suit :'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. Si un héritier n\'est pas vivant au moment de mon décès, sa part reviendra à ' + sub + '.');
    if (wish) lines.push(n++ + '. Autres dispositions : ' + wish);
    lines.push('', 'Date : ______________          Signature du testateur : ______________', '',
      'Attestation des témoins (uniquement pour un testament avec témoins)',
      'Nous, soussignés, attestons que le ______________ ' + val('name') + ' a déclaré devant nous que ceci est son testament et l\'a signé en notre présence. Ni nous ni nos conjoints ne bénéficions de ce testament.', '',
      'Témoin 1 : nom ______________ n° d\'identité ______________ signature ______________',
      'Témoin 2 : nom ______________ n° d\'identité ______________ signature ______________');
    doc.textContent = lines.join('\n');
    status('Le projet est prêt. Pour être valable : recopiez-le entièrement à la main, ou signez devant deux témoins.');
    return true;
  };
  var home = doc.parentNode;
  $('[data-g79-will]').addEventListener('click', make);
  $('[data-g79-copy]').addEventListener('click', function () { if (doc.textContent || make()) copy(); });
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
