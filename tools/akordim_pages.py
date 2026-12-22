# -*- coding: utf-8 -*-
"""דפי שירים עם אקורדים: דף לכל שיר שברשות הציבור, תחת /kelim/shir/akordim/<slug>/.

המקור: tools/data/akordim-songs.json. רק שיר שהסטטוס שלו "פעיל" מקבל דף.
שיר פעיל חייב מנגינה כתובה (melody) – הבדיקה tests/akordim-songs.test.js בודקת שהאקורדים יושבים על המנגינה.

הרצה:
  python tools/akordim_pages.py        בונה את דפי השירים הפעילים

המנוע (assets/shir-akordim.js) קורא את ה-pre שבדף: אקורד בסוגריים מרובעים בתוך המילים, כותרת "בית 2" כחלק שיר.
זכויות יוצרים: רק שירים שהמילים והלחן שלהם ברשות הציבור, עם מקור כתוב בשדה rights_source.
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "data" / "akordim-songs.json"
OUT = ROOT / "src" / "pages" / "kelim" / "shir" / "akordim"
SITE = " | הכלים של גילעד רחמים"
ACTIVE = "פעיל"


def esc(s):
    return html.escape(s, quote=True)


def active(songs):
    return [s for s in songs if s.get("status") == ACTIVE]


def faq_ld(faq):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in faq]},
        ensure_ascii=False) + "</script>"


def links(s, songs):
    others = "".join(f' · <a href="/kelim/shir/akordim/{o["slug"]}/">{o.get("emoji", "🎵")} {esc(o["name"])} אקורדים</a>'
                     for o in active(songs) if o["slug"] != s["slug"])
    return ('<nav class="gr-links" aria-label="עוד כלים לנגנים"><a href="/kelim/shir/akordim/">🎸 אקורדים לשירים</a>'
            ' · <a href="/kelim/shir/akordim/milon/">📖 מילון אקורדים</a> · <a href="/kelim/shir/kapo/">🎯 מחשבון קאפו</a>'
            ' · <a href="/kelim/shir/kivun-gitara/">🎵 כיוון גיטרה</a>' + others + '</nav>')


def req_block(name):
    """5.12.2026 (Gilad): a visitor who did not find a song or chord asks on WhatsApp; a gift on the way."""
    import urllib.parse
    msg = "שלום גילעד רחמים, הגעתי מדף " + name + " אקורדים באתר הכלים. אשמח לאקורדים לשיר: "
    href = "https://wa.me/972584049049?text=" + urllib.parse.quote(msg)
    nl = chr(10)
    return nl.join([
        '<div class="tool ak-req" id="bakasha">',
        '  <p class="ak-req-h">🎸 לא מצאתם את השיר או את האקורד? כתבו לי</p>',
        '  <p>שלחו לי בווטסאפ את שם השיר (או האקורד שמסתבך לכם), ואכין לכם אקורדים בגרסה קלה, בחינם. '
        'ועל הדרך מתנה ממני: ערכת שולחן שבת לפרשת השבוע, מוכנה להדפסה.</p>',
        f'  <a class="btn ak-req-btn" href="{href}" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לבקש שיר או אקורד בווטסאפ</a>',
        '  <p class="ak-req-note">מיזם חסד, בלי כוונת רווח. בלי הרשמה ובלי פרסומות.</p>',
        '</div>'])


def page(s, songs):
    p = s["page"]
    title = p["title"]
    assert title.startswith(s["name"] + " אקורדים") and len(title) <= 65, title
    assert p["h1"].startswith(s["name"] + " אקורדים"), p["h1"]
    assert p["description"].startswith(s["name"] + " אקורדים") and 110 <= len(p["description"]) <= 160, len(p["description"])
    meta = {
        "site": "kelim", "nav": "tchumim", "tool": "shir_akordim",
        "title": title + SITE, "description": p["description"], "og_title": p["og_title"], "priority": "0.7",
        "crumbs": [["השיר שלי", "/kelim/shir/"], ["אקורדים לשירים", "/kelim/shir/akordim/"], [s["name"] + " אקורדים", None]],
        "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/shir-akordim.css">' + faq_ld(p["faq"]),
        "foot": '<script src="/assets/shir-akordim.js" defer></script>',
    }
    secs = "\n".join(
        f'<section class="k-sec seo-txt" aria-labelledby="{i}">\n<h2 id="{i}">{t}</h2>\n{b}\n</section>' for i, t, b in p["sections"])
    faq = "\n".join(f"  <details><summary>{q}</summary><p>{a}</p></details>" for q, a in p["faq"])
    body = f"""<header class="k-hero">
  <h1>{esc(p["h1"])}</h1>
  <p class="sub">{p["sub"]}</p>
</header>

<div class="tool ak-tool" id="ak" data-akordim data-id="{s["slug"]}" data-title="{esc(s["name"])}">
<pre class="ak-src" dir="rtl">{esc(s["lyrics"])}</pre>
<p class="ak-src-note">{p["note"]}</p>
</div>

<div class="tool">
  {links(s, songs)}
  <div class="share-row"><a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="{esc(p["share"])}" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח את השיר לחבר</a></div>
</div>

{req_block(s["name"])}

<!--seo-txt-->
{secs}
<section class="k-sec seo-txt" id="mekor" aria-labelledby="mekor-h">
<h2 id="mekor-h">מקור וזכויות</h2>
{p["rights"]}
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">שאלות ותשובות</h2>
{faq}
</section>
<!--/seo-txt-->"""
    out = OUT / s["slug"] / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    txt = "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=2) + " -->\n" + body.strip() + "\n"
    out.write_text(txt.replace("\r\n", "\n").replace("\n", "\r\n"), encoding="utf-8", newline="")
    return "/kelim/shir/akordim/" + s["slug"] + "/"


def main():
    songs = json.loads(DATA.read_text(encoding="utf-8"))["songs"]
    for s in songs:
        if s.get("status") != ACTIVE:
            assert not (OUT / s["slug"]).exists(), "דף לשיר שלא פעיל: " + s["slug"]
            continue
        assert s.get("melody") and s.get("rights_source") and s.get("lyrics_source"), s["slug"]
        print("OK", page(s, songs))


if __name__ == "__main__":
    main()
