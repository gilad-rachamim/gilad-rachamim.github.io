# -*- coding: utf-8 -*-
"""גל 109א: רעידת אדמה, הסכם אוסלו.
הרצה: python -I -X utf8 tools/gal109a.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109a_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = []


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
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109a.css">' + ld(faq),
            "foot": '<script src="/assets/gal109a.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109a>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def quiz(items):
    return ''.join('<div class="g109a-q" data-a="%d"><p>%s</p>%s</div>' % (
        a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(opts)))
        for q, opts, a in items) + '<p class="g73-status g109a-score" aria-live="polite">ענו על השאלות וקבלו ניקוד.</p>'


def num(i, label, v):
    return '<label class="g109a-lab" for="%s">%s<input id="%s" type="number" inputmode="decimal" min="0" max="10" step="0.1" value="%s"></label>' % (i, label, i, v)


quake_w = ('<h2>השוואת שתי רעידות בסולם המגניטודה</h2><p>הקלידו שתי מגניטודות (בין 0 ל-10) וראו פי כמה גדולות התנודה והאנרגיה.</p>'
           + num('g109a-m1', 'מגניטודה ראשונה', '5') + num('g109a-m2', 'מגניטודה שנייה', '7')
           + '<p class="g73-status g109a-mag" aria-live="polite">רעידה 7 לעומת 5: התנודה גדולה פי 100, והאנרגיה פי 1,000 בקירוב.</p>'
           + '<h2>חידון: מה עושים ברעידת אדמה?</h2>' + quiz(QQ))

oslo_w = ('<h2>ציר זמן: לחצו על שלב</h2><div class="g109a-tl">'
          + ''.join('<button type="button" class="g73-b" data-t="%s" aria-pressed="false">%s: %s</button>' % (html.escape(t, quote=True), d, n) for d, n, t in TL)
          + '</div><p class="g73-status g109a-info" aria-live="polite">עדיין לא בחרתם שלב.</p>'
          + '<h2>חידון על הסכם אוסלו</h2>' + quiz(OQ))

page('/limudim/reidat-adama/', 'gal109a-adama', 'רעידת אדמה: סולם ריכטר ומה עושים. לחצו ובדקו',
     'רעידת אדמה לתלמידים: סולם ריכטר, השוואת עוצמות, מה עושים בזמן רעש וחידון קצר. לחצו ובדקו.',
     'רעידת אדמה', 'השוו מגניטודות ובדקו בחידון מה עושים בזמן רעש.', quake_w, QUAKE_SECS, QUAKE_FAQ,
     [('/limudim/tsunami/', 'צונאמי'), ('/limudim/har-gaash/', 'הר געש'), ('/limudim/guf-haadam/', 'גוף האדם'),
      ('/limudim/mehirut-hakol/', 'מהירות הקול'), ('/limudim/luach-hamea/', 'לוח המאה')])

page('/limudim/heskem-oslo/', 'gal109a-oslo', 'הסכם אוסלו: שנה, מי חתם ושטחי A B C. למדו',
     'הסכם אוסלו לתלמידים: ציר זמן לחיץ, מי חתם ובאיזו שנה, שטחי A B C וחידון קצר. לחצו ולמדו.',
     'הסכם אוסלו', 'לחצו על שלבים בציר הזמן ובדקו את עצמכם בחידון.', oslo_w, OSLO_SECS, OSLO_FAQ,
     [('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/milchemet-sheshet-hayamim/', 'מלחמת ששת הימים'),
      ('/limudim/megilat-haatzmaut/', 'מגילת העצמאות'), ('/limudim/milchemet-yom-hakipurim/', 'מלחמת יום הכיפורים'),
      ('/limudim/nesiei-israel/', 'נשיאי ישראל'), ('/limudim/simlei-hamedina/', 'סמלי המדינה')])
