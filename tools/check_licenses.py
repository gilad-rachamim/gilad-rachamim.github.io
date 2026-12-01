#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""בדיקת רישיונות בדפי הקודש:
1. כל מקטע בקובצי tools/data/*source*.json שרישיונו אינו PD/CC0/CC-BY/CC-BY-SA חייב להופיע ב-LICENSES-kodesh.md כ"מאושר" או "לא בשימוש".
2. אף דף ב-src/pages/kodesh לא כותב "(נחלת הכלל)" ליד שם מהדורה שאין לה רישיון Public Domain בקובצי המקור.
3. דף שמשתמש במפתח (data-s / data-q) של מקטע CC-BY-NC חייב לשאת קרדיט CC-BY-NC.
בסוף: בדיקת מוטציה (שינוי רישיון בזיכרון חייב להיתפס).
הרצה: python -X utf8 tools/check_licenses.py"""
import copy
import glob
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OK = {"Public Domain", "CC0", "CC-BY", "CC-BY-SA"}
# שם המהדורה בעברית כפי שמופיע בקרדיט -> שם באנגלית בקובצי המקור
NAMES = {'סידור ספרד, "תורת אמת"': "Torat Emet 357", 'סידור אשכנז, מהדורת "דעת"': "Daat Siddur Ashkenaz",
         "סידור עדות המזרח, מהדורת שלייסבו": "Shaliehsaboo Edition", 'סידור "מצודה", 1981': "The Metsudah siddur, 1981",
         "שולחן ערוך, מהדורת למברג 1893": "Maginei Eretz: Shulchan Aruch Orach Chaim, Lemberg, 1893",
         "שולחן ערוך, דפוס למברג 1893": "Maginei Eretz: Shulchan Aruch Orach Chaim, Lemberg, 1893",
         "מקרא על פי המסורה": "Miqra according to the Masorah"}


def nodes(sources):
    out = []

    def walk(o, key, fn):
        if isinstance(o, dict):
            if "license" in o and "versionTitle" in o:
                out.append((fn, key, (o["versionTitle"] or "").strip(), (o["license"] or "").strip()))
            for k, v in o.items():
                walk(v, key or str(k), fn)
        elif isinstance(o, list):
            for v in o:
                walk(v, key, fn)
    for fn, d in sources.items():
        walk(d, None, fn)
    return out


def approved(md):
    ok = set()
    for line in md.splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if line.startswith("| ") and len(c) >= 7 and c[-1] in ("מאושר", "לא בשימוש"):
            ok.add((c[1], c[2]))
    return ok


def check(sources, md, pages, quiet=False):
    bad = []
    ok = approved(md)
    ns = nodes(sources)
    lic_of = {}
    for _, _, vt, lic in ns:
        lic_of.setdefault(vt, set()).add(lic)
        if lic not in OK and (vt, lic) not in ok:
            bad.append(f"מקטע חריג בלי אישור ב-LICENSES-kodesh.md: {vt} ({lic})")
    nc_keys = {key for _, key, _, lic in ns if lic == "CC-BY-NC"}
    for name, text in pages.items():
        t = re.sub(r"<[^>]+>", "", text)
        for he, en in NAMES.items():
            for m in re.finditer(re.escape(he) + r"\s*\(([^)]*)\)", t):
                if "נחלת הכלל" in m.group(1) and "Public Domain" not in lic_of.get(en, set()):
                    bad.append(f"{name}: '{he}' מסומן נחלת הכלל אבל הרישיון בקובץ המקור: {sorted(lic_of.get(en, set()))}")
        used = set(re.findall(r'data-[sq]="([a-z_0-9]+):', text))
        for key in used & nc_keys:
            if "CC-BY-NC" not in t:
                bad.append(f"{name}: משתמש ב-{key} (CC-BY-NC) בלי קרדיט CC-BY-NC")
    if not quiet:
        for b in bad:
            print("✗", b)
    return bad


def load():
    sources = {Path(f).name: json.loads(Path(f).read_text(encoding="utf-8")) for f in glob.glob(str(ROOT / "tools/data/*source*.json"))}
    md = (ROOT / "tools/data/LICENSES-kodesh.md").read_text(encoding="utf-8")
    pages = {str(p.relative_to(ROOT / "src/pages/kodesh")): p.read_text(encoding="utf-8")
             for p in (ROOT / "src/pages/kodesh").rglob("index.html") if not re.search(r"/(en|ru)/index\.html$", p.as_posix())}
    return sources, md, pages


def flip(o, title, lic):
    if isinstance(o, dict):
        if (o.get("versionTitle") or "").strip() == title:
            o["license"] = lic
        for v in o.values():
            flip(v, title, lic)
    elif isinstance(o, list):
        for v in o:
            flip(v, title, lic)


if __name__ == "__main__":
    sources, md, pages = load()
    bad = check(sources, md, pages)
    print(f"{len(pages)} דפים, {len(nodes(sources))} צמתים: {len(bad)} כשלים")
    m1 = copy.deepcopy(sources)  # מקטע חריג חדש בלי אישור
    flip(m1, "Daat Siddur Ashkenaz", "CC-BY-NC")
    c1 = check(m1, md, pages, quiet=True)
    m2 = copy.deepcopy(sources)  # דף שכותב "נחלת הכלל" ליד גרסה שאינה PD
    flip(m2, "Torat Emet 357", "CC-BY-NC")
    pg = dict(pages)
    pg["mutation"] = 'סידור ספרד, "תורת אמת" (נחלת הכלל)'
    c2 = check(m2, md, pg, quiet=True)
    print("מוטציה 1 (מקטע חריג חדש):", "נתפסה" if c1 else "לא נתפסה", "| מוטציה 2 (נחלת הכלל שגויה):", "נתפסה" if c2 else "לא נתפסה")
    sys.exit(0 if not bad and c1 and c2 else 1)
