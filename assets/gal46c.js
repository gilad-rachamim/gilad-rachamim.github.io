/* גל 46, קבוצה c: משפטים לחיים, שמות של כוח, חידון חברות. ללא שרת וללא ספריות. */
(function (root) {
  'use strict';

  var QUOTES = [["איזהו חכם? הלומד מכל אדם","l","אבות ד, א","Pirkei_Avot_4.1"],
  ["איזהו גבור? הכובש את יצרו","m","אבות ד, א","Pirkei_Avot_4.1"],
  ["איזהו עשיר? השמח בחלקו","s","אבות ד, א","Pirkei_Avot_4.1"],
  ["איזהו מכובד? המכבד את הבריות","c","אבות ד, א","Pirkei_Avot_4.1"],
  ["אם אין אני לי, מי לי? וכשאני לעצמי, מה אני? ואם לא עכשיו, אימתי?","a","אבות א, יד","Pirkei_Avot_1.14"],
  ["אמור מעט ועשה הרבה","a","אבות א, טו","Pirkei_Avot_1.15"],
  ["והוי מקבל את כל האדם בסבר פנים יפות","c","אבות א, טו","Pirkei_Avot_1.15"],
  ["עשה לך רב, וקנה לך חבר, והוי דן את כל האדם לכף זכות","c","אבות א, ו","Pirkei_Avot_1.6"],
  ["על שלשה דברים העולם עומד: על התורה ועל העבודה ועל גמילות חסדים","e","אבות א, ב","Pirkei_Avot_1.2"],
  ["יהי ביתך פתוח לרוחה","f","אבות א, ה","Pirkei_Avot_1.5"],
  ["הוי מתלמידיו של אהרן, אוהב שלום ורודף שלום","c","אבות א, יב","Pirkei_Avot_1.12"],
  ["ולא מצאתי לגוף טוב אלא שתיקה","d","אבות א, יז","Pirkei_Avot_1.17"],
  ["ולא המדרש הוא העיקר, אלא המעשה","a","אבות א, יז","Pirkei_Avot_1.17"],
  ["אל תדין את חברך עד שתגיע למקומו","c","אבות ב, ד","Pirkei_Avot_2.4"],
  ["ובמקום שאין אנשים, השתדל להיות איש","m","אבות ב, ה","Pirkei_Avot_2.5"],
  ["מרבה תורה, מרבה חיים","l","אבות ב, ז","Pirkei_Avot_2.7"],
  ["יהי ממון חברך חביב עליך כשלך","c","אבות ב, יב","Pirkei_Avot_2.12"],
  ["לא עליך המלאכה לגמור, ולא אתה בן חורין לבטל ממנה","a","אבות ב, טז","Pirkei_Avot_2.16"],
  ["סיג לחכמה, שתיקה","d","אבות ג, יג","Pirkei_Avot_3.13"],
  ["אם אין דרך ארץ, אין תורה","m","אבות ג, יז","Pirkei_Avot_3.17"],
  ["חביב אדם שנברא בצלם","e","אבות ג, יד","Pirkei_Avot_3.14"],
  ["הוי זנב לאריות, ואל תהי ראש לשועלים","m","אבות ד, טו","Pirkei_Avot_4.15"],
  ["אל תסתכל בקנקן, אלא במה שיש בו","m","אבות ד, כ","Pirkei_Avot_4.20"],
  ["הביישן למד ולא הקפדן מלמד","l","אבות ב, ה","Pirkei_Avot_2.5"],
  ["יהי כבוד חברך חביב עליך כשלך","c","אבות ב, י","Pirkei_Avot_2.10"],
  ["לפום צערא אגרא","a","אבות ה, כג","Pirkei_Avot_5.23"],
  ["הפך בה והפך בה, דכלא בה","l","אבות ה, כב","Pirkei_Avot_5.22"],
  ["מענה רך ישיב חמה","d","משלי טו, א","Proverbs_15.1"],
  ["לב שמח ייטיב גהה","s","משלי יז, כב","Proverbs_17.22"],
  ["בכל עת אהב הרע, ואח לצרה יולד","c","משלי יז, יז","Proverbs_17.17"],
  ["מות וחיים ביד לשון","d","משלי יח, כא","Proverbs_18.21"],
  ["כי שבע יפול צדיק וקם","t","משלי כד, טז","Proverbs_24.16"],
  ["חנך לנער על פי דרכו","f","משלי כב, ו","Proverbs_22.6"],
  ["נבחר שם מעשר רב","m","משלי כב, א","Proverbs_22.1"],
  ["בטח אל ה' בכל לבך, ואל בינתך אל תשען","e","משלי ג, ה","Proverbs_3.5"],
  ["בכל דרכיך דעהו, והוא יישר ארחתיך","e","משלי ג, ו","Proverbs_3.6"],
  ["לך אל נמלה עצל, ראה דרכיה וחכם","a","משלי ו, ו","Proverbs_6.6"],
  ["ראשית חכמה קנה חכמה","l","משלי ד, ז","Proverbs_4.7"],
  ["מכל משמר נצר לבך, כי ממנו תוצאות חיים","m","משלי ד, כג","Proverbs_4.23"],
  ["שמע בני מוסר אביך, ואל תטש תורת אמך","f","משלי א, ח","Proverbs_1.8"],
  ["עטרת זקנים בני בנים, ותפארת בנים אבותם","f","משלי יז, ו","Proverbs_17.6"],
  ["אשת חיל מי ימצא","f","משלי לא, י","Proverbs_31.10"],
  ["חכמת נשים בנתה ביתה","f","משלי יד, א","Proverbs_14.1"],
  ["טוב ארחת ירק ואהבה שם, משור אבוס ושנאה בו","f","משלי טו, יז","Proverbs_15.17"],
  ["לפני שבר גאון","m","משלי טז, יח","Proverbs_16.18"],
  ["טוב ארך אפים מגבור","m","משלי טז, לב","Proverbs_16.32"],
  ["גל אל ה' מעשיך, ויכנו מחשבתיך","e","משלי טז, ג","Proverbs_16.3"],
  ["דאגה בלב איש ישחנה, ודבר טוב ישמחנה","c","משלי יב, כה","Proverbs_12.25"],
  ["שפת אמת תכון לעד","d","משלי יב, יט","Proverbs_12.19"],
  ["הולך את חכמים יחכם","l","משלי יג, כ","Proverbs_13.20"],
  ["תוחלת ממשכה מחלה לב, ועץ חיים תאוה באה","t","משלי יג, יב","Proverbs_13.12"],
  ["לב שמח ייטב פנים","s","משלי טו, יג","Proverbs_15.13"],
  ["נפש ברכה תדשן, ומרוה גם הוא יורא","c","משלי יא, כה","Proverbs_11.25"],
  ["ברזל בברזל יחד, ואיש יחד פני רעהו","c","משלי כז, יז","Proverbs_27.17"],
  ["יהללך זר ולא פיך","m","משלי כז, ב","Proverbs_27.2"],
  ["שמר פיו ולשונו, שמר מצרות נפשו","d","משלי כא, כג","Proverbs_21.23"],
  ["לכל זמן, ועת לכל חפץ תחת השמים","t","קהלת ג, א","Ecclesiastes_3.1"],
  ["טובים השנים מן האחד","c","קהלת ד, ט","Ecclesiastes_4.9"],
  ["והחוט המשלש לא במהרה ינתק","f","קהלת ד, יב","Ecclesiastes_4.12"],
  ["טוב אחרית דבר מראשיתו","t","קהלת ז, ח","Ecclesiastes_7.8"],
  ["שלח לחמך על פני המים, כי ברב הימים תמצאנו","c","קהלת יא, א","Ecclesiastes_11.1"],
  ["בבקר זרע את זרעך, ולערב אל תנח ידך","a","קהלת יא, ו","Ecclesiastes_11.6"],
  ["טוב מלא כף נחת ממלא חפנים עמל ורעות רוח","s","קהלת ד, ו","Ecclesiastes_4.6"],
  ["דברי חכמים בנחת נשמעים","d","קהלת ט, יז","Ecclesiastes_9.17"],
  ["כל אשר תמצא ידך לעשות בכחך עשה","a","קהלת ט, י","Ecclesiastes_9.10"],
  ["עבדו את ה' בשמחה","s","תהלים ק, ב","Psalms_100.2"],
  ["הזרעים בדמעה ברנה יקצרו","t","תהלים קכו, ה","Psalms_126.5"],
  ["בערב ילין בכי ולבקר רנה","t","תהלים ל, ו","Psalms_30.6"],
  ["קוה אל ה', חזק ויאמץ לבך","t","תהלים כז, יד","Psalms_27.14"],
  ["השלך על ה' יהבך והוא יכלכלך","e","תהלים נה, כג","Psalms_55.23"],
  ["גם כי אלך בגיא צלמות לא אירא רע כי אתה עמדי","t","תהלים כג, ד","Psalms_23.4"],
  ["סור מרע ועשה טוב, בקש שלום ורדפהו","m","תהלים לד, טו","Psalms_34.15"],
  ["נצר לשונך מרע ושפתיך מדבר מרמה","d","תהלים לד, יד","Psalms_34.14"],
  ["זה היום עשה ה', נגילה ונשמחה בו","s","תהלים קיח, כד","Psalms_118.24"],
  ["מן המצר קראתי יה, ענני במרחב יה","e","תהלים קיח, ה","Psalms_118.5"],
  ["אשא עיני אל ההרים, מאין יבא עזרי","e","תהלים קכא, א","Psalms_121.1"],
  ["עולם חסד יבנה","c","תהלים פט, ג","Psalms_89.3"],
  ["ואהבת לרעך כמוך","c","ויקרא יט, יח","Leviticus_19.18"],
  ["צדק צדק תרדף","m","דברים טז, כ","Deuteronomy_16.20"],
  ["חזק ואמץ, אל תערץ ואל תחת","t","יהושע א, ט","Joshua_1.9"],
  ["וקוי ה' יחליפו כח","t","ישעיהו מ, לא","Isaiah_40.31"],
  ["הגיד לך אדם מה טוב","m","מיכה ו, ח","Micah_6.8"],
  ["כל ישראל ערבים זה בזה","c","שבועות לט ע\"א","Shevuot_39a"],
  ["יגעתי ומצאתי, תאמין","a","מגילה ו ע\"ב","Megillah_6b"],
  ["תפסת מרובה לא תפסת, תפסת מועט תפסת","a","יומא פ ע\"א","Yoma_80a"],
  ["גם זו לטובה","e","תענית כא ע\"א","Taanit_21a"],
  ["כל דעביד רחמנא לטב עביד","e","ברכות ס ע\"ב","Berakhot_60b"],
  ["ומתלמידי יותר מכולן","l","תענית ז ע\"א","Taanit_7a"],
  ["דעלך סני לחברך לא תעביד","c","שבת לא ע\"א","Shabbat_31a"],
  ["או חברותא או מיתותא","c","תענית כג ע\"א","Taanit_23a"],
  ["יותר ממה שהעגל רוצה לינק פרה רוצה להניק","f","פסחים קיב ע\"א","Pesachim_112a"],
  ["טוב שם משמן טוב","m","קהלת ז, א","Ecclesiastes_7.1"],
  ["מי שמאמין שלא הכול תלוי בו, ישן טוב יותר בלילה.","e"],
  ["תפילה קצרה בבוקר משנה את הצבע של כל היום.","e"],
  ["גם כשהדרך לא ברורה, אפשר לעשות את הצעד הבא באמונה.","e"],
  ["להודות על הקטן זה להכין לב לקבל את הגדול.","e"],
  ["ההשתדלות בידיים שלנו, והתוצאה בידיים טובות משלנו.","e"],
  ["לא כל דלת שנסגרה הייתה הדלת שלנו.","e"],
  ["אמונה איננה היעדר שאלות, אלא ההחלטה להמשיך ללכת איתן.","e"],
  ["מי שסופר את הברכות שלו מגלה שהמניין ארוך.","e"],
  ["שמחה לא מחכה שהכול יסתדר, היא עוזרת לדברים להסתדר.","s"],
  ["חיוך אחד בבית שווה יותר מעשר הערות.","s"],
  ["אושר הוא לדעת ליהנות מכוס תה לפני שהיא מתקררת.","s"],
  ["מי שמשווה את עצמו לאחרים מפסיד את מה שיש לו.","s"],
  ["מנוחה איננה בזבוז זמן, היא חלק מהעבודה.","s"],
  ["לפעמים הדבר הכי משמח ביום הוא שיחה בלי טלפון ביד.","s"],
  ["אל תדחו את השמחה ליום שבו יהיה לכם זמן.","s"],
  ["לב רגוע רואה פתרונות שלב לחוץ מפספס.","s"],
  ["אדם גדול הוא מי שאנשים מרגישים לידו גדולים.","m"],
  ["היושר נבחן דווקא כשאף אחד לא בודק.","m"],
  ["לבקש סליחה לא מקטין, הוא מפנה מקום.","m"],
  ["הענווה היא לדעת את הכוח שלך בלי להכריז עליו.","m"],
  ["מידה טובה נקנית בפעמים הקטנות, לא בנאומים הגדולים.","m"],
  ["מי שמודה בטעות כבר התחיל לתקן אותה.","m"],
  ["הכעס עובר מהר, והמילים שנאמרו בו נשארות.","m"],
  ["עדיף להיות צודק בנחת מאשר צודק בצעקה.","m"],
  ["לפני שמדברים על אדם, דמיינו שהוא עומד מאחוריכם.","d"],
  ["מילה טובה לא עולה כסף ונשמרת שנים.","d"],
  ["להקשיב עד הסוף זו מתנה שמעטים נותנים.","d"],
  ["הודעה שנכתבה בכעס, טוב שתחכה עד הבוקר.","d"],
  ["לא כל אמת צריך לומר, וכל מה שאומרים צריך להיות אמת.","d"],
  ["שאלה כנה פותחת לבבות שעצה מהירה סוגרת.","d"],
  ["שתיקה במקום הנכון היא תשובה שלמה.","d"],
  ["מחמאה מדויקת שווה יותר מעשר מחמאות כלליות.","d"],
  ["מי ששואל נראה תמים לרגע, ומבין לכל החיים.","l"],
  ["עמוד אחד ביום הוא ספר בסוף החודש.","l"],
  ["טעות שלמדנו ממנה היא שיעור ששילמנו עליו ולא הלך לאיבוד.","l"],
  ["ללמד אחרים זו הדרך הטובה ביותר לגלות מה עוד לא הבנו.","l"],
  ["סקרנות היא המפתח, והתמדה היא היד שמסובבת אותו.","l"],
  ["אין גיל שבו מאוחר להתחיל ללמוד משהו טוב.","l"],
  ["חוכמה היא לדעת גם ממי לא לקחת עצה.","l"],
  ["לימוד קבוע וקצר בונה יותר ממאמץ גדול וחד פעמי.","l"],
  ["התחלה קטנה היום עדיפה על תוכנית מושלמת לשנה הבאה.","a"],
  ["מי שמחכה לחשק מגלה שהחשק מחכה למעשה.","a"],
  ["הר גדול עולים בצעדים קצרים.","a"],
  ["משימה שנדחתה שוקלת יותר ממשימה שנעשתה.","a"],
  ["עקביות שקטה מנצחת התלהבות רועשת.","a"],
  ["לסיים דבר אחד טוב יותר מלהתחיל חמישה.","a"],
  ["גם ביום חלש אפשר לעשות משהו קטן.","a"],
  ["ההצלחה של מחר נאפית בהרגלים של היום.","a"],
  ["חבר אמת שמח בהצלחה שלך כאילו הייתה שלו.","c"],
  ["עזרה שניתנת בלי רעש נשמעת הכי חזק בלב.","c"],
  ["מי שזוכר לשאול מה שלומך, ומחכה לתשובה, שומר עליך.","c"],
  ["נתינה קטנה בזמן עדיפה על מתנה גדולה באיחור.","c"],
  ["לפעמים כל מה שצריך הוא מישהו שישב לידך בשקט.","c"],
  ["טלפון אחד לאדם בודד יכול להחזיק אותו שבוע.","c"],
  ["חברות נבנית ברגעים רגילים, לא רק באירועים.","c"],
  ["תנו לאנשים הזדמנות שנייה, גם אתם קיבלתם כזו.","c"],
  ["ילדים שוכחים מה אמרנו, וזוכרים איך הרגישו לידנו.","f"],
  ["בית חם נמדד בסבלנות ולא בגודל הסלון.","f"],
  ["שולחן שבת אחד יכול לאסוף שבוע שלם של פיזור.","f"],
  ["להגיד תודה לבני הבית, גם על מה שנראה מובן מאליו.","f"],
  ["חינוך הוא קודם כול דוגמה, ואחר כך הסבר.","f"],
  ["הורים לא צריכים להיות מושלמים, צריך שיהיו שם.","f"],
  ["שלום בית מתחיל בוויתור קטן שאף אחד לא שם לב אליו.","f"],
  ["סבא וסבתא הם ספר שכדאי לקרוא כל עוד הוא פתוח.","f"],
  ["גם הלילה הארוך ביותר נגמר באור.","t"],
  ["יום קשה אינו חיים קשים.","t"],
  ["מותר לנוח באמצע הדרך, רק לא לשכוח לאן הולכים.","t"],
  ["לבקש עזרה זה אומץ, לא חולשה.","t"],
  ["מה שנראה היום כסוף, מתגלה לפעמים כפנייה.","t"],
  ["נשימה אחת, ועוד אחת, וכך עוברים את הגל.","t"],
  ["אתם חזקים יותר מהמחשבה שעוברת לכם ברגע של עייפות.","t"],
  ["התקווה לא צריכה להיות גדולה כדי להחזיק אתכם.","t"]];
  var NAMES = [["עוז","bg","m","d","כוח ועוצמה; מילה שמופיעה בפסוק ״ה' עז לעמו יתן״","תהלים כט, יא","Psalms_29.11"],
  ["עוזי","b","t","d","״הכוח שלי״","דברי הימים א ה, לא","I_Chronicles_5.31"],
  ["עוזיה","b","t","d","כוחו הוא ה'","מלכים ב טו, יג","II_Kings_15.13"],
  ["עוזיאל","b","t","d","כוחי הוא אל","שמות ו, יח","Exodus_6.18"],
  ["איתן","b","t","d","חזק, יציב ועומד","מלכים א ה, יא","I_Kings_5.11"],
  ["אמוץ","b","t","d","מהשורש א־מ־ץ, חוזק ואומץ; אביו של הנביא ישעיהו","ישעיהו א, א","Isaiah_1.1"],
  ["אמציה","b","t","d","ה' נותן אומץ וכוח","מלכים ב יד, א","II_Kings_14.1"],
  ["אמצי","b","t","d","חזק, אמיץ","דברי הימים א ו, לא","I_Chronicles_6.31"],
  ["אמיץ","b","m","d","בעל אומץ, חזק ברוחו","עמוס ב, טז","Amos_2.16"],
  ["חזקיה","b","t","d","ה' מחזק","מלכים ב יח, א","II_Kings_18.1"],
  ["יחזקאל","b","t","d","אל יחזק","יחזקאל א, ג","Ezekiel_1.3"],
  ["חזקי","b","t","d","מהשורש ח־ז־ק, חוזק","דברי הימים א ח, יז","I_Chronicles_8.17"],
  ["גבריאל","b","t","d","גבורתי היא אל, איש האלוהים הגיבור","דניאל ח, טז","Daniel_8.16"],
  ["גבר","b","t","d","איש חזק; מאותו שורש של גבורה","מלכים א ד, יט","I_Kings_4.19"],
  ["גדעון","b","t","s","על שם השופט שהמלאך קרא לו ״גבור החיל״; השם עצמו מהשורש ג־ד־ע, לקצוץ ולהכניע","שופטים ו, יא","Judges_6.11"],
  ["שמשון","b","t","s","על שם השופט שכוחו היה מפורסם; השם עצמו קשור לשמש","שופטים יג, כד","Judges_13.24"],
  ["בועז","b","t","s","רבים מפרשים ״בו עוז״, בו יש כוח","רות ב, א","Ruth_2.1"],
  ["עתניאל","b","t","s","על שם השופט הראשון, שהושיע את ישראל; פירוש השם אינו ודאי","שופטים ג, ט","Judges_3.9"],
  ["אריה","b","m","s","סמל לגבורה, כמו בברכת ״גור אריה יהודה״","בראשית מט, ט","Genesis_49.9"],
  ["ארי","b","m","s","אריה, סמל לגבורה","עמוס ג, יב","Amos_3.12"],
  ["אריאל","bg","t","s","אריה של אל; בתנ״ך גם כינוי לירושלים","עזרא ח, טז","Ezra_8.16"],
  ["כפיר","b","m","s","אריה צעיר, ״וצדיקים ככפיר יבטח״","משלי כח, א","Proverbs_28.1"],
  ["לביא","b","m","s","אריה, מתוך ברכת יהודה","בראשית מט, ט","Genesis_49.9"],
  ["זאב","b","m","s","חיה אמיצה ועזה, מברכת בנימין","בראשית מט, כז","Genesis_49.27"],
  ["צור","b","t","s","סלע איתן; גם כינוי לקב״ה","דברי הימים א ח, ל","I_Chronicles_8.30"],
  ["צוריאל","b","t","s","אל הוא הסלע שלי","במדבר ג, לה","Numbers_3.35"],
  ["סלע","b","m","s","אבן חזקה שאפשר להישען עליה","תהלים יח, ג","Psalms_18.3"],
  ["אביר","b","m","d","חזק ואדיר; ״אביר יעקב״","בראשית מט, כד","Genesis_49.24"],
  ["אדיר","b","m","d","גדול ורב כוח","תהלים ח, ב","Psalms_8.2"],
  ["אייל","b","m","d","כוח; ״כגבר אין איל״ פירושו כאדם בלי כוח","תהלים פח, ה","Psalms_88.5"],
  ["מעוז","bg","m","d","מבצר ומקום חוזק, ״ה' מעוז חיי״","תהלים כז, א","Psalms_27.1"],
  ["חוסן","bg","m","d","יציבות ועמידות","ישעיהו לג, ו","Isaiah_33.6"],
  ["יכין","b","t","s","יעמיד ויכונן; שמו של עמוד במקדש לצד ״בעז״","מלכים א ז, כא","I_Kings_7.21"],
  ["נחשון","b","t","s","על שם נשיא יהודה, שחז״ל מתארים שקפץ ראשון לים (סוטה לז ע״א)","במדבר א, ז","Numbers_1.7"],
  ["אביחיל","bg","t","d","אבי הוא הכוח; בתנ״ך שם של גבר, והיום ניתן גם לבנות","במדבר ג, לה","Numbers_3.35"],
  ["עוזית","g","m","d","הכוח שלי, בצורת נקבה; ״עזי וזמרת יה״","שמות טו, ב","Exodus_15.2"],
  ["איתנה","g","m","d","חזקה ויציבה, נקבה של איתן","בראשית מט, כד","Genesis_49.24"],
  ["עוצמה","g","m","d","כוח רב","ישעיהו מ, כט","Isaiah_40.29"],
  ["תעוזה","g","m","d","אומץ להעז","משלי כא, כב","Proverbs_21.22"],
  ["אמיצה","g","m","d","בעלת אומץ; באשת חיל: ״ותאמץ זרועתיה״","משלי לא, יז","Proverbs_31.17"],
  ["גבריאלה","g","m","d","גבורתי היא אל, צורת נקבה של גבריאל","דניאל ט, כא","Daniel_9.21"],
  ["אדירה","g","m","d","חזקה ונשגבה","שמות טו, י","Exodus_15.10"],
  ["אריאלה","g","m","s","לביאת אל, צורת נקבה של אריאל","ישעיהו כט, א","Isaiah_29.1"],
  ["לביאה","g","m","s","נקבת האריה","יחזקאל יט, ב","Ezekiel_19.2"],
  ["צורית","g","m","s","מהמילה צור, סלע","דברים לב, ד","Deuteronomy_32.4"],
  ["אילה","g","m","s","איילה קלה ויציבה על המרומים; ״משוה רגלי כאילות״","תהלים יח, לד","Psalms_18.34"],
  ["דבורה","g","t","s","על שם הנביאה שהנהיגה את ישראל ״עד שקמתי דבורה״","שופטים ה, ז","Judges_5.7"],
  ["יעל","g","t","s","על שם האשה האמיצה משירת דבורה","שופטים ה, כד","Judges_5.24"],
  ["מרים","g","t","s","על שם הנביאה שהובילה את הנשים בשירה; פירוש השם אינו ודאי","שמות טו, כ","Exodus_15.20"],
  ["אסתר","g","t","s","על שם המלכה שאמרה ״וכאשר אבדתי אבדתי״","אסתר ב, ז","Esther_2.7"]];
  // אין להזיז או למחוק שאלות: המספר הסידורי מקודד בקישורים ששותפו. מוסיפים רק בסוף.
  var QUIZ = [["המאכל שהכי משמח אותי",["פיצה","שניצל ופירה","סושי","חמין של שבת"]],
  ["השתייה שלי בבוקר",["קפה","תה","שוקו","מים"]],
  ["המתוק שקשה לי לעמוד מולו",["שוקולד","גלידה","עוגת גבינה","במבה וחטיפים"]],
  ["העונה שאני הכי אוהב/ת",["קיץ","חורף","אביב","סתיו"]],
  ["הצבע שמושך אותי",["כחול","ירוק","ורוד","שחור"]],
  ["החג שאני מחכה לו",["פסח","סוכות","חנוכה","פורים"]],
  ["הדבר הראשון שאני עושה בבוקר",["מודה אני","בודק/ת את הטלפון","שותה משהו","לוחץ/ת על נודניק"]],
  ["בזמן פנוי הכי כיף לי",["לקרוא","לטייל","לבשל או לאפות","לישון"]],
  ["החופשה שהייתי בוחר/ת",["צפון ומעיינות","ים","ירושלים","בית שקט בלי תוכניות"]],
  ["בעל החיים שהייתי מגדל/ת",["כלב","חתול","דגים","שום חיה"]],
  ["המקצוע בבית הספר שהכי אהבתי",["חשבון","תנ״ך","אנגלית","הפסקה"]],
  ["כשאני כועס/ת אני",["שותק/ת","מדבר/ת מהר","הולך/ת להירגע","צוחק/ת אחרי דקה"]],
  ["כשאני עצוב/ה עוזר לי",["שיחה עם חבר","להיות לבד","מוזיקה","משהו טעים"]],
  ["בקבוצת הווטסאפ אני",["עונה מיד","קורא/ת ושותק/ת","שולח/ת מדבקות","משתיק/ה הכול"]],
  ["להגיע בזמן אצלי זה",["תמיד מוקדם","בדיוק בדקה","איחור קטן","איחור אופנתי"]],
  ["החדר שלי בדרך כלל",["מסודר להפליא","מסודר בערך","ערימה עם היגיון","אל תשאלו"]],
  ["אם אזכה בסכום גדול, קודם",["אחסוך","אטוס","אתן צדקה","אקנה בית או אשפץ"]],
  ["המידה שאני הכי מעריך/ה אצל אחרים",["יושר","נדיבות","חוש הומור","סבלנות"]],
  ["הפחד הקטן שלי",["ג׳וקים","גבהים","לדבר מול קהל","חושך"]],
  ["בשולחן שבת אני",["שר/ה זמירות","אומר/ת דבר תורה","מגיש/ה","מתמקד/ת באוכל"]],
  ["התחביב שהייתי רוצה לפתח",["נגינה","ציור","ספורט","צילום"]],
  ["מתנה שתשמח אותי",["ספר","בגד","חוויה משותפת","מכתב אישי"]],
  ["לפני מבחן או משימה חשובה אני",["מתכונן/ת מראש","לומד/ת בלילה האחרון","מתפלל/ת","נלחץ/ת"]],
  ["בטיול אני זה ש",["מוביל/ה עם המפה","מביא/ה אוכל","מצלם/ת","שואל/ת מתי מגיעים"]],
  ["המזג שלי ברוב הימים",["רגוע","נמרץ","מצחיק","מהורהר"]],
  ["הדבר שאי אפשר לקחת לי",["הטלפון","הקפה","השינה","החברים"]],
  ["כשמבקשים ממני טובה",["ישר מסכים/ה","בודק/ת אם אפשר","מסכים/ה ואז נזכר/ת שאין זמן","שואל/ת הרבה שאלות"]],
  ["איך אני מעדיף/ה לדבר",["פנים מול פנים","שיחת טלפון","הודעה כתובה","הודעה קולית"]],
  ["במטבח אני",["שף אמיתי","מכין/ה חביתה טובה","עוזר/ת בקילוף","מזמין/ה אוכל"]],
  ["התבלין של האופי שלי",["חריף","מתוק","מלוח","קצת מהכול"]],
  ["הספר שאקח למקום מבודד",["תהלים","רומן","ספר מתח","ספר ידע"]],
  ["המשחק שאני אוהב/ת",["קופסה","כדור","חידות","משחקי מילים"]],
  ["ביום הולדת שלי אני רוצה",["מסיבה","ארוחה משפחתית","טיול","שלא יעשו עניין"]],
  ["כשאני טועה בדרך",["שואל/ת אנשים","פותח/ת ניווט","ממשיך/ה בביטחון","מתקשר/ת הביתה"]],
  ["שעת השיא שלי",["בוקר מוקדם","צהריים","ערב","אחרי חצות"]],
  ["מה מצחיק אותי",["משחקי מילים","חיקויים","נפילות קטנות","סיפורים מהחיים"]],
  ["הקניות אצלי",["רשימה מסודרת","מה שבא ביד","רק מבצעים","מישהו אחר עושה"]],
  ["החלום שלי",["משפחה שמחה","עסק משלי","ללמוד ולהתקדם","לעזור להרבה אנשים"]],
  ["כשמחמיאים לי",["אומר/ת תודה","מסמיק/ה","מחזיר/ה מחמאה","מכחיש/ה"]],
  ["הדבר שאני הכי טוב/ה בו",["להקשיב","לארגן","להצחיק","לתקן דברים"]],
  ["מוזיקה בשבילי",["שירי נשמה","שירים קצביים","ניגונים שקטים","עדיף שקט"]],
  ["לפני השינה אני",["קורא/ת קריאת שמע ונרדם/ת","גולל/ת בטלפון","קורא/ת ספר","חושב/ת על מחר"]],
  ["הפרי שאני בוחר/ת",["אבטיח","מנגו","תפוח","ענבים"]],
  ["במשימה קבוצתית אני",["מנהל/ת","מבצע/ת","מעלה רעיונות","מעודד/ת"]],
  ["אם יש לי שעה של שקט",["ישן/ה","מסדר/ת","מתקשר/ת לחבר","לומד/ת משהו"]],
  ["הדבר שמוציא אותי משלוותי",["רעש","איחורים","בלגן","הבטחות שלא קוימו"]],
  ["אני חוסך/ת בעיקר ל",["דירה","טיול","שמחה במשפחה","יום סגריר"]],
  ["החברות בשבילי זה קודם כול",["נאמנות","כיף","הקשבה","עזרה כשקשה"]]];

  var TOPICS = { e: 'אמונה וביטחון', s: 'שמחה ושלווה', m: 'מידות טובות', d: 'דיבור ושתיקה', l: 'לימוד וחוכמה', a: 'עשייה והתמדה', c: 'חברות וחסד', f: 'בית ומשפחה', t: 'תקווה ברגע קשה' };
  var SITE = 'https://hakelim.com';

  /* ---------- משפטים ---------- */
  function quoteList(topic, type) {
    return QUOTES.filter(function (q) { return (!topic || q[1] === topic) && (!type || (type === 'src') === !!q[2]); });
  }
  function daily(y, m, d, n) {
    var day = Math.round(Date.UTC(y, m - 1, d) / 864e5);
    return ((day * 37) % n + n) % n;
  }
  function quoteText(q) { return '״' + q[0] + '״' + (q[2] ? ' (' + q[2] + ')' : ''); }
  function wrap(text, max, measure) {
    var lines = [], line = '';
    text.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && measure(t) > max) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---------- שמות ---------- */
  function names(f) {
    return NAMES.filter(function (n) {
      return (!f.sex || n[1].indexOf(f.sex) >= 0) && (!f.era || n[2] === f.era) && (!f.kind || n[3] === f.kind) && (!f.letter || n[0].charAt(0) === f.letter);
    });
  }

  /* ---------- קידוד החידון: 1.<שאלה בבסיס 36, 2 תווים><תשובה>...<שם ב-base64url> ---------- */
  function cleanName(s) {
    return String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
  }
  function encode(name, pairs) {
    var bytes = new TextEncoder().encode(cleanName(name)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return '1.' + pairs.map(function (p) { return ('0' + p[0].toString(36)).slice(-2) + p[1]; }).join('') + '.' +
      btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(s) {
    var m = /^1\.((?:[0-9a-z]{2}[0-3]){3,20})\.([A-Za-z0-9_-]{0,120})$/.exec(String(s || ''));
    if (!m) return null;
    var pairs = [], seen = {};
    for (var i = 0; i < m[1].length; i += 3) {
      var id = parseInt(m[1].substr(i, 2), 36), a = +m[1].charAt(i + 2);
      if (!(id < QUIZ.length) || seen[id]) return null;
      seen[id] = 1; pairs.push([id, a]);
    }
    try {
      var bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      return { name: cleanName(new TextDecoder('utf-8', { fatal: true }).decode(bytes)), pairs: pairs };
    } catch (e) { return null; }
  }
  function score(pairs, given) {
    return pairs.reduce(function (n, p, i) { return n + (given[i] === p[1] ? 1 : 0); }, 0);
  }
  function verdict(s, n) {
    var r = s / n;
    return r === 1 ? 'מושלם! אתם קוראים מחשבות.' : r >= 0.7 ? 'חברות מקרוב: ההיכרות שלכם מצוינת.' : r >= 0.4 ? 'לא רע בכלל, ויש על מה לדבר.' : 'הגיע הזמן לשבת יחד על כוס משהו חם.';
  }

  var api = { QUOTES: QUOTES, NAMES: NAMES, QUIZ: QUIZ, TOPICS: TOPICS, quoteList: quoteList, daily: daily, quoteText: quoteText, wrap: wrap,
    names: names, cleanName: cleanName, encode: encode, decode: decode, score: score, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="mishpatim"],[data-g46="koach"],[data-g46="chidon"]');
  if (!box) return;
  // הפונקציות המקוריות של הדפדפן, שנשמרו בראש הדף לפני מקצר הקישורים של האתר: כאן שום קישור לא נשלח לשרת
  var nat = root.g46Native || {};
  function $(s) { return box.querySelector('[data-g46-' + s + ']'); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll('[data-g46-' + s + ']')); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, fn, cls) { var b = el('button', text, 'g46-b' + (cls ? ' ' + cls : '')); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function used(how) { try { if (root.toolUsed) root.toolUsed(document.body.getAttribute('data-tool'), { how: how }); } catch (e) {} }
  function done(b, text) {
    var old = b.g46Old || (b.g46Old = b.textContent);
    b.textContent = text; setTimeout(function () { b.textContent = old; }, 2500);
  }
  function legacy(t, b) {
    var a = el('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove(); done(b, ok ? 'הועתק ✓' : 'ההעתקה נכשלה, סמנו והעתיקו ידנית');
  }
  function copy(t, b) {
    if (nat.write) nat.write(t).then(function () { done(b, 'הועתק ✓'); }, function () { legacy(t, b); });
    else legacy(t, b);
    used('copy');
  }
  function share(t) {
    used('share');
    var wa = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
    var open = function () { if (!(nat.open || root.open)(wa, '_blank')) location.href = wa; };
    if (nat.share) nat.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') open(); });
    else open();
  }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }

  function mishpatim() {
    var topic = '', type = '', cur, deck = [];
    var out = $('out'), src = $('src'), canvas = $('canvas'), dl = $('dl');
    function today() { var d = new Date(), l = quoteList('', ''); return l[daily(d.getFullYear(), d.getMonth() + 1, d.getDate(), l.length)]; }
    function show(q, label) {
      cur = q;
      out.textContent = '״' + q[0] + '״';
      src.textContent = (label ? label + ' · ' : '') + TOPICS[q[1]] + ' · ';
      if (q[2]) {
        var a = el('a', 'מקור: ' + q[2], 'gold'); a.href = 'https://www.sefaria.org.il/' + q[3] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
      } else src.appendChild(document.createTextNode('משפט מקורי של האתר'));
      canvas.hidden = true; dl.hidden = true;
    }
    function next() {
      if (!deck.length) deck = quoteList(topic, type).slice();
      if (deck.length > 1) deck = deck.filter(function (q) { return q !== cur; });
      var i = Math.floor(Math.random() * deck.length);
      show(deck.splice(i, 1)[0]);
    }
    function image() {
      var x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a3fb5'); g.addColorStop(1, '#0a7cff');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff'; x.fillRect(60, 60, W - 120, H - 120);
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      var size = 96, lines;
      do {
        x.font = '800 ' + size + 'px Arial, sans-serif';
        lines = wrap(cur[0], W - 240, function (t) { return x.measureText(t).width; });
        size -= 4;
      } while (lines.length * size * 1.35 > H - 520 && size > 40);
      var lh = size * 1.4, y = H / 2 - (lines.length - 1) * lh / 2 - 30;
      x.fillStyle = '#0b1330';
      lines.forEach(function (l, i) { x.fillText(l, W / 2, y + i * lh); });
      x.fillStyle = '#0a3fb5';
      if (cur[2]) { x.font = '600 46px Arial, sans-serif'; x.fillText(cur[2], W / 2, H - 230); }
      x.font = '700 40px Arial, sans-serif'; x.fillText('hakelim.com', W / 2, H - 130);
      dl.href = canvas.toDataURL('image/png'); canvas.hidden = false; dl.hidden = false;
      used('image');
    }
    all('topic').forEach(function (b) {
      b.addEventListener('click', function () { topic = b.getAttribute('data-g46-topic'); deck = []; press(all('topic'), b); next(); used('topic'); });
    });
    all('type').forEach(function (b) {
      b.addEventListener('click', function () { type = b.getAttribute('data-g46-type'); deck = []; press(all('type'), b); next(); used('type'); });
    });
    $('next').addEventListener('click', function () { next(); used('next'); });
    $('daily').addEventListener('click', function () { show(today(), 'משפט היום'); used('daily'); });
    $('copy').addEventListener('click', function () { copy(quoteText(cur), this); });
    $('share').addEventListener('click', function () { share(quoteText(cur) + '\n' + SITE + location.pathname); });
    $('image').addEventListener('click', image);
    show(today(), 'משפט היום');
  }

  function koach() {
    var f = { sex: '', era: '', kind: '', letter: '' }, shown = [];
    var list = $('list'), count = $('count'), letters = $('letters');
    function card(n) {
      var d = el('div', undefined, 'g46-name');
      d.appendChild(el('b', n[0]));
      d.appendChild(el('span', n[4]));
      var s = el('small', (n[1] === 'b' ? 'בן' : n[1] === 'g' ? 'בת' : 'בן או בת') + ' · ' + (n[2] === 't' ? 'שם מהתנ״ך' : 'שם מודרני') + ' · ' + (n[3] === 'd' ? 'כוח בשם עצמו' : 'משמעות סמלית') + ' · ');
      var a = el('a', n[5], 'gold'); a.href = 'https://www.sefaria.org.il/' + n[6] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener';
      s.appendChild(a); d.appendChild(s);
      return d;
    }
    function render() {
      shown = names(f);
      count.textContent = 'נמצאו ' + shown.length + ' שמות';
      list.textContent = '';
      shown.forEach(function (n) { list.appendChild(card(n)); });
      if (!shown.length) list.appendChild(el('p', 'אין שם שמתאים לכל הסינונים. בטלו אחד מהם ונסו שוב.'));
    }
    function chips(key) {
      all(key).forEach(function (b) {
        b.addEventListener('click', function () { f[key] = b.getAttribute('data-g46-' + key); press(all(key), b); render(); used(key); });
      });
    }
    var abc = [''].concat('אבגדהוזחטיכלמנסעפצקרשת'.split('').filter(function (l) { return NAMES.some(function (n) { return n[0].charAt(0) === l; }); }));
    letters.textContent = '';
    abc.forEach(function (l) {
      var b = button(l || 'כל האותיות', function () {});
      b.setAttribute('data-g46-letter', l); b.setAttribute('aria-pressed', !l); letters.appendChild(b);
    });
    chips('sex'); chips('era'); chips('kind'); chips('letter');
    $('rand').addEventListener('click', function () {
      var p = $('pick'); p.textContent = '';
      if (!shown.length) return;
      p.appendChild(card(shown[Math.floor(Math.random() * shown.length)])); p.hidden = false; used('random');
    });
    $('copy').addEventListener('click', function () {
      copy('שמות עם משמעות של כוח:\n' + shown.map(function (n) { return n[0] + ': ' + n[4]; }).join('\n'), this);
    });
    render();
  }

  function chidon() {
    var stage = $('stage'), LEN = 10;
    function options(q, fn) {
      var w = el('div', undefined, 'g46-opts');
      QUIZ[q][1].forEach(function (o, i) { w.appendChild(button(o, function () { fn(i); })); });
      return w;
    }
    function reset(focus) {
      stage.textContent = '';
      if (focus) { stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true }); stage.scrollIntoView({ block: 'nearest' }); }
    }
    function create(focus) {
      var name = '', pairs = [], order = QUIZ.map(function (x, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      function ask() {
        reset(true);
        if (pairs.length === LEN) return finish();
        var q = order[0];
        stage.appendChild(el('p', 'שאלה ' + (pairs.length + 1) + ' מתוך ' + LEN + ': ענו על עצמכם', 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(options(q, function (a) { order.shift(); pairs.push([q, a]); ask(); }));
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('החליפו שאלה', function () { order.push(order.shift()); ask(); }));
        stage.appendChild(row);
      }
      function finish() {
        var url = SITE + location.pathname + '#q=' + encode(name, pairs);
        var msg = 'כמה אתם מכירים את ' + (cleanName(name) || 'אותי') + '? ענו על החידון שלי:\n' + url;
        stage.appendChild(el('p', 'החידון מוכן! שלחו את הקישור לחברים.', 'g46-out'));
        var input = el('input', undefined, 'g46-in g46-link'); input.readOnly = true; input.value = url; input.dir = 'ltr';
        input.setAttribute('aria-label', 'הקישור לחידון'); input.addEventListener('focus', function () { input.select(); });
        stage.appendChild(input);
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('שליחה לחברים', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('העתקת הקישור', function () { copy(url, this); }));
        row.appendChild(button('נסו בעצמכם', function () { play(decode(encode(name, pairs))); }));
        row.appendChild(button('חידון חדש', function () { create(true); }));
        stage.appendChild(row);
        used('create');
      }
      reset(focus);
      stage.appendChild(el('p', 'כמה החברים מכירים אתכם? כתבו שם, ענו על ' + LEN + ' שאלות וקבלו קישור.', 'g46-note'));
      var label = el('label', 'איך קוראים לכם? (לא חובה)', 'g46-f');
      var input = el('input', undefined, 'g46-in'); input.maxLength = 20; input.placeholder = 'למשל: נועה'; input.autocomplete = 'off';
      label.appendChild(input); stage.appendChild(label);
      var row = el('div', undefined, 'g46-btns');
      row.appendChild(button('התחילו ליצור חידון', function () { name = input.value; ask(); used('start'); }, 'g46-main'));
      stage.appendChild(row);
      var ex = el('div', undefined, 'g46-ex');
      ex.appendChild(el('p', 'כך זה נראה: ' + QUIZ[0][0]));
      var w = el('div', undefined, 'g46-opts');
      QUIZ[0][1].forEach(function (o, i) { w.appendChild(el('span', o + (i === 3 ? ' ✓' : ''))); });
      ex.appendChild(w); stage.appendChild(ex);
    }
    function play(quiz) {
      var given = [], who = quiz.name || 'מי ששלח לכם';
      function ask() {
        reset(true);
        if (given.length === quiz.pairs.length) return end();
        var q = quiz.pairs[given.length][0];
        stage.appendChild(el('p', 'כמה אתם מכירים את ' + who + '? שאלה ' + (given.length + 1) + ' מתוך ' + quiz.pairs.length, 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(el('p', 'מה התשובה של ' + who + '?', 'g46-note'));
        stage.appendChild(options(q, function (a) { given.push(a); ask(); }));
      }
      function end() {
        var s = score(quiz.pairs, given), n = quiz.pairs.length;
        stage.appendChild(el('p', 'הציון שלכם: ' + s + ' מתוך ' + n + ' (' + Math.round(s / n * 100) + '%)', 'g46-out'));
        stage.appendChild(el('p', verdict(s, n), 'g46-note'));
        var ol = el('ol', undefined, 'g46-review');
        quiz.pairs.forEach(function (p, i) {
          var li = el('li');
          li.appendChild(el('b', QUIZ[p[0]][0]));
          li.appendChild(el('span', (given[i] === p[1] ? '✓ צדקתם: ' : '✗ עניתם: ' + QUIZ[p[0]][1][given[i]] + '. התשובה: ') + QUIZ[p[0]][1][p[1]]));
          ol.appendChild(li);
        });
        stage.appendChild(ol);
        var msg = 'קיבלתי ' + s + ' מתוך ' + n + ' בחידון החברות' + (quiz.name ? ' של ' + quiz.name : '') + '!\nצרו גם אתם חידון: ' + SITE + location.pathname;
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('שלחו את הציון', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('העתקת הציון', function () { copy(msg, this); }));
        row.appendChild(button('צרו חידון משלכם', function () { history.replaceState(null, '', location.pathname); create(true); }));
        stage.appendChild(row);
        used('finish');
      }
      ask();
    }
    function load() {
      var raw = history.state && history.state.g46q;
      if (location.hash.indexOf('#q=') === 0) { raw = location.hash.slice(3); history.replaceState({ g46q: raw }, '', location.pathname + location.search); }
      if (!raw) return create(false);
      var quiz = decode(raw);
      if (quiz) return play(quiz);
      create(false);
      stage.insertBefore(el('p', 'הקישור לחידון פגום או חלקי. בקשו לקבל אותו שוב, או צרו חידון חדש.', 'g46-out'), stage.firstChild);
    }
    window.addEventListener('hashchange', function () { if (location.hash.indexOf('#q=') === 0) load(); });
    load();
  }

  var kind = box.getAttribute('data-g46');
  if (kind === 'mishpatim') mishpatim(); else if (kind === 'koach') koach(); else chidon();
})(typeof window !== 'undefined' ? window : this);
