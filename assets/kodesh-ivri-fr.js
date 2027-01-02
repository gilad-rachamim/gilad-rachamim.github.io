// Français pour le calendrier hébraïque (/kodesh/luach-ivri/fr/ et fr/holidays/) : mots et format des dates seulement ;
// tous les calculs restent dans assets/kodesh-ivri.js (hebcal). Par défaut : diaspora (Paris), la semaine commence le lundi.
// Chargé avant kodesh-ivri.js dans le navigateur, et en node par tools/ivri_fr.js.
(function (root) {
  'use strict';
  var GM = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var GS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var HMN = { 1: 'Nissan', 2: 'Iyar', 3: 'Sivan', 4: 'Tamouz', 5: 'Av', 6: 'Eloul', 7: 'Tichri', 8: '‘Hechvan', 9: 'Kislev', 10: 'Tévet', 11: 'Chevat', 12: 'Adar', 13: 'Adar II' };
  var RC = { 'Cheshvan': '‘Hechvan', 'Kislev': 'Kislev', 'Tevet': 'Tévet', "Sh'vat": 'Chevat', 'Adar': 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II', 'Nisan': 'Nissan', 'Iyyar': 'Iyar', 'Sivan': 'Sivan', 'Tamuz': 'Tamouz', 'Av': 'Av', 'Elul': 'Eloul', 'Tishrei': 'Tichri' };
  // [court pour la case du calendrier, complet pour la liste]
  var NAMES = {
    'Erev Rosh Hashana': ['Veille de Roch Hachana', 'Veille de Roch Hachana (nouvel an juif)'],
    'Tzom Gedaliah': ['Jeûne de Guedalia', 'Jeûne de Guedalia'],
    'Shabbat Shuva': ['Chabbat Chouva', 'Chabbat Chouva'],
    'Erev Yom Kippur': ['Veille de Kippour', 'Veille de Yom Kippour'],
    'Yom Kippur': ['Yom Kippour', 'Yom Kippour (jour du Grand Pardon)'],
    'Erev Sukkot': ['Veille de Souccot', 'Veille de Souccot'],
    'Yitzhak Rabin Memorial Day': ['Souvenir Rabin', 'Jour du souvenir d’Itshak Rabin'],
    'Swords of Iron War Memorial Day': ['Souvenir « Glaives de fer »', 'Jour du souvenir de la guerre « Glaives de fer »'],
    'Ben-Gurion Day': ['Journée Ben Gourion', 'Journée Ben Gourion'],
    'Herzl Day': ['Journée Herzl', 'Journée Herzl'],
    'Jabotinsky Day': ['Journée Jabotinsky', 'Journée Jabotinsky'],
    'Hebrew Language Day': ['Langue hébraïque', 'Journée de la langue hébraïque'],
    'Yom HaAliyah School Observance': ['Yom HaAliya (écoles)', 'Yom HaAliya dans les écoles'],
    'Chag HaBanot': ['Fête des filles', '‘Hag HaBanot (fête des filles)'],
    'Rosh Hashana LaBehemot': ['Nouvel an des bêtes', 'Roch Hachana des animaux (dîme)'],
    'Sigd': ['Sigd', 'Sigd'],
    "Asara B'Tevet": ['10 Tévet', 'Jeûne du 10 Tévet'],
    'Shabbat Shirah': ['Chabbat Chira', 'Chabbat Chira'],
    'Tu BiShvat': ['Tou Bichvat', 'Tou Bichvat, nouvel an des arbres'],
    'Shabbat Shekalim': ['Chabbat Chekalim', 'Chabbat Chekalim'],
    'Family Day': ['Jour de la famille', 'Jour de la famille (Israël)'],
    'Shabbat Zachor': ['Chabbat Zakhor', 'Chabbat Zakhor'],
    "Ta'anit Esther": ['Jeûne d’Esther', 'Jeûne d’Esther'],
    'Erev Purim': ['Veille de Pourim', 'Veille de Pourim'],
    'Purim': ['Pourim', 'Pourim'],
    'Purim Katan': ['Pourim Katan', 'Pourim Katan'],
    'Shushan Purim': ['Chouchan Pourim', 'Chouchan Pourim (Pourim à Jérusalem)'],
    'Shushan Purim Katan': ['Chouchan Pourim Katan', 'Chouchan Pourim Katan'],
    'Shabbat Parah': ['Chabbat Para', 'Chabbat Para'],
    'Shabbat HaChodesh': ['Chabbat Ha’hodech', 'Chabbat Ha’hodech'],
    'Shabbat HaGadol': ['Chabbat Hagadol', 'Chabbat Hagadol'],
    'Yom HaAliyah': ['Yom HaAliya', 'Yom HaAliya (journée de l’alya)'],
    "Ta'anit Bechorot": ['Jeûne des premiers-nés', 'Jeûne des premiers-nés'],
    'Erev Pesach': ['Veille de Pessah', 'Veille de Pessah (soir du Séder)'],
    'Yom HaShoah': ['Yom HaShoah', 'Yom HaShoah (souvenir de la Shoah)'],
    'Yom HaZikaron': ['Yom HaZikaron', 'Yom HaZikaron (jour du souvenir en Israël)'],
    "Yom HaAtzma'ut": ['Yom Haatsmaout', 'Yom Haatsmaout (indépendance d’Israël)'],
    'Pesach Sheni': ['Pessah Chéni', 'Pessah Chéni'],
    'Lag BaOmer': ['Lag Baomer', 'Lag Baomer'],
    'Yom Yerushalayim': ['Jour de Jérusalem', 'Yom Yerouchalayim (jour de Jérusalem)'],
    'Erev Shavuot': ['Veille de Chavouot', 'Veille de Chavouot'],
    'Tzom Tammuz': ['17 Tamouz', 'Jeûne du 17 Tamouz'],
    'Shabbat Chazon': ['Chabbat ‘Hazon', 'Chabbat ‘Hazon'],
    "Erev Tish'a B'Av": ['Veille du 9 Av', 'Veille de Ticha Béav'],
    "Tish'a B'Av": ['Ticha Béav', 'Ticha Béav (jeûne du 9 Av)'],
    'Shabbat Nachamu': ['Chabbat Na’hamou', 'Chabbat Na’hamou'],
    "Tu B'Av": ['Tou Béav', 'Tou Béav'],
    'Leil Selichot': ['Seli’hot', 'Premières Seli’hot (usage ashkénaze), samedi soir']
  };
  // noms des parachiot (mêmes orthographes que assets/shabbat-en.js, FR_NAMES)
  var PARSHA = {
    'Bereshit': 'Béréchit', 'Noach': 'Noa’h', 'Lech-Lecha': 'Lekh Lekha', 'Vayera': 'Vayéra', 'Chayei Sara': '‘Hayé Sarah', 'Toldot': 'Toledot', 'Vayetzei': 'Vayétsé', 'Vayishlach': 'Vayichla’h', 'Vayeshev': 'Vayéchev', 'Miketz': 'Mikets', 'Vayigash': 'Vayigach', 'Vayechi': 'Vaye’hi',
    'Shemot': 'Chemot', 'Vaera': 'Vaéra', 'Bo': 'Bo', 'Beshalach': 'Béchala’h', 'Yitro': 'Yitro', 'Mishpatim': 'Michpatim', 'Terumah': 'Térouma', 'Tetzaveh': 'Tétsavé', 'Ki Tisa': 'Ki Tissa', 'Vayakhel': 'Vayakhel', 'Pekudei': 'Pékoudé',
    'Vayikra': 'Vayikra', 'Tzav': 'Tsav', 'Shmini': 'Chemini', 'Tazria': 'Tazria', 'Metzora': 'Métsora', 'Achrei Mot': 'A’haré Mot', 'Kedoshim': 'Kédochim', 'Emor': 'Emor', 'Behar': 'Béhar', 'Bechukotai': 'Bé’houkotaï',
    'Bamidbar': 'Bamidbar', 'Nasso': 'Nasso', "Beha'alotcha": 'Béhaalotékha', "Sh'lach": 'Chéla’h Lékha', 'Korach': 'Kora’h', 'Chukat': '‘Houkat', 'Balak': 'Balak', 'Pinchas': 'Pin’has', 'Matot': 'Matot', 'Masei': 'Massé',
    'Devarim': 'Devarim', 'Vaetchanan': 'Vaét’hanane', 'Eikev': 'Ekev', "Re'eh": 'Réé', 'Shoftim': 'Choftim', 'Ki Teitzei': 'Ki Tétsé', 'Ki Tavo': 'Ki Tavo', 'Nitzavim': 'Nitsavim', 'Vayeilech': 'Vayélekh', "Ha'azinu": 'Haazinou', 'Vezot Haberakhah': 'Vezot Haberakha'
  };
  // clé = la chaîne hébraïque de kodesh-ivri.js
  var T = {
    'שבת פרשת ': 'Chabbat, paracha ',
    'אין בחודש הזה חגים או מועדים מיוחדים.': 'Pas de fête ni de jour particulier ce mois-ci.',
    'פרשת השבוע: ': 'Paracha de la semaine : ',
    'התאריך העברי מתחיל כבר בערב שלפני, עם השקיעה.': 'La date hébraïque commence la veille au soir, au coucher du soleil.',
    'ערב החג:': 'La fête commence le soir :', 'הצום נכנס בערב': 'Le jeûne commence le soir :', 'נר ראשון: בערב': 'Première bougie le soir :', 'ליל הסדר: בערב': 'Soir du Séder :',
    'נדחה ביום': 'décalé d’un jour', 'השנה המועד הוזז ביום, בגלל השבת': 'cette année la date est décalée d’un jour à cause de Chabbat',
    'חג או מועד': 'Fête', 'תאריך לועזי': 'Date', 'שבתון': 'chômé', 'יום טוב': 'Yom Tov',
    ' (אחרי השקיעה: כבר ': ' (après le coucher du soleil, nous sommes déjà le ',
    'חגים ומועדים: ': 'Fêtes et jours particuliers : ', '<b>היום:</b> ': '<b>Aujourd’hui :</b> ',
    'עכשיו': 'En cours',
    'ראש השנה': 'Roch Hachana (nouvel an juif)', 'צום גדליה': 'Jeûne de Guedalia', 'יום הכיפורים': 'Yom Kippour (Grand Pardon)',
    'סוכות': 'Souccot', 'חול המועד סוכות': '‘Hol Hamoed Souccot', 'שמחת תורה ושמיני עצרת': 'Sim’hat Torah et Chemini Atséret',
    'חנוכה': 'Hanoucca', 'צום עשרה בטבת': 'Jeûne du 10 Tévet', 'ט״ו בשבט': 'Tou Bichvat', 'פורים קטן': 'Pourim Katan',
    'תענית אסתר': 'Jeûne d’Esther', 'פורים': 'Pourim', 'שושן פורים (פורים בירושלים)': 'Chouchan Pourim (Pourim à Jérusalem)',
    'פסח': 'Pessah', 'חול המועד פסח': '‘Hol Hamoed Pessah', 'שביעי של פסח': 'Septième jour de Pessah',
    'יום הזיכרון לשואה ולגבורה': 'Yom HaShoah (souvenir de la Shoah)', 'יום הזיכרון לחללי מערכות ישראל': 'Yom HaZikaron (jour du souvenir en Israël)',
    'יום העצמאות': 'Yom Haatsmaout (indépendance d’Israël)', 'ל״ג בעומר': 'Lag Baomer', 'יום ירושלים': 'Jour de Jérusalem', 'שבועות': 'Chavouot',
    'שמיני עצרת': 'Chemini Atséret', 'שמחת תורה': 'Sim’hat Torah', 'שביעי ואחרון של פסח': 'Derniers jours de Pessah',
    'צום י״ז בתמוז': 'Jeûne du 17 Tamouz', 'תשעה באב': 'Ticha Béav (jeûne du 9 Av)', 'ט״ו באב': 'Tou Béav'
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mon(m, leap) { return m === 12 && leap ? 'Adar I' : HMN[m]; }
  function day(n) { return n === 1 ? '1er' : String(n); }
  function ord(n) { return n === 1 ? '1er' : n + 'e'; }
  function greg(d) { return day(d.getDate()) + ' ' + GM[d.getMonth()] + ' ' + d.getFullYear(); }
  function dm(d) { return day(d.getDate()) + ' ' + GS[d.getMonth()]; }
  function plur(n, w) { return n + ' ' + w + (n > 1 ? 's' : ''); }
  var L = {
    lang: 'fr', colon: '\u00a0: ', wdSep: ' ', ws: 1, dia: true, GM: GM.map(cap), WD: WD, COL: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'], PARSHA: PARSHA, T: T,
    place: function (dia) {
      return dia ? { slug: 'paris', name: 'Paris', loc: 'à Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' }
        : { slug: 'yerushalaim', name: 'Jérusalem', loc: 'à Jérusalem', lat: 31.778, lon: 35.235, tz: 'Asia/Jerusalem' };
    },
    cap: cap,
    mon: mon,
    heb: function (d, m, leap, y, noYear) { return day(d) + ' ' + mon(m, leap) + (noYear ? '' : ' ' + y); },
    hspan: function (a, b, m, leap) { return day(a) + '–' + b + ' ' + mon(m, leap); },
    greg: greg,
    dm: dm,
    dmy: function (d) { return dm(d) + ' ' + d.getFullYear(); },
    dspan: function (a, b) { return day(a.getDate()) + '–' + b.getDate() + ' ' + GS[b.getMonth()] + ' ' + b.getFullYear(); },
    inDays: function (n) { return n === 1 ? 'Demain' : 'Dans ' + plur(n, 'jour'); },
    label: function (ds, moved, kind, ilc) {
      var m, n, nm, mv = moved ? ' (décalé)' : '';
      if ((m = /^Chanukah: (\d) Candles?$/.exec(ds))) {
        n = +m[1];
        return n === 1 ? { kind: 'holiday', short: 'Veille de Hanoucca', txt: 'Veille de Hanoucca : ce soir on allume la première bougie' }
          : { kind: 'holiday', short: 'Hanoucca, ' + ord(n - 1) + ' jour', txt: 'Hanoucca, ' + ord(n - 1) + ' jour : ce soir, ' + n + ' bougies' };
      }
      if (ds === 'Chanukah: 8th Day') return { kind: 'holiday', short: 'Hanoucca, 8e jour', txt: 'Hanoucca, 8e jour (Zot Hanoucca)' };
      if (/^Rosh Hashana \d+$/.test(ds)) return { kind: 'chag', short: 'Roch Hachana', txt: 'Roch Hachana, 1er jour' };
      if (ds === 'Rosh Hashana II') return { kind: 'chag', short: 'Roch Hachana', txt: 'Roch Hachana, 2e jour' };
      if (ds === 'Sukkot I') return { kind: 'chag', short: 'Souccot', txt: 'Souccot, 1er jour' };
      if (ds === 'Sukkot II') return { kind: 'chag', short: 'Souccot', txt: 'Souccot, 2e jour' };
      if (ds === 'Shmini Atzeret') return ilc ? { kind: 'chag', short: 'Sim’hat Torah', txt: 'Chemini Atséret et Sim’hat Torah' } : { kind: 'chag', short: 'Chemini Atséret', txt: 'Chemini Atséret' };
      if (ds === 'Simchat Torah') return { kind: 'chag', short: 'Sim’hat Torah', txt: 'Sim’hat Torah' };
      if (ds === 'Pesach I') return { kind: 'chag', short: 'Pessah', txt: 'Pessah, 1er jour' };
      if (ds === 'Pesach II') return { kind: 'chag', short: 'Pessah', txt: 'Pessah, 2e jour' };
      if (ds === 'Pesach VII') return { kind: 'chag', short: '7e jour de Pessah', txt: 'Septième jour de Pessah' };
      if (ds === 'Pesach VIII') return { kind: 'chag', short: '8e jour de Pessah', txt: 'Huitième jour de Pessah' };
      if (ds === 'Shavuot') return { kind: 'chag', short: 'Chavouot', txt: 'Chavouot' };
      if (ds === 'Shavuot I') return { kind: 'chag', short: 'Chavouot', txt: 'Chavouot, 1er jour' };
      if (ds === 'Shavuot II') return { kind: 'chag', short: 'Chavouot', txt: 'Chavouot, 2e jour' };
      if (/Hoshana Raba/.test(ds)) return { kind: 'moed', short: 'Hochaana Rabba', txt: 'Hochaana Rabba (‘Hol Hamoed Souccot)' };
      if ((m = /^(Sukkot|Pesach) .*CH''M/.exec(ds))) return { kind: 'moed', short: '‘Hol Hamoed', txt: '‘Hol Hamoed ' + (m[1] === 'Pesach' ? 'Pessah' : 'Souccot') + ' (jours intermédiaires)' };
      if ((m = /^Rosh Chodesh (.+)$/.exec(ds))) return { kind: 'rc', short: 'Roch Hodech', txt: 'Roch Hodech ' + (RC[m[1]] || m[1]) + ' (nouveau mois)' };
      nm = NAMES[ds];
      return nm ? { kind: kind, short: nm[0], txt: nm[1] + mv } : { kind: kind, short: ds, txt: ds + mv };
    },
    yearLabel: function (mode) { return mode === 'h' ? 'Année hébraïque' : 'Année'; },
    yearMsg: function (mode, a, b) { return (mode === 'h' ? 'Année hébraïque de ' : 'Année de ') + a + ' à ' + b + '.'; },
    hagH: function (name, yrs, first) { return 'Fêtes juives ' + name + ' : ' + yrs + (first ? ' (diaspora)' : ''); },
    printTitle: 'Calendrier hébraïque ', printFoot: 'hakelim.com/kodesh/luach-ivri/fr'
  };
  // mots du convertisseur de dates (assets/kodesh-taarich-l.js)
  L.TI = {
    CITY: { 'paris': ['Paris', 'à Paris'], 'yerushalaim': ['Jérusalem', 'à Jérusalem'], 'tel-aviv': ['Tel-Aviv', 'à Tel-Aviv'], 'haifa': ['Haïfa', 'à Haïfa'], 'beer-sheva': ['Beer-Chéva', 'à Beer-Chéva'], 'netanya': ['Netanya', 'à Netanya'], 'ashdod': ['Ashdod', 'à Ashdod'], 'tveria': ['Tibériade', 'à Tibériade'], 'tzfat': ['Safed', 'à Safed'], 'kiryat-shmona': ['Kiryat Shmona', 'à Kiryat Shmona'], 'eilat': ['Eilat', 'à Eilat'] },
    here: 'là où vous êtes',
    at: function (time, city) { return ' (' + time + ' ' + city + ')'; },
    shabbat: 'Chabbat',
    kStat: function (wd, g) { return 'Date hébraïque : ' + wd + ' ' + g; },
    kToday: function (wd, g) { return 'Aujourd’hui, ' + wd + ' ' + g; },
    subTom: function (where, h) { return 'Après le coucher du soleil' + where + ' commence le ' + h + '.'; },
    kNow: function (where) { return 'Maintenant, après le coucher du soleil' + where; },
    subNow: function (wdNext, wd, dm, h) { return 'La soirée qui ouvre le ' + wdNext + ' a commencé : la date hébraïque a changé au coucher du soleil. Aujourd’hui, ' + wd + ' ' + dm + ', jusqu’au coucher du soleil, c’était le ' + h + '.'; },
    txtToday: function (after) { return after ? 'Date hébraïque en ce moment (après le coucher du soleil)' : 'Date hébraïque d’aujourd’hui'; },
    txtUrl: 'Date hébraïque et convertisseur',
    thDay: 'Jour', thHeb: 'Date hébraïque', todayP: 'Aujourd’hui, ', tomP: 'Demain, ',
    range: function (a, b) { return 'Le convertisseur accepte les dates de ' + a + ' à ' + b + '.'; },
    afterK: ', après le coucher du soleil', afterT: 'après le coucher du soleil',
    afterNote: function (wd) { return 'Après le coucher du soleil, le jour hébraïque suivant a déjà commencé : c’est donc la date du ' + wd + '.'; },
    julian: 'Attention : avant 1582, l’Europe utilisait le calendrier julien. Ce convertisseur utilise le calendrier grégorien actuel.',
    errYear: function (a, b) { return 'Saisissez une année hébraïque de ' + a + ' à ' + b + ', en chiffres (par exemple 5787) ou en lettres hébraïques (תשפ״ז).'; },
    errAdar2: function (y) { return 'L’année ' + y + ' n’a pas d’Adar II : c’est une année ordinaire avec un seul Adar.'; },
    err30: function (m, y) { return 'Le mois de ' + m + ' ' + y + ' n’a que 29 jours.'; },
    eve: function (wd, dm) { return 'La date hébraïque commence la veille au soir : ' + wd + ' ' + dm + ', au coucher du soleil.'; },
    bmRange: 'Le calcul fonctionne pour les naissances à partir de 1900, et jusqu’à 14 ans avant 2099.',
    ex: function (girl, d) { return 'Exemple : ' + (girl ? 'une fille née' : 'un garçon né') + ' le ' + d + '.'; },
    hBirth: 'Anniversaire hébraïque',
    afterBirth: ', après le coucher du soleil (donc la date hébraïque du lendemain)',
    what: function (girl) { return girl ? 'Bat-mitsva (12 ans)' : 'Bar-mitsva (13 ans)'; },
    oblig: function (wd, dm) { return 'L’obligation des mitsvot commence la veille à la tombée de la nuit : ' + wd + ' ' + dm + '.'; },
    satSame: function (sh) { return 'Ce jour est un Chabbat : ' + sh + '.'; },
    satNext: function (sh, d) { return 'Le Chabbat suivant : ' + sh + ', ' + d + '.'; },
    satAfterT: 'Le Chabbat suivant',
    hList: 'Anniversaires hébraïques des prochaines années', thAge: 'Âge', thG: 'Date',
    n30adar: 'La naissance a eu lieu le 30 Adar I, et une année ordinaire n’a pas ce jour. Selon le calcul courant la date passe au 1er Nissan, mais il existe plusieurs avis : demandez à votre rav.',
    n30: function (m) { return 'Cette année le mois de ' + m + ' n’a pas de 30e jour : la date passe au 1er du mois suivant.'; },
    nAdarToLeap: 'La naissance a eu lieu en Adar d’une année ordinaire. Dans une année embolismique, la date tombe en Adar II.',
    nAdar1: 'La naissance a eu lieu en Adar I. Une année ordinaire n’a qu’un Adar, et la date y tombe.',
    nAdar2: 'La naissance a eu lieu en Adar II. Une année ordinaire n’a qu’un Adar, et la date y tombe.',
    yzH: 'Date hébraïque du décès', yzList: 'Azkara des prochaines années', yzNext: 'Prochaine azkara',
    yzEve: function (wd, dm) { return 'commence la veille au soir : ' + wd + ' ' + dm; },
    M: { gps: 'Selon ma position', noGeo: 'Cet appareil ne partage pas sa position.', locating: 'Localisation…',
      found: 'Position trouvée.', geoFail: 'Position non reçue. Autorisez la localisation dans le navigateur.',
      pickG: 'Choisissez une date.', shareG: 'Convertir une date en date hébraïque : ', leap: ', année embolismique',
      yearErr: 'Saisissez l’année hébraïque en chiffres (5787) ou en lettres hébraïques (תשפ״ז).', shareH: 'Convertir une date hébraïque en date civile : ',
      shareB: 'Anniversaire hébraïque et date de bar-mitsva : ', shareBdef: 'Anniversaire hébraïque, bar-mitsva et bat-mitsva : ',
      shareY: 'Calcul de l’azkara : ', copied: 'Copié ✓' }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.KODESH_IVRI_L = L;
})(this);
