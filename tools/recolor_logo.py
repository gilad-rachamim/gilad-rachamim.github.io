# -*- coding: utf-8 -*-
"""אייקוני מיזם הכלים (17.12.2026). גילעד בחר: כ׳ לבנה (Suez One) על כחול חי + כוכב צהוב.
אייקוני האות (כלים, עסק, כסף, לימודים, קודש, נפש ותוסף החתימה) מצוירים מהגופן; בית, שכבה וטרמפים נצבעים מחדש באותה צורה.

הרצה:  python tools/recolor_logo.py [<ref>]   (ברירת מחדל origin/main: תמיד צובעים מהמקור הזהוב, אז אפשר להריץ שוב)
לא נוגעים: הגביע (favicon.svg / apple-touch-icon / icon-512 – מותג המוהל), אדום ולבן בתוך האייקונים.
"""
import io, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

NAVY = np.array((0x00, 0x1A, 0x5C), float)
BLUE = "#0a5cff"
YELLOW = np.array((0xFF, 0xD4, 0x00), float)
MINT = np.array((0x8F, 0xF5, 0xC8), float)

FONT = "tools/fonts/SuezOne-Regular.ttf"   # רישיון OFL
# אות, צבע רקע, צבע אות, צבע כוכב
LETTERS = {s: ("כ", BLUE, "#ffffff", "#ffd400") for s in ("kelim", "esek", "kesef", "limudim")}
LETTERS["kodesh"] = ("ק", "#001a5c", "#ffffff", "#ffd400")
LETTERS["nefesh"] = ("נ", "#001a5c", "#8ff5c8", "#8ff5c8")
SITES = ["bait", "shichva", "trempim"]
FILES = [f"assets/icon-{s}-{n}.png" for s in SITES for n in (180, 192, 512)]
FILES += ["assets/icon-trempim-maskable-512.png"]


def lum(a):
    return a @ np.array((0.299, 0.587, 0.114))


def recolor(src, path):
    rgba = np.array(src.convert("RGBA"), float)
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    L = lum(rgb)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    red = (r > g * 1.4) & (r > b * 1.2) & (r > 70)
    white = rgb.min(axis=2) > 185
    bg = np.percentile(L[alpha > 200], 25)
    top = np.percentile(L[(alpha > 200) & ~red & ~white], 98.5)
    t = np.clip(((L - bg) / max(top - bg, 1) - 0.10) / 0.86, 0, 1)
    accent = np.zeros(rgb.shape) + YELLOW
    out = NAVY + t[..., None] * (accent - NAVY)
    if red.any():   # אדום (לב, חלונות) נשאר, עם קצוות חלקים מול הכחול
        a = np.clip((L - bg) / max(np.percentile(L[red], 90) - bg, 1), 0, 1)
        keep = np.percentile(rgb[red], 75, axis=0)
        near = ndimage.binary_dilation(red, iterations=1)
        out[near] = (NAVY + a[..., None] * (keep - NAVY))[near]
    out[white] = rgb[white]
    res = Image.fromarray(np.dstack([out, alpha]).round().astype("uint8"), "RGBA")
    return res if src.mode in ("RGBA", "LA", "P") else res.convert("RGB")


def draw(site, size, rounded=False):
    """האות במרכז, הכוכב למעלה מימין, שניהם בתוך אזור הבטיחות של אייקון maskable."""
    letter, bg, fg, star = LETTERS[site]
    n = 2048
    u = n / 100
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, n, n], radius=24 * u if rounded else 0, fill=bg)
    f = ImageFont.truetype(FONT, 1000)
    x0, y0, x1, y1 = f.getbbox(letter)
    k = min(50 * u / (y1 - y0), 56 * u / (x1 - x0))
    f = ImageFont.truetype(FONT, round(1000 * k))
    x0, y0, x1, y1 = f.getbbox(letter)
    d.text((46 * u - (x0 + x1) / 2, 55 * u - (y0 + y1) / 2), letter, font=f, fill=fg)
    x, y, r = 76 * u, 23 * u, 11 * u
    q = r * 0.15
    pts = []
    ends = [(x, y - r), (x + r, y), (x, y + r), (x - r, y), (x, y - r)]
    ctrl = [(x + q, y - q), (x + q, y + q), (x - q, y + q), (x - q, y - q)]
    for (ax, ay), (cx, cy), (bx, by) in zip(ends, ctrl, ends[1:]):
        for i in range(24):
            t = i / 24
            pts.append(((1 - t) ** 2 * ax + 2 * t * (1 - t) * cx + t * t * bx, (1 - t) ** 2 * ay + 2 * t * (1 - t) * cy + t * t * by))
    d.polygon(pts, fill=star)
    res = im.resize((size, size), Image.LANCZOS)
    return res if rounded else res.convert("RGB")


def main():
    ref = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    for f in FILES:
        raw = subprocess.run(["git", "show", f"{ref}:{f}"], capture_output=True, check=True).stdout
        recolor(Image.open(io.BytesIO(raw)), f).save(f, optimize=True)
    for site in LETTERS:
        for n in (180, 192, 512):
            draw(site, n).save(f"assets/icon-{site}-{n}.png", optimize=True)
    for n in (16, 32, 48, 128):
        draw("kelim", n, rounded=True).save(f"tools/chatima-ext/icon{n}.png", optimize=True)
    print("recolored", len(FILES), "drawn", len(LETTERS) * 3 + 4)


if __name__ == "__main__":
    main()
