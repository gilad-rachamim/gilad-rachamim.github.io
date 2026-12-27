/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'סלון, חדר שינה, חדר ילדים', 'חייב, בברכה', 'חדר מגורים חייב, גם חדר שישנים בו (שו"ע יורה דעה רפו, ב, בהגה).'],
    ['machsan', 'מחסן בתוך הבית', 'חייב', 'בית התבן ובית העצים חייבים (שם רפו, ב). בגודל קטן מאוד שאלו רב.'],
    ['sherutim', 'שירותים או חדר אמבטיה', 'פטור', 'אינם עשויים לדירת כבוד (שם רפו, ד).'],
    ['nodelet', 'פתח בלי דלת', 'חייב, ויש מי שפוטר', 'כשיש שתי מזוזות ומשקוף. בגלל המחלוקת שאלו רב אם לברך (שם רפו, טו).'],
    ['nomashkof', 'פתח בלי משקוף או עם צד אחד בלבד', 'פטור', 'אין חיוב בלי שתי מזוזות ומשקוף (שם רפז, א). מקרים של קשתות ועמודים טעונים בדיקה.'],
    ['schirut', 'דירה שכורה בארץ ישראל', 'חייב מיד', 'השוכר בארץ חייב מיד משום ישוב ארץ ישראל (שם רפו, כב).'],
    ['mirpeset', 'מרפסת, חצר, מדרגות, חניה', 'תלוי', 'מרפסת או גינה סגורה מ-4 מ"ר עם משקוף: חייב (לפי הרב שאול עזריאל). לשאר שאלו רב.']
  ];
  var KELIM = [
    ['metal', 'כלי מתכת (נירוסטה, אלומיניום, כסף)', 'bless', 'כלי סעודה של מתכת טעון טבילה (שו"ע יורה דעה קכ, א).'],
    ['glass', 'כלי זכוכית', 'bless', 'זכוכית נזכרת בשולחן ערוך יחד עם מתכת (קכ, א).'],
    ['pirex', 'זכוכית עמידה בחום', 'bless', 'דינה כזכוכית.'],
    ['glazed', 'חרס מזוגג, קרמיקה או פורצלן', 'nobless', 'מנהג רבים לטבול בלי ברכה בגלל הציפוי. יש המקילים ויש המחמירים.'],
    ['lead', 'כלי מצופה בעופרת מבפנים', 'nobless', 'בהגה: טובלים בלא ברכה, וכן נוהגים (קכ, א).'],
    ['wood', 'עץ', 'none', 'כלי עץ אינו צריך טבילה (רמב"ם מאכלות אסורות יז, ו).'],
    ['stone', 'אבן או שיש', 'none', 'כלי אבנים אינם צריכים טבילה (שם).'],
    ['clay', 'חרס לא מזוגג', 'none', 'כלי חרס אינם צריכים טבילה (שם).'],
    ['plastic', 'פלסטיק, סיליקון, מלמין', 'none', 'אינם בין החומרים שהוזכרו, ומקובל לפטור. יש הטובלים בלי ברכה.'],
    ['disposable', 'תבנית אלומיניום חד־פעמית', 'ask', 'יש מקילים בשימוש חד־פעמי ויש מצריכים. שאלו רב.'],
    ['electric', 'מכשיר חשמלי עם משטח מתכת או זכוכית', 'ask', 'טבילה עלולה להזיק למכשיר, ויש כמה דרכים בפוסקים. שאלו רב לפני שמטבילים.'],
    ['tripod', 'חצובה או מעמד לסיר, בלי מגע באוכל', 'none', 'אינו טעון טבילה (קכ, ד).'],
    ['knife', 'סכין שחיטה', 'nobless', 'יש מחלוקת, וטוב לטבול בלא ברכה (קכ, ה, בהגה).'],
    ['borrow', 'כלי שאול או שכור מגוי', 'none', 'אינו טעון טבילה (קכ, ח). אם ישראל קנה אותו והשאיל, צריך.'],
    ['jew', 'כלי שיהודי ייצר לעצמו מחומרים של יהודי', 'none', 'החובה היא בכלי שבא מידי גוי (קכ, י).']
  ];
  var VERDICT = { bless: 'טבילה עם ברכה', nobless: 'טבילה בלי ברכה', none: 'אין צריך טבילה', ask: 'שאלה לרב' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'הזינו גובה פתח בין 100 ל־600 ס"מ ואורך בית מזוזה עד 60 ס"מ.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'בית המזוזה ארוך מדי לשליש העליון של פתח כזה. בחרו בית קצר יותר או שאלו רב.' };
    return { ok: true, low: low, high: high, text: 'תחתית בית המזוזה: בגובה ' + low + ' ס"מ מהרצפה או מעט יותר. ראשו: לא מעל ' + high + ' ס"מ.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'עבר יותר מכדי דיבור: לא מברכים עכשיו. חכו לברק או לרעם הבא.' };
    if (again && !cleared) return { blessing: '', text: 'כבר ברכתם, והעננים לא התפזרו: הברכה הראשונה פוטרת, ואין מברכים שוב.' };
    if (what === 'raam') return { blessing: B.raam, text: 'על הרעם נוהגים לברך "שכוחו וגבורתו מלא עולם".' };
    if (what === 'both') return { blessing: B.barak, text: 'ברק ורעם יחד: ברכה אחת, "עושה מעשה בראשית", על שניהם.' };
    return { blessing: B.barak, text: 'על הברק נוהגים לברך "עושה מעשה בראשית".' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'הזינו מספר שניות בין 0 ל־120.';
    var km = sec * 343 / 1000;
    return 'הברק היה במרחק של כ־' + km.toFixed(1) + ' ק"מ.' + (sec <= 30 ? ' זה קרוב: היכנסו למבנה.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'הנוסח הועתק.'; }
    function fail() { note.textContent = 'סמנו את הנוסח והעתיקו ידנית.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'nobless' ? 'מטבילים בלי ברכה.' : r.code === 'none' ? 'אין ברכה.' : 'ביררו תחילה, ואז ברכו לפי ההוראה.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'אין ברכה כעת.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
