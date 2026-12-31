(function () {
  var root = document.querySelector('[data-g73^="g79"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]');
  var copy = function () {
    var fail = function () { status('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(doc.textContent).then(function () { status('Copiado.'); }, fail);
  };

  if (root.getAttribute('data-g73') === 'g79-tofes') {
    var boxes = $$('[data-g73-c]');
    var draw = function () {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.parentNode.textContent.trim(); });
      if (!picked.length) { doc.textContent = ''; status('Verifique o que se aplica a você.'); return; }
      doc.textContent = ['Restituição de imposto - o que preparar',
        '- Formulário 106 de cada empregador naquele ano',
        '- Cópia do seu documento de identidade com o anexo (sefach)',
        '- Dados da conta bancária',
        '- Documentos relacionados aos itens que você marcou:'].concat(picked.map(function (x) { return '  * ' + x; })).join('\n');
      status('Você marcou ' + picked.length + ' itens. Vale verificar a restituição de imposto.');
    };
    boxes.forEach(function (b) { b.addEventListener('change', draw); });
    $('[data-g79-copy]').addEventListener('click', function () {
      if (!doc.textContent) return status('Primeiro marque pelo menos um item.');
      copy();
    });
    draw();
    return;
  }

  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var make = function () {
    var heirs = $('[data-g73-heirs]').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!heirs.length) { doc.textContent = ''; status('Insira pelo menos um herdeiro.'); return false; }
    var sub = $('[data-g73-sub]').value.trim(), wish = $('[data-g73-wish]').value.trim();
    var lines = ['Testamento', '',
      'Eu, ' + val('name') + ', documento de identidade nº ' + val('tz') + ', residente em ' + val('addr') + ', em pleno uso das minhas faculdades mentais e por livre vontade, sem pressão ou influência de terceiros, determino o seguinte:', '',
      '1. Revogo por meio deste todo testamento anterior que eu tenha feito.',
      '2. Deixo meus bens da seguinte forma:'];
    heirs.forEach(function (h) { lines.push('   - ' + h); });
    var n = 3;
    if (sub) lines.push(n++ + '. Se um herdeiro não estiver vivo no momento da minha morte, sua parte passará para ' + sub + '.');
    if (wish) lines.push(n++ + '. Pedidos adicionais: ' + wish);
    lines.push('', 'Data: ______________          Assinatura do testador: ______________', '',
      'Confirmação das testemunhas (somente para testamento com testemunhas)',
      'Nós, abaixo assinados, confirmamos que em ______________ ' + val('name') + ' declarou diante de nós que este é o seu testamento e o assinou na nossa presença. Nem nós nem nossos cônjuges somos beneficiados por este testamento.', '',
      'Testemunha 1: nome ______________ documento nº ______________ assinatura ______________',
      'Testemunha 2: nome ______________ documento nº ______________ assinatura ______________');
    doc.textContent = lines.join('\n');
    status('A minuta está pronta. Para ter validade: copie tudo à mão ou assine na presença de duas testemunhas.');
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
