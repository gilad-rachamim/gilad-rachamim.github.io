# -*- coding: utf-8 -*-
"""גל 90ב: תבנית אינגליש קייק, קרמבו, גרנולה, ברכה להולדת הבת.
הרצה: python -I -X utf8 tools/gal90_b.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import links, checks, btn, recipe, FREE, PAGES, BAIT
from gal90b_text import CAKE_SECS, CAKE_FAQ, KR_SECS, KR_FAQ, GR_SECS, GR_FAQ, BT_SECS, BT_FAQ

EC, KR, GR = '/bait/matkonim/english-cake/', '/bait/matkonim/ugat-krembo/', '/bait/matkonim/granola/'
BT = '/kodesh/brachot/huledet-bat/'
g.NEW = g.NEW + (EC, KR, GR, BT)


def page(path, tool, title, desc, h1, sub, crumbs, kind, widget, secs, faq):
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], kind)
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal90b.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal90b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


def num(ident, label, value):
    return ('<p><label class="g73-l" for="%s">%s</label><input id="%s" class="g73-in" data-gal90-%s type="number" min="1" max="100" inputmode="decimal" value="%s"></p>'
            % (ident, label, ident, ident[6:], value))


def cake():
    steps = ['מחממים תנור ל-170 מעלות, משמנים את התבנית ומרפדים בנייר אפייה.',
             'טורפים ביצים, סוכר ותמצית וניל עד שהתערובת בהירה.',
             'מוסיפים שמן ומיץ תפוזים ומערבבים.',
             'מנפים מעל קמח, אבקת אפייה ומלח, ומקפלים רק עד שאין גושי קמח.',
             'יוצקים לתבנית עד שני שלישים מהגובה.',
             'אופים 45 עד 55 דקות, עד שקיסם יוצא עם פירורים לחים מעט.',
             'מצננים עשר דקות בתבנית ומעבירים לרשת.']
    widget = ('<div data-gal90="pan"><p><label class="g73-l" for="gal90-preset">איזו תבנית יש לכם?</label><select id="gal90-preset" class="g73-in" data-gal90-preset>'
              '<option value="30,11,7">תבנית רגילה: 30 על 11, גובה 7</option><option value="25,11,7">תבנית 25 על 11, גובה 7</option>'
              '<option value="22,10,6">תבנית קטנה: 22 על 10, גובה 6</option><option value="35,11,7">תבנית ארוכה: 35 על 11, גובה 7</option><option value="">מידות אחרות (כתבו למטה)</option></select></p>'
              '<div class="gal90-row">' + num('gal90-len', 'אורך (ס"מ)', 30) + num('gal90-wid', 'רוחב', 11) + num('gal90-hei', 'גובה', 7) + '</div>'
              + num('gal90-count', 'כמה תבניות?', 1)
              + '<p class="g73-status" data-gal90-info aria-live="polite">תבנית של 30 על 11 ס"מ: כמויות לתבנית אחת.</p>'
              '<ul class="g73-checks" data-gal90-items>'
              + ''.join('<li><label><input type="checkbox"> <span>%s</span></label></li>' % x for x in
                        ['3 ביצים', '1 כוס סוכר', '2 כוסות קמח', '½ כוס שמן', '¾ כוס מיץ תפוזים', '2 כפיות אבקת אפייה', '1 כפית תמצית וניל', '¼ כפית מלח']) +
              '</ul><p class="g73-status" data-gal90-status aria-live="polite"></p><div class="g73-btns">' + btn('data-gal90-copy', 'העתיקו רשימת קניות', True) + btn('data-gal90-print', 'הדפסה') + '</div>'
              '<h2 class="g73-h">אופן ההכנה</h2>' + checks(steps) + '</div>')
    secs = CAKE_SECS + [('עוד מתכונים וכלים', links(('/bait/hamarat-tavniot/', 'המרת תבניות'), ('/bait/matkonim/ugat-vanil/', 'עוגת וניל'), ('/bait/matkonim/ugat-shayish/', 'עוגת שיש'),
                                                 ('/bait/matkonim/ugat-bananot/', 'עוגת בננות'), ('/bait/matkonim/ugat-bchusha/', 'עוגה בחושה'), (GR, 'מתכון לגרנולה'), ('/bait/', 'כלים לבית')))]
    page(EC, 'english-cake', 'תבנית אינגליש קייק: מתכון וכמויות, הכינו עכשיו',
         'תבנית אינגליש קייק: בחרו מידות וכמות, וקבלו כמויות מדויקות ורשימת קניות. נסו עכשיו ואפו עוגה.',
         'תבנית אינגליש קייק: מתכון וכמויות', 'בוחרים את התבנית שבבית, והכמויות מתאימות את עצמן לנפח שלה.', BAIT, 'gal90', widget, secs, CAKE_FAQ + [('איך יודעים שהקייק אפוי?', 'נועצים קיסם במרכז. אם הוא יוצא יבש או עם פירורים לחים בודדים, הקייק מוכן.')])


def krembo():
    items = [(200, 'גרם', 'ביסקוויטים פריכים'), (80, 'גרם', 'חמאה או מרגרינה מומסת'), (4, '', 'חלבונים'), (1, 'כוס', 'סוכר לסירופ'), (0.5, 'כוס', 'מים לסירופ'),
             (1, 'כפית', 'מיץ לימון'), (1, 'כפית', 'תמצית וניל'), (1, 'כף', "אבקת ג'לטין (לא חובה)"), (200, 'גרם', 'שוקולד מריר'), (2, 'כפות', 'שמן')]
    steps = ['טוחנים את הביסקוויטים, מערבבים עם החמאה ומהדקים לתבנית בקוטר 24 ס"מ. מקררים 20 דקות.',
             "אם משתמשים בג'לטין, משרים אותו בשלוש כפות מים קרים.",
             'מרתיחים סוכר, מים ולימון בסיר קטן, בלי לבחוש.',
             'מקציפים את החלבונים לקצף רך כשהסירופ מתקרב ל-115 מעלות.',
             'שופכים את הסירופ בזרם דק לצד הקערה, כשהמיקסר פועל.',
             "מוסיפים וניל ואת הג'לטין המומס ומקציפים עד שהקערה פושרת.",
             'מורחים את הקצף על התחתית בגובה אחיד ומקררים שעה.',
             'ממיסים שוקולד עם שמן, מצננים, יוצקים בעדינות ומקררים שעתיים.']
    secs = KR_SECS + [('עוד קינוחים', links(('/bait/matkonim/katzefet/', 'קצפת'), ('/bait/matkonim/mus-shokolad/', 'מוס שוקולד'), ('/bait/matkonim/kadurei-shokolad/', 'כדורי שוקולד'),
                                             ('/bait/matkonim/ugat-biskvitim/', 'עוגת ביסקוויטים'), ('/kodesh/brachot/ma-mevarchim/', 'מה מברכים'), ('/bait/', 'כלים לבית')))]
    page(KR, 'ugat-krembo', 'מתכון לקרמבו ולעוגת קרמבו: בחרו כמות והכינו',
         'מתכון לקרמבו ולעוגת קרמבו: בחרו כמה עוגות וקבלו כמויות לקצף יציב ולציפוי. נסו עכשיו בבית.',
         'מתכון לקרמבו ולעוגת קרמבו', 'תחתית ביסקוויטים, קצף לבן וציפוי שוקולד. כותבים כמה עוגות והכמויות מתעדכנות.', BAIT, 'recipe',
         recipe(1, 'עוגות', items, steps), secs, KR_FAQ + [('כמה זמן הקרמבו נשמר?', 'עדיף לאכול ביום ההכנה. בקופסה סגורה במקום קריר הוא נשמר יום או יומיים, אבל הקצף מאבד מיציבותו.')])


def granola():
    items = [(3, 'כוסות', 'שיבולת שועל עבה'), (1, 'כוס', 'אגוזים ושקדים קצוצים'), (0.5, 'כוס', 'גרעיני חמניה ודלעת'), (0.5, 'כוס', 'קוקוס שטוח או טחון'),
             (0.5, 'כוס', 'דבש או סילאן'), (0.25, 'כוס', 'שמן'), (1, 'כפית', 'קינמון'), (0.5, 'כפית', 'מלח'), (1, 'כפית', 'תמצית וניל'), (1, 'כוס', 'פירות יבשים קצוצים')]
    steps = ['מחממים תנור ל-160 מעלות ומרפדים מגש בנייר אפייה.',
             'מערבבים בקערה גדולה שיבולת שועל, אגוזים, גרעינים, קוקוס, קינמון ומלח.',
             'מחממים מעט דבש ושמן, מוסיפים וניל ושופכים על היבשים.',
             'מערבבים היטב ופורשים על המגש בשכבה אחת, ומהדקים בכף.',
             'אופים 25 עד 30 דקות ומסובבים את המגש באמצע.',
             'מצננים לגמרי במגש בלי לערבב.',
             'שוברים לגושים, מוסיפים פירות יבשים ומעבירים לצנצנת אטומה.']
    secs = GR_SECS + [('עוד מתכונים לבוקר', links((EC, 'תבנית אינגליש קייק'), ('/bait/matkonim/pankek/', 'פנקייק'), ('/bait/matkonim/french-toast/', "פרנץ' טוסט"),
                                                   ('/bait/matkonim/malabi/', 'מלבי'), ('/bait/matkonim/ugat-bananot/', 'עוגת בננות'), ('/bait/', 'כלים לבית')))]
    page(GR, 'granola', 'מתכון לגרנולה פריכה: בחרו כמה מגשים ואפו',
         'מתכון לגרנולה פריכה עם גושים: בחרו כמה מגשים וקבלו כמויות וגם רשימת קניות. נסו עכשיו במטבח.',
         'מתכון לגרנולה פריכה', 'כותבים כמה מגשים, והכמויות מתעדכנות. מסמנים וי על כל שלב.', BAIT, 'recipe',
         recipe(1, 'מגשים', items, steps), secs, GR_FAQ + [('איך שומרים את הגרנולה פריכה?', 'מצננים לגמרי ושומרים בצנצנת אטומה בטמפרטורת החדר, עד כשבועיים. לחות היא האויב של הפריכות.')])


def bat():
    def field(ident, label, hint):
        return ('<p><label class="g73-l" for="gal90-%s">%s</label><input id="gal90-%s" class="g73-in" data-gal90-%s maxlength="60" placeholder="%s" autocomplete="off"></p>'
                % (ident, label, ident, ident, hint))

    def select(ident, label, opts):
        return ('<p><label class="g73-l" for="gal90-%s">%s</label><select id="gal90-%s" class="g73-in" data-gal90-%s>%s</select></p>'
                % (ident, label, ident, ident, ''.join('<option value="%s">%s</option>' % o for o in opts)))

    widget = ('<div data-gal90="bat">' + select('to', 'למי הברכה?', [('parents', 'להורים'), ('grand', 'לסבא ולסבתא')])
              + field('names', 'שמות המקבלים', 'למשל: נועה ואיתי') + field('baby', 'שם התינוקת (אם כבר ניתן)', 'למשל: תמר') + field('from', 'ממי', 'למשל: משפחת כהן')
              + select('style', 'סגנון', [('warm', 'מרגשת'), ('short', 'קצרה'), ('verse', 'עם פסוק'), ('fun', 'שמחה וקלילה'), ('formal', 'מכובדת, מהעבודה')])
              + '<pre class="g73-doc gal90-out" data-gal90-out aria-live="polite">נועה ואיתי היקרים,\nמזל טוב להולדת הבת!\nשתגדל בבריאות ובשמחה, לתורה, לחופה ולמעשים טובים, ושתראו ממנה הרבה נחת.\nבאהבה, משפחת כהן</pre>'
              '<p class="g73-status" data-gal90-status aria-live="polite"></p><div class="g73-btns">' + btn('data-gal90-copy', 'העתיקו את הברכה', True) + btn('data-gal90-share', 'שלחו בוואטסאפ') + btn('data-gal90-next', 'נוסח אחר') + '</div></div>')
    secs = BT_SECS + [('עוד ברכות', links(('/kodesh/brachot/huledet-ben/', 'ברכה להולדת בן'), ('/kodesh/brachot/yom-huledet/', 'ברכה ליום הולדת'), ('/kodesh/brachot/ima/', 'ברכה לאמא'),
                                           ('/kodesh/brachot/bat-mitzva/', 'ברכה לבת מצווה'), ('/kodesh/tefilot/yeladim/', 'תפילה על הילדים'), ('/kodesh/brachot/', 'כל הברכות')))]
    page(BT, 'huledet-bat', 'ברכה להולדת הבת: כתבו שמות ושלחו בחינם',
         'ברכה להולדת הבת עם שמות ההורים והתינוקת, בכמה סגנונות, וגם עם פסוקים. נסו עכשיו ושלחו בקלות.',
         'ברכה להולדת הבת', 'כותבים שמות, בוחרים סגנון ושולחים. לכל סגנון שני נוסחים.',
         [('בית', '/kodesh/'), ('ברכות', '/kodesh/brachot/')], 'gal90', widget, secs, BT_FAQ + [('מתי מברכים את היולדת והמשפחה?', 'אפשר לברך מיד כששומעים את הבשורה, ושוב בקידוש או בשמחה שעורכים לכבוד הבת. בברכה כתובה כדאי להזכיר את שם התינוקת אם כבר ניתן לה, לאחל בריאות ליולדת, נחת להורים ושמחה לאחים ולאחיות, ולחתום בשם המשפחה כדי שיֵדעו ממי הגיעו האיחולים. אם עדיין לא ניתן שם, פשוט כותבים התינוקת או הבת החדשה.')])


def link_from(rel, before, add, key):
    f = os.path.join(PAGES, rel)
    s = open(f, encoding='utf-8').read()
    if key in s:
        return
    assert before in s, (rel, before)
    open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(before, before + add, 1))


if __name__ == '__main__':
    cake(); krembo(); granola(); bat()
    for path, label in ((EC, 'תבנית אינגליש קייק'), (KR, 'מתכון לקרמבו'), (GR, 'מתכון לגרנולה')):
        link_from('bait/index.html', 'ולמטבח ולניירת: ', '<a class="gold" href="%s">%s</a>, ' % (path, label), 'href="%s"' % path)
    link_from('kodesh/brachot/index.html', '<h2 id="leidatben-h">ללידת בן</h2>\n',
              '  <p><a class="gold" href="%s">נולדה בת? ברכה להולדת הבת עם שמות</a></p>\n' % BT, 'href="%s"' % BT)
