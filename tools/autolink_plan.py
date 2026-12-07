"""מתכנן הקישורים הפנימיים (7.12.2026). מריצים ידנית כשמשתנה רשימת העדיפות:
  python -I -X utf8 tools/autolink_plan.py phrases.txt - [gsc-pages.tsv] [priority.tsv]   (אחרי build)
phrases.txt: שורה לכל יעד "כתובת|משקל(1-3)|ביטוי;ביטוי".
כותב src/discover/links.json ו-src/discover/al_extra.json (שורת "כדאי להכיר" לכל דף מקור).
"""
import collections
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import autolink

ROOT = Path(__file__).resolve().parent.parent
PER_PAGE = 6
AL = re.compile(r'<a\b[^>]*\bclass="al"[^>]*>.*?</a>', re.S)
NO_SOURCE = re.compile(r"^/(kelim/(pratiut|shutafim|shipurim|bakasha|negishut|claude/kurs)|kelim/claude/shivuk-memuman/kurs|nefesh/)")
TOP = {"/kelim/chashiva/sudoku/", "/kodesh/boker/", "/kodesh/luach-shana/", "/kodesh/brachon/", "/kodesh/shabat/", "/limudim/kahoot/",
       "/limudim/timer/", "/kelim/chashiva/tashchetz/", "/kelim/chashiva/chidon/", "/kelim/avoda/korot/", "/kesef/achuzim/", "/kesef/halvaa/",
       "/kesef/hechzer/", "/kodesh/gimatria/", "/kodesh/taarich-ivri/", "/kodesh/tehillim/sefer/", "/limudim/machshevon/",
       "/kodesh/chanuka/nerot/", "/kodesh/chanuka/tzviya/", "/kodesh/luach-ivri/"}
STOP = set("של את על עם או גם כל לא יש אונליין בחינם חינם מחשבון בעברית היום לפי כלים".split())


def toks(s):
    return {w[1:] if len(w) > 4 and w[0] in "והבלמשכ" else w for w in re.findall(r"[א-תa-zA-Z0-9]{2,}", s) if w not in STOP}


def main(phrases, graph=None, gsc=None, prio=None):
    items = []
    for line in Path(phrases).read_text(encoding="utf-8").splitlines():
        if line.strip():
            u, w, p = line.split("|")
            items.append({"u": u, "p": [x for x in p.split(";") if x], "w": int(w)})
    pages = {}
    for f in sorted((ROOT / "src" / "pages").rglob("index.html")):
        raw = f.read_text(encoding="utf-8")
        m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->\s*", raw, re.S)
        if not m:
            continue
        meta = json.loads(m[1])
        u = "/" + f.relative_to(ROOT / "src" / "pages").as_posix()[:-len("index.html")]
        pages[u] = (meta, raw[m.end():])
    missing = [i["u"] for i in items if i["u"] not in pages]
    if missing:
        raise SystemExit(f"יעדים שלא קיימים: {missing}")
    disc = ROOT / "src" / "discover"
    (disc / "links.json").write_text("[\n" + ",\n".join(json.dumps(i, ensure_ascii=False) for i in items) + "\n]\n", encoding="utf-8", newline="\n")
    (disc / "al_extra.json").write_text("{}\n", encoding="utf-8", newline="\n")
    soft = {x["u"] for x in json.loads((ROOT / "assets" / "catalog.json").read_text(encoding="utf-8"))["items"] if x.get("sf")}

    # מה המקשר בתוך הטקסט כבר נותן, ואילו יעדים כל דף כבר מקשר
    text_in, linked, new_inline = collections.Counter(), {}, collections.Counter()
    autolink._S.clear()
    for u, (meta, body) in pages.items():
        out = autolink.apply(u, meta, body, ROOT, soft)
        linked[u] = set(re.findall(r'href="(?:https://hakelim\.com)?(/[^"#?]*)', out))
        for t in linked[u]:
            text_in[t] += 1
        for t in set(re.findall(r'href="(?:https://hakelim\.com)?(/[^"#?]*)"[^>]*class="al"|class="al"[^>]*href="(?:https://hakelim\.com)?(/[^"#?]*)', out)):
            new_inline[t[0] or t[1]] += 1

    # מי כבר מקשר למי בדף הבנוי (בלי קישורי autolink עצמם) – כדי לספור "דפים מקשרים" אמיתיים
    built, have = {}, collections.Counter()
    for u in pages:
        f = ROOT / u.strip("/") / "index.html"
        h = AL.sub("", f.read_text(encoding="utf-8")) if f.exists() else ""
        built[u] = set(re.findall(r'href="(?:https://hakelim\.com)?(/[^"#?]*)', h)) - {u}
        for t in built[u]:
            have[t] += 1
    for u in pages:
        built[u] |= linked[u]

    sources = [u for u, (meta, _) in pages.items() if autolink.eligible(u, meta) and not NO_SOURCE.match(u)]
    name = {u: toks(meta.get("title", "").split("|")[0]) for u, (meta, _) in pages.items()}

    def score(src, t):
        a, b = src.strip("/").split("/"), t.strip("/").split("/")
        common = 0
        for x, y in zip(a, b):
            if x != y:
                break
            common += 1
        return common * 3 + len(name[src] & name[t]) * 2 + (autolink._h(src, t) % 1000) / 400

    def need(i):
        u = i["u"]
        goal_all = 62 if u in TOP else (32 if i["w"] >= 2 else 30)
        goal_text = {3: 14, 2: 10, 1: 8}[i["w"]]
        return max(goal_all - have[u] - new_inline[u], goal_text - text_in[u], 0)

    extra, load = collections.defaultdict(list), collections.Counter()
    order = sorted(items, key=lambda i: (-(i["u"] in TOP), -i["w"], i["u"]))
    want = {i["u"]: need(i) for i in order}
    ranked = {u: sorted((s for s in sources if s != u and u not in built[s] and (s in soft) == (u in soft)),
                        key=lambda s: -score(s, u)) for u in want}
    pos = collections.Counter()
    # בסבבים, כדי שכל יעד יקבל קודם את הדפים הקרובים אליו
    for _ in range(80):
        moved = False
        for i in order:
            u = i["u"]
            if want[u] <= 0:
                continue
            r = ranked[u]
            while pos[u] < len(r) and load[r[pos[u]]] >= PER_PAGE:
                pos[u] += 1
            if pos[u] >= len(r):
                continue
            s = r[pos[u]]
            pos[u] += 1
            extra[s].append(u)
            load[s] += 1
            want[u] -= 1
            text_in[u] += 1
            moved = True
        if not moved:
            break
    body = ",\n".join(f'{json.dumps(s)}: {json.dumps(sorted(v))}' for s, v in sorted(extra.items()))
    (disc / "al_extra.json").write_text("{\n" + body + "\n}\n", encoding="utf-8", newline="\n")
    print(f"targets {len(items)}; source pages {len(sources)}; extra links {sum(load.values())} on {len(extra)} pages")
    print("unmet:", sum(want.values()), "on", sum(1 for v in want.values() if v > 0), "targets")
    if gsc and prio:
        g = {l.split("\t")[0]: l.split("\t")[1:] for l in Path(gsc).read_text(encoding="utf-8").splitlines()[1:]}
        rows = ["url\tphrase\talternatives\timpressions\tposition\ttext_links_after"]
        for i in items:
            d = g.get(i["u"], ["", "", ""])
            rows.append("\t".join([i["u"], i["p"][0], "; ".join(i["p"][1:]), d[1], d[2], str(text_in[i["u"]])]))
        Path(prio).write_text("\n".join(rows) + "\n", encoding="utf-8")
        print("priority rows", len(rows) - 1)


if __name__ == "__main__":
    main(*sys.argv[1:])
