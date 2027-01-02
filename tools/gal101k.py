# -*- coding: utf-8 -*-
"""גל 101, קבוצה k: חמישה דפי בריאות תחת /kelim/briut/. מקורות בראש gal101k_text.py.
הרצה: python -I -X utf8 tools/gal101k.py   (בלי JS חדש: רשימת סימון מ-gal73h.js)"""
import html, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, checks, links, FREE, PAGES, STATUS
from gal101k_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)


def table(rows):
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in rows[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in rows[1:]))


def body(block):
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return table(block)


END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
for d in DATA:
    path = d['path']
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיעזרו', links(*d['links'])))
    widget = ('<h2 class="g73-h">%s</h2>' % d['widget_h'] + checks(d['checks']) + STATUS
              + '<div class="g73-btns">' + btn('data-g73-reset', 'ניקוי הסימונים') + btn('data-g73-print', 'הדפסה') + '</div>')
    g.page(path, d['tool'], 'kelim', d['title'], d['desc'] + END, d['h1'], d['sub'],
           [('בית', '/kelim/'), ('בריאות', '/kelim/briut/')], widget, secs, d['faq'] + [FREE], 'check')
    t = open(os.path.join(PAGES, path.strip('/'), 'index.html'), encoding='utf-8').read().split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', t, flags=re.S)).split())
    print(path, 'words', n, 'h2', t.count('<h2'), 'faq', t.count('<details'), 'desc', len(d['desc'] + END), 'title', len(d['title']))
    if not (n >= 900 and t.count('<h2') >= 11 and t.count('<details') >= 8):
        print('SHORT', path)
