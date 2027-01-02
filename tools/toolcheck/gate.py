"""שער כלים: כלי שנוסף או השתנה לא מתמזג בלי הוכחה שהוא עובד. הסבר מלא: tools/toolcheck/README.md

usage (אחרי python build.py):
  python tools/toolcheck/gate.py                     הכלים שה-PR נגע בהם (מול origin/main)
  python tools/toolcheck/gate.py --only /kelim/x/    כלי אחד
  python tools/toolcheck/gate.py --all               כל המפרטים
  python tools/toolcheck/gate.py --list              רק מה ייבדק, בלי דפדפן
  python tools/toolcheck/gate.py --from-list FILE    מריץ את מה ש---list כתב
  --shard 2/6   רק המנה ה-2 מתוך 6 (ב-CI: כמה ריצות מקבילות)
  --base REF   --base-url https://hakelim.com  (בדיקה על האתר החי)
"""
import argparse
import datetime, concurrent.futures, contextlib, functools, http.server, json, os, pathlib, re, subprocess, sys, threading, time, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[2]
SPECS = pathlib.Path(__file__).resolve().parent / "specs"
LANGS = {"en", "es", "fr", "pt", "ru", "ar", "am"}
SHARED_OVER = 30          # קובץ שיותר מ-30 כלים טוענים: לא דורשים מפרט לכולם, מריצים את כל הקיימים
PARALLEL = 6
JOBS = int(os.environ.get("TOOLCHECK_JOBS", 4))   # דפים שנבדקים במקביל (רוב הזמן הוא המתנה)
BIG = 300_000             # תשובה גדולה מזה היא "קובץ כבד" שחייבים להצהיר עליו
PHONE = {"width": 390, "height": 844}
ANALYTICS = re.compile(r"googletagmanager|google-analytics|facebook\.(net|com)|clarity\.ms|doubleclick|googleadservices|googlesyndication")
HEAVY_EXT = re.compile(r"\.(wasm|traineddata|onnx|gz)$|worker[^/]*\.js$|traineddata\.js$")
HEBREW = re.compile("[\u0590-\u05ff]")
ASSET = re.compile(r"""assets/[\w./-]*[\w-]\.(?:js|mjs|wasm)|assets/vendor/[\w.-]+/""")


# ---------- אילו דפים ----------

def git(*a):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *a], cwd=ROOT, capture_output=True, encoding="utf-8", errors="replace")
    return r.stdout if r.returncode == 0 else None


def url_of(src):
    return "/" + src[len("src/pages/"):-len("index.html")]


def meta_of(html):
    m = re.match(r"\s*<!--meta(.*?)-->", html, re.S)
    try:
        return json.loads(m.group(1)) if m else {}
    except ValueError:
        return {}


def logic(html):
    """החלק של הדף שקובע איך הוא עובד: סקריפטים ושדות. שינוי טקסט או כותרת לא משנה אותו."""
    body = re.sub(r"(?s)<!--.*?-->", " ", html)
    out = []
    for attrs, code in re.findall(r"(?is)<script\b([^>]*)>(.*?)</script>", body):
        if "json" in attrs:
            continue
        src = re.search(r"""src=["']([^"'?]+)""", attrs)
        out.append(src.group(1) if src else " ".join(code.split()))
    body = re.sub(r"(?is)<(script|style|svg)\b.*?</\1>", " ", body)
    for tag in re.findall(r"(?is)<(?:input|textarea|select|canvas|button)\b[^>]*>", body):
        keep = re.findall(r"""\b(type|id|name|accept|onclick|onchange|oninput|data-[\w-]+)=("[^"]*"|'[^']*')""", tag)
        out.append(tag.split()[0].strip("<>") + repr(keep))
    return "\n".join(out)


def is_tool(html):
    if meta_of(html).get("no_tool"):   # חובה לכתוב סיבה: "no_tool": "כפתור פתיחה של תשובות בלבד"
        return False
    sig = logic(html)
    if re.search(r"^(input(?!.*hidden)|textarea|select|canvas)\b", sig, re.M):
        return True
    has_script = any(not re.match(r"(input|textarea|select|canvas|button)\b", l) for l in sig.split("\n") if l)
    return has_script and bool(re.search(r"^button\b", sig, re.M))


def read(path):
    p = ROOT / path
    return p.read_text(encoding="utf-8", errors="replace") if p.is_file() else ""


@functools.lru_cache(maxsize=None)
def asset_refs(path):
    return frozenset(ASSET.findall(read(path)))


def deps(src):
    """כל הקבצים מ-assets שהדף טוען, גם דרך קובץ אחר."""
    seen, todo = set(), list(asset_refs(src))
    while todo:
        a = todo.pop()
        if a not in seen:
            seen.add(a)
            if not a.endswith("/"):
                todo += asset_refs(a)
    return seen


def pages():
    return {p.relative_to(ROOT).as_posix() for p in (ROOT / "src" / "pages").rglob("index.html")}


def load_specs():
    out = {}
    for f in sorted(SPECS.glob("*.json")):
        s = json.loads(f.read_text(encoding="utf-8"))
        s["_file"] = f.name
        out.setdefault(s["page"], []).append(s)
    return out


def find_specs(url, specs):
    """לדף בשפה אחרת (/x/en/) מספיק המפרט של /x/ (חוץ ממפרט עם "inherit": false)."""
    if url in specs:
        return specs[url]
    parts = url.strip("/").split("/")
    if parts and parts[-1] in LANGS:
        return [s for s in specs.get("/" + "".join(p + "/" for p in parts[:-1]), []) if s.get("inherit", True)]
    return []


def select(base, specs):
    """מחזיר (כתובות לבדיקה, להריץ את כל המפרטים?)."""
    mb = (git("merge-base", base, "HEAD") or "").strip()
    if not mb:
        sys.exit(f"שער כלים: לא נמצא בסיס להשוואה ({base})")
    changed = (git("diff", "--name-only", "--no-renames", mb) or "").split("\n")
    changed += (git("ls-files", "--others", "--exclude-standard") or "").split("\n")
    changed = {c for c in changed if c}
    every = pages()
    urls, run_all = set(), False
    for c in changed:
        if c.startswith(("src/layout", "tools/toolcheck/gate.py")) or c == "build.py":
            run_all = True
        if c.startswith("tools/toolcheck/specs/") and (ROOT / c).is_file():
            urls.add(json.loads(read(c))["page"])
    for c in changed & every:
        new = read(c)
        old = git("show", f"{mb}:{c}")
        if is_tool(new) and (old is None or logic(old) != logic(new)):
            urls.add(url_of(c))
    assets = {c for c in changed if c.startswith("assets/") and re.search(r"\.(js|mjs|wasm|gz|json)$", c)}
    if assets:
        tools = {p: deps(p) for p in every if is_tool(read(p))}
        for a in assets:
            users = [p for p, d in tools.items() if a in d or any(x.endswith("/") and a.startswith(x) for x in d)]
            if len(users) > SHARED_OVER:
                run_all = True
            else:
                urls.update(url_of(p) for p in users)
    return urls, run_all


# ---------- בדיקת המפרט עצמו ----------

def lint(spec, url):
    lang = url.strip("/").split("/")[-1]
    bad = []
    if not any(k in st for st in spec.get("steps", []) for k in ("fill", "upload", "select", "click")):
        bad.append("אין אף פעולת קלט (fill/upload/select/click)")
    e = spec.get("expect", {})
    if not (e.get("download") or (e.get("selector") and len(str(e.get("contains") or e.get("matches") or "")) >= 2)):
        bad.append("expect חייב ערך צפוי מדויק (selector + contains/matches) או download")
    for h in spec.get("heavy", []):
        err = h.get("error", {})
        rx = err.get("matches_" + lang) if lang in LANGS else err.get("matches")
        if not (h.get("block") and err.get("selector") and rx):
            bad.append(f"heavy חייב block, error.selector ו-error.matches{'_' + lang if lang in LANGS else ''}")
        elif lang not in LANGS and not HEBREW.search(rx):
            bad.append("error.matches בדף עברי חייב להיות בעברית")
    return bad


# ---------- ריצה בדפדפן ----------

def glob_rx(pattern):
    return re.compile("^" + ".*".join(map(re.escape, re.split(r"\*+", pattern))) + "$")


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm"}

    def log_message(self, *a):
        pass


@contextlib.contextmanager
def serve(root):
    class Server(http.server.ThreadingHTTPServer):
        def handle_error(self, *a):
            pass
    s = Server(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{s.server_address[1]}"
    finally:
        s.shutdown()


class Run:
    """טעינה אחת של הדף: חוסם/מדמה לפי הצורך, ואוסף שגיאות ובקשות."""

    def __init__(self, browser, base, spec, block=None, mode=None, js=True):
        self.spec, self.base = spec, base
        self.errors, self.requests, self.held = [], [], []
        self.ctx = browser.new_context(viewport=PHONE, is_mobile=True, has_touch=True, accept_downloads=True,
                                       java_script_enabled=js, service_workers="block", locale="he-IL")
        self.ctx.route(ANALYTICS, lambda r: r.fulfill(status=200, content_type="text/javascript", body=""))
        for m in spec.get("mock", []):
            body = json.dumps(m["json"], ensure_ascii=False) if "json" in m else m.get("body", "")
            self.ctx.route(glob_rx(m["url"]), functools.partial(
                lambda r, b, m: r.fulfill(status=m.get("status", 200), body=b, headers={
                    "content-type": m.get("content_type", "application/json"), "access-control-allow-origin": "*"}),
                b=body, m=m))
        if block:
            self.ctx.route(glob_rx(block), functools.partial(self.blocked, mode=mode))
        self.page = self.ctx.new_page()
        if spec.get("date"):     # כלי שתלוי ביום (בשבת אין תפילין): הדף רואה תאריך קבוע, השעון ממשיך לרוץ
            self.page.clock.set_system_time(datetime.datetime.fromisoformat(spec["date"]))
        self.page.on("pageerror", lambda e: self.errors.append(f"שגיאת JavaScript: {e}"))
        self.page.on("console", self.console)
        self.ctx.on("response", self.response)
        self.ctx.on("request", lambda q: self.requests.append(q.url))
        self.ctx.on("requestfailed", self.failed)

    def blocked(self, route, mode):
        if mode == "abort":
            route.abort()
        elif mode == "blockpage":     # סינון אינטרנט: 200 עם דף HTML במקום הקובץ
            route.fulfill(status=200, content_type="text/html; charset=utf-8", body="<!doctype html><h1>האתר חסום</h1>",
                          headers={"access-control-allow-origin": "*"})
        else:
            self.held.append(route)   # "hang": לא עונים לעולם

    def allowed(self, text):
        return any(re.search(p, text) for p in self.spec.get("allow_console", []))

    def console(self, m):
        if m.type == "error" and not self.allowed(m.text) and not m.text.startswith("Failed to load resource"):
            self.errors.append(f"שגיאה בקונסול: {m.text[:200]}")

    def response(self, r):
        own = r.url.startswith(self.base)
        if r.status >= 400 and own and not self.allowed(r.url):
            self.errors.append(f"קובץ חסר ({r.status}): {r.url[len(self.base):]}")
        try:
            if int(r.headers.get("content-length", 0)) > BIG and r.request.resource_type not in ("image", "font", "media", "document"):
                self.requests.append("BIG " + r.url)
        except ValueError:
            pass

    def failed(self, q):
        if q.url.startswith(self.base) and "ERR_ABORTED" not in (q.failure or "") and not self.allowed(q.url):
            self.errors.append(f"בקשה נכשלה: {q.url[len(self.base):]} ({q.failure})")

    def overflow(self):
        w = self.page.evaluate("document.documentElement.scrollWidth")
        if w > PHONE["width"] + 1:
            self.errors.append(f"גלילה לצדדים בטלפון: רוחב {w} במקום {PHONE['width']}")

    def go(self, url):
        self.page.goto(self.base + url, wait_until="load", timeout=60_000)
        self.page.wait_for_timeout(500)

    def ready(self, selector, seconds, stop):
        """ממתין שאפשר ללחוץ. False = הודעת השגיאה כבר על המסך, ולא ממשיכים (לחיצה הייתה דורסת אותה)."""
        end = time.time() + seconds
        while time.time() < end:
            self.page.wait_for_timeout(500)
            if stop():
                return False
            if self.page.is_enabled(selector):
                return True
        return False

    def steps(self, timeout=20_000, stop=None, within=0):
        self.downloads = []
        self.page.on("download", lambda d: self.downloads.append(d))
        for st in self.spec["steps"]:
            if stop and "upload" not in st:
                target = st.get("click") or st.get("fill") or st.get("select") or st.get("press")
                if not self.ready(target, within, stop):
                    return
            if "upload" in st:
                self.page.set_input_files(st["upload"], str(SPECS.parent / st["file"]), timeout=timeout)
            elif "fill" in st:
                self.page.fill(st["fill"], st["value"], timeout=timeout)
            elif "select" in st:
                self.page.select_option(st["select"], st["value"], timeout=timeout)
            elif "click" in st:
                self.page.click(st["click"], timeout=timeout)
            elif "press" in st:
                self.page.press(st["press"], st["key"], timeout=timeout)
            else:
                raise ValueError(f"צעד לא מוכר: {st}")

    def text(self, selector):
        return self.page.evaluate(
            """s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length)
                    .map(e => 'value' in e && e.value !== '' ? e.value : e.innerText).join('\\n')""", selector)

    def wait(self, ok, seconds):
        end = time.time() + seconds
        while True:
            if ok():
                return True
            if time.time() > end:
                return False
            self.page.wait_for_timeout(200)

    def passed(self):
        e = self.spec["expect"]
        if e.get("download"):
            if not self.downloads:
                return False
            data = pathlib.Path(self.downloads[0].path()).read_bytes()
            d = e["download"] if isinstance(e["download"], dict) else {}
            return len(data) >= d.get("min_bytes", 10) and data.startswith(d.get("starts", "").encode("latin-1"))
        t = self.text(e["selector"])
        return e["contains"] in t if e.get("contains") else bool(re.search(e["matches"], t))

    def close(self):
        for r in self.held:
            with contextlib.suppress(Exception):
                r.abort()
        self.ctx.close()


def check(browser, base, url, spec, seen, tested=()):
    """מחזיר רשימת כשלים. ריקה = הכלי הוכח כעובד. seen אוסף את הקבצים שנטענו בריצה תקינה."""
    fails = lint(spec, url)
    if fails:
        return ["המפרט חלש: " + f for f in fails]
    heavy = spec.get("heavy", [])
    lang = url.strip("/").split("/")[-1]
    limit = spec.get("timeout", 60)
    query = spec.get("query", "")   # דף אורחים / לוח: נטען עם ?e=... (התשובה מהשרת מדומה ב-mock)

    # 1. ריצה תקינה: טעינה נקייה, קלט לדוגמה, פלט צפוי
    r = Run(browser, base, spec)
    try:
        r.go(url + query)
        r.overflow()
        r.steps()
        if not r.wait(r.passed, limit):
            seen_now = []   # אבחון: מה כתוב על המסך ברגע הכשל (כשל שקורה רק ב-CI)
            for sel in dict.fromkeys([spec["expect"].get("selector")] + [h["error"]["selector"] for h in heavy]):
                if sel:
                    with contextlib.suppress(Exception):
                        seen_now.append(f"{sel}={r.text(sel)[:160]!r}")
            fails.append(f"הפלט הצפוי לא התקבל תוך {limit} שניות. על המסך: {', '.join(seen_now)}")
        r.overflow()
        for h in heavy:
            rx = h["error"].get("matches_" + lang) if lang in LANGS else h["error"]["matches"]
            if re.search(rx, r.text(h["error"]["selector"])):
                fails.append("הודעת השגיאה מופיעה גם בריצה תקינה, ולכן לא מוכיחה כלום")
        covered = [glob_rx(h["block"]) for h in heavy] + [glob_rx(b) for b in tested] + [glob_rx(m["url"]) for m in spec.get("mock", [])]
        for q in dict.fromkeys(r.requests):
            big, q = q.startswith("BIG "), q.removeprefix("BIG ")
            external = q.startswith("http") and not q.startswith(base) and not ANALYTICS.search(q)
            if (big or external or HEAVY_EXT.search(urllib.parse.urlsplit(q).path)) and not q.startswith(("data:", "blob:")):
                if not any(c.match(q) for c in covered):
                    fails.append(f"הכלי טוען קובץ כבד/חיצוני בלי בדיקת חסימה (heavy): {q.replace(base, '')}")
    except Exception as e:
        fails.append("הריצה נפלה: " + str(e).split("\n")[0][:200])
    fails += dict.fromkeys(r.errors)
    seen.update(r.requests)
    r.close()
    if fails:
        return fails

    # 2. בקרה שלילית: בלי JavaScript המפרט חייב להיכשל, אחרת הוא לא בודק את הכלי
    r = Run(browser, base, spec, js=False)
    try:
        r.go(url + query)
        r.steps(timeout=3_000)
        if r.wait(r.passed, 2):
            fails.append("המפרט ריק: הוא עובר גם כשהכלי כבוי (בלי JavaScript)")
    except Exception:
        pass
    r.close()

    # 3. קובץ כבד חסום / תקוע / דף חסימה: חייבת להופיע הודעת שגיאה, לא המתנה בלי סוף
    # המקרים ה"תקועים" קודם ויחד: הם מחכים לזמן הקצוב של הכלי, וכך לא כל מנה משלמת את ההמתנה הזו
    cases = [(h, m, n) for m, n in (("hang", "תקוע"), ("abort", "חסום"), ("blockpage", "מוחזר דף חסימה")) for h in heavy]
    for i in range(0, len(cases), PARALLEL):     # ממתינים לכולם יחד, כדי שהזמנים לא יצטברו
        waiting = []
        for h, mode, name in cases[i:i + PARALLEL]:
            label = f"כש-{h['block']} {name}"
            r = Run(browser, base, spec, block=h["block"], mode=mode)
            try:
                r.page.goto(base + url + query, wait_until="domcontentloaded", timeout=60_000)
                r.page.wait_for_timeout(500)
                rx = h["error"].get("matches_" + lang) if lang in LANGS else h["error"]["matches"]
                sec = h.get("within", 120)
                deadline = time.time() + sec
                r.steps(stop=lambda: bool(re.search(rx, r.text(h["error"]["selector"]))), within=sec)
                waiting.append((r, h, rx, label, deadline))
            except Exception as e:
                fails.append(f"{label}: הריצה נפלה: {str(e).split(chr(10))[0][:200]}")
                r.close()
        while waiting:
            for item in list(waiting):
                r, h, rx, label, deadline = item
                try:
                    done = r.passed() or bool(re.search(rx, r.text(h["error"]["selector"])))
                    if not done and time.time() < deadline:
                        continue
                    if not done:
                        fails.append(f"{label}: אין הודעת שגיאה תוך {h.get('within', 120)} שניות. על המסך: "
                                     f"{r.text(h['error']['selector'])[:80]!r}")
                except Exception as e:
                    fails.append(f"{label}: הריצה נפלה: {str(e).split(chr(10))[0][:200]}")
                waiting.remove(item)
                r.close()
            if waiting:
                waiting[0][0].page.wait_for_timeout(300)
    return fails


def page_fails(browser, base, url, specs, root, base_url):
    found = find_specs(url, specs)
    if not found:
        return ["אין מפרט בדיקה. להוסיף tools/toolcheck/specs/<שם>.json (ראו tools/toolcheck/README.md)"]
    if not base_url and not (pathlib.Path(root) / url.strip("/") / "index.html").is_file():
        return ["הדף לא בנוי (להריץ קודם python build.py)"]
    seen, fails = set(), []
    tested = [h["block"] for spec in found for h in spec.get("heavy", [])]   # חסימה נבדקת פעם אחת לדף
    for spec in found:
        fails += check(browser, base, url, spec, seen, tested)
    if not fails:   # ספרייה שהדף טוען ואף תרחיש לא הפעיל אותה = חלק בכלי שלא נבדק
        skip = {v for spec in found for v in spec.get("unused_vendor", [])}
        for v in sorted(d for d in deps("src/pages" + url + "index.html") if d.startswith("assets/vendor/") and d.endswith("/")):
            if v not in skip and not any(v in q for q in seen):
                fails.append(f"אף תרחיש לא הפעיל את {v}: להוסיף מפרט שמפעיל את החלק הזה")
    return list(dict.fromkeys(fails))


def run(urls, specs, root, base_url=None):
    from playwright.sync_api import sync_playwright
    results, todo, lock = {}, sorted(urls), threading.Lock()
    ctx = contextlib.nullcontext(base_url.rstrip("/")) if base_url else serve(root)

    def worker(base):
        # ה-API הסינכרוני של playwright אינו בטוח בין תהליכונים: לכל אחד מופע ודפדפן משלו
        with sync_playwright() as p:
            browser = p.chromium.launch()
            while True:
                with lock:
                    if not todo:
                        break
                    url = todo.pop(0)
                t = time.time()
                try:
                    fails = page_fails(browser, base, url, specs, root, base_url)
                except Exception as e:
                    fails = ["הבדיקה קרסה: " + str(e).split("\n")[0][:200]]
                with lock:
                    results[url] = fails
                    print(("✅ " if not fails else "❌ ") + url + f"  ({time.time() - t:.0f} שניות)", flush=True)
                    for f in fails:
                        print("     - " + f, flush=True)
            browser.close()

    with ctx as base:
        n = max(1, min(JOBS, len(todo)))
        with concurrent.futures.ThreadPoolExecutor(n) as pool:
            for f in [pool.submit(worker, base) for _ in range(n)]:
                f.result()
    for url in set(urls) - set(results):
        results[url] = ["הדף לא נבדק"]
    return results


def shard(urls, part):
    """מנה i מתוך n. כל המנות יחד = כל הדפים, בלי כפילויות; שפות של אותו כלי מתפזרות."""
    i, n = map(int, part.split("/"))
    if not 1 <= i <= n:
        sys.exit(f"שער כלים: מנה לא חוקית {part}")
    return set(sorted(urls)[i - 1::n])


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--only", action="append", default=[])
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--from-list", help="קובץ עם הפלט של --list (ב-CI: נבחר לפני הבנייה, שמשנה קבצים)")
    ap.add_argument("--base-url")
    ap.add_argument("--shard")
    a = ap.parse_args()
    specs = load_specs()
    if a.from_list:
        a.only = pathlib.Path(a.from_list).read_text(encoding="utf-8").split()
        if not a.only:
            print("שער כלים: לא נגעו בלוגיקה של אף כלי")
            return 0
    urls, run_all = (set(a.only), False) if a.only else (set(), True) if a.all else select(a.base, specs)
    if run_all:
        urls |= set(specs)
    # כל שפה של כלי עם מפרט שנבחר נבדקת יחד איתו
    every = {url_of(p) for p in pages()}
    # ("inherit": false = המפרט לעברית בלבד: דף שפה בלי מפרט משלו לא נגרר לבדיקה. אם הלוגיקה שלו עצמה השתנתה, select כבר בחר אותו)
    urls |= {v for u in list(urls) if u in specs for l in LANGS for v in [u + l + "/"] if v in every and find_specs(v, specs)}
    if a.list:
        print("\n".join(sorted(urls)))
        return 0
    if not urls:
        print("שער כלים: לא נגעו בלוגיקה של אף כלי")
        return 0
    if a.shard:   # רק אחרי הוספת השפות, אחרת הן חוזרות לכל מנה
        urls = shard(urls, a.shard)
        if not urls:
            return 0
    bad = {u: f for u, f in run(urls, specs, ROOT, a.base_url).items() if f}
    print(f"\nשער כלים: {len(urls) - len(bad)} עברו, {len(bad)} נכשלו")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
