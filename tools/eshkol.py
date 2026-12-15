"""אשכולות נושא (קידום בגוגל, מנה 7, 8.12.2026): PDF · תמלול והקראה · קריוקי.

עמודי התווך הם דפים קיימים: /kelim/machshev/kelei-pdf/, /kelim/tamlul/, /kelim/tochen/hakraa/, /kelim/shir/karaoke/.
כאן רק משלימים את הקישורים שהיו חסרים: משפט קצר ושונה לכל דף, מתחת לכלי (לפני <!--seo-txt-->).
דפי השירים והזמרים (/kelim/shir/karaoke/shirim/ ו-/zamar/) במדידה עד 5.1.2027 – לא להוסיף אותם לכאן.
"""
import re

P, T, H, K = "/kelim/machshev/", "/kelim/tamlul/", "/kelim/tochen/hakraa/", "/kelim/shir/"

TEXT = {
    # PDF וקבצים
    P + "pdf/": f"הקובץ עדיין כבד כי הוא מורכב מכמה מסמכים? <a href=\"{P}ichud-pdf/\">איחוד קבצי PDF</a> מחבר אותם לאחד, "
                f"ובדף <a href=\"{P}kelei-pdf/\">כלי PDF בעברית</a> נמצאים גם חתימה, עריכה והמרה.",
    P + "ichud-pdf/": f"צריך את אחד הקבצים בצורה אחרת? אפשר <a href=\"{P}pdf-word/\">להמיר PDF לוורד</a> כדי לתקן טקסט, "
                      f"או <a href=\"{P}pdf-jpg/\">להפוך את הדפים לתמונות</a>.",
    P + "word-pdf/": f"אחרי ההמרה אפשר <a href=\"{P}pitzul-pdf/\">להוציא רק חלק מהדפים</a>. "
                     f"כל שאר הפעולות על הקובץ מרוכזות בדף <a href=\"{P}kelei-pdf/\">כלי PDF</a>.",
    # תמלול והקראה
    T: f"צריך את הכיוון ההפוך, מטקסט לקול? <a href=\"{H}\">הקראת טקסט בעברית</a> הופכת את התמלול, או כל קובץ, להאזנה.",
    T + "shiur/": f"אחרי שהשיעור מוקלד אפשר להכין ממנו <a href=\"{H}sfarim-muklatim/\">ספר מוקלט</a> ולחזור עליו בדרך.",
    T + "sicha/": f"הקלטה ארוכה של לימוד ולא של שיחה? יש דף ל<a href=\"{T}shiur/\">תמלול שיעורים והרצאות</a>.",
    T + "sirton/": f"ההקלטה היא ראיון או פגישה? ראו <a href=\"{T}sicha/\">תמלול שיחה מוקלטת</a>. "
                   f"ולסרטון בלי קול של קריין אפשר להוסיף <a href=\"{H}kraynut/\">קריינות AI בעברית</a>.",
    H: f"יש לכם הקלטה ורוצים אותה כתובה? <a href=\"{T}\">תמלול הקלטות בעברית</a> עושה את הדרך ההפוכה, מקול לטקסט.",
    H + "makri-tekstim/": f"רוצים שההקראה תישמע כמו שידור? נסו <a href=\"{H}kraynut/\">קריינות בקול קריין או קריינית</a>.",
    H + "pdf/": f"צריך קול מוקפד יותר לפרסום? <a href=\"{H}kraynut/\">קריינות AI</a> מתאימה לזה. "
                f"ושיעור שכבר מוקלט אפשר להפוך לדפים עם <a href=\"{T}shiur/\">תמלול שיעורים</a>.",
    H + "tekst-ledibur/": f"הטקסט ארוך, חוברת או ספר שלם? כך מכינים <a href=\"{H}sfarim-muklatim/\">ספרים מוקלטים</a> מכל קובץ.",
    # קריוקי
    K + "karaoke/": f"מנגנים בזמן ששרים? יש <a href=\"{K}akordim/\">אקורדים לשירים</a>. אפשר גם <a href=\"{K}haklata/\">להקליט את עצמכם שרים</a>, "
                    f"ולאורחים להדפיס <a href=\"/kelim/tochen/shiron/\">שירון עם המילים</a>.",
    K + "karaoke/erev/": f"מישהו בחבורה מנגן? ה<a href=\"{K}akordim/\">אקורדים לשירים</a> יעזרו לו, "
                         f"ואת הביצוע הכי טוב של הערב כדאי <a href=\"{K}haklata/\">להקליט</a>.",
    K + "karaoke/chadashim/": f"לשיר חדש שעוד לא מכירים בעל פה אפשר להכין <a href=\"/kelim/tochen/shiron/\">שירון להדפסה</a>, "
                              f"ולנגנים יש <a href=\"{K}akordim/\">אקורדים</a>.",
    K + "haklata/": f"לפני ההקלטה כדאי לבדוק את <a href=\"{K}akordim/\">האקורדים של השיר</a>. "
                    f"לזמרים נוספים אפשר להדפיס <a href=\"/kelim/tochen/shiron/\">שירון</a>.",
    K + "mp4-mp3/": f"רוצים לשיר על השיר ולא רק להאזין? בדף <a href=\"{K}karaoke/\">קריוקי בחינם</a> מקבלים אותו עם המילים.",
    "/kelim/tochen/shiron/": f"שרים עם ליווי? <a href=\"{K}karaoke/\">קריוקי בעברית בחינם</a> להקרנה על המסך, "
                             f"ו<a href=\"{K}akordim/\">אקורדים לשירים</a> למי שמלווה בגיטרה.",
}


def apply(url_path, content):
    txt = TEXT.get(url_path)
    if not txt:
        return content
    block = f'<section class="k-sec no-al"><p>{txt}</p></section>\n'
    m = re.search(r"<!--seo-txt-->|<section[^>]*\bseo-txt\b", content)
    return content[:m.start()] + block + content[m.start():] if m else content + block
