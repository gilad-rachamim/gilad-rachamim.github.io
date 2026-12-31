(function () {
  var root = document.querySelector('[data-g73="g83-161"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var CAP = 13750;
  var num = function (k) { var v = parseFloat($('[data-g73-' + k + ']').value); return isFinite(v) && v >= 0 ? v : 0; };
  var nis = function (v) { return Math.round(v).toLocaleString('fr-FR') + ' ₪'; };
  var run = function () {
    var salary = num('salary'), years = num('years'), sum = num('sum');
    if (!salary || !years || !sum) { doc.textContent = ''; status('Renseignez le salaire, les années d\'emploi et le montant de l\'indemnité de licenciement.'); return; }
    var perYear = Math.min(salary * 1.5, CAP);
    var exempt = Math.min(sum, perYear * years);
    doc.textContent = [
      'Exonération estimée de l\'indemnité de licenciement (en 2026)',
      'Plafond par année d\'emploi : ' + nis(perYear),
      'Exonération estimée : ' + nis(exempt),
      'Part éventuellement imposable : ' + nis(sum - exempt),
      '',
      'Ceci n\'est qu\'une estimation et ne constitue pas un conseil fiscal. La décision est prise sur le formulaire 161 et par le fonctionnaire des impôts.'
    ].join('\n');
    status('Calculé.');
  };
  $('[data-g83-calc]').addEventListener('click', run);
  $('[data-g83-copy]').addEventListener('click', function () {
    if (!doc.textContent) run();
    if (!doc.textContent) return;
    var fail = function () { status('Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copié.'); }, fail);
  });
})();
