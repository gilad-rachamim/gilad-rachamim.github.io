(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('Revise lo que le corresponda.'); return; }
      doc.textContent = ['Devolución de impuestos: qué preparar',
        '- Formulario 106 de cada empleador de ese año',
        '- Copia de su cédula de identidad con el anexo (sefaj)',
        '- Datos de la cuenta bancaria',
        '- Documentos relacionados con los puntos que marcó:'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('Marcó ' + picked.length + ' puntos. Vale la pena revisar si corresponde una devolución de impuestos.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('Primero marque al menos un punto.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('Ingrese al menos un heredero.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['Testamento', '',
      'Yo, ' + val('name') + ', documento de identidad n.º ' + val('tz') + ', de ' + val('addr') + ', en pleno uso de mis facultades mentales y por mi propia voluntad, sin presión ni influencia de otros, dispongo lo siguiente:', '',
      '1. Por la presente revoco cualquier testamento anterior que haya otorgado.',
      '2. Lego mis bienes de la siguiente manera:'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. Si algún heredero no vive al momento de mi fallecimiento, su parte pasará a ' + sub + '.');
    if (wish) lines.push(n++ + '. Otras disposiciones: ' + wish);
    lines.push('', 'Fecha: ______________          Firma del testador: ______________', '',
      'Confirmación de testigos (solo para testamento con testigos)',
      'Nosotros, los abajo firmantes, confirmamos que el ______________ ' + val('name') + ' declaró ante nosotros que este es su testamento y lo firmó en nuestra presencia. Ni nosotros ni nuestros cónyuges somos beneficiarios de este testamento.', '',
      'Testigo 1: nombre ______________ documento de identidad n.º ______________ firma ______________',
      'Testigo 2: nombre ______________ documento de identidad n.º ______________ firma ______________');
    doc.textContent = lines.join('\n');
    status('El borrador está listo. Para que sea válido: cópielo completo a mano, o fírmelo ante dos testigos.');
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
