#!/usr/bin/env python
"""בדיקת כל דפי האתר בטלפון (375 פיקסלים, בהיר וכהה) ב-playwright.

  python tools/site_audit.py run --out DIR [--tabs 8] [--minutes 9] [--filter /nefesh/]
                                 [--limit N] [--urls FILE] [--local http://127.0.0.1:8000] [--assets]
  python tools/site_audit.py report --out DIR          # סיכום לפי סוג ותבנית + קישורים שבורים

run ממשיך מאיפה שעצר (DIR/results.jsonl). להריץ שוב רק דפים שנכשלו: report כותב
DIR/failed.txt, ואז run --out DIR2 --urls DIR/failed.txt. אנליטיקס חסום.
"""
import argparse, asyncio, collections, json, os, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

HOST = "https://hakelim.com"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOCK = re.compile(r"googletagmanager|google-analytics|analytics\.google|doubleclick|googlesyndication|clarity\.ms|connect\.facebook|cloudflareinsights|\.(mp4|webm|mp3)(\?|$)")

# דוגם את מה שבמסך: טקסט שקוף (opacity) אחרי גלילה
JS_STEP = r"""() => {
  const vh = innerHeight, out = [];
  let seen = 0, hid = 0;
  for (const el of document.querySelectorAll('main :is(h1,h2,h3,p,li,a,button,summary,label)')) {
    const r = el.getBoundingClientRect();
    if (r.right <= 0 || r.left >= innerWidth || r.bottom < vh * .15 || r.top > vh * .75 || r.width < 2 || r.height < 2 || !el.textContent.trim()) continue;
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true })) continue;   // תוכן שהדפדפן עוד לא צייר: המלבן שלו לא אמיתי
    let e = el, why = null;
    for (; e && e !== document.body; e = e.parentElement) {
      if (+getComputedStyle(e).opacity < .1) { why = e.tagName.toLowerCase() + '.' + [...e.classList].slice(0, 3).join('.'); break; }
    }
    if (why && getComputedStyle(el).visibility !== 'hidden' && !/pop|toast|tip|modal|drop|menu/i.test(why)) { hid++; if (out.indexOf(why) < 0) out.push(why); }
    else seen++;
  }
  return hid > 2 || (hid && !seen) ? out.slice(0, 4) : [];
}"""

JS_CONTRAST = r"""() => {
  const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const v = [0, 1, 2].map(i => { const x = c[i] / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cache = new Map();
  const bgOf = el => {
    if (!el) return [255, 255, 255, 1];
    if (cache.has(el)) return cache.get(el);
    const s = getComputedStyle(el), c = parse(s.backgroundColor), img = s.backgroundImage;
    let res;
    if (img !== 'none' && /url\(/.test(img)) res = null;               // רקע תמונה: לא נמדד
    else if (img !== 'none' && /gradient/.test(img)) {
      const cols = (img.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(x => x[3] > .5);
      if (cols.length) res = [0, 1, 2].map(i => cols.reduce((a, x) => a + x[i], 0) / cols.length).concat(1);
      else { const p = bgOf(el.parentElement); res = p && c ? over(c, p) : p; }
    } else if (c && c[3] >= .99) res = c;
    else { const p = bgOf(el.parentElement); res = p && c && c[3] > 0 ? over(c, p) : p; }
    cache.set(el, res); return res;
  };
  const sig = e => e.tagName.toLowerCase() + (e.classList.length ? '.' + [...e.classList].filter(c => !/^fx-|^hk-rise/.test(c)).slice(0, 2).join('.') : '');
  const bad = new Map(), done = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let t, n = 0;
  while ((t = w.nextNode()) && n < 4000) {
    const txt = t.textContent.trim(), el = t.parentElement;
    if (!el || done.has(el) || !/[\p{L}\p{N}]/u.test(txt)) continue;
    done.add(el);
    if (el.closest('script,style,noscript,option,select,svg,canvas,[hidden],[aria-hidden=true],:disabled,[aria-disabled=true]')) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || +s.opacity < .1 || s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text' || s.textShadow !== 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3 || r.right < 0 || r.left > innerWidth) continue;
    n++;
    const bg = bgOf(el); if (!bg) continue;
    let fg = parse(s.webkitTextFillColor || s.color) || parse(s.color); if (!fg) continue;
    fg = over(fg, bg);
    const a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < 3) {
      const k = (el.parentElement ? sig(el.parentElement) + '>' : '') + sig(el);
      if (!bad.has(k)) bad.set(k, { k, r: +ratio.toFixed(2), fg: fg.slice(0, 3).map(Math.round).join(','), bg: bg.slice(0, 3).map(Math.round).join(','), t: txt.slice(0, 40) });
    }
  }
  return [...bad.values()].slice(0, 25);
}"""

JS_STATIC = r"""() => {
  const out = {}, W = document.documentElement.clientWidth;
  const sw = document.documentElement.scrollWidth;
  if (sw > W + 1) {
    let who = '';
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (r.width && (r.right > W + 2 || r.left < -2) && getComputedStyle(e).position !== 'fixed') { who = e.tagName.toLowerCase() + '.' + [...e.classList].slice(0, 2).join('.') + ' < ' + (e.parentElement.className || e.parentElement.tagName).toString().slice(0, 40); break; }
    }
    out.overflow = [{ k: who, t: sw + 'px' }];
  }
  const text = document.body.innerText;
  const tk = text.match(/.{0,30}(\{\{|\}\}|\bundefined\b|\bNaN\b|\[object Object\]|(^|[\s:(])null([\s.,)]|$)).{0,30}/m);
  if (tk) out.token = [{ k: tk[1], t: tk[0] }];
  const imgs = [...document.images].filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth);
  if (imgs.length) out.img = imgs.slice(0, 5).map(i => ({ k: i.getAttribute('src').slice(0, 120), t: i.alt.slice(0, 40) }));
  const h1 = [...document.querySelectorAll('h1')].filter(h => h.textContent.trim());
  if (!h1.length) out.h1 = [{ k: 'no h1', t: document.title.slice(0, 50) }];
  const main = document.querySelector('main') || document.body;
  if (main.innerText.trim().length < 120) out.empty = [{ k: 'main', t: main.innerText.trim().slice(0, 80) }];
  // הכלי ראשון ומועדפים (tools/tool_first.py), בכל השפות
  // דפי תוכן (כתבות, ספרי קריאה, תקנון): אין בהם "כלי" גם כשיש בהם כפתור
  const article = /^\/(kelim\/(bniti-bli-lehiyot-metachnet|eich-lachsoch-kesef|halom-krav|zchuyot-nechei-tzahal|lama-livchor|sfarim|shiduchim\/takanon)|nefesh\/mishpacha|kodesh\/chanuka\/(mekabim|shirim))\//.test(location.pathname);
  if (!article && document.body.classList.contains('tool-v2') && !/^\/(kelim\/|nefesh\/rega\/|kelim\/(pratiut|takanon|negishut).*)$/.test(location.pathname)
      && !/noindex/.test((document.querySelector('meta[name=robots]') || {}).content || '')) {
    const n = document.querySelectorAll('.k-favtop').length;
    if (n !== 1) out.fav = [{ k: n ? 'more than one' : 'missing', t: document.title.slice(0, 50) }];
    const vis = e => e.getBoundingClientRect().height > 1 && getComputedStyle(e).visibility !== 'hidden';
    // דף כלי = יש פקד או כרטיס כלי מחוץ להסברים, לקשורים ולמאמר. בלי כזה זה דף תוכן ואין "כלי מתחת למסך".
    const tool = [...document.querySelectorAll('main :is(.tool,input:not([type=hidden]),select,textarea,canvas,button:not(.k-favtop):not([data-share-tool]),.dom>a,a.card,.card a,.o-card,.sh-card,.h-cat a,.actions a,.bcards a,.ap-dl,[data-tool])')]
      .find(e => vis(e) && !e.closest('.chesed,.dv-sec,.k-perks,.eh-about,.share-row,.rel,.al-more,.seo-txt,.seo-faq,.yte-sec,.founder-band,nav,article,div.ch,#shaala,#join'));
    if (tool) {
      // נמדד ראש המקטע של הכלי (כותרת והוראות הן חלק ממנו): כשהוא במסך הראשון אין כשל, גם אם כפתור ההדפסה עמוק
      let box = tool; while (box.parentElement && box.parentElement !== main) box = box.parentElement;
      const y = e => e.getBoundingClientRect().top + scrollY;
      const top = y(box);
      if (top > innerHeight - 60) out.fold = [{ k: 'tool below first screen', t: Math.round(y(tool)) + 'px' }];
      const sh = [...document.querySelectorAll('main :is(.dv-sec,.share-row,[data-share-tool])')].find(e => vis(e) && !tool.contains(e) && y(e) < top);
      if (sh) out.share_first = [{ k: 'share before tool', t: sh.className.slice(0, 40) }];
    }
  }
  out._links = [...new Set([...document.querySelectorAll('a[href]')].filter(a => a.host === location.host).map(a => a.pathname))];
  return out;
}"""

# לחיצה על "מועדפים" והחזרה למצב הקודם; רץ בדפדפן הבדיקה בלבד
JS_FAV = r"""async () => {
  const b = document.querySelector('.k-favtop'); if (!b) return null;
  const st = () => b.getAttribute('aria-pressed') + '|' + b.textContent.trim();
  const tick = () => new Promise(r => setTimeout(r, 60));
  const a = st(); b.click(); await tick(); const c = st(); b.click(); await tick();
  return a === c ? [{ k: 'click does nothing', t: a }] : (st() !== a ? [{ k: 'does not toggle back', t: st() }] : null);
}"""


def sitemap():
    xml = urllib.request.urlopen(HOST + "/sitemap.xml", timeout=60).read().decode()
    urls = re.findall(r"<loc>([^<]+)</loc>", xml)
    if "<sitemapindex" in xml:
        urls = [u for s in urls for u in re.findall(r"<loc>([^<]+)</loc>", urllib.request.urlopen(s, timeout=60).read().decode())]
    return urls


async def check(page, url, errors):
    errors.clear()
    res = {}
    resp = await page.goto(url, wait_until="domcontentloaded", timeout=30000)
    if resp and resp.status >= 400:
        return {"http": [{"k": str(resp.status), "t": ""}]}
    try:
        await page.wait_for_load_state("load", timeout=8000)
    except Exception:
        pass
    await page.wait_for_timeout(250)
    if "http-equiv=\"refresh\"" in (await page.content())[:2000]:
        return {}
    await page.add_style_tag(content="*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;scroll-behavior:auto!important}")
    hidden = []
    height = await page.evaluate("document.documentElement.scrollHeight")
    step = 650
    ys = list(range(0, max(1, height - 812), step))
    if len(ys) > 12:   # דף ארוך: רצף בהתחלה ואז קפיצות
        ys = ys[:5] + [int(height * f) for f in (.1, .25, .46, .65, .8, .92)] + [height]
    else:
        ys.append(height)
    for y in ys:
        await page.evaluate("y=>scrollTo(0,y)", y)
        await page.wait_for_timeout(110)
        h = await page.evaluate(JS_STEP)
        if h:
            await page.wait_for_timeout(500)
            h = await page.evaluate(JS_STEP)
        hidden += [x for x in h if x not in hidden]
    if hidden:
        res["hidden"] = [{"k": x, "t": ""} for x in hidden[:5]]
    await page.evaluate("()=>{document.documentElement.classList.add('cv-off');document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');scrollTo(0,0)}")
    await page.add_style_tag(content="*{content-visibility:visible!important}.fx-wait,.hk-rise,.rv{opacity:1!important;transform:none!important}")
    await page.wait_for_timeout(200)
    res.update(await page.evaluate(JS_STATIC))
    light = await page.evaluate(JS_CONTRAST)
    if light:
        res["contrast_light"] = light
    await page.evaluate("document.documentElement.setAttribute('data-theme','dark')")
    await page.wait_for_timeout(700)   # רשת הביטחון של המצב הכהה מחכה 250ms
    dark = await page.evaluate(JS_CONTRAST)
    if dark:
        res["contrast_dark"] = dark
    fav = await page.evaluate(JS_FAV)
    if fav:
        res["fav"] = fav
    if errors:
        res["js"] = [{"k": e, "t": ""} for e in dict.fromkeys(errors)][:4]
    return res


async def local_asset(route):
    f = os.path.join(ROOT, *route.request.url.split("?")[0].split("/", 3)[3].split("/"))
    await (route.fulfill(path=f) if os.path.exists(f) else route.fallback())


async def run(a):
    from playwright.async_api import async_playwright
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, "results.jsonl")
    if a.urls:
        urls = [l.strip() for l in open(a.urls, encoding="utf-8") if l.strip()]
    else:
        urls = sitemap()
    urls = [u for u in urls if not a.filter or re.search(a.filter, u)]
    done = set()
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            r = json.loads(line)
            if not r.get("fail"):
                done.add(r["url"])
    todo = [u for u in urls if u not in done]
    if a.limit:
        todo = todo[:a.limit]
    print(f"total {len(urls)} done {len(done)} todo {len(todo)}", flush=True)
    q = asyncio.Queue()
    for u in todo:
        q.put_nowait(u)
    end = time.time() + a.minutes * 60
    count = 0
    out = open(path, "a", encoding="utf-8")

    async def worker(browser):
        nonlocal count
        ctx = page = None
        used, errors = 0, []
        while not q.empty() and time.time() < end:
            url = q.get_nowait()
            if page is None or used >= 150:
                if ctx:
                    await ctx.close()
                ctx = await browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True,
                                                service_workers="block", color_scheme="light")
                await ctx.route(BLOCK, lambda route: route.abort())
                if a.assets:   # בדיקת תיקון לפני העלאה: CSS ו-JS מהמאגר המקומי
                    await ctx.route(re.compile(r"/assets/[^?]+\.(css|js)"), local_asset)
                page = await ctx.new_page()
                page.on("pageerror", lambda e: errors.append(str(e)[:160]))
                page.on("dialog", lambda d: asyncio.ensure_future(d.dismiss()))
                used = 0
            used += 1
            target = url.replace(HOST, a.local) if a.local else url
            try:
                rec = {"url": url, "issues": await asyncio.wait_for(check(page, target, errors), 60)}
            except Exception as e:
                rec = {"url": url, "fail": str(e).split("\n")[0][:200]}
                await ctx.close()
                ctx = page = None
            out.write(json.dumps(rec, ensure_ascii=False) + "\n")
            out.flush()
            count += 1
        if ctx:
            await ctx.close()

    t0 = time.time()
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome")
        await asyncio.gather(*[worker(browser) for _ in range(a.tabs)])
        await browser.close()
    print(f"checked {count} in {int(time.time() - t0)}s, left {q.qsize()}")


def status(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "site-audit"})
        return urllib.request.urlopen(req, timeout=20).status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0


def report(a):
    recs = {}
    for line in open(os.path.join(a.out, "results.jsonl"), encoding="utf-8"):
        r = json.loads(line)
        recs[r["url"]] = r
    groups = collections.defaultdict(lambda: [0, None, None])
    links = collections.defaultdict(set)
    failed, pages = [], collections.Counter()
    for u, r in recs.items():
        if r.get("fail"):
            failed.append(u)
            pages["fail"] += 1
            continue
        issues = r["issues"]
        for l in issues.pop("_links", []):
            links[l].add(u)
        if issues:
            failed.append(u)
        for typ, items in issues.items():
            pages[typ] += 1
            for it in items:
                k = re.sub(r"\d+", "#", it["k"]) if typ in ("js", "hidden", "overflow") else it["k"]
                g = groups[(typ, k)]
                g[0] += 1
                g[1] = g[1] or u
                g[2] = g[2] or it
    known = {u.replace(HOST, "") for u in recs} | {u.replace(HOST, "") for u in sitemap()}
    unknown = [l for l in links if l not in known]
    with ThreadPoolExecutor(12) as ex:
        codes = dict(zip(unknown, ex.map(lambda l: status(HOST + l), unknown)))
    broken = {l: (c, len(links[l]), sorted(links[l])[0]) for l, c in codes.items() if c == 404}
    full = {"pages": len(recs), "by_type": pages,
            "groups": sorted(([t, k, n, u, it] for (t, k), (n, u, it) in groups.items()), key=lambda x: (x[0], -x[2])),
            "broken_links": broken}
    json.dump(full, open(os.path.join(a.out, "report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(a.out, "failed.txt"), "w", encoding="utf-8").write("\n".join(failed))
    print("pages", len(recs), dict(pages), "broken links", len(broken))
    top = collections.Counter()
    for t, k, n, u, it in full["groups"]:
        top[t] += 1
        if top[t] <= a.top:
            extra = f" r={it['r']} fg={it['fg']} bg={it['bg']}" if "r" in it else ""
            print(f"[{t}] {n}x {k[:90]} |{it.get('t', '')[:40]}{extra} | {u.replace(HOST, '')}")
    for l, (c, n, u) in list(broken.items())[:a.top]:
        print(f"[404] {l} ({n} pages, e.g. {u.replace(HOST, '')})")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "report"])
    ap.add_argument("--out", required=True)
    ap.add_argument("--tabs", type=int, default=8)
    ap.add_argument("--minutes", type=float, default=9)
    ap.add_argument("--filter")
    ap.add_argument("--limit", type=int)
    ap.add_argument("--urls")
    ap.add_argument("--local")
    ap.add_argument("--assets", action="store_true", help="CSS/JS מהמאגר במקום מהאתר")
    ap.add_argument("--top", type=int, default=20)
    a = ap.parse_args()
    if a.cmd == "run":
        asyncio.run(run(a))
    else:
        report(a)
