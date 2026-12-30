# -*- coding: utf-8 -*-
"""כותב את דף הנחיתה ודף התודה של /matana/parasha/ מתוך קובץ התוכן של השבוע.
הרצה: python -I -X utf8 tools/parasha_erka/make_pages.py tools/parasha_erka/miketz_5787.json"""
import json, sys, html, pathlib, urllib.parse as U, subprocess, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools")); import media  # noqa: E402
d = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
e = lambda s: html.escape(s, quote=False)
PDF = f"/assets/erka/{d['slug']}.pdf"
SCRIPT = "https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec"
JS = '<script src="/assets/matana.js?v=2612" defer></script>'
KURS_JS = '<script src="/assets/kurs.js" defer></script>'  # הצעת קורס Claude (30.12.2026): src/partials/kurs-*-parasha.html

CSS = """<style>
.mt h1{font-size:1.8rem;text-wrap:balance}.mt h1 .free{display:inline-block;background:#ffc400;color:#001a5c;border-radius:10px;padding:0 10px;font-size:2.1rem;transform:rotate(-2deg)}
.mt-green{background:#08672f}
.pr-card{background:#fff;color:#0b1330;border:2px solid #4a5a82;border-radius:18px;padding:14px 16px;margin:.7rem 0;box-shadow:0 8px 22px rgba(0,26,92,.14)}
.pr-card h2{color:#001a5c;font-weight:900;font-size:1.15rem;line-height:1.3;margin:.1rem 0 .5rem}.pr-card p{margin:.4rem 0}
.pr-card blockquote{margin:.3rem 0;padding:6px 12px;border-inline-start:5px solid #ffc400;background:#fff6d6;border-radius:8px;font-weight:700}
.pr-card ol,.pr-card ul{margin:.3rem 0;padding-inline-start:1.3rem}.pr-card li{margin:.25rem 0}.pr-card summary{cursor:pointer;font-weight:700;min-height:44px;display:list-item;padding-top:8px}
.pr-card a{color:#0847c4;font-weight:700}.pr-card a.mt-btn{margin:.5rem 0}.pr-card a.mt-gold{color:#001a5c}.pr-card a.mt-green{color:#fff}.pr-card a.pr-line{color:#0847c4;border:3px solid #0847c4}
.pr-pay{display:grid;gap:4px;margin:.6rem 0}.pr-num{text-align:center;font-size:1.7rem;font-weight:800;direction:ltr}
.pr-copy{width:100%;background:#001a5c;color:#fff}
.pr-shot{display:block;margin:.2rem auto .7rem;width:100%;max-width:21rem;height:150px;object-fit:cover;object-position:top;border-radius:14px;border:3px solid #ffc400;box-shadow:0 12px 28px rgba(0,26,92,.3);transform:rotate(-1.5deg);background:#fff}
.pr-share{border-color:#25D366}
.pr-hkbig{background:#001a5c;color:#fff;border:4px solid #ffc400}.pr-card.pr-hkbig h2{color:#ffc400;font-size:1.5rem;text-align:center}
.pr-hkprev{background:#fffaf0;color:#001a5c;border:3px double #c9a227;border-radius:10px;padding:10px;text-align:center}.pr-hkprev b{font-size:1.25rem}
.pr-hkform{display:grid;gap:9px}.pr-hkform label{display:grid;gap:3px;font-weight:700}
.pr-hkform input,.pr-hkform select{width:100%;min-height:48px;border-radius:10px;border:2px solid #8fa3d9;background:#fff;color:#0b1330;padding:0 12px;font-size:1rem}
.pr-micro{font-size:.9rem;text-align:center}.pr-ok{font-weight:800;font-size:1.1rem}.pr-hkbig a.pr-line{background:#fff}.pr-hkbig .pr-copy{background:#ffc400;color:#001a5c}
.pr-gifts{font-size:1.25rem;font-weight:900;margin:1.2rem 0 .3rem}
.pr-quote{border:4px solid #ffc400;background:#001a5c;color:#fff;text-align:center}.pr-quote blockquote{border:0;background:#fff6d6;color:#0b1330;font-size:1.15rem;line-height:1.5;margin:0;padding:12px}.pr-quote mark{background:#ffc400;color:#001a5c;font-weight:900}.pr-quote p{color:#ffc400;font-weight:700;margin:.5rem 0 0}
.pr-by{text-align:center;font-weight:700;margin:.6rem 0 .2rem}.pr-ded{border:2px solid #c9a227;background:#fffaf0}
</style>"""


def page(path, meta, body):
    out = ROOT / "src" / "pages" / path / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("<!--meta " + json.dumps(meta, ensure_ascii=False) + " -->\n" + body.strip() + "\n", encoding="utf-8", newline="\n")


def wa(t):
    return "https://wa.me/972584049049?text=" + U.quote(t)


def mekarev(name):
    """המשפט המקרב של השבוע מתוך PARASHA_KITS בסקריפט הלידים (מקור אחד למייל ולדף). אין שורה = אין משפט."""
    import re
    gs = (ROOT / "tools" / "leads-apps-script.gs").read_text(encoding="utf-8")
    m = re.search(r"name: '" + re.escape(name) + r"'[^}]*?mekarev: '([^']+)'", gs)
    return m.group(1) if m else ""


HORUT = "/kelim/horut/hadrachat-horim/?utm_source=parasha&utm_medium={}&utm_campaign=horut"
SHARE = "https://hakelim.com/matana/parasha/?utm_source=share&utm_medium=whatsapp&utm_campaign=parasha-toda"


it = d["items"][0]
quiz = "".join(f"<li><b>{e(l['level'])} ({e(l['ages'])}):</b> {e(l['qs'][0][0])}</li>" for l in d["quiz"])
titles = "".join(f"<li>{e(x['title'])}</li>" for x in d["items"])
nq = sum(len(l["qs"]) for l in d["quiz"])
body_txt = "".join(f"<p>{e(p)}</p>" for p in it["body"])
# כותרת לפי המודעה (utm_content). תאריך השבת בשורת המשנה: שדה "shabbat" בקובץ התוכן, למשל "12.12"
when = f" ({d['shabbat']})" if d.get("shabbat") else ""
lead = "לשבת חנוכה, " if d.get("chanuka") else "ל"
data_h = html.escape(json.dumps({"a": "שוב כולם בטלפון בשולחן שבת? ערכה שמחזירה את השיחה", "b": "שבת חנוכה: מה מספרים לילדים סביב השולחן?" if d.get("chanuka") else "מה מספרים לילדים סביב שולחן השבת?", "c": "10 דברי תורה של דקה, מוכנים לשולחן שבת", "d": "שולחן השבת שלכם מוכן במייל, כל יום חמישי"}, ensure_ascii=False))

# הקדשת השבוע בראש הדף, בנפרד ממדור ההקדשה לעילוי נשמת שבהמשך
ded = (d.get("dedication") or "").strip()
ded_html = f'<p class="pr-card pr-ded pr-by">{e(" · ".join(x.strip() for x in ded.split(";")))}</p>' if ded else ""

def kit_date():
    """תאריך השבת של הערכה שבדף, לפי שם ה-PDF ב-PARASHA_KITS. נשלח בטופס, כדי שהנרשם יקבל את מה שראה."""
    import re
    gs = (ROOT / "tools" / "leads-apps-script.gs").read_text(encoding="utf-8")
    m = re.search(r"date: '(\d{4}-\d\d-\d\d)'[^}]*?/" + re.escape(d["slug"]) + r"\.pdf'", gs)
    if not m:
        sys.exit(f"אין שורה ב-PARASHA_KITS ל-{d['slug']}.pdf – להוסיף לפני בניית הדף")
    return m.group(1)


landing = f"""
{ded_html}
<div class="mt-hero">
<span class="mt-pill">🕯️ פרשת {e(d['parasha'])}{' · שבת חנוכה' if d.get('chanuka') else ''} · מיזם חסד</span>
<h1 data-h="{data_h}"><span class="free">בחינם!</span> שולחן שבת מוכן: 10 דברי תורה + חידון לילדים</h1>
<p class="mt-sub">ערכה להדפסה {lead}פרשת {e(d['parasha'])}{when}: דברי תורה של דקה, חידון בשלוש רמות גיל ושאלה שפותחת שיחה.</p>
</div>
<form class="mt-form" id="form" action="{SCRIPT}" method="POST" data-next="/matana/parasha/toda/" novalidate>
<input type="hidden" name="מקור" value="מתנה: parasha">
<input type="hidden" name="ערכה" value="{kit_date()}">
<input type="hidden" name="_page" value="">
<input type="hidden" name="utm_source" value=""><input type="hidden" name="utm_medium" value=""><input type="hidden" name="utm_campaign" value=""><input type="hidden" name="utm_content" value="">
<div class="mt-hp" aria-hidden="true"><label>אל תמלאו שדה זה <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
<input type="email" name="email" autocomplete="email" placeholder="מייל (לכאן תגיע הערכה)" aria-label="מייל" dir="ltr" style="text-align:right" required>
<input type="text" name="שם" autocomplete="given-name" placeholder="שם פרטי (לא חובה)" aria-label="שם פרטי, לא חובה">
<details class="mt-tel"><summary>להוסיף טלפון לווטסאפ (לא חובה)</summary><input type="tel" name="טלפון" autocomplete="tel" inputmode="tel" placeholder="טלפון (לא חובה)" aria-label="טלפון, לא חובה"></details>
<p class="mt-err" role="alert"></p>
<label class="chk"><input type="checkbox" name="מאשר/ת קבלת עדכונים" value="כן" data-must="כדי לקבל את המתנה צריך לסמן את תיבת האישור"><span>אני מאשר/ת לקבל במייל את המתנה וגם עדכונים והצעות (כולל פרסומות). אפשר להסיר בכל רגע.</span></label>
<button class="mt-btn" type="submit">שלחו לי את הערכה בחינם</button>
<p class="mt-micro">מגיעה למייל תוך דקות, ומיד אחרי ההרשמה מחכות עוד מתנות לילדים. בלי תשלום ובלי כרטיס אשראי.</p>
</form>
<img class="pr-shot" src="/assets/erka/{d['slug']}-preview.webp" width="720" height="631" alt="העמוד הראשון של ערכת שולחן שבת לפרשת {e(d['parasha'])}: דברי תורה של דקה עם פסוק, מסר ושאלה" fetchpriority="high" decoding="async">
<p class="pr-by">מיזם הכלים של גילעד רחמים · מיזם חסד, בלי כוונת רווח</p>
<section class="pr-card pr-quote" aria-label="המלצה על הערכה">
<blockquote>“אני רוצה לציין שקיבלתי לפני שבוע את הדפים של הפרשה <mark>וכל המשפחה נהנת מאד</mark>, היו  חידושים מענינים.<br>יישר כוח ותודה”</blockquote>
<p>מתוך הודעה שקיבלנו</p>
</section>
<!--include:kurs-mini-parasha-->

<section class="pr-card" aria-labelledby="in-h">
<h2 id="in-h">מה יש בערכה לפרשת {e(d['parasha'])}?</h2>
<ul><li><b>10 דברי תורה של דקה</b>, כל אחד עם פסוק, רעיון למעשה ושאלה לשולחן</li><li><b>חידון לילדים</b>: {nq} שאלות ותשובות, בשלוש רמות גיל</li><li><b>שאלה לדיון</b>: {e(d['discussion']['title'].split(':', 1)[-1].strip())}</li><li><b>6 עמודים מעוצבים להדפסה</b>, בצבע או בשחור-לבן</li><li><b>ובונוס להורים:</b> משפט אחד מקרב לשולחן השבת + קורס הדרכת הורים בחינם</li></ul>
<details><summary>לכל עשרת הנושאים</summary><ol>{titles}</ol></details>
</section>

<section class="pr-card" aria-labelledby="ex-h">
<h2 id="ex-h">טעימה: {e(it['title'])}</h2>
<blockquote>“{e(it['verse'][1])}” <small>({e(it['verse_label'])})</small></blockquote>
{body_txt}
<p><b>למעשה:</b> {e(it['lesson'])}</p>
<p><b>לשולחן:</b> {e(it['ask'])}</p>
</section>

<section class="pr-card" aria-labelledby="qz-h">
<h2 id="qz-h">טעימה מהחידון לילדים</h2>
<ul>{quiz}</ul>
<p>התשובות מחכות בערכה.</p>
<a class="mt-btn mt-gold" href="#form">שלחו לי את הערכה בחינם</a>
</section>

<section class="pr-card pr-ded" aria-labelledby="ded-h">
<h2 id="ded-h">🕯️ ערכה לעילוי נשמת יקיריכם</h2>
<p>בראש כל ערכה יש מסגרת הקדשה: לעילוי נשמת, לרפואה או להצלחה. מי שרוצה מקדיש שבוע בכל סכום, והשם מופיע בערכה שמגיעה לכל המשפחות. זו בחירה בלבד, והערכה בחינם לכולם.</p>
</section>

<section class="pr-card" aria-labelledby="faq-h">
<h2 id="faq-h">שאלות ותשובות</h2>
<details><summary>כמה זה עולה?</summary><p>הערכה בחינם. מי שרוצה יכול להקדיש את דברי התורה של השבוע בכל סכום, וזו בחירה בלבד.</p></details>
<details><summary>איך מקבלים אותה?</summary><p>במייל, כקובץ PDF. מדפיסים בבית לפני שבת.</p></details>
<details><summary>מה מגיע בשבועות הבאים?</summary><p>ביום חמישי נשלחת למייל הערכה לפרשת אותו שבוע. אפשר להסיר את עצמכם בכל מייל.</p></details>
<details><summary>לאילו גילים זה מתאים?</summary><p>החידון מחולק לקטנים (3 עד 6), לבינוניים (7 עד 10) ולגדולים (11 ומעלה). את דברי התורה קוראים לכל המשפחה.</p></details>
</section>

<section class="pr-card" aria-labelledby="hr-h">
<h2 id="hr-h">🎁 גם להורים: קורס הדרכת הורים בחינם</h2>
<p>מה אומרים כשהילד לא מקשיב או לא מסכים – משפטים מוכנים ומחולל שיחה. בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות.</p>
<a class="mt-btn pr-line" data-ev="horut_landing" href="{HORUT.format('landing')}">לקורס החינמי</a>
</section>
<p class="mt-trust">מיזם הכלים של גילעד רחמים · מיזם חסד, בחינם, בלי פרסומות ובלי כוונת רווח</p>
<p class="mt-micro">הפרטים מגיעים לגילעד רחמים אביעד כדי לשלוח לכם את הערכה. אין חובה למסור. אפשר לבקש לעיין, לתקן או למחוק. <a href="/kelim/pratiut/">פרטיות</a></p>
<p class="mt-priv">הפרטים נשמרים אצלי בלבד ולא מועברים לאף אחד. <a href="/kelim/pratiut/">פרטיות</a>.</p>
<div class="mt-dock"><a class="mt-btn mt-gold" href="#form">לקבל את הערכה בחינם</a></div>
"""

AHAVA = "שלום גילעד רחמים, קיבלתי את ערכת שולחן השבת ורציתי להגיד… "
SHARE_TXT = f"🕯️ שולחן שבת מוכן לפרשת {d['parasha']}, בחינם: 10 דברי תורה של דקה + חידון לילדים. נרשמים בחצי דקה ומקבלים למייל: {SHARE}"
mk = mekarev(d["parasha"])
mk_html = f"<p><b>המשפט המקרב של השבוע:</b></p><blockquote>“{e(mk)}”</blockquote>" if mk else ""
def sipurim(name):
    """כרטיס "7 סיפורים לילדים" בדף התודה – רק כשיש לפרשה סיפורים וסרטון."""
    meta = json.loads((ROOT / "data" / "sipurim" / "parasha-meta.json").read_text(encoding="utf-8"))
    key = next((k for k, v in meta.items() if v["name"] == name), "")
    if key and (ROOT / "src" / "pages" / "kodesh" / "sipurim" / "parasha" / key / "index.html").exists() and not media.exists(f"/assets/sipurim/sipur-{key}-hakelim.mp4"):
        return f"""
<section class="pr-card" aria-labelledby="sp-h">
<h2 id="sp-h">🖍️ לילדים: סיפורי פרשת {e(name)} + דפי צביעה</h2>
<p>סיפור קצר לכל לילה, עם שאלה לשיחה ודף צביעה להדפסה. בחינם, בלי הרשמה.</p>
<a class="mt-btn mt-gold" data-ev="sipurim_toda" href="/kodesh/sipurim/parasha/{key}/?utm_source=toda&utm_medium=page&utm_campaign={key}">לסיפורים ולדפי הצביעה</a>
</section>
"""
    if not (key and media.exists(f"/assets/sipurim/sipur-{key}-hakelim.mp4")):
        return """
<section class="pr-card" aria-labelledby="sp-h">
<h2 id="sp-h">📖 ולילדים לפני השינה</h2>
<p>סיפור קצר לכל לילה לפי פרשת השבוע, עם שאלה לשיחה. בחינם.</p>
<a class="mt-btn mt-green" data-ev="sipurim_toda" href="/kodesh/sipurim/laila/?utm_source=parasha&utm_medium=toda&utm_campaign=sipurim">לסיפור של הלילה</a>
</section>
"""
    return f"""
<section class="pr-card" aria-labelledby="sp-h">
<h2 id="sp-h">🕯️ וגם לילדים: 7 סיפורים על פרשת {e(name)} + סרטון מצויר</h2>
<p>סיפור קצר לכל לילה, וסרטון שאפשר לשלוח לחברים. בחינם, בלי הרשמה ובלי פרסומות.</p>
<a class="mt-btn mt-gold" data-ev="sipurim_toda" href="/kodesh/sipurim/parasha/{key}/?utm_source=toda&utm_medium=page&utm_campaign={key}">לסיפורים ולסרטון</a>
</section>
"""


sp_html = sipurim(d["parasha"])


def weeks():
    import re, datetime as dt
    gs = (ROOT / "tools" / "leads-apps-script.gs").read_text(encoding="utf-8")
    names = dict(re.findall(r"date: '(\d{4}-\d\d-\d\d)', name: '([^']+)'", gs))
    first = next((k for k, v in names.items() if v == d["parasha"]), "")
    if not first:
        return f"<option>פרשת {e(d['parasha'])}</option><option>שבוע אחר</option>"
    out = []
    for i in range(3):
        day = dt.date.fromisoformat(first) + dt.timedelta(days=7 * i)
        name = names.get(day.isoformat())
        label = (f"פרשת {name} · " if name else "שבת ") + f"{day.day}.{day.month}.{day.year}"
        out.append(f"<option>{e(label)}</option>")
    return "".join(out) + "<option>שבוע אחר</option>"
thanks = f"""
<p class="mt-ok" aria-hidden="true">🕯️</p>
<h1 class="mt-center">הערכה בדרך למייל שלכם</h1>
<p class="mt-center">אפשר להוריד אותה כבר עכשיו. המייל לא הגיע? כדאי להסתכל בספאם ובלשונית "קידומי מכירות".</p>
<a class="mt-btn mt-gold" data-ev="download" href="{PDF}" target="_blank" rel="noopener">להוריד את הערכה לפרשת {e(d['parasha'])} (PDF)</a>
<!--include:kurs-toda-parasha-->
<section class="pr-card" aria-labelledby="bn-h" style="background:#ffc400;border:5px solid #08672f;text-align:center">
<p style="margin:0;font-size:2.6rem;line-height:1">🎁</p>
<h2 id="bn-h" style="font-size:1.75rem;margin:.2rem 0">מתנה קטנה לשולחן השבת שלכם</h2>
<p style="font-weight:700;color:#001a5c">20 שאלות שפותחות שיחה ומחברות את כל המשפחה, ישר לווטסאפ</p>
<a class="mt-btn mt-green" data-wa="bonus" style="font-size:1.3rem" href="{wa('שלום גילעד רחמים, נרשמתי לערכת שולחן השבת. אשמח לקבל את 20 השאלות לשולחן שבת 🎁')}" rel="noopener">שלחו לי את השאלות בווטסאפ</a>
</section>
<section class="pr-card" aria-labelledby="in-box">
<h2 id="in-box">📬 שהמייל יגיע תמיד לתיבה</h2>
<p>קיבלתם את המייל? לוחצים, שולחים, וזהו. תשובה מכם עוזרת לו להגיע לתיבה גם בפעם הבאה.</p>
<a class="mt-btn mt-gold" data-ev="kibalti" href="mailto:gilad@hakelim.com?subject=%D7%A7%D7%99%D7%91%D7%9C%D7%AA%D7%99%20%D7%90%D7%AA%20%D7%94%D7%A2%D7%A8%D7%9B%D7%94&amp;body=%D7%A7%D7%99%D7%91%D7%9C%D7%AA%D7%99%2C%20%D7%AA%D7%95%D7%93%D7%94%21">✉️ שלחו לי "קיבלתי"</a>
<ol><li>חפשו במייל את המילה <b dir="ltr">hakelim</b>.</li><li>הגיע לספאם או ל"קידומי מכירות"? גררו אותו לתיבה הראשית.</li><li>שמרו באנשי הקשר את <b dir="ltr">gilad@mail.hakelim.com</b></li></ol>
<a class="mt-btn mt-green" data-wa="lokibalti" href="{wa('שלום גילעד רחמים, לא קיבלתי את ערכת שולחן השבת. אפשר לשלוח לי בווטסאפ? המייל שלי: ')}" rel="noopener">לא קיבלתי? שלחו לי בווטסאפ</a>
</section>

<section class="pr-card pr-hkbig" aria-labelledby="hk-h">
<h2 id="hk-h">🕯️ ליל שבת, המשפחה סביב השולחן</h2>
<p>פותחים את הערכה, ובראשה השם שיקר לכם: לעילוי נשמת, לרפואה או להצלחה. והלימוד, בכל בית שקיבל אותה, מוקדש לשם הזה.</p>
<p><b>רוצים להקדיש גם אתם? הצטרפו כשותפים במיזם, בכל סכום שמתאים לכם.</b></p>
<p class="pr-hkprev" aria-live="polite">דברי התורה השבוע מוקדשים<br><b id="hk-prev">לעילוי נשמת …</b></p>
<form id="hk-form" class="pr-hkform" action="{SCRIPT}" method="POST">
<div class="mt-hp" aria-hidden="true"><label>אל תמלאו שדה זה <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
<label>סוג ההקדשה<select name="hkind"><option>לעילוי נשמת</option><option>לרפואת</option><option>להצלחת</option></select></label>
<label>השם כמו שיופיע<input name="who" type="text" maxlength="60" required placeholder="פלוני בן פלוני"></label>
<label>איזה עלון?<select name="week">{weeks()}</select></label>
<label>השם שלכם<input name="name" type="text" maxlength="60" required autocomplete="name"></label>
<label>טלפון, לאישור הנוסח<input name="phone" type="tel" inputmode="tel" required autocomplete="tel"></label>
<button class="mt-btn mt-gold" type="submit">הקדישו את השבת הקרובה</button>
<p class="pr-micro">בכל סכום, למשל 18 ₪ או 36 ₪. הערכה נשארת בחינם לכולם. מיזם חסד, בלי כוונת רווח.</p>
</form>
<div id="hk-pay" hidden tabindex="-1">
<p class="pr-ok">✓ קיבלתי את ההקדשה. נשאר להעביר את התמיכה, ואחזור אליכם לאשר את הנוסח.</p>
<p>בביט או בפייבוקס, למספר:</p>
<p class="pr-num">058-404-9049</p>
<div class="pr-pay"><button class="mt-btn pr-copy" type="button" data-copy="0584049049">להעתיק את המספר</button>
<a class="mt-btn pr-line" data-ev="donate_paypal" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener">באשראי או ב-PayPal</a></div>
</div>
</section>

<section class="pr-card pr-share" aria-labelledby="sh-h">
<h2 id="sh-h">🤝 עוד משפחה אחת לשולחן?</h2>
<p>שלחו את הערכה לאח, לשכנה או לקבוצת ההורים. לחיצה אחת, וההודעה כבר כתובה.</p>
<a class="mt-btn mt-green" data-ev="share_wa" href="https://wa.me/?text={U.quote(SHARE_TXT)}" rel="noopener">לשלוח בווטסאפ לחברים</a>
</section>

<h2 class="mt-center pr-gifts">🎁 ועוד מתנות בשבילכם, מיד ובלי הרשמה</h2>
{sp_html}
<section class="pr-card" aria-labelledby="zm-h">
<h2 id="zm-h">⏰ זמני השבת לעיר שלכם</h2>
<p>הדלקת נרות והבדלה, לפי היישוב שלכם.</p>
<a class="mt-btn pr-line" data-ev="shabat_toda" href="/kodesh/shabat/?utm_source=parasha&utm_medium=toda&utm_campaign=shabat">לזמני השבת</a>
</section>
<section class="pr-card" aria-labelledby="hr-h">
<h2 id="hr-h">👨‍👩‍👧 להורים: קורס הדרכת הורים בחינם</h2>
<p>מה אומרים כשהילד לא מקשיב או לא מסכים – משפטים מוכנים, בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות.</p>
{mk_html}
<a class="mt-btn pr-line" data-ev="horut_toda" href="{HORUT.format('toda')}">לקורס החינמי</a>
</section>

<section class="pr-card" aria-labelledby="fg-h">
<h2 id="fg-h">כתבו לי מילה טובה 💛</h2>
<p>איך היה בשולחן, איזו שאלה תפסה את הילדים, או סתם שלום.</p>
<a class="mt-btn pr-line" data-wa="ahava" href="{wa(AHAVA)}" rel="noopener">לכתוב לגילעד רחמים בווטסאפ</a>
</section>

<section class="pr-card" aria-labelledby="sv-h">
<h2 id="sv-h">שמרו אותי באנשי הקשר</h2>
<p>ככה תראו את הסטטוסים שלי: כלים חדשים בחינם.</p>
<a class="mt-btn pr-line" data-save="parasha" href="/assets/gilad-kelim.vcf">📇 לשמור את המספר שלי</a>
</section>
<p class="mt-trust">מיזם הכלים של גילעד רחמים · מיזם חסד, בלי כוונת רווח</p>
<p class="mt-priv"><a href="/kelim/pratiut/">פרטיות</a></p>
"""

# תמונת השיתוף נבנית יחד עם הדף, מאותו קובץ (16.12.2026: נשארה "מקץ" בשבוע ויגש)
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, "-X", "utf8", str(pathlib.Path(__file__).with_name("make_ads.py")),
                    sys.argv[1], tmp, "--og-only"], check=True)

common = {"noindex": True, "bare": True, "no_cta": True, "og_image": "og/matana-parasha.jpg?v=1"}
# תמונת התצוגה של מקטע ההרשמה בדף הבית מתעדכנת יחד עם דף הנחיתה
import shutil
shutil.copyfile(ROOT / "assets" / "erka" / f"{d['slug']}-preview.webp", ROOT / "assets" / "erka" / "latest-preview.webp")

# דף הנחיתה פתוח לגוגל (30.12.2026): כותרת ותיאור קבועים לפי נפחי חיפוש, בלי שם פרשה; og:title כמו קודם (המודעות)
page("matana/parasha", {"title": "חידון לפרשת השבוע לשולחן שבת: קבלו בחינם",
     "og_title": "בחינם! שולחן שבת מוכן: 10 דברי תורה + חידון לילדים",
     "description": "השאירו מייל וקבלו חידון לילדים ו-10 דברי תורה לשולחן שבת, להדפסה.",
     "bare": True, "no_cta": True, "no_chesed": True, "own_cta": True, "og_image": common["og_image"],
     "head": '<link rel="canonical" href="https://hakelim.com/matana/parasha/">' + CSS, "foot": JS + KURS_JS}, landing)
page("matana/parasha/toda", {"title": "תודה! הערכה בדרך אליכם", "description": "להורדת ערכת שולחן השבת ולהקדשת דברי התורה של השבוע.",
     **common, "head": CSS, "foot": JS + '<script src="/assets/matana-parasha.js?v=2512" defer></script>' + KURS_JS}, thanks)
print("ok", len(landing.split()), "words")
