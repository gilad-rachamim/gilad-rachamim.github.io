# -*- coding: utf-8 -*-
"""גל 108ז: מגילות ים המלח, מצרים העתיקה.
הרצה: python -I -X utf8 tools/gal108g.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108g_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/megilot-yam-hamelah/', '/limudim/mitzrayim-haatika/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, list):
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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108g.css">' + ld(faq),
            "foot": '<script src="/assets/gal108g.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108g>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def timeline(items):
    return ('<h2>ציר זמן: לחצו על תחנה</h2><div class="g108g-line">%s</div>' % ''.join(
        '<button type="button" class="g73-b" data-t="%s" aria-pressed="false">%s</button>' % (html.escape(t, quote=True), n)
        for _, n, t in items) + status('בחרו תחנה בציר.', 'g108g-info'))


def quiz(title, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g108g-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(opts)))
        for q, opts, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g108g-score')


dss_w = timeline(DSS_TL) + quiz('חידון המגילות', DSS_Q)

name_w = ('<h2>כתבו את שמכם בכתב חרטומים</h2>'
          '<label for="g108g-name">שם באותיות עבריות</label>'
          '<input id="g108g-name" class="g108g-in" type="text" maxlength="24" value="משה" autocomplete="off" data-map="%s">'
          '<p class="g108g-out" dir="rtl" aria-live="polite">%s</p>'
          '<p class="g108g-note">קירוב לפי צלילים, מימין לשמאל, אות אחר אות. לא תרגום מדויק.</p>'
          '<p><button type="button" class="g73-b g108g-print-btn">הדפסת השם לצביעה</button></p>') % (
    html.escape(json.dumps(HIERO, ensure_ascii=False), quote=True), ''.join(HIERO[c] for c in 'משה'))

eg_w = name_w + timeline(EG_TL) + quiz('חידון מצרים העתיקה', EG_Q)

page('/limudim/megilot-yam-hamelah/', 'gal108g-megilot', 'מגילות ים המלח: מתי התגלו? ציר זמן וחידון. גלו עכשיו',
     'מגילות ים המלח וקומראן: איך ומתי התגלו, מה כתוב בהן ומי כתב אותן. לחצו על ציר הזמן ונסו את החידון.',
     'מגילות ים המלח', 'לחצו על תחנה בציר הזמן, קראו ונסו את חידון המגילות.', dss_w, DSS_SECS, DSS_FAQ,
     [('/limudim/mered-bar-kochva/', 'מרד בר כוכבא'), ('/limudim/chashmonaim/', 'החשמונאים'), ('/limudim/malchei-israel/', 'מלכי ישראל'), ('/limudim/hatzharat-koresh/', 'הצהרת כורש'), ('/kodesh/luach-ivri/', 'לוח שנה עברי'), ('/limudim/mitzrayim-haatika/', 'מצרים העתיקה')])
page('/limudim/mitzrayim-haatika/', 'gal108g-mitzrayim', 'מצרים העתיקה: פירמידות וכתב. כתבו את שמכם עכשיו',
     'מצרים העתיקה לילדים ולתלמידים: ציר זמן, פירמידות, כתב חרטומים וחידון. כתבו את שמכם בהירוגליפים.',
     'מצרים העתיקה', 'כתבו את השם בכתב חרטומים, טיילו בציר הזמן וענו על החידון.', eg_w, EG_SECS, EG_FAQ,
     [('/limudim/nefach-piramida/', 'נפח פירמידה'), ('/limudim/haimperia-haromit/', 'האימפריה הרומית'), ('/limudim/hamahapecha-hataasiyatit/', 'המהפכה התעשייתית'), ('/limudim/megilot-yam-hamelah/', 'מגילות ים המלח'), ('/limudim/malchei-israel/', 'מלכי ישראל'), ('/limudim/hatzharat-koresh/', 'הצהרת כורש')])
