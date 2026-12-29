/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'ability|יכולת|She has the ability to learn quickly.',
    'absence|היעדרות, חוסר|His absence was noticed by everyone.',
    'accept|לקבל, להסכים|The committee will accept new applications.',
    'access|גישה|Students have free access to the library.',
    'achieve|להשיג|You can achieve your goal with steady practice.',
    'advantage|יתרון|Living near work is a great advantage.',
    'affect|להשפיע על|Lack of sleep can affect memory.',
    'ancient|עתיק|They visited an ancient city.',
    'annual|שנתי|The annual report was published today.',
    'appear|להופיע, להיראות|Clouds began to appear in the sky.',
    'approach|גישה; להתקרב|We need a new approach to this problem.',
    'area|אזור, תחום|This area is rich in water.',
    'argue|לטעון, להתווכח|Some experts argue that the plan is too costly.',
    'attempt|ניסיון; לנסות|His first attempt to fix the clock failed.',
    'avoid|להימנע מ|Try to avoid careless mistakes.',
    'aware|מודע|Are you aware of the risks?',
    'behavior|התנהגות|The study examines the behavior of birds.',
    'belief|אמונה, דעה|It is a common belief that practice helps.',
    'benefit|תועלת; להועיל|Exercise has a clear health benefit.',
    'brief|קצר, תמציתי|She gave a brief answer.',
    'cause|סיבה; לגרום|Heavy rain can cause floods.',
    'challenge|אתגר|Learning a language is a challenge.',
    'claim|טענה; לטעון|The claim has not been proven.',
    'common|נפוץ, משותף|This is a common error.',
    'compare|להשוות|Compare the two graphs carefully.',
    'complex|מורכב|The brain is a complex organ.',
    'concern|דאגה; לנגוע ל|There is growing concern about air pollution.',
    'conclude|להסיק, לסיים|We can conclude that the method works.',
    'consider|לשקול, להחשיב|Please consider all the options.',
    'constant|קבוע, מתמיד|The machine keeps a constant temperature.',
    'contain|להכיל|The box may contain old letters.',
    'create|ליצור|The artist wants to create something new.',
    'culture|תרבות|Food is an important part of culture.',
    'current|נוכחי; זרם|The current price is higher than last year.',
    'damage|נזק; להזיק|The storm did serious damage.',
    'decline|ירידה; לסרב|There was a decline in sales.',
    'define|להגדיר|It is hard to define happiness.',
    'demand|דרישה, ביקוש|The demand for water rises in summer.',
    'describe|לתאר|Can you describe what you saw?',
    'despite|למרות|Despite the noise, he kept reading.',
    'develop|לפתח, להתפתח|Children develop at different speeds.',
    'discover|לגלות|Researchers hope to discover a cure.',
    'disease|מחלה|The disease spreads through dirty water.',
    'effort|מאמץ|The project required a great effort.',
    'encourage|לעודד|Good teachers encourage questions.',
    'environment|סביבה|Plastic waste harms the environment.',
    'establish|לייסד, לקבוע|They plan to establish a new school.',
    'evidence|ראיות, עדות|There is no evidence for that theory.',
    'examine|לבחון, לבדוק|The doctor will examine the patient.',
    'exist|להתקיים|Many species no longer exist.',
    'expand|להרחיב, להתרחב|Metals expand when heated.',
    'explore|לחקור|The team will explore the cave.',
    'feature|מאפיין, תכונה|A key feature of the phone is its battery.',
    'frequent|תכוף|Power cuts are frequent in this region.',
    'function|תפקוד, תפקיד|The function of the heart is to pump blood.',
    'gain|רווח; להשיג|You will gain experience in this job.',
    'generate|לייצר, להפיק|Wind can generate electricity.',
    'growth|צמיחה, גידול|The city saw rapid growth.',
    'harm|נזק; לפגוע|Loud music can harm your hearing.',
    'identify|לזהות|Can you identify the main idea?',
    'impact|השפעה|The new law had a strong impact.',
    'improve|לשפר, להשתפר|Daily reading will improve your vocabulary.',
    'include|לכלול|The price does not include delivery.',
    'increase|לעלות, להגדיל|The population continues to increase.',
    'indicate|להצביע על, לציין|Dark clouds indicate rain.',
    'individual|אדם יחיד; אישי|Each individual has different needs.',
    'influence|השפעה; להשפיע|Parents have a great influence on children.',
    'involve|לערב, לכלול|The job will involve travel.',
    'issue|סוגיה, נושא|Housing is a serious issue.',
    'lack|מחסור, חוסר|The plants died from a lack of water.',
    'major|עיקרי, גדול|Oil is a major source of energy.',
    'method|שיטה|This method saves time.',
    'minor|קטן, משני|We made a minor change to the plan.',
    'observe|לצפות, להבחין|Scientists observe the stars at night.',
    'obtain|להשיג, לקבל|You must obtain a permit first.',
    'occur|להתרחש|Earthquakes occur without warning.',
    'origin|מקור, מוצא|The origin of the word is unknown.',
    'period|תקופה|It was a difficult period for farmers.',
    'policy|מדיניות|The school changed its policy.',
    'predict|לחזות|No one can predict the future exactly.',
    'prevent|למנוע|Washing hands helps prevent illness.',
    'previous|קודם|The previous owner painted the house.',
    'process|תהליך|Learning is a slow process.',
    'produce|לייצר; תוצרת|These trees produce olives.',
    'provide|לספק|The hotel will provide towels.',
    'purpose|מטרה|What is the purpose of this meeting?',
    'range|טווח, מגוון|The shop offers a wide range of books.',
    'rare|נדיר|This bird is very rare.',
    'recent|מהזמן האחרון|A recent survey shows a change.',
    'reduce|להפחית|We should reduce waste.',
    'region|אזור, מחוז|The region is famous for its wine.',
    'require|לדרוש, להצריך|Some plants require little light.',
    'research|מחקר|Medical research saves lives.',
    'resource|משאב|Water is a precious resource.',
    'response|תגובה, מענה|We received a quick response.',
    'result|תוצאה|The result surprised the team.',
    'reveal|לחשוף, לגלות|The test may reveal the problem.',
    'role|תפקיד|Sleep plays an important role in health.',
    'seek|לחפש, לבקש|Many people seek advice from friends.',
    'significant|משמעותי|There was a significant improvement.',
    'similar|דומה|The two answers are similar.',
    'source|מקור|Check the source of the information.',
    'species|מין (ביולוגי)|This species lives only on the island.',
    'structure|מבנה|The structure of the bridge is strong.',
    'suggest|להציע, לרמוז|The data suggest a new trend.',
    'supply|אספקה, היצע|The water supply was cut.',
    'survive|לשרוד|Camels can survive for days without water.',
    'theory|תאוריה|The theory explains many facts.',
    'threat|איום|Fire is a threat to the forest.',
    'tradition|מסורת|Lighting candles is an old tradition.',
    'trend|מגמה|Working from home is a growing trend.',
    'value|ערך|The painting has a high value.',
    'various|שונים, מגוונים|We tried various solutions.'
  ];
  var L2 = [
    'abandon|לנטוש|They had to abandon the ship.',
    'abundant|שופע, רב|Fish are abundant in this lake.',
    'accurate|מדויק|We need accurate measurements.',
    'acknowledge|להודות ב, להכיר ב|He refused to acknowledge his mistake.',
    'acquire|לרכוש|Children acquire language naturally.',
    'adequate|מספק, הולם|The room has adequate light.',
    'adjust|להתאים, לכוונן|It takes time to adjust to a new climate.',
    'advocate|לתמוך ב; תומך|Many doctors advocate regular walking.',
    'allocate|להקצות|The city will allocate money for parks.',
    'alter|לשנות|Do not alter the original document.',
    'ambiguous|דו-משמעי|The instructions were ambiguous.',
    'analyze|לנתח|Students learn to analyze a text.',
    'anticipate|לצפות מראש|We did not anticipate such a delay.',
    'apparent|נראה לעין, ברור|The reason soon became apparent.',
    'arbitrary|שרירותי|The choice seemed completely arbitrary.',
    'assess|להעריך|Engineers will assess the damage.',
    'assume|להניח|Do not assume that he agrees.',
    'attribute|לייחס; תכונה|They attribute the success to hard work.',
    'authentic|אותנטי, מקורי|The letter is authentic.',
    'barrier|מחסום|Language can be a barrier.',
    'bias|הטיה, משוא פנים|A good study tries to avoid bias.',
    'capacity|קיבולת, יכולת|The hall has a capacity of 300 people.',
    'cease|לחדול, להפסיק|The factory will cease production.',
    'coherent|קוהרנטי, עקבי|Her argument was clear and coherent.',
    'coincide|לחול באותו זמן|The holiday will coincide with the exam.',
    'collapse|להתמוטט; קריסה|The old wall may collapse.',
    'compensate|לפצות|The company will compensate the workers.',
    'comprehensive|מקיף|This is a comprehensive guide.',
    'comprise|לכלול, להיות מורכב מ|The collection will comprise fifty stamps.',
    'conceal|להסתיר|He tried to conceal his surprise.',
    'confine|להגביל, לתחום|Please confine your answer to one page.',
    'consent|הסכמה|The patient gave written consent.',
    'consequence|תוצאה, השלכה|Every choice has a consequence.',
    'conserve|לשמר, לחסוך|Turn off lights to conserve energy.',
    'considerable|ניכר, רב|The repair took considerable time.',
    'constitute|להוות|Women constitute half of the staff.',
    'constraint|אילוץ, מגבלה|Time is the main constraint.',
    'contemporary|בן זמננו, עכשווי|The museum shows contemporary art.',
    'contradict|לסתור|The new findings contradict the old ones.',
    'contribute|לתרום|Everyone can contribute an idea.',
    'controversy|מחלוקת|The decision caused a controversy.',
    'conventional|מקובל, שגרתי|They used a conventional method.',
    'convey|להעביר, לבטא|Words cannot convey my thanks.',
    'crucial|מכריע, חיוני|The first minutes are crucial.',
    'decay|להירקב; ריקבון|Sugar can cause teeth to decay.',
    'deduce|להסיק|From the footprints we can deduce his route.',
    'deficiency|חוסר, ליקוי|Iron deficiency causes tiredness.',
    'deliberate|מכוון, מתוכנן|It was a deliberate act.',
    'depict|לתאר, לצייר|The mural will depict village life.',
    'derive|להפיק, לנבוע|Many words derive from Latin.',
    'deteriorate|להידרדר|His eyesight began to deteriorate.',
    'devote|להקדיש|They devote one hour a day to study.',
    'diminish|לפחות, להצטמצם|The pain will slowly diminish.',
    'discrepancy|אי-התאמה|There is a discrepancy between the two reports.',
    'dispute|מחלוקת, סכסוך|The dispute was settled peacefully.',
    'distinct|שונה, מובחן|The two dialects are quite distinct.',
    'distort|לעוות|Rumors often distort the truth.',
    'diverse|מגוון|The island has diverse wildlife.',
    'dominate|לשלוט, להיות דומיננטי|Tall trees dominate the landscape.',
    'durable|עמיד|Steel is a durable material.',
    'eliminate|לסלק, לבטל|The filter will eliminate most germs.',
    'emerge|להופיע, לעלות|New facts may emerge.',
    'emphasize|להדגיש|The teacher will emphasize key points.',
    'enable|לאפשר|The ramp will enable wheelchair access.',
    'encounter|להיתקל ב; מפגש|Travelers may encounter problems.',
    'enhance|לשפר, להעצים|Spices enhance the flavor.',
    'evaluate|להעריך, לשפוט|We will evaluate the program in June.',
    'evident|ברור, ניכר|His joy was evident.',
    'exceed|לעלות על|Do not exceed the speed limit.',
    'exclude|להוציא מן הכלל|We cannot exclude that possibility.',
    'exhaust|להתיש, לכלות|Long climbs exhaust the hikers.',
    'exhibit|להציג; מוצג|Some patients exhibit mild symptoms.',
    'explicit|מפורש|The rules are explicit.',
    'exploit|לנצל|Do not exploit your workers.',
    'facilitate|להקל, לאפשר|Maps facilitate travel.',
    'feasible|בר ביצוע|Is the plan feasible?',
    'flexible|גמיש|She has flexible working hours.',
    'fluctuate|להשתנות, לתנוד|Prices fluctuate during the year.',
    'fundamental|יסודי, בסיסי|Honesty is a fundamental value.',
    'hazard|סכנה, מפגע|Loose wires are a hazard.',
    'hinder|לעכב, להפריע|Fog can hinder rescue teams.',
    'hypothesis|השערה|The experiment tests a hypothesis.',
    'identical|זהה|The twins wore identical coats.',
    'illustrate|להמחיש|This example will illustrate the point.',
    'implement|ליישם|The school will implement the plan.',
    'imply|לרמוז, להשתמע|His words imply that he knew.',
    'impose|להטיל, לכפות|The council may impose a fine.',
    'incentive|תמריץ|A bonus is an incentive to work harder.',
    'incidence|שכיחות, היארעות|The incidence of the disease fell.',
    'inevitable|בלתי נמנע|Change is inevitable.',
    'inherent|טבוע, מובנה|Risk is inherent in farming.',
    'inhibit|לעכב, לבלום|Cold weather will inhibit plant growth.',
    'initial|ראשוני|My initial reaction was doubt.',
    'insight|תובנה|The book offers insight into family life.',
    'integrate|לשלב|We try to integrate new students.',
    'intense|עז, אינטנסיבי|The heat was intense.',
    'interpret|לפרש|How do you interpret this poem?',
    'intervene|להתערב|A neighbor had to intervene.',
    'justify|להצדיק|Can you justify the expense?'
  ];
  var L3 = [
    'aberration|סטייה מהרגיל|The warm week in January was an aberration.',
    'acute|חריף|There is an acute shortage of nurses.',
    'adverse|שלילי, מזיק|The drug had no adverse effects.',
    'aggregate|מצרפי; לצבור|The aggregate score decides the winner.',
    'alleviate|להקל (על כאב או קושי)|Rest can alleviate the pain.',
    'ambivalent|אמביוולנטי, חצוי|She felt ambivalent about moving.',
    'analogous|מקביל, אנלוגי|The heart is analogous to a pump.',
    'anomaly|חריגה|The sensor detected an anomaly.',
    'arduous|מפרך|It was an arduous journey.',
    'articulate|רהוט; לבטא|He is an articulate speaker.',
    'ascertain|לברר, לוודא|We must ascertain the facts.',
    'astute|פיקח, חד|She is an astute observer.',
    'augment|להגדיל, להוסיף על|He took a second job to augment his income.',
    'austere|נזיר, חמור|The room was small and austere.',
    'benevolent|נדיב, טוב לב|A benevolent donor paid for the books.',
    'candid|כן, גלוי לב|Thank you for your candid opinion.',
    'circumvent|לעקוף|They tried to circumvent the rules.',
    'commence|להתחיל|The ceremony will commence at noon.',
    'complacent|שאנן|Success made the team complacent.',
    'concise|תמציתי|Write a concise summary.',
    'concur|להסכים|Most judges concur with this view.',
    'condone|להשלים עם, להתיר|We cannot condone cruelty.',
    'conducive|תורם, מסייע|A quiet room is conducive to study.',
    'conjecture|השערה, ניחוש|The date is only a conjecture.',
    'conspicuous|בולט|The sign should be conspicuous.',
    'contentious|שנוי במחלוקת|Taxes are a contentious subject.',
    'corroborate|לאשש|A second witness can corroborate the story.',
    'curtail|לקצץ|The airline had to curtail flights.',
    'daunting|מרתיע, מאיים|The task looked daunting at first.',
    'deference|כבוד, התחשבות|They stood in deference to the elders.',
    'delineate|לשרטט, להתוות|The report will delineate the problem.',
    'detrimental|מזיק|Smoking is detrimental to health.',
    'dichotomy|חלוקה לשניים מנוגדים|He rejects the dichotomy between work and faith.',
    'diligent|חרוץ, שקדן|A diligent student reviews every day.',
    'discern|להבחין|It was hard to discern the path.',
    'disparity|פער|There is a disparity in income.',
    'disseminate|להפיץ (מידע)|Newspapers disseminate information.',
    'dormant|רדום|The volcano has been dormant for centuries.',
    'dubious|מפוקפק, מוטל בספק|The offer sounded dubious.',
    'eclectic|מגוון ממקורות שונים|He has an eclectic taste in music.',
    'efficacy|יעילות|The efficacy of the vaccine was tested.',
    'elicit|לעורר, להפיק תגובה|The question may elicit a strong reaction.',
    'eloquent|רהוט, נמלץ|Her eloquent speech moved the audience.',
    'elusive|חמקמק|Success proved elusive.',
    'empirical|אמפירי, מבוסס תצפית|The claim needs empirical support.',
    'endeavor|מאמץ, שאיפה|Space travel is a bold endeavor.',
    'engender|להוליד, לגרום|Kindness can engender trust.',
    'enigma|תעלומה|The old map remains an enigma.',
    'ephemeral|חולף, קצר ימים|Fame is often ephemeral.',
    'equivocal|לא חד-משמעי|The results were equivocal.',
    'erroneous|שגוי|That is an erroneous assumption.',
    'exacerbate|להחמיר|Heat will exacerbate the drought.',
    'exemplify|לשמש דוגמה ל|These houses exemplify the local style.',
    'exonerate|לזכות מאשמה|New evidence may exonerate him.',
    'expedite|לזרז|A phone call can expedite the order.',
    'fallacy|טעות לוגית|It is a fallacy that more is always better.',
    'fastidious|בררן, קפדן|He is fastidious about cleanliness.',
    'feeble|חלש|The patient spoke in a feeble voice.',
    'frugal|חסכן|A frugal family wastes little.',
    'futile|חסר תועלת|Arguing with him was futile.',
    'gregarious|חברותי|Dolphins are gregarious animals.',
    'hamper|להכביד, לעכב|Heavy bags hamper movement.',
    'haphazard|אקראי, לא מסודר|The books were piled in a haphazard way.',
    'heed|לשים לב ל, לציית|Please heed the warning.',
    'hierarchy|מדרג|Every army has a clear hierarchy.',
    'immutable|בלתי משתנה|The laws of nature seem immutable.',
    'impartial|חסר פניות|A judge must be impartial.',
    'impede|לעכב, לחסום|Snow may impede traffic.',
    'implausible|לא סביר|His excuse was implausible.',
    'incessant|בלתי פוסק|The incessant noise kept us awake.',
    'indigenous|מקומי, יליד|The plant is indigenous to the desert.',
    'indispensable|שאי אפשר בלעדיו|A good dictionary is indispensable.',
    'ingenious|גאוני, מחוכם|It is an ingenious solution.',
    'innate|מולד|Babies have an innate ability to learn.',
    'innocuous|לא מזיק|The remark seemed innocuous.',
    'intricate|מסובך, עדין|The carpet has an intricate pattern.',
    'lucid|בהיר, צלול|He gave a lucid explanation.',
    'lucrative|רווחי|They found a lucrative market.',
    'meticulous|קפדן, מדקדק|The scribe did meticulous work.',
    'mitigate|למתן, לרכך|Trees mitigate the summer heat.',
    'mundane|שגרתי, יומיומי|Even mundane tasks need care.',
    'negligible|זניח|The difference is negligible.',
    'notorious|ידוע לשמצה|The road is notorious for accidents.',
    'nuance|גוון דק של משמעות|A translator must catch every nuance.',
    'obsolete|מיושן, שיצא משימוש|The fax machine is nearly obsolete.',
    'ominous|מבשר רע|We heard an ominous crack.',
    'onerous|מכביד|The new duties were onerous.',
    'ostensibly|לכאורה|He came ostensibly to help.',
    'paramount|בעל חשיבות עליונה|Safety is of paramount importance.',
    'paucity|מיעוט, דלות|A paucity of data limits the study.',
    'pervasive|נפוץ בכל מקום|Screens have a pervasive effect on our lives.',
    'plausible|סביר, מתקבל על הדעת|That is a plausible explanation.',
    'pragmatic|מעשי|We need a pragmatic solution.',
    'precarious|רעוע, לא יציב|The ladder stood in a precarious position.',
    'preclude|למנוע מראש|The injury may preclude him from playing.',
    'predominant|שולט, עיקרי|Green is the predominant color.',
    'prolific|פורה|He was a prolific writer.',
    'prudent|זהיר, שקול|It is prudent to save some money.',
    'reconcile|ליישב, להשלים בין|It is hard to reconcile the two accounts.',
    'redundant|מיותר|The second sentence is redundant.',
    'refute|להפריך|She used facts to refute the claim.',
    'relinquish|לוותר על|The king had to relinquish power.',
    'resilient|בעל כושר התאוששות|Children are often resilient.',
    'reticent|מאופק, ממעט בדיבור|He is reticent about his past.',
    'scrutinize|לבדוק בקפדנות|Auditors scrutinize the accounts.',
    'spurious|מזויף, כוזב|The link between the two facts is spurious.',
    'substantiate|לבסס בראיות|Can you substantiate the charge?',
    'superfluous|עודף, מיותר|Cut all superfluous words.',
    'tangible|מוחשי|We want tangible results.',
    'tenacious|עיקש, מתמיד|A tenacious climber does not give up.',
    'tentative|זמני, מהוסס|We made a tentative plan.',
    'ubiquitous|נמצא בכל מקום|Mobile phones are ubiquitous.',
    'unprecedented|חסר תקדים|The flood was unprecedented.',
    'viable|בר קיימא|Solar power is a viable option.',
    'volatile|הפכפך, נדיף|The market is volatile.',
    'wane|לדעוך|Interest began to wane.',
    'zealous|נלהב, קנאי לדבר|He is a zealous volunteer.'
  ];
  var WORDS = [];
  [L1, L2, L3].forEach(function (list, i) {
    list.forEach(function (s) { var p = s.split('|'); WORDS.push({ w: p[0], he: p[1], ex: p[2], lv: i + 1 }); });
  });

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quizOptions(word, pool, rnd) {
    var others = shuffle(pool.filter(function (x) { return x.he !== word.he; }), rnd).slice(0, 3).map(function (x) { return x.he; });
    return shuffle(others.concat(word.he), rnd);
  }

  /* ========== 2. מנדטים: סעיפים 81 ו-82 לחוק הבחירות לכנסת ========== */
  var SEATS = 120, PCT = 3.25;
  /* חלוקת total מנדטים בין units ([{v}]) לפי המודד ואז מודדי רשימה. cap = כלל מחצית המנדטים (81(ד)(4)) */
  function divide(units, total, cap) {
    var sum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(sum / total), tie = false;
    if (measure < 1) return null;
    var seats = units.map(function (u) { return Math.floor(u.v / measure); });
    var given = seats.reduce(function (s, n) { return s + n; }, 0), rounds = [];
    if (given > total) return null;
    var base = seats.slice();
    while (given < total) {
      var best = -1;
      for (var i = 0; i < units.length; i++) {
        if (cap && units[i].v * 2 <= sum && seats[i] >= total / 2) continue;
        if (best < 0) { best = i; continue; }
        var d = units[i].v * (seats[best] + 1) - units[best].v * (seats[i] + 1);
        if (d > 0 || (d === 0 && units[i].v > units[best].v)) best = i;
        if (d === 0) tie = true;
      }
      if (best < 0) return null;
      rounds.push({ i: best, value: Math.floor(units[best].v / (seats[best] + 1)) });
      seats[best]++; given++;
    }
    return { measure: measure, sum: sum, base: base, seats: seats, rounds: rounds, tie: tie };
  }

  /* lists: [{name, v, pair}] ; other: קולות כשרים נוספים של רשימות שלא פורטו */
  function mandates(lists, other) {
    var items = lists.filter(function (l) { return l.v > 0; }).map(function (l, i) {
      return { name: l.name || 'רשימה ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'הקלידו קולות לפחות לרשימה אחת.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'בהסכם עודפים משתתפות שתי רשימות בלבד. בדקו את הסימון ' + k + '.' };
      if (groups[k].length === 1) notes.push('הסימון ' + k + ' ניתן לרשימה אחת בלבד, ולכן אין לו השפעה.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('הסכם ' + k + ' לא תקף: לפחות רשימה אחת בו לא עברה את אחוז החסימה.');
    }
    items.forEach(function (l) {
      if (!l.passed) return;
      var g = l.pair && groups[l.pair];
      if (g && g.length === 2 && g[0].passed && g[1].passed) {
        if (done[l.pair]) return;
        done[l.pair] = true;
        units.push({ v: g[0].v + g[1].v, members: g, name: g[0].name + ' + ' + g[1].name });
      } else units.push({ v: l.v, members: [l], name: l.name });
    });
    if (!units.length) return { error: 'אף רשימה לא עברה את אחוז החסימה.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'המספרים קטנים מדי או לא מתאימים לחישוב. הקלידו מספרי קולות, לא אחוזים.' };
    if (measure < 1) return bad;
    /* שלב א: מנדטים לפי המודד לכל רשימה; שלב ב: העודפים, כשזוג קשור נחשב רשימה אחת */
    units.forEach(function (u) {
      u.members.forEach(function (m) { m.base = Math.floor(m.v / measure); });
      u.seats = u.members.reduce(function (s, m) { return s + m.base; }, 0);
    });
    var given = units.reduce(function (s, u) { return s + u.seats; }, 0), rounds = [], tie = false;
    if (given > SEATS) return bad;
    while (given < SEATS) {
      var best = null;
      units.forEach(function (u) {
        if (u.v * 2 <= passedSum && u.seats >= SEATS / 2) return;
        if (!best) { best = u; return; }
        var d = u.v * (best.seats + 1) - best.v * (u.seats + 1);
        if (d > 0 || (d === 0 && u.v > best.v)) best = u;
        if (d === 0) tie = true;
      });
      if (!best) return bad;
      rounds.push({ name: best.name, value: Math.floor(best.v / (best.seats + 1)) });
      best.seats++; given++;
    }
    for (var n = 0; n < units.length; n++) {
      var u = units[n];
      if (u.members.length === 1) u.members[0].seats = u.seats;
      else {
        var inner = u.seats ? divide(u.members, u.seats, false) : null;
        if (!inner) return bad;
        u.members.forEach(function (m, j) { m.seats = inner.seats[j]; });
        tie = tie || inner.tie;
      }
    }
    return { valid: valid, passedSum: passedSum, measure: measure, threshold: Math.ceil(valid * PCT / 100), perSeat: Math.round(valid / SEATS),
      lists: items, units: units, rounds: rounds, notes: notes, tie: tie };
  }

  /* תוצאות הבחירות לכנסת ה-26, 27.10.2026. מקור: ועדת הבחירות המרכזית */
  var K26 = [
    { name: 'מחל – הליכוד', v: 1167591, pair: 'א' }, { name: 'דרך – ישר!', v: 913629, pair: 'ב' }, { name: 'רק – ביחד', v: 532018, pair: 'ג' },
    { name: 'ודם – הרשימה המשותפת', v: 500755, pair: 'ד' }, { name: 'אמת – הדמוקרטים', v: 366278, pair: 'ב' }, { name: 'עם – רע״ם', v: 337720, pair: 'ד' },
    { name: 'ל – ישראל ביתנו', v: 337450, pair: 'ג' }, { name: 'ב – עוצמה יהודית', v: 326793, pair: '' }, { name: 'ג – יהדות התורה', v: 312632, pair: 'ה' },
    { name: 'שס – ש״ס', v: 299533, pair: 'ה' }, { name: 'ט – הציונות הדתית', v: 290549, pair: 'א' }, { name: 'די – המילואימניקים', v: 155199, pair: '' },
    { name: 'ך – עמך ישראל', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'מפלגה א', v: 1400000, pair: 'א' }, { name: 'מפלגה ב', v: 1100000, pair: '' }, { name: 'מפלגה ג', v: 700000, pair: 'א' },
    { name: 'מפלגה ד', v: 500000, pair: '' }, { name: 'מפלגה ה', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'מדרגות (קל)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'פירמידה', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'חלון', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 9, function (c, r) { return c > 1 && c < 6 && r > 2 && r < 6; });
      block(o, 2, 2, 1, 6, 7, function (c, r) { return c > 0 && c < 5 && r > 0 && r < 6; }); return o; } }
  };
  var FACES = 36;
  /* אריח חופשי: אין אריח מעליו, ולפחות אחד הצדדים (ימין או שמאל) פנוי */
  function isFree(pos, alive, i) {
    var t = pos[i], left = false, right = false;
    for (var j = 0; j < pos.length; j++) {
      if (j === i || !alive[j]) continue;
      var o = pos[j], dx = o.x - t.x, dy = o.y - t.y;
      if (o.z === t.z + 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2) return false;
      if (o.z === t.z && Math.abs(dy) < 2) { if (dx === -2) left = true; if (dx === 2) right = true; }
    }
    return !(left && right);
  }
  /* בונים את הלוח מהסוף להתחלה: מוציאים זוגות חופשיים מהצורה ונותנים לכל זוג ציור זהה,
     כך שסדר ההוצאה הוא בעצמו פתרון. */
  function deal(pos, live, pairFaces, rnd) {
    rnd = rnd || Math.random;
    for (var attempt = 0; attempt < 400; attempt++) {
      var alive = live.slice(), faces = [], order = [], bag = shuffle(pairFaces.slice(), rnd), ok = true;
      for (var k = 0; k < bag.length; k++) {
        var free = [];
        for (var i = 0; i < pos.length; i++) if (alive[i] && isFree(pos, alive, i)) free.push(i);
        if (free.length < 2) { ok = false; break; }
        /* עדיפות לאריחים גבוהים, כדי שלא יישאר מגדל שאי אפשר לפרק */
        free.sort(function (a, b) { return pos[b].z - pos[a].z || rnd() - 0.5; });
        var first = rnd() < 0.6 ? free.shift() : free.splice(Math.floor(rnd() * free.length), 1)[0];
        var second = free[Math.floor(rnd() * free.length)];
        faces[first] = faces[second] = bag[k];
        alive[first] = alive[second] = false;
        order.push([first, second]);
      }
      if (ok) return { faces: faces, order: order };
    }
    return null;
  }
  function newGame(key, rnd) {
    var pos = LAYOUTS[key].build(), live = pos.map(function () { return true; }), bag = [];
    for (var i = 0; i < pos.length / 2; i++) bag.push(i % FACES);
    var d = deal(pos, live, bag, rnd);
    return d && { pos: pos, alive: live, faces: d.faces, order: d.order };
  }
  function reshuffle(g, rnd) {
    var count = {}, bag = [];
    g.faces.forEach(function (f, i) { if (g.alive[i]) count[f] = (count[f] || 0) + 1; });
    for (var f in count) for (var n = 0; n < count[f] / 2; n++) bag.push(+f);
    var d = deal(g.pos, g.alive, bag, rnd);
    if (!d) return false;
    g.faces = g.faces.map(function (old, i) { return g.alive[i] ? d.faces[i] : old; });
    g.order = d.order;
    return true;
  }
  function findPair(g) {
    var seen = {};
    for (var i = 0; i < g.pos.length; i++) {
      if (!g.alive[i] || !isFree(g.pos, g.alive, i)) continue;
      if (seen[g.faces[i]] !== undefined) return [seen[g.faces[i]], i];
      seen[g.faces[i]] = i;
    }
    return null;
  }

  var api = { WORDS: WORDS, quizOptions: quizOptions, mandates: mandates, divide: divide, K26: K26, K26_OTHER: K26_OTHER, DEMO: DEMO,
    LAYOUTS: LAYOUTS, isFree: isFree, newGame: newGame, reshuffle: reshuffle, findPair: findPair };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  /* ========== ממשק ========== */
  var doc = root.document;
  function $(el, attr) { return el.querySelector('[data-g46-' + attr + ']'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return n.toLocaleString('en-US'); }
  function copy(text, btn) {
    var ok = function () { var t = btn.textContent; btn.textContent = 'הועתק'; setTimeout(function () { btn.textContent = t; }, 1500); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(ok, function () {});
  }
  function load(key) { try { return JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(key, v) { try { root.localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* אין אחסון */ } }

  /* ----- מילים ----- */
  function psy(box) {
    var KEY = 'gal46-psy', st = load(KEY), known = st.k || {}, missed = st.m || {};
    var level = $(box, 'level'), mode = $(box, 'mode'), stage = $(box, 'stage'), bar = $(box, 'progress');
    var queue = [], cur = null, shown = false;
    if (st.lv) level.value = st.lv;
    if (st.md) mode.value = st.md;
    function pool() { return WORDS.filter(function (x) { return level.value === '0' || String(x.lv) === level.value || (level.value === 'm' && missed[x.w]); }); }
    function persist() { save(KEY, { k: known, m: missed, lv: level.value, md: mode.value }); }
    function progress() {
      var p = pool(), n = p.filter(function (x) { return known[x.w]; }).length;
      bar.textContent = 'ידועות ' + n + ' מתוך ' + p.length + ' · לחזרה: ' + Object.keys(missed).length;
    }
    function next() {
      if (!queue.length) queue = shuffle(pool().filter(function (x) { return !known[x.w]; }));
      cur = queue.shift() || null;
      shown = false;
      draw();
    }
    function draw(picked, options) {
      progress();
      if (!cur) {
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'סיימתם את כל המילים ברמה הזו. בחרו רמה אחרת או אפסו.' : 'אין מילים לחזרה כרגע.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? 'נכון!' : 'לא מדויק.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>למילה הבאה</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>ידעתי</button><button type="button" class="g46-b" data-g46-no>עוד לא</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>הראו תרגום ומשפט</button></div>';
        stage.innerHTML = h;
      }
    }
    function mark(ok) {
      if (ok) { known[cur.w] = 1; delete missed[cur.w]; }
      else { missed[cur.w] = 1; delete known[cur.w]; queue.splice(Math.min(5, queue.length), 0, cur); }
      persist();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-show')) { shown = true; draw(); }
      else if (b.hasAttribute('data-g46-yes')) { mark(true); next(); }
      else if (b.hasAttribute('data-g46-no')) { mark(false); next(); }
      else if (b.hasAttribute('data-g46-next')) next();
      else if (b.hasAttribute('data-g46-opt')) { var v = b.getAttribute('data-g46-opt'); mark(v === cur.he); draw(v, stage._opts); }
      else if (b.hasAttribute('data-g46-reset')) {
        if (!root.confirm('לאפס את ההתקדמות בדף הזה?')) return;
        known = {}; missed = {}; queue = []; persist(); next();
      }
    });
    function change() { queue = []; persist(); next(); }
    level.addEventListener('change', change);
    mode.addEventListener('change', change);
    next();
    if (mode.value === 'cards' && cur) { shown = true; draw(); }
  }

  /* ----- מנדטים ----- */
  function mandat(box) {
    var rows = $(box, 'rows'), other = $(box, 'other'), out = $(box, 'out'), table = $(box, 'result'), info = $(box, 'info'), last = '';
    var PAIRS = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז'];
    function row(l) {
      var d = doc.createElement('div');
      d.className = 'md-row';
      d.innerHTML = '<input type="text" class="g46-in" aria-label="שם הרשימה" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="קולות כשרים" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="הסכם עודפים">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'מנדט שווה ' + num(r.measure) + ' קולות (המודד) · אחוז החסימה: ' + num(r.threshold) + ' קולות';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>רשימה</th><th>קולות</th><th>מנדטים</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'לא עברה') + '</td></tr>';
      }).join('');
      info.textContent = 'סך הקולות הכשרים: ' + num(r.valid) + '. מנדטים שחולקו בשלב העודפים: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' נמצא שוויון מדויק: לפי החוק מכריעה הגרלה של ועדת הבחירות, והמחשבון נתן את המנדט לרשימה הגדולה.' : '');
      last = 'חלוקת מנדטים: ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'רשימה ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'רשימה ' + i, v: 0, pair: '' }; }), 0);
      else if (b.hasAttribute('data-g46-copy')) copy(last, b);
    });
    fill(K26, K26_OTHER);
  }

  /* ----- אריחים ----- */
  var INK = ['#0a4fc4', '#0c7a3d', '#b3261e', '#6b21a8'];
  var PICS = [
    '<path d="M20 4l4.5 11H36l-9 7 3.5 12L20 27l-10.5 7L13 22l-9-7h11.500z" fill="#d97706"/>',
    '<path d="M20 34C4 23 3 13 9 8c5-3 9 0 11 4 2-4 6-7 11-4 6 5 5 15-11 26z" fill="#c0262d"/>',
    '<path d="M6 34C6 14 18 5 35 5c0 19-10 29-27 29l10-13z" fill="#15803d"/>',
    '<path d="M26 4a17 17 0 1 0 10 26A14 14 0 0 1 26 4z" fill="#1d4ed8"/>',
    '<circle cx="20" cy="20" r="8" fill="#ea580c"/><path d="M20 2v7M20 31v7M2 20h7M31 20h7M7 7l5 5M28 28l5 5M7 33l5-5M28 12l5-5" stroke="#ea580c" stroke-width="3.500"/>',
    '<path d="M20 3c8 12 12 17 12 23a12 12 0 0 1-24 0c0-6 4-11 12-23z" fill="#0891b2"/>',
    '<path d="M3 20L20 5l17 15h-5v16h-9V26h-6v10H8V20z" fill="#7c3aed"/>',
    '<g fill="#db2777"><circle cx="20" cy="9" r="7"/><circle cx="31" cy="20" r="7"/><circle cx="20" cy="31" r="7"/><circle cx="9" cy="20" r="7"/></g><circle cx="20" cy="20" r="6" fill="#facc15"/>',
    '<path d="M4 32L6 9l9 10 5-13 5 13 9-10 2 23z" fill="#a16207"/>'
  ];
  var PIC_NAMES = ['כוכב', 'לב', 'עלה', 'ירח', 'שמש', 'טיפה', 'בית', 'פרח', 'כתר'];
  function faceSvg(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1, body = '', i, cols = n < 4 ? 1 : n < 7 ? 2 : 3, rows = Math.ceil(n / cols);
    if (suit === 0) for (i = 0; i < n; i++) body += '<circle cx="' + (40 / cols) * (i % cols + 0.5) + '" cy="' + (40 / rows) * (Math.floor(i / cols) + 0.5) + '" r="5.5" fill="' + INK[0] + '"/>';
    else if (suit === 1) for (i = 0; i < n; i++) body += '<rect x="' + ((40 / cols) * (i % cols + 0.5) - 3) + '" y="' + ((40 / rows) * (Math.floor(i / cols) + 0.5) - 5.5) + '" width="6" height="11" rx="2" fill="' + INK[1] + '"/>';
    else if (suit === 2) body = '<text x="20" y="32" text-anchor="middle" font-size="36" font-weight="800" fill="' + INK[2] + '">' + 'אבגדהוזחט'.charAt(n - 1) + '</text>';
    else body = PICS[n - 1];
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + body + '</svg>';
  }
  function faceName(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1;
    return suit === 0 ? n + ' עיגולים' : suit === 1 ? n + ' פסים' : suit === 2 ? 'האות ' + 'אבגדהוזחט'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'זמן ' + time() + ' · נשארו ' + left() + ' אריחים'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'לחצו על שני אריחים זהים ופתוחים.'; draw(); }
    function draw() {
      var maxX = 0, maxY = 0, maxZ = 0;
      g.pos.forEach(function (p) { maxX = Math.max(maxX, p.x + 2); maxY = Math.max(maxY, p.y + 2); maxZ = Math.max(maxZ, p.z); });
      var lift = 4, width = board.parentNode.clientWidth || 340;
      var tw = Math.min(48, Math.floor((width - maxZ * lift - 4) / (maxX / 2))), th = Math.round(tw * 1.25);
      board.style.width = (tw * maxX / 2 + maxZ * lift + 3) + 'px';
      board.style.height = (th * maxY / 2 + maxZ * lift + 4) + 'px';
      var h = '';
      g.pos.forEach(function (p, i) {
        if (!g.alive[i]) return;
        var open = isFree(g.pos, g.alive, i);
        h += '<button type="button" class="mj-t' + (open ? '' : ' mj-shut') + (i === sel ? ' mj-sel' : '') + (hinted.indexOf(i) >= 0 ? ' mj-hint' : '') +
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', פתוח' : ', חסום') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'כל הכבוד! פיניתם את הלוח בזמן ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'אין כרגע זוג פתוח. לחצו על ערבוב או על ביטול.';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'האריח חסום: מכוסה מלמעלה או נעול משני הצדדים.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = 'זוג!'; }
        else { sel = i; msg.textContent = 'נבחר: ' + faceName(g.faces[i]) + '. מצאו את התאום שלו.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'שני האריחים המסומנים הם זוג.' : 'אין זוג פתוח. נסו ערבוב.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'האריחים שנשארו עורבבו, ויש דרך לפנות את כולם.' : 'מהצורה שנשארה אי אפשר לסיים. לחצו על ביטול ואז ערבבו.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'הזוג האחרון חזר ללוח.'; draw(); }
        else msg.textContent = 'אין מה לבטל.';
      } else if (b.hasAttribute('data-g46-new')) reset();
    });
    layout.addEventListener('change', reset);
    var rt;
    root.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
    reset();
  }

  var KINDS = { psy: psy, mandat: mandat, tiles: tiles };
  [].forEach.call(doc.querySelectorAll('[data-g46]'), function (el) {
    var f = KINDS[el.getAttribute('data-g46')];
    if (f) f(el);
  });
})(typeof window !== 'undefined' ? window : globalThis);
