(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var BN = ['קל', 'נפעל', 'פיעל', 'הפעיל', 'התפעל'];
  var VERBS = {
    'קל': 'לשמור ש-מ-ר,לכתוב כ-ת-ב,ללמוד ל-מ-ד,לקפוץ ק-פ-ץ,לאכול א-כ-ל,לשתות ש-ת-ה,לקנות ק-נ-ה,לקום ק-ו-ם,לשיר ש-י-ר,לשבת י-ש-ב,לדעת י-ד-ע,לקחת ל-ק-ח,לתת נ-ת-ן',
    'נפעל': 'להיכנס כ-נ-ס,להישבר ש-ב-ר,להיזהר ז-ה-ר,להירדם ר-ד-ם,להיפגש פ-ג-ש,להילחם ל-ח-ם,להישאר ש-א-ר',
    'פיעל': 'לדבר ד-ב-ר,לספר ס-פ-ר,לשלם ש-ל-ם,לבקש ב-ק-ש,לבשל ב-ש-ל,לנגן נ-ג-ן,לטייל ט-י-ל',
    'הפעיל': 'להרגיש ר-ג-ש,להדליק ד-ל-ק,להסביר ס-ב-ר,להזמין ז-מ-ן,להביא ב-ו-א,להכין כ-ו-ן,להגיע נ-ג-ע,להכיר נ-כ-ר',
    'התפעל': 'להתלבש ל-ב-ש,להתפלל פ-ל-ל,להתקשר ק-ש-ר,להסתכל ס-כ-ל,להשתמש ש-מ-ש,להצטער צ-ע-ר,להזדקן ז-ק-ן'
  };
  var SHEM = [];
  BN.forEach(function (b) {
    VERBS[b].split(',').forEach(function (s) {
      var p = s.split(' ');
      SHEM.push({ q: p[0], a: b, o: BN, fixed: true, why: 'בניין ' + b + ', שורש ' + p[1] });
    });
  });
  var Q = function (q, a, others, why) { return { q: q, a: a, o: [a].concat(others), why: why }; };
  var SMI = [
    Q('איך מיידעים "בית ספר"?', 'בית הספר', ['הבית ספר', 'הבית הספר'], 'ה הידיעה מצטרפת לסומך בלבד.'),
    Q('איך מיידעים "מכונת כביסה"?', 'מכונת הכביסה', ['המכונת כביסה', 'המכונה כביסה'], 'ה הידיעה מצטרפת לסומך.'),
    Q('מה הרבים של "בית ספר"?', 'בתי ספר', ['בתי ספרים', 'בית ספרים'], 'מרבים את הנסמך בלבד.'),
    Q('מה הרבים של "גן ילדים"?', 'גני ילדים', ['גנים ילדים', 'גן ילדות'], 'הנסמך "גן" הופך ל"גני".'),
    Q('מה הרבים של "יום הולדת"?', 'ימי הולדת', ['יום הולדות', 'ימים הולדת'], 'מרבים את "יום".'),
    Q('מה הרבים של "עורך דין"?', 'עורכי דין', ['עורך דינים', 'עורכים דין'], 'הנסמך "עורך" הופך ל"עורכי".'),
    Q('"שמלה" + "שבת" בסמיכות:', 'שמלת שבת', ['שמלה שבת', 'שמלה של שבתית'], 'ה בסוף הנסמך הופכת ל-ת.'),
    Q('"משקפיים" + "שמש" בסמיכות:', 'משקפי שמש', ['משקפיים שמש', 'משקפים שמש'], 'הסיומת "יים" הופכת ל"י".'),
    Q('מה הסומך ב"חדר שינה"?', 'שינה', ['חדר', 'אין סומך'], 'הסומך הוא השם השני.'),
    Q('מה הנסמך ב"גג הבית"?', 'גג', ['הבית', 'בית'], 'הנסמך הוא השם הראשון.'),
    Q('איזו סמיכות היא "ביתו של הנשיא"?', 'כפולה', ['רגילה', 'מפורקת'], 'יש כינוי על הנסמך וגם "של".'),
    Q('איזו סמיכות היא "הבית של הנשיא"?', 'מפורקת', ['כפולה', 'רגילה'], 'שני שמות עם "של" וללא כינוי.'),
    Q('איזה צירוף אי אפשר לפרק ב"של"?', 'בית חולים', ['בית התלמיד', 'כיסא המלך'], '"בית חולים" הוא צירוף כבול.'),
    Q('איך מיידעים שרשרת "ממלא מקום סגן נשיא"?', 'ממלא מקום סגן הנשיא', ['הממלא מקום סגן נשיא', 'ממלא המקום סגן נשיא'], 'מיידעים רק את המילה האחרונה.')
  ];
  var FOTO = [
    Q('מה נכנס לפוטוסינתזה?', 'מים, פחמן דו-חמצני ואור', ['חמצן וסוכר', 'חנקן ואור'], 'המגיבים הם מים ופחמן דו-חמצני, והאנרגיה באה מהאור.'),
    Q('מה יוצא ממנה?', 'סוכר וחמצן', ['פחמן דו-חמצני ומים', 'חנקן'], 'התוצרים הם גלוקוז וחמצן.'),
    Q('היכן בתא הצמח זה קורה?', 'בכלורופלסט', ['בגרעין', 'בדופן התא'], 'שם נמצא הכלורופיל.'),
    Q('מאיפה מגיע החמצן שמשתחרר?', 'מהמים', ['מהפחמן הדו-חמצני', 'מהאדמה'], 'המים מתפרקים בשלב האור.'),
    Q('איזה צבע הכלורופיל כמעט לא קולט?', 'ירוק', ['אדום', 'כחול'], 'לכן העלים נראים ירוקים.'),
    Q('מהו מעגל קלווין?', 'קיבוע הפחמן לסוכר', ['פירוק המים', 'נשימת הצמח'], 'בו נקלט הפחמן הדו-חמצני.'),
    Q('מה מפיקים בשלב האור לשלב הבא?', 'ATP ו-NADPH', ['עמילן', 'חנקן'], 'הן נושאות אנרגיה לקיבוע הפחמן.'),
    Q('מה פתחי הפיוניות מאפשרים?', 'כניסת פחמן דו-חמצני', ['כניסת אור בלבד', 'יציאת כלורופיל'], 'דרכם נכנס הפחמן לעלה.')
  ];
  var BANK = { shem: SHEM, smichut: SMI, foto: FOTO };

  function quiz(root) {
    var bank = BANK[root.getAttribute('data-g105q')], order, i, ok, done, answered;
    var q = $(root, '[data-q]'), opts = $(root, '[data-opts]'), fb = $(root, '[data-msg]'), score = $(root, '[data-score]');
    function show() {
      if (i >= order.length) { order = shuffle(bank); i = 0; }
      var it = order[i];
      answered = false;
      q.textContent = it.q;
      fb.textContent = '';
      opts.textContent = '';
      (it.fixed ? it.o : shuffle(it.o)).forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = o;
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true; done++;
          var right = o === it.a;
          if (right) ok++;
          all(opts, 'button').forEach(function (x) { if (x.textContent === it.a) x.setAttribute('data-right', ''); });
          fb.textContent = (right ? 'נכון! ' : 'לא מדויק. התשובה: ' + it.a + '. ') + it.why;
          score.textContent = 'ניקוד: ' + ok + ' מתוך ' + done;
        });
        opts.appendChild(b);
      });
    }
    function reset() { order = shuffle(bank); i = 0; ok = 0; done = 0; score.textContent = ''; show(); }
    $(root, '[data-next]').addEventListener('click', function () { i++; show(); });
    $(root, '[data-reset]').addEventListener('click', reset);
    reset();
  }

  var STAGE = {
    all: ['מים, פחמן דו-חמצני, אור', 'כלורופלסט', 'אנרגיית אור הופכת לאנרגיה כימית בסוכר.', 'סוכר, חמצן'],
    light: ['מים, אור', 'קרום התילקואיד', 'המים מתפרקים, ואנרגיית האור נאגרת במולקולות נושאות אנרגיה.', 'חמצן, ATP, NADPH'],
    calvin: ['פחמן דו-חמצני, ATP, NADPH', 'מעגל קלווין', 'הפחמן נקשר בעזרת האנזים רוביסקו, ונבנה סוכר.', 'סוכר']
  };
  function foto(root) {
    var f = ['[data-in]', '[data-where]', '[data-what]', '[data-out]'];
    all(root, '[data-stage]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = STAGE[b.getAttribute('data-stage')];
        all(root, '[data-stage]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        f.forEach(function (sel, n) { $(root, sel).textContent = s[n]; });
      });
    });
    $(root, '[data-print]').addEventListener('click', function () { window.print(); });
  }

  all(document, '[data-g105q]').forEach(quiz);
  all(document, '[data-g105f]').forEach(foto);
})();
