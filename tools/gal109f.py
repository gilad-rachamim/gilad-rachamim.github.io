# -*- coding: utf-8 -*-
"""גל 109ו: נביאים, יוון העתיקה.
הרצה: python -I -X utf8 tools/gal109f.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109f_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, site, nav, crumbs, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": site, "nav": nav, "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109f.css">' + ld(faq),
            "foot": '<script src="/assets/gal109f.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109f>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def btn(attr, val, label, pressed=None):
    return '<button type="button" class="g73-b" %s="%s"%s>%s</button>' % (
        attr, html.escape(val, quote=True), '' if pressed is None else ' aria-pressed="%s"' % pressed, label)


def quiz(items):
    return ''.join('<div class="g109f-q" data-a="%d"><p>%s</p>%s</div>' % (
        a, q, ''.join(btn('data-i', str(i), o) for i, o in enumerate(opts)))
        for q, opts, a in items) + '<p class="g73-status g109f-score" aria-live="polite">ענו על השאלות וקבלו ניקוד.</p>'


pn = dict(PERIODS)
nev_w = ('<h2>טבלת הנביאים לפי תקופה</h2><div class="g109f-row">' + btn('data-per', 'all', 'הכול', 'true')
         + ''.join(btn('data-per', k, v, 'false') for k, v in PERIODS)
         + '</div><p class="g73-status g109f-count" aria-live="polite">מוצגים %d שמות.</p>' % len(PROPHETS)
         + '<div class="g109f-scroll"><table class="g36-table g109f-t"><tr><th scope="col">שם</th><th scope="col">תקופה</th><th scope="col">הקשר</th></tr>'
         + ''.join('<tr data-p="%s"><td>%s</td><td>%s</td><td>%s</td></tr>' % (k, n, pn[k], c) for n, k, c in PROPHETS)
         + '</table></div><h2>חידון סדר הספרים</h2>' + quiz(NQ))

yav_w = ('<h2>ציר זמן: לחצו על אירוע</h2><div class="g109f-row g109f-col">'
         + ''.join(btn('data-t', t, '%s: %s' % (d, n), 'false') for d, n, t in TL)
         + '</div><p class="g73-status g109f-info" aria-live="polite">עדיין לא בחרתם אירוע.</p>'
         + '<h2>השוואה: אתונה וספרטה</h2><div class="g109f-row">'
         + ''.join('<button type="button" class="g73-b" data-c="%s" data-s="%s" aria-pressed="false">%s</button>'
                   % (html.escape(a, quote=True), html.escape(s, quote=True), k) for k, a, s in CMP)
         + '</div><p class="g73-status g109f-cmp" aria-live="polite">בחרו נושא להשוואה.</p>'
         + '<h2>חידון על יוון העתיקה</h2>' + quiz(YQ))

page('/kodesh/neviim/', 'kodesh', 'rabanim', [['קודש', '/kodesh/']], 'gal109f-neviim',
     'נביאים: רשימת הנביאים וסדר הספרים. בדקו עצמכם',
     'נביאים לפי הסדר: ראשונים ואחרונים, תרי עשר ו-48 נביאים, טבלה לפי תקופה וחידון. סננו ולמדו.',
     'נביאים', 'סננו את רשימת הנביאים לפי תקופה ובדקו את סדר הספרים בחידון.', nev_w, NEV_SECS, NEV_FAQ,
     [('/kodesh/megilat-esther/', 'מגילת אסתר'), ('/kodesh/megilat-rut/', 'מגילת רות'), ('/kodesh/megilat-eicha/', 'מגילת איכה'),
      ('/kodesh/aseret-hadibrot/', 'עשרת הדיברות'), ('/limudim/malchei-israel/', 'מלכי ישראל ויהודה')])

page('/limudim/yavan-haatika/', 'limudim', 'tchumim', [['בית', '/limudim/']], 'gal109f-yavan',
     'יוון העתיקה: ציר זמן, אתונה וספרטה. לחצו ולמדו',
     'יוון העתיקה לתלמידים: ציר זמן לחיץ, אתונה מול ספרטה, האלים וחידון קצר. לחצו ולמדו עכשיו.',
     'יוון העתיקה', 'לחצו על אירועים, השוו בין אתונה לספרטה ובדקו את עצמכם.', yav_w, YAV_SECS, YAV_FAQ,
     [('/limudim/haimperia-haromit/', 'האימפריה הרומית'), ('/limudim/mitzrayim-haatika/', 'מצרים העתיקה'),
      ('/limudim/yemei-habeinayim/', 'ימי הביניים'), ('/limudim/plaei-tevel/', 'פלאי תבל'),
      ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/kodesh/chanuka/', 'חנוכה')])
