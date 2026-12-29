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
      'Declaração de saúde', '',
      'Nome: ' + val('name'),
      'Número do documento: ' + val('tz'),
      'Data de nascimento: ' + (born ? new Date(born + 'T12:00:00').toLocaleDateString('pt-BR') : '______________'),
      'Pai / responsável (para menor de idade): ' + val('parent'),
      'Telefone de emergência: ' + val('phone'),
      'Atividade: ' + val('act'), '',
      'Alergias: ' + val('allergy', 'Nenhuma'),
      'Medicamentos de uso contínuo: ' + val('meds', 'Nenhuma'),
      'Limitação ou condição médica: ' + val('cond', 'Nenhuma'), '',
      'Declaro que os dados que escrevi são verdadeiros e que não tenho conhecimento de outro motivo de saúde que impeça minha participação na atividade. Avisarei os organizadores de qualquer mudança.', '',
      'Data: ______________          Assinatura: ______________'
    ].join('\n');
    status('A declaração está pronta. Leia, imprima e assine.');
  };
  $('[data-g76-make]').addEventListener('click', make);
  $('[data-g76-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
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
