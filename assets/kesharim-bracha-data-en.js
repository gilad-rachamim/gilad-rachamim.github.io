// ברכות לחג עם השם של כל אחד (/kelim/kesharim/bracha-lechag/) – מאגר הברכות.
// מקור אחד גם לכלי בדפדפן וגם לדפי הנחיתה (tools/bracha_pages.mjs קורא את הקובץ הזה ב-node).
// {name} = איך פונים לאדם. {you} {you} {your} {with you} = לשון יחיד, ולמשפחה או לזוג עוברים לרבים לבד.
// החתימה נוספת לבד בסוף, אלא אם כתבתם {signature} במקום אחר.
// d/m = היום והחודש העברי של החג (חודשים לפי Intl, באנגלית). len = כמה ימים החג נמשך.
window.BRACHA_DATA = {
  "styles": [["cham", "Warm and personal", "for family and friends"], ["rasmi", "Formal", "for clients and work"], ["katzar", "Short", "one line"]],
  "groups": [["mishpacha", "Family", "cham"], ["chaverim", "Friends", "cham"], ["lekochot", "Clients", "rasmi"], ["avoda", "Work", "rasmi"]],
  "occ": [
    { "id": "rosh", "name": "Rosh Hashana", "icon": "🍎", "d": 1, "m": ["Tishri"], "len": 2, "slug": "rosh-hashana", "subj": "Shana tova u’metuka!",
      "t": {
        "cham": [
          "{name}, shana tova u’metuka! 🍎🍯\nWishing you a year of health, joy and nachat, a year in which every good thing keeps growing.\nWith love,",
          "Our dear {name},\nBefore the new year we wanted to say how good it is to have you in our lives ❤\nMay you have a year full of light, health and joys big and small.\nShana tova u’metuka!",
          "{name}, ketiva v’chatima tova! ✨\nA year of good news, strong health and many beautiful moments together.\nShana tova to you and the whole family,"
        ],
        "rasmi": [
          "Hello {name},\nAs Rosh Hashana approaches, thank you for your trust and for the road we traveled together this past year.\nWe wish you a year of health, success and prosperity, and may we continue together next year too.\nShana tova u’metuka,",
          "Hello {name},\nThe year is ending, and we wanted to say thank you. It was an honor to work with you.\nMay you have a good, healthy and successful year, full of achievements and calm.\nShana tova,",
          "Hello {name},\nOn behalf of all of us, warm wishes for the new year: a year of health, good livelihood and joy for you and your family.\nKetiva v’chatima tova,"
        ],
        "katzar": [
          "{name}, shana tova u’metuka! 🍎🍯",
          "Shana tova, {name}! A year of health, joy and good news ✨",
          "{name}, ketiva v’chatima tova, and a sweet year to you and the whole family 🍯"
        ]
      } },
    { "id": "kippur", "name": "Yom Kippur", "icon": "🤍", "d": 10, "m": ["Tishri"], "len": 1, "slug": "", "subj": "Gmar chatima tova",
      "t": {
        "cham": [
          "{name}, gmar chatima tova 🤍\nMay you have a year of health, peace and joy, and may all your prayers be answered for good.\nWishing you an easy and meaningful fast,",
          "{name},\nBefore Yom Kippur we wanted to ask forgiveness if we hurt you, in word or deed, without meaning to.\nGmar chatima tova to you and your whole home, and an easy fast 🤍",
          "{name}, may you be sealed for a good year: health, nachat and love.\nGmar chatima tova and an easy fast!"
        ],
        "rasmi": [
          "Hello {name},\nAs Yom Kippur approaches, we wish you and your family gmar chatima tova. May it be a year of health, peace and prosperity.\nAn easy fast,",
          "Hello {name},\nIf we made a mistake or hurt you during the year, we ask your forgiveness.\nGmar chatima tova and an easy fast,",
          "Hello {name},\nGmar chatima tova and shana tova to you and the whole family."
        ],
        "katzar": [
          "{name}, gmar chatima tova and an easy fast 🤍",
          "Gmar chatima tova, {name}! Have a good and healthy year",
          "{name}, sorry if we hurt you. Gmar chatima tova 🤍"
        ]
      } },
    { "id": "sukot", "name": "Sukkot", "icon": "🌿", "d": 15, "m": ["Tishri"], "len": 8, "slug": "sukot", "subj": "Happy Sukkot!",
      "t": {
        "cham": [
          "{name}, happy Sukkot! 🌿\nMay your sukkah be filled with guests, laughter and joy.\nMoadim l’simcha!",
          "Our dear {name},\nChag sameach! We wish you a holiday of real joy, together with everyone you love 🌿\nMoadim l’simcha,",
          "{name}, happy Sukkot and moadim l’simcha!\nMay the joy of the holiday stay with you all year long 🍋"
        ],
        "rasmi": [
          "Hello {name},\nAs Sukkot approaches, warm wishes for a happy holiday to you and your family. May it be a holiday of rest, joy and good time together.\nMoadim l’simcha,",
          "Hello {name},\nHappy Sukkot! Thank you for being with us, and we wish you a pleasant holiday and a successful year.",
          "Hello {name},\nWishing you a happy Sukkot and moadim l’simcha."
        ],
        "katzar": [
          "{name}, happy Sukkot! 🌿",
          "Moadim l’simcha, {name}! Chag sameach to you and the whole family 🍋",
          "{name}, chag sameach and joy in the sukkah! 🌿"
        ]
      } },
    { "id": "chanuka", "name": "Chanukah", "icon": "🕎", "d": 25, "m": ["Kislev"], "len": 8, "slug": "chanuka", "subj": "Happy Chanukah!",
      "t": {
        "cham": [
          "{name}, happy Chanukah! 🕎\nMay the light of the candles fill your home with warmth, joy and love. And may there be good sufganiyot 🍩",
          "Our dear {name},\nWith every candle we light this year we will think of the people who brighten our lives ❤\nHappy Chanukah to you and your whole home!",
          "{name}, happy Festival of Lights! ✨\nMay you have eight days of light, family and joy, and may the light stay after the holiday too."
        ],
        "rasmi": [
          "Hello {name},\nFor Chanukah, we wish you and your family a happy Festival of Lights. May the light of the holiday accompany you with success and health.\nHappy Chanukah,",
          "Hello {name},\nHappy Chanukah! Thank you for being with us, and may you have a bright and successful year 🕎",
          "Hello {name},\nWarm wishes for Chanukah: a holiday of light, joy and small miracles."
        ],
        "katzar": [
          "{name}, happy Chanukah! 🕎🍩",
          "Happy Festival of Lights, {name}! ✨",
          "{name}, may your Chanukah be bright and sweet 🕎"
        ]
      } },
    { "id": "purim", "name": "Purim", "icon": "🎭", "d": 14, "m": ["Adar", "Adar II"], "len": 1, "slug": "purim", "subj": "Happy Purim!",
      "t": {
        "cham": [
          "{name}, happy Purim! 🎭\nMay you have great joy, tasty mishloach manot and lots of laughter.",
          "Our dear {name},\n“The Jews had light and joy, gladness and honor”, so may it be for us!\nHappy Purim to you and the whole family 🎉",
          "{name}, happy Purim! 🎭\nMay we merit endless joy, and may all worries turn to good, just like on Purim."
        ],
        "rasmi": [
          "Hello {name},\nFor Purim, we wish you and your family a happy holiday, full of joy and unity.\nHappy Purim,",
          "Hello {name},\nHappy Purim! Thank you for being with us, and may it be a holiday full of joy 🎭",
          "Hello {name},\nPurim greetings: may everything be turned around, so that all difficulties turn to good."
        ],
        "katzar": [
          "{name}, happy Purim! 🎭",
          "Happy Purim, {name}! Turned around, only for good 🎉",
          "{name}, happy Purim to you and your whole home 🎭"
        ]
      } },
    { "id": "pesach", "name": "Passover", "icon": "🍷", "d": 15, "m": ["Nisan"], "len": 7, "slug": "pesach", "subj": "Chag Pesach kasher v’sameach!",
      "t": {
        "cham": [
          "{name}, chag Pesach kasher v’sameach! 🍷\nMay you have a moving Seder night, full of song, stories and people you love.",
          "Our dear {name},\nA holiday of freedom and new beginnings. We wish you freedom from everything that weighs on you, and a spring of joy and health 🌸\nChag sameach!",
          "{name}, happy Passover! 🌸\nMay we merit to sit together around the table, to sing, laugh and give thanks for all the good."
        ],
        "rasmi": [
          "Hello {name},\nAs Passover approaches, we wish you and your family a kosher and happy holiday, a holiday of freedom, spring and renewal.\nChag sameach,",
          "Hello {name},\nHappy Passover! Thank you for the road we share, and we wish you a spring of success and health 🌸",
          "Hello {name},\nWarm Passover wishes: a kosher and happy holiday to you and the whole family."
        ],
        "katzar": [
          "{name}, chag Pesach kasher v’sameach! 🍷",
          "Happy Festival of Freedom, {name}! 🌸",
          "{name}, chag sameach and a moving Seder night to you and the whole family 🍷"
        ]
      } },
    { "id": "shavuot", "name": "Shavuot", "icon": "🌾", "d": 6, "m": ["Sivan"], "len": 1, "slug": "shavuot", "subj": "Happy Shavuot!",
      "t": {
        "cham": [
          "{name}, happy Shavuot! 🌾\nMay your holiday be white, sweet and joyful, with lots of cheesecake 🍰",
          "Our dear {name},\nHappy festival of the Giving of the Torah! May we merit to receive the Torah with joy, and may your home be filled with light and blessing.",
          "{name}, happy festival of first fruits! 🌾\nMay the year bring you only good fruit from everything you planted."
        ],
        "rasmi": [
          "Hello {name},\nFor Shavuot, we wish you and your family a happy and blessed holiday.\nChag sameach,",
          "Hello {name},\nHappy Shavuot! Thank you for being with us, and may it be a holiday of plenty and blessing 🌾",
          "Hello {name},\nGreetings for the Giving of the Torah: chag sameach to you and the whole family."
        ],
        "katzar": [
          "{name}, happy Shavuot! 🌾",
          "Happy festival of the Giving of the Torah, {name}! 🍰",
          "{name}, a happy and blessed holiday to you and your whole home 🌾"
        ]
      } },
    { "id": "ezrachit", "name": "New Year", "icon": "🥂", "greg": [1, 1], "len": 1, "slug": "", "subj": "Happy New Year!",
      "t": {
        "cham": [
          "{name}, happy New Year! ✨\nMay you have a year of health, success and many good moments.",
          "{name},\nAt the start of the new year we wanted to say how good it is to have you 💛\nHave a good and successful year!",
          "{name}, may the new year bring you exactly what your heart wishes for ✨"
        ],
        "rasmi": [
          "Hello {name},\nAs the new year begins, thank you for the cooperation. We wish you a year of success, growth and health.",
          "Hello {name},\nHappy New Year! We look forward to continuing to work with you this year too.",
          "Hello {name},\nNew Year greetings: a successful year full of good work."
        ],
        "katzar": [
          "{name}, happy New Year! ✨",
          "Have a good and successful year, {name}! 🥂",
          "{name}, may you have a wonderful year ✨"
        ]
      } },
    { "id": "yomhuledet", "name": "Birthday", "icon": "🎂", "len": 0, "slug": "", "subj": "Happy birthday!",
      "t": {
        "cham": [
          "{name}, mazal tov on your birthday! 🎂\nMay you have a year of health, love and dreams coming true. We love you very much ❤",
          "{name}, happy birthday! 🎉\nUntil one hundred and twenty, in joy and health, and may all your wishes come true.",
          "Our dear {name},\nOn this day the world received a gift. Mazal tov, and a year full of light and smiles 🎂"
        ],
        "rasmi": [
          "Hello {name},\nMazal tov on your birthday! We wish you a year of health, success and joy.",
          "Hello {name},\nHappy birthday, and may you have a good and successful year 🎂",
          "Hello {name},\nWarm birthday wishes, until one hundred and twenty."
        ],
        "katzar": [
          "{name}, mazal tov and happy birthday! 🎂",
          "Happy birthday, {name}! Until 120 🎉",
          "{name}, mazal tov! A year of health and joy 🎂"
        ]
      } },
    { "id": "chag", "name": "Happy holiday (general)", "icon": "✨", "len": 0, "slug": "", "subj": "Chag sameach!",
      "t": {
        "cham": [
          "{name}, chag sameach! ✨\nMay you have a holiday of joy, rest and good people around you.",
          "Our dear {name},\nChag sameach to you and the whole family! May we share many happy occasions together ❤",
          "{name}, chag sameach and moadim l’simcha! 🌿"
        ],
        "rasmi": [
          "Hello {name},\nAs the holiday approaches, we wish you and your family a happy and blessed holiday.\nThank you for being with us,",
          "Hello {name},\nChag sameach! May your holiday be pleasant, relaxed and full of joy.",
          "Hello {name},\nWishing a happy holiday to you and the whole family."
        ],
        "katzar": [
          "{name}, chag sameach! ✨",
          "Chag sameach, {name}! 🌿",
          "{name}, chag sameach to you and your whole home ✨"
        ]
      } }
  ]
};
