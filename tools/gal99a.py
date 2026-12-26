# -*- coding: utf-8 -*-
"""גל 99, קבוצה a: נסח טאבו, אישור ניהול ספרים, אישור תושב, הצהרת בריאות לנשק, טופס 135.
הרצה: python -I -X utf8 tools/gal99a.py   (משתמש ב-gal97.js וב-gal94b.css הקיימים)"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

g.NEW = g.NEW + ('/bait/mismachim/nesach-tabu/', '/kesef/ishur-nihul-sfarim/', '/bait/mismachim/ishur-toshav/',
                 '/bait/mismachim/hatzharat-briut-neshek/', '/kesef/tofes-135/')
from gal99a_text import PAGES_TEXT, TOOLS, TABU, SFARIM, TOSHAV, NESHEK, T135  # אחרי NEW: הקישורים נבדקים בייבוא


def page(path, tool, title, desc, h1, sub, crumbs):
    secs, faq = PAGES_TEXT[path]
    t = TOOLS[path]
    w = '<h2 class="g73-h">%s</h2>' % t['h']
    default = {}
    for name, label, opts in t.get('selects', []):
        default[name] = opts[0][0]
        w += ('<label class="g73-l" for="g99-%s">%s</label><select id="g99-%s" class="g73-in" data-gal97-f="%s">%s</select>'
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
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal99a')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal97.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


DOCS = [('בית', '/bait/'), ('מסמכים', '/bait/mismachim/')]
KESEF = [('בית', '/kelim/'), ('כסף', '/kesef/')]
END = ' מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.'

if __name__ == '__main__':
    page(TABU, 'nesach-tabu', 'נסח טאבו: הוציאו אונליין ובדקו מה רשום',
         'נסח טאבו: בדקו איזה נסח להזמין, איך מוציאים אותו אונליין ומה חשוב לבדוק בו קודם.' + END,
         'נסח טאבו', 'בוחרים למה צריך ואיפה הנכס, ומקבלים איזה נסח להזמין ומה להכין.', DOCS)
    page(SFARIM, 'ishur-nihul-sfarim', 'אישור ניהול ספרים וניכוי מס: הורידו ובדקו',
         'אישור ניהול ספרים וניכוי מס במקור: הורידו אונליין, בדקו תוקף ומה חוסם את קבלתו.' + END,
         'אישור ניהול ספרים', 'מסמנים את המצב, ומקבלים את הצעדים להורדת האישור או לבדיקת ספק.', KESEF)
    page(TOSHAV, 'ishur-toshav', 'אישור תושב: בקשו מהעירייה עם המסמכים הנכונים',
         'אישור תושב: בדקו איזה אישור צריך, אילו מסמכים מצרפים ואיך מגישים לרשות, גם טופס 1312.' + END,
         'אישור תושב', 'בוחרים מטרה ומצב מגורים, ומקבלים את רשימת המסמכים והדרך.', DOCS)
    page(NESHEK, 'hatzharat-briut-neshek', 'הצהרת בריאות לנשק: מלאו נכון והגישו',
         'הצהרת בריאות לנשק: בדקו מי רשאי לחתום, אילו שאלות יש בטופס ומתי מגישים אותו למטווח.' + END,
         'הצהרת בריאות לנשק', 'בוחרים מי חותם ומסמנים מה כבר עשיתם, ומקבלים מה חסר.', DOCS)
    page(T135, 'tofes-135', 'טופס 135: הגישו בקשה להחזר מס, שלב אחר שלב',
         'טופס 135: בדקו אם הוא מתאים לכם, מה לצרף ואיך להגיש אונליין. על 2020: עד 31.12.26.' + END,
         'טופס 135', 'בוחרים שנת מס ומסמנים את המצב, ומקבלים אם הטופס מתאים ומה לצרף.', KESEF)
