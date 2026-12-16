# -*- coding: utf-8 -*-
"""תמונות לממומן (9:16, 4:5) ותמונת השיתוף של הדף.
הרצה: python -X utf8 tools/parasha_erka/make_ads.py tools/parasha_erka/miketz_5787.json OUTDIR [--og-only]
make_pages.py מריץ את --og-only בעצמו, כדי שהתמונה לא תישאר של פרשה ישנה."""
import json, sys, html, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
d = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
e = lambda s: html.escape(s, quote=False)
titles = [d["items"][i]["title"] for i in (0, 2, 8)]

BASE = """<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:%(w)spx;height:%(h)spx;overflow:hidden;font-family:Arial,sans-serif;color:#fff;
background:linear-gradient(165deg,#4b1d95 0,#c2185b 55%%,#f4511e 100%%)}
.s{width:100%%;height:100%%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:%(pad)s}
.free{background:#ffe600;color:#2a1250;font-weight:900;border-radius:36px;transform:rotate(-3deg);line-height:1.05;box-shadow:0 16px 40px rgba(0,0,0,.35)}
h1{font-weight:900;line-height:1.08;text-shadow:0 6px 20px rgba(0,0,0,.35)}
.plus{background:#2a1250;border-radius:28px;font-weight:900;line-height:1.2}
.chip{background:#fff;color:#4b1d95;border-radius:99px;font-weight:900}
.card{background:#fff;color:#241047;border-radius:30px;text-align:right;box-shadow:0 24px 50px rgba(0,0,0,.4);transform:rotate(2deg)}
.card b{display:block;color:#4b1d95;font-weight:900}
.card p{font-weight:700;border-top:3px solid #ffe600}
.cta{background:#ffe600;color:#2a1250;border:6px solid #2a1250;border-radius:99px;font-weight:900}
.brand{font-weight:700}
</style><body><div class="s">%(body)s</div></body></html>"""

card = f"""<div class="card" style="width:%(cw)spx;padding:%(cp)s;font-size:%(cf)spx"><b>ערכת שולחן שבת · {e(d['parasha'])}</b>""" + "".join(f"<p style='padding:8px 0;margin-top:6px'>{e(t)}</p>" for t in titles) + "</div>"

def tall(w, h, pad, k, gap):
    c = card % {"cw": int(900 * k), "cp": "22px 34px", "cf": int(48 * k)}
    px = lambda n: int(n * k)
    return {"w": w, "h": h, "pad": pad, "body": f"""
<div class="chip" style="font-size:{px(44)}px;padding:8px 36px">פרשת {e(d['parasha'])} · שבת חנוכה</div>
<div class="free" style="font-size:{px(190)}px;padding:0 50px 14px;margin-top:{gap}px">בחינם!</div>
<h1 style="font-size:{px(118)}px;margin-top:{gap}px;white-space:nowrap">שולחן שבת מוכן</h1>
<div class="plus" style="font-size:{px(62)}px;padding:14px 38px;margin-top:{gap}px">10 דברי תורה<br>+ חידון לילדים</div>
<div style="margin-top:{gap + 8}px">{c}</div>
<div class="cta" style="font-size:{px(56)}px;padding:14px 56px;margin-top:{gap + 8}px">שלחו לי למייל</div>
<div class="brand" style="font-size:{px(50)}px;margin-top:{gap // 2 + 8}px">מיזם הכלים · hakelim.com</div>"""}

og = {"w": 1200, "h": 630, "pad": "24px 40px", "body": f"""
<div class="free" style="font-size:150px;padding:0 44px 10px">בחינם!</div>
<h1 style="font-size:96px;margin-top:18px">שולחן שבת מוכן</h1>
<div class="plus" style="font-size:52px;padding:10px 34px;margin-top:18px">10 דברי תורה + חידון לילדים</div>
<div class="brand" style="font-size:34px;margin-top:22px">פרשת {e(d['parasha'])} · hakelim.com</div>"""}

jobs = {"og.png": og} if "--og-only" in sys.argv else {"ad-9x16.png": tall(1080, 1920, "170px 50px 370px", 0.95, 24),
        "ad-4x5.png": tall(1080, 1350, "20px 40px", 0.82, 20),
        "og.png": og}
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, j in jobs.items():
        pg = b.new_page(viewport={"width": j["w"], "height": j["h"]})
        pg.set_content(BASE % j, wait_until="load")
        # בדיקה בטקסט: שום רכיב לא יוצא מהמסגרת
        out = pg.evaluate("""()=>[...document.querySelectorAll('.s *')].map(x=>{const r=x.getBoundingClientRect();
            return {t:x.textContent.trim().slice(0,20),top:r.top|0,b:r.bottom|0,l:r.left|0,r:r.right|0}})
            .filter(r=>r.top<0||r.l<0||r.b>innerHeight||r.r>innerWidth)""")
        box = pg.evaluate("()=>{const c=[...document.querySelector('.s').children];return [c[0].getBoundingClientRect().top|0,c[c.length-1].getBoundingClientRect().bottom|0]}")
        print(name, "content", box, "outside:", out or "none")
        bad += len(out)
        pg.screenshot(path=str(OUT / name))
        pg.close()
    b.close()
from PIL import Image
Image.open(OUT / "og.png").convert("RGB").save(ROOT / "assets" / "og" / "matana-parasha.jpg", quality=88, optimize=True)
sys.exit(1 if bad else 0)
