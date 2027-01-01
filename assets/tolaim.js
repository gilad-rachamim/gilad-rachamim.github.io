/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"v": "בודקים ומנקים", "h": "קשה מאוד לנקות. עדיף נקי מחרקים או קפוא", "s": "שטיפה טובה מספיקה", "l": "מסתכלים. אין צורך בטיפול מיוחד", "q": "שאלו רב"};
  var ITEMS = [["חסה","לאליק חסות סלנובה","v","מפרידים את כל העלים ושוטפים עלה עלה תחת זרם מים. יש מקלים להשרות במי סבון ולשטוף שוב. בודקים כל עלה באור סביר. מבט בלבד בלי ניקוי לא מספיק. אפשר להשתמש בחסה רגילה, אבל עדיף ירק מפוקח.","https://ravazriel.co.il/shela-16681.html","L"],["ירק מפוקח מחרקים (חסלט, גוש קטיף)","מפוקח חסלט קטיף","s","שוטפים היטב במים, כי גם בירק נקי מחרקים יכולים להיכנס זבובונים בזמן האריזה. אין חובה לקנות ירק מפוקח, זה רק חוסך עבודה.","https://ravazriel.co.il/shela-13918.html",""],["כרוב","","v","חותכים ושוטפים את העלים, עלה עלה. מי שקשה לו, חותך את העלים, משרה במי סבון ומסנן.","https://ravazriel.co.il/shela-29346.html","L"],["כרובית","","h","עדיף לקנות כרובית ללא חרקים או קפואה שכתוב עליה שנבדקה. בכרובית רגילה: מגררים חלק ניכר מהשכבה העליונה, במיוחד מקומות שחורים, חותכים לחתיכות קטנות, משרים כמה דקות במי סבון, מסננים, וחוזרים עד שהמים יוצאים נקיים. זה לוקח הרבה זמן.","https://ravazriel.co.il/shela-39570.html","L"],["ברוקולי","ברוקלי","h","עדיף לקנות ברוקולי ללא חרקים או קפוא שכתוב עליו שנבדק. ברוקולי רגיל: שוטפים, מגררים חלק ניכר מהשכבה העליונה של הפרחים, חותכים לחתיכות קטנות, משרים במי סבון כמה דקות ומסננים, עד שהמים יוצאים נקיים.","https://ravazriel.co.il/shela-31472.html","L"],["כרובית וברוקולי קפואים","כרובית ברוקולי ברוקלי סנפרוסט","s","אפשר לקנות כרובית וברוקולי קפואים של סנפרוסט, גם הרגילים. חברה אחרת: לוודא שכתוב שהמוצר נקי מחרקים או שעבר בדיקה.","https://ravazriel.co.il/t-04.07.07.html#q32968","F"],["תותים","תות שדה תותי","v","מסירים את הראש, שוטפים תחת זרם מים ומשפשפים היטב את גוף הפרי עם היד או האצבע. אין בעיה לאכול תותים כשמנקים כראוי.","https://ravazriel.co.il/t-04.07.09.html#q32047",""],["תותים בשייק או טחונים","שייק תות תותים טחון טחונים","v","בודקים ומנקים אותם לפני הטחינה, בדיוק כמו לפני אכילה.","https://ravazriel.co.il/t-04.07.09.html#q17271",""],["ארטישוק","ארטישוקים","v","בראשי ארטישוק: מפרידים את העלים. ארטישוק שלם: בוחרים סגורים, משרים במים עם חומץ או סבון וסוחטים, שוב ושוב עד שלא יוצא דבר. בזמן האכילה בודקים את קצות העלים.","https://ravazriel.co.il/shela-60.html",""],["מנגולד וסלק עלים","מנגולד סלק","v","מפרידים את העלים, שוטפים עלה עלה תחת זרם מים, בודקים כל עלה באור, חותכים ומשרים במים וסבון כחמש דקות. אפשר לאכול גם בלי פיקוח, רק צריך להשקיע יותר.","https://ravazriel.co.il/t-04.07.04.html#q13915","L"],["תרד","","v","אין חובה בכשרות מהדרין. מנקים ביסודיות. מי שקשה לו, קונה מחברה טובה.","https://ravazriel.co.il/shela-15293.html","L"],["כוסברה","","v","שוטפים היטב עלה עלה תחת זרם מים. אפשר גם גידול רגיל, רק צריך להשקיע יותר.","https://ravazriel.co.il/t-04.07.04.html#q44742","L"],["פטרוזיליה ושמיר","פטרוזיליה פטרוזליה","v","בודקים עלה עלה גם כשהעלים קטנים, ומנקים היטב. מבט בלבד לא מספיק.","https://ravazriel.co.il/shela-21082.html","L"],["סלרי","","v","פותחים את הקלח ומחפשים בפנים, כי חרקים יכולים להסתתר בעומק ולא יורדים בשטיפה.","https://ravazriel.co.il/t-04.07.01.html#q38896","L"],["נענע, לואיזה ושיבא לתה","נענע לואיזה שיבא שיבה תה עלים","v","שוטפים ובודקים עלה עלה. אפשר גם לסנן את התה במסננת צפופה (כמו רשת תיון).","https://ravazriel.co.il/t-04.07.01.html#q42373",""],["תה בתיון","תיון שקית תה","l","תיון ורשת צפופה לא מעבירים חרקים, ולכן אין צורך לברור.","https://ravazriel.co.il/shela-9650.html",""],["כרישה","","v","מפרידים את העלים ושוטפים היטב.","https://ravazriel.co.il/t-04.07.04.html#q45669",""],["קולורבי","","l","הרב לא שמע שקולורבי נמנה עם הירקות הנגועים בחרקים.","https://ravazriel.co.il/t-04.07.08.html#q7957",""],["תירס (קלח)","תירס קלח קלחים","v","חותכים את הקצוות (או את הקלח לשניים). אם הגרגירים נראים טוב, לא דהויים ולא נקובים, שוטפים ואוכלים.","https://ravazriel.co.il/t-04.07.08.html#q37133",""],["אורז","","v","מפזרים על משטח לבן ומחפשים חרקים ותולעים. קורים לבנים שמחברים גרגירים הם סימן לנגיעות. נקודות שחורות אינן חרקים.","https://ravazriel.co.il/t-01.08.08.html#q28954",""],["עדשים","עדשה","v","עדשים צריכות בדיקה ממש, ולא מספיק להסתכל על האריזה. איך בודקים: שאלו רב.","https://ravazriel.co.il/shela-43148.html",""],["שעועית לבנה וקטניות","שעועית קטניות","l","בהרבה קטניות די להסתכל שהאריזה לא נגועה. אין צורך בקנייה של \"נקי מחרקים\". עדשים בודקים ממש.","https://ravazriel.co.il/t-04.07.04.html#q31957",""],["קמח","קמח חיטה","l","בימינו הקמח בחנויות בחזקת נקי, והניפוי אינו חובה. אם רואים חרקים, מנפים ואפשר להשתמש.","https://ravazriel.co.il/t-04.07.10.html#q44193",""],["סולת","","l","מסתכלים שהשקית שלמה ואין קורים בתוכה.","https://ravazriel.co.il/shela-38808.html",""],["שיבולת שועל","קוואקר","l","מביטים שהאריזה שלמה ואין חרקים. אין צורך לנפות.","https://ravazriel.co.il/t-05.09.03.08.html#q35791",""],["גרנולה","","v","בודקים בעין גם את התערובת וגם את הגרגירים עצמם.","https://ravazriel.co.il/t-04.07.03.html#q6288",""],["גרעיני חמניה","חמניה חמנייה גרעינים פיצוחים","v","נגועים מאוד, גם בלי סימנים מבחוץ. פותחים כל גרעין ובודקים.","https://ravazriel.co.il/shela-871.html",""],["קשיו וגרעיני דלעת","קשיו דלעת גרעיני גרעינים","l","אין צורך בבדיקה אלא אם יש סימנים חיצוניים מחשידים.","https://ravazriel.co.il/shela-871.html",""],["שום","","l","חרקים בקליפות הם דבר נדיר מאוד ואין לחשוש להם.","https://ravazriel.co.il/t-04.10.03.03.html#q31751",""],["צימוקים","צימוק","l","בתנאי אחסון ראויים לא אמורים להיות חרקים. אפשר לפזר ערימה על משטח בהיר ולהסתכל.","https://ravazriel.co.il/t-04.07.10.html#q39505",""],["פירות יבשים","יבשים מיובשים משמש שזיף","v","שוטפים במים חמים ומסתכלים בעיניים. אם לא רואים חרקים, אין לחוש.","https://ravazriel.co.il/shela-3912.html",""],["תאנים מיובשות","תאנים מיובשים מיובשות","v","אפשר לאכול, ובודקים היטב בעיניים.","https://ravazriel.co.il/t-04.07.10.html#q17172",""],["תמרים","תמר מג'הול מגהול","v","מסתבר שיש חיוב בדיקה בתמרים.","https://ravazriel.co.il/shela-16606.html",""],["פטריות","פטרייה","q","יש פטריות שהנגיעות בהן גבוהה מאוד וצריך בדיקה. איזו פטרייה ואיך: שאלו רב.","https://ravazriel.co.il/t-04.07.08.html#q38131",""],["זיתים","זית","q","הרב לא יודע מה רמת הנגיעות בזיתים. אם היא גבוהה, ודאי שצריך לבדוק.","https://ravazriel.co.il/shela-38722.html",""],["עלי גפן","גפן","q","הרב אמר שאינו בקי בנגיעות של עלי גפן.","https://ravazriel.co.il/t-04.07.04.html#q8425",""],["אספרגוס","","q","הרב אמר שאינו מכיר את המוצר מספיק.","https://ravazriel.co.il/t-04.07.08.html#q27671",""],["דגים (תולעת האניסקיס)","דג דגים אניסקיס אנסיקיס","q","הרב לא מכיר את הסוגיה.","https://ravazriel.co.il/t-04.07.11.html#q30640",""]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FILLER = ['איך', 'מה', 'האם', 'צריך', 'יש', 'של', 'את', 'עם', 'או', 'לפני', 'אכילה', 'לאכול', 'אפשר', 'אני', 'דין', 'מנקים', 'מנקה', 'לנקות', 'ניקוי', 'בודקים', 'לבדוק', 'בדיקת', 'בדיקה', 'שוטפים', 'לשטוף', 'שטיפת', 'שטיפה', 'הכשרת', 'מכשירים', 'להכשיר', 'תולעים', 'תולעת', 'מתולעים', 'מחרקים', 'חרקים', 'חרק', 'ירק', 'ירקות', 'פרי', 'טרי', 'טרייה', 'טריה', 'טריים', 'טריות', 'רגיל', 'רגילה', 'רגילים', 'מהשוק', 'שוק', 'עלי', 'עלים', 'קנוי', 'לשבת', 'פסח', 'בפסח', 'ראש', 'לבן', 'אדום', 'סגול'];
  var NEED = { 'קשיו וגרעיני דלעת': ['קשיו', 'גרעיני', 'גרעינים'] };
  var FROZEN = ['קפוא', 'קפואה', 'קפואים', 'קפואות'];
  var SUPER = ['חסלט', 'מפוקח', 'מפוקחת', 'מפוקחים', 'קטיף', 'גוש', 'מהדרין', 'בהשגחה', 'נקי', 'נקייה'];
  function forms(w) {
    var f = [w];
    if (w.length > 3 && 'בהוכשל'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function keysOf(it) { return norm(it[0] + ' ' + it[1]).split(' '); }
  function match(ws, it) {
    var keys = keysOf(it), need = NEED[it[0]];
    if (need && !ws.some(function (w) { return inList(w, need); })) return false;
    return ws.every(function (w) { return inList(w, keys); });
  }
  function score(q, ws, it) {
    var name = norm(it[0]), first = name.split(' ')[0], s = 0;
    if (name === norm(q)) s += 100;
    ws.forEach(function (w) { if (inList(w, name.split(' '))) s += 10; if (inList(w, [first])) s += 5; });
    return s - name.split(' ').length;
  }
  function find(q) {
    var all = norm(q).split(' ').filter(function (w) { return w.length > 1; });
    var frozen = all.some(function (w) { return inList(w, FROZEN); });
    var sup = all.some(function (w) { return inList(w, SUPER); });
    var ws = all.filter(function (w) {
      return !inList(w, FILLER) && !inList(w, FROZEN) && !inList(w, SUPER) && w !== 'ללא';
    });
    var supItem = ITEMS.filter(function (it) { return it[5] === '' && it[0].indexOf('מפוקח') >= 0; })[0];
    if (sup && !frozen) {
      var ok = !ws.length || ITEMS.some(function (it) { return it[5] === 'L' && match(ws, it); });
      return ok ? [supItem] : [];
    }
    if (!ws.length) return [];
    var out = ITEMS.filter(function (it) { return it !== supItem && (it[5] === 'F') === frozen && match(ws, it); });
    out.sort(function (a, b) { return score(q, ws, b) - score(q, ws, a); });
    return out.slice(0, 3);
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-tolaim]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-to="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'tv-name', it[0]));
    c.appendChild(el('p', 'g49-out tv-' + it[2], CODES[it[2]]));
    c.appendChild(el('p', 'g49-note', it[3]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); if (it[4]) { p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'לתשובת הרב על זה', 'gold')); }
    c.appendChild(p);
    return c;
  }
  function ask(q) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'g49-out tv-q', 'שאלו רב'));
    c.appendChild(el('p', 'g49-note', 'לא מצאנו תשובה ברורה של הרב על "' + q + '". נסו שם קצר יותר (למשל: חסה, תותים, קמח), או שאלו את הרב.'));
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, איך בודקים תולעים ב' + q + '?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) res.appendChild(ask(q));
    list.forEach(function (it) { res.appendChild(card(it)); });
    if (list[0]) text = list[0][0] + ': ' + CODES[list[0][2]] + '. ' + list[0][3] + '\n(לפי הרב שאול עזריאל) https://hakelim.com/kodesh/tolaim/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-to-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-to-pick'); draw(); });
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
