# -*- coding: utf-8 -*-
"""גל 110ב: הסרת ניקוד, טבלת ASCII.
הרצה: python -I -X utf8 tools/gal110b.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110b_text import *

FREE = ('הכלי בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/kelim/tochen/hasarat-nikud/', '/kelim/machshev/ascii/']


def body(b):
    if isinstance(b, str):
        return b if b.startswith('<div') else p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, crumbs, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 55, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [FREE]
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110b.css">' + ld(faq),
            "foot": '<script src="/assets/gal110b.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g110b>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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
    assert n >= 900 and s.count('<h2') >= 10 and len(faq) >= 8, path


def chk(i, label, on):
    return '<label class="g110b-c"><input type="checkbox" id="%s"%s> %s</label>' % (i, ' checked' if on else '', label)


def btn(i, t):
    return '<button type="button" class="g73-b g110b-b" id="%s">%s</button>' % (i, t)


nik_w = ('<div data-calc="nikud"><label class="g110b-l" for="g110b-in">טקסט עם ניקוד<textarea id="g110b-in" rows="6" dir="rtl" '
         'placeholder="הדביקו כאן טקסט מנוקד">%s</textarea></label>' % GEN
         + '<div class="g110b-row">' + chk('g110b-nik', 'ניקוד', True) + chk('g110b-taam', 'טעמים', True)
         + chk('g110b-maqaf', 'מקף לרווח', False) + chk('g110b-pasuq', 'להסיר סוף פסוק ופסק', False) + '</div>'
         + '<label class="g110b-l" for="g110b-out">טקסט בלי ניקוד<textarea id="g110b-out" rows="6" dir="rtl" readonly></textarea></label>'
         + '<p class="g73-status g110b-stat" aria-live="polite"></p>'
         + '<div class="g110b-row">' + btn('g110b-copy', 'העתקה') + btn('g110b-clear', 'ניקוי התיבה') + btn('g110b-demo', 'טעינת דוגמה') + '</div></div>')

CTRL = ('NUL SOH STX ETX EOT ENQ ACK BEL BS HT LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US').split()
rows = []
for c in range(128):
    ctl = c < 32 or c == 127
    name = 'DEL' if c == 127 else (CTRL[c] if ctl else ('רווח' if c == 32 else html.escape(chr(c))))
    rows.append('<tr data-k="%s" data-c="%d"><td dir="ltr">%s</td><td>%d</td><td dir="ltr">%02X</td><td dir="ltr">%s</td></tr>'
                % ('ctl' if ctl else 'pr', c, name, c, c, format(c, '08b')))
asc_w = ('<div data-calc="ascii"><label class="g110b-l" for="g110b-text">טקסט לקוד<input id="g110b-text" type="text" dir="auto" value="Aa א"></label>'
         '<div style="overflow-x:auto"><table class="g36-table"><thead><tr><th scope="col">תו</th><th scope="col">עשרוני (יוניקוד)</th>'
         '<th scope="col">בתים (hex)</th><th scope="col">בינארי</th></tr></thead><tbody id="g110b-conv"></tbody></table></div>'
         '<label class="g110b-l" for="g110b-bin">בינארי לטקסט<textarea id="g110b-bin" rows="2" dir="ltr" placeholder="01001000 01101001"></textarea></label>'
         '<p class="g73-status" id="g110b-dec" aria-live="polite">התוצאה תופיע כאן.</p>'
         '<div class="g110b-row">' + btn('g110b-copyb', 'העתקת הבינארי') + '</div>'
         '<h3>טבלת ASCII המלאה</h3><div class="g110b-row"><label class="g110b-l" for="g110b-q">חיפוש<input id="g110b-q" type="search" placeholder="תו, מספר או שם"></label>'
         '<label class="g110b-l" for="g110b-f">סוג<select id="g110b-f"><option value="">הכול</option><option value="pr">מודפסים</option>'
         '<option value="ctl">תווי בקרה</option></select></label></div><p id="g110b-count" aria-live="polite">128 תווים</p>'
         '<div class="g110b-scroll"><table class="g36-table"><thead><tr><th scope="col">תו</th><th scope="col">עשרוני</th><th scope="col">hex</th>'
         '<th scope="col">בינארי</th></tr></thead><tbody id="g110b-tbl">' + ''.join(rows) + '</tbody></table></div></div>')

heb = []
for n, cp in enumerate(range(0x5D0, 0x5EB)):
    ch = chr(cp)
    heb.append((ch, 'U+%04X' % cp, str(cp), ' '.join('%02X' % b for b in ch.encode('utf-8')), str(ch.encode('cp1255')[0])))
HEB = '<div style="overflow-x:auto">%s</div>' % table(['אות', 'יוניקוד', 'עשרוני', 'UTF-8 (hex)', 'ISO-8859-8 / 1255'], heb)
asc_secs = [(h, [HEB if b == '__HEB__' else b for b in bs]) for h, bs in ASC_SECS]

page('/kelim/tochen/hasarat-nikud/', 'gal110b-nikud', 'הסרת ניקוד וטעמים: הדביקו טקסט ונקו',
     'הסרת ניקוד וטעמים מטקסט בעברית: הדביקו, בחרו מה למחוק והעתיקו טקסט נקי בלי ניקוד. נסו עכשיו.',
     'הסרת ניקוד', 'מדביקים טקסט מנוקד, ומקבלים אותו בלי ניקוד ובלי טעמים.',
     [['כתיבה ותוכן', '/kelim/tochen/'], ['הסרת ניקוד', None]], nik_w, NIK_SECS, NIK_FAQ,
     [('/kelim/tochen/sfirat-milim/', 'ספירת מילים'), ('/kelim/tochen/hashvaat-tekstim/', 'השוואת טקסטים'),
      ('/kelim/tochen/hipuch-tekst/', 'היפוך טקסט'), ('/kelim/tochen/mikledet-ivrit/', 'מקלדת עברית'),
      ('/kodesh/tikun-korim/', 'תיקון קוראים'), ('/kelim/machshev/ascii/', 'טבלת ASCII')])

page('/kelim/machshev/ascii/', 'gal110b-ascii', 'טבלת ASCII: קוד תווים ובינארי, חפשו והמירו',
     'טבלת ASCII מלאה עם חיפוש, ממיר טקסט לבינארי ובחזרה וטבלת אותיות עבריות ביוניקוד. נסו עכשיו.',
     'טבלת ASCII', 'כל 128 התווים, ממיר לבינארי ובחזרה, ואותיות בעברית ביוניקוד.',
     [['מחשב', '/kelim/machshev/'], ['טבלת ASCII', None]], asc_w, asc_secs, ASC_FAQ,
     [('/kelim/tichnut/bits/', 'ממיר בסיסים וביטים'), ('/kelim/machshev/kod-mors/', 'קוד מורס'), ('/kelim/tochen/ktav-braille/', 'כתב ברייל'),
      ('/kelim/tochen/ktav-starim/', 'כתב סתרים'), ('/kelim/tichnut/', 'כלים לתכנות'), ('/kelim/tochen/hasarat-nikud/', 'הסרת ניקוד')])
