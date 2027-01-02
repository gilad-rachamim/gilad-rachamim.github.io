/* hashpaa.js – כלי חלק ב' בקורס "תקשורת מקרבת": השפעה באהבה.
   כלים לפי data-kli: sheela (מחולל שאלות), lo-rotze (מה עומד מאחורי "לא רוצה"), tikun (תיקון אחרי ריב),
   regesh (תוכנית עצירה לפני שמתפוצצים), guf (שפת גוף וטון), naar (שיחה עם מתבגר), misgur (מסגור מחדש),
   mitlabet (המתלבט – משא ומתן באהבה).
   מיזם הכלים של גילעד רחמים. בלי שרת ובלי AI – תבניות לפי מגדר, והכול נשאר בטלפון (localStorage). */
(function () {
  'use strict';
  var root = document.getElementById('hs-tool');
  if (!root) return;
  var KLI = root.getAttribute('data-kli') || 'sheela';
  var LS = 'hashpaa_v1_' + KLI;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('hashpaa_' + KLI.replace('-', '_'), { how: how }); } catch (e) {} }
  function G(g, m, f) { return g === 'f' ? f : m; }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label><select id="hs-' + id + '" data-k="' + id + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }
  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label>' + (hint ? '<small id="hs-' + id + '-h">' + hint + '</small>' : '') +
      '<input id="hs-' + id + '" data-k="' + id + '" type="text" maxlength="90" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hs-' + id + '-h"' : '') + '></div>';
  }
  var GEN = [['m', 'Masculino'], ['f', 'Feminino']];

  /* ---------- 1. אומנות השאלה ---------- */
  var WHO_Q = [['kid', 'Criança (até 10 anos)'], ['teen', 'Adolescente'], ['student', 'Aluno ou aluna'], ['spouse', 'Casal'], ['worker', 'Funcionário, colega ou cliente']];
  var GOAL = [['understand', 'Entender o que realmente aconteceu'], ['solve', 'Que a pessoa encontre sozinha uma solução'], ['motivate', 'Que ela queira por livre vontade (pergunta da escala)'], ['reflect', 'Que reflita sobre o que aconteceu e repare o dano']];
  function sheela(d) {
    var g = d.g, me = d.me, t = d.topic || 'o que aconteceu', kid = d.who === 'kid';
    var open = { kid: 'Vamos, sentemos um pouco, só você e eu. ', teen: 'Você tem cinco minutos? Não vim para dar sermão. ', student: 'Queria ouvir você, sem anotações e sem castigos. ', spouse: 'Queria saber pelo que você está passando. ', worker: 'Gostaria de ouvir o seu ponto de vista. ' }[d.who];
    var Q = {
      understand: [
        [open + 'Conte-me tudo sobre ' + t + '. O que aconteceu?', 'Uma pergunta aberta que começa com «o que» ou «como» convida a contar. «Por que» soa como acusação.'],
        ['E o que foi mais difícil para você em tudo isso?', 'Vamos ao cerne da questão, não aos detalhes.'],
        ['E o que você sentiu naquele momento?', kid ? 'Uma criança pequena nem sempre sabe dar nome a uma emoção. Você pode sugerir: «Você ficou com raiva? Triste?»' : 'Uma emoção dita em voz alta se acalma. Uma emoção da qual não se fala explode mais tarde.'],
        ['Se entendi bem, você sentiu que… É isso? Tem mais alguma coisa?', 'Repetimos em poucas palavras e depois perguntamos «Tem mais alguma coisa?». O essencial muitas vezes aparece na segunda vez.']
      ],
      solve: [
        [open + 'O que você acha que poderia ajudar você com ' + t + '?', 'Cada pessoa é especialista na própria vida. Uma solução que a própria pessoa encontrou é uma solução que se cumpre.'],
        ['O que você já tentou? O que funcionou um pouco?', 'Buscamos o que já funciona, mesmo que um pouco. Isso fortalece a confiança.'],
        ['Se você tivesse uma varinha mágica, como isso seria?', kid ? 'Uma pergunta de imaginação ajuda crianças pequenas que não sabem responder «Qual é a solução?».' : 'Uma pergunta que liberta do «não há nada a fazer» e mostra o que a outra pessoa realmente quer.'],
        ['Qual é o menor passo que poderíamos dar amanhã mesmo?', 'Basta um pequeno passo para que as coisas comecem a andar, e isso aumenta a chance de conseguir.'],
        ['Como posso ajudar você com isso?', 'Perguntamos em vez de decidir pela outra pessoa. A ajuda que foi pedida é a ajuda que se aceita.']
      ],
      motivate: [
        [open + 'De 1 a 10, qual é a importância disso para você ' + t + '?', 'A pergunta da escala: não se discute o número, mesmo que seja baixo.'],
        ['E por que não menos? Por que não um 2?', 'Aqui está o segredo: é a própria pessoa que explica por que, apesar de tudo, isso importa para ela. As razões saem da boca dela, não da sua.'],
        ['O que faria subir um ponto?', 'Não pedimos um 10. Um único ponto é um passo em que a pessoa acredita.'],
        ['O que você ganha com isso, você mesmo, não eu?', 'Mudamos o objetivo de «para mamãe e papai» para «para mim».'],
        ['O que daria vontade de começar?', 'Uma pergunta que revela a condição da outra pessoa. Às vezes é bem pequena: um amigo, outro horário, música de fundo.']
      ],
      reflect: [
        [open + 'O que realmente aconteceu com ' + t + '? Me conte como você viveu isso.', 'Primeiro ouvimos o seu ponto de vista. Quem sente que é ouvido está disposto a pensar também no ponto de vista do outro.'],
        ['O que você acha que a outra pessoa sentiu?', 'Não dizemos o que ela fez. Perguntamos, e a pessoa descobre por si mesma.'],
        ['Se você estivesse de novo naquele momento, o que faria de outra maneira?', 'Esta pergunta ensina mais do que qualquer castigo: a própria pessoa prepara a próxima vez.'],
        ['O que pode ser feito agora para repará-lo?', 'Uma reparação que a pessoa escolheu devolve o respeito próprio. Uma reparação imposta humilha.']
      ]
    }[d.goal];
    var no = ['Por que você fez isso?!', 'Você sabe muito bem que isso não está certo, não é?', 'Quantas vezes eu já disse isso a você?', 'Pelo menos você entende o que fez?'];
    return { title: 'Suas perguntas sobre ' + t, steps: Q.map(function (x) { return { q: x[0], w: x[1] }; }), no: no };
  }

  /* ---------- 2. "לא רוצה" זה צורך ---------- */
  var SIT = [['shiurim', 'fazer a lição de casa'], ['miklachat', 'tomar banho'], ['lishon', 'ir para a cama'], ['gan', 'ir para a creche ou para a escola'], ['lesader', 'arrumar o quarto'], ['lehitlabesh', 'se vestir de manhã'], ['kita', 'trabalhar em sala de aula (para um aluno)'], ['seuda', 'vir para o almoço em família'], ['other', 'outra coisa (escreva abaixo)']];
  var AGE = [['katan', 'Pequeno (2–6 anos)'], ['yeled', 'Criança (7–11 anos)'], ['naar', 'Adolescente (12 anos ou mais)']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  function loRotze(d) {
    var g = d.g, me = d.me, act = d.sit === 'other' ? (d.act || 'fazer isso') : SITN[d.sit].replace(/ \(.*\)$/, '');
    var come = 'Vamos', young = d.age !== 'naar';
    var N = [
      { n: 'O corpo: cansaço, fome ou sobrecarga', sign: 'O «não» chega no fim do dia, com irritabilidade ou choro, mesmo diante de coisas que normalmente saem com facilidade.', ask: 'Está ' + G(g, 'cansado', 'cansada') + '? Está com fome?', say: 'Acho que o seu corpo já não aguenta mais. ' + come + ', comemos algo pequeno, descansamos cinco minutos e depois seguimos com isto: ' + act + '.' },
      { n: 'Custa parar algo divertido', sign: 'Está no meio da brincadeira, diante de uma tela ou com amigos, e a resposta é «Mais um minutinho!».', ask: 'Quanto tempo você precisa para terminar o que está fazendo?', say: 'É difícil parar no meio, eu sei. Termine esta etapa e depois seguimos com isto: ' + act + '. Aviso você em cinco minutos.' },
      { n: 'Quer decidir por si ' + G(g, 'mismo', 'misma'), sign: 'A resistência é forte justamente quando se pede «agora mesmo», e desaparece quando a ideia é sua.', ask: 'Quando você quer ' + act + '?', say: young ? 'Você decide: ' + act + ' agora, ou depois da história.' : 'Confio em você para planejar. Em que momento de hoje é melhor ' + act + '?' },
      { n: 'Acha difícil ou tem medo de fracassar', sign: 'Diz «É chato», «Não sei» ou «Que bobagem», e adia de novo a mesma coisa, uma vez após outra.', ask: 'Qual é a parte mais difícil disso para você?', say: 'Parece que isso está sendo difícil para você. ' + come + ', fazemos só a primeira parte juntos, e depois vemos.' },
      { n: 'Precisa de proximidade e atenção', sign: 'O «não» chega justamente quando você está ocupado, no telefone ou com um irmãozinho.', ask: 'Quer que façamos juntos?', say: young ? come + ', fazemos juntos. Estou com você, e enquanto isso me conte como foi seu dia.' : 'Estou aqui. Quer que primeiro conversemos um pouco?' },
      { n: 'Aconteceu algo desagradável', sign: 'Uma resistência nova, que antes não existia, ou um medo ligado a um lugar ou a uma pessoa.', ask: 'Aconteceu algo? Há algo nisso que seja desagradável para você?', say: 'Vejo que ultimamente isso não está dando certo para você. Não estou ' + G(me, 'enojado', 'enojada') + ', quero entender. O que é difícil para você?' }
    ];
    if (!young) N.splice(2, 0, { n: 'Respeito e autonomia', sign: 'É adolescente, e cada pedido soa para ele como se o tratassem como uma criança pequena, sobretudo na frente de outros.', ask: 'Como você gostaria que conversássemos sobre isso?', say: 'Não quero ficar em cima de você. Me diga como você pensa ' + act + ', e confio em você.' });
    if (d.sit === 'kita') N.push({ n: 'O que acontece na sala de aula', sign: 'O aluno chama a atenção, ou fica quieto justamente quando todos olham.', ask: 'O que ajudaria você a trabalhar durante a aula?', say: 'Quero que você vá bem na aula. ' + come + ', no recreio pensamos juntos o que pode ajudar. Enquanto isso, comece só pela primeira pergunta.' });
    return { title: 'O que se esconde por trás do «não» a ' + act, needs: N };
  }

  /* ---------- 3. תיקון אחרי ריב ---------- */
  var WHO_T = [['kid', 'Meu filho ou minha filha'], ['teen', 'Meu filho ou filha adolescente'], ['spouse', 'Meu parceiro ou minha parceira'], ['student', 'Aluno ou aluna'], ['friend', 'Amigo ou familiar'], ['worker', 'Funcionário ou colega de trabalho']];
  var WHAT = [['tzaak', 'Gritei'], ['aliv', 'Disse algo ofensivo'], ['onesh', 'Castiguei por raiva'], ['havtacha', 'Não cumpri minha promessa'], ['hikshiv', 'Não ouvi e minimizei'], ['other', 'Outra coisa (escreva abaixo)']];
  function tikun(d) {
    var g = d.g, me = d.me, kids = d.who === 'kid' || d.who === 'teen' || d.who === 'student';
    var did = {
      tzaak: ['Gritei com a pessoa', 'medo, humilhação, ou a sensação de que eu não estava vendo de verdade', 'quando sentir que estou começando a ficar bravo, vou dizer «Preciso de um minuto», vou respirar lá fora e depois conversamos'],
      aliv: ['Disse algo ofensivo à pessoa', 'humilhação, e talvez a impressão de que eu realmente penso isso de você, o que não é verdade', 'mesmo que esteja ' + G(me, 'enojado', 'enojada') + ', vou falar sobre o que aconteceu, não sobre você'],
      onesh: ['Coloquei um castigo num momento de raiva, sem ouvir', 'injustiça, e a sensação de que não teve a chance de se explicar', 'primeiro vou ouvir, e só quando estivermos calmos decidiremos juntos o que fazer'],
      havtacha: ['Prometi algo e não cumpri minha palavra', 'decepção, e talvez a ideia de que não se pode contar comigo', 'só vou prometer o que estiver ' + G(me, 'seguro', 'segura') + ' de poder cumprir, e se algo mudar, avisarei com antecedência'],
      hikshiv: ['Não ouvi com atenção e minimizei o que dizia', 'que o que é importante para você não é importante para mim', 'quando você vier falar comigo, vou deixar o telefone de lado e ouvir até o fim'],
      other: [d.other || 'Machuquei você', 'dor, e talvez confusão', 'terei cuidado, e se voltar a acontecer, vou parar e corrigir logo']
    }[d.what];
    var S = [
      { t: 'Escolhemos um momento tranquilo', q: 'Você tem um momento? Gostaria de dizer algo importante a você.', w: 'Não no calor da raiva, nem na frente de outros. Quando cada um tiver se acalmado, mesmo que tenha passado um dia.' },
      { t: 'Nomeamos o que fizemos, sem «mas»', q: 'Quero pedir desculpas. ' + did[0] + '. Não foi certo, mesmo que eu estivesse ' + G(me, 'alterado', 'alterada') + '.', w: 'Uma frase clara sobre o que eu fiz. Sem «mas» e sem «você também». O «mas» apaga tudo o que foi dito antes.' },
      { t: 'Reconhecemos o que a outra pessoa sentiu', q: 'Imagino que você sentiu ' + did[1] + '. Foi assim?', w: 'Perguntamos, não decretamos. Se ' + G(g, 'él', 'ella') + ' corrige, ouvimos. É o momento em que a conexão volta.' },
      { t: 'Dizemos o que será diferente', q: 'Da próxima vez, ' + did[2] + '.', w: 'Um pedido de desculpas sem mudança são só palavras. Prometa algo pequeno e claro que você realmente consiga cumprir.' },
      { t: 'Pedimos, não exigimos', q: 'Há algo que ajudaria você agora? E se ainda não estiver ' + G(g, 'listo', 'lista') + ' para perdoar, não tem problema. Eu espero' + (kids ? ', e quero bem a você, aconteça o que acontecer' : '') + '.', w: 'O perdão é um presente, não uma dívida. Quem exige «Pronto, me perdoe logo» volta a pressionar.' }
    ];
    if (d.who === 'student') S[4].q = 'Há algo que ajudaria você agora? Você é importante para mim, e quero que vá bem na aula.';
    if (d.who === 'worker') S[4].q = 'Há algo que ajudaria você agora? Para mim é importante que sigamos trabalhando bem juntos.';
    var no = ['Desculpa, mas você começou.', 'Desculpa se isso ofendeu você.', 'Bom, já pedi desculpas, o que mais você quer?', 'Se você não tivesse… eu não teria precisado gritar.'];
    return { title: 'Seu pedido de desculpas', steps: S, no: no };
  }

  /* ---------- 4. רגע לפני שמתפוצצים (ויסות רגשי של ההורה) ---------- */
  var TRIG = [['balagan', 'Bagunça, barulho e gritaria em casa'], ['chutzpa', 'Insolência ou desprezo'], ['achim', 'Briga entre irmãos'], ['boker', 'O estresse da manhã'], ['shiurim', 'A lição de casa'], ['lo-shomea', 'Não me dão ouvidos, pela décima vez'], ['zug', 'Discussão com meu parceiro ou minha parceira']];
  var SIGN = [['lev', 'Meu coração dispara'], ['kol', 'Minha voz sobe'], ['chom', 'Calor no rosto e no peito'], ['lesat', 'Aperto o maxilar ou as mãos'], ['machshava', 'Um pensamento como «Fazem isso de propósito comigo»']];
  var PAUSE = [['nshima', 'Uma respiração longa: 4 segundos para inspirar, 6 para expirar'], ['yetzia', 'Sair do quarto por um minuto'], ['mayim', 'Tomar devagar um copo de água'], ['sfira', 'Contar devagar até dez'], ['yeshiva', 'Sentar e baixar a voz']];
  var TRN = {}; TRIG.forEach(function (x) { TRN[x[0]] = x[1]; });
  function regesh(d) {
    var g = d.g, me = d.me, kid = d.trig !== 'zug', calm = G(me, 'calmado', 'calmada');
    var other = kid ? 'seus filhos' : 'seu parceiro ou sua parceira';
    var sign = { lev: 'meu coração começa a disparar', kol: 'percebo que minha voz está subindo', chom: 'sinto calor no rosto e no peito', lesat: 'aperto o maxilar ou as mãos', machshava: 'digo para mim: «fazem isso de propósito comigo»' }[d.sign];
    var pause = {
      nshima: 'Faço três respirações longas: quatro segundos para inspirar e seis para expirar. A expiração longa acalma o corpo.',
      yetzia: 'Saio por um minuto para um lugar tranquilo (a cozinha, a varanda ou até o banheiro)' + (kid ? ', se as crianças estiverem seguras sozinhas por um minuto.' : ', e digo quando volto.'),
      mayim: 'Tomo devagar um copo de água. Isso dá ao corpo algo para fazer e à cabeça um minuto para pensar.',
      sfira: 'Conto devagar até dez, sem dizer nada enquanto isso.',
      yeshiva: 'Sento, baixo os ombros e falo em voz baixa. É difícil gritar sentado.'
    }[d.pause];
    var back = {
      balagan: 'Agora estou ' + calm + '. Há muito barulho aqui e preciso de um pouco de calma. O que cada um pode fazer para que seja mais agradável estar aqui?',
      chutzpa: 'Agora estou ' + calm + '. O que você disse há pouco me magoou. Quero ouvir o que irrita você, mas de um jeito que respeite nós dois.',
      achim: 'Agora estou ' + calm + '. Não sou ' + G(me, 'juez', 'jueza') + ' para decidir quem começou. Cada um vai me contar o que aconteceu e buscamos uma solução juntos.',
      boker: 'Agora estou ' + calm + '. A manhã é estressante para todos. Qual é a próxima coisa a fazer? Vamos, fazemos juntos.',
      shiurim: 'Agora estou ' + calm + '. Parece que a lição de casa está sendo difícil para você. Qual é a parte mais difícil? Começamos por ela, juntos.',
      'lo-shomea': 'Agora estou ' + calm + '. Eu me aproximo de você, porque de longe não funciona, e preciso que faça isso agora. O que ajudaria você a começar?',
      zug: 'Agora estou ' + calm + '. O que me importa é o que você diz. Vamos tentar de novo: o que é mais importante para você nisso?'
    }[d.trig];
    var S = [
      { t: 'Percebemos o sinal', q: 'Quando ' + sign + ', esse é meu sinal para parar.', w: 'A raiva começa no corpo antes de chegar à boca. Quem conhece seu sinal para dois segundos antes da explosão, e não depois.' },
      { t: 'Dizemos em voz alta', q: 'Sinto que estou começando a ficar bravo; preciso de um minuto e depois conversamos.', w: 'Esta frase faz você parar, e além disso mostra para ' + other + ' exatamente como lidar com a raiva, sem nenhuma palavra de sermão.' },
      { t: 'Fazemos algo com o corpo', q: pause, w: 'O corpo se acalma antes da cabeça. Basta um minuto para que a frase seguinte saia da nossa parte sábia e não da parte irritada.' },
      { t: 'Mudamos o pensamento', q: kid ? 'A criança não está contra mim. Ela ainda está aprendendo, e aqui ' + G(me, 'o adulto', 'a adulta') + ' sou eu.' : 'Estamos do mesmo lado. Buscamos uma solução, não um vencedor.', w: 'O que dizemos por dentro determina o que diremos em voz alta. Um pensamento de «contra mim» faz nascer um grito. Um pensamento de «juntos» faz nascer uma pergunta.' },
      { t: 'Voltamos à conversa', q: back, w: 'Só se volta quando a voz está calma. Se ainda não estiver, espera-se mais um minuto. É permitido esperar.' }
    ];
    var no = kid ? ['Por que você sempre me tira do sério?!', 'Mais uma palavra e eu…', 'Olhe o que você me fez!', 'Uma ameaça que não vai cumprir, como «não vai sair de casa por um mês»'] : ['Você sempre…', 'Não dá para conversar com você.', 'Esquece, faça o que quiser.', 'Trazer brigas antigas de um ano atrás'];
    return { title: 'Meu plano para parar: ' + TRN[d.trig], steps: S, no: no };
  }

  /* ---------- 5. שפת גוף וטון ---------- */
  var SITG = [['mesaper', 'Está me contando algo que é importante para você'], ['bakasha', 'Quero pedir uma coisa a você'], ['kaas', 'Se irrita ou discute comigo'], ['boche', 'Chora, se ofende ou sente vergonha'], ['sagur', 'Se fecha e não fala'], ['kita', 'Um aluno interrompe a aula']];
  var WHO_G = [['katan', 'Criança pequena (2–7 anos)'], ['yeled', 'Criança (8–12 anos)'], ['naar', 'Adolescente (13 anos ou mais)'], ['zug', 'Casal']];
  var SGN = {}; SITG.forEach(function (x) { SGN[x[0]] = x[1]; });
  function guf(d) {
    var g = d.g, me = d.me, small = d.who === 'katan', teen = d.who === 'naar', zug = d.who === 'zug';
    var lido = G(g, 'ao seu lado', 'ao seu lado'), elav = G(g, 'em direção a ele', 'em direção a ela'), he = G(g, 'él', 'ella');
    var body = {
      mesaper: (small ? 'Descemos até a altura dos seus olhos, ' : '') + 'colocamos o telefone virado para baixo sobre a mesa, viramos o corpo todo ' + elav + ' e fazemos que sim com a cabeça de vez em quando.',
      bakasha: small ? 'Vamos ' + elav + ', ficamos na altura dos seus olhos e tocamos suavemente no seu ombro. Um pedido gritado da cozinha até a sala é só barulho.' : 'Nos aproximamos e esperamos que os olhares se encontrem. Um pedido sem contato visual é esquecido em um minuto.',
      kaas: 'Ficamos de pé ou sentados um pouco de lado, não de frente, com as mãos abertas e relaxadas. Sem braços cruzados, sem mãos na cintura e sem dedo acusador.',
      boche: 'Sentamos ' + lido + ', bem perto mas sem encostar' + (small ? ', e abrimos os braços. Só abraçamos quando ' + he + ' se aproxima.' : ', e deixamos o silêncio fazer seu trabalho.'),
      sagur: teen || zug ? 'Não de frente. Ficamos ' + lido + ': no carro, andando ou na mesa da cozinha, ombro a ombro, com as mãos ocupadas em alguma coisa.' : 'Sentamos ' + lido + ' e fazemos algo juntos (desenhar, montar blocos, dobrar roupa) sem esperar que ' + he + ' fale.',
      kita: 'Nos aproximamos devagar da carteira dele e ficamos ' + lido + ', não na frente da turma. Uma presença próxima e silenciosa para mais do que chamá-lo pelo nome na frente de todos.'
    }[d.sit];
    var eyes = teen || d.sit === 'sagur' ? 'Um contato visual breve e suave, e depois baixamos o olhar. Para ' + (teen ? 'um adolescente' : 'alguém que se fecha') + ', um olhar longo e fixo parece um interrogatório.' :
      (d.sit === 'kaas' ? 'Um olhar tranquilo, sem revirar os olhos nem levantar as sobrancelhas. Os olhos dizem «estou aqui», não «estou acima de você».' : 'Olhamos nos olhos até que a frase termine. Os olhos mostram que você está realmente presente.');
    var tone = {
      mesaper: 'Um tom curioso e caloroso. Perguntamos «E aí, o que aconteceu?» como se fosse a história mais interessante do dia.',
      bakasha: 'Um tom calmo, claro e breve. Uma única frase em voz normal diz «estou falando sério» muito melhor que um grito.',
      kaas: 'Baixamos a voz quando ' + he + ' sobe o tom. Falar devagar e suave acalma o outro quase por si só.',
      boche: 'Uma voz suave e baixa, muito silêncio e poucas palavras. «Estou aqui» vale mais que uma longa explicação.',
      sagur: 'Um tom normal, leve, sem drama. Uma pergunta pequena de passagem, e se não houver resposta, seguimos com calma.',
      kita: 'Uma frase tranquila, só para ' + he + '. O que se diz em voz baixa é ouvido, e o que se diz na frente de todos vira espetáculo.'
    }[d.sit];
    var words = {
      mesaper: 'Me conte mais. Como você viveu isso?',
      bakasha: 'Preciso que você desligue a tela e venha comer agora. Obrigado.',
      kaas: zug ? 'Entendo o quanto isso é importante para você. Vamos, conversamos com calma.' : 'Vejo que você está muito ' + G(g, 'enojado', 'enojada') + '. Estou aqui e escuto você.',
      boche: 'Estou aqui. Não precisamos conversar agora.',
      sagur: 'Acho que você teve um dia difícil. Se tiver vontade de falar sobre isso, estou aqui.',
      kita: 'Quero que você vá bem na aula. O que ajudaria agora?'
    }[d.sit];
    var S = [
      { t: 'O corpo', q: body, w: 'Grande parte do que o outro entende vem do corpo e da voz, não das palavras. Um corpo aberto diz «pode falar comigo sem medo».' },
      { t: 'Os olhos', q: eyes, w: 'O contato visual é uma janela: com muito pouco, a pessoa sente que não está sendo ouvida; com demais, se sente ameaçada.' },
      { t: 'O tom', q: tone, w: '«As palavras dos sábios, ditas com calma, são ouvidas» (Eclesiastes 9:17). O tom decide se suas palavras serão bem recebidas ou voltarão na sua cara.' },
      { t: 'As palavras', q: words, w: 'Uma única frase curta, com a linguagem corporal e o tom adequados, consegue mais que dez frases ditas com raiva.' }
    ];
    var no = ['Olhar o telefone enquanto ' + he + ' fala', 'Braços cruzados, mãos na cintura ou dedo acusador', 'Um suspiro, olhos revirados ou um sorriso de desprezo', 'Falar de cima, com você em pé enquanto ' + he + ' está ' + G(g, 'sentado', 'sentada')];
    return { title: 'Linguagem corporal e tom: ' + (g === 'f' ? SGN[d.sit].replace('Um aluno interrompe a aula', 'Uma aluna interrompe a aula') : SGN[d.sit]), steps: S, no: no };
  }

  /* ---------- 6. שיחה עם מתבגר ---------- */
  var TOPN = [['masach', 'o celular e as telas'], ['chaverim', 'os amigos e as saídas'], ['limudim', 'os estudos e as notas'], ['shaa', 'o horário de chegada em casa'], ['cheder', 'a ordem no quarto e na casa'], ['sagur', 'o se fechar e se afastar']];
  var TPN = {}; TOPN.forEach(function (x) { TPN[x[0]] = x[1]; });
  function naar(d) {
    var g = d.g, me = d.me;
    var T = {
      masach: { q: 'Como você se sente com o tempo que passa no celular? O que mudaria, se é que mudaria algo?', need: 'Para mim é importante que você tenha tempo para dormir, para seus amigos na vida real e para estudar. Não sou contra o celular.', deal: 'um horário a partir do qual o celular fica fora do quarto à noite' },
      chaverim: { q: 'O que você mais gosta do seu grupo de amigos? Com quem você se sente melhor?', need: 'Para mim é importante saber onde você está e com quem, não para controlar, mas para poder ajudar se algo acontecer.', deal: 'como você me avisa quando o plano muda' },
      limudim: { q: 'O que é mais difícil para você agora nos estudos? E o que está dando muito certo?', need: 'Para mim é importante que você vá bem, não pela nota, e sim pela sua confiança em si mesmo ' + G(g, 'mismo', 'misma') + '.', deal: 'quando e como você vai estudar esta semana, e o que ajudaria você' },
      shaa: { q: 'Qual você acha que seria um horário razoável para chegar em casa numa noite normal? E no fim de semana?', need: 'Para mim é importante dormir tranquilo e saber que você está em segurança. Confio em você, e me preocupar é o meu trabalho.', deal: 'um horário de volta, e o que fazer se você se atrasar' },
      cheder: { q: 'Seu quarto é o seu espaço. O que é importante para você ali? E o que incomoda você em casa?', need: 'Seu quarto é seu, eu não me meto. O que é de todos, como a cozinha e a sala, deve continuar agradável para todos.', deal: 'do que você cuida em casa, e quando' },
      sagur: { q: 'Acho que está acontecendo algo com você. Não precisa falar sobre isso agora; só queria que você soubesse que estou aqui.', need: 'Para mim é importante que você tenha alguém com quem conversar. Não precisa ser eu; outro adulto de confiança também serve.', deal: 'uma pequena forma de nos mantermos em contato: uma caminhada, uma viagem de carro, algo que gostemos de fazer juntos' }
    }[d.topic];
    var S = [
      { t: 'Começamos sem sermonear', q: 'Você tem alguns minutos? Não vim para dar sermão. Quero ouvir o que você pensa sobre ' + TPN[d.topic] + '.', w: 'Um adolescente percebe o sermão em duas palavras e se fecha. Quando se avisa que alguém veio para ouvir, a porta fica aberta.' },
      { t: 'Fazemos perguntas e escutamos até o fim', q: T.q, w: 'Não se interrompe, não se corrige e não se diz «sim, mas». Até uma resposta curta ou um «não sei» já é um começo. Guarde silêncio por um momento: quase sempre vem outra frase.' },
      { t: 'Reconhecemos sua autonomia', q: 'Você já é bem ' + G(g, 'grande', 'grande') + ' para decidir muitas coisas por conta própria, e nisso confio em você.', w: 'A necessidade mais forte na adolescência é a autonomia e o respeito. Quem os recebe resiste muito menos.' },
      { t: 'Dizemos o que é importante para mim, em poucas palavras', q: T.need, w: 'Uma ou duas frases, em primeira pessoa, com a razão verdadeira. Sem discursos e sem «quando eu tinha a sua idade».' },
      { t: 'Construímos um acordo juntos', q: 'O que você propõe? Vamos combinar sobre ' + T.deal + ', e em uma semana revisamos como está funcionando.', w: 'Um acordo que o adolescente propõe é um acordo que ele cumprirá. Marcar uma data de revisão tira a pressão dos dois lados.' }
    ];
    var no = ['Quando eu tinha a sua idade…', 'Enquanto você morar na minha casa…', 'A culpa é toda desses amigos que você tem.', 'Você não entende nada da importância disso.'];
    return { title: 'Conversa com ' + G(g, 'o adolescente', 'a adolescente') + ' sobre ' + TPN[d.topic], steps: S, no: no };
  }

  /* ---------- 7. מסגור מחדש ---------- */
  var LBL = [['akshan', 'terco'], ['atzlan', 'flojo'], ['chutzpan', 'insolente'], ['ragish', 'sensível demais'], ['mafria', 'agitado / travesso'], ['shtaltan', 'mandón'], ['iti', 'lento e sonhador'], ['mefuzar', 'distraído e esquecido'], ['dabran', 'hablador'], ['bayshan', 'tímido e medroso']];
  var LBN = {}; LBL.forEach(function (x) { LBN[x[0]] = x[1]; });
  function misgur(d) {
    var g = d.g, me = d.me, he = G(g, 'él', 'ella'), kid = d.who !== 'zug';
    var label = d.lbl === 'other' ? (d.own || 'difícil') : G(g, LBN[d.lbl], { akshan: 'terca', atzlan: 'floja', chutzpan: 'insolente', ragish: 'sensível demais', mafria: 'agitada / travessa', shtaltan: 'mandona', iti: 'lenta e sonhadora', mefuzar: 'distraída e esquecida', dabran: 'habladora', bayshan: 'tímida e medrosa' }[d.lbl]);
    var R = {
      akshan: ['mantém-se firme na sua posição', 'determinação e capacidade de resistir à pressão', 'Vejo que, quando você acredita em algo, não solta. Isso é uma verdadeira força.', 'Deixar que decida numa área que é dele, e guardar as discussões para o que realmente importa.'],
      atzlan: ['economiza energia, e talvez não veja para que serve', 'capacidade de descansar sem estresse e, às vezes, falta de sentido ou uma dificuldade escondida', 'Parece que você tem dificuldade para começar. O que daria vontade de ir?', 'Procurar o que ' + G(g, 'lo', 'la') + ' motiva, e dividir as tarefas em passos bem pequenos.'],
      chutzpan: ['diz o que pensa sem medo', 'coragem e franqueza', 'Para mim é importante ouvir o que você pensa, mesmo que seja uma crítica. Vamos procurar juntos uma forma de dizer isso com respeito.', 'Ensinar você a dizer «não concordo» de maneira respeitosa: é uma ferramenta para a vida toda.'],
      ragish: ['sente tudo com muita intensidade', 'sensibilidade com os outros, empatia e profundidade', 'Vejo que você se importa muito com os outros. Esse coração é um presente, e juntos vamos aprender o que fazer quando doer.', 'Dar nome às emoções e buscar um papel em que a sensibilidade seja uma vantagem: ajudar um amigo, cuidar de um animal, escrever.'],
      mafria: ['está ' + G(g, 'lleno', 'llena') + ' com muita energia e movimento', 'vitalidade, curiosidade e iniciativa', 'Você tem muitíssima energia. Vamos procurar um bom lugar para ela.', 'Dar uma tarefa que peça movimento (distribuir folhas, trazer algo) e prever pausas curtas para se movimentar. Se afetar o desempenho, consultar.'],
      shtaltan: ['gosta de dirigir', 'liderança e senso de organização', 'Você tem um verdadeiro talento para dirigir. Um bom líder também pergunta o que os outros querem.', 'Dar uma responsabilidade real (organizar um jogo ou uma refeição) e ensinar a ouvir o grupo.'],
      iti: ['faz as coisas no seu ritmo, com muita imaginação', 'capricho, criatividade e um rico mundo interior', 'Adoro sua imaginação. Vamos procurar juntos uma forma de também chegarmos a tempo.', 'Começar mais cedo, usar um cronômetro ou uma música, e deixar um tempo para criar sem pressão.'],
      mefuzar: ['pensa em muitas coisas ao mesmo tempo', 'uma cabeça cheia de ideias', 'Sua cabeça está cheia de ideias, e isso é maravilhoso. Vamos montar juntos alguns lembretes pequenos.', 'Uma lista na porta, um lugar fixo para cada coisa, um único lembrete de cada vez. Não humilhar por um esquecimento.'],
      dabran: ['gosta de compartilhar e contar', 'facilidade para falar, sociabilidade e conexão', 'Gosto de ouvir você. Agora estou no meio de algo; me conte daqui a dez minutos e então terei toda a minha atenção.', 'Reservar um momento para as histórias (no caminho para o jardim de infância, antes de dormir) e praticar o «turno para falar» na conversa.'],
      bayshan: ['é prudente e pensa antes de se lançar', 'prudência, escuta e bom senso', 'Vejo que você gosta de observar primeiro e se juntar aos outros depois. Isso é inteligente.', 'Não pressionar e não dizer «é ' + G(g, 'tímido', 'tímida') + '» na frente de outros. Preparar você com antecedência e deixar que se junte ao grupo no seu ritmo.']
    };
    var r = d.lbl === 'other' ? ['faz algo que me causa um problema', 'uma força que ainda não encontrou o seu lugar', 'Quero entender você melhor. O que há por trás disso?', 'Perguntar «em que situação isso é justamente uma vantagem?» e buscar esse lugar para você.'] : R[d.lbl];
    if (!kid) r[3] = 'Buscar juntos onde esse traço ajuda a casa e o casal, e dizer isso em voz alta.';
    var S = [
      { t: 'Tiramos o rótulo', q: 'Em vez de "' + he + '" é ' + label + '" – "' + he + ' ' + r[0] + '".', w: 'Um rótulo é um veredicto. Descrever o que acontece é um ponto de partida. As crianças tendem a se tornar aquilo que se diz delas.' },
      { t: 'Encontramos a força que existe por trás', q: 'A força escondida aqui: ' + r[1] + '.', w: 'Quase todo traço «difícil» é uma força que ainda não encontrou o seu lugar. O mesmo traço que hoje cansa vai ajudar você amanhã.' },
      { t: 'Dizemos a você', q: r[2], w: 'Quando alguém ouve a própria força dita em palavras, começa a acreditar nela. Assim se constrói confiança, e não vergonha.' },
      { t: 'Damos um lugar para a força', q: r[3], w: 'Reenquadrar não são só palavras. Buscamos uma situação em que esse traço seja justamente o que é necessário.' }
    ];
    var no = ['Você sempre é ' + label + '!', 'Por que não é como ' + (kid ? 'seu irmão ou sua irmã' : 'os outros') + '?', 'Assim é ' + he + ', não tem o que fazer.', 'Dizer o rótulo na frente de ' + (kid ? 'a avó, a professora ou os amigos' : 'outras pessoas')];
    return { title: 'Reenquadre: em vez de "' + label + '"', steps: S, no: no };
  }

  /* ---------- 8. המתלבט – משא ומתן באהבה ---------- */
  var WHO_M = [['yeled', 'A criança'], ['naar', 'O/A adolescente'], ['zug', 'O/A parceiro(a)'], ['boss', 'O chefe ou a chefe'], ['oved', 'Meu funcionário ou funcionária'], ['more', 'O professor ou a professora do meu filho']];
  var GVUL = [['no', 'Aberto: pode ser ajustado'], ['part', 'O essencial é fixo, os detalhes estão abertos'], ['yes', 'Limite: não se cede (segurança, um valor)']];
  var INT = [['shlita', 'Escolher e decidir por si mesmo'], ['zman', 'Tempo, descanso e conforto'], ['kavod', 'Respeito e reconhecimento'], ['shayachut', 'Pertencer, não ser «diferente»'], ['hatzlacha', 'Ter sucesso e não fracassar'], ['tmura', 'Uma remuneração justa (salário, recompensa)']];
  var INN = {}; INT.forEach(function (x) { INN[x[0]] = x[1]; });
  function mitlabet(d) {
    var g = d.g, me = d.me, w = d.want || 'que combinemos isso';
    var formal = d.who === 'boss' || d.who === 'oved' || d.who === 'more';
    var open = { yeled: 'Vamos, sentemos um pouco; gostaria que decidíssemos algo juntos.', naar: 'Você tem dez minutos? Há algo que gostaria de resolver com você, de um jeito que sirva para nós dois.', zug: 'Gostaria de conversar sobre algo e encontrar uma solução com a qual nós dois nos sintamos bem.', boss: 'Gostaria que você me desse alguns minutos do seu tempo. Há algo importante para mim, e acho que podemos encontrar uma boa solução também para você.', oved: 'Gostaria de conversar com você sobre algo. Quero ouvir o seu ponto de vista antes de decidirmos.', more: 'Obrigado por me dar este tempo. Gostaria que trabalhássemos juntos, porque nós dois nos importamos que a criança vá bem.' }[d.who];
    var guess = { shlita: 'que para você é importante decidir por si mesmo, em vez de que outros decidam por você', zman: 'que para você é importante o seu tempo e o seu descanso', kavod: 'que para você é importante que se reconheça o que faz', shayachut: 'que para você é importante não se sentir à parte', hatzlacha: 'que para você é importante ter sucesso, e que é difícil quando não funciona', tmura: 'que para você é importante que isso seja justo também para você' }[d.int];
    var step4 = {
      no: { t: 'Buscamos uma solução juntos', q: 'O que você propõe? Estou ' + G(me, 'abierto', 'abierta') + ' aberto a ideias. Vamos escrever três opções e escolher uma com a qual os dois possam conviver.', w: 'Quando o tema está realmente aberto, não se chega com uma solução pronta. Quem participou da escolha respeita o acordo.' },
      part: { t: 'Fixamos o essencial e abrimos os detalhes', q: 'O essencial não muda: ' + w + '. Mas o como e o quando estão abertos. O que seria melhor para você?', w: 'Separamos o «o quê» (fixo) do «como» (aberto). A maioria das brigas, na verdade, é por causa do «como».' },
      yes: { t: 'Um limite claro, com amor', q: 'Neste ponto não posso ceder, porque é importante demais: ' + w + '. Entendo que não é agradável para você. O que ajudaria você a aguentar?', w: 'Nem tudo é negociável. Um limite de verdade se diz uma só vez, com calma e sem se desculpar, enquanto se continua ouvindo a dificuldade.' }
    }[d.gvul];
    var S = [
      { t: 'Começamos a partir de um terreno comum', q: open, w: 'Uma negociação começa quando é «nós» contra o problema, e não «eu» contra você.' },
      { t: 'Dizemos o que quero e por quê', q: 'O importante para mim é ' + w + ', porque ' + (d.why || 'eu realmente me importo') + '.', w: 'Em primeira pessoa, uma só frase, com a razão verdadeira. Uma razão verdadeira convence mais do que a autoridade.' },
      { t: 'Perguntamos o que importa para a outra pessoa', q: 'E para você, o que é importante nisso? Acho ' + guess + '. É isso?', w: 'Adivinhamos em voz alta e verificamos. Quando se entende o que o outro realmente precisa, surgem soluções em que não se tinha pensado.' },
      step4,
      { t: 'Fechamos um acordo claro', q: 'Então combinamos: … ' + (d.gvul === 'yes' ? 'E se for difícil, buscaremos juntos o que pode ajudar, mas este limite se mantém.' : formal ? 'Vou enviar um breve resumo por escrito, e em duas semanas revisamos juntos como está funcionando.' : 'Em uma semana revisamos juntos se funciona e, se não funcionar, mudamos.'), w: 'Um acordo sem data de revisão se esquece. Uma data de revisão transforma o acordo em uma experiência compartilhada, e não na vitória de alguém.' }
    ];
    var no = formal ? ['Se não… então eu…', 'Todo mundo sabe que…', 'Não é justo! (sem dizer o que seria justo)', 'Desfiar de uma vez todas as queixas do último ano'] : ['Porque eu estou dizendo!', 'Tudo bem, faça o que quiser. (ceder com raiva)', 'Se não… você não vai ter…', 'Continuar discutindo quando já se chegou a um acordo'];
    return { title: 'Quem hesita: como falar de "' + w + '"', steps: S, no: no };
  }

  /* ---------- ממשק ---------- */
  var DEF = {
    sheela: { who: 'kid', g: 'm', me: 'm', goal: 'motivate', topic: 'a tarefa' },
    'lo-rotze': { sit: 'shiurim', age: 'yeled', g: 'm', me: 'f', act: '' },
    tikun: { who: 'kid', g: 'f', me: 'm', what: 'tzaak', other: '' },
    regesh: { trig: 'boker', sign: 'kol', pause: 'nshima', g: 'm', me: 'f' },
    guf: { sit: 'kaas', who: 'yeled', g: 'm', me: 'm' },
    naar: { topic: 'masach', g: 'm', me: 'f' },
    misgur: { lbl: 'akshan', who: 'yeled', g: 'm', me: 'm', own: '' },
    mitlabet: { who: 'naar', gvul: 'part', int: 'shlita', g: 'f', me: 'm', want: 'que o celular saia do quarto à noite', why: 'seu sono é importante para mim' }
  }[KLI];
  if (!DEF) return;
  var st = load(), cur = {};
  Object.keys(DEF).forEach(function (k) { cur[k] = st[k] != null ? st[k] : DEF[k]; });

  function form() {
    if (KLI === 'sheela') return '<div class="hr-grid two">' + sel('who', 'Com quem é a conversa?', WHO_Q, cur.who) + sel('goal', 'Qual é o objetivo das perguntas?', GOAL, cur.goal) +
      sel('g', 'A outra pessoa', GEN, cur.g) + sel('me', 'Eu', GEN, cur.me) + '</div>' + field('topic', 'Sobre o que se fala?', 'Uma ou duas palavras: «a tarefa», «a briga com seu irmão», «o projeto»', cur.topic);
    if (KLI === 'lo-rotze') return '<div class="hr-grid two">' + sel('sit', 'Diante de quê a criança diz «não quero»?', SIT, cur.sit) + sel('age', 'Idade', AGE, cur.age) +
      sel('g', 'A criança', [['m', 'Menino'], ['f', 'Menina']], cur.g) + sel('me', 'Eu', [['m', 'Pai / professor'], ['f', 'Mãe / professora']], cur.me) + '</div>' +
      '<div id="hs-actw"' + (cur.sit === 'other' ? '' : ' hidden') + '>' + field('act', 'O que a pessoa não quer fazer?', 'No infinitivo: «comer verduras», «visitar a avó»', cur.act) + '</div>';
    if (KLI === 'regesh') return '<div class="hr-grid two">' + sel('trig', 'O que mais me tira do sério?', TRIG, cur.trig) + sel('sign', 'Como meu corpo me avisa que está começando?', SIGN, cur.sign) +
      sel('pause', 'O que fazemos no minuto de pausa?', PAUSE, cur.pause) + sel('me', 'Eu', GEN, cur.me) + sel('g', 'Meu filho, minha filha ou meu(a) parceiro(a)', GEN, cur.g) + '</div>';
    if (KLI === 'guf') return '<div class="hr-grid two">' + sel('sit', 'O que está acontecendo agora?', SITG, cur.sit) + sel('who', 'Com quem?', WHO_G, cur.who) +
      sel('g', 'A outra pessoa', GEN, cur.g) + sel('me', 'Eu', GEN, cur.me) + '</div>';
    if (KLI === 'naar') return '<div class="hr-grid two">' + sel('topic', 'Sobre o que queremos falar?', TOPN, cur.topic) + sel('g', 'O adolescente', [['m', 'Homem'], ['f', 'Mulher']], cur.g) + sel('me', 'Eu', [['m', 'Pai'], ['f', 'Mãe']], cur.me) + '</div>';
    if (KLI === 'misgur') return '<div class="hr-grid two">' + sel('lbl', 'Qual rótulo me vem à mente?', LBL.concat([['other', 'Outro (escreva abaixo)']]), cur.lbl) + sel('who', 'Sobre quem?', [['yeled', 'O menino ou o aluno'], ['zug', 'O/A parceiro(a)']], cur.who) +
      sel('g', 'A outra pessoa', GEN, cur.g) + sel('me', 'Eu', GEN, cur.me) + '</div>' + '<div id="hs-ownw"' + (cur.lbl === 'other' ? '' : ' hidden') + '>' + field('own', 'Qual é o rótulo?', 'Uma ou duas palavras: «ciumento», «reclamão»', cur.own) + '</div>';
    if (KLI === 'mitlabet') return '<div class="hr-grid two">' + sel('who', 'Com quem é a negociação?', WHO_M, cur.who) + sel('gvul', 'Quão aberto está?', GVUL, cur.gvul) +
      sel('int', 'O que eu acho que é mais importante para a outra pessoa?', INT, cur.int) + sel('g', 'A outra pessoa', GEN, cur.g) + sel('me', 'Eu', GEN, cur.me) + '</div>' +
      field('want', 'O que eu quero?', 'Na forma «que…»: «que o celular saia do quarto à noite», «que eu trabalhe um dia de casa»', cur.want) + field('why', 'Por que isso é importante para mim?', 'A razão verdadeira, em uma frase', cur.why);
    return '<div class="hr-grid two">' + sel('who', 'A quem se dirige o pedido de desculpas?', WHO_T, cur.who) + sel('what', 'O que aconteceu?', WHAT, cur.what) +
      sel('g', 'A outra pessoa', GEN, cur.g) + sel('me', 'Eu', GEN, cur.me) + '</div>' +
      '<div id="hs-otherw"' + (cur.what === 'other' ? '' : ' hidden') + '>' + field('other', 'O que eu fiz? (em primeira pessoa)', 'Por exemplo: «Esqueci sua apresentação», «Ri de você na frente dos seus amigos»', cur.other) + '</div>';
  }
  root.innerHTML = '<div class="hs-yesod"><span lang="he" dir="rtl">"כשם שמצוה על אדם לומר דבר הנשמע, כך מצוה על אדם שלא לומר דבר שאינו נשמע"</span> «Assim como é um dever dizer o que será ouvido, é um dever não dizer o que não será ouvido.» <cite>Yevamot 65b</cite></div>' +
    form() + '<div class="hr-out" id="hs-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print"><button type="button" class="btn" data-act="copy">Copiar</button><a class="btn btn-line" id="hs-wa" href="#" target="_blank" rel="noopener">Enviar para mim pelo WhatsApp</a><button type="button" class="btn btn-line" data-act="print">Imprimir</button><button type="button" class="btn btn-line" data-act="reset">Começar de novo</button></div><p class="hr-msg" id="hs-msg" role="status"></p>';
  var out = document.getElementById('hs-out'), msg = document.getElementById('hs-msg'), text = '';

  function render() {
    var h = '', t = '';
    if (KLI === 'lo-rotze') {
      var r = loRotze(cur);
      h = '<h3>' + esc(r.title) + '</h3><p class="hs-lead">Revisamos uma necessidade de cada vez. A pergunta pequena ajuda a descobrir qual é a certa neste momento.</p>' + r.needs.map(function (x, i) {
        return '<details class="hs-need"' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.n) + '</summary><p class="sg"><b>Como reconhecer:</b> ' + esc(x.sign) + '</p><p><b>Pergunta-se:</b></p><q>' + esc(x.ask) + '</q><p><b>Diz-se:</b></p><q>' + esc(x.say) + '</q></details>';
      }).join('');
      t = r.title + '\n\n' + r.needs.map(function (x) { return '• ' + x.n + '\nPergunta-se: "' + x.ask + '"\nDiz-se: "' + x.say + '"'; }).join('\n\n');
    } else {
      var b = ({ sheela: sheela, tikun: tikun, regesh: regesh, guf: guf, naar: naar, misgur: misgur, mitlabet: mitlabet })[KLI](cur);
      h = '<h3>' + esc(b.title) + '</h3>' + b.steps.map(function (x, i) {
        return '<div class="hr-step"><span class="n">' + (i + 1) + '</span>' + (x.t ? '<b>' + esc(x.t) + '</b>' : '') + '<q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + '</span></div>';
      }).join('') + '<div class="hs-no"><b>O que não se deve dizer:</b><ul>' + b.no.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      t = b.title + '\n\n' + b.steps.map(function (x, i) { return (i + 1) + '. ' + (x.t ? x.t + '\n' : '') + '"' + x.q + '"'; }).join('\n\n') + '\n\nO que não se deve dizer: ' + b.no.join(' / ');
    }
    text = t + '\n\nCriado de graça em hakelim.com/kelim/horut/pt/';
    out.innerHTML = h;
    document.getElementById('hs-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }
  function persist() { save(cur); }
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  var touched = false;
  function onEdit(e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; persist();
    var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = cur.sit !== 'other';
    var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = cur.what !== 'other';
    var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = cur.lbl !== 'other';
    render(); if (!touched) { touched = true; used('edit'); }
  }
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) { if (e.target.id === 'hs-wa') used('wa'); return; }
    var act = a.getAttribute('data-act');
    if (act === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { flash('Copiado ✓'); }, function () { flash('Não foi possível copiar'); });
      else flash('Você pode selecionar o texto e copiá-lo');
      used('copy');
    } else if (act === 'print') { used('print'); window.print(); }
    else if (act === 'reset') {
      cur = JSON.parse(JSON.stringify(DEF)); persist();
      Object.keys(cur).forEach(function (k) { var el = document.getElementById('hs-' + k); if (el) el.value = cur[k]; });
      var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = true;
      var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = true;
      var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = true;
      render(); flash('O exemplo foi restabelecido');
    }
  });
  render();
})();
