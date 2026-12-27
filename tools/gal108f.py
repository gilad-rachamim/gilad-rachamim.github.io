# -*- coding: utf-8 -*-
"""גל 108ו: גאות ושפל, יבשות העולם.
הרצה: python -I -X utf8 tools/gal108f.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108f_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/geut-veshefel/', '/limudim/yabashot/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 85 <= len(desc) <= 110, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108f.css">' + ld(faq),
            "foot": '<script src="/assets/gal108f.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108f>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def quiz(title, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g108f-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(opts)))
        for q, a, opts in items) + status('ענו על השאלות וקבלו ניקוד.', 'g108f-score')


PRINT_BTN = '<p><button type="button" class="g73-b g108f-print-btn">%s</button></p>'

# --- גאות ושפל ---
tide_svg = ('<svg class="g108f-svg" viewBox="0 0 340 320" role="img" aria-label="כדור הארץ, שכבת המים, הירח וכיוון השמש">'
            '<text x="6" y="150" font-size="26">☀</text><text x="6" y="172" font-size="11" fill="currentColor">שמש</text>'
            '<circle cx="190" cy="160" r="125" fill="none" stroke="#8886" stroke-dasharray="4 5"/>'
            '<ellipse class="g108f-water" cx="190" cy="160" rx="90" ry="66" fill="#64b5f6" opacity=".75"/>'
            '<circle cx="190" cy="160" r="56" fill="#8d6e63"/>'
            '<circle class="g108f-you" cx="246" cy="160" r="8" fill="#ff1744" stroke="#fff" stroke-width="2"/>'
            '<circle class="g108f-moon" cx="65" cy="160" r="15" fill="#eceff1" stroke="#555"/></svg>')
tide_w = ('<p>הזיזו את הירח לאורך החודש ואת שעון היממה. הנקודה האדומה היא החוף שלכם.</p>' + tide_svg
          + '<label class="g73-l" for="g108f-day">יום בחודש הירחי</label><input id="g108f-day" class="g108f-range g108f-day" type="range" min="0" max="29" step="1" value="0">'
          + '<label class="g73-l" for="g108f-hour">שעה ביממה (שעון סכמטי)</label><input id="g108f-hour" class="g108f-range g108f-hour" type="range" min="0" max="24" step="1" value="0">'
          + status('', 'g108f-tinfo')
          + quiz('חידון גאות ושפל', TIDE_QUIZ)
          + PRINT_BTN % 'הדפסת דף עבודה'
          + '<div class="g108f-print"><h3>גאות ושפל: ציירו את הירח ואת שתי בליטות המים</h3><p>שם: __________</p>'
          + '<svg class="g108f-svg g108f-small" viewBox="0 0 320 320"><circle cx="160" cy="160" r="60" fill="none" stroke="#000" stroke-width="2"/><text x="160" y="165" text-anchor="middle" font-size="14">כדור הארץ</text><circle cx="160" cy="160" r="135" fill="none" stroke="#999" stroke-dasharray="4 5"/></svg>'
          + '<p>הגורם העיקרי לגאות הוא ______</p><p>ביממה יש בדרך כלל ___ פעמים גאות</p><p>ההפרש הגדול ביותר הוא בזמן ______</p><p>hakelim.com</p></div>')

page('/limudim/geut-veshefel/', 'gal108f-geut', 'גאות ושפל: הסבר לילדים עם ירח ושמש. הזיזו ותראו',
     'גאות ושפל: הסבר פשוט לילדים על הירח והשמש, אנימציה עם מחוון, חידון ודף עבודה. הזיזו את הירח.',
     'גאות ושפל', 'הזיזו את הירח, ראו את המים זזים וענו על החידון.', tide_w, TIDE_SECS, TIDE_FAQ,
     [('/limudim/tsunami/', 'צונאמי'), ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/likuy-chama/', 'ליקוי חמה'), ('/limudim/chukei-newton/', 'חוקי ניוטון'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ'), ('/limudim/yabashot/', 'יבשות העולם')])

# --- יבשות ---
def pts(lonlat):
    return 'M' + ' L'.join('%d %d' % (x + 180, 90 - y) for x, y in lonlat) + ' Z'


SHAPES = {
 'na': [[(-168, 66), (-140, 70), (-95, 72), (-80, 68), (-60, 50), (-75, 38), (-80, 26), (-97, 26), (-88, 16), (-78, 8), (-105, 20), (-125, 40), (-135, 58)], [(-45, 60), (-20, 72), (-30, 82), (-60, 80)]],
 'sa': [[(-78, 8), (-62, 11), (-35, -6), (-40, -22), (-58, -35), (-70, -55), (-75, -45), (-70, -18), (-81, -4)]],
 'eu': [[(-10, 36), (-9, 43), (-2, 49), (5, 53), (8, 58), (6, 62), (25, 71), (60, 69), (60, 52), (48, 46), (37, 46), (28, 41), (20, 40), (12, 38), (0, 39)]],
 'af': [[(-17, 15), (-6, 36), (11, 37), (32, 31), (43, 12), (51, 11), (40, -5), (40, -16), (32, -29), (20, -35), (12, -17), (9, 4), (-8, 4)]],
 'as': [[(60, 69), (105, 77), (180, 68), (162, 60), (142, 50), (130, 42), (122, 30), (108, 20), (104, 1), (98, 10), (90, 22), (80, 7), (72, 20), (58, 25), (43, 13), (34, 29), (36, 36), (28, 41), (37, 46), (48, 46), (60, 52)]],
 'oc': [[(113, -22), (130, -12), (142, -11), (153, -27), (147, -38), (132, -32), (115, -35)], [(132, -2), (150, -7), (141, -10)], [(167, -35), (178, -38), (168, -46)]],
 'an': [[(-180, -72), (-90, -73), (-60, -64), (-40, -76), (0, -70), (60, -67), (120, -66), (180, -72), (180, -86), (-180, -86)]],
}


def wmap(cls, blank):
    s = '<svg class="g108f-svg %s" viewBox="0 0 360 180" role="img" aria-label="מפת יבשות סכמטית">' % cls
    s += '<rect width="360" height="180" fill="%s"/>' % ('#fff' if blank else '#bbdefb')
    for i, (k, parts) in enumerate(SHAPES.items()):
        d = ' '.join(pts(x) for x in parts)
        if blank:
            x, y = [sum(c) / len(c) for c in zip(*parts[0])]
            x, y = (180, 171) if k == 'an' else (x + 180, 90 - y)
            s += '<path d="%s" fill="#fff" stroke="#000" stroke-width=".8"/><circle cx="%d" cy="%d" r="6" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="8" fill="#000">%d</text>' % (d, x, y, x, y + 3, i + 1)
        else:
            s += '<path data-c="%s" d="%s" fill="#ccc"/>' % (k, d)
    return s + '</svg>'


cont_w = ('<p>לחצו על יבשת במפה או בכפתור, והחליפו שיטת ספירה.</p>' + wmap('g108f-map', False)
          + '<div class="g108f-row">%s</div>' % ''.join('<button type="button" class="g73-b" data-k="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, html.escape(t, quote=True), n) for k, n, t in CONTS)
          + status('עדיין לא בחרתם יבשת.', 'g108f-info')
          + '<h2>כמה יבשות יש? החליפו שיטה</h2><div class="g108f-row">%s</div>' % ''.join('<button type="button" class="g73-b" data-m="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, t, n) for k, n, t in METHODS)
          + status(METHODS[0][2], 'g108f-minfo')
          + '<h2>משחק זיהוי: מצאו את היבשת</h2><p><button type="button" class="g73-b g73-main g108f-start">התחילו לשחק</button></p>' + status('7 יבשות מחכות לכם.', 'g108f-game')
          + PRINT_BTN % 'הדפסת מפה ריקה לתיוג'
          + '<div class="g108f-print"><h3>יבשות העולם: כתבו ליד כל מספר את שם היבשת וצבעו</h3><p>שם: __________</p>' + wmap('', True)
          + ''.join('<p>%d. ______________________</p>' % (i + 1) for i in range(len(SHAPES))) + '<p>hakelim.com</p></div>')

page('/limudim/yabashot/', 'gal108f-yabashot', 'יבשות העולם: כמה יש, שמות ומפה. לחצו ושחקו',
     'יבשות העולם על מפה לחיצה: כמה יבשות יש, שמות ושטחים, משחק זיהוי ומפה ריקה להדפסה. לחצו ושחקו.',
     'יבשות העולם', 'לחצו על יבשת, החליפו שיטת ספירה ושחקו בזיהוי.', cont_w, CONT_SECS, CONT_FAQ,
     [('/limudim/geut-veshefel/', 'גאות ושפל'), ('/limudim/har-gaash/', 'הר געש'), ('/limudim/tsunami/', 'צונאמי'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ'), ('/kelim/chashiva/degalim/', 'דגלי העולם'), ('/limudim/shaon-olami/', 'שעון עולמי')])
