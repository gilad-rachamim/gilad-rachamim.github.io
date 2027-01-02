# -*- coding: utf-8 -*-
"""גל 108ח: צמחים טורפים, תוכי מדבר (תוכון).
הרצה: python -I -X utf8 tools/gal108h.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108h_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
BTN = '<button type="button" class="g73-b %s" %s>%s</button>'


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, name, widget, secs, faq, links):
    assert 130 <= len(desc) <= 155 and 0 <= desc.find('מיזם חסד') <= 110, (path, len(desc), desc.find('מיזם חסד'))
    assert len(title) <= 55, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "bait", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/bait/'], [name, None]],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108h.css">' + ld(faq),
            "foot": '<script src="/assets/gal108h.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108h>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def row(attr, pairs):
    return '<div class="g108h-row">%s</div>' % ''.join(BTN % ('', '%s="%s" aria-pressed="false"' % (attr, k), t) for k, t in pairs)


def status(t, cls):
    return '<p class="g73-status %s" aria-live="polite">%s</p>' % (cls, t)


PRINT = '<p>' + BTN % ('g108h-print-btn', '', '%s') + '</p>'

# --- צמחים ---
plant_cards = ''.join(
    '<div class="g108h-card" data-card="%s" hidden><h3>%s</h3><p><b>מלכודת:</b> %s</p><p><b>אור ומקום:</b> %s</p><p><b>מים:</b> %s</p><ul class="g108h-list">%s</ul></div>' % (
        k, v[0], v[1], v[2], v[3], ''.join('<li><label><input type="checkbox"> %s</label></li>' % i for i in v[4]))
    for k, v in PLANTS.items())
plant_w = ('<p><b>איפה יעמוד העציץ?</b></p>' + row('data-place', [('window', 'בתוך הבית'), ('out', 'בחוץ'), ('warm', 'מקום חם ולח')])
           + '<p><b>כמה ניסיון יש לכם?</b></p>' + row('data-exp', [('new', 'מתחילים'), ('old', 'יש ניסיון')])
           + status('בחרו מקום וניסיון, או לחצו ישר על שם הצמח.', 'g108h-pick')
           + row('data-plant', [(k, v[0]) for k, v in PLANTS.items()]) + plant_cards + PRINT % 'הדפסת רשימת הטיפול')

# --- תוכון ---
gear = ''.join('<fieldset><legend>%s</legend><ul class="g108h-list">%s</ul></fieldset>' % (
    g, ''.join('<li><label><input type="checkbox" data-gear> %s</label></li>' % i for i in items)) for g, items in GEAR)
bird_w = ('<p>סמנו מה כבר יש לכם.</p>' + gear + status('סימנתם 0 פריטים.', 'g108h-count')
          + '<p><b>זכר או נקבה?</b> מה צבע הדונגית (מעל המקור) אצל תוכון בוגר?</p>'
          + row('data-cere', [('blue', 'כחול'), ('brown', 'חום או בז\''), ('pink', 'ורוד'), ('young', 'עוד צעיר')])
          + status('לחצו על צבע לקבלת רמז.', 'g108h-sex')
          + '<div style="overflow-x:auto">%s</div>' % table(BIRD_CARE[0], BIRD_CARE[1:]) + PRINT % 'הדפסת רשימת ציוד וטבלת טיפול')

page('/bait/tzmachim-torfim/', 'gal108h-torfim', 'צמחים טורפים: בחרו צמח והדפיסו רשימת טיפול',
     'צמחים טורפים בבית: דיונאה, טללית וכדים. אור, מים ומצע, בוחר צמח ורשימה להדפסה. בחרו צמח עכשיו. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
     'צמחים טורפים: בחרו צמח וטפלו בו נכון', 'בחרו מקום וניסיון, קבלו צמח ורשימת טיפול להדפסה.', 'צמחים טורפים', plant_w, PLANT_SECS, PLANT_FAQ,
     [('/bait/tzmachim-mirpeset/', 'צמחים למרפסת'), ('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/bait/chayot/dag-zahav/', 'דג זהב'), ('/bait/shigra/', 'שגרה בבית'), ('/bait/', 'כלים לבית')])

page('/bait/chayot/tuki-midbar/', 'gal108h-tuki', 'תוכי מדבר: סמנו ציוד והדפיסו טבלת טיפול',
     'תוכי מדבר בבית: טיפול בתוכון, איך מלמדים אותו לדבר, זכר או נקבה ורשימת ציוד. הדפיסו עכשיו. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
     'תוכי מדבר: טיפול בתוכון ולימוד דיבור', 'סמנו ציוד, בדקו זכר או נקבה והדפיסו טבלת טיפול.', 'תוכי מדבר', bird_w, BIRD_SECS, BIRD_FAQ,
     [('/bait/chayot/sharkan/', 'שרקן'), ('/bait/chayot/oger-sibiri/', 'אוגר סיבירי'), ('/bait/chayot/arnav-nanasi/', 'ארנב ננסי'), ('/bait/chayot/dag-zahav/', 'דג זהב'), ('/bait/', 'כלים לבית')])
