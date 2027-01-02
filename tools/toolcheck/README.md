# שער כלים

כלי לאתר לא מתמזג בלי הוכחה שהוא עובד. רץ בכל PR בתוך `build-check`, ולכן גם `automerge` מחכה לו. ב-CI הדפים מתחלקים לכמה ריצות מקבילות (`toolcheck`, כ-8 דפים לריצה, עד 12), כדי ש-PR גדול לא יחרוג מהזמן.

## מה נבדק, לכל כלי שהלוגיקה שלו נוספה או השתנתה
- טעינה ברוחב טלפון (390): בלי שגיאות קונסול, בלי קבצים חסרים, בלי גלילה לצדדים.
- ריצה אמיתית עם קלט לדוגמה שמחזירה פלט צפוי.
- לכל קובץ כבד או שרת חיצוני: כשהוא חסום, תקוע, או מוחלף בדף חסימה של סינון – חייבת להופיע הודעת שגיאה, לא המתנה בלי סוף.
- אותו מפרט מורץ בלי JavaScript וחייב להיכשל (אחרת המפרט לא בודק את הכלי).

שינוי טקסט או כותרת לא מפעיל את השער. שינוי בסקריפט, בשדות או בקובץ `assets` שהכלי טוען – מפעיל.
קובץ שיותר מ-30 כלים טוענים, `build.py` או המעטפת – מריצים את כל המפרטים הקיימים.

## איך מוסיפים מפרט
קובץ `tools/toolcheck/specs/<שם>.json`. דוגמה מלאה: `specs/machshev-ocr.json`.

```json
{
 "page": "/kelim/x/y/",
 "steps": [{"upload": "#file", "file": "fixtures/digits.png"}, {"click": "#go"}],
 "expect": {"selector": "#out", "matches": "2468"},
 "timeout": 60,
 "heavy": [{"block": "*/vendor/x/*", "error": {"selector": "#msg", "matches": "לא הצלחנו"}, "within": 120}],
 "mock": [{"url": "*workers.dev/*", "json": {"ok": true}}]
}
```
- צעדים: `fill`, `upload`, `select` (שניהם עם `value` / `file`), `click`, `press` (עם `key`).
- `expect`: `contains` / `matches`, או `"download": {"min_bytes": 100, "starts": "%PDF"}`.
- `heavy`: חובה לכל קובץ כבד או חיצוני. השער נכשל אם הריצה טענה כזה ולא הוצהר.
- `date`: כלי שתלוי ביום (בשבת אין תפילין): "2027-01-04T10:00:00+02:00" והדף רואה את התאריך הזה.
- `query`: מה שמתווסף לכתובת הדף (למשל `?e=abc123`), לדפי אורחים ולוחות שבלי מזהה אין בהם כלום.
- `mock`: שרתים (Workers) לא מקבלים בקשות אמיתיות; עונים במקומם. כדאי להצהיר עליהם גם ב-`heavy`.
- דפי שפה (`/en/`, `/es/`...) יורשים את המפרט; הודעת השגיאה שלהם ב-`matches_en` וכו'. `"inherit": false` = רק העברית.
- כמה תרחישים לאותו דף: כמה קבצים עם אותו `page`. חסימה שנבדקה בתרחיש אחד לא צריך להצהיר שוב באחר.
- `allow_console`: ביטויים לשגיאות שמותר להתעלם מהן. `unused_vendor`: ספרייה שאין טעם להפעיל (עם סיבה ב-PR).
- דף עם כפתור שאינו כלי: ב-meta של הדף `"no_tool": "הסיבה"`.

## להריץ
```
python build.py
python tools/toolcheck/gate.py                       # מה שהענף שינה
python tools/toolcheck/gate.py --only /kelim/x/y/    # כלי אחד (ב-Git Bash: MSYS_NO_PATHCONV=1)
python tools/toolcheck/gate.py --only /kelim/x/y/ --base-url https://hakelim.com   # באתר החי
python tools/toolcheck/selftest.py                   # שהשער עצמו תופס כלי שבור
# 4 דפים נבדקים במקביל; TOOLCHECK_JOBS=1 לדיבוג
```
צריך `pip install playwright` ו-`python -m playwright install chromium`.

## מה השער לא תופס
כלי קיים שלא נגעו בו, שרת אמיתי שנפל אחרי המיזוג, והתנהגות בדפדפנים שאינם Chromium.
