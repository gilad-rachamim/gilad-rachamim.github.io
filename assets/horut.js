/* horut.js – מחולל שיחה ב-5 שלבים + מאגר משפטים "במקום / אומרים"
   מיזם הכלים של גילעד רחמים. הכול נשאר בטלפון (localStorage), בלי שרת. */
(function () {
  'use strict';
  var root = document.getElementById('hr-tool');
  if (!root) return;
  var PRESET = root.getAttribute('data-preset') || 'home';
  var LS = 'horut_v1';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('horut_' + PRESET, { how: how }); } catch (e) {} }

  /* ---------- דוגמאות מוכנות לכל דף ---------- */
  var EX = {
    home:   { me: 'm', rel: 'kid', g: 'm', topic: 'המסך בערב', their: 'לסיים את המשחק עם החברים', worry: 'שאתה הולך לישון מאוחר וקם עייף', want: 'שהמסך ייסגר בתשע', a: 'מסך עד תשע, ואז סיפור יחד', b: 'מסך עד תשע ורבע, אבל רק בסוף השבוע' },
    hadracha: { me: 'f', rel: 'small', g: 'm', topic: 'שיעורי הבית', their: 'לשחק קצת אחרי יום ארוך בבית הספר', worry: 'שהשיעורים נדחים ללילה ואז כולם עצבניים', want: 'שנסיים את השיעורים לפני ארוחת ערב', a: 'חצי שעה משחק ואז שיעורים', b: 'שיעורים מיד, ואחר כך משחק בלי הגבלה עד ארוחת ערב' },
    chanoch: { me: 'm', rel: 'teen', g: 'm', topic: 'הבחירה של המסגרת לשנה הבאה', their: 'להיות עם החברים הטובים שלך', worry: 'שתגיע למקום שלא מתאים לך ותתאכזב', want: 'שנבחר יחד מקום שמתאים לך באמת', a: 'לבקר יחד בשני המקומות לפני שמחליטים', b: 'לרשום לשני המקומות ולהחליט אחרי יום ההיכרות' },
    sinun:  { me: 'm', rel: 'kid', g: 'm', topic: 'הטלפון החדש', their: 'להיות כמו החברים ולא להרגיש קטן', worry: 'שתיתקל בתכנים קשים או באנשים זרים ברשת', want: 'שיהיה בטלפון סינון', a: 'סינון שנבחר יחד, עם רשימת אפליקציות שאתה מציע', b: 'סינון עכשיו, ובדיקה משותפת מחדש בעוד חצי שנה' },
    chug:   { me: 'f', rel: 'kid', g: 'f', topic: 'החוג לשנה הבאה', their: 'ללכת לחוג ריקוד עם החברות', worry: 'שתוותרי על הנגינה שכל כך הצלחת בה', want: 'שהנגינה תישאר חלק מהשבוע שלך', a: 'ריקוד ונגינה פעם בשבוע כל אחד', b: 'ריקוד עכשיו, וחודש ניסיון חוזר בנגינה אחרי חנוכה' },
    zugiut: { me: 'm', rel: 'spouse', g: 'f', topic: 'הערבים שלנו בבית', their: 'לנוח בשקט אחרי יום ארוך', worry: 'שאנחנו כמעט לא מדברים באמת', want: 'ערב אחד בשבוע רק לשנינו', a: 'ערב שלישי בבית, בלי טלפונים', b: 'הליכה יחד במוצאי שבת' },
    haalaa: { me: 'f', rel: 'boss', g: 'm', topic: 'השכר שלי', their: 'לשמור על התקציב ועל הצוות', worry: 'שהתפקיד שלי גדל בשנה האחרונה והשכר נשאר כמו שהיה', want: 'עדכון שכר שמתאים לתפקיד', a: 'עדכון שכר מהחודש הבא', b: 'עדכון בעוד שלושה חודשים, עם יעדים ברורים שנקבע עכשיו' }
  };

  var REL = [
    ['small', 'ילד או ילדה קטנים (3–8)'], ['kid', 'ילד או ילדה (9–12)'], ['teen', 'נער או נערה'],
    ['spouse', 'בן או בת זוג'], ['boss', 'מנהל או מנהלת בעבודה'], ['friend', 'חבר, חברה או בן משפחה']
  ];

  /* ---------- בניית השיחה ---------- */
  function G(g, m, f) { return g === 'f' ? f : m; }
  function build(d) {
    var g = d.g, me = d.me, r = d.rel;
    var you = G(g, 'אתה', 'את'), yourK = G(g, 'לך', 'לך');
    var kids = (r === 'small' || r === 'kid' || r === 'teen');
    var s = [];
    // 1. חיבור
    var open;
    if (r === 'small') open = G(g, 'בוא', 'בואי') + ' נשב רגע יחד, רק ' + G(g, 'אני ואתה', 'אני ואת') + '. אני רוצה לדבר איתך על ' + d.topic + ', ואני ממש רוצה לשמוע מה ' + you + ' ' + G(g, 'חושב', 'חושבת') + '.';
    else if (kids) open = 'יש לך כמה דקות? רציתי לדבר איתך על ' + d.topic + '. לא כדי לריב ולא כדי להחליט בשבילך, אלא כי חשוב לי לשמוע אותך.';
    else if (r === 'spouse') open = 'יש לך רגע בשבילי? רציתי לדבר איתך על ' + d.topic + '. זה חשוב לי, ואני רוצה שנמצא משהו טוב לשנינו.';
    else if (r === 'boss') open = 'יש לך רבע שעה השבוע? רציתי לדבר איתך על ' + d.topic + '. אני אוהב' + G(me, '', 'ת') + ' את העבודה כאן, ולכן חשוב לי לדבר על זה ישר.';
    else open = 'יש לך רגע? רציתי לדבר איתך על ' + d.topic + ', כי הקשר שלנו חשוב לי.';
    s.push({ t: 'חיבור לפני בקשה', q: open, w: 'מתחילים בזמן רגוע, לא באמצע ויכוח ולא בדלת. ' + (kids ? 'מתיישבים בגובה העיניים.' : 'שואלים אם זה זמן טוב.'), no: kids ? 'אנחנו צריכים לדבר. תשמע טוב מה אני אומר.' : 'צריך לדבר. יש בעיה.' });
    // 2. הקשבה
    var listen = 'לפני שאני אומר' + G(me, '', 'ת') + ' משהו, אני רוצה להבין אותך. מה הכי חשוב ' + yourK + ' בזה? … אם הבנתי נכון, חשוב ' + yourK + ' ' + d.their + '. זה מובן לגמרי. יש עוד משהו?';
    s.push({ t: 'מקשיבים עד הסוף', q: listen, w: 'חוזרים במילים שלכם על מה ששמעתם, בלי "אבל" ובלי לתקן. מי שמרגיש שהבינו אותו, מוכן להקשיב בחזרה.', no: 'כן, כן, הבנתי. אבל…' });
    // 3. לשתף מה מדאיג
    var care = r === 'boss' ? 'כי אני רוצה להמשיך לתת כאן את המיטב לאורך זמן' : (r === 'spouse' ? 'כי אני אוהב' + G(me, '', 'ת') + ' אותך ומתגעגע' + G(me, '', 'ת') + ' אלינו' : (r === 'friend' ? 'כי אכפת לי ממך' : 'כי אני אוהב' + G(me, '', 'ת') + ' אותך, ולא כי אני לא סומך' + G(me, '', 'ת') + ' עליך'));
    s.push({ t: 'משתפים מה מדאיג אותי', q: 'ומה שמדאיג אותי זה ' + d.worry + '. אני אומר' + G(me, '', 'ת') + ' את זה ' + care + '. הייתי רוצה ' + d.want + '.', w: 'מדברים על עצמכם ("אני דואג…", "חשוב לי…"), לא על מה שהוא עושה לא בסדר. דאגה נשמעת, האשמה מעוררת הגנה.', no: kids ? G(g, 'אתה', 'את') + ' תמיד… ' + G(g, 'אתה', 'את') + ' אף פעם לא…' : 'את' + (g === 'f' ? '' : 'ה') + ' אף פעם לא חושב' + G(g, '', 'ת') + ' עליי.' });
    // 4. שאלה פתוחה
    s.push({ t: 'נותנים ' + G(g, 'לו', 'לה') + ' להציע', q: 'יש ' + yourK + ' רעיון איך אפשר גם ' + d.their + ', וגם ש' + d.want + '? אני באמת ' + G(me, 'פתוח', 'פתוחה') + ' לשמוע.', w: 'מחכים בשקט, גם אם לוקח זמן. רעיון ' + G(g, 'שהוא', 'שהיא') + ' ' + G(g, 'מציע', 'מציעה') + ' ' + G(g, 'בעצמו', 'בעצמה') + ' ' + G(g, 'הוא', 'היא') + ' ' + G(g, 'שומר', 'שומרת') + ' עליו הרבה יותר מהוראה.', no: 'עשיתי לך את זה פשוט: מעכשיו ככה.' });
    // 5. בחירה בתוך גבולות
    s.push({ t: 'בחירה בין שתי דרכים טובות', q: 'חשבתי על שתי דרכים: ' + d.a + ', או ' + d.b + '. מה מתאים ' + yourK + ' יותר? ואם יש ' + yourK + ' דרך שלישית שעונה על שני הדברים, אשמח לשמוע.', w: 'שתי האפשרויות טובות בעיניכם, ולכן כל בחירה היא הצלחה. ' + G(g, 'הוא', 'היא') + ' ' + G(g, 'בוחר', 'בוחרת') + ' באמת, וזה מה שגורם ' + G(g, 'לו', 'לה') + ' לרצות.', no: 'או שזה, או שאין בכלל.' });
    var close = kids ? 'תודה שדיברת איתי ככה, אני ממש ' + G(me, 'גאה', 'גאה') + ' בך. בוא' + G(g, '', 'י') + ' ננסה שבועיים ונבדוק יחד איך הולך.' : 'תודה שהקשבת. בוא' + G(g, '', 'י') + ' ננסה כך ונדבר שוב בעוד שבועיים.';
    return { steps: s, close: close };
  }

  function scriptText(d, b) {
    var out = 'השיחה שלי על ' + d.topic + ' (תקשורת מקרבת ב-5 שלבים)\n\n';
    b.steps.forEach(function (x, i) { out += (i + 1) + '. ' + x.t + '\n"' + x.q.replace(/ … /g, ' ... ') + '"\n\n'; });
    out += 'לסיום: "' + b.close + '"\n\n';
    return out;
  }

  /* ---------- מאגר המשפטים ---------- */
  var GR = [['kids', 'ילדים'], ['teen', 'מתבגרים'], ['zug', 'זוגיות'], ['work', 'עבודה'], ['friends', 'חברים ומשפחה']];
  var SIT = [['', 'כל המצבים'], ['masach', 'מסכים וטלפון'], ['sinun', 'סינון בטלפון'], ['chug', 'חוגים ובחירות'], ['school', 'בית ספר ושיעורים'], ['sheina', 'שינה ובוקר'], ['seder', 'סדר ועזרה בבית'], ['riv', 'מריבות וכעס'], ['torah', 'תפילה, לימוד ומסורת'], ['ochel', 'אוכל'], ['bakasha', 'בקשה בלי ביקורת'], ['lo', 'להגיד לא'], ['kesef', 'כסף ושכר']];
  var B = [
    { g: 'kids', s: 'masach', no: 'כבה את זה עכשיו!', yes: 'עוד חמש דקות נגמר זמן המסך. תרצה לסיים את השלב או לשמור ולהמשיך מחר?', w: 'התראה מראש ובחירה קטנה מורידות את מאבק הכוח. הוא מכבה בעצמו.' },
    { g: 'kids', s: 'masach', no: 'אתה מכור לטלפון הזה.', yes: 'שמתי לב שקשה להפסיק כשמשחקים. זה קורה גם לי. בוא נחשוב יחד מה יעזור לך לעצור בזמן.', w: 'הוא לא "מכור", הוא ילד מול מסך שנבנה כדי להחזיק אותו. כשאתם בצד שלו, הוא משתף פעולה.' },
    { g: 'teen', s: 'masach', no: 'מעכשיו אין טלפון בחדר בלילה, נקודה.', yes: 'חשוב לי שתישן טוב, וגם אני מתקשה לשים את הטלפון בצד. מה דעתך שכולנו, גם אני, נטען את הטלפונים בסלון מאחת עשרה?', w: 'כלל שחל גם על ההורה נשמע הוגן. מתבגר נלחם בכללים שמרגישים כמו שליטה, לא בכללים משותפים.' },
    { g: 'kids', s: 'sinun', no: 'אתה מקבל טלפון רק עם סינון, ואין על מה לדבר.', yes: 'אני שמח לתת לך טלפון. יש ברשת גם דברים שמזיקים לילדים ולמבוגרים, וזה התפקיד שלי לשמור עליך. בוא נבחר יחד סינון שלא יפריע לך במה שאתה צריך.', w: 'מתחילים מהשמחה ומהאמון, ומציגים את הסינון כהגנה משותפת ולא כעונש. בחירה משותפת = שיתוף פעולה.' },
    { g: 'teen', s: 'sinun', no: 'אני לא סומך עליך ברשת.', yes: 'אני סומך עליך. אני פחות סומך על האתרים והאפליקציות, שעושים הכול כדי למשוך אותנו. איזה סינון היה מרגיש לך הוגן?', w: 'מפרידים בין הנער לבין הסכנה. הוא לא החשוד, הוא השותף.' },
    { g: 'teen', s: 'sinun', no: 'כל החברים שלך הם לא דוגמה.', yes: 'אני מבין שקשה להיות היחיד עם סינון. מה הכי מפריע לך בזה? אולי נמצא פתרון לדבר הזה בדיוק.', w: 'מכירים בקושי החברתי במקום לזלזל בו. לרוב יש אפליקציה אחת או שתיים שאפשר לפתוח, והוויכוח נגמר.' },
    { g: 'kids', s: 'chug', no: 'אתה הולך לחוג נגינה, זה טוב לך.', yes: 'יש לי חלום קטן שתנגן, ואני רוצה לשמוע גם את החלום שלך. מה היית רוצה לעשות אחר הצהריים?', w: 'אומרים בגלוי מה אתם מעדיפים, ובכל זאת נותנים לו להשמיע את שלו. גלוי זה לא כפייה.' },
    { g: 'kids', s: 'chug', no: 'שילמנו על כל השנה, אז אתה לא עוזב.', yes: 'אני רואה שקשה לך בחוג. בוא נבין מה בדיוק קשה, וננסה עוד חודש עם שינוי קטן. אם עדיין יהיה רע, נחשוב יחד מה הלאה.', w: 'לא מוותרים מהר ולא כופים לנצח. חודש ניסיון עם תאריך בדיקה נותן לו ביטחון שמקשיבים לו.' },
    { g: 'teen', s: 'chug', no: 'אני יודע מה טוב לך יותר ממך.', yes: 'יש לי ניסיון, ויש לך את התחושה שלך. שנינו צריכים להיות בשיחה הזאת. בוא נכתוב יחד מה חשוב לכל אחד מאיתנו.', w: 'שני הצדדים כותבים מה חשוב להם, ואז מחפשים את המקום שבו הרשימות נפגשות.' },
    { g: 'kids', s: 'school', no: 'שוב לא עשית שיעורים? אתה עצלן.', yes: 'נראה שהשיעורים היום כבדים לך. מה הכי קשה בהם? בוא נעשה את הראשון יחד, ואת השאר תנסה לבד.', w: 'מחליפים תווית ("עצלן") בתיאור ("כבד לך"). תווית נדבקת, תיאור אפשר לשנות.' },
    { g: 'kids', s: 'school', no: 'למה קיבלת ציון כזה?!', yes: 'אני רואה שאתה מאוכזב. איך אתה מרגיש עם המבחן הזה? מה היה עוזר לך לפעם הבאה?', w: 'קודם הרגש ואחר כך הלמידה. ילד שמפחד מהתגובה שלכם מפסיק לספר.' },
    { g: 'teen', s: 'school', no: 'אם לא תלמד, לא תגיע לשום מקום.', yes: 'מה אתה רוצה שיהיה לך בעוד כמה שנים? בוא נראה יחד איך הלימודים עכשיו מקרבים אותך לזה.', w: 'מטרה שלו מניעה יותר מהפחד שלכם. מחברים את המשימה לחלום שלו.' },
    { g: 'kids', s: 'school', no: 'אין דבר כזה "לא רוצה ללכת לבית ספר".', yes: 'משהו בבית הספר מעיק עליך. ספר לי, אני כאן. אחר כך נחשוב יחד איך הבוקר יהיה קל יותר.', w: 'מאחורי "לא רוצה" יש בדרך כלל סיבה: חבר, מורה, פחד. מי שמקשיב מגלה אותה.' },
    { g: 'kids', s: 'sheina', no: 'למיטה! עכשיו!', yes: 'עוד עשר דקות לילה טוב. מה תרצה קודם: פיג׳מה או צחצוח?', w: 'בחירה בין שני דברים שממילא צריכים לקרות נותנת שליטה קטנה ומונעת ויכוח.' },
    { g: 'kids', s: 'sheina', no: 'כל בוקר אותו סיפור איתך!', yes: 'בקרים קשים לכולנו. בוא נכין בערב יחד את הבגדים והתיק, ובבוקר תהיה לך עוד דקה של שקט.', w: 'פותרים את הבעיה מראש ביחד, במקום לכעוס עליה בכל בוקר.' },
    { g: 'kids', s: 'seder', no: 'החדר שלך זה דיר חזירים.', yes: 'אני צריך עזרה בחדר. מה אתה מעדיף לסדר: את הספרים או את הבגדים? אני לוקח את השני.', w: 'עבודה משותפת עם בחירה. מילים מעליבות לא מסדרות חדר, הן רק מרחיקות.' },
    { g: 'kids', s: 'seder', no: 'כמה פעמים אני צריך להגיד לך?!', yes: 'נעליים בכניסה, בבקשה.', w: 'מילה אחת או שתיים, בלי נאום. משפט קצר נשמע, הרצאה מתעלמים ממנה.' },
    { g: 'teen', s: 'seder', no: 'אתה לא עוזר בבית בכלל.', yes: 'אני ממש צריך את העזרה שלך השבוע. איזו משימה הכי מתאימה לך?', w: 'בקשה עתידית במקום האשמה על העבר. מתבגר רוצה להרגיש חשוב, לא אשם.' },
    { g: 'kids', s: 'riv', no: 'תפסיקו לריב! מי התחיל?', yes: 'אני רואה שני ילדים כועסים וצעצוע אחד. איזה פתרון יכול להתאים לשניכם?', w: 'מתארים בלי לשפוט ומחזירים להם את הפתרון. ככה הם לומדים לפתור לבד.' },
    { g: 'kids', s: 'riv', no: 'אין לך סיבה לבכות.', yes: 'אתה ממש כועס. מותר לכעוס. לא מרביצים. בוא נמצא דרך להגיד את זה במילים.', w: 'הרגש מותר, המעשה מוגבל. ילד שמרגיש שמבינים אותו נרגע מהר יותר.' },
    { g: 'teen', s: 'riv', no: 'אל תדבר אליי ככה!', yes: 'אני רוצה לשמוע אותך, וקשה לי לשמוע כשצועקים. בוא ניקח עשר דקות וננסה שוב.', w: 'עוצרים בלי לנצח ובלי להיגרר. "דברי חכמים בנחת נשמעים".', src: 'קהלת ט, יז' },
    { g: 'kids', s: 'torah', no: 'אתה חייב להתפלל, ככה זה אצלנו.', yes: 'אני אוהב להתפלל איתך. מה היה עושה לך את התפילה נעימה יותר?', w: 'מחברים את המסורת לקשר ולחוויה טובה, לא לאיום. "אין אדם לומד אלא ממקום שליבו חפץ".', src: 'עבודה זרה יט ע"א' },
    { g: 'teen', s: 'torah', no: 'אם לא תלך לשיעור, אל תבוא לי בטענות.', yes: 'חשוב לי שתהיה לך קרבה למסורת, ואני יודע שכל אחד מוצא אותה בדרך שלו. איזה לימוד או רב מדבר אליך?', w: 'מכבדים את הדרך שלו. "חנוך לנער על פי דרכו".', src: 'משלי כב, ו' },
    { g: 'teen', s: 'torah', no: 'מה יגידו עלינו בשכונה?', yes: 'מה שחשוב לי זה אתה, לא מה יגידו. ספר לי מה אתה מרגיש עם הדברים האלה.', w: 'כשהילד מרגיש שהוא חשוב יותר מהתדמית, הוא מדבר בכנות.' },
    { g: 'kids', s: 'ochel', no: 'לא קמים מהשולחן עד שגומרים.', yes: 'תטעם שתי ביסים, ואם זה לא טעים לך, מספיק. מה אתה רוצה לבחור לארוחה מחר?', w: 'גבול קטן וברור, ובחירה אמיתית למחר. אוכל הוא לא שדה קרב.' },
    { g: 'zug', s: 'bakasha', no: 'אתה אף פעם לא עוזר לי.', yes: 'אני מרגישה עמוסה הערב. תוכל לקחת את הכלים, ואני אשכיב את הילדים?', w: 'מבקשים בקשה מוגדרת ועכשווית במקום ביקורת כללית. "אף פעם" סוגר את השיחה.' },
    { g: 'zug', s: 'bakasha', no: 'שוב נכנסת לטלפון באמצע השיחה.', yes: 'חשוב לי שתהיה איתי עכשיו. תוכל לשים את הטלפון בצד לעשר דקות?', w: 'אומרים מה חשוב לכם ומה תרצו, ולא מה השני עושה לא בסדר.' },
    { g: 'zug', s: 'bakasha', no: 'את תמיד מגזימה.', yes: 'אני רואה שזה ממש מטריד אותך. תספרי לי עוד, אני רוצה להבין.', w: 'קודם להבין, אחר כך להיות מובנים. ויכוח על "מי צודק" לא מקרב.' },
    { g: 'zug', s: 'riv', no: 'נו, שוב את מתחילה.', yes: 'אני רוצה שנדבר על זה, ואני לא במצב טוב כרגע. נדבר בעוד שעה כשהילדים ישנים?', w: 'דוחים בכבוד ועם זמן מוגדר. זו לא בריחה, אלא הבטחה לחזור.' },
    { g: 'zug', s: 'kesef', no: 'אתה מבזבז את כל הכסף שלנו.', yes: 'אני לחוצה מהחשבון החודש. נשב ביום ראשון לעבור עליו יחד ולהחליט מה חשוב לשנינו?', w: 'מדברים על הדאגה ולא על אשמה, ומזמינים לתכנון משותף.' },
    { g: 'zug', s: 'lo', no: 'לא בא לי לבוא להורים שלך.', yes: 'אני רוצה לבוא, וגם קשה לי עם שבת שלמה שם. מה דעתך על ארוחת שישי בלבד?', w: 'מכבדים את הרצון של השני ומציעים "כן" חלקי במקום "לא" מוחלט.' },
    { g: 'work', s: 'kesef', no: 'מגיעה לי העלאה, כולם מקבלים יותר ממני.', yes: 'בשנה האחרונה התפקיד שלי גדל: לקחתי אחריות על ההזמנות וחסכתי לנו זמן. הייתי רוצה לדבר על עדכון שכר שמתאים לזה.', w: 'מדברים על התרומה שלכם, לא על השוואות. מנהל משלם על ערך, לא על טענות.' },
    { g: 'work', s: 'kesef', no: 'אם לא תעלה לי, אני עוזב.', yes: 'טוב לי כאן ואני רוצה להמשיך לגדול פה. מה צריך לקרות כדי שנגיע לעדכון שכר, ומתי נוכל לבדוק את זה?', w: 'איום סוגר דלתות. שאלה על הדרך פותחת אותן ומשאירה יעד ותאריך.' },
    { g: 'work', s: 'lo', no: 'אין לי זמן לזה.', yes: 'אני רוצה לעשות את זה טוב. כרגע אני על הדוח של יום חמישי. מה מבין השניים חשוב יותר לך?', w: 'לא מסרבים, אלא מבקשים מהמנהל לתעדף. הוא מבין את המצב, ואתם נשארים אמינים.' },
    { g: 'work', s: 'bakasha', no: 'אתה אף פעם לא מעדכן אותי.', yes: 'יעזור לי מאוד לקבל עדכון קצר כשהתוכנית משתנה. אפשר לסכם שתשלח לי הודעה?', w: 'בקשה מעשית לעתיד במקום תלונה על העבר.' },
    { g: 'work', s: 'riv', no: 'זו לא אשמתי, זה הצוות השני.', yes: 'היה פה פספוס, ואני רוצה שנבין איך הוא קרה כדי שלא יחזור. הנה מה שאני יכול לשפר מהצד שלי.', w: 'לוקחים חלק באחריות ומסתכלים קדימה. מי שלא מחפש אשמים נשמע מנהיג.' },
    { g: 'friends', s: 'lo', no: 'סליחה, אני ממש לא יכול, אני נורא עסוק, אולי…', yes: 'תודה שחשבת עליי. הפעם אני לא אוכל. מחכה לפעם הבאה!', w: '"לא" קצר וחם עדיף על תירוצים ארוכים. מי שמתנצל יותר מדי מזמין עוד לחץ.' },
    { g: 'friends', s: 'bakasha', no: 'אתה תמיד מאחר.', yes: 'כשאני מחכה הרבה אני מתחיל לדאוג. תוכל לשלוח הודעה כשאתה מאחר?', w: 'מספרים מה עובר עליכם ומבקשים דבר אחד קטן.' },
    { g: 'friends', s: 'riv', no: 'לא ציפיתי ממך לזה.', yes: 'נפגעתי ממה שקרה, וחשוב לי שנדבר על זה כי אתה חשוב לי.', w: 'אומרים את הפגיעה בלי להאשים, ומזכירים למה הקשר חשוב.' },
    { g: 'friends', s: 'bakasha', no: 'אבא, אתה לא מבין כלום בילדים של היום.', yes: 'אבא, אני יודע שאתה דואג לנכדים. היה עוזר לי שתסמוך עליי בהחלטה הזאת, ואני אשמח לשמוע אותך.', w: 'מכבדים את הדאגה של ההורים שלכם ומבקשים אמון. "כבוד" ו"עצמאות" יכולים לשבת יחד.' },
    { g: 'teen', s: 'bakasha', no: 'לאן אתה הולך? עם מי? מתי תחזור?', yes: 'תהנה! רק תשלח לי עם מי אתה ומתי בערך תחזור, שאהיה רגוע.', w: 'מאחלים קודם ומבקשים בקצרה. החקירה נשמעת כמו חשד, והבקשה נשמעת כמו דאגה.' },
    { g: 'teen', s: 'lo', no: 'לא, ואל תשאל שוב.', yes: 'לזה אני לא יכול להסכים, כי אני לא רגוע עם הבטיחות. מה אפשר לעשות במקום שיהיה לך כיף כמו שרצית?', w: '"לא" עם סיבה ועם חלופה מכבד אותו. "לא" בלי כלום הוא רק מאבק כוח.' },
    { g: 'kids', s: 'lo', no: 'כי אני אמרתי!', yes: 'לא עכשיו, כי עוד מעט אוכלים. אחרי האוכל אפשר.', w: 'הסבר קצר ומתי כן. ילד שיודע מתי, מחכה בשקט יותר.' },
    { g: 'kids', s: 'bakasha', no: 'תפסיק לקטוע אותי!', yes: 'אני רוצה לשמוע אותך. תניח יד על הכתף שלי, ואני אסיים את המשפט ואפנה אליך.', w: 'נותנים לו דרך לבקש תשומת לב בלי לקטוע. הוא לומד שיש לו מקום.' }
  ];

  /* ---------- ממשק ---------- */
  var st = load();
  var ex = EX[PRESET] || EX.home;
  var cur = st.form && st.form._p === PRESET ? st.form : JSON.parse(JSON.stringify(ex));
  var fav = st.fav || [];
  var defGroup = { home: 'kids', hadracha: 'kids', chanoch: 'teen', sinun: 'kids', chug: 'kids', zugiut: 'zug', haalaa: 'work' }[PRESET] || 'kids';
  var defSit = { sinun: 'sinun', chug: 'chug', hadracha: 'school', haalaa: 'kesef', zugiut: 'bakasha' }[PRESET] || '';
  var flt = { g: defGroup, s: defSit, q: '' };

  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label>' + (hint ? '<small id="hr-' + id + '-h">' + hint + '</small>' : '') + '<input id="hr-' + id + '" data-k="' + id + '" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hr-' + id + '-h"' : '') + ' autocomplete="off"></div>';
  }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label><select id="hr-' + id + '" data-k="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }

  root.innerHTML =
    '<div class="hr-tabs" role="tablist">' +
    '<button type="button" role="tab" id="hr-t1" aria-controls="hr-p1" aria-selected="true">🗣️ מחולל שיחה ב-5 שלבים</button>' +
    '<button type="button" role="tab" id="hr-t2" aria-controls="hr-p2" aria-selected="false">📒 מאגר משפטים</button></div>' +
    '<div class="hr-pane" id="hr-p1" role="tabpanel" aria-labelledby="hr-t1">' +
    '<div class="hr-grid two">' +
    sel('rel', 'עם מי אני מדבר/ת?', REL, cur.rel) +
    sel('g', 'הוא או היא?', [['m', 'הוא'], ['f', 'היא']], cur.g) +
    sel('me', 'ואני…', [['m', 'מדבר (גבר)'], ['f', 'מדברת (אישה)']], cur.me) +
    field('topic', 'על מה רוצים לדבר?', 'למשל: הטלפון החדש, החוג, השכר', cur.topic) +
    '</div><div class="hr-grid">' +
    field('their', 'מה כנראה חשוב לו/לה?', 'מה הוא רוצה, ממה הוא חושש, מה הוא מרגיש', cur.their) +
    field('worry', 'מה מדאיג אותי באמת?', 'הדאגה שמאחורי הבקשה', cur.worry) +
    field('want', 'מה הייתי רוצה שיקרה?', '', cur.want) +
    '</div><div class="hr-grid two">' +
    field('a', 'דרך טובה א׳', 'שתי דרכים שאני באמת מוכן/ה לקבל', cur.a) +
    field('b', 'דרך טובה ב׳', '', cur.b) +
    '</div>' +
    '<div class="hr-out" id="hr-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print">' +
    '<button type="button" class="btn btn-gold" data-a="copy">📋 להעתיק את השיחה</button>' +
    '<button type="button" class="btn btn-line" data-a="wa">שליחה לעצמי בווטסאפ</button>' +
    '<button type="button" class="btn btn-line" data-a="print">🖨️ להדפיס</button>' +
    '<button type="button" class="btn btn-line" data-a="reset">דוגמה חדשה</button></div>' +
    '<p class="hr-msg" id="hr-msg" role="status"></p></div>' +
    '<div class="hr-pane" id="hr-p2" role="tabpanel" aria-labelledby="hr-t2" hidden>' +
    '<div class="hr-chips" id="hr-gr" role="group" aria-label="למי">' + GR.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === flt.g) + '">' + x[1] + '</button>'; }).join('') + '<button type="button" data-g="fav" aria-pressed="false">⭐ השמורים שלי</button></div>' +
    '<div class="hr-grid two">' + sel('sit', 'מצב', SIT, flt.s) +
    '<div class="hr-f"><label for="hr-q">חיפוש</label><input id="hr-q" type="search" placeholder="למשל: טלפון, שיעורים, לא" autocomplete="off"></div></div>' +
    '<p class="hr-count" id="hr-count" aria-live="polite"></p><div class="hr-cards" id="hr-cards"></div></div>';

  var out = document.getElementById('hr-out'), msg = document.getElementById('hr-msg');
  function render() {
    var b = build(cur);
    out.innerHTML = '<h3>השיחה שלך על ' + esc(cur.topic) + '</h3>' + b.steps.map(function (x, i) {
      return '<div class="hr-step"><span class="n" aria-hidden="true">' + (i + 1) + '</span><b>שלב ' + (i + 1) + ': ' + esc(x.t) + '</b><q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + ' <i>לא להגיד:</i> "' + esc(x.no) + '"</span></div>';
    }).join('') + '<div class="hr-step"><b>לסיום</b><q>' + esc(b.close) + '</q><span class="why">אם יש התנגדות, לא מתווכחים. חוזרים לשלב 2 ומקשיבים עוד קצת.</span></div>';
  }
  function persist() { cur._p = PRESET; st.form = cur; save(st); }
  root.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; render(); persist();
  });
  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k'); if (k) { cur[k] = e.target.value; render(); persist(); used('add'); }
    if (e.target.id === 'hr-sit') { flt.s = e.target.value; cards(); }
  });
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash('הועתק ✓'); }, function () { flash('לא הצלחתי להעתיק'); });
  }
  var PAGE = location.origin.indexOf('hakelim') > -1 || location.origin.indexOf('github') > -1 ? location.href.split('#')[0].split('?')[0] : 'https://hakelim.com/kelim/horut/';
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var a = t.getAttribute('data-a');
    if (t.getAttribute('role') === 'tab') {
      var one = t.id === 'hr-t1';
      document.getElementById('hr-t1').setAttribute('aria-selected', one); document.getElementById('hr-t2').setAttribute('aria-selected', !one);
      document.getElementById('hr-p1').hidden = !one; document.getElementById('hr-p2').hidden = one;
      if (!one) cards(); return;
    }
    if (a === 'copy') { copy(scriptText(cur, build(cur)) + PAGE); used('copy'); }
    else if (a === 'wa') { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(scriptText(cur, build(cur)) + 'מחולל השיחה, בחינם: ' + PAGE), '_blank', 'noopener'); }
    else if (a === 'print') { used('print'); window.print(); }
    else if (a === 'reset') {
      var keys = Object.keys(EX), i = (keys.indexOf(cur._ex || PRESET) + 1) % keys.length;
      cur = JSON.parse(JSON.stringify(EX[keys[i]])); cur._ex = keys[i];
      ['rel', 'g', 'me', 'topic', 'their', 'worry', 'want', 'a', 'b'].forEach(function (k) { var el = document.getElementById('hr-' + k); if (el) el.value = cur[k]; });
      render(); persist();
    }
    var g = t.getAttribute('data-g');
    if (g) { flt.g = g; [].forEach.call(document.querySelectorAll('#hr-gr button'), function (b) { b.setAttribute('aria-pressed', b === t); }); cards(); }
    var f = t.getAttribute('data-fav');
    if (f != null) { var n = +f, i2 = fav.indexOf(n); if (i2 > -1) fav.splice(i2, 1); else { fav.push(n); used('add'); } st.fav = fav; save(st); t.setAttribute('aria-pressed', fav.indexOf(n) > -1); }
    var c = t.getAttribute('data-copy-i');
    if (c != null) { copy(B[+c].yes); used('copy'); }
  });
  var qEl = document.getElementById('hr-q');
  qEl.addEventListener('input', function () { flt.q = qEl.value.trim(); cards(); });
  function cards() {
    var list = B.map(function (x, i) { x.i = i; return x; }).filter(function (x) {
      if (flt.g === 'fav') { if (fav.indexOf(x.i) < 0) return false; } else if (!flt.q && x.g !== flt.g) return false;
      if (flt.s && x.s !== flt.s) return false;
      if (flt.q && (x.no + x.yes + x.w).indexOf(flt.q) < 0) return false;
      return true;
    });
    document.getElementById('hr-count').textContent = list.length ? list.length + ' משפטים' : (flt.g === 'fav' ? 'עוד לא שמרת משפטים. לוחצים על ⭐ ליד משפט.' : 'אין משפטים במצב הזה. נסו "כל המצבים" או קבוצה אחרת.');
    document.getElementById('hr-cards').innerHTML = list.map(function (x) {
      return '<div class="hr-card"><p class="no">' + esc(x.no) + '</p><p class="yes">' + esc(x.yes) + '</p><p class="w">' + esc(x.w) + (x.src ? '<span class="src">מקור: ' + esc(x.src) + '</span>' : '') + '</p><div class="act"><button type="button" data-copy-i="' + x.i + '">📋 להעתיק</button><button type="button" data-fav="' + x.i + '" aria-pressed="' + (fav.indexOf(x.i) > -1) + '">⭐ לשמור</button></div></div>';
    }).join('');
  }
  render(); cards();
})();
