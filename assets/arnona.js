(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('he-IL'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'תעודת זהות עם ספח';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['אזרחים ותיקים מקבלי קצבה', 25, 100, 'אישור קצבה מהביטוח הלאומי'],
    supp: ['ותיקים עם השלמת הכנסה', 100, 100, 'אישור על גמלת הבטחת הכנסה'],
    gen: ['קצבת נכות מלאה, אי כושר 75% ומעלה', 80, 0, 'אישור קצבה ואחוזי אי כושר מהביטוח הלאומי'],
    med: ['נכות רפואית 90% ומעלה', 40, 0, 'פרוטוקול ועדה רפואית או אישור נכות'],
    blind: ['בעלי תעודת עיוור', 90, 0, 'תעודת עיוור'],
    care: ['מקבלי גמלת סיעוד', 70, 0, 'אישור גמלת סיעוד'],
    child: ['ילד עם גמלת ילד נכה', 33, 100, 'אישור גמלת ילד נכה'],
    idf: ['נכי צה"ל, משטרה, איבה או משפחה שכולה', 200 / 3, 's', 'אישור זכאות לתגמולים מהגוף המשלם'],
    shoah: ['נכי רדיפות הנאצים או אסירי ציון', 66, 's', 'אישור גמלה'],
    righteous: ['חסידי אומות העולם', 66, 0, 'תעודה מיד ושם'],
    pow: ['פדויי שבי', 20, 0, 'אישור זכאות לפי חוק תשלומים לפדויי שבי'],
    soldier: ['חיילים בשירות סדיר ועד 4 חודשים אחרי השחרור', 100, 's', 'אישור שירות או תעודת שחרור'],
    national: ['שירות לאומי', 100, 's', 'אישור הגוף המפעיל את השירות'],
    res: ['משרתי מילואים פעילים', 5, 0, 'תעודת משרת מילואים פעיל או אישור צה"ל'],
    cmd: ['מפקדי מילואים פעילים', 25, 100, 'תעודת מפקד מילואים פעיל או אישור צה"ל'],
    single: ['משפחה חד-הורית', 20, 0, 'אישור על מעמד של הורה יחיד'],
    oleh: ['עולים חדשים (12 מתוך 24 החודשים הראשונים)', 90, 100, 'תעודת עולה ומועד הרישום'],
    hard: ['נזקקות, בהחלטת ועדת הנחות', 70, 0, 'קבלות ואישורים על ההוצאה או על הירידה בהכנסה, וטופס נזקקים']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'מבחן הכנסה: ' + n + ' נפשות, הכנסה ' + fmt(inc) + ' ₪ (טבלת ' + year + ')', pct: p, cap: 0, docs: 'תלושי שכר של 12 חודשים או שומה, לכל בני הבית' });
      else note = 'ההכנסה גבוהה מהסף של מבחן ההכנסה ל-' + n + ' נפשות.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'ותיקים בהכנסה עד ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'הצהרת הכנסות ואישורי הכנסה' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'עד ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' על ' + x.sqm + ' מ"ר' : ''); };
    var docs = [ID, 'שובר ארנונה וחוזה שכירות או אישור בעלות'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'עדיין לא סימנתם דבר' : (isNaN(n) && !picked ? 'כתבו כמה נפשות גרות בדירה' : 'לא נמצאה הנחה לפי מה שסימנתם');
      save.textContent = !picked && isNaN(inc) ? 'סמנו מצב אחד לפחות, או מלאו נפשות והכנסה.' : note + ' בדקו אם יש מסלול נזקקות או הנחה מקומית נוספת.';
      summary = 'הנחה בארנונה: ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'ההנחה הגבוהה שאפשר לבקש (מקבלים אחת בלבד)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'חיסכון אפשרי: עד ' + fmt(bill * best.value / 100) + ' ₪ בשנה. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'מסמכים: ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'בדיקת הנחה בארנונה לשנת ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (מסמכים: ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nבכל מקרה: ' + ID + '. האחוזים הם תקרה, והרשות המקומית קובעת.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[פרטו את הסיבה לבקשה]';
    $('[data-g108b-letter]').value = 'לכבוד מחלקת הגבייה והארנונה\nעיריית / מועצת [שם הרשות]\n\nהנדון: בקשה להנחה בארנונה לשנת ' + year + '\n\n'
      + 'שם: [שם מלא]\nמספר זהות: [מספר]\nכתובת הנכס: [רחוב, מספר, דירה]\nמספר חשבון או נכס בשובר: [מספר]\n'
      + (isNaN(n) ? '' : 'מספר הנפשות הגרות בנכס: ' + n + '\n')
      + '\nאבקש לאשר לי הנחה בארנונה בגין: ' + reason + ', לפי תקנות ההסדרים במשק המדינה (הנחה מארנונה) והחלטת מועצת הרשות.\n'
      + 'מצורפים:\n- ' + docs.join('\n- ') + '\n\nאם חסר מסמך, אשמח להודעה בכתב. אבקש לקבל תשובה מנומקת.\n\nבברכה,\n[חתימה]\nתאריך: [תאריך]\nטלפון: [טלפון]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'ההעתקה לא הצליחה בדפדפן הזה'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'הועתק'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
