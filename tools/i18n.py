"""שש שפות לכל האתר (13.12.2026): עברית, אנגלית, צרפתית, רוסית; ספרדית מ-25.12.2026, פורטוגזית (ברזיל) מ-28.12.2026.

ספרדית ופורטוגזית מופיעות במחליף השפה ובקישורי hreflang רק בדפים שיש להם גרסה בשפה.

- גרסאות של דף מתגלות לבד: דף שפה יושב ב-<תחום>/<lang>/<slug>/ והמקור העברי ב-<תחום>/<slug>/.
  "alt" ידני ב-meta של דף ממשיך לעבוד וגובר.
- מחליף השפה (nav.hk-lang) ו-hreflang נבנים כאן, לא בתוך הדפים.
- בתי שפה /en/ /fr/ /ru/ ומרכז לכל תחום (<תחום>/<lang>/) נבנים אוטומטית מהדפים המתורגמים.
- מחרוזות המסגרת: src/i18n/<lang>.json.
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "src" / "pages"
FOREIGN = ("en", "fr", "ru", "es", "pt")
ONLY_REAL = ("es", "pt")  # שפה בהתחלה: בלי כפתור בדפים שאין להם גרסה, ובלי בית שפה ריק
LANGS = ("he",) + FOREIGN
NAMES = {"he": "עברית", "en": "English", "fr": "Français", "ru": "Русский", "es": "Español", "pt": "Português"}
T = {l: json.loads((ROOT / "src" / "i18n" / f"{l}.json").read_text(encoding="utf-8")) for l in FOREIGN}
SEG = re.compile(r"/(en|fr|ru|es|pt)(?=/)")
HOME = "@home"
META = re.compile(r"\s*<!--meta\s*(\{.*?\})\s*-->", re.S)


def of(key):
    """{"en": d["ui"], ...} למפתח אחד בקובצי השפה."""
    return {l: T[l][key] for l in FOREIGN}


def url_of_rel(rel):
    """'kelim/x/index.html' -> '/kelim/x/'; קובץ שאינו index נשאר עם שמו."""
    return "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)


def he_of(url):
    return SEG.sub("", url, count=1)


def _listed(meta):
    return not meta.get("noindex") and not re.search(r"<meta[^>]+name=.robots.[^>]*noindex", meta.get("head", ""), re.I)


class Site:
    def __init__(self):
        self.pages = {}   # url -> meta (+ "_h1")
        for f in sorted(SRC.rglob("index.html")):
            raw = f.read_text(encoding="utf-8")
            m = META.match(raw)
            if not m:
                continue
            meta = json.loads(m.group(1))
            h1 = re.search(r"<h1[^>]*>(.*?)</h1>", raw, re.S)
            name = html.unescape(re.sub(r"<[^>]+>", " ", h1.group(1))) if h1 else ""
            name = re.sub(r"\s+", " ", name).strip()
            meta["_h1"] = name if name and "{{" not in name else re.split(r"\s[–—|]\s|:\s", meta["title"])[0].strip()
            self.pages[url_of_rel(f.relative_to(SRC).as_posix())] = meta
        self.group = {}    # url -> מפתח הקבוצה (הכתובת העברית)
        self.vers = {}     # מפתח -> {lang: url}
        manual = []
        for u, meta in self.pages.items():
            if not _listed(meta) or meta.get("guest") or meta.get("bare"):
                continue
            lang = meta.get("lang") or "he"
            alt = meta.get("alt") or {}
            key = u if lang == "he" else (alt.get("he") or he_of(u))
            self._add(key, lang, u)
            if alt:
                manual.append((key, alt))
        for key, alt in manual:  # "alt" ידני גובר
            for lang, u in alt.items():
                if u in self.pages and _listed(self.pages[u]):
                    self.vers[key][lang] = u
                    self.group[u] = key
        self.virtual = self._virtual()

    def _add(self, key, lang, u):
        self.group[u] = key
        self.vers.setdefault(key, {}).setdefault(lang, u)

    # ---------- בתי שפה ומרכזי תחום ----------
    def _virtual(self):
        """{url: (raw, [urls שברשימה])} לדפים שאין להם קובץ מקור."""
        out = {}
        for lang in FOREIGN:
            g = T[lang]["gen"]
            real = [(u, m) for u, m in self.pages.items() if m.get("lang") == lang and _listed(m) and not m.get("guest")]
            domains = {}
            for u, m in real:
                domains.setdefault(he_of(u).strip("/").split("/")[0], []).append((u, m))
            hubs = {}
            for dom, rows in sorted(domains.items()):
                if not dom:
                    continue
                hu = f"/{dom}/{lang}/"
                hubs[dom] = hu
                if hu in self.pages:
                    continue
                label = g["domains"].get(dom, dom)
                head = (_hero(lang, g["hub_h1"].format(domain=label), g["hub_intro"]) + '<section class="k-sec" id="yk-tools">'
                        if dom == "kelim" else f'<section class="k-sec"><h1>{g["hub_h1"].format(domain=label)}</h1><p class="lead">{g["hub_intro"]}</p>')
                body = (head +
                        f'{_cards([r for r in rows if r[0] != hu])}<p class="rel-all"><a class="gold" href="/{lang}/">{g["all_home"]} →</a></p></section>')
                meta = {"lang": lang, "site": "kelim" if dom in ("mohel", "matana", "mapa", "horim") else dom,
                        "tool": f"i18n_hub_{dom}_{lang}", "title": g["hub_title"].format(domain=label),
                        "description": g["hub_desc"].format(domain=label), "crumbs": [[label, hu]], "no_rel": True}
                out[hu] = (meta, body, [r[0] for r in rows])
            home = f"/{lang}/"
            if home not in self.pages and (real or lang not in ONLY_REAL):
                parts = []
                for dom, rows in sorted(domains.items(), key=lambda kv: -len(kv[1])):
                    label = g["domains"].get(dom, dom)
                    head = f'<a href="{hubs[dom]}">{label}</a>' if dom in hubs else label
                    parts.append(f'<section class="k-sec"><h2>{head}</h2>{_cards(rows)}</section>')
                body = (_hero(lang, g["home_h1"], g["home_intro"]) + '<div id="yk-tools"></div>'
                        + "".join(parts)
                        + f'<section class="k-sec"><p><a class="gold" href="/kelim/" hreflang="he">{g["more_hebrew"]} →</a></p></section>')
                if not real:  # עוד אין דפים בשפה (צרפתית): לא דף ריק אלא הדפים באנגלית, מסומנים
                    en = [(u, m) for u, m in self.pages.items() if m.get("lang") == "en" and _listed(m) and not m.get("guest")]
                    body += f'<section class="k-sec"><h2>{g["meanwhile"]}</h2>{_cards(en).replace("<a ", '<a hreflang="en" lang="en" ')}</section>'
                meta = {"lang": lang, "site": "kelim", "tool": f"i18n_home_{lang}", "title": g["home_title"],
                        "description": g["home_desc"], "no_rel": True, "priority": "0.9"}
                out[home] = (meta, body, [u for u, _ in real])
        result = {}
        for u, (meta, body, listed) in out.items():
            key = HOME if u == f"/{meta['lang']}/" else he_of(u)  # בתי השפה קשורים רק זה לזה, לא לדף הבית האישי
            self._add(key, meta["lang"], u)
            meta["_h1"] = re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", body, re.S).group(1))
            self.pages[u] = meta
            clean = {k: v for k, v in meta.items() if k != "_h1"}
            result[u] = ("<!--meta " + json.dumps(clean, ensure_ascii=False) + " -->\n" + body, listed)
        return result

    # ---------- קישורים ----------
    def versions(self, url):
        return self.vers.get(self.group.get(url, ""), {})

    def nearest(self, url, lang):
        """כשאין לדף גרסה בשפה: המרכז הכי קרוב באותה שפה, ואם אין – דף הבית של השפה."""
        q = self.group.get(url) or he_of(url)
        if q == HOME:
            return "/kelim/" if lang == "he" else f"/{lang}/"
        while q != "/":
            q = q.rstrip("/").rsplit("/", 1)[0] + "/"
            if lang == "he":
                if q in self.pages:
                    return q
            else:
                v = self.vers.get(q, {}).get(lang) or (q + lang + "/" if q + lang + "/" in self.pages else None)
                if v:
                    return v
        return "/" if lang == "he" else f"/{lang}/"

    def home(self, url, lang):
        """מרכז התחום בשפה (לפירורי לחם ולמותג)."""
        dom = he_of(url).strip("/").split("/")[0]
        hu = f"/{dom}/{lang}/"
        return hu if hu in self.pages else f"/{lang}/"

    def switcher(self, url, meta):
        if meta.get("guest") or meta.get("bare") or not _listed(meta):
            return ""
        cur = meta.get("lang") or "he"
        vers = self.versions(url)
        out = []
        for lang in LANGS:
            real = url if lang == cur else vers.get(lang)
            if lang in ONLY_REAL and not real:
                continue
            href = real or self.nearest(url, lang)
            attrs = f' href="{href}" lang="{lang}"'
            if real:
                attrs += f' hreflang="{lang}" data-real'
            if lang == cur:
                attrs += ' aria-current="page"'
            out.append(f"<a{attrs}>{NAMES[lang]}</a>")
        label = "בחירת שפה" if cur == "he" else T[cur]["gen"]["switch_label"]
        return (f'<nav class="hk-lang no-print" dir="ltr" aria-label="{label}">' + "".join(out)
                + '</nav>\n<script src="/assets/lang-hint.js" defer></script>')

    def hreflang(self, url, base):
        vers = self.versions(url)
        if len(vers) < 2 or url not in vers.values():
            return ""
        vers = {l: "/" if u == "/kelim/" else u for l, u in vers.items()}  # הקנוניקל של דף הבית הוא השורש
        out = "".join(f'<link rel="alternate" hreflang="{l}" href="{base}{vers[l]}">' for l in LANGS if l in vers)
        x = vers.get("en") or vers.get("he")
        return out + (f'<link rel="alternate" hreflang="x-default" href="{base}{x}">' if x else "")


GO = {"en": "Browse the tools", "fr": "Voir les outils", "ru": "Смотреть инструменты", "es": "Ver las herramientas", "pt": "Ver as ferramentas"}


def _hero(lang, h1, intro):
    """כותרת דף הבית בשפה זרה, בעיצוב של דף הבית בעברית (yk-hub ב-assets/yukra.css)."""
    return (f'<header class="k-hero"><h1>{h1}</h1><p class="sub">{intro}</p>'
            f'<p class="actions"><a class="btn btn-gold" href="#yk-tools">{GO.get(lang, GO["en"])} ↓</a></p></header>')


def _cards(rows):
    def short(d):
        return d if len(d) <= 110 else d[:110].rsplit(" ", 1)[0].rstrip(" ,.;:-–") + "…"
    items = "".join(f'<a href="{u}"><b>{html.escape(m["_h1"], quote=False)}</b><span>{html.escape(short(m.get("description", "")), quote=False)}</span></a>'
                    for u, m in sorted(rows, key=lambda r: r[0]))
    return f'<div class="dom">{items}</div>'
