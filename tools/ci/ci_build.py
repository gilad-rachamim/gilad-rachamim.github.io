# -*- coding: utf-8 -*-
"""כלי עזר לבנייה ב-CI (15.12.2026, שלב א' של "PR בלי קבצים בנויים").

הרעיון: PR מכיל רק מקור (src/, assets/ שנכתבו ביד, tools/, data/); כל מה ש-build.py מייצר נבנה ב-CI אחרי מיזוג.

  python tools/ci/ci_build.py inventory        # מריץ build.py ורושם כל קובץ שהוא כותב -> tools/ci/built-paths.txt
  python tools/ci/ci_build.py determinism      # בונה פעמיים ומשווה: כל קובץ שמשתנה בין שתי בניות זהות הוא תקלה
  python tools/ci/ci_build.py check-pr <base>  # נכשל אם ה-PR נוגע בקובץ בנוי (ENFORCE=1; אחרת רק אזהרה), או אם דף זר שהשתנה נושא פירורים בעברית
  python tools/ci/ci_build.py sync-exclude     # כותב את רשימת הבנויים ל-.git/info/exclude (מקומי, בלי קונפליקטים)
  python tools/ci/ci_build.py untrack-plan     # מדפיס (לא מריץ) את git rm --cached לשלב ב'
"""
import builtins
import hashlib
import os
import pathlib
import re
import runpy
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
LIST = ROOT / "tools" / "ci" / "built-paths.txt"
BEGIN, END = "# >>> hakelim built files (tools/ci/ci_build.py)", "# <<< hakelim built files"


def git(*a):
    return subprocess.run(["git", "-c", "core.quotepath=off", *a], cwd=ROOT, capture_output=True, text=True,
                          encoding="utf-8", check=True).stdout


def run_build(extra=()):
    """מריץ build.py ומחזיר את כל הנתיבים (יחסיים לשורש) שנכתבו."""
    written = set()
    P = pathlib.Path
    o_wt, o_wb, o_open = P.write_text, P.write_bytes, builtins.open

    def rec(p):
        try:
            written.add(P(p).resolve().relative_to(ROOT).as_posix())
        except (ValueError, OSError):
            pass

    def wt(self, *a, **k):
        rec(self)
        return o_wt(self, *a, **k)

    def wb(self, *a, **k):
        rec(self)
        return o_wb(self, *a, **k)

    def op(f, mode="r", *a, **k):
        if isinstance(f, (str, os.PathLike)) and any(c in mode for c in "wax+"):
            rec(f)
        return o_open(f, mode, *a, **k)

    P.write_text, P.write_bytes, builtins.open = wt, wb, op
    old_argv, old_cwd = sys.argv, os.getcwd()
    try:
        sys.argv = [str(ROOT / "build.py"), *extra]
        os.chdir(ROOT)
        try:
            runpy.run_path(str(ROOT / "build.py"), run_name="__main__")
        except SystemExit as e:
            if e.code not in (None, 0):
                raise
    finally:
        P.write_text, P.write_bytes, builtins.open = o_wt, o_wb, o_open
        sys.argv = old_argv
        os.chdir(old_cwd)
    return written


def inventory():
    w = {p for p in run_build() if not p.startswith(".git/")}
    LIST.write_text("\n".join(sorted(w)) + "\n", encoding="utf-8", newline="\n")
    tracked = set(git("ls-files").splitlines())
    print(f"נכתבו {len(w)} קבצים; מתוכם {len(w & tracked)} נמצאים ב-git היום ({len(w - tracked)} חדשים/לא במעקב)")
    top = {}
    for p in w:
        k = p if "/" not in p else p.split("/")[0] + "/"
        top[k] = top.get(k, 0) + 1
    for k, n in sorted(top.items(), key=lambda x: -x[1])[:25]:
        print(f"  {n:5d}  {k}")


def built_set():
    return {l.strip() for l in LIST.read_text(encoding="utf-8").splitlines() if l.strip()}


def snapshot(paths):
    out = {}
    for p in paths:
        f = ROOT / p
        out[p] = hashlib.md5(f.read_bytes()).hexdigest() if f.is_file() else None
    return out


def determinism():
    w1 = run_build()
    s1 = snapshot(w1)
    w2 = run_build()
    s2 = snapshot(w2 | w1)
    bad = sorted(p for p in s2 if s1.get(p) != s2[p])
    print(f"בנייה כפולה: {len(s2)} קבצים, {len(bad)} שונים בין שתי הבניות")
    for p in bad[:40]:
        print("  שונה:", p)
    sys.exit(1 if bad else 0)


def hebrew_crumbs(paths):
    """דפים בשפה זרה (src/pages/**/{en,fr,ru,pt}/) שפירורי הניווט שלהם, שגם גוגל קורא, נשארו בעברית."""
    out = []
    for p in paths:
        f = ROOT / p
        parts = p.split("/")
        if not (p.startswith("src/pages/") and p.endswith(".html") and {"en", "fr", "ru", "pt"} & set(parts) and f.is_file()):
            continue
        t = f.read_text(encoding="utf-8")
        blocks = re.findall(r'"crumbs"\s*:\s*\[.*?\]\s*\]|"crumb_root"\s*:\s*"[^"]*"', t, re.S)
        heb = [x for b in blocks for x in re.findall(r'"([^"\n]*[א-ת][^"\n]*)"', b)]
        if heb:
            out.append((p, heb))
    return out


def check_pr(base):
    built = built_set()
    changed = [l for l in git("diff", "--name-only", f"{base}...HEAD").splitlines() if l]
    hit = [p for p in changed if p in built]
    heb = hebrew_crumbs(changed)
    if heb:
        print(f"::error::ב-{len(heb)} דפים בשפה זרה יש עברית בפירורי הניווט (crumbs) - לתרגם")
        for p, names in heb[:30]:
            print("  עברית:", p, "|", ", ".join(names))
    enforce = os.environ.get("ENFORCE") == "1"
    if not hit:
        print(f"בסדר: ה-PR נוגע ב-{len(changed)} קבצים, אף אחד לא בנוי")
        return 1 if heb else 0
    lvl = "error" if enforce else "warning"
    print(f"::{lvl}::ה-PR נוגע ב-{len(hit)} קבצים בנויים (נבנים ב-CI אחרי מיזוג). להחזיר: git checkout origin/main -- <קובץ>")
    for p in hit[:30]:
        print("  בנוי:", p)
    return 1 if enforce or heb else 0


def sync_exclude():
    ex = pathlib.Path(git("rev-parse", "--git-path", "info/exclude").strip())
    ex = ex if ex.is_absolute() else ROOT / ex
    old = ex.read_text(encoding="utf-8") if ex.exists() else ""
    if BEGIN in old:
        old = old[:old.index(BEGIN)] + (old[old.index(END) + len(END):].lstrip("\n") if END in old else "")
    # רק קבצים שלא במעקב: כל עוד הם ב-git, החריגה לא משנה כלום; אחרי שלב ב' היא מסתירה אותם מ-git status
    lines = "\n".join("/" + p for p in sorted(built_set()))
    ex.parent.mkdir(parents=True, exist_ok=True)
    ex.write_text(old.rstrip("\n") + f"\n{BEGIN}\n{lines}\n{END}\n", encoding="utf-8", newline="\n")
    print("נכתב", ex)


def untrack_plan():
    tracked = set(git("ls-files").splitlines())
    hit = sorted(built_set() & tracked)
    print(f"# שלב ב' (לא להריץ בלי אישור): git rm --cached על {len(hit)} קבצים בנויים")
    print("git rm -r --cached -q --pathspec-from-file=tools/ci/built-tracked.txt")
    (ROOT / "tools" / "ci" / "built-tracked.txt").write_text("\n".join(hit) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "inventory":
        inventory()
    elif cmd == "determinism":
        determinism()
    elif cmd == "check-pr":
        sys.exit(check_pr(sys.argv[2] if len(sys.argv) > 2 else "origin/main"))
    elif cmd == "sync-exclude":
        sync_exclude()
    elif cmd == "untrack-plan":
        untrack_plan()
    else:
        print(__doc__)
