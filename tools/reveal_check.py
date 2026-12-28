# -*- coding: utf-8 -*-
"""בדיקה קבועה ב-CI: אף דף בית (בכל השפות) לא נשאר עם מקטע שקוף ("דף לבן").

  python tools/reveal_check.py        # על העץ הבנוי בתיקיית המאגר

שתי טעינות בטלפון לכל דף: (1) בלי גלילה, המתנה לרשת הביטחון (reveal-net) ואז שום דבר לא שקוף;
(2) בלי JavaScript, שום דבר לא שקוף. ובנוסף: כל קובץ JS שמוסיף מחלקת הסתרה חייב לכלול את reveal-net.
"""
import functools, http.server, pathlib, sys, threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOMES = ("/kelim/", "/en/", "/fr/", "/ru/", "/es/",  # דפי הבית בכל השפות
         "/limudim/", "/kesef/en/", "/kesef/fr/", "/kodesh/en/", "/limudim/en/", "/bait/fr/")  # מרכזים שנמצא בהם תוכן שקוף (28.12)
HIDERS = ("fx-wait", "hk-rise", "hk-wait")  # מחלקות שמסתירות תוכן עד שנגלל אליו
SCROLL = "async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}}"
GHOSTS = """()=>[...document.querySelectorAll('main > *, main .k-sec, main .card, main .h-cat, .hk-c3, .fx-wait, .hk-rise, .hk-wait')]
  .filter(e=>{const s=getComputedStyle(e);return +s.opacity<.1&&s.display!=='none'&&s.visibility!=='hidden'&&e.textContent.trim()&&!e.closest('[hidden]')})
  .slice(0,4).map(e=>e.tagName.toLowerCase()+'.'+[...e.classList].join('.'))"""


def static():
    bad = []
    for f in sorted((ROOT / "assets").glob("*.js")):
        t = f.read_text(encoding="utf-8", errors="ignore")
        if any(c in t and ("add('%s')" % c in t or 'add("%s")' % c in t) for c in HIDERS) and "reveal-net" not in t:
            bad.append("%s: מסתיר תוכן בלי רשת ביטחון (reveal-net)" % f.name)
    return bad


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    from playwright.sync_api import sync_playwright
    bad = static()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % srv.server_address[1]
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for path in HOMES:
            if not (ROOT / path.strip("/") / "index.html").exists():
                continue
            for js in (True, False):
                ctx = br.new_context(viewport={"width": 375, "height": 800}, is_mobile=True, java_script_enabled=js, service_workers="block")
                ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
                pg = ctx.new_page()
                pg.goto(base + path, wait_until="load", timeout=90000)
                if js:
                    pg.wait_for_timeout(7500)  # רשת הביטחון: 6 שניות
                ghost = pg.evaluate(GHOSTS)
                if ghost:
                    bad.append("%s %s: %s" % (path, "אחרי המתנה" if js else "בלי JS", ghost))
                print(path, "js" if js else "no-js", ghost or "OK", flush=True)
                ctx.close()
        br.close()
    srv.shutdown()
    print("\n".join(bad) or "reveal check OK")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
