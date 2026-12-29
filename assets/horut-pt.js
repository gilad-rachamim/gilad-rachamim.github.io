/* horut.js – מחולל שיחה ב-5 שלבים + מאגר משפטים "במקום / אומרים"
   מיזם הכלים של גילעד רחמים. הכול נשאר בטלפון (localStorage), בלי שרת. */
(function () {
  'use strict';
  var root = document.getElementById('hr-tool');
  if (!root) return;
  var PRESET = root.getAttribute('data-preset') || 'home';
  var LS = 'horut_v1';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('horut_' + PRESET, { how: how }); } catch (e) {} }

  /* ---------- דוגמאות מוכנות לכל דף ---------- */
  var EX = {
    home:   { me: 'm', rel: 'kid', g: 'm', topic: 'a tela à noite', their: 'terminar a partida com seus amigos', worry: 'você deitar tarde e acordar cansado', want: 'a tela desligar às nove', a: 'tela até as nove e depois uma história juntos', b: 'tela até as nove e quinze, mas só no fim de semana' },
    hadracha: { me: 'f', rel: 'small', g: 'm', topic: 'as tarefas da escola', their: 'jogar um pouco depois de um longo dia de escola', worry: 'deixar as tarefas para a noite e todos terminarmos irritados', want: 'terminarmos as tarefas antes do jantar', a: 'meia hora de jogo e depois as tarefas', b: 'as tarefas de uma vez e depois brincadeira livre até o jantar' },
    chanoch: { me: 'm', rel: 'teen', g: 'm', topic: 'a escolha do colégio para o ano que vem', their: 'ficar com seus bons amigos', worry: 'você acabar num lugar que não é para você e se decepcionar', want: 'escolhermos juntos um lugar que seja realmente para você', a: 'visitarmos juntos os dois lugares antes de decidir', b: 'você se inscrever nos dois e decidir depois do dia de portas abertas' },
    sinun:  { me: 'm', rel: 'kid', g: 'm', topic: 'o celular novo', their: 'ser como seus amigos e não se sentir menos', worry: 'você encontrar conteúdos pesados ou desconhecidos na internet', want: 'o celular ter um filtro', a: 'um filtro que escolhamos juntos, com uma lista de aplicativos que você proponha', b: 'um filtro agora e uma nova revisão juntos daqui a seis meses' },
    chug:   { me: 'f', rel: 'kid', g: 'f', topic: 'a atividade extracurricular do ano que vem', their: 'ir às aulas de dança com suas amigas', worry: 'você deixar a música, quando está indo tão bem', want: 'a música continuar fazendo parte da sua semana', a: 'dança e música, uma vez por semana cada uma', b: 'dança agora e depois um mês de teste para voltar à música depois de Chanucá' },
    zugiut: { me: 'm', rel: 'spouse', g: 'f', topic: 'nossas noites em casa', their: 'descansar em paz depois de um dia longo', worry: 'quase já não conversarmos de verdade', want: 'haver uma noite por semana só para nós dois', a: 'a terça à noite em casa, sem celulares', b: 'um passeio juntos na saída do Shabat' },
    haalaa: { me: 'f', rel: 'boss', g: 'm', topic: 'meu salário', their: 'cuidar do orçamento e da equipe', worry: 'meu cargo cresceu no último ano e meu salário continuou igual', want: 'meu salário corresponder ao meu cargo', a: 'uma atualização do salário a partir do próximo mês', b: 'uma atualização em três meses, com metas claras definidas desde já' }
  };

  var REL = [
    ['small', 'Criança pequena (3–8 anos)'], ['kid', 'Criança (9–12 anos)'], ['teen', 'Adolescente'],
    ['spouse', 'Meu(a) parceiro(a)'], ['boss', 'Chefe no trabalho'], ['friend', 'Amigo, amiga ou familiar']
  ];

  /* ---------- בניית השיחה ---------- */
  function G(g, m, f) { return g === 'f' ? f : m; }
  function build(d) {
    var g = d.g, me = d.me, r = d.rel;
    // מול מנהל/ת פונים ב-usted; מול כל השאר ב-tú
    function T(tu, ud) { return r === 'boss' ? ud : tu; }
    var kids = (r === 'small' || r === 'kid' || r === 'teen');
    var s = [];
    // 1. חיבור
    var open;
    if (r === 'small') open = 'Vem, vamos sentar um pouco juntos, só você e eu. Quero conversar com você sobre um assunto: ' + d.topic + '. E eu realmente quero saber o que você pensa.';
    else if (kids) open = 'Você tem uns minutos? Queria conversar com você sobre um assunto: ' + d.topic + '. Não para discutir nem para decidir por você, mas porque me importa ouvir você.';
    else if (r === 'spouse') open = 'Você tem um momento para mim? Queria conversar com você sobre um assunto: ' + d.topic + '. É importante para mim e gostaria que encontrássemos algo bom para os dois.';
    else if (r === 'boss') open = 'Você tem um quarto de hora esta semana? Queria conversar com você sobre um assunto: ' + d.topic + '. Gosto do meu trabalho aqui e por isso me importa conversar sobre isso com franqueza.';
    else open = 'Você tem um momento? Queria conversar com você sobre um assunto: ' + d.topic + ', porque nossa relação me importa.';
    s.push({ t: 'Criar conexão antes de pedir', q: open, w: 'Comece num momento tranquilo, não no meio de uma briga nem na porta. ' + (kids ? 'Sente-se na altura dos olhos.' : 'Pergunte se é um bom momento.'), no: kids ? 'Precisamos conversar. Escute bem o que eu vou dizer.' : 'Precisamos conversar. Há um problema.' });
    // 2. הקשבה
    var listen = T('Antes de dizer qualquer coisa, quero entender você. O que é mais importante para você em tudo isso? … Se entendi bem, para você é muito importante ', 'Antes de dizer qualquer coisa, quero entender você. O que é mais importante para você em tudo isso? … Se entendi bem, para você é muito importante ') + d.their + '. É totalmente compreensível. Tem mais alguma coisa?';
    s.push({ t: 'Ouça até o fim', q: listen, w: 'Repita com as suas próprias palavras o que ouviu, sem «mas» e sem tentar corrigir. Quem se sente compreendido está disposto a ouvir por sua vez.', no: 'Sim, sim, já entendi. Mas…' });
    // 3. לשתף מה מדאיג
    var care = r === 'boss' ? 'porque quero continuar dando aqui o melhor de mim a longo prazo' : (r === 'spouse' ? 'porque eu te amo e sinto falta do que temos nós dois' : (r === 'friend' ? 'porque você me importa' : 'porque eu te quero bem, e não porque não confio em você'));
    s.push({ t: 'Compartilhar o que me preocupa', q: 'E o que me preocupa é ' + d.worry + T('. Eu digo isso ', '. Eu digo isso ') + care + '. O que quero alcançar é ' + d.want + '.', w: 'Fale na primeira pessoa («me preocupa…», «é importante para mim…»), e não sobre o que o outro faz de errado. Uma preocupação é ouvida; uma acusação provoca defesa.', no: kids ? 'Você sempre faz… Você nunca faz…' : 'Você nunca pensa em mim.' });
    // 4. שאלה פתוחה
    s.push({ t: G(g, 'Deixar que ele proponha', 'Deixar que ela proponha'), q: T('E você, consegue pensar em como alcançar duas coisas: ', 'E você, consegue pensar em como alcançar duas coisas: ') + d.their + ', e ' + d.want + '? Eu realmente estou com a mente ' + T('aberta para ouvir você.', 'aberta para ouvir você.'), w: 'Aguarde em silêncio, mesmo que demore. Uma ideia que ' + G(g, 'ele mesmo', 'ela mesma') + ' propõe se cumpre muito melhor do que uma ordem.', no: 'Para facilitar a sua vida: a partir de agora é assim.' });
    // 5. בחירה בתוך גבולות
    s.push({ t: 'Escolher entre duas boas opções', q: 'Pensei em duas opções: ' + d.a + ', o ' + d.b + T('. Qual é melhor para você? E se você vir um terceiro caminho que atenda às duas necessidades, gostaria de ouvi-lo.', '. Qual é melhor para você? E se você vir um terceiro caminho que atenda às duas necessidades, gostaria de ouvi-lo.'), w: 'As duas opções servem para você, então qualquer uma que escolher é um sucesso. ' + G(g, 'Ele', 'Ela') + ' escolhe de verdade, e isso é o que dá vontade de se comprometer.', no: 'É isso ou nada.' });
    var close = kids ? 'Obrigado por conversar assim comigo, sinto muito orgulho de você. Vamos tentar durante duas semanas e ver juntos como fica.' : T('Obrigado por me ouvir. Vamos tentar assim e voltamos a conversar sobre isso em duas semanas.', 'Obrigado por me ouvir. Vamos tentar assim e voltemos a conversar sobre isso em duas semanas.');
    return { steps: s, close: close };
  }

  function scriptText(d, b) {
    var out = 'Minha conversa sobre ' + d.topic + ' (comunicação que aproxima em 5 passos)\n\n';
    b.steps.forEach(function (x, i) { out += (i + 1) + '. ' + x.t + '\n"' + x.q.replace(/ … /g, ' ... ') + '"\n\n'; });
    out += 'Para encerrar: "' + b.close + '"\n\n';
    return out;
  }

  /* ---------- מאגר המשפטים ---------- */
  var GR = [['kids', 'Crianças'], ['teen', 'Adolescentes'], ['zug', 'Casal'], ['work', 'Trabalho'], ['friends', 'Amigos e família']];
  var SIT = [['', 'Todas as situações'], ['masach', 'Telas e celular'], ['sinun', 'Filtro do celular'], ['chug', 'Atividades e escolhas'], ['school', 'Escola e tarefas'], ['sheina', 'Sono e manhãs'], ['seder', 'Ordem e ajuda em casa'], ['riv', 'Brigas e raiva'], ['torah', 'Reza, estudo e tradição'], ['ochel', 'Refeições'], ['bakasha', 'Pedir sem criticar'], ['lo', 'Dizer não'], ['kesef', 'Dinheiro e salário']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  var SYN = { masach: 'tela tablet jogos computador jogo', sinun: 'internet filtro controle parental', chug: 'elección', school: 'tarefas professor notas estudos escola', sheina: 'dormir cama noite manhã acordar deitar', seder: 'arrumar quarto ajuda afazeres', riv: 'briga brigar raiva gritos gritar', torah: 'reza sinagoga shabat Shabat', ochel: 'comer comida alimentos', bakasha: 'pedir pedido', lo: 'negativa recusar', kesef: 'salário aumento pagamento salário' };
  var B = [
    { g: 'kids', s: 'masach', no: 'Desliga isso já!', yes: 'Em cinco minutos acaba o tempo de tela. Você quer terminar a fase ou salvar e continuar amanhã?', w: 'Um aviso com antecedência e uma pequena escolha reduzem o puxa-puxa. A criança desliga por conta própria.' },
    { g: 'kids', s: 'masach', no: 'Você é viciado nesse celular.', yes: 'Percebi que é difícil parar quando se está jogando. Comigo também acontece. Vamos pensar juntos no que ajudaria você a parar na hora certa.', w: 'Não é um «viciado»: é uma criança diante de uma tela criada para prendê-la. Quando você está do lado dela, ela coopera.' },
    { g: 'teen', s: 'masach', no: 'A partir de agora, nada de celular no quarto à noite, e pronto.', yes: 'Eu me importo que você durma bem, e eu também tenho dificuldade de largar o celular. E se deixarmos todos os celulares, inclusive o meu, na sala a partir das onze?', w: 'Uma regra que também vale para os pais parece justa. Um adolescente luta contra regras que parecem controle, não contra regras compartilhadas.' },
    { g: 'kids', s: 'sinun', no: 'Você só terá celular com filtro, e não há nada para discutir.', yes: 'Fico feliz em dar um celular a você. Na internet há coisas que fazem mal a crianças e adultos, e minha tarefa é cuidar de você. Vamos escolher juntos um filtro que não atrapalhe o que você precisa.', w: 'Parte-se da alegria e da confiança, e o filtro é apresentado como uma proteção compartilhada, não como um castigo. Escolher juntos = cooperar.' },
    { g: 'teen', s: 'sinun', no: 'Não confio em você na internet.', yes: 'Confio em você. Confio menos nos sites e nos aplicativos, que fazem de tudo para nos prender. Que filtro você acharia justo?', w: 'Separa-se o adolescente do perigo. Ele não é o suspeito, é o parceiro.' },
    { g: 'teen', s: 'sinun', no: 'Todos os seus amigos são um mau exemplo.', yes: 'Entendo que é difícil ser o único com filtro. O que mais incomoda você nisso? Talvez encontremos uma solução justamente para isso.', w: 'Reconhece-se a dificuldade social em vez de minimizá-la. Quase sempre há um ou dois aplicativos que podem ser liberados, e a briga termina.' },
    { g: 'kids', s: 'chug', no: 'Você vai à aula de música, é bom para você.', yes: 'Tenho um pequeno sonho: que você toque um instrumento, e também quero ouvir o seu. O que você gostaria de fazer esta tarde?', w: 'Diga abertamente o que prefere e deixe que a criança expresse a preferência dela. Ser transparente não é obrigar.' },
    { g: 'kids', s: 'chug', no: 'Pagamos o ano inteiro, então você não vai largar.', yes: 'Vejo que a aula está sendo difícil para você. Vamos entender exatamente o que é difícil e tentar mais um mês com uma pequena mudança. Se ainda não funcionar, pensamos juntos no que fazer.', w: 'Não se desiste rápido demais nem se impõe para ganhar. Um mês de teste com data de revisão dá a certeza de que a pessoa é ouvida.' },
    { g: 'teen', s: 'chug', no: 'Eu sei melhor do que você o que é bom para você.', yes: 'Eu tenho experiência, e você tem o que sente. Nós dois precisamos estar nesta conversa. Vamos escrever juntos o que é importante para cada um.', w: 'Cada um escreve o que lhe importa e depois se procura onde as listas coincidem.' },
    { g: 'kids', s: 'school', no: 'Você ainda não fez a tarefa? Você é preguiçoso.', yes: 'Parece que hoje a tarefa está pesando para você. O que é mais difícil? Vamos fazer juntos a primeira e você tenta o resto sozinho.', w: 'Troca-se um rótulo («preguiçoso») por uma descrição («está pesando»). Um rótulo gruda; uma descrição pode mudar.' },
    { g: 'kids', s: 'school', no: 'Por que você tirou essa nota?!', yes: 'Vejo que essa nota decepcionou você. Como você se sente depois da prova? O que ajudaria na próxima vez?', w: 'Primeiro a emoção, depois o aprendizado. Uma criança que teme a reação deixa de contar as coisas.' },
    { g: 'teen', s: 'school', no: 'Se você não estudar, não vai chegar a lugar nenhum.', yes: 'O que você gostaria de ter daqui a alguns anos? Vamos ver juntos como o que você estuda hoje aproxima você disso.', w: 'Uma meta própria motiva mais do que o medo do pai ou da mãe. Une-se a tarefa ao seu sonho.' },
    { g: 'kids', s: 'school', no: 'Esse «não quero ir para a escola» não existe.', yes: 'Algo está pesando para você na escola. Me conte, estou aqui. Depois pensamos juntos como tornar a manhã mais fácil.', w: 'Por trás de «não quero» quase sempre há um motivo: um colega, um professor, um medo. Quem escuta descobre.' },
    { g: 'kids', s: 'seder', no: '(A uma criança de dois anos) Quantas vezes eu disse para não mexer no interruptor? Você não entende que é perigoso?', yes: 'Vamos acender juntos a lamparina. Você aperta e eu conto: um, dois, três!', w: 'Aos dois anos a explicação não chega, e um segundo depois ele volta a fazer. Distrai-se e oferece-se outra coisa. A partir dos quatro anos, mais ou menos, explica-se em uma frase e a criança entende. «Segundo o seu caminho» também significa segundo a compreensão dela hoje.', src: 'Provérbios 22:6; Pirkei Avot 5:21' },
    { g: 'kids', s: 'torah', no: 'Se você não disser a bênção, não tem sobremesa!', yes: 'Vamos dizer a bênção juntos, e você diz a última palavra em voz alta.', w: 'Uma mitzvá ligada a um castigo é vivida como uma luta. Uma mitzvá ligada à alegria e ao vínculo é cumprida por amor. A profundidade se ensina quando a criança já tem idade para entendê-la.', src: 'Sucá 42a; Pirkei Avot 5:21' },
    { g: 'kids', s: 'sheina', no: 'Para a cama! Já!', yes: 'Em dez minutos, boa noite. O que você quer primeiro: o pijama ou escovar os dentes?', w: 'Escolher entre duas coisas que vão acontecer de qualquer jeito dá um pequeno controle e evita a briga.' },
    { g: 'kids', s: 'sheina', no: 'Toda manhã a mesma história com você!', yes: 'As manhãs custam para todos nós. Vamos preparar juntos a roupa e a mochila à noite, e de manhã você terá um minuto a mais de calma.', w: 'O problema se resolve com antecedência e juntos, em vez de ficar irritado toda manhã.' },
    { g: 'kids', s: 'seder', no: 'Seu quarto é uma verdadeira bagunça.', yes: 'Preciso de ajuda no quarto. O que você prefere arrumar: os livros ou as roupas? Eu cuido do resto.', w: 'Um trabalho compartilhado com escolha. Palavras feridas não arrumam um quarto, afastam.' },
    { g: 'kids', s: 'seder', no: 'Quantas vezes eu tenho que falar isso?!', yes: 'Os sapatos na entrada, por favor.', w: 'Uma ou duas palavras, sem discurso. Uma frase curta é ouvida; um sermão é ignorado.' },
    { g: 'teen', s: 'seder', no: 'Você não ajuda em nada em casa.', yes: 'Eu realmente preciso da sua ajuda esta semana. Qual tarefa é mais confortável para você?', w: 'Um pedido para o futuro em vez de uma crítica ao passado. Um adolescente quer se sentir importante, não culpado.' },
    { g: 'kids', s: 'riv', no: 'Parem de brigar! Quem começou?', yes: 'Vejo duas crianças bravas e um só brinquedo. Qual solução poderia servir para as duas?', w: 'Descreve-se sem julgar e devolve-se a solução. Assim elas aprendem a resolver sozinhas.' },
    { g: 'kids', s: 'riv', no: 'Você não tem motivo nenhum para chorar.', yes: 'Você está muito bravo. É permitido ficar bravo. Não se bate. Vamos procurar uma forma de dizer isso com palavras.', w: 'A emoção é permitida, o ato tem limite. Uma criança que se sente compreendida se acalma mais rápido.' },
    { g: 'teen', s: 'riv', no: 'Não fale assim comigo!', yes: 'Quero ouvir você, e é difícil quando há gritos. Vamos tomar dez minutos e tentar de novo.', w: 'Faz-se uma pausa sem buscar vencer e sem se deixar arrastar. «As palavras dos sábios ditas com calma são ouvidas».', src: 'Eclesiastes 9:17' },
    { g: 'kids', s: 'torah', no: 'Você tem que rezar, nesta casa é assim.', yes: 'Gosto de rezar com você. O que tornaria a reza mais agradável para você?', w: 'A tradição se une ao vínculo e a uma boa experiência, não à ameaça. «Só se aprende onde o coração deseja».', src: 'Avodá Zará 19a' },
    { g: 'teen', s: 'torah', no: 'Se você não for à aula de Torá, depois não venha reclamar.', yes: 'É importante para mim que você tenha um vínculo com a tradição, e sei que cada um encontra isso do seu jeito. Que ensinamento ou que rabino fala com você?', w: 'Respeita-se o caminho dela. «Eduque a criança segundo o seu caminho».', src: 'Provérbios 22:6' },
    { g: 'teen', s: 'torah', no: 'O que vão dizer de nós no bairro?', yes: 'O que me importa é você, não o que as pessoas dizem. Me conte o que você sente sobre tudo isso.', w: 'Quando o filho sente que importa mais do que a imagem, ele fala com franqueza.' },
    { g: 'kids', s: 'ochel', no: 'Ninguém se levanta da mesa antes de terminar o prato.', yes: 'Prove duas garfadas, e se não gostar, tudo bem. O que você quer escolher para a refeição de amanhã?', w: 'Um limite pequeno e claro, e uma escolha real para amanhã. A refeição não é um campo de batalha.' },
    { g: 'zug', s: 'bakasha', no: 'Você nunca me ajuda.', yes: 'Esta noite sinto que não dou conta. Você poderia cuidar da louça enquanto eu ponho as crianças para dormir?', w: 'Faz-se um pedido preciso e imediato em vez de uma crítica geral. «Nunca» encerra a conversa.' },
    { g: 'zug', s: 'bakasha', no: 'Você pegou o celular de novo no meio da conversa.', yes: 'É importante para mim que você esteja comigo agora. Você poderia deixar o celular de lado por dez minutos?', w: 'Diz-se o que a pessoa se importa e deseja, não o que o outro faz de errado.' },
    { g: 'zug', s: 'bakasha', no: 'Você sempre exagera.', yes: 'Vejo que isso realmente preocupa você. Me conte, quero entender.', w: 'Primeiro entender, depois fazer-se entender. Discutir «quem tem razão» não aproxima.' },
    { g: 'zug', s: 'riv', no: 'Pronto, você está começando de novo.', yes: 'Quero que a gente converse sobre isso, e agora não estou em condições. Retomamos em uma hora, quando as crianças dormirem?', w: 'Adia-se com respeito e com um momento concreto. Não é fugir, é prometer voltar.' },
    { g: 'zug', s: 'kesef', no: 'Você gasta todo o nosso dinheiro.', yes: 'Este mês a conta está me deixando estressado. E se no domingo sentarmos para revisá-la juntos e decidirmos o que é importante para os dois?', w: 'Fala-se sobre a preocupação e não sobre uma culpa, e convida-se a planejar juntos.' },
    { g: 'zug', s: 'lo', no: 'Não tenho vontade de ir à casa dos seus pais.', yes: 'Eu tenho vontade de ir, e também me custa passar um Shabat inteiro lá. Que tal só o jantar de sexta?', w: 'Respeita-se o desejo do outro e oferece-se um «sim» parcial em vez de um «não» seco.' },
    { g: 'work', s: 'kesef', no: 'Mereço um aumento, todos ganham mais do que eu.', yes: 'No último ano o meu cargo cresceu: assumi a responsabilidade pelos pedidos e fizemos economizar tempo. Gostaria de conversar sobre uma atualização do salário que corresponda a isso.', w: 'Fale sobre a sua contribuição, não sobre comparações. Um chefe paga pelo valor, não pelas reclamações.' },
    { g: 'work', s: 'kesef', no: 'Se não aumentarem meu salário, eu saio.', yes: 'Eu me sinto bem aqui e quero continuar crescendo aqui. O que precisa acontecer para chegarmos a uma atualização do salário, e quando podemos revisar?', w: 'Uma ameaça fecha portas. Uma pergunta sobre o caminho as abre e deixa uma meta e uma data.' },
    { g: 'work', s: 'lo', no: 'Não tenho tempo para isso.', yes: 'Quero fazer isso bem. Agora estou com o relatório de quinta. Qual dos dois é mais importante para você?', w: 'Não se nega: pede-se ao chefe que defina prioridades. Ele entende a situação e a pessoa continua confiável.' },
    { g: 'work', s: 'bakasha', no: 'Você nunca me mantém informado.', yes: 'Me ajudaria muito receber um aviso breve quando o plano mudar. Podemos combinar que você me mande uma mensagem?', w: 'Um pedido prático para o futuro em vez de uma queixa sobre o passado.' },
    { g: 'work', s: 'riv', no: 'Não é culpa minha, é da outra equipe.', yes: 'Houve um erro e quero que entendamos como aconteceu para que não se repita. Isto é o que eu posso melhorar da minha parte.', w: 'Assuma a sua parte da responsabilidade e olhe para a frente. Quem não procura culpados se mostra como líder.' },
    { g: 'friends', s: 'lo', no: 'Desculpe, de verdade não posso, estou superocupado, talvez…', yes: 'Obrigado por pensar em mim. Desta vez não vou conseguir. Da próxima, com certeza!', w: 'Um «não» curto e caloroso vale mais do que longas desculpas. Quem se desculpa demais convida a mais pressão.' },
    { g: 'friends', s: 'bakasha', no: 'Você sempre chega atrasado.', yes: 'Quando espero muito tempo, começo a me preocupar. Você poderia me mandar uma mensagem quando for chegar atrasado?', w: 'Diz-se o que se sente e pede-se uma única coisa pequena.' },
    { g: 'friends', s: 'riv', no: 'Não esperava isso de você.', yes: 'Doeu o que aconteceu, e é importante para mim que conversemos sobre isso porque você me importa.', w: 'Diz-se a ferida sem acusar e lembra-se por que a relação importa.' },
    { g: 'friends', s: 'bakasha', no: 'Pai, você não entende nada das crianças de hoje.', yes: 'Pai, sei que você se preocupa com os netos. Me ajudaria se você confiasse em mim nesta decisão, e com prazer ouço você.', w: 'Respeita-se a preocupação dos pais e pede-se confiança. «Respeito» e «autonomia» podem andar juntos.' },
    { g: 'teen', s: 'bakasha', no: 'Aonde você vai? Com quem? Quando volta?', yes: 'Divirta-se muito! Só me manda uma mensagem para dizer com quem você está e mais ou menos a que horas volta, para eu ficar tranquilo.', w: 'Primeiro deseja-se algo bom e pede-se em poucas palavras. Um interrogatório parece desconfiança; um pedido parece preocupação.' },
    { g: 'teen', s: 'lo', no: 'Não, e não volte a perguntar.', yes: 'Nisso não posso concordar, porque a segurança não me deixa tranquilo. O que poderia ser feito no lugar para você se divertir tanto quanto queria?', w: 'Um «não» com um motivo e uma alternativa é respeitoso. Um «não» sem nada é só briga.' },
    { g: 'kids', s: 'lo', no: 'Porque eu estou mandando!', yes: 'Agora não, porque já vamos comer. Depois da refeição pode.', w: 'Uma explicação curta e o momento em que será possível. Uma criança que sabe quando vai ter, espera com mais calma.' },
    { g: 'kids', s: 'bakasha', no: 'Para de me interromper!', yes: 'Quero ouvir você. Ponha a mão no meu ombro, eu termino a frase e me viro para você.', w: 'Dá-se uma forma de pedir atenção sem interromper. Aprende que tem o seu lugar.' }
  ];

  /* ---------- ממשק ---------- */
  var st = load();
  var ex = EX[PRESET] || EX.home;
  var cur = st.form && st.form._p === PRESET ? st.form : JSON.parse(JSON.stringify(ex));
  var fav = st.fav || [];
  var defGroup = { home: 'kids', hadracha: 'kids', chanoch: 'teen', sinun: 'kids', chug: 'kids', zugiut: 'zug', haalaa: 'work' }[PRESET] || 'kids';
  var defSit = { sinun: 'sinun', chug: 'chug', hadracha: 'school', haalaa: 'kesef', zugiut: 'bakasha' }[PRESET] || '';
  var flt = { g: defGroup, s: defSit, q: '' };

  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label>' + (hint ? '<small id="hr-' + id + '-h">' + hint + '</small>' : '') + '<input id="hr-' + id + '" data-k="' + id + '" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hr-' + id + '-h"' : '') + ' autocomplete="off"></div>';
  }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label><select id="hr-' + id + '" data-k="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }

  root.innerHTML =
    '<div class="hr-tabs" role="tablist">' +
    '<button type="button" role="tab" id="hr-t1" aria-controls="hr-p1" aria-selected="true">🗣️ Gerador de conversa em 5 passos</button>' +
    '<button type="button" role="tab" id="hr-t2" aria-controls="hr-p2" aria-selected="false">📒 Banco de frases</button></div>' +
    '<div class="hr-pane" id="hr-p1" role="tabpanel" aria-labelledby="hr-t1">' +
    '<div class="hr-grid two">' +
    sel('rel', 'Com quem vou conversar?', REL, cur.rel) +
    sel('g', 'Ele ou ela?', [['m', 'Ele'], ['f', 'Ela']], cur.g) +
    sel('me', 'E eu sou…', [['m', 'um homem'], ['f', 'uma mulher']], cur.me) +
    field('topic', 'Sobre o que quer conversar?', 'Por exemplo: o celular novo, a atividade, o salário', cur.topic) +
    '</div><div class="hr-grid">' +
    field('their', 'O que provavelmente é importante para a outra pessoa?', 'O que ela quer, o que teme, o que sente', cur.their) +
    field('worry', 'O que realmente me preocupa?', 'A preocupação por trás do pedido', cur.worry) +
    field('want', 'O que eu gostaria que acontecesse?', '', cur.want) +
    '</div><div class="hr-grid two">' +
    field('a', 'Boa opção A', 'Duas opções que eu realmente posso aceitar', cur.a) +
    field('b', 'Boa opção B', '', cur.b) +
    '</div>' +
    '<div class="hr-out" id="hr-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print">' +
    '<button type="button" class="btn btn-gold" data-a="copy">📋 Copiar a conversa</button>' +
    '<button type="button" class="btn btn-line" data-a="wa">Enviar para mim pelo WhatsApp</button>' +
    '<button type="button" class="btn btn-line" data-a="print">🖨️ Imprimir</button>' +
    '<button type="button" class="btn btn-line" data-a="reset">Outro exemplo</button></div>' +
    '<p class="hr-msg" id="hr-msg" role="status"></p></div>' +
    '<div class="hr-pane" id="hr-p2" role="tabpanel" aria-labelledby="hr-t2" hidden>' +
    '<div class="hr-chips" id="hr-gr" role="group" aria-label="Para quem">' + GR.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === flt.g) + '">' + x[1] + '</button>'; }).join('') + '<button type="button" data-g="fav" aria-pressed="false">⭐ Meus favoritos</button></div>' +
    '<div class="hr-grid two">' + sel('sit', 'Situação', SIT, flt.s) +
    '<div class="hr-f"><label for="hr-q">Buscar</label><input id="hr-q" type="search" placeholder="por exemplo: celular, tarefas, não" autocomplete="off"></div></div>' +
    '<p class="hr-count" id="hr-count" aria-live="polite"></p><div class="hr-cards" id="hr-cards"></div></div>';

  var out = document.getElementById('hr-out'), msg = document.getElementById('hr-msg');
  function render() {
    var b = build(cur);
    out.innerHTML = '<h3>Sua conversa sobre ' + esc(cur.topic) + '</h3>' + b.steps.map(function (x, i) {
      return '<div class="hr-step"><span class="n" aria-hidden="true">' + (i + 1) + '</span><b>Passo ' + (i + 1) + ': ' + esc(x.t) + '</b><q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + ' <i>Não diga:</i> "' + esc(x.no) + '"</span></div>';
    }).join('') + '<div class="hr-step"><b>Para encerrar</b><q>' + esc(b.close) + '</q><span class="why">Se a outra pessoa resistir, não discuta: volte ao passo 2 e escute um pouco mais.</span></div>';
  }
  function persist() { cur._p = PRESET; st.form = cur; save(st); }
  root.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; render(); persist();
  });
  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k'); if (k) { cur[k] = e.target.value; render(); persist(); used('add'); }
    if (e.target.id === 'hr-sit') { flt.s = e.target.value; cards(); }
  });
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash('Copiado ✓'); }, function () { flash('Não foi possível copiar'); });
  }
  var PAGE = location.origin.indexOf('hakelim') > -1 || location.origin.indexOf('github') > -1 ? location.href.split('#')[0].split('?')[0] : 'https://hakelim.com/kelim/horut/';
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var a = t.getAttribute('data-a');
    if (t.getAttribute('role') === 'tab') {
      var one = t.id === 'hr-t1';
      document.getElementById('hr-t1').setAttribute('aria-selected', one); document.getElementById('hr-t2').setAttribute('aria-selected', !one);
      document.getElementById('hr-p1').hidden = !one; document.getElementById('hr-p2').hidden = one;
      if (!one) cards(); return;
    }
    if (a === 'copy') { copy(scriptText(cur, build(cur)) + PAGE); used('copy'); }
    else if (a === 'wa') { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(scriptText(cur, build(cur)) + 'Gerador de conversa, grátis: ' + PAGE), '_blank', 'noopener'); }
    else if (a === 'print') { used('print'); window.print(); }
    else if (a === 'reset') {
      var keys = Object.keys(EX), i = (keys.indexOf(cur._ex || PRESET) + 1) % keys.length;
      cur = JSON.parse(JSON.stringify(EX[keys[i]])); cur._ex = keys[i];
      ['rel', 'g', 'me', 'topic', 'their', 'worry', 'want', 'a', 'b'].forEach(function (k) { var el = document.getElementById('hr-' + k); if (el) el.value = cur[k]; });
      render(); persist();
    }
    var g = t.getAttribute('data-g');
    if (g) { flt.g = g; [].forEach.call(document.querySelectorAll('#hr-gr button'), function (b) { b.setAttribute('aria-pressed', b === t); }); cards(); }
    var f = t.getAttribute('data-fav');
    if (f != null) { var n = +f, i2 = fav.indexOf(n); if (i2 > -1) fav.splice(i2, 1); else { fav.push(n); used('add'); } st.fav = fav; save(st); t.setAttribute('aria-pressed', fav.indexOf(n) > -1); }
    var c = t.getAttribute('data-copy-i');
    if (c != null) { copy(B[+c].yes); used('copy'); }
  });
  var qEl = document.getElementById('hr-q');
  qEl.addEventListener('input', function () { flt.q = qEl.value.trim(); cards(); });
  function cards() {
    var list = B.map(function (x, i) { x.i = i; return x; }).filter(function (x) {
      if (flt.g === 'fav') { if (fav.indexOf(x.i) < 0) return false; } else if (!flt.q && x.g !== flt.g) return false;
      if (flt.s && !flt.q && x.s !== flt.s) return false;
      if (flt.q && (x.no + x.yes + x.w + ' ' + (SITN[x.s] || '') + ' ' + (SYN[x.s] || '')).indexOf(flt.q) < 0) return false;
      return true;
    });
    document.getElementById('hr-count').textContent = list.length ? (list.length === 1 ? '1 frase' : list.length + ' frases') : (flt.g === 'fav' ? 'Você ainda não salvou nenhuma frase. Clique em ⭐ ao lado de uma frase.' : 'Não há frases nesta situação. Tente «Todas as situações» ou outro grupo.');
    document.getElementById('hr-cards').innerHTML = list.map(function (x) {
      return '<div class="hr-card"><p class="no">' + esc(x.no) + '</p><p class="yes">' + esc(x.yes) + '</p><p class="w">' + esc(x.w) + (x.src ? '<span class="src">Fonte: ' + esc(x.src) + '</span>' : '') + '</p><div class="act"><button type="button" data-copy-i="' + x.i + '">📋 Copiar</button><button type="button" data-fav="' + x.i + '" aria-pressed="' + (fav.indexOf(x.i) > -1) + '">⭐ Salvar</button></div></div>';
    }).join('');
  }
  render(); cards();
})();
