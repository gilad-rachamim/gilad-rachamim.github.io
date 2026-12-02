#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""מוריד מספריא את המקורות של דפי "על הניסים", "תיקון הכללי", "אשר יצר" ו"הפרשת חלה", בדיוק כפי שהם.
נשמר ב-tools/data/kodesh500-source.json. בונה מזה tools/make_kodesh500.py, ובודק tools/check_kodesh500.py.
הרצה (רק כשרוצים לרענן): python -X utf8 tools/fetch_kodesh500.py
"""
import json
import pathlib
import re
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
DEST = pathlib.Path(__file__).resolve().parent / "data" / "kodesh500-source.json"

REFS = {
    "em_amida": "Siddur Edot HaMizrach, Weekday Shacharit, Amida",
    "sef_amida": "Siddur Sefard, Weekday Shacharit, Amidah",
    "ash_nisim_ch": "Siddur Ashkenaz, Shabbat, Minchah, Amidah, Thanksgiving, Al Hanisim for Chanukkah",
    "ash_nisim_pu": "Siddur Ashkenaz, Shabbat, Minchah, Amidah, Thanksgiving, Al Hanisim for Purim",
    "sa_682_1": "Shulchan Arukh, Orach Chayim 682:1",
    "sa_693_2": "Shulchan Arukh, Orach Chayim 693:2",
    "sa_695_3": "Shulchan Arukh, Orach Chayim 695:3",
    "tikun": "Tikkun HaKlali",
    "sichot_141": "Sichot HaRan 141",
    **{f"ps_{n}": f"Psalms {n}" for n in (16, 32, 41, 42, 59, 77, 90, 105, 137, 150)},
    "em_boker": "Siddur Edot HaMizrach, Preparatory Prayers, Morning Blessings",
    "ash_asher": "Siddur Ashkenaz, Weekday, Shacharit, Preparatory Prayers, Asher Yatzar",
    "sef_boker": "Siddur Sefard, Weekday Shacharit, Morning Blessings",
    "sa_6_1": "Shulchan Arukh, Orach Chayim 6:1",
    "sa_7": "Shulchan Arukh, Orach Chayim 7:1-4",
    "em_challah": "Siddur Edot HaMizrach, Assorted Blessings and Prayers, Separating Hallah",
    "sef_challah": "Siddur Sefard, Blessings, Separating Challah",
    "ph_11_5": "Peninei Halakhah, Kashrut 11:5",
    "ph_11_6": "Peninei Halakhah, Kashrut 11:6",
    "ph_11_7": "Peninei Halakhah, Kashrut 11:7",
    "ph_11_9": "Peninei Halakhah, Kashrut 11:9",
    "sh_em": "Siddur Edot HaMizrach, Assorted Blessings and Prayers, Sheva Berachot",
    "sh_sef": "Siddur Sefard, Various Blessings, Sheva Berachot",
    "sa_eh_62": "Shulchan Arukh, Even HaEzer 62",
    "ig_ramban": "Iggeret HaRamban",
    "kd_ash": "Siddur Ashkenaz, Kaddish, Mourner's Kaddish",
    "sa_yd_376": "Shulchan Arukh, Yoreh De'ah 376:4",
    "em_havdala": "Siddur Edot HaMizrach, Havdalah, Havdala",
    "hv_ash": "Siddur Ashkenaz, Shabbat, Havdalah",
    "hv_sef": "Siddur Sefard, Motzaei Shabbat , Havdala",
}


def get(u):
    for i in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=45))
        except Exception as e:
            print("retry", i, e)
            time.sleep(4)
    raise SystemExit("ספריא לא ענתה: " + u)


def flat(x):
    return [x] if isinstance(x, str) else sum((flat(y) for y in x), [])


out = json.loads(DEST.read_text(encoding="utf-8")) if DEST.exists() else {}
for key, ref in REFS.items():
    if key in out:
        continue
    ver = "hebrew"
    j = get("https://www.sefaria.org/api/v3/texts/" + urllib.parse.quote(ref) + "?version=" + ver)
    if not j.get("versions"):
        raise SystemExit("אין טקסט: " + ref)
    v = j["versions"][0]
    # תמונות מוטמעות (טבלאות) לא נשמרות בקובץ; המספרים שבטבלה נכתבים במחולל עם המקור
    text = [re.sub(r"<img[^>]*>", "[תמונה]", t) for t in flat(v["text"])]
    out[key] = {"ref": ref, "versionTitle": v.get("versionTitle"), "license": v.get("license"),
                "versionSource": v.get("versionSource"), "text": text}
    print(key, len(text), v.get("versionTitle"))
    DEST.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    time.sleep(.6)
print("ok", len(out))
