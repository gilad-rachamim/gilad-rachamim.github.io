/* hashpaa.js – כלי חלק ב' בקורס "תקשורת מקרבת": השפעה באהבה.
   כלים לפי data-kli: sheela (מחולל שאלות), lo-rotze (מה עומד מאחורי "לא רוצה"), tikun (תיקון אחרי ריב),
   regesh (תוכנית עצירה לפני שמתפוצצים), guf (שפת גוף וטון), naar (שיחה עם מתבגר), misgur (מסגור מחדש),
   mitlabet (המתלבט – משא ומתן באהבה).
   מיזם הכלים של גילעד רחמים. בלי שרת ובלי AI – תבניות לפי מגדר, והכול נשאר בטלפון (localStorage). */
(function () {
  'use strict';
  var root = document.getElementById('hs-tool');
  if (!root) return;
  var KLI = root.getAttribute('data-kli') || 'sheela';
  var LS = 'hashpaa_v1_' + KLI;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('hashpaa_' + KLI.replace('-', '_'), { how: how }); } catch (e) {} }
  function G(g, m, f) { return g === 'f' ? f : m; }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label><select id="hs-' + id + '" data-k="' + id + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }
  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label>' + (hint ? '<small id="hs-' + id + '-h">' + hint + '</small>' : '') +
      '<input id="hs-' + id + '" data-k="' + id + '" type="text" maxlength="90" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hs-' + id + '-h"' : '') + '></div>';
  }
  var GEN = [['m', 'Masculin'], ['f', 'Féminin']];

  /* ---------- 1. אומנות השאלה ---------- */
  var WHO_Q = [['kid', 'Enfant (jusqu’à 10 ans)'], ['teen', 'Adolescent(e)'], ['student', 'Élève'], ['spouse', 'Conjoint(e)'], ['worker', 'Employé(e), collègue ou client(e)']];
  var GOAL = [['understand', 'Comprendre ce qui s’est vraiment passé'], ['solve', 'Qu’il/elle trouve seul(e) une solution'], ['motivate', 'Qu’il/elle le veuille de son propre chef (question de l’échelle)'], ['reflect', 'Qu’il/elle réfléchisse à ce qui s’est passé et répare']];
  function sheela(d) {
    var g = d.g, me = d.me, t = d.topic || 'ce qui s’est passé', you = G(g, '', ''), kid = d.who === 'kid';
    var L = '' + G(g, '', ''), think = G(g, '', ''), tell = 'Raconte' + G(g, '', '');
    var open = { kid: 'Viens,' + G(g, '', '') + ' on s’assoit un moment, juste toi et ' + G(g, 'moi', 'moi') + '. ', teen: 'Tu as' + L + ' cinq minutes ? Je ne suis pas là pour te faire la morale. ', student: 'Je voulais t’écouter, sans notes et sans punition. ', spouse: 'Je voulais savoir ce que tu traverses. ', worker: 'J’aimerais entendre ton point de vue. ' }[d.who];
    var Q = {
      understand: [
        [open + tell + '-moi tout sur ' + t + '. Que s’est-il passé ?', 'Une question ouverte qui commence par « qu’est-ce que » ou « comment » invite au récit. « Pourquoi » sonne comme une accusation.'],
        ['Et qu’est-ce qui a été le plus difficile' + L + ' pour toi dans tout ça ?', 'On vise le cœur du sujet, pas les détails.'],
        ['Et qu’as-tu ressenti à ce moment-là ?', kid ? 'Un jeune enfant ne sait pas toujours mettre un nom sur une émotion. Vous pouvez proposer : « Tu étais en colère ? Triste ? »' : 'Une émotion dite à voix haute s’apaise. Une émotion dont on ne parle pas éclate plus tard.'],
        ['Si j’ai bien compris, ' + G(g, 'tu as ressenti', 'tu as ressenti') + ' que… C’est bien ça ? Y a-t-il autre chose ?', 'On reformule en bref, puis on demande « Y a-t-il autre chose ? ». L’essentiel arrive souvent la deuxième fois.']
      ],
      solve: [
        [open + 'À ton avis, qu’est-ce qui' + you + ' ' + think + 'pourrait t’aider pour ' + t + '?', 'Chacun est l’expert de sa propre vie. Une solution qu’on a trouvée soi-même est une solution qu’on garde.'],
        ['Qu’as-tu déjà essayé ? Qu’est-ce qui a un peu marché ?', 'On cherche ce qui marche déjà, même un peu. Cela renforce la confiance.'],
        ['Si tu avais' + L + ' une baguette magique, à quoi cela ressemblerait-il ?', kid ? 'Une question d’imagination aide les jeunes enfants qui ne savent pas répondre à « Quelle est la solution ? ».' : 'Une question qui libère du « on n’y peut rien » et montre ce que l’autre veut vraiment.'],
        ['Quel est le plus petit pas qu’on pourrait faire dès demain ?', 'Un petit pas suffit pour que les choses se mettent en mouvement, et cela augmente les chances de réussir.'],
        ['Comment ' + G(me, 'puis-je', 'puis-je') + ' t’aider' + L + ' là-dessus ?', 'On demande au lieu de décider à sa place. Une aide qu’on a demandée est une aide qu’on accepte.']
      ],
      motivate: [
        [open + 'De 1 à 10, à quel point est-ce important pour toi :' + L + ' ' + t + '?', 'La question de l’échelle : on ne discute pas le chiffre, même s’il est bas.'],
        ['Et pourquoi pas moins ? Pourquoi pas 2 ?', 'Voici le secret : c’est la personne elle-même qui explique pourquoi cela compte malgré tout. Les raisons sortent de sa bouche, pas de la vôtre.'],
        ['Qu’est-ce qui le ferait monter d’un point ?', 'On ne demande pas 10. Un seul point est un pas auquel la personne croit.'],
        ['Qu’est-ce que ' + G(g, 'tu y gagnes', 'tu y gagnes') + ', ' + G(g, 'toi', 'toi') + ', et non moi ?', 'On déplace l’objectif de « pour maman et papa » vers « pour moi ».'],
        ['Qu’est-ce qui te' + L + ' donnerait envie de commencer ?', 'Une question qui révèle la condition de l’autre. Parfois elle est toute petite : un ami, une autre heure, de la musique en fond.']
      ],
      reflect: [
        [open + 'Que s’est-il vraiment passé avec ' + t + '? ' + tell + '-moi les choses de ton côté.', 'On écoute d’abord son point de vue. Celui qui sent qu’on l’écoute est prêt à penser aussi au point de vue de l’autre.'],
        ['À ton avis, qu’a ressenti l’autre personne ?', 'On ne lui dit pas ce qu’il a fait. On pose la question, et il le découvre seul.'],
        ['Si tu étais de nouveau à ce moment-là, que ferais-tu autrement ?', 'Cette question apprend plus que n’importe quelle punition : la personne prépare elle-même la prochaine fois.'],
        ['Que peut-on faire maintenant pour réparer ?', 'Une réparation qu’on a choisie redonne le respect de soi. Une réparation imposée humilie.']
      ]
    }[d.goal];
    var no = ['Pourquoi as-tu fait ça ?!', 'Tu sais bien' + G(g, '', '') + '' + G(g, '', '') + ' que ce n’est pas bien ?', 'Combien de fois te l’ai-je dit ' + L + '?', G(g, 'Tu', 'Tu') + ' comprends seulement' + G(g, '', '') + ' ce que tu as fait ?'];
    return { title: 'Vos questions sur ' + t, steps: Q.map(function (x) { return { q: x[0], w: x[1] }; }), no: no };
  }

  /* ---------- 2. "לא רוצה" זה צורך ---------- */
  var SIT = [['shiurim', 'faire les devoirs'], ['miklachat', 'prendre la douche'], ['lishon', 'aller au lit'], ['gan', 'aller à la maternelle ou à l’école'], ['lesader', 'ranger la chambre'], ['lehitlabesh', 't’habiller le matin'], ['kita', 'travailler en classe (pour un élève)'], ['seuda', 'venir au repas en famille'], ['other', 'autre chose (à écrire ci-dessous)']];
  var AGE = [['katan', 'Petit (2–6 ans)'], ['yeled', 'Enfant (7–11 ans)'], ['naar', 'Adolescent (12 ans et plus)']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  function loRotze(d) {
    var g = d.g, me = d.me, act = d.sit === 'other' ? (d.act || 'faire ça') : SITN[d.sit].replace(/ \(.*\)$/, '');
    var you = G(g, 'Tu', 'Tu'), come = 'Viens' + G(g, '', ''), L = '' + G(g, '', ''), young = d.age !== 'naar';
    var N = [
      { n: 'Le corps : fatigue, faim ou surcharge', sign: 'Le « non » arrive en fin de journée, avec de l’irritabilité ou des pleurs, même pour des choses qui passent d’habitude facilement.', ask: you + ' ' + G(g, 'es fatigué ', 'es fatiguée ') + '? ' + G(g, 'As-tu faim ', 'As-tu faim ') + '?', say: 'Je crois que ton corps n’en peut plus. ' + come + ', on mange un petit quelque chose et on se repose cinq minutes, puis on s’y met : ' + act + '.' },
      { n: 'Difficile d’arrêter quelque chose d’amusant', sign: 'Il ou elle est en plein jeu, devant un écran ou avec des amis, et la réponse est « Encore une minute ! ».', ask: 'De combien de temps ' + G(g, 'as-tu besoin', 'as-tu besoin') + ' pour finir ce que ' + G(g, 'tu', 'tu') + ' es en train de faire ?', say: 'C’est dur d’arrêter au milieu, je sais' + G(me, '', '') + '. ' + G(g, 'Termine', 'Termine') + ' cette étape, puis on s’y met : ' + act + '. Je te rappellerai' + L + ' dans cinq minutes.' },
      { n: 'Veut décider seul(e)', sign: 'La résistance est forte justement quand on demande « tout de suite », et elle disparaît quand c’est son idée à lui ou à elle.', ask: 'Quand ' + G(g, 'veux-tu', 'veux-tu') + ' ' + act + '?', say: young ? G(g, 'Tu', 'Tu') + ' ' + G(g, 'décides ', 'décides ') + ': ' + act + ' maintenant, ou après l’histoire ? ' : 'Je te fais confiance' + G(me, '', '') + ' pour planifier ça. Quel moment te convient pour' + L + ' ' + act + ' aujourd’hui ?' },
      { n: 'Trouve ça difficile ou a peur d’échouer', sign: 'Il ou elle dit « C’est ennuyeux », « Je ne sais pas » ou « C’est nul », et repousse encore et encore la même chose.', ask: 'Quelle est la partie la plus difficile' + L + ' pour toi là-dedans ?', say: 'On dirait que ça te paraît difficile. ' + come + ', on fait seulement la première partie ensemble, et après on verra.' },
      { n: 'A besoin de lien et d’attention', sign: 'Le « non » arrive justement quand vous êtes occupés, au téléphone ou avec un petit frère ou une petite sœur.', ask: 'Tu veux qu’on le fasse ensemble ?', say: young ? come + ', on le fait ensemble. Je suis avec toi, et en chemin, ' + G(g, 'raconte', 'raconte') + '-moi comment s’est passée ta journée.' : 'Je suis là. ' + G(g, 'Tu veux', 'Tu veux') + ' d’abord en parler un peu ?' },
      { n: 'Quelque chose de désagréable s’est passé', sign: 'Une résistance nouvelle, qui n’existait pas avant, ou une peur liée à un lieu ou à une personne.', ask: 'Il s’est passé quelque chose ? Y a-t-il là-dedans quelque chose de désagréable pour toi ' + L + '?', say: 'Je vois que ça ne se passe pas bien' + L + ' pour toi ces derniers temps. Je ne suis pas en colère' + G(me, '', '') + ', je veux comprendre. Qu’est-ce qui est difficile pour toi ' + L + '?' }
    ];
    if (!young) N.splice(2, 0, { n: 'Respect et autonomie', sign: 'Il ou elle est adolescent(e), et chaque demande lui sonne comme si on s’occupait d’un petit enfant, surtout devant les autres.', ask: 'Comment ' + G(g, 'aimerais-tu', 'aimerais-tu') + ' qu’on en parle ?', say: 'Je ne veux pas te tanner. ' + G(g, 'Dis', 'Dis') + '-moi comment ' + G(g, 'tu', 'tu') + ' ' + G(g, 'comptes', 'comptes') + ' ' + act + ', et je te fais confiance.' + G(me, '', '') + '' });
    if (d.sit === 'kita') N.push({ n: 'Ce qui se passe en classe', sign: 'L’élève attire l’attention, ou se tait justement quand tout le monde regarde.', ask: 'Qu’est-ce qui t’aiderait' + L + ' à travailler pendant le cours ?', say: 'Je veux que ça se passe bien' + L + ' pour toi en cours. ' + come + ', on réfléchit ensemble pendant la récré à ce qui t’' + L + 'aidera. En attendant, ' + G(g, 'commence', 'commence') + ' seulement par la première question.' });
    return { title: 'Ce qui se cache derrière "je ne veux pas ' + act + '"', needs: N };
  }

  /* ---------- 3. תיקון אחרי ריב ---------- */
  var WHO_T = [['kid', 'Mon enfant'], ['teen', 'Mon adolescent(e)'], ['spouse', 'Mon conjoint ou ma conjointe'], ['student', 'Élève'], ['friend', 'Ami(e) ou membre de la famille'], ['worker', 'Employé(e) ou collègue de travail']];
  var WHAT = [['tzaak', 'J’ai crié'], ['aliv', 'J’ai dit quelque chose de blessant'], ['onesh', 'J’ai puni par colère'], ['havtacha', 'Je n’ai pas tenu ma promesse'], ['hikshiv', 'Je n’ai pas écouté et j’ai minimisé'], ['other', 'Autre chose (à écrire ci-dessous)']];
  function tikun(d) {
    var g = d.g, me = d.me, you = G(g, 'tu', 'tu'), L = '' + G(g, '', ''), kids = d.who === 'kid' || d.who === 'teen' || d.who === 'student';
    var did = {
      tzaak: ['Je t’ai crié dessus', 'de la peur, de l’humiliation, ou le sentiment que je ne ' + G(me, 'te voyais', 'te voyais') + ' pas vraiment', 'quand je ' + G(me, 'sens', 'sens') + ' que je ' + G(me, 'commence', 'commence') + ' à m’énerver, je dirai « J’ai besoin' + G(me, '', '') + ' d’une minute » et je sortirai respirer, puis on en parlera'],
      aliv: ['Je t’ai dit' + L + ' quelque chose de blessant', 'de l’humiliation, et peut-être l’impression que je ' + G(me, 'pense vraiment', 'pense vraiment') + ' ça de toi – ce qui n’est pas le cas', 'même quand je suis ' + G(me, 'en colère', 'en colère') + ', je parlerai de ce qui s’est passé, pas de toi'],
      onesh: ['Je t’ai infligé une punition sous le coup de la colère, sans t’écouter', 'de l’injustice, et le sentiment que tu n’avais pas' + L + ' la possibilité de t’expliquer', 'je t’écouterai d’abord, et ce n’est qu’une fois calmés que nous déciderons ensemble de ce qu’il faut faire'],
      havtacha: ['Je t’ai promis quelque chose' + L + ' et je n’ai pas tenu parole', 'de la déception, et peut-être l’idée qu’on ne peut pas compter sur moi', 'je ne promettrai que ce dont je suis ' + G(me, 'sûr', 'sûre') + ' de pouvoir tenir, et si quelque chose change, je te le dirai' + L + ' à l’avance'],
      hikshiv: ['Je n’ai pas été à ton écoute' + L + ' et j’ai fait peu de cas de ce que tu disais', 'que ce qui est important' + L + ' pour toi n’est pas important pour moi', 'quand tu viendras' + G(g, '', '') + ' me parler, je poserai mon téléphone et j’écouterai jusqu’au bout'],
      other: [d.other || 'Je t’ai fait du mal', 'de la peine, et peut-être de la confusion', 'je ferai attention, et si cela se reproduit, je m’arrêterai et je corrigerai vite']
    }[d.what];
    var S = [
      { t: 'On choisit un moment calme', q: 'Tu as' + L + ' un moment ? J’aimerais te dire' + L + ' quelque chose d’important.', w: 'Pas en pleine colère, ni devant les autres. Une fois que chacun s’est calmé, même s’il s’est écoulé un jour.' },
      { t: 'On nomme ce qu’on a fait, sans « mais »', q: 'Je voudrais te demander pardon. ' + did[0] + '. Ce n’était pas bien, même si j’étais ' + G(me, 'énervé', 'énervée') + '.', w: 'Une seule phrase claire sur ce que j’ai fait. Sans « mais » et sans « toi aussi ». « Mais » efface tout ce qui a été dit avant.' },
      { t: 'On reconnaît ce que l’autre a ressenti', q: 'J’' + G(me, 'imagine', 'imagine') + ' que tu as ressenti ' + did[1] + '. C’était comme ça ?', w: 'On demande, on ne décrète pas. ' + G(g, 'S’il rectifie', 'Si elle rectifie') + ' – on écoute. C’est le moment où le lien revient.' },
      { t: 'On dit ce qui sera différent', q: 'La prochaine fois, ' + did[2] + '.', w: 'Des excuses sans changement ne sont que des mots. On promet une chose petite et claire, qu’on peut vraiment tenir.' },
      { t: 'On demande, on n’exige pas', q: 'Y a-t-il quelque chose qui t’aiderait' + L + ' maintenant ? Et si ' + you + ' n’es pas encore ' + G(g, 'prêt', 'prête') + ' à pardonner, ce n’est pas grave. J’attends' + (kids ? ', et je t’aime quoi qu’il arrive' + G(me, '', '') + '' : '') + '.', w: 'Le pardon est un cadeau, pas une dette. Celui qui exige « Allez, pardonne enfin » remet la pression.' }
    ];
    if (d.who === 'student') S[4].q = 'Y a-t-il quelque chose qui t’aiderait' + L + ' maintenant ? ' + G(g, 'Tu', 'Tu') + ' ' + G(g, 'comptes', 'comptes') + ' pour moi, et je veux que ça se passe bien' + L + ' pour toi en classe.';
    if (d.who === 'worker') S[4].q = 'Y a-t-il quelque chose qui t’aiderait maintenant ? C’est important pour moi qu’on continue à bien travailler ensemble.';
    var no = ['Pardon, mais ' + you + ' as commencé' + G(g, '', '') + '.', 'Pardon si ça t’a blessé.', 'Bon, j’ai déjà demandé pardon, qu’est-ce que ' + G(g, 'tu veux de plus ', 'tu veux de plus ') + '?', 'Si tu n’avais pas… je n’aurais pas eu' + G(me, ' besoin de', ' besoin de') + ' crier.'];
    return { title: 'Vos excuses', steps: S, no: no };
  }

  /* ---------- 4. רגע לפני שמתפוצצים (ויסות רגשי של ההורה) ---------- */
  var TRIG = [['balagan', 'Désordre, bruit et cris à la maison'], ['chutzpa', 'Insolence ou mépris'], ['achim', 'Dispute entre frères et sœurs'], ['boker', 'Le stress du matin'], ['shiurim', 'Les devoirs'], ['lo-shomea', 'On ne m’écoute pas, pour la dixième fois'], ['zug', 'Dispute avec mon conjoint ou ma conjointe']];
  var SIGN = [['lev', 'Mon cœur bat vite'], ['kol', 'Ma voix monte'], ['chom', 'Chaleur dans le visage et la poitrine'], ['lesat', 'La mâchoire ou les mains se crispent'], ['machshava', 'Une pensée du genre « On me fait ça exprès »']];
  var PAUSE = [['nshima', 'Une longue respiration : 4 secondes pour inspirer, 6 pour expirer'], ['yetzia', 'Sortir une minute de la pièce'], ['mayim', 'Boire un verre d’eau lentement'], ['sfira', 'Compter lentement jusqu’à dix'], ['yeshiva', 'S’asseoir et baisser la voix']];
  var TRN = {}; TRIG.forEach(function (x) { TRN[x[0]] = x[1]; });
  function regesh(d) {
    var g = d.g, me = d.me, kid = d.trig !== 'zug', need = G(me, 'j’ai besoin', 'j’ai besoin'), calm = G(me, 'calme', 'calme'), L = '';
    var other = kid ? 'vos enfants' : G(g, 'votre conjoint', 'votre conjointe');
    var sign = { lev: 'mon cœur se met à battre vite', kol: 'j’' + G(me, 'entends', 'entends') + ' ma voix monter', chom: 'je ' + G(me, 'sens', 'sens') + ' une chaleur au visage et dans la poitrine', lesat: 'ma mâchoire ou mes mains se crispent', machshava: 'je me dis : « on me fait ça exprès »' }[d.sign];
    var pause = {
      nshima: G(me, 'Je prends', 'Je prends') + ' trois longues respirations : quatre secondes pour inspirer, six pour expirer. L’expiration longue apaise le corps.',
      yetzia: G(me, 'Je sors', 'Je sors') + ' une minute dans un endroit calme – cuisine, balcon, même la salle de bain' + (kid ? ', si les enfants sont en sécurité seuls pendant une minute.' : ', ' + G(me, 'je dis', 'je dis') + ' quand je reviens.'),
      mayim: 'Je bois lentement un verre d’eau. Cela donne au corps quelque chose à faire, et à la tête une minute pour réfléchir.',
      sfira: G(me, 'Je compte', 'Je compte') + ' lentement jusqu’à dix, sans rien dire entre-temps.',
      yeshiva: G(me, 'Je m’assieds', 'Je m’assieds') + ', ' + G(me, 'je baisse', 'je baisse') + ' les épaules et ' + G(me, 'je parle', 'je parle') + ' à mi-volume. Il est difficile de crier assis.'
    }[d.pause];
    var back = {
      balagan: 'Maintenant, je suis ' + calm + '. Il y a beaucoup de bruit ici, et ' + need + ' d’un peu de calme. Que peut faire chacun pour que ce soit plus agréable ici ?',
      chutzpa: 'Maintenant, je suis ' + calm + '. Ce que tu as dit tout à l’heure me fait mal. Je veux entendre ce qui te met en colère, mais d’une façon qui nous respecte tous les deux.',
      achim: 'Maintenant, je suis ' + calm + '. Je ne suis pas ' + G(me, 'juge', 'juge') + ' ici pour décider qui a commencé. Chacun va me raconter ce qui s’est passé, et on cherche une solution ensemble.',
      boker: 'Maintenant, je suis ' + calm + '. Le matin est stressant pour nous tous. Quelle est la prochaine chose à faire ? ' + G(g, 'Viens', 'Viens') + ', on le fait ensemble.',
      shiurim: 'Maintenant, je suis ' + calm + '. J’ai l’impression que les devoirs te paraissent difficiles. Quelle est la partie la plus difficile ? On commence par celle-là, ensemble.',
      'lo-shomea': 'Maintenant, je suis ' + calm + '. Je me mets près de toi, car de loin ça ne marche pas, et ' + need + ' que ' + G(g, 'tu le fasses', 'tu le fasses') + ' maintenant. Qu’est-ce qui t’aiderait' + L + ' à commencer ?',
      zug: 'Maintenant, je suis ' + calm + '. Ce qui m’importe, c’est ce que ' + G(g, 'tu dis', 'tu dis') + '. ' + G(g, 'Essayons', 'Essayons') + ' encore : qu’est-ce qui est le plus important pour toi' + L + ' là-dedans ?'
    }[d.trig];
    var S = [
      { t: 'On repère le signal', q: 'Quand ' + sign + ' – c’est mon signal pour m’arrêter.', w: 'La colère commence dans le corps avant d’arriver à la bouche. Celui qui connaît son signal s’arrête deux secondes avant l’explosion, et non après.' },
      { t: 'On le dit à voix haute', q: 'Je ' + G(me, 'sens', 'sens') + ' que ' + G(me, 'je commence', 'je commence') + ' à m’énerver ; ' + need + ' d’une minute, puis on en parle.', w: 'Cette phrase vous arrête, et elle montre aussi à ' + other + ' exactement comment gérer la colère – sans un seul mot de morale.' },
      { t: 'On fait quelque chose avec le corps', q: pause, w: 'Le corps se calme avant la tête. Une minute suffit pour que la phrase suivante vienne de la partie sage de nous, et non de la partie en colère.' },
      { t: 'On change la pensée', q: kid ? 'L’enfant n’est pas contre moi. Il apprend encore, et je suis ' + G(me, 'l’adulte', 'l’adulte') + ' ici.' : 'Nous sommes du même côté. Nous cherchons une solution, pas un gagnant.', w: 'Ce que nous nous disons à nous-mêmes détermine ce que nous dirons à voix haute. Une pensée de type « contre moi » fait naître un cri. Une pensée de type « ensemble » fait naître une question.' },
      { t: 'On revient à la conversation', q: back, w: 'On ne revient que lorsque la voix est calme. Si ce n’est pas encore le cas, on prend une minute de plus. On a le droit d’attendre.' }
    ];
    var no = kid ? ['Pourquoi ' + G(g, 'tu me mets toujours', 'tu me mets toujours') + ' hors de moi ?!', 'Encore un mot et je…', G(g, 'Regarde', 'Regarde') + ' ce que tu m’as fait !', 'Une menace que vous ne tiendrez pas, comme « tu ne ' + G(g, 'sortiras', 'sortiras') + ' pas de la maison pendant un mois »'] : [G(g, 'Tu', 'Tu') + ' es toujours…', 'On ne peut pas discuter avec toi.', G(g, 'Laisse tomber, fais', 'Laisse tomber, fais') + ' ce que tu veux.', 'Ressortir de vieilles disputes d’il y a un an'];
    return { title: 'Mon plan d’arrêt : ' + TRN[d.trig], steps: S, no: no };
  }

  /* ---------- 5. שפת גוף וטון ---------- */
  var SITG = [['mesaper', 'Il me raconte quelque chose qui compte pour lui'], ['bakasha', 'Je veux lui demander quelque chose'], ['kaas', 'Il se fâche ou discute avec moi'], ['boche', 'Il pleure, se vexe ou a honte'], ['sagur', 'Il se renferme et ne parle pas'], ['kita', 'Un élève perturbe la classe']];
  var WHO_G = [['katan', 'Jeune enfant (2–7 ans)'], ['yeled', 'Enfant (8–12 ans)'], ['naar', 'Adolescent (13 ans et plus)'], ['zug', 'Conjoint ou conjointe']];
  var SGN = {}; SITG.forEach(function (x) { SGN[x[0]] = x[1]; });
  function guf(d) {
    var g = d.g, me = d.me, small = d.who === 'katan', teen = d.who === 'naar', zug = d.who === 'zug', L = '';
    var lido = G(g, 'à côté de lui', 'à côté d’elle'), elav = G(g, 'vers lui', 'vers elle'), shelo = G(g, '', ''), he = G(g, 'il', 'elle');
    var body = {
      mesaper: (small ? 'On descend à la hauteur de ses yeux' + shelo + ', ' : '') + 'on pose le téléphone à l’envers sur la table, on se tourne vers ' + elav + ' avec tout le corps et on hoche la tête de temps en temps.',
      bakasha: small ? 'On va ' + elav + ', on se met à la hauteur de ses yeux' + shelo + ' et on touche doucement l’épaule. Une demande lancée de la cuisine au salon n’est que du bruit.' : 'On s’approche et on attend que les regards se croisent. Une demande sans contact visuel est oubliée en une minute.',
      kaas: 'On se tient debout ou assis un peu de côté, pas face à face, les mains ouvertes et détendues. Pas de bras croisés, pas de mains sur les hanches, pas d’index pointé.',
      boche: 'On s’assoit ' + lido + ', tout près mais pas collé' + (small ? ', et on ouvre les bras. On ne fait un câlin que quand ' + he + ' ' + G(g, 's’approche', 's’approche') + '.' : ', et on laisse le silence faire son travail.'),
      sagur: teen || zug ? 'Pas face à face. On se met ' + lido + ' : en voiture, en marchant ou à la table de la cuisine, épaule contre épaule, les mains occupées à quelque chose.' : 'On s’assoit ' + lido + ' et on fait quelque chose ensemble – dessin, cubes, pliage du linge – sans attendre qu’' + G(g, 'il parle', 'elle parle') + '.',
      kita: 'On s’approche lentement de son bureau et on se tient ' + lido + ', pas devant la classe. Une présence proche et silencieuse arrête plus qu’un appel par le prénom devant tout le monde.'
    }[d.sit];
    var eyes = teen || d.sit === 'sagur' ? 'Un contact visuel bref et doux, puis on baisse le regard. Pour ' + (teen ? 'un adolescent' : 'quelqu’un qui se renferme') + ', un regard long et fixe ressemble à un interrogatoire.' :
      (d.sit === 'kaas' ? 'Un regard calme, sans lever les yeux au ciel ni hausser les sourcils. Les yeux disent « je suis là », pas « je suis au-dessus de toi ».' : 'On regarde dans les yeux jusqu’à la fin de sa phrase' + shelo + '. Les yeux prouvent que vous êtes vraiment là.');
    var tone = {
      mesaper: 'Un ton curieux et chaleureux. On demande « Et alors, que s’est-il passé ? » comme si c’était l’histoire la plus intéressante de la journée.',
      bakasha: 'Un ton calme, clair et bref. Une seule phrase d’une voix normale dit « je suis ' + G(me, 'sérieux', 'sérieuse') + ' » bien mieux qu’un cri.',
      kaas: 'On baisse la voix quand ' + he + ' ' + G(g, 'hausse', 'hausse') + ' le ton' + shelo + '. Parler lentement et doucement apaise l’autre presque tout seul.',
      boche: 'Une voix douce et basse, beaucoup de silence et peu de mots. « Je suis là » vaut plus qu’une longue explication.',
      sagur: 'Un ton normal, léger, sans drame. Une petite question en passant, et s’il n’y a pas de réponse, on continue tranquillement.',
      kita: 'Une phrase calme, rien que pour ' + G(g, 'lui', 'elle') + '. Ce qui est dit doucement s’entend, et ce qui est dit devant tout le monde devient un spectacle.'
    }[d.sit];
    var words = {
      mesaper: G(g, 'Dis', 'Dis') + '-m’en plus. Comment l’as-tu vécu ?',
      bakasha: '' + G(me, 'J’ai besoin', 'J’ai besoin') + ' que ' + G(g, 'tu éteignes l’écran et que tu viennes', 'tu éteignes l’écran et que tu viennes') + ' manger maintenant. Merci.',
      kaas: zug ? 'J’' + G(me, 'entends', 'entends') + ' combien c’est important pour toi' + L + '. ' + G(g, 'Viens', 'Viens') + ', on en parle calmement.' : 'Je vois que ' + G(g, 'tu es vraiment en colère', 'tu es vraiment en colère') + '. Je suis là, et je ' + G(me, 't’écoute', 't’écoute') + '.',
      boche: 'Je suis là. On n’est pas obligé de parler maintenant.',
      sagur: 'J’ai l’impression que ta journée a été dure. Si ' + G(g, 'tu as envie', 'tu as envie') + ' d’en parler, je suis là.',
      kita: 'Je veux que ça se passe bien pour toi' + L + ' pendant le cours. Qu’est-ce qui t’aiderait' + L + ' maintenant ?'
    }[d.sit];
    var S = [
      { t: 'Le corps', q: body, w: 'Une grande partie de ce que l’autre comprend vient du corps et de la voix, non des mots. Un corps ouvert dit « tu peux me parler sans crainte ».' },
      { t: 'Les yeux', q: eyes, w: 'Le contact visuel est une fenêtre : trop peu, et on sent qu’on n’est pas écouté ; trop, et on se sent menacé.' },
      { t: 'Le ton', q: tone, w: '« Les paroles des sages, dites dans le calme, se font entendre » (Ecclésiaste 9, 17). Le ton décide si vos mots seront accueillis ou vous reviendront en pleine figure.' },
      { t: 'Les mots', q: words, w: 'Une seule phrase courte, avec le bon langage corporel et le bon ton, fait plus que dix phrases dites sous le coup de la colère.' }
    ];
    var no = ['Jeter un œil au téléphone pendant qu’' + he + ' ' + G(g, 'parle', 'parle'), 'Bras croisés, mains sur les hanches ou index pointé', 'Un soupir, des yeux levés au ciel ou un sourire méprisant', 'Parler d’en haut quand vous êtes debout et qu’' + he + ' ' + G(g, 'est assis', 'est assise')];
    return { title: 'Langage corporel et ton : ' + (g === 'f' ? SGN[d.sit].replace(/^הוא /, 'Elle ').replace('Il me raconte quelque chose qui compte pour lui', 'Elle me raconte quelque chose qui compte pour elle').replace('lui demander quelque chose', 'lui demander quelque chose').replace('Il se fâche ou discute avec moi', 'Elle se fâche ou discute avec moi').replace('Il pleure, se vexe ou a honte', 'Elle pleure, se vexe ou a honte').replace('Il se renferme et ne parle pas', 'Elle se renferme et ne parle pas').replace('Un élève perturbe la classe', 'Une élève perturbe la classe') : SGN[d.sit]), steps: S, no: no };
  }

  /* ---------- 6. שיחה עם מתבגר ---------- */
  var TOPN = [['masach', 'le téléphone et les écrans'], ['chaverim', 'les amis et les sorties'], ['limudim', 'les études et les notes'], ['shaa', 'l’heure de rentrée à la maison'], ['cheder', 'l’ordre dans la chambre et dans la maison'], ['sagur', 'le repli sur soi et l’éloignement']];
  var TPN = {}; TOPN.forEach(function (x) { TPN[x[0]] = x[1]; });
  function naar(d) {
    var g = d.g, me = d.me, you = G(g, 'tu', 'tu'), L = '';
    var T = {
      masach: { q: 'Comment ' + G(g, 'tu te sens', 'tu te sens') + ' par rapport au temps que tu passes sur ton téléphone ? Qu’est-ce que ' + G(g, 'tu changerais', 'tu changerais') + ', le cas échéant ?', need: 'Il est important pour moi que tu aies' + L + ' du temps pour dormir, pour tes amis dans la vraie vie et pour tes études. Je ne suis pas contre le téléphone.', deal: 'une heure à partir de laquelle le téléphone reste hors de la chambre la nuit' },
      chaverim: { q: 'Qu’est-ce que ' + G(g, 'tu aimes le plus', 'tu aimes le plus') + ' dans ton groupe d’amis ? Avec qui te sens-tu le mieux ' + L + '?', need: 'Il est important pour moi de savoir où ' + you + ' es et avec qui – non pour contrôler, mais pour pouvoir aider s’il arrive quelque chose.', deal: 'comment ' + G(g, 'tu me tiens au courant', 'tu me tiens au courant') + ' quand le programme change' },
      limudim: { q: 'Qu’est-ce qui est le plus difficile pour toi' + L + ' en ce moment dans les études ? Et qu’est-ce qui va plutôt bien ?', need: 'Il est important pour moi que ' + G(g, 'tu réussisses', 'tu réussisses') + ' – pas pour la note, mais pour ta confiance en toi.', deal: 'quand et comment ' + G(g, 'tu étudies', 'tu étudies') + ' cette semaine, et ce qui t’aiderait' + L },
      shaa: { q: 'À ton avis, quelle serait une heure raisonnable pour rentrer à la maison un soir normal ? Et le week-end ?', need: 'Il est important pour moi de dormir en paix et de savoir que ' + G(g, 'tu es en sécurité', 'tu es en sécurité') + '. Je ' + G(me, 'te fais confiance', 'te fais confiance') + ', et m’inquiéter, c’est mon rôle.', deal: 'une heure de retour, et ce qu’on fait en cas de retard' },
      cheder: { q: 'Ta chambre est ton espace. Qu’est-ce qui compte pour toi' + L + ' dedans ? Et qu’est-ce qui ' + G(g, 'te dérange', 'te dérange') + ' dans la maison ?', need: 'Ta chambre est à toi – je n’y entre pas' + G(me, '', '') + '. Ce qui est partagé par tous, comme la cuisine et le salon, doit rester agréable pour tout le monde.', deal: 'ce que ' + G(g, 'tu prends en charge', 'tu prends en charge') + ' à la maison, et quand' },
      sagur: { q: 'J’ai l’impression qu’il se passe quelque chose pour toi. On n’est pas obligé de parler maintenant – je voulais juste que tu saches' + G(g, '', '') + ' que je suis là.', need: 'Il est important pour moi que tu aies' + L + ' quelqu’un à qui parler. Ce n’est pas forcément moi – un autre adulte de confiance convient aussi.', deal: 'une petite façon de rester en contact : une promenade, un trajet en voiture, quelque chose que nous aimons faire ensemble' }
    }[d.topic];
    var S = [
      { t: 'On commence sans faire la morale', q: 'Tu as' + L + ' quelques minutes ? Je ne ' + G(me, 'viens', 'viens') + ' pas te faire la morale. Je veux entendre ce que ' + G(g, 'tu penses', 'tu penses') + ' concernant ' + TPN[d.topic] + '.', w: 'Un adolescent repère le sermon en deux mots et se ferme. Quand on dit d’avance qu’on vient pour écouter, la porte reste ouverte.' },
      { t: 'On pose des questions et on écoute jusqu’au bout', q: T.q, w: 'On ne coupe pas, on ne corrige pas et on ne dit pas « oui, mais ». Même une réponse courte ou « je ne sais pas » est un début. On se tait un instant – le plus souvent, une autre phrase arrive.' },
      { t: 'On reconnaît son autonomie', q: G(g, 'Tu es déjà assez grand', 'Tu es déjà assez grande') + ' pour décider de beaucoup de choses par toi-même, et je ' + G(me, 'te fais confiance', 'te fais confiance') + ' là-dessus.', w: 'Le besoin le plus fort à l’adolescence est l’autonomie et le respect. Celui qui les reçoit s’oppose beaucoup moins.' },
      { t: 'On dit ce qui est important pour moi – en bref', q: T.need, w: 'Une ou deux phrases, à la première personne, avec la vraie raison. Sans discours, sans « quand j’avais ton âge ».' },
      { t: 'On construit un accord ensemble', q: 'Quelle est ta proposition ? Mettons-nous' + G(g, '', '') + ' d’accord ensemble sur ' + T.deal + ', et on vérifiera dans une semaine comment ça fonctionne.', w: 'Un accord proposé par l’adolescent est un accord qu’il respectera. Fixer une date de vérification enlève la pression des deux côtés.' }
    ];
    var no = ['Quand j’avais ton âge…', 'Tant que ' + G(g, 'tu vis', 'tu vis') + ' chez moi…', 'C’est à cause de ces amis que tu as.', G(g, 'Tu', 'Tu') + ' ne ' + G(g, 'comprends', 'comprends') + ' pas du tout à quel point c’est important.'];
    return { title: 'Conversation avec ' + G(g, 'l’adolescent', 'l’adolescente') + ' sur ' + TPN[d.topic], steps: S, no: no };
  }

  /* ---------- 7. מסגור מחדש ---------- */
  var LBL = [['akshan', 'têtu'], ['atzlan', 'paresseux'], ['chutzpan', 'insolent'], ['ragish', 'trop sensible'], ['mafria', 'agité / perturbateur'], ['shtaltan', 'autoritaire'], ['iti', 'lent et rêveur'], ['mefuzar', 'distrait et étourdi'], ['dabran', 'bavard'], ['bayshan', 'timide et craintif']];
  var LBN = {}; LBL.forEach(function (x) { LBN[x[0]] = x[1]; });
  function misgur(d) {
    var g = d.g, me = d.me, he = G(g, 'il est', 'elle est'), you = G(g, 'tu', 'tu'), kid = d.who !== 'zug';
    var label = d.lbl === 'other' ? (d.own || 'difficile') : G(g, LBN[d.lbl], { akshan: 'têtue', atzlan: 'paresseuse', chutzpan: 'insolente', ragish: 'trop sensible', mafria: 'agitée / perturbatrice', shtaltan: 'autoritaire', iti: 'lente et rêveuse', mefuzar: 'distraite et oublieuse', dabran: 'bavarde', bayshan: 'timide et peureuse' }[d.lbl]);
    var R = {
      akshan: ['tient bon' + G(g, '', '') + ' sur ' + G(g, 'sa position', 'sa position'), 'détermination et capacité à résister à la pression', 'Je vois que quand ' + you + ' ' + G(g, 'crois', 'crois') + ' en quelque chose, ' + you + ' ne ' + G(g, 'lâches pas', 'lâches pas') + '. C’est une vraie force.', 'Lui laisser' + G(g, '', '') + ' décider dans un domaine qui lui appartient – et réserver les disputes à ce qui compte vraiment.'],
      atzlan: [G(g, 'économise', 'économise') + ' de l’énergie, et ' + G(g, 'ne voit peut-être pas', 'ne voit peut-être pas') + ' à quoi ça sert', 'capacité à se reposer sans stress et, parfois, manque de sens ou difficulté cachée', 'J’ai l’impression que c’est difficile pour toi de' + G(g, '', '') + ' démarrer. Qu’est-ce qui te donnerait' + G(g, '', '') + ' envie d’y aller ?', 'Chercher ce qui ' + G(g, 'le motive', 'la motive') + ', et découper les tâches en de très petites étapes.'],
      chutzpan: ['dit' + G(g, '', '') + ' ce qu’' + G(g, 'il pense', 'elle pense') + ' sans avoir peur', 'courage et franchise', 'C’est important pour moi d’entendre ce que ' + G(g, 'tu penses', 'tu penses') + ', même quand c’est une critique. Trouvons' + G(g, '', '') + ' ensemble un moyen de le dire avec respect.', 'Lui apprendre' + G(g, '', '') + ' à dire « je ne suis pas d’accord » de façon respectueuse – c’est un outil pour toute la vie.'],
      ragish: ['ressent' + G(g, '', '') + ' tout très fort', 'sensibilité aux autres, empathie et profondeur', 'Je vois que tu te soucies' + G(g, '', '') + ' vraiment beaucoup des autres. Ce cœur est un cadeau, et nous apprendrons ensemble quoi faire quand il fait mal.', 'Mettre des mots sur les émotions, et chercher un rôle où la sensibilité est un atout : aider un ami, s’occuper d’un animal, écrire.'],
      mafria: ['est plein' + G(g, '', 'e') + ' d’énergie et de mouvement', 'vitalité, curiosité et esprit d’initiative', 'Tu as' + G(g, '', '') + ' énormément d’énergie. Trouvons' + G(g, '', '') + '-lui une bonne place.', 'Confier un rôle qui demande du mouvement (distribuer des feuilles, apporter quelque chose) et prévoir de courtes pauses pour bouger. Si cela nuit au fonctionnement, consulter.'],
      shtaltan: ['aime' + G(g, '', '') + ' diriger', 'leadership et sens de l’organisation', 'Tu as' + G(g, '', '') + ' un vrai talent pour diriger. Un bon leader demande aussi ce que veulent les autres.', 'Donner une vraie responsabilité (organiser un jeu ou un repas) et apprendre à écouter le groupe.'],
      iti: ['fait les choses à ' + G(g, 'son rythme', 'son rythme') + ', avec beaucoup d’imagination', 'minutie, créativité et riche monde intérieur', 'J’aime' + G(me, '', '') + ' ton imagination. Trouvons' + G(g, '', '') + ' ensemble un moyen pour que nous arrivions aussi à l’heure.', 'Commencer plus tôt, utiliser un minuteur ou une chanson, et laisser un temps de création sans pression.'],
      mefuzar: ['pense' + G(g, '', '') + ' à beaucoup de choses à la fois', 'la tête pleine d’idées', 'Ta tête est pleine d’idées, et c’est magnifique. Construisons' + G(g, '', '') + ' ensemble quelques petits aide-mémoire.', 'Une liste sur la porte, une place fixe pour chaque chose, un seul rappel à la fois. Ne pas humilier pour un oubli.'],
      dabran: ['aime' + G(g, '', '') + ' partager et raconter', 'aisance à s’exprimer, sociabilité et lien', 'J’aime' + G(me, '', '') + ' t’écouter. Là, je suis au milieu de quelque chose – ' + G(g, 'raconte-moi', 'raconte-moi') + ' ça dans dix minutes, et ensuite tu auras toute mon attention.', 'Prévoir un moment fixe pour les histoires (sur le chemin de l’école maternelle, avant le coucher) et s’exercer au « tour de parole » dans la conversation.'],
      bayshan: ['est prudent' + G(g, '', 'e') + ' et réfléchi' + G(g, '', 'e') + ' avant de se lancer' + G(g, '', ''), 'prudence, écoute et discernement', 'Je vois que ' + you + ' ' + G(g, 'aimes', 'aimes') + ' observer d’abord et te joindre aux autres seulement ensuite. C’est intelligent.', 'Ne pas pousser, et ne pas dire « ' + G(g, 'il', 'elle') + ' est timide » devant les autres. Préparer à l’avance, et laisser rejoindre le groupe à ' + G(g, 'son rythme', 'son rythme') + '.']
    };
    var r = d.lbl === 'other' ? ['fait quelque chose qui me pose problème', 'un point fort qui n’a pas encore trouvé sa place', 'Je veux mieux te comprendre. Qu’est-ce qui se cache derrière ça ?', 'Demander « dans quelle situation est-ce justement un atout ? » et lui chercher une telle place.'] : R[d.lbl];
    if (!kid) r[3] = 'Chercher ensemble où ce trait aide la maison et le couple, et le dire à voix haute.';
    var S = [
      { t: 'On retire l’étiquette', q: 'Au lieu de "' + he + ' ' + label + '" – "' + he + ' ' + r[0] + '".', w: 'Une étiquette est un verdict. Décrire ce qui se passe est un point de départ. Les enfants ont tendance à devenir ce qu’on dit d’eux.' },
      { t: 'On trouve la force qui se cache derrière', q: 'Le point fort caché ici : ' + r[1] + '.', w: 'Presque chaque trait « difficile » est une force qui n’a pas encore trouvé sa place. Le trait même qui fatigue aujourd’hui l’aidera' + G(g, '', '') + ' demain.' },
      { t: 'On lui' + G(g, '', '') + ' dit ça', q: r[2], w: 'Quand on entend sa propre force dite avec des mots, on commence à y croire. C’est ainsi qu’on construit la confiance, et non la honte.' },
      { t: 'On donne une place à la force', q: r[3], w: 'Reformuler, ce n’est pas seulement des mots. On cherche une situation où ce trait est exactement ce qu’il faut.' }
    ];
    var no = [G(g, 'Tu es', 'Tu es') + ' toujours ' + label + '!', 'Pourquoi ' + G(g, 'tu n’es pas', 'tu n’es pas') + ' comme' + (kid ? 'ton frère ou ta sœur ' : 'les autres ') + '?', 'Voilà comment ' + he + ' est, on n’y peut rien.', 'Dire l’étiquette devant ' + (kid ? 'mamie, la maîtresse ou les copains' : 'd’autres personnes')];
    return { title: 'Recadrage : au lieu de "' + label + '"', steps: S, no: no };
  }

  /* ---------- 8. המתלבט – משא ומתן באהבה ---------- */
  var WHO_M = [['yeled', 'L’enfant'], ['naar', 'L’adolescent ou l’adolescente'], ['zug', 'Le conjoint ou la conjointe'], ['boss', 'Le patron ou la patronne'], ['oved', 'Mon employé ou mon employée'], ['more', 'Le professeur ou la maîtresse de l’enfant']];
  var GVUL = [['no', 'Ouvert : on peut s’adapter'], ['part', 'L’essentiel est fixe, les détails sont ouverts'], ['yes', 'Limite : on ne cède pas (sécurité, valeur)']];
  var INT = [['shlita', 'Choisir et décider soi-même'], ['zman', 'Du temps, du repos et du confort'], ['kavod', 'Du respect et de la reconnaissance'], ['shayachut', 'Appartenir, ne pas être « différent »'], ['hatzlacha', 'Réussir et ne pas échouer'], ['tmura', 'Une rémunération équitable (salaire, récompense)']];
  var INN = {}; INT.forEach(function (x) { INN[x[0]] = x[1]; });
  function mitlabet(d) {
    var g = d.g, me = d.me, L = '', you = G(g, 'tu', 'tu'), w = d.want || 'que nous nous mettions d’accord là-dessus';
    var formal = d.who === 'boss' || d.who === 'oved' || d.who === 'more';
    var open = { yeled: G(g, 'Viens', 'Viens') + ', asseyons-nous un moment, je voudrais que nous décidions de quelque chose ensemble.', naar: 'Tu as' + L + ' dix minutes ? Il y a quelque chose que je voudrais régler avec toi, d’une façon qui nous convienne à tous les deux.', zug: 'Je voudrais qu’on parle de quelque chose, et qu’on trouve une solution avec laquelle nous nous sentirons bien tous les deux.', boss: 'J’aimerais avoir quelques minutes de votre temps. Il y a quelque chose d’important pour moi, et je pense' + G(me, '', '') + ' qu’on peut trouver une bonne solution pour vous aussi.', oved: 'J’aimerais te parler de quelque chose. Il m’importe d’entendre ton point de vue avant que nous décidions.', more: 'Merci d’avoir pris le temps. Je voudrais que nous travaillions ensemble, car nous tenons tous les deux à ce que tout aille bien pour l’enfant.' }[d.who];
    var guess = { shlita: 'que tu tiens' + L + ' à décider toi-même, plutôt que d’autres décident à ta place', zman: 'que tu tiens' + L + ' à ton temps et à ton repos', kavod: 'que tu tiens' + L + ' à ce qu’on reconnaisse ce que ' + G(g, 'tu fais', 'tu fais'), shayachut: 'que tu tiens' + L + ' à ne pas te sentir à part', hatzlacha: 'que tu tiens' + L + ' à réussir, et que c’est difficile pour toi' + L + ' quand ça ne marche pas', tmura: 'que tu tiens' + L + ' à ce que ce soit équitable aussi pour toi' }[d.int];
    var step4 = {
      no: { t: 'On cherche une solution ensemble', q: 'Quelle est ta proposition ? Je suis ' + G(me, 'ouvert', 'ouverte') + ' aux idées. Écrivons' + G(g, '', '') + ' trois options et choisissons-en une avec laquelle nous pouvons vivre tous les deux.', w: 'Quand le sujet est vraiment ouvert, on ne vient pas avec une solution toute faite. Celui qui a participé au choix respecte l’accord.' },
      part: { t: 'On fixe l’essentiel, on ouvre les détails', q: 'L’essentiel ne change pas : ' + w + '. Mais le comment et le quand, c’est ouvert. Qu’est-ce qui te conviendrait le mieux ' + L + '?', w: 'On sépare le « quoi » (fixe) du « comment » (ouvert). La plupart des disputes portent en fait sur le « comment ».' },
      yes: { t: 'Une limite claire, avec amour', q: 'Sur ce point, je ne ' + G(me, 'peux pas', 'peux pas') + ' céder, car c’est trop important : ' + w + '. Je ' + G(me, 'comprends', 'comprends') + ' que ce n’est pas agréable pour toi' + L + '. Qu’est-ce qui t’aiderait' + L + ' à tenir bon ?', w: 'Tout n’est pas négociable. Une vraie limite se dit une seule fois, calmement et sans s’excuser, tout en continuant à écouter la difficulté.' }
    }[d.gvul];
    var S = [
      { t: 'On ouvre sur un terrain commun', q: open, w: 'Une négociation commence quand c’est « nous » face au problème, et non « moi » face à toi.' },
      { t: 'On dit ce que je veux et pourquoi', q: 'Ce qui est important pour moi, c’est ' + w + ', parce que ' + (d.why || 'c’est vraiment important pour moi') + '.', w: 'À la première personne, une seule phrase, avec la vraie raison. Une vraie raison convainc plus que l’autorité.' },
      { t: 'On demande ce qui lui importe', q: 'Et pour toi, qu’est-ce qui compte' + L + ' là-dedans ? Il me semble' + guess + ' – c’est bien ça ?', w: 'On devine à voix haute et on vérifie. Quand on comprend ce dont l’autre a vraiment besoin, des solutions auxquelles on n’avait pas pensé apparaissent.' },
      step4,
      { t: 'On conclut un accord clair', q: 'Donc nous avons convenu : … ' + (d.gvul === 'yes' ? 'Et si c’est difficile, nous chercherons ensemble ce qui peut aider – mais cette limite reste.' : formal ? 'J’enverrai un court résumé par écrit, et nous vérifierons ensemble dans deux semaines comment cela fonctionne.' : 'Nous vérifierons ensemble dans une semaine si ça marche et, sinon, nous changerons.'), w: 'Un accord sans date de vérification est oublié. Une date de vérification fait de l’accord une expérience commune, et non la victoire de quelqu’un.' }
    ];
    var no = formal ? ['Sinon… alors moi, je…', 'Tout le monde sait que…', 'Ce n’est pas juste ! (sans dire ce qui serait juste)', 'Ressortir d’un coup tous les griefs de l’année écoulée'] : ['Parce que c’est moi qui le dis !', 'D’accord, ' + G(g, 'fais', 'fais') + ' ce que ' + G(g, 'tu veux', 'tu veux') + '. (concession faite avec colère)', 'Sinon… tu n’auras pas' + G(g, '', '') + '…', 'Continuer à se disputer alors qu’on s’est déjà mis d’accord'];
    return { title: 'Celui qui hésite : comment parler de "' + w + '"', steps: S, no: no };
  }

  /* ---------- ממשק ---------- */
  var DEF = {
    sheela: { who: 'kid', g: 'm', me: 'm', goal: 'motivate', topic: 'les devoirs' },
    'lo-rotze': { sit: 'shiurim', age: 'yeled', g: 'm', me: 'f', act: '' },
    tikun: { who: 'kid', g: 'f', me: 'm', what: 'tzaak', other: '' },
    regesh: { trig: 'boker', sign: 'kol', pause: 'nshima', g: 'm', me: 'f' },
    guf: { sit: 'kaas', who: 'yeled', g: 'm', me: 'm' },
    naar: { topic: 'masach', g: 'm', me: 'f' },
    misgur: { lbl: 'akshan', who: 'yeled', g: 'm', me: 'm', own: '' },
    mitlabet: { who: 'naar', gvul: 'part', int: 'shlita', g: 'f', me: 'm', want: 'que le téléphone sorte de la chambre la nuit', why: 'ton sommeil est important pour moi' }
  }[KLI];
  if (!DEF) return;
  var st = load(), cur = {};
  Object.keys(DEF).forEach(function (k) { cur[k] = st[k] != null ? st[k] : DEF[k]; });

  function form() {
    if (KLI === 'sheela') return '<div class="hr-grid two">' + sel('who', 'Avec qui a lieu la conversation ?', WHO_Q, cur.who) + sel('goal', 'Quel est le but des questions ?', GOAL, cur.goal) +
      sel('g', 'L’autre personne', GEN, cur.g) + sel('me', 'Moi', GEN, cur.me) + '</div>' + field('topic', 'De quoi parle-t-on ?', 'Un ou deux mots : « les devoirs », « la dispute avec ton frère », « le projet »', cur.topic);
    if (KLI === 'lo-rotze') return '<div class="hr-grid two">' + sel('sit', 'Sur quoi l’enfant dit-il « je ne veux pas » ?', SIT, cur.sit) + sel('age', 'Âge', AGE, cur.age) +
      sel('g', 'L’enfant', [['m', 'Garçon'], ['f', 'Fille']], cur.g) + sel('me', 'Moi', [['m', 'Père / enseignant'], ['f', 'Mère / enseignante']], cur.me) + '</div>' +
      '<div id="hs-actw"' + (cur.sit === 'other' ? '' : ' hidden') + '>' + field('act', 'Qu’est-ce qu’il ne veut pas faire ?', 'À l’infinitif, sans « se » : « manger des légumes », « rendre visite à mamie »', cur.act) + '</div>';
    if (KLI === 'regesh') return '<div class="hr-grid two">' + sel('trig', 'Qu’est-ce qui me déclenche le plus ?', TRIG, cur.trig) + sel('sign', 'Comment mon corps m’avertit-il que ça commence ?', SIGN, cur.sign) +
      sel('pause', 'Que fait-on pendant la minute d’arrêt ?', PAUSE, cur.pause) + sel('me', 'Moi', GEN, cur.me) + sel('g', 'Mon fils, ma fille ou mon conjoint', GEN, cur.g) + '</div>';
    if (KLI === 'guf') return '<div class="hr-grid two">' + sel('sit', 'Que se passe-t-il en ce moment ?', SITG, cur.sit) + sel('who', 'Avec qui ?', WHO_G, cur.who) +
      sel('g', 'L’autre personne', GEN, cur.g) + sel('me', 'Moi', GEN, cur.me) + '</div>';
    if (KLI === 'naar') return '<div class="hr-grid two">' + sel('topic', 'De quoi veut-on parler ?', TOPN, cur.topic) + sel('g', 'L’adolescent', [['m', 'Garçon'], ['f', 'Fille']], cur.g) + sel('me', 'Moi', [['m', 'Père'], ['f', 'Mère']], cur.me) + '</div>';
    if (KLI === 'misgur') return '<div class="hr-grid two">' + sel('lbl', 'Quelle étiquette me vient à l’esprit ?', LBL.concat([['other', 'Autre chose (à écrire en dessous)']]), cur.lbl) + sel('who', 'À propos de qui ?', [['yeled', 'L’enfant ou l’élève'], ['zug', 'Le conjoint ou la conjointe']], cur.who) +
      sel('g', 'L’autre personne', GEN, cur.g) + sel('me', 'Moi', GEN, cur.me) + '</div>' + '<div id="hs-ownw"' + (cur.lbl === 'other' ? '' : ' hidden') + '>' + field('own', 'Quelle est l’étiquette ?', 'Un ou deux mots : « jaloux », « râleur »', cur.own) + '</div>';
    if (KLI === 'mitlabet') return '<div class="hr-grid two">' + sel('who', 'Avec qui est la négociation ?', WHO_M, cur.who) + sel('gvul', 'Dans quelle mesure est-ce ouvert ?', GVUL, cur.gvul) +
      sel('int', 'Qu’est-ce qui, selon moi, compte le plus pour l’autre ?', INT, cur.int) + sel('g', 'L’autre personne', GEN, cur.g) + sel('me', 'Moi', GEN, cur.me) + '</div>' +
      field('want', 'Qu’est-ce que je veux ?', 'Sous la forme « que… » : « que le téléphone sorte de la chambre la nuit », « que je travaille un jour à la maison »', cur.want) + field('why', 'Pourquoi est-ce important pour moi ?', 'La vraie raison, en une phrase', cur.why);
    return '<div class="hr-grid two">' + sel('who', 'À qui sont adressées les excuses ?', WHO_T, cur.who) + sel('what', 'Que s’est-il passé ?', WHAT, cur.what) +
      sel('g', 'L’autre personne', GEN, cur.g) + sel('me', 'Moi', GEN, cur.me) + '</div>' +
      '<div id="hs-otherw"' + (cur.what === 'other' ? '' : ' hidden') + '>' + field('other', 'Qu’ai-je fait ? (à la première personne)', 'Par exemple : « J’ai oublié ton spectacle », « J’ai ri de toi devant tes amis »', cur.other) + '</div>';
  }
  root.innerHTML = '<div class="hs-yesod"><span lang="he" dir="rtl">"כשם שמצוה על אדם לומר דבר הנשמע, כך מצוה על אדם שלא לומר דבר שאינו נשמע"</span> « De même qu’il est un devoir de dire ce qui sera entendu, il est un devoir de ne pas dire ce qui ne sera pas entendu. » <cite>Yevamot 65b</cite></div>' +
    form() + '<div class="hr-out" id="hs-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print"><button type="button" class="btn" data-act="copy">Copier</button><a class="btn btn-line" id="hs-wa" href="#" target="_blank" rel="noopener">Me l’envoyer sur WhatsApp</a><button type="button" class="btn btn-line" data-act="print">Imprimer</button><button type="button" class="btn btn-line" data-act="reset">Recommencer</button></div><p class="hr-msg" id="hs-msg" role="status"></p>';
  var out = document.getElementById('hs-out'), msg = document.getElementById('hs-msg'), text = '';

  function render() {
    var h = '', t = '';
    if (KLI === 'lo-rotze') {
      var r = loRotze(cur);
      h = '<h3>' + esc(r.title) + '</h3><p class="hs-lead">On vérifie un besoin à la fois. La petite question aide à découvrir lequel est le bon en ce moment.</p>' + r.needs.map(function (x, i) {
        return '<details class="hs-need"' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.n) + '</summary><p class="sg"><b>Comment le repérer :</b> ' + esc(x.sign) + '</p><p><b>On demande :</b></p><q>' + esc(x.ask) + '</q><p><b>On dit :</b></p><q>' + esc(x.say) + '</q></details>';
      }).join('');
      t = r.title + '\n\n' + r.needs.map(function (x) { return '• ' + x.n + '\nOn demande : "' + x.ask + '"\nOn dit : "' + x.say + '"'; }).join('\n\n');
    } else {
      var b = ({ sheela: sheela, tikun: tikun, regesh: regesh, guf: guf, naar: naar, misgur: misgur, mitlabet: mitlabet })[KLI](cur);
      h = '<h3>' + esc(b.title) + '</h3>' + b.steps.map(function (x, i) {
        return '<div class="hr-step"><span class="n">' + (i + 1) + '</span>' + (x.t ? '<b>' + esc(x.t) + '</b>' : '') + '<q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + '</span></div>';
      }).join('') + '<div class="hs-no"><b>Ce qu’il ne faut pas dire :</b><ul>' + b.no.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      t = b.title + '\n\n' + b.steps.map(function (x, i) { return (i + 1) + '. ' + (x.t ? x.t + '\n' : '') + '"' + x.q + '"'; }).join('\n\n') + '\n\nCe qu’il ne faut pas dire : ' + b.no.join(' / ');
    }
    text = t + '\n\nCréé gratuitement sur hakelim.com/kelim/horut/fr/';
    out.innerHTML = h;
    document.getElementById('hs-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }
  function persist() { save(cur); }
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  var touched = false;
  function onEdit(e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; persist();
    var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = cur.sit !== 'other';
    var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = cur.what !== 'other';
    var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = cur.lbl !== 'other';
    render(); if (!touched) { touched = true; used('edit'); }
  }
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) { if (e.target.id === 'hs-wa') used('wa'); return; }
    var act = a.getAttribute('data-act');
    if (act === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { flash('Copié ✓'); }, function () { flash('Copie impossible'); });
      else flash('Vous pouvez sélectionner le texte et le copier');
      used('copy');
    } else if (act === 'print') { used('print'); window.print(); }
    else if (act === 'reset') {
      cur = JSON.parse(JSON.stringify(DEF)); persist();
      Object.keys(cur).forEach(function (k) { var el = document.getElementById('hs-' + k); if (el) el.value = cur[k]; });
      var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = true;
      var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = true;
      var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = true;
      render(); flash('Retour à l’exemple');
    }
  });
  render();
})();
