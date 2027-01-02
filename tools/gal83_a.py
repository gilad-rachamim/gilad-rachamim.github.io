# -*- coding: utf-8 -*-
"""גל 83: שבעה מתכונים וטופס 161.
הרצה: python -I -X utf8 tools/gal83_a.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal77_a as t
g = t.g
from gal73h_a import PAGES
from gal83_r1 import CHIPS, BALLS, SALM, BISK, chips, balls, salmon, biscuit
from gal83_r2 import PARG, HAMIN, ASADO, pargit, hamin, asado
from gal83_161 import tofes, T161
from gal83_text import EXTRA

RECIPES = (CHIPS, BALLS, SALM, BISK, PARG, HAMIN, ASADO)
g.NEW = g.NEW + RECIPES + (T161,)
g.EXTRA.clear()
g.EXTRA.update(EXTRA)
from gal83_text2 import MORE
for k, v in MORE.items():
    g.EXTRA[k] = g.EXTRA[k] + v
from gal83_text3 import MORE3
for k, v in MORE3.items():
    g.EXTRA[k] = g.EXTRA[k] + v
BR = '/kodesh/brachot/ma-mevarchim/'


def more(*x):
    return t.links(*x, (BR, 'מה מברכים'), ('/bait/', 'כלים לבית'))


def link_from(rel, before, items):
    f = os.path.join(PAGES, rel)
    s = open(f, encoding='utf-8').read()
    assert before in s, (rel, before)
    add = ''.join('<a class="gold" href="%s">%s</a>, ' % x for x in items if 'href="%s"' % x[0] not in s)
    open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(before, before + add, 1))


def kesef_card():
    f = os.path.join(PAGES, 'kesef/index.html')
    s = open(f, encoding='utf-8').read()
    if 'href="%s"' % T161 in s:
        return
    before = '    <a href="/kesef/tofes-101/"'
    assert before in s
    card = '    <a href="%s"><span class="em" aria-hidden="true">🆕</span><b>טופס 161</b><span class="d">פרישה מעבודה: מה לבחור וכמה פטור ממס.</span></a>\n' % T161
    open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(before, card + before, 1))


if __name__ == '__main__':
    for fn in (chips, balls, salmon, biscuit, pargit, hamin, asado):
        fn(t, more)
    tofes()
    kesef_card()
    link_from('bait/index.html', 'ולמטבח ולניירת: ',
              ((CHIPS, "מתכון לעוגיות שוקולד צ'יפס"), (BALLS, 'מתכון לכדורי שוקולד'), (SALM, 'מתכון לסלמון בתנור'), (BISK, 'מתכון לעוגת ביסקוויטים'),
               (PARG, 'מתכון לפרגיות'), (HAMIN, 'מתכון לחמין'), (ASADO, 'מתכון לאסאדו')))
