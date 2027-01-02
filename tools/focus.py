"""פיילוט "ראש קצר, כלי למעלה" (25.12.2026): סידור מחדש בזמן בנייה של דפי הכלים ברשימה.

שום טקסט, כותרת, סכמה או קישור לא נמחק: בלוקים רק מוזזים ונעטפים. העיצוב ב-assets/focus.css.
"""
import re
from html.parser import HTMLParser

PAGES = {
    "/kelim/briut/kaloriot/", "/kelim/briut/bmi/", "/kelim/cheshbon/shaar/dolar-leshekel/", "/kelim/tamlul/",
    "/kelim/machshev/chatima/", "/kodesh/shabat/", "/kelim/tochen/hakraa/", "/kelim/machshev/mi-mitkasher/",
    "/kodesh/tehillim/shem/", "/kelim/shiduchim/kartis/",
}
# תוצאה צמודה לקלט: מזיזים בלוק (לפי id) אל אחרי בלוק אחר
MOVE_AFTER = {"/kelim/cheshbon/shaar/dolar-leshekel/": ("sh-today", "sh-res")}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class _Top(HTMLParser):
    """גבולות האלמנטים העליונים בתוך קטע HTML: [(התחלה, סוף)]."""

    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src, self.stack, self.spans, self.start = src, [], [], 0
        self.lines = [0] + [m.end() for m in re.finditer("\n", src)]
        self.feed(src)
        self.close()

    def _off(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            if not self.stack:
                self.spans.append((self._off(), self._off() + len(self.get_starttag_text())))
            return
        if not self.stack:
            self.start = self._off()
        self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        if not self.stack:
            self.spans.append((self._off(), self._off() + len(self.get_starttag_text())))

    def handle_endtag(self, tag):
        if tag not in self.stack:
            return
        while self.stack.pop() != tag:
            pass
        if not self.stack:
            self.spans.append((self.start, self.src.index(">", self._off()) + 1))


def _kind(block):
    """לאיזה אזור שייך בלוק עליון ב-main. None = נשאר צמוד לבלוק שלפניו."""
    m = re.match(r"<(\w+)([^>]*)>", block)
    if not m or m[1] in ("script", "style", "dialog"):
        return None
    tag = m[1]
    cls = set((re.search(r'\sclass="([^"]*)"', m[2]) or [0, ""])[1].split())
    if "k-hero" in cls:
        return "hero"
    if cls & {"newsbar", "chesed", "sh-note", "sh-banner", "kurs-band", "founder-band", "sh-ladder"}:
        return "promo"
    if cls & {"yte-sec", "dv-sec"}:
        return "video"
    if cls & {"al-more", "rel", "tnav", "rel-sec"}:
        return "related"
    if cls & {"seo-txt", "seo-faq"}:
        return "text"
    if tag == "p":
        return None
    if "k-sec" in cls and not re.search(r"<(input|select|textarea|button|canvas|form)\b", block):
        return "text"
    return "tool"


def _span(html, el_id):
    a = re.search(rf'<\w+\b[^>]*\sid="{el_id}"', html).start()
    return _Top(html[a:]).spans[0][1] + a, a


def _move(html, el_id, after):
    end, start = _span(html, el_id)
    block, html = html[start:end], html[:start] + html[end:]
    end = _span(html, after)[0]
    return html[:end] + "\n" + block + html[end:]


def _fold(block):
    """מקטע הסבר -> אקורדיון סגור, כשה-h2 הוא הכותרת הלוחצת. שאלות ותשובות כבר סגורות אחת אחת."""
    if "seo-faq" in block[:200]:
        return block
    m = re.match(r"(<section\b[^>]*>)(\s*)(<h2\b[^>]*>.*?</h2>)(.*)(</section>)$", block, re.S)
    if not m:
        return block
    return f'{m[1]}<details class="hk-fold"><summary>{m[3]}</summary><div>{m[4]}</div></details>{m[5]}'


def _hero(block):
    """בפתיח נשארים: H1, תגית "בחינם" אחת, משפט אחד, וכפתורי התחלה. כל השאר יורד מתחת לכלי."""
    m = re.match(r"(<header\b[^>]*>)(.*)(</header>)$", block, re.S)
    inner = m[2]
    keep, down = [], []
    pos = 0
    for a, b in _Top(inner).spans:
        el = inner[a:b]
        pos = b
        if el.startswith("<h1") or 'class="sh-go' in el[:80]:
            keep.append(el)
        elif "k-perks" in el[:60]:
            keep.append(re.sub(r'(<span class="k-pk">)[^<]*(</span>)', r"\1✓ בחינם\2", el))
        elif re.match(r'<p class="sub"', el):
            body = el[el.index(">") + 1:-len("</p>")].strip()
            first = body
            for s in re.finditer(r"[.?!](?=\s)", body):
                # לא חותכים באמצע תגית, ולא אחרי משפטון קצר ("מי התקשר אליי?")
                head = body[:s.end()]
                if len(head) >= 40 and head.count("<") == 2 * head.count("</"):
                    first = head
                    break
            keep.append(f'<p class="sub">{first}</p>')
            rest = body[len(first):].strip()
            if rest:
                down.append(("text", f'<p class="hk-more">{rest}</p>'))
        else:
            down.append(("promo", el))
    return m[1] + "\n" + "\n".join(keep) + "\n" + m[3], down


def apply(url_path, html):
    if url_path not in PAGES:
        return html
    a = html.index('<main id="main">') + len('<main id="main">')
    b = html.index("</main>", a)
    main = html[a:b]
    if url_path in MOVE_AFTER:
        main = _move(main, *MOVE_AFTER[url_path])
    zones = {k: [] for k in ("hero", "tool", "video", "text", "related", "promo")}
    last, pos = "tool", 0
    for s, e in _Top(main).spans:
        gap, block = main[pos:s].strip(), main[s:e]
        pos = e
        if gap:
            zones[last].append(gap)
        kind = _kind(block)
        if kind == "hero":
            block, down = _hero(block)
            for k, el in down:
                zones[k].append(el)
            zones["hero"].append(block)
            continue  # מה שאחרי הפתיח (סקריפט, p) שייך לכלי
        kind = kind or last
        zones[kind].append(_fold(block) if kind == "text" else block)
        last = kind
    zones["tool"].append(main[pos:].strip())
    if not zones["hero"]:
        raise SystemExit(f"{url_path}: דף פיילוט בלי k-hero")

    def card(kind):
        body = "\n".join(zones[kind])
        return f'<div class="hk-card hk-c-{kind}">\n{body}\n</div>' if body else ""

    main = "\n".join(zones["hero"] + zones["tool"] + [card(k) for k in ("video", "text", "related", "promo")])
    html = html[:a] + "\n" + main + "\n" + html[b:]
    html, n = re.subn(r'<body class="([^"]*)"', r'<body class="\1 hk-focus"', html, count=1)
    if not n:
        raise SystemExit(f"{url_path}: לא נמצא body")
    return html.replace("</head>", '<link rel="stylesheet" href="/assets/focus.css"></head>', 1)
