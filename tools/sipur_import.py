#!/usr/bin/env python3
"""מאחד את הסיפורים הקיימים (אפליקציה, ספריית "בהמשכים", חנוכה) אל data/sipurim. הטקסט לא משוכתב.

שימוש: python -I -X utf8 tools/sipur_import.py   (המידות והשאלות מ-data/sipurim/meta.json, לפי כותרת)
המקור של האפליקציה נמצא מחוץ למאגר; אם הוא חסר, mekori.json נשאר כמו שהוא.
"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "sipurim"
APP = Path.home() / "kelim-android" / "store" / "sipur" / "stories.txt"
# הרשימה מוגדרת לפני קוד הדף; הקוד שאחריה נופל בלי DOM, וזה בסדר
JS = "global.window={};try{require(process.argv[1])}catch(e){}console.log(JSON.stringify(window[process.argv[2]]))"


def js_list(name, var):
    out = subprocess.run(["node", "-e", JS, str(ROOT / "assets" / name), var],
                         capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(out.stdout)


def app_stories():
    stories = []
    for line in APP.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("==="):
            title, topic = [x.strip() for x in line[3:].split("|")]
            stories.append({"title": title, "series": "mekori", "topic": topic, "text": []})
        elif line and stories:
            stories[-1]["text"].append(line)
    return stories


def main():
    meta_file = DATA / "meta.json"
    meta = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.exists() else {}
    sets = {
        "sifria": [{"title": s["title"], "series": "sifria", "about": s.get("about", ""),
                    "src_id": s["id"], "mode": s.get("mode", ""),
                    "text": [ln for ch in s["chapters"] for ln in ch.split("\n") if ln.strip()]}
                   for s in js_list("sipur-sifria.js", "SIPUR_LIB")],
        "chanuka": [{"title": s["title"], "series": "chag", "chag": "chanuka", "night": i,
                     "sources": [s["src"]] if s.get("src") else [], "text": s["p"]}
                    for i, s in enumerate(js_list("chanuka-sipurim.js", "CHANUKA_SIPURIM"), 1)],
    }
    if APP.exists():
        sets["mekori"] = app_stories()
    for name, stories in sets.items():
        for st in stories:
            st.update(meta.get(st["title"], {}))
        (DATA / (name + ".json")).write_text(json.dumps(stories, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(name, len(stories), "חסר מטא:", sum(1 for s in stories if "slug" not in s))


if __name__ == "__main__":
    main()
