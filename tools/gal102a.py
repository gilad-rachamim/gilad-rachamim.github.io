# -*- coding: utf-8 -*-
"""גל 102א: תיקון קוראים, מנהגי אבלות, גאומטריה אנליטית. מקורות בראש gal102a_text.py.
הרצה: python -I -X utf8 tools/gal102a.py  (מושך את חלוקת הפרשות מספריא ושומר ב-gal102a_data.json)"""
import html, json, os, re, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal36_pages import ul, table
from gal102a_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal102a_data.json')
BOOKS = [('Genesis', 'בראשית'), ('Exodus', 'שמות'), ('Leviticus', 'ויקרא'), ('Numbers', 'במדבר'), ('Deuteronomy', 'דברים')]


def parashot():
    if not os.path.exists(DATA):
        out = []
        for en, he in BOOKS:
            d = json.load(urllib.request.urlopen('https://www.sefaria.org/api/v2/index/' + en, timeout=60))
            ps = []
            for n in d['alts']['Parasha']['nodes']:
                name = [t['text'] for t in n['titles'] if t['lang'] == 'he'][0]
                ps.append([name, n['wholeRef'], n['refs'], n['sharedTitle']])
            out.append({'b': he, 'p': ps})
        json.dump(out, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    d = json.load(open(DATA, encoding='utf-8'))
    assert sum(len(b['p']) for b in d) == 54
    return d


def btn(attr, label, main=False, extra=''):
    return '<button type="button" class="g73-b%s" %s %s>%s</button>' % (' g73-main' if main else '', attr, extra, label)


def select(attr, label):
    return '<label class="g73-l">%s<select class="g73-in" %s></select></label>' % (label, attr)


def field(attr, label, val):
    return '<label class="g73-l">%s<input class="g73-in" dir="ltr" inputmode="text" value="%s" %s></label>' % (label, val, attr)


STATUS = '<p class="g73-status" data-status aria-live="polite"></p>'


def body(block):
    if isinstance(block, str):
        return p(block)
    if isinstance(block, tuple):
        return ul(*block)
    return '<div style="overflow-x:auto"><table class="g36-table"><tr>%s</tr>%s</table></div>' % (
        ''.join('<th scope="col">%s</th>' % h for h in block[0]),
        ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in block[1:]))


def page(path, tool, site, nav_crumb, title, desc, h1, sub, kind, widget, secs, faq, links):
    assert 85 <= len(desc) <= 110, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": nav_crumb,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal102a.css">' + ld(faq),
            "foot": '<script src="/assets/gal102a.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join('<a class="gold" href="%s">%s</a>' % x for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g102a="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', s.count('<details'), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


data = json.dumps(parashot(), ensure_ascii=False, separators=(',', ':'))
tikun = ('<div class="g102a-row">' + select('data-book', 'חומש') + select('data-par', 'פרשה') + select('data-ali', 'עלייה') + '</div>'
         + '<div class="g73-btns">' + btn('data-week', 'פרשת השבוע', True) + btn('data-nik', 'ניקוד', extra='aria-pressed="true"')
         + btn('data-taam', 'טעמים', extra='aria-pressed="true"') + btn('data-sefer', 'כמו בספר תורה', extra='aria-pressed="false"')
         + btn('data-plus', 'א+', extra='aria-label="הגדלת אותיות"') + btn('data-minus', 'א-', extra='aria-label="הקטנת אותיות"')
         + btn('data-load', 'טענו') + btn('data-print', 'הדפסה') + '</div>' + STATUS
         + '<div class="g102a-out" data-out></div>'
         + '<p>הטקסט: <a class="gold" href="https://www.sefaria.org.il/Genesis" target="_blank" rel="noopener">ספריא</a>, מקרא על פי המסורה, רישיון CC-BY-SA.</p>'
         + '<script type="application/json" data-json>%s</script>' % data)
page('/kodesh/tikun-korim/', 'gal102a-tikun', 'kodesh', [['בית', '/kodesh/']],
     'תיקון קוראים אונליין: תרגלו קריאה בתורה עם ובלי ניקוד',
     'תיקון קוראים אונליין: תרגלו קריאה בתורה לפי פרשה ועלייה. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות. הסתירו ניקוד וטעמים כמו בספר תורה, קראו ובדקו.',
     'תיקון קוראים אונליין', 'בחרו פרשה ועלייה, והסתירו ניקוד וטעמים כדי לתרגל כמו בספר תורה.',
     'tikun', tikun, TIKUN_SECS, TIKUN_FAQ,
     [('/kodesh/parasha/', 'פרשת השבוע'), ('/kodesh/luach/', 'לוח עברי'), ('/kodesh/megilat-esther/', 'מגילת אסתר'),
      ('/kodesh/megilat-rut/', 'מגילת רות'), ('/kodesh/tehillim/', 'תהלים'), ('/kodesh/birkat-hatorah/', 'ברכות התורה')])

avel = ('<label class="g73-l">תאריך הקבורה<input type="date" class="g73-in" data-date></label>'
        '<ul class="g73-checks"><li><label><input type="checkbox" data-after> <span>הקבורה הייתה אחרי השקיעה (לאחר צאת הכוכבים)</span></label></li></ul>'
        '<div class="g73-btns">' + btn('data-calc', 'חשבו שבעה ושלושים', True) + btn('data-print', 'הדפסה') + '</div>'
        + STATUS + '<ul class="g102a-res" data-res></ul>'
        + '<p><b>לפני כל מעשה שאלו רב.</b> הדף מסכם מקורות ואינו פסק הלכה.</p>')
page('/kodesh/minhagei-avelut/', 'gal102a-avel', 'kodesh', [['בית', '/kodesh/']],
     'מנהגי אבלות: בדקו מה נוהגים בשבעה, בשלושים ובשנה',
     'מנהגי אבלות לפי שולחן ערוך והרמ"א: ספרדים ואשכנזים, שבעה, שלושים ושנה. בדקו תאריכים ואיסורים.',
     'מנהגי אבלות: שבעה, שלושים ושנה', 'סיכום מקורות לאבל ולמשפחה, עם חשבון תאריכי שבעה ושלושים.',
     'avel', avel, AVEL_SECS + [('המקורות', ['כל ההפניות הן לסימנים בשולחן ערוך, יורה דעה, ובהגהות הרמ"א, לפי הטקסט שבספריא: <a class="gold" href="https://www.sefaria.org.il/Shulchan_Arukh%2C_Yoreh_De%27ah.380" target="_blank" rel="noopener">יורה דעה, סימן שפ ואילך</a>. יש פוסקים שחולקים בפרטים, וקהילות שונות נוהגות אחרת.'])], AVEL_FAQ,
     [('/kodesh/shiva/', 'שבעה: מה מותר ומה אסור'), ('/kodesh/kaddish/', 'נוסח הקדיש'), ('/kodesh/yahrzeit/', 'חישוב יארצייט'),
      ('/kodesh/azkara/', 'מודעת אזכרה'), ('/kodesh/yizkor/', 'יזכור'), ('/kodesh/tehillim/', 'תהלים')])

geo = ('<div class="g102a-row">' + field('data-x1', 'x של A', '1') + field('data-y1', 'y של A', '2')
       + field('data-x2', 'x של B', '4') + field('data-y2', 'y של B', '6') + '</div>'
       + '<div class="g73-btns">' + btn('data-calc', 'חשבו', True) + btn('data-print', 'הדפסה') + '</div>' + STATUS
       + '<ul class="g102a-res" data-res></ul><svg class="g102a-svg" viewBox="0 0 300 300" role="img" aria-label="שרטוט: הנקודות, הישר והמעגל" data-svg></svg>')
page('/limudim/geometria-analitit/', 'gal102a-geo', 'kelim', [['בית', '/limudim/']],
     'גאומטריה אנליטית: חשבו מרחק, ישר ומעגל עם הסבר',
     'גאומטריה אנליטית: הסבר ומחשבון למרחק, אמצע קטע, שיפוע, ישר ומעגל עם שרטוט. חשבו ותרגלו.',
     'גאומטריה אנליטית: הסבר ומחשבון', 'הקלידו שתי נקודות וקבלו מרחק, אמצע, ישר ומעגל, עם שרטוט.',
     'geo', geo, GEO_SECS, GEO_FAQ,
     [('/limudim/distance/', 'מרחק ואמצע קטע'), ('/limudim/shipua/', 'שיפוע ומשוואת ישר'), ('/limudim/pitagoras/', 'משפט פיתגורס'),
      ('/limudim/mishvaa-ribuit/', 'משוואה ריבועית'), ('/limudim/shetach-meshulash/', 'שטח משולש'), ('/limudim/nuschaon-matematika/', 'נוסחאון מתמטיקה')])
