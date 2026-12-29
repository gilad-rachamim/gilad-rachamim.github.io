# -*- coding: utf-8 -*-
"""קוד שחוזר באלפי דפים יוצא לקבצים משותפים (22.12.2026, הקטנת האתר). רץ מ-build.py אחרי שכל הדפים נכתבו.

- בלוק <script> / <style> חשוף (בלי מאפיינים) שמופיע ב-MIN דפים ומעלה -> assets/hk/<טביעה>.js|css. בלוקים צמודים
  מתאחדים לקובץ אחד. הסקריפט נשאר סינכרוני ובאותו מקום, כך שסדר ההרצה לא משתנה.
- מסמלי האיורים (assets/icons.svg) נשארים בכל דף רק אלה שהדף או סקריפט שלו משתמשים בהם.
ניווט, קישורים, meta ו-JSON-LD נשארים ב-HTML. תהליך שמכניס ל-git דף בנוי חייב להכניס גם את assets/hk (news-archive.yml),
ואסור להוסיף את assets/hk ל-.gitignore: העותק של hakelim.com נבנה ב-git add -A.
"""
import collections
import hashlib
import re

MIN, SIZE = 50, 200
BLOCK = re.compile(r"<(script|style)>(.*?)</\1>", re.S)
SKIP = re.compile(r"<(?:svg|template|noscript)\b.*?</(?:svg|template|noscript)>|<!--.*?-->|<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>", re.S)
UNSAFE = re.compile(r"""document\.write|currentScript|^\s*['"]use strict|url\(\s*['"]?(?!/|data:|#|https?:)""")
SYMBOL = re.compile(r'[ \t]*<symbol id="([^"]+)".*?</symbol>\n?', re.S)
JSREF = re.compile(r"/assets/[A-Za-z0-9_\-./]+?\.m?js")


def blocks(html):
    """(התחלה, סוף, סוג, תוכן) של כל בלוק חשוף שאינו בתוך svg/template/הערה."""
    for m in SKIP.finditer(html):
        b = BLOCK.fullmatch(m.group(0))
        if b:
            yield m.start(), m.end(), b.group(1), b.group(2)


class Sprite:
    def __init__(self, root, sprite):
        self.root, self.sprite, self.cache = root, sprite, {}
        ids = [m.group(1) for m in SYMBOL.finditer(sprite)]
        self.ref = {i: re.compile(r"#" + re.escape(i) + r"(?![\w-])") for i in ids}

    def script(self, path):
        """(מזהים, סקריפטים נוספים) שקובץ js אחד מזכיר."""
        if path not in self.cache:
            f = self.root / path.lstrip("/")
            t = f.read_text(encoding="utf-8", errors="replace") if f.is_file() else ""
            self.cache[path] = ({i for i, r in self.ref.items() if r.search(t)}, set(JSREF.findall(t)))
        return self.cache[path]

    def prune(self, html):
        if self.sprite not in html:
            return html
        rest = html.replace(self.sprite, "")
        used = {i for i, r in self.ref.items() if r.search(rest)}
        seen, todo = set(), set(JSREF.findall(rest))
        while todo:
            p = todo.pop()
            seen.add(p)
            ids, more = self.script(p)
            used |= ids
            todo |= more - seen
        return html.replace(self.sprite, SYMBOL.sub(lambda m: m.group(0) if m.group(1) in used else "", self.sprite))


def run(root, outputs, sprite):
    """outputs: נתיבי הדפים שנבנו. מחזיר {נתיב דף: [קבצים משותפים שהוא טוען]}."""
    count = collections.Counter()
    for p in outputs:
        count.update({(k, c) for _, _, k, c in blocks(p.read_text(encoding="utf-8"))})
    shared = {b for b, n in count.items() if n >= MIN and len(b[1].encode("utf-8")) >= SIZE and not UNSAFE.search(b[1])}
    sp, folder, written, refs, before, after = Sprite(root, sprite), root / "assets" / "hk", set(), {}, 0, 0
    folder.mkdir(parents=True, exist_ok=True)
    for p in outputs:
        html = p.read_text(encoding="utf-8")
        before += len(html.encode("utf-8"))
        html = sp.prune(html)
        runs = []  # [התחלה, סוף, סוג, [תכנים]]
        for a, b, kind, code in blocks(html):
            if (kind, code) not in shared:
                continue
            if runs and runs[-1][2] == kind and not html[runs[-1][1]:a].strip():
                runs[-1][1] = b
                runs[-1][3].append(code)
            else:
                runs.append([a, b, kind, [code]])
        names = []
        for a, b, kind, codes in reversed(runs):
            ext = "js" if kind == "script" else "css"
            data = ("\n;\n" if ext == "js" else "\n").join(c.strip() for c in codes) + "\n"
            name = f"{hashlib.md5(data.encode('utf-8')).hexdigest()[:10]}.{ext}"
            if name not in written:
                (folder / name).write_text(data, encoding="utf-8", newline="\n")
                written.add(name)
            url = f"/assets/hk/{name}"
            names.append(url)
            tag = f'<script src="{url}"></script>' if ext == "js" else f'<link rel="stylesheet" href="{url}">'
            html = html[:a] + tag + html[b:]
        refs[p] = names
        after += len(html.encode("utf-8"))
        p.write_text(html, encoding="utf-8")
    print(f"shared blocks: {len(written)} קבצים ב-assets/hk, הדפים {before / 1e6:.0f}MB -> {after / 1e6:.0f}MB")
    return refs
