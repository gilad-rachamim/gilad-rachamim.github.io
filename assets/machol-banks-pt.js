// בנקי מילים לפי נושא – למחוללים (בינגו, תשבץ, תפזורת). כל שורה: "מילה|הגדרה|ציור".
// עובד בלי שרת. נושא שאין כאן -> עוזר המילים (kelim-machol), ואם אין – מציעים נושא קרוב.
// en:1 = המילים באנגלית וההגדרה בספרדית (לתרגול אנגלית).
window.MC_BANKS = [
  { id: 'chanuka', name: 'Chanucá', em: '🕎', keys: ['janucá', 'januquiá', 'januká', 'hanukkah', 'macabeos', 'sevivón', 'sufganiá', 'kislev'], items: [
    'chanukiá|nela se acendem as velas da festa|🕎', 'sevivon|pião que cai em nun, gimel, hê ou pê|', 'sufganiá|bolinho frito, às vezes recheado de geleia|🍩', 'latke|panqueca de batata frita|',
    'Macabeus|apelido dos chashmonaim, heróis da festa|', 'chashmonaim|a família que se rebelou contra os gregos|', 'Matitiahu|pai de Yehudá e de seus irmãos|', 'Yehudá|o Macabeu, chefe da rebelião|',
    'shamash|a vela que acende todas as outras|', 'Kislev|o mês em que começa a festa|', 'Tevet|o mês em que termina a festa|', 'gregos|contra eles lutaram os chashmonaim|',
    'Templo|ali acenderam a menorá, em Jerusalém|', 'menorá|tinha sete braços no Templo|', 'azeite|encontrou-se um único frasco puro|🫒', 'frasco|recipiente pequeno onde se encontrou o azeite puro|',
    'pavio|molha-se no azeite e se acende|', 'velas|acrescenta-se uma a cada noite|🕯️', 'milagre|"Um grande ___ aconteceu ali"|✨', 'luzes|a festa das ___|💡',
    'Halel|se recita na oração todos os dias da festa|', 'oito|a quantidade de dias da festa|', 'Modiin|a cidade da família dos chashmonaim|', 'coragem|o que os Macabeus tiveram diante de um grande exército|',
    'Antíoco|o rei grego que impôs decretos|👑', 'janela|junto a ela se acende para divulgar o milagre|🪟', 'geleia|com ela se recheia a sufganiá|🍓', 'puro|o azeite que encontraram era ___|'
  ] },
  { id: 'purim', name: 'Purim', em: '🎭', keys: ['purim', 'meguilá', 'ester', 'disfraz', 'adar', 'mishloach manot'], items: [
    'meguilá|lê-se duas vezes na festa|📜', 'Ester|a rainha que salvou os judeus|👸', 'Mordechai|primo de Ester, sentava-se à porta do rei|', 'Hamã|o malvado que queria exterminar os judeus|',
    'Achashverosh|o rei que reinava da Índia até a Etiópia|🤴', 'Vashti|a rainha que não foi ao banquete|', 'Chushan|a capital onde se passa a história|', 'matraca|faz-se soar ao ouvir o nome do malvado|',
    'fantasia|a pessoa se veste com ela na festa|🎭', 'manot|envia-se mishloach ___ aos amigos|🎁', 'presentes|___ aos pobres, uma mitzvá da festa|', 'banquete|comida festiva do dia de Purim|🍽️',
    'Adar|o mês da festa|', 'sorteio|a palavra "pur" (em hebraico) significa ___|🎲', 'palácio|a casa do rei|🏰', 'anel|o rei o deu a Hamã e depois a Mordechai|💍',
    'cavalo|Mordechai o montou pelas ruas da cidade|🐴', 'jejum|antes da festa cumpre-se o "___ de Ester"|', 'coroa|a rainha a colocou na cabeça|👑', 'trono|ali se senta o rei|',
    'alegria|"Quando entra Adar, aumenta a ___"|😊', 'máscara|cobre o rosto numa fantasia|', 'decreto|Hamã emitiu um ___ contra os judeus|', 'judeus|o povo que se salvou na história|',
    'cetro|o rei o estendeu a Ester|', 'palhaço|fantasia divertida com nariz vermelho|🤡'
  ] },
  { id: 'pesach', name: 'Pessach', em: '🍷', keys: ['pésaj', 'séder', 'noite do sêder', 'matzá', 'hagadá', 'éxodo', 'nisán'], items: [
    'matzá|come-se no lugar do pão|', 'hagadá|lê-se na noite do sêder|📖', 'sêder|a noite do ___: a primeira noite da festa|', 'chametz|elimina-se antes da festa|🍞',
    'maror|erva amarga que lembra a escravidão|🥬', 'charoset|pasta doce que lembra o barro|', 'karpas|verdura que se molha em água salgada|', 'afikomen|pedaço de matzá que as crianças escondem|',
    'taça|bebem-se quatro na noite do sêder|🍷', 'Eliyahu|abre-se a porta em sua honra|', 'Moisés|tirou os filhos de Israel do Egito|', 'Faraó|rei do Egito que não queria libertá-los|',
    'Egito|o país de onde saíram os filhos de Israel|', 'pragas|dez ___ açoitaram o Egito|', 'rã|uma das pragas: pulava por todos os lados|🐸', 'gafanhotos|praga em que os insetos devoraram as plantas|',
    'escuridão|nessa praga não se via nada|🌑', 'mar|abriu-se em dois diante dos filhos de Israel|🌊', 'Nissan|o mês da festa|', 'liberdade|a festa da ___: outro nome de Pessach|',
    'keará|sobre ela colocam-se os alimentos do sêder|', 'zeroá|osso na keará, em lembrança do sacrifício|', 'ovo|na keará, em lembrança do sacrifício da festa|🥚', 'perguntas|as quatro ___ que faz a criança mais nova|',
    'busca|a ___ do chametz à noite, à luz de uma vela|🕯️', 'escravos|"___ fomos do Faraó no Egito"|', 'deserto|andaram por ele quarenta anos|🏜️'
  ] },
  { id: 'tishrei', name: 'Rosh Hashaná e Yom Kipur', em: '🍎', keys: ['rosh hashaná', 'yom kipur', 'kipur', 'tishrei', 'festas de Tishrei', 'shofar', 'selijot', 'yamim noraim'], items: [
    'shofar|toca-se no Rosh Hashaná|📯', 'maçã|molha-se no mel|🍎', 'mel|molha-se nele para um ano doce|🍯', 'romã|pedimos tantas mitzvot quantas são as suas sementes|',
    'Tishrei|o mês de Rosh Hashaná|', 'selichot|recitam-se antes das festas|', 'tekiá|som longo do shofar|', 'teruá|nove sons curtos do shofar|',
    'shevarim|três sons do shofar|', 'tashlich|vai-se à água para lançar os pecados|', 'Kipur|o dia do jejum e do perdão|', 'jejum|não se come nem se bebe|',
    'neilá|a última oração de Yom Kipur|', 'peixe|come-se a cabeça, "para que sejamos cabeça"|🐟', 'simanim|alimentos especiais da refeição festiva|', 'chalá|pão redondo para a festa|🍞',
    'teshuvá|volta-se atrás do que não esteve bem|', 'ano|"Um ___ bom e doce"|', 'machzor|o livro de orações das festas|📖', 'bênção|desejamo-la a toda a família|',
    'chatimá|"Gmar ___ tová"|✍️', 'tâmara|um dos simanim da refeição|', 'perdão|pedimo-lo a quem magoamos|', 'intenção|reza-se com ela, de todo o coração|'
  ] },
  { id: 'sukot', name: 'Sucot e Simchat Torá', em: '🌿', keys: ['sucot', 'sucá', 'simchat Torá', 'as quatro espécies', 'lulav', 'etrog'], items: [
    'sucá|nela se vive sete dias|🛖', 'chach|o teto da sucá, feito de galhos|🌿', 'lulav|galho de palmeira que se agita|🌴', 'etrog|fruto amarelo e perfumado|🍋',
    'mirto|galho de folhas pequenas e bom aroma|', 'salgueiro|galho que cresce junto à água|', 'enfeites|penduram-se na sucá para embelezá-la|✨', 'ushpizin|convidados especiais que se convidam à sucá|',
    'Hoshaná|o sétimo dia: ___ Rabá|', 'rolos|em Simchat Torá dança-se com os ___|📜', 'hakafot|dança-se em círculo com o rolo da Torá|💃', 'colheita|a festa da ___: quando se recolhem as lavouras|',
    'chuva|depois da festa começa-se a rezar por ela|🌧️', 'paredes|as paredes da sucá|', 'deserto|a sucá lembra os dias no ___|🏜️', 'nuvem|a ___ de glória que acompanhava os filhos de Israel|☁️',
    'sete|a quantidade de dias da festa em Israel|', 'Tishrei|o mês da festa|', 'alegria|"O tempo da nossa ___": outro nome da festa|😊', 'estrelas|vêem-se através do chach|⭐',
    'frutas|penduram-se como enfeite na sucá|🍇', 'quatro|as ___ espécies|', 'guirlanda|enfeite de papel colorido|', 'bandeira|as crianças a agitam em Simchat Torá|🚩'
  ] },
  { id: 'tubishvat', name: 'Tu Bishvat, árvores e natureza', em: '🌳', keys: ['tu bishvat', 'tu bi shvat', 'árboles', 'naturaleza', 'plantas', 'as sete espécies', 'shvat'], items: [
    'árvores|o Ano Novo das ___|🌳', 'Shvat|o mês do Ano Novo das árvores|', 'amendoeira|a primeira árvore que floresce no inverno|🌸', 'figo|fruta doce das sete espécies|',
    'tâmara|fruta doce que cresce na palmeira|', 'azeitona|dela se extrai o azeite|🫒', 'videira|nela crescem as uvas|🍇', 'romã|fruta vermelha com muitas sementes|',
    'trigo|cereal com que se faz o pão|🌾', 'cevada|cereal das sete espécies|', 'plantio|a ação de plantar uma árvore jovem|🌱', 'raiz|a parte da árvore debaixo da terra|',
    'tronco|a parte grossa da árvore|🪵', 'galho|sai do tronco e tem folhas|', 'folha|verde e pendurada no galho|🍃', 'flor|bonita e perfumada, dela nasce o fruto|🌼',
    'semente|dela brota uma nova planta|', 'floresta|muitas árvores juntas|🌲', 'alfarrobeira|árvore de fruto marrom e doce|', 'natureza|árvores, animais, rios e montanhas|🏞️',
    'terra|nela se planta|', 'água|a árvore a bebe|💧', 'sol|dá à árvore luz e calor|☀️', 'frutas|comem-se no sêder de Tu Bishvat|🍎'
  ] },
  { id: 'shavuot', name: 'Shavuot', em: '🌾', keys: ['shavuot', 'entrega da Torá', 'bikurim', 'livro de Rute', 'siván'], items: [
    'Torá|recebemo-la no monte Sinai|📜', 'Sinai|a montanha onde se entregou a Torá|⛰️', 'bikurim|os primeiros frutos levados ao Templo|🧺', 'leite|na festa comem-se pratos com ___|🥛',
    'queijo|come-se torta de ___ na festa|🧀', 'Rute|a meguilá que se lê na festa|📖', 'Noemi|a sogra de Rute|', 'Boaz|casou-se com Rute|',
    'Sivan|o mês da festa|', 'omer|conta-se cinquenta dias desde Pessach: a contagem do ___|', 'cinquenta|os dias que se contam até a festa|', 'colheita|a festa da ___: a colheita do trigo|',
    'trigo|cereal que se colhe na festa|🌾', 'coroa|flores que se colocam na cabeça|💐', 'cesta|a dos primeiros frutos|🧺', 'tábuas|as duas ___ da Aliança|',
    'mandamentos|os dez ___|', 'Moisés|subiu ao monte e desceu com as tábuas|', 'tikun|o ___ da noite de Shavuot: estuda-se a noite inteira|', 'flores|com elas se enfeita a casa na festa|🌸',
    'trovões|"Houve ___ e relâmpagos"|', 'sete|contam-se ___ semanas desde Pessach|', 'verde|a cor dos enfeites da festa|💚'
  ] },
  { id: 'shabat', name: 'Shabat', em: '🕯️', keys: ['shabat', 'shabat kodesh', 'kidush', 'havdalá', 'véspera de shabat'], items: [
    'velas|acendem-se antes de Shabat|🕯️', 'kidush|abençoa-se o vinho ao começar a refeição|🍷', 'chalá|pão trançado de Shabat|🍞', 'havdalá|com ela se separa Shabat dos demais dias|',
    'besamim|especiarias que se cheiram na havdalá|🌿', 'vinho|sobre ele se diz o kidush|🍇', 'descanso|"Um dia de ___ e santidade"|😌', 'shalom|"Shabat ___": assim se cumprimenta|',
    'zemirot|cantos ao redor da mesa|🎶', 'véspera|a sexta-feira: a ___ de Shabat|', 'parashá|lê-se na sinagoga toda semana|', 'Torá|lê-se na sinagoga|📜',
    'chamin|guisado quente que se cozinha a noite inteira|🍲', 'rainha|"Shabat, a ___": outro nome de Shabat|👑', 'noiva|"Vem, meu amado, ao encontro da ___"|', 'refeição|em Shabat há três|🍽️',
    'sétimo|Shabat é o ___ dia|', 'criação|Hashem descansou da obra da ___|', 'toalha|estende-se, branca, sobre a mesa|', 'convidados|convidam-se para a refeição|',
    'trabalho|em Shabat não se faz nenhum ___|', 'santidade|"Um dia de descanso e ___"|', 'família|sentam-se juntos ao redor da mesa|👨‍👩‍👧'
  ] },
  { id: 'atzmaut', name: 'Dia da Independência de Israel', em: '✡️', keys: ['yom haatzmaut', 'independencia', 'israel', 'yom hazikarón', 'bandera', 'sionismo'], items: [
    'bandeira|azul e branca, agita-se|', 'independência|o dia em que nasceu o Estado|🎉', 'Herzl|o visionário do Estado: "Se você quiser, não é um sonho"|', 'menorá|o emblema do Estado, com sete braços|🕎',
    'Knesset|o parlamento de Israel|🏛️', 'Hatikvá|o hino nacional|🎵', 'fogos de artifício|iluminam o céu na noite da festa|🎆', 'churrasco|carne na brasa no dia da festa|🍖',
    'aviões|voam em formação sobre o país|✈️', 'tochas|acendem-se na cerimônia do monte Herzl|🔥', 'cerimônia|ato solene com discursos|', 'Jerusalém|a capital de Israel|',
    'soldados|protegem o país|🪖', 'lembrança|o Dia da ___, antes da Independência|🕯️', 'sirene|ao ouvi-la ficamos de pé em silêncio|', 'governo|dirige o país|',
    'presidente|o chefe do Estado, eleito pela Knesset|', 'Iyar|o mês do Dia da Independência|', 'kibutz|vilarejo onde tudo se compartilha|🚜', 'Estado|Israel tornou-se um ___ em 1948|',
    'aliá|judeus que vêm morar em Israel|✈️', 'azul|uma das duas cores da bandeira|💙', 'branco|a outra cor da bandeira|🤍', 'estrela|a ___ de Davi, no centro da bandeira|✡️'
  ] },
  { id: 'chayot', name: 'Animais', em: '🦁', keys: ['animales', 'animal', 'animais selvagens', 'animais de fazenda', 'mascotas', 'zoológico', 'fauna'], items: [
    'leão|o rei dos animais|🦁', 'elefante|tem uma tromba longa|🐘', 'zebra|um cavalo com listras brancas e pretas|🦓', 'tigre|grande felino com listras|🐯',
    'macaco|gosta de banana e pula de árvore em árvore|🐒', 'urso|dorme no inverno e adora mel|🐻', 'lobo|vive em matilha e uiva para a lua|🐺', 'raposa|animal astuto de cauda peluda|🦊',
    'coelho|pula e tem orelhas compridas|🐰', 'gato|faz miau|🐱', 'cachorro|late e cuida da casa|🐶', 'cavalo|pode ser montado|🐴',
    'vaca|nos dá leite|🐄', 'ovelha|tem lã|🐑', 'galo|canta cocoricó pela manhã|🐓', 'pato|nada no lago e faz quá-quá|🦆',
    'coruja|ave noturna|🦉', 'águia|ave grande que voa muito alto|🦅', 'tartaruga|avança devagar e leva a casa nas costas|🐢', 'cobra|rasteja sem patas|🐍',
    'crocodilo|vive no rio e tem dentes afiados|🐊', 'golfinho|mamífero inteligente que vive no mar|🐬', 'baleia|o mamífero maior do mar|🐋', 'tubarão|peixe predador com uma barbatana nas costas|🦈',
    'pinguim|ave que não voa e vive no frio|🐧', 'camelo|vive no deserto e tem corcova|🐪', 'abelha|fabrica o mel|🐝', 'borboleta|primeiro foi uma lagarta|🦋',
    'formiga|pequeno inseto trabalhador|🐜', 'ouriço|tem espinhos nas costas|🦔', 'esquilo|junta nozes para o inverno|🐿️', 'rã|pula perto do lago|🐸'
  ] },
  { id: 'peirot', name: 'Frutas e verduras', em: '🍎', keys: ['frutas', 'verduras', 'frutas e verduras', 'fruta', 'verdura', 'comida', 'alimentación', 'alimentação saudável'], items: [
    'maçã|fruta vermelha ou verde|🍎', 'banana|fruta amarela e alongada|🍌', 'laranja|fruta da qual se faz suco|🍊', 'uva|cresce em cachos|🍇',
    'melancia|verde por fora e vermelha por dentro|🍉', 'melão|fruta redonda e doce do verão|🍈', 'pera|fruta verde com formato de lâmpada|🍐', 'ameixa|fruta roxa com caroço|',
    'pêssego|pele macia como veludo|🍑', 'cereja|fruta pequena e vermelha com caroço|🍒', 'morango|fruta vermelha com sementes por fora|🍓', 'limão|fruta amarela e ácida|🍋',
    'abacaxi|fruta com uma coroa de folhas|🍍', 'manga|fruta tropical laranja e doce|🥭', 'kiwi|marrom e peludo por fora, verde por dentro|🥝', 'tomate|verdura vermelha para a salada|🍅',
    'pepino|verdura verde e alongada para a salada|🥒', 'cenoura|verdura laranja que os coelhos adoram|🥕', 'cebola|faz chorar ao cortá-la|🧅', 'alho|dá sabor picante às comidas|🧄',
    'milho|espiga de grãos amarelos|🌽', 'pimentão|verdura vermelha, amarela ou verde|🫑', 'alface|folhas verdes para a salada|🥬', 'brócolis|verdura verde que parece uma arvorezinha|🥦',
    'berinjela|verdura roxa|🍆', 'abóbora|verdura grande e laranja|🎃', 'abacate|com ele se faz uma pasta verde|🥑', 'coco|fruto grande e duro com água por dentro|🥥'
  ] },
  { id: 'guf', name: 'Corpo humano', em: '🫀', keys: ['corpo humano', 'cuerpo', 'órganos', 'salud', 'sistemas do corpo', 'biología'], items: [
    'coração|bombeia o sangue por todo o corpo|❤️', 'pulmões|servem para respirar|🫁', 'cérebro|com ele pensamos|🧠', 'estômago|ali se digere a comida|',
    'fígado|o órgão interno mais grande|', 'rins|filtram o sangue|', 'ossos|deles é feito o esqueleto|🦴', 'músculos|nos permitem nos mover e levantar|💪',
    'pele|cobre todo o corpo|', 'olhos|servem para ver|👀', 'orelhas|servem para ouvir|👂', 'nariz|serve para cheirar|👃',
    'língua|serve para saborear|👅', 'dentes|servem para mastigar; escovam-se duas vezes ao dia|🦷', 'sangue|líquido vermelho que circula pelo corpo|🩸', 'artéria|conduto que sai do coração|',
    'veia|conduto que devolve o sangue ao coração|', 'joelho|articulação no meio da perna|🦵', 'cotovelo|articulação no meio do braço|', 'ombro|une o braço ao corpo|',
    'costelas|ossos que protegem o coração e os pulmões|', 'crânio|o osso que protege o cérebro|', 'nervos|levam mensagens do cérebro ao corpo|', 'dedo|temos cinco em cada mão|☝️',
    'unha|cresce na ponta do dedo|💅', 'esqueleto|todos os ossos juntos|💀', 'pulso|sente-se no punho|'
  ] },
  { id: 'chalal', name: 'O espaço', em: '🚀', keys: ['espacio', 'cosmos', 'estrellas', 'sistema solar', 'planetas', 'astronomía', 'universo'], items: [
    'Sol|a estrela no centro do sistema solar|☀️', 'Lua|ilumina a noite e gira ao redor da Terra|🌙', 'estrela|ponto brilhante no céu noturno|⭐', 'Marte|o planeta vermelho|🔴',
    'Júpiter|o planeta maior|', 'Saturno|planeta cercado de anéis|🪐', 'Vênus|o planeta mais quente|', 'Urano|planeta esverdeado que gira de lado|',
    'Netuno|o planeta mais distante do Sol|', 'astronauta|viaja ao espaço com um traje especial|👩‍🚀', 'foguete|lança as naves ao espaço|🚀', 'nave|veículo que viaja pelo espaço|',
    'satélite|gira ao redor da Terra e transmite sinais|🛰️', 'galáxia|bilhões de estrelas juntas|🌌', 'meteoro|pedra que queima no ar e parece estrela cadente|☄️', 'cometa|corpo de gelo com uma longa cauda|☄️',
    'telescópio|com ele se observam as estrelas|🔭', 'órbita|o caminho de um planeta ao redor do Sol|', 'gravidade|a força que nos puxa para o chão|', 'atmosfera|a camada de ar que envolve a Terra|',
    'eclipse|___ do Sol: a Lua cobre o Sol|🌒', 'cratera|buraco redondo na superfície da Lua|', 'asteroide|grande rocha que gira no espaço|', 'Ramón|Ilan ___, o primeiro astronauta israelense|',
    'nebulosa|nuvem de gás e poeira no espaço|'
  ] },
  { id: 'mada', name: 'Ciências', em: '🔬', keys: ['ciencia', 'ciencias', 'experimentos', 'química', 'física', 'laboratorio', 'ciência e tecnologia'], items: [
    'átomo|a partícula minúscula de que tudo é feito|⚛️', 'molécula|vários átomos unidos|', 'oxigênio|o gás que respiramos|', 'hidrogênio|o gás mais leve|',
    'carbono|elemento presente em todo ser vivo|', 'ímã|atrai o ferro|🧲', 'eletricidade|passa pelos fios e acende a lâmpada|⚡', 'força|um empurrão ou um puxão|',
    'energia|a capacidade de realizar um trabalho|🔋', 'laboratório|ali se fazem experimentos|🥼', 'experimento|nele se testa uma hipótese|🧪', 'hipótese|suposição científica que se comprova|',
    'microscópio|amplia as coisas muito pequenas|🔬', 'célula|a menor unidade dos seres vivos|', 'bactéria|ser minúsculo que só se vê com microscópio|🦠', 'planta|fabrica seu alimento com a luz do sol|🌱',
    'vapor|água em estado gasoso|', 'gelo|água em estado sólido|🧊', 'ebulição|quando a água chega a cem graus|', 'termômetro|mede a temperatura|🌡️',
    'massa|a quantidade de matéria de um corpo|', 'volume|o espaço que um corpo ocupa|', 'luz|viaja mais rápido que tudo|💡', 'som|onda que chega aos ouvidos|🔊',
    'condutor|material que transmite a eletricidade|', 'proveta|tubo de vidro para experimentos|🧪'
  ] },
  { id: 'aretz', name: 'A Terra de Israel', em: '🗺️', keys: ['Eretz Israel', 'israel', 'ciudades', 'cidades israelenses', 'lugares do país', 'geografía', 'patria'], items: [
    'Jerusalém|a capital de Israel|', 'Haifa|cidade sobre o Carmelo, com porto|⚓', 'Eilat|a cidade do sul, à beira do mar Vermelho|🐠', 'Tiberíades|cidade à beira do lago Kinéret|',
    'Tzfat|a cidade dos cabalistas, na Galileia|', 'Neguev|o deserto do sul do país|🏜️', 'Galileia|a região verde do norte|', 'Kinéret|o grande lago de água doce|💧',
    'Jordão|o rio que deságua no mar Morto|', 'Hermon|montanha alta e nevada no inverno|🏔️', 'Carmelo|montanha perto de Haifa|', 'Masada|fortaleza sobre um penhasco junto ao mar Morto|',
    'Golã|as alturas do ___, a nordeste|', 'Aravá|vale árido entre o mar Morto e Eilat|', 'Shefelá|a região entre as montanhas e a costa|', 'Acre|cidade antiga com muralhas e porto|',
    'Yafo|antigo porto junto a Tel Aviv|', 'Hebrom|a cidade da Caverna dos Patriarcas|', 'Kótel|resto do Templo, em Jerusalém|', 'Samaria|região montanhosa no centro do país|',
    'Tabor|montanha arredondada no vale de Jezreel|⛰️', 'Netanya|cidade costeira em Sharon|🏖️', 'Ramon|a grande cratera do Neguev|', 'Modiin|cidade entre Jerusalém e Tel Aviv|',
    'Shiló|onde ficava o Tabernáculo antes de Jerusalém|'
  ] },
  { id: 'tanach', name: 'Personagens da Bíblia', em: '📜', keys: ['tanaj', 'biblia', 'personagens bíblicos', 'torá', 'jumash', 'patriarcas', 'profetas', 'bereshit', 'parashá da semana', 'parashá'], items: [
    'Abraão|pai da nação, saiu de Harã|', 'Sara|esposa de Abraão e mãe de Itzjak|', 'Itzjak|o filho de Abraão|', 'Rebeca|deu de beber aos camelos de Eliezer|🐪',
    'Yaacov|pai das doze tribos|', 'Raquel|a esposa amada de Yaacov|', 'Lea|a irmã mais velha de Raquel|', 'Yosef|recebeu uma túnica colorida|🧥',
    'Moisés|recebeu a Torá no monte Sinai|', 'Aarão|o sumo sacerdote, irmão de Moisés|', 'Miriam|saiu com pandeiros e danças|🥁', 'Josué|levou o povo para a terra|',
    'Débora|juíza e profetisa, sentava-se sob uma palmeira|', 'Gideão|venceu com trezentos guerreiros|', 'Sansão|herói cuja força estava em seu cabelo|💪', 'Samuel|o profeta que ungiu Saul e Davi|',
    'Saul|o primeiro rei de Israel|👑', 'Davi|venceu Golias e tornou-se rei|', 'Salomão|o rei sábio que construiu o Templo|', 'Eliyahu|o profeta que subiu ao céu num redemoinho|',
    'Jonas|foi engolido por um grande peixe|🐋', 'Nôach|construiu uma arca antes do dilúvio|🚢', 'Adão|o primeiro homem|', 'Eva|a primeira mulher|',
    'Rute|a moabita, bisavó do rei Davi|', 'Ester|a rainha da história de Purim|', 'Daniel|escapou da cova dos leões|🦁', 'Ana|orou em Shiló e teve um filho|'
  ] },
  { id: 'miktzoot', name: 'Profissões', em: '👩‍⚕️', keys: ['profesiones', 'profesión', 'oficios', 'trabajo', 'quando crescer'], items: [
    'médico|cura os doentes|👨‍⚕️', 'enfermeira|cuida dos doentes e aplica injeções|💉', 'professora|ensina na escola|👩‍🏫', 'babá|cuida das crianças pequenas|',
    'policial|faz respeitar a lei|👮', 'bombeiro|apaga os incêndios|👨‍🚒', 'piloto|pilota aviões|👨‍✈️', 'motorista|dirige um ônibus ou um táxi|🚌',
    'cozinheiro|cozinha no restaurante|👨‍🍳', 'padeiro|faz pão e bolos|🥖', 'marceneiro|faz móveis de madeira|🪚', 'eletricista|conserta a instalação elétrica|💡',
    'encanador|conserta os canos e as torneiras|🔧', 'cabeleireiro|com ele cortamos o cabelo|💈', 'fotógrafo|tira fotos|📸', 'pintor|pinta quadros|🎨',
    'cantor|canta músicas|🎤', 'agricultor|cultiva frutas e verduras|👨‍🌾', 'carteiro|traz as cartas e os pacotes|📬', 'veterinário|o médico dos animais|🐕',
    'engenheiro|projeta prédios e pontes|🏗️', 'programador|escreve programas para o computador|👨‍💻', 'juiz|decide no tribunal|⚖️', 'arquiteto|desenha as plantas das casas|📐',
    'farmacêutico|entrega os remédios na farmácia|💊', 'bibliotecário|trabalha na biblioteca|📚', 'mohel|faz a brit milá nos bebês|', 'soldado|protege o país|🪖'
  ] },
  { id: 'sport', name: 'Esportes', em: '⚽', keys: ['deporte', 'deportes', 'fútbol', 'jogos com bola', 'Jogos Olímpicos', 'educação física'], items: [
    'futebol|chuta a bola para marcar gols|⚽', 'basquete|arremessa a bola na cesta|🏀', 'tênis|bate na bola com raquete por cima da rede|🎾', 'natação|esporte praticado na piscina|🏊',
    'corrida|o esporte das pernas velozes|🏃', 'ciclismo|pedala-se|🚴', 'vôlei|passa-se a bola com as mãos por cima da rede|🏐', 'ginástica|saltos, cambalhotas e flexibilidade|🤸',
    'caratê|arte marcial japonesa|🥋', 'gol|marca-se ao colocar a bola no gol|🥅', 'árbitro|apita e faz cumprir as regras|', 'treinador|orienta a equipe|',
    'equipe|os jogadores que jogam juntos|', 'medalha|recebe-se pelo primeiro, segundo ou terceiro lugar|🏅', 'taça|o prêmio da equipe vencedora|🏆', 'olimpíadas|competição mundial a cada quatro anos|',
    'quadra|nela se joga|', 'bola|redonda e que quica|', 'maratona|corrida muito longa|', 'xadrez|jogo de pensar com rei e rainha|♟️',
    'esqui|desliza-se sobre a neve|⛷️', 'surfe|desliza-se sobre as ondas com uma prancha|🏄', 'apito|o árbitro sopra nele|', 'estádio|grande campo com muitos assentos|🏟️',
    'torcedores|torcem pela equipe|📣', 'jogador|joga em uma equipe|'
  ] },
  { id: 'tachbura', name: 'Transportes', em: '🚗', keys: ['transporte', 'transportes', 'meios de transporte', 'vehículos', 'auto', 'autos', 'segurança no trânsito'], items: [
    'carro|viaja-se nele pela rua|🚗', 'ônibus|leva muitos passageiros e para nos pontos|🚌', 'trem|corre sobre trilhos|🚆', 'avião|voa pelo céu|✈️',
    'barco|navega pelo mar|🚢', 'bote|flutua no lago, com remos|🚣', 'moto|duas rodas e um motor|🏍️', 'bicicleta|pedala-se|🚲',
    'caminhão|leva cargas pesadas|🚚', 'táxi|paga-se ao motorista para nos levar|🚕', 'ambulância|corre para o hospital|🚑', 'helicóptero|voa com hélices sobre a cabeça|🚁',
    'trator|o veículo forte do agricultor|🚜', 'estrada|por ela se viaja|🛣️', 'semáforo|vermelho, amarelo e verde|🚦', 'volante|gira-se para mudar de direção|',
    'roda|redonda, gira|🛞', 'combustível|abastece-se no posto|⛽', 'ponto|ali se espera o ônibus|🚏', 'porto|ali atracam os barcos|⚓',
    'patinete|impulsiona-se com o pé ou com um motor elétrico|🛴', 'teleférico|cabine que sobe a montanha por um cabo|🚡', 'cinto|afivela-se em cada viagem|', 'passageiro|vai sentado no veículo e não dirige|',
    'faixa|___ de pedestres: as faixas brancas|🚸', 'capacete|usa-se na cabeça ao andar de bicicleta|⛑️'
  ] },
  { id: 'choref', name: 'Inverno e clima', em: '🌧️', keys: ['invierno', 'clima', 'o tempo', 'estaciones', 'as estações', 'lluvia', 'otoño'], items: [
    'chuva|gotas que caem das nuvens|🌧️', 'neve|branca e fria, com ela se faz um boneco|❄️', 'nuvem|branca ou cinza no céu|☁️', 'relâmpago|clarão de luz na tempestade|⚡',
    'trovão|o barulho que segue o relâmpago|', 'arco-íris|aparece depois da chuva, com sete cores|🌈', 'vento|sopra e faz voar as folhas|💨', 'tempestade|chuva forte com vento|⛈️',
    'guarda-chuva|nos protege da chuva|☂️', 'botas|calçado alto para as poças|👢', 'poça|água na calçada depois de chover|', 'casaco|usa-se quando faz frio|🧥',
    'luvas|aquecem as mãos|🧤', 'cachecol|enrola-se no pescoço|🧣', 'aquecimento|aquece a casa|', 'granizo|bolinhas de gelo que caem do céu|',
    'neblina|nuvem baixa que não deixa ver bem|🌫️', 'frio|o oposto do calor|🥶', 'sopa|prato quente dos dias de inverno|🍲', 'inverno|a estação fria|',
    'outono|a estação em que caem as folhas|🍂', 'primavera|a estação em que brotam as flores|🌷', 'verão|a estação quente|', 'graus|servem para medir a temperatura|🌡️',
    'cobertor|nos cobre à noite|'
  ] },
  { id: 'kayitz', name: 'Verão e férias', em: '🏖️', keys: ['verano', 'vacaciones', 'férias de verão', 'descanso', 'mar', 'colônia de férias', 'playa'], items: [
    'mar|ali vamos nadar|🌊', 'areia|com ela se fazem castelos na praia|🏖️', 'sol|forte e quente no verão|☀️', 'sorvete|sobremesa fria e gostosa|🍦',
    'melancia|a fruta vermelha do verão|🍉', 'chapéu|protege a cabeça do sol|👒', 'óculos|os ___ de sol protegem os olhos|🕶️', 'toalha|serve para se secar depois do mar|',
    'piscina|ali se nada|🏊', 'protetor|o ___ solar se passa antes de tomar sol|🧴', 'boias|ajudam os pequenos a flutuar|', 'férias|as ___ da escola|',
    'colônia de férias|atividades para crianças nas férias|', 'excursão|sai-se com mochila e água|🎒', 'barraca|dorme-se nela ao ar livre|⛺', 'água-viva|criatura marinha que pica|🪼',
    'caramujo|sua concha encontra-se na praia|🐚', 'ondas|quebram na praia|', 'balde|enche-se de areia e água|🪣', 'picolé|sorvete no palito|',
    'ventilador|gira e refresca|', 'ar-condicionado|esfria a casa|❄️', 'piquenique|comida ao ar livre, sobre um cobertor|🧺', 'salva-vidas|vigia os banhistas na praia|🛟'
  ] },
  { id: 'beitsefer', name: 'Escola', em: '🏫', keys: ['escuela', 'colegio', 'escola primária', 'volta às aulas', 'aula', 'clase', 'material escolar'], items: [
    'mochila|bolsa que se leva nas costas|🎒', 'caderno|nele se escrevem as tarefas|📓', 'lápis|escreve-se com ele e pode-se apagar|✏️', 'borracha|apaga o que foi escrito a lápis|',
    'régua|com ela se traça uma linha reta|📏', 'apontador|deixa o lápis afiado|', 'estojo|ali se guardam os lápis|', 'lousa|o professor escreve nela|',
    'sala de aula|ali aprendemos juntos|🏫', 'recreio|o tempo para brincar entre as aulas|', 'sinal|anuncia o fim do recreio|🔔', 'prova|verifica o que aprendemos|📝',
    'nota|recebe-se depois da prova|', 'lição|___ de matemática, ___ de inglês|', 'diretora|a responsável por toda a escola|', 'pátio|ali se brinca no recreio|',
    'biblioteca|ali se pegam livros emprestados|📚', 'boletim|recebe-se no fim do semestre|📜', 'tesoura|serve para cortar o papel|✂️', 'cola|cola papel com papel|',
    'canetinhas|com elas se colorem os desenhos|🖍️', 'matemática|ali se aprende a somar e multiplicar|➕', 'aluno|estuda na escola|🧑‍🎓', 'computador|nele se escreve e se busca informação|💻',
    'compasso|com ele se traça um círculo|'
  ] },
  { id: 'muzika', name: 'Música e instrumentos', em: '🎵', keys: ['música', 'instrumentos musicais', 'tocar música', 'canciones'], items: [
    'violão|instrumento de seis cordas|🎸', 'piano|tem teclas brancas e pretas|🎹', 'violino|toca-se com um arco|🎻', 'tambor|bate-se com baquetas|🥁',
    'flauta|instrumento de sopro com furos|🪈', 'trompete|instrumento de sopro de metal e som forte|🎺', 'saxofone|instrumento de sopro curvo, de metal|🎷', 'harpa|o instrumento que tocava o rei Davi|',
    'orquestra|muitos músicos juntos|', 'regente|fica em frente à orquestra com uma batuta|', 'coral|um grupo de cantores|', 'cantor|canta músicas|🎤',
    'canção|tem estrofes e refrão|🎶', 'refrão|a parte que se repete na canção|', 'melodia|a música da canção|', 'notas|com elas se escreve a música|🎼',
    'corda|fio tensionado do violão|', 'ritmo|a batida da canção|', 'microfone|amplifica a voz|🎙️', 'acordeão|instrumento com fole e teclas|🪗',
    'triângulo|instrumento de percussão de três lados|🔺', 'pratos|dois discos de metal que se chocam|', 'show|o cantor sobe ao palco e canta|', 'palco|ali se fica durante o show|',
    'shofar|instrumento de sopro feito de um chifre de carneiro|📯'
  ] },
  { id: 'yomhuledet', name: 'Aniversário e festa', em: '🎂', keys: ['cumpleaños', 'feliz aniversário', 'fiesta', 'festa de aniversário', 'bar mitzvah', 'bat mitzvah', 'evento'], items: [
    'bolo|nele se colocam velas|🎂', 'velas|sopram-se pedindo um desejo|🕯️', 'balões|enchem-se para decorar|🎈', 'presente|embrulhado em papel colorido|🎁',
    'surpresa|algo que não esperávamos|🎉', 'desejo|pede-se ao soprar as velas|🌟', 'cartão|nele se escreve uma mensagem de parabéns|💌', 'chapéu|o ___ de festa pontudo|🥳',
    'dança|nos movemos no ritmo da música|💃', 'amigos|são convidados para a festa|👫', 'convite|envia-se antes da festa|✉️', 'chocolate|guloseima marrom e doce|🍫',
    'balas|doces coloridos|🍬', 'enfeites|guirlandas e cores na parede|', 'coroa|coloca-se na criança que faz aniversário|👑', 'foto|tiramos uma de lembrança|📷',
    'músicas|"Parabéns pra você" e outras ___|🎶', 'cadeira|nela se levanta quem faz aniversário|🪑', 'idade|a quantidade de anos que temos|', 'brincadeiras|___ em grupo na festa|',
    'pizza|triângulos com queijo|🍕', 'alegria|o que se sente na festa|😊', 'fogos de artifício|luzes coloridas no céu|🎆', 'guloseimas|chocolate, balas e chicletes|🍭'
  ] },
  { id: 'en-chayot', name: 'Inglês: animais', em: '🐶', en: 1, keys: ['animais em inglês', 'inglês animais', 'animals', 'english animals'], items: [
    'CAT|gato|🐱', 'DOG|cachorro|🐶', 'LION|leão|🦁', 'TIGER|tigre|🐯', 'ELEPHANT|elefante|🐘', 'MONKEY|macaco|🐒', 'HORSE|cavalo|🐴', 'COW|vaca|🐄',
    'SHEEP|ovelha|🐑', 'BIRD|pássaro|🐦', 'FISH|peixe|🐟', 'RABBIT|coelho|🐰', 'BEAR|urso|🐻', 'WOLF|lobo|🐺', 'FOX|raposa|🦊', 'ZEBRA|zebra|🦓',
    'GIRAFFE|girafa|🦒', 'MOUSE|rato|🐭', 'DUCK|pato|🦆', 'FROG|rã|🐸', 'SNAKE|cobra|🐍', 'TURTLE|tartaruga|🐢', 'BEE|abelha|🐝', 'BUTTERFLY|borboleta|🦋',
    'OWL|coruja|🦉', 'CAMEL|camelo|🐪', 'DOLPHIN|golfinho|🐬', 'SHARK|tubarão|🦈', 'PENGUIN|pinguim|🐧', 'CHICKEN|galinha|🐔'
  ] },
  { id: 'en-basic', name: 'Inglês: primeiras palavras', em: '🔤', en: 1, keys: ['inglés', 'english', 'palavras em inglês', 'vocabulário em inglês', 'cores em inglês', 'inglês para crianças'], items: [
    'RED|vermelho|🔴', 'BLUE|azul|🔵', 'GREEN|verde|🟢', 'YELLOW|amarelo|🟡', 'BLACK|preto|⚫', 'WHITE|branco|⚪', 'ORANGE|laranja|🟠', 'PINK|rosa|🩷',
    'PURPLE|roxo|🟣', 'BROWN|marrom|🟤', 'BOOK|livro|📕', 'PENCIL|lápis|✏️', 'SCHOOL|escola|🏫', 'TEACHER|professora|👩‍🏫', 'FRIEND|amigo|🤝', 'MOTHER|mamãe|👩',
    'FATHER|papai|👨', 'SISTER|irmã|👧', 'BROTHER|irmão|👦', 'HOUSE|casa|🏠', 'WATER|água|💧', 'APPLE|maçã|🍎', 'BREAD|pão|🍞', 'HAPPY|feliz|😊',
    'BIG|grande|', 'SMALL|pequeno|', 'SUN|sol|☀️', 'MOON|lua|🌙', 'TABLE|mesa|', 'CHAIR|cadeira|🪑', 'BALL|bola|⚽', 'TREE|árvore|🌳'
  ] }
];
