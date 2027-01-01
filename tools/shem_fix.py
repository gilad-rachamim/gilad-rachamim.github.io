#!/usr/bin/env python3
"""שם ה' באתר תמיד "יי". בלי דגל: בדיקה (יוצא ב-1 אם נשאר מופע). --fix: מחליף בקובצי המקור."""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "parasha_erka"))
from shem import shem  # noqa: E402

DIRS = ["src", "assets", "data", "tools", "go", "docs"]
TEXT = (".html", ".js", ".json", ".py", ".gs", ".md", ".txt", ".ts", ".csv")
CODE = (".js", ".py", ".gs", ".ts", ".html")
# טקסט שממנו מחשבים (גימטריה, חיפוש, השוואה לספריא) – נשאר כמו במקור; התצוגה ממירה בעצמה
SKIP = ("assets/vendor/", "assets/kodesh-tanach.txt", "assets/kodesh-gimatria.js", "assets/kodesh-gimatria-ru.js", "assets/kodesh-gimatria-en.js", "assets/kodesh-gimatria-es.js",
        "assets/kodesh-gimatria-fr.js", "assets/kodesh-gimatria-pt.js", "assets/gematria-en.js",
        "assets/search.js", "assets/shichva-gim.js", "tools/parasha_erka/shem.py", "tools/shem_fix.py",
        "tools/check_", "tools/test", "tools/fetch_", "assets/gal26-", "go/")


def files():
    out = subprocess.run(["git", "ls-files", *DIRS], cwd=ROOT, capture_output=True, encoding="utf-8").stdout.splitlines()
    for f in out:
        if f.endswith(TEXT) and not f.startswith(SKIP) and "-source" not in f and "/test" not in f:
            yield f


def main():
    fix, bad = "--fix" in sys.argv, []
    for f in files():
        p = ROOT / f
        try:
            s = p.read_bytes().decode("utf-8")
        except (UnicodeDecodeError, FileNotFoundError):
            continue
        n = shem(s, code=f.endswith(CODE))
        if n != s:
            bad.append(f)
            if fix:
                p.write_bytes(n.encode("utf-8"))
    print("%s: %d קבצים" % ("תוקנו" if fix else "שם ה' לא כ-\"יי\"", len(bad)))
    if bad and not fix:
        print("\n".join(bad[:30]) + "\nלתיקון: python tools/shem_fix.py --fix")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
