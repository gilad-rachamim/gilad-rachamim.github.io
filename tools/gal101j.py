# -*- coding: utf-8 -*-
"""גל 101, קבוצה j (בריאות): ויטמין E, A, K2, B6 ודפיברילטור.
הרצה: python -I -X utf8 tools/gal101j.py   (משתמש ב-gal97.js וב-gal94b.css הקיימים)"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

PATHS = tuple('/kelim/briut/%s/' % x for x in ('vitamin-e', 'vitamin-a', 'vitamin-k2', 'vitamin-b6', 'defibrillator'))
g.NEW = g.NEW + PATHS
from gal101j_text import PAGES_TEXT, TOOLS, VE, VA, K2, B6, DEF  # אחרי NEW: הקישורים נבדקים בייבוא

NOTE = '<p class="sub">מידע כללי ממקורות רפואיים, לא ייעוץ אישי. לפני תוסף, תרופה או החלטה: שואלים רופא או רוקח.</p>'

def page(path, tool, title, desc, h1, sub, crumbs):
    secs, faq = PAGES_TEXT[path]
    t = TOOLS[path]
    w = '<h2 class="g73-h">%s</h2>' % t['h']
    default = {}
    for name, label, opts in t.get('selects', []):
        default[name] = opts[0][0]
        w += ('<label class="g73-l" for="g101j-%s">%s</label><select id="g101j-%s" class="g73-in" data-gal97-f="%s">%s</select>'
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
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal101j')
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
        (VE, 'vitamin-e', 'ויטמין E: מינון, מקורות וחוסר. בדקו עכשיו',
         'ויטמין E: בחרו גיל וראו כמה מומלץ, באילו מזונות הוא נמצא ומה הגבול העליון בתוסף. בדקו את הנתונים עכשיו.', 'ויטמין E',
         'בוחרים גיל, ורואים כמה מומלץ ביום ומתי צריך להיזהר.'),
        (VA, 'vitamin-a', 'ויטמין A: מינון, מקורות ועודף. בדקו עכשיו',
         'ויטמין A: בחרו קבוצה וקבלו את הכמות היומית, אזהרות לגבי כבד והיריון וסימני חוסר. בדקו עכשיו.', 'ויטמין A',
         'בוחרים קבוצה, מסמנים מה נוגע אליכם, ומקבלים תשובה קצרה.'),
        (K2, 'vitamin-k2', 'ויטמין K2: כמה צריך ובאיזה מזון. בדקו עכשיו',
         'ויטמין K2: מה ההבדל מ־K1, באילו מזונות הוא נמצא, מה עם קומדין וכמה מומלץ. בחרו גיל ובדקו עכשיו.', 'ויטמין K2',
         'בוחרים קבוצה, ומקבלים את הכמות ואת הדגלים האדומים.'),
        (B6, 'vitamin-b6', 'ויטמין B6: מינון, עודף ונימול. בדקו עכשיו',
         'ויטמין B6: כמה צריך ביום, מתי תוסף עלול לגרום נימול ומה הגבול העליון. בדקו את התוסף שלכם עכשיו.', 'ויטמין B6',
         'בוחרים גיל וכמות מתוספים, ורואים אם אתם בטווח.'),
        (DEF, 'defibrillator', 'דפיברילטור: איך משתמשים ואיפה חובה. קראו עכשיו',
         'דפיברילטור: שלבי השימוש וההחייאה, מיקום המדבקות ואיפה חובה להציב לפי החוק. קראו והתכוננו עכשיו.', 'דפיברילטור',
         'בוחרים מי הנפגע, ומקבלים כרטיס פעולה קצר להדפסה.')):
        d = desc + END
        print(path, 'desc', len(d), 'title', len(title))
        assert 130 <= len(d) <= 155, (path, len(d))
        page(path, tool, title, d, h1, sub, BR)
