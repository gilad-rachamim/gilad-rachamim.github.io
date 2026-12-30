"""בונה את ה-PDF של "ערכת שולחן שבת" ובודק את הציטוטים מול ספריא.

python -I -X utf8 tools/parasha_erka/build_erka.py tools/parasha_erka/miketz_5787.json
פלט: assets/erka/<slug>.pdf (Chrome headless). לא בונה בלי שער הדיוק: <stem>.gate.json (erka_gate.py – שכבה א)
ו-<stem>.review.json (שני מגיהים – שכבה ב) עם sha256 שתואם לתוכן הנוכחי (בלי dedication). בנוסף בודק שוב
את checks ופסוקי הפתיחה מול ספריא. נכשל = יציאה בקוד 1 ובלי PDF. עד 6 עמודים.
"""
import html, json, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from shem import shem_all  # noqa: E402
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
        _cache[ref] = shem_all(" ".join(re.sub(r"<[^>]+>", "", html.unescape(s)) for s in flat(d["versions"][0]["text"])))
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
    f = norm_map(shem_all(frag))[0].strip()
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
    for it in d["items"] + [d["discussion"]] + extras(d):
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


def extras(d):
    """מדורים אופציונליים (29.12.2026, משוב מנויים): סיפור לילדים ושו"ת קצר בהלכה."""
    return ([d["story"]] if d.get("story") else []) + list((d.get("halacha") or {}).get("items", []))


HALACHA_END = "להלכה למעשה – שאלו רב."


def story_box(d):
    s = d.get("story")
    if not s:
        return ""
    return ('<section class="story"><h2 class="sec">%s</h2>%s<p class="ask"><b>חידה:</b> %s</p><p class="src">מקור: %s</p></section>'
            % (E(s["title"]), "".join("<p>%s</p>" % E(p) for p in s["body"]), E(s["riddle"]), E(s["source"])))


def halacha_box(d):
    h = d.get("halacha")
    if not h:
        return ""
    rows = list(('<div class="qa"><p class="q"><b>שאלה:</b> %s</p><p><b>תשובה:</b> %s</p><p class="src">מקור: %s</p></div>'
                   % (E(q["q"]), E(q["a"]), E(q["source"])) for q in h["items"]))
    return ('<section class="hal"><div class="keep"><h2 class="sec">שאלות ותשובות בהלכה</h2>%s</div>%s<p class="rav">%s</p></section>'
            % (rows[0], "".join(rows[1:]), E(HALACHA_END)))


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
        names = [x.strip() for x in ded.split(";") if x.strip()]   # כמה הקדשות: מופרדות ב-;
        long = " long" if len(names) > 1 or len(ded) > 42 else ""
        tail = "" if long else "<small>זכות הלימוד סביב השולחן מוקדשת באהבה</small>"   # בלי display:none – שער התוכן פוסל טקסט מוסתר
        return '<div class="ded%s">%s<div><small>הערכה השבוע מוקדשת</small><b>%s</b>%s</div>%s</div>' % (long, CANDLE, " · ".join('<span style="white-space:nowrap">%s</span>' % E(x) for x in names), tail, CANDLE)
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
    if d.get("story"):
        answers += '<div><h4>החידה</h4><p>%s</p></div>' % E(d["story"]["riddle_answer"])
    dis = d["discussion"]
    qr = '<img class="qr" alt="קוד QR להרשמה לערכה השבועית" src="%s">' % QR.as_uri() if QR.exists() else ""
    font = lambda name, fam: "@font-face{font-family:'%s';src:url('%s') format('woff');font-weight:100 900}" % (fam, (FONTS / name).as_uri())
    css = font("Assistant-wght.woff", "Assistant") + font("FrankRuhlLibre-wght.woff", "Frank Ruhl Libre") + CSS
    return """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>%(title)s – %(sub)s</title><style>%(css)s</style></head><body%(bcls)s>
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
%(halacha)s
%(story)s
<section class="quiz keep"><h2 class="sec">חידון לילדים</h2><p class="note">בוחרים רמה לפי הגיל. התשובות בסוף הערכה – לא מציצים!</p><div class="lvs">%(quiz)s</div></section>
<section class="ans keep"><h2 class="sec">תשובות לחידון</h2><div class="cols">%(answers)s</div></section>
<footer>
<div class="share">%(qr)s<div><b>קיבלתם את הערכה מחבר?</b><br>כל יום חמישי ערכה חדשה למייל, בחינם.<br>סורקים את הקוד או נכנסים: <a href="%(site)s?utm_source=pdf&amp;utm_medium=share&amp;utm_campaign=erka">hakelim.com/matana/parasha</a></div></div>
<p class="give"><b>להקדיש את הערכה של שבוע הבא</b>, לעילוי נשמת, לרפואה או להצלחה, בכל סכום<br>ביט / פייבוקס 058-404-9049 · <a href="%(hak)s">לטופס ההקדשה</a></p>
<p class="by">LOGO_IMG_X מיזם הכלים של גילעד רחמים · בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות · מיזם חסד, בלי כוונת רווח</p>
<p class="more">זמני השבת לפי Hebcal (ירושלים 40 דק׳ לפני השקיעה, חיפה 30, תל אביב ובאר שבע 18). עיר אחרת: <a href="%(zmu)s">hakelim.com/kodesh/shabat</a></p>
<p class="more">עוד כלים בחינם לבית ולשבת: <a href="https://hakelim.com/kelim/?utm_source=pdf&amp;utm_medium=brand&amp;utm_campaign=erka">hakelim.com/kelim</a></p>
<p class="gniza">הדף מכיל דברי תורה ופסוקים – נא לנהוג בו בכבוד ולהניחו בגניזה.</p>
</footer></body></html>""".__mod__({
        "bcls": ' class="x"' if extras(d) else "", "halacha": halacha_box(d), "story": story_box(d),
        "title": E(d["title"]), "sub": E(d["subtitle"]), "date": E(d["date"]), "intro": E(d["intro"]), "css": css,
        "nitems": len(d["items"]), "nlv": len(d["quiz"]), "ded": dedication_box(d), "zm": zmanim_box(zm) if zm else "", "zmu": E(ZMANIM_URL), "qr": qr, "site": SITE, "hak": E(HAKDASHA),
        "cards": "\n".join(cards), "quiz": "".join(quiz), "dtitle": E(dis["title"]), "dlabel": E(dis.get("answers_label", "שלוש התשובות של הבית יוסף:")),"dlead": E(dis["lead"]),
        "dans": "".join("<li>%s</li>" % E(a) for a in dis["answers"]), "dsrc": E(dis["source"]), "answers": answers}).replace("LOGO_IMG_X", LOGO_IMG)


# זוגות צבע טקסט/רקע שבשימוש בעיצוב (מתוך CSS) – כולם חייבים ניגודיות 4.5:1 לפחות (נגישות והדפסה אפורה)
PALETTE_PAIRS = [("#0b1330", "#ffffff"), ("#0b1330", "#eef3ff"), ("#0b1330", "#fff4c2"), ("#001a5c", "#ffc400"), ("#001a5c", "#ffffff"),
                 ("#001a5c", "#eef3ff"), ("#001a5c", "#fff4c2"), ("#ffffff", "#001a5c"), ("#ffffff", "#0847c4"), ("#ffd23f", "#001a5c"),
                 ("#3d4b70", "#ffffff"), ("#3d4b70", "#eef3ff"), ("#0847c4", "#ffffff"), ("#0847c4", "#eef3ff"), ("#dbe6ff", "#0847c4"),
                 ("#cfdcff", "#1a46c4"), ("#ffd23f", "#1a46c4"), ("#ffffff", "#1a46c4"), ("#001a5c", "#ffffff")]


def _lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contrast_problems():
    out = []
    for fg, bg in PALETTE_PAIRS:
        a, b = sorted((_lum(fg), _lum(bg)), reverse=True)
        r = (a + 0.05) / (b + 0.05)
        if r < 4.5:
            out.append("ניגודיות נמוכה %s על %s: %.1f" % (fg, bg, r))
    return out


CSS = """
/* עיצוב 18.12.2026 – שפת העיצוב החדשה של hakelim.com: כחול עמוק (#001a5c), כחול הדגשה (#0847c4), רקע כחלחל (#e3edff) לכרטיסים,
   זהב (#ffc400) רק לכפתורים/תגיות/מספרים. דף לבן (ההדפסה לשולחן שבת: בלי רקע עד קצה הדף), גבולות קשיחים בלי טשטוש (וקטורי). */
:root{--navy:#001a5c;--blue:#0847c4;--sky:#e3edff;--sky2:#eef3ff;--line:#c3d2f5;--gold:#ffc400;--gold2:#ffd23f;--goldd:#b98900;--ink:#0b1330;--mut:#3d4b70;--cream:#fff4c2;--green:#0f7f3e}
@page{size:A4;margin:10mm 11mm 14mm;
 @bottom-center{content:"מיזם הכלים של גילעד רחמים  ·  hakelim.com  ·  ערכת שולחן שבת, בחינם";font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:8.5pt;font-weight:700;color:#001a5c}
 @bottom-left{content:"עמוד " counter(page) " מתוך " counter(pages);font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:8.5pt;color:#3d4b70}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Assistant','Segoe UI',Arial,sans-serif;font-size:11.6pt;line-height:1.4;color:var(--ink)}
header{position:relative;background:radial-gradient(circle at 85% 0,#1a46c4,#001a5c 62%);color:#fff;border-radius:22px;border-bottom:4px solid var(--gold);text-align:center;padding:8px 14px 10px;overflow:hidden}
header:before,header:after{content:"";position:absolute;border-radius:50%;border:2px solid rgba(255,196,0,.28)}
header:before{width:150px;height:150px;top:-62px;left:-44px}header:after{width:210px;height:210px;bottom:-118px;right:-66px;border-color:rgba(255,255,255,.14)}
.top{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;background:#fff;color:var(--navy);border-radius:99px;padding:4px 10px;font-size:10.5pt;font-weight:800}
.lgi{width:30px;height:30px;border-radius:8px;vertical-align:middle;margin-inline-end:6px}
.top .lgi{justify-self:start}
.site{justify-self:end;direction:ltr;font-weight:800;color:var(--blue)}
.bsd{position:relative;margin:5px 0 0;font-size:9pt;text-align:right;color:#cfdcff}
header h1{position:relative;display:inline-block;margin:2px 0 0;font-size:12.5pt;font-weight:900;line-height:1.2;color:var(--navy);background:var(--gold);border-radius:99px;padding:2px 16px;box-shadow:0 3px 0 var(--goldd)}
.sub{position:relative;margin:7px 0 0;font-family:'Frank Ruhl Libre','David',serif;font-size:32pt;font-weight:900;line-height:1.05;color:#fff}.date{position:relative;margin:3px 0 0;font-size:11.5pt;font-weight:600;color:var(--gold2)}
.in{position:relative;display:flex;justify-content:center;gap:7px;margin-top:9px;flex-wrap:wrap}
.in span{background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.5);border-radius:99px;padding:3px 13px;font-size:10.8pt;font-weight:600}.in b{color:var(--gold2);font-weight:900}
.zm{position:relative;margin:7px auto 0;font-size:9.8pt;background:#fff;color:var(--navy);border:2px solid var(--gold);border-radius:99px;padding:2px 13px;display:inline-block;font-weight:600}.zm b{color:var(--blue);font-weight:900}
.ded{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;margin:10px 0 0;padding:8px 14px;border:3px solid var(--gold);border-radius:16px;background:#fff;box-shadow:0 3px 0 var(--goldd)}
.ded:not(.free){padding:5px 14px}.ded:not(.free) small{font-size:9pt}.ded.long{margin-top:8px}.ded.long b{font-size:12.5pt!important}.ded b{display:block;font-family:'Frank Ruhl Libre','David',serif;font-size:17pt;font-weight:900;color:var(--navy);line-height:1.25}
.ded small{display:block;font-size:9.8pt;color:var(--mut)}.ded.free b{font-size:14.5pt}
.candle{flex:0 0 15px;width:15px;height:26px}
.intro{background:var(--cream);border-right:6px solid var(--gold);border-radius:12px;padding:5px 14px;margin:8px 0;font-weight:600}.intro b{color:var(--navy);font-weight:900}
.dt{break-inside:avoid;background:var(--sky2);border:2px solid var(--line);border-right:7px solid var(--blue);border-radius:14px;padding:4px 11px 5px;margin:0 0 6px;box-shadow:0 2px 0 var(--line)}
.dt h2{margin:0 0 3px;font-size:14pt;color:var(--navy);display:flex;align-items:center;gap:9px;line-height:1.25;font-weight:900}
.n{flex:0 0 28px;width:28px;height:28px;letter-spacing:-.5pt;border-radius:50%;background:var(--navy);color:var(--gold);border:2px solid var(--gold);font-size:12.5pt;font-weight:900;display:flex;align-items:center;justify-content:center}
.dt p{margin:0 0 3px}
.verse{font-family:'Frank Ruhl Libre','David',serif;font-size:13.4pt;font-weight:700;color:var(--navy);background:#fff;border:1.5px solid var(--line);border-right:5px solid var(--gold);border-radius:9px;padding:2px 10px}.verse small{font-family:'Assistant','Segoe UI',sans-serif;font-size:9pt;font-weight:600;color:var(--mut)}
.les{background:var(--cream);border-right:5px solid var(--gold);border-radius:9px;padding:3px 10px;margin:3px 0 4px}.les b{color:var(--navy);font-weight:900}
.ask{background:#fff;border:2px solid var(--navy);border-radius:9px;padding:2px 10px}.ask b{display:inline-block;background:var(--navy);color:var(--gold2);border-radius:99px;padding:0 9px;margin-inline-end:4px;font-weight:900}
.src{font-size:9.5pt;color:var(--mut);margin:3px 0 0!important}
.sec{background:var(--navy);color:#fff;border-bottom:4px solid var(--gold);border-radius:14px;padding:7px 16px;font-family:'Frank Ruhl Libre','David',serif;font-size:19pt;margin:0 0 9px;font-weight:900}
/* 29.12.2026, גילעד: בלי שטחים לבנים ובלי כותרת לבד בתחתית עמוד – אין מעבר עמוד כפוי, הכותרת צמודה לתוכן */
.lvs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:stretch}.lvs .lv{margin:0;padding:5px 8px 6px}.lvs .lv h3{font-size:12pt;padding:1px 10px}.lvs .lv h3 small{display:block;font-size:9pt}.lvs .lv ol{font-size:10.6pt;padding-right:16px;line-height:1.28}.lvs .lv li{margin:2px 0}
.keep,.dis{break-inside:avoid}.quiz,.ans{margin-top:12px}.dis{margin-top:12px}
.dis p{margin:0 0 9px}.dis ol{list-style:none;counter-reset:a;padding:0;margin:0}.dis li{counter-increment:a;position:relative;margin-bottom:9px;background:var(--sky2);border:2px solid var(--line);border-radius:10px;padding:6px 44px 6px 10px}
.dis li:before{content:counter(a);position:absolute;right:9px;top:7px;width:26px;height:26px;border-radius:50%;background:var(--gold);color:var(--navy);font-weight:900;text-align:center;line-height:26px;box-shadow:0 2px 0 var(--goldd)}
.hal,.story{margin-top:12px}.qa{break-inside:avoid;background:var(--sky2);border:2px solid var(--line);border-right:7px solid var(--blue);border-radius:14px;padding:4px 11px 5px;margin-bottom:6px}
.qa p,.story p{margin:0 0 3px}.qa b{color:var(--navy);font-weight:900}.hal .sec,.story .sec{break-after:avoid}.rav{font-weight:800;color:var(--navy);text-align:center;margin:3px 0 0}
.story{break-inside:avoid;background:var(--cream);border:2px solid var(--gold);border-radius:14px;padding:6px 12px 8px}
/* ערכה עם מדורי סיפור/הלכה: צפוף יותר כדי להישאר בתוך 6 עמודים, בלי לוותר על תוכן */
body.x{font-size:11pt;line-height:1.33}.x .dt{margin-bottom:5px;padding:3px 10px 4px}.x .dt h2{font-size:13pt}.x .verse{font-size:12.6pt}
.x .quiz,.x .ans{margin-top:6px}
.x .lv{padding:3px 12px 4px;margin-bottom:5px}.x .lv h3{font-size:13pt;margin-bottom:2px}.x .lv li{margin:0}.x .note{margin-bottom:4px}
.x footer{margin-top:6px;padding-top:5px;font-size:9.2pt;line-height:1.25;border-top-width:3px}.x footer p{margin:1px 0}.x .share{padding:3px 10px;gap:10px}.x .qr{flex-basis:60px;width:60px;height:60px;padding:2px}.x .give{padding:2px 8px}.x .gniza{font-size:9pt}
.x .cols ol{font-size:9.8pt}.x .cols h4{margin:2px 0 1px;font-size:10.5pt}.x .cols{padding:2px 10px 4px}.x .lv{padding:4px 12px 5px;margin-bottom:6px}.x .lv ol{font-size:11.4pt}.x .lv li{margin:2px 0}.x .sec{font-size:16pt;padding:5px 14px;margin-bottom:6px}
.x .dis li{margin-bottom:6px}.x footer{margin-top:8px;font-size:10pt}.x footer p{margin:3px 0}
.note{margin:0 0 9px;font-weight:700;color:var(--mut)}
.lv{break-inside:avoid;background:var(--sky2);border:2px solid var(--line);border-radius:14px;padding:7px 14px 8px;margin-bottom:10px;box-shadow:0 3px 0 var(--line)}
.lv h3{display:inline-block;margin:0 0 4px;color:var(--navy);background:var(--gold);border-radius:99px;padding:1px 16px;font-size:14.5pt;font-weight:900;box-shadow:0 3px 0 var(--goldd)}.lv h3 small{color:var(--navy);font-size:10.5pt;font-weight:700}
.lv:nth-of-type(2) h3{background:var(--blue);color:#fff;box-shadow:0 3px 0 #052e82}.lv:nth-of-type(2) h3 small{color:#dbe6ff}
.lv:nth-of-type(3) h3{background:var(--navy);color:#fff;box-shadow:0 3px 0 #000a2e}.lv:nth-of-type(3) h3 small{color:var(--gold2)}
.lv ol{margin:0;padding-right:22px;font-size:12.6pt}.lv li{margin:5px 0}.lv li::marker{color:var(--blue);font-weight:900}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 14px;align-items:start;background:var(--sky2);border:2px solid var(--line);border-radius:14px;padding:4px 12px 8px}.cols ol{font-size:10.5pt}.cols p{margin:2px 0}
.cols h4{display:inline-block;margin:5px 0 3px;color:var(--navy);background:var(--gold);border-radius:99px;padding:0 14px;font-size:12.5pt;font-weight:900}.cols ol{margin:0;padding-right:20px}.cols li{margin:1px 0}.cols li::marker{color:var(--blue);font-weight:900}
footer{margin-top:14px;border-top:4px solid var(--gold);padding-top:10px;text-align:center;font-size:11pt;break-inside:avoid}
footer p{margin:5px 0}
.share{display:flex;align-items:center;gap:14px;text-align:right;background:var(--sky2);border:2px solid var(--navy);border-radius:16px;padding:9px 14px;box-shadow:0 3px 0 var(--navy)}
.qr{flex:0 0 88px;width:88px;height:88px;background:#fff;border:2px solid var(--line);border-radius:10px;padding:4px}
.share a{display:inline-block;margin-top:3px;background:var(--gold);color:var(--navy);border-radius:99px;padding:1px 14px;font-weight:900;text-decoration:none;box-shadow:0 3px 0 var(--goldd)}
.give{background:#fff;border:2px solid var(--gold);border-radius:12px;padding:6px 10px}
.by{font-weight:800;color:var(--navy)}a{color:var(--blue);font-weight:800}.gniza{font-size:9pt;color:var(--mut)}
"""


def _dens(fs, lh, verse, pad):
    return ("body.x{font-size:%spt;line-height:%s}.x .dt{padding:%dpx 10px %dpx;margin-bottom:%dpx}.x .verse{font-size:%spt}"
            % (fs, lh, pad, pad + 1, pad + 2, verse))


# הראשון: העיצוב הרגיל. אחריו: צפוף (5 עמודים), ואז מרווח (6 עמודים)
DENSITY = ["", _dens(10.9, 1.28, 12.2, 2), _dens(10.8, 1.28, 12.2, 2), _dens(11.7, 1.42, 13.4, 5), _dens(11.15, 1.29, 12.2, 2)]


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
    import erka_parity
    d = erka_parity.kinui(d)
    out = ROOT / "assets" / "erka" / (d["slug"] + ".pdf")
    out.parent.mkdir(parents=True, exist_ok=True)
    zm = zmanim(d)
    print("זמני שבת:", " · ".join("%s %s-%s" % z for z in zm))
    with tempfile.TemporaryDirectory() as td:
        page = Path(td) / "erka.html"
        page.write_text(render(d, zm), encoding="utf-8")
        bad = erka_parity.dom_audit(render(d, zm), d, CHROME, td) + contrast_problems()
        if bad:
            print("שער התוכן נכשל (ביקורת הדף לפני ה-PDF) – לא בונים:\n  ✗ " + "\n  ✗ ".join(bad))
            return 1
        if "--html" in sys.argv:
            Path(sys.argv[sys.argv.index("--html") + 1]).write_text(render(d, zm), encoding="utf-8")
        # 29.12.2026: כששער הפריסה נכשל (שטח לבן / כותרת יתומה) מנסים דרגות צפיפות אחרות – בלי לקצץ תוכן ובלי להקל בשער
        for extra in DENSITY:
            page.write_text(render(d, zm).replace("</style>", extra + "</style>"), encoding="utf-8")
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=" + str(Path(td) / "p"),
                            "--virtual-time-budget=4000", "--print-to-pdf=" + str(out), page.as_uri()], check=True, capture_output=True, timeout=120)
            problems, pages, want, have = erka_parity.check(d, out)
            if not problems:
                break
    print("שער תוכן (PDF): %d עמודים · כיסוי מילים %d/%d" % (pages, have, want))
    if problems:
        print("שער התוכן נכשל – ה-PDF נמחק:\n  ✗ " + "\n  ✗ ".join(problems))
        out.unlink(); return 1
    raw = out.read_bytes()
    print("PDF: %s · %d KB · %d עמודים" % (out, len(raw) // 1024, pages))
    words = [len(" ".join(i["body"]).split()) for i in d["items"]]
    print("מילים לדבר תורה:", words)
    return 0


if __name__ == "__main__":
    sys.exit(main())
