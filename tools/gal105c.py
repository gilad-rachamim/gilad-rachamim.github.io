# -*- coding: utf-8 -*-
"""גל 105ג: חוקי ניוטון, מצבי צבירה, חוף קליה, גן לאומי קיסריה.
הרצה: python -I -X utf8 tools/gal105c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal105c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, kind, widget, secs, faq, links):
    assert 80 <= len(desc) <= 115, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    site = 'kelim' if path.startswith('/kelim/') else 'limudim'
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/kelim/' if site == 'kelim' else '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal105c.css">' + ld(faq),
            "foot": '<script src="/assets/gal105c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g105c="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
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


def sel(attr, label, opts):
    return '<label class="g73-l">%s<select class="g73-in" %s>%s</select></label>' % (
        label, attr, ''.join('<option value="%s">%s</option>' % o for o in opts))


def num(attr, label, val, extra=''):
    return '<label class="g73-l">%s<input class="g73-in" type="number" inputmode="decimal" dir="ltr" value="%s" %s %s></label>' % (label, val, attr, extra)


def status(t, attr='data-status'):
    return '<p class="g73-status" %s aria-live="polite">%s</p>' % (attr, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g105c-q" data-q="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'data-score')


def checks(items):
    return '<ul class="g105c-list">%s</ul>' % ''.join('<li><label><input type="checkbox" checked> <span>%s</span></label></li>' % i for i in items)


newton_w = (sel('data-mode', 'מה מחשבים?', [('F', 'כוח'), ('a', 'תאוצה'), ('m', 'מסה')])
            + '<div class="g105c-row">' + num('data-x', '<span data-lx>מסה בק"ג</span>', 20) + num('data-y', '<span data-ly>תאוצה במ/ש²</span>', 2) + '</div>'
            + status('F = m · a = 20 · 2 = 40 ניוטון')
            + quiz('חידון: איזה חוק פועל כאן?', ['ראשון', 'שני', 'שלישי'], [
                ('הנוסעים נזרקים קדימה בבלימה', 0), ('עגלה ריקה מאיצה מהר יותר מעגלה מלאה באותה דחיפה', 1),
                ('טיל עולה כשהוא פולט גזים כלפי מטה', 2), ('דיסקית על קרח חלק ממשיכה להחליק', 0), ('שחיין דוחף את הקיר ונע קדימה', 2)]))

matter_w = (sel('data-sub', 'איזה חומר?', [('0,100,water', 'מים'), ('-38.8,357,hg', 'כספית'), ('-114,78,et', 'אתנול'), ('1538,2860,fe', 'ברזל'), ('-210,-196,n2', 'חנקן'), ('-78.5,-78.5,co2', 'פחמן דו-חמצני')])
            + num('data-t', 'טמפרטורה במעלות צלזיוס', 25, 'step="1"')
            + '<input type="range" min="-250" max="3000" step="1" value="25" data-r aria-label="מחוון טמפרטורה" style="width:100%">'
            + status('ב-25 מעלות מים הם נוזל.')
            + quiz('חידון: איך קוראים למעבר?', ['התכה', 'עיבוי', 'המראה', 'קיפאון'], [
                ('טיפות מופיעות על בקבוק קר', 1), ('שוקולד נמס בכיס', 0), ('קרח יבש נעלם בלי שלולית', 2), ('מים בתבנית הופכים לקוביות', 3), ('המראה במקלחת מתכסה אדים', 1)]))

kalia_w = (sel('data-plan', 'איזה מסלול?', [('all', 'הכל כלול'), ('entry', 'כניסה בלבד')])
           + '<div class="g105c-row">' + num('data-ad', 'מעל גיל 13', 2, 'min="0"') + num('data-kid', 'ילדים 3 עד 12', 2, 'min="0"')
           + num('data-red', 'זכאים להנחה (מעל 13)', 0, 'min="0"') + '</div>'
           + '<div class="g105c-row" data-extra hidden>' + num('data-car', 'רכבים (חניה ליום)', 1, 'min="0"') + num('data-chair', 'כיסאות', 0, 'min="0"')
           + num('data-umb', 'שמשיות', 0, 'min="0"') + num('data-sh', 'נסיעות שאטל לאדם', 0, 'min="0"') + '</div>'
           + status('דוגמה: 2 מבוגרים ו-2 ילדים, הכל כלול: 160 ש"ח.')
           + '<h2>רשימת ציוד להדפסה</h2>' + checks(['בגד ים ישן', 'נעלי מים', 'מגבת', 'כובע וקרם הגנה', 'הרבה מים לשתייה', 'בגדים להחלפה', 'שקית לבגדים רטובים', 'אוכל לפי כללי המקום', 'תעודה להנחה'])
           + '<div class="g73-btns"><button type="button" class="g73-b g73-main" data-print="ציוד לחוף קליה">הדפסת הרשימה</button></div>')

caes_w = ('<div class="g105c-row">' + num('data-p="46"', 'מבוגרים', 2, 'min="0"') + num('data-p="27"', 'ילדים וחיילים', 2, 'min="0"')
          + num('data-p="39"', 'סטודנטים', 0, 'min="0"') + num('data-p="23"', 'אזרחים ותיקים', 0, 'min="0"') + '</div>'
          + status('דוגמה: 2 מבוגרים ו-2 ילדים: 146 ש"ח.')
          + '<h2>מסלול להדפסה</h2>' + checks(['חניה דרומית', 'התיאטרון הרומי', 'ההיפודרום', 'בית המרחץ והפסיפסים', 'הנמל', 'מרכז המבקרים', 'חומות העיר והשער'])
          + '<div class="g73-btns"><button type="button" class="g73-b g73-main" data-print="מסלול בגן לאומי קיסריה">הדפסת המסלול</button></div>')

page('/limudim/chukei-newton/', 'gal105c-newton', 'חוקי ניוטון: הסבר, מחשבון F=ma וחידון. נסו כאן',
     'חוקי ניוטון בהסבר פשוט: שלושת החוקים, דוגמאות, מחשבון F=ma וחידון קצר. חשבו כוח ונסו עכשיו.',
     'חוקי ניוטון', 'הקלידו שני נתונים, קבלו את השלישי, ובדקו את עצמכם בחידון.', 'newton', newton_w, NEWTON_SECS, NEWTON_FAQ,
     [('/limudim/nuschaot-fizika/', 'נוסחאות בפיזיקה'), ('/limudim/distance/', 'מרחק'), ('/limudim/shipua/', 'שיפוע'), ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/machshevon/', 'מחשבון')])

page('/limudim/matzavei-tzvira/', 'gal105c-tzvira', 'מצבי צבירה: מוצק, נוזל, גז ומעברים. נסו כאן',
     'מצבי צבירה: הזיזו את הטמפרטורה וראו אם החומר מוצק, נוזל או גז. כולל שמות המעברים וחידון. נסו עכשיו.',
     'מצבי צבירה', 'בחרו חומר, שנו טמפרטורה וראו באיזה מצב הוא.', 'matter', matter_w, MATTER_SECS, MATTER_FAQ,
     [('/limudim/tavla-mahzorit/', 'טבלה מחזורית'), ('/limudim/fotosinteza/', 'פוטוסינתזה'), ('/limudim/elektroshliliyut/', 'אלקטרושליליות'), ('/limudim/nuschaot-fizika/', 'נוסחאות בפיזיקה'), ('/limudim/guf-haadam/', 'גוף האדם')])

TL = [('/kelim/tiyulim/', 'כלים לטיולים'), ('/kelim/tiyulim/tziyud/', 'ציוד לטיול'), ('/kelim/tiyulim/ochel/', 'אוכל לטיול'),
      ('/kelim/tiyulim/hotzaot/', 'חלוקת הוצאות'), ('/kelim/tiyulim/maslul/', 'תכנון מסלול')]

page('/kelim/tiyulim/chof-kalia/', 'gal105c-kalia', 'חוף קליה: מחירים, שעות ומחשבון. חשבו כאן',
     'חוף קליה בים המלח: מחירים, שעות ומה להביא. חשבו כמה תעלה הכניסה למשפחה והדפיסו רשימה עכשיו.',
     'חוף קליה', 'חשבו את מחיר הביקור והדפיסו רשימת ציוד. נבדק ב-27.12.2026.', 'kalia', kalia_w, KALIA_SECS, KALIA_FAQ, TL)

page('/kelim/tiyulim/gan-leumi-caesarea/', 'gal105c-caesarea', 'גן לאומי קיסריה: מחירים, שעות ומסלול. הדפיסו כאן',
     'גן לאומי קיסריה: מחירי כניסה, שעות, חניה ומה רואים. חשבו כרטיסים למשפחה והדפיסו מסלול עכשיו.',
     'גן לאומי קיסריה', 'חשבו כרטיסים והדפיסו מסלול. נבדק ב-27.12.2026.', 'caes', caes_w, CAES_SECS, CAES_FAQ, TL)
