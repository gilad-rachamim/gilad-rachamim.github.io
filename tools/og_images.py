# -*- coding: utf-8 -*-
"""תמונת שיתוף (1200x630) לכל כלי בתתי-האתרים: assets/og/<נתיב-עם-מקפים>.jpg

עיצוב (2.12.2026, אחרי העיצוב החדש של האתר): מעבר צבעוני אלכסוני כמו ה-hero ב-assets/kelim.css, כותרת ענק לבנה,
כפתור צהוב "בחינם · בלי הרשמה" (צבע הכפתור של האתר) ופס לבן בתחתית עם hakelim.com. כל צבע עם לבן עובר AA.
כשמשתפים כלי בפייסבוק או בווטסאפ רואים את השם שלו ו"בחינם · בלי הגבלה · בלי הרשמה", ולא תמונה אחת לכל האתר.
כלי עם מכסה (CHESED_PARTNER ב-build.py, למשל התמלול: 60 דקות בחודש) לא מקבל "בלי הגבלה" בתמונה.
build.py משתמש בתמונה אוטומטית אם הקובץ קיים ואין "og_image" ב-meta של הדף, ומוסיף לכל תמונה ?v=OG_V.

הרצה:  python tools/og_images.py            (רק תמונות שחסרות או שהשם השתנה)
        python tools/og_images.py --all      (הכול מחדש)
        python tools/og_images.py --homes    (תמונות דפי הבית של התחומים: assets/og-<תחום>.jpg)
        python tools/og_images.py --matana   (דפי המתנה)   |   --dugma  (go/d/<שם>/: assets/og/dugma-<שם>.jpg)
צריך Pillow ו-numpy. בלי ספריית bidi: העברית מסודרת כאן ידנית (אין בעברית חיבור אותיות, אז היפוך מספיק).
"""
import hashlib, json, pathlib, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))  # גם בהרצה עם -I
import media  # noqa: E402
SRC = ROOT / "src" / "pages"
OUT = ROOT / "assets" / "og"
SKIP = {"pratiut", "privacy", "shipurim", "hitkadmut", "negishut"}
# שם התת-אתר ושלושה צבעי מעבר (כמו --hero-a/b/c ב-assets/kelim.css). כל צבע עם לבן עובר AA (4.5:1 ומעלה).
# צבעי הלוגו ודף הבית (17.12.2026): כחול עמוק לכל התחומים
BLUES = ("#001a5c", "#0a2f8f", "#0a4fd6")
SITES = {
    "kelim": ("מיזם הכלים של גילעד רחמים", BLUES),
    "kodesh": ("כלי קודש", BLUES),
    "nefesh": ("נפש ויום-יום", BLUES),
    "esek": ("כלים לעסק קטן", BLUES),
    "bait": ("כלים למשפחה ולבית", BLUES),
    "kesef": ("כלים לכסף", BLUES),
    "limudim": ("כלים ללימודים", BLUES),
}
# כלים עם מכסה בחינם: נקראים מ-CHESED_PARTNER ב-build.py, כדי שלא נכתוב עליהם "בלי הגבלה"
_bp = (ROOT / "build.py").read_text(encoding="utf-8")
LIMITED = [u for d in ("CHESED_PARTNER", "CHESED_NO_PATH")
           for u in re.findall(r'^\s*"(/[^"]+/)":', _bp.split(d + " = {", 1)[1].split("}", 1)[0], re.M)]
# מערכת העיצוב של האתר (assets/kelim.css, body[data-site]): כפתור כתום #f97316 עם טקסט #1a0d00, דיו #0f172a, כחול #1d4ed8
WHITE, INK, CTA, ON_CTA, BLUE, SLATE = "#ffffff", "#0b1330", "#ffd400", "#14100a", "#001a5c", "#334155"
FONT_BOLD = [r"C:\Windows\Fonts\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
FONT_REG = [r"C:\Windows\Fonts\arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
W, H = 1200, 630
BAR = 128   # גובה הפס הלבן בתחתית


def font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    raise SystemExit("לא נמצא גופן עם עברית")


LTR_RUN = re.compile(r"[A-Za-z0-9%][A-Za-z0-9.,:/+%\- ]*[A-Za-z0-9]|[A-Za-z0-9]")  # אחרי ההיפוך: רצף לועזי, כולל רווחים בין מילים לועזיות
MIRROR = str.maketrans("()[]", ")(][")


def visual(line):
    """שורה בעברית בסדר הקריאה -> סדר התצוגה משמאל לימין (מילים באנגלית ומספרים נשארים ישרים)."""
    rev = line[::-1].translate(MIRROR)
    return LTR_RUN.sub(lambda m: m.group(0)[::-1], rev)


def wrap(draw, text, fnt, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def pages():
    for p in sorted(SRC.rglob("index.html")):
        raw = p.read_text(encoding="utf-8")
        m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", raw, re.S)
        if not m:
            continue
        meta = json.loads(m.group(1))
        slug = p.parent.name
        if meta.get("site") not in SITES or meta.get("noindex") or meta.get("og_image") or slug in SKIP:
            continue
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", raw, re.S)
        name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h1.group(1))).strip() if h1 else ""
        name = name or re.split(r"\s[–—|-]\s|:\s", meta["title"])[0].strip()
        name = re.sub(r"[^\u0000-\u05ff\u2000-\u206f״׳]", "", name).strip()   # בלי אימוג'י (אין בגופן)
        key = p.parent.relative_to(SRC).as_posix().replace("/", "-")
        if key in TAMLUL_EN:   # תמונות באנגלית: python tools/og_images.py --tamlul-en
            continue
        if key.startswith("kelim-hadpasa-dapei-tzvia-pesach"):   # תמונות עם הציור עצמו: python tools/og_tzvia.py
            continue
        if key in SITES:   # דף הבית של תת-אתר נשאר עם התמונה המעוצבת שלו
            continue
        url = "/" + p.parent.relative_to(SRC).as_posix() + "/"
        limited = any(url.startswith(l) for l in LIMITED)
        yield key, name, meta["site"], ("gsi/client" in raw or "accounts.google.com" in raw), limited


DOMAIN = "hakelim.com"
# תמונות של דפי הבית של התחומים: assets/og-<תחום>.jpg (python tools/og_images.py --homes)
HOMES = {
    "kelim": ("מיזם הכלים של גילעד רחמים", "כלים דיגיטליים פשוטים לכל מי שצריך הנגשה",
              ["תמלול", "כלי קודש", "בית ומשפחה", "לימודים", "כסף", "עסק קטן"], "kelim/"),
    "kodesh": ("כלי קודש", "כלים דיגיטליים לרבנים, למוהלים ולאנשי קודש",
               ["לוח בריתות", "מחשבון תאריכים", "תמלול שיעורים", "תהילים"], "kodesh/"),
    "bait": ("כלים למשפחה ולבית", "סדר ושקט בבית, בכמה לחיצות",
             ["קניות", "תורנויות", "שבת ואורחים", "מי מביא מה"], "bait/"),
    "esek": ("כלים לעסק קטן", "כל מה שעסק קטן צריך, בלי לשלם על תוכנה",
             ["תפריט ו-QR", "מודעת מבצע", "QR מעוצב", "פתיחת עסק"], "esek/"),
    "kesef": ("כלים לכסף", "מחשבונים פשוטים לכסף של הבית",
              ["תקציב", "הלוואה", "החזר מס", "חיסכון לילדים"], "kesef/"),
    "limudim": ("כלים ללימודים", "ללמוד חכם יותר, להצליח במבחן",
                ["כרטיסיות", "תוכנית למבחן", "טיימר", "לימוד יומי"], "limudim/"),
    "nefesh": ("נפש ויום-יום", "כלים שקטים לימים קשים, בחינם",
               ["רגע קשה", "הדבר החשוב", "יומן קול", "למשפחה"], "nefesh/"),
}
# דפי "דוגמה" שגילעד שולח ביד בווטסאפ (go/d/<שם>/): כותרת, שורת משנה ותווית, כדי שהכרטיס יסביר מה בפנים
DUGMA = {
    "claude": ("מדריך Claude בעברית", "5 בקשות מוכנות להעתקה", "בחינם  ·  בלי הרשמה"),
    "tamlul": ("כלי תמלול בלוגו שלכם", "דוגמה חיה לעסק שלכם", "בחינם לנסות  ·  בלי הרשמה"),
    "din": ("מחשבון פיצויים בלוגו המשרד", "דוגמה חיה למשרד עורכי דין", "בחינם לנסות  ·  בלי הרשמה"),
    "roe": ("מחשבון החזר מס בלוגו המשרד", "דוגמה חיה לרואה חשבון", "בחינם לנסות  ·  בלי הרשמה"),
    "esek": ("תפריט והזמנה בוואטסאפ בלוגו העסק", "דוגמה חיה לבית קפה", "בחינם לנסות  ·  בלי הרשמה"),
}


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def background(colors):
    """מעבר אלכסוני בשלושה צבעים, כמו linear-gradient(135deg,a,b 60%,c) ב-CSS, ועיגולים שקופים לעומק."""
    a, b, c = (np.array(hexrgb(x), float) for x in colors)
    ys, xs = np.mgrid[0:H, 0:W]
    t = ((xs / W + ys / H) / 2)[..., None]
    lo = np.clip(t / 0.6, 0, 1)
    hi = np.clip((t - 0.6) / 0.4, 0, 1)
    img = np.where(t < 0.6, a + (b - a) * lo, b + (c - b) * hi)
    im = Image.fromarray(img.astype("uint8"), "RGB").convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.ellipse([-170, 150, 250, 570], fill=(255, 255, 255, 30))
    od.ellipse([880, -190, 1340, 270], fill=(255, 255, 255, 26))
    od.ellipse([1010, 330, 1290, 610], fill=(255, 255, 255, 20))
    return Image.alpha_composite(im, ov).convert("RGB")


def shadow_text(im, xy, text, fnt, fill=WHITE, anchor="mm"):
    """טקסט עם צל רך כהה: מחזק קריאות על הצבעים הבהירים של המעבר."""
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0], xy[1] + 5), text, font=fnt, fill=(15, 10, 40, 120), anchor=anchor)
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    im.paste(Image.alpha_composite(im.convert("RGBA"), sh).convert("RGB"))
    ImageDraw.Draw(im).text(xy, text, font=fnt, fill=fill, anchor=anchor)


def domain_bar(d, path=""):
    """פס לבן בתחתית: הכתובת גדולה משמאל, המיזם מימין (כחול על לבן, ניגודיות 6.7:1)."""
    top = H - BAR
    d.rectangle([0, top, W, H], fill=WHITE)
    d.rectangle([0, top, W, top + 6], fill=CTA)
    cy = top + 6 + (BAR - 6) / 2
    df = font(FONT_BOLD, 64)
    d.text((56, cy), DOMAIN, font=df, fill=INK, anchor="lm")
    if path:
        x = 56 + d.textlength(DOMAIN, font=df)
        d.text((x, cy + 4), "/" + path, font=font(FONT_REG, 36), fill=SLATE, anchor="lm")
    d.text((W - 56, cy), visual("מיזם הכלים של גילעד רחמים"), font=font(FONT_BOLD, 36), fill=BLUE, anchor="rm")


def pill(im, cx, y, text, size=52, h=88):
    """כפתור כתום גדול עם מסגרת לבנה (נראה גם על הרקע הכתום של המעבר)."""
    d = ImageDraw.Draw(im)
    f = font(FONT_BOLD, size)
    tw = d.textlength(text, font=f)
    pad = 44
    d.rounded_rectangle([cx - tw / 2 - pad, y, cx + tw / 2 + pad, y + h], radius=h // 2, fill=CTA, outline=WHITE, width=6)
    d.text((cx, y + h / 2 + 1), visual(text), font=f, fill=ON_CTA, anchor="mm")


LOGO = None


def top_row(im, site_name):
    """הלוגו בפינה הימנית העליונה (17.12.2026), שם התחום לצדו, בס"ד משמאל."""
    global LOGO
    if LOGO is None:
        LOGO = Image.open(ROOT / "assets" / "icon-kelim-512.png").convert("RGB").resize((84, 84), Image.LANCZOS)
    mask = Image.new("L", (336, 336), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 335, 335], radius=80, fill=255)
    d = ImageDraw.Draw(im)
    x, y = W - 56 - 84, 22
    d.rounded_rectangle([x - 4, y - 4, x + 87, y + 87], radius=23, fill=WHITE)
    im.paste(LOGO, (x, y), mask.resize((84, 84), Image.LANCZOS))
    if site_name:
        d.text((x - 20, y + 42), visual(site_name), font=font(FONT_BOLD, 34), fill=WHITE, anchor="rm")
    d.text((56, 56), 'בס"ד'[::-1], font=font(FONT_REG, 28), fill=WHITE, anchor="la")


def draw_title(im, text, zone_top, zone_bot, sizes=(124, 108, 96, 86, 76, 68, 62)):
    d = ImageDraw.Draw(im)
    for size in sizes:
        f = font(FONT_BOLD, size)
        lines = wrap(d, text, f, W - 140)
        if len(lines) <= (2 if size > 70 else 3):
            break
    lh = int(size * 1.16)
    y = (zone_top + zone_bot) / 2 - (len(lines) * lh) / 2 + lh / 2
    for ln in lines:
        shadow_text(im, (W / 2, y), visual(ln), f)
        y += lh


def draw_one(key, name, site, login=False, limited=False):
    site_name, cols = SITES[site]
    im = background(cols)
    top_row(im, site_name)
    draw_title(im, name, 112, 392)
    # גילעד (11.11.2026): "בתצוגה המקדימה של האתר יכנס גם בלי הגבלה ובלי הרשמה ובחינם"
    words = ["בחינם"] + ([] if limited else ["בלי הגבלה"]) + ([] if login else ["בלי הרשמה"])
    words += ["בלי פרסומות", "עובד בטלפון"][: 3 - len(words)]
    pill(im, W / 2, 405, "  ·  ".join(words[:2]), size=50)   # שתי מילים בלבד: גדול וקריא גם בתצוגה הקטנה
    domain_bar(ImageDraw.Draw(im))
    im.save(OUT / f"{key}.jpg", quality=76, optimize=True, progressive=True)


def draw_home(site, free="בחינם  ·  בלי הרשמה", out=None):
    title, sub, chips, path = HOMES[site]
    im = background(SITES[site][1])
    top_row(im, "" if site == "kelim" else SITES["kelim"][0])
    d = ImageDraw.Draw(im)
    for size in (112, 100, 88, 76, 64):
        f = font(FONT_BOLD, size)
        if d.textlength(title, font=f) <= W - 140:
            break
    shadow_text(im, (W / 2, 168), visual(title), f)
    shadow_text(im, (W / 2, 262), visual(sub), font(FONT_BOLD, 40))
    d = ImageDraw.Draw(im)
    cf = font(FONT_BOLD, 30)   # שורת דוגמאות לכלים: כדורים לבנים, מימין לשמאל
    widths = [d.textlength(c, font=cf) + 44 for c in chips]
    gap = 14
    while sum(widths) + gap * (len(widths) - 1) > W - 100:
        chips, widths = chips[:-1], widths[:-1]
    x = W / 2 + (sum(widths) + gap * (len(widths) - 1)) / 2
    for c, w in zip(chips, widths):
        d.rounded_rectangle([x - w, 318, x, 372], radius=27, fill=WHITE)
        d.text((x - w / 2, 345), visual(c), font=cf, fill=INK, anchor="mm")
        x -= w + gap
    pill(im, W / 2, 404, free, size=52)
    domain_bar(ImageDraw.Draw(im), path)
    im.save(ROOT / "assets" / (out or f"og-{site}.jpg"), quality=80, optimize=True, progressive=True)


def draw_card(out, title, sub, label, path=""):
    """כרטיס שיתוף לדף שנשלח ביד (go/d, מתנות, שמירת איש קשר, פרשה): כותרת, שורת משנה ותווית."""
    im = background(SITES["kelim"][1])
    top_row(im, SITES["kelim"][0])
    draw_title(im, title, 84, 322, sizes=(100, 92, 84, 76, 68, 62))
    shadow_text(im, (W / 2, 356), visual(sub), font(FONT_BOLD, 42))
    pill(im, W / 2, 402, label, size=48)
    domain_bar(ImageDraw.Draw(im), path)
    im.save(ROOT / "assets" / out, quality=80, optimize=True, progressive=True)


def draw_dugma(key):
    draw_card("og/dugma-%s.jpg" % key, *DUGMA[key])


# דפים שנשלחים בווטסאפ ואין להם כותרת כלי: python tools/og_images.py --cards
CARDS = {
    "og/matana-30-sheelot.jpg": ("30 שאלות לפגישה ראשונה", "להדפסה או לשמירה בטלפון", "מתנה בחינם"),
    "og-tehillim.jpg": ("סיום תהילים בקישור", "כל אחד לוקח פרק, וקורא ישר בקישור", "בחינם  ·  בלי הרשמה"),
    "og/kelim-g.jpg": ("הגשר: טלפון ומחשב", "טקסט, קישורים, תמונות וקבצים, בלי להתקין", "בחינם  ·  בלי הרשמה"),
    "og/kelim-chashiva-kita-horim.jpg": ("ההתקדמות שלי בכיתה", "דף קצר להורים: נקודות, תרגול ותגים", "בחינם  ·  בלי הרשמה"),
    "og/limudim-kita-horim.jpg": ("עדכונים להורים", "הודעות מהמורה ושיעורי הבית", "בחינם  ·  בלי הרשמה"),
    "og/limudim-kita-makren.jpg": ("מקרן לכיתה", "לוח הנקודות וההתקדמות, מתעדכן לבד", "בחינם  ·  בלי הרשמה"),
    "og/limudim-kita-talmidim.jpg": ("הכיתה הווירטואלית", "נכנסים עם קוד הכיתה מהמורה", "בחינם  ·  בלי הרשמה"),

    "og/matana-claude.jpg": ("12 בקשות ל-Claude", "מוכנות להעתקה: מעתיקים, מדביקים, עובד", "מתנה בחינם  ·  למייל"),
    "og/matana-kelim-asara.jpg": ("10 הכלים הכי שימושיים", "מסודרים לפי תחום, בעברית", "בחינם  ·  בלי פרסומות"),
    "og-shmor.jpg": ("שמרו את גילעד רחמים", "באנשי הקשר, וכלים חדשים יגיעו בסטטוס", "לחיצה אחת ושומרים"),
    "og-shmor-mohel.jpg": ("שמרו את גילעד רחמים", "באנשי הקשר: מוהל מוסמך וכלים בחינם", "לחיצה אחת ושומרים"),
}


TAMLUL_EN = {"kelim-tamlul-en": "Audio to text", "kelim-tamlul-en-ogg-to-text": "OGG to text",
             "kelim-tamlul-en-voice-message-to-text": "Voice message to text"}


# אתר המוהל (17.12.2026): אותו כחול כמו האתר, הגביע כלוגו. python tools/og_images.py --mohel
# (כותרת, שורת משנה, תווית, תמונה מ-assets/og-src או אות, עיגול?)
MOHEL = {
    "og-mohel.jpg": ("גילעד רחמים המוהל", "ברית מכל הלב והנשמה", "058-4049049", "photo.jpg", True),
    "og-sipur.jpg": ("מוהל מוסמך, ואבא שעמד שם בעצמו", "הסיפור של גילעד רחמים המוהל", "058-4049049", "photo.jpg", True),
    "og-madrich.jpg": ("המדריך המושלם להכנה לקראת הולדת הבן", "גילעד רחמים המוהל", "מדריך חינם", "madrich.jpg", False),
    "og-hazmana.jpg": ("הודעה מעוצבת לברית מילה", "ממלאים, בוחרים עיצוב ושולחים בוואטסאפ", "בחינם, תוך דקה", "hazmana.jpg", False),
    "og-dapim.jpg": ("דפים להדפסה לברית", "סדר ברית מילה, שירון ופיוטים", "בחינם להדפסה", "dapim.jpg", False),
    "og-moed.jpg": ("מתי הברית?", "מחשבון מועד הברית, בלועזי ובעברי", "כלי חינם", "ח׳", False),
    "og-tefila-bechi.jpg": ("תפילה בשעת בכי התינוק", "דף מעוצב מהמוהל", "להדפסה בחינם", "tefila.jpg", False),
}


def draw_mohel(out, title, sub, label, art, circle):
    im = background(BLUES)
    d = ImageDraw.Draw(im)
    zone = H - BAR
    if art.endswith(".jpg"):
        pic = Image.open(ROOT / "assets" / "og-src" / art).convert("RGB")
        pic.thumbnail((440, 420), Image.LANCZOS)
        if circle:
            pic = pic.resize((360, 360), Image.LANCZOS)
        w, h = pic.size
        x, y = 56 + (440 - w) // 2, (zone - h) // 2
        rad = w // 2 if circle else 18
        d.rounded_rectangle([x - 8, y - 8, x + w + 7, y + h + 7], radius=rad + 8, fill=CTA)
        mask = Image.new("L", (w * 4, h * 4), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], radius=rad * 4, fill=255)
        im.paste(pic, (x, y), mask.resize((w, h), Image.LANCZOS))
    else:
        shadow_text(im, (276, zone / 2 + 20), visual(art), font(FONT_BOLD, 300), fill=CTA)
    logo = Image.open(ROOT / "assets" / "icon-512.png").convert("RGBA").resize((84, 84), Image.LANCZOS)
    im.paste(logo, (W - 56 - 84, 26), logo)
    d = ImageDraw.Draw(im)
    d.text((W - 56 - 100, 68), visual("אתר המוהל"), font=font(FONT_BOLD, 32), fill=WHITE, anchor="rm")
    cx, width = 850, 600
    for size in (80, 72, 64, 56):
        f = font(FONT_BOLD, size)
        lines = wrap(d, title, f, width)
        if len(lines) <= 2:
            break
    lh = int(size * 1.18)
    y = 232 - len(lines) * lh / 2 + lh / 2
    for ln in lines:
        shadow_text(im, (cx, y), visual(ln), f)
        y += lh
    for size in (36, 32, 28):
        sf = font(FONT_BOLD, size)
        if ImageDraw.Draw(im).textlength(sub, font=sf) <= width:
            break
    shadow_text(im, (cx, y + 4), visual(sub), sf)
    pill(im, cx, 408, label, size=44, h=82)
    d = ImageDraw.Draw(im)
    d.rectangle([0, zone, W, H], fill=WHITE)
    d.rectangle([0, zone, W, zone + 6], fill=CTA)
    cy = zone + 6 + (BAR - 6) / 2
    d.text((56, cy), DOMAIN, font=font(FONT_BOLD, 64), fill=INK, anchor="lm")
    d.text((W - 56, cy), visual("גילעד רחמים · מוהל מוסמך"), font=font(FONT_BOLD, 36), fill=BLUE, anchor="rm")
    im.save(ROOT / "assets" / out, quality=88, optimize=True)


def draw_tamlul_en():
    """תמונות שיתוף באנגלית (בלי היפוך עברי ובלי טענת "בלי הגבלה": יש מכסה יומית)."""
    for key, title in TAMLUL_EN.items():
        im = background(SITES["kelim"][1])
        d = ImageDraw.Draw(im)
        shadow_text(im, (W / 2, 215), title, font(FONT_BOLD, 124 if len(title) < 16 else 94))
        d.rounded_rectangle([W / 2 - 410, 375, W / 2 + 410, 467], radius=46, fill=CTA, outline=WHITE, width=6)
        d.text((W / 2, 422), "FREE  ·  NO SIGN-UP", font=font(FONT_BOLD, 56), fill=ON_CTA, anchor="mm")
        d.rectangle([0, H - BAR, W, H], fill=WHITE)
        d.rectangle([0, H - BAR, W, H - BAR + 6], fill=CTA)
        d.text((W / 2, H - BAR / 2 + 3), DOMAIN, font=font(FONT_BOLD, 64), fill=INK, anchor="mm")
        im.save(OUT / f"{key}.jpg", quality=76, optimize=True, progressive=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    if "--tamlul-en" in sys.argv:
        draw_tamlul_en()
        print("tamlul-en images:", len(TAMLUL_EN))
        return
    if "--homes" in sys.argv:
        for site in HOMES:
            draw_home(site)
        print("home images:", len(HOMES))
    if "--cards" in sys.argv:
        for out, card in CARDS.items():
            draw_card(out, *card)
        print("card images:", len(CARDS))
    if "--mohel" in sys.argv:
        for out, card in MOHEL.items():
            draw_mohel(out, *card)
        print("mohel images:", len(MOHEL))
    if "--dugma" in sys.argv:
        for k in DUGMA:
            draw_dugma(k)
        print("dugma images:", len(DUGMA))
    if "--matana" in sys.argv:   # דפי המתנה מבקשים מייל, ולכן בתמונה שלהם אין טענת הרשמה (29.11.2026)
        draw_home("kelim", free="בחינם  ·  בלי פרסומות", out="og-matana.jpg")
        print("matana image: 1")
    if any(a in sys.argv for a in ("--homes", "--dugma", "--matana", "--cards", "--mohel")):
        return
    stamp = OUT / "names.json"   # שם שכבר צויר לכל קובץ: מציירים שוב רק כשהשם השתנה
    done = json.loads(stamp.read_text(encoding="utf-8")) if stamp.exists() and "--all" not in sys.argv else {}
    n = 0
    seen = {}
    for key, name, site, login, limited in pages():
        sig = hashlib.md5((name + site + str(login) + str(limited) + "v6").encode("utf-8")).hexdigest()[:10]
        seen[key] = sig
        if done.get(key) == sig and media.exists(f"/assets/og/{key}.jpg"):   # כאן או במאגר המדיה
            continue
        draw_one(key, name, site, login, limited)
        n += 1
    stamp.write_text(json.dumps(seen, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
    print("og images:", n, "new,", len(seen), "total")


def shesh():
    """תמונת השיתוף של השש-בש: לוח צבעוני, קוביות, כותרת ענק ו"בחינם!" (python tools/og_images.py --shesh)."""
    im = background(("#06154a", "#0a3fbf", "#0e8fd0"))
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 34, 30, 634, H - BAR - 26
    d.rounded_rectangle([x0 - 8, y0 - 8, x1 + 8, y1 + 8], radius=34, fill="#ffd400")
    d.rounded_rectangle([x0, y0, x1, y1], radius=28, fill="#0b2a6f")
    ix0, iy0, ix1, iy1 = x0 + 18, y0 + 18, x1 - 18, y1 - 18
    d.rounded_rectangle([ix0, iy0, ix1, iy1], radius=14, fill="#0e7c86")
    mid = (ix0 + ix1) // 2
    d.rectangle([mid - 15, iy0, mid + 15, iy1], fill="#0b2a6f")
    pw = (mid - 15 - ix0) / 6
    cols = [ix0 + pw * k for k in range(6)] + [mid + 15 + pw * k for k in range(6)]
    for k, x in enumerate(cols):
        d.polygon([(x + 3, iy0), (x + pw - 3, iy0), (x + pw / 2, iy0 + 168)], fill="#ff5a5f" if k % 2 else "#fff3d6")
        d.polygon([(x + 3, iy1), (x + pw - 3, iy1), (x + pw / 2, iy1 - 168)], fill="#fff3d6" if k % 2 else "#ff5a5f")

    def checker(col, n, top, white):
        cx, r = cols[col] + pw / 2, pw / 2 - 3
        fill, rim = ("#fff3d6", "#c9a866") if white else ("#d81b60", "#7d0a3c")
        for k in range(n):
            cy = iy0 + 4 + r + k * r * 1.75 if top else iy1 - 4 - r - k * r * 1.75
            d.ellipse([cx - r, cy - r + 5, cx + r, cy + r + 5], fill="#06303a")
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=rim, width=4)
            d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], outline=rim, width=3)

    for col, n, top, white in [(0, 4, True, True), (4, 3, True, False), (6, 4, True, False), (11, 2, True, True),
                               (0, 4, False, False), (4, 3, False, True), (6, 4, False, True), (11, 2, False, False)]:
        checker(col, n, top, white)

    def die(cx, cy, val, angle):
        n = 130
        t = Image.new("RGBA", (n + 40, n + 40), (0, 0, 0, 0))
        q = ImageDraw.Draw(t)
        q.rounded_rectangle([20, 30, 20 + n, 30 + n], radius=26, fill=(4, 20, 60, 150))
        q.rounded_rectangle([20, 20, 20 + n, 20 + n], radius=26, fill="#ffffff", outline="#9aa6c8", width=4)
        at = {5: [(0, 0), (2, 0), (1, 1), (0, 2), (2, 2)], 6: [(0, 0), (2, 0), (0, 1), (2, 1), (0, 2), (2, 2)]}[val]
        for i, j in at:
            px, py = 20 + 32 + i * 33, 20 + 32 + j * 33
            q.ellipse([px - 13, py - 13, px + 13, py + 13], fill="#0b1f5c")
        t = t.rotate(angle, resample=Image.BICUBIC, expand=True)
        im.paste(t, (int(cx - t.width / 2), int(cy - t.height / 2)), t)

    mh = (iy0 + iy1) / 2
    die(mid - 82, mh, 6, 14)
    die(mid + 88, mh + 6, 5, -11)
    d = ImageDraw.Draw(im)
    cx = 920
    shadow_text(im, (cx, 100), visual("שש־בש"), font(FONT_BOLD, 150), fill=CTA)
    shadow_text(im, (cx, 226), visual("לשחק עם חבר"), font(FONT_BOLD, 66))
    shadow_text(im, (cx, 302), visual("בווטסאפ"), font(FONT_BOLD, 66))
    pill(im, cx, 364, "בחינם!", size=84, h=124)
    domain_bar(ImageDraw.Draw(im), "kelim")
    out = OUT / "kelim-chashiva-shesh-besh-2.jpg"
    im.save(out, quality=88, optimize=True)
    print(out, out.stat().st_size)


if __name__ == "__main__":
    if "--shesh" in sys.argv:
        shesh()
        sys.exit()
    main()
