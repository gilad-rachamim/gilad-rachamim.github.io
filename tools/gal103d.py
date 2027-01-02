# -*- coding: utf-8 -*-
"""גל 103, קבוצה d: כאבי מחזור, אזכרה או הזכרה.
הרצה: python -I -X utf8 tools/gal103d.py   (assets/gal103d.js; עיצוב: gal73h.css + gal94b.css)"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, FREE, PAGES

g.NEW = g.NEW + ('/kelim/briut/keevey-machzor/', '/kodesh/azkara-o-hazkara/')
from gal103d_text import PAGES_TEXT, PAIN, AZ  # אחרי NEW: הקישורים נבדקים בייבוא


def inp(name, label, val='', extra='type="text"'):
    return ('<label class="g73-l" for="g103d-%s">%s</label><input id="g103d-%s" class="g73-in" data-g103d="%s" %s autocomplete="off" value="%s">'
            % (name, label, name, name, extra, val))


WPAIN = ('<h2 class="g73-h">יומן כאבי מחזור</h2>' + inp('date', 'תאריך', '', 'type="date"') +
         inp('level', 'עוצמת הכאב מ-0 עד 10', '5', 'type="number" min="0" max="10" inputmode="numeric"') +
         inp('help', 'מה עשית ומה עזר', '', 'type="text" placeholder="למשל: חום על הבטן, הליכה"') +
         '<div class="g73-btns">' + btn('data-g103d-add', 'הוסיפו ליומן', True) + btn('data-g103d-copy', 'העתיקו את הסיכום') + btn('data-g103d-clear', 'מחקו את היומן') + '</div>' +
         '<p class="g73-status" data-g103d-msg aria-live="polite"></p><ul data-g103d-list></ul>' +
         '<p data-g103d-example>דוגמה: 03/12 · עוצמה 6 · עזר: בקבוק חם והליכה קצרה.</p>')

WAZ = ('<h2 class="g73-h">נוסח הזמנה לאזכרה</h2>' + inp('name', 'שם הנפטר או הנפטרת', 'שרה בת אברהם') +
       inp('when', 'מתי', 'יום שלישי, ט"ו בטבת, בשעה 16:00') + inp('where', 'איפה', 'בית העלמין, גוש ה, חלקה 3') + inp('who', 'מי מזמין', 'המשפחה') +
       '<div class="g94-out" data-g103d-out aria-live="polite"><p class="g94-big">אזכרה לזכר שרה בת אברהם</p><p>יום שלישי, ט"ו בטבת, בשעה 16:00, בית העלמין, גוש ה, חלקה 3.</p><p>המשפחה</p></div>' +
       '<div class="g73-btns">' + btn('data-g103d-copy', 'העתיקו את הנוסח', True) + '</div><p class="g73-status" data-g103d-msg aria-live="polite"></p>')

END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'


def page(path, tool, site, title, desc, h1, sub, crumbs, widget):
    secs, faq = PAGES_TEXT[path]()
    assert len(faq) + 1 >= 8
    g.page(path, tool, site, title, desc + END, h1, sub, crumbs, '<div data-g103d-tool="%s">%s</div>' % (tool, widget), secs, faq + [FREE], 'gal103d')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    x = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert x in s
    s = s.replace(x, x + '<script src=\\"/assets/gal103d.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    page(PAIN, 'keevey-machzor', 'kelim', 'כאבי מחזור: מה מקל ומתי לפנות לרופאה. בדקו כאן',
         'כאבי מחזור: מה גורם להם, מה עשוי להקל ומתי לפנות לרופאה, לפי קופות החולים, עם יומן. בדקו עכשיו.',
         'כאבי מחזור: מה מקל ומתי לבדוק', 'רושמים תאריך ועוצמה ביומן, וקוראים מה אומרות קופות החולים.',
         [('בית', '/kelim/'), ('בריאות', '/kelim/briut/')], WPAIN)
    page(AZ, 'azkara-o-hazkara', 'kodesh', 'אזכרה או הזכרה: איך כותבים נכון? בדקו כאן',
         'אזכרה או הזכרה? לנפטר כותבים אזכרה, והזכרה היא פעולה. בדקו עכשיו דוגמאות ונוסח להזמנה לאזכרה.',
         'אזכרה או הזכרה: איך כותבים?', 'לטקס לזכר נפטר כותבים אזכרה, באל"ף. כאן ההסבר והנוסח.',
         [('בית', '/kelim/'), ('קודש', '/kodesh/')], WAZ)
