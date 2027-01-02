"""שער דיוק – שכבה א (מכנית) לערכת שולחן שבת.

python -I -X utf8 tools/parasha_erka/erka_gate.py tools/parasha_erka/<slug>.json [--dump-sources FILE]
python -I -X utf8 tools/parasha_erka/erka_gate.py tools/parasha_erka/<slug>.json --review-done REVIEW_NOTES.json

בודק מול ספריא ו-hebcal:
 1. כל ציטוט בין “ ” נמצא באחת ההפניות של אותו פריט (verse + checks + refs). חריג: not_quotes.
 2. מה שבא אחרי "מפרש:", "אומרת:", "מביא:" וכו' – נוסח המקור מילה במילה (עד סוף המשפט; "…" מפריד קטעים).
 3. לכל שאלת חידון [שאלה, תשובה, ref, proof] – proof נמצא ב-ref.
 4. verse_label ו-source מתאימים להפניות (ספר/פרשן/פרק/פסוק, דף/עמוד, סימן/סעיף), בשני הכיוונים.
 5. לוח שנה מול hebcal: שם הפרשה, התאריך העברי, ונרות חנוכה בערב שבת (calendar_claims).
 6. בקיאות: פסוק + מקור חז"ל/ראשון בכל דבר תורה; 3+ מקורות חז"ל שונים; 3+ ראשונים מלבד רש"י; בדיון 2+ מפרשים.
 7. גבולות: 50–95 מילים לדבר תורה; בלי "סגולה בדוקה"; בלי "הרב" לפני שם גילעד.
מעבר נקי → <slug>.gate.json עם sha256 של התוכן (בלי השדה dedication). כישלון = קוד יציאה 1.
"""
import datetime, hashlib, json, re, sys, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_erka import sefaria, find, norm_map  # noqa: E402
from shem import shem  # noqa: E402

HERE = Path(__file__).resolve().parent

# ---------- עזרים ----------
def letters(s):
    return norm_map(s)[0].strip()


def loose(s):
    """בלי אמות קריאה ו/י – לכתיב מלא/חסר במקרא בלבד."""
    return re.sub(r"[וי]", "", s)


TANAKH = {"Genesis": "בראשית", "Exodus": "שמות", "Leviticus": "ויקרא", "Numbers": "במדבר", "Deuteronomy": "דברים",
          "Psalms": "תהלים", "Proverbs": "משלי", "Isaiah": "ישעיהו", "Jeremiah": "ירמיהו", "Ezekiel": "יחזקאל",
          "Zechariah": "זכריה", "Amos": "עמוס", "I Kings": "מלכים א", "II Kings": "מלכים ב"}
TALMUD = {"Shabbat": "שבת", "Sotah": "סוטה", "Megillah": "מגילה", "Berakhot": "ברכות", "Pesachim": "פסחים", "Yoma": "יומא",
          "Sanhedrin": "סנהדרין", "Bava Metzia": "בבא מציעא", "Bava Kamma": "בבא קמא", "Ketubot": "כתובות", "Sukkah": "סוכה",
          "Taanit": "תענית", "Rosh Hashanah": "ראש השנה", "Kiddushin": "קידושין", "Chullin": "חולין", "Makkot": "מכות",
          "Avodah Zarah": "עבודה זרה", "Bava Batra": "בבא בתרא", "Eruvin": "עירובין", "Beitzah": "ביצה", "Nedarim": "נדרים", "Menachot": "מנחות"}
MIDRASH = {"Bereshit Rabbah": "בראשית רבה", "Shemot Rabbah": "שמות רבה", "Exodus Rabbah": "שמות רבה", "Tanchuma": "תנחומא", "Midrash Tanchuma": "תנחומא", "Pirkei Avot": "אבות",
           "Mekhilta d'Rabbi Yishmael": "מכילתא", "Sifrei Devarim": "ספרי"}
HALACHA = {"Shulchan Arukh, Orach Chayim": "שולחן ערוך אורח חיים", "Mishneh Torah, Scroll of Esther and Hanukkah": "רמבם הלכות חנוכה",
           "Mishnah Berurah": "משנה ברורה", "Beit Yosef, Orach Chayim": "בית יוסף אורח חיים"}
COMM = {"Rashi": "רשי", "Rashbam": "רשבם", "Ramban": "רמבן", "Ibn Ezra": "אבן עזרא", "Sforno": "ספורנו", "Radak": "רדק",
        "Chizkuni": "חזקוני", "Rabbeinu Bahya": "רבנו בחיי", "Onkelos": "אונקלוס", "Or HaChaim": "אור החיים",
        "Steinsaltz": "שטיינזלץ"}
RISHONIM = {"Rashbam", "Ramban", "Ibn Ezra", "Sforno", "Radak", "Chizkuni", "Rabbeinu Bahya"}
HEB_VAL = dict(zip("אבגדהוזחטיכלמנסעפצקרשת", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]))
HEB_VAL.update({"ך": 20, "ם": 40, "ן": 50, "ף": 80, "ץ": 90})


def heb_num(w):
    return sum(HEB_VAL.get(c, 0) for c in w)


def is_tanakh(ref):
    r = parse_ref(ref)
    return r["kind"] == "tanakh" and r["who"] is None


def parse_ref(ref):
    """'Rashi on Genesis 37:2' → {who, book, kind, n, amud, v1, v2}"""
    who = None
    m = re.match(r"^(%s) on (.+)$" % "|".join(map(re.escape, COMM)), ref)
    if m:
        who, ref = m.group(1), m.group(2)
    for table, kind in ((TANAKH, "tanakh"), (TALMUD, "talmud"), (MIDRASH, "midrash"), (HALACHA, "halacha")):
        for en in sorted(table, key=len, reverse=True):
            if ref.startswith(en + " ") or ref == en:
                rest = ref[len(en):].strip()
                mm = re.match(r"^(\d+)([ab])?(?::(\d+)(?:-(\d+)(?::\d+)?)?)?(?:-(\d+)([ab])?)?$", rest)
                if not mm:
                    return {"who": who, "book": table[en], "kind": kind, "n": None, "amud": None, "v1": None, "v2": None}
                v1 = int(mm.group(3)) if mm.group(3) else None
                v2 = int(mm.group(4)) if mm.group(4) else v1
                return {"who": who, "book": table[en], "kind": kind, "n": int(mm.group(1)), "amud": mm.group(2), "v1": v1, "v2": v2}
    return {"who": who, "book": ref, "kind": "other", "n": None, "amud": None, "v1": None, "v2": None}


def parse_label_part(part):
    """'רש״י ורשב״ם לבראשית ל״ז, כ״ח' → {whos, book, n, amud, v1, v2}"""
    p = re.sub(r"[״׳\"']", "", part)
    p = re.sub(r"\s+", " ", p.replace(",", " , ")).strip()
    p = re.sub(r"(?<![א-ת])רמא\s*,?\s*אורח חיים", "שולחן ערוך , אורח חיים", p)   # רמ"א = הגה בתוך השו"ע בספריא
    p = re.sub(r"הלכות מגילה וחנוכה", "הלכות חנוכה", p)   # שם ההלכות המלא אצל הרמב"ם
    whos = []
    for en, he in COMM.items():
        if re.search(r"(?<![א-ת])ו?%s(?![א-ת])" % he, p):
            whos.append(en)
            p = re.sub(r"(?<![א-ת])ו?%s(?![א-ת])" % he, " ", p)
    book = kind = None
    for table, k in ((MIDRASH, "midrash"), (HALACHA, "halacha"), (TANAKH, "tanakh"), (TALMUD, "talmud")):
        for he in sorted(table.values(), key=len, reverse=True):
            hp = re.sub(r"\s+", r"\\s*,?\\s*", he)
            m = re.search(r"(?<![א-ת])[לב]?%s(?![א-ת])" % hp, p)
            if m:
                book, kind = he, k
                p = p[:m.start()] + " " + p[m.end():]
                break
        if book:
            break
    p = re.sub(r"(?<![א-ת])(על|סימן|סעיף|פרשה|הלכה)(?![א-ת])", " ", p)
    toks = re.findall(r"[א-ת]+|[–-]", p)
    res = {"whos": whos, "book": book, "kind": kind, "n": None, "amud": None, "v1": None, "v2": None, "raw": part.strip()}
    if not toks:
        return res
    if kind == "talmud":
        nums = [t for t in toks if t not in "–-"]
        if nums and len(nums) >= 2 and nums[-1] in ("עא", "עב"):
            res["n"], res["amud"] = heb_num(nums[0]), "a" if nums[-1] == "עא" else "b"
        elif nums:
            res["n"] = heb_num(nums[0])
        return res
    nums = [t for t in toks if t not in "–-"]
    res["n"] = heb_num(nums[0]) if nums else None
    if len(nums) >= 2:
        res["v1"] = heb_num(nums[1])
        res["v2"] = heb_num(nums[2]) if len(nums) >= 3 and ("–" in toks or "-" in toks) else res["v1"]
    return res


def covers(label, ref):
    """האם חלק-תווית מכסה הפניה."""
    r = parse_ref(ref)
    if label["book"] != r["book"] or label["n"] != r["n"]:
        return False
    if (r["who"] or None) not in (label["whos"] or [None]):
        return False
    if r["kind"] == "talmud":
        return label["amud"] == r["amud"]
    if r["v1"] is None or label["v1"] is None:
        return label["v1"] is None
    return label["v1"] <= r["v1"] and r["v2"] <= label["v2"]


def label_parts(s):
    return [parse_label_part(x) for x in re.split(r"[;]", s or "") if x.strip()]


def http_json(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "erka-gate"}), timeout=40))


def content_sha(d):
    dd = {k: v for k, v in d.items() if k != "dedication"}
    return hashlib.sha256(json.dumps(dd, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()


def found_in(refs, frag):
    """הקטע נמצא באחת ההפניות. במקרא – גם בכתיב מלא/חסר."""
    f = letters(frag)
    if not f:
        return None
    for ref in refs:
        try:
            if find(ref, frag) is not None:
                return ref
            if is_tanakh(ref) and loose(f) in loose(letters(sefaria(ref))):
                return ref
        except Exception:
            continue
    return None


QUOTE_RE = re.compile(r"“([^”]+)”")
ATTR_RE = re.compile(r"(?<![א-ת])ו?(מפרש|מפרשת|אומרת|אומר|מביא|מביאה|פוסק|פוסקת|מסביר|מסבירה|שואל|שואלת|מוסיף|מוסיפה|לומדת|לומד|כותב|כותבת|מתאר|דורש|דורשת)\s*:\s*")


def attributed_segments(text):
    """מה שבא אחרי 'מפרש:' וכו' – עד סוף המשפט."""
    out = []
    for m in ATTR_RE.finditer(text):
        rest = text[m.end():]
        mm = re.match(r"(.+?)(?:[.?!](?:\s|$)|$)", rest)
        seg = (mm.group(1) if mm else rest).strip()
        if seg:
            out.append(seg)
    return out


def check_text(where, text, refs, not_quotes, title_ref, errs):
    for q in QUOTE_RE.findall(text):
        if q in not_quotes:
            continue
        parts = [x for x in q.split("…") if letters(x)]
        nw = len(letters(q).split())
        use = refs if nw >= 2 or not title_ref else [title_ref] + list(refs)
        for part in parts:
            if not found_in(use, part):
                errs.append("%s: ציטוט לא נמצא במקורות הפריט: “%s”" % (where, part.strip()))
    for m in ATTR_RE.finditer(text):
        if not text[m.end():].startswith("“"):
            errs.append("%s: אחרי '%s:' חייב לבוא ציטוט מדויק במירכאות “ ”" % (where, m.group(1)))


def strings_of(it, keys):
    for k in keys:
        v = it.get(k)
        if isinstance(v, str):
            yield k, v
        elif isinstance(v, list):
            for i, s in enumerate(v):
                if isinstance(s, str):
                    yield "%s[%d]" % (k, i), s


def all_refs(d):
    refs = []
    extra = ([d["story"]] if d.get("story") else []) + list((d.get("halacha") or {}).get("items", []))
    for it in d["items"] + [d["discussion"]] + extra:
        if it.get("verse"):
            refs.append(it["verse"][0])
        refs += [r for r, _ in it.get("checks", [])] + list(it.get("refs", []))
    for lv in d["quiz"]:
        for q in lv["qs"]:
            if len(q) >= 3 and q[2]:
                refs.append(q[2])
    seen, out = set(), []
    for r in refs:
        if r not in seen:
            seen.add(r); out.append(r)
    return out


# ---------- השער ----------
def gate(d):
    errs, notes = [], []
    nq = set(d.get("not_quotes", []))
    chazal, rishonim = set(), set()

    def item_refs(it):
        r = ([it["verse"][0]] if it.get("verse") else []) + [x for x, _ in it.get("checks", [])] + list(it.get("refs", []))
        return r

    # פריטים
    for n, it in enumerate(d["items"], 1):
        w = "פריט %d (%s)" % (n, it["title"][:30])
        refs = item_refs(it)
        nqi = nq | set(it.get("not_quotes", []))
        # checks קיימים בספריא
        for ref, frag in it.get("checks", []):
            if found_in([ref], frag) is None:
                errs.append("%s: בדיקה לא נמצאה: %s ← %s" % (w, ref, frag))
        if it.get("verse"):
            if found_in([it["verse"][0]], it["verse"][1]) is None:
                errs.append("%s: פסוק הפתיחה לא נמצא" % w)
            vl = label_parts(it["verse_label"])
            if len(vl) != 1 or not covers(vl[0], it["verse"][0]):
                errs.append("%s: verse_label '%s' לא תואם ל-%s" % (w, it["verse_label"], it["verse"][0]))
        title_ref = it["verse"][0] if it.get("verse") else None
        for k, s in strings_of(it, ("title", "body", "lesson", "ask")):
            check_text("%s/%s" % (w, k), s, refs, nqi, title_ref if k == "title" else None, errs)
        # source מול הפניות
        parts = label_parts(it["source"])
        for ref in [x for x, _ in it.get("checks", [])]:   # refs = רקע לציטוטים, לא חייב להופיע ב-source
            if not any(covers(p, ref) for p in parts):
                errs.append("%s: ההפניה %s לא מופיעה ב-source '%s'" % (w, ref, it["source"]))
        for p in parts:
            if not any(covers(p, ref) for ref in refs):
                errs.append("%s: המקור '%s' ב-source בלי בדיקה מולו" % (w, p["raw"]))
        # בקיאות
        kinds = [parse_ref(r) for r in [x for x, _ in it.get("checks", [])] + list(it.get("refs", []))]
        deep = [k for k in kinds if k["who"] or k["kind"] in ("talmud", "midrash", "halacha")]
        if not it.get("verse") and not any(k["kind"] in ("talmud", "midrash") for k in kinds):
            errs.append("%s: אין פסוק ואין מקור חז\"ל" % w)
        if not deep:
            errs.append("%s: אין מקור חז\"ל או ראשון בציטוט מדויק" % w)
        for k in kinds:
            if k["kind"] in ("talmud", "midrash"):
                chazal.add((k["book"], k["n"], k["amud"]))
            if k["who"] in RISHONIM:
                rishonim.add(k["who"])
        wc = len(" ".join(it["body"]).split())
        if not 50 <= wc <= 95:
            errs.append("%s: %d מילים (צריך 50–95)" % (w, wc))

    # דיון
    dis = d["discussion"]
    drefs = item_refs(dis)
    for ref, frag in dis.get("checks", []):
        if found_in([ref], frag) is None:
            errs.append("דיון: בדיקה לא נמצאה: %s ← %s" % (ref, frag))
    for k, s in strings_of(dis, ("title", "lead", "answers")):
        check_text("דיון/%s" % k, s, drefs, nq | set(dis.get("not_quotes", [])), None, errs)
    parts = label_parts(dis["source"])
    for ref in [x for x, _ in dis.get("checks", [])]:
        if not any(covers(p, ref) for p in parts):
            errs.append("דיון: ההפניה %s לא מופיעה ב-source" % ref)
    for p in parts:
        if not any(covers(p, ref) for ref in drefs):
            errs.append("דיון: המקור '%s' ב-source בלי בדיקה מולו" % p["raw"])
    dwho = {parse_ref(r)["who"] for r in drefs if parse_ref(r)["who"]}
    if len(dwho) < 2:
        errs.append("דיון: צריך לפחות שני מפרשים חלוקים בשמם (יש: %s)" % ", ".join(dwho or ["אין"]))
    for r in drefs:
        k = parse_ref(r)
        if k["who"] in RISHONIM:
            rishonim.add(k["who"])
        if k["kind"] in ("talmud", "midrash"):
            chazal.add((k["book"], k["n"], k["amud"]))

    # מדורים אופציונליים: סיפור לילדים + שו"ת בהלכה
    extra = [("סיפור", d["story"], ("title", "body", "riddle", "riddle_answer"))] if d.get("story") else []
    hal = (d.get("halacha") or {}).get("items", [])
    extra += [("הלכה %d" % i, q, ("q", "a")) for i, q in enumerate(hal, 1)]
    if d.get("halacha") and not 2 <= len(hal) <= 3:
        errs.append("הלכה: צריך 2–3 שאלות (יש %d)" % len(hal))
    for w, it, keys in extra:
        refs = item_refs(it)
        if not it.get("checks"):
            errs.append("%s: אין checks" % w)
        for ref, frag in it.get("checks", []):
            if found_in([ref], frag) is None:
                errs.append("%s: בדיקה לא נמצאה: %s ← %s" % (w, ref, frag))
        for k, s in strings_of(it, keys):
            check_text("%s/%s" % (w, k), s, refs, nq | set(it.get("not_quotes", [])), None, errs)
        parts = label_parts(it.get("source", ""))
        for ref in [x for x, _ in it.get("checks", [])]:
            if not any(covers(p, ref) for p in parts):
                errs.append("%s: ההפניה %s לא מופיעה ב-source" % (w, ref))
        for p in parts:
            if not any(covers(p, ref) for ref in refs):
                errs.append("%s: המקור '%s' ב-source בלי בדיקה מולו" % (w, p["raw"]))
        if w.startswith("הלכה"):
            if any(not r.startswith("Shulchan Arukh, Orach Chayim ") for r in refs):
                errs.append("%s: המקור להלכה הוא שולחן ערוך אורח חיים (עם הרמ\"א) בלבד" % w)
            if not QUOTE_RE.findall(it.get("a", "")):
                errs.append("%s: התשובה חייבת לכלול ציטוט מילה במילה" % w)

    # חידון
    for lv in d["quiz"]:
        for i, q in enumerate(lv["qs"], 1):
            w = "חידון %s/%d" % (lv["level"], i)
            if len(q) != 4 or not q[2] or not q[3]:
                errs.append("%s: חסרים ref ו-proof (%s)" % (w, q[0][:40]))
                continue
            if found_in([q[2]], q[3]) is None:
                errs.append("%s: ה-proof לא נמצא ב-%s: %s" % (w, q[2], q[3]))
            for s in q[:2]:
                check_text(w, s, [q[2]], nq, None, errs)
            k = parse_ref(q[2])
            if k["kind"] in ("talmud", "midrash"):
                chazal.add((k["book"], k["n"], k["amud"]))
            if k["who"] in RISHONIM:
                rishonim.add(k["who"])

    # פתיחה וכותרות
    for k in ("intro", "subtitle", "title"):
        for q in QUOTE_RE.findall(d.get(k, "")):
            if q not in nq:
                errs.append("%s: ציטוט בלי הפניה: “%s”" % (k, q))

    if len(chazal) < 3:
        errs.append("בקיאות: %d מקורות חז\"ל שונים (צריך 3+)" % len(chazal))
    if len(rishonim) < 3:
        errs.append("בקיאות: %d ראשונים מלבד רש\"י (%s) – צריך 3+" % (len(rishonim), ", ".join(sorted(rishonim)) or "אין"))
    notes.append("מקורות חז\"ל: %d · ראשונים מלבד רש\"י: %s" % (len(chazal), ", ".join(sorted(rishonim))))

    # גבולות
    blob = json.dumps(d, ensure_ascii=False)
    if "סגולה בדוקה" in blob:
        errs.append("אסור: 'סגולה בדוקה'")
    if re.search(r"(?<![א-ת])ה?רב\s+גילעד", blob):
        errs.append("אסור: 'רב/הרב' לפני שם גילעד")

    # לוח שנה
    errs += calendar(d, notes)
    return errs, notes


def calendar(d, notes):
    errs = []
    m = re.search(r"(\d{1,2})\.(\d{1,2})\.(\d{4})", d["date"])
    if not m:
        return ["לוח: אין תאריך לועזי מלא (d.m.yyyy) בשדה date"]
    gd, gm, gy = map(int, m.groups())
    sat = datetime.date(gy, gm, gd)
    if sat.weekday() != 5:
        errs.append("לוח: %s אינו שבת" % sat)
    fri = sat - datetime.timedelta(days=1)
    conv = http_json("https://www.hebcal.com/converter?cfg=json&gy=%d&gm=%d&gd=%d&g2h=1" % (gy, gm, gd))
    if letters(conv["hebrew"]) not in letters(d["date"]):
        errs.append("לוח: התאריך העברי לפי hebcal הוא '%s', בערכה '%s'" % (conv["hebrew"], d["date"]))
    ev = http_json("https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&mod=on&s=on&start=%s&end=%s" % (fri, sat))["items"]
    par = [e for e in ev if e.get("category") == "parashat" and e["date"] == str(sat)]
    if not par:
        errs.append("לוח: אין פרשה לפי hebcal ב-%s" % sat)
    else:
        name = par[0]["hebrew"].replace("פרשת ", "")
        if letters(name) != letters(d["parasha"]) or letters(name) not in letters(d["subtitle"]):
            errs.append("לוח: הפרשה לפי hebcal '%s', בערכה '%s'" % (name, d["parasha"]))
    chan_fri = [e for e in ev if e["title"].startswith("Chanukah:") and e["date"] == str(fri)]
    is_chan = bool(chan_fri) or any(e["title"].startswith("Chanukah") and e["date"] == str(sat) for e in ev)
    if bool(d.get("chanuka")) != is_chan:
        errs.append("לוח: chanuka=%s אבל לפי hebcal %s" % (d.get("chanuka"), is_chan))
    if is_chan and "חנוכה" not in d["subtitle"]:
        errs.append("לוח: שבת חנוכה ולא כתוב בכותרת המשנה")
    claims = d.get("calendar_claims", {})
    if is_chan and "candles_friday" not in claims:
        errs.append("לוח: שבת חנוכה – חסר calendar_claims.candles_friday")
    if "candles_friday" in claims:
        real = int(re.match(r"Chanukah: (\d+)", chan_fri[0]["title"]).group(1)) if chan_fri else 0
        if claims["candles_friday"] != real:
            errs.append("לוח: בערב שבת מדליקים %d נרות לפי hebcal, בערכה %s" % (real, claims["candles_friday"]))
    if "chanuka_day" in claims:
        sat_ev = [e for e in ev if e["title"].startswith("Chanukah:") and e["date"] == str(sat)]
        day = None
        if sat_ev:   # בשבת hebcal כותב "N Candles" לליל מוצ"ש (היום = N-1), וביום האחרון "8th Day"
            t = sat_ev[0]["title"]
            md = re.match(r"Chanukah: (\d+)(?:st|nd|rd|th) Day", t)
            day = int(md.group(1)) if md else int(re.match(r"Chanukah: (\d+)", t).group(1)) - 1
        if claims["chanuka_day"] != day:
            errs.append("לוח: השבת היא יום %s של חנוכה לפי hebcal, בערכה %s" % (day, claims["chanuka_day"]))
    notes.append("לוח: %s · %s · נרות בערב שבת: %s" % (conv["hebrew"], par[0]["hebrew"] if par else "?", claims.get("candles_friday", "-")))
    return errs


def dump_sources(d, path):
    out = []
    for r in all_refs(d):
        try:
            t = re.sub(r"[֑-ׇ]", "", sefaria(r))
        except Exception as e:
            t = "!! שגיאה בשליפה: %s" % e
        out.append("=== %s ===\n%s\n" % (r, re.sub(r"\s+", " ", t).strip()))
    Path(path).write_text("\n".join(out), encoding="utf-8")
    print("נכתבו %d מקורות ל-%s" % (len(out), path))


def main():
    src = Path(sys.argv[1])
    d = json.loads(src.read_text(encoding="utf-8"))
    stem = src.with_suffix("")
    if "--dump-sources" in sys.argv:
        dump_sources(d, sys.argv[sys.argv.index("--dump-sources") + 1])
        return 0
    sha = content_sha(d)
    if "--review-done" in sys.argv:
        g = Path(str(stem) + ".gate.json")
        if not g.exists() or json.loads(g.read_text(encoding="utf-8"))["sha256"] != sha:
            print("סירוב: שכבה א לא עברה על התוכן הנוכחי. קודם erka_gate.py בלי דגלים.")
            return 1
        notes = json.loads(Path(sys.argv[sys.argv.index("--review-done") + 1]).read_text(encoding="utf-8"))
        if notes.get("rounds", 0) < 1 or notes.get("open_issues"):
            print("סירוב: אין סבב מגיהים סגור (rounds>=1 ו-open_issues ריק).")
            return 1
        rec = {"sha256": sha, "date": datetime.datetime.now().isoformat(timespec="seconds"), **notes}
        Path(str(stem) + ".review.json").write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding="utf-8")
        print("נרשם review: %s" % sha[:12])
        return 0
    errs, notes = gate(d)
    raw = json.dumps(d, ensure_ascii=False)
    if shem(raw) != raw:
        errs.append("שם יי בתוכן: כותבים תמיד \"יי\" (גם בתוך ציטוט) – דף מודפס לא יהיה טעון גניזה")
    for n in notes:
        print(n)
    if errs:
        print("שער הדיוק נכשל: %d בעיות" % len(errs))
        print("\n".join("✗ " + e for e in errs))
        g = Path(str(stem) + ".gate.json")
        if g.exists():
            g.unlink()
        return 1
    Path(str(stem) + ".gate.json").write_text(json.dumps({"sha256": sha, "date": datetime.datetime.now().isoformat(timespec="seconds"),
                                                          "notes": notes}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("שער הדיוק עבר ✓ (sha %s)" % sha[:12])
    return 0


if __name__ == "__main__":
    sys.exit(main())
