# -*- coding: utf-8 -*-
"""גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה לדוגמה, ברכה לחברה מהעבודה, תסמינים של פרידה.
מקורות בראש gal104d_text.py. הרצה: python -I -X utf8 tools/gal104d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal34_pages import p, faq_html, ld, CHESED, PAGES
from gal104d_text import DATA

g.NEW = g.NEW + tuple(d['path'] for d in DATA)


def body(block):
    """מחרוזת = פסקה, tuple = רשימה, list = טבלה."""
    if isinstance(block, str):
        return p(block)
    if isinstance(block, tuple):
        return g.ul(*block)
    return g.table(block[0], block[1:])


def sel(key, label, options):
    return '<label class="g73-l" for="g104-%s">%s</label><select id="g104-%s" class="g73-in" data-f="%s">%s</select>' % (
        key, label, key, key, ''.join('<option value="%s">%s</option>' % o for o in options))


def inp(key, label, extra=''):
    return '<label class="g73-l" for="g104-%s">%s</label><input id="g104-%s" class="g73-in" data-f="%s" %s>' % (key, label, key, key, extra)


def btns(*items):
    return '<div class="g73-btns">%s</div>' % ''.join(g.btn(a, l, m) for a, l, m in items)


def marks(items, attr):
    return '<ul class="g73-checks">%s</ul>' % ''.join(
        '<li><label><input type="checkbox" %s> <span>%s</span></label></li>' % (attr, i) for i in items)


DOC = g.STATUS + '<pre class="g73-doc" data-doc></pre>'
TXT = btns(('data-copy', 'העתיקו', False), ('data-wa', 'שלחו בוואטסאפ', False), ('data-print', 'הדפסה', False))


def widget(d):
    k = d['kind']
    if k == 'virus':
        return '<h2 class="g73-h">רשימת הניקוי, סמנו כל צעד</h2>' + marks(d['steps'], '') + g.STATUS + btns(('data-print', 'הדפסת הרשימה', True))
    if k == 'chimum':
        return (sel('age', 'הגעתם לגיל פרישה?', [('', 'בחרו'), ('yes', 'כן'), ('no', 'לא')])
                + sel('benefit', 'איזו קצבה אתם מקבלים מביטוח לאומי?', [('', 'בחרו'), ('old', 'אזרח ותיק (זיקנה)'), ('surv', 'שאירים'), ('disab', 'זיקנה עם תוספת השלמה לנכות'), ('none', 'אף אחת מהן')])
                + sel('supp', 'קיבלתם השלמת הכנסה באוקטובר, נובמבר או דצמבר?', [('', 'בחרו'), ('yes', 'כן'), ('no', 'לא'), ('unsure', 'לא יודעים')])
                + btns(('data-check', 'בדקו זכאות', True)) + DOC)
    if k == 'bio':
        return (inp('name', 'שם מלא') + inp('born', 'שנת לידה', 'inputmode="numeric"') + inp('place', 'מקום לידה') + inp('family', 'משפחה (למשל: בת אמצעית לשלושה ילדים)')
                + inp('study', 'לימודים') + inp('work', 'עיסוק או תחום') + inp('hobby', 'תחביבים') + inp('dream', 'חלום או מטרה')
                + sel('style', 'סוג הביוגרפיה', [('personal', 'אישית, בגוף ראשון'), ('work', 'מקצועית קצרה, בגוף שלישי'), ('school', 'לבית הספר'), ('third', 'מלאה, בגוף שלישי')])
                + btns(('data-make', 'צרו ביוגרפיה', True)) + DOC + TXT)
    if k == 'bday':
        return (inp('name', 'השם שלה') + sel('tone', 'סגנון', [('warm', 'חמה'), ('short', 'קצרה'), ('funny', 'מצחיקה'), ('formal', 'רשמית'), ('team', 'מכל הצוות')])
                + inp('extra', 'משפט אישי (לא חובה)') + inp('from', 'ממי (לא חובה)')
                + btns(('data-make', 'צרו ברכה', True), ('data-next', 'נוסח אחר', False)) + DOC + TXT)
    return ('<h2 class="g73-h">מה אתם מרגישים בימים האחרונים?</h2>' + marks(d['symptoms'], 'data-s')
            + '<h2 class="g73-h">סימנים שלא מחכים איתם</h2>' + marks(d['urgent'], 'data-u')
            + btns(('data-check', 'בדקו', True)) + DOC)


def build(d):
    path, desc, title, faq = d['path'], d['desc'], d['title'], d['faq'] + [g.FREE]
    assert len(title) <= 55, (path, len(title))
    assert 75 <= len(desc) <= 155, (path, len(desc))
    secs = [(h, ''.join(body(b) for b in bs)) for h, bs in d['secs']]
    secs.append(('עוד כלים שיכולים לעזור', g.links(*d['links'])))
    meta = {"site": d['site'], "nav": d.get('nav', 'tchumim'), "tool": d['slug'], "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": d['crumbs'],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">' + ld(faq),
            "foot": '<script src="/assets/gal104d.js" defer></script>'}
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (d['h1'], CHESED, d['sub'])
    out += '<section class="k-sec g73" data-g104="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (d['kind'], widget(d))
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, b in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, b)
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    folder = os.path.join(PAGES, path.strip('/'))
    os.makedirs(folder, exist_ok=True)
    open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', s.count('<details'))
    if not (n >= 920 and s.count('<h2') >= 11 and len(faq) >= 8):
        print('  SHORT', path)


for d in DATA:
    build(d)
