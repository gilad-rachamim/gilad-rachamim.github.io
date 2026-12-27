# -*- coding: utf-8 -*-
"""הפניה לתוסף הכרום מדפי כלי קשורים (27.12.2026). מוצגת רק במחשב (עכבר, מסך רחב), מתחת לכלי, ולכן לא מזיזה כלום.

כל טענה כאן נבדקה בקוד התוסף (tools/chatima-ext): gmail-nusach.js (ניסוח), dibur.js (לדבר), wat.js (תמלל),
gmail.js (למלא ולחתום). לפני שמוסיפים טענה: לבדוק שהיא קיימת גם בגרסה שבחנות.
"""
import re

STORE = "https://chromewebstore.google.com/detail/ckjmijllmaoooihonpedfajaofhbegfg?utm_source=hakelim&amp;utm_medium=tip_"

TIPS = {
    "voice": ("תמלול הודעה קולית בתוך ווטסאפ ווב",
              "כפתור \"תמלל\" מתחת לכל הודעה קולית, בלחיצה אחת. מדליקים פעם אחת בכפתור התוסף; ההקלטה נשלחת לשרת התמלול ויש תקרה יומית."),
    "pdf": ("חתימה על PDF ישר מג׳ימייל",
            "כפתור \"✍ למלא ולחתום\" ליד כל קובץ PDF במייל, בלחיצה אחת. בלי להוריד ולחפש את הקובץ."),
    "mail": ("ניסוח מייל בתוך ג׳ימייל",
             "כפתור \"✍ ניסוח\" בחלון כתיבת המייל: בוחרים סוג, ממלאים כמה פרטים, והנושא והגוף נכנסים לבד."),
    "wa": ("לדבר, וההודעה בווטסאפ ווב נכתבת מסודרת",
           "כפתור \"🎤 לדבר\" מעל תיבת ההודעה. מדליקים פעם אחת בכפתור התוסף, ושולחים בעצמכם."),
}

# דפים שכבר יש בהם פס תוסף (BAR ב-assets/track.js) לא נכנסים לכאן, כדי לא להכפיל.
PAGES = {}
for _kind, _paths in {
    "voice": "tamlul tamlul/whatsapp tamlul/sicha tamlul/shiur tamlul/telegram tamlul/sirton tamlul/haalaa",
    "pdf": "machshev/chatima-pdf machshev/milui-tofes-pdf machshev/dchisat-pdf machshev/ichud-pdf machshev/pitzul-pdf "
           "machshev/kelei-pdf machshev/pdf-jpg machshev/pdf-word machshev/word-pdf tochen/ktav-yad/digitalit",
    "mail": "tochen/chatimat-mail tochen/chatimat-mail/gmail tochen/chatimat-mail/outlook tochen/chatimat-mail/telefon "
            "tochen/chatimat-mail/dugmaot machshev/sidur-mailim prompts/mail",
    "wa": "tochen/wa tochen/kishur-wa kehila/kvutzot-whatsapp",
}.items():
    PAGES.update({"/kelim/%s/" % p: _kind for p in _paths.split()})
PAGES["/esek/tfutsa/"] = "wa"

CSS = ("<style>.hk-ext-tip{display:none}@media(min-width:900px) and (hover:hover) and (pointer:fine){.hk-ext-tip{display:flex;"
       "flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem 1.4rem;max-width:60rem;margin:1rem auto;"
       "padding:1rem 1.3rem;background:var(--bg-2);border:2px solid #c9a46a;border-radius:18px;color:var(--parchment)}"
       ".hk-ext-tip>div{flex:1 1 24rem}.hk-ext-tip p{margin:.2rem 0 0;color:var(--parchment)}"
       ".hk-ext-tip nav{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center}}</style>")


def block(kind):
    title, text = TIPS[kind]
    return (CSS + '<aside class="hk-ext-tip no-print no-app" aria-label="תוסף הכלים לכרום"><div><b>🧩 ' + title + "</b><p>" + text +
            '</p></div><nav><a class="btn btn-gold" href="' + STORE + kind + '" target="_blank" rel="noopener" data-store="tip_' +
            kind + '">להוסיף לכרום – בחינם</a><a href="/kelim/machshev/chatima/tosaf/">מה עוד התוסף עושה</a></nav></aside>')


def _tool_end(html):
    """סוף ה-div הראשון עם class="tool" (תגיות בתוך script לא נספרות), או None."""
    masked = re.sub(r"<(script|style|template)\b.*?</\1>|<!--.*?-->", lambda m: " " * len(m[0]), html, flags=re.S)
    start = re.search(r'<div\b[^>]*class="tool[ "]', masked)
    if not start:
        return None
    depth = 0
    for m in re.finditer(r"<div\b|</div>", masked[start.start():]):
        depth += 1 if m[0] != "</div>" else -1
        if not depth:
            return start.start() + m.end()
    return None


def apply(url_path, content):
    kind = PAGES.get(url_path)
    if not kind:
        return content
    at = _tool_end(content)
    if at is None:  # דף בלי כלי: לפני המקטע הראשון שאחרי הכותרת
        m = re.search(r'<section class="k-sec', content)
        at = m.start() if m else len(content)
    return content[:at] + block(kind) + content[at:]
