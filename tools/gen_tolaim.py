# -*- coding: utf-8 -*-
"""תולעים בחסה ובירקות: כותבים שם של ירק, פרי או מזון ומקבלים אם לבדוק ואיך, לפי פסקי הרב שאול עזריאל.
יוצר את assets/tolaim.js ואת הדף. הרצה מקומית: python -I -X utf8 tools/gen_tolaim.py"""
import glob, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'
PAGE = ROOT + '/src/pages/kodesh/tolaim/index.html'

CODES = {'v': 'בודקים ומנקים', 'h': 'קשה מאוד לנקות. עדיף נקי מחרקים או קפוא', 's': 'שטיפה טובה מספיקה',
         'l': 'מסתכלים. אין צורך בטיפול מיוחד', 'q': 'שאלו רב'}

# (שם, מילים נוספות, קוד, איך עושים, מזהה תשובה, דגלים: F=קפוא, L=ירק שיש לו גרסה מפוקחת)
ITEMS = [
    ('חסה', 'לאליק חסות סלנובה', 'v', 'מפרידים את כל העלים ושוטפים עלה עלה תחת זרם מים. יש מקלים להשרות במי סבון ולשטוף שוב. בודקים כל עלה באור סביר. מבט בלבד בלי ניקוי לא מספיק. אפשר להשתמש בחסה רגילה, אבל עדיף ירק מפוקח.', 16681, 'L'),
    ('ירק מפוקח מחרקים (חסלט, גוש קטיף)', 'מפוקח חסלט קטיף', 's', 'שוטפים היטב במים, כי גם בירק נקי מחרקים יכולים להיכנס זבובונים בזמן האריזה. אין חובה לקנות ירק מפוקח, זה רק חוסך עבודה.', 13918, ''),
    ('כרוב', '', 'v', 'חותכים ושוטפים את העלים, עלה עלה. מי שקשה לו, חותך את העלים, משרה במי סבון ומסנן.', 29346, 'L'),
    ('כרובית', '', 'h', 'עדיף לקנות כרובית ללא חרקים או קפואה שכתוב עליה שנבדקה. בכרובית רגילה: מגררים חלק ניכר מהשכבה העליונה, במיוחד מקומות שחורים, חותכים לחתיכות קטנות, משרים כמה דקות במי סבון, מסננים, וחוזרים עד שהמים יוצאים נקיים. זה לוקח הרבה זמן.', 39570, 'L'),
    ('ברוקולי', 'ברוקלי', 'h', 'עדיף לקנות ברוקולי ללא חרקים או קפוא שכתוב עליו שנבדק. ברוקולי רגיל: שוטפים, מגררים חלק ניכר מהשכבה העליונה של הפרחים, חותכים לחתיכות קטנות, משרים במי סבון כמה דקות ומסננים, עד שהמים יוצאים נקיים.', 31472, 'L'),
    ('כרובית וברוקולי קפואים', 'כרובית ברוקולי ברוקלי סנפרוסט', 's', 'אפשר לקנות כרובית וברוקולי קפואים של סנפרוסט, גם הרגילים. חברה אחרת: לוודא שכתוב שהמוצר נקי מחרקים או שעבר בדיקה.', 32968, 'F'),
    ('תותים', 'תות שדה תותי', 'v', 'מסירים את הראש, שוטפים תחת זרם מים ומשפשפים היטב את גוף הפרי עם היד או האצבע. אין בעיה לאכול תותים כשמנקים כראוי.', 32047, ''),
    ('תותים בשייק או טחונים', 'שייק תות תותים טחון טחונים', 'v', 'בודקים ומנקים אותם לפני הטחינה, בדיוק כמו לפני אכילה.', 17271, ''),
    ('ארטישוק', 'ארטישוקים', 'v', 'בראשי ארטישוק: מפרידים את העלים. ארטישוק שלם: בוחרים סגורים, משרים במים עם חומץ או סבון וסוחטים, שוב ושוב עד שלא יוצא דבר. בזמן האכילה בודקים את קצות העלים.', 60, ''),
    ('מנגולד וסלק עלים', 'מנגולד סלק', 'v', 'מפרידים את העלים, שוטפים עלה עלה תחת זרם מים, בודקים כל עלה באור, חותכים ומשרים במים וסבון כחמש דקות. אפשר לאכול גם בלי פיקוח, רק צריך להשקיע יותר.', 13915, 'L'),
    ('תרד', '', 'v', 'אין חובה בכשרות מהדרין. מנקים ביסודיות. מי שקשה לו, קונה מחברה טובה.', 15293, 'L'),
    ('כוסברה', '', 'v', 'שוטפים היטב עלה עלה תחת זרם מים. אפשר גם גידול רגיל, רק צריך להשקיע יותר.', 44742, 'L'),
    ('פטרוזיליה ושמיר', 'פטרוזיליה פטרוזליה', 'v', 'בודקים עלה עלה גם כשהעלים קטנים, ומנקים היטב. מבט בלבד לא מספיק.', 21082, 'L'),
    ('סלרי', '', 'v', 'פותחים את הקלח ומחפשים בפנים, כי חרקים יכולים להסתתר בעומק ולא יורדים בשטיפה.', 38896, 'L'),
    ('נענע, לואיזה ושיבא לתה', 'נענע לואיזה שיבא שיבה תה עלים', 'v', 'שוטפים ובודקים עלה עלה. אפשר גם לסנן את התה במסננת צפופה (כמו רשת תיון).', 42373, ''),
    ('תה בתיון', 'תיון שקית תה', 'l', 'תיון ורשת צפופה לא מעבירים חרקים, ולכן אין צורך לברור.', 9650, ''),
    ('כרישה', '', 'v', 'מפרידים את העלים ושוטפים היטב.', 45669, ''),
    ('קולורבי', '', 'l', 'הרב לא שמע שקולורבי נמנה עם הירקות הנגועים בחרקים.', 7957, ''),
    ('תירס (קלח)', 'תירס קלח קלחים', 'v', 'חותכים את הקצוות (או את הקלח לשניים). אם הגרגירים נראים טוב, לא דהויים ולא נקובים, שוטפים ואוכלים.', 37133, ''),
    ('אורז', '', 'v', 'מפזרים על משטח לבן ומחפשים חרקים ותולעים. קורים לבנים שמחברים גרגירים הם סימן לנגיעות. נקודות שחורות אינן חרקים.', 28954, ''),
    ('עדשים', 'עדשה', 'v', 'עדשים צריכות בדיקה ממש, ולא מספיק להסתכל על האריזה. איך בודקים: שאלו רב.', 43148, ''),
    ('שעועית לבנה וקטניות', 'שעועית קטניות', 'l', 'בהרבה קטניות די להסתכל שהאריזה לא נגועה. אין צורך בקנייה של "נקי מחרקים". עדשים בודקים ממש.', 31957, ''),
    ('קמח', 'קמח חיטה', 'l', 'בימינו הקמח בחנויות בחזקת נקי, והניפוי אינו חובה. אם רואים חרקים, מנפים ואפשר להשתמש.', 44193, ''),
    ('סולת', '', 'l', 'מסתכלים שהשקית שלמה ואין קורים בתוכה.', 38808, ''),
    ('שיבולת שועל', 'קוואקר', 'l', 'מביטים שהאריזה שלמה ואין חרקים. אין צורך לנפות.', 35791, ''),
    ('גרנולה', '', 'v', 'בודקים בעין גם את התערובת וגם את הגרגירים עצמם.', 6288, ''),
    ('גרעיני חמניה', 'חמניה חמנייה גרעינים פיצוחים', 'v', 'נגועים מאוד, גם בלי סימנים מבחוץ. פותחים כל גרעין ובודקים.', 871, ''),
    ('קשיו וגרעיני דלעת', 'קשיו דלעת גרעיני גרעינים', 'l', 'אין צורך בבדיקה אלא אם יש סימנים חיצוניים מחשידים.', 871, ''),
    ('שום', '', 'l', 'חרקים בקליפות הם דבר נדיר מאוד ואין לחשוש להם.', 31751, ''),
    ('צימוקים', 'צימוק', 'l', 'בתנאי אחסון ראויים לא אמורים להיות חרקים. אפשר לפזר ערימה על משטח בהיר ולהסתכל.', 39505, ''),
    ('פירות יבשים', 'יבשים מיובשים משמש שזיף', 'v', 'שוטפים במים חמים ומסתכלים בעיניים. אם לא רואים חרקים, אין לחוש.', 3912, ''),
    ('תאנים מיובשות', 'תאנים מיובשים מיובשות', 'v', 'אפשר לאכול, ובודקים היטב בעיניים.', 17172, ''),
    ('תמרים', 'תמר מג\'הול מגהול', 'v', 'מסתבר שיש חיוב בדיקה בתמרים.', 16606, ''),
    ('פטריות', 'פטרייה', 'q', 'יש פטריות שהנגיעות בהן גבוהה מאוד וצריך בדיקה. איזו פטרייה ואיך: שאלו רב.', 38131, ''),
    ('זיתים', 'זית', 'q', 'הרב לא יודע מה רמת הנגיעות בזיתים. אם היא גבוהה, ודאי שצריך לבדוק.', 38722, ''),
    ('עלי גפן', 'גפן', 'q', 'הרב אמר שאינו בקי בנגיעות של עלי גפן.', 8425, ''),
    ('אספרגוס', '', 'q', 'הרב אמר שאינו מכיר את המוצר מספיק.', 27671, ''),
    ('דגים (תולעת האניסקיס)', 'דג דגים אניסקיס אנסיקיס', 'q', 'הרב לא מכיר את הסוגיה.', 30640, ''),
]


def anchors():
    a = {}
    for f in sorted(glob.glob(SITE + '/t-*.html')):
        for i in re.findall(r'id="q(\d+)"', open(f, encoding='utf-8', errors='replace').read()):
            a.setdefault(int(i), os.path.basename(f) + '#q' + i)
    return a


A = anchors()
MISSING = []


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rav_exact


def url(i):
    if os.path.exists('%s/shela-%d.html' % (SITE, i)):
        return RAV_URL + 'shela-%d.html' % i
    if i in A:
        return RAV_URL + A[i]
    MISSING.append(i)
    return RAV_URL + 't-04.07.04.html'


JS = r'''/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = __CODES__;
  var ITEMS = __ITEMS__;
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
    p.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'לתשובת הרב על זה', 'gold'));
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
'''

PICKS = ['חסה', 'תותים', 'קמח', 'כרובית', 'אורז', 'כוסברה', 'נענע', 'ברוקולי', 'כרוב', 'תירס', 'עדשים', 'תמרים']

FAQ = [
    ('איך בודקים תולעים בחסה?', 'מפרידים את העלים, שוטפים עלה עלה תחת זרם מים ובודקים כל עלה באור סביר. יש מקלים להשרות במי סבון ולשטוף שוב. ירק מפוקח מחרקים רק שוטפים היטב.'),
    ('חייבים לקנות חסה של גוש קטיף או חסלט?', 'לא. לפי הרב עזריאל אין חובה. ירק מפוקח חוסך עבודה, וירק רגיל אפשר לנקות בבית.'),
    ('צריך לנפות קמח?', 'בימינו הקמח בחנויות בחזקת נקי והניפוי אינו חובה. אם רואים בו חרקים, מנפים ואפשר להשתמש.'),
    ('איך מנקים תותים מתולעים?', 'מסירים את הראש, שוטפים תחת זרם מים ומשפשפים היטב את גוף הפרי עם היד.'),
    ('מה עם חרק שלא רואים בלי זכוכית מגדלת?', 'מה שאי אפשר לראות בעין רגילה לא נאסר. חרק שנסתר בתוך עלים ואפשר לראותו אם מחפשים, צריך לחפש.'),
    ('מותר לבדוק ולנקות ירקות בשבת?', 'ירק מפוקח אפשר לשטוף ולהשרות, אחרי שמפרידים עלים ושוטפים תחת זרם מים. ירק שרואים עליו חרקים: להכין לפני שבת, ובספק שאלו רב.'),
    ('מצאתי חרק באורז או בתבשיל. מה הדין?', 'באורז יבש אפשר לברור ולהשתמש. בתבשיל, אם נמצאו חרק או שניים מוציאים אותם. אם יש יותר, שאלו רב.'),
]


def tool():
    chips = ''.join('<button type="button" class="g49-b" data-to-pick="%s">%s</button>' % (x, x) for x in PICKS)
    opts = ''.join('<option value="%s">' % html.escape(i[0]) for i in ITEMS)
    return ('<section class="k-sec g49" data-tolaim>\n<div class="g49-card"><div class="g49-fields"><label class="g49-f">כתבו שם של ירק, פרי או מזון'
            '<input class="g49-in tv-q-in" type="search" list="to-list" autocomplete="off" placeholder="למשל: חסה" data-to="q"></label></div>'
            '<datalist id="to-list">' + opts + '</datalist><div class="g49-btns">' + chips + '</div>'
            '<div data-to="res" role="status"></div>'
            '<div class="g49-btns" data-to="btns" hidden><button type="button" class="g49-b g49-main" data-to="copy">העתקה</button><button type="button" class="g49-b" data-to="share">שיתוף</button></div>'
            '<p class="g49-note" data-to="msg" role="status"></p>'
            '<p class="g49-note">לפי פסקי הרב שאול עזריאל לשואלים. אין תשובה ברורה? שאלו רב.</p></div>\n</section>')


def a(href, t):
    return '<a class="gold" href="%s" target="_blank" rel="noopener">%s</a>' % (href, t)


def table():
    rows = ''.join('<tr><td>%s</td><td>%s</td></tr>' % (a(rav_exact.best(i[3], [i[4]], url), html.escape(i[0])), CODES[i[2]]) for i in ITEMS)
    return '<table class="g36-table"><tr><th scope="col">מה</th><th scope="col">מה עושים</th></tr>' + rows + '</table>'


def page():
    desc = 'תולעים בחסה: כתבו ירק או פרי ובדקו איך מנקים.'
    title = 'תולעים בחסה, קמח ותותים: איך בודקים'
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': x}} for q, x in FAQ]}
    css = ('<style>.tv-item{border-top:2px solid #c7d2e8;padding-top:8px;margin-top:8px}.tv-name{font-weight:800;text-align:center;font-size:1.15rem;margin:0}'
           '.g49-card a.gold{color:#0a3fb5;font-weight:700;text-decoration:underline;display:inline-block;padding:8px}.tv-q-in{width:min(18em,80vw)!important;text-align:center}'
           '.g49-out.tv-v,.g49-out.tv-h{background:#0a3fb5;color:#fff!important}</style>')
    meta = {'site': 'kelim', 'nav': 'tchumim', 'tool': 'kodesh-tolaim', 'title': title, 'description': desc, 'og_title': title,
            'priority': '0.8', 'crumbs': [['תפילה וברכות', '/kodesh/brachot/'], ['תולעים בחסה ובירקות', None]],
            'head': '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal49.css">' + css
                    + '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>',
            'foot': '<script src="/assets/tolaim.js" defer></script>'}
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>\n' % (q, x) for q, x in FAQ)
    body = '''<header class="k-hero">
  <h1>תולעים בחסה ובירקות: איך בודקים ומנקים</h1>
  <p class="chesed-line" style="background:#0a5cff;color:#fff;font-weight:700;border-radius:12px;padding:10px 14px;margin:10px 0;text-align:center">מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. ועוד מאות כלים במתנה.</p>
  <p class="sub">כותבים שם של ירק, פרי או מזון ורואים מיד אם צריך לבדוק ואיך מנקים. לפי פסקי הרב שאול עזריאל.</p>
</header>

%s

<!--seo-txt-->
<section class="k-sec seo-txt">
<h2>איך מנקים חסה, כרוב ועלים ירוקים</h2>
<p>הדרך שהרב עזריאל מורה לחסה רגילה: מפרידים את כל העלים, שוטפים עלה עלה בדקדוק תחת זרם מים, ובודקים כל עלה באור סביר. פוסקי זמננו מורים גם להשרות במי סבון ולשטוף שוב, ויש מקלים להשתמש בהשריה ושטיפה במקום בדיקה דקדקנית. מי שזה קשה לו, קונה ירק בגידול מפוקח מחרקים ושוטף אותו היטב.</p>
<ul><li>מפרידים את העלים לפני ההשריה, ולא משרים קלח שלם.</li><li>זרם מים לבדו לא תמיד מפריד חרק מהעלה, ולכן מסתכלים על כל עלה.</li><li>עלים קטנים כמו פטרוזיליה וכוסברה בודקים אחד אחד.</li><li>אריזה סגורה בלי השגחה על חרקים היא כמו ירק רגיל.</li></ul>
<h2>תולעים בתותים, בקמח ובאורז</h2>
<p>בתותים יש חרקים שקשה לראות, אבל כשמנקים כראוי אין בעיה לאכול: מסירים את הראש, שוטפים בזרם ומשפשפים. לפני שייק או ריסוק בודקים כמו לפני אכילה.</p>
<p>קמח מתליע כשהוא כבר מנותק מהקרקע, ולכן אין בו חובת בדיקה מצד הדין (שולחן ערוך יורה דעה סימן פד), ובימינו הוא נקי. באורז מפזרים על משטח לבן ומחפשים תולעים וקורים. עדשים צריכות בדיקה ממש.</p>
<h2>איזה ירק צריך בדיקה: הטבלה</h2>
%s
<p>הטבלה מסכמת את פסקי הרב שאול עזריאל, וכל שם מקשר לתשובה באתר הרב. כשהרב ענה יותר מפעם אחת, קובעת התשובה האחרונה. מה שלא מופיע כאן: שאלו רב.</p>
<h2>מה רואים בעין, ומה לא</h2>
<p>לפי הרב עזריאל, איסור חרקים חל על מה שאדם רגיל רואה בעין. זכוכית מגדלת ומיקרוסקופ לא קובעים. לעומת זאת, חרק שמסתתר בתוך עלים או בקלח ואפשר לראותו אם פותחים ומחפשים, אינו נחשב "לא נראה", וצריך לחפש אותו.</p>
<h2>ירקות קפואים, חסלט וגוש קטיף</h2>
<p>אין חובה לקנות ירקות נקיים מחרקים. זה שירות שחוסך עבודה. גם בירק מפוקח שוטפים היטב, כי בזמן האריזה יכולים להיכנס זבובונים. בקפוא יש הבדל בין חברות: ההקפאה לבדה לא מסלקת חרקים, ולכן בודקים מה כתוב על האריזה. בכרובית ובברוקולי קפואים של סנפרוסט הרב מתיר.</p>
<p>עדכון אחרון: 23.12.2026. לשאלה למעשה שאלו רב. לתשובות נוספות: %s.</p>
<h2>עוד למטבח ולכשרות</h2>
<p>דפים קשורים:</p><ul><li><a class="gold" href="/kodesh/brachot/tvilat-kelim/">טבילת כלים: צריך לטבול?</a></li><li><a class="gold" href="/kodesh/hafrashat-challah/">הפרשת חלה</a></li><li><a class="gold" href="/kodesh/brachot/ma-mevarchim/">מה מברכים</a></li><li><a class="gold" href="/kodesh/birkat-hamazon/">ברכת המזון</a></li><li><a class="gold" href="/kodesh/brachon/">ברכון</a></li><li><a class="gold" href="/bait/kniyot/">רשימת קניות</a></li><li><a class="gold" href="/bait/">כלים לבית ולמשפחה</a></li></ul>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">שאלות ותשובות</h2>
  %s</section>
<!--/seo-txt-->
''' % (tool(), table(), a(RAV_URL + 't-04.07.04.html', 'בדיקת ירקות מחרקים, באתר הרב'), faq)
    return '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + body


def main():
    items = [[n, k, c, s, rav_exact.best(s, [i], url), f] for n, k, c, s, i, f in ITEMS]
    js = JS.replace('__CODES__', json.dumps(CODES, ensure_ascii=False)).replace('__ITEMS__', json.dumps(items, ensure_ascii=False, separators=(',', ':')))
    open(ROOT + '/assets/tolaim.js', 'w', encoding='utf-8', newline='\n').write(js)
    os.makedirs(os.path.dirname(PAGE), exist_ok=True)
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(page())
    print(len(ITEMS), 'items; no own anchor:', sorted(set(MISSING)))


main()
