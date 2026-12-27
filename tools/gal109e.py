# -*- coding: utf-8 -*-
"""גל 109ה: מערכת החיסון, מידות a4.
הרצה: python -I -X utf8 tools/gal109e.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109e_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/maarechet-hachisun/', '/kelim/cheshbon/midot-niyar/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, site, crumbs, tool, title, desc, h1, sub, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109e.css">' + ld(faq),
            "foot": '<script src="/assets/gal109e.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109e>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def status(t, cls=''):
    return '<p class="g73-status %s" aria-live="polite">%s</p>' % (cls, t)


def quiz(options, items):
    return ''.join(
        '<div class="g109e-q" data-a="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items)


def quizbox(title, options, items):
    return '<div class="g109e-quiz"><h2>%s</h2>%s%s</div>' % (title, quiz(options, items), status('ענו וקבלו ניקוד.', 'g109e-score'))


# --- מערכת החיסון ---
steps = '<div class="g109e-row">%s</div>' % ''.join(
    '<button type="button" class="g73-b" data-step="%d" data-t="%s" aria-pressed="%s">%d. %s</button>'
    % (i, html.escape(t, quote=True), 'true' if not i else 'false', i + 1, n) for i, (n, _, t) in enumerate(STAGES))
chart = '<ol class="g109e-flow">%s</ol>' % ''.join(
    '<li%s><span aria-hidden="true">%s</span><b>%s</b></li>' % (' class="hi"' if not i else '', ic, n) for i, (n, ic, _) in enumerate(STAGES))
imm_w = ('<p>בחרו שלב כדי לראות איך הגוף מגיב לפולש. התרשים מפושט, לצורכי לימוד.</p>' + chart + steps
         + status('%s: %s' % (STAGES[0][0], STAGES[0][2]), 'g109e-info')
         + '<p><button type="button" class="g73-b g109e-next">השלב הבא</button></p>'
         + quizbox('משחק: חיסון מולד או נרכש?', ['מולד', 'נרכש'], SORT)
         + quizbox('חידון: מי עושה מה?', ['פגוציטים', 'נוגדנים', 'תאי T מסייעים', 'תימוס'], IQUIZ)
         + '<p><button type="button" class="g73-b g109e-print-btn">הדפסת דף עבודה</button></p>'
         + '<div class="g109e-print"><h3>מערכת החיסון: סדרו את השלבים מ-1 עד %d</h3><p>שם: __________</p>' % len(STAGES)
         + ''.join('<p>____ %s</p>' % STAGES[i][0] for i in (3, 0, 5, 2, 4, 1))
         + '<p>הסבירו במשפט: מהו נוגדן?</p><p>______________________________</p><p>hakelim.com</p></div>')

# --- מידות נייר ---
opts = ''.join('<option value="%s"%s>%s</option>' % (k, ' selected' if k == 'A4' else '', k) for k, _, _ in SIZES)
dpis = ''.join('<option value="%d"%s>%d</option>' % (d, ' selected' if d == 300 else '', d) for d in (72, 96, 150, 200, 300, 600))
sizes_json = html.escape(json.dumps({k: [w, h] for k, w, h in SIZES}), quote=True)
pap_w = ('<div data-paper data-sizes="%s">' % sizes_json
         + '<label class="g109e-l" for="g109e-size">גודל הדף<select id="g109e-size">%s</select></label>' % opts
         + '<label class="g109e-l" for="g109e-dpi">רזולוציה (DPI)<select id="g109e-dpi">%s</select></label>' % dpis
         + '<label class="g109e-l" for="g109e-gsm">משקל הנייר (גרם למ״ר)<input id="g109e-gsm" type="number" inputmode="decimal" min="1" value="80"></label>'
         + '<label class="g109e-c"><input type="checkbox" id="g109e-land"> לרוחב (אופקי)</label>'
         + status('A4: 210 × 297 מ״מ, שהם 21 × 29.7 ס״מ, 8.27 × 11.69 אינץ׳, ו-2480 × 3508 פיקסלים ב-300 DPI. גיליון של 80 גרם שוקל כ-5 גרם.', 'g109e-out')
         + '<p><button type="button" class="g73-b g109e-copy">העתקת המידות</button></p>'
         + '<svg class="g109e-svg" viewBox="0 0 440 440" role="img" aria-label="השוואת גודל הדף הנבחר ל-A4"></svg>'
         + '<p class="g109e-leg">במלבן הצבוע: הגודל שבחרתם. במסגרת המקווקוות: A4.</p>'
         + '<h2>מאיזה גודל לאיזה: אחוזי הקטנה והגדלה</h2>'
         + '<label class="g109e-l" for="g109e-to">להתאים את הגודל שבחרתם אל<select id="g109e-to">%s</select></label>' % opts.replace(' selected', '').replace('value="A3"', 'value="A3" selected')
         + status('מ-A4 אל A3: הגדלה ל-141%.', 'g109e-scale')
         + '<h2>יש לכם מידות ולא שם? מצאו את הגודל</h2>'
         + '<label class="g109e-l" for="g109e-w">צלע אחת (מ״מ)<input id="g109e-w" type="number" inputmode="decimal" min="1"></label>'
         + '<label class="g109e-l" for="g109e-h">צלע שנייה (מ״מ)<input id="g109e-h" type="number" inputmode="decimal" min="1"></label>'
         + status('הזינו שתי צלעות.', 'g109e-find') + '</div>')

page('/limudim/maarechet-hachisun/', 'limudim', [['בית', '/limudim/']], 'gal109e-chisun',
     'מערכת החיסון: תרשים, נוגדנים ותאי דם לבנים. למדו',
     'מערכת החיסון לתלמידים ולילדים: שלבי התגובה, מולד ונרכש, נוגדנים וחידון. לחצו ולמדו איך הגוף מתגונן.',
     'מערכת החיסון: איך הגוף מתגונן', 'עברו שלב אחר שלב, מיינו מולד ונרכש והדפיסו דף עבודה.', imm_w, IMM_SECS, IMM_FAQ,
     [('/limudim/guf-haadam/', 'גוף האדם'), ('/limudim/maarechet-haatzabim/', 'מערכת העצבים'), ('/limudim/maarechet-haneshima/', 'מערכת הנשימה'),
      ('/limudim/maarechet-haikul/', 'מערכת העיכול'), ('/limudim/chameshet-hachushim/', 'חמשת החושים')])

page('/kelim/cheshbon/midot-niyar/', 'kelim', [['כלי חישוב', '/kelim/cheshbon/']], 'gal109e-niyar',
     'מידות a4 בס״מ, מ״מ ופיקסלים, וגם A3 ו-A5. חשבו',
     'מידות a4 ושאר גדלי הנייר: ס״מ, מ״מ, אינץ׳ ופיקסלים לפי DPI, השוואה ואחוזי הגדלה. חשבו עכשיו.',
     'מידות a4, a3, a5 וכל גדלי הנייר', 'בחרו גודל וקבלו מידות, פיקסלים, משקל והשוואה בציור.', pap_w, PAP_SECS, PAP_FAQ,
     [('/kelim/cheshbon/hamara/midot/', 'המרת מידות'), ('/kelim/hadpasa/', 'דפים להדפסה'), ('/kelim/hadpasa/dapei-shurot/', 'דפי שורות'),
      ('/kelim/hadpasa/shelet-ladelet/', 'שלט לדלת'), ('/kelim/cheshbon/midot-televizya/', 'מידות טלוויזיה'), ('/limudim/shetach-malben/', 'שטח מלבן')])
