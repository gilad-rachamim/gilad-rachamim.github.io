/* תרגול ידע לגרים: שאלות עובדתיות בלבד, בלי ציונים. ההתקדמות נשמרת בטלפון. */
(function () {
  'use strict';
  var G = window.GIUR, qEl = G.$('yq-q'); if (!qEl) return;
  /* [תחום, שאלה, [תשובה נכונה, שגויה, שגויה, שגויה], הסבר] */
  /* EN/RU: giur-yedaa-en.js / giur-yedaa-ru.js מגדירים window.GIUR_Q לפני הקובץ הזה */
  var Q = window.GIUR_Q || [
    ['Tanach', 'Quantos livros há nos Cinco Livros da Torá?', ['Cinco', 'Três', 'Sete', 'Dez'], 'Os Cinco Livros da Torá são Gênesis, Êxodo, Levítico, Números e Deuteronômio.'],
    ['Tanach', 'Qual é o primeiro livro da Torá?', ['Bereshit', 'Shemot', 'Vayikra', 'Devarim'], 'A Torá começa com o livro de Gênesis.'],
    ['Tanach', 'Qual é o último dos Cinco Livros da Torá?', ['Devarim', 'Bamidbar', 'Shemot', 'Bereshit'], 'Os Cinco Livros terminam com o livro de Deuteronômio.'],
    ['Tanach', 'Segundo a tradição, quem recebeu a Torá no monte Sinai?', ['Moisés', 'Abraão', 'דוד', 'Salomão'], 'Segundo a tradição, Moisés recebeu a Torá no monte Sinai.'],
    ['Tanach', 'Quantos mandamentos são chamados de "Dez Mandamentos"?', ['ten', 'seven', 'twelve', 'Seiscentos'], 'Os Dez Mandamentos foram proclamados na revelação no monte Sinai.'],
    ['Tanach', 'Quem são os três Patriarcas?', ['Abraão, Isaac e Jacó', 'Moisés, Arão e Davi', 'Noé, Sem e Jafé', 'José, Benjamim e Judá'], 'Abraão, Isaac e Jacó são chamados de "Patriarcas".'],
    ['Tanach', 'Quem são as quatro Matriarcas?', ['Sara, Rivká, Raquel e Lea', 'Miriam, Devorá, Ester e Rut', 'Chana, Rut, Ester e Yocheved', 'Sara, Miriam, Devorá e Raquel'], 'Sara, Rivká, Raquel e Lea são as Matriarcas.'],
    ['Tanach', 'Quantas tribos teve o povo de Israel?', ['Doze', 'Dez', 'Sete', 'Catorze'], 'As doze tribos de Israel recebem o nome dos filhos de Jacó.'],
    ['Tanach', 'Qual rei construiu o Primeiro Templo em Jerusalém?', ['Salomão', 'דוד', 'Saul', 'Ezequias'], 'O Primeiro Templo foi construído nos dias do rei Salomão.'],
    ['Tanach', 'Qual megilá é lida em Purim?', ['Meguilat Ester', 'Megilat Rut', 'O Livro de Lamentações (Eichá)', 'O livro de Eclesiastes'], 'Em Purim lemos o livro de Ester.'],
    ['Tanach', 'Qual megilá é lida em Shavuot?', ['Megilat Rut', 'Meguilat Ester', 'O Livro de Lamentações (Eichá)', 'Cântico dos Cânticos'], 'É tradição ler o livro de Rute em Shavuot.'],
    ['Tanach', 'Qual megilá é lida em Tishá BeAv?', ['O Livro de Lamentações (Eichá)', 'Meguilat Ester', 'Megilat Rut', 'Eclesiastes (Kohelet)'], 'Em Tishá BeAv lemos o livro de Lamentações.'],
    ['Tanach', 'Para qual terra o povo de Israel foi, após sair da escravidão no Egito e quarenta anos no deserto?', ['Israel', 'Babilônia', 'Pérsia', 'Grécia'], 'O povo de Israel entrou na Terra de Israel sob a liderança de Josué.'],
    ['Tanach', 'Quem liderou o povo de Israel para dentro da Terra depois de Moisés?', ['Josué', 'Samuel', 'Arão', 'דוד'], 'Josué, filho de Nun, liderou a entrada na Terra.'],
    ['Tanach', 'Quantos anos o povo de Israel vagou no deserto?', ['Quarenta', 'ten', 'a hundred', 'seven'], 'Quarenta anos no deserto, como narra a Torá.'],
    ['Feriados', 'Em qual festa ouvimos o toque do shofar?', ['Rosh Hashanah', 'Chanucá', 'Purim', 'Lag BaÔmer'], 'A mitzvá do dia de Rosh Hashaná é ouvir o som do shofar.'],
    ['Feriados', 'Qual festa é chamada de "Yom Kipur"?', ['Um dia de jejum e oração no dia dez de Tishrei', 'A Festa das Luzes', 'A Festa da Colheita', 'O Ano Novo das Árvores'], 'Yom Kipur cai no dia dez de Tishrei e é um dia de jejum e oração.'],
    ['Feriados', 'Em qual festa nos sentamos na sucá?', ['Sucot', 'Passover', 'Semanas', 'Chanucá'], 'Em Sucot nos sentamos na sucá, em memória da saída do Egito.'],
    ['Feriados', 'Quais espécies tomamos em Sucot?', ['Lulav, etrog, hadas e aravá', 'Um shofar e uma megilá', 'Chalá e vinho', 'Matzá e maror'], 'As Quatro Espécies são o lulav, o etrog, o hadas e a aravá.'],
    ['Feriados', 'Qual alimento comemos em Pessach no lugar do pão?', ['Matzá', 'Pita', 'Ele adoeceu', 'Um pãozinho'], 'Em Pessach comemos matzá, em memória da saída do Egito.'],
    ['Feriados', 'Qual livro é lido na noite do Sêder?', ['A Hagadá', 'A Megilá', 'Salmos', 'A organização'], 'Na noite do Sêder lemos a Hagadá de Pessach.'],
    ['Feriados', 'Quantos dias dura Chanucá?', ['eight', 'Sete', 'Três', 'Dez'], 'Chanucá dura oito dias, e as velas são acesas todas as noites.'],
    ['Feriados', 'Em qual data hebraica começa Chanucá?', ['25 de Kislev', '15 de Nissan', '1 de Tishrei', '14 de Adar'], 'Chanucá começa no dia 25 de Kislev.'],
    ['Feriados', 'Em qual festa damos presentes aos pobres e enviamos presentes de comida (mishloach manot)?', ['Purim', 'Passover', 'Rosh Hashanah', 'Sucot'], 'Enviar presentes de comida e dar presentes aos pobres estão entre as mitzvot de Purim.'],
    ['Feriados', 'Qual festa é chamada de "Festa da Entrega da Torá"?', ['Semanas', 'Sucot', 'Purim', 'Lag BaÔmer'], 'Shavuot também é chamada de Época da Entrega da nossa Torá.'],
    ['Feriados', 'Quantos dias do Ômer são contados entre Pessach e Shavuot?', ['Quarenta e nove', 'Sete', 'thirty', 'a hundred'], 'Contamos quarenta e nove dias, sete semanas.'],
    ['Feriados', 'Do que lamentamos em Tishá BeAv?', ['A destruição do Templo', 'Uma vitória na guerra', 'A colheita', 'Purim'], 'Tishá BeAv é um dia de luto pela destruição do Templo.'],
    ['Feriados', 'Qual festa é chamada de "Ano Novo das Árvores"?', ['Tu BiShvat', '25 de Kislev', '14 de Adar', '15 de Nissan'], 'Tu BiShvat é o Ano Novo das Árvores.'],
    ['Feriados', 'O que comemos na noite de Rosh Hashaná como sinal de um ano doce?', ['Maçã no mel', 'Algo picante', 'Maror', 'Uma sufganiyá (sonho de geleia)'], 'É costume comer maçã no mel e desejar um ano bom e doce.'],
    ['Calendário', 'Qual é o primeiro mês do ano hebraico segundo a contagem dos anos?', ['Tishrei', 'Nisan', 'Adar', 'Sivan'], 'Rosh Hashaná cai no dia 1 de Tishrei, por isso Tishrei inicia a contagem dos anos.'],
    ['Calendário', 'Qual mês hebraico vem depois de Tishrei?', ['Cheshvan', 'Nisan', 'Elul', 'Tevet'], 'Chéshvan vem depois de Tishrei.'],
    ['Calendário', 'Qual mês hebraico vem antes de Tishrei?', ['Elul', 'Av', 'Tevet', 'Nisan'], 'Elul é o último mês do ano hebraico.'],
    ['Calendário', 'Shabat é o último dia da semana. Qual dia é?', ['O sétimo dia', 'O primeiro dia', 'O quarto dia', 'O terceiro dia'], 'Shabat é o sétimo dia da semana, e depois dele começa uma nova semana.'],
    ['Calendário', 'Quando começa o Shabat?', ['Na sexta-feira à noite, ao pôr do sol', 'No sábado de manhã', 'Na quinta-feira ao meio-dia', 'No sábado à noite'], 'O Shabat começa na sexta-feira à noite, pois o dia hebraico começa ao anoitecer.'],
    ['Calendário', 'Como se chama o fim do Shabat?', ['Motzaei Shabat', 'Sexta-feira, antes do Shabat', 'Rosh Chodesh', 'Chol HaMoed'], 'Motzaei Shabat é a noite após o Shabat. Marcamos com a Havdalá.'],
    ['Calendário', 'O que é Rosh Chôdesh?', ['O primeiro dia do mês hebraico', 'Um dia de luto', 'Um Shabat especial', 'Uma festa no fim do ano'], 'Rosh Chôdesh é o início de um novo mês hebraico.'],
    ['Calendário', 'Quantos meses há em um ano hebraico comum?', ['Doze', 'Sete', 'Dez', 'Catorze'], 'Um ano comum tem doze meses, e um ano bissexto tem treze.'],
    ['Oração', 'Quantas orações principais há em um dia de semana?', ['three', 'one', 'five', 'seven'], 'Shacharit, Minchá e Arvit.'],
    ['Oração', 'Como se chama a oração da manhã?', ['Shacharit', 'Minchá', 'Arvit', 'Musaf'], 'Shacharit é a oração da manhã.'],
    ['Oração', 'Como se chama a oração da tarde?', ['Minchá', 'Shacharit', 'Arvit', 'Ne\'ilá'], 'Minchá é a oração da tarde.'],
    ['Oração', 'Qual oração é dita à noite?', ['Arvit', 'Shacharit', 'Minchá', 'Hallel'], 'Arvit é a oração da noite.'],
    ['Oração', 'Qual livro contém as orações regulares?', ['prayer book', 'Livro da Torá', 'Guemará', 'Mishná'], 'O sidur é o livro de orações.'],
    ['Oração', 'Qual trecho começa com as palavras "Shemá Israel"?', ['O Shemá', 'Birkat Hamazon', 'Hallel', 'Kidush'], '"שמע ישראל ה\' אלוקינו ה\' אחד" é o primeiro versículo do Shemá.'],
    ['Oração', 'Qual oração é dita depois de fazer uma refeição com pão?', ['Birkat Hamazon', 'Kidush', 'Havdalá', 'Hallel'], 'Depois de uma refeição com pão dizemos a Birchat Hamazon.'],
    ['Oração', 'Como se chama o lugar onde as pessoas oram?', ['synagogue', 'escola', 'Um cemitério', 'Um beit din (tribunal rabínico)'], 'A sinagoga é a casa de oração e da comunidade.'],
    ['Oração', 'Quantas pessoas são necessárias para um "minyan" em uma sinagoga ortodoxa?', ['Dez homens', 'Duas', 'Três', 'Quarenta'], 'Um minyan são dez homens com idade de bar mitzvá. Para dúvidas de detalhes, pergunte ao seu rabino supervisor.'],
    ['Oração', 'Qual oração é dita em pé e também é chamada de "Shemoná Esré"?', ['A Amidá', 'Kidush', 'A Hagadá', 'A Megilá'], 'A Amidá, ou Shemoná Esré, é o coração do serviço de oração.'],
    ['Mitzvot e objetos rituais', 'Qual objeto é fixado na entrada de uma casa e guarda um pergaminho?', ['Uma mezuzá', 'Shofar', 'Lulav', 'luminária'], 'A mezuzá é colocada no batente da porta, e dentro dela há um pergaminho com trechos da Torá.'],
    ['Mitzvot e objetos rituais', 'O que são tefilin?', ['Pequenas caixas com pergaminho e tiras', 'Um tipo de roupa de Shabat', 'Um recipiente para servir vinho', 'Um livro de orações'], 'Os tefilin são colocados no braço e na cabeça durante a oração de Shacharit dos dias de semana.'],
    ['Mitzvot e objetos rituais', 'O que são tsitsit?', ['Fios amarrados nos quatro cantos de uma peça de roupa', 'Um tipo de pão', 'Uma megilá', 'Uma taça de vinho'], 'Os tsitsit são fios nos cantos de uma peça de roupa, como ordena a Torá.'],
    ['Mitzvot e objetos rituais', 'O que é uma kipá?', ['Uma cobertura para a cabeça', 'Um tipo de óleo', 'Alimento', 'Vela'], 'A kipá é uma cobertura para a cabeça que é costume usar.'],
    ['Mitzvot e objetos rituais', 'O que acendemos na sexta-feira antes do Shabat?', ['Velas', 'Uma chanukiá de Chanucá', 'flashlight', 'Um fogo na sucá'], 'As velas de Shabat são acesas antes de começar o Shabat.'],
    ['Mitzvot e objetos rituais', 'Como se chama o pão especial do Shabat?', ['Ele adoeceu', 'Pita', 'Matzá', 'Baguete'], 'No Shabat comemos chalá, geralmente em dois pães.'],
    ['Mitzvot e objetos rituais', 'Qual item é usado para acender as velas de Chanucá?', ['Uma chanukiá de Chanucá', 'Shofar', 'Lulav', 'Um cálice de Kidush'], 'A chanukiá de Chanucá é uma lâmpada de oito braços mais um shamash.'],
    ['Mitzvot e objetos rituais', 'O que é um Sefer Torá?', ['Um livro escrito à mão em pergaminho', 'Um livro infantil', 'prayer book', 'Guemará'], 'Um rolo da Torá é escrito à mão em pergaminho e guardado no Aron HaKodesh.'],
    ['Mitzvot e objetos rituais', 'Onde o rolo da Torá fica guardado na sinagoga?', ['No Aron HaKodesh', 'Na sala de jantar', 'No porão', 'Na cozinha'], 'O rolo da Torá fica guardado no Aron HaKodesh.'],
    ['Bênçãos', 'Qual berachá dizemos antes de comer pão?', ['המוציא לחם מן הארץ', 'שהכול נהיה בדברו', 'בורא פרי העץ', 'בורא פרי האדמה'], 'Segundo o sidur no site Sefaria, a berachá sobre o pão é "המוציא לחם מן הארץ".'],
    ['Bênçãos', 'Qual berachá dizemos sobre o vinho?', ['בורא פרי הגפן', 'בורא פרי העץ', 'המוציא לחם מן הארץ', 'בורא מיני מזונות'], 'Sobre o vinho dizemos "בורא פרי הגפן".'],
    ['Bênçãos', 'Qual berachá dizemos sobre a água?', ['שהכול נהיה בדברו', 'בורא פרי הגפן', 'בורא פרי האדמה', 'המוציא לחם מן הארץ'], 'Sobre a água, assim como sobre a maioria das bebidas, dizemos "שהכול נהיה בדברו".'],
    ['Bênçãos', 'Qual berachá dizemos sobre uma maçã?', ['בורא פרי העץ', 'בורא פרי האדמה', 'שהכול נהיה בדברו', 'בורא מיני מזונות'], 'Sobre fruta que cresce em árvore dizemos "בורא פרי העץ".'],
    ['Bênçãos', 'Qual berachá dizemos sobre uma cenoura?', ['בורא פרי האדמה', 'בורא פרי העץ', 'בורא פרי הגפן', 'המוציא לחם מן הארץ'], 'Sobre legume que cresce na terra dizemos "בורא פרי האדמה".'],
    ['Bênçãos', 'Qual berachá dizemos sobre bolo?', ['בורא מיני מזונות', 'המוציא לחם מן הארץ', 'בורא פרי העץ', 'בורא פרי הגפן'], 'Sobre produtos de massa feitos dos cinco cereais dizemos "בורא מיני מזונות".'],
    ['Lugares e conceitos', 'Qual cidade é a capital de Israel?', ['Jerusalém', 'Tel Aviv', 'Haifa', 'Be\'er Sheva'], 'Jerusalém é a capital de Israel e a cidade sagrada do judaísmo.'],
    ['Lugares e conceitos', 'Como se chama o muro remanescente do Templo em Jerusalém?', ['O Muro das Lamentações', 'A Torre de Davi', 'O Monte das Oliveiras', 'O Mar Morto'], 'O Muro das Lamentações é um remanescente do Monte do Templo.'],
    ['Lugares e conceitos', 'Em que língua a Torá é escrita?', ['Hebraico', 'Grego', 'Latim', 'Arvit'], 'A Torá é escrita em hebraico.'],
    ['Lugares e conceitos', 'O que é a Mishná?', ['Um livro de leis compilado na época dos Sábios', 'Um cântico de Shabat', 'Um tipo de vestimenta', 'Uma história infantil'], 'A Mishná é uma coletânea dos ensinamentos dos Sábios e forma a base do Talmud.'],
    ['Lugares e conceitos', 'O que é o Talmud?', ['Uma grande obra de estudo que inclui a Mishná e a Guemará', 'Um livro de canções', 'Um mapa de Jerusalém', 'Um tipo de feriado'], 'O Talmud inclui a Mishná e a Guemará e é um dos livros fundamentais do judaísmo.'],
    ['Lugares e conceitos', 'O que é a Hagadá de Pessach?', ['Um livro que acompanha a noite do Seder', 'A megilá de Purim', 'O Livro dos Salmos', 'Uma coletânea de cânticos de Shabat'], 'A Hagadá conta a saída do Egito e acompanha a noite do Seder.'],
    ['Lugares e conceitos', 'O que é o Kidush?', ['Uma berachá sobre o vinho no início do Shabat ou de um feriado', 'Uma oração matinal', 'Uma berachá sobre o pão', 'song'], 'O Kidush é uma berachá recitada no início do Shabat e dos feriados, marcando a santidade do dia.']
  ];
  var cats = [];
  Q.forEach(function (x) { if (cats.indexOf(x[0]) < 0) cats.push(x[0]); });
  var T = G.t({ he: { c: function (t, o) { return 'Você praticou ' + t + ' perguntas e acertou ' + o + ' delas na primeira tentativa. Qualquer ritmo está bem.'; }, ok: 'Correto, muito bem! ', no: 'Quase, e tudo bem. ', all: 'Todos',
      w: function (t, o) { return 'Olá, estou praticando meus conhecimentos sobre judaísmo. Pratiquei ' + t + ' perguntas e acertou ' + o + ' delas na primeira tentativa. '; } },
    en: { c: function (t, o) { return 'You practiced ' + t + ' questions, ' + o + ' of them right the first time. Any pace is fine.'; }, ok: 'Correct, well done! ', no: 'Almost, and that is completely fine. ', all: 'All',
      w: function (t, o) { return 'Hello, I am practicing Jewish knowledge. I practiced ' + t + ' questions, ' + o + ' of them right the first time. '; } },
    fr: { c: function (t, o) { return 'Questions faites : ' + t + ', dont ' + o + ' réussies du premier coup. Tous les rythmes sont bons.'; }, ok: 'Exact, bravo ! ', no: 'Presque, et c’est tout à fait normal. ', all: 'Tout',
      w: function (t, o) { return 'Bonjour, je m’entraîne sur le judaïsme. Questions faites : ' + t + ', dont ' + o + ' réussies du premier coup. '; } },
    ru: { c: function (t, o) { return 'Вы ответили на ' + t + ' вопросов, из них ' + o + ' верно с первого раза. Любой темп – это нормально.'; }, ok: 'Верно, молодец! ', no: 'Почти, и это совершенно нормально. ', all: 'Все',
      w: function (t, o) { return 'Здравствуйте, я тренирую знания по иудаизму. Я ответил на ' + t + ' вопросов, из них ' + o + ' верно с первого раза. '; } } });
  var KEY = G.lk('yedaa');
  var st = G.get(KEY, { ok: 0, tried: 0, seen: {} }), cat = '', cur = null, locked = false;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function count() { G.$('yq-c').textContent = T.c(st.tried, st.ok); }
  function next() {
    locked = false; G.$('yq-e').hidden = true; G.$('yq-n').hidden = true;
    var pool = Q.filter(function (x) { return (!cat || x[0] === cat) && !st.seen[x[1]]; });
    if (!pool.length) { Q.forEach(function (x) { if (!cat || x[0] === cat) delete st.seen[x[1]]; }); pool = Q.filter(function (x) { return !cat || x[0] === cat; }); }
    cur = pool[Math.floor(Math.random() * pool.length)];
    qEl.textContent = cur[1];
    var box = G.$('yq-o'); box.textContent = '';
    shuffle(cur[2].map(function (t, i) { return [t, i]; })).forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gr-opt'; b.textContent = p[0]; b.setAttribute('data-i', p[1]);
      b.addEventListener('click', function () { pick(b, p[1]); }); box.appendChild(b);
    });
    count();
  }
  function pick(btn, i) {
    if (locked) return; locked = true;
    var good = i === 0; st.tried++; st.seen[cur[1]] = 1; if (good) st.ok++;
    G.set(KEY, st); G.used('giur_yedaa', { ok: good ? 1 : 0, cat: cur[0] });
    [].forEach.call(G.$('yq-o').children, function (b) { if (b.getAttribute('data-i') === '0') b.classList.add('ok'); else if (b === btn) b.classList.add('no'); });
    var e = G.$('yq-e'); e.hidden = false;
    e.textContent = (good ? T.ok : T.no) + cur[3];
    G.$('yq-n').hidden = false; G.$('yq-n').focus(); count();
  }
  var tabs = G.$('yq-tabs');
  [T.all].concat(cats).forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () {
      cat = i === 0 ? '' : c;
      [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      next();
    });
    tabs.appendChild(b);
  });
  G.$('yq-n').addEventListener('click', next);
  G.$('yq-w').addEventListener('click', function () {
    G.wa(T.w(st.tried, st.ok) + G.url());
  });
  G.$('yq-total').textContent = Q.length;
  next();
})();
