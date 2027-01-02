# איפה יושבים הסרטונים (10.12.2026)

ל-GitHub Pages יש תקרה של 1GB לכל אתר. לכן הסרטונים לא נשארים במאגר הזה אלא במאגרים ציבוריים נפרדים, בחינם:

| אות | מאגר | מה יש בו |
|-----|------|----------|
| a | `gilad-rachamim/hakelim-media` | ערכות ההדגמה של הכלים (`assets/demo/<כלי>.*`) |
| b | `gilad-rachamim/hakelim-media-b` | `assets/promo`, `assets/sipurim`, `assets/kesher-status`, `kodesh/sipurim/vid`, קובצי השמע `kodesh/sipurim/shavua/*.mp3`, ומדיית `my-status` (מאז 2.1.2027; `status_page.py` מעלה לשם ישירות) |

באותו נתיב יחסי כמו באתר. הכלל (ב-`tools/media.py`): הקובץ קיים כאן = כתובת מקומית; הועבר = כתובת מאגר המדיה.

| c | `gilad-rachamim/hakelim-media-c` | תמונות השיתוף `assets/og` (חוץ מ-`dugma-*`), מאז 22.12.2026; וגם המודלים ומנוע ה-wasm הכבדים מ-`assets/vendor` (הרשימה `FETCHED` ב-`media_push.py`) |

תמונת שיתוף חדשה נוצרת כאן (`tools/og_images.py`) ועוברת למאגר המדיה באותו `--sweep`.

## אחרי שנוסף סרטון חדש או תמונות שיתוף
1. `python tools/media_push.py --sweep` (מעתיק, מאמת 200 וגודל זהה, מסמן ומוחק מכאן)
2. בנייה נקייה (kelim-build), PR, מיזוג

## כמה שוקל האתר
`python tools/site_size.py` (עם `--check` זה השומר שרץ בכל PR).

## כשמאגר מדיה מתקרב ל-800MB
1. `gh repo create gilad-rachamim/hakelim-media-c --public`, לדחוף קומיט עם קובץ `.nojekyll`
2. `gh api -X POST repos/gilad-rachamim/hakelim-media-c/pages -f "source[branch]=main" -f "source[path]=/"`
3. ב-`tools/media_push.py`: להוסיף `"c"` ל-`REPOS` ולהפנות אליו את `DEMO_REPO` או `OTHER_REPO`
4. ב-`assets/kelim.js`: להוסיף את הבסיס של `c` ל-`MB`
