/* אימות זהות לעיוורים באפליקציות: אשף בחירה ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('ni-out');
  if (!out) return;

  /* כל פריט כאן נבדק מול דף רשמי של השירות ב-23.11.2026. מה שלא נמצא במקור לא נכתב. */
  var DATA = {
    bank: {
      title: 'Bancos: Hapoalim e Leumi',
      items: [
        '<b>Banco Hapoalim.</b> Segundo a declaração de acessibilidade do banco, o site e o aplicativo atendem à norma israelense 5568 no nível AA, e o banco recomenda a versão mais recente do NVDA. Atualmente três operações do aplicativo estão isentas de acessibilidade: abrir uma conta, depositar um cheque e escanear o documento de identidade no bit. Alternativas, segundo o banco: abertura de conta quando um representante do banco visita você em casa (é combinada pela caixa de e-mail do responsável de acessibilidade), depósito de cheques nos caixas eletrônicos da agência ou com um representante, e, para o documento de identidade no bit: ligue para *6428 para combinar uma visita.',
        '<b>Responsável de acessibilidade no Hapoalim.</b> mailbox.negishut@poalim.co.il (resposta em 2 dias úteis, segundo o banco), telefone *2407 ou 03-6532407. O formato acessível é entregue de graça às pessoas com deficiência.',
        '<b>Banco Leumi.</b> Segundo a declaração de acessibilidade (atualizada em 30.03.2025), o site é adaptado a leitores de tela e testado com NVDA e JAWS. O depósito de cheques no aplicativo e a assinatura gráfica estão isentos de acessibilidade. Para assinar: ligue para *5522 ou para 03-9545522 e um representante ajuda você.',
        '<b>Responsável de acessibilidade no Leumi.</b> Negishut.Leumi@BankLeumi.co.il, para relatos e solicitações de informação em formato acessível.',
        '<b>O que não encontramos.</b> Nenhum dos dois bancos detalha em sua declaração de acessibilidade uma alternativa não visual ao código de uso único ou à verificação no aplicativo. Se você ficar bloqueado, envie ao responsável de acessibilidade a carta abaixo e peça uma alternativa.'
      ],
      src: [
        ['Declaração de acessibilidade do banco Hapoalim (em hebraico)', 'https://www.bankhapoalim.co.il/he/accessibility'],
        ['Declaração de acessibilidade do banco Leumi (em hebraico)', 'https://www.leumi.co.il/he/Articles/10221']
      ]
    },
    hmo: {
      title: 'Caixas de saúde: Leumit e Maccabi',
      items: [
        '<b>Leumit.</b> O código de acesso de uso único é enviado por SMS para o celular cadastrado no Leumit. Digite o documento de identidade e o celular, e depois o código. Segundo o Leumit, o código vale por um tempo limitado (não é especificado). Sem celular cadastrado: ligue para *507 ou vá a uma agência. Quem não tem celular cadastrado pode, por enquanto, entrar com senha. Suporte: 1-700-550-800 (de domingo a quinta-feira, de 7:00 a 19:30; sexta-feira e vésperas de feriado, de 7:00 a 12:30). Se o código não chegar, o Leumit aconselha verificar o sinal do celular e a conexão de rede.',
        '<b>Maccabi.</b> Desde 10.02.2025 não é mais necessária senha pessoal. Você entra com o documento de identidade, escolhendo o acesso com código de uso único e depois SMS ou mensagem de voz. O código vale 5 minutos. É possível escolher outro número cadastrado no Maccabi. No aplicativo também é possível o acesso rápido com impressão digital ou reconhecimento facial. A linha de atendimento «Maccabi sem interrupção» é o *3555 (a página não indica que ela trate do código de uso único).',
        '<b>Responsável de acessibilidade no Maccabi.</b> negishut@mac.org.il; o Maccabi indica que responde em 14 dias e pede o nome completo e o número do documento de identidade. Segundo o Maccabi, os postos de voz «Maccabi Li» têm entrada para aparelhos auditivos para pessoas cegas, a linha telefônica tem menu de voz e o aplicativo atende ao nível AA, mas ainda nem todas as telas e arquivos são acessíveis. Declaração atualizada em 13.02.2023.',
        '<b>Responsável de acessibilidade no Leumit.</b> Segundo a declaração de acessibilidade, o contato é feito pelo formulário do site ou pela central de atendimento *507. Lá não constam dados de contato direto de um responsável.',
        '<b>Clalit.</b> Não encontramos uma página oficial adequada, por isso não escrevemos nada aqui sobre ela.'
      ],
      src: [
        ['Leumit: acesso com código de uso único (em hebraico)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Leumit: declaração de acessibilidade (em hebraico)', 'https://www.leumit.co.il/en/accessability/regarding-accessability/'],
        ['Maccabi: ingresso com código de uso único (em hebraico)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/'],
        ['Maccabi: declaração de acessibilidade (em hebraico)', 'https://www.maccabi4u.co.il/31276/23554/accessibility/access_services/']
      ]
    },
    gov: {
      title: 'gov.il e identificação nacional',
      items: [
        'Segundo um guia publicado no gov.il (guia de acesso ao serviço de carteira de motorista esportiva, e não a página de ajuda geral), o sistema nacional de identificação oferece duas formas de entrada: número do documento de identidade e código curto por SMS, ou número do documento de identidade e senha permanente escolhida no cadastro. Se você lembrar da senha, pode entrar sem esperar nenhuma mensagem.',
        'Se o código SMS não chegar, a página de acesso tem um botão de «Ajuda». Ele abre um formulário: nome, telefone, e-mail e uma breve descrição do problema, e depois um representante entra em contato com você.',
        '<b>O que não conseguimos verificar.</b> A declaração de acessibilidade do gov.il bloqueou nossa leitura automática, e os números de suporte não foram verificados em uma página oficial; por isso não aparecem aqui. Se você precisar de um número, procure-o na própria página de acesso.'
      ],
      src: [
        ['Guia de acesso no gov.il (PDF, em hebraico)', 'https://www.gov.il/BlobFolder/service/sport_driving_license_renewal_application/he/identification_system_guide.pdf']
      ]
    },
    sms: {
      title: 'Código SMS que não chega ou é difícil de digitar',
      items: [
        '<b>No iPhone.</b> Segundo a Apple, quando um código chega por mensagem, ele aparece acima do teclado e basta tocar nele para usar. Isso funciona apenas em «determinados sites e apps», que a Apple não especifica. Assim você evita ditar ou digitar o código em voz alta.',
        '<b>No Leumit.</b> Se o código não chegar, verifique o sinal do celular e a conexão com a rede; sem número cadastrado, ligue para *507.',
        '<b>No Maccabi.</b> Você pode escolher uma mensagem de voz em vez do SMS; o código vale 5 minutos. Também pode escolher outro número cadastrado com eles.',
        '<b>Identificação nacional.</b> Se o código não chegar, o botão de «Ajuda» da página de acesso abre um formulário.',
        '<b>No Android.</b> Não encontramos um documento oficial atualizado sobre o preenchimento automático de códigos SMS, por isso não escrevemos nada a respeito.',
        'Nunca entregue o código a alguém que liga pedindo por ele, mesmo que se apresente como representante do banco ou da operadora de saúde. O código é só para você.'
      ],
      src: [
        ['Apple: preenchimento automático de código recebido por mensagem', 'https://support.apple.com/guide/iphone/iphc89a3a3af/ios'],
        ['Leumit: código de uso único (em hebraico)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Maccabi: ingresso com código de uso único (em hebraico)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/']
      ]
    },
    twostep: {
      title: 'Verificação em duas etapas (conta do Google)',
      items: [
        'Segundo o Google, a segunda etapa pode ser um destes métodos: aviso do Google no dispositivo, chave de acesso (passkey) ou chave de segurança, um app de códigos como o Google Authenticator, código por SMS ou ligação de voz, código QR e códigos de backup. Assim você pode escolher o que funciona com o seu leitor de tela.',
        '<b>Códigos de backup.</b> Você pode criar a qualquer momento um novo conjunto de 10 códigos de 8 dígitos. Cada código deixa de funcionar após um uso, e a verificação em duas etapas precisa estar ativada. Crie-os em Conta do Google, Segurança, Verificação em duas etapas, Códigos de backup. Guarde-os em um lugar seguro.',
        '<b>Chave de segurança.</b> Segundo o Google, uma chave FIDO1 ou FIDO2 serve como segunda etapa. Se você não conseguir usar uma chave, gere um código em g.co/sc em um dispositivo que já tenha a sessão iniciada na conta.',
        'A página não determina qual método é «o mais acessível», porque o Google não diz isso. Teste os métodos com seu leitor de tela quando estiver com a sessão iniciada e sem pressa.'
      ],
      src: [
        ['Google: verificação em duas etapas', 'https://support.google.com/accounts/answer/185839'],
        ['Google: códigos de backup', 'https://support.google.com/accounts/answer/1187538'],
        ['Google: chave de segurança', 'https://support.google.com/accounts/answer/6103523']
      ]
    },
    face: {
      title: 'Reconhecimento facial no iPhone (Face ID)',
      items: [
        'Segundo a Apple, um ajuste do iPhone remove a obrigação de olhar para o aparelho com os olhos abertos: Ajustes, Acessibilidade (Accessibility), Face ID e atenção (Face ID & Attention), e depois desative «Exigir atenção para Face ID» (Require Attention for Face ID). A Apple esclarece que esses ajustes vêm desativados por padrão se você ativou o VoiceOver ao configurar o iPhone pela primeira vez.',
        'Importante: este ajuste é diferente das «Funções que detectam a atenção» (Attention Aware), que ficam em Ajustes, Face ID e código.',
        '<b>No Maccabi.</b> O acesso com reconhecimento facial ou impressão digital no app é uma opção prática, não uma obrigação. Você pode usar um código de uso único no lugar.',
        '<b>O que não encontramos.</b> Nada nas páginas da Apple indica que o código do aparelho substitua o Face ID nesta função, por isso não escrevemos isso. Nos apps bancários não há nenhuma explicação oficial sobre uma alternativa ao reconhecimento facial ou à foto de um documento. Se um app exigir um escaneamento ou uma foto do rosto e isso não for possível, entre em contato com o responsável por acessibilidade e peça uma operação por telefone ou uma visita.'
      ],
      src: [
        ['Apple: Face ID e acessibilidade no iPhone', 'https://support.apple.com/guide/iphone/iph646624222/ios'],
        ['Apple: funções que detectam a atenção', 'https://support.apple.com/en-us/102216']
      ]
    }
  };

  function show(key, move) {
    var d = DATA[key];
    if (!d) return;
    var h = '<h3>' + d.title + '</h3><ul>';
    for (var i = 0; i < d.items.length; i++) h += '<li>' + d.items[i] + '</li>';
    h += '</ul><p class="nr-hint">Fontes oficiais (revisadas em 23.11.2026): ';
    for (var j = 0; j < d.src.length; j++) {
      h += (j ? ', ' : '') + '<a href="' + d.src[j][1] + '" rel="noopener">' + d.src[j][0] + '</a>';
    }
    h += '.</p>';
    out.innerHTML = h;
    if (move) out.focus();
  }
  var radios = document.querySelectorAll('input[name=ni-svc]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { show(this.value, false); });
  }

  /* ---------- מכתב ---------- */
  var TO = {
    poalim: { n: 'Banco Hapoalim', m: 'mailbox.negishut@poalim.co.il' },
    leumi: { n: 'Banco Leumi', m: 'Negishut.Leumi@BankLeumi.co.il' },
    maccabi: { n: 'Maccabi Serviços de Saúde', m: 'negishut@mac.org.il' },
    leumit: { n: 'Leumit Serviços de Saúde', m: '' },
    other: { n: '', m: '' }
  };
  var WHAT = {
    otp: 'Estou bloqueado na verificação com código de uso único e não há nenhuma alternativa que possa ser usada com um leitor de tela',
    face: 'O app exige reconhecimento facial ou uma foto, o que é impossível sem a visão',
    id: 'O app exige escanear ou fotografar um documento de identidade ou um cheque, o que é impossível sem a visão',
    screen: 'O leitor de tela lê mal algumas telas do app e não consigo concluir a verificação'
  };
  function letter() {
    var who = $('ni-who').value;
    var site = $('ni-site').value.trim() || TO[who].n || '[Nome do serviço]';
    var name = $('ni-name').value.trim();
    var t = 'Bom dia:\n\n' +
      'Sou uma pessoa cega e uso um leitor de tela. Tentei usar o serviço digital de «' + site + '» e encontrei um problema: ' + WHAT[$('ni-what').value] + '.\n\n' +
      'Por isso não consigo concluir a operação de forma autônoma.\n\n' +
      'Solicito:\n' +
      '1. Uma solução de verificação acessível, que possa ser usada com um leitor de tela.\n' +
      '2. Enquanto isso, um canal atendido por uma pessoa para concluir a operação, por exemplo por telefone ou presencialmente.\n' +
      '3. Um aviso de recebimento e uma data de correção.\n\n' +
      'Não peço que a verificação seja dispensada, mas que seja realizada de forma acessível. Um serviço destinado ao público deve ser acessível segundo a norma israelense 5568, por isso me dirijo a vocês.\n\n' +
      'Muito obrigado desde já pela atenção,\n' + (name || '[Nome]');
    $('ni-letter').value = t;
    links(t);
    var hint = $('ni-to');
    if (TO[who].m) {
      hint.textContent = 'E-mail do responsável, segundo a declaração de acessibilidade do serviço: ' + TO[who].m + '. ' + (who === 'maccabi' ? 'O Maccabi pede o nome completo e o número do documento de identidade. Acrescente você mesmo antes de enviar; nós não os guardamos.' : '');
    } else if (who === 'leumit') {
      hint.textContent = 'Leumit: use o formulário da declaração de acessibilidade do site ou a central de atendimento *507. Ali não constam dados de contato diretos de um responsável.';
    } else {
      hint.textContent = 'Os dados do responsável costumam constar na declaração de acessibilidade do serviço.';
    }
  }
  function links(t) {
    var enc = encodeURIComponent(t), who = $('ni-who').value;
    $('ni-mail').href = 'mailto:' + (TO[who].m || '') + '?subject=' + encodeURIComponent('Solicitação de uma solução de verificação acessível') + '&body=' + enc;
    $('ni-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['ni-who', 'ni-site', 'ni-what', 'ni-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('ni-letter').addEventListener('input', function () { links(this.value); });
  $('ni-copy').addEventListener('click', function () {
    var m = $('ni-lt-msg'), ta = $('ni-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'A carta foi copiada.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'A cópia automática não funcionou. O texto está selecionado; pressione Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
