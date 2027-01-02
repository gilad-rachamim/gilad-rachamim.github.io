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
      'Declaración de salud', '',
      'Nombre: ' + val('name'),
      'Número de documento: ' + val('tz'),
      'Fecha de nacimiento: ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('es-ES') : '______________'),
      'Padre / tutor (para un menor): ' + val('parent'),
      'Teléfono de emergencia: ' + val('phone'),
      'Actividad: ' + val('act'), '',
      'Alergias: ' + val('allergy', 'Ninguna'),
      'Medicamentos habituales: ' + val('meds', 'Ninguna'),
      'Limitación o condición médica: ' + val('cond', 'Ninguna'), '',
      'Declaro que los datos que escribí son verdaderos y que no conozco ningún otro motivo de salud que impida participar en la actividad. Avisaré a los organizadores de cualquier cambio.', '',
      'Fecha: ______________          Firma: ______________'
    ].join('\n');
    status('La declaración está lista. Léala, imprímala y fírmela.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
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
