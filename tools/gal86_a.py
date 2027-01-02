# -*- coding: utf-8 -*-
"""גל 86: מרקים, עוגיות, לחמניות, טרינום, חידות לילדים.
הרצה: python -I -X utf8 tools/gal86_a.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal77_a as t
g = t.g
from gal73h_a import PAGES
from gal86_r1 import AGV, SEL, HAR, tomato, beet, harira
from gal86_r2 import AMS, CHE, LAC, amsterdam, butter, rolls
from gal86_r3 import TRI, trinom
from gal86_r4 import APL, apple

g.NEW = g.NEW + (AGV, SEL, HAR, AMS, CHE, LAC, TRI, APL)
g.EXTRA.clear()
from gal86_text import EXTRA as E86
g.EXTRA.update(E86)
BR = '/kodesh/brachot/ma-mevarchim/'


def more(*x):
    return t.links(*x, (BR, 'מה מברכים'), ('/bait/', 'כלים לבית'))


def link_from(rel, before, items):
    f = os.path.join(PAGES, rel)
    s = open(f, encoding='utf-8').read()
    assert before in s, (rel, before)
    add = ''.join('<a class="gold" href="%s">%s</a>, ' % x for x in items if 'href="%s"' % x[0] not in s)
    open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(before, before + add, 1))


if __name__ == '__main__':
    for fn in (tomato, beet, harira, amsterdam, butter, rolls, apple):
        fn(t, more)
    trinom(t)
    link_from('bait/index.html', 'ולמטבח ולניירת: ',
              ((AGV, 'מתכון למרק עגבניות'), (SEL, 'מתכון למרק קובה סלק'), (HAR, 'מתכון למרק חרירה'),
               (AMS, 'מתכון לעוגיות אמסטרדם'), (CHE, 'מתכון לעוגיות חמאה'), (LAC, 'מתכון ללחמניות'), (APL, 'מתכון לעוגת תפוחים')))
    f = os.path.join(PAGES, 'limudim/index.html')
    s = open(f, encoding='utf-8').read()
    a = '    <a href="/limudim/pirouk-gormim/">'
    assert a in s
    if 'href="%s"' % TRI not in s:
        card = '    <a href="%s"><span class="em" aria-hidden="true">✳️</span><b>מחשבון טרינום</b><span class="d">פירוק עם דרך מלאה ותרגול.</span></a>\n' % TRI
        open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(a, card + a, 1))
