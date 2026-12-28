/* אני לא רובוט: תוכן הצעדים לפי מכשיר ומצב, במקום אחד. משמש את הדף (assets/negishut-robot.js)
   ואת קו הטלפון (tools/phone-worker). כל עובדה כאן נבדקה מול דפי העזרה הרשמיים של גוגל, אפל, hCaptcha ו-Cloudflare
   (ראו הסימון "נבדק לאחרונה" בדף /kelim/negishut/ani-lo-robot/). לא נוגעים בנוסח בלי לבדוק מחדש מול המקור.
   עובד בדפדפן (window.NegishutRobotCore) וב-node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NegishutRobotCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DEV = {
    win: 'computador Windows', mac: 'computador Mac', ios: 'iPhone ou iPad', and: 'celular Android'
  };
  var SR = {
    win: 'no seu leitor de tela (NVDA ou JAWS)',
    mac: 'no VoiceOver',
    ios: 'no VoiceOver',
    and: 'no TalkBack'
  };
  var MOVE = {
    win: 'Chegue a ela com a tecla Tab e marque com a barra de espaço',
    mac: 'Chegue a ela com Tab (ou com VO+seta direita) e marque com VO+Espaço',
    ios: 'Deslize para a direita até ser anunciada e toque duas vezes',
    and: 'Deslize para a direita até ser anunciada e toque duas vezes'
  };
  var TAP = {
    win: 'pressione Enter ou a barra de espaço',
    mac: 'pressione VO+Espaço',
    ios: 'toque duas vezes',
    and: 'toque duas vezes'
  };

  var APPLE = {
    ios: 'No iPhone ou iPad: Ajustes, seu nome no início da lista, Início de sessão e segurança, Verificação automática (Automatic Verification). Vem ativada por padrão. Se for desativada em um dispositivo, também fica desativada nos outros.',
    mac: 'No Mac: menu Apple, Ajustes do Sistema, seu nome, Início de sessão e segurança, Verificação automática (Automatic Verification). Vem ativada por padrão. Se for desativada em um dispositivo, também fica desativada nos outros.'
  };

  function steps(dev, sit) {
    var t = '', list = [];
    if (sit === 'box') {
      t = 'A caixa «Não sou um robô»';
      list = [
        'Procure a caixa ' + SR[dev] + ': ' + MOVE[dev] + '.',
        'Marque-a: ' + TAP[dev] + '. Se ouviu «You are verified» ou a caixa está marcada, terminou.',
        'Se abriu um desafio: veja os passos de «desafio de imagens». Mude a resposta da segunda pergunta.',
        'Se o leitor de tela não entrar nos campos, ative manualmente seu modo de formulários (o Google indica que isso ajuda).',
        'Quando a verificação expira («Verification expired»), marque a caixa novamente. É melhor fazer a verificação no final, antes de clicar em enviar.'
      ];
    } else if (sit === 'img') {
      t = 'Desafio de imagens: mude para o desafio de áudio';
      list = [
        'No desafio, procure um botão com um ícone de fones de ouvido; o leitor de tela o anuncia como «audio» ou «get an audio challenge». ' + (dev === 'win' || dev === 'mac' ? 'Você pode passar de um botão a outro com Tab.' : 'Deslize para a direita até ser anunciado.') + ' Selecione-o.',
        'Pressione Play e ouça os dígitos.',
        'Digite os dígitos no campo de texto que segue o botão. Se o foco não estiver ali, ' + (dev === 'win' || dev === 'mac' ? 'pressione Tab.' : 'deslize até o campo.'),
        'Dentro do campo, pressione R para ouvir de novo desde o início (funciona com o teclado). Também há um botão para pedir outro desafio de áudio.',
        'Pressione Enter ou «Verify». Uma resposta incorreta traz um novo desafio e uma correta marca a caixa.',
        'Se o áudio não tocar, você pode baixar o arquivo pelo link que aparece no desafio.',
        'Não há nenhum botão de áudio? Não insista. Passe para os três últimos caminhos: a ajuda de uma pessoa, a linha telefônica da entidade ou a carta pronta que está mais abaixo na página.'
      ];
    } else if (sit === 'blk') {
      t = 'Aviso de «tráfego incomum» ou «consultas automatizadas»';
      list = [
        'Não é culpa sua. Segundo o Google, o aviso aparece quando a rede parece estar enviando tráfego automático, mesmo que você seja uma pessoa de verdade.',
        'Se houver uma VPN ou um proxy ativo, desconecte-o e tente novamente.',
        'O aviso é comum em redes compartilhadas (escola, empresa, instituto). Tente outra rede, por exemplo os dados móveis.',
        'Verifique se o navegador está atualizado e se o JavaScript está ativado.',
        'O aviso costuma incluir uma verificação, e ao resolvê-la ele desaparece. Se aparecer, veja «desafio de imagens».',
        'Se ele se repetir várias vezes: pode ser causado pelo provedor ou por um programa malicioso. Peça a um técnico que verifique o computador ou entre em contato com seu provedor de internet.'
      ];
    } else if (sit === 'hc') {
      t = 'hCaptcha: existe uma opção oficial de acessibilidade';
      list = [
        'Em vez do desafio de imagens, os sites que a ativaram oferecem no menu do widget a opção «Accessibility Challenge», baseada em texto.',
        'Segunda opção: cadastre-se para acessibilidade no hCaptcha, na página oficial de acessibilidade (hcaptcha.com/accessibility). Você receberá um cookie criptografado que permite passar várias vezes ao dia sem desafio visual, e que é renovado de vez em quando ao fazer login.',
        'O cadastro é feito na página do hCaptcha, não na nossa, e você também pode escrever para support@hcaptcha.com.'
      ];
    } else if (sit === 'cf') {
      t = 'Cloudflare: «Verificando se você é humano»';
      list = [
        'Normalmente não há nada para resolver. Segundo a Cloudflare, o widget (Turnstile) pode ser uma caixa de seleção, não interativo ou invisível.',
        'Se aparecer uma caixa de seleção, ' + MOVE[dev] + '.',
        'A Cloudflare declara que o widget cumpre o nível AA das WCAG 2.2.',
        'Se travar em um site específico, use a carta pronta e entre em contato com o coordenador de acessibilidade desse site.'
      ];
    } else {
      t = 'Arrastar uma peça, girar uma imagem ou um desafio sem áudio';
      list = [
        'Não temos uma forma autônoma de resolver um desafio desses, e não recomendamos extensões nem serviços que resolvam a verificação no seu lugar.',
        'Peça a uma pessoa próxima que ajude você apenas no momento da verificação.',
        'Ligue para a central de atendimento da entidade (banco, caixa de saúde, agência) e peça para concluir o procedimento por telefone.',
        'Envie ao coordenador de acessibilidade do site a carta pronta que está mais abaixo na página. Um site aberto ao público em Israel deve ser acessível e, segundo o Kol Zchut, quem é avisado de um descumprimento deve corrigi-lo em 60 dias.'
      ];
    }
    var extra = '';
    if (APPLE[dev]) {
      extra = APPLE[dev] + ' Se mesmo assim aparecerem verificações, confira se você entrou na sua Apple Account e se o dispositivo está atualizado. Pode ser que o site não suporte o recurso.';
    }
    return { title: t, device: DEV[dev], items: list, extra: extra };
  }

  return {
    DEV: DEV,
    DEV_KEYS: ['win', 'mac', 'ios', 'and'],
    SIT_KEYS: ['box', 'img', 'blk', 'hc', 'cf', 'stk'],
    steps: steps
  };
}));
