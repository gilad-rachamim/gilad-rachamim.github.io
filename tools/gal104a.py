# -*- coding: utf-8 -*-
"""גל 104, קבוצה a: דפי עבודה באנגלית לכיתות ב, ד, ה, ו ודף חשבון כיתה ג.
הרצה: python -I -X utf8 tools/gal104a.py   (טקסטים ומקורות: gal104a_text.py; assets/gal104a.js|css|-math.js,
ומשתמש ב-assets/gal102d.js|css לבדיקת התרגילים ולהדפסה)"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, links, FREE, PAGES

BET_P, DAL_P, HEY_P, VAV_P = ('/limudim/anglit/kita-%s/' % k for k in ('bet', 'dalet', 'hey', 'vav'))
MATH_P = '/limudim/cheshbon-kita-gimel/'
g.NEW = g.NEW + (BET_P, DAL_P, HEY_P, VAV_P, MATH_P)
from gal104a_text import BET, DALET, HEY, VAV, MATHPAGE

esc = lambda s: html.escape(s, quote=True)


def say(t):
    return ('<button type="button" class="g73-b g104-say" data-g104-say="%s" aria-label="השמעה: %s">🔊 השמעה</button>' % (esc(t), esc(t))) if t else ''


def question(n, q, uid):
    en = lambda s: '' if re.search('[א-ת]', s) else ' g102-en'
    if 'opts' in q:
        assert q['a'] in q['opts'], q
        ctl = ''.join('<label class="g102-opt%s"><input type="radio" name="%s-%d" value="%s"> <span>%s</span></label>'
                      % (en(o), uid, n, esc(o), esc(o)) for o in q['opts'])
    else:
        ctl = '<input class="g73-in" data-g102-in aria-label="התשובה לשאלה %d" dir="ltr" autocomplete="off" autocapitalize="off">' % n
    return ('<li class="g102-q" data-a="%s" data-why="%s"><p class="g102-qt%s">%s</p><div class="g102-row">%s %s %s</div><span class="g102-line"></span><p class="g102-fb" aria-live="polite"></p></li>'
            % (esc(q['a']), esc(q['why']), en(q['q']), esc(q['q']), say(q.get('say')), ctl, btn('data-g102-check', 'בדקו', True)))


def practice(sets):
    out = '<div class="g102-ctl" role="group" aria-label="בחירת דף">' + ''.join(
        btn('data-g102-tab="g102-s%d" aria-pressed="false"' % i, s['tab']) for i, s in enumerate(sets)) + '</div>'
    for i, s in enumerate(sets):
        top = '<p class="g104-name">שם: ____________ תאריך: ________</p>'
        if s['trace']:
            top += '<div class="g104-trace" aria-label="אותיות לעקיבה">%s</div>' % ''.join('<span>%s</span>' % t for t in s['trace'])
        if s['read']:
            top += '<div class="g102-read g102-en" lang="en">%s</div>%s' % (''.join('<p>%s</p>' % esc(x) for x in s['read']), say(' '.join(s['read'])))
        key = '<details class="g104-key"><summary>תשובות להורה</summary><p dir="ltr">%s</p></details>' % ' · '.join(
            '%d) %s' % (n + 1, esc(q['a'].split('|')[0])) for n, q in enumerate(s['qs']))
        out += ('<div class="g102-set" id="g102-s%d"><h2 class="g73-h">%s</h2><p>%s</p>%s<ol>%s</ol><p class="g102-score g73-status" aria-live="polite"></p>'
                '<div class="g73-btns">%s%s</div>%s</div>') % (
            i, s['title'], s['intro'], top, ''.join(question(n + 1, q, 's%d' % i) for n, q in enumerate(s['qs'])),
            btn('data-g102-print', 'הדפיסו את הדף', True), btn('data-g102-reset', 'נקו ונסו שוב'), key)
    return '<div data-g102d>' + out + '</div>'


def math_widget():
    topics = [('vert', 'חיבור וחיסור במאונך'), ('table', 'לוח הכפל וחילוק'), ('tens', 'כפל בעשרות ומאות'),
              ('mulv', 'כפל במאונך'), ('rem', 'חילוק עם שארית'), ('order', 'סדר פעולות'),
              ('words', 'שאלות דו שלביות'), ('place', 'מספרים עד 10,000'), ('frac', 'שברים יסודיים')]
    return ('<div data-g104m><div class="g73-btns g104-topics" role="group" aria-label="בחירת נושא">'
            + ''.join(btn('data-topic="%s" aria-pressed="%s"' % (k, 'true' if k == 'vert' else 'false'), v) for k, v in topics)
            + '</div><p class="g104-name">שם: ____________ תאריך: ________</p><ol data-list></ol><p class="g73-status" data-score aria-live="polite"></p>'
            + '<div class="g73-btns">' + btn('data-check', 'בדקו', True) + btn('data-new', 'תרגילים חדשים') + btn('data-print', 'הדפיסו את הדף') + '</div>'
            + '<label class="g73-l g104-opt-key"><input type="checkbox" data-withkey> להדפיס גם דף תשובות</label>'
            + '<div class="g104-ans" data-key></div><noscript><p>ליצירת התרגילים צריך להפעיל JavaScript בדפדפן.</p></noscript></div>')


def body(block):
    if isinstance(block, str):
        return '<p>%s</p>' % block
    if isinstance(block, tuple):
        return '<ul>%s</ul>' % ''.join('<li>%s</li>' % i for i in block)
    return '<div style="overflow-x:auto"><table class="g36-table"><tr>%s</tr>%s</table></div>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def build(path, tool, d, crumb, widget, related, scripts, css):
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    h, last = secs[-1]
    secs[-1] = (h, last + links(*related))
    g.page(path, tool, 'limudim', d['title'], d['desc'], d['h1'], d['sub'], [('לימודים', '/limudim/'), (crumb, None)], widget, secs, d['faq'] + [FREE], 'gal104a')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    head, rest = s.split(' -->\n', 1)
    meta = json.loads(head[len('<!--meta '):])
    meta['head'] = meta['head'].replace('<link rel="stylesheet" href="/assets/gal73h.css">',
                                        '<link rel="stylesheet" href="/assets/gal73h.css"><link rel="stylesheet" href="/assets/gal36.css">'
                                        + ''.join('<link rel="stylesheet" href="/assets/%s">' % c for c in css))
    meta['foot'] = ''.join('<script src="/assets/%s" defer></script>' % c for c in scripts)
    open(f, 'w', encoding='utf-8', newline='\n').write('<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + rest)
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', rest, flags=re.S)).split())
    at = d['desc'].find('מיזם חסד')
    print(path, 'words', n, 'h2', rest.count('<h2'), 'faq', rest.count('<details') - rest.count('g104-key"'), 'desc', len(d['desc']), at, 'title', len(d['title']))
    assert n >= 920 and rest.count('<h2') >= 10 and len(d['faq']) >= 8 and 130 <= len(d['desc']) <= 155 and 0 <= at <= 110


ALL = [(BET_P, 'אנגלית לכיתה ב'), (DAL_P, 'אנגלית לכיתה ד'), (HEY_P, 'אנגלית לכיתה ה'), (VAV_P, 'אנגלית לכיתה ו')]
EN = [('/limudim/anglit/misparim/', 'מספרים באנגלית'), ('/limudim/anglit/yemot-hashavua/', 'ימות השבוע באנגלית'), ('/limudim/dapim/', 'דפי עבודה להדפסה')]
EXTRA = {BET_P: ('/kelim/hadpasa/otiyot-anglit/', 'אותיות באנגלית להדפסה'), DAL_P: ('/kelim/hadpasa/otiyot-anglit/', 'אותיות באנגלית להדפסה'),
         HEY_P: ('/limudim/krav-anglit/', 'קרב אנגלית'), VAV_P: ('/limudim/anglit/kita-chet/', 'אנגלית לכיתה ח')}
for path, tool, d, crumb in [(BET_P, 'anglit-kita-bet', BET, 'אנגלית לכיתה ב'), (DAL_P, 'anglit-kita-dalet', DALET, 'אנגלית לכיתה ד'),
                             (HEY_P, 'anglit-kita-hey', HEY, 'אנגלית לכיתה ה'), (VAV_P, 'anglit-kita-vav', VAV, 'אנגלית לכיתה ו')]:
    build(path, tool, d, crumb, practice(d['sets']), [x for x in ALL if x[0] != path] + [EXTRA[path]] + EN,
          ['gal102d.js', 'gal104a.js'], ['gal102d.css', 'gal104a.css'])
build(MATH_P, 'cheshbon-kita-gimel', MATHPAGE, 'חשבון כיתה ג', math_widget(),
      [('/limudim/targilim-bacheshbon/', 'תרגילים בחשבון לכיתות א-ו'), ('/limudim/luach-hakefel/hadpasa/', 'לוח הכפל להדפסה'),
       ('/limudim/matematika/', 'תרגול צעד אחרי צעד'), ('/limudim/geometria-kitot/', 'גאומטריה לכיתות ג-ו'),
       ('/limudim/mischak-cheshbon/', 'משחק חשבון'), ('/limudim/dapim/', 'דפי עבודה להדפסה')],
      ['gal104a-math.js'], ['gal104a.css'])
