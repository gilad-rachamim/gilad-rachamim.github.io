#!/usr/bin/env python3
# מייצר את דפי החנות מ-products.json אל src/pages/kelim/chanut/ (ואז build.py בונה אותם).
# הרצה:  python -X utf8 tools/chanut/gen.py
# כותב רק את דף החנות ואת דפי המוצרים שיש להם "h1", ולא מוחק כלום. שאר הקבצים בתיקייה
# (תרגומים en/fr, דף תודה, דפים ידניים כמו sefer-halom-krav) נשארים כמו שהם.
# שינוי בדף שנוצר מכאן עושים ב-products.json או כאן, לא ב-HTML, אחרת ההרצה הבאה דורסת אותו.
# תמונות המוצרים (שדה image): python tools/chanut/images.py – אחרי שינוי שם, תגית, נתונים או צבעים.
import json, html, os, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "src", "pages", "kelim", "chanut")
D = json.load(open(os.path.join(ROOT, "tools", "chanut", "products.json"), encoding="utf-8"))
WA = D["wa"]
esc = html.escape


def fix_link(u):
    return u.replace("/chanut/", "/kelim/chanut/") if u.startswith("/chanut/") else u


def buy_url(p, place):
    return f"https://payhip.com/b/{p['payhip']}?utm_source=hakelim&utm_medium=chanut&utm_campaign={p['slug']}&utm_content={place}"


def wa_url(text):
    return f"https://wa.me/{WA}?text=" + urllib.parse.quote(text)


def price_txt(p):
    if p.get("free"):
        return "חינם"
    pr = p["price"]
    return pr + " ₪" if pr.startswith("מ-") is False else pr + " ₪"


def print_btn(p, place):
    """ספר מודפס בבוקפוד, למוצר עם "bookpod" (28.12.2026)."""
    if not p.get("bookpod"):
        return ""
    return (f'<a class="btn" href="https://bookpod.co.il/?sku={p["bookpod"]}" rel="noopener" data-ch="chanut_print" '
            f'data-p="{p["slug"]}" data-pl="{place}">להזמנת הספר המודפס – {p["print_price"]} ₪</a>')


def cover(p, big=False):
    stats = "".join(f"<i>{esc(s)}</i>" for s in p["stats"])
    return (f'<div class="cv{" cv-big" if big else ""}" style="--c1:{p["c1"]};--c2:{p["c2"]}" role="img" aria-label="שער: {esc(p["name"])}">'
            f'<span class="cv-k">{esc(CATN[p["cat"]])}</span><b>{esc(p.get("card_name") or p["name"])}</b><em>{esc(p["tag"])}</em>'
            f'<span class="cv-s">{stats}</span><span class="cv-u">hakelim.com</span></div>')


CATN = {c["id"]: c["name"] for c in D["categories"]}
PAGE_CSS = """
.ch{max-width:64rem;margin:0 auto;padding:0 1rem 5rem}
.ch h2{margin-top:2.2rem}
.chesed{background:linear-gradient(90deg,rgba(216,179,95,.16),rgba(216,179,95,.05));border:1px solid var(--gold);border-radius:14px;padding:.8rem 1rem;text-align:center;margin:1rem 0;line-height:1.7}
.catnav{position:sticky;top:0;z-index:20;display:flex;gap:.5rem;overflow-x:auto;padding:.6rem .2rem;background:var(--bg,#0b1020);border-bottom:1px solid var(--line);scrollbar-width:none}
.catnav a{flex:0 0 auto;padding:.55rem 1rem;border:1px solid var(--line);border-radius:99px;color:var(--cream);text-decoration:none;font-weight:700;min-height:44px;display:inline-flex;align-items:center}
.catnav a:focus-visible,.btn:focus-visible,.card a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.cat{scroll-margin-top:4rem}
.grid{display:grid;grid-template-columns:1fr;gap:1.1rem;margin-top:1rem}
@media(min-width:44rem){.grid{grid-template-columns:1fr 1fr}.grid .card.wide{grid-column:1/-1}}
.card{border:1px solid var(--line);border-radius:20px;overflow:hidden;background:rgba(255,255,255,.03);display:flex;flex-direction:column}
.card .cb{padding:1rem 1.1rem 1.2rem;display:flex;flex-direction:column;gap:.55rem;flex:1}
.card .pr{font-size:1.5rem;font-weight:700;color:var(--cream)}
.card .pr small{font-size:.95rem;font-weight:400;color:var(--muted,inherit)}
.card .row{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:auto}
.card .row .btn{flex:1 1 9rem;text-align:center;min-height:48px;display:inline-flex;align-items:center;justify-content:center}
.lab{display:inline-block;align-self:flex-start;padding:.2rem .7rem;border-radius:99px;background:rgba(216,179,95,.14);border:1px solid var(--gold);font-size:.9rem;color:var(--cream)}
.cv{position:relative;display:flex;flex-direction:column;gap:.5rem;justify-content:flex-end;min-height:15rem;padding:1.2rem 1.2rem 1rem;color:#fff;background:radial-gradient(120% 90% at 85% 0%,color-mix(in srgb,var(--c2) 30%,transparent),transparent 60%),linear-gradient(160deg,var(--c1),#070a14);border-bottom:3px solid var(--c2);overflow:hidden}
.cv-big{min-height:19rem;border-radius:20px;border:1px solid var(--c2)}
.cv .cv-k{position:absolute;top:1rem;inset-inline-start:1.2rem;font-size:.85rem;letter-spacing:.04em;color:var(--c2);font-weight:700}
.cv b{font-family:var(--serif,inherit);font-size:1.7rem;line-height:1.2;color:#fff}
.cv-big b{font-size:2.1rem}
.cv em{font-style:normal;color:#e9e3d2;line-height:1.55;font-size:1rem}
.cv-s{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.3rem}
.cv-s i{font-style:normal;font-size:.85rem;padding:.2rem .65rem;border-radius:99px;border:1px solid var(--c2);color:var(--c2)}
.cv .cv-u{color:#fff;position:absolute;top:1rem;inset-inline-end:1.2rem;font-size:.8rem;opacity:.7}
.pbox{border:1px solid var(--gold);border-radius:18px;padding:1.1rem 1.2rem;background:rgba(216,179,95,.07);margin:1.2rem 0;text-align:center}
.pbox .price{font-size:2.3rem;font-weight:700;color:var(--cream);margin:.1rem 0}
.pbox .btn{min-height:50px;margin:.3rem .2rem}
.quiet{display:block;margin-top:.6rem;font-size:.95rem;color:var(--muted,inherit)}
.quiet a{color:inherit;text-decoration:underline}
.ch details{border-bottom:1px solid var(--line);padding:.8rem 0}
.ch summary{cursor:pointer;font-weight:700;color:var(--cream);min-height:44px;display:flex;align-items:center}
.ch ul.ok li{margin:.4rem 0;line-height:1.7}
.stage{perspective:1100px;margin:1.2rem 0 .4rem;overflow:hidden}
.worlds{display:flex;gap:1rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:1.2rem 1rem 1.6rem;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.worlds::-webkit-scrollbar{display:none}
.world{flex:0 0 min(78vw,19rem);scroll-snap-align:center;text-decoration:none;color:#fff;border-radius:26px;position:relative;transform-style:preserve-3d;transition:transform .25s ease,box-shadow .25s ease;box-shadow:0 18px 40px -18px color-mix(in srgb,var(--c2) 70%,#000);animation:flt 6s ease-in-out infinite}
.world:nth-child(2){animation-delay:-1.5s}.world:nth-child(3){animation-delay:-3s}.world:nth-child(4){animation-delay:-4.5s}
@keyframes flt{0%,100%{translate:0 0}50%{translate:0 -8px}}
.world .cv{min-height:21rem;padding-bottom:4.8rem;border-radius:26px;border:1px solid var(--c2)}
.world .wn{position:absolute;inset-inline:1.2rem;bottom:1.1rem;display:flex;justify-content:space-between;align-items:center;font-weight:700;color:var(--c2);transform:translateZ(40px)}
.world .wn span{background:var(--c2);color:#0b1020;border-radius:99px;padding:.3rem .9rem;min-height:36px;display:inline-flex;align-items:center}
.world:focus-visible{outline:3px solid var(--gold);outline-offset:4px}
.hint{text-align:center;font-size:.95rem;color:var(--muted,inherit);margin:0 0 .6rem}
.js .rv{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s ease}
.js .rv.in{opacity:1;transform:none}
.card{transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease}
.card:hover{transform:translateY(-4px);border-color:var(--gold);box-shadow:0 18px 36px -22px var(--gold)}
@media(min-width:44rem){.worlds{justify-content:center;overflow:visible}.world{flex-basis:15.5rem}}
@media(prefers-reduced-motion:reduce){.world{animation:none}.js .rv{opacity:1;transform:none;transition:none}.card:hover{transform:none}}
.sticky{position:fixed;inset-inline:0;bottom:0;z-index:30;display:flex;gap:.6rem;align-items:center;justify-content:space-between;padding:.6rem 1rem;background:#0b1020f2;border-top:1px solid var(--gold)}
.sticky span{font-weight:700;color:var(--cream);font-size:.95rem;line-height:1.3}
.sticky .btn{min-height:46px;white-space:nowrap}
@media(min-width:44rem){.sticky{display:none}}
/* 17.12.2026: עיצוב חנות בהיר ומפואר: ריווח וכותרות סריף, זהב לכפתור הקנייה ולקו דק */
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch{padding-inline:.65rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch h2,html:not([data-theme="dark"]) body[data-tool^=chanut] .stage .hint{color:#001a5c}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch h2{font-family:var(--serif);font-weight:700;font-size:clamp(1.75rem,7.4vw,2.4rem);line-height:1.2;text-align:center;margin:0 0 1rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch h2::after{content:"";display:block;width:4.5rem;height:3px;margin:.6rem auto 0;border-radius:3px;background:#c9981f}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch>section,html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .cat{background:#fff;border:0;border-radius:24px;box-shadow:0 0 0 1px #c9b377,0 14px 34px rgba(0,26,92,.12);padding:1.8rem .9rem;margin:1.6rem 0;color:#0b1330;line-height:1.8}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .cat{scroll-margin-top:4.6rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .cat>p{text-align:center;max-width:38rem;margin-inline:auto}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card{background:#fff;border:1px solid #c9b377;border-radius:22px;box-shadow:0 12px 28px rgba(0,26,92,.14)}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card:hover{border-color:#8a6a10;box-shadow:0 20px 40px -18px rgba(0,26,92,.45)}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card .cb{padding:1.2rem 1.1rem 1.4rem;gap:.8rem;text-align:center}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card .pr{font-family:var(--serif);font-size:2.3rem;color:#001a5c;line-height:1.1}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card .pr small{font-size:1.1rem;color:#3c4a70}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .lab{align-self:center;background:#eef4ff;border:1px solid #9db4e8;color:#001a5c;font-weight:700}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .btn:not(.btn-gold){background:#fff;border:2px solid #001a5c;color:#001a5c;font-weight:800;border-radius:14px}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .btn-gold,html:not([data-theme="dark"]) body[data-tool^=chanut] .sticky .btn-gold{background:#ffc400;color:#14100a;border-radius:14px;font-weight:800;box-shadow:0 4px 0 #a97c00}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card .row .btn{min-height:52px;flex-basis:100%}
html:not([data-theme="dark"]) body[data-tool^=chanut] .card .row .btn-gold{min-height:56px;font-size:1.15rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .pbox{background:#fff;border:0;border-radius:24px;box-shadow:0 0 0 2px #c9981f,0 18px 40px rgba(0,26,92,.18);padding:1.6rem 1rem;margin:1.6rem 0;color:#0b1330}
html:not([data-theme="dark"]) body[data-tool^=chanut] .pbox .price{font-family:var(--serif);font-size:3.4rem;color:#001a5c;line-height:1.15}
html:not([data-theme="dark"]) body[data-tool^=chanut] .pbox .btn{display:flex;align-items:center;justify-content:center;min-height:56px;margin:.8rem 0 0;font-size:1.15rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch ul.ok{list-style:none;padding:0;max-width:36rem;margin-inline:auto}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch ul.ok li{position:relative;padding:.55rem 2rem .55rem 0;margin:0;border-bottom:1px solid #e4e9f5}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch ul.ok li::before{content:"✓";position:absolute;right:0;font-weight:900;color:#001a5c}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch ul.ok li a{color:#0847c4;font-weight:700}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch details{border-bottom:1px solid #d5deef}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch summary{color:#001a5c;font-size:1.1rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch p.chesed{background:#fff;border:1px solid #c9b377;color:#0b1330;border-radius:18px;padding:1rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .catnav{background:#e3edff;border-bottom:2px solid #001a5c}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .catnav a{background:#fff;border:2px solid #001a5c;color:#001a5c}
html:not([data-theme="dark"]) body[data-tool^=chanut] .cv-big{box-shadow:0 22px 48px rgba(0,26,92,.35);margin-top:1.4rem}
@media(min-width:44rem){html:not([data-theme="dark"]) body[data-tool^=chanut] .card .row .btn{flex-basis:9rem}}
.ch.ch-top{padding-bottom:0}
.ch .feat{text-align:center;border-radius:26px;padding:1.8rem 1rem 1.6rem;margin:1rem auto;max-width:44rem;color:#fff;background:radial-gradient(circle at 85% 0,#1a46c4,#001a5c 65%);box-shadow:0 0 0 3px #c9981f,0 22px 48px rgba(0,26,92,.35)}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch>.feat{margin:1.6rem auto;background:radial-gradient(circle at 85% 0,#1a46c4,#001a5c 65%);color:#fff;box-shadow:0 0 0 3px #c9981f,0 22px 48px rgba(0,26,92,.35);padding:1.8rem 1rem 1.6rem}
.ch .feat p{margin:.6rem 0;color:#fff}
.ch .feat-book img{display:block;width:min(19rem,100%);height:auto;margin:1rem auto;border-radius:14px;box-shadow:0 16px 34px #0007}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .feat p.feat-all,.ch .feat p.feat-all{color:#1c1500}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .feat h2{color:#fff;font-size:clamp(2.1rem,9vw,3.2rem);margin:.2rem 0}
.ch .feat h2{font-family:var(--serif);color:#fff;font-size:clamp(2.1rem,9vw,3.2rem);line-height:1.15}
.ch .feat .feat-k{font-weight:800;color:#ffd84d;margin:0}
.ch .feat .feat-all{display:inline-block;background:#ffd84d;color:#1c1500;font-weight:800;font-size:1.3rem;line-height:1.45;border-radius:14px;padding:.5rem .9rem}
.ch .feat .feat-t{font-size:1.15rem}
.ch .feat ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center}
.ch .feat li{border:1px solid rgba(255,255,255,.55);border-radius:99px;padding:.25rem .8rem;font-weight:700}
.ch .feat .feat-p{font-family:var(--serif);font-size:3.8rem;line-height:1.1;margin:.6rem 0 0}
.ch .feat .feat-p small{font-size:1.4rem}
.ch .feat .btn{display:flex;align-items:center;justify-content:center;min-height:56px;max-width:22rem;margin:.9rem auto 0;font-size:1.2rem}
html:not([data-theme="dark"]) body[data-tool^=chanut] .ch .feat .btn:not(.btn-gold){background:transparent;border-color:#fff;color:#fff}
.ch .feat .btn:not(.btn-gold){border:2px solid #fff;color:#fff;border-radius:14px}
.ch .feat a:not(.btn){color:#ffd84d;font-weight:700;display:inline-block;min-height:44px;line-height:44px}
.sticky{background:#001a5c;border-top:2px solid #c9981f}
.sticky span{color:#fff}
.sticky .btn{min-height:48px}
body:has(.hk-bnav) .sticky{bottom:calc(56px + env(safe-area-inset-bottom))}
"""

JS = """

(function(){document.documentElement.classList.add('js');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!rm){document.querySelectorAll('.world').forEach(function(w){w.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;w.style.transform='rotateY('+(x*16)+'deg) rotateX('+(-y*12)+'deg)';});w.addEventListener('pointerleave',function(){w.style.transform='';});});}
var els=document.querySelectorAll('.rv');if('IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(e){io.observe(e);});}else{els.forEach(function(e){e.classList.add('in');});}
var wr=document.querySelector('.worlds');if(wr&&wr.children.length){var mid=wr.children[Math.min(1,wr.children.length-1)];if(wr.scrollWidth>wr.clientWidth+4){wr.scrollLeft=0;}}
})();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-ch]');if(!a||!window.gtag)return;
var t=a.getAttribute('data-ch');gtag('event',t,{product:a.getAttribute('data-p')||'',place:a.getAttribute('data-pl')||''});});
"""


def meta_block(m):
    return "<!--meta " + json.dumps(m, ensure_ascii=False, indent=1) + " -->\n"


def jsonld(o):
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + "</script>"


def card_html(p, wide=False):
    pid = p["slug"]
    page = p.get("existing") or (f"/kelim/chanut/{pid}/" if p.get("h1") else None)
    wa = wa_url(f"שלום גילעד רחמים, אשמח לשמוע עוד על \"{p['name']}\" (מהחנות באתר)")
    labels = ""
    if p.get("free_label"):
        labels = '<span class="lab">מחולק בחינם באהבה למי שקשה לו</span>'
    if p.get("free"):
        labels = '<span class="lab">ספר חינם</span>'
    if p.get("card_label"):
        labels = f'<span class="lab">{esc(p["card_label"])}</span>'
    pr = "חינם" if p.get("free") else f'{esc(p["price"])} <small>₪</small>'
    pr = esc(p["card_price"]) if p.get("card_price") else pr
    row = []
    if page:
        row.append(f'<a class="btn btn-gold" href="{page}" data-ch="chanut_product" data-p="{pid}" data-pl="card">לפרטים</a>')
    row.append(f'<a class="btn" href="{buy_url(p, "card")}" rel="noopener" data-ch="chanut_buy" data-p="{pid}" data-pl="card">{"להורדה" if p.get("free") else "לרכישה"}</a>')
    row.append(print_btn(p, "card"))
    row.append(f'<a class="btn" href="{wa}" rel="noopener" data-ch="chanut_wa" data-p="{pid}" data-pl="card">שאלו אותי בווטסאפ</a>')
    return (f'<article class="card rv{" wide" if wide else ""}" id="p-{pid}">{cover(p)}<div class="cb">{labels}'
            f'<div class="pr">{pr}</div><div class="row">{"".join(row)}</div></div></article>')


def listed():
    # מוצר עם "hidden" נשאר עם דף חי וקישור Payhip, אבל לא משווק באתר (17.12.2026)
    return [p for p in D["products"] if not p.get("hidden")]


def feature(p):
    """קורס Claude במרכז החנות (17.12.2026)."""
    pid = p["slug"]
    wa = wa_url("שלום גילעד רחמים, קשה לי כלכלית כרגע ואשמח לדעת אם יש קופון לקורס Claude")
    stats = "".join(f"<li>{esc(x)}</li>" for x in p["stats"])
    return (f'<section class="feat" id="p-{pid}" aria-labelledby="h-feat"><p class="feat-k">הקורס המרכזי שלנו</p>'
            f'<h2 id="h-feat">{esc(p["name"])}</h2>'
            f'<p class="feat-all">הכלי של כל הכלים: כך בניתי את הכלים באתר, בלי לדעת לתכנת!</p><p class="feat-t">{esc(p["tag"])}</p><ul>{stats}</ul>'
            f'<p class="feat-p">{esc(p["price"])} <small>₪</small></p>'
            f'<p class="feat-m"><b>מחיר של מחויבות:</b> כדי שתתחייבו ותלמדו באמת, לא לרווח.</p>'
            f'<a class="btn btn-gold" href="{buy_url(p, "feature")}" rel="noopener" data-ch="chanut_buy" data-p="{pid}" data-pl="feature">לרכישת הקורס</a>'
            f'<a class="btn" href="{p["existing"]}" data-ch="chanut_product" data-p="{pid}" data-pl="feature">לכל הפרטים על הקורס</a>'
            f'<p class="feat-q">קשה כלכלית? <a href="{wa}" rel="noopener" data-ch="chanut_wa" data-p="{pid}" data-pl="feature">כתבו לי בווטסאפ</a></p></section>')


def book_feature(p):
    """הספר על הלם קרב בראש החנות (23.12.2026)."""
    pid = p["slug"]
    return (f'<section class="feat feat-book" id="feat-{pid}" aria-labelledby="h-book"><p class="feat-k">ספר חדש של גילעד רחמים</p>'
            f'<h2 id="h-book">{esc(p["name"])}</h2>'
            f'<img src="/assets/sfarim-halom-krav.webp" width="480" height="600" loading="lazy" alt="כריכת הספר אל תגידו לי שזה נגמר">'
            f'<p class="feat-all">{esc(p["tag"])}</p><p class="feat-t">עדות אישית מבפנים, בשפה פשוטה. שלמו כמה שתרצו, גם 0 ₪.</p>'
            f'<a class="btn btn-gold" href="{buy_url(p, "feature")}" rel="noopener" data-ch="chanut_buy" data-p="{pid}" data-pl="feature">קבלו את הספר</a>'
            f'{print_btn(p, "feature")}'
            f'<a class="btn" href="{p["existing"]}" data-ch="chanut_product" data-p="{pid}" data-pl="feature">קראו על הספר</a></section>')


def build_shop():
    cats = D["categories"]
    nav = "".join(f'<a href="#c-{c["id"]}">{esc(c["name"])}</a>' for c in cats)

    first = lambda c: [p for p in listed() if p["cat"] == c["id"]][0]
    worlds = "".join(
        f'<a class="world" style="--c2:{first(c)["c2"]}" href="#c-{c["id"]}" aria-label="{esc(c["name"])}">' + cover([p for p in listed() if p["cat"] == c["id"]][0], False).replace('<span class="cv-k">', '<span class="cv-k" aria-hidden="true">') +
        f'<div class="wn"><span>{esc(c["name"])}</span><b>{len([p for p in listed() if p["cat"] == c["id"]])}</b></div></a>' for c in cats)
    secs = []
    for c in cats:
        ps = [p for p in listed() if p["cat"] == c["id"]]
        ps = sorted(ps, key=lambda p: p["slug"] != "sefer-halom-krav")
        cards = "".join(card_html(p) for p in ps if p["slug"] != "kurs-claude")
        extra = ""
        if c["id"] == "mohel":
            extra = '<p class="fine">מוצרי המוהל נמכרים ב-Payhip. לשאלות על התאמה, כתבו לי בווטסאפ.</p>'
        secs.append(f'<section class="cat" id="c-{c["id"]}" aria-labelledby="h-{c["id"]}"><h2 id="h-{c["id"]}">{esc(c["name"])}</h2><p>{esc(c["intro"])}</p>{extra}<div class="grid">{cards}</div></section>')
    faq = [
        ("למה המחירים נמוכים כל כך?", "כי זה מיזם חסד. המחיר קיים כדי שנתחייב ללמוד ולעשות, כדי שיצא שינוי אמיתי, ולא כדי להרוויח. הכסף לא אמור לחסום אף אחד."),
        ("קשה לי כלכלית. מה עושים?", "כותבים לי בווטסאפ ואשמח לתת קופון. בספרים אפשר לקבל את הספר בחינם באהבה."),
        ("איך מקבלים את המוצר אחרי התשלום?", "הרכישה נעשית ב-Payhip, והקבצים מגיעים מיד למייל. במוצרים שנבנים בשבילכם, כמו כלי ממותג, יש דף צעדים קצר ואחר כך מסירה בווטסאפ."),
        ("יש החזר כספי?", "במרבית המוצרים יש החזר מלא תוך 14 יום מהרכישה. הפרטים מופיעים בדף כל מוצר."),
        ("איך יודעים איזה מוצר מתאים לי?", "כתבו לי בווטסאפ מה אתם צריכים ואמליץ בכנות, גם אם ההמלצה היא על הכלי החינמי באתר."),
        ("הכלים באתר באמת בחינם?", "כן. מאות כלים באתר נשארים בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. החנות היא לספרים, לקורסים ולכלים שנבנים אישית."),
    ]
    items = [{"@type": "ListItem", "position": i + 1, "name": p["name"], "url": D["site"] + (p.get("existing") or f"/kelim/chanut/{p['slug']}/")} for i, p in enumerate([p for p in listed() if p.get("existing") or p.get("h1")])]
    m = {"site": "kelim", "nav": "tchumim", "tool": "chanut_home",
         "title": "ספרים וקורסים דיגיטליים בעברית: החנות של מיזם הכלים | הכלים של גילעד רחמים",
         "description": "ספרים וקורסים דיגיטליים בעברית: קורס Claude, ערכות כלים לעסק קטן, ספרים על כסף ומוטיבציה. מיזם חסד, בלי כוונת רווח, והמחיר לא חוסם אף אחד.",
         "og_title": "ספרים וקורסים דיגיטליים בעברית | החנות של מיזם הכלים", "priority": "0.9", "no_chesed": True, "no_kurs": True,
         "crumbs": [["החנות", None]],
         "head": "<style>" + PAGE_CSS + "</style>" + jsonld({"@context": "https://schema.org", "@type": "ItemList", "name": "החנות של מיזם הכלים", "itemListElement": items}) + jsonld({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}),
         "foot": "<script>" + JS + "</script>"}
    body = f"""
<header class="k-hero">
  <h1>ספרים וקורסים דיגיטליים בעברית</h1>
  <p class="sub">הספרים, הקורסים והכלים האישיים של מיזם הכלים של גילעד רחמים, במקום אחד. קורס קלוד בעברית, ערכות לעסק קטן וספרים קצרים שנכתבו מניסיון.</p>
</header>
<div class="ch ch-top">{feature(next(p for p in D["products"] if p["slug"] == "kurs-claude"))}{book_feature(next(p for p in D["products"] if p["slug"] == "sefer-halom-krav"))}</div>
<div class="stage"><p class="hint">בחרו עולם: ספרים, קורסים, ערכות לעסק</p><div class="worlds">{worlds}</div></div>
<div class="ch">
<p class="chesed"><b>מיזם חסד, בלי כוונת רווח</b> – המחיר קיים כדי שנתחייב ללמוד ולעשות. הכסף לא חוסם אף אחד.</p>
<nav class="catnav" aria-label="קטגוריות החנות">{nav}</nav>
{"".join(secs)}
<section aria-labelledby="h-why"><h2 id="h-why">למה חנות במיזם חינם</h2>
<p>מאות הכלים באתר נשארים בחינם, תמיד. החנות היא בשביל מה שדורש עבודה אישית או לימוד מסודר: קורס שמלמד לבנות עם Claude, ערכות שמתאימות לעסק שלכם, וספרים שנכתבו מחיים אמיתיים.</p>
<p>המחירים נמוכים בכוונה. אנחנו מאמינים שמי שמשלם משהו, אפילו סמלי, גם קורא ועושה, ואז יוצא שינוי אמיתי. ומי שקשה לו, פשוט כותב לי.</p>
<p><a class="btn btn-gold" href="{wa_url('שלום גילעד רחמים, יש לי שאלה על החנות באתר')}" rel="noopener" data-ch="chanut_wa" data-p="shop" data-pl="shop-bottom">שאלו אותי בווטסאפ על כל דבר</a></p></section>
<section aria-labelledby="h-faq"><h2 id="h-faq">שאלות נפוצות על החנות</h2>
{"".join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq)}
<p class="fine">הקורסים והספרים הם של גילעד רחמים, מוהל מוסמך ויוצר מיזם הכלים. השירות עצמאי ואינו מטעם Anthropic. <a href="/kelim/">לכל הכלים החינמיים</a> · <a href="/kelim/claude/">קלוד קוד בעברית</a></p></section>
</div>
"""
    return meta_block(m) + body


def build_product(p):
    pid = p["slug"]
    cat = CATN[p["cat"]]
    pr = p["price"]
    wa = wa_url(f"שלום גילעד רחמים, אשמח לשמוע עוד על \"{p['name']}\" (מדף המוצר באתר)")
    faq = p["faq"]
    ptype = "Book" if p["kind"] == "book" else "Product"
    low = pr.replace("מ-", "")
    ld = {"@context": "https://schema.org", "@type": ptype, "name": p["name"], "description": p["desc"], "inLanguage": "he",
          "url": f"{D['site']}/kelim/chanut/{pid}/", "image": [f"{D['site']}/assets/chanut/{pid}.jpg"],
          "offers": {"@type": "Offer", "price": low, "priceCurrency": "ILS", "availability": "https://schema.org/InStock", "url": buy_url(p, "ld"),
                     "seller": {"@type": "Person", "name": "גילעד רחמים"}}}
    if ptype == "Book":
        ld["author"] = {"@type": "Person", "name": "גילעד רחמים אביעד"}
        ld["publisher"] = {"@type": "Organization", "name": "מיזם הכלים של גילעד רחמים"}
    else:
        ld["brand"] = {"@type": "Brand", "name": "מיזם הכלים של גילעד רחמים"}
    m = {"site": "kelim", "nav": "tchumim", "tool": "chanut_" + pid.replace("-", "_"), "title": p["title"], "description": p["desc"],
         "og_title": p["h1"], "priority": "0.8", "no_chesed": True, "no_kurs": True,
         **({"card_name": p["card_name"]} if p.get("card_name") else {}),
         "crumbs": [["החנות", "/kelim/chanut/"], [p.get("card_name") or p["name"], None]],
         "head": "<style>" + PAGE_CSS + "</style>" + jsonld(ld) + jsonld({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}),
         "foot": "<script>" + JS + "</script>"}
    label = '<p class="lab">מחולק בחינם באהבה למי שקשה לו</p>' if p.get("free_label") else ""
    secs = "".join(f"<section><h2>{esc(s['h'])}</h2>" + "".join(f"<p>{esc(t)}</p>" for t in s["p"]) + "</section>" for s in p["sections"])
    hid = {f"/kelim/chanut/{x['slug']}/" for x in D["products"] if x.get("hidden")}
    related = "".join(f'<li><a href="{fix_link(u)}">{esc(t)}</a></li>' for u, t in p["related"] if fix_link(u) not in hid)
    price_line = f'<div class="price">{esc(pr)} ₪</div>'
    pw = '<p class="fine">מחיר מינימום. מי שרוצה לתת יותר, מחזיק את המיזם.</p>' if p.get("pwyw") else ""
    pitch = p["pitch_html"] + "\n" if p.get("pitch_html") else ""  # HTML חופשי לפני "מה כלול"
    body = f"""
<header class="k-hero">
  <h1>{esc(p['h1'])}</h1>
  <p class="sub">{esc(p['lead'])}</p>
</header>
<div class="ch">
<p class="chesed"><b>מיזם חסד, בלי כוונת רווח</b> – המחיר קיים כדי שנתחייב ללמוד ולעשות.</p>
{cover(p, True)}
<div class="pbox" id="buy">{label}{price_line}{pw}
<a class="btn btn-gold" href="{buy_url(p, 'top')}" rel="noopener" data-ch="chanut_buy" data-p="{pid}" data-pl="top">לרכישה מאובטחת ב-Payhip</a>{print_btn(p, "top")}
<a class="btn" href="{wa}" rel="noopener" data-ch="chanut_wa" data-p="{pid}" data-pl="top">שאלו אותי בווטסאפ</a>
<span class="quiet">קשה כלכלית? <a href="{wa_url('שלום גילעד רחמים, קשה לי כלכלית כרגע ואשמח לדעת אם יש קופון עבור ' + p['name'])}" rel="noopener" data-ch="chanut_wa" data-p="{pid}" data-pl="coupon">כתבו לי בווטסאפ ואשמח לתת קופון</a></span></div>
{pitch}<section><h2>מה כלול</h2><ul class="ok">{"".join(f"<li>{esc(x)}</li>" for x in p['includes'])}</ul></section>
<section><h2>למי זה מתאים</h2><ul class="ok">{"".join(f"<li>{esc(x)}</li>" for x in p['forwho'])}</ul></section>
{secs}
<section aria-labelledby="h-faq"><h2 id="h-faq">שאלות נפוצות</h2>
{"".join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq)}</section>
<section><h2>עוד מהחנות</h2><ul class="ok">{related}<li><a href="/kelim/chanut/">כל הספרים והקורסים בחנות</a></li></ul>
<p class="fine">{esc(cat)} · מאת גילעד רחמים, מוהל מוסמך ויוצר מיזם הכלים. הרכישה הדיגיטלית נעשית ב-Payhip ונשלחת למייל.{" הספר המודפס נמכר ונשלח על ידי בוקפוד." if p.get("bookpod") else ""}</p></section>
</div>
<div class="sticky"><span>{esc(p['name'])}</span><a class="btn btn-gold" href="{buy_url(p, 'sticky')}" rel="noopener" data-ch="chanut_buy" data-p="{pid}" data-pl="sticky">לרכישה</a></div>
"""
    return meta_block(m) + body


def write(folder, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "index.html"), "w", encoding="utf-8") as f:
        f.write(text)


def main():
    write(OUT, build_shop())
    n = 1
    for p in D["products"]:
        if p.get("h1"):
            write(os.path.join(OUT, p["slug"]), build_product(p))
            n += 1
    print("OK:", n, "pages ->", OUT)


main()
