# -*- coding: utf-8 -*-
"""גל 85: שבעה מתכונים.
הרצה: python -I -X utf8 tools/gal85_a.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal77_a as t
g = t.g
from gal73h_a import PAGES
from gal85_r1 import GNO, CAE, CRE, BCH, gnocchi, caesar, cream, bchusha
from gal85_r2 import PAS, ONI, PEP, pashtida, onion, peppers

g.NEW = g.NEW + (GNO, CAE, CRE, BCH, PAS, ONI, PEP)
g.EXTRA.clear()
from gal85_text import EXTRA as E85
g.EXTRA.update(E85)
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
    for fn in (gnocchi, caesar, cream, bchusha, pashtida, onion, peppers):
        fn(t, more)
    link_from('bait/index.html', 'ולמטבח ולניירת: ',
              ((GNO, 'מתכון לניוקי'), (CAE, 'מתכון לסלט קיסר'), (CRE, 'מתכון לקצפת'), (BCH, 'מתכון לעוגה בחושה'),
               (PAS, 'מתכון לפשטידה'), (ONI, 'מתכון למרק בצל'), (PEP, 'מתכון לפלפל ממולא')))
