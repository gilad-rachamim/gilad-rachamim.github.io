/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'ability|skill, capability|She has the ability to learn quickly.',
    'absence|being away, lack|His absence was noticed by everyone.',
    'accept|agree to receive|The committee will accept new applications.',
    'access|way in, entry|Students have free access to the library.',
    'achieve|reach, accomplish|You can achieve your goal with steady practice.',
    'advantage|benefit, plus|Living near work is a great advantage.',
    'affect|influence|Lack of sleep can affect memory.',
    'ancient|very old|They visited an ancient city.',
    'annual|yearly|The annual report was published today.',
    'appear|show up, seem|Clouds began to appear in the sky.',
    'approach|way of dealing; come near|We need a new approach to this problem.',
    'area|region, field|This area is rich in water.',
    'argue|claim, dispute|Some experts argue that the plan is too costly.',
    'attempt|try|His first attempt to fix the clock failed.',
    'avoid|keep away from|Try to avoid careless mistakes.',
    'aware|informed, conscious|Are you aware of the risks?',
    'behavior|conduct|The study examines the behavior of birds.',
    'belief|faith, opinion|It is a common belief that practice helps.',
    'benefit|advantage; to help|Exercise has a clear health benefit.',
    'brief|short|She gave a brief answer.',
    'cause|reason; to bring about|Heavy rain can cause floods.',
    'challenge|difficult task|Learning a language is a challenge.',
    'claim|assertion; to assert|The claim has not been proven.',
    'common|usual, shared|This is a common error.',
    'compare|examine side by side|Compare the two graphs carefully.',
    'complex|complicated|The brain is a complex organ.',
    'concern|worry; to relate to|There is growing concern about air pollution.',
    'conclude|decide, finish|We can conclude that the method works.',
    'consider|think about, regard as|Please consider all the options.',
    'constant|fixed, steady|The machine keeps a constant temperature.',
    'contain|hold, include|The box may contain old letters.',
    'create|make|The artist wants to create something new.',
    'culture|way of life and art|Food is an important part of culture.',
    'current|present; a flow|The current price is higher than last year.',
    'damage|harm|The storm did serious damage.',
    'decline|decrease; to refuse|There was a decline in sales.',
    'define|state the meaning of|It is hard to define happiness.',
    'demand|request, need|The demand for water rises in summer.',
    'describe|say what something is like|Can you describe what you saw?',
    'despite|in spite of|Despite the noise, he kept reading.',
    'develop|grow, build up|Children develop at different speeds.',
    'discover|find out|Researchers hope to discover a cure.',
    'disease|illness|The disease spreads through dirty water.',
    'effort|hard work|The project required a great effort.',
    'encourage|give courage to|Good teachers encourage questions.',
    'environment|surroundings|Plastic waste harms the environment.',
    'establish|found, set up|They plan to establish a new school.',
    'evidence|proof|There is no evidence for that theory.',
    'examine|inspect, check|The doctor will examine the patient.',
    'exist|be real|Many species no longer exist.',
    'expand|make larger|Metals expand when heated.',
    'explore|investigate|The team will explore the cave.',
    'feature|trait|A key feature of the phone is its battery.',
    'frequent|happening often|Power cuts are frequent in this region.',
    'function|role; to work|The function of the heart is to pump blood.',
    'gain|profit; to obtain|You will gain experience in this job.',
    'generate|produce|Wind can generate electricity.',
    'growth|increase|The city saw rapid growth.',
    'harm|damage; to hurt|Loud music can harm your hearing.',
    'identify|recognize|Can you identify the main idea?',
    'impact|effect|The new law had a strong impact.',
    'improve|make better|Daily reading will improve your vocabulary.',
    'include|contain|The price does not include delivery.',
    'increase|grow, raise|The population continues to increase.',
    'indicate|point to|Dark clouds indicate rain.',
    'individual|single person; personal|Each individual has different needs.',
    'influence|effect; to affect|Parents have a great influence on children.',
    'involve|include, engage|The job will involve travel.',
    'issue|topic, matter|Housing is a serious issue.',
    'lack|shortage|The plants died from a lack of water.',
    'major|main, large|Oil is a major source of energy.',
    'method|way, technique|This method saves time.',
    'minor|small, secondary|We made a minor change to the plan.',
    'observe|watch, notice|Scientists observe the stars at night.',
    'obtain|get|You must obtain a permit first.',
    'occur|happen|Earthquakes occur without warning.',
    'origin|source|The origin of the word is unknown.',
    'period|span of time|It was a difficult period for farmers.',
    'policy|course of action|The school changed its policy.',
    'predict|foretell|No one can predict the future exactly.',
    'prevent|stop from happening|Washing hands helps prevent illness.',
    'previous|earlier|The previous owner painted the house.',
    'process|series of steps|Learning is a slow process.',
    'produce|make; farm goods|These trees produce olives.',
    'provide|supply|The hotel will provide towels.',
    'purpose|aim|What is the purpose of this meeting?',
    'range|scope, variety|The shop offers a wide range of books.',
    'rare|uncommon|This bird is very rare.',
    'recent|not long ago|A recent survey shows a change.',
    'reduce|make less|We should reduce waste.',
    'region|area|The region is famous for its wine.',
    'require|need|Some plants require little light.',
    'research|study|Medical research saves lives.',
    'resource|asset|Water is a precious resource.',
    'response|reply|We received a quick response.',
    'result|outcome|The result surprised the team.',
    'reveal|make known|The test may reveal the problem.',
    'role|part, function|Sleep plays an important role in health.',
    'seek|look for|Many people seek advice from friends.',
    'significant|important|There was a significant improvement.',
    'similar|alike|The two answers are similar.',
    'source|origin|Check the source of the information.',
    'species|type of living thing|This species lives only on the island.',
    'structure|how something is built|The structure of the bridge is strong.',
    'suggest|propose, hint|The data suggest a new trend.',
    'supply|stock, provision|The water supply was cut.',
    'survive|stay alive|Camels can survive for days without water.',
    'theory|explanation|The theory explains many facts.',
    'threat|danger|Fire is a threat to the forest.',
    'tradition|custom|Lighting candles is an old tradition.',
    'trend|general direction|Working from home is a growing trend.',
    'value|worth|The painting has a high value.',
    'various|different kinds|We tried various solutions.'
  ];
  var L2 = [
    'abandon|leave behind|They had to abandon the ship.',
    'abundant|plentiful|Fish are abundant in this lake.',
    'accurate|exact|We need accurate measurements.',
    'acknowledge|admit|He refused to acknowledge his mistake.',
    'acquire|gain|Children acquire language naturally.',
    'adequate|good enough|The room has adequate light.',
    'adjust|adapt, tune|It takes time to adjust to a new climate.',
    'advocate|support; supporter|Many doctors advocate regular walking.',
    'allocate|set aside|The city will allocate money for parks.',
    'alter|change|Do not alter the original document.',
    'ambiguous|unclear, two-sided|The instructions were ambiguous.',
    'analyze|study closely|Students learn to analyze a text.',
    'anticipate|expect|We did not anticipate such a delay.',
    'apparent|clear, visible|The reason soon became apparent.',
    'arbitrary|random|The choice seemed completely arbitrary.',
    'assess|judge|Engineers will assess the damage.',
    'assume|suppose|Do not assume that he agrees.',
    'attribute|credit to; quality|They attribute the success to hard work.',
    'authentic|genuine|The letter is authentic.',
    'barrier|obstacle|Language can be a barrier.',
    'bias|prejudice|A good study tries to avoid bias.',
    'capacity|volume, ability|The hall has a capacity of 300 people.',
    'cease|stop|The factory will cease production.',
    'coherent|logical, consistent|Her argument was clear and coherent.',
    'coincide|happen together|The holiday will coincide with the exam.',
    'collapse|fall down|The old wall may collapse.',
    'compensate|repay|The company will compensate the workers.',
    'comprehensive|complete|This is a comprehensive guide.',
    'comprise|consist of|The collection will comprise fifty stamps.',
    'conceal|hide|He tried to conceal his surprise.',
    'confine|limit|Please confine your answer to one page.',
    'consent|permission|The patient gave written consent.',
    'consequence|result|Every choice has a consequence.',
    'conserve|save, preserve|Turn off lights to conserve energy.',
    'considerable|large|The repair took considerable time.',
    'constitute|make up|Women constitute half of the staff.',
    'constraint|limitation|Time is the main constraint.',
    'contemporary|modern, of the same time|The museum shows contemporary art.',
    'contradict|go against|The new findings contradict the old ones.',
    'contribute|give toward|Everyone can contribute an idea.',
    'controversy|disagreement|The decision caused a controversy.',
    'conventional|customary|They used a conventional method.',
    'convey|express|Words cannot convey my thanks.',
    'crucial|vital|The first minutes are crucial.',
    'decay|rot|Sugar can cause teeth to decay.',
    'deduce|infer|From the footprints we can deduce his route.',
    'deficiency|shortage, flaw|Iron deficiency causes tiredness.',
    'deliberate|intentional|It was a deliberate act.',
    'depict|portray|The mural will depict village life.',
    'derive|obtain, come from|Many words derive from Latin.',
    'deteriorate|get worse|His eyesight began to deteriorate.',
    'devote|dedicate|They devote one hour a day to study.',
    'diminish|lessen|The pain will slowly diminish.',
    'discrepancy|mismatch|There is a discrepancy between the two reports.',
    'dispute|argument|The dispute was settled peacefully.',
    'distinct|clearly different|The two dialects are quite distinct.',
    'distort|twist|Rumors often distort the truth.',
    'diverse|varied|The island has diverse wildlife.',
    'dominate|rule over|Tall trees dominate the landscape.',
    'durable|long-lasting|Steel is a durable material.',
    'eliminate|remove|The filter will eliminate most germs.',
    'emerge|come out|New facts may emerge.',
    'emphasize|stress|The teacher will emphasize key points.',
    'enable|make possible|The ramp will enable wheelchair access.',
    'encounter|meet; meeting|Travelers may encounter problems.',
    'enhance|improve|Spices enhance the flavor.',
    'evaluate|judge|We will evaluate the program in June.',
    'evident|obvious|His joy was evident.',
    'exceed|go beyond|Do not exceed the speed limit.',
    'exclude|leave out|We cannot exclude that possibility.',
    'exhaust|tire out, use up|Long climbs exhaust the hikers.',
    'exhibit|display|Some patients exhibit mild symptoms.',
    'explicit|clearly stated|The rules are explicit.',
    'exploit|take advantage of|Do not exploit your workers.',
    'facilitate|make easier|Maps facilitate travel.',
    'feasible|possible|Is the plan feasible?',
    'flexible|adaptable|She has flexible working hours.',
    'fluctuate|keep changing|Prices fluctuate during the year.',
    'fundamental|basic|Honesty is a fundamental value.',
    'hazard|danger|Loose wires are a hazard.',
    'hinder|hold back|Fog can hinder rescue teams.',
    'hypothesis|proposed explanation|The experiment tests a hypothesis.',
    'identical|exactly the same|The twins wore identical coats.',
    'illustrate|show by example|This example will illustrate the point.',
    'implement|carry out|The school will implement the plan.',
    'imply|suggest indirectly|His words imply that he knew.',
    'impose|force on|The council may impose a fine.',
    'incentive|motivation|A bonus is an incentive to work harder.',
    'incidence|frequency|The incidence of the disease fell.',
    'inevitable|unavoidable|Change is inevitable.',
    'inherent|built-in|Risk is inherent in farming.',
    'inhibit|restrain|Cold weather will inhibit plant growth.',
    'initial|first|My initial reaction was doubt.',
    'insight|deep understanding|The book offers insight into family life.',
    'integrate|combine|We try to integrate new students.',
    'intense|very strong|The heat was intense.',
    'interpret|explain the meaning|How do you interpret this poem?',
    'intervene|step in|A neighbor had to intervene.',
    'justify|give good reason for|Can you justify the expense?'
  ];
  var L3 = [
    'aberration|deviation|The warm week in January was an aberration.',
    'acute|severe|There is an acute shortage of nurses.',
    'adverse|harmful|The drug had no adverse effects.',
    'aggregate|combined; to collect|The aggregate score decides the winner.',
    'alleviate|ease|Rest can alleviate the pain.',
    'ambivalent|having mixed feelings|She felt ambivalent about moving.',
    'analogous|comparable|The heart is analogous to a pump.',
    'anomaly|irregularity|The sensor detected an anomaly.',
    'arduous|very tiring|It was an arduous journey.',
    'articulate|well-spoken; express|He is an articulate speaker.',
    'ascertain|find out|We must ascertain the facts.',
    'astute|sharp, clever|She is an astute observer.',
    'augment|add to|He took a second job to augment his income.',
    'austere|plain, strict|The room was small and austere.',
    'benevolent|kind, generous|A benevolent donor paid for the books.',
    'candid|honest, frank|Thank you for your candid opinion.',
    'circumvent|get around|They tried to circumvent the rules.',
    'commence|begin|The ceremony will commence at noon.',
    'complacent|self-satisfied|Success made the team complacent.',
    'concise|brief|Write a concise summary.',
    'concur|agree|Most judges concur with this view.',
    'condone|overlook, allow|We cannot condone cruelty.',
    'conducive|helpful toward|A quiet room is conducive to study.',
    'conjecture|guess|The date is only a conjecture.',
    'conspicuous|easy to notice|The sign should be conspicuous.',
    'contentious|causing argument|Taxes are a contentious subject.',
    'corroborate|confirm|A second witness can corroborate the story.',
    'curtail|cut back|The airline had to curtail flights.',
    'daunting|intimidating|The task looked daunting at first.',
    'deference|respect|They stood in deference to the elders.',
    'delineate|outline|The report will delineate the problem.',
    'detrimental|harmful|Smoking is detrimental to health.',
    'dichotomy|split into two opposites|He rejects the dichotomy between work and faith.',
    'diligent|hard-working|A diligent student reviews every day.',
    'discern|notice|It was hard to discern the path.',
    'disparity|gap|There is a disparity in income.',
    'disseminate|spread|Newspapers disseminate information.',
    'dormant|inactive|The volcano has been dormant for centuries.',
    'dubious|doubtful|The offer sounded dubious.',
    'eclectic|from many sources|He has an eclectic taste in music.',
    'efficacy|effectiveness|The efficacy of the vaccine was tested.',
    'elicit|draw out|The question may elicit a strong reaction.',
    'eloquent|fluent, expressive|Her eloquent speech moved the audience.',
    'elusive|hard to catch|Success proved elusive.',
    'empirical|based on observation|The claim needs empirical support.',
    'endeavor|serious attempt|Space travel is a bold endeavor.',
    'engender|cause|Kindness can engender trust.',
    'enigma|mystery|The old map remains an enigma.',
    'ephemeral|short-lived|Fame is often ephemeral.',
    'equivocal|unclear|The results were equivocal.',
    'erroneous|wrong|That is an erroneous assumption.',
    'exacerbate|make worse|Heat will exacerbate the drought.',
    'exemplify|serve as an example|These houses exemplify the local style.',
    'exonerate|clear of blame|New evidence may exonerate him.',
    'expedite|speed up|A phone call can expedite the order.',
    'fallacy|false reasoning|It is a fallacy that more is always better.',
    'fastidious|fussy|He is fastidious about cleanliness.',
    'feeble|weak|The patient spoke in a feeble voice.',
    'frugal|thrifty|A frugal family wastes little.',
    'futile|useless|Arguing with him was futile.',
    'gregarious|sociable|Dolphins are gregarious animals.',
    'hamper|slow down|Heavy bags hamper movement.',
    'haphazard|random, messy|The books were piled in a haphazard way.',
    'heed|pay attention to|Please heed the warning.',
    'hierarchy|ranking system|Every army has a clear hierarchy.',
    'immutable|unchangeable|The laws of nature seem immutable.',
    'impartial|neutral|A judge must be impartial.',
    'impede|obstruct|Snow may impede traffic.',
    'implausible|unlikely|His excuse was implausible.',
    'incessant|nonstop|The incessant noise kept us awake.',
    'indigenous|native|The plant is indigenous to the desert.',
    'indispensable|essential|A good dictionary is indispensable.',
    'ingenious|clever|It is an ingenious solution.',
    'innate|inborn|Babies have an innate ability to learn.',
    'innocuous|harmless|The remark seemed innocuous.',
    'intricate|complex, detailed|The carpet has an intricate pattern.',
    'lucid|clear|He gave a lucid explanation.',
    'lucrative|profitable|They found a lucrative market.',
    'meticulous|very careful|The scribe did meticulous work.',
    'mitigate|soften|Trees mitigate the summer heat.',
    'mundane|ordinary|Even mundane tasks need care.',
    'negligible|tiny|The difference is negligible.',
    'notorious|known for bad things|The road is notorious for accidents.',
    'nuance|shade of meaning|A translator must catch every nuance.',
    'obsolete|outdated|The fax machine is nearly obsolete.',
    'ominous|threatening|We heard an ominous crack.',
    'onerous|burdensome|The new duties were onerous.',
    'ostensibly|seemingly|He came ostensibly to help.',
    'paramount|most important|Safety is of paramount importance.',
    'paucity|scarcity|A paucity of data limits the study.',
    'pervasive|widespread|Screens have a pervasive effect on our lives.',
    'plausible|believable|That is a plausible explanation.',
    'pragmatic|practical|We need a pragmatic solution.',
    'precarious|unstable|The ladder stood in a precarious position.',
    'preclude|prevent in advance|The injury may preclude him from playing.',
    'predominant|dominant|Green is the predominant color.',
    'prolific|highly productive|He was a prolific writer.',
    'prudent|careful|It is prudent to save some money.',
    'reconcile|bring into agreement|It is hard to reconcile the two accounts.',
    'redundant|unnecessary|The second sentence is redundant.',
    'refute|disprove|She used facts to refute the claim.',
    'relinquish|give up|The king had to relinquish power.',
    'resilient|quick to recover|Children are often resilient.',
    'reticent|reserved|He is reticent about his past.',
    'scrutinize|examine carefully|Auditors scrutinize the accounts.',
    'spurious|false|The link between the two facts is spurious.',
    'substantiate|prove|Can you substantiate the charge?',
    'superfluous|extra|Cut all superfluous words.',
    'tangible|touchable, real|We want tangible results.',
    'tenacious|persistent|A tenacious climber does not give up.',
    'tentative|not final|We made a tentative plan.',
    'ubiquitous|found everywhere|Mobile phones are ubiquitous.',
    'unprecedented|never seen before|The flood was unprecedented.',
    'viable|workable|Solar power is a viable option.',
    'volatile|unstable|The market is volatile.',
    'wane|fade|Interest began to wane.',
    'zealous|eager|He is a zealous volunteer.'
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
      return { name: l.name || 'List ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'Enter votes for at least one list.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'A surplus-vote agreement is between two lists only. Check the mark ' + k + '.' };
      if (groups[k].length === 1) notes.push('The mark ' + k + ' was given to one list only, so it has no effect.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('The agreement ' + k + ' is not valid: at least one of its lists did not pass the electoral threshold.');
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
    if (!units.length) return { error: 'No list passed the electoral threshold.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'The numbers are too small or not suitable for the calculation. Enter vote counts, not percentages.' };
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
    { name: 'Machal – Likud', v: 1167591, pair: 'A' }, { name: 'Derech – Yashar!', v: 913629, pair: 'B' }, { name: 'Rak – Beyachad', v: 532018, pair: 'C' },
    { name: 'Vadam – Joint List', v: 500755, pair: 'D' }, { name: 'Emet – The Democrats', v: 366278, pair: 'B' }, { name: 'Am – Ra\'am', v: 337720, pair: 'D' },
    { name: 'L – Yisrael Beiteinu', v: 337450, pair: 'C' }, { name: 'B – Otzma Yehudit', v: 326793, pair: '' }, { name: 'G – United Torah Judaism', v: 312632, pair: 'E' },
    { name: 'Shas', v: 299533, pair: 'E' }, { name: 'T – Religious Zionism', v: 290549, pair: 'A' }, { name: 'Di – The Reservists', v: 155199, pair: '' },
    { name: 'Kh – Amcha Yisrael', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Party A', v: 1400000, pair: 'A' }, { name: 'Party B', v: 1100000, pair: '' }, { name: 'Party C', v: 700000, pair: 'A' },
    { name: 'Party D', v: 500000, pair: '' }, { name: 'Party E', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'Steps (easy)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'Pyramid', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'Window', build: function () {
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
    var ok = function () { var t = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = t; }, 1500); };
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
      bar.textContent = 'Known: ' + n + ' of ' + p.length + ' · To review: ' + Object.keys(missed).length;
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
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'You\'ve finished all the words at this level. Choose another level or reset.' : 'No words to review right now.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? 'Correct!' : 'Not quite.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>Next word</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>I knew it</button><button type="button" class="g46-b" data-g46-no>Not yet</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>Show meaning and sentence</button></div>';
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
        if (!root.confirm('Reset your progress on this page?')) return;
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
    var PAIRS = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];
    function row(l) {
      var d = doc.createElement('div');
      d.className = 'md-row';
      d.innerHTML = '<input type="text" class="g46-in" aria-label="List name" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="Valid votes" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="Surplus-vote agreement">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'One seat equals ' + num(r.measure) + ' votes (the measure) · Electoral threshold: ' + num(r.threshold) + ' votes';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>List</th><th>Votes</th><th>Seats</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'Did not pass') + '</td></tr>';
      }).join('');
      info.textContent = 'Total valid votes: ' + num(r.valid) + '. Seats allocated in the surplus stage: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' An exact tie was found: by law the Election Committee draws lots, and the calculator gave the seat to the larger list.' : '');
      last = 'Seat allocation: ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'List ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'List ' + i, v: 0, pair: '' }; }), 0);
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
  var PIC_NAMES = ['Star', 'Heart', 'Leaf', 'Moon', 'Sun', 'Drop', 'House', 'Flower', 'Crown'];
  function faceSvg(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1, body = '', i, cols = n < 4 ? 1 : n < 7 ? 2 : 3, rows = Math.ceil(n / cols);
    if (suit === 0) for (i = 0; i < n; i++) body += '<circle cx="' + (40 / cols) * (i % cols + 0.5) + '" cy="' + (40 / rows) * (Math.floor(i / cols) + 0.5) + '" r="5.5" fill="' + INK[0] + '"/>';
    else if (suit === 1) for (i = 0; i < n; i++) body += '<rect x="' + ((40 / cols) * (i % cols + 0.5) - 3) + '" y="' + ((40 / rows) * (Math.floor(i / cols) + 0.5) - 5.5) + '" width="6" height="11" rx="2" fill="' + INK[1] + '"/>';
    else if (suit === 2) body = '<text x="20" y="32" text-anchor="middle" font-size="36" font-weight="800" fill="' + INK[2] + '">' + 'ABCDEFGHI'.charAt(n - 1) + '</text>';
    else body = PICS[n - 1];
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + body + '</svg>';
  }
  function faceName(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1;
    return suit === 0 ? n + ' circles' : suit === 1 ? n + ' stripes' : suit === 2 ? 'Letter ' + 'ABCDEFGHI'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'Time ' + time() + ' · ' + left() + ' tiles left'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'Tap two matching open tiles.'; draw(); }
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
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', open' : ', blocked') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'Well done! You cleared the board in ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'There is no open pair right now. Tap Shuffle or Undo.';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'This tile is blocked: covered from above or locked on both sides.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = 'A pair!'; }
        else { sel = i; msg.textContent = 'Selected: ' + faceName(g.faces[i]) + '. Now find its twin.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'The two marked tiles are a pair.' : 'No open pair. Try Shuffle.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'The remaining tiles were shuffled, and there is a way to clear them all.' : 'This shape can\'t be finished. Tap Undo and then shuffle.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'The last pair is back on the board.'; draw(); }
        else msg.textContent = 'Nothing to undo.';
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
