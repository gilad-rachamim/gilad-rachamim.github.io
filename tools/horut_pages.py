# -*- coding: utf-8 -*-
"""מחולל דפי הקורס 'תקשורת מקרבת' (/kelim/horut/).
התוכן של כל דף נמצא ב-tools/data/horut/<slug>.py (מילון P). מריצים:
    python -X utf8 tools/horut_pages.py
וזה כותב את src/pages/kelim/horut/**/index.html. עורכים את התוכן שם, לא בדף הבנוי."""
import json, os, runpy, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'tools', 'data', 'horut')
ORDER = ['index', 'hadrachat-horim', 'chanoch-lanaar', 'sinun-telefon', 'chug', 'zugiut', 'haalaa']
# חלק ב' – "השפעה באהבה" (שיעורים 8–15). כל דף כאן מגדיר num (מספר השיעור) ו-kli (הכלי ב-assets/hashpaa.js).
# דף שעוד לא נכתב פשוט לא מופיע ברשימה – אין קישורים מתים.
ORDER_B = [s for s in ['omanut-hasheela', 'visut-regshi', 'safat-guf', 'lo-rotze', 'gil-hahitbagrut', 'tikun-ahrei-riv', 'misgur-mechadash', 'masa-umatan'] if os.path.exists(os.path.join(DATA, s + '.py'))]

def url(slug):
    return '/kelim/horut/' if slug == 'index' else '/kelim/horut/%s/' % slug

def lessons_nav(pages, cur):
    out = ['<section class="k-sec" aria-labelledby="ls-h"><h2 id="ls-h">שיעורי הקורס – בחינם, בלי הרשמה</h2>']
    parts = [('חלק א׳: תקשורת מקרבת', [(i + 1, s) for i, s in enumerate(ORDER)])]
    if ORDER_B:
        parts.append(('חלק ב׳: השפעה באהבה – להוביל בשאלות, לחנך בלי כפייה', sorted((pages[s]['num'], s) for s in ORDER_B)))
    for title, items in parts:
        if len(parts) > 1:
            out.append('<h3 class="hr-part">%s</h3>' % html.escape(title))
        out.append('<nav class="hr-lessons" aria-label="%s">' % html.escape(title))
        for n, s in items:
            p = pages[s]
            cur_attr = ' aria-current="page"' if s == cur else ''
            out.append('<a href="%s"%s><b>שיעור %d: %s</b><span>%s</span></a>' % (url(s), cur_attr, n, html.escape(p['lesson']), html.escape(p['lesson_sub'])))
        out.append('</nav>')
    out.append('</section>')
    return '\n'.join(out)

def page(pages, slug):
    p = pages[slug]
    kli = p.get('kli')
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]}
    crumbs = [["תקשורת מקרבת", None]] if slug == 'index' else [["תקשורת מקרבת", "/kelim/horut/"], [p['crumb'], None]]
    meta = {
        "site": "kelim", "nav": "tchumim", "tool": "horut" if slug == 'index' else "horut_" + slug.replace('-', '_'),
        "title": p['title'], "description": p['desc'], "og_title": p['og'], "priority": "0.8",
        "crumbs": crumbs,
        "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/horut.css">%s<script type="application/ld+json">%s</script>' % ('<link rel="stylesheet" href="/assets/hashpaa.css">' if kli else '', json.dumps(faq_ld, ensure_ascii=False)),
        "foot": '<script src="/assets/hashpaa.js" defer></script>' if kli else '<script src="/assets/horut.js" defer></script>',
    }
    faq_html = '\n'.join('  <details><summary>%s</summary><p>%s</p></details>' % (html.escape(q), html.escape(a)) for q, a in p['faq'])
    share = p.get('share', 'קורס חינמי בתקשורת מקרבת: משפטים שילדים ואנשים שומעים, ומחולל שיחה ב-5 שלבים. בלי הרשמה ובלי פרסומות:')
    body = '''<!--meta %s -->
<header class="k-hero">
  <h1>%s</h1>
  <p class="sub">%s</p>
</header>

<section class="k-sec hr-print" aria-label="%s">
  %s
  <div class="share-row no-print"><a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="%s" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח לחבר/ה</a></div>
</section>

<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
%s
</section>
%s
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">שאלות ותשובות</h2>
%s
</section>
<!--/seo-txt-->
<section class="k-sec" aria-labelledby="more-h">
  <h2 id="more-h">עוד כלים למשפחה</h2>
  <p><a href="/kelim/mishpacha/">כלים לבית ולמשפחה</a> · <a href="/nefesh/">נפש ויום-יום</a> · <a href="/kelim/herayon/">מחשבון הריון</a> · <a href="/kelim/bakasha/">חסר כלי? בקשו ואבנה</a></p>
  <p>🕯️ <a href="/matana/parasha/?utm_source=horut&amp;utm_medium=internal&amp;utm_campaign=parasha">ערכת שולחן שבת בחינם כל שבוע – עם משפט מקרב לפרשה</a></p>
  <p class="note">הקורס נכתב באהבה במסגרת מיזם הכלים של גילעד רחמים – בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. הוא לא מחליף ייעוץ או טיפול מקצועי.</p>
</section>
''' % (json.dumps(meta, ensure_ascii=False, indent=1), html.escape(p['h1']), p['sub'],
       html.escape(p.get('kli_label', 'מחולל שיחה ומאגר משפטים'), quote=True),
       ('<div class="hs-tool" id="hs-tool" data-kli="%s"><p>טוען את הכלי…</p></div>' % kli) if kli else ('<div class="hr-tool" id="hr-tool" data-preset="%s"><p>טוען את המחולל…</p></div>' % p['preset']),
       html.escape(share, quote=True),
       p['body'].strip(), lessons_nav(pages, slug), faq_html)
    return body

def main():
    pages = {s: runpy.run_path(os.path.join(DATA, s + '.py'))['P'] for s in ORDER + ORDER_B}
    for s in ORDER + ORDER_B:
        d = os.path.join(ROOT, 'src', 'pages', 'kelim', 'horut') if s == 'index' else os.path.join(ROOT, 'src', 'pages', 'kelim', 'horut', s)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(page(pages, s))
        print('wrote', url(s))

if __name__ == '__main__':
    main()
