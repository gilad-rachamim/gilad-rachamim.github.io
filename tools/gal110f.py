# -*- coding: utf-8 -*-
"""גל 110ו: שעון באנגלית, לוח ימי הולדת להדפסה.
הרצה: python -I -X utf8 tools/gal110f.py"""
import html, json, math, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110f_text import *

FREE = ('הכלי בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, site, tool, title, desc, h1, sub, crumbs, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110f.css">' + ld(faq),
            "foot": '<script src="/assets/gal110f.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110f>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def btn(cls, extra, t):
    return '<button type="button" class="g73-b %s" %s>%s</button>' % (cls, extra, t)


def clock_svg():
    out = '<svg class="g110f-clock" viewBox="0 0 200 200" role="img" aria-label="שעון מחוגים"><circle cx="100" cy="100" r="96" class="face"/>'
    for i in range(1, 13):
        a = math.radians(i * 30)
        out += '<text x="%.1f" y="%.1f">%d</text>' % (100 + 76 * math.sin(a), 100 - 76 * math.cos(a) + 6, i)
    return out + ('<line class="h" x1="100" y1="100" x2="100" y2="55"/><line class="m" x1="100" y1="100" x2="100" y2="30"/>'
                  '<circle cx="100" cy="100" r="5" class="pin"/></svg>')


clock_w = ('<div data-calc="clock">' + clock_svg()
           + '<label class="g110f-l" for="g110f-t">הזיזו את השעה<input id="g110f-t" type="range" min="0" max="719" step="1" value="195"></label>'
           + '<div class="g110f-row">' + btn('', 'data-add="-60"', 'שעה אחורה') + btn('', 'data-add="-5"', '5 דקות אחורה')
           + btn('', 'data-add="-1"', 'דקה אחורה') + btn('', 'data-add="1"', 'דקה קדימה') + btn('', 'data-add="5"', '5 דקות קדימה')
           + btn('', 'data-add="60"', 'שעה קדימה') + '</div>'
           + '<p class="g110f-dig" dir="ltr">3:15</p>'
           + '<p class="g110f-en" dir="ltr" lang="en" aria-live="polite">quarter past three</p>'
           + '<p class="g110f-en2" dir="ltr" lang="en">three fifteen</p>'
           + btn('g110f-say', '', 'להשמיע')
           + '<h3>תרגול: מה השעה?</h3><p class="g110f-ask" dir="ltr" lang="en">half past six</p>'
           + '<div class="g110f-opts g110f-row"></div><p class="g73-status g110f-score" aria-live="polite">בחרו את השעה המתאימה.</p>'
           + btn('g110f-new', '', 'שאלה חדשה') + '</div>')

SAMPLE = 'נועה, 14/3/2018\nאיתי, 2/9/2019 ערב\nמאיה, 27/11/2018\nדניאל, 5/1/2019\nתמר, 14/3/2019'
bd_w = ('<div data-calc="bd"><label class="g110f-l" for="g110f-list">שם ותאריך לידה, ילד בכל שורה<textarea id="g110f-list" rows="7">%s</textarea></label>'
        '<label class="g110f-l" for="g110f-title">כותרת הלוח<input id="g110f-title" type="text" value="ימי ההולדת שלנו"></label>'
        '<label class="g110f-l" for="g110f-cal">סידור לפי<select id="g110f-cal"><option value="g">תאריך לועזי</option><option value="h">תאריך עברי</option></select></label>'
        '<label class="g110f-c"><input type="checkbox" id="g110f-age"> להציג את הגיל שימלאו השנה</label>'
        '<div class="g110f-row">%s%s</div><p class="g73-status g110f-msg" aria-live="polite">לוחצים על להכין לוח.</p>'
        '<div class="g110f-board"></div></div>') % (SAMPLE, btn('g110f-make', '', 'להכין לוח'), btn('g110f-print', '', 'הדפסה או PDF'))

page('/limudim/anglit/shaon/', 'limudim', 'gal110f-clock', 'שעון באנגלית: quarter past, half past. תרגלו עכשיו',
     'שעון באנגלית: הזיזו מחוגים, ראו איך אומרים את השעה, שמעו בקול ותרגלו past ו-to. נסו עכשיו.',
     'שעון באנגלית', 'הזיזו את המחוגים וראו איך אומרים את השעה באנגלית.', [['לימודים', '/limudim/'], ['אנגלית', '/limudim/anglit/']],
     clock_w, CLOCK_SECS, CLOCK_FAQ,
     [('/limudim/anglit/', 'אנגלית'), ('/limudim/anglit/misparim/', 'מספרים באנגלית'), ('/limudim/anglit/yemot-hashavua/', 'ימות השבוע באנגלית'),
      ('/limudim/anglit/chodashim/', 'חודשים באנגלית'), ('/limudim/shaon-mechogim/', 'שעון מחוגים'), ('/limudim/shaon-olami/', 'שעון עולמי')])

page('/kelim/hadpasa/luach-yemei-huledet/', 'kelim', 'gal110f-bd', 'לוח ימי הולדת להדפסה לכיתה ולגן: הכינו בחינם',
     'לוח ימי הולדת לכיתה ולגן: כותבים שמות ותאריכים, מקבלים לוח לפי חודשים, עברי או לועזי. הדפיסו.',
     'לוח ימי הולדת להדפסה', 'שם ותאריך בכל שורה, ומקבלים לוח מסודר להדפסה.', [['הדפסה', '/kelim/hadpasa/']],
     bd_w, BD_SECS, BD_FAQ,
     [('/kelim/hadpasa/luach-shana-lehadpasa/', 'לוח שנה להדפסה'), ('/kelim/hadpasa/madbekot-shem/', 'מדבקות שם'),
      ('/kelim/hadpasa/maarechet-shaot/', 'מערכת שעות'), ('/kelim/kesharim/yomulda/', 'תזכורת ימי הולדת'), ('/kelim/hadpasa/', 'כלי הדפסה')])
