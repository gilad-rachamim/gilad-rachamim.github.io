/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"clean": "מספיק ניקוי טוב", "heat": "אפשר: מנקים ומחממים חזק", "boil": "אפשר: מנקים ומרתיחים מים", "hag": "צריך הגעלה", "flame": "ליבון בלהבה", "no": "אי אפשר להכשיר", "dep": "תלוי. קראו את הפירוט"};
  var ITEMS = [["תנור לא כשר או יד שנייה","תנור טרף אפייה","heat","מנקים היטב, כולל התבניות, ומפעילים על חום גבוה כשעה יחד עם התבניות.","https://ravazriel.co.il/t-04.04.03.html#q27176"],["תנור בין בשרי לחלבי","תנור בשרי חלבי מבשרי לחלבי מחלבי לבשרי","heat","לא צריך לחכות 24 שעות. מנקים את חלל התנור, מחליפים תבניות ומפעילים ריק כחצי שעה.","https://ravazriel.co.il/shela-39808.html"],["תנור פירוליטי","תנור פירוליטי ניקוי עצמי","heat","הניקוי העצמי הוא הכשרה טובה. אחרי ניקוי טוב אפשר להסתפק גם בתוכנית הקצרה.","https://ravazriel.co.il/shela-45378.html"],["תבניות ורשת של תנור","תבנית תבניות רשת תנור אפייה מגש טרף","heat","מנקים היטב ומכניסים לתנור נקי על חום גבוה. אין צורך בליבון.","https://ravazriel.co.il/t-04.02.01.01.html#q44935"],["תבנית אמייל","אמאייל אמייל תבנית מצופה","dep","כלי מתכת מצופה אמייל אפשר להכשיר. כלי חרס מצופה: לא.","https://ravazriel.co.il/t-04.05.03.html#q43699"],["מיקרוגל","מיקרוגל מיקרו מקרוגל טרף בשרי חלבי","clean","מנקים היטב את החלל והמשטח וזה מספיק. אפשר גם להרתיח בתוכו כוס מים עם מעט סבון.","https://ravazriel.co.il/t-04.02.01.06.html#q44552"],["מיקרוגל עם גריל","מיקרוגל מיקרו גריל","heat","מנקים היטב ומפעילים אותו ריק על מצב גריל.","https://ravazriel.co.il/t-04.02.01.07.html#q43647"],["צלחת של מיקרוגל","צלחת מיקרוגל מיקרו מסתובבת זכוכית","clean","הצלחת מזכוכית, ולכן מספיקה שטיפה.","https://ravazriel.co.il/t-04.02.01.05.html#q43815"],["טוסטר וטוסטר אובן","טוסטר אובן מצנם לחיצה","dep","רק אם אפשר לנקות לגמרי, כולל כל החורים, ואז מפעילים ריק. ברוב המקרים אי אפשר. לפסח: לא מכשירים טוסטר, מנקים ומצניעים.","https://ravazriel.co.il/shela-43558.html"],["כיריים גז וחצובות","כיריים גז חצובה חצובות","clean","ניקוי טוב מספיק. המחמיר יערה על החצובות מים חמים. בלי ליבון.","https://ravazriel.co.il/shela-43758.html"],["כיריים אינדוקציה וחשמליות","כיריים אינדוקציה חשמלית חשמליות קרמיות","clean","מנקים היטב עם מים וסבון ודי בזה.","https://ravazriel.co.il/t-05.09.02.03.html#q43687"],["כיור","כיור נירוסטה חרסינה","clean","ניקוי טוב מספיק. המחמיר יערה על הקרקעית מים רותחים.","https://ravazriel.co.il/shela-43621.html"],["שיש","שיש גרניט משטח מטבח","clean","מנקים. אם אפשר לערות מים רותחים מה טוב, ואם לא, זה לא מעכב. לא צריך לחכות 24 שעות.","https://ravazriel.co.il/t-05.09.02.06.html#q44471"],["שולחן","שולחן עץ פינת אוכל","clean","מנקים היטב. אם אפשר לערות מים רותחים מה טוב.","https://ravazriel.co.il/t-05.09.02.03.html#q43826"],["מקרר ומקפיא","מקרר מקפיא פריזר","clean","ניקוי יסודי, שלא יישאר חמץ, גם לא דבוק. זה הכול.","https://ravazriel.co.il/t-04.10.01.01.html#q40160"],["מדיח כלים","מדיח כלים","heat","מנקים היטב, גם את המסנן, ומפעילים ריק על החום הגבוה ביותר. מדיח אינו תחליף להגעלה של כלים.","https://ravazriel.co.il/t-05.09.02.09.html#q43909"],["פלטה של שבת","פלטה פלאטה שבת","clean","מנקים היטב ומכסים בנייר כסף.","https://ravazriel.co.il/shela-43748.html"],["מיחם","מיחם מחם שבת","clean","מנקים וזה מספיק. אם מניחים עליו לחם או חמץ ישירות, שאלו רב: המכסה דורש דין אחר.","https://ravazriel.co.il/t-05.09.02.03.html#q43814"],["קומקום חשמלי","קומקום מים חשמלי","boil","מנקים מבחוץ, ממלאים מים מעט מעל הקו הרגיל ומרתיחים.","https://ravazriel.co.il/shela-9728.html"],["מכונת קפה של קפסולות","מכונת קפה קפסולות אספרסו נספרסו","clean","מנקים ומפעילים בלי קפסולה.","https://ravazriel.co.il/t-04.04.09.html#q44066"],["מכונת קפה טוחנת","מכונת קפה טוחנת פולים מטחנה","clean","אם השתמשו רק בקפה שחור וחלב רגיל, מספיק לנקות היטב.","https://ravazriel.co.il/t-04.04.09.html#q43911"],["בלנדר ומעבד מזון","בלנדר מעבד מזון מוט נינג׳ה נינג'ה סכינים להבים","dep","הסכינים טעונים הגעלה, לשאר החלקים מספיק ניקוי. אחרי משקאות חלב קרים, לשייק פרווה, מספיק לנקות.","https://ravazriel.co.il/shela-43836.html"],["מיקסר וקערת לישה","מיקסר מערבל קערה בצק התפחה","dep","המכשיר: ניקוי טוב, גם בסדקים. קערה שמתפיחים בה בצק: הגעלה.","https://ravazriel.co.il/t-04.04.09.html#q36410"],["גריל נינג׳ה","גריל נינג׳ה נינגה נינג'ה","heat","מנקים היטב ומפעילים על חום גבוה.","https://ravazriel.co.il/t-04.04.09.html#q32579"],["מנגל גז","מנגל גז גריל","heat","מנקים היטב את הרשת והמכסה ומפעילים כשהוא סגור על חום גבוה.","https://ravazriel.co.il/t-05.09.02.08.html#q46449"],["רשת מנגל פחמים","רשת מנגל פחמים צלייה","flame","מסירים לכלוך גדול ומכניסים את הרשת ללהבות עד שהיא רותחת ממש.","https://ravazriel.co.il/shela-41750.html"],["סיר (הגעלה)","סיר סירים קדרה הגעלה מתכת נירוסטה אלומיניום","hag","מכניסים לתוך סיר מים מבעבעים שעל האש. למלא את הסיר במים רותחים לא מועיל.","https://ravazriel.co.il/shela-12195.html"],["סיר לחץ","סיר לחץ","hag","דינו כמו כל סיר רגיל: הגעלה.","https://ravazriel.co.il/t-04.04.10.html#q40165"],["סכו״ם","סכום סכו״ם מזלג כף כפית מצקת סכין","hag","מגעילים. גם סכו״ם שחציו פלסטיק.","https://ravazriel.co.il/t-04.04.12.html#q43822"],["מחבת טפלון","מחבת טפלון סיר טפלון ציפוי","hag","מגעילים. אין צורך בליבון.","https://ravazriel.co.il/shela-44060.html"],["מחבת ברזל יצוק","מחבת ברזל יצוק סיר ברזל","hag","מנקים היטב, גם את הפיח, ומגעילים בתוך כלי.","https://ravazriel.co.il/t-04.04.01.html#q35551"],["כלי זכוכית","זכוכית כוס כוסות צלחת צלחות קערה קורל","clean","לא צריכים הכשרה, מספיק ניקוי. צלחות עם עיטורים בולטים, לפי הרב, צריכות הגעלה.","https://ravazriel.co.il/t-04.04.11.html#q39780"],["פיירקס","פיירקס פרייקס תבנית זכוכית","clean","פיירקס זה זכוכית: רחיצה טובה.","https://ravazriel.co.il/shela-4996.html"],["כלי פלסטיק וסיליקון","פלסטיק סיליקון סליקון קופסה קופסאות קערה תבנית","hag","אפשר להכשיר בהגעלה, בתנאי שאין חריצים עמוקים. בכלי קיבול גדול עירוי לא מועיל.","https://ravazriel.co.il/t-05.09.02.11.html#q12900"],["קרש חיתוך","קרש חיתוך עץ פלסטיק","clean","מנקים היטב. אם יש בו חריצים שאי אפשר לנקות, לא משתמשים בו.","https://ravazriel.co.il/t-04.02.04.03.html#q43965"],["כף עץ","כף עץ מקל תרווד","hag","מגעילים. אם יש בקעים שאי אפשר לנקות, אי אפשר להכשיר.","https://ravazriel.co.il/shela-39241.html"],["כלי חרס","חרס חרס מצופה","no","חכמים גזרו שאי אפשר להכשיר כלי חרס, גם לא בכבשן.","https://ravazriel.co.il/t-04.05.05.html#q44897"],["קרמיקה","קרמי צלחת קרמיקה ספל","no","אי אפשר להכשיר. אפשר לאכול בהן דברים לא חמים.","https://ravazriel.co.il/t-04.04.11.html#q41702"],["פורצלן וחרסינה","פורצלן חרסינה צלחת כוס","no","דינם כחרס. כלי חרסינה שמחממים בהם אוכל אי אפשר להכשיר.","https://ravazriel.co.il/t-04.05.03.html#q46145"]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['כוס', 'צלחת', 'תבנית', 'קופסה', 'רשת', 'קערה', 'ספל', 'מכונת', 'כלי'];
  var FILLER = ['איך', 'מכשירים', 'להכשיר', 'הכשרת', 'אפשר', 'לפסח', 'פסח', 'חדש', 'חדשה', 'קטן', 'גדול', 'מטבח', 'אני', 'יש', 'מה', 'דין', 'לא', 'כשר', 'שלי'];
  var HARD = ['עץ', 'פלסטיק', 'סיליקון', 'קרמיקה', 'חרס', 'חרסינה', 'פורצלן', 'אמייל', 'זכוכית'];
  var STOP = ['של', 'עם', 'את', 'כלים', 'האם', 'צריך', 'או', 'ו'];
  function words(s) {
    return norm(s).split(' ').filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; });
  }
  function hit(w, k) {
    if (w === k) return 3;
    if (w.length > 2 && 'הולמב'.indexOf(w.charAt(0)) >= 0 && w.slice(1) === k) return 3;
    return w.length > 2 && k.indexOf(w) === 0 ? 1 : 0;
  }
  function find(q) {
    var ws = words(q), out = [];
    ITEMS.forEach(function (it) {
      var keys = words(it[0] + ' ' + it[1]), score = 0, got = 0;
      var has = function (w) { return keys.some(function (k) { return hit(w, k); }); };
      ws.forEach(function (w) {
        var best = 0;
        keys.forEach(function (k) { best = Math.max(best, hit(w, k)); });
        if (best) { got++; score += best * (GENERIC.indexOf(w) < 0 ? 10 : 5); }
      });
      if (!got) return;
      /* חומר שהפריט לא עוסק בו, או מילה לא מוכרת: לא מנחשים */
      if (ws.some(function (w) { return !has(w) && (HARD.indexOf(w) >= 0 || (FILLER.indexOf(w) < 0 && GENERIC.indexOf(w) < 0)); })) return;
      if (norm(it[0]) === norm(q)) score += 100;
      if (got === ws.length) score += 15;
      if (words(it[0]).some(function (k) { return ws.some(function (w) { return hit(w, k) === 3; }); })) score += 4;
      out.push([score, it]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    var top = out.length ? out[0][0] : 0;
    return out.filter(function (x) { return x[0] >= top - 10; }).slice(0, 4).map(function (x) { return x[1]; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-hechsher]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-hk="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'g49-out hk-q', 'שאלו רב'));
      c.appendChild(el('p', 'g49-note', 'לא מצאנו תשובה ברורה של הרב על "' + q + '". נסו שם קצר יותר, או שאלו את הרב.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, איך מכשירים ' + q + '?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'hk-name', it[0]));
      c.appendChild(el('p', 'g49-out hk-' + it[2], CODES[it[2]]));
      c.appendChild(el('p', 'g49-note', it[3]));
      var p = el('p', 'g49-note');
      p.appendChild(link(it[4], 'לתשובת הרב המלאה', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, שאלה על הכשרת ' + it[0] + ': '), 'שאלה לרב', 'gold'));
      c.appendChild(p);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(לפי הרב שאול עזריאל) https://hakelim.com/kodesh/hagalat-kelim/';
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-hk-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-hk-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'הועתק'; }, function () { msg.textContent = 'לא הצלחנו להעתיק. סמנו והעתיקו ידנית.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
