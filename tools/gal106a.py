# -*- coding: utf-8 -*-
"""גל 106, קבוצה a: ליקוי חמה, מגילת העצמאות, מלחמת ששת הימים, מילות קישור.
הרצה: python -I -X utf8 tools/gal106a.py   (טקסטים ומקורות: gal106a_t1..t4; assets/gal106a.js|css)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, links, FREE, PAGES
import gal106a_t1 as t1, gal106a_t2 as t2, gal106a_t3 as t3, gal106a_t4 as t4

LIK, MEG, SIX, KSH = '/limudim/likuy-chama/', '/limudim/megilat-haatzmaut/', '/limudim/milchemet-sheshet-hayamim/', '/limudim/milot-kishur/'
g.NEW = g.NEW + (LIK, MEG, SIX, KSH)
esc = lambda s: html.escape(s, quote=True)


def quiz(items, head='חידון: בדקו את עצמכם'):
    return ('<h2 class="g73-h">%s</h2><div data-quiz><p class="g106a-q" data-qt></p><div class="g73-btns" data-opts></div>'
            '<p class="g73-status" data-msg aria-live="polite"></p><p class="g73-status" data-score></p><div class="g73-btns">'
            % head + btn('data-next', 'שאלה הבאה', True) + '</div><script type="application/json" data-items>%s</script></div>') % json.dumps(items, ensure_ascii=False)


def printbar(label):
    return '<div class="g73-btns">' + btn('data-print', label, True) + '</div>'


def likuy_widget():
    return ('<div data-g106a="likuy"><svg class="g106a-sky" viewBox="0 0 300 180" role="img" aria-label="השמש והירח כפי שנראים מהארץ">'
            '<rect width="300" height="180" rx="12" class="g106a-bg"/><circle cx="150" cy="90" r="50" class="g106a-sun"/><circle cx="40" cy="90" r="51" class="g106a-moon" data-moon/></svg>'
            '<p class="g73-status" data-state aria-live="polite">אין ליקוי</p>'
            '<label class="g73-l" for="g106a-x">הזיזו את הירח</label><input id="g106a-x" class="g106a-range" type="range" min="-110" max="110" value="-110" dir="ltr" data-x>'
            '<div class="g73-btns" role="group" aria-label="מרחק הירח">' + btn('data-far="0" aria-pressed="true"', 'ירח קרוב') + btn('data-far="1" aria-pressed="false"', 'ירח רחוק') + '</div>'
            '<p>זו המחשה: הגדלים והמרחקים אינם לפי קנה מידה.</p>'
            '<div data-print-area class="g106a-sheet"><h2 class="g73-h">צפייה בטוחה: בדיקה לפני שיוצאים</h2><ul>'
            '<li>☐ משקפי ליקוי בתקן ISO 12312-2, לא משקפי שמש</li><li>☐ בדקתי שאין קרע או שריטה</li><li>☐ מבוגר משגיח על הילדים</li>'
            '<li>☐ לא מסתכלים דרך מצלמה, משקפת או טלסקופ בלי מסנן בחזית</li><li>☐ הכנתי מקרן חריר או מסננת</li></ul></div>'
            + printbar('הדפיסו את דף הבטיחות') + quiz(t1.QUIZ)
            + '<noscript><p>כדי להזיז את הירח צריך להפעיל JavaScript בדפדפן.</p></noscript></div>')


def megilat_widget():
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal106a_megila.txt'), encoding='utf-8').read().strip().split('\n')
    assert len(src) == sum(n for _, n, _ in t2.PARTS), len(src)
    out, i = '', 0
    for k, (name, n, words) in enumerate(t2.PARTS):
        paras = ''.join('<p>%s</p>' % esc(x.strip()) for x in src[i:i + n])
        i += n
        gloss = ''.join('<li><b>%s</b>: %s</li>' % w for w in words)
        out += '<details class="g106a-d"%s><summary>%s</summary>%s<p><b>מילים קשות</b></p><ul>%s</ul></details>' % (' open' if k == 0 else '', name, paras, gloss)
    return '<div data-g106a="megila"><div data-print-area class="g106a-sheet">' + out + '</div>' + printbar('הדפיסו את הנוסח') + quiz(t2.QUIZ) + '</div>'


def six_widget():
    tabs = ''.join(btn('data-day="%d" aria-pressed="%s"' % (i, 'true' if i == 0 else 'false'), d[1].split(', ')[1]) for i, d in enumerate(t3.DAYS))
    days = ''.join('<section class="g106a-day%s" data-d="%d"><h3>%s · %s</h3><ul>%s</ul></section>'
                   % (' on' if i == 0 else '', i, d[0], d[1], ''.join('<li>%s</li>' % x for x in d[2])) for i, d in enumerate(t3.DAYS))
    return ('<div data-g106a="six"><div class="g73-btns" role="group" aria-label="בחירת יום">' + tabs + '</div><div data-print-area class="g106a-sheet">' + days + '</div>'
            + printbar('הדפיסו את דף הסיכום') + quiz(t3.QUIZ) + '</div>')


def kishur_widget():
    tabs = btn('data-f="" aria-pressed="true"', 'הכול') + ''.join(btn('data-f="%d" aria-pressed="false"' % i, r[0]) for i, r in enumerate(t4.ROWS))
    rows = ''.join('<tr data-r="%d"><th scope="row">%s<br><small>%s</small></th><td>%s</td><td>%s</td></tr>' % (i, r[0], r[1], r[2], r[3]) for i, r in enumerate(t4.ROWS))
    return ('<div data-g106a="kishur"><div class="g73-btns" role="group" aria-label="סינון לפי סוג קשר">' + tabs + '</div>'
            '<div data-print-area class="g106a-sheet g106a-scroll"><table class="g36-table"><tr><th scope="col">קשר</th><th scope="col">מילות קישור</th><th scope="col">דוגמה</th></tr>' + rows + '</table></div>'
            + printbar('הדפיסו את הטבלה') + quiz(t4.QUIZ, 'תרגול: איזו מילה מתאימה?') + '</div>')


def body(block):
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<div style="overflow-x:auto"><table class="g36-table"><tr>%s</tr>%s</table></div>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, d, crumb, widget, related):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*related))
    g.page(path, tool, 'limudim', d['title'], d['desc'], d['h1'], d['sub'], [('לימודים', '/limudim/'), (crumb, None)], widget, secs, d['faq'] + [FREE], 'gal106a')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal106a.css">')
    meta['foot'] = '<script src="/assets/gal106a.js" defer></script>'
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', len(d['faq']) + 1, 'desc', len(d['desc']), at, 'title', len(d['title']))
    assert n >= 950 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110


DAPIM = ('/limudim/dapim/', 'דפי עבודה להדפסה')
build(LIK, 'likuy-chama', t1.D, 'ליקוי חמה', likuy_widget(),
      [('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ'), ('/kodesh/luach-ivri/', 'לוח עברי'), DAPIM])
build(MEG, 'megilat-haatzmaut', t2.D, 'מגילת העצמאות', megilat_widget(),
      [('/limudim/degel-israel/', 'דגל ישראל'), ('/limudim/hatzharat-balfour/', 'הצהרת בלפור'), (SIX, 'מלחמת ששת הימים'), ('/kodesh/tefilot/shlom-hamedina/', 'תפילה לשלום המדינה'), DAPIM])
build(SIX, 'milchemet-sheshet-hayamim', t3.D, 'מלחמת ששת הימים', six_widget(),
      [(MEG, 'מגילת העצמאות'), ('/limudim/hatzharat-balfour/', 'הצהרת בלפור'), ('/limudim/shetach-israel/', 'שטח מדינת ישראל'), ('/kodesh/luach-ivri/', 'לוח עברי'), DAPIM])
build(KSH, 'milot-kishur', t4.D, 'מילות קישור', kishur_widget(),
      [('/limudim/smichut/', 'סמיכות'), ('/limudim/shem-etzem/', 'שם עצם'), ('/limudim/shem-hapoal/', 'שם הפועל'), ('/limudim/havanat-hanikra/', 'הבנת הנקרא'), DAPIM])
