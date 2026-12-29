// ברכות לחג עם השם של כל אחד (/kelim/kesharim/bracha-lechag/) – מאגר הברכות.
// מקור אחד גם לכלי בדפדפן וגם לדפי הנחיתה (tools/bracha_pages.mjs קורא את הקובץ הזה ב-node).
// {nombre} = איך פונים לאדם. {לך} {אותך} {שלך} {איתך} = לשון יחיד, ולמשפחה או לזוג עוברים לרבים לבד.
// החתימה נוספת לבד בסוף, אלא אם כתבתם {firma} במקום אחר.
// d/m = היום והחודש העברי של החג (חודשים לפי Intl, באנגלית). len = כמה ימים החג נמשך.
window.BRACHA_DATA = {
  "styles": [["cham", "Cálido y personal", "Para la familia y los amigos"], ["rasmi", "Formal", "Para clientes y trabajo"], ["katzar", "Corto", "Una línea"]],
  "groups": [["mishpacha", "Familia", "cham"], ["chaverim", "Amigos", "cham"], ["lekochot", "Clientes", "rasmi"], ["avoda", "Trabajo", "rasmi"]],
  "occ": [
    { "id": "rosh", "name": "Rosh Hashaná", "icon": "🍎", "d": 1, "m": ["Tishrei"], "len": 2, "slug": "rosh-hashana", "subj": "¡Shaná tová umetuká!",
      "t": {
        "cham": [
          "{nombre}, ¡shaná tová umetuká! 🍎🍯\nLe deseamos un año de salud, alegría y serenidad, un año en el que todo lo bueno no haga más que crecer.\nCon todo nuestro cariño,",
          "{nombre}, usted es muy importante para nosotros.\nAl acercarse el año nuevo, queríamos decirle qué suerte tenemos de contar con usted en nuestra vida ❤\nQue su año esté lleno de luz, salud y alegrías pequeñas y grandes.\n¡Shaná tová umetuká!",
          "{nombre}, ¡ketivá vejatimá tová! ✨\nUn año de buenas noticias, salud firme y lindos momentos compartidos.\nShaná tová para usted y toda la familia,"
        ],
        "rasmi": [
          "Hola {nombre}:\nAl acercarse Rosh Hashaná, gracias por su confianza y por el camino recorrido juntos este año.\nLe deseamos salud, éxito y prosperidad, y que sigamos juntos el año que viene.\nShaná tová umetuká,",
          "{nombre}, buen día:\nTermina el año y queríamos darle las gracias. Fue un honor trabajar con usted.\nQue el año sea bueno, sano y exitoso, rico en logros y en serenidad.\nCon nuestros deseos de un buen año,",
          "Hola {nombre}:\nEn nombre de todo el equipo, nuestros cordiales deseos para el año nuevo: salud, buena parnasá y alegría para usted y los suyos.\nKetivá vejatimá tová,"
        ],
        "katzar": [
          "{nombre}, ¡shaná tová umetuká! 🍎🍯",
          "¡Shaná tová, {nombre}! Un año de salud, alegría y buenas noticias ✨",
          "{nombre}, ketivá vejatimá tová y un año dulce para usted y toda la familia 🍯"
        ]
      } },
    { "id": "kippur", "name": "Yom Kipur", "icon": "🤍", "d": 10, "m": ["Tishrei"], "len": 1, "slug": "", "subj": "Gmar jatimá tová",
      "t": {
        "cham": [
          "{nombre}, gmar jatimá tová 🤍\nQue su año sea de salud, paz y alegría, y que todas las plegarias sean escuchadas para bien.\nUn ayuno leve y provechoso,",
          "{nombre}:\nantes de Yom Kipur queríamos pedirle perdón si le causamos algún dolor, con palabras o actos, sin querer.\nGmar jatimá tová para usted y toda su casa, y un ayuno leve 🤍",
          "{nombre}, que quede sellado para un buen año: salud, serenidad y amor.\n¡Gmar jatimá tová y un ayuno leve!"
        ],
        "rasmi": [
          "Hola {nombre}:\nAl acercarse Yom Kipur, gmar jatimá tová para usted y los suyos. Que sea un año de salud, paz y prosperidad.\nUn ayuno leve,",
          "{nombre}, buen día:\nsi durante el año nos equivocamos o causamos algún daño, le pedimos perdón.\nGmar jatimá tová y un ayuno leve,",
          "Hola {nombre}:\ngmar jatimá tová y shaná tová para usted y toda la familia."
        ],
        "katzar": [
          "{nombre}, gmar jatimá tová y un ayuno leve 🤍",
          "¡Gmar jatimá tová, {nombre}! Un buen año con salud",
          "{nombre}, perdón si le causamos algún dolor. Gmar jatimá tová 🤍"
        ]
      } },
    { "id": "sukot", "name": "Sucot", "icon": "🌿", "d": 15, "m": ["Tishrei"], "len": 8, "slug": "sukot", "subj": "¡Feliz fiesta de Sucot!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz fiesta de Sucot! 🌿\nQue su sucá se llene de invitados, risas y alegría.\n¡Moadim lesimjá!",
          "{nombre}, usted es muy importante para nosotros.\n¡Jag saméaj! Le deseamos una fiesta de verdadera alegría, con todos sus seres queridos 🌿\nMoadim lesimjá,",
          "{nombre}, ¡feliz Sucot y moadim lesimjá!\nQue la alegría de la fiesta esté con usted todo el año 🍋"
        ],
        "rasmi": [
          "Hola {nombre}:\nAl acercarse Sucot, nuestros mejores deseos de una fiesta feliz para usted y los suyos. Una fiesta de descanso, alegría y buenos momentos en familia.\nMoadim lesimjá,",
          "{nombre}, buen día:\n¡Feliz fiesta de Sucot! Gracias por estar a nuestro lado; le deseamos una fiesta agradable y un año exitoso.",
          "Hola {nombre}:\nLe deseamos un feliz Sucot y moadim lesimjá."
        ],
        "katzar": [
          "{nombre}, ¡feliz Sucot! 🌿",
          "¡Moadim lesimjá, {nombre}! Feliz fiesta para usted y toda la familia 🍋",
          "{nombre}, ¡feliz fiesta y alegría en la sucá! 🌿"
        ]
      } },
    { "id": "chanuka", "name": "Janucá", "icon": "🕎", "d": 25, "m": ["Kislev"], "len": 8, "slug": "chanuka", "subj": "¡Feliz Janucá!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz Janucá! 🕎\nQue la luz de las velas llene su casa de calidez, alegría y amor. Y de ricas sufganiot 🍩",
          "{nombre}, usted es muy importante para nosotros.\nCon cada vela que encendamos este año pensaremos en quienes iluminan nuestra vida ❤\n¡Feliz Janucá para usted y toda su casa!",
          "{nombre}, ¡feliz fiesta de las Luces! ✨\nQue tenga ocho días de luz, familia y alegría, y que la luz permanezca después de la fiesta."
        ],
        "rasmi": [
          "Hola {nombre}:\nCon motivo de Janucá, le deseamos a usted y a los suyos una feliz fiesta de las Luces. Que su luz le traiga éxito y salud.\nFeliz Janucá,",
          "{nombre}, buen día:\n¡Feliz Janucá! Gracias por estar a nuestro lado, y que tenga un año luminoso y exitoso 🕎",
          "Hola {nombre}:\nNuestros cordiales deseos para Janucá: una fiesta de luz, alegría y pequeños milagros."
        ],
        "katzar": [
          "{nombre}, ¡feliz Janucá! 🕎🍩",
          "¡Feliz fiesta de las Luces, {nombre}! ✨",
          "{nombre}, que su Janucá sea luminoso y dulce 🕎"
        ]
      } },
    { "id": "purim", "name": "Purim", "icon": "🎭", "d": 14, "m": ["Adar", "Adar II"], "len": 1, "slug": "purim", "subj": "¡Feliz Purim!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz Purim! 🎭\nMucha alegría, ricos mishloaj manot y grandes carcajadas.",
          "{nombre}, usted es muy importante para nosotros.\n«Los judíos tuvieron luz, alegría, gozo y honra»: ¡que así sea para nosotros!\n¡Feliz Purim para usted y toda la familia! 🎉",
          "{nombre}, ¡feliz Purim! 🎭\nQue tengamos una alegría sin fin y que todas las preocupaciones se transformen en bien, como en Purim."
        ],
        "rasmi": [
          "Hola {nombre}:\nCon motivo de Purim, le deseamos a usted y a los suyos una fiesta llena de alegría y unión.\nFeliz Purim,",
          "{nombre}, buen día:\n¡Feliz Purim! Gracias por estar a nuestro lado, y que la fiesta esté llena de alegría 🎭",
          "Hola {nombre}:\nNuestros mejores deseos para Purim: que todo dé un vuelco y todas las dificultades se vuelvan para bien."
        ],
        "katzar": [
          "{nombre}, ¡feliz Purim! 🎭",
          "¡Feliz Purim, {nombre}! Que todo dé un vuelco, solo para bien 🎉",
          "{nombre}, ¡feliz Purim para usted y toda su casa! 🎭"
        ]
      } },
    { "id": "pesach", "name": "Pésaj", "icon": "🍷", "d": 15, "m": ["Nisan"], "len": 7, "slug": "pesach", "subj": "¡Pésaj kasher vesaméaj!",
      "t": {
        "cham": [
          "{nombre}, ¡Pésaj kasher vesaméaj! 🍷\nQue su noche del Séder sea emotiva, llena de cantos, relatos y seres queridos.",
          "{nombre}, usted es muy importante para nosotros.\nLlega la fiesta de la libertad y de los nuevos comienzos. Le deseamos que se libere de todo lo que pesa, y una primavera de alegría y salud 🌸\n¡Jag saméaj!",
          "{nombre}, ¡feliz Pésaj! 🌸\nQue podamos reunirnos alrededor de la mesa para cantar, reír y agradecer por todo lo bueno."
        ],
        "rasmi": [
          "Hola {nombre}:\nAl acercarse Pésaj, le deseamos a usted y a los suyos una fiesta kasher y alegre, una fiesta de libertad, primavera y renovación.\nJag saméaj,",
          "{nombre}, buen día:\n¡Feliz Pésaj! Gracias por el camino recorrido juntos, y que esta primavera le traiga éxito y salud 🌸",
          "Hola {nombre}:\nNuestros mejores deseos para Pésaj: una fiesta kasher y alegre para usted y toda la familia."
        ],
        "katzar": [
          "{nombre}, ¡Pésaj kasher vesaméaj! 🍷",
          "¡Feliz fiesta de la libertad, {nombre}! 🌸",
          "{nombre}, feliz fiesta y un lindo Séder para usted y toda la familia 🍷"
        ]
      } },
    { "id": "shavuot", "name": "Shavuot", "icon": "🌾", "d": 6, "m": ["Sivan"], "len": 1, "slug": "shavuot", "subj": "¡Feliz Shavuot!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz Shavuot! 🌾\nUna fiesta blanca, dulce y alegre, con muchas tartas de queso 🍰",
          "{nombre}, usted es muy importante para nosotros.\n¡Feliz fiesta de la entrega de la Torá! Que recibamos la Torá con alegría y que su casa se llene de luz y bendición.",
          "{nombre}, ¡feliz fiesta de las primicias! 🌾\nQue este año le traiga solo buenos frutos de todo lo que sembró."
        ],
        "rasmi": [
          "Hola {nombre}:\nCon motivo de Shavuot, le deseamos a usted y a los suyos una fiesta alegre y bendecida.\nJag saméaj,",
          "{nombre}, buen día:\n¡Feliz Shavuot! Gracias por estar a nuestro lado, y que la fiesta sea de abundancia y bendición 🌾",
          "Hola {nombre}:\nNuestros mejores deseos para la fiesta de la entrega de la Torá: jag saméaj para usted y toda la familia."
        ],
        "katzar": [
          "{nombre}, ¡feliz Shavuot! 🌾",
          "¡Feliz fiesta de la entrega de la Torá, {nombre}! 🍰",
          "{nombre}, una fiesta alegre y bendecida para usted y toda su casa 🌾"
        ]
      } },
    { "id": "ezrachit", "name": "Año Nuevo civil", "icon": "🥂", "greg": [1, 1], "len": 1, "slug": "", "subj": "¡Feliz año nuevo!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz año! ✨\nQue sea un año de salud, éxito y lindos momentos.",
          "{nombre}:\nal comenzar el año, queríamos decirle qué suerte es contar con usted 💛\n¡Feliz y próspero año!",
          "{nombre}, que el nuevo año le traiga exactamente lo que desea su corazón ✨"
        ],
        "rasmi": [
          "Hola {nombre}:\nAl comenzar el año nuevo, gracias por su colaboración. Le deseamos éxito, crecimiento y salud.",
          "{nombre}, buen día:\n¡Feliz año! Con gusto seguiremos trabajando con usted este año.",
          "Hola {nombre}:\nNuestros mejores deseos para el año nuevo: un año exitoso y fructífero."
        ],
        "katzar": [
          "{nombre}, ¡feliz año! ✨",
          "¡Feliz y próspero año, {nombre}! 🥂",
          "{nombre}, que su año sea maravilloso ✨"
        ]
      } },
    { "id": "yomhuledet", "name": "Cumpleaños", "icon": "🎂", "len": 0, "slug": "", "subj": "¡Feliz cumpleaños!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz cumpleaños! 🎂\nQue sea un año de salud, amor y sueños cumplidos. ¡Con muchísimo cariño! ❤",
          "{nombre}, ¡feliz cumpleaños! 🎉\nHasta los 120 años, con alegría y salud, y que se cumplan todos sus deseos.",
          "{nombre}, usted es muy importante para nosotros.\nEn este día el mundo recibió un regalo. Mazal tov y un año lleno de luz y sonrisas 🎂"
        ],
        "rasmi": [
          "Hola {nombre}:\n¡Mazal tov por su cumpleaños! Le deseamos salud, éxito y alegría.",
          "{nombre}, buen día:\nfeliz cumpleaños, y que el año sea bueno y exitoso 🎂",
          "Hola {nombre}:\nNuestros cordiales deseos por su cumpleaños, hasta los 120 años."
        ],
        "katzar": [
          "{nombre}, ¡mazal tov y feliz cumpleaños! 🎂",
          "¡Feliz cumpleaños, {nombre}! Hasta los 120 años 🎉",
          "{nombre}, ¡mazal tov! Un año de salud y alegría 🎂"
        ]
      } },
    { "id": "chag", "name": "Feliz fiesta (general)", "icon": "✨", "len": 0, "slug": "", "subj": "¡Feliz fiesta!",
      "t": {
        "cham": [
          "{nombre}, ¡feliz fiesta! ✨\nUna fiesta de alegría, descanso y buena compañía.",
          "{nombre}, usted es muy importante para nosotros.\n¡Feliz fiesta para usted y toda la familia! Que compartamos muchas alegrías ❤",
          "{nombre}, ¡jag saméaj y moadim lesimjá! 🌿"
        ],
        "rasmi": [
          "Hola {nombre}:\nAl acercarse la fiesta, le deseamos a usted y a los suyos una fiesta alegre y bendecida.\nGracias por estar a nuestro lado,",
          "{nombre}, buen día:\n¡Feliz fiesta! Que sea agradable, tranquila y llena de alegría.",
          "Hola {nombre}:\nNuestros mejores deseos de una feliz fiesta para usted y toda la familia."
        ],
        "katzar": [
          "{nombre}, ¡feliz fiesta! ✨",
          "¡Feliz fiesta, {nombre}! 🌿",
          "{nombre}, feliz fiesta para usted y toda su casa ✨"
        ]
      } }
  ]
};
