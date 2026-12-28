#!/usr/bin/env python3
"""נעילת דפים מתורגמים שעברו הגהה (25.12.2026).

דף "מאושר" נרשם ב-tools/hagaha/certified/<נתיב המקור>.json. מה שנעול הוא מה שהקורא רואה:
הטקסט, כותרת, תיאור, alt/placeholder ו-FAQ. שינוי עיצוב, class או תבנית לא נוגע בנעילה.
קובצי .js/.json (מחרוזות ממשק) ננעלים כקובץ שלם.

  python tools/hagaha_lock.py check                 CI: נכשל אם דף מאושר השתנה או נמחק
  python tools/hagaha_lock.py certify <קובץ> ...    רק אחרי שהגהה (kelim-hagaha) עברה
  python tools/hagaha_lock.py stale                 דפים שהמקור העברי שלהם השתנה מאז האישור
  python tools/hagaha_lock.py list
שינוי מכוון בדף מאושר: מגיהים את מה שהשתנה, certify באותו PR, ותווית hagaha על ה-PR.
"""
import datetime
import hashlib
import json
import pathlib
import re
import sys
import unicodedata
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
REG = ROOT / "tools" / "hagaha" / "certified"
META = re.compile(r"\s*<!--meta\s*(\{.*?\})\s*-->", re.S)
ATTRS = ("alt", "title", "placeholder", "aria-label", "value")


class Visible(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style"):
            self.skip += 1
        self.out += [a[k] for k in ATTRS if a.get(k) and not (k == "value" and tag not in ("input", "button"))]

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


def fingerprint(path):
    raw = path.read_text(encoding="utf-8")
    if path.suffix != ".html":
        text = raw
    else:
        m = META.match(raw)
        meta = json.loads(m.group(1)) if m else {}
        p = Visible()
        p.feed(raw[m.end():] if m else raw)
        parts = [meta.get(k, "") for k in ("title", "description", "og_title")] + p.out
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', meta.get("head", ""), re.S):
            parts.append(json.dumps(json.loads(block), ensure_ascii=False, sort_keys=True))
        text = " ".join(parts)
    text = unicodedata.normalize("NFC", text)
    return hashlib.sha256(" ".join(text.split()).encode("utf-8")).hexdigest()[:20]


def hebrew_of(rel):
    parts = rel.split("/")
    for lang in ("en", "fr", "ru", "es", "pt"):
        if rel.startswith("src/pages/") and lang in parts:
            parts.remove(lang)
            p = ROOT / "/".join(parts)
            return p if p.is_file() else None
    return None


def records():
    for f in sorted(REG.rglob("*.json")):
        rel = f.relative_to(REG).as_posix()[:-len(".json")]
        yield rel, json.loads(f.read_text(encoding="utf-8"))


def main(argv):
    cmd = argv[0] if argv else "check"
    if cmd == "certify":
        for arg in argv[1:]:
            path = (ROOT / arg).resolve()
            rel = path.relative_to(ROOT).as_posix()
            rec = {"hash": fingerprint(path), "date": datetime.date.today().isoformat()}
            he = hebrew_of(rel)
            if he:
                rec["he_hash"] = fingerprint(he)
            out = REG / (rel + ".json")
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(json.dumps(rec) + "\n", encoding="utf-8", newline="\n")
        print(f"certified {len(argv) - 1}")
        return 0
    all_ = list(records())
    if cmd == "list":
        print("\n".join(rel for rel, _ in all_))
        print(f"total {len(all_)}")
    elif cmd == "stale":
        for rel, rec in all_:
            he = hebrew_of(rel)
            if he and rec.get("he_hash") and fingerprint(he) != rec["he_hash"]:
                print(rel)
    elif cmd == "check":
        bad = [rel for rel, rec in all_ if not (ROOT / rel).is_file() or fingerprint(ROOT / rel) != rec["hash"]]
        for rel in bad:
            print(f"LOCKED page changed: {rel}")
        if bad:
            print("These pages passed proofreading and are locked. Restore their text, or (on purpose only) "
                  "proofread the change with the kelim-hagaha skill, run `python tools/hagaha_lock.py certify <file>` "
                  "in the same PR and add the label hagaha.")
        print(f"{len(all_) - len(bad)}/{len(all_)} locked pages unchanged")
        return 1 if bad else 0
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
