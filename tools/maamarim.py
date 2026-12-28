"""מאמרים אישיים (21.12.2026): דף מרכז, שורת מחבר ותאריך, Article JSON-LD, קישורים בין המאמרים,
ופניות שגילעד פרסם מתוך "שאלה או תגובה" – נכתבות בתוך ה-HTML בזמן הבנייה.

מאמר חדש: להוסיף לבלוק ה-meta שלו
  "maamar": {"published": "YYYY-MM-DD", "modified": "YYYY-MM-DD", "name": "שם קצר", "blurb": "משפט אחד"}
וזהו: הוא נכנס לדף /kelim/maamarim/, לקישורים שבשאר המאמרים ומקבל שורת מחבר ו-Article.
אחרי שינוי בתוכן של מאמר – לעדכן את "modified".
"""
import html
import json
import os
import re
import urllib.request

HUB = "/kelim/maamarim/"
AUTHOR = "גילעד רחמים"
API = "https://kelim-shaalot.gilad4049.workers.dev/public?page="
_META = re.compile(r"\s*<!--meta\s*(\{.*?\})\s*-->", re.S)


def load(src):
    out = {}
    for f in sorted(src.rglob("index.html")):
        m = _META.match(f.read_text(encoding="utf-8"))
        d = json.loads(m.group(1)).get("maamar") if m else None
        if d:
            out["/" + f.parent.relative_to(src).as_posix() + "/"] = d
    # החדש קודם; באותו יום לפי "order" ואז לפי הנתיב
    return dict(sorted(sorted(out.items(), key=lambda x: (x[1].get("order", 99), x[0])),
                       key=lambda x: x[1]["published"], reverse=True))


def _date(iso):
    y, m, d = iso.split("-")
    return f'<time datetime="{iso}">{int(d)}.{int(m)}.{y}</time>'


def decorate(arts, url_path, content):
    if url_path == HUB or re.fullmatch(HUB + "[a-z]{2}/", url_path):   # דף המאמרים בשפה זרה: אותה רשימה
        lis = "".join(
            f'<li><h3><a class="gold" href="{u}">{html.escape(a["name"], quote=False)}</a></h3>'
            f'<p>{html.escape(a["blurb"], quote=False)}</p><p class="lead2">{_date(a["published"])}</p></li>'
            for u, a in arts.items())
        return content.replace("{{maamarim}}", f'<ul class="maamar-list" style="list-style:none;padding:0">{lis}</ul>')
    a = arts.get(url_path)
    if not a:
        return content
    updated = f' · עודכן {_date(a["modified"])}' if a["modified"] != a["published"] else ""
    byline = (f'\n<p class="maamar-by" style="text-align:center;margin:.25rem 1rem 1rem;line-height:1.9">מאת <b>{AUTHOR}</b>'
              f' · פורסם {_date(a["published"])}{updated} · <a class="gold" href="{HUB}">כל המאמרים</a></p>')
    content = content.replace("</header>", "</header>" + byline, 1)
    lis = "".join(f'<li><a class="gold" href="{u}">{html.escape(o["name"], quote=False)}</a></li>'
                  for u, o in arts.items() if u != url_path)
    more = (f'<nav class="k-sec no-print" aria-labelledby="od-h"><h2 id="od-h">עוד מאמרים</h2><ul style="line-height:2.4">{lis}</ul>'
            f'<p><a class="gold" href="{HUB}">לכל המאמרים</a></p></nav>\n')
    mark = '<section class="k-sec" id="shaala"'
    return content.replace(mark, more + mark, 1) if mark in content else content + more


def ld(arts, url_path, url, base, content, image):
    if url_path == HUB:
        d = {"@context": "https://schema.org", "@type": "CollectionPage", "url": url, "inLanguage": "he",
             "mainEntity": {"@type": "ItemList", "itemListElement": [
                 {"@type": "ListItem", "position": i + 1, "url": base + u, "name": a["name"]}
                 for i, (u, a) in enumerate(arts.items())]}}
    else:
        a = arts.get(url_path)
        if not a:
            return ""
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", content, re.S)
        d = {"@context": "https://schema.org", "@type": "Article",
             "headline": html.unescape(re.sub(r"<[^>]+>", "", h1.group(1))).strip() if h1 else a["name"],
             "inLanguage": "he", "mainEntityOfPage": url, "image": image,
             "datePublished": a["published"], "dateModified": a["modified"],
             "author": {"@type": "Person", "@id": base + "/kelim/#mi", "name": AUTHOR + " אביעד",
                        "url": base + "/kelim/al-hamizam/"}}
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False).replace("<", "\\u003c") + "</script>"


def _fetch(slug):
    """רק מה שגילעד לחץ "לפרסם". תקלת רשת = רשימה ריקה, והבנייה ממשיכה (הסקריפט בדף עדיין טוען חי).
    התשובה נשמרת ב-environ כדי ששתי בניות באותו תהליך (בדיקת הדטרמיניזם ב-CI) יקבלו אותו דבר."""
    key = "HK_SHAALOT_" + slug
    if key not in os.environ:
        try:
            req = urllib.request.Request(API + slug, headers={"User-Agent": "hakelim-build"})
            with urllib.request.urlopen(req, timeout=8) as r:
                items = json.load(r)["items"]
            os.environ[key] = json.dumps([{"q": str(i["q"]), "a": str(i.get("a") or "")} for i in items])
        except Exception as e:
            print("shaalot: לא נטענו פניות ל-" + slug, type(e).__name__)
            os.environ[key] = "[]"
    return json.loads(os.environ[key])


def _safe(t):
    # גם סוגריים מסולסלים ואחוז, כדי שטקסט של קורא לא ייתפס כתבנית בנייה
    return html.escape(t).replace("{", "&#123;").replace("}", "&#125;").replace("%", "&#37;")


def inject(page):
    """מוסיף לדף המוגמר את הפניות שפורסמו. אותו מבנה כמו ב-assets/shaalot.js, שמחליף את הבלוק בגרסה החיה."""
    m = re.search(r'data-shaalot="([a-z0-9-]+)"', page)
    if not m:
        return page
    items = _fetch(m.group(1))
    if not items:
        return page
    rows = "".join(
        f'<div class="sh-item"><p class="sh-q">{_safe(i["q"])}</p>'
        + (f'<b>התשובה של גילעד רחמים:</b><p class="sh-a">{_safe(i["a"])}</p>' if i["a"] else "") + "</div>"
        for i in items)
    block = f'<div class="sh-pub"><h3>שאלות ותגובות מהקוראים</h3>{rows}</div>\n  '
    at = page.find('id="shaala"')
    pos = page.find('<div class="sh-help">', at) if at >= 0 else -1
    return page[:pos] + block + page[pos:] if pos >= 0 else page
