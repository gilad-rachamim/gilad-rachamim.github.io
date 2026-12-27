# -*- coding: utf-8 -*-
"""גל 108ד: מבנה העין, נשימה תאית.
הרצה: python -I -X utf8 tools/gal108d.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal108d_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/mivne-haayin/', '/limudim/neshima-taait/']
EQ = '<p class="g108d-eq" dir="ltr">C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP</p>'


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 92 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal108d.css">' + ld(faq),
            "foot": '<script src="/assets/gal108d.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g108d>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, bs in secs:
        extra = EQ if h == 'משוואת הנשימה התאית' else ''
        parts = [body(b) for b in bs]
        if extra:
            parts.insert(1, extra)
        out += '<h2>%s</h2>\n  %s\n' % (h, ''.join(parts))
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = out.split('-->', 1)[1]
    n = len(html.unescape(re.sub(r'<script.*?</script>|<[^>]+>', ' ', s, flags=re.S)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= 900 and s.count('<h2') >= 11 and len(faq) >= 8, path


def status(t, cls=''):
    return '<p class="g73-status %s" aria-live="polite">%s</p>' % (cls, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g108d-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'g108d-score')


PRINT_BTN = '<p><button type="button" class="g73-b g108d-print-btn">%s</button></p>'

# --- עין ---
# מקום המספר בתרשים לכל חלק
POS = {'cornea': (68, 120), 'iris': (101, 76), 'pupil': (101, 120), 'lens': (135, 120), 'vitreous': (190, 90),
       'retina': (228, 177), 'macula': (240, 120), 'choroid': (234, 56), 'sclera': (160, 30), 'nerve': (302, 192)}


def eye(cls, numbered):
    s = ('<svg class="%s" viewBox="48 14 280 210" role="img" aria-label="תרשים חתך של העין">'
         '<circle data-svg="sclera" cx="180" cy="120" r="90" fill="#fff" stroke="#9e9e9e" stroke-width="8"/>'
         '<path data-svg="choroid" d="M180 37 A83 83 0 0 1 180 203" fill="none" stroke="#b71c1c" stroke-width="6"/>'
         '<path data-svg="nerve" d="M254 164 L314 198" fill="none" stroke="#f9a825" stroke-width="18"/>'
         '<circle data-svg="vitreous" cx="190" cy="120" r="56" fill="#e3f2fd" stroke="none"/>'
         '<path data-svg="retina" d="M180 45 A75 75 0 0 1 180 195" fill="none" stroke="#ef6c00" stroke-width="7"/>'
         '<circle data-svg="macula" cx="254" cy="120" r="7" fill="#ffeb3b" stroke="#555"/>'
         '<path data-svg="cornea" d="M113 61 Q53 120 113 179" fill="#b3e5fc" fill-opacity=".6" stroke="#0277bd" stroke-width="5"/>'
         '<rect data-svg="pupil" x="111" y="103" width="9" height="34" fill="#111"/>'
         '<path data-svg="iris" d="M115 66 L115 102 M115 138 L115 174" fill="none" stroke="#2e7d32" stroke-width="10"/>'
         '<ellipse data-svg="lens" cx="135" cy="120" rx="13" ry="31" fill="#b2dfdb" stroke="#00695c" stroke-width="2"/>') % cls
    if numbered:
        for i, (k, _, _) in enumerate(PARTS):
            x, y = POS[k]
            s += '<g data-svg="%s"><circle cx="%d" cy="%d" r="10" fill="#fff" stroke="#000"/><text x="%d" y="%d" text-anchor="middle" font-size="12" font-weight="700" fill="#000">%d</text></g>' % (k, x, y, x, y + 4, i + 1)
    return s + '</svg>'


names = [x[1] for x in PARTS]
ORDER = sorted(range(len(PARTS)), key=lambda i: names[i])
opts = '<option value="">בחרו שם</option>' + ''.join('<option value="%s">%s</option>' % (PARTS[i][0], names[i]) for i in ORDER)
label_w = ('<h2>תרגול תיוג: איזה מספר הוא איזה חלק?</h2>' + eye('g108d-svg', True)
           + '<div class="g108d-labels">' + ''.join(
               '<label>%d <select data-key="%s">%s</select></label>' % (i + 1, k, opts) for i, (k, _, _) in enumerate(PARTS))
           + '</div><p><button type="button" class="g73-b g108d-check-labels">בדקו את התיוג</button></p>'
           + status('בחרו שם לכל מספר ולחצו על בדיקה.', 'g108d-labres'))
eye_w = ('<p>לחצו על חלק בתרשים או על שם, וראו איפה הוא ומה תפקידו. החזית משמאל. התרשים סכמטי.</p>'
         + '<div class="g108d-explore">' + eye('g108d-svg', False) + '</div>'
         + '<div class="g108d-row">%s</div>' % ''.join(
             '<button type="button" class="g73-b" data-part="%s" data-t="%s" aria-pressed="false">%s</button>' % (k, html.escape(t, quote=True), n)
             for k, n, t in PARTS)
         + status('עדיין לא בחרתם.', 'g108d-info')
         + label_w
         + quiz('חידון קצר על העין', EYE_QUIZ_OPTS, EYE_QUIZ)
         + PRINT_BTN % 'הדפסת דף לתיוג חלקי העין'
         + '<div class="g108d-print"><h3>מבנה העין: כתבו ליד כל מספר את שם החלק</h3><p>שם: __________</p>' + eye('g108d-svg', True)
         + ''.join('<p>%d. ______________________</p>' % (i + 1) for i in range(len(PARTS))) + '<p>hakelim.com</p></div>')

# --- נשימה תאית ---
CHIPS = [('glu', 'C₆H₁₂O₆'), ('o2', '6O₂'), ('co2', '6CO₂'), ('h2o', '6H₂O'), ('atp', 'ATP'), ('light', 'אור'), ('n2', 'N₂'), ('eth', 'אתנול')]
build_w = ('<p>בנו את המשוואה: בחרו תהליך, בחרו צד, ולחצו על החלקים. לחיצה על חלק שבמשוואה מסירה אותו.</p>'
           '<div class="g108d-row" role="group" aria-label="תהליך">'
           '<button type="button" class="g73-b" data-mode="resp" aria-pressed="true">נשימה תאית</button>'
           '<button type="button" class="g73-b" data-mode="photo" aria-pressed="false">פוטוסינתזה</button></div>'
           '<div class="g108d-row" role="group" aria-label="צד במשוואה">'
           '<button type="button" class="g73-b" data-side="l" aria-pressed="true">מוסיפים לחומרים הנכנסים</button>'
           '<button type="button" class="g73-b" data-side="r" aria-pressed="false">מוסיפים לתוצרים</button></div>'
           '<div class="g108d-build" dir="ltr"><div class="g108d-slot" data-slot="l"></div><span aria-hidden="true">→</span><div class="g108d-slot" data-slot="r"></div></div>'
           '<div class="g108d-row" dir="ltr">' + ''.join('<button type="button" class="g73-b" data-chip="%s">%s</button>' % c for c in CHIPS) + '</div>'
           '<p><button type="button" class="g73-b g108d-check-eq">בדקו את המשוואה</button> <button type="button" class="g73-b g108d-clear">נקו</button></p>'
           + status('המשוואה ריקה.', 'g108d-eqres'))
nesh_w = (build_w
          + quiz('חידון: איפה זה קורה?', ['ציטופלזמה', 'מטריקס', 'ממברנה פנימית', 'כלורופלסט'], [
              ('איפה מתרחשת הגליקוליזה?', 0), ('איפה נמצאת שרשרת העברת האלקטרונים?', 2), ('איפה מתרחש מעגל קרבס?', 1), ('איפה מתרחשת פוטוסינתזה?', 3)])
          + PRINT_BTN % 'הדפסת דף תרגול'
          + '<div class="g108d-print"><h3>נשימה תאית: השלימו</h3><p>שם: __________</p>'
          + '<p>משוואת הנשימה התאית: ______ + ______ → ______ + ______ + אנרגיה</p><p>משוואת הפוטוסינתזה: ______ + ______ + אור → ______ + ______</p>'
          + '<p>שלושת השלבים: 1. ______________ 2. ______________ 3. ______________</p>'
          + '<p>הגליקוליזה מתרחשת ב: ______________</p><p>בתסיסה אצל שמרים נוצרים: ______________</p><p>בשריר בלי מספיק חמצן נוצרת: ______________</p><p>hakelim.com</p></div>')

page('/limudim/mivne-haayin/', 'gal108d-ayin', 'מבנה העין: תרשים, חלקי העין ודף לתיוג. נסו עכשיו',
     'מבנה העין לתלמידים: תרשים לחיץ של כל חלקי העין, תרגול תיוג, חידון ודף להדפסה. תייגו לבד ונסו עכשיו.',
     'מבנה העין', 'לחצו על חלק בתרשים, תייגו לבד, ענו על החידון והדפיסו.', eye_w, EYE_SECS, EYE_FAQ,
     [('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'), ('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/neshima-taait/', 'נשימה תאית'), ('/kelim/briut/bedikat-reiya/', 'בדיקת ראייה'), ('/limudim/fotosinteza/', 'פוטוסינתזה')])

page('/limudim/neshima-taait/', 'gal108d-neshima', 'נשימה תאית: משוואה, שלבים וחידון. נסו עכשיו',
     'נשימה תאית בבהירות: בנו את המשוואה, השוו לפוטוסינתזה והבינו את השלבים והמיטוכונדריה. נסו עכשיו.',
     'נשימה תאית', 'בנו את המשוואה, השוו לפוטוסינתזה ובדקו את עצמכם.', nesh_w, NESH_SECS, NESH_FAQ,
     [('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'), ('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/mivne-haayin/', 'מבנה העין'), ('/limudim/tavla-mahzorit/', 'הטבלה המחזורית')])
