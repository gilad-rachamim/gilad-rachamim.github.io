# -*- coding: utf-8 -*-
"""גל 110ג: תפילה לשמירה, גלות בבל. הרצה: python -I -X utf8 tools/gal110g.py"""
import html, io, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal110g_text import *

SEF = json.load(io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal110g_sefaria.json'), encoding='utf-8'))
OWN = ['/kodesh/tefilot/shmira/', '/limudim/galut-bavel/']


def body(b):
    if isinstance(b, str):
        return p(b)
    if isinstance(b, tuple) and isinstance(b[0], list):
        return '<div style="overflow-x:auto">%s</div>' % table(b[0], b[1:])
    return ul(*b)


def page(path, tool, title, desc, h1, sub, crumbs, widget, secs, faq, links):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 60, (path, len(title))
    for u, _ in links:
        assert u in OWN or os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    faq = faq + [('הדף בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')]
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal73h.css">'
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal110g.css">' + ld(faq),
            "foot": '<script src="/assets/gal110g.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73 g110g-tool" data-g110g>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def block(key, name, ref, verses, default):
    return ('<div class="g110g-psalm" data-k="%s"%s><h3>%s</h3><p class="g110g-ref">%s</p><p class="g110g-text">%s</p></div>'
            % (key, '' if default else ' hidden', name, ref, ' '.join(verses)))


PARTS = [('p9017', 'ויהי נועם', 'תהילים צ׳, י״ז', False), ('p91', 'תהילים צ״א', 'יושב בסתר עליון', True),
         ('p121', 'תהילים קכ״א', 'שיר למעלות', True), ('p3', 'תהילים ג׳', 'מזמור לדוד', False),
         ('koh', 'ברכת כהנים', 'במדבר ו׳, כ״ד–כ״ו', False), ('mal', 'המלאך הגואל', 'בראשית מ״ח, ט״ז', False)]

sh = ('<label class="g110g-l" for="g110g-mode">למה השמירה<select id="g110g-mode">'
      '<option value="p91,p121">שמירה כללית</option><option value="p91,p3">לפני השינה</option>'
      '<option value="p121">לפני דרך</option><option value="koh,mal,p121">על ילד</option></select></label>'
      '<div class="g110g-names"><label class="g110g-l" for="g110g-name">שם (לא חובה)<input id="g110g-name" type="text" maxlength="40" autocomplete="off"></label>'
      '<label class="g110g-l" for="g110g-sex">בן או בת<select id="g110g-sex"><option>בן</option><option>בת</option></select></label>'
      '<label class="g110g-l" for="g110g-mom">שם האם (לא חובה)<input id="g110g-mom" type="text" maxlength="40" autocomplete="off"></label></div>'
      '<fieldset class="g110g-pick"><legend>מה יופיע בגיליון</legend>'
      + ''.join('<label class="g110g-c"><input type="checkbox" value="%s"%s> %s</label>' % (k, ' checked' if d else '', n) for k, n, _, d in PARTS)
      + '</fieldset><p><button type="button" class="g73-b g110g-print">הדפסה או שמירה כ־PDF</button></p>'
      '<div class="g110g-sheet" aria-live="polite"><p class="g110g-for" hidden></p>'
      + ''.join(block(k, n, r, SEF[k], d) for k, n, r, d in PARTS) + '</div>')

gb = ('<h2 class="g110g-h">ציר הזמן: לחצו על תחנה</h2><ol class="g110g-line">'
      + ''.join('<li><button type="button" class="g110g-ev" aria-expanded="false"><b>%s</b> %s</button><div class="g110g-more" hidden><p>%s</p><p class="g110g-ref">מקור: %s</p></div></li>'
                % (y, t, x, s) for y, t, x, s in EVENTS)
      + '</ol><h2 class="g110g-h">חידון: כמה אתם יודעים</h2><div class="g110g-quiz">'
      + ''.join('<fieldset class="g110g-q" data-a="%d"><legend>%d. %s</legend>%s<p class="g110g-fb" aria-live="polite" data-why="%s"></p></fieldset>'
                % (a, i + 1, q, ''.join('<button type="button" class="g110g-o" data-i="%d">%s</button>' % (j, o) for j, o in enumerate(opts)), html.escape(why))
                for i, (q, opts, a, why) in enumerate(QUIZ))
      + '<p class="g110g-score" aria-live="polite"></p><p><button type="button" class="g73-b g110g-reset">מתחילים מחדש</button></p></div>')

page('/kodesh/tefilot/shmira/', 'gal110g-shmira', 'תפילה לשמירה: תהילים צא וקכא להדפסה, אמרו עכשיו',
     'תפילה לשמירה והגנה: תהילים צ״א, קכ״א וברכת כהנים בניקוד, לפני שינה, דרך או על ילד. הדפיסו עכשיו.',
     'תפילה לשמירה', 'פרקי תהילים ופסוקים לשמירה והגנה, בניקוד, עם שם אם רוצים, להדפסה.',
     [['קודש', '/kodesh/']], sh, SH_SECS, SH_FAQ,
     [('/kodesh/tehillim/sefer/91/', 'תהילים צ״א'), ('/kodesh/tehillim/sefer/121/', 'תהילים קכ״א'), ('/kodesh/tefilat-haderech/', 'תפילת הדרך'),
      ('/kodesh/tefilot/kriat-shema-al-hamita/', 'קריאת שמע על המיטה'), ('/kodesh/tefilot/yeladim/', 'תפילה על הילדים')])

page('/limudim/galut-bavel/', 'gal110g-galut', 'גלות בבל: ציר זמן, חורבן הבית וחידון, שחקו עכשיו',
     'גלות בבל לכיתה: נבוכדנצר, חורבן בית ראשון, גלות יהויכין ושיבת ציון בציר זמן וחידון. שחקו עכשיו.',
     'גלות בבל', 'מתי, מי ולמה: ציר זמן לחיץ וחידון על הגלות מירושלים לבבל.',
     [['לימודים', '/limudim/']], gb, GB_SECS, GB_FAQ,
     [('/limudim/hatzharat-koresh/', 'הצהרת כורש'), ('/kodesh/tzom/tisha-beav/', 'תשעה באב'), ('/kodesh/tzom/asara-betevet/', 'עשרה בטבת'),
      ('/kodesh/tzom/tzom-gedaliah/', 'צום גדליה'), ('/kodesh/tehillim/sefer/137/', 'על נהרות בבל')])
