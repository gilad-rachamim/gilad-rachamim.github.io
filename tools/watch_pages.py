# -*- coding: utf-8 -*-
"""דפי צפייה לסרטונים (27.12.2026): הכנת חומר לכותבים, ובניית src/pages/kelim/madrichim/<slug>/ מהטקסט שלהם.

  python -I tools/watch_pages.py prep OUT_DIR --demos imp.json [--top 50] [--batch 8]
  python -I tools/watch_pages.py build OUT_DIR          # קורא OUT_DIR/out-*.json, כותב דפים
  python -I tools/watch_pages.py check OUT_DIR          # אותן בדיקות בלי לכתוב

סימון בדף: <!--watch:ID--> (יוטיוב) או <!--watch-demo:TOOL--> (סרטון הדגמה מ-assets/demo); build.py עושה את השאר.
imp.json: רשימה [חשיפות, קליקים, tool, page] מ-Search Console, ממוינת מהגדול לקטן.
"""
import argparse
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "pages"
HUB = SRC / "kelim" / "madrichim"
MARK = re.compile(r"<!--watch(-demo)?:([\w-]+)-->")
NO_DEMO = {"/kelim/", "/kelim/apps/", "/kelim/katalog/"}


def jload(p):
    return json.loads(pathlib.Path(p).read_text(encoding="utf-8"))


def videos():
    return jload(ROOT / "tools" / "videos.json")


def done():
    """(מזהי יוטיוב, כלים) שכבר יש להם דף צפייה."""
    yt, demo = set(), set()
    for f in HUB.glob("*/index.html"):
        for d, k in MARK.findall(f.read_text(encoding="utf-8")):
            (demo if d else yt).add(k)
    return yt, demo


def page_src(url):
    return SRC / url.strip("/") / "index.html"


def page_meta(url):
    f = page_src(url)
    if not f.exists():
        return None, ""
    h = f.read_text(encoding="utf-8")
    m = re.search(r"<!--meta\s*(\{.*?\})\s*-->", h, re.S)
    body = re.sub(r"(?is)<!--.*?-->|<(script|style|svg|template)\b.*?</\1>", " ", h)
    text = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", body))).strip()
    return (json.loads(m[1]) if m else None), text


def spec_of(tool):
    d = ROOT / "tools" / "demo_video" / "specs"
    p = d / f"{tool}.json"
    p = p if p.exists() else d / "auto" / f"{tool}.json"
    return jload(p) if p.exists() else {}  # הדגמה בלי מפרט: החומר מגיע מדף הכלי


def demo_items(imp, top):
    have = done()[1]
    with_yt = {v["pages"][0] for v in videos()}  # סרטון משותף מדף אחר לא מונע דף צפייה להדגמה
    mdr = jload(ROOT / "tools" / "madrichim.json")
    out = []
    for imps, clicks, tool, url in imp:
        meta, text = page_meta(url)
        if (not meta or meta.get("lang") or meta.get("noindex") or meta.get("tool") != tool or tool in have
                or url in NO_DEMO or (url in with_yt and url != "/kelim/shir/karaoke/")
                or (mdr.get(tool, {}).get("replace_demo") and mdr[tool].get("page") == url)):
            continue
        sp = spec_of(tool)
        out.append({"key": "demo:" + tool, "tool_page": url, "impressions_28d": imps,
                    "video_name": sp.get("name"), "duration_sec": round(sp.get("duration") or sum(s.get("dur", 0) for s in sp.get("scenes", []))),
                    "video_scenes": [{k: s[k] for k in ("title", "caption", "sub", "items", "chips", "dur") if s.get(k)} for s in sp.get("scenes", [])],
                    "tool_page_title": meta["title"], "tool_page_text": text[:2500]})
        if len(out) >= top:
            break
    return out


def yt_items():
    have = done()[0]
    out = []
    for v in videos():
        if v["id"] in have or v["pages"][0].startswith("/matana/"):
            continue
        meta, text = page_meta(v["pages"][0])
        out.append({"key": "yt:" + v["id"], "tool_page": v["pages"][0], "video_title": v["title"], "video_description": v["description"],
                    "duration_sec": v["duration"], "chapters": v.get("chapters"),
                    "transcript": " | ".join(f"{a} {b}" for a, b in v.get("transcript") or [])[:3000],
                    "tool_page_title": (meta or {}).get("title"), "tool_page_text": text[:1800]})
    return out


def prep(out, imp, top, batch):
    out.mkdir(parents=True, exist_ok=True)
    items = yt_items() + (demo_items(jload(imp), top) if imp else [])
    for i in range(0, len(items), batch):
        (out / f"in-{i // batch + 1:02d}.json").write_text(json.dumps(items[i:i + batch], ensure_ascii=False, indent=1), encoding="utf-8")
    taken = sorted(p.parent.name for p in HUB.glob("*/index.html"))
    (out / "taken-slugs.txt").write_text("\n".join(taken), encoding="utf-8")
    print(f"prep: {sum(x['key'].startswith('yt:') for x in items)} youtube + {sum(x['key'].startswith('demo:') for x in items)} demo, {-(-len(items) // batch)} batches")


def words(s):
    return len(re.findall(r"\w{2,}", s))


def all_text(d):
    return " ".join([d["h1"], d["sub"]] + [s["h2"] + " " + " ".join(s["p"]) for s in d["sections"]] + [f["q"] + " " + f["a"] for f in d["faq"]])


def load_out(out):
    rows, errs = [], []
    keys = {x["key"]: x for f in sorted(out.glob("in-*.json")) for x in jload(f)}
    for f in sorted(out.glob("out-*.json")):
        try:
            rows += jload(f)
        except ValueError as e:
            errs.append(f"{f.name}: {e}")
    slugs = {p.parent.name for p in HUB.glob("*/index.html")}
    titles = set()
    for p in SRC.rglob("index.html"):
        m = re.search(r'"title"\s*:\s*"((?:[^"\\]|\\.)*)"', p.read_text(encoding="utf-8")[:3000])
        if m:
            titles.add(m[1])
    good = []
    for d in rows:
        e = []
        k = d.get("key")
        if k not in keys:
            e.append("unknown key")
        need = ("slug", "title", "h1", "sub", "description", "sections", "faq")
        e += [f"missing {n}" for n in need if not d.get(n)]
        if not e:
            if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", d["slug"]) or d["slug"] in slugs:
                e.append(f"bad/taken slug {d['slug']}")
            if d["title"] in titles:
                e.append("title taken")
            if not d["title"].startswith("צפו"):
                e.append("title must start with צפו")
            if len(d["title"]) > 70:
                e.append(f"title {len(d['title'])} > 70")
            if not 90 <= len(d["description"]) <= 170:
                e.append(f"description {len(d['description'])}")
            n = words(all_text(d))
            if n < 260:
                e.append(f"words {n} < 260")
            if len(d["faq"]) < 2:
                e.append("faq < 2")
            if "<" in json.dumps(d, ensure_ascii=False):
                e.append("html in text")
        if e:
            errs.append(f"{k}: {'; '.join(e)}")
        else:
            slugs.add(d["slug"])
            titles.add(d["title"])
            good.append(d)
    errs += [f"{k}: no output" for k in keys if k not in {d.get('key') for d in rows} and k.split(':')[1] not in done()[0] | done()[1]]
    return good, errs, keys


def render(d, item):
    kind, ident = d["key"].split(":", 1)
    e = lambda s: html.escape(s, quote=False)
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in d["faq"]]}
    meta = {"site": "kelim", "nav": "tchumim", "tool": "watch_" + d["slug"].replace("-", "_"), "watch": True,
            "title": d["title"], "description": d["description"], "og_title": d["title"].split(" | ")[0], "priority": "0.5",
            "crumbs": [["מדריכי וידאו", "/kelim/madrichim/"], [d.get("crumb") or d["h1"][:40], None]],
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><script type="application/ld+json">'
                    + json.dumps(faq_ld, ensure_ascii=False).replace("</", "<\\/") + "</script>"}
    mark = f"<!--watch:{ident}-->" if kind == "yt" else f"<!--watch-demo:{ident}-->"
    body = "".join(f"  <h2>{e(s['h2'])}</h2>\n" + "".join(f"  <p>{e(p)}</p>\n" for p in s["p"]) for s in d["sections"])
    body = body.replace("<h2>", '<h2 id="seo-h">', 1)
    faq = "".join(f"  <h3>{e(f['q'])}</h3>\n  <p>{e(f['a'])}</p>\n" for f in d["faq"])
    return (f"<!--meta {json.dumps(meta, ensure_ascii=False, indent=1)} -->\n"
            f'<header class="k-hero">\n  <h1>{e(d["h1"])}</h1>\n  <p class="sub">{e(d["sub"])}</p>\n</header>\n{mark}\n'
            f'<section class="k-sec seo-txt" aria-labelledby="seo-h">\n{body}  <h2>שאלות ותשובות</h2>\n{faq}'
            f'  <p>לנסות עכשיו: <a class="gold" href="{item["tool_page"]}">{e(d.get("cta") or "פתחו את הכלי")}</a>.</p>\n</section>\n')


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["prep", "build", "check"])
    ap.add_argument("out", type=pathlib.Path)
    ap.add_argument("--demos")
    ap.add_argument("--top", type=int, default=50)
    ap.add_argument("--batch", type=int, default=8)
    a = ap.parse_args()
    if a.cmd == "prep":
        prep(a.out, a.demos, a.top, a.batch)
        return 0
    good, errs, keys = load_out(a.out)
    print("\n".join(errs))
    if a.cmd == "build":
        for d in good:
            f = HUB / d["slug"] / "index.html"
            f.parent.mkdir(exist_ok=True)
            f.write_text(render(d, keys[d["key"]]), encoding="utf-8", newline="\n")
    print(f"{a.cmd}: {len(good)} ok, {len(errs)} errors")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
