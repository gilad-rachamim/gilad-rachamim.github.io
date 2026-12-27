# -*- coding: utf-8 -*-
"""גל 107ג: פירמידת המזון, מערכת הנשימה.
הרצה: python -I -X utf8 tools/gal107c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal107c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/piramidat-hamazon/', '/limudim/maarechet-haneshima/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal107c.css">' + ld(faq),
            "foot": '<script src="/assets/gal107c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g107c>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def status(t, cls=''):
    return '<p class="g73-status %s" aria-live="polite">%s</p>' % (cls, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g107c-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g107c-score')


def picks(items):
    return '<div class="g107c-row">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-part="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, html.escape(t, quote=True), n)
        for k, n, t in items) + status('עדיין לא בחרתם.', 'g107c-info')


PRINT_BTN = '<p><button type="button" class="g73-b g107c-print-btn">%s</button></p>'


# --- פירמידה ---
def pyramid(cls, fill):
    shapes = [('sweets', '160,8 190,56 130,56'), ('fats', '130,60 190,60 220,108 100,108'), ('protein', '100,112 220,112 250,160 70,160'),
              ('produce', '70,164 250,164 280,212 40,212'), ('grains', '40,216 280,216 310,264 10,264')]
    colors = ['#f48fb1', '#ffd54f', '#e57373', '#81c784', '#d7a86e']
    labels = [('ממתקים', 46), ('שומנים', 90), ('חלבון', 142), ('ירקות ופירות', 194), ('דגנים', 246)]
    s = '<svg class="%s" viewBox="0 0 320 272" role="img" aria-label="פירמידת המזון">' % cls
    for (k, pts), c, (lab, y) in zip(shapes, colors, labels):
        s += '<polygon data-svg="%s" points="%s" fill="%s" stroke="#555"/>' % (k, pts, c if fill else '#fff')
        if fill:
            s += '<text x="160" y="%d" text-anchor="middle" font-size="%d" font-weight="700" fill="#111">%s</text>' % (y, 10 if y < 60 else 15, lab)
    return s + '</svg>'


floor_names = [f[1].split(': ')[1] for f in FLOORS]
pyr_w = ('<p>לחצו על קומה כדי לראות מה יש בה.</p>' + pyramid('g107c-svg', True)
         + picks([(k, n, t) for k, n, t in FLOORS])
         + quiz('משחק שיוך: לאיזו קומה זה שייך?', floor_names, FOODS)
         + PRINT_BTN % 'הדפסת פירמידה ריקה למילוי'
         + '<div class="g107c-print"><h3>פירמידת המזון: כתבו בכל קומה את שם הקבוצה וציירו מזון אחד</h3><p>שם: __________</p>'
         + pyramid('g107c-svg', False) + '<p>קשת המזון, כתבו דוגמה: ירוק ______ צהוב ______ כתום ______ ורוד ______</p><p>hakelim.com</p></div>')

# --- נשימה ---
POS = {'nose': (160, 24), 'pharynx': (160, 58), 'trachea': (160, 100), 'bronchi': (138, 140), 'lungs': (92, 160), 'alveoli': (238, 190), 'diaphragm': (160, 244)}


def lungs(cls, numbered):
    s = ('<svg class="%s" viewBox="0 0 320 272" role="img" aria-label="תרשים של מערכת הנשימה">'
         '<path data-svg="lungs" d="M140 110 C80 100 50 180 60 228 C90 222 120 222 148 230 L148 140 Z" fill="#f4a6a6" stroke="#8a4b4b"/>'
         '<path data-svg="lungs" d="M180 110 C240 100 270 180 260 228 C230 222 200 222 172 230 L172 140 Z" fill="#f4a6a6" stroke="#8a4b4b"/>'
         '<path data-svg="nose" d="M150 10 L170 10 L180 34 L140 34 Z" fill="#ffccbc" stroke="#555"/>'
         '<rect data-svg="pharynx" x="148" y="40" width="24" height="36" rx="8" fill="#ffab91" stroke="#555"/>'
         '<rect data-svg="trachea" x="152" y="78" width="16" height="52" fill="#90caf9" stroke="#555"/>'
         '<path data-svg="bronchi" d="M160 128 L124 158 L100 184 M160 128 L196 158 L222 184 M124 158 L128 190 M196 158 L192 190" fill="none" stroke="#1565c0" stroke-width="7"/>'
         '<g data-svg="alveoli" fill="#ce93d8" stroke="#555"><circle cx="232" cy="190" r="8"/><circle cx="244" cy="199" r="8"/><circle cx="231" cy="204" r="8"/></g>'
         '<path data-svg="diaphragm" d="M45 250 Q160 215 275 250" fill="none" stroke="#6d4c41" stroke-width="9"/>') % cls
    if numbered:
        for i, (k, _, _) in enumerate(ORGANS):
            x, y = POS[k]
            s += '<circle cx="%d" cy="%d" r="11" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="14" font-weight="700" fill="#000">%d</text>' % (x, y, x, y + 5, i + 1)
    return s + '</svg>'


names = [o[1] for o in ORGANS]
lung_w = ('<p>לחצו על איבר כדי לראות איפה הוא ומה תפקידו. התרשים סכמטי.</p>' + lungs('g107c-svg', False) + picks(ORGANS)
          + quiz('חידון: איזה איבר?', ['אף', 'קנה הנשימה', 'נאדיות', 'סרעפת'], [
              ('כאן האוויר מסונן, מתחמם ומקבל לחות', 0), ('כאן חמצן עובר לדם', 2), ('שריר שמתכווץ ומגדיל את בית החזה', 3), ('צינור עם טבעות סחוס', 1)])
          + PRINT_BTN % 'הדפסת דף לתיוג האיברים'
          + '<div class="g107c-print"><h3>מערכת הנשימה: כתבו ליד כל מספר את שם האיבר</h3><p>שם: __________</p>' + lungs('g107c-svg', True)
          + ''.join('<p>%d. ______________________</p>' % (i + 1) for i in range(len(names))) + '<p>hakelim.com</p></div>')

page('/limudim/piramidat-hamazon/', 'gal107c-pyramid', 'פירמידת המזון: קומות, משחק ודף להדפסה. שחקו עכשיו',
     'פירמידת המזון הישראלית קומה אחר קומה, משחק שיוך, דף להדפסה וגם קשת המזון העדכנית. לחצו על קומה.',
     'פירמידת המזון', 'לחצו על קומה, שחקו במשחק השיוך והדפיסו דף למילוי.', pyr_w, PYR_SECS, PYR_FAQ,
     [('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'), ('/kelim/briut/kaloriot/', 'קלוריות'), ('/kelim/briut/mayim/', 'כמה מים לשתות'), ('/kelim/briut/vitamin-c/', 'ויטמין C')])

page('/limudim/maarechet-haneshima/', 'gal107c-neshima', 'מערכת הנשימה: איברים, סיכום וחידון. לחצו ולמדו',
     'מערכת הנשימה לתלמידים: תרשים לחיץ, מסלול האוויר, חילוף הגזים, חידון ודף לתיוג. לחצו על איבר עכשיו.',
     'מערכת הנשימה', 'לחצו על איבר, ענו על החידון והדפיסו דף לתיוג.', lung_w, LUNG_SECS, LUNG_FAQ,
     [('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/piramidat-hamazon/', 'פירמידת המזון'), ('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/tavla-mahzorit/', 'הטבלה המחזורית')])
