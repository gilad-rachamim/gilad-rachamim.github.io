# -*- coding: utf-8 -*-
"""גל 101h: ניקוי בבית (ספות, מזגנים, שטיחים, חלונות). מקורות בראש gal101h_text.py.
הרצה: python -I -X utf8 tools/gal101h.py   (assets/gal101h.js; עיצוב: gal73h.css + gal94b.css)"""
import difflib, html, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, checks, FREE, PAGES, STATUS

from gal101h_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)
BAIT = [('בית', '/bait/')]


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def widget(d):
    label, opts = d['pick']
    sel = ('<label class="g73-l" for="h101">%s</label><select id="h101" class="g73-in" data-h101>%s</select>'
           % (label, ''.join('<option value="%s">%s</option>' % (v, n) for v, n, _ in opts)))
    out = ''.join('<div class="g94-out" data-h101-show="%s"%s><p class="g94-big">%s</p><p>%s</p></div>'
                  % (v, '' if i == 0 else ' hidden', n, t) for i, (v, n, t) in enumerate(opts))
    return (sel + '<div aria-live="polite">' + out + '</div><h2 class="g73-h">רשימה לסימון</h2>'
            + checks(d['checks']) + STATUS)


texts = {}
for d in DATA:
    path = d['path']
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, d['tool'], 'kelim', d['title'], d['desc'], d['h1'], d['sub'], BAIT, widget(d), secs, d['faq'] + [FREE], 'check')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal101h.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
    main = s.split('-->', 1)[1]
    words = html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', main, flags=re.S)).split()
    texts[path] = words
    n2 = main.count('<h2')
    print(path, 'words', len(words), 'h2', n2, 'faq', main.count('<details'), 'title', len(d['title']), 'desc', len(d['desc']))
    assert len(words) >= 920 and n2 >= 11 and main.count('<details') >= 8 and 130 <= len(d['desc']) <= 155, path

ps = list(texts)
for i, x in enumerate(ps):
    for y in ps[i + 1:]:
        sx = {tuple(texts[x][k:k + 5]) for k in range(len(texts[x]) - 4)}
        sy = {tuple(texts[y][k:k + 5]) for k in range(len(texts[y]) - 4)}
        print('sim', x, y, round(len(sx & sy) / min(len(sx), len(sy)), 3))
