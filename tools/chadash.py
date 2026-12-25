"""שורת "חדש" עם "לראות דוגמה" בראש הדפים ששודרגו (26.12.2026). הוספה בזמן בנייה בלבד.

הסקריפט: assets/hk-chadash.js. שורה: (מה חדש, {demo: כפתור דוגמה קיים, to: יעד, fill: מילוי, ex: דוגמה כתובה}).
"""
import html as _h

PAGES = {
    "/kelim/tamlul/": ('"מה סוכם": תאריכים וסכומים ישר ליומן', {"demo": "#sk-demo", "to": "#sk-out"}),
    "/kodesh/tehillim/": ("תעודת סיום לשיתוף ולהדפסה", {"ex": "תעודת סיום|סיום תהילים לעילוי נשמת פלוני בן פלונית|ספר התהילים הושלם: 150 פרקים נקראו.|בהשתתפות: דוד, רחל, משה|תזכו למצוות!|התעודה מופיעה בדף הסיום כשפותחים סיום בקישור."}),
    "/kelim/machshev/chatima/": ('"הפרטים שלי": שם ות״ז בלחיצה על הקו', {"demo": "#pr-demo", "to": "#pr"}),
    "/kodesh/shabat/": ("לוח לאחור: מתי להתחיל כל דבר לפני שבת", {"to": "#sl"}),
    "/kodesh/luach-ivri/": ("ימי הולדת ואזכרות לפי התאריך העברי", {"demo": "#fam-example", "to": "#li-fam"}),
    "/kelim/shir/ulpan/": ('"הטון שלי": המוזיקה בגובה הקול שלכם', {"demo": "#ul-ton-demo", "to": "#ul-ton"}),
    "/limudim/kahoot/": ("מדביקים שאלות ומקבלים קובץ Kahoot", {"demo": "#kh-paste-demo", "to": "#kh-paste"}),
    "/kelim/herayon/": ("באיזה שבוע תהיי בכל חג", {"demo": "#hr-ch-ex", "to": "#hr-ch-out"}),
    "/kelim/briut/kaloriot/": ("תקציב קלוריות שבועי, גם לשבת", {"to": "#ks-res"}),
    "/kelim/cheshbon/shaar/dolar-leshekel/": ("כמה עמלה גבו ממכם בהמרה", {"demo": "#am-ex", "to": "#am-form"}),
    "/kelim/machshev/mi-mitkasher/": ("בודקים כמה מספרים יחד", {"fill": "#mr-in", "text": "050-0000000\n02-000-0000\n1-900-000-000", "demo": "#mr-go", "to": "#mr-in"}),
    "/kelim/kehila/kvutzot-whatsapp/": ("בודקים הזמנה לקבוצה לפני שמצטרפים", {"demo": "#hb-demo", "to": "#bodek"}),
    "/kelim/machshev/fax/": ('"אישור שליחה שלי": מה שלחתם, לאן ומתי', {"ex": "אישור שליחה שלי|אל: ביטוח לאומי, סניף ירושלים|נושא: צירוף מסמכים|דרך שליחה: אתר רשמי|אסמכתא: 123456|רישום אישי, לא אישור קבלה.|רושמים אותו בדף, מתחת לשליחה."}),
    "/kelim/machshev/chadashot/": ('"מה פספסתי?": הסיכומים מאז הביקור האחרון', {"ex": "מה פספסתי? 3 סיכומים מאז הביקור האחרון – לוחצים וקוראים.|מופיע כאן בדף החל מהביקור השני."}),
    "/kelim/shir/milim/": ("מפת השיר: חרוזים והברות בצבעים", {"ex": "[בית 1]|השמש שוקעת מעל ההר  (10 הבר', חרוז א)|ואני עוד מחכה שתחזור מחר  (11 הבר', חרוז א)|המפה מופיעה בשלב הכתיבה, מתחת לשורות."}),
}


def apply(url_path, html):
    if url_path not in PAGES:
        return html
    what, o = PAGES[url_path]
    attrs = "".join(f' data-{k}="{_h.escape(v).replace(chr(10), "&#10;")}"' for k, v in o.items() if k != "ex")
    ex = ""
    if "ex" in o:
        rows = "".join(f"<p>{_h.escape(x, quote=False)}</p>" for x in o["ex"].split("|"))
        ex = f'<div class="hk-new-ex" id="hk-new-ex" hidden><p><small>דוגמה</small></p>{rows}</div>'
        attrs += ' aria-expanded="false" aria-controls="hk-new-ex"'
    bar = (f'\n<div class="hk-new no-print"><p><b>חדש:</b> {_h.escape(what, quote=False)}</p>'
           f'<button type="button"{attrs}>לראות דוגמה</button></div>{ex}')
    a = html.index('<main id="main">')
    i = html.find("</h1>", a)
    if i < 0:
        raise SystemExit(f"{url_path}: דף משודרג בלי h1")
    i += len("</h1>")
    html = html[:i] + bar + html[i:]
    return html.replace("</head>", '<link rel="stylesheet" href="/assets/hk-chadash.css"><script src="/assets/hk-chadash.js" defer></script></head>', 1)
