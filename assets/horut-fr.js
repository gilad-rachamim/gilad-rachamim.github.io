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
    home:   { me: 'm', rel: 'kid', g: 'm', topic: 'l’écran le soir', their: 'finir la partie avec tes copains', worry: 'que tu te couches tard et que tu te réveilles fatigué', want: 'que l’écran s’éteigne à neuf heures', a: 'écran jusqu’à neuf heures, puis une histoire ensemble', b: 'écran jusqu’à neuf heures et quart, mais seulement le week-end' },
    hadracha: { me: 'f', rel: 'small', g: 'm', topic: 'les devoirs', their: 'jouer un peu après une longue journée d’école', worry: 'que les devoirs soient repoussés à la nuit et que tout le monde soit énervé', want: 'que nous finissions les devoirs avant le dîner', a: 'une demi-heure de jeu, puis les devoirs', b: 'les devoirs tout de suite, puis jeu à volonté jusqu’au dîner' },
    chanoch: { me: 'm', rel: 'teen', g: 'm', topic: 'le choix de l’établissement pour l’année prochaine', their: 'être avec tes bons amis', worry: 'que tu te retrouves dans un endroit qui ne te convient pas et que tu sois déçu', want: 'que nous choisissions ensemble un endroit qui te convienne vraiment', a: 'visiter ensemble les deux endroits avant de décider', b: 't’inscrire aux deux et décider après la journée de découverte' },
    sinun:  { me: 'm', rel: 'kid', g: 'm', topic: 'le nouveau téléphone', their: 'être comme tes copains et ne pas te sentir petit', worry: 'que tu tombes sur des contenus difficiles ou sur des inconnus en ligne', want: 'qu’il y ait un filtre sur le téléphone', a: 'un filtre choisi ensemble, avec une liste d’applications que tu proposes', b: 'un filtre maintenant, et un nouveau bilan ensemble dans six mois' },
    chug:   { me: 'f', rel: 'kid', g: 'f', topic: 'l’activité extrascolaire de l’année prochaine', their: 'aller au cours de danse avec tes copines', worry: 'que tu renonces à la musique, alors que tu y as si bien réussi', want: 'que la musique reste une part de ta semaine', a: 'danse et musique, une fois par semaine chacune', b: 'la danse maintenant, puis un mois d’essai pour reprendre la musique après Hanoucca' },
    zugiut: { me: 'm', rel: 'spouse', g: 'f', topic: 'nos soirées à la maison', their: 'se reposer au calme après une longue journée', worry: 'que nous ne nous parlons presque plus vraiment', want: 'qu’il y ait une soirée par semaine rien que pour nous deux', a: 'le mardi soir à la maison, sans téléphones', b: 'une promenade ensemble à la sortie du Chabbat' },
    haalaa: { me: 'f', rel: 'boss', g: 'm', topic: 'mon salaire', their: 'préserver le budget et l’équipe', worry: 'que mon poste a pris de l’ampleur cette dernière année et que mon salaire est resté le même', want: 'que mon salaire corresponde à mon poste', a: 'une mise à jour du salaire dès le mois prochain', b: 'une mise à jour dans trois mois, avec des objectifs clairs fixés dès maintenant' }
  };

  var REL = [
    ['small', 'Petit garçon ou petite fille (3–8 ans)'], ['kid', 'Garçon ou fille (9–12 ans)'], ['teen', 'Adolescent ou adolescente'],
    ['spouse', 'Conjoint ou conjointe'], ['boss', 'Supérieur ou supérieure au travail'], ['friend', 'Ami, amie ou membre de la famille']
  ];

  /* ---------- בניית השיחה ---------- */
  function G(g, m, f) { return g === 'f' ? f : m; }
  function build(d) {
    var g = d.g, me = d.me, r = d.rel;
    var you = G(g, 'tu', 'tu'), yourK = G(g, 'toi', 'toi');
    var kids = (r === 'small' || r === 'kid' || r === 'teen');
    var s = [];
    // 1. חיבור
    var open;
    if (r === 'small') open = G(g, 'Viens', 'Viens') + ', on s’assoit un moment ensemble, juste ' + G(g, 'toi et moi', 'toi et moi') + '. Je voudrais te parler d’un sujet : ' + d.topic + '. Et je voudrais vraiment savoir ce que ' + you + ' ' + G(g, 'en penses', 'en penses') + '.';
    else if (kids) open = 'As-tu quelques minutes ? Je voulais te parler d’un sujet : ' + d.topic + '. Pas pour nous disputer ni pour décider à ta place, mais parce qu’il m’importe de t’entendre.';
    else if (r === 'spouse') open = 'As-tu un moment pour moi ? Je voulais te parler d’un sujet : ' + d.topic + '. C’est important pour moi, et je voudrais que nous trouvions quelque chose de bien pour nous deux.';
    else if (r === 'boss') open = 'As-tu un quart d’heure cette semaine ? Je voulais te parler d’un sujet : ' + d.topic + '. J’aime' + G(me, '', '') + ' mon travail ici, et c’est pourquoi il m’importe d’en parler franchement.';
    else open = 'As-tu un moment ? Je voulais te parler d’un sujet : ' + d.topic + ', parce que notre relation compte pour moi.';
    s.push({ t: 'Créer le lien avant de demander', q: open, w: 'On commence à un moment calme, pas au milieu d’une dispute ni sur le pas de la porte. ' + (kids ? 'On s’assoit à hauteur d’yeux.' : 'On demande si le moment est bon.'), no: kids ? 'Il faut qu’on parle. Écoute bien ce que je te dis.' : 'Il faut parler. Il y a un problème.' });
    // 2. הקשבה
    var listen = 'Avant de te dire quoi que ce soit' + G(me, '', '') + ', je veux te comprendre. Qu’est-ce qui compte le plus pour ' + yourK + ' dans tout ça ? … Si j’ai bien compris, pour ' + yourK + ' ' + d.their + ' compte beaucoup. C’est tout à fait compréhensible. Y a-t-il autre chose ?';
    s.push({ t: 'On écoute jusqu’au bout', q: listen, w: 'On reformule avec ses propres mots ce qu’on a entendu, sans « mais » et sans chercher à corriger. Celui qui se sent compris est prêt à écouter à son tour.', no: 'Oui, oui, j’ai compris. Mais…' });
    // 3. לשתף מה מדאיג
    var care = r === 'boss' ? 'parce que je veux continuer à donner ici le meilleur de moi-même sur la durée' : (r === 'spouse' ? 'parce que je t’aime' + G(me, '', '') + ' et que' + G(me, '', '') + ' nous deux, ça me manque' : (r === 'friend' ? 'parce que tu comptes pour moi' : 'parce que je t’aime' + G(me, '', '') + ', et non parce que je n’ai pas confiance en toi' + G(me, '', '') + ''));
    s.push({ t: 'On partage ce qui m’inquiète', q: 'Et ce qui m’inquiète, c’est ' + d.worry + '. Je te le dis' + G(me, '', '') + ' ' + care + '. J’aimerais ' + d.want + '.', w: 'On parle de soi (« je m’inquiète… », « c’est important pour moi… »), pas de ce que l’autre fait de mal. Une inquiétude s’entend ; une accusation fait réagir en défense.', no: kids ? G(g, 'Tu', 'Tu') + ' fais toujours… ' + G(g, 'Tu', 'Tu') + ' ne fais jamais…' : 'Tu' + (g === 'f' ? '' : '') + ' ne penses jamais' + G(g, '', '') + ' à moi.' });
    // 4. שאלה פתוחה
    s.push({ t: 'On ' + G(g, 'lui', 'lui') + ' laisse proposer', q: 'Et ' + yourK + ', as-tu une idée pour concilier deux choses : ' + d.their + ', et ' + (d.want.charAt(0) === '@@' ? d.want : '' + d.want) + ' ? Je suis vraiment ' + G(me, 'ouvert', 'ouverte') + ' à t’écouter.', w: 'On attend en silence, même si cela prend du temps. Une idée qu’' + G(g, 'il', 'elle') + ' ' + G(g, 'propose', 'propose') + ' ' + G(g, 'lui-même,', 'elle-même,') + ' ' + G(g, 'il', 'elle') + ' ' + G(g, 'la garde', 'la garde') + ' bien mieux qu’un ordre.', no: 'Pour te simplifier la vie : à partir de maintenant, c’est comme ça.' });
    // 5. בחירה בתוך גבולות
    s.push({ t: 'Un choix entre deux bonnes options', q: 'J’ai pensé à deux options : ' + d.a + ', ou ' + d.b + '. Laquelle est la meilleure pour ' + yourK + ' ? Et ' + yourK + ', si tu vois une troisième voie qui répond aux deux besoins, j’aimerais l’entendre.', w: 'Les deux options vous conviennent, donc quel que soit son choix, c’est une réussite. ' + G(g, 'Il', 'Elle') + ' ' + G(g, 'choisit', 'choisit') + ' vraiment, et c’est ce qui ' + G(g, 'lui', 'lui') + ' donne envie d’adhérer.', no: 'C’est ça, ou rien du tout.' });
    var close = kids ? 'Merci de m’avoir parlé ainsi, je suis vraiment ' + G(me, 'fier', 'fière') + ' de toi. Essayons' + G(g, '', '') + ' pendant deux semaines et voyons ensemble comment ça se passe.' : 'Merci de ton écoute. Essayons' + G(g, '', '') + ' comme ça et reparlons-en dans deux semaines.';
    return { steps: s, close: close };
  }

  function scriptText(d, b) {
    var out = 'Ma conversation sur ' + d.topic + ' (communication qui rapproche en 5 étapes)\n\n';
    b.steps.forEach(function (x, i) { out += (i + 1) + '. ' + x.t + '\n"' + x.q.replace(/ … /g, ' ... ') + '"\n\n'; });
    out += 'Pour conclure : "' + b.close + '"\n\n';
    return out;
  }

  /* ---------- מאגר המשפטים ---------- */
  var GR = [['kids', 'Enfants'], ['teen', 'Adolescents'], ['zug', 'Couple'], ['work', 'Travail'], ['friends', 'Amis et famille']];
  var SIT = [['', 'Toutes les situations'], ['masach', 'Écrans et téléphone'], ['sinun', 'Filtrage du téléphone'], ['chug', 'Activités et choix'], ['school', 'École et devoirs'], ['sheina', 'Sommeil et matins'], ['seder', 'Ordre et aide à la maison'], ['riv', 'Disputes et colère'], ['torah', 'Prière, étude et tradition'], ['ochel', 'Repas'], ['bakasha', 'Demander sans critiquer'], ['lo', 'Dire non'], ['kesef', 'Argent et salaire']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  var SYN = { masach: 'écran tablette jeux ordinateur jeu', sinun: 'internet filtre contrôle parental', chug: 'choix', school: 'devoirs enseignant notes études école', sheina: 'dormir lit nuit matin se réveiller coucher', seder: 'ranger chambre aide tâches ménagères', riv: 'dispute se disputer colère cris crier', torah: 'prière synagogue chabbat Chabbat', ochel: 'manger repas nourriture', bakasha: 'demander demande', lo: 'refus refuser', kesef: 'salaire augmentation paie' };
  var B = [
    { g: 'kids', s: 'masach', no: 'Éteins ça tout de suite !', yes: 'Dans cinq minutes, c’est la fin du temps d’écran. Tu veux terminer ton niveau ou sauvegarder et continuer demain ?', w: 'Un avertissement à l’avance et un petit choix réduisent le bras de fer. L’enfant éteint de lui-même.' },
    { g: 'kids', s: 'masach', no: 'Tu es accro à ce téléphone.', yes: 'J’ai remarqué que c’est difficile d’arrêter quand on joue. Ça m’arrive aussi. Réfléchissons ensemble à ce qui t’aiderait à t’arrêter à temps.', w: 'Il n’est pas « accro » : c’est un enfant face à un écran conçu pour le retenir. Quand vous êtes de son côté, il coopère.' },
    { g: 'teen', s: 'masach', no: 'Désormais, plus de téléphone dans la chambre la nuit, point final.', yes: 'Je tiens à ce que tu dormes bien, et moi aussi j’ai du mal à poser mon téléphone. Et si nous rechargions tous nos téléphones, moi compris, dans le salon à partir de onze heures ?', w: 'Une règle qui s’applique aussi au parent paraît juste. Un adolescent se bat contre les règles qui ressemblent à du contrôle, pas contre les règles communes.' },
    { g: 'kids', s: 'sinun', no: 'Tu auras un téléphone seulement avec un filtre, et il n’y a rien à discuter.', yes: 'Cela me fait plaisir de te donner un téléphone. Il y a sur internet des choses qui font du mal aux enfants comme aux adultes, et mon rôle est de te protéger. Choisissons ensemble un filtre qui ne te gênera pas dans ce dont tu as besoin.', w: 'On part de la joie et de la confiance, et on présente le filtre comme une protection commune, pas comme une punition. Choix partagé = coopération.' },
    { g: 'teen', s: 'sinun', no: 'Je n’ai pas confiance en toi sur internet.', yes: 'J’ai confiance en toi. J’ai moins confiance dans les sites et les applications, qui font tout pour nous retenir. Quel filtre te semblerait équitable ?', w: 'On sépare l’adolescent du danger. Il n’est pas le suspect, il est le partenaire.' },
    { g: 'teen', s: 'sinun', no: 'Tous tes copains sont de mauvais exemples.', yes: 'Je comprends que ce soit difficile d’être le seul à avoir un filtre. Qu’est-ce qui te dérange le plus là-dedans ? On trouvera peut-être une solution précisément pour ça.', w: 'On reconnaît la difficulté sociale au lieu de la minimiser. Le plus souvent, il y a une ou deux applications qu’on peut débloquer, et la dispute s’arrête.' },
    { g: 'kids', s: 'chug', no: 'Tu vas au cours de musique, c’est bon pour toi.', yes: 'J’ai un petit rêve : que tu joues d’un instrument, et je veux aussi entendre le tien. Qu’aimerais-tu faire cet après-midi ?', w: 'On dit ouvertement ce qu’on préfère, tout en le laissant exprimer sa préférence. Être transparent, ce n’est pas contraindre.' },
    { g: 'kids', s: 'chug', no: 'On a payé toute l’année, donc tu n’arrêtes pas.', yes: 'Je vois que le cours est difficile pour toi. Comprenons ce qui est difficile exactement, et essayons encore un mois avec un petit changement. Si ça ne va toujours pas, nous réfléchirons ensemble à la suite.', w: 'On ne renonce pas trop vite et on n’impose pas pour gagner. Un mois d’essai avec une date de bilan lui donne la certitude qu’on l’écoute.' },
    { g: 'teen', s: 'chug', no: 'Je sais mieux que toi ce qui est bon pour toi.', yes: 'J’ai de l’expérience, et toi tu as ton ressenti. Nous devons tous les deux être dans cette conversation. Écrivons ensemble ce qui compte pour chacun de nous.', w: 'Chacun écrit ce qui compte pour lui, puis on cherche l’endroit où les listes se rejoignent.' },
    { g: 'kids', s: 'school', no: 'Tu n’as encore pas fait tes devoirs ? Tu es paresseux.', yes: 'On dirait que les devoirs sont lourds pour toi aujourd’hui. Qu’est-ce qui est le plus difficile ? Faisons le premier ensemble, et essaie de faire le reste par toi-même.', w: 'On remplace une étiquette (« paresseux ») par une description (« lourd pour toi »). Une étiquette colle ; une description, on peut la changer.' },
    { g: 'kids', s: 'school', no: 'Pourquoi tu as eu une note pareille ?!', yes: 'Je vois que cette note te déçoit. Comment te sens-tu après ce contrôle ? Qu’est-ce qui t’aiderait la prochaine fois ?', w: 'D’abord l’émotion, ensuite l’apprentissage. Un enfant qui craint votre réaction cesse de se confier.' },
    { g: 'teen', s: 'school', no: 'Si tu n’étudies pas, tu n’arriveras nulle part.', yes: 'Qu’aimerais-tu avoir dans quelques années ? Voyons ensemble comment les études d’aujourd’hui t’en rapprochent.', w: 'Un objectif qui est le sien motive plus que votre peur. On relie la tâche à son rêve.' },
    { g: 'kids', s: 'school', no: '« Je ne veux pas aller à l’école » n’existe pas.', yes: 'Quelque chose te pèse à l’école. Raconte-moi, je suis là. Ensuite, nous réfléchirons ensemble à la façon de rendre le matin plus facile.', w: 'Derrière « je ne veux pas », il y a en général une raison : un camarade, un enseignant, une peur. Celui qui écoute la découvre.' },
    { g: 'kids', s: 'seder', no: '(À un tout-petit de deux ans) Combien de fois t’ai-je dit de ne pas toucher l’interrupteur ? Tu ne comprends pas que c’est dangereux ?', yes: 'Allumons ensemble la petite lampe. Tu appuies, et moi je compte : un, deux, trois !', w: 'À deux ans, l’explication ne passe pas, et une seconde plus tard il y retourne. On détourne et on propose une alternative. À partir de quatre ans environ, on explique en une phrase, et il comprend. « Selon sa voie » signifie aussi selon sa compréhension d’aujourd’hui.', src: 'Proverbes 22:6 ; Pirkei Avot 5:21' },
    { g: 'kids', s: 'torah', no: 'Si tu ne fais pas la bénédiction, pas de dessert !', yes: 'Faisons la bénédiction ensemble, et c’est toi qui diras le dernier mot à voix haute.', w: 'Une mitsva liée à une punition est vécue comme un combat. Une mitsva liée à la joie et au lien se garde par amour. On enseigne la profondeur quand l’enfant est assez grand pour la comprendre.', src: 'Soucca 42a ; Pirkei Avot 5:21' },
    { g: 'kids', s: 'sheina', no: 'Au lit ! Tout de suite !', yes: 'Dans dix minutes, bonne nuit. Que veux-tu d’abord : le pyjama ou le brossage de dents ?', w: 'Un choix entre deux choses qui doivent de toute façon arriver donne un petit contrôle et évite la dispute.' },
    { g: 'kids', s: 'sheina', no: 'Chaque matin, la même histoire avec toi !', yes: 'Les matins sont difficiles pour nous tous. Préparons ensemble les vêtements et le cartable le soir, et le matin tu auras une minute de calme en plus.', w: 'On résout le problème à l’avance, ensemble, au lieu de s’en fâcher chaque matin.' },
    { g: 'kids', s: 'seder', no: 'Ta chambre est une vraie porcherie.', yes: 'J’ai besoin d’aide dans la chambre. Qu’est-ce que tu préfères ranger : les livres ou les vêtements ? Je prends l’autre.', w: 'Un travail commun avec un choix. Les mots blessants ne rangent pas une chambre, ils éloignent.' },
    { g: 'kids', s: 'seder', no: 'Combien de fois dois-je te le dire ?!', yes: 'Les chaussures dans l’entrée, s’il te plaît.', w: 'Un mot ou deux, sans discours. Une phrase courte s’entend ; un sermon, on l’ignore.' },
    { g: 'teen', s: 'seder', no: 'Tu n’aides pas du tout à la maison.', yes: 'J’ai vraiment besoin de ton aide cette semaine. Quelle tâche te convient le mieux ?', w: 'Une demande tournée vers l’avenir au lieu d’un reproche sur le passé. Un adolescent veut se sentir important, pas coupable.' },
    { g: 'kids', s: 'riv', no: 'Arrêtez de vous disputer ! Qui a commencé ?', yes: 'Je vois deux enfants en colère et un seul jouet. Quelle solution pourrait convenir à vous deux ?', w: 'On décrit sans juger et on leur rend la solution. C’est ainsi qu’ils apprennent à résoudre seuls.' },
    { g: 'kids', s: 'riv', no: 'Tu n’as aucune raison de pleurer.', yes: 'Tu es vraiment en colère. Tu as le droit d’être en colère. On ne frappe pas. Trouvons une façon de le dire avec des mots.', w: 'L’émotion est permise, le geste est limité. Un enfant qui se sent compris se calme plus vite.' },
    { g: 'teen', s: 'riv', no: 'Ne me parle pas comme ça !', yes: 'Je veux t’écouter, et c’est difficile quand on crie. Prenons dix minutes et réessayons.', w: 'On s’arrête sans chercher à gagner et sans se laisser entraîner. « Les paroles des sages, dites avec douceur, sont entendues ».', src: 'Ecclésiaste 9:17' },
    { g: 'kids', s: 'torah', no: 'Tu dois prier, chez nous c’est comme ça.', yes: 'J’aime prier avec toi. Qu’est-ce qui rendrait la prière plus agréable pour toi ?', w: 'On relie la tradition au lien et à une bonne expérience, pas à la menace. « On n’apprend que là où le cœur le désire ».', src: 'Avoda Zara 19a' },
    { g: 'teen', s: 'torah', no: 'Si tu ne vas pas au cours, ne viens pas te plaindre.', yes: 'Il est important pour moi que tu aies un lien avec la tradition, et je sais que chacun la trouve à sa manière. Quel enseignement ou quel rabbin te parle ?', w: 'On respecte sa voie. « Éduque l’enfant selon sa voie ».', src: 'Proverbes 22:6' },
    { g: 'teen', s: 'torah', no: 'Que va-t-on dire de nous dans le quartier ?', yes: 'Ce qui compte pour moi, c’est toi, pas ce qu’on dira. Dis-moi ce que tu ressens par rapport à tout ça.', w: 'Quand l’enfant sent qu’il compte plus que l’image, il parle franchement.' },
    { g: 'kids', s: 'ochel', no: 'On ne quitte pas la table tant que l’assiette n’est pas finie.', yes: 'Goûte deux bouchées, et si ça ne te plaît pas, ça suffit. Que veux-tu choisir pour le repas de demain ?', w: 'Une petite limite claire et un vrai choix pour demain. La nourriture n’est pas un champ de bataille.' },
    { g: 'zug', s: 'bakasha', no: 'Tu ne m’aides jamais.', yes: 'Je me sens débordée ce soir. Pourrais-tu prendre la vaisselle pendant que je couche les enfants ?', w: 'On fait une demande précise et immédiate au lieu d’une critique générale. « Jamais » ferme la conversation.' },
    { g: 'zug', s: 'bakasha', no: 'Tu as encore sorti ton téléphone en pleine conversation.', yes: 'C’est important pour moi que tu sois avec moi maintenant. Pourrais-tu poser le téléphone dix minutes ?', w: 'On dit ce qui compte pour soi et ce qu’on souhaite, pas ce que l’autre fait de mal.' },
    { g: 'zug', s: 'bakasha', no: 'Tu exagères toujours.', yes: 'Je vois que cela te préoccupe vraiment. Raconte-moi, je veux comprendre.', w: 'D’abord comprendre, ensuite se faire comprendre. Une dispute sur « qui a raison » ne rapproche pas.' },
    { g: 'zug', s: 'riv', no: 'Ça y est, c’est encore toi qui commences.', yes: 'Je veux qu’on en parle, et je ne suis pas en état en ce moment. On en reparle dans une heure, quand les enfants dormiront ?', w: 'On reporte avec respect et avec un moment précis. Ce n’est pas une fuite, c’est une promesse de revenir.' },
    { g: 'zug', s: 'kesef', no: 'Tu dépenses tout notre argent.', yes: 'Je suis stressée par le compte ce mois-ci. Si on s’asseyait dimanche pour le passer en revue ensemble et décider de ce qui compte pour nous deux ?', w: 'On parle de l’inquiétude plutôt que d’une faute, et on invite à planifier ensemble.' },
    { g: 'zug', s: 'lo', no: 'Je n’ai pas envie d’aller chez tes parents.', yes: 'J’ai envie de venir, et c’est aussi difficile pour moi de passer tout un Chabbat là-bas. Que dirais-tu d’un dîner du vendredi seulement ?', w: 'On respecte le souhait de l’autre et on propose un « oui » partiel à la place d’un « non » catégorique.' },
    { g: 'work', s: 'kesef', no: 'Je mérite une augmentation, tout le monde touche plus que moi.', yes: 'Cette dernière année, mon poste a pris de l’ampleur : j’ai pris la responsabilité des commandes et nous ai fait gagner du temps. Je voudrais parler d’une mise à jour du salaire qui y corresponde.', w: 'On parle de sa contribution, pas de comparaisons. Un responsable paie pour la valeur, pas pour des revendications.' },
    { g: 'work', s: 'kesef', no: 'Si tu ne m’augmentes pas, je pars.', yes: 'Je me sens bien ici et je veux continuer à grandir ici. Que doit-il se passer pour que nous arrivions à une mise à jour du salaire, et quand pourrons-nous le vérifier ?', w: 'Une menace ferme les portes. Une question sur le chemin les ouvre et laisse un objectif et une date.' },
    { g: 'work', s: 'lo', no: 'Je n’ai pas le temps pour ça.', yes: 'Je veux bien le faire correctement. En ce moment, je suis sur le rapport de jeudi. Lequel des deux est le plus important pour toi ?', w: 'On ne refuse pas : on demande au responsable de fixer les priorités. Il comprend la situation, et vous restez fiable.' },
    { g: 'work', s: 'bakasha', no: 'Tu ne me tiens jamais au courant.', yes: 'Cela m’aiderait beaucoup de recevoir une brève mise à jour quand le plan change. Peut-on convenir que tu m’envoies un message ?', w: 'Une demande pratique pour l’avenir au lieu d’une plainte sur le passé.' },
    { g: 'work', s: 'riv', no: 'Ce n’est pas ma faute, c’est l’autre équipe.', yes: 'Il y a eu un raté, et je veux que nous comprenions comment il s’est produit pour qu’il ne se reproduise pas. Voici ce que je peux améliorer de mon côté.', w: 'On prend sa part de responsabilité et on regarde vers l’avant. Celui qui ne cherche pas de coupables a l’air d’un leader.' },
    { g: 'friends', s: 'lo', no: 'Désolé, vraiment je ne peux pas, je suis super occupé, peut-être…', yes: 'Merci d’avoir pensé à moi. Cette fois, je ne pourrai pas. À la prochaine !', w: 'Un « non » court et chaleureux vaut mieux que de longues excuses. Celui qui s’excuse trop invite à plus de pression.' },
    { g: 'friends', s: 'bakasha', no: 'Tu es toujours en retard.', yes: 'Quand j’attends longtemps, je commence à m’inquiéter. Pourrais-tu m’envoyer un message quand tu seras en retard ?', w: 'On dit ce qu’on ressent et on demande une seule petite chose.' },
    { g: 'friends', s: 'riv', no: 'Je ne m’attendais pas à ça de ta part.', yes: 'J’ai été blessé par ce qui s’est passé, et c’est important pour moi qu’on en parle parce que tu comptes pour moi.', w: 'On dit la blessure sans accuser, et on rappelle pourquoi le lien compte.' },
    { g: 'friends', s: 'bakasha', no: 'Papa, tu ne comprends rien aux enfants d’aujourd’hui.', yes: 'Papa, je sais que tu t’inquiètes pour les petits-enfants. Cela m’aiderait que tu me fasses confiance pour cette décision, et je serai heureux de t’écouter.', w: 'On respecte l’inquiétude de vos parents et on demande de la confiance. « Respect » et « autonomie » peuvent aller ensemble.' },
    { g: 'teen', s: 'bakasha', no: 'Où vas-tu ? Avec qui ? Quand reviens-tu ?', yes: 'Amuse-toi bien ! Envoie-moi juste un message pour me dire avec qui tu es et vers quelle heure tu rentres, pour que je sois tranquille.', w: 'On souhaite d’abord du bien et on demande brièvement. L’interrogatoire ressemble à de la suspicion, la demande ressemble à de l’inquiétude.' },
    { g: 'teen', s: 'lo', no: 'Non, et ne redemande pas.', yes: 'Là-dessus, je ne peux pas être d’accord, parce que je ne suis pas tranquille sur la sécurité. Que pourrait-on faire à la place pour que tu t’amuses autant que tu le voulais ?', w: 'Un « non » avec une raison et une alternative le respecte. Un « non » sans rien n’est qu’un bras de fer.' },
    { g: 'kids', s: 'lo', no: 'Parce que je l’ai dit !', yes: 'Pas maintenant, parce qu’on va bientôt manger. Après le repas, c’est possible.', w: 'Une explication courte et le moment où ce sera possible. Un enfant qui sait quand attend plus calmement.' },
    { g: 'kids', s: 'bakasha', no: 'Arrête de m’interrompre !', yes: 'Je veux t’écouter. Pose la main sur mon épaule, je finis ma phrase et je me tourne vers toi.', w: 'On lui donne un moyen de demander de l’attention sans interrompre. Il apprend qu’il a sa place.' }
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
    '<button type="button" role="tab" id="hr-t1" aria-controls="hr-p1" aria-selected="true">🗣️ Générateur de conversation en 5 étapes</button>' +
    '<button type="button" role="tab" id="hr-t2" aria-controls="hr-p2" aria-selected="false">📒 Banque de phrases</button></div>' +
    '<div class="hr-pane" id="hr-p1" role="tabpanel" aria-labelledby="hr-t1">' +
    '<div class="hr-grid two">' +
    sel('rel', 'À qui est-ce que je parle ?', REL, cur.rel) +
    sel('g', 'Il ou elle ?', [['m', 'Il'], ['f', 'Elle']], cur.g) +
    sel('me', 'Et moi, je suis…', [['m', 'un homme'], ['f', 'une femme']], cur.me) +
    field('topic', 'De quoi voulez-vous parler ?', 'Par exemple : le nouveau téléphone, l’activité, le salaire', cur.topic) +
    '</div><div class="hr-grid">' +
    field('their', 'Qu’est-ce qui compte sans doute pour lui/elle ?', 'Ce qu’il veut, ce qu’il craint, ce qu’il ressent', cur.their) +
    field('worry', 'Qu’est-ce qui m’inquiète vraiment ?', 'L’inquiétude derrière la demande', cur.worry) +
    field('want', 'Qu’est-ce que je voudrais voir arriver ?', '', cur.want) +
    '</div><div class="hr-grid two">' +
    field('a', 'Bonne option A', 'Deux options que je suis vraiment prêt(e) à accepter', cur.a) +
    field('b', 'Bonne option B', '', cur.b) +
    '</div>' +
    '<div class="hr-out" id="hr-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print">' +
    '<button type="button" class="btn btn-gold" data-a="copy">📋 Copier la conversation</button>' +
    '<button type="button" class="btn btn-line" data-a="wa">M’envoyer sur WhatsApp</button>' +
    '<button type="button" class="btn btn-line" data-a="print">🖨️ Imprimer</button>' +
    '<button type="button" class="btn btn-line" data-a="reset">Nouvel exemple</button></div>' +
    '<p class="hr-msg" id="hr-msg" role="status"></p></div>' +
    '<div class="hr-pane" id="hr-p2" role="tabpanel" aria-labelledby="hr-t2" hidden>' +
    '<div class="hr-chips" id="hr-gr" role="group" aria-label="Pour qui">' + GR.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === flt.g) + '">' + x[1] + '</button>'; }).join('') + '<button type="button" data-g="fav" aria-pressed="false">⭐ Mes favoris</button></div>' +
    '<div class="hr-grid two">' + sel('sit', 'Situation', SIT, flt.s) +
    '<div class="hr-f"><label for="hr-q">Recherche</label><input id="hr-q" type="search" placeholder="par exemple : téléphone, devoirs, non" autocomplete="off"></div></div>' +
    '<p class="hr-count" id="hr-count" aria-live="polite"></p><div class="hr-cards" id="hr-cards"></div></div>';

  var out = document.getElementById('hr-out'), msg = document.getElementById('hr-msg');
  function render() {
    var b = build(cur);
    out.innerHTML = '<h3>Votre conversation sur ' + esc(cur.topic) + '</h3>' + b.steps.map(function (x, i) {
      return '<div class="hr-step"><span class="n" aria-hidden="true">' + (i + 1) + '</span><b>Étape ' + (i + 1) + ': ' + esc(x.t) + '</b><q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + ' <i>À ne pas dire :</i> "' + esc(x.no) + '"</span></div>';
    }).join('') + '<div class="hr-step"><b>Pour conclure</b><q>' + esc(b.close) + '</q><span class="why">Si l’autre résiste, on ne discute pas : on revient à l’étape 2 et on l’écoute encore un peu.</span></div>';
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
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash('Copié ✓'); }, function () { flash('Impossible de copier'); });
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
    else if (a === 'wa') { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(scriptText(cur, build(cur)) + 'Générateur de conversation, gratuit : ' + PAGE), '_blank', 'noopener'); }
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
      if (flt.s && !flt.q && x.s !== flt.s) return false;
      if (flt.q && (x.no + x.yes + x.w + ' ' + (SITN[x.s] || '') + ' ' + (SYN[x.s] || '')).indexOf(flt.q) < 0) return false;
      return true;
    });
    document.getElementById('hr-count').textContent = list.length ? (list.length === 1 ? '1 phrase' : list.length + ' phrases') : (flt.g === 'fav' ? 'Vous n’avez encore enregistré aucune phrase. Cliquez sur ⭐ à côté d’une phrase.' : 'Aucune phrase dans cette situation. Essayez « Toutes les situations » ou un autre groupe.');
    document.getElementById('hr-cards').innerHTML = list.map(function (x) {
      return '<div class="hr-card"><p class="no">' + esc(x.no) + '</p><p class="yes">' + esc(x.yes) + '</p><p class="w">' + esc(x.w) + (x.src ? '<span class="src">Source : ' + esc(x.src) + '</span>' : '') + '</p><div class="act"><button type="button" data-copy-i="' + x.i + '">📋 Copier</button><button type="button" data-fav="' + x.i + '" aria-pressed="' + (fav.indexOf(x.i) > -1) + '">⭐ Enregistrer</button></div></div>';
    }).join('');
  }
  render(); cards();
})();
