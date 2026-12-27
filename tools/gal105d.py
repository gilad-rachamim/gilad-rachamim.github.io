# -*- coding: utf-8 -*-
"""גל 105ד: תיק לידה, קפיצת גדילה, גמילה מחיתולים. מקורות בראש gal105d_text.py.
הרצה: python -I -X utf8 tools/gal105d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal105d_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return p(block)
    if isinstance(block, tuple):
        return g.ul(*block)
    return g.table(block[0], block[1:])


def marks(items):
    return '<ul class="g73-checks">%s</ul>' % ''.join(
        '<li><label><input type="checkbox" value="%s"> <span>%s</span></label></li>' % (i, i) for i in items)


def btns(*items):
    return '<div class="g73-btns">%s</div>' % ''.join(g.btn(a, l, m) for a, l, m in items)


def widget(d):
    k = d['kind']
    if k == 'tik':
        lists = ''.join('<h2 class="g73-h">%s</h2>%s' % (h, marks(i)) for h, i in d['groups'])
        return lists + g.STATUS + btns(('data-print', 'הדפסת הרשימה', True), ('data-copy', 'העתקת מה שחסר', False), ('data-reset', 'איפוס', False))
    if k == 'kfitza':
        return ('<label class="g73-l" for="g105-birth">תאריך הלידה</label><input id="g105-birth" class="g73-in" type="date" data-birth>'
                + btns(('data-calc', 'חשבו את התאריכים', True)) + g.STATUS + '<pre class="g73-doc" data-doc></pre>'
                + btns(('data-copy', 'העתיקו', False), ('data-print', 'הדפסה', False)))
    rows = ''.join('<tr><th>%s</th>%s</tr>' % (day, '<td></td>' * 4) for day in ('ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'))
    return ('<h2 class="g73-h">סמנו מה כבר רואים אצל הילד</h2>' + marks(d['signs']) + btns(('data-check', 'בדקו מוכנות', True)) + g.STATUS
            + '<h2 class="g73-h">טבלת מעקב לשבוע</h2><p>מסמנים בכל משבצת: ישב, הצליח או פספוס.</p>'
            + '<div style="overflow-x:auto"><table class="g105-track" border="1" style="width:100%;border-collapse:collapse;text-align:center"><thead><tr><th>יום</th><th>קימה</th><th>אחרי ארוחה</th><th>צהריים</th><th>לפני שינה</th></tr></thead><tbody>'
            + rows + '</tbody></table></div>' + btns(('data-print', 'הדפסת הטבלה', False)))


def build(d):
    path, desc, title, faq = d['path'], d['desc'], d['title'], d['faq'] + [g.FREE]
    assert len(title) <= 55, (path, len(title))
    assert 75 <= len(desc) <= 155, (path, len(desc))
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיכולים לעזור', g.links(*d['links'])))
    meta = {"site": d['site'], "nav": "tchumim", "tool": d['slug'], "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">' + ld(faq),
            "foot": '<script src="/assets/gal105d.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g73" data-g105="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (d['kind'], widget(d))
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
    if not (n >= 920 and s.count('<h2') >= 11 and len(faq) >= 8):
        print('  SHORT', path)


for d in DATA:
    build(d)
