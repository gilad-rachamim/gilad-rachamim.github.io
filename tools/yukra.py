# -*- coding: utf-8 -*-
"""העיצוב היוקרתי (assets/yukra.css) בגלים, מתוך רשימה. רץ מ-build.py.

גל 1 (27.12.2026): 50 דפי הכלים הנצפים ביותר ב-GA4 (30 יום) שיש להם כותרת k-hero. בלי דפי מוהל ומתנה.
תשעת הדפים הראשונים מסומנים ב-meta של הדף עצמו. גל 2: אחרי 3–4 ימי מדידה נקייה.
"""

WAVE1 = """
kelim/tamlul kelim/shir/karaoke kodesh/tehillim kelim/eruim/ishurim kelim/machshev/chadashot kodesh/tefillin
kelim/tochen/hakraa kelim/shir/ulpan kelim/sheli kelim/shiduchim kelim/shiduchim/kartis kodesh/parasha
kelim/rechev/bdika-lefi-mispar kelim/tamlul/shiur kodesh/tehillim/shem kelim/eruim/hazmana/bar-mitzva
kodesh/chanuka/mischakim kelim/chashiva kelim/tochen/hakraa/kraynut bait/hodaa-ladayarim kelim/tochen/chaye
kelim/machshev/fax kelim/tochen/tirgum kelim/shir/milim kelim/chashiva/chidon kodesh/chanuka/sipurim
kelim/tamlul/whatsapp kodesh/chanuka/nerot kodesh/shabat kelim/kehila/kvutzot-whatsapp kelim/chashiva/shachmat
kodesh/parasha/hakdasha kelim/machshev/mi-mitkasher kelim/shiduchim/maagar kodesh/chanuka/chidon
kodesh/chanuka/tashbetz kelim/tochen/mail kesef/zchuyot-pitorin kelim/shir/karaoke/shirim limudim/gemara/milim
kelim/tamlul/yutub kelim/android/maklit-sichot kelim/shir/akordim/maoz-tzur kelim/machshev/sader
kodesh/birkat-hamazon/edot-hamizrach kesef/bruto-neto kesef/hechzer kesef/tlush kelim/shir/haklata kodesh/alon
""".split()
PAGES = {"/%s/" % p for p in WAVE1}
CSS = '<link rel="stylesheet" href="/assets/yukra.css">'


def apply(url_path, meta):
    if url_path not in PAGES or "tool-v2" in meta.get("body_class", ""):
        return meta
    return dict(meta, body_class=(meta.get("body_class", "") + " tool-v2").strip(), head=meta.get("head", "") + CSS)
