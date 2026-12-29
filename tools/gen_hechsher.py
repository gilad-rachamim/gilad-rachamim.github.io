# -*- coding: utf-8 -*-
"""איך מכשירים: כותבים שם של מכשיר או כלי ומקבלים אם אפשר להכשיר ואיך, לפי פסקי הרב שאול עזריאל.
יוצר את assets/hechsher.js ומעדכן את הדף. הרצה מקומית: python -I -X utf8 tools/gen_hechsher.py"""
import glob, html, json, os, re, sys
import pn_card

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'
PAGE = ROOT + '/src/pages/kodesh/hagalat-kelim/index.html'

CODES = {
    'clean': 'מספיק ניקוי טוב',
    'heat': 'אפשר: מנקים ומחממים חזק',
    'boil': 'אפשר: מנקים ומרתיחים מים',
    'hag': 'צריך הגעלה',
    'flame': 'ליבון בלהבה',
    'no': 'אי אפשר להכשיר',
    'dep': 'תלוי. קראו את הפירוט',
}

# (שם, מילים נוספות, קוד, תשובה קצרה, מזהה תשובה)
ITEMS = [
    ('תנור לא כשר או יד שנייה', 'תנור טרף אפייה', 'heat', 'מנקים היטב, כולל התבניות, ומפעילים על חום גבוה כשעה יחד עם התבניות.', 27176),
    ('תנור בין בשרי לחלבי', 'תנור בשרי חלבי מבשרי לחלבי מחלבי לבשרי', 'heat', 'לא צריך לחכות 24 שעות. מנקים את חלל התנור, מחליפים תבניות ומפעילים ריק כחצי שעה.', 39808),
    ('תנור פירוליטי', 'תנור פירוליטי ניקוי עצמי', 'heat', 'הניקוי העצמי הוא הכשרה טובה. אחרי ניקוי טוב אפשר להסתפק גם בתוכנית הקצרה.', 45378),
    ('תבניות ורשת של תנור', 'תבנית תבניות רשת תנור אפייה מגש טרף', 'heat', 'מנקים היטב ומכניסים לתנור נקי על חום גבוה. אין צורך בליבון.', 44935),
    ('תבנית אמייל', 'אמאייל אמייל תבנית מצופה', 'dep', 'כלי מתכת מצופה אמייל מכשירים כרגיל: תבנית מנקים ומכניסים לתנור נקי על חום גבוה, וסיר מגעילים. כלי חרס מצופה: לא.', 43699),
    ('מיקרוגל', 'מיקרוגל מיקרו מקרוגל טרף בשרי חלבי', 'clean', 'מנקים היטב את החלל והמשטח וזה מספיק. אפשר גם להרתיח בתוכו כוס מים עם מעט סבון.', 44552),
    ('מיקרוגל עם גריל', 'מיקרוגל מיקרו גריל', 'heat', 'מנקים היטב ומפעילים אותו ריק על מצב גריל.', 43647),
    ('צלחת של מיקרוגל', 'צלחת מיקרוגל מיקרו מסתובבת זכוכית', 'clean', 'הצלחת מזכוכית, ולכן מספיקה שטיפה.', 43815),
    ('טוסטר וטוסטר אובן', 'טוסטר אובן מצנם לחיצה', 'dep', 'טוסטר אובן דינו כתנור: מנקים היטב ומפעילים על חום גבוה, ולפסח בתנאי שהוא מגיע ל-220 מעלות לפחות. טוסטר ומצנם: רק אם אפשר לנקות לגמרי, כולל כל החורים, ואז מפעילים ריק. ברוב המקרים אי אפשר. לפסח לא מכשירים אותם, מנקים ומצניעים.', 43558),
    ('כיריים גז וחצובות', 'כיריים גז חצובה חצובות', 'clean', 'ניקוי טוב מספיק. המחמיר יערה על החצובות מים חמים. בלי ליבון.', 43758),
    ('כיריים אינדוקציה וחשמליות', 'כיריים אינדוקציה חשמלית חשמליות קרמיות', 'clean', 'מנקים היטב עם מים וסבון ודי בזה.', 43687),
    ('כיור', 'כיור נירוסטה חרסינה', 'clean', 'ניקוי טוב מספיק. המחמיר יערה על הקרקעית מים רותחים.', 43621),
    ('שיש', 'שיש גרניט משטח מטבח', 'clean', 'מנקים. אם אפשר לערות מים רותחים מה טוב, ואם לא, זה לא מעכב. לא צריך לחכות 24 שעות.', 44471),
    ('שולחן', 'שולחן עץ פינת אוכל', 'clean', 'מנקים היטב. אם אפשר לערות מים רותחים מה טוב.', 43826),
    ('מקרר ומקפיא', 'מקרר מקפיא פריזר', 'clean', 'מנקים היטב, ובודקים שלא נשארו חמץ או פירורים. כשהוא נקי אפשר להשתמש בו.', 11504),
    ('מדיח כלים', 'מדיח כלים', 'heat', 'מנקים היטב, גם את המסנן, ומפעילים ריק על החום הגבוה ביותר. מדיח אינו תחליף להגעלה של כלים.', 43909),
    ('פלטה של שבת', 'פלטה פלאטה שבת', 'clean', 'מנקים היטב ומכסים בנייר כסף. זה מספיק כשמניחים עליה בפסח סירים וכלים, ולא אוכל ישירות.', 43748),
    ('מיחם', 'מיחם מחם שבת', 'dep', 'לא הניחו עליו חמץ: ניקוי מספיק. הניחו לעיתים רחוקות: מנקים, מרתיחים בו מים, ואת המכסה מגעילים. מניחים עליו לחם בקביעות: המכסה צריך ליבון וזה לא אפשרי, ולכן מחליפים מכסה או משתמשים בלי מכסה.', 27708),
    ('קומקום חשמלי', 'קומקום מים חשמלי', 'boil', 'מנקים מבחוץ, ממלאים מים מעט מעל הקו הרגיל ומרתיחים.', 9728),
    ('מכונת קפה של קפסולות', 'מכונת קפה קפסולות אספרסו נספרסו', 'clean', 'מנקים ומפעילים בלי קפסולה.', 44066),
    ('מכונת קפה טוחנת', 'מכונת קפה טוחנת פולים מטחנה', 'clean', 'אם השתמשו רק בקפה שחור וחלב רגיל, מספיק לנקות היטב.', 43911),
    ('בלנדר ומעבד מזון', "בלנדר מעבד מזון מוט נינג׳ה נינג'ה סכינים להבים", 'dep', 'שימוש קר, בלי דברים חריפים או חמוצים מאוד: מספיק ניקוי טוב. חתכו בו דברים חריפים (כמו שום ובצל) או חמוצים מאוד: מגעילים את הסכינים, ולשאר החלקים מספיק ניקוי. מוט שטוחנים בו מרק חם בתוך הסיר: הגעלה.', 43618),
    ('מיקסר וקערת לישה', 'מיקסר מערבל קערה בצק התפחה', 'dep', 'המכשיר: ניקוי טוב, גם בסדקים. קערה שמתפיחים בה בצק: הגעלה.', 36410),
    ('גריל נינג׳ה', 'גריל נינג׳ה נינגה נינג\'ה', 'heat', 'מנקים היטב ומפעילים על חום גבוה.', 32579),
    ('מנגל גז', 'מנגל גז גריל', 'heat', 'מנקים היטב את הרשת והמכסה ומפעילים כשהוא סגור על חום גבוה.', 46449),
    ('רשת מנגל פחמים', 'רשת מנגל פחמים צלייה', 'flame', 'מסירים לכלוך גדול ומכניסים את הרשת ללהבות עד שהיא רותחת ממש.', 41750),
    ('סיר (הגעלה)', 'סיר סירים קדרה הגעלה מתכת נירוסטה אלומיניום', 'hag', 'מנקים היטב, ונוהגים להמתין 24 שעות מהשימוש האחרון בחם. מכניסים לתוך סיר מים מבעבעים שעל האש. למלא את הסיר במים רותחים לא מועיל. סיר גדול מאוד: מרתיחים בו מים וזורקים פנימה אבן רותחת, כדי שהמים יעלו ויגלשו.', 12195),
    ('סיר לחץ', 'סיר לחץ', 'hag', 'דינו כמו כל סיר רגיל: הגעלה.', 40165),
    ('סכו״ם', 'סכום סכו״ם מזלג כף כפית מצקת סכין', 'hag', 'מגעילים, אחרי 24 שעות בלי שימוש בדבר חם. סכו״ם שמשמש לאכילה בלבד אפשר להגעיל בלי להמתין. כך גם סכו״ם שחציו פלסטיק.', 43822),
    ('מחבת טפלון', 'מחבת טפלון סיר טפלון ציפוי', 'hag', 'מגעילים. אין צורך בליבון.', 44060),
    ('מחבת ברזל יצוק', 'מחבת ברזל יצוק סיר ברזל', 'hag', 'מנקים היטב, גם את הפיח, ומגעילים בתוך כלי.', 35551),
    ('כלי זכוכית', 'זכוכית כוס כוסות צלחת צלחות קערה קורל', 'clean', 'לא צריכים הכשרה, מספיק ניקוי. צלחות עם עיטורים בולטים, לפי הרב, צריכות הגעלה.', 39780),
    ('פיירקס', 'פיירקס פרייקס תבנית זכוכית', 'clean', 'פיירקס זה זכוכית: רחיצה טובה.', 4996),
    ('כלי פלסטיק וסיליקון', 'פלסטיק סיליקון סליקון קופסה קופסאות קערה תבנית', 'hag', 'מגעילים, בתנאי שאין בהם חריצים עמוקים ואפשר לנקות אותם היטב.', 12900),
    ('קרש חיתוך', 'קרש חיתוך עץ פלסטיק', 'dep', 'מנקים היטב. אם יש בו חריצים שאי אפשר לנקות, לא משתמשים בו. הניחו עליו חמץ חם, כמו פיתות: לא משתמשים בו בפסח. הניחו עליו בשר חם ישר מהסיר: דינו כצלחת בשרית, ולא משתמשים בו לחלבי.', 43965),
    ('כף עץ', 'כף עץ מקל תרווד', 'hag', 'מגעילים. אם יש בקעים שאי אפשר לנקות, אי אפשר להכשיר.', 39241),
    ('כלי חרס', 'חרס חרס מצופה', 'no', 'חכמים גזרו שאי אפשר להכשיר כלי חרס, גם לא בכבשן.', 44897),
    ('קרמיקה', 'קרמי צלחת קרמיקה ספל', 'no', 'אי אפשר להכשיר. במשך השנה אפשר לאכול בהן דברים לא חמים. בפסח נהגו לא להשתמש בהן כלל, גם אם שימשו רק לקר.', 41702),
    ('פורצלן וחרסינה', 'פורצלן חרסינה צלחת כוס', 'no', 'דינם כחרס. כלי חרסינה שמחממים בהם אוכל אי אפשר להכשיר. בפסח נהגו לא להשתמש גם בכלים ששימשו רק לקר.', 46145),
]

PICKS = ['מיקרוגל', 'תנור', 'כיריים', 'סיר', 'סכום', 'תבנית תנור', 'פלטה', 'מדיח', 'שיש', 'כיור', 'טוסטר', 'כלי זכוכית', 'פלסטיק', 'מנגל']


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
    return RAV_URL + A[i] if i in A else RAV_URL + 'eich-machshirim.html'


JS = r'''/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = __CODES__;
  var ITEMS = __ITEMS__;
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
__PNJS__  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'g49-out hk-q', 'שאלו רב'));
      c.appendChild(el('p', 'g49-note', 'לא מצאנו תשובה ברורה של הרב על "' + q + '". נסו שם קצר יותר, או שאלו את הרב.'));
      var p = el('p', 'g49-note');
      p.appendChild(doc.createTextNode(' · '));
      p.appendChild(doc.createTextNode(' · '));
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
      p.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'לתשובת הרב על זה', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, שאלה על הכשרת ' + it[0] + ': '), 'שאלה לרב', 'gold'));
      c.appendChild(p);
    pnBlock(c, it[5]);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(לפי הרב שאול עזריאל' + (first[5] && first[5][0] === 'differ' ? '; בפניני הלכה דעה אחרת' : '') + ') https://hakelim.com/kodesh/hagalat-kelim/';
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
'''


def tool():
    chips = ''.join('<button type="button" class="g49-b" data-hk-pick="%s">%s</button>' % (x, x) for x in PICKS)
    opts = ''.join('<option value="%s">' % html.escape(i[0]) for i in ITEMS)
    return ('<section class="k-sec g49" data-hechsher>\n<div class="g49-card"><div class="g49-fields"><label class="g49-f">כתבו שם של מכשיר או כלי'
            '<input class="g49-in hk-q-in" type="search" list="hk-list" autocomplete="off" placeholder="למשל: מיקרוגל" data-hk="q"></label></div>'
            '<datalist id="hk-list">' + opts + '</datalist>'
            '<div class="g49-btns">' + chips + '</div>'
            '<div data-hk="res" role="status"></div>'
            '<div class="g49-btns" data-hk="btns" hidden><button type="button" class="g49-b g49-main" data-hk="copy">העתקה</button><button type="button" class="g49-b" data-hk="share">שיתוף</button></div>'
            '<p class="g49-note" data-hk="msg" role="status"></p>'
            '<p class="g49-note">' + pn_card.NOTE + ' אין תשובה ברורה? שאלו רב.</p></div>\n</section>')


def table():
    PN = pn_card.load('hechsher')
    rows = ''.join('<tr data-pn="%s"><td><a class="gold" href="%s" target="_blank" rel="noopener">%s</a></td><td><strong>%s.</strong> %s</td><td>%s</td></tr>'
                   % (PN[i[0]][0], rav_exact.best(i[3], [i[4]], url), html.escape(i[0]), CODES[i[2]], html.escape(i[3]), pn_card.cell(PN[i[0]])) for i in ITEMS)
    return (pn_card.CSS + pn_card.button(PN.values()) + '<table class="g36-table"><tr><th scope="col">המכשיר או הכלי</th>'
            '<th scope="col">הרב עזריאל</th><th scope="col">פניני הלכה</th></tr>' + rows + '</table>')


def main():
    PN = pn_card.load('hechsher')
    items = [[n, k, c, s, rav_exact.best(s, [i], url), PN[n]] for n, k, c, s, i in ITEMS]
    js = JS.replace('__PNJS__', pn_card.JS).replace('__CODES__', json.dumps(CODES, ensure_ascii=False)).replace('__ITEMS__', json.dumps(items, ensure_ascii=False, separators=(',', ':')))
    open(ROOT + '/assets/hechsher.js', 'w', encoding='utf-8', newline='\n').write(js)
    s = open(PAGE, encoding='utf-8').read()
    s = re.sub(r'<section class="k-sec g49" data-hechsher>.*?</section>', lambda m: tool(), s, flags=re.S)
    s = re.sub(r'(<h2>טבלה: איך מכשירים כל מכשיר וכלי</h2>\s*)(?:<style>(?:(?!</style>).)*</style>)?(?:<p><button[^>]*data-pk-only.*?</p>)?<table.*?</table>', lambda m: m.group(1) + table(), s, flags=re.S)
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(s)
    print(len(ITEMS), 'items;', sum(1 for i in ITEMS if url(i[4]).endswith('machshirim.html')), 'without own page')


main()
