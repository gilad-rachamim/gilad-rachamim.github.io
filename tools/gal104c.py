# -*- coding: utf-8 -*-
"""גל 104ג: תסמינים של שפעת ושל קורונה, כאבי אוזניים, כאבי חניכיים, שינה על הבטן. מקורות בראש gal104c_text.py.
הרצה: python -I -X utf8 tools/gal104c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal104c_text import DATA, NOTE

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. הסימונים נשארים בדפדפן שלכם ולא נשלחים לאף אחד.')
NEW = tuple(d['path'] for d in DATA)


def a(path, label):
    assert path in NEW or os.path.exists(os.path.join(PAGES, path.strip('/'), 'index.html')), path
    return '<a class="gold" href="%s">%s</a>' % (path, label)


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
    out = '<p><b>מה קורה אצלכם?</b> סמנו את כל מה שמתאים.</p><ul class="g104c-checks">'
    out += ''.join('<li><label><input type="checkbox" data-level="%s"> <span>%s</span></label></li>' % it for it in d['items'])
    out += '</ul><p class="g104c-out" data-out aria-live="polite" data-lv="0">%s</p>' % d['msg']['0']
    out += '<div class="g104c-row"><button type="button" data-reset>נקו סימונים</button></div>'
    out += '<p class="g104c-note">%s</p><p class="g104c-note">%s</p>' % (d['example'], NOTE)
    return out + '<script type="application/json" data-json>%s</script>' % json.dumps(d['msg'], ensure_ascii=False).replace('</', '<\\/')


for d in DATA:
    path = d['path']
    faq = d['faq'] + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": d['tool'], "title": d['title'], "description": d['desc'],
            "og_title": d['title'], "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal104c.css">' + ld(faq),
            "foot": '<script src="/assets/gal104c.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g104c" data-g104c>\n%s\n</section>\n\n' % widget(d)
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, blocks in d['secs']:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in blocks))
    out += '<h2>עוד כלים שיעזרו לכם</h2>\n  %s\n' % p(' · '.join(a(u, t) for u, t in d['links']))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    folder = os.path.join(PAGES, path.strip('/'))
    os.makedirs(folder, exist_ok=True)
    open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    total = len(d['desc']) + 43
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', s.count('<details'), 'title', len(d['title']), 'desc~', total)
    if not (n >= 900 and s.count('<h2') >= 11 and s.count('<details') >= 8 and len(d['title']) <= 60 and 130 <= total <= 155):
        print('  FAIL', path)
