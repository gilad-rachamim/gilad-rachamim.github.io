#!/usr/bin/env python3
"""מוסיף אפליקציה חדשה לאתר: נתונים, אייקונים, צילום, וכל הדפים והמספרים (עברית וצרפתית).

    python -X utf8 tools/apps_add.py app.json [--update] [--dry-run]

app.json (UTF-8):
{
  "slug": "example",                      // com.hakelim.<slug>
  "name": "...", "line": "שורה אחת",
  "about_h": "...", "about": "2-3 משפטים; רק מה שיש באפליקציה",
  "cat": "kodesh|kesef|mishpacha|kehila", "color": "#1d4ed8", "emoji": "🧩",
  "fr": {"name": "...", "line": "...", "about_h": "...", "about": "..."},

  "tool": "/kelim/.../",                   // רשות: הדף של אותו כלי באתר
  "status": "testing",                     // ברירת מחדל; soon / testing (live רק דרך apps_live_check.py)
  "offline": true,                         // רשות
  "flags": {"unlimited": false},           // רשות: אם משהו מהסיסמה לא נכון לאפליקציה
  "icon": "C:/.../icon-512.png",           // רשות; ברירת מחדל ~/kelim-android/store/<slug>/icon-512.png
  "shot": "C:/.../shot-1.png"              // רשות; ברירת מחדל theme/store-shots/<slug> ואז store/<slug>
}

מריץ את apps_pages.py בסוף. נשאר: git add, PR.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import apps_live_check
import apps_pages as ap

REQUIRED = ("slug", "name", "line", "about_h", "about", "cat", "color")


def fail(msg):
    print("שגיאה: " + msg)
    sys.exit(1)


def source(given, patterns, slug):
    for x in ([given] if given else [p.format(slug) for p in patterns]):
        p = Path(x).expanduser()
        if not p.is_absolute():
            p = ap.ROOT / p
        if p.is_file():
            return p
    return None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        fail("שימוש: apps_add.py app.json [--update] [--dry-run]")
    d = json.loads(Path(args[0]).read_text(encoding="utf-8-sig"))
    fr = d.get("fr") or {}
    missing = [k for k in REQUIRED if not str(d.get(k, "")).strip()]
    missing += [f"fr.{k}" for k in ("name", "line") if not str(fr.get(k, "")).strip()]
    if missing:
        fail("חסר ב-app.json: " + ", ".join(missing))
    slug = d["slug"]
    if not re.fullmatch(r"[a-z]+", slug):
        fail("slug: אותיות אנגליות קטנות בלבד (כמו בשם החבילה com.hakelim.<slug>)")
    if d["cat"] not in ap.CAT_H:
        fail("cat חייב להיות אחד מ: " + ", ".join(ap.CAT_H))
    status = d.get("status", "testing")
    if status not in ("soon", "testing", "hidden"):
        fail("status: testing / soon / hidden. מעבר לחנות נעשה ב-apps_live_check.py --write")
    tool = d.get("tool", "")
    if tool.startswith("/") and not (ap.ROOT / "src" / "pages" / tool.strip("/") / "index.html").is_file():
        fail("אין דף כזה ב-src/pages: " + tool)

    old_text = ap.DATA.read_text(encoding="utf-8")
    apps = json.loads(old_text)
    at = next((i for i, a in enumerate(apps) if a["slug"] == slug), None)
    if at is not None and "--update" not in sys.argv:
        fail(f"{slug} כבר רשומה. לעדכון: --update")

    icon_src = source(d.get("icon"), ("~/kelim-android/store/{}/icon-512.png",), slug)
    shot_src = source(d.get("shot"), ap.SHOT_SOURCES, slug)
    if icon_src is None and (at is None or d.get("icon")):
        fail("לא נמצא קובץ אייקון (השדה icon)")
    if shot_src is None and d.get("shot"):
        fail("לא נמצא קובץ הצילום: " + d["shot"])

    prev = apps[at] if at is not None else {}
    flags = {"free": True, "no_ads": True, "no_signup": True, "unlimited": True}
    if d.get("offline"):
        flags["offline"] = d["offline"]
    flags.update(d.get("flags") or {})
    entry = dict(prev)
    entry.update({k: d[k] for k in REQUIRED + ("fr",)})
    entry.update({"emoji": d.get("emoji", prev.get("emoji", "📱")), "tool": d.get("tool", prev.get("tool", "")),
                  "status": d.get("status", prev.get("status", "testing")), "live_since": prev.get("live_since", ""),
                  "flags": flags if at is None or d.get("flags") else prev["flags"]})
    if icon_src:
        entry["icon_src"] = str(icon_src).replace("\\", "/").replace(str(Path.home()).replace("\\", "/"), "~")
    if at is None:
        # אפליקציית הכלים (kelim) נשארת אחרונה
        apps.insert(next((i for i, a in enumerate(apps) if a["slug"] == "kelim"), len(apps)), entry)
    else:
        apps[at] = entry

    if "--dry-run" in sys.argv:
        print(json.dumps(entry, ensure_ascii=False, indent=1))
        print(f"צילום: {shot_src or 'אין'}")
        return

    from PIL import Image  # noqa: F401 - נכשל לפני שמשהו נכתב
    ap.DATA.write_text(apps_live_check.dumps(apps), encoding="utf-8", newline="\n")
    try:
        if icon_src:
            ap.icons([dict(entry, icon_src=str(icon_src))])
        if shot_src:
            ap.write_shot(entry, shot_src)
        elif not ap.shot_path(entry).is_file():
            print("אזהרה: אין צילום מסך לאפליקציה")
        subprocess.run([sys.executable, "-X", "utf8", str(ap.ROOT / "tools" / "apps_pages.py")], check=True)
    except BaseException:
        ap.DATA.write_text(old_text, encoding="utf-8", newline="\n")
        raise
    print(f"נוספה: {slug}. לבדוק עם git status, ולפתוח PR (tools/, assets/apps/, src/).")


if __name__ == "__main__":
    main()
