#!/usr/bin/env python3
"""רענון דפי הלוח והחגים בלי לדרוס תיקונים ידניים (20.12.2026).

מריצים את המחוללים פעמיים: בתאריך הרענון הקודם (tools/ivri_last.txt) ובתאריך של היום,
ומכניסים לדף רק את ההפרש ביניהם (git merge-file). בהתנגשות באותה שורה המחולל גובר (תאריך נכון).
"""
import datetime, glob, os, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LAST = ROOT / "tools" / "ivri_last.txt"
PATTERNS = ["src/pages/kodesh/luach-ivri/**/*.html", "src/pages/kodesh/taarich-ivri/**/*.html"]


def files():
    return sorted({f for p in PATTERNS for f in glob.glob(str(ROOT / p), recursive=True)})


def lf(f):
    return Path(f).read_bytes().replace(b"\r\n", b"\n")


def generate(day, ours):
    env = dict(os.environ, IVRI_TODAY=day)
    for gen in ("tools/ivri_pages.js", "tools/ivri_fr.js"):
        subprocess.run(["node", "-r", "./tools/ivri_fakedate.js", gen], cwd=ROOT, env=env, check=True)
    out = {f: lf(f) for f in files()}
    for f, b in ours.items():  # מחזירים את הדפים כמו שהיו
        Path(f).write_bytes(b)
    return out


def main():
    today = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    ours = {f: Path(f).read_bytes() for f in files()}
    base = generate(LAST.read_text().strip(), ours)
    new = generate(today, ours)
    changed = conflicts = 0
    with tempfile.TemporaryDirectory() as tmp:
        for f, raw in ours.items():
            if f not in base or f not in new or base[f] == new[f]:
                continue
            paths = []
            for name, data in (("ours", raw.replace(b"\r\n", b"\n")), ("base", base[f]), ("new", new[f])):
                p = Path(tmp) / name
                p.write_bytes(data)
                paths.append(str(p))
            probe = subprocess.run(["git", "merge-file", "-p", *paths], capture_output=True)
            if probe.returncode > 0:
                conflicts += probe.returncode
                print("התנגשות (המחולל גובר):", os.path.relpath(f, ROOT), probe.returncode)
            merged = subprocess.run(["git", "merge-file", "-p", "--theirs", *paths], capture_output=True, check=True).stdout
            Path(f).write_bytes(merged)
            changed += 1
    LAST.write_text(today + "\n")
    print(f"רוענו {changed} דפים, {conflicts} התנגשויות")


if __name__ == "__main__":
    main()
