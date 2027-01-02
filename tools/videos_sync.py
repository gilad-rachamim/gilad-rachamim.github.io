# -*- coding: utf-8 -*-
"""בונה את tools/videos.json: כל סרטון ציבורי בערוץ, הדף (או הדפים) שלו, פרקים ותמלול.

מקורות: רשימת הסרטונים הציבוריים בערוץ (yt-dlp), והחבילות ב-C:\\tmp\\yt_growth\\packs (captions.srt ופרקים).
סרטון שלא ציבורי לא נכנס; כשהוא הופך לציבורי (למשל שיעורים 9-24) מריצים שוב ובונים.
הרצה:  python -I -X utf8 tools/videos_sync.py   ואז בנייה. סרטון ציבורי בלי שיוך לדף – הסקריפט עוצר ומדווח.
"""
import json, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tools" / "videos.json"
PACKS = Path(r"C:\tmp\yt_growth\packs")
CHANNEL = "https://www.youtube.com/channel/UCOvIQu0Ha6vUeegvR-vK6-Q"
KURS = "/kelim/claude/kurs/"

# (מזהה, חבילה, תחום, דפים, פרקים). הסדר כאן = הסדר בדף: הראשון הוא הסרטון הראשי.
# פרקים ריקים = נלקחים מ-pack.json.
def ch(*a):
    return [list(x) for x in a]

V = [
    ("3gmq1hciP4Y", "hanuka-nerot-short-v3", "kodesh", ["/kodesh/chanuka/nerot/"], ch((0, "מתי מדליקים"), (5, "בוחרים עיר"), (12, "תאריך ושעה לכל לילה"), (18, "ברכות, מעוז צור ותזכורת"))),
    ("rGM_JjAfcCs", "chanuka-yt-short-1112", "kodesh", ["/kodesh/chanuka/nerot/"], []),
    ("qVCPM6FxNR8", "knisat-shabat-short-v3", "kodesh", ["/kodesh/shabat/"], ch((0, "מתי כניסת שבת"), (5, "בוחרים עיר או מיקום"), (14, "כניסה, יציאה ורבנו תם"), (22, "מנהג, טבלה ושליחה"))),
    ("Eu_N5lxo9Wk", "promo-shabat-v3", "kodesh", ["/kodesh/shabat/"], ch((0, "כניסת שבת וצאת שבת"), (6, "זמני היום"), (12, "פרשת השבוע ושליחה"))),
    ("USauIO1ael4", "parashat-hashavua-short-v3", "kodesh", ["/kodesh/parasha/"], ch((0, "פרשת השבוע"), (5, "תקציר הפרשה"), (12, "דבר תורה לפי נושא"), (18, "שאלה לילדים ושליחה"))),
    ("2gMUu3cjcdQ", "parashat-hashavua-short-v2", "kodesh", ["/kodesh/parasha/"], ch((0, "מה אומרים בשולחן שבת"), (5, "הפרשה של השבת הקרובה"), (12, "תקציר, פסוק ורעיון"), (18, "שאלה לילדים"))),
    ("GUSwhYtTUSQ", "yt:GUSwhYtTUSQ", "kodesh", ["/kodesh/parasha/"], ch((0, "דבר תורה לפי נושאים"), (5, "פותחים נושא"), (12, "שולחים למשפחה"))),
    ("RED3hhq_beA", "yt:RED3hhq_beA", "kodesh", ["/kodesh/parasha/"], ch((0, "דבר תורה לפי נושאים"), (5, "פותחים נושא"), (12, "שולחים למשפחה"))),
    ("noNvRiM8MFk", "parasha-vayeshev-wide", "kodesh", ["/kodesh/parasha/vayeshev/"], ch((0, "רעיון ראשון: את אחי אנכי מבקש"), (23, "רעיון שני: ואביו שמר את הדבר"), (34, "רעיון שלישי: מדוע פניכם רעים"))),
    ("bSv_12Kieio", "parasha-vayeshev-reel", "kodesh", ["/kodesh/parasha/vayeshev/"], ch((0, "רעיון ראשון: את אחי אנכי מבקש"), (23, "רעיון שני: ואביו שמר את הדבר"), (34, "רעיון שלישי: מדוע פניכם רעים"))),
    ("L4AvJ_1P8Cc", "birkat-hamazon-short-v3", "kodesh", ["/kodesh/birkat-hamazon/"], ch((0, "ברכת המזון בלי ברכון"), (6, "בוחרים נוסח"), (14, "מגדילים את האות ומצב כהה"), (24, "זימון וברכה מעין שלוש"))),
    ("eRGcKrHhoSI", "reel2-birkat-hamazon-short", "kodesh", ["/kodesh/birkat-hamazon/"], ch((0, "ברכת המזון בטלפון"), (5, "נוסח וגודל אות"))),
    ("Wmp-bGX8Raw", "promo-tefilot-v3", "kodesh", ["/kodesh/birkat-hamazon/", "/kodesh/chayal/"], ch((0, "ברכת המזון מנוקדת"), (8, "תפילת הדרך ותפילות"))),
    ("CJeVFfcYO9Q", "zmanei-hayom-short-v3", "kodesh", ["/kodesh/zmanim/"], ch((0, "זמני היום"), (4, "בוחרים מיקום"), (10, "תאריך ומנהג"), (15, "מעלות השחר עד צאת הכוכבים"))),
    ("Zs3Vp4MUpcA", "luach-ivri-short-v3", "kodesh", ["/kodesh/luach-ivri/"], ch((0, "לוח עברי ולועזי"), (5, "בוחרים חודש ושנה"), (10, "התאריך העברי המלא"), (15, "חגים, מועדים והדפסה"))),
    ("CmyLdrm2oV8", "promo-luach-v3", "kodesh", ["/kodesh/luach-ivri/"], ch((0, "התאריך העברי היום"), (6, "לוח שנה מלא"), (9, "מחשבון אזכרה"))),
    ("DdgWB2GZj9c", "maklit-sichot-short-v3", "phone", ["/kelim/android/maklit-sichot/"], ch((0, "מקליט שיחות לאנדרואיד"), (5, "מורידים ומתקינים"), (12, "הגדרות מוגבלות ונגישות"), (19, "שיחת ניסיון"))),
    ("xePTtcDSO5o", "xiaomi-haklata-short-v3", "phone", ["/kelim/android/xiaomi/"], ch((0, "הקלטת שיחות בשיאומי"), (5, "יש מקליט מובנה?"), (10, "הגרסה הגלובלית"), (17, "בודקים באפליקציית הטלפון"))),
    ("3Vtp3sG1Hf4", "yoman-sichot-short-v3", "phone", ["/kelim/android/yoman-sichot/"], ch((0, "יומן שיחות"), (4, "מדביקים תמלול"), (8, "משימות ותזכורות"), (14, "שומרים ביומן"))),
    ("XJ9MpTePvBo", "tamlul-sicha-short-v3", "phone", ["/kelim/tamlul/sicha/"], ch((0, "תמלול שיחה מהטלפון"), (6, "בוחרים קובץ"), (10, "בוחרים שפה"), (14, "מעתיקים או שומרים"))),
    ("3hng97TTklo", "tamlul-dovrim-short", "phone", ["/kelim/tamlul/sicha/"], ch((0, "מי אמר מה"), (6, "מסמנים חלוקה לדוברים"), (13, "מעלים את הקובץ"), (28, "שמירה ודיוק"))),
    ("Pmp_0Mp2wcQ", "tamlul-haklatot-mekif-madrich-ofki", "phone", ["/kelim/tamlul/"], ch((0, "תמלול הקלטות"), (21, "פותחים את הכלי"), (38, "בוחרים שפה"), (49, "חלוקה לדוברים"), (63, "מקבלים טקסט"), (73, "כמה זמן זה לוקח"), (84, "להראות זמנים"), (100, "הודעה קולית מווטסאפ"), (118, "תמלול מדויק יותר"), (130, "חינם או בתשלום"), (141, "פרטיות"), (152, "עוד דרכים"), (173, "סיכום"))),
    ("c0nJHamXdKA", "tamlul-haklatot-madrich-ofki", "phone", ["/kelim/tamlul/"], []),
    ("Md6TRvPfjxM", "tamlul-haklatot-madrich-anachi", "phone", ["/kelim/tamlul/shiur/"], ch((0, "הודעה קולית ארוכה?"), (7, "מעלים קובץ"), (15, "בוחרים שפה"), (23, "מקבלים טקסט"))),
    ("Udm0qmTyCzM", "kod-imut-madrich-ofki", "phone", ["/kelim/machshev/kod-imut/"], []),
    ("gBgGZKWKtDI", "kod-imut-short-v3", "phone", ["/kelim/machshev/kod-imut/"], ch((0, "קוד אימות מתוך הודעה"), (5, "מדביקים את ההודעה"), (10, "הקוד מוצג בגדול"), (15, "מעתיקים וממלאים"))),
    ("RSrTbPCP87E", "shlichat-fax-short-v3", "computer", ["/kelim/machshev/fax/"], ch((0, "פקס מהטלפון"), (5, "מספר או גוף מהרשימה"), (10, "ממלאים פרטים"), (15, "מצרפים צילום ושולחים"))),
    ("L0t0rmt8CFM", "reel2-fax-chalufa-short", "computer", ["/kelim/machshev/fax/"], ch((0, "שליחת פקס בלי מכשיר"), (7, "מקבלים קובץ אחד ושולחים"))),
    ("Bmjr1f1ADEk", "tosaf-tirgum-short-v3", "computer", ["/kelim/machshev/chatima/tosaf/"], ch((0, "תוסף תרגום לכרום"), (6, "מוסיפים לכרום"), (12, "תרגום אתר שלם"), (20, "כתוביות ביוטיוב"))),
    ("EyS1kGPSx54", "tirgum-anglit-ivrit-short-v3", "computer", ["/kelim/tochen/tirgum/"], ch((0, "תרגום מאנגלית לעברית"), (4, "כותבים, מדברים או מצלמים"), (11, "לוחצים על לתרגם"), (14, "מעתיקים או שולחים"))),
    ("I7ivz0Ckads", "promo-tirgum-v3", "computer", ["/kelim/tochen/tirgum/"], ch((0, "תרגום גם מצילום"), (5, "תרגום קולי"), (8, "צילום ומסמכים"))),
    ("3wKkfrMa834", "hasarat-rakaa-v2", "computer", ["/kelim/tochen/studio/"], []),
    ("GO4g4dvoxXI", "yt:GO4g4dvoxXI", "money", ["/kesef/kupat-gemel-lehashkaa/"], ch((0, "כמה יישאר לכם"), (3, "כמה מפקידים בחודש"), (8, "שורה אחרי שורה וקצבה מגיל 60"))),
    ("WXaXoFAmV3g", "yt:WXaXoFAmV3g", "money", ["/kesef/hanacha-bearnona/"], ch((0, "משלמים ארנונה מלאה"), (3, "הכנסה ונפשות"), (7, "המסמכים והדוגמה"))),
    ("qDQwFKS3GCM", "promo-kesef-v3", "money", ["/kesef/halvaa/"], ch((0, "מחשבון משכנתא"), (9, "ברוטו נטו"), (13, "תלוש שכר והחזר מס"))),
    ("0ZvIzONtZAU", "korot-chaim-short-v3", "money", ["/kelim/avoda/korot/"], ch((0, "קורות חיים בדף אחד"), (4, "בוחרים דוגמה"), (8, "כותבים פרטים"), (13, "עיצוב, הדפסה ושמירה"))),
    ("MXKvevC2_os", "tafrit-digitali-short", "money", ["/esek/misadot/", "/esek/tafrit/"], ch((0, "תפריט דיגיטלי עם קוד סריקה"), (7, "כותבים מנות ומחירים"), (16, "בוחרים צבע"), (23, "מדפיסים שלט"))),
    ("6kaqV_pPRx8", "promo-herayon-v3", "money", ["/kelim/herayon/"], ch((0, "מחשבון הריון"), (7, "מחשבון ביוץ"), (10, "שבוע אחרי שבוע ושמות"))),
    ("5yLNVz2U400", "short-matana-kelim", "money", ["/matana/kelim/"], ch((0, "עשרת הכלים"), (16, "הרשימה למייל"))),
    ("agmn2mqM0wY", "maarechet-shaot-short-v3", "study", ["/kelim/hadpasa/maarechet-shaot/"], ch((0, "מערכת שעות מלאה להדפסה"), (7, "שם לכל כיתה ומספר שיעורים"), (14, "כותבים שיעור בכל תא"), (20, "הדף נפתח על היום ושליחה"), (25, "הדפסה או שמירה כקובץ"))),
    ("K0s7Rj5DJQE", "promo-limudim-v3", "study", ["/limudim/luach-hakefel/", "/limudim/"], ch((0, "לוח הכפל"), (5, "מתמטיקה ואנגלית"), (14, "מחשבון מדעי"))),
    ("cGYyz8yVoG8", "reel2-promo-atar-v4", "study", ["/limudim/matematika/"], ch((0, "תרגיל פתור עד הסוף"), (9, "רמזים ונושאים"))),
    ("Io_gd2pG2u8", "promo-games-v3", "study", ["/kelim/chashiva/sudoku/", "/kelim/chashiva/"], ch((0, "סודוקו יומי"), (5, "וורדל ושחמט"), (12, "שולה המוקשים"))),
    # 6.12.2026: שיעורי הקורס הועלו מחדש (הישנים נמחקו) – המזהה נלקח מ-pack.json (None). ועוד ארבעה מדריכים לדפי כלים:
    ("3ufA8JSnS4g", "snake-madrich-ofki", "study", ["/kelim/chashiva/snake/"], []),
    ("6k4D97L0NVc", "soc-news", "computer", ["/kelim/machshev/chadashot/"], []),
    ("9roG-a1G_w8", "yt:9roG-a1G_w8", "computer", ["/kelim/tochen/studio/"], []),
    ("bjdIuqit5uc", "hakzaa-madrich-ofki", "money", ["/kelim/cheshbon/hakzaa/"], []),
    ("I8UaYjq047E", "yaniv-madrich-ofki", "study", ["/kelim/chashiva/yaniv/"], []),
    ("1inP4eRUmnY", "reel2-yaniv_dec", "study", ["/kelim/chashiva/yaniv/"], []),
    ("ub9x5FKyL2w", "biyutz-madrich-ofki", "money", ["/kelim/herayon/biyutz/"], []),
    ("S1deZqIgK9c", "shemot-banim-madrich-ofki", "money", ["/kelim/shemot/banim/"], []),
    ("iH0KGHz7Hxk", "ani-lo-robot-madrich-ofki", "computer", ["/kelim/negishut/ani-lo-robot/"], []),
    ("y5t6Disuorw", "promo-robot-tt", "computer", ["/kelim/negishut/ani-lo-robot/"], []),
    # קורס תקשורת מקרבת (6.12.2026): שורט לכל דף שיעור
    ("svC94mi-Joc", "horut-01", "horut", ["/kelim/horut/"], []),
    ("90DtgP-bhPA", "horut-02", "horut", ["/kelim/horut/hadrachat-horim/"], []),
    ("zUQiwIO8pL0", "horut-03", "horut", ["/kelim/horut/chanoch-lanaar/"], []),
    ("RCcSqkYHpMk", "horut-04", "horut", ["/kelim/horut/chug/"], []),
    ("FNVLTxVqDZ4", "horut-05", "horut", ["/kelim/horut/sinun-telefon/"], []),
    ("uB_2I9nmCKw", "horut-06", "horut", ["/kelim/horut/zugiut/"], []),
    ("imtNtZ0XqkA", "horut-07", "horut", ["/kelim/horut/haalaa/"], []),
    (None, "kurs-shiur-1", "kurs", [KURS], []),
    (None, "kurs-shiur-2", "kurs", [KURS], []),
    (None, "kurs-shiur-3", "kurs", [KURS], []),
    (None, "kurs-shiur-4", "kurs", [KURS], []),
    (None, "kurs-shiur-5", "kurs", [KURS], []),
    (None, "kurs-shiur-6", "kurs", [KURS], []),
    (None, "kurs-shiur-7", "kurs", [KURS], []),
    (None, "kurs-shiur-8", "kurs", [KURS], []),
    ("8lMGUMh_8DU", "gabai2-short-v3", "kodesh", ["/kelim/kehila/gabai/"], ch((0, "גבאי בית כנסת: רשימה לפני שבת"), (5, "מסמנים וי על מה שנעשה"), (12, "מוסיפים משימה משלכם"), (17, "שולחים את הרשימה בווטסאפ"))),
    ("mKMwL27lTBc", "yahrzeit-short-v3", "kodesh", ["/kodesh/yahrzeit/"], ch((0, "יארצייט: מתי יום השנה"), (6, "בוחרים תאריך עברי או ממירים"), (14, "לוחצים לחשב ורואים חמש שנים"), (19, "שומרים ושולחים"))),
    ("QVmgX9o7jVI", "30-sheelot-short-v3", "kodesh", ["/kelim/matanot/30-sheelot/"], ch((0, "30 שאלות לדייט ראשון"), (6, "כותבים שם ופרט קשר"), (12, "כל השאלות נפתחות על המסך"), (17, "מדפיסים או שומרים כתמונה"))),
    ("7NwT5HQAcsE", "qr-short-v3", "money", ["/esek/qr/"], ch((0, "קוד QR לקישור"), (5, "מדביקים את הקישור"), (11, "כותרת, עיצוב וצבע"), (16, "שומרים או מדפיסים"))),
    ("wL2Mveyg9PU", "gimatria-short-v3", "kodesh", ["/kodesh/gimatria/"], ch((0, "מחשבון גימטריה"), (5, "מקלידים מילה או שם"), (13, "בוחרים שיטת חישוב"), (18, "מעתיקים ורואים מילים תואמות"))),
    ("REiU40Fu_xc", "hasarat-reka-madrich-ofki", "computer", ["/kelim/machshev/hasarat-reka/"], []),
    ("jcd9juBSNuA", "hasarat-reka-short-v3", "computer", ["/kelim/machshev/hasarat-reka/"], ch((0, "הסרת רקע בלחיצה"), (6, "בוחרים תמונה"), (10, "הרקע נעלם תוך שניות"), (15, "רקע חדש והורדה"))),
    ("4W711EIQk-E", "chatima-madrich-ofki", "computer", ["/kelim/machshev/chatima/"], []),
    ("UbZcfP3uCjM", "edit-pdf-short-v3", "computer", ["/kelim/machshev/chatima/"], ch((0, "עריכת PDF בחינם"), (6, "בוחרים קובץ PDF"), (9, "ממלאים ומסמנים וי"), (15, "חותמים ושומרים"))),
    # מדריכי רוחב שעלו ב-6.12.2026 ועדיין לא היו משויכים (נדרש כדי שהסנכרון ירוץ)
    ("NkdyQublBdM", "dapei-tzvia-madrich-ofki", "study", ["/kelim/hadpasa/dapei-tzvia/"], []),
    ("a7-Ceu4uhZY", "mi-mitkasher-madrich-ofki", "computer", ["/kelim/machshev/mi-mitkasher/"], []),
    ("cBUvWolGLtQ", "miluim-madrich-ofki", "money", ["/kelim/miluim/yamim/"], []),
    # 6.12.2026 (סבב 3): ארבעה מדריכים לדפי כלים
    ("qMwJl-mNXUs", "tefillin-short-v3", "kodesh", ["/kodesh/tefillin/"], ch((0, "סדר הנחת תפילין"), (6, "מתי מניחים לפי העיר"), (10, "הנחתי תפילין ורצף יומי"), (15, "הסדר והברכות שלב אחרי שלב"))),
    ("j6WZkyMrzM4", "tehillim-short-v3", "kodesh", ["/kodesh/tehillim/"], ch((0, "תהילים לרפואה: סיום בקישור"), (7, "לרפואה או לעילוי נשמה"), (13, "חלוקה לפי פרקים, ימים או ספרים"), (18, "קישור לקבוצה ורואים כמה נלקחו"))),
    ("bz0w663Trx4", "wordle-short-v3", "study", ["/kelim/chashiva/mila/"], ch((0, "וורדל בעברית"), (6, "מקלידים מילה בת חמש אותיות"), (13, "צבע לכל אות"), (20, "מילה ביום או ללא הגבלה"))),
    # 7.12.2026: חמישה מדריכי רוחב לדפי הכלים
    ("MZunCtSOQsE", "korot-madrich-ofki", "money", ["/kelim/avoda/korot/"], []),
    ("TEjZiljdHcY", "sismaot-madrich-ofki", "computer", ["/kelim/machshev/sismaot/"], []),
    ("9MNP7gxBov0", "hodaa-rishona-madrich-ofki", "money", ["/kelim/shiduchim/hodaa-rishona/"], []),
    ("tMeZulQOQIo", "kishur-wa-madrich-ofki", "computer", ["/kelim/tochen/kishur-wa/"], []),
    ("5mZsFs4sq90", "hakltat-sichot-madrich-ofki", "phone", ["/kelim/android/hakltat-sichot/"], []),
    ("odZR-HaBu5E", "doch-maam-madrich-ofki", "money", ["/kelim/cheshbon/doch-maam/"], []),
    ("9JqVOkiPZV0", "promo-maam-tt", "money", ["/kelim/cheshbon/doch-maam/"], []),
    ("zCzAtQ6BOx0", "promo-mokshim-tt", "study", ["/kelim/chashiva/mokshim/"], ch((0, "שולה המוקשים בעברית"))),
    # 7.12.2026: מדריך רוחב לסריקת מסמכים באייפון
    ("zp5JUj5m1EM", "sricat-mismachim-madrich-ofki", "phone", ["/kelim/iphone/sricat-mismachim/"], []),
    # שורט מתוזמן שהפך לציבורי (נדרש כדי שהסנכרון ירוץ)
    ("9dgB-fP-my8", "promo-kishurwa-tt", "computer", ["/kelim/tochen/kishur-wa/"], []),
    # 7.12.2026 (סבב 4): ארבעה שורטים לדפי כלים
    ("mwsE4eZ6mXY", "kartis-short-v3", "kodesh", ["/kodesh/kartis/"], ch((0, "כרטיס ביקור דיגיטלי"), (7, "ממלאים שם, תפקיד וטלפון"), (13, "הכרטיס נבנה מיד"), (19, "קישור קצר להעתקה ולשליחה"))),
    ("K9UYMcDEQPg", "bar-mitzva-invitation-short-v3", "money", ["/kelim/eruim/hazmana/bar-mitzva/"], ch((0, "הזמנה לבר מצווה"), (7, "שם החוגג וההורים"), (12, "תאריך, שעה ומקום"), (17, "בוחרים עיצוב"), (22, "שולחים בווטסאפ"))),
    ("22A1cFoXiTI", "bar-mitzva-calc-short-v3", "kodesh", ["/kodesh/taarichim/"], ch((0, "מחשבון בר מצווה"), (6, "מקלידים תאריך לידה"), (13, "בוחרים בן או בת"), (23, "מוסיפים ליומן ושולחים"))),
    ("kLLfThyUpJg", "tamlul-whatsapp-short-v3", "phone", ["/kelim/tamlul/whatsapp/"], ch((0, "תמלול הודעות קוליות"), (6, "בוחרים את ההודעה"), (12, "הכלי מתמלל"), (15, "קוראים, מעתיקים ושולחים"))),
    ("d2bkUdY48pE", "karaoke-bot-madrich-ofki", "phone", ["/kelim/shir/karaoke/"], []),
    # 8.12.2026: מדריכי רוחב לדפי כלים
    ("RmsetfhNskU", "widgetim-madrich-ofki", "phone", ["/kelim/iphone/widgetim/"], []),
    ("eEZUwekP_qY", "zman-masach-madrich-ofki", "phone", ["/kelim/iphone/zman-masach/"], []),
    ("hlPld3cDqbg", "sibuchiyut-madrich-ofki", "study", ["/kelim/tichnut/sibuchiyut/"], []),
    ("4L4Iu1EQ4XE", "shemot-banot-madrich-ofki", "horut", ["/kelim/shemot/banot/"], []),
    ("SSY51iYpuSI", "trempim-madrich-ofki", "money", ["/kelim/kehila/trempim/"], []),
    ("qpMsW6ll848", "kod-bamachshev-madrich-ofki", "computer", ["/kelim/machshev/kod-bamachshev/"], []),
    ("ZBSqXW6rMBU", "ulpan-short", "phone", ["/kelim/shir/ulpan/"], []),
    ("ZJJg5pcDCjw", "kod-lamatchilim-madrich-ofki", "kurs", ["/kelim/claude/kod-lamatchilim/"], []),
    ("aI8OrmGbs-Y", "mecholel-madrich-ofki", "kurs", ["/kelim/claude/mecholel/"], []),
    ("pOElilfHueo", "hatraot-cherum-madrich-ofki", "phone", ["/kelim/iphone/hatraot-cherum/"], []),
    # 8.12.2026: מדריכי רוחב לדפי כלים
    ("bjKNqiLr7gk", "maavar-madrich-ofki", "phone", ["/kelim/iphone/maavar/"], []),
    ("akQOcls3tac", "tifzoret-madrich-ofki", "study", ["/kelim/chashiva/tifzoret/"], []),
    ("ehWPeP6t3Rw", "bmi-madrich-ofki", "money", ["/kelim/briut/bmi/"], []),
    # מדריך שהפך לציבורי באותו יום (נדרש כדי שהסנכרון ירוץ)
    ("ePyPXqzUC3Y", "achsun-google-madrich-ofki", "computer", ["/kelim/machshev/achsun-google/"], []),
    ("0S8DdL8PDmc", "whatsapp-web-madrich-ofki", "computer", ["/kelim/machshev/whatsapp-web/"], []),
    # 8.12.2026: שיעור 1 "לימוד גמרא למתחילים"
    ("kFvJyzyPjcs", "gemara-shiur1-madrich-ofki", "study", ["/limudim/gemara/milim/"], []),
    # 9.12.2026: מדריכי רוחב לדפי כלים
    ("nHZ0oeUxbUk", "tosaf-tirgum-chrome-madrich-ofki", "computer", ["/kelim/machshev/chatima/tosaf/"], []),
    ("4cUie8SzBVc", "yoman-sichot-madrich-ofki", "phone", ["/kelim/android/yoman-sichot/"], []),
    ("x-_zr7qUmpU", "tamlul-sicha-madrich-ofki", "phone", ["/kelim/tamlul/sicha/"], []),
    ("IlTdneJ79Sg", "knisat-shabat-madrich-ofki", "kodesh", ["/kodesh/shabat/"], []),
    # ציבוריים שחסר להם שיוך (נדרש כדי שהסנכרון ירוץ)
    ("TLQJqeuBvMk", "birkat-hamazon-madrich-ofki", "kodesh", ["/kodesh/birkat-hamazon/"], []),
    ("OaksDayvf3o", "tamlul-il-video", "phone", ["/kelim/tamlul/"], []),
    ("w3_IeAsx80Q", "fax-chalufa-madrich-ofki", "computer", ["/kelim/machshev/fax/"], []),
    ("J_NgGg0vGCA", "kaloriot-madrich-ofki", "money", ["/kelim/briut/kaloriot/"], []),
    ("aEWBst2oF94", "skilim-madrich-ofki", "kurs", ["/kelim/claude/skilim/"], []),
    ("ZVLnDBDibIw", "tamlul-en-voice-message", "phone", ["/kelim/tamlul/en/voice-message-to-text/"], ch((0, "Voice message to text"))),
    # 9.12.2026: מדריכי רוחב לדפי כלים, מנה שנייה
    ("wlO_Dsxde0o", "hazmana-madrich-ofki", "money", ["/kelim/eruim/hazmana/"], []),
    ("ja4skUEZEso", "pasport-online-madrich-ofki", "computer", ["/kelim/machshev/pasport-online/"], []),
    ("FFBoj2vVNU0", "maslul-madrich-ofki", "money", ["/kelim/tiyulim/maslul/"], []),
    ("DwuW1mij1FI", "tzilumim-madrich-ofki", "computer", ["/kelim/machshev/tzilumim/"], []),
    ("-X3mjv-Uhy8", "ochel-madrich-ofki", "money", ["/kelim/tiyulim/ochel/"], []),
    ("Y9nHZy5b3BY", "trufot-madrich-ofki", "money", ["/kelim/briut/trufot/"], []),
    # שורטים ציבוריים שחסר להם שיוך (נדרש כדי שהסנכרון ירוץ)
    ("hgVEJ3Bb2H4", "mavoch-madrich-ofki", "study", ["/kelim/hadpasa/mavoch/"], []),
    ("jan-xflGOzE", "mavoch-short-v3", "study", ["/kelim/hadpasa/mavoch/"], []),
    ("qBGFCDnnIxs", "kaloriot-short-v3", "money", ["/kelim/briut/kaloriot/"], []),
    # 11.12.2026: מדריכי רוחב לדפי כלים
    ("ERUVQ5liq-k", "ichud-pdf-madrich-ofki", "computer", ["/kelim/machshev/ichud-pdf/"], []),
    ("sHS9ebrzLsI", "klafim-madrich-ofki", "study", ["/kelim/chashiva/klafim/"], []),
    ("0wvQAHSLoRY", "tashbetz-madrich-ofki", "study", ["/kelim/chashiva/tashbetz/"], []),
    ("xHMG7YPBEvQ", "tzviya-misparim-madrich-ofki", "study", ["/kelim/chashiva/tzviya-misparim/"], []),
    ("eC3-xiy_FRo", "tzviya-misparim-short-v3", "study", ["/kelim/chashiva/tzviya-misparim/"], []),
    ("kbTCY5DslJI", "kubiya-madrich-ofki", "study", ["/kelim/chashiva/kubiya/"], []),
    ("TDol_MF-ESs", "kubiya-short-v3", "study", ["/kelim/chashiva/kubiya/"], []),
    # פרשת מקץ: הרעיונות בדף הפרשה (דף המתנה לא מציג נגן), הסיפור בדף הסיפורים
    ("MHCiE0jxqh4", "miketz-short-short-v3", "kodesh", ["/kodesh/parasha/miketz/"], []),
    ("qw2XoZ5niV8", "sipur-miketz", "kodesh", ["/kodesh/sipurim/parasha/miketz/"], []),
]
# שיעורים 9-29: המזהה נלקח מה-pack.json (יכול להשתנות בהעלאה מחדש); נכנסים רק כשהם ציבוריים
for n in range(9, 30):
    V.append((None, f"kurs-shiur-{n}", "kurs", [KURS], []))
V += [
    (None, "kurs-rezef", "kurs", [KURS, "/kelim/claude/kod-lamatchilim/"], []),
    ("_lmmMAtWArI", "short-matana-claude", "kurs", ["/kelim/claude/", "/matana/claude/"], ch((0, "בקשות מוכנות ל-Claude"), (9, "מעתיקים ומדביקים"))),
    ("cU8ZtTdiico", "hamlatzot", "computer", ["/kelim/hamlatzot/"], []),
]


def ytdlp(*a):
    return subprocess.run([sys.executable, "-I", "-m", "yt_dlp", "--no-warnings", *a], capture_output=True, text=True, encoding="utf-8", check=False).stdout


def public_ids():
    ids = set()
    for tab in ("videos", "shorts"):
        out = ytdlp("--flat-playlist", "--print", "id", f"{CHANNEL}/{tab}")
        ids |= {l.strip() for l in out.splitlines() if l.strip()}
    if len(ids) < 20:
        sys.exit(f"רשימת הערוץ חזרה חלקית ({len(ids)}), לא כותבים כלום")
    return ids


def parse_srt(text):
    cues = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = block.strip().splitlines()
        i = next((k for k, l in enumerate(lines) if "-->" in l), None)
        if i is None:
            continue
        h, m, s = map(int, re.match(r"(\d+):(\d+):(\d+)", lines[i]).groups())
        cues.append((h * 3600 + m * 60 + s, " ".join(lines[i + 1:]).strip()))
    return cues


def fix_name(cues_text):
    # כתוביות אוטומטיות כותבות את השם בלי יו"ד
    return re.sub(r"גלעד(?= (?:רחמים|אביעד))", "גילעד", cues_text)


def captions(vid, pack):
    if pack.startswith("yt:"):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            ytdlp("--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", "he,iw", "--convert-subs", "srt", "-o", f"{d}/%(id)s", f"https://youtu.be/{vid}")
            f = next(Path(d).glob("*.srt"), None)
            return parse_srt(fix_name(f.read_text(encoding="utf-8-sig"))) if f else []
    f = PACKS / pack / "captions.srt"
    return parse_srt(fix_name(f.read_text(encoding="utf-8-sig"))) if f.exists() else []


# קריאות לפעולה שנכונות רק ביוטיוב (בדף אין "קישור מתחת לסרטון")
CTA = re.compile(r"(חפשו בגוגל[^.]*\.\s*)?(לחצו על הקישור|הקישור מתחת לסרטון)(, (ו|והרשימה|והבקשות)[^.]*)?(, לחצו עליו)?\.?")
# תמלול זהה כמעט מילה במילה לדף אח – לא מציגים פעמיים (Md6 מול c0n)
NO_TRANSCRIPT = {"Md6TRvPfjxM"}


def transcript(cues, chapters):
    """פסקה לכל פרק, בלי חותמות זמן."""
    if not chapters:
        chapters = [[0, ""]]
    paras = []
    for i, (start, name) in enumerate(chapters):
        end = chapters[i + 1][0] if i + 1 < len(chapters) else 10 ** 9
        txt = " ".join(t for s, t in cues if start <= s < end).strip()
        txt = CTA.sub("", txt).strip(" ,")
        if txt:
            if txt[-1] not in ".?!:":
                txt += "."
            paras.append([name, txt])
    return paras


def describe(meta, group, chapters):
    if group == "kurs" and chapters:
        return f"{meta['title']}. בשיעור: " + ", ".join(n for _, n in chapters) + "."
    lines = [l.strip() for l in (meta.get("description") or "").splitlines() if l.strip()]
    keep = [l for l in lines[:6] if "http" not in l and not l.startswith(("👉", "🔗", "🤖", "🎓", "#"))]
    return " ".join(keep[:2])[:400] or meta["title"]


def pack_meta(vid, pack):
    """גיבוי כשיוטיוב לא נותן ל-yt-dlp לקרוא סרטון ציבורי (qw2XoZ5niV8, 11.12.2026): הנתונים מהחבילה ומקובץ הווידאו."""
    d = PACKS / pack
    try:
        p = json.loads((d / "pack.json").read_text(encoding="utf-8"))
        if p.get("video_id") != vid:
            return None
        size = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", p["video_file"]],
                              capture_output=True, text=True, check=False).stdout.strip().split(",")
        day = datetime.fromisoformat(p["publish_at"]).astimezone(timezone.utc).strftime("%Y%m%d")
        return {"title": p["title"], "description": (d / "description.txt").read_text(encoding="utf-8-sig"), "duration": int(p["duration"]),
                "upload_date": day, "width": int(size[0]), "height": int(size[1])}
    except (OSError, KeyError, ValueError, IndexError):
        return None


def main():
    pub = public_ids()
    rows = []
    for vid, pack, group, pages, chapters in V:
        pj = PACKS / pack / "pack.json"
        data = json.loads(pj.read_text(encoding="utf-8")) if pj.exists() else {}
        vid = vid or data.get("video_id")
        if vid in pub:
            rows.append((vid, pack, group, pages, chapters or [list(c) for c in data.get("chapters") or []]))
    ids = [r[0] for r in rows]
    twice = sorted({i for i in ids if ids.count(i) > 1})
    if twice:
        sys.exit("סרטונים שמופיעים פעמיים ב-V (להשאיר שורה אחת): " + " ".join(twice))
    missing = pub - {r[0] for r in rows}
    if missing:
        sys.exit("סרטונים ציבוריים בלי שיוך לדף (להוסיף ל-V): " + " ".join(sorted(missing)))
    urls = [f"https://www.youtube.com/watch?v={r[0]}" for r in rows]
    out = ytdlp("--skip-download", "--ignore-errors", "--print", "%(.{id,upload_date,duration,title,description,width,height})j", *urls)
    meta = {m["id"]: m for m in map(json.loads, filter(str.strip, out.splitlines()))}
    old = {v["id"]: v for v in json.loads(OUT.read_text(encoding="utf-8"))} if OUT.exists() else {}
    res = []
    for vid, pack, group, pages, chapters in rows:
        m = meta.get(vid)
        if not m:
            if vid in old:
                res.append(old[vid])
                continue
            m = pack_meta(vid, pack)
            if not m:
                sys.exit(f"אין נתונים על {vid}, לא כותבים כלום")
            print("אזהרה: יוטיוב לא נתן לקרוא, הנתונים מהחבילה", vid, pack)
        d = m["upload_date"]
        chapters = [c for c in chapters if c[0] < m["duration"]]
        item = {"id": vid, "group": group, "pages": pages, "title": m["title"], "description": describe(m, "kurs" if pack.startswith("kurs-") else "", chapters),
                "duration": int(m["duration"]), "upload": f"{d[:4]}-{d[4:6]}-{d[6:]}", "short": m["height"] > m["width"], "chapters": chapters}
        n = re.fullmatch(r"kurs-shiur-(\d+)", pack)
        if n:
            item["lesson"] = int(n[1])
        if pack != "kurs-rezef" and vid not in NO_TRANSCRIPT:  # הרצף חוזר מילה במילה על השיעורים עצמם
            item["transcript"] = transcript(captions(vid, pack), chapters)
            if not item["transcript"]:
                print("אזהרה: אין תמלול", vid, pack)
        res.append(item)
    OUT.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"נכתבו {len(res)} סרטונים מתוך {len(pub)} ציבוריים")


if __name__ == "__main__":
    main()
