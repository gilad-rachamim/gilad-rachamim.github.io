# -*- coding: utf-8 -*-
"""גל 106ג: הר געש, צונאמי, מלכי ישראל, מלחמות ישראל.
הרצה: python -I -X utf8 tools/gal106c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal106c_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/har-gaash/', '/limudim/tsunami/', '/limudim/malchei-israel/', '/limudim/milchamot-israel/']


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
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "limudim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['בית', '/limudim/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal106c.css">' + ld(faq),
            "foot": '<script src="/assets/gal106c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g106c="%s">\n<div class="g73-card">%s</div>\n</section>\n\n' % (kind, widget)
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


def status(t, attr='data-status'):
    return '<p class="g73-status" %s aria-live="polite">%s</p>' % (attr, t)


def quiz(title, options, items):
    return '<h2>%s</h2>' % title + ''.join(
        '<div class="g106c-q" data-q="%d"><p>%s</p>%s</div>' % (
            a, q, ''.join('<button type="button" class="g73-b" data-i="%d">%s</button>' % (i, o) for i, o in enumerate(options)))
        for q, a in items) + status('ענו על השאלות וקבלו ניקוד.', 'data-score')


def btns(attr, items):
    return '<div class="g106c-row">%s</div>' % ''.join(
        '<button type="button" class="g73-b" %s="%s" data-t="%s" aria-pressed="false">%s</button>' % (attr, k, t, n) for k, n, t in items)


# --- הר געש: חתך ---
volc_svg = ('<svg class="g106c-svg" viewBox="0 0 320 240" role="img" aria-label="חתך של הר געש">'
            '<rect x="0" y="180" width="320" height="60" fill="#8d6e53"/>'
            '<path data-part="cone" d="M40 180 L140 60 L180 60 L280 180 Z" fill="#a1887f"/>'
            '<ellipse data-part="chamber" cx="160" cy="215" rx="80" ry="20" fill="#e65100"/>'
            '<rect data-part="pipe" x="152" y="62" width="16" height="140" fill="#ff7043"/>'
            '<path data-part="crater" d="M140 60 L160 76 L180 60 Z" fill="#ffca28"/>'
            '<path data-part="side" d="M160 140 L225 118 L232 130 L164 156 Z" fill="#ff8a65"/>'
            '<g data-part="cloud" fill="#9e9e9e"><circle cx="160" cy="34" r="18"/><circle cx="135" cy="28" r="14"/><circle cx="188" cy="26" r="15"/></g></svg>')
volc_w = ('<p>לחצו על חלק כדי לגלות מה הוא עושה.</p>' + volc_svg + btns('data-v', [
    ('chamber', 'תא מאגמה', 'מאגר של סלע מותך מתחת להר. כשהלחץ בו גדל, המאגמה מחפשת דרך החוצה.'),
    ('pipe', 'צינור הזנה', 'הצינור שמוליך את המאגמה מתא המאגמה אל הלוע.'),
    ('crater', 'לוע', 'השקע שבפסגה, הקצה העליון של צינור ההזנה.'),
    ('cone', 'חרוט', 'ההר עצמו: שכבות של לבה, אפר וסלעים שנערמו מהתפרצות להתפרצות.'),
    ('side', 'חרוט טפיל', 'נוצר במדרון כשנפתח צינור הזנה חדש, אחרי שהקודם נסתם.'),
    ('cloud', 'ענן אפר וגזים', 'אפר געשי, קיטור וגזים שנפלטים לאוויר.')]) + status('עדיין לא בחרתם חלק.')
    + quiz('חידון: הר געש', ['מאגמה', 'לבה', 'אפר', 'לוע'], [
        ('סלע מותך מתחת לפני השטח', 0), ('סלע מותך שזורם על פני השטח', 1), ('פתיתים שגודלם עד 2 מילימטר', 2), ('השקע שבפסגת ההר', 3)]))

# --- צונאמי: שלושה שלבים ---
tsu_svg = ('<svg class="g106c-svg" viewBox="0 0 320 160" role="img" aria-label="שלבי גל צונאמי">'
           '<path d="M0 130 L170 130 L320 70 L320 160 L0 160 Z" fill="#c2a26b"/>'
           '<g data-st="1"><path d="M0 70 Q60 62 120 70 T240 72 L314 72 L170 130 L0 130 Z" fill="#2b7bb9"/><path d="M50 130 l12 -14 l12 14 Z" fill="#c62828"/></g>'
           '<g data-st="2" hidden><path d="M0 74 L120 72 Q200 30 250 72 L305 76 L170 130 L0 130 Z" fill="#2b7bb9"/></g>'
           '<g data-st="3" hidden><path d="M0 70 L150 60 Q230 10 320 40 L320 70 L170 130 L0 130 Z" fill="#2b7bb9"/></g>'
           '<rect x="292" y="52" width="14" height="22" fill="#eee"/><path d="M289 52 l10 -10 l10 10 Z" fill="#b71c1c"/></svg>')
tsu_w = ('<p>בחרו שלב וראו מה קורה לגל. האיור סכמטי.</p>' + tsu_svg + btns('data-s', [
    ('1', '1. נוצר בלב ים', 'רעידה בקרקעית דוחפת את המים. בלב ים הגל נמוך, ארוך מאוד ומהיר: 400 עד 1,000 קמ"ש.'),
    ('2', '2. מתקרב לחוף', 'המים רדודים, הגל מאט ומתרומם. לפעמים הים נסוג לפני כן, וזה סימן לעזוב מיד.'),
    ('3', '3. מציף את החוף', 'פני הים עולים והמים חודרים אל היבשה. מתרחקים קילומטר לפחות, או עולים לקומה הרביעית ומעלה.')])
    + status('רעידה בקרקעית דוחפת את המים. בלב ים הגל נמוך, ארוך מאוד ומהיר.')
    + quiz('חידון: מה עושים?', ['מתרחקים מהחוף', 'נשארים באזור הכינוס', 'חוזרים לחוף'], [
        ('הים נסוג פתאום והקרקעית נחשפת', 0), ('הייתה רעידת אדמה חזקה ואתם בחוף', 0), ('עלה גל אחד ונסוג, ואתם באזור כינוס. מה עושים בדקות שאחרי?', 1)]))

# --- מלכים: משחק סידור ---
kings_w = ('<p>בחרו ממלכה, ולחצו על המלכים לפי סדר מלכותם.</p>'
           + '<div class="g106c-row"><button type="button" class="g73-b" data-k="u" aria-pressed="false">הממלכה המאוחדת</button>'
             '<button type="button" class="g73-b" data-k="j" aria-pressed="false">יהודה</button><button type="button" class="g73-b" data-k="i" aria-pressed="false">ישראל</button></div>'
           + '<div class="g106c-row" data-pool></div><ol class="g106c-order" data-order></ol>' + status('בחרו ממלכה כדי להתחיל.')
           + '<script type="application/json" data-kings>%s</script>' % json.dumps(
               {'u': [n for n, _ in UNITED], 'j': [n for n, _ in JUDAH], 'i': [n for n, _ in ISRAEL]}, ensure_ascii=False))

# --- מלחמות: ציר זמן וחידון ---
wars_w = ('<p>לחצו על שנה בציר הזמן.</p>' + '<div class="g106c-line">%s</div>' % ''.join(
    '<button type="button" class="g73-b" data-w="%d" data-t="%s" aria-pressed="false"><b dir="ltr">%s</b> %s</button>' % (i, html.escape('%s, %s. %s' % (n, d, t), quote=True), y, n)
    for i, (y, n, d, t) in enumerate(WARS)) + status('בחרו מלחמה לקבלת פרטים.')
    + quiz('חידון: באיזו שנה?', ['1956', '1967', '1973', '2006'], [
        ('מלחמת יום הכיפורים', 2), ('מבצע קדש', 0), ('מלחמת לבנון השנייה', 3), ('מלחמת ששת הימים', 1)]))

page('/limudim/har-gaash/', 'gal106c-gaash', 'הר געש: מבנה, סוגים וחידון לתלמידים. לחצו ולמדו',
     'הר געש בהסבר פשוט: חתך אינטראקטיבי, לוע ותא מאגמה, סוגי הרי געש וחידון קצר. לחצו על ההר עכשיו.',
     'הר געש', 'לחצו על חלקי ההר, ואז בדקו את עצמכם בחידון.', 'volc', volc_w, VOLC_SECS, VOLC_FAQ,
     [('/limudim/tsunami/', 'צונאמי'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/plaei-tevel/', 'פלאי תבל'), ('/limudim/tavla-mahzorit/', 'טבלה מחזורית')])

page('/limudim/tsunami/', 'gal106c-tsunami', 'צונאמי: איך נוצר ומה עושים בחוף. ראו את השלבים',
     'צונאמי: איך הגל נוצר, הסימנים המוקדמים, הנחיות ההתגוננות בישראל וחידון. עברו על השלבים עכשיו.',
     'צונאמי', 'שלושה שלבים של הגל, ההנחיות הרשמיות וחידון קצר.', 'tsu', tsu_w, TSU_SECS, TSU_FAQ,
     [('/limudim/har-gaash/', 'הר געש'), ('/limudim/matzavei-tzvira/', 'מצבי צבירה'), ('/limudim/chukei-newton/', 'חוקי ניוטון'), ('/limudim/hekef-kadur-haaretz/', 'היקף כדור הארץ'), ('/kelim/tiyulim/', 'כלים לטיולים')])

page('/limudim/malchei-israel/', 'gal106c-malchim', 'מלכי ישראל ויהודה לפי הסדר: טבלה ומשחק. סדרו אותם',
     'מלכי ישראל ויהודה לפי הסדר: טבלאות עם שנות מלוכה, הממלכה המאוחדת ומשחק סידור. נסו לסדר עכשיו.',
     'מלכי ישראל', 'טבלאות של שתי הממלכות ומשחק סידור לתלמידי תנ"ך.', 'kings', kings_w, KINGS_SECS, KINGS_FAQ,
     [('/limudim/milchamot-israel/', 'מלחמות ישראל'), ('/limudim/hatzharat-koresh/', 'הצהרת כורש'), ('/limudim/yamim-bashana/', 'ימים בשנה'), ('/limudim/mispar-romi/', 'מספרים רומיים'), ('/limudim/gemara/', 'גמרא')])

page('/limudim/milchamot-israel/', 'gal106c-milchamot', 'מלחמות ישראל לפי שנים: ציר זמן וחידון. לחצו ולמדו',
     'מלחמות ישראל לפי שנים: תשע המלחמות בציר זמן, תאריכים, מבצעים וחידון קצר. לחצו על שנה עכשיו.',
     'מלחמות ישראל', 'ציר זמן של תשע המלחמות, עם חידון קצר.', 'wars', wars_w, WARS_SECS, WARS_FAQ,
     [('/limudim/milchemet-sheshet-hayamim/', 'מלחמת ששת הימים'), ('/limudim/malchei-israel/', 'מלכי ישראל'), ('/limudim/degel-israel/', 'דגל ישראל'), ('/limudim/hatzharat-balfour/', 'הצהרת בלפור'), ('/limudim/shetach-israel/', 'שטח ישראל'), ('/limudim/yamim-bashana/', 'ימים בשנה')])
