# -*- coding: utf-8 -*-
"""גל 100, קבוצה e (לימודים): גוף האדם, מערכת העיכול, שבעת פלאי תבל, כוכבי הלכת.
הרצה: python -I -X utf8 tools/gal100e.py   (משתמש ב-gal97.js וב-gal94b.css הקיימים)"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

g.NEW = g.NEW + ('/limudim/guf-haadam/', '/limudim/maarechet-haikul/', '/limudim/plaei-tevel/', '/limudim/kochvei-halechet/')
from gal100e_text import PAGES_TEXT, TOOLS, GUF, IKUL, PELE, LECHET  # אחרי NEW: הקישורים נבדקים בייבוא


def page(path, tool, title, desc, h1, sub, crumbs):
    secs, faq = PAGES_TEXT[path]
    t = TOOLS[path]
    w = '<h2 class="g73-h">%s</h2>' % t['h']
    default = {}
    for name, label, opts in t.get('selects', []):
        default[name] = opts[0][0]
        w += ('<label class="g73-l" for="g100e-%s">%s</label><select id="g100e-%s" class="g73-in" data-gal97-f="%s">%s</select>'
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
    widget = '<div data-gal97="%s">%s</div>' % (tool, w)
    g.page(path, tool, 'limudim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal100e')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal97.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


LIM = [('בית', '/kelim/'), ('לימודים', '/limudim/')]
END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'

if __name__ == '__main__':
    page(GUF, 'guf-haadam', 'גוף האדם: מערכות ואיברים. בדקו עכשיו',
         'גוף האדם: בחרו מערכת וקבלו איברים, תפקיד ושאלת בדיקה. חומר לימוד ברור, להדפסה.' + END,
         'גוף האדם', 'בוחרים מערכת, ומקבלים כרטיס לימוד עם איברים, תפקיד ושאלה.', LIM)
    page(IKUL, 'maarechet-haikul', 'מערכת העיכול: מהפה ועד הסוף. בדקו עכשיו',
         'מערכת העיכול לפי הסדר: עקבו אחרי המזון מתחנה לתחנה, עם איברי העזר ושאלות לתרגול. נסו עכשיו.' + END,
         'מערכת העיכול', 'בוחרים תחנה במסלול, ורואים מה קורה למזון בכל שלב.', LIM)
    page(PELE, 'plaei-tevel', 'שבעת פלאי תבל: עתיקים וחדשים. קראו עכשיו',
         'שבעת פלאי תבל: בחרו פלא וראו איפה, מתי ומה נשאר ממנו. שתי הרשימות בטבלאות ברורות. נסו עכשיו.' + END,
         'שבעת פלאי תבל', 'בוחרים פלא עתיק או חדש, ומקבלים כרטיס קצר לעבודה.', LIM)
    page(LECHET, 'kochvei-halechet', 'כוכבי הלכת לפי הסדר: נתונים. בדקו עכשיו',
         'כוכבי הלכת לפי הסדר: בחרו כוכב וקבלו קוטר, מרחק, שנה, יום ומספר ירחים, לפי נאס״א. נסו עכשיו.' + END,
         'כוכבי הלכת', 'בוחרים כוכב לכת, ומקבלים את הנתונים שלו בכרטיס אחד.', LIM)
