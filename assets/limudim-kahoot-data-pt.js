/* מאגר שאלות למחולל החידונים (limudim/kahoot). שורה = נושא|רמה|שאלה|תשובה נכונה|שגויה|שגויה|שגויה
   רמה: 1 קל, 2 בינוני, 3 מאתגר. שאלה עד 95 תווים, תשובה עד 60 (מגבלות Kahoot). */
window.KAHOOT_TOPICS = [
  { g: 'Festas e datas', items: [
    ['rh', 'Rosh Hashaná', '🍎'], ['yk', 'Yom Kipur', '🕊'], ['sukkot', 'Sucot e Simchat Torá', '🌿'],
    ['chanuka', 'Chanucá', '🕎'], ['tubishvat', 'Tu BiShvat', '🌳'], ['purim', 'Purim', '🎭'],
    ['pesach', 'Pessach', '🍷'], ['omer', 'A contagem do Ômer e Lag BaÔmer', '🔥'], ['shavuot', 'Shavuot', '⛰'],
    ['tzomot', 'Tishá BeAv e os jejuns', '🕯'], ['shabbat', 'Shabat', '🕯']
  ] },
  { g: 'A terra de Israel', items: [
    ['eretz', 'A terra de Israel', '🗺'], ['yerushalayim', 'Jerusalém', '🏛'], ['atzmaut', 'Dia da Independência e sionismo', '✡']
  ] },
  { g: 'Torá e Tanach', items: [
    ['bereshit', 'O livro de Gênesis', '📜'], ['shemot', 'Moisés e a saída do Egito', '🌊'], ['navi', 'Profetas e reis', '👑']
  ] },
  { g: 'Preceitos', items: [
    ['brachot', 'Bênçãos e preceitos', '🙏']
  ] }
];

window.KAHOOT_BANK = `
rh|1|Em que mês hebraico cai Rosh Hashaná?|Tishrei|Nissan|Elul|Cheshvan
rh|1|Quantos dias dura Rosh Hashaná na Terra de Israel?|Dois dias|Um dia|Três dias|Sete dias
rh|1|O que se come em Rosh Hashaná para ter um ano doce?|Maçã com mel|Matsá|Latkes|Orelhas de Hamã
rh|1|Que instrumento se toca em Rosh Hashaná?|O shofar|A trombeta|A flauta|O tambor
rh|1|Em que mês se toca o shofar toda manhã antes de Rosh Hashaná?|Elul|Adar|Tevet|Sivan
rh|2|Como se chama o costume de ir a uma fonte de água em Rosh Hashaná?|Tashlich|Kaparot|Hakafot|A queima do chamets
rh|2|Quais são os três toques do shofar?|Tekiá, Shevarim, Teruá|Tekiá, repique, eco|Voz, relâmpago, trovão|Canto, melodia, música
rh|2|O que são os "simanim" (sinais) na noite de Rosh Hashaná?|Alimentos comidos como bom sinal|Placas na sinagoga|Rezas especiais|Presentes para as crianças
rh|2|O que são os "Dez Dias de Teshuvá" (arrependimento)?|Os dias de Rosh Hashaná até Yom Kipur|Os dez dias antes de Pessach|Os dez dias depois de Sucot|Dez dias do mês de Elul
rh|3|Que relato se lê na Torá no segundo dia de Rosh Hashaná?|A amarração de Isaac|A criação do mundo|A abertura do Mar Vermelho|A entrega da Torá
rh|3|Segundo a tradição, o que foi criado em Rosh Hashaná?|O primeiro ser humano|A luz|O mar|As estrelas
rh|3|A reza de quem se lê na haftará de Rosh Hashaná?|Chaná (Ana)|Sará|Rachel|Rut
yk|1|Em que data cai Yom Kipur?|10 de Tishrei|1 de Tishrei|15 de Tishrei|10 de Tevet
yk|1|Quanto tempo dura o jejum de Yom Kipur?|Cerca de 25 horas|12 horas|48 horas|6 horas
yk|1|O que significa a palavra "Kipur"?|Expiação, perdão dos pecados|Limpeza da casa|Grande alegria|Um jejum público
yk|1|Como termina Yom Kipur na sinagoga?|Com o toque do shofar|Com o acendimento de velas|Com a leitura da Meguilá|Com o balançar do lulav
yk|2|Como se chama a última reza de Yom Kipur?|Neilá|Mussaf|Kol Nidrei|Havdalá
yk|2|Que livro do Tanach se lê em Minchá de Yom Kipur?|Jonas|Rut|Ester|Lamentações
yk|2|De que cor se costuma vestir em Yom Kipur?|Branco|Preto|Azul|Vermelho
yk|2|Que calçado é proibido usar em Yom Kipur?|Sapato de couro|Sapato de pano|Sapato de borracha|Sapato de plástico
yk|2|O que fazer antes de Yom Kipur se magoamos um amigo?|Pedir perdão a ele|Doar à sinagoga|Jejuar um dia a mais|Basta rezar
yk|3|Quem entrava no Santo dos Santos em Yom Kipur na época do Templo?|O Sumo Sacerdote|O rei|O profeta|Todos os levitas
yk|3|O que se diz em voz alta após o "Shemá Israel" só em Yom Kipur?|ברוך שם כבוד מלכותו לעולם ועד|אין כאלוקינו|אדון עולם|ה' מלך ה' מלך
sukkot|1|Quantas espécies se tomam em Sucot?|Quatro|Três|Sete|Duas
sukkot|1|Quantos dias se fica na sucá?|Sete|Oito|Três|Dez
sukkot|1|O que se comemora em Simchat Torá?|Terminar a Torá e recomeçá-la|A entrega da Torá|A escrita de um rolo da Torá|A inauguração do Templo
sukkot|1|Qual destes não é uma das quatro espécies?|O figo|O etrog|A murta|O salgueiro
sukkot|2|Qual espécie tem ao mesmo tempo sabor e aroma?|O etrog|O salgueiro|A murta|O lulav
sukkot|2|De que deve ser feita a cobertura da sucá (sechach)?|De plantas que cresceram da terra|Lona de plástico|Chapa de metal|Tecido colorido
sukkot|2|Como se chamam os convidados chamados à sucá a cada dia?|Ushpizin|Querubins|Guardiões|Mensageiros
sukkot|2|Quantas hakafot (voltas) se fazem em Simchat Torá?|Sete|Quatro|Dez|Três
sukkot|2|Em que data começa Sucot?|15 de Tishrei|15 de Nissan|10 de Tishrei|25 de Kislev
sukkot|2|Em lembrança de que se fica na sucá?|Das cabanas em que moramos no deserto|Da destruição do Templo|Do milagre do jarro de azeite|Do maná que caiu no deserto
sukkot|3|O que se faz com os ramos de salgueiro em Hoshaná Rabá?|Batem-se no chão|São queimados|São pendurados na sucá|São guardados para Pessach
sukkot|3|Que Meguilá se costuma ler em Sucot?|Eclesiastes|Rut|Cântico dos Cânticos|Ester
sukkot|3|Por que outro nome a Torá chama Sucot?|Festa da Colheita Final|Festa da Ceifa|Festa da Primavera|Festa das Primícias
chanuka|1|Quantos dias dura Chanucá?|Oito|Sete|Dez|Três
chanuka|1|Em que data começa Chanucá?|25 de Kislev|14 de Adar|15 de Shevat|1 de Tevet
chanuka|1|Como se chama a vela usada para acender as outras?|Shamash|Servo|Luminária|Líder
chanuka|1|Que comida frita em óleo se come em Chanucá?|Sufganiyot (sonhos)|Orelhas de Hamã|Matsá|Karpás
chanuka|1|Que letras há no sevivon (pião) na Terra de Israel?|נ ג ה פ|נ ג ה ש|א ב ג ד|ש מ ח ה
chanuka|2|Contra quem os macabeus lutaram?|Os gregos|Os romanos|Os babilônios|Os persas
chanuka|2|Quem foi o pai da família dos hasmoneus?|Matitiahu|Yehudá|Yochanan|Shimon
chanuka|2|Qual foi o milagre do jarro de azeite?|Azeite para um dia ardeu oito dias|O jarro se encheu sozinho|Acharam-se cem jarros|O azeite nunca mais acabou
chanuka|2|Segundo a halachá, onde se coloca a chanukiá?|À porta ou janela, para divulgar o milagre|No quarto|Na cozinha|No porão
chanuka|3|Quantas velas se acendem em toda Chanucá, sem o shamash?|36|44|8|28
chanuka|3|Que texto se acrescenta em Chanucá na reza e no Bircat Hamazon?|Al Hanissim|Yaalé Veyavó|Anênu|Avinu Malkênu
chanuka|3|O que significa o nome "Chanucá"?|A reinauguração do altar e do Templo|O acendimento de velas|A vitória na guerra|A festa da luz
tubishvat|1|O que se comemora em Tu BiShvat?|O Ano Novo das árvores|O Ano Novo dos reis|O Ano Novo dos anos|O Dia da Independência
tubishvat|1|O que se costuma fazer em Tu BiShvat?|Plantar árvores|Construir uma sucá|Ler uma Meguilá|Acender velas
tubishvat|1|Quantas são as "sete espécies"?|Sete|Cinco|Quatro|Dez
tubishvat|1|Em que estação cai Tu BiShvat (em Israel)?|Inverno|Primavera|Verão|Outono
tubishvat|2|Qual destes não é uma das sete espécies?|A maçã|A romã|A azeitona|O figo
tubishvat|2|Qual destes é uma das sete espécies?|A cevada|O arroz|A maçã|A pera
tubishvat|2|Qual é o costume da noite de Tu BiShvat?|Um Sêder de Tu BiShvat com frutas|Ler a Hagadá|As hakafot|Tashlich
tubishvat|3|Por que Tu BiShvat é importante na halachá?|Inicia o ano do dízimo dos frutos das árvores|Nele começa o ano da shemitá|Nele se levam as primícias|Nele começa a ceifa
purim|1|Que Meguilá se lê em Purim?|A Meguilá de Ester|A Meguilá de Rut|A Meguilá de Lamentações|O Cântico dos Cânticos
purim|1|Quem era o vilão na Meguilá de Ester?|Hamã|Assuero|Mordechai|Charvoná
purim|1|O que se envia aos amigos em Purim?|Mishlôach manot (comidas de presente)|Velas|As quatro espécies|Matsot
purim|1|Qual rainha salvou o povo de Israel?|Ester|Vashti|Débora|Rut
purim|1|Que comida triangular se come em Purim?|Orelhas de Hamã|Sufganiyot|Latkes|Chalá
purim|2|Quais são as quatro mitzvot de Purim?|Meguilá, envio de comidas, doações a pobres, banquete|Meguilá, shofar, sucá, matsá|Reza, jejum, tsedacá, velas|Envio de comidas, velas, Halel, Tashlich
purim|2|Em que data cai Purim na maioria dos lugares?|14 de Adar|15 de Adar|13 de Adar|25 de Kislev
purim|2|O que se comemora em Jerusalém no dia 15 de Adar?|Shushan Purim|O jejum de Ester|Purim Katan|Lag BaÔmer
purim|2|Como se chamava a capital de Assuero?|Susã (Shushan)|Babilônia|Nínive|Jerusalém
purim|2|O que significa a palavra "Pur"?|Sorteio (sorte)|Festa|Rei|Alegria
purim|2|Quem não se prostrou diante de Hamã?|Mordechai|Assuero|Zeresh|Todos os servos do rei
purim|3|Quantos filhos Hamã tinha?|Dez|Sete|Doze|Três
purim|3|Que jejum vem antes de Purim?|O jejum de Ester|O jejum de Guedaliá|O 10 de Tevet|Tishá BeAv
pesach|1|Em que data é a noite do Sêder?|15 de Nissan|15 de Tishrei|14 de Adar|6 de Sivan
pesach|1|O que se come em Pessach no lugar do pão?|Matsá|Pão pita|Pãozinho|Bolo
pesach|1|Quantos copos de vinho se bebem na noite do Sêder?|Quatro|Três|Sete|Dois
pesach|1|Quantas pragas D'us enviou sobre o Egito?|Dez|Sete|Doze|Cinco
pesach|1|Quem costuma perguntar o "Ma Nishtaná"?|A criança mais nova|O avô|O rabino|O convidado
pesach|2|Qual foi a última praga?|A morte dos primogênitos|Os gafanhotos|A escuridão|O granizo
pesach|2|O que o maror (erva amarga) nos lembra?|A amargura da escravidão no Egito|O maná no deserto|A abertura do Mar Vermelho|A alegria da festa
pesach|2|O que o charosset lembra?|O barro com que construímos no Egito|O maná no deserto|O sangue das pragas|O mel da Terra de Israel
pesach|2|O que se faz, na manhã da véspera de Pessach, com o chamets que sobrou?|Queima-se|Come-se no Sêder|Esconde-se|Guarda-se para Shavuot
pesach|2|Quantos filhos são mencionados na Hagadá?|Quatro|Três|Dois|Sete
pesach|2|Quem tirou Moisés do Nilo?|A filha do faraó|Miriam|Yocheved|Tsiporá
pesach|2|Que mar se abriu para os filhos de Israel?|O Mar Vermelho|O Mar Morto|O mar Mediterrâneo|O mar da Galileia
pesach|3|Como se chama a matsá comida no fim da refeição?|Aficoman|Korech|Karpás|Zerôa
pesach|3|Que canto no fim da Hagadá fala de um cabrito, um gato e um cão?|Chad Gadiá|Echad Mi Yodea|Dayenu|Adir Hu
omer|1|Quantos dias se contam na contagem do Ômer?|49|50|40|7
omer|1|O que se acende em Lag BaÔmer?|Fogueiras|Chanukiot|Velas de Shabat|Lanternas
omer|2|De que festa até que festa se conta o Ômer?|De Pessach a Shavuot|De Sucot a Chanucá|De Purim a Pessach|De Shavuot a Tishá BeAv
omer|2|Ao túmulo de quem se sobe em Meron em Lag BaÔmer?|Rabi Shimon bar Yochai|Rabi Akiva|Maimônides (Rambam)|O rei David
omer|2|Os alunos de quem morreram nos dias do Ômer?|Rabi Akiva|Rabi Shimon|Hilel, o Ancião|Moisés
omer|3|O que era a oferta do Ômer na época do Templo?|Uma oferta de farinha de cevada|Um cordeiro em holocausto|Dois pães de trigo|Vinho para libação
omer|3|Quanto vale ל"ג em guematria?|33|30|3|13
omer|3|Que livro de Cabalá é atribuído a Rabi Shimon bar Yochai?|O Zohar|Mishnê Torá|Shulchan Aruch|O Kuzari
shavuot|1|O que os filhos de Israel receberam em Shavuot?|A Torá|O maná|A Terra de Israel|O Tabernáculo
shavuot|1|Em que monte a Torá foi entregue?|O monte Sinai|O monte do Templo|O monte Carmelo|O monte Nebo
shavuot|1|Que alimentos se costuma comer em Shavuot?|Comidas de leite|Sufganiyot|Matsot|Maçã com mel
shavuot|1|Quantos mandamentos foram dados no monte Sinai?|Dez|Sete|Doze|Treze
shavuot|2|Que Meguilá se lê em Shavuot?|Rut|Ester|Eclesiastes|Lamentações
shavuot|2|O que se leva ao Templo a partir de Shavuot?|As primícias (bikurim)|As quatro espécies|O sacrifício de Pessach|O meio shekel
shavuot|2|Em que data cai Shavuot?|6 de Sivan|15 de Nissan|1 de Elul|9 de Av
shavuot|2|O que se costuma fazer na noite de Shavuot?|Estudar Torá a noite toda|Sentar na sucá|Acender uma fogueira|Tocar o shofar
shavuot|2|Como se chamava a sogra de Rut?|Noemi|Orpá|Miriam|Ana
shavuot|3|Que rei famoso descende de Rut, a moabita?|O rei David|O rei Saul|Josué, filho de Nun|O rei Ezequias
shavuot|3|Por que outro nome a Torá chama Shavuot?|Festa da Ceifa|Festa da Colheita Final|Festa das Matsot|Festa das Luzes
tzomot|1|O que se lembra em Tishá BeAv?|A destruição do Templo|A saída do Egito|A entrega da Torá|O milagre de Chanucá
tzomot|2|Que Meguilá se lê em Tishá BeAv?|Lamentações (Eichá)|Ester|Rut|Eclesiastes
tzomot|2|Quantos Templos foram destruídos em Tishá BeAv?|Dois|Um|Três|Nenhum
tzomot|2|Que jejum marca o começo do cerco a Jerusalém?|O 10 de Tevet|O jejum de Guedaliá|O jejum de Ester|Tishá BeAv
tzomot|2|Como se chamam as semanas entre 17 de Tamuz e Tishá BeAv?|Bein Hametsarim (entre as aflições)|Os Dias Temíveis|A contagem do Ômer|Os dias de Selichot
tzomot|2|A morte de quem se chora no jejum de Guedaliá?|Guedaliá, filho de Achikam|O profeta Jeremias|O rei Sedecias|Ezra, o Escriba
tzomot|2|O que fizeram os espiões, que causou o choro de Tishá BeAv?|Falaram mal da Terra de Israel|Adoraram o bezerro de ouro|Lutaram contra Amalek|Fugiram para o Egito
tzomot|3|Que império destruiu o Segundo Templo?|Roma|Babilônia|Grécia|Pérsia
tzomot|3|Que império destruiu o Primeiro Templo?|Babilônia|Roma|Grécia|Assíria
tzomot|3|Que dia de alegria cai seis dias depois de Tishá BeAv?|Tu BeAv|Tu BiShvat|Lag BaÔmer|Rosh Chôdesh Elul
shabbat|1|Quantas velas, no mínimo, se costuma acender na entrada do Shabat?|Duas|Uma|Sete|Três
shabbat|1|Sobre o que se faz o Kidush na noite de Shabat?|Sobre um copo de vinho|Sobre um copo de água|Sobre um copo de leite|Sobre uma fatia de bolo
shabbat|1|Quantas chalot se colocam numa refeição de Shabat?|Duas|Uma|Três|Quatro
shabbat|1|Como se chama a cerimônia de despedida do Shabat?|Havdalá|Kidush|Bircat Hamazon|Cabalat Shabat
shabbat|1|Em que dia da Criação D'us descansou?|No sétimo|No sexto|No primeiro|No terceiro
shabbat|2|Em lembrança de que se colocam duas chalot?|Da porção dupla de maná da sexta-feira|Dos dois Templos|Dos dois primeiros patriarcas|De ter o bastante para os convidados
shabbat|2|Na Havdalá, o que se abençoa além do vinho e da vela?|Especiarias aromáticas (bessamim)|O pão|A água|O sal
shabbat|2|Segundo a Mishná, quantos trabalhos principais são proibidos no Shabat?|39|36|40|18
shabbat|2|Que canto de Cabalat Shabat chama o Shabat de "noiva"?|Lechá Dodi|Adon Olam|Eshet Chayil|Yedid Nefesh
shabbat|3|O que o eruv permite no Shabat?|Carregar objetos dentro da área cercada|Cozinhar no Shabat|Andar de carro|Acender a luz
shabbat|3|Com que palavras abre o mandamento do Shabat nas duas versões dos Dez Mandamentos?|זכור ושמור|קדש ושבות|נוח ושבות|כבד ואהוב
eretz|1|Qual é o grande rio da Terra de Israel?|O Jordão|O Nilo|O Eufrates|O Yarkon
eretz|1|Qual é o lugar mais baixo do mundo em terra firme?|O Mar Morto|O mar da Galileia|Eilat|O vale de Jezreel
eretz|1|Em que cidade fica a Gruta de Machpelá?|Hebron|Belém|Safed (Tsfat)|Siquém
eretz|1|Qual é o maior lago de água doce de Israel?|O mar da Galileia|O Mar Morto|O Mar Vermelho|O lago Hula
eretz|2|Que cidade os filhos de Israel conquistaram primeiro na Terra?|Jericó|Ai|Hebron|Jerusalém
eretz|2|Qual destes não está sepultado na Gruta de Machpelá?|A matriarca Rachel|Abraão|Sará|Isaac
eretz|2|Onde está sepultada a matriarca Rachel?|No caminho para Belém|Em Hebron|Em Jerusalém|Em Tiberíades
eretz|2|Qual é o monte mais alto sob controle de Israel?|O monte Hermon|O monte Meron|O monte Tabor|O monte Carmelo
eretz|2|Que cidade é chamada de "cidade dos cabalistas"?|Safed (Tsfat)|Tiberíades|Hebron|Jerusalém
eretz|2|Em que monte Elias enfrentou os profetas de Baal?|O monte Carmelo|O monte Sinai|O monte Tabor|O monte Gerizim
eretz|2|Que tribo não recebeu uma herança na Terra?|Levi|Judá|Dã|Aser
eretz|2|De que monte Moisés viu a Terra antes de morrer?|O monte Nebo|O monte Sinai|O monte das Oliveiras|O monte Meron
eretz|3|O que significa "uma terra que mana leite e mel"?|Uma terra fértil e abençoada|Uma terra com muitas vacas|Uma terra muito quente|Uma terra muito grande
eretz|3|O que se faz com a terra no ano da shemitá?|Não se semeia nem se cultiva|Semeia-se duas vezes|Levam-se dela as primícias|Ela é vendida
yerushalayim|1|Como se chama o muro que restou do monte do Templo, onde se reza?|O Muro Ocidental (Kotel)|O túmulo de David|A Torre de David|O Portão de Jaffa
yerushalayim|1|Quem construiu o Primeiro Templo?|O rei Salomão|O rei David|Herodes|Ezra, o Escriba
yerushalayim|1|O que se diz no fim da noite do Sêder?|לשנה הבאה בירושלים הבנויה|שנה טובה ומתוקה|חג שמח|שבת שלום
yerushalayim|2|Quem conquistou Jerusalém e fez dela a capital?|O rei David|O rei Saul|Josué|O rei Salomão
yerushalayim|2|Em que monte o Templo foi construído?|O monte Moriá|O monte das Oliveiras|O monte Scopus|O monte Carmelo
yerushalayim|2|Quem ampliou e embelezou muito o Segundo Templo?|Herodes|Neemias|Judá Macabeu|Ciro
yerushalayim|2|Em que ano Jerusalém foi reunificada?|1967|1948|1973|1956
yerushalayim|2|Quantas vezes por ano se peregrinava a Jerusalém?|Três|Uma|Sete|Quatro
yerushalayim|3|Que rei persa permitiu reconstruir o Templo?|Ciro|Assuero|Nabucodonosor|Tito
yerushalayim|3|Como se chama a antiga fonte de Jerusalém?|A fonte de Guichon|Ein Guedi|Beer Sheva|A fonte de Charod
atzmaut|1|Em que data hebraica é o Dia da Independência?|5 de Iyar|5 de Nissan|14 de Nissan|28 de Iyar
atzmaut|1|Quem proclamou a criação do Estado de Israel?|David Ben-Gurion|Theodor Herzl|Chaim Weizmann|Menachem Begin
atzmaut|1|Em que ano foi criado o Estado de Israel?|1948|1967|1917|1897
atzmaut|1|O que aparece no centro da bandeira de Israel?|A Estrela de David|Uma menorá|Uma coroa|Um leão
atzmaut|2|Quem é chamado de "o visionário do Estado"?|Theodor Herzl|David Ben-Gurion|Zeev Jabotinsky|Golda Meir
atzmaut|2|Como se chama o hino do Estado de Israel?|Hatikvá|Jerusalém de Ouro|Hava Naguila|Ani Maamin
atzmaut|2|O que aparece no brasão do Estado?|Uma menorá e dois ramos de oliveira|Uma Estrela de David e uma espada|Um leão e uma coroa|As Tábuas da Aliança
atzmaut|2|Em que data é o Dia de Jerusalém?|28 de Iyar|5 de Iyar|9 de Av|27 de Nissan
atzmaut|2|Que data cai um dia antes do Dia da Independência?|Dia da Memória dos soldados caídos de Israel|O Dia do Holocausto|O Dia de Jerusalém|Lag BaÔmer
atzmaut|3|Em que cidade foi o Primeiro Congresso Sionista?|Basileia|Viena|Paris|Londres
atzmaut|3|Em que cidade o Estado foi proclamado?|Tel Aviv|Jerusalém|Haifa|Rechovot
bereshit|1|Em quantos dias D'us criou o mundo?|Seis|Sete|Quatro|Dez
bereshit|1|Quem foi o primeiro ser humano?|Adão|Noé|Abraão|Caim
bereshit|1|Quem construiu a arca?|Noé|Moisés|Abraão|Jacó
bereshit|1|Quantos filhos homens Jacó teve?|Doze|Dez|Sete|Três
bereshit|2|O que Jacó viu no sonho em Bet El?|Uma escada com anjos subindo e descendo|Sete vacas|Feixes se curvando|O sol e a lua
bereshit|2|Quem vendeu José?|Seus irmãos|Seu pai|Potifar|O faraó
bereshit|2|Qual foi o novo nome de Jacó?|Israel|Abraão|Judá|Edom
bereshit|2|Quem foi a esposa de Isaac?|Rivcá (Rebeca)|Rachel|Lea|Sará
bereshit|2|O que Jacó deu a José que despertou o ciúme dos irmãos?|Uma túnica listrada|Um anel de ouro|Uma espada|Um camelo
bereshit|2|Quem interpretou os sonhos do faraó?|José|Moisés|Daniel|Jacó
bereshit|2|Qual foi o sinal de que não haveria outro dilúvio?|O arco-íris na nuvem|Uma pomba|Uma estrela|Um relâmpago
bereshit|3|O que D'us prometeu a Abraão no Pacto entre as Partes?|A Terra à sua descendência|Que ele seria rei|Que viveria duzentos anos|Que não haveria dilúvio
bereshit|3|Qual irmão propôs vender José em vez de matá-lo?|Judá|Reuven (Rúben)|Shimon (Simeão)|Benjamim
bereshit|3|Que idade Abraão tinha quando Isaac nasceu?|100|90|75|120
shemot|1|Quem tirou os filhos de Israel do Egito?|Moisés|Josué|Aarão|José
shemot|1|O que caiu do céu para os filhos de Israel no deserto?|O maná|Pão|Uvas|Neve
shemot|1|Quantos anos os filhos de Israel andaram pelo deserto?|Quarenta|Sete|Vinte|Cem
shemot|1|Quantos livros tem a Torá?|Cinco|Três|Sete|Dez
shemot|2|O que Moisés viu quando D'us se revelou a ele pela primeira vez?|Uma sarça ardente|Uma coluna de nuvem|Um arco-íris na nuvem|Um anjo com uma espada
shemot|2|O que os filhos de Israel fizeram quando Moisés demorou no monte?|Um bezerro de ouro|A torre de Babel|Voltaram ao Egito|Construíram o Tabernáculo
shemot|2|Como se chamava o irmão de Moisés?|Aarão|Yitrô (Jetro)|Josué|Caleb
shemot|2|O que Moisés fez com as Tábuas quando viu o bezerro?|Quebrou-as|Escondeu-as|Deu-as a Aarão|Enterrou-as
shemot|2|Quem foi o sogro de Moisés?|Yitrô (Jetro)|Labão|Balaão|O faraó
shemot|2|O que estava escrito nas Tábuas?|Os Dez Mandamentos|Os nomes das tribos|O livro de Gênesis|O Cântico do Mar
shemot|2|Como se chamava o santuário que levavam no deserto?|O Tabernáculo (Mishkan)|O Heichal|A bamá (altar no alto)|A sucá
shemot|3|Quem saiu a dançar com as mulheres após a abertura do mar?|Miriam|Débora|Yocheved|Tsiporá
shemot|3|Quem comandou a guerra contra Amalek em Refidim?|Josué|Caleb|Aarão|Chur
navi|1|Quem foi o primeiro rei de Israel?|Saul|David|Salomão|Samuel
navi|1|Quem David venceu com uma pedra da funda?|Golias|Saul|Absalão|Senaqueribe
navi|2|Que profeta ungiu Saul e David?|Samuel|Natã|Elias|Isaías
navi|2|Que profeta subiu ao céu num redemoinho?|Elias|Eliseu|Jonas|Jeremias
navi|2|Que profetisa e juíza se sentava sob uma palmeira?|Débora|Chuldá|Yael|Miriam
navi|2|O que engoliu o profeta Jonas?|Um grande peixe|Um leão|Uma serpente|Uma águia
navi|2|Quem liderou o povo após a morte de Moisés?|Josué|Caleb|Aarão|Gideão
navi|2|O que Salomão pediu a D'us no sonho?|Sabedoria e um coração que escuta|Muita riqueza|Vitória sobre os inimigos|Vida longa
navi|2|Este herói bíblico tinha a força nos cabelos. Quem é ele?|Sansão|Gideão|David|Jefté
navi|2|Quantos salmos há no livro de Tehilim (Salmos)?|150|120|100|613
navi|3|A que cidade Jonas foi enviado para advertir os habitantes?|Nínive|Babilônia|Tiro|Társis
navi|3|Em quantos reinos o povo se dividiu após a morte de Salomão?|Dois|Três|Quatro|Doze
navi|3|Que rei destruiu o Primeiro Templo?|Nabucodonosor|Tito|Ciro|Antíoco
navi|3|Que profeta viu ossos secos voltarem à vida?|Ezequiel|Isaías|Jeremias|Oseias
navi|3|Quantos livros tem o Tanach pela contagem tradicional?|24|39|12|50
brachot|1|Que bênção se diz sobre uma maçã?|בורא פרי העץ|בורא פרי האדמה|המוציא לחם מן הארץ|שהכל נהיה בדברו
brachot|1|Que bênção se diz sobre o pão?|המוציא לחם מן הארץ|בורא מיני מזונות|בורא פרי העץ|שהכל נהיה בדברו
brachot|1|Que bênção se diz sobre a água?|שהכל נהיה בדברו|בורא פרי הגפן|בורא פרי העץ|בורא מיני מזונות
brachot|1|O que se fixa na porta da casa e contém versículos?|A mezuzá|Os tefilin|Os tsitsit|O parochet (cortina)
brachot|2|Que bênção se diz sobre uma banana?|בורא פרי האדמה|בורא פרי העץ|שהכל נהיה בדברו|בורא מיני מזונות
brachot|2|Que bênção se diz sobre um bolo?|בורא מיני מזונות|המוציא לחם מן הארץ|שהכל נהיה בדברו|בורא פרי האדמה
brachot|2|Que bênção se diz pela primeira vez numa festa ou sobre uma fruta nova?|Shehecheyanu|Hagomel|Hatov Vehametiv|Sheassá Nissim
brachot|2|De que lado da porta se fixa a mezuzá?|À direita de quem entra|À esquerda de quem entra|No meio da verga|No chão
brachot|2|Quantos tsitsit (franjas) há num talit?|Quatro|Dois|Oito|Seis
brachot|2|Que bênção se diz depois de comer pão?|Bircat Hamazon|A bênção "três em uma"|Borê Nefashot|A Havdalá
brachot|3|Que trechos estão escritos na mezuzá?|Shemá Israel e Vehayá im shamoa|Os Dez Mandamentos|O Cântico do Mar|A bênção dos cohanim
brachot|3|Quantas bênçãos tem hoje a reza do Shemoná Esrê?|19|18|7|13
brachot|3|Que mandamento promete vida longa?|כבד את אביך ואת אמך|לא תגנוב|זכור את יום השבת|לא תרצח
`;
