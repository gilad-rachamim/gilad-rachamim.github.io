# -*- coding: utf-8 -*-
"""גל 106, קבוצה b: מלחמת העולם הראשונה, השנייה, חשמונאים, שרקן.
הרצה: python -I -X utf8 tools/gal106b.py   (assets/gal106b.js|css; טקסט לכל דף: gal106b_<שם>.py)"""
import html, importlib, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, FREE, PAGES

PATHS = ('/limudim/milchemet-haolam-harishona/', '/limudim/milchemet-haolam-hashniya/',
         '/limudim/chashmonaim/', '/bait/chayot/sharkan/')
g.NEW = g.NEW + PATHS
TOOLS = os.path.dirname(os.path.abspath(__file__))


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(d):
    path = d['path']
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, d['tool'], d['site'], d['title'], d['desc'], d['h1'], d['sub'], d['crumbs'], d['widget'], secs, d['faq'] + [FREE], 'gal106b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    head, rest = open(f, encoding='utf-8').read().split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal106b.css">')
    meta['foot'] = '<script src="/assets/gal106b.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    ok = n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), at, 'title', len(d['title']), '' if ok else 'FAIL')


for name in ('ww1', 'ww2', 'hash', 'shark'):
    if os.path.exists(os.path.join(TOOLS, 'gal106b_%s.py' % name)):
        build(importlib.import_module('gal106b_' + name).PAGE)
