# -*- coding: utf-8 -*-
"""גל 108א: דמיון משולשים, סדר פעולות חשבון.
הרצה: python -I -X utf8 tools/gal108a.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108a_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/dimyon-meshulashim/', '/limudim/seder-peulot-heshbon/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 80 <= len(desc) <= 115, (path, len(desc))
    assert len(title) <= 55, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108a.css">' + ld(faq),
            "foot": '<script src="/assets/gal108a.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108a="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (tool, widget)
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


def num(i, label, v):
    return '<label class="g108a-f">%s<input id="g108a-%s" type="number" inputmode="decimal" min="0" step="any" value="%s"></label>' % (label, i, v)


def status(i):
    return '<p class="g73-status" id="g108a-%s" aria-live="polite"></p>' % i


def btn(i, t):
    return '<button type="button" class="g73-b" id="g108a-%s">%s</button>' % (i, t)


PRINT = '<div class="g108a-print"></div>'

# --- דמיון ---
sim_w = ('<h2>מחשבון צלעות ויחס דמיון</h2><p>הזינו את צלעות המשולש הראשון ואת הצלע במשולש השני שמתאימה לצלע a.</p>'
         '<div class="g108a-row">' + num('a', 'צלע a', 6) + num('b', 'צלע b', 8) + num('c', 'צלע c', 10) + num('d', 'הצלע המתאימה ל-a', 9) + '</div>'
         + status('out') + '<div id="g108a-draw"></div>'
         '<h2>בדיקה: האם המשולשים דומים?</h2><p>הזינו שלוש צלעות לכל משולש, בכל סדר.</p>'
         '<div class="g108a-row">' + num('x1', 'ראשון 1', 3) + num('x2', 'ראשון 2', 4) + num('x3', 'ראשון 3', 5)
         + num('y1', 'שני 1', 15) + num('y2', 'שני 2', 9) + num('y3', 'שני 3', 12) + '</div>' + btn('check', 'בדקו דמיון') + status('chk')
         + '<h2>תרגילים עם פתרון</h2><p id="g108a-q" class="g108a-q"></p><div class="g108a-row">'
         '<label class="g108a-f">התשובה שלכם<input id="g108a-ans" type="number" inputmode="decimal" step="any"></label></div>'
         + btn('try', 'בדקו תשובה') + btn('sol', 'הציגו פתרון') + btn('next', 'תרגיל חדש') + status('res')
         + btn('print', 'הדפסת דף תרגול') + PRINT)

# --- סדר פעולות ---
ord_w = ('<h2>פותר תרגילים צעד אחר צעד</h2><p>כתבו תרגיל עם + - × : ^ וסוגריים, ולחצו על פתרו.</p>'
         '<label class="g108a-f g108a-wide">התרגיל<input id="g108a-ex" type="text" dir="ltr" autocomplete="off" value="50 - 4 × (7 - 4)^2 + 18 : 3"></label>'
         '<div class="g108a-row">' + ''.join('<button type="button" class="g73-b g108a-key" data-k="%s">%s</button>' % (k, k) for k in ['+', '-', '×', ':', '^', '(', ')'])
         + '</div>' + btn('solve', 'פתרו צעד אחר צעד') + '<ol id="g108a-steps" dir="ltr" class="g108a-steps"></ol>' + status('sres')
         + '<h2>מחולל דף תרגול</h2><div class="g108a-row"><label class="g108a-f">רמה<select id="g108a-lvl"><option value="1">ארבע פעולות</option><option value="2" selected>עם סוגריים</option><option value="3">סוגריים וחזקות</option></select></label></div>'
         + btn('gen', 'צרו תרגילים') + btn('ans', 'הציגו תשובות') + btn('print', 'הדפסה') + '<ol id="g108a-list" class="g108a-list"></ol>' + PRINT)

page('/limudim/dimyon-meshulashim/', 'gal108a-dimyon', 'דמיון משולשים: משפטים ומחשבון. חשבו עכשיו',
     'דמיון משולשים: שלושת המשפטים, מחשבון צלעות ויחס דמיון, בדיקה ותרגילים עם פתרון מלא. חשבו צלע חסרה עכשיו.',
     'דמיון משולשים', 'חשבו צלע חסרה, בדקו אם שני משולשים דומים ותרגלו עם פתרון מלא.', sim_w, SIM_SECS, SIM_FAQ,
     [('/limudim/pitagoras/', 'משפט פיתגורס'), ('/limudim/hekef-meshulash/', 'היקף משולש'), ('/limudim/shetach-meshulash/', 'שטח משולש'), ('/limudim/geometria-kitot/', 'גאומטריה לפי כיתות'), ('/limudim/matematika/', 'מתמטיקה'), ('/limudim/seder-peulot-heshbon/', 'סדר פעולות חשבון')])

page('/limudim/seder-peulot-heshbon/', 'gal108a-seder', 'סדר פעולות חשבון: פותר צעד אחר צעד. תרגלו עכשיו',
     'סדר פעולות חשבון עם סוגריים וחזקות: פותר צעד אחר צעד ודף תרגול להדפסה עם תשובות. כתבו תרגיל ופתרו.',
     'סדר פעולות חשבון', 'כתבו תרגיל וראו כל צעד, או צרו דף תרגול עם תשובות.', ord_w, ORD_SECS, ORD_FAQ,
     [('/limudim/targilim-bacheshbon/', 'תרגילים בחשבון'), ('/limudim/cheshbon-kita-gimel/', 'חשבון לכיתה ג'), ('/limudim/cheshbon-kita-hey/', 'חשבון לכיתה ה'), ('/limudim/luach-hakefel/', 'לוח הכפל'), ('/limudim/shvarim/', 'שברים'), ('/limudim/chazakot/', 'חזקות'), ('/limudim/dimyon-meshulashim/', 'דמיון משולשים')])
