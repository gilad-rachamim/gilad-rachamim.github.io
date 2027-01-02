(function () {
  var root = document.querySelector('[data-g75]');
  if (!root) return;
  var kind = root.getAttribute('data-g75');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('[data-g75-status]'); if (e) e.textContent = t; };
  var out = $('[data-g75-out]');
  var show = function (lines) {
    out.textContent = '';
    lines.forEach(function (l) {
      var p = document.createElement('p');
      p.textContent = l;
      out.appendChild(p);
    });
  };
  on('[data-g73-print]', 'click', function () { window.print(); });
  var copy = function (text) {
    var fail = function () { status('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('הועתק.'); }, fail);
  };
  var money = function (v) { return Math.round(v).toLocaleString('he-IL') + ' ₪'; };
  var num = function (k) { return Math.max(0, parseFloat($('[data-g75-' + k + ']').value) || 0); };
  var has = function (k) { return $('[data-g75-' + k + ']').checked; };

  if (kind === 'tofes') {
    var boxes = $$('[data-sec]');
    var draw = function () {
      var lines = [], files = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        lines.push(b.parentNode.textContent.trim() + ' – ' + b.getAttribute('data-sec') + '.');
        var f = b.getAttribute('data-file');
        if (f && files.indexOf(f) < 0) files.push(f);
      });
      if (!lines.length) return show(['סמנו לפחות שורה אחת כדי לקבל רשימה.']);
      lines.push('לצרף: ' + (files.length ? files.join(', ') : 'לפי המצבים שסימנתם לא נדרש אישור מיוחד') + '.');
      lines.push('בתחילת עבודה, או אם השתנו פרטים: גם צילום תעודת זהות עם ספח.');
      show(lines);
    };
    boxes.forEach(function (b) { b.addEventListener('change', function () { status(''); draw(); }); });
    on('[data-g75-copy]', 'click', function () { copy(out.innerText); });
    draw();
  }

  if (kind === 'maanak') {
    var calc = function () {
      var age = num('age'), kids = Math.floor(num('kids')), inc = num('inc');
      var single = has('single') && kids > 0, woman = has('woman'), toddler = has('toddler') && kids > 0;
      if (!age || !inc) return show(['כתבו גיל והכנסה ממוצעת לחודש.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'מי שהיו לו יותר מ-50% בזכות במקרקעין שאינה דירתו היחידה אינו זכאי.' : 'שכר ממעסיק שהוא קרוב משפחה אינו מזכה במענק. אם הייתה גם עבודה אצל מעסיק אחר, בדקו את החודשים שלה.');
        return show(lines);
      }
      if (age < 21) return show(['המענק משולם מגיל 21.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('מענק כללי: בלי ילדים המענק ניתן מגיל 55, או לאנשים עם מוגבלות בתנאים נפרדים.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('מענק כללי: ההכנסה ' + (ok ? 'בתוך הטווח' : 'מחוץ לטווח') + ' (יותר מ-' + money(range[0]) + ' ופחות מ-' + money(range[1]) + ' בחודש).');
        if (ok) lines.push('הכנסות של בן או בת הזוג והכנסות נוספות יכולות להקטין את הסכום.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('מענק לפעוט: ההכנסה ' + (inc > t[0] && inc < t[1] ? 'בתוך הטווח, עד 500 ₪ לכל פעוט' : 'מחוץ לטווח') + ' (יותר מ-' + money(t[0]) + ' ופחות מ-' + money(t[1]) + ').');
      }
      lines.push('זו בדיקה ראשונית. את הזכאות והסכום קובעת רשות המסים.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['כתבו מחיר מכירה ומחיר קנייה.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['רווח לפני הצמדה למדד: ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('לפי שתי התשובות ומחיר המכירה, אתם עומדים בתנאים העיקריים לפטור דירה יחידה. עדיין חובה להצהיר ולבקש את הפטור.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('חישוב ליניארי: רק כ-' + Math.round(part * 100) + '% מהרווח, החלק משנת 2014, נכנס לחישוב.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('המחיר עולה על תקרת הפטור (' + money(CEIL) + '): חייב בערך ' + Math.round(over * 100) + '% מהשבח.');
      }
      lines.push('הערכה גסה של המס, 25%: ' + money(gain * part * 0.25) + '.');
      lines.push('לא כולל הצמדה למדד (שמקטינה את המס), מס יסף, פחת והקלות אישיות.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'עוד ' + days + ' ימים לערב פסח תשפ"ז, יום רביעי 21.4.2027.' : 'ערב פסח תשפ"ז היה ב-21.4.2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'חמץ מכור · לא לגעת';
        box.appendChild(d);
      }
    };
    on('[data-g75-n]', 'input', signs);
    on('[data-g75-print]', 'click', function () {
      document.body.classList.add('g75-printing');
      window.print();
      document.body.classList.remove('g75-printing');
    });
    on('[data-g75-ics]', 'click', function () {
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chametz//HE', 'BEGIN:VEVENT', 'UID:chametz-5787@hakelim.com',
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:מכירת חמץ: לוודא שמילאתם הרשאה',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('התזכורת ירדה. פתחו את הקובץ כדי להוסיף ליומן.');
    });
    signs();
  }
})();
