/* תרומות ומעשרות: כותבים פרי, ירק או מצב. נוצר ע"י tools/gen_trumot.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var BLESS = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהַפְרִישׁ תְּרוּמוֹת וּמַעַשְׂרוֹת';
  var CODES = {"b":"מפרישים, בברכה","s":"מפרישים, בלי ברכה","d":"מפרישים. ודאי שלא הופרש: בברכה. ספק: בלי ברכה","n":"לא צריך להפריש","c":"תלוי. קראו את הפירוט","q":"שאלו רב"};
  var SOURCES = [{"id":"shuk","name":"נקנה בשוק או בחנות בלי השגחה","words":["שוק","בשוק","מהשוק","דוכן","ירקן","מהירקן","בלי","ללא","קניתי"],"code":"s","note":"לפי הרב, בימינו לא בטוח שרוב הפירות שבשוק מעושרים, ולכן עד שלא יתברר מפרישים בלי ברכה.","urls":["https://ravazriel.co.il/shela-46483.html","https://ravazriel.co.il/shela-46423.html"]},{"id":"hechsher","name":"חנות עם תעודת השגחה","words":["השגחה","תעודה","תעודת","הכשר","כשרות","סופר","בסופר","מהסופר"],"code":"q","note":"לא מצאנו תשובה מפורשת של הרב על תוצרת מחנות בהשגחה. בדקו שהתעודה תקפה ושכתוב בה שהופרשו תרומות ומעשרות, ושאלו רב.","urls":[]},{"id":"mine","name":"מהעץ או מהגינה שלי, והכנסתי הביתה","words":["גינה","מהגינה","בגינה","גינתי","חצר","מהחצר","בחצר","שלי","מהעץ"],"code":"b","note":"תוצרת מהחצר שלכם שלא הופרשה: מפרישים מעט יותר מאחוז, כל מין על מינו, ומברכים לפני ההפרשה.","urls":["https://ravazriel.co.il/shela-43115.html","https://ravazriel.co.il/shela-35563.html"]},{"id":"tree","name":"אוכלים פרי אחד בכל פעם ליד העץ","words":["תחת","מתחת","אחד"],"code":"n","note":"אכילת עראי: קוטפים פרי אחד ואוכלים אותו שם, בלי להכניס הביתה (גם הרכב מסתבר שנחשב כחצר). יותר מפרי אחד, או הכנסה הביתה: חייבים להפריש.","urls":["https://ravazriel.co.il/shela-43077.html","https://ravazriel.co.il/t-04.10.01.03.html#q43165"]},{"id":"katif","name":"קטיף עצמי בשדה","words":["קטיף","בקטיף","קטפנו"],"code":"d","note":"אי אפשר לאכול תוך כדי הקטיף בלי להפריש. אם בעל השדה כבר הפריש, אין צורך.","urls":["https://ravazriel.co.il/shela-43079.html","https://ravazriel.co.il/shela-9169.html"]},{"id":"gift","name":"מתנה משכן או מקרוב, מגינה פרטית","words":["מתנה","שכן","משכן","חבר","מחבר","קיבלתי","קיבלנו","קרוב","הביאו"],"code":"d","note":"כל מי שמקבל תוצרת מגינה פרטית צריך לבדוק אם הופרשה, או להפריש מעצמו מספק (בלי ברכה). כשוודאי שלא הופרש, מברכים.","urls":["https://ravazriel.co.il/t-04.10.01.06.html#q41122","https://ravazriel.co.il/t-04.10.01.06.html#q25507"]},{"id":"pot","name":"עציץ נקוב או אדנית במרפסת","words":["אדנית","באדנית","מרפסת","במרפסת","נקוב"],"code":"b","note":"עציץ נקוב חייב כמו כל ירק. גם באדנית במרפסת מקורה מפרישים בברכה.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q45768","https://ravazriel.co.il/t-04.10.01.05.html#q40405"]},{"id":"potin","name":"עציץ לא נקוב בתוך הבית","words":["עציץ","בעציץ","בית","בבית"],"code":"q","note":"בעבר ענה הרב שגם עציץ שאינו נקוב חייב מדרבנן, ובתשובה מאוחרת כתב שיש הבדל בין עציץ נקוב ללא נקוב. לכן שאלו רב.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q46644","https://ravazriel.co.il/shela-30260.html"]},{"id":"water","name":"גידול בכוס מים","words":["מים","במים","כוס","בכוס","הנבטה"],"code":"s","note":"ירקות שמגדלים בכוס מים: מפרישים בלי ברכה מצד הספק.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q12393"]},{"id":"goy","name":"נכרי גידל וקטף","words":["נכרי","מנכרי","גוי","מגוי","ערבי","מערבי","דרוזי"],"code":"n","note":"תוצרת שנכרי גידל וקטף אין בה חיוב. אם יהודי גידל, גם כשקניתם מנכרי, שאלו רב.","urls":["https://ravazriel.co.il/t-04.10.01.02.html#q41156","https://ravazriel.co.il/t-04.10.01.01.html#q20984"]},{"id":"chul","name":"תוצרת שגדלה בחוץ לארץ","words":["חול","חוץ","מיובא","מיובאים","לארץ","ייבוא"],"code":"n","note":"אין תרומות ומעשרות בתוצרת שגדלה בחוץ לארץ.","urls":["https://ravazriel.co.il/shela-30663.html"]},{"id":"hefker","name":"הפקר ממש, בלי בעלים","words":["הפקר","מהפקר"],"code":"n","note":"פטור רק בהפקר ממש: אין בעלים ואף אחד לא מטפל. ענפים היוצאים לרשות הרבים מעץ שלכם חייבים.","urls":["https://ravazriel.co.il/shela-46512.html","https://ravazriel.co.il/shela-34195.html"]},{"id":"public","name":"מגינה ציבורית","words":["ציבורית","ציבורי","עירייה","העירייה"],"code":"c","note":"אם העירייה מתירה לקטוף בלי הגבלה, פטור. אחרת מסתבר שחייבים, וצריך גם לברר שמותר לקטוף בכלל, כי עצים אלה נטעו לנוי.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q20866","https://ravazriel.co.il/t-04.10.01.01.html#q44890"]}];
  var ITEMS = [{"name":"עשב שלא נאכל (שיבא, לואיזה, לימונית)","words":["שיבא","שיבה","לואיזה","לימונית","מליסה"],"kind":"veg","code":"n","note":"עשבים שלא נאכלים, רק נותנים טעם ומוציאים אותם: פטורים.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q43373","https://ravazriel.co.il/t-04.10.01.04.html#q16662"]},{"name":"עלי דפנה","words":["דפנה"],"kind":"veg","code":"n","note":"לא נאכלים בפני עצמם, ולכן אין צורך להפריש.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q11420"]},{"name":"עלי גפן","words":["גפן"],"kind":"veg","code":"n","note":"המנהג הרווח לפטור עלי גפן.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q37205"]},{"name":"פטריות","words":["פטריה","פטריות"],"kind":"veg","code":"n","note":"פטריות פטורות מתרומות ומעשרות.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q19494"]},{"name":"רוזמרין","words":["רוזמרין"],"kind":"veg","code":"c","note":"כשאוכלים אותו: מפרישים. כשמניחים אותו רק לטעם ולא אוכלים: פטור.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q19456"]},{"name":"מרווה","words":["מרווה"],"kind":"veg","code":"","note":"משמשת גם כתבלין, ולכן חייבת גם כששמים אותה רק בתה.","urls":["https://ravazriel.co.il/shela-46395.html"]},{"name":"נענע","words":["נענע"],"kind":"veg","code":"","note":"הרבה אוכלים את העלים, ולכן חייבת.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q30257","https://ravazriel.co.il/shela-46395.html"]},{"name":"אתרוג","words":["אתרוג","אתרוגים"],"kind":"etrog","code":"","note":"אתרוג שנקטף לאכילה חייב כמו כל פרי.","urls":["https://ravazriel.co.il/t-04.10.01.08.html#q40547"]},{"name":"זיתים ושמן","words":["זית","זיתים","שמן"],"kind":"fruit","code":"","note":"שמן זית מעשרים כמו כל פרי. בבית בד מפרישים מהשמן לפי הסידור.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q16845","https://ravazriel.co.il/shela-2979.html"]},{"name":"ענבים ויין","words":["ענב","ענבים","יין"],"kind":"fruit","code":"","note":"כשעושים יין, מפרישים מהיין, כי זה גמר מלאכת הפרי.","urls":["https://ravazriel.co.il/shela-46288.html"]},{"name":"מיץ","words":["מיץ"],"kind":"fruit","code":"","note":"פירות שמיועדים לסחיטה: מפרישים לפני הסחיטה.","urls":["https://ravazriel.co.il/shela-39581.html"]},{"name":"עלים ותבלינים שנאכלים","words":["תבלין","תבלינים","עלים","פטרוזיליה","כוסברה","שמיר","בזיליקום","זעתר"],"kind":"veg","code":"","note":"עלים שגם נאכלים חייבים.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q38939"]},{"name":"ירק","words":["ירק","ירקות","עגבניה","עגבניות","עגבנייה","מלפפון","מלפפונים","פלפל","פלפלים","בצל","בצלים","שום","שומים","חסה","כרוב","כרובית","ברוקולי","גזר","גזרים","תפוח","אדמה","תפוחי","בטטה","בטטות","קישוא","קישואים","חציל","חצילים","דלעת","דלורית","סלק","צנון","צנונית","קולרבי","סלרי","שומר","ארטישוק","אספרגוס","תרד","מנגולד","לפת","קוביה","במיה","שעועית","אפונה","פול","עדשים","חומוס","תירס","מלון","אבטיח","תות","תותים","תותי","שדה","פטרוזיליה","כוסברה","שמיר","בזיליקום","זעתר","נענע","מרווה","פלפלים","חריפים"],"kind":"veg","code":"","note":"","urls":[]},{"name":"פרי","words":["פרי","פירות","תפוח","תפוחים","אגס","אגסים","לימון","לימונים","תפוז","תפוזים","קלמנטינה","קלמנטינות","מנדרינה","מנדרינות","אשכולית","אשכוליות","פומלה","פומלות","בננה","בננות","ענב","ענבים","זית","זיתים","תמר","תמרים","תאנה","תאנים","רימון","רימונים","שזיף","שזיפים","אפרסק","אפרסקים","נקטרינה","משמש","משמשים","דובדבן","דובדבנים","שסק","שסקים","אבוקדו","מנגו","פפאיה","גויאבה","גויבה","קיווי","אפרסמון","שקד","שקדים","אגוז","אגוזים","פקאן","תות","עץ","תות-עץ","פסיפלורה","ליצי","אננס","סברס","צבר","חרוב","רימונית"],"kind":"fruit","code":"","note":"","urls":[]}];
  var FILLER = ["של","על","עם","את","לי","יש","אני","אנחנו","מה","דין","האם","צריך","להפריש","לעשר","מעשר","תרומות","ומעשרות","תרומה","הפרשה","מן","מ","ב","בלא","כן","לא","שזה","זה","הוא","היא","טרי","טריים","ביתי","ביתית","אורגני","קטן","גדול","חנות","בחנות","מחנות","עץ","גידלתי","שגדל","שגדלו","גדל","גדלים","קנוי","קנויה","ליד","אוכל","אוכלים","עלי","עלה","אדום","ירוק","לבן","שרי","חריף","חריפים","מהעציץ"];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && /^[הובמל]/.test(w)) f.push(w.slice(1));
    if (w.length > 3 && /^(וה|מה|שה|בה)/.test(w)) f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function source(id) { return SOURCES.filter(function (s) { return s.id === id; })[0]; }
  // מזהה תוצרת ומצב מתוך הטקסט. unknown = מילים שלא מוכרות
  function parse(q) {
    var item = null, src = '', unknown = [], ws = norm(q).split(' ').filter(Boolean);
    var text = ' ' + ws.join(' ') + ' ';
    var forced = /( בלי | ללא )[^ ]*(השגחה|תעודה|תעודת|הכשר|כשרות)/.test(text) ? 'shuk'
      : /(לא נקוב|שאינו נקוב)/.test(text) ? 'potin'
      : /(חוץ לארץ|מחול)/.test(text) ? 'chul' : '';
    ws.forEach(function (w) {
      var found = false;
      ITEMS.forEach(function (it) {
        if (inList(w, it.words)) { found = true; if (!item) item = it; }
      });
      SOURCES.forEach(function (s) {
        if (inList(w, s.words)) { found = true; if (!src) src = s.id; }
      });
      if (!found && w.length > 1 && !inList(w, FILLER) && !(forced && ['נקוב', 'שאינו', 'חוץ', 'לארץ', 'מחול'].indexOf(w) >= 0)) unknown.push(w);
    });
    return { item: item, src: forced || src, unknown: unknown };
  }
  // פסק: q = טקסט חופשי, picked = מצב שנבחר ברשימה
  function decide(q, picked) {
    var p = parse(q), id = picked || p.src, it = p.item;
    if (p.unknown.length) return { code: 'q', name: norm(q), note: 'לא מצאנו תשובה ברורה של הרב על "' + p.unknown.join(' ') + '". כתבו שם של פרי או ירק, בחרו מאיפה הגיע, או שאלו את הרב.', urls: [] };
    if (it && it.code === 'n') return { code: 'n', name: it.name, note: it.note, urls: it.urls, kind: it.kind };
    if (!id) return it ? { code: '', name: it.name, note: 'בחרו מאיפה הגיעה התוצרת.', urls: [], kind: it.kind } : null;
    var s = source(id), notes = [s.note], urls = s.urls.slice(), code = s.code;
    if (it) {
      if (it.note) { notes.unshift(it.note); urls = it.urls.concat(urls); }
      if (it.code === 'c' && code !== 'n') code = 'c';
    }
    return { code: code, name: (it ? it.name + ', ' : '') + s.name, note: notes.join(' '), urls: urls, kind: it ? it.kind : 'veg', src: id };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse, decide: decide, SOURCES: SOURCES, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-trumot-az]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tm="' + n + '"]'); }
  var input = $('q'), sel = $('src'), res = $('res'), msg = $('msg'), text = '', last = null;
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function toNusach() {
    var g = doc.querySelector('[data-g50="trumot"]');
    if (!g || !last) return;
    function set(sl, v) { var e = g.querySelector(sl); if (e) { e.value = v; e.dispatchEvent(new root.Event('change', { bubbles: true })); } }
    set('[data-g50-status]', last.code === 'b' ? 'vadai' : 'safek');
    set('[data-g50-kind]', last.kind || 'veg');
    g.scrollIntoView({ behavior: 'smooth' });
  }
  function draw() {
    var q = norm(input.value), r = decide(q, sel.value);
    res.textContent = ''; msg.textContent = ''; text = ''; last = r;
    $('btns').hidden = !(r && r.code);
    if (!r) return;
    var c = el('div', 'tm-item');
    c.appendChild(el('p', 'tm-name', r.name));
    if (r.code) c.appendChild(el('p', 'g49-out tm-' + r.code, CODES[r.code]));
    c.appendChild(el('p', 'g49-note', r.note));
    if (r.code === 'b' || r.code === 'd') {
      c.appendChild(el('p', 'g49-note', r.code === 'd' ? 'הברכה, רק כשוודאי שלא הופרש:' : 'הברכה, לפני ההפרשה:'));
      c.appendChild(el('p', 'g49-out', BLESS));
    }
    if (r.code && r.code !== 'n' && r.code !== 'q') {
      var b = el('button', 'g49-b g49-main', 'לנוסח ההפרשה המלא');
      b.type = 'button'; b.addEventListener('click', toNusach);
      var w = el('div', 'g49-btns'); w.appendChild(b); c.appendChild(w);
    }
    r.urls.forEach(function (u, i) {
      var p = el('p', 'g49-note'); p.appendChild(link(u, i ? 'תשובה נוספת של הרב' : 'לתשובת הרב המלאה', 'gold')); c.appendChild(p);
    });
    if (r.code === 'q') {
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, מה דין תרומות ומעשרות: ' + (q || r.name) + '?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
      c.appendChild(p);
    }
    res.appendChild(c);
    if (r.code) {
      text = r.name + ': ' + CODES[r.code] + '. ' + r.note + (r.code === 'b' ? '\n' + BLESS : '') +
        '\n(לפי הרב שאול עזריאל) https://hakelim.com/kodesh/brachot/trumot-maasrot/';
    }
  }
  input.addEventListener('input', draw);
  sel.addEventListener('change', draw);
  box.querySelectorAll('[data-tm-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-tm-pick'); sel.value = b.getAttribute('data-tm-src'); draw(); });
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
