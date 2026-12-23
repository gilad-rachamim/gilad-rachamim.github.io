/* מה קרה במטבח. נוצר ע"י tools/gen_basar.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"m": "מותר", "w": "שוטפים או מנקים", "k": "צריך להכשיר כלי", "t": "תלוי בפרטים", "n": "ממתינים", "x": "נאסר, או שלא עושים"};
  var C = {"CHN": "חלב גבינה גבינות חמאה שמנת יוגורט קצפת צהובה פרמזן", "CHA": "חלבי חלבית חלביים חלביות", "BSN": "בשר עוף שניצל נקניק נקניקיות קציצה קציצות פרגית פסטרמה חמין צלי", "BSA": "בשרי בשרית בשריים בשריות", "PAR": "פרווה פרוה ירק ירקות אורז פסטה ביצה ביצים חביתה עוגה עוגות לחם חלה חלות עוגיות", "DAG": "דג דגים טונה סלמון סושי", "DROP": "נפל נפלה נפלו נשפך נשפכה נשפכו טפטף טפטפה טיפטף טפטפו שפך שפכתי נשפכים טיפה טיפת טיפות התיז נתז ניתז", "CUT": "חתכתי חתך חתכה חתכו לחתוך נחתך חיתוך פרסתי פרס", "KNIFE": "סכין סכינים", "ONION": "בצל שום פלפל חריף לימון צנון חזרת", "POT": "סיר סירים מחבת תבשיל מרק", "SPOON": "כף כפית מזלג מצקת מרית מלקחיים", "STIR": "ערבבתי ערבב ערבבה ערבבו לערבב בחשתי הפכתי הפך השתמשתי השתמשו טעמתי", "PLATE": "צלחת קערה כוס ספל קופסה קופסא קופסת מגש כלי", "LID": "מכסה כיסוי", "OVEN": "תנור אפיתי אפייה אפיה לאפות תבנית תבניות", "MICRO": "מיקרוגל מיקרו", "DISH": "מדיח", "SINK": "כיור", "SPONGE": "ספוג סקוטש סקוץ", "TABLE": "שולחן מפה", "BLEND": "בלנדר מיקסר פומפיה קוצץ מגרדת", "GRILL": "מנגל גריל", "WAIT": "כמה לחכות להמתין ממתינים מחכים חיכיתי המתנה שעות זמן", "AFTER": "אחרי לאחר", "BETWEEN": "בין", "KID": "ילד ילדה ילדים תינוק בן בת", "NURSE": "מניקה הנקה מעוברת בהריון חולה", "TEETH": "שיניים שן גשר", "TASTE": "טעמתי טעם טעמה לעסתי ליקקתי טיפה רוטב", "BREAD": "לחם לחמניות לחמנייה חלה חלות בצק", "OIL": "שמן טיגון צ'יפס ציפס צ.יפס מטוגן", "REST": "מסעדה מסעדת פיצרייה פיצריה", "SOY": "סויה שקדים צמחי טופו", "SHOK": "שוקולד גלידה מרגרינה"};
  var ITEMS = [["כמה ממתינים בין בשר לחלב",[["BSN","BSA"],["CHN","CHA","BETWEEN"],["WAIT","AFTER"]],["AFTER_CH","DROP","POT","PLATE","SPOON","KNIFE","OVEN","MICRO","DISH","TABLE","KID","NURSE","TEETH","DAG","SINK","SPONGE","GRILL"],"n","אחרי בשר, וגם אחרי עוף: שש שעות, וכך נהגו רוב יוצאי מרוקו בלי הבדל בין עוף לבשר. יוצאי מוגאדור שנהגו שלוש שעות במשפחה יכולים להמשיך בכך.","https://ravazriel.co.il/shela-36775.html",1],["אחרי חלב, כמה מחכים לבשר",[["AFTER_CH"]],[],"m","אין מגבלת זמן. שוטפים את הפה ואפשר לאכול בשר.","https://ravazriel.co.il/shela-33598.html",3],["גבינה, גם צהובה או קשה, ואחריה בשר",[["CHEESE"],["AFTER_CH"]],["PLATE","KNIFE","PAR","POT","DROP","OVEN"],"m","לפי מרן אין צורך להמתין גם אחרי גבינה קשה: שוטפים את הפה, אוכלים משהו, ואפשר לאכול בשר.","https://ravazriel.co.il/t-04.01.03.html#q20163",4],["דג אחרי בשר",[["DAG"],["BSN","BSA"]],["CHN","CHA"],"w","אין צורך להמתין זמן. מחליפים או מנקים את הסכו\"ם ואפשר לאכול מיד. לא אוכלים דג ובשר יחד.","https://ravazriel.co.il/t-04.01.03.html#q39293",2],["דג עם חלב או גבינה",[["DAG"],["CHN","CHA"]],[],"m","חכמי מרוקו שדנו בזה התירו לגמרי, וכך ראוי להורות.","https://ravazriel.co.il/shela-43328.html",2],["טעמתי מעט רוטב בשרי",[["TASTE"],["BSN","BSA"]],["DROP","PAR","CHN","CHA"],"n","אם בלעתם רוטב של בשר או עוף, גם מעט, אתם בשריים וממתינים כמו אחרי בשר.","https://ravazriel.co.il/t-04.01.04.html#q40199",2],["תבשיל של בשר, או מאכל שבושל עם בשר",[["POT","PAR"],["BSN"],["AFTER","WAIT"]],["CUT","DROP"],"n","תבשיל של בשר, כמו תפוח אדמה ממרק עוף, נחשב כבשר ממש, וממתינים אחריו לפני חלב.","https://ravazriel.co.il/t-04.01.04.html#q33225",2],["ילד ושש שעות",[["KID"],["BSN","BSA","WAIT"],["CHN","CHA","WAIT","SHOK","AFTER"]],["PLATE","POT"],"t","לא מונעים מילדים את מה שהם זקוקים לו בגלל ההמתנה, ואפשר לתת להם לכתחילה ארוחת ערב חלבית. ילד גדול שכבר שם לב לזמנים, נוהגים בו כמבוגר.","https://ravazriel.co.il/shela-37330.html",3],["מניקה, מעוברת או חולה",[["NURSE"],["BSN","BSA","CHN","CHA","WAIT"]],[],"t","אישה מניקה מחכה שש שעות כמו אדם רגיל. חולה, או כל מקרה של צורך רפואי: שאלו רב.","https://ravazriel.co.il/t-04.01.09.html#q6576",4],["בשר שנתקע בין השיניים",[["TEETH"],["BSN","BSA","CHN","WAIT"]],[],"w","שש השעות נספרות מסוף האכילה. לפני מאכל חלבי מוציאים את מה שנתקע. מי שבלע חתיכה קטנה שהייתה תקועה לא צריך לספור מחדש.","https://ravazriel.co.il/shela-40665.html",4],["צ'יפס או טיגון בשמן של בשר",[["OIL"],["BSN","BSA","REST"]],["DROP","CUT"],"t","אם מרגישים בו טעם בשר, הוא בשרי וממתינים אחריו שש שעות. אם לא מרגישים טעם, אינכם בשריים. כשמתכננים מראש לאכול אותו עם חלב: שאלו רב.","https://ravazriel.co.il/shela-39338.html",3],["טופו, או תחליף בשר, ממטבח בשרי",[["SOY"],["REST","BSN","BSA"]],["DROP","CUT","SPOON","STIR"],"t","לא אוכלים את המנה עם חלב. לגבי שש שעות: טועמים, ואם יש טעם בשר ממתינים, ואם לא, אין צורך.","https://ravazriel.co.il/t-04.01.05.html#q34344",2],["חלב סויה בכלי בשרי",[["SOY"],["PLATE","POT"],["BSA","BSN"]],[],"w","חלב סויה הוא פרווה. אם אכלו קורנפלקס חלבי עם חלב סויה בקערה בשרית, שוטפים את הקערה וזה מספיק.","https://ravazriel.co.il/t-04.02.02.07.html#q39099",4],["נפל חלב לסיר או לתבשיל בשרי",[["DROP"],["CHN"],["BSA","BSN"],["POT"]],["CHA"],"t","טיפה אחת לתוך סיר שיש בו תבשיל: יש בתבשיל פי שישים ממנה, והוא נשאר כפי שהיה; את הסיר מנקים. כמות גדולה של חלב, או מעט אוכל בסיר: התבשיל והסיר עלולים להיאסר. אם זה נפל על הדופן מבחוץ, או שהסיר היה ריק: שאלו רב ותארו היכן ומתי.","https://ravazriel.co.il/t-04.02.01.03.html#q37791",6],["חלב, חמאה או גבינה בסיר או במחבת בשרית",[["CHN"],["BSA"],["POT","PLATE"]],["DROP","PAR","SOY","SPOON","KNIFE","OVEN","MICRO","DISH","SINK","SPONGE","TABLE","CHA","BLEND"],"k","אם החלבי התחמם בתוך הכלי הבשרי (למשל חמאה שהמיסו במחבת), את הכלי צריך להגעיל. כשהכלי לא היה בן יומו, האוכל החלבי מותר. כלי בן יומו: שאלו רב על האוכל. אם הכל היה קר ונקי, שאלו רב או ראו את התשובה.","https://ravazriel.co.il/shela-46659.html",4],["מאכל פרווה שבושל בסיר בשרי, ואוכלים עם חלבי",[["PAR"],["POT"],["BSA"],["CHN","CHA"]],["DROP","SPOON","KNIFE","OVEN","MICRO"],"m","סיר שלא בן יומו: מותר, גם לכתחילה. סיר בן יומו: לא מתכננים מראש לבשל בו פרווה כדי לאכול עם חלב, אבל אם כבר בישלו, מותר לאכול.","https://ravazriel.co.il/t-04.02.03.03.html#q41438",5],["מאכל פרווה שבושל בסיר חלבי, ואוכלים עם בשר",[["PAR"],["POT"],["CHA"],["BSN","BSA"]],["DROP","SPOON","KNIFE","OVEN","MICRO"],"m","סיר שלא בן יומו: מותר, גם לכתחילה. סיר בן יומו: לא מתכננים מראש לבשל בו פרווה כדי לאכול עם בשר, אבל אם כבר בישלו, מותר לאכול.","https://ravazriel.co.il/shela-43529.html",5],["טיפות חלב על סיר בשרי ריק או בכיור",[["DROP"],["CHN","CHA"],["SINK"],["BSA","BSN"]],[],"w","כמה טיפות חלב חם שנפלו תוך כדי מזיגה מעל הכיור אל סיר בשרי נקי: אין צורך להכשיר את הסיר, רק לנקות אותו.","https://ravazriel.co.il/t-04.02.04.05.html#q35241",8],["מרק בשרי טפטף על כלי חלבי",[["DROP"],["BSN","BSA"],["CHA"],["PLATE","POT"]],[],"t","טפטף מכף על מחבת חלבית אחרי שכיבו את האש, ויש ספק אם היה חם: מספיקה שטיפה. אם שפכו נוזל חם ממש לתוך כלי חלבי, או שהיה על האש: שאלו רב.","https://ravazriel.co.il/t-04.02.02.10.html#q44667",6],["כף בשרית בתבשיל או במאכל חלבי, או להפך",[["SPOON"],["BSA","BSN"],["CHA","CHN"]],["KNIFE","DROP"],"t","אם הכף והסיר נקיים ולא בני יומם והמאכל פרווה: זה לא משפיע על כלום. אם הכף נגעה במאכל חם של המין השני: את הכף צריך להכשיר, והמאכל מותר כשהכף לא הייתה בת יומה. אם הכף נגעה במאכל רק בתוך צלחת: שטיפה מספיקה. כף בת יומה: שאלו רב.","https://ravazriel.co.il/t-04.02.02.03.html#q44899",5],["ערבבתי תבשיל פרווה בכף של המין השני",[["SPOON"],["PAR"],["BSA","CHA"]],["BSN","CHN"],"m","סיר או מחבת וכף שאינם בני יומם, והתבשיל פרווה: זה לא משפיע על הכף, על הסיר או על התבשיל. אם אחד מהכלים בן יומו: שאלו רב.","https://ravazriel.co.il/t-04.02.03.04.html#q41244",6],["אכלתי מרק בשרי בכף חלבית",[["SPOON"],["CHA"],["BSN"]],["PAR","DROP"],"t","אם הכף נגעה במרק רק בצלחת ולא בסיר: מספיקה שטיפה. אם נכנסה לסיר החם: את הכף צריך להכשיר.","https://ravazriel.co.il/t-04.02.02.04.html#q44588",6],["חתכתי בצל, שום או חריף בסכין בשרית או חלבית",[["ONION"],["KNIFE","CUT"],["BSA","CHA","BSN","CHN"]],[],"t","סכין שהשתמשו בה ב-24 השעות האחרונות באוכל חם של בשר או חלב: החריף שנחתך נחשב בשרי או חלבי, ולא אוכלים אותו עם המין השני. סכין נקייה שאינה בת יומה: הבצל נשאר פרווה. על הסכין עצמה אין השפעה.","https://ravazriel.co.il/shela-43425.html",7],["סכין פרווה על קרש בשרי או חלבי",[["ONION","CUT"],["KNIFE"],["PAR"],["BSA","CHA"]],["BSN","CHN"],"m","כשהקרש נקי זה לא משפיע על הסכין ולא על מה שנחתך. הם נשארים פרווה.","https://ravazriel.co.il/t-04.02.02.06.html#q40556",5],["טיגנתי בצל או ירק בסיר נקי שלא בן יומו",[["ONION"],["POT"],["CHA","BSA"]],["KNIFE","CUT"],"t","כשעברו 24 שעות מאז שבישלו בסיר בשר או חלב, גם דבר חריף נשאר פרווה. אם הסיר בן יומו: שאלו רב.","https://ravazriel.co.il/t-04.02.02.06.html#q42653",3],["סכין בשרית חתכה גבינה (או להפך)",[["KNIFE","CUT"],["CHN","CHA"],["BSA","BSN"]],["ONION"],"t","גבינה קרה וסכין נקייה: מספיקה שטיפה לסכין ולקרש. אם משהו היה חם (למשל פסטה חמה ברוטב חלבי שנשפכה על סכין בשרית): המאכל מותר לפי המקרה, והסכין טעונה הכשרה.","https://ravazriel.co.il/t-04.02.02.05.html#q33563",3],["אוכל בשרי ואוכל חלבי באותו תנור",[["OVEN"],["BSA","BSN"],["CHA","CHN"]],["PAR"],"t","אפשר להשתמש בתנור אחד, אבל לא יחד: בין שימוש לשימוש מנקים, מחליפים תבניות (תבניות נפרדות לבשר ולחלב) ומפעילים על חום גבוה כחצי שעה. אין צורך להמתין 24 שעות. אם כבר אפו על אותה תבנית בלי לחמם ביניהם: זו בעיה, שאלו רב לפני שאוכלים.","https://ravazriel.co.il/shela-21481.html",3],["עוגה או מאכל פרווה בתנור בשרי או חלבי",[["OVEN"],["PAR"]],["DROP"],"m","תנור נקי: המאכל נשאר פרווה, גם אם הכינו בו קודם בשר או חלב. בתבנית חד פעמית על משטח נקי: אפשר לאכול עם חלבי ועם בשרי. על התבנית של התנור עצמה: תלוי בה, שאלו רב.","https://ravazriel.co.il/shela-21481.html",3],["חימום במיקרוגל: בשרי וחלבי",[["MICRO"]],["PAR"],"t","אפשר מיקרוגל אחד לשניהם, בזה אחר זה, כשהמשטח נקי והאוכל בתוך כלי. מייחדים כיסוי לחלבי וכיסוי לבשרי. אם חיממו בשר בכלי חלבי או בכיסוי הלא נכון: זה יכול לאסור, ראו \"חיממתי עוף בצלחת חלבית\".","https://ravazriel.co.il/shela-27454.html",2],["חיממתי במיקרוגל בשר בכלי חלבי (או להפך)",[["MICRO"],["BSN","BSA"],["CHA","CHN"],["PLATE","LID"]],["PAR"],"k","כלי שאינו בן יומו: האוכל מותר, והכלי צריך הגעלה. כלי בן יומו: גם האוכל אסור. כיסוי לא נכון: תלוי מתי השתמשו בו לאחרונה, שאלו רב.","https://ravazriel.co.il/t-04.02.02.07.html#q46058",6],["מאכל פרווה במיקרוגל או בקופסה בשרית",[["MICRO"],["PAR"],["BSA","CHA"]],[],"t","בקופסה נקייה: המאכל פרווה לגמרי. עם כיסוי בשרי מתייחסים אליו כאל בשרי.","https://ravazriel.co.il/t-04.02.01.05.html#q40898",4],["מדיח כלים: בשרי וחלבי",[["DISH"]],[],"t","אם הכלים נכנסים בלי שאריות אוכל דבוקות: מותר. בשמנונית זה תלוי במדיח (אם הסבון נכנס לפני המים החמים, מותר). אם בטעות הפעילו מדיח עם שניהם: בדיעבד אין להחמיר.","https://ravazriel.co.il/shela-45624.html",5],["כיור אחד לבשרי ולחלבי",[["SINK"]],["DROP"],"m","אפשר לשטוף כרגיל. נזהרים לא להשאיר כלים בשריים וחלביים עם שאריות אוכל 24 שעות, ולא לשפוך שאריות חמות לכיור שיש בו כלים מהמין השני.","https://ravazriel.co.il/shela-38749.html",2],["שטפתי כלי בספוג של המין השני",[["SPONGE"]],[],"m","במים קרים ובכלי נקי, שטיפה בספוג של המין השני לא אוסרת. אם המים היו רותחים או שיש על הספוג שאריות אוכל: שאלו רב.","https://ravazriel.co.il/t-04.05.03.html#q45299",3],["בשר וחלב על אותו שולחן",[["TABLE"]],[],"t","שניים שאוכלים בשר וחלב בשולחן אחד: אם אין אחד מגיע למזון של חברו אפשר, ואם אפשר להגיע בקצת מאמץ, מסתבר שזה בעייתי. סימן מזכיר מועיל.","https://ravazriel.co.il/t-04.02.04.06.html#q44775",3],["בלנדר, מיקסר או פומפיה של המין השני",[["BLEND"]],["OVEN"],"t","כלי נקי שעובדים בו בקר: אין בעיה, למשל גזר שגורד בפומפיה חלבית אוכלים בארוחה בשרית. אם היה חם או שהיו בו שאריות: שאלו רב.","https://ravazriel.co.il/t-04.02.03.09.html#q10678",3],["מאכל פרווה על מנגל בשרי",[["GRILL"]],[],"t","אם המנגל לא נקי במקום שבו היה המאכל, יש סבירות גבוהה שיש בו טעם בשר. רשת נקייה: אין להחמיר. ריח וצלייה יחד: שאלו רב.","https://ravazriel.co.il/t-04.02.03.07.html#q37915",3],["לחם או מאפה חלבי",[["BREAD"],["CHN","CHA"]],["DROP"],"x","לא לשים בבצק חלב כשהלחם נראה כלחם רגיל, ואם נעשה כך לא אוכלים אותו. מותר בכמות קטנה שנאכלת כולה באותה סעודה, או בצורה שניכר שהוא חלבי.","https://ravazriel.co.il/shela-1725.html",3]];
  var WORDS = {};
  Object.keys(C).forEach(function (k) { C[k].split(' ').forEach(function (w) { (WORDS[w] = WORDS[w] || []).push(k); }); });
  /* מילים שמוציאות את המקרה מתחום הכלי */
  var OUT = ['פסח', 'שבת', 'גוי', 'נוכרי', 'טרף', 'טרפה', 'נבלה', 'חזיר', 'חמץ', 'טבילה', 'להטביל', 'כשרות', 'הכשר'];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[׳״"?!.,()\-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && 'הוב'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 3 && 'למשכ'.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && 'וש'.indexOf(w.charAt(0)) >= 0 && 'הבלמ'.indexOf(w.charAt(1)) >= 0) f.push(w.slice(2));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function concepts(q) {
    var ws = norm(q).split(' '), got = {}, chAt = -1, afterAt = -1;
    ws.forEach(function (w, i) {
      var hit = null;
      forms(w).some(function (x) { if (WORDS.hasOwnProperty(x)) { hit = WORDS[x]; return true; } return false; });
      if (!hit) return;
      hit.forEach(function (k) { got[k] = true; });
      if (hit.indexOf('AFTER') >= 0 && afterAt < 0) afterAt = i;
    });
    /* "אחרי חלב/גבינה ... בשר" */
    if (afterAt >= 0) {
      var next = ws[afterAt + 1] || '', two = next + ' ' + (ws[afterAt + 2] || '');
      var isCh = function (w) { return forms(w).some(function (x) { return /^(חלב|חלבי|גבינה|גבינות)$/.test(x); }); };
      if (isCh(next) || (/מאכל|ארוחה|אוכל|אכילת/.test(two) && two.split(' ').some(isCh))) got.AFTER_CH = true;
    }
    if (ws.some(function (w) { return forms(w).some(function (x) { return x === 'גבינה' || x === 'צהובה' || x === 'גבינות'; }); })) got.CHEESE = true;
    return got;
  }
  function find(q) {
    var got = concepts(q), ws = norm(q).split(' ');
    var out = ws.some(function (w) { return forms(w).some(function (x) { return OUT.indexOf(x) >= 0; }); });
    if (out) return [];
    var res = [];
    ITEMS.forEach(function (it, idx) {
      var ok = it[1].every(function (group) { return group.some(function (k) { return got[k]; }); });
      if (!ok || it[2].some(function (k) { return got[k]; })) return;
      res.push({ it: it, s: it[6] * 10 + it[1].length, idx: idx });
    });
    res.sort(function (a, b) { return b.s - a.s || a.idx - b.idx; });
    if (!res.length) return [];
    var top = res[0].s;
    return res.filter(function (r) { return top - r.s <= 12; }).slice(0, 3).map(function (r) { return r.it; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES, concepts: concepts };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-basar]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-bs="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'bs-item');
    c.appendChild(el('p', 'bs-name', it[0]));
    c.appendChild(el('p', 'g49-out bs-' + it[3], CODES[it[3]]));
    c.appendChild(el('p', 'g49-note', it[4]));
    var p = el('p', 'g49-note');
    p.appendChild(link(it[5], 'לתשובת הרב המלאה', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q, found) {
    var c = el('div', 'bs-item');
    if (!found) {
      c.appendChild(el('p', 'g49-out bs-q', 'שאלו רב'));
      c.appendChild(el('p', 'g49-note', 'לא מצאנו פסק ברור למקרה הזה. אל תנחשו: שלחו את המקרה לרב. כדאי לכתוב מה נגע במה, אם היה חם, ומתי השתמשו בכלי לאחרונה.'));
    } else {
      c.appendChild(el('p', 'g49-note', 'המקרה שלכם שונה? יש פרט שלא כתוב כאן?'));
    }
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, ' + q), 'שאלו את הרב בוואטסאפ', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q.length > 2) {
      list.forEach(function (it) { res.appendChild(card(it)); });
      res.appendChild(ask(input.value.trim(), list.length));
    }
    if (list[0]) text = list[0][0] + ': ' + list[0][4] + '\n(לפי הרב שאול עזריאל) https://hakelim.com/kodesh/basar-vechalav/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-bs-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-bs-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'הועתק'; }, function () { msg.textContent = 'לא הצלחנו להעתיק. סמנו והעתיקו ידנית.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
