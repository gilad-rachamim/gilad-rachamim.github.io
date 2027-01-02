# -*- coding: utf-8 -*-
"""קישורים קצרים לכל מה שאנשים רואים ושולחים: hakelim.com/go/<קבוצה>/<שם>/ (25.11.2026, גילעד: "קישורים קצרים וברורים").

כל דף: noindex, תצוגה מקדימה (נלקחת מדף היעד), והפניה מיידית ליעד עם תגיות המעקב.
קבוצות: g = קישורים בתוך המדריך להורים (PDF) · m = הודעות המוהלים להורים · v = שליחת מדריך וידאו לחבר · e = המיילים האוטומטיים.
קישורים פנימיים באתר נשארים ישירים (דף noindex באמצע פוגע בגוגל).
הרצה: python tools/go_short.py   (אחרי build.py)
"""
import sys
import hashlib
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import media  # noqa: E402
BASE = "https://hakelim.com"

GUIDE = {  # שם קצר -> נתיב היעד
    "moed": "/mohel/moed/", "herayon": "/kelim/herayon/", "checklist": "/mohel/checklist/", "hazmana": "/mohel/hazmana/",
    "ishurim": "/kelim/eruim/ishurim/", "kibudim": "/kodesh/kibudim-brit/", "dapim": "/mohel/dapim/",
    "hachana": "/mohel/hachana/", "shirim": "/mohel/shirim/", "shemot": "/kelim/shemot/banim/", "kelim": "/kelim/",
    "kartis": "/mohel/kartis/gilad-rachamim-mohel.vcf",
}
SHARE = {  # שליחת המדריך להורים לחבר
    "top": "/kelim/?utm_source=go&utm_medium=short&utm_campaign=top10#top10",  # עשרת הכלים הנפוצים (13.12.2026)
    "tt": "/kelim/?utm_source=tiktok&utm_medium=bio&utm_campaign=profile#top10",  # הכתובת בפרופיל הטיקטוק של הכלים, מוקלדת ביד (23.12.2026)
    "super-al": "/kelim/sfarim/super-al/?utm_source=go&utm_medium=share&utm_campaign=sefer_super_al",  # דף המכירה של הספר (12.12.2026)
    # ספר "הסופר-על שבך" (12.12.2026): הקישורים וקודי ה-QR שב-PDF
    "sefer-kelim": "/kelim/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    "sefer-bmi": "/kelim/briut/bmi/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    "sefer-masach": "/kelim/iphone/zman-masach/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    "sefer-zugiut": "/kelim/horut/zugiut/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    "sefer-taktziv": "/kesef/taktziv/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    "sefer-shutafim": "/kelim/shutafim/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",
    # ספר "לא חוסכים על החיים" (12.12.2026): כתובות קבועות – מחליפים כאן יעד בלי לגעת בספר
    "sefer-kesef": "/kesef/sefer-kesef/?utm_source=sefer&utm_medium=share&utm_campaign=kesef_haim",
    "sefer-kesef-taktziv": "/kesef/taktziv/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-bruto": "/kesef/bruto-neto/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-tlush": "/kesef/tlush/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-sirtonim": "https://www.youtube.com/playlist?list=PLdx6pCHaDiqM",  # 6 שורטים מהספר (13.12.2026)
    "sefer-kesef-ribit": "/kesef/ribit-dribit/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-halvaa": "/kesef/halvaa/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-zikna": "/kesef/kitzbat-zikna/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-minuyim": "/kesef/minuyim/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-yeladim": "/kesef/yeladim/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "sefer-kesef-kelim": "/kesef/?utm_source=sefer&utm_medium=pdf&utm_campaign=kesef_haim",
    "miketz": "/kodesh/sipurim/parasha/miketz/?utm_source=video&utm_medium=share&utm_campaign=miketz",  # הכתובת הצרובה בסרטון (10.12.2026)
    "shemot": "/kodesh/sipurim/parasha/shemot/?utm_source=video&utm_medium=share&utm_campaign=shemot",  # סרטון "התיבה הקטנה" (12.12.2026)
    "chadashot": "/kelim/machshev/chadashot/?utm_source=whatsapp&utm_medium=share&utm_campaign=news_push",  # החדשות ישר לטלפון (10.12.2026)
    "ulpan-yt": "/kelim/shir/ulpan/?utm_source=youtube&utm_medium=video&utm_campaign=ulpan_minuf",  # מינוף האולפן (7.12.2026)
    "ulpan-fb": "/kelim/shir/ulpan/?utm_source=facebook&utm_medium=social&utm_campaign=ulpan_minuf",
    "ulpan-ig": "/kelim/shir/ulpan/?utm_source=instagram&utm_medium=social&utm_campaign=ulpan_minuf",
    "chaver": "/mohel/madrich/?utm_source=madrich&utm_medium=pdf-share&utm_campaign=madrich-links",
    "zug": "/mohel/madrich/?utm_source=madrich&utm_medium=todah-share&utm_campaign=madrich-links",
    "metaplim": "/kelim/tipul-post-trauma/?utm_source=whatsapp&utm_medium=group&utm_campaign=ari",  # קבוצת ארי (1.12.2026)
    "kesher": "/kelim/matanot/30-sheelot/?utm_source=whatsapp&utm_medium=lead&utm_campaign=sheelot_join#matana",  # קשר לחיים (5.12.2026)
    "hirshama": "/kelim/matanot/30-sheelot/?utm_source=whatsapp&utm_medium=lead&utm_campaign=hirshama#kit",  # הרשמה עצמית ל"קשר לחיים" (6.12.2026)
    "tosaf": "/kelim/machshev/chatima/tosaf/?utm_source=go&utm_medium=send_to_pc&utm_campaign=tosaf",  # שליחה מהטלפון למחשב (10.12.2026)
    "daf": "/kelim/tochen/hakraa/?tzilum=1&utm_source=whatsapp&utm_medium=share&utm_campaign=daf_tzilum",  # לצלם דף ולשמוע (7.12.2026)
    "horim": "/kelim/horut/hadrachat-horim/?utm_source=go&utm_medium=short&utm_campaign=horut",  # קורס הדרכת ההורים (5.12.2026)
    "sefer-horut": "https://payhip.com/b/kZlaL?utm_source=facebook&utm_medium=paid&utm_campaign=sefer_horut",  # מודעת הספר "לפני שכועסים" (30.12.2026)
    "sefer-40": "/kelim/maakav-hergelim/?utm_source=sefer&utm_medium=pdf&utm_campaign=sefer_super_al",  # לוח 40 יום בסוף הספר (12.12.2026)
}
# סרטוני הליווי של "הסופר-על שבך" ביוטיוב (13.12.2026): פרק בלי סרטון מפנה לרשימה – כשיעלה מחליפים כאן בלבד
_PL = "PLcU05OVRvXw4"
_PLAYLIST = "https://www.youtube.com/playlist?list=" + _PL
# 16.12.2026: הסרטונים הישנים נמחקו והוחלפו בקול חדש (6 תרגילים של דקה) – כל הפרקים מפנים לרשימה כולה
for _slug in ("mavo", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"):
    SHARE["sefer-" + _slug] = _PLAYLIST
SHARE["sefer"] = _PLAYLIST
# פרק 16 (גיבוש) – הפלייליסט של שורטי הגיבוש בערוץ @superalbook
SHARE["sefer-gibush"] = "https://www.youtube.com/playlist?list=PLVFS5VN04ZQc"
MOHALIM = {
    "hazmana": "/mohel/hazmana/", "moed": "/mohel/moed/", "checklist": "/mohel/checklist/", "shirim": "/mohel/shirim/",
    "dapim": "/mohel/dapim/", "brachot": "/mohel/hazmana/brachot/", "madrich": "/mohel/madrich/",
    "nusach": "/mohel/hazmana/nusach/", "tekes": "/mohel/hachana/tekes/", "yom": "/mohel/hachana/yom/",
}


def _meta(page, name):
    m = re.search(r'<meta (?:property|name)="%s" content="([^"]*)"' % re.escape(name), page)
    return html.unescape(m.group(1)) if m else ""


def preview(path):
    """כותרת, תיאור ותמונה מדף היעד; לקובץ איש קשר - נוסח קבוע."""
    if path.endswith(".vcf"):
        return ("לשמור את גילעד רחמים המוהל באנשי הקשר", "לחיצה אחת, והמספר שמור אצלכם.", asset("og-madrich.jpg"))
    page = (ROOT / path.lstrip("/") / "index.html").read_text(encoding="utf-8")
    title = _meta(page, "og:title") or html.unescape(re.search(r"<title>([^<]*)</title>", page).group(1))
    desc = _meta(page, "og:description") or _meta(page, "description")
    image = _meta(page, "og:image")
    if not (title and desc and image):
        raise SystemExit("חסרה תצוגה מקדימה בדף היעד: " + path)
    return title, desc, image


OWN = {
    "kesher": ("30 שאלות לפגישה ראשונה – מתנה להדפסה", "30 שאלות לפגישה ראשונה, להדפסה או לשמירה בטלפון. מתנה בחינם.", "matana-30"),  # תצוגה מקדימה משלה (כותרת, תיאור, תמונה) – כשדף היעד מדבר על דבר אחר
    "sefer": ("מוטיבציה ומשמעת עצמית: 6 תרגילים של דקה | הסופר-על שבך",
              "שישה סרטונים קצרים, תרגיל של דקה בכל אחד, מהספר הסופר-על שבך. ביוטיוב, בחינם.", None),
    "sefer-gibush": ("הסופר-על שבך: כלים לראש לפני גיבוש – הסרטונים ביוטיוב",
                     "עשרה שורטים קצרים להכנה מנטלית לגיבוש, מהערוץ של הספר הסופר-על שבך.", None),
    "tosaf": ("לפתוח במחשב: התוסף לכרום – חתימה על PDF בג׳ימייל",
              "פותחים את הקישור במחשב ומוסיפים לכרום. כפתור ״למלא ולחתום״ ליד כל PDF בג׳ימייל. בחינם, בלי הרשמה ובלי פרסומות.",
              media.rewrite(BASE + "/assets/og/kelim-machshev-chatima-tosaf.jpg?v=7")),
    "hirshama": ("קשר לחיים נפתח! מצטרפים ומעלים כרטיס, בחינם",
                 "אתר שידוכים בחינם לקשר רציני שמוביל לחתונה. מצטרפים בחצי דקה, מעלים כרטיס, ומקבלים מיד את ערכת הפגישה השנייה: 20 שאלות, 20 רעיונות ו-10 הודעות מוכנות.",
                 media.rewrite(BASE + "/assets/og/kelim-shiduchim.jpg?v=7")),
}


def write(slug, target, own_title=None, own_image=None):
    external = target.startswith("https://")
    path = target.split("?")[0].split("#")[0]
    if external:  # יוטיוב: תצוגה מקדימה לפי דף הספר, עם שם הפרק
        name = slug.split("-")[-1]
        part = "מבוא" if name == "mavo" else "פרק " + name
        title, desc, image = preview("/kelim/sfarim/super-al/")
        title = "הסופר-על שבך, %s: %s ביוטיוב" % (part, "הסרטון" if "watch?" in target else "רשימת הסרטונים")
        desc = "סרטוני הליווי לספר הסופר-על שבך."
    else:
        title, desc, image = preview(path)
    if slug in OWN:
        own_title, desc, own_image = OWN[slug]
    title = own_title or title
    if own_image == "matana-30":
        own_image = asset("og/matana-30-sheelot.jpg")
    image = own_image or image
    e = lambda s: html.escape(s, quote=True)
    js = json.dumps(target)
    if external or path.endswith(".vcf"):  # ליעד אין Google Analytics שלנו - מודדים כאן לפני ההפניה
        q = ({"utm_source": "sefer", "utm_medium": "pdf", "utm_campaign": "sefer_super_al"} if external
             else dict(p.split("=") for p in target.split("?")[1].split("&")))
        params = json.dumps({"campaign_source": q["utm_source"], "campaign_medium": q["utm_medium"], "campaign_name": q["utm_campaign"]})
        head = ('<meta http-equiv="refresh" content="2;url=%s">'
                '<script async src="https://www.googletagmanager.com/gtag/js?id=G-4QR4583VST"></script>'
                "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());"
                "gtag('config','G-4QR4583VST',%s);setTimeout(function(){location.replace(%s)},900)</script>") % (e(target), params, js)
    else:
        head = '<meta http-equiv="refresh" content="0;url=%s"><script>location.replace(%s)</script>' % (e(target), js)
    page = ('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
            '<title>%(t)s</title><meta name="description" content="%(d)s"><link rel="canonical" href="%(c)s">'
            '<meta property="og:type" content="website"><meta property="og:locale" content="he_IL">'
            '<meta property="og:site_name" content="הכלים של גילעד רחמים"><meta property="og:title" content="%(t)s">'
            '<meta property="og:description" content="%(d)s"><meta property="og:image" content="%(i)s">%(w)s'
            '<meta property="og:url" content="%(u)s"><meta name="twitter:card" content="summary_large_image">%(h)s</head>'
            '<body><p><a href="%(a)s">%(t)s</a></p></body></html>\n') % {
        "t": e(title), "d": e(desc), "c": e(target if external else BASE + path), "i": e(image), "u": e("%s/go/%s/" % (BASE, slug)), "h": head, "a": e(target),
        "w": ('<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
              '<meta property="og:image:alt" content="%s">' % e(title)) if own_image else ""}
    out = ROOT / "go" / slug / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8", newline="\n")


# ---------- קישורים במיילים האוטומטיים: hakelim.com/go/e/<שם>/?c=<קוד> ----------
EMAIL = {  # יעד (נתיב או כתובת מלאה) -> שם קצר
    "/mohel/": "mohel", "/mohel/#shira": "shira", "/mohel/madrich/": "madrich",
    "/mohel/madrich/hamadrich-lekrat-huledet-haben.pdf": "pdf", "/mohel/kartis/gilad-rachamim-mohel.vcf": "kartis",
    "/mohel/moed/": "moed", "/mohel/checklist/": "checklist", "/mohel/hazmana/": "hazmana",
    "/mohel/hazmana/?k=zeved": "zeved", "/mohel/hazmana/?k=pidyon": "hazmana-pidyon", "/mohel/shirim/": "shirim",
    "/mohel/hachana/yom/": "yom", "/mohel/hachana/achrei/": "achrei", "/mohel/hachana/pidyon/": "pidyon",
    "/kelim/": "kelim", "/kelim/eruim/ishurim/": "ishurim", "/kelim/shemot/banim/": "shemot",
    "/kelim/yutub-bli-pirsomot/": "yutub", "/kelim/chalufot-chinam/": "chalufot", "/kelim/tamlul/": "tamlul",
    "/claude-kvutza/": "kvutza", "/kelim/claude/kurs/": "kurs-claude", "/kelim/claude/shutafim/": "shutafim",
    "/matana/kelim/asara/": "asara", "/kelim/mismachim-leroe-cheshbon/": "mismachim",
    "/assets/mismachim-leroe-cheshbon.pdf": "mismachim-pdf", "/kelim/mah-magia-leoved-sheputar/": "sheputar",
    "/assets/mah-magia-leoved-sheputar.pdf": "sheputar-pdf", "/assets/mohel-mapat-derech.pdf": "mapa",
    "/kesef/hechzer/": "hechzer", "/kelim/cheshbon/mikdamot/": "mikdamot", "/kesef/bruto-neto/": "neto",
    "/kesef/zchuyot-pitorin/": "zchuyot", "/kesef/pitzuyim-pitorin/": "pitzuyim", "/kesef/pitzuyim-shaati/": "shaati",
    "/kesef/hodaa-mukdemet/": "hodaa", "/kesef/pidyon-chufsha/": "chufsha", "/kesef/dmey-havraa/": "havraa",
    "/kesef/shaot-nosafot/": "shaot", "/kesef/tlush/": "tlush",
    "/esek/tafrit/": "tafrit", "/esek/qr/": "qr", "/esek/tmchur-mana/": "tmchur", "/esek/mivtza/": "mivtza",
    "/esek/hazmana-vatsap/": "vatsap", "/kelim/tochen/": "tochen", "/kelim/tochen/tirgum/": "tirgum",
    "/kelim/tochen/hakraa/": "hakraa", "/kelim/tochen/chaye/": "chaye", "/kelim/tochen/mail/": "nisuach",
    "/kelim/machshev/chatima/": "chatima", "/kelim/machshev/fax/": "fax", "/kelim/machshev/sader/": "sader",
    "/kelim/briut/tizkorot/": "tizkorot", "/kodesh/mohalim/": "mohalim", "/kodesh/kartis-mohel/": "kartis-mohel",
    "/matana/roe/shidrug/": "shidrug-roe", "/matana/orchei-din/shidrug/": "shidrug-din",
    "/matana/esek/shidrug/": "shidrug-esek", "/matana/kelim/shidrug/": "shidrug-kelim",
    "/matana/claude/shidrug/": "shidrug-claude", "/matana/mohel-kurs/shidrug/": "shidrug-mohel",
}
for _id in ("M5xC6", "8utXB", "bPiCF", "kNyeO", "jaDfg", "2sQ9Y", "uYQyE", "08VGv", "DI9mU"):
    EMAIL["https://payhip.com/b/" + _id] = "p-" + _id.lower()
GS = ROOT / "tools" / "leads-apps-script.gs"


def write_email(name, dest):
    """דף אחד לכל יעד; הקוד ב-?c= נפתח בדף לתגיות המעקב (m = המדריך, y = יוטיוב, אחרת קמפיין[.תוכן])."""
    external = dest.startswith("http")
    path = dest.split("?")[0].split("#")[0]
    full = dest if external else BASE + dest
    delay = external or path.endswith((".pdf", ".vcf"))  # ליעד אין Google Analytics - מודדים כאן
    generic = asset("og-madrich.jpg")
    if external:
        title, desc, image = "לפרטים ולרכישה – הכלים של גילעד רחמים", "הדף נפתח ב-Payhip.", generic
    elif path.endswith(".vcf"):
        title, desc, image = preview(path)
    elif path.endswith(".pdf"):
        title, desc, image = "קובץ PDF להורדה – הכלים של גילעד רחמים", "לחיצה אחת והקובץ נפתח.", generic
    else:
        page = (ROOT / path.lstrip("/") / "index.html").read_text(encoding="utf-8")  # בדף בלי תמונת שיתוף - נוסח כללי
        title = _meta(page, "og:title") or html.unescape(re.search(r"<title>([^<]*)</title>", page).group(1))
        desc = _meta(page, "og:description") or _meta(page, "description") or "הכלים של גילעד רחמים, בחינם."
        image = _meta(page, "og:image") or generic
    e = lambda s: html.escape(s, quote=True)
    js = ("var c=new URLSearchParams(location.search).get('c')||'',a=c.split('.'),"
          "p=c==='m'?['madrich','email','madrich-links']:c==='y'?['youtube-guide','email','youtube-bli-pirsomot']"
          ":['email','nurture',a[0]||'mail',a[1]],u=new URL(%s);"
          "['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function(k,i){if(p[i])u.searchParams.set(k,p[i])});") % json.dumps(full)
    if delay:
        js += ("window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());"
               "gtag('config','G-4QR4583VST',{campaign_source:p[0],campaign_medium:p[1],campaign_name:p[2]});"
               "setTimeout(function(){location.replace(u.href)},900)")
    else:
        js += "location.replace(u.href)"
    ga = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-4QR4583VST"></script>' if delay else ""
    page = ('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
            '<title>%(t)s</title><meta name="description" content="%(d)s">'
            '<meta property="og:type" content="website"><meta property="og:locale" content="he_IL">'
            '<meta property="og:site_name" content="הכלים של גילעד רחמים"><meta property="og:title" content="%(t)s">'
            '<meta property="og:description" content="%(d)s"><meta property="og:image" content="%(i)s">'
            '<meta property="og:url" content="%(u)s"><meta name="twitter:card" content="summary_large_image">'
            '<noscript><meta http-equiv="refresh" content="0;url=%(a)s"></noscript>%(g)s<script>%(js)s</script></head>'
            '<body><p><a href="%(a)s">%(t)s</a></p></body></html>\n') % {
        "t": e(title), "d": e(desc), "i": e(image), "u": e("%s/go/e/%s/" % (BASE, name)), "g": ga, "js": js, "a": e(full)}
    out = ROOT / "go" / "e" / name / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8", newline="\n")


def email_pages():
    if len(set(EMAIL.values())) != len(EMAIL):
        raise SystemExit("שם קצר כפול ב-EMAIL")
    for dest, name in EMAIL.items():
        write_email(name, dest)
    # אותה טבלה בתוך סקריפט הלידים
    block = "var GOE = %s;" % json.dumps(EMAIL, ensure_ascii=False, separators=(",", ":"))
    s = GS.read_bytes().decode("utf-8")
    s, n = re.subn(r"var GOE = \{.*?\};", lambda m: block, s)
    if n != 1:
        raise SystemExit("לא נמצאה var GOE בסקריפט")
    GS.write_bytes(s.encode("utf-8"))
    print(len(EMAIL), "דפי קישור למיילים")


# דוגמאות ללידים מהקמפיינים בווטסאפ (28.11.2026): go/d/<שם>/ -> (יעד, קמפיין, כותרת בתצוגה המקדימה)
DUGMA = {
    "esek": ("/kelim/b/dugma-kafe-shaked/", "esek2", "דוגמה: תפריט והזמנה בוואטסאפ, בלוגו של העסק"),
    "din": ("/kelim/b/demo-orech-din/pitzuyim-pitorin/", "orchei2", "דוגמה: מחשבון פיצויים בלוגו של המשרד"),
    "roe": ("/kelim/b/demo-roeh-cheshbon/hechzer/", "roe2", "דוגמה: מחשבון החזר מס בלוגו של המשרד"),
    "claude": ("/kelim/dugma-madrich-claude/", "claude2", "איך מתחילים עם Claude: מדריך קצר בעברית"),
    "tamlul": ("/kelim/b/dugma-studio-alon/tamlul/", "kelim2", "דוגמה: כלי תמלול בלוגו של העסק"),
}


def dugma_image(k):
    """תמונת שיתוף ייחודית לדף הפניה (tools/og_images.py --dugma): כתובת מוחלטת עם ?v= מתוכן הקובץ, לעקיפת מטמון."""
    f = ROOT / "assets" / "og" / ("dugma-%s.jpg" % k)
    if not f.exists():
        raise SystemExit("חסרה תמונה: " + str(f) + " (python tools/og_images.py --dugma)")
    return "%s/assets/og/dugma-%s.jpg?v=%s" % (BASE, k, hashlib.md5(f.read_bytes()).hexdigest()[:8])


def asset(name):
    """כתובת תמונה ב-assets/ עם ?v= לפי תוכן."""
    return "%s/assets/%s?v=%s" % (BASE, name, hashlib.md5((ROOT / "assets" / name).read_bytes()).hexdigest()[:8])


def stamp_redirects():
    """דפי הפניה שנכתבו ביד (go/kurs1 וכו׳, k/, horim/): מוסיפים תצוגה מקדימה לפי דף היעד."""
    n = 0
    files = [*ROOT.glob("go/**/index.html"), *ROOT.glob("k/**/index.html"), *ROOT.glob("horim/*.html")]
    for f in files:
        s = f.read_bytes().decode("utf-8")
        if "og:image" in s or "</head>" not in s and "<title>" not in s:
            continue
        m = re.search(r'(?:url=|location\.replace\(")(/[^"?#]*)', s)
        t = re.search(r"<title>([^<]*)</title>", s)
        title = html.unescape(t.group(1)) if t else "מיזם הכלים של גילעד רחמים"
        desc, image = "הכלים של גילעד רחמים, בחינם.", asset("og-kelim.jpg")
        if f.parts[len(ROOT.parts)] == "horim":
            desc, image = "כלים להורים אחרי ברית, מהמוהל גילעד רחמים. בחינם.", asset("og-mohel.jpg")
        elif m and (ROOT / m.group(1).strip("/") / "index.html").exists():
            page = (ROOT / m.group(1).strip("/") / "index.html").read_text(encoding="utf-8")
            title = _meta(page, "og:title") or title
            desc = _meta(page, "og:description") or _meta(page, "description") or desc
            image = _meta(page, "og:image") or image
        e = lambda v: html.escape(v, quote=True)
        tags = ('<meta property="og:title" content="%s"><meta property="og:description" content="%s">'
                '<meta property="og:image" content="%s">') % (e(title), e(desc), e(image))
        at = s.index("</title>") + len("</title>") if "</title>" in s else s.index("</head>")
        f.write_bytes((s[:at] + tags + s[at:]).encode("utf-8"))
        n += 1
    print(n, "דפי הפניה קיבלו תצוגה מקדימה")


def main():
    pages, titles, images = {}, {}, {}
    for k, (p, c, t) in DUGMA.items():
        pages["d/" + k] = p + "?utm_source=whatsapp&utm_medium=dugma&utm_campaign=" + c
        titles["d/" + k] = t
        images["d/" + k] = dugma_image(k)
    for k, p in GUIDE.items():
        pages["g/" + k] = p + "?utm_source=madrich&utm_medium=pdf&utm_campaign=madrich-links"
    pages.update(SHARE)
    for k, p in MOHALIM.items():
        pages["m/" + k] = p + "?utm_source=mohel_share&utm_medium=whatsapp&utm_campaign=" + k
    videos = json.loads((ROOT / "tools" / "madrichim.json").read_text(encoding="utf-8"))
    for tool, m in videos.items():
        pages["v/" + tool.replace("_", "-")] = m["page"] + "?utm_source=share&utm_medium=madrich#madrich"
    for slug, target in pages.items():
        write(slug, target, titles.get(slug), images.get(slug))
    print(len(pages), "דפי קישור קצר")
    email_pages()
    stamp_redirects()


if __name__ == "__main__":
    main()
