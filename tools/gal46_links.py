# -*- coding: utf-8 -*-
"""גל 46: קישורים נכנסים לדפים החדשים מדפי מרכז ודפים קרובים. אפשר להריץ שוב."""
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
ins('limudim', '    <a href="/limudim/kefel-mekutzar/">', lim('/limudim/psychometri/milim-beanglit/', '🔤', 'מילים באנגלית לפסיכומטרי', 'כרטיסיות ומבחן עם תרגום.'))
ins('limudim/psychometri', '  <h2 id="seo-faq-h">', para('/limudim/psychometri/milim-beanglit/', 'מילים באנגלית לפסיכומטרי: כרטיסיות ומבחן'))
ins('kelim/cheshbon', '    <a href="/kelim/cheshbon/hamara/midot/">', card('/kelim/cheshbon/mandat/', '🗳️ כמה זה מנדט', 'מחשבון מנדטים בשיטת בדר-עופר.'))
for u, t, d in [('/kelim/chashiva/mahjong/', '🀄 משחק מהג ונג', 'מתאימים זוגות אריחים, בלי פרסומות.'),
                ('/kelim/chashiva/chidon-chaverim/', '🤝 חידון חברות', 'כמה החברים מכירים אתכם.')]:
    ins('kelim/chashiva', '    <a href="/kelim/chashiva/mischakim-yeladim/">', card(u, t, d))
ins('kelim/tochen', '    <a href="/kelim/tochen/mikledet-rusit/">', card('/kelim/tochen/mishpatim-lachayim/', 'משפטים לחיים', 'משפט יומי, העתקה ותמונה לשיתוף.'))
ins('kelim/shemot', '    <a href="/kelim/shemot/banim/">', card('/kelim/shemot/koach/', 'שמות עם משמעות של כוח 💪', 'לבנים ולבנות, עם מקור ומשמעות.'))
for page_ in ['kelim/shemot/banim', 'kelim/shemot/banot']:
    f = os.path.join(PAGES, page_, 'index.html')
    s = open(f, encoding='utf-8').read()
    if '/kelim/shemot/koach/' not in s:
        m = re.search(r'\n[ \t]*<h2', s)
        s = s[:m.start()] + '\n' + para('/kelim/shemot/koach/', 'שמות עם משמעות של כוח') + s[m.start():]
        open(f, 'w', encoding='utf-8', newline='\n').write(s)
for h, u, t in [('isha', 'isha', 'עוד ברכות ליום הולדת לאישה, עם מחולל ברכה אישית'),
                ('bat', 'bat', 'עוד ברכות ליום הולדת לבת, עם מחולל ברכה אישית'),
                ('chavera', 'chavera', 'עוד ברכות ליום הולדת לחברה, עם מחולל ברכה אישית')]:
    f = os.path.join(PAGES, 'kodesh/brachot/yom-huledet/index.html')
    s = open(f, encoding='utf-8').read()
    url = '/kodesh/brachot/yom-huledet/%s/' % u
    if url not in s:
        head = re.search(r'<h2 id="%s-h">[^<]*</h2>' % h, s).group(0)
        s = s.replace(head, head + '\n' + para(url, t), 1)
        open(f, 'w', encoding='utf-8', newline='\n').write(s)
ins('kodesh/brachot/chatuna', '  <h2 id="seo-h">', para('/kodesh/brachot/chatuna/ktzara/', 'ברכה לחתונה קצרה: נוסחים קצרים לכרטיס'))
print('ok')
