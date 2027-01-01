/* גל 46, קבוצה b: מחוללי ברכות (חברה, אישה, בת, חתונה קצרה). */
(function (root) {
  'use strict';

  /* [מפתח, שם הסגנון, ברכות] */
  var DATA = {
    chavera: [
      ['cham', 'Calorosa e sincera', [
        'Algumas pessoas são ótimas de se ter por perto, mesmo sem conversar, e você é uma delas. Que você tenha um ano leve, saudável e cheio de boas notícias.',
        'Agradeço por todas as vezes que você perguntou "Como você está?" e realmente esperou pela resposta. Feliz aniversário, e que você sempre tenha alguém que também ouça você assim.',
        'Neste ano, você merece descanso sem culpa, alegria sem motivo e muitos momentos de boa tranquilidade.',
        'Você é dessas amigas que trazem luz para a sala antes mesmo de largar a bolsa. Que essa luz volte para você em dobro.',
        'No seu dia, desejo a você o que você dá aos outros: paciência, um olhar gentil e um ombro que esteja sempre lá.',
        'Que você descubra neste ano forças que não sabia que tinha, e precise delas só para coisas felizes.',
        'Que bom que existe alguém no mundo para quem você pode ligar às dez da noite e ouvir "Nu, me conta". Feliz aniversário!',
        'Que a sua casa esteja cheia de risadas, que a panela no fogão sempre dê certo, e que o seu coração esteja em paz.',
        'Nem sempre digo, então hoje é o dia: a sua amizade é um presente que eu não dou como garantido.'
      ]],
      ['ktzara', 'Curta, para uma mensagem', [
        'Feliz aniversário, querida! Que este ano traga muita alegria, grande e simples.',
        'Mais um ano de você. Mundo de sorte.',
        'Saúde, boa vida e nachat, e no meio disso, um café comigo também.',
        'Que cada porta em que você bater neste ano se abra com um sorriso.',
        'Feliz aniversário! Hoje você não lava louça. Essa é a decisão.',
        'Que seu ano seja leve nos ombros e cheio no coração.',
        'Desejo a você dias ainda melhores do que você planejou.',
        'Te amo, te valorizo e sinto sua falta. Feliz aniversário!',
        'Que você acorde todas as manhãs com um motivo para sorrir.'
      ]],
      ['matzchik', 'Engraçado', [
        'Feliz aniversário! Consultei todas as fontes: você pode comer bolo duas vezes no seu aniversário, e ninguém tem direito de comentar.',
        'Passou mais um ano e você ainda não responde o WhatsApp a tempo. Amo você apesar de tudo.',
        'Não vou dizer quantos anos você tem. Só digo que as velas do bolo pediram reforço aos bombeiros.',
        'Que seu ano seja de roupa que se dobra sozinha e de nenhuma meia perdida.',
        'Feliz aniversário para a amiga que diz "mais cinco minutos e eu vou embora" enquanto ainda está de pijama.',
        'Que neste ano você encontre vaga de estacionamento na primeira tentativa, as chaves na segunda, e nunca precise procurar o controle remoto.',
        'Meu presente este ano sou eu. Sim, de novo. Sem troca.',
        'Que a dieta comece no domingo, como sempre, e não atrapalhe o bolo de hoje.',
        'Você está um ano mais velha. Não se preocupe, isso ainda não aparece na sua sabedoria 😉'
      ]],
      ['mekorot', 'Com um versículo', [
        '"בכל עת אהב הרע" (Provérbios 17:17, um amigo ama em todos os tempos). É você, nos dias fáceis e nos difíceis. Feliz aniversário!',
        '"ומתק רעהו מעצת נפש" (Provérbios 27:9, sobre a doçura do conselho sincero de um amigo). Seu conselho é doce para mim, e que seu ano também seja doce.',
        '"יתן לך כלבבך וכל עצתך ימלא" (Salmos 20:5, que Ele conceda o desejo do seu coração e cumpra todos os seus planos). Que tudo o que você planeja em silêncio se realize em voz alta.',
        '"יברכך יי וישמרך" (Números 6:24). Uma bênção antiga para o seu novo dia.',
        '"יי ישמר צאתך ובואך מעתה ועד עולם" (Salmos 121:8, que Deus guarde sua saída e sua chegada, agora e para sempre). Proteção na estrada e em casa.',
        '"והתענג על יי ויתן לך משאלת לבך" (Salmos 37:4, deleite-se em Deus e Ele concederá os desejos do seu coração). Que os desejos do seu coração se realizem para o bem.',
        '"דרכיה דרכי נעם וכל נתיבותיה שלום" (Provérbios 3:17, os seus caminhos são agradáveis e todas as suas veredas são paz). Que seus caminhos neste ano sejam agradáveis e pacíficos também.',
        '"פיה פתחה בחכמה ותורת חסד על לשונה" (Provérbios 31:26). É assim que você fala, e que continue assim.',
        '"למנות ימינו כן הודע" (Salmos 90:12, ensina-nos a contar os nossos dias). Que você saiba aproveitar cada dia do novo ano.'
      ]],
      ['vatika', 'Para uma velha amiga', [
        'Já passamos por aulas chatas, provas, casamentos e noites em claro, tudo junto. Por isso tudo: obrigado, e feliz aniversário.',
        'Você ainda se lembra de penteados meus que eu preferia esquecer, e continua aqui. Isso é lealdade. Feliz aniversário!',
        'Mesmo quando passam meses sem conversar, uma frase e estamos exatamente onde estávamos. Que isso nunca acabe.',
        'De uma menina de trancinhas para uma mulher que eu admiro. Que privilégio crescer ao seu lado.',
        'Temos piadas que ninguém mais vai entender, e pretendo continuar com elas até completarmos cento e vinte anos.',
        'A distância aumentou, a vida encheu, e nossa amizade continuou no melhor lugar. Feliz aniversário de perto e de longe.',
        'Do banco da sala de aula até hoje, nunca me arrependi de ter sentado ao seu lado.',
        'Anos de segredos bem guardados. Que este ano traga segredos felizes para você contar.',
        'Se dessem certificados por amizade longa, eu emolduraria o seu e penduraria na sala.'
      ]]
    ],
    isha: [
      ['ahava', 'Carinhoso', [
        'Anos ao seu lado, e eu ainda espero ouvir sua chave na porta. Feliz aniversário, meu amor.',
        'Você é o meu lar. Não as paredes e não os móveis, você. Que você tenha um ano que lhe devolva todo esse calor.',
        'Quando você ri, até um dia corrido parece leve. Rezo para que haja muitas risadas assim neste ano.',
        'Escolhi você uma vez debaixo da chupá, e escolho você de novo a cada manhã.',
        'Meu coração fica tranquilo quando você está perto. Feliz aniversário para a mulher que é o meu lugar de descanso.',
        'Você vê coisas boas em mim antes que eu as veja. Obrigado, e que eu sempre possa ver você assim também.',
        'Não tenho palavras tão grandes quanto o seu coração, então vou dizer de forma simples: eu amo você muito.',
        'Que sejamos abençoados para envelhecer juntos, brigar por causa do ar-condicionado e fazer as pazes com uma xícara de chá.',
        'Tudo o que construímos se apoia na sua paciência. Hoje é a sua vez de receber, e a minha de dar.'
      ]],
      ['ktzara', 'Curta, para um bilhete ou um buquê', [
        'Minha esposa, meu amor: feliz aniversário. Sou seu.',
        'Flores por um dia, obrigado pelo ano inteiro.',
        'Feliz aniversário para a rainha da nossa casa.',
        'Graças a você, é bom chegar em casa.',
        'Mais um ano com você, mais um motivo para agradecer.',
        'Que você esteja saudável, feliz e em paz. É tudo o que eu preciso.',
        'Para a minha esposa, de todo o coração: mazal tov.',
        'Você é a luz da nossa mesa e de toda a semana.',
        'Eu amo você hoje, amanhã e até os cento e vinte anos.'
      ]],
      ['toda', 'Agradecimento e reconhecimento', [
        'Obrigado pelas refeições que chegaram à mesa na hora, mesmo quando o seu dia foi longo. Hoje eu estou na cozinha.',
        'Eu vi como você equilibra trabalho, filhos e pais e, mesmo assim, ainda pergunta como estou. Não tomo isso como algo garantido.',
        'Pelas noites à beira da cama de um filho doente, sem uma única queixa, nenhum presente seria suficiente. Mazal tov.',
        'Você lembra do aniversário de todo mundo, então este ano cuidei para que pelo menos eu não esqueça o seu.',
        'Cada convidado que sai da nossa casa cheio e sorrindo sai assim graças a você.',
        'Obrigado por me dizer a verdade com delicadeza e por esperar até que eu esteja pronto para ouvi-la.',
        'Os filhos estão aprendendo com você o que significa dar. Eu estou aprendendo junto com eles.',
        'Por acreditar em mim em momentos em que eu não acreditava, meu mais profundo agradecimento.',
        'Este ano me comprometo a dizer obrigado em um dia comum, e não apenas nesta data.'
      ]],
      ['mekorot', 'Com um versículo', [
        '"Mulher de valor, quem a achará?" (Provérbios 31:10). Eu a encontrei, e sou grato por isso. Mazal tov!',
        '"O coração do seu marido confia nela" (Provérbios 31:11). Meu coração está seguro com você, hoje e sempre.',
        '"Força e dignidade são o seu vestuário, e ela se alegra com o dia de amanhã" (Provérbios 31:25). Que você continue rindo diante do que vier.',
        '"Muitas filhas agiram com valor, mas você superou todas" (Provérbios 31:29). Na nossa casa, isso é simplesmente um fato conhecido.',
        '"Quem encontrou uma esposa encontrou o bem" (Provérbios 18:22). Esse bem se senta na minha frente a cada Shabat. Feliz aniversário!',
        '"Sua esposa será como videira frutífera nas partes internas da sua casa" (Salmos 128:3). Que nosso lar continue florescendo graças a você.',
        '"Eu sou do meu amado, e o meu amado é meu" (Cânticos dos Cânticos 6:3). Como no dia em que ficamos juntos, assim é hoje.',
        '"As muitas águas não podem apagar o amor" (Cânticos dos Cânticos 8:7). Passamos por ondas, e o amor continua aqui.',
        '"Toda você é formosa, amada minha, e em você não há defeito" (Cânticos dos Cânticos 4:7). É assim que eu vejo você, até de roupão e sem maquiagem.'
      ]],
      ['kalil', 'Com um sorriso', [
        'Mazal tov! Hoje vou achar tudo na geladeira sozinho. Tá bom, só vou perguntar duas vezes.',
        'Comprei um presente para você, guardei a nota fiscal, e não vou me ofender. Quase.',
        'Você não está envelhecendo, só está atualizando para uma versão nova. E eu ainda estou na antiga, desculpe.',
        'Hoje a decisão sobre o que comer é sua. Espera, sempre foi sua.',
        'Prometo fechar hoje todos os armários que abri esta semana.',
        'Coloquei um lembrete na minha agenda, e outro lembrete para o lembrete. Viu o esforço que eu fiz?',
        'Se você encontrar louça na pia, é uma ilusão. Não confira.',
        'Um dia inteiro sem "Onde estão minhas meias?". Esse é o verdadeiro presente.',
        'Você tem razão. Eu disse antes, como presente, e vale até meia-noite 🎁'
      ]]
    ],
    bat: [
      ['ktana', 'Para uma menininha', [
        'Nossa menininha, que a sua curiosidade, o seu sorriso e a sua coleção de perguntas sem fim cresçam junto com você.',
        'Feliz aniversário, princesinha! Que você corra, pule, desenhe e deixe glitter espalhado pela casa inteira.',
        'Quando você nasceu, nossa casa ganhou uma nova voz. Que essa voz sempre cante com alegria.',
        'Que você tenha um ano de bons amigos na pré-escola, histórias para dormir e joelhos sem arranhões.',
        'Você diz "sozinha" e nos espantamos. Que você consiga sozinha e saiba sempre que estamos atrás de você.',
        'Feliz aniversário! Hoje você pode escolher o prato rosa, e ninguém discute.',
        'Que os seus olhos continuem se maravilhando com cada formiga, nuvem e primeira chuva.',
        'Um abraço enorme para quem dá os abraços mais fortes do nosso mundo.',
        'Que você aprenda letras novas este ano e escreva coisas boas com elas.'
      ]],
      ['naara', 'Para uma adolescente', [
        'Você está numa idade em que tudo muda rápido. Uma coisa não muda: a casa está aberta para você, sem condições.',
        'Este ano vimos você enfrentar algo difícil sem desistir. Ficamos em silêncio orgulhosos de você, e hoje estamos dizendo isso em voz alta.',
        'Que você escolha amigos que façam bem para você, e que seja esse tipo de amiga também.',
        'Você não precisa nos contar tudo. Apenas saiba que pode, a qualquer hora. Feliz aniversário!',
        'Você não precisa ser como ninguém. O que há em você foi escolhido com cuidado.',
        'Que seja um ano de sucesso nos estudos e, acima de tudo, de alegria por quem você é.',
        'Mesmo quando você revira os olhos, enxergamos o coração de ouro por trás deles.',
        'Que você tenha coragem de tentar, se perdoe pelos erros e saia deles mais sábia.',
        'Do bebê que dormia em cima de nós até a jovem com opiniões próprias. Que caminho bonito você percorreu.'
      ]],
      ['bogeret', 'Para uma filha adulta', [
        'Hoje você está construindo a sua própria vida, e nós observamos de perto com admiração. Que tudo o que você fizer dê certo.',
        'Não amarramos mais os seus sapatos, apenas rezamos por você. É a mesma coisa, de outro jeito.',
        'Você sempre será a nossa menininha, mesmo quando for você a nos explicar como funciona o celular.',
        'Que você encontre interesse no seu trabalho, paz no seu lar e calma no seu coração.',
        'Nossos conselhos estão disponíveis, e você não precisa segui-los. O amor vem de qualquer jeito.',
        'Quando ouvimos você falar com respeito com os outros, sabemos que fizemos algo certo.',
        'Que o caminho que você escolheu brilhe para você, e que você nunca deixe de encontrar alegria nas pequenas coisas.',
        'Você nos trouxe nachas desde o primeiro dia até hoje. Que você também tenha muito nachas.',
        'Mesmo de longe, o seu lugar à mesa de Shabat é sentido. Feliz aniversário, amada.'
      ]],
      ['ktzara', 'Curtas', [
        'Querida menina, amamos você até o céu e de volta.',
        'Feliz aniversário, querida! Que você cresça com saúde e luz.',
        'Você é o nosso orgulho e a nossa alegria. Feliz aniversário!',
        'Que cada bom sonho seu encontre o caminho até você.',
        'Uma filha como você, e mil agradecimentos.',
        'Que você sempre tenha motivo para cantar.',
        'Orgulho de você, amor por você e abraços para você. Feliz aniversário!',
        'Um ano tão doce quanto o bolo, e mais longo ainda.',
        'Sorria, hoje é todo seu.'
      ]],
      ['mekorot', 'Com um versículo', [
        '"יברכך יי וישמרך" (Números 6:24). A bênção que sussurramos sobre você, e que hoje dizemos em voz alta.',
        '"כל כבודה בת מלך פנימה" (Salmos 45:14). A sua beleza começa por dentro, e que ela permaneça e cresça ali.',
        '"בנותינו כזוית מחטבות תבנית היכל" (Salmos 144:12). Você é um dos pilares da nossa casa. Feliz aniversário!',
        '"כי אשת חיל את" (Rute 3:11). Já vemos isso em você hoje.',
        '"יי ישמר צאתך ובואך מעתה ועד עולם" (Salmos 121:8). Para onde quer que você vá.',
        '"יתן לך כלבבך וכל עצתך ימלא" (Salmos 20:5). Que o seu coração a leve ao que é bom.',
        '"דרכיה דרכי נעם וכל נתיבותיה שלום" (Provérbios 3:17). Que você sempre escolha o caminho agradável.',
        '"פיה פתחה בחכמה ותורת חסד על לשונה" (Provérbios 31:26). Que isso possa ser dito de você.',
        '"והתענג על יי ויתן לך משאלת לבך" (Salmos 37:4). Amém, para o ano que vem e para toda a sua vida.'
      ]]
    ],
    chatuna: [
      ['tzeira', 'Muito curta', [
        'Mazal tov! Que o seu seja um lar de paz e alegria.',
        'Que vocês construam juntos um lar cheio de luz.',
        'Um amor que cresce a cada ano.',
        'Compartilhamos da sua alegria de todo o coração.',
        'Em boa hora, com boa sorte e sucesso!',
        'Que o caminho que vocês percorrerem juntos seja doce e seguro.',
        'Desejamos a vocês uma vida de contentamento.',
        'Sempre juntos, no bem e com boa saúde.'
      ]],
      ['maatafa', 'Para o envelope e o cheque', [
        'No dia do seu casamento, uma pequena contribuição para construir o seu lar. Que vocês ganhem o seu sustento com fartura e dignidade.',
        'Segue um pequeno auxílio para uma chaleira, uma geladeira ou o que vocês escolherem. Os bons votos não precisam ser trocados.',
        'Que esta seja a primeira pedra de mil no seu lar. Mazal tov!',
        'Aceitem com amor e usem para algo que os faça sorrir juntos.',
        'O presente será usado nas compras, e esperamos que a alegria nunca acabe.',
        'Ao novo casal: um pouco de nós e muitas bênçãos do Céu.',
        'Que sempre haja dinheiro no bolso de vocês, e ainda mais paz no lar.',
        'Junto com o envelope vai uma oração: que nada lhes falte, e que saibam se alegrar com o que têm.'
      ]],
      ['mishpacha', 'Da família', [
        'Desde pequenos, esperávamos ver vocês nesta alegria. Agora que ela chegou, nossos corações transbordam.',
        'Sejam bem-vindos, cada um, à família do outro. A partir de agora vocês têm muito mais gente que se importa com vocês.',
        'Que vocês levem adiante o bem que as duas casas lhes deram, e acrescentem a isso algo que seja só de vocês.',
        'A vovó costumava dizer: um bom lar se constrói com pequenas concessões. Que o seu seja feito com facilidade.',
        'Irmãos, irmãs, primos e todos os demais vão dançar por vocês até que os pés peçam misericórdia.',
        'Nossa mesa de Shabat ganhou mais uma cadeira, e nossos corações, vários tamanhos a mais. Mazal tov!',
        'Vimos vocês juntos e soubemos logo: é isso. Que essa certeza permaneça com vocês por toda a vida.',
        'Nossa porta está aberta para vocês, mesmo sem aviso, mesmo com roupa para lavar.'
      ]],
      ['chaverim', 'De amigos, colegas de trabalho e vizinhos', [
        'Da mesa ao lado da sua no escritório até a sua própria chupá, que salto feliz. Mazal tov!',
        'Queridos vizinhos, todo o prédio se alegra com vocês. Que o seu seja um lar tranquilo, de onde só se ouça canto.',
        'A equipe inteira deseja a vocês reuniões curtas no trabalho e refeições longas em casa.',
        'Nosso amigo se casou! Não vamos mais ligar às uma da manhã. Provavelmente.',
        'Vimos você procurando, esperando e torcendo. Como é bom ver você encontrar.',
        'Perdemos um colega de quarto e ganhamos um casamento. Um ótimo negócio.',
        'Que vocês saibam ouvir, incentivar um ao outro e rir juntos, do jeito que nós sabemos que vocês são.',
        'Nós estamos do lado da dança. Vocês, do lado da felicidade. Encontramo-nos no meio do caminho.'
      ]],
      ['mekorot', 'Com um versículo', [
        '"Voz de alegria e voz de regozijo, voz do noivo e voz da noiva" (Jeremias 33:11). Que esses sons sejam ouvidos no seu lar.',
        '"E eu te desposarei para sempre comigo" (Oseias 2:21). Que o seu laço seja para sempre.',
        '"Como o noivo se alegra com a noiva, assim se alegrará o seu D\'us com você" (Isaías 62:5). Que vocês se alegrem um com o outro dessa forma.',
        '"Melhor serão dois do que um" (Eclesiastes 4:9). E a partir de agora, vocês são dois.',
        '"Que você se torne milhares de miríades" (Gênesis 24:60). Uma bênção para a noiva e para descendência abençoada.',
        '"Que o Senhor faça a mulher que entra em sua casa como Raquel e Lia" (Rute 4:11). Que vocês mereçam construir um lar em Israel.',
        '"Quem encontrou uma esposa encontrou o bem" (Provérbios 18:22). Feliz é o noivo, e feliz é a noiva que tem um marido que sabe disso.',
        '"As muitas águas não podem apagar o amor" (Cântico dos Cânticos 8:7). Uma pequena chama que é guardada não se apaga.',
        '"O Senhor te abençoe e te guarde" (Números 6:24). E que Ele lhe conceda paz por onde você andar.'
      ]]
    ]
  };

  var TRAITS = [
    ['makshiva', 'Uma boa ouvinte', 'E obrigada por sempre ouvir, com uma paciência que nunca se cansa.'],
    ['matzchika', 'Engraçado', 'E continue me fazendo rir nos momentos mais inoportunos.'],
    ['ozeret', 'Sempre ajuda', 'Que toda a ajuda que você deu volte para você, com juros.'],
    ['mashkiana', 'Dá tudo de si', 'Todo o cuidado que você põe nos pequenos detalhes não passa despercebido por mim.'],
    ['optimit', 'Otimista', 'Seu jeito de enxergar o lado bom é contagiante, e fico feliz de ter pegado um pouco dele.'],
    ['chachama', 'Sábia', 'Que a sua sabedoria continue iluminando o meu caminho também.']
  ];

  var COMPLIMENTS = {
    'א': ['Amada', 'Nobre', 'Corajosa'], 'ב': ['Abençoada', 'Segura do seu caminho', 'De coração generoso'], 'ג': ['Heroica', 'O orgulho do lar', 'Pratica atos de bondade'],
    'ד': ['Cuidadosa', 'Precisa', 'Fala a verdade'], 'ה': ['Honesta', 'Harmoniosa', 'O coração do lar'], 'e': ['Prestativa', 'Uma rosa no jardim', 'Não há outra igual a ela'],
    'ז': ['Radiante', 'Ansiosa por cumprir mitzvot', 'Ouro puro'], 'ח': ['Sábia', 'Trabalhadeira', 'Sorridente'], 'ט': ['De coração bondoso', 'Pura', 'Um gosto de alegria'],
    'י': ['Íntegra', 'Criativa', 'Mais preciosa que o ouro'], 'כ': ['Sincera', 'Talentosa', 'Conquista corações'], 'ל': ['De coração caloroso', 'לומדת מכל אדם', 'Nunca desiste'],
    'מ': ['Doce', 'Acolhedora', 'Dedicada'], 'נ': ['De coração nobre', 'Agradável', 'Leal'], 'ס': ['Paciente', 'Curiosa', 'Perdoadora'],
    'ע': ['Amável', 'Independente', 'Alegre'], 'פ': ['Inteligente', 'Florescendo', 'Abre portas'], 'צ': ['Modesta', 'Cheia de risos', 'De mente clara'],
    'ק': ['Atenciosa', 'Luminosa', 'Leve nos passos'], 'ר': ['Sensível', 'Compassiva', 'Transbordando bondade'], 'ש': ['alegria', 'Diligente', 'Transbordando de luz'],
    'ת': ['De coração inteiro', 'Animada', 'Solidária']
  };

  var VERSES = [
    'אשת חיל מי ימצא ורחק מפנינים מכרה', 'בטח בה לב בעלה ושלל לא יחסר', 'גמלתהו טוב ולא רע כל ימי חייה', 'דרשה צמר ופשתים ותעש בחפץ כפיה',
    'היתה כאניות סוחר ממרחק תביא לחמה', 'ותקם בעוד לילה ותתן טרף לביתה וחק לנערתיה', 'זממה שדה ותקחהו מפרי כפיה נטעה כרם', 'חגרה בעוז מתניה ותאמץ זרועתיה',
    'טעמה כי טוב סחרה לא יכבה בלילה נרה', 'ידיה שלחה בכישור וכפיה תמכו פלך', 'כפה פרשה לעני וידיה שלחה לאביון', 'לא תירא לביתה משלג כי כל ביתה לבש שנים',
    'מרבדים עשתה לה שש וארגמן לבושה', 'נודע בשערים בעלה בשבתו עם זקני ארץ', 'סדין עשתה ותמכר וחגור נתנה לכנעני', 'Força e dignidade são as suas vestes, e ela ri do último dia',
    'פיה פתחה בחכמה ותורת חסד על לשונה', 'צופיה הליכות ביתה ולחם עצלות לא תאכל', 'קמו בניה ויאשרוה בעלה ויהללה', 'רבות בנות עשו חיל ואת עלית על כלנה',
    'שקר החן והבל היפי אשה יראת יי היא תתהלל', 'תנו לה מפרי ידיה ויהללוה בשערים מעשיה'
  ];
  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var PSUK_NUM = ['י', '11', '12', '13', '14', '15', '16', '17', '18', '19', 'כ', '21', '22', '23', '24', '25', '26', '27', '28', '29', 'ל', 'não'];

  function letters(name) {
    var out = [];
    String(name || '').split('').forEach(function (c) {
      c = FINALS[c] || c;
      if (ABC.indexOf(c) >= 0) out.push(c);
    });
    return out;
  }
  function nameVerses(name) {
    return letters(name).map(function (c) {
      var i = ABC.indexOf(c);
      return { letter: c, text: VERSES[i], ref: 'Provérbios 31, ' + PSUK_NUM[i] };
    });
  }
  function acrostic(name) {
    var seen = {};
    return letters(name).map(function (c) {
      var n = seen[c] || 0; seen[c] = n + 1;
      return { letter: c, word: COMPLIMENTS[c][n % 3] };
    });
  }
  function pool(kind, style) {
    var cats = DATA[kind];
    for (var i = 0; i < cats.length; i++) if (cats[i][0] === style) return cats[i][2];
    return cats[0][2];
  }
  function cleanAge(v) {
    var n = parseInt(v, 10);
    return n > 0 && n <= 120 ? n : 0;
  }
  function words(t) { return (String(t).match(/\S+/g) || []).length; }

  /* o: {style, i, name, age, traits:[], verses, acro, from, chatan, kala} */
  function compose(kind, o) {
    var list = pool(kind, o.style), body = list[((o.i || 0) % list.length + list.length) % list.length];
    var name = String(o.name || '').trim(), age = cleanAge(o.age), lines = [];
    if (kind === 'chatuna') {
      var a = String(o.chatan || '').trim(), b = String(o.kala || '').trim();
      lines.push(a && b ? a + ' e ' + b + ' queridos,' : 'Para os noivos,');
      lines.push(body);
      var from = String(o.from || '').trim();
      if (from) lines.push('Com amor, ' + from);
      return lines.join('\n');
    }
    var head = { chavera: ['', ' querido,', 'Querida amiga,'], isha: ['', ' minha querida,', 'Minha querida esposa,'], bat: ['', ' nossa querida,', 'Nossa querida filha,'] }[kind];
    lines.push(name ? name + head[1] : head[2]);
    if (age) lines.push(age === 1 ? 'Mazal tov pelo seu primeiro aniversário!' : 'Mazal tov pelo aniversário número ' + age + '!');
    lines.push(body);
    if (kind === 'chavera') (o.traits || []).forEach(function (k) {
      TRAITS.forEach(function (t) { if (t[0] === k) lines.push(t[2]); });
    });
    if (kind === 'isha' && o.verses) nameVerses(name).forEach(function (v) { lines.push(v.letter + ' – "' + v.text + '" (' + v.ref + ')'); });
    if (kind === 'bat') {
      if (o.acro) acrostic(name).forEach(function (x) { lines.push(x.letter + ' – ' + x.word); });
      var sign = { both: 'Com muito amor, mamãe e papai', ima: 'Com muito amor, mamãe', aba: 'Com muito amor, papai', mishpacha: 'Com amor, a família toda' }[o.from];
      if (sign) lines.push(sign);
    }
    return lines.join('\n');
  }
  function waUrl(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  var api = { DATA: DATA, TRAITS: TRAITS, COMPLIMENTS: COMPLIMENTS, VERSES: VERSES, compose: compose, nameVerses: nameVerses, acrostic: acrostic, words: words, waUrl: waUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="chavera"],[data-g46="isha"],[data-g46="bat"],[data-g46="chatuna"]');
  if (!box) return;
  var kind = box.getAttribute('data-g46');
  function $(n) { return box.querySelector('[data-g46-' + n + ']'); }
  function val(n) { var el = $(n); return el ? el.value : ''; }
  function on(n) { var el = $(n); return !!(el && el.checked); }
  var pressed = box.querySelector('[data-g46-style][aria-pressed=true]');
  var style = pressed ? pressed.getAttribute('data-g46-style') : DATA[kind][0][0], idx = 0;
  var traits = Array.prototype.map.call(box.querySelectorAll('[data-g46-trait][aria-pressed=true]'), function (b) { return b.getAttribute('data-g46-trait'); });
  var out = $('out'), wa = $('send');

  function run() {
    var o = { style: style, i: idx, name: val('name'), age: val('age'), traits: traits, verses: on('verses'), acro: on('acro'),
      from: val('from'), chatan: val('chatan'), kala: val('kala') };
    var text = compose(kind, o);
    out.textContent = text;
    wa.href = waUrl(text);
    var box2 = $('extra');
    if (box2 && kind === 'isha') fill(box2, nameVerses(o.name).map(function (v) { return [v.letter, v.text + ' (' + v.ref + ')']; }));
    if (box2 && kind === 'bat') fill(box2, acrostic(o.name).map(function (x) { return [x.letter, x.word]; }));
    var meter = $('meter');
    if (meter) {
      var n = words(text);
      meter.textContent = n + ' palavras · ' + (n <= 12 ? 'Cabe em um bilhete pequeno ou em um cheque' : n <= 25 ? 'Cabe confortavelmente em um cartão de felicitações' : 'Combina com uma página de felicitações ou uma mensagem');
    }
  }
  function fill(el, rows) {
    el.textContent = '';
    rows.forEach(function (r) {
      var li = document.createElement('li'), b = document.createElement('b');
      b.textContent = r[0] + ' – ';
      li.appendChild(b); li.appendChild(document.createTextNode(r[1]));
      el.appendChild(li);
    });
    if (!rows.length) { var li = document.createElement('li'); li.textContent = 'Digite um nome em hebraico e as linhas aparecerão aqui.'; el.appendChild(li); }
  }
  function each(sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), fn); }

  each('[data-g46-style]', function (b) {
    b.addEventListener('click', function () {
      style = b.getAttribute('data-g46-style'); idx = 0;
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      run();
    });
  });
  each('[data-g46-trait]', function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-g46-trait'), at = traits.indexOf(k);
      if (at >= 0) traits.splice(at, 1); else traits.push(k);
      b.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
      run();
    });
  });
  each('input,select', function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  $('next').addEventListener('click', function () { idx++; run(); });

  function copy(text, btn) {
    if (root.kelimCopy) root.kelimCopy(text, btn, 'Copiado ✓');
    else if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copiado ✓'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g46-copy]');
    if (b) {
      var holder = b.closest('[data-g46-item]');
      copy(holder ? holder.querySelector('p').textContent : out.textContent, b);
      return;
    }
    var s = e.target.closest('[data-g46-use]');
    if (s) {
      /* לקחת ברכה מהרשימה אל המחולל, עם השם */
      style = s.getAttribute('data-g46-use'); idx = +s.getAttribute('data-g46-i');
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-g46-style') === style ? 'true' : 'false'); });
      run();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  run();
})(typeof window !== 'undefined' ? window : this);
