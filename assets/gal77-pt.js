(function () {
  var root = document.querySelector('[data-g73="tvia"]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var status = function (t) { $('[data-status]').textContent = t; };
  var doc = $('[data-doc]'), home = doc.parentNode;
  var val = function (k) { return $('[data-g73-' + k + ']').value.trim() || '______________'; };
  var nis = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' ₪'; };
  var fee = function () {
    var n = parseFloat($('[data-g73-sum]').value);
    var out = $('[data-fee]');
    if (!(n > 0)) { out.textContent = ''; return 0; }
    if (n > 39900) { out.textContent = 'O valor está acima do limite (₪39.900). Você pode reduzir o valor ou entrar com a ação no Tribunal de Magistrados (Beit Mishpat HaShalom).'; return n; }
    out.textContent = 'Taxa estimada: ' + nis(Math.max(50, n * 0.01));
    return n;
  };
  var make = function () {
    var n = fee(), d = $('[data-g73-date]').value;
    doc.textContent = [
      'Petição inicial - pequenas causas (rascunho)', '',
      'Autor: ' + val('name') + ', documento de identidade nº ' + val('tz'),
      'Endereço e telefone do autor: ' + val('addr'),
      'Réu: ' + val('def'),
      'Endereço do réu: ' + val('defaddr'),
      'Valor da causa: ' + (n > 0 ? nis(n) : '______________'), '',
      'O que aconteceu:',
      'Em ' + (d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR') : '______________') + ':',
      val('story'), '',
      'Pedido: que o réu seja condenado a pagar ao autor o valor da causa, mais as custas processuais.',
      'Provas anexadas: ' + val('proof'), '',
      'Declaro que os dados são verdadeiros.', '',
      'Data: ______________          Assinatura: ______________'
    ].join('\n');
    status(n > 39900 ? 'Observação: o valor está acima do limite das pequenas causas.' : 'O rascunho está pronto. Leia, faça as correções e copie para o formulário de entrada.');
  };
  $('[data-g73-sum]').addEventListener('input', fee);
  $('[data-g77-make]').addEventListener('click', make);
  $('[data-g77-copy]').addEventListener('click', function () {
    if (!doc.textContent) make();
    var fail = function () { status('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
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
