# -*- coding: utf-8 -*-
"""ברכה אחרונה לפי מאכל: הברכה בקצרה כאן, התשובה המלאה של הרב שאול עזריאל באתר שלו.
הרצה מקומית בלבד (המאגר ואתר הרב לא בריפו): python -I -X utf8 tools/gen_bracha_acharona.py"""
import glob, html, os, re, sqlite3, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal54_lib import page, p, ul, a

DB = os.path.expanduser('~/OneDrive - Michlelet Orot Israel/Documents/1. סיכומי הלכה ורבנות/11 מנהגי מרוקו/שות הרב שאול עזריאל - מאגר/shut_azriel.db')
CON = sqlite3.connect(DB)
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'

ANCHORS = {}
for f in sorted(glob.glob(SITE + '/t-*.html')):
    for i in re.findall(r'id="q(\d+)"', open(f, encoding='utf-8', errors='replace').read()):
        ANCHORS.setdefault(int(i), os.path.basename(f) + '#q' + i)


def url(i):
    if os.path.exists('%s/shela-%d.html' % (SITE, i)):
        return RAV_URL + 'shela-%d.html' % i
    return RAV_URL + ANCHORS[i] if i in ANCHORS else None


def rec(i):
    q, ans, d = CON.execute('select question, answer, date from qa where id=?', (i,)).fetchone()
    ans = re.sub(r'^\s*(שלום|שלם|היי)[^\n,]{0,25},\s*', '', ans.strip())
    return re.sub(r'\s+', ' ', q or '').strip(), re.sub(r'\s+', ' ', ans).strip(), '.'.join(reversed(d[:10].split('-')))


def link(i, text='לתשובת הרב'):
    u = url(i)
    return a(u, text) if u else ''


def quote(i):
    q, ans, d = rec(i)
    l = link(i, 'לתשובה באתר הרב')
    return ('<blockquote class="g54-card"><p><b>הרב עזריאל:</b> %s</p><p class="g54-note">%s%s</p></blockquote>'
            % (html.escape(ans, quote=False), d, ' · ' + l if l else ''))


NEF, MICH, HAMAZ, ETZ = 'בורא נפשות', 'על המחיה', 'ברכת המזון', 'על העץ (מעין שלוש)'
# (מאכל, ברכה אחרונה, רשומה במאגר שבה הרב פסק)
FOODS = [
    ('אורז', NEF, 29227), ('שניצל', NEF, 25158), ('קינואה', NEF, 41828), ('מלפפונים', NEF, 22576),
    ('משקה אגוזים, קוקוס ותמרים', NEF, 34487),
    ('וופל', MICH, 11353), ('בפלות', MICH, 10610), ('קורנפלקס מדגנים', MICH, 512), ('פסטל', MICH, 9069),
    ('סופגנייה', MICH, 39175), ('ספינג\'', MICH, 20814), ('בורגול', MICH, 27118), ('חיטה של חמין', MICH, 24560),
    ('מצה שרויה', MICH, 25873), ('מצה אחרי פסח', MICH, 40525), ('סמבוסק', MICH, 43076), ('לחמניית מזונות קטנה', MICH, 33394),
    ('אטריות (גם עם אורז, אם אכלתם כזית אטריות)', MICH, 43245), ('אורז עם מאפה מזונות', MICH + ' ובורא נפשות', 38844),
    ('פתיתים וקציצות', MICH + ' ובורא נפשות', 9918),
    ('טורטייה', HAMAZ, 45539), ('פיצה (שני משולשים, בצק בחלב)', HAMAZ, 8723),
    ('ענבים', ETZ, 37926), ('תמרים וענבים', ETZ, 38784), ('פירות משבעת המינים (גם עם פירות אחרים)', ETZ, 3704),
]
missing = [i for _, _, i in FOODS if not url(i)]
print('בלי קישור באתר הרב:', missing)

rows = ''.join('<tr data-g54-name="%s"><td>%s</td><td><b>%s</b></td><td>%s</td></tr>' % (
    html.escape(n), html.escape(n, quote=False), b, link(i) or rec(i)[2]) for n, b, i in FOODS)
w = ('<div class="g54-fields"><label class="g54-f"><span>מה אכלתם?</span><input class="g54-in g54-wide" type="search" placeholder="למשל: אורז" data-g54-q></label></div>'
     '<p class="g54-note" data-g54-none hidden>אין ברשימה פסק של הרב על המאכל הזה. חפשו באתר הרב או שאלו רב.</p>'
     '<div class="g54-scroll g54-card"><table><thead><tr><th>מאכל</th><th>ברכה אחרונה</th><th>התשובה המלאה</th></tr></thead><tbody>' + rows + '</tbody></table></div>')

TEXTS = p(a('/kodesh/birkat-hamazon/bore-nefashot/', 'נוסח בורא נפשות') + ' · ' + a('/kodesh/birkat-hamazon/meein-shalosh/', 'נוסח על המחיה, על הגפן ועל העץ')
          + ' · ' + a('/kodesh/birkat-hamazon/', 'ברכת המזון') + ' · ' + a('/kodesh/brachot/ma-mevarchim/', 'מה מברכים לפני האכילה'))

SECS = [
    ('נוסח הברכה האחרונה', p('הכלי אומר איזו ברכה. את הנוסח המלא תמצאו כאן:') + TEXTS),
    ('איזו ברכה אחרונה: הכלל', p('אחרי שאוכלים מברכים לפי הברכה הראשונה ולפי סוג המאכל: ברכת המזון אחרי לחם, ברכה מעין שלוש (על המחיה, על הגפן או על העץ) אחרי מזונות, יין ופירות משבעת המינים, ובורא נפשות אחרי שאר המאכלים. כך כתב הרב:') + quote(38004)),
    ('על המחיה: מתי מברכים', quote(11353) + quote(38829) + quote(39175)),
    ('בורא נפשות: מתי מברכים', quote(22576) + quote(29227) + quote(25158)),
    ('מזונות שהופכים לברכת המזון', quote(29766) + quote(33394) + quote(45539)),
    ('אכלתם כמה מאכלים יחד', quote(3704) + quote(37341) + quote(9918)),
    ('טעיתם או שכחתם', quote(20617) + quote(25229) + quote(26601)),
    ('איפה ומתי מברכים', quote(15451) + quote(8306) + quote(15548)),
    ('ברכה אחרונה בסעודה', quote(34581) + quote(30569) + quote(45703)),
    ('חשוב לדעת', p('הטבלה כוללת רק מאכלים שהרב שאול עזריאל ענה עליהם. ברכה אחרונה תלויה בכמות שאכלתם ובצורת ההכנה. בשאלה למעשה שאלו רב.')
     + p(a(RAV_URL + 'bracha-acharona.html', 'כל השאלות והתשובות על ברכה אחרונה באתר הרב עזריאל') + ' · ' + a('/kodesh/brachot/', 'כל הברכות'))),
]
FAQ = [(q, rec(i)[1]) for q, i in [
    ('איזו ברכה אחרונה מברכים על אורז?', 29227), ('איזו ברכה אחרונה על שניצל?', 25158), ('איזו ברכה אחרונה על וופל?', 11353),
    ('אכלתי ענבים ואחר כך סעודה, מה מברכים?', 37926), ('אפשר לברך ברכה אחרונה תוך כדי הליכה?', 15451),
    ('ברכתי מזונות בטעות על טורטייה, מה מברכים אחרי?', 32046)]]

page('/kodesh/brachot/bracha-acharona/', 'brachot_bracha_acharona',
     'ברכה אחרונה: איזו ברכה על כל מאכל',
     'ברכה אחרונה לפי מאכל: כתבו מה אכלתם וקבלו את הברכה מיד. לכל מאכל קישור לתשובה המלאה של הרב שאול עזריאל.',
     'ברכה אחרונה לפי מאכל', 'כותבים מה אכלתם ומקבלים את הברכה. התשובה המלאה באתר הרב שאול עזריאל.',
     [["ברכות", "/kodesh/brachot/"], ["ברכה אחרונה", None]], '', 'food', w, SECS, FAQ)
