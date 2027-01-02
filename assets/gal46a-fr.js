/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'ability|capacité|She has the ability to learn quickly.',
    'absence|absence, manque|His absence was noticed by everyone.',
    'accept|accepter, consentir|The committee will accept new applications.',
    'access|accès|Students have free access to the library.',
    'achieve|atteindre|You can achieve your goal with steady practice.',
    'advantage|avantage|Living near work is a great advantage.',
    'affect|affecter, influer sur|Lack of sleep can affect memory.',
    'ancient|ancien, antique|They visited an ancient city.',
    'annual|annuel|The annual report was published today.',
    'appear|apparaître, sembler|Clouds began to appear in the sky.',
    'approach|approche ; s’approcher|We need a new approach to this problem.',
    'area|zone, domaine|This area is rich in water.',
    'argue|affirmer, débattre|Some experts argue that the plan is too costly.',
    'attempt|tentative ; tenter|His first attempt to fix the clock failed.',
    'avoid|éviter|Try to avoid careless mistakes.',
    'aware|conscient|Are you aware of the risks?',
    'behavior|comportement|The study examines the behavior of birds.',
    'belief|croyance, opinion|It is a common belief that practice helps.',
    'benefit|avantage, bienfait ; profiter|Exercise has a clear health benefit.',
    'brief|bref, concis|She gave a brief answer.',
    'cause|cause ; causer|Heavy rain can cause floods.',
    'challenge|défi|Learning a language is a challenge.',
    'claim|affirmation ; affirmer|The claim has not been proven.',
    'common|courant, commun|This is a common error.',
    'compare|comparer|Compare the two graphs carefully.',
    'complex|complexe|The brain is a complex organ.',
    'concern|inquiétude ; concerner|There is growing concern about air pollution.',
    'conclude|conclure, achever|We can conclude that the method works.',
    'consider|envisager, considérer|Please consider all the options.',
    'constant|constant|The machine keeps a constant temperature.',
    'contain|contenir|The box may contain old letters.',
    'create|créer|The artist wants to create something new.',
    'culture|culture|Food is an important part of culture.',
    'current|actuel ; courant|The current price is higher than last year.',
    'damage|dégâts ; endommager|The storm did serious damage.',
    'decline|baisse ; décliner|There was a decline in sales.',
    'define|définir|It is hard to define happiness.',
    'demand|demande, exigence|The demand for water rises in summer.',
    'describe|décrire|Can you describe what you saw?',
    'despite|malgré|Despite the noise, he kept reading.',
    'develop|développer, se développer|Children develop at different speeds.',
    'discover|découvrir|Researchers hope to discover a cure.',
    'disease|maladie|The disease spreads through dirty water.',
    'effort|effort|The project required a great effort.',
    'encourage|encourager|Good teachers encourage questions.',
    'environment|environnement|Plastic waste harms the environment.',
    'establish|fonder, établir|They plan to establish a new school.',
    'evidence|preuves, témoignage|There is no evidence for that theory.',
    'examine|examiner|The doctor will examine the patient.',
    'exist|exister|Many species no longer exist.',
    'expand|agrandir, se dilater|Metals expand when heated.',
    'explore|explorer|The team will explore the cave.',
    'feature|caractéristique|A key feature of the phone is its battery.',
    'frequent|fréquent|Power cuts are frequent in this region.',
    'function|fonction, rôle|The function of the heart is to pump blood.',
    'gain|gain ; acquérir|You will gain experience in this job.',
    'generate|produire, générer|Wind can generate electricity.',
    'growth|croissance|The city saw rapid growth.',
    'harm|tort ; nuire|Loud music can harm your hearing.',
    'identify|identifier|Can you identify the main idea?',
    'impact|impact|The new law had a strong impact.',
    'improve|améliorer, s’améliorer|Daily reading will improve your vocabulary.',
    'include|inclure|The price does not include delivery.',
    'increase|augmenter|The population continues to increase.',
    'indicate|indiquer|Dark clouds indicate rain.',
    'individual|individu ; individuel|Each individual has different needs.',
    'influence|influence ; influencer|Parents have a great influence on children.',
    'involve|impliquer|The job will involve travel.',
    'issue|question, sujet|Housing is a serious issue.',
    'lack|manque, pénurie|The plants died from a lack of water.',
    'major|majeur, principal|Oil is a major source of energy.',
    'method|méthode|This method saves time.',
    'minor|mineur, secondaire|We made a minor change to the plan.',
    'observe|observer, remarquer|Scientists observe the stars at night.',
    'obtain|obtenir|You must obtain a permit first.',
    'occur|se produire|Earthquakes occur without warning.',
    'origin|origine, provenance|The origin of the word is unknown.',
    'period|période|It was a difficult period for farmers.',
    'policy|politique (ligne de conduite)|The school changed its policy.',
    'predict|prédire|No one can predict the future exactly.',
    'prevent|empêcher|Washing hands helps prevent illness.',
    'previous|précédent|The previous owner painted the house.',
    'process|processus|Learning is a slow process.',
    'produce|produire ; produits|These trees produce olives.',
    'provide|fournir|The hotel will provide towels.',
    'purpose|but|What is the purpose of this meeting?',
    'range|gamme, portée|The shop offers a wide range of books.',
    'rare|rare|This bird is very rare.',
    'recent|récent|A recent survey shows a change.',
    'reduce|réduire|We should reduce waste.',
    'region|région|The region is famous for its wine.',
    'require|exiger, nécessiter|Some plants require little light.',
    'research|recherche|Medical research saves lives.',
    'resource|ressource|Water is a precious resource.',
    'response|réponse, réaction|We received a quick response.',
    'result|résultat|The result surprised the team.',
    'reveal|révéler|The test may reveal the problem.',
    'role|rôle|Sleep plays an important role in health.',
    'seek|chercher, demander|Many people seek advice from friends.',
    'significant|significatif|There was a significant improvement.',
    'similar|semblable|The two answers are similar.',
    'source|source|Check the source of the information.',
    'species|espèce (biologie)|This species lives only on the island.',
    'structure|structure|The structure of the bridge is strong.',
    'suggest|suggérer, proposer|The data suggest a new trend.',
    'supply|approvisionnement, offre|The water supply was cut.',
    'survive|survivre|Camels can survive for days without water.',
    'theory|théorie|The theory explains many facts.',
    'threat|menace|Fire is a threat to the forest.',
    'tradition|tradition|Lighting candles is an old tradition.',
    'trend|tendance|Working from home is a growing trend.',
    'value|valeur|The painting has a high value.',
    'various|divers, variés|We tried various solutions.'
  ];
  var L2 = [
    'abandon|abandonner|They had to abandon the ship.',
    'abundant|abondant|Fish are abundant in this lake.',
    'accurate|précis|We need accurate measurements.',
    'acknowledge|reconnaître|He refused to acknowledge his mistake.',
    'acquire|acquérir|Children acquire language naturally.',
    'adequate|suffisant, adéquat|The room has adequate light.',
    'adjust|ajuster, s’adapter|It takes time to adjust to a new climate.',
    'advocate|préconiser ; partisan|Many doctors advocate regular walking.',
    'allocate|allouer|The city will allocate money for parks.',
    'alter|modifier|Do not alter the original document.',
    'ambiguous|ambigu|The instructions were ambiguous.',
    'analyze|analyser|Students learn to analyze a text.',
    'anticipate|anticiper|We did not anticipate such a delay.',
    'apparent|évident, apparent|The reason soon became apparent.',
    'arbitrary|arbitraire|The choice seemed completely arbitrary.',
    'assess|évaluer|Engineers will assess the damage.',
    'assume|supposer|Do not assume that he agrees.',
    'attribute|attribuer ; attribut|They attribute the success to hard work.',
    'authentic|authentique|The letter is authentic.',
    'barrier|barrière|Language can be a barrier.',
    'bias|biais, parti pris|A good study tries to avoid bias.',
    'capacity|capacité, contenance|The hall has a capacity of 300 people.',
    'cease|cesser|The factory will cease production.',
    'coherent|cohérent|Her argument was clear and coherent.',
    'coincide|coïncider|The holiday will coincide with the exam.',
    'collapse|s’effondrer ; effondrement|The old wall may collapse.',
    'compensate|dédommager|The company will compensate the workers.',
    'comprehensive|complet, exhaustif|This is a comprehensive guide.',
    'comprise|comprendre, se composer de|The collection will comprise fifty stamps.',
    'conceal|dissimuler|He tried to conceal his surprise.',
    'confine|limiter, confiner|Please confine your answer to one page.',
    'consent|consentement|The patient gave written consent.',
    'consequence|conséquence|Every choice has a consequence.',
    'conserve|préserver, économiser|Turn off lights to conserve energy.',
    'considerable|considérable|The repair took considerable time.',
    'constitute|constituer|Women constitute half of the staff.',
    'constraint|contrainte|Time is the main constraint.',
    'contemporary|contemporain|The museum shows contemporary art.',
    'contradict|contredire|The new findings contradict the old ones.',
    'contribute|contribuer|Everyone can contribute an idea.',
    'controversy|controverse|The decision caused a controversy.',
    'conventional|conventionnel|They used a conventional method.',
    'convey|transmettre, exprimer|Words cannot convey my thanks.',
    'crucial|crucial|The first minutes are crucial.',
    'decay|se carier, pourrir ; pourriture|Sugar can cause teeth to decay.',
    'deduce|déduire|From the footprints we can deduce his route.',
    'deficiency|carence, déficience|Iron deficiency causes tiredness.',
    'deliberate|délibéré|It was a deliberate act.',
    'depict|représenter, dépeindre|The mural will depict village life.',
    'derive|tirer, provenir|Many words derive from Latin.',
    'deteriorate|se détériorer|His eyesight began to deteriorate.',
    'devote|consacrer|They devote one hour a day to study.',
    'diminish|diminuer|The pain will slowly diminish.',
    'discrepancy|divergence, écart|There is a discrepancy between the two reports.',
    'dispute|litige, différend|The dispute was settled peacefully.',
    'distinct|distinct|The two dialects are quite distinct.',
    'distort|déformer|Rumors often distort the truth.',
    'diverse|diversifié|The island has diverse wildlife.',
    'dominate|dominer|Tall trees dominate the landscape.',
    'durable|durable, résistant|Steel is a durable material.',
    'eliminate|éliminer|The filter will eliminate most germs.',
    'emerge|émerger|New facts may emerge.',
    'emphasize|souligner|The teacher will emphasize key points.',
    'enable|permettre|The ramp will enable wheelchair access.',
    'encounter|rencontrer ; rencontre|Travelers may encounter problems.',
    'enhance|rehausser, améliorer|Spices enhance the flavor.',
    'evaluate|évaluer, juger|We will evaluate the program in June.',
    'evident|manifeste|His joy was evident.',
    'exceed|dépasser|Do not exceed the speed limit.',
    'exclude|exclure|We cannot exclude that possibility.',
    'exhaust|épuiser|Long climbs exhaust the hikers.',
    'exhibit|présenter ; pièce exposée|Some patients exhibit mild symptoms.',
    'explicit|explicite|The rules are explicit.',
    'exploit|exploiter|Do not exploit your workers.',
    'facilitate|faciliter|Maps facilitate travel.',
    'feasible|faisable|Is the plan feasible?',
    'flexible|flexible|She has flexible working hours.',
    'fluctuate|fluctuer|Prices fluctuate during the year.',
    'fundamental|fondamental|Honesty is a fundamental value.',
    'hazard|danger, risque|Loose wires are a hazard.',
    'hinder|entraver|Fog can hinder rescue teams.',
    'hypothesis|hypothèse|The experiment tests a hypothesis.',
    'identical|identique|The twins wore identical coats.',
    'illustrate|illustrer|This example will illustrate the point.',
    'implement|mettre en œuvre|The school will implement the plan.',
    'imply|sous-entendre|His words imply that he knew.',
    'impose|imposer|The council may impose a fine.',
    'incentive|incitation|A bonus is an incentive to work harder.',
    'incidence|incidence, fréquence|The incidence of the disease fell.',
    'inevitable|inévitable|Change is inevitable.',
    'inherent|inhérent|Risk is inherent in farming.',
    'inhibit|inhiber, freiner|Cold weather will inhibit plant growth.',
    'initial|initial|My initial reaction was doubt.',
    'insight|aperçu, éclairage|The book offers insight into family life.',
    'integrate|intégrer|We try to integrate new students.',
    'intense|intense|The heat was intense.',
    'interpret|interpréter|How do you interpret this poem?',
    'intervene|intervenir|A neighbor had to intervene.',
    'justify|justifier|Can you justify the expense?'
  ];
  var L3 = [
    'aberration|anomalie, écart à la norme|The warm week in January was an aberration.',
    'acute|aigu|There is an acute shortage of nurses.',
    'adverse|néfaste, indésirable|The drug had no adverse effects.',
    'aggregate|global ; agréger|The aggregate score decides the winner.',
    'alleviate|soulager|Rest can alleviate the pain.',
    'ambivalent|ambivalent, partagé|She felt ambivalent about moving.',
    'analogous|analogue|The heart is analogous to a pump.',
    'anomaly|anomalie|The sensor detected an anomaly.',
    'arduous|ardu|It was an arduous journey.',
    'articulate|éloquent ; formuler|He is an articulate speaker.',
    'ascertain|établir, vérifier|We must ascertain the facts.',
    'astute|perspicace|She is an astute observer.',
    'augment|augmenter, accroître|He took a second job to augment his income.',
    'austere|austère|The room was small and austere.',
    'benevolent|bienveillant, généreux|A benevolent donor paid for the books.',
    'candid|franc, sincère|Thank you for your candid opinion.',
    'circumvent|contourner|They tried to circumvent the rules.',
    'commence|commencer|The ceremony will commence at noon.',
    'complacent|complaisant, trop sûr de soi|Success made the team complacent.',
    'concise|concis|Write a concise summary.',
    'concur|être d’accord|Most judges concur with this view.',
    'condone|tolérer, cautionner|We cannot condone cruelty.',
    'conducive|propice|A quiet room is conducive to study.',
    'conjecture|conjecture|The date is only a conjecture.',
    'conspicuous|bien visible|The sign should be conspicuous.',
    'contentious|controversé|Taxes are a contentious subject.',
    'corroborate|corroborer|A second witness can corroborate the story.',
    'curtail|réduire|The airline had to curtail flights.',
    'daunting|intimidant|The task looked daunting at first.',
    'deference|déférence|They stood in deference to the elders.',
    'delineate|délimiter, esquisser|The report will delineate the problem.',
    'detrimental|nocif|Smoking is detrimental to health.',
    'dichotomy|dichotomie|He rejects the dichotomy between work and faith.',
    'diligent|assidu|A diligent student reviews every day.',
    'discern|discerner|It was hard to discern the path.',
    'disparity|disparité|There is a disparity in income.',
    'disseminate|diffuser (des informations)|Newspapers disseminate information.',
    'dormant|dormant, assoupi|The volcano has been dormant for centuries.',
    'dubious|douteux|The offer sounded dubious.',
    'eclectic|éclectique|He has an eclectic taste in music.',
    'efficacy|efficacité|The efficacy of the vaccine was tested.',
    'elicit|susciter|The question may elicit a strong reaction.',
    'eloquent|éloquent|Her eloquent speech moved the audience.',
    'elusive|insaisissable|Success proved elusive.',
    'empirical|empirique|The claim needs empirical support.',
    'endeavor|entreprise, effort|Space travel is a bold endeavor.',
    'engender|engendrer|Kindness can engender trust.',
    'enigma|énigme|The old map remains an enigma.',
    'ephemeral|éphémère|Fame is often ephemeral.',
    'equivocal|équivoque|The results were equivocal.',
    'erroneous|erroné|That is an erroneous assumption.',
    'exacerbate|aggraver|Heat will exacerbate the drought.',
    'exemplify|illustrer par l’exemple|These houses exemplify the local style.',
    'exonerate|disculper|New evidence may exonerate him.',
    'expedite|accélérer|A phone call can expedite the order.',
    'fallacy|sophisme, idée fausse|It is a fallacy that more is always better.',
    'fastidious|méticuleux, pointilleux|He is fastidious about cleanliness.',
    'feeble|faible|The patient spoke in a feeble voice.',
    'frugal|économe|A frugal family wastes little.',
    'futile|futile, vain|Arguing with him was futile.',
    'gregarious|grégaire|Dolphins are gregarious animals.',
    'hamper|gêner, entraver|Heavy bags hamper movement.',
    'haphazard|désordonné|The books were piled in a haphazard way.',
    'heed|tenir compte de|Please heed the warning.',
    'hierarchy|hiérarchie|Every army has a clear hierarchy.',
    'immutable|immuable|The laws of nature seem immutable.',
    'impartial|impartial|A judge must be impartial.',
    'impede|entraver|Snow may impede traffic.',
    'implausible|invraisemblable|His excuse was implausible.',
    'incessant|incessant|The incessant noise kept us awake.',
    'indigenous|indigène|The plant is indigenous to the desert.',
    'indispensable|indispensable|A good dictionary is indispensable.',
    'ingenious|ingénieux|It is an ingenious solution.',
    'innate|inné|Babies have an innate ability to learn.',
    'innocuous|inoffensif|The remark seemed innocuous.',
    'intricate|complexe, délicat|The carpet has an intricate pattern.',
    'lucid|lucide, clair|He gave a lucid explanation.',
    'lucrative|lucratif|They found a lucrative market.',
    'meticulous|méticuleux|The scribe did meticulous work.',
    'mitigate|atténuer|Trees mitigate the summer heat.',
    'mundane|banal, quotidien|Even mundane tasks need care.',
    'negligible|négligeable|The difference is negligible.',
    'notorious|tristement célèbre|The road is notorious for accidents.',
    'nuance|nuance|A translator must catch every nuance.',
    'obsolete|obsolète|The fax machine is nearly obsolete.',
    'ominous|de mauvais augure|We heard an ominous crack.',
    'onerous|pesant|The new duties were onerous.',
    'ostensibly|apparemment|He came ostensibly to help.',
    'paramount|primordial|Safety is of paramount importance.',
    'paucity|rareté|A paucity of data limits the study.',
    'pervasive|omniprésent|Screens have a pervasive effect on our lives.',
    'plausible|plausible|That is a plausible explanation.',
    'pragmatic|pragmatique|We need a pragmatic solution.',
    'precarious|précaire|The ladder stood in a precarious position.',
    'preclude|empêcher|The injury may preclude him from playing.',
    'predominant|prédominant|Green is the predominant color.',
    'prolific|prolifique|He was a prolific writer.',
    'prudent|prudent|It is prudent to save some money.',
    'reconcile|concilier|It is hard to reconcile the two accounts.',
    'redundant|superflu|The second sentence is redundant.',
    'refute|réfuter|She used facts to refute the claim.',
    'relinquish|renoncer à|The king had to relinquish power.',
    'resilient|résilient|Children are often resilient.',
    'reticent|réservé|He is reticent about his past.',
    'scrutinize|scruter|Auditors scrutinize the accounts.',
    'spurious|fallacieux|The link between the two facts is spurious.',
    'substantiate|étayer|Can you substantiate the charge?',
    'superfluous|superflu|Cut all superfluous words.',
    'tangible|tangible|We want tangible results.',
    'tenacious|tenace|A tenacious climber does not give up.',
    'tentative|provisoire|We made a tentative plan.',
    'ubiquitous|omniprésent|Mobile phones are ubiquitous.',
    'unprecedented|sans précédent|The flood was unprecedented.',
    'viable|viable|Solar power is a viable option.',
    'volatile|volatil|The market is volatile.',
    'wane|décliner, s’estomper|Interest began to wane.',
    'zealous|zélé|He is a zealous volunteer.'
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
      return { name: l.name || 'Liste ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'Saisissez des voix pour au moins une liste.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'Un accord de répartition des surplus ne lie que deux listes. Vérifiez le repère ' + k + '.' };
      if (groups[k].length === 1) notes.push('Le repère ' + k + ' n’est attribué qu’à une seule liste, il n’a donc aucun effet.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('L’accord ' + k + ' n’est pas valable : au moins une de ses listes n’a pas franchi le seuil électoral.');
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
    if (!units.length) return { error: 'Aucune liste n’a franchi le seuil électoral.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'Les nombres sont trop petits ou inadaptés au calcul. Saisissez des nombres de voix, pas des pourcentages.' };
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
    { name: 'Machal – Likoud', v: 1167591, pair: 'A' }, { name: 'Derech – Yachar !', v: 913629, pair: 'B' }, { name: 'Rak – Beyahad', v: 532018, pair: 'C' },
    { name: 'Vadam – Liste commune', v: 500755, pair: 'D' }, { name: 'Emet – Les Démocrates', v: 366278, pair: 'B' }, { name: 'Am – Raam', v: 337720, pair: 'D' },
    { name: 'Lamed – Israël Beitenou', v: 337450, pair: 'C' }, { name: 'Bet – Otzma Yehoudit', v: 326793, pair: '' }, { name: 'Gimel – Judaïsme unifié de la Torah', v: 312632, pair: 'E' },
    { name: 'Shas – Shas', v: 299533, pair: 'E' }, { name: 'Tet – Sionisme religieux', v: 290549, pair: 'A' }, { name: 'Dai – Les Réservistes', v: 155199, pair: '' },
    { name: 'Kaf final – Amkha Israël', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Parti A', v: 1400000, pair: 'A' }, { name: 'Parti B', v: 1100000, pair: '' }, { name: 'Parti C', v: 700000, pair: 'A' },
    { name: 'Parti D', v: 500000, pair: '' }, { name: 'Parti E', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'Escaliers (facile)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'Pyramide', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'Fenêtre', build: function () {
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
    var ok = function () { var t = btn.textContent; btn.textContent = 'Copié'; setTimeout(function () { btn.textContent = t; }, 1500); };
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
      bar.textContent = 'Connus : ' + n + ' sur ' + p.length + ' · à revoir : ' + Object.keys(missed).length;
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
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'Vous avez terminé tous les mots de ce niveau. Choisissez un autre niveau ou réinitialisez.' : 'Aucun mot à revoir pour le moment.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? 'Exact !' : 'Pas tout à fait.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>Mot suivant</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>Je savais</button><button type="button" class="g46-b" data-g46-no>Pas encore</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>Voir la traduction et la phrase</button></div>';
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
        if (!root.confirm('Réinitialiser la progression sur cette page ?')) return;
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
      d.innerHTML = '<input type="text" class="g46-in" aria-label="Nom de la liste" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="Voix valables" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="Accord de surplus">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'Un mandat vaut ' + num(r.measure) + ' voix (le quotient) · Seuil électoral : ' + num(r.threshold) + ' voix';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>Liste</th><th>Voix</th><th>Mandats</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'Non élue') + '</td></tr>';
      }).join('');
      info.textContent = 'Total des voix valables : ' + num(r.valid) + '. Mandats répartis à l’étape des surplus : ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' Égalité exacte trouvée : selon la loi, un tirage au sort de la commission électorale tranche ; le calculateur a attribué le mandat à la plus grande liste.' : '');
      last = 'Répartition des mandats : ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'Liste ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'Liste ' + i, v: 0, pair: '' }; }), 0);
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
  var PIC_NAMES = ['étoile', 'cœur', 'feuille', 'lune', 'soleil', 'goutte', 'maison', 'fleur', 'couronne'];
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
    return suit === 0 ? n + ' rond(s)' : suit === 1 ? n + ' barre(s)' : suit === 2 ? 'La lettre ' + 'ABCDEFGHI'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'Temps ' + time() + ' · restantes : ' + left() + ' tuiles'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'Touchez deux tuiles identiques et libres.'; draw(); }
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
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', libre' : ', bloquée') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'Bravo ! Vous avez vidé le plateau en ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'Aucune paire libre pour le moment. Appuyez sur Mélanger ou sur Annuler.';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'Cette tuile est bloquée : recouverte ou coincée des deux côtés.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = 'Paire !'; }
        else { sel = i; msg.textContent = 'Sélectionnée : ' + faceName(g.faces[i]) + '. Trouvez sa jumelle.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'Les deux tuiles marquées forment une paire.' : 'Aucune paire libre. Essayez de mélanger.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'Les tuiles restantes ont été mélangées, et il existe un moyen de toutes les retirer.' : 'La forme restante ne permet pas de terminer. Appuyez sur Annuler puis mélangez.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'La dernière paire est revenue sur le plateau.'; draw(); }
        else msg.textContent = 'Rien à annuler.';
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
