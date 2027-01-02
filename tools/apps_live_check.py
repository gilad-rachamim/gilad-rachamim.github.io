#!/usr/bin/env python3
"""בודק אילו אפליקציות כבר חיות ב-Google Play.

    python -X utf8 tools/apps_live_check.py            # רק מדווח
    python -X utf8 tools/apps_live_check.py --write    # מעדכן את apps_data.json

חי = קוד 200 וגם שם החבילה בגוף הדף. 404 = לא חי. כל דבר אחר = לא ידוע, לא משנים.
קודי יציאה: 0 אין שינוי, 10 יש שינוי, 2 תקלת רשת. עם --write גם הדפים נוצרים מחדש; נשאר רק PR.
"""
import datetime
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

DATA = Path(__file__).with_name("apps_data.json")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"
ADS = re.compile(r">\s*מכיל(?:ה)? (?:מודעות|פרסומות)\s*<")
IAP = re.compile(r">\s*רכישות (?:מתוך|בתוך) ה?(?:אפליקציה|משחק)\s*<|>\s*רכישות (?:המשחק|באפליקציה)\s*<")


def fetch(slug):
    """-> (True/False/None, body)"""
    url = f"https://play.google.com/store/apps/details?id=com.hakelim.{slug}&hl=iw&gl=IL"
    for _ in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=15) as r:
                body = r.read().decode("utf-8", "replace")
                if r.status == 200 and f"com.hakelim.{slug}" in body:
                    return True, body
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return False, ""
        except OSError:
            pass
    return None, ""


def dumps(apps):
    out = []
    for a in apps:
        out.append(json.dumps(a, ensure_ascii=False))
    return "[\n " + ",\n ".join(out) + "\n]\n"


def main():
    write = "--write" in sys.argv
    apps = json.loads(DATA.read_text(encoding="utf-8"))
    new, gone, unknown = [], [], []
    for a in apps:
        if a["status"] == "hidden":
            continue
        live, body = fetch(a["slug"])
        print(f"{a['slug']:<12} {a['status']:<8} -> {'חי' if live else 'לא ידוע' if live is None else 'לא בחנות'}")
        if live is None:
            unknown.append(a["slug"])
            continue
        if live:
            if ADS.search(body):
                print(f"  !!! {a['slug']}: בדף החנות כתוב שיש מודעות")
                a["flags"]["no_ads"] = False
            if IAP.search(body):
                print(f"  !!! {a['slug']}: בדף החנות יש רכישות מתוך האפליקציה")
                a["flags"]["unlimited"] = False
            if a["status"] != "live":
                a["status"] = "live"
                a["live_since"] = datetime.date.today().isoformat()
                a.pop("join", None)  # בחנות: כבר לא מגייסים בודקים
                new.append(a["slug"])
        elif a["status"] == "live":
            a["status"], a["live_since"] = "soon", ""
            gone.append(a["slug"])
    if new:
        print("חדשות בחנות: " + ", ".join(new))
    if gone:
        print("!!!!! אזהרה: ירדו מהחנות (הקישור יוסר): " + ", ".join(gone))
    if unknown:
        print("לא נבדקו (תקלת רשת): " + ", ".join(unknown))
    print(f"סך הכול חיות: {sum(a['status'] == 'live' for a in apps)}")
    if write and (new or gone):
        DATA.write_text(dumps(apps), encoding="utf-8", newline="\n")
        # כל הדפים והמספרים מתעדכנים מיד מהנתונים
        subprocess.run([sys.executable, "-X", "utf8", str(DATA.with_name("apps_pages.py"))], check=True)
    sys.exit(10 if (new or gone) else 2 if unknown else 0)


if __name__ == "__main__":
    main()
