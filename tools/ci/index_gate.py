"""שער אינדוקס לדפים חדשים: דף חדש ב-PR חייב טקסט משלו, לא תבנית עם מילה מוחלפת.

usage: python tools/ci/index_gate.py [BASE_REF]   (ברירת מחדל: origin/main)
       python tools/ci/index_gate.py --all        (פילוח כל האתר, לכיול)
נבדק על קובצי המקור (בלי המעטפת): לפחות MIN_WORDS מילים, ולפחות MIN_UNIQ מרצפי 6 המילים לא מופיעים באף דף אחר.
דף עם "noindex" או "index_gate": false ב-meta לא נבדק. למה: docs/index-gate.md
"""
import collections, html, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
MIN_WORDS, MIN_UNIQ = 250, 0.3  # 0.3: תופס עמודי תבנית (זמנים לפי עיר), בלי לחסום תפילות ומדריכים


def shingles(path):
    h = path.read_text(encoding="utf-8", errors="replace")
    meta = re.match(r"\s*<!--meta(.*?)-->", h, re.S)
    skip = bool(meta and re.search(r'"noindex"\s*:\s*true|"index_gate"\s*:\s*false', meta.group(1)))
    body = re.sub(r"(?is)<!--.*?-->|<(script|style|svg|template)\b.*?</\1>", " ", h)
    words = re.findall(r"\w{2,}", html.unescape(re.sub(r"<[^>]+>", " ", body)))
    return len(words), {" ".join(words[i:i + 6]) for i in range(len(words) - 5)}, skip


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pages = {p.relative_to(ROOT).as_posix(): shingles(p) for p in (ROOT / "src" / "pages").rglob("index.html")}
    df = collections.Counter(s for _, sh, _ in pages.values() for s in sh)
    ratio = lambda f: sum(df[s] == 1 for s in pages[f][1]) / max(1, len(pages[f][1]))
    if "--all" in sys.argv:
        bad = [f for f, (n, _, skip) in pages.items() if not skip and (n < MIN_WORDS or ratio(f) < MIN_UNIQ)]
        print(f"{len(bad)} of {len(pages)} pages below the gate")
        print(collections.Counter("/".join(f.split("/")[2:4]) for f in bad).most_common(15))
        return 0
    base = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    added = subprocess.run(["git", "-c", "core.quotepath=off", "diff", "--name-only", "--diff-filter=A",
                            base + "...HEAD", "--", "src/pages"], cwd=ROOT, capture_output=True,
                           text=True, encoding="utf-8", check=True).stdout.split("\n")
    fails = []
    for f in added:
        if f not in pages or pages[f][2]:
            continue
        n, r = pages[f][0], ratio(f)
        if n < MIN_WORDS or r < MIN_UNIQ:
            fails.append(f"{f}: {n} words, {r:.0%} unique")
    print("\n".join(fails) or f"index gate: {len([a for a in added if a])} new pages ok")
    if fails:
        print(f"index gate: {len(fails)} new pages need their own text (>= {MIN_WORDS} words, >= {MIN_UNIQ:.0%} unique)")
    return 1 if fails else 0


sys.exit(main())
