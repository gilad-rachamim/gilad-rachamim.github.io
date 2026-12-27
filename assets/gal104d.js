/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('קודם יוצרים טקסט.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('הועתק.'); }, function () { status('ההעתקה נחסמה. סמנו את הטקסט והעתיקו ידנית.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('קודם יוצרים טקסט.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'עברתם על כל הצעדים. אם הסימנים נמשכים, פנו ליצרן או למוקד 119.' : 'בוצעו ' + n + ' מתוך ' + boxes.length + ' צעדים.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('ענו על שלוש השאלות.'); return; }
      var r;
      if (age === 'no') r = 'לפי התשובות: כנראה לא. המענק מיועד למי שהגיעו לגיל פרישה.';
      else if (benefit === 'none') r = 'לפי התשובות: לא בטוח. יש קבוצות נוספות (למשל מקבלי הבטחת הכנסה מגיל פרישה). בררו בטלפון *9696 או *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'לפי התשובות: נראה שאתם בקבוצת הזכאים. המענק משולם אוטומטית עם קצבת אוקטובר. אם לא הגיע, פנו ל-*6050.';
      else if (supp === 'unsure') r = 'כדאי לבדוק בתלוש או באזור האישי אם קיבלתם תוספת השלמת הכנסה באוקטובר, בנובמבר או בדצמבר.';
      else r = 'לפי התשובות: בלי השלמת הכנסה ובלי תוספת נכות, כנראה שאינכם זכאים. אם ההכנסה נמוכה, בדקו אם מגיעה לכם השלמת הכנסה.';
      out(r + '\n\nזו בדיקה כללית בלבד. ההחלטה של המוסד לביטוח לאומי.');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('כתבו שם.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'שמי ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'נולדתי' : 'שנת ומקום הלידה:') + (born ? ' בשנת ' + born : '') + (place ? ' ב' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'המשפחה שלי: ' : 'משפחה: ') + family + '.');
      if (study) p.push((first ? 'למדתי ' : 'לימודים: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'בזמן הפנוי ובלימודים אני עוסק/ת ב' : 'כיום אני עוסק/ת ב') : 'תחום עיסוק: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'אני אוהב/ת ' : 'תחביבים: ') + hobby + '.');
      if (dream) p.push((first ? 'החלום שלי: ' : 'מטרות להמשך: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('קראו, תקנו והוסיפו סיפור קטן אחד.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['יום הולדת שמח, {n}! בין הישיבות והמיילים את זו שעושה את היום נעים יותר. שתהיה לך שנה טובה, בריאה ורגועה.',
        '{n}, מזל טוב! כיף לעבוד לידך. שתמצאי השנה הרבה סיבות לחייך, גם מחוץ למשרד.',
        'ל{n} היקרה, מזל טוב ליום ההולדת. תודה על העזרה, על הסבלנות ועל הלב. שכל מה שאת נותנת יחזור אלייך.'],
      short: ['מזל טוב, {n}! שנה של בריאות, שמחה והצלחה.', 'יום הולדת שמח, {n}! כיף שאת בצוות.', '{n}, עד 120, ושהקפה תמיד יהיה חם.'],
      funny: ['מזל טוב, {n}! החלטנו שהיום את פטורה מלענות למיילים. ההחלטה לא אושרה, אבל ננסה.',
        '{n}, יום הולדת שמח! מאחלים לך שנה שבה כל ישיבה מסתיימת לפני הזמן.',
        'מזל טוב, {n}! שהמדפסת תעבוד תמיד, שהחניה תחכה לך, ושהעוגה במטבח לא תיגמר לפני שהגעת.'],
      formal: ['{n} שלום, ברכות חמות ליום הולדתך. מאחלים לך שנה של בריאות, סיפוק והצלחה בכל אשר תעשי.',
        'לכבוד {n}, מזל טוב ליום ההולדת. אנחנו מעריכים מאוד את תרומתך ומקווים להמשיך לעבוד יחד.',
        '{n}, ברכות ליום ההולדת. שתהיה שנה של עשייה ברוכה ושל זמן טוב למשפחה.'],
      team: ['{n}, מכל הצוות: מזל טוב! את חלק חשוב מאיתנו, ואנחנו שמחים שאת כאן. שנה מצוינת!',
        'כולנו יחד: יום הולדת שמח, {n}! שתהיה לך שנה מלאה בהצלחות, ושנמשיך לחגוג אותן ביחד.',
        'מזל טוב ל{n} מכל החברים בעבודה. תודה שאת תמיד מוכנה לעזור. עד 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'חברה יקרה');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nבברכה, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'סימנתם משהו שלא מחכים איתו. כאב בחזה, קוצר נשימה או עילפון: התקשרו עכשיו למד"א 101. מחשבות לפגוע בעצמכם: התקשרו לער"ן 1201, או ל-101, או גשו לחדר מיון, ואל תישארו לבד.';
      else if (n >= 5) r = 'סימנתם ' + n + ' תסמינים. זה הרבה לשאת לבד. כדאי לפנות לרופא המשפחה או לאיש טיפול, בעיקר אם זה נמשך או פוגע בתפקוד.';
      else if (n) r = 'סימנתם ' + n + ' תסמינים. תגובות כאלה מוכרות אחרי פרידה. אם הן לא נחלשות עם הזמן או מפריעות ליום-יום, פנו לאיש מקצוע.';
      else r = 'לא סימנתם תסמינים. גם אז מותר להיות עצובים.';
      out(r + '\n\nזה לא אבחון.');
      status('');
    });
  }
})();
