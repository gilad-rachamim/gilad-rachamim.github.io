// SPDX-License-Identifier: GPL-3.0-or-later
/* חלון הלוח להטמעה באתרים: /kelim/widget/luach/?w=shabat|zmanim|taarich&city=<מזהה>&candle=<דקות>&emb=1
   אותו חישוב כמו assets/zmanim.js: הדלקה לפי מנהג העיר, צאת שבת כשהשמש 8.5 מעלות מתחת לאופק. */
(function () {
  var H = window.hebcal, TZ = 'Asia/Jerusalem';
  var CITIES = {
    yerushalaim: [31.778, 35.235, 'ירושלים', 40], 'tel-aviv': [32.08, 34.78, 'תל אביב', 20], haifa: [32.79, 34.99, 'חיפה', 30],
    'beer-sheva': [31.25, 34.79, 'באר שבע', 20], 'petah-tikva': [32.09, 34.88, 'פתח תקווה', 20], 'rishon-lezion': [31.97, 34.79, 'ראשון לציון', 20],
    netanya: [32.32, 34.85, 'נתניה', 20], ashdod: [31.8, 34.65, 'אשדוד', 20], 'bnei-brak': [32.08, 34.83, 'בני ברק', 20],
    holon: [32.02, 34.78, 'חולון', 20], 'ramat-gan': [32.07, 34.82, 'רמת גן', 20], 'bat-yam': [32.02, 34.75, 'בת ים', 20],
    rehovot: [31.89, 34.81, 'רחובות', 20], ashkelon: [31.67, 34.57, 'אשקלון', 20], 'beit-shemesh': [31.71, 35, 'בית שמש', 30],
    modiin: [31.9, 35, 'מודיעין', 20], herzliya: [32.17, 34.84, 'הרצליה', 20], 'kfar-saba': [32.18, 34.91, 'כפר סבא', 20],
    raanana: [32.18, 34.87, 'רעננה', 20], hadera: [32.44, 34.92, 'חדרה', 20], lod: [31.95, 34.89, 'לוד', 20], ramla: [31.93, 34.87, 'רמלה', 20],
    'kiryat-gat': [31.61, 34.77, 'קריית גת', 20], dimona: [31.07, 35.03, 'דימונה', 20], eilat: [29.557, 34.952, 'אילת', 20],
    hevron: [31.53, 35.1, 'חברון וקריית ארבע', 20], tveria: [32.79, 35.53, 'טבריה', 20], tzfat: [32.965, 35.496, 'צפת', 20],
    afula: [32.61, 35.29, 'עפולה', 20], akko: [32.93, 35.08, 'עכו', 20], nahariya: [33.01, 35.1, 'נהריה', 20],
    karmiel: [32.92, 35.3, 'כרמיאל', 20], 'kiryat-shmona': [33.2, 35.57, 'קריית שמונה', 20]
  };
  var Q = new URLSearchParams(location.search);
  var type = /^(shabat|zmanim|taarich)$/.test(Q.get('w')) ? Q.get('w') : 'shabat';
  var slug = Object.prototype.hasOwnProperty.call(CITIES, Q.get('city')) ? Q.get('city') : 'yerushalaim';
  var city = CITIES[slug];
  var cm = parseInt(Q.get('candle'), 10);
  var mins = cm >= 10 && cm <= 60 ? cm : city[3];
  var $ = function (id) { return document.getElementById(id); };
  var tf = new Intl.DateTimeFormat('he-IL', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  function t(d) { return d && !isNaN(d) ? tf.format(d) : '—'; }
  function down(d) { return new Date(Math.floor(d.getTime() / 60000) * 60000); }
  function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function today() { // התאריך בישראל, גם כשהגולש בחו"ל
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2], 12);
  }
  function parsha(sat) {
    try {
      var hd = new H.HDate(sat), sd = H.getSedra(hd.getFullYear(), true).lookup(hd);
      return sd.chag ? '' : 'פרשת ' + sd.parsha.map(function (p) { return H.Locale.gettext(p, 'he-x-NoNikud'); }).join('-');
    } catch (e) { return ''; }
  }
  function isChag(d) {
    try { return (H.HebrewCalendar.getHolidaysOnDate(new H.HDate(d), true) || []).some(function (ev) { return ev.getFlags() & H.flags.CHAG; }); } catch (e) { return false; }
  }
  function sendHeight() {
    if (window.parent === window) return;
    window.parent.postMessage({ hkH: document.body.scrollHeight + 4 }, '*');
  }

  function draw() {
    var d = today(), gl = new H.GeoLocation('', city[0], city[1], 0, TZ);
    var fri = add(d, d.getDay() === 6 ? -1 : (5 - d.getDay() + 7) % 7), sat = add(fri, 1);
    var greg = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    var hd = new H.HDate(d).renderGematriya(true);
    if (type === 'shabat') {
      var candle = down(new Date(new H.Zmanim(gl, fri, false).sunset().getTime() - mins * 60000));
      var havdala = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
      var near = isChag(fri) || isChag(sat) || isChag(add(sat, 1));
      $('t').textContent = 'זמני שבת ב' + city[2];
      $('s').textContent = (parsha(sat) ? parsha(sat) + ' · ' : '') + new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'numeric' }).format(sat);
      $('o').innerHTML = '<div class="two"><div><b>' + t(candle) + '</b><span>הדלקת נרות</span></div><div><b>' + t(havdala) + '</b><span>צאת השבת</span></div></div>' +
        '<p class="n">ההדלקה ' + mins + ' דקות לפני השקיעה.' + (near ? ' שבת צמודה לחג: בדקו גם בלוח את זמני החג.' : '') + '</p>';
    } else if (type === 'zmanim') {
      var z = new H.Zmanim(gl, d, false);
      var rows = [['עלות השחר', z.alotHaShachar()], ['הנץ החמה', z.sunrise()], ['סוף זמן קריאת שמע (גר"א)', z.sofZmanShma()],
        ['סוף זמן תפילה (גר"א)', z.sofZmanTfilla()], ['חצות היום', z.chatzot()], ['מנחה גדולה', z.minchaGedola()],
        ['פלג המנחה', z.plagHaMincha()], ['שקיעה', z.sunset()], ['צאת הכוכבים', z.tzeit(8.5)]];
      $('t').textContent = 'זמני היום ב' + city[2];
      $('s').textContent = hd + ' · ' + greg;
      $('o').innerHTML = '<table>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + t(r[1]) + '</td></tr>'; }).join('') + '</table>';
    } else {
      $('t').textContent = hd;
      $('s').textContent = greg;
      $('o').innerHTML = '<p class="n">' + (parsha(sat) ? 'השבת: ' + parsha(sat) : 'השבת קוראים את קריאת החג') + '</p><p class="n">התאריך העברי מתחלף בשקיעה.</p>';
    }
    sendHeight();
  }

  if (!H) { $('t').textContent = 'הזמנים לא נטענו'; return; }
  var links = { shabat: '/kodesh/shabat/' + (slug) + '/', zmanim: '/kodesh/zmanim/' + slug + '/', taarich: '/kodesh/taarich-ivri/' };
  $('cr').href = 'https://hakelim.com' + links[type] + '?utm_source=widget&utm_medium=referral';
  draw();
  if (window.gtag && Q.get('emb') === '1') gtag('event', 'widget_view', { widget: type, city: slug });
  $('cr').addEventListener('click', function () { if (window.gtag) gtag('event', 'widget_credit_click', { widget: type }); });
  var shown = today().getTime();
  setInterval(function () { if (today().getTime() !== shown) { shown = today().getTime(); draw(); } }, 300000);
  window.addEventListener('resize', sendHeight);
  window.addEventListener('load', sendHeight);
})();
