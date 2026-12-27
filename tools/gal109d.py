# -*- coding: utf-8 -*-
"""גל 109ד: מפת ישראל ערים, מבנה התא.
הרצה: python -I -X utf8 tools/gal109d.py"""
import html, json, math, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109d_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mapat-israel/', '/limudim/mivne-hata/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109d.css">' + ld(faq),
            "foot": '<script src="/assets/gal109d.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109d>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def status(t, cls):
    return '<p class="g73-status %s" aria-live="polite">%s</p>' % (cls, t)


def btn(label, cls='', attrs=''):
    return '<button type="button" class="g73-b %s" %s>%s</button>' % (cls, attrs, label)


# --- מפה ---
K = 200.0
CX = math.cos(math.radians(31.5))


def xy(lat, lon):
    return round((lon - 34.15) * CX * K + 30, 1), round((33.36 - lat) * K + 10, 1)


def pts(lst):
    return ' '.join('%s,%s' % xy(a, b) for a, b in lst)


LAND = [(33.093, 35.105), (33.01, 35.09), (32.925, 35.07), (32.83, 35.04), (32.83, 34.965), (32.70, 34.935), (32.50, 34.89),
        (32.33, 34.845), (32.17, 34.795), (32.05, 34.745), (31.81, 34.63), (31.67, 34.545), (31.32, 34.22), (30.88, 34.40),
        (30.35, 34.55), (29.50, 34.90), (29.55, 34.98), (30.00, 35.07), (30.45, 35.15), (30.95, 35.42), (31.10, 35.44),
        (31.47, 35.45), (31.76, 35.55), (32.10, 35.55), (32.40, 35.57), (32.70, 35.60), (32.72, 35.75), (33.00, 35.87),
        (33.25, 35.82), (33.32, 35.65), (33.29, 35.56), (33.09, 35.43), (33.06, 35.22)]
KINNERET = [(32.89, 35.59), (32.87, 35.64), (32.80, 35.65), (32.71, 35.60), (32.73, 35.57), (32.80, 35.54), (32.85, 35.55)]
MELACH = [(31.76, 35.53), (31.72, 35.58), (31.45, 35.58), (31.25, 35.53), (31.05, 35.46), (31.10, 35.39), (31.35, 35.38), (31.50, 35.42), (31.72, 35.45)]
JORDAN = [(33.20, 35.62), (33.00, 35.62), (32.89, 35.60), (32.71, 35.59), (32.55, 35.57), (32.30, 35.56), (32.05, 35.54), (31.76, 35.55)]


def base():
    return ('<polygon class="m-land" points="%s"/><polygon class="m-water" points="%s"/><polygon class="m-water" points="%s"/>'
            '<polyline class="m-river" points="%s"/>' % (pts(LAND), pts(KINNERET), pts(MELACH), pts(JORDAN)))


def live_map():
    s = ('<svg class="g109-map" viewBox="0 0 320 810" role="img" aria-label="מפה סכמטית של ישראל עם ערים">'
         '<rect class="m-sea" x="-400" y="-400" width="1100" height="1700"/>' + base()
         + '<text class="m-note" x="40" y="260">הים התיכון</text>')
    for i, c in enumerate(CITIES):
        x, y = xy(c[1], c[2])
        s += '<g class="m-city%s" data-i="%d" transform="translate(%s %s)"><circle r="4"/><text y="-7" text-anchor="middle">%s</text></g>' % (
            ' main' if c[0] in MAIN else '', i, x, y, c[0])
    return s + '<circle class="m-guess" r="6" cx="-99" cy="-99"/></svg>'


def print_map(named):
    s = '<svg viewBox="0 0 320 810" class="g109-pmap">' + base()
    nums = sorted([c for c in CITIES if c[0] in MAIN], key=lambda c: -c[1])
    for i, c in enumerate(nums):
        x, y = xy(c[1], c[2])
        s += '<circle cx="%s" cy="%s" r="9" fill="#fff" stroke="#000"/><text x="%s" y="%s" text-anchor="middle" font-size="11" font-weight="700">%d</text>' % (x, y, x, y + 4, i + 1)
    s += '</svg><ol class="g109-key">' + ''.join('<li>%s</li>' % (c[0] if named else '______________') for c in nums) + '</ol><p>hakelim.com</p>'
    return '<div class="g109-print" data-p="%s"><h3>%s</h3>%s</div>' % ('a' if named else 'b', 'מפת ישראל: ערים מרכזיות' if named else 'כתבו ליד כל מספר את שם העיר', s)


map_data = [{'n': c[0], 'd': c[3], 'f': c[4], 'g': int(c[0] in GAME)} for c in CITIES]
map_w = ('<p>לחצו על עיר, בחרו מחוז, או שחקו "איפה העיר".</p>'
         '<div class="g109-row" role="group" aria-label="בחירת מחוז">' + btn('כל הארץ', 'g109-d', 'data-d="-1" aria-pressed="true"')
         + ''.join(btn(n, 'g109-d', 'data-d="%d" aria-pressed="false"' % i) for i, n in enumerate(DIST)) + '</div>'
         + status('לחצו על נקודה במפה או על שם ברשימה.', 'g109-info')
         + '<div class="g109-row">' + btn('התחילו משחק: איפה העיר?', 'g109-start') + '</div>'
         + live_map()
         + '<div class="g109-row g109-list">' + ''.join(btn(c[0], '', 'data-c="%d"' % i) for i, c in enumerate(CITIES)) + '</div>'
         + '<div class="g109-row">' + btn('הדפסה: מפה עם שמות', 'g109-pr', 'data-p="a"') + btn('הדפסה: מפה לתרגול', 'g109-pr', 'data-p="b"') + '</div>'
         + print_map(True) + print_map(False)
         + '<script type="application/json" class="g109-data">%s</script>' % json.dumps(map_data, ensure_ascii=False))

# --- תא ---
POS = {'membrane': (24, 118), 'cytoplasm': (92, 196), 'nucleus': (112, 116), 'mito': (232, 82), 'ribo': (176, 52), 'er': (170, 120),
       'golgi': (228, 176), 'lyso': (150, 204), 'wall': (14, 30), 'chloro': (228, 82), 'vac': (196, 160)}


def mito(x, y):
    return ('<g data-svg="mito" transform="translate(%d %d)"><ellipse rx="30" ry="15" fill="#ffab91" stroke="#bf360c" stroke-width="2"/>'
            '<path d="M-22 0 l7 -8 l7 14 l8 -14 l8 14 l7 -10" fill="none" stroke="#bf360c" stroke-width="2"/></g>' % (x, y))


def cell_svg(plant, numbered=False):
    keys = [o for o in ORG if o[2] in ('a', 'p' if plant else 'z')]
    s = '<svg class="g109-cell" viewBox="0 0 300 240" role="img" aria-label="תרשים של %s">' % ('תא צומח' if plant else 'תא חי')
    if plant:
        s += ('<rect data-svg="wall" x="6" y="6" width="288" height="228" rx="18" fill="#a5d6a7" stroke="#1b5e20" stroke-width="3"/>'
              '<rect data-svg="membrane" x="18" y="18" width="264" height="204" rx="12" fill="none" stroke="#6d4c41" stroke-width="5"/>'
              '<rect data-svg="cytoplasm" x="22" y="22" width="256" height="196" rx="10" fill="#e8f5e9"/>'
              '<rect data-svg="vac" x="150" y="118" width="100" height="90" rx="30" fill="#b3e5fc" stroke="#01579b" stroke-width="2"/>')
    else:
        s += '<ellipse data-svg="cytoplasm" cx="150" cy="120" rx="140" ry="112" fill="#fff3e0"/><ellipse data-svg="membrane" cx="150" cy="120" rx="140" ry="112" fill="none" stroke="#6d4c41" stroke-width="6"/>'
    s += ('<circle data-svg="nucleus" cx="90" cy="112" r="38" fill="#b39ddb" stroke="#4527a0" stroke-width="3"/><circle data-svg="nucleus" cx="80" cy="106" r="11" fill="#5e35b1"/>'
          '<path data-svg="er" d="M136 78 q18 14 0 28 q-18 14 2 28 q16 12 -2 26 M148 86 q16 12 0 24 q-14 14 4 28" fill="none" stroke="#1565c0" stroke-width="5"/>'
          '<g data-svg="ribo" fill="#212121">' + ''.join('<circle cx="%d" cy="%d" r="3.5"/>' % c for c in ((142, 74), (156, 92), (146, 122), (160, 136), (176, 52), (60, 170))) + '</g>'
          '<g data-svg="golgi" fill="none" stroke="#f9a825" stroke-width="6" stroke-linecap="round">')
    gx, gy = (52, 172) if plant else (205, 165)
    s += ''.join('<path d="M%d %d q28 -12 56 0"/>' % (gx, gy + 11 * i) for i in range(3)) + '</g>'
    if plant:
        s += mito(118, 46) + ''.join('<g data-svg="chloro"><ellipse cx="%d" cy="%d" rx="24" ry="14" fill="#66bb6a" stroke="#1b5e20" stroke-width="2"/><path d="M%d %d h28" stroke="#1b5e20" stroke-width="4" stroke-dasharray="6 4"/></g>' % (x, y, x - 14, y)
                                     for x, y in ((228, 82), (122, 196)))
    else:
        s += mito(226, 76) + mito(108, 190) + '<circle data-svg="lyso" cx="170" cy="200" r="13" fill="#ef9a9a" stroke="#b71c1c" stroke-width="2"/>'
    if numbered:
        pos = dict(POS)
        if plant:
            pos.update(mito=(118, 46), golgi=(80, 172), wall=(14, 30), ribo=(176, 52), cytoplasm=(34, 200), membrane=(280, 120))
        else:
            pos.update(lyso=(170, 200), cytoplasm=(52, 62))
        for i, o in enumerate(keys):
            x, y = pos[o[0]]
            s += '<circle cx="%d" cy="%d" r="10" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="12" font-weight="700">%d</text>' % (x, y, x, y + 4, i + 1)
    return s + '</svg>'


def cell_block(plant):
    kind = 'p' if plant else 'z'
    keys = [o for o in ORG if o[2] in ('a', kind)]
    return ('<div class="g109-kind" data-kind="%s"%s>' % (kind, '' if not plant else ' hidden') + cell_svg(plant)
            + '<div class="g109-row">' + ''.join(btn(o[1], '', 'data-part="%s" data-t="%s" aria-pressed="false"' % (o[0], html.escape(o[3], quote=True))) for o in keys) + '</div></div>')


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g109-q" data-a="%d"><p>%s</p>%s</div>' % (a, q, ''.join(btn(o, '', 'data-i="%d"' % i) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g109-score')


def cell_print(plant):
    keys = [o for o in ORG if o[2] in ('a', 'p' if plant else 'z')]
    return ('<div class="g109-print" data-p="%s"><h3>%s: כתבו ליד כל מספר את שם החלק</h3><p>שם: __________</p>' % ('p' if plant else 'z', 'תא צומח' if plant else 'תא חי')
            + cell_svg(plant, True) + '<ol class="g109-key">' + '<li>______________</li>' * len(keys) + '</ol><p>hakelim.com</p></div>')


cell_w = ('<p>בחרו תא חי או תא צומח, ולחצו על חלק בתרשים או בכפתור.</p><div class="g109-row">'
          + btn('תא חי', 'g109-k', 'data-k="z" aria-pressed="true"') + btn('תא צומח', 'g109-k', 'data-k="p" aria-pressed="false"') + '</div>'
          + status('עדיין לא בחרתם אברון.', 'g109-info') + cell_block(False) + cell_block(True)
          + '<div class="g109-row">' + btn('הדפסת תרשים לתיוג', 'g109-pc') + '</div>'
          + quiz('משחק: רק בצומח, רק בתרשים החי, או בשניהם?', ['רק בתא החי', 'רק בתא הצומח', 'בשניהם'], CQUIZ)
          + quiz('חידון: איזה אברון?', QLABELS, [(q, QNAMES[k]) for q, k in NQUIZ])
          + cell_print(False) + cell_print(True))

page('/limudim/mapat-israel/', 'gal109d-mapa', 'מפת ישראל ערים: מפה אינטראקטיבית ומשחק. לחצו ושחקו',
     'מפת ישראל ערים לפי מחוזות: לחצו על עיר והתקרבו לאזור. משחק "איפה העיר" ומפה להדפסה לתרגול.',
     'מפת ישראל ערים', 'לחצו על עיר, בחרו מחוז, שחקו "איפה העיר" והדפיסו.', map_w, MAP_SECS, MAP_FAQ,
     [('/limudim/shetach-israel/', 'שטח ישראל'), ('/limudim/degel-israel/', 'דגל ישראל'), ('/limudim/yabashot/', 'יבשות'),
      ('/limudim/megilat-haatzmaut/', 'מגילת העצמאות'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ'), ('/limudim/luach-hamea/', 'לוח המאה')])

page('/limudim/mivne-hata/', 'gal109d-ta', 'מבנה התא: תרשים תא חי ותא צומח. לחצו ולמדו',
     'מבנה התא בתרשים לחיץ: תא חי ותא צומח, האברונים ותפקידם, משחק, חידון ודף לתיוג. לחצו ולמדו.',
     'מבנה התא', 'לחצו על אברון, השוו בין תא חי לצומח ובדקו את עצמכם.', cell_w, CELL_SECS, CELL_FAQ,
     [('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'),
      ('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/maarechet-haatzabim/', 'מערכת העצבים'), ('/limudim/atom/', 'אטום')])
