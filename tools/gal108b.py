# -*- coding: utf-8 -*-
"""גל 108ב: מרובעים, שם תואר.
הרצה: python -I -X utf8 tools/gal108b.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108b_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/merubaim/', '/limudim/shem-toar/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108b.css">' + ld(faq),
            "foot": '<script src="/assets/gal108b.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108b>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def btn(extra, label):
    return '<button type="button" class="g73-b" %s>%s</button>' % (extra, label)


# --- עץ המרובעים וחידון צורות ---
rows = [['quad'], ['trap', 'kite'], ['para'], ['rect', 'rhom'], ['squa']]
S = {s[0]: s for s in SHAPES}
tree = '<div class="g108b-tree">%s</div>' % ''.join(
    '<div class="g108b-row">%s</div>' % ''.join(
        btn('data-k="%s" data-up="%s" data-t="%s" aria-pressed="false"' % (k, S[k][3], html.escape(S[k][2], quote=True)), S[k][1]) for k in r)
    for r in rows)


def shape_svg(pts):
    return '<svg class="g108b-svg" viewBox="0 0 160 145" role="img" aria-label="צורה לזיהוי"><polygon points="%s" fill="#90caf9" stroke="#0d47a1" stroke-width="3"/></svg>' % pts


quiz_m = '<h2>חידון: איזו צורה בציור?</h2><p>בחרו את השם המדויק ביותר. בציורים הצלעות שנראות שוות או מקבילות הן כאלה.</p>' + ''.join(
    '<div class="g108b-q" data-a="%d">%s%s</div>' % (a, shape_svg(pts), ''.join(btn('data-i="%d"' % i, n) for i, n in enumerate(QNAMES)))
    for pts, a in DRAW) + status('ענו וקבלו ניקוד.', 'g108b-score')
m_w = ('<p>לחצו על צורה בעץ כדי לראות את תכונותיה ואת כל מה שהיא שייכת אליו.</p>' + tree
       + status('עדיין לא בחרתם צורה.', 'g108b-info') + quiz_m)

# --- התאמת שם תואר ---
GN = {('m', 's'): (0, 'זכר יחיד'), ('f', 's'): (1, 'נקבה יחיד'), ('m', 'p'): (2, 'זכר רבים'), ('f', 'p'): (3, 'נקבה רבים')}
ex = ''
for noun, g, n, adj in EX:
    i, why = GN[(g, n)]
    opts = []
    for f in ADJ[adj]:
        if f not in opts:
            opts.append(f)
    ex += '<div class="g108b-q g108b-adj" data-a="%d" data-why="%s: %s %s"><p>%s ____</p>%s</div>' % (
        opts.index(ADJ[adj][i]), why, noun, ADJ[adj][i], noun, ''.join(btn('data-i="%d"' % j, o) for j, o in enumerate(opts)))
s_w = ('<p>בחרו את הצורה הנכונה של שם התואר. שימו לב: המין נקבע לפי היחיד, לא לפי הסיומת.</p>' + ex
       + status('ענו וקבלו ניקוד והסבר.', 'g108b-score'))

page('/limudim/merubaim/', 'gal108b-merubaim', 'מרובעים: תכונות, עץ המרובעים וחידון. לחצו ולמדו',
     'מרובעים לתלמידים: טרפז, מקבילית, מלבן, מעוין, דלתון וריבוע, עץ לחיץ וחידון זיהוי. לחצו על צורה.',
     'מרובעים', 'לחצו על צורה בעץ, השוו תכונות ופתרו את חידון הזיהוי.', m_w, M_SECS, M_FAQ,
     [('/limudim/shetach-trapez/', 'שטח טרפז'), ('/limudim/shetach-makbilit/', 'שטח מקבילית'), ('/limudim/shetach-meuyan/', 'שטח מעוין'), ('/limudim/shetach-dalton/', 'שטח דלתון'), ('/limudim/shetach-malben/', 'שטח מלבן'), ('/limudim/pitagoras/', 'פיתגורס'), ('/limudim/geometria-kitot/', 'גאומטריה לפי כיתה')])
page('/limudim/shem-toar/', 'gal108b-shemtoar', 'שם תואר: דוגמאות, התאמה ותרגיל. תרגלו עכשיו',
     'שם תואר בעברית: דוגמאות, התאמה במין, במספר וביידוע, שמות יוצאי דופן ותרגיל עם משוב. נסו עכשיו.',
     'שם תואר', 'בחרו את הצורה הנכונה, קראו את ההסבר ותקנו טעויות נפוצות.', s_w, S_SECS, S_FAQ,
     [('/limudim/shem-etzem/', 'שם עצם'), ('/limudim/shem-hapoal/', 'שם הפועל'), ('/limudim/smichut/', 'סמיכות'), ('/limudim/milot-kishur/', 'מילות קישור'), ('/limudim/milot-yachas/', 'מילות יחס'), ('/limudim/binyanim/', 'בניינים')])
