"""בונה את ה-PDF של "ערכת שולחן שבת" ובודק את הציטוטים מול ספריא.

python -I -X utf8 tools/parasha_erka/build_erka.py tools/parasha_erka/miketz_5787.json
פלט: assets/erka/<slug>.pdf (Chrome headless). לא בונה בלי שער הדיוק: <stem>.gate.json (erka_gate.py – שכבה א)
ו-<stem>.review.json (שני מגיהים – שכבה ב) עם sha256 שתואם לתוכן הנוכחי (בלי dedication). בנוסף בודק שוב
את checks ופסוקי הפתיחה מול ספריא. נכשל = יציאה בקוד 1 ובלי PDF. עד 6 עמודים.
"""
import html, json, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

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
        for q in lv["qs"]:
            ref = q[2] if len(q) > 2 else ""
            if ref:
                sefaria(ref); ok += 1
    return ok, bad


E = html.escape
import base64
LOGO_IMG = '<img class="lgi" alt="" src="data:image/png;base64,%s">' % base64.b64encode((Path(__file__).resolve().parents[2] / "assets" / "icon-kelim-192.png").read_bytes()).decode()
SITE = "https://hakelim.com/matana/parasha/"
HAKDASHA = "https://hakelim.com/kodesh/parasha/hakdasha/?utm_source=pdf&utm_medium=hakdasha&utm_campaign=erka"
FONTS = ROOT / "assets" / "fonts"
QR = ROOT / "assets" / "erka" / "qr-erka.png"   # קוד QR קבוע לדף ההרשמה (utm_medium=qr)
CANDLE = ('<svg class="candle" viewBox="0 0 24 40" aria-hidden="true"><path d="M12 1c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 7.5 9 5 12 1z" fill="#f4a11e"/>'
          '<path d="M12 6c1.4 2 2.3 3.2 2.3 4.7a2.3 2.3 0 0 1-4.6 0C9.7 9.2 10.6 8 12 6z" fill="#fff3a6"/>'
          '<rect x="8.5" y="17" width="7" height="22" rx="1.5" fill="#4b1d95"/><rect x="11.4" y="14" width="1.2" height="4" fill="#2a1250"/></svg>')


def dedication_box(d):
    """שורת ההקדשה: שדה "dedication" בקובץ התוכן (למשל "לעילוי נשמת פלוני בן פלוני"). ריק = הזמנה להקדיש."""
    ded = (d.get("dedication") or "").strip()
    if ded:
        long = " long" if len(ded) > 42 else ""
        return '<div class="ded%s">%s<div><small>הערכה השבוע מוקדשת</small><b>%s</b><small>זכות הלימוד סביב השולחן מוקדשת באהבה</small></div>%s</div>' % (long, CANDLE, E(ded), CANDLE)
    return ('<div class="ded free">%s<div><b>לעילוי נשמת · לרפואה · להצלחה</b>'
            '<small>כאן יכולה להופיע ההקדשה שלכם. מקדישים את הערכה של שבוע הבא, בכל סכום: '
            '<a href="%s">hakelim.com/kodesh/parasha/hakdasha</a></small></div>%s</div>') % (CANDLE, E(HAKDASHA), CANDLE)

# זמני השבת לארבע ערים (Hebcal, בזמן הבנייה). ירושלים 40 דק', חיפה 30, שאר הערים 18 – ברירת המחדל של Hebcal בישראל.
ZMAN_CITIES = (("ירושלים", 281184), ("תל אביב", 293397), ("חיפה", 294801), ("באר שבע", 295530))
ZMANIM_URL = "https://hakelim.com/kodesh/shabat/?utm_source=pdf&utm_medium=zmanim&utm_campaign=erka"


def zmanim(d):
    """[(עיר, הדלקת נרות, צאת שבת)] לשבת שבשדה date. נכשל (חריגה) אם חסר זמן או שהתאריך לא תואם."""
    import datetime
    m = re.search(r"(\d{1,2})\.(\d{1,2})\.(\d{4})", d["date"])
    sat = datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
    fri = sat - datetime.timedelta(days=1)
    rows = []
    for name, gid in ZMAN_CITIES:
        url = "https://www.hebcal.com/shabbat?cfg=json&geonameid=%d&M=on&gy=%d&gm=%d&gd=%d" % (gid, fri.year, fri.month, fri.day)
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "hakelim-erka"}), timeout=30) as r:
            items = json.loads(r.read().decode("utf-8"))["items"]
        c = [i["date"] for i in items if i["category"] == "candles" and i["date"].startswith(fri.isoformat())]
        h = [i["date"] for i in items if i["category"] == "havdalah" and i["date"].startswith(sat.isoformat())]
        if not c or not h:
            raise RuntimeError("זמני שבת חסרים ל%s (%s)" % (name, sat))
        rows.append((name, c[0][11:16], h[0][11:16]))
    return rows


def zmanim_box(rows):
    """שורה אחת בכותרת: הדלקת נרות לכל עיר, וצאת שבת (כמעט זהה בכל הערים – הטווח)."""
    cand = " · ".join("%s %s" % (E(n), c) for n, c, h in rows)
    hs = sorted(h for n, c, h in rows)
    out = hs[0] if hs[0] == hs[-1] else "%s–%s" % (hs[0], hs[-1])
    return '<p class="zm">🕯️ <b>הדלקת נרות:</b> %s &nbsp;|&nbsp; <b>צאת שבת:</b> %s</p>' % (cand, out)


def render(d, zm=None):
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
    qr = '<img class="qr" alt="קוד QR להרשמה לערכה השבועית" src="%s">' % QR.as_uri() if QR.exists() else ""
    font = lambda name, fam: "@font-face{font-family:'%s';src:url('%s') format('woff');font-weight:100 900}" % (fam, (FONTS / name).as_uri())
    css = font("Assistant-wght.woff", "Assistant") + font("FrankRuhlLibre-wght.woff", "Frank Ruhl Libre") + CSS
    return """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>%(title)s – %(sub)s</title><style>%(css)s</style></head><body>
<header>
<div class="top">LOGO_IMG_X<span class="brand">מיזם הכלים של גילעד רחמים</span><span class="site">hakelim.com</span></div>
<p class="bsd">בס״ד</p>
<h1>%(title)s</h1><p class="sub">%(sub)s</p><p class="date">%(date)s</p>
%(zm)s
<div class="in"><span><b>%(nitems)d</b> דברי תורה של דקה</span><span><b>חידון</b> לילדים ב-%(nlv)d רמות גיל</span><span><b>שאלה</b> שפותחת שיחה</span></div>
</header>
%(ded)s
<p class="intro"><b>איך משתמשים?</b> %(intro)s</p>
%(cards)s
<section class="dis"><h2 class="sec">%(dtitle)s</h2><p>%(dlead)s</p><p class="three"><b>%(dlabel)s</b></p><ol>%(dans)s</ol><p class="src">מקור: %(dsrc)s</p></section>
<section class="quiz"><h2 class="sec">חידון לילדים</h2><p class="note">בוחרים רמה לפי הגיל. התשובות בעמוד האחרון – לא מציצים!</p>%(quiz)s</section>
<section class="ans"><h2 class="sec">תשובות לחידון</h2><div class="cols">%(answers)s</div></section>
<footer>
<div class="share">%(qr)s<div><b>קיבלתם את הערכה מחבר?</b><br>כל יום חמישי ערכה חדשה למייל, בחינם.<br>סורקים את הקוד או נכנסים: <a href="%(site)s?utm_source=pdf&amp;utm_medium=share&amp;utm_campaign=erka">hakelim.com/matana/parasha</a></div></div>
<p class="give"><b>להקדיש את הערכה של שבוע הבא</b>, לעילוי נשמת, לרפואה או להצלחה, בכל סכום<br>ביט / פייבוקס 058-404-9049 · <a href="%(hak)s">לטופס ההקדשה</a></p>
<p class="by">LOGO_IMG_X מיזם הכלים של גילעד רחמים · בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות · מיזם חסד, בלי כוונת רווח</p>
<p class="more">זמני השבת לפי Hebcal (ירושלים 40 דק׳ לפני השקיעה, חיפה 30, תל אביב ובאר שבע 18). עיר אחרת: <a href="%(zmu)s">hakelim.com/kodesh/shabat</a></p>
<p class="more">עוד כלים בחינם לבית ולשבת: <a href="https://hakelim.com/kelim/?utm_source=pdf&amp;utm_medium=brand&amp;utm_campaign=erka">hakelim.com/kelim</a></p>
<p class="gniza">הדף מכיל דברי תורה ופסוקים – נא לנהוג בו בכבוד ולהניחו בגניזה.</p>
</footer></body></html>""".__mod__({
        "title": E(d["title"]), "sub": E(d["subtitle"]), "date": E(d["date"]), "intro": E(d["intro"]), "css": css,
        "nitems": len(d["items"]), "nlv": len(d["quiz"]), "ded": dedication_box(d), "zm": zmanim_box(zm) if zm else "", "zmu": E(ZMANIM_URL), "qr": qr, "site": SITE, "hak": E(HAKDASHA),
        "cards": "\n".join(cards), "quiz": "".join(quiz), "dtitle": E(dis["title"]), "dlabel": E(dis.get("answers_label", "שלוש התשובות של הבית יוסף:")),"dlead": E(dis["lead"]),
        "dans": "".join("<li>%s</li>" % E(a) for a in dis["answers"]), "dsrc": E(dis["source"]), "answers": answers}).replace("LOGO_IMG_X", LOGO_IMG)


CSS = """
@page{size:A4;margin:10mm 11mm 14mm;
 @bottom-center{content:"מיזם הכלים של גילעד רחמים  ·  hakelim.com  ·  ערכת שולחן שבת, בחינם";font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:8.5pt;font-weight:700;color:#4b1d95}
 @bottom-left{content:"עמוד " counter(page) " מתוך " counter(pages);font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:8.5pt;color:#6a657d}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:11.6pt;line-height:1.4;color:#1d2230}
header{position:relative;background:linear-gradient(135deg,#4b1d95,#c2185b 60%,#f4511e);color:#fff;border-radius:16px;text-align:center;padding:10px 12px 14px;overflow:hidden}
header:before,header:after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.09)}
header:before{width:170px;height:170px;top:-70px;left:-50px}header:after{width:230px;height:230px;bottom:-130px;right:-70px}
.top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;color:#2a1250;border-radius:99px;padding:4px 6px 4px 14px;font-size:10.5pt;font-weight:700}
.lgi{width:30px;height:30px;border-radius:8px;vertical-align:middle;margin-inline-end:6px}.logo{background:#ffe600;color:#2a1250;border-radius:99px;padding:1px 12px;font-weight:900;font-size:11pt}.logo.dark{background:#4b1d95;color:#fff}
.site{direction:ltr;font-weight:800;color:#4b1d95}
.bsd{position:relative;margin:5px 0 0;font-size:9pt;text-align:right;opacity:.9}
header h1{position:relative;font-size:35pt;margin:0;font-weight:900;line-height:1.1;letter-spacing:-.3pt}
.sub{position:relative;margin:3px 0 0;font-size:19pt;font-weight:800;color:#ffe600}.date{position:relative;margin:1px 0 0;font-size:11.5pt}
.in{position:relative;display:flex;justify-content:center;gap:7px;margin-top:9px;flex-wrap:wrap}
.in span{background:rgba(42,18,80,.55);border:1.5px solid rgba(255,255,255,.55);border-radius:99px;padding:3px 13px;font-size:10.8pt;font-weight:600}.in b{color:#ffe600;font-weight:900}
.ded{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;margin:9px 0 0;padding:8px 14px;border:2px solid #c9a227;border-radius:12px;background:#fffaf0;outline:1px solid #e9d9a0;outline-offset:-5px}
.ded:not(.free){padding:5px 14px}.ded:not(.free) small{font-size:9pt}.ded.long{margin-top:6px}.ded.long small{display:none}.ded.long b{font-size:12.5pt!important}.ded b{display:block;font-family:'Frank Ruhl Libre','David',serif;font-size:17pt;font-weight:700;color:#2a1250;line-height:1.25}
.ded small{display:block;font-size:9.8pt;color:#5d5675}.ded.free b{font-size:14.5pt}
.candle{flex:0 0 15px;width:15px;height:26px}
.intro{background:#fff4cc;border-radius:10px;padding:8px 14px;margin:9px 0;font-weight:600}.intro b{color:#a3124f}
.dt{break-inside:avoid;border:1.5px solid #d9cdf3;border-right:6px solid #4b1d95;border-radius:12px;padding:5px 12px;margin:0 0 6px}
.dt h2{margin:0 0 5px;font-size:14.5pt;color:#4b1d95;display:flex;align-items:center;gap:9px;line-height:1.25;font-weight:800}
.n{flex:0 0 28px;width:28px;height:28px;letter-spacing:-.5pt;border-radius:50%;background:linear-gradient(135deg,#c2185b,#f4511e);color:#fff;font-size:13pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.dt p{margin:0 0 5px}
.verse{font-family:'Frank Ruhl Libre','David',serif;font-size:13.2pt;font-weight:500;background:#f4f0fd;border-radius:8px;padding:4px 10px}.verse small{font-family:'Assistant','Segoe UI',sans-serif;font-size:9pt;color:#5d5675}
.les{background:#e6f6ec;border-right:5px solid #178a4c;border-radius:8px;padding:5px 10px;margin:3px 0 5px}.les b{color:#0f6a39}
.ask{background:#fff0e3;border-right:5px solid #f4511e;border-radius:8px;padding:5px 10px}.ask b{color:#b3360a}
.src{font-size:9.5pt;color:#4a4560;margin:2px 0 0!important}
.sec{background:linear-gradient(135deg,#4b1d95,#c2185b);color:#fff;border-radius:10px;padding:7px 14px;font-size:18pt;margin:0 0 8px;font-weight:800}
.quiz,.ans{break-before:page}.dis{break-inside:avoid;margin-top:10px}
.note{margin:0 0 8px;font-weight:600}
.lv{break-inside:avoid;border:1.5px solid #d9cdf3;border-radius:12px;padding:6px 14px;margin-bottom:9px}
.lv h3{margin:0 0 3px;color:#c2185b;font-size:15pt}.lv h3 small{color:#5d5675;font-size:10.5pt}
.lv ol{margin:0;padding-right:22px;font-size:12.6pt}.lv li{margin:5px 0}
.dis p{margin:0 0 9px}.dis ol{padding-right:22px}.dis li{margin-bottom:10px;background:#f4f0fd;border-radius:8px;padding:6px 10px}
.cols h4{margin:8px 0 2px;color:#c2185b;font-size:13.5pt}.cols ol{margin:0;padding-right:20px}.cols li{margin:1px 0}
footer{margin-top:14px;border-top:3px solid #f4511e;padding-top:9px;text-align:center;font-size:11pt;break-inside:avoid}
footer p{margin:5px 0}
.share{display:flex;align-items:center;gap:14px;text-align:right;background:#fff4cc;border-radius:12px;padding:9px 14px}
.qr{flex:0 0 88px;width:88px;height:88px;background:#fff;border-radius:8px;padding:4px}
.give{background:#fffaf0;border:1.5px solid #c9a227;border-radius:10px;padding:6px 10px}
.by{font-weight:700;color:#2a1250}a{color:#4b1d95;font-weight:700}.gniza{font-size:9pt;color:#777}
.zm{position:relative;margin:4px auto 0;font-size:9.6pt;background:rgba(42,18,80,.45);border-radius:99px;padding:2px 12px;display:inline-block}.zm b{color:#ffe600}
"""


def main():
    src = Path(sys.argv[1])
    d = json.loads(src.read_text(encoding="utf-8"))
    from erka_gate import content_sha
    sha = content_sha(d)
    for kind, name in (("gate", "שער הדיוק (erka_gate.py)"), ("review", "סבב המגיהים (erka_gate.py --review-done)")):
        f = src.with_suffix("." + kind + ".json")
        if not f.exists() or json.loads(f.read_text(encoding="utf-8")).get("sha256") != sha:
            print("סירוב: %s לא עבר על התוכן הנוכחי (%s חסר או לא תואם). לא בונים." % (name, f.name))
            return 1
    ok, bad = verify(d)
    print("בדיקת מקורות: %d תקינים, %d נכשלו" % (ok, len(bad)))
    if bad:
        print("\n".join(bad)); return 1
    out = ROOT / "assets" / "erka" / (d["slug"] + ".pdf")
    out.parent.mkdir(parents=True, exist_ok=True)
    zm = zmanim(d)
    print("זמני שבת:", " · ".join("%s %s-%s" % z for z in zm))
    with tempfile.TemporaryDirectory() as td:
        page = Path(td) / "erka.html"
        page.write_text(render(d, zm), encoding="utf-8")
        if "--html" in sys.argv:
            Path(sys.argv[sys.argv.index("--html") + 1]).write_text(render(d, zm), encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=" + str(Path(td) / "p"),
                        "--virtual-time-budget=4000", "--print-to-pdf=" + str(out), page.as_uri()], check=True, capture_output=True, timeout=120)
    raw = out.read_bytes()
    pages = len(re.findall(rb"/Type\s*/Page[^s]", raw))
    print("PDF: %s · %d KB · %d עמודים" % (out, len(raw) // 1024, pages))
    if pages > 6:
        print("נכשל: יותר מ-6 עמודים. לקצר את גוף הדברים.")
        out.unlink(); return 1
    words = [len(" ".join(i["body"]).split()) for i in d["items"]]
    print("מילים לדבר תורה:", words)
    return 0


if __name__ == "__main__":
    sys.exit(main())
