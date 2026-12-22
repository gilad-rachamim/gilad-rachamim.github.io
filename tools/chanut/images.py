# -*- coding: utf-8 -*-
"""תמונת מוצר (1200x1200) לכל דף מוצר בחנות: assets/chanut/<slug>.jpg, באותו עיצוב של השער בדף.

משמשת ל-"image" בנתונים המובנים (גוגל דורש תמונה למוצר). להריץ אחרי שינוי שם, תגית, נתונים או צבעים:
    python tools/chanut/images.py
צריך Pillow ו-numpy.
"""
import json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from og_images import FONT_BOLD, FONT_REG, font, hexrgb, visual, wrap  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

S = 1200
PAD = 80
WHITE, CREAM, DARK = "#ffffff", "#e9e3d2", "#070a14"


def background(c1, c2):
    a, b, glow = (np.array(hexrgb(x), float) for x in (c1, DARK, c2))
    ys, xs = np.mgrid[0:S, 0:S] / S
    img = a + (b - a) * np.clip(ys * 0.85 + (1 - xs) * 0.15, 0, 1)[..., None]
    halo = np.clip(1 - np.hypot(xs - 0.85, ys) / 0.75, 0, 1)[..., None] * 0.3
    img = img + (glow - img) * halo
    return Image.fromarray(img.astype("uint8"), "RGB")


def render(p, cat):
    im = background(p["c1"], p["c2"])
    d = ImageDraw.Draw(im)
    c2 = p["c2"]
    right = S - PAD
    d.rectangle([0, S - 14, S, S], fill=c2)
    d.text((right, PAD), visual(cat), font=font(FONT_BOLD, 46), fill=c2, anchor="ra")
    d.text((PAD, PAD), "hakelim.com", font=font(FONT_REG, 40), fill=CREAM, anchor="la")

    # תגיות הנתונים, מלמטה
    chip = font(FONT_REG, 44)
    rows, row, used = [], [], 0
    for s in p["stats"]:
        w = d.textlength(visual(s), font=chip) + 60
        if row and used + w > S - 2 * PAD:
            rows.append(row)
            row, used = [], 0
        row.append((s, w))
        used += w + 18
    rows.append(row)
    y = S - PAD - len(rows) * 96
    chips_top = y
    for row in rows:
        x = right
        for s, w in row:
            d.rounded_rectangle([x - w, y, x, y + 78], radius=39, outline=c2, width=3)
            d.text((x - w / 2, y + 40), visual(s), font=chip, fill=c2, anchor="mm")
            x -= w + 18
        y += 96

    tag_f = font(FONT_REG, 54)
    tag = wrap(d, p["tag"], tag_f, S - 2 * PAD)
    y = chips_top - 50 - len(tag) * 76
    tag_top = y
    for line in tag:
        d.text((right, y), visual(line), font=tag_f, fill=CREAM, anchor="ra")
        y += 76

    for size in (132, 118, 104, 92):
        name_f = font(FONT_BOLD, size)
        name = wrap(d, p.get("card_name") or p["name"], name_f, S - 2 * PAD)
        if len(name) <= 3:
            break
    y = tag_top - 40 - len(name) * int(size * 1.18)
    for line in name:
        d.text((right, y), visual(line), font=name_f, fill=WHITE, anchor="ra")
        y += int(size * 1.18)
    return im


def main():
    data = json.loads((HERE / "products.json").read_text(encoding="utf-8"))
    cats = {c["id"]: c["name"] for c in data["categories"]}
    out = ROOT / "assets" / "chanut"
    out.mkdir(parents=True, exist_ok=True)
    for p in data["products"]:
        if p.get("h1"):
            render(p, cats[p["cat"]]).save(out / (p["slug"] + ".jpg"), "JPEG", quality=86, optimize=True, progressive=True)
            print("OK", p["slug"])


main()
