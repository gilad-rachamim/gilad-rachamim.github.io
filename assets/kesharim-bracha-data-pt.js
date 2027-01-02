// ברכות לחג עם השם של כל אחד (/kelim/kesharim/bracha-lechag/) – מאגר הברכות.
// מקור אחד גם לכלי בדפדפן וגם לדפי הנחיתה (tools/bracha_pages.mjs קורא את הקובץ הזה ב-node).
// {nombre} = איך פונים לאדם. {לך} {אותך} {שלך} {איתך} = לשון יחיד, ולמשפחה או לזוג עוברים לרבים לבד.
// החתימה נוספת לבד בסוף, אלא אם כתבתם {firma} במקום אחר.
// d/m = היום והחודש העברי של החג (חודשים לפי Intl, באנגלית). len = כמה ימים החג נמשך.
window.BRACHA_DATA = {
  "styles": [["cham", "Caloroso e pessoal", "Para família e amigos"], ["rasmi", "Formal", "Para clientes e trabalho"], ["katzar", "Curto", "Uma linha"]],
  "groups": [["mishpacha", "Família", "cham"], ["chaverim", "Amigos", "cham"], ["lekochot", "Clientes", "rasmi"], ["avoda", "Trabalho", "rasmi"]],
  "occ": [
    { "id": "rosh", "name": "Rosh Hashaná", "icon": "🍎", "d": 1, "m": ["Tishrei"], "len": 2, "slug": "rosh-hashana", "subj": "Shaná tová umetuká!",
      "t": {
        "cham": [
          "{nombre}, Shaná tová umetuká! 🍎🍯\nDesejamos um ano de saúde, alegria e serenidade, um ano em que tudo de bom só cresça.\nCom todo o nosso carinho,",
          "{nombre}, você é muito importante para nós.\nAo se aproximar o ano novo, quisemos dizer o quanto temos sorte de contar com você em nossa vida ❤\nQue o seu ano esteja cheio de luz, saúde e alegrias pequenas e grandes.\nShaná tová umetuká!",
          "{nombre}, ketivá vejatimá tová! ✨\nUm ano de boas notícias, saúde firme e momentos bonitos compartilhados.\nShaná tová para você e toda a família,"
        ],
        "rasmi": [
          "Olá {nombre}:\nAo se aproximar Rosh Hashaná, obrigado pela sua confiança e pelo caminho percorrido juntos neste ano.\nDesejamos saúde, sucesso e prosperidade, e que sigamos juntos no ano que vem.\nShaná tová umetuká,",
          "{nombre}, bom dia:\nO ano está terminando e quisemos agradecer. Foi uma honra trabalhar com você.\nQue o ano seja bom, saudável e bem-sucedido, rico em conquistas e serenidade.\nCom nossos votos de um bom ano,",
          "Olá {nombre}:\nEm nome de toda a equipe, nossos votos cordiais para o ano novo: saúde, parnasá boa e alegria para você e os seus.\nKetivá vejatimá tová,"
        ],
        "katzar": [
          "{nombre}, Shaná tová umetuká! 🍎🍯",
          "Shaná tová, {nombre}! Um ano de saúde, alegria e boas notícias ✨",
          "{nombre}, ketivá vejatimá tová e um ano doce para você e toda a família 🍯"
        ]
      } },
    { "id": "kippur", "name": "Yom Kipur", "icon": "🤍", "d": 10, "m": ["Tishrei"], "len": 1, "slug": "", "subj": "Gmar jatimá tová",
      "t": {
        "cham": [
          "{nombre}, gmar jatimá tová 🤍\nQue o seu ano seja de saúde, paz e alegria, e que todas as orações sejam ouvidas para o bem.\nUm jejum leve e proveitoso,",
          "{nombre}:\nantes de Yom Kipur, quisemos pedir perdão se causamos alguma dor, com palavras ou atos, sem querer.\nGmar jatimá tová para você e toda a sua casa, e um jejum leve 🤍",
          "{nombre}, que fique selado para um bom ano: saúde, serenidade e amor.\nGmar jatimá tová e um jejum leve!"
        ],
        "rasmi": [
          "Olá {nombre}:\nAo se aproximar Yom Kipur, gmar jatimá tová para você e os seus. Que seja um ano de saúde, paz e prosperidade.\nUm jejum leve,",
          "{nombre}, bom dia:\nse durante o ano erramos ou causamos algum dano, pedimos perdão.\nGmar jatimá tová e um jejum leve,",
          "Olá {nombre}:\ngmar jatimá tová e shaná tová para você e toda a família."
        ],
        "katzar": [
          "{nombre}, gmar jatimá tová e um jejum leve 🤍",
          "Gmar jatimá tová, {nombre}! Um bom ano com saúde",
          "{nombre}, perdão se causamos alguma dor. Gmar jatimá tová 🤍"
        ]
      } },
    { "id": "sukot", "name": "Sucot", "icon": "🌿", "d": 15, "m": ["Tishrei"], "len": 8, "slug": "sukot", "subj": "Feliz festa de Sucot!",
      "t": {
        "cham": [
          "{nombre}, feliz festa de Sucot! 🌿\nQue a sua sucá se encha de convidados, risos e alegria.\nMoadim lesimjá!",
          "{nombre}, você é muito importante para nós.\nJag saméaj! Desejamos uma festa de verdadeira alegria, com todos os seus entes queridos 🌿\nMoadim lesimjá,",
          "{nombre}, feliz Sucot e moadim lesimjá!\nQue a alegria da festa esteja com você o ano todo 🍋"
        ],
        "rasmi": [
          "Olá {nombre}:\nAo se aproximar Sucot, nossos melhores votos de uma festa feliz para você e os seus. Uma festa de descanso, alegria e bons momentos em família.\nMoadim lesimjá,",
          "{nombre}, bom dia:\nFeliz festa de Sucot! Obrigado por estar ao nosso lado; desejamos uma festa agradável e um ano de sucesso.",
          "Olá {nombre}:\nDesejamos a você um feliz Sucot e moadim lesimjá."
        ],
        "katzar": [
          "{nombre}, feliz Sucot! 🌿",
          "Moadim lesimjá, {nombre}! Feliz festa para você e toda a família 🍋",
          "{nombre}, feliz festa e alegria na sucá! 🌿"
        ]
      } },
    { "id": "chanuka", "name": "Chanucá", "icon": "🕎", "d": 25, "m": ["Kislev"], "len": 8, "slug": "chanuka", "subj": "Feliz Chanucá!",
      "t": {
        "cham": [
          "{nombre}, feliz Chanucá! 🕎\nQue a luz das velas encha a sua casa de calor, alegria e amor. E de sufganiot deliciosos 🍩",
          "{nombre}, você é muito importante para nós.\nA cada vela que acendermos este ano, pensaremos em quem ilumina a nossa vida ❤\nFeliz Chanucá para você e toda a sua casa!",
          "{nombre}, feliz festa das Luzes! ✨\nQue você tenha oito dias de luz, família e alegria, e que a luz permaneça depois da festa."
        ],
        "rasmi": [
          "Olá {nombre}:\nPor ocasião de Chanucá, desejamos a você e aos seus uma feliz festa das Luzes. Que a sua luz traga sucesso e saúde.\nFeliz Chanucá,",
          "{nombre}, bom dia:\nFeliz Chanucá! Obrigado por estar ao nosso lado, e que você tenha um ano luminoso e bem-sucedido 🕎",
          "Olá {nombre}:\nNossos votos cordiais para Chanucá: uma festa de luz, alegria e pequenos milagres."
        ],
        "katzar": [
          "{nombre}, feliz Chanucá! 🕎🍩",
          "Feliz festa das Luzes, {nombre}! ✨",
          "{nombre}, que o seu Chanucá seja luminoso e doce 🕎"
        ]
      } },
    { "id": "purim", "name": "Purim", "icon": "🎭", "d": 14, "m": ["Adar", "Adar II"], "len": 1, "slug": "purim", "subj": "Feliz Purim!",
      "t": {
        "cham": [
          "{nombre}, feliz Purim! 🎭\nMuita alegria, ricos mishloaj manot e grandes gargalhadas.",
          "{nombre}, você é muito importante para nós.\n«Os judeus tiveram luz, alegria, regozijo e honra»: que assim seja para nós!\nFeliz Purim para você e toda a família! 🎉",
          "{nombre}, feliz Purim! 🎭\nQue tenhamos uma alegria sem fim e que todas as preocupações se transformem em bem, como em Purim."
        ],
        "rasmi": [
          "Olá {nombre}:\nPor ocasião de Purim, desejamos a você e aos seus uma festa cheia de alegria e união.\nFeliz Purim,",
          "{nombre}, bom dia:\nFeliz Purim! Obrigado por estar ao nosso lado, e que a festa esteja cheia de alegria 🎭",
          "Olá {nombre}:\nNossos melhores votos para Purim: que tudo dê uma virada e todas as dificuldades se tornem para o bem."
        ],
        "katzar": [
          "{nombre}, feliz Purim! 🎭",
          "Feliz Purim, {nombre}! Que tudo dê uma virada, só para o bem 🎉",
          "{nombre}, feliz Purim para você e toda a sua casa! 🎭"
        ]
      } },
    { "id": "pesach", "name": "Pessach", "icon": "🍷", "d": 15, "m": ["Nisan"], "len": 7, "slug": "pesach", "subj": "Pessach kosher vesaméaj!",
      "t": {
        "cham": [
          "{nombre}, Pessach kosher vesaméaj! 🍷\nQue a sua noite do Séder seja emocionante, cheia de cantos, relatos e entes queridos.",
          "{nombre}, você é muito importante para nós.\nChega a festa da liberdade e dos novos começos. Desejamos que você se liberte de tudo o que pesa, e uma primavera de alegria e saúde 🌸\nJag saméaj!",
          "{nombre}, feliz Pessach! 🌸\nQue possamos nos reunir ao redor da mesa para cantar, rir e agradecer por tudo o que é bom."
        ],
        "rasmi": [
          "Olá {nombre}:\nAo se aproximar Pessach, desejamos a você e aos seus uma festa kosher e alegre, uma festa de liberdade, primavera e renovação.\nJag saméaj,",
          "{nombre}, bom dia:\nFeliz Pessach! Obrigado pelo caminho percorrido juntos, e que esta primavera traga sucesso e saúde para você 🌸",
          "Olá {nombre}:\nNossos melhores votos para Pessach: uma festa kosher e alegre para você e toda a família."
        ],
        "katzar": [
          "{nombre}, Pessach kosher vesaméaj! 🍷",
          "Feliz festa da liberdade, {nombre}! 🌸",
          "{nombre}, feliz festa e um belo Séder para você e toda a família 🍷"
        ]
      } },
    { "id": "shavuot", "name": "Shavuot", "icon": "🌾", "d": 6, "m": ["Sivan"], "len": 1, "slug": "shavuot", "subj": "Feliz Shavuot!",
      "t": {
        "cham": [
          "{nombre}, feliz Shavuot! 🌾\nUma festa branca, doce e alegre, com muitas tortas de queijo 🍰",
          "{nombre}, você é muito importante para nós.\nFeliz festa da entrega da Torá! Que recebamos a Torá com alegria e que a sua casa se encha de luz e bênção.",
          "{nombre}, feliz festa das primícias! 🌾\nQue este ano traga para você apenas bons frutos de tudo o que semeou."
        ],
        "rasmi": [
          "Olá {nombre}:\nPor ocasião de Shavuot, desejamos a você e aos seus uma festa alegre e abençoada.\nJag saméaj,",
          "{nombre}, bom dia:\nFeliz Shavuot! Obrigado por estar ao nosso lado, e que a festa seja de fartura e bênção 🌾",
          "Olá {nombre}:\nNossos melhores votos para a festa da entrega da Torá: jag saméaj para você e toda a família."
        ],
        "katzar": [
          "{nombre}, feliz Shavuot! 🌾",
          "Feliz festa da entrega da Torá, {nombre}! 🍰",
          "{nombre}, uma festa alegre e abençoada para você e toda a sua casa 🌾"
        ]
      } },
    { "id": "ezrachit", "name": "Ano Novo civil", "icon": "🥂", "greg": [1, 1], "len": 1, "slug": "", "subj": "Feliz ano novo!",
      "t": {
        "cham": [
          "{nombre}, feliz ano! ✨\nQue seja um ano de saúde, sucesso e momentos bonitos.",
          "{nombre}:\nao começar o ano, quisemos dizer o quanto é uma sorte contar com você 💛\nFeliz e próspero ano!",
          "{nombre}, que o novo ano traga exatamente o que o seu coração deseja ✨"
        ],
        "rasmi": [
          "Olá {nombre}:\nAo começar o ano novo, obrigado pela sua colaboração. Desejamos sucesso, crescimento e saúde.",
          "{nombre}, bom dia:\nFeliz ano! Com prazer continuaremos trabalhando com você este ano.",
          "Olá {nombre}:\nNossos melhores votos para o ano novo: um ano bem-sucedido e frutífero."
        ],
        "katzar": [
          "{nombre}, feliz ano! ✨",
          "Feliz e próspero ano, {nombre}! 🥂",
          "{nombre}, que o seu ano seja maravilhoso ✨"
        ]
      } },
    { "id": "yomhuledet", "name": "Aniversário", "icon": "🎂", "len": 0, "slug": "", "subj": "Feliz aniversário!",
      "t": {
        "cham": [
          "{nombre}, feliz aniversário! 🎂\nQue seja um ano de saúde, amor e sonhos realizados. Com muito carinho! ❤",
          "{nombre}, feliz aniversário! 🎉\nAté os 120 anos, com alegria e saúde, e que se realizem todos os seus desejos.",
          "{nombre}, você é muito importante para nós.\nNeste dia o mundo recebeu um presente. Mazal tov e um ano cheio de luz e sorrisos 🎂"
        ],
        "rasmi": [
          "Olá {nombre}:\nMazal tov pelo seu aniversário! Desejamos saúde, sucesso e alegria.",
          "{nombre}, bom dia:\nfeliz aniversário, e que o ano seja bom e bem-sucedido 🎂",
          "Olá {nombre}:\nNossos cordiais votos pelo seu aniversário, até os 120 anos."
        ],
        "katzar": [
          "{nombre}, mazal tov e feliz aniversário! 🎂",
          "Feliz aniversário, {nombre}! Até os 120 anos 🎉",
          "{nombre}, mazal tov! Um ano de saúde e alegria 🎂"
        ]
      } },
    { "id": "chag", "name": "Feliz festa (geral)", "icon": "✨", "len": 0, "slug": "", "subj": "Feliz festa!",
      "t": {
        "cham": [
          "{nombre}, feliz festa! ✨\nUma festa de alegria, descanso e boa companhia.",
          "{nombre}, você é muito importante para nós.\nFeliz festa para você e toda a família! Que compartilhemos muitas alegrias ❤",
          "{nombre}, jag saméaj e moadim lesimjá! 🌿"
        ],
        "rasmi": [
          "Olá {nombre}:\nAo se aproximar a festa, desejamos a você e aos seus uma festa alegre e abençoada.\nObrigado por estar ao nosso lado,",
          "{nombre}, bom dia:\nFeliz festa! Que seja agradável, tranquila e cheia de alegria.",
          "Olá {nombre}:\nNossos melhores votos de uma feliz festa para você e toda a família."
        ],
        "katzar": [
          "{nombre}, feliz festa! ✨",
          "Feliz festa, {nombre}! 🌿",
          "{nombre}, feliz festa para você e toda a sua casa ✨"
        ]
      } }
  ]
};
