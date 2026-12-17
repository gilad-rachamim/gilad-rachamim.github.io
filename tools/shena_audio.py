# -*- coding: utf-8 -*-
"""הקלטות הקריינות של /nefesh/shena/: כל הנוסחים כאן. מריצים פעם אחת אחרי שינוי:
    python -X utf8 tools/shena_audio.py
יוצר assets/shena/<id>.mp3 (קול נוירלי he-IL-Hila, איטי) ו-assets/shena-data.js (הטקסטים וההפסקות).
צריך edge-tts ו-ffmpeg. קובץ קיים עם אותו טקסט לא מוקלט שוב."""
import asyncio, hashlib, json, pathlib, subprocess, tempfile, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "shena"
VOICE, RATE, PITCH = "he-IL-HilaNeural", "-22%", "-6Hz"

# כל שורה: (טקסט, שניות שקט אחריה)
BREATH_INTRO = [("שוכבים בנוח, ועוצמים עיניים. נושמים ארבע, שבע, שמונה. אם קשה להחזיק את האוויר, פשוט נושפים לאט.", 2),
                ("נושפים עד הסוף.", 3)]
BREATH = {"in": "שאיפה", "hold": "להחזיק", "out": "נשיפה ארוכה"}

BODY = [
    ("עכשיו עוברים על הגוף, לאט. לא צריך להצליח בשום דבר.", 4),
    ("שמים לב למצח. ונותנים לו להיות חלק ורפוי.", 8),
    ("העיניים כבדות. העפעפיים נחים.", 8),
    ("הלסת משתחררת. השיניים לא נוגעות זו בזו.", 8),
    ("הכתפיים יורדות, רחוק מהאוזניים.", 9),
    ("יד ימין כבדה. מהכתף, דרך המרפק, עד קצות האצבעות.", 9),
    ("יד שמאל כבדה. מהכתף, דרך המרפק, עד קצות האצבעות.", 9),
    ("החזה עולה ויורד לבד. אין צורך לעזור לו.", 9),
    ("הבטן רכה.", 9),
    ("הגב שוקע לתוך המזרן. המזרן מחזיק אתכם.", 10),
    ("רגל ימין כבדה. הירך, הברך, כף הרגל.", 9),
    ("רגל שמאל כבדה. הירך, הברך, כף הרגל.", 9),
    ("כל הגוף כבד ונח. אין לאן ללכת.", 12),
]

DIMYON = {
    "yam": ("חוף בערב", [
        ("מדמיינים חוף שקט, בשעה שבה השמש כבר ירדה.", 8),
        ("החול עוד חמים מהיום. הוא מחזיק את הגב, את הרגליים.", 10),
        ("גל קטן מגיע, ונסוג.", 9),
        ("ועוד אחד מגיע, לאט, ונסוג.", 10),
        ("רוח קלה עוברת על הפנים. לא קרה, לא חמה.", 10),
        ("בשמיים מופיע כוכב ראשון. אחר כך עוד אחד.", 12),
        ("אין צורך לספור אותם. הם שם.", 12),
        ("כל גל שנסוג לוקח איתו מחשבה אחת, ומשאיר שקט.", 14),
        ("הים ממשיך לבד. אפשר להפסיק להקשיב לו.", 16),
    ]),
    "choresh": ("שביל בחורשה", [
        ("מדמיינים שביל עפר רך, בין עצי אורן, לקראת ערב.", 8),
        ("הולכים לאט. אין שעה שצריך להגיע בה.", 10),
        ("יש ריח של מחטים ושל אדמה שהתקררה.", 10),
        ("ציפור אחת קוראת מרחוק, ושותקת.", 10),
        ("האור בין הענפים נעשה כתום, ואחר כך אפור ורך.", 12),
        ("בצד השביל יש ספסל עץ. יושבים.", 10),
        ("הכתפיים נשענות לאחור. הרגליים נחות.", 12),
        ("החורשה נרדמת סביבכם, ענף אחרי ענף.", 14),
        ("ומותר גם לכם.", 16),
    ]),
    "geshem": ("חדר בהרים כשבחוץ גשם", [
        ("מדמיינים חדר קטן וחמים, בבית בהרים.", 8),
        ("בחוץ יורד גשם עדין. הטיפות נוגעות בחלון.", 10),
        ("השמיכה עבה ונקייה, ומגיעה עד הסנטר.", 10),
        ("מנורה קטנה דולקת בפינה, באור חלש.", 10),
        ("טיפה אחת מחליקה על הזכוכית, לאט, עד למטה.", 12),
        ("אחריה עוד אחת.", 10),
        ("כל מה שצריך לעשות, יחכה למחר. הלילה הוא לא שלו.", 14),
        ("הגשם שומר בחוץ. אתם בפנים.", 14),
        ("המנורה נחלשת, והעיניים איתה.", 16),
    ]),
}

READ = [
    ("היום הזה נגמר.", 5),
    ("מה שהספקתם, הספקתם. מה שלא, לא ייפתר בשכיבה ערים.", 7),
    ("אם משהו הציק היום, אפשר להניח אותו ליד המיטה. הוא לא יברח.", 8),
    ("אם מישהו פגע, לא חייבים להחליט עליו הלילה.", 8),
    ("אם טעיתם, מותר לתקן מחר. עכשיו מותר לנוח.", 8),
    ("אם לא באה שינה, גם זה בסדר. גוף ששוכב בשקט כבר נח.", 9),
    ("אין צורך לרדוף אחרי השינה. היא מגיעה כשמפסיקים להסתכל עליה.", 10),
    ("יש דבר אחד טוב שהיה היום, אפילו קטן. כוס חמה. מילה של מישהו. רגע של צל.", 12),
    ("נשארים איתו רגע.", 14),
    ("הבית שקט. הלילה ארוך ורחב. יש בו מקום.", 12),
    ("לילה טוב.", 8),
]

INTRO = {
    "mix": "עכשיו תשמעו מילים בלי קשר ביניהן. בכל מילה, רואים אותה לרגע בדמיון, ומשחררים. אין מה לזכור.",
    "down": "סופרים לאחור, משישים. מספר אחד בכל נשיפה. אם הלכתם לאיבוד, זה סימן טוב.",
    "cat": "נספור דברים. על כל מספר, חושבים על עוד פרט אחד. אין תשובה לא נכונה, ומותר להיתקע.",
    "night": "לילה טוב.",
}
CATS = {"c1": "פירות", "c2": "פרחים ועצים", "c3": "ערים בארץ", "c4": "דברים בצבע כחול", "c5": "דברים שיש במטבח", "c6": "בעלי חיים קטנים"}

WORDS = ("תפוח ספסל ענן כפית שטיח לימון אופניים מגדלור כרית נוצה סולם קומקום צדף ארגז חלון דבש מטרייה גשר עלה כפתור "
         "שעון־חול אבטיח מפתח נר מגבת צב בלון תאנה סירה ברז ספר גרב אגס מדרגות פעמון חול שקד כובע נדנדה רימון "
         "מראה כוס צמר שבלול קערה וילון זית מפה פנס סל אבן־חלקה עיפרון ינשוף שמיכה תמר ארון קשת מסרק אורן "
         "מזלג דלי ברווז צנצנת אוהל נענע כיסא חבל ענבים מטאטא דג עציץ מעיל לחם קיפוד מגירה רקפת גלגל סבון "
         "תוף גינה משקפיים חמנייה שזיף סנדל מחברת פרפר באר מנורה תות סוודר אגם כלנית צלחת חמור מטבע גזר "
         "שביל כד חצוצרה עוגייה מפרש קן יונה פטיש שולחן קנקן גבעה מלפפון ארנבת סרגל מטפחת תיבה כיכר "
         "צמה אפרסק מדף גחלילית חליל פקעת מזוודה טלה מרפסת קליפה").split()

CLIPS = {}


def add(cid, text):
    CLIPS[cid] = text
    return cid


def build_data():
    data = {
        "breathIntro": [[add("bi%d" % i, t), t, p] for i, (t, p) in enumerate(BREATH_INTRO)],
        "breath": {k: [add("br-" + k, t), t] for k, t in BREATH.items()},
        "body": [[add("bo%d" % i, t), t, p] for i, (t, p) in enumerate(BODY)],
        "dimyon": {k: {"name": n, "lines": [[add("%s%d" % (k, i), t), t, p] for i, (t, p) in enumerate(ls)]} for k, (n, ls) in DIMYON.items()},
        "read": [[add("rd%d" % i, t), t, p] for i, (t, p) in enumerate(READ)],
        "intro": {k: [add("in-" + k, t), t] for k, t in INTRO.items()},
        "cats": [[add(k, t), t] for k, t in CATS.items()],
        "words": [[add("w%d" % i, w.replace("־", " ")), w.replace("־", " ")] for i, w in enumerate(WORDS)],
    }
    for n in range(1, 61):
        add("n%d" % n, "%d." % n)
    return data


async def record(cid, text, tmp, sem):
    import edge_tts
    async with sem:
        raw = tmp / (cid + ".mp3")
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(str(raw))
                break
            except Exception:
                if attempt == 3:
                    raise
                await asyncio.sleep(3 * (attempt + 1))
        # חיתוך השקט בקצוות וקידוד קטן: הקריינות צריכה להגיע מהר גם בחיבור חלש
        trim = "silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        await asyncio.to_thread(subprocess.run, ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", trim + "," + trim,
                                                 "-ac", "1", "-ar", "24000", "-b:a", "32k", "-map_metadata", "-1", str(OUT / (cid + ".mp3"))], check=True)


async def main():
    data = build_data()
    OUT.mkdir(parents=True, exist_ok=True)
    man = OUT / "manifest.json"
    old = json.loads(man.read_text(encoding="utf-8")) if man.exists() else {}
    new = {c: hashlib.md5((VOICE + RATE + PITCH + t).encode()).hexdigest()[:10] for c, t in CLIPS.items()}
    todo = [c for c in CLIPS if old.get(c) != new[c] or not (OUT / (c + ".mp3")).exists()]
    tmp = pathlib.Path(tempfile.mkdtemp())
    sem = asyncio.Semaphore(4)
    await asyncio.gather(*(record(c, CLIPS[c], tmp, sem) for c in todo))
    shutil.rmtree(tmp, ignore_errors=True)
    man.write_text(json.dumps(new, indent=0, sort_keys=True), encoding="utf-8")
    ver = hashlib.md5(json.dumps(new, sort_keys=True).encode()).hexdigest()[:8]
    data["v"] = ver
    (ROOT / "assets" / "shena-data.js").write_text(
        "// נוצר ע\"י tools/shena_audio.py – לא לערוך כאן.\nwindow.SHENA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8")
    size = sum(f.stat().st_size for f in OUT.glob("*.mp3"))
    print("clips", len(CLIPS), "recorded", len(todo), "size_kb", size // 1024)


if __name__ == "__main__":
    asyncio.run(main())
