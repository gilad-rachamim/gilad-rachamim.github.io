# -*- coding: utf-8 -*-
"""דפי מאגר הקריוקי: דף המאגר, דף לכל שיר, דף לכל זמר ודף השירים החדשים.

המקור: tools/data/karaoke-library.json (תמונת מצב של שירי המאגר של בוט הקריוקי).
האתר נבנה רק מהקובץ הזה, ולא תלוי בתור הבנייה שבמחשב.

הרצה:
  python tools/karaoke_library.py                       בונה את הדפים מתמונת המצב
  python tools/karaoke_library.py sync QUEUE [DATES]    מעדכן קודם את תמונת המצב מתור הבנייה (קריאה בלבד),
                                                        DATES = קובץ שורות "vid|YYYYMMDD" (תאריך העלאה ליוטיוב)
  --pages N   כמה שירים (הנצפים ביותר) מקבלים דף משלהם בסך הכול (ברירת מחדל: מי שכבר קיבל).
  --page-ids a,b   מזהי יוטיוב של שירים שמקבלים דף בכל מקרה (שירים חדשים שנכנסו למאגר).

זכויות יוצרים: בדפים אין מילות שירים ואין סרטונים. רק שם השיר, שם הזמר וקישור לשיר המקורי ביוטיוב.
"""
import subprocess
import datetime, html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "data" / "karaoke-library.json"
OUT = ROOT / "src" / "pages" / "kelim" / "shir" / "karaoke"
BASE = "https://hakelim.com"
SITE = " | הכלים של גילעד רחמים"
BOT = "https://t.me/GiladKaraokeBot?start="
U_K, U_LIB, U_NEW, U_Z = "/kelim/shir/karaoke/", "/kelim/shir/karaoke/shirim/", "/kelim/shir/karaoke/chadashim/", "/kelim/shir/karaoke/zamar/"
# סרטון ההסבר ביוטיוב (ריק = בלי נגן) - מוטמע בדף הקריוקי הראשי ובדף השירים החדשים
YT_ID = "d2bkUdY48pE"  # מדריך מלא 3:59, עלה 7.12.2026: קריוקי + אולפן הקלטות
YT_NAME = "קריוקי חינם לכל שיר + אולפן הקלטות שלם! מדריך מלא"
YT_DESC = "מדריך מלא לבוט הקריוקי בטלגרם: שולחים שם של שיר ומקבלים סרטון קריוקי, מוזיקה בלי הקול של הזמר ומילים על המסך. ויש גם אולפן הקלטות שלם: שרים על הפלייבק ומקבלים את הקול שלכם מעורבב עם המוזיקה."
YT_LD = json.dumps({"@context": "https://schema.org", "@type": "VideoObject", "name": YT_NAME, "description": YT_DESC,
                    "thumbnailUrl": f"https://i.ytimg.com/vi/{YT_ID}/hqdefault.jpg", "uploadDate": "2026-12-07T20:00:00+02:00",
                    "duration": "PT3M59S", "embedUrl": f"https://www.youtube-nocookie.com/embed/{YT_ID}",
                    "contentUrl": f"https://www.youtube.com/watch?v={YT_ID}"}, ensure_ascii=False)
VIDEO_SEC = (f'<section class="k-sec ko-sec" id="video" aria-labelledby="ko-yt">\n<h2 id="ko-yt">קריוקי ואולפן הקלטות שלם: מדריך מלא</h2>\n'
             f'<p>בסרטון של ארבע דקות רואים הכול: איך מקבלים קריוקי לכל שיר, ואיך משתמשים באולפן הקלטות שלם. שרים על הפלייבק, ומקבלים את הקול שלכם מעורבב עם המוזיקה.</p>\n'
             f'<div style="position:relative;max-width:44rem;margin:0 auto;aspect-ratio:16/9;border-radius:1rem;overflow:hidden;background:#0e1621">'
             # הנגן של יוטיוב נטען רק בלחיצה (מהירות בטלפון): עד אז תמונה וכפתור
             f'<button type="button" id="ko-play" data-yt="{YT_ID}" aria-label="הפעלת הסרטון: קריוקי חינם לכל שיר ואולפן הקלטות שלם" '
             f'style="position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;cursor:pointer;background:#0e1621">'
             f'<img src="https://i.ytimg.com/vi/{YT_ID}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block">'
             f'<span aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#c00;color:#fff;border-radius:.8rem;padding:.5rem 1.5rem;font-size:1.6rem">▶</span>'
             f'</button></div>\n'
             '<script>(function(){var b=document.getElementById("ko-play");if(!b)return;b.addEventListener("click",function(){var f=document.createElement("iframe");'
             'f.src="https://www.youtube-nocookie.com/embed/"+b.getAttribute("data-yt")+"?autoplay=1";f.title="מדריך מלא: קריוקי חינם לכל שיר ואולפן הקלטות שלם";'
             'f.allow="accelerometer; autoplay; encrypted-media; picture-in-picture; web-share";f.allowFullscreen=true;'
             'f.style.cssText="position:absolute;inset:0;width:100%;height:100%;border:0";b.replaceWith(f);f.focus();});})();</script>\n'
             f'<script type="application/ld+json">{YT_LD}</script>\n</section>') if YT_ID else ""
VIDEO_LINK = '<p class="ko-cap"><a href="/kelim/shir/karaoke/#video">▶️ סרטון הדרכה: קריוקי ואולפן הקלטות שלם</a></p>' if YT_ID else ""
# בדיקת "יש לשיר קריוקי במקום אחר?": {"checked": "YYYY-MM-DD", "none": [...], "yt_none": [...], "has": [...]} לפי מזהה יוטיוב
CHK_PATH = DATA.with_name("karaoke-library.checks.json")
CHK = json.loads(CHK_PATH.read_text(encoding="utf-8")) if CHK_PATH.exists() else {}
CHK_DAY = ".".join(str(int(x)) for x in reversed(CHK["checked"].split("-"))) if CHK.get("checked") else ""


def chk(s):
    """none = לא מצאנו קריוקי בשום מקום אחר, yt_none = לא מצאנו ביוטיוב, has = יש במקום אחר, "" = לא נבדק מחדש."""
    return next((k for k in ("none", "yt_none", "has") if s["id"] in CHK.get(k, ())), "")


MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

# זמרים שמקבלים דף (כשיש להם 3 שירים ומעלה במאגר) והכתובת שלהם
ARTISTS = {
    "רביד פלוטניק": "ravid-plotnik", "עומר אדם": "omer-adam", "פאר טסי": "peer-tasi", "טונה": "tuna",
    "יסמין מועלם": "yasmin-moallem", "אושר כהן": "osher-cohen", "מאיר אריאל": "meir-ariel", "אייל גולן": "eyal-golan",
    "ברי סחרוף": "berry-sakharof", "דודו טסה": "dudu-tassa", "עדן חסון": "eden-hason", "עידן עמדי": "idan-amedi",
    "אודיה": "odeya", "וייב איש": "vibe-ish", "עברי לידר": "ivri-lider", "אביתר בנאי": "evyatar-banai",
    "הדג נחש": "hadag-nahash", "יושי": "yoshi", "שירי מימון": "shiri-maimon", "איתי לוי": "itay-levi",
    "אריאל זילבר": "ariel-zilber", "אסף אמדורסקי": "assaf-amdursky", "כוורת": "kaveret", "קורין אלאל": "corinne-allal",
    "עדן בן זקן": "eden-ben-zaken",
}
# כתובות קריאות לשירים (שיר שלא כאן מקבל תעתיק אוטומטי). כתובת שנקבעה נשמרת בתמונת המצב ולא משתנה.
SLUGS = {
    "חיים שלי": "chaim-sheli",
    "לזאת שניצחה": "lazot-shenitzcha",
    "לעשות איתך שלום": "laasot-itach-shalom",
    "לבד על המיטה": "levad-al-hamita",
    "עיר נמל": "ir-namal",
    "בניתי עלייך": "baniti-alayich",
    "חמישי שישי": "chamishi-shishi",
    "מי את היום בלעדיי": "mi-at-hayom-biladay",
    "פשוטים": "pshutim",
    "ניצחת איתי הכל": "nitzacht-iti-hakol",
    "שהכאב ימצא לו חברים": "shehakeev-yimtza-lo-chaverim",
    "לך עם האמת שלך": "lech-im-haemet-shelcha",
    "היי בייב": "hey-babe",
    "כפרה שלי": "kapara-sheli",
    "כל הבאז": "kol-habuzz",
    "עושה לי בלאגן": "osa-li-balagan",
    "שימי פס": "simi-pas",
    "איך שאת אוהבת": "eich-sheat-ohevet",
    "כל העיר יודעת": "kol-hair-yodaat",
    "שירים של עומר": "shirim-shel-omer",
    "פרפרים בבטן": "parparim-babeten",
    "בדיוק כמו שאני": "bidiyuk-kmo-sheani",
    "מה אני נראה לך": "ma-ani-nire-lach",
    "יהיה טוב": "yihye-tov",
    "צלצולי פעמונים": "tziltzulei-paamonim",
    "לא חוקי": "lo-chuki",
    "מקשה אחת זהב": "miksha-achat-zahav",
    "טריו בריו": "trio-brio",
    "סוף ידוע": "sof-yadua",
    "התעוררתי עם נמר": "hitorarti-im-namer",
    "שוב אני נשברת": "shuv-ani-nishberet",
    "קשר רציני": "kesher-retzini",
    "עולה על שולחנות": "ola-al-shulchanot",
    "אלירן סבג": "eliran-sabag",
    "עד שנגמר": "ad-shenigmar",
    "ניו יורק סיטי": "new-york-city",
    "כמו בחיים": "kmo-bachaim",
    "רומנטי או סימפטי": "romanti-o-simpati",
    "בסוף נרקוד": "basof-nirkod",
    "מתוך מחשבות": "mitoch-machshavot",
    "מה שנפל מהידיים": "ma-shenafal-mehayadaim",
    "לי ולה": "li-vela",
    "רובינזון קרוזו": "robinson-crusoe",
    "קשר מסוכן": "kesher-mesukan",
    "זה מה שנשאר": "ze-ma-shenishar",
    "לא כואב לי": "lo-koev-li",
    "טאפס וטריפונס": "tapas-vetrifons",
    "בואי נדבר בינינו": "boi-nedaber-beineinu",
    "מבת ים ועד הנצח": "mibat-yam-vead-hanetzach",
    "היין שנשאר": "hayain-shenishar",
    "בואי נישן על זה": "boi-nishan-al-ze",
    "הטוב הרע ועודיה": "hatov-hara-veodeya",
    "אחותך": "achotcha",
    "שאריות מן העבר": "sheeriyot-min-haavar",
    "טיפוס רומנטי": "tipus-romanti",
    "גברת טיקטוק": "gveret-tiktok",
    "לילות יפים": "leilot-yafim",
    "בן 30": "ben-30",
    "נתק אותי": "natek-oti",
    "מכל הלילות": "mikol-haleilot",
}
HEB = {"א": "a", "ב": "b", "ג": "g", "ד": "d", "ה": "h", "ו": "o", "ז": "z", "ח": "ch", "ט": "t", "י": "i", "כ": "k", "ך": "k",
       "ל": "l", "מ": "m", "ם": "m", "נ": "n", "ן": "n", "ס": "s", "ע": "a", "פ": "p", "ף": "f", "צ": "tz", "ץ": "tz", "ק": "k",
       "ר": "r", "ש": "sh", "ת": "t"}


def translit(s):
    out = "".join(HEB.get(c, c.lower() if c.isascii() and c.isalnum() else "-") for c in s)
    return re.sub(r"-+", "-", out).strip("-")[:60].strip("-")


def esc(s):
    return html.escape(s, quote=True)


def views_txt(n):
    if n >= 1_000_000:
        v = n / 1_000_000
        return (f"{v:.1f}".rstrip("0").rstrip(".") if v < 10 else f"{v:.0f}") + " מיליון"
    if n >= 1000:
        return f"{n // 1000} אלף"
    return str(n)


def date_txt(d):
    return f"{MONTHS[int(d[4:6]) - 1]} {d[:4]}" if d and len(d) == 8 else ""


def has_artist(song, name):
    return re.search(r"(?<![א-ת])ו?" + re.escape(name) + r"(?![א-ת])", song["artist"]) is not None


# ---------- נתוני שירה (מספרים בלבד מתוך קובץ התזמון, בלי מילות השיר) ----------
LRC_LINE = re.compile(r"^\[(\d+):(\d+(?:\.\d+)?)\](.*)$")
LRC_TAG = re.compile(r"<(\d+):(\d+(?:\.\d+)?)>([^<]*)")


def song_facts(mp4):
    """מתי מתחילים לשיר, קצב, הפסקות והקטע הצפוף. None כשאין קובץ תזמון."""
    mp4 = pathlib.Path(mp4)
    lrc = mp4.with_suffix(".lrc")
    if not lrc.exists():
        return None
    lines = []
    for raw in lrc.read_text(encoding="utf-8-sig", errors="ignore").splitlines():
        m = LRC_LINE.match(raw.strip())
        if not m:
            continue
        tags = [(int(a) * 60 + float(b), w.strip()) for a, b, w in LRC_TAG.findall(m.group(3))]
        ws = [(x, w) for x, w in tags if re.search(r"\w", w)]
        if not ws:
            continue
        start, end = ws[0][0], max(x for x, _ in tags)
        if end - start < 0.25 * len(ws):  # שורה שנדחסה בתזמון – לא סופרים
            continue
        lines.append((start, end, [x for x, _ in ws], " ".join(w for _, w in ws)))
    if len(lines) < 4:
        return None
    lines.sort()
    times = [x for l in lines for x in l[2]]
    sung = sum(min(l[1] - l[0], 1.5 * len(l[2]) + 2) for l in lines)
    texts = [l[3] for l in lines]
    gaps = [[round(a[1]), round(b[0] - a[1])] for a, b in zip(lines, lines[1:]) if b[0] - a[1] >= 8]
    best = max(times, key=lambda x: sum(1 for y in times if x <= y < x + 30))
    for pause in (6, 4.5, 3.5, 2.5, 1.8, 1.2, 0.8):  # קטעי שירה לפי הפסקות קצרות: מחפשים חלוקה ל-4 קטעים לפחות
        parts = [[lines[0]]]
        for a, b in zip(lines, lines[1:]):
            if b[0] - a[1] >= pause and len(parts[-1]) >= 3:
                parts.append([])
            parts[-1].append(b)
        if len(parts) >= 4:
            break
    parts = [[round(x[0][0]), round(x[-1][1]), len(x), sum(len(l[2]) for l in x)] for x in parts]
    dur = 0
    if mp4.exists():
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)], capture_output=True, text=True)
        dur = round(float(r.stdout.strip() or 0))
    return {"start": round(lines[0][0]), "end": round(lines[-1][1]), "lines": len(lines), "words": len(times),
            "pace": round(len(times) * 60 / sung), "gaps": gaps, "parts": parts, "rep": sum(1 for x in texts if texts.count(x) > 1),
            "dense_at": round(best), "dense_n": sum(1 for y in times if best <= y < best + 30), "dur": dur}


def mmss(x):
    return f"{int(x) // 60}:{int(x) % 60:02d}"


def entry(x):
    return "מיד בהתחלה" if x <= 2 else f"ב-{mmss(x)}"


def pace_share(f, songs):
    """אחוז השירים במאגר שאיטיים מהשיר הזה."""
    all_ = [x["facts"]["pace"] for x in songs if x.get("facts")]
    return round(100 * sum(1 for p in all_ if p < f["pace"]) / max(1, len(all_)))


def pace_word(share):
    return "איטי" if share < 25 else "רגוע" if share < 50 else "בינוני־מהיר" if share < 75 else "מהיר"


# ---------- תמונת המצב ----------
def sync(queue_path, dates_path=None, pages_n=None, page_ids=()):
    q = json.loads(pathlib.Path(queue_path).read_text(encoding="utf-8"))
    q = q if isinstance(q, list) else q.get("items", [])
    dates = {}
    if dates_path and pathlib.Path(dates_path).exists():
        for line in pathlib.Path(dates_path).read_text(encoding="utf-8", errors="ignore").splitlines():
            p = line.strip().split("|")
            if len(p) > 1 and re.fullmatch(r"\d{8}", p[1]):
                dates[p[0]] = p[1]
    sl_path = DATA.with_name("karaoke-library.slugs.json")   # כתובות קריאות לשירים חדשים: {"מזהה יוטיוב": "slug"}
    more_slugs = json.loads(sl_path.read_text(encoding="utf-8")) if sl_path.exists() else {}
    old = {s["id"]: s for s in json.loads(DATA.read_text(encoding="utf-8"))["songs"]} if DATA.exists() else {}
    today = datetime.date.today().isoformat()
    first = not old
    songs, slugs = [], {s["slug"] for s in old.values()}
    for x in q:
        if x.get("status") != "in_lib" or not x.get("vid") or " - " not in x.get("build_query", ""):
            continue
        artist, song = [t.strip() for t in x["build_query"].split(" - ", 1)]
        if "/" in artist + song:  # שם לא נקי (שני שירים או שני שמות) – לא מציגים עד שיתוקן במקור
            continue
        o = old.get(x["vid"])
        if o:
            s = dict(o, views=max(o.get("views", 0), x.get("views") or 0))
            if not o.get("page") and more_slugs.get(x["vid"]) and more_slugs[x["vid"]] not in slugs:  # עוד לא היה לו דף, אז אפשר לתת כתובת קריאה
                slugs.discard(o["slug"]); s["slug"] = more_slugs[x["vid"]]; slugs.add(s["slug"])
        else:
            slug = more_slugs.get(x["vid"]) or SLUGS.get(song) or translit(song) or x["vid"].lower()
            if slug in slugs:
                slug = (slug + "-" + translit(artist.split()[0])).strip("-")
            if slug in slugs:
                slug = slug + "-" + re.sub(r"[^a-z0-9]", "", x["vid"].lower())[:5]
            slugs.add(slug)
            s = {"id": x["vid"], "artist": artist, "song": song, "views": x.get("views") or 0, "date": "",
                 "added": "" if first else today, "slug": slug, "page": False}
        if dates.get(x["vid"]):
            s["date"] = dates[x["vid"]]
        mp4 = (x.get("info") or {}).get("mp4")
        f = song_facts(mp4) if mp4 else None
        if f:
            s["facts"] = f
        songs.append(s)
    songs.sort(key=lambda s: -s["views"])
    if pages_n:
        for s in songs[:pages_n]:
            s["page"] = True
    for s in songs:
        if s["id"] in page_ids:
            s["page"] = True
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps({"updated": today, "songs": songs}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8", newline="\n")
    print(f"snapshot: {len(songs)} songs, {sum(1 for s in songs if s['page'])} with a page, {sum(1 for s in songs if s['date'])} with a date")


# ---------- חלקים משותפים ----------
STYLE = """<style>
.ko-hero .btn{font-size:1.15rem;padding:1rem 1.5rem}
.ko-cap{text-align:center;color:var(--muted);font-size:.9rem;margin-top:.6rem}
.ko-steps{list-style:none;padding:0;counter-reset:s;display:grid;gap:.7rem}
.ko-steps li{counter-increment:s;display:flex;gap:.8rem;align-items:flex-start;color:var(--body);font-size:1.05rem}
.ko-steps li::before{content:counter(s);flex:0 0 2rem;height:2rem;border-radius:50%;background:var(--gold);color:var(--ink);font-weight:700;display:flex;align-items:center;justify-content:center}
.ko-sec p{color:var(--body);margin-bottom:.8rem;font-size:1.05rem}
.ko-why ul{list-style:none;padding:0;display:grid;gap:.75rem;margin:.6rem 0 1rem}
.ko-why li{background:var(--card,rgba(255,255,255,.04));border:1px solid var(--line,#333);border-right:4px solid var(--gold);border-radius:.8rem;padding:.8rem .9rem;color:var(--body);font-size:1.03rem;line-height:1.6}
.ko-why li b{display:block;color:var(--cream,var(--gold));font-size:1.08rem;margin-bottom:.2rem}
.ko-list{list-style:none;padding:0;margin:.6rem 0 1rem;display:grid;gap:.4rem}
.ko-list li{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem .6rem;border:1px solid var(--line,#333);border-radius:.7rem;padding:.55rem .8rem;color:var(--body);font-size:1.03rem}
.ko-list li a,.ko-list li b{color:var(--cream,var(--gold));font-weight:700}
.ko-list li span{color:var(--muted);font-size:.95rem}
.ko-get{display:inline-block;border:1px solid var(--gold);border-radius:2rem;padding:.25rem .9rem;font-size:.92rem;font-weight:600;color:var(--gold);text-decoration:none}
.ko-list .ko-get{margin-inline-start:auto;white-space:nowrap}
.ko-find{width:100%;font-size:1.1rem;padding:.8rem 1rem;border-radius:.8rem;border:1px solid var(--gold);background:var(--card,rgba(255,255,255,.04));color:var(--body);margin:.4rem 0}
.ko-chips{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0;margin:.6rem 0 1rem}
.ko-chips a{display:inline-block;border:1px solid var(--line,#333);border-radius:2rem;padding:.4rem .9rem;color:var(--body);text-decoration:none;font-size:1rem}
.ko-song h3{margin:1.1rem 0 .3rem;font-size:1.15rem}
.ko-end{text-align:center}
.ko-small p{font-size:.92rem;color:var(--muted)}
</style>"""
COPY_JS = """<script>
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-ko-copy]');if(!a)return;var t=a.getAttribute('data-ko-copy');try{navigator.clipboard.writeText(t)}catch(_){}var h=document.querySelector('[data-ko-hint]');if(h)h.textContent='שם השיר הועתק: '+t+'. בבוט מדביקים ושולחים.';});
</script>"""
LIST_JS = """<script>
(function(){var l=document.getElementById('ko-list'),f=document.getElementById('ko-find'),c=document.getElementById('ko-count');if(!l)return;var li=[].slice.call(l.children);
li.forEach(function(x){var a=document.createElement('a');a.className='ko-get';var v=x.getAttribute('data-v');a.href=v?'https://t.me/GiladKaraokeBot?start=v_'+v:'%s';a.target='_blank';a.rel='noopener';a.setAttribute('data-mv','karaoke_lib_get');a.textContent='לקבל בבוט';x.appendChild(a);});
if(f)f.addEventListener('input',function(){var v=f.value.trim(),n=0;li.forEach(function(x){var ok=!v||x.getAttribute('data-q').indexOf(v)>-1;x.hidden=!ok;if(ok)n++;});c.textContent=v?(n?'נמצאו '+n+' שירים':'השיר עוד לא במאגר. אפשר לבקש אותו מהבוט, והוא יכין אותו.'):'';});})();
</script>"""


def faq_ld(faq):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in faq]}, ensure_ascii=False) + "</script>"


def faq_html(faq):
    return ('<section class="k-sec" aria-labelledby="faq-h">\n<h2 id="faq-h">שאלות ותשובות</h2>\n'
            + "\n".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq) + "\n</section>")


def sec(i, title, body, cls="ko-sec"):
    return f'<section class="k-sec {cls}" aria-labelledby="{i}">\n<h2 id="{i}">{title}</h2>\n{body}\n</section>'


def fit(cands, lo=110, hi=160):
    for c in cands:
        if lo <= len(c) <= hi:
            return c
    c = min(cands, key=lambda c: abs(len(c) - 140))
    return c if len(c) <= hi else c[:hi - 1].rsplit(" ", 1)[0] + "."


def fit_title(cands, hi=62):
    for c in cands:
        if len(c) <= hi:
            return c
    return cands[-1][:hi]


def btn(src, q=None, label="🎤 לפתוח את הבוט בטלגרם", mv="karaoke_lib", vid=None):
    copy = f' data-ko-copy="{esc(q)}"' if q and not vid else ""
    link = "v_" + vid if vid else src   # v_<מזהה>: הבוט שולח את השיר ישר (8.12.2026)
    return f'<a class="btn btn-gold" href="{BOT}{link}" target="_blank" rel="noopener" data-mv="{mv}"{copy}>{label}</a>'


def song_li(s, src, more=""):
    name = f'<a href="{U_LIB}{s["slug"]}/">{esc(s["song"])}</a>' if s["page"] else f'<b>{esc(s["song"])}</b>'
    return f'<li data-q="{esc(s["artist"] + " - " + s["song"])}" data-v="{s["id"]}">{name}<span>{esc(s["artist"])}{more}</span></li>'


WHAT = """<ul>
<li><b>🎵 המוזיקה בלי הזמר</b>הקול של הזמר יורד, והמוזיקה המקורית נשארת. שרים על הליווי האמיתי של השיר.</li>
<li><b>🟡 המילים נצבעות בזמן השירה</b>המילים מופיעות על המסך ונצבעות בדיוק כשצריך לשיר אותן. המילים של שירי המאגר נבדקו מראש.</li>
<li><b>🎙 גרסה עם קול הזמר</b>מתחת לסרטון יש כפתור "גרסה עם קול הזמר": אותו שיר, עם הזמר בשקט ברקע. ככה קל להיכנס למנגינה ולא ללכת לאיבוד.</li>
<li><b>✏️ תיקון מילים</b>ראיתם מילה לא מדויקת? לוחצים "תיקון מילים", מתקנים, ומקבלים סרטון מתוקן.</li>
<li><b>📺 סרטון רגיל, לכל מסך</b>הסרטון מגיע לשיחה בטלגרם. שרים בטלפון, במחשב, או משדרים לטלוויזיה. אפשר גם לשמור אותו ולשיר שוב בלי אינטרנט.</li>
</ul>"""
ASK = (f'<p>הבוט מכין קריוקי לכל שיר, לא רק לשירים שבמאגר. שולחים לו שם של שיר או קישור מיוטיוב, מחכים כמה דקות, ומקבלים סרטון קריוקי. '
       f'זה נכון גם לשיר שיצא השבוע, וגם לשיר ישן שאף אחד לא הכין לו קריוקי.</p>'
       f'<p>עד 5 שירים חדשים ביום בחינם. שיר שכבר נמצא במאגר מגיע מיד, ולא נספר במכסה. '
       f'כל השירים המוכנים נמצאים ב<a href="{U_LIB}">מאגר שירי הקריוקי</a>, והאחרונים שנכנסו ב<a href="{U_NEW}">קריוקי שירים חדשים</a>.</p>')
RIGHTS = sec("ko-rights", "זכויות יוצרים", '<p>הדף הזה לא מציג את מילות השירים ולא את הסרטונים. הקריוקי הוא כלי קהילתי, בחינם, לשימוש אישי בלבד: לשיר בבית, עם המשפחה ועם חברים. '
             'בעל זכויות ורוצה שנסיר שיר? כתבו לנו בתיבת המשוב שבתחתית הדף, ונסיר מיד.</p>', "ko-sec ko-small")


def write(path, meta, body):
    out = OUT / path / "index.html" if path else OUT / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    txt = "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=2) + " -->\n" + body.strip() + "\n"
    out.write_text(txt.replace("\r\n", "\n").replace("\n", "\r\n"), encoding="utf-8", newline="")
    return "/kelim/shir/karaoke/" + (path + "/" if path else "")


def meta_of(title, desc, og, crumbs, head, foot, priority="0.6", many=True):
    m = {"site": "kelim", "nav": "tchumim", "tool": "shir_karaoke", "title": title + SITE, "description": desc, "og_title": og,
         "priority": priority, "crumbs": crumbs, "head": head, "foot": foot}
    if many:
        m["no_precache"] = True  # הרבה דפים מאותו סוג: נשמרים בטלפון רק כשנכנסים אליהם
    return m


# ---------- דף שיר ----------
def compare(song, f, x):
    """משפט אחד: במה השיר שונה מהשיר x, לפי נתוני התזמון של שניהם."""
    g, eS, eX = x["facts"], esc(song), esc(x["song"])
    d = f["pace"] - g["pace"]
    pace = (f"{eS} מהיר מ{eX} ב-{d} מילים בדקה" if d > 0 else f"{eX} מהיר מ{eS} ב-{-d} מילים בדקה" if d < 0
            else f"{eS} ו{eX} באותו קצב, {f['pace']} מילים בדקה")
    a, b = f["start"], g["start"]
    start = (f"ב{eS} נכנסים ב-{mmss(a)} וב{eX} ב-{mmss(b)}" if a != b else f"ב{eS} וב{eX} נכנסים באותו רגע, {mmss(a)}")
    w = f["words"] - g["words"]
    words = (f"ב{eS} יש {w} מילים יותר מאשר ב{eX}" if w > 0 else f"ב{eX} יש {-w} מילים יותר מאשר ב{eS}" if w < 0
             else f"בשניהם {f['words']} מילים")
    return f"{pace}. {start}. {words}."


RIGHTS_SHORT = '<p class="ko-cap">הזמנים נמדדו אוטומטית ומקורבים. לשימוש אישי. בעל זכויות? כתבו לנו ונסיר.</p>'


def sing_blocks(s, songs):
    """הסעיפים שנבנים מנתוני התזמון של השיר עצמו."""
    f, eS = s["facts"], esc(s["song"])
    share = pace_share(f, songs)
    st, gaps = f["start"], f["gaps"]
    if st <= 2:
        start = f'אין פתיחה: ב{eS} השירה מתחילה כבר בשניות הראשונות, אז מחזיקים את המיקרופון מוכן לפני שלוחצים נגן.'
    elif st <= 8:
        start = f'כמעט בלי פתיחה: המילה הראשונה של {eS} מגיעה אחרי {st} שניות, אז מחזיקים את המיקרופון מוכן לפני שלוחצים נגן.'
    elif st <= 22:
        start = f'יש פתיחה קצרה: ב{eS} נכנסים לשיר בערך ב-{mmss(st)}, אחרי {st} שניות של מוזיקה.'
    else:
        start = f'הפתיחה של {eS} ארוכה: {st} שניות של נגינה, והכניסה הראשונה בערך ב-{mmss(st)}. יש זמן להעביר את המיקרופון.'
    if share >= 75:
        tip = f'כדאי להתאמן על {eS} פעם אחת עם קול הזמר ברקע לפני ששרים מול אנשים.'
    elif share >= 40:
        tip = f'מי שמכיר את {eS} מהרדיו יסתדר, ומי שפחות – יתחיל עם קול הזמר.'
    else:
        tip = f'ב{eS} יש אוויר בין המילים, ולכן הוא נוח גם למי ששר פעם ראשונה.'
    pace = (f'בממוצע {f["pace"]} מילים בדקת שירה, {f["words"]} מילים ב-{f["lines"]} שורות. '
            + (f'זה מהיר מ-{share}% מהשירים שמדדנו במאגר. ' if share >= 50 else f'{100 - share}% מהשירים שמדדנו במאגר מהירים ממנו או שווים לו. ') + tip)
    if gaps:
        long_ = max(gaps, key=lambda g: g[1])
        gap = (f'ב{eS} יש ' + ("הפסקת נגינה אחת" if len(gaps) == 1 else f"{len(gaps)} הפסקות נגינה") + ' של 8 שניות ומעלה: '
               + ", ".join(f'ב-{mmss(a)} ({b} שניות)' for a, b in gaps[:4]) + '. '
               + (f'הארוכה ביניהן, {long_[1]} שניות, מתאימה להחליף זמר.' if len(gaps) > 1 else 'זה המקום להחליף זמר באמצע.'))
    else:
        gap = f'אין ב{eS} הפסקה של 8 שניות או יותר מהרגע שנכנסים ועד השורה האחרונה ב-{mmss(f["end"])}. כדאי להביא מים לפני.'
    dense = (f'חצי הדקה העמוסה ביותר של {eS} מתחילה ב-{mmss(f["dense_at"])}: {f["dense_n"]} מילים ב-30 שניות. '
             + (f'{f["rep"]} מתוך {f["lines"]} השורות חוזרות על עצמן, אז אחרי הפעם הראשונה כבר מכירים אותן.' if f["rep"] > 1
                else f'כמעט אין ב{eS} שורות שחוזרות, ולכן העיניים נשארות על המסך.'))
    return share, start, pace, gap, dense


def song_page(s, songs, artists):
    S, A, Q = s["song"], s["artist"], s["artist"] + " - " + s["song"]
    eS, eA = esc(S), esc(A)
    f = s.get("facts")
    title = fit_title([f"קריוקי {S} – {A}: בחינם, עם המילים", f"קריוקי {S} – {A}, בחינם", f"קריוקי {S} – {A}", f"קריוקי {S}"])
    desc = fit(([f"קריוקי {S} של {A} בחינם: נכנסים לשיר {entry(f['start'])}, {f['pace']} מילים בדקה. {S} קריוקי עם המילים על המסך, בטלגרם ובלי הרשמה."] if f else []) + [
        f"קריוקי {S} של {A} בחינם: סרטון עם המוזיקה בלי הזמר והמילים שנצבעות בזמן השירה, וגם גרסה עם קול הזמר. מקבלים מיד בטלגרם, בלי הרשמה.",
        f"קריוקי {S} בחינם: המוזיקה בלי הזמר, המילים נצבעות על המסך, וגם גרסה עם קול הזמר. מקבלים מיד בטלגרם, בלי הרשמה ובלי פרסומות.",
    ])
    mine = [a for a in artists if has_artist(s, a)]
    group = [x for x in songs if x["artist"] == A or any(has_artist(x, a) for a in mine)]
    i = group.index(s)
    same = (group[i + 1:] + group[:i])[:3]
    when = date_txt(s["date"])
    about = (f'<p>{eS} של {eA}: {views_txt(s["views"])} צפיות בקליפ המקורי ביוטיוב'
             + (f', שעלה ב{when}' if when else "")
             + (f'. מבין {len(group)} השירים של {eA} שבמאגר הוא במקום {i + 1} לפי צפיות' if len(group) > 1 else "")
             + f', ובמקום {songs.index(s) + 1} מכל {len(songs)} השירים. '
             f'<a href="https://www.youtube.com/watch?v={s["id"]}" target="_blank" rel="noopener">לשמוע את {eS} במקור</a>.</p>'
             + {"none": f'<p>ב-{CHK_DAY} חיפשנו קריוקי ל{eS} ביוטיוב ובאתר הקריוקי הגדול בתשלום, ולא מצאנו.</p>',
                "yt_none": f'<p>ב-{CHK_DAY} לא מצאנו ביוטיוב קריוקי ל{eS}.</p>'}.get(chk(s), ""))
    blocks, faq = "", []
    if f:
        share, start, pace, gap, dense = sing_blocks(s, songs)
        blocks = "\n".join([
            sec("ko-start", f"מתי מתחילים לשיר את {eS}", f"<p>{start}</p>"),
            sec("ko-pace", f"כמה מהר שרים את {eS}", f"<p>{pace}</p>"),
            sec("ko-gaps", f"ההפסקות בשיר {eS}", f"<p>{gap}</p>"),
            sec("ko-dense", f"הקטע הצפוף של {eS}", f"<p>{dense}</p>")]
            + ([sec("ko-parts", f"מחלקים את {eS} בין זמרים", '<ul class="ko-list">'
                    + "".join(f'<li><b>{mmss(a)}–{mmss(b)}</b><span>קטע {k}: {"שורה אחת" if n == 1 else str(n) + " שורות"}, {w} מילים</span></li>' for k, (a, b, n, w) in enumerate(f["parts"], 1))
                    + "</ul>")] if len(f.get("parts", [])) > 1 else []))
        faq = [
            (f"אחרי כמה זמן נכנסים לשיר {eS}?", ("כבר בשניות הראשונות של ההקלטה." if f['start'] <= 2 else f"בערך ב-{mmss(f['start'])} מתחילת ההקלטה.") + f" השורה האחרונה נגמרת סביב {mmss(f['end'])}."),
            (f"{eS} מתאים למתחילים?", f"מבחינת קצב הוא {pace_word(share)}: {f['pace']} מילים בדקת שירה."),
            (f"כמה זמן נמשך הקריוקי של {eS}?", f"הסרטון באורך {mmss(f['dur'] or f['end'])} דקות, ובו {f['lines']} שורות שירה."),
        ]
        near = sorted([x for x in songs if x.get("facts") and x is not s and x not in same and x["page"]],
                      key=lambda x: (abs(x["facts"]["pace"] - f["pace"]), abs(x["facts"]["start"] - f["start"])))[:3]
        near_h = f"שירים בקצב דומה ל{eS}"
    else:
        near = [x for x in songs if x["page"] and x is not s and x not in same][:3]
        near_h = "עוד שירים מוכנים"
    # השוואה לשירים אחרים: תוכן שונה בכל דף (שמות ומספרים), כדי שדפי שיר לא יהיו כמעט זהים (שער הדמיון, 22.12.2026)
    if f:
        rows = "".join(f'<li><b>{esc(x["song"])} – {esc(x["artist"])}</b><span>{compare(S, f, x)}</span></li>'
                       for x in (same + near)[:5] if x.get("facts"))
        if rows:
            blocks += "\n" + sec("ko-vs", f"{eS} ביחס לשירים אחרים", f'<ul class="ko-list">{rows}</ul>')

    def li(x):
        g = x.get("facts")
        return song_li(x, "site_shir", f' · {g["pace"]} מילים בדקה, כניסה {entry(g["start"])}' if g else "")
    if f:
        longest = max(f["gaps"], key=lambda g: g[1]) if f["gaps"] else None
        faq.append((f"יש הפסקה באמצע {eS}?", f"כן, הארוכה ביותר מתחילה ב-{mmss(longest[0])} ונמשכת {longest[1]} שניות." if longest
                    else f"לא. מ-{mmss(f['start'])} עד {mmss(f['end'])} אין הפסקה של 8 שניות או יותר."))
    faq += [
        (f"הקריוקי של {eS} בחינם?", f"כן. {eS} כבר מוכן במאגר, ולכן הוא בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות."),
        (f"אפשר לשיר את {eS} עם קול הזמר?", f"כן. מתחת לסרטון של {eS} יש כפתור לגרסה שבה הקול של {eA if len(A) < 24 else 'הזמר'} נשמע בשקט ברקע."),
    ]
    links = "".join(f'<li><a href="{U_Z}{artists[a]}/">כל שירי {esc(a)}</a></li>' for a in mine)
    more = (sec("ko-more", f"עוד קריוקי של {eA}" if len(A) < 28 else "עוד שירים של אותם זמרים", '<ul class="ko-list">' + "".join(li(x) for x in same) + "</ul>"
                + (f'<ul class="ko-chips">{links}</ul>' if links else "")) if same else "")
    body = f"""<header class="k-hero ko-hero">
<h1>קריוקי {eS} – {eA}</h1>
<p class="sub">המוזיקה בלי הזמר, והמילים נצבעות על המסך. בחינם, בלי הרשמה ובלי פרסומות.</p>
<div class="actions">{btn("site_shir", Q, "🎤 לקבל את הקריוקי בטלגרם", "karaoke_song", s["id"])}<button type="button" class="btn btn-ghost" data-share-tool="wa" data-text="קריוקי {eS} – {eA}, בחינם. מקבלים סרטון עם המילים בטלגרם:">לשלוח לחבר</button></div>
<p class="ko-cap">הבוט נפתח, לוחצים "התחל" והשיר מגיע.</p>
{VIDEO_LINK}
</header>
{blocks}
{sec("ko-about", f"על השיר {eS}", about)}
{more}
{sec("ko-near", near_h, '<ul class="ko-list">' + "".join(li(x) for x in near) + "</ul>")}
{sec("ko-how", f"איך מקבלים את {eS}", f'<p>בבוט שולחים: {esc(Q)}. <a href="{U_LIB}">כל המאגר</a> · <a href="{U_NEW}">שירים חדשים</a> · <a href="{U_K}">על הבוט</a></p>')}
{faq_html(faq)}
{RIGHTS_SHORT}"""
    crumbs = [["השיר שלי", "/kelim/shir/"], ["קריוקי", U_K], ["שירי קריוקי", U_LIB], [S, None]]
    return write("shirim/" + s["slug"], meta_of(title, desc, f"קריוקי {S} – {A}, בחינם", crumbs, STYLE + faq_ld(faq), COPY_JS), body)


# ---------- דף זמר ----------
def artist_page(a, slug, songs, artists):
    mine = [s for s in songs if has_artist(s, a)]
    eA, n = esc(a), len(mine)
    names = [s["song"] for s in mine[:3]]
    title = fit_title([f"קריוקי {a}: {n} שירים בחינם, עם המילים", f"קריוקי {a}: שירים בחינם, עם המילים", f"קריוקי {a}"])
    desc = fit([
        f"קריוקי {a} בחינם: {n} שירים מוכנים, בהם {names[0]}, {names[1]} ו{names[2]}. המוזיקה בלי הזמר, המילים על המסך, וגם גרסה עם קול הזמר. בטלגרם, בלי הרשמה.",
        f"קריוקי {a} בחינם: {n} שירים מוכנים, בהם {names[0]} ו{names[1]}. המוזיקה בלי הזמר, המילים על המסך, וגם גרסה עם קול הזמר. בלי הרשמה.",
        f"קריוקי {a} בחינם: {n} שירים מוכנים במאגר. המוזיקה בלי הזמר, המילים נצבעות על המסך, וגם גרסה עם קול הזמר. מקבלים בטלגרם, בלי הרשמה ובלי פרסומות.",
    ])
    blocks = []
    for s in mine:
        Q = s["artist"] + " - " + s["song"]
        eS = esc(s["song"])
        when = date_txt(s["date"])
        with_ = f" ({esc(s['artist'])})" if s["artist"] != a else ""
        link = f' <a href="{U_LIB}{s["slug"]}/">לדף הקריוקי של {eS}</a>.' if s["page"] else ""
        text = f'<p>{eS}{with_}: {views_txt(s["views"])} צפיות בקליפ המקורי' + (f", שעלה ב{when}" if when else "") + f".{link}</p>"
        # שיר משותף: הפירוט המלא רק בדף של הזמר שמופיע ראשון בשם, כדי לא לשכפל בין שני דפי זמר
        first = min((x for x in artists if has_artist(s, x)), key=lambda x: s["artist"].find(x))
        if first != a:
            text += f'<p>הנתונים המלאים על {eS} בדף של <a href="{U_Z}{artists[first]}/">{esc(first)}</a>.</p>'
        elif s.get("facts"):
            _, start, pace, gap, dense = sing_blocks(s, songs)
            text += f"<p>{start} {pace}</p><p>{gap} {dense}</p>"
        blocks.append(f'<h3>קריוקי {eS}</h3>{text}'
                      f'<p><a class="ko-get" href="{BOT}v_{s["id"]}" target="_blank" rel="noopener" data-mv="karaoke_artist_get">🎤 לקבל את {eS} בבוט</a></p>')
    known = [s for s in mine if s.get("facts")]
    summary, faq = "", []
    if len(known) >= 2:
        slow, fast = min(known, key=lambda s: s["facts"]["pace"]), max(known, key=lambda s: s["facts"]["pace"])
        intro, quick = max(known, key=lambda s: s["facts"]["start"]), min(known, key=lambda s: s["facts"]["start"])
        avg = round(sum(s["facts"]["pace"] for s in known) / len(known))
        total = round(sum(s["facts"]["dur"] or s["facts"]["end"] for s in known) / 60)
        summary = sec("ko-sum", f"איזה שיר של {eA} לבחור",
                      f'<p>להתחלה: {esc(slow["song"])}, הרגוע ביותר ({slow["facts"]["pace"]} מילים בדקה). לאתגר: {esc(fast["song"])}, עם {fast["facts"]["pace"]} מילים בדקה. '
                      f'הממוצע של {eA} במאגר הוא {avg} מילים בדקת שירה, וכל השירים שמדדנו יחד נמשכים בערך {total} דקות.</p>'
                      f'<p>רוצים לנשום לפני הכניסה? ב{esc(intro["song"])} מתחילים לשיר רק {entry(intro["facts"]["start"])}. רוצים לשיר מיד? ב{esc(quick["song"])} הכניסה כבר {entry(quick["facts"]["start"])}.</p>')
        faq = [
            (f"איזה שיר של {eA} הכי קל לקריוקי?", f"מבחינת קצב: {esc(slow['song'])}, עם {slow['facts']['pace']} מילים בדקת שירה. את הטווח הקולי לא מדדנו."),
            (f"מה השיר המהיר ביותר של {eA} במאגר?", f"{esc(fast['song'])}: {fast['facts']['pace']} מילים בדקה, {fast['facts']['words']} מילים בשיר כולו."),
            (f"באיזה שיר של {eA} יש פתיחה ארוכה?", f"ב{esc(intro['song'])}: {intro['facts']['start']} שניות של נגינה לפני המילה הראשונה."),
        ]
    faq += [
        (f"אילו שירים של {eA} יש בקריוקי?", f"כרגע {n}: " + ", ".join(esc(s["song"]) for s in mine) + "."),
        (f"הקריוקי של {eA} בחינם?", f"כן. {n} השירים של {eA} שבמאגר מגיעים בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות."),
        (f"אפשר לשיר יחד עם הקול של {eA}?", f"כן. מתחת לכל סרטון של {eA} יש כפתור לגרסה עם קול הזמר בשקט ברקע."),
        (f"ושיר של {eA} שלא ברשימה?", f"שולחים לבוט את שם השיר ואת השם {eA}, והוא מכין אותו בכמה דקות. עד 5 שירים חדשים ביום בחינם."),
    ]
    others = "".join(f'<li><a href="{U_Z}{sl}/">קריוקי {esc(x)}</a></li>' for x, sl in list(artists.items())[:8] if x != a)
    body = f"""<header class="k-hero ko-hero">
<h1>קריוקי {eA} – {n} שירים, בחינם</h1>
<p class="sub">כל שירי {eA} שמוכנים במאגר הקריוקי: המוזיקה בלי הזמר, והמילים נצבעות על המסך. בחינם, בלי הרשמה ובלי פרסומות.</p>
<div class="actions">{btn("site_zamar", None, "🎤 לפתוח את הבוט בטלגרם", "karaoke_artist")}</div>
<p class="ko-cap">בוחרים שיר מהרשימה ולוחצים "התחל" בבוט. לא מצאתם שיר? כותבים לבוט את שמו, והוא מכין אותו.</p>
</header>
{summary}
{sec("ko-songs", f"שירי הקריוקי של {eA} במאגר", "".join(blocks), "ko-sec ko-song")}
{faq_html(faq)}
{sec("ko-others", f"עוד זמרים ליד {eA}", f'<ul class="ko-chips">{others}</ul><p><a href="{U_LIB}">כל המאגר</a> · <a href="{U_NEW}">שירים חדשים</a> · <a href="{U_K}">על הבוט</a> · <a href="{U_K}erev/">ערב קריוקי</a></p>')}
{RIGHTS_SHORT}"""
    crumbs = [["השיר שלי", "/kelim/shir/"], ["קריוקי", U_K], ["שירי קריוקי", U_LIB], [a, None]]
    return write("zamar/" + slug, meta_of(title, desc, f"קריוקי {a} – {n} שירים בחינם", crumbs, STYLE + faq_ld(faq), COPY_JS), body)


# ---------- דף המאגר ----------
def library_page(songs, artists):
    n = len(songs)
    n_art = len({s["artist"] for s in songs})
    paged = [s for s in songs if s["page"]]
    n_bli = sum(1 for s in songs if chk(s) == "none")
    item_ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "ItemList", "name": "שירי קריוקי בעברית",
              "numberOfItems": n, "itemListElement": [{"@type": "ListItem", "position": i, "name": f'קריוקי {s["song"]} – {s["artist"]}',
              "url": f'{BASE}{U_LIB}{s["slug"]}/'} for i, s in enumerate(paged, 1)]}, ensure_ascii=False) + "</script>"
    title = "שירי קריוקי בעברית: המאגר המלא, בחינם ועם המילים"
    desc = fit([f"שירי קריוקי בעברית בחינם: {n} שירים מוכנים עם המילים על המסך, בלי הזמר או עם קול הזמר ברקע. מחפשים שיר, לוחצים, ומקבלים סרטון בטלגרם. בלי הרשמה."])
    chips = "".join(f'<li><a href="{U_Z}{sl}/">קריוקי {esc(a)}</a></li>' for a, sl in artists.items())
    faq = [
        ("שירי הקריוקי כאן באמת בחינם?", "כן. כל שיר שבמאגר מגיע בחינם ובלי הגבלה. שיר שעוד לא במאגר הבוט מכין לפי בקשה, עד 5 שירים חדשים ביום בחינם. בלי הרשמה ובלי פרסומות."),
        ("כמה שירי קריוקי יש במאגר?", f"כרגע יש במאגר {n} שירים בעברית של {n_art} זמרים ולהקות, והמאגר גדל כל הזמן. כל שיר שמישהו מבקש מהבוט נשמר, ומגיע מיד למי שיבקש אותו אחריו."),
        ("איך מקבלים שיר מהרשימה?", 'לוחצים "לקבל בבוט" ליד השיר, הבוט נפתח בטלגרם, לוחצים "התחל" והסרטון מגיע.'),
        ("מה עושים אם השיר שלי לא ברשימה?", "שולחים לבוט את שם השיר, או קישור מיוטיוב. הבוט מכין סרטון קריוקי בכמה דקות, גם לשיר שיצא השבוע וגם לשיר ישן."),
        ("יש בקריוקי גם את הקול של הזמר?", 'אפשר לבחור. הסרטון הרגיל הוא בלי הזמר. מתחת לכל סרטון יש כפתור "גרסה עם קול הזמר", שבה הזמר שר בשקט ברקע ועוזר להיכנס למנגינה.'),
        ("אילו שירים נכנסו למאגר?", "שירים בעברית שאנשים אוהבים לשיר: מזרחית, פופ, רוק ישראלי, היפ הופ ושירים ישנים. בחרנו שירים נצפים שלא מצאנו להם קריוקי ביוטיוב."),
        ("אפשר לשיר את שירי הקריוקי בטלוויזיה?", "כן. הסרטון הוא קובץ וידאו רגיל. משדרים אותו מהטלפון לטלוויזיה חכמה, או פותחים את טלגרם במחשב שמחובר לטלוויזיה."),
        ("המילים בשירים מדויקות?", 'המילים של שירי המאגר נבדקו מראש. אם בכל זאת מצאתם מילה לא נכונה, לוחצים "תיקון מילים" מתחת לסרטון ומקבלים סרטון מתוקן, בחינם.'),
    ]
    body = f"""<header class="k-hero ko-hero">
<h1>שירי קריוקי בעברית – {n} שירים מוכנים, בחינם</h1>
<p class="sub">המאגר של בוט הקריוקי: שירים בעברית שמוכנים מראש, עם המילים על המסך. מחפשים שיר, לוחצים, ומקבלים סרטון בטלגרם. בחינם, בלי הרשמה ובלי פרסומות.</p>
<div class="actions">{btn("site_shirim", None, "🎤 לפתוח את הבוט בטלגרם", "karaoke_lib")}</div>
</header>
<section class="k-sec ko-sec" aria-labelledby="ko-all">
<h2 id="ko-all">כל שירי הקריוקי במאגר</h2>
<p>ברשימה {n} שירים של {n_art} זמרים ולהקות, מסודרים לפי מספר הצפיות בקליפ המקורי ביוטיוב. כותבים שם של שיר או של זמר, והרשימה מצטמצמת.</p>
<label for="ko-find" class="sr-only">חיפוש שיר או זמר</label>
<input class="ko-find" id="ko-find" type="search" placeholder="לחפש שיר או זמר..." autocomplete="off">
<p class="ko-cap" id="ko-count" aria-live="polite" data-ko-hint></p>
<ul class="ko-list" id="ko-list">
{chr(10).join(song_li(s, "site_shirim") for s in songs)}
</ul>
</section>
{sec("ko-how", "איך מקבלים שיר מהמאגר", '''<ol class="ko-steps">
<li>מוצאים שיר ברשימה ולוחצים "לקבל בבוט". הבוט נפתח בטלגרם.</li>
<li>לוחצים "התחל", והשיר מגיע. לא מצאתם שיר? כותבים לבוט את שמו ואת שם הזמר, והוא מכין אותו.</li>
<li>השיר כבר מוכן, אז הסרטון מגיע מיד. מגבירים ושרים.</li>
</ol>
<p>שירים מהמאגר לא נספרים במכסה היומית, ואפשר לבקש כמה שרוצים. בשבת הבוט נח, ומה שנשלח מחכה למוצאי שבת.</p>''')}
{sec("ko-zamar", "שירי קריוקי לפי זמר", f'<p>לזמרים שיש להם כמה שירים במאגר יש דף משלהם, עם כל השירים במקום אחד:</p><ul class="ko-chips">{chips}</ul>')}
{sec("ko-special", "מה מיוחד בשירי הקריוקי כאן", f'''<p>לחלק גדול מהשירים בעברית אין קריוקי ביוטיוב. כשבנינו את המאגר חיפשנו דווקא אותם: שירים אהובים ונצפים שלא מצאנו להם קריוקי, והכנו אותם מראש. אחרים גובים כסף על כל שיר או דורשים הרשמה. כאן הכול בחינם.</p>''' + WHAT, "ko-sec ko-why")}
{sec("ko-new", "שירים חדשים במאגר", f'<p>לשיר חדש לוקח בדרך כלל הרבה זמן עד שמישהו מכין לו קריוקי. אצלנו שירים חדשים נכנסים למאגר כל הזמן, ואפשר גם לבקש שיר שיצא השבוע ולקבל אותו בכמה דקות. הרשימה המלאה: <a href="{U_NEW}">קריוקי שירים חדשים</a>.</p>' + (f'<p>ב-{CHK_DAY} בדקנו את השירים החדשים שבמאגר אחד אחד. ל-{n_bli} מהם לא מצאנו קריוקי בשום מקום אחר, לא ביוטיוב ולא באתר הקריוקי הגדול בתשלום. <a href="{U_NEW}#ko-bli">לרשימת השירים שלא מצאנו להם קריוקי</a>.</p>' if n_bli else ""))}
{sec("ko-ask", "לא מצאתם שיר? מבקשים אותו", ASK)}
{sec("ko-erev", "שירי קריוקי למסיבה ולערב חברים", f'<p>מארגנים יום הולדת, בר מצווה או ערב חברים? בוחרים מהרשימה את השירים שכולם מכירים, מבקשים אותם מראש, והם נשמרים בשיחה עם הבוט. ב<a href="{U_K}erev/">מדריך לערב קריוקי</a> יש הסבר איך מחברים לטלוויזיה ומה מכינים. מי שרוצה להקליט את עצמו שר, פותח את <a href="/kelim/shir/ulpan/">אולפן ההקלטות</a>, ומי שרוצה לכתוב שיר משלו מתחיל ב<a href="/kelim/shir/">השיר שלי</a>.</p>')}
{faq_html(faq)}
<section class="k-sec ko-end" aria-labelledby="ko-go">
<h2 id="ko-go">מוכנים לשיר?</h2>
<div class="actions" style="justify-content:center">{btn("site_shirim", None, "🎤 לפתוח את הבוט בטלגרם", "karaoke_lib")}<button type="button" class="btn btn-ghost" data-share-tool="wa" data-text="שירי קריוקי בעברית, בחינם: {n} שירים מוכנים עם המילים, וכל שיר אחר לפי בקשה:">לשלוח לחבר</button></div>
<p><a href="{U_K}">עוד על בוט הקריוקי</a></p>
</section>
{RIGHTS}"""
    crumbs = [["השיר שלי", "/kelim/shir/"], ["קריוקי", U_K], ["שירי קריוקי", None]]
    return write("shirim", meta_of(title, desc, f"שירי קריוקי בעברית – {n} שירים מוכנים, בחינם", crumbs, STYLE + faq_ld(faq) + item_ld,
                                   COPY_JS + LIST_JS % (BOT + "site_shirim"), "0.8", many=False), body)


# ---------- דף השירים החדשים ----------
def new_page(songs, artists):
    dated = sorted([s for s in songs if s["date"]], key=lambda s: s["date"], reverse=True)
    this_year = datetime.date.today().year
    new = [s for s in dated if int(s["date"][:4]) >= this_year - 1][:60] or dated[:30]
    years = sorted({s["date"][:4] for s in new}, reverse=True)
    lists = "".join(f'<h3>קריוקי שירים חדשים {y}</h3><ul class="ko-list">' + "".join(song_li(s, "site_chadashim") for s in new if s["date"][:4] == y) + "</ul>" for y in years)
    n = len(new)
    bli = [s for s in songs if chk(s) == "none"]          # כבר ממוינים לפי צפיות
    n_yt = sum(1 for s in songs if chk(s) == "yt_none")
    today = datetime.date.today()
    fresh = [s for s in dated if (today - datetime.date(int(s["date"][:4]), int(s["date"][4:6]), int(s["date"][6:]))).days <= 45]

    def info(s):
        return (f' · {views_txt(s["views"])} צפיות במקור' if s["views"] >= 1000 else "") + (f' · {date_txt(s["date"])}' if s["date"] else "")
    bli_sec = sec("ko-bli", "שירים חדשים שלא מצאנו להם קריוקי בשום מקום אחר", f'''<p>זה מה שמיוחד כאן. ב-{CHK_DAY} עברנו על השירים החדשים שבמאגר, אחד אחד, וחיפשנו לכל שיר קריוקי בשני מקומות: ביוטיוב, ובאתר הקריוקי הגדול בתשלום. ל-{len(bli)} שירים לא מצאנו קריוקי בשום מקום. כאן הם מוכנים, בחינם, עם המילים על המסך, בלי הזמר או עם הזמר בשקט ברקע.</p>
<ul class="ko-list">{"".join(song_li(s, "site_chadashim", info(s)) for s in bli)}</ul>
<p>הרשימה מסודרת לפי מספר הצפיות בקליפ המקורי ביוטיוב.{f" לעוד {n_yt} שירים חדשים שבמאגר לא מצאנו קריוקי ביוטיוב, רק באתר בתשלום. גם הם כאן בחינם." if n_yt else ""}</p>
<p>חשוב לדייק: חיפשנו ולא מצאנו, וזו לא הוכחה. ייתכן שיש קריוקי במקום שלא הגענו אליו, וייתכן שמישהו יעלה אחד מחר. לכן כתוב התאריך, ואנחנו בודקים שוב מדי פעם.</p>''', "ko-sec ko-song") if bli else ""
    fresh_sec = sec("ko-fresh", "שירים שיצאו בחודש האחרון וכבר מוכנים", f'''<p>לא צריך לחכות חודשים. השירים האלה עלו ליוטיוב בשבועות האחרונים, והקריוקי שלהם כבר מוכן במאגר, בחינם, וגם עם קול הזמר.</p>
<ul class="ko-list">{"".join(song_li(s, "site_chadashim", info(s)) for s in fresh)}</ul>''', "ko-sec ko-song") if fresh else ""
    title = "קריוקי שירים חדשים בעברית: בחינם, עם המילים"
    desc = fit(([f"קריוקי שירים חדשים בעברית, בחינם: {n} שירים מוכנים עם המילים, {len(bli)} מהם לא מצאנו בשום מקום אחר. כל שיר חדש אחר הבוט מכין לפי בקשה. בלי הרשמה."] if bli else [])
               + [f"קריוקי שירים חדשים בעברית, בחינם: {n} שירים מהשנתיים האחרונות מוכנים עם המילים, וכל שיר חדש אחר הבוט מכין לפי בקשה בכמה דקות. בלי הרשמה."])
    faq = [
        ("הקריוקי של השירים החדשים בחינם?", "כן. שיר שכבר במאגר מגיע בחינם ובלי הגבלה. שיר חדש שעוד לא במאגר הבוט מכין לפי בקשה, עד 5 שירים חדשים ביום בחינם. בלי הרשמה ובלי פרסומות."),
        ("יצא שיר חדש השבוע. אפשר לקבל לו קריוקי?", "כן. שולחים לבוט את שם השיר ושם הזמר, או קישור לשיר ביוטיוב. הבוט מכין סרטון קריוקי בכמה דקות."),
        ("למה לשירים חדשים אין קריוקי ביוטיוב?", "כי מישהו צריך לשבת ולהכין אותו, וזה לוקח זמן. לשירים רבים אף אחד לא מכין קריוקי בכלל. הבוט מכין את הקריוקי לבד, ולכן לא צריך לחכות."),
        ("המילים של שיר חדש יהיו מדויקות?", 'ברוב השירים כן. לשיר שיצא ממש עכשיו לפעמים עוד אין מילים מסודרות ברשת, ואז ייתכנו טעויות. לוחצים "תיקון מילים" מתחת לסרטון, מתקנים, ומקבלים סרטון מתוקן.'),
        ("כל כמה זמן נכנסים שירים חדשים למאגר?", "כל הזמן. כל שיר שמישהו מבקש מהבוט נשמר במאגר, ואנחנו מוסיפים שירים חדשים ונצפים מיוזמתנו."),
        ("אפשר לקבל את השיר עם קול הזמר?", 'כן. מתחת לכל סרטון יש כפתור "גרסה עם קול הזמר": אותו שיר, עם הזמר בשקט ברקע. בשיר חדש שעוד לא מכירים היטב זה עוזר מאוד.'),
        ("איך יודעים אילו שירים חדשים כבר מוכנים?", "ברשימה שבדף הזה. השירים מסודרים לפי התאריך שבו הקליפ המקורי עלה ליוטיוב, מהחדש לישן."),
    ]
    if bli:
        faq[2:2] = [
            ("לאילו שירים חדשים אין קריוקי בשום מקום אחר?", f"בבדיקה מ-{CHK_DAY} לא מצאנו קריוקי ל-{len(bli)} שירים שבמאגר, לא ביוטיוב ולא באתר הקריוקי הגדול בתשלום. בהם: "
             + ", ".join(f'{esc(s["song"])} של {esc(s["artist"])}' for s in bli[:5]) + ". הרשימה המלאה בראש הדף."),
            ("איך בדקתם שלשיר אין קריוקי?", f"חיפשנו את שם השיר ושם הזמר ביוטיוב עם המילה קריוקי, וגם באתר הקריוקי הגדול בתשלום. שיר שלא נמצא בשניהם נכנס לרשימה. זה חיפוש ולא הוכחה, ולכן כתוב תאריך הבדיקה: {CHK_DAY}."),
        ]
    body = f"""<header class="k-hero ko-hero">
<h1>קריוקי שירים חדשים בעברית</h1>
<p class="sub">השירים החדשים שכבר מוכנים במאגר, {f"בהם {len(bli)} שירים שלא מצאנו להם קריוקי בשום מקום אחר, " if bli else ""}וכל שיר חדש אחר לפי בקשה, בכמה דקות. בחינם, בלי הרשמה ובלי פרסומות.</p>
<div class="actions">{btn("site_chadashim", None, "🎤 לבקש שיר חדש בטלגרם", "karaoke_new")}</div>
<p class="ko-cap" data-ko-hint></p>
</header>
{VIDEO_SEC}
{bli_sec}
{fresh_sec}
{sec("ko-list-h", "השירים החדשים שמוכנים במאגר", f"<p>{n} שירים מהשנתיים האחרונות, מסודרים לפי התאריך שבו הקליפ המקורי עלה ליוטיוב, מהחדש לישן.</p>" + lists, "ko-sec ko-song")}
{sec("ko-ask", "יצא שיר חדש ואין לו קריוקי? מבקשים", f'''<p>לשיר חדש לוקח בדרך כלל שבועות עד שמישהו מכין לו קריוקי, ולשירים רבים אף אחד לא מכין בכלל. כאן לא מחכים: שולחים לבוט את שם השיר או קישור מיוטיוב, והוא מכין סרטון קריוקי בכמה דקות.</p>
<p>עד 5 שירים חדשים ביום בחינם. הבוט בונה כל שיר לפי בקשה, ולפעמים נופלת טעות במילה או בתזמון, בעיקר בשיר שיצא ממש עכשיו. אפשר לתקן בלחיצה ולקבל סרטון מתוקן. למאגר הקבוע נכנס רק שיר שעבר בדיקה.</p>''')}
{sec("ko-how", "איך מקבלים שיר", '''<ol class="ko-steps">
<li>שיר מהרשימה: לוחצים "לקבל בבוט", ובבוט לוחצים "התחל".</li>
<li>שיר שלא ברשימה: כותבים לבוט את שם השיר ואת שם הזמר, והוא מכין אותו.</li>
<li>שיר מהמאגר מגיע מיד. שיר חדש לגמרי מגיע אחרי כמה דקות.</li>
</ol>
<p>בשבת הבוט נח, ומה שנשלח מחכה למוצאי שבת.</p>''')}
{sec("ko-what", "מה מקבלים בסרטון", WHAT, "ko-sec ko-why")}
{faq_html(faq)}
{sec("ko-more", "עוד שירי קריוקי", f'<p><a href="{U_LIB}">כל שירי הקריוקי במאגר</a> · <a href="{U_K}">על בוט הקריוקי</a> · <a href="{U_K}erev/">איך מארגנים ערב קריוקי</a> · <a href="/kelim/shir/ulpan/">אולפן ההקלטות</a> · <a href="/kelim/shir/">השיר שלי</a></p><ul class="ko-chips">' + "".join(f'<li><a href="{U_Z}{sl}/">קריוקי {esc(a)}</a></li>' for a, sl in list(artists.items())[:10]) + "</ul>")}
{RIGHTS}"""
    crumbs = [["השיר שלי", "/kelim/shir/"], ["קריוקי", U_K], ["שירים חדשים", None]]
    return write("chadashim", meta_of(title, desc, "קריוקי שירים חדשים בעברית, בחינם", crumbs, STYLE + faq_ld(faq),
                                      COPY_JS + NEW_JS, "0.7", many=False), body)


NEW_JS = """<script>
[].forEach.call(document.querySelectorAll('.ko-list li[data-q]'),function(x){var a=document.createElement('a');a.className='ko-get';var v=x.getAttribute('data-v');a.href=v?'https://t.me/GiladKaraokeBot?start=v_'+v:'%s';a.target='_blank';a.rel='noopener';a.setAttribute('data-mv','karaoke_new_get');a.textContent='לקבל בבוט';x.appendChild(a);});
</script>""" % (BOT + "site_chadashim")


def main():
    args = sys.argv[1:]
    pages_n = None
    if "--pages" in args:
        i = args.index("--pages")
        pages_n = int(args[i + 1])
        del args[i:i + 2]
    page_ids = ()
    if "--page-ids" in args:
        i = args.index("--page-ids")
        page_ids = set(args[i + 1].split(","))
        del args[i:i + 2]
    if args and args[0] == "sync":
        sync(args[1], args[2] if len(args) > 2 else None, pages_n, page_ids)
    data = json.loads(DATA.read_text(encoding="utf-8"))
    songs = sorted(data["songs"], key=lambda s: -s["views"])
    artists = {a: sl for a, sl in ARTISTS.items() if sum(1 for s in songs if has_artist(s, a)) >= 3}
    artists = dict(sorted(artists.items(), key=lambda kv: -sum(1 for s in songs if has_artist(s, kv[0]))))
    made = [library_page(songs, artists), new_page(songs, artists)]
    made += [song_page(s, songs, artists) for s in songs if s["page"]]
    made += [artist_page(a, sl, songs, artists) for a, sl in artists.items()]
    (ROOT / "tools" / "data" / "karaoke-library.urls.txt").write_text("\n".join(made) + "\n", encoding="utf-8", newline="\n")
    print(f"pages: {len(made)} ({sum(1 for s in songs if s['page'])} songs, {len(artists)} artists)")


if __name__ == "__main__":
    main()
