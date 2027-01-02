# -*- coding: utf-8 -*-
"""גל 108ה: מבנה האטום, מעגל חשמלי.
הרצה: python -I -X utf8 tools/gal108e.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108e_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/atom/', '/limudim/maagal-hashmali/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto" tabindex="0" role="region" aria-label="טבלה">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 112, (path, len(desc))
    assert len(title) <= 55, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108e.css">' + ld(faq),
            "foot": '<script src="/assets/gal108e.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108e="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (tool, widget)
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
    assert n >= 920 and s.count('<h2') >= 11 and len(faq) >= 8, path


def btn(i, t, extra=''):
    return '<button type="button" class="g73-b" id="g108e-%s"%s>%s</button>' % (i, extra, t)


def status(i):
    return '<p class="g73-status" id="g108e-%s" aria-live="polite"></p>' % i


def sel(i, label, opts, cur):
    return '<label class="g108e-f">%s<select id="g108e-%s">%s</select></label>' % (
        label, i, ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == cur else '', t) for v, t in opts))


def step(k, label):
    return ('<div class="g108e-step"><span>%s: <b id="g108e-n-%s"></b></span>'
            '<button type="button" class="g73-b" data-k="%s" data-d="-1" aria-label="פחות %s">−</button>'
            '<button type="button" class="g73-b" data-k="%s" data-d="1" aria-label="עוד %s">+</button></div>') % (label, k, k, label, k, label)


PRINT = '<div class="g108e-print"></div>'
data = json.dumps(ELEMENTS, ensure_ascii=False)
atom_w = ('<h2>בונה אטום: בחרו יסוד או הוסיפו חלקיקים</h2>'
          + sel('el', 'יסוד', [(str(z), '%d. %s (%s)' % (z, n, s)) for z, (s, n, a) in enumerate(ELEMENTS, 1)], '6')
          + '<div class="g108e-row">' + step('p', 'פרוטונים') + step('n', 'נייטרונים') + step('e', 'אלקטרונים') + '</div>'
          + '<div id="g108e-draw"></div>' + status('out')
          + '<h2>חידון: איזה יסוד זה?</h2><p id="g108e-q" class="g108e-q"></p><div class="g108e-row" id="g108e-opts"></div>' + status('res')
          + btn('next', 'שאלה חדשה') + btn('print', 'הדפסת דף עבודה') + PRINT
          + "<script type=\"application/json\" id=\"g108e-data\">%s</script>" % data)

circ_w = ('<h2>סימולטור מעגל: מפסק, נורות וסוללה</h2><div class="g108e-row">'
          + sel('mode', 'סוג החיבור', [('s', 'טורי'), ('p', 'מקבילי')], 's')
          + sel('count', 'מספר נורות', [('1', '1'), ('2', '2'), ('3', '3')], '2')
          + sel('volt', 'סוללה', [(v, v + ' וולט') for v in ['1.5', '3', '4.5', '9']], '9')
          + '</div>' + btn('sw', 'המפסק סגור', ' aria-pressed="true"')
          + '<div id="g108e-draw"></div><p>לחצו על כפתור כדי להוציא נורה או להחזיר אותה:</p><div class="g108e-row" id="g108e-bulbs"></div>' + status('out')
          + '<h2>נחשו: כמה נורות ידלקו?</h2><p id="g108e-q" class="g108e-q"></p><div class="g108e-row" id="g108e-opts"></div>' + status('res')
          + btn('next', 'שאלה חדשה') + btn('print', 'הדפסת דף עבודה') + PRINT)

page('/limudim/atom/', 'gal108e-atom', 'מבנה האטום: בנו אטום בעצמכם וגלו קליפות',
     'מבנה האטום בקלות: פרוטונים, נייטרונים, אלקטרונים וקליפות, טבלת 20 יסודות וחידון. בנו אטום עכשיו.',
     'מבנה האטום', 'בחרו יסוד, הוסיפו חלקיקים וראו איך האטום משתנה.', atom_w, ATOM_SECS, ATOM_FAQ,
     [('/limudim/tavla-mahzorit/', 'הטבלה המחזורית'), ('/limudim/elektroshliliyut/', 'אלקטרושליליות'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/maagal-hashmali/', 'מעגל חשמלי'), ('/limudim/nuschaot-fizika/', 'נוסחאות פיזיקה')])

page('/limudim/maagal-hashmali/', 'gal108e-maagal', 'מעגל חשמלי: טורי ומקבילי, נסו בסימולטור',
     'מעגל חשמלי פתוח וסגור, טורי ומקבילי: סימולטור עם מפסק ונורות, חוק אוהם ותרגילים. סגרו את המפסק ונסו.',
     'מעגל חשמלי', 'סגרו את המפסק, הוציאו נורה וראו מה קורה בטור ובמקביל.', circ_w, C_SECS, C_FAQ,
     [('/kelim/cheshbon/chok-ohm/', 'מחשבון חוק אוהם'), ('/limudim/nuschaot-fizika/', 'נוסחאות פיזיקה'), ('/limudim/atom/', 'מבנה האטום'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/chukei-newton/', 'חוקי ניוטון')])
