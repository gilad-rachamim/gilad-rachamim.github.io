// SPDX-License-Identifier: GPL-3.0-or-later
/* Shabbat times for the USA (/kodesh/shabat/en/): candle lighting, Havdalah, Rabbeinu Tam, Yom Tov.
   זמני שבת לארה"ב. החישוב: hebcal-core (שקיעה, צאת הכוכבים 8.5°), הכל בדפדפן.
   אותו קוד רץ גם ב-node (tools/shabbat_en.js) כדי לכתוב לוח קבוע בתוך הדף לגוגל. */
(function (root) {
  'use strict';
  // [slug, city, state, lat, lon, time zone]. ערים מסומנות * נלקחו מרשימת הערים של hebcal-core; השאר מרכז העיר.
  var CITIES = [
    ['new-york', 'New York', 'NY', 40.71427, -74.00597, 'America/New_York'], // *
    ['brooklyn', 'Brooklyn', 'NY', 40.6782, -73.9442, 'America/New_York'],
    ['queens', 'Queens', 'NY', 40.7282, -73.7949, 'America/New_York'],
    ['monsey', 'Monsey', 'NY', 41.1112, -74.0685, 'America/New_York'],
    ['five-towns', 'Five Towns (Lawrence)', 'NY', 40.6157, -73.7296, 'America/New_York'],
    ['buffalo', 'Buffalo', 'NY', 42.88645, -78.87837, 'America/New_York'], // *
    ['rochester', 'Rochester', 'NY', 43.1566, -77.6088, 'America/New_York'],
    ['albany', 'Albany', 'NY', 42.6526, -73.7562, 'America/New_York'],
    ['lakewood', 'Lakewood', 'NJ', 40.0821, -74.2097, 'America/New_York'],
    ['teaneck', 'Teaneck', 'NJ', 40.8976, -74.016, 'America/New_York'],
    ['passaic', 'Passaic', 'NJ', 40.8568, -74.1285, 'America/New_York'],
    ['los-angeles', 'Los Angeles', 'CA', 34.05223, -118.24368, 'America/Los_Angeles'], // *
    ['san-francisco', 'San Francisco', 'CA', 37.77493, -122.41942, 'America/Los_Angeles'], // *
    ['oakland', 'Oakland', 'CA', 37.8044, -122.2712, 'America/Los_Angeles'],
    ['san-diego', 'San Diego', 'CA', 32.71533, -117.15726, 'America/Los_Angeles'], // *
    ['sacramento', 'Sacramento', 'CA', 38.5816, -121.4944, 'America/Los_Angeles'],
    ['chicago', 'Chicago', 'IL', 41.85003, -87.65005, 'America/Chicago'], // *
    ['skokie', 'Skokie', 'IL', 42.0324, -87.7416, 'America/Chicago'],
    ['miami', 'Miami', 'FL', 25.77427, -80.19366, 'America/New_York'], // *
    ['miami-beach', 'Miami Beach', 'FL', 25.7907, -80.13, 'America/New_York'],
    ['boca-raton', 'Boca Raton', 'FL', 26.3683, -80.1289, 'America/New_York'],
    ['fort-lauderdale', 'Fort Lauderdale', 'FL', 26.1224, -80.1373, 'America/New_York'],
    ['hollywood-fl', 'Hollywood', 'FL', 26.0112, -80.1495, 'America/New_York'],
    ['orlando', 'Orlando', 'FL', 28.5383, -81.3792, 'America/New_York'],
    ['tampa', 'Tampa', 'FL', 27.9506, -82.4572, 'America/New_York'],
    ['jacksonville', 'Jacksonville', 'FL', 30.3322, -81.6557, 'America/New_York'],
    ['boston', 'Boston', 'MA', 42.35843, -71.05977, 'America/New_York'], // *
    ['providence', 'Providence', 'RI', 41.82399, -71.41283, 'America/New_York'], // *
    ['hartford', 'Hartford', 'CT', 41.7658, -72.6734, 'America/New_York'],
    ['new-haven', 'New Haven', 'CT', 41.3083, -72.9279, 'America/New_York'],
    ['philadelphia', 'Philadelphia', 'PA', 39.95233, -75.16379, 'America/New_York'], // *
    ['pittsburgh', 'Pittsburgh', 'PA', 40.44062, -79.99589, 'America/New_York'], // *
    ['scranton', 'Scranton', 'PA', 41.409, -75.6624, 'America/New_York'],
    ['baltimore', 'Baltimore', 'MD', 39.29038, -76.61219, 'America/New_York'], // *
    ['silver-spring', 'Silver Spring', 'MD', 38.9907, -77.0261, 'America/New_York'],
    ['washington-dc', 'Washington', 'DC', 38.89511, -77.03637, 'America/New_York'], // *
    ['richmond', 'Richmond', 'VA', 37.5407, -77.436, 'America/New_York'],
    ['atlanta', 'Atlanta', 'GA', 33.749, -84.38798, 'America/New_York'], // *
    ['charlotte', 'Charlotte', 'NC', 35.2271, -80.8431, 'America/New_York'],
    ['raleigh', 'Raleigh', 'NC', 35.7796, -78.6382, 'America/New_York'],
    ['cleveland', 'Cleveland', 'OH', 41.4995, -81.69541, 'America/New_York'], // *
    ['cincinnati', 'Cincinnati', 'OH', 39.162, -84.45689, 'America/New_York'], // *
    ['columbus', 'Columbus', 'OH', 39.9612, -82.9988, 'America/New_York'],
    ['detroit', 'Detroit', 'MI', 42.33143, -83.04575, 'America/Detroit'], // *
    ['indianapolis', 'Indianapolis', 'IN', 39.7684, -86.1581, 'America/Indiana/Indianapolis'],
    ['milwaukee', 'Milwaukee', 'WI', 43.0389, -87.9065, 'America/Chicago'],
    ['minneapolis', 'Minneapolis', 'MN', 44.97997, -93.26384, 'America/Chicago'], // *
    ['st-louis', 'St. Louis', 'MO', 38.62727, -90.19789, 'America/Chicago'], // *
    ['kansas-city', 'Kansas City', 'MO', 39.0997, -94.5786, 'America/Chicago'],
    ['omaha', 'Omaha', 'NE', 41.25861, -95.93779, 'America/Chicago'], // *
    ['nashville', 'Nashville', 'TN', 36.1627, -86.7816, 'America/Chicago'],
    ['memphis', 'Memphis', 'TN', 35.1495, -90.049, 'America/Chicago'],
    ['new-orleans', 'New Orleans', 'LA', 29.9511, -90.0715, 'America/Chicago'],
    ['dallas', 'Dallas', 'TX', 32.78306, -96.80667, 'America/Chicago'], // *
    ['houston', 'Houston', 'TX', 29.76328, -95.36327, 'America/Chicago'], // *
    ['austin', 'Austin', 'TX', 30.26715, -97.74306, 'America/Chicago'], // *
    ['san-antonio', 'San Antonio', 'TX', 29.4241, -98.4936, 'America/Chicago'],
    ['denver', 'Denver', 'CO', 39.73915, -104.9847, 'America/Denver'], // *
    ['salt-lake-city', 'Salt Lake City', 'UT', 40.7608, -111.891, 'America/Denver'],
    ['albuquerque', 'Albuquerque', 'NM', 35.0844, -106.6504, 'America/Denver'],
    ['phoenix', 'Phoenix', 'AZ', 33.44838, -112.07404, 'America/Phoenix'], // *
    ['tucson', 'Tucson', 'AZ', 32.2226, -110.9747, 'America/Phoenix'],
    ['las-vegas', 'Las Vegas', 'NV', 36.17497, -115.13722, 'America/Los_Angeles'], // *
    ['seattle', 'Seattle', 'WA', 47.60621, -122.33207, 'America/Los_Angeles'], // *
    ['portland', 'Portland', 'OR', 45.52345, -122.67621, 'America/Los_Angeles'], // *
    ['anchorage', 'Anchorage', 'AK', 61.2181, -149.9003, 'America/Anchorage'],
    ['honolulu', 'Honolulu', 'HI', 21.3069, -157.8583, 'Pacific/Honolulu']
  ];

  // ---- צרפתית (/kodesh/shabat/fr/, /kodesh/zmanim/fr/), לפי <html lang> ----
  var LANG = (typeof document !== 'undefined' && document.documentElement && (document.documentElement.getAttribute('lang') || '').slice(0, 2)) || 'en';
  // [slug, city, country, lat, lon, time zone, דקות לפני השקיעה, לוח ארץ ישראל]
  // ערי ישראל: מיקום ודקות כמו ב-assets/kodesh-shabat.js (ירושלים 40, חיפה 30, השאר 20). צרפת, בלגיה ושווייץ: 18.
  var CITIES_FR = [
    ['paris', 'Paris', 'France', 48.8566, 2.3522, 'Europe/Paris', 18],
    ['sarcelles', 'Sarcelles', 'France', 48.9973, 2.3785, 'Europe/Paris', 18],
    ['creteil', 'Créteil', 'France', 48.7904, 2.4556, 'Europe/Paris', 18],
    ['boulogne', 'Boulogne-Billancourt', 'France', 48.8397, 2.2399, 'Europe/Paris', 18],
    ['neuilly', 'Neuilly-sur-Seine', 'France', 48.8848, 2.2696, 'Europe/Paris', 18],
    ['saint-mande', 'Saint-Mandé', 'France', 48.8422, 2.4183, 'Europe/Paris', 18],
    ['marseille', 'Marseille', 'France', 43.2965, 5.3698, 'Europe/Paris', 18],
    ['lyon', 'Lyon', 'France', 45.764, 4.8357, 'Europe/Paris', 18],
    ['villeurbanne', 'Villeurbanne', 'France', 45.7719, 4.8902, 'Europe/Paris', 18],
    ['strasbourg', 'Strasbourg', 'France', 48.5734, 7.7521, 'Europe/Paris', 18],
    ['nice', 'Nice', 'France', 43.7102, 7.262, 'Europe/Paris', 18],
    ['cannes', 'Cannes', 'France', 43.5528, 7.0174, 'Europe/Paris', 18],
    ['toulouse', 'Toulouse', 'France', 43.6047, 1.4442, 'Europe/Paris', 18],
    ['montpellier', 'Montpellier', 'France', 43.6108, 3.8767, 'Europe/Paris', 18],
    ['aix-en-provence', 'Aix-en-Provence', 'France', 43.5297, 5.4474, 'Europe/Paris', 18],
    ['bordeaux', 'Bordeaux', 'France', 44.8378, -0.5792, 'Europe/Paris', 18],
    ['grenoble', 'Grenoble', 'France', 45.1885, 5.7245, 'Europe/Paris', 18],
    ['nantes', 'Nantes', 'France', 47.2184, -1.5536, 'Europe/Paris', 18],
    ['lille', 'Lille', 'France', 50.6292, 3.0573, 'Europe/Paris', 18],
    ['metz', 'Metz', 'France', 49.1193, 6.1757, 'Europe/Paris', 18],
    ['nancy', 'Nancy', 'France', 48.6921, 6.1844, 'Europe/Paris', 18],
    ['bruxelles', 'Bruxelles', 'Belgique', 50.8503, 4.3517, 'Europe/Brussels', 18],
    ['anvers', 'Anvers', 'Belgique', 51.2194, 4.4025, 'Europe/Brussels', 18],
    ['geneve', 'Genève', 'Suisse', 46.2044, 6.1432, 'Europe/Zurich', 18],
    ['jerusalem', 'Jérusalem', 'Israël', 31.778, 35.235, 'Asia/Jerusalem', 40, true],
    ['netanya', 'Netanya', 'Israël', 32.32, 34.85, 'Asia/Jerusalem', 20, true],
    ['ashdod', 'Ashdod', 'Israël', 31.8, 34.65, 'Asia/Jerusalem', 20, true],
    ['raanana', 'Raanana', 'Israël', 32.18, 34.87, 'Asia/Jerusalem', 20, true],
    ['tel-aviv', 'Tel Aviv', 'Israël', 32.08, 34.78, 'Asia/Jerusalem', 20, true],
    ['ashkelon', 'Ashkelon', 'Israël', 31.67, 34.57, 'Asia/Jerusalem', 20, true],
    ['eilat', 'Eilat', 'Israël', 29.557, 34.952, 'Asia/Jerusalem', 20, true],
    ['haifa', 'Haïfa', 'Israël', 32.79, 34.99, 'Asia/Jerusalem', 30, true]
  ];
  // שמות פרשות וחגים בצרפתית (ל-hebcal אין locale צרפתי); המפתח הוא השם האנגלי של hebcal
  var FR_NAMES = {
    'Bereshit': 'Béréchit', 'Noach': 'Noa’h', 'Lech-Lecha': 'Lekh Lekha', 'Vayera': 'Vayéra', 'Chayei Sara': '‘Hayé Sarah', 'Toldot': 'Toledot', 'Vayetzei': 'Vayétsé', 'Vayishlach': 'Vayichla’h', 'Vayeshev': 'Vayéchev', 'Miketz': 'Mikets', 'Vayigash': 'Vayigach', 'Vayechi': 'Vaye’hi',
    'Shemot': 'Chemot', 'Vaera': 'Vaéra', 'Bo': 'Bo', 'Beshalach': 'Béchala’h', 'Yitro': 'Yitro', 'Mishpatim': 'Michpatim', 'Terumah': 'Térouma', 'Tetzaveh': 'Tétsavé', 'Ki Tisa': 'Ki Tissa', 'Vayakhel': 'Vayakhel', 'Pekudei': 'Pékoudé',
    'Vayikra': 'Vayikra', 'Tzav': 'Tsav', 'Shmini': 'Chemini', 'Tazria': 'Tazria', 'Metzora': 'Métsora', 'Achrei Mot': 'A’haré Mot', 'Kedoshim': 'Kédochim', 'Emor': 'Emor', 'Behar': 'Béhar', 'Bechukotai': 'Bé’houkotaï',
    'Bamidbar': 'Bamidbar', 'Nasso': 'Nasso', "Beha'alotcha": 'Béhaalotékha', "Sh'lach": 'Chéla’h Lékha', 'Korach': 'Kora’h', 'Chukat': '‘Houkat', 'Balak': 'Balak', 'Pinchas': 'Pin’has', 'Matot': 'Matot', 'Masei': 'Massé',
    'Devarim': 'Devarim', 'Vaetchanan': 'Vaét’hanane', 'Eikev': 'Ekev', "Re'eh": 'Réé', 'Shoftim': 'Choftim', 'Ki Teitzei': 'Ki Tétsé', 'Ki Tavo': 'Ki Tavo', 'Nitzavim': 'Nitsavim', 'Vayeilech': 'Vayélekh', "Ha'azinu": 'Haazinou',
    'Rosh Hashana': 'Roch Hachana', 'Yom Kippur': 'Yom Kippour', 'Sukkot': 'Souccot', 'Shmini Atzeret': 'Chémini Atséret', 'Simchat Torah': 'Sim’hat Torah', 'Pesach': 'Pessah', 'Shavuot': 'Chavouot'
  };
  function frParsha(desc) {
    var n = desc.replace(/^Parashat /, '');
    if (FR_NAMES[n]) return 'Paracha ' + FR_NAMES[n];
    return 'Paracha ' + n.split('-').map(function (x) { return FR_NAMES[x] || x; }).join('-');
  }

  var CITIES_ES = [
    ['mexico-city', 'Ciudad de México', 'México', 19.4326, -99.1332, 'America/Mexico_City', 18],
    ['buenos-aires', 'Buenos Aires', 'Argentina', -34.6037, -58.3816, 'America/Argentina/Buenos_Aires', 18],
    ['santiago', 'Santiago', 'Chile', -33.4489, -70.6693, 'America/Santiago', 18],
    ['montevideo', 'Montevideo', 'Uruguay', -34.9011, -56.1645, 'America/Montevideo', 18],
    ['sao-paulo', 'São Paulo', 'Brasil', -23.5505, -46.6333, 'America/Sao_Paulo', 18],
    ['panama', 'Ciudad de Panamá', 'Panamá', 8.9824, -79.5199, 'America/Panama', 18],
    ['caracas', 'Caracas', 'Venezuela', 10.4806, -66.9036, 'America/Caracas', 18],
    ['bogota', 'Bogotá', 'Colombia', 4.711, -74.0721, 'America/Bogota', 18],
    ['lima', 'Lima', 'Perú', -12.0464, -77.0428, 'America/Lima', 18],
    ['miami', 'Miami', 'Estados Unidos', 25.77427, -80.19366, 'America/New_York', 18],
    ['new-york', 'Nueva York', 'Estados Unidos', 40.71427, -74.00597, 'America/New_York', 18],
    ['madrid', 'Madrid', 'España', 40.4168, -3.7038, 'Europe/Madrid', 18],
    ['jerusalem', 'Jerusalén', 'Israel', 31.778, 35.235, 'Asia/Jerusalem', 40, true],
    ['netanya', 'Netanya', 'Israel', 32.32, 34.85, 'Asia/Jerusalem', 20, true],
    ['ashdod', 'Ashdod', 'Israel', 31.8, 34.65, 'Asia/Jerusalem', 20, true],
    ['raanana', 'Raanana', 'Israel', 32.18, 34.87, 'Asia/Jerusalem', 20, true],
    ['tel-aviv', 'Tel Aviv', 'Israel', 32.08, 34.78, 'Asia/Jerusalem', 20, true],
    ['ashkelon', 'Ashkelon', 'Israel', 31.67, 34.57, 'Asia/Jerusalem', 20, true],
    ['eilat', 'Eilat', 'Israel', 29.557, 34.952, 'Asia/Jerusalem', 20, true],
    ['haifa', 'Haifa', 'Israel', 32.79, 34.99, 'Asia/Jerusalem', 30, true]
  ];
  // שמות פרשות וחגים בספרדית; המפתח הוא השם האנגלי של hebcal
  var ES_NAMES = {
    'Bereshit': 'Bereshit', 'Noach': 'Nóaj', 'Lech-Lecha': 'Lej Lejá', 'Vayera': 'Vayerá', 'Chayei Sara': 'Jayéi Sará', 'Toldot': 'Toldot', 'Vayetzei': 'Vayetzé', 'Vayishlach': 'Vayishlaj', 'Vayeshev': 'Vayéshev', 'Miketz': 'Mikétz', 'Vayigash': 'Vayigash', 'Vayechi': 'Vayejí', 'Shemot': 'Shemot', 'Vaera': 'Vaerá', 'Bo': 'Bo', 'Beshalach': 'Beshalaj', 'Yitro': 'Yitró', 'Mishpatim': 'Mishpatim', 'Terumah': 'Terumá', 'Tetzaveh': 'Tetzavé', 'Ki Tisa': 'Ki Tisá', 'Vayakhel': 'Vayakhel', 'Pekudei': 'Pekudéi', 'Vayikra': 'Vayikrá', 'Tzav': 'Tzav', 'Shmini': 'Sheminí', 'Tazria': 'Tazría', 'Metzora': 'Metzorá', 'Achrei Mot': 'Ajaréi Mot', 'Kedoshim': 'Kedoshim', 'Emor': 'Emor', 'Behar': 'Behar', 'Bechukotai': 'Bejukotái', 'Bamidbar': 'Bamidbar', 'Nasso': 'Nasó', "Beha'alotcha": 'Behaalotjá', "Sh'lach": 'Shelaj Lejá', 'Korach': 'Kóraj', 'Chukat': 'Jukat', 'Balak': 'Balak', 'Pinchas': 'Pinjás', 'Matot': 'Matot', 'Masei': 'Maséi', 'Devarim': 'Devarim', 'Vaetchanan': 'Vaetjanán', 'Eikev': 'Ékev', "Re'eh": 'Reé', 'Shoftim': 'Shoftim', 'Ki Teitzei': 'Ki Tetzé', 'Ki Tavo': 'Ki Tavó', 'Nitzavim': 'Nitzavim', 'Vayeilech': 'Vayélej', "Ha'azinu": 'Haazinu', 'Vezot Haberakhah': 'Vezot Haberajá',
    'Rosh Hashana': 'Rosh Hashaná', 'Yom Kippur': 'Yom Kipur', 'Sukkot': 'Sucot', 'Shmini Atzeret': 'Sheminí Atzéret', 'Simchat Torah': 'Simjat Torá', 'Pesach': 'Pésaj', 'Shavuot': 'Shavuot'
  };
  function esParsha(desc) {
    var n = desc.replace(/^Parashat /, '');
    if (ES_NAMES[n]) return 'Parashá ' + ES_NAMES[n];
    return 'Parashá ' + n.split('-').map(function (x) { return ES_NAMES[x] || x; }).join('-');
  }

  function core(H, lang) {
    lang = lang || LANG;
    var fr = lang === 'fr', es = lang === 'es';
    function fmt(tz, o) { return new Intl.DateTimeFormat(es ? 'es-419' : fr ? 'fr-FR' : 'en-US', Object.assign({ timeZone: tz }, o)); }
    function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
    function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
    // רשימת "מועדים": שבת או חג, עם הדלקות הנרות, צאת השבת/החג וצאת לפי רבנו תם (72 דקות אחרי השקיעה)
    function occasions(p, mins, from, weeks) {
      var il = !!p.il, loc = new H.Location(p.lat, p.lon, il, p.tz, p.name);
      var start = new Date(from.getTime() - 2 * 864e5), end = new Date(from.getTime() + weeks * 7 * 864e5);
      var ev = H.HebrewCalendar.calendar({ start: start, end: end, location: loc, candlelighting: true, candleLightingMins: mins, sedrot: true, il: il });
      var out = [], cur = null, CHAG = H.flags.CHAG;
      ev.forEach(function (e) {
        var d = e.getDesc(), fl = e.getFlags();
        if (d === 'Havdalah') {
          if (!cur) return;
          cur.havdala = up(e.eventTime);
          var z = new H.Zmanim(loc, e.getDate().greg(), false);
          cur.rt = up(new Date(z.sunset().getTime() + 72 * 60000));
          if (!cur.names.length) { cur.names.push(es ? 'Shabat' : fr ? 'Chabbat' : 'Shabbat'); cur.shab = true; }
          out.push(cur); cur = null;
        } else if (d === 'Candle lighting' && e.eventTime) {
          if (!cur) cur = { lights: [], names: [] };
          cur.lights.push(down(e.eventTime));
        } else if (cur && (fl & H.flags.PARSHA_HASHAVUA)) {
          cur.names.push(es ? esParsha(e.getDesc()) : fr ? frParsha(e.getDesc()) : e.render('en')); cur.shab = true;
        } else if (cur && (fl & CHAG) && !(fl & H.flags.EREV)) {
          var n = e.render('en').replace(/ ([IV]+|\d{4})$/, '');
          if (fr) n = FR_NAMES[n] || n;
          if (es) n = ES_NAMES[n] || n;
          if (cur.names.indexOf(n) < 0) cur.names.push(n);
        }
      });
      return out.filter(function (o) { return o.havdala > from; });
    }
    return { occasions: occasions, fmt: fmt };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { CITIES: CITIES, CITIES_FR: CITIES_FR, CITIES_ES: CITIES_ES, core: core }; return; }
  var FR = LANG === 'fr', ES = LANG === 'es', LIST = ES ? CITIES_ES : FR ? CITIES_FR : CITIES, HOME_CITY = ES ? 'mexico-city' : FR ? 'paris' : 'new-york', HOME_TZ = ES ? 'America/Mexico_City' : FR ? 'Europe/Paris' : 'America/New_York';
  // מנהג ההדלקה לפי מיקום בישראל: העיר הקרובה ברשימה עד 10 ק״מ, אחרת 20 (כמו בדף העברי)
  function nearMins(lat, lon) {
    var best = null, bd = 10;
    CITIES_FR.forEach(function (c) {
      var d = Math.sqrt(Math.pow((c[3] - lat) * 111, 2) + Math.pow((c[4] - lon) * 94, 2));
      if (c[7] && d <= bd) { bd = d; best = c; }
    });
    return best ? best[6] : 20;
  }
  root.US_CITIES = LIST; // לשימוש של דף זמני היום (assets/zmanim-en.js) – רשימת הערים לפי שפת הדף
  var S = ES ? {
    mine: 'Mi ubicación', day: ' día', days: ' días', hour: ' hora', hours: ' horas', soon: 'menos de un minuto',
    begins: 'Shabat comienza en ', on: '¡Shabat Shalom! Hora de término: ', ytBegins: 'Yom Tov comienza en ', ytOn: '¡Jag Saméaj! Hora de término de la fiesta: ',
    candle: 'Encendido de velas', before: ' min antes de la puesta del sol', ends: 'Fin de Shabat (Havdalá)', stars: 'anochecer, 3 estrellas', rt: 'Rabenu Tam: ',
    second: 'Segunda noche: encienda después de ', flame: ', a partir de un fuego ya encendido.', cap: 'Horarios de Shabat y fiestas para ',
    share: function (n, c, e) { return 'Horarios de Shabat en ' + n + ': encendido de velas ' + c + ', fin de Shabat ' + e + '. Gratis, sin anuncios:'; },
    noGeo: 'Este navegador no puede compartir la ubicación. Elija su ciudad en la lista.', finding: 'Buscando su ubicación…',
    denied: 'No se compartió la ubicación. Elija su ciudad en la lista.', head: 'Horarios de Shabat – ', candles: ': velas ', endsAt: ', término ',
    copied: 'Copiado ✓', failed: 'No se pudo copiar'
  } : FR ? {
    mine: 'Ma position', day: ' jour', days: ' jours', hour: ' heure', hours: ' heures', soon: 'moins d’une minute',
    begins: 'Chabbat commence dans ', on: 'Chabbat Chalom ! Il se termine à ', ytBegins: 'Yom Tov commence dans ', ytOn: '‘Hag Saméa’h ! La fête se termine à ',
    candle: 'Allumage des bougies', before: ' min avant le coucher du soleil', ends: 'Sortie de Chabbat (Havdala)', stars: 'nuit tombée, 3 étoiles', rt: 'Rabbénou Tam : ',
    second: 'Deuxième soir : allumez après ', flame: ', à partir d’une flamme déjà allumée.', cap: 'Horaires de Chabbat et des fêtes pour ',
    share: function (n, c, e) { return 'Horaires de Chabbat à ' + n + ' : allumage des bougies ' + c + ', sortie de Chabbat ' + e + '. Gratuit, sans publicité :'; },
    noGeo: 'Ce navigateur ne peut pas partager la position. Choisissez votre ville dans la liste.', finding: 'Recherche de votre position…',
    denied: 'La position n’a pas été partagée. Choisissez votre ville dans la liste.', head: 'Horaires de Chabbat – ', candles: ' : bougies ', endsAt: ', sortie ',
    copied: 'Copié ✓', failed: 'Échec de la copie'
  } : {
    mine: 'My location', day: ' day', days: ' days', hour: ' hour', hours: ' hours', soon: 'less than a minute',
    begins: 'Shabbat begins in ', on: 'Shabbat Shalom! It ends at ', ytBegins: 'Yom Tov begins in ', ytOn: 'Chag Sameach! It ends at ',
    candle: 'Candle lighting', before: ' min before sunset', ends: 'Shabbat ends (Havdalah)', stars: 'nightfall, 3 stars', rt: 'Rabbeinu Tam: ',
    second: 'Second night: light after ', flame: ', from an existing flame.', cap: 'Shabbat and Yom Tov times for ',
    share: function (n, c, e) { return 'Shabbat times for ' + n + ': candle lighting ' + c + ', Shabbat ends ' + e + '. Free, no ads:'; },
    noGeo: 'This browser cannot share a location. Pick your city from the list.', finding: 'Finding your location…',
    denied: 'Location was not shared. Pick your city from the list.', head: 'Shabbat times – ', candles: ': candles ', endsAt: ', ends ',
    copied: 'Copied ✓', failed: 'Copy failed'
  };

  // ---- בדפדפן ----
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sh-place') || !root.hebcal) return;
  var C = core(root.hebcal), KEY = ES ? 'shabbat-es' : FR ? 'shabbat-fr' : 'shabbat-en';
  var st = { city: HOME_CITY, mins: FR || ES ? 'auto' : 18, gps: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  var q = (location.search.match(/[?&]city=([a-z-]+)/) || [])[1];
  if (q && LIST.some(function (c) { return c[0] === q; })) { st.city = q; st.gps = null; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function used(how) { if (root.toolUsed) root.toolUsed(ES ? 'shabbat_es' : FR ? 'shabbat_fr' : 'shabbat_en', { how: how }); }
  function place() {
    if (st.gps) {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_TZ, il = (FR || ES) && tz === 'Asia/Jerusalem';
      return { name: S.mine, lat: st.gps[0], lon: st.gps[1], tz: tz, slug: '', il: il, mins: il ? nearMins(st.gps[0], st.gps[1]) : 18 };
    }
    var c = LIST.filter(function (x) { return x[0] === st.city; })[0] || LIST[0];
    return { name: c[1] + ', ' + c[2], lat: c[3], lon: c[4], tz: c[5], slug: c[0], il: !!c[7], mins: c[6] || 18 };
  }
  var sel = $('sh-place'), mins = $('sh-mins');
  sel.innerHTML = LIST.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + ', ' + c[2] + '</option>'; }).join('') + '<option value="gps" hidden>' + S.mine + '</option>';
  sel.value = st.gps ? 'gps' : st.city; mins.value = String(st.mins);
  if (mins.value !== String(st.mins)) { st.mins = FR || ES ? 'auto' : 18; mins.value = String(st.mins); }

  function span(ms) {
    var m = Math.round(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60, a = [];
    if (d) a.push(d + (d === 1 ? S.day : S.days)); if (h) a.push(h + (h === 1 ? S.hour : S.hours)); if (!d && mm) a.push(mm + ' min');
    return a.join(' ') || S.soon;
  }
  var lastList = [], lastP = null;
  function draw() {
    var p = place(), now = new Date(), m = st.mins === 'auto' ? p.mins : +st.mins, list = C.occasions(p, m, now, 13);
    var T = C.fmt(p.tz, { hour: 'numeric', minute: '2-digit' }), D = C.fmt(p.tz, { weekday: 'short', month: 'short', day: 'numeric' });
    lastList = list; lastP = p;
    var w = list[0]; if (!w) return;
    var count = now < w.lights[0] ? (w.shab ? S.begins : S.ytBegins) + span(w.lights[0] - now) : now < w.havdala ? (w.shab ? S.on : S.ytOn) + T.format(w.havdala) : '';
    $('sh-hero').innerHTML = '<p class="sh-where">' + p.name + ' · ' + w.names.join(' · ') + '</p>' +
      '<div class="sh-two"><div><strong>' + S.candle + '</strong><b>' + T.format(w.lights[0]) + '</b><span>' + D.format(w.lights[0]) + '<br>' + m + S.before + '</span></div>' +
      '<div><strong>' + S.ends + '</strong><b>' + T.format(w.havdala) + '</b><span>' + D.format(w.havdala) + '<br>' + S.stars + '</span><span class="sh-rt">' + S.rt + T.format(w.rt) + '</span></div></div>' +
      (w.lights.length > 1 ? '<p class="sh-note">' + S.second + w.lights.slice(1).map(function (l) { return T.format(l) + ' (' + D.format(l) + ')'; }).join(', ') + S.flame + '</p>' : '') +
      (count ? '<p class="sh-count">' + count + '</p>' : '');
    $('sh-rows').innerHTML = list.map(function (o, i) {
      return '<tr' + (i === 0 ? ' class="now"' : '') + '><th scope="row">' + o.names.join(' · ') + '</th><td>' + o.lights.map(function (l) { return D.format(l) + ' <b>' + T.format(l) + '</b>'; }).join('<br>') + '</td><td>' + D.format(o.havdala) + ' <b>' + T.format(o.havdala) + '</b></td><td>' + T.format(o.rt) + '</td></tr>';
    }).join('');
    $('sh-cap').textContent = S.cap + p.name + ' (' + p.tz.replace(/_/g, ' ') + ')';
    var sh = document.querySelector('[data-share-tool]');
    if (sh) sh.setAttribute('data-text', S.share(p.name, D.format(w.lights[0]) + ' ' + T.format(w.lights[0]), T.format(w.havdala)));
    if (p.slug && history.replaceState) history.replaceState(null, '', location.pathname + (p.slug === HOME_CITY ? '' : '?city=' + p.slug));
  }
  sel.addEventListener('change', function () { if (sel.value === 'gps') return; st.city = sel.value; st.gps = null; save(); used('city'); draw(); });
  mins.addEventListener('change', function () { st.mins = mins.value === 'auto' ? 'auto' : +mins.value; save(); used('mins'); draw(); });
  var gb = $('sh-gps');
  if (gb) gb.addEventListener('click', function () {
    if (!navigator.geolocation) { $('sh-gps-msg').textContent = S.noGeo; return; }
    $('sh-gps-msg').textContent = S.finding;
    navigator.geolocation.getCurrentPosition(function (pos) {
      st.gps = [+pos.coords.latitude.toFixed(3), +pos.coords.longitude.toFixed(3)]; save(); sel.value = 'gps'; $('sh-gps-msg').textContent = ''; used('gps'); draw();
    }, function () { $('sh-gps-msg').textContent = S.denied; }, { timeout: 15000, maximumAge: 6e5 });
  });
  var cp = $('sh-copy');
  if (cp) cp.addEventListener('click', function () {
    var T = C.fmt(lastP.tz, { hour: 'numeric', minute: '2-digit' }), D = C.fmt(lastP.tz, { weekday: 'short', month: 'short', day: 'numeric' });
    var txt = S.head + lastP.name + '\n' + lastList.slice(0, 6).map(function (o) { return o.names.join(' · ') + S.candles + D.format(o.lights[0]) + ' ' + T.format(o.lights[0]) + S.endsAt + T.format(o.havdala); }).join('\n') + '\n' + location.href;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cp.textContent = S.copied; }, function () { cp.textContent = S.failed; });
    used('copy');
  });
  draw();
  setInterval(draw, 60000);
})(typeof window !== 'undefined' ? window : this);
