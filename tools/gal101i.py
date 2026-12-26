# -*- coding: utf-8 -*-
"""גל 101 קבוצה i: פלטת צבעים, לוח תמרורים, מצא את ההבדלים, לוח חילוק, קומבינטוריקה.
הרצה: python -I -X utf8 tools/gal101i.py"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import p, links, btn, esc, FREE, PAGES
import gal101i_text as t

PAL = '/kelim/palettat-tzvaim/'
LUACH = '/limudim/luach-tamrurim/'
HEVD = '/kelim/chashiva/hevdelim/'
CHIL = '/limudim/luach-chiluk/'
KOMBI = '/limudim/kombinatorika/'
g.NEW = g.NEW + (PAL, LUACH, HEVD, CHIL, KOMBI)
LIMUD = [('כלים ללימודים', '/limudim/')]
KELIM = [('כלים', '/kelim/')]


def b(name, label, main=False):
    return btn('data-gal101i-%s' % name, label, main)


def row(*x):
    return '<div class="g73-btns">%s</div>' % ''.join(x)


def out(name, cls='g73-status'):
    return '<p class="%s" data-gal101i-%s aria-live="polite"></p>' % (cls, name)


def field(name, label, attrs):
    return ('<div class="g101i-f"><label class="g73-l" for="g101i-%s">%s</label><input id="g101i-%s" class="g73-in" %s data-gal101i-%s></div>'
            % (name, label, name, attrs, name))


def sel(name, label, opts):
    o = ''.join('<option value="%s">%s</option>' % (esc(v), x) for v, x in opts)
    return ('<div class="g101i-f"><label class="g73-l" for="g101i-%s">%s</label><select id="g101i-%s" class="g73-in" data-gal101i-%s>%s</select></div>'
            % (name, label, name, name, o))


def secs_of(rows, *extra):
    s = [(h, ''.join(x if x.startswith(('<ul', '<ol', '<table', '<div')) else p(x) for x in xs)) for h, xs in rows]
    return s + list(extra)


def page(path, tool, site, title, desc, h1, sub, crumbs, widget, secs, faq, kind):
    assert 85 <= len(desc) <= 112, (path, len(desc))
    widget = '<div class="g73-card" data-gal101i="%s">%s</div>' % (kind, widget)
    g.page(path, tool, site, title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal101i')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal101i.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal101i.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


def palette():
    widget = ('<div class="g101i-grid">' + field('pick', 'צבע בסיס', 'type="color" value="#1e6fd9"')
              + field('hex', 'או קוד HEX', 'type="text" dir="ltr" maxlength="7" value="#1e6fd9"')
              + sel('mode', 'סוג ההרמוניה', [('mono', 'גוונים של צבע אחד'), ('near', 'צבעים שכנים'), ('comp', 'משלימים'),
                                           ('split', 'משלים מפוצל'), ('tri', 'משולש'), ('quad', 'מרובע')]) + '</div>'
              + '<div class="g101i-sw" data-gal101i-sw></div>'
              + row(b('rand', 'צבע אקראי', True), b('css', 'העתיקו כ-CSS')) + out('msg')
              + '<h2 class="g73-h">בודק ניגודיות</h2><div class="g101i-grid">'
              + field('fg', 'צבע הטקסט', 'type="color" value="#1a1a1a"') + field('bg', 'צבע הרקע', 'type="color" value="#ffffff"') + '</div>'
              + '<p class="g101i-demo" data-gal101i-demo>כך ייראה הטקסט על הרקע שבחרתם.</p>' + out('ratio'))
    secs = secs_of(t.PALETTE_SECS, ('עוד כלים לעיצוב', links(('/kelim/', 'כל הכלים'), ('/kelim/hadpasa/', 'דפים להדפסה'), ('/kelim/hadpasa/dapei-tzvia/', 'דפי צביעה'))))
    page(PAL, 'palettat-tzvaim', 'kelim', 'פלטת צבעים: צרו והעתיקו קוד HEX, נסו עכשיו',
         'פלטת צבעים מצבע בסיס אחד: שש הרמוניות, העתקת קוד HEX או CSS ובדיקת ניגודיות לטקסט. נסו עכשיו.',
         'פלטת צבעים: יוצר פלטה עם קודי HEX', 'בוחרים צבע אחד ומקבלים פלטה שלמה, עם בדיקה שאפשר לקרוא.', KELIM, widget, secs, t.PALETTE_FAQ, 'pal')


def luach():
    groups, tables = [], []
    for key, name, intro, rows in t.SIGNS:
        items = [r.split('|', 1) for r in rows.split('\n')]
        groups.append((key, name))
        body = ''.join('<tr><td>%s</td><td>%s</td></tr>' % (n, m) for n, m in items)
        tables.append('<details class="g101i-d" data-gal101i-group="%s"%s><summary>%s</summary><p>%s</p><table class="g101i-t"><thead><tr><th>מספר</th><th>משמעות</th></tr></thead><tbody>%s</tbody></table></details>'
                      % (key, ' open' if key == 'kdima' else '', name, intro, body))
    widget = ('<div class="g101i-grid">' + field('q', 'חפשו לפי מספר או מילה', 'type="search" placeholder="למשל 302 או חניה"')
              + sel('cat', 'משפחה', [('', 'כל המשפחות')] + groups) + '</div>' + out('count')
              + '<h2 class="g73-h">חידון תמרורים</h2><p class="g101i-q" data-gal101i-quest>לחצו "שאלה חדשה" ונסו לזהות את התמרור.</p>'
              + '<div class="g101i-opts" data-gal101i-opts></div>' + row(b('next', 'שאלה חדשה', True)) + out('msg')
              + ''.join(tables))
    secs = secs_of(t.LUACH_SECS, ('עוד לימוד', links(('/limudim/teoria/', 'תרגול תאוריה'), ('/limudim/', 'כל כלי הלימוד'))))
    page(LUACH, 'luach-tamrurim', 'kelim', 'לוח תמרורים: חפשו תמרור ובדקו את עצמכם עכשיו',
         'לוח תמרורים לפי משפחות: אזהרה, הוריה, זכות קדימה, איסור ומודיעין, עם חיפוש וחידון. בדקו עכשיו.',
         'לוח תמרורים עם חיפוש וחידון', 'מחפשים תמרור לפי מספר או מילה, ואז בוחנים את עצמכם.', LIMUD, widget, secs, t.LUACH_FAQ, 'luach')


def hevdelim():
    widget = (sel('level', 'כמה הבדלים?', [('3', '3 הבדלים: קל'), ('5', '5 הבדלים: בינוני'), ('7', '7 הבדלים: קשה')])
              + '<p class="g101i-bar"><span data-gal101i-left>נמצאו 0 מתוך 3</span> · <span data-gal101i-time>0:00</span></p>'
              + '<div class="g101i-pics"><div data-gal101i-a></div><div data-gal101i-b></div></div>'
              + row(b('new', 'ציור חדש', True), b('hint', 'רמז')) + out('msg'))
    secs = secs_of(t.HEVDELIM_SECS, ('עוד משחקים', links(('/kelim/chashiva/', 'משחקי חשיבה'), ('/kelim/hadpasa/dapei-tzvia/', 'דפי צביעה'), ('/kelim/', 'כל הכלים'))))
    page(HEVD, 'hevdelim', 'kelim', 'מצא את ההבדלים: שחקו עכשיו אונליין, בחינם',
         'מצא את ההבדלים בין שני ציורים מקוריים: 3, 5 או 7 הבדלים, עם רמז ושעון, גם בטלפון. שחקו עכשיו.',
         'מצא את ההבדלים', 'שני ציורים, כמה הבדלים קטנים. לוחצים על מה ששונה.', KELIM + [('משחקי חשיבה', '/kelim/chashiva/')], widget, secs, t.HEVDELIM_FAQ, 'hevd')


def chiluk():
    head = '<tr><th>מחלק \\ מנה</th>%s</tr>' % ''.join('<th>%d</th>' % q for q in range(1, 11))
    body = ''.join('<tr><th>%d</th>%s</tr>' % (d, ''.join('<td>%d</td>' % (d * q) for q in range(1, 11))) for d in range(1, 11))
    widget = (sel('range', 'טווח', [('1', 'עד 100'), ('10', 'עד 1000 (מספרים עגולים)')])
              + '<div class="g101i-scroll"><table class="g101i-t g101i-grid10" data-gal101i-table>' + head + body + '</table></div>'
              + '<p class="g73-l">בחרו מחלק לרשימה מלאה:</p>' + row(*[btn('data-gal101i-d="%d" aria-pressed="false"' % d, str(d)) for d in range(1, 11)])
              + '<ul class="g101i-list" data-gal101i-list></ul>'
              + '<h2 class="g73-h">דף תרגול להדפסה</h2><div class="g101i-grid">'
              + sel('by', 'מחלק', [('0', 'מעורב')] + [(str(d), str(d)) for d in range(2, 11)])
              + sel('n', 'כמה תרגילים', [('20', '20'), ('40', '40'), ('60', '60')]) + '</div>'
              + '<label class="g101i-chk"><input type="checkbox" data-gal101i-ans> <span>להוסיף דף תשובות</span></label>'
              + '<div class="g101i-sheet" data-gal101i-sheet></div>' + row(b('gen', 'תרגילים חדשים', True), b('print', 'הדפיסו את הדף')))
    secs = secs_of(t.CHILUK_SECS, ('עוד כלים לחשבון', links(('/limudim/luach-hakefel/', 'לוח הכפל'), ('/limudim/chaluka/', 'מחשבון חילוק'), ('/limudim/pirouk-gormim/', 'פירוק לגורמים'), ('/limudim/', 'כל כלי הלימוד'))))
    page(CHIL, 'luach-chiluk', 'kelim', 'לוח חילוק עד 100: הדפיסו עכשיו ותרגלו',
         'לוח חילוק עד 100 ועד 1000: טבלה ברורה, רשימה לכל מחלק ודף תרגילים עם תשובות. הדפיסו עכשיו.',
         'לוח חילוק עד 100 ועד 1000', 'טבלה לשינון ודף תרגילים שמדפיסים בלחיצה.', LIMUD, widget, secs, t.CHILUK_FAQ, 'chiluk')


def kombi():
    widget = ('<div class="g101i-grid">' + field('nn', 'n: כמה פריטים יש', 'type="number" inputmode="numeric" min="0" max="1000" step="1" value="5"')
              + field('kk', 'k: כמה בוחרים', 'type="number" inputmode="numeric" min="0" max="1000" step="1" value="3"')
              + sel('order', 'האם הסדר חשוב?', [('0', 'לא חשוב'), ('1', 'חשוב')])
              + sel('rep', 'האם מותר לחזור?', [('0', 'בלי חזרות'), ('1', 'עם חזרות')]) + '</div>'
              + '<p class="g101i-big" data-gal101i-res aria-live="polite">10 אפשרויות</p>'
              + '<ul class="g101i-steps" data-gal101i-steps><li>5! / (3! × 2!) = 10</li></ul>'
              + '<h2 class="g73-h">תמורות של מילה</h2>' + field('word', 'כתבו מילה', 'type="text" maxlength="100" value="אבבא"')
              + '<p class="g101i-big" data-gal101i-wres aria-live="polite">6 סדרים שונים</p><p class="g101i-src" data-gal101i-wsteps>4! / (2! × 2!)</p>')
    secs = secs_of(t.KOMBI_SECS)
    page(KOMBI, 'kombinatorika', 'kelim', 'קומבינטוריקה: חשבו עכשיו צירופים ותמורות',
         'קומבינטוריקה בלי בלבול: מחשבון צירופים, תמורות וחליפות עם דרך פתרון, נוסחאות ודוגמאות. חשבו עכשיו.',
         'קומבינטוריקה: מחשבון צירופים ותמורות', 'עונים על שתי שאלות ומקבלים את הנוסחה והתוצאה.', LIMUD, widget, secs, t.KOMBI_FAQ, 'kombi')


if __name__ == '__main__':
    palette(); luach(); hevdelim(); chiluk(); kombi()
