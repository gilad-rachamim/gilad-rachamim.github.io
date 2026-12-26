# -*- coding: utf-8 -*-
"""גל 101, קבוצה g: חמישה מחוללי רעיונות למתנה תחת /bait/matana/.
הרצה: python -I -X utf8 tools/gal101g.py   (assets/gal101g.js; עיצוב: gal73h.css + gal94b.css)"""
import json, os, re, sys, html

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, links, FREE, PAGES
from gal101g_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)
BUDGETS = [('0', 'כל תקציב'), ('1', 'עד 100 ₪'), ('2', '100 עד 300 ₪'), ('3', 'מעל 300 ₪')]
SHOW = 6
END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה (שורה ראשונה = כותרות)."""
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def select(name, label, opts):
    return ('<label class="g73-l" for="g101g-%s">%s</label><select id="g101g-%s" class="g73-in" data-g101g="%s">%s</select>'
            % (name, label, name, name, ''.join('<option value="%s">%s</option>' % o for o in opts)))


def widget(d):
    for key, name in d['groups']:
        for b in '123':
            n = sum(1 for _, gr, bb in d['ideas'] if key in gr and str(bb) == b)
            assert n >= 1, (d['path'], name, b)
    first = d['groups'][0][0]
    start = [t for t, gr, _ in d['ideas'] if first in gr][:SHOW]
    data = json.dumps(d['ideas'], ensure_ascii=False).replace('<', '\\u003c')
    return ('<h2 class="g73-h">מחולל הרעיונות</h2>' + select('who', d['label'], d['groups']) + select('bud', 'תקציב', BUDGETS)
            + '<div class="g94-out" data-g101g-out aria-live="polite"><ul>%s</ul></div>' % ''.join('<li>%s</li>' % esc(t) for t in start)
            + '<div class="g73-btns">' + btn('data-g101g-more', 'עוד רעיונות', True) + btn('data-g101g-copy', 'העתקה') + '</div>'
            + '<p class="g73-status" data-g101g-msg aria-live="polite"></p>'
            + '<script type="application/json" data-g101g-json>%s</script>' % data)


for d in DATA:
    path = d['path']
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיעזרו', links(*d['links'])))
    assert len(d['desc']) <= 100, (path, len(d['desc']))
    g.page(path, d['tool'], 'bait', d['title'], d['desc'] + END, d['h1'], d['sub'],
           [('בית', '/kelim/'), ('מתנות', '/bait/matana/')],
           '<div data-g101g-tool>%s</div>' % widget(d), secs, d['faq'] + [FREE], 'gal101g')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    x = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert x in s
    s = s.replace(x, x + '<script src=\\"/assets/gal101g.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
    t = s.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', t, flags=re.S)).split())
    print(path, 'words', n, 'h2', t.count('<h2'), 'faq', t.count('<details'))
    if not n >= 930: print("SHORT", path, n)
    assert t.count('<h2') >= 11 and len(d['faq']) + 1 >= 8, path
