#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""בדיקה: כל מקטע (data-s) בדפי סבב 500 זהה תו בתו למקור מספריא, וכל ציטוט (data-q) מופיע בו מילה במילה.
כללי התצוגה (טעמים, שם ה' בכינוי) נלקחים מ-tools/check_dapei_kria.py, שנכתב בנפרד מהמחולל.
כולל בדיקת מוטציה: אות אחת ששונתה חייבת להיתפס.  הרצה: python -X utf8 tools/check_kodesh500.py"""
import html, json, re, sys, unicodedata
from html.parser import HTMLParser
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SRC = json.loads((ROOT / "tools/data/kodesh500-source.json").read_text(encoding="utf-8"))
_k = (ROOT / "tools/check_dapei_kria.py").read_text(encoding="utf-8")
exec(_k[_k.index("def nfc("):_k.index("def check(")])
PAGES = ["al-hanisim", "tikun-haklali", "asher-yatzar", "hafrashat-challah", "sheva-brachot", "igeret-haramban", "kaddish", "havdala"]


def whole(k, i):
    t = SRC[k]["text"]
    return src_text(t if isinstance(t, str) else t[i], mam=k.startswith("ps_"))


def check(text, name, quiet=False):
    bad = n_s = n_q = 0
    for key, got in page_items(text):
        q = key.startswith("q:")
        k, i = key[2 if q else 0:].split(":")
        want = whole(k, int(i))
        n_s, n_q = n_s + (not q), n_q + q
        if (got not in want) if q else (got != want):
            if not quiet:
                d = next((j for j in range(min(len(got), len(want))) if got[j] != want[j]), 0)
                print("לא זהה למקור:", name, key, "\n  מקור:", want[max(0, d - 30):d + 40], "\n  דף:  ", got[max(0, d - 30):d + 40])
            bad += 1
    for full in re.findall(r"יְהֹוָה|יְהוָה|יהוה|יְיָ|אֱלֹהִים|אֱלֹהֵינוּ", re.sub(r"<!--meta.*?-->", "", text, flags=re.S)):
        print("שם ה' מלא בדף:", name, full); bad += 1
    return bad, n_s, n_q


ok = True
for name in PAGES:
    t = (ROOT / "src/pages/kodesh" / name / "index.html").read_text(encoding="utf-8")
    bad, n_s, n_q = check(t, name)
    m = re.search(r'data-s="[^"]+">\s*<p>([^<]{20})', t)
    pos = m.start(1) + 10
    caught = check(t[:pos] + ("ש" if t[pos] != "ש" else "ס") + t[pos + 1:], name, quiet=True)[0] > 0
    print(f"{name}: {n_s} מקטעים, {n_q} ציטוטים, {bad} הבדלים, מוטציה {'נתפסה' if caught else 'לא נתפסה'}")
    ok = ok and not bad and caught and n_s > 0
sys.exit(0 if ok else 1)
