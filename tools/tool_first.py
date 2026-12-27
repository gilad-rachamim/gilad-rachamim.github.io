"""בטלפון הכלי ראשון (28.12.2026): כפתור מועדפים בכל דף כלי ומרכז, ומה שלא הכלי יורד מתחתיו.

עובד על ה-HTML המוגמר (build.py, אחרי tool_perks): המשפט האישי (eh-me), "לשתף את הכלי" (dv-sec)
ופס "בחינם / מתוך רצון לעשות חסד" (chesed) עוברים אל לפני ההסברים. שום טקסט לא נמחק.
"""
import re

FAV = {"he": "☆ לשמור במועדפים", "en": "☆ Save to favorites", "fr": "☆ Ajouter aux favoris",
       "ru": "☆ В избранное", "es": "☆ Guardar en favoritos"}
NO_FAV = ("/kelim/", "/nefesh/rega/", "/kelim/pratiut", "/kelim/takanon", "/kelim/negishut")
TEXT = re.compile(r'<section[^>]*class="[^"]*(?:seo-txt|seo-faq|faq|-text\b)[^"]*"')
BLOCKS = (re.compile(r'<p class="eh-me">.*?</p>\s*', re.S),
          re.compile(r'<section class="k-sec dv-sec no-print".*?</section>\s*', re.S),
          re.compile(r'<div class="chesed no-print" role="note">.*?</div>\s*', re.S))


def fav(url_path, html, meta):
    if ('class="k-favtop"' in html or url_path in NO_FAV or url_path.startswith(NO_FAV[1:])
            or meta.get("noindex") or str(meta.get("tool", "")).startswith("i18n_home_")):
        return html
    i = html.find("<main")
    j = html.find("</h1>", i)
    if i < 0 or j < 0:
        return html
    label = FAV.get(meta.get("lang") or "he", FAV["en"])
    bar = '<p class="k-perks no-print"><button class="k-favtop" type="button" data-fav aria-pressed="false">%s</button></p>' % label
    return html[:j + 5] + bar + html[j + 5:]


def order(html):
    start = html.find("<main")
    if start < 0:
        return html
    head, main = html[:start], html[start:]
    end = main.find("</main>")
    if end < 0:
        return html
    m = TEXT.search(main, 0, end)
    at = m.start() if m else end
    top, rest = main[:at], main[at:]
    moved = []
    for rx in BLOCKS:
        b = rx.search(top)
        if not b:
            continue
        top = top[:b.start()] + top[b.end():]
        block = b.group(0)
        if block.startswith('<p class="eh-me">'):
            block = '<div class="k-sec eh-about">' + block.strip() + "</div>"
            top = top.replace('<p class="sub">', '<p class="sub sub-k">', 1)  # בטלפון נשאר בכותרת תיאור קצר של הכלי
        moved.append(block)
    return head + top + "".join(moved) + rest


def apply(url_path, html, meta):
    if not meta.get("site") or meta.get("bare") or meta.get("neutral"):
        return html
    return order(fav(url_path, html, meta))
