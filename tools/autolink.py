"""קישורים פנימיים בתוך הטקסט (קידום בגוגל, 7.12.2026).

build.py קורא ל-apply() על התוכן שכתוב בקובץ המקור של הדף (לפני בלוקי "עוד כלים").
- src/discover/links.json     [{"u": "/kesef/achuzim/", "p": ["מחשבון אחוזים", "חישוב אחוזים"], "w": 2}]
  הביטוי הראשון הוא שם הקישור בשורת ההמשך; w גדול = עדיפות גבוהה יותר.
- src/discover/al_hubs.json   {"/תחום/": "טקסט עם [[/יעד/|ביטוי]]"}  פסקת פתיחה בדף תחום.
- src/discover/al_extra.json  {"/דף/": ["/יעד/", ...]}  שורת "כדאי להכיר" בסוף הטקסט (נוצר ב-tools/autolink_plan.py).
מקשרים רק ב-<p>/<li> של קטעי הסבר (section.k-sec / seo-txt), אף פעם לא בתוך הכלי, בנוסח תפילה,
בכותרות, בכפתורים או בקישור קיים. עד 4 קישורים לדף, אחד לכל יעד. הפלט דטרמיניסטי.
דף שלא רוצה: "no_autolink": true.
"""
import collections
import hashlib
import json
import re
from pathlib import Path

MAX_PER_PAGE = 4
PROSE = {"k-sec", "seo-txt", "kh-sec"}
SKIP_TAGS = {"a", "h1", "h2", "h3", "h4", "h5", "h6", "button", "form", "label", "select", "option", "textarea",
             "summary", "nav", "header", "footer", "template", "svg", "blockquote", "figure", "table", "dialog", "noscript", "code", "pre"}
# מחלקות של אזורי כלי, פלט, או טקסט קודש – אין בהם קישורים
SKIP_CLASS = re.compile(r"(^|[-_ ])(tool|paper|nusach|res|out|panel|form|psuk|pasuk|megila|mg|bk|rel|al-more|no-al|print-only|share|acts|actions|btns|chips|story-text)($|[-_ ])")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "use", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "stop"}
TOKEN = re.compile(r"(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^<>]*(?:\"[^\"]*\"[^<>]*|'[^']*'[^<>]*)*>)", re.S | re.I)
TAG = re.compile(r"<\s*(/?)\s*([a-zA-Z][\w-]*)")
LEAD = ["כדאי להכיר גם:", "עוד באתר, בחינם:", "אולי יעזרו לכם גם:", "מי שהגיע לכאן משתמש גם ב:", "לצד הכלי הזה:"]
LEAD_SOFT = ["עוד כלים שיכולים לעזור:", "אולי יעזרו לכם גם:", "עוד באתר:"]
HEB = "א-תA-Za-z0-9"

STATS = collections.Counter()   # יעד -> כמה קישורים נוספו
PAGES = collections.Counter()   # "pages"/"inline"/"extra"
_S = {}


def _load(root):
    root = Path(root)
    f = root / "src" / "discover" / "links.json"
    x = root / "src" / "discover" / "al_extra.json"
    items = json.loads(f.read_text(encoding="utf-8")) if f.exists() else []
    phrase, name, weight = {}, {}, {}
    for it in items:
        u = it["u"]
        name[u] = it["p"][0]
        weight[u] = it.get("w", 1)
        for p in it["p"]:
            p = " ".join(p.split())
            if len(p) >= 3:
                phrase.setdefault(p, u)
    rx = None
    if phrase:
        alts = "|".join(re.escape(p).replace(r"\ ", r"\s+") for p in sorted(phrase, key=lambda p: (-len(p), p)))
        # אות שימוש אחת (ו/ה/ב/ל/מ/ש/כ) נשארת מחוץ לקישור; גבול מילה משני הצדדים (גם גרשיים של ראשי תיבות)
        rx = re.compile(rf"(?<![{HEB}])(?<![{HEB}][\"'׳״])(?P<pre>[והבלמשכ]?)(?P<ph>{alts})(?![{HEB}])(?![\"'׳״][{HEB}])")
    extra = json.loads(x.read_text(encoding="utf-8")) if x.exists() else {}
    h = root / "src" / "discover" / "al_hubs.json"
    hubs = json.loads(h.read_text(encoding="utf-8")) if h.exists() else {}
    return {"phrase": phrase, "name": name, "weight": weight, "rx": rx, "extra": extra, "hubs": hubs}


def _h(a, b):
    return int(hashlib.md5((a + "|" + b).encode("utf-8")).hexdigest()[:8], 16)


def text_nodes(html):
    """מחזיר (tokens, [אינדקסים של טקסט שמותר לקשר בו])."""
    toks = TOKEN.split(html)
    stack, ok = [], []   # (tag, skip, prose, block)
    for i, t in enumerate(toks):
        if i % 2 == 0:
            if t.strip() and stack:
                if not any(s[1] for s in stack) and any(s[2] for s in stack) and any(s[3] for s in stack):
                    ok.append(i)
            continue
        if t.startswith("<!--") or t[:7].lower() == "<script" or t[:6].lower() == "<style":
            continue
        m = TAG.match(t)
        if not m:
            continue
        closing, tag = m[1], m[2].lower()
        if closing:
            for j in range(len(stack) - 1, -1, -1):
                if stack[j][0] == tag:
                    del stack[j:]
                    break
            continue
        if tag in VOID or t.endswith("/>"):
            continue
        cm = re.search(r'\sclass\s*=\s*"([^"]*)"', t)
        classes = cm[1].split() if cm else []
        skip = (tag in SKIP_TAGS or any(SKIP_CLASS.search(c) for c in classes)
                or bool(re.search(r'\s(contenteditable|aria-live)\b', t))
                or bool(re.search(r'\slang\s*=\s*"(?!he)', t))
                or (tag in ("p", "li") and bool(re.search(r"\sid\s*=", t))))
        stack.append((tag, skip, tag in ("section", "div", "article") and bool(PROSE & set(classes)), tag in ("p", "li")))
    return toks, ok


def eligible(url, meta):
    return bool(meta.get("site")) and not any(meta.get(k) for k in ("lang", "no_autolink", "noindex", "bare", "guest"))


def apply(url, meta, content, root, soft=frozenset()):
    if not _S:
        _S.update(_load(root))
    if not eligible(url, meta):
        return content
    S = _S
    mine = url in soft
    intro = S["hubs"].get(url)
    if intro and "</header>" in content:   # דף תחום: פסקת פתיחה עם קישורים לכלים המובילים
        intro = re.sub(r"\[\[([^|\]]+)\|([^\]]+)\]\]", r'<a class="al" data-al="3" href="\1">\2</a>', intro)
        content = content.replace("</header>", f'</header>\n<section class="k-sec al-hub"><p>{intro}</p></section>', 1)
    taken = {m for m in re.findall(r'href="(?:https://hakelim\.com)?(/[^"#?]*)', content)}
    allowed = lambda u: u != url and u not in taken and (u in soft) == mine
    done = set()
    if S["rx"]:
        toks, ok = text_nodes(content)
        found = {}   # יעד -> (אינדקס, התחלה, סוף) של ההופעה הראשונה
        for i in ok:
            for m in S["rx"].finditer(toks[i]):
                u = S["phrase"][" ".join(m["ph"].split())]
                if allowed(u) and u not in found:
                    found[u] = (i, m.start("ph"), m.end("ph"))
        pick = sorted(found, key=lambda u: (-S["weight"][u], _h(url, u)))
        spots = []
        for u in pick:
            i, a, b = found[u]
            if len(spots) >= MAX_PER_PAGE:
                break
            if any(j == i and a < d and c < b for j, c, d, _ in spots):
                continue
            spots.append((i, a, b, u))
        for i, a, b, u in sorted(spots, reverse=True):
            toks[i] = f'{toks[i][:a]}<a class="al" data-al="1" href="{u}">{toks[i][a:b]}</a>{toks[i][b:]}'
            done.add(u)
            STATS[u] += 1
            PAGES["inline"] += 1
        content = "".join(toks)
    more = [u for u in S["extra"].get(url, []) if allowed(u) and u not in done and u in S["name"]]
    if more:
        lead = (LEAD_SOFT if mine else LEAD)
        links = [f'<a class="al" data-al="2" href="{u}">{S["name"][u]}</a>' for u in more]
        content = content.rstrip() + (f'\n<section class="k-sec al-more no-print"><p>{lead[_h(url, "lead") % len(lead)]} '
                                      f'{" · ".join(links)}</p></section>\n')
        for u in more:
            STATS[u] += 1
            PAGES["extra"] += 1
    if done or more:
        PAGES["pages"] += 1
    return content


def report(known=None):
    if not _S:
        return
    print(f"autolink: {PAGES['inline']} inline + {PAGES['extra']} extra links in {PAGES['pages']} pages; {len(_S['name'])} targets")
    if known is not None:
        bad = [u for u in _S["name"] if u not in known]
        if bad:
            print("autolink: FAILED unknown targets", bad[:10])
    low = sorted((STATS[u], u) for u in _S["name"] if STATS[u] < 8)
    if low:
        print(f"autolink: {len(low)} targets under 8, e.g.", [u for _, u in low[:8]])
