#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""מוריד מספריא את הטקסטים של /kodesh/parashat-haman/ ו-/kodesh/perek-shira/, בדיוק כפי שהם.
(פיטום הקטורת נלקח מ-tools/data/tefilot-source.json שכבר קיים.)
נשמר ב-tools/data/segulot-source.json. tools/make_segulot.py בונה מזה את הדפים.
הרצה (רק לרענון מהמקור): python -X utf8 tools/fetch_segulot.py
"""
import json
import pathlib
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
DEST = pathlib.Path(__file__).resolve().parent / "data" / "segulot-source.json"


def get(ref, version="hebrew"):
    u = ("https://www.sefaria.org/api/v3/texts/" + urllib.parse.quote(ref)
         + "?version=" + urllib.parse.quote(version, safe="|"))
    for i in range(4):
        try:
            j = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=45))
            v = j["versions"][0]
            time.sleep(.7)
            return {"ref": ref, "versionTitle": v.get("versionTitle"), "license": v.get("license"), "text": v["text"]}
        except Exception as e:  # noqa: BLE001
            print("retry", i, ref, e)
            time.sleep(3)
    raise SystemExit("נכשל: " + ref)


out = {
    "haman_mikra": get("Exodus 16:4-36"),
    "haman_targum": get("Onkelos Exodus 16:4-36", "hebrew|Targum Onkelos, vocalized according to the Yemenite Taj"),
    "haman_siddur": get("Siddur Sefard, Additional Prayers , Chapter of Manna"),
    "shira": [get(f"Perek Shirah {i}") for i in range(1, 7)],
    "shira_bakasha": get("Perek Shirah, Concluding Prayer"),
}
DEST.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("ok", len(out["haman_mikra"]["text"]), len(out["haman_targum"]["text"]),
      out["haman_targum"]["versionTitle"], [len(x["text"]) for x in out["shira"]])
