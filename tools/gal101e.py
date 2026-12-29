# -*- coding: utf-8 -*-
"""גל 101, קבוצה e: טופס 119, טופס 100, הלוואה ללא ריבית, בדיקת עיכוב יציאה.
הרצה: python -I -X utf8 tools/gal101e.py   (assets/gal101e.js; עיצוב: gal73h.css + gal94b.css)"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

g.NEW = g.NEW + ('/kesef/tofes-119/', '/kesef/tofes-100/', '/kesef/halvaa-lelo-ribit/', '/bait/mismachim/ikuv-yetzia/')
from gal101e_text import PAGES_TEXT, T119, T100, LOAN, EXIT  # אחרי NEW: הקישורים נבדקים בייבוא


def sel(name, label, opts, val=None):
    return ('<label class="g73-l" for="g101e-%s">%s</label><select id="g101e-%s" class="g73-in" data-g101e="%s">%s</select>'
            % (name, label, name, name, ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == val else '', x) for v, x in opts)))


def num(name, label, val):
    return ('<label class="g73-l" for="g101e-%s">%s</label><input id="g101e-%s" class="g73-in" data-g101e="%s" inputmode="decimal" autocomplete="off" dir="ltr" value="%s">'
            % (name, label, name, name, val))


def out(head, items, copy='העתיקו את התוצאה'):
    return ('<div class="g94-out" data-g101e-out aria-live="polite"><p class="g94-big">%s</p><ul>%s</ul></div>'
            % (esc(head), ''.join('<li>%s</li>' % esc(i) for i in items)) +
            '<div class="g73-btns">' + btn('data-g101e-copy', copy, True) + '</div><p class="g73-status" data-g101e-msg aria-live="polite"></p>')


# הפלט ההתחלתי (לדוגמה המלאה) זהה למה ש-gal101e.js מחשב
W119 = ('<h2 class="g73-h">באילו שנים מגיעה ההטבה</h2>' +
        sel('deg', 'התואר שסיימתם', [('ba', 'תואר ראשון'), ('ma', 'תואר שני'), ('phd', 'תואר שלישי ישיר או רפואה')]) +
        sel('len', 'כמה שנים נמשכו הלימודים', [(str(i), str(i)) for i in range(1, 8)], '3') +
        sel('end', 'שנת סיום הלימודים', [(str(i), str(i)) for i in range(2014, 2027)], '2024') +
        out('תואר ראשון, סיום ב-2024: ההטבה ב-3 שנות מס', ['שנת 2025: 1 נקודות זיכוי', 'שנת 2026: 1 נקודות זיכוי, עד 2,904 ₪', 'שנת 2027: 1 נקודות זיכוי']))

MSG = 'שלום, אני צריך שתשדרו לביטוח הלאומי טופס 100 עבור תביעה לדמי אבטלה. שם: ____ תעודת זהות: ____. אשמח לאישור ולתאריך השידור. תודה.'
W100 = ('<h2 class="g73-h">נוסח בקשה למעסיק</h2>' +
        sel('why', 'לשם מה צריך את הטופס', [('avt', 'דמי אבטלה'), ('lida', 'דמי לידה'), ('pgia', 'הפרשי דמי פגיעה'), ('tium', 'תיאום דמי ביטוח')]) +
        out(MSG, ['אפשר להגיש את התביעה בנפרד; הטופס מגיע ישירות מהמעסיק.'], 'העתיקו את הנוסח'))

WLOAN = ('<h2 class="g73-h">מחשבון: ללא ריבית מול בנק</h2>' + num('sum', 'סכום ההלוואה בשקלים', 20000) +
         num('n', 'מספר תשלומים חודשיים', 60) + num('fee', 'דמי הקמה באחוזים', 5) + num('rate', 'ריבית שנתית בבנק באחוזים (דוגמה)', 8) +
         out('בלי ריבית: 333 ₪ בחודש', ['דמי הקמה: 1,000 ₪, מקבלים בפועל 19,000 ₪', 'בבנק: 406 ₪ בחודש, ריבית כוללת 4,332 ₪', 'ההפרש לטובת המסלול בלי ריבית: 3,332 ₪']))

WEXIT = ('<h2 class="g73-h">איפה בודקים</h2>' +
         sel('who', 'על מי רוצים לבדוק', [('me', 'על עצמי'), ('child', 'על ילד קטין שלי'), ('other', 'על אדם אחר')]) +
         out('לבדיקה על עצמכם יש שתי דרכים', ['מקוונת: שירות ממשלתי אחרי הזדהות לאומית.', 'בטלפון: *3450, מענה ממוחשב 24 שעות.', 'תיק ידוע בהוצאה לפועל? בררו גם ב-*35592.'], 'העתיקו את ההנחיות'))

END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
KES = [('בית', '/kelim/'), ('כסף', '/kesef/')]
BAIT = [('בית', '/kelim/'), ('מסמכים', '/bait/mismachim/')]


def page(path, tool, site, title, desc, h1, sub, crumbs, widget):
    secs, faq = PAGES_TEXT[path]()
    g.page(path, tool, site, title, desc + END, h1, sub, crumbs, '<div data-g101e-tool="%s">%s</div>' % (tool, widget), secs, faq + [FREE], 'gal101e')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    x = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert x in s
    s = s.replace(x, x + '<script src=\\"/assets/gal101e.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    page(T119, 'tofes-119', 'kesef', 'טופס 119: נקודות זיכוי על תואר. בדקו עכשיו',
         'טופס 119 להטבה במס על תואר: מי זכאי, כמה נקודות ואיך מגישים את הטופס למעסיק. בדקו עכשיו את שנות הזכאות.',
         'טופס 119: הטבת מס על תואר', 'בוחרים תואר ושנת סיום, ורואים באילו שנות מס מגיעות נקודות זיכוי.', KES, W119)
    page(T100, 'tofes-100', 'kesef', 'טופס 100 לביטוח לאומי: מה זה? בדקו עכשיו',
         'טופס 100 לביטוח לאומי: מה ממלא המעסיק באבטלה, בלידה ובפגיעה. בדקו עכשיו והעתיקו בקשה למעסיק.',
         'טופס 100 לביטוח לאומי', 'בוחרים לשם מה צריך, ומקבלים נוסח בקשה קצר למעסיק.', KES, W100)
    page(LOAN, 'halvaa-lelo-ribit', 'kesef', 'הלוואה ללא ריבית: גמ"ח ועמותות. חשבו עכשיו',
         'הלוואה ללא ריבית: איפה מבקשים, מה התנאים, כמה ערבים ומה דמי ההקמה. חשבו עכשיו החזר מול הבנק.',
         'הלוואה ללא ריבית', 'מקלידים סכום ותשלומים, ורואים החזר חודשי, עמלה והשוואה לבנק.', KES, WLOAN)
    page(EXIT, 'ikuv-yetzia', 'bait', 'בדיקת עיכוב יציאה מהארץ: איך ואיפה. בדקו עכשיו',
         'בדיקת עיכוב יציאה מהארץ: מקוון או בטלפון *3450, ואיך מבטלים צו עיכוב. בדקו עכשיו לפני הטיסה.',
         'בדיקת עיכוב יציאה מהארץ', 'בוחרים על מי בודקים, ומקבלים את הדרך הרשמית. בלי להקליד תעודת זהות.', BAIT, WEXIT)
