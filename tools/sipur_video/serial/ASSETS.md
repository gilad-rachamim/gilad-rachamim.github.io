# ספריית הציור – לכותבי מפרט פרק (בלי לקרוא art.js)

## שוט ומערכת צירים
`{"at": "מילות עוגן", "bg": "...", "cam": [x0,זום0,x1,זום1], "a": [ {"k": "...", "x": 0, "y": 0, "s": 1, ...} ]}`
- x=0 מרכז, y=0 רצפה, y שלילי = למעלה. מבוגר בגובה כ-520. ברירות: x=0, y=0, s=1.
- בפריים רוחב בזום 1.05: x בערך ‎-900..900 (לדמות שלמה עדיף ‎-750..750), y של רגליים עד כ-30 (מתחת לזה הכתובית).
- סדר הפריטים ב-`a` = סדר הציור (המאוחר מקדימה).

## דמויות (`k`)
- משפחת הבית: abba, ima, yoav (ילד), shira (ילדה), saba, savta.
- ויחי: yaakov, yosef, yehuda, menashe (ילד גבוה), efraim (ילד נמוך), ach, ach2, ach3, roeh, roeh2. שנים עשר הבנים יחד: `banim12`.
- שמות: yocheved, miriam (ילדה), moshe, moshek (ילד), aharon, yitro, paro, batpharo, shifra, puah, shomer, yoetz, eved, memune, achot, achot2..achot7, child.

פרמטרים לדמות: `pose`, `emotion`, `face` (1/‎-1 היפוך), `look` (‎-1..1), `tilt`, `lean` (רדיאנים), `talk`:1 (פה זז), `from` (x התחלתי, הליכה פנימה), `hop`:1, `phase`, `pj`:1 (פיג'מה: yoav/shira), `barefoot`:1, `choshen`:1, `hold`: cup | staff | scroll | napkin, `skip`: ‎-1 | 1 | "both" (בלי זרוע).

`pose`: down (ברירה), wave, raise, open, heart, eyes (יד ימין של הדמות מכסה עיניים, לשמע), hold, reach, heads (שתי כפות על ראשי צעצועים ב-x=±140), hips, cheeks, point, chin, gesture, shikul (ידיים שלובות).
`emotion`: warm (ברירה), joy, pray, sleep, wow, worry, cry, angry.

## ויחי – חדש
| `k` | מה | פרמטרים | טווח מומלץ |
|---|---|---|---|
| mita | מיטת מבוגר | `state`: sit (ברירה) / lie / empty; emotion, pose (sit: כל תנוחה; lie: רק eyes), talk, look, tilt, who | s 0.6–1.1, y 0; רוחב 900×s. ב-sit/lie יעקב כבר בפנים (ראשו משמאל: x‎-120s / ‎-260s) – לא להוסיף yaakov |
| shikul | ברכת מנשה ואפרים: יעקב + שני הילדים + ידיים בשיכול | emotion (יעקב, ברירה pray), `boys` (רגש הילדים), talk, `bed`: false בלי מיטה, `lift` 0..1 (ידיים מעל הראשים, לפני ההנחה) | s 0.9–1.15, y 0; לא להוסיף yaakov/menashe/efraim |
| banim12 | בדיוק 12 בנים, שתי שורות בכל צד | `gap` רוחב פנוי באמצע (ברירה 620; 0 = רצוף), pose, emotion (אחיד לכולם) | s 1, x 0, y 0; cam `[0,1,0,1]`. עם מיטה באמצע: אחריו `{"k":"mita","s":0.6,"y":50}` |

ברכה: ימין של יעקב (שמאל המסך) על ראש אפרים (ימין המסך), שמאלו על מנשה (שמאל המסך).

## חפצים וחיות חדשים (מקור = תחתית במרכז)
`bubble`:1 = בתוך בועת דמיון (לחיות כך משתמשים), `tail`: ‎-1 זנב הבועה שמאלה (ברירה) / 1 ימינה. בועה: כ-500×450 ב-s=1; מומלץ s 0.7–0.9, y ‎-450..‎-280.

| `k` | מה | גודל ב-s=1 | s |
|---|---|---|---|
| mapa | מפה על שמיכה (בלי bubble) | 820×230 (נמשכת עד y+80, לשים y‎-40) | 0.6–1.2 |
| dubi / buba | דובי / בובה | 200×250 | 0.6–1.4 |
| arye / ayala / zeev | אריה / איילה / זאב | 250×290 | 0.6–1.5 |
| sira | סירה קטנה על החוף | 400×260 | 0.6–1.4 |
| lechem | סל לחם משובח | 320×190 | 0.6–1.4 |
| nerot11 | עשרה נרות ועוד אחד לחוד; `lit` 0..11 כמה דולקים | 870×220 | 0.6–1.1 |
| ner | נר זיכרון | 110×220 | 0.7–1.8 |

## אביזרים קיימים
`x,y,s` לכולם, אלא אם צוין:
- בית: table (`w` רוחב, `plain` בלי נרות, `unlit`; בלי y/s), bed (מיטת ילד עם כוכבים, בלי s), arisa, kubiyot, door (`day`; בלי s), chair / curtain / closet / balcony (בלי s), sock, bowl (`bread`), basin, chanukiah, foot, cup (`water`), basket (`cat`, `tail`), cat (`sleep`, `peek`, `face`), q (סימן שאלה).
- שמות/טבע: baby (`cry`), teiva (`baby`, `cry`, `lid`: on/ajar/open, `tar`, `clay`, `weave`, `rock`), reeds (`w`, `n`, `seed`), pot (`col`), beer, sneh, mateh (`rot`), sandals, gedi (`run`, `tired`, `face`), tzon (`face`), donkey (`face`), camel (`ph`), wagon, lapid (`ph`), choshen.
- קבוצות: hug (`a`, `b`, ברירה yaakov+yosef; `oneSided`, `emotion`), kidhug.

## רקעים (`bg`)
- ויחי: **ohel** (אוהל מבפנים), **petach_ohel** (פתח האוהל ביום, יריעה מורמת; דמויות בפתח x ‎-280..280), **maara** (מערת המכפלה מבחוץ, פתח סגור באבן).
- בית: cheder (לילה), cheder_yom, chadar_boker, kir_yom, chatzer, shulchan (ערב), shulchan_yom, shulchan_delet, shulchan_layla, bayit, bayit_layla.
- חוץ וארמון: midbar, sade, yeor, kochavim, armon, armon_layla.

## רגישות (קבוע)
הקב"ה / השכינה לא מצוירים (לא דמות ולא קרן אור). במוות וקבורה אין גופה ואין ארון (למשל: mita `state:"empty"`, ner, maara). נשים נשואות בכיסוי ראש, שרוולים וחצאיות ארוכים.

## שימו לב
`plan.py` (`BGS`, `CAST_ALL`) מחזיק רשימה ידנית של רקעים ואביזרים; שם חדש צריך להיכנס גם שם. בדיקת החיתוך בפריים לא מכסה את mita, shikul, banim12 – לבדוק בעין.
