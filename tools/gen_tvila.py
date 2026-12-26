# -*- coding: utf-8 -*-
"""טבילת כלים: כותבים שם של כלי ומקבלים אם לטבול ואם לברך, לפי פסקי הרב שאול עזריאל.
יוצר את assets/tvila.js ומעדכן את הטבלה בדף. הרצה מקומית: python -I -X utf8 tools/gen_tvila.py"""
import glob, html, json, os, re, sys
import pn_card

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'
PAGE = ROOT + '/src/pages/kodesh/brachot/tvilat-kelim/index.html'

# קוד פסק: כותרת התשובה, האם מציגים ברכה
CODES = {
    'b': ('טובלים, בברכה', True),
    'e': ('אפשר פשוט קניין אודיתא במקום טבילה, כשהמים עלולים לקלקל', False),
    'n': ('לא צריך טבילה', False),
    'l': ('אפשר להקל בלי טבילה', False),
    'o': ('לא חייב. יש מחמירים לטבול בלי ברכה', False),
    'c': ('תלוי. קראו את הפירוט', False),
    'q': ('שאלו רב', False),
}

# (שם, מילים נוספות, קוד, תשובה קצרה, מזהה תשובה, זה חומר)
ITEMS = [
    ('מכשיר חשמלי', 'חשמל כלי חשמלי מכשירים חשמליים קניין אודיתא אודייתא', 'e', 'במכשירים חשמליים הרב ממליץ להקנות את הכלי לגוי ולהשתמש בו ככלי שאול.', 45781, 0),
    ('כלי מתכת', 'מתכת ווק נירוסטה אלומיניום ברזל כסף נחושת פח סיר סירים מחבת מצקת סכום מזלג כפית טפלון', 'b', 'כלי מתכת שבאים במגע עם אוכל טובלים בברכה.', 20721, 1),
    ('כלי זכוכית', 'זכוכית כוס כוסות צלחת צלחות קערה קנקן', 'b', 'כלי זכוכית טובלים בברכה.', 41722, 1),
    ('כלי פלסטיק', 'פלסטיק קופסה קופסאות אחסון', 'n', 'המנהג הרווח היום שלא טובלים כלי פלסטיק.', 46479, 1),
    ('כלי עץ', 'עץ קרש חיתוך', 'n', 'כלי עץ פטורים מטבילה.', 46638, 1),
    ('סיליקון', 'סליקון תבנית סיליקון', 'n', 'כלי סיליקון אינם צריכים טבילה.', 36352, 1),
    ('מלמין', 'מלמינה', 'n', 'כלי מלמין אינם צריכים טבילה.', 45299, 1),
    ('קרמיקה', 'קרמי צלחת קרמיקה ספל', 'n', 'כלים מקרמיקה אינם טעונים טבילה.', 44314, 1),
    ('פורצלן וחרסינה', 'פורצלן חרסינה כוס חרסינה', 'n', 'לפורצלן דין חרס ואין צורך בטבילה. כוס מחרסינה: מעיקר הדין לא צריך, ויש שמחמירים לטבול בלא ברכה.', 44360, 1),
    ('כלי חרס', 'חרס חרס מצופה חרס מזוגג', 'o', 'כלי חרס מצופה אינו חייב בטבילה, ויש מחמירים לטבול בלא ברכה. כלי חרס רגיל לא צריך טבילה.', 44508, 1),
    ('אבן שמוט', 'אבן שאמוט שמוט', 'n', 'אין חיוב טבילה למוצרים מחומר כזה.', 30864, 0),
    ('צלחות קורל', 'קורל', 'b', 'דינן ככלי זכוכית לכל דבר.', 35796, 0),
    ('טוסטר', 'מצנם טוסטר אובן לחיצה', 'e', 'טוסטר כמו סיר וצריך טבילה. אם יש חשש שיתקלקל, מקנים אותו לגוי בקניין אודיתא ומשתמשים בו כשאול.', 44430, 0),
    ('קומקום חשמלי', 'קומקום מים חשמלי', 'e', 'קומקום חייב בטבילה, גם פלסטיק עם מתכת בפנים. מפני החשש שיתקלקל אפשר להקנות אותו לגוי.', 36101, 0),
    ('מיחם', 'מחם מיחם שבת', 'e', 'מיחם חייב בטבילה. אם יש סיכון שיהרס, מקנים לגוי.', 26989, 0),
    ('פלטה של שבת', 'פלטה פלאטה', 'n', 'אין צורך בטבילה.', 35793, 0),
    ('מקציף חלב', 'מקציף', 'e', 'מקציף חלב צריך טבילה, וגם מקציף ידני קטן. מה שלא ניתן לטבול, עושים לו קניין אודיתא.', 36269, 0),
    ('בלנדר ומוט בלנדר', 'בלנדר בלנדר מוט', 'e', 'הסכין ממתכת ולכן חייבים בטבילה. אם המנוע עלול להתקלקל, מקנים לגוי.', 28849, 0),
    ('מיקסר', 'מערבל לישה', 'c', 'אם כלי המתכת עומדים בפני עצמם, המיקסר מפלסטיק פטור וטובלים את כלי המתכת. אם אפשר להשתמש בהם רק כשהם מחוברים אליו, מתייחסים אל כולו ככלי אחד, ואין תועלת בטבילת החלקים לבדם.', 35544, 0),
    ('מכונת קפה', 'אספרסו מכונת אספרסו', 'e', 'חייבת בטבילה. כשאי אפשר לטבול אותה, מקנים לגוי ומשתמשים כשאול.', 22655, 0),
    ('גריל נינג׳ה', 'נינגה נינג\'ה', 'c', 'טובלים את התבנית ואת הרשת שעליהן מניחים את האוכל.', 42287, 0),
    ('תבנית ורשת של תנור', 'תבנית תנור מגש אפייה רשת תנור', 'b', 'תבנית שמבשלים בה חייבת בטבילה, גם עם נייר אפייה. אם רק מניחים עליה תבנית חד פעמית, אין חובה.', 30248, 0),
    ('רשת מנגל', 'מנגל גריל פחמים רשת', 'b', 'רשת מנגל כמו סיר, טובלים בברכה.', 44026, 0),
    ('מנגל חד פעמי', 'מנגל חד פעמי רשת חד פעמית', 'c', 'במנגל חד פעמי, בפשטות יש לטבול את הרשת כמו כל כלי. קשה מאוד לפטור אותו מטבילה, אף שהוא חד פעמי.', 32998, 0),
    ('תבנית אלומיניום חד פעמית', 'תבנית חד פעמית אלומיניום חד פעמי', 'c', 'קשה להקל. כדאי לקנות תבניות עם חותמת כשרות.', 44275, 0),
    ('מכשיר פופקורן', 'פופקורן', 'c', 'מכשיר שגופו נירוסטה: לפי התיאור נראה שצריך טבילה. במכשירים חשמליים הרב ממליץ להקנות את הכלי לגוי ולהשתמש בו ככלי שאול.', 17786, 0),
    ('כוס תרמית ותרמוס', 'תרמי טרמוס תרמוס טרמי', 'b', 'כוס עם מתכת מבפנים טובלים. תרמוס ובקבוק שתייה ממתכת או זכוכית טובלים בברכה.', 23403, 0),
    ('צנצנת לשימוש חוזר', 'צנצנת צנצנות בקבוק ריבה דבש', 'l', 'צנצנת או בקבוק זכוכית של מזון שנגמר: אפשר להקל. בכלי מתכת יש להחמיר לטבול.', 45875, 0),
    ('צנצנת תבלינים או חמוצים', 'תבלינים חמוצים', 'c', 'כלי זכוכית לתבלינים: בפשטות צריך טבילה. אם התבלינים אינם נאכלים כמות שהם אלא צריכים בישול או תיקון מסוים, אין צורך לטבול. צנצנת זכוכית לחמוצים צריכה טבילה.', 44881, 0),
    ('מלחייה ומטחנת תבלין', 'מלחיה מלחייה מטחנה פלפל מלח', 'b', 'מלחייה מזכוכית ומטחנת מלח או פלפל צריכות טבילה.', 16973, 0),
    ('צלחת מיקרוגל', 'מיקרוגל צלחת מסתובבת', 'n', 'לרוב לא מניחים את האוכל ישירות על הצלחת, ולכן אין צורך. מי שאצלו רוב השימוש הוא ישירות על הצלחת, יצטרך לטבול אותה.', 45892, 0),
    ('מגש לחלות מזכוכית', 'מגש חלות תחתית', 'b', 'המגש צריך טבילה.', 41846, 0),
    ('כוס מנר נשמה', 'נר נשמה נרות', 'c', 'אם מחליטים להפוך אותה לכוס שתייה, מסתבר שיש לטבול לפני השימוש.', 45357, 0),
    ('משקל מטבח', 'משקל דיגיטלי שקילה', 'n', 'משקל שמשטחו מתכת או זכוכית: הרב לא היה מצריך טבילה.', 18996, 0),
    ('קולפן', 'קולפן ירקות מקלף', 'b', 'קולפן לפירות וירקות שנאכלים כמות שהם דינו כסכין. קולפן לתפוחי אדמה בלבד אינו צריך.', 21227, 0),
    ('סכין', 'סכינים אולר להב', 'b', 'אסור להשתמש בסכין ובשאר הכלים שטעונים טבילה לפני שטבלו.', 41104, 0),
    ('מספריים למטבח', 'מספריים מספרים', 'b', 'מספריים לחיתוך בשר או דגים טובלים.', 37272, 0),
    ('פותחן קופסאות ובקבוקים', 'פותחן פותחן יין', 'n', 'אין צורך לטבול פותחן.', 40536, 0),
    ('מסננת של כיור', 'כיור מסננת כיור', 'n', 'מסננת של כיור אינה צריכה טבילה.', 22066, 0),
    ('מתקן לייבוש כלים', 'מתקן כלים ייבוש', 'n', 'אם לא משתמשים בו לאוכל אלא להניח כלים, לא צריך.', 1871, 0),
    ('קרש חיתוך עם ידית ברזל', 'קרש חיתוך ידית', 'n', 'קרש עץ עם ידית ברזל בצד: אין צורך.', 44821, 0),
    ('מכסה של סיר', 'מכסה מכסים', 'c', 'סיר והמכסה שלו: מברכים "על טבילת כלים". כלי אחד שמתפרק לשני חלקים: אם כל חלק עומד בפני עצמו מברכים בלשון רבים, ואם אפשר להשתמש בהם רק כשהם מחוברים, בלשון יחיד. כלי זכוכית עם מכסה פלסטיק: הכלי צריך טבילה, וראוי לטבול גם את המכסה.', 34677, 0),
    ('ספק אם הכלי כבר הוטבל', 'ספק שכחתי הוטבל', 'c', 'כלי מתכת: יש להחמיר ולטבול שוב בברכה. כלי זכוכית: אין צורך להחמיר, ואם טובלים בכל זאת, בלי ברכה.', 39625, 0),
    ('לא יודעים אם זכוכית או חרסינה', 'לא יודע חומר ספק חומר', 'c', 'צריך לברר. אם אחרי בירור נשאר ספק, אפשר להשתמש כך.', 42168, 0),
    ('כלי שיהודי ייצר', 'תוצרת יהודי יצרן יהודי', 'n', 'כלי שנעשה בידי יהודי אין צורך להטבילו.', 11339, 0),
]
IDS_WITHOUT_PAGE = {}


def anchors():
    a = {}
    for f in sorted(glob.glob(SITE + '/t-*.html')):
        for i in re.findall(r'id="q(\d+)"', open(f, encoding='utf-8', errors='replace').read()):
            a.setdefault(int(i), os.path.basename(f) + '#q' + i)
    return a


A = anchors()


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rav_exact


def url(i):
    if os.path.exists('%s/shela-%d.html' % (SITE, i)):
        return RAV_URL + 'shela-%d.html' % i
    return RAV_URL + A[i] if i in A else RAV_URL + 'haim-tzarich-litbol.html'


JS = r'''/* טבילת כלים: כותבים שם של כלי. נוצר ע"י tools/gen_tvila.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת ';
  var CODES = __CODES__;
  var ITEMS = __ITEMS__;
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
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'לתשובת הרב על זה', 'gold'));
    c.appendChild(p);
    if (it[2] === 'e') {
      c.appendChild(el('p', 'g49-note tv-how', 'איך עושים: אומרים בפני שני עדים כשרים, שעומדים מולכם ואינם קרובים זה לזה או אליכם: "המכשיר הזה שייך ל..." ושם של גוי מסוים. הוא לא צריך להיות שם ולא לדעת. מאז משתמשים בו ככלי שאול, בלי טבילה ובלי ברכה.'));
      var h = el('p', 'g49-note');
      h.appendChild(link(__HOW__, 'תשובת הרב: איך עושים קניין אודיתא', 'gold'));
      c.appendChild(h);
    }
    pnBlock(c, it[6]);
    return c;
  }
__PNJS__  function draw() {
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
      text += '\n(לפי הרב שאול עזריאל' + (first[6] && first[6][0] === 'differ' ? '; בפניני הלכה דעה אחרת' : '') + ') https://hakelim.com/kodesh/brachot/tvilat-kelim/';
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
'''

PICKS = ['מכשיר חשמלי', 'קומקום', 'טוסטר', 'מיחם', 'רשת מנגל', 'כוס זכוכית', 'סיר', 'תבנית חד פעמית', 'צנצנת', 'בלנדר', 'פלסטיק', 'קרמיקה', 'פלטה']


def tool():
    chips = ''.join('<button type="button" class="g49-b" data-tv-pick="%s">%s</button>' % (x, x) for x in PICKS)
    opts = ''.join('<option value="%s">' % html.escape(i[0]) for i in ITEMS)
    return ('<section class="k-sec g49" data-tvila>\n<div class="g49-card"><div class="g49-fields"><label class="g49-f">כתבו שם של כלי'
            '<input class="g49-in tv-q-in" type="search" list="tv-list" autocomplete="off" placeholder="למשל: קומקום חשמלי" data-tv="q"></label></div>'
            '<datalist id="tv-list">' + opts + '</datalist>'
            '<div class="g49-btns">' + chips + '</div>'
            '<div data-tv="res" role="status"></div>'
            '<div data-tv="bl" hidden><div class="g49-fields"><label class="g49-f">כמה כלים טובלים?<input class="g49-in" type="number" inputmode="numeric" min="1" max="500" value="1" data-tv="count"></label></div>'
            '<p class="g49-note"><strong>הברכה:</strong></p><p class="g49-out" data-tv="bless"></p></div>'
            '<div class="g49-btns" data-tv="btns" hidden><button type="button" class="g49-b g49-main" data-tv="copy">העתקה</button><button type="button" class="g49-b" data-tv="share">שיתוף</button></div>'
            '<p class="g49-note" data-tv="msg" role="status"></p>'
            '<p class="g49-note">' + pn_card.NOTE + ' אין תשובה ברורה? שאלו רב.</p></div>\n</section>')


def table():
    PN = pn_card.load('tvila')
    rows = ''.join('<tr data-pn="%s"><td><a class="gold" href="%s" target="_blank" rel="noopener">%s</a></td><td>%s</td><td>%s</td></tr>'
                   % (PN[i[0]][0], rav_exact.best(i[3], [i[4]], url), html.escape(i[0]), CODES[i[2]][0], pn_card.cell(PN[i[0]])) for i in ITEMS)
    return (pn_card.CSS + pn_card.button(PN.values()) + '<table class="g36-table"><tr><th scope="col">הכלי</th><th scope="col">הרב עזריאל</th>'
            '<th scope="col">פניני הלכה</th></tr>' + rows + '</table>')


def main():
    PN = pn_card.load('tvila')
    items = [[n, k, c, s, rav_exact.best(s, [i], url), m, PN[n]] for n, k, c, s, i, m in ITEMS]
    js = JS.replace('__CODES__', json.dumps(CODES, ensure_ascii=False)).replace('__HOW__', json.dumps(url(33124))).replace('__PNJS__', pn_card.JS).replace('__ITEMS__', json.dumps(items, ensure_ascii=False, separators=(',', ':')))
    open(ROOT + '/assets/tvila.js', 'w', encoding='utf-8', newline='\n').write(js)
    s = open(PAGE, encoding='utf-8').read()
    s = re.sub(r'<section class="k-sec g49" (?:data-g49="tvila"|data-tvila)>.*?</section>', lambda m: tool(), s, flags=re.S)
    s = re.sub(r'(<h2>איזה כלי צריך טבילה: הטבלה</h2>\s*)(?:<style>(?:(?!</style>).)*</style>)?(?:<p><button[^>]*data-pk-only.*?</p>)?<table.*?</table>', lambda m: m.group(1) + table(), s, flags=re.S)
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(s)
    print(len(ITEMS), 'items;', sum(1 for i in ITEMS if url(i[4]).endswith('litbol.html')), 'without own page')


main()
