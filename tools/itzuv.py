"""העיצוב המאושר (26.12.2026) על כל דפי הכלים: איור תלת-ממד לפי תחום, פס התקדמות, דפדוף כרטיסים.

הוספה בזמן בנייה בלבד, על כל דף עם "tool" ב-meta; שום טקסט לא משתנה. העיצוב: assets/itzuv.css|js.
האיורים: assets/i3d-*.webp (tools/itzuv_3d.py).
"""
import re

# עשרת דפי הפיילוט: איור לכל אחד
PAGES = {
    "/kelim/briut/kaloriot/": "apple", "/kelim/briut/bmi/": "scale", "/kelim/cheshbon/shaar/dolar-leshekel/": "money",
    "/kelim/machshev/chatima/": "pen", "/kodesh/shabat/": "candles", "/kelim/tochen/hakraa/": "speaker",
    "/kelim/machshev/mi-mitkasher/": "phone", "/kodesh/tehillim/shem/": "book", "/kelim/shiduchim/kartis/": "card",
}
# לפי תחום; הראשון שמתאים קובע
GROUPS = [
    (r"/(hadpasa|mismach|bakasha)/", "printer"),
    (r"/(shir|karaoke)/", "music"),
    (r"/(herayon|horut)/", "baby"),
    (r"/(kesef|cheshbon|avoda|atzmaim|asakim)/|^/(kesef|esek)/", "money"),
    (r"/(eruim|pirgun)/", "party"),
    (r"^/(kodesh|mohel)/", "book"),
    (r"^/limudim/", "school"),
    (r"^/bait/|/rechev/|/miluim/", "house"),
    (r"/(tiyulim)/", "compass"),
    (r"/(briut|shikum|nefesh|tipul-post-trauma|kesharim|shiduchim|mishpacha)/|^/nefesh/", "heart"),
    (r"/(machshev|tichnut|claude|claude-kvutza|prompts|bonei-atarim|botim)", "screen"),
    (r"/(android|iphone|apps)/", "phone"),
    (r"/(tochen|madrichim|chashiva)/", "bulb"),
]
CALM = re.compile(r"^/(nefesh|horim|mohel)/|^/kelim/(shiduchim|briut|shikum|herayon|tipul-post-trauma)|^/kodesh/tahara/|azkara|avel|shiva|levaya|kadish|rega|tmicha|nefesh|post-trauma|halom-krav")
LANG = re.compile(r"/(en|fr|ru|es)/")


def art(url_path):
    if url_path == "/kelim/tamlul/":
        return "/assets/tamlul-3d-mic.webp", 640, 400
    plain = LANG.sub("/", url_path)
    name = PAGES.get(url_path) or next((n for rx, n in GROUPS if re.search(rx, plain)), "star")
    return f"/assets/i3d-{name}.webp", 440, 300


def apply(url_path, html, meta):
    if not meta.get("tool") or "<main" not in html:
        return html
    cls = "hk-iz"
    if CALM.search(url_path):
        cls += " hk-calm"
    if url_path == "/kelim/tamlul/":
        cls += " hk-iz-tamlul"
    html, n = re.subn(r'<body class="([^"]*)"', rf'<body class="\1 {cls}"', html, count=1)
    if not n:
        return html
    hero = re.search(r'<header\b[^>]*\bclass="[^"]*\bk-hero\b[^"]*"[^>]*>', html)
    if hero:
        src, w, h = art(url_path)
        img = f'\n<img class="hk-art no-print" src="{src}" width="{w}" height="{h}" alt="" decoding="async">'
        html = html[:hero.end()] + img + html[hero.end():]
    return html.replace("</head>", '<link rel="stylesheet" href="/assets/itzuv.css"><script src="/assets/itzuv.js" defer></script></head>', 1)
