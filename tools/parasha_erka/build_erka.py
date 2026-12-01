"""בונה את ה-PDF של "ערכת שולחן שבת" ובודק את הציטוטים מול ספריא.

python -I -X utf8 tools/parasha_erka/build_erka.py tools/parasha_erka/miketz_5787.json [--no-check]
פלט: assets/erka/<slug>.pdf (Chrome headless). בדיקה: כל ציטוט ב-checks ובפסוקי הפתיחה חייב להימצא
במקור בספריא (בלי ניקוד, טעמים ופיסוק; כתיב מלא/חסר לא מנורמל). נכשל = יציאה בקוד 1 ובלי PDF.
"""
import html, json, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
_cache = {}


def sefaria(ref):
    if ref not in _cache:
        u = "https://www.sefaria.org/api/v3/texts/" + urllib.parse.quote(ref) + "?version=hebrew"
        d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "source-check"}), timeout=40))

        def flat(x):
            return [x] if isinstance(x, str) else [s for y in (x or []) for s in flat(y)]
        _cache[ref] = " ".join(re.sub(r"<[^>]+>", "", html.unescape(s)) for s in flat(d["versions"][0]["text"]))
    return _cache[ref]


def norm_map(s):
    """טקסט בלי ניקוד/טעמים/פיסוק, ולכל תו המיקום שלו בטקסט המקורי."""
    out, pos = [], []
    for i, ch in enumerate(s):
        if "א" <= ch <= "ת":
            out.append(ch); pos.append(i)
        elif (ch.isspace() or ch in "־׀-–") and out and out[-1] != " ":
            out.append(" "); pos.append(i)
    return "".join(out), pos


def find(ref, frag):
    src = sefaria(ref)
    n, pos = norm_map(src)
    f = norm_map(frag)[0].strip()
    k = n.find(f)
    if k < 0:
        return None
    a, b = pos[k], pos[k + len(f) - 1] + 1
    while b < len(src) and "֑" <= src[b] <= "ׇ" and src[b] not in "־׀׃":
        b += 1
    return re.sub(r"[֑-ֽ֯׀׃]", "", src[a:b]).replace("׀", "").strip()


def verify(d):
    bad, ok = [], 0
    for it in d["items"]:
        if it["verse"]:
            v = find(*it["verse"])
            if v is None:
                bad.append("פסוק: %s" % it["title"])
            else:
                it["verse_text"] = re.sub(r"\s+", " ", v); ok += 1
    for it in d["items"] + [d["discussion"]]:
        for ref, frag in it["checks"]:
            if find(ref, frag) is None:
                bad.append("%s ← %s" % (ref, frag))
            else:
                ok += 1
    for lv in d["quiz"]:
        for q, a, ref in lv["qs"]:
            if ref:
                sefaria(ref); ok += 1
    return ok, bad


E = html.escape


def render(d):
    cards = []
    for n, it in enumerate(d["items"], 1):
        verse = ('<p class="verse">%s <small>(%s)</small></p>' % (E(it["verse_text"]), E(it["verse_label"]))) if it["verse"] else ""
        cards.append('<section class="dt"><h2><span class="n">%d</span>%s</h2>%s%s<div class="les"><b>לקחת מהשולחן:</b> %s</div><p class="ask"><b>לשאול:</b> %s</p><p class="src">מקור: %s</p></section>'
                     % (n, E(it["title"]), verse, "".join("<p>%s</p>" % E(p) for p in it["body"]), E(it["lesson"]), E(it["ask"]), E(it["source"])))
    quiz = []
    for lv in d["quiz"]:
        quiz.append('<div class="lv"><h3>%s <small>%s</small></h3><ol>%s</ol></div>' % (E(lv["level"]), E(lv["ages"]), "".join("<li>%s</li>" % E(q[0]) for q in lv["qs"])))
    answers = "".join('<div><h4>%s</h4><ol>%s</ol></div>' % (E(lv["level"]), "".join("<li>%s</li>" % E(q[1]) for q in lv["qs"])) for lv in d["quiz"])
    dis = d["discussion"]
    return """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>%(title)s – %(sub)s</title><style>%(css)s</style></head><body>
<header><p class="brand">מיזם הכלים של גילעד רחמים</p><h1>%(title)s</h1><p class="sub">%(sub)s</p><p class="date">%(date)s</p></header>
<p class="intro">%(intro)s</p>
%(cards)s
<section class="quiz"><h2 class="sec">חידון לילדים</h2><p class="note">בוחרים רמה לפי הגיל. התשובות בעמוד האחרון – לא מציצים!</p>%(quiz)s</section>
<section class="dis"><h2 class="sec">%(dtitle)s</h2><p>%(dlead)s</p><p class="three"><b>שלוש התשובות של הבית יוסף:</b></p><ol>%(dans)s</ol><p class="src">מקור: %(dsrc)s</p></section>
<section class="ans"><h2 class="sec">תשובות לחידון</h2><div class="cols">%(answers)s</div></section>
<footer>
<p class="share"><b>קיבלתם את הערכה מחבר?</b> כל יום חמישי ערכה חדשה למייל, בחינם: <a href="https://hakelim.com/matana/parasha/?utm_source=pdf&amp;utm_medium=share&amp;utm_campaign=erka">hakelim.com/matana/parasha</a></p>
<p><b>להקדיש את דברי התורה של השבוע, בכל סכום:</b> ביט / פייבוקס 058-404-9049 · <a href="https://hakelim.com/matana/parasha/toda/?utm_source=pdf&amp;utm_medium=hakdasha">לפרטים</a></p>
<p>מיזם הכלים של גילעד רחמים · מיזם חסד, בלי כוונת רווח · 058-404-9049</p>
<p class="gniza">הדף מכיל דברי תורה ופסוקים – נא לנהוג בו בכבוד ולהניחו בגניזה.</p>
</footer></body></html>""" % {
        "title": E(d["title"]), "sub": E(d["subtitle"]), "date": E(d["date"]), "intro": E(d["intro"]), "css": CSS,
        "cards": "\n".join(cards), "quiz": "".join(quiz), "dtitle": E(dis["title"]), "dlead": E(dis["lead"]),
        "dans": "".join("<li>%s</li>" % E(a) for a in dis["answers"]), "dsrc": E(dis["source"]), "answers": answers}


CSS = """
@page{size:A4;margin:10mm 11mm 11mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Heebo','Assistant','Segoe UI',Arial,sans-serif;font-size:11.6pt;line-height:1.42;color:#1d2230}
header{background:linear-gradient(135deg,#4b1d95,#c2185b 60%,#f4511e);color:#fff;border-radius:14px;text-align:center;padding:14px 10px 16px}
header h1{font-size:32pt;margin:2px 0;font-weight:900;line-height:1.15}
.brand{margin:0;font-size:10.5pt;opacity:.95}.sub{margin:2px 0;font-size:18pt;font-weight:800;color:#fff3a6}.date{margin:2px 0 0;font-size:11.5pt}
.intro{background:#fff4cc;border-radius:10px;padding:9px 14px;margin:10px 0;font-weight:600}
.dt{break-inside:avoid;border:1.5px solid #d9cdf3;border-radius:12px;padding:6px 12px 7px;margin:0 0 7px}
.dt h2{margin:0 0 5px;font-size:14pt;color:#4b1d95;display:flex;align-items:center;gap:9px;line-height:1.25}
.n{flex:0 0 28px;height:28px;border-radius:50%;background:#c2185b;color:#fff;font-size:13pt;display:flex;align-items:center;justify-content:center}
.dt p{margin:0 0 5px}
.verse{font-family:'Frank Ruhl Libre','David',serif;font-size:13pt;background:#f4f0fd;border-radius:8px;padding:4px 10px}.verse small{font-family:'Heebo','Segoe UI',sans-serif;font-size:9pt;color:#5d5675}
.les{background:#e6f6ec;border-right:5px solid #178a4c;border-radius:8px;padding:5px 10px;margin:3px 0 5px}
.ask{background:#fff0e3;border-radius:8px;padding:5px 10px}
.src{font-size:9.5pt;color:#6a657d;margin:2px 0 0!important}
.sec{background:#4b1d95;color:#fff;border-radius:10px;padding:7px 14px;font-size:18pt;margin:0 0 8px}
.quiz,.ans{break-before:page}.dis{break-inside:avoid;margin-top:10px}
.note{margin:0 0 8px;font-weight:600}
.lv{break-inside:avoid;border:1.5px solid #d9cdf3;border-radius:12px;padding:6px 14px;margin-bottom:9px}
.lv h3{margin:0 0 3px;color:#c2185b;font-size:15pt}.lv h3 small{color:#5d5675;font-size:10.5pt}
.lv ol{margin:0;padding-right:20px}.lv li{margin:2px 0}
.dis p{margin:0 0 9px}.dis ol{padding-right:22px}.dis li{margin-bottom:10px;background:#f4f0fd;border-radius:8px;padding:6px 10px}
.cols h4{margin:8px 0 2px;color:#c2185b;font-size:13.5pt}.cols ol{margin:0;padding-right:20px}.cols li{margin:1px 0}
footer{margin-top:14px;border-top:3px solid #f4511e;padding-top:9px;text-align:center;font-size:11pt;break-inside:avoid}
footer p{margin:4px 0}.share{background:#fff4cc;border-radius:10px;padding:8px}a{color:#4b1d95;font-weight:700}.gniza{font-size:9pt;color:#777}
"""


def main():
    src = Path(sys.argv[1])
    d = json.loads(src.read_text(encoding="utf-8"))
    ok, bad = verify(d)
    print("בדיקת מקורות: %d תקינים, %d נכשלו" % (ok, len(bad)))
    if bad:
        print("\n".join(bad)); return 1
    out = ROOT / "assets" / "erka" / (d["slug"] + ".pdf")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        page = Path(td) / "erka.html"
        page.write_text(render(d), encoding="utf-8")
        if "--html" in sys.argv:
            Path(sys.argv[sys.argv.index("--html") + 1]).write_text(render(d), encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=" + str(Path(td) / "p"),
                        "--virtual-time-budget=4000", "--print-to-pdf=" + str(out), page.as_uri()], check=True, capture_output=True, timeout=120)
    raw = out.read_bytes()
    print("PDF: %s · %d KB · %d עמודים" % (out, len(raw) // 1024, len(re.findall(rb"/Type\s*/Page[^s]", raw))))
    words = [len(" ".join(i["body"]).split()) for i in d["items"]]
    print("מילים לדבר תורה:", words)
    return 0


if __name__ == "__main__":
    sys.exit(main())
