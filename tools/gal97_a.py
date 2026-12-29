# -*- coding: utf-8 -*-
"""גל 97: תעודת לידה, תעודת פטירה, תעודת יושר, תעודת נכה דיגיטלית, סיוע בשכר דירה, מענק מילואים, קרן כספית, ח.פ.
מקורות (נמשכו 26.12.2026): ראו הקישורים בטקסט של כל דף (tools/gal97_text.py).
הרצה: python -I -X utf8 tools/gal97_a.py"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import btn, esc, FREE, PAGES

LEIDA = '/bait/mismachim/teudat-leida/'
PTIRA = '/bait/mismachim/teudat-ptira/'
YOSHER = '/bait/mismachim/teudat-yosher/'
NECHE = '/bait/mismachim/teudat-neche/'
RENT = '/kesef/siyua-schar-dira/'
MIL = '/kelim/miluim/maanak/'
KASPIT = '/kesef/keren-kaspit/'
HP = '/kesef/ma-ze-het-pe/'
g.NEW = g.NEW + (LEIDA, PTIRA, YOSHER, NECHE, RENT, MIL, KASPIT, HP)
from gal97_text import PAGES_TEXT, TOOLS  # אחרי NEW: הקישורים בטקסט נבדקים בייבוא


def page(path, tool, title, desc, h1, sub, crumbs):
    assert 130 <= len(desc) <= 155, (path, len(desc))
    secs, faq = PAGES_TEXT[path]
    t = TOOLS[path]
    fields = t.get('selects', []) + t.get('checks', [])
    w = '<h2 class="g73-h">%s</h2>' % t['h']
    default = {}
    for name, label, opts in t.get('selects', []):
        default[name] = opts[0][0]
        w += ('<label class="g73-l" for="g97-%s">%s</label><select id="g97-%s" class="g73-in" data-gal97-f="%s">%s</select>'
              % (name, label, name, name, ''.join('<option value="%s">%s</option>' % (v, x) for v, x in opts)))
    for name, label, on in t.get('checks', []):
        default[name] = '1' if on else '0'
        w += ('<label class="g94-item"><input type="checkbox" data-gal97-f="%s"%s><span>%s</span></label>'
              % (name, ' checked' if on else '', label))
    names = {f[0] for f in fields}
    for r in t['rules']:
        assert set(r['if']) <= names, (path, r)
    hit = [r for r in t['rules'] if all(default[k] in v for k, v in r['if'].items())]
    total = sum(r.get('sum', 0) for r in hit)
    head = 'סכום אפשרי לפי מה שסימנתם: %s ₪' % format(total, ',') if t.get('sum') else t['head']
    w += ('<div class="g94-out" data-gal97-out aria-live="polite"><p class="g94-big">%s</p><ul>%s</ul></div>'
          % (head, ''.join('<li>%s</li>' % esc(r['t']) for r in hit)))
    w += t.get('after', '')
    w += ('<div class="g73-btns">' + btn('data-gal97-copy', 'העתיקו את התוצאה', True) + btn('data-gal97-print', 'הדפסה') + '</div>'
          '<p class="g73-status" data-gal97-msg aria-live="polite"></p>')
    data = json.dumps({'head': t.get('head', ''), 'sum': bool(t.get('sum')), 'rules': t['rules']}, ensure_ascii=False).replace('<', '\\u003c')
    w += '<script type="application/json" data-gal97-rules>%s</script>' % data
    widget = '<div data-gal97="%s">%s</div>' % (tool, w)
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal97')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal97.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


def back_link(path, target, label):
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    if 'href="%s"' % target in s:
        return
    i = s.find('class="k-sec seo-faq"')
    j = s.rfind('</section>', 0, i) if i > 0 else s.rfind('</section>')
    assert j > 0, path
    s = s[:j] + '<p><a class="gold" href="%s">%s</a></p>\n' % (target, label) + s[j:]
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
    print('linked', path, '->', target)


DOCS = [('בית', '/bait/'), ('מסמכים', '/bait/mismachim/')]
KESEF = [('בית', '/kelim/'), ('כסף', '/kesef/')]

if __name__ == '__main__':
    page(LEIDA, 'teudat-leida', 'תעודת לידה: הוציאו אונליין או בלשכה, כך עושים',
         'תעודת לידה: בדקו עכשיו מי רשאי להזמין ומה להביא. איך מזמינים אונליין או בלשכת האוכלוסין, בלי אגרה. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'תעודת לידה', 'בוחרים בשביל מי ומתי נולדו, ומקבלים מה לעשות ומה להביא.', DOCS)
    page(PTIRA, 'teudat-ptira', 'תעודת פטירה: בדקו מי רשאי והזמינו, כך עושים',
         'תעודת פטירה: בדקו עכשיו מי רשאי להוציא ומה להביא. גם לפטירה בחו"ל או לפני שנים רבות, והכול בלי אגרה. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'תעודת פטירה', 'בוחרים מה הקרבה ואיפה ומתי אירעה הפטירה, ומקבלים את הדרך.', DOCS)
    page(YOSHER, 'teudat-yosher', 'תעודת יושר: הוציאו לחו"ל ודעו מה מותר לדרוש',
         'תעודת יושר (מידע פלילי) לרשות זרה: בדקו עכשיו איך מגישים. הגשה מקוונת או בתחנה, ומתי צריך גם אפוסטיל. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'תעודת יושר', 'בוחרים מי מבקש את התעודה, ומקבלים מה אפשר ואיך.', DOCS)
    page(NECHE, 'teudat-neche', 'תעודת נכה דיגיטלית: בדקו זכאות והפיקו אונליין',
         'תעודת נכה דיגיטלית מביטוח לאומי: בדקו עכשיו אם מגיע לכם. איך מזדהים ומי מקבל כרטיס פלסטיק בדואר. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'תעודת נכה דיגיטלית', 'בוחרים קצבה ומצב, ומקבלים אם מגיעה תעודה ואיזה פטור.', DOCS)
    page(RENT, 'siyua-schar-dira', 'סיוע בשכר דירה: בדקו תנאים והכינו מסמכים',
         'סיוע בשכר דירה: בדקו עכשיו אם אתם עומדים בתנאים. קבוצות זכאות, מסמכים ומה פוסל את חוזה השכירות. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'סיוע בשכר דירה', 'בדיקת תנאים ורשימת מסמכים. לא מחשבון סכום: את הסכום קובע המשרד.', KESEF)
    page(MIL, 'miluim-maanak', 'מענק מילואים: בדקו מה מגיע והגישו בזמן',
         'מענק מילואים מקרן הסיוע: בדקו עכשיו מה מגיע לכם. סכומים מהתקנון, ושימו לב למועד האחרון להגשה: 31.12.26. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'מענק מילואים', 'מסמנים את מה שנכון, ומקבלים אילו מענקים אולי מגיעים ועד מתי מגישים.',
         [('בית', '/kelim/'), ('מילואים', '/kelim/miluim/')])
    page(KASPIT, 'keren-kaspit', 'קרן כספית: בדקו מה זה ומה לשאול לפני שקונים',
         'קרן כספית: בדקו עכשיו איך היא פועלת ומה לשאול לפני שקונים. נזילות, מס ודמי ניהול. אינו ייעוץ השקעות. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'קרן כספית', 'בוחרים מה חשוב לכם, ומקבלים מה לבדוק. אינו ייעוץ השקעות.', KESEF)
    page(HP, 'ma-ze-het-pe', 'מה זה ח.פ: בדקו מספר חברה ומצאו פרטים',
         'מה זה ח.פ: מספר בן 9 ספרות שמזהה חברה. בדקו עכשיו איפה מוצאים אותו. וגם איך מאתרים חברה לפי המספר. מיזם חסד: בחינם, בלי הרשמה ובלי פרסומות.',
         'מה זה ח.פ', 'בוחרים מה צריך לעשות עם המספר, ומקבלים לאן ללכת.', KESEF)
    back_link('/bait/mismachim/tatzhir/', YOSHER, 'תעודת יושר')
    back_link('/bait/mismachim/tzavaa/', PTIRA, 'תעודת פטירה: איך מוציאים')
    back_link('/bait/mismachim/hatzharat-briut/', NECHE, 'תעודת נכה דיגיטלית')
    back_link('/bait/mismachim/heskem-mamon/', LEIDA, 'תעודת לידה')
    back_link('/kelim/miluim/tagmul/', MIL, 'מענק מילואים מקרן הסיוע')
    back_link('/kesef/madregot-mas/', KASPIT, 'קרן כספית: מה זה')
    back_link('/kesef/maam/', HP, 'מה זה ח.פ')
    back_link('/kesef/dmey-avtala/', RENT, 'סיוע בשכר דירה: בדיקת תנאים')
