#!/usr/bin/env python3
"""מחולל דף האפליקציות והבלוקים של Google Play, מתוך tools/apps_data.json.

    python -X utf8 tools/apps_pages.py            # כותב את src/pages (בלי רשת, בלי PIL; build.py מריץ את זה לבד)
    python -X utf8 tools/apps_pages.py --icons    # גם מייצר אייקונים וצילומים מקובצי המקור (כל האפליקציות)
    python -X utf8 tools/apps_pages.py --verify   # בודק ברשת שכל קישור לחנות באתר הבנוי מחזיר 200

אפליקציה חדשה: tools/apps_add.py. מעבר מבדיקה לחנות: tools/apps_live_check.py --write.
הדף הצרפתי: תבנית tools/apps_fr_template.html והשדה fr בכל אפליקציה. קישור לחנות נוצר רק לאפליקציה במצב live.
"""
import datetime
import html
import io
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "apps_data.json"
ICONS = ROOT / "assets" / "apps"
APPS_PAGE = ROOT / "src" / "pages" / "kelim" / "apps" / "index.html"
FR_PAGE = APPS_PAGE.parent / "fr" / "index.html"
RATE_PAGE = ROOT / "src" / "pages" / "kelim" / "dargu" / "index.html"
FR_TEMPLATE = ROOT / "tools" / "apps_fr_template.html"
HOME = ROOT / "src" / "pages" / "kelim" / "index.html"
NEW_DAYS = 30
STRIP_MAX = 8
SCHEMA_CAT = {"kodesh": "LifestyleApplication", "kesef": "FinanceApplication",
              "mishpacha": "EntertainmentApplication", "kehila": "UtilitiesApplication"}
SLOGAN = "בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות"
esc = html.escape
# מקור הצילום: העיצוב החדש, ואם אין אז תיקיית החנות
SHOT_SOURCES = ("~/kelim-android/theme/store-shots/{}/shot-1.png", "~/kelim-android/store/{}/shot-1.png")
CAT_H = {"kodesh": "אפליקציות יהודיות לאנדרואיד: תפילה, ברכות וימי זיכרון",
         "kesef": "אפליקציות שימושיות בעברית: כסף ושעות עבודה",
         "mishpacha": "אפליקציות בעברית לבית ולמשפחה",
         "kehila": "אפליקציות ישראליות לקהילה ולמילואים"}


def shot_path(app):
    return ICONS / f"shot-{app['slug']}.webp"


def webp_size(path):
    """רוחב וגובה מכותרת הקובץ, בלי PIL (אין אותו ב-CI)."""
    h = path.read_bytes()[:30]
    if h[:4] != b"RIFF" or h[8:12] != b"WEBP":
        raise SystemExit(f"לא קובץ webp: {path.name}")
    kind = h[12:16]
    if kind == b"VP8 ":
        return int.from_bytes(h[26:28], "little") & 0x3FFF, int.from_bytes(h[28:30], "little") & 0x3FFF
    if kind == b"VP8L":
        n = int.from_bytes(h[21:25], "little")
        return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1
    return int.from_bytes(h[24:27], "little") + 1, int.from_bytes(h[27:30], "little") + 1


def shot_tag(app, cls, alt):
    p = shot_path(app)
    if not p.is_file():
        return ""
    w, h = webp_size(p)
    return (f'<img class="{cls}" src="/assets/apps/{p.name}" width="{w // 2}" height="{h // 2}" loading="lazy" '
            f'decoding="async" alt="{esc(alt)}">')


def shot(app):
    tag = shot_tag(app, "ap-shot", "צילום מסך מהאפליקציה " + app["name"])
    return "\n  " + tag if tag else ""


def load():
    return json.loads(DATA.read_text(encoding="utf-8"))


def play_url(app, medium):
    if app["status"] != "live":
        raise ValueError(f"אין קישור לחנות לאפליקציה שאינה חיה: {app['slug']}")
    return (f"https://play.google.com/store/apps/details?id=com.hakelim.{app['slug']}"
            f"&referrer=utm_source%3Dhakelim%26utm_medium%3D{medium}%26utm_campaign%3D{app['slug']}_app")


def dl_attrs(app, medium, where):
    return (f'href="{esc(play_url(app, medium))}" target="_blank" rel="noopener" '
            f'data-app-dl="{app["slug"]}" data-mv="app_{app["slug"]}_{where}"')


def icon(app, size, alt):
    s = app["slug"]
    return (f'<img src="/assets/apps/icon-{s}-96.webp" srcset="/assets/apps/icon-{s}-96.webp 1x, '
            f'/assets/apps/icon-{s}-192.webp 2x" width="{size}" height="{size}" loading="lazy" decoding="async" alt="{esc(alt)}">')


def is_new(app):
    return bool(app["live_since"]) and (datetime.date.today() - datetime.date.fromisoformat(app["live_since"])).days < NEW_DAYS


def all_flag(apps, flag):
    return bool(apps) and all(a["flags"].get(flag) for a in apps)


def promise(live):
    """הסיסמה המלאה רק אם ארבעת הדגלים אומתו לכל האפליקציות החיות."""
    if all(all_flag(live, f) for f in ("free", "unlimited", "no_signup", "no_ads")):
        return SLOGAN
    parts = ["בחינם"]
    if all_flag(live, "no_signup"):
        parts.append("בלי הרשמה")
    if all_flag(live, "no_ads"):
        parts.append("בלי פרסומות")
    return ", ".join(parts)


def count_he(n):
    return "אפליקציה אחת" if n == 1 else f"{n} אפליקציות"


def tags(app):
    f, out = app["flags"], []
    if f.get("free"):
        out.append("בחינם")
    if f.get("no_ads"):
        out.append("בלי פרסומות")
    if f.get("no_signup"):
        out.append("בלי הרשמה")
    if f.get("offline") == "after_first":
        out.append("בלי אינטרנט אחרי פתיחה ראשונה")
    elif f.get("offline"):
        out.append("עובד בלי אינטרנט")
    return '<ul class="ap-tags">' + "".join(f"<li>{t}</li>" for t in out) + "</ul>"


def split(apps):
    live = sorted([a for a in apps if a["status"] == "live"], key=lambda a: a["live_since"], reverse=True)
    return live, [a for a in apps if a["status"] == "soon"], [a for a in apps if a["status"] == "testing"]


# 19.12.2026 (גילעד): הייחוד בולט – כל האפליקציות בחינם, בלי הגבלה, הרשמה ופרסומות. מדבר רק על האפליקציות (באתר יש גם קורס וחנות).
FREE_CSS = ("<style>.ap-free{max-width:66rem;width:calc(100% - 1.2rem);box-sizing:border-box;margin:1rem auto;padding:1.4rem 1rem;border-radius:20px;background:#3b0d8f;color:#fff;text-align:center}"
            ".ap-free h2{margin:0 0 .8rem;color:#fff;font-size:clamp(1.55rem,6.5vw,2.4rem);line-height:1.25}"
            ".ap-free ul{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;list-style:none;margin:0 auto .8rem;padding:0;max-width:34rem}"
            ".ap-free li{margin:0;background:#ffd23f;color:#1f1300;border-radius:14px;padding:.6rem .3rem;font-weight:900;font-size:clamp(1.1rem,5vw,1.45rem)}"
            ".ap-free p{margin:.4rem auto;max-width:38rem;color:#fff;font-weight:700;line-height:1.55}"
            ".ap-free small{display:block;margin-top:.5rem;color:#e9ddff;font-size:.85rem}"
            ".ap-free a{display:inline-block;margin-top:.5rem;padding:.7rem 1.4rem;border-radius:99px;background:#fff;color:#3b0d8f;font-weight:900;text-decoration:none}</style>")


def free_block(live, button):
    if not all(all_flag(live, f) for f in ("free", "unlimited", "no_signup", "no_ads")):
        return ""
    chips = "".join(f"<li>{t}</li>" for t in SLOGAN.split(", "))
    notes = " ".join(a["limit_note"] for a in live if a.get("limit_note"))
    notes = f"\n  <small>{esc(notes)}</small>" if notes else ""
    link = '\n  <a href="/kelim/apps/" data-mv="apps_free">לכל האפליקציות ←</a>' if button else ""
    return f'''
{FREE_CSS}
<section class="ap-free ap-promo no-app no-print" aria-labelledby="ap-free-h">
  <h2 id="ap-free-h">תוכן שימושי וחשוב, וכל האפליקציות שלנו בחינם לגמרי</h2>
  <ul>{chips}</ul>
  <p>בלי לשלם, בלי להשאיר פרטים ובלי פרסומות באמצע. מיזם חסד, בלי כוונת רווח.</p>{link}{notes}
</section>
'''


# ---------- דף האפליקציות ----------

# 20.12.2026 (גילעד): עיצוב צבעוני, מעבר בין אפליקציות, ומסך לכל אפליקציה (#app-slug, assets/apps-hub.js). בלי כתובות חדשות.
FILTERS = (("all", "הכול"), ("kodesh", "יהדות ולימוד"), ("kesef", "כסף ועבודה"),
           ("mishpacha", "בית ומשפחה"), ("kehila", "קהילה ושימושי"))
CALL_H = "אם יש אפליקציה שלוקחת לכם כסף היום – דברו איתי ואשתדל להכין לכם חלק מהמיזם"
CALL_WA = "https://wa.me/972584049049?text=" + urllib.parse.quote("שלום גילעד רחמים, יש אפליקציה שאני משלם עליה, ורציתי לדבר איתך: ")


def shot_img(app, cls):
    return shot_tag(app, cls, "צילום מסך מהאפליקציה " + app["name"])


def open_link(a, label, cls):
    return f'<a class="{cls}" href="#app-{a["slug"]}" data-app-open="{a["slug"]}" aria-label="{esc(label + ": " + a["name"])}">{label}</a>'


def join_url(a):
    return f"https://play.google.com/apps/testing/com.hakelim.{a['slug']}"


def card_live(a):
    site = f'<a class="ap-site" href="{a["tool"]}">לגרסה באתר</a>' if a["tool"] else ""
    new = '<span class="ap-new">חדש!</span>\n      ' if is_new(a) else ""
    return f'''    <li class="ap-card" style="--ap:{a["color"]}" data-cat="{a["cat"]}">
      {new}{icon(a, 72, "אייקון האפליקציה " + a["name"])}
      <h3>{esc(a["name"])}</h3>
      <p>{esc(a["line"])}</p>
      {tags(a)}
      <a class="ap-dl" {dl_attrs(a, "apps_page", "apps")} aria-label="להורדה מ-Google Play: {esc(a["name"])}"><span aria-hidden="true">▶</span> להורדה מ-Google Play</a>
      <div class="ap-links">{open_link(a, "על האפליקציה", "ap-more")}{site}</div>
    </li>'''


def is_testing(a):
    """אפשר להצטרף כבודקים: רק למי שעוד לא בחנות."""
    return a["status"] == "testing" or (a["status"] == "soon" and bool(a.get("join")))


def card_soon(a):
    join = (f'\n      <a class="ap-dl" href="{join_url(a)}" target="_blank" rel="noopener" data-mv="apps_join" '
            f'aria-label="להצטרף כבודקים: {esc(a["name"])}">להצטרף כבודקים</a>') if is_testing(a) else ""
    site = f'<a class="ap-site" href="{a["tool"]}" aria-label="בינתיים, באתר: {esc(a["name"])}">בינתיים, באתר</a>' if a["tool"] else ""
    return f'''    <li class="ap-card is-soon" style="--ap:{a["color"]}" data-cat="{a["cat"]}">
      <span class="ap-new">{"בבדיקה" if is_testing(a) else "בקרוב"}</span>
      {icon(a, 56, "אייקון האפליקציה " + a["name"])}
      <h3>{esc(a["name"])}</h3>
      <p>{esc(a["line"])}</p>{join}
      <div class="ap-links">{open_link(a, "על האפליקציה", "ap-more")}{site}</div>
    </li>'''


def showcase(apps):
    items = "\n".join(
        f'    <li data-cat="{a["cat"]}" style="--ap:{a["color"]}"><a href="#app-{a["slug"]}" data-app-open="{a["slug"]}">'
        f'{shot_img(a, "ap-phone")}<b>{esc(a["name"])}</b></a></li>'
        for a in apps if shot_path(a).is_file())
    return f'''<section class="ap-show ap-wide" aria-labelledby="ap-show-h">
  <h2 id="ap-show-h">החליקו ובחרו אפליקציה</h2>
  <ul class="ap-strip-shots" tabindex="0" aria-label="תצוגת האפליקציות, גלילה לצדדים">
{items}
  </ul>
</section>'''


def screens_data(apps):
    out = []
    for a in apps:
        d = {"s": a["slug"], "n": a["name"], "l": a["line"], "c": a["color"], "a": a.get("about", ""),
             "t": re.findall(r"<li>(.*?)</li>", tags(a)), "site": a["tool"],
             "shot": shot_path(a).is_file(), "note": a.get("limit_note", "")}
        if a["status"] == "live":
            d["dl"] = play_url(a, "apps_screen")
        elif is_testing(a):
            d["join"] = join_url(a)
        out.append(d)
    return json.dumps(out, ensure_ascii=False).replace("</", "<\\/")


SCREEN = '''<dialog class="ap-screen" id="ap-screen" aria-labelledby="ap-s-name">
  <div class="ap-s-top"><button type="button" data-ap="close">✕ לכל האפליקציות</button><span id="ap-s-count" aria-live="polite"></span></div>
  <div class="ap-s-body" id="ap-s-body">
    <img class="ap-s-icon" id="ap-s-icon" src="/assets/icon-kelim-192.png" width="96" height="96" alt="">
    <h2 id="ap-s-name" tabindex="-1">אפליקציה</h2>
    <p class="ap-s-line" id="ap-s-line"></p>
    <ul class="ap-s-tags" id="ap-s-tags"></ul>
    <a class="ap-s-main" id="ap-s-main" href="#live" target="_blank" rel="noopener">להורדה</a>
    <img class="ap-s-shot" id="ap-s-shot" src="/assets/icon-kelim-192.png" width="270" height="480" loading="lazy" alt="">
    <p id="ap-s-about"></p>
    <p id="ap-s-note"></p>
    <a class="ap-s-site" id="ap-s-site" href="/kelim/">לגרסה באתר</a>
    <p class="ap-s-chesed">מיזם הכלים של גילעד רחמים. מיזם חסד, בלי כוונת רווח.</p>
  </div>
  <div class="ap-s-nav"><button type="button" data-ap="prev">→ <span id="ap-s-prev"></span></button><button type="button" data-ap="next"><span id="ap-s-next"></span> ←</button></div>
</dialog>'''


def faq(live, coming):
    no_data = [a["name"] for a in live if a.get("no_data")]
    notes = " ".join(a["privacy_note"] for a in live if a.get("privacy_note"))
    privacy = "אין חשבון ואין סיסמה אצלנו. "
    if no_data:
        privacy += f"בדף החנות של {', '.join(no_data)} מוצהר שלא נאספים נתונים. "
    if notes:
        privacy += notes + " "
    privacy += "הפירוט לכל אפליקציה נמצא בחנות תחת אבטחת נתונים, ובדף הפרטיות שלנו."
    free = "כן. בלי תשלום" + (" ובלי פרסומות" if all_flag(live, "no_ads") else "") + \
           ". זה מיזם חסד, בלי כוונת רווח, של גילעד רחמים, נכה צה\"ל."
    q = [
        ("האפליקציות באמת בחינם?", free),
        ("האפליקציות ישראליות?", "כן. הן נבנו בישראל, בעברית ומימין לשמאל, על ידי גילעד רחמים, במסגרת מיזם הכלים."),
        ("איך מורידים?", "לוחצים על \"להורדה מ-Google Play\", נפתחת החנות בטלפון, ולוחצים על התקנה. אין צורך לפתוח חשבון אצלנו."),
        ("מה ההבדל בין האפליקציה לאתר?", "יש דברים שדפדפן לא יודע לעשות היטב: ווידג'ט במסך הבית, התראה בזמן, מסך שנשאר דלוק ועבודה בלי אינטרנט. לכן בנינו אפליקציות נפרדות, והאתר נשאר פתוח לכולם."),
        ("יש גרסה לאייפון?", "כרגע אנדרואיד בלבד. באייפון משתמשים באותם כלים בדפדפן, בכתובת hakelim.com, ואפשר להוסיף אותם למסך הבית."),
        ("האפליקציות אוספות מידע עליי?", privacy),
    ]
    if coming:
        q.append(("מתי יעלו שאר האפליקציות?", "הן בבדיקה של גוגל, ויעלו לחנות אחרי שיאושרו. הדף הזה מתעדכן, אז כדאי לחזור אליו."))
    else:
        q.append(("אפשר להציע אפליקציה שחסרה?", "כן. כותבים בדף הבקשות מה היה עוזר לכם, ומה שאפשר לבנות נבנה, בחינם, לכולם."))
    return q


def ld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") + "</script>"


def description(live):
    return (f"אפליקציות ישראליות לאנדרואיד: {len(live)} אפליקציות בעברית {promise(live)}. "
            "מורידים מ-Google Play ומתחילים מיד. מיזם הכלים של גילעד רחמים.")


def join_block(testing):
    if not testing:
        return ""
    links = "\n".join(
        f'    <a href="https://play.google.com/apps/testing/com.hakelim.{a["slug"]}" target="_blank" rel="noopener" data-mv="apps_join"><span class="badge">להצטרפות</span><b>{esc(a["name"])}</b><span>{esc(a["line"])}</span></a>'
        for a in testing)
    return f'''
<section class="k-sec">
<details id="join" class="ap-join">
  <summary>רוצים לעזור? מצטרפים כבודקים לאפליקציות הבאות</summary>
  <p class="lead2"><b>קודם כול, הג'ימייל:</b> משתמשים בחשבון הג'ימייל שמחובר לחנות Google Play בטלפון. אותו חשבון בדיוק, אחרת הקישור יגיד שהאפליקציה לא זמינה.</p>
  <div class="dom">
    <a href="https://groups.google.com/g/hakelim-testers" target="_blank" rel="noopener" data-mv="apps_group"><span class="badge">צעד 1</span><b>מצטרפים לקבוצת הבודקים</b><span>פותחים ולוחצים על הצטרפות לקבוצה. פעם אחת בלבד, והיא משמשת לכל האפליקציות.</span></a>
    <a href="#join-apps"><span class="badge">צעד 2</span><b>פותחים קישור של אפליקציה</b><span>בוחרים למטה את האפליקציה, ולוחצים על הקישור. נפתח דף של גוגל.</span></a>
    <a href="#join-video"><span class="badge">צעד 3</span><b>לוחצים על להפוך לבודק</b><span>מחכים כמה שניות, לוחצים על הקישור להורדה בחנות, ומתקינים.</span></a>
  </div>
  <div class="dom" id="join-apps" style="margin-top:14px">
{links}
  </div>
  <div id="join-video" style="margin-top:18px;text-align:center">
    <video controls playsinline preload="none" poster="/assets/video/tester-join.jpg" style="max-width:100%;width:340px;border-radius:14px;background:#000" aria-label="סרטון: איך מצטרפים כבודק, חצי דקה"><source src="/assets/video/tester-join.mp4" type="video/mp4"></video>
    <p class="disclaimer">סרטון של חצי דקה: איך מצטרפים כבודק.</p>
  </div>
</details>
</section>
<script>if(location.hash==='#join')document.getElementById('join').open=true</script>
'''


def apps_page(apps):
    live, soon, testing = split(apps)
    if not live:
        raise SystemExit("אין אף אפליקציה חיה – לא בונים את הדף")
    n, slogan = len(live), promise(live)
    coming = soon + testing
    q = faq(live, coming)
    title = f"אפליקציות ישראליות בחינם: {n} אפליקציות בעברית בלי פרסומות | הכלים של גילעד רחמים"
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in q]}
    list_ld = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": i, "item": {
            "@type": "SoftwareApplication", "name": a["name"], "operatingSystem": "ANDROID",
            "applicationCategory": SCHEMA_CAT[a["cat"]],
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "ILS"},
            "installUrl": f"https://play.google.com/store/apps/details?id=com.hakelim.{a['slug']}",
            "image": f"https://hakelim.com/assets/apps/icon-{a['slug']}-192.webp"}}
        for i, a in enumerate(live, 1)]}
    meta = {"site": "kelim", "nav": "tchumim", "tool": "apps_home", "title": title,
            "description": description(live),
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/apps.css"><script src="/assets/apps-hub.js" defer></script>' + ld(faq_ld) + ld(list_ld),
            "og_title": "חדש! האפליקציות שלנו ב-Google Play, בחינם", "priority": "0.9",
            "crumbs": [["האפליקציות שלנו", None]]}
    stock = f"{count_he(n)} של מיזם הכלים של גילעד רחמים כבר בחנות" + (f", ועוד {len(coming)} בדרך" if coming else "")
    soon_sec = ""
    if coming:
        soon_sec = f'''
<section class="k-sec ap-wide" id="soon" aria-labelledby="soon-h">
  <h2 id="soon-h">בדרך לחנות: עולות בקרוב</h2>
  <p class="lead2">האפליקציות האלה בבדיקה. ברגע שגוגל מאשרת הן עוברות לכאן למעלה, ובינתיים אפשר לעזור ולהצטרף כבודקים.</p>
  <ul class="ap-grid ap-small">
{chr(10).join(card_soon(a) for a in coming)}
  </ul>
</section>
'''
    chips = "".join(f'<button type="button" data-filter="{k}" aria-pressed="{"true" if k == "all" else "false"}">{v}</button>' for k, v in FILTERS)
    groups = []
    for cat, head in CAT_H.items():
        items = "\n\n".join(
            f'  <h3>{esc(a.get("about_h") or a["name"])}</h3>\n  <p>{esc(a.get("about") or a["line"])}' +
            (f' <a class="gold" href="{a["tool"]}">{esc(a["name"])} באתר</a>.' if a["tool"] else "") + "</p>" +
            shot(a) +
            f'\n  <p><a class="gold" {dl_attrs(a, "apps_page", "apps_text")}>להורדת {esc(a["name"])} מ-Google Play</a></p>'
            for a in live if a["cat"] == cat)
        if items:
            groups.append(f"  <h2>{head}</h2>\n{items}")
    abouts = "\n\n".join(groups)
    privacy = dict(q)["האפליקציות אוספות מידע עליי?"].replace(" ובדף הפרטיות שלנו.", ' וב<a class="gold" href="/kelim/pratiut/">דף הפרטיות</a> שלנו.')
    faqs = "\n".join(f"  <details><summary>{esc(a)}</summary><p>{esc(b)}</p></details>" for a, b in q)
    body = f'''<!-- נוצר על ידי tools/apps_pages.py – לא לערוך ביד -->
<header class="k-hero ap-hero">
  <h1>אפליקציות ישראליות בחינם – {n} אפליקציות בעברית לאנדרואיד</h1>
  <p class="sub">{stock}. מתקינים בלחיצה, כמו כל אפליקציה. {slogan}.</p>
  <div class="actions">
    <a class="btn btn-gold" href="#live">להורדה מ-Google Play</a>
    <a class="btn btn-line" href="#" data-share-tool="wa" data-text="האפליקציות של מיזם הכלים כבר ב-Google Play, בחינם:" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח לחברים</a>
  </div>
</header>
{showcase(live + coming)}
<section class="ap-call ap-wide no-print" aria-labelledby="ap-call-h">
  <h2 id="ap-call-h">{CALL_H}</h2>
  <p>כתבו לי איזו אפליקציה ומה אתם צריכים ממנה. מיזם חסד, בלי כוונת רווח.</p>
  <a class="ap-call-btn" href="{CALL_WA}" target="_blank" rel="noopener" data-mv="apps_call_wa">לדבר איתי בווטסאפ</a>
  <a class="ap-call-alt" href="/kelim/bakasha/" data-mv="apps_call_form">או לכתוב בטופס הבקשות</a>
</section>
{free_block(live, False)}
<nav class="ap-filters no-print" aria-label="סינון אפליקציות לפי תחום">{chips}</nav>
<p class="ap-status" id="ap-status" role="status"></p>
<section class="k-sec ap-wide" id="live" aria-labelledby="live-h">
  <span id="apps"></span>
  <h2 id="live-h">חדש! כבר ב-Google Play</h2>
  <ul class="ap-grid">
{chr(10).join(card_live(a) for a in live)}
  </ul>
  <p class="no-print"><a class="gold" href="/kelim/dargu/" data-ft="apps_dargu">כבר השתמשתם? דקה של חסד: לדרג ולעקוב</a></p>
</section>
{soon_sec}
<script type="application/json" id="ap-data">{screens_data(live + coming)}</script>
{SCREEN}
<section class="k-sec" aria-labelledby="mi-h">
  <h2 id="mi-h">מי בנה את זה, ולמה בחינם</h2>
  <p class="lead2">אני גילעד רחמים, נכה צה"ל. נפצעתי בחאן יונס, ובזמן השיקום התחלתי לבנות כלים קטנים שהיו חסרים לי. היום זה מיזם חסד: הכול בחינם, לכל אחד, בלי הרשמה ובלי פרסומות. האפליקציות הן הדרך להביא את הכלים הכי שימושיים אל מסך הבית של הטלפון.</p>
  <p class="lead2">אני מחבר שלושה ספרים: <a class="gold" href="/kelim/chanut/sefer-halom-krav/">אל תגידו לי שזה נגמר</a>, <a class="gold" href="/kelim/chanut/sefer-kesef-lezugot/">איך לחיות כמו מיליארדרים מגיל צעיר – לא חוסכים על החיים</a> ו<a class="gold" href="/kelim/chanut/hasuper-al-shebach/">הסופר-על שבך</a>.</p><p class="lead2">כחלק מהמיזם בניתי יותר מ-%APPS_MIN% אפליקציות חסד, בחינם ובלי פרסומות: %APPS_LIVE% מהן כבר ב-Google Play והשאר בדרך.</p><p class="lead2">לראות הכול: <a class="gold" href="/kelim/">כל הכלים</a> · <a class="gold" href="/kelim/apps/">האפליקציות</a> · <a class="gold" href="/kelim/chanut/">הספרים והחנות</a></p><p class="lead2">אני עושה את זה לבד. מי שרוצה לתמוך ולהיות חלק, מוזמן: <a class="gold" href="/kelim/shutafim/">שותפים במיזם</a>.</p>
  <div class="actions"><a class="btn btn-gold" href="/kelim/bakasha/">להציע אפליקציה או תכונה</a><a class="btn btn-line" href="/kelim/">לכל הכלים באתר</a></div>
</section>
{join_block([a for a in apps if is_testing(a)])}
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">אפליקציות בעברית לאנדרואיד: מה יש כאן</h2>
  <p>מי שמחפש אפליקציות ישראליות מוצא בדרך כלל רשימות של חברות גדולות, ומי שמחפש אפליקציות בעברית נתקל לא פעם בתרגום חלקי, בפרסומות ובבקשה להירשם. כאן הגישה הפוכה: {count_he(n)} שנבנו בישראל, בעברית ומימין לשמאל, וכל אחת עושה דבר אחד היטב. הן צמחו מתוך השימוש היומיומי של אדם שומר מצוות: ברכת המזון, תזכורת תפילין, רשימת קניות, הוצאות הבית, שעות עבודה ועוד.</p>
  <p>לכל אפליקציה יש כאן הסבר קצר, צילום מהמסך כשיש, וקישור ישיר לדף שלה ב-Google Play.</p>

{abouts}

  <h2>הורדת אפליקציות בחינם לאנדרואיד – בלי הרשמה ובלי פרסומות</h2>
  <p>ההורדה נעשית מהחנות הרשמית של גוגל בלבד, בלי קובצי APK מאתרים זרים ובלי לפתוח אצלנו חשבון. לוחצים על הקישור בטלפון, לוחצים על התקנה, ופותחים. אם אתם במחשב, אפשר להיכנס לחנות עם אותו חשבון ג'ימייל ולבחור להתקין בטלפון.</p>

  <h2>מה ההבדל בין האפליקציה לאתר</h2>
  <p>רוב הכלים שלנו פתוחים בדפדפן, ב<a class="gold" href="/kelim/">דף הבית של הכלים</a>, בלי להתקין כלום. אפליקציה שווה את ההתקנה כשצריך משהו שדפדפן מתקשה לתת: ווידג'ט במסך הבית, התראה בשעה קבועה, מסך שנשאר דלוק בזמן קריאה או עבודה בלי קליטה. מי שמשתמש בכלי פעם בכמה חודשים יסתדר מצוין עם האתר, ומי שפותח אותו כל יום ירוויח מהאייקון בטלפון.</p>

  <h2>איך בוחרים אפליקציה שאפשר לסמוך עליה</h2>
  <p>לפני שמתקינים אפליקציה כדאי לגלול בדף החנות אל אבטחת הנתונים, לראות אם יש סימון של מודעות או רכישות, ולבדוק אילו הרשאות היא מבקשת. מצאתם טעות בנוסח או בחישוב? כתבו לנו דרך <a class="gold" href="/kelim/bakasha/">דף הבקשות</a>. בענייני הלכה, מס ופנסיה האפליקציה היא כלי עזר בלבד, ולא תחליף לשאלת רב או לבדיקה של איש מקצוע.</p>

  <h2>פרטיות: מה האפליקציות יודעות עליכם</h2>
  <p>{privacy}</p>

  <h2>ומה עם אייפון?</h2>
  <p>האפליקציות הן לאנדרואיד בלבד. למשתמשי אייפון יש את אותם כלים בדפדפן, בלי התקנה, וגם <a class="gold" href="/kelim/iphone/">דף של כלים לאייפון</a>. בדפדפן אפשר להוסיף את האתר למסך הבית, והוא נפתח כמו אפליקציה.</p>

  <h2>כמה זה עולה?</h2>
  <p>כלום. {slogan}. מיזם חסד, בלי כוונת רווח. אם האפליקציות עזרו לכם, שלחו את הדף לחברים ולמשפחה, ואפשר גם להשאיר דירוג בחנות כדי שעוד אנשים ימצאו אותן.</p>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">שאלות ותשובות</h2>
{faqs}
</section>
'''
    return "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=1) + " -->\n" + body


# ---------- דף "דקה של חסד": דירוג בחנות ומעקב (/kelim/dargu/) ----------
# כללי Play: לא מבקשים מספר כוכבים, לא מציעים תמורה, ולא מזמינים לדרג את מי שלא השתמש.

FOLLOW = (("follow_ig", "https://www.instagram.com/hakelim.gilad/", "אינסטגרם"),
          ("follow_fb", "https://www.facebook.com/1394494510419888", "פייסבוק"),
          ("follow_youtube", "https://www.youtube.com/channel/UCOvIQu0Ha6vUeegvR-vK6-Q", "יוטיוב"),
          ("follow_tiktok", "https://www.tiktok.com/@hakelim.gilad", "טיקטוק"))


def rate_card(a):
    return f'''    <li class="ap-card" style="--ap:{a["color"]}">
      {icon(a, 72, "אייקון האפליקציה " + a["name"])}
      <h3>{esc(a["name"])}</h3>
      <a class="ap-dl" href="{esc(play_url(a, "dargu"))}" target="_blank" rel="noopener" data-ft="rate_{a["slug"]}" aria-label="לדרג ב-Google Play: {esc(a["name"])}">לדרג ב-Google Play</a>
    </li>'''


def rate_page(apps):
    live = split(apps)[0]
    meta = {"site": "kelim", "nav": "tchumim", "tool": "dargu",
            "title": "דקה של חסד: דרגו כאן את האפליקציות | הכלים של גילעד רחמים",
            "description": "השתמשתם באפליקציה של מיזם הכלים של גילעד רחמים? דרגו כאן בכנות ב-Google Play ועקבו ברשתות. זה עוזר לאחרים למצוא את הכלי.",
            "head": '<link rel="stylesheet" href="/assets/apps.css"><style>.rate-follow{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem}</style>',
            "no_chesed": True, "no_kurs": True, "no_rel": True, "priority": "0.4",
            "crumbs": [["דקה של חסד", None]]}
    follow = "\n".join(f'    <a class="btn btn-line" href="{url}" target="_blank" rel="noopener" data-ft="{ft}">לעקוב ב{name}</a>' for ft, url, name in FOLLOW)
    body = f'''<!-- נוצר על ידי tools/apps_pages.py – לא לערוך ביד -->
<header class="k-hero">
  <h1>השתמשתם? דקה של חסד</h1>
  <p class="sub">ספרו בכנות איך היה. זה עוזר לאחרים למצוא את הכלי</p>
</header>
<section class="k-sec ap-wide" aria-labelledby="rate-h">
  <h2 id="rate-h">איזו אפליקציה אתם מכירים?</h2>
  <p class="lead2">מתקינים, משתמשים, ואז לוחצים על הכוכבים בדף האפליקציה בחנות, לפי מה שחוויתם באמת. מדרגים רק אפליקציה שהשתמשתם בה. אין בזה שום תמורה, רק חסד.</p>
  <ul class="ap-grid">
{chr(10).join(rate_card(a) for a in live)}
  </ul>
</section>
<section class="k-sec" aria-labelledby="follow-h">
  <h2 id="follow-h">רוצים להישאר בקשר?</h2>
  <p class="lead2">מי שנוח לו, אפשר לעקוב אחרי המיזם ברשתות.</p>
  <div class="rate-follow">
{follow}
  </div>
</section>
<section class="k-sec no-print" aria-labelledby="share-h">
  <h2 id="share-h">מכירים מישהו שישמח לעזור?</h2>
  <div class="rate-follow"><a class="btn btn-gold" href="#" data-share-tool="wa" data-text="השתמשתם בכלים של מיזם הכלים של גילעד רחמים? דקה של חסד:" data-ft="share_dargu" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשתף את הדף בווטסאפ</a></div>
  <p class="lead2"><a class="gold" href="/kelim/apps/" data-ft="dargu_apps">עוד לא התקנתם? לכל האפליקציות</a></p>
</section>
'''
    return "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=1) + " -->\n" + body


# ---------- הדף הצרפתי (תבנית tools/apps_fr_template.html, טקסטים בשדה fr) ----------

FR_CAT_H = {"kodesh": "Applications juives pour Android : prière, bénédictions et jours du souvenir",
            "kesef": "Applications utiles en hébreu : argent et heures de travail",
            "mishpacha": "Applications en hébreu pour la maison et la famille",
            "kehila": "Applications israéliennes pour la communauté et les milouïm"}
FR_SITE = {"fr": "", "en": " (en anglais)", "he": " (en hébreu)"}


def fesc(text):
    return html.escape(text, quote=False)


def fr_promise(live):
    if all(all_flag(live, f) for f in ("free", "unlimited", "no_signup", "no_ads")):
        return "Gratuit, sans limite, sans inscription, sans publicité"
    parts = ["Gratuit"]
    if all_flag(live, "no_signup"):
        parts.append("sans inscription")
    if all_flag(live, "no_ads"):
        parts.append("sans publicité")
    return ", ".join(parts)


def fr_tags(app):
    f, out = app["flags"], []
    if f.get("free"):
        out.append("Gratuit")
    if f.get("no_ads"):
        out.append("Sans publicité")
    if f.get("no_signup"):
        out.append("Sans inscription")
    if f.get("offline") == "after_first":
        out.append("Sans Internet après la première ouverture")
    elif f.get("offline"):
        out.append("Fonctionne sans Internet")
    return '<ul class="ap-tags">' + "".join(f"<li>{t}</li>" for t in out) + "</ul>"


def fr_free(live):
    if not all(all_flag(live, f) for f in ("free", "unlimited", "no_signup", "no_ads")):
        return ""
    notes = " ".join(a["fr"]["limit_note"] for a in live if a["fr"].get("limit_note"))
    notes = f"\n  <small>{fesc(notes)}</small>" if notes else ""
    return f"""{FREE_CSS}
<section class="ap-free ap-promo no-app no-print" aria-labelledby="ap-free-h">
  <h2 id="ap-free-h">Des contenus utiles et importants, et toutes nos applications sont entièrement gratuites</h2>
  <ul><li>Gratuit</li><li>Sans limite</li><li>Sans inscription</li><li>Sans publicité</li></ul>
  <p>Rien à payer, aucune coordonnée à laisser et aucune publicité au milieu. Une initiative de hessed (bienfaisance), à but non lucratif.</p>{notes}
</section>"""


FR_FILTERS = (("all", "Tout"), ("kodesh", "Judaïsme et étude"), ("kesef", "Argent et travail"),
              ("mishpacha", "Maison et famille"), ("kehila", "Communauté et pratique"))
FR_CALL_H = "Si une application vous coûte de l’argent aujourd’hui, écrivez-moi et j’essaierai d’en préparer une partie pour vous dans le cadre du projet"
FR_CALL_WA = "https://wa.me/972584049049?text=" + urllib.parse.quote("Bonjour Gilad Rachamim, il y a une application que je paie, et je voudrais vous en parler : ")


def fr_open(a):
    label = "À propos de l’application"
    return f'<a class="ap-more" href="#app-{a["slug"]}" data-app-open="{a["slug"]}" aria-label="{esc(label + " : " + a["fr"]["name"])}">{label}</a>'


def fr_show(apps):
    items = "\n".join(
        f'    <li data-cat="{a["cat"]}" style="--ap:{a["color"]}"><a href="#app-{a["slug"]}" data-app-open="{a["slug"]}">'
        f'{shot_tag(a, "ap-phone", "Capture d’écran de l’application " + a["fr"]["name"])}<b>{fesc(a["fr"]["name"])}</b></a></li>'
        for a in apps if shot_path(a).is_file())
    return f'''<section class="ap-show ap-wide" aria-labelledby="ap-show-h">
  <h2 id="ap-show-h">Faites glisser et choisissez une application</h2>
  <ul class="ap-strip-shots" tabindex="0" aria-label="Aperçu des applications, défilement horizontal">
{items}
  </ul>
</section>'''


def fr_call():
    return f'''<section class="ap-call ap-wide no-print" aria-labelledby="ap-call-h">
  <h2 id="ap-call-h">{FR_CALL_H}</h2>
  <p>Écrivez de quelle application il s’agit et ce qu’il vous y faut. Un projet de bienfaisance, à but non lucratif.</p>
  <a class="ap-call-btn" href="{FR_CALL_WA}" target="_blank" rel="noopener" data-mv="apps_call_wa">M’écrire sur WhatsApp</a>
  <a class="ap-call-alt" href="/kelim/bakasha/en/" data-mv="apps_call_form">ou écrire dans le formulaire de demandes (en anglais)</a>
</section>'''


def fr_filters():
    buttons = "".join(f'<button type="button" data-filter="{k}" aria-pressed="{str(k == "all").lower()}">{v}</button>' for k, v in FR_FILTERS)
    return (f'<nav class="ap-filters no-print" aria-label="Filtrer les applications par thème">{buttons}</nav>\n'
            '<p class="ap-status" id="ap-status" role="status"></p>')


def fr_screen(apps):
    data = []
    for a in apps:
        f = a["fr"]
        d = {"s": a["slug"], "n": f["name"], "l": f["line"], "c": a["color"], "a": f.get("about", ""),
             "t": re.findall(r"<li>(.*?)</li>", fr_tags(a)), "site": f.get("site") or a["tool"],
             "shot": shot_path(a).is_file(), "note": f.get("limit_note", "")}
        if a["status"] == "live":
            d["dl"] = play_url(a, "apps_screen")
        elif is_testing(a):
            d["join"] = join_url(a)
        data.append(d)
    data = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    dialog = SCREEN
    for he, fr in (("✕ לכל האפליקציות", "✕ Toutes les applications"), (">אפליקציה</h2>", ">Application</h2>"), (">להורדה</a>", ">Télécharger</a>"),
                   (">לגרסה באתר</a>", ">Vers la version web</a>"),
                   ("מיזם הכלים של גילעד רחמים. מיזם חסד, בלי כוונת רווח.", "Le projet d’outils de Gilad Rachamim. Un projet de bienfaisance, à but non lucratif."),
                   ('data-ap="prev">→ ', 'data-ap="prev">← '), ('<span id="ap-s-next"></span> ←', '<span id="ap-s-next"></span> →')):
        dialog = dialog.replace(he, fr)
    return f'<script type="application/json" id="ap-data">{data}</script>\n{dialog}'


def fr_card(a):
    f = a["fr"]
    name = fesc(f["name"])
    site = ""
    if a["status"] == "live":
        if f.get("site"):
            site = f'\n      <a class="ap-site" href="{f["site"]}">Vers la version web{FR_SITE[f.get("site_lang", "he")]}</a>'
        new = '\n      <span class="ap-new">Nouveau !</span>' if is_new(a) else ""
        return f"""    <li class="ap-card" style="--ap:{a["color"]}" data-cat="{a["cat"]}">{new}
      {icon(a, 72, "Icône de l’application " + f["name"])}
      <h3>{name}</h3>
      <p>{fesc(f["line"])}</p>
      {fr_tags(a)}
      <a class="ap-dl" {dl_attrs(a, "apps_page", "apps")} aria-label="Télécharger sur Google Play : {name}"><span aria-hidden="true">▶</span> Télécharger sur Google Play</a>
      <div class="ap-links">{fr_open(a)}{site}</div>
    </li>"""
    # לפני החנות: הקישור לגרסה באתר לפי השדה fr, ואם אין אז לפי tool
    url = f.get("site") or a["tool"]
    if url:
        lang = f.get("site_lang", "he")
        label = "En attendant, sur le site" + ("" if url.startswith("https://") else FR_SITE[lang])
        site = f'\n      <a class="ap-site" href="{url}" aria-label="En attendant, sur le site : {name}">{label}</a>'
    return f"""    <li class="ap-card is-soon" style="--ap:{a["color"]}" data-cat="{a["cat"]}">
      <span class="ap-new">{"En test" if is_testing(a) else "Bientôt"}</span>
      {icon(a, 56, "Icône de l’application " + f["name"])}
      <h3>{name}</h3>
      <p>{fesc(f["line"])}</p>
      <div class="ap-links">{fr_open(a)}{site}</div>
    </li>"""


def fr_and(names):
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " et " + names[-1]


def fr_faq(live, coming):
    no_data = [a["fr"]["name"] for a in live if a.get("no_data")]
    notes = " ".join(a["fr"]["privacy_note"] for a in live if a["fr"].get("privacy_note"))
    privacy = "Nous n’avons ni compte ni mot de passe. "
    if no_data:
        privacy += f"Sur la page du store de {fr_and(no_data)}, il est déclaré qu’aucune donnée n’est collectée. "
    if notes:
        privacy += notes + " "
    privacy += "Le détail pour chaque application figure dans le store, sous « Sécurité des données », et dans notre page de confidentialité."
    q = [
        ("Les applications sont-elles vraiment gratuites ?", "Oui. Sans paiement" + (" et sans publicité" if all_flag(live, "no_ads") else "") +
         ". C’est une initiative de hessed, à but non lucratif, de Gilad Rachamim, invalide de Tsahal."),
        ("Les applications sont-elles israéliennes ?", "Oui. Elles ont été conçues en Israël, en hébreu et de droite à gauche, par Gilad Rachamim, dans le cadre de son projet d’outils."),
        ("Comment les télécharger ?", "Appuyez sur « Télécharger sur Google Play », le store s’ouvre sur le téléphone, puis appuyez sur Installer. Inutile de créer un compte chez nous."),
        ("Quelle différence entre l’application et le site ?", "Il y a des choses qu’un navigateur ne fait pas bien : un widget sur l’écran d’accueil, une alerte à l’heure, un écran qui reste allumé et un fonctionnement sans Internet. C’est pourquoi nous avons créé des applications séparées, et le site reste ouvert à tous."),
        ("Existe-t-il une version iPhone ?", "Pour l’instant, Android uniquement. Sur iPhone, utilisez les mêmes outils dans le navigateur, à l’adresse hakelim.com, et ajoutez-les à l’écran d’accueil."),
        ("Les applications collectent-elles des informations sur moi ?", privacy),
    ]
    if coming:
        q.append(("Quand les autres applications arriveront-elles ?", "Elles sont en cours d’examen par Google et arriveront dans le store après leur approbation. Cette page est mise à jour, revenez la consulter."))
    return q


def fr_page(apps):
    live, soon, testing = split(apps)
    coming = soon + testing
    n, m, slogan = len(live), len(coming), fr_promise(live)
    q = fr_faq(live, coming)
    stock = (f"{n} application du projet d’outils de Gilad Rachamim est déjà dans le store" if n == 1 else
             f"{n} applications du projet d’outils de Gilad Rachamim sont déjà dans le store")
    if m:
        stock += ", et 1 autre arrive" if m == 1 else f", et {m} autres arrivent"
    join = "\n".join(
        f'    <a href="{join_url(a)}" target="_blank" rel="noopener" data-mv="apps_join"><span class="badge">Rejoindre</span><b>{fesc(a["fr"]["name"])}</b><span>{fesc(a["fr"]["line"])}</span></a>'
        for a in apps if is_testing(a))
    groups = []
    for cat, head in FR_CAT_H.items():
        items = []
        for a in live:
            if a["cat"] != cat:
                continue
            f = a["fr"]
            name = fesc(f["name"])
            text = fesc(f.get("about") or f["line"])
            if f.get("site"):
                label = fesc(f.get("site_text") or f["name"] + " sur le site") + FR_SITE[f.get("site_lang", "he")]
                text += f' <a class="gold" href="{f["site"]}">{label}</a>.'
            pic = shot_tag(a, "ap-shot", "Capture d’écran de l’application " + f["name"])
            pic = "\n  " + pic if pic else ""
            items.append(f'  <h3>{fesc(f.get("about_h") or f["name"])}</h3>\n  <p>{text}</p>{pic}\n'
                         f'  <p><a class="gold" {dl_attrs(a, "apps_page", "apps_text")}>Télécharger {name} sur Google Play</a></p>')
        if items:
            groups.append(f"  <h2>{head}</h2>\n" + "\n\n".join(items))
    privacy = fesc(q[5][1]).replace("notre page de confidentialité.",
                                    'notre <a class="gold" href="/kelim/pratiut/">page de confidentialité (en hébreu)</a>.')
    values = {
        "N_APPLIS": "1 appli" if n == 1 else f"{n} applis",
        "N_APPS": "1 application" if n == 1 else f"{n} applications",
        "STOCK": stock + ".", "SLOGAN": slogan, "SLOGAN_F": slogan.replace("Gratuit", "Gratuites", 1), "FREE": fr_free(live),
        "LIVE_CARDS": "\n".join(fr_card(a) for a in live),
        "SOON_CARDS": "\n".join(fr_card(a) for a in coming),
        "SHOW": fr_show(live + coming), "CALL": fr_call(), "FILTERS": fr_filters(), "SCREEN": fr_screen(live + coming),
        "JOIN_LINKS": join, "ABOUTS": "\n\n".join(groups), "PRIVACY": privacy,
        "FAQS": "\n".join(f"  <details><summary>{fesc(a)}</summary><p>{fesc(b)}</p></details>" for a, b in q),
    }
    body = FR_TEMPLATE.read_text(encoding="utf-8")
    for key, on in (("coming", bool(coming)), ("join", bool(join))):
        body = re.sub(rf"<!--if:{key}-->\n(.*?)<!--endif-->\n", lambda mm: mm.group(1) if on else "", body, flags=re.S)
    body = re.sub(r"\{\{([A-Z_]+)\}\}", lambda mm: values[mm.group(1)], body)
    signup = " ni inscription" if all_flag(live, "no_signup") else ""
    meta = {"site": "kelim", "nav": "tchumim", "lang": "fr", "crumb_root": "Outils gratuits", "tool": "apps_home_fr",
            "title": f"Applications gratuites sans publicité : {n} en hébreu",
            "description": f"Applications gratuites sans publicité pour Android : {n} applis israéliennes en hébreu, sans limite{signup}. À télécharger sur Google Play.",
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/apps.css"><script src="/assets/apps-hub-fr.js" defer></script>' + ld(
                {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                    {"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in q]}),
            "og_title": "Applications gratuites sans publicité : les nôtres sont sur Google Play", "priority": "0.9",
            "crumbs": [["Nos applications", None]]}
    return "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=1) + " -->\n" + body


def check_data(apps):
    """כל אפליקציה שמוצגת צריכה שם ושורה גם בצרפתית, אחרת הדף הצרפתי לא יתעדכן במלואו."""
    missing = [a["slug"] for a in apps if a["status"] != "hidden"
               and not (a.get("fr", {}).get("name") and a["fr"].get("line"))]
    if missing:
        raise SystemExit("חסר fr.name או fr.line ב-apps_data.json: " + ", ".join(missing))


# ---------- דף הבית ודפי הכלים ----------

def between(text, name, content, where):
    start, end = f"<!--{name}:start-->", f"<!--{name}:end-->"
    if text.count(start) != 1 or text.count(end) != 1:
        raise SystemExit(f"חסר סמן {name} ב-{where}")
    a, b = text.index(start) + len(start), text.index(end)
    return text[:a] + content + text[b:]


def home_blocks(apps):
    live, soon, testing = split(apps)
    n, m = len(live), len(soon) + len(testing)
    no_ads = all_flag(live, "no_ads")
    already = "אפליקציה אחת שלנו כבר" if n == 1 else f"{n} אפליקציות שלנו כבר"
    hero = f'<a class="k-new no-app ap-promo" href="#apps-strip" data-mv="apps_hero"><span class="tag">חדש</span> 📲 {already} ב-Google Play. להורדה בחינם ←</a>'
    items = "\n".join(
        f'    <li><a {dl_attrs(a, "home_strip", "home")}>{icon(a, 56, "")}<b>{esc(a["name"])}</b><span>להורדה</span></a></li>'
        for a in live[:STRIP_MAX])
    more = f"ועוד {m} בדרך ←" if m else "לכל הפרטים ←"
    strip = f'''
<section class="ap-strip no-print" id="apps-strip" aria-labelledby="apps-strip-h">
  <h2 id="apps-strip-h"><span class="ap-new">חדש!</span> האפליקציות שלנו ב-Google Play</h2>
  <p>מתקינים בלחיצה. בחינם{", בלי פרסומות" if no_ads else ""}.</p>
  <ul class="ap-row">
{items}
    <li><a class="ap-all" href="/kelim/apps/" data-mv="apps_strip_all"><b>כל האפליקציות</b><span>{more}</span></a></li>
  </ul>
</section>
'''
    names = ", ".join(a["name"] for a in live[:3])
    card = (f'<a href="/kelim/apps/" class="no-app ap-promo"><span class="badge">חדש</span><b>האפליקציות שלנו לאנדרואיד</b>'
            f'<span>{count_he(n)} כבר ב-Google Play: {esc(names)}. להורדה בחינם{", בלי פרסומות" if no_ads else ""}.</span></a>')
    return hero, strip, card


def tool_block(a, prev=None, nxt=None):
    if a["status"] != "live":
        return ""
    nav = ""
    if prev and nxt:
        nav = (f'\n  <nav class="ap-pn" aria-label="עוד אפליקציות">'
               f'<a href="/kelim/apps/#app-{prev["slug"]}" data-mv="apps_prev">→ {esc(prev["name"])}</a>'
               f'<a href="/kelim/apps/" data-mv="apps_all">כל האפליקציות</a>'
               f'<a href="/kelim/apps/#app-{nxt["slug"]}" data-mv="apps_next">{esc(nxt["name"])} ←</a></nav>')
    return f'''
<link rel="stylesheet" href="/assets/apps.css">
<section class="k-sec ap-promo no-app no-print" id="app-dl" aria-labelledby="app-dl-h">
  <h2 id="app-dl-h">{esc(a["name"])}: אפליקציה לאנדרואיד, להורדה בחינם</h2>
  <div class="ap-card ap-one" style="--ap:{a["color"]}">
    {icon(a, 72, "אייקון האפליקציה " + a["name"])}
    <p>{esc(a["line"])}</p>
    <a class="ap-dl" {dl_attrs(a, "tool_page", "tool")} aria-label="להורדה מ-Google Play: {esc(a["name"])}"><span aria-hidden="true">▶</span> להורדה מ-Google Play</a>
    <div class="ap-links"><a class="ap-more" href="/kelim/apps/#app-{a["slug"]}">על האפליקציה</a></div>
  </div>{nav}
</section>
<script>if(window.hkApp||window.HakelimApp||document.documentElement.classList.contains('in-app'))document.getElementById('app-dl').remove()</script>
'''


def write_tool_pages(apps):
    ring = split(apps)[0]
    for a in apps:
        if not a["tool"] or a.get("tool_block") in ("manual", "none"):
            continue
        page = ROOT / "src" / "pages" / a["tool"].strip("/") / "index.html"
        text = page.read_text(encoding="utf-8")
        if "<!--app-dl:start-->" not in text:
            if a["status"] != "live":
                continue
            if "<!--seo-txt-->" not in text:
                print(f"  אזהרה: אין <!--seo-txt--> ב-{page}, הבלוק לא נוסף")
                continue
            text = text.replace("<!--seo-txt-->", "<!--app-dl:start--><!--app-dl:end-->\n<!--seo-txt-->", 1)
        i = ring.index(a) if a in ring else -1
        prev, nxt = (ring[i - 1], ring[(i + 1) % len(ring)]) if i >= 0 else (None, None)
        page.write_text(between(text, "app-dl", tool_block(a, prev, nxt), page), encoding="utf-8", newline="\n")


def icons(apps):
    from PIL import Image
    ICONS.mkdir(parents=True, exist_ok=True)
    for a in apps:
        if a["status"] == "hidden":
            continue
        src = a["icon_src"]
        if src.startswith("https://"):
            with urllib.request.urlopen(src, timeout=30) as r:
                img = Image.open(io.BytesIO(r.read()))
        else:
            img = Image.open(ROOT / Path(src).expanduser())
        img = img.convert("RGBA")
        for size in (96, 192):
            out = ICONS / f"icon-{a['slug']}-{size}.webp"
            img.resize((size, size), Image.LANCZOS).save(out, "WEBP", quality=82, method=6)
            print(f"{out.name} {out.stat().st_size} B")


def shots(apps):
    from PIL import Image
    for a in apps:
        if a["status"] == "hidden":
            continue
        src = next((p for p in (Path(x.format(a["slug"])).expanduser() for x in SHOT_SOURCES) if p.is_file()), None)
        if src is None:
            if a["status"] == "live":
                print(f"  אין צילום: {a['slug']}")
            continue
        write_shot(a, src)


def write_shot(app, src):
    from PIL import Image
    img = Image.open(src).convert("RGB")
    img = img.resize((540, round(img.height * 540 / img.width)), Image.LANCZOS)
    img.save(shot_path(app), "WEBP", quality=72, method=6)
    print(f"{shot_path(app).name} {shot_path(app).stat().st_size} B")


def check_icons(apps):
    missing = [f"icon-{a['slug']}-{s}.webp" for a in apps if a["status"] != "hidden" for s in (96, 192)
               if not (ICONS / f"icon-{a['slug']}-{s}.webp").is_file()]
    if missing:
        raise SystemExit("חסרים אייקונים (להריץ --icons): " + ", ".join(missing))


def verify(apps):
    live = {a["slug"] for a in apps if a["status"] == "live"}
    seen, bad = {}, []
    pages = [p for p in ROOT.rglob("*.html") if "src" not in p.relative_to(ROOT).parts[:1]
             and "node_modules" not in p.parts]
    for p in pages:
        t = p.read_text(encoding="utf-8", errors="replace")
        for slug in re.findall(r"play\.google\.com/store/apps/details\?id=com\.hakelim\.([a-z]+)", t):
            seen.setdefault(slug, p.relative_to(ROOT).as_posix())
    for slug, page in sorted(seen.items()):
        url = f"https://play.google.com/store/apps/details?id=com.hakelim.{slug}&hl=iw&gl=IL"
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=20) as r:
                code = r.status
        except urllib.error.HTTPError as e:
            code = e.code
        print(f"{slug:<12} {code}  ({page})")
        if code != 200 or slug not in live:
            bad.append(slug)
    for page in ("kelim/apps/index.html", "kelim/index.html"):
        t = (ROOT / page).read_text(encoding="utf-8")
        for slug in re.findall(r"details\?id=com\.hakelim\.([a-z]+)", t):
            if slug not in live:
                bad.append(f"{slug} ב-{page}")
    print("תקין" if not bad else f"נכשל: {bad}")
    sys.exit(1 if bad else 0)


def main():
    apps = load()
    if "--verify" in sys.argv:
        verify(apps)
    if "--icons" in sys.argv:
        icons(apps)
        shots(apps)
    check_icons(apps)
    check_data(apps)
    APPS_PAGE.write_text(apps_page(apps), encoding="utf-8", newline="\n")
    RATE_PAGE.parent.mkdir(parents=True, exist_ok=True)
    RATE_PAGE.write_text(rate_page(apps), encoding="utf-8", newline="\n")
    FR_PAGE.write_text(fr_page(apps), encoding="utf-8", newline="\n")
    hero, strip, card = home_blocks(apps)
    text = HOME.read_text(encoding="utf-8")
    text = between(text, "apps-free", free_block(split(apps)[0], True), HOME)
    text = between(text, "apps-count", str(len(split(apps)[0])), HOME)
    text = between(text, "apps-new", hero, HOME)
    text = between(text, "apps-strip", strip, HOME)
    text = between(text, "apps-card", card, HOME)
    HOME.write_text(text, encoding="utf-8", newline="\n")
    write_tool_pages(apps)
    live, soon, testing = split(apps)
    print(f"חיות {len(live)}: {', '.join(a['slug'] for a in live)} | בדרך {len(soon)} | בודקים {len(testing)}")


if __name__ == "__main__":
    main()
