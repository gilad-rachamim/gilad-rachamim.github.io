# -*- coding: utf-8 -*-
"""גל 100 קבוצה f: תהילים להצלחה, התרת נדרים, שלושה עשר עיקרים, שופר.
טקסטי הקודש: tools/gal100f_data.json – נשלף מספריא (26.12.2026), בלי טעמים, שם ה' כ"יְיָ".
הרצה: python -I -X utf8 tools/gal100f.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES
from gal100f_text import PAGES_TEXT, IKAR_NAMES

D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal100f_data.json'), encoding='utf-8'))
NEW = tuple(t['path'] for t in PAGES_TEXT.values())
NUM = {19: 'י"ט', 24: 'כ"ד', 90: "צ'", 101: 'ק"א', 111: 'קי"א', 118: 'קי"ח'}


def btn(attr, label, extra=''):
    return '<button type="button" class="gf-b" %s%s>%s</button>' % (attr, extra, label)


def tabs(items):
    return '<div class="gf-row">%s</div>' % ''.join(
        btn('data-tab="%s"' % k, l, ' aria-pressed="%s"' % ('true' if i == 0 else 'false')) for i, (k, l) in enumerate(items))


def panel(key, inner, first=False):
    return '<div class="gf-text" data-panel="%s"%s>%s</div>' % (key, '' if first else ' hidden', inner)


TOOLS = ('<div class="gf-row">' + btn('data-zoom="0.15"', 'הגדלת האות') + btn('data-zoom="-0.15"', 'הקטנה')
         + btn('data-copy', 'העתקה') + btn('data-print', 'הדפסה') + '</div>')
STATUS = '<p class="gf-note" data-status aria-live="polite"></p>'


def psalms(nums):
    return ''.join('<h3>תהילים פרק %s</h3><p>%s</p>' % (NUM[n], ' '.join(D['ps%d' % n])) for n in nums)


def w_tehillim():
    return (tabs([('success', 'להצלחה'), ('thanks', 'תודה'), ('name', 'לפי שם')]) + TOOLS
            + panel('success', psalms((19, 24, 90, 101)), True) + panel('thanks', psalms((111, 118)))
            + '<div class="gf-text" data-panel="name" hidden><label for="gf-name">כתבו שם לקבלת פסוקי פרק קי"ט</label>'
            + '<input id="gf-name" class="gf-in" data-name type="text" maxlength="30" autocomplete="off">'
            + '<div class="gf-row">' + btn('data-byname', 'הציגו את הפסוקים') + '</div><div data-name-out></div></div>'
            + STATUS + '<script type="application/json" data-ps119>%s</script>' % json.dumps(D['ps119'], ensure_ascii=False))


def w_nedarim():
    a = D['ned_ash']
    ash = ('<h3>המבקש אומר</h3><p>%s</p><h3>המתירים עונים</h3><p>%s</p><h3>מסירת מודעה</h3><p>%s</p>'
           % (a['ask'], a['answer'], a['modaa']))
    edot = ''.join(('<p class="gf-note">%s</p>' if k == 'note' else '<p>%s</p>') % t for k, t in D['ned_edot'])
    return tabs([('ash', 'אשכנז'), ('edot', 'עדות המזרח')]) + TOOLS + panel('ash', ash, True) + panel('edot', edot) + STATUS


def w_ikarim():
    ash = ''.join('<h3>%d. %s</h3><p>%s</p>' % (i + 1, IKAR_NAMES[i], t) for i, t in enumerate(D['ik_ash']))
    quiz = ''.join('<div><h3>העיקר %d</h3>%s<p class="gf-ik"><strong>%s.</strong> %s</p></div>'
                   % (i + 1, btn('data-reveal', 'גלו'), IKAR_NAMES[i], t) for i, t in enumerate(D['ik_ash']))
    return (tabs([('ash', 'אשכנז'), ('edot', 'עדות המזרח'), ('quiz', 'תרגול')]) + TOOLS + panel('ash', ash, True)
            + panel('edot', '<p>%s</p>' % D['ik_edot']) + '<div class="gf-text gf-hide" data-panel="quiz" hidden>%s</div>' % quiz + STATUS)


def w_shofar():
    name = {'tk': 'תקיעה', 'sh': 'שברים', 'tr': 'תרועה'}
    seq = (['tk', 'sh', 'tr', 'tk'] * 3) + (['tk', 'sh', 'tk'] * 3) + (['tk', 'tr', 'tk'] * 3)
    return ('<div class="gf-row">' + ''.join(btn('data-one="%s"' % k, 'השמעת ' + v) for k, v in name.items()) + '</div>'
            + '<div class="gf-row">' + btn('data-all', 'נגנו את כל 30 הקולות') + btn('data-stop', 'עצירה') + '</div>' + STATUS
            + '<p class="gf-note">הדמיה ממוחשבת ללימוד בלבד. אין יוצאים בה ידי חובה.</p>'
            + '<ol class="gf-sounds">%s</ol>' % ''.join('<li data-s="%s">%s</li>' % (k, name[k]) for k in seq))


WIDGET = {'tehillim': w_tehillim, 'nedarim': w_nedarim, 'ikarim': w_ikarim, 'shofar': w_shofar}


def link(path, label):
    assert path in NEW or os.path.exists(os.path.join(PAGES, path.strip('/'), 'index.html')), path
    return '<a class="gold" href="%s">%s</a>' % (path, label)


def body(block):
    if isinstance(block, tuple):
        return '<ol>%s</ol>' % ''.join('<li>%s</li>' % i for i in block)
    return '<p>%s</p>' % block


for key, t in PAGES_TEXT.items():
    path = t['path']
    assert len(t['title']) <= 55 and len(t['desc']) <= 115, (path, len(t['title']), len(t['desc']))
    meta = {'site': 'kelim', 'nav': 'tchumim', 'tool': t['tool'], 'title': t['title'], 'description': t['desc'],
            'og_title': t['title'], 'priority': '0.8', 'crumbs': [['כלי קודש', '/kodesh/'], [t['crumb'], None]],
            'head': '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal100f.css">' + ld(t['faq']),
            'foot': '<script src="/assets/gal100f.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (t['h1'], CHESED, t['sub'])
    out += '<section class="k-sec gf" data-gf>\n%s\n</section>\n\n' % WIDGET[key]()
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in t['secs']:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '<h2>עוד דפים בנושא</h2>\n  <p>%s</p>\n' % ' · '.join(link(*l) for l in t['links'])
    out += '</section>\n' + faq_html(t['faq']) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = re.sub(r'<script.*?</script>|<[^>]+>', ' ', out.split('-->', 1)[1], flags=re.S)
    n = len(html.unescape(s).split())
    print(path, 'words', n, 'h2', out.count('<h2'), 'faq', out.count('<details'), 'desc', len(t['desc']), 'kb', len(out.encode()) // 1024)
    assert n >= 920 and out.count('<h2') >= 10 and len(t['faq']) >= 7, path
