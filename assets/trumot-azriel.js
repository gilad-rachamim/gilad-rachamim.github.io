/* תרומות ומעשרות: כותבים פרי, ירק או מצב. נוצר ע"י tools/gen_trumot.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var BLESS = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהַפְרִישׁ תְּרוּמוֹת וּמַעַשְׂרוֹת';
  var CODES = {"b":"מפרישים, בברכה","s":"מפרישים, בלי ברכה","d":"מפרישים. ודאי שלא הופרש: בברכה. ספק: בלי ברכה","n":"לא צריך להפריש","c":"תלוי. קראו את הפירוט","q":"שאלו רב"};
  var SOURCES = [{"id":"shuk","name":"נקנה בשוק או בחנות בלי השגחה","words":["שוק","בשוק","מהשוק","דוכן","ירקן","מהירקן","בלי","ללא","קניתי"],"code":"s","note":"לפי הרב, בימינו לא בטוח שרוב הפירות שבשוק מעושרים, ולכן עד שלא יתברר מפרישים בלי ברכה.","urls":["https://ravazriel.co.il/shela-46483.html","https://ravazriel.co.il/shela-46423.html"],"pn":["same","כשמתעורר ספק אם הפירות מעושרים מפרישים הכול בלי ברכה. מעשר ראשון ומעשר עני אין חובה לתת ללוי ולעני, את התרומות מניחים עטופות בפח ואת המעשר השני פודים על פרוטה.","https://ph.yhb.org.il/17-08-13/"]},{"id":"hechsher","name":"חנות עם תעודת השגחה","words":["השגחה","תעודה","תעודת","הכשר","כשרות","סופר","בסופר","מהסופר"],"code":"c","note":"ירקות ארוזים, כמו של חסלט, שכתוב עליהם שהופרשו תרומות ומעשרות: אין צורך להפריש. על תוצרת בתפזורת בחנות עם תעודה לא מצאנו תשובה מפורשת של הרב: בדקו שהתעודה תקפה ושכתוב בה שהופרשו, ובספק שאלו רב.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q30033"],"pn":["same","בחנות עם תעודת כשרות התרומות והמעשרות כבר מופרשים, ולכן עדיף לקנות בה. בפירות וירקות מחנות שלא ידוע שמפרישים בה, יש לברר, ואם לא הפרישו, מפרישים (17-38-09).","https://ph.yhb.org.il/17-02-11/"]},{"id":"mine","name":"מהעץ או מהגינה שלי, והכנסתי הביתה","words":["גינה","מהגינה","בגינה","גינתי","חצר","מהחצר","בחצר","שלי","מהעץ"],"code":"b","note":"תוצרת מהחצר שלכם שלא הופרשה: מפרישים מעט יותר מאחוז, כל מין על מינו, ומברכים לפני ההפרשה.","urls":["https://ravazriel.co.il/shela-43115.html","https://ravazriel.co.il/shela-35563.html"],"pn":["same","כשברור שלא הופרש, מפרישים בברכה מעט יותר מאחוז לתרומות, וקובעים מקום למעשרות. בספק מפרישים בלי ברכה.","https://ph.yhb.org.il/17-10-01/"]},{"id":"tree","name":"אוכלים פרי אחד בכל פעם ליד העץ","words":["תחת","מתחת","אחד"],"code":"n","note":"אכילת עראי: קוטפים פרי אחד, אוכלים אותו ליד העץ, ורק אחרי שסיימו קוטפים עוד אחד. קטפתם יותר מאחד, או הכנסתם הביתה (ומסתבר שגם לרכב): חייבים להפריש. ברימון ובענבים כל גרגר נחשב פרי, ולכן רימון או אשכול שלם חייבים.","urls":["https://ravazriel.co.il/shela-1156.html","https://ravazriel.co.il/shela-43077.html","https://ravazriel.co.il/t-04.10.01.03.html#q43165"],"pn":["differ","בחצר שמורה מותר לאכול בלי להפריש רק פרי אחד קטן שנאכל בבת אחת, כמו ענב או תאנה. פרי גדול כמו תפוח, או שני פירות קטנים, חייבים כבר בקטיפה; מי שעלה על העץ רשאי לאכול שם עראי, כל עוד לא ירד לחצר.","https://ph.yhb.org.il/17-08-08/"]},{"id":"katif","name":"קטיף עצמי בשדה","words":["קטיף","בקטיף","קטפנו"],"code":"s","note":"מפרישים לפני שאוכלים, גם בשדה, ובלי ברכה, כי לפי הרב יש בהפרשה הזו כמה ספקות. אפשר לקטוף כמות, להפריש ולאכול, וכך כמה פעמים. אי אפשר לאכול תוך כדי הקטיף בלי להפריש. אם בעל השדה כבר הפריש, אין צורך.","urls":["https://ravazriel.co.il/shela-43079.html","https://ravazriel.co.il/shela-9169.html"],"pn":["none","",""]},{"id":"gift","name":"מתנה משכן או מקרוב, מגינה פרטית","words":["מתנה","שכן","משכן","חבר","מחבר","קיבלתי","קיבלנו","קרוב","הביאו"],"code":"d","note":"כל מי שמקבל תוצרת מגינה פרטית צריך לבדוק אם הופרשה, או להפריש מעצמו מספק (בלי ברכה). כשוודאי שלא הופרש, מברכים.","urls":["https://ravazriel.co.il/t-04.10.01.06.html#q41122","https://ravazriel.co.il/t-04.10.01.06.html#q25507"],"pn":["same","כשיש ספק אם הופרשו מפרישים בלי ברכה, ואת מתנות הממון (מעשר ראשון ועני) אין חובה לתת. מי שנתן לחברו טבל בטעות ולא יכול להודיע לו, מפריש עליו משלו (17-09-03).","https://ph.yhb.org.il/17-08-13/"]},{"id":"pot","name":"עציץ נקוב או אדנית במרפסת","words":["אדנית","באדנית","מרפסת","במרפסת","נקוב"],"code":"b","note":"עציץ נקוב חייב כמו כל ירק. גם באדנית במרפסת מקורה מפרישים בברכה.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q45768","https://ravazriel.co.il/t-04.10.01.05.html#q40405"],"pn":["same","עציץ נקוב דינו כקרקע, ומפרישים. לגבי גידול בתוך בית הספר מורה להפריש בלי ברכה. על מרפסת מקורה במפורש אין בו פסק.","https://ph.yhb.org.il/17-08-12/"]},{"id":"potin","name":"עציץ לא נקוב בתוך הבית","words":["עציץ","בעציץ","בית","בבית"],"code":"q","note":"בעבר ענה הרב שגם עציץ שאינו נקוב חייב מדרבנן, ובתשובה מאוחרת כתב שיש הבדל בין עציץ נקוב ללא נקוב. לכן שאלו רב.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q46644","https://ravazriel.co.il/shela-30260.html"],"pn":["differ","הספר מכריע: ממה שגדל בתוך בית מפרישים בלי ברכה, כי נחלקו אם חייבו אותו חכמים. גם כשהעציץ אינו נקוב אין להקל בכך; מחוץ לבית, עציץ שאינו נקוב חייב מדברי חכמים, בברכה.","https://ph.yhb.org.il/17-08-12/"]},{"id":"water","name":"גידול בכוס מים","words":["מים","במים","כוס","בכוס"],"code":"c","note":"בתשובה על ירקות בכוס מים הורה הרב להפריש בלי ברכה מצד הספק. בתשובה מאוחרת, על גינה הידרופונית במרפסת מקורה, כתב שיש בזה מחלוקת והרבה צדדים לומר שלא צריך להפריש, ומי שרוצה יפריש בלי ברכה.","urls":["https://ravazriel.co.il/t-04.10.03.09.html#q42744","https://ravazriel.co.il/t-04.10.01.05.html#q12393"],"pn":["differ","בגידולי מים נחלקו אם חייבים, ולמעשה מפרישים בלי ברכה. נבטים שגדלו מזרעים פטורים.","https://ph.yhb.org.il/17-08-12/"]},{"id":"goy","name":"נכרי גידל וקטף","words":["נכרי","מנכרי","גוי","מגוי","ערבי","מערבי","דרוזי"],"code":"n","note":"תוצרת שנכרי גידל וקטף אין בה חיוב. אם יהודי גידל, צריך להפריש גם כשקניתם מנכרי. קניתם מנכרי ולא ידוע מי גידל: מספק אין צורך להפריש.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q6516","https://ravazriel.co.il/t-04.10.01.02.html#q41156","https://ravazriel.co.il/t-04.10.01.01.html#q20984"],"pn":["same","קרקע של נכרי שהנכרי גם גמר בה את איסוף הפירות פטורה. אם ישראל גמר את המלאכה חייבים. בשדה של יהודי שפועלים נכרים קטפו עדיין חייבים מדרבנן.","https://ph.yhb.org.il/17-08-10/"]},{"id":"chul","name":"תוצרת שגדלה בחוץ לארץ","words":["חול","חוץ","מיובא","מיובאים","לארץ","ייבוא"],"code":"n","note":"אין תרומות ומעשרות בתוצרת שגדלה בחוץ לארץ.","urls":["https://ravazriel.co.il/shela-30663.html"],"pn":["same","פטורים כשגמר המלאכה היה בחוץ לארץ. אם נגמרה בארץ חייבים מדרבנן, ולמעשה רק כשגדלו בשדה של יהודי. בשדה של גוי פטורים.","https://ph.yhb.org.il/17-08-09/"]},{"id":"hefker","name":"הפקר ממש, בלי בעלים","words":["הפקר","מהפקר"],"code":"n","note":"פטור רק בהפקר ממש: אין בעלים ואף אחד לא מטפל. ענפים היוצאים לרשות הרבים מעץ שלכם חייבים.","urls":["https://ravazriel.co.il/shela-46512.html","https://ravazriel.co.il/shela-34195.html"],"pn":["same","הפקר לכל אדם פטור. הפקר לעניים בלבד אינו הפקר. מי שמפקיר את פירותיו עושה זאת בפני שלושה, בתוך זמן ההפקר המועיל. זורע בשדה הפקר שהיבול שלו חייב.","https://ph.yhb.org.il/17-08-03/"]},{"id":"public","name":"מגינה ציבורית","words":["ציבורית","ציבורי","עירייה","העירייה"],"code":"c","note":"אם העירייה מתירה לקטוף בלי הגבלה, פטור. אחרת מסתבר שחייבים, וצריך גם לברר שמותר לקטוף בכלל, כי עצים אלה נטעו לנוי.","urls":["https://ravazriel.co.il/t-04.10.01.01.html#q20866","https://ravazriel.co.il/t-04.10.01.01.html#q44890"],"pn":["same","עצי נוי בגינה של עירייה או עמותה פטורים כשמותר לכל אדם לקטוף בלי הגבלה. אם זה לא ברור, יודיעו לשלושה שהפירות הפקר, ואז פטורים בלי ספק.","https://ph.yhb.org.il/17-08-03/"]}];
  var ITEMS = [{"name":"עשב שלא נאכל (שיבא, לואיזה, לימונית)","words":["שיבא","שיבה","לואיזה","לימונית","מליסה"],"kind":"veg","code":"n","note":"עשבים שלא נאכלים, רק נותנים טעם ומוציאים אותם: פטורים.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q43373","https://ravazriel.co.il/t-04.10.01.04.html#q16662"],"pn":["same","תבלין שנותן רק טעם, ריח או צבע ואינו נאכל בפני עצמו פטור. ירקות שרגילים לאכול (כמו פטרוזיליה) חייבים, וגם המרק שבושלו בו.","https://ph.yhb.org.il/17-08-02/"]},{"name":"עלי דפנה","words":["דפנה"],"kind":"veg","code":"n","note":"לא נאכלים בפני עצמם, ולכן אין צורך להפריש.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q11420"],"pn":["same","עלים שמשמשים לטעם בלבד ואינם נאכלים בפני עצמם פטורים. הספר לא מזכיר דפנה בשמה.","https://ph.yhb.org.il/17-08-02/"]},{"name":"עלי גפן","words":["גפן"],"kind":"veg","code":"n","note":"המנהג הרווח לפטור עלי גפן.","urls":["https://ravazriel.co.il/t-04.10.01.04.html#q37205"],"pn":["same","פטורים גם כשנקטפו לאכילה כעטיפה למילוי, כי בדרך כלל אינם נחשבים מאכל.","https://ph.yhb.org.il/17-08-02/"]},{"name":"פטריות","words":["פטריה","פטריות"],"kind":"veg","code":"n","note":"פטריות פטורות מתרומות ומעשרות.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q19494"],"pn":["same","פטריות פטורות כי אינן גדלות מהקרקע.","https://ph.yhb.org.il/17-08-01/"]},{"name":"רוזמרין","words":["רוזמרין"],"kind":"veg","code":"c","note":"כשאוכלים אותו: מפרישים. כשמניחים אותו רק לטעם ולא אוכלים: פטור.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q19456"],"pn":["same","תבלין שמשמש לטעם, לריח או לצבע בלבד פטור, ועלים שרגילים לאכול כצורתם, למשל בסלט, חייבים. הספר מביא כלל זה בלי להזכיר רוזמרין בשמו.","https://ph.yhb.org.il/17-08-02/"]},{"name":"מרווה","words":["מרווה"],"kind":"veg","code":"","note":"משמשת גם כתבלין, ולכן חייבת גם כששמים אותה רק בתה.","urls":["https://ravazriel.co.il/shela-46395.html"],"pn":["none","",""]},{"name":"נענע","words":["נענע"],"kind":"veg","code":"","note":"הרבה אוכלים את העלים, ולכן מפרישים. מי שלעולם לא אוכל את העלים ורק שם אותם לטעם, למשל בתה, לא צריך להפריש.","urls":["https://ravazriel.co.il/shela-46395.html","https://ravazriel.co.il/t-04.10.01.04.html#q30257"],"pn":["same","נענע ששתלו לאכילה חייבת, ונענע ששתלו רק כדי לתת טעם במשקה פטורה. בספק מפרישים בלי ברכה.","https://ph.yhb.org.il/17-08-02/"]},{"name":"אתרוג","words":["אתרוג","אתרוגים"],"kind":"etrog","code":"c","note":"אתרוג שנקטף או נקנה סתם לאכילה חייב כמו כל פרי. אתרוג שקניתם ממקום מסודר לפני סוכות: לא צריך להפריש, כי בוודאי הפרישו ממנו לפני החג.","urls":["https://ravazriel.co.il/shela-38971.html","https://ravazriel.co.il/t-04.10.01.08.html#q40547"],"pn":["same","אתרוג חייב בתרומות ומעשרות, ואם לא הופרשו הוא גם פסול למצווה. שנת המעשר שלו נקבעת לפי זמן הקטיף, וראש השנה שלו בט\"ו בשבט (17-08-05).","https://ph.yhb.org.il/13-04-12/"]},{"name":"זיתים ושמן","words":["זית","זיתים","שמן"],"kind":"fruit","code":"","note":"שמן זית מעשרים כמו כל פרי. בבית בד מפרישים מהשמן לפי הסידור.","urls":["https://ravazriel.co.il/t-04.10.01.05.html#q16845","https://ravazriel.co.il/shela-2979.html"],"pn":["same","בזיתים לשמן מפרישים אחרי הכנת השמן, ובזיתים כבושים בסוף הכבישה. לא מפרישים לפני גמר המלאכה, ובדיעבד אם הפריש יצא. שימו לב: הפרשה מזיתים על שמן בטלה (17-09-01, הערה 1).","https://ph.yhb.org.il/17-08-06/"]},{"name":"ענבים ויין","words":["ענב","ענבים","יין"],"kind":"fruit","code":"","note":"כשעושים יין, מפרישים מהיין, כי זה גמר מלאכת הפרי.","urls":["https://ravazriel.co.il/shela-46288.html"],"pn":["same","בענבים ליין גמר המלאכה הוא בסיום הכנת היין, ואז מפרישים. ענבים שקנו לאכילה והפרישו מהם ואחר כך עשו יין, אין צריך להפריש שוב.","https://ph.yhb.org.il/17-08-06/"]},{"name":"מיץ","words":["מיץ"],"kind":"fruit","code":"","note":"פירות שמיועדים לסחיטה: מפרישים לפני הסחיטה.","urls":["https://ravazriel.co.il/shela-39581.html"],"pn":["same","גם פרי שעושים ממנו מיץ חייב בהפרשה. הספר אינו מפרט אם להפריש לפני הסחיטה או אחריה, חוץ מיין ושמן.","https://ph.yhb.org.il/17-08-02/"]},{"name":"עלים ותבלינים שנאכלים","words":["תבלין","תבלינים","עלים","פטרוזיליה","כוסברה","שמיר","בזיליקום","זעתר"],"kind":"veg","code":"","note":"עלים שגם נאכלים חייבים.","urls":["https://ravazriel.co.il/shela-39582.html","https://ravazriel.co.il/t-04.10.01.04.html#q38939"],"pn":["same","עלים שאוכלים וניכרים במאכל חייבים. מרק שבושלו בו ירקות שרגילים לאכול חייב גם אם זרקו אותם.","https://ph.yhb.org.il/17-08-02/"]},{"name":"ירק","words":["ירק","ירקות","עגבניה","עגבניות","עגבנייה","מלפפון","מלפפונים","פלפל","פלפלים","בצל","בצלים","שום","שומים","חסה","כרוב","כרובית","ברוקולי","גזר","גזרים","תפוח","אדמה","תפוחי","בטטה","בטטות","קישוא","קישואים","חציל","חצילים","דלעת","דלורית","סלק","צנון","צנונית","קולרבי","סלרי","שומר","ארטישוק","אספרגוס","תרד","מנגולד","לפת","קוביה","במיה","שעועית","אפונה","פול","עדשים","חומוס","תירס","מלון","אבטיח","תות","תותים","תותי","שדה","פטרוזיליה","כוסברה","שמיר","בזיליקום","זעתר","נענע","מרווה","פלפלים","חריפים"],"kind":"veg","code":"","note":"","urls":[],"pn":null},{"name":"פרי","words":["פרי","פירות","תפוח","תפוחים","אגס","אגסים","לימון","לימונים","תפוז","תפוזים","קלמנטינה","קלמנטינות","מנדרינה","מנדרינות","אשכולית","אשכוליות","פומלה","פומלות","בננה","בננות","ענב","ענבים","זית","זיתים","תמר","תמרים","תאנה","תאנים","רימון","רימונים","שזיף","שזיפים","אפרסק","אפרסקים","נקטרינה","משמש","משמשים","דובדבן","דובדבנים","שסק","שסקים","אבוקדו","מנגו","פפאיה","גויאבה","גויבה","קיווי","אפרסמון","שקד","שקדים","אגוז","אגוזים","פקאן","תות","עץ","תות-עץ","פסיפלורה","ליצי","אננס","סברס","צבר","חרוב","רימונית"],"kind":"fruit","code":"","note":"","urls":[],"pn":null}];
  var FILLER = ["של","על","עם","את","לי","יש","אני","אנחנו","מה","דין","האם","צריך","להפריש","לעשר","מעשר","תרומות","ומעשרות","תרומה","הפרשה","מן","מ","ב","בלא","כן","לא","שזה","זה","הוא","היא","טרי","טריים","ביתי","ביתית","אורגני","קטן","גדול","חנות","בחנות","מחנות","עץ","גידלתי","שגדל","שגדלו","גדל","גדלים","קנוי","קנויה","ליד","אוכל","אוכלים","עלי","עלה","אדום","ירוק","לבן","שרי","חריף","חריפים","מהעציץ"];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"׳״?!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function forms(w) {
    var f = [w];
    if (w.length > 2 && /^[הובמל]/.test(w)) f.push(w.slice(1));
    if (w.length > 3 && /^(וה|מה|שה|בה)/.test(w)) f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function source(id) { return SOURCES.filter(function (s) { return s.id === id; })[0]; }
  // מזהה תוצרת ומצב מתוך הטקסט. unknown = מילים שלא מוכרות
  function parse(q) {
    var item = null, src = '', unknown = [], ws = norm(q).split(' ').filter(Boolean);
    var text = ' ' + ws.join(' ') + ' ';
    var forced = /( בלי | ללא )[^ ]*(השגחה|תעודה|תעודת|הכשר|כשרות)/.test(text) ? 'shuk'
      : /(לא נקוב|שאינו נקוב)/.test(text) ? 'potin'
      : /(חוץ לארץ|מחול)/.test(text) ? 'chul' : '';
    ws.forEach(function (w) {
      var found = false;
      ITEMS.forEach(function (it) {
        if (inList(w, it.words)) { found = true; if (!item) item = it; }
      });
      SOURCES.forEach(function (s) {
        if (inList(w, s.words)) { found = true; if (!src) src = s.id; }
      });
      if (!found && w.length > 1 && !inList(w, FILLER) && !(forced && ['נקוב', 'שאינו', 'חוץ', 'לארץ', 'מחול'].indexOf(w) >= 0)) unknown.push(w);
    });
    return { item: item, src: forced || src, unknown: unknown };
  }
  // פסק: q = טקסט חופשי, picked = מצב שנבחר ברשימה
  function decide(q, picked) {
    var p = parse(q), id = picked || p.src, it = p.item;
    if (p.unknown.length) return { code: 'q', name: norm(q), note: 'לא מצאנו תשובה ברורה של הרב על "' + p.unknown.join(' ') + '". כתבו שם של פרי או ירק, בחרו מאיפה הגיע, או שאלו את הרב.', urls: [] };
    if (it && it.code === 'n') return { code: 'n', name: it.name, note: it.note, urls: it.urls, kind: it.kind, pns: [it.pn] };
    if (!id) return it ? { code: '', name: it.name, note: 'בחרו מאיפה הגיעה התוצרת.', urls: [], kind: it.kind, pns: it.note ? [it.pn] : [] } : null;
    var s = source(id), notes = [s.note], urls = s.urls.slice(), code = s.code;
    if (it) {
      if (it.note) { notes.unshift(it.note); urls = it.urls.concat(urls); }
      if (it.code === 'c' && code !== 'n' && code !== 'q') code = 'c';
    }
    return { code: code, name: (it ? it.name + ', ' : '') + s.name, note: notes.join(' '), urls: urls, kind: it ? it.kind : 'veg', src: id, pns: [it && it.note ? it.pn : null, s.pn] };
  }
  if (typeof module !== 'undefined') module.exports = { parse: parse, decide: decide, SOURCES: SOURCES, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-trumot-az]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-tm="' + n + '"]'); }
  var input = $('q'), sel = $('src'), res = $('res'), msg = $('msg'), text = '', last = null;
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }

  var PNH = {"same": "פניני הלכה: תואם", "differ": "פניני הלכה: דעה אחרת", "none": "פניני הלכה: לא נדון במפורש"};
  function pnBlock(c, p) {
    if (!p) return;
    var d = doc.createElement('div'); d.className = 'pnp pnp-' + p[0];
    var h = doc.createElement('strong'); h.textContent = PNH[p[0]]; d.appendChild(h);
    if (p[1]) { var t = doc.createElement('p'); t.textContent = p[1]; d.appendChild(t); }
    if (p[2]) { var a = doc.createElement('a'); a.href = p[2]; a.target = '_blank'; a.rel = 'noopener'; a.className = 'gold'; a.textContent = 'לסעיף בפניני הלכה'; d.appendChild(a); }
    c.appendChild(d);
  }
  var only = doc.querySelector('[data-pk-only]');
  if (only) only.addEventListener('click', function () {
    var on = only.getAttribute('aria-pressed') !== 'true';
    only.setAttribute('aria-pressed', on ? 'true' : 'false');
    only.textContent = only.getAttribute(on ? 'data-off' : 'data-on');
    doc.querySelectorAll('tr[data-pn]').forEach(function (r) { r.classList.toggle('pn-hide', on && r.getAttribute('data-pn') !== 'differ'); });
  });
  function toNusach() {
    var g = doc.querySelector('[data-g50="trumot"]');
    if (!g || !last) return;
    function set(sl, v) { var e = g.querySelector(sl); if (e) { e.value = v; e.dispatchEvent(new root.Event('change', { bubbles: true })); } }
    set('[data-g50-status]', last.code === 'b' ? 'vadai' : 'safek');
    set('[data-g50-kind]', last.kind || 'veg');
    g.scrollIntoView({ behavior: 'smooth' });
  }
  function draw() {
    var q = norm(input.value), r = decide(q, sel.value);
    res.textContent = ''; msg.textContent = ''; text = ''; last = r;
    $('btns').hidden = !(r && r.code);
    if (!r) return;
    var c = el('div', 'tm-item');
    c.appendChild(el('p', 'tm-name', r.name));
    if (r.code) c.appendChild(el('p', 'g49-out tm-' + r.code, CODES[r.code]));
    c.appendChild(el('p', 'g49-note', r.note));
    if (r.code === 'b' || r.code === 'd') {
      c.appendChild(el('p', 'g49-note', r.code === 'd' ? 'הברכה, רק כשוודאי שלא הופרש:' : 'הברכה, לפני ההפרשה:'));
      c.appendChild(el('p', 'g49-out', BLESS));
    }
    if (r.code && r.code !== 'n' && r.code !== 'q') {
      var b = el('button', 'g49-b g49-main', 'לנוסח ההפרשה המלא');
      b.type = 'button'; b.addEventListener('click', toNusach);
      var w = el('div', 'g49-btns'); w.appendChild(b); c.appendChild(w);
    }
    (r.pns || []).forEach(function (p) { pnBlock(c, p); });
    r.urls.forEach(function (u, i) {
      var p = el('p', 'g49-note'); p.appendChild(link(u, i ? 'תשובה נוספת של הרב' : 'לתשובת הרב המלאה', 'gold')); c.appendChild(p);
    });
    if (r.code === 'q') {
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, מה דין תרומות ומעשרות: ' + (q || r.name) + '?'), 'שאלה לרב בוואטסאפ', 'g49-b g49-main'));
      c.appendChild(p);
    }
    res.appendChild(c);
    if (r.code) {
      text = r.name + ': ' + CODES[r.code] + '. ' + r.note + (r.code === 'b' ? '\n' + BLESS : '') +
        '\n(לפי הרב שאול עזריאל' + ((r.pns || []).some(function (p) { return p && p[0] === 'differ'; }) ? '; בפניני הלכה דעה אחרת' : '') + ') https://hakelim.com/kodesh/brachot/trumot-maasrot/';
    }
  }
  input.addEventListener('input', draw);
  sel.addEventListener('change', draw);
  box.querySelectorAll('[data-tm-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-tm-pick'); sel.value = b.getAttribute('data-tm-src'); draw(); });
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
