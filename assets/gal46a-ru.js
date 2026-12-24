/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'ability|способность|She has the ability to learn quickly.',
    'absence|отсутствие|His absence was noticed by everyone.',
    'accept|принимать, соглашаться|The committee will accept new applications.',
    'access|доступ|Students have free access to the library.',
    'achieve|достигать|You can achieve your goal with steady practice.',
    'advantage|преимущество|Living near work is a great advantage.',
    'affect|влиять на|Lack of sleep can affect memory.',
    'ancient|древний|They visited an ancient city.',
    'annual|ежегодный|The annual report was published today.',
    'appear|появляться, казаться|Clouds began to appear in the sky.',
    'approach|подход; приближаться|We need a new approach to this problem.',
    'area|район, область|This area is rich in water.',
    'argue|утверждать, спорить|Some experts argue that the plan is too costly.',
    'attempt|попытка; пытаться|His first attempt to fix the clock failed.',
    'avoid|избегать|Try to avoid careless mistakes.',
    'aware|осведомлённый|Are you aware of the risks?',
    'behavior|поведение|The study examines the behavior of birds.',
    'belief|убеждение, вера|It is a common belief that practice helps.',
    'benefit|польза; приносить пользу|Exercise has a clear health benefit.',
    'brief|краткий|She gave a brief answer.',
    'cause|причина; вызывать|Heavy rain can cause floods.',
    'challenge|трудная задача, вызов|Learning a language is a challenge.',
    'claim|заявление; утверждать|The claim has not been proven.',
    'common|распространённый, общий|This is a common error.',
    'compare|сравнивать|Compare the two graphs carefully.',
    'complex|сложный|The brain is a complex organ.',
    'concern|беспокойство; касаться|There is growing concern about air pollution.',
    'conclude|делать вывод, завершать|We can conclude that the method works.',
    'consider|обдумывать, считать|Please consider all the options.',
    'constant|постоянный|The machine keeps a constant temperature.',
    'contain|содержать|The box may contain old letters.',
    'create|создавать|The artist wants to create something new.',
    'culture|культура|Food is an important part of culture.',
    'current|текущий; течение, ток|The current price is higher than last year.',
    'damage|ущерб; повреждать|The storm did serious damage.',
    'decline|спад; отклонять|There was a decline in sales.',
    'define|определять|It is hard to define happiness.',
    'demand|требование, спрос|The demand for water rises in summer.',
    'describe|описывать|Can you describe what you saw?',
    'despite|несмотря на|Despite the noise, he kept reading.',
    'develop|развивать, развиваться|Children develop at different speeds.',
    'discover|обнаруживать|Researchers hope to discover a cure.',
    'disease|болезнь|The disease spreads through dirty water.',
    'effort|усилие|The project required a great effort.',
    'encourage|поощрять|Good teachers encourage questions.',
    'environment|окружающая среда|Plastic waste harms the environment.',
    'establish|основывать, устанавливать|They plan to establish a new school.',
    'evidence|доказательства|There is no evidence for that theory.',
    'examine|изучать, осматривать|The doctor will examine the patient.',
    'exist|существовать|Many species no longer exist.',
    'expand|расширять, расширяться|Metals expand when heated.',
    'explore|исследовать|The team will explore the cave.',
    'feature|особенность, свойство|A key feature of the phone is its battery.',
    'frequent|частый|Power cuts are frequent in this region.',
    'function|функция, назначение|The function of the heart is to pump blood.',
    'gain|выгода; приобретать|You will gain experience in this job.',
    'generate|производить, вырабатывать|Wind can generate electricity.',
    'growth|рост|The city saw rapid growth.',
    'harm|вред; вредить|Loud music can harm your hearing.',
    'identify|распознавать|Can you identify the main idea?',
    'impact|воздействие|The new law had a strong impact.',
    'improve|улучшать, улучшаться|Daily reading will improve your vocabulary.',
    'include|включать|The price does not include delivery.',
    'increase|расти, увеличивать|The population continues to increase.',
    'indicate|указывать на|Dark clouds indicate rain.',
    'individual|отдельный человек; личный|Each individual has different needs.',
    'influence|влияние; влиять|Parents have a great influence on children.',
    'involve|вовлекать, включать в себя|The job will involve travel.',
    'issue|проблема, вопрос|Housing is a serious issue.',
    'lack|нехватка|The plants died from a lack of water.',
    'major|главный, крупный|Oil is a major source of energy.',
    'method|метод|This method saves time.',
    'minor|незначительный|We made a minor change to the plan.',
    'observe|наблюдать, замечать|Scientists observe the stars at night.',
    'obtain|получать|You must obtain a permit first.',
    'occur|происходить|Earthquakes occur without warning.',
    'origin|происхождение|The origin of the word is unknown.',
    'period|период|It was a difficult period for farmers.',
    'policy|политика, правила|The school changed its policy.',
    'predict|предсказывать|No one can predict the future exactly.',
    'prevent|предотвращать|Washing hands helps prevent illness.',
    'previous|предыдущий|The previous owner painted the house.',
    'process|процесс|Learning is a slow process.',
    'produce|производить; продукция|These trees produce olives.',
    'provide|предоставлять|The hotel will provide towels.',
    'purpose|цель|What is the purpose of this meeting?',
    'range|диапазон, ассортимент|The shop offers a wide range of books.',
    'rare|редкий|This bird is very rare.',
    'recent|недавний|A recent survey shows a change.',
    'reduce|сокращать|We should reduce waste.',
    'region|регион|The region is famous for its wine.',
    'require|требовать|Some plants require little light.',
    'research|исследование|Medical research saves lives.',
    'resource|ресурс|Water is a precious resource.',
    'response|ответ, реакция|We received a quick response.',
    'result|результат|The result surprised the team.',
    'reveal|раскрывать, выявлять|The test may reveal the problem.',
    'role|роль|Sleep plays an important role in health.',
    'seek|искать, просить|Many people seek advice from friends.',
    'significant|значительный|There was a significant improvement.',
    'similar|похожий|The two answers are similar.',
    'source|источник|Check the source of the information.',
    'species|вид (биологический)|This species lives only on the island.',
    'structure|конструкция, структура|The structure of the bridge is strong.',
    'suggest|предлагать, указывать|The data suggest a new trend.',
    'supply|снабжение, предложение|The water supply was cut.',
    'survive|выживать|Camels can survive for days without water.',
    'theory|теория|The theory explains many facts.',
    'threat|угроза|Fire is a threat to the forest.',
    'tradition|традиция|Lighting candles is an old tradition.',
    'trend|тенденция|Working from home is a growing trend.',
    'value|ценность|The painting has a high value.',
    'various|различные|We tried various solutions.'
  ];
  var L2 = [
    'abandon|покидать|They had to abandon the ship.',
    'abundant|изобильный|Fish are abundant in this lake.',
    'accurate|точный|We need accurate measurements.',
    'acknowledge|признавать|He refused to acknowledge his mistake.',
    'acquire|приобретать|Children acquire language naturally.',
    'adequate|достаточный|The room has adequate light.',
    'adjust|приспосабливаться, настраивать|It takes time to adjust to a new climate.',
    'advocate|выступать за; сторонник|Many doctors advocate regular walking.',
    'allocate|выделять|The city will allocate money for parks.',
    'alter|изменять|Do not alter the original document.',
    'ambiguous|двусмысленный|The instructions were ambiguous.',
    'analyze|анализировать|Students learn to analyze a text.',
    'anticipate|предвидеть|We did not anticipate such a delay.',
    'apparent|очевидный|The reason soon became apparent.',
    'arbitrary|произвольный|The choice seemed completely arbitrary.',
    'assess|оценивать|Engineers will assess the damage.',
    'assume|предполагать|Do not assume that he agrees.',
    'attribute|приписывать; свойство|They attribute the success to hard work.',
    'authentic|подлинный|The letter is authentic.',
    'barrier|барьер|Language can be a barrier.',
    'bias|предвзятость|A good study tries to avoid bias.',
    'capacity|вместимость, способность|The hall has a capacity of 300 people.',
    'cease|прекращать|The factory will cease production.',
    'coherent|связный, последовательный|Her argument was clear and coherent.',
    'coincide|совпадать по времени|The holiday will coincide with the exam.',
    'collapse|обрушиться; крах|The old wall may collapse.',
    'compensate|возмещать|The company will compensate the workers.',
    'comprehensive|всеобъемлющий|This is a comprehensive guide.',
    'comprise|включать, состоять из|The collection will comprise fifty stamps.',
    'conceal|скрывать|He tried to conceal his surprise.',
    'confine|ограничивать|Please confine your answer to one page.',
    'consent|согласие|The patient gave written consent.',
    'consequence|последствие|Every choice has a consequence.',
    'conserve|беречь, экономить|Turn off lights to conserve energy.',
    'considerable|значительный|The repair took considerable time.',
    'constitute|составлять|Women constitute half of the staff.',
    'constraint|ограничение|Time is the main constraint.',
    'contemporary|современный|The museum shows contemporary art.',
    'contradict|противоречить|The new findings contradict the old ones.',
    'contribute|вносить вклад|Everyone can contribute an idea.',
    'controversy|спор, полемика|The decision caused a controversy.',
    'conventional|общепринятый|They used a conventional method.',
    'convey|передавать, выражать|Words cannot convey my thanks.',
    'crucial|решающий|The first minutes are crucial.',
    'decay|гнить; разрушение|Sugar can cause teeth to decay.',
    'deduce|делать вывод|From the footprints we can deduce his route.',
    'deficiency|дефицит|Iron deficiency causes tiredness.',
    'deliberate|преднамеренный|It was a deliberate act.',
    'depict|изображать|The mural will depict village life.',
    'derive|извлекать, происходить|Many words derive from Latin.',
    'deteriorate|ухудшаться|His eyesight began to deteriorate.',
    'devote|посвящать|They devote one hour a day to study.',
    'diminish|уменьшаться|The pain will slowly diminish.',
    'discrepancy|расхождение|There is a discrepancy between the two reports.',
    'dispute|спор, конфликт|The dispute was settled peacefully.',
    'distinct|отличный, отчётливый|The two dialects are quite distinct.',
    'distort|искажать|Rumors often distort the truth.',
    'diverse|разнообразный|The island has diverse wildlife.',
    'dominate|господствовать|Tall trees dominate the landscape.',
    'durable|долговечный|Steel is a durable material.',
    'eliminate|устранять|The filter will eliminate most germs.',
    'emerge|появляться, всплывать|New facts may emerge.',
    'emphasize|подчёркивать|The teacher will emphasize key points.',
    'enable|давать возможность|The ramp will enable wheelchair access.',
    'encounter|сталкиваться; встреча|Travelers may encounter problems.',
    'enhance|усиливать, улучшать|Spices enhance the flavor.',
    'evaluate|оценивать, судить|We will evaluate the program in June.',
    'evident|явный|His joy was evident.',
    'exceed|превышать|Do not exceed the speed limit.',
    'exclude|исключать|We cannot exclude that possibility.',
    'exhaust|изнурять, истощать|Long climbs exhaust the hikers.',
    'exhibit|проявлять; экспонат|Some patients exhibit mild symptoms.',
    'explicit|ясно выраженный|The rules are explicit.',
    'exploit|эксплуатировать|Do not exploit your workers.',
    'facilitate|облегчать|Maps facilitate travel.',
    'feasible|осуществимый|Is the plan feasible?',
    'flexible|гибкий|She has flexible working hours.',
    'fluctuate|колебаться|Prices fluctuate during the year.',
    'fundamental|основополагающий|Honesty is a fundamental value.',
    'hazard|опасность|Loose wires are a hazard.',
    'hinder|мешать|Fog can hinder rescue teams.',
    'hypothesis|гипотеза|The experiment tests a hypothesis.',
    'identical|одинаковый|The twins wore identical coats.',
    'illustrate|иллюстрировать|This example will illustrate the point.',
    'implement|внедрять|The school will implement the plan.',
    'imply|подразумевать|His words imply that he knew.',
    'impose|налагать, навязывать|The council may impose a fine.',
    'incentive|стимул|A bonus is an incentive to work harder.',
    'incidence|частота случаев|The incidence of the disease fell.',
    'inevitable|неизбежный|Change is inevitable.',
    'inherent|присущий|Risk is inherent in farming.',
    'inhibit|подавлять, тормозить|Cold weather will inhibit plant growth.',
    'initial|первоначальный|My initial reaction was doubt.',
    'insight|понимание, озарение|The book offers insight into family life.',
    'integrate|интегрировать|We try to integrate new students.',
    'intense|сильный, интенсивный|The heat was intense.',
    'interpret|толковать|How do you interpret this poem?',
    'intervene|вмешиваться|A neighbor had to intervene.',
    'justify|оправдывать|Can you justify the expense?'
  ];
  var L3 = [
    'aberration|отклонение от нормы|The warm week in January was an aberration.',
    'acute|острый|There is an acute shortage of nurses.',
    'adverse|неблагоприятный|The drug had no adverse effects.',
    'aggregate|совокупный; накапливать|The aggregate score decides the winner.',
    'alleviate|облегчать (боль, трудности)|Rest can alleviate the pain.',
    'ambivalent|двойственный|She felt ambivalent about moving.',
    'analogous|аналогичный|The heart is analogous to a pump.',
    'anomaly|аномалия|The sensor detected an anomaly.',
    'arduous|изнурительный|It was an arduous journey.',
    'articulate|красноречивый; выражать|He is an articulate speaker.',
    'ascertain|выяснять|We must ascertain the facts.',
    'astute|проницательный|She is an astute observer.',
    'augment|увеличивать|He took a second job to augment his income.',
    'austere|аскетичный, суровый|The room was small and austere.',
    'benevolent|великодушный|A benevolent donor paid for the books.',
    'candid|откровенный|Thank you for your candid opinion.',
    'circumvent|обходить|They tried to circumvent the rules.',
    'commence|начинаться|The ceremony will commence at noon.',
    'complacent|самодовольный|Success made the team complacent.',
    'concise|сжатый, лаконичный|Write a concise summary.',
    'concur|соглашаться|Most judges concur with this view.',
    'condone|мириться с|We cannot condone cruelty.',
    'conducive|способствующий|A quiet room is conducive to study.',
    'conjecture|догадка|The date is only a conjecture.',
    'conspicuous|заметный|The sign should be conspicuous.',
    'contentious|спорный|Taxes are a contentious subject.',
    'corroborate|подтверждать|A second witness can corroborate the story.',
    'curtail|урезать|The airline had to curtail flights.',
    'daunting|пугающий|The task looked daunting at first.',
    'deference|почтение|They stood in deference to the elders.',
    'delineate|очерчивать|The report will delineate the problem.',
    'detrimental|вредный|Smoking is detrimental to health.',
    'dichotomy|деление на противоположности|He rejects the dichotomy between work and faith.',
    'diligent|прилежный|A diligent student reviews every day.',
    'discern|различать|It was hard to discern the path.',
    'disparity|разрыв, неравенство|There is a disparity in income.',
    'disseminate|распространять (информацию)|Newspapers disseminate information.',
    'dormant|спящий|The volcano has been dormant for centuries.',
    'dubious|сомнительный|The offer sounded dubious.',
    'eclectic|разнородный|He has an eclectic taste in music.',
    'efficacy|эффективность|The efficacy of the vaccine was tested.',
    'elicit|вызывать (реакцию)|The question may elicit a strong reaction.',
    'eloquent|красноречивый|Her eloquent speech moved the audience.',
    'elusive|неуловимый|Success proved elusive.',
    'empirical|эмпирический|The claim needs empirical support.',
    'endeavor|стремление, начинание|Space travel is a bold endeavor.',
    'engender|порождать|Kindness can engender trust.',
    'enigma|загадка|The old map remains an enigma.',
    'ephemeral|мимолётный|Fame is often ephemeral.',
    'equivocal|неоднозначный|The results were equivocal.',
    'erroneous|ошибочный|That is an erroneous assumption.',
    'exacerbate|усугублять|Heat will exacerbate the drought.',
    'exemplify|служить примером|These houses exemplify the local style.',
    'exonerate|оправдывать (снимать обвинение)|New evidence may exonerate him.',
    'expedite|ускорять|A phone call can expedite the order.',
    'fallacy|логическая ошибка|It is a fallacy that more is always better.',
    'fastidious|привередливый|He is fastidious about cleanliness.',
    'feeble|слабый|The patient spoke in a feeble voice.',
    'frugal|бережливый|A frugal family wastes little.',
    'futile|бесполезный|Arguing with him was futile.',
    'gregarious|общительный|Dolphins are gregarious animals.',
    'hamper|затруднять|Heavy bags hamper movement.',
    'haphazard|беспорядочный|The books were piled in a haphazard way.',
    'heed|внимать|Please heed the warning.',
    'hierarchy|иерархия|Every army has a clear hierarchy.',
    'immutable|неизменный|The laws of nature seem immutable.',
    'impartial|беспристрастный|A judge must be impartial.',
    'impede|препятствовать|Snow may impede traffic.',
    'implausible|неправдоподобный|His excuse was implausible.',
    'incessant|непрерывный|The incessant noise kept us awake.',
    'indigenous|коренной, местный|The plant is indigenous to the desert.',
    'indispensable|незаменимый|A good dictionary is indispensable.',
    'ingenious|изобретательный|It is an ingenious solution.',
    'innate|врождённый|Babies have an innate ability to learn.',
    'innocuous|безобидный|The remark seemed innocuous.',
    'intricate|замысловатый|The carpet has an intricate pattern.',
    'lucid|ясный|He gave a lucid explanation.',
    'lucrative|прибыльный|They found a lucrative market.',
    'meticulous|тщательный|The scribe did meticulous work.',
    'mitigate|смягчать|Trees mitigate the summer heat.',
    'mundane|обыденный|Even mundane tasks need care.',
    'negligible|ничтожный|The difference is negligible.',
    'notorious|печально известный|The road is notorious for accidents.',
    'nuance|оттенок смысла|A translator must catch every nuance.',
    'obsolete|устаревший|The fax machine is nearly obsolete.',
    'ominous|зловещий|We heard an ominous crack.',
    'onerous|обременительный|The new duties were onerous.',
    'ostensibly|якобы|He came ostensibly to help.',
    'paramount|первостепенный|Safety is of paramount importance.',
    'paucity|скудость|A paucity of data limits the study.',
    'pervasive|повсеместный|Screens have a pervasive effect on our lives.',
    'plausible|правдоподобный|That is a plausible explanation.',
    'pragmatic|практичный|We need a pragmatic solution.',
    'precarious|шаткий|The ladder stood in a precarious position.',
    'preclude|исключать заранее|The injury may preclude him from playing.',
    'predominant|преобладающий|Green is the predominant color.',
    'prolific|плодовитый|He was a prolific writer.',
    'prudent|благоразумный|It is prudent to save some money.',
    'reconcile|согласовывать, примирять|It is hard to reconcile the two accounts.',
    'redundant|избыточный|The second sentence is redundant.',
    'refute|опровергать|She used facts to refute the claim.',
    'relinquish|отказываться от|The king had to relinquish power.',
    'resilient|стойкий|Children are often resilient.',
    'reticent|сдержанный, немногословный|He is reticent about his past.',
    'scrutinize|тщательно проверять|Auditors scrutinize the accounts.',
    'spurious|ложный|The link between the two facts is spurious.',
    'substantiate|обосновывать доказательствами|Can you substantiate the charge?',
    'superfluous|лишний|Cut all superfluous words.',
    'tangible|ощутимый|We want tangible results.',
    'tenacious|упорный|A tenacious climber does not give up.',
    'tentative|предварительный|We made a tentative plan.',
    'ubiquitous|вездесущий|Mobile phones are ubiquitous.',
    'unprecedented|беспрецедентный|The flood was unprecedented.',
    'viable|жизнеспособный|Solar power is a viable option.',
    'volatile|изменчивый, летучий|The market is volatile.',
    'wane|угасать|Interest began to wane.',
    'zealous|рьяный|He is a zealous volunteer.'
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
      return { name: l.name || 'Список ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'Введите голоса хотя бы для одного списка.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'В соглашении об излишках участвуют только два списка. Проверьте отметку ' + k + '.' };
      if (groups[k].length === 1) notes.push('Отметка ' + k + ' стоит только у одного списка, поэтому не действует.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('Соглашение ' + k + ' не действует: хотя бы один его список не преодолел электоральный барьер.');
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
    if (!units.length) return { error: 'Ни один список не преодолел электоральный барьер.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'Числа слишком малы или не подходят для расчёта. Введите число голосов, а не проценты.' };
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
    { name: '«Ликуд»', v: 1167591, pair: 'А' }, { name: '«Яшар!»', v: 913629, pair: 'Б' }, { name: '«Бе-яхад»', v: 532018, pair: 'В' },
    { name: '«Объединённый список»', v: 500755, pair: 'Г' }, { name: '«Демократы»', v: 366278, pair: 'Б' }, { name: '«РААМ»', v: 337720, pair: 'Г' },
    { name: '«Наш дом Израиль»', v: 337450, pair: 'В' }, { name: '«Оцма иегудит»', v: 326793, pair: '' }, { name: '«Яадут ха-Тора»', v: 312632, pair: 'Д' },
    { name: 'ШАС', v: 299533, pair: 'Д' }, { name: '«Ционут датит»', v: 290549, pair: 'А' }, { name: '«Милуимники»', v: 155199, pair: '' },
    { name: '«Амха Исраэль»', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Партия А', v: 1400000, pair: 'А' }, { name: 'Партия Б', v: 1100000, pair: '' }, { name: 'Партия В', v: 700000, pair: 'А' },
    { name: 'Партия Г', v: 500000, pair: '' }, { name: 'Партия Д', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'Ступени (легко)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'Пирамида', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'Окно', build: function () {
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
    var ok = function () { var t = btn.textContent; btn.textContent = 'Скопировано'; setTimeout(function () { btn.textContent = t; }, 1500); };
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
      bar.textContent = 'Знаете: ' + n + ' из ' + p.length + ' · на повторение: ' + Object.keys(missed).length;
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
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'Вы прошли все слова этого уровня. Выберите другой уровень или сбросьте прогресс.' : 'Сейчас нет слов для повторения.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? 'Верно!' : 'Не совсем.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>Следующее слово</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>Знаю</button><button type="button" class="g46-b" data-g46-no>Пока нет</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>Показать перевод и пример</button></div>';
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
        if (!root.confirm('Сбросить прогресс на этой странице?')) return;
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
    var PAIRS = ['', 'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж'];
    function row(l) {
      var d = doc.createElement('div');
      d.className = 'md-row';
      d.innerHTML = '<input type="text" class="g46-in" aria-label="Название списка" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="Действительные голоса" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="Соглашение об излишках">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'Мандат равен ' + num(r.measure) + ' голосам (квота) · электоральный барьер: ' + num(r.threshold) + ' голосов';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>Список</th><th>Голоса</th><th>Мандаты</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'Не прошёл') + '</td></tr>';
      }).join('');
      info.textContent = 'Всего действительных голосов: ' + num(r.valid) + '. Мандатов распределено на этапе излишков: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' Возникло точное равенство: по закону решает жребий избирательной комиссии, а калькулятор отдал мандат более крупному списку.' : '');
      last = 'Распределение мандатов: ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'Список ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'Список ' + i, v: 0, pair: '' }; }), 0);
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
  var PIC_NAMES = ['звезда', 'сердце', 'лист', 'луна', 'солнце', 'капля', 'дом', 'цветок', 'корона'];
  function faceSvg(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1, body = '', i, cols = n < 4 ? 1 : n < 7 ? 2 : 3, rows = Math.ceil(n / cols);
    if (suit === 0) for (i = 0; i < n; i++) body += '<circle cx="' + (40 / cols) * (i % cols + 0.5) + '" cy="' + (40 / rows) * (Math.floor(i / cols) + 0.5) + '" r="5.5" fill="' + INK[0] + '"/>';
    else if (suit === 1) for (i = 0; i < n; i++) body += '<rect x="' + ((40 / cols) * (i % cols + 0.5) - 3) + '" y="' + ((40 / rows) * (Math.floor(i / cols) + 0.5) - 5.5) + '" width="6" height="11" rx="2" fill="' + INK[1] + '"/>';
    else if (suit === 2) body = '<text x="20" y="32" text-anchor="middle" font-size="36" font-weight="800" fill="' + INK[2] + '">' + 'АБВГДЕЖЗИ'.charAt(n - 1) + '</text>';
    else body = PICS[n - 1];
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + body + '</svg>';
  }
  function faceName(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1;
    return suit === 0 ? n + ' кружков' : suit === 1 ? n + ' полосок' : suit === 2 ? 'Буква ' + 'АБВГДЕЖЗИ'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'Время ' + time() + ' · осталось ' + left() + ' плиток'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'Нажмите на две одинаковые открытые плитки.'; draw(); }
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
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', открыта' : ', заблокирована') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'Отлично! Вы очистили поле за время ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'Сейчас нет открытой пары. Нажмите «Перемешать» или «Отменить».';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'Плитка заблокирована: накрыта сверху или заперта с двух сторон.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = 'Пара!'; }
        else { sel = i; msg.textContent = 'Выбрано: ' + faceName(g.faces[i]) + '. Найдите такую же.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'Две отмеченные плитки составляют пару.' : 'Открытой пары нет. Попробуйте перемешать.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'Оставшиеся плитки перемешаны, и их все можно убрать.' : 'С такой раскладкой закончить нельзя. Нажмите «Отменить» и перемешайте.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'Последняя пара вернулась на поле.'; draw(); }
        else msg.textContent = 'Отменять нечего.';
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
