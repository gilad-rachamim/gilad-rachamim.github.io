# -*- coding: utf-8 -*-
"""גל 107ז: מרד בר כוכבא, האימפריה הרומית.
הרצה: python -I -X utf8 tools/gal107g.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107g_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mered-bar-kochva/', '/limudim/haimperia-haromit/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, kind, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60 and title.startswith(h1), (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal106c.css">'
                    '<link rel="stylesheet" href="/assets/gal107g.css">' + ld(faq),
            "foot": '<script src="/assets/gal107g.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107g="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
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


def status(t, attr='data-status'):
    return '<p class="g73-status" %s aria-live="polite">%s</p>' % (attr, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g106c-q" data-q="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'data-score')


def line(rows):
    return '<div class="g106c-line">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-w="%d" data-t="%s" aria-pressed="false"><b dir="auto">%s</b> %s</button>'
        % (i, html.escape('%s. %s' % (n, t), quote=True), y, n) for i, (y, n, t) in enumerate(rows))


bk_w = ('<p>לחצו על שנה בציר הזמן.</p>' + line(BK_LINE) + status('בחרו שנה לקבלת פרטים.')
        + quiz('חידון: מרד בר כוכבא', ['ביתר', 'אדריאנוס', 'רבי עקיבא', 'סוורוס'], [
            ('המעוז האחרון של המורדים', 0), ('הקיסר בזמן המרד', 1), ('החכם שהכריז על בר כוכבא כמלך המשיח', 2), ('המצביא שהגיע מבריטניה', 3)])
        + '<div class="g107g-sheet"><h2>דף סיכום להדפסה</h2><ul>%s</ul></div>' % ''.join(
            '<li><b>%s</b> %s: %s</li>' % (y, n, t) for y, n, t in BK_LINE)
        + '<button type="button" class="g73-b" data-print>הדפסת דף הסיכום</button>')

ORDER = [n for y, n, t in RM_LINE]
rm_w = ('<p>לחצו על שנה בציר הזמן.</p>' + line(RM_LINE) + status('בחרו שנה לקבלת פרטים.')
        + '<h2>משחק סידור: מה קרה קודם?</h2><p>לחצו על השמות לפי סדר הזמנים, מהמוקדם למאוחר.</p>'
          '<button type="button" class="g73-b" data-start>ערבוב והתחלה</button>'
          '<div class="g106c-row" data-pool></div><ol class="g106c-order" data-order></ol>' + status('לחצו על "ערבוב והתחלה".', 'data-game')
        + '<script type="application/json" data-events>%s</script>' % json.dumps(ORDER, ensure_ascii=False))

page('/limudim/mered-bar-kochva/', 'gal107g-barkochva', 'מרד בר כוכבא: סיכום, ציר זמן וחידון. לחצו ולמדו',
     'מרד בר כוכבא: סיכום קצר, ציר זמן, הגורמים, ביתר והתוצאות, חידון ודף להדפסה. לחצו על שנה עכשיו.',
     'מרד בר כוכבא', 'ציר זמן, חידון ודף סיכום להדפסה לתלמידים ולמורים.', 'bk', bk_w, BK_SECS, BK_FAQ,
     [('/limudim/haimperia-haromit/', 'האימפריה הרומית'), ('/limudim/malchei-israel/', 'מלכי ישראל'), ('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/hatzharat-koresh/', 'הצהרת כורש'), ('/limudim/gemara/', 'גמרא'), ('/limudim/mispar-romi/', 'מספרים רומיים')])

page('/limudim/haimperia-haromit/', 'gal107g-roma', 'האימפריה הרומית: ציר זמן ומשחק סידור. לחצו ולמדו',
     'האימפריה הרומית: הקיסרים לפי שנים, ציר זמן, טבלת תקופות ומשחק סידור אירועים. לחצו על שנה עכשיו.',
     'האימפריה הרומית', 'ציר זמן של קיסרים ואירועים, עם משחק סידור.', 'rm', rm_w, RM_SECS, RM_FAQ,
     [('/limudim/mered-bar-kochva/', 'מרד בר כוכבא'), ('/limudim/mispar-romi/', 'מספרים רומיים'), ('/limudim/har-gaash/', 'הר געש'), ('/limudim/malchei-israel/', 'מלכי ישראל'), ('/limudim/plaei-tevel/', 'פלאי תבל'), ('/limudim/yamim-bashana/', 'ימים בשנה')])
