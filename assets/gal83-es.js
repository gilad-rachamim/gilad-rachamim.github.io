(function () {
  var root = document.querySelector('[data-g73="g83-161"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var CAP = 13750;
  var num = function (k) { var v = parseFloat($('[data-g73-' + k + ']').value); return isFinite(v) && v >= 0 ? v : 0; };
  var nis = function (v) { return Math.round(v).toLocaleString('es-ES') + ' ₪'; };
  var run = function () {
    var salary = num('salary'), years = num('years'), sum = num('sum');
    if (!salary || !years || !sum) { doc.textContent = ''; status('Complete el salario, los años de empleo y el monto de la indemnización.'); return; }
    var perYear = Math.min(salary * 1.5, CAP);
    var exempt = Math.min(sum, perYear * years);
    doc.textContent = [
      'Exención fiscal estimada de la indemnización (a 2026)',
      'Tope por año de empleo: ' + nis(perYear),
      'Exención estimada: ' + nis(exempt),
      'Parte que podría estar gravada: ' + nis(sum - exempt),
      '',
      'Esto es solo una estimación y no es asesoramiento fiscal. La decisión se toma en el Formulario 161 y por el inspector de impuestos.'
    ].join('\n');
    status('Calculado.');
  };
  $('[data-g83-calc]').addEventListener('click', run);
  $('[data-g83-copy]').addEventListener('click', function () {
    if (!doc.textContent) run();
    if (!doc.textContent) return;
    var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
  });
})();
