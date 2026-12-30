// SPDX-License-Identifier: GPL-3.0-or-later
/* גבאי בית כנסת (/kelim/kehila/gabai/): פרשת השבת הקרובה, שבת מברכים, שבת חנוכה ושבתות מיוחדות, יארצייטים בשמונת הימים הקרובים
   (מתוך הרשימה של /kelim/kehila/azkarot/, מפתח kelim-kehila-azkarot), רשימת משימות לפני שבת,
   ובאפליקציה – תזכורת שבועית (HakelimApp.setEvents). הכול נשמר במכשיר בלבד. */
(function () {
  'use strict';
  var H = window.hebcal, $ = function (id) { return document.getElementById(id); };
  if (!$('gabai')) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  function tx(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var KEY = 'kelim-gabai' + (LG === 'he' ? '' : '-' + LG), AZ = 'kelim-kehila-azkarot';
  var DEF = ['Check who has a yahrzeit this week and tell the family', 'Prepare the list of aliyot', 'Make sure there is a Torah reader and a maftir', 'Assign prayer leaders for Kabbalat Shabbat, Shacharit and Musaf',
    'Collect names for the Mi Sheberach for the sick', 'Check for community celebrations: bar mitzvah, groom, birth', 'Wine for Kiddush, candles and refreshments', 'Prepare the announcements and prayer times'];
  var DEFT = {
    en: ["Check who has a yahrzeit this week and tell the family", "Prepare the list of those called to the Torah", "Make sure there is a Torah reader and a maftir", "Arrange prayer leaders for Kabbalat Shabbat, Shacharit and Musaf", "Collect names for the Mi Sheberach for the sick", "Check community celebrations: bar mitzvah, groom, birth", "Wine for Kiddush, candles and refreshments", "Prepare the announcements and prayer times"],
    fr: ["Vérifier qui a un yahrzeit cette semaine et prévenir la famille", "Préparer la liste des montées à la Torah", "Vérifier qu'il y a un lecteur de la Torah et un maftir", "Désigner les officiants pour Kabbalat Chabbat, Chaharit et Moussaf", "Recueillir les noms pour le Mi Chébérakh des malades", "Vérifier les joies de la communauté : bar-mitsva, marié, naissance", "Vin pour le Kiddouch, bougies et collation", "Préparer les annonces et les horaires des prières"],
    ru: ["Проверить, у кого йорцайт на этой неделе, и сообщить семье", "Подготовить список вызываемых к Торе", "Убедиться, что есть чтец Торы и мафтир", "Назначить ведущих Каббалат шаббат, Шахарит и Мусаф", "Собрать имена для Ми ше-берах о больных", "Проверить радости в общине: бар-мицва, жених, рождение", "Вино для кидуша, свечи и угощение", "Подготовить объявления, в том числе о времени молитв"] };
  if (DEFT[LG]) DEF = DEFT[LG];
  var st = { items: null, on: false, h: 10, m: 0, day: 4 };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in sv) st[k] = sv[k]; } catch (e) {}
  if (!st.items) st.items = DEF.map(function (t, i) { return { id: 'd' + i, t: t, done: false }; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed('kehila_gabai' + (LG === 'he' ? '' : '_' + LG), { how: how }); }
  var PN = {"fr": {"Vayigash": "Vayigach", "Vayechi": "Vayé'hi", "Shemot": "Chemot", "Vaera": "Vaéra", "Bo": "Bo", "Beshalach": "Béchala'h", "Yitro": "Yitro", "Mishpatim": "Michpatim", "Terumah": "Térouma", "Tetzaveh": "Tetsavé", "Ki Tisa": "Ki Tissa", "Vayakhel": "Vayakhel", "Pekudei": "Pekoudé", "Vayikra": "Vayikra", "Tzav": "Tsav", "Shmini": "Chemini", "Tazria": "Tazria", "Metzora": "Metsora", "Achrei Mot": "A'haré Mot", "Kedoshim": "Kedochim", "Emor": "Emor", "Behar": "Behar", "Bechukotai": "Be'houkotaï", "Bamidbar": "Bamidbar", "Nasso": "Nasso", "Beha'alotcha": "Beha'alotekha", "Sh'lach": "Chela'h Lekha", "Korach": "Kora'h", "Chukat": "'Houkat", "Balak": "Balak", "Pinchas": "Pin'has", "Matot": "Matot", "Masei": "Massé", "Devarim": "Devarim", "Vaetchanan": "Vaét'hanane", "Eikev": "Ekev", "Re'eh": "Réé", "Shoftim": "Choftim", "Ki Teitzei": "Ki Tétsé", "Ki Tavo": "Ki Tavo", "Nitzavim": "Nitsavim", "Vayeilech": "Vayélekh", "Ha'azinu": "Haazinou", "Bereshit": "Béréchit", "Noach": "Noa'h", "Lech-Lecha": "Lekh Lekha", "Vayera": "Vayéra", "Chayei Sara": "'Hayé Sarah", "Toldot": "Toledot", "Vayetzei": "Vayétsé", "Vayishlach": "Vayichla'h", "Vayeshev": "Vayéchev", "Miketz": "Mikets"}, "ru": {"Vayigash": "Ваигаш", "Vayechi": "Ваехи", "Shemot": "Шмот", "Vaera": "Ваэра", "Bo": "Бо", "Beshalach": "Бешалах", "Yitro": "Итро", "Mishpatim": "Мишпатим", "Terumah": "Трума", "Tetzaveh": "Тецаве", "Ki Tisa": "Ки Тиса", "Vayakhel": "Ваякель", "Pekudei": "Пкудей", "Vayikra": "Ваикра", "Tzav": "Цав", "Shmini": "Шмини", "Tazria": "Тазриа", "Metzora": "Мецора", "Achrei Mot": "Ахарей мот", "Kedoshim": "Кдошим", "Emor": "Эмор", "Behar": "Беар", "Bechukotai": "Бехукотай", "Bamidbar": "Бемидбар", "Nasso": "Насо", "Beha'alotcha": "Беаалотха", "Sh'lach": "Шлах", "Korach": "Корах", "Chukat": "Хукат", "Balak": "Балак", "Pinchas": "Пинхас", "Matot": "Матот", "Masei": "Масэй", "Devarim": "Дварим", "Vaetchanan": "Ваэтханан", "Eikev": "Экев", "Re'eh": "Реэ", "Shoftim": "Шофтим", "Ki Teitzei": "Ки Теце", "Ki Tavo": "Ки Таво", "Nitzavim": "Ницавим", "Vayeilech": "Ваелех", "Ha'azinu": "Аазину", "Bereshit": "Берешит", "Noach": "Ноах", "Lech-Lecha": "Лех леха", "Vayera": "Ваера", "Chayei Sara": "Хаей Сара", "Toldot": "Толдот", "Vayetzei": "Ваеце", "Vayishlach": "Ваишлах", "Vayeshev": "Ваешев", "Miketz": "Микец"}}, MN = {"fr": {"Tevet": "Tévet", "Sh'vat": "Chevat", "Adar": "Adar", "Adar I": "Adar I", "Adar II": "Adar II", "Nisan": "Nissan", "Iyyar": "Iyar", "Sivan": "Sivan", "Tamuz": "Tamouz", "Av": "Av", "Elul": "Eloul", "Tishrei": "Tichri", "Cheshvan": "'Hechvan", "Kislev": "Kislev"}, "ru": {"Tevet": "тевет", "Sh'vat": "шват", "Adar": "адар", "Adar I": "адар I", "Adar II": "адар II", "Nisan": "нисан", "Iyyar": "ияр", "Sivan": "сиван", "Tamuz": "тамуз", "Av": "ав", "Elul": "элул", "Tishrei": "тишрей", "Cheshvan": "хешван", "Kislev": "кислев"}}, CH = {"fr": {"Pesach": "Pessa'h", "Sukkot": "Souccot", "Shavuot": "Chavouot", "Rosh Hashana": "Roch Hachana", "Yom Kippur": "Yom Kippour", "Shmini Atzeret": "Chemini Atséret", "Shabbat Chol ha-Moed": "– 'Hol Hamoed"}, "ru": {"Pesach": "Песах", "Sukkot": "Суккот", "Shavuot": "Шавуот", "Rosh Hashana": "Рош а-Шана", "Yom Kippur": "Йом-Кипур", "Shmini Atzeret": "Шмини Ацерет", "Shabbat Chol ha-Moed": "– холь а-моэд"}};
  function heName(n) {
    if (LG === 'en') return n;
    if (LG !== 'he') {
      if ((PN[LG] || {})[n]) return PN[LG][n];
      if ((MN[LG] || {})[n]) return MN[LG][n];
      for (var k in CH[LG] || {}) n = n.replace(k, CH[LG][k]);
      return n;
    }
    var t = H.Locale.gettext(n, 'he-x-NoNikud'); return t && t !== n ? t : n;
  }
  function gdate(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var DAYS = tx({ he: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbat"],
    fr: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "Chabbat"],
    ru: ["воскресенье", "понедельник", "вторник", "среду", "четверг", "пятницу", "субботу"] });

  // ---- השבת הקרובה ----
  var weeks = [];
  function week(sat) {
    var r = H.getSedra(sat.getFullYear(), true).lookup(sat);
    var name = r.parsha.map(heName).join('-'), rc = null, d = sat;
    for (var i = 0; i < 7; i++) { d = d.next(); if (d.getDate() === 1 && d.getMonth() !== 7) { rc = d; break; } }
    return { sat: sat, greg: sat.greg(), chag: !!r.chag, name: name, rc: rc, sp: special(sat) };
  }
  // שבתות מיוחדות: חנוכה, ארבע הפרשיות, הגדול, שובה, שירה, חזון, נחמו
  var SP = {
    'Shabbat Shekalim': 'Shabbat Shekalim', 'Shabbat Zachor': 'Shabbat Zachor', 'Shabbat Parah': 'Shabbat Parah', 'Shabbat HaChodesh': 'Shabbat HaChodesh',
    'Shabbat HaGadol': 'Shabbat HaGadol', 'Shabbat Shuva': 'Shabbat Shuva', 'Shabbat Shirah': 'Shabbat Shirah', 'Shabbat Chazon': 'Shabbat Chazon', 'Shabbat Nachamu': 'Shabbat Nachamu'
  };
  var SPN = {
    'Shabbat Shekalim': 'Two Torah scrolls are taken out: maftir "Ki Tisa" (Parashat Shekalim), and the haftarah "Vayichrot Yehoyada".',
    'Shabbat Zachor': 'Two Torah scrolls are taken out: maftir "Zachor et asher asah lecha Amalek". Make sure the whole congregation hears the reading. Haftarah "Pakadti".',
    'Shabbat Parah': 'Two Torah scrolls are taken out: maftir Parashat Parah Adumah (the red heifer), and a haftarah from Ezekiel ("Vezarakti aleichem mayim tehorim").',
    'Shabbat HaChodesh': 'Two Torah scrolls are taken out: maftir "HaChodesh hazeh lachem", and a haftarah from Ezekiel 45.',
    'Shabbat HaGadol': 'Haftarah "Ve\'arvah la\'Hashem", and the Shabbat HaGadol sermon on the laws of Pesach, according to local custom.',
    'Shabbat Shuva': 'Haftarah "Shuvah Yisrael", and the Shabbat Shuva sermon according to local custom.',
    'Shabbat Shirah': 'The Song of the Sea is read (standing, according to custom), and the haftarah is the Song of Deborah.',
    'Shabbat Chazon': 'Haftarah "Chazon Yeshayahu" – the Shabbat before Tisha B\'Av.',
    'Shabbat Nachamu': 'Haftarah "Nachamu nachamu ami" – the Shabbat after Tisha B\'Av.'
  };
  if (LG === 'en') { SP = {"Shabbat Shekalim": "Shabbat Shekalim", "Shabbat Zachor": "Shabbat Zachor", "Shabbat Parah": "Shabbat Parah", "Shabbat HaChodesh": "Shabbat HaChodesh", "Shabbat HaGadol": "Shabbat HaGadol", "Shabbat Shuva": "Shabbat Shuvah", "Shabbat Shirah": "Shabbat Shirah", "Shabbat Chazon": "Shabbat Chazon", "Shabbat Nachamu": "Shabbat Nachamu"}; SPN = {"Shabbat Shekalim": "Two Torah scrolls are taken out: maftir “Ki Tisa” (Parashat Shekalim), and the haftarah “Vayichrot Yehoyada”.", "Shabbat Zachor": "Two Torah scrolls are taken out: maftir “Zachor” (remember what Amalek did to you). Make sure the whole congregation hears the reading. Haftarah “Pakadti”.", "Shabbat Parah": "Two Torah scrolls are taken out: maftir the portion of the red heifer (Parah Adumah), and a haftarah from Ezekiel (“Vezarakti aleichem mayim tehorim”).", "Shabbat HaChodesh": "Two Torah scrolls are taken out: maftir “HaChodesh hazeh lachem”, and a haftarah from Ezekiel 45.", "Shabbat HaGadol": "Haftarah “Ve’arvah laHashem”, and the Shabbat HaGadol talk on the laws of Passover according to local custom.", "Shabbat Shuva": "Haftarah “Shuvah Yisrael”, and the Shabbat Shuvah talk according to local custom.", "Shabbat Shirah": "The Song of the Sea is read (standing, according to custom), with the haftarah of the Song of Deborah.", "Shabbat Chazon": "Haftarah “Chazon Yeshayahu” - the Shabbat before Tisha B’Av.", "Shabbat Nachamu": "Haftarah “Nachamu nachamu ami” - the Shabbat after Tisha B’Av."}; }
  if (LG === 'fr') { SP = {"Shabbat Shekalim": "Chabbat Chekalim", "Shabbat Zachor": "Chabbat Zakhor", "Shabbat Parah": "Chabbat Para", "Shabbat HaChodesh": "Chabbat Ha'Hodech", "Shabbat HaGadol": "Chabbat Hagadol", "Shabbat Shuva": "Chabbat Chouva", "Shabbat Shirah": "Chabbat Chira", "Shabbat Chazon": "Chabbat Hazon", "Shabbat Nachamu": "Chabbat Nahamou"}; SPN = {"Shabbat Shekalim": "On sort deux rouleaux de la Torah : maftir « Ki Tissa » (parachat Chekalim) et haftara « Vayikhrot Yehoyada ».", "Shabbat Zachor": "On sort deux rouleaux : maftir « Zakhor » (souviens-toi de ce que t’a fait Amalek). Veillez à ce que toute l’assemblée entende la lecture. Haftara « Pakadti ».", "Shabbat Parah": "On sort deux rouleaux : maftir le passage de la vache rousse (Para Adouma) et haftara dans Ézéchiel (« Vezarakti alékhem mayim tehorim »).", "Shabbat HaChodesh": "On sort deux rouleaux : maftir « Ha’hodech hazé lakhem » et haftara dans Ézéchiel 45.", "Shabbat HaGadol": "Haftara « Ve’arva laHachem », et drachat du Chabbat Hagadol sur les lois de Pessah selon la coutume locale.", "Shabbat Shuva": "Haftara « Chouva Israël », et drachat du Chabbat Chouva selon la coutume locale.", "Shabbat Shirah": "On lit le Cantique de la mer (debout, selon la coutume), avec la haftara du Cantique de Déborah.", "Shabbat Chazon": "Haftara « Hazon Yechayahou » - le Chabbat qui précède Ticha beAv.", "Shabbat Nachamu": "Haftara « Nahamou nahamou ami » - le Chabbat qui suit Ticha beAv."}; }
  if (LG === 'ru') { SP = {"Shabbat Shekalim": "Шаббат Шекалим", "Shabbat Zachor": "Шаббат Захор", "Shabbat Parah": "Шаббат Пара", "Shabbat HaChodesh": "Шаббат а-Ходеш", "Shabbat HaGadol": "Шаббат а-гадоль", "Shabbat Shuva": "Шаббат шува", "Shabbat Shirah": "Шаббат шира", "Shabbat Chazon": "Шаббат хазон", "Shabbat Nachamu": "Шаббат нахаму"}; SPN = {"Shabbat Shekalim": "Выносят два свитка Торы: мафтир «Ки тиса» (глава Шекалим) и афтара «Ваихрот Йеояда».", "Shabbat Zachor": "Выносят два свитка: мафтир «Захор» (помни, что сделал тебе Амалек). Позаботьтесь, чтобы вся община услышала чтение. Афтара «Пакадти».", "Shabbat Parah": "Выносят два свитка: мафтир – отрывок о красной корове (Пара адума), афтара из Йехезкеля («Ве-заракти алейхем маим теорим»).", "Shabbat HaChodesh": "Выносят два свитка: мафтир «а-Ходеш а-зе лахем», афтара из Йехезкеля, глава 45.", "Shabbat HaGadol": "Афтара «Ве-арва ла-Шем» и проповедь Шаббат а-гадоль о законах Песаха по обычаю общины.", "Shabbat Shuva": "Афтара «Шува Исраэль» и проповедь Шаббат шува по обычаю общины.", "Shabbat Shirah": "Читают Песнь моря (стоя, по обычаю), афтара – песнь Деворы.", "Shabbat Chazon": "Афтара «Хазон Йешаяу» – шаббат перед Тиша бе-ав.", "Shabbat Nachamu": "Афтара «Нахаму, нахаму ами» – шаббат после Тиша бе-ав."}; }
  function chanT(day, rch) {
    if (LG === 'en') return 'Day ' + day + ' of Chanukah. ' + (rch ? 'Three Torah scrolls are taken out (Rosh Chodesh and Chanukah)' : 'Two Torah scrolls are taken out') + ': maftir from the day\'s reading of the princes, and the haftarah ' + (day === 8 ? '“Vaya\'as Chirom” (second Shabbat of Chanukah)' : '“Roni vesimchi”') + '. Full Hallel and “Al HaNissim” are said. On Friday the Chanukah candles are lit before the Shabbat candles' + (day < 8 ? ', and after Shabbat they are lit in the synagogue before Havdalah.' : '.');
    if (LG === 'fr') return day + (day === 1 ? 'er' : 'e') + ' jour de Hanoucca. ' + (rch ? 'On sort trois rouleaux de la Torah (Roch Hodech et Hanoucca)' : 'On sort deux rouleaux de la Torah') + ' : maftir dans la lecture des princes du jour, et haftara ' + (day === 8 ? '« Vayaas \'Hirom » (second Chabbat de Hanoucca)' : '« Roni vesim\'hi »') + '. On dit le Hallel complet et « Al Hanissim ». Le vendredi, on allume les lumières de Hanoucca avant celles de Chabbat' + (day < 8 ? ', et à la sortie de Chabbat, à la synagogue, on les allume avant la Havdala.' : '.');
    return day + '-й день Хануки. ' + (rch ? 'Выносят три свитка Торы (рош ходеш и Ханука)' : 'Выносят два свитка Торы') + ': мафтир из чтения о приношениях князей этого дня, афтара ' + (day === 8 ? '«Ва-яас Хиром» (второй шаббат Хануки)' : '«Рони ве-симхи»') + '. Читают полный Алель и «Аль а-нисим». В пятницу ханукальные свечи зажигают раньше субботних' + (day < 8 ? ', а на исходе шаббата в синагоге зажигают перед авдалой.' : '.');
  }
  function special(hd) {
    var out = [], ev = [];
    try { ev = H.HebrewCalendar.getHolidaysOnDate(hd, true) || []; } catch (e) {}
    var k = new H.HDate(25, H.months.KISLEV, hd.getFullYear()), day = hd.abs() - k.abs() + 1;
    if (day >= 1 && day <= 8) {
      var rch = hd.getDate() === 1 || hd.getDate() === 30;
      out.push({ t: tx({ he: 'Shabbat Chanukah', en: 'Shabbat Chanukah', fr: 'Chabbat Hanoucca', ru: 'Шаббат Ханука' }), n: LG !== 'he' ? chanT(day, rch) : 'Today is day' + ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][day - 1] + ' of Chanukah. Take out ' + (rch ? 'three Torah scrolls (Rosh Chodesh and Chanukah)' : 'two Torah scrolls') +
        ': the maftir is the offering of that day\'s tribal leader, and the haftarah is ' + (day === 8 ? '"Vayaas Chirom" (second Shabbat of Chanukah)' : '"Roni vesimchi"') +
        '. Full Hallel and "Al HaNissim" are said. On Friday, light the Chanukah candles before the Shabbat candles' +
        (day < 8 ? ', and on Saturday night in the synagogue, light them before Havdalah.' : '.') });
    }
    ev.forEach(function (e) { var d = e.getDesc(); if (SP[d]) out.push({ t: SP[d], n: SPN[d] }); });
    return out;
  }
  function renderShabat() {
    if (!H) return;
    var sat = new H.HDate(new Date()).onOrAfter(6);
    for (var n = 0; n < 60; n++) { weeks.push(week(sat)); sat = sat.add(7); }
    var w = weeks[0], hd = w.sat;
    var html = '<h2>' + esc((w.chag ? tx({ he: 'Shabbat ', en: 'Shabbat ', fr: 'Chabbat ', ru: 'Шаббат: ' }) : tx({ he: 'Shabbat Parashat ', en: 'Shabbat Parashat ', fr: 'Chabbat parachat ', ru: 'Шаббат, глава ' })) + w.name) + '</h2>' +
      '<p class="pr-when">' + esc(LG === 'he' ? H.gematriya(hd.getDate()) + ' of ' + heName(hd.getMonthName()) + ' ' + H.gematriya(hd.getFullYear() % 1000) : hd.getDate() + ' ' + heName(hd.getMonthName()) + ' ' + hd.getFullYear()) + ' · ' + esc(gdate(w.greg)) + '</p>';
    w.sp.forEach(function (x) { html += '<p><b>' + esc(x.t) + '.</b> ' + esc(x.n) + '</p>'; });
    if (hd.getDate() === 1 || hd.getDate() === 30) html += '<p><b>' + tx({ he: 'Shabbat Rosh Chodesh', en: 'Shabbat Rosh Chodesh', fr: 'Chabbat Roch Hodech', ru: 'Шаббат рош ходеш' }) + '.</b> ' + (w.sp.length ? tx({ he: 'The Rosh Chodesh reading is added, and the haftarah of the special Shabbat replaces "Hashamayim kis\'i".', en: 'The Rosh Chodesh reading is added, and the haftarah of the special Shabbat replaces “Hashamayim kis’i”.', fr: 'On ajoute la lecture de Roch Hodech, et la haftara du Chabbat particulier remplace « Hachamayim kis’i ».', ru: 'Добавляют чтение рош ходеш, а афтара особого шаббата вытесняет «а-Шамаим кисъи».' }) : tx({ he: 'A special maftir reading and the haftarah "Hashamayim kis\'i", according to local custom.', en: 'A special maftir reading and the haftarah “Hashamayim kis’i”, according to local custom.', fr: 'Lecture spéciale pour le maftir et haftara « Hachamayim kis’i », selon la coutume locale.', ru: 'Особое чтение для мафтира и афтара «а-Шамаим кисъи», по обычаю общины.' })) + '</p>';
    if (w.rc) html += '<p><b>' + tx({ he: 'Shabbat Mevarchim', en: 'Shabbat Mevarchim', fr: 'Chabbat Mevarkhim', ru: 'Шаббат мевархим' }) + '.</b> ' + tx({ he: 'Rosh Chodesh ', en: 'Rosh Chodesh ', fr: 'Roch Hodech ', ru: 'Рош ходеш ' }) + esc(heName(w.rc.getMonthName())) + tx({ he: ' will fall on ', en: ' falls on ', fr: ' tombe le ', ru: ' выпадает на ' }) + DAYS[w.rc.greg().getDay()] + (w.rc.getDate() === 1 && w.rc.prev().getDate() === 30 ? tx({ he: ' (and on ', en: ' (and on the ', fr: ' (ainsi que le ', ru: ' (а также на ' }) + DAYS[w.rc.prev().greg().getDay()] + tx({ he: ' before it)', en: ' before it)', fr: ' qui précède)', ru: ' накануне)' }) : '') + '.</p>';
    if (w.chag) html += '<p>' + tx({ he: 'This Shabbat the festival reading is read, not the weekly parasha.', en: 'This Shabbat the festival reading is read, not the weekly parsha.', fr: 'Ce Chabbat, on lit la lecture de la fête et non la paracha de la semaine.', ru: 'В этот шаббат читают праздничный отрывок, а не недельную главу.' }) + '</p>';
    else html += '<div class="pr-nav"><a class="btn btn-line" href="' + (LG === 'en' ? '/kodesh/parasha/en/' : '/kodesh/parasha/') + '">' + tx({ he: 'The parasha in brief and an idea for a dvar Torah', en: 'The parsha in brief', fr: 'La paracha en bref (en hébreu)', ru: 'Глава вкратце (иврит)' }) + '</a><a class="btn btn-line" href="/kelim/kehila/aliyot/">' + tx({ he: 'Aliyot schedule', en: 'Aliyot schedule (Hebrew)', fr: 'Tableau des montées (en hébreu)', ru: 'График алиёт (иврит)' }) + '</a></div>';
    $('gb-shabat').innerHTML = html;
  }

  // ---- יארצייטים ----
  function renderYz() {
    var items = [], HF = null;
    try { var a = JSON.parse(localStorage.getItem(AZ) || 'null'); if (a && a.items && !a.demo) items = a.items; } catch (e) {}
    if (!items.length) return;
    try { HF = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) {}
    if (!HF) return;
    var now = new Date(), rows = [];
    for (var i = 0; i < 8; i++) {
      var g = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + i)), day = 0, mon = '';
      HF.formatToParts(g).forEach(function (p) { if (p.type === 'day') day = +p.value; if (p.type === 'month') mon = p.value; });
      items.forEach(function (it) {
        var m = String(it.m || '');
        var same = m === mon || (mon === 'Adar' && /^Adar/.test(m)) || (m === 'Adar' && mon === 'Adar II');
        if (+it.d === day && same) rows.push({ it: it, g: g, i: i });
      });
    }
    var box = $('gb-yz');
    if (!rows.length) { box.innerHTML = '<p class="kh-hint">' + tx({ he: 'No yahrzeits in the next eight days, out of ', en: 'No yahrzeits in the next eight days, out of ', fr: 'Aucun yahrzeit dans les huit prochains jours, sur ', ru: 'В ближайшие восемь дней йорцайтов нет. Имён в списке: ' }) + items.length + tx({ he: ' names in the list.', en: ' names on the list.', fr: ' noms de la liste.', ru: '.' }) + ' <a href="/kelim/kehila/azkarot/">' + tx({ he: 'To the full list', en: 'Full list (Hebrew)', fr: 'La liste complète (en hébreu)', ru: 'Весь список (иврит)' }) + '</a></p>'; return; }
    box.innerHTML = '<ul class="pr-next">' + rows.map(function (r) {
      return '<li><b>' + esc(r.it.name || '') + '</b><span>' + (r.i === 0 ? tx({ he: 'Today', en: 'Today', fr: 'Aujourd\'hui', ru: 'Сегодня' }) : tx({ he: 'Day ', en: '', fr: '', ru: '' }) + (LG === 'ru' ? ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'] : DAYS)[r.g.getUTCDay()]) + ' · ' + r.g.getUTCDate() + '.' + (r.g.getUTCMonth() + 1) + (r.it.fam ? ' · ' + esc(r.it.fam) : '') + '</span></li>';
    }).join('') + '</ul><p class="kh-hint"><a href="/kelim/kehila/azkarot/">' + tx({ he: 'To the family message and the full list', en: 'Message to the family and full list (Hebrew)', fr: 'Message à la famille et liste complète (en hébreu)', ru: 'Сообщение семье и весь список (иврит)' }) + '</a></p>';
  }

  // ---- רשימה לפני שבת ----
  function renderList() {
    var ul = $('gb-list');
    ul.innerHTML = st.items.map(function (it) {
      return '<li class="' + (it.done ? 'done' : '') + '" data-id="' + esc(it.id) + '"><input type="checkbox" ' + (it.done ? 'checked' : '') + ' aria-label="' + tx({ he: 'Done', en: 'Done', fr: 'Fait', ru: 'Сделано' }) + '"><span>' + esc(it.t) + '</span><button type="button" aria-label="' + tx({ he: 'Delete', en: 'Delete', fr: 'Supprimer', ru: 'Удалить' }) + '">✕</button></li>';
    }).join('') || '<li><span>' + tx({ he: 'The list is empty. Add a task below.', en: 'The list is empty. Add a task below.', fr: 'La liste est vide. Ajoutez une tâche ci-dessous.', ru: 'Список пуст. Добавьте задачу ниже.' }) + '</span></li>';
    var open = st.items.filter(function (i) { return !i.done; });
    var txt = tx({ he: 'Before-Shabbat checklist', en: 'Before-Shabbat checklist', fr: 'Liste avant Chabbat', ru: 'Список дел перед шаббатом' }) + (weeks[0] && !weeks[0].chag ? tx({ he: ' Parashat ', en: ', Parashat ', fr: ', parachat ', ru: ', глава ' }) + weeks[0].name : '') + ':\n' +
      st.items.map(function (i) { return (i.done ? '✅ ' : '▫️ ') + i.t; }).join('\n') + '\n\n' + tx({ he: 'The gabbai page', en: 'Gabbai page', fr: 'La page du gabbaï', ru: 'Страница габая' }) + ': https://hakelim.com/kelim/kehila/' + (LG === 'he' ? '' : LG + '/') + 'gabai/?utm_source=share';
    $('gb-wa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    return open.length;
  }
  $('gb-list').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-id]'); if (!li) return;
    var id = li.getAttribute('data-id');
    if (e.target.tagName === 'BUTTON') { st.items = st.items.filter(function (i) { return i.id !== id; }); used('delete'); }
    else if (e.target.tagName === 'INPUT') { st.items.forEach(function (i) { if (i.id === id) i.done = e.target.checked; }); used('check'); }
    else return;
    save(); renderList();
  });
  $('gb-add').addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('gb-new').value.trim(); if (!v) return;
    st.items.push({ id: 'u' + Date.now(), t: v, done: false }); $('gb-new').value = ''; save(); renderList(); used('add');
  });
  $('gb-reset').addEventListener('click', function () { st.items.forEach(function (i) { i.done = false; }); save(); renderList(); used('reset'); });
  $('gb-wa').addEventListener('click', function () { used('share'); });

  // ---- תזכורת באפליקציה ----
  function push() {
    var A = window.HakelimApp; if (!A || !A.setEvents) return;
    var ev = [];
    if (st.on) weeks.forEach(function (w) {
      var d = new Date(w.greg.getTime()); d.setDate(d.getDate() - (6 - st.day));
      ev.push({ date: iso(d), title: tx({ he: 'Gabbai: ', en: 'Gabbai: ', fr: 'Gabbaï : ', ru: 'Габай: ' }) + (w.chag ? tx({ he: 'Shabbat ', en: 'Shabbat ', fr: 'Chabbat ', ru: 'Шаббат: ' }) : tx({ he: 'Shabbat Parashat ', en: 'Shabbat Parashat ', fr: 'Chabbat parachat ', ru: 'Шаббат, глава ' })) + w.name + (w.sp.length ? ' – ' + w.sp[0].t : ''), text: w.sp.map(function (x) { return x.t + '. '; }).join('') + (w.rc ? tx({ he: 'Shabbat Mevarchim. ', en: 'Shabbat Mevarchim. ', fr: 'Chabbat Mevarkhim. ', ru: 'Шаббат мевархим. ' }) : '') + tx({ he: 'Check yahrzeits, aliyot and Mi Sheberach before Shabbat.', en: 'Check yahrzeits, aliyot and Mi Sheberach before Shabbat.', fr: 'Vérifier les yahrzeits, les montées et le Mi Chébérakh avant Chabbat.', ru: 'Проверить йорцайты, алиёт и Ми ше-берах перед шаббатом.' }) });
    });
    try { A.setEvents(JSON.stringify(ev)); A.setReminder(!!st.on, st.h, st.m); } catch (e) {}
  }
  function initRem() {
    var box = $('gb-rem'), A = window.HakelimApp; if (!box || !A || !A.setEvents) return;
    box.hidden = false;
    var on = $('gb-rem-on'), tm = $('gb-rem-time'), dy = $('gb-rem-day');
    on.checked = !!st.on; tm.value = ('0' + st.h).slice(-2) + ':' + ('0' + st.m).slice(-2); dy.value = String(st.day);
    function ch() { var p = (tm.value || '10:00').split(':'); st.on = on.checked; st.h = +p[0] || 0; st.m = +p[1] || 0; st.day = +dy.value; save(); push(); used('reminder'); }
    on.addEventListener('change', ch); tm.addEventListener('change', ch); dy.addEventListener('change', ch);
    push();
  }

  try { renderShabat(); } catch (e) {}
  try { renderYz(); } catch (e) {}
  renderList(); initRem();
})();
