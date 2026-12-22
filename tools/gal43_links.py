# -*- coding: utf-8 -*-
"""גל 43: קישורים נכנסים לדפים החדשים מדפי מרכז ודפים קרובים. אפשר להריץ שוב."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import PAGES


def ins(path, anchor, block):
    f = os.path.join(PAGES, path, 'index.html')
    s = open(f, encoding='utf-8').read()
    new = re.findall(r'href="(/[^"]+)"', block)[0]
    if 'href="%s"' % new in s:
        return
    assert anchor in s, (path, anchor)
    s = s.replace(anchor, block + '\n' + anchor, 1)
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


def card(url, title, text):
    return '    <a href="%s"><span class="badge">חדש</span><b>%s</b><span>%s</span></a>' % (url, title, text)


def lim(url, em, title, text):
    return '    <a href="%s"><span class="em" aria-hidden="true">%s</span><b>%s</b><span class="d">%s</span></a>' % (url, em, title, text)


def para(url, text):
    return '  <p><a class="gold" href="%s">%s</a></p>' % (url, text)


for url, t, d in [('/kelim/cheshbon/luach-loazi/', '🗓️ לוח שנה לועזי', 'לוח חודשי עם תאריך עברי, להדפסה.'),
                  ('/kelim/cheshbon/shaon-kayitz-choref/', '🕑 שעון קיץ וחורף', 'מתי מחליפים את השעון.')]:
    ins('kelim/cheshbon', '    <a href="/kelim/cheshbon/misparim-lemilim/">', card(url, t, d))
ins('kelim/rechev', '<a href="/kelim/rechev/bdikat-tav-nache/">', card('/kelim/rechev/bdika-lefi-mispar/', '🚗 בדיקת רכב לפי מספר', 'דגם, שנה וטסט ממאגר משרד התחבורה.').strip())
ins('kodesh/brachot', '  <p><a class="gold" href="/kodesh/brachot/bat-mitzva/">', para('/kodesh/brachot/hatzlacha/', 'ברכה להצלחה למבחן, לעבודה ולדרך חדשה ←'))
for url, em, t, d in [('/limudim/kefel-mekutzar/', '✖️', 'נוסחאות הכפל המקוצר', 'כל הנוסחאות עם מחשבון ותרגילים.'),
                      ('/limudim/distance/', '📏', 'נוסחת דיסטנס', 'מרחק ואמצע קטע עם דרך פתרון.'),
                      ('/limudim/nuschaot-fizika/', '⚙️', 'נוסחאות פיזיקה', 'לפי נושאים, עם מחשבון קינמטיקה.'),
                      ('/limudim/nuschaot-trigo/', '📐', 'נוסחאות טריגו', 'זהויות, משפט הסינוסים ופתרון משולש.')]:
    ins('limudim', '    <a href="/limudim/gemara/">', lim(url, em, t, d))
ins('kelim/mishpacha/aruchat-erev', '<!--/seo-txt-->', para('/kelim/mishpacha/aruchat-tzohorayim/', 'גם רעיונות לארוחת צהריים ←'))
ins('kodesh/luach-ivri', '<!--/seo-txt-->', para('/kodesh/rosh-chodesh/', 'מתי ראש חודש הקרוב ←'))
print('ok')
