#!/usr/bin/env python3
"""בונה את דפי האתר מ-src/pages לתוך שורש המאגר.

כל קובץ ב-src/pages הוא HTML של התוכן בלבד, עם בלוק JSON בראשו בין
<!--meta ... -->. הסקריפט עוטף אותו ב-src/layout.html, מסמן את הדף
הנוכחי בסרגל, מוסיף פירורי לחם ו-CTA, ומייצר sitemap.xml.

הרצה:  python3 build.py
"""
import json, os, re, sys, pathlib, datetime, hashlib
import urllib.parse
import html as html_lib

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "tools")); import autolink, eshkol, media
media.write_js()  # לפני שמחשבים ?v= : assets/media-split.js
SRC = ROOT / "src" / "pages"
LAYOUT = (ROOT / "src" / "layout.html").read_text(encoding="utf-8")
# כותרת ארוכה (29.11.2026): גוגל חותך אחרי כ-60 תווים. מעל 60 תווים הסיומת הארוכה מוחלפת ב"| הכלים",
# ואם גם כך ארוך מדי – יורדת. הביטוי הראשי (תחילת הכותרת) לא משתנה. חל רק על <title>.
TITLE_SUFFIXES = ("הכלים של גילעד רחמים", "מיזם הכלים של גילעד רחמים", "כלי קודש", "גילעד רחמים המוהל", "כלים ללימודים",
                  "כלים לכסף", "כלים למשפחה ולבית", "כלים לעסק קטן", "נפש ויום-יום")


def short_title(title):
    if len(title) <= 60 or " | " not in title:
        return title
    base, suffix = title.rsplit(" | ", 1)
    if suffix not in TITLE_SUFFIXES:
        return title
    return base + " | הכלים" if len(base) + len(" | הכלים") <= 60 else base


OG_V = "5"  # גרסת תמונות השיתוף של העיצוב החדש (2.12.2026); תואם ל-OG_V ב-tools/og_images.py. מחליפים כשמציירים מחדש.


def og_versioned(img):
    """תמונות השיתוף של אתר הכלים (assets/og/*.jpg ו-og-<תחום>.jpg) מקבלות ?v=OG_V אחיד, כדי לעקוף מטמון בווטסאפ ובפייסבוק."""
    name = img.split("?")[0]
    if name.startswith("og/") or re.fullmatch(r"og-(kelim|kodesh|nefesh|esek|bait|kesef|limudim|matana)\.jpg", name):
        return name + "?v=" + OG_V
    return img


# תת-אתרים של "הכלים של גילעד רחמים" (meta "site"): תבנית משותפת, ניווט, צבעים ופוטר משלהם.
# דף בלי "site" = אתר המוהל, בדיוק כמו קודם.
LAYOUT_KELIM = (ROOT / "src" / "layout-kelim.html").read_text(encoding="utf-8")
LAYOUT_MATANA = (ROOT / "src" / "layout-matana.html").read_text(encoding="utf-8")
SITES = {
    "kelim": {
        "name": "הכלים של גילעד רחמים", "brand": "מיזם הכלים של גילעד רחמים", "short": "הכלים", "home": "/kelim/", "theme": "#ffffff",
        "og": "og-kelim.jpg?v=4", "icon": "kelim",
        "desc": "כלים פשוטים, בחינם, לכל מי שצריך הנגשה",
        # התיק הרפואי: מסך הבית ו"קשה לי עכשיו" חייבים לעבוד גם בלי אינטרנט
        "precache": ["/assets/rega-core.js", "/assets/rega-core.css", "/assets/tik-refui-bayit.js", "/assets/tik-refui-bayit.css", "/assets/tik-refui-sidur.js", "/assets/tik-refui-zip.js", "/assets/tik-refui-megamot.js", "/assets/tik-refui-tizkorot.js", "/assets/tik-refui-merkaz.js", "/assets/tik-refui-maakavim.js", "/assets/tik-refui-melave.js"],
        "nav": [("tchumim", "/kelim/#tchumim", "התחומים"), ("tamlul", "/kelim/tamlul/", "תמלול"),
                ("kodesh", "/kodesh/", "כלי קודש"), ("rotzim", "/kelim/bakasha/", "רוצים כלי?"),
                ("litmoch", "/kelim/#litmoch", "לתמוך"), ("mi", "/kelim/#mi", "מי אני")],
    },
    "kodesh": {
        "name": "כלי קודש", "short": "כלי קודש", "home": "/kodesh/", "theme": "#ffffff",
        "og": "og-kodesh.jpg?v=4", "icon": "kodesh",
        "desc": "כלים דיגיטליים לאנשי קודש, בחינם",
        "nav": [("rabanim", "/kodesh/#rabanim", "לרבנים"), ("taarichim", "/kodesh/taarichim/", "מחשבון תאריכים"),
                ("mohalim", "/kodesh/mohalim/", "למוהלים"), ("tamlul", "/kelim/tamlul/", "תמלול"),
                ("kelim", "/kelim/", "כל הכלים")],
    },
    # נפש ויום-יום: כלים להלומי קרב, לחרדה ולימים קשים, ולמשפחה שסביבם. כאן לא מרוויחים, תרומה בלבד.
    # כל הכלים עובדים גם בלי אינטרנט (sw.js שומר את כל הדפים), והנתונים נשארים בטלפון (localStorage).
    "nefesh": {
        "name": "נפש ויום-יום", "short": "נפש ויום-יום", "home": "/nefesh/", "theme": "#ffffff",
        "og": "og-nefesh.jpg", "icon": "nefesh",
        "desc": "כלים שקטים לימים קשים: להלומי קרב, לחרדה, ולמשפחה שסביבם. בחינם.",
        "css": ["/assets/nefesh.css"], "js": ["/assets/nefesh.js"],
        "precache": ["/assets/rega-core.js", "/assets/rega-core.css", "/assets/neshima.js", "/assets/hetkef.js", "/assets/raash.js"],  # נטען רק בדפים שצריכים אותו, אבל חייב לעבוד גם בלי אינטרנט
        "nav": [("rega", "/nefesh/rega/", "רגע קשה"), ("hayom", "/nefesh/hayom/", "הדבר החשוב"),
                ("koach", "/nefesh/koach/", "מד כוח"), ("yoman", "/nefesh/yoman/", "יומן קול"),
                ("mishpacha", "/nefesh/mishpacha/", "למשפחה"), ("kelim", "/nefesh/#kelim", "כל הכלים")],
    },
    # כלים לעסק קטן: תפריט דיגיטלי עם QR, מודעת מבצע, QR מעוצב וצ'ק-ליסט לפתיחת עסק. הכול בטלפון, בלי שרת.
    "esek": {
        "name": "כלים לעסק קטן", "short": "כלים לעסק", "home": "/esek/", "theme": "#ffffff",
        "og": "og-esek.jpg?v=4", "icon": "esek",
        "desc": "כלים חינמיים לעסק קטן: תפריט בקישור ו-QR, מודעת מבצע, QR מעוצב וצ'ק-ליסט לפתיחת עסק",
        "css": ["/assets/esek.css"],
        "nav": [("tafrit", "/esek/tafrit/", "תפריט ו-QR"), ("mivtza", "/esek/mivtza/", "מודעת מבצע"),
                ("tmchur", "/esek/tmchur-mana/", "תמחור מנה"), ("hazmana", "/esek/hazmana-vatsap/", "קישור וואטסאפ"), ("misadot", "/esek/misadot/", "למסעדות"), ("qr", "/esek/qr/", "QR מעוצב"), ("ptiha", "/esek/ptiha/", "פתיחת עסק"), ("tfutsa", "/esek/tfutsa/", "תפוצה ללקוחות"), ("seo", "/esek/seo/", "בדיקת SEO"), ("kelim", "/kelim/", "כל הכלים")],
    },
    # משפחה ובית: קניות, תורנויות, שבת ואורחים, מי מביא מה. בלי שרת: הנתונים בטלפון (localStorage),
    # ושיתוף עם אחרים דרך ווטסאפ וקישור שמכיל את המצב (#d=...).
    "bait": {
        "name": "כלים למשפחה ולבית", "short": "משפחה ובית", "home": "/bait/", "theme": "#ffffff",
        "og": "og-bait.jpg?v=4", "icon": "bait",
        "desc": "קניות, תורנויות, שבת ואורחים ומי מביא מה. בחינם, בלי הרשמה.",
        "css": ["/assets/bait.css"], "js": ["/assets/bait.js"],
        "nav": [("kniyot", "/bait/kniyot/", "קניות"), ("toranut", "/bait/toranut/", "תורנויות"),
                ("hodaa-ladayarim", "/bait/hodaa-ladayarim/", "הודעה לדיירים"),
                ("shabat", "/bait/shabat/", "שבת ואורחים"), ("mevi", "/bait/mevi/", "מי מביא מה"),
                ("kelim", "/kelim/", "כל הכלים")],
    },
    # כלים לכסף: מחשבונים בלבד, לא ייעוץ. הכול בטלפון (localStorage), בלי שרת.
    "kesef": {
        "name": "כלים לכסף", "short": "כלים לכסף", "home": "/kesef/", "theme": "#ffffff",
        "og": "og-kesef.jpg?v=4", "icon": "kesef",
        "desc": "מחשבונים פשוטים לכסף של הבית: תקציב, הלוואה, מנויים וחיסכון עם הילדים. בחינם.",
        "css": ["/assets/kesef.css"], "js": ["/assets/kesef.js"],
        "nav": [("taktziv", "/kesef/taktziv/", "תקציב"), ("halvaa", "/kesef/halvaa/", "הלוואה"),
                ("hechzer", "/kesef/hechzer/", "החזר מס"), ("yeladim", "/kesef/yeladim/", "חיסכון לילדים"),
                ("kelim", "/kesef/#kelim", "כל הכלים")],
    },
    # כלים ללימודים: כרטיסיות חזרה, מתכנן למבחן, טיימר למידה, לימוד יומי לסיום. הכול בטלפון (localStorage), בלי שרת.
    "limudim": {
        "name": "כלים ללימודים", "short": "כלים ללימודים", "home": "/limudim/", "theme": "#ffffff",
        "og": "og-limudim.jpg?v=4", "icon": "limudim",
        "desc": "כלים פשוטים ללמידה: כרטיסיות חזרה, תוכנית למבחן, טיימר, ולימוד יומי לסיום התנ״ך והמשנה. בחינם.",
        "css": ["/assets/limudim.css"], "js": ["/assets/limudim.js"],
        "nav": [("kartisiot", "/limudim/kartisiot/", "כרטיסיות"), ("mivchan", "/limudim/mivchan/", "למבחן"),
                ("timer", "/limudim/timer/", "טיימר"), ("yomi", "/limudim/yomi/", "לימוד יומי"), ("olami", "/limudim/olami/", "הדף היומי"), ("ilui", "/limudim/ilui/", "לעילוי נשמה"), ("kvutza", "/limudim/kvutza/", "בקבוצה"), ("siyum-masechet", "/limudim/siyum-masechet/", "סיום מסכת"), ("matematika", "/limudim/matematika/", "מתמטיקה"), ("machshevon", "/limudim/machshevon/", "מחשבון"), ("maslul", "/limudim/maslul/", "המסלול שלי"), ("kahoot", "/limudim/kahoot/", "חידון Kahoot"), ("gemara", "/limudim/gemara/", "מסע הגמרא"),
                ("kelim", "/kelim/", "כל הכלים")],
    },
}
SPRITE =(ROOT / "assets" / "icons.svg").read_text(encoding="utf-8")
BASE = "https://hakelim.com"
# מעבר לכתובת משלנו: כשמשנים את BASE לכתובת חדשה (למשל "https://hakelim.com"), כל דף מקבל סקריפט קטן בראש:
# מי שנכנס לכתובת הישנה מועבר לאותו דף בכתובת החדשה, יחד עם הנתונים שהכלים שמרו אצלו בדפדפן (localStorage),
# כי נתונים כאלה נשמרים לפי כתובת האתר ולא עוברים לבד. הנתונים עוברים בחלק ה-# של הכתובת (לא נשלח לשום שרת)
# ונמחקים ממנה מיד. בכתובת החדשה לא דורסים מפתח שכבר קיים. כל עוד BASE היא הכתובת הישנה, אין סקריפט.
# (התמונה assets/mig-ready.png קיימת רק מהגרסה שיודעת לקלוט את הנתונים, כך שלא מעבירים לעותק ישן.)
# לפני ההעברה הדף הישן טוען תמונה קטנה מהכתובת החדשה: אם היא לא נטענת (סינון אינטרנט שעוד לא מכיר את הכתובת,
# או תעודת אבטחה שעוד לא מוכנה), הגולש נשאר בכתובת הישנה והכול ממשיך לעבוד לו שם.
OLD_HOST = "gilad-rachamim.github.io"
MIGRATE_JS = """<script>(function(){var N="__NEW__",O="__OLD__",L=location,k;function go(){try{var d={},n=0,ks=[],i,v,e;for(i=0;i<localStorage.length;i++)ks.push(localStorage.key(i));ks.sort(function(a,b){return localStorage.getItem(a).length-localStorage.getItem(b).length});for(i=0;i<ks.length;i++){k=ks[i];v=localStorage.getItem(k);e=encodeURIComponent(k).length+encodeURIComponent(v).length+12;if(n+e>1400000)continue;d[k]=v;n+=e}L.replace(N+L.pathname+L.search+(ks.length?"#__mig="+encodeURIComponent(JSON.stringify({d:d,h:L.hash})):L.hash))}catch(x){L.replace(N+L.pathname+L.search+L.hash)}}try{if(L.hostname===O){var im=new Image(),t=setTimeout(function(){im.onload=null},5000);im.onload=function(){clearTimeout(t);go()};im.src=N+"/assets/mig-ready.png?p="+Date.now()}else if(L.hash.indexOf("#__mig=")===0){var o=JSON.parse(decodeURIComponent(L.hash.slice(7)));for(k in o.d)if(localStorage.getItem(k)===null)localStorage.setItem(k,o.d[k]);history.replaceState(null,"",L.pathname+L.search+(o.h||""))}}catch(x){}})();</script>"""
MIGRATE = "" if BASE == "https://" + OLD_HOST else MIGRATE_JS.replace("__NEW__", BASE).replace("__OLD__", OLD_HOST)
# מזהה Google Analytics 4 (G-XXXXXXXXXX). ריק = בלי מעקב.
GA_ID = "G-4QR4583VST"
# כתובת ה-Web App של צינור הלידים (tools/leads-apps-script.gs, פריסה כ-Web app).
LEAD_ENDPOINT = "https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec"
GA = "" if not GA_ID else f"""<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','{GA_ID}');</script>
<script src="/assets/track.js" defer></script>
"""
# פיקסל של Meta (22.11.2026, בקשת גילעד): מודד כניסות מהפרסום הממומן לדפי אתר הכלים ולדפי הקורס.
# רק בדפים עם "site" (אתר הכלים), לא בדפים עם no_ga / no_pixel, ולא בדפי /nefesh/ (מידע רגיש – מדיניות Meta).
# שולח PageView, ו-InitiateCheckout בלחיצה על קישור קנייה ב-Payhip. בלי התאמה מתקדמת ובלי שום פרט אישי.
META_PIXEL_ID = "4627297074222937"
PIXEL = "" if not META_PIXEL_ID else f"""<script>!function(f,b,e,v,n,t,s){{if(f.fbq)return;n=f.fbq=function(){{n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)}};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','{META_PIXEL_ID}');fbq('track','PageView');document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a[href*="payhip.com"]');if(a&&window.fbq)fbq('track','InitiateCheckout');}});</script>
"""
MT_TEST = "<script>try{var mtq=new URLSearchParams(location.search).get('mt_test');if(mtq==='1')localStorage.setItem('mt_notrack','1');if(mtq==='0')localStorage.removeItem('mt_notrack');if(localStorage.getItem('mt_notrack')==='1'){window._mtq=[];window.fbq=window._fbq=function(){window._mtq.push([].slice.call(arguments))};}}catch(e){}</script>"
# 8.12.2026: דף שמשתמש בספריית @hebcal (רישיון GPL) מקבל קישור לרישיון ולקוד המקור. תחת /assets/ כדי ש-bundle_site יארוז אותו באפליקציות.
OSS_JS = [f.name for f in (ROOT / "assets").glob("*.js") if "SPDX-License-Identifier: GPL" in f.read_text(encoding="utf-8", errors="ignore")[:200]]
OSS_LABEL = {"en": "Open-source licenses", "ru": "Лицензии открытого ПО"}
def oss_notice(html, lang):
    if "</body>" not in html or not ("vendor/hebcal" in html or any("/assets/" + n in html for n in OSS_JS)):
        return html
    tag = ('<p class="oss-lic no-print" style="text-align:center;font-size:.8rem;margin:12px 0 calc(84px + env(safe-area-inset-bottom))">'
           '<a href="/assets/vendor/hebcal-bundle/LICENSE.txt" style="color:inherit">' + OSS_LABEL.get(lang, "רישיונות קוד פתוח") + '</a></p>')
    before, after = html.rsplit("</body>", 1)
    return before + tag + "</body>" + after

def guest_clean(h):
    """מסיר מדף אורח את כל מעטפת האתר; נשאר רק תוכן הדף וסקריפטי הדף עצמו."""
    h = re.sub(r'<a class="skip" href="#main">.*?</a>\s*', "", h, flags=re.S)
    h = re.sub(r'<header class="topbar">.*?</header>\s*', "", h, flags=re.S)
    h = re.sub(r'<div id="hk-search"[^>]*></div>\s*', "", h)
    h = re.sub(r'<section class="fb no-print".*?</footer>\s*', "", h, flags=re.S)
    h = re.sub(r"<script>document\.addEventListener\('click',function\(e\)\{var a=e\.target\.closest\('\[data-ft\]'\).*?</script>\s*", "", h, flags=re.S)
    h = re.sub(r'<nav class="hk-bnav.*?</nav>\s*', "", h, flags=re.S)
    h = re.sub(r'<div class="install-bar".*?</div>\s*', "", h, flags=re.S)
    h = re.sub(r'<script src="/assets/(kelim|kurs|hakraa-daf|search|discover|discover2|news-bar|helper|kishur)\.js[^"]*" defer></script>\s*', "", h)
    h = re.sub(r'<link rel="stylesheet" href="/assets/search\.css[^"]*">', "", h)
    h = re.sub(r'<link rel="manifest"[^>]*>', "", h)
    h = re.sub(r'<link rel="expect" href="#hk-search"[^>]*>\s*', "", h)
    return h


# 8.12.2026: בתוך אפליקציות Google Play (גשר HakelimApp או כניסה עם utm_source=play_) לא טוענים GA4 ופיקסל,
# כדי שהצהרת אבטחת הנתונים בחנות תהיה נכונה. בדפדפן רגיל אין שום שינוי. באפליקציה מוסתרים גם הדירוג וטופס ההצעות לשיפור.
APP_GUARD = r"""<script>(function(w){var a=!!w.HakelimApp;try{if(/[?&]utm_source=play_/.test(location.search))sessionStorage.setItem('hk_app','1');if(sessionStorage.getItem('hk_app'))a=true}catch(e){}if(a){w.hkApp=1;w['ga-disable-__GA__']=true;w.fbq=function(){};var c=document.createElement('style');c.textContent='.fb-q,.fb-rate,.fb-thanks,.fb-more{display:none!important}';document.head.appendChild(c)}})(window)</script>
""".replace("__GA__", GA_ID)
# 10.12.2026: הסכמה למדידה ופרסום. 'optout' = נמדד עד שמסרבים; 'optin' = שום דבר עד שמאשרים. הבחירה ב-localStorage 'hk-consent'.
# 13.12.2026: בועה קטנה בפינה השמאלית, רק בדף הראשון; אירופה (לפי אזור זמן) – לא נמדד עד שמאשרים. אושר על ידי גילעד
CONSENT_MODE = "optout"
CONSENT = r"""<script>(function(w,d){var M='__MODE__',K='hk-consent',S='hk-consent-seen',v=null,box=null,t=0,tm=0;try{v=localStorage.getItem(K)}catch(e){}
var gpc=!!navigator.globalPrivacyControl,z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
var o=M==='optin'||/^(Europe\/|Atlantic\/(Canary|Madeira|Reykjavik|Azores|Faroe)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta))/.test(z);
function off(){w.hkNo=1;w['ga-disable-__GA__']=true}
if(v==='no'||gpc||(o&&v!=='yes')){off();w.fbq=w._fbq=function(){}}
function app(){return w.hkApp||d.documentElement.classList.contains('in-app')}
function place(){if(!box)return;var h=0;[].forEach.call(d.querySelectorAll('.hk-bnav,.dock,.install-bar'),function(e){var r=e.getBoundingClientRect();if(r.height&&getComputedStyle(e).position==='fixed'&&r.top>w.innerHeight/2&&r.top<w.innerHeight)h=Math.max(h,w.innerHeight-r.top)});
box.style.bottom='calc('+(h+8)+'px + '+(h?'0px':'env(safe-area-inset-bottom,0px)')+')'}
function close(){if(!box)return;clearInterval(t);clearTimeout(tm);w.removeEventListener('resize',place);w.removeEventListener('scroll',sc);w.removeEventListener('pagehide',close);box.remove();box=null}
function busy(){return box&&(box.matches(':hover')||box.contains(d.activeElement))}
function hide(){if(busy())tm=setTimeout(hide,3000);else close()}
function sc(){if(w.scrollY>300&&!busy())close()}
function choose(x){v=x;try{localStorage.setItem(K,x)}catch(e){}close();
if(x==='no'){off();if(w.fbq)w.fbq('consent','revoke')}else if(w.hkNo&&!gpc)location.reload()}
function show(auto){if(box||app()||!d.body)return;var l=(d.documentElement.lang||'he').slice(0,2),two=o||!auto;
var T=l==='en'?['We measure visits and ads.','May we measure visits and ads?','Privacy','Decline','Yes','No','Close','Measurement consent']:l==='ru'?['Измеряем посещения и рекламу.','Можно измерять посещения и рекламу?','Подробнее','Отказ','Да','Нет','Закрыть','Согласие на измерение']:['מודדים כניסות ופרסום.','למדוד כניסות ופרסום?','פרטיות','לסרב','כן','לא','סגירה','הסכמה למדידה'];
if(!d.getElementById('hk-cs-css')){var c=d.createElement('style');c.id='hk-cs-css';c.textContent='#hk-cs{position:fixed;left:8px;z-index:60;box-sizing:border-box;max-width:min(260px,calc(100vw - 16px));display:flex;flex-wrap:wrap;align-items:center;gap:0 .5rem;margin:0;padding:2px 8px;background:#fff;color:#333;border:1px solid #bbb;border-radius:10px;box-shadow:0 1px 6px rgba(0,0,0,.14);font-size:12px;line-height:1.3;text-align:start}#hk-cs a,#hk-cs button{display:inline-flex;align-items:center;justify-content:center;min-width:28px;min-height:28px;margin:0;padding:0 2px;border:0;background:none;color:#0b4f8a;font:inherit;text-decoration:underline;cursor:pointer}#hk-cs button.x{color:#444;text-decoration:none;font-size:14px}@media print{#hk-cs{display:none!important}}';d.head.appendChild(c)}
box=d.createElement('div');box.id='hk-cs';box.className='no-print';box.dir=l==='en'||l==='ru'?'ltr':'rtl';box.setAttribute('role','region');box.setAttribute('aria-label',T[7]);box.setAttribute('data-nosnippet','');
function B(v,t){return '<button type="button" data-v="'+v+'">'+t+'</button>'}
box.innerHTML='<span>'+T[two?1:0]+'</span><a href="/kelim/pratiut/">'+T[2]+'</a>'+(two?B('yes',T[4])+B('no',T[5]):B('no',T[3])+'<button type="button" class="x" data-v="x" aria-label="'+T[6]+'">✕</button>');
box.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var x=b.getAttribute('data-v');if(x==='x')close();else choose(x)});
d.body.appendChild(box);place();t=setInterval(place,1000);w.addEventListener('resize',place);w.addEventListener('pagehide',close);
if(auto&&!o){tm=setTimeout(hide,8000);w.addEventListener('scroll',sc,{passive:true})}}
d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-hk-consent]')){e.preventDefault();close();show()}});
function start(){if(v==='yes'||v==='no'||gpc||app())return;try{if(localStorage.getItem(S))return;localStorage.setItem(S,'1')}catch(e){}show(1)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start()})(window,document)</script>
""".replace("__GA__", GA_ID).replace("__MODE__", CONSENT_MODE)
# דפים רגישים בלי פיקסל – אושר על ידי גילעד 11.12.2026
SENSITIVE_NO_PIXEL = True
SENSITIVE_PATHS = ("/kelim/shiduchim/", "/kelim/tipul-post-trauma", "/kelim/briut/tik-refui", "/kelim/briut/sikum-meida-refui")
def pixel_for(meta, url_path):
    if SENSITIVE_NO_PIXEL and url_path.startswith(SENSITIVE_PATHS):
        return ""
    # 24.11.2026: דפי מתנה קצרים (/matana/) – Lead נשלח מ-assets/matana.js בשליחת הטופס ובלחיצה על ווטסאפ
    if url_path.startswith(("/matana/", "/kelim/matanot/")):
        # InitiateCheckout עם ערך ושם מוצר נשלח מ-assets/matana.js, ולכן מסירים את המאזין הכללי כדי שלא יישלח פעמיים
        # 24.11.2026: מתג בדיקות ?mt_test=1 (נשמר בדפדפן; ?mt_test=0 מבטל) – fbq מוחלף ברשימה מקומית window._mtq,
        # וקוד הפיקסל עוצר ב-if(f.fbq)return, כך ששום דבר (גם לא PageView) לא נשלח למטא מהבדיקות שלנו
        return MT_TEST + PIXEL.replace("document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*=\"payhip.com\"]');if(a&&window.fbq)fbq('track','InitiateCheckout');});", "")
    # 24.11.2026: דפי המוהל (/mohel/) – מודדים את מודעות מטא למדריך; Lead בדף התודה
    if url_path.startswith("/mohel/") and not (meta.get("no_ga") or meta.get("no_pixel")):
        p = PIXEL.replace("</script>", ("if(location.pathname.indexOf('/mohel/todah')===0)fbq('track','Lead');" if url_path.startswith("/mohel/todah") else "") + "</script>")
        if meta.get("defer_track"):
            # 3.12.2026: דפי המוהל שסימנו defer_track (בית, סיפור, כרטיס) – אותה טעינה דחויה כמו באתר הכלים; כניסה מפרסום נטענת מיד
            now0 = "t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)"
            assert now0 in p
            p = p.replace(now0, "f.hkLater(v)")
        return p
    if not meta.get("site") or meta.get("no_ga") or meta.get("no_pixel") or url_path.startswith("/nefesh/"):
        return ""
    # טעינה דחויה (ראו LATER): התור של fbq נוצר מיד, והקובץ של Meta נטען אחר כך
    now = "t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)"
    assert now in PIXEL
    return PIXEL.replace(now, "f.hkLater(v,1)")
# טעינה דחויה של סקריפטי המעקב בדפי אתר הכלים (26.11.2026, ביצועים בנייד): gtag ו-fbq נשארים כתורים מקומיים מהרגע הראשון,
# כך שכל אירוע נשמר, והקבצים החיצוניים נטענים בנגיעה/גלילה/הקשה הראשונה, ביציאה לרקע, או 3 שניות אחרי load (פיקסל Meta: 10 שניות, 12.12.2026, כדי לא לתקוע את הטלפון).
# טעינה מיידית: דפי תודה (אירועי רכישה), כניסה מפרסום או מקישור מסומן (gclid/fbclid/utm_). /mohel/ ו-/matana/ לא נדחים.
LATER = r"""<script>(function(w,d){var q=[],z=[],on=0,E=['pointerdown','keydown','touchstart','scroll','wheel'];function add(s){if(w.hkApp||w.hkNo)return;var e=d.createElement('script');e.async=true;e.src=s;d.head.appendChild(e)}function go(e){var t=e&&e.target;if(on>1||(t&&t.closest&&t.closest('#hk-cs'))||(e&&e.type==='scroll'&&t!==d))return;on=2;q.splice(0).concat(z.splice(0)).forEach(add)}w.hkLater=function(s,slow){if(on>1||on&&!slow)add(s);else (slow?z:q).push(s)};function soon(){if(!on){on=1;q.splice(0).forEach(add)}}if(/\/todah?(\/|$)/.test(location.pathname)||/[?&](gclid|gbraid|wbraid|fbclid|utm_[a-z]+)=/.test(location.search)){on=2;return}E.forEach(function(n){w.addEventListener(n,go,{passive:true,capture:true})});d.addEventListener('visibilitychange',function(){if(d.visibilityState==='hidden')go()});function arm(){setTimeout(soon,3000);setTimeout(go,10000)}if(d.readyState==='complete')arm();else w.addEventListener('load',arm)})(window,document);</script>
"""
def consent_head(meta, url_path):
    t = ("" if meta.get("no_ga") else ga_for(meta, url_path)) + pixel_for(meta, url_path)
    return (CONSENT if t and not meta.get("guest") else "") + t
def deferred(meta, url_path):
    if meta.get("defer_track"):
        return True
    return bool(meta.get("site")) and not url_path.startswith(("/mohel/", "/matana/"))
def ga_for(meta, url_path):
    if not GA:
        return GA
    tag = f'<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>' + chr(10)
    assert tag in GA
    if not deferred(meta, url_path):
        # טעינה מיידית, אלא אם סירבו למדידה (CONSENT)
        return GA.replace(tag, f"<script>if(!window.hkNo){{var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id={GA_ID}';document.head.appendChild(s)}}</script>" + chr(10))
    return LATER + GA.replace(tag, "").replace("</script>", f"hkLater('https://www.googletagmanager.com/gtag/js?id={GA_ID}');</script>", 1)
# קישור קצר בכל שיתוף מהאתר (assets/kishur.js): ווטסאפ, SMS, שיתוף בטלפון, העתקה
KISHUR = '<script src="/assets/kishur.js" defer></script>\n'
WA_TEXT = "שלום גילעד, אשמח לשמוע פרטים על ברית מילה"

from urllib.parse import quote
WA = "https://wa.me/972584049049?text=" + quote(WA_TEXT)

# כתובת המייל לכפתור "או במייל" לא כתובה בקוד (14.11.2026): היא נקראת ממשתנה הסביבה SITE_CONTACT_EMAIL,
# או מהקובץ ~/.config/hakelim/contact_email.txt. שניהם נוצרים פעם אחת בקובץ "בניית אתר הכלים.bat" שעל שולחן העבודה.
def _contact_mail():
    v = os.environ.get("SITE_CONTACT_EMAIL", "").strip()
    f = pathlib.Path.home() / ".config" / "hakelim" / "contact_email.txt"
    if not v and f.exists():
        v = f.read_text(encoding="utf-8").strip()
    if not v:
        raise SystemExit("חסרה כתובת המייל לאתר: מגדירים את SITE_CONTACT_EMAIL או את ~/.config/hakelim/contact_email.txt")
    return v
CONTACT_MAIL = _contact_mail()

CTA = """
<section id="contact" class="contact" aria-labelledby="contact-h">
  <div class="wrap">
    <h2 id="contact-h">לברית מיוחדת ומלאת שמחה</h2>
    <p>מזל טוב! כתבו לי, ונתחיל להתכונן יחד. שיחת ההיכרות בחינם וללא התחייבות.</p>
    <a class="phone" href="{wa}"><small class="wa-tag">(ווטסאפ)</small> 058-404-9049</a>
    <div class="actions">
      <a class="btn btn-gold" href="{wa}"><svg class="ic"><use href="#wa"/></svg> שליחת הודעה בווטסאפ</a>
      <a class="btn btn-line" href="mailto:{mail}"><svg class="ic"><use href="#mail"/></svg> או במייל</a>
    </div>
  </div>
</section>
"""


LEADFORM = """<form class="lead-form" data-lead data-next="/mohel/todah/" action="{endpoint}" method="POST">
  <input type="hidden" name="מקור" value="{source}">
  <input type="hidden" name="_page" value="">
  <input type="hidden" name="utm_source" value=""><input type="hidden" name="utm_medium" value=""><input type="hidden" name="utm_campaign" value=""><input type="hidden" name="ref" value="">
  <div class="hp" aria-hidden="true"><label>אל תמלאו שדה זה <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
  <div class="field"><label for="{p}-name">שם</label><input id="{p}-name" name="שם" type="text" autocomplete="name" required placeholder="איך קוראים לכם?"></div>
  <div class="field"><label for="{p}-email">מייל <span class="opt">(לכאן נשלח המדריך)</span></label><input id="{p}-email" name="email" type="email" autocomplete="email" required placeholder="name@gmail.com" dir="ltr" style="text-align:right"></div>
  <div class="field"><label for="{p}-phone">טלפון <span class="opt">(לא חובה, אם תרצו גם בווטסאפ)</span></label><input id="{p}-phone" name="טלפון" type="tel" inputmode="tel" autocomplete="tel" placeholder="050-0000000" pattern="[0-9\\-\\+\\s]{{9,15}}" dir="ltr" style="text-align:right"></div>
  <label class="check"><input type="checkbox" name="מאשר/ת קבלת עדכונים" value="כן"> <span>אשמח לקבל עוד כמה טיפים קצרים במייל. אפשר להפסיק בכל רגע.</span></label>
  <button class="btn btn-gold btn-block" type="submit">שלח לי את המדריך (חינם)</button>
  <p class="privacy">נפתח מיד, נשלח למייל, ואם תרצו – גם לווטסאפ.<br>הפרטים נשמרים אצלי בלבד ולא מועברים לאף אחד. הם משמשים רק כדי לשלוח את המדריך ולענות לכם, ואפשר לבקש לראות, לתקן או למחוק אותם בכל רגע. <a href="/mohel/privacy/">פרטיות</a></p>
</form>"""

def leadforms(html):
    def rep(m):
        return LEADFORM.format(source=m.group(1), p=m.group(2), endpoint=LEAD_ENDPOINT)
    return re.sub(r"\{\{LEADFORM:([^:]+):([a-z]+)\}\}", rep, html)

def crumbs_html(items, root=("עמוד המוהל", "/mohel/")):
    if not items:
        return ""
    parts = [f'<a href="{root[1]}">{root[0]}</a>']
    for i, (label, href) in enumerate(items):
        if href:
            parts.append(f'<span><a href="{href}">{label}</a></span>')
        else:
            parts.append(f'<span>{label}</span>')
    return '<nav class="crumbs" aria-label="פירורי לחם">' + "".join(parts) + "</nav>"

def crumbs_ld(items, url, root=("עמוד המוהל", "/mohel/")):
    if not items:
        return ""
    els = [{"@type": "ListItem", "position": 1, "name": root[0], "item": BASE + root[1]}]
    for i, (label, href) in enumerate(items, start=2):
        els.append({"@type": "ListItem", "position": i, "name": label, "item": BASE + href if href else url})
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": els}, ensure_ascii=False) + "</script>"

# ---------- נפש ויום-יום: חלקים קבועים בכל כלי ----------
# הטופס "משפחת הכלים" שולח מייל לצינור הלידים. עד שגרסת הסקריפט שמזהה "כלים:" פרוסה (בלי מדריך הברית
# ובלי סדרת ההריון), ההרשמה נשמרת בטלפון ונשלחת אוטומטית בביקור הבא אחרי שזה True. פרוס: גרסה 9, 07.11.2026.
KELIM_JOIN_READY = True

NEFESH_HELP = """<aside class="help-strip" aria-label="עזרה עכשיו"><div class="in"><span>קשה עכשיו?</span><a class="rega" href="/nefesh/rega/">למסך רגע קשה ←</a><a href="tel:*8944" data-line="8944">נפש אחת <span dir="ltr">*8944</span></a><a href="tel:1201" data-line="1201">ער"ן <span dir="ltr">1201</span></a><a href="tel:*3362" data-line="3362">נט"ל <span dir="ltr">*3362</span></a></div></aside>"""

NEFESH_FOOT = """<div class="tool-foot">
  <div class="share-row"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="{text}" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח לחבר בווטסאפ</a></div>
  <div data-install-wrap hidden><button class="btn btn-line btn-sm" type="button" data-install>להתקין בטלפון, כמו אפליקציה</button>
    <p class="ios-tip" id="ios-tip" hidden>באייפון: לוחצים על כפתור השיתוף <b>⬆︎</b> למטה בספארי, ואז "הוספה למסך הבית". מאותו רגע זה נפתח כמו אפליקציה, גם בלי אינטרנט.</p></div>
  <p class="note" style="margin-top:.8rem"><a class="gold" href="/nefesh/">כל הכלים של נפש ויום-יום</a> · חינם · בלי הרשמה · הנתונים נשארים בטלפון שלך</p>
</div>"""

NEFESH_JOIN = """<section class="join" id="join" aria-labelledby="join-h"><div class="in">
  <h2 id="join-h">להישאר בקשר?</h2>
  <p>אם זה עזר לך, אפשר להצטרף למשפחת הכלים: מייל אחד בשבוע לכל היותר, עם כלי חדש, מילה טובה, ולפעמים הטבה. הכלים תמיד יעבדו גם בלי זה.</p>
  <form class="lead-form" id="join-form" data-ready="{ready}" action="{endpoint}" method="POST">
    <div class="hp" aria-hidden="true"><label>אל תמלאו שדה זה <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="field"><label for="j-name">שם פרטי</label><input id="j-name" name="fname" type="text" autocomplete="given-name" required maxlength="40"></div>
    <div class="field"><label for="j-mail">מייל</label><input id="j-mail" name="mail" type="email" autocomplete="email" required dir="ltr" style="text-align:right" placeholder="name@gmail.com"></div>
    <label class="check"><input type="checkbox" required> <span>אני רוצה לקבל מיילים ממשפחת הכלים (כלים חדשים, עדכונים, ולפעמים הטבות). אפשר להסיר בלחיצה בכל רגע.</span></label>
    <button class="btn btn-gold btn-block" type="submit">להצטרף</button>
    <p class="privacy">נשמרים רק השם הפרטי והמייל, אצל גילעד בלבד, ולא מועברים לאף אחד. מה שכתבת בכלים עצמם לא נשלח לשום מקום. אפשר לבקש למחוק בכל רגע. <a href="/mohel/privacy/">פרטיות</a></p>
  </form>
</div></section>"""

def nefesh_blocks(html):
    html = html.replace("{{N:help}}", NEFESH_HELP)
    join = NEFESH_JOIN.format(ready="1" if KELIM_JOIN_READY else "0", endpoint=LEAD_ENDPOINT)
    html = html.replace("{{N:join:wait}}", join.replace('class="join"', 'class="join wait"', 1))
    html = html.replace("{{N:join}}", join)
    return re.sub(r"\{\{N:foot:([^}]+)\}\}", lambda m: NEFESH_FOOT.format(text=m.group(1)), html)

# ---------- כלים לכסף: פוטר קבוע בכל כלי ----------
KESEF_FOOT = """<div class="tool-foot">
  <div class="share-row"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="{text}" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח לחבר בווטסאפ</a></div>
  <div data-install-wrap hidden><button class="btn btn-line btn-sm" type="button" data-install>להתקין בטלפון, כמו אפליקציה</button>
    <p class="ios-tip" id="ios-tip" hidden>באייפון: לוחצים על כפתור השיתוף <b>⬆︎</b> למטה בספארי, ואז "הוספה למסך הבית".</p></div>
  <p class="note" style="margin-top:.8rem"><a class="gold" href="/kesef/">כל הכלים לכסף</a> · חינם · בלי הרשמה · הנתונים נשארים בטלפון שלך</p>
</div>"""

def kesef_blocks(html):
    return re.sub(r"\{\{K:foot:([^}]+)\}\}", lambda m: KESEF_FOOT.format(text=m.group(1)), html)

# מספר גרסה לכל קובץ ב-/assets/ (?v=<טביעה של התוכן>): כשהקובץ משתנה הכתובת משתנה,
# ולכן ה-service worker והדפדפן לא מגישים את הגרסה הישנה מהשמור (נצפה ב-08.11 בכלי מי שברך).
_VER = {}
def vurl(p):
    f = ROOT / p.lstrip("/")
    if p not in _VER:
        _VER[p] = hashlib.md5(f.read_bytes()).hexdigest()[:8] if f.is_file() else ""
    return p + ("?v=" + _VER[p] if _VER[p] else "")

def lazy_posters(html):
    """poster של <video> הופך ל-data-poster (לא בתוך <script>), ונוסף הסקריפט שטוען אותו בגלילה."""
    parts = re.split(r"(<script\b.*?</script>)", html, flags=re.S)
    found = 0
    for i in range(0, len(parts), 2):
        parts[i], n = re.subn(r"(<video\b[^>]*?\s)poster=", r"\1data-poster=", parts[i])
        found += n
    if not found:
        return html
    tag = version_assets('<script src="/assets/lazy-poster.js" defer></script>')
    return "".join(parts).replace("</body>", tag + "</body>", 1)


def media_pages(html):
    """כתובות מדיה שהועברה -> מאגר המדיה; ודף שמוריד ממנה (או מרכיב כתובת בדפדפן) מקבל את assets/media-split.js."""
    new = media.rewrite(html)
    js = re.search(r'<script src="/assets/(?:sipurim|promo-video)\.js', new)
    if not js and (new == html or not re.search(r"<a [^>]*\sdownload\b", new)):
        return new
    tag = version_assets('<script src="/assets/media-split.js" defer></script>')
    return new[: js.start()] + tag + new[js.start():] if js else new.replace("</body>", tag + "</body>", 1)


def version_assets(html):
    return re.sub(r'((?:src|href)=")(/assets/[^"?#]+\.(?:js|css))"', lambda m: m.group(1) + vurl(m.group(2)) + '"', html)

# "שופר בזכותכם": src/shipurim.json (מפתח = tool של הכלי) מזין את הרשימה בדף /kelim/shipurim/
# ואת השורה הקטנה מעל תיבת המשוב בכל כלי. כלי בלי שיפורים: לא מוצג כלום.
SHIPURIM = {k: v for k, v in json.loads((ROOT / "src" / "shipurim.json").read_text(encoding="utf-8")).items() if not k.startswith("_") or k == "_kelali"}
TOOL_URL = {}
for _p in SRC.rglob("*.html"):
    _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _p.read_text(encoding="utf-8"), re.S)
    _t = json.loads(_m.group(1)).get("tool") if _m else None
    _rel = _p.relative_to(SRC).as_posix()
    if _t:
        TOOL_URL.setdefault(_t, "/" + (_rel[:-len("index.html")] if _rel.endswith("index.html") else _rel))
for _k in SHIPURIM:
    if _k != "_kelali" and _k not in TOOL_URL:
        raise SystemExit(f"src/shipurim.json: אין כלי עם tool \"{_k}\"")

def hdate(d):
    y, mo, da = d.split("-")
    return f"{da}.{mo}.{y}"

def shp_by(it):
    by = it.get("by", "").strip()
    return f' <span class="by">· בזכות {html_lib.escape(by, quote=False)}</span>' if by else ""

def shipurim_line(tool):
    items = SHIPURIM.get(tool, {}).get("items", [])
    if not items:
        return ""
    lis = "".join(f'<li><time datetime="{it["date"]}">{hdate(it["date"])}</time> {html_lib.escape(it["text"], quote=False)}{shp_by(it)}</li>' for it in items[:3])
    more = f' <span class="n">({len(items)} שיפורים)</span>' if len(items) > 3 else ""
    return f'<div class="shp-line" aria-labelledby="shp-line-h"><p class="shp-line-h" id="shp-line-h">✨ שופר בזכותכם{more}</p><ul>{lis}</ul></div>'

def fb_note(tool):
    if SHIPURIM.get(tool, {}).get("items"):
        return 'אני קורא כל הצעה, בשמחה ובתודה. מה שנבנה בעקבות הצעה נכנס לרשימה "שופר בזכותכם" שלמעלה. <a class="gold" href="/kelim/shipurim/">כל השיפורים בכל הכלים ←</a>'
    return 'אני קורא כל הצעה, בשמחה ובתודה. מה שייבנה בעקבות הצעה שלך יופיע כאן, ברשימה "שופר בזכותכם". <a class="gold" href="/kelim/shipurim/">מה כבר שיפרנו בכלים אחרים ←</a>'

def shipurim_list():
    rows = [(it, k, v) for k, v in SHIPURIM.items() for it in v.get("items", [])]
    rows.sort(key=lambda r: r[0]["date"], reverse=True)
    out = []
    for it, k, v in rows:
        href = v.get("href") or TOOL_URL.get(k)
        name = html_lib.escape(v.get("label", k), quote=False)
        tool = f'<a class="tool" href="{href}">{name}</a>' if href else f'<span class="tool">{name}</span>'
        out.append(f'<li><div class="top">{tool}<time datetime="{it["date"]}">{hdate(it["date"])}</time></div>\n      <p>{html_lib.escape(it["text"], quote=False)}{shp_by(it)}</p></li>')
    return '<ol class="shp" reversed>\n    ' + "\n    ".join(out) + "\n  </ol>"

# ---------- קידום בגוגל: לכל כלי "תעודת זהות" (schema), בלוק "עוד כלים בחינם", ותמונת שיתוף משלו ----------
# INDEX = כל דפי תתי-האתרים שפתוחים לגוגל. דף "מרכז" (hub) = בית של תת-אתר או דף שיש מתחתיו 3 דפים ומעלה.
# דף שלא רוצים בו את הבלוק: "no_rel": true ב-meta. תמונות השיתוף נוצרות ב-tools/og_images.py אל assets/og/.
SEO_SKIP = {"pratiut", "privacy", "shipurim", "hitkadmut", "negishut", "sheli"}
SEO_AUTHOR = {"@type": "Person", "name": "גילעד רחמים אביעד", "url": BASE + "/kelim/#mi"}
# דפים בשפה אחרת (22.11.2026, גיור באנגלית וברוסית): "lang": "en"/"ru" ב-meta -> <html lang dir=ltr>, התוכן בשפה,
# המסגרת של האתר (תפריט, משוב, תחתית) נשארת בעברית ומסומנת lang=he dir=rtl. "alt": {"he": ..., "en": ..., "ru": ...} -> hreflang.
LANG_UI = {
    "en": {"locale": "en_US", "skip": "Skip to content", "crumbs": "Breadcrumb", "browser": "Any phone or computer browser, no install.",
           "rel": "More free tools that may help", "all": "All tools in",
           "chips": ["Free", "No limits", "No ads"], "sub": "Many tools like this online are limited and full of ads. Not here: no sign-up and no ads, out of a wish to do kindness (chesed)."},
    "ru": {"locale": "ru_RU", "skip": "Перейти к содержанию", "crumbs": "Навигационная цепочка", "browser": "Любой браузер в телефоне или компьютере, без установки.",
           "rel": "Ещё бесплатные инструменты", "all": "Все инструменты раздела",
           "chips": ["Бесплатно", "Без ограничений", "Без рекламы"], "sub": "Многие такие инструменты в сети ограничены и полны рекламы. Здесь нет: без регистрации и без рекламы, как доброе дело (хесед)."},
}
GIUR_WA_TEXT = {
    "he": "שלום גילעד, אשמח לשאול על ברית מילה בגיור",
    "en": "Hello Gilad, I would like to ask about brit milah in conversion",
    "ru": "Здравствуйте, Гилад, хочу спросить об обрезании при гиюре",
}
# מסגרת האתר (תפריט, משוב, תחתית, הודעת התקנה) בשפת הדף, 23.11.2026 – בקשת גילעד: גר שלא קורא עברית לא פוגש עברית בדף
LANG_FRAME = {
    "en": {"brand_label": "Home page of the tools project", "search_label": "Search tools", "brand": "Jewish Tools", "navlabel": "Main navigation", "roadmap": "Conversion roadmap", "brit": "Adult brit milah", "write": "Write to Gilad",
           "cta_h": "Need adult brit milah or hatafat dam brit?",
           "cta_p": "Write to me, Gilad, on WhatsApp. I will listen, explain and connect you with a professional, experienced mohel in a proper clinic. No commitment.",
           "cta_wa": "Write to Gilad on WhatsApp", "cta_more": "More about brit milah in conversion",
           "share_h": "Know someone who is converting? Send them this page.", "share_btn": "Share on WhatsApp", "share_text": "A free, step-by-step guide for converts (Hebrew, English, Russian):",
           "feedback": "Something missing or unclear? Tell me on WhatsApp", "fb_text": "Hello Gilad, a suggestion about the conversion pages:",
           "contact": "Contact", "links": "Links", "wa_label": "(WhatsApp)", "heb": "The mohel site (Hebrew)", "tools": "All free tools (Hebrew)", "privacy": "Privacy (Hebrew)", "a11y": "Accessibility (Hebrew)", "takanon": "Terms (Hebrew)",
           "promise": ["Everything is free and ad-free", "No sign-up", "Your data stays on your phone", "Works on phone and computer"],
           "end": "Made by Gilad Rachamim Aviad, a disabled IDF veteran with severe combat PTSD. A chesed project: no profit intended.",
           "up": "Back to top", "install_t": "Install on your home screen like an app.", "install_b": "Install", "install_x": "Close", "install_l": "Install as an app"},
    "ru": {"brand_label": "Главная страница проекта", "search_label": "Поиск инструментов", "brand": "Еврейские инструменты", "navlabel": "Главная навигация", "roadmap": "Путь к гиюру", "brit": "Брит-мила для взрослых", "write": "Написать Гиладу",
           "cta_h": "Нужна брит-мила для взрослых или атафат дам брит?",
           "cta_p": "Напишите мне, Гиладу, в WhatsApp. Я выслушаю, объясню и свяжу вас с профессиональным опытным моэлем в хорошо организованной клинике. Без обязательств.",
           "cta_wa": "Написать Гиладу в WhatsApp", "cta_more": "Подробнее о брит-миле при гиюре",
           "share_h": "Знаете кого-то, кто проходит гиюр? Отправьте ему эту страницу.", "share_btn": "Отправить в WhatsApp", "share_text": "Бесплатный пошаговый путеводитель для проходящих гиюр (иврит, английский, русский):",
           "feedback": "Чего-то не хватает или непонятно? Напишите мне в WhatsApp", "fb_text": "Здравствуйте, Гилад, предложение по страницам о гиюре:",
           "contact": "Контакты", "links": "Ссылки", "wa_label": "(WhatsApp)", "heb": "Сайт моэля (иврит)", "tools": "Все бесплатные инструменты (иврит)", "privacy": "Конфиденциальность (иврит)", "a11y": "Доступность (иврит)", "takanon": "Условия (иврит)",
           "promise": ["Всё бесплатно и без рекламы", "Без регистрации", "Данные остаются только в вашем телефоне", "Работает в телефоне и на компьютере"],
           "end": "Автор: Гилад Рахамим Авиад, инвалид ЦАХАЛа с тяжёлым боевым ПТСР. Проект добра (хесед), без цели получить прибыль.",
           "up": "Наверх", "install_t": "Установите на главный экран, как приложение.", "install_b": "Установить", "install_x": "Закрыть", "install_l": "Установка как приложения"},
}
# מסגרת דפי הכלים למוהלים בשפה אחרת (24.11.2026, גל 1): אותה מסגרת כמו בגיור, בלי פנייה לברית מבוגרים
MOHEL_FRAME = {
    "en": {"tools": "Tools for mohels", "wa_text": "Hello Gilad, I saw the tools for mohels. I wanted to write to you: ",
           "share_h": "Know a mohel who could use this? Send them this page.", "share_text": "Free tools for mohels and for families before a brit milah:",
           "feedback": "Something to fix or add? Tell me on WhatsApp", "fb_text": "Hello Gilad, a correction or suggestion about the tools for mohels: "},
    "ru": {"tools": "Инструменты для моэлей", "wa_text": "Здравствуйте, Гилад, я видел(а) страницу инструментов для моэлей. Хотел(а) написать вам: ",
           "share_h": "Знаете моэля, которому это пригодится? Отправьте ему эту страницу.", "share_text": "Бесплатные инструменты для моэлей и для семей перед брит-милой:",
           "feedback": "Что-то исправить или добавить? Напишите мне в WhatsApp", "fb_text": "Здравствуйте, Гилад, исправление или предложение по инструментам для моэлей: "},
}
# אתר הברית להורים (src/layout.html, דף בלי "site") בשפה אחרת – גל 2, 24.11.2026.
# קישור לדף שעוד אין לו גרסה בשפה מוביל לעברית ומסומן "(иврит)" / "(Hebrew)". אין פנייה "תזמינו אותי" (המוהל ששלח את הדף הוא המוהל שלהם).
MOHEL_SITE_FRAME = {
    "en": {"site": "Gilad Rachamim, mohel", "brand": "Gilad Rachamim · mohel", "nav": "Main navigation", "dock": "Quick actions", "heb": "Hebrew",
           "wa_text": "Hello Gilad, I am reading the brit milah pages for parents. I wanted to ask: ",
           "top": [("hachana", "Brit preparation"), ("moed", "Date calculator"), ("madrich", "Parents' guide"), ("hazmana", "Invitation")],
           "cols": [("Brit milah", [("brit-mila", "Brit milah step by step"), ("hachana", "Preparing for the brit"), ("hachana/yom", "The day of the brit"), ("hachana/achrei", "Care after the brit"), ("hachana/keev", "Pain and soothing")]),
                    ("Preparation", [("hachana/kniyot", "Shopping list"), ("hachana/moed", "Brit date and jaundice"), ("hachana/tekes", "Preparing the ceremony"), ("hachana/sandak", "Sandek and honors"), ("hachana/mohel", "How to choose a mohel"), ("hachana/pidyon", "Pidyon haben")]),
                    ("Free tools", [("moed", "Brit date calculator"), ("checklist", "Preparation checklist"), ("madrich", "Guide for parents"), ("hazmana", "Brit invitation"), ("hazmana/brachot", "Blessings for a brit"), ("shirim", "Songs for a brit"), ("dapim", "Printable brit pages")])],
           "contact": "Contact", "wa_label": "(WhatsApp)", "mohalim": "Tools for mohels", "privacy": "Privacy (Hebrew)", "a11y": "Accessibility (Hebrew)", "takanon": "Terms (Hebrew)",
           "end": "Gilad Rachamim Aviad, certified mohel · Jerusalem", "end2": "A brit with all the heart and soul",
           "copy": "© 2026 Gilad Rachamim Aviad · All rights reserved. Do not copy, reproduce or publish content, design or code from the site without written permission.",
           "share_h": "Know a family preparing for a brit? Send them this page.", "share_p": "Everything here is free, with no sign-up and no ads.",
           "share_btn": "Send on WhatsApp", "share_text": "Free brit milah guide for parents:", "fb": "A correction or suggestion? Write to Gilad",
           "fb_text": "Hello Gilad, a correction or suggestion about the brit pages for parents: ", "dock_def": "Parents' guide", "wa": "WhatsApp"},
    "ru": {"site": "Гилад Рахамим, моэль", "brand": "Гилад Рахамим · моэль", "nav": "Главная навигация", "dock": "Быстрые действия", "heb": "иврит",
           "wa_text": "Здравствуйте, Гилад, я читаю страницы о брит-миле для родителей. Хотел(а) спросить: ",
           "top": [("hachana", "Подготовка к брит-миле"), ("moed", "Калькулятор даты"), ("madrich", "Гид для родителей"), ("hazmana", "Приглашение")],
           "cols": [("Брит-мила", [("brit-mila", "Брит-мила шаг за шагом"), ("hachana", "Подготовка к брит-миле"), ("hachana/yom", "День брит-милы"), ("hachana/achrei", "Уход после брит-милы"), ("hachana/keev", "Боль и как успокоить")]),
                    ("Подготовка", [("hachana/kniyot", "Список покупок"), ("hachana/moed", "Дата брит-милы и желтуха"), ("hachana/tekes", "Подготовка церемонии"), ("hachana/sandak", "Сандак и почести"), ("hachana/mohel", "Как выбрать моэля"), ("hachana/pidyon", "Пидьон а-бен")]),
                    ("Бесплатные инструменты", [("moed", "Калькулятор даты брит-милы"), ("checklist", "Список подготовки"), ("madrich", "Гид для родителей"), ("hazmana", "Приглашение на брит-милу"), ("hazmana/brachot", "Поздравления на брит-милу"), ("shirim", "Песни для брит-милы"), ("dapim", "Страницы для печати")])],
           "contact": "Контакты", "wa_label": "(WhatsApp)", "mohalim": "Инструменты для моэлей", "privacy": "Конфиденциальность (иврит)", "a11y": "Доступность (иврит)", "takanon": "Условия (иврит)",
           "end": "Гилад Рахамим Авиад, сертифицированный моэль · Иерусалим", "end2": "Брит-мила от всего сердца и всей души",
           "copy": "© 2026 Гилад Рахамим Авиад · Все права защищены. Не копируйте, не воспроизводите и не публикуйте материалы, дизайн или код сайта без письменного разрешения.",
           "share_h": "Знаете семью, которая готовится к брит-миле? Отправьте им эту страницу.", "share_p": "Здесь всё бесплатно, без регистрации и без рекламы.",
           "share_btn": "Отправить в WhatsApp", "share_text": "Бесплатный гид по брит-миле для родителей:", "fb": "Исправление или предложение? Напишите Гиладу",
           "fb_text": "Здравствуйте, Гилад, исправление или предложение по страницам о брит-миле для родителей: ", "dock_def": "Гид для родителей", "wa": "WhatsApp"},
}
def mohel_lang_href(lang, slug):
    """כתובת דף באתר הברית בשפת הדף אם קיים, אחרת הדף העברי + סימון."""
    s = slug.strip("/")
    if (SRC / "mohel" / lang / s / "index.html").is_file():
        return f"/mohel/{lang}/{s}/", ""
    return f"/mohel/{s}/", f' ({MOHEL_SITE_FRAME[lang]["heb"]})'

def mohel_site_lang(html, meta, lang, url):
    """המסגרת של src/layout.html (אתר הברית) בשפת הדף: מותג, תפריט, שיתוף במקום פנייה, תחתית ותפריט תחתון."""
    from urllib.parse import quote
    f = MOHEL_SITE_FRAME[lang]
    alt = meta.get("alt", {})
    wa = "https://wa.me/972584049049?text=" + quote(f["wa_text"])
    def a(slug, label, cur=""):
        h, mark = mohel_lang_href(lang, slug)
        return f'<a href="{h}"{cur}>{label}{mark}</a>'
    html = html.replace('<meta property="og:site_name" content="גילעד רחמים המוהל">', f'<meta property="og:site_name" content="{f["site"]}">', 1)
    html = re.sub(r'(<a class="brand"[^>]*>.*?<b>)[^<]*(</b>)', lambda m: m.group(1) + f["brand"] + m.group(2), html, count=1, flags=re.S)
    html = html.replace('aria-label="גילעד רחמים המוהל"', 'aria-label="' + f["brand"] + '"', 1)
    langs = "".join(f'<a href="{alt[l]}" hreflang="{l}" lang="{l}"' + (' aria-current="true"' if l == lang else "") + f'>{n}</a>'
                    for l, n in (("he", "עברית"), ("en", "English"), ("ru", "Русский")) if l in alt)
    top = "".join(a(s, t, ' aria-current="page"' if meta.get("nav") == s else "") for s, t in f["top"])
    nav = f'<nav class="topnav" aria-label="{f["nav"]}">{top}<a class="wa" href="{wa}" rel="noopener">{f["wa"]}</a>{langs}</nav>'
    html = re.sub(r'<nav class="topnav" aria-label="[^"]*">.*?</nav>', lambda m: nav, html, count=1, flags=re.S)
    share = "https://wa.me/?text=" + quote(f["share_text"] + " " + url)
    fb = "https://wa.me/972584049049?text=" + quote(f["fb_text"])
    sec = (f'<section id="contact" class="contact no-print" aria-labelledby="contact-h"><div class="wrap"><h2 id="contact-h">{f["share_h"]}</h2><p>{f["share_p"]}</p>'
           f'<div class="actions"><a class="btn btn-gold" href="{share}" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> {f["share_btn"]}</a>'
           f'<a class="btn btn-line" href="{fb}" target="_blank" rel="noopener">{f["fb"]}</a></div></div></section>')
    html = re.sub(r'<section id="contact" class="contact".*?</section>', lambda m: sec, html, count=1, flags=re.S)
    cols = "".join(f'<div><b>{h}</b>' + "".join(a(s, t) for s, t in items) + '</div>' for h, items in f["cols"])
    foot = ('<footer class="site-foot"><div class="cols">' + cols +
            f'<div><b>{f["contact"]}</b><a href="{wa}"><span dir="ltr" style="white-space:nowrap">058-404-9049</span> {f["wa_label"]}</a>'
            f'<a href="mailto:{CONTACT_MAIL}">{CONTACT_MAIL}</a><a href="/kodesh/mohalim/{lang}/">{f["mohalim"]}</a>'
            f'<a href="/mohel/privacy/">{f["privacy"]}</a><a href="/mohel/negishut/">{f["a11y"]}</a><a href="/kelim/takanon/">{f["takanon"]}</a></div></div>'
            f'<div class="end"><span><span lang="he" dir="rtl">בס"ד</span> · {f["end"]}</span><span>{f["end2"]}</span></div>'
            f'<p class="copy">{f["copy"]}</p></footer>')
    html = re.sub(r'<footer class="site-foot">.*?</footer>', lambda m: foot, html, count=1, flags=re.S)
    dh = meta.get("dock_href") or mohel_lang_href(lang, "madrich")[0]
    dock = (f'<nav class="dock" aria-label="{f["dock"]}"><a class="btn btn-gold" href="{wa}">{f["wa"]}</a>'
            f'<a class="btn btn-line" href="{dh}">{meta.get("dock_label") or f["dock_def"]}</a></nav>')
    html = re.sub(r'<nav class="dock" aria-label="[^"]*">.*?</nav>', lambda m: dock, html, count=1, flags=re.S)
    return html

def giur_cta(lang, url):
    """בלוק פנייה לגילעד לברית מילה למבוגרים בסוף כל דף גיור (עברית/אנגלית/רוסית), חוץ מדף הברית עצמו."""
    from urllib.parse import quote
    if "/brit-mila-lager/" in url or "/kodesh/giur/" not in url:
        return ""
    base = {"he": "/kodesh/giur/", "en": "/kodesh/giur/en/", "ru": "/kodesh/giur/ru/"}[lang]
    wa = "https://wa.me/972584049049?text=" + quote(GIUR_WA_TEXT[lang])
    if lang == "he":
        h, pp, b1, b2 = ("צריכים ברית מילה למבוגרים או הטפת דם ברית?",
                         "כתבו לי, גילעד, בווטסאפ ואדאג לכם באהבה: אקשיב, אסביר ואחבר אתכם למוהל מקצועי ומנוסה בקליניקה מסודרת. בלי התחייבות.",
                         "לכתוב לגילעד בווטסאפ", "עוד על ברית מילה בגיור")
    else:
        f = LANG_FRAME[lang]
        h, pp, b1, b2 = f["cta_h"], f["cta_p"], f["cta_wa"], f["cta_more"]
    return (f'<section class="k-sec giur-cta no-print" aria-labelledby="gcta-h"><h2 id="gcta-h">{h}</h2><p>{pp}</p>'
            f'<div class="gr-acts"><a class="gr-btn gold" href="{wa}" rel="noopener" data-gcta="wa">{b1}</a>'
            f'<a class="gr-btn" href="{base}brit-mila-lager/">{b2}</a></div></section>\n')

def tamlul_en_page(html):
    """מסגרת נקייה באנגלית לדפי /kelim/tamlul/en/: בלי חלקים בעברית (חיפוש, נגישות צפה, סרגל תחתון, מעקב ברשתות, התקנה)."""
    base = "/kelim/tamlul/en/"
    nav = (f'<nav class="topnav" aria-label="Main"><a href="{base}">Audio to text</a><a href="{base}ogg-to-text/">OGG to text</a>'
           f'<a href="{base}voice-message-to-text/">Voice messages</a></nav>')
    html = re.sub(r'<nav class="topnav" aria-label="[^"]*">.*?</nav>', lambda m: nav, html, count=1, flags=re.S)
    html = re.sub(r'(<a class="brand"[^>]*>.*?<b>)[^<]*(</b>)', lambda m: m.group(1) + "Free Tools" + m.group(2), html, count=1, flags=re.S)
    html = re.sub(r'<a class="brand" href="/kelim/" aria-label="[^"]*"', f'<a class="brand" href="{base}" aria-label="Free Tools: audio to text"', html, count=1)
    for rx in (r'<a class="hk-sbtn[^>]*>.*?</a>\s*', r'<button class="hk-abtn.*?</button>\s*', r'<div id="hk-search"[^>]*></div>\s*',
               r'<link rel="expect" href="#hk-search"[^>]*>\s*', r'<link rel="stylesheet" href="/assets/search\.css[^"]*">',
               r'<aside class="flw.*?</aside>\s*', r'<section class="fb no-print".*?</section>\s*', r'<nav class="hk-bnav.*?</nav>\s*',
               r'<div class="install-bar".*?</div>\s*',
               r'<script src="/assets/(kurs|hakraa-daf|search|discover|discover2|news-bar|helper|kishur)\.js[^"]*" defer></script>\s*'):
        html = re.sub(rx, "", html, flags=re.S)
    foot = ('<footer class="site-foot ft"><div class="cols">'
            f'<div><b>Transcription</b><a href="{base}">Audio to text</a><a href="{base}ogg-to-text/">OGG to text</a>'
            f'<a href="{base}voice-message-to-text/">Voice message to text</a></div>'
            f'<div><b>Contact</b><a href="mailto:{CONTACT_MAIL}">{CONTACT_MAIL}</a><a href="/kelim/tamlul/" hreflang="he">Hebrew transcription tool</a>'
            '<a href="/kelim/" hreflang="he">All tools (Hebrew)</a><a href="/kelim/pratiut/" hreflang="he">Privacy (Hebrew)</a>'
            '<a href="/kelim/takanon/" hreflang="he">Terms (Hebrew)</a><a href="/kelim/negishut/" hreflang="he">Accessibility (Hebrew)</a></div></div>'
            '<ul class="ft-promise"><li>✓ Free</li><li>✓ No ads</li><li>✓ No sign-up</li></ul>'
            '<div class="end"><span>© 2026 Gilad Rachamim · hakelim.com</span><span><a class="ft-up" href="#" data-ft="up">Back to top ↑</a></span></div></footer>')
    html = re.sub(r'<footer class="site-foot ft".*?</footer>', lambda m: foot, html, count=1, flags=re.S)
    return tamlul_en_names(html)

def tamlul_en_names(html):
    """שמות האתר והיוצר במטא-נתונים של הדפים באנגלית."""
    html = re.sub(r'(<meta property="og:site_name" content=")[^"]*', lambda m: m.group(1) + "Free Tools by Gilad Rachamim", html)
    html = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")[^"]*', lambda m: m.group(1) + "Free Tools", html)
    return html.replace('"name": "גילעד רחמים אביעד"', '"name": "Gilad Rachamim"').replace('"name": "הכלים של גילעד רחמים"', '"name": "hakelim.com"')

def lang_page(html, meta, url):
    """עוטף דף בשפה אחרת: html ltr, וכל המסגרת (תפריט, משוב, תחתית, התקנה) מתורגמת לשפת הדף."""
    from urllib.parse import quote
    lang = meta.get("lang")
    ui = LANG_UI[lang]
    f = LANG_FRAME[lang]
    alt = meta.get("alt", {})
    html = html.replace('<html lang="he" dir="rtl">', f'<html lang="{lang}" dir="ltr">', 1)
    html = html.replace('<meta property="og:locale" content="he_IL">', f'<meta property="og:locale" content="{ui["locale"]}">', 1)
    html = html.replace('<a class="skip" href="#main">דילוג לתוכן</a>', f'<a class="skip" href="#main">{ui["skip"]}</a>', 1)
    html = html.replace('<nav class="crumbs" aria-label="פירורי לחם">', f'<nav class="crumbs" aria-label="{ui["crumbs"]}">', 1)
    if not meta.get("site"):  # אתר הברית להורים (src/layout.html)
        return mohel_site_lang(html, meta, lang, url)
    if "/kelim/tamlul/" in url and lang == "en":  # תמלול באנגלית: לא מסגרת המוהל ולא "המידע נשאר בטלפון"
        return tamlul_en_page(html)
    wa ="https://wa.me/972584049049?text=" + quote(GIUR_WA_TEXT[lang])
    giur = "/kodesh/giur/" in url
    base = f"/kodesh/giur/{lang}/" if giur else f"/kodesh/mohalim/{lang}/"
    if not giur:
        wa = "https://wa.me/972584049049?text=" + quote(MOHEL_FRAME[lang]["wa_text"])
    langs = "".join(f'<a href="{alt[l]}" hreflang="{l}" lang="{l}"' + (' aria-current="true"' if l == lang else "") + f'>{n}</a>'
                    for l, n in (("he", "עברית"), ("en", "English"), ("ru", "Русский")) if l in alt)
    if giur:
        nav = (f'<nav class="topnav" aria-label="{f["navlabel"]}"><a href="{base}">{f["roadmap"]}</a><a href="{base}brit-mila-lager/">{f["brit"]}</a>'
               f'<a href="{wa}" rel="noopener">{f["write"]}</a>{langs}</nav>')
    else:
        mf = MOHEL_FRAME[lang]
        nav = (f'<nav class="topnav" aria-label="{f["navlabel"]}"><a href="{base}">{mf["tools"]}</a>'
               f'<a href="{wa}" rel="noopener">{f["write"]}</a>{langs}</nav>')
    html = re.sub(r'<nav class="topnav" aria-label="[^"]*">.*?</nav>', lambda m: nav, html, count=1, flags=re.S)
    html = re.sub(r'(<a class="brand"[^>]*>.*?<b>)[^<]*(</b>)', lambda m: m.group(1) + f["brand"] + m.group(2), html, count=1, flags=re.S)
    html = html.replace('aria-label="גילעד רחמים המוהל"', 'aria-label="' + f["brand"] + '"', 1)
    html = re.sub(r'<a class="brand-sub"[^>]*>[^<]*</a>', "", html, count=1)
    html = html.replace('aria-label="לדף הראשי של מיזם הכלים"', 'aria-label="' + f["brand_label"] + '"', 1)
    html = html.replace('aria-label="חיפוש כלי"', 'aria-label="' + f["search_label"] + '"', 1)
    full = url
    if giur:
        share = "https://wa.me/?text=" + quote(f["share_text"] + " " + full)
        fb = "https://wa.me/972584049049?text=" + quote(f["fb_text"])
        fbsec = (f'<section class="fb no-print" id="fb"><div class="in"><p class="fb-q">{f["share_h"]}</p>'
                 f'<p><a class="btn btn-gold btn-sm" href="{share}" target="_blank" rel="noopener">💬 {f["share_btn"]}</a></p>'
                 f'<p class="fb-note"><a class="gold" href="{fb}" target="_blank" rel="noopener">{f["feedback"]}</a></p></div></section>')
    else:
        mf = MOHEL_FRAME[lang]
        share = "https://wa.me/?text=" + quote(mf["share_text"] + " " + full)
        fb = "https://wa.me/972584049049?text=" + quote(mf["fb_text"])
        fbsec = (f'<section class="fb no-print" id="fb"><div class="in"><p class="fb-q">{mf["share_h"]}</p>'
                 f'<p><a class="btn btn-gold btn-sm" href="{share}" target="_blank" rel="noopener">💬 {f["share_btn"]}</a></p>'
                 f'<p class="fb-note"><a class="gold" href="{fb}" target="_blank" rel="noopener">{mf["feedback"]}</a></p></div></section>')
    cta = giur_cta(lang, url)
    html = re.sub(r'<section class="fb no-print".*?</section>', lambda m: cta + fbsec, html, count=1, flags=re.S)
    he_a = lambda href, t: f'<a href="{href}">{t}</a>'
    foot = ('<footer class="site-foot ft"><div class="cols">'
            f'<div><b>{f["contact"]}</b><a href="{wa}"><span dir="ltr" style="white-space:nowrap">058-404-9049</span> {f["wa_label"]}</a><a href="mailto:{CONTACT_MAIL}">{CONTACT_MAIL}</a></div>'
            f'<div><b>{f["links"]}</b>{he_a("/mohel/", f["heb"])}{he_a("/kelim/", f["tools"])}{he_a("/mohel/privacy/", f["privacy"])}{he_a("/mohel/negishut/", f["a11y"])}{he_a("/kelim/takanon/", f["takanon"])}</div></div>'
            '<ul class="ft-promise">' + "".join(f"<li>✓ {t}</li>" for t in f["promise"]) + '</ul>'
            f'<div class="end"><span>{f["end"]}</span><span><a class="ft-up" href="#" data-ft="up">{f["up"]} ↑</a></span></div></footer>')
    html = re.sub(r'<footer class="site-foot ft".*?</footer>', lambda m: foot, html, count=1, flags=re.S)
    inst = (f'<div class="install-bar" id="install-bar" role="region" aria-label="{f["install_l"]}" hidden><span data-install-text>📲 {f["install_t"]}</span>'
            f'<button class="btn btn-gold btn-sm" type="button" data-install>{f["install_b"]}</button>'
            f'<button class="x" type="button" data-install-close aria-label="{f["install_x"]}">×</button></div>')
    html = re.sub(r'<div class="install-bar".*?</div>', lambda m: inst, html, count=1, flags=re.S)
    return html

def hreflang(meta):
    alt = meta.get("alt")
    if not alt:
        return ""
    out = "".join(f'<link rel="alternate" hreflang="{l}" href="{BASE}{u}">' for l, u in alt.items())
    return out + (f'<link rel="alternate" hreflang="x-default" href="{BASE}{alt["he"]}">' if "he" in alt else "")
def in_sitemap(meta):
    """דף עם noindex - גם בדגל וגם כשהוכנס ידנית ב-head - לא נכנס למפת האתר.
    גוגל מתריע כשדף במפה חסום ב-noindex (סרץ' קונסול, 16.11.2026)."""
    return not meta.get("noindex") and not re.search(r"<meta[^>]+name=.robots.[^>]*noindex", meta.get("head", ""), re.I)

INDEX = {}
for _p in sorted(SRC.rglob("index.html")):
    _raw = _p.read_text(encoding="utf-8")
    _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _raw, re.S)
    if not _m:
        continue
    _meta = json.loads(_m.group(1))
    if _meta.get("site") in SITES and not _meta.get("noindex"):
        _h1 = re.search(r"<h1[^>]*>(.*?)</h1>", _raw, re.S)
        _name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", _h1.group(1))).strip() if _h1 else ""
        _meta["_name"] = _name or re.split(r"\s[–—|-]\s|:\s", _meta["title"])[0].strip()
        INDEX["/" + _p.relative_to(SRC).as_posix()[:-len("index.html")]] = _meta

def seo_parent(p):
    return p.rstrip("/").rsplit("/", 1)[0] + "/"

def seo_children(p):
    # דפים בשפה אחרת (אנגלית/רוסית, "lang" ב-meta) לא נספרים כילדים של מרכז בשפה אחרת
    lang = INDEX.get(p, {}).get("lang", "he")
    return [c for c in INDEX if c != p and seo_parent(c) == p and c.rstrip("/").rsplit("/", 1)[1] not in SEO_SKIP
            and INDEX[c].get("lang", "he") == lang]

def seo_is_hub(p):
    if INDEX.get(p, {}).get("no_hub"):  # כלי שיש מתחתיו דפי נחיתה (תמלול): נשאר כלי, לא דף מרכז
        return False
    return any(s["home"] == p for s in SITES.values()) or len(seo_children(p)) >= 3

def seo_ld(p, url):
    meta = INDEX.get(p)
    if not meta or p.rstrip("/").rsplit("/", 1)[1] in SEO_SKIP:
        return ""
    site = SITES[meta["site"]]
    desc = meta["description"].replace('"', "״")
    if seo_is_hub(p):
        d = {"@context": "https://schema.org", "@type": "CollectionPage", "name": meta["_name"], "description": desc,
             "url": url, "inLanguage": meta.get("lang", "he"), "isAccessibleForFree": True, "author": SEO_AUTHOR,
             "mainEntity": {"@type": "ItemList", "itemListElement": [
                 {"@type": "ListItem", "position": i, "name": INDEX[c]["_name"], "url": BASE + c}
                 for i, c in enumerate(seo_children(p), start=1)]}}
    else:
        cat = ("GameApplication" if "/chashiva/" in p and "/kita/" not in p
               else "EducationalApplication" if meta["site"] == "limudim" or "/tichnut/" in p
               else "UtilitiesApplication")
        d = {"@context": "https://schema.org", "@type": "WebApplication", "name": meta["_name"], "description": desc,
             "url": url, "inLanguage": meta.get("lang", "he"), "applicationCategory": cat, "operatingSystem": "Any",
             "browserRequirements": LANG_UI.get(meta.get("lang"), {}).get("browser", "דפדפן רגיל בטלפון או במחשב, בלי התקנה."),
             "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "ILS"},
             "author": SEO_AUTHOR, "publisher": SEO_AUTHOR,
             "isPartOf": {"@type": "WebSite", "name": site["name"], "url": BASE + site["home"]}}
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>"

_TNAV = {}
def tool_nav(p):
    """"הכלי הקודם / הבא בתחום" (2.12.2026): קישורים סטטיים לשני הכלים הסמוכים באותו נושא, בסדר הקבוע של הקטלוג."""
    if not _TNAV:
        tp, out = catalog()
        names = {t["id"]: t["n"] for t in tp["topics"]}
        for t in names:
            ts = sorted((x for x in out if x["g"] == t and x["ty"] == "tool" and x["l"] == "he" and not x["sf"]), key=lambda x: (-x["p"], x["n"]))
            for i, x in enumerate(ts):
                if len(ts) > 2:
                    _TNAV[x["u"]] = (names[t], ts[i - 1], ts[(i + 1) % len(ts)])
    r = _TNAV.get(p)
    if not r:
        return ""
    e = lambda x: html_lib.escape(x.get("s") or x["n"], quote=False)
    return (f'<nav class="tnav no-print" aria-label="ניווט בין כלים בתחום {html_lib.escape(r[0], quote=False)}">'
            f'<a class="tn-prev" href="{r[1]["u"]}" rel="prev"><small>הכלי הקודם ב{html_lib.escape(r[0], quote=False)}</small><b>{e(r[1])}</b></a>'
            f'<a class="tn-next" href="{r[2]["u"]}" rel="next"><small>הכלי הבא ב{html_lib.escape(r[0], quote=False)}</small><b>{e(r[2])}</b></a></nav>')

def seo_related(p):
    meta = INDEX.get(p)
    if not meta or meta.get("no_rel") or seo_is_hub(p) or p.rstrip("/").rsplit("/", 1)[1] in SEO_SKIP:
        return ""
    v2 = seo_related_v2(p, meta)
    if v2 is not None:
        return v2
    par = seo_parent(p)
    sibs = sorted(set(seo_children(par)) | {p})
    if len(sibs) < 2:
        return ""
    i = sibs.index(p)
    pick = [sibs[(i + k) % len(sibs)] for k in range(1, min(4, len(sibs) - 1) + 1)]
    def card(c):
        d = INDEX[c]["description"]
        d = d if len(d) <= 95 else d[:95].rsplit(" ", 1)[0].rstrip(" ,.:;–-(") + "…"
        return f'<a href="{c}"><b>{html_lib.escape(INDEX[c]["_name"], quote=False)}</b><span>{html_lib.escape(d, quote=False)}</span></a>'
    ui = LANG_UI.get(meta.get("lang"))
    if ui:
        more = f'<p class="rel-all"><a class="gold" href="{par}">{ui["all"]} “{html_lib.escape(INDEX[par]["_name"], quote=False)}” →</a></p>' if par in INDEX else ""
    else:
        more = f'<p class="rel-all"><a class="gold" href="{par}">לכל הכלים של ״{html_lib.escape(INDEX[par]["_name"], quote=False)}״ ←</a></p>' if par in INDEX else ""
    return ('\n<section class="k-sec rel no-print" aria-labelledby="rel-h">\n  <h2 id="rel-h">' + (ui["rel"] if ui else "עוד כלים בחינם שאולי יעזרו") + '</h2>\n  <div class="dom">'
            + "".join(card(c) for c in pick) + f"</div>\n  {more}\n</section>\n")

# ---------- מפת האתר לאנשים (/mapa/): כל הדפים שבמפת האתר, לפי אתר ותחום. נוצרת בכל build, אז לא מתיישנת ----------
# גילעד (17.11.2026): "כדאי את הדפים המרכזיים שמפנים לכל האתר כמו הדף הראשי או המפה". בדף: {{mapa}} במקום הרשימה.
MAPA_SITES = [("kelim", "/kelim/"), ("kodesh", "/kodesh/"), ("limudim", "/limudim/"), ("kesef", "/kesef/"), ("bait", "/bait/"),
              ("esek", "/esek/"), ("nefesh", "/nefesh/"), ("mohel", "/mohel/")]
def mapa_html():
    items = []
    for _p in sorted(SRC.rglob("*.html")):
        _raw = _p.read_text(encoding="utf-8")
        _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _raw, re.S)
        if not _m:
            continue
        _meta = json.loads(_m.group(1))
        if not in_sitemap(_meta) or _meta.get("no_mapa"):
            continue
        rel = _p.relative_to(SRC).as_posix()
        u = "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)
        if u == "/mapa/":
            continue
        _h1 = re.search(r"<h1[^>]*>(.*?)</h1>", _raw, re.S)
        name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", _h1.group(1))).strip() if _h1 else ""
        name = name or re.split(r"\s[–—|]\s|:\s", _meta["title"])[0].strip()
        items.append((u, name))
    names = dict(items)
    out, used = [], set()
    for key, home in MAPA_SITES:
        mine = [(u, n) for u, n in items if u.startswith(home)]
        if not mine:
            continue
        used.update(u for u, _ in mine)
        title = SITES[key]["name"] if key in SITES else "אתר המוהל – ברית מילה"
        groups = {}
        for u, n in mine:
            seg = u[len(home):].split("/")[0]
            groups.setdefault(seg, []).append((u, n))
        loose = [it for s, g in groups.items() for it in g if s == "" or len(g) < 2]
        sid = "m-" + key
        out.append(f'<section class="mp-site" aria-labelledby="{sid}"><h2 id="{sid}"><a href="{home}">{html_lib.escape(title, quote=False)}</a> <small>{len(mine)} דפים</small></h2>')
        if loose:
            out.append('<ul class="mp-list">' + "".join(f'<li><a href="{u}">{html_lib.escape(n, quote=False)}</a></li>' for u, n in loose) + "</ul>")
        for seg, g in groups.items():
            if seg == "" or len(g) < 2:
                continue
            dhome = home + seg + "/"
            # תחום בלי דף אב (למשל תחום שיש בו רק en/ru): שם הדף הראשון, בלי קישור שמוביל ל-404
            dname = names.get(dhome, g[0][1])
            dhead = html_lib.escape(dname, quote=False)
            if dhome in names:
                dhead = f'<a href="{dhome}">{dhead}</a>'
            out.append(f'<details class="mp-dom" open><summary>{dhead} <small>{len(g)}</small></summary><ul class="mp-list">'
                       + "".join(f'<li><a href="{u}">{html_lib.escape(n, quote=False)}</a></li>' for u, n in g if u != dhome) + "</ul></details>")
        out.append("</section>")
    rest = [(u, n) for u, n in items if u not in used]
    if rest:
        out.append('<section class="mp-site" aria-labelledby="m-od"><h2 id="m-od">עוד דפים</h2><ul class="mp-list">'
                   + "".join(f'<li><a href="{u}">{html_lib.escape(n, quote=False)}</a></li>' for u, n in rest) + "</ul></section>")
    fresh = ('<section class="mp-site" aria-labelledby="m-new"><h2 id="m-new">חדש באתר</h2><ul class="mp-list">'
             + "".join(f'<li><a href="{u}">{html_lib.escape(names.get(u, n), quote=False)}</a></li>' for u, n, _ in latest_pages()) + "</ul></section>")
    return f'<p class="mp-count">{len(items)} דפים באתר, כולם בחינם.</p>\n' + fresh + "\n" + "\n".join(out)

# ---------- "בחינם, ללא הגבלה ובלי פרסומות": פס קטן בראש כל דף בתתי-האתרים ----------
# גילעד (11.11.2026): "אצלי זה גם בחינם גם ללא הגבלה וגם בלי פרסומות!! רק מרצון של חסד!!"
# ועל כלים עם מכסה: "מי שיהיה טיפה שותף זה יהיה לו ללא הגבלה אז כן זה נכון שאני כותב ללא הגבלה!!"
# CHESED_PARTNER = כלי עם מכסה שיש בו מסלול שותפות שפותח אותה -> "ללא הגבלה" + שורה על שותפים.
# CHESED_NO_PATH = כלי עם מכסה בלי מסלול שותפות (עדיין) -> בלי "ללא הגבלה". כשמוסיפים לו קוד שותף ב-Worker: להעביר ל-CHESED_PARTNER.
# הגנה מספאם (X פעולות ברצף) או משחק יומי היא לא מכסה.
# תמלול ווידאו-שיעור יצאו מכאן (11.11.2026): בלי הגבלה לכולם, אחרי 60 דקות לחיצה אחת "להמשיך לתמלל".
CHESED_PARTNER = {
    "/kelim/shir/karaoke/": "5 שירים חדשים ביום; שותפות בבוט = ללא הגבלה",
    "/kelim/tochen/chaye/": "2 החייאות ביום; קוד שותף (partner_codes.py) = ללא הגבלה",
    "/kelim/shir/clip/": "kelim-shir PER_IP 40; x-kelim-partner = ללא הגבלה",
    "/kelim/shir/haklata/": "kelim-shir",
    "/kelim/shir/lachan/": "kelim-shir",
    "/kelim/shir/milim/": "kelim-shir",
    "/kelim/tochen/studio/": "kelim-studio PER_IP 40; x-kelim-partner",
    "/limudim/poter/": "limudim-poter PER_IP 12; x-kelim-partner",
    "/limudim/machberet/": "limudim-poter; x-kelim-partner",
    "/kelim/miluim/gibush/": "7 ימים בחינם; קוד שותף (18 ₪) פותח את כל המסלול, הספר וההקלטה – Worker kelim-gibush",
}
CHESED_NO_PATH = {}  # כרגע ריק: לכל הכלים עם מכסה יש קוד שותף (11.11.2026)
CHESED_SKIP = SEO_SKIP | {"404"}
# קוד שותף אחד לכל הכלים עם מכסה: נשמר ב-localStorage 'kelim-partner' (kelim.js), הכלים שולחים אותו בכותרת x-kelim-partner
# פס "החדשות ב-3 דקות" (18.11.2026, תוכנית העצמת החדשות): בדף הבית של הכלים ובדפים הנצפים ביותר לפי GA4 (21.10–18.11).
# פס דק ורגוע בראש התוכן, לא קופץ ולא מסתיר, בלי כותרות חדשות (רוגע בדפי הכלים). news-bar.js ממלא רק את שם המהדורה והשעה.
NEWSBAR_PAGES = {"/kelim/", "/kodesh/", "/kelim/tamlul/", "/kodesh/mohalim/", "/kelim/shikum/", "/kelim/machshev/fax/",
                 "/kelim/machshev/chatima/", "/limudim/dapim/", "/kelim/kehila/trempim/", "/kodesh/mohalim/bli-atar/",
                 "/kodesh/kartis/", "/kelim/tochen/tirgum/"}
NEWSBAR_URL = "/kelim/machshev/chadashot/?utm_source=home"
NEWSBAR_HTML = ('<aside class="newsbar no-print" data-newsbar aria-label="החדשות ב-3 דקות">'
                f'<a class="nb-main" href="{NEWSBAR_URL}" data-nb="open"><span class="nb-ic" aria-hidden="true">📰</span>'
                '<span class="nb-txt"><b>החדשות ב-3 דקות</b> <span class="nb-ed" data-nb-ed>המהדורה האחרונה</span>'
                '<span class="nb-sub">5 נקודות רגועות, 3 פעמים ביום</span></span><span class="nb-go" aria-hidden="true">←</span></a>'
                f'<a class="nb-bell" href="{NEWSBAR_URL}#nw-push" data-nb="bell" aria-label="לקבל התראה כשהסיכום יוצא">🔔<span class="nb-bell-t"> לקבל התראה</span></a></aside>')


# דפים שבהם הפס העונתי (discover.js) מוטמע מיד אחרי פס החדשות, כדי שלא ידחוף את הכותרת אחרי הטעינה (CLS)
HUB_INLINE = {"/kodesh/"}
# תמונות הפתיחה של סרטונים נטענות בכל האתר רק כשמתקרבים אליהן (lazy_posters, assets/lazy-poster.js).
# חריגים: בדפים האלה הסרטון כבר במסך הראשון בטלפון (412px), ודחייה תאט את מה שרואים. דף כזה חדש – להוסיף לכאן.
EAGER_POSTERS = {"/kelim/chashiva/kita/horim/", "/kelim/chashiva/kita/more/", "/kelim/claude/kurs/",
                 "/kelim/hitkadmut/", "/kelim/shipurim/", "/kodesh/mohalim/bli-atar/",
                 "/limudim/kita/horim/", "/limudim/kita/makren/", "/limudim/kita/talmidim/"}


def news_bar(url_path):
    bar = NEWSBAR_HTML if url_path in NEWSBAR_PAGES else ""
    if url_path in HUB_INLINE:
        bar += "<script>" + (ROOT / "assets" / "discover.js").read_text(encoding="utf-8") + "</script>"
    return bar


CHESED_CODE = ('<details class="chesed-p"><summary>🤝 יש לי קוד שותף</summary><label>קוד השותף שקיבלתי '
               '<input type="text" inputmode="numeric" dir="ltr" maxlength="12" autocomplete="off" placeholder="123-45678" data-partner-code></label>'
               '<span class="chesed-ok" data-partner-ok hidden>✓ נשמר. תודה שאתם שותפים ❤ ללא הגבלה בכל הכלים.</span>'
               '<span>הקוד נשמר רק בטלפון הזה. <a class="gold" href="/kelim/#litmoch">איך נהיים שותפים?</a></span></details>')
CHESED_SUB = "הרבה כלים כאלה ברשת מוגבלים ומלאים בפרסומות. כאן לא, מתוך רצון לעשות חסד."

def chesed_band(p, meta):
    if meta.get("noindex") or meta.get("no_chesed") or p.rstrip("/").rsplit("/", 1)[-1] in CHESED_SKIP:
        return ""
    nop = lambda c: any(c.startswith(l) for l in CHESED_NO_PATH)
    below = [c for c in INDEX if c != p and c.startswith(p)]
    if nop(p) or (below and 2 * sum(map(nop, below)) >= len(below)):  # מכסה בלי מסלול שותפות, או מרכז שרוב הכלים בו כאלה
        chips, sub = ["בחינם", "בלי פרסומות", "בלי הרשמה"], "הרבה כלים כאלה ברשת עולים כסף ומלאים בפרסומות. כאן לא, מתוך רצון לעשות חסד."
    elif any(p.startswith(l) for l in CHESED_PARTNER):
        chips, sub = ["בחינם", "ללא הגבלה", "בלי פרסומות"], "לכולם מכסה בחינם<span class=\"no-app\">, ולשותפים במיזם ללא הגבלה</span>. בלי פרסומות, מתוך רצון לעשות חסד."
    elif any(map(nop, below)):  # דף מרכז שיש מתחתיו כלי כזה
        chips, sub = ["הכול בחינם", "בלי פרסומות", "רוב הכלים ללא שום הגבלה"], CHESED_SUB
    else:
        chips, sub = ["בחינם", "ללא הגבלה", "בלי פרסומות"], CHESED_SUB
    if not meta.get("_login"):  # שער המקום הראשון (17.11.2026): בכל דף כתוב במפורש "בלי הרשמה"; לא בדף עם כניסת גוגל
        sub = sub.replace("בלי פרסומות, מתוך", "בלי הרשמה ובלי פרסומות, מתוך") if "בלי פרסומות, מתוך" in sub else sub.replace("כאן לא, מתוך", "כאן לא, וגם בלי הרשמה – מתוך")
    ui = LANG_UI.get(meta.get("lang"))
    if ui:
        return ('<div class="chesed no-print" role="note"><p class="chesed-t">' + "".join(f"<b>✓ {c}</b>" for c in ui["chips"])
                + f'</p><p class="chesed-s">{ui["sub"]}</p></div>')
    box = CHESED_CODE if any(p.startswith(l) for l in CHESED_PARTNER) and not p.startswith("/kelim/shir/karaoke/") else ""  # בקריוקי השותפות בתוך הבוט
    return ('<div class="chesed no-print" role="note"><p class="chesed-t">' + "".join(f"<b>✓ {c}</b>" for c in chips)
            + f'</p><p class="chesed-s">{sub}</p>{box}</div>')

# הפניה שקטה לקורס אחרי כל כלי (24.11.2026, גילעד: "הכלי האולטימטיבי שיבנה עבורכם את כל הכלים... חלק מהמיזם").
# שורה אחת, בלי חלון קופץ ובלי חסימה; no-app = לא מופיעה באפליקציות Play. אין בדפי noindex, מצוקה, תפילה, גיור, אבל וזכרון.
# מתג ביטול לדף: "no_kurs": true. הסיבות לכל החרגה: דף שנקרא בזמן טקס/אבל/מצוקה, או דף שהוא עצמו מכירה/מרכז.
KURS_SKIP_PREFIX = ("/nefesh/", "/mohel/", "/kodesh/giur/", "/kodesh/azkara/", "/kodesh/kaddish/", "/kodesh/yahrzeit/", "/kodesh/tziyud/",
                    "/kodesh/boker/", "/kodesh/mincha/", "/kodesh/arvit/", "/kodesh/musaf-chol-hamoed/", "/kodesh/musaf-rosh-chodesh/",
                    "/kodesh/havdala/", "/kodesh/kiddush/", "/kodesh/birkat-hamazon/", "/kodesh/brachot/", "/kodesh/brachon/",
                    "/kodesh/nishmat-kol-chai/", "/kodesh/modeh-ani/", "/kodesh/hodaot/", "/kodesh/misheberach/", "/kodesh/tehillim/",
                    "/kodesh/dapei-tefila/", "/kodesh/tefilat-haderech/", "/kodesh/shut/", "/kodesh/tefillin/", "/kodesh/tahara/",
                    "/kelim/claude/kurs/", "/kelim/claude/shutafim/", "/claude-kvutza/", "/kelim/shutafim/", "/kelim/pratiut/", "/kelim/takanon/", "/kelim/negishut/",
                    "/kelim/bakasha/", "/kelim/katalog/", "/kelim/shipurim/")
KURS_SKIP_EXACT = {"/kelim/"}  # דף הבית והקטלוג מקבלים מקטע משלהם, לא פס
KURS_BAND = ('<aside class="kurs-band no-print no-app" aria-label="ללמוד לבנות כלים"><p>את הכלי הזה בניתי עם Claude, בלי להיות מתכנת. '
             'רוצים לבנות כלי כזה בעצמכם? <a href="/kelim/claude/kurs/?utm_source=tool" data-kurs="band">להכיר את הקורס ←</a></p></aside>')


def kurs_band(p, meta):
    if meta.get("noindex") or meta.get("no_kurs") or meta.get("no_chesed") or meta.get("lang") or p in KURS_SKIP_EXACT:
        return ""
    if p.startswith(KURS_SKIP_PREFIX) or p.rstrip("/").rsplit("/", 1)[-1] in CHESED_SKIP:
        return ""
    return KURS_BAND


# בלוק אישי מהמייסד בסוף כל דף (3.12.2026, גילעד: "נימה אישית ממני מייסד המיזם מה עומד מאחוריו וזה למה גם כל הכלים בחינם").
# HTML סטטי בלי JS חדש; הלחיצות נספרות ב-kurs.js (founder_click). מתג כללי FOUNDER_ON, ולדף בודד "no_founder": true.
# אין בדפי guest ו-noindex. הקוד #atar-<tool> בסוף הודעת הווטסאפ מזהה שזו מילה טובה מהאתר - אין חובה לענות.
FOUNDER_ON = True
FOUNDER_TXT = {
    "he": {"h": "למה הכול כאן בחינם",
           "p1": "אני גילעד, נכה צה״ל, הלום קרב קשה. אחרי הפציעה במלחמה גם היום-יום הפשוט נהיה לי קשה. בעזרת Claude בניתי לעצמי כלים קטנים שהחזירו לי את היום-יום. כשראיתי כמה זה עוזר, החלטתי לפתוח הכול לכולם: בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. מיזם חסד, בלי כוונת רווח.",
           "p2": "אני בונה את הכול לבד, ולא תמיד יש לי כוח לענות. אבל כל מילה טובה אני קורא, והיא מחזקת אותי יותר ממה שנדמה לכם.",
           "follow": "גם מעקב הוא שותפות במיזם, בלי לשלם שקל", "follow_names": ("יוטיוב", "אינסטגרם", "פייסבוק"),
           "praise": "💚 לשלוח לגילעד מילה טובה", "ask": "🛠 חסר לכם כלי? אבנה אותו",
           "note": "אין צורך לחכות לתשובה. המילה שלכם כבר עשתה את שלה 💚",
           "wa_tool": 'גילעד, השתמשתי ב"{name}" באתר הכלים ורציתי להגיד תודה. מה שאתה עושה בשביל כולם, מתוך מה שעברת, מחזק ומרגש 💚 (#atar-{code})',
           "wa_gen": "גילעד, אני משתמש/ת באתר הכלים ורציתי להגיד תודה. מה שאתה עושה בשביל כולם, מתוך מה שעברת, מחזק ומרגש 💚 (#atar-{code})"},
    "en": {"h": "Why everything here is free",
           "p1": "I'm Gilad, a disabled IDF veteran living with severe combat PTSD. After I was wounded in the war, even simple everyday life became hard. With Claude I built myself small tools that gave me back my day-to-day. When I saw how much they helped, I decided to open everything to everyone: free, no limits, no sign-up, no ads. A non-profit project of kindness (chesed).",
           "p2": "I build everything on my own, and I don't always have the strength to reply. But I read every kind word, and it strengthens me more than you'd think.",
           "follow": "Following is also partnering in the project, without paying a thing", "follow_names": ("YouTube", "Instagram", "Facebook"),
           "praise": "💚 Send Gilad a kind word", "ask": "🛠 Missing a tool? I'll build it",
           "note": "No need to wait for a reply. Your words have already done their part 💚",
           "wa_tool": 'Gilad, I used "{name}" on the tools site and wanted to say thank you. What you do for everyone, out of what you went through, is moving and strengthening 💚 (#atar-{code})',
           "wa_gen": "Gilad, I use the tools site and wanted to say thank you. What you do for everyone, out of what you went through, is moving and strengthening 💚 (#atar-{code})"},
    "ru": {"h": "Почему здесь всё бесплатно",
           "p1": "Я Гилад, инвалид ЦАХАЛа с тяжёлой боевой травмой (ПТСР). После ранения на войне даже простая повседневная жизнь стала мне трудна. С помощью Claude я построил себе небольшие инструменты, которые вернули мне повседневность. Когда я увидел, как это помогает, я решил открыть всё для всех: бесплатно, без ограничений, без регистрации, без рекламы. Проект добра (хесед), без цели наживы.",
           "p2": "Я делаю всё сам, и у меня не всегда есть силы отвечать. Но каждое доброе слово я читаю, и оно укрепляет меня больше, чем вам кажется.",
           "follow": "Подписка — это тоже партнёрство в проекте, и платить ничего не нужно", "follow_names": ("YouTube", "Instagram", "Facebook"),
           "praise": "💚 Отправить Гиладу доброе слово", "ask": "🛠 Не хватает инструмента? Я его сделаю",
           "note": "Не нужно ждать ответа. Ваше слово уже сделало своё дело 💚",
           "wa_tool": 'Гилад, я воспользовался(ась) «{name}» на сайте инструментов и хотел(а) сказать спасибо. То, что ты делаешь для всех, после всего пережитого, трогает и укрепляет 💚 (#atar-{code})',
           "wa_gen": "Гилад, я пользуюсь сайтом инструментов и хотел(а) сказать спасибо. То, что ты делаешь для всех, после всего пережитого, трогает и укрепляет 💚 (#atar-{code})"},
}


# מתנה לכל שותף במיזם (7.12.2026, גילעד: "לא משנה כמה הוא שותף הוא יקבל מתנה שווה"). משפט אחד קבוע, צמוד לבלוק המייסד.
# הודעת הווטסאפ מתחילה ב"שותף" ומסתיימת בקוד #shutaf-<מקום> - כך lead_reply.py מזהה שותף חדש.
SHUTAF_GIFT = {
    "he": {"t": "כל שותף במיזם, בכל סכום, מקבל ממני מתנה שווה: כתבו לי בווטסאפ את המילה שותף.", "btn": "🎁 לכתוב לי: שותף"},
    "en": {"t": "Every partner in the project, with any amount, gets a worthwhile gift from me: send me the word שותף (partner) on WhatsApp.", "btn": "🎁 Send me: partner"},
    "ru": {"t": "Каждый партнёр проекта, с любой суммой, получает от меня достойный подарок: напишите мне в WhatsApp слово שותף (партнёр).", "btn": "🎁 Написать: партнёр"},
}


def shutaf_wa(code):
    return "https://wa.me/972584049049?text=" + quote(f"שותף 💚 הצטרפתי כשותף במיזם הכלים (#shutaf-{code})")


# "קשר לחיים": סולם ההכנסה בתחתית כל דף שידוכים (7.12.2026) - כלי האירועים ("מהכרטיס עד החופה") ושותפים במיזם.
# בלי מנוי ובלי פרסומות. הלחיצות נספרות ב-assets/shiduchim.js (sh_chupa_click, sh_shutaf_click). קוד המקור: #shutaf-kesher.
def kesher_band(p, meta):
    if not p.startswith("/kelim/shiduchim/") or meta.get("noindex"):
        return ""
    return ('<section class="k-sec sh-ladder no-print" aria-labelledby="sh-chupa-h"><h2 id="sh-chupa-h">מהכרטיס עד החופה</h2>'
            '<p>כשיגיע ה"כן", הכלים לאירוע כבר מחכים:</p><div class="actions">'
            '<a class="btn btn-line" href="/kelim/eruim/hazmana/erusin/">הזמנה לאירוסין</a>'
            '<a class="btn btn-line" href="/kelim/eruim/hazmana/chatuna/">הזמנה לחתונה</a>'
            '<a class="btn btn-line" href="/kelim/eruim/ishurim/">אישורי הגעה</a>'
            '<a class="btn btn-line" href="/kelim/eruim/hazmana/sheva-brachot/">שבע ברכות</a></div></section>'
            '<section class="k-sec sh-ladder no-print no-app" aria-labelledby="sh-shutaf-h"><h2 id="sh-shutaf-h">שותפים במיזם ומתנה שווה</h2>'
            f'<div class="sh-note">{SHUTAF_GIFT["he"]["t"]} כך האתר נשאר בחינם לכל מי שמחפש להתחתן. מיזם חסד, בלי כוונת רווח.</div><div class="actions">'
            '<a class="btn btn-gold" href="/kelim/shutafim/" data-sh="shutaf">להיות שותפים במיזם</a>'
            f'<a class="btn btn-line" href="{shutaf_wa("kesher")}" target="_blank" rel="noopener" data-sh="shutaf">{SHUTAF_GIFT["he"]["btn"]}</a></div></section>')


# מעקב ברשתות כשותפות בלי כסף (8.12.2026). לא קושרים אליו את SHUTAF_GIFT: יוטיוב ומטא אוסרות תגמול על מעקב.
# אותה שורה כתובה ידנית גם ב-src/pages/kelim/shutafim/. המדידה: founder_click ב-kurs.js, placement=follow_<רשת>.
FOLLOW_LINKS = (("youtube", "https://www.youtube.com/channel/UCOvIQu0Ha6vUeegvR-vK6-Q?sub_confirmation=1"),
                ("instagram", "https://www.instagram.com/hakelim.gilad/"),
                ("facebook", "https://www.facebook.com/1394494510419888"))


def follow_row(t):
    btns = "".join(f'<a class="btn btn-line" href="{url}" target="_blank" rel="noopener" data-founder="follow_{net}">{name}</a>'
                   for (net, url), name in zip(FOLLOW_LINKS, t["follow_names"]))
    return f'<p class="follow-h">{t["follow"]}</p><div class="follow-row">{btns}</div>'


def founder_block(p, meta):
    if not FOUNDER_ON or meta.get("guest") or meta.get("noindex") or meta.get("no_founder") or p.startswith("/mohel/"):
        return ""
    t = FOUNDER_TXT.get(meta.get("lang") or "he")
    if not t:
        return ""
    tool = meta.get("tool") or ""
    code = re.sub(r"[^a-z0-9_-]", "", (tool or p.strip("/").replace("/", "-") or "home").lower()) or "home"
    crumbs = meta.get("crumbs") or []
    name = crumbs[-1][0] if crumbs and crumbs[-1] and crumbs[-1][0] else ""
    is_hub = not name or tool.endswith("_home") or seo_is_hub(p) or p.startswith("/kelim/bakasha/")
    msg = (t["wa_gen"] if is_hub else t["wa_tool"]).format(name=name.replace('"', "״"), code=code)
    praise = (f'<a class="btn btn-gold" href="https://wa.me/972584049049?text={quote(msg)}" target="_blank" rel="noopener" '
              f'data-founder="praise">{t["praise"]}</a>')
    ask = "" if p.startswith("/kelim/bakasha/") else f'<a class="btn btn-line" href="/kelim/bakasha/?utm_source=founder" data-founder="bakasha">{t["ask"]}</a>'
    g = SHUTAF_GIFT[meta.get("lang") or "he"]
    gift = (f'<p class="founder-gift">{g["t"]}</p><div class="founder-btns"><a class="btn btn-line" href="{shutaf_wa(code)}" '
            f'target="_blank" rel="noopener" data-shutaf-wa="{code}">{g["btn"]}</a></div>')
    if p.startswith("/kelim/shiduchim/"):  # שם המתנה לשותף כבר בבלוק של kesher_band
        gift = ""
    return (f'<section class="founder-band no-print no-app" aria-labelledby="founder-h"><h2 id="founder-h">{t["h"]}</h2>'
            f'<p>{t["p1"]}</p><p>{t["p2"]}</p>{follow_row(t)}<div class="founder-btns">{praise}{ask}</div>'
            f'<p class="founder-note">{t["note"]}</p>{gift}</section>')


# סרטון הדמיה + פרוספקט לשיתוף (14.11.2026, גילעד: "סרטוני הדמיה באתר לכל כלי... ודף פרוספקט מעוצב לכל כלי שאפשר לשתף").
# נוצרים ב-tools/demo_video/render.py לתוך assets/demo/<tool>.*; כשהקבצים קיימים הבלוק נכנס לבד אחרי ה-header של דף הכלי,
# או במקום <!--demo--> אם הדף שם אותו במקום אחר. המפרט (שם, תיאור, משך) נקרא מ-tools/demo_video/specs/<tool>.json.
DEMO_DIR = ROOT / "assets" / "demo"
DEMO_SPECS = ROOT / "tools" / "demo_video" / "specs"

NO_DEMO_VIDEO = {"/kelim/", "/kelim/apps/"}

def demo_block(meta, url):
    tool = meta.get("tool", "")
    if not tool or not media.exists(f"/assets/demo/{tool}.mp4"):  # קיים כאן או במאגר המדיה (tools/media.py)
        return "", ""
    sp = DEMO_SPECS / f"{tool}.json"
    if not sp.exists():
        sp = DEMO_SPECS / "auto" / f"{tool}.json"  # מפרט שנוצר אוטומטית מתוכן הדף (autospec.py)
    spec = json.loads(sp.read_text(encoding="utf-8")) if sp.exists() else {}
    dur = spec.get("duration") or sum(s.get("dur", 0) for s in spec.get("scenes", [])) or 45
    wide = spec.get("wide")  # סרטון הדרכה לרוחב (16:9), למשל צילומי מסך של מחשב
    name = spec.get("name", "ככה זה עובד")
    yt = spec.get("youtube", "")  # קישור לסרטון ביוטיוב (Shorts) – כפתור צפייה + sameAs ב-VideoObject
    v, poster = f"/assets/demo/{tool}.mp4", f"/assets/demo/{tool}.jpg"
    post, status = f"/assets/demo/{tool}-post.png", f"/assets/demo/{tool}-status.png"
    has_fl = media.exists(post)
    share_txt = meta.get("og_title", meta["title"]).split(" | ")[0]
    fl = (f'<details class="dv-fl"><summary>📄 פרוספקט לשיתוף – תמונה אחת שמסבירה הכול</summary>'
          f'<a href="{post}" target="_blank" rel="noopener"><img src="{post}" alt="פרוספקט: {html_lib.escape(name)}" loading="lazy" width="1080" height="1350"></a>'
          f'<div class="dv-acts"><button type="button" class="btn btn-gold" data-dv-share="{post}" data-dv-kind="flyer">💌 לשלוח את הפרוספקט</button>'
          f'<a class="btn btn-line" href="{post}" download data-dv-dl="flyer">⬇️ להורדה (פוסט)</a>'
          + (f'<a class="btn btn-line" href="{status}" download data-dv-dl="status">⬇️ להורדה (סטטוס)</a>' if media.exists(status) else "")
          + '</div></details>') if has_fl else ""
    # גילעד 15.11.2026: "הכל באהבה ממיזם הכלים... מיזם חינמי כדי להנגיש... לא הכל זה כסף!!" (בכלים רגישים בלי בקשת כסף)
    soft = re.search(r"^/nefesh/|azkara|avel|shiva|levaya|kadish|rega|tmicha", url.replace(BASE, ""))
    help_row = ('<p class="dv-help">💛 <b>באהבה ממיזם הכלים של גילעד רחמים</b> · מיזם חינמי להנגשה. לא הכול זה כסף: '
                + ('מכירים מישהו שזה יעזור לו? שלחו לו את הדף.' if soft else
                   '<a href="/kelim/#truma">רעיון, תוכן או עזרה בהפצה</a>, או <a href="/kelim/#litmoch">שותפות במיזם</a>.') + '</p>')
    # "replace_demo" ב-madrichim.json: מדריך היוטיוב מחליף את סרטון ההדגמה הישן בדף הכלי; הפרוספקט לשיתוף נשאר
    mdr = MADRICHIM.get(tool) or {}
    old = not (mdr.get("replace_demo") and mdr.get("youtube") and not meta.get("lang") and BASE + mdr.get("page", "") == url)
    old = old and (bool(meta.get("lang")) or url.replace(BASE, "") not in VIDEOS_BY_PAGE or url.replace(BASE, "") == "/kelim/shir/karaoke/")  # סרטון יוטיוב חדש בדף מחליף את ההדגמה הישנה
    old = old and url.replace(BASE, "") not in NO_DEMO_VIDEO  # בדף יש כבר סרטון ידני אחר – בלי כפילות (1.12.2026)
    video = (
        f'<video class="dv-video{' dv-wide' if wide else ''}" controls playsinline preload="none" poster="{poster}" width="{1280 if wide else 720}" height="{720 if wide else 1280}" aria-label="{html_lib.escape(spec.get("description", name))}" data-dv-play="{tool}">'
        f'<source src="{v}" type="video/mp4"></video>'
        f'<div class="dv-acts"><button type="button" class="btn btn-gold" data-dv-share="{v}" data-dv-kind="video">💌 לשלוח את הסרטון לחבר</button>'
        f'<a class="btn btn-line" href="{v}" download data-dv-dl="video">⬇️ להורדת הסרטון</a>'
        + (f'<a class="btn btn-line" href="{html_lib.escape(yt)}" target="_blank" rel="noopener" data-dv-dl="youtube">▶️ לצפייה ביוטיוב</a>' if yt else '')
        + '</div>')
    blk = (
        '<style>.dv-sec .dv-video{display:block;width:100%;max-width:20rem;aspect-ratio:9/16;height:auto;margin:.6rem auto 0;border-radius:1.2rem;background:#0e1628;box-shadow:0 8px 30px rgba(0,0,0,.35)}'
        '.dv-sec .dv-video.dv-wide{max-width:100%;aspect-ratio:16/9;border-radius:.8rem}'
        '.dv-acts{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.9rem}.dv-acts .btn{font-size:.95rem}'
        '.dv-fl{margin-top:1rem}.dv-fl summary{cursor:pointer;color:var(--gold);font-weight:700;text-align:center}'
        '.dv-fl img{display:block;width:100%;max-width:24rem;height:auto;margin:.8rem auto 0;border-radius:1rem}'
        '.dv-help{text-align:center;font-size:.95rem;margin-top:1rem;color:var(--muted,inherit)}</style>'
        f'<section class="k-sec dv-sec no-print" aria-labelledby="dv-h"><h2 id="dv-h">{"🎬 " + html_lib.escape(name) if old else "💌 לשתף את הכלי"}</h2>'
        f'{video if old else ""}{fl}{help_row}'
        f'<script>window.DV_SHARE={json.dumps({"tool": tool, "text": share_txt, "url": url}, ensure_ascii=False)}</script>'
        '<script src="/assets/demo-share.js" defer></script></section>')
    ld = json.dumps({"@context": "https://schema.org", "@type": "VideoObject", "name": name,
                     "description": spec.get("description", meta["description"]),
                     "thumbnailUrl": [BASE + poster], "contentUrl": BASE + v,
                     "uploadDate": spec.get("upload", "2026-11-14T12:00:00+02:00"), "duration": f"PT{round(dur)}S",
                     "inLanguage": "he", "publisher": {"@type": "Person", "name": "גילעד רחמים", "url": BASE + "/kelim/"},
                     **({"sameAs": yt} if yt else {})}, ensure_ascii=False)
    return blk, f'<script type="application/ld+json">{ld}</script>' if old else ""

def insert_demo(content, blk):
    if not blk:
        return content.replace("<!--demo-->", "")
    if "<!--demo-->" in content:
        return content.replace("<!--demo-->", blk, 1)
    if "<!--seo-txt-->" in content:  # כלי או דף תחום: הכלי/הכרטיסים קודם, הסרטון לפני ההסברים
        return content.replace("<!--seo-txt-->", blk + "<!--seo-txt-->", 1)
    i = content.find("</header>")
    return content[: i + 9] + blk + content[i + 9:] if i >= 0 else blk + content

# "עוד באותו נושא" (29.11.2026): בכל קבוצה (שפה + תחום עליון) הדפים מסודרים לפי כתובת, וכל דף מקשר ל-10 הבאים אחריו
# במעגל. כך כל דף ציבורי מקבל לפחות 10 קישורים נכנסים, ורובם מאחים באותה תיקייה.
RELATED_N = 10
RELATED_HEAD = {"ru": "Ещё по этой теме", "en": "More on this topic"}
_RELATED = None

def _related_index():
    groups, small = {}, {}
    for f in sorted(SRC.rglob("index.html"), key=lambda p: p.parent.relative_to(SRC).as_posix()):
        m = re.search(r"<!--meta\s*(\{.*?\})\s*-->", f.read_text(encoding="utf-8"), re.S)
        if not m:
            continue
        meta = json.loads(m.group(1))
        rel = f.parent.relative_to(SRC).as_posix()
        u = "/" if rel == "." else f"/{rel}/"
        if meta.get("noindex") or meta.get("bare") or meta.get("no_related") or u.startswith("/matana/") or u.endswith("/toda/"):
            continue
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", f.read_text(encoding="utf-8"), re.S)
        name = html_lib.unescape(re.sub(r"<[^>]+>", " ", h1.group(1))) if h1 else ""
        name = re.sub(r"\s+", " ", name).strip()
        if not name or len(name) > 60 or "{{" in name:
            name = re.split(r"\s[–—|]\s|:\s|\s\|\s", meta["title"])[0].strip()
        seg = rel.split("/")[0]
        groups.setdefault((meta.get("lang", ""), seg), []).append((u, name))
    # קבוצה קטנה מ-RELATED_N+1 לא יכולה לתת 10 קישורים: מצטרפת לקבוצה אחת לאותה שפה
    out, rest = [], {}
    for (lang, seg), rows in groups.items():
        (out.append((lang, rows)) if len(rows) > RELATED_N else rest.setdefault(lang, []).extend(rows))
    for lang, rows in rest.items():
        big = [g for g in out if g[0] == lang]
        if len(rows) > RELATED_N or not big:
            out.append((lang, rows))
        else:
            max(big, key=lambda g: len(g[1]))[1].extend(rows)
    idx = {}
    for lang, rows in out:
        n = len(rows)
        for i, (u, _) in enumerate(rows):
            idx[u] = [rows[(i + k) % n] for k in range(1, min(RELATED_N, n - 1) + 1)]
    return idx

# כלים אחים של התיק הרפואי: שורה אחת עם קישור חזרה אליו (בדפים שעוד אין בהם קישור)
TIK_SIBLINGS = {"/kelim/briut/tizkorot/", "/kelim/machshev/tizkoret/", "/nefesh/koach/", "/nefesh/mishpacha/",
                "/kelim/shikum/vaada/", "/kelim/shikum/tik/", "/kelim/shikum/yoman/", "/kelim/shikum/shaot/"}


def tik_line(url):
    if url.replace(BASE, "") not in TIK_SIBLINGS:
        return ""
    return ('<p style="max-width:46rem;margin:1.5rem auto 0;padding:0 1.1rem">הכול במקום אחד: '
            '<a href="/kelim/briut/tik-refui/">התיק הרפואי שלי</a></p>')


def related_block(meta, url):
    global _RELATED
    if _RELATED is None:
        _RELATED = _related_index()
    rows = _RELATED.get(url.replace(BASE, ""))
    if not rows:
        return ""
    head = RELATED_HEAD.get(str(meta.get("lang", ""))[:2], "עוד באותו נושא")
    lis = "".join(f'<li><a href="{u}">{html_lib.escape(n, quote=False)}</a></li>' for u, n in rows)
    return ('<style>.rel-sec{max-width:46rem;margin:1.5rem auto;padding:0 1.1rem}.rel-sec ul{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0}'
            '.rel-sec a{display:inline-block;border:1px solid var(--line,#8886);border-radius:2rem;padding:.45rem .9rem;min-height:2.75rem;line-height:1.7}</style>'
            f'<nav class="rel-sec no-print" aria-labelledby="rel-h"><h2 id="rel-h">{head}</h2><ul>{lis}</ul></nav>')

# סרטוני הערוץ בדפים (1.12.2026): tools/videos.json (נבנה ב-tools/videos_sync.py) – כל סרטון ציבורי, הדפים שלו, פרקים ותמלול.
# בכל דף סרטון ראשי אחד (נגן, פרקים, תמלול, VideoObject); שאר הסרטונים של הדף בכרטיסים קטנים. הנגן נטען רק בלחיצה
# (assets/yt-embed.js). דף שכבר מציג את הסרטון (madrichim.json או בלוק ידני) מקבל רק תמלול. דף הקורס מציג כל שיעור במלואו.
VIDEOS_FILE = ROOT / "tools" / "videos.json"
VIDEOS = json.loads(VIDEOS_FILE.read_text(encoding="utf-8")) if VIDEOS_FILE.exists() else []
VIDEOS_BY_PAGE = {}
for _v in VIDEOS:
    for _pg in _v["pages"]:
        if _pg.startswith("/matana/"):
            continue  # דף מתנה: יש כבר סרטון משלו (mt-vid, נמדד לממומן) – בלי נגן שני (1.12.2026)
        VIDEOS_BY_PAGE.setdefault(_pg, []).append(_v)
KURS_PAGE = "/kelim/claude/kurs/"
YTE_ASSETS = '<link rel="stylesheet" href="/assets/yt-embed.css"><script src="/assets/yt-embed.js" defer></script>'

def yt_thumb(vid, q="hqdefault"):
    return f"https://i.ytimg.com/vi/{vid}/{q}.jpg"

def video_data(v):
    watch = f"https://www.youtube.com/watch?v={v['id']}"
    d = {"@type": "VideoObject", "name": v["title"], "description": v["description"],
         "thumbnailUrl": [yt_thumb(v["id"])], "uploadDate": v["upload"] + "T12:00:00+02:00", "duration": f'PT{v["duration"]}S',
         "embedUrl": f"https://www.youtube-nocookie.com/embed/{v['id']}", "contentUrl": watch, "inLanguage": "he",
         "publisher": {"@type": "Person", "name": "גילעד רחמים", "url": BASE + "/kelim/"}}
    ch = v.get("chapters") or []
    if len(ch) > 1:
        ends = [c[0] for c in ch[1:]] + [v["duration"]]
        d["hasPart"] = [{"@type": "Clip", "name": n, "startOffset": s, "endOffset": end, "url": f"{watch}&t={s}s"} for (s, n), end in zip(ch, ends)]
    return d

# דפי צפייה (10.12.2026, פיילוט): src/pages/kelim/madrichim/<slug>/ עם <!--watch:ID-->. גוגל מכניס סרטון לאינדקס רק בדף שהסרטון
# הוא עיקרו, ולכן ה-VideoObject ומפת הווידאו של הסרטון עוברים לדף הצפייה; בדף הכלי נשארים הנגן והתמלול, ונוסף קישור.
WATCH = {m[1]: f"/kelim/madrichim/{p.parent.name}/" for p in sorted((SRC / "kelim" / "madrichim").glob("*/index.html"))
         if (m := re.search(r"<!--watch:([\w-]{11})-->", p.read_text(encoding="utf-8")))}

def watch_block(content):
    m = re.search(r"<!--watch:([\w-]{11})-->", content)
    if not m:
        return content, "", ""
    v = next(x for x in VIDEOS if x["id"] == m[1])
    e = html_lib.escape
    blk = (f'<section class="k-sec yte-sec yte-watch" aria-label="הסרטון"><div class="yte" data-id="{v["id"]}" data-title="{e(v["title"])}">'
           f'<iframe src="https://www.youtube-nocookie.com/embed/{v["id"]}?rel=0&amp;hl=he" title="{e(v["title"])}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'
           f'<p class="yte-cta"><a class="btn btn-gold" href="{v["pages"][0]}" data-watch-cta>לפתוח את הכלי ולנסות בעצמכם ←</a></p>'
           f'<h2>פרקים בסרטון ({mdr_time(v["duration"])} דקות)</h2>{video_text({**v, "transcript": []})}'
           '<p class="yte-more"><a href="/kelim/madrichim/">לכל מדריכי הווידאו</a></p></section>')
    return content.replace(m[0], blk, 1), ld_script(video_data(v)), YTE_ASSETS

def ld_script(d):
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", **d}, ensure_ascii=False).replace("</", "<\\/") + "</script>"

def video_player(v, small=False):
    e = html_lib.escape
    cls = "yte" + (" yte-v" if v["short"] else "") + (" yte-s" if small else "")
    w, h = (360, 640) if v["short"] else (640, 360)
    return (f'<div class="{cls}" data-id="{v["id"]}" data-title="{e(v["title"])}"><img src="{yt_thumb(v["id"])}" alt="תמונה מתוך הסרטון: {e(v["title"])}" width="{w}" height="{h}" loading="lazy" decoding="async">'
            f'<button type="button" class="yte-play" aria-label="הפעלת הסרטון: {e(v["title"])}"><span aria-hidden="true">▶</span></button></div>')

def video_text(v, chips=True):
    """פרקים לחיצים ותמלול מקופל."""
    e = html_lib.escape
    out = ""
    ch = v.get("chapters") or []
    if chips and len(ch) > 1:
        out += ('<ol class="yte-ch" aria-label="פרקים בסרטון">' + "".join(
            f'<li><a href="https://www.youtube.com/watch?v={v["id"]}&amp;t={s}s" target="_blank" rel="noopener" data-yt-id="{v["id"]}" data-yt-sec="{s}"><b dir="ltr">{mdr_time(s)}</b> {e(n)}</a></li>'
            for s, n in ch) + "</ol>")
    if v.get("transcript"):
        out += ('<details class="yte-tr"><summary>📄 תמלול הסרטון</summary>' + "".join(
            "<p>" + (f"<b>{e(n)}:</b> " if n else "") + e(t) + "</p>" for n, t in v["transcript"]) + "</details>")
    return out

def video_nav(v, url_path):
    near = [x for x in VIDEOS if x["group"] == v["group"] and url_path not in x["pages"] and not x["pages"][0].startswith("/matana/")]
    link = ""
    if near:
        n = near[sum(map(ord, url_path)) % len(near)]
        link = f'<a href="{n["pages"][0]}" data-yt-next>מדריך קרוב: {html_lib.escape(n["title"].split(":")[0].split(" – ")[0])}</a> · '
    return f'<p class="yte-more">{link}<a href="/kelim/madrichim/">לכל מדריכי הווידאו</a></p>'

def video_block(meta, url, content, shown):
    """מחזיר (תוכן, ld, head). shown = מזהים שכבר מוצגים בנגן בדף (מדריך מעוצב)."""
    path = url.replace(BASE, "")
    vids = VIDEOS_BY_PAGE.get(path)
    if not vids or meta.get("lang"):
        return content.replace("<!--video-->", ""), "", ""
    e = html_lib.escape
    shown = set(shown) | set(re.findall(r'data-(?:id|yt)="([\w-]{11})"', content))
    if "st-video" in content:  # דף סיפורים: הסרטון כבר מתנגן מהאתר עצמו – בלי נגן יוטיוב שני, רק תמלול
        shown |= {v["id"] for v in vids}
    ld, body = "", ""
    if path == KURS_PAGE:
        lessons = sorted((v for v in vids if v.get("lesson")), key=lambda v: v["lesson"])
        extra = [v for v in vids if not v.get("lesson")]
        jump = "".join(f'<a href="#v-{v["id"]}">שיעור {v["lesson"]}</a>' for v in lessons)
        body = (f'<h2 id="yv-h">🎬 שיעורי הקורס שפתוחים לצפייה בחינם ({len(lessons)} שיעורים)</h2>'
                f'<nav class="yte-jump" aria-label="בחירת שיעור">{jump}</nav>')
        for i, v in enumerate(lessons + extra):
            nxt = (f'<p class="yte-next"><a href="#v-{lessons[i + 1]["id"]}" data-yt-next>לשיעור הבא: שיעור {lessons[i + 1]["lesson"]} ←</a></p>' if i + 1 < len(lessons) else "")
            body += f'<article class="yte-item" id="v-{v["id"]}"><h3>{e(v["title"])}</h3>{video_player(v)}{video_text(v)}{nxt}</article>'
            ld += ld_script(video_data(v))
    else:
        main = next((v for v in vids if v["id"] in shown), None)
        fresh = main is None
        if fresh:
            main = vids[0]
            body = f'<h2 id="yv-h">🎬 {e(main["title"])}</h2><article class="yte-item" id="v-{main["id"]}">{video_player(main)}{video_text(main)}</article>'
            ld = "" if main["id"] in WATCH else ld_script(video_data(main))
        elif "yte-tr" not in content:  # הנגן כבר בדף: רק תמלול (ופרקים כשאין מדריך מעוצב שמציג אותם)
            txt = video_text(main, chips=f'data-mdr-id="{main["id"]}"' not in content)
            if txt:
                body = f'<h2 id="yv-h">🎬 הסרטון בכתב: {e(main["title"])}</h2>{txt}'
        others = [v for v in vids if v is not main and v["id"] not in shown]
        if others:
            body += ("" if body else '<h2 id="yv-h">🎬 עוד סרטונים בנושא</h2>') + '<div class="yte-row">' + "".join(
                f'<figure id="v-{v["id"]}">{video_player(v, small=True)}<figcaption>{e(v["title"])}</figcaption></figure>' for v in others) + "</div>"
        body += "".join(f'<p class="yte-more"><a href="{WATCH[v["id"]]}">🎬 לצפייה במדריך הווידאו המלא</a></p>' for v in vids if v["id"] in WATCH)
        if body and not path.startswith("/matana/"):  # דף מתנה: בלי קישורים החוצה מהטופס
            body += video_nav(main, path)
    if not body:
        return content.replace("<!--video-->", ""), "", ""
    blk = f'<section class="k-sec yte-sec no-print" aria-labelledby="yv-h">{body}</section>'
    head = "" if "yt-embed.js" in content else YTE_ASSETS
    if "<!--video-->" in content:
        content = content.replace("<!--video-->", blk, 1)
    elif "<!--seo-txt-->" in content:
        content = content.replace("<!--seo-txt-->", blk + "<!--seo-txt-->", 1)
    else:
        content += blk
    return content, ld, head

# מדריכי וידאו (25.11.2026): אזור מדריך מעוצב בכל דף כלי שיש לו סרטון ביוטיוב. הנתונים ב-tools/madrichim.json (מפתח = tool),
# הבלוק נכנס אחרי ה-header הראשון (או במקום <!--madrich-->), והנגן נטען רק בלחיצה (assets/madrich.js).
MADRICHIM_FILE = ROOT / "tools" / "madrichim.json"
MADRICHIM = json.loads(MADRICHIM_FILE.read_text(encoding="utf-8")) if MADRICHIM_FILE.exists() else {}

def mdr_time(sec):
    return f"{sec // 60}:{sec % 60:02d}"

def madrich_block(meta, url):
    tool = meta.get("tool", "")
    m = MADRICHIM.get(tool)
    if not m or not m.get("youtube") or meta.get("lang") or BASE + m["page"] != url:  # רק בדף הראשי של הכלי, לא בדפים אחרים עם אותו tool
        return "", "", ""
    e = html_lib.escape
    vid, title, name, dur = m["youtube"], m["title"], m["name"], m["duration"]
    watch = f"https://www.youtube.com/watch?v={vid}"
    slug = tool.replace("_", "-")  # קישור קצר מ-tools/go_short.py; בלי דף קצר - הקישור המלא
    share = f"{BASE}/go/v/{slug}/" if (ROOT / "go" / "v" / slug / "index.html").exists() else f"{url}?utm_source=share&utm_medium=madrich#madrich"
    wa = "https://wa.me/?text=" + urllib.parse.quote(f"מדריך וידאו קצר: {name} 👇\n{share}")
    chips = "".join(f'<li><a href="{watch}&amp;t={s}s" target="_blank" rel="noopener" data-mdr-sec="{s}"><b>{mdr_time(s)}</b> {e(n)}</a></li>' for s, n in m["chapters"])
    steps = "".join(f'<li><b>{e(t)}</b><span>{e(x)}</span></li>' for t, x in m["steps"])
    blk = (
        f'<section class="mdr no-print" id="madrich" aria-labelledby="mdr-h" data-mdr-tool="{tool}" data-mdr-id="{vid}" data-mdr-name="{e(title)}">'
        f'<div class="mdr-top"><h2 id="mdr-h">🎬 מדריך וידאו: {e(name)}</h2><span class="mdr-dur">{mdr_time(dur)} דקות</span></div>'
        '<p class="mdr-trust">בחינם · בלי הרשמה · בלי פרסומות</p>'
        '<div class="mdr-grid"><div class="mdr-media"><div class="mdr-frame">'
        f'<a class="mdr-play" href="{watch}" target="_blank" rel="noopener" data-mdr-play aria-label="הפעלת מדריך הווידאו: {e(title)}">'
        f'<img src="/{m["thumb"]}.webp" alt="" width="1280" height="720" {"loading=\"lazy\" " if m.get("lazy") else ""}decoding="async"><span class="mdr-btn" aria-hidden="true"></span></a></div>'
        f'<ul class="mdr-chips" aria-label="פרקים בסרטון">{chips}</ul></div>'
        f'<div class="mdr-steps"><h3>הצעדים בקצרה</h3><ol>{steps}</ol></div></div>'
        f'<div class="mdr-acts"><a class="btn btn-gold" href="{m["cta"]["anchor"]}" data-mdr-cta>{e(m["cta"]["text"])}</a>'
        f'<a class="btn btn-line" href="{e(wa)}" target="_blank" rel="noopener" data-mdr-share="{e(share)}">💌 לשלוח את המדריך לחבר</a></div>'
        '<p class="mdr-sig">הכנתי את המדריך בשבילכם. גילעד רחמים'
        + (' · <a href="/kelim/madrichim/">לכל המדריכים</a>' if (SRC / "kelim" / "madrichim" / "index.html").exists() else '')
        + '</p></section>')
    head = '<link rel="stylesheet" href="/assets/madrich.css"><script src="/assets/madrich.js" defer></script>'
    ends = [c[0] for c in m["chapters"][1:]] + [dur]
    ld = json.dumps({"@context": "https://schema.org", "@type": "VideoObject", "name": title, "description": m["description"],
                     "thumbnailUrl": [f'{BASE}/{m["thumb"]}.jpg'], "uploadDate": m["upload"] + "T12:00:00+02:00", "duration": f"PT{dur}S",
                     "embedUrl": f"https://www.youtube-nocookie.com/embed/{vid}", "contentUrl": watch, "inLanguage": "he",
                     "publisher": {"@type": "Person", "name": "גילעד רחמים", "url": BASE + "/kelim/"},
                     "hasPart": [{"@type": "Clip", "name": n, "startOffset": s, "endOffset": end, "url": f"{watch}&t={s}s"}
                                 for (s, n), end in zip(m["chapters"], ends)]}, ensure_ascii=False)
    return blk, f'<script type="application/ld+json">{ld}</script>', head

def insert_madrich(content, blk):
    if not blk:
        return content.replace("<!--madrich-->", "")
    if "<!--madrich-->" in content:
        return content.replace("<!--madrich-->", blk, 1)
    i = content.find("</header>")
    return content[: i + 9] + blk + content[i + 9:] if i >= 0 else blk + content

# דף "כל המדריכים": <!--madrich-hub--> מוחלף בכל סרטוני הערוץ לפי תחום (tools/videos.json), ועוד ItemList של VideoObject
HUB_GROUPS = (("kodesh", "קודש: שבת, תפילות ולוח עברי"), ("phone", "טלפון: הקלטות, תמלול וקודים"), ("computer", "מחשב: תרגום, פקס ותמונות"),
              ("money", "כסף, עבודה, עסק ובית"), ("study", "לימודים ומשחקים"), ("horut", "הורות: תקשורת מקרבת"), ("kurs", "קורס Claude Code בעברית"))

def madrich_hub(content):
    if "<!--madrich-hub-->" not in content:
        return content, ""
    e = html_lib.escape
    guided = {m["youtube"] for m in MADRICHIM.values() if m.get("youtube")}
    out = '<nav class="yte-jump" aria-label="תחומים">' + "".join(f'<a href="#g-{g}">{e(t.split(":")[0])}</a>' for g, t in HUB_GROUPS) + "</nav>"
    items, n = [], 0
    for g, title in HUB_GROUPS:
        vids = sorted((v for v in VIDEOS if v["group"] == g), key=lambda v: v.get("lesson", 0))
        if not vids:
            continue
        cards = ""
        for v in vids:
            target = v["pages"][0] + ("#madrich" if v["id"] in guided else f'#v-{v["id"]}')
            if v["id"] in ("GUSwhYtTUSQ", "noNvRiM8MFk", "d2bkUdY48pE"):  # בלוק ידני בדף, בלי עוגן
                target = v["pages"][0]
            target = WATCH.get(v["id"], target)
            n += 1
            cards += (f'<li><a class="mdr-card" href="{target}"><span class="mdr-card-img"><img src="{yt_thumb(v["id"], "mqdefault")}" alt="תמונה מתוך הסרטון: {e(v["title"])}" width="320" height="180" loading="{"eager" if n < 3 else "lazy"}" decoding="async">'
                      f'<span class="mdr-dur">{mdr_time(v["duration"])}</span></span><b>{e(v["title"])}</b><span class="mdr-card-more">לצפייה ולכלי ←</span></a></li>')
            vo = video_data(v)
            vo.pop("hasPart", None)
            vo["url"] = BASE + target
            items.append(vo)
        out += f'<h2 id="g-{g}">{e(title)}</h2><ul class="mdr-hub">{cards}</ul>'
    ld = ld_script({"@type": "ItemList", "name": "מדריכי וידאו",
                    "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": vo} for i, vo in enumerate(items)]})
    return content.replace("<!--madrich-hub-->", out, 1), ld

# ---------- הקטלוג המאוחד (assets/catalog.json): מזין חיפוש, "עוד כלים", דף הבית והעונות ----------
def _git_added():
    import subprocess
    try:
        out = subprocess.run(["git", "-c", "core.quotepath=off", "log", "--diff-filter=A", "--format=@%cs", "--name-only", "--", "src/pages"],
                             cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    except Exception:
        return {}
    added, cur = {}, datetime.date.today().isoformat()
    for line in out.splitlines():
        if line.startswith("@"):
            cur = line[1:]
        elif line.strip():
            added[line.strip()] = cur  # ההופעה הראשונה = ההוספה הישנה ביותר (הלוג הולך מהחדש לישן)
    return added
def build_catalog():
    disc = ROOT / "src" / "discover"
    tp = json.loads((disc / "topics.json").read_text(encoding="utf-8"))
    kw = json.loads((disc / "kw.json").read_text(encoding="utf-8"))
    pop = {}
    if (ROOT / "src" / "pop.json").exists():
        pop = json.loads((ROOT / "src" / "pop.json").read_text(encoding="utf-8"))
    added = _git_added()
    rows, fam = [], {}
    for _p in sorted(SRC.rglob("*.html")):
        _raw = _p.read_text(encoding="utf-8")
        _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _raw, re.S)
        if not _m:
            continue
        _meta = json.loads(_m.group(1))
        if not in_sitemap(_meta) or _meta.get("no_mapa") or _meta.get("watch"):
            continue
        rel = _p.relative_to(SRC).as_posix()
        u = "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)
        if u in ("/mapa/", "/") or u.startswith("/mohel/"):
            continue
        if any(u.startswith(i) for i in tp["info"]):
            continue
        _h1 = re.search(r"<h1[^>]*>(.*?)</h1>", _raw, re.S)
        h1 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", _h1.group(1))).strip() if _h1 else ""
        name = h1 or re.split(r"\s[–—|]\s|:\s", _meta["title"])[0].strip()
        crumbs = _meta.get("crumbs") or []
        short = _meta.get("short") or (crumbs[-1][0] if crumbs else name)
        if len(short) > 22:
            short = short[:21].rstrip() + "…"
        rows.append({"u": u, "meta": _meta, "n": name, "s": short, "t": re.split(r"\s\|\s", _meta["title"])[0].strip(),
                     "d": (_meta.get("description") or "")[:120], "src": "src/pages/" + rel})
        fam.setdefault(_meta.get("tool"), []).append(u)
    heads = {k: min(v, key=lambda x: (x.count("/"), x)) for k, v in fam.items() if len(v) >= 3}
    byu = {r["u"]: r for r in rows}
    _today = datetime.date.today().isoformat()
    cutoff = (datetime.date.today() - datetime.timedelta(days=21)).isoformat()
    out, errs, notopic = [], [], []
    for r in rows:
        u, meta = r["u"], r["meta"]
        lang = meta.get("lang") or "he"
        parent = u.rstrip("/").rsplit("/", 1)[0] + "/"
        kind = meta.get("kind")
        if not kind:
            if lang != "he" or (INDEX.get(parent, {}).get("no_hub") and parent in byu):
                kind = "landing"
            elif meta.get("tool") in heads and heads[meta["tool"]] != u:
                kind = "landing"
            elif seo_is_hub(u):
                kind = "hub"
            else:
                kind = "tool"
        # נושא: ההתחלה הארוכה ביותר שמתאימה; דף שפה יורש מהדף העברי (אחרי /en/ או /ru/)
        base = re.sub(r"/(en|ru)(/|$)", "/", u) if lang != "he" else u
        g = next((t["id"] for t in tp["topics"] if base in t.get("exact", []) or any(base.startswith(p) for p in t["prefix"])), None)
        if not g:
            notopic.append(u)
            continue
        # מילות הקשר: רשומה ישירה, אחרת ירושה מראש המשפחה או מההורה הקרוב
        k = kw.get(u)
        if k is None:
            cand = [heads.get(meta.get("tool"))] if meta.get("tool") in heads else []
            q = base
            while q.count("/") > 1:
                q = q.rstrip("/").rsplit("/", 1)[0] + "/"
                cand.append(q)
            k = next((kw[c] for c in cand if c and c in kw), None)
            if k is None and kind in ("tool", "hub"):
                errs.append(u)
            k = k or ""
        soft = bool(re.search(r"^/nefesh/|azkara|avel|(?<!cha)shiva|levaya|kadish|rega|tmicha", u))
        added_d = added.get(r["src"], _today)
        e = next(t["e"] for t in tp["topics"] if t["id"] == g)
        out.append({"u": u, "n": r["n"], "d": r["d"], "t": r["t"], "s": r["s"], "g": g, "e": e, "k": "" if kind == "landing" else k, "ty": kind,
                    "nw": added_d, "p": pop.get(u, 0), "l": lang, "sf": 1 if soft else 0})
    # "חדש": רק 12 הכלים העבריים החדשים ביותר מ-21 הימים האחרונים (האתר צעיר – אחרת הכול "חדש"); לא בדפים רגישים
    fresh = sorted((x for x in out if x["ty"] == "tool" and x["l"] == "he" and not x["sf"] and x["nw"] >= cutoff), key=lambda x: (x["nw"], x["u"]), reverse=True)[:12]
    keep = {x["u"] for x in fresh}
    for x in out:
        if x["u"] not in keep:
            x["nw"] = ""
    if notopic:
        print("catalog: דפים בלי נושא (תקנו את src/discover/topics.json):")
        for u in notopic:
            print("  ", u)
    if errs:
        print("catalog: כלים בלי מילות הקשר (הוסיפו ל-src/discover/kw.json):")
        for u in errs:
            print("  ", u)
    if notopic or errs:
        raise SystemExit("catalog: נכשל – חסר נושא או מילות הקשר")
    return tp, out

_CAT = {}
def catalog():
    if not _CAT:
        _CAT["tp"], _CAT["out"] = build_catalog()
    return _CAT["tp"], _CAT["out"]
TOPIC_PAGES = {"/kelim/atzmaim/", "/kelim/machshev/kelei-pdf/"}  # דפי נושא ייעודיים שמקושרים מהקטלוג מעבר לעמוד הראשי של הנושא
# מונה הכלים שמוצג באתר: רק כלים אמיתיים ונפרדים (בלי דפי מדריך/ריכוז, ודפי "שבוע להריון" נספרים פעם אחת)
TEXT_TOOLS = ("/kodesh/modeh-ani/", "/kodesh/shlichei-tzibur/")  # נוסחי תפילה לקריאה – כלי גם בלי כפתורים
def has_ui(src):
    raw = (ROOT / src).read_text(encoding="utf-8")
    m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", raw, re.S)
    meta = json.loads(m.group(1))
    if re.search(r"<(input|select|textarea|button|canvas)\b", raw[m.end():]):
        return True
    code = raw + meta.get("head", "") + meta.get("foot", "")
    return bool(re.search(r'<script[^>]*src="/assets/|<!--inline-js:', code))
def tool_count():
    seen = set()
    for x in catalog()[1]:
        u = x["u"]
        if x["ty"] != "tool" or x["l"] != "he" or u == "/kelim/katalog/":
            continue
        if u.startswith(TEXT_TOOLS) or has_ui("src/pages" + u + "index.html"):
            seen.add(re.sub(r"^(/kelim/herayon/)shavua-\d+/$", r"\1", u))
    return len(seen)
def tool_perks(html, url_path, meta, site):
    """דף כלי נקי: תגית תחום, שלושת היתרונות וכפתור מועדפים מתחת לכותרת (בבנייה, כדי שלא תהיה קפיצה)"""
    if (not site or site == "kelim" and url_path == "/kelim/") or meta.get("lang") or meta.get("bare") or meta.get("noindex") or seo_is_hub(url_path):
        return html
    if "<main" not in html or "k-perks" in html or 'data-tool$="_home"' in html or str(meta.get("tool", "")).endswith("_home"):
        return html
    if url_path.rstrip("/").rsplit("/", 1)[-1] in SEO_SKIP or url_path.startswith(("/nefesh/rega/", "/kelim/pratiut", "/kelim/takanon", "/kelim/negishut")):
        return html
    i = html.find("<main")
    j = html.find("</h1>", i)
    if j < 0:
        return html
    login = "gsi/client" in html or "accounts.google.com" in html
    perks = "בחינם · בלי פרסומות" + ("" if login else " · בלי הרשמה")
    tag = SITES[site].get("short") or SITES[site]["name"]
    bar = ('<p class="k-perks no-print"><a class="k-tag" href="%s">%s</a><span class="k-pk">✓ %s</span>'
           '<button class="k-favtop" type="button" data-fav aria-pressed="false">☆ לשמור במועדפים</button></p>') % (SITES[site]["home"], tag, perks)
    return html[:j + 5] + bar + html[j + 5:]
def dom_counts(html):
    """מספר כלים אמיתי מהקטלוג בכל כרטיס תחום בדף הבית (רק כשיש לפחות 2)"""
    tools = [x["u"] for x in catalog()[1] if x["ty"] == "tool" and x["l"] == "he" and not x["sf"]]
    def rep(m):
        href = m.group(1)
        n = sum(1 for u in tools if u.startswith(href) and u != href)
        return m.group(0) + ('<span class="dom-n">%d כלים</span>' % n if n >= 2 else "")
    return re.sub(r'<a href="(/[^"]+)"(?![^>]*hreflang)[^>]*><span class="badge[^"]*">[^<]*</span>', rep, html)
def katalog_fill(html):
    cat = catalog()[1]
    tools = [x for x in cat if x["ty"] == "tool" and x["l"] == "he" and not x["sf"] and x["u"] != "/kelim/katalog/"]
    sh = lambda x: x["n"].split(":")[0].split(",")[0].split(" – ")[0].strip()[:60]
    esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    top = sorted(tools, key=lambda x: (-x["p"], x["u"]))[:12]
    if "<!--KATALOG-N-->" in html:
        html = html.replace("<!--KATALOG-N-->", "%d+" % (tool_count() // 10 * 10))
    html = html.replace("<!--KATALOG-TOP-->", "".join('<li><a href="%s">%s</a></li>' % (x["u"], esc(sh(x))) for x in top))
    tp = catalog_topics()
    parts = []
    for t in tp:
        ts = sorted((x for x in tools if x["g"] == t["id"]), key=lambda x: (-x["p"], x["n"]))
        if not ts:
            continue
        hubs = sorted((x for x in cat if x["ty"] == "hub" and x["g"] == t["id"] and x["l"] == "he" and not x["sf"]), key=lambda x: (x["u"].count("/"), x["u"]))
        hub = '<p class="kt-hub"><a href="%s">לעמוד הנושא: %s</a></p>' % (hubs[0]["u"], esc(t["n"])) if hubs else ""
        # עמודי נושא מיוחדים נוספים באותו נושא (למשל כלים לעצמאים), לא רק העמוד הראשי
        extra = [h for h in hubs[1:] if h["u"] in TOPIC_PAGES]
        if extra:
            hub += '<p class="kt-hub">עמודי נושא נוספים: %s</p>' % " · ".join('<a href="%s">%s</a>' % (h["u"], esc(h["n"])) for h in extra)
        parts.append('<details class="kt-d"><summary>%s %s <small>(%d דפים)</small></summary>%s<ul class="kt-list">%s</ul></details>' % (
            t["e"], esc(t["n"]), len(ts), hub, "".join('<li><a href="%s">%s</a></li>' % (x["u"], esc(sh(x))) for x in ts)))
    return html.replace("<!--KATALOG-TOPICS-->", "".join(parts))
def catalog_topics():
    return [t for t in json.loads((ROOT / "src" / "discover" / "topics.json").read_text(encoding="utf-8"))["topics"] if t.get("show", True)]
def write_catalog():
    tp, out = catalog()
    (ROOT / "assets" / "catalog.json").write_text(json.dumps({"v": today, "topics": [{"id": t["id"], "n": t["n"], "e": t["e"]} for t in tp["topics"] if t.get("show", True)], "items": out},
                                                             ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print("catalog:", len(out), "pages;", sum(1 for x in out if x["ty"] == "tool"), "tools")

# ---------- "עוד כלים שיעזרו לכם" v2: שישה כרטיסים קבועים לכל עמוד כלי (2 אחים, 2 מתחום אחר, 1 הכי שימושי בנושא, 1 חדש) ----------
_STOPW = set("מתי איך אני לי של את על עם זה יש אין לא או גם כל מה אם אפשר רוצה צריך".split())
def _ktoks(k):
    return {w for w in re.sub(r"[^א-תa-z0-9 ]+", " ", k.lower()).split() if len(w) > 2 and w not in _STOPW}
def _h(a, b):
    return int(hashlib.md5((a + "|" + b).encode("utf-8")).hexdigest()[:8], 16)
REL_LOG = []   # (עמוד, [כרטיסים]) לבדיקה בסוף הבנייה
_RP = {}
def _rel_prep():
    if not _RP:
        tp, out = catalog()
        pool = [x for x in out if x["ty"] == "tool" and x["l"] == "he"]
        _RP["pool"] = pool
        _RP["by"] = {x["u"]: x for x in pool}
        _RP["kt"] = {x["u"]: _ktoks(x["k"]) for x in pool}
    return _RP
def seo_related_picks(p, meta):
    R = _rel_prep()
    it = R["by"].get(p)
    if not it:
        return None
    pool, kt = R["pool"], R["kt"]
    soft = bool(it["sf"])
    ok = lambda x: x["u"] != p and (soft or not x["sf"])
    used, picks = {p}, []
    def take(x, slot):
        used.add(x["u"]); picks.append((x, slot))
    par = seo_parent(p)
    # 1) שני אחים מאותה תיקייה (הבאים אחרי הדף, בסדר קבוע)
    sibs = sorted((x for x in pool if seo_parent(x["u"]) == par and ok(x)), key=lambda x: x["u"])
    after = [x for x in sibs if x["u"] > p] + [x for x in sibs if x["u"] < p]
    for x in after[:2]:
        take(x, "sib")
    # 2) שניים מתחום אחר: meta "rel" אם יש, אחרת דמיון מילות הקשר (שובר שוויון קבוע לפי גיבוב)
    cross = [R["by"][u] for u in (meta.get("rel") or []) if u in R["by"] and ok(R["by"][u]) and R["by"][u]["u"] not in used]
    for x in cross[:2]:
        take(x, "rel")
    if sum(1 for _, sl in picks if sl == "rel") < 2:
        mine = kt[p]
        cand = [x for x in pool if ok(x) and x["u"] not in used and x["g"] != it["g"] and (not soft or True)]
        def sim(x):
            o = kt[x["u"]]
            return len(mine & o) / ((len(mine) * len(o)) ** .5) if mine and o else 0
        cand.sort(key=lambda x: (-sim(x), -x["p"], _h(p, x["u"])))
        for x in cand:
            if sum(1 for _, sl in picks if sl == "rel") >= 2:
                break
            take(x, "rel")
    # 3) הכי שימושי בנושא: פופולריות, אחר כך דף רדוד (כלי ראשי), אחר כך עושר מילות ההקשר
    top = sorted((x for x in pool if ok(x) and x["u"] not in used and x["g"] == it["g"]),
                 key=lambda x: (-x["p"], x["u"].count("/"), -len(kt[x["u"]]), x["u"]))
    if top:
        take(top[0], "top")
    # 4) חדש (לא ברגישים): אחד מ-12 החדשים, נבחר לפי גיבוב כדי שלא יהיה אותו כלי בכל עמוד; בלי חדש – עוד מהנושא
    if not soft:
        fresh = sorted((x for x in pool if x["nw"] and ok(x) and x["u"] not in used), key=lambda x: x["u"])
        if fresh:
            take(fresh[_h(p, "new") % len(fresh)], "new")
    # השלמה עד שש: מהנושא, ואז מכל האתר, בסדר קבוע
    for grp in ([x for x in pool if ok(x) and x["g"] == it["g"]], [x for x in pool if ok(x)]):
        for x in sorted(grp, key=lambda x: _h(p, x["u"])):
            if len(picks) >= 6:
                break
            if x["u"] not in used:
                take(x, "fill")
    order = {"sib": 0, "rel": 1, "top": 2, "new": 3, "fill": 4}
    picks.sort(key=lambda t: order[t[1]])
    return picks[:6]
def seo_related_v2(p, meta):
    picks = seo_related_picks(p, meta)
    if picks is None:
        return None
    par = seo_parent(p)
    hub = par if par in INDEX and seo_is_hub(par) else None
    if not hub:
        hub = "/kelim/"
    REL_LOG.append((p, [x["u"] for x, _ in picks]))
    def card(x, slot):
        d = x["d"]
        d = d if len(d) <= 95 else d[:95].rsplit(" ", 1)[0].rstrip(" ,.:;–-(") + "…"
        new = '<span class="badge">חדש</span>' if slot == "new" and x["nw"] and not x["sf"] else ""
        return (f'<div class="rc" data-slot="{slot}">' + f'<a href="{x["u"]}">{html_lib.escape(x["n"], quote=False)}</a>' + new
                + f'<span>{html_lib.escape(d, quote=False)}</span></div>')
    cards = "".join(card(x, sl) for x, sl in picks)
    return ('\n<section class="k-sec rel rel-v2 no-print" aria-labelledby="rel-h" data-rel="6">\n  <h2 id="rel-h">עוד כלים שיעזרו לכם</h2>\n  <div class="dom">'
            + cards + '</div>\n  <p class="rel-all"><a class="gold" href="' + hub + '">לכל הכלים בנושא ←</a></p>\n</section>\n')
def rel_check():
    bad = []
    for p, us in REL_LOG:
        if len(us) != 6 or len(set(us)) != 6 or p in us or any(u not in INDEX for u in us):
            bad.append(p)
    print("related v2:", len(REL_LOG), "pages; violations:", len(bad))
    if bad:
        for p in bad[:20]:
            print("  ", p)
        raise SystemExit("related v2: נכשל – לא שישה כרטיסים שונים תקינים")


def write_discover():
    sea = json.loads((ROOT / "src" / "discover" / "seasons.json").read_text(encoding="utf-8"))["seasons"]
    by = {x["u"]: x for x in catalog()[1]}
    for s in sea:
        tl = []
        for u in s["tools"]:
            if u not in by:
                raise SystemExit("seasons.json: " + u + " לא קיים בקטלוג")
            tl.append({"u": u, "n": by[u]["n"].split(":")[0].split(",")[0].strip()[:40], "d": by[u]["d"][:90]})
        s["tools"] = tl
    js = (ROOT / "src" / "discover" / "discover.js").read_text(encoding="utf-8").replace("/*SEASONS*/[]", json.dumps(sea, ensure_ascii=False, separators=(",", ":")))
    (ROOT / "assets" / "discover.js").write_text(js, encoding="utf-8")
    if len(js.encode("utf-8")) > 6144:
        raise SystemExit("discover.js גדול מ-6KB: %d" % len(js.encode("utf-8")))
write_discover()
def write_discover2():
    jr = json.loads((ROOT / "src" / "discover" / "journeys.json").read_text(encoding="utf-8"))["journeys"]
    cat = catalog()[1]
    by = {x["u"]: x for x in cat}
    sh = lambda x: x["n"].split(":")[0].split(",")[0].split(" – ")[0].strip()[:40]
    J = []
    for j in jr:
        st = []
        for u in j["steps"]:
            if u not in by or by[u]["sf"]:
                raise SystemExit("journeys.json: " + u + " לא קיים בקטלוג או רגיש")
            st.append([u, sh(by[u])])
        J.append({"id": j["id"], "s": st})
    new = [[x["u"], sh(x)] for x in sorted((x for x in cat if x["ty"] == "tool" and x["l"] == "he" and not x["sf"] and x["nw"]), key=lambda x: (x["nw"], x["u"]), reverse=True)[:12]]
    sf = sorted(x["u"] for x in cat if x["sf"])
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    js = (ROOT / "src" / "discover" / "discover2.js").read_text(encoding="utf-8").replace("/*JOURNEYS*/[]", dump(J)).replace("/*NEWTOOLS*/[]", dump(new)).replace("/*SENSITIVE*/[]", dump(sf))
    (ROOT / "assets" / "discover2.js").write_text(js, encoding="utf-8")
    hp = (ROOT / "src" / "discover" / "helper.js").read_text(encoding="utf-8").replace("/*NEWTOOLS*/[]", dump(new)).replace("/*SENSITIVE*/[]", dump(sf))
    (ROOT / "assets" / "helper.js").write_text(hp, encoding="utf-8")
    if len(js.encode("utf-8")) > 14336:
        raise SystemExit("discover2.js גדול מ-14KB")
write_discover2()
def latest_pages(n=10):
    """n הדפים העבריים האחרונים שנוספו לאתר (לפי git), עד 2 מאותה תיקייה, בלי ארכיון החדשות היומי ובלי דפים רגישים."""
    added, today, rows = _git_added(), datetime.date.today().isoformat(), []
    for _p in sorted(SRC.rglob("*.html")):
        _raw = _p.read_text(encoding="utf-8")
        _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _raw, re.S)
        if not _m:
            continue
        meta = json.loads(_m.group(1))
        rel = _p.relative_to(SRC).as_posix()
        u = "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)
        if (not in_sitemap(meta) or meta.get("no_mapa") or meta.get("lang") or u.startswith("/mohel/") or "/chadashot/archion/" in u
                or re.search(r"^/nefesh/|azkara|avel|shiva|levaya|kadish|rega|tmicha", u)):
            continue
        rows.append((added.get("src/pages/" + rel, today), u, meta))
    out, per = [], {}
    for _d, u, meta in sorted(rows, key=lambda r: (r[0], r[1]), reverse=True):
        parent = u.rstrip("/").rsplit("/", 1)[0]
        if per.get(parent, 0) < 2:
            per[parent] = per.get(parent, 0) + 1
            out.append((u, re.split(r"\s\|\s", meta["title"])[0].split(":")[0].split(" – ")[0].strip(), meta.get("description") or ""))
        if len(out) == n:
            break
    return out

def chadash_html():
    cards = "".join('<a href="%s"><span class="badge">חדש</span><b>%s</b><span>%s</span></a>' % (u, html_lib.escape(name, quote=False), html_lib.escape(d[:100], quote=False)) for u, name, d in latest_pages())
    return '<p class="lead2">10 הדפים שנוספו לאחרונה:</p><div class="dom">' + cards + '</div>'

pages = []
TOOLS_JSON = []
site_pages = {k: [] for k in SITES}
for path in sorted(SRC.rglob("*.html")):
    raw = path.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->\s*", raw, re.S)
    if not m:
        raise SystemExit(f"{path}: חסר בלוק meta")
    meta = json.loads(m.group(1))
    content = leadforms(raw[m.end():]).replace("{{shipurim_list}}", shipurim_list())
    if "{{mapa}}" in content:
        content = content.replace("{{mapa}}", mapa_html())
    if meta.get("site") == "nefesh":
        content = nefesh_blocks(content)
    if meta.get("site") == "kesef":
        content = kesef_blocks(content)
    rel = path.relative_to(SRC).as_posix()            # e.g. mohel/moed/index.html
    out = ROOT / rel
    url_path = "/" + rel[:-len("index.html")] if rel.endswith("index.html") else "/" + rel
    url = BASE + url_path
    site = SITES.get(meta.get("site", ""))
    root = (site["name"], site["home"]) if site else ("עמוד המוהל", "/mohel/")
    if meta.get("crumb_root"):  # דף בשפה אחרת: שם השורש בפירורי הלחם בשפת הדף
        root = (meta["crumb_root"], root[1])
    html = LAYOUT_MATANA if meta.get("bare") else (LAYOUT_KELIM if site else LAYOUT)
    # סקריפט קטן שמשנה את ראש הדף נכתב בתוך הדף, כדי שלא יגיע באיחור וידחוף את התוכן
    content = re.sub(r"<!--inline-js:([\w.-]+)-->", lambda m: "<script>" + (ROOT / "assets" / m[1]).read_text(encoding="utf-8") + "</script>", content)
    # 5.12.2026: רכיב משותף <!--include:שם--> מתוך src/partials/שם.html (דף המכירה של הקורס בדפי התודה של /matana/)
    for _ in range(2):  # רכיב בתוך רכיב (עומק אחד): הסילבוס בתוך דף המכירה
        content = re.sub(r"<!--include:([\w-]+)-->", lambda m: (ROOT / "src" / "partials" / (m[1] + ".html")).read_text(encoding="utf-8"), content)
    content = eshkol.apply(url_path, content)  # אשכולות נושא: tools/eshkol.py
    content = autolink.apply(url_path, meta, content, ROOT, {x["u"] for x in catalog()[1] if x["sf"]})  # קישורים בתוך הטקסט: tools/autolink.py
    content += "" if (meta.get("bare") or meta.get("guest")) else seo_related(url_path) + (tool_nav(url_path) if site else "")
    dv_blk, dv_ld = demo_block(meta, url) if site else ("", "")
    content = insert_demo(content, dv_blk)
    mdr_blk, mdr_ld, mdr_head = madrich_block(meta, url) if site else ("", "", "")
    content = insert_madrich(content, mdr_blk)
    content, mdr_list = madrich_hub(content)
    content, watch_ld, watch_head = watch_block(content)
    content, yv_ld, yv_head = (video_block(meta, url, content, [MADRICHIM[meta["tool"]]["youtube"]] if mdr_blk else []) if site or "<!--video-->" in content
                                else (content.replace("<!--video-->", ""), "", ""))
    content += "" if meta.get("guest") else tik_line(url) + related_block(meta, url)
    og_own = "og/" + url_path.strip("/").replace("/", "-") + ".jpg"
    og_default = og_own + "?v=4" if (site and (ROOT / "assets" / og_own).exists()) else (site["og"] if site else "og-mohel.jpg")
    # דפי המתנה (29.11.2026): הקישור נשלח בווטסאפ, ולכן צריך תמונת שיתוף של מיזם הכלים (חוץ מדפי המוהל)
    if url_path.startswith("/matana/") and not url_path.startswith("/matana/mohel-kurs"):
        og_default = "og-matana.jpg?v=1"  # בלי "בלי הרשמה": בדפים האלה משאירים מייל
    # תיאור השיתוף (og:description) פותח ב"בחינם, בלי הגבלה ובלי הרשמה" - גילעד 11.11.2026.
    # כלי עם מכסה (CHESED_PARTNER) לא מקבל "בלי הגבלה"; כלי עם כניסת גוגל לא מקבל "בלי הרשמה". נפש נשאר בטון הרך שלו.
    og_desc = meta["description"]
    if site and meta.get("site") != "nefesh" and not meta.get("noindex") and not meta.get("lang") and not meta.get("no_og_lead"):  # no_og_lead: דף שנכנסים אליו בהזמנה
        limited = any(url_path.startswith(l) for l in CHESED_PARTNER)
        login = "gsi/client" in raw or "accounts.google.com" in raw
        free = [w for w, ok in (("בלי הגבלה", not limited), ("בלי הרשמה", not login)) if ok]
        lead = ("בחינם, " + free[0] + " ו" + free[1] if len(free) == 2 else "בחינם ו" + free[0] if free else "בחינם") + ". "
        og_desc = lead + re.sub(r"^בחינם[,.]?\s*", "", og_desc)
    # תצוגת ווטסאפ חותכת תיאור ארוך: מקצרים ל-155 תווים בגבול מילה (ה-description של הגוגל לא משתנה)
    if len(og_desc) > 155:
        og_desc = og_desc[:155].rsplit(" ", 1)[0].rstrip(" ,.;:-–") + "…"
    # כותרת שיתוף ארוכה (בעיקר ברוסית) נחתכת בתצוגה: מורידים את הסיומת אחרי " | " ואם עדיין ארוך – חותכים בגבול מילה
    og_t = meta.get("og_title", meta["title"])
    if len(og_t) > 70:
        head = og_t.rsplit(" | ", 1)[0]
        og_t = head if 30 <= len(head) <= 70 else og_t[:69].rsplit(" ", 1)[0].rstrip(" ,.;:-–|") + "…"
    rep = {
        "title": short_title(meta["title"]),
        "og_description": og_desc,
        "description": meta["description"],
        "url": url,
        "base": BASE,
        "migrate": MIGRATE,
        "og_title": og_t,
        "og_image": og_versioned(meta.get("og_image", og_default)),
        "robots": '<meta name="robots" content="noindex">' if meta.get("noindex") else '<meta name="robots" content="max-image-preview:large">',
        "head": meta.get("head_pre", "") + APP_GUARD + consent_head(meta, url_path) + ("" if meta.get("bare") or meta.get("no_kishur") else KISHUR) + meta.get("head", "") + crumbs_ld(meta.get("crumbs"), url, root) + seo_ld(url_path, url) + dv_ld + yv_head + yv_ld + watch_head + watch_ld + mdr_head + mdr_ld + mdr_list + hreflang(meta),
        "body_class": (meta.get("body_class", "") + (" is-hub" if seo_is_hub(url_path) else "")).strip(),
        "sprite": SPRITE,
        "mt_legal": '<p class="no-print" style="text-align:center;font-size:.8rem;margin:1rem 0;padding:0 .75rem"><a href="/kelim/pratiut/" style="color:inherit">פרטיות</a> · <a href="/kelim/takanon/" style="color:inherit">תקנון</a> · <a href="/kelim/negishut/" style="color:inherit">הצהרת נגישות</a></p>' if url_path.startswith("/matana/") else "",
        "wa": WA,
        "crumbs": crumbs_html(meta.get("crumbs"), root),
        "content": content,
        "cta": "" if (meta.get("no_cta") or site) else CTA.format(wa=WA, mail=CONTACT_MAIL),
        "dock_href": meta.get("dock_href", "/mohel/madrich/"),
        "dock_label": meta.get("dock_label", "מדריך חינם"),
        "chadash": chadash_html() if "{{chadash}}" in raw else "",
        "foot": meta.get("foot", "") + ('<script src="/assets/lead.js" defer></script>' if "data-lead" in content else "") + ('<script src="/assets/moed.js" defer></script>' if "moed-form" in content else "") + ('<script src="/assets/yt.js" defer></script>' if 'class="yt"' in content else ""),
    }
    if site:
        key = meta["site"]
        # גרשיים בתוך מאפיין HTML (content="...") שוברים אותו: בתת-האתרים הופכים " ל-״ (שו"ת → שו״ת)
        for k in ("title", "description", "og_title", "og_description"):
            rep[k] = rep[k].replace('"', "״")
        rep.update({
            "site": key, "site_name": site["name"], "site_brand": site.get("brand", site["name"]), "site_short": site["short"], "site_home": site["home"],
            "brand_name": site.get("brand", site["name"]) if key == "kelim" else "מיזם הכלים",
            "brand_sub": "" if key == "kelim" else '<a class="brand-sub" href="' + site["home"] + '">' + site["short"] + "</a>",
            "theme": site["theme"], "site_desc": site["desc"],
            "nav": "".join(f'<a href="{h}"' + (' aria-current="page"' if meta.get("nav") == k else "") + f'>{l}</a>' for k, h, l in site["nav"]),
            "tool": meta.get("tool", ""),
            "shipurim": shipurim_line(meta.get("tool", "")),
            "chesed": "" if meta.get("guest") else news_bar(url_path) + chesed_band(url_path, dict(meta, _login="gsi/client" in raw or "accounts.google.com" in raw)),
            "kurs": "" if meta.get("guest") else kurs_band(url_path, meta),
            "founder": kesher_band(url_path, meta) + founder_block(url_path, meta),
            "fb_note": fb_note(meta.get("tool", "")),
            "lead_endpoint": LEAD_ENDPOINT,
            "site_css": "".join(f'<link rel="stylesheet" href="{c}">' for c in site.get("css", [])),
        })
        rep["foot"] += "".join(f'<script src="{j}" defer></script>' for j in site.get("js", []))
        if url_path in NEWSBAR_PAGES:
            rep["foot"] += '<script src="/assets/news-bar.js" defer></script>'
        if not meta.get("no_precache"):  # דפים רבים מאותו סוג (פרקי תהילים): לא נשמרים מראש בטלפון, רק כשנכנסים אליהם
            site_pages[key].append(url_path)
    for k, v in rep.items():
        html = html.replace("{{" + k + "}}", v)
    if meta.get("guest"):  # דף אורח של אירוע (נשלח בווטסאפ): נקי לגמרי, בלי מעטפת האתר, עוזר, חיפוש, נגישות צפה או סרגל תחתון
        html = guest_clean(html)
    if meta.get("no_hakraa"):  # דף עם מידע אישי רגיש (התיק הרפואי): ההקראה שולחת טקסט לשרת, ולכן לא נטענת
        html = re.sub(r'<script src="/assets/hakraa-daf\.js[^"]*" defer></script>', "", html)
    if url_path in HUB_INLINE:  # הסקריפט כבר מוטמע בראש התוכן: לא טוענים אותו פעם שנייה
        html = html.replace('<script src="/assets/discover.js" defer></script>', "")
    for key in ["yerushalaim", "sipur", "hachana", "moed", "madrich", "kartis"]:
        html = html.replace("{{cur:" + key + "}}", ' aria-current="page"' if meta.get("nav") == key else "")
    if meta.get("manifest") or meta.get("manifest_of"):  # דף שמותקן כאפליקציה משלו (הגשר, הטרמפים): manifest נפרד ליד הדף
        # manifest_of: דף-בן שמשתמש באפליקציה של דף אחר (הלו"ז והפרטיות של הטרמפים) – {"href", "short_name", "apple_touch_icon"}
        man = dict(meta.get("manifest") or meta["manifest_of"])
        href = man.get("href") or f"{url_path}manifest.webmanifest"
        html = re.sub(r'<link rel="manifest" href="[^"]*">', f'<link rel="manifest" href="{href}">', html, count=1)
        html = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")[^"]*', lambda m: m.group(1) + man.get("short_name", ""), html, count=1)
        if man.get("apple_touch_icon"):
            html = html.replace('<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">', f'<link rel="apple-touch-icon" href="{man["apple_touch_icon"]}">')
        if man.get("display") == "browser":  # באייפון: האייקון נפתח בספארי עצמו – עם אותו אחסון (והצימוד) של הדף
            html = html.replace('<meta name="apple-mobile-web-app-capable" content="yes">', '<meta name="apple-mobile-web-app-capable" content="no">')
            html = html.replace('<meta name="mobile-web-app-capable" content="yes">', '<meta name="mobile-web-app-capable" content="no">')
    if meta.get("lang"):
        html = lang_page(html, meta, url)
    elif url_path.startswith("/kodesh/giur/") and '<section class="fb no-print"' in html:
        html = html.replace('<section class="fb no-print"', giur_cta("he", url_path) + '<section class="fb no-print"', 1)
    html = tool_perks(html, url_path, meta, meta.get("site"))
    if url_path == "/kelim/":
        html = dom_counts(html)
    if "<!--KATALOG-" in html:
        html = katalog_fill(html)
    html = oss_notice(html, meta.get("lang"))
    html = version_assets(html)
    if url_path not in EAGER_POSTERS:
        html = lazy_posters(html)
    html = media_pages(html)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    if meta.get("manifest"):
        man = dict({"id": url_path, "start_url": url_path, "scope": url_path, "dir": "rtl", "lang": "he"}, **meta["manifest"])
        man.pop("apple_touch_icon", None)
        (out.parent / "manifest.webmanifest").write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    if meta.get("sw_src"):  # service worker משלו לאפליקציה של הדף (טווח = תיקיית הדף), למשל התראות הטרמפים
        _sw = (ROOT / meta["sw_src"]).read_text(encoding="utf-8")
        _sw = _sw.replace("__CACHE__", url_path.strip("/").replace("/", "-") + "-" + datetime.datetime.now().strftime("%Y%m%d%H%M"))
        (out.parent / "sw.js").write_text(_sw, encoding="utf-8")
    if site and not meta.get("noindex") and not meta.get("no_precache") and not meta.get("watch") and not meta.get("lang") and not re.search(r"/(pratiut|takanon|negishut|tosaf)/$", url_path):
        # רשימת הכלים לתוסף הכרום (kelim/tools.json): כלי חדש באתר מופיע בתוסף בלי לשלוח גרסה לחנות
        cr = meta.get("crumbs") or []
        name = cr[-1][0] if cr else re.split(r"\s[–—|-]\s|:\s", meta["title"])[0].strip()
        t = {"n": name, "d": meta["description"][:120], "u": url_path, "s": site["short"],
             "c": cr[-2][0] if len(cr) > 1 else site["name"]}
        if seo_is_hub(url_path): t["h"] = 1
        if meta.get("ext"): t["x"] = meta["ext"]
        TOOLS_JSON.append(t)
    if in_sitemap(meta):
        pages.append((url, meta.get("priority", "0.6"), path))
    print("built", url_path)

# PWA לכל תת-אתר: manifest + service worker בתיקייה של התת-אתר (הטווח שלו = התיקייה).
SW_SRC = (ROOT / "src" / "sw.js").read_text(encoding="utf-8")
for key, site in SITES.items():
    d = ROOT / key
    d.mkdir(exist_ok=True)
    man = {
        "name": site["name"], "short_name": site["short"], "description": site["desc"],
        "id": site["home"], "start_url": site["home"] + "?utm_source=pwa", "scope": site["home"],
        "display": "standalone", "background_color": site["theme"], "theme_color": site["theme"],
        "dir": "rtl", "lang": "he",
        "icons": [{"src": f"/assets/icon-{site['icon']}-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": f"/assets/icon-{site['icon']}-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}],
    }
    if key == "kelim":  # לחיצה ארוכה על האייקון: ישר לכלים הכי שימושיים
        man["shortcuts"] = [{"name": n, "short_name": n, "url": u + "?utm_source=pwa_shortcut", "icons": [{"src": "/assets/icon-kelim-192.png", "sizes": "192x192"}]}
                            for n, u in [("תמלול", "/kelim/tamlul/"), ("התרופות שלי", "/kelim/briut/trufot/"), ("הכנה לוועדה", "/kelim/shikum/vaada/"), ("הקטנת סרטון", "/kelim/machshev/video/")]]
    if key == "kelim":  # "שיתוף" מאפליקציה אחרת בטלפון: src/sw.js מקבל את הקבצים ומנתב – שמע/וידאו בודד לתמלול, השאר למסדר התיקיות
        man["share_target"] = {"action": "/kelim/machshev/sader/?share=1", "method": "POST", "enctype": "multipart/form-data",
                               "params": {"title": "title", "text": "text", "url": "url", "files": [{"name": "files", "accept": ["*/*", "audio/*", "video/*", "image/*", "audio/ogg", "audio/opus", "audio/mpeg", "audio/mp4", "audio/aac", "audio/amr", "audio/wav", "video/mp4", "video/3gpp", "video/webm"]}]}}
        # "פתח באמצעות" במחשב (אחרי התקנת האתר כאפליקציה): קובץ PDF נפתח בכלי המילוי והחתימה
        man["file_handlers"] = [{"action": "/kelim/machshev/chatima/", "accept": {"application/pdf": [".pdf"]}}]
    (d / "manifest.webmanifest").write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    pre = site_pages[key] + ["/assets/site.css", "/assets/kelim.css", "/assets/kelim.js", "/assets/hakraa-daf.js","/assets/track.js", "/assets/discover.js", "/assets/discover2.js", "/assets/helper.js",
                             "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff",
                             f"/assets/icon-{site['icon']}-192.png"] + site.get("css", []) + site.get("js", []) + site.get("precache", [])
    pre = [vurl(p) if re.search(r"^/assets/.*\.(js|css)$", p) else p for p in pre]
    ver = datetime.datetime.now().strftime("%Y%m%d%H%M")
    (d / "sw.js").write_text(SW_SRC.replace("__CACHE__", f"{key}-{ver}").replace("__PRECACHE__", json.dumps(pre)), encoding="utf-8")
    print(f"pwa {key}: {len(site_pages[key])} pages")

# tools.json: לאתר (התוסף מעדכן ממנו את הרשימה) ועותק בתוך התוסף, למקרה שאין אינטרנט
_tj = json.dumps({"tools": TOOLS_JSON}, ensure_ascii=False, separators=(",", ":"))
for _p in (ROOT / "kelim" / "tools.json", ROOT / "tools" / "chatima-ext" / "tools.json"):
    _p.write_text(_tj, encoding="utf-8", newline="\n")
print("tools.json:", len(TOOLS_JSON), "pages,", sum(1 for t in TOOLS_JSON if "x" in t), "take files")
# ניסוח מייל: הנוסחים והמנוע של /kelim/tochen/mail/ גם בתוך התוסף (כפתור "✍ ניסוח" בג'ימייל, נוסחים בווטסאפ ווב)
for _src, _dst in (("tochen-mail.json", "mail-nusach.json"), ("tochen-mail-fill.js", "mail-fill.js")):
    _b = (ROOT / "assets" / _src).read_bytes()
    _d = ROOT / "tools" / "chatima-ext" / _dst
    if not _d.exists() or _d.read_bytes() != _b:
        _d.write_bytes(_b)

today = datetime.date.today().isoformat()
# lastmod אמיתי: התאריך של הקומיט האחרון שנגע בקובץ המקור של הדף (קובץ ששונה ועוד לא נשמר = היום).
# כשכל הדפים מסומנים "עודכנו היום" גוגל מפסיק לסמוך על התאריך; ככה הוא יודע אילו דפים באמת השתנו.
def _git_dates():
    import subprocess
    run = lambda *a: subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    try:
        out = run("-c", "core.quotepath=off", "log", "--format=@%cs", "--name-only", "--", "src/pages")
        dirty = run("-c", "core.quotepath=off", "status", "--porcelain", "--untracked-files=all", "--", "src/pages")
    except Exception:
        return {}, set()
    dates, cur = {}, today
    for line in out.splitlines():
        if line.startswith("@"):
            cur = line[1:]
        elif line.strip():
            dates.setdefault(line.strip(), cur)
    return dates, {l[3:].strip() for l in dirty.splitlines() if l.strip()}
GIT_DATES, GIT_DIRTY = _git_dates()
def lastmod(path):
    rel = path.relative_to(ROOT).as_posix()
    return today if rel in GIT_DIRTY else GIT_DATES.get(rel, today)
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for url, pr, path in pages:
    sm.append(f"  <url><loc>{url}</loc><lastmod>{lastmod(path)}</lastmod><priority>{pr}</priority></url>")
sm.append("</urlset>")
(ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
# מפת וידאו: רק דפים שבמפת האתר (בלי noindex), לכל דף הסרטונים שמוטמעים בו
_vsm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">']
_watch_vids = {pg: [v for v in VIDEOS if v["id"] == i] for i, pg in WATCH.items()}
for url, pr, path in pages:
    _u = url.replace(BASE, "")
    _vids = _watch_vids.get(_u) or [v for v in VIDEOS_BY_PAGE.get(_u, []) if v["id"] not in WATCH]
    if not _vids:
        continue
    _vsm.append(f"  <url><loc>{url}</loc>" + "".join(
        f'<video:video><video:thumbnail_loc>{yt_thumb(v["id"])}</video:thumbnail_loc><video:title>{html_lib.escape(v["title"][:100])}</video:title>'
        f'<video:description>{html_lib.escape(v["description"][:2000])}</video:description><video:player_loc>https://www.youtube-nocookie.com/embed/{v["id"]}</video:player_loc>'
        f'<video:duration>{v["duration"]}</video:duration><video:publication_date>{v["upload"]}T12:00:00+02:00</video:publication_date></video:video>' for v in _vids) + "</url>")
_vsm.append("</urlset>")
(ROOT / "video-sitemap.xml").write_text("\n".join(_vsm) + "\n", encoding="utf-8", newline="\n")
print("video-sitemap:", len(_vsm) - 3, "pages")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /mohel/todah/\nDisallow: /kelim/apps/*.apk\nSitemap: {BASE}/sitemap.xml\nSitemap: {BASE}/video-sitemap.xml\n", encoding="utf-8", newline="\n")
print("sitemap:", len(pages), "pages")
autolink.report(set(INDEX))
import llms_txt; llms_txt.write(ROOT, BASE, catalog()[0]["topics"], catalog()[1], tool_count())  # /llms.txt: tools/llms_txt.py
# ---------- אינדקס חיפוש לכל האתר (assets/search-index.json) – נוצר בכל build, נטען בחיפוש שבראש כל דף ----------
def write_search_index():
    out = []
    for _p in sorted(SRC.rglob("*.html")):
        _raw = _p.read_text(encoding="utf-8")
        _m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", _raw, re.S)
        if not _m:
            continue
        _meta = json.loads(_m.group(1))
        if not in_sitemap(_meta) or _meta.get("no_mapa"):
            continue
        rel = _p.relative_to(SRC).as_posix()
        u = "/" + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)
        if u in ("/mapa/", "/") or u.startswith("/mohel/todah"):
            continue
        _h1 = re.search(r"<h1[^>]*>(.*?)</h1>", _raw, re.S)
        h1 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", _h1.group(1))).strip() if _h1 else ""
        name = h1 or re.split(r"\s[–—|]\s|:\s", _meta["title"])[0].strip()
        out.append({"u": u, "n": name, "d": (_meta.get("description") or "")[:200], "t": re.split(r"\s\|\s", _meta["title"])[0].strip()})
    (ROOT / "assets" / "search-index.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print("search-index:", len(out), "pages")
write_search_index()
write_catalog()
# דף אישור הכרטיסים של קשר לחיים (8.12.2026): מקור אחד, בלי תבנית האתר ובלי מעקב כי מוצגים בו פרטי נרשמים. נעול במפתח בשרת.
(ROOT / "kelim" / "shiduchim" / "ishur").mkdir(parents=True, exist_ok=True)
(ROOT / "kelim" / "shiduchim" / "ishur" / "index.html").write_bytes((ROOT / "tools" / "shiduchim-worker" / "admin.html").read_bytes())
rel_check()


