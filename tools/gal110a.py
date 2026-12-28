# -*- coding: utf-8 -*-
"""גל 110א: ל״ג בעומר, כתב תנכי (כתב עברי קדום).
הרצה: python -I -X utf8 tools/gal110a.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110a_text import *

FREE = ('הכלי בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/kodesh/lag-baomer/', '/limudim/ktav-ivri-kadum/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, crumbs, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110a.css">' + ld(faq),
            "foot": '<script src="/assets/gal110a.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110a>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


# ---- ל"ג בעומר: תאריכי י״ח באייר (אומתו מול Hebcal לשנים 2027, 2030)
LAG = [('2027-05-25', 'תשפ״ז'), ('2028-05-14', 'תשפ״ח'), ('2029-05-03', 'תשפ״ט'), ('2030-05-21', 'תש״ץ'), ('2031-05-11', 'תשצ״א'),
       ('2032-04-29', 'תשצ״ב'), ('2033-05-17', 'תשצ״ג'), ('2034-05-07', 'תשצ״ד'), ('2035-05-27', 'תשצ״ה'), ('2036-05-15', 'תשצ״ו')]
DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
import datetime as dt
rows = []
for iso, hy in LAG:
    d = dt.date.fromisoformat(iso)
    rows.append([hy, 'יום ' + DAYS[(d.weekday() + 1) % 7], '<span data-d="%s">%d.%d.%d</span>' % (iso, d.day, d.month, d.year)])
lag_w = ('<p class="g73-status g110a-count" aria-live="polite">ל״ג בעומר הקרוב: י״ח באייר. הטבלה מציגה את התאריכים הלועזיים.</p>'
         '<div style="overflow-x:auto">%s</div>' % table(['שנה', 'יום', 'תאריך לועזי'], rows)
         + '<h2 class="g73-h">חידון ל״ג בעומר</h2><div class="g110a-quiz" data-q="lag"><p class="g73-status g110a-qt">טוען שאלות…</p>'
           '<div class="g110a-opts"></div><p class="g73-status g110a-res" aria-live="polite"></p>'
           '<button type="button" class="g73-b g110a-next" hidden>לשאלה הבאה</button></div>')

# ---- כתב עברי קדום: ציור סכמתי (viewBox 40x56)
G = {'א': 'M28 6V50M36 14L6 27L36 38', 'ב': 'M28 8V46H9M28 8L12 19L28 29', 'ג': 'M28 50V8L9 17', 'ד': 'M26 8L8 48L33 43Z',
     'ה': 'M30 8V50M30 11H10M30 22H10M30 33H12', 'ו': 'M8 8L20 26L32 8M20 26V50', 'ז': 'M8 10H32M8 46H32M20 10V46',
     'ח': 'M10 6V50M30 6V50M10 16H30M10 28H30M10 40H30', 'ט': 'M20 12a16 16 0 1 0 .01 0M9 17L31 39M31 17L9 39',
     'י': 'M10 10H28V47H35M28 28H13', 'כ': 'M28 8V50M28 28L9 12M28 30L16 20M8 31L28 30', 'ל': 'M13 6V46L32 37',
     'מ': 'M6 26L12 12L19 24L25 12L31 20M31 12V50', 'נ': 'M10 26L17 12L29 22M29 8V50', 'ס': 'M20 6V50M8 14H32M8 24H32M8 34H32',
     'ע': 'M20 14a14 14 0 1 0 .01 0', 'פ': 'M11 14C24 5 35 13 31 27C28 37 20 45 12 50', 'צ': 'M11 8V50M11 22L22 13L25 24L35 17',
     'ק': 'M20 10a12 14 0 1 0 .01 0M20 4V52', 'ר': 'M29 50V8L10 18L29 28', 'ש': 'M5 12L13 46L20 22L27 46L35 12',
     'ת': 'M8 12L32 46M32 12L8 46'}
NAMES = dict(zip('אבגדהוזחטיכלמנסעפצקרשת', ['אלף', 'בית', 'גימל', 'דלת', 'הא', 'וו', 'זין', 'חית', 'טית', 'יוד', 'כף', 'למד', 'מם', 'נון',
                                           'סמך', 'עין', 'פא', 'צדי', 'קוף', 'ריש', 'שין', 'תו']))


def svg(c):
    return ('<svg viewBox="0 0 40 56" width="34" height="48" aria-hidden="true"><path d="%s" fill="none" stroke="currentColor" '
            'stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' % G[c])


grid = ''.join('<li>%s<b>%s</b><small>%s</small></li>' % (svg(c), c, NAMES[c]) for c in NAMES)
ktav_w = ('<label class="g73-l" for="g110a-in">כתבו כאן מילה, שם או משפט</label>'
          '<textarea id="g110a-in" class="g73-in" rows="2" maxlength="200">שלום</textarea>'
          '<label class="g110a-c"><input type="checkbox" id="g110a-dot"> להפריד בין מילים בנקודה</label>'
          '<label class="g73-l" for="g110a-bg">צבע</label><select id="g110a-bg" class="g73-in"><option value="parch">קלף</option>'
          '<option value="white">שחור על לבן</option><option value="stone">אבן כהה</option></select>'
          '<canvas id="g110a-cv" class="g110a-cv" width="1080" height="400" role="img" aria-label="הטקסט בכתב העברי הקדום"></canvas>'
          '<div class="g73-btns"><button type="button" class="g73-b g73-main g110a-dl">הורדה כתמונה</button>'
          '<button type="button" class="g73-b g110a-cp">העתקת התווים</button></div>'
          '<p class="g73-status g110a-msg" aria-live="polite"></p>'
          '<h2 class="g73-h">טבלת אותיות הכתב העברי הקדום</h2><ul class="g110a-grid">%s</ul>' % grid)

page('/kodesh/lag-baomer/', 'gal110a-lag', 'ל״ג בעומר: מתי חל, מנהגים ומדורה. בדקו עכשיו',
     'ל״ג בעומר: ספירה לאחור, תאריכים לשנים הקרובות, מנהגי המדורה ורשב״י, וחידון לילדים. בדקו עכשיו.',
     'ל״ג בעומר', 'מתי חל השנה, למה מדליקים מדורות, מה נוהגים, וחידון קצר.', [['הלכה', '/kodesh/halacha/']], lag_w, LAG_SECS, LAG_FAQ,
     [('/kodesh/omer/', 'ספירת העומר'), ('/kodesh/hilulot/', 'הילולות צדיקים'), ('/kodesh/tisporet/', 'תספורת בספירה'),
      ('/kodesh/tachanun/', 'תחנון'), ('/kelim/hadpasa/dapei-tzvia/lag-baomer/', 'דפי צביעה לל״ג בעומר'), ('/limudim/ktav-ivri-kadum/', 'כתב תנכי')])

page('/limudim/ktav-ivri-kadum/', 'gal110a-ktav', 'כתב תנכי: ממיר לכתב עברי קדום. נסו עכשיו',
     'כתב תנכי: ממיר שם ומשפט לאותיות הכתב העברי הקדום, הורדה כתמונה וטבלת 22 אותיות. נסו עכשיו.',
     'כתב תנכי: ממיר לכתב עברי קדום', 'כתבו בעברית, וראו את הטקסט כפי שנכתב בתקופת המקרא.', [['לימודים', '/limudim/']], ktav_w, KTAV_SECS, KTAV_FAQ,
     [('/kelim/tochen/ktav-braille/', 'כתב ברייל'), ('/kodesh/gimatria/', 'גימטריה'), ('/kelim/tochen/ktav-starim/', 'כתב סתרים'),
      ('/kelim/tochen/ktav-yad/', 'כתב יד'), ('/kodesh/lag-baomer/', 'ל״ג בעומר')])

# הגליפים מוזרקים ל-JS מאותו מקור
jsp = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'gal110a.js')
js = open(jsp, encoding='utf-8').read()
js = re.sub(r'/\*G\*/.*?/\*/G\*/', lambda m: '/*G*/' + json.dumps(G, ensure_ascii=False) + '/*/G*/', js, flags=re.S)
open(jsp, 'w', encoding='utf-8', newline='\n').write(js)
