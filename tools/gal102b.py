# -*- coding: utf-8 -*-
"""גל 102, קבוצה b: ימי חופשה לפי ותק, ימי מחלה, חופשת לידה לגבר.
הרצה: python -I -X utf8 tools/gal102b.py   (assets/gal102b.js; עיצוב: gal73h.css + gal94b.css)"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

g.NEW = g.NEW + ('/kesef/yemei-chufsha/', '/kesef/yemei-machala/', '/kesef/chufshat-leida-lagever/')
from gal102b_text import PAGES_TEXT, VAC, SICK, DAD  # אחרי NEW: הקישורים נבדקים בייבוא


def sel(name, label, opts, val=None):
    return ('<label class="g73-l" for="g102b-%s">%s</label><select id="g102b-%s" class="g73-in" data-g102b="%s">%s</select>'
            % (name, label, name, name, ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == val else '', x) for v, x in opts)))


def inp(name, label, val, kind='decimal'):
    t = 'type="date"' if kind == 'date' else 'inputmode="decimal"'
    return ('<label class="g73-l" for="g102b-%s">%s</label><input id="g102b-%s" class="g73-in" data-g102b="%s" %s autocomplete="off" dir="ltr" value="%s">'
            % (name, label, name, name, t, val))


def out(head, items):
    return ('<div class="g94-out" data-g102b-out aria-live="polite"><p class="g94-big">%s</p><ul>%s</ul></div>'
            % (esc(head), ''.join('<li>%s</li>' % esc(i) for i in items)) +
            '<div class="g73-btns">' + btn('data-g102b-copy', 'העתיקו את התוצאה', True) + '</div><p class="g73-status" data-g102b-msg aria-live="polite"></p>')


# הפלט ההתחלתי (לדוגמה המלאה) זהה למה ש-gal102b.js מחשב
WVAC = ('<h2 class="g73-h">מחשבון ימי חופשה</h2>' +
        sel('week', 'כמה ימים בשבוע עובדים', [('5', '5 ימים'), ('6', '6 ימים')], '5') +
        sel('year', 'באיזו שנת ותק אתם', [(str(i), str(i) if i < 14 else '14 ומעלה') for i in range(1, 15)], '6') +
        sel('order', 'צו ההרחבה לשבוע מקוצר (רק ל-5 ימים)', [('yes', 'חל'), ('no', 'לא חל')], 'yes') +
        sel('part', 'כמה זמן עבדתם אצל המעסיק השנה', [('full', 'כל השנה'), ('part', 'התחלתי או סיימתי באמצע השנה')], 'full') +
        inp('days', 'כמה ימים עבדתם בפועל השנה', 240) +
        out('מגיעים לכם 17 ימי חופשה בפועל', ['לפי החוק: 18 ימים ברוטו, 14 ימי עבודה.', 'לפי צו ההרחבה: 23 ימים ברוטו, 17 ימי עבודה.', 'לוקחים את הגבוה מביניהם.']))

WSICK = ('<h2 class="g73-h">מחשבון ימי מחלה</h2>' + inp('months', 'חודשי עבודה מלאים אצל המעסיק', 24) + inp('used', 'ימי מחלה שכבר שולמו', 5) +
         inp('sick', 'כמה ימים אתם חולים עכשיו', 5) + inp('wage', 'שכר ליום עבודה בשקלים', 400) +
         out('יתרה: 31 ימי מחלה', ['על 5 ימים מקבלים לפי החוק: 1,200 ₪', 'יום ראשון ללא תשלום, ימים 2 ו-3 במחצית, מהיום הרביעי מלא.']))

WDAD = ('<h2 class="g73-h">התאריכים שלכם</h2>' + inp('birth', 'תאריך הלידה', '2026-12-03', 'date') +
        sel('time', 'שעת הלידה', [('day', 'בבוקר או בצהריים'), ('eve', 'בערב')], 'day') +
        sel('week', 'כמה ימים בשבוע אתם עובדים', [('5', '5 ימים'), ('6', '6 ימים')], '5') +
        inp('s3', 'שכר ברוטו ב-3 החודשים האחרונים', 45000) + inp('s6', 'שכר ברוטו ב-6 החודשים האחרונים', 90000) +
        out('ההיעדרות אחרי הלידה: עד 08/12/2026', ['יום ראשון 06/12: חופשה', 'יום שני 07/12: חופשה', 'יום שלישי 08/12: חופשה', 'דמי לידה לשבוע (7 ימים), אם זכאים: 3,500 ₪']))

END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
KES = [('בית', '/kelim/'), ('כסף', '/kesef/')]


def page(path, tool, title, desc, h1, sub, widget):
    secs, faq = PAGES_TEXT[path]()
    g.page(path, tool, 'kesef', title, desc + END, h1, sub, KES, '<div data-g102b-tool="%s">%s</div>' % (tool, widget), secs, faq + [FREE], 'gal102b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    x = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert x in s
    s = s.replace(x, x + '<script src=\\"/assets/gal102b.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    page(VAC, 'yemei-chufsha', 'ימי חופשה לפי ותק: טבלה ומחשבון. חשבו עכשיו',
         'ימי חופשה לפי ותק בשבוע של 5 או 6 ימים: טבלה, צו ההרחבה ושנה חלקית. חשבו עכשיו כמה ימים מגיעים.',
         'ימי חופשה לפי ותק', 'בוחרים שנת ותק וימי עבודה בשבוע, ורואים כמה ימי חופשה מגיעים השנה.', WVAC)
    page(SICK, 'yemei-machala', 'ימי מחלה: כמה נצברו וכמה משלמים. חשבו עכשיו',
         'ימי מחלה: צבירה של יום וחצי בחודש, תשלום מהיום השני ותקרה של 90 ימים. חשבו עכשיו את היתרה שלכם.',
         'ימי מחלה: צבירה ותשלום', 'מקלידים ותק וימים שנוצלו, ורואים יתרה וכמה משלמים על ההיעדרות.', WSICK)
    page(DAD, 'chufshat-leida-lagever', 'חופשת לידה לגבר: כמה ימים ומי משלם. בדקו עכשיו',
         'חופשת לידה לגבר: 5 ימים אחרי הלידה, שבוע משותף והחלפה עם האם. בדקו עכשיו את התאריכים שלכם.',
         'חופשת לידה לגבר', 'מקלידים תאריך לידה, ורואים אילו ימים יורדים מהחופשה ואילו מהמחלה.', WDAD)
