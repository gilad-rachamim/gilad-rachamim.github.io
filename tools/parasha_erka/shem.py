"""שם ה' בכל דבר שמוצג, מודפס או נשלח: "יי" בנוסחים, פסוקים, תפילות וברכות; בלשון יומיומית ("בעזרת ה'") נשאר ה' (גילעד, 21.12.2026)."""
import re

M = "[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u034f\u200d]*"   # ניקוד וטעמים, בלי מקף
HAVAYA = re.compile(f"י{M}ה{M}ו{M}ה{M}")
KINUY = re.compile(
    "(?<![א-ת\u0591-\u05c7])(?<![א-ת][׳״'\"])"            # לא סוף מילה / ראשי תיבות (פיג׳מה, תנצב"ה)
    f"((?:[והבלמשכד]{M}){{0,3}})ה{M}([׳'])(?![א-ת])")
# "ה׳" שהוא מספר או אות: "ב׳, ה׳", "ד׳–ה׳", "מ״ה, ה׳", "פרק ה׳", "ה׳ באייר"
NUMERAL = re.compile(
    r"(?:(?:[׳']|״[א-ת])(?:, ?| ?[–-] ?)|(?<![א-ת])[א-ד][׳'] )$|"
    r"(?<![א-ת])(?:ו|ב|ל|מ|ש)?(?:פרק|פרקים|פסוק|פסוקים|דף|יום|ימי|ליל|סימן|סעיף|אות|האות|הלכה|משנה|כיתה|כיתות|בכיתה|שכבה|שכבת|קומה|כרך|חלק|שער|שלב|דרגה|מזמור|אדר)[ \u00a0־]$")
AFTER_NUM = re.compile(
    r" ?(?:ב|ל|מ)?(?:תשרי|חשוון|חשון|מרחשון|כסלו|כסליו|טבת|שבט|אדר|ניסן|אייר|סיוון|סיון|תמוז|מנחם אב|אלול)(?![א-ת])|"
    r" ?[–-] ?[ו-ט][׳']|"
    r", ?(?:(?!ה[׳'])[א-ת][׳']|[א-ת]{1,2}[״\"][א-ת])")   # "דברים ה׳, י״ד" (אבל "ה׳, ה׳ אל רחום" הוא השם)


# רשימת ימים/אותיות: ד׳ ממש לפני או ו׳ ממש אחרי, בלי מילים בעברית ביניהם
# "במדבר ה׳, ה׳–י׳": מספר פרק אחרי שם ספר (רק כשאחריו פסיק; "ויקרא ה׳ אל משה" הוא השם)
BOOK = re.compile(r"(?<![א-ת])(?:בראשית|שמות|ויקרא|במדבר|דברים) $")
RANGE_END = re.compile(r"[׳'], ?[א-ת]{1,2} ?[–-] ?$")                  # "א׳, א – ה׳, כו"
LIST_BEFORE = re.compile(r"(?<![א-ת])ד[׳'](?![א-ת])[^א-ת]{0,80}$")
LIST_AFTER = re.compile(r"[^א-ת]{0,80}(?<![א-ת])ו[׳'](?![א-ת])")


NIQQUD = re.compile("[\u05b0-\u05bb]")
EVERYDAY = re.compile(r"(?:בעזרת|בע[\"״]ה|ברוך|אם ירצה|ירצה) $")


def _nusach(s, a, b):
    """האם ה' הזה עומד בתוך נוסח: טקסט מנוקד, נוסח ברכה, או ציטוט במירכאות עבריות."""
    around = s[max(0, a - 25):a] + s[b:b + 25]
    if len(NIQQUD.findall(around)) >= 4:
        return True
    if re.search(r"אתה $", s[max(0, a - 6):a]) or re.match(r" (?:אלהינו|אלוקינו|אלקינו|אלוהינו|אלהיך|אלקיך|צבאות)", s[b:b + 12]):
        return True
    if EVERYDAY.search(s[max(0, a - 10):a]):
        return False
    back = s[max(0, a - 160):a]
    return back.rfind("“") > back.rfind("”")


def _sub(code, strict):
    def f(m):
        s, a, b = m.string, m.start(), m.end()
        if strict and not _nusach(s, a, b):
            return m.group(0)
        if not m.group(1) and (NUMERAL.search(s[max(0, a - 20):a]) or AFTER_NUM.match(s, b)
                               or s.startswith(",", b) and BOOK.search(s[max(0, a - 10):a]) or RANGE_END.search(s[max(0, a - 20):a]) or LIST_BEFORE.search(s[max(0, a - 90):a]) or LIST_AFTER.match(s, b)):
            return m.group(0)
        if m.group(2) == "'":
            before = s[a - 1] if a else ""
            if before == "'":                       # מילה במירכאות: 'ה', 'מה'
                return m.group(0)
            if code:                                # בקוד ' יכול לסגור מחרוזת: מחליפים רק כשברור שזה טקסט
                nxt = s[b:b + 2]
                if not (re.match(r" [א-ת]", nxt) or (m.group(1) in ("", "ל") and re.match(r"[.,;!?:<]", nxt))):
                    return m.group(0)
        return m.group(1) + "יי"
    return f


def shem(s, code=False):
    return KINUY.sub(_sub(code, True), HAVAYA.sub("יי", s))


def shem_all(s):
    """כל כינוי ל"יי" – רק להשוואת טקסט מול המקור, לא להדפסה."""
    return KINUY.sub(_sub(False, False), HAVAYA.sub("יי", s))


if __name__ == "__main__":
    for a, want in [("כי יְהֹוָה֙ אתו", "כי יי אתו"), ("בָּרוּךְ אַתָּה ה' אֱלֹקֵינוּ", "בָּרוּךְ אַתָּה יי אֱלֹקֵינוּ"),
                    ("שמע ישראל, ה׳ אלהינו ה׳ אחד", "שמע ישראל, יי אלהינו ה׳ אחד"), ("“כי ה׳ אתו”", "“כי יי אתו”"),
                    ("בעזרת ה' נתחיל", "בעזרת ה' נתחיל"), ("ה׳ מבטיח לבני ישראל", "ה׳ מבטיח לבני ישראל"),
                    ("תודה לה׳", "תודה לה׳"), ("ה׳ באייר", "ה׳ באייר")]:
        assert shem(a) == want, (a, shem(a))
    assert shem_all("ה׳ מבטיח") == "יי מבטיח"
    print("shem ok")
