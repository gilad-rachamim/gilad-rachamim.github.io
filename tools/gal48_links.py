# -*- coding: utf-8 -*-
"""גל 48: קישורים נכנסים לדפים החדשים מדפי מרכז. אפשר להריץ שוב."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import PAGES


def ins(path, anchor, block, url):
    f = os.path.join(PAGES, path, 'index.html')
    s = open(f, encoding='utf-8').read()
    if 'href="%s"' % url in s:
        return
    assert anchor in s, (path, anchor)
    s = s.replace(anchor, block + '\n' + anchor, 1)
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


T = [('hatzlacha-mivchan', 'תפילה להצלחה במבחן'), ('hatzlacha', 'תפילה להצלחה'), ('refua-shlema', 'תפילה לרפואה שלמה'),
     ('parnasa', 'תפילה לפרנסה'), ('shalom-bayit', 'תפילה לשלום בית'), ('yeladim', 'תפילה על הילדים'), ('zivug', 'תפילה לזיווג')]
for u, t in T:
    ins('kodesh/brachot', '<section class="grp" id="chatuna"', '  <p><a class="gold" href="/kodesh/tefilot/%s/">%s ←</a></p>' % (u, t), '/kodesh/tefilot/%s/' % u)
    ins('kodesh', '  <h2 id="seo-faq-h">', '  <p><a class="gold" href="/kodesh/tefilot/%s/">%s</a></p>' % (u, t), '/kodesh/tefilot/%s/' % u)
ins('kodesh/brachot', '<section class="grp" id="chatuna"', '  <p><a class="gold" href="/kodesh/brachot/keshet/">ברכה על הקשת ←</a></p>', '/kodesh/brachot/keshet/')
ins('kelim/tochen', '    <a href="/kelim/tochen/mishpatim-lachayim/">',
    '    <a href="/kelim/tochen/galgal-tzvaim/"><span class="badge">חדש</span><b>גלגל הצבעים</b><span>צבעים משלימים, התאמות וקוד לכל צבע.</span></a>',
    '/kelim/tochen/galgal-tzvaim/')

f = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'discover', 'topics.json')
s = open(f, encoding='utf-8').read()
if '/kodesh/tefilot/' not in s:
    a = '"/kodesh/arvit/",'
    assert a in s
    s = s.replace(a, '"/kodesh/tefilot/",\n    ' + a, 1)
    json.loads(s)
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
print('ok')
