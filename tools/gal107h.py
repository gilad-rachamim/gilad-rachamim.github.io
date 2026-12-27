# -*- coding: utf-8 -*-
"""גל 107ח: המהפכה התעשייתית, ראשי ממשלה בישראל.
הרצה: python -I -X utf8 tools/gal107h.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107h_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/hamahapecha-hataasiyatit/', '/limudim/rashei-memshala/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def btn(t, extra):
    return '<button type="button" class="g73-b" %s>%s</button>' % (extra, t)


def ind_widget():
    w = '<p>לחצו על שנה בציר ההמצאות.</p><div class="g107h-line">%s</div>' % ''.join(
        btn('<b>%s</b> %s' % (y, n), 'data-t="%s" aria-pressed="false"' % html.escape('%s, %s: %s' % (y, n, t), quote=True)) for y, n, t in IND_EVENTS)
    w += '<p class="g73-status" data-status aria-live="polite">בחרו המצאה לקבלת הסבר.</p>'
    w += '<h2>משחק התאמה: מי המציא מה</h2><p>לחצו על ממציא, ואז על ההמצאה שלו.</p>'
    order = [3, 6, 0, 5, 7, 2, 4, 1]
    w += '<div class="g107h-match"><div>%s</div><div>%s</div></div>' % (
        ''.join(btn(n, 'data-m="%d" aria-pressed="false"' % i) for i, (n, _) in enumerate(IND_PAIRS)),
        ''.join(btn(IND_PAIRS[i][1], 'data-x="%d"' % i) for i in order))
    w += '<p class="g73-status" data-score aria-live="polite">עדיין לא התאמתם זוגות.</p>'
    w += '<div class="g107h-row">%s</div>' % btn('התחילו מחדש', 'data-reset')
    return w


def pm_widget():
    rows = [['מס\'', 'ראש הממשלה', 'שנים', 'סיעה', 'הערה']] + [list(r) for r in PM_TERMS]
    w = '<p>כל כהונה לפי סדר הזמן:</p><div style="overflow-x:auto">%s</div>' % table(rows[0], rows[1:])
    w += '<h2>משחק סידור</h2><p>לחצו על השמות לפי סדר הכניסה הראשונה לתפקיד.</p>'
    w += '<div class="g107h-row" data-pool></div><ol class="g107h-order" data-order></ol>'
    w += '<p class="g73-status" data-status aria-live="polite">לחצו "התחילו" כדי לערבב את השמות.</p>'
    w += '<div class="g107h-row">%s</div>' % btn('התחילו', 'data-start')
    w += '<script type="application/json" data-pm>%s</script>' % json.dumps(PM_ORDER, ensure_ascii=False)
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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal107h.css">' + ld(faq),
            "foot": '<script src="/assets/gal107h.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107h>\n<div class="g73-card">%s</div>\n</section>\n\n' % wid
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


page('/limudim/hamahapecha-hataasiyatit/', 'gal107h-taasiya', 'המהפכה התעשייתית: סיכום, שנים ומשחק. לחצו ולמדו',
     'המהפכה התעשייתית: שנים, גורמים, המצאות ותוצאות, ציר זמן ומשחק התאמה לתלמידים. לחצו ולמדו.',
     'המהפכה התעשייתית', 'סיכום לתלמידים: ציר המצאות, משחק התאמה והמהפכה השנייה.', ind_widget(), IND_SECS, IND_FAQ,
     [('/limudim/hamahapecha-hatzarfatit/', 'המהפכה הצרפתית'), ('/limudim/yemei-habeinayim/', 'ימי הביניים'), ('/limudim/chukei-newton/', 'חוקי ניוטון'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/tavla-mahzorit/', 'טבלה מחזורית'), ('/limudim/plaei-tevel/', 'פלאי תבל')])

page('/limudim/rashei-memshala/', 'gal107h-rashim', 'ראשי ממשלה בישראל לפי סדר ושנים. סדרו אותם',
     'ראשי ממשלה בישראל לפי סדר ושנים: טבלה מלאה עד היום, משך כהונה ומשחק סידור. נסו לסדר עכשיו.',
     'ראשי ממשלה בישראל', 'טבלה לפי סדר הכהונה, מ-1948 עד היום, ומשחק סידור.', pm_widget(), PM_SECS, PM_FAQ,
     [('/limudim/nesiei-israel/', 'נשיאי ישראל'), ('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/milchemet-haatzmaut/', 'מלחמת העצמאות'), ('/limudim/megilat-haatzmaut/', 'מגילת העצמאות'), ('/limudim/degel-israel/', 'דגל ישראל'), ('/limudim/malchei-israel/', 'מלכי ישראל')])
