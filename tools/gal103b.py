# -*- coding: utf-8 -*-
"""גל 103, קבוצה b: חשבון כיתה ב, חישוב ריבית והצמדה.
הרצה: python -I -X utf8 tools/gal103b.py   (assets/gal103b.js|css; טקסטים ומקורות: gal103b_text.py)
נפח גליל ותיבה לא נבנו: קיימים /limudim/nefach-galil/ ו-/limudim/nefach-teiva/."""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, FREE, PAGES

MATH, RIBIT = '/limudim/cheshbon-kita-bet/', '/kesef/ribit-vehatzmada/'
g.NEW = g.NEW + (MATH, RIBIT)
from gal103b_text import MATHPAGE, RIBITPAGE, MATH_WIDGET, RIBIT_WIDGET  # אחרי NEW


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, site, d, crumbs, widget, scripts):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, tool, site, d['title'], d['desc'], d['h1'], d['sub'], crumbs, widget, secs, d['faq'] + [FREE], 'gal103b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal103b.css">')
    meta['foot'] = ''.join('<script src="/assets/%s" defer></script>' % x for x in scripts)
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), at, 'title', len(d['title']))
    assert n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110


build(MATH, 'cheshbon-kita-bet', 'limudim', MATHPAGE, [('לימודים', '/limudim/'), ('חשבון כיתה ב', None)], MATH_WIDGET, ['gal103b-math.js'])
build(RIBIT, 'ribit-vehatzmada', 'kesef', RIBITPAGE, [('הכסף שלי', '/kesef/'), ('ריבית והצמדה', None)], RIBIT_WIDGET,
      ['kesef-hatzmada-data.js', 'gal103b-ribit.js'])
