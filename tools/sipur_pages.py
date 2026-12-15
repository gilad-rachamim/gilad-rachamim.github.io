#!/usr/bin/env python3
"""מייצר את דפי הסיפורים מ-data/sipurim אל src/pages/kodesh/sipurim (מרכז, לילה, פרשות, דף לכל סיפור, מידות).

שימוש: python -I -X utf8 tools/sipur_pages.py   ואחר כך בנייה (kelim-build).
לא לערוך ביד את הדפים שנוצרים; עורכים את הנתונים או את הקובץ הזה.
"""
import html
import json
import math
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools")); import media  # noqa: E402
DATA = ROOT / "data" / "sipurim"
SRC = ROOT / "src" / "pages" / "kodesh" / "sipurim"
URL = "/kodesh/sipurim/"
BASE = "https://hakelim.com"
SUFFIX = " | כלי קודש"
MARK = re.compile(r"\s*\[(וואו|שקט|נהנון)\]")
NIGHT = {1: "מוצאי שבת", 2: "יום ראשון", 3: "יום שני", 4: "יום שלישי", 5: "יום רביעי", 6: "יום חמישי", 7: "לשולחן שבת"}
GOLDEN = "al-tira-ani-itcha"
SERIES = {"parasha": "סיפורי פרשת השבוע", "chag": "סיפורי חנוכה", "sifria": "סיפורים בהמשכים", "mekori": "סיפורים מקוריים"}
TIPS = {
    "אמונה וביטחון": "ילד שומע \"אל תדאג\" הרבה פעמים. סיפור נותן לו משהו להחזיק: דמות שחששה, ונרגעה. אפשר להזכיר לו אותה ברגע של חשש.",
    "הכרת הטוב": "הכרת הטוב מתחילה בדבר קטן ומדויק. במקום \"תגיד תודה\", שאלו על מה הוא שמח היום, וספרו גם אתם על דבר אחד.",
    "כיבוד הורים": "ילדים לומדים כבוד ממה שהם רואים. כשהם שומעים אתכם מדברים בחום עם סבא וסבתא, הסיפור מקבל פנים אמיתיות.",
    "אחווה וויתור": "אל תבקשו להשוות את הסיפור לריב של היום. תנו לו לשקוע, ומחר, כשיהיה ויכוח, אפשר להזכיר בחיוך את האחים מהסיפור.",
    "אמת": "ילד אומר אמת כשהוא לא מפחד מהתגובה. אחרי הסיפור אפשר לספר על פעם שגם אתם טעיתם והודיתם בזה.",
    "חסד": "בחרו יחד חסד אחד קטן למחר: לשתף צעצוע, לעזור לערוך שולחן, לשלוח ציור לשכנה. חסד שנעשה נזכר יותר מחסד שנשמע.",
    "סבלנות": "קשה לחכות, גם למבוגרים. שימו לב מחר לרגע שבו הילד חיכה, ואמרו לו שראיתם. זה מחזק יותר מהערה.",
    "התגברות על כעס": "לפני השינה זה זמן טוב לדבר על כעס, כי הוא כבר עבר. שאלו מה עוזר לו להירגע, ואל תתקנו את התשובה.",
    "אחריות": "תנו תפקיד קטן שהוא רק שלו: להשקות עציץ, להכין תיק, לסדר כרית לאח. אחריות גדלה כשסומכים.",
    "שמחה": "אפשר לסגור את הערב בשאלה קבועה: מה היה הכי שמח היום? אחרי כמה לילות הילד כבר יחפש את התשובה מראש.",
    "ענווה": "שבחו מאמץ ולא רק תוצאה, ושמחו בקול בהצלחה של אחרים. כך הילד לומד שאור של אחר לא מכבה את שלו.",
    "אהבת ארץ ישראל": "הוסיפו מקום אמיתי: תמונה מטיול, עיר שבה גר מישהו קרוב, פרי מהשוק. כך הארץ שבסיפור היא גם הארץ שלו.",
}


def esc(s):
    return html.escape(s, quote=False)


def clean(s):
    return MARK.sub("", s)


def minutes(st):
    return max(1, math.ceil(len(clean(" ".join(st["text"])).split()) / 100))


def load():
    pmeta = json.loads((DATA / "parasha-meta.json").read_text(encoding="utf-8"))
    parashot = {}
    for key in pmeta:
        stories = json.loads((DATA / "parasha" / (key + ".json")).read_text(encoding="utf-8"))
        for st in stories:
            st.update(series="parasha", parasha=key)
        parashot[key] = sorted(stories, key=lambda s: s["night"])
    groups = {"parasha": [s for v in parashot.values() for s in v]}
    for name, series in (("chanuka", "chag"), ("sifria", "sifria"), ("mekori", "mekori")):
        groups[series] = json.loads((DATA / (name + ".json")).read_text(encoding="utf-8"))
    return pmeta, parashot, groups


def surl(st):
    return URL + "s/" + st["slug"] + "/"


def kicker(st, pmeta):
    if st["series"] == "parasha":
        first = "פרשת %s · %s" % (pmeta[st["parasha"]]["name"], NIGHT[st["night"]])
    elif st["series"] == "chag":
        first = "חנוכה · נר %d" % st["night"]
    elif st["series"] == "sifria":
        first = st.get("about") or "סיפור בהמשכים"
    else:
        first = st.get("topic") or "סיפור מקורי"
    return "%s · %d דקות · %s" % (first, minutes(st), " ו".join(st["midot"]))


def source_line(st):
    if st.get("sources"):
        return "מקורות: " + "; ".join(st["sources"])
    return "סיפור מקורי שנכתב למיזם הכלים."


def article(st, pmeta):
    body = "".join("<p>%s</p>" % esc(clean(p)) for p in st["text"])
    return ('<article id="st" class="st" data-slug="%s" data-url="%s">'
            '<p class="st-k">%s</p><h2 class="st-t">%s</h2><div class="st-body">%s</div>'
            '<div class="st-more"><h3>ומה איתנו?</h3><p>%s</p><h3>שאלה לפני השינה</h3><p>%s</p>'
            '<p class="st-gn">%s</p></div><p class="st-src">%s</p></article>') % (
        st["slug"], surl(st), esc(kicker(st, pmeta)), esc(st["title"]), body,
        esc(st["takeaway"]), esc(st["question"]), esc(st["goodnight"]), esc(source_line(st)))


BAR = ('<div class="st-bar" role="toolbar" aria-label="כלים להקראה">'
       '<button type="button" class="btn btn-gold" id="st-say" hidden>🔊 להקריא לי</button>'
       '<button type="button" class="btn btn-line" id="st-night" aria-pressed="false">🌙 מצב לילה</button>'
       '<button type="button" class="btn btn-line" id="st-size" aria-pressed="false">אות גדולה</button>'
       '<label class="st-timer">טיימר שינה <select id="st-sleep"><option value="0">כבוי</option>'
       '<option value="5">5 דקות</option><option value="10">10 דקות</option><option value="20">20 דקות</option></select></label>'
       '<a class="btn btn-line" id="st-wa" href="https://wa.me/" target="_blank" rel="noopener">לשלוח בווטסאפ</a>'
       '<p class="st-streak" id="st-streak" hidden></p></div>')


def faq_html(faq):
    return ('<section class="k-sec seo-faq" aria-labelledby="faq-h"><h2 id="faq-h">שאלות ותשובות</h2>'
            + "".join("<details><summary>%s</summary><p>%s</p></details>" % (esc(q), esc(a)) for q, a in faq)
            + "</section>")


def ld(obj):
    return '<script type="application/ld+json">%s</script>' % json.dumps(obj, ensure_ascii=False)


def faq_ld(faq):
    return ld({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})


def write(rel, meta, body):
    path = SRC / rel / "index.html"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("<!--meta %s -->\n%s\n" % (json.dumps(meta, ensure_ascii=False, indent=1), body),
                    encoding="utf-8", newline="\n")


def meta_for(title, desc, og, crumbs, faq, tool_js=True, extra_head="", extra_foot="", priority="0.6"):
    foot = ""
    if tool_js:
        foot = ('<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script>'
                if tool_js == "laila" else "")
        if tool_js == "laila":
            foot += '<script src="/assets/sipur-luach.js" defer></script>'
        foot += '<script src="/assets/sipur-lila.js" defer></script>'
    return {"site": "kodesh", "nav": "rabanim", "tool": "sipurim", "title": title + SUFFIX, "description": desc,
            "og_title": og, "priority": priority, "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/sipur-lila.css">'
                    + (faq_ld(faq) if faq else "") + extra_head,
            "foot": foot + extra_foot}


def hero(h1, sub):
    return '<header class="k-hero"><h1>%s</h1><p class="sub">%s</p></header>' % (esc(h1), esc(sub))


def links(items, cls="st-list"):
    return '<ul class="%s">%s</ul>' % (cls, "".join(
        '<li><a href="%s"><b>%s</b><small>%s</small></a></li>' % (u, esc(t), esc(s)) for u, t, s in items))


def story_page(st, pool, pmeta):
    i = pool.index(st)
    nxt = pool[(i + 1) % len(pool)]
    midot = " ו".join(st["midot"])
    origin = source_line(st)
    faq = [
        ["על איזו מידה הסיפור \"%s\"?" % st["title"], "הסיפור עוסק ב%s. %s" % (midot, st["takeaway"])],
        ["כמה זמן לוקח להקריא אותו?", "בערך %d דקות בקצב רגוע של לפני השינה." % minutes(st)],
        ["מאיפה לקוח הסיפור?", origin],
        ["מה לשאול את הילד אחרי הסיפור?", st["question"]],
    ]
    related = [(surl(nxt), nxt["title"], "הסיפור הבא")]
    if st["series"] == "parasha":
        name = pmeta[st["parasha"]]["name"]
        related.append((URL + "parasha/%s/" % st["parasha"], "פרשת %s לילדים" % name, "כל שבעת הסיפורים"))
    elif st["series"] == "chag":
        related.append(("/kodesh/chanuka/sipurim/", "סיפור לכל לילה של חנוכה", "שמונה סיפורים"))
    else:
        related.append((URL + "parasha/", "פרשת השבוע לילדים", "סיפור לכל לילה"))
    related += [(URL + "laila/", "הסיפור של הלילה", "נבחר לבד לפי היום"),
                (URL + "midot/", "סיפורים עם מוסר השכל", "לפי מידה"),
                (URL, "כל הסיפורים לפני השינה", "המרכז")]
    work = ld({"@context": "https://schema.org", "@type": "CreativeWork", "name": st["title"], "inLanguage": "he",
               "url": BASE + surl(st), "genre": "סיפור לילדים לפני השינה", "typicalAgeRange": "3-8",
               "timeRequired": "PT%dM" % minutes(st), "isAccessibleForFree": True,
               "author": {"@type": "Person", "name": "גילעד רחמים אביעד"}})
    tips = "".join("<p>%s</p>" % esc(TIPS[m]) for m in st["midot"])
    body = (hero("%s – סיפור לפני השינה לילדים" % st["title"], kicker(st, pmeta))
            + '<div class="tool">' + BAR + article(st, pmeta) + '</div>'
            + '<section class="k-sec seo-txt"><h2>טיפ להורים: איך מדברים על %s</h2>%s' % (esc(midot), tips)
            + '<h2>איך להקריא את "%s"</h2><p>%s</p>' % (esc(st["title"]), esc(
                "יושבים ליד המיטה, מעמעמים את האור ומקריאים לאט. בסוף עוצרים, שואלים: \"%s\" ומחכים בסבלנות לתשובה. "
                "אחר כך אומרים: %s" % (st["question"], st["goodnight"])))
            + '<h2>עוד סיפורים</h2></section>' + '<div class="tool">' + links(related) + '</div>' + faq_html(faq))
    desc = "%s: סיפור לפני השינה לילדים על %s, עם שאלה לשיחה קצרה. %d דקות הקראה, מצב לילה. בחינם." % (
        st["title"], midot, minutes(st))
    write("s/" + st["slug"], meta_for("%s – סיפור לפני השינה לילדים" % st["title"], desc, st["title"],
                                      [["סיפורים לילדים", URL], [st["title"], None]], faq, extra_head=work), body)


def video_block(key, name):
    """סרטון מצויר לשליחה ולהורדה – רק לפרשה שיש לה קובץ ב-assets/sipurim."""
    mp4 = "/assets/sipurim/sipur-%s-hakelim.mp4" % key
    if not media.exists(mp4):  # קיים כאן או במאגר המדיה (tools/media.py)
        return ""
    mp4 += "?v=3"  # הקובץ הוחלף באותו שם: לעקוף מטמון
    page = "%s%sparasha/%s/" % (BASE, URL, key)
    text = "סרטון מצויר לילדים על פרשת %s, ועוד 6 סיפורים בחינם: %s?utm_source=share&utm_medium=whatsapp&utm_campaign=%s" % (name, page, key)
    return ('<div class="tool st-video" data-video="%s"><h2>סרטון לילדים על פרשת %s</h2>'
            '<video controls playsinline preload="none" width="1280" height="720" poster="/assets/sipurim/sipur-%s.jpg?v=3" '
            'aria-label="סרטון מצויר לילדים על פרשת %s, עם כתוביות"><source src="%s" type="video/mp4"></video>'
            '<p class="st-vbtn"><a class="btn btn-gold" data-send="%s" href="https://wa.me/?text=%s">לשלוח את הסרטון בווטסאפ</a>'
            '<a class="btn btn-line" href="%s" download="sipur-%s-hakelim.mp4">להוריד לטלפון</a></p>'
            '<p>מותר ומומלץ להעביר הלאה: לקבוצת ההורים, לגננת ולסבא וסבתא.</p></div>') % (
        mp4, name, key, name, mp4, esc(text), quote(text), mp4, key)


def parasha_page(key, stories, pmeta, keys):
    p = pmeta[key]
    items = [(surl(s), "%s: %s" % (NIGHT[s["night"]], s["title"]), "%s · %d דקות" % (" ו".join(s["midot"]), minutes(s)))
             for s in stories]
    others = [(URL + "parasha/%s/" % k, "פרשת %s לילדים" % pmeta[k]["name"], "7 סיפורים") for k in keys if k != key]
    others += [(URL + "laila/", "הסיפור של הלילה", "נבחר לבד"), (URL, "סיפורים לפני השינה", "כל המאגר"),
               ("/kodesh/parasha/%s/" % key, "דברי תורה לפרשת %s" % p["name"], "להורים")]
    qs = "".join("<li>%s</li>" % esc(s["question"]) for s in stories)
    video = video_block(key, p["name"])
    erka = ('<p class="st-erka"><a class="gold" href="/matana/parasha/?utm_source=sipurim&utm_medium=page&utm_campaign=%s">'
            'להורים: ערכת שולחן שבת בחינם, 10 דברי תורה וחידון לילדים</a></p>' % key) if video else ""
    body = (hero("פרשת %s לילדים – 7 סיפורים, אחד לכל לילה" % p["name"],
                 "פרשת %s (%s) בשבעה סיפורים קצרים להקראה לפני השינה. בחינם, בלי הרשמה ובלי פרסומות." % (p["name"], p["range"]))
            + video
            + '<div class="tool">' + links(items, "st-list st-week") + erka + '</div>'
            + ('<!--demo-->' if video else '')
            + '<section class="k-sec seo-txt"><h2>פרשת %s בקצרה לילדים</h2>%s'
              % (p["name"], "".join("<p>%s</p>" % esc(t) for t in p["intro"]))
            + '<h2>שאלות לילדים על פרשת %s</h2><ul>%s</ul>' % (p["name"], qs)
            + '<h2>עוד לשבוע הזה</h2></section><div class="tool">' + links(others) + '</div>' + faq_html(p["faq"]))
    desc = "פרשת %s לילדים: 7 סיפורים קצרים, אחד לכל לילה ואחד לשולחן שבת, עם שאלה לשיחה ומקורות. בחינם." % p["name"]
    write("parasha/" + key, meta_for("פרשת %s לילדים – 7 סיפורים, אחד לכל לילה" % p["name"], desc,
                                     "פרשת %s לילדים" % p["name"],
                                     [["סיפורים לילדים", URL], ["לפי פרשה", URL + "parasha/"], [p["name"], None]],
                                     p["faq"], tool_js=False, priority="0.7",
                                     extra_foot='<script src="/assets/sipur-video.js" defer></script>' if video else ""), body)


def parasha_index(parashot, pmeta):
    items = [(URL + "parasha/%s/" % k, "פרשת %s לילדים" % pmeta[k]["name"], ", ".join(s["title"] for s in v[:3]) + " ועוד")
             for k, v in parashot.items()]
    faq = [["איך זה עובד?", "לכל פרשה יש שבעה סיפורים: ממוצאי שבת עד חמישי לפני השינה, ובשישי לשולחן שבת."],
           ["אילו פרשות כבר יש?", "כרגע: %s. פרשות ספר שמות מתווספות לפני שמגיעים אליהן." % ", ".join(pmeta[k]["name"] for k in parashot)],
           ["הסיפורים נאמנים למקור?", "כל סיפור מסתיים ברשימת מקורות: פסוקים, רש\"י או מדרש. מה שאינו בפסוק מסומן."],
           ["זה בתשלום?", "לא. בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות."],
           ["לאיזה גיל זה מתאים?", "בעיקר לגיל 3 עד 8. ילדים גדולים יותר יכולים לקרוא לבד או להקריא לאחים הקטנים."],
           ["אפשר להשתמש בגן או בכיתה?", "כן, בחופשיות. הסיפור של שישי מתאים במיוחד לקבלת שבת בגן."]]
    body = (hero("פרשת השבוע לילדים – סיפורי התנ\"ך לכל לילה",
                 "בוחרים פרשה ומקבלים שבעה סיפורים קצרים, אחד לכל ערב בשבוע.")
            + '<div class="tool">' + links(items) + '</div>'
            + '<section class="k-sec seo-txt"><h2>למה סיפור פרשה בכל לילה</h2>'
              '<p>ילד ששומע את הפרשה רק בשולחן השבת פוגש אותה פעם אחת. כשהוא שומע ממנה קטע קטן בכל ערב, הדמויות נעשות מוכרות, '
              'הוא מחכה להמשך, ובשבת הוא כבר יכול לספר בעצמו. זה גם פותר להורים את השאלה מה לספר הלילה.</p>'
              '<p>כל סיפור קצר, כשלוש דקות, בשפה של ילדים ובסוף רגוע. סיפורי התנ"ך כאן מספרים רגעים של אחווה, אמונה, חסד וכבוד '
              'להורים, ומשאירים בחוץ את מה שלא מתאים לפני השינה.</p>'
              '<h2>סיפור לפרשת השבוע לגן</h2><p>גננות ומורות יכולות לבחור את הסיפור של יום שישי ולקרוא אותו בקבלת שבת, ואחריו לשאול את הילדים את השאלה שבסופו.</p>'
              '<h2>איך מדברים עם הילד אחרי הסיפור</h2><p>שואלים שאלה אחת ומקשיבים. לא מתקנים ולא בוחנים. גם תשובה קצרה, או שתיקה, הן בסדר.</p>'
              '<h2>מה יש בכל סיפור</h2><p>כותרת, הסיפור עצמו, חיבור קצר לחיי הילד, שאלה לפני השינה, ורשימת המקורות להורים.</p>'
              '<h2>מבראשית לשמות</h2><p>אחרי ויגש וויחי מגיעים לספר שמות: מרים, התיבה ביאור, משה והצאן. בוחרים את הפרשה ברשימה למעלה.</p>'
              '<h2>איך משתמשים</h2><p>נכנסים לדף <a class="gold" href="/kodesh/sipurim/laila/">הסיפור של הלילה</a>, והוא נבחר לבד '
              'לפי היום והפרשה. מי שרוצה להתכונן מראש, להדפיס לשבת או לספר בגן, בוחר כאן פרשה. אפשר להגדיל אות, להפעיל מצב לילה '
              'ולשלוח סיפור לסבא ולסבתא בווטסאפ.</p>'
              '<p>רוצים סיפורים לפי נושא? יש <a class="gold" href="/kodesh/sipurim/midot/">סיפורים לפי מידה</a>, '
              '<a class="gold" href="/kodesh/chanuka/sipurim/">סיפורי חנוכה</a> ו<a class="gold" href="/kodesh/parasha/">דברי תורה '
              'לפרשה להורים</a>.</p></section>' + faq_html(faq))
    write("parasha", meta_for("פרשת השבוע לילדים – סיפורי התנ\"ך לכל לילה",
                              "פרשת השבוע לילדים: שבעה סיפורים קצרים לכל פרשה, אחד לכל לילה, עם שאלה לשיחה ומקורות. בחינם, בלי הרשמה.",
                              "פרשת השבוע לילדים", [["סיפורים לילדים", URL], ["לפי פרשה", None]], faq,
                              tool_js=False, priority="0.8"), body)


def midot_page(allst):
    faq = [["מהו סיפור עם מוסר השכל?", "סיפור שהילד נהנה ממנו, ובסופו יש משהו קטן לקחת לחיים בלי הטפה."],
           ["איך בוחרים סיפור לפי מצב?", "היה ריב? אחווה וויתור או התגברות על כעס. חשש מהחושך? אמונה וביטחון. יום טוב? הכרת הטוב."],
           ["לאיזה גיל?", "3 עד 8, ואפשר גם לגדולים שאוהבים לשמוע."],
           ["אפשר להקריא בגן?", "כן, בחופשיות."]]
    sections, jump = [], []
    for n, (m, tip) in enumerate(TIPS.items(), 1):
        mine = [s for s in allst if m in s["midot"]]
        if not mine:
            continue
        jump.append('<a class="btn btn-line" href="#m%d">%s</a>' % (n, m))
        sections.append('<section class="k-sec seo-txt" id="m%d"><h2>סיפור על %s לילדים</h2><p>%s</p></section><div class="tool">%s</div>'
                        % (n, m, esc(tip), links([(surl(s), s["title"], "%d דקות" % minutes(s)) for s in mine])))
    body = (hero("סיפורים עם מוסר השכל לילדים", "בוחרים מידה, ומקבלים סיפורים קצרים לפני השינה.")
            + '<div class="tool"><p class="st-jump">%s</p></div>' % "".join(jump) + "".join(sections) + faq_html(faq))
    write("midot", meta_for("סיפורים עם מוסר השכל לילדים – לפי מידה",
                            "סיפורים עם מוסר השכל לילדים: כיבוד הורים, חסד, אמונה, ויתור ועוד. סיפורים קצרים לפני השינה, בחינם.",
                            "סיפורים עם מוסר השכל", [["סיפורים לילדים", URL], ["לפי מידה", None]], faq,
                            tool_js=False, priority="0.7"), body)


def laila_page(golden, pmeta):
    faq = [["איך נבחר הסיפור של הלילה?", "לפי היום בשבוע ופרשת השבוע בלוח הארץ ישראלי. בחנוכה מוצג סיפור הנר של אותו לילה."],
           ["ומה בשבת?", "בשבת לא קוראים מהטלפון. ביום שישי אפשר להדפיס את סיפור שולחן השבת מראש."],
           ["הנתונים של הילד נשמרים אצלכם?", "לא. אין הרשמה. רצף הלילות נשמר רק במכשיר שלכם."],
           ["אפשר להקריא בקול?", "אם יש בטלפון קול בעברית, מופיע כפתור \"להקריא לי\". ועדיף מכול: הקול של אבא או אמא."]]
    body = (hero("סיפור לפני השינה – הסיפור של הלילה", "נפתח לבד על הסיפור של הערב. מעמעמים אור ומקריאים.")
            + '<div class="tool" data-tonight>' + BAR + article(golden, pmeta) + '</div>'
            + '<section class="k-sec seo-txt"><h2>סיפור אחד, כל ערב</h2>'
              '<p>הדבר הקשה בסיפור לפני השינה הוא לא להקריא, אלא לבחור. כאן הבחירה כבר נעשתה: נכנסים, והסיפור של הלילה מחכה. '
              'ממוצאי שבת ועד חמישי הוא ממשיך את פרשת השבוע, ובשישי הוא מתאים לשולחן שבת.</p>'
              '<p>אפשר להוסיף את הדף למסך הבית של הטלפון, וכך הוא נהיה חלק משגרת הערב: מקלחת, פיג\'מה, סיפור, שאלה אחת, קריאת שמע ולילה טוב. '
              'מצב לילה מחמם את הצבעים ומגדיל את האותיות, וטיימר השינה מחשיך את המסך אחרי כמה דקות.</p>'
              '<p><a class="gold" href="/kodesh/sipurim/">כל הסיפורים</a> · <a class="gold" href="/kodesh/sipurim/parasha/">לפי פרשה</a> · '
              '<a class="gold" href="/kodesh/sipurim/midot/">לפי מידה</a> · <a class="gold" href="/kodesh/chanuka/sipurim/">חנוכה</a> · '
              '<a class="gold" href="/kodesh/sipur/">סיפור משלכם</a></p></section>' + faq_html(faq))
    write("laila", meta_for("סיפור לפני השינה – הסיפור של הלילה",
                            "סיפור לפני השינה שנבחר לבד לכל ערב לפי פרשת השבוע: קצר, רגוע, עם שאלה לשיחה ומצב לילה. בחינם, בלי הרשמה.",
                            "הסיפור של הלילה", [["סיפורים לילדים", URL], ["הלילה", None]], faq,
                            tool_js="laila", priority="0.8"), body)


def hub(golden, parashot, pmeta, groups):
    faq = [["אילו סיפורים לילדים לפני השינה יש כאן?", "סיפורים לפי פרשת השבוע, סיפורי חנוכה, סיפורים בהמשכים וסיפורים מקוריים רגועים."],
           ["כמה זמן לוקח סיפור?", "רוב הסיפורים נקראים בשתיים עד ארבע דקות."],
           ["לאיזה גיל מתאימים הסיפורים?", "בעיקר 3 עד 8. השפה פשוטה והמשפטים קצרים."],
           ["צריך להירשם או לשלם?", "לא. בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות."],
           ["יש גם סרטונים?", "כן, בתחתית הדף יש סיפורים בהמשכים כסרטונים קצרים, להורדה ולשליחה בווטסאפ."],
           ["מותר להשתמש בגן ובכיתה?", "כן, בחופשיות."],
           ["איך בוחרים סיפור להיום?", "נכנסים לדף הסיפור של הלילה, והוא נבחר לבד לפי היום ופרשת השבוע. אפשר גם לבחור לפי מידה או לפי פרשה."],
           ["מה עושים כשהילד מבקש את אותו סיפור שוב?", "קוראים אותו שוב. חזרה מוכרת מרגיעה ילדים, ובפעם השנייה אפשר לתת לילד לספר חלק בעצמו."]]
    weeks = [(URL + "parasha/%s/" % k, "פרשת %s לילדים" % pmeta[k]["name"], "7 סיפורים, אחד לכל לילה") for k in parashot]
    more = "".join('<details><summary>%s (%d)</summary>%s</details>' % (
        SERIES[k], len(groups[k]), links([(surl(s), s["title"], " ו".join(s["midot"])) for s in groups[k]]))
        for k in ("chag", "sifria", "mekori"))
    body = (hero("סיפורים לילדים לפני השינה – סיפור לכל לילה לפי פרשת השבוע",
                 "הסיפור של הלילה כבר פתוח כאן. קצר, רגוע, עם שאלה אחת לשיחה. בחינם, בלי הרשמה ובלי פרסומות.")
            + '<div class="tool" data-tonight>' + BAR + article(golden, pmeta) + '</div>'
            + '<div class="tool"><h2>סיפורים לפי פרשת השבוע</h2>' + links(weeks)
            + '<p class="sy-cta"><a class="btn btn-gold" href="%slaila/">הסיפור של הלילה, בדף משלו</a> '
              '<a class="btn btn-line" href="%smidot/">סיפורים לפי מידה</a> <a class="btn btn-line" href="%sshavua/">סיפור להאזנה: פרק לכל יום</a></p>' % (URL, URL, URL)
            + '<h2>עוד סיפורים לפני השינה</h2><div class="st-more-lists">' + more + '</div></div>'
            + '<div class="tool"><h2>סיפורים בהמשכים, בסרטונים</h2><div id="sy-list"></div>'
              '<p class="sy-cta"><a class="btn btn-line" href="/kodesh/chanuka/sipurim/">לחנוכה: סיפור לכל לילה</a> '
              '<a class="btn btn-line" href="/kodesh/sipur/">כותבים סיפור משלכם ומקבלים סרטון</a></p>'
              '<p class="disclaimer">התמונות בסרטונים מוויקישיתוף ברישיון CC0, והמנגינה נוצרה בדפדפן. '
              'יש רעיון לסיפור? <a class="gold" href="/kelim/bakasha/">ספרו לי</a>.</p></div>'
            + '<section class="k-sec seo-txt"><h2>סיפור לפני השינה לילדים, בלי לחפש</h2>'
              '<p>סוף היום, הילדים בפיג\'מה, ומישהו מבקש סיפור. במקום לגלול בין סרטונים ופרסומות, כאן הסיפור של הלילה כבר מחכה '
              'בראש הדף. הוא קצר, כתוב בשפה של ילדים ומסתיים בשקט: משפט אחד על החיים שלהם, שאלה לפני השינה ושורת לילה טוב.</p>'
              '<p>הלב של המאגר הוא פרשת השבוע. לכל פרשה שבעה סיפורים, כך שהילדים הולכים עם יעקב, יוסף והאחים לאורך כל השבוע, '
              'ובשבת כבר מכירים את הסיפור ויכולים לספר אותו בעצמם.</p>'
              '<h2>סיפורים עם מוסר ואמונה</h2>'
              '<p>בכל סיפור יש מידה אחת או שתיים: אמונה, הכרת הטוב, כיבוד הורים, ויתור, אמת, חסד, סבלנות ועוד. בלי הטפה. '
              'הדמות עושה משהו טוב, והילד מוזמן לחשוב איך זה נראה אצלו בבית ובגן.</p>'
              '<h2>סיפורים קצרים לפני השינה: איך עושים מזה הרגל</h2>'
              '<p>קובעים שעה, מעמעמים אור, מקריאים סיפור אחד ושואלים שאלה אחת. לא יותר. ילדים אוהבים לדעת מה בא אחרי מה, '
              'וסיפור קבוע בסוף היום עוזר להם להיפרד ממנו ברוגע. בימים עמוסים אפשר ללחוץ על "להקריא לי", כשיש בטלפון קול בעברית.</p>'
              '</section>' + faq_html(faq))
    meta = meta_for("סיפורים לילדים לפני השינה – סיפור לכל לילה",
                    "סיפורים לילדים לפני השינה: סיפור לכל לילה לפי פרשת השבוע, קצר ורגוע, עם מידה טובה ושאלה לשיחה. בחינם, בלי הרשמה ובלי פרסומות.",
                    "סיפור לכל לילה, לפי פרשת השבוע", [["סיפורים לילדים", None]], faq, tool_js="laila",
                    extra_foot='<script src="/assets/sipur-sifria.js" defer></script><script src="/assets/sipurim.js" defer></script>',
                    priority="0.9")
    write("", meta, body)


def luach(parashot, groups):
    data = {"parasha": {k: [s["slug"] for s in v] for k, v in parashot.items()},
            "chanuka": [s["slug"] for s in sorted(groups["chag"], key=lambda s: s["night"])]}
    (ROOT / "assets" / "sipur-luach.js").write_text(
        "// נוצר ע\"י tools/sipur_pages.py – לא לערוך ביד\nwindow.SIPUR_LUACH=%s;\n"
        % json.dumps(data, separators=(",", ":")), encoding="utf-8", newline="\n")


def parasha_links(parashot, pmeta):
    """קישור מחלק "לילדים" בדף הפרשה לסיפורי אותה פרשה (רק לפרשות שיש להן סיפורים)."""
    for key in parashot:
        path = ROOT / "src" / "pages" / "kodesh" / "parasha" / key / "index.html"
        text = path.read_text(encoding="utf-8")
        if 'data-sipurim' in text:
            continue
        name = pmeta[key]["name"]
        add = ('<p data-sipurim><a class="btn btn-gold" href="%sparasha/%s/">פרשת %s לילדים: סיפור לכל לילה לפני השינה</a></p>'
               % (URL, key, name))
        new, n = re.subn(r'(<h2 id="pr-kids-h">[^<]*</h2>)', lambda m: m.group(1) + add, text, count=1)
        if not n:
            raise SystemExit("לא נמצא חלק הילדים ב-" + str(path))
        path.write_text(new, encoding="utf-8", newline="\n")


def main():
    pmeta, parashot, groups = load()
    allst = [s for g in groups.values() for s in g]
    golden = next(s for s in allst if s["slug"] == GOLDEN)
    for series, pool in groups.items():
        for st in pool:
            story_page(st, parashot[st["parasha"]] if series == "parasha" else pool, pmeta)
    for key, stories in parashot.items():
        parasha_page(key, stories, pmeta, list(parashot))
    parasha_index(parashot, pmeta)
    midot_page(allst)
    laila_page(golden, pmeta)
    hub(golden, parashot, pmeta, groups)
    luach(parashot, groups)
    parasha_links(parashot, pmeta)
    print("✅ %d דפי סיפור, %d דפי פרשה + מרכז, לילה, מידות" % (len(allst), len(parashot)))


if __name__ == "__main__":
    main()
