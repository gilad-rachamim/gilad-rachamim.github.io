// ברכות לחג עם השם של כל אחד (/kelim/kesharim/bracha-lechag/) – מאגר הברכות.
// מקור אחד גם לכלי בדפדפן וגם לדפי הנחיתה (tools/bracha_pages.mjs קורא את הקובץ הזה ב-node).
// {nom} = איך פונים לאדם. {לך} {אותך} {שלך} {איתך} = לשון יחיד, ולמשפחה או לזוג עוברים לרבים לבד.
// החתימה נוספת לבד בסוף, אלא אם כתבתם {signature} במקום אחר.
// d/m = היום והחודש העברי של החג (חודשים לפי Intl, באנגלית). len = כמה ימים החג נמשך.
window.BRACHA_DATA = {
  "styles": [["cham", "Chaleureux et personnel", "Pour la famille et les amis"], ["rasmi", "Formel", "Pour les clients et le travail"], ["katzar", "Court", "Une ligne"]],
  "groups": [["mishpacha", "Famille", "cham"], ["chaverim", "Amis", "cham"], ["lekochot", "Clients", "rasmi"], ["avoda", "Travail", "rasmi"]],
  "occ": [
    { "id": "rosh", "name": "Roch Hachana", "icon": "🍎", "d": 1, "m": ["Tishri"], "len": 2, "slug": "rosh-hashana", "subj": "Chana tova oumetouka !",
      "t": {
        "cham": [
          "{nom}, chana tova oumetouka ! 🍎🍯\nNous vous souhaitons une année de santé, de joie et de sérénité, une année où tout ce qui est bon ne fera que grandir.\nAvec toute notre affection,",
          "{nom}, vous qui comptez tant pour nous,\nà l’approche de la nouvelle année, nous voulions vous dire quelle chance c’est de vous avoir dans nos vies ❤\nQue votre année soit remplie de lumière, de santé et de joies petites et grandes.\nChana tova oumetouka !",
          "{nom}, ketiva vahatima tova ! ✨\nUne année de bonnes nouvelles, de santé solide et de beaux moments partagés.\nChana tova à vous et à toute la famille,"
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’approche de Roch Hachana, merci pour votre confiance et pour le chemin parcouru ensemble cette année.\nNous vous souhaitons santé, réussite et prospérité, et de continuer ensemble l’année prochaine.\nChana tova oumetouka,",
          "{nom}, bonjour,\nl’année s’achève et nous voulions vous dire merci. Ce fut un honneur de travailler avec vous.\nQue l’année soit bonne, saine et réussie, riche en accomplissements et en sérénité.\nAvec nos vœux de bonne année,",
          "Bonjour {nom},\nau nom de toute l’équipe, nos vœux chaleureux pour la nouvelle année : santé, bonne parnassa et joie pour vous et les vôtres.\nKetiva vahatima tova,"
        ],
        "katzar": [
          "{nom}, chana tova oumetouka ! 🍎🍯",
          "Chana tova, {nom} ! Une année de santé, de joie et de bonnes nouvelles ✨",
          "{nom}, ketiva vahatima tova et une douce année à vous et à toute la famille 🍯"
        ]
      } },
    { "id": "kippur", "name": "Yom Kippour", "icon": "🤍", "d": 10, "m": ["Tishri"], "len": 1, "slug": "", "subj": "Gmar hatima tova",
      "t": {
        "cham": [
          "{nom}, gmar hatima tova 🤍\nQue votre année soit faite de santé, de paix et de joie, et que toutes les prières soient exaucées pour le bien.\nUn jeûne facile et bénéfique,",
          "{nom},\navant Yom Kippour, nous voulions vous demander pardon si nous vous avons blessé, en paroles ou en actes, sans le vouloir.\nGmar hatima tova à vous et à toute la maison, et un jeûne facile 🤍",
          "{nom}, que vous soyez scellé pour une bonne année : santé, sérénité et amour.\nGmar hatima tova et un jeûne facile !"
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’approche de Yom Kippour, gmar hatima tova à vous et aux vôtres. Que ce soit une année de santé, de paix et de prospérité.\nUn jeûne facile,",
          "{nom}, bonjour,\nsi au cours de l’année nous nous sommes trompés ou avons blessé, nous vous demandons pardon.\nGmar hatima tova et un jeûne facile,",
          "Bonjour {nom},\ngmar hatima tova et chana tova à vous et à toute la famille."
        ],
        "katzar": [
          "{nom}, gmar hatima tova et un jeûne facile 🤍",
          "Gmar hatima tova, {nom} ! Une bonne année en bonne santé",
          "{nom}, pardon si nous avons blessé. Gmar hatima tova 🤍"
        ]
      } },
    { "id": "sukot", "name": "Souccot", "icon": "🌿", "d": 15, "m": ["Tishri"], "len": 8, "slug": "sukot", "subj": "Joyeuse fête de Souccot !",
      "t": {
        "cham": [
          "{nom}, joyeuse fête de Souccot ! 🌿\nQue votre souccah se remplisse d’invités, de rires et de joie.\nMoadim lesimha !",
          "{nom}, vous qui comptez tant pour nous,\nhag saméah ! Nous vous souhaitons une fête de vraie joie, avec tous ceux que vous aimez 🌿\nMoadim lesimha,",
          "{nom}, joyeux Souccot et moadim lesimha !\nQue la joie de la fête vous accompagne toute l’année 🍋"
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’approche de Souccot, tous nos vœux de joyeuse fête à vous et aux vôtres. Une fête de repos, de joie et de bons moments en famille.\nMoadim lesimha,",
          "{nom}, bonjour,\njoyeuse fête de Souccot ! Merci d’être à nos côtés, nous vous souhaitons une agréable fête et une année réussie.",
          "Bonjour {nom},\nnous vous souhaitons un joyeux Souccot et moadim lesimha."
        ],
        "katzar": [
          "{nom}, joyeux Souccot ! 🌿",
          "Moadim lesimha, {nom} ! Joyeuse fête à vous et à toute la famille 🍋",
          "{nom}, joyeuse fête et de la joie dans la souccah ! 🌿"
        ]
      } },
    { "id": "chanuka", "name": "Hanouka", "icon": "🕎", "d": 25, "m": ["Kislev"], "len": 8, "slug": "chanuka", "subj": "Joyeux Hanouka !",
      "t": {
        "cham": [
          "{nom}, joyeux Hanouka ! 🕎\nQue la lumière des bougies remplisse votre maison de chaleur, de joie et d’amour. Et de bons beignets 🍩",
          "{nom}, vous qui comptez tant pour nous,\nà chaque bougie allumée cette année, nous penserons à ceux qui éclairent notre vie ❤\nJoyeux Hanouka à vous et à toute la maison !",
          "{nom}, joyeuse fête des Lumières ! ✨\nQue vous ayez huit jours de lumière, de famille et de joie, et que la lumière reste après la fête."
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’occasion de Hanouka, nous vous souhaitons, à vous et aux vôtres, une joyeuse fête des Lumières. Que sa lumière vous accompagne dans la réussite et la santé.\nJoyeux Hanouka,",
          "{nom}, bonjour,\njoyeux Hanouka ! Merci d’être à nos côtés, et que votre année soit lumineuse et réussie 🕎",
          "Bonjour {nom},\ntous nos vœux chaleureux pour Hanouka : une fête de lumière, de joie et de petits miracles."
        ],
        "katzar": [
          "{nom}, joyeux Hanouka ! 🕎🍩",
          "Joyeuse fête des Lumières, {nom} ! ✨",
          "{nom}, que votre Hanouka soit lumineux et doux 🕎"
        ]
      } },
    { "id": "purim", "name": "Pourim", "icon": "🎭", "d": 14, "m": ["Adar", "Adar II"], "len": 1, "slug": "purim", "subj": "Joyeux Pourim !",
      "t": {
        "cham": [
          "{nom}, joyeux Pourim ! 🎭\nBeaucoup de joie, de délicieux michloah manot et de grands éclats de rire.",
          "{nom}, vous qui comptez tant pour nous,\n« Pour les Juifs, ce fut la lumière, la joie, l’allégresse et l’honneur » : qu’il en soit ainsi pour nous !\nJoyeux Pourim à vous et à toute la famille 🎉",
          "{nom}, joyeux Pourim ! 🎭\nPuissions-nous connaître une joie sans fin, et que tous les soucis se renversent en bien, comme à Pourim."
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’occasion de Pourim, nous vous souhaitons, à vous et aux vôtres, une fête pleine de joie et d’unité.\nJoyeux Pourim,",
          "{nom}, bonjour,\njoyeux Pourim ! Merci d’être à nos côtés, et que la fête soit pleine de joie 🎭",
          "Bonjour {nom},\ntous nos vœux pour Pourim : que tout se renverse et que toutes les difficultés tournent au bien."
        ],
        "katzar": [
          "{nom}, joyeux Pourim ! 🎭",
          "Joyeux Pourim, {nom} ! Que tout se renverse, uniquement pour le bien 🎉",
          "{nom}, joyeux Pourim à vous et à toute la maison 🎭"
        ]
      } },
    { "id": "pesach", "name": "Pessah", "icon": "🍷", "d": 15, "m": ["Nisan"], "len": 7, "slug": "pesach", "subj": "Pessah cacher vesaméah !",
      "t": {
        "cham": [
          "{nom}, Pessah cacher vesaméah ! 🍷\nQue votre soir du Séder soit émouvant, plein de chants, de récits et d’êtres chers.",
          "{nom}, vous qui comptez tant pour nous,\nvoici la fête de la liberté et des nouveaux départs. Nous vous souhaitons d’être libéré de tout ce qui pèse, et un printemps de joie et de santé 🌸\nHag saméah !",
          "{nom}, joyeux Pessah ! 🌸\nPuissions-nous nous retrouver autour de la table pour chanter, rire et remercier pour tout le bien."
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’approche de Pessah, nous vous souhaitons, à vous et aux vôtres, une fête cacher et joyeuse, une fête de liberté, de printemps et de renouveau.\nHag saméah,",
          "{nom}, bonjour,\njoyeux Pessah ! Merci pour le chemin parcouru ensemble, et que ce printemps vous apporte réussite et santé 🌸",
          "Bonjour {nom},\ntous nos vœux pour Pessah : une fête cacher et joyeuse à vous et à toute la famille."
        ],
        "katzar": [
          "{nom}, Pessah cacher vesaméah ! 🍷",
          "Joyeuse fête de la liberté, {nom} ! 🌸",
          "{nom}, joyeuse fête et un beau Séder à vous et à toute la famille 🍷"
        ]
      } },
    { "id": "shavuot", "name": "Chavouot", "icon": "🌾", "d": 6, "m": ["Sivan"], "len": 1, "slug": "shavuot", "subj": "Joyeux Chavouot !",
      "t": {
        "cham": [
          "{nom}, joyeux Chavouot ! 🌾\nUne fête blanche, douce et joyeuse, avec beaucoup de gâteaux au fromage 🍰",
          "{nom}, vous qui comptez tant pour nous,\njoyeuse fête du don de la Torah ! Puissions-nous recevoir la Torah dans la joie, et que votre maison se remplisse de lumière et de bénédiction.",
          "{nom}, joyeuse fête des prémices ! 🌾\nQue cette année ne vous apporte que de bons fruits de tout ce que vous avez semé."
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’occasion de Chavouot, nous vous souhaitons, à vous et aux vôtres, une fête joyeuse et bénie.\nHag saméah,",
          "{nom}, bonjour,\njoyeux Chavouot ! Merci d’être à nos côtés, et que la fête soit faite d’abondance et de bénédiction 🌾",
          "Bonjour {nom},\ntous nos vœux pour la fête du don de la Torah : hag saméah à vous et à toute la famille."
        ],
        "katzar": [
          "{nom}, joyeux Chavouot ! 🌾",
          "Joyeuse fête du don de la Torah, {nom} ! 🍰",
          "{nom}, fête joyeuse et bénie à vous et à toute la maison 🌾"
        ]
      } },
    { "id": "ezrachit", "name": "Nouvel An civil", "icon": "🥂", "greg": [1, 1], "len": 1, "slug": "", "subj": "Bonne année !",
      "t": {
        "cham": [
          "{nom}, bonne année ! ✨\nQue ce soit une année de santé, de réussite et de beaux moments.",
          "{nom},\nen ce début d’année, nous voulions vous dire quelle chance c’est de vous avoir 💛\nBonne et heureuse année !",
          "{nom}, que la nouvelle année vous apporte exactement ce que votre cœur désire ✨"
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’aube de la nouvelle année, merci pour votre collaboration. Nous vous souhaitons réussite, croissance et santé.",
          "{nom}, bonjour,\nbonne année ! Nous serons heureux de continuer à travailler avec vous cette année.",
          "Bonjour {nom},\ntous nos vœux pour la nouvelle année : une année réussie et féconde."
        ],
        "katzar": [
          "{nom}, bonne année ! ✨",
          "Bonne et heureuse année, {nom} ! 🥂",
          "{nom}, que votre année soit merveilleuse ✨"
        ]
      } },
    { "id": "yomhuledet", "name": "Anniversaire", "icon": "🎂", "len": 0, "slug": "", "subj": "Joyeux anniversaire !",
      "t": {
        "cham": [
          "{nom}, joyeux anniversaire ! 🎂\nQue ce soit une année de santé, d’amour et de rêves réalisés. Nous vous aimons très fort ❤",
          "{nom}, joyeux anniversaire ! 🎉\nJusqu’à 120 ans, dans la joie et la santé, et que tous vos souhaits se réalisent.",
          "{nom}, vous qui comptez tant pour nous,\nen ce jour, le monde a reçu un cadeau. Mazal tov, et une année pleine de lumière et de sourires 🎂"
        ],
        "rasmi": [
          "Bonjour {nom},\nmazal tov pour votre anniversaire ! Nous vous souhaitons santé, réussite et joie.",
          "{nom}, bonjour,\njoyeux anniversaire, et que l’année soit bonne et réussie 🎂",
          "Bonjour {nom},\nnos vœux chaleureux pour votre anniversaire, jusqu’à 120 ans."
        ],
        "katzar": [
          "{nom}, mazal tov et joyeux anniversaire ! 🎂",
          "Joyeux anniversaire, {nom} ! Jusqu’à 120 ans 🎉",
          "{nom}, mazal tov ! Une année de santé et de joie 🎂"
        ]
      } },
    { "id": "chag", "name": "Joyeuse fête (général)", "icon": "✨", "len": 0, "slug": "", "subj": "Joyeuse fête !",
      "t": {
        "cham": [
          "{nom}, joyeuse fête ! ✨\nUne fête de joie, de repos et de belles personnes autour de vous.",
          "{nom}, vous qui comptez tant pour nous,\njoyeuse fête à vous et à toute la famille ! Puissions-nous partager beaucoup de joies ❤",
          "{nom}, hag saméah et moadim lesimha ! 🌿"
        ],
        "rasmi": [
          "Bonjour {nom},\nà l’approche de la fête, nous vous souhaitons, à vous et aux vôtres, une fête joyeuse et bénie.\nMerci d’être à nos côtés,",
          "{nom}, bonjour,\njoyeuse fête ! Qu’elle soit agréable, paisible et pleine de joie.",
          "Bonjour {nom},\ntous nos vœux de joyeuse fête à vous et à toute la famille."
        ],
        "katzar": [
          "{nom}, joyeuse fête ! ✨",
          "Joyeuse fête, {nom} ! 🌿",
          "{nom}, joyeuse fête à vous et à toute la maison ✨"
        ]
      } }
  ]
};
