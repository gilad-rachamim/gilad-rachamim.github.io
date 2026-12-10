# -*- coding: utf-8 -*-
"""צילומי חנות 1280×800 לגרסה 3.14: כפתור החתימה בג׳ימייל (הקוד האמיתי gmail.js + gmail.css על דף דוגמה),
תיקון הקלדה, ותאריך עברי ביומן. הרצה: python tools/tosaf_promo/store_shots_314.py <תיקיית פלט>"""
import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

EXT = pathlib.Path(__file__).resolve().parent.parent / "chatima-ext"
OUT = pathlib.Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

BASE = """<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;width:1280px;height:800px;overflow:hidden;font-family:Arial,sans-serif;background:%(bg)s;color:#fff;text-align:center}
h1{margin:34px 0 6px;font-size:62px;line-height:1.1}h2{margin:0 0 22px;font-size:30px;font-weight:400}
.win{margin:0 auto;width:1120px;height:600px;background:#fff;color:#1f2937;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);text-align:right;overflow:hidden;position:relative}
.bar{height:52px;background:#eef2ff;display:flex;align-items:center;gap:10px;padding:0 20px;font-size:20px;color:#475569}
.dot{width:13px;height:13px;border-radius:50%%;background:#cbd5e1}.body{padding:24px 36px}
.tag{position:absolute;left:18px;bottom:12px;font-size:15px;color:#64748b}
</style><style>%(css)s</style><h1>%(h1)s</h1><h2>%(h2)s</h2><div class="win"><div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span>%(bar)s</span></div><div class="body">%(body)s</div><div class="tag">להמחשה</div></div></html>"""

PDF = """<div style="width:%(w)dpx;border:1px solid #cbd5e1;border-radius:10px;background:#fff;padding:18px 22px;font-size:17px;box-shadow:0 4px 14px rgba(0,0,0,.08)">
<b style="font-size:20px">טופס הרשמה לחוג</b><p style="margin:14px 0 6px">שם התלמיד: %(name)s</p><p style="margin:6px 0">תאריך: %(date)s</p><p style="margin:6px 0">חתימת ההורה: %(sig)s</p></div>"""

blank = "______________"
pen = lambda s: '<span style="color:#1d4ed8;font:italic 700 24px \'Segoe Script\',\'Guttman Yad\',cursive">%s</span>' % s

SHOTS = [
    ("1-chatima", dict(bg="linear-gradient(135deg,#1d4ed8,#7c3aed)", h1="חתימה על PDF בג׳ימייל בלחיצה", h2="כפתור ליד כל קובץ מצורף – בלי להדפיס ובלי להעלות", bar="Gmail",
        body="""<div style="font-size:26px;font-weight:700">טופס הרשמה לחוג – נא לחתום ולהחזיר</div><div style="color:#64748b;margin:6px 0 20px">מזכירות החוגים</div>
<div style="display:flex;gap:16px;align-items:center;margin-bottom:26px"><span download_url="application/pdf:טופס-הרשמה.pdf:https://example.com/f.pdf" style="display:inline-block;border:1px solid #cbd5e1;border-radius:10px;padding:14px 18px;font-size:19px">📄 טופס-הרשמה.pdf</span></div>
<div style="display:flex;gap:40px;align-items:flex-start"><div><div style="font-weight:700;margin-bottom:8px;font-size:20px">לפני</div>""" + PDF % dict(w=440, name=blank, date=blank, sig=blank)
        + """</div><div style="font-size:60px;color:#7c3aed;align-self:center">←</div><div><div style="font-weight:700;margin-bottom:8px;font-size:20px;color:#15803d">אחרי</div>""" + PDF % dict(w=440, name=pen("נועם לוי"), date=pen("12.1.2027"), sig=pen("דנה לוי")) + "</div></div>")),
    ("2-tikun-haklada", dict(bg="linear-gradient(135deg,#ea580c,#db2777)", h1="הקלדתם באנגלית במקום בעברית?", h2="מסמנים ולוחצים Alt+Shift+H – וזה מתוקן", bar="כל תיבת טקסט בכרום",
        body="""<div style="margin-top:34px;font-size:22px;color:#64748b">מה שיצא</div><div dir="ltr" style="margin-top:8px;border:2px solid #fca5a5;border-radius:14px;padding:26px;font-size:54px;text-align:left">__RAW__</div>
<div style="text-align:center;margin:30px 0"><span style="background:#0f172a;color:#fff;border-radius:12px;padding:14px 30px;font-size:34px;font-weight:700" dir="ltr">Alt + Shift + H</span></div>
<div style="font-size:22px;color:#64748b">אחרי</div><div style="margin-top:8px;border:2px solid #86efac;border-radius:14px;padding:26px;font-size:54px">__FIXED__</div>""")),
    ("3-yoman-ivri", dict(bg="linear-gradient(135deg,#0f766e,#1d4ed8)", h1="לוח עברי ביומן גוגל", h2="תאריך עברי, חגים ופרשת השבוע – התוסף מוביל להגדרה בלחיצה", bar="יומן Google",
        body="__CAL__")),
]


def calendar():
    days = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "שבת"]
    heb = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ז׳", "ח׳", "ט׳", "י׳", "י״א", "י״ב", "י״ג", "י״ד", "ט״ו", "ט״ז", "י״ז", "י״ח", "י״ט", "כ׳", "כ״א"]
    from datetime import date, timedelta
    start = date(2026, 12, 6)  # יום ראשון; חנוכה תשפ"ז מתחיל בליל 4.12, 6.12 = כ"ו בכסלו
    kislev = {6: "כ״ו כסלו", 7: "כ״ז כסלו", 8: "כ״ח כסלו", 9: "כ״ט כסלו", 10: "ל׳ כסלו", 11: "א׳ טבת", 12: "ב׳ טבת",
              13: "ג׳ טבת", 14: "ד׳ טבת", 15: "ה׳ טבת", 16: "ו׳ טבת", 17: "ז׳ טבת", 18: "ח׳ טבת", 19: "ט׳ טבת",
              20: "י׳ טבת", 21: "י״א טבת", 22: "י״ב טבת", 23: "י״ג טבת", 24: "י״ד טבת", 25: "ט״ו טבת", 26: "ט״ז טבת"}
    marks = {6: "חנוכה", 7: "חנוכה", 8: "חנוכה", 9: "חנוכה", 10: "חנוכה", 11: "חנוכה · ר״ח", 12: "חנוכה · פרשת מקץ",
             19: "פרשת ויגש", 20: "צום עשרה בטבת", 26: "פרשת ויחי"}
    cells = "".join('<div style="font-weight:700;color:#64748b;text-align:center;padding:4px">%s</div>' % d for d in days)
    for i in range(21):
        d = start + timedelta(days=i)
        m = marks.get(d.day)
        ev = '<div style="margin-top:8px;background:#0f766e;color:#fff;border-radius:6px;padding:3px 6px;font-size:14px">%s</div>' % m if m else ""
        cells += '<div style="border:1px solid #e2e8f0;border-radius:8px;height:148px;padding:8px"><div style="display:flex;justify-content:space-between"><b style="font-size:20px">%d</b><span style="color:#1d4ed8;font-weight:700;font-size:17px">%s</span></div>%s</div>' % (d.day, kislev[d.day], ev)
    return '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:-8px">%s</div>' % cells


EN = "qwertyuiopasdfghjkl;'zxcvbnm,./"
HE = "/'קראטוןםפשדגכעיחלךף,זסבהנמצתץ."


def fix(s):
    t = dict(zip(EN, HE))
    return "".join(t.get(c, c) for c in s)


RAW = "akuo nv bang"


def main():
    assert fix(RAW) == "שלום מה נשמע", fix(RAW)
    css = (EXT / "gmail.css").read_text(encoding="utf-8") + ".hk-chatima{font-size:24px!important;padding:14px 26px!important;box-shadow:0 0 0 6px rgba(124,58,237,.35)!important}"
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)
        pg = b.new_page(viewport={"width": 1280, "height": 800})
        for name, d in SHOTS:
            d = dict(d, css=css)
            d["body"] = d["body"].replace("__CAL__", calendar()).replace("__RAW__", RAW).replace("__FIXED__", fix(RAW))
            pg.set_content(BASE % d)
            if name.startswith("1"):
                pg.add_script_tag(content=(EXT / "gmail.js").read_text(encoding="utf-8"))
                pg.wait_for_selector(".hk-chatima")
            png = OUT / (name + ".png")
            pg.screenshot(path=str(png))
            Image.open(png).convert("RGB").save(png)
            over = pg.evaluate("() => { const w = document.querySelector('.win'), r = w.getBoundingClientRect(); const bad = [...w.querySelectorAll('.body *')].filter(e => { const x = e.getBoundingClientRect(); return x.width && (x.bottom > r.bottom + 1 || x.left < r.left - 1 || x.right > r.right + 1) }); return [r.bottom, bad.length, document.querySelector('h1').getBoundingClientRect().height] }")
            print(name, Image.open(png).size, "win_bottom,overflow,h1h =", over)
        b.close()


if __name__ == "__main__":
    main()
