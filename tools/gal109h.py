# -*- coding: utf-8 -*-
"""גל 109ח: מבנה האוזן, חלקי הדיבר.
הרצה: python -I -X utf8 tools/gal109h.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109h_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mivne-haozen/', '/limudim/chelkei-hadibur/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109h.css">' + ld(faq),
            "foot": '<script src="/assets/gal109h.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109h>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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
        '<div class="g109h-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g109h-score')


def picks(items):
    return '<div class="g109h-row">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-part="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, html.escape(t, quote=True), n)
        for k, n, t in items) + status('עדיין לא בחרתם.', 'g109h-info')


PRINT_BTN = '<p><button type="button" class="g73-b g109h-print-btn">%s</button></p>'



POS = {'pinna': (40, 70), 'canal': (105, 128), 'drum': (163, 98), 'bones': (195, 118), 'tube': (222, 205), 'cochlea': (270, 160), 'canals': (262, 56), 'nerve': (320, 108)}


def ear(cls, numbered):
    s = ('<svg class="%s" viewBox="0 0 360 260" role="img" aria-label="תרשים אוזן: חיצונית, תיכונה ופנימית">'
         '<path data-svg="pinna" d="M92 36 C40 4 8 60 22 116 C32 158 40 214 70 222 C96 228 96 196 84 178 C72 160 76 146 92 142 C74 120 66 88 92 36 Z" fill="#f6c9a0" stroke="#8d5524" stroke-width="2"/>'
         '<path data-svg="canal" d="M82 126 C110 108 138 116 164 118" fill="none" stroke="#e59866" stroke-width="22"/>'
         '<path data-svg="drum" d="M168 94 L162 142" fill="none" stroke="#c62828" stroke-width="7" stroke-linecap="round"/>'
         '<g data-svg="bones" fill="none" stroke="#6d4c41" stroke-width="7" stroke-linecap="round"><path d="M170 116 L188 98"/><path d="M188 98 L204 116"/><path d="M204 116 L220 138 L232 126 Z"/></g>'
         '<path data-svg="tube" d="M196 150 C206 186 226 206 252 238" fill="none" stroke="#8e24aa" stroke-width="10" stroke-linecap="round"/>'
         '<path data-svg="cochlea" d="M236 134 C266 112 304 134 298 168 C292 198 246 196 246 168 C246 146 280 144 282 164 C284 178 264 180 264 168" fill="none" stroke="#1565c0" stroke-width="9" stroke-linecap="round"/>'
         '<g data-svg="canals" fill="none" stroke="#2e7d32" stroke-width="7"><path d="M234 114 C214 66 254 56 256 112"/><path d="M246 112 C248 56 296 70 266 118"/><path d="M262 122 C300 88 310 134 270 134"/></g>'
         '<path data-svg="nerve" d="M292 148 C314 130 330 112 352 88" fill="none" stroke="#f9a825" stroke-width="10" stroke-linecap="round"/>') % cls
    if numbered:
        for i, (k, _, _) in enumerate(PARTS):
            x, y = POS[k]
            s += '<circle cx="%d" cy="%d" r="11" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="14" font-weight="700" fill="#000">%d</text>' % (x, y, x, y + 5, i + 1)
    return s + '</svg>'


ear_w = ('<p>לחצו על חלק בתרשים או בכפתור וקראו את תפקידו. התרשים סכמטי ולא בקנה מידה.</p>' + ear('g109h-svg', False) + picks(PARTS)
         + quiz('חידון: באיזה חלק של האוזן?', ['חיצונית', 'תיכונה', 'פנימית'], QUIZ)
         + '<h2>מסלול הצליל, שלב אחר שלב</h2>' + table(['מה קורה', 'היכן'], PATH)
         + PRINT_BTN % 'הדפסת דף לתיוג'
         + '<div class="g109h-print"><h3>מבנה האוזן: כתבו ליד כל מספר את שם החלק</h3><p>שם: __________</p>' + ear('g109h-svg', True)
         + ''.join('<p>%d. ______________________</p>' % (i + 1) for i in range(len(PARTS))) + '<p>hakelim.com</p></div>')

pos_w = ('<p>לחצו על חלק דיבר כדי לקרוא הסבר ודוגמאות.</p>' + picks(KINDS)
         + quiz('משחק מיון: לאיזה חלק דיבר שייכת המילה המודגשת?', KN, WORDS)
         + PRINT_BTN % 'הדפסת דף מיון'
         + '<div class="g109h-print"><h3>חלקי הדיבר: כתבו כל מילה בטור המתאים</h3><p>שם: __________</p>'
         + '<p>שולחן, רץ, קטן, מהר, הוא, על, כי, אוי, חברות, שרים, חמה, מחר</p>'
         + table(['שם עצם', 'פועל', 'שם תואר', 'אחר'], [('&nbsp;', '', '', '')] * 6) + '<p>hakelim.com</p></div>')

page('/limudim/mivne-haozen/', 'gal109h-ozen', 'מבנה האוזן: תרשים לחיץ, חלקים וחידון. לחצו ולמדו',
     'מבנה האוזן: תרשים לחיץ של האוזן החיצונית, התיכונה והפנימית עם הסבר, חידון קצר ודף לתיוג להדפסה. לחצו ולמדו.',
     'מבנה האוזן', 'לחצו על חלק, ענו על החידון והדפיסו דף לתיוג.', ear_w, EAR_SECS, EAR_FAQ,
     [('/limudim/mivne-haayin/', 'מבנה העין'), ('/limudim/chameshet-hachushim/', 'חמשת החושים'), ('/limudim/maarechet-haatzabim/', 'מערכת העצבים'),
      ('/limudim/mehirut-hakol/', 'מהירות הקול'), ('/limudim/guf-haadam/', 'גוף האדם')])

page('/limudim/chelkei-hadibur/', 'gal109h-dibur', 'חלקי הדיבר בעברית: טבלה ומשחק מיון. שחקו עכשיו',
     'חלקי הדיבר בעברית: שם עצם, פועל, שם תואר ועוד, עם טבלה, דוגמאות ומשחק מיון מילים. שחקו עכשיו.',
     'חלקי הדיבר', 'קראו על כל חלק דיבר ומיינו מילים במשחק.', pos_w, POS_SECS, POS_FAQ,
     [('/limudim/shem-etzem/', 'שם עצם'), ('/limudim/shem-toar/', 'שם תואר'), ('/limudim/shem-hapoal/', 'שם הפועל'),
      ('/limudim/milot-yachas/', 'מילות יחס'), ('/limudim/milot-kishur/', 'מילות קישור')])
