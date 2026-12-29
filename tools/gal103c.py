# -*- coding: utf-8 -*-
"""גל 103ג: צמחים למרפסת, ניקוי קומקום, חיתוך אננס/אבטיח/מנגו.
הרצה: python -I -X utf8 tools/gal103c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal103c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, kind, widget, secs, faq, links, extra=''):
    assert 80 <= len(desc) <= 115, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/bait/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal103c.css">' + ld(faq),
            "foot": '<script src="/assets/gal103c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join('<a class="gold" href="%s">%s</a>' % x for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g103c="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
    out += extra
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(body(b) for b in bs))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<svg.*?</svg>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


def sel(attr, label, opts):
    return '<label class="g73-l">%s<select class="g73-in" %s>%s</select></label>' % (
        label, attr, ''.join('<option value="%s">%s</option>' % o for o in opts))


# name, light (full/part/shade), water (low/reg/""=no source), size (small/big), note
PLANTS = [
 ('גרניום', 'full', 'low', 'small', 'פריחה צבעונית; משקים במתינות'),
 ('פורטולקריה', 'full', '', 'small', 'מתאימה למרפסת דרומית ומזרחית'),
 ('בוגונוויליה', 'full', '', 'big', 'מטפסת פורחת; כלי גדול'),
 ('סוקולנטים וקקטוסים', 'full', '', 'small', 'עומדים ברוח'),
 ('רוזמרין', 'full part', 'low', 'small', 'עמיד ליובש אחרי שהתבסס; לא להשאיר אדמה רטובה'),
 ('מרווה', 'full', '', 'small', 'נשארת באותו כלי כמה שנים'),
 ('בזיליקום', 'full', 'reg', 'small', 'רגיש לקור; בחורף ליד חלון חם'),
 ('נענע', 'part', 'reg', 'small', 'אדמה לחה; כלי נפרד'),
 ('אורגנו', 'full part', '', 'small', 'תבלין לאדנית'),
 ('ירקה מצויצת', 'part', '', 'small', 'צבע ונפח'),
 ('סיגליות', 'part', '', 'small', 'פרחים קטנים'),
 ('יהודי נודד', 'part', '', 'small', 'צמח תלוי'),
 ('סנסיווריה', 'shade', '', 'small', 'לאור עקיף'),
 ('פותוס', 'shade', '', 'small', 'לאור עקיף'),
 ('אנתוריום', 'shade', '', 'small', 'עמיד ללילות קרים'),
 ('ספטיפיליום', 'shade', '', 'small', 'עמיד ללילות קרים'),
 ('שפלרה', 'shade', '', 'big', 'עמידה ברוח'),
 ('דקל חמדוריאה', 'shade', 'low', 'big', 'אינו צורך הרבה מים'),
 ('קלמונדין (תפוז ננסי)', 'full', '', 'big', 'עץ פרי לעציץ גדול'),
 ('זית או תאנה ננסיים', 'full', '', 'big', 'עציץ גדול ויציב'),
]

plants_w = (sel('data-light', 'כמה שמש יש במרפסת?', [('full', 'שמש מלאה'), ('part', 'חצי צל'), ('shade', 'צל')])
            + sel('data-water', 'כמה תשקו?', [('any', 'לא משנה'), ('low', 'מעט'), ('reg', 'בקביעות')])
            + sel('data-size', 'כמה מקום יש?', [('small', 'אדנית או עציץ קטן'), ('big', 'עציץ גדול')])
            + '<p class="g73-status" data-status aria-live="polite"></p><ul class="g103c-res" data-res>'
            + ''.join('<li data-l="%s" data-w="%s" data-s="%s"%s><b>%s</b>: %s. %s</li>' % (
                l, w, s, '' if ('full' in l and s == 'small') else ' hidden', n,
                {'low': 'מעט מים', 'reg': 'השקיה קבועה', '': 'השקיה: בודקים את האדמה (לא נמצא מקור לכמות)'}[w], t)
                for n, l, w, s, t in PLANTS)
            + '</ul><p>דוגמה: שמש מלאה ואדנית מציגות את הגרניום והסוקולנטים. שנו את הבחירה והרשימה מתעדכנת.</p>')

kettle_w = ('<label class="g73-l">נפח הקומקום בליטרים<input class="g73-in" type="number" min="0.5" max="3" step="0.1" value="1.7" dir="ltr" data-cap></label>'
            + sel('data-method', 'במה מנקים?', [('citric', 'מלח לימון'), ('vinegar', 'חומץ לבן'), ('lemon', 'מיץ לימון')])
            + '<p class="g73-status" data-status aria-live="polite">לקומקום 1.7 ליטר: 850 מ"ל מים, 1 עד 2 כפות מלח לימון.</p>'
            + '<ol class="g103c-steps" data-steps><li>ממלאים 850 מ"ל מים, מרתיחים, מכבים ומנתקים מהחשמל.</li><li>מוסיפים 1 עד 2 כפות מלח לימון וממתינים 15 עד 20 דקות.</li><li>שופכים ושוטפים פעמיים.</li></ol>'
            + '<p>במיץ לימון, גובה המילוי (חצי קומקום) הוא הצעה שלנו; המקור קובע רק יחס של חלקים שווים.</p>')


def fig(title, steps):
    cells = ''.join('<figure class="g103c-fig"><svg viewBox="0 0 120 120" role="img" aria-label="%s">%s</svg><figcaption>%d. %s</figcaption></figure>' % (c, s, i, c)
                    for i, (c, s) in enumerate(steps, 1))
    return '<h3>%s</h3><div class="g103c-figs">%s</div>' % (title, cells)


def E(cx, cy, rx, ry, fill):
    return '<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="%s" stroke="#444" stroke-width="2"/>' % (cx, cy, rx, ry, fill)


def R(x, y, w, h, fill):
    return '<rect x="%d" y="%d" width="%d" height="%d" rx="4" fill="%s" stroke="#444" stroke-width="2"/>' % (x, y, w, h, fill)


def cut(d):
    return '<path d="%s" fill="none" stroke="#0a5cff" stroke-width="4" stroke-dasharray="7 5"/>' % d


def grid(x, y, w, h, n=3):
    return cut(' '.join('M%d %dV%d' % (x + w * i // (n + 1), y, y + h) for i in range(1, n + 1))
               + ' ' + ' '.join('M%d %dH%d' % (x, y + h * i // (n + 1), x + w) for i in range(1, n + 1)))


LEAF = '<path d="M60 30 48 6 58 20 60 2 63 20 74 6 64 30Z" fill="#2f9e44" stroke="#444" stroke-width="2"/>'
pine = E(60, 70, 30, 42, '#f2b705')
figs = fig('אננס', [('חותכים כתר ותחתית', pine + LEAF + cut('M20 36H100 M20 104H100')),
                    ('מקלפים בפסים מלמעלה למטה', R(34, 24, 52, 80, '#f2b705') + cut('M46 20V108 M74 20V108')),
                    ('מוציאים עיניים בחריצים אלכסוניים', R(34, 24, 52, 80, '#ffd84d') + cut('M34 40 86 72 M34 64 86 96 M54 24 86 44')),
                    ('חוצים לרבעים ומסירים ליבה', E(60, 62, 44, 44, '#ffd84d') + E(60, 62, 10, 10, '#fff3b0') + cut('M16 62H104 M60 18V106'))])
figs += fig('אבטיח', [('פורסים שני קצוות', E(60, 62, 52, 38, '#2b8a3e') + cut('M22 14V110 M98 14V110')),
                      ('מורידים קליפה בפסים', R(26, 20, 68, 84, '#2b8a3e') + R(36, 24, 48, 76, '#fa5252') + cut('M36 16V110 M84 16V110')),
                      ('פורסים לפרוסות', R(20, 34, 80, 56, '#fa5252') + cut('M40 26V98 M60 26V98 M80 26V98')),
                      ('חותכים לרשת קוביות', R(24, 28, 72, 68, '#fa5252') + grid(24, 28, 72, 68))])
mango = E(60, 62, 36, 46, '#ffa94d')
figs += fig('מנגו', [('מעמידים ופורסים ליד הגלעין', mango + E(60, 62, 9, 32, '#e8d8a8') + cut('M46 8V116 M74 8V116')),
                     ('חורצים רשת עד הקליפה', E(60, 62, 34, 46, '#ffc078') + grid(30, 26, 60, 72)),
                     ('דוחפים והקוביות נפתחות', '<path d="M14 92Q60 62 106 92Q60 108 14 92Z" fill="#f08c00" stroke="#444" stroke-width="2"/>'
                      + ''.join('<rect x="%d" y="%d" width="16" height="16" transform="rotate(%d %d %d)" fill="#ffc078" stroke="#444" stroke-width="2"/>' % (x, y, a, x + 8, y + 8) for x, y, a in [(16, 68, -30), (34, 54, -16), (53, 46, 0), (72, 54, 16), (90, 68, 30)]))])

page('/bait/tzmachim-mirpeset/', 'gal103c-mirpeset', 'צמחים למרפסת: בחרו לפי שמש, השקיה ומקום',
     'צמחים למרפסת: בחרו שמש, השקיה ומקום, וקבלו רשימת צמחים מתאימים עם הסבר קצר לכל צמח. נסו עכשיו.',
     'צמחים למרפסת', 'סמנו אור, השקיה ומקום, וקבלו צמחים שמתאימים למרפסת שלכם.', 'plants', plants_w, PLANTS_SECS, PLANTS_FAQ,
     [('/bait/nikuy-chalonot/', 'ניקוי חלונות'), ('/bait/shigra/', 'שגרה בבית'), ('/bait/nikuy-shtihim/', 'ניקוי שטיחים'), ('/bait/toranut/', 'תורנות בבית'), ('/bait/nikuy-sapot/', 'ניקוי ספות')])

page('/bait/nikuy-kumkum/', 'gal103c-kumkum', 'איך מנקים קומקום מאבנית: חשבו כמה חומר צריך',
     'איך מנקים קומקום מאבנית: בחרו נפח וחומר, וקבלו כמה מלח לימון, חומץ או לימון לשים. נסו עכשיו.',
     'איך מנקים קומקום מאבנית', 'הקלידו נפח, בחרו חומר וקבלו כמויות ושלבים.', 'kettle', kettle_w, KETTLE_SECS, KETTLE_FAQ,
     [('/bait/nikuy-mechonat-kvisa/', 'ניקוי מכונת כביסה'), ('/bait/nikuy-mazganim/', 'ניקוי מזגנים'), ('/bait/nikuy-chalonot/', 'ניקוי חלונות'), ('/bait/nikuy-sapot/', 'ניקוי ספות'), ('/bait/shigra/', 'שגרה בבית')])

page('/bait/chituch-perot/', 'gal103c-perot', 'איך לחתוך אננס, אבטיח ומנגו: צפו בשלבים',
     'איך לחתוך אננס, אבטיח ומנגו: בחרו פרי ועקבו אחרי שרטוטים ושלבים ברורים, צעד אחר צעד. נסו עכשיו.',
     'איך לחתוך אננס, אבטיח ומנגו', 'בחרו פרי, עקבו אחרי השרטוטים וסמנו כל שלב.', 'fruit',
     sel('data-fruit', 'איזה פרי חותכים?', [('all', 'כל השלושה'), ('0', 'אננס'), ('1', 'אבטיח'), ('2', 'מנגו')])
     + ''.join('<div data-f="%d">%s</div>' % (i, x) for i, x in enumerate(('<h3>' + s for s in figs.split('<h3>')[1:]))),
     FRUIT_SECS, FRUIT_FAQ,
     [('/bait/matkonim/kinuchei-perot/', 'קינוחי פירות'), ('/kelim/briut/vitamin-c/', 'ויטמין C'), ('/kelim/briut/kaloriot/maachalim/', 'קלוריות במזון'), ('/bait/kniyot/', 'רשימת קניות'), ('/bait/matkonim/ugat-gezer/', 'עוגת גזר')])
