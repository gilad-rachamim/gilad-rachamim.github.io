# -*- coding: utf-8 -*-
"""תמונת התצוגה של הערכה בדף הנחיתה (חובה לכל שבוע, אחרי build_erka.py).
הרצה: python -X utf8 tools/parasha_erka/make_preview.py tools/parasha_erka/<week>.json"""
import json, sys, pathlib
import pymupdf
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
slug = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))["slug"]
pm = pymupdf.open(ROOT / "assets" / "erka" / f"{slug}.pdf")[0].get_pixmap(dpi=96)
im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
w, h = im.size
out = ROOT / "assets" / "erka" / f"{slug}-preview.webp"
im.crop((0, 0, w, int(h * 0.62))).resize((720, int(720 * 0.62 * h / w)), Image.LANCZOS).save(out, quality=72, method=6)
print(out, Image.open(out).size)
