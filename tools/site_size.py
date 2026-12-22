# -*- coding: utf-8 -*-
"""כמה שוקל מה שמתפרסם באתר (תקרת GitHub Pages: 1GB). 10.12.2026.

  python tools/site_size.py            # דוח
  python tools/site_size.py --check    # שומר: נכשל אם מעל 950MB, נוסף סרטון כבד, או שדף מפנה למדיה שחסרה
"""
import collections
import fnmatch
import os
import pathlib
import posixpath
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # גם בהרצה עם -I
import media  # noqa: E402

ROOT = media.ROOT
LIMIT = 950 * 10**6
BIG = 2 * 10**6
VIDEO = (".mp4", ".mov", ".webm")
# קובצי דוגמה, ותיקיות שתהליכי הענן כותבים אליהן (שם חלה רק התקרה הכוללת; media_push --sweep מפנה אחר כך)
ALLOW = ("assets/demo/", "assets/promo/", "my-status/", "assets/superal-promo.mp4")


def git(*args):
    return subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=ROOT, capture_output=True,
                          text=True, encoding="utf-8", check=True).stdout


def excluded():
    cfg = (ROOT / "_config.yml").read_text(encoding="utf-8")
    m = re.search(r"^exclude:\n((?:[ \t]+- .*\n?|[ \t]*#.*\n)+)", cfg, re.M)
    return [x.strip().strip("\"'") for x in re.findall(r"^[ \t]+- (.*)$", m.group(1), re.M)] if m else []


def published(path, ex):
    if any(p.startswith(".") for p in path.split("/")) and not path.startswith(".well-known/"):
        return False
    if path.startswith("_"):
        return False
    for e in ex:
        if path == e or path.startswith(e.rstrip("/") + "/") or ("*" in e and posixpath.dirname(path) == posixpath.dirname(e) and fnmatch.fnmatch(path, e)):
            return False
    return True


def files():
    if os.environ.get("SITE_SIZE_WORKTREE") == "1":  # אחרי build.py ב-CI: גם קבצים בנויים שאינם ב-git (שלב ב')
        for p in git("ls-files", "-co", "--exclude-standard").splitlines():
            f = ROOT / p
            if f.is_file():
                yield p, f.stat().st_size
        return
    for line in git("ls-tree", "-r", "-l", "HEAD").splitlines():
        meta, path = line.split("\t", 1)
        size = meta.split()[3]
        if size != "-":
            yield path, int(size)


def missing_media():
    """דף בנוי שמפנה לקובץ מדיה מקומי שלא קיים (למשל אחרי העברה בלי בנייה)."""
    tracked = set(git("ls-files", "-co", "--exclude-standard").splitlines() if os.environ.get("SITE_SIZE_WORKTREE") == "1" else git("ls-files").splitlines())
    out = []
    for p in tracked:
        if not p.endswith(".html") or p.startswith(("src/", "tools/", "tests/", "docs/")):
            continue
        f = ROOT / p
        if not f.exists():
            continue
        for m in media.REF.finditer(f.read_text(encoding="utf-8", errors="replace")):
            # בעץ שבמאגר (בלי בנייה) דפים ישנים עוד מפנים לקובץ שהועבר; הבנייה מפנה אותם למאגר המדיה
            if m.group(1) not in tracked and (os.environ.get("SITE_SIZE_WORKTREE") == "1" or media.moved_to(m.group(1)) is None):
                out.append(f"{p} -> /{m.group(1)}")
    return out


def main():
    ex, all_files = excluded(), list(files())
    pub = [(p, s) for p, s in all_files if published(p, ex)]
    total = sum(s for _, s in pub)
    print(f"במאגר: {sum(s for _, s in all_files) / 1e6:.0f}MB ({len(all_files)} קבצים) · "
          f"מתפרסם: {total / 1e6:.0f}MB מתוך 1,024MB")
    for title, key in (("לפי תיקייה", lambda p: "/".join(p.split("/")[:2]) if p.startswith("assets/") else p.split("/")[0]),
                       ("לפי סיומת", lambda p: pathlib.PurePath(p).suffix or "-")):
        c = collections.Counter()
        for p, s in pub:
            c[key(p)] += s
        print(f"{title}: " + " · ".join(f"{k} {v / 1e6:.0f}MB" for k, v in c.most_common(8)))
    if "--check" not in sys.argv:
        return 0
    bad = []
    if total > LIMIT:
        bad.append(f"מה שמתפרסם שוקל {total / 1e6:.0f}MB, מעל 950MB. להריץ: python tools/media_push.py --sweep (tools/MEDIA.md)")
    for p, s in pub:
        if p.endswith(VIDEO) and s > BIG and not p.startswith(ALLOW):
            bad.append(f"סרטון כבד במאגר הראשי: {p} ({s / 1e6:.1f}MB). להריץ: python tools/media_push.py {p}")
    miss = missing_media()
    if miss:
        bad.append(f"{len(miss)} הפניות למדיה שלא קיימת במאגר (צריך בנייה נקייה): " + "; ".join(miss[:5]))
    for b in bad:
        print("❌ " + b)
    print("❌ שומר הגודל נכשל" if bad else "✅ שומר הגודל עבר")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
