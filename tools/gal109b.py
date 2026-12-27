# -*- coding: utf-8 -*-
"""גל 109ב: לוח הילולות, אנרגיה.
הרצה: python -I -X utf8 tools/gal109b.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109b_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/kodesh/hilulot/', '/limudim/energia/']


def body(b):
    if isinstance(b, str):
        return b if b.startswith('<') else p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, site, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/%s/' % site]],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109b.css">' + ld(faq),
            "foot": '<script src="/assets/gal109b.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109b>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


# --- הילולות ---
def opts(pairs):
    return ''.join('<option value="%s">%s</option>' % (v, t) for v, t in pairs)


hil_w = ('<p>התאריך העברי של היום נבחר אוטומטית. אפשר לבחור כל יום אחר, או לחפש לפי שם.</p>'
         '<div class="g109b-row"><label>יום <select id="g109b-day">' + opts((d, HDAY[d]) for d in range(1, 31)) + '</select></label>'
         '<label>חודש <select id="g109b-month">' + opts((k, n) for k, n, _ in MONTHS) + '</select></label>'
         '<button type="button" class="g73-b" id="g109b-today">ההילולה היום</button>'
         '<button type="button" class="g73-b" id="g109b-next">היום הבא</button></div>'
         '<ul class="g109b-out" id="g109b-out" aria-live="polite"></ul>'
         '<div class="g109b-row"><label>חיפוש שם <input id="g109b-q" type="search" placeholder="למשל: רש&quot;י"></label></div>'
         '<ul class="g109b-out" id="g109b-found" aria-live="polite"></ul>'
         '<script type="application/json" id="g109b-data">' + json.dumps({k: [[d, n] for d, n in rows] for k, _, rows in MONTHS}, ensure_ascii=False) + '</script>')

# --- אנרגיה ---
def num(i, label, val):
    return '<label>%s <input type="number" inputmode="decimal" min="0" step="any" id="%s" value="%s"></label>' % (label, i, val)


def quiz(options, items):
    return ''.join(
        '<div class="g109b-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g109b-score')


en_w = ('<h2>מחשבון אנרגיה קינטית</h2><div class="g109b-row">' + num('g109b-m', 'מסה בק"ג', 70) + num('g109b-v', 'מהירות', 10)
        + '<label>יחידה <select id="g109b-u"><option value="1">מטר לשנייה</option><option value="3.6">קמ"ש</option></select></label></div>'
        + '<p class="g73-status" id="g109b-ek" aria-live="polite"></p>'
        + '<h2>מחשבון אנרגיה פוטנציאלית (כובד)</h2><div class="g109b-row">' + num('g109b-pm', 'מסה בק"ג', 70) + num('g109b-h', 'גובה במטרים', 5) + '</div>'
        + '<p class="g73-status" id="g109b-ep" aria-live="polite"></p>'
        + '<h2>חידון: איזו אנרגיה כאן?</h2>' + quiz(['קינטית', 'פוטנציאלית', 'חום', 'כימית'], QUIZ))

page('/kodesh/hilulot/', 'kodesh', 'gal109b-hilulot', 'הילולה היום: לוח הילולות צדיקים לפי חודש. בדקו',
     'הילולה היום ולוח הילולות צדיקים לפי תאריך עברי: חפשו לפי שם ועברו חודש אחר חודש. לחצו ובדקו.',
     'הילולה היום: לוח הילולות צדיקים', 'בחרו תאריך עברי, או לחצו "ההילולה היום".', hil_w, HIL_SECS, HIL_FAQ,
     [('/kodesh/taarich-ivri/', 'תאריך עברי היום'), ('/kodesh/luach-ivri/', 'לוח עברי'), ('/kodesh/azkara/', 'אזכרה'),
      ('/kodesh/tachanun/', 'מתי לא אומרים תחנון'), ('/kodesh/rosh-chodesh/', 'ראש חודש')])

page('/limudim/energia/', 'limudim', 'gal109b-energia', 'אנרגיה קינטית ופוטנציאלית: מחשבון וחידון. חשבו',
     'אנרגיה לתלמידים: מחשבון אנרגיה קינטית ופוטנציאלית, סוגי אנרגיה, נוסחאות, חוק שימור האנרגיה וחידון. חשבו.',
     'אנרגיה קינטית ופוטנציאלית: סוגים וחישוב', 'הזינו מסה, מהירות או גובה, וקבלו את התוצאה בג\'ול.', en_w, EN_SECS, EN_FAQ,
     [('/limudim/nuschaot-fizika/', 'נוסחאות בפיזיקה'), ('/limudim/chukei-newton/', 'חוקי ניוטון'), ('/limudim/maagal-hashmali/', 'מעגל חשמלי'),
      ('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/limudim/elektroshliliyut/', 'אלקטרושליליות')])
