// יוצר את דפי "כניסת שבת וצאת שבת": src/pages/kodesh/shabat/index.html ודף לכל עיר (src/pages/kodesh/shabat/<עיר>/index.html).
// הזמנים שבתוך הדף (לגוגל ולמי שאין לו JavaScript) מחושבים כאן מאותו קוד שרץ בדפדפן: assets/kodesh-shabat.js + hebcal.
// בדפדפן הדף מחשב מחדש בכל כניסה, כך שהוא תמיד מעודכן גם בלי להריץ את הסקריפט הזה.
// רשימת הערים והדקות: CITIES ב-assets/kodesh-shabat.js. הטקסטים כתובים כאן.
// הרצה (פעם בכמה חודשים, כדי לרענן את הלוח שבתוך הדף):  node tools/shabat_pages.js   ואז  python build.py
// מילות החיפוש: ~/.claude/state/kelim-seo/keyword-research-2026-11-12.md (צאת שבת, מתי יוצאת שבת, זמני כניסת שבת).
'use strict';
process.env.TZ = 'Asia/Jerusalem';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/kodesh-shabat.js'));
const LOCAL = require('./shabat_local.js');  // עובדות מקומיות לכל עיר
const C = S.core(H), CITIES = S.CITIES, HOME = S.HOME;
const OUT = path.join(ROOT, 'src/pages/kodesh/shabat');
const NOW = new Date(), WEEKS = 26;
const TOOL_NAME = 'כניסת שבת וצאת שבת';
const CANDLE_RULE = 'בירושלים 40 דקות, בחיפה ובבית שמש 30 דקות, ובשאר המקומות 20 דקות';

function faqLd(qa) {
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) + '</script>';
}
function faqHtml(qa) {
  return '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">שאלות ותשובות</h2>\n' +
    qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
}
function options(slug) { return CITIES.map(c => `<option value="${c[0]}"${c[0] === slug ? ' selected' : ''}>${c[1]}</option>`).join(''); }
function chips(cur) {
  return '<nav class="sb-chips" aria-label="זמני השבת בערים נוספות">' + CITIES.map(c => `<a href="${HOME}${c[0]}/"${c[0] === cur ? ' aria-current="page"' : ''}>${c[1]}</a>`).join('') + '</nav>';
}
function tool(city) {
  const main = !city, c = city || CITIES[0];
  const fri = C.firstFriday(NOW, c[3], c[4]), list = C.weeks(c[3], c[4], fri, c[5], WEEKS);
  return `<div class="tool" id="sb" data-city="${main ? '' : c[0]}">
  <form class="k-form" id="sb-form" novalidate>
    <div class="field"><label for="sb-place">${main ? 'איפה?' : 'עיר'}</label><select id="sb-place">${options(c[0])}</select></div>
${main ? '    <div class="field"><div class="sb-loc"><button class="btn btn-line btn-sm" type="button" id="sb-gps">📍 לפי המיקום שלי</button><span class="sb-st" id="sb-st" role="status"></span></div></div>\n'
    : `    <div class="field"><span class="label">המקום המדויק שלכם ${c[2]}</span><div class="sb-loc"><button class="btn btn-line btn-sm" type="button" id="sb-gps">📍 לפי המיקום המדויק שלי</button><button class="btn btn-line btn-sm" type="button" id="sb-center" hidden>חזרה למרכז העיר</button><span class="sb-st" id="sb-st" role="status"></span></div></div>\n`}    <div class="field"><label for="sb-candle">הדלקת נרות</label><select id="sb-candle"><option value="auto">לפי המקום (20, 30 או 40 דק׳)</option><option value="18">18 דקות לפני השקיעה</option><option value="20">20 דקות</option><option value="30">30 דקות</option><option value="40">40 דקות</option></select></div>
  </form>
  <div class="res" id="sb-res">${C.heroHtml(list[0], c[1], null)}</div>
  <p class="sb-diff" id="sb-diff" hidden></p>
  <p class="vh" id="sb-live" role="status"></p>
  <div class="share-row">
    <a class="btn btn-gold btn-sm" href="#" id="sb-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח את זמני השבת</a>
    <button class="btn btn-line btn-sm" type="button" id="sb-copy">להעתיק</button>
  </div>
  <p class="disclaimer">כניסת שבת: זמן הדלקת הנרות, ${CANDLE_RULE} לפני השקיעה (אפשר לשנות). צאת שבת: צאת הכוכבים לפי 8.5° (כמו ברוב הלוחות בארץ), ולידו לפי רבנו תם: 72 דקות אחרי השקיעה. החישוב לפי גובה פני הים ושקיעה מישורית. לזמנים להלכה במקום מסוים – שואלים את הרב.</p>
${main ? '  <p class="disclaimer">המיקום נשאר בטלפון ולא נשלח לשום מקום. הוא נשמר לפעם הבאה.</p>\n' : `  <p class="disclaimer">הזמנים למעלה הם של מרכז ${c[1]}. בכל שכונה השקיעה שונה בכמה שניות, ולפעמים זה מזיז את הדקה: "לפי המיקום המדויק שלי" מחשב לפי המקום שבו אתם. המיקום נשאר בטלפון ולא נשלח לשום מקום. <a class="gold" href="${HOME}">עיר אחרת ←</a></p>\n`}</div>

<section class="k-sec" aria-labelledby="sb-weeks-h">
  <h2 id="sb-weeks-h">${main ? 'זמני כניסת שבת וצאת שבת לשבתות הבאות' : 'זמני השבת ' + c[2] + ' לשבתות הבאות'}</h2>
  <div id="sb-weeks">${C.weeksHtml(list)}</div>
  <button class="btn btn-line btn-sm sb-more" type="button" id="sb-more">עוד שבתות</button>
</section>
`;
}
function stats(c) {  // טווח הזמנים בעיר במהלך השנה הקרובה (לטקסט של דף העיר)
  const list = C.weeks(c[3], c[4], C.firstFriday(NOW, c[3], c[4]), c[5], 52);
  const hm = d => C.t(d), srt = a => a.slice().sort();
  const cs = srt(list.map(w => hm(w.candle))), hs = srt(list.map(w => hm(w.havdala)));
  return { c0: cs[0], c1: cs[cs.length - 1], h0: hs[0], h1: hs[hs.length - 1] };
}
function write(dir, meta, body) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}
const HEAD = '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-shabat.css">';
const FOOT = '<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script><script src="/assets/kodesh-shabat.js" defer></script>';
// לוח הזמנים לערב שבת, רק בדף הראשי
const LUZ_JS = '<script src="/assets/hk-result.js" defer></script><script src="/assets/shabat-luz.js" defer></script>';
const LUZ = `<section class="k-sec" aria-labelledby="sl-h">
  <h2 id="sl-h">לוח זמנים לערב שבת: מתי להתחיל כל דבר</h2>
  <p class="lead2">כתבו כמה זמן לוקחים הבישול, המקלחות והפלטה, ותקבלו מתי להתחיל כל דבר, בספירה לאחור מהדלקת הנרות. למטה לוח לדוגמה, ואפשר לשנות בו הכול. נשמר לבד בטלפון.</p>
  <div id="sl" hidden>
    <p class="sl-left" id="sl-left"></p>
    <p class="sl-sub" id="sl-sub"></p>
    <ol class="sl-list" id="sl-list"></ol>
    <details class="sl-ed" id="sl-ed">
      <summary>לשנות את המשימות ואת הזמנים</summary>
      <p class="sl-sub">המשימות נעשות לפי הסדר. אם שני דברים נעשים במקביל, מסמנים "יחד עם השורה הבאה", ושניהם מסתיימים באותה שעה.</p>
      <ol class="sl-rows" id="sl-rows"></ol>
      <div class="sl-margin"><label for="sl-margin">לסיים כמה דקות לפני ההדלקה</label><input type="number" id="sl-margin" min="0" max="1440" step="5" inputmode="numeric"></div>
      <div class="sl-acts"><button class="btn btn-line btn-sm" type="button" id="sl-add">להוסיף משימה</button><button class="btn btn-line btn-sm" type="button" id="sl-reset">לחזור ללוח לדוגמה</button></div>
    </details>
    <div class="sl-share"><a class="btn btn-gold btn-sm" href="#" id="sl-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח למשפחה בווטסאפ</a></div>
    <div id="sl-bar"></div>
  </div>
</section>
`;
const SHARE = '<div class="share-row"><a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="מתי נכנסת השבת ומתי יוצאת שבת, לפי עיר. מתעדכן לבד כל שבוע, בחינם:" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> לשלוח את הדף לחבר</a></div>';

// ---------- הדף הראשי ----------
(function () {
  const qa = [
    ['מתי יוצאת שבת השבוע?', 'בראש הדף מופיע זמן צאת השבת לשבת הקרובה, לפי העיר שבחרתם. הזמן הוא צאת הכוכבים, כשהשמש 8.5 מעלות מתחת לאופק.'],
    ['מתי יוצאת שבת לפי רבנו תם?', 'לפי רבנו תם השבת יוצאת 72 דקות אחרי השקיעה, כמו בלוחות הנפוצים בארץ. הזמן מופיע בראש הדף מתחת לצאת השבת הרגיל, ובטבלאות בעמודה ״ר״ת״.'],
    ['מתי כניסת שבת השבוע?', 'זמן כניסת השבת הוא זמן הדלקת הנרות ביום שישי. הוא מופיע בראש הדף, לפי העיר, ומתעדכן לבד בכל שבוע.'],
    ['כמה דקות לפני השקיעה מדליקים נרות שבת?', 'המנהג שונה ממקום למקום. בדף הזה: ' + CANDLE_RULE + '. אפשר לבחור גם 18, 20, 30 או 40 דקות. מי שלא בטוח מה המנהג במקום שלו, שואל את הרב.'],
    ['היישוב שלי לא ברשימה. מה עושים?', 'לוחצים ״לפי המיקום שלי״, והזמנים מחושבים לפי המקום שבו אתם נמצאים. המיקום נשאר בטלפון ולא נשלח לשום מקום.'],
    ['אפשר לסמוך על הזמנים להלכה?', 'הזמנים מחושבים לפי גובה פני הים, ויש הבדלים קטנים בין הלוחות. לזמנים להלכה במקום מסוים שואלים את הרב.'],
    ["כמה זמן אחרי השקיעה יוצאת שבת?", "לפי רוב הלוחות בארץ, בערך 30 עד 40 דקות, כשהשמש 8.5 מעלות מתחת לאופק. לפי רבנו תם 72 דקות."],
    ["למה בירושלים מדליקים נרות 40 דקות לפני השקיעה?", "זה מנהג ותיק של ירושלים, כדי להוסיף מן החול על הקודש. בחיפה נוהגים 30 דקות וברוב הערים 20 דקות."],
    ["מתי נכנסת שבת בחורף ומתי בקיץ?", "בחורף השבת נכנסת בארץ סביב 16:00 עד 16:30, ובקיץ סביב 19:00 עד 19:15. הדף מראה את הזמן המדויק לשבת הקרובה."],
    ["איך יודעים זמני שבת ביישוב שלא ברשימה?", "לוחצים \"המיקום שלי\", והזמנים מחושבים לפי המקום המדויק של הטלפון."],
    ['איך יודעים מתי להתחיל להתארגן לשבת?', 'בלוח הזמנים לערב שבת שבדף כותבים כמה דקות לוקח כל דבר, כמו בישול, מקלחות ופלטה. הלוח סופר לאחור משעת הדלקת הנרות בעיר שבחרתם, מראה מתי להתחיל כל משימה, ואפשר לשלוח אותו למשפחה.'],
    ['זה בחינם?', 'כן. בחינם, בלי הרשמה ובלי פרסומות.']
  ];
  const fri = C.firstFriday(NOW, CITIES[0][3], CITIES[0][4]);
  const meta = {
    site: 'kodesh', tool: 'shabat', no_hub: true,
    title: 'צאת שבת וכניסת שבת השבוע: זמני השבת לפי עיר | כלי קודש',
    description: 'מתי יוצאת שבת ומתי נכנסת השבת השבוע? זמני צאת שבת וכניסת שבת (הדלקת נרות) וצאת שבת בירושלים, בתל אביב, בחיפה, בבאר שבע ובעוד ' + (CITIES.length - 4) + ' ערים, או לפי המיקום שלכם. עם פרשת השבוע ולוח לשבתות הבאות.',
    og_title: 'מתי נכנסת השבת ומתי יוצאת? לפי העיר שלכם',
    priority: '0.8',
    crumbs: [[TOOL_NAME, null]],
    alt: { he: '/kodesh/shabat/', en: '/kodesh/shabat/en/', ru: '/kodesh/shabat/ru/' },
    head: '<link rel="stylesheet" href="/assets/lang-switch.css">' + HEAD + faqLd(qa), foot: FOOT + LUZ_JS
  };
  const body = `<header class="k-hero">
  <h1>צאת שבת וכניסת שבת השבוע</h1>
  <p class="sub">מתי נכנסת השבת ומתי יוצאת שבת השבוע, לפי העיר שלכם. מתעדכן לבד בכל שבוע.</p>
</header>
<nav class="gr-lang no-print" aria-label="Language / שפה / Язык"><a href="/kodesh/shabat/" lang="he" hreflang="he" aria-current="page">עברית</a><a href="/kodesh/shabat/en/" lang="en" hreflang="en">English</a><a href="/kodesh/shabat/ru/" lang="ru" hreflang="ru">Русский</a></nav>
${tool(null).replace('<section class="k-sec" aria-labelledby="sb-weeks-h">', LUZ + '$&')}
<section class="k-sec" aria-labelledby="sb-cities-h">
  <h2 id="sb-cities-h">זמני השבת בכל הערים</h2>
  <p class="lead2">לוחצים על שם העיר ומקבלים את הדף שלה, עם השבתות הבאות.</p>
  <div id="sb-cities">${C.citiesHtml(fri)}</div>
  ${SHARE}
</section>
<section class="k-sec" aria-labelledby="sb-zm-h">
  <h2 id="sb-zm-h">שעת השקיעה וזמני היום בכל עיר</h2>
  <p class="lead2">ביום שישי בודקים גם את השקיעה עצמה, ובשאר השבוע את הנץ, קריאת שמע ומנחה. לכל עיר יש לוח משלה:</p>
  <nav class="sb-chips" aria-label="זמני היום לפי עיר">${CITIES.map(c => `<a href="/kodesh/zmanim/${c[0]}/">זמני היום ב${c[1]}</a>`).join('')}</nav>
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">מתי נכנסת השבת ומתי יוצאת שבת השבוע</h2>
  <p>הדף מראה את זמני השבת הקרובה: מתי כניסת שבת, כלומר זמן הדלקת הנרות ביום שישי, ומתי צאת שבת במוצאי שבת. בוחרים עיר מהרשימה, או לוחצים "לפי המיקום שלי", והזמנים מתעדכנים מיד. מתחת מופיעים זמני כניסת שבת ויציאת שבת לשבתות הבאות, עם פרשת השבוע, וטבלה של כל הערים.</p>
  <h3>איך מחושבים הזמנים</h3>
  <p>כניסת שבת היא זמן הדלקת הנרות, כמה דקות לפני השקיעה: ${CANDLE_RULE}. מי שנוהג אחרת בוחר בעצמו 18, 20, 30 או 40 דקות. צאת שבת הוא צאת הכוכבים, כשהשמש 8.5 מעלות מתחת לאופק, כמו ברוב הלוחות בארץ. מי שנוהג כרבנו תם מוצא לידו גם את צאת השבת לפי רבנו תם: 72 דקות אחרי השקיעה, כמו בלוחות הנפוצים. השקיעה מחושבת לפי גובה פני הים (שקיעה מישורית). זמן הדלקת הנרות מעוגל לדקה למטה, וזמן צאת השבת לדקה למעלה. זה אותו חישוב שבכלי <a href="/kodesh/zmanim/">זמני היום</a>, שיש בו גם דף לכל עיר.</p>
  <h3>למה הזמנים שונים מעיר לעיר</h3>
  <p>השמש שוקעת קצת מוקדם יותר במזרח הארץ וקצת מאוחר יותר במערב, ואורך היום שונה בין הצפון לדרום. לכן בין אילת, ירושלים, תל אביב וקריית שמונה יש הבדל של כמה דקות. גם המנהג כמה דקות לפני השקיעה מדליקים נרות שונה ממקום למקום.</p>
  <h3>עוד כלים לשבת</h3>
  <p>רוצים את כל זמני היום, כמו הנץ החמה, סוף זמן קריאת שמע ושקיעה? הם בכלי <a href="/kodesh/zmanim/">זמני היום לפי המיקום</a>, לפי GPS. לבית הכנסת יש <a href="/kodesh/luach/">לוח שבועי להדפסה</a> ו<a href="/kodesh/luach-shana/">לוח שנה עם זמני שבת לפי עיר</a>. ולמי שמארח: <a href="/bait/shabat/">תפריט לשבת ומתכנן אורחים</a>.</p>
  <h2>צאת שבת: איך מחשבים את הזמן</h2>
  <p>צאת השבת בדף מחושבת לכל עיר לפי הזמן שבו השמש יורדת 8.5 מעלות מתחת לאופק. זה הזמן שמופיע ברוב לוחות השנה בארץ, והוא יוצא בדרך כלל 30 עד 40 דקות אחרי השקיעה, לפי עונת השנה. בחורף השבת יוצאת מוקדם, בסביבות 17:00, ובקיץ אחרי 20:00. מי שנוהג כרבנו תם יראה בדף גם את הזמן של 72 דקות אחרי השקיעה.</p>
  <h3>מתי נכנסת שבת: למה כל עיר שונה</h3>
  <p>כניסת השבת היא זמן הדלקת הנרות, וזה מנהג ולא חישוב אחד. בירושלים נוהגים להדליק 40 דקות לפני השקיעה, בחיפה 30 דקות, וברוב הערים האחרות 20 דקות. לכן ההפרש בין ירושלים לתל אביב בכניסת השבת גדול יותר מההפרש בשקיעה. גם השקיעה עצמה שונה: בעיר שנמצאת מזרחה יותר, כמו טבריה, השמש שוקעת מוקדם יותר מאשר בעיר על חוף הים. מי שגר ביישוב קטן יכול ללחוץ "המיקום שלי" ולקבל זמנים מדויקים למקום שלו.</p>
  <h3>דף נפרד לכל עיר, מתעדכן כל שבוע</h3>
  <p>לכל אחת מ-${CITIES.length} הערים יש דף משלה עם זמני השבת הקרובה, פרשת השבוע ולוח לשבתות הבאות. הדפים מתעדכנים לבד בכל שבוע, כך שאפשר לשמור את הקישור ולחזור אליו. בין הערים: ירושלים, תל אביב, חיפה, באר שבע, בני ברק, פתח תקווה, אשדוד, נתניה, ראשון לציון, בית שמש, מודיעין, צפת, טבריה, חברון, אילת ועוד.</p>
  <h3>שבת בחו"ל ובדרכים</h3>
  <p>בחופשה או בנסיעה לחו"ל הזמנים משתנים מאוד. בצפון אירופה בקיץ השבת יכולה להיכנס אחרי 21:00. הכפתור "המיקום שלי" מחשב את הזמנים לכל מקום בעולם לפי הטלפון. כדאי לבדוק לפני יום שישי, כשיש עדיין קליטה.</p>
  <p>פרשת השבוע: <a href="/kodesh/parasha/">דבר תורה לפרשת השבוע, הפטרת השבוע ועליות</a>.</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write(OUT, meta, body);
})();

// ---------- דף לכל עיר ----------
// כל דף עיר מקבל טקסט עם עובדות שמחושבות לעיר עצמה (השוואה לשכנות, השבת המוקדמת והמאוחרת בשנה,
// המעבר לשעון קיץ/חורף, הערים הקרובות), כדי שכל דף יהיה שונה באמת ולא העתק עם שם אחר.
function dist(a, b) { const r = Math.PI / 180, x = (b[4] - a[4]) * r * Math.cos((a[3] + b[3]) / 2 * r), y = (b[3] - a[3]) * r; return Math.sqrt(x * x + y * y) * 6371; }
function minsOf(d) { return Math.round(d.getTime() / 60000); }
function diffText(m, word) {  // "3 דקות מוקדם יותר" / "באותה דקה"
  if (m === 0) return 'באותה דקה';
  const a = Math.abs(m);
  return (a === 1 ? 'דקה אחת' : a === 2 ? 'שתי דקות' : a + ' דקות') + ' ' + (m < 0 ? 'מוקדם יותר' : 'מאוחר יותר') + (word ? ' ' + word : '');
}
function hdm(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
function dur(m) { const h = Math.floor(m / 60), r = m % 60; return (h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות') + (r ? ' ו-' + r + ' דקות' : ''); }
const JER = CITIES[0], TLV = CITIES[1];
const CUSTOM = { 40: 'כמקובל בירושלים', 30: 'כמקובל במקום', 20: 'כמו ברוב הלוחות בארץ' };
CITIES.forEach(function (c, ci) {
  const loc = c[2], s = stats(c);
  const fri = C.firstFriday(NOW, c[3], c[4]);
  const yr = C.weeks(c[3], c[4], fri, c[5], 52), w0 = yr[0];
  const tod = d => d.getHours() * 60 + d.getMinutes();
  const early = yr.reduce((a, b) => tod(b.candle) < tod(a.candle) ? b : a), late = yr.reduce((a, b) => tod(b.candle) > tod(a.candle) ? b : a);
  const lens = yr.map(w => minsOf(w.havdala) - minsOf(w.candle));
  const shortW = yr[lens.indexOf(Math.min.apply(null, lens))], longW = yr[lens.indexOf(Math.max.apply(null, lens))];
  // שבוע שבו הזמן קופץ בשעה בגלל שעון קיץ / חורף
  const jumps = [];
  for (let i = 1; i < yr.length; i++) { const d = tod(yr[i].candle) - tod(yr[i - 1].candle); if (Math.abs(d) >= 40) jumps.push([yr[i], d > 0 ? 'קיץ' : 'חורף']); }
  // השוואה לירושלים ולתל אביב באותה שבת (צאת השבת לא תלוי במנהג ההדלקה, לכן משווים אותו)
  const cmp = [JER, TLV].filter(o => o[0] !== c[0]).map(function (o) {
    const ow = C.week(o[3], o[4], fri, o[5]);
    return { o: o, h: minsOf(w0.havdala) - minsOf(ow.havdala), cand: minsOf(w0.candle) - minsOf(ow.candle) };
  });
  const near = CITIES.filter(o => o[0] !== c[0]).map(o => [o, dist(c, o)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  const nearHtml = near.map(function (x) { const o = x[0], ow = C.week(o[3], o[4], fri, o[5]); return `<a href="${HOME}${o[0]}/">${o[1]}</a> (כ-${Math.round(x[1])} ק״מ: כניסה <bdi>${C.t(ow.candle)}</bdi>, יציאה <bdi>${C.t(ow.havdala)}</bdi>)`; }).join(', ');
  const intro = [
    `כאן רואים מתי נכנסת השבת ${loc} ומתי היא יוצאת, לשבת הקרובה ולשבתות הבאות. השבת הקרובה היא ${w0.title} (${w0.hdate}): הדלקת הנרות ${loc} ביום שישי בשעה <bdi>${C.t(w0.candle)}</bdi>, וצאת השבת במוצאי שבת בשעה <bdi>${C.t(w0.havdala)}</bdi>.`,
    `${w0.title} (${w0.hdate}) ${loc}: כניסת השבת, כלומר הדלקת הנרות, ביום שישי בשעה <bdi>${C.t(w0.candle)}</bdi>, וצאת השבת בשעה <bdi>${C.t(w0.havdala)}</bdi>. הדף מתעדכן לבד בכל שבוע, ובלוח שלמעלה יש את הזמנים לשבתות הבאות עם פרשת השבוע.`,
    `מחפשים מתי יוצאת שבת ${loc}? בשבת הקרובה, ${w0.title} (${w0.hdate}), השבת נכנסת בשעה <bdi>${C.t(w0.candle)}</bdi> ויוצאת בשעה <bdi>${C.t(w0.havdala)}</bdi>. הזמנים מחושבים לבד לכל שבוע, ולכן הדף תמיד מראה את השבת הקרובה.`
  ][ci % 3];
  const L = LOCAL[c[0]];
  if (!L) throw new Error('חסרות עובדות מקומיות לעיר ' + c[0] + ' ב-tools/shabat_local.js');
  const code = (ci * 37) % 243, v = k => Math.floor(code / Math.pow(3, k)) % 3;  // חמישה צירים של נוסח, צירוף שונה לכל עיר  // מחליפים נוסחים בין הערים, כדי שהדפים לא יהיו העתק זה של זה
  const cmpTxt = cmp.map(x => `צאת השבת ${loc} יוצא ${diffText(x.h)} מאשר ב${x.o[1]}`).join(', ו');
  const T = w0.title, cT = C.t(w0.candle), hT = C.t(w0.havdala), rT = C.t(w0.rt), m = c[5];
  const qa = [
    [[`מתי כניסת שבת ${loc} השבוע?`, `בשבת הקרובה, ${T}, הדלקת הנרות ${loc} היא בשעה ${cT}, ${m} דקות לפני השקיעה. בכל שבוע הדף מתעדכן לבד.`],
     [`באיזו שעה מדליקים נרות שבת ${loc} השבוע?`, `ביום שישי של ${T} מדליקים ${loc} בשעה ${cT}. זה ${m} דקות לפני שקיעת החמה, והדף עובר לבד לשבת הבאה.`],
     [`מתי נכנסת השבת ${loc}?`, `השבת הקרובה, ${T}, נכנסת ${loc} בשעה ${cT} (הדלקת נרות, ${m} דקות לפני השקיעה). הזמנים לשבתות הבאות מופיעים בלוח.`]][v(3)],
    L.q,
    [[`מתי יוצאת שבת ${loc}?`, `בשבת הקרובה השבת יוצאת ${loc} בשעה ${hT}. החישוב לפי צאת הכוכבים, כשהשמש 8.5 מעלות מתחת לאופק.`],
     [`באיזו שעה מוצאי שבת ${loc} השבוע?`, `במוצאי ${T} השבת יוצאת ${loc} בשעה ${hT}, בצאת הכוכבים. מי שנוהג כרבנו תם מחכה עד ${rT}.`],
     [`מתי צאת השבת ${loc} השבוע?`, `צאת השבת ${loc} בשבת הקרובה: ${hT}. זה הזמן שבו השמש יורדת 8.5 מעלות מתחת לאופק, כמו ברוב לוחות השנה.`]][v(4)],
    [[`מתי יוצאת שבת ${loc} לפי רבנו תם?`, `בשבת הקרובה השבת יוצאת ${loc} לפי רבנו תם בשעה ${rT}, 72 דקות אחרי השקיעה, כמו בלוחות הנפוצים בארץ.`],
     [`מה זמן רבנו תם ${loc}?`, `לפי רבנו תם השבת יוצאת 72 דקות אחרי השקיעה. ${loc} בשבת הקרובה זה בשעה ${rT}, והזמן מופיע בראש הדף ובלוח בעמודה ר״ת.`],
     [`עד מתי מחכים ${loc} לפי רבנו תם?`, `עד ${rT} בשבת הקרובה: 72 דקות אחרי שקיעת החמה ${loc}. הזמן הזה מופיע בכל שבוע ליד צאת השבת הרגיל.`]][v(3)],
    [[`כמה דקות לפני השקיעה מדליקים נרות ${loc}?`, `בדף הזה החישוב ${loc} הוא ${m} דקות לפני השקיעה, ${CUSTOM[m]}. אפשר לבחור גם 18, 20, 30 או 40 דקות. מי שלא בטוח מה המנהג אצלו, שואל את הרב.`],
     [`אני נוהג להדליק 18 דקות לפני השקיעה. אפשר?`, `כן. בוחרים בתיבה "הדלקת נרות" 18 דקות, וכל הזמנים ${loc} מתעדכנים. ברירת המחדל כאן היא ${m} דקות, ${CUSTOM[m]}.`],
     [`למה ההדלקה ${loc} ${m} דקות לפני השקיעה?`, `כי זה ${CUSTOM[m]}. יש שנוהגים אחרת, ולכן אפשר לבחור בדף 18, 20, 30 או 40 דקות. כשלא בטוחים, שואלים את הרב.`]][v(4)],
    [[`מתי השבת נכנסת הכי מוקדם ${loc}?`, `בשנה הקרובה ההדלקה המוקדמת ביותר ${loc} היא ב${early.title}, ${hdm(early.fri)}, בשעה ${C.t(early.candle)}. המאוחרת ביותר: ב${late.title}, ${hdm(late.fri)}, בשעה ${C.t(late.candle)}.`],
     [`מתי השבת הכי ארוכה ${loc}?`, `השבת הארוכה ביותר ${loc} בשנה הקרובה היא ${longW.title}, והקצרה ביותר ${shortW.title}. בחורף ההדלקה מוקדמת, והמוקדמת ביותר היא ב${hdm(early.fri)}, בשעה ${C.t(early.candle)}.`],
     [`באיזו שבת מדליקים הכי מאוחר ${loc}?`, `ב${late.title}, ${hdm(late.fri)}, בשעה ${C.t(late.candle)}. ההדלקה המוקדמת ביותר בשנה היא ב${early.title}, בשעה ${C.t(early.candle)}.`]][v(3)],
    [[`יש הבדל בין ${c[1]} לערים אחרות?`, cmpTxt + `. ההבדל נובע מהמיקום: ככל שהעיר מזרחית יותר השמש שוקעת בה מוקדם יותר.`],
     [`זמני השבת ${loc} זהים לירושלים?`, cmpTxt + `. כל עיר מקבלת זמן משלה לפי המיקום שלה.`],
     [`למה הזמנים ${loc} שונים מעיר אחרת?`, `בגלל קו האורך וקו הרוחב של העיר, ובגלל מנהג ההדלקה. בשבת הקרובה: ` + cmpTxt + '.']][v(4)],
    [[`אפשר לקבל זמני שבת לפי הבית שלי ${loc}?`, `כן. לוחצים "לפי המיקום המדויק שלי", והזמנים מחושבים לפי המקום שבו אתם, עם ההבדל בשניות ממרכז ${c[1]}. בתוך העיר ההבדל קטן, אבל לפעמים הוא מזיז את ההדלקה או את צאת השבת בדקה. המיקום נשמר בטלפון בלבד.`],
     [`זמני השבת שונים בין שכונות ${loc}?`, `מעט. השקיעה זזה בכמה שניות לכל קילומטר מזרחה או מערבה, וזה יכול לשנות את הדקה של ההדלקה או של היציאה. הכפתור "לפי המיקום המדויק שלי" מחשב לפי הבית שלכם ומראה כמה זה שונה ממרכז ${c[1]}.`],
     [`איך יודעים מתי נכנסת השבת בדיוק אצלי ${loc}?`, `לוחצים "לפי המיקום המדויק שלי". הטלפון נותן את המיקום, הדף מחשב לפיו, ומתחת לזמנים כתוב אם אצלכם זה יוצא בדקה אחרת ממרכז העיר. המיקום לא נשלח לשום מקום.`]][v(2)],
    [['אפשר לשלוח את הזמנים בווטסאפ?', 'כן. הכפתור ״לשלוח את זמני השבת״ פותח הודעה מוכנה עם הפרשה, כניסת השבת וצאת השבת.'],
     [`איך שולחים את זמני השבת ${loc} לקבוצה?`, 'לוחצים ״לשלוח את זמני השבת״, ונפתחת הודעת ווטסאפ מוכנה עם שם הפרשה, שעת ההדלקה ושעת צאת השבת. אפשר גם ״להעתיק״ ולהדביק בכל מקום.'],
     ['צריך להוריד אפליקציה?', `לא. זה דף אינטרנט רגיל. שומרים את הקישור, או מוסיפים אותו למסך הבית, ובכל כניסה מקבלים את זמני השבת הקרובה ${loc}.`]][v(0)]
  ];
  const meta = {
    site: 'kodesh', tool: 'shabat_ir',
    title: `כניסת שבת וצאת שבת ${loc}: מתי יוצאת השבת | כלי קודש`,
    description: `מתי יוצאת שבת ${loc}? יציאת שבת וכניסת שבת. כניסת שבת וצאת שבת ${loc}: זמן הדלקת הנרות (${c[5]} דקות לפני השקיעה) וצאת השבת הקרובה, פרשת השבוע ולוח לשבועות הבאים. בחינם ובלי הרשמה.`,
    og_title: `כניסת שבת וצאת שבת ${loc}`,
    og_image: 'og/kodesh-shabat.jpg?v=4',
    priority: '0.7',
    crumbs: [[TOOL_NAME, HOME], [c[1], null]],
    head: HEAD + faqLd(qa), foot: FOOT
  };
  const body = `<header class="k-hero">
  <h1>כניסת שבת וצאת שבת ${loc}</h1>
  <p class="sub">מתי נכנסת השבת ${loc} ומתי יוצאת שבת השבוע. מתעדכן לבד בכל שבוע.</p>
</header>
${tool(c)}
<section class="k-sec" aria-labelledby="sb-other-h">
  <h2 id="sb-other-h">זמני השבת בערים נוספות</h2>
  ${chips(c[0])}
  ${SHARE}
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">מתי נכנסת השבת ${loc} ומתי יוצאת שבת</h2>
  <p>${intro}</p>
  <h3>${c[1]}: המקום והשבת</h3>
  <p>${L.geo}</p>
  <p>${L.fact}</p>
  <h3>${[`כניסת שבת ${loc}: הדלקת נרות ${c[5]} דקות לפני השקיעה`, `מתי מדליקים נרות שבת ${loc}`, `זמן הדלקת הנרות ${loc} במשך השנה`][v(0)]}</h3>
  <p>${[
    `זמן הדלקת הנרות ${loc} מחושב כאן ${c[5]} דקות לפני השקיעה, ${CUSTOM[c[5]]}. בדף הזה: ${CANDLE_RULE}. מי שנוהג אחרת בוחר 18, 20, 30 או 40 דקות, והזמן מתעדכן מיד.`,
    `הדף מחשב את ההדלקה ${loc} ${c[5]} דקות לפני שקיעת החמה, ${CUSTOM[c[5]]}. יש משפחות שנוהגות אחרת, ולכן אפשר לבחור בתיבה למעלה מספר דקות אחר, וכל הלוח מתחשב מחדש.`,
    `נרות שבת ${loc} מדליקים לפי הלוח הזה ${c[5]} דקות לפני שהשמש שוקעת, ${CUSTOM[c[5]]}. מי שרגיל ל-18 דקות, או למנהג אחר, משנה את הבחירה למעלה, והזמנים זזים בהתאם.`
  ][v(0)]} ${[
    `בשנה הקרובה כניסת השבת ${loc} נעה בין <bdi>${s.c0}</bdi> ל-<bdi>${s.c1}</bdi>: ההדלקה המוקדמת ביותר היא ב${early.title} (${hdm(early.fri)}), והמאוחרת ביותר ב${late.title} (${hdm(late.fri)}).`,
    `הטווח השנה: מ-<bdi>${s.c0}</bdi> בשבתות החורף ועד <bdi>${s.c1}</bdi> בקיץ. הכי מוקדם זה ב${early.title} (${hdm(early.fri)}), והכי מאוחר ב${late.title} (${hdm(late.fri)}).`,
    `ב${early.title} (${hdm(early.fri)}) תהיה ההדלקה המוקדמת של השנה, בשעה <bdi>${s.c0}</bdi>, וב${late.title} (${hdm(late.fri)}) המאוחרת, בשעה <bdi>${s.c1}</bdi>.`
  ][v(1)]}</p>
  <h3>${[`צאת שבת ${loc} ויציאת השבת לפי צאת הכוכבים`, `מתי יוצאת השבת ${loc}`, `מוצאי שבת ${loc}: צאת הכוכבים ורבנו תם`][v(1)]}</h3>
  <p>${[
    `צאת השבת מחושב לפי צאת הכוכבים, כשהשמש 8.5 מעלות מתחת לאופק, כמו ברוב הלוחות בארץ. לפי רבנו תם השבת יוצאת 72 דקות אחרי השקיעה, ובשבת הקרובה ${loc} זה בשעה <bdi>${C.t(w0.rt)}</bdi>.`,
    `השבת יוצאת כשמופיעים שלושה כוכבים בינוניים, ובחישוב: כשהשמש יורדת 8.5 מעלות מתחת לאופק. זה הזמן שבראש הדף. מי שמחמיר כרבנו תם מחכה 72 דקות מהשקיעה, ובשבת הקרובה ${loc} זה <bdi>${C.t(w0.rt)}</bdi>.`,
    `בראש הדף מופיעים שני זמנים למוצאי שבת. הראשון הוא צאת הכוכבים (השמש 8.5 מעלות מתחת לאופק), כמו בלוחות הנפוצים. השני הוא שיטת רבנו תם, 72 דקות אחרי השקיעה, ובשבת הקרובה ${loc} הוא יוצא <bdi>${C.t(w0.rt)}</bdi>.`
  ][v(1)]} ${[
    `בשנה הקרובה צאת השבת ${loc} נע בין <bdi>${s.h0}</bdi> ל-<bdi>${s.h1}</bdi>.`,
    `השנה צאת השבת ${loc} מתחיל ב-<bdi>${s.h0}</bdi> בחורף ומגיע עד <bdi>${s.h1}</bdi> בקיץ.`,
    `הזמן הכי מוקדם של מוצאי שבת ${loc} השנה הוא <bdi>${s.h0}</bdi>, והכי מאוחר <bdi>${s.h1}</bdi>.`
  ][v(2)]} השבת הקצרה ביותר ${loc} השנה היא ${shortW.title} (${dur(Math.min.apply(null, lens))} מההדלקה עד היציאה), והארוכה ביותר ${longW.title} (${dur(Math.max.apply(null, lens))}).${jumps.length ? ' ' + jumps.map(j => `ב${j[0].title} (${hdm(j[0].fri)}) הזמנים זזים בבת אחת בכשעה, בגלל המעבר לשעון ${j[1]}.`).join(' ') : ''}</p>
  <h3>${[`${c[1]} מול ערים אחרות`, `ההבדל בין ${c[1]} לערים הסמוכות`, `זמני השבת ${loc} לעומת ירושלים ותל אביב`][v(2)]}</h3>
  <p>בשבת הקרובה ${cmpTxt}. ${[
    'הסיבה היא המיקום: ככל שהעיר מזרחית יותר, השמש שוקעת בה מוקדם יותר, וגם המרחק צפונה או דרומה משנה מעט.',
    'כל מעלה של קו אורך מזיזה את השקיעה בכארבע דקות, ולכן עיר שנמצאת מזרחה יותר מקבלת את השבת מוקדם יותר.',
    'ההבדל נובע מקו האורך של העיר, וגם מקו הרוחב: בחורף הערים הדרומיות מחשיכות מעט מאוחר יותר, ובקיץ להפך.'
  ][v(2)]} הערים הקרובות ל${c[1]}: ${nearHtml}.</p>
  <h3>${['איך מחושבים הזמנים', 'מאיפה הזמנים בדף', 'דיוק הזמנים'][v(0)]}</h3>
  <p>${[
    'השקיעה מחושבת לפי גובה פני הים (שקיעה מישורית), ולכן ייתכנו הבדלים של דקה-שתיים מלוחות אחרים. זמן הדלקת הנרות מעוגל לדקה למטה, וצאת השבת לדקה למעלה.',
    'הזמנים מחושבים בטלפון, מתוך מיקום העיר ותאריך השבת, לפי שקיעה בגובה פני הים. ההדלקה מעוגלת לדקה המוקדמת וצאת השבת לדקה המאוחרת, כדי לא לטעות לקולא.',
    'החישוב הוא אסטרונומי, לפי קו הרוחב וקו האורך של העיר, ושקיעה בגובה פני הים. בין לוחות שונים יש לפעמים הבדל של דקה או שתיים, ולכן כדאי לא להשאיר את ההדלקה לרגע האחרון.'
  ][v(0)]} כל זמני היום ${loc}, מהנץ ועד צאת הכוכבים: <a href="/kodesh/zmanim/${c[0]}/">זמני היום ${loc}</a>. לזמנים להלכה שואלים את הרב. ערים נוספות, או לפי המיקום שלכם: <a href="${HOME}">כניסת שבת וצאת שבת לפי עיר</a>. ולמי שמארח: <a href="/bait/shabat/">תפריט לשבת ומתכנן אורחים</a>.</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write(path.join(OUT, c[0]), meta, body);
});
console.log('נכתבו', CITIES.length + 1, 'דפים אל', path.relative(ROOT, OUT));
