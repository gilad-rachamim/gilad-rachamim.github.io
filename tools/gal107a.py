# -*- coding: utf-8 -*-
"""גל 107א: מלחמת העצמאות, מלחמת יום הכיפורים.
הרצה: python -I -X utf8 tools/gal107a.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107a_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/milchemet-haatzmaut/', '/limudim/milchemet-yom-hakipurim/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def widget(fronts, events, quiz_items, options, sheet):
    w = '<p>לחצו על אירוע בציר הזמן כדי לקרוא מה קרה.</p>'
    w += '<div class="g107a-row">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-f="%s" aria-pressed="%s">%s</button>' % (k, 'true' if k == 'all' else 'false', n) for k, n in fronts)
    w += '<div class="g107a-line">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-w="%d" data-g="%s" data-t="%s" aria-pressed="false"><b>%s</b> %s</button>' % (
            i, g, html.escape(t, quote=True), d, n) for i, (g, d, n, t) in enumerate(events))
    w += '<p class="g73-status" data-status aria-live="polite">בחרו אירוע לקבלת פרטים.</p>'
    w += '<h2>חידון ידע קצר</h2>' + ''.join(
        '<div class="g107a-q" data-q="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options[n])))
        for n, (q, a) in enumerate(quiz_items))
    w += '<p class="g73-status" data-score aria-live="polite">ענו על השאלות וקבלו ניקוד.</p>'
    w += '<h2>דף סיכום להדפסה</h2><div class="g107a-sheet"><h3>%s</h3>%s</div>' % (sheet[0], ul(*sheet[1]))
    w += '<div class="g107a-row"><button type="button" class="g73-b" data-print>הדפיסו את דף הסיכום</button></div>'
    return w


def page(path, tool, title, desc, h1, sub, wid, secs, faq, links):
    full = desc + ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
    assert 130 <= len(full) <= 155, (path, len(full))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal107a.css">' + ld(faq),
            "foot": '<script src="/assets/gal107a.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107a>\n<div class="g73-card">%s</div>\n</section>\n\n' % wid
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(full))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


page('/limudim/milchemet-haatzmaut/', 'gal107a-atzmaut', 'מלחמת העצמאות: סיכום, ציר זמן וחידון. לחצו ולמדו',
     'מלחמת העצמאות של ישראל 1948: סיכום לפי שלבים, ציר זמן, חידון ודף להדפסה. לחצו ולמדו עכשיו.',
     'מלחמת העצמאות', 'סיכום לתלמידים ולבגרות: ציר זמן לפי שלבים, חידון ודף להדפסה.',
     widget(IND_FRONTS, IND_EVENTS, IND_QUIZ, IND_OPTS, IND_SHEET), IND_SECS, IND_FAQ,
     [('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/megilat-haatzmaut/', 'מגילת העצמאות'), ('/limudim/milchemet-yom-hakipurim/', 'מלחמת יום הכיפורים'), ('/limudim/hatzharat-balfour/', 'הצהרת בלפור'), ('/limudim/degel-israel/', 'דגל ישראל'), ('/limudim/nesiei-israel/', 'נשיאי ישראל')])

page('/limudim/milchemet-yom-hakipurim/', 'gal107a-kipur', 'מלחמת יום הכיפורים: ציר זמן לפי ימים. לחצו ולמדו',
     'מלחמת יום הכיפורים 1973: תאריך, ציר זמן לפי ימים וחזיתות, חידון ודף להדפסה. לחצו ולמדו עכשיו.',
     'מלחמת יום הכיפורים', 'אוקטובר 1973 יום אחר יום: חזית הדרום וחזית הצפון, חידון ודף להדפסה.',
     widget(KIP_FRONTS, KIP_EVENTS, KIP_QUIZ, KIP_OPTS, KIP_SHEET), KIP_SECS, KIP_FAQ,
     [('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/milchemet-haatzmaut/', 'מלחמת העצמאות'), ('/limudim/milchemet-sheshet-hayamim/', 'מלחמת ששת הימים'), ('/limudim/megilat-haatzmaut/', 'מגילת העצמאות'), ('/kodesh/yom-kippur/', 'יום כיפור: תפילות ומנהגים'), ('/limudim/shetach-israel/', 'שטח ישראל')])
