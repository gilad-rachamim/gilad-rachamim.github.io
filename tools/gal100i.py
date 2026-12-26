# -*- coding: utf-8 -*-
"""גל 100, קבוצה i (בריאות כללית): ויטמין D, ויטמין C, B12, לחץ דם נמוך, כולסטרול גבוה.
הרצה: python -I -X utf8 tools/gal100i.py   (משתמש ב-gal97.js וב-gal94b.css הקיימים)"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

PATHS = ('/kelim/briut/vitamin-d/', '/kelim/briut/vitamin-c/', '/kelim/briut/vitamin-b12/',
         '/kelim/briut/lachatz-dam-namuch/', '/kelim/briut/cholesterol-gavoha/')
g.NEW = g.NEW + PATHS
from gal100i_text import PAGES_TEXT, TOOLS, VD, VC, B12, BP, CHOL  # אחרי NEW: הקישורים נבדקים בייבוא

NOTE = '<p class="sub">מידע כללי ממקורות רפואיים, לא ייעוץ אישי. לפני תוסף, תרופה או החלטה: שואלים רופא או רוקח.</p>'

def page(path, tool, title, desc, h1, sub, crumbs):
    secs, faq = PAGES_TEXT[path]
    t = TOOLS[path]
    w = '<h2 class="g73-h">%s</h2>' % t['h']
    default = {}
    for name, label, opts in t.get('selects', []):
        default[name] = opts[0][0]
        w += ('<label class="g73-l" for="g100i-%s">%s</label><select id="g100i-%s" class="g73-in" data-gal97-f="%s">%s</select>'
              % (name, label, name, name, ''.join('<option value="%s">%s</option>' % (v, x) for v, x in opts)))
    for name, label, on in t.get('checks', []):
        default[name] = '1' if on else '0'
        w += ('<label class="g94-item"><input type="checkbox" data-gal97-f="%s"%s><span>%s</span></label>'
              % (name, ' checked' if on else '', label))
    for r in t['rules']:
        assert set(r['if']) <= set(default), (path, r)
    hit = [r for r in t['rules'] if all(default[k] in v for k, v in r['if'].items())]
    w += ('<div class="g94-out" data-gal97-out aria-live="polite"><p class="g94-big">%s</p><ul>%s</ul></div>'
          % (t['head'], ''.join('<li>%s</li>' % esc(r['t']) for r in hit)))
    w += ('<div class="g73-btns">' + btn('data-gal97-copy', 'העתיקו את התוצאה', True) + btn('data-gal97-print', 'הדפסה') + '</div>'
          '<p class="g73-status" data-gal97-msg aria-live="polite"></p>')
    data = json.dumps({'head': t['head'], 'sum': False, 'rules': t['rules']}, ensure_ascii=False).replace('<', '\\u003c')
    w += '<script type="application/json" data-gal97-rules>%s</script>' % data
    w += NOTE
    widget = '<div data-gal97="%s">%s</div>' % (tool, w)
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal100i')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal97.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


BR = [('בית', '/kelim/'), ('בריאות', '/kelim/briut/')]
END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'

if __name__ == '__main__':
    for path, tool, title, desc, h1, sub in (
        (VD, 'vitamin-d', 'ויטמין D: מינון, חוסר ומקורות. בדקו עכשיו',
         'ויטמין D: בחרו גיל וראו כמה מומלץ, מה הגבול העליון, אילו מקורות יש ומי בסיכון לחוסר. בדקו עכשיו.', 'ויטמין D',
         'בוחרים גיל, ורואים כמה מומלץ ביום ומה כדאי לשאול את הרופא.'),
        (VC, 'vitamin-c', 'ויטמין C: כמה צריך ובאילו מזונות. בדקו עכשיו',
         'ויטמין C: בחרו קבוצה וקבלו את הכמות היומית המומלצת, מקורות במזון וגבולות לתוספים. בדקו עכשיו.', 'ויטמין C',
         'בוחרים קבוצה, ורואים את הכמות היומית ואת גבול התוסף.'),
        (B12, 'vitamin-b12', 'ויטמין B12: תסמיני חוסר ומקורות. בדקו עכשיו',
         'ויטמין B12: תסמיני חוסר, מי בסיכון, מקורות במזון ובדיקת דם. סמנו ובדקו מה נוגע אליכם ומה לשאול.', 'ויטמין B12',
         'בוחרים גיל, מסמנים מה נוגע אליכם, ומקבלים תשובה קצרה.'),
        (BP, 'lachatz-dam-namuch', 'לחץ דם נמוך: תסמינים ומה עושים. בדקו עכשיו',
         'לחץ דם נמוך: מאיזה ערך, אילו תסמינים, מה עושים בסחרחורת ומתי פונים מיד לרופא או למד״א. בדקו עכשיו.', 'לחץ דם נמוך',
         'מסמנים מתי זה קורה ומה מרגישים, ומקבלים צעדים ברורים.'),
        (CHOL, 'cholesterol-gavoha', 'כולסטרול גבוה: ערכים ומה עושים. בדקו עכשיו',
         'כולסטרול גבוה: ערכי LDL ו־HDL, מתי להיבדק ואיך להוריד. בחרו פרטים ובדקו מה היעד שלכם ומה לשאול.', 'כולסטרול גבוה',
         'בוחרים מי נבדק ומה הסיכון, ורואים מתי להיבדק ומה היעד.')):
        d = desc + END
        print(path, 'desc', len(d), 'title', len(title))
        assert 130 <= len(d) <= 155, (path, len(d))
        page(path, tool, title, d, h1, sub, BR)
