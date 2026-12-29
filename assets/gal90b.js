(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('הועתק.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'כוס', 'כוסות', 'סוכר'], [2, 'כוס', 'כוסות', 'קמח'], [0.5, 'כוס', 'כוסות', 'שמן'], [0.75, 'כוס', 'כוסות', 'מיץ תפוזים'],
      [2, 'כפית', 'כפיות', 'אבקת אפייה'], [1, 'כפית', 'כפיות', 'תמצית וניל'], [0.25, 'כפית', 'כפיות', 'מלח']];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var quarter = function (v) {
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var val = function (n, d) { var v = +$(n).value; return v > 0 ? Math.min(v, 100) : d; };
    var draw = function () {
      var l = val('len', 30), w = val('wid', 11), h = val('hei', 7), c = val('count', 1);
      var k = l * w * h / BASE * c;
      var list = $('items');
      list.textContent = '';
      lines = ITEMS.map(function (x) {
        var v = x[0] * k;
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? 'ביצה אחת' : e + ' ביצים'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'נפח משוער לתבנית: ' + vol + ' ליטר. הכמויות הן פי ' + (Math.round(k * 100) / 100) + ' מהמתכון הבסיסי.';
      status('');
    };
    on('preset', 'change', function () {
      var p = $('preset').value.split(',');
      if (p.length === 3) { $('len').value = p[0]; $('wid').value = p[1]; $('hei').value = p[2]; draw(); }
    });
    ['len', 'wid', 'hei'].forEach(function (n) { on(n, 'input', function () { $('preset').value = ''; draw(); }); });
    on('count', 'input', draw);
    on('copy', 'click', function () { copy(lines.join('\n')); });
    draw();
    return;
  }

  var alt = 0;
  var TEXTS = {
    parents: {
      warm: ['מזל טוב להולדת {bat}!\nאיזו שמחה גדולה נכנסה הביתה. שתגדל בבריאות ובשמחה, לתורה, לחופה ולמעשים טובים, ושתראו ממנה הרבה נחת.',
        'התרגשנו לשמוע על הולדת {bat}. שתזכו לגדל אותה באהבה ובסבלנות, שהבית יתמלא בצחוק שלה, ושהיולדת תתאושש בקלות.'],
      short: ['מזל טוב להולדת {bat}! בריאות, שמחה והרבה נחת.', 'ברוכה הבאה! מזל טוב להולדת {bat}, ושתגדל לשם ולתפארת.'],
      verse: ['מזל טוב להולדת {bat}!\n"אֲחֹתֵנוּ אַתְּ הֲיִי לְאַלְפֵי רְבָבָה" (בראשית כד, ס). שתהיה מקור ברכה למשפחה ולכל ישראל.',
        'מזל טוב להולדת {bat}!\n"פִּיהָ פָּתְחָה בְחָכְמָה וְתוֹרַת חֶסֶד עַל לְשׁוֹנָהּ" (משלי לא, כו). שתגדל בחכמה ובחסד.'],
      fun: ['מזל טוב! נולדה {bat}, והבית קיבל מנהלת חדשה. מאחלים לכם לילות רגועים, קפה חם שבאמת תשתו עד הסוף, והמון צחוקים.',
        'ברוכים הבאים למועדון העייפים המאושרים! מזל טוב להולדת {bat}. שתישן הרבה ותחייך עוד יותר.'],
      formal: ['ברכות חמות להולדת {bat}. מאחלים בריאות ליולדת ולתינוקת, ושמחה ונחת לכל המשפחה.',
        'בשמחה קיבלנו את הבשורה על הולדת {bat}. קבלו את מיטב איחולינו לבריאות, להצלחה ולהרבה נחת.']
    },
    grand: {
      warm: ['מזל טוב להולדת הנכדה{name}!\nשתזכו לראות אותה גדלה בבריאות ובשמחה, לתורה, לחופה ולמעשים טובים, ולרוות ממנה ומכל המשפחה הרבה נחת.',
        'איזו שמחה, נכדה חדשה{name}! שיהיו לכם שנים ארוכות ובריאות של חיבוקים, סיפורים ונחת.'],
      short: ['מזל טוב לנכדה החדשה{name}! בריאות ונחת.', 'מזל טוב להולדת הנכדה{name}, שתרוו ממנה נחת.'],
      verse: ['מזל טוב להולדת הנכדה{name}!\n"רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל כֻּלָּנָה" (משלי לא, כט). שתזכו לרוות ממנה נחת.',
        'מזל טוב להולדת הנכדה{name}!\n"בְּנוֹתֵינוּ כְזָוִיֹּת מְחֻטָּבוֹת תַּבְנִית הֵיכָל" (תהלים קמד, יב). שתהיה תפארת למשפחה.'],
      fun: ['מזל טוב, עלייה בדרגה! נכדה חדשה{name} הצטרפה, ומעכשיו מותר לפנק בלי גבול.',
        'סבא וסבתא, תתכוננו: נכדה חדשה{name} ותמונות בלי סוף. מזל טוב!'],
      formal: ['ברכות חמות להולדת הנכדה{name}. מאחלים בריאות, שמחה ונחת לכל המשפחה.',
        'קבלו את מיטב איחולינו להולדת הנכדה{name}, ושתזכו לשנים של נחת.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'הבת ' + baby : 'בתכם')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ' היקרים,' : ',') + '\n' : '') + body + (from ? '\nבאהבה, ' + from : '');
    $('out').textContent = out;
    status('');
    return out;
  };
  ['names', 'baby', 'from'].forEach(function (n) { on(n, 'input', build); });
  ['to', 'style'].forEach(function (n) { on(n, 'change', build); });
  on('next', 'click', function () { alt++; build(); });
  on('copy', 'click', function () { copy($('out').textContent); });
  on('share', 'click', function () { window.open('https://wa.me/?text=' + encodeURIComponent($('out').textContent), '_blank', 'noopener'); });
})();
