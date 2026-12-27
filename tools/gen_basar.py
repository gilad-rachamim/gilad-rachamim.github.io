# -*- coding: utf-8 -*-
"""מה קרה במטבח (בשר וחלב): כותבים מצב ומקבלים מה מותר, לפי פסקי הרב שאול עזריאל.
יוצר את assets/basar.js ואת הדף. הרצה מקומית: python -I -X utf8 tools/gen_basar.py"""
import glob, html, json, os, re, sys
import pn_card

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'C:/tmp/ravazriel-site'
RAV_URL = 'https://ravazriel.co.il/'
PAGE = ROOT + '/src/pages/kodesh/basar-vechalav/index.html'

CODES = {'m': 'מותר', 'w': 'שוטפים או מנקים', 'k': 'צריך להכשיר כלי', 't': 'תלוי בפרטים', 'n': 'ממתינים', 'x': 'נאסר, או שלא עושים'}

# מושגים שמזהים במשפט. כל מושג: רשימת מילים (אחרי הסרת אות פתיחה).
C = {
    'CHN': 'חלב גבינה גבינות חמאה שמנת יוגורט קצפת צהובה פרמזן',
    'CHA': 'חלבי חלבית חלביים חלביות',
    'BSN': 'בשר עוף שניצל נקניק נקניקיות קציצה קציצות פרגית פסטרמה חמין צלי',
    'BSA': 'בשרי בשרית בשריים בשריות',
    'PAR': 'פרווה פרוה ירק ירקות אורז פסטה ביצה ביצים חביתה עוגה עוגות לחם חלה חלות עוגיות',
    'DAG': 'דג דגים טונה סלמון סושי',
    'DROP': 'נפל נפלה נפלו נשפך נשפכה נשפכו טפטף טפטפה טיפטף טפטפו שפך שפכתי נשפכים טיפה טיפת טיפות התיז נתז ניתז',
    'CUT': 'חתכתי חתך חתכה חתכו לחתוך נחתך חיתוך פרסתי פרס',
    'KNIFE': 'סכין סכינים',
    'ONION': 'בצל שום פלפל חריף לימון צנון חזרת',
    'POT': 'סיר סירים מחבת תבשיל מרק',
    'SPOON': 'כף כפית מזלג מצקת מרית מלקחיים',
    'STIR': 'ערבבתי ערבב ערבבה ערבבו לערבב בחשתי הפכתי הפך השתמשתי השתמשו טעמתי',
    'PLATE': 'צלחת קערה כוס ספל קופסה קופסא קופסת מגש כלי',
    'LID': 'מכסה כיסוי',
    'OVEN': 'תנור אפיתי אפייה אפיה לאפות תבנית תבניות',
    'MICRO': 'מיקרוגל מיקרו',
    'DISH': 'מדיח',
    'SINK': 'כיור',
    'SPONGE': 'ספוג סקוטש סקוץ',
    'TABLE': 'שולחן מפה',
    'BLEND': 'בלנדר מיקסר פומפיה קוצץ מגרדת',
    'GRILL': 'מנגל גריל',
    'WAIT': 'כמה לחכות להמתין ממתינים מחכים חיכיתי המתנה שעות זמן',
    'AFTER': 'אחרי לאחר',
    'BETWEEN': 'בין',
    'KID': 'ילד ילדה ילדים תינוק בן בת',
    'NURSE': 'מניקה הנקה מעוברת בהריון חולה',
    'TEETH': 'שיניים שן גשר',
    'TASTE': 'טעמתי טעם טעמה לעסתי ליקקתי טיפה רוטב',
    'BREAD': 'לחם לחמניות לחמנייה חלה חלות בצק',
    'OIL': 'שמן טיגון צ\'יפס ציפס צ.יפס מטוגן',
    'REST': 'מסעדה מסעדת פיצרייה פיצריה',
    'SOY': 'סויה שקדים צמחי טופו',
    'SHOK': 'שוקולד גלידה מרגרינה',
}

# (כותרת, תנאים: כל קבוצה חייבת להופיע, אסורים, קוד, מה עושים, מזהה תשובה, עדיפות)
ITEMS = [
    ('כמה ממתינים בין בשר לחלב', [['BSN', 'BSA'], ['CHN', 'CHA', 'BETWEEN'], ['WAIT', 'AFTER']], ['AFTER_CH', 'DROP', 'POT', 'PLATE', 'SPOON', 'KNIFE', 'OVEN', 'MICRO', 'DISH', 'TABLE', 'KID', 'NURSE', 'TEETH', 'DAG', 'SINK', 'SPONGE', 'GRILL'], 'n',
     'אחרי בשר, וגם אחרי עוף: שש שעות, וכך נהגו רוב יוצאי מרוקו בלי הבדל בין עוף לבשר. יוצאי מוגאדור שנהגו שלוש שעות במשפחה יכולים להמשיך בכך.', 36775, 1),
    ('אחרי חלב, כמה מחכים לבשר', [['AFTER_CH']], [], 'm',
     'אין מגבלת זמן. שוטפים את הפה ואפשר לאכול בשר.', 33598, 3),
    ('גבינה, גם צהובה או קשה, ואחריה בשר', [['CHEESE'], ['AFTER_CH']], ['PLATE', 'KNIFE', 'PAR', 'POT', 'DROP', 'OVEN'], 'm',
     'לפי מרן אין צורך להמתין גם אחרי גבינה קשה: שוטפים את הפה, אוכלים משהו, ואפשר לאכול בשר.', 20163, 4),
    ('דג אחרי בשר', [['DAG'], ['BSN', 'BSA']], ['CHN', 'CHA'], 'w',
     'אין צורך להמתין זמן. מחליפים או מנקים את הסכו"ם ואפשר לאכול מיד. לא אוכלים דג ובשר יחד.', 39293, 2),
    ('דג עם חלב או גבינה', [['DAG'], ['CHN', 'CHA']], [], 'm',
     'חכמי מרוקו שדנו בזה התירו לגמרי, וכך ראוי להורות.', 43328, 2),
    ('טעמתי מעט רוטב בשרי', [['TASTE'], ['BSN', 'BSA']], ['DROP', 'PAR', 'CHN', 'CHA'], 'n',
     'אם בלעתם רוטב של בשר או עוף, גם מעט, אתם בשריים וממתינים כמו אחרי בשר.', 40199, 2),
    ('תבשיל של בשר, או מאכל שבושל עם בשר', [['POT', 'PAR'], ['BSN'], ['AFTER', 'WAIT']], ['CUT', 'DROP'], 'n',
     'תבשיל של בשר, כמו תפוח אדמה ממרק עוף, נחשב כבשר ממש, וממתינים אחריו לפני חלב.', 33225, 2),
    ('ילד ושש שעות', [['KID'], ['BSN', 'BSA', 'WAIT'], ['CHN', 'CHA', 'WAIT', 'SHOK', 'AFTER']], ['PLATE', 'POT'], 't',
     'לא מונעים מילדים את מה שהם זקוקים לו בגלל ההמתנה, ואפשר לתת להם לכתחילה ארוחת ערב חלבית. ילד גדול שכבר שם לב לזמנים, נוהגים בו כמבוגר.', 37330, 3),
    ('מניקה, מעוברת או חולה', [['NURSE'], ['BSN', 'BSA', 'CHN', 'CHA', 'WAIT']], [], 't',
     'אישה מניקה מחכה שש שעות כמו אדם רגיל. חולה, או כל מקרה של צורך רפואי: שאלו רב.', 6576, 4),
    ('בשר שנתקע בין השיניים', [['TEETH'], ['BSN', 'BSA', 'CHN', 'WAIT']], [], 'w',
     'שש השעות נספרות מסוף האכילה. לפני מאכל חלבי מוציאים את מה שנתקע. מי שבלע חתיכה קטנה שהייתה תקועה לא צריך לספור מחדש.', 40665, 4),
    ('צ\'יפס או טיגון בשמן של בשר', [['OIL'], ['BSN', 'BSA', 'REST']], ['DROP', 'CUT'], 't',
     'אם מרגישים בו טעם בשר, הוא בשרי וממתינים אחריו שש שעות. אם לא מרגישים טעם, אינכם בשריים. כשמתכננים מראש לאכול אותו עם חלב: שאלו רב.', 39338, 3),
    ('טופו, או תחליף בשר, ממטבח בשרי', [['SOY'], ['REST', 'BSN', 'BSA']], ['DROP', 'CUT', 'SPOON', 'STIR'], 't',
     'לא אוכלים את המנה עם חלב. לגבי שש שעות: טועמים, ואם יש טעם בשר ממתינים, ואם לא, אין צורך.', 34344, 2),
    ('חלב סויה בכלי בשרי', [['SOY'], ['PLATE', 'POT'], ['BSA', 'BSN']], [], 'w',
     'חלב סויה הוא פרווה. אם אכלו קורנפלקס חלבי עם חלב סויה בקערה בשרית, שוטפים את הקערה וזה מספיק.', 39099, 4),
    ('נפל חלב לסיר או לתבשיל בשרי', [['DROP'], ['CHN'], ['BSA', 'BSN'], ['POT']], ['CHA'], 't',
     'טיפה אחת לתוך סיר שיש בו תבשיל: יש בתבשיל פי שישים ממנה, והוא נשאר כפי שהיה; את הסיר מנקים. כמות גדולה של חלב, או מעט אוכל בסיר: התבשיל והסיר עלולים להיאסר. אם זה נפל על הדופן מבחוץ, או שהסיר היה ריק: שאלו רב ותארו היכן ומתי.', 37791, 6),
    ('חלב, חמאה או גבינה בסיר או במחבת בשרית', [['CHN'], ['BSA'], ['POT', 'PLATE']], ['DROP', 'PAR', 'SOY', 'SPOON', 'KNIFE', 'OVEN', 'MICRO', 'DISH', 'SINK', 'SPONGE', 'TABLE', 'CHA', 'BLEND'], 'k',
     'אם החלבי התחמם בתוך הכלי הבשרי (למשל חמאה שהמיסו במחבת), את הכלי צריך להגעיל. כשהכלי לא היה בן יומו, האוכל החלבי מותר. כלי בן יומו: שאלו רב על האוכל. אם הכל היה קר ונקי, שאלו רב או ראו את התשובה.', 46659, 4),
    ('מאכל פרווה שבושל בסיר בשרי, ואוכלים עם חלבי', [['PAR'], ['POT'], ['BSA'], ['CHN', 'CHA']], ['DROP', 'SPOON', 'KNIFE', 'OVEN', 'MICRO'], 'm',
     'סיר שלא בן יומו: מותר, גם לכתחילה. סיר בן יומו: לא מתכננים מראש לבשל בו פרווה כדי לאכול עם חלב, אבל אם כבר בישלו, מותר לאכול.', 41438, 5),
    ('מאכל פרווה שבושל בסיר חלבי, ואוכלים עם בשר', [['PAR'], ['POT'], ['CHA'], ['BSN', 'BSA']], ['DROP', 'SPOON', 'KNIFE', 'OVEN', 'MICRO'], 'm',
     'סיר שלא בן יומו: מותר, גם לכתחילה. סיר בן יומו: לא מתכננים מראש לבשל בו פרווה כדי לאכול עם בשר, אבל אם כבר בישלו, מותר לאכול.', 43529, 5),
    ('טיפות חלב על סיר בשרי ריק או בכיור', [['DROP'], ['CHN', 'CHA'], ['SINK'], ['BSA', 'BSN']], [], 'w',
     'כמה טיפות חלב חם שנפלו תוך כדי מזיגה מעל הכיור אל סיר בשרי נקי: אין צורך להכשיר את הסיר, רק לנקות אותו.', 35241, 8),
    ('מרק בשרי טפטף על כלי חלבי', [['DROP'], ['BSN', 'BSA'], ['CHA'], ['PLATE', 'POT']], [], 't',
     'טפטף מכף על מחבת חלבית אחרי שכיבו את האש, ויש ספק אם היה חם: מספיקה שטיפה. אם שפכו נוזל חם ממש לתוך כלי חלבי, או שהיה על האש: שאלו רב.', 44667, 6),
    ('כף בשרית בתבשיל או במאכל חלבי, או להפך', [['SPOON'], ['BSA', 'BSN'], ['CHA', 'CHN']], ['KNIFE', 'DROP'], 't',
     'אם הכף והסיר נקיים ולא בני יומם והמאכל פרווה: זה לא משפיע על כלום. אם הכף נגעה במאכל חם של המין השני: את הכף צריך להכשיר, והמאכל מותר כשהכף לא הייתה בת יומה. אם הכף נגעה במאכל רק בתוך צלחת: שטיפה מספיקה. כף בת יומה: שאלו רב.', 44899, 5),
    ('ערבבתי תבשיל פרווה בכף של המין השני', [['SPOON'], ['PAR'], ['BSA', 'CHA']], ['BSN', 'CHN'], 'm',
     'סיר או מחבת וכף שאינם בני יומם, והתבשיל פרווה: זה לא משפיע על הכף, על הסיר או על התבשיל. אם אחד מהכלים בן יומו: שאלו רב.', 41244, 6),
    ('אכלתי מרק בשרי בכף חלבית', [['SPOON'], ['CHA'], ['BSN']], ['PAR', 'DROP'], 't',
     'אם הכף נגעה במרק רק בצלחת ולא בסיר: מספיקה שטיפה. אם נכנסה לסיר החם: את הכף צריך להכשיר.', 44588, 6),
    ('חתכתי בצל, שום או חריף בסכין בשרית או חלבית', [['ONION'], ['KNIFE', 'CUT'], ['BSA', 'CHA', 'BSN', 'CHN']], [], 't',
     'סכין שהשתמשו בה ב-24 השעות האחרונות באוכל חם של בשר או חלב: החריף שנחתך נחשב בשרי או חלבי, ולא אוכלים אותו עם המין השני. סכין נקייה שאינה בת יומה: הבצל נשאר פרווה. על הסכין עצמה אין השפעה.', 43425, 7),
    ('סכין פרווה על קרש בשרי או חלבי', [['ONION', 'CUT'], ['KNIFE'], ['PAR'], ['BSA', 'CHA']], ['BSN', 'CHN'], 'm',
     'כשהקרש נקי זה לא משפיע על הסכין ולא על מה שנחתך. הם נשארים פרווה.', 40556, 5),
    ('טיגנתי בצל או ירק בסיר נקי שלא בן יומו', [['ONION'], ['POT'], ['CHA', 'BSA']], ['KNIFE', 'CUT'], 't',
     'כשעברו 24 שעות מאז שבישלו בסיר בשר או חלב, גם דבר חריף נשאר פרווה. אם הסיר בן יומו: שאלו רב.', 42653, 3),
    ('סכין בשרית חתכה גבינה (או להפך)', [['KNIFE', 'CUT'], ['CHN', 'CHA'], ['BSA', 'BSN']], ['ONION'], 't',
     'גבינה קרה וסכין נקייה: מספיקה שטיפה לסכין ולקרש. אם משהו היה חם (למשל פסטה חמה ברוטב חלבי שנשפכה על סכין בשרית): המאכל מותר לפי המקרה, והסכין טעונה הכשרה.', 33563, 3),
    ('אוכל בשרי ואוכל חלבי באותו תנור', [['OVEN'], ['BSA', 'BSN'], ['CHA', 'CHN']], ['PAR'], 't',
     'אפשר להשתמש בתנור אחד, אבל לא יחד: בין שימוש לשימוש מנקים, מחליפים תבניות (תבניות נפרדות לבשר ולחלב) ומפעילים על חום גבוה כחצי שעה. אין צורך להמתין 24 שעות. אם כבר אפו על אותה תבנית בלי לחמם ביניהם: זו בעיה, שאלו רב לפני שאוכלים.', 21481, 3),
    ('עוגה או מאכל פרווה בתנור בשרי או חלבי', [['OVEN'], ['PAR']], ['DROP'], 'm',
     'תנור נקי: המאכל נשאר פרווה, גם אם הכינו בו קודם בשר או חלב. בתבנית חד פעמית על משטח נקי: אפשר לאכול עם חלבי ועם בשרי. על התבנית של התנור עצמה: תלוי בה, שאלו רב.', 21481, 3),
    ('חימום במיקרוגל: בשרי וחלבי', [['MICRO']], ['PAR'], 't',
     'אפשר מיקרוגל אחד לשניהם, בזה אחר זה, כשהמשטח נקי והאוכל בתוך כלי. מייחדים כיסוי לחלבי וכיסוי לבשרי. אם חיממו בשר בכלי חלבי או בכיסוי הלא נכון: זה יכול לאסור, ראו "חיממתי עוף בצלחת חלבית".', 27454, 2),
    ('חיממתי במיקרוגל בשר בכלי חלבי (או להפך)', [['MICRO'], ['BSN', 'BSA'], ['CHA', 'CHN'], ['PLATE', 'LID']], ['PAR'], 'k',
     'כלי שאינו בן יומו: האוכל מותר, והכלי צריך הגעלה. כלי בן יומו: גם האוכל אסור. צלחת מחרס וכיוצא בו, וגם מפורצלן: אין לה תקנה. כיסוי לא נכון: תלוי מתי השתמשו בו לאחרונה, שאלו רב.', 28252, 6),
    ('מאכל פרווה במיקרוגל או בקופסה בשרית', [['MICRO'], ['PAR'], ['BSA', 'CHA']], [], 't',
     'בקופסה נקייה: המאכל פרווה לגמרי. עם כיסוי בשרי מתייחסים אליו כאל בשרי.', 40898, 4),
    ('מדיח כלים: בשרי וחלבי', [['DISH']], [], 't',
     'אם הכלים נכנסים בלי שאריות אוכל דבוקות: מותר. בשמנונית זה תלוי במדיח (אם הסבון נכנס לפני המים החמים, מותר). אם בטעות הפעילו מדיח עם שניהם: בדיעבד אין להחמיר.', 45624, 5),
    ('כיור אחד לבשרי ולחלבי', [['SINK']], ['DROP'], 'm',
     'אפשר לשטוף כרגיל. נזהרים לא להשאיר כלים בשריים וחלביים עם שאריות אוכל 24 שעות, ולא לשפוך שאריות חמות לכיור שיש בו כלים מהמין השני.', 38749, 2),
    ('שטפתי כלי בספוג של המין השני', [['SPONGE']], [], 'm',
     'אין בזה בעיה: הסבון פוגם את שאריות המאכל שבספוג. גם אין חובה לייחד ספוג לבשרי וספוג לחלבי, ומי שמייחד עושה זאת כחומרה.', 31404, 3),
    ('בשר וחלב על אותו שולחן', [['TABLE']], [], 't',
     'שניים שאוכלים בשר וחלב בשולחן אחד: אם אין אחד מגיע למזון של חברו אפשר, ואם אפשר להגיע בקצת מאמץ, מסתבר שזה בעייתי. סימן מזכיר מועיל.', 44775, 3),
    ('בלנדר, מיקסר או פומפיה של המין השני', [['BLEND']], ['OVEN'], 't',
     'כלי נקי שעובדים בו בקר: אין בעיה, למשל גזר שגורד בפומפיה חלבית אוכלים בארוחה בשרית. אם היה חם או שהיו בו שאריות: שאלו רב.', 10678, 3),
    ('מאכל פרווה על מנגל בשרי', [['GRILL']], [], 't',
     'אם המנגל לא נקי במקום שבו היה המאכל, יש סבירות גבוהה שיש בו טעם בשר. רשת נקייה: אין להחמיר. ריח וצלייה יחד: שאלו רב.', 37915, 3),
    ('לחם או מאפה חלבי', [['BREAD'], ['CHN', 'CHA']], ['DROP'], 'x',
     'לא לשים בבצק חלב כשהלחם נראה כלחם רגיל, ואם נעשה כך לא אוכלים אותו. מותר בכמות קטנה שנאכלת כולה באותה סעודה, או בצורה שניכר שהוא חלבי.', 1725, 3),
]

PICKS = ['כמה לחכות בין בשר לחלב', 'נפל חלב לסיר בשרי', 'חתכתי בצל בסכין בשרית', 'חיממתי עוף בצלחת חלבית במיקרוגל',
         'כף בשרית בסיר חלבי', 'עוגה בתנור בשרי', 'בשרי וחלבי במדיח', 'אחרי חלב כמה מחכים']

FAQ = [
    ('כמה זמן לחכות בין בשר לחלב?', 'שש שעות אחרי בשר, וגם אחרי עוף. כך נהגו רוב יוצאי מרוקו. מי שנהגו במשפחתו שלוש שעות, כמנהג מוגאדור, יכול להמשיך.'),
    ('אחרי חלבי צריך לחכות לפני בשר?', 'לא. שוטפים את הפה, אוכלים משהו, ואפשר לאכול בשר. כך גם אחרי גבינה צהובה.'),
    ('נפלה טיפת חלב לתבשיל בשרי, מה הדין?', 'טיפה אחת לתוך תבשיל שיש בו פי שישים ממנה אינה אוסרת. כמות גדולה, או סיר כמעט ריק: שאלו רב.'),
    ('חתכתי בצל בסכין בשרית. מותר לאכול עם חלב?', 'כשהסכין נקייה ולא חתכו בה בשר חם ב-24 השעות האחרונות, הבצל פרווה. אם השתמשו בה, לא אוכלים אותו עם חלב.'),
    ('אפשר לאפות עוגה פרווה בתנור בשרי?', 'כן. כשהתנור והמשטח נקיים, העוגה פרווה. על תבנית התנור עצמה, שאלו רב.'),
    ('מה זה כלי בן יומו?', 'כלי שבישלו או חיממו בו בשר או חלב ב-24 השעות האחרונות. אחרי 24 שעות הוא "אינו בן יומו", והדין לרוב קל יותר.'),
]


def anchors():
    a = {}
    for f in sorted(glob.glob(SITE + '/t-*.html')):
        for i in re.findall(r'id="q(\d+)"', open(f, encoding='utf-8', errors='replace').read()):
            a.setdefault(int(i), os.path.basename(f) + '#q' + i)
    return a


A = anchors()
MISSING = []


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rav_exact


def url(i):
    if os.path.exists('%s/shela-%d.html' % (SITE, i)):
        return RAV_URL + 'shela-%d.html' % i
    if i in A:
        return RAV_URL + A[i]
    MISSING.append(i)
    return RAV_URL + 't-04.02.html'


JS = r'''/* מה קרה במטבח. נוצר ע"י tools/gen_basar.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = __CODES__;
  var C = __C__;
  var ITEMS = __ITEMS__;
  var WORDS = {};
  Object.keys(C).forEach(function (k) { C[k].split(' ').forEach(function (w) { (WORDS[w] = WORDS[w] || []).push(k); }); });
  /* מילים שמוציאות את המקרה מתחום הכלי */
  var OUT = ['פסח', 'שבת', 'גוי', 'נוכרי', 'טרף', 'טרפה', 'נבלה', 'חזיר', 'חמץ', 'טבילה', 'להטביל', 'כשרות', 'הכשר'];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[׳״"?!.,()\-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && 'הוב'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 3 && 'למשכ'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && 'וש'.indexOf(w.charAt(0)) >= 0 && 'הבלמ'.indexOf(w.charAt(1)) >= 0) f.push(w.slice(2));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function concepts(q) {
    var ws = norm(q).split(' '), got = {}, chAt = -1, afterAt = -1;
    ws.forEach(function (w, i) {
      var hit = null;
      forms(w).some(function (x) { if (WORDS.hasOwnProperty(x)) { hit = WORDS[x]; return true; } return false; });
      if (!hit) return;
      hit.forEach(function (k) { got[k] = true; });
      if (hit.indexOf('AFTER') >= 0 && afterAt < 0) afterAt = i;
    });
    /* "אחרי חלב/גבינה ... בשר" */
    if (afterAt >= 0) {
      var next = ws[afterAt + 1] || '', two = next + ' ' + (ws[afterAt + 2] || '');
      var isCh = function (w) { return forms(w).some(function (x) { return /^(חלב|חלבי|גבינה|גבינות)$/.test(x); }); };
      if (isCh(next) || (/מאכל|ארוחה|אוכל|אכילת/.test(two) && two.split(' ').some(isCh))) got.AFTER_CH = true;
    }
    if (ws.some(function (w) { return forms(w).some(function (x) { return x === 'גבינה' || x === 'צהובה' || x === 'גבינות'; }); })) got.CHEESE = true;
    return got;
  }
  function find(q) {
    var got = concepts(q), ws = norm(q).split(' ');
    var out = ws.some(function (w) { return forms(w).some(function (x) { return OUT.indexOf(x) >= 0; }); });
    if (out) return [];
    var res = [];
    ITEMS.forEach(function (it, idx) {
      var ok = it[1].every(function (group) { return group.some(function (k) { return got[k]; }); });
      if (!ok || it[2].some(function (k) { return got[k]; })) return;
      res.push({ it: it, s: it[6] * 10 + it[1].length, idx: idx });
    });
    res.sort(function (a, b) { return b.s - a.s || a.idx - b.idx; });
    if (!res.length) return [];
    var top = res[0].s;
    return res.filter(function (r) { return top - r.s <= 12; }).slice(0, 3).map(function (r) { return r.it; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES, concepts: concepts };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-basar]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-bs="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'bs-item');
    c.appendChild(el('p', 'bs-name', it[0]));
    c.appendChild(el('p', 'g49-out bs-' + it[3], CODES[it[3]]));
    c.appendChild(el('p', 'g49-note', it[4]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'לפי הרב שאול עזריאל')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[5], 'לתשובת הרב על זה', 'gold'));
    c.appendChild(p);
    pnBlock(c, it[7]);
    return c;
  }
__PNJS__  function ask(q, found) {
    var c = el('div', 'bs-item');
    if (!found) {
      c.appendChild(el('p', 'g49-out bs-q', 'שאלו רב'));
      c.appendChild(el('p', 'g49-note', 'לא מצאנו פסק ברור למקרה הזה. אל תנחשו: שלחו את המקרה לרב. כדאי לכתוב מה נגע במה, אם היה חם, ומתי השתמשו בכלי לאחרונה.'));
    } else {
      c.appendChild(el('p', 'g49-note', 'המקרה שלכם שונה? יש פרט שלא כתוב כאן?'));
    }
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, ' + q), 'שאלו את הרב בוואטסאפ', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    /* תיבה אחת: אם יש פסק מדויק בכלי השני, מציגים אותו; אחרת הכלי הזה */
    var nb = doc.querySelector('[data-psak]');
    if (nb) {
      var ni = nb.querySelector('[data-pk="q"]');
      nb.querySelectorAll('.g49-fields, .g49-btns:not([data-pk])').forEach(function (x) { x.style.display = 'none'; });
      ni.value = q.length > 2 ? input.value : '';
      ni.dispatchEvent(new root.Event('input'));
      var hit = !!nb.querySelector('[data-pk="res"] .tv-name');
      nb.hidden = !hit && !(!q && /[?&]m=/.test(root.location.search));
      if (hit) { $('btns').hidden = true; return; }
    }
    if (q.length > 2) {
      list.forEach(function (it) { res.appendChild(card(it)); });
      res.appendChild(ask(input.value.trim(), list.length));
    }
    if (list[0]) text = list[0][0] + ': ' + list[0][4] + '\n(לפי הרב שאול עזריאל' + (list[0][7] && list[0][7][0] === 'differ' ? '; בפניני הלכה דעה אחרת' : '') + ') https://hakelim.com/kodesh/basar-vechalav/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-bs-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-bs-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'הועתק'; }, function () { msg.textContent = 'לא הצלחנו להעתיק. סמנו והעתיקו ידנית.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
'''


def a(href, t):
    return '<a class="gold" href="%s" target="_blank" rel="noopener">%s</a>' % (href, t)


def tool():
    chips = ''.join('<button type="button" class="g49-b" data-bs-pick="%s">%s</button>' % (x, x) for x in PICKS)
    return ('<section class="k-sec g49" data-basar>\n<div class="g49-card"><div class="g49-fields"><label class="g49-f">מה קרה? כתבו במילים שלכם'
            '<input class="g49-in bs-q-in" type="search" autocomplete="off" placeholder="למשל: נפל חלב לסיר בשרי" data-bs="q"></label></div>'
            '<div class="g49-btns">' + chips + '</div>'
            '<div data-bs="res" role="status"></div>'
            '<div class="g49-btns" data-bs="btns" hidden><button type="button" class="g49-b g49-main" data-bs="copy">העתקה</button><button type="button" class="g49-b" data-bs="share">שיתוף</button></div>'
            '<p class="g49-note" data-bs="msg" role="status"></p>'
            '<p class="g49-note">' + pn_card.NOTE + ' כל מקרה שונה: קראו את התשובה המלאה, ובספק שאלו רב.</p></div>\n</section>')


def table():
    PN = pn_card.load('basar')
    rows = ''.join('<tr data-pn="%s"><td>%s</td><td>%s</td><td>%s</td></tr>' % (PN[i[0]][0], a(rav_exact.best(i[4], [i[5]], url), html.escape(i[0])), CODES[i[3]], pn_card.cell(PN[i[0]])) for i in ITEMS)
    return pn_card.CSS + pn_card.button(PN.values()) + '<table class="g36-table"><tr><th scope="col">מה קרה</th><th scope="col">הרב עזריאל</th><th scope="col">פניני הלכה</th></tr>' + rows + '</table>'


def page():
    desc = 'בשר וחלב: כתבו מה קרה במטבח וקבלו מיד מה מותר.'
    title = 'בשר וחלב: כמה לחכות ומה קרה במטבח'
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': x}} for q, x in FAQ]}
    css = ('<style>.bs-item{border-top:2px solid #c7d2e8;padding-top:8px;margin-top:8px}.bs-name{font-weight:800;text-align:center;font-size:1.1rem;margin:0}'
           '.g49-card a.gold{color:#0a3fb5;font-weight:700;text-decoration:underline;display:inline-block;padding:8px}.bs-q-in{width:min(22em,80vw)!important;text-align:center}'
           '.g49-out.bs-k,.g49-out.bs-x,.g49-out.bs-n{background:#0a3fb5;color:#fff!important}</style>')
    meta = {'site': 'kelim', 'nav': 'tchumim', 'tool': 'kodesh-basar-vechalav', 'title': title, 'description': desc, 'og_title': title,
            'priority': '0.8', 'crumbs': [['תפילה וברכות', '/kodesh/brachot/'], ['בשר וחלב', None]],
            'head': '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal36.css"><link rel="stylesheet" href="/assets/gal49.css">' + css
                    + '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>',
            'foot': '<script src="/assets/basar.js" defer></script>'}
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>\n' % (q, x) for q, x in FAQ)
    body = '''<header class="k-hero">
  <h1>בשר וחלב: מה קרה במטבח ומה מותר</h1>
  <p class="chesed-line" style="background:#0a5cff;color:#fff;font-weight:700;border-radius:12px;padding:10px 14px;margin:10px 0;text-align:center">מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. ועוד מאות כלים במתנה.</p>
  <p class="sub">כותבים מה קרה, או כמה לחכות בין בשר לחלב, ומקבלים תשובה קצרה עם קישור לתשובת הרב שאול עזריאל.</p>
</header>

%s

<!--seo-txt-->
<section class="k-sec seo-txt">
<h2>כמה זמן לחכות בין בשר לחלב</h2>
<p>אחרי בשר ממתינים שש שעות, בלי הבדל בין בשר לעוף. כך נהגו רוב יוצאי מרוקו לפי הרב שאול עזריאל, ויש מיוצאי מוגאדור שנהגו שלוש שעות, ומי שזה מנהג משפחתו יכול להמשיך בו. תבשיל שבושל עם בשר נחשב כבשר. אחרי חלב, גם אחרי גבינה צהובה, אין זמן המתנה: שוטפים את הפה, אוכלים משהו ואפשר לאכול בשר.</p>
<h2>נפל חלב לסיר בשרי: איך חושבים על זה</h2>
<p>לפני שמחליטים מה מותר, בודקים ארבעה דברים. כדאי לכתוב אותם גם כששולחים שאלה לרב.</p>
<ul><li>כמה נפל, וכמה אוכל היה בסיר. טיפה בתוך סיר מלא אינה כמו חצי כוס בסיר כמעט ריק.</li><li>האם היה חם. מגע קר ונקי בדרך כלל נפתר בשטיפה.</li><li>האם הכלי בן יומו, כלומר בישלו בו בשר או חלב ב-24 השעות האחרונות.</li><li>האם זה נפל לתוך הסיר, על הדופן מבחוץ, או על סיר ריק.</li></ul>
<h2>מצבים נפוצים בטבלה</h2>
%s
<p>הטבלה מסכמת תשובות של הרב שאול עזריאל לשואלים, וכל שורה מקשרת לתשובה אחת באתר הרב. כשהרב ענה כמה פעמים על אותו עניין, הלכנו לפי התשובות המאוחרות. מה שלא מופיע כאן: שאלו רב.</p>
<h2>סכין, בצל ותנור</h2>
<p>דבר חריף כמו בצל, שום או פלפל לוקח טעם מסכין שהשתמשו בה בבשר או בחלב חם ביום האחרון. סכין נקייה שלא שימשה כך לא משנה את הבצל. בתנור אחד אפשר להכין בשרי וחלבי בזה אחר זה: מנקים, מחליפים תבניות ומפעילים על חום גבוה כחצי שעה. לא מניחים אותם על אותה תבנית.</p>
<p>עדכון אחרון: 23.12.2026. לשאלה למעשה שאלו רב. לתשובות נוספות: %s.</p>
<h2>ילדים, מניקות וחולים</h2>
<p>ילד קטן: לפי הרב עזריאל לא מונעים ממנו את מה שהוא זקוק לו בגלל ההמתנה, ואפשר לתת לו לכתחילה ארוחת ערב חלבית בתוך שש שעות מארוחת צהריים בשרית. ילד גדול יותר, שכבר שם לב לשעון ורואה שמקצרים לו, נוהגים בו כמבוגר. לגבי אישה מניקה שרצתה קפה אחרי שעתיים וחצי, הרב כתב שאין תשובה של רבותינו, ולדעתו תחכה שש שעות כמו כל אדם. חולה או צורך רפואי: שאלה לרב, לא לדף.</p>
<h2>בשר בין השיניים, ורוטב שטעמתם</h2>
<p>את שש השעות סופרים מהרגע שסיימתם לאכול. אם נשארה חתיכת בשר בין השיניים, מוציאים אותה לפני שאוכלים חלב. מי שבלע אחר כך פירור שהיה תקוע לא צריך להתחיל לספור מחדש. מי שטעם רוטב של בשר או עוף ובלע, אפילו מעט, בשרי לכל דבר.</p>
<h2>תנור בשרי חלבי: איך עוברים</h2>
<p>תנור אחד יכול לשמש את שני המינים, בזה אחר זה. לפני המעבר מנקים את החלל משאריות, מחליפים תבניות ומחממים על חום גבוה כחצי שעה. לא צריך להמתין יממה. את התבניות מייחדים, גם כשאופים בחד פעמי, כי נוזל יכול להישפך. מאכל פרווה בתנור נקי נשאר פרווה. הבעיה היא בתבנית עצמה: מגש ששימש לבשר ובלי חימום ביניהם שמו עליו חלבי, גם עם נייר אפייה חדש, הרב כתב שזה מקרה רציני.</p>
<h2>מיקרוגל ומדיח</h2>
<p>במיקרוגל מחממים בשרי וחלבי בזה אחר זה, כשהמשטח נקי והאוכל בתוך כלי, ומייחדים כיסוי לכל מין. טעות נפוצה היא לחמם עוף בצלחת חלבית: אם הצלחת לא שימשה לחלב חם ביממה האחרונה העוף מותר והצלחת צריכה הגעלה, ואם שימשה, גם העוף אסור. צלחת מחרס או מפורצלן: אין לה תקנה. במדיח, כלים בלי שאריות דבוקות אפשר להכניס יחד, ושמנונית תלויה בסוג המדיח.</p>
<h2>כיור, ספוג ושולחן</h2>
<p>כיור אחד לשני המינים הוא דבר רגיל. שוטפים כרגיל, רק לא משאירים כלים משני המינים עם שאריות אוכל ליממה, ולא שופכים שאריות חמות על כלים מהמין השני. בשולחן אחד, שניים שאחד אוכל בשר והשני חלב צריכים מרחק או סימן מזכיר. מה שהגיע לשולחן ולא נגע במאכל של המין השני נשאר כפי שהיה.</p>
<h2>כלי, אוכל ומה שביניהם</h2>
<p>ברוב המקרים במטבח אותן שלוש שאלות מכריעות. ראשית, מה נגע במה: אוכל בכלי, כלי בכלי, או אוכל באוכל. שנית, חום: מגע קר בכלי נקי נפתר לרוב בשטיפה. שלישית, זמן: כלי שלא בושל בו ביממה האחרונה מקל על הדין של האוכל, אבל לא תמיד על הכלי. לכן כף או מחבת שספגו טעם של המין השני עשויות להצטרך הגעלה גם כשהמאכל מותר. לפני שזורקים אוכל או כלי, שואלים: לפעמים אפשר היה לאכול אותו בלי פקפוק.</p>
<h2>עוד למטבח ולכשרות</h2>
<p>דפים קשורים:</p><ul><li><a class="gold" href="/kodesh/hagalat-kelim/">הגעלת כלים</a></li><li><a class="gold" href="/kodesh/brachot/tvilat-kelim/">טבילת כלים</a></li><li><a class="gold" href="/kodesh/tolaim/">תולעים בירקות</a></li><li><a class="gold" href="/kodesh/hafrashat-challah/">הפרשת חלה</a></li><li><a class="gold" href="/kodesh/brachot/ma-mevarchim/">מה מברכים</a></li><li><a class="gold" href="/kodesh/birkat-hamazon/">ברכת המזון</a></li><li><a class="gold" href="/bait/">כלים לבית ולמשפחה</a></li></ul>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">שאלות ותשובות</h2>
  %s</section>
<!--/seo-txt-->
''' % (tool(), table(), a(RAV_URL + 't-04.02.html', 'בשר וחלב: כלים, בישול ותערובות, באתר הרב'), faq)
    return '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n' + body


def main():
    PN = pn_card.load('basar')
    items = [[t, req, no, c, s, rav_exact.best(s, [i], url), p, PN[t]] for t, req, no, c, s, i, p in ITEMS]
    js = (JS.replace('__CODES__', json.dumps(CODES, ensure_ascii=False)).replace('__C__', json.dumps(C, ensure_ascii=False))
          .replace('__PNJS__', pn_card.JS).replace('__ITEMS__', json.dumps(items, ensure_ascii=False, separators=(',', ':'))))
    open(ROOT + '/assets/basar.js', 'w', encoding='utf-8', newline='\n').write(js)
    os.makedirs(os.path.dirname(PAGE), exist_ok=True)
    if os.path.exists(PAGE):  # דף קיים: מחליפים רק את הכלי ואת הטבלה, כדי לא למחוק תוספות מאוחרות
        h = open(PAGE, encoding='utf-8').read()
        h, a_ = re.subn(r'<section class="k-sec g49" data-basar>.*?</section>', lambda m: tool(), h, flags=re.S)
        h, b_ = re.subn(r'(?:<style>(?:(?!</style>).)*</style>)?(?:<p><button[^>]*data-pk-only.*?</p>)?<table class="g36-table"><tr><th scope="col">מה קרה</th>.*?</table>', lambda m: table(), h, flags=re.S)
        assert a_ == 1 and b_ == 1, (a_, b_)
    else:
        h = page()
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(h)
    print(len(ITEMS), 'items; no own anchor:', sorted(set(MISSING)))


main()
