# -*- coding: utf-8 -*-
"""גל 109ז: סוגי עננים, חוזה ורסאי.
הרצה: python -I -X utf8 tools/gal109g.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table
from gal109g_text import *

FREE = ('זה באמת בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')
OWN = ['/limudim/sugei-ananim/', '/limudim/chozeh-versailles/']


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
                    '<link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal109g.css">' + ld(faq),
            "foot": '<script src="/assets/gal109g.js" defer></script>'}
    secs = secs + [('כלים קשורים', [' · '.join(A(*x) for x in links)])]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g73" data-g109g>\n<div class="g73-card">%s</div>\n</section>\n\n' % widget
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


def btn(attrs, t):
    return '<button type="button" class="g73-b" %s>%s</button>' % (attrs, t)


def quiz(options, items):
    return ''.join('<div class="g109g-q" data-a="%d"><p>%s</p>%s</div>' % (
        a, q, ''.join(btn('data-i="%d"' % i, o) for i, o in enumerate(options))) for q, a in items)


# --- עננים ---
def node(k):
    q, opts = TREE[k]
    return '<div class="g109g-node" data-node="%s"%s><p><b>%s</b></p>%s</div>' % (
        k, '' if k == 'start' else ' hidden', q, ''.join(btn('data-go="%s"' % g, t) for t, g in opts))


results = ''.join('<div class="g109g-res" data-res="%s" hidden><p><b>כנראה %s</b> (%s). גובה: %s. %s.</p></div>' % ((k,) + v) for k, v in CLOUDS.items())
cloud_w = ('<p>הסתכלו על ענן, ענו על שאלה או שתיים וקבלו שם. כלי לימודי, לא תחזית.</p>'
           + ''.join(node(k) for k in TREE) + results + '<p>' + btn('data-reset', 'התחלה מחדש') + '</p>'
           + '<h2>חידון עננים</h2>' + quiz(CQOPT, CQUIZ) + status('ענו על השאלות וקבלו ניקוד.', 'g109g-score'))

# --- ורסאי ---
vers_w = ('<p>ציר זמן, כרטיסי סעיפים לפי תחום וחידון. לחצו על תקופה או תחום.</p><h2>ציר זמן</h2><div class="g109g-row" data-group="t">'
          + ''.join(btn('data-f="%s" aria-pressed="%s"' % (k, 'true' if k == 'all' else 'false'), n)
                    for k, n in [('all', 'כל הציר'), ('war', 'המלחמה'), ('talks', 'הוועידה'), ('after', 'אחרי החתימה')])
          + '</div><ol class="g109g-list" data-list="t">' + ''.join('<li data-c="%s"><b>%s</b>: %s</li>' % x for x in TIME) + '</ol>'
          + '<h2>כרטיסי סעיפים</h2><div class="g109g-row" data-group="c">'
          + ''.join(btn('data-f="%s" aria-pressed="%s"' % (k, 'true' if k == 'all' else 'false'), n) for k, n in CATS)
          + '</div><ul class="g109g-list g109g-cards" data-list="c">' + ''.join('<li data-c="%s"><b>%s</b><br>%s</li>' % x for x in CARDS) + '</ul>'
          + '<h2>חידון ורסאי</h2>' + quiz(VQOPT, VQUIZ) + quiz(VQ2OPT, VQ2) + status('ענו על השאלות וקבלו ניקוד.', 'g109g-score'))

page('/limudim/sugei-ananim/', 'gal109g-ananim', 'סוגי עננים: זיהוי לפי שאלות וחידון. לחצו וגלו',
     'סוגי עננים בעברית: קומולוס, סטרטוס, צירוס ועוד, טבלת גבהים, זיהוי ענן וחידון. לחצו וגלו איזה ענן.',
     'סוגי עננים', 'ענו כמה שאלות, זהו את הענן שמעליכם ובדקו את עצמכם בחידון.', cloud_w, CLOUD_SECS, CLOUD_FAQ,
     [('/limudim/har-gaash/', 'הר געש'), ('/limudim/geut-veshefel/', 'גאות ושפל'), ('/limudim/tsunami/', 'צונאמי'),
      ('/limudim/yabashot/', 'יבשות'), ('/limudim/kochvei-halechet/', 'כוכבי הלכת'), ('/limudim/likuy-chama/', 'ליקוי חמה')])

page('/limudim/chozeh-versailles/', 'gal109g-versailles', 'חוזה ורסאי: סעיפים, ציר זמן ותוצאות. למדו ותרגלו',
     'חוזה ורסאי 1919: ציר זמן, כרטיסי סעיפים לפי תחום, תוצאות ההסכם וחידון לתלמידים. לחצו ותרגלו עכשיו.',
     'חוזה ורסאי', 'עברו על ציר הזמן, סננו סעיפים לפי תחום ובדקו את עצמכם.', vers_w, VERS_SECS, VERS_FAQ,
     [('/limudim/milchemet-haolam-harishona/', 'מלחמת העולם הראשונה'), ('/limudim/milchemet-haolam-hashniya/', 'מלחמת העולם השנייה'),
      ('/limudim/hamahapecha-hatzarfatit/', 'המהפכה הצרפתית'), ('/limudim/hatzharat-balfour/', 'הצהרת בלפור'),
      ('/limudim/hamahapecha-hataasiyatit/', 'המהפכה התעשייתית')])
