# -*- coding: utf-8 -*-
"""תמונות שיתוף (1200x630) לדפי הצביעה לפסח שמציגות את הציורים עצמם.

הציורים נקראים מ-assets/tzvia-pesach.js, כך שתיקון בציור עובר לתמונה.
הרצה:  python tools/og_tzvia.py      (צריך playwright עם chromium)
"""
import html, json, pathlib, re
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
KEY = "kelim-hadpasa-dapei-tzvia-pesach"
js = (ROOT / "assets" / "tzvia-pesach.js").read_text(encoding="utf-8")
ART = {m[0]: m[2] for m in re.findall(r"""\["([\w-]+)",\s*"([^"]*)",\s*'(.*?)'\]""", js, re.S)}


def svg(art_id, w, h):
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 400 520"><g fill="none" stroke="#000" stroke-width="4" '
            f'stroke-linejoin="round" stroke-linecap="round">{ART[art_id]}</g></svg>')


def page(lines, arts):
    if len(arts) == 1:
        card = svg(arts[0], 420, 546)
    else:
        card = "".join(svg(a, 205, 266) for a in arts)
    title = "".join(f'<div style="font-size:{size}px">{html.escape(t)}</div>' for t, size in lines)
    return f"""<!doctype html><meta charset="utf-8"><body dir="rtl" style="margin:0;width:1200px;height:630px;overflow:hidden;
position:relative;font-family:Arial;font-weight:bold;color:#fff;background:linear-gradient(135deg,#001a5c,#0a2f8f 60%,#0a4fd6)">
<div style="position:absolute;left:730px;top:30px;width:420px;height:570px;background:#fff;border-radius:24px;overflow:hidden;
display:flex;flex-wrap:wrap;direction:ltr;align-content:center;justify-content:center;gap:0 6px">{card}</div>
<div style="position:absolute;left:0;top:60px;width:740px;text-align:center;line-height:1.35">{title}</div>
<div style="position:absolute;left:138px;top:356px;width:464px;height:100px;line-height:100px;border-radius:50px;background:#ffd400;
color:#14100a;text-align:center;font-size:44px">בחינם! הדפיסו עכשיו</div>
<div dir="ltr" style="position:absolute;left:0;top:494px;width:740px;text-align:center;font-size:36px;font-weight:normal">hakelim.com</div>"""


IMAGES = {
    KEY: ([("דפי צביעה", 62), ("לפסח", 96), ("להדפסה", 62)], ["kearat-seder", "tevat-moshe", "kos-eliyahu", "tzfardea"]),
    KEY + "-kearat-seder": ([("דף צביעה", 60), ("קערת ליל הסדר", 76), ("להדפסה · פסח", 60)], ["kearat-seder"]),
    KEY + "-hakol": ([("דפי צביעה", 60), ("כל דפי הצביעה לפסח", 58), ("להדפסה · פסח", 60)],
                     ["matzot", "kearat-seder", "kos-eliyahu", "arba-kosot"]),
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    tab = browser.new_page(viewport={"width": 1200, "height": 630})
    for name, (lines, arts) in IMAGES.items():
        tab.set_content(page(lines, arts))
        tab.screenshot(path=str(OUT / f"{name}.jpg"), type="jpeg", quality=86)
        print(name)
    browser.close()
