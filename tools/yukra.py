# -*- coding: utf-8 -*-
"""העיצוב האחיד (assets/yukra.css) לכל האתר. רץ מ-build.py, דף אחר דף.

כיבוי בכל האתר: ENABLED = False. החרגת דף: להוסיף את תחילת הכתובת ל-EXCLUDE,
או "no_yukra": true בבלוק ה-meta של הדף. שינוי צבעים/פינות/רוחב: המשתנים בראש yukra.css.
מה שלא מקבל עיצוב: דפים בלי כותרת k-hero / hero / mt-hero (הזמנות לאורחים, תודה, תרגול
נשימה ורגע קשה, הדפסה, הפניות /go/), ודפים ניטרליים בלי מותג (neutral).
"""
ENABLED = True
EXCLUDE = (
    "/kelim/claude/kurs/",  # דף מכירה של הקורס, עם עיצוב משלו
)
HUBS = ("i18n_home_", "i18n_hub_kelim_")
CSS = '<link rel="stylesheet" href="/assets/yukra.css">'


def apply(url_path, meta, content):
    classes = meta.get("body_class", "").split()
    marked = "tool-v2" in classes or "home-v2" in classes or "yk-hub" in classes  # דפים שמסומנים ב-meta של עצמם
    if not ENABLED or meta.get("no_yukra") or meta.get("neutral") or url_path.startswith(EXCLUDE):
        if not marked:
            return meta
        return dict(meta, body_class=" ".join(c for c in classes if c not in ("tool-v2", "home-v2", "yk-hub")),
                    head=meta.get("head", "").replace(CSS, ""))
    if marked:
        return meta
    if meta.get("tool", "").startswith(HUBS):
        cls = "yk-hub"  # דפי הבית בשפות הזרות (נוצרים ב-tools/i18n.py)
    elif meta.get("site") and '<header class="k-hero' in content:
        cls = "tool-v2"  # דפי הכלים (כל השפות)
    elif (not meta.get("site") and '<header class="hero"' in content) or 'class="mt-hero"' in content:
        cls = "yk-page"  # דפי המוהל ודפי המתנה: רק כותרת וכפתור ראשי
    else:
        return meta
    return dict(meta, body_class=" ".join(classes + [cls]), head=meta.get("head", "") + CSS)
