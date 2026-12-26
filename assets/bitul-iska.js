// מכתב ביטול עסקה (/kelim/mismach/bitul-iska/) – מועד אחרון, דמי ביטול ומכתב, למנוע assets/mismach.js.
// חוק הגנת הצרכן, תשמ"א-1981, ס' 13ד (עסקה מתמשכת), 14ג (מכר מרחוק), 14ג1 (אזרח ותיק, אדם עם מוגבלות, עולה חדש),
// 14ה (דמי ביטול), 31א (פיצוי לדוגמה) ותקנות ביטול עסקה. נבדק 26.12.2026 (נבו, כל זכות). לא ייעוץ משפטי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function add(d, days, months) { var x = new Date(d); if (months) x.setMonth(x.getMonth() + months); x.setDate(x.getDate() + (days || 0)); return x; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('he-IL'); }
  var STORE2 = { cloth: 'ביגוד, הנעלה או תכשיט (עד 3,000 ₪)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 ימי עסקים מיום משלוח הדואר הרשום' : '3 ימי עסקים מיום ההודעה';
      notes.push('עסקה מתמשכת (מנוי, חוג, תקשורת) אפשר לבטל בכל עת. החיוב נפסק תוך ' + stop + '.');
      notes.push('תשלום מראש על תקופה שלא ניצלתם מוחזר. קנס יציאה – רק אם נקבע בחוזה והוא סביר, ובחוזי תקשורת מאוגוסט 2011 אין קנס.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'בבית עסק: ' + STORE2.cloth + ' – יומיים.' : 'בבית עסק: חשמל, אלקטרוניקה, ריהוט, שעון ומוצר באריזה סגורה – 14 יום.');
        notes.push('בקנייה בחנות ההחזרה היא למוצר מעל 50 ₪ שלא נפגם ולא נעשה בו שימוש. אין החזרה למזון, תוספים, הלבשה תחתונה ומוצר בהזמנה אישית.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'אזרח ותיק, אדם עם מוגבלות או עולה חדש, אחרי שיחה עם העוסק: 4 חודשים לביטול.' : '14 יום מקבלת המוצר או מסמך הגילוי, המאוחר מביניהם. בשירות – 14 יום מהעסקה.');
        if (prot && !v.talk) notes.push('התקופה המוארכת של 4 חודשים במכר מרחוק חלה רק אם הייתה שיחה (בטלפון או באופן אלקטרוני) עם העוסק לפני העסקה.');
        if (v.travel) notes.push('נופש, מלון, אירוע ובילוי: אפשר לבטל רק אם נשארו לפחות 7 ימים שאינם ימי מנוחה לפני מועד השירות.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">אפשר לבטל בכל עת</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'עד ' + fmt(r.last) : 'המועד עבר ב-' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'נשארו ' + r.left + ' ימים' : r.left === 1 ? 'נשאר יום אחד' : r.left === 0 ? 'היום האחרון!' : r.defect ? 'במוצר פגום יש זכויות נוספות – אל תוותרו' : 'בדקו אם יש מדיניות נדיבה יותר של העסק') + '</p>';
    else h += '<p class="pt-sub">כתבו את תאריך העסקה ותקבלו את המועד האחרון.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'ביטול בגלל פגם או אי-התאמה: <b>בלי דמי ביטול</b>.' : 'דמי ביטול לכל היותר: <b>₪' + money(r.fee) + '</b> (5% או 100 ₪, הנמוך). ההחזר תוך 14 יום.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'הודעה על ביטול עסקה',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'תאריך: ' + fmt(new Date()) });
      B.push({ p: 'לכבוד: ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'מאת: ' + v.or('name') + ', ת"ז ' + v.or('pid') + (v.phone ? ', טלפון ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', מספר לקוח/הזמנה ' + v.num : '') + (v.deal ? ', מיום ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'הודעה על ביטול עסקה' : mode === 'remind' ? 'תזכורת ודרישה לפני תביעה' : 'דרישה להחזר חיובים אחרי ביטול';
      B.push({ p: 'הנדון: ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'אני מודיע/ה על ביטול העסקה המתמשכת ' : 'אני מודיע/ה על ביטול העסקה לרכישת ') + what + (r.price ? ' בסך ₪' + money(r.price) : '') + ', לפי חוק הגנת הצרכן, התשמ"א-1981' + (r.t === 'ongoing' ? ' (סעיף 13ד).' : r.t === 'remote' ? ' (סעיף 14ג' + (r.prot && v.talk ? '1' : '') + ').' : ' ותקנות הגנת הצרכן (ביטול עסקה).') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'אני זכאי/ת לתקופת ביטול מוארכת כאזרח/ית ותיק/ה, אדם עם מוגבלות או עולה חדש/ה, ואציג תעודה לפי דרישה.' });
        if (r.defect) B.push({ p: 'הביטול הוא בשל פגם, אי-התאמה או אי-אספקה, ולכן אין לגבות ממני דמי ביטול.' });
        if (v.reason) B.push({ p: 'הסיבה (לפי בחירתי): ' + v.reason });
        B.push({ p: 'אבקש:' });
        if (r.t === 'ongoing') {
          B.push({ n: 'להפסיק את כל החיובים תוך ' + (v.how === 'mail' ? '6 ימי עסקים' : '3 ימי עסקים') + ' מקבלת הודעה זו.' });
          B.push({ n: 'להחזיר לי כל סכום ששולם מראש על תקופה שלאחר הביטול.' });
        } else {
          B.push({ n: 'לבטל את העסקה ולהחזיר לי את התשלום תוך 14 יום' + (r.defect ? ', בלי ניכוי.' : (r.fee ? ', בניכוי דמי ביטול של ₪' + money(r.fee) + ' לכל היותר.' : '.')) });
          B.push({ n: 'לבטל כל חיוב עתידי, כולל תשלומים בכרטיס האשראי.' });
        }
        B.push({ n: 'לשלוח אישור בכתב על הביטול ועל מועד כניסתו לתוקף.' });
      } else if (mode === 'remind') {
        B.push({ p: 'ביום ' + (fmt(pd(v.sent)) || '_______') + ' הודעתי לכם על ביטול העסקה, ועד היום לא קיבלתי את מה שמגיע לי.' });
        B.push({ p: 'אבקש להשלים את הביטול ואת ההחזר' + (r.price ? ' בסך ₪' + money(r.price - r.fee) : '') + ' תוך 14 יום, ולאשר זאת בכתב.' });
        B.push({ p: 'אם לא אקבל מענה, אשקול להגיש תביעה, לרבות בקשה לפיצוי לדוגמה לפי סעיף 31א לחוק הגנת הצרכן.' });
      } else {
        B.push({ p: 'ביטלתי את העסקה ביום ' + (fmt(pd(v.sent)) || '_______') + ', ואף על פי כן חויבתי ב-₪' + (v.over || '_______') + '.' });
        B.push({ p: 'אבקש להחזיר לי את הסכום תוך 14 יום, להפסיק כל חיוב נוסף, ולאשר זאת בכתב.' });
        B.push({ p: 'אם החיוב לא יוחזר, אפנה גם לחברת האשראי או לבנק בבקשה להכחשת החיוב, ואשקול תביעה.' });
      }
      B.push({ p: 'בברכה,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('לפי התאריך שכתבתם, תקופת הביטול בחוק כבר עברה. בדקו אם העסק מאפשר יותר, או אם יש פגם או הטעיה.');
      W.push('שמרו הוכחת משלוח: צילום מסך, אישור מייל, או אסמכתה מדואר רשום. זה מכתב לדוגמה ולא ייעוץ משפטי.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'מנוי לחדר כושר'], cell: ['ongoing', 'מנוי סלולר'], net: ['ongoing', 'שירות אינטרנט / טלוויזיה'],
    app: ['ongoing', 'מנוי לאפליקציה או לשירות דיגיטלי'], course: ['ongoing', 'מנוי לחוג / קורס מתמשך'], online: ['remote', 'מוצר שקניתי באתר'], phone: ['remote', 'עסקה שנעשתה בשיחת טלפון']
  };
  [].forEach.call(document.querySelectorAll('[data-quick]'), function (b) {
    b.addEventListener('click', function () {
      var q = QUICK[b.getAttribute('data-quick')];
      [].forEach.call(f.elements.type, function (r) { r.checked = r.value === q[0]; });
      f.elements.what.value = q[1]; toggles(); if (window.mdRender) window.mdRender();
      if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'quick' });
    });
  });
  var ics = $('ba-ics');
  if (ics) ics.addEventListener('click', function () {
    var p = function (n) { return ('0' + n).slice(-2); }, d = add(new Date(), 14);
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:ביטול עסקה – לבדוק שההחזר הגיע ושאין חיוב נוסף', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-bitul.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'ics' });
  });
  function toggles() {
    var t = f.elements.type.value, m = f.elements.mode.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) {
      el.hidden = !el.getAttribute('data-k').split(' ').some(function (k) { return k === t || k === m; });
    });
  }
  f.addEventListener('change', toggles); toggles();
})();
