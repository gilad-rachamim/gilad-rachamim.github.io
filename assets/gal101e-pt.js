(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'Bacharelado', ma: 'Mestrado', phd: 'Doutorado de via direta ou medicina' }[deg];
      var line = function (y, pts) {
        return 'Ano ' + y + ': ' + pts + ' pontos de crédito tributário' + (y === 2026 ? ', até ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', terminado em ' + end + ': o benefício está em ' + years + ' anos fiscais';
      } else if (deg === 'phd') {
        head = name + ', terminado em ' + end + ': um ponto no primeiro ano e meio ponto no segundo';
        items = ['A partir de ' + (end + 1) + ' ou em ' + (end + 2) + ', como você escolher.', 'Primeiro ano: 1 ponto, segundo ano: 0,5 ponto.'];
      } else {
        head = name + ', terminado em ' + end + ': um ano fiscal à sua escolha';
        items = ['Você escolhe entre ' + (end + 1) + ' e ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' pontos de crédito tributário no mesmo ano.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'Pedido de benefício de desemprego', lida: 'Pedido de salário-maternidade', pgia: 'Pedido de diferenças do subsídio por acidente de trabalho', tium: 'Coordenação de contribuições ao seguro' }[w];
      head = 'Olá, preciso que você transmita o Formulário 100 ao Bituach Leumi (Seguro Nacional) referente a ' + what + '. Nome: ____ número de identidade: ____. Agradeço a confirmação e a data da transmissão. Obrigado.';
      items = [{
        avt: 'Você pode fazer o pedido separadamente; o formulário chega diretamente do empregador.',
        lida: 'Também pode ser enviado durante a gravidez, se você tiver parado de trabalhar, não antes de 9 semanas antes da data prevista do parto.',
        pgia: 'O pedido de diferenças deve ser apresentado em até 12 meses a partir do pagamento das diferenças salariais.',
        tium: 'Para coordenação, o Formulário 100 é aceito por transmissão eletrônica, exceto em casos excepcionais.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'Insira um valor, número de pagamentos e percentuais válidos'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'Sem juros: ' + fmt(s / n) + ' ₪ por mês';
      items = ['Taxa de abertura: ' + fmt(f) + ' ₪, você recebe na prática ' + fmt(s - f) + ' ₪',
        'No banco: ' + fmt(m) + ' ₪ por mês, juros totais ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'Diferença a favor da opção sem juros: ' + fmt(diff) + ' ₪' : 'Com esses números, o banco sai mais barato em ' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'Há duas formas de consultar a sua própria situação';
        items = ['Online: um serviço do governo, após identificação nacional.', 'Por telefone: *3450, atendimento automático 24 horas por dia.', 'Sabe de um caso na Autoridade de Execução e Cobrança? Consulte também pelo *35592.'];
      } else if (w === 'child') {
        head = 'Para um filho menor, verifique por telefone';
        items = ['*3450, a central de atendimento da Autoridade de População, 24 horas por dia.', 'As informações são fornecidas sobre filhos menores de 18 anos.'];
      } else {
        head = 'Não existe essa verificação para outro adulto';
        items = ['Eles consultam por conta própria, online ou pelo *3450.', 'Um credor em um processo do Escritório de Execução (Hotza\'a LaPoal) que solicita uma ordem apresenta o Formulário 506 com declaração juramentada.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'Não foi possível copiar. Selecione o texto e copie manualmente.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado.'; }, fail);
  });
})();
