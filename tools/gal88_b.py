# -*- coding: utf-8 -*-
"""גל 88 (ב): המרת תבניות, תרגול למחוננים, מחשבון שיפוע, שכר מינימום.
הרצה: python -I -X utf8 tools/gal88_b.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import p, ul, table, links, btn, FREE, PAGES
from gal88b_text import *


def field(ident, label, value, attr, kind='text', extra=''):
    return ('<p><label class="g73-l" for="%s">%s</label><input id="%s" class="g73-in" %s type="%s" value="%s" inputmode="decimal" autocomplete="off" %s></p>'
            % (ident, label, ident, attr, kind, value, extra))


def select(ident, label, attr, options, chosen=None):
    opts = ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == chosen else '', t) for v, t in options)
    return '<p><label class="g73-l" for="%s">%s</label><select id="%s" class="g73-in" %s>%s</select></p>' % (ident, label, ident, attr, opts)


def result(extra=''):
    return '<div class="g88b-out" data-gal88-out aria-live="polite">%s</div>' % extra


def build(path, tool, title, desc, h1, sub, crumbs, widget, secs, faq, blocks, more):
    assert 130 <= len(desc) <= 155, (path, len(desc))
    body = []
    for h, texts in secs:
        body.append((h, ''.join(blocks.get(t) or p(t) for t in texts)))
    body.append(('עוד כלים שיעזרו', links(*more)))
    for u, _ in more:
        assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')) or u in (PAN, GIFT, SLOPE, WAGE), u
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, '<div data-gal88="%s">%s</div>' % (tool, widget), body, faq + [FREE], 'g88b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal88b.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal88b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


SHAPES = [('round', 'עגולה'), ('rect', 'מלבנית או ריבועית'), ('loaf', 'אינגליש קייק / קסטן'), ('ring', 'קוגלהוף או טבעת'), ('litre', 'ליטרים שמדדתי במים')]
DIMS = {'round': [('d', 'קוטר (ס"מ)', 24), ('h', 'גובה (ס"מ)', 7)],
        'rect': [('a', 'אורך (ס"מ)', 30), ('b', 'רוחב (ס"מ)', 20), ('h', 'גובה (ס"מ)', 7)],
        'loaf': [('a', 'אורך למעלה (ס"מ)', 30), ('b', 'רוחב למעלה (ס"מ)', 11), ('c', 'אורך בתחתית (ס"מ)', 28), ('e', 'רוחב בתחתית (ס"מ)', 9), ('h', 'גובה (ס"מ)', 7)],
        'ring': [('d', 'קוטר חיצוני (ס"מ)', 22), ('i', 'קוטר הארובה (ס"מ)', 6), ('h', 'גובה (ס"מ)', 9)],
        'litre': [('l', 'נפח בליטרים', 2)]}


def pan_box(side, label, shape):
    out = '<fieldset data-gal88-pan="%s"><legend><b>%s</b></legend>' % (side, label)
    out += select('g88-%s-shape' % side, 'צורת התבנית', 'data-gal88-shape', SHAPES, shape)
    for k, dims in DIMS.items():
        out += '<div data-gal88-dims="%s"%s>' % (k, '' if k == shape else ' hidden')
        out += ''.join(field('g88-%s-%s-%s' % (side, k, n), t, v, 'data-gal88-dim="%s"' % n, 'number', 'min="0" step="any"') for n, t, v in dims)
        out += '</div>'
    return out + '</fieldset>'


def pan():
    widget = ('<div class="g88b-two">' + pan_box('from', 'התבנית שבמתכון', 'round') + pan_box('to', 'התבנית שלכם', 'loaf') + '</div>'
              + result('<p><b>כפלו כל מצרך ב-0.64.</b> במתכון: עגולה 24 בגובה 7, כ-3.17 ליטר. אצלכם: אינגליש קייק, כ-2.03 ליטר.</p>')
              + '<p><label class="g73-l" for="g88-ing">מצרכי המתכון, שורה לכל מצרך</label><textarea id="g88-ing" class="g73-in" data-gal88-ing rows="6">3 ביצים\n200 גרם סוכר\n1/2 כוס שמן\n2 כוסות קמח\n10 גרם אבקת אפייה</textarea></p>'
              + '<h2 class="g73-h">הכמויות לתבנית שלכם</h2><pre class="g73-doc" data-gal88-list>2 ביצים (בדיוק 1.9)\n128 גרם סוכר\n0.3 כוס שמן\n1.3 כוסות קמח\n6.4 גרם אבקת אפייה</pre>'
              + '<div class="g88b-row">' + btn('data-gal88-copy', 'העתיקו את הכמויות', True) + btn('data-gal88-print', 'הדפסה') + '</div><p class="g73-status" data-gal88-status aria-live="polite"></p>')
    tab = table(['תבנית (גובה 7 ס"מ)', 'שטח תחתית', 'נפח בערך', 'ביחס לעגולה 24'], [
        ['עגולה 20', '314 סמ"ר', '2.2 ליטר', '0.69'], ['עגולה 22', '380 סמ"ר', '2.7 ליטר', '0.84'], ['עגולה 24', '452 סמ"ר', '3.2 ליטר', '1'],
        ['עגולה 26', '531 סמ"ר', '3.7 ליטר', '1.17'], ['עגולה 28', '616 סמ"ר', '4.3 ליטר', '1.36'], ['ריבועית 20', '400 סמ"ר', '2.8 ליטר', '0.88'],
        ['ריבועית 23', '529 סמ"ר', '3.7 ליטר', '1.17'], ['מלבן 20 על 30', '600 סמ"ר', '4.2 ליטר', '1.33'], ['מלבן 25 על 35', '875 סמ"ר', '6.1 ליטר', '1.93']])
    build(PAN, 'pan', 'המרת תבניות אפייה: כמה להכפיל, חשבו עכשיו בחינם',
          'המרת תבניות לפי נפח: עגולה, מלבנית, אינגליש קייק, קסטן וקוגלהוף. מקבלים מכפיל ואת כל הכמויות מחדש. המרת תבניות בלי ניחושים, חשבו עכשיו בחינם.',
          'המרת תבניות', 'בוחרים את התבנית שבמתכון ואת התבנית שבבית, ומקבלים כמה להכפיל.', [('בית', '/bait/')], widget, PAN_SECS, PAN_FAQ, {'TABLE': tab},
          [('/bait/matkonim/ugat-gvina-perurim/', 'עוגת גבינה פירורים'), ('/bait/matkonim/brownies/', 'בראוניז'), ('/bait/matkonim/lachmaniyot/', 'מתכון ללחמניות'),
           ('/bait/matkonim/focaccia/', "פוקצ'ה"), ('/bait/matkonim/katzefet/', 'קצפת'), ('/bait/', 'כלים לבית')])


def gift():
    qs = [{'t': t, 'q': q, 'o': o, 'c': c, 'e': e} for t, q, o, c, e in Q]
    assert len(qs) == 24
    first = Q[0]
    widget = (select('g88-cat', 'איזה סוג שאלות?', 'data-gal88-cat', [('all', 'מעורב: כל הסוגים'), ('a', 'אנלוגיות מילוליות'), ('n', 'סדרות מספרים'), ('s', 'צורות ודפוסים'), ('w', 'חשיבה מילולית וחשבונית')])
              + '<p class="g73-status" data-gal88-count aria-live="polite">שאלה 1 מתוך 10</p>'
              + '<p class="g88b-q" data-gal88-q>%s</p><div class="g88b-opts" data-gal88-opts>%s</div>' % (first[1], ''.join('<button type="button" class="g73-b" data-gal88-opt="%d">%s</button>' % (i, o) for i, o in enumerate(first[2])))
              + '<p class="g88b-explain" data-gal88-explain aria-live="polite"></p><div class="g88b-row">' + btn('data-gal88-next', 'לשאלה הבאה', True) + btn('data-gal88-new', 'סבב חדש') + '</div>'
              + '<script type="application/json" data-gal88-bank>%s</script>' % json.dumps(qs, ensure_ascii=False).replace('<', '\\u003c'))
    samples = ''.join('<h3>%s</h3>%s' % (name, ''.join('<details><summary>%s</summary><p>אפשרויות: %s.<br>תשובה: <b>%s</b>. %s</p></details>' % (q, ' · '.join(o), o[c], e)
                      for t, q, o, c, e in [x for x in Q if x[0] == k][:3])) for k, name in [('a', 'אנלוגיות'), ('n', 'סדרות מספרים'), ('s', 'צורות'), ('w', 'שאלות מילוליות')])
    build(GIFT, 'gift', 'מבחן מחוננים כיתה ב: שאלות תרגול, נסו עכשיו בחינם',
          'מבחן מחוננים כיתה ב: 24 שאלות תרגול מקוריות באנלוגיות, סדרות, צורות וחשיבה. כולל הסבר לכל תשובה והדרכה להורים. בלי הרשמה, נסו עכשיו בחינם.',
          'מבחן מחוננים כיתה ב', 'שאלות תרגול מקוריות, שאלה אחרי שאלה, עם הסבר. בלי לחץ ובלי שעון.', [('בית', '/limudim/')], widget, GIFT_SECS, GIFT_FAQ, {'SAMPLES': samples},
          [('/limudim/luach-hamea/', 'לוח המאה'), ('/limudim/mischak-cheshbon/', 'משחק חשבון'), ('/limudim/targilim-bacheshbon/', 'תרגילים בחשבון'), ('/limudim/luach-hakefel/', 'לוח הכפל'), ('/kelim/chashiva/', 'משחקי חשיבה'), ('/limudim/', 'כלי לימודים')])


def slope():
    widget = ('<div class="g88b-pts">' + field('g88-x1', 'x1', '1', 'data-gal88-x1') + field('g88-y1', 'y1', '2', 'data-gal88-y1')
              + field('g88-x2', 'x2', '4', 'data-gal88-x2') + field('g88-y2', 'y2', '8', 'data-gal88-y2') + '</div>'
              + '<div class="g88b-row">' + btn('data-gal88-calc', 'חשבו שיפוע', True) + btn('data-gal88-swap', 'החליפו בין הנקודות') + btn('data-gal88-copy', 'העתיקו את הפתרון') + '</div>'
              + '<p class="g73-status" data-gal88-status aria-live="polite"></p>'
              + result('<p><b>שיפוע m = 2</b></p><p dir="ltr" class="g88b-eq">y = 2x</p><ol><li dir="ltr">m = (8 - 2) / (4 - 1) = 6 / 3 = 2</li><li dir="ltr">y - 2 = 2(x - 1)</li><li dir="ltr">y = 2x</li></ol>')
              + '<div class="g88b-graph" data-gal88-graph></div>')
    tab = table(['טעות', 'איך נמנעים'], [['מחלקים x ב-y', 'תמיד y למעלה ו-x למטה'], ['מחסרים בסדר הפוך במונה ובמכנה', 'מתחילים בשניהם מאותה נקודה'],
                                        ['טועים בסימן של מספר שלילי', 'כותבים סוגריים: 5 - (-3) = 8'], ['נותנים שיפוע לישר אנכי', 'כש-x1 שווה ל-x2 כותבים x = מספר'],
                                        ['שוכחים את b', 'מציבים נקודה ובודקים']])
    build(SLOPE, 'slope', 'מחשבון שיפוע ומשוואת ישר, חשבו עכשיו בחינם',
          'מחשבון שיפוע לפי שתי נקודות: שיפוע, משוואת הישר y=mx+b, כל שלבי הפתרון וגרף, כולל ישר אנכי ואופקי. להכנה לבחינה ולמבחן. חשבו עכשיו בחינם.',
          'מחשבון שיפוע', 'מזינים שתי נקודות ומקבלים שיפוע, משוואה, דרך וגרף.', [('בית', '/limudim/')], widget, SLOPE_SECS, SLOPE_FAQ, {'TABLE': tab},
          [('/limudim/pitagoras/', 'משפט פיתגורס'), ('/limudim/mishvaa-ribuit/', 'משוואה ריבועית'), ('/limudim/nigzarot/', 'נגזרות'), ('/limudim/zaviot-kodkodiot/', 'זוויות קודקודיות'), ('/limudim/matematika/', 'מתמטיקה צעד אחרי צעד'), ('/limudim/', 'כלי לימודים')])


AGES = [('adult', 'מגיל 18'), ('u18', 'טרם מלאו 18'), ('u17', 'טרם מלאו 17'), ('u16', 'טרם מלאו 16'), ('app', 'חניך')]


def wage():
    widget = (select('g88-age', 'גיל העובד', 'data-gal88-age', AGES)
              + field('g88-hours', 'כמה שעות עבדתם בחודש? (בלי שעות נוספות)', '100', 'data-gal88-hours', 'number', 'min="0" step="any"')
              + field('g88-paid', 'כמה שולם לכם ברוטו על השעות האלה? (לא חובה)', '', 'data-gal88-paid', 'number', 'min="0" step="any"')
              + result('<p><b>המינימום ל-100 שעות: 3,540 ₪ ברוטו</b></p><p>35.40 ₪ לשעה, מ-1.4.2026.</p>')
              + '<div class="g88b-row">' + btn('data-gal88-full', 'משרה מלאה', True) + btn('data-gal88-half', 'חצי משרה') + btn('data-gal88-copy', 'העתיקו') + '</div><p class="g73-status" data-gal88-status aria-live="polite"></p>')
    tab = table(['קבוצה', 'חלק מהמינימום', 'לחודש (משרה מלאה)', 'לשעה', 'שעות בחודש'], [
        ['מגיל 18', '100%', '6,443.85 ₪', '35.40 ₪', '182'], ['טרם מלאו 18', '83%', '5,348.40 ₪', '30.92 ₪', '173'], ['טרם מלאו 17', '75%', '4,832.89 ₪', '27.94 ₪', '173'],
        ['טרם מלאו 16', '70%', '4,510.70 ₪', '26.07 ₪', '173'], ['חניך', '60%', '3,866.31 ₪', '22.35 ₪', '173']])
    tab += p('אצל בני נוער משרה מלאה היא 40 שעות בשבוע. מקור: כל זכות ו-gov.il, נכון ל-1 באפריל 2026.')
    build(WAGE, 'wage', 'שכר מינימום 2026: שעתי, חודשי ויומי, בדקו עכשיו',
          'שכר מינימום 2026 מ-1.4.2026: 6,443.85 ₪ לחודש, 35.40 ₪ לשעה. כולל טבלה לבני נוער. מחשבון לפי שעות מראה אם חסר לכם כסף. בדקו עכשיו בחינם.',
          'שכר מינימום 2026', 'בתוקף מ-1 באפריל 2026. מזינים שעות ורואים כמה מגיע לפחות.', [('בית', '/kesef/')], widget, WAGE_SECS, WAGE_FAQ, {'TABLE': tab},
          [('/kesef/shaot-nosafot/', 'מחשבון שעות נוספות'), ('/kesef/tlush/', 'הסבר תלוש שכר'), ('/kesef/bruto-neto/', 'ברוטו נטו'), ('/kesef/dmey-havraa/', 'דמי הבראה'), ('/kesef/shaot-avoda/', 'שעות עבודה'), ('/kesef/', 'כלים לכסף')])


def edit(rel, old, new, check):
    f = os.path.join(PAGES, rel)
    s = open(f, encoding='utf-8').read()
    if check in s:
        return
    assert old in s, (rel, old)
    open(f, 'w', encoding='utf-8', newline='\n').write(s.replace(old, new, 1))


def card(rel, before, url, icon, title, text):
    edit(rel, before, '<a href="%s"><span class="em" aria-hidden="true">%s</span><b>%s</b><span class="d">%s</span></a>\n    %s' % (url, icon, title, text, before), 'href="%s"' % url)


def parents():
    edit('bait/index.html', 'ולמטבח ולניירת: ', 'ולמטבח ולניירת: <a class="gold" href="%s">המרת תבניות</a>, ' % PAN, 'href="%s"' % PAN)
    card('limudim/index.html', '<a href="/limudim/pitagoras/">', SLOPE, '📈', 'מחשבון שיפוע', 'שיפוע ומשוואת ישר לפי שתי נקודות, עם דרך וגרף.')
    card('limudim/index.html', '<a href="/limudim/pitagoras/">', GIFT, '💡', 'מבחן מחוננים כיתה ב', 'שאלות תרגול מקוריות עם הסבר להורים ולילדים.')
    card('kesef/index.html', '<a href="/kesef/shaot-nosafot/">', WAGE, '💵', 'שכר מינימום 2026', 'שעתי, חודשי ויומי, גם לנוער, ובדיקה אם שילמו לכם מספיק.')


def pesach():
    f = os.path.join(PAGES, 'kelim/kesharim/bracha-lechag/pesach/index.html')
    s = open(f, encoding='utf-8').read()
    for old, new in [('"title": "ברכה לפסח למורה ולכולם, עם השם"', '"title": "ברכה לחג פסח עם השם של כל אחד – צרו עכשיו"'),
                     ('"og_title": "ברכה לפסח, אישית עם השם של כל אחד"', '"og_title": "ברכה לחג פסח, אישית עם השם של כל אחד"'),
                     ('"description": "ברכה לפסח למורה', '"description": "ברכה לחג פסח למורה'),
                     ('<h1>ברכה לפסח, אישית עם השם של כל אחד</h1>', '<h1>ברכה לחג פסח, אישית עם השם של כל אחד</h1>')]:
        s = s.replace(old, new)
        assert new in s, new
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    pan(); gift(); slope(); wage(); parents(); pesach()
