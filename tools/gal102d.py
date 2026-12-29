# -*- coding: utf-8 -*-
"""גל 102, קבוצה d: גאומטריה לכיתות ג–ו, אנגלית לכיתה ח, צוואה הדדית.
הרצה: python -I -X utf8 tools/gal102d.py   (assets/gal102d.js|css; טקסטים ומקורות: gal102d_text.py)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, links, FREE, PAGES

GEO, ENG, WILL = '/limudim/geometria-kitot/', '/limudim/anglit/kita-chet/', '/bait/mismachim/tzavaa-hadadit/'
g.NEW = g.NEW + (GEO, ENG, WILL)
from gal102d_text import GEOMETRY, ENGLISH, WILLPAGE  # אחרי NEW

esc = lambda s: html.escape(s, quote=True)


def svg(kind):
    """שרטוטים מקוריים קטנים."""
    o = '<svg class="g102-fig" viewBox="0 0 200 120" role="img" aria-label="%s" fill="none" stroke="currentColor" stroke-width="3">'
    t = lambda x, y, s: '<text x="%d" y="%d" fill="currentColor" stroke="none" font-size="14" text-anchor="middle" direction="ltr">%s</text>' % (x, y, s)
    if kind == 'angle':
        return o % 'זווית ישרה' + '<path d="M40 20 V95 H160"/><path d="M40 75 H60 V95"/></svg>'
    if kind == 'rect':
        return o % 'מלבן באורך 8 וברוחב 5' + '<rect x="30" y="20" width="130" height="75"/>' + t(95, 114, '8') + t(175, 62, '5') + '</svg>'
    if kind == 'tri':
        return o % 'משולש עם בסיס 10 וגובה 6' + '<path d="M20 95 H180 L75 15 Z"/><path d="M75 15 V95" stroke-dasharray="5 4"/>' + t(100, 114, '10') + t(92, 62, '6') + '</svg>'
    if kind == 'par':
        return o % 'מקבילית עם בסיס 9 וגובה 4' + '<path d="M20 95 H140 L180 25 H60 Z"/><path d="M60 25 V95" stroke-dasharray="5 4"/>' + t(80, 114, '9') + t(75, 65, '4') + '</svg>'
    if kind == 'circle':
        return o % 'מעגל עם רדיוס 5' + '<circle cx="100" cy="60" r="50"/><path d="M100 60 H150"/>' + t(125, 52, '5') + '</svg>'
    if kind == 'box':
        return o % 'תיבה במידות 6 על 4 על 3' + '<path d="M30 40 H130 V100 H30 Z M30 40 L65 15 H165 L130 40 M165 15 V75 L130 100"/>' + t(80, 117, '6') + t(160, 100, '4') + t(16, 74, '3') + '</svg>'
    return ''


def question(n, q, en, uid):
    """q: dict(q, a, why, [opts], [fig], [unit])"""
    cls = ' g102-en' if en else ''
    if 'opts' in q:
        assert q['a'] in q['opts'], q
        ctl = ''.join('<label class="g102-opt%s"><input type="radio" name="%s-%d" value="%s"> <span>%s</span></label>' % (cls, uid, n, esc(o), esc(o)) for o in q['opts'])
    else:
        ctl = '<input class="g73-in" data-g102-in aria-label="התשובה לשאלה %d" %s autocomplete="off">' % (n, 'dir="ltr"' if en else 'inputmode="decimal" dir="ltr"')
        if q.get('unit'):
            ctl += ' <span>%s</span>' % q['unit']
    return ('<li class="g102-q" data-a="%s" data-why="%s"><p class="g102-qt%s">%s</p>%s<div class="g102-row">%s %s</div><span class="g102-line"></span><p class="g102-fb" aria-live="polite"></p></li>'
            % (esc(q['a']), esc(q['why']), cls, esc(q['q']), svg(q.get('fig')), ctl, btn('data-g102-check', 'בדקו', True)))


def practice(sets, en=False):
    out = '<div class="g102-ctl" role="group" aria-label="בחירת נושא">' + ''.join(
        btn('data-g102-tab="g102-s%d" aria-pressed="false"' % i, s['tab']) for i, s in enumerate(sets)) + '</div>'
    for i, s in enumerate(sets):
        read = '<div class="g102-read g102-en">%s</div>' % ''.join('<p>%s</p>' % esc(x) for x in s['read']) if s.get('read') else ''
        out += ('<div class="g102-set" id="g102-s%d"><h3>%s</h3><p>%s</p>%s<ol>%s</ol><p class="g102-score g73-status" aria-live="polite"></p>'
                '<div class="g73-btns">%s%s</div></div>') % (
            i, s['title'], s['intro'], read,
            ''.join(question(n + 1, q, en, 's%d' % i) for n, q in enumerate(s['qs'])),
            btn('data-g102-print', 'הדפיסו את הדף'), btn('data-g102-reset', 'נקו ונסו שוב'))
    return '<div data-g102d>' + out + '</div>'


def docbox(d):
    return ('<div data-g102d><h2 class="g73-h">%s</h2><p><strong>%s</strong></p><pre class="g73-doc" data-g102-doc>%s</pre>'
            '<div class="g73-btns">%s%s</div><p class="g73-status" data-g102-msg aria-live="polite"></p></div>') % (
        d['doch'], d['warn'], esc(d['doc']), btn('data-g102-copy', 'העתיקו את הנוסח', True), btn('data-g102-print', 'הדפסה'))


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
    g.page(path, tool, site, d['title'], d['desc'], d['h1'], d['sub'], crumbs, widget, secs, d['faq'] + [FREE], 'gal102d')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal102d.css">')
    meta['foot'] = '<script src="/assets/gal102d.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<svg.*?</svg>|<[^>]+>', ' ', rest, flags=re.S)).split())
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), d['desc'].find('מיזם חסד'), 'title', len(d['title']))
    assert n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= d['desc'].find('מיזם חסד') <= 110


build(GEO, 'geometria-kitot', 'limudim', GEOMETRY, [('לימודים', '/limudim/')], practice(GEOMETRY['sets']))
build(ENG, 'anglit-kita-chet', 'limudim', ENGLISH, [('לימודים', '/limudim/')], practice(ENGLISH['sets'], en=True))
build(WILL, 'tzavaa-hadadit', 'kelim', WILLPAGE, [('בית', '/bait/'), ('מסמכים', '/bait/mismachim/')], docbox(WILLPAGE))
