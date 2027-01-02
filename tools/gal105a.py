# -*- coding: utf-8 -*-
"""גל 105, קבוצה a: שעון מחוגים, חודשים באנגלית, צבעים באנגלית.
הרצה: python -I -X utf8 tools/gal105a.py   (טקסטים ומקורות: gal105a_text.py; assets/gal105a.js|css, assets/gal104a.js להשמעה)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, links, FREE, PAGES

CLOCK_P, MONTH_P, COLOR_P = '/limudim/shaon-mechogim/', '/limudim/anglit/chodashim/', '/limudim/anglit/tzvaim/'
g.NEW = g.NEW + (CLOCK_P, MONTH_P, COLOR_P)
from gal105a_text import CLOCK, MONTHPAGE, COLORPAGE, MONTHS, COLORS

esc = lambda s: html.escape(s, quote=True)


def say(t):
    return '<button type="button" class="g73-b g105a-say" data-g104-say="%s" aria-label="השמעה: %s">🔊 השמעה</button>' % (esc(t), esc(t))


def group(label, attr, items):
    return '<div class="g73-btns" role="group" aria-label="%s">%s</div>' % (
        label, ''.join(btn('%s="%s" aria-pressed="%s"' % (attr, k, 'true' if i == 0 else 'false'), v) for i, (k, v) in enumerate(items)))


def clock_widget():
    return ('<div data-g105a="clock">'
            '<div class="g105a-face" data-face></div><p class="g105a-time" aria-live="polite"><bdi data-digits>3:15</bdi> · <span data-words>שלוש ורבע</span></p>'
            '<div class="g73-btns">' + btn('data-step="60"', 'שעה קדימה') + btn('data-step="-60"', 'שעה אחורה')
            + btn('data-step="5"', '5 דקות קדימה') + btn('data-step="-5"', '5 דקות אחורה')
            + btn('data-step="1"', 'דקה קדימה') + btn('data-now', 'מה השעה עכשיו') + '</div>'
            '<h2 class="g73-h">תרגול: מה השעה בשעון?</h2>'
            + group('רמה', 'data-level', [('h', 'שעות שלמות'), ('half', 'חצאים'), ('q', 'רבעים'), ('5', 'כל 5 דקות'), ('1', 'כל דקה')])
            + '<div class="g105a-face" data-qface></div><div class="g73-btns" data-opts></div>'
            '<p class="g73-status" data-msg aria-live="polite"></p><p class="g73-status" data-score></p>'
            '<div class="g73-btns">' + btn('data-next', 'שאלה הבאה', True) + '</div>'
            '<h2 class="g73-h">דף עבודה להדפסה</h2>'
            + group('סוג הדף', 'data-kind', [('read', 'קוראים את השעה'), ('draw', 'מציירים מחוגים')])
            + '<label class="g73-l g105a-opt"><input type="checkbox" data-withkey> להדפיס גם דף תשובות</label>'
            '<div class="g73-btns">' + btn('data-new', 'דף חדש') + btn('data-print', 'הדפיסו את הדף', True) + '</div>'
            '<div class="g105a-sheet" data-print-area><p class="g105a-name">שם: ____________ תאריך: ________</p><div class="g105a-grid" data-sheet></div>'
            '<div class="g105a-key" data-key></div></div>'
            '<noscript><p>כדי להזיז את המחוגים צריך להפעיל JavaScript בדפדפן.</p></noscript></div>')


def months_widget():
    rows = ''.join('<tr><td>%d</td><td><bdi lang="en">%s</bdi></td><td>%s</td><td>%s</td><td><bdi>%s</bdi></td><td>%s</td><td>%s</td></tr>'
                   % (n, en, he, tr, ab, days, say(en)) for n, en, he, tr, ab, days in MONTHS)
    pairs = json.dumps([[m[1], m[2]] for m in MONTHS], ensure_ascii=False)
    blanks = ''.join('<li><span dir="ltr">%s</span> <span class="g105a-line"></span></li>'
                     % ' '.join(c if i % 3 != 1 else '_' for i, c in enumerate(m[1])) for m in MONTHS)
    order = [7, 2, 11, 0, 9, 4, 1, 10, 5, 8, 3, 6]
    nums = ''.join('<li>____ <bdi>%s</bdi></li>' % MONTHS[i][1] for i in order)
    return ('<div data-g105a="months"><div class="g105a-scroll"><table class="g36-table"><tr><th scope="col">מס׳</th><th scope="col">באנגלית</th><th scope="col">בעברית</th>'
            '<th scope="col">הגייה</th><th scope="col">קיצור</th><th scope="col">ימים</th><th scope="col">שמעו</th></tr>' + rows + '</table></div>'
            '<h2 class="g73-h">משחק התאמה</h2><p>לוחצים על חודש באנגלית ואז על התרגום.</p><div class="g105a-match" data-match></div>'
            '<p class="g73-status" data-msg aria-live="polite"></p><div class="g73-btns">' + btn('data-new', 'סבב חדש', True) + '</div>'
            '<h2 class="g73-h">דף עבודה להדפסה</h2><div class="g73-btns">' + btn('data-print', 'הדפיסו את הדף', True) + '</div>'
            '<div class="g105a-sheet" data-print-area><p class="g105a-name">שם: ____________ תאריך: ________</p>'
            '<h3>משלימים את האותיות החסרות וכותבים את החודש בעברית</h3><ol class="g105a-cols">' + blanks + '</ol>'
            '<h3>ממספרים את החודשים מ-1 עד 12</h3><ul class="g105a-cols g105a-plain">' + nums + '</ul></div>'
            '<script type="application/json" data-pairs>%s</script></div>') % pairs


def pic(i):
    s = [  # ציורי קווים לצביעה
        '<circle cx="50" cy="55" r="32"/><path d="M50 23c0-10 6-14 12-15"/>',
        '<circle cx="50" cy="50" r="20"/><path d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M80 20 70 30M30 70 20 80"/>',
        '<path d="M50 6 20 50h16L14 76h72L64 50h16z"/><path d="M43 76h14v18H43z"/>',
        '<path d="M12 50 50 16l38 34v40H12z"/><path d="M40 90V62h20v28"/>',
        '<path d="M22 72a18 18 0 0 1 2-36 24 24 0 0 1 46-4 20 20 0 0 1 8 40z"/>',
        '<path d="M10 55c20-35 50-35 68 0-18 35-48 35-68 0z"/><path d="M78 55l14-16v32z"/><circle cx="28" cy="50" r="3"/>',
        '<circle cx="50" cy="34" r="14"/><circle cx="34" cy="50" r="14"/><circle cx="66" cy="50" r="14"/><circle cx="50" cy="66" r="14"/><circle cx="50" cy="50" r="9"/>',
        '<path d="M50 8 62 38h30L68 57l9 31-27-19-27 19 9-31L8 38h30z"/>'][i]
    return '<svg viewBox="0 0 100 100" aria-hidden="true">%s</svg>' % s


def colors_widget():
    cards = ''.join('<li class="g105a-card"><span class="g105a-sw" style="background:%s"></span><b lang="en" dir="ltr">%s</b><span>%s</span><span class="g105a-he">%s</span>%s</li>'
                    % (c, en, tr, he, say(en)) for en, he, tr, c, ex in COLORS)
    data = json.dumps([[c[0], c[1], c[3]] for c in COLORS], ensure_ascii=False)
    sheet = ['Color the apple red.', 'Color the sun yellow.', 'Color the tree green and the trunk brown.', 'Color the house orange and the door blue.',
             'Color the cloud light blue.', 'Color the fish purple.', 'Color the flower pink and the middle yellow.', 'Color the star gray.']
    pics = ''.join('<figure class="g105a-pic">%s<figcaption lang="en" dir="ltr">%s</figcaption></figure>' % (pic(i), t) for i, t in enumerate(sheet))
    return ('<div data-g105a="colors"><ul class="g105a-cards">' + cards + '</ul><div class="g73-btns">' + btn('data-hide aria-pressed="false"', 'הסתירו את העברית') + '</div>'
            '<h2 class="g73-h">חידון צבעים</h2><p>איך קוראים לצבע הזה באנגלית?</p><div class="g105a-big" data-sw role="img" aria-label="צבע לזיהוי"></div>'
            '<div class="g73-btns" data-opts dir="ltr"></div><p class="g73-status" data-msg aria-live="polite"></p><p class="g73-status" data-score></p>'
            '<div class="g73-btns">' + btn('data-next', 'צבע הבא', True) + '</div>'
            '<h2 class="g73-h">דף צביעה לפי מילה</h2><div class="g73-btns">' + btn('data-print', 'הדפיסו את דף הצביעה', True) + '</div>'
            '<div class="g105a-sheet" data-print-area><p class="g105a-name">שם: ____________ תאריך: ________</p><div class="g105a-pics">' + pics + '</div></div>'
            '<script type="application/json" data-colors>%s</script></div>') % data


def body(block):
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<div style="overflow-x:auto"><table class="g36-table"><tr>%s</tr>%s</table></div>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td><bdi>%s</bdi></td>' % c for c in r) for r in block[1:]))


def build(path, tool, d, crumb, widget, related):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*related))
    g.page(path, tool, 'limudim', d['title'], d['desc'], d['h1'], d['sub'], [('לימודים', '/limudim/'), (crumb, None)], widget, secs, d['faq'] + [FREE], 'gal105a')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal105a.css">')
    meta['foot'] = '<script src="/assets/gal104a.js" defer></script><script src="/assets/gal105a.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', len(d['faq']) + 1, 'desc', len(d['desc']), at, 'title', len(d['title']))
    assert n >= 950 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110


DAPIM = ('/limudim/dapim/', 'דפי עבודה להדפסה')
EN = [('/limudim/anglit/yemot-hashavua/', 'ימות השבוע באנגלית'), ('/limudim/anglit/misparim/', 'מספרים באנגלית'), ('/limudim/anglit/kita-dalet/', 'אנגלית לכיתה ד')]
build(CLOCK_P, 'shaon-mechogim', CLOCK, 'שעון מחוגים', clock_widget(),
      [('/limudim/shaon-digitali/', 'שעון דיגיטלי ואנלוגי במסך מלא'), ('/limudim/cheshbon-kita-bet/', 'חשבון כיתה ב'),
       ('/limudim/timer/', 'טיימר'), ('/limudim/targilim-bacheshbon/', 'תרגילים בחשבון'), ('/limudim/luach-hakefel/', 'לוח הכפל'), DAPIM])
build(MONTH_P, 'anglit-chodashim', MONTHPAGE, 'חודשים באנגלית', months_widget(), EN + [(COLOR_P, 'צבעים באנגלית'), DAPIM])
build(COLOR_P, 'anglit-tzvaim', COLORPAGE, 'צבעים באנגלית', colors_widget(),
      [(MONTH_P, 'חודשים באנגלית'), ('/limudim/anglit/kita-bet/', 'אנגלית לכיתה ב'), ('/kelim/hadpasa/otiyot-anglit/', 'אותיות באנגלית להדפסה')] + EN[:2] + [DAPIM])
