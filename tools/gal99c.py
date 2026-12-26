# -*- coding: utf-8 -*-
"""גל 99ג: פשטידות ברוקולי, תירס, קישואים, פטריות, בצל. מתכונים מקוריים.
מקור לחימום שאריות ולשמירה במקרר: Health Canada - safe internal cooking temperatures, food safety tips for leftovers.
בצל קלוף ללילה: נדה יז ע"א.
הרצה: python -I -X utf8 tools/gal99c.py"""
import html, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, FREE, PAGES
from gal99c_text import DATA

P = '/bait/matkonim/'
g.NEW = g.NEW + tuple(P + d['slug'] + '/' for d in DATA)


def table(rows):
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in rows[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in rows[1:]))


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return table(block)


def guests(items, steps):
    w = g.recipe(1, 'תבניות', items, steps)
    assert 'כמה תבניות להכין?' in w
    return w


for d in DATA:
    path = P + d['slug'] + '/'
    assert 95 <= len(d['desc']) <= 155, (path, len(d['desc']))
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*[(u if u.startswith('/') else P + u + '/', t) for u, t in d['links']]))
    g.page(path, d['slug'], 'kelim', d['title'], d['desc'], d['h1'], d['sub'], g.BAIT,
           guests(d['items'], d['steps']), secs, d['faq'] + [FREE], 'recipe')
    s = open(os.path.join(PAGES, path.strip('/'), 'index.html'), encoding='utf-8').read().split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', s.count('<details'))
    assert n >= 920 and s.count('<h2') >= 11 and len(d['faq']) >= 8, path
