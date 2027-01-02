# -*- coding: utf-8 -*-
"""גל 107ה: מהירות האור, מהירות הקול.
הרצה: python -I -X utf8 tools/gal107e.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107e_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mehirut-haor/', '/limudim/mehirut-hakol/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, kind, widget, secs, faq, links):
    assert 80 <= len(desc) <= 115, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal107e.css">' + ld(faq),
            "foot": '<script src="/assets/gal107e.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107e="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n%s\n' % (h, '\n'.join(body(b) for b in bs))
    out += '</section>\n<!--/seo-txt-->\n\n' + faq_html(faq) + '\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


def status(t, attr='data-status'):
    return '<p class="g73-status" %s aria-live="polite">%s</p>' % (attr, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g107e-q" data-q="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'data-score')


def sel(attr, label, items):
    return '<label class="g107e-f">%s<select %s>%s</select></label>' % (
        label, attr, ''.join('<option value="%s">%s</option>' % (v, t) for v, t in items))


def num(attr, label, value, extra=''):
    return '<label class="g107e-f">%s<input type="number" inputmode="decimal" %s value="%s"%s></label>' % (label, attr, value, extra)


light_w = ('<p><b>ממיר יחידות.</b> דוגמה מלאה: 299,792,458 מטר לשנייה.</p>'
           + num('data-val', 'מהירות', '299792458', ' min="0"')
           + sel('data-unit', 'יחידה', [('1', 'מטר לשנייה'), ('1000', 'ק"מ לשנייה'), ('0.2777777777777778', 'קמ"ש')])
           + status('299,792,458 מטר לשנייה = 299,792.458 ק"מ לשנייה = 1,079,252,849 קמ"ש', 'data-conv')
           + '<p><b>כמה זמן לוקח לאור?</b></p>'
           + sel('data-dest', 'מסלול', [('149600000', 'מהשמש לכדור הארץ'), ('384403', 'מהירח לכדור הארץ'), ('228000000', 'מהשמש למאדים'),
                                        ('778500000', 'מהשמש לצדק'), ('1432000000', 'מהשמש לשבתאי'), ('2867000000', 'מהשמש לאורנוס'),
                                        ('4515000000', 'מהשמש לנפטון'), ('40000000000000', 'מהשמש לפרוקסימה קנטאורי')])
           + num('data-km', 'או מרחק משלכם בק"מ', '', ' min="0"')
           + status('האור עובר את המרחק ב-8 דקות ו-19 שניות.', 'data-time')
           + quiz('חידון: מהירות האור', ['כ-1.3 שניות', 'כ-8 דקות', 'כ-4 שעות', 'כ-4 שנים'], [
               ('מהשמש לכדור הארץ', 1), ('מהירח לכדור הארץ', 0), ('מהשמש לנפטון', 2), ('מהשמש לפרוקסימה קנטאורי', 3)]))

sound_w = ('<p><b>מחשבון מרחק מברק.</b> דוגמה: 9 שניות, 20 מעלות, כ-3.1 ק"מ.</p>'
           + '<div class="g107e-row"><button type="button" class="g73-b" data-flash>ראיתי ברק</button>'
             '<button type="button" class="g73-b" data-bang disabled>שמעתי רעם</button></div>'
           + num('data-sec', 'שניות בין הברק לרעם', '9', ' min="0" step="0.1"')
           + num('data-temp', 'טמפרטורה (צלזיוס)', '20')
           + status('הברק היה במרחק של כ-3.1 ק"מ (מהירות הקול: 343.5 מטר לשנייה).', 'data-dist')
           + status('אם שומעים רעם, נכנסים למקום בטוח.')
           + quiz('חידון: מהירות הקול', ['אוויר', 'מים', 'ברזל', 'ריק'], [
               ('איפה הקול לא מתקדם בכלל?', 3), ('איפה הוא מהיר פי 15 בערך מאשר באוויר?', 2), ('איפה הוא כ-1,481 מטר לשנייה?', 1), ('איפה הוא 343 מטר לשנייה?', 0)]))

page('/limudim/mehirut-haor/', 'gal107e-or', 'מהירות האור בקמ"ש ובמטר לשנייה. המירו וחשבו',
     'מהירות האור: הערך המדויק, ממיר יחידות ומחשבון זמן הגעת אור מהשמש ומכוכבי הלכת. חשבו עכשיו.',
     'מהירות האור', 'ממיר יחידות, מחשבון זמן הגעה וחידון קצר.', 'light', light_w, LIGHT_SECS, LIGHT_FAQ,
     [('/limudim/mehirut-hakol/', 'מהירות הקול'), ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/nuschaot-fizika/', 'נוסחאות פיזיקה'), ('/limudim/chukei-newton/', 'חוקי ניוטון'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ')])

page('/limudim/mehirut-hakol/', 'gal107e-kol', 'מהירות הקול: מחשבון מרחק מברק לרעם. חשבו עכשיו',
     'מהירות הקול באוויר, במים ובברזל, טבלה לפי טמפרטורה ומחשבון מרחק מברק לפי שניות. מדדו עכשיו.',
     'מהירות הקול', 'ספרו שניות בין הברק לרעם וגלו כמה הוא רחוק.', 'sound', sound_w, SOUND_SECS, SOUND_FAQ,
     [('/limudim/mehirut-haor/', 'מהירות האור'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/nuschaot-fizika/', 'נוסחאות פיזיקה'), ('/limudim/har-gaash/', 'הר געש'), ('/limudim/chukei-newton/', 'חוקי ניוטון')])
