#!/usr/bin/env python3
"""Blocking gate for translated pages (en/fr/ru/es/pt). Free: no model.

  python tools/tirgum_gate.py --base origin/main     # pages changed since base (CI)
  python tools/tirgum_gate.py --all [--summary]      # every translated page

Ratchet: a changed page fails only for problems it did not have in the base version; a new page fails for any.
"""
import argparse
import collections
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGES = ROOT / "src" / "pages"
LANGS = ("en", "fr", "ru", "es", "pt")
LETTER = r"A-Za-zÀ-ÖØ-öø-ÿА-Яа-яЁё"
META = re.compile(r"\s*<!--meta\s*(\{.*?\})\s*-->", re.S)
LD = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)
CODE = re.compile(r"<script\b(?![^>]*ld\+json).*?</script>|<style\b.*?</style>", re.S)
GLUED = re.compile(rf"[{LETTER},.:;!?»)](?<!&nbsp;)(?<!&amp;)<(b|strong|a|bdi)\b[^>]*>(?:[{LETTER}0-9«“][^<]{{2,}})</\1>")
ARROW = re.compile(rf"(?:[{LETTER})»”\"⋮]|</b>|</span>)[ \u00a0]?←(?=[ \u00a0]?(?:[{LETTER}«“\"⋮(]|<b>|<span))")
ARROW_OK = ("tochen/ktav-starim", "bait/hodaa-ladayarim", "limudim/mechunanim")
NAME = re.compile(r"\bRahamim\b")
HREF = re.compile(r'<a\b[^>]*?href="(/[^"#?]*)"[^>]*>(.*?)</a>', re.S)
BLOCKS = {"h2": r"<h2\b", "h3": r"<h3\b", "details": r"<details\b", "list item": r"<li\b",
          "table row": r"<tr\b", "button": r"<button\b", "field": r"<(?:input|select|textarea)\b"}


def lang_of(rel):
    return next((p for p in rel.split("/")[2:-1] if p in LANGS), None)


def hebrew_of(rel):
    parts = rel.split("/")
    parts.remove(lang_of(rel))
    return "/".join(parts)


def version_exists(url, lang):
    """A /x/y/ link that has a sibling /x/<lang>/y/ page -> that page's URL, else None."""
    segs = [s for s in url.strip("/").split("/") if s]
    if not segs or lang in segs:
        return None
    base = [s for s in segs if s not in LANGS]
    for i in range(len(base) + 1):
        cand = base[:i] + [lang] + base[i:]
        if (PAGES.joinpath(*cand) / "index.html").is_file():
            return "/" + "/".join(cand) + "/"
    return None


def problems(rel, raw, he_raw):
    """Counter of problem keys."""
    out = collections.Counter()
    lang = lang_of(rel)
    m = META.match(raw)
    try:
        meta = json.loads(m.group(1)) if m else {}
        for block in LD.findall(meta.get("head", "") + raw[m.end() if m else 0:]):
            json.loads(block)
    except ValueError:
        out["broken meta or JSON-LD"] += 1
        return out
    text = CODE.sub(" ", raw)
    for g in GLUED.finditer(text):
        out["word glued to a tag: " + g.group(0)[:50]] += 1
    if not any(k in rel for k in ARROW_OK):
        for a in ARROW.finditer(text):
            out["menu arrow points backwards (use →)"] += 1
    if lang != "ru":
        out["name: write Rachamim, not Rahamim"] += len(NAME.findall(text))
    for url, label in HREF.findall(text):
        better = version_exists(url, lang)
        # a language switch or an explicit "(Hebrew)" style label is a choice, not a mistake
        if better and not re.search(r"hebrew|hébreu|hebreo|hebraico|иврит|עברית", label, re.I):
            out[f"link to {url} but {better} exists"] += 1
    if he_raw is not None:
        for kind, rx in BLOCKS.items():
            want, have = len(re.findall(rx, CODE.sub(" ", he_raw))), len(re.findall(rx, text))
            if kind == "list item":
                want = int(want * 0.9)
            if have < want:
                out[f"missing {kind} compared with the Hebrew page"] += want - have
    return +out


def git_show(rev, rel):
    r = subprocess.run(["git", "show", f"{rev}:{rel}"], cwd=ROOT, capture_output=True)
    return r.stdout.decode("utf-8") if r.returncode == 0 else None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--summary", action="store_true")
    a = ap.parse_args()
    if a.all:
        rels = [f.relative_to(ROOT).as_posix() for f in PAGES.rglob("index.html")]
    else:
        base = a.base or "origin/main"
        r = subprocess.run(["git", "diff", "--name-only", "--diff-filter=AMR", f"{base}...HEAD", "--", "src/pages"],
                           cwd=ROOT, capture_output=True, check=True)
        rels = r.stdout.decode("utf-8").split()
    rels = sorted(x for x in rels if x.endswith("/index.html") and lang_of(x))
    bad, kinds = {}, collections.Counter()
    for rel in rels:
        he_file = ROOT / hebrew_of(rel)
        he = he_file.read_text(encoding="utf-8") if he_file.is_file() else None
        found = problems(rel, (ROOT / rel).read_text(encoding="utf-8"), he)
        if not a.all:
            old = git_show(a.base or "origin/main", rel)
            if old is not None:
                old_he = git_show(a.base or "origin/main", hebrew_of(rel))
                found -= problems(rel, old, old_he)
        if found:
            bad[rel] = found
            for k, n in found.items():
                kinds[re.split(r":|link to", k)[0].strip() or "link to another language"] += n
    for rel, found in ({} if a.summary else bad).items():
        print(rel)
        for k, n in found.items():
            print(f"  {n} x {k}")
    print(f"tirgum gate: {len(rels)} translated pages, {len(bad)} fail {dict(kinds)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
