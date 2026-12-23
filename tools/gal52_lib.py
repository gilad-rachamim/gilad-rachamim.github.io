# -*- coding: utf-8 -*-
"""גל 52: תבנית משותפת לדפי הגל. כל קבוצת דפים בקובץ tools/gal52_{a,b,c}.py משלה."""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import p, faq_html, ld, CHESED, PAGES, add_link
from gal36_pages import ul, table


def a(path, label):
    return '<a class="gold" href="%s">%s</a>' % (path, label)


def links(*items):
    return p(' · '.join(a(x, y) for x, y in items))


def page(path, tool, title, desc, h1, sub, crumbs, js, kind, widget, secs, faq):
    """js: 'a' / 'b' / 'c' - טוען /assets/gal52<js>.js. kind: ערך data-g52 של המקטע שבו הכלי."""
    assert 95 <= len(desc) <= 120, (path, len(desc))  # build.py מוסיף את שורת מיזם החסד
    first = re.split(r'(?<=[.?!])\s', desc)
    assert len(first) >= 2 and len(first[0]) <= 85, (path, 'משפט ראשון עד 85 ואחריו משפט שני', desc)
    assert len(title) <= 62, (path, len(title))
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal52.css">' + ld(faq),
            "foot": '<script src="/assets/gal52%s.js" defer></script>' % js}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g52"%s>\n<div class="g52-card">%s</div>\n</section>\n\n' % ('' if 'data-g52="%s"' % kind in widget else ' data-g52="%s"' % kind, widget)
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, body in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, body)
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    text = re.sub(r'<!--.*?-->|<[^>]+>', ' ', out.split('<!--seo-txt-->', 1)[1])
    print('wrote', path, len(text.split()), 'words', len(secs) + 1, 'h2', len(faq), 'faq', len(desc), 'desc', len(title), 'title')
