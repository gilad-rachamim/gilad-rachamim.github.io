#!/usr/bin/env python3
"""בדיקת גיוון לסיפורי הפרשה: שכל סיפור יהיה שונה באמת מאחיו, באותו שבוע ובשבועות שלפניו.

שימוש: python -I -X utf8 tools/sipur_variety.py [תיקייה]   (ברירת מחדל: data/sipurim/parasha)
יציאה 1 = יש בעיה.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORDER = ["miketz", "vayigash", "vayechi", "shemot", "vaera", "bo", "beshalach", "yitro", "mishpatim",
         "terumah", "tetzaveh", "ki-tisa", "vayakhel", "pekudei"]
FORMS = {"שאלה של ילד", "חפץ אחד", "רגע אחד לאט", "דמות צדדית", "חידה", "פזמון חוזר", "מהיום אל אז",
         "שני חלונות", "אילו עמדת שם", "ספירה", "ויכוח ליד השולחן"}
GOLDEN = {"al-tira-ani-itcha"}  # נשאר מילה במילה (החלטה סגורה)
PREACH = ["תחשבו", "זה אומר ש", "איזה דבר מיוחד", "כך מכבדים", "כך אוהבים", "מכאן לומדים", "וזה מלמד"]
MARK = re.compile(r"\[(וואו|שקט|נהנון)\]")


def clean(s):
    return re.findall(r"[א-ת]+(?:['\"][א-ת]*)?", MARK.sub(" ", s))


def grams(st):
    w = clean(" ".join(st["text"]))
    return {tuple(w[i:i + 3]) for i in range(len(w) - 2)}


def main(argv):
    base = Path(argv[0]) if argv else ROOT / "data" / "sipurim" / "parasha"
    weeks = [(k, json.loads((base / (k + ".json")).read_text(encoding="utf-8")))
             for k in ORDER if (base / (k + ".json")).exists()]
    bad, seen_open, seen_end, seen_take = [], {}, {}, {}
    history = []
    for wi, (key, stories) in enumerate(weeks):
        forms, objs, midot = {}, {}, {}
        for st in sorted(stories, key=lambda s: s["night"]):
            who = "%s/%s" % (key, st["slug"])
            for f in ("form", "opening_type", "ending_type", "object", "hero"):
                if not st.get(f):
                    bad.append("%s: חסר שדה %s" % (who, f))
            form = st.get("form")
            if form and form not in FORMS:
                bad.append("%s: צורה לא מהרשימה: %s" % (who, form))
            if form in forms:
                bad.append("%s: אותה צורה כמו %s באותו שבוע" % (who, forms[form]))
            forms[form] = st["slug"]
            if st.get("object") in objs:
                bad.append("%s: אותו חפץ כמו %s באותו שבוע" % (who, objs[st["object"]]))
            objs[st.get("object")] = st["slug"]
            for m in st.get("midot", []):
                midot[m] = midot.get(m, 0) + 1
            first = tuple(clean(" ".join(st["text"]))[:3])
            recent = {k: v for k, v in seen_open.items() if wi - v[1] < 4}
            if first in recent:
                bad.append("%s: פתיחה זהה ל-%s" % (who, recent[first][0]))
            seen_open[first] = (who, wi)
            for store, field in ((seen_end, "goodnight"), (seen_take, "takeaway")):
                v = " ".join(clean(st.get(field, "")))
                if v in store:
                    bad.append("%s: %s זהה ל-%s" % (who, field, store[v]))
                store[v] = who
            if st["slug"] not in GOLDEN:
                body = MARK.sub("", " ".join(st["text"]))
                hits = [p for p in PREACH if p in body]
                if hits:
                    bad.append("%s: הטפה בתוך הסיפור: %s" % (who, ", ".join(hits)))
            g = grams(st)
            for other, og, owi in history:
                if wi - owi < 4 and g and og:
                    sim = len(g & og) / min(len(g), len(og))
                    if sim > 0.08:
                        bad.append("%s: דומה מדי ל-%s (%d%%)" % (who, other, sim * 100))
            history.append((who, g, wi))
        first_names = {}
        for st in stories:
            w = clean(st["text"][0])[:1]
            first_names[tuple(w)] = first_names.get(tuple(w), 0) + 1
        for w, n in first_names.items():
            if n > 2:
                bad.append("%s: %d סיפורים נפתחים במילה %s" % (key, n, " ".join(w)))
        for m, n in midot.items():
            if n > 3:
                bad.append("%s: המידה %s מופיעה %d פעמים בשבוע" % (key, m, n))
    for b in bad:
        print("✗", b)
    print("%s %d שבועות, %d בעיות גיוון" % ("❌" if bad else "✅", len(weeks), len(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
