#!/usr/bin/env python3
"""A translated page has one address per (Hebrew page, language).

  python tools/dup_pages.py        exit 1 and list every Hebrew page with two live versions in one language

Used by tools/tirgum_gate.py (CI). A redirect stub (noindex + meta refresh) is not a version.
Both layouts count: <section>/<lang>/<slug>/ and <section>/<slug>/<lang>/.
"""
import collections
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGES = ROOT / "src" / "pages"
META = re.compile(r"\s*<!--meta\s*(\{.*?\})\s*-->", re.S)
SEG = re.compile(r"/(en|fr|ru|es|pt)(?=/)")
# Left on purpose: /kelim/miluim/ru/ is the Russian miluim home (tools, app) that also claims to be the calculator page.
ALLOW = {("/kelim/miluim/tagmul/", "ru")}


def meta_of(raw):
    m = META.match(raw)
    try:
        return json.loads(m.group(1)) if m else {}
    except ValueError:
        return {}


def hidden(meta):
    return bool(meta.get("noindex") or re.search(r"<meta[^>]+name=.robots.[^>]*noindex", meta.get("head", ""), re.I))


def is_redirect(meta):
    return hidden(meta) and 'http-equiv="refresh"' in meta.get("head", "")


def duplicates(pages=PAGES):
    found = collections.defaultdict(list)
    for f in sorted(pages.rglob("index.html")):
        meta = meta_of(f.read_text(encoding="utf-8"))
        lang = meta.get("lang")
        if not lang or lang == "he" or hidden(meta) or meta.get("guest") or meta.get("bare"):
            continue
        url = "/" + f.relative_to(pages).as_posix()[:-len("index.html")]
        found[((meta.get("alt") or {}).get("he") or SEG.sub("", url, count=1), lang)].append(url)
    return {k: v for k, v in found.items() if len(v) > 1 and k not in ALLOW}


def report():
    dups = duplicates()
    for (he, lang), urls in sorted(dups.items()):
        print(f"::error::two {lang} pages for {he}: {' , '.join(urls)} - keep one address; make the other a redirect")
    return len(dups)


if __name__ == "__main__":
    n = report()
    print(f"dup pages: {n} Hebrew pages with two versions in one language")
    sys.exit(1 if n else 0)
