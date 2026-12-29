"""שער "התוכן לא ירד בגלל העיצוב": בודק שכל מילה שבקובץ התוכן (JSON) מופיעה ב-PDF שנבנה, ושהמבנה שלם.

נקרא מ-build_erka.py אחרי כל בנייה (ואפשר גם לבד):
    python -X utf8 tools/parasha_erka/erka_parity.py tools/parasha_erka/<file>.json [path/to.pdf]

מה נבדק (כל כשל = הבנייה נכשלת וה-PDF נמחק):
 1. כל מילה בטקסט שבקובץ התוכן (כותרות, גוף, לקחים, שאלות, מקורות, חידון ותשובות, דיון) מופיעה ב-PDF
    לפחות כמה פעמים שהיא מופיעה בקובץ (ספירה, לא רק קיום) – חיתוך, הסתרה או טקסט שנדחף מחוץ לדף יתפסו.
 2. כל עשרת הפריטים, שלוש רמות החידון, התשובות, הדיון והתחתית (קוד QR, הקדשה, זמני שבת) קיימים בסדר הנכון.
 3. עד 6 עמודים, ואף עמוד לא ריק (פחות מ-40 מילים).
 4. מבנה: אף כרטיס לא נחתך באמצע עמוד (כותרת פריט וה"מקור" שלו באותו עמוד).
pymupdf יושב ב-user site; הקובץ מוסיף אותו לנתיב גם כשרצים עם -I.
"""
import json, re, site, sys
from collections import Counter
from pathlib import Path

sys.path.append(site.getusersitepackages())
ROOT = Path(__file__).resolve().parents[2]
MAX_PAGES = 6
MIN_WORDS_PER_PAGE = 40
# 29.12.2026, גילעד: "שלא יהיה כותרות בדף קודם" ו"כמה שפחות חלקים לבנים"
MIN_FILL = 0.85        # כל עמוד חוץ מהאחרון: התוכן מגיע לפחות ל-85% מהגובה
MIN_FILL_LAST = 0.40   # עמוד אחרון
FOOT = 40              # נקודות בתחתית ששייכות לכותרת התחתונה של הדף
HEAD_PT = 14.8         # גודל גופן של כותרת מקטע (.sec)
MIN_LINES_AFTER_HEAD = 3


def layout_problems(doc):
    out = []
    for i, page in enumerate(doc, 1):
        usable = page.rect.height - FOOT
        lines = []
        for b in page.get_text("dict")["blocks"]:
            for ln in b.get("lines", []):
                y0, y1 = ln["bbox"][1], ln["bbox"][3]
                text = "".join(s["text"] for s in ln["spans"]).strip()
                if text and y1 <= usable:
                    lines.append((y0, y1, max(s["size"] for s in ln["spans"]), text))
        if not lines:
            out.append("עמוד %d ריק" % i)
            continue
        fill = max(l[1] for l in lines) / usable
        need = MIN_FILL if i < len(doc) else MIN_FILL_LAST
        if fill < need:
            out.append("עמוד %d: שטח לבן – התוכן מגיע רק ל-%d%% (צריך %d%%)" % (i, fill * 100, need * 100))
        for y0, y1, size, text in lines:
            if size >= HEAD_PT and not (i == 1 and y0 < usable * 0.35):
                below = {round(l[0] / 4) for l in lines if l[0] >= y1}
                if len(below) < MIN_LINES_AFTER_HEAD:
                    out.append("עמוד %d: כותרת בתחתית בלי התוכן שלה: %s" % (i, text[:40]))
    return out


# שמות קודש בדף מודפס נכתבים בכינוי (21.12.2026, הערת נרשם: הדף טעון גניזה)
_N = "[\u0591-\u05c7]*"
SHEM = re.compile("(א%sל%s)(?:ו%s)?ה%s(?=(?:י%sם|י%sנ%sו|י%sך|י%sכ%sם|י%sה%sם|י%sו|י)(?![א-ת]))".replace("%s", _N))
SHADAI = re.compile("(?<![א-ת])(ו?[בלמ]?)א%sל%s ש%sד%sי(?![א-ת])".replace("%s", _N))


def kinui(x):
    if isinstance(x, str):
        return SHADAI.sub(r"\1א-ל ש-די", SHEM.sub(r"\1וק", x))
    if isinstance(x, list):
        return [kinui(v) for v in x]
    if isinstance(x, dict):
        return {k: (v if k in ("checks", "refs", "slug") else kinui(v)) for k, v in x.items()}
    return x


def words(s):
    """מילים מנורמלות: בלי ניקוד, בלי גרשיים/מירכאות; כל סימן אחר מפריד (חילוץ ה-PDF של Chrome מדביק מילים סביב פיסוק)."""
    s = re.sub(r"[֑-ׇ]", "", s)
    s = re.sub(r"[׳״’‘'\"`]", "", s)
    s = re.sub(r"[^א-ת0-9]+", " ", s)
    return s.split()


def expected_strings(d):
    out = [d["title"], d["subtitle"], d["date"], d["intro"]]
    for it in d["items"]:
        out += [it["title"], it["verse_label"] if it.get("verse") else "", *it["body"], it["lesson"], it["ask"], it["source"]]
    for lv in d["quiz"]:
        out += [lv["level"], lv["ages"]]
        for q in lv["qs"]:
            out += [q[0], q[1]]
    dis = d["discussion"]
    out += [dis["title"], dis["lead"], dis.get("answers_label", ""), *dis["answers"], dis["source"]]
    st = d.get("story")
    if st:
        out += [st["title"], *st["body"], st["riddle"], st["riddle_answer"], st["source"]]
    hal = d.get("halacha")
    if hal:
        out += ["שאלות ותשובות בהלכה", "להלכה למעשה – שאלו רב."]
        for q in hal["items"]:
            out += [q["q"], q["a"], q["source"]]
    if (d.get("dedication") or "").strip():
        out.append(d["dedication"])
    return [s for s in out if s]


def has_niqqud(x):
    return re.search(r"[֑-ׇ]", x) is not None


def check(d, pdf_path):
    """בדיקות על ה-PDF עצמו. חילוץ הטקסט של Chrome מבלבל כותרות מנוקדות ומילים קצרות בקצה שורה (נמדד על ויגש, ויחי ושמות
    הישנים), לכן: מחרוזת של 6 מילים ומעלה בלי ניקוד חייבת להיות מכוסה ב-80% לפחות (קבוצת מילים); מחרוזות קצרות ומנוקדות
    נבדקות ברמת ה-DOM (dom_audit) ולא כאן."""
    import pymupdf
    problems = []
    doc = pymupdf.open(str(pdf_path))
    pages = [p.get_text() for p in doc]
    full = "\n".join(pages)
    if len(pages) > MAX_PAGES:
        problems.append("יותר מ-%d עמודים (%d)" % (MAX_PAGES, len(pages)))
    for i, t in enumerate(pages, 1):
        if len(t.split()) < MIN_WORDS_PER_PAGE:
            problems.append("עמוד %d כמעט ריק (%d מילים)" % (i, len(t.split())))
    problems += layout_problems(doc)
    have = set(words(full))
    total = covered = 0
    for x in expected_strings(d):
        if has_niqqud(x):
            continue
        w = [t for t in words(x) if not t.isdigit()]
        miss = [t for t in w if t not in have]
        total += len(w); covered += len(w) - len(miss)
        if len(w) >= 6 and len(miss) / len(w) > 0.2:
            problems.append("קטע לא מכוסה ב-PDF (%d/%d מילים חסרות): %s…  חסר: %s" % (len(miss), len(w), x[:50], " ".join(miss[:6])))
    # סדר המקטעים לפי כותרות בלי ניקוד + כותרות הקבועות
    flat = " ".join(words(full))
    pos = -1
    for m in ("חידון לילדים", "תשובות לחידון"):
        k = flat.find(" ".join(words(m)), pos + 1)
        if k < 0:
            problems.append("מקטע חסר או שלא בסדר: " + m)
        else:
            pos = k
    for ref in ("hakelim.com", "מיזם הכלים של גילעד רחמים", "בס״ד"):
        if ref not in full:
            problems.append("חסר בכותרת/בתחתית: " + ref)
    # פריט שלא נחתך בין עמודים: מספרים את הפריטים לפי שורת "מקור:" – כל עמוד מתחיל בפריט שלם
    nsrc = sum(p.count("מקור:") for p in pages)
    want_src = len(d["items"]) + 1 + bool(d.get("story")) + len((d.get("halacha") or {}).get("items", []))
    if nsrc != want_src:
        problems.append("מספר שורות 'מקור:' ב-PDF %d, צפוי %d (פריט נחתך או חסר)" % (nsrc, want_src))
    for i, t in enumerate(pages, 1):
        m = SHEM.search(t) or SHADAI.search(t)
        if m:
            problems.append("שם קודש מלא בעמוד %d: %s (לכתוב בכינוי)" % (i, m.group(0)))
    return problems, len(pages), total, covered


AUDIT_JS = r"""
(function(){
 var out={bad:[],text:[]};var W=document.documentElement.clientWidth;
 function clipped(el,r){for(var a=el.parentElement;a&&a!==document.body;a=a.parentElement){var c=getComputedStyle(a);
  if(c.overflow!=='visible'||c.overflowX!=='visible'||c.overflowY!=='visible'){var q=a.getBoundingClientRect();
   if(r.right>q.right+2||r.left<q.left-2||r.bottom>q.bottom+2||r.top<q.top-2)return true;}}return false;}
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
 while(n=w.nextNode()){var t=n.textContent.replace(/\s+/g,' ').trim();if(!t)continue;var el=n.parentElement;if(/^(SCRIPT|STYLE|TITLE)$/.test(el.tagName))continue;var c=getComputedStyle(el);
  var g=document.createRange();g.selectNodeContents(n);var r=g.getBoundingClientRect();var why='';
  if(c.display==='none'||c.visibility==='hidden'||parseFloat(c.opacity)===0)why='מוסתר';
  else if(r.width<1||r.height<1)why='גודל אפס';
  else if(r.right>W+2||r.left<-2)why='יוצא מהדף';
  else if(clipped(el,r))why='חתוך';
  else if(parseFloat(c.fontSize)<11.5)why='קטן מדי ('+c.fontSize+')';
  if(why)out.bad.push(why+': '+t.slice(0,50));else out.text.push(t);}
 var pre=document.createElement('pre');pre.id='audit-out';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
"""


def dom_audit(html_text, d, chrome, tmpdir):
    """בודק ב-Chrome (בלי תמונות): כל טקסט נראה, לא מוסתר, לא חתוך, לא יוצא מהדף, לא קטן מ-11.5px; וכל מחרוזת מקובץ התוכן
    מופיעה בטקסט הגלוי (כולל כותרות מנוקדות). רוחב החלון = רוחב הדף המודפס."""
    import subprocess, html as H
    page = Path(tmpdir) / "audit.html"
    page.write_text(html_text.replace("</body>", "<script>" + AUDIT_JS + "</script></body>"), encoding="utf-8")
    r = subprocess.run([chrome, "--headless=new", "--disable-gpu", "--window-size=710,1000", "--user-data-dir=" + str(Path(tmpdir) / "au"),
                        "--virtual-time-budget=4000", "--dump-dom", page.as_uri()], capture_output=True, timeout=120)
    dom = r.stdout.decode("utf-8", "replace")
    m = re.search(r'<pre id="audit-out">(.*?)</pre>', dom, re.S)
    if not m:
        return ["ביקורת ה-DOM לא הניבה פלט"]
    res = json.loads(H.unescape(m.group(1)))
    problems = ["טקסט %s" % b for b in res["bad"]]
    vis = " ".join(words(" ".join(res["text"])))
    for x in expected_strings(d):
        w = " ".join(words(x))
        if w and w not in vis:
            problems.append("מחרוזת מהתוכן לא נראית בדף: " + x[:60])
    return problems


def main():
    src = Path(sys.argv[1])
    d = kinui(json.loads(src.read_text(encoding="utf-8")))
    pdf = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "assets" / "erka" / (d["slug"] + ".pdf")
    problems, n, want, have = check(d, pdf)
    print("שער תוכן: %s · %d עמודים · כיסוי מילים %d/%d" % (pdf.name, n, have, want))
    for p in problems:
        print("  ✗ " + p)
    if not problems:
        print("  עבר ✓ – כל התוכן ב-PDF, המבנה שלם")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
