# -*- coding: utf-8 -*-
"""גל 109ג: זכר למחצית השקל, קמחא דפסחא.
הרצה: python -I -X utf8 tools/gal109c.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109c_text import *

FREE = ('המחשבון בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/kodesh/machatzit-hashekel/', '/kodesh/kimcha-depischa/']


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
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": [['הלכה', '/kodesh/halacha/']],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109c.css">' + ld(faq),
            "foot": '<script src="/assets/gal109c.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109c>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def num(i, label, val, step='1', ph=''):
    return ('<label class="g109c-l" for="%s">%s<input id="%s" type="number" inputmode="decimal" min="0" step="%s" value="%s" placeholder="%s"></label>'
            % (i, label, i, step, val, ph))


OUT = ('<p class="g73-status g109c-out" aria-live="polite">%s</p>'
       '<p><button type="button" class="g73-b g109c-copy">העתקת הסיכום</button></p>')

half_w = ('<div data-calc="half">' + num('g109c-ppl', 'כמה בני בית', '4')
          + '<label class="g109c-l" for="g109c-way">לפי איזה מנהג<select id="g109c-way"><option value="three">שלושה מטבעות של חצי שקל</option>'
            '<option value="one">מטבע אחד של חצי שקל</option><option value="silver">שווי כסף טהור</option></select></label>'
          + '<div class="g109c-silver" hidden>' + num('g109c-gram', 'משקל כסף לאדם (גרם)', '9.6', '0.1')
          + num('g109c-price', 'מחיר גרם כסף היום (₪)', '', '0.01', 'הזינו מחיר')
          + '<label class="g109c-c"><input type="checkbox" id="g109c-vat"> להוסיף מע״מ 18%</label></div>'
          + OUT % 'לארבעה בני בית, שלושה מטבעות לכל אחד: 12 מטבעות, 6.00 ₪.' + '</div>')

kim_w = ('<div data-calc="kim">' + num('g109c-kppl', 'כמה נפשות', '5') + num('g109c-meal', 'עלות לסעודה לאדם (₪)', '', '1', 'בחרו סכום')
         + num('g109c-meals', 'כמה סעודות', '1') + num('g109c-extra', 'תוספת קבועה, למשל למצות (₪)', '0')
         + OUT % 'הזינו עלות לסעודה וקבלו את הסכום.' + '</div>')

page('/kodesh/machatzit-hashekel/', 'gal109c-shekel', 'זכר למחצית השקל: כמה זה? חשבו לכל המשפחה',
     'זכר למחצית השקל: מחשבון לפי בני בית ומנהג. שלושה מטבעות או שווי כסף לכולם, ומתי נותנים. חשבו עכשיו.',
     'זכר למחצית השקל', 'בחרו כמה בני בית ומנהג, וקבלו את הסכום לפני פורים.', half_w, HALF_SECS, HALF_FAQ,
     [('/kodesh/purim-halacha/', 'הלכות פורים'), ('/kodesh/tzom/taanit-esther/', 'תענית אסתר'), ('/kodesh/parasha/ki-tisa/', 'פרשת כי תשא'),
      ('/kodesh/maaser/', 'מעשר כספים'), ('/kodesh/kimcha-depischa/', 'קמחא דפסחא')])

page('/kodesh/kimcha-depischa/', 'gal109c-kimcha', 'קמחא דפסחא (מעות חטים): כמה נותנים? חשבו סכום',
     'קמחא דפסחא ומעות חטים: מחשבון תרומה לפי נפשות ועלות סעודה, מי חייב, כמה נותנים ולמי. חשבו ותרמו.',
     'קמחא דפסחא', 'חשבו סכום תרומה לפסח לפי היכולת שלכם.', kim_w, KIM_SECS, KIM_FAQ,
     [('/kodesh/matai-pesach/', 'מתי פסח'), ('/bait/kniyot/pesach/', 'קניות לפסח'), ('/kodesh/bdikat-chametz/', 'בדיקת חמץ'),
      ('/kodesh/maaser/', 'מעשר כספים'), ('/kodesh/machatzit-hashekel/', 'זכר למחצית השקל')])
