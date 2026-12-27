# -*- coding: utf-8 -*-
"""גל 110ה: סוגי משולשים, ה הידיעה.
הרצה: python -I -X utf8 tools/gal110e.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110e_text import *

OWN = ['/limudim/sugei-meshulashim/', '/limudim/he-hayedia/']
FREE = ('הכלי בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. הכול רץ בדפדפן שלכם.')


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, kind, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['לימודים', '/limudim/'], [h1, None]],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110e.css">' + ld(faq),
            "foot": '<script src="/assets/gal110e.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110e="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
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


def num(i, label, val):
    return ('<label class="g110e-l" for="%s">%s<input id="%s" type="number" inputmode="decimal" min="0" step="any" value="%s"></label>'
            % (i, label, i, val))


SVG = '<svg id="%s" class="g110e-svg" viewBox="0 0 320 220" role="img" aria-label="ציור המשולש"><polygon points=""></polygon></svg>'
tri_w = ('<p>כתבו שלוש צלעות, או בחרו דוגמה:</p><div class="g110e-row">'
         + ''.join('<button type="button" class="g110e-b" data-ex="%s">%s</button>' % x for x in
                   [('5,5,5', 'שווה צלעות'), ('6,6,4', 'שווה שוקיים'), ('3,4,5', 'ישר זווית'), ('5,5,8', 'קהה זווית')])
         + '</div><div class="g110e-row">' + num('g110e-a', 'צלע א', '3') + num('g110e-b', 'צלע ב', '4') + num('g110e-c', 'צלע ג', '5')
         + '</div>' + SVG % 'g110e-svg'
         + '<p id="g110e-out" class="g73-status g110e-out" aria-live="polite">משולש ישר זווית, שונה צלעות.</p>'
         + '<h3>משחק: זהו את המשולש</h3><p id="g110e-gq" class="g110e-q"></p>' + SVG % 'g110e-gsvg'
         + '<div id="g110e-gbtns" class="g110e-row"></div><p id="g110e-gmsg" aria-live="polite"></p>'
         + '<p><button type="button" id="g110e-next" class="g110e-b">משולש חדש</button></p>')
he_w = ('<p id="g110e-hq" class="g110e-q">איפה שמים את ה הידיעה?</p><div id="g110e-hbtns" class="g110e-row"></div>'
        '<p id="g110e-hmsg" class="g110e-out" aria-live="polite"></p>'
        '<p><button type="button" id="g110e-hnext" class="g110e-b" hidden>לשאלה הבאה</button></p>')

page('/limudim/sugei-meshulashim/', 'gal110e-tri', 'סוגי משולשים: שווה צלעות, שוקיים וישר זווית – בדקו עכשיו',
     'סוגי משולשים לפי צלעות וזוויות: הקלידו אורכים, קבלו סוג וציור, ושחקו במשחק זיהוי. נסו עכשיו.',
     'סוגי משולשים', 'כתבו שלוש צלעות וקבלו את הסוג והציור.', tri_w, 'tri', TRI_SECS, TRI_FAQ,
     [('/limudim/shetach-meshulash/', 'שטח משולש'), ('/limudim/hekef-meshulash/', 'היקף משולש'), ('/limudim/pitagoras/', 'משפט פיתגורס'),
      ('/limudim/dimyon-meshulashim/', 'דמיון משולשים'), ('/limudim/merubaim/', 'סוגי מרובעים'), ('/limudim/he-hayedia/', 'ה הידיעה')])

page('/limudim/he-hayedia/', 'gal110e-he', 'ה הידיעה: כללים, דגש וסמיכות עם משחק – נסו עכשיו',
     'ה הידיעה בסמיכות, עם תואר ועם בכ"ל, וכללי הדגש והניקוד. משחק תרגילים עם הסברים. נסו עכשיו.',
     'ה הידיעה', 'בחרו איפה שמים את ה-ה\', וקבלו הסבר לכל תשובה.', he_w, 'he', HE_SECS, HE_FAQ,
     [('/limudim/smichut/', 'סמיכות'), ('/limudim/shem-toar/', 'שם תואר'), ('/limudim/shem-etzem/', 'שם עצם'),
      ('/limudim/shem-hapoal/', 'שם הפועל'), ('/limudim/milot-kishur/', 'מילות קישור'), ('/limudim/sugei-meshulashim/', 'סוגי משולשים')])
