# -*- coding: utf-8 -*-
"""גל 92ב: מחשבון מטריצות, השוואת טקסטים, ראשי תיבות באנגלית, מילים לפי אות.
הרצה: python -I -X utf8 tools/gal92_b.py"""
import html, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gal73h_a as g
from gal73h_a import p, ul, ol, table, links, btn, esc, FREE, PAGES

MAT = '/limudim/matritzot/'
DIFF = '/kelim/tochen/hashvaat-tekstim/'
ACR = '/kelim/tochen/rashei-tevot/anglit/'
LET = '/limudim/milim-be-ot/'
HEB = '/kelim/tochen/rashei-tevot/'
g.NEW = g.NEW + (MAT, DIFF, ACR, LET)

LIMUD = [('לימודים', '/limudim/')]
TOCHEN = [('תוכן', '/kelim/tochen/')]


def sec(title, *texts):
    return (title, ''.join(t if t.startswith(('<ul', '<div', '<ol', '<p')) else p(t) for t in texts))


def b(name, label, main=False):
    return btn('data-gal92b-%s' % name, label, main)


def row(*x):
    return '<div class="g73-btns">%s</div>' % ''.join(x)


def out(name, cls='g73-status'):
    return '<p class="%s" data-gal92b-%s aria-live="polite"></p>' % (cls, name)


def sel(name, label, opts, chosen=None):
    o = ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if str(v) == str(chosen) else '', t) for v, t in opts)
    return ('<label class="g73-l" for="g92-%s">%s</label><select id="g92-%s" class="g73-in" data-gal92b-%s>%s</select>'
            % (name, label, name, name, o))


def page(path, tool, title, desc, h1, sub, crumbs, widget, secs, faq, kind):
    assert 130 <= len(desc) <= 155, (path, len(desc))
    widget = '<div class="g73-card" data-gal92b="%s">%s</div>' % (kind, widget)
    g.page(path, tool, 'kelim', title, desc, h1, sub, crumbs, widget, secs, faq + [FREE], 'gal92b')
    f = os.path.join(PAGES, path.strip('/'), 'index.html')
    s = open(f, encoding='utf-8').read()
    a = '<script src=\\"/assets/gal73h.js\\" defer></script>'
    assert a in s
    s = s.replace(a, a + '<script src=\\"/assets/gal92b.js\\" defer></script><link rel=\\"stylesheet\\" href=\\"/assets/gal92b.css\\">')
    open(f, 'w', encoding='utf-8', newline='\n').write(s)


# ---------- מטריצות ----------
def matrices():
    def mat(n, title):
        dims = [(i, str(i)) for i in range(1, 6)]
        o = ''.join('<option%s>%d</option>' % (' selected' if i == 2 else '', i) for i, _ in dims)
        return ('<div class="g92-mat"%s><b>מטריצה %s</b><div class="g92-size">'
                '<select aria-label="מספר שורות ב-%s" data-gal92b-%sr>%s</select> שורות × '
                '<select aria-label="מספר עמודות ב-%s" data-gal92b-%sc>%s</select> עמודות</div>'
                '<div class="g92-scroll"><table class="g92-grid" data-gal92b-%s></table></div></div>'
                % (' data-gal92b-bbox' if n == 'b' else '', title, title, n, o, title, n, o, n))
    widget = (sel('op', 'איזו פעולה?', [('mul', 'כפל A × B'), ('add', 'חיבור A + B'), ('sub', 'חיסור A − B'),
                                        ('t', 'שחלוף (transpose) של A'), ('det', 'דטרמיננטה של A'), ('inv', 'מטריצה הופכית ל-A')])
              + '<div class="g92-mats">' + mat('a', 'A') + mat('b', 'B') + '</div>'
              + row(b('go', 'חשבו', True), b('clear', 'אפסו את התאים'))
              + out('msg') + '<div data-gal92b-result aria-live="polite"></div>'
              + '<h2 class="g73-h">הדרך, שלב אחר שלב</h2><ol class="g92-steps" data-gal92b-steps></ol>')
    example = '<div class="g92-scroll"><table class="g92-table"><tr><th>תא בתוצאה</th><th>החישוב</th><th>ערך</th></tr>' + ''.join(
        '<tr><td>%s</td><td><bdi dir="ltr">%s</bdi></td><td>%s</td></tr>' % r for r in
        [('שורה 1, עמודה 1', '2·1 + 1·4', '6'), ('שורה 1, עמודה 2', '2·0 + 1·2', '2'),
         ('שורה 2, עמודה 1', '5·1 + 3·4', '17'), ('שורה 2, עמודה 2', '5·0 + 3·2', '6')]) + '</table></div>'
    secs = [
        sec('כפל מטריצות: שורה כפול עמודה',
            'כפל מטריצות אינו כפל תא בתא. כדי למצוא את האיבר בשורה i ובעמודה j של התוצאה, לוקחים את שורה i של המטריצה הראשונה ואת עמודה j של השנייה, מכפילים זוגות לפי הסדר ומחברים את המכפלות. לכן הכפל מוגדר רק כשמספר העמודות של A שווה למספר השורות של B. אם A בגודל 2 על 3 ו-B בגודל 3 על 4, התוצאה בגודל 2 על 4.',
            'זו הדוגמה שמופיעה במחשבון כשפותחים אותו:', example,
            'שימו לב שהסדר חשוב: בדרך כלל A כפול B שונה מ-B כפול A, ולפעמים רק אחת משתי המכפלות מוגדרת בכלל.'),
        sec('חיבור, חיסור ושחלוף',
            'מחברים ומחסרים רק שתי מטריצות באותו גודל, ועושים זאת תא מול תא. שחלוף הופך שורות לעמודות: האיבר שהיה בשורה 2 ובעמודה 3 עובר לשורה 3 ועמודה 2, ומטריצה בגודל 2 על 3 נעשית 3 על 2. מטריצה ששווה לשחלוף של עצמה נקראת סימטרית. שחלוף של מכפלה שווה למכפלת השחלופים בסדר הפוך, וזו בדיקה שאפשר לעשות כאן בקלות.'),
        sec('איך מחשבים דטרמיננטה',
            'דטרמיננטה היא מספר אחד שמתאים למטריצה ריבועית. במטריצה 2 על 2 הנוסחה היא ad פחות bc. בגדלים גדולים יותר המחשבון מדרג את המטריצה: מאפסים את כל מה שמתחת לאלכסון הראשי, ואז מכפילים את איברי האלכסון. חיסור כפולה של שורה משורה אחרת לא משנה את הדטרמיננטה, והחלפה בין שתי שורות הופכת את הסימן שלה.',
            'דטרמיננטה אפס אומרת שהשורות תלויות זו בזו, ולמטריצה כזו אין הופכית.'),
        sec('מטריצה הופכית בדירוג גאוס-ז\'ורדן',
            'ההופכית של A היא המטריצה שכפולה ב-A נותנת את מטריצת היחידה. כדי למצוא אותה כותבים את A ולידה את מטריצת היחידה, ומבצעים פעולות שורה על שתיהן יחד עד שבצד של A מתקבלת היחידה. מה שנוצר בצד השני הוא ההופכית. כל פעולה מוצגת כאן עם המטריצה שאחריה, כך שאפשר להשוות לפתרון שכתבתם במחברת ולמצוא בדיוק איפה טעיתם.',
            'אחרי שקיבלתם הופכית, אפשר לבדוק אותה: מעתיקים את התוצאה ל-B, בוחרים כפל, ומוודאים שמתקבלת היחידה.'),
        sec('שברים, עשרוניים ומספרים שליליים',
            'אפשר להקליד בתא מספר שלם, מספר שלילי, מספר עשרוני כמו 0.5 או שבר כמו 2/3. החישוב נעשה בשברים מדויקים, בלי עיגולים, ולכן שליש נשאר 1/3 ולא הופך ל-0.333. זה נוח במיוחד בבדיקת תרגילי בית באלגברה לינארית. הגודל המרבי הוא 5 על 5, וזה מכסה את רוב התרגילים שפותרים ביד. הכול רץ בדפדפן, ושום מספר לא נשלח לשרת.'),
        sec('איך להשתמש במחשבון לתרגול',
            'כדי ללמוד ולא רק להעתיק תשובה, פתרו קודם את התרגיל בעצמכם על דף. אחר כך הקלידו את אותן מטריצות, לחצו "חשבו" והשוו שורה אחר שורה. אם התוצאות שונות, חפשו את הצעד הראשון שבו נפרדתם. טעויות שכיחות הן סימן מינוס שנשמט, בלבול בין שורה לעמודה, ושכחה להפוך את הסימן אחרי החלפת שורות. בטלפון אפשר לגלול את המטריצות הרחבות הצידה.'),
        ('עוד כלים למתמטיקה', links(('/limudim/mishvaa-ribuit/', 'משוואה ריבועית'), ('/limudim/poter/', 'פותר תרגילים'), ('/limudim/stiyat-teken/', 'סטיית תקן'), ('/limudim/memutza/', 'ממוצע'), ('/limudim/matematika/', 'מתמטיקה'), ('/limudim/', 'כל כלי הלימודים'))),
    ]
    faq = [('מתי אפשר לכפול שתי מטריצות?', 'כשמספר העמודות של הראשונה שווה למספר השורות של השנייה.'),
           ('למה יוצא לי שאין הופכית?', 'הדטרמיננטה שווה לאפס, כלומר שורה אחת היא צירוף של האחרות. בדקו שהקלדתם נכון את כל התאים.'),
           ('אפשר להקליד שברים?', 'כן, בצורה 3/4, וגם עשרוניים ושליליים. התוצאה מוצגת כשבר מצומצם.'),
           ('מה הגודל הגדול ביותר?', '5 שורות ו-5 עמודות בכל מטריצה.'),
           ('האם A כפול B שווה ל-B כפול A?', 'בדרך כלל לא. החליפו בין הערכים ותראו את ההבדל.'),
           ('מהי מטריצת היחידה?', 'מטריצה ריבועית עם 1 באלכסון הראשי ו-0 בכל שאר התאים. כפל בה לא משנה את המטריצה.')]
    page(MAT, 'matritzot', 'מחשבון מטריצות: חשבו עם הסבר שלב אחר שלב',
         'מחשבון מטריצות עם הסברים: כפל, חיבור, חיסור, שחלוף, דטרמיננטה והופכית, שלב אחר שלב. חשבו עכשיו.',
         'מחשבון מטריצות', 'בוחרים פעולה, ממלאים את התאים ורואים תוצאה ודרך.', LIMUD, widget, secs, faq, 'matrix')


# ---------- השוואת טקסטים ----------
def differ():
    ta = 'שלום לכולם,\nהפגישה תתקיים ביום שלישי בשעה שמונה.\nנא להביא מחברת ועט.'
    tb = 'שלום לכולם,\nהפגישה תתקיים ביום רביעי בשעה שמונה וחצי.\nנא להביא מחברת ועט.\nבהצלחה!'

    def area(n, label, v):
        return ('<label class="g73-l" for="g92-%s">%s</label><textarea id="g92-%s" class="g92-area" rows="6" data-gal92b-%s>%s</textarea>'
                % (n, label, n, n, esc(v)))
    widget = (area('a', 'הטקסט המקורי', ta) + area('b', 'הטקסט החדש', tb)
              + sel('mode', 'להשוות לפי', [('word', 'מילים'), ('line', 'שורות')])
              + '<div class="g92-opts"><label><input type="checkbox" data-gal92b-spaces checked> להתעלם מהבדלי רווחים</label>'
              + '<label><input type="checkbox" data-gal92b-nikud> להתעלם מניקוד</label></div>'
              + row(b('go', 'השוו', True), b('swap', 'החליפו צדדים'), b('copy', 'העתיקו את ההבדלים'), b('clear', 'נקו'))
              + out('sum') + out('msg') + '<div class="g92-diff" data-gal92b-result></div>')
    secs = [
        sec('איך קוראים את התוצאה',
            'מילים שנוספו בטקסט החדש מסומנות בקו תחתון ובאותיות מודגשות. מילים שהיו במקור ונמחקו מסומנות בקו חוצה. כל השאר זהה בשני הטקסטים. מילה שהוחלפה מופיעה פעמיים: קודם הישנה עם קו חוצה, ואחריה החדשה עם קו תחתון. בהשוואה לפי שורות כל שורה מקבלת סימן פלוס או מינוס, וזה נוח לרשימות, לטבלאות שהועתקו כטקסט ולקוד.',
            'הסימון נשען על קווים ולא רק על צבע, כדי שיהיה ברור גם בהדפסה בשחור לבן וגם למי שמתקשה להבחין בין צבעים.'),
        sec('מתי השוואת מסמכים חוסכת זמן',
            ul('קיבלתם חזרה חוזה או הסכם ואתם רוצים לדעת מה הצד השני שינה.',
               'מורה או מנחה תיקנו עבודה, ואתם רוצים לראות את כל התיקונים במקום אחד.',
               'יש שתי גרסאות של אותו שיעור, נאום או מכתב, ולא ברור איזו עדכנית ומה נוסף בה.',
               'עורכים טקסט באתר ורוצים לוודא שלא נמחקה פסקה בטעות.',
               'בודקים שהעתקה ידנית של טקסט יצאה מדויקת, מילה במילה.'),
            'בהסכמים ובמסמכים חשובים עוברים גם בעין על המסמך המלא. הכלי משווה טקסט בלבד, ולכן שינוי בגופן, בהדגשה או בתמונה לא יופיע בו.'),
        sec('התעלמות מניקוד ומרווחים',
            'בעברית קורה הרבה ששני נוסחים זהים נראים שונים לתוכנה רק משום שבאחד יש ניקוד או טעמים. כשמסמנים "להתעלם מניקוד", המילים מושוות לפי האותיות בלבד, והתצוגה נשארת עם הניקוד של הטקסט החדש.',
            'הבדלי רווחים נוצרים בדרך כלל בהעתקה מקובץ PDF או ממייל: רווח כפול, מעבר שורה באמצע משפט או טאב. כשהאפשרות מסומנת, הם לא נחשבים שינוי. אם דווקא הרווחים חשובים לכם, למשל בקוד, בטלו את הסימון.'),
        sec('השוואה לפי מילים או לפי שורות',
            'השוואה לפי מילים מתאימה לפסקאות רצופות: מכתבים, מאמרים ודברי תורה. היא מראה בדיוק איזו מילה השתנתה בתוך המשפט. השוואה לפי שורות מתאימה כשכל שורה היא פריט בפני עצמו, כמו רשימת תלמידים, מצרכים או שורות קוד, ושם גם שינוי של תו אחד מסמן את השורה כולה.',
            'טקסטים ארוכים מאוד ושונים מאוד זה מזה כדאי להשוות פרק אחר פרק, כדי שהדפדפן לא ייתקע והתוצאה תהיה קלה לקריאה.'),
        sec('פרטיות: הטקסט נשאר אצלכם',
            'ההשוואה נעשית כולה בדפדפן שלכם. הטקסטים לא נשלחים לשרת, לא נשמרים ולא נרשמים בשום מקום, וסגירת הדף מוחקת אותם. לכן אפשר להדביק גם מסמך פנימי או מכתב אישי, כמובן לפי הכללים של מקום העבודה שלכם. אפשר להעתיק את רשימת ההבדלים בלבד ולשלוח אותה למי שצריך לאשר את השינויים.'),
        ('עוד כלים לטקסט', links(('/kelim/tochen/sfirat-milim/', 'ספירת מילים'), ('/kelim/tochen/hipuch-tekst/', 'היפוך טקסט'), ('/kelim/tochen/milim-nirdafot/', 'מילים נרדפות'), ('/kelim/tochen/hakraa/', 'הקראת טקסט'), (HEB, 'ראשי תיבות'), ('/kelim/tochen/', 'כל כלי התוכן'))),
    ]
    faq = [('איך משווים שני קבצי וורד?', 'מעתיקים את התוכן של כל קובץ ומדביקים בתיבה המתאימה. הכלי משווה את הטקסט, לא את העיצוב.'),
           ('הטקסט שלי נשלח לשרת?', 'לא. כל ההשוואה רצה בדפדפן.'),
           ('למה כל השורה מסומנת כשהשתנתה רק מילה?', 'בחרתם השוואה לפי שורות. עברו להשוואה לפי מילים.'),
           ('זה עובד גם באנגלית?', 'כן, בכל שפה שמפרידה מילים ברווחים.'),
           ('פיסוק נחשב שינוי?', 'כן. פסיק או נקודה שנוספו למילה יסמנו אותה.'),
           ('איך מתעלמים מניקוד ומרווחים?', 'מסמנים את התיבות "להתעלם מניקוד" ו"להתעלם מהבדלי רווחים" ולוחצים "השוו".'),
           ('אפשר להשוות בטלפון?', 'כן. התיבות מסודרות זו מתחת לזו.')]
    page(DIFF, 'hashvaat-tekstim', 'השוואת טקסטים: הדביקו וראו מה השתנה',
         'השוואת טקסטים אונליין בעברית: הדביקו שתי גרסאות וראו מה נוסף ומה נמחק, לפי מילים או שורות, עם התעלמות מניקוד ורווחים. בחינם ובפרטיות.',
         'השוואת טקסטים', 'מדביקים את הגרסה הישנה ואת החדשה, וההבדלים מסומנים מיד.', TOCHEN, widget, secs, faq, 'diff')


# ---------- ראשי תיבות באנגלית ----------
ACRONYMS = '''
ASAP|As Soon As Possible|בהקדם האפשרי
FYI|For Your Information|לידיעתך
BTW|By The Way|דרך אגב
FAQ|Frequently Asked Questions|שאלות נפוצות
DIY|Do It Yourself|עשה זאת בעצמך
ETA|Estimated Time of Arrival|זמן הגעה משוער
RSVP|Répondez S'il Vous Plaît (צרפתית)|נא אשרו הגעה
FOMO|Fear Of Missing Out|פחד להחמיץ
LOL|Laughing Out Loud|צוחק בקול
OMG|Oh My God|אלוהים אדירים (קריאת הפתעה)
IDK|I Don't Know|אני לא יודע
IMO|In My Opinion|לדעתי
IMHO|In My Humble Opinion|לעניות דעתי
TBH|To Be Honest|האמת היא
BRB|Be Right Back|תכף חוזר
TTYL|Talk To You Later|נדבר אחר כך
AFK|Away From Keyboard|לא ליד המקלדת
TL;DR|Too Long; Didn't Read|ארוך מדי, בקיצור
ICYMI|In Case You Missed It|אם פספסתם
AKA|Also Known As|הידוע גם בשם
TBA|To Be Announced|יפורסם בהמשך
TBD|To Be Determined|ייקבע בהמשך
N/A|Not Applicable / Not Available|לא רלוונטי או לא זמין
FWIW|For What It's Worth|למה שזה שווה
AFAIK|As Far As I Know|למיטב ידיעתי
IRL|In Real Life|בחיים האמיתיים
DM|Direct Message|הודעה פרטית
PM|Private Message / Project Manager|הודעה פרטית או מנהל פרויקט
NP|No Problem|אין בעיה
THX|Thanks|תודה
PLS|Please|בבקשה
GG|Good Game|משחק טוב
GL|Good Luck|בהצלחה
XOXO|Hugs and Kisses|חיבוקים ונשיקות
PS|Post Scriptum|נ.ב., תוספת אחרי החתימה
CC|Carbon Copy|העתק (מכותב למייל)
BCC|Blind Carbon Copy|העתק מוסתר
RE|Regarding / Reply|בנוגע ל, תשובה
FW|Forward|העברה של הודעה
EOD|End Of Day|סוף יום העבודה
EOM|End Of Message / End Of Month|סוף ההודעה או סוף החודש
OOO|Out Of Office|מחוץ למשרד
WFH|Work From Home|עבודה מהבית
CEO|Chief Executive Officer|מנכ"ל
CFO|Chief Financial Officer|סמנכ"ל כספים
CTO|Chief Technology Officer|סמנכ"ל טכנולוגיות
COO|Chief Operating Officer|סמנכ"ל תפעול
CMO|Chief Marketing Officer|סמנכ"ל שיווק
VP|Vice President|סגן נשיא או סמנכ"ל
HR|Human Resources|משאבי אנוש
PR|Public Relations|יחסי ציבור
QA|Quality Assurance|הבטחת איכות
R&D|Research and Development|מחקר ופיתוח
B2B|Business To Business|מכירה בין עסקים
B2C|Business To Consumer|מכירה מעסק לצרכן
KPI|Key Performance Indicator|מדד ביצוע מרכזי
ROI|Return On Investment|תשואה על ההשקעה
CRM|Customer Relationship Management|ניהול קשרי לקוחות
ERP|Enterprise Resource Planning|תכנון משאבי הארגון
CTA|Call To Action|קריאה לפעולה
CTR|Click-Through Rate|שיעור ההקלקה
CPC|Cost Per Click|עלות להקלקה
CPM|Cost Per Mille|עלות לאלף חשיפות
SEO|Search Engine Optimization|קידום אורגני במנועי חיפוש
PPC|Pay Per Click|תשלום לפי הקלקה
SaaS|Software as a Service|תוכנה כשירות
MVP|Minimum Viable Product / Most Valuable Player|מוצר ראשוני מינימלי, או השחקן המצטיין
NDA|Non-Disclosure Agreement|הסכם סודיות
IPO|Initial Public Offering|הנפקה ראשונה לציבור
VAT|Value Added Tax|מס ערך מוסף (מע"מ)
GDP|Gross Domestic Product|תוצר מקומי גולמי
ATM|Automated Teller Machine / At The Moment|כספומט, וגם "כרגע"
PIN|Personal Identification Number|קוד אישי
IBAN|International Bank Account Number|מספר חשבון בנק בינלאומי
LLC|Limited Liability Company|חברה בערבון מוגבל (בארצות הברית)
Ltd|Limited|בע"מ
Inc|Incorporated|תאגיד רשום
POS|Point Of Sale|נקודת מכירה
FIFO|First In, First Out|נכנס ראשון יוצא ראשון
CV|Curriculum Vitae|קורות חיים
ID|Identification / Identity Document|זיהוי, תעודה מזהה
DOB|Date Of Birth|תאריך לידה
AM|Ante Meridiem|לפני הצהריים
PM.|Post Meridiem|אחר הצהריים
AD|Anno Domini|לספירה
BC|Before Christ|לפני הספירה
GMT|Greenwich Mean Time|שעון גריניץ'
UTC|Coordinated Universal Time|הזמן האוניברסלי המתואם
etc.|Et Cetera|וכדומה
e.g.|Exempli Gratia|לדוגמה
i.e.|Id Est|כלומר
vs.|Versus|מול, לעומת
CPU|Central Processing Unit|מעבד
GPU|Graphics Processing Unit|מעבד גרפי
RAM|Random Access Memory|זיכרון גישה אקראית
ROM|Read-Only Memory|זיכרון לקריאה בלבד
SSD|Solid State Drive|כונן מצב מוצק
HDD|Hard Disk Drive|כונן קשיח
USB|Universal Serial Bus|חיבור טורי אוניברסלי
PC|Personal Computer|מחשב אישי
OS|Operating System|מערכת הפעלה
UI|User Interface|ממשק משתמש
UX|User Experience|חוויית משתמש
AI|Artificial Intelligence|בינה מלאכותית
ML|Machine Learning|למידת מכונה
LLM|Large Language Model|מודל שפה גדול
API|Application Programming Interface|ממשק תכנות יישומים
SDK|Software Development Kit|ערכת פיתוח תוכנה
IDE|Integrated Development Environment|סביבת פיתוח משולבת
HTML|HyperText Markup Language|שפת סימון לדפי אינטרנט
CSS|Cascading Style Sheets|גיליונות סגנון לעיצוב דפים
SQL|Structured Query Language|שפת שאילתות למסדי נתונים
JSON|JavaScript Object Notation|פורמט טקסט להעברת נתונים
XML|Extensible Markup Language|שפת סימון להעברת נתונים
URL|Uniform Resource Locator|כתובת של דף או קובץ ברשת
HTTP|HyperText Transfer Protocol|פרוטוקול העברת דפי אינטרנט
HTTPS|HyperText Transfer Protocol Secure|אותו פרוטוקול, בהצפנה
FTP|File Transfer Protocol|פרוטוקול העברת קבצים
IP|Internet Protocol / Intellectual Property|פרוטוקול האינטרנט, וגם קניין רוחני
DNS|Domain Name System|מערכת שמות המתחם
VPN|Virtual Private Network|רשת פרטית וירטואלית
LAN|Local Area Network|רשת מקומית
WAN|Wide Area Network|רשת רחבה
ISP|Internet Service Provider|ספקית אינטרנט
WWW|World Wide Web|הרשת העולמית
PDF|Portable Document Format|פורמט מסמך נייד
JPEG|Joint Photographic Experts Group|פורמט תמונה דחוס
PNG|Portable Network Graphics|פורמט תמונה עם שקיפות
GIF|Graphics Interchange Format|פורמט תמונה מונפשת
SVG|Scalable Vector Graphics|גרפיקה וקטורית
SMS|Short Message Service|מסרון
MMS|Multimedia Messaging Service|מסרון עם תמונה או וידאו
SIM|Subscriber Identity Module|כרטיס מנוי בטלפון
GPS|Global Positioning System|מערכת מיקום עולמית
QR|Quick Response (code)|קוד לסריקה מהירה
NFC|Near Field Communication|תקשורת לטווח קצר מאוד
LED|Light Emitting Diode|דיודה פולטת אור
LCD|Liquid Crystal Display|מסך גביש נוזלי
TV|Television|טלוויזיה
HD|High Definition|הבחנה גבוהה
OTP|One-Time Password|סיסמה חד פעמית
2FA|Two-Factor Authentication|אימות דו שלבי
IoT|Internet of Things|האינטרנט של הדברים
VR|Virtual Reality|מציאות מדומה
AR|Augmented Reality|מציאות רבודה
UFO|Unidentified Flying Object|עצם מעופף לא מזוהה
DNA|Deoxyribonucleic Acid|החומר התורשתי
RNA|Ribonucleic Acid|חומצה ריבונוקלאית
BMI|Body Mass Index|מדד מסת הגוף
IQ|Intelligence Quotient|מנת משכל
ER|Emergency Room|חדר מיון
ICU|Intensive Care Unit|טיפול נמרץ
CPR|Cardiopulmonary Resuscitation|החייאה
MRI|Magnetic Resonance Imaging|דימות תהודה מגנטית
CT|Computed Tomography|טומוגרפיה ממוחשבת
ECG|Electrocardiogram|תרשים לב (א.ק.ג)
ADHD|Attention Deficit Hyperactivity Disorder|הפרעת קשב וריכוז
PTSD|Post-Traumatic Stress Disorder|הפרעת דחק פוסט טראומטית
HIV|Human Immunodeficiency Virus|נגיף הכשל החיסוני
UN|United Nations|האומות המאוחדות
EU|European Union|האיחוד האירופי
USA|United States of America|ארצות הברית
UK|United Kingdom|הממלכה המאוחדת
NATO|North Atlantic Treaty Organization|ברית נאט"ו
WHO|World Health Organization|ארגון הבריאות העולמי
UNESCO|United Nations Educational, Scientific and Cultural Organization|אונסק"ו, ארגון החינוך והתרבות של האו"ם
NASA|National Aeronautics and Space Administration|סוכנות החלל של ארצות הברית
FBI|Federal Bureau of Investigation|לשכת החקירות הפדרלית
CIA|Central Intelligence Agency|סוכנות הביון המרכזית
NGO|Non-Governmental Organization|ארגון לא ממשלתי
IMF|International Monetary Fund|קרן המטבע הבין-לאומית
PhD|Doctor of Philosophy|תואר דוקטור
MBA|Master of Business Administration|תואר שני במנהל עסקים
BA|Bachelor of Arts|תואר ראשון במדעי הרוח והחברה
BSc|Bachelor of Science|תואר ראשון במדעים
MA|Master of Arts|תואר שני במדעי הרוח והחברה
GPA|Grade Point Average|ממוצע ציונים
PE|Physical Education|חינוך גופני
SOS|אות מצוקה בקוד מורס (אינו ראשי תיבות)|קריאה לעזרה
'''


def acronyms():
    rows = [tuple(l.split('|')) for l in ACRONYMS.strip().split('\n')]
    rows = [('pm (שעה)' if r[0] == 'PM.' else r[0], r[1], r[2]) for r in rows]
    assert all(len(r) == 3 for r in rows) and len(set(r[0] for r in rows)) == len(rows) and len(rows) >= 150, len(rows)
    rows.sort(key=lambda r: r[0].lower())
    items = ''.join('<li data-gal92b-row="%s"><b>%s</b><bdi dir="ltr">%s</bdi><span>%s</span></li>' % (esc(a), esc(a), esc(f), esc(h))
                    if not any('\u0590' <= c <= '\u05ff' for c in f) else
                    '<li data-gal92b-row="%s"><b>%s</b><span>%s · </span><span>%s</span></li>' % (esc(a), esc(a), esc(f), esc(h))
                    for a, f, h in rows)
    widget = ('<label class="g73-l" for="g92-q">חפשו קיצור, מילה באנגלית או פירוש בעברית</label>'
              '<input id="g92-q" class="g73-in" data-gal92b-q type="search" placeholder="למשל: ASAP, meeting, משאבי אנוש" autocomplete="off">'
              + '<p class="g92-count" data-gal92b-count aria-live="polite">%d קיצורים</p>' % len(rows)
              + '<ul class="g92-list">%s</ul>' % items)
    secs = [
        sec('קיצורים באנגלית בצ\'אט ובווטסאפ',
            'בהודעות קצרות כותבים הרבה בקיצור: LOL כשמשהו מצחיק, BRB כשיוצאים לרגע, IDK כשלא יודעים, TBH לפני אמירה כנה. רוב הקיצורים האלה לא רשמיים, ולכן לא משתמשים בהם במייל לעבודה או במכתב לגוף ממשלתי. אם קיבלתם הודעה עם אותיות שלא ברורות לכם, הקלידו אותן בתיבת החיפוש שלמעלה, בלי להתחשב באותיות גדולות או קטנות ובלי נקודות.'),
        sec('קיצורים במייל ובעבודה',
            'ASAP מבקש לטפל בהקדם, EOD מציין שהכוונה לסוף יום העבודה, ו-OOO מופיע בתשובה אוטומטית של מי שאינו במשרד. בשורת הנמענים CC הוא העתק גלוי ו-BCC העתק שהאחרים לא רואים. בתואר התפקידים שבחתימה מופיעים לרוב CEO, CFO, CTO או VP, ובדיוני שיווק ומכירות CTA, ROI ו-KPI.',
            'כשכותבים לאדם שאינו מהתחום, עדיף לכתוב את הביטוי המלא בפעם הראשונה ואת הקיצור בסוגריים, ומשם והלאה להשתמש בקיצור.'),
        sec('ראשי תיבות במחשבים ובטכנולוגיה',
            'CPU הוא המעבד, RAM הזיכרון שעובד כשהמחשב דולק, ו-SSD או HDD הם הכוננים שבהם הקבצים נשמרים. ברשת תפגשו URL, DNS, VPN ו-HTTPS, ובקבצים PDF, PNG ו-SVG. מי שלומד תכנות יראה כל הזמן HTML, CSS, API ו-JSON. הפירוש בעברית כאן קצר בכוונה, כדי שאפשר יהיה להבין את המשפט שקראתם ולהמשיך.'),
        sec('ראשי תיבות, אקרונים וקיצור: מה ההבדל',
            'אקרונים נקרא באנגלית acronym כשהוגים אותו כמילה, כמו NASA או NATO. כשאומרים אות אחר אות, כמו FBI או CPU, קוראים לזה לעתים initialism. יש גם קיצורים מלטינית, כמו e.g לדוגמה, i.e כלומר ו-etc וכדומה. כדאי לא לבלבל בין e.g ל-i.e: הראשון פותח רשימת דוגמאות, השני מסביר מחדש את מה שנאמר.',
            'לקיצור אחד יכולים להיות כמה פירושים לפי ההקשר, למשל PM, ATM או IP. לכן קוראים את כל המשפט לפני שמחליטים.'),
        sec('איך מחפשים קיצור במילון', 'מקלידים בתיבה שלמעלה את הקיצור, מילה באנגלית או פירוש בעברית. הרשימה מסתננת תוך כדי הקלדה, ולכל שורה יש את הקיצור, הביטוי המלא והפירוש.'),
            sec('ראשי תיבות בעברית',
            'מחפשים קיצור בעברית, כמו אלה שבגמרא, בצבא או במסמכים? יש לנו מאגר נפרד, עם פענוח של טקסט שלם.',
            links((HEB, 'ראשי תיבות בעברית')),
            links(('/limudim/psychometri/milim-beanglit/', 'מילים באנגלית לפסיכומטרי'), ('/kelim/tochen/tirgum/', 'תרגום'), ('/limudim/kartisiot/', 'כרטיסיות זיכרון'), ('/kelim/tochen/', 'כל כלי התוכן'))),
    ]
    faq = [('מה ההבדל בין CC ל-BCC?', 'ב-CC כל הנמענים רואים שהכתובת קיבלה העתק. ב-BCC הכתובת מוסתרת מהאחרים.'),
           ('מה פירוש ASAP?', 'As Soon As Possible, כלומר בהקדם האפשרי.'),
           ('מה זה i.e ומה זה e.g?', 'i.e פירושו "כלומר", ו-e.g פירושו "לדוגמה".'),
           ('מה ההבדל בין AM ל-PM?', 'AM הוא לפני הצהריים ו-PM אחר הצהריים, בשעון של 12 שעות.'),
           ('כמה קיצורים יש ברשימה?', '%d קיצורים נפוצים, עם הביטוי המלא ופירוש בעברית.' % len(rows)),
           ('אפשר לחפש לפי פירוש בעברית?', 'כן. מקלידים בתיבת החיפוש מילה מהפירוש בעברית או מהביטוי באנגלית, והרשימה מסתננת בהתאם.'),
           ('לא מצאתי קיצור, מה עושים?', 'חפשו את המילה במשפט שסביבו. ייתכן שזה קיצור פנימי של ארגון או של תחום מקצועי.')]
    page(ACR, 'rashei-tevot-anglit', 'ראשי תיבות באנגלית: חפשו פירוש בעברית',
         'ראשי תיבות באנגלית ופירושם: חפשו ASAP, FYI, CEO ועוד, וקבלו את הביטוי המלא ואת המשמעות בעברית. מאגר קיצורים מהעבודה, מהצ\'אט ומהמחשב, בחינם.',
         'ראשי תיבות באנגלית', 'מקלידים את הקיצור ורואים מה הוא אומר.', TOCHEN + [('ראשי תיבות', HEB)], widget, secs, faq, 'acro')
    return len(rows)


# ---------- מילים לפי אות ----------
WORDS = {
    'א': 'אבא אמא אח אחות אור אוזן אף אצבע ארון ארגז אריה אבטיח אגס אפרסק אורז אוהל אופניים אוטובוס אבן אדמה אגם איש אישה אווז איל ארנב אנייה אבוב אגוז אלון',
    'ב': 'בית בובה בלון ברווז בננה בגד בוקר באר ברז בול בצל בצק ביצה בקבוק בריכה ברק בן בת בטן ברך בושם בולבול בקר בורג במה בשר בדיחה ברוש בוץ',
    'ג': 'גג גן גדר גזר גמל גלגל גשם גשר גבינה גוזל גור גיטרה גלידה גלים גביע גבעה גדי גרב גרון גב גחלילית גליל גמד גומה גפרור גרעין גינה גרזן',
    'ד': 'דג דגל דלת דלי דבש דוב דולפין דוד דודה דרך דשא דף דפדפת דמעה דינוזאור דיו דיסה דלעת דם דקל דבורה דוכן דרור דרקון דובדבן דחליל דלק דירה דיבור',
    'ה': 'הר הרים הדס הגה הדר היכל המון הפתעה היפופוטם הליקופטר המבורגר הרפתקה הזמנה הצגה הפסקה הצלה הצלחה הקשבה הורה הורים הלל הגדה הבדלה הדלקה הקפה הצעה החלטה הגינות התעמלות הסעה הוראה',
    'ו': 'ורד וילון וו ותיק ורוד ועד ופל ויטמין וירוס וידאו ואזה וטרינר ולד ועדה ויכוח ותרן ויולה וניל וסט וריד ושט וידוי ודאי ויתור ועידה ותק וידוא ורדים וילונות ווים',
    'ז': 'זאב זברה זהב זית זמר זמיר זנב זר זרע זכוכית זוג זקן זמן זריחה זיקית זנגביל זבוב זרוע זחל זיכרון זירה זפת זמירות זהירות זחילה זגג זכות זיקוקים',
    'ח': 'חלון חתול חמור חלב חולצה חצר חדר חג חגורה חומה חול חורף חזה חטיף חיה חייל חיוך חיטה חלה חלום חסה חסידה חצאית חציל חרוז חרק חשמל חבל חבר חנוכייה',
    'ט': 'טבעת טלה טלפון טל טבע טחינה טיול טיפה טירה טנא טס טעם טפט טרקטור טווס טוסט טושים טלית טנק טיח טבח טבק טלוויזיה טלסקופ טמפו טנדר טפטפת טרמפולינה טוחן טוב',
    'י': 'יד ים ירח ילד ילדה יום ילקוט יונה יער יין ירק ירקן ינשוף יסמין יציאה ישיבה יתוש יתד יבשה יהלום ידית ידיד יוגורט יוון יורה יחף יריד ירידה ישן יפה',
    'כ': 'כיסא כלב כדור כובע כוס כף כפית כפתור כר כריך כיתה כביש כבשה כוכב כנף כינור כתר כתף כיס כיור כיכר כלי כלה כרוב כרם כרטיס כתב כתובת כביסה כדורגל',
    'ל': 'לב לחם לימון ליצן לוח לילה לול לביבה לטאה לשון לבן לבנה לגימה להבה להקה לוויתן לוטרה לולב לוף ליטוף לימוד לכלוך לעיסה לפת לקח לקוח לשכה לבוש לגו',
    'מ': 'מים מלח מלך מלכה מחברת מחק מטוס מטרייה מזלג מזוודה מטבח מיטה מכונית מגדל מגבת מדף מדרגות מנורה מסרק מספריים מעיל מפה מפתח מצלמה מקל מקלדת מראה משקפיים משאית מתנה',
    'נ': 'נר נעל נחש נמר נמלה נהר נחל נוצה נוף נזם נחיר ניר נכד נכדה נמל נס נסיך נסיכה נעורים נפט נץ נקודה נקניק נרקיס נשר נשיקה נגר נדנדה נבט נהג',
    'ס': 'סבא סבתא סוס סולם סל סלט סכין ספר ספה ספינה סביבון סבון סדין סוודר סוכר סוכה סנדל סנאי ספסל סרגל סרט סרטן ספוג סופגנייה סירה סיר סלע סנונית סתיו סוכרייה',
    'ע': 'עץ עלה עלים עיפרון עין עכבר עכביש עגלה עגבנייה עוגה עוגייה עוף עז עזרה עט עטלף עמוד ענב ענן ענף עפיפון עצם ערב ערוגה ערמון עשב עולם עיתון עגל עטיפה',
    'פ': 'פה פיל פרח פרפר פרה פלפל פסנתר פנס פעמון פח פטיש פטריה פיצה פיתה פלסטלינה פנים פסל פקק פרוסה פרי פרצוף פשטידה פתק פתח פארק פינה פינגווין פוחלץ פסגה פזמון',
    'צ': 'צב צבע צבי צוואר צדף צלחת צנון צנצנת ציפור ציפורן צפרדע צל צלב צמה צמר צמח צנוניות צעיף צעצוע צריף צרצר צריח צהריים ציור צינור צוק צוות צלצול צמיג צחוק',
    'ק': 'קוף קיר קשת קלמר קופסה קערה קנקן קרש קרן קרח קיפוד קטר קבוצה קדרה קוביה קוצים קטנית קיץ קליפה קמח קנה קסם קפה קציצה קרוסלה קרנף קישוא קיוי קוסם קנגורו',
    'ר': 'ראש רגל רכבת רדיו רופא רמזור רעם רוח רצפה רקפת רימון רחוב רחפן ריבה ריצה רכב רמקול רעשן רשת רשימה רהיט רוכסן ריח ריס רצועה רקדנית רדיד רוטב רועה רוגטקה',
    'ש': 'שמש שמיים שולחן שושנה שעון שן שפה שער שק שקד שוקולד שמלה שמיכה שלג שלט שלולית שועל שור שזיף שטיח שיר שיניים שיחה שלום שבת שביל שכן שעועית שרשרת שפן',
    'ת': 'תפוח תפוז תות תמר תאנה תיק תינוק תינוקת תרנגול תרנגולת תולעת תוף תורן תחתונים תחנה תיבה תיש תכלת תלמיד תלמידה תמונה תנור תעלה תפילה תקרה תריס תרמיל תשבץ תירס תלבושת',
}
# תיקון: הסרת מילים שאינן פשוטות או שאינן ודאיות
DROP = {'אבוב', 'דרור', 'טס', 'טנא', 'טוחן', 'יחף', 'יורה', 'לוף', 'לקח', 'לוטרה', 'רדיד', 'רוגטקה', 'פוחלץ', 'נזם', 'טמפו', 'ולד', 'וידוי', 'ותק', 'וידוא', 'זפת', 'צלב', 'טבק', 'יוון'}


def letters():
    words = {k: [w for w in v.split() if w not in DROP] for k, v in WORDS.items()}
    assert len(words) == 22
    for k, v in words.items():
        assert len(v) >= 25 and len(set(v)) == len(v), (k, len(v))
        assert all(w[0] == k for w in v), (k, [w for w in v if w[0] != k])
    btns = ''.join('<button type="button" data-gal92b-letter="%s" aria-pressed="%s">%s</button>' % (k, 'true' if k == 'ה' else 'false', k) for k in words)
    widget = ('<div class="g92-letters" role="group" aria-label="בחרו אות">%s</div>' % btns
              + '<div class="g92-sheet"><h2 class="g92-h" data-gal92b-title>מילים באות ה</h2>'
              + '<p class="g92-count" data-gal92b-count>%d מילים</p>' % len(words['ה'])
              + '<ul class="g92-words" data-gal92b-list>%s</ul></div>' % ''.join('<li>%s</li>' % w for w in words['ה'])
              + row(b('print', 'הדפיסו את הרשימה', True), b('copy', 'העתיקו את המילים')) + out('msg')
              + '<script type="application/json" data-json>%s</script>' % json.dumps(words, ensure_ascii=False))
    tbl = '<div class="g92-scroll"><table class="g92-table"><tr><th>אות</th><th>מילים לדוגמה</th></tr>%s</table></div>' % ''.join(
        '<tr><th>%s</th><td>%s</td></tr>' % (k, ', '.join(v[:8])) for k, v in words.items())
    secs = [
        sec('איך מלמדים אות חדשה בכיתה א\'',
            'מתחילים מהצליל ולא מהשם של האות: אומרים כמה מילים שמתחילות בה, מדגישים את הצליל הראשון ומבקשים מהילד להוסיף מילה משלו. אחר כך מראים את צורת האות, כותבים אותה יחד באוויר או בחול, ורק אז קוראים מילים מהרשימה. מילים שהילד מכיר מהבית ומהגן עוזרות לו לקשר בין הסימן לצליל בלי להתאמץ להבין את המשמעות.',
            'שיעור קצר וחוזר עדיף על שיעור ארוך אחד. אפשר לקחת אות אחת ליום, ובסוף השבוע לחזור על כולן.'),
        sec('משחקים עם רשימת המילים',
            ul('ציד אותיות: מחפשים בבית חפצים שמתחילים באות שנבחרה ומסמנים וי ליד כל מילה שנמצאה.',
               'אות ראשונה: ההורה אומר מילה, והילד מנחש באיזו אות היא מתחילה.',
               'ציור וכתיבה: בוחרים שלוש מילים מהרשימה, מציירים כל אחת וכותבים מתחת.',
               'מי נשאר: מדפיסים, גוזרים, מערבבים מילים משתי אותיות וממיינים לשתי ערימות.',
               'משפט מצחיק: בונים משפט שבו כמה שיותר מילים באותה אות.')),
        sec('אותיות שנשמעות דומה',
            'בעברית המדוברת יש זוגות ושלישיות של אותיות שנשמעות כמעט אותו דבר: א ו-ע, ט ו-ת, כ ו-ק, ח ו-כ, ס ו-ש שמאלית. ילד שכותב "תלפון" או "קיסא" שמע נכון, ורק עוד לא זוכר את הכתיב. לכן כדאי ללמד את המילים האלה כתמונה שלמה, לחזור עליהן, ולא להעיר בחומרה. גם האות ה בסוף מילה כמעט לא נשמעת, וזו הזדמנות להראות שיש אותיות שרואים ולא שומעים.'),
        sec('למה אין אותיות סופיות ברשימה',
            'חמש אותיות משנות צורה בסוף מילה: ך, ם, ן, ף, ץ. אף מילה לא מתחילה בהן, ולכן הן לא מופיעות בכפתורים. מלמדים אותן אחרי שהילד מכיר את הצורה הרגילה, ומראים את זוגות הצורות זו ליד זו: כ וך, מ ו-ם. מילים לדוגמה כמו מלך, מים, ענן, אף ועץ.'),
        sec('מילים לכל אות, מאלף עד תו', tbl, 'הרשימות כתובות בלי ניקוד. לקריאה עם ילד שלומד ניקוד, כדאי להדפיס ולהוסיף את הניקוד בעיפרון יחד איתו.'),
        ('עוד כלים לכיתה ולבית', links(('/limudim/kartisiot/', 'כרטיסיות זיכרון'), ('/limudim/haklada/', 'תרגול הקלדה'), ('/limudim/machberet/', 'דפי מחברת להדפסה'), ('/limudim/kita/', 'כלים לכיתה'), ('/kelim/tochen/hakraa/', 'הקראת טקסט'), ('/limudim/', 'כל כלי הלימודים'))),
    ]
    faq = [('איך מדפיסים רק את הרשימה?', 'בוחרים אות ולוחצים "הדפיסו את הרשימה". בחלון ההדפסה אפשר גם לשמור כקובץ PDF.'),
           ('כמה מילים יש לכל אות?', 'לפחות 25 מילים פשוטות לכל אחת מ-22 האותיות.'),
           ('למה אין ניקוד?', 'כדי לא להטעות. אפשר להוסיף ניקוד בכתב יד על הדף המודפס.'),
           ('הרשימה מתאימה לגן?', 'כן, בעל פה: אומרים את המילה ומקשיבים לצליל הראשון.'),
           ('איפה האותיות הסופיות?', 'אף מילה לא מתחילה באות סופית, ולכן אין להן רשימה.')]
    page(LET, 'milim-be-ot', 'מילים באות ה: בחרו אות, קראו והדפיסו לכיתה א\'',
         'מילים באות ה ובכל אות אחרת לכיתה א\': בוחרים אות ומדפיסים דף תרגול לקריאה וכתיבה. נסו עכשיו.',
         'מילים באות ה ובכל האותיות', 'בוחרים אות ומקבלים מילים פשוטות לקריאה, להעתקה ולהדפסה.', LIMUD, widget, secs, faq, 'letters')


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
    matrices(); differ(); print('acronyms', acronyms()); letters()
    back_link('/limudim/mishvaa-ribuit/', MAT, 'מחשבון מטריצות')
    back_link('/kelim/tochen/sfirat-milim/', DIFF, 'השוואת טקסטים')
    back_link(HEB, ACR, 'ראשי תיבות באנגלית')
    back_link('/limudim/kartisiot/', LET, 'מילים לפי אות לכיתה א\'')
