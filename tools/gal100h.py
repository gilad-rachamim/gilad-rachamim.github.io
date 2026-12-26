# -*- coding: utf-8 -*-
"""גל 100, קבוצה h (ילדים ודפים): דגל ישראל, אוריגמי, אותיות באנגלית, בועות סבון, איך לצייר כלב.
הרצה: python -I -X utf8 tools/gal100h.py"""
import math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, FREE, PAGES

g.NEW = g.NEW + ('/limudim/degel-israel/', '/kelim/hadpasa/origami/', '/kelim/hadpasa/otiyot-anglit/',
                 '/bait/buot-sabon/', '/kelim/hadpasa/eich-letzayer-kelev/')
import gal100h_text as t  # אחרי NEW: הקישורים נבדקים בבניית הטקסט


def pick(key, label, opts):
    return ('<label class="g73-l" for="h-%s">%s</label><select id="h-%s" class="g73-in" data-h-pick="%s">%s</select>'
            % (key, label, key, key, ''.join('<option value="%s">%s</option>' % o for o in opts)))


def show(key, val, inner, first):
    return '<div data-h-show="%s:%s"%s>%s</div>' % (key, val, '' if first else ' hidden', inner)


def buttons():
    return '<div class="g73-btns">' + btn('data-h-print', 'הדפסה', True) + '</div>'


def svg(box, body, label, cls='h-fig'):
    return '<svg class="%s" viewBox="%s" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg">%s</svg>' % (cls, box, label, body)


# ---------- דגל ----------
BLUE = '#0038b8'


def tri(cx, cy, r, up):
    s = -1 if up else 1
    pts = [(cx, cy + s * r), (cx - r * math.cos(math.pi / 6), cy - s * r / 2), (cx + r * math.cos(math.pi / 6), cy - s * r / 2)]
    return 'M' + 'L'.join('%.2f %.2f' % q for q in pts) + 'Z'


def flag(outline):
    R, r = 34.5, 34.5 - 11  # רצועה 5.5 ס"מ
    body = '<rect width="220" height="160" fill="#fff" stroke="#000" stroke-width=".8"/>'
    for y in (15, 120):
        body += '<rect x="0" y="%d" width="220" height="25" fill="%s" stroke="%s" stroke-width=".8"/>' % (
            y, '#fff' if outline else BLUE, '#000' if outline else BLUE)
    for up in (True, False):
        body += '<path d="%s%s" fill="%s" fill-rule="evenodd" stroke="%s" stroke-width=".8" fill-opacity="%s"/>' % (
            tri(110, 80, R, up), tri(110, 80, r, up), BLUE, '#000' if outline else BLUE, '0' if outline else '1')
    return svg('-1 -1 222 162', body, 'דגל ישראל לצביעה' if outline else 'דגל ישראל', 'h-flag')


def degel_widget():
    out = pick('mode', 'איזה דגל?', [('color', 'צבעוני'), ('line', 'לצביעה')]) + pick('n', 'כמה דגלים בדף?', [('1', 'דגל אחד'), ('2', 'שניים'), ('4', 'ארבעה')])
    sheet = show('mode', 'color', flag(False), True) + show('mode', 'line', flag(True), False)
    out += '<div class="h-print h-flags" data-h-grid>%s</div>' % ('<div class="h-cell">%s</div>' % sheet)
    return out + buttons()


# ---------- אוריגמי ----------
def poly(pts, fill='#dbe8ff'):
    return '<polygon points="%s" fill="%s" stroke="#123" stroke-width="1.2" stroke-linejoin="round"/>' % (pts, fill)


def dash(d):
    return '<path d="%s" fill="none" stroke="#c4161c" stroke-width="1.6" stroke-dasharray="5 3"/>' % d


def arrow(x1, y1, qx, qy, x2, y2):
    a = math.atan2(y2 - qy, x2 - qx)
    head = ''.join(' L%.1f %.1f M%.1f %.1f' % (x2 - 7 * math.cos(a + d), y2 - 7 * math.sin(a + d), x2, y2) for d in (0.5, -0.5))
    return '<path d="M%s %s Q%s %s %s %s%s" fill="none" stroke="#0a5cff" stroke-width="2"/>' % (x1, y1, qx, qy, x2, y2, head)


RECT = poly('0,0 100,0 100,140 0,140')
PENT = poly('50,0 100,50 100,140 0,140 0,50')
FLAPS = poly('50,0 50,50 0,50', '#bcd2ff') + poly('50,0 100,50 50,50', '#bcd2ff')
CORNERS = (RECT + dash('M50 0V140 M0 50L50 0L100 50') + arrow(8, 10, 45, 6, 45, 44) + arrow(92, 10, 55, 6, 55, 44),
           'מקפלים את שתי הפינות העליונות אל קו האמצע.')
HALF = (RECT + dash('M50 0V140') + arrow(90, 70, 50, 35, 10, 70), 'מקפלים את הדף לחצי לאורך, מחדדים ופותחים.')
WINGS = (poly('0,45 150,45 150,100') + dash('M0 45L150 68') + arrow(120, 98, 140, 75, 120, 52),
         'סוגרים לחצי, ומקפלים כל כנף כלפי מטה לאורך הקו. שתי הכנפיים באותה צורה.')
PLANE = (poly('70,5 135,125 78,112 70,130 62,112 5,125') + '<path d="M70 5V130" stroke="#123" fill="none"/>',
         'פותחים את הכנפיים לקו ישר. מוכן לטיסה.')

MODELS = [
    ('hetz', 'מטוס חץ', '-6 -8 162 150', [
        HALF, CORNERS,
        (PENT + FLAPS + dash('M50 0L0 121 M50 0L100 121') + arrow(5, 70, 35, 65, 46, 90) + arrow(95, 70, 65, 65, 54, 90),
         'מקפלים שוב את שני הצדדים האלכסוניים אל האמצע. החרטום נעשה חד.'),
        (poly('50,0 100,121 100,140 0,140 0,121') + dash('M50 0V140') + arrow(92, 130, 50, 100, 8, 130), 'מקפלים את המטוס לחצי, כשהקיפולים נשארים בחוץ.'),
        WINGS, PLANE]),
    ('daon', 'מטוס דאון', '-6 -8 162 150', [
        HALF, CORNERS,
        (PENT + FLAPS + dash('M0 60H100') + arrow(50, 5, 85, 60, 52, 116), 'מקפלים את החוד כלפי מטה, כך שיישאר רווח קטן מהתחתית.'),
        (poly('0,60 100,60 100,140 0,140') + poly('10,60 90,60 50,120', '#bcd2ff') + dash('M50 60L0 110 M50 60L100 110')
         + arrow(8, 68, 35, 72, 46, 106) + arrow(92, 68, 65, 72, 54, 106), 'מקפלים את שתי הפינות העליונות אל האמצע. החוד הקטן מציץ מתחת.'),
        (poly('50,60 100,110 100,140 0,140 0,110') + poly('43,110 57,110 50,120', '#bcd2ff') + dash('M40 110H60') + arrow(62, 122, 70, 106, 54, 100),
         'מקפלים את החוד הקטן למעלה. הוא נועל את הקיפולים.'),
        WINGS, PLANE]),
    ('kos', 'כוס נייר', '-8 0 116 110', [
        (poly('50,5 95,50 50,95 5,50') + dash('M5 50H95') + arrow(50, 90, 80, 50, 50, 10), 'מתחילים בריבוע, מקפלים לאורך האלכסון ומקבלים משולש.'),
        (poly('0,90 100,90 50,40') + dash('M58.6 90L70.7 60.7') + arrow(96, 86, 70, 45, 33, 60), 'מקפלים את הפינה הימנית אל הצלע השמאלית, כך שהשפה העליונה של הקיפול ישרה.'),
        (poly('0,90 58.6,90 70.7,60.7 50,40') + poly('58.6,90 70.7,60.7 29.3,60.7', '#bcd2ff') + dash('M41.4 90L29.3 60.7') + arrow(4, 86, 30, 45, 67, 60),
         'אותו דבר בצד השני: הפינה השמאלית עוברת ימינה.'),
        (poly('41.4,90 58.6,90 70.7,60.7 29.3,60.7') + poly('29.3,60.7 70.7,60.7 50,40', '#bcd2ff') + dash('M29.3 60.7H70.7') + arrow(50, 43, 70, 55, 52, 80),
         'בראש יש שני דפים: את הקדמי מקפלים קדימה ואת האחורי לאחור.'),
        (poly('41.4,90 58.6,90 70.7,60.7 29.3,60.7') + '<ellipse cx="50" cy="60.7" rx="20.7" ry="6" fill="#fff" stroke="#123"/>',
         'לוחצים קלות בצדדים, והכוס נפתחת.')]),
    ('kelev', 'פרצוף של כלב', '-8 0 116 100', [
        (poly('50,5 95,50 50,95 5,50') + dash('M5 50H95') + arrow(50, 10, 80, 50, 50, 90), 'מקפלים ריבוע לאורך האלכסון, כך שהחוד של המשולש פונה למטה.'),
        (poly('0,20 100,20 50,70') + dash('M28 20L14 34 M72 20L86 34') + arrow(2, 24, 8, 48, 24, 46) + arrow(98, 24, 92, 48, 76, 46),
         'מקפלים את שתי הפינות העליונות באלכסון כלפי מטה. אלה האוזניים.'),
        (poly('28,20 72,20 86,34 50,70 14,34') + poly('28,20 14,34 28,48', '#bcd2ff') + poly('72,20 86,34 72,48', '#bcd2ff') + dash('M38 58H62') + arrow(56, 70, 70, 62, 54, 49),
         'מקפלים למעלה את החוד התחתון של השכבה הקדמית.'),
        (poly('28,20 72,20 86,34 62,58 38,58 14,34') + poly('28,20 14,34 28,48', '#bcd2ff') + poly('72,20 86,34 72,48', '#bcd2ff') + poly('38,58 62,58 50,46', '#fff')
         + '<circle cx="39" cy="34" r="3.5" fill="#123"/><circle cx="61" cy="34" r="3.5" fill="#123"/><ellipse cx="50" cy="47" rx="5" ry="3.5" fill="#123"/>',
         'מציירים עיניים ואף. הכלב מוכן.')]),
]


def ori_widget():
    out = pick('model', 'מה מקפלים?', [(k, n) for k, n, _, _ in MODELS])
    out += '<div class="h-print">'
    for i, (key, name, box, steps) in enumerate(MODELS):
        items = ''.join('<li>%s<p>%s</p></li>' % (svg(box, art, '%s, שלב %d' % (name, n + 1)), text) for n, (art, text) in enumerate(steps))
        out += show('model', key, '<p class="g94-big">%s</p><ol class="h-steps">%s</ol>' % (name, items), i == 0)
    return out + '</div>' + buttons()


# ---------- אותיות באנגלית ----------
def abc_row(txt):
    body = ''.join('<path d="M0 %d H400" stroke="#8aa" stroke-width="%s"%s/>' % (y, w, ' stroke-dasharray="4 4"' if d else '')
                   for y, w, d in ((10, .8, False), (22, .8, True), (55, 1.6, False), (70, .5, True)))
    body += '<text x="6" y="55" font-size="63" fill="#111">%s</text>' % txt
    body += ''.join('<text x="%d" y="55" font-size="63" fill="none" stroke="#777" stroke-width="1" stroke-dasharray="3 2">%s</text>' % (x, txt) for x in (106, 196))
    return ('<svg class="h-row" viewBox="0 0 400 80" role="img" aria-label="%s" direction="ltr" font-family="Arial,Helvetica,sans-serif" '
            'xmlns="http://www.w3.org/2000/svg">%s</svg>' % (txt, body))


def abc_widget():
    out = pick('case', 'מה להדפיס?', [('both', 'גדולות וקטנות'), ('up', 'גדולות בלבד'), ('low', 'קטנות בלבד')])
    out += ('<label class="g73-l" for="h-name">או שם באנגלית (עד 6 אותיות)</label>'
            '<input id="h-name" class="g73-in" data-h-name maxlength="6" dir="ltr" autocomplete="off" placeholder="Noa">')
    rows = ''.join(abc_row('%s %s' % (chr(c), chr(c + 32))) for c in range(65, 91))
    return out + buttons() + '<div class="h-print h-sheet" data-h-abc>%s</div>' % rows


# ---------- בועות ----------
def buot_widget():
    out = ('<label class="g73-l" for="h-cups">כמה כוסות מים?</label><input id="h-cups" class="g73-in" data-h-cups type="number" min="1" max="20" value="2">')
    out += pick('kind', 'איזה בועות?', [('reg', 'רגילות'), ('big', 'ענק')])
    out += pick('sweet', 'מה יש בבית?', [('gly', 'גליצרין'), ('sug', 'סוכר'), ('none', 'אין אף אחד')])
    out += ('<div class="g94-out h-print" aria-live="polite"><p class="g94-big">הכמויות שלכם</p><ul data-h-recipe>'
            '<li>מים: 2 כוסות</li><li>סבון כלים: 4 כפות</li><li>גליצרין: 2 כפות</li><li>מנוחה: שעה לפחות</li></ul></div>')
    return out + buttons()


# ---------- ציור כלב ----------
def c(x, y, r, fill=False):
    return '<circle cx="%s" cy="%s" r="%s"%s/>' % (x, y, r, ' data-f="1"' if fill else '')


def e(x, y, rx, ry, fill=False):
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s"%s/>' % (x, y, rx, ry, ' data-f="1"' if fill else '')


def d(path):
    return '<path d="%s"/>' % path


DOGS = [
    ('gur', 'פרצוף של גור', [
        (c(100, 100, 60), 'עיגול גדול לראש.'),
        (d('M55 62C20 48 12 122 45 135C56 122 54 96 60 78') + d('M145 62C180 48 188 122 155 135C144 122 146 96 140 78'), 'שתי אוזניים שמוטות.'),
        (c(78, 88, 7, True) + c(122, 88, 7, True), 'שתי עיניים עגולות.'),
        (e(100, 126, 28, 22) + e(100, 115, 11, 8, True), 'אליפסה לחוטם ובתוכה אף.'),
        (d('M100 123V135M86 134Q93 143 100 135Q107 143 114 134') + d('M93 140Q100 160 107 140'), 'פה ולשון.')]),
    ('yoshev', 'כלב יושב', [
        (c(100, 60, 36), 'עיגול לראש בחלק העליון של הדף.'),
        (d('M72 38C44 30 40 90 66 92C72 76 70 58 72 38') + d('M128 38C156 30 160 90 134 92C128 76 130 58 128 38'), 'אוזניים משני הצדדים.'),
        (d('M80 93C62 120 52 160 60 182H140C148 160 138 120 120 93'), 'גוף שמתרחב כלפי מטה.'),
        (d('M88 128V178M100 128V178M112 128V178') + e(92, 180, 9, 6) + e(108, 180, 9, 6) + d('M143 168C175 170 182 138 168 120'), 'רגליים קדמיות, כפות וזנב.'),
        (c(87, 54, 4, True) + c(113, 54, 4, True) + e(100, 70, 7, 5, True) + d('M100 75V81M91 80Q100 90 109 80'), 'עיניים, אף ופה.')]),
    ('omed', 'כלב עומד מהצד', [
        (e(118, 112, 55, 30) + c(55, 70, 27), 'אליפסה לגוף ועיגול לראש.'),
        (d('M58 96L70 120M81 66L103 85'), 'שני קווים לצוואר.'),
        (d('M33 57C8 58 8 86 38 89') + d('M60 48C88 42 92 84 74 90C66 80 62 62 60 48'), 'חוטם קדימה ואוזן.'),
        (d('M76 134V178H87V141M96 141V178H107V142M131 141V178H142V140M153 134V178H164V125'), 'ארבע רגליים.'),
        (d('M170 100C192 90 190 66 180 54') + c(47, 65, 3.5, True) + c(17, 70, 5, True) + d('M18 81Q28 87 38 80'), 'זנב, עין, אף ופה.')]),
]


def dog_art(parts, upto):
    old = ''.join(x for x, _ in parts[:upto])
    return '<g class="h-old">%s</g><g class="h-new">%s</g>' % (old, parts[upto][0])


def kelev_widget():
    out = pick('dog', 'איזה כלב מציירים?', [(k, n) for k, n, _ in DOGS])
    out += '<div class="h-print">'
    for i, (key, name, parts) in enumerate(DOGS):
        items = ''.join('<li>%s<p>%d. %s</p></li>' % (svg('0 0 200 200', dog_art(parts, n), '%s, שלב %d' % (name, n + 1), 'h-fig h-draw'), n + 1, text)
                        for n, (_, text) in enumerate(parts))
        items += '<li><div class="h-empty"></div><p>עכשיו אתם: ציירו כאן.</p></li>'
        out += show('dog', key, '<p class="g94-big">%s</p><ol class="h-steps">%s</ol>' % (name, items), i == 0)
    return out + '</div>' + buttons()


def page(path, tool, site, title, desc, h1, sub, crumbs, widget):
    secs, faq = t.PAGES_TEXT[path]
    g.page(path, tool, site, title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal100h')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, '<script src=\\"/assets/gal100h.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\"><link rel=\\"stylesheet\\" href=\\"/assets/gal100h.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'
HAD = [('בית', '/kelim/'), ('להדפסה', '/kelim/hadpasa/')]

if __name__ == '__main__':
    for f in (t.degel, t.ori, t.abc, t.buot, t.kelev):
        f()
    page(t.DEGEL, 'degel-israel', 'limudim', 'דגל ישראל להדפסה ולצביעה: הדפיסו עכשיו',
         'דגל ישראל להדפסה, צבעוני או לצביעה, לפי המידות הרשמיות. דגל אחד, שניים או ארבעה בדף, והסבר לציור נכון.' + END,
         'דגל ישראל להדפסה ולצביעה', 'בוחרים צבעוני או לצביעה, וכמה דגלים בדף.', [('בית', '/kelim/'), ('לימודים', '/limudim/')], degel_widget())
    page(t.ORI, 'origami', 'kelim', 'אוריגמי ומטוס מנייר: איור לכל שלב. קפלו עכשיו',
         'אוריגמי למתחילים: שני מטוסי נייר, כוס ופרצוף של כלב, עם איור והסבר לכל קיפול. אפשר גם להדפיס.' + END,
         'אוריגמי: מטוס מנייר ודגמים קלים', 'בוחרים דגם, ומקפלים לפי האיורים.', HAD, ori_widget())
    page(t.ABC, 'otiyot-anglit', 'kelim', 'אותיות באנגלית להדפסה: גדולות וקטנות. הדפיסו',
         'אותיות באנגלית להדפסה: דף תרגול לכתיבת אותיות גדולות וקטנות על ארבעה קווי עזר, וגם את שם הילד.' + END,
         'אותיות באנגלית להדפסה', 'דף תרגול כתיבה: דוגמה בכל שורה, ואותיות מקווקוות להעתקה.', HAD, abc_widget())
    page(t.BUOT, 'buot-sabon', 'kelim', 'בועות סבון: מתכון לנוזל ביתי. הכינו עכשיו',
         'בועות סבון בבית: מתכון ממים, סבון כלים וגליצרין או סוכר, עם מחשבון כמויות לבועות רגילות וענק.' + END,
         'בועות סבון: מתכון ביתי', 'כותבים כמה כוסות מים, ומקבלים את הכמויות.', [('בית', '/bait/')], buot_widget())
    page(t.KELEV, 'eich-letzayer-kelev', 'kelim', 'איך לצייר כלב שלב אחר שלב: ציירו עכשיו',
         'איך לצייר כלב: שלושה ציורים קלים בחמישה שלבים, פרצוף של גור, כלב יושב וכלב עומד. להדפסה.' + END,
         'איך לצייר כלב', 'בוחרים כלב, ומוסיפים בכל שלב את הקווים הכחולים.', HAD, kelev_widget())
