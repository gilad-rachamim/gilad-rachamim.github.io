# -*- coding: utf-8 -*-
"""מייצר את src/pages/kelim/machshevon-leroe-cheshbon/index.html (דף מכירה לרואי חשבון).
הרצה:  python3 tools/gen_machshevon_roe.py && python3 build.py"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src/pages/kelim/machshevon-leroe-cheshbon/index.html"

faq = [
    ("כמה עולה מחשבון לאתר של רואה חשבון?", "מחשבון ממותג אחד עולה 290 ₪ חד-פעמי. ערכה של עד שלושה מחשבונים עם קוד הטמעה לאתר המשרד עולה 590 ₪, וחבילה שכוללת גם כרטיס ביקור דיגיטלי ודף עסק קטן עולה 990 ₪. המחירים ללא מע\"מ, כי הבונה הוא עוסק פטור, ולכל תשלום מקבלים קבלה."),
    ("אילו מחשבונים מתאימים לאתר של משרד רואי חשבון?", "הכי מתאים הוא בדיקת החזר מס, כי מי שרואה שמגיע לו כסף רוצה מי שיגיש בשבילו. אחריו מחשבון המקדמות לעצמאים, מחשבון ברוטו-נטו ללקוחות שכירים, מועדי הדיווח לשנה הקרובה ורשימת המסמכים לדוח השנתי."),
    ("מה קורה כשגולש מחשב ולוחץ על הכפתור?", "נפתחת לו הודעת וואטסאפ מוכנה אל מספר המשרד, עם הנתונים שהזין והתוצאה שקיבל. הוא שולח אותה בעצמו מהטלפון שלו. אצלנו לא עובר שום מידע, ואין מסד נתונים של לידים."),
    ("איך מטמיעים את המחשבון באתר וורדפרס או וויקס?", "מקבלים שורת קוד אחת. בוורדפרס מדביקים אותה בבלוק HTML מותאם, בוויקס בהטמעת קוד, ובכל אתר אחר בכל מקום שמקבל HTML. גובה החלון מתאים את עצמו וגם בטלפון הכול נראה טוב."),
    ("האם המחשבון נחשב ייעוץ מס?", "לא. בתחתית כל מחשבון מופיעה הבהרה שהחישוב הוא הערכה כללית ואינו ייעוץ, ואפשר לנסח אותה מחדש בהתאם לדרישות המשרד ולכללי המקצוע."),
    ("מי מעדכן את השיעורים כל שנה?", "השיעורים, המדרגות והתקרות מתעדכנים בכל ינואר. השנה הראשונה כלולה במחיר, ומהשנה השנייה התחזוקה עולה 190 ₪ לשנה. בלי תחזוקה המחשבון ממשיך לעבוד, ואף אחד לא מכבה אותו, אבל הוא לא מקבל את עדכון השיעורים."),
    ("תוך כמה זמן מקבלים מחשבון מוכן?", "תוך 48 שעות מהרגע ששלחתם לוגו ופרטים. את ההצצה אפשר לראות כבר עכשיו, בדף הזה, בלי להשאיר פרטים."),
    ("האם שליחת הטופס מחייבת אותי בתשלום?", "לא. הטופס רק מכין הודעת וואטסאפ אל גילעד רחמים עם הבחירות שלכם. משם מדברים, רואים הצצה בצבעי המשרד, ורק אם מתאים משלמים."),
]
ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}, ensure_ascii=False)
meta = {
    "site": "kelim", "nav": "rotzim", "tool": "kelim_machshevon_leroe_cheshbon",
    "title": "מחשבון לאתר רואה חשבון: בלוגו המשרד, עם לידים לוואטסאפ | הכלים של גילעד רחמים",
    "description": "מחשבון לאתר רואה חשבון בלוגו ובצבעי המשרד: בדיקת החזר מס, מקדמות וברוטו-נטו, עם כפתור שמביא לידים לוואטסאפ. מחיר גלוי מ-290 ₪, הצצה חיה וטופס הזמנה.",
    "og_title": "מחשבון לאתר רואה חשבון, בלוגו המשרד", "priority": "0.8",
    "crumbs": [["בניית מחשבון לאתר", "/kelim/bniyat-machshevon/"], ["מחשבון לאתר רואה חשבון", None]],
    "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/brand.css"><script type="application/ld+json">' + ld + '</script>',
    "foot": '<script src="/assets/brand-preview.js" defer></script><script src="/assets/brand-order.js" defer></script>',
}
faqhtml = "\n".join('<details class="faq"><summary>%s</summary><p>%s</p></details>' % (q, a) for q, a in faq)

body = """
<header class="k-hero">
  <h1>מחשבון לאתר רואה חשבון: בלוגו ובצבעים של המשרד</h1>
  <p class="sub">הלקוחות שלכם מחפשים באינטרנט כמה החזר מס מגיע להם, כמה יהיו המקדמות וכמה יישאר להם נטו. כשהמחשבון יושב באתר שלכם, בלוגו שלכם, והתוצאה מגיעה אליכם בוואטסאפ, כל חישוב הופך לפנייה עם הקשר. מחיר גלוי, מוכן תוך 48 שעות, וההצצה כאן למטה.</p>
  <p><a class="bp-cta" href="#hatzatza">תראו איך זה ייראה במשרד שלכם</a> <a class="bp-cta" href="#hazmana">להזמנה</a></p>
</header>

<section class="k-sec" id="hatzatza" aria-labelledby="h-hz">
  <h2 id="h-hz">הצצה חיה: מחשבון המקדמות בצבעי המשרד שלכם</h2>
  <p>כתבו את שם המשרד, בחרו צבע או העלו לוגו, ותראו מיד את המחשבון האמיתי משתנה. הלוגו נשאר בדפדפן שלכם ולא עולה לשום שרת. ההצצה בלי התחייבות ובלי הרשמה.</p>
  <div class="bp-box" data-bp>
    <div class="bp-form">
      <div><label for="bp-name">שם המשרד</label><input id="bp-name" type="text" data-bp-name maxlength="50" placeholder="למשל: כהן ושות', רואי חשבון"></div>
      <div><label for="bp-logo">לוגו (לא חובה)</label><input id="bp-logo" type="file" accept="image/*" data-bp-logo></div>
      <div><label for="bp-color">צבע ראשי</label><input id="bp-color" type="color" value="#156556" data-bp-color></div>
      <div><label for="bp-phone">טלפון שיופיע למעלה</label><input id="bp-phone" type="tel" data-bp-phone maxlength="20" placeholder="050-0000000"></div>
    </div>
    <div class="bp-frame"><iframe src="/kelim/b/demo-roeh-cheshbon/mikdamot/?preview=1&amp;embed=1" title="הצצה למחשבון ממותג למשרד רואי חשבון" loading="lazy"></iframe></div>
  </div>
</section>

<section class="k-sec seo-txt" aria-labelledby="h-why">
  <h2 id="h-why">למה מחשבון באתר משרד רואי חשבון מביא לקוחות</h2>
  <p>מי שמזין הכנסה, שנות עבודה או נקודות זיכוי כבר החליט שהנושא חשוב לו. אצל רואה חשבון זה בדיוק הרגע שבו הלקוח הפוטנציאלי עוד מתלבט, ואם התוצאה מופיעה אצל מישהו אחר הוא ילך לשם. מחשבון שיושב באתר שלכם שומר אותו אצלכם, ובסוף החישוב מציע את הצעד הבא: "רוצים שנגיש בשבילכם?".</p>
  <h3>פנייה עם הקשר, לא "שלום, אני מתעניין"</h3>
  <p>הכפתור שמתחת לתוצאה פותח הודעת וואטסאפ מוכנה אל המשרד, ובתוכה הנתונים שהוזנו והתוצאה שהתקבלה. כשאתם פותחים את ההודעה אתם כבר יודעים אם מדובר בשכיר שמגיע לו החזר של כמה אלפי שקלים או בעצמאי שצריך לסדר מקדמות, ויכולים לענות בשורה אחת מדויקת.</p>
  <h3>למה לא לבנות מחשבון מאפס</h3>
  <p>מחשבון מס שנכון מבחינה מקצועית דורש שיעורים ומדרגות מעודכנים, בדיקות והבהרות זהירות. הכלים באתר הזה כבר נבדקו ועובדים, והם פתוחים לכולם. אנחנו לא בונים מחדש, אנחנו מלבישים עליהם את המשרד שלכם, ולכן זה מהיר וזול בהרבה מפיתוח בהזמנה.</p>
</section>

<section class="k-sec seo-txt" aria-labelledby="h-tools">
  <h2 id="h-tools">אילו כלים מתאימים למשרד רואי חשבון</h2>
  <p>אלה הכלים שכבר חיים באתר ואפשר למתג אותם למשרד שלכם. בטופס ההזמנה למטה מסמנים את מה שרלוונטי.</p>
  <h3>בדיקת החזר מס</h3>
  <p><a href="/kesef/hechzer/">בדיקת החזר מס</a> היא הכלי החזק ביותר לפנייה. מי שרואה שמגיע לו כסף לוחץ על הכפתור והופך ללקוח של הגשת דוח.</p>
  <h3>מקדמות ומועדי דיווח לעצמאים</h3>
  <p><a href="/kelim/cheshbon/mikdamot/">מחשבון המקדמות</a> עונה על השאלה שעצמאים שואלים כל חודש, ומוביל לשיחה על ליווי שוטף. יחד איתו אפשר להציג את <a href="/kelim/cheshbon/moadim/">מועדי הדיווח</a>.</p>
  <h3>ברוטו-נטו ותלוש שכר</h3>
  <p><a href="/kesef/bruto-neto/">מחשבון ברוטו-נטו</a> ו<a href="/kesef/tlush/">בדיקת תלוש השכר</a> פונים ללקוחות שכירים, ומתאימים למשרדים שמטפלים גם בהחזרי מס ובתיאומי מס.</p>
  <h3>רשימת מסמכים לדוח השנתי</h3>
  <p><a href="/kelim/cheshbon/tik/">רשימת המסמכים לדוח השנתי</a> חוסכת לכם את השיחה החוזרת "מה להביא". הלקוח מסמן, ושולח לכם את מה שחסר.</p>
</section>

<section class="k-sec seo-txt" id="hazmana" aria-labelledby="h-order">
  <h2 id="h-order">טופס הזמנה: בוחרים כלים וחבילה ושולחים בוואטסאפ</h2>
  <p>ממלאים כמה פרטים, והטופס מכין הודעת וואטסאפ אל גילעד רחמים. לא משלמים כאן ולא מקבלים חיוב. אחרי ההודעה תקבלו הצצה בצבעי המשרד, ורק אם מתאים נתקדם לתשלום.</p>
  <form class="bp-form bp-order" data-order onsubmit="return false">
    <fieldset class="bp-fs"><legend>אילו כלים תרצו?</legend>
      <label class="bp-ck"><input type="checkbox" name="tool" value="בדיקת החזר מס" checked> בדיקת החזר מס</label>
      <label class="bp-ck"><input type="checkbox" name="tool" value="מחשבון מקדמות"> מחשבון מקדמות</label>
      <label class="bp-ck"><input type="checkbox" name="tool" value="ברוטו-נטו"> ברוטו-נטו</label>
      <label class="bp-ck"><input type="checkbox" name="tool" value="מועדי דיווח"> מועדי דיווח</label>
      <label class="bp-ck"><input type="checkbox" name="tool" value="רשימת מסמכים לדוח שנתי"> רשימת מסמכים לדוח שנתי</label>
      <label class="bp-ck"><input type="checkbox" name="tool" value="בדיקת תלוש שכר"> בדיקת תלוש שכר</label>
    </fieldset>
    <div><label for="o-plan">חבילה</label>
      <select id="o-plan" data-o-plan>
        <option value="290">כלי ממותג אחד – 290 ₪</option>
        <option value="590" selected>ערכת כלים לאתר, עד 3 כלים עם קוד הטמעה – 590 ₪</option>
        <option value="990">עסק דיגיטלי, ערכה וכרטיס ביקור ודף עסק – 990 ₪</option>
      </select></div>
    <div><label for="o-name">שם המשרד</label><input id="o-name" type="text" data-o-name maxlength="60" placeholder="למשל: כהן ושות', רואי חשבון"></div>
    <div><label for="o-phone">מספר הוואטסאפ שאליו יגיעו הפניות</label><input id="o-phone" type="tel" data-o-phone maxlength="20" placeholder="050-0000000"></div>
    <div><label for="o-site">איפה יושב האתר שלכם</label>
      <select id="o-site" data-o-site><option value="וורדפרס">וורדפרס</option><option value="וויקס">וויקס</option><option value="אתר אחר">אתר אחר</option><option value="אין לי אתר, רק קישור">אין לי אתר, רק קישור</option></select></div>
    <div><label for="o-color">צבע המשרד (אם יש)</label><input id="o-color" type="color" value="#1d4e89" data-o-color></div>
    <p class="bp-sum" data-o-sum aria-live="polite"></p>
    <p><a class="bp-cta" data-o-go href="https://wa.me/972584049049" target="_blank" rel="noopener">שליחה לגילעד רחמים בוואטסאפ</a></p>
    <p><small>את הלוגו שולחים כקובץ בשיחה עצמה. לא נשמר כאן שום פרט.</small></p>
  </form>
</section>

<section class="k-sec seo-txt" aria-labelledby="h-how">
  <h2 id="h-how">איך זה עובד: שלושה צעדים</h2>
  <p>ראשית, ממלאים את הטופס ושולחים בוואטסאפ. שנית, תוך 48 שעות מקבלים קישור משלכם בכתובת hakelim.com, קוד QR ותמונה לשיתוף, וגם קוד הטמעה אם בחרתם ערכה. שלישית, מדביקים את הקישור או הקוד באתר, בכרטיס הביקור, בסטטוס או בחתימת המייל. סבב תיקונים כלול.</p>
  <h3>הטמעה בוורדפרס, בוויקס ובכל אתר</h3>
  <p>מקבלים שורת קוד אחת. בוורדפרס מדביקים אותה בבלוק HTML מותאם, בוויקס בהטמעת קוד, ובשאר האתרים בכל מקום שמקבל HTML. מעוניינים בהטמעה בלי מיתוג? יש <a href="/kelim/hatmaat-machshevon/">דף הטמעה נפרד עם קוד פתוח</a> ושורת קרדיט קטנה.</p>
</section>

<section class="k-sec seo-txt" aria-labelledby="h-price">
  <h2 id="h-price">החבילות והמחירים</h2>
  <table class="bp-tbl">
<thead><tr><th>חבילה</th><th>מחיר</th><th>מה מקבלים</th></tr></thead>
<tbody>
<tr><td>כלי ממותג</td><td>290 ₪ חד-פעמי<br><a href="https://payhip.com/b/M5xC6" rel="noopener">לתשלום מאובטח</a></td><td>מחשבון אחד בלוגו ובצבעי המשרד, כפתור "שלחו לי את התוצאה בוואטסאפ" שמגיע אליכם, קישור וקוד QR. סבב תיקונים אחד.</td></tr>
<tr><td>ערכת כלים לאתר</td><td>590 ₪ חד-פעמי<br><a href="https://payhip.com/b/8utXB" rel="noopener">לתשלום מאובטח</a></td><td>עד שלושה מחשבונים ממותגים, קוד הטמעה לאתר, דף אחד שמרכז אותם ודוח חודשי קצר על כמה השתמשו. שני סבבי תיקונים.</td></tr>
<tr><td>עסק דיגיטלי</td><td>990 ₪ חד-פעמי<br><a href="https://payhip.com/b/bPiCF" rel="noopener">לתשלום מאובטח</a></td><td>ערכת הכלים, ועוד כרטיס ביקור דיגיטלי ודף עסק קטן שמחבר את הכול. בלי אתר מלא.</td></tr>
<tr><td>תחזוקה שנתית</td><td>190 ₪ לשנה<br><a href="https://payhip.com/b/1Mw5T" rel="noopener">לתשלום מאובטח</a></td><td>מהשנה השנייה: עדכון השיעורים כל ינואר, שינוי פרטים, אחסון והדוח החודשי.</td></tr>
</tbody></table>
  <p><strong>איך משלמים:</strong> בכרטיס אשראי או בפייפאל דרך הקישור "לתשלום מאובטח" בטבלה, או בביט למספר 058-404-9049 (אחרי שכתבתם לי בוואטסאפ), או בפייפאל ישירות: <a href="https://paypal.me/giladrachamim" rel="noopener">paypal.me/giladrachamim</a>. על כל תשלום שולח קבלה.</p>
  <p>כלי נוסף לחבילה קיימת: 150 ₪. המחירים ללא מע"מ כי הבונה הוא עוסק פטור, ולכל תשלום מקבלים קבלה. החבילות זהות לכל סוגי העסקים, ופרטים נוספים בדף <a href="/kelim/bniyat-machshevon/">בניית מחשבון לאתר</a>.</p>
</section>

<section class="k-sec seo-txt" aria-labelledby="h-disc">
  <h2 id="h-disc">הבהרות מקצועיות</h2>
  <p>בתחתית כל מחשבון מס מופיעה שורת הבהרה שהחישוב הוא הערכה כללית ואינו ייעוץ מקצועי. אפשר לנסח אותה מחדש כך שתתאים לדרישות המשרד ולכללי האתיקה של המקצוע. השיעורים והמדרגות מתעדכנים כל ינואר, ובשנה הראשונה העדכון כלול.</p>
  <h2 id="h-priv">פרטיות: מה קורה עם הפרטים של הגולשים</h2>
  <p>אין אצלנו מסד נתונים של לידים. הגולש שולח את ההודעה בעצמו מהטלפון שלו אל הוואטסאפ של המשרד, ואנחנו לא רואים אותה ולא שומרים אותה. הכלי לא מבקש הרשמה ולא מציג פרסומות, ולכן גם לא מעמיס על הלקוחות שלכם.</p>
  <h2 id="h-who">מי בונה את זה</h2>
  <p>גילעד רחמים, שמפעיל את מיזם הכלים בעברית. המיזם הוא מיזם חסד, בלי כוונת רווח, והשירות הזה מכסה את העלויות כדי שהכלים לכולם ימשיכו להיות פתוחים. חסר לכם כלי שאין עדיין? אפשר <a href="/kelim/bakasha/">לבקש אותו כאן</a>.</p>
</section>

<section class="k-sec seo-faq" aria-labelledby="h-faq">
  <h2 id="h-faq">שאלות ותשובות</h2>
""" + faqhtml + """
</section>

<section class="k-sec" aria-labelledby="h-go">
  <h2 id="h-go">רוצים להתחיל?</h2>
  <p>מלאו את הטופס למעלה, ותוך יום-יומיים תראו את המחשבון בצבעי המשרד שלכם.</p>
  <p><a class="bp-cta" href="#hazmana">חזרה לטופס ההזמנה</a></p>
</section>
"""
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("<!--meta " + json.dumps(meta, ensure_ascii=False, indent=1) + " -->\n" + body, encoding="utf-8")
print("OK", OUT)
