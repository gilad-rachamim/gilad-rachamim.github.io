# -*- coding: utf-8 -*-
"""גל 105, קבוצה b: שם פועל, סמיכות, פוטוסינתזה.
הרצה: python -I -X utf8 tools/gal105b.py   (assets/gal105b.js|css; טקסטים ומקורות: gal105b_text.py)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, FREE, PAGES

SHEM, SMI, FOTO = '/limudim/shem-hapoal/', '/limudim/smichut/', '/limudim/fotosinteza/'
g.NEW = g.NEW + (SHEM, SMI, FOTO)
import gal105b_text as t  # אחרי NEW


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, d, crumbs, widget):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, tool, 'limudim', d['title'], d['desc'], d['h1'], d['sub'], crumbs, widget, secs, d['faq'] + [FREE], 'gal105b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal105b.css">')
    meta['foot'] = '<script src="/assets/gal105b.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    ok = n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), at, 'title', len(d['title']), '' if ok else 'FAIL')


CRUMB = ('לימודים', '/limudim/')
build(SHEM, 'shem-hapoal', t.SHEM, [CRUMB, ('שם פועל', None)], t.SHEM_WIDGET)
build(SMI, 'smichut', t.SMI, [CRUMB, ('סמיכות', None)], t.SMI_WIDGET)
build(FOTO, 'fotosinteza', t.FOTO, [CRUMB, ('פוטוסינתזה', None)], t.FOTO_WIDGET)
