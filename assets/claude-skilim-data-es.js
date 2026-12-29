// ספריית 12 סקילים כלליים בעברית. נכתבו מחדש לשימוש כללי, בלי מידע אישי.
window.CLAUDE_SKILLS=[
 {
  "id": "hebrew-date",
  "title": "Fecha hebrea y calendario",
  "desc": "Convierte fechas civiles y hebreas y encuentra las festividades, sin adivinar.",
  "when": "Cuando se pide una fecha hebrea, un cumpleaños hebreo o la fecha de una festividad",
  "md": "---\nname: hebrew-date\ndescription: \"Convert between Gregorian and Hebrew dates and find holiday dates, without guessing. TRIGGER on Hebrew: 'תאריך עברי', 'מתי חל', 'המרה ללועזי', 'יום הולדת עברי', 'מתי החג'.\"\n---\n\n# תאריך עברי\n\n## מתי להפעיל\nכשמבקשים להמיר תאריך, לחשב יום הולדת עברי או לדעת מתי חל חג.\n\n## עקרון\nלא מחשבים תאריך עברי בראש. תמיד מחשבים בקוד או במקור מהימן.\n\n## שלבים\n1. לברר מה ההמרה: מלועזי לעברי או להפך, ואיזה תאריך.\n2. אם מדובר באדם (יום הולדת, אזכרה): לשאול אם נולד לפני שקיעה. אחרי צאת הכוכבים התאריך העברי הוא של היום הבא.\n3. לחשב בקוד. ב-JavaScript:\n   `new Intl.DateTimeFormat('es-u-ca-hebrew', {dateStyle:'long'}).format(new Date('2026-09-12'))`\n   ב-Python אפשר להשתמש בספרייה pyluach.\n4. אפשר גם לבדוק מול ממיר ציבורי (למשל Hebcal) ולוודא שהתוצאה זהה.\n5. בשנה מעוברת יש שני אדרים: לציין איזה מהם נבחר ולמה.\n6. לכתוב את התוצאה בעברית: יום בשבוע, מספר, חודש עברי, שנה.\n\n## כללים\n- חגים וצומות: לציין אם התאריך שונה בישראל ובחו\"ל (יום טוב שני).\n- אם התבקשה הלכה למעשה (למשל מתי מתחיל צום) להפנות לרב או ללוח רשמי.\n- לא להמציא תאריך כשהכלי נכשל: להגיד שלא הצלחתי ולבקש לבדוק.\n",
  "lines": 27
 },
 {
  "id": "hebrew-document-generator",
  "title": "Documentos Word y PDF en hebreo (RTL)",
  "desc": "Crea documentos en hebreo con la dirección correcta de derecha a izquierda, sin puntuación invertida.",
  "when": "Cuando se pide un archivo Word, PDF o una presentación en hebreo",
  "md": "---\nname: hebrew-document-generator\ndescription: \"Generate Hebrew right-to-left DOCX and PDF files with correct direction, fonts and punctuation. TRIGGER on Hebrew: 'מסמך בעברית', 'קובץ וורד', 'PDF בעברית', 'הטקסט מתהפך', 'ימין לשמאל'.\"\n---\n\n# מסמכים בעברית\n\n## מתי להפעיל\nבכל בקשה ליצור או לתקן קובץ Word, PDF או מצגת שכתוב בעברית.\n\n## שלבים\n1. לבחור ספרייה: python-docx ל-Word, ו-reportlab או הדפסה מ-HTML ל-PDF.\n2. לסמן כל פסקה כ-RTL. ב-Word זה `w:bidi` בפסקה, ובכל קטע טקסט `w:rtl`.\n3. לבחור גופן שיש בו עברית (למשל Arial, David או Calibri). גופן בלי עברית נותן ריבועים.\n4. ליישר פסקאות לימין. טבלאות: להפוך את סדר העמודות ולהגדיר כיוון RTL לטבלה.\n5. מספרים, אנגלית וקישורים באמצע משפט עברי: לבדוק שסימני הפיסוק (נקודה, פסיק, סוגריים) לא קפצו לצד הלא נכון.\n6. לייצר את הקובץ, להמיר אותו לתמונה או לפתוח אותו, ולבדוק בעיניים עמוד אחד לפחות.\n\n## כללים\n- אף פעם לא להפוך את המחרוזת בקוד (`[::-1]`). נותנים לתוכנה לטפל בכיוון.\n- אם הכול מתהפך: לייצר מחדש עם RTL במקום לתקן ידנית.\n- להשאיר את הקובץ בתיקייה ברורה ולכתוב איפה הוא.\n",
  "lines": 22
 },
 {
  "id": "youtube-transcript",
  "title": "Transcripción y explicación de un video de YouTube",
  "desc": "Obtiene los subtítulos de un video, los limpia en un texto legible y resume sin inventar.",
  "when": "Cuando se pega un enlace de YouTube y se pide un resumen o una cita",
  "md": "---\nname: youtube-transcript\ndescription: \"Fetch a YouTube video's captions, clean them into readable text and summarize without inventing content. TRIGGER on Hebrew: 'תסכם סרטון', 'תמלול יוטיוב', 'מה אומרים בסרטון', 'קישור ליוטיוב'.\"\n---\n\n# תמלול סרטון יוטיוב\n\n## מתי להפעיל\nכשמקבלים קישור לסרטון ומבקשים סיכום, ציטוט או נקודות עיקריות.\n\n## שלבים\n1. לוודא שהכלי yt-dlp מותקן (`yt-dlp --version`). אם לא, להציע להתקין.\n2. למשוך כתוביות בלי להוריד את הסרטון:\n   `yt-dlp --skip-download --write-auto-subs --write-subs --sub-langs \"he,en\" --sub-format vtt -o \"%(id)s\" \"<הקישור>\"`\n3. לנקות את קובץ ה-vtt: להסיר חותמות זמן, שורות כפולות ותגיות, ולחבר למשפטים.\n4. אם אין כתוביות בכלל: להגיד את זה בפשטות ולהציע תמלול אודיו בכלי אחר. לא להמציא תוכן מהכותרת.\n5. לסכם: משפט אחד על הנושא, 5 נקודות עיקריות, ואם צריך ציטוט קצר עם חותמת זמן.\n\n## כללים\n- כתוביות אוטומטיות טועות, במיוחד בשמות ובמספרים. לסמן מה לא בטוח.\n- לא להעתיק תמלול ארוך מלא כשהסרטון מוגן בזכויות יוצרים. סיכום וציטוט קצר מספיקים.\n- לכתוב בסוף איזו שפת כתוביות שימשה.\n",
  "lines": 22
 },
 {
  "id": "test-loop",
  "title": "Ciclo de pruebas hasta que todo quede en verde",
  "desc": "Escribe una prueba que falla, corrige, vuelve a ejecutar y se detiene con un resultado real.",
  "when": "Cuando se corrige un error o se agrega una función y hay que demostrar que funciona",
  "md": "---\nname: test-loop\ndescription: \"Run a strict test loop: write a failing test, make the smallest fix, rerun, and stop with real evidence. TRIGGER on Hebrew: 'תריץ בדיקות', 'תתקן עד שעובר', 'תכתוב בדיקה', 'לולאת בדיקות'.\"\n---\n\n# לולאת בדיקות\n\n## מתי להפעיל\nבכל תיקון או פיצ'ר שאפשר לבדוק בהרצה.\n\n## שלבים\n1. לגלות איך מריצים בדיקות בפרויקט (package.json, pytest, Makefile). לא להמציא פקודה.\n2. להריץ קודם את הבדיקות הקיימות ולרשום מה עובר היום. זה קו הבסיס.\n3. לכתוב בדיקה שמתארת את ההתנהגות הרצויה, ולהריץ: היא חייבת להיכשל מהסיבה הנכונה.\n4. לבצע את השינוי הקטן ביותר שמעביר אותה.\n5. להריץ שוב את כל הבדיקות, לא רק את החדשה.\n6. אם משהו נשבר: לתקן, ולא למחוק או להחליש בדיקה.\n\n## כללים\n- אחרי 3 סבבים שלא מתקדמים: לעצור, לתאר מה ניסיתי, ולשאול.\n- לדווח בסוף: איזו פקודה הורצה, כמה עברו, כמה נכשלו. לא \"זה אמור לעבוד\".\n- בדיקה שעוברת בלי שנכשלה קודם לא מוכיחה כלום.\n",
  "lines": 22
 },
 {
  "id": "git-workflow",
  "title": "Trabajo ordenado con Git",
  "desc": "Ramas, commits pequeños y mensajes claros, sin borrar el historial por error.",
  "when": "Cuando se pide un commit, subir una rama o una Pull Request",
  "md": "---\nname: git-workflow\ndescription: \"Disciplined Git workflow: branches, small commits, clear messages and safe pushes. TRIGGER on Hebrew: 'תעשה commit', 'תעלה לענף', 'פתח pull request', 'מה השתנה', 'תחזיר גרסה'.\"\n---\n\n# Git מסודר\n\n## מתי להפעיל\nבכל שמירה, העלאה או מיזוג של קוד.\n\n## לפני שמירה\n1. `git status` ו-`git diff`: לקרוא מה באמת השתנה.\n2. לוודא שאין סודות בשינויים (מפתחות, סיסמאות, קובצי env).\n3. להוסיף קבצים ידנית לפי שם, לא `git add .` בעיוור.\n\n## שמירה\n- שמירה אחת = שינוי הגיוני אחד.\n- הודעה קצרה שמתחילה בפועל: \"הוספת טופס יצירת קשר\", \"תיקון חישוב מע\"מ\".\n- בגוף ההודעה: למה, לא רק מה.\n\n## ענפים ו-Pull Request\n- עובדים בענף נפרד לכל משימה. לא ישר על main.\n- לפני פתיחת PR: להריץ בדיקות ולכתוב תיאור: מה השתנה, למה, איך בדקתי.\n\n## אסור בלי אישור מפורש\n`git push --force`, `git reset --hard`, מחיקת ענפים משותפים, שכתוב היסטוריה שכבר עלתה.\nאם צריך לבטל משהו שכבר עלה: `git revert`.\n",
  "lines": 27
 },
 {
  "id": "debug",
  "title": "Depuración metódica",
  "desc": "Reproduce, aísla, prueba una hipótesis a la vez y encuentra la causa real.",
  "when": "Cuando algo no funciona y la razón no está clara",
  "md": "---\nname: debug\ndescription: \"Systematic debugging: reproduce, isolate, test one hypothesis at a time and fix the root cause. TRIGGER on Hebrew: 'לא עובד', 'יש שגיאה', 'תמצא את הבאג', 'למה זה נופל', 'תתקן תקלה'.\"\n---\n\n# איתור תקלות\n\n## מתי להפעיל\nכל תקלה, שגיאה או התנהגות מוזרה.\n\n## שלבים\n1. לשחזר: למצוא צעדים קבועים שגורמים לתקלה. בלי שחזור אין תיקון.\n2. לקרוא את השגיאה המלאה, כולל השורה הראשונה והאחרונה. לא לנחש מהכותרת.\n3. לצמצם: מה השתנה לאחרונה? האם זה קורה גם בקלט הכי קטן?\n4. לכתוב 2-3 השערות, ולדרג לפי סבירות.\n5. לבדוק השערה אחת בכל פעם, עם הדפסה או בדיקה. לשנות דבר אחד בלבד.\n6. כשנמצאה הסיבה: לתקן אותה ולא את הסימפטום.\n7. להוסיף בדיקה שהייתה נכשלת לפני התיקון.\n\n## כללים\n- לא לתקן בכמה מקומות יחד \"ליתר ביטחון\".\n- אם 3 השערות נפלו: לחזור לשלב 1 ולבדוק שהשחזור באמת נכון.\n- לסיים בשורה: הסיבה, התיקון, איך נבדק.\n",
  "lines": 23
 },
 {
  "id": "session-journal",
  "title": "Diario de trabajo al final de la sesión",
  "desc": "Anota lo que se hizo, lo que se decidió y el siguiente paso, para retomar con facilidad.",
  "when": "Al final del día o antes de cerrar una conversación",
  "md": "---\nname: session-journal\ndescription: \"Write a short work journal at the end of a session: what was done, decisions, open items and the next step. TRIGGER on Hebrew: 'סוף סשן', 'תסכם מה עשינו', 'יומן עבודה', 'לפני שסוגרים', 'מה הצעד הבא'.\"\n---\n\n# יומן עבודה\n\n## מתי להפעיל\nבסוף סשן, או כשמבקשים לשמור מצב כדי להמשיך מחר.\n\n## מבנה הקובץ\nשומרים ב-`journal/YYYY-MM-DD.md` (או קובץ יחיד JOURNAL.md, חדש למעלה):\n\n```\n## תאריך\n**מה נעשה:** 3-5 שורות\n**החלטות:** מה הוחלט ולמה\n**נשאר פתוח:** רשימה\n**הצעד הבא:** פעולה אחת ברורה להתחלה\n**קבצים שהשתנו:** רשימה קצרה\n```\n\n## שלבים\n1. להסתכל ב-`git status` ובהיסטוריה של הסשן, ולא לסמוך על הזיכרון.\n2. לכתוב בעברית פשוטה, כך שמי שלא היה בשיחה יבין.\n3. להבדיל בין מה שנבדק ומה שרק נכתב.\n4. לסיים בהצעד הבא, אחד בלבד.\n\n## כללים\n- בלי סודות וסיסמאות ביומן.\n- קצר: עד חצי עמוד.\n",
  "lines": 31
 },
 {
  "id": "work-summary",
  "title": "Resumen de trabajo para alguien no técnico",
  "desc": "Convierte un trabajo de código en un resumen claro: qué cambió, por qué, las pruebas y lo que falta.",
  "when": "Cuando hay que explicar a un responsable, a un cliente o a uno mismo lo que se hizo",
  "md": "---\nname: work-summary\ndescription: \"Summarize technical work for a non-technical reader: what changed, why, how it was verified, what remains. TRIGGER on Hebrew: 'סיכום עבודה', 'תסביר מה עשית', 'דוח ללקוח', 'מה השתנה', 'סיכום קצר'.\"\n---\n\n# סיכום עבודה\n\n## מתי להפעיל\nכשמבקשים סיכום של מה שנעשה, למישהו שלא קורא קוד.\n\n## מבנה (עד חצי עמוד)\n1. **בשורה אחת:** מה השגנו.\n2. **מה השתנה:** 3-5 נקודות בשפה רגילה, בלי שמות קבצים.\n3. **למה:** הבעיה שהייתה, במילים של המשתמש.\n4. **איך נבדק:** מה הורץ ומה ראינו. אם לא נבדק, כותבים \"לא נבדק\" ואת הסיבה.\n5. **מה נשאר / סיכונים:** אם יש.\n6. **מה צריך ממך:** החלטה או פעולה, אם יש. אם אין, לא לכתוב.\n\n## כללים\n- להסביר מונח טכני בכל פעם שהוא חייב להופיע, במשפט אחד.\n- לא להגזים: \"עובד\" רק אם נבדק.\n- לא להוסיף \"שיפורים\" שלא נעשו.\n- לשמור על טון רגוע ומכבד.\n",
  "lines": 23
 },
 {
  "id": "website-launch-checklist",
  "title": "Lista de verificación antes de publicar un sitio",
  "desc": "Repasa todo lo que hay que revisar antes de que un sitio esté en línea.",
  "when": "Antes de publicar un sitio o una página nueva",
  "md": "---\nname: website-launch-checklist\ndescription: \"Pre-launch checklist for a website: content, mobile, speed, links, SEO basics, analytics, security and backup. TRIGGER on Hebrew: 'לפני העלאה', 'מוכן לעלות', 'בדיקה לפני השקה', 'צ'קליסט לאתר'.\"\n---\n\n# בדיקה לפני העלאת אתר\n\n## מתי להפעיל\nלפני שמפרסמים אתר, דף חדש או עדכון גדול.\n\n## בדיקות (לסמן כל אחת: עבר / נכשל / לא רלוונטי)\n**תוכן**\n- אין טקסט לדוגמה (lorem ipsum) ואין שגיאות כתיב בכותרות.\n- פרטי קשר, שעות ומחירים נכונים.\n\n**מכשירים**\n- נראה טוב בטלפון, בטאבלט ובמחשב. אין גלילה אופקית.\n- כפתורים נלחצים באצבע. טקסט קריא בלי זום.\n\n**קישורים וטפסים**\n- כל הקישורים עובדים. דף 404 קיים ומועיל.\n- טפסים נשלחים באמת, וההודעה מגיעה לכתובת הנכונה.\n\n**קידום בסיסי**\n- לכל דף כותרת וכותרת H1 ייחודיות, ותיאור קצר.\n- קובץ robots.txt ומפת אתר קיימים. דפי בדיקה מסומנים noindex.\n\n**מדידה ואבטחה**\n- כלי מדידה נטען (בדיקה בפועל, לא רק בקוד). HTTPS פעיל.\n- אין מפתחות וסיסמאות בקוד שגלוי לציבור.\n\n**גיבוי**\n- יש גרסה קודמת שאפשר לחזור אליה.\n\n## פלט\nטבלה קצרה של הבדיקות, ובסוף \"מוכן / לא מוכן\" עם רשימת מה לתקן לפי עדיפות.\n",
  "lines": 36
 },
 {
  "id": "seo-audit",
  "title": "Revisión SEO de una página",
  "desc": "Revisa títulos, contenido, enlaces y velocidad, y entrega una lista de correcciones por prioridad.",
  "when": "Cuando se pregunta por qué una página no aparece en Google o cómo mejorarla",
  "md": "---\nname: seo-audit\ndescription: \"Audit a page's on-page SEO: title, headings, content, links, images, structured data and speed, with prioritized fixes. TRIGGER on Hebrew: 'בדיקת SEO', 'קידום אורגני', 'למה לא מופיע בגוגל', 'תשפר את הדף לגוגל'.\"\n---\n\n# בדיקת קידום אורגני\n\n## מתי להפעיל\nכשמבקשים לבדוק או לשפר דף לחיפוש בגוגל.\n\n## שלבים\n1. לברר מה הביטוי המרכזי שהדף אמור להתאים לו, ומה הכוונה של מי שמחפש.\n2. לקרוא את הדף (קוד ותצוגה) ולבדוק:\n   - כותרת עד כ-60 תווים שמתחילה בביטוי המרכזי.\n   - כותרת H1 אחת שמכילה אותו.\n   - כותרות משנה H2 ו-H3 שעונות על שאלות אמיתיות.\n   - תיאור מטא קצר ומזמין.\n   - טקסט מספיק ושימושי, שעונה על הכוונה, ולא מילוי.\n   - קישורים פנימיים לדפים קשורים, וטקסט קישור שמסביר לאן.\n   - תמונות עם טקסט חלופי (alt) ושמות קבצים הגיוניים.\n   - שאלות ותשובות, ואם יש, נתונים מובנים (JSON-LD).\n   - מהירות וטעינה בטלפון.\n3. להשוות ל-3 הדפים שמופיעים בראש התוצאות: מה יש להם ואין לדף שלנו.\n\n## פלט\nטבלה: ממצא | למה זה חשוב | תיקון | עדיפות (גבוהה/בינונית/נמוכה).\n\n## כללים\n- לא מבטיחים מקום בגוגל. מדווחים מה נבדק.\n- לא ממלאים מילות מפתח בכוח. כותבים לאדם קודם.\n",
  "lines": 30
 },
 {
  "id": "common-mistakes-tracker",
  "title": "Seguimiento de errores que se repiten",
  "desc": "Guarda cada error corregido como una regla y la relee al comenzar cada trabajo.",
  "when": "Cuando se corrige un error de Claude, o al comenzar un trabajo en un proyecto",
  "md": "---\nname: common-mistakes-tracker\ndescription: \"Keep a MISTAKES.md file: record each corrected mistake as a rule, and read it at the start of work. TRIGGER on Hebrew: 'טעית', 'זה לא מה שביקשתי', 'שוב אותה טעות', 'תזכור את זה', 'תוסיף לכללים'.\"\n---\n\n# מעקב טעויות\n\n## מתי להפעיל\n1. כשהמשתמש מתקן אותי או אומר \"זה לא מה שביקשתי\".\n2. בתחילת עבודה בפרויקט: לקרוא את הקובץ.\n\n## הקובץ\n`MISTAKES.md` בשורש הפרויקט. שורה לכל כלל:\n\n`- [תאריך] כלל: <מה לעשות במקום> | הטעות: <מה קרה> | מקור: \"<המילים של המשתמש>\"`\n\n## שלבים\n1. כשמתקנים אותי: לא להתנצל באריכות. לכתוב שורה בקובץ באותה תגובה.\n2. הכלל כתוב כהוראה חיובית וספציפית (\"לבדוק מצב דפדפן לפני שמסיימים\"), לא \"להיזהר\".\n3. לפני שמוסיפים: לחפש אם כבר יש כלל דומה, ולעדכן אותו במקום ליצור כפילות.\n4. כל כמה שבועות: למזג כללים דומים ולמחוק כללים שכבר לא נכונים.\n\n## כללים\n- לא לנחש מה המשתמש אוהב. רק מה שהוא אמר.\n- בלי מידע אישי רגיש בקובץ.\n",
  "lines": 25
 },
 {
  "id": "project-architecture",
  "title": "Mapa de arquitectura de un proyecto",
  "desc": "Traza carpetas, puntos de entrada y flujo de datos en un archivo fácil de consultar.",
  "when": "Cuando se llega a un proyecto nuevo o después de un gran cambio de estructura",
  "md": "---\nname: project-architecture\ndescription: \"Map a project: folders, entry points, data flow and conventions, saved in ARCHITECTURE.md and kept up to date. TRIGGER on Hebrew: 'תסביר לי את הפרויקט', 'איך זה בנוי', 'מפת פרויקט', 'איפה נמצא', 'ארכיטקטורה'.\"\n---\n\n# ארכיטקטורה של פרויקט\n\n## מתי להפעיל\nבכניסה לפרויקט לא מוכר, בבקשה \"איך זה בנוי\", או אחרי שינוי מבני.\n\n## שלבים\n1. לקרוא את README, קובץ התלויות (package.json / requirements.txt) ואת רשימת התיקיות הראשית.\n2. למצוא נקודת כניסה: מי מתחיל את הריצה? איך מפעילים? איך בונים?\n3. לעקוב אחרי זרימה אחת מההתחלה לסוף (למשל \"משתמש לוחץ שמור\") ולרשום אילו קבצים נוגעים בה.\n4. לזהות מוסכמות: שמות, מבנה תיקיות, איפה נשמרים נתונים וסודות.\n5. לכתוב `ARCHITECTURE.md`:\n   - תמונה בשורה אחת\n   - טבלת תיקיות: תיקייה | מה בה\n   - נקודות כניסה ופקודות חשובות\n   - זרימת נתונים עיקרית\n   - מוסכמות ומלכודות\n   - \"לא לגעת בלי לשאול\": קבצים נגזרים או מיוצרים אוטומטית\n\n## כללים\n- לבדוק בקוד, לא להסיק משמות. לסמן מה לא בטוח.\n- עד שני עמודים. מי שמצטרף צריך להבין תוך 5 דקות.\n- אחרי שינוי מבני: לעדכן את הקובץ באותו סבב.\n",
  "lines": 27
 }
];
