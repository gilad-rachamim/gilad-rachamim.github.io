# -*- coding: utf-8 -*-
"""גל 47: קישורים נכנסים לדפים החדשים מדפי מרכז. אפשר להריץ שוב."""
import os, sys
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


def para(path, anchor, url, text):
    ins(path, anchor, '  <p><a class="gold" href="%s">%s</a></p>' % (url, text), url)


def after(path, head, url, text):
    f = os.path.join(PAGES, path, 'index.html')
    s = open(f, encoding='utf-8').read()
    if 'href="%s"' % url in s:
        return
    assert head in s, (path, head)
    s = s.replace(head, head + '\n  <p><a class="gold" href="%s">%s</a></p>' % (url, text), 1)
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


B = 'kodesh/brachot'
after(B, '<h2 id="leidatben-h">ללידת בן</h2>', '/kodesh/brachot/huledet-ben/', 'עוד ברכות להולדת בן, עם מחולל ברכה אישית')
for u, t in [('shana-tova', 'ברכה לשנה טובה'), ('hachlama-mehira', 'ברכות להחלמה מהירה'),
             ('mora', 'ברכה למורה'), ('erusin', 'ברכה לאירוסין')]:
    para(B, '<section class="grp" id="chatuna"', '/kodesh/brachot/%s/' % u, t + ' ←')
ins('kelim/kesharim', '    <a href="/kelim/kesharim/sidur/">',
    '    <a href="/kelim/kesharim/nichum-avelim/"><span class="badge">חדש</span><b>ניחום אבלים: מה כותבים</b><span>נוסחים עדינים להודעה, עם העתקה ושליחה.</span></a>',
    '/kelim/kesharim/nichum-avelim/')
for u, t in [('gafrurim', 'חידות גפרורים: משחק אינטראקטיבי'), ('betziyurim', 'חידות בציורים עם תשובות')]:
    para('kelim/chashiva/chidot', '  <h2>איך להפוך חידות למשחק</h2>', '/kelim/chashiva/chidot/%s/' % u, t)
ins('limudim', '    <a href="/limudim/kefel-mekutzar/">',
    '    <a href="/limudim/hafachim/"><span class="em" aria-hidden="true">↔️</span><b>הפכים</b><span class="d">מוצאים הפך של מילה ומשחקים בזוגות.</span></a>',
    '/limudim/hafachim/')
ins('bait', '    <a href="/bait/toranut/">',
    '    <a href="/kelim/mishpacha/beitza-kasha/"><span class="em" aria-hidden="true">🥚</span><b>כמה זמן מבשלים ביצה קשה</b><span class="d">טיימר לביצה רכה, בינונית או קשה.</span></a>',
    '/kelim/mishpacha/beitza-kasha/')
print('ok')
