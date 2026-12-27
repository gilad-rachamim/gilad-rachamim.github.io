# -*- coding: utf-8 -*-
"""גל 106ד: אוגר סיבירי, מילות יחס, סמלי המדינה, נשיאי ישראל. מקורות בראש gal106d_text.py.
הרצה: python -I -X utf8 tools/gal106d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal106d_text import DATA, FORMS, PRON, PRES

g.NEW = g.NEW + tuple(d['path'] for d in DATA)


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return p(block)
    if isinstance(block, tuple):
        return g.ul(*block)
    return '<div style="overflow-x:auto">%s</div>' % g.table(block[0], block[1:])


def marks(items):
    return '<ul class="g73-checks">%s</ul>' % ''.join(
        '<li><label><input type="checkbox" value="%s"> <span>%s</span></label></li>' % (i, i) for i in items)


def btns(*items):
    return '<div class="g73-btns">%s</div>' % ''.join(g.btn(a, l, m) for a, l, m in items)


def data(obj):
    return '<script type="application/json" data-json>%s</script>' % json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')


def menora():
    arms = ''.join('<path d="M%d 40 Q%d %d 100 %d Q%d %d %d 40"/>' % (100 - r, 100 - r, 40 + r, 40 + r, 100 + r, 40 + r, 100 + r) for r in (22, 44, 66))
    return ('<svg viewBox="0 0 200 180" role="img" aria-label="איור סכמטי לצביעה של מנורה בת שבעה קנים" fill="none" stroke="currentColor" stroke-width="3" style="width:100%;max-width:320px">'
            + arms + '<path d="M100 30V150M70 160H130M82 150H118"/></svg>')


def flag():
    return ('<svg viewBox="0 0 220 160" role="img" aria-label="דגל ישראל לצביעה" fill="none" stroke="currentColor" stroke-width="3" style="width:100%;max-width:320px">'
            '<rect x="2" y="2" width="216" height="156"/><path d="M2 20H218M2 44H218M2 116H218M2 140H218"/>'
            '<path d="M110 52L134 94H86Z M110 108L86 66H134Z"/></svg>')


def widget(d):
    k = d['kind']
    if k == 'oger':
        lists = ''.join('<h2 class="g73-h">%s</h2>%s' % (h, marks(i)) for h, i in d['groups'])
        rows = ''.join('<tr><th>%s</th>%s</tr>' % (day, '<td></td>' * 3) for day in ('ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'))
        table = ('<h2 class="g73-h">טבלת טיפול שבועית</h2><div style="overflow-x:auto"><table class="g106-track"><thead><tr><th>יום</th><th>מים טריים</th><th>אוכל</th><th>ניקוי כתמים</th></tr></thead><tbody>'
                 + rows + '</tbody></table></div><p>ניקוי מלא: תאריך ______</p>')
        return lists + g.STATUS + table + btns(('data-print', 'הדפסת הרשימה והטבלה', True), ('data-copy', 'העתקת מה שחסר', False), ('data-reset', 'איפוס', False))
    if k == 'yachas':
        opts = ''.join('<option value="%d">%s – %s</option>' % (i, w, u) for i, (w, u, f) in enumerate(FORMS))
        return ('<label class="g73-l" for="g106-w">בחרו מילת יחס</label><select id="g106-w" class="g73-in" data-word>' + opts + '</select>'
                + '<div data-table></div><h2 class="g73-h">תרגיל: איזו צורה מתאימה?</h2><p class="g106-q" data-q></p><div class="g73-btns" data-ans></div>'
                + g.STATUS + btns(('data-next', 'שאלה חדשה', True), ('data-print', 'הדפסת הטבלה', False))
                + data({'pron': PRON, 'forms': [[w, f] for w, u, f in FORMS]}))
    if k == 'simlei':
        cards = ''.join('<button type="button" class="g106-card" data-flip aria-expanded="false"><strong>%s</strong><span hidden>%s</span></button>' % c for c in d['cards'])
        return ('<div class="g106-cards">' + cards + '</div><h2 class="g73-h">חידון סמלים</h2><p class="g106-q" data-q></p><div class="g73-btns" data-ans></div>'
                + g.STATUS + btns(('data-next', 'השאלה הבאה', True))
                + '<h2 class="g73-h">דף צביעה</h2><p>איור לימודי לצביעה, לא הסמל הרשמי.</p><div class="g106-color">' + flag() + menora() + '</div>'
                + btns(('data-print', 'הדפסת דף הצביעה', False)) + data({'quiz': d['quiz']}))
    names = [n for n, y, l in PRES]
    return ('<h2 class="g73-h">משחק: סדרו את הנשיאים</h2><p>לוחצים על השמות לפי הסדר, מהראשון ועד המכהן.</p><div class="g73-btns" data-pool></div><ol data-done></ol>'
            + g.STATUS + btns(('data-reset', 'משחק חדש', True), ('data-print', 'הדפסת הטבלה', False)) + data({'names': names}))


def build(d):
    path, desc, title, faq = d['path'], d['desc'], d['title'], d['faq'] + [g.FREE]
    assert len(title) <= 55, (path, len(title))
    assert 75 <= len(desc) <= 155, (path, len(desc))
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיכולים לעזור', g.links(*d['links'])))
    meta = {"site": d['site'], "nav": "tchumim", "tool": d['slug'], "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal106d.css">' + ld(faq),
            "foot": '<script src="/assets/gal106d.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g73" data-g106="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (d['kind'], widget(d))
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, b in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, b)
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    folder = os.path.join(PAGES, path.strip('/'))
    os.makedirs(folder, exist_ok=True)
    open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', s.count('<details'), 'title', len(title), 'desc', len(desc))
    if not (n >= 930 and s.count('<h2') >= 11 and len(faq) >= 8):
        print('  SHORT', path)


for d in DATA:
    build(d)
