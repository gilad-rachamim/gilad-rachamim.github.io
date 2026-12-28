"""העיצוב המאושר (26.12.2026) על כל דפי הכלים: איור תלת-ממד לפי תחום, פס התקדמות, דפדוף כרטיסים.

הוספה בזמן בנייה בלבד, על כל דף באתר עם <main>, חוץ מדפים של בעלי עסקים ודפי עזר (SKIP); שום טקסט לא משתנה. העיצוב: assets/itzuv.css|js.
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
# דפים של אנשים ועסקים (kelim/b, demo) ודפי עזר פנימיים נשארים כמו שהם
SKIP = re.compile(r"^/(kelim/b|demo|go|k|s|my-status|tzav)/")
HOME = re.compile(r"^(/kelim|/mohel)?(/(en|fr|ru|es|pt))?/$")
LANG = re.compile(r"/(en|fr|ru|es|pt)/")


def art(url_path):
    if url_path == "/kelim/tamlul/":
        return "/assets/tamlul-3d-mic.webp", 640, 400
    plain = LANG.sub("/", url_path)
    name = PAGES.get(url_path) or next((n for rx, n in GROUPS if re.search(rx, plain)), "star")
    return f"/assets/i3d-{name}.webp", 440, 300


def apply(url_path, html, meta):
    if SKIP.search(url_path) or "<main" not in html or 'http-equiv="refresh"' in html:
        return html
    cls = "hk-iz"
    if CALM.search(url_path):
        cls += " hk-calm"
    if url_path == "/kelim/tamlul/":
        cls += " hk-iz-tamlul"
    m = re.search(r"<body\b([^>]*)>", html)
    if not m:
        return html
    attrs = m[1]
    attrs = re.sub(r'\sclass="([^"]*)"', lambda c: f' class="{c[1]} {cls}"', attrs, count=1) if ' class="' in attrs else f'{attrs} class="{cls}"'
    html = html[:m.start()] + f"<body{attrs}>" + html[m.end():]
    # בדפי הרשמה האיור היה מוריד את הטופס; בדפי הבית ובפתיח עם תמונה משלו הוא מיותר
    own = re.search(r'<header\b[^>]*\bclass="[^"]*hero[^"]*"[^>]*>(?:(?!</header>).)*?(?:<img\b|<picture\b|<video\b|<canvas\b|role="img")', html, re.S)
    if not (own or HOME.search(url_path) or url_path.startswith("/matana/")):
        hero = re.search(r'<header\b[^>]*\bclass="(?:[^"]*\s)?(?:k-)?hero(?:\s[^"]*)?"[^>]*>', html)
        if hero:
            at = hero.end()
        else:
            h1 = html.find("<h1", html.find("<main"))
            at = h1 if h1 >= 0 else None
        if at is not None:
            src, w, h = art(url_path)
            html = html[:at] + f'\n<img class="hk-art no-print" src="{src}" width="{w}" height="{h}" alt="" decoding="async">\n' + html[at:]
    return html.replace("</head>", '<link rel="stylesheet" href="/assets/itzuv.css"><script src="/assets/itzuv.js" defer></script></head>', 1)
