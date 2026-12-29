# -*- coding: utf-8 -*-
"""גל 84: שמונה מתכונים.
הרצה: python -I -X utf8 tools/gal84_a.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal77_a as t
g = t.g
from gal73h_a import PAGES
from gal84_r1 import SUSHI, TOFU, SOUF, KUBBE, sushi, tofu, souffle, kubbeh
from gal84_r2 import VAN, EGG, PEA, BURG, vanil, egg, pea, burger

g.NEW = g.NEW + (SUSHI, TOFU, SOUF, KUBBE, VAN, EGG, PEA, BURG)
g.EXTRA.clear()
from gal84_text import EXTRA as E84
g.EXTRA.update(E84)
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
    for fn in (sushi, tofu, souffle, kubbeh, vanil, egg, pea, burger):
        fn(t, more)
    link_from('bait/index.html', 'ולמטבח ולניירת: ',
              ((SUSHI, 'מתכון לסושי'), (TOFU, 'מתכון לטופו'), (SOUF, 'מתכון לסופלה'), (KUBBE, 'מתכון לקובה'),
               (VAN, 'מתכון לעוגת וניל'), (EGG, 'מתכון לסלט ביצים'), (PEA, 'מתכון למרק אפונה'), (BURG, 'מתכון להמבורגר')))
