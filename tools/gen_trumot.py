# -*- coding: utf-8 -*-
"""תרומות ומעשרות: כותבים פרי, ירק או מצב ומקבלים אם להפריש ואם לברך, לפי פסקי הרב שאול עזריאל.
יוצר את assets/trumot-azriel.js ומעדכן את הכלי והטבלה בדף. הרצה מקומית: python -I -X utf8 tools/gen_trumot.py"""
import glob, html, json, os, re, sys
import pn_card

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'
PAGE = ROOT + '/src/pages/kodesh/brachot/trumot-maasrot/index.html'

CODES = {
    'b': 'מפרישים, בברכה',
    's': 'מפרישים, בלי ברכה',
    'd': 'מפרישים. ודאי שלא הופרש: בברכה. ספק: בלי ברכה',
    'n': 'לא צריך להפריש',
    'c': 'תלוי. קראו את הפירוט',
    'q': 'שאלו רב',
}

# מאיפה הגיע: מזהה -> (שם, מילות זיהוי, קוד, הסבר, מזהי תשובות)
SOURCES = [
    ('shuk', 'נקנה בשוק או בחנות בלי השגחה', 'שוק בשוק מהשוק דוכן ירקן מהירקן בלי ללא קניתי', 's',
     'לפי הרב, בימינו לא בטוח שרוב הפירות שבשוק מעושרים, ולכן עד שלא יתברר מפרישים בלי ברכה.', [46483, 46423]),
    ('hechsher', 'חנות עם תעודת השגחה', 'השגחה תעודה תעודת הכשר כשרות סופר בסופר מהסופר', 'c', 'ירקות ארוזים, כמו של חסלט, שכתוב עליהם שהופרשו תרומות ומעשרות: אין צורך להפריש. על תוצרת בתפזורת בחנות עם תעודה לא מצאנו תשובה מפורשת של הרב: בדקו שהתעודה תקפה ושכתוב בה שהופרשו, ובספק שאלו רב.', [30033]),
    ('mine', 'מהעץ או מהגינה שלי, והכנסתי הביתה', 'גינה מהגינה בגינה גינתי חצר מהחצר בחצר שלי מהעץ', 'b',
     'תוצרת מהחצר שלכם שלא הופרשה: מפרישים מעט יותר מאחוז, כל מין על מינו, ומברכים לפני ההפרשה.', [43115, 35563]),
    ('tree', 'אוכלים פרי אחד בכל פעם ליד העץ', 'תחת מתחת אחד', 'n', 'אכילת עראי: קוטפים פרי אחד, אוכלים אותו ליד העץ, ורק אחרי שסיימו קוטפים עוד אחד. קטפתם יותר מאחד, או הכנסתם הביתה (ומסתבר שגם לרכב): חייבים להפריש. ברימון ובענבים כל גרגר נחשב פרי, ולכן רימון או אשכול שלם חייבים.', [1156, 43077, 43165]),
    ('katif', 'קטיף עצמי בשדה', 'קטיף בקטיף קטפנו', 's', 'מפרישים לפני שאוכלים, גם בשדה, ובלי ברכה, כי לפי הרב יש בהפרשה הזו כמה ספקות. אפשר לקטוף כמות, להפריש ולאכול, וכך כמה פעמים. אי אפשר לאכול תוך כדי הקטיף בלי להפריש. אם בעל השדה כבר הפריש, אין צורך.', [43079, 9169]),
    ('gift', 'מתנה משכן או מקרוב, מגינה פרטית', 'מתנה שכן משכן חבר מחבר קיבלתי קיבלנו קרוב הביאו', 'd',
     'כל מי שמקבל תוצרת מגינה פרטית צריך לבדוק אם הופרשה, או להפריש מעצמו מספק (בלי ברכה). כשוודאי שלא הופרש, מברכים.', [41122, 25507]),
    ('pot', 'עציץ נקוב או אדנית במרפסת', 'אדנית באדנית מרפסת במרפסת נקוב', 'b',
     'עציץ נקוב חייב כמו כל ירק. גם באדנית במרפסת מקורה מפרישים בברכה.', [45768, 40405]),
    ('potin', 'עציץ לא נקוב בתוך הבית', 'עציץ בעציץ בית בבית', 'q',
     'בעבר ענה הרב שגם עציץ שאינו נקוב חייב מדרבנן, ובתשובה מאוחרת כתב שיש הבדל בין עציץ נקוב ללא נקוב. לכן שאלו רב.', [46644, 30260]),
    ('water', 'גידול בכוס מים', 'מים במים כוס בכוס', 'c', 'בתשובה על ירקות בכוס מים הורה הרב להפריש בלי ברכה מצד הספק. בתשובה מאוחרת, על גינה הידרופונית במרפסת מקורה, כתב שיש בזה מחלוקת והרבה צדדים לומר שלא צריך להפריש, ומי שרוצה יפריש בלי ברכה.', [42744, 12393]),
    ('goy', 'נכרי גידל וקטף', 'נכרי מנכרי גוי מגוי ערבי מערבי דרוזי', 'n', 'תוצרת שנכרי גידל וקטף אין בה חיוב. אם יהודי גידל, צריך להפריש גם כשקניתם מנכרי. קניתם מנכרי ולא ידוע מי גידל: מספק אין צורך להפריש.', [6516, 41156, 20984]),
    ('chul', 'תוצרת שגדלה בחוץ לארץ', 'חול חוץ מיובא מיובאים לארץ ייבוא', 'n',
     'אין תרומות ומעשרות בתוצרת שגדלה בחוץ לארץ.', [30663]),
    ('hefker', 'הפקר ממש, בלי בעלים', 'הפקר מהפקר', 'n',
     'פטור רק בהפקר ממש: אין בעלים ואף אחד לא מטפל. ענפים היוצאים לרשות הרבים מעץ שלכם חייבים.', [46512, 34195]),
    ('public', 'מגינה ציבורית', 'ציבורית ציבורי עירייה העירייה', 'c',
     'אם העירייה מתירה לקטוף בלי הגבלה, פטור. אחרת מסתבר שחייבים, וצריך גם לברר שמותר לקטוף בכלל, כי עצים אלה נטעו לנוי.', [20866, 44890]),
]

# תוצרת: (שם, מילים, סוג, קוד קבוע או '', הסבר, מזהים). סוג: veg / fruit / etrog
P = lambda name, words, kind='veg', code='', note='', ids=(): (name, words, kind, code, note, list(ids))
VEG = 'עגבניה עגבניות עגבנייה מלפפון מלפפונים פלפל פלפלים בצל בצלים שום שומים חסה כרוב כרובית ברוקולי גזר גזרים תפוח אדמה תפוחי בטטה בטטות קישוא קישואים חציל חצילים דלעת דלורית סלק צנון צנונית קולרבי סלרי שומר ארטישוק אספרגוס תרד מנגולד לפת קוביה במיה שעועית אפונה פול עדשים חומוס תירס מלון אבטיח תות תותים תותי שדה פטרוזיליה כוסברה שמיר בזיליקום זעתר נענע מרווה פלפלים חריפים'
FRUIT = 'תפוח תפוחים אגס אגסים לימון לימונים תפוז תפוזים קלמנטינה קלמנטינות מנדרינה מנדרינות אשכולית אשכוליות פומלה פומלות בננה בננות ענב ענבים זית זיתים תמר תמרים תאנה תאנים רימון רימונים שזיף שזיפים אפרסק אפרסקים נקטרינה משמש משמשים דובדבן דובדבנים שסק שסקים אבוקדו מנגו פפאיה גויאבה גויבה קיווי אפרסמון שקד שקדים אגוז אגוזים פקאן תות עץ תות-עץ פסיפלורה ליצי אננס סברס צבר חרוב רימונית'
ITEMS = [
    P('עשב שלא נאכל (שיבא, לואיזה, לימונית)', 'שיבא שיבה לואיזה לימונית מליסה', 'veg', 'n',
      'עשבים שלא נאכלים, רק נותנים טעם ומוציאים אותם: פטורים.', [43373, 16662]),
    P('עלי דפנה', 'דפנה', 'veg', 'n', 'לא נאכלים בפני עצמם, ולכן אין צורך להפריש.', [11420]),
    P('עלי גפן', 'גפן', 'veg', 'n', 'המנהג הרווח לפטור עלי גפן.', [37205]),
    P('פטריות', 'פטריה פטריות', 'veg', 'n', 'פטריות פטורות מתרומות ומעשרות.', [19494]),
    P('רוזמרין', 'רוזמרין', 'veg', 'c', 'כשאוכלים אותו: מפרישים. כשמניחים אותו רק לטעם ולא אוכלים: פטור.', [39582, 19456]),
    P('מרווה', 'מרווה', 'veg', '', 'משמשת גם כתבלין, ולכן חייבת גם כששמים אותה רק בתה.', [46395]),
    P('נענע', 'נענע', 'veg', '', 'הרבה אוכלים את העלים, ולכן מפרישים. מי שלעולם לא אוכל את העלים ורק שם אותם לטעם, למשל בתה, לא צריך להפריש.', [46395, 30257]),
    P('אתרוג', 'אתרוג אתרוגים', 'etrog', 'c', 'אתרוג שנקטף או נקנה סתם לאכילה חייב כמו כל פרי. אתרוג שקניתם ממקום מסודר לפני סוכות: לא צריך להפריש, כי בוודאי הפרישו ממנו לפני החג.', [38971, 40547]),
    P('זיתים ושמן', 'זית זיתים שמן', 'fruit', '', 'שמן זית מעשרים כמו כל פרי. בבית בד מפרישים מהשמן לפי הסידור.', [16845, 2979]),
    P('ענבים ויין', 'ענב ענבים יין', 'fruit', '', 'כשעושים יין, מפרישים מהיין, כי זה גמר מלאכת הפרי.', [46288]),
    P('מיץ', 'מיץ', 'fruit', '', 'פירות שמיועדים לסחיטה: מפרישים לפני הסחיטה.', [39581]),
    P('עלים ותבלינים שנאכלים', 'תבלין תבלינים עלים פטרוזיליה כוסברה שמיר בזיליקום זעתר', 'veg', '', 'עלים שגם נאכלים חייבים.', [39582, 38939]),
    P('ירק', 'ירק ירקות ' + VEG, 'veg'),
    P('פרי', 'פרי פירות ' + FRUIT, 'fruit'),
]

# מילים שאינן משנות את הדין
FILLER = 'של על עם את לי יש אני אנחנו מה דין האם צריך להפריש לעשר מעשר תרומות ומעשרות תרומה הפרשה מן מ ב בלא כן לא שזה זה הוא היא טרי טריים ביתי ביתית אורגני קטן גדול חנות בחנות מחנות עץ גידלתי שגדל שגדלו גדל גדלים קנוי קנויה ליד אוכל אוכלים עלי עלה אדום ירוק לבן שרי חריף חריפים מהעציץ'.split()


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
    if i in A:
        return RAV_URL + A[i]
    raise SystemExit('אין דף באתר הרב לתשובה %d' % i)


JS = r'''/* תרומות ומעשרות: כותבים פרי, ירק או מצב. נוצר ע"י tools/gen_trumot.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var BLESS = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהַפְרִישׁ תְּרוּמוֹת וּמַעַשְׂרוֹת';
  var CODES = __CODES__;
  var SOURCES = __SOURCES__;
  var ITEMS = __ITEMS__;
  var FILLER = __FILLER__;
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
    if (it && it.code === 'n') return { code: 'n', name: it.name, note: it.note, urls: it.urls, kind: it.kind, pns: [it.pn] };
    if (!id) return it ? { code: '', name: it.name, note: 'בחרו מאיפה הגיעה התוצרת.', urls: [], kind: it.kind, pns: it.note ? [it.pn] : [] } : null;
    var s = source(id), notes = [s.note], urls = s.urls.slice(), code = s.code;
    if (it) {
      if (it.note) { notes.unshift(it.note); urls = it.urls.concat(urls); }
      if (it.code === 'c' && code !== 'n' && code !== 'q') code = 'c';
    }
    return { code: code, name: (it ? it.name + ', ' : '') + s.name, note: notes.join(' '), urls: urls, kind: it ? it.kind : 'veg', src: id, pns: [it && it.note ? it.pn : null, s.pn] };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse, decide: decide, SOURCES: SOURCES, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-trumot-az]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tm="' + n + '"]'); }
  var input = $('q'), sel = $('src'), res = $('res'), msg = $('msg'), text = '', last = null;
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
__PNJS__  function toNusach() {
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
    if (r.urls[0]) {
      var by = el('p', 'g49-note'); by.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); by.appendChild(doc.createTextNode(' · ')); by.appendChild(link(r.urls[0], 'לתשובת הרב על זה', 'gold')); c.appendChild(by);
    }
    if (r.code === 'b' || r.code === 'd') {
      c.appendChild(el('p', 'g49-note', r.code === 'd' ? 'הברכה, רק כשוודאי שלא הופרש:' : 'הברכה, לפני ההפרשה:'));
      c.appendChild(el('p', 'g49-out', BLESS));
    }
    if (r.code && r.code !== 'n' && r.code !== 'q') {
      var b = el('button', 'g49-b g49-main', 'לנוסח ההפרשה המלא');
      b.type = 'button'; b.addEventListener('click', toNusach);
      var w = el('div', 'g49-btns'); w.appendChild(b); c.appendChild(w);
    }
    (r.pns || []).forEach(function (p) { pnBlock(c, p); });
    if (r.code === 'q') {
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, מה דין תרומות ומעשרות: ' + (q || r.name) + '?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
      c.appendChild(p);
    }
    res.appendChild(c);
    if (r.code) {
      text = r.name + ': ' + CODES[r.code] + '. ' + r.note + (r.code === 'b' ? '\n' + BLESS : '') +
        '\n(לפי הרב שאול עזריאל' + ((r.pns || []).some(function (p) { return p && p[0] === 'differ'; }) ? '; בפניני הלכה דעה אחרת' : '') + ') https://hakelim.com/kodesh/brachot/trumot-maasrot/';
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
'''

PICKS = [('עגבניות מהגינה', 'עגבניות', 'mine'), ('פירות מהשוק', 'פירות', 'shuk'), ('חנות בהשגחה', '', 'hechsher'),
         ('נענע בעציץ בבית', 'נענע', 'potin'), ('נענע באדנית', 'נענע', 'pot'), ('מתנה משכן', '', 'gift'),
         ('קטיף תותים', 'תותים', 'katif'), ('לימון ליד העץ', 'לימון', 'tree'), ('לואיזה לתה', 'לואיזה', 'mine')]


def tool():
    chips = ''.join('<button type="button" class="g49-b" data-tm-pick="%s" data-tm-src="%s">%s</button>' % (q, s, n) for n, q, s in PICKS)
    opts = '<option value="">לפי מה שכתבתי</option>' + ''.join('<option value="%s">%s</option>' % (s[0], html.escape(s[1])) for s in SOURCES)
    return ('<section class="k-sec g49" data-trumot-az>\n<div class="g49-card"><div class="g49-fields">'
            '<label class="g49-f">כתבו פרי, ירק או מצב<input class="g49-in tm-q-in" type="search" autocomplete="off" placeholder="למשל: נענע מהגינה" data-tm="q"></label>'
            '<label class="g49-f">מאיפה הגיע?<select class="g49-in tm-q-in" data-tm="src">' + opts + '</select></label></div>'
            '<div class="g49-btns">' + chips + '</div>'
            '<div data-tm="res" role="status"></div>'
            '<div class="g49-btns" data-tm="btns" hidden><button type="button" class="g49-b g49-main" data-tm="copy">העתקה</button><button type="button" class="g49-b" data-tm="share">שיתוף</button></div>'
            '<p class="g49-note" data-tm="msg" role="status"></p>'
            '<p class="g49-note">' + pn_card.NOTE + ' אין תשובה ברורה? שאלו רב. בשבת ויום טוב לא מפרישים.</p></div>\n</section>')


def table():
    PN = pn_card.load('trumot')
    def cell(s):
        return '<a class="gold" href="%s" target="_blank" rel="noopener">%s</a>' % (rav_exact.best(s[4], s[5], url), s[1]) if s[5] else s[1]
    rows = ''.join('<tr data-pn="%s"><td>%s</td><td>%s</td><td>%s</td></tr>' % (PN[s[1]][0], cell(s), CODES[s[3]], pn_card.cell(PN[s[1]])) for s in SOURCES)
    return (pn_card.CSS + pn_card.button([PN[s[1]] for s in SOURCES]) + '<table class="g36-table"><tr><th scope="col">מאיפה הגיעה התוצרת</th>'
            '<th scope="col">הרב עזריאל</th><th scope="col">פניני הלכה</th></tr>' + rows + '</table>')


def main():
    PN = pn_card.load('trumot')
    src = [{'id': i, 'name': n, 'words': w.split(), 'code': c, 'note': t, 'urls': [rav_exact.best(t, ids, url)] if ids else [], 'pn': PN[n]}
           for i, n, w, c, t, ids in SOURCES]
    items = [{'name': n, 'words': w.split(), 'kind': k, 'code': c, 'note': t, 'urls': [rav_exact.best(t or n, ids, url)] if ids else [], 'pn': PN.get(n) if t else None}
             for n, w, k, c, t, ids in ITEMS]
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    js = JS.replace('__CODES__', dump(CODES)).replace('__SOURCES__', dump(src)).replace('__ITEMS__', dump(items)).replace('__FILLER__', dump(FILLER)).replace('__PNJS__', pn_card.JS)
    open(ROOT + '/assets/trumot-azriel.js', 'w', encoding='utf-8', newline='\n').write(js)
    s = open(PAGE, encoding='utf-8').read()
    sec = r'<section class="k-sec g49" data-trumot-az>.*?</section>'
    if re.search(sec, s, flags=re.S):
        s = re.sub(sec, lambda m: tool(), s, flags=re.S)
    else:
        s = s.replace('<section class="k-sec g50" data-g50="trumot">', tool() + '\n\n<section class="k-sec g50" data-g50="trumot">')
    s = re.sub(r'(<h2>שוק, גינה, מתנה: מתי צריך להפריש</h2>\s*(?:<div class="g50-scroll">)?)(?:<style>(?:(?!</style>).)*</style>)?(?:<p><button[^>]*data-pk-only.*?</p>)?<table.*?</table>', lambda m: m.group(1) + table(), s, flags=re.S)
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(s)
    print(len(SOURCES), 'sources;', len(ITEMS), 'items')


main()
