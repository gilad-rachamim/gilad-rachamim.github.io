# -*- coding: utf-8 -*-
"""גל 94 (כותב b): ביטוח לאומי לשכיר, תיאום מס, הסכם ממון, בדיקת ראייה, תרגילים לגב תחתון.
מקורות (נמשכו 26.12.2026):
- ביטוח לאומי: https://www.btl.gov.il/Insurance/Rates/Pages/לעובדים%20שכירים.aspx (שיעורים מ-1.2.2025, תקרות מ-1.1.2026)
  https://www.btl.gov.il/Insurance/Teum/Pages/הפקת-אישור-לשנלמעסיק-משני-.aspx
- תיאום מס: https://www.gov.il/he/service/tax-coordination-online ; https://www.kolzchut.org.il/he/תיאום_מס_הכנסה (47%)
  מדרגות: /kesef/madregot-mas/ (כל-זכות, עודכן 5.4.2026).
- הסכם ממון: https://he.wikisource.org/wiki/חוק_יחסי_ממון_בין_בני_זוג ;
  https://www.kolzchut.org.il/he/הסכם_יחסי_ממון_בין_בני_זוג_נשואים ; https://www.gov.il/he/service/couple-family-agreement
- ראייה: https://en.wikipedia.org/wiki/Snellen_chart ; https://en.wikipedia.org/wiki/E_chart ; https://en.wikipedia.org/wiki/ISO/IEC_7810
- גב: https://www.cuh.nhs.uk/patient-information/back-mobility-exercises/ ;
  https://www.arthritis-uk.org/.../exercises-for-the-back/ ; https://www.nhs.uk/conditions/back-pain/ ;
  https://www.maccabi4u.co.il/healthguide/medicalconditions/lower_back_pain/
הרצה: python -I -X utf8 tools/gal94_b.py"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import p, ul, ol, table, links, btn, esc, FREE, PAGES

BTL = '/kesef/dmey-bituach-leumi/'
TAX = '/kesef/tiyum-mas/'
MAMON = '/bait/mismachim/heskem-mamon/'
EYE = '/kelim/briut/bedikat-reiya/'
BACK = '/kelim/briut/targilei-gav/'
g.NEW = g.NEW + (BTL, TAX, MAMON, EYE, BACK)
from gal94b_text import PAGES_TEXT  # אחרי NEW: הקישורים בטקסט נבדקים בייבוא


def b(name, label, main=False):
    return btn('data-gal94b-%s' % name, label, main)


def row(*x):
    return '<div class="g73-btns">%s</div>' % ''.join(x)


def num(name, label, value, extra=''):
    return ('<label class="g73-l" for="g94-%s">%s</label><input id="g94-%s" class="g73-in" data-gal94b-%s type="number" inputmode="decimal" value="%s" %s>'
            % (name, label, name, name, value, extra))


def text(name, label, value=''):
    return ('<label class="g73-l" for="g94-%s">%s</label><input id="g94-%s" class="g73-in" data-gal94b-%s type="text" value="%s">'
            % (name, label, name, name, esc(value)))


def area(name, label, value, rows=3):
    return ('<label class="g73-l" for="g94-%s">%s</label><textarea id="g94-%s" class="g73-in" data-gal94b-%s rows="%d">%s</textarea>'
            % (name, label, name, name, rows, esc(value)))


def sel(name, label, opts, chosen=None):
    o = ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if str(v) == str(chosen) else '', t) for v, t in opts)
    return ('<label class="g73-l" for="g94-%s">%s</label><select id="g94-%s" class="g73-in" data-gal94b-%s>%s</select>'
            % (name, label, name, name, o))


def chk(name, label, on=False, attr=''):
    return ('<label class="g94-item"><input type="checkbox" data-gal94b-%s %s%s><span>%s</span></label>'
            % (name, attr, ' checked' if on else '', label))


MSG = '<p class="g73-status" data-gal94b-msg aria-live="polite"></p>'


def page(path, tool, title, desc, h1, sub, crumbs, widget, kind):
    assert 130 <= len(desc) <= 155, (path, len(desc))
    secs, faq = PAGES_TEXT[path]
    widget = '<div class="g73-card" data-gal94b="%s">%s</div>' % (kind, widget)
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal94b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal94b.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal94b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


KESEF = [('בית', '/kelim/'), ('כסף', '/kesef/')]
BRIUT = [('בית', '/kelim/'), ('בריאות', '/kelim/briut/')]


def bituach():
    w = ('<h2 class="g73-h">חשבו את הניכוי מהשכר</h2>' + num('gross', 'שכר ברוטו חודשי (בשקלים)', 10000, 'min="0" step="100"')
         + '<div class="g94-out" data-gal94b-out aria-live="polite"><p class="g94-big">ניכוי לעובד: 608.46 ₪ בחודש</p>'
         '<p>דוגמה: בשכר 10,000 ₪: 328.92 ₪ על 7,703 הראשונים (4.27%) ועוד 279.54 ₪ על 2,297 הנותרים (12.17%).</p></div>'
         + row(b('copy', 'העתיקו את החישוב', True), b('print', 'הדפסה')) + MSG)
    page(BTL, 'dmey-bituach-leumi', 'מחשבון ביטוח לאומי לשכיר 2026: חשבו את הניכוי',
         'מחשבון ביטוח לאומי לשכיר: כותבים שכר ברוטו ורואים את דמי הביטוח הלאומי, דמי הבריאות וחלק המעסיק לפי שיעורי 2026. חשבו עכשיו, בחינם ובלי הרשמה.',
         'מחשבון ביטוח לאומי לשכיר', 'שכר ברוטו נכנס, ניכוי ביטוח לאומי ובריאות יוצא, עם כל שלב בחישוב.', KESEF, w, 'btl')


def tiyum():
    flags = [('two', 'אני עובד אצל שני מעסיקים או יותר', True), ('pens', 'יש לי משכורת וגם פנסיה', False),
             ('switch', 'החלפתי מקום עבודה השנה', False), ('benefit', 'אני זכאי להטבת מס (למשל יישוב מזכה) שלא מופיעה בתלוש', False)]
    special = [('s1', 'הגעתי לגיל פרישה ועוד לא עשיתי "קיבוע זכויות"'), ('s2', 'יש לי 9 מקורות הכנסה או יותר'),
               ('s3', 'משכתי מוקדם מקופת גמל בגלל הוצאה רפואית'), ('s4', 'אני תושב קיבוץ')]
    w = ('<h2 class="g73-h">האם צריך תיאום מס?</h2><fieldset class="g94-fs"><legend>סמנו מה נכון לגביכם</legend>'
         + ''.join(chk('need', t, on, 'value="%s" ' % k) for k, t, on in flags) + '</fieldset>'
         + '<fieldset class="g94-fs"><legend>מקרים שלא מטופלים אונליין</legend>'
         + ''.join(chk('special', t, False, 'value="%s" ' % k) for k, t in special) + '</fieldset>'
         + '<p class="g94-big" data-gal94b-verdict aria-live="polite">כן, כנראה צריך לעשות תיאום מס.</p>'
         + '<h2 class="g73-h">כמה יורד בלי תיאום? השוואה משוערת</h2>'
         + num('main', 'ברוטו חודשי בעבודה העיקרית (₪)', 12000, 'min="0" step="100"')
         + num('second', 'ברוטו חודשי בעבודה הנוספת (₪)', 4000, 'min="0" step="100"')
         + num('points', 'נקודות זיכוי (גבר 2.25, אישה 2.75)', 2.25, 'min="0" step="0.25"')
         + '<div class="g94-out" data-gal94b-out aria-live="polite"><p class="g94-big">עודף ניכוי משוער: 1,080 ₪ בחודש</p>'
         '<p>בלי תיאום: 2,852 ₪ מס בחודש (כולל 47% על 4,000). עם תיאום: כ-1,772 ₪ בחודש.</p></div>'
         + row(b('copy', 'העתיקו את התוצאה', True), b('print', 'הדפסה')) + MSG)
    page(TAX, 'tiyum-mas', 'תיאום מס: בדקו אם צריך וכמה יורד בלי תיאום',
         'תיאום מס: בדיקה קצרה אם אתם צריכים לעשות אותו, והשוואה משוערת בין ניכוי 47% על עבודה נוספת לבין חישוב לפי מדרגות. בדקו עכשיו, בחינם ובלי הרשמה.',
         'תיאום מס', 'בדקו אם צריך, וראו כמה כסף עלול להיתקע בניכוי מופרז עד שתתאמו.', KESEF, w, 'tax')


def mamon():
    w = ('<h2 class="g73-h">בניית טיוטה להסכם ממון</h2>'
         '<p class="g94-warn">זו טיוטת מתווה לדיון בלבד, לא ייעוץ משפטי. הסכם ממון לא תקף לפי החוק בלי אישור כדין.</p>'
         + text('a', 'שם צד א\'', 'ישראל ישראלי') + text('bb', 'שם צד ב\'', 'ישראלה כהן')
         + sel('when', 'מתי חותמים?', [('before', 'לפני הנישואין'), ('after', 'אחרי הנישואין')], 'before')
         + area('owna', 'נכסים של צד א\' שנשארים שלו (שורה לכל נכס)', 'דירה ברחוב ___ שנרכשה לפני הנישואין\nחסכון בקופת גמל שנצבר לפני הנישואין')
         + area('ownb', 'נכסים של צד ב\' שנשארים שלה', 'רכב מס\' ___')
         + '<fieldset class="g94-fs"><legend>סעיפים להכניס לטיוטה</legend>'
         + chk('clause', 'נכסים שהיו לפני הנישואין לא יאוזנו', True, 'value="pre" ')
         + chk('clause', 'מתנות וירושות לא יאוזנו', True, 'value="gift" ')
         + chk('clause', 'נכסים שנצברו במהלך הנישואין יאוזנו בחלקים שווים', True, 'value="half" ')
         + chk('clause', 'חוב שלקח צד אחד לבדו יחול עליו בלבד', True, 'value="debt" ')
         + chk('clause', 'עסק קיים של אחד הצדדים נשאר שלו', False, 'value="biz" ')
         + chk('clause', 'זכויות פנסיה מתקופת הנישואין יאוזנו בחלקים שווים', False, 'value="pen" ')
         + chk('clause', 'שינוי ההסכם רק בכתב ובאישור כדין', True, 'value="chg" ')
         + '</fieldset>'
         + '<label class="g73-l" for="g94-draft">הטיוטה (אפשר לערוך)</label><textarea id="g94-draft" class="g73-in" data-gal94b-draft rows="16"></textarea>'
         + row(b('copy', 'העתיקו את הטיוטה', True), b('print', 'הדפיסו טיוטה'), b('rebuild', 'בנו מחדש')) + MSG)
    page(MAMON, 'heskem-mamon', 'הסכם ממון: צרו טיוטה לדיון עם עורך דין',
         'הסכם ממון: בוחרים סעיפים, כותבים נכסים ומקבלים טיוטת מתווה להדפסה, עם שלבי האישור בבית משפט, בית דין או נוטריון. צרו טיוטה עכשיו, בחינם.',
         'הסכם ממון', 'טיוטת מתווה בעברית, שלוקחים איתכם לעורך דין ולאישור.',
         [('בית', '/bait/'), ('מסמכים', '/bait/mismachim/')], w, 'mamon')


def eye():
    w = ('<h2 class="g73-h">שלב 1: כיול המסך</h2>'
         '<p>הניחו כרטיס אשראי לאורך הקו (הצד הארוך, 85.6 מ"מ) ושנו את המחוון עד שהקו שווה לאורך הכרטיס.</p>'
         '<label class="g73-l" for="g94-cal">אורך הקו</label><input id="g94-cal" class="g94-range" data-gal94b-cal type="range" min="250" max="800" value="340">'
         '<div class="g94-ruler" data-gal94b-ruler style="height:340px" aria-hidden="true"></div>'
         + '<h2 class="g73-h">שלב 2: מרחק ועין</h2>'
         + sel('dist', 'מרחק בין העיניים למסך', [(1, 'מטר אחד'), (2, '2 מטרים'), (3, '3 מטרים'), (6, '6 מטרים')], 3)
         + sel('eye', 'איזו עין בודקים (מכסים את השנייה)', [('ימין', 'עין ימין'), ('שמאל', 'עין שמאל'), ('שתיהן', 'שתי העיניים')], 'ימין')
         + row(b('start', 'התחילו בדיקה', True))
         + '<h2 class="g73-h">שלב 3: לאן פונות זרועות האות?</h2>'
         '<p class="g94-line" data-gal94b-line>דוגמה: שורה 6/6 ממרחק 3 מטרים היא אות בגובה 4.4 מ"מ.</p>'
         '<div class="g94-plate"><svg data-gal94b-e viewBox="0 0 5 5" width="120" height="120" role="img" aria-label="האות E"><path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="#000"/></svg></div>'
         '<div class="g94-pad">' + b('dir="up"', 'למעלה') + b('dir="left"', 'שמאלה') + b('dir="right"', 'ימינה') + b('dir="down"', 'למטה') + b('dir="no"', 'לא רואים') + '</div>'
         '<p class="g94-big" data-gal94b-result aria-live="polite"></p>' + MSG)
    page(EYE, 'bedikat-reiya', 'בדיקת ראייה אונליין: בדקו את עצמכם עם האות E',
         'בדיקת ראייה עצמית במסך: כיול בעזרת כרטיס אשראי, בחירת מרחק ואות E מסתובבת. בדקו כל עין בנפרד, בחינם ובלי הרשמה. זו לא בדיקה רפואית.',
         'בדיקת ראייה אונליין', 'בדיקה עצמית פשוטה עם אות E בגדלים מדויקים לפי המסך שלכם. לא מחליפה בדיקה אצל איש מקצוע.',
         BRIUT, w, 'eye')


EXERCISES = [
    ('הטיית אגן', 'שוכבים על הגב, ברכיים כפופות. מכווצים בטן ומצמידים את הגב התחתון לרצפה, 5 שניות. לפי המקור: 5 חזרות.', True),
    ('ברך לחזה', 'שוכבים על הגב, ברכיים כפופות. מקרבים ברך אחת לחזה בעזרת הידיים, 5 שניות, ומחליפים רגל. 5 לכל צד.', True),
    ('גלגול ברכיים', 'שוכבים על הגב, ברכיים צמודות וכפופות. מגלגלים אותן לאט לצד, הכתפיים נשארות על הרצפה, 10 שניות. 3 לכל צד.', True),
    ('גשר', 'שוכבים על הגב, ברכיים כפופות וכפות רגליים על הרצפה. מצמידים את הגב לרצפה, מרימים אגן וגב תחתון ויורדים לאט.', True),
    ('בטן עמוקה על ארבע', 'על הידיים והברכיים. אוספים את הבטן התחתונה פנימה בלי לקשת את הגב, 10 שניות, וממשיכים לנשום. 10 חזרות.', True),
    ('הרמת יד על ארבע', 'על ארבע, גב ישר ובטן אסופה. מושיטים יד אחת קדימה, 10 שניות, האגן נשאר מאוזן. 10 לכל צד.', False),
    ('זקיפה על האמות', 'שוכבים על הבטן ונשענים על האמות. מרפים את האגן לרצפה ומרימים בעדינות את פלג הגוף העליון.', False),
    ('כיווץ בטן בשכיבה על הבטן', 'שוכבים על הבטן, ידיים לצד הגוף. אוספים את הבטן סביב הטבור, 5 שניות, וממשיכים לנשום. 3 חזרות.', False),
    ('הרמת רגל בשכיבה על הבטן', 'מכווצים בטן וישבן ומרימים רגל אחת מעט מהרצפה, האגן צמוד, 5 עד 10 שניות. 3 ואז מחליפים.', False),
]


def back():
    boxes = ''.join('<li><label><input type="checkbox" data-gal94b-x="%s"%s> <span><b>%s</b> – %s</span></label></li>'
                    % (esc(n), ' checked' if on else '', n, d) for n, d, on in EXERCISES)
    w = ('<p class="g94-warn"><b>לפני שמתחילים:</b> חוסר תחושה סביב המפשעה או הישבן, אובדן שליטה בשתן או בצואה, חולשה או נימול בשתי הרגליים, כאב בחזה או כאב אחרי תאונה – לא מתאמנים, פונים מיד לחדר מיון או לחירום. עוד סימנים בהמשך הדף.</p>'
         '<h2 class="g73-h">טיימר תרגילי גב</h2>'
         + sel('level', 'קצב', [('30,15', 'עדין: 30 שניות תרגיל, 15 מנוחה'), ('45,15', 'רגיל: 45 תרגיל, 15 מנוחה'), ('60,20', 'ארוך: 60 תרגיל, 20 מנוחה')], '30,15')
         + num('rounds', 'כמה סבבים', 1, 'min="1" max="4"')
         + '<div class="g94-clock"><p data-gal94b-phase>מוכנים?</p><p class="g94-time" data-gal94b-time>0:30</p><p data-gal94b-name>הטיית אגן</p></div>'
         '<p class="g94-note" data-gal94b-total>5 תרגילים, סבב אחד, 3:30 דקות</p>'
         + row(b('start', 'התחילו תרגול', True), b('skip', 'דלגו'), b('reset', 'אפסו'))
         + chk('sound', 'צפצוף בכל החלפה', True)
         + '<h2 class="g73-h">בחרו תרגילים</h2><ul class="g73-checks">' + boxes + '</ul>' + MSG)
    page(BACK, 'targilei-gav', 'תרגילים לכאבי גב תחתון עם טיימר: התחילו בעדינות',
         'תרגילים לכאבי גב תחתון בבית: טיימר, הסבר קצר לכל תרגיל ואזהרות ברורות מתי לפנות לרופא. התחילו לתרגל בעדינות, בחינם ובלי הרשמה ופרסומות.',
         'תרגילים לכאבי גב תחתון', 'תרגילים עדינים עם טיימר. אם משהו מחמיר את הכאב, עוצרים.', BRIUT, w, 'back')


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


if __name__ == '__main__':
    bituach(); tiyum(); mamon(); eye(); back()
    back_link('/kesef/bruto-neto/', BTL, 'מחשבון ביטוח לאומי לשכיר')
    back_link('/kesef/madregot-mas/', TAX, 'תיאום מס: האם צריך')
    back_link('/bait/mismachim/tzavaa/', MAMON, 'טיוטת הסכם ממון')
    back_link('/kelim/briut/ivaron-tzvaim/', EYE, 'בדיקת ראייה אונליין')
    back_link('/kelim/briut/targilei-beten/', BACK, 'תרגילים לכאבי גב תחתון')
