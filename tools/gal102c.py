# -*- coding: utf-8 -*-
"""גל 102ג: נורות אזהרה ברכב, ניקוי מכונת כביסה, זמן בישול תירס. מקורות בראש gal102c_text.py.
הרצה: python -I -X utf8 tools/gal102c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal102c_text import DATA, LIGHTS, ICONS, LEVELS

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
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
    rows = block
    return '<table class="g36-table"><tr>%s</tr>%s</table>' % (
        ''.join('<th scope="col">%s</th>' % h for h in rows[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in rows[1:]))


def btn(attr, label, pressed=None):
    extra = '' if pressed is None else ' aria-pressed="%s"' % ('true' if pressed else 'false')
    return '<button type="button" %s%s>%s</button>' % (attr, extra, label)


def data_tag(obj):
    return '<script type="application/json" data-json>%s</script>' % json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')


def widget_lights():
    filters = [('all', 'הכול'), ('red', 'אדומות'), ('amber', 'כתומות'), ('green', 'ירוקות'), ('blue', 'כחולות')]
    out = '<p><b>לחצו על הסמל שדומה למה שנדלק אצלכם.</b> אפשר לסנן לפי צבע.</p>'
    out += '<div class="g102c-row">%s</div>' % ''.join(btn('data-filter="%s"' % k, t, k == 'all') for k, t in filters)
    out += ('<div class="g102c-out" data-out aria-live="polite" hidden><h2></h2><span class="g102c-tag" data-tag></span>'
            '<p><b>מה זה אומר:</b> <span data-mean></span></p><p><b>מה עושים:</b> <span data-do></span></p></div>')
    out += '<div class="g102c-grid">'
    data = {}
    for key, color, name, mean, do in LIGHTS:
        out += ('<button type="button" class="c-%s" data-light="%s" aria-pressed="false">'
                '<svg viewBox="0 0 48 48" aria-hidden="true">%s</svg><span>%s</span></button>') % (color, key, ICONS[key], name)
        data[key] = {'n': name, 'c': color, 't': LEVELS[color], 'm': mean, 'd': do}
    return out + '</div>' + data_tag(data)


def widget_checks(steps):
    return ('<p><b>צ\'קליסט לניקוי:</b> מסמנים וי אחרי כל שלב.</p><ul class="g102c-checks">%s</ul>'
            % ''.join('<li><label><input type="checkbox"> <span>%s</span></label></li>' % s for s in steps)
            + '<p class="g102c-status" data-status aria-live="polite"></p><div class="g102c-row">%s</div>' % btn('data-reset', 'התחילו מחדש'))


def widget_timer(methods):
    out = '<p><b>בחרו שיטת בישול</b> ולחצו על התחלה.</p><div class="g102c-row">%s</div>' % ''.join(
        btn('data-min="%s"' % m, '%s · %s דק\'' % (t, m), i == 0) for i, (t, m) in enumerate(methods))
    out += '<p class="g102c-clock" data-clock>%d:00</p>' % methods[0][1]
    out += '<p class="g102c-status" data-status aria-live="polite"></p>'
    return out + '<div class="g102c-row">%s%s%s</div>' % (
        btn('data-go', 'התחילו טיימר'), btn('data-plus', 'עוד דקה'), btn('data-reset', 'איפוס'))


for d in DATA:
    path = d['path']
    kind, arg = d['widget']
    widget = widget_lights() if kind == 'lights' else widget_checks(arg) if kind == 'checks' else widget_timer(arg)
    faq = d['faq'] + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": d['tool'], "title": d['title'], "description": d['desc'],
            "og_title": d['title'], "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal102c.css">' + ld(faq),
            "foot": '<script src="/assets/gal102c.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g102c" data-g102c="%s">\n%s\n</section>\n\n' % (kind, widget)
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
    assert n >= 900 and s.count('<h2') >= 11 and s.count('<details') >= 8, path
    assert len(d['title']) <= 60 and 130 <= total <= 155, path
