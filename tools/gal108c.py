# -*- coding: utf-8 -*-
"""גל 108ג: מערכת העצבים, חמשת החושים.
הרצה: python -I -X utf8 tools/gal108c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/maarechet-haatzabim/', '/limudim/chameshet-hachushim/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108c.css">' + ld(faq),
            "foot": '<script src="/assets/gal108c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108c>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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
        '<div class="g108c-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g108c-score')


def picks(items):
    return '<div class="g108c-row">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-part="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, html.escape(t, quote=True), n)
        for k, n, t in items) + status('עדיין לא בחרתם.', 'g108c-info')


PRINT_BTN = '<p><button type="button" class="g73-b g108c-print-btn">%s</button></p>'


# --- מערכת העצבים ---
POS = {'brain': (160, 34), 'cerebellum': (196, 66), 'stem': (160, 74), 'cord': (160, 140), 'nerves': (84, 150)}


def nerves(cls, numbered):
    s = ('<svg class="%s" viewBox="0 0 320 300" role="img" aria-label="תרשים של מערכת העצבים">'
         '<path d="M118 92 C90 104 60 150 48 200 M202 92 C230 104 260 150 272 200 M130 205 L112 290 M190 205 L208 290" fill="none" stroke="#e0c3a0" stroke-width="30" stroke-linecap="round"/>'
         '<rect x="118" y="84" width="84" height="130" rx="30" fill="#f6e2c8"/>'
         '<circle cx="160" cy="46" r="42" fill="#f6e2c8"/>'
         '<g data-svg="nerves" fill="none" stroke="#ef6c00" stroke-width="5"><path d="M154 108 C104 110 66 150 50 204"/><path d="M166 108 C216 110 254 150 270 204"/>'
         '<path d="M156 150 L124 172"/><path d="M164 150 L196 172"/><path d="M156 196 C132 224 120 250 112 292"/><path d="M164 196 C188 224 200 250 208 292"/></g>'
         '<path data-svg="cord" d="M160 88 L160 198" fill="none" stroke="#1565c0" stroke-width="10"/>'
         '<path data-svg="brain" d="M124 44 C120 12 150 6 162 10 C190 6 204 26 196 48 C190 62 172 58 160 60 C140 64 126 60 124 44 Z" fill="#f48fb1" stroke="#880e4f"/>'
         '<ellipse data-svg="cerebellum" cx="186" cy="66" rx="17" ry="11" fill="#ba68c8" stroke="#4a148c"/>'
         '<rect data-svg="stem" x="152" y="60" width="16" height="28" rx="6" fill="#81c784" stroke="#1b5e20"/>') % cls
    if numbered:
        for i, (k, _, _) in enumerate(PARTS):
            x, y = POS[k]
            s += '<circle cx="%d" cy="%d" r="11" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="14" font-weight="700" fill="#000">%d</text>' % (x, y, x, y + 5, i + 1)
    return s + '</svg>'


nerve_w = ('<p>לחצו על חלק בתרשים או בכפתור, וקראו את תפקידו. התרשים סכמטי ולא בקנה מידה.</p>' + nerves('g108c-svg', False) + picks(PARTS)
           + '<h2>משחק: מרכזית או היקפית?</h2>' + quiz('', ['מרכזית', 'היקפית'], SORT).replace('<h2></h2>', '').split('<p class="g73-status')[0]
           + quiz('חידון: איזה חלק?', ['מוח גדול', 'מוח קטן', 'גזע המוח', 'חוט השדרה'], NQUIZ)
           + PRINT_BTN % 'הדפסת דף לתיוג'
           + '<div class="g108c-print"><h3>מערכת העצבים: כתבו ליד כל מספר את שם החלק</h3><p>שם: __________</p>' + nerves('g108c-svg', True)
           + ''.join('<p>%d. ______________________</p>' % (i + 1) for i in range(len(PARTS)))
           + '<p>אילו שני מספרים שייכים למערכת המרכזית? ______ </p><p>hakelim.com</p></div>')

# --- חמשת החושים ---
NAMES = [s[1] for s in SENSES]
sense_w = ('<p>לחצו על חוש כדי לגלות איזה איבר קולט אותו.</p>' + picks(SENSES)
           + quiz('משחק שיוך: באיזה חוש נשתמש?', NAMES, THINGS)
           + PRINT_BTN % 'הדפסת דף עבודה'
           + '<div class="g108c-print"><h3>חמשת החושים: מתחו קו מכל איבר אל מה שהוא קולט</h3><p>שם: __________</p>'
           + table(['האיבר', '', 'מה קולטים'], [('👁️ עין', '•', '• ריח של פרח 🌸'), ('👂 אוזן', '•', '• טעם של לימון 🍋'), ('👃 אף', '•', '• צבעים של קשת 🌈'),
                                              ('👅 לשון', '•', '• פרווה רכה 🧸'), ('✋ עור', '•', '• צלצול של פעמון 🔔')])
           + '<p>ציירו דבר שאתם אוהבים לשמוע:</p><p style="height:140px;border:2px solid #000"></p><p>hakelim.com</p></div>')

page('/limudim/maarechet-haatzabim/', 'gal108c-atzabim', 'מערכת העצבים: תרשים, מרכזית והיקפית. לחצו ולמדו',
     'מערכת העצבים לילדים ולתלמידים: תרשים לחיץ, המרכזית וההיקפית, נוירון, חידון ודף לתיוג. לחצו ולמדו.',
     'מערכת העצבים', 'לחצו על חלק, מיינו למרכזית והיקפית והדפיסו דף לתיוג.', nerve_w, NERVE_SECS, NERVE_FAQ,
     [('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/chameshet-hachushim/', 'חמשת החושים'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'),
      ('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/piramidat-hamazon/', 'פירמידת המזון')])

page('/limudim/chameshet-hachushim/', 'gal108c-hushim', 'חמשת החושים לגן: משחק, פעילות ודף עבודה. שחקו',
     'חמשת החושים לגן ולכיתה א: משחק שיוך חפץ לחוש, רעיונות לפעילות ודף עבודה להדפסה. לחצו ושחקו.',
     'חמשת החושים', 'לחצו על חוש, שחקו במשחק השיוך והדפיסו דף עבודה.', sense_w, SENSE_SECS, SENSE_FAQ,
     [('/limudim/maarechet-haatzabim/', 'מערכת העצבים'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/mehirut-hakol/', 'מהירות הקול'),
      ('/limudim/mehirut-haor/', 'מהירות האור'), ('/limudim/luach-hamea/', 'לוח המאה')])
