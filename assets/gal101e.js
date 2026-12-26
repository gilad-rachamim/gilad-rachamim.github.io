(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'תואר ראשון', ma: 'תואר שני', phd: 'תואר שלישי ישיר או רפואה' }[deg];
      var line = function (y, pts) {
        return 'שנת ' + y + ': ' + pts + ' נקודות זיכוי' + (y === 2026 ? ', עד ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', סיום ב-' + end + ': ההטבה ב-' + years + ' שנות מס';
      } else if (deg === 'phd') {
        head = name + ', סיום ב-' + end + ': נקודה בשנה הראשונה וחצי בשנייה';
        items = ['מתחילים ב-' + (end + 1) + ' או ב-' + (end + 2) + ', לפי בחירתכם.', 'שנה ראשונה: 1 נקודה, שנה שנייה: 0.5 נקודה.'];
      } else {
        head = name + ', סיום ב-' + end + ': שנת מס אחת לבחירה';
        items = ['בוחרים בין ' + (end + 1) + ' לבין ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' נקודות זיכוי באותה שנה.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'תביעה לדמי אבטלה', lida: 'תביעה לדמי לידה', pgia: 'בקשה להפרשי דמי פגיעה', tium: 'תיאום דמי ביטוח' }[w];
      head = 'שלום, אני צריך שתשדרו לביטוח הלאומי טופס 100 עבור ' + what + '. שם: ____ תעודת זהות: ____. אשמח לאישור ולתאריך השידור. תודה.';
      items = [{
        avt: 'אפשר להגיש את התביעה בנפרד; הטופס מגיע ישירות מהמעסיק.',
        lida: 'אפשר לשדר גם בהיריון אם הפסקתן לעבוד, לא לפני 9 שבועות מהלידה המשוערת.',
        pgia: 'את בקשת ההפרשים מגישים בתוך 12 חודשים מתשלום ההפרשים.',
        tium: 'לתיאום מתקבלים טופסי 100 בשידור, למעט מקרים חריגים.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'הקלידו סכום, תשלומים ואחוזים תקינים'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'בלי ריבית: ' + fmt(s / n) + ' ₪ בחודש';
      items = ['דמי הקמה: ' + fmt(f) + ' ₪, מקבלים בפועל ' + fmt(s - f) + ' ₪',
        'בבנק: ' + fmt(m) + ' ₪ בחודש, ריבית כוללת ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'ההפרש לטובת המסלול בלי ריבית: ' + fmt(diff) + ' ₪' : 'בנתונים האלה הבנק זול יותר ב-' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'לבדיקה על עצמכם יש שתי דרכים';
        items = ['מקוונת: שירות ממשלתי אחרי הזדהות לאומית.', 'בטלפון: *3450, מענה ממוחשב 24 שעות.', 'תיק ידוע בהוצאה לפועל? בררו גם ב-*35592.'];
      } else if (w === 'child') {
        head = 'על ילד קטין בודקים בטלפון';
        items = ['*3450, מרכז השירות של רשות האוכלוסין, 24 שעות.', 'המידע ניתן על ילדים מתחת לגיל 18.'];
      } else {
        head = 'על אדם בגיר אחר אין בדיקה כזו';
        items = ['הוא בודק על עצמו, מקוון או ב-*3450.', 'זוכה בתיק הוצאה לפועל שמבקש צו מגיש טופס 506 עם תצהיר.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'הועתק.'; }, fail);
  });
})();
