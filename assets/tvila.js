/* טבילת כלים: כותבים שם של כלי. נוצר ע"י tools/gen_tvila.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת ';
  var CODES = {"b": ["טובלים, בברכה", true], "e": ["אפשר פשוט קניין אודיתא במקום טבילה, כשהמים עלולים לקלקל", false], "n": ["לא צריך טבילה", false], "l": ["אפשר להקל בלי טבילה", false], "o": ["לא חייב. יש מחמירים לטבול בלי ברכה", false], "c": ["תלוי. קראו את הפירוט", false], "q": ["שאלו רב", false]};
  var ITEMS = [["מכשיר חשמלי","חשמל כלי חשמלי מכשירים חשמליים קניין אודיתא אודייתא","e","במכשירים חשמליים הרב ממליץ להקנות את הכלי לגוי ולהשתמש בו ככלי שאול.","https://ravazriel.co.il/shela-45781.html",0],["כלי מתכת","מתכת ווק נירוסטה אלומיניום ברזל כסף נחושת פח סיר סירים מחבת מצקת סכום מזלג כפית טפלון","b","כלי מתכת שבאים במגע עם אוכל טובלים בברכה.","https://ravazriel.co.il/shela-20721.html",1],["כלי זכוכית","זכוכית כוס כוסות צלחת צלחות קערה קנקן","b","כלי זכוכית חייבים בטבילה מדרבנן ומברכים עליהם.","https://ravazriel.co.il/t-04.05.10.html#q38929",1],["כלי פלסטיק","פלסטיק קופסה קופסאות אחסון","n","המנהג הרווח היום שלא טובלים כלי פלסטיק.","https://ravazriel.co.il/shela-46479.html",1],["כלי עץ","עץ קרש חיתוך","n","כלי עץ פטורים מטבילה.","https://ravazriel.co.il/t-04.05.03.html#q46638",1],["סיליקון","סליקון תבנית סיליקון","n","כלי סיליקון אינם צריכים טבילה.","https://ravazriel.co.il/t-04.05.03.html#q36352",1],["מלמין","מלמינה","n","כלי מלמין אינם צריכים טבילה.","https://ravazriel.co.il/t-04.05.03.html#q45299",1],["קרמיקה","קרמי צלחת קרמיקה ספל","n","כלים מקרמיקה אינם טעונים טבילה.","https://ravazriel.co.il/t-04.05.03.html#q44314",1],["פורצלן וחרסינה","פורצלן חרסינה כוס חרסינה","n","לפורצלן דין חרס ואין צורך בטבילה.","https://ravazriel.co.il/shela-44360.html",1],["כלי חרס","חרס חרס מצופה חרס מזוגג","o","כלי חרס, גם מצופה, אינו חייב. יש מחמירים לטבול בלי ברכה.","https://ravazriel.co.il/t-04.05.03.html#q44508",1],["אבן שמוט","אבן שאמוט שמוט","n","אין חיוב טבילה למוצרים מחומר כזה.","https://ravazriel.co.il/t-04.05.09.html#q30864",0],["צלחות קורל","קורל","b","דינן ככלי זכוכית לכל דבר.","https://ravazriel.co.il/t-04.04.11.html#q35796",0],["טוסטר","מצנם טוסטר אובן לחיצה","e","טוסטר כמו סיר וצריך טבילה. אם יש חשש שיתקלקל, מקנים אותו לגוי בקניין אודיתא ומשתמשים בו כשאול.","https://ravazriel.co.il/shela-44430.html",0],["קומקום חשמלי","קומקום מים חשמלי","e","קומקום חייב בטבילה, גם פלסטיק עם מתכת בפנים. מפני החשש שיתקלקל אפשר להקנות אותו לגוי.","https://ravazriel.co.il/t-04.05.10.html#q44626",0],["מיחם","מחם מיחם שבת","e","מיחם חייב בטבילה. אם יש סיכון שיהרס, מקנים לגוי.","https://ravazriel.co.il/shela-26989.html",0],["פלטה של שבת","פלטה פלאטה","n","אין צורך בטבילה.","https://ravazriel.co.il/t-04.05.03.html#q35793",0],["מקציף חלב","מקציף","e","הכלי צריך טבילה. מה שאי אפשר לטבול, עושים לו קניין אודיתא.","https://ravazriel.co.il/t-04.05.10.html#q39124",0],["בלנדר ומוט בלנדר","בלנדר בלנדר מוט","e","הסכין ממתכת ולכן חייבים בטבילה. אם המנוע עלול להתקלקל, מקנים לגוי.","https://ravazriel.co.il/shela-28849.html",0],["מיקסר","מערבל לישה","c","אם כלי המתכת עומדים בפני עצמם, המיקסר מפלסטיק פטור וטובלים את כלי המתכת. אם אפשר להשתמש בהם רק כשהם מחוברים, כולו כלי אחד.","https://ravazriel.co.il/shela-35544.html",0],["מכונת קפה","אספרסו מכונת אספרסו","e","חייבת בטבילה. כשאי אפשר לטבול אותה, מקנים לגוי ומשתמשים כשאול.","https://ravazriel.co.il/shela-22655.html",0],["גריל נינג׳ה","נינגה נינג'ה","c","טובלים את התבנית ואת הרשת שעליהן מניחים את האוכל.","https://ravazriel.co.il/t-04.06.10.html#q42287",0],["תבנית ורשת של תנור","תבנית תנור מגש אפייה רשת תנור","b","תבנית שמבשלים בה חייבת בטבילה, גם עם נייר אפייה. אם רק מניחים עליה תבנית חד פעמית, אין חובה.","https://ravazriel.co.il/t-04.05.09.html#q30248",0],["רשת מנגל","מנגל גריל פחמים רשת","b","רשת מנגל כמו סיר, טובלים בברכה.","https://ravazriel.co.il/t-04.05.09.html#q44026",0],["מנגל חד פעמי","מנגל חד פעמי רשת חד פעמית","c","קשה מאוד לפטור את הרשת מטבילה, אף שהיא חד פעמית.","https://ravazriel.co.il/t-04.05.09.html#q44749",0],["תבנית אלומיניום חד פעמית","תבנית חד פעמית אלומיניום חד פעמי","c","קשה להקל. כדאי לקנות תבניות עם חותמת כשרות.","https://ravazriel.co.il/shela-44275.html",0],["מכשיר פופקורן","פופקורן","e","מכשיר שגופו נירוסטה: לפי התיאור צריך טבילה.","https://ravazriel.co.il/t-04.05.06.html#q17786",0],["כוס תרמית ותרמוס","תרמי טרמוס תרמוס טרמי","b","כוס עם מתכת מבפנים טובלים. תרמוס ובקבוק שתייה ממתכת או זכוכית טובלים בברכה.","https://ravazriel.co.il/t-04.05.10.html#q23403",0],["צנצנת לשימוש חוזר","צנצנת צנצנות בקבוק ריבה דבש","l","צנצנת או בקבוק זכוכית של מזון שנגמר: אפשר להקל.","https://ravazriel.co.il/t-04.05.08.html#q45875",0],["צנצנת תבלינים או חמוצים","תבלינים חמוצים","b","כלי זכוכית לתבלינים או לחמוצים צריך טבילה.","https://ravazriel.co.il/t-04.05.03.html#q44881",0],["מלחייה ומטחנת תבלין","מלחיה מלחייה מטחנה פלפל מלח","b","מלחייה מזכוכית ומטחנת מלח או פלפל צריכות טבילה.","https://ravazriel.co.il/t-04.05.10.html#q16973",0],["צלחת מיקרוגל","מיקרוגל צלחת מסתובבת","n","לרוב לא מניחים עליה אוכל ישירות, ולכן אין צורך.","https://ravazriel.co.il/t-04.02.01.05.html#q45892",0],["מגש לחלות מזכוכית","מגש חלות תחתית","b","המגש צריך טבילה.","https://ravazriel.co.il/t-04.05.03.html#q41846",0],["כוס מנר נשמה","נר נשמה נרות","c","אם מחליטים להפוך אותה לכוס שתייה, מסתבר שיש לטבול לפני השימוש.","https://ravazriel.co.il/t-04.05.03.html#q45357",0],["משקל מטבח","משקל דיגיטלי שקילה","n","משקל שמשטחו מתכת או זכוכית: הרב לא היה מצריך טבילה.","https://ravazriel.co.il/t-04.05.06.html#q18996",0],["קולפן","קולפן ירקות מקלף","b","קולפן לפירות וירקות שנאכלים כמות שהם דינו כסכין. קולפן לתפוחי אדמה בלבד אינו צריך.","https://ravazriel.co.il/shela-21227.html",0],["סכין","סכינים אולר להב","b","אסור להשתמש בסכין ובשאר הכלים שטעונים טבילה לפני שטבלו.","https://ravazriel.co.il/t-04.05.12.html#q41104",0],["מספריים למטבח","מספריים מספרים","b","מספריים לחיתוך בשר או דגים טובלים.","https://ravazriel.co.il/t-07.02.01.06.html#q37272",0],["פותחן קופסאות ובקבוקים","פותחן פותחן יין","n","אין צורך לטבול פותחן.","https://ravazriel.co.il/shela-40536.html",0],["מסננת של כיור","כיור מסננת כיור","n","מסננת של כיור אינה צריכה טבילה.","https://ravazriel.co.il/shela-22066.html",0],["מתקן לייבוש כלים","מתקן כלים ייבוש","n","אם לא משתמשים בו לאוכל אלא להניח כלים, לא צריך.","https://ravazriel.co.il/t-04.05.10.html#q1871",0],["קרש חיתוך עם ידית ברזל","קרש חיתוך ידית","n","קרש עץ עם ידית ברזל בצד: אין צורך.","https://ravazriel.co.il/t-04.05.04.html#q44821",0],["מכסה של סיר","מכסה מכסים","c","סיר ומכסה שכל אחד עומד בפני עצמו: מברכים בלשון רבים. מכסה פלסטיק לכלי זכוכית: ראוי לטבול גם אותו.","https://ravazriel.co.il/t-04.05.10.html#q10760",0],["ספק אם הכלי כבר הוטבל","ספק שכחתי הוטבל","c","כלי מתכת: טובלים שוב בברכה. כלי זכוכית: אין צורך להחמיר.","https://ravazriel.co.il/shela-39625.html",0],["לא יודעים אם זכוכית או חרסינה","לא יודע חומר ספק חומר","c","צריך לברר. אם אחרי בירור נשאר ספק, אפשר להשתמש כך.","https://ravazriel.co.il/t-04.05.03.html#q42168",0],["כלי שיהודי ייצר","תוצרת יהודי יצרן יהודי","n","כלי שנעשה בידי יהודי אין צורך להטבילו.","https://ravazriel.co.il/shela-11339.html",0]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['כוס', 'צלחת', 'תבנית', 'קופסה', 'קופסת', 'רשת', 'מגש', 'כף', 'בקבוק', 'קערה', 'ספל'];
  var FILLER = ['חשמלי', 'חשמלית', 'חדש', 'חדשה', 'קטן', 'קטנה', 'גדול', 'גדולה', 'לחץ', 'שבת', 'פסח', 'מטבח', 'אני', 'קניתי', 'יש', 'מה', 'דין'];
  var SOFT = ['עץ', 'פלסטיק', 'סיליקון', 'קרמיקה', 'חרס', 'חרסינה', 'פורצלן', 'מלמין'];
  var MATERIALS = SOFT.concat(['זכוכית', 'מתכת', 'נירוסטה', 'אלומיניום', 'ברזל', 'טפלון', 'נחושת', 'כסף']);
  function words(s) {
    return norm(s).split(' ').filter(function (w) { return w.length > 1 && ['של', 'עם', 'את', 'ואת', 'כלי', 'כלים', 'האם', 'צריך', 'לטבול', 'טבילה', 'טבילת'].indexOf(w) < 0; });
  }
  function hit(w, k) {
    if (w === k) return 3;
    if (w.length > 2 && (w.charAt(0) === 'ה' || w.charAt(0) === 'ו') && w.slice(1) === k) return 3;
    return w.length > 2 && k.indexOf(w) === 0 ? 1 : 0;
  }
  function find(q) {
    var ws = words(q), out = [];
    ITEMS.forEach(function (it) {
      var keys = norm(it[0] + ' ' + it[1]).split(' '), score = 0, got = 0;
      if (it[0].indexOf('ידית') >= 0 && !/ידית|ברזל/.test(q)) return;
      ws.forEach(function (w) {
        var best = 0;
        keys.forEach(function (k) { best = Math.max(best, hit(w, k)); });
        if (best) { got++; score += best * (GENERIC.indexOf(w) < 0 ? 10 : 5); }
      });
      if (!got) return;
      var mats = ws.filter(function (w) { return MATERIALS.indexOf(w) >= 0; });
      var has = function (w) { return keys.some(function (k) { return hit(w, k); }); };
      if (mats.length && it[5] && !mats.some(has)) return;
      if ((it[2] === 'b' || it[2] === 'l') && mats.some(function (w) { return SOFT.indexOf(w) >= 0 && !has(w); })) return;
      if (ws.some(function (w) { return !has(w) && MATERIALS.indexOf(w) < 0 && FILLER.indexOf(w) < 0 && GENERIC.indexOf(w) < 0; })) return;
      if (norm(it[0]) === norm(q)) score += 100;
      if (got === ws.length) score += 15;
      if (!it[5]) score += 2;
      if (it[0].indexOf('מכסה') === 0 && q.indexOf('מכס') < 0) score -= 8;
      out.push([score, it]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    var top = out.length ? out[0][0] : 0;
    return out.filter(function (x) { return x[0] >= top - 12; }).slice(0, 4).map(function (x) { return x[1]; });
  }
  function blessing(n) { return OPEN + (Number(n) > 1 ? 'כֵּלִים' : 'כְּלִי'); }
  if (typeof module !== 'undefined') module.exports = { find: find, blessing: blessing, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-tvila]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tv="' + n + '"]'); }
  var input = $('q'), res = $('res'), bl = $('bl'), count = $('count'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'tv-name', it[0]));
    c.appendChild(el('p', 'g49-out tv-' + it[2], CODES[it[2]][0]));
    c.appendChild(el('p', 'g49-note', it[3]));
    if (it[2] === 'e') {
      c.appendChild(el('p', 'g49-note tv-how', 'איך עושים: אומרים בפני שני עדים כשרים, שעומדים מולכם ואינם קרובים זה לזה או אליכם: "המכשיר הזה שייך ל..." ושם של גוי מסוים. הוא לא צריך להיות שם ולא לדעת. מאז משתמשים בו ככלי שאול, בלי טבילה ובלי ברכה.'));
      var h = el('p', 'g49-note');
      h.appendChild(link("https://ravazriel.co.il/shela-33124.html", 'תשובת הרב: איך עושים קניין אודיתא', 'gold'));
      c.appendChild(h);
    }
    var p = el('p', 'g49-note');
    p.appendChild(link(it[4], 'לתשובת הרב המלאה', 'gold'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'tv-item');
      c.appendChild(el('p', 'g49-out tv-q', 'שאלו רב'));
      c.appendChild(el('p', 'g49-note', 'לא מצאנו תשובה ברורה של הרב על "' + q + '". נסו שם אחר או את שם החומר (מתכת, זכוכית, פלסטיק), או שאלו את הרב.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, האם ' + q + ' צריך טבילה?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) { res.appendChild(card(it)); });
    var first = list[0];
    bl.hidden = !(first && CODES[first[2]][1]);
    if (first) {
      text = first[0] + ': ' + CODES[first[2]][0] + '. ' + first[3];
      if (!bl.hidden) { $('bless').textContent = blessing(count.value); text += '\n' + blessing(count.value); }
      text += '\n(לפי הרב שאול עזריאל) https://hakelim.com/kodesh/brachot/tvilat-kelim/';
    }
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  count.addEventListener('input', draw);
  box.querySelectorAll('[data-tv-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-tv-pick'); draw(); });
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
