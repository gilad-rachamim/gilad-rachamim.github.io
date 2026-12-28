# -*- coding: utf-8 -*-
"""גל 110ד: לוח ירח, יחידות מידה.
הרצה: python -I -X utf8 tools/gal110d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110d_text import *

FREE = ('הכלי בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mofaei-hayareach/', '/limudim/yechidot-mida/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['לימודים', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110d.css">' + ld(faq),
            "foot": '<script src="/assets/gal110d.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110d>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


moon_w = ('<div data-calc="moon"><label class="g110d-l" for="g110d-date">בחרו תאריך<input type="date" id="g110d-date" min="1900-01-01" max="2100-12-31"></label>'
          '<div class="g110d-moon"><div id="g110d-pic"></div><div class="g73-status g110d-out" aria-live="polite">'
          'לדוגמה: ב־24 בדצמבר 2026 הירח מלא. בחרו תאריך וקבלו ציור, מופע ואחוז תאורה.</div></div>'
          '<p><button type="button" class="g73-b g110d-copy">העתקת התוצאה</button></p>'
          '<div class="g110d-nav"><button type="button" class="g73-b" id="g110d-prev">‹ החודש הקודם</button>'
          '<b id="g110d-month"></b><button type="button" class="g73-b" id="g110d-next">החודש הבא ›</button></div>'
          '<div id="g110d-cal" class="g110d-cal"></div></div>')

OPT = ''.join('<option value="%s">%s</option>' % o for o in
              [('len', 'אורך'), ('mass', 'משקל (מסה)'), ('vol', 'נפח'), ('area', 'שטח'), ('time', 'זמן')])
PRINT = table(['נושא', 'הקשרים העיקריים'],
              [('אורך', '1 ק״מ = 1,000 מ׳ · 1 מ׳ = 100 ס״מ · 1 ס״מ = 10 מ״מ · 1 אינץ׳ = 2.54 ס״מ'),
               ('משקל', '1 טון = 1,000 ק״ג · 1 ק״ג = 1,000 ג׳ · 1 ג׳ = 1,000 מ״ג'),
               ('נפח', '1 מ״ק = 1,000 ליטר · 1 ליטר = 1,000 מ״ל · 1 מ״ל = 1 סמ״ק'),
               ('שטח', '1 מ״ר = 10,000 סמ״ר · 1 דונם = 1,000 מ״ר · 1 קמ״ר = 1,000 דונם'),
               ('זמן', '1 דקה = 60 שניות · 1 שעה = 60 דקות · 1 יממה = 24 שעות · 1 שבוע = 7 ימים')])
unit_w = ('<div data-calc="unit"><label class="g110d-l" for="g110d-cat">מה ממירים<select id="g110d-cat">' + OPT + '</select></label>'
          '<label class="g110d-l" for="g110d-val">כמה<input type="number" inputmode="decimal" id="g110d-val" value="2.5" step="any"></label>'
          '<label class="g110d-l" for="g110d-from">מאיזו יחידה<select id="g110d-from"></select></label>'
          '<div class="g110d-res g73-status" aria-live="polite">לדוגמה: 2.5 מטרים = 250 סנטימטרים = 0.0025 קילומטרים.</div>'
          '<div class="g110d-prac"><h3>תרגול</h3><p id="g110d-q">לחצו על "תרגיל חדש".</p>'
          '<label class="g110d-l" for="g110d-ans">התשובה<input type="number" inputmode="decimal" id="g110d-ans" step="any"></label>'
          '<p><button type="button" class="g73-b" id="g110d-new">תרגיל חדש</button> <button type="button" class="g73-b" id="g110d-check">בדיקה</button></p>'
          '<p id="g110d-fb" class="g110d-fb" aria-live="polite"></p></div>'
          '<div class="g110d-print"><h3>טבלת יחידות מידה</h3><div style="overflow-x:auto">' + PRINT + '</div></div>'
          '<p><button type="button" class="g73-b g110d-pbtn">הדפסת הטבלה</button></p></div>')

page('/limudim/mofaei-hayareach/', 'gal110d-moon', 'לוח ירח: איזה מופע הירח היום? בדקו כל תאריך',
     'לוח ירח: מופע הירח היום ובכל תאריך, אחוז תאורה ולוח חודשי. הירח המלא הבא, בציור לכל יום. בדקו עכשיו.',
     'לוח ירח: מופעי הירח', 'בחרו תאריך וראו איך הירח נראה באותו לילה.', moon_w, MOON_SECS, MOON_FAQ,
     [('/kodesh/brachot/levana/', 'ברכת הלבנה'), ('/kodesh/rosh-chodesh/', 'ראש חודש'), ('/limudim/likuy-chama/', 'ליקוי חמה'),
      ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/yechidot-mida/', 'יחידות מידה')])

page('/limudim/yechidot-mida/', 'gal110d-units', 'יחידות מידה: טבלה, המרה ותרגול לכיתה ד. תרגלו',
     'יחידות מידה: המרת אורך, משקל, נפח, שטח וזמן, טבלה להדפסה ותרגילים עם בדיקה לכיתה ד. המירו ותרגלו עכשיו.',
     'יחידות מידה', 'ממירים, מדפיסים טבלה ומתרגלים בדף אחד.', unit_w, UNIT_SECS, UNIT_FAQ,
     [('/kelim/cheshbon/hamara/midot/', 'המרת מידות'), ('/limudim/shetach-ribua/', 'שטח ריבוע'), ('/limudim/nefach-kubiya/', 'נפח קובייה'),
      ('/limudim/shaon-mechogim/', 'שעון מחוגים'), ('/limudim/mofaei-hayareach/', 'לוח ירח')])
