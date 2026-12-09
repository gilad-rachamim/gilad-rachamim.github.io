#!/usr/bin/env python3
"""שער לסיפור ילדים לפני השינה: אורך, שדות חובה, מקורות, מילים מפחידות, כתיבת שם ה'.

שימוש: python -I -X utf8 tools/sipur_gate.py [קובץ.json ...]   (ברירת מחדל: כל data/sipurim)
יציאה 1 = יש סיפור שנכשל.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "sipurim"
MIDOT = {"אמונה וביטחון", "הכרת הטוב", "כיבוד הורים", "אחווה וויתור", "אמת", "חסד", "סבלנות",
         "התגברות על כעס", "אחריות", "שמחה", "ענווה", "אהבת ארץ ישראל"}
# מילה שלמה, אפשר עם אות שימוש אחת לפניה
SCARY = ["מוות", "מת", "מתה", "מתו", "למות", "הרג", "הרגו", "להרוג", "רצח", "דם", "מלחמה", "חרב",
         "קבר", "קברו", "לוויה", "גווייה", "מפלצת", "שדים", "בלהות", "נחנק", "טבעו", "טובע", "נשרף",
         "אימה", "סכין", "רובה", "יריות"]
SCARY_RE = re.compile(r"(?<![א-ת])[והבלכמש]?(" + "|".join(SCARY) + r")(?![א-ת\"'])")
MARK_RE = re.compile(r"\s*\[(וואו|שקט|נהנון)\]")


def words(s):
    return len(re.findall(r"[א-ת0-9A-Za-z][א-ת0-9A-Za-z\"'\-]*", MARK_RE.sub("", s)))


def check(st, strict):
    bad = []
    for f in ("slug", "title", "text", "midot", "takeaway", "question", "goodnight"):
        if not st.get(f):
            bad.append("חסר שדה " + f)
    body = " ".join(st.get("text", []))
    full = " ".join([body, st.get("takeaway", ""), st.get("question", ""), st.get("goodnight", "")])
    if not re.fullmatch(r"[a-z0-9-]+", st.get("slug", "")):
        bad.append("slug לא תקין")
    if st.get("midot") and (not set(st["midot"]) <= MIDOT or len(st["midot"]) > 2):
        bad.append("מידה לא מהרשימה או יותר משתיים: %s" % st["midot"])
    if st.get("question") and not st["question"].rstrip().endswith("?"):
        bad.append("השאלה לא נגמרת בסימן שאלה")
    if "יהוה" in full:
        bad.append("שם ה' כתוב במלואו")
    if re.search(r"(?<![א-ת])[ולמבש]?השם(?![א-ת])", full):
        bad.append("בטקסט הגלוי כותבים ה' ולא 'השם'")
    if strict:
        n = words(full)
        if not 220 <= n <= 380:
            bad.append("אורך %d מילים (צריך 220–380)" % n)
        if not st.get("sources"):
            bad.append("אין מקורות")
        if st.get("night") not in range(1, 8):
            bad.append("night לא בין 1 ל-7")
        hits = sorted({m.group(1) for m in SCARY_RE.finditer(full)})
        if hits:
            bad.append("מילים מפחידות: " + ", ".join(hits))
        long = [s for s in re.split(r"[.!?:]", MARK_RE.sub("", body)) if words(s) > 24]
        if long:
            bad.append("משפט ארוך מ-24 מילים: " + long[0].strip()[:60])
    return bad


def main(argv):
    files = [Path(a) for a in argv] or sorted(DATA.rglob("*.json"))
    fails, total, slugs = 0, 0, {}
    for f in files:
        data = json.loads(f.read_text(encoding="utf-8"))
        if not isinstance(data, list):
            continue
        strict = f.parent.name == "parasha"
        nights = []
        for st in data:
            if "text" not in st:
                continue
            total += 1
            bad = check(st, strict)
            if st.get("slug") in slugs:
                bad.append("slug כפול עם " + slugs[st["slug"]])
            slugs[st.get("slug")] = f.name
            nights.append(st.get("night"))
            if bad:
                fails += 1
                print("❌ %s / %s: %s" % (f.name, st.get("slug"), "; ".join(bad)))
        if strict and sorted(nights) != list(range(1, 8)):
            fails += 1
            print("❌ %s: צריך בדיוק לילות 1–7, יש %s" % (f.name, nights))
    print("%s %d סיפורים, %d כשלונות" % ("❌" if fails else "✅", total, fails))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
