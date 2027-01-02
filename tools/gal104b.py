# -*- coding: utf-8 -*-
"""גל 104, קבוצה b: עלות נסיעה במונית, סיסמה או סיסמא, טו בשבט תאריך, חשבון כיתה ה.
הרצה: python -I -X utf8 tools/gal104b.py   (assets/gal104b.js|css; טקסטים ומקורות: gal104b_text.py)
נפח תיבה וקוביה לא נבנו: קיימים /limudim/nefach-teiva/ ו-/limudim/nefach-kubiya/."""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, FREE, PAGES

TAXI, SISMA, TUB, MATH = '/kesef/mechir-monit/', '/limudim/sisma-ktiv/', '/kodesh/tu-bishvat-taarich/', '/limudim/cheshbon-kita-hey/'
g.NEW = g.NEW + (TAXI, SISMA, TUB, MATH)
from gal104b_text import TAXI as TAXIP, SISMA as SISMAP, TUPAGE, MATHPAGE, TAXI_WIDGET, SISMA_WIDGET, TU_WIDGET, MATH_WIDGET  # אחרי NEW


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, site, d, crumbs, widget):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, tool, site, d['title'], d['desc'], d['h1'], d['sub'], crumbs, widget, secs, d['faq'] + [FREE], 'gal104b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal104b.css">')
    meta['foot'] = '<script src="/assets/gal104b.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    ok = n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), at, 'title', len(d['title']), '' if ok else 'FAIL')


build(TAXI, 'mechir-monit', 'kesef', TAXIP, [('הכסף שלי', '/kesef/'), ('עלות נסיעה במונית', None)], TAXI_WIDGET)
build(SISMA, 'sisma-ktiv', 'limudim', SISMAP, [('לימודים', '/limudim/'), ('סיסמה או סיסמא', None)], SISMA_WIDGET)
build(TUB, 'tu-bishvat-taarich', 'kodesh', TUPAGE, [('קודש', '/kodesh/'), ('טו בשבט תאריך', None)], TU_WIDGET)
build(MATH, 'cheshbon-kita-hey', 'limudim', MATHPAGE, [('לימודים', '/limudim/'), ('חשבון כיתה ה', None)], MATH_WIDGET)
