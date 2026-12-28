"""פסקי הלכה: דף רכז ושערים מתוך tools/data/halacha-hub.json.

python -I -X utf8 tools/gen_halacha.py
Writes src/pages/kodesh/halacha/ (hub + one page per gate), assets/halacha-hub.js, the back-to-gate block
on every tool page (between <!--halacha-nav--> markers), and registers the pages in src/discover/kw.json +
topics.json. Idempotent: run again after editing the JSON. assets/halacha-hub.css is edited by hand."""
import hashlib
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ROOT / "src" / "pages"
BASE = "/kodesh/halacha/"
CSS = '<link rel="stylesheet" href="/assets/halacha-hub.css">'
NOTE = ("המקור: תשובות הרב שאול עזריאל לשואלים, עם קישור מכל כלי. הכלים אינם מחליפים שאלת רב: "
        "במקרה חדש, מורכב או שיש בו ספק, שאלו רב.")


def esc(t):
    return html.escape(t, quote=True)


def page_file(url):
    return PAGES / url.strip("/") / "index.html"


def slim(idx):
    """אותו חיפוש בקובץ קטן יותר (שער הכלים: עד 300KB): פריט שמילותיו כלולות בפריט אחר של אותו כלי נשמט."""
    out = {}
    for url, (main_text, items) in idx.items():
        sets = [set(o.split()) for o in items]
        keep = [o for i, o in enumerate(items)
                if not any(sets[i] < sets[j] or (sets[i] == sets[j] and j < i) for j in range(len(items)) if j != i)]
        out[url] = [main_text, "|".join(o.replace("|", " ") for o in keep)]
    return out


def write(p, t):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8", newline="\n")


def count(gate, tools):
    return sum(t["gate"] == gate for t in tools)


def card(t, gates):
    g = gates[t["gate"]]
    return ('<li style="--c:%s"><a class="hh-card" href="%s" data-hh="%s"><span class="hh-tag">%s</span><b>%s</b><span>%s</span></a></li>'
            % (g["color"], t["url"], t["url"], esc(t["tag"]), esc(t["title"]), esc(t["line"])))


def chips(gates, current=None):
    out = ['<a href="%s"%s>כל השערים</a>' % (BASE, ' aria-current="page"' if current is None else "")]
    for s, g in gates.items():
        out.append('<a href="%s%s/" style="--c:%s"%s>%s %s</a>'
                   % (BASE, s, g["color"], ' aria-current="page"' if s == current else "", g["emoji"], esc(g["name"])))
    return '<nav class="hh-chips no-print" aria-label="שערי ההלכה">' + "".join(out) + "</nav>"


def options(url):
    """השאלות והמקרים שהכלי עצמו מציע (ה-datalist שלו)."""
    opts = re.findall(r'<option value="([^"]+)"', page_file(url).read_text(encoding="utf-8"))
    return [o for o in (html.unescape(x) for x in opts) if re.search("[א-ת]", o)]


def gate_card(t, gates, n):
    """כרטיס בשער: שם הכלי ככותרת, ומקרים לדוגמה מתוכו."""
    ex = list(dict.fromkeys(options(t["url"])))[:n]
    c = card(t, gates).replace("<b>", "<h3>").replace("</b>", "</h3>")
    if ex:
        c = c.replace("</a></li>", '<span class="hh-ex">לדוגמה: %s</span></a></li>' % esc(" · ".join(ex)))
    return c


def crest(emoji, color):
    return '<div class="hh-crest" style="--c:%s" aria-hidden="true"><span>%s</span></div>\n' % (color, emoji)


def groups_block(g, gates, tools):
    """כרטיסי השער מחולקים לכותרות קבוצה, עם קפיצה מהירה לכל קבוצה."""
    by_url = {t["url"]: t for t in tools}
    jump = "".join('<li><a href="#g%d">%s</a></li>' % (i, esc(n)) for i, (n, _) in enumerate(g["groups"], 1))
    out = ['<nav class="hh-jump no-print" aria-label="קבוצות בשער"><ul>%s</ul></nav>\n' % jump]
    for i, (name, urls) in enumerate(g["groups"], 1):
        out.append('<h2 class="hh-band" id="g%d"><span>%s</span><small>%s</small></h2>\n<ul class="hh-cards">%s</ul>\n'
                   % (i, esc(name), "כלי אחד" if len(urls) == 1 else "%d כלים" % len(urls),
                      "".join(gate_card(by_url[u], gates, 4 if len(tools) > 11 else 14) for u in urls)))
    return "".join(out)


def next_gates(gates, slug):
    keys = list(gates)
    i = keys.index(slug)
    links = "".join('<a href="%s%s/" style="--c:%s"><small>%s</small><b>%s %s</b></a>'
                    % (BASE, k, gates[k]["color"], label, gates[k]["emoji"], esc(gates[k]["name"]))
                    for label, k in (("השער הקודם", keys[i - 1]), ("השער הבא", keys[(i + 1) % len(keys)])))
    return '<nav class="hh-pn no-print" aria-label="מעבר בין השערים">%s</nav>\n' % links


def faq_block(faq):
    items = "".join("<details><summary>%s</summary><p>%s</p></details>\n" % (esc(q), esc(a)) for q, a in faq)
    return '<div class="hh-wrap seo-faq"><h2>שאלות ותשובות</h2>\n%s</div>\n' % items


def ld(faq):
    d = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False).replace("<", "\\u003c") + "</script>"


def page(d, h1, sub, crumbs, faq, body, tool, extra_meta, foot=""):
    meta = {"site": "kelim", "nav": "tchumim", "tool": tool, "title": d["title"], "description": d["description"],
            "og_title": d["title"], "priority": "0.8", "no_kurs": True, "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css">' + CSS + ld(faq)}
    meta.update(extra_meta)
    if foot:
        meta["foot"] = foot
    hero = '<header class="k-hero">\n  <h1>%s</h1>\n  <p class="sub">%s</p>\n</header>\n' % (esc(h1), esc(sub))
    return "<!--meta " + json.dumps(meta, ensure_ascii=False, indent=2) + " -->\n" + hero + body


def intro(paras):
    return "".join("<p>%s</p>\n" % esc(p) for p in paras)


def hub_page(data, gates):
    d, tools = data["hub"], data["tools"]
    tiles = "".join(
        '<li><a class="hh-gate" style="--c:%s" href="%s%s/"><span aria-hidden="true">%s</span><b>%s</b><em>%s</em><small>%d כלים</small></a></li>'
        % (g["color"], BASE, s, g["emoji"], esc(g["tile"]), esc(g["line"]), count(s, tools)) for s, g in gates.items())
    body = (crest("📜", "#0e3b43") + chips(gates) +
            '<div class="hh-wrap hh-main">\n'
            '<div class="hh-search" role="search" hidden><label for="hh-q">מה קרה? כתבו מילה</label>'
            '<input id="hh-q" type="search" autocomplete="off" placeholder="למשל: טלטול, במבה, שכחתי"></div>\n'
            '<p class="hh-status" role="status"></p>\n'
            '<ul class="hh-cards" id="hh-results" hidden>%s</ul>\n'
            '<h2>בחרו שער</h2>\n<ul class="hh-gates">%s</ul>\n'
            '<h2>הכלים המבוקשים</h2>\n<ul class="hh-cards">%s</ul>\n'
            '<h2>איך עובדים עם פסקי ההלכה כאן</h2>\n%s<p class="hh-note">%s</p>\n</div>\n'
            % ("".join(card(t, gates) for t in tools), tiles,
               "".join(card(t, gates) for t in tools if t.get("popular")), intro(d["intro"]), esc(NOTE))
            + faq_block(d["faq"]))
    return page(d, d["h1"], d["sub"], [["קודש", "/kodesh/"], ["פסקי הלכה", None]], d["faq"], body, "halacha-hub", {},
                '<script src="/assets/halacha-hub.js" defer></script>')


def gate_page(data, gates, slug):
    g, tools = gates[slug], [t for t in data["tools"] if t["gate"] == slug]
    extra = ('<p><a class="hh-more" href="%s">%s ←</a></p>\n' % (g["extra_link"][0], esc(g["extra_link"][1]))) if g.get("extra_link") else ""
    body = (crest(g["emoji"], g["color"]) + chips(gates, slug) +
            '<div class="hh-wrap">\n<h2>%d כלים בשער: בחרו את השאלה שלכם</h2>\n%s'
            '<h2>איך להשתמש בשער %s</h2>\n%s%s<p class="hh-note">%s</p>\n'
            '%s<p><a class="hh-more" href="%s">לחיפוש בכל פסקי ההלכה ←</a></p>\n</div>\n'
            % (len(tools), groups_block(g, gates, tools), esc(g["name"]), intro(g["intro"]), extra, esc(NOTE),
               next_gates(gates, slug), BASE)
            + faq_block(g["faq"]))
    return page(g, g["h1"], "%d כלים: כותבים מה קרה ומגיעים לתשובה." % len(tools),
                [["קודש", "/kodesh/"], ["פסקי הלכה", BASE], [g["name"], None]], g["faq"], body, "halacha-" + slug, {"no_rel": True})


def inject(data, gates):
    """Back-to-gate + 3 related tools on each tool page. Only the marked block is added or replaced."""
    by_gate = {}
    for t in data["tools"]:
        by_gate.setdefault(t["gate"], []).append(t)
    for slug, tools in by_gate.items():
        g = gates[slug]
        for i, t in enumerate(tools):
            rel = [tools[(i + k) % len(tools)] for k in (1, 2, 3)]
            block = ('<!--halacha-nav-->\n%s<nav class="hh-back no-print" aria-label="עוד פסקי הלכה" style="--c:%s">'
                     '<a class="hh-up" href="%s%s/">%s כל הכלים בשער %s ←</a><ul>%s</ul></nav>\n<!--/halacha-nav-->\n'
                     % (CSS, g["color"], BASE, slug, g["emoji"], esc(g["name"]),
                        "".join('<li><a href="%s">%s</a></li>' % (r["url"], esc(r["title"])) for r in rel)))
            p = page_file(t["url"])
            text = p.read_text(encoding="utf-8")
            text = re.sub(r"<!--halacha-nav-->.*?<!--/halacha-nav-->\n", "", text, flags=re.S)
            at = next((text.find(m) for m in ("<!--seo-txt-->", '<section class="k-sec seo-') if m in text), -1)
            text = text.rstrip("\n") + "\n" + block if at < 0 else text[:at] + block + text[at:]
            write(p, text)


def data_files(idx, limit=200_000):
    """הנתונים בקבצים נפרדים (עד 200KB כל אחד), נטענים רק כשמתחילים לחפש."""
    parts, cur, size = [], {}, 0
    for url, val in idx.items():
        n = len(json.dumps({url: val}, ensure_ascii=False).encode("utf-8"))
        if cur and size + n > limit:
            parts.append(cur)
            cur, size = {}, 0
        cur[url] = val
        size += n
    parts.append(cur)
    for old in (ROOT / "assets").glob("halacha-hub-data*.js"):
        old.unlink()
    out = []
    for i, part in enumerate(parts, 1):
        js = "(window.HH_IDX = window.HH_IDX || []).push(%s);\n" % json.dumps(part, ensure_ascii=False, separators=(",", ":"))
        name = "halacha-hub-data%d.js" % i
        write(ROOT / "assets" / name, js)
        out.append("/assets/%s?h=%s" % (name, hashlib.md5(js.encode("utf-8")).hexdigest()[:8]))
    return out


def words(s):
    return [w for w in re.sub(r"[^א-ת0-9 ]", " ", s).split() if w]


def script(data, gates):
    """Search index: card texts + synonyms + the item names each tool already offers (its datalist)."""
    idx = {}
    for t in data["tools"]:
        opts = options(t["url"])
        idx[t["url"]] = [" ".join([t["title"], t["tag"], t["line"], t["syn"], gates[t["gate"]]["tile"]]), opts]
    js = """// Generated by tools/gen_halacha.py from tools/data/halacha-hub.json - do not edit.
(function () {
  var IDX = {}, FILES = %s, loading = false;
  var q = document.getElementById('hh-q'), box = document.getElementById('hh-results'), st = document.querySelector('.hh-status');
  if (!q || !box) return;
  q.parentNode.hidden = false;
  function norm(s) { return s.replace(/[\\u0591-\\u05c7"'\\u05f3\\u05f4]/g, '').toLowerCase(); }
  function has(hay, w) { return hay.indexOf(w) > -1 || (w.length > 3 && 'הבלומש'.indexOf(w[0]) > -1 && hay.indexOf(w.slice(1)) > -1); }
  function load() {
    if (loading) return;
    loading = true;
    var left = FILES.length;
    FILES.forEach(function (src) {
      var el = document.createElement('script');
      el.src = src;
      el.onload = function () {
        if (--left) return;
        (window.HH_IDX || []).forEach(function (part) { for (var k in part) IDX[k] = part[k]; });
        left = 0; if (q.value) run();
      };
      el.onerror = function () { loading = false; st.textContent = 'החיפוש לא נטען. בחרו שער, או רעננו את הדף.'; };
      document.head.appendChild(el);
    });
  }
  function ready() { for (var k in IDX) return true; return false; }
  function run() {
    load();
    if (!ready()) return;
    var ws = norm(q.value).split(/\\s+/).filter(function (w) { return w.length > 1; }), found = [];
    Array.prototype.forEach.call(box.children, function (li, n) {
      var a = li.firstChild, e = IDX[a.getAttribute('data-hh')], main = norm(e[0]), best = '', score = 0;
      ws.forEach(function (w) { if (has(main, w)) score += 10; });
      var opt = 0;
      (e[1] ? e[1].split('|') : []).forEach(function (o) {
        var h = norm(o), c = 0;
        ws.forEach(function (w) { if (has(h, w)) c++; });
        if (c > opt) { opt = c; best = o; }
      });
      score += opt * 3;
      var hint = a.querySelector('.hh-hit');
      if (hint) a.removeChild(hint);
      if (best) { hint = document.createElement('em'); hint.className = 'hh-hit'; hint.textContent = 'נמצא בכלי: ' + best; a.appendChild(hint); }
      li.hidden = !score;
      found.push([score, n, li]);
    });
    found.sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    var hits = found.filter(function (f) { return f[0]; }).length;
    found.forEach(function (f) { box.appendChild(f[2]); });
    box.hidden = !ws.length || !hits;
    st.textContent = !ws.length ? '' : hits ? 'כלים מתאימים: ' + hits : 'לא מצאנו. נסו מילה אחרת, בחרו שער, או שאלו רב.';
  }
  q.addEventListener('focus', load);
  q.addEventListener('input', run);
  if (q.value) run();
})();
""" % json.dumps(data_files(slim(idx)))
    write(ROOT / "assets" / "halacha-hub.js", js)


def register(data, gates):
    """Text insertion, so the rest of each file keeps its formatting."""
    p = ROOT / "src" / "discover" / "kw.json"
    t = p.read_text(encoding="utf-8")
    kw = {BASE: "פסקי הלכה; פסקי הלכות; הלכה למעשה; הרב שאול עזריאל; שאלות בהלכה"}
    for s, g in gates.items():
        kw[BASE + s + "/"] = "; ".join(dict.fromkeys([g["name"], g["h1"]] + [x["tag"] for x in data["tools"] if x["gate"] == s]))
    for url, words_ in kw.items():
        if url not in json.loads(t):
            k = t.index("{") + 1
            t = t[:k] + "%s: %s, " % (json.dumps(url), json.dumps(words_, ensure_ascii=False)) + t[k:]
    json.loads(t)
    write(p, t)
    p = ROOT / "src" / "discover" / "topics.json"
    t = p.read_text(encoding="utf-8")
    if json.dumps(BASE) not in t:
        m = re.search(r'([ \t]*)"/kodesh/kashrut/"', t)
        t = t[:m.start()] + m[1] + json.dumps(BASE) + ",\n" + t[m.start():]
        json.loads(t)
        write(p, t)


def check(data, gates):
    urls = [t["url"] for t in data["tools"]]
    assert len(urls) == len(set(urls)), "duplicate tool"
    for t in data["tools"]:
        assert t["gate"] in gates and page_file(t["url"]).is_file(), t["url"]
    for s, g in list(gates.items()) + [("hub", data["hub"])]:
        assert 4 <= len(g["faq"]) <= 6, s + ": faq"
        n = len(words(" ".join(g["intro"])))
        assert 150 <= n <= 250, "%s: intro %d words" % (s, n)
        assert s == "hub" or count(s, data["tools"]) >= 4, s + ": under 4 tools"
        if s != "hub":
            assert sorted(u for _, urls in g["groups"] for u in urls) == sorted(
                t["url"] for t in data["tools"] if t["gate"] == s), s + ": groups do not match the gate's tools"
        print(s, "intro", n, "words, title", len(g["title"]))


def main():
    data = json.loads((ROOT / "tools" / "data" / "halacha-hub.json").read_text(encoding="utf-8"))
    gates = {g["slug"]: g for g in data["gates"]}
    check(data, gates)
    write(page_file(BASE), hub_page(data, gates))
    for s in gates:
        write(page_file(BASE + s + "/"), gate_page(data, gates, s))
    inject(data, gates)
    script(data, gates)
    register(data, gates)
    print({s: count(s, data["tools"]) for s in gates}, len(data["tools"]), "tools")


main()
