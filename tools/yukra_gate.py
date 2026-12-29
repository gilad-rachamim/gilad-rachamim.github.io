# -*- coding: utf-8 -*-
"""שער העיצוב האחיד (assets/yukra.css). בלי בנייה: לוקח את הדף החי, פעם בלי העיצוב ופעם עם
tools/yukra.py וה-CSS המקומי, ומשווה.

  python -X utf8 tools/yukra_gate.py                 דגימה של כ-60 דפים
  python -X utf8 tools/yukra_gate.py /kesef/ /bait/  דפים מסוימים
  --list  רק להדפיס את הדגימה      --shots <תיקייה>  צילום 375 ו-1280 לכל דף

בודק ב-320/375/1280, בהיר וכהה: גלישה לרוחב (מול החי), שגיאות JS, ניגודיות בכותרת,
קישורים וכפתורים שנעלמו, ו-CLS בטלפון עם מעבד ורשת מואטים. קוד יציאה 1 אם נמצאה בעיה.
"""
import argparse, collections, concurrent.futures as cf, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "pages"
sys.path.insert(0, str(ROOT / "tools"))
import yukra, reveal_check

HOST = "https://hakelim.com"
LANGS = ("en", "fr", "ru", "es", "pt")
MUST = ["/kelim/", "/kelim/tamlul/", "/kelim/chanut/", "/kelim/shutafim/", "/kesef/", "/kesef/en/", "/kodesh/shabat/",
        "/limudim/gemara/milim/", "/kelim/briut/bmi/", "/mohel/", "/mohel/yerushalaim/", "/matana/claude/",
        "/matana/mohel-kurs/", "/kelim/shir/karaoke/", "/kelim/claude/kurs/"]


def meta_of(path):
    f = SRC / path.strip("/") / "index.html"
    if not f.exists():
        return {}, ""
    t = f.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->\s*", t, re.S)
    return (json.loads(m.group(1)), t[m.end():]) if m else ({}, t)


def sample(n=60):
    """דף אחד לכל צירוף של תבנית × data-site × שפה × hub × כלי דינמי, ועוד הדפים הקבועים."""
    groups = collections.OrderedDict()
    for f in sorted(SRC.rglob("index.html")):
        path = "/" + f.parent.relative_to(SRC).as_posix().strip(".") + "/"
        path = path.replace("//", "/")
        meta, body = meta_of(path)
        if meta.get("noindex"):
            continue
        styled = yukra.apply(path, meta, body) is not meta or "tool-v2" in meta.get("body_class", "")
        if not styled:
            continue
        parts = path.strip("/").split("/")
        foreign = any(p in LANGS for p in parts)
        hub = len([p for p in parts if p not in LANGS]) <= 1
        dyn = bool(re.search(r'<div[^>]*id="[\w-]+"[^>]*>\s*</div>', body))
        layout = "matana" if meta.get("bare") else "kelim" if meta.get("site") else "mohel"
        groups.setdefault((layout, meta.get("site", ""), foreign, hub, dyn), []).append(path)
    out = [p for p in MUST if (SRC / p.strip("/") / "index.html").exists()]
    out += ["/kelim/fr/", "/en/", "/fr/", "/ru/", "/es/", "/limudim/", "/kesef/en/", "/kodesh/en/", "/bait/fr/"]  # דפי בית זרים, נוצרים ב-build.py
    i = 0
    while len(out) < n and i < 20:
        for g in groups.values():
            if len(out) < n and i < len(g):
                p = g[(i * 7 + len(g) // 2) % len(g)]
                if p not in out:
                    out.append(p)
        i += 1
    return out


def variants(path, html):
    """(בלי העיצוב, עם העיצוב) מתוך ה-HTML החי."""
    m = re.search(r'<body class="([^"]*)"', html)
    live = m.group(1).split() if m else []
    base = [c for c in live if c not in ("tool-v2", "yk-page", "home-v2", "yk-hub")]
    bare = html.replace(yukra.CSS, "")

    def with_body(h, classes):
        return h.replace(m.group(0), '<body class="%s"' % " ".join(classes), 1) if m else h

    meta, _ = meta_of(path)
    meta = dict(meta, body_class=" ".join(c for c in ("home-v2",) if c in live), head=yukra.CSS if "home-v2" in live else "")
    meta.setdefault("site", "")
    dt = re.search(r'<body[^>]*data-tool="([^"]+)"', html)
    if dt and dt[1].startswith(yukra.HUBS):  # דפי בית זרים: אין להם קובץ מקור
        meta.update(tool=dt[1], body_class="")
    if "tool-v2" in meta_of(path)[0].get("body_class", ""):
        meta.update(body_class="tool-v2", head=yukra.CSS)
    res = yukra.apply(path, meta, bare)
    after = with_body(bare, base + res.get("body_class", "").split())
    if yukra.CSS in res.get("head", ""):
        after = after.replace("</head>", yukra.CSS + "</head>", 1)
    return with_body(bare, base), after


CONTRAST = r"""() => {
 const c = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
 const rgba = s => { c.clearRect(0,0,1,1); c.fillStyle='#000'; c.fillStyle=s; c.fillRect(0,0,1,1); const d=c.getImageData(0,0,1,1).data; return [d[0],d[1],d[2],d[3]/255]; };
 const lum = a => a.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const bgOf = e => { const st=[]; for (let n=e;n;n=n.parentElement){ const s=getComputedStyle(n); if(s.backgroundImage!=='none' && !n.matches('body,html')) return null; const x=rgba(s.backgroundColor); if(x[3]>0){st.push(x); if(x[3]>=.99) break;} }
   let o=[255,255,255]; for (const [r,g,b,a] of st.reverse()) o=[r*a+o[0]*(1-a),g*a+o[1]*(1-a),b*a+o[2]*(1-a)]; return o; };
 const bad=[];
 for (const e of document.querySelectorAll('header.k-hero *, header.hero *, .mt-hero *')) {
   const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');
   if (!/[\p{L}\p{N}]/u.test(t) || !e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
   const bg=bgOf(e); if(!bg) continue; const s=getComputedStyle(e); const f=rgba(s.color);
   const fg=[0,1,2].map(i=>f[i]*f[3]+bg[i]*(1-f[3])); const a=lum(fg), b=lum(bg); const r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   if (r < (parseFloat(s.fontSize)>=24?3:4.5)) bad.push(t.slice(0,24)+' '+r.toFixed(1));
 }
 return bad.slice(0,5);
}"""
VIS = r"""() => [...document.querySelectorAll('header.topbar a, main a, main button, main input, main select, main textarea, main img, body>a')]
 .filter(e=>e.checkVisibility({visibilityProperty:true}) && !e.closest('.crumbs,.hk-extbar,.hk-art,.k-tag')  // מוסתרים בכוונה בעיצוב
   && !(innerWidth<600 && e.closest('.topnav')))
 .map(e=>(e.getAttribute('href')||e.id||e.getAttribute('name')||e.getAttribute('src')||e.textContent.trim().slice(0,30)).split('?')[0])"""
CLS = """window.__s=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) __s.push([e.value,
 (e.sources||[]).slice(0,2).map(s=>s.node&&s.node.nodeType===1?s.node.tagName+'.'+s.node.className+'#'+s.node.id:'').join(',')])}).observe({type:'layout-shift',buffered:true});"""


def cls_of(load, html):
    ctx, pg = load(html, 375, slow=True)
    s = pg.evaluate("__s")
    ctx.close()
    return sum(x[0] for x in s), max(s, default=[0, ""])[1]


def see_through(pg):
    """גוללים את כל הדף וממתינים לרשת הביטחון; מקטע שנשאר שקוף = דף לבן (tools/reveal_check.py)."""
    pg.evaluate(reveal_check.SCROLL)
    pg.wait_for_timeout(1500)
    ghost = pg.evaluate(reveal_check.GHOSTS)
    pg.evaluate("scrollTo(0,0)")
    return ghost


def check(path, shots=None, only_cls=False):
    from playwright.sync_api import sync_playwright
    probs = []
    with sync_playwright() as pw:
        br = pw.chromium.launch()

        def load(html, width, dark=False, slow=False):
            mob = width < 600
            ctx = br.new_context(viewport={"width": width, "height": 800}, service_workers="block", is_mobile=mob,
                                 has_touch=mob, color_scheme="dark" if dark else "light")
            if dark:
                ctx.add_init_script("try{localStorage.setItem('hk-a11y',JSON.stringify({theme:'dark'}))}catch(e){}")

            def route(r, q):
                if q.url == HOST + path:
                    r.fulfill(status=200, content_type="text/html; charset=utf-8", body=html)
                elif q.url.startswith(HOST + "/assets/yukra.css"):
                    r.fulfill(status=200, content_type="text/css", path=str(ROOT / "assets" / "yukra.css"))
                elif q.url.startswith(HOST):
                    r.continue_()
                else:
                    r.abort()
            ctx.route("**/*", route)
            pg = ctx.new_page()
            pg.errs = []
            pg.on("pageerror", lambda e: pg.errs.append(str(e)[:120]))
            if slow:
                cdp = ctx.new_cdp_session(pg)
                cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
                cdp.send("Network.enable")
                cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 200000, "uploadThroughput": 90000})
                pg.add_init_script(CLS)
            pg.goto(HOST + path, wait_until="load", timeout=90000)
            pg.wait_for_timeout(2500 if slow else 800)
            return ctx, pg

        try:
            api = br.new_context()
            resp = api.request.get(HOST + path, timeout=60000)
            if resp.status != 200:
                return path, ["live %d" % resp.status]
            before, after = variants(path, resp.text())
            api.close()
            if before == after:
                return path, ["SKIP בלי עיצוב"]
            for mob, widths in () if only_cls else ((True, (375, 320)), (False, (1280,))):
                for dark in (False, True):
                    ctx, pg = load(after, widths[0], dark)
                    b = load(before, widths[0], dark)
                    for w in widths:
                        for p in [pg] + ([b[1]] if b else []):
                            p.set_viewport_size({"width": w, "height": 800})
                            p.wait_for_timeout(200)
                        tag = "%d %s" % (w, "dark" if dark else "light")
                        sw = pg.evaluate("document.documentElement.scrollWidth")
                        ref = b[1].evaluate("document.documentElement.scrollWidth")
                        if sw > max(ref, w):
                            probs.append("%s overflow %d (live %d)" % (tag, sw, ref))
                        c = pg.evaluate(CONTRAST)
                        if c:
                            probs.append("%s contrast %s" % (tag, c))
                        if not dark and w == widths[0]:
                            ghost = see_through(pg)
                            if ghost:
                                probs.append("%s transparent %s" % (tag, ghost))
                        if not dark:
                            lost = collections.Counter(b[1].evaluate(VIS)) - collections.Counter(pg.evaluate(VIS))
                            if lost:
                                probs.append("%s hidden %s" % (tag, list(lost)[:8]))
                            new = [e for e in pg.errs if e not in b[1].errs]
                            if new:
                                probs.append("%s js %s" % (tag, new[:2]))
                        if shots and not dark and w != 320:
                            pathlib.Path(shots).mkdir(parents=True, exist_ok=True)
                            pg.screenshot(path="%s/%s-%d.png" % (shots, path.strip("/").replace("/", "_") or "home", w))
                    ctx.close()
                    b[0].close()
            v, el = cls_of(load, after)
            if v > 0.05:
                v0 = cls_of(load, before)[0]
                if v > v0 + 0.02:
                    probs.append("CLS %.3f (live %.3f) %s" % (v, v0, el))
        except Exception as e:
            probs.append("error %s" % str(e)[:200])
        br.close()
    return path, probs


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--shots")
    ap.add_argument("--cls", action="store_true", help="רק קפיצות (CLS)")
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    paths = a.paths or sample()
    if a.list:
        sys.exit(print("\n".join(paths)))
    bad = 0
    with cf.ProcessPoolExecutor(a.jobs) as ex:
        for f in cf.as_completed([ex.submit(check, p, a.shots, a.cls) for p in paths]):
            path, probs = f.result()
            bad += bool([p for p in probs if not p.startswith("SKIP")])
            print(path, probs or "OK", flush=True)
    print("bad pages:", bad, "of", len(paths))
    sys.exit(1 if bad else 0)
