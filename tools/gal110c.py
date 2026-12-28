# -*- coding: utf-8 -*-
"""גל 110ג: מחזור הדם, חשמל סטטי.
הרצה: python -I -X utf8 tools/gal110c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/machzor-hadam/', '/limudim/chashmal-stati/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110c.css">' + ld(faq),
            "foot": '<script src="/assets/gal110c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110c>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def btn(cls, extra, t):
    return '<button type="button" class="g73-b %s" %s>%s</button>' % (cls, extra, t)


def quiz(qs):
    out = '<h2>חידון</h2>'
    for q, opts, a in qs:
        out += '<div class="g110c-q" data-a="%d"><p>%s</p>%s</div>' % (a, q, ''.join(btn('', 'data-i="%d"' % i, o) for i, o in enumerate(opts)))
    return out + '<p class="g73-status g110c-score" aria-live="polite">ענו על השאלות וקבלו ניקוד.</p>'


# ---------- תרשים מחזור הדם ----------
ST = [('ra', 'עלייה ימנית', 'מקבלת דם דל בחמצן שחזר מהגוף דרך הוורידים הנבובים.'),
      ('rv', 'חדר ימני', 'דוחף את הדם אל עורק הריאה. כאן מתחיל המחזור הקטן.'),
      ('pa', 'עורק הריאה', 'מוביל דם דל בחמצן מהלב אל שתי הריאות.'),
      ('lungs', 'ריאות', 'בנימים שליד הנאדיות הפחמן הדו-חמצני יוצא והחמצן נכנס.'),
      ('pv', 'וריד הריאה', 'מחזיר דם עשיר בחמצן מהריאות אל הלב.'),
      ('la', 'עלייה שמאלית', 'מקבלת את הדם המחומצן ומעבירה אותו לחדר השמאלי. כאן מסתיים המחזור הקטן.'),
      ('lv', 'חדר שמאלי', 'דוחף את הדם אל אבי העורקים. כאן מתחיל המחזור הגדול.'),
      ('ao', 'אבי העורקים', 'העורק הגדול בגוף. ממנו מסתעפים העורקים לכל האיברים.'),
      ('body', 'נימי הגוף', 'חמצן ומזון עוברים אל התאים, ופחמן דו-חמצני ופסולת אל הדם.'),
      ('vc', 'ורידים נבובים', 'הוריד הנבוב העליון והתחתון מחזירים את הדם אל העלייה הימנית.')]


def box(k, x, y, w, h, fill, label):
    return ('<g data-svg="%s"><rect x="%d" y="%d" width="%d" height="%d" rx="10" fill="%s" stroke="#222" stroke-width="2"/>'
            '<text x="%d" y="%d" text-anchor="middle" font-size="15" font-weight="700" fill="#000">%s</text></g>'
            % (k, x, y, w, h, fill, x + w // 2, y + h // 2 + 5, label))


def vessel(k, d, color, ax, ay, rot):
    return ('<g data-svg="%s"><path d="%s" fill="none" stroke="%s" stroke-width="9" stroke-linejoin="round"/>'
            '<path d="M-9 -8 L9 0 L-9 8 Z" fill="%s" stroke="#fff" transform="translate(%d %d) rotate(%d)"/></g>' % (k, d, color, color, ax, ay, rot))


BLUE, RED = '#1e63c9', '#d32f2f'
SVG = ('<svg class="g110c-svg" viewBox="0 0 320 400" role="img" aria-label="תרשים של מחזור הדם הגדול והקטן">'
       + vessel('pa', 'M65 230 H40 V45 H90', BLUE, 40, 120, -90) + vessel('pv', 'M230 45 H280 V170 H255', RED, 280, 105, 90)
       + vessel('ao', 'M255 230 H280 V355 H230', RED, 280, 295, 90) + vessel('vc', 'M90 355 H20 V170 H65', BLUE, 20, 265, -90)
       + box('lungs', 90, 15, 140, 60, '#f8c4c4', 'ריאות') + box('ra', 65, 140, 93, 60, '#bbdefb', 'עלייה ימנית')
       + box('rv', 65, 205, 93, 60, '#bbdefb', 'חדר ימני') + box('la', 162, 140, 93, 60, '#ffcdd2', 'עלייה שמאלית')
       + box('lv', 162, 205, 93, 60, '#ffcdd2', 'חדר שמאלי') + box('body', 90, 325, 140, 60, '#ffe0b2', 'כל הגוף')
       + '<text x="160" y="110" text-anchor="middle" font-size="13" fill="currentColor">מחזור קטן</text>'
       + '<text x="160" y="300" text-anchor="middle" font-size="13" fill="currentColor">מחזור גדול</text></svg>')

blood_w = ('<p>לחצו על תחנה, או עקבו אחרי הדם צעד אחר צעד. אדום: דם עשיר בחמצן. כחול: דם דל בחמצן (סימון בלבד). התרשים סכמטי.</p>' + SVG
           + '<p>' + btn('g110c-next', '', 'לתחנה הבאה') + '</p><div class="g110c-row">'
           + ''.join(btn('g110c-st', 'data-part="%s" data-t="%s" aria-pressed="false"' % (k, t), n) for k, n, t in ST)
           + '</div><p class="g73-status g110c-info" aria-live="polite">לחצו "לתחנה הבאה" כדי להתחיל בעלייה הימנית.</p>'
           + '<h2>משחק: סדרו את מסלול הדם</h2><p>לחצו על התחנות לפי הסדר, החל מהעלייה הימנית.</p><div class="g110c-row g110c-order">'
           + ''.join(btn('', 'data-o="%d"' % i, ST[i][1]) for i in (6, 2, 9, 0, 4, 8, 1, 7, 5, 3))
           + '</div><p class="g73-status g110c-ores" aria-live="polite">עדיין לא התחלתם.</p><p>' + btn('g110c-reset', '', 'להתחיל מחדש') + '</p>'
           + quiz([('מאיזה חלק יוצא הדם אל אבי העורקים?', ['חדר ימני', 'חדר שמאלי', 'עלייה ימנית'], 1),
                   ('איפה הדם קולט חמצן?', ['בריאות', 'בכליות', 'בעלייה השמאלית'], 0),
                   ('איזה כלי נושא דם דל בחמצן?', ['וריד הריאה', 'אבי העורקים', 'עורק הריאה'], 2),
                   ('בתוך איזה כלי יש שסתומים חד-כיווניים?', ['וריד', 'נים', 'נאדית'], 0),
                   ('כמה חללים יש בלב האדם?', ['שניים', 'שלושה', 'ארבעה'], 2)]))


def charge(side):
    nm = 'מטען שמאלי' if side == 'a' else 'מטען ימני'
    return ('<label class="g110c-l" for="g110c-%s">%s<select id="g110c-%s"><option value="1"%s>חיובי (+)</option>'
            '<option value="-1"%s>שלילי (−)</option><option value="0">ניטרלי</option></select></label>'
            % (side, nm, side, ' selected' if side == 'a' else '', ' selected' if side == 'b' else ''))


static_w = ('<p>בחרו מטען לכל כדור, שנו את המרחק, וראו מה קורה. ההדמיה איכותית.</p>' + charge('a') + charge('b')
            + '<label class="g110c-l" for="g110c-d">מרחק בין הכדורים<input id="g110c-d" type="range" min="1" max="3" step="0.5" value="1"></label>'
            + '<svg class="g110c-svg g110c-sim" viewBox="0 0 320 120" role="img" aria-label="שני כדורים טעונים וחצים שמראים את כיוון הכוח">'
            + ''.join('<g id="g110c-%sg" transform="translate(%d 60)"><circle r="22" fill="#d32f2f" stroke="#222" stroke-width="2"/>'
                      '<text y="9" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">+</text></g>' % (s, x) for s, x in (('a', 110), ('b', 210)))
            + '<path id="g110c-fa" fill="#f9a825" stroke="#222"/><path id="g110c-fb" fill="#f9a825" stroke="#222"/></svg>'
            + '<p class="g73-status g110c-out" aria-live="polite">סימנים הפוכים: הכדורים נמשכים זה אל זה.</p>'
            + quiz([('שני מטענים שליליים זה ליד זה. מה יקרה?', ['יימשכו', 'יידחו', 'לא יקרה כלום'], 1),
                    ('מכפילים את המרחק בין שני מטענים נקודתיים. הכוח:', ['קטן פי שניים', 'קטן פי ארבעה', 'גדל פי שניים'], 1),
                    ('משפשפים בלון בשיער. איזה מטען יקבל הבלון?', ['שלילי', 'חיובי', 'אף אחד'], 0),
                    ('באיזה מזג אוויר מצטבר יותר חשמל סטטי?', ['לח', 'גשום מאוד', 'יבש'], 2),
                    ('איזה חלקיק עובר מגוף לגוף בטעינה כזאת?', ['אלקטרון', 'פרוטון', 'נייטרון'], 0)]))

page('/limudim/machzor-hadam/', 'gal110c-dam', 'מחזור הדם הגדול והקטן: תרשים וחידון. שחקו עכשיו',
     'מחזור הדם: תרשים לחיץ של המחזור הגדול והקטן, הלב והעורקים. משחק, סדר התחנות וחידון לתלמידים. שחקו עכשיו.',
     'מחזור הדם', 'עקבו אחרי הדם בלב, בריאות ובגוף, וסדרו את התחנות.', blood_w, BLOOD_SECS, BLOOD_FAQ,
     [('/limudim/maarechet-haneshima/', 'מערכת הנשימה'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haikul/', 'מערכת העיכול'),
      ('/limudim/maarechet-hachisun/', 'מערכת החיסון'), ('/limudim/mivne-hata/', 'מבנה התא')])

page('/limudim/chashmal-stati/', 'gal110c-stati', 'חשמל סטטי: הדמיה, ניסויים וחידון. נסו עכשיו',
     'חשמל סטטי: הדמיית משיכה ודחייה בין מטענים, ניסויים בבית וחידון. הסבר פשוט לילדים, עם תשובות. נסו עכשיו.',
     'חשמל סטטי', 'שחקו עם מטענים, עשו ניסוי בבית ובדקו מה הבנתם.', static_w, STATIC_SECS, STATIC_FAQ,
     [('/limudim/maagal-hashmali/', 'המעגל החשמלי'), ('/limudim/atom/', 'מבנה האטום'), ('/limudim/energia/', 'אנרגיה'),
      ('/limudim/elektroshliliyut/', 'אלקטרושליליות'), ('/limudim/chukei-newton/', 'חוקי ניוטון')])
