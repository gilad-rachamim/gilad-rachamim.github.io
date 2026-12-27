# -*- coding: utf-8 -*-
"""גל 107ד: ארנב ננסי, דג זהב. מקורות בראש gal107d_text.py.
הרצה: python -I -X utf8 tools/gal107d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal107d_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)
DAYS = ('ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת')


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return p(block)
    if isinstance(block, tuple):
        return g.ul(*block)
    return '<div style="overflow-x:auto">%s</div>' % g.table(block[0], block[1:])


def widget(d):
    out = ''
    if d['kind'] == 'dag':
        out += ('<h2 class="g73-h">מחשבון אקווריום</h2>'
                '<label class="g73-l" for="g107-len">אורך הדג הבוגר הצפוי (ס״מ)</label><input id="g107-len" class="g73-in" type="number" inputmode="decimal" min="5" max="45" value="15" data-len>'
                '<label class="g73-l" for="g107-n">כמה דגים</label><input id="g107-n" class="g73-in" type="number" inputmode="numeric" min="1" max="20" value="1" data-num>'
                '<p class="g107-res" data-res aria-live="polite">לדג אחד באורך 15 ס״מ: לפחות 81 ליטר, והחלפה שבועית של 8 עד 20 ליטר.</p>'
                '<p>האומדן מבוסס על מידות המינימום של RSPCA לדג אחד. לכמה דגים המחשבון מכפיל את הנפח, וזו הערכה שלנו בלבד.</p>')
    for h, items in d['groups']:
        out += '<h2 class="g73-h">%s</h2><ul class="g73-checks g107-checks">%s</ul>' % (h, ''.join(
            '<li><label><input type="checkbox" value="%s"> <span>%s</span></label></li>' % (i, i) for i in items))
    rows = ''.join('<tr><th>%s</th>%s</tr>' % (day, '<td></td>' * len(d['cols'])) for day in DAYS)
    out += (g.STATUS + '<h2 class="g73-h">טבלת מעקב שבועית</h2><div style="overflow-x:auto"><table class="g107-track"><thead><tr><th>יום</th>'
            + ''.join('<th>%s</th>' % c for c in d['cols']) + '</tr></thead><tbody>' + rows + '</tbody></table></div><p>%s</p>' % d['foot'])
    out += '<div class="g73-btns">%s%s%s</div>' % (g.btn('data-print', 'הדפסת הרשימה והטבלה', True), g.btn('data-copy', 'העתקת מה שחסר', False), g.btn('data-reset', 'איפוס', False))
    return out


def build(d):
    path, desc, title, faq = d['path'], d['desc'], d['title'], d['faq'] + [g.FREE]
    assert len(title) <= 55, (path, len(title))
    assert 80 <= len(desc) <= 108, (path, len(desc))
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיכולים לעזור', g.links(*d['links'])))
    meta = {"site": "bait", "nav": "tchumim", "tool": d['slug'], "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal107d.css">' + ld(faq),
            "foot": '<script src="/assets/gal107d.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g73" data-g107="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (d['kind'], widget(d))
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
    assert n >= 930 and s.count('<h2') >= 11 and len(faq) >= 8, path


for d in DATA:
    build(d)
