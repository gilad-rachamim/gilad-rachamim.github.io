# -*- coding: utf-8 -*-
"""בדיקת צבעים: טקסט/פס/שדה שנעלמים (בהיר על בהיר, ובמצב כהה גם כהה על כהה).

  python tools/contrast/check.py --base origin/main   # רק מה שהשינוי הוסיף (כך זה רץ ב-CI, אחרי בנייה)
  python tools/contrast/check.py --all                # סריקה מלאה של הדפים בעברית (כ-20 דקות), בלי השוואה
  python tools/contrast/check.py --pages /kelim/x/ ...
  python tools/contrast/check.py --selftest

השוואה לבסיס: אותו דף נסרק פעם מהעץ הנוכחי ופעם מה-git של הבסיס, ורק ממצא חדש מכשיל.
לכן משטח כהה מכוון שכבר קיים לא מפריע. חריג מכוון חדש: שורת regex ב-allow.txt או התווית contrast-ok ב-PR.
הדפדפן לא יוצא לרשת: כל בקשה נענית מהדיסק או מ-git, ולכן לא נספרות כניסות.
"""
import argparse, asyncio, json, os, pathlib, re, subprocess, sys, urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
SITE = "http://site.test"
MAX_PAGES = 160
CORE = ["/", "/kelim/", "/mohel/", "/limudim/", "/kesef/", "/bait/", "/kodesh/", "/nefesh/", "/esek/", "/matana/", "/en/"]
MIME = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
        ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/json",
        ".txt": "text/plain; charset=utf-8", ".wasm": "application/wasm"}
SKIP_TYPES = ("image", "media", "font")

JS = r"""
() => {
  const parse = s => { if(!s) return null; let m=s.match(/^rgba?\(([^)]+)\)/);
    if(m){const a=m[1].split(/[, \/]+/).filter(Boolean).map(Number);return [a[0],a[1],a[2],a.length>3?a[3]:1]}
    m=s.match(/^color\(srgb ([^)]+)\)/); if(m){const a=m[1].split(/[ \/]+/).filter(Boolean).map(Number);return [a[0]*255,a[1]*255,a[2]*255,a.length>3?a[3]:1]}
    return null };
  const over=(t,b)=>[0,1,2].map(i=>t[i]*t[3]+b[i]*(1-t[3]));
  const lum=c=>{const a=[0,1,2].map(i=>{let v=c[i]/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const cache=new Map();
  const layers=e=>{const c=getComputedStyle(e);const out=[];const img=c.backgroundImage;
    if(img!=='none'){ if(img.includes('url(')) return null;
      const stops=(img.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g)||[]).map(parse).filter(Boolean);
      if(stops.length){const avg=[0,1,2,3].map(i=>stops.reduce((s,k)=>s+k[i],0)/stops.length);out.push(avg)} }
    const k=parse(c.backgroundColor); if(k&&k[3]>0) out.push(k); return out };
  const bgOf=e=>{ if(!e) return [255,255,255]; if(cache.has(e)) return cache.get(e);
    const l=layers(e); let r;
    if(l===null) r=null;
    else if(l.some(k=>k[3]>=.99)){ let i=l.findIndex(k=>k[3]>=.99); r=l[i].slice(0,3); for(let j=i-1;j>=0;j--) r=over(l[j],r) }
    else { r=bgOf(e.parentElement); if(r) for(let j=l.length-1;j>=0;j--) r=over(l[j],r) }
    cache.set(e,r); return r };
  const whiteish=k=>k&&k[3]>0.005&&Math.min(k[0],k[1],k[2])>222;
  const name=e=>e.tagName.toLowerCase()+(e.id&&!/\d/.test(e.id)?'#'+e.id:'')+[...e.classList].slice(0,3).map(c=>'.'+c).join('');
  const sig=e=>[e.parentElement&&e.parentElement.parentElement,e.parentElement,e].filter(Boolean).map(name).join(' > ');
  const found=[];
  for(const e of document.body.querySelectorAll('*')){
    if(e.closest('svg')&&e.tagName!=='svg') continue;
    const r=e.getBoundingClientRect(); if(r.width<8||r.height<4) continue;
    const c=getComputedStyle(e); if(c.visibility!=='visible'||+c.opacity<.3||c.display==='none') continue;
    if(r.right<0||r.left>innerWidth*3||r.bottom+scrollY<0) continue;
    const under=bgOf(e.parentElement), self=bgOf(e);
    const text=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');
    if(self && /[\p{L}\p{N}]/u.test(text) && !/text/.test(c.backgroundClip+c.webkitBackgroundClip)){
      const fg=parse(c.color); if(fg&&fg[3]>0){const mix=over(fg,self); const q=ratio(mix,self);
        const kind=q<2&&lum(self)>.55&&lum(fg)>.45?'light-on-light':q<2&&lum(self)<.12&&lum(fg)<.2?'dark-on-dark':null;
        if(kind) found.push({kind,sig:sig(e),info:c.color+' על '+self.map(Math.round).join(','),sample:text.slice(0,30)}) }}
    if(!under||lum(under)<.7) continue;
    const bg=parse(c.backgroundColor); const bw=parseFloat(c.borderTopWidth)||0, bbw=parseFloat(c.borderBottomWidth)||0;
    const bc=parse(bw?c.borderTopColor:c.borderBottomColor); const hasB=(bw||bbw)>0;
    const whiteBorder=hasB&&whiteish(bc), whiteBg=whiteish(bg)&&bg[3]<.7;
    if(!whiteBorder&&!whiteBg) continue;
    if(c.boxShadow!=='none'||c.backgroundImage!=='none'||c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0) continue;
    const bgSeen=bg&&bg[3]>0&&ratio(over(bg,under),under)>=1.12;
    const bSeen=hasB&&bc&&bc[3]>0&&ratio(over(bc,under),under)>=1.12;
    if(bgSeen||bSeen) continue;
    const content=e.textContent.trim()||e.querySelector('img,svg,canvas,input,video,iframe,button');
    let kind=null;
    if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) kind='field';
    else if(!content&&r.width<innerWidth+5) kind='empty-box';
    else if(e.tagName==='BUTTON') kind='button-no-edge';
    if(kind) found.push({kind,sig:sig(e),info:c.backgroundColor+' '+Math.round(r.width)+'x'+Math.round(r.height),sample:(e.textContent||e.placeholder||'').trim().slice(0,30)});
  }
  return found;
}
"""
# לוחץ על כמה כפתורים בתוך הדף (תוצאות, לוחות, מצב לילה) - בלי לעקוב אחרי קישורים
CLICK = r"""async n=>{window.print=()=>{};window.open=()=>null;
  const all=[...document.querySelectorAll('button,[role=tab],summary')].filter(b=>b.offsetWidth&&!b.closest('a'));
  const night=all.filter(b=>/night|layla|dark|לילה|🌙/i.test(b.className+' '+b.id+' '+b.textContent)).slice(0,2);
  const main=all.filter(b=>b.closest('main')&&!night.includes(b)&&!/share|print|wa\b|מחק|איפוס|שתפו|הדפס|שלח/i.test(b.className+b.textContent)).slice(0,n);
  for(const b of [...main,...night]){try{b.click()}catch(e){} await new Promise(r=>setTimeout(r,100))}}"""


def git(root, *args):
    return subprocess.run(["git", "-C", str(root), "-c", "core.quotepath=off", *args], capture_output=True,
                          text=True, encoding="utf-8", errors="replace", check=True).stdout


class Disk:
    def __init__(self, root):
        self.root = root

    def read(self, rel):
        try:
            return (self.root / rel).read_bytes()
        except OSError:
            return None


class Ref:
    """קבצים מתוך ref של git, בלי checkout."""

    def __init__(self, root, ref):
        self.ref = ref
        self.p = subprocess.Popen(["git", "-C", str(root), "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def read(self, rel):
        if "\n" in rel:
            return None
        self.p.stdin.write(("%s:%s\n" % (self.ref, rel)).encode("utf-8"))
        self.p.stdin.flush()
        head = self.p.stdout.readline().decode("utf-8", "replace").split()
        if len(head) < 3 or not head[-1].isdigit():
            return None
        data = self.p.stdout.read(int(head[-1]) + 1)[:-1]
        return data if head[-2] == "blob" else None


def resolve(src, url_path):
    rel = urllib.parse.unquote(url_path).lstrip("/")
    if ".." in rel.split("/"):
        return None, None
    tries = [rel + "index.html"] if rel == "" or rel.endswith("/") else [rel, rel + "/index.html", rel + ".html"]
    for t in tries:
        data = src.read(t)
        if data is not None:
            return data, t
    return None, None


# אותה "אקראיות" בכל ריצה, כדי שהבסיס והשינוי יציגו את אותו תוכן
SEED = "(()=>{let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647})()"


async def settle(page, ms):
    """מחכים שגם מה שנטען מ-JavaScript (עיצוב, נתונים) יגיע, ושרשת הביטחון לצבעים ב-itzuv.js (אחרי 400ms) תרוץ."""
    try:
        await page.wait_for_load_state("networkidle", timeout=4000)
    except Exception:
        pass
    await page.wait_for_timeout(ms)


async def scan(browser, src, pages, clicks=6, width=390, workers=6, progress=False, wait=800):
    """מחזיר ({דף: {מפתח: ממצא}}, שגיאות)."""
    results, errors = {}, []
    queue = asyncio.Queue()
    for p in pages:
        queue.put_nowait(p)

    async def route(rt):
        u = urllib.parse.urlsplit(rt.request.url)
        ours = u.netloc in ("site.test", "hakelim.com", "www.hakelim.com")
        if rt.request.method != "GET" or not ours or rt.request.resource_type in SKIP_TYPES:
            return await rt.abort()
        data, name = resolve(src, u.path)
        if data is None:
            return await rt.fulfill(status=404, body="")
        await rt.fulfill(status=200, content_type=MIME.get(pathlib.PurePosixPath(name).suffix, "application/octet-stream"),
                         headers={"access-control-allow-origin": "*"}, body=data)

    async def one(ctx, path):
        found = {}
        page = await ctx.new_page()

        async def take(state):
            for it in await page.evaluate(JS):
                found.setdefault(it["kind"] + " | " + it["sig"], {**it, "state": state})

        try:
            page.on("dialog", lambda d: asyncio.ensure_future(d.dismiss()))
            page.on("popup", lambda w: asyncio.ensure_future(w.close()))
            url = SITE + urllib.parse.quote(path)
            await page.goto(url, wait_until="load", timeout=30000)
            await settle(page, wait)
            await page.add_style_tag(content="*{transition:none!important;animation:none!important}")
            await take("בטעינה")
            if clicks:
                await page.evaluate(CLICK, clicks)
                await settle(page, wait)
                if page.url.split("#")[0].split("?")[0] == url:
                    await take("אחרי לחיצה")
            await page.evaluate("document.documentElement.setAttribute('data-theme','dark')")
            await settle(page, wait)
            await take("מצב כהה")
        finally:
            results[path] = found
            await page.close()

    async def worker():
        ctx = await browser.new_context(viewport={"width": width, "height": 800}, color_scheme="light",
                                        reduced_motion="reduce", service_workers="block")
        await ctx.route("**/*", route)
        await ctx.add_init_script(SEED)
        while not queue.empty():
            path = queue.get_nowait()
            try:
                await asyncio.wait_for(one(ctx, path), 40)
            except Exception as e:  # דף תקוע או ניווט: מדווחים וממשיכים
                errors.append([path, (str(e).splitlines() or [type(e).__name__])[0][:120]])
            if progress and len(results) % 100 == 0:
                print(len(results), "/", len(pages), flush=True)
        await ctx.close()

    await asyncio.gather(*[worker() for _ in range(min(workers, len(pages)) or 1)])
    return results, errors


def url_of(rel):
    return "/" + (rel[: -len("index.html")] if rel == "index.html" or rel.endswith("/index.html") else rel)


def spread(pages, n):
    """מדגם מפוזר: לוקחים בסבב מכל תיקייה, כך שכל סוג דף מיוצג."""
    groups = {}
    for p in sorted(pages):
        groups.setdefault("/".join(p.split("/")[:3 if p.count("/") > 2 else 2]), []).append(p)
    out, lists = [], list(groups.values())
    while lists and len(out) < n:
        for g in lists:
            if len(out) < n:
                out.append(g.pop(0))
        lists = [g for g in lists if g]
    return out


def built_pages(root):
    tracked = git(root, "ls-files", "-z", "*.html").split("\0")
    new = git(root, "ls-files", "-z", "-o", "--exclude-standard", "*.html").split("\0")
    skip = ("src/", "tools/", "tests/", "docs/", ".", "store-imgs/", "demo/")
    return [r for r in tracked + new if r and not r.startswith(skip) and (root / r).is_file()]


def pick_pages(root, base_src, merge_base):
    """אילו דפים השינוי יכול לצבוע אחרת. [] = אין שינוי עיצוב."""
    # ב-CI רק מה שה-PR עצמו שינה: הבנייה משכתבת קבצי מקור מחוללים, וזה לא שינוי עיצוב
    span = [merge_base, "HEAD"] if os.environ.get("CI") else [merge_base]
    changed = set(git(root, "diff", "--name-only", *span).split("\n"))
    if not os.environ.get("CI"):
        changed |= set(git(root, "ls-files", "-o", "--exclude-standard", "assets", "src").split("\n"))
    css = sorted(f for f in changed if f.startswith("assets/") and f.endswith(".css"))
    js = sorted(f for f in changed if f.startswith("assets/") and f.endswith(".js")
                and re.search(r"^[+].*(style|color|background|css|classList|className)", git(root, "diff", *span, "--", f), re.M))
    markup = sorted(f for f in changed if re.match(r"src/(layout[\w-]*\.html|partials/|pages/.*\.html)", f) or f == "build.py")
    if not (css or js or markup):
        return [], []
    why = css + js + markup
    norm = lambda b: re.sub(rb"\?v=[\w-]+", b"", b).replace(b"\r", b"")
    users, differ = {a: [] for a in css + js}, []
    for rel in built_pages(root):
        data = (root / rel).read_bytes()
        for a in users:
            if ("/" + a).encode() in data:
                users[a].append(url_of(rel))
        if markup:
            old = base_src.read(rel)
            if old is None or norm(old) != norm(data):
                differ.append(url_of(rel))
    pages = []
    for a, lst in users.items():
        pages += spread(lst, 40)
    pages += spread(differ, 60)
    core = [p for p in CORE if resolve(Disk(root), p)[0] is not None]
    pages = list(dict.fromkeys(pages + core))
    if len(pages) > MAX_PAGES:
        pages = list(dict.fromkeys(spread(pages, MAX_PAGES - len(core)) + core))
    return pages, why


def allowed():
    f = HERE / "allow.txt"
    lines = f.read_text(encoding="utf-8").splitlines() if f.exists() else []
    return [re.compile(x.strip()) for x in lines if x.strip() and not x.startswith("#")]


def report(items, out):
    """items: {מפתח: (ממצא, [דפים])}"""
    for key, (it, pages) in sorted(items.items(), key=lambda kv: -len(kv[1][1])):
        print("✗ %s | %s | %s | «%s» | %d דפים: %s" % (key, it["info"], it["state"], it["sample"], len(pages), " ".join(pages[:3])))
    if out:
        pathlib.Path(out).write_text(json.dumps({k: {**v[0], "pages": v[1]} for k, v in items.items()},
                                                ensure_ascii=False, indent=1), encoding="utf-8")


def group(results, keep=lambda page, key: True):
    rules, items = allowed(), {}
    for page, found in results.items():
        for key, it in found.items():
            if keep(page, key) and not any(r.search(key) for r in rules):
                items.setdefault(key, (it, []))[1].append(page)
    return items


async def with_browser(fn):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        try:
            browser = await p.chromium.launch()
        except Exception:
            browser = await p.chromium.launch(channel="msedge")
        try:
            return await fn(browser)
        finally:
            await browser.close()


async def selftest(browser):
    css = (b"body{background:#fff;color:#111}.bar{height:8px;width:200px;background:rgba(255,255,255,.1)}"
           b".pale{color:#f6f1e7}.ok{background:#123;color:#fff;padding:9px}"
           b"html[data-theme=dark] body{background:#0b1f23}html[data-theme=dark] .lost{color:#123}")
    page = (b'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/a.css"><main><div class="bar"></div>'
            b'<p class="pale">pale</p><p class="ok">fine</p><p class="lost">lost</p></main>')

    class Mem:
        def read(self, rel):
            return {"index.html": page, "a.css": css}.get(rel)

    res, errors = await scan(browser, Mem(), ["/"], clicks=0)
    keys = " ".join(res["/"])
    ok = not errors and "empty-box | " in keys and "p.pale" in keys and "p.lost" in keys and "p.ok" not in keys
    print("selftest", "OK" if ok else "FAILED: %s %s" % (keys, errors))
    return 0 if ok else 1


async def run(a, browser):
    root = pathlib.Path(a.root).resolve()
    disk = Disk(root)
    if a.all or a.pages:
        if a.all:
            sitemap = (root / "sitemap.xml").read_text(encoding="utf-8")
            pages = [urllib.parse.unquote(urllib.parse.urlsplit(u).path) for u in re.findall(r"<loc>([^<]+)</loc>", sitemap)]
            pages = [p for p in pages if not re.search(r"/(en|fr|ru|es|pt)/", p)]
        else:
            pages = a.pages
        res, errors = await scan(browser, disk, pages, a.clicks, a.width, progress=True)
        items = group(res)
        report(items, a.out)
        print("נסרקו %d דפים, %d ממצאים, %d שגיאות" % (len(res), len(items), len(errors)))
        for e in errors[:10]:
            print("  שגיאה:", *e)
        return 1 if items else 0

    merge_base = git(root, "merge-base", a.base, "HEAD").strip()
    base = Ref(root, merge_base)
    pages, why = pick_pages(root, base, merge_base)
    if not pages:
        print("contrast: אין שינוי עיצוב, לא נסרק כלום")
        return 0
    print("contrast: שינוי ב-%s → %d דפים" % (", ".join(why[:6]), len(pages)))
    head, errors = await scan(browser, disk, pages, a.clicks, a.width)
    suspects = [p for p, f in head.items() if f]
    in_base = [p for p in suspects if resolve(base, p)[0] is not None]
    old, _ = await scan(browser, base, in_base, a.clicks, a.width)
    everywhere = {k for f in old.values() for k in f}
    new = lambda page, key: key not in (old[page] if page in old else everywhere)
    items = group(head, new)
    if items:  # בדיקה חוזרת של שני הצדדים: נשאר רק מה שחוזר בשינוי ולא נראה בבסיס באף ריצה
        again_pages = sorted({p for _, ps in items.values() for p in ps})
        again, _ = await scan(browser, disk, again_pages, a.clicks, a.width, workers=2, wait=2500)
        for attempt in range(2):
            old2, _ = await scan(browser, base, [p for p in again_pages if p in old], a.clicks, a.width, workers=2, wait=2500)
            for p, f in old2.items():
                old[p].update(f)
        everywhere.update(k for f in old.values() for k in f)
        items = group(head, lambda page, key: new(page, key) and key in again.get(page, {}))
    report(items, a.out)
    if len(errors) > max(3, len(pages) // 10):
        print("contrast: יותר מדי דפים לא נטענו:", errors[:5])
        return 2
    if items:
        print("\ncontrast: השינוי יצר %d מקומות שבהם משהו נעלם על הרקע. מתקנים את הצבע;"
              " אם זה מכוון: שורה ב-tools/contrast/allow.txt או התווית contrast-ok." % len(items))
        return 1
    print("contrast: תקין, לא נוסף שום דבר שנעלם (%d דפים, %d שגיאות טעינה)" % (len(pages), len(errors)))
    return 0


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="hakelim.com contrast check")
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--root", default=str(HERE.parent.parent))
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--pages", nargs="+")
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--clicks", type=int, default=6)
    ap.add_argument("--width", type=int, default=390)
    ap.add_argument("--out")
    a = ap.parse_args()
    return asyncio.run(with_browser(selftest if a.selftest else lambda b: run(a, b)))


if __name__ == "__main__":
    sys.exit(main())
