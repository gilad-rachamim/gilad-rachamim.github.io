# -*- coding: utf-8 -*-
"""גל 103, קבוצה a: אנגלית לכיתה ז, אנגלית לכיתה ג, דף עבודה לגן חובה.
הרצה: python -I -X utf8 tools/gal103a.py   (טקסטים ומקורות: gal103a_text.py; assets/gal103a.js|css,
ומשתמש גם ב-assets/gal102d.js|css לבדיקת התרגילים)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, links, FREE, PAGES

Z, G, GAN_P = '/limudim/anglit/kita-zayin/', '/limudim/anglit/kita-gimel/', '/limudim/dapim/gan-chova/'
g.NEW = g.NEW + (Z, G, GAN_P)
from gal103a_text import ZAYIN, GIMEL, GAN  # אחרי NEW

esc = lambda s: html.escape(s, quote=True)


def say(t):
    return ('<button type="button" class="g73-b g103-say" data-g103-say="%s" aria-label="השמעה: %s">🔊 השמעה</button>' % (esc(t), esc(t))) if t else ''


def question(n, q, uid):
    en = lambda s: ' g102-en' if not re.search('[א-ת]', s) else ''
    if 'opts' in q:
        assert q['a'] in q['opts'], q
        ctl = ''.join('<label class="g102-opt%s"><input type="radio" name="%s-%d" value="%s"> <span>%s</span></label>'
                      % (en(o), uid, n, esc(o), esc(o)) for o in q['opts'])
    else:
        ctl = '<input class="g73-in" data-g102-in aria-label="התשובה לשאלה %d" dir="ltr" autocomplete="off" autocapitalize="off">' % n
    return ('<li class="g102-q" data-a="%s" data-why="%s"><p class="g102-qt%s">%s</p>%s<div class="g102-row">%s %s</div><span class="g102-line"></span><p class="g102-fb" aria-live="polite"></p></li>'
            % (esc(q['a']), esc(q['why']), en(q['q']), esc(q['q']), say(q.get('say')), ctl, btn('data-g102-check', 'בדקו', True)))


def practice(sets):
    out = '<div class="g102-ctl" role="group" aria-label="בחירת נושא">' + ''.join(
        btn('data-g102-tab="g102-s%d" aria-pressed="false"' % i, s['tab']) for i, s in enumerate(sets)) + '</div>'
    for i, s in enumerate(sets):
        read = ''
        if s.get('read'):
            read = '<div class="g102-read g102-en">%s</div>%s' % (''.join('<p>%s</p>' % esc(x) for x in s['read']), say(' '.join(s['read'])))
        out += ('<div class="g102-set" id="g102-s%d"><h3>%s</h3><p>%s</p>%s<ol>%s</ol><p class="g102-score g73-status" aria-live="polite"></p>'
                '<div class="g73-btns">%s%s</div></div>') % (
            i, s['title'], s['intro'], read,
            ''.join(question(n + 1, q, 's%d' % i) for n, q in enumerate(s['qs'])),
            btn('data-g102-print', 'הדפיסו את הדף'), btn('data-g102-reset', 'נקו ונסו שוב'))
    return '<div data-g102d>' + out + '</div>'


def sel(attr, label, opts):
    return '<label class="g73-l">%s<select class="g73-in" %s>%s</select></label>' % (
        label, attr, ''.join('<option value="%s">%s</option>' % o for o in opts))


def gan_widget():
    types = [('lines', 'קווים לעיפרון'), ('count', 'ספירה'), ('digits', 'ספרות'), ('letters', 'אותיות ושם'),
             ('shapes', 'צורות'), ('pairs', 'זוגות'), ('pattern', 'דגם'), ('more', 'יותר ופחות')]
    return ('<div data-g103gan><div class="g103-ctl">' + sel('data-type', 'איזה דף', types)
            + sel('data-level', 'רמה', [('1', 'קלה'), ('2', 'מאתגרת')])
            + '<label class="g73-l">שם הילד (לא חובה)<input class="g73-in" data-name maxlength="14" autocomplete="off"></label></div>'
            + '<div class="g73-btns">' + btn('data-new', 'דף חדש', True) + btn('data-print', 'הדפסה') + '</div>'
            + '<div class="g103-sheet" data-sheet></div><noscript><p>ליצירת הדף צריך להפעיל JavaScript בדפדפן.</p></noscript></div>')


def body(block):
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<div style="overflow-x:auto"><table class="g36-table"><tr>%s</tr>%s</table></div>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, d, widget, scripts, css):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*d['links']))
    g.page(path, tool, 'limudim', d['title'], d['desc'], d['h1'], d['sub'], [('לימודים', '/limudim/')], widget, secs, d['faq'] + [FREE], 'gal103a')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal36.css">'
                                        + ''.join('<link rel="stylesheet" href="/assets/%s">' % c for c in css))
    meta['foot'] = ''.join('<script src="/assets/%s" defer></script>' % c for c in scripts)
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    nt = len(html.unescape(re.sub(r'<[^>]+>', ' ', rest.split('<!--seo-txt-->', 1)[1])).split())
    print(path, 'words', n, 'text', nt, 'h2', rest.count('<h2'), 'faq', rest.count('<details'), 'desc', len(d['desc']), d['desc'].find('מיזם חסד'), 'title', len(d['title']))
    assert n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= d['desc'].find('מיזם חסד') <= 110


P = (['gal102d.js', 'gal103a.js'], ['gal102d.css', 'gal103a.css'])
build(Z, 'anglit-kita-zayin', ZAYIN, practice(ZAYIN['sets']), *P)
build(G, 'anglit-kita-gimel', GIMEL, practice(GIMEL['sets']), *P)
build(GAN_P, 'dapim-gan-chova', GAN, gan_widget(), ['gal103a.js'], ['gal103a.css'])
