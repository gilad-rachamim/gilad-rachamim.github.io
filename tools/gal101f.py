# -*- coding: utf-8 -*-
"""גל 101, קבוצה f (מסמכים והיסטוריה). הרצה: python -I -X utf8 tools/gal101f.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, FREE, PAGES

g.NEW = g.NEW + ('/bait/mismachim/teudat-nisuin/', '/kesef/mashkanta-hafucha/', '/limudim/hatzharat-balfour/',
                 '/limudim/hatzharat-koresh/', '/kodesh/ester-hamalka/')
import gal101f_text as t  # אחרי NEW


def pick(key, label, opts):
    return ('<label class="g73-l" for="f-%s">%s</label><select id="f-%s" class="g73-in" data-f-pick="%s">%s</select>'
            % (key, label, key, key, ''.join('<option value="%s">%s</option>' % o for o in opts)))


def show(key, val, inner, first):
    return '<div data-f-show="%s:%s"%s>%s</div>' % (key, val, '' if first else ' hidden', inner)


def choose(key, label, items):
    """items: (value, name, html)"""
    out = pick(key, label, [(v, n) for v, n, _ in items]) + '<div class="f101-print">'
    out += ''.join(show(key, v, '<p class="g94-big">%s</p>%s' % (n, h), i == 0) for i, (v, n, h) in enumerate(items))
    return out + '</div><div class="g73-btns">' + btn('data-f-print', 'הדפסה', True) + '</div>'


def lst(*x):
    return '<ul class="g73-checks">%s</ul>' % ''.join('<li><label><input type="checkbox"> <span>%s</span></label></li>' % i for i in x)


def nisuin_widget():
    return choose('case', 'מה המצב שלכם?', [
        ('copy', 'נישאנו ברבנות ורוצים העתק', lst('מספר תעודת זהות או דרכון', 'העיר והלשכה שבה נפתח תיק הנישואין', 'כתובת מלפני הנישואין (לשירות האיתור)', 'אגרה וזמן טיפול אצל הלשכה', 'בדיקה באזור האישי הממשלתי')),
        ('abroad', 'התעודה נדרשת לחוץ לארץ', lst('העתק מאושר של התעודה', 'בדיקה אצל הגוף הזר אם מקבל אפוסטיל אלקטרוני', 'אפוסטיל, או אימות במשרד החוץ למדינה שאינה באמנה', 'תרגום, אם הגוף הזר דורש')),
        ('civil', 'נישאנו בנישואים אזרחיים בחו״ל', lst('תעודת נישואין מקורית', 'אפוסטיל או אימות בשגרירות ישראל', 'תרגום נוטריוני לעברית, אם לא בעברית או ערבית', 'תעודות זהות ודרכונים של שני בני הזוג', 'טופס הודעה על שינוי מעמד אישי ברשות האוכלוסין')),
        ('unreg', 'נישאנו כדת משה וישראל ולא נרשמנו', lst('צילום תעודות זהות כולל ספח', 'תמונות פספורט של שני בני הזוג', 'צילום הכתובה', 'טופס הודעת רב מסדר, כשהנישואין פרטיים או בחו״ל', 'תשלום אגרה ובקשה למזכירות בית הדין הרבני')),
    ])


def mash_widget():
    num = lambda k, lab, v, extra: '<label class="g73-l" for="f-%s">%s</label><input id="f-%s" class="g73-in" data-f-%s type="number" value="%s" %s>' % (k, lab, k, k, v, extra)
    return (num('loan', 'סכום ההלוואה (שקלים)', 300000, 'min="10000" step="10000"')
            + num('rate', 'ריבית שנתית (אחוזים, לדוגמה בלבד)', 6, 'min="0" max="20" step="0.1"')
            + num('years', 'כמה שנים', 15, 'min="1" max="40"')
            + num('house', 'שווי הדירה היום (לא חובה)', 1500000, 'min="0" step="50000"')
            + pick('mode', 'מסלול', [('balloon', 'בלון: לא משלמים כל חודש'), ('interest', 'משלמים ריבית כל חודש')])
            + '<div class="g94-out f101-print" aria-live="polite"><p class="g94-big" data-f-debt>החוב אחרי 15 שנה: 718,967 שקלים</p>'
            '<p data-f-note>כלומר ריבית של 418,967 שקלים מעל הקרן, והחוב הוא 48% משווי הדירה היום.</p>'
            '<table class="g36-table" data-f-table><tr><th scope="col">שנה</th><th scope="col">חוב</th></tr><tr><td>5</td><td>401,468</td></tr><tr><td>10</td><td>537,254</td></tr><tr><td>15</td><td>718,967</td></tr></table></div>'
            + '<div class="g73-btns">' + btn('data-f-print', 'הדפסה', True) + '</div>')


def bal_widget():
    parts = [
        ('favour', 'רואה בעין יפה', 'ממשלת בריטניה מביעה תמיכה, "רואה בעין יפה" (view with favour).'),
        ('home', 'בית לאומי לעם היהודי', 'ההצהרה מדברת על בית לאומי בפלשתינה, ולא כתבה את המילה מדינה.'),
        ('others', 'זכויות הלא-יהודים', 'תנאי: לא ייעשה דבר הפוגע בזכויות האזרחיות והדתיות של הקהילות הלא-יהודיות בארץ.'),
        ('world', 'יהודים בכל העולם', 'תנאי נוסף: לא ייפגעו זכויות ומעמד היהודים בכל מדינה אחרת.'),
    ]
    return choose('part', 'איזה חלק בנוסח מסבירים?', [(v, n, '<p>%s</p><blockquote class="f101-q">%s</blockquote>' % (e, t.BAL_TEXT[0])) for v, n, e in parts])


def kor_widget():
    return choose('src', 'איזה נוסח להציג?', [
        ('ezra', 'עזרא א, א-ד', t.q('koresh_ezra')),
        ('chron', 'דברי הימים ב לו, כב-כג', t.q('koresh_chron')),
        ('aram', 'עזרא ו, ג-ה (ארמית)', t.q('ezra6')),
    ])


def est_widget():
    return choose('station', 'באיזו תחנה בסיפור?', [(v, n, '<p>%s</p>%s' % (s, t.q(k))) for v, n, s, k in t.STATIONS])


def page(path, tool, site, title, desc, h1, sub, crumbs, widget):
    secs, faq = t.PAGES_TEXT[path]
    g.page(path, tool, site, title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal101f')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, '<script src=\\"/assets/gal101f.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\"><link rel=\\"stylesheet\\" href=\\"/assets/gal101f.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
LIM = [('בית', '/kelim/'), ('לימודים', '/limudim/')]

if __name__ == '__main__':
    for f in (t.nisuin, t.mash, t.bal, t.kor, t.est):
        f()
    page(t.NIS, 'teudat-nisuin', 'bait', 'תעודת נישואין: איך מוציאים העתק. בדקו עכשיו',
         'תעודת נישואין: איתור והעתק, אפוסטיל ורישום נישואים מחו״ל, עם רשימת הכנה מסודרת. בדקו עכשיו.' + END,
         'תעודת נישואין: איך מוציאים העתק', 'בוחרים את המצב שלכם ומקבלים רשימת הכנה להדפסה.', [('בית', '/bait/'), ('מסמכים', '/bait/mismachim/')], nisuin_widget())
    page(t.MASH, 'mashkanta-hafucha', 'kesef', 'משכנתא הפוכה: מחשבון חוב והסבר. חשבו עכשיו',
         'משכנתא הפוכה: כמה יגדל החוב בבלון או בריבית חודשית, גילאים, סיכונים ומה נשאר ליורשים. חשבו עכשיו.' + END,
         'משכנתא הפוכה: מחשבון והסבר', 'כותבים סכום, ריבית ושנים, ורואים איך החוב גדל. להמחשה בלבד.', [('בית', '/kelim/'), ('כסף', '/kesef/')], mash_widget())
    page(t.BAL, 'hatzharat-balfour', 'limudim', 'הצהרת בלפור: הנוסח המלא והסבר. קראו עכשיו',
         'הצהרת בלפור: הנוסח המלא בעברית ובאנגלית, מי כתב, למי נשלחה ומה קרה אחר כך בהיסטוריה. קראו עכשיו.' + END,
         'הצהרת בלפור: הנוסח והסבר', 'בוחרים חלק בנוסח ומקבלים הסבר קצר.', LIM, bal_widget())
    page(t.KOR, 'hatzharat-koresh', 'limudim', 'הצהרת כורש: הפסוקים והסבר פשוט. קראו עכשיו',
         'הצהרת כורש: הנוסח מספר עזרא ומדברי הימים, גליל כורש והשוואה ברורה בין שלושת המקורות. קראו עכשיו.' + END,
         'הצהרת כורש: הפסוקים וההסבר', 'בוחרים נוסח, קוראים ומדפיסים.', LIM, kor_widget())
    page(t.EST, 'ester-hamalka', 'kodesh', 'אסתר המלכה: הסיפור בתשע תחנות. קראו עכשיו',
         'אסתר המלכה: מי הייתה, למה נקראה הדסה, והסיפור בתשע תחנות עם פסוקים מתוך המגילה. קראו עכשיו.' + END,
         'אסתר המלכה: הסיפור שלה', 'עוברים תחנה אחר תחנה ומדפיסים.', [('בית', '/kelim/'), ('כלי קודש', '/kodesh/')], est_widget())
