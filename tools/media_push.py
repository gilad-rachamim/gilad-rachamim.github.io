# -*- coding: utf-8 -*-
"""מעביר מדיה מהמאגר הראשי למאגרי המדיה (חינם, GitHub Pages נפרד לכל אחד). 10.12.2026.

  python tools/media_push.py --sweep --copy-only   # מעתיק ומאמת בלבד
  python tools/media_push.py --sweep --mark        # + מסמן, כך שהאתר פונה למאגר המדיה (בלי למחוק)
  python tools/media_push.py --sweep               # + git rm במאגר הראשי. אחר כך: בנייה נקייה, PR, מיזוג
  python tools/media_push.py assets/promo/x.mp4    # קבצים מסוימים

משתמש בהרשאת gh הקיימת. סימון ומחיקה קורים רק אחרי שכל הקבצים מחזירים 200 בגודל זהה.
"""
import argparse
import concurrent.futures
import json
import pathlib
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # גם בהרצה עם -I
import media  # noqa: E402

ROOT = media.ROOT
OWNER = "gilad-rachamim"
REPOS = {"a": "hakelim-media", "b": "hakelim-media-b", "c": "hakelim-media-c"}  # c = תמונות שיתוף. מאגר נוסף: ראו tools/MEDIA.md
DEMO_REPO, OTHER_REPO, OG_REPO = "a", "b", "c"
LIMIT = 800 * 10**6
BATCH = 200 * 10**6
CLONES = pathlib.Path.home() / "sites"
EXT = (".mp4", ".mov", ".webm", ".mp3", ".jpg", ".png")
# מנועים ומודלים כבדים שהכלים טוענים ב-fetch בלבד (22.12.2026), מאגר c. הכתובת המלאה כתובה בקוד הכלי ושם נשמר עותק
# ב-Cache Storage (ה-service worker לא שומר שרת אחר). לא להוסיף קובץ שנטען כ-Worker, ‏<script> או importScripts.
FETCHED = ("assets/vendor/isnet/isnet-general-use-q8.onnx", "assets/vendor/depth-anything/depth-anything-v2-small-q8.onnx",
           "assets/vendor/speaker/eres2net-sv-16k.onnx", "assets/vendor/onnxruntime-web/ort-wasm-simd-threaded.wasm")


def sh(*args, cwd=ROOT):
    r = subprocess.run([str(a) for a in args], cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit(f"נכשל: {' '.join(map(str, args))}\n{r.stdout}{r.stderr}")
    return r.stdout


def base_url(key):
    return f"https://{OWNER}.github.io/{REPOS[key]}"


def kept_samples():
    """קובצי דוגמה שכלים טוענים מאותו מקור: כל מה ש-assets/*.js מזכיר מתוך assets/demo."""
    names = set()
    for js in (ROOT / "assets").glob("*.js"):
        names.update(re.findall(r"/assets/demo/([A-Za-z0-9_\-]+)\.[a-z0-9]+", js.read_text(encoding="utf-8")))
    return names - {"index"}


def candidates():
    tracked = sh("git", "-c", "core.quotepath=off", "ls-files", "--", *media.PREFIXES).splitlines()
    kept, out = kept_samples(), []
    for rel in tracked:
        if not rel.endswith(EXT) or not (ROOT / rel).exists():
            continue
        if rel.startswith("assets/demo/"):
            m = media.KIT.match(rel)
            if not m or m.group(1) not in media.INDEX or m.group(1) in kept:
                continue
        if rel.startswith("assets/og/dugma-"):  # tools/go_short.py קורא אותן מהדיסק
            continue
        out.append(rel)
    return out + [r for r in FETCHED if (ROOT / r).exists()]


def target(rel):
    if rel in media.FILES:
        return media.FILES[rel]
    m = media.KIT.match(rel)
    if m:
        return media.INDEX[m.group(1)].get("m") or DEMO_REPO
    return OG_REPO if rel.startswith("assets/og/") or rel in FETCHED else OTHER_REPO


def clone(key):
    d = CLONES / REPOS[key]
    if not d.exists():
        sh("git", "clone", f"https://github.com/{OWNER}/{REPOS[key]}.git", d, cwd=CLONES)
    else:
        sh("git", "pull", "-q", "--ff-only", cwd=d)
    return d


def tree_size(d):
    return sum(p.stat().st_size for p in d.rglob("*") if p.is_file() and ".git" not in p.parts)


def copy(key, files):
    d = clone(key)
    todo = [r for r in files if not (d / r).exists() or (d / r).read_bytes() != (ROOT / r).read_bytes()]
    grow = sum((ROOT / r).stat().st_size - ((d / r).stat().st_size if (d / r).exists() else 0) for r in todo)
    total = tree_size(d) + grow
    if total > LIMIT:
        sys.exit(f"{REPOS[key]} יגיע ל-{total / 1e6:.0f}MB (תקרה כאן 800MB). צריך לפתוח מאגר מדיה נוסף – tools/MEDIA.md")
    batch, size, n = [], 0, 0

    def flush():
        nonlocal batch, size, n
        if not batch:
            return
        for r in batch:
            (d / r).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / r, d / r)
        lst = d / ".git" / "push-list.txt"
        lst.write_text("\n".join(batch) + "\n", encoding="utf-8")
        sh("git", "add", f"--pathspec-from-file={lst}", cwd=d)
        sh("git", "commit", "-q", "-m", f"media: {len(batch)} files", cwd=d)
        sh("git", "push", "-q", "origin", "HEAD:main", cwd=d)
        n += len(batch)
        print(f"  {REPOS[key]}: נדחפו {n}/{len(todo)}", flush=True)
        batch, size = [], 0

    for r in todo:
        s = (ROOT / r).stat().st_size
        if batch and size + s > BATCH:
            flush()
        batch.append(r)
        size += s
    flush()
    print(f"{REPOS[key]}: {len(files)} קבצים, {len(todo)} חדשים, גודל המאגר {total / 1e6:.0f}MB")


def head(key, rel):
    u = f"{base_url(key)}/{urllib.parse.quote(rel)}"
    req = urllib.request.Request(u, method="HEAD", headers={"Accept-Encoding": "identity", "User-Agent": "media-check"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status == 200 and int(r.headers.get("Content-Length", -1)) == (ROOT / rel).stat().st_size
    except OSError:
        return False


def verify(plan, minutes=25):
    left = [(k, r) for k, files in plan.items() for r in files]
    total, end = len(left), time.time() + minutes * 60
    while left:
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            ok = list(ex.map(lambda x: head(*x), left))
        left = [x for x, good in zip(left, ok) if not good]
        print(f"אימות: {total - len(left)}/{total} מחזירים 200 בגודל זהה", flush=True)
        if not left:
            return
        if time.time() > end:
            sys.exit("לא אומתו (לא סומן ולא נמחק כלום):\n" + "\n".join(f"{REPOS[k]}/{r}" for k, r in left[:20]))
        time.sleep(30)


def mark(plan):
    d = json.loads(media.MOVED.read_text(encoding="utf-8")) if media.MOVED.exists() else {}
    bases, files = d.get("bases", {}), d.get("files", {})
    idx = json.loads(media.DEMO_INDEX.read_text(encoding="utf-8"))
    for key, rels in plan.items():
        bases[key] = base_url(key)
        for r in rels:
            m = media.KIT.match(r)
            if m:
                idx[m.group(1)]["m"] = key
                flag = {"-post.png": "post", "-status.png": "status"}.get(m.group(2))
                if flag:
                    idx[m.group(1)][flag] = True
            else:
                files[r] = key
    media.MOVED.parent.mkdir(exist_ok=True)
    media.MOVED.write_text(json.dumps({"bases": dict(sorted(bases.items())), "files": dict(sorted(files.items()))},
                                      ensure_ascii=False, indent=0) + "\n", encoding="utf-8", newline="\n")
    media.DEMO_INDEX.write_text(json.dumps(dict(sorted(idx.items())), ensure_ascii=False, indent=0),
                                encoding="utf-8", newline="\n")
    media.reload()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--sweep", action="store_true")
    ap.add_argument("--copy-only", action="store_true")
    ap.add_argument("--mark", action="store_true")
    a = ap.parse_args()
    all_ok = candidates()
    if a.sweep:
        rels = all_ok
    else:
        rels = [p.replace("\\", "/").lstrip("/") for p in a.paths]
        bad = [r for r in rels if r not in all_ok]
        if bad or not rels:
            sys.exit(f"לא להעברה (קובץ דוגמה, לא במעקב git, או מחוץ לתיקיות המדיה): {bad or 'לא נמסרו נתיבים'}")
    if not rels:
        print("אין מה להעביר")
        return
    plan = {}
    for r in rels:
        plan.setdefault(target(r), []).append(r)
    for key, files in sorted(plan.items()):
        copy(key, files)
    verify(plan)
    if a.copy_only:
        return
    mark(plan)
    print(f"סומנו {len(rels)} קבצים")
    if a.mark:
        return
    lst = ROOT / ".git-rm-list.txt"
    lst.write_text("\n".join(rels) + "\n", encoding="utf-8")
    sh("git", "rm", "-q", f"--pathspec-from-file={lst}")
    lst.unlink()
    print(f"הוסרו מהמאגר הראשי {len(rels)} קבצים. עכשיו חובה: בנייה נקייה (kelim-build), PR, מיזוג.")


if __name__ == "__main__":
    main()
