# -*- coding: utf-8 -*-
"""גל 111א: זכר או נקבה, איך כותבים באנגלית. הרצה: python -I -X utf8 tools/gal111a_pages.py"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal34_pages import faq_html, ld, CHESED, PAGES, p
from gal36_pages import ul, table


def A(u, t):
    assert os.path.exists(os.path.join(PAGES, u.strip('/'), 'index.html')), u
    return '<a class="gold" href="%s">%s</a>' % (u, t)


def tbl(head, rows):
    return '<div style="overflow-x:auto">%s</div>' % table(head, rows)


def page(path, site, tool, title, desc, h1, sub, crumbs, widget, data, secs, faq, links, words, h2, nfaq):
    assert 88 <= len(desc) <= 108, (path, len(desc))
    assert len(title) <= 55, (path, len(title))
    faq = faq + [('הדף בחינם?', 'כן. מיזם חסד: בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות.')]
    meta = {"site": site, "nav": "tchumim", "tool": tool, "title": title, "description": desc, "og_title": title,
            "priority": "0.8", "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/gal36.css">'
                    '<link rel="stylesheet" href="/assets/gal111a.css">' + ld(faq),
            "foot": '<script src="/assets/gal111a.js" defer></script>'}
    secs = secs + [('כלים קשורים', p(' · '.join(A(*x) for x in links)))]
    out = '<!--meta ' + json.dumps(meta, ensure_ascii=False, indent=2) + ' -->\n'
    out += '<header class="k-hero">\n  <h1>%s</h1>\n  %s\n  <p class="sub">%s</p>\n</header>\n\n' % (h1, CHESED, sub)
    out += '<section class="k-sec g111a" data-g111a>\n<div class="g111a-card">%s</div>\n' % widget
    out += '<script type="application/json" class="g111a-data">%s</script>\n</section>\n\n' % json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    out += '<!--seo-txt-->\n<section class="k-sec seo-txt">\n'
    for h, b in secs:
        out += '<h2>%s</h2>\n  %s\n' % (h, b)
    out += '</section>\n' + faq_html(faq) + '<!--/seo-txt-->\n'
    d = os.path.join(PAGES, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
    s = re.sub(r'<script.*?</script>', ' ', out.split('-->', 1)[1], flags=re.S)
    n = len(html.unescape(re.sub(r'<[^>]+>', ' ', s)).split())
    print(path, 'words', n, 'h2', s.count('<h2'), 'faq', len(faq), 'title', len(title), 'desc', len(desc))
    assert n >= words and s.count('<h2') >= h2 and len(faq) >= nfaq, path


def form(label, ph, example):
    return ('<form class="g111a-form" role="search"><label class="g111a-l" for="g111a-q">%s</label>'
            '<div class="g111a-row"><input id="g111a-q" type="text" value="%s" placeholder="%s" maxlength="40" autocomplete="off">'
            '<button type="submit" class="btn btn-gold">חפשו</button></div></form>'
            '<div class="g111a-res" aria-live="polite">' % (label, example, ph))


def chips(words):
    return '<p class="g111a-chips">%s</p>' % ''.join('<button type="button" class="g111a-chip">%s</button>' % w for w in words)


# ------------------------------------------------------------------ זכר או נקבה
# המאגר: מילים שהמין שלהן הושווה לוויקימילון
Z = """אגם אגרוף אוהל אולם אוצר אוטובוס אוויר אזור איבר אילן אינטרנט אלבום אף אצטדיון ארגז ארון ארמון אשכול אתר בגד בול בוקר בור ביטוח בית בלון בניין בסיס בקבוק ברז ברק בשר גב גבול גג גוף גורל גזר גיל גלגל גמל גן גנב גרון גשם דבש דג דגל דוד דולר דור דם דף דלי דרכון הגה הר וילון ורד זבוב זוג זיכרון זמן זנב חבל חג חדר חוב חודש חוט חוף חופש חוק חורף חושך חזה חזיר חטיף חלב חלום חלון חלק חומר חשבון חשמל טבע טל טלפון יום ילקוט ים יער ירח כביש כבש כדור כוכב כוח כיס כיסא כלב כלי כנס כסף כפתור כרטיס כרוב כתר כתב לב לוח לחם לילה לימון מבחן מגדל מדף מדרון מדבר מועד מזג מזלג מזרן מחשב מטוס מטען מכשיר מכתב מלון מנוע מסך מסמך מספר מסר מעיל מפתח מצח מקום מקלט מקרר מרק משא משחק משטח משכן משל מתג נהר נוף נייר נמל נר נשק סבון סדר סוד סוס סוף סולם סל סלון סלע סם ספסל ספל ספר סרט סתיו עולם עור עט עמוד ענן ענף עפרון עץ ערב עשן פה פועל פח פטיש פלא פסל פרח פרי צבע צומת צינור צל צליל צלף ציור קו קול קוץ קורס קיר קיץ קלח קמח קנקן קסם קצב קרח קרקס קשר ראש רגע רהיט רובה רחוב ריח רכב רעיון רעש שבוע שבט שד שוטר שולחן שופר שורש שטיח שטר שיר שלג שלט שם שמן שעון שעל שער שק שקט שרוול תא תאריך תג תוכי תיק תינוק תל תפוז תפוח תרמיל שביל מזגן תנור עכבר מסור את מברג מסמר בורג קרש זרד שיח דשא ענב אגס אבטיח תמר רימון שזיף אפרסק משמש תות""".split()
N = """אבן אדמה אניה אצבע ארץ אש ביצה ברך ברכה בריכה גדר גחלת גפן דבורה דלת הלכה זרוע חומה חותמת חולצה חטה חמה חצר טבעת יד יבשת ידית יונה ירך כבשה כף כפית כליה כנף כפה כתף כיתה לחי לסת מאכלת מגבת מדינה מזוודה מחבת מחט מחרשה מטרה מטריה מילה מלחמה מלכות מנורה מסגרת מסילה מערה מצלמה מרגמה משאית נמלה נפש נעל נשמה סוכה סירה ספינה עגלה עין ערוגה ציפורן צלחת צנצנת קדרה קומה קרן ריאה שבלת שיבולת שן שנה שעה שעורה שפה שקית תאנה תולעת תיבה תמונה תרנגולת באר מדרגה מדפסת מזרקה מחברת מחשבה מכונה מכונית מלכה מלחיה מצה מקהלה נברשת ספריה עוגה עוגייה פינה פרה קופסה קערה שאלה תשובה""".split()
# הכרעות והמלצות האקדמיה: [מין לתצוגה, הערה, צירופים]
AC = {
    'צומת': ['זכר', 'בתקן: זכר. בדיבור רבים אומרים בנקבה.', ['הצומת הזה']],
    'גרב': ['זכר וגם נקבה', 'האקדמיה אישרה את שני המינים (יוני 2021).', ['הגרב הזה', 'הגרב הזאת']],
    'סכין': ['זכר וגם נקבה', 'שני המינים תקינים.', ['הסכין הזה', 'הסכין הזאת']],
    'מטבע': ['זכר וגם נקבה', 'שני המינים תקינים.', ['המטבע הזה', 'המטבע הזאת']],
    'שמש': ['זכר וגם נקבה', 'שני המינים תקינים, היום בעיקר נקבה.', ['השמש הזאת', 'השמש הזה']],
    'רוח': ['זכר וגם נקבה', 'שני המינים תקינים, היום בעיקר נקבה.', ['הרוח הזאת', 'הרוח הזה']],
    'דרך': ['זכר וגם נקבה', 'שני המינים תקינים, היום בעיקר נקבה.', ['הדרך הזאת', 'הדרך הזה']],
    'כיכר': ['נקבה', 'גם כיכר לחם: בעיקר בנקבה.', ['הכיכר הזאת']],
    'מחבת': ['נקבה', 'בתקן: נקבה.', ['המחבת הזאת']],
    'כוס': ['בעיקר נקבה', 'בלשון חז"ל גם זכר.', ['הכוס הזאת']],
    'אופניים': ['זכר', 'צורה זוגית, בלשון רבים.', ['אופניים חדשים']],
    'משקפיים': ['זכר', 'צורה זוגית, בלשון רבים.', ['משקפיים חדשים']],
    'מכנסיים': ['זכר', 'צורה זוגית, בלשון רבים.', ['מכנסיים חדשים']],
    'מספריים': ['זכר', 'צורה זוגית, בלשון רבים.', ['מספריים חדשים']],
    'דיו': ['זכר וגם נקבה', 'שני המינים תקינים, מומלץ נקבה.', ['הדיו הזאת', 'הדיו הזה']],
    'פנים': ['זכר וגם נקבה', 'שני המינים תקינים (לפי ויקימילון).', ['פנים יפים', 'פנים יפות']],
}
ALIAS = {'צמת': 'צומת', 'אונייה': 'אניה', 'חיטה': 'חטה', 'ספרייה': 'ספריה', 'מלחייה': 'מלחיה', 'צפורן': 'ציפורן'}
assert not set(Z) & set(N)
data1 = {'kind': 'gender', 'z': [w for w in Z if w not in AC], 'n': [w for w in N if w not in AC], 'ac': AC, 'alias': ALIAS}

w1 = (form('כתבו מילה בעברית', 'למשל: צומת', 'צומת')
      + '<p class="g111a-word">צומת</p><p class="g111a-big">זכר</p><p>בתקן: זכר. בדיבור רבים אומרים בנקבה.</p>'
        '<p>כך אומרים: <b>הצומת הזה</b></p></div>'
      + chips(['צומת', 'שמש', 'גרב', 'סכין', 'כוס', 'אופניים', 'לילה', 'אבן']))


def cols(ws):
    return '<p class="g111a-list">%s</p>' % ' · '.join(sorted(ws))


secs1 = [
    ('זכר או נקבה: איך משתמשים בחיפוש', p('כותבים מילה אחת בתיבה ולוחצים על "חפשו". התשובה מראה את מין המילה וצירוף לדוגמה, כמו "הצומת הזה". כשיש החלטה או המלצה של האקדמיה ללשון העברית, היא מופיעה ראשונה עם הסבר קצר. שאר המילים הושוו לוויקימילון. מילה שלא אימתנו לא מופיעה, ואנחנו לא מנחשים במקומה.')),
    ('מילים שמתבלבלים בהן', tbl(['מילה', 'מין', 'הערה'], [[w, v[0], v[1]] for w, v in AC.items()])),
    ('איך יודעים אם מילה היא זכר או נקבה', p('מוסיפים שם תואר או מספר ושומעים איזו צורה מתאימה: שולחן <b>גדול</b>, מנורה <b>גדולה</b>. <b>שלושה</b> שולחנות, <b>שלוש</b> ביצים. מילים רבות שמסתיימות ב-ה או ב-ת הן בנקבה: מנורה, כיתה, דלת, צלחת. זה כלל אצבע בלבד: "לילה" ו"בית" הם זכר, ואילו "אבן", "אש" ו"עין" הן נקבה בלי שום סיומת.')),
    ('למה סיומת הרבים מטעה', p('לא תמיד "ים" אומר זכר ו"ות" אומר נקבה. את המין קובעים לפי התואר, לא לפי הסיומת.')
     + tbl(['יחיד ורבים', 'מין', 'עם תואר'], [['שולחן, שולחנות', 'זכר', 'שולחנות גדולים'], ['חלון, חלונות', 'זכר', 'חלונות פתוחים'], ['כיסא, כיסאות', 'זכר', 'כיסאות נוחים'], ['שנה, שנים', 'נקבה', 'שנים טובות'], ['מילה, מילים', 'נקבה', 'מילים יפות'], ['ביצה, ביצים', 'נקבה', 'ביצים קשות'], ['אבן, אבנים', 'נקבה', 'אבנים כבדות'], ['דבורה, דבורים', 'נקבה', 'דבורים עסוקות']])),
    ('איברי הגוף', p('איברים רבים שבאים בזוגות הם בנקבה, ובהם יד, עין, כתף, ברך, ירך ולחי. זה לא כלל מוחלט: "שד" הוא זכר. גם "שן" היא נקבה, ואילו "ראש", "גב" ו"מצח" הם זכר.')),
    ('כל מילות הזכר במאגר', cols(data1['z'])),
    ('כל מילות הנקבה במאגר', cols(data1['n'])),
]
faq1 = [
    ('צומת זה זכר או נקבה?', 'זכר: הצומת הזה. בדיבור רבים אומרים בנקבה.'),
    ('שמש זה זכר או נקבה?', 'שני המינים תקינים, והיום משתמשים בעיקר בנקבה: השמש הזאת.'),
    ('גרב זה זכר או נקבה?', 'שני המינים תקינים. האקדמיה אישרה זאת ביוני 2021.'),
    ('סכין זה זכר או נקבה?', 'שני המינים תקינים: סכין חד וגם סכין חדה.'),
    ('אופניים זה זכר או נקבה?', 'זכר: אופניים חדשים. כך גם משקפיים, מכנסיים ומספריים.'),
    ('מה עושים כשהמילה לא נמצאת?', 'מחפשים אותה במילון או באתר האקדמיה ללשון העברית. אנחנו מציגים רק מילים שאימתנו.'),
]
page('/limudim/zachar-nekeva/', 'limudim', 'gal111a-zachar',
     'זכר או נקבה: בדקו כל מילה בעברית, חפשו עכשיו',
     'זכר או נקבה? כתבו מילה כמו צומת, שמש, גרב או סכין וקבלו מין, דוגמה והסבר לפי האקדמיה. חפשו עכשיו.',
     'זכר או נקבה', 'כותבים מילה ומקבלים את המין שלה, עם צירוף לדוגמה.',
     [['לימודים', '/limudim/']], w1, data1, secs1, faq1,
     [('/limudim/shem-etzem/', 'שם עצם'), ('/limudim/shem-toar/', 'שם תואר'), ('/limudim/smichut/', 'סמיכות'),
      ('/limudim/he-hayedia/', 'ה הידיעה'), ('/limudim/milot-yachas/', 'מילות יחס'), ('/limudim/mispar-lemilim/', 'מספר למילים')],
     354, 4, 6)


# ------------------------------------------------------------------ איך כותבים באנגלית
def pairs(s):
    """'דוד=David/Dovid; ...' לרשימה"""
    return [(x.split('=')[0].strip(), x.split('=')[1].strip().split('/')) for x in s.split(';') if x.strip()]


BOYS = pairs("""אברהם=Avraham/Abraham; אהרון=Aharon/Aaron; אורי=Uri/Ori; איתי=Itay/Itai; איתמר=Itamar; אליהו=Eliyahu/Eliahu; אליעזר=Eliezer; אלון=Alon; אריאל=Ariel; אריה=Aryeh/Arie; אשר=Asher; בועז=Boaz; בנימין=Binyamin/Benjamin; ברוך=Baruch/Barukh; גד=Gad; גיא=Guy/Gai; גלעד=Gilad; דביר=Dvir; דוד=David/Dovid; דניאל=Daniel; הלל=Hillel; זאב=Zeev/Ze'ev; חיים=Chaim/Haim; חנן=Chanan/Hanan; יאיר=Yair; יהודה=Yehuda/Yehudah; יהונתן=Yehonatan; יהושע=Yehoshua/Joshua; יואב=Yoav; יוחאי=Yochai/Yohai; יונתן=Yonatan/Jonathan; יוסף=Yosef/Joseph; יעקב=Yaakov/Yaacov/Jacob; יצחק=Yitzhak/Yitzchak/Isaac; ישי=Yishai; ישראל=Israel/Yisrael; לביא=Lavi; מאיר=Meir; מיכאל=Michael; מנחם=Menachem/Menahem; מרדכי=Mordechai/Mordehai; משה=Moshe/Moses; מתן=Matan; נדב=Nadav; נועם=Noam; נחום=Nachum/Nahum; נתנאל=Netanel/Nathanel; עידו=Ido; עמית=Amit; עקיבא=Akiva; צבי=Tzvi/Zvi; רועי=Roi/Roee; רפאל=Rafael/Raphael; שאול=Shaul/Saul; שחר=Shahar/Shachar; שי=Shai/Shay; שלום=Shalom; שלמה=Shlomo/Solomon; שמואל=Shmuel/Samuel; שמעון=Shimon/Simon; תומר=Tomer""")
GIRLS = pairs("""אביגיל=Avigail/Abigail; אדל=Adele/Adel; אור=Or; אורית=Orit; אילה=Ayala; אפרת=Efrat/Ephrat; אסתר=Esther/Ester; ברכה=Bracha/Braha; גאולה=Geula; גלית=Galit; דבורה=Dvora/Devorah/Deborah; דנה=Dana; הדס=Hadas; הדר=Hadar; הודיה=Hodaya/Hodaia; חנה=Chana/Hannah/Hana; טליה=Talia/Talya; יעל=Yael; ליאת=Liat; ליאור=Lior; מאיה=Maya; מוריה=Moria/Moriah; מיכל=Michal; מלכה=Malka/Malkah; מרים=Miriam/Miryam; נועה=Noa/Noah; נעמה=Naama; נעמי=Naomi; ענבל=Inbal; עדי=Adi; רבקה=Rivka/Rebecca; רות=Ruth/Rut; רחל=Rachel/Rahel; רוני=Roni/Ronny; שושנה=Shoshana; שירה=Shira; שרה=Sarah/Sara; תהילה=Tehila/Tehilla; תמר=Tamar""")
FAM = pairs("""כהן=Cohen/Kohen; לוי=Levi/Levy; מזרחי=Mizrahi/Mizrachi; פרץ=Peretz; ביטון=Biton/Bitton; דהן=Dahan; אברהם=Avraham/Abraham; פרידמן=Friedman; אזולאי=Azulay/Azoulay; מלכה=Malka; כץ=Katz; יוסף=Yosef/Joseph; עמר=Amar; דוד=David; שפירא=Shapira/Shapiro; רוזנברג=Rosenberg; גולדברג=Goldberg; וייס=Weiss; קליין=Klein; בן דוד=Ben David; גבאי=Gabay/Gabbai; אוחנה=Ohana; חזן=Hazan/Chazan; אשכנזי=Ashkenazi; סגל=Segal""")
DAYS = pairs("""יום ראשון=Sunday; יום שני=Monday; יום שלישי=Tuesday; יום רביעי=Wednesday; יום חמישי=Thursday; יום שישי=Friday; שבת=Saturday/Shabbat""")
MONTHS = pairs("""ינואר=January; פברואר=February; מרץ=March; אפריל=April; מאי=May; יוני=June; יולי=July; אוגוסט=August; ספטמבר=September; אוקטובר=October; נובמבר=November; דצמבר=December""")
HEBM = pairs("""תשרי=Tishrei; חשוון=Cheshvan/Heshvan; כסלו=Kislev; טבת=Tevet; שבט=Shevat; אדר=Adar; ניסן=Nisan; אייר=Iyar; סיוון=Sivan; תמוז=Tammuz; אב=Av; אלול=Elul""")
HAG = pairs("""חנוכה=Hanukkah/Chanukah; פסח=Passover/Pesach; סוכות=Sukkot; שבועות=Shavuot; פורים=Purim; ראש השנה=Rosh Hashanah; יום כיפור=Yom Kippur; ט"ו בשבט=Tu BiShvat; ל"ג בעומר=Lag BaOmer; יום העצמאות=Independence Day; בר מצווה=Bar Mitzvah; בת מצווה=Bat Mitzvah; ברית מילה=Brit Milah""")
WORDS = pairs("""שלום=Hello/Shalom; תודה=Thank you; תודה רבה=Thank you very much; בבקשה=Please/You're welcome; סליחה=Sorry/Excuse me; בוקר טוב=Good morning; לילה טוב=Good night; מזל טוב=Congratulations/Mazal tov; בהצלחה=Good luck; יום הולדת שמח=Happy birthday; אבא=Dad/Father; אמא=Mom/Mum/Mother; אח=Brother; אחות=Sister; סבא=Grandfather/Grandpa; סבתא=Grandmother/Grandma; דוד (קרוב משפחה)=Uncle; דודה=Aunt; בן=Son; בת=Daughter; למה=Why; מתי=When; איפה=Where; מלך=King; מלכה (תואר)=Queen; אדום=Red; כחול=Blue; ירוק=Green; צהוב=Yellow; תכלת=Light blue; לבן=White; שחור=Black; ישראל (המדינה)=Israel; ירושלים=Jerusalem; תל אביב=Tel Aviv; חיפה=Haifa; באר שבע=Beer Sheva/Beersheba; עברית=Hebrew; אנגלית=English""")

dct = {}
for group, kind in ((BOYS, 'שם פרטי'), (GIRLS, 'שם פרטי'), (FAM, 'שם משפחה'), (DAYS, 'יום'), (MONTHS, 'חודש לועזי'), (HEBM, 'חודש עברי'), (HAG, 'חג ואירוע'), (WORDS, 'מילה')):
    for he, en in group:
        m = re.match(r'^(.*?) \((.*)\)$', he)
        key, k = (m.group(1), '%s (%s)' % (kind, m.group(2))) if m else (he, kind)
        dct.setdefault(key, []).append([k, en])
for he, en in pairs("מסי=Messi; ניימאר=Neymar"):
    dct[he] = [['שם מפורסם', en]]

w2 = (form('כתבו שם או מילה בעברית', 'למשל: יעקב כהן', 'יעקב')
      + '<p class="g111a-word">יעקב</p><p class="g111a-sub">שם פרטי</p><ul class="g111a-spell">'
      + ''.join('<li><span dir="ltr" lang="en">%s</span><button type="button" class="btn btn-line g111a-copy">העתקה</button></li>' % s for s in ('Yaakov', 'Yaacov', 'Jacob'))
      + '</ul></div>' + chips(['יעקב', 'חנה', 'מזרחי', 'חנוכה', 'תודה רבה', 'דודה', 'מסי']))


def nt(group, head='בעברית'):
    return tbl([head, 'באנגלית'], [[h, '<span dir="ltr" lang="en">%s</span>' % ' / '.join(e)] for h, e in group])


LET = [('א', 'A, E, I, O, U לפי התנועה', 'Adam, Efrat'), ('ב', 'B או V', 'Boaz, Aviv'), ('ג', 'G', 'Gilad'), ('ד', 'D', 'Dana'), ('ה', 'H, ובסוף מילה A או AH', 'Hadar, Sarah'), ('ו', 'V, O, U', 'Tikva, Noam, Uri'), ('ז', 'Z', 'Ziv'), ('ח', 'CH או H', 'Chana / Hana'), ('ט', 'T', 'Tal'), ('י', 'Y, I', 'Yael, Shira'), ('כ, ך', 'K או CH', 'Kobi, Michal'), ('ל', 'L', 'Lior'), ('מ, ם', 'M', 'Meir'), ('נ, ן', 'N', 'Noa'), ('ס', 'S', 'Sivan'), ('ע', 'A, E, I, או בלי אות', 'Amit, Inbal'), ('פ, ף', 'P או F', 'Peretz, Rafael'), ('צ, ץ', 'TZ או Z', 'Tzvi / Zvi'), ('ק', 'K', 'Katz'), ('ר', 'R', 'Roni'), ('ש', 'SH או S', 'Shira, Sara'), ('ת', 'T או TH', 'Tamar, Ruth')]
abc = 'אֵיי,בִּי,סִי,דִּי,אִי,אֶף,ג\'ִי,אֵייץ\',אַיי,ג\'ֵיי,קֵיי,אֶל,אֶם,אֶן,אוֹ,פִּי,קְיוּ,אָר,אֶס,טִי,יוּ,וִי,דַּבְּל יוּ,אֶקְס,וַואי,זִי או זֶד'.split(',')
assert len(abc) == 26
secs2 = [
    ('שמות בנים באנגלית', p('ליד כל שם מופיעים איותים מקובלים. איות אחד אינו "נכון" יותר מאחר: בוחרים אחד ונשארים איתו בכל המסמכים.') + nt(BOYS, 'שם')),
    ('שמות בנות באנגלית', nt(GIRLS, 'שם')),
    ('שמות משפחה באנגלית', nt(FAM, 'שם משפחה') + p('בשמות משפחה הולכים לפי מה שכבר כתוב אצל בני המשפחה, גם אם מקובל איות אחר.')),
    ('אותיות עברית באנגלית', p('בעברית בלי ניקוד לא רואים את התנועות, ולכן אין המרה אוטומטית מדויקת. הטבלה מראה איזו אות לטינית מתאימה בדרך כלל.') + tbl(['אות', 'באנגלית', 'דוגמה'], [[x, y, '<span dir="ltr" lang="en">%s</span>' % z] for x, y, z in LET])),
    ('האותיות באנגלית, גדולות וקטנות', tbl(['גדולה', 'קטנה', 'שם האות'], [[chr(65 + i), chr(97 + i), abc[i]] for i in range(26)]) + p('באנגלית כותבים משמאל לימין. שם פרטי, שם משפחה, יום, חודש, עיר ומדינה מתחילים באות גדולה.')),
    ('צירופי אותיות: SH, CH, TZ', ul('<b>SH</b> נשמע כמו ש: Shira.', '<b>CH</b> בתעתיק של שם עברי מסמן ח או כ: Chaim. במילים באנגלית הוא לרוב נשמע כמו צ׳, כמו chair.', '<b>TZ</b> מסמן צ: Tzvi. יש שכותבים Z או TS.', '<b>TH</b> מופיע באיות המקראי של ת: Ruth.', '<b>KH</b> הוא עוד דרך לכתוב כ רפה או ח.')),
    ('שם באנגלית בדרכון ובכרטיס טיסה', p('בכרטיס טיסה כותבים את השם <b>בדיוק כמו בדרכון</b>, אות באות. לפני הזמנה פותחים את הדרכון ומעתיקים ממנו, ולא מהכלי הזה. כשמגישים בקשה לדרכון ראשון או לחידוש, בדקו איך השם רשום באנגלית. מי שרוצה לשנות איות פונה לרשות האוכלוסין וההגירה. לפני נסיעה צריך גם תמונה: ') + p(A('/kelim/machshev/pasport/', 'תמונת פספורט לדרכון ולוויזה'))),
    ('ימים וחודשים באנגלית', nt(DAYS, 'יום') + nt(MONTHS, 'חודש') + nt(HEBM, 'חודש עברי')),
    ('חגים ואירועים באנגלית', p('לחגים מסוימים יש שם אנגלי, ולאחרים כותבים בתעתיק את השם העברי.') + nt(HAG, 'חג או אירוע')),
    ('מילים וברכות נפוצות באנגלית', p('כאן זה תרגום ולא תעתיק: המילה האנגלית עם אותה משמעות.') + nt(WORDS, 'מילה')),
    ('איך כותבים תאריך וכתובת באנגלית', p('תאריך בנוסח אמריקאי: <span dir="ltr" lang="en">December 28, 2026</span>. בנוסח בריטי: <span dir="ltr" lang="en">28 December 2026</span>. במספרים הסדר משתנה בין מדינות, ולכן עדיף לכתוב את שם החודש.') + p('בכתובת מתחילים בפרט הקטן ומסיימים במדינה: <span dir="ltr" lang="en">10 Herzl Street, Apartment 4, Jerusalem, Israel</span>.')),
    ('טעויות נפוצות כשכותבים באנגלית', ul('איות שונה לאותו אדם בדרכון, בבנק ובתעודות.', 'אות קטנה בתחילת שם.', 'ערבוב בין שם לתרגום: שם של אדם לא מתרגמים (אור נשאר Or ולא Light).', 'סמיכה על תרגום אוטומטי לשם: הוא עלול לתרגם את המשמעות במקום לכתוב את הצליל.')),
]
faq2 = [
    ('איך כותבים באנגלית שם עברי?', 'כותבים את הצליל באותיות לטיניות. לשמות נפוצים יש איות מקובל, ולעיתים כמה. מה שכתוב בדרכון קובע.'),
    ('איך כותבים חנוכה באנגלית?', 'שני איותים נפוצים: Hanukkah וגם Chanukah.'),
    ('איך כותבים תודה רבה באנגלית?', 'Thank you very much.'),
    ('איך כותבים את האות ח באנגלית?', 'לרוב CH או H, למשל Chaim וגם Haim. יש שכותבים KH.'),
    ('מה זה "טיוטה" בתוצאה?', 'כשהשם לא במאגר, הכלי בונה תעתיק אוטומטי. בלי ניקוד הוא יכול לטעות בתנועות, ולכן בודקים אותו לפני שימוש.'),
    ('מה שכתבתי בתיבה נשמר?', 'לא. החיפוש רץ בדפדפן שלכם והטקסט לא נשלח לשרת.'),
]
page('/kelim/tochen/ech-kotvim-beanglit/', 'kelim', 'gal111a-anglit',
     'איך כותבים באנגלית שם או מילה: הקלידו עכשיו',
     'איך כותבים באנגלית שם פרטי, שם משפחה או מילה? הקלידו בעברית וקבלו איותים מקובלים להעתקה. נסו עכשיו.',
     'איך כותבים באנגלית', 'שם פרטי, שם משפחה או מילה: כותבים בעברית ומקבלים איות באנגלית להעתקה.',
     [['כלים', '/kelim/'], ['תוכן ועיצוב', '/kelim/tochen/']], w2, {'kind': 'english', 'd': dct}, secs2, faq2,
     [('/kelim/tochen/tirgum/', 'תרגום מאנגלית לעברית בקול'), ('/limudim/anglit/', 'לימוד אנגלית'), ('/limudim/krav-anglit/', 'אוצר מילים באנגלית'),
      ('/kelim/shemot/', 'שמות לתינוקות'), ('/kelim/machshev/pasport/', 'תמונת פספורט'), ('/limudim/zachar-nekeva/', 'זכר או נקבה')],
     900, 10, 6)
