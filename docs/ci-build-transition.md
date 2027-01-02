# מעבר לבנייה ב-CI: PR בלי קבצים בנויים (15.12.2026)

**מצב:** שלב א' בלבד (הכנה בענף `claude/ci-build-prep`). לא מוזג, לא נוגע ב-main ולא משנה את מקור הפרסום.

## מה גילינו
- `hakelim.com` לא מוגש מהמאגר הזה: `mirror-hakelim.yml` דוחף עותק של main למאגר `gilad-rachamim/hakelim` (ענף `site`), ושם GitHub Pages (Jekyll). לכן **אין צורך להחליף מקור פרסום בהגדרות Pages**: מוסיפים שלב `python build.py` ל-mirror לפני הדחיפה (נעשה בענף).
- `?v=` של `/assets/*.js|css` כבר לפי hash תוכן (md5, 8 תווים). מה שגרם ל"אלף קבצים שהשתנו" הוא שכל שינוי בקובץ משותף (למשל `kelim.css`) משנה את ה-hash ב-כל הדפים. כשהדפים לא ב-git זה כבר לא קונפליקט.
- מה שלא היה דטרמיניסטי: שם המטמון של `sw.js` נקבע לפי שעת הבנייה (`datetime.now()`), אז כל בנייה שינתה 10 קבצי sw.js. תוקן: טביעת תוכן.
- הקבצים המשותפים (sitemap, video-sitemap, sw.js, tools.json, catalog.json, search-index.json, discover*.js, helper.js, llms.txt, manifest) **כבר נבנים מ-meta של כל דף** (בלוק `<!--meta-->` בראש כל קובץ ב-`src/pages`). "פיסות meta" כבר קיימות; הבעיה הייתה רק שהתוצאה נשמרת ב-git. אחרי שלב ב' אין מה לאחד.
- קבצי מקור משותפים שנערכים ביד (מקור קונפליקט עתידי): `src/shipurim.json`, `src/pop.json`, `data/media-moved.json`, `assets/demo/index.json`. פיצול לקובץ לכל כלי – לא נעשה (לא היה חלק מהקונפליקטים שנמדדו); ממליץ להשאיר לשלב ג' אם יופיעו.

## מדידות (על עותק של origin/main מ-15.12.2026)
- בנייה מלאה: כ-18 דקות במחשב העמוס (CI צפוי לקחת פחות, לא נמדד). **נקודה לשלב ב':** זה זמן ארוך להרצה על כל PR.
- `build.py` כותב **1,865 קבצים** (רשימה מלאה: `tools/ci/built-paths.txt`): kelim 861, kodesh 681, mohel 111, kesef 55, limudim 52, matana 34, ועוד. כולם כבר ב-git היום.
- אחרי בנייה נקייה של main, **1,177 קבצים נראים שונים** מהמעקב ב-git (חלקם sw.js לפי שעה): המצב הבנוי ב-main לא עקבי כבר היום.
- `--lang fr`: 79 קבצים ב-1:50 דקות במקום 18; בנייה חוזרת נתנה בייט-זהה (0 הבדלים).
- `sw.js`: שם המטמון עכשיו לפי תוכן (`kelim-0f68858bc0`), לא לפי שעה.
- לא נבדק: הרצת ה-workflows ב-GitHub, ובדיקת דטרמיניזם מלאה (`ci_build.py determinism`, שתי בניות, כ-40 דקות).

## מה נבנה בענף
| קובץ | תפקיד |
|---|---|
| `build.py` | `--lang he|en|fr|ru` (או `HK_LANG=fr`): בונה רק דפי שפה אחת, בלי הקבצים המשותפים. `sw.js` לפי טביעת תוכן. |
| `tools/ci/ci_build.py` | `inventory` (רשימת כל קובץ ש-build.py כותב → `built-paths.txt`), `determinism` (בונה פעמיים ומשווה), `check-pr`, `sync-exclude`, `untrack-plan`. |
| `.github/workflows/build-check.yml` | על כל PR: בנייה מלאה, בדיקת דטרמיניזם, שומר גודל על העץ הבנוי, ואזהרה (בשלב ב': כישלון) אם ה-PR נוגע בקובץ בנוי. |
| `.github/workflows/mirror-hakelim.yml` | בונה לפני הדחיפה ל-hakelim. |
| `tools/indexnow.py`, `tools/site_size.py` | עובדים גם כשהקבצים הבנויים לא ב-git. |

## הצעדים הבאים (כל אחד מחכה לאישור של גילעד)
1. **הקפאת מיזוגים** ב-main (ללא PR חדש שמתמזג) – כדי שלא יתווספו קבצים בנויים בזמן המעבר. גם לעצור את הוורקפלואים שמבצעים commit של קבצים בנויים: `news-archive.yml`, `ivri.yml`, `kranot.yml`, `mechir.yml` (הם מבצעים `git add` לקבצים בנויים, ויצטרכו לעבור לדחוף רק מקור ולהפעיל את ה-mirror).
2. **מיזוג הענף הזה** ל-main (כולל `build-check.yml` ב-`ENFORCE: "0"`). מכאן ה-mirror בונה בעצמו. עדיין בלי שינוי בקבצים שב-git.
3. **בדיקת 200 על `hakelim.com`** אחרי ההרצה הראשונה של ה-mirror: דף הבית, `/kelim/`, `/sitemap.xml`, `/kelim/sw.js`, דף בצרפתית, תמונה מ-`assets`. אם משהו נשבר – ביטול המיזוג משחזר הכול.
4. **הוצאת הקבצים הבנויים מ-git** (`python tools/ci/ci_build.py untrack-plan`, ואז `git rm -r --cached` על הרשימה, קומיט אחד גדול, ו-`ENFORCE: "1"`). אחריו `python tools/ci/ci_build.py sync-exclude` בכל שיבוט כדי ש-`git status` לא יציג אותם.
5. **rebase חד-פעמי של הענפים הפתוחים** (5 מתוך 7 PR): לכל ענף – `git checkout origin/main -- <קבצים בנויים>` (בעצם `git rm --cached`), rebase על main, ושקט. הרשימה לפי PR מופקת מ-`gh pr view N --json files` מול `built-paths.txt`.
6. **ניקוי ענפים** (1142 מרוחקים): רק אחרי שלב 5, בנפרד, ענפים ממוזגים בלבד.

## מה לא נעשה
- לא מוזג כלום, לא נגעתי ב-PR 1463, לא שונה מקור הפרסום.
- לא נוקתה היסטוריה ולא LFS (לפי ההמלצה).
- מדיה: כבר ב-`hakelim-media` (`tools/media.py`), אין שינוי.
- אתר ישן `gilad-rachamim.github.io` (עדיין מגיש מה-main?): אחרי שלב 4 הוא יפסיק לקבל דפים בנויים. החלטה לגילעד: לכבות שם Pages, או להשאיר דף הפניה.
