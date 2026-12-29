(function () {
  var root = document.querySelector('[data-g73="tvia"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var nis = function (n) { return n.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' ₪'; };
  var fee = function () {
    var n = parseFloat($('[data-g73-sum]').value);
    var out = $('[data-fee]');
    if (!(n > 0)) { out.textContent = ''; return 0; }
    if (n > 39900) { out.textContent = 'El monto supera el límite (₪39.900). Puede reducir el monto o presentarlo en el Tribunal de Magistrados.'; return n; }
    out.textContent = 'Honorarios estimados: ' + nis(Math.max(50, n * 0.01));
    return n;
  };
  var make = function () {
    var n = fee(), d = $('[data-g73-date]').value;
    doc.textContent = [
      'Demanda - reclamo de menor cuantía (borrador)', '',
      'Actor: ' + val('name') + ', documento de identidad n.º ' + val('tz'),
      'Domicilio y teléfono del actor: ' + val('addr'),
      'Demandado: ' + val('def'),
      'Domicilio del demandado: ' + val('defaddr'),
      'Monto reclamado: ' + (n > 0 ? nis(n) : '______________'), '',
      'Lo que ocurrió:',
      'El ' + (d ? new Date(d + 'T12:00:00').toLocaleDateString('es-ES') : '______________') + ':',
      val('story'), '',
      'Petitorio: que se ordene al demandado pagar al actor el monto reclamado, más las costas del juicio.',
      'Pruebas adjuntas: ' + val('proof'), '',
      'Declaro que los datos son verdaderos.', '',
      'Fecha: ______________          Firma: ______________'
    ].join('\n');
    status(n > 39900 ? 'Nota: el monto supera el límite de los reclamos de menor cuantía.' : 'El borrador está listo. Léalo, haga las correcciones y cópielo en el formulario de presentación.');
  };
  $('[data-g73-sum]').addEventListener('input', fee);
  $('[data-g77-make]').addEventListener('click', make);
  $('[data-g77-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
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
