# -*- coding: utf-8 -*-
"""assets/search-suggest.json: הקובץ הקטן של החיפוש (כלים, תחומים, דפי שפות, נרדפות). נטען בפוקוס הראשון על תיבת החיפוש.
הקטלוג המלא (catalog.json, עם דפי הנחיתה בעברית) נטען רק בחיפוש מלא. נקרא מ-build.py ואפשר להריץ גם לבד."""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent


def build(catalog=None):
    cat = catalog or json.loads((ROOT / "assets" / "catalog.json").read_text(encoding="utf-8"))
    syn = json.loads((ROOT / "src" / "discover" / "syn.json").read_text(encoding="utf-8"))
    items = []
    for x in cat["items"]:
        if x["l"] == "he" and x["ty"] == "landing":
            continue  # דפי נחיתה בעברית: רק בקטלוג המלא
        ks = [p.strip() for p in (x.get("k") or "").split(";") if p.strip()][:7]
        ks = [p for p in ks if len(p) <= 40]
        items.append({"u": x["u"], "n": x["n"][:80], "s": x["s"], "g": x["g"], "k": "; ".join(ks), "ty": x["ty"], "nw": x["nw"], "p": x["p"], "l": x["l"], "sf": x["sf"]})
    return {"v": cat.get("v", ""), "topics": cat["topics"], "syn": syn, "items": items}


def write(catalog=None):
    d = build(catalog)
    (ROOT / "assets" / "search-suggest.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print("search-suggest:", len(d["items"]), "items,", len(d["syn"]), "synonym groups")


if __name__ == "__main__":
    write()
