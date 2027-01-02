/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'ability|capacidad|She has the ability to learn quickly.',
    'absence|ausencia, falta|His absence was noticed by everyone.',
    'accept|aceptar, admitir|The committee will accept new applications.',
    'access|acceso|Students have free access to the library.',
    'achieve|lograr, alcanzar|You can achieve your goal with steady practice.',
    'advantage|ventaja|Living near work is a great advantage.',
    'affect|afectar, influir en|Lack of sleep can affect memory.',
    'ancient|antiguo|They visited an ancient city.',
    'annual|anual|The annual report was published today.',
    'appear|aparecer, parecer|Clouds began to appear in the sky.',
    'approach|enfoque ; acercarse|We need a new approach to this problem.',
    'area|área, zona|This area is rich in water.',
    'argue|sostener, discutir|Some experts argue that the plan is too costly.',
    'attempt|intento ; intentar|His first attempt to fix the clock failed.',
    'avoid|evitar|Try to avoid careless mistakes.',
    'aware|consciente|Are you aware of the risks?',
    'behavior|comportamiento|The study examines the behavior of birds.',
    'belief|creencia, opinión|It is a common belief that practice helps.',
    'benefit|beneficio ; beneficiarse|Exercise has a clear health benefit.',
    'brief|breve, conciso|She gave a brief answer.',
    'cause|causa ; causar|Heavy rain can cause floods.',
    'challenge|reto, desafío|Learning a language is a challenge.',
    'claim|afirmación ; afirmar|The claim has not been proven.',
    'common|común, frecuente|This is a common error.',
    'compare|comparar|Compare the two graphs carefully.',
    'complex|complejo|The brain is a complex organ.',
    'concern|preocupación ; concernir|There is growing concern about air pollution.',
    'conclude|concluir|We can conclude that the method works.',
    'consider|considerar|Please consider all the options.',
    'constant|constante|The machine keeps a constant temperature.',
    'contain|contener|The box may contain old letters.',
    'create|crear|The artist wants to create something new.',
    'culture|cultura|Food is an important part of culture.',
    'current|actual ; corriente|The current price is higher than last year.',
    'damage|daño ; dañar|The storm did serious damage.',
    'decline|descenso ; declinar|There was a decline in sales.',
    'define|definir|It is hard to define happiness.',
    'demand|demanda, exigencia|The demand for water rises in summer.',
    'describe|describir|Can you describe what you saw?',
    'despite|a pesar de|Despite the noise, he kept reading.',
    'develop|desarrollar, desarrollarse|Children develop at different speeds.',
    'discover|descubrir|Researchers hope to discover a cure.',
    'disease|enfermedad|The disease spreads through dirty water.',
    'effort|esfuerzo|The project required a great effort.',
    'encourage|animar, fomentar|Good teachers encourage questions.',
    'environment|medio ambiente|Plastic waste harms the environment.',
    'establish|fundar, establecer|They plan to establish a new school.',
    'evidence|pruebas, evidencia|There is no evidence for that theory.',
    'examine|examinar|The doctor will examine the patient.',
    'exist|existir|Many species no longer exist.',
    'expand|ampliar, dilatarse|Metals expand when heated.',
    'explore|explorar|The team will explore the cave.',
    'feature|característica|A key feature of the phone is its battery.',
    'frequent|habitual, repetido|Power cuts are frequent in this region.',
    'function|función|The function of the heart is to pump blood.',
    'gain|ganancia ; adquirir|You will gain experience in this job.',
    'generate|producir, generar|Wind can generate electricity.',
    'growth|crecimiento|The city saw rapid growth.',
    'harm|daño ; perjudicar|Loud music can harm your hearing.',
    'identify|identificar|Can you identify the main idea?',
    'impact|impacto|The new law had a strong impact.',
    'improve|mejorar, mejorarse|Daily reading will improve your vocabulary.',
    'include|incluir|The price does not include delivery.',
    'increase|aumentar|The population continues to increase.',
    'indicate|indicar|Dark clouds indicate rain.',
    'individual|individuo ; individual|Each individual has different needs.',
    'influence|influencia ; influir|Parents have a great influence on children.',
    'involve|implicar|The job will involve travel.',
    'issue|cuestión, tema|Housing is a serious issue.',
    'lack|escasez, falta|The plants died from a lack of water.',
    'major|principal, importante|Oil is a major source of energy.',
    'method|método|This method saves time.',
    'minor|menor, secundario|We made a minor change to the plan.',
    'observe|observar|Scientists observe the stars at night.',
    'obtain|obtener|You must obtain a permit first.',
    'occur|ocurrir, suceder|Earthquakes occur without warning.',
    'origin|origen, procedencia|The origin of the word is unknown.',
    'period|periodo|It was a difficult period for farmers.',
    'policy|política (norma)|The school changed its policy.',
    'predict|predecir|No one can predict the future exactly.',
    'prevent|prevenir, impedir|Washing hands helps prevent illness.',
    'previous|anterior, previo|The previous owner painted the house.',
    'process|proceso|Learning is a slow process.',
    'produce|producir ; productos agrícolas|These trees produce olives.',
    'provide|proporcionar|The hotel will provide towels.',
    'purpose|propósito|What is the purpose of this meeting?',
    'range|gama, rango|The shop offers a wide range of books.',
    'rare|raro, poco común|This bird is very rare.',
    'recent|reciente|A recent survey shows a change.',
    'reduce|reducir|We should reduce waste.',
    'region|región|The region is famous for its wine.',
    'require|requerir, exigir|Some plants require little light.',
    'research|investigación|Medical research saves lives.',
    'resource|recurso|Water is a precious resource.',
    'response|respuesta, reacción|We received a quick response.',
    'result|resultado|The result surprised the team.',
    'reveal|revelar|The test may reveal the problem.',
    'role|papel, rol|Sleep plays an important role in health.',
    'seek|buscar, pedir|Many people seek advice from friends.',
    'significant|significativo|There was a significant improvement.',
    'similar|parecido, similar|The two answers are similar.',
    'source|fuente|Check the source of the information.',
    'species|especie (biología)|This species lives only on the island.',
    'structure|estructura|The structure of the bridge is strong.',
    'suggest|sugerir, proponer|The data suggest a new trend.',
    'supply|suministro, oferta|The water supply was cut.',
    'survive|sobrevivir|Camels can survive for days without water.',
    'theory|teoría|The theory explains many facts.',
    'threat|amenaza|Fire is a threat to the forest.',
    'tradition|tradición|Lighting candles is an old tradition.',
    'trend|tendencia|Working from home is a growing trend.',
    'value|valor|The painting has a high value.',
    'various|diversos, variados|We tried various solutions.'
  ];
  var L2 = [
    'abandon|abandonar|They had to abandon the ship.',
    'abundant|abundante|Fish are abundant in this lake.',
    'accurate|preciso, exacto|We need accurate measurements.',
    'acknowledge|reconocer|He refused to acknowledge his mistake.',
    'acquire|adquirir|Children acquire language naturally.',
    'adequate|suficiente, adecuado|The room has adequate light.',
    'adjust|ajustar, adaptarse|It takes time to adjust to a new climate.',
    'advocate|abogar por ; defensor|Many doctors advocate regular walking.',
    'allocate|asignar|The city will allocate money for parks.',
    'alter|modificar|Do not alter the original document.',
    'ambiguous|ambiguo|The instructions were ambiguous.',
    'analyze|analizar|Students learn to analyze a text.',
    'anticipate|prever, anticipar|We did not anticipate such a delay.',
    'apparent|evidente, aparente|The reason soon became apparent.',
    'arbitrary|arbitrario|The choice seemed completely arbitrary.',
    'assess|evaluar|Engineers will assess the damage.',
    'assume|suponer, dar por hecho|Do not assume that he agrees.',
    'attribute|atribuir ; atributo|They attribute the success to hard work.',
    'authentic|auténtico|The letter is authentic.',
    'barrier|barrera|Language can be a barrier.',
    'bias|sesgo, parcialidad|A good study tries to avoid bias.',
    'capacity|capacidad, cabida|The hall has a capacity of 300 people.',
    'cease|cesar|The factory will cease production.',
    'coherent|coherente|Her argument was clear and coherent.',
    'coincide|coincidir|The holiday will coincide with the exam.',
    'collapse|derrumbarse ; colapso|The old wall may collapse.',
    'compensate|indemnizar|The company will compensate the workers.',
    'comprehensive|completo, exhaustivo|This is a comprehensive guide.',
    'comprise|comprender, constar de|The collection will comprise fifty stamps.',
    'conceal|ocultar|He tried to conceal his surprise.',
    'confine|limitar, confinar|Please confine your answer to one page.',
    'consent|consentimiento|The patient gave written consent.',
    'consequence|consecuencia|Every choice has a consequence.',
    'conserve|conservar, ahorrar|Turn off lights to conserve energy.',
    'considerable|considerable|The repair took considerable time.',
    'constitute|constituir|Women constitute half of the staff.',
    'constraint|restricción, limitación|Time is the main constraint.',
    'contemporary|contemporáneo|The museum shows contemporary art.',
    'contradict|contradecir|The new findings contradict the old ones.',
    'contribute|contribuir, aportar|Everyone can contribute an idea.',
    'controversy|polémica, controversia|The decision caused a controversy.',
    'conventional|convencional|They used a conventional method.',
    'convey|transmitir, expresar|Words cannot convey my thanks.',
    'crucial|crucial, decisivo|The first minutes are crucial.',
    'decay|cariarse, pudrirse ; descomposición|Sugar can cause teeth to decay.',
    'deduce|deducir|From the footprints we can deduce his route.',
    'deficiency|carencia, deficiencia|Iron deficiency causes tiredness.',
    'deliberate|deliberado, intencional|It was a deliberate act.',
    'depict|representar, retratar|The mural will depict village life.',
    'derive|derivar, provenir|Many words derive from Latin.',
    'deteriorate|deteriorarse|His eyesight began to deteriorate.',
    'devote|dedicar|They devote one hour a day to study.',
    'diminish|disminuir|The pain will slowly diminish.',
    'discrepancy|discrepancia, diferencia|There is a discrepancy between the two reports.',
    'dispute|disputa, litigio|The dispute was settled peacefully.',
    'distinct|distinto, diferenciado|The two dialects are quite distinct.',
    'distort|distorsionar, deformar|Rumors often distort the truth.',
    'diverse|diverso, variado|The island has diverse wildlife.',
    'dominate|dominar|Tall trees dominate the landscape.',
    'durable|duradero, resistente|Steel is a durable material.',
    'eliminate|eliminar|The filter will eliminate most germs.',
    'emerge|surgir, emerger|New facts may emerge.',
    'emphasize|enfatizar, subrayar|The teacher will emphasize key points.',
    'enable|permitir, posibilitar|The ramp will enable wheelchair access.',
    'encounter|encontrarse con ; encuentro|Travelers may encounter problems.',
    'enhance|realzar, mejorar|Spices enhance the flavor.',
    'evaluate|evaluar, valorar|We will evaluate the program in June.',
    'evident|evidente, manifiesto|His joy was evident.',
    'exceed|exceder, superar|Do not exceed the speed limit.',
    'exclude|excluir|We cannot exclude that possibility.',
    'exhaust|agotar, extenuar|Long climbs exhaust the hikers.',
    'exhibit|presentar ; objeto expuesto|Some patients exhibit mild symptoms.',
    'explicit|explícito|The rules are explicit.',
    'exploit|explotar, aprovecharse de|Do not exploit your workers.',
    'facilitate|facilitar|Maps facilitate travel.',
    'feasible|factible, viable|Is the plan feasible?',
    'flexible|flexible|She has flexible working hours.',
    'fluctuate|fluctuar, oscilar|Prices fluctuate during the year.',
    'fundamental|fundamental|Honesty is a fundamental value.',
    'hazard|peligro, riesgo|Loose wires are a hazard.',
    'hinder|obstaculizar|Fog can hinder rescue teams.',
    'hypothesis|hipótesis|The experiment tests a hypothesis.',
    'identical|idéntico|The twins wore identical coats.',
    'illustrate|ilustrar|This example will illustrate the point.',
    'implement|poner en práctica|The school will implement the plan.',
    'imply|dar a entender|His words imply that he knew.',
    'impose|imponer|The council may impose a fine.',
    'incentive|incentivo|A bonus is an incentive to work harder.',
    'incidence|incidencia, frecuencia|The incidence of the disease fell.',
    'inevitable|inevitable|Change is inevitable.',
    'inherent|inherente|Risk is inherent in farming.',
    'inhibit|inhibir, frenar|Cold weather will inhibit plant growth.',
    'initial|inicial|My initial reaction was doubt.',
    'insight|comprensión, revelación|The book offers insight into family life.',
    'integrate|integrar|We try to integrate new students.',
    'intense|intenso|The heat was intense.',
    'interpret|interpretar|How do you interpret this poem?',
    'intervene|intervenir|A neighbor had to intervene.',
    'justify|justificar|Can you justify the expense?'
  ];
  var L3 = [
    'aberration|anomalía, desvío de la norma|The warm week in January was an aberration.',
    'acute|agudo|There is an acute shortage of nurses.',
    'adverse|adverso, indeseado|The drug had no adverse effects.',
    'aggregate|total global ; sumar|The aggregate score decides the winner.',
    'alleviate|aliviar|Rest can alleviate the pain.',
    'ambivalent|ambivalente, indeciso|She felt ambivalent about moving.',
    'analogous|análogo|The heart is analogous to a pump.',
    'anomaly|anomalía|The sensor detected an anomaly.',
    'arduous|arduo|It was an arduous journey.',
    'articulate|elocuente ; expresar|He is an articulate speaker.',
    'ascertain|averiguar, verificar|We must ascertain the facts.',
    'astute|astuto, perspicaz|She is an astute observer.',
    'augment|aumentar, incrementar|He took a second job to augment his income.',
    'austere|austero|The room was small and austere.',
    'benevolent|benévolo, generoso|A benevolent donor paid for the books.',
    'candid|franco, sincero|Thank you for your candid opinion.',
    'circumvent|eludir, sortear|They tried to circumvent the rules.',
    'commence|comenzar|The ceremony will commence at noon.',
    'complacent|autocomplaciente|Success made the team complacent.',
    'concise|conciso|Write a concise summary.',
    'concur|coincidir, estar de acuerdo|Most judges concur with this view.',
    'condone|tolerar, consentir|We cannot condone cruelty.',
    'conducive|propicio|A quiet room is conducive to study.',
    'conjecture|conjetura|The date is only a conjecture.',
    'conspicuous|bien visible, llamativo|The sign should be conspicuous.',
    'contentious|polémico|Taxes are a contentious subject.',
    'corroborate|corroborar|A second witness can corroborate the story.',
    'curtail|recortar|The airline had to curtail flights.',
    'daunting|abrumador, intimidante|The task looked daunting at first.',
    'deference|deferencia|They stood in deference to the elders.',
    'delineate|delimitar, esbozar|The report will delineate the problem.',
    'detrimental|perjudicial|Smoking is detrimental to health.',
    'dichotomy|dicotomía|He rejects the dichotomy between work and faith.',
    'diligent|diligente, aplicado|A diligent student reviews every day.',
    'discern|discernir|It was hard to discern the path.',
    'disparity|disparidad|There is a disparity in income.',
    'disseminate|difundir (información)|Newspapers disseminate information.',
    'dormant|inactivo, latente|The volcano has been dormant for centuries.',
    'dubious|dudoso|The offer sounded dubious.',
    'eclectic|ecléctico|He has an eclectic taste in music.',
    'efficacy|eficacia|The efficacy of the vaccine was tested.',
    'elicit|suscitar, provocar|The question may elicit a strong reaction.',
    'eloquent|elocuente|Her eloquent speech moved the audience.',
    'elusive|esquivo|Success proved elusive.',
    'empirical|empírico|The claim needs empirical support.',
    'endeavor|empresa, esfuerzo|Space travel is a bold endeavor.',
    'engender|engendrar|Kindness can engender trust.',
    'enigma|enigma|The old map remains an enigma.',
    'ephemeral|efímero|Fame is often ephemeral.',
    'equivocal|equívoco|The results were equivocal.',
    'erroneous|erróneo|That is an erroneous assumption.',
    'exacerbate|agravar|Heat will exacerbate the drought.',
    'exemplify|ejemplificar|These houses exemplify the local style.',
    'exonerate|exonerar|New evidence may exonerate him.',
    'expedite|agilizar|A phone call can expedite the order.',
    'fallacy|falacia, idea equivocada|It is a fallacy that more is always better.',
    'fastidious|quisquilloso, meticuloso|He is fastidious about cleanliness.',
    'feeble|débil|The patient spoke in a feeble voice.',
    'frugal|frugal, ahorrativo|A frugal family wastes little.',
    'futile|inútil, vano|Arguing with him was futile.',
    'gregarious|gregario|Dolphins are gregarious animals.',
    'hamper|dificultar, entorpecer|Heavy bags hamper movement.',
    'haphazard|desordenado, al azar|The books were piled in a haphazard way.',
    'heed|hacer caso a|Please heed the warning.',
    'hierarchy|jerarquía|Every army has a clear hierarchy.',
    'immutable|inmutable|The laws of nature seem immutable.',
    'impartial|imparcial|A judge must be impartial.',
    'impede|impedir, estorbar|Snow may impede traffic.',
    'implausible|inverosímil|His excuse was implausible.',
    'incessant|incesante|The incessant noise kept us awake.',
    'indigenous|autóctono, indígena|The plant is indigenous to the desert.',
    'indispensable|indispensable|A good dictionary is indispensable.',
    'ingenious|ingenioso|It is an ingenious solution.',
    'innate|innato|Babies have an innate ability to learn.',
    'innocuous|inofensivo|The remark seemed innocuous.',
    'intricate|intrincado|The carpet has an intricate pattern.',
    'lucid|lúcido, claro|He gave a lucid explanation.',
    'lucrative|lucrativo|They found a lucrative market.',
    'meticulous|minucioso, meticuloso|The scribe did meticulous work.',
    'mitigate|mitigar, atenuar|Trees mitigate the summer heat.',
    'mundane|mundano, cotidiano|Even mundane tasks need care.',
    'negligible|insignificante|The difference is negligible.',
    'notorious|tristemente célebre|The road is notorious for accidents.',
    'nuance|matiz|A translator must catch every nuance.',
    'obsolete|obsoleto|The fax machine is nearly obsolete.',
    'ominous|de mal augurio|We heard an ominous crack.',
    'onerous|oneroso, pesado|The new duties were onerous.',
    'ostensibly|aparentemente|He came ostensibly to help.',
    'paramount|primordial|Safety is of paramount importance.',
    'paucity|escasez|A paucity of data limits the study.',
    'pervasive|omnipresente, extendido|Screens have a pervasive effect on our lives.',
    'plausible|plausible|That is a plausible explanation.',
    'pragmatic|pragmático|We need a pragmatic solution.',
    'precarious|precario|The ladder stood in a precarious position.',
    'preclude|imposibilitar|The injury may preclude him from playing.',
    'predominant|predominante|Green is the predominant color.',
    'prolific|prolífico|He was a prolific writer.',
    'prudent|prudente|It is prudent to save some money.',
    'reconcile|conciliar|It is hard to reconcile the two accounts.',
    'redundant|redundante|The second sentence is redundant.',
    'refute|refutar|She used facts to refute the claim.',
    'relinquish|renunciar a|The king had to relinquish power.',
    'resilient|resiliente|Children are often resilient.',
    'reticent|reservado|He is reticent about his past.',
    'scrutinize|escudriñar|Auditors scrutinize the accounts.',
    'spurious|espurio, falso|The link between the two facts is spurious.',
    'substantiate|fundamentar|Can you substantiate the charge?',
    'superfluous|superfluo|Cut all superfluous words.',
    'tangible|tangible|We want tangible results.',
    'tenacious|tenaz|A tenacious climber does not give up.',
    'tentative|provisional|We made a tentative plan.',
    'ubiquitous|ubicuo|Mobile phones are ubiquitous.',
    'unprecedented|sin precedentes|The flood was unprecedented.',
    'viable|viable|Solar power is a viable option.',
    'volatile|volátil|The market is volatile.',
    'wane|menguar, desvanecerse|Interest began to wane.',
    'zealous|celoso, entusiasta|He is a zealous volunteer.'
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
      return { name: l.name || 'Lista ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'Ingrese votos para al menos una lista.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'Un acuerdo de excedentes une solo dos listas. Revise la marca ' + k + '.' };
      if (groups[k].length === 1) notes.push('La marca ' + k + ' está asignada a una sola lista, por lo que no tiene ningún efecto.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('El acuerdo ' + k + ' no es válido: al menos una de sus listas no superó el umbral electoral.');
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
    if (!units.length) return { error: 'Ninguna lista superó el umbral electoral.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'Los números son demasiado pequeños o no sirven para el cálculo. Ingrese cantidades de votos, no porcentajes.' };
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
    { name: 'Machal – Likud', v: 1167591, pair: 'A' }, { name: 'Derech – Yashar!', v: 913629, pair: 'B' }, { name: 'Rak – Beyajad', v: 532018, pair: 'C' },
    { name: 'Vadam – Lista Conjunta', v: 500755, pair: 'D' }, { name: 'Emet – Los Demócratas', v: 366278, pair: 'B' }, { name: 'Am – Raam', v: 337720, pair: 'D' },
    { name: 'Lamed – Israel Beitenu', v: 337450, pair: 'C' }, { name: 'Bet – Otzma Yehudit', v: 326793, pair: '' }, { name: 'Gimel – Judaísmo Unido de la Torá', v: 312632, pair: 'E' },
    { name: 'Shas – Shas', v: 299533, pair: 'E' }, { name: 'Tet – Sionismo Religioso', v: 290549, pair: 'A' }, { name: 'Dai – Los Reservistas', v: 155199, pair: '' },
    { name: 'Kaf final – Amja Israel', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Partido A', v: 1400000, pair: 'A' }, { name: 'Partido B', v: 1100000, pair: '' }, { name: 'Partido C', v: 700000, pair: 'A' },
    { name: 'Partido D', v: 500000, pair: '' }, { name: 'Partido E', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'Escaleras (fácil)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'Pirámide', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'Ventana', build: function () {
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
    var ok = function () { var t = btn.textContent; btn.textContent = 'Copiado'; setTimeout(function () { btn.textContent = t; }, 1500); };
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
      bar.textContent = 'Conocidas: ' + n + ' de ' + p.length + ' · para repasar: ' + Object.keys(missed).length;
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
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'Terminó todas las palabras de este nivel. Elija otro nivel o reinicie.' : 'No hay palabras para repasar por ahora.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? '¡Correcto!' : 'No del todo.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>Siguiente palabra</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>La sabía</button><button type="button" class="g46-b" data-g46-no>Todavía no</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>Ver la traducción y la oración</button></div>';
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
        if (!root.confirm('¿Reiniciar el progreso en esta página?')) return;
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
      d.innerHTML = '<input type="text" class="g46-in" aria-label="Nombre de la lista" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="Votos válidos" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="Acuerdo de excedentes">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'Un escaño vale ' + num(r.measure) + ' votos (el cociente) · Umbral electoral: ' + num(r.threshold) + ' votos';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>Lista</th><th>Votos</th><th>Escaños</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'No supera el umbral') + '</td></tr>';
      }).join('');
      info.textContent = 'Total de votos válidos: ' + num(r.valid) + '. Escaños repartidos en la etapa de excedentes: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' Se encontró un empate exacto: según la ley, lo decide un sorteo de la comisión electoral; la calculadora asignó el escaño a la lista más grande.' : '');
      last = 'Reparto de escaños: ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'Lista ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'Lista ' + i, v: 0, pair: '' }; }), 0);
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
  var PIC_NAMES = ['estrella', 'corazón', 'hoja', 'luna', 'sol', 'gota', 'casa', 'flor', 'corona'];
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
    return suit === 0 ? n + ' círculo(s)' : suit === 1 ? n + ' barra(s)' : suit === 2 ? 'La letra ' + 'ABCDEFGHI'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'Tiempo ' + time() + ' · quedan: ' + left() + ' fichas'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'Toque dos fichas iguales y libres.'; draw(); }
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
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', libre' : ', bloqueada') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = '¡Muy bien! Despejó el tablero en ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'No hay ningún par libre por ahora. Presione Mezclar o Deshacer.';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'Esta ficha está bloqueada: está cubierta o atrapada por ambos lados.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = '¡Par!'; }
        else { sel = i; msg.textContent = 'Seleccionada: ' + faceName(g.faces[i]) + '. Busque su pareja.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'Las dos fichas marcadas forman un par.' : 'No hay ningún par libre. Pruebe mezclar.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'Las fichas restantes se mezclaron, y existe una forma de retirarlas todas.' : 'La figura restante no permite terminar. Presione Deshacer y luego mezcle.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'El último par volvió al tablero.'; draw(); }
        else msg.textContent = 'No hay nada que deshacer.';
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
