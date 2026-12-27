# -*- coding: utf-8 -*-
"""גל 107ו: מטאפורה, סימני פיסוק.
הרצה: python -I -X utf8 tools/gal107f.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107f_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/metafora/', '/limudim/simanei-pisuk/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 80 <= len(desc) <= 115, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal107f.css">' + ld(faq),
            "foot": '<script src="/assets/gal107f.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107f>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def quiz(title, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g107f-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(opts)))
        for q, opts, a in items) + '<p class="g73-status g107f-score" aria-live="polite">ענו על השאלות וקבלו ניקוד.</p>'


bank_w = ('<p>בחרו נושא וקראו כל מטאפורה עם ההסבר שלה.</p><div class="g107f-row">%s</div>' % ''.join(
    '<button type="button" class="g73-b" data-cat="%s" aria-pressed="%s">%s</button>' % (k, 'true' if k == 'all' else 'false', n) for k, n in CATS)
    + '<div class="g107f-bank">%s</div>' % ''.join(
        '<div class="g107f-card" data-c="%s"><b>%s</b><br>%s</div>' % x for x in BANK)
    + quiz('תרגיל: מטאפורה או דימוי?', [(q, ['מטאפורה', 'דימוי'], a) for q, a in DRILL]))

mark_w = ('<p>בחרו את הסימן שחסר במקום הקו התחתון.</p>' + quiz('תרגול: השלימו את סימן הפיסוק', FILL)
    + '<p><button type="button" class="g73-b g107f-print-btn">הדפסת דף תרגול</button></p>'
    + '<div class="g107f-print"><h3>דף תרגול: סימני פיסוק</h3><p>שם: __________</p><p>כתבו במקום הקו את הסימן המתאים.</p><ol>%s</ol></div>'
    % ''.join('<li>%s</li>' % q for q, _, _ in FILL))

page('/limudim/metafora/', 'gal107f-metafora', 'מטאפורה: הגדרה, דוגמאות ותרגיל מול דימוי. תרגלו עכשיו',
     'מטאפורה בהסבר פשוט: מאגר דוגמאות לפי נושאים, ההבדל מדימוי ומהאנשה, ותרגיל עם ניקוד. תרגלו עכשיו.',
     'מטאפורה', 'מאגר דוגמאות עם הסברים, ואחריו תרגיל: מטאפורה או דימוי.', bank_w, META_SECS, META_FAQ,
     [('/limudim/simanei-pisuk/', 'סימני פיסוק'), ('/limudim/shem-etzem/', 'שם עצם'), ('/limudim/smichut/', 'סמיכות'), ('/limudim/milot-kishur/', 'מילות קישור'), ('/limudim/havanat-hanikra/', 'הבנת הנקרא'), ('/limudim/shem-hapoal/', 'שם הפועל')])

page('/limudim/simanei-pisuk/', 'gal107f-pisuk', 'סימני פיסוק בעברית: טבלה, תרגול והדפסה. נסו עכשיו',
     'סימני פיסוק בעברית: טבלה עם דוגמאות, כללי הפסיק והמקף, תרגול השלמת הסימן ודף להדפסה. נסו עכשיו.',
     'סימני פיסוק', 'טבלת הסימנים, תרגיל השלמה במשפט ודף תרגול להדפסה.', mark_w, PIS_SECS, PIS_FAQ,
     [('/limudim/metafora/', 'מטאפורה'), ('/limudim/milot-kishur/', 'מילות קישור'), ('/limudim/milot-yachas/', 'מילות יחס'), ('/limudim/havanat-hanikra/', 'הבנת הנקרא'), ('/limudim/smichut/', 'סמיכות'), ('/limudim/gemara/pisuk/', 'פיסוק בגמרא')])
