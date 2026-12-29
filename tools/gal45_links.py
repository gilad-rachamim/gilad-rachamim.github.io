# -*- coding: utf-8 -*-
"""גל 45: קישורים נכנסים לדפים החדשים מדפי מרכז ודפים קרובים. אפשר להריץ שוב."""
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


for url, em, t, d in [('/limudim/targilim-bacheshbon/', '➕', 'תרגילים בחשבון', 'דפי תרגילים לכיתות א עד ו, להדפסה.'),
                      ('/limudim/elektroshliliyut/', '⚗️', 'טבלת אלקטרושליליות', 'ערכי פאולינג וסוג הקשר.'),
                      ('/limudim/shetach-dalton/', '🪁', 'שטח דלתון', 'מחשבון עם שרטוט.')]:
    ins('limudim', '    <a href="/limudim/gemara/">', lim(url, em, t, d))
for url, em, t, d in [('/kesef/mas-hagralot/', '🎟️', 'מחשבון מס לוטו', 'כמה מס על זכייה וכמה נשאר.'),
                      ('/kesef/gil-prisha/', '🧓', 'מחשבון גיל פרישה', 'תאריך הפרישה לפי תאריך לידה.')]:
    ins('kesef', '    <a href="/kesef/dmey-havraa/">', lim(url, em, t, d))
for url, t, d in [('/kelim/chashiva/mischakim-yeladim/', '🎈 משחקים לילדים', 'שישה משחקונים קצרים, בלי פרסומות.'),
                  ('/kelim/chashiva/reayonot-letziur/', '🎨 רעיונות לציורים', 'מגרילים רעיון ומתחילים לצייר.')]:
    ins('kelim/chashiva', '    <a href="/kelim/chashiva/mivchan-iq/">', card(url, t, d))
ins('kodesh/brachot', '  <p><a class="gold" href="/kodesh/brachot/chatuna/">', para('/kodesh/brachot/yom-nisuin/', 'ברכות ליום נישואין ←'))
ins('kodesh/shabat', '<!--/seo-txt-->', para('/kodesh/brachot/nerot-shabat/', 'ברכה להדלקת נרות שבת ←'))
ins('kelim/mishpacha/aruchat-erev', '<!--/seo-txt-->', para('/kelim/mishpacha/aruchat-boker/', 'גם רעיונות לארוחת בוקר ←'))
print('ok')
