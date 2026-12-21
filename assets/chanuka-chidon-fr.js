// חידון חנוכה למשפחה: שלוש רמות, 10 שאלות בכל סיבוב, הסבר קצר אחרי כל תשובה, ושני צוותים לשולחן.
// השאלות: גמרא שבת כא ע"ב, "על הניסים", נוסח ההדלקה (עדות המזרח) ומנהגי מרוקו מדף החנוכה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cd-app')) return;
  // [שאלה, תשובה נכונה, [3 תשובות לא נכונות], הסבר]
  var Q = {
    ktanim: [
      ['Combien de jours fête-t-on Hanouka ?', '8 jours', ['7 jours', '3 jours', '10 jours'], 'Huit jours, comme les huit jours pendant lesquels l’huile a brûlé.'],
      ['Combien de bougies allume-t-on le premier soir, sans le chamach ?', 'Une bougie', ['Deux bougies', 'Huit bougies', 'Quatre bougies'], 'Une bougie le premier soir, puis on en ajoute une chaque soir.'],
      ['Comment appelle-t-on la bougie qui sert à allumer les autres ?', 'Le chamach', ['Le roi', 'Le gardien', 'Le Maccabée'], 'Le chamach « sert » les autres bougies : c’est pourquoi il est à part ou plus haut.'],
      ['Qu’ont trouvé les Hasmonéens dans le Temple ?', 'Une fiole d’huile pure', ['Un Séfer Torah', 'Une épée en or', 'Huit toupies'], 'Les Grecs avaient rendu impures toutes les huiles : on n’a trouvé qu’une fiole portant le sceau du Cohen Gadol.'],
      ['Pour combien de jours l’huile de la fiole suffisait-elle ?', 'Pour un jour', ['Pour huit jours', 'Pour une semaine', 'Pour un mois'], 'Il n’y avait d’huile que pour un jour, et par miracle elle a brûlé huit jours.'],
      ['Qu’est-il écrit sur la toupie en terre d’Israël ?', 'נ ג ה פ', ['נ ג ה ש', 'א ב ג ד', 'ש ל ו ם'], '« Un grand miracle a eu lieu ici » (nes gadol haya po). Hors d’Israël, on écrit la lettre chin (ש) : « un grand miracle a eu lieu là-bas ».'],
      ['Quel aliment frit dans l’huile mange-t-on à Hanouka ?', 'Beignets et latkes', ['Des matsot', 'Des oreilles d’Haman', 'Pomme au miel'], 'Les aliments à l’huile rappellent le miracle de la fiole.'],
      ['Quel héros a mené les Hasmonéens au combat ?', 'Juda Maccabée', ['Le roi David', 'Moïse notre maître', 'Samson'], 'Juda, fils de Matityahou, a mené la guerre contre l’armée grecque.'],
      ['Combien de bougies allume-t-on le huitième soir, sans le chamach ?', 'Huit bougies', ['Une bougie', 'Sept bougies', 'Neuf bougies'], 'Le dernier soir, les huit bougies brûlent, avec le chamach en plus.'],
      ['Qu’est-ce que les Grecs ont rendu impur dans le Temple ?', 'Les huiles', ['Le pain', 'L’eau', 'Les fruits'], 'En entrant dans le Sanctuaire, les Grecs ont rendu impures toutes les huiles.'],
      ['A-t-on le droit de lire à la lumière des bougies de Hanouka ?', 'Non, on ne fait que les regarder', ['Oui, elles sont là pour ça', 'Seulement le huitième jour', 'Seulement les enfants'], '« Nous n’avons pas le droit de nous en servir, mais seulement de les regarder » – dit le texte « Hanerot hallalou ».'],
      ['À quel sujet chante-t-on « Maoz Tsour » ?', 'Les délivrances que l’Éternel a accordées au peuple d’Israël', ['Le Chabbat', 'Pourim uniquement', 'Les beignets'], 'Chaque strophe de Maoz Tsour évoque une délivrance : l’Égypte, Babylone, Pourim et Hanouka.']
    ],
    gdolim: [
      ['À quelle date commence Hanouka ?', 'Le 25 Kislev', ['Le 15 Chevat', 'Le 1er Tévet', 'Le 14 Adar'], 'La première bougie s’allume le soir, et le 25 Kislev est le premier jour de la fête.'],
      ['Qui était le père de la famille des Hasmonéens ?', 'Matityahou, fils de Yo’hanan le Cohen Gadol', ['Aaron le Cohen', 'Ezra le scribe', 'Le prophète Samuel'], 'C’est ainsi qu’il est cité dans la prière « Al Hanissim ».'],
      ['Quel ajout récite-t-on à Hanouka dans la prière et le Birkat Hamazon ?', 'Al Hanissim', ['Yaalé Véyavo', 'Anénou', 'Machiv Haroua’h'], 'Dans « Al Hanissim », on remercie pour le miracle et la délivrance du temps des Hasmonéens.'],
      ['Quel royaume s’est dressé contre le peuple d’Israël à l’époque de Hanouka ?', 'Le royaume grec', ['Le royaume perse', 'Le royaume de Babylone', 'Le royaume d’Égypte'], 'C’est ainsi qu’il est cité dans la prière « Al Hanissim ».'],
      ['Qu’ont essayé de faire les Grecs au peuple d’Israël ?', 'Leur faire oublier la Torah et les mitsvot', ['Les exiler à Babylone', 'En faire des esclaves en Égypte', 'Leur prélever un impôt'], 'D’après « Al Hanissim » : leur faire oublier la Torah et les détourner des mitsvot. La guerre portait sur l’esprit.'],
      ['Quelle bénédiction ajoute-t-on seulement le premier soir ?', 'Chéhé’héyanou', ['Boré peri haguéfen', 'Hamotsi', 'Hagomel'], 'Le premier soir on récite trois bénédictions, les autres soirs deux.'],
      ['Combien de bougies allume-t-on sur toute la fête, sans les chamach ?', '36', ['8', '44', '64'], '1+2+3+4+5+6+7+8 = 36. Avec les chamach : 44.'],
      ['Quel psaume récite-t-on après l’allumage selon le rite séfarade ?', 'Mizmor chir ‘hanoukat habayit', ['Chir Hamaalot', 'Achré', 'Hachem Roï'], 'Le Psaume 30. Son titre convient à l’inauguration du Temple.'],
      ['Quelle héroïne est liée aux récits de Hanouka ?', 'Judith', ['Esther', 'Déborah', 'Ruth'], 'Judith a sauvé sa ville de l’armée ennemie.'],
      ['Quel mois commence au milieu de Hanouka ?', 'Tévet', ['Chevat', 'Adar', '‘Hechvan'], 'Roch Hodech Tévet tombe pendant la fête, et on y ajoute la prière de Moussaf de Roch Hodech.'],
      ['De quel endroit les Hasmonéens sont-ils partis en guerre ?', 'Modiin', ['Jérusalem', 'Hébron', 'Safed'], 'Matityahou et ses fils habitaient à Modiin, et c’est là qu’a commencé la révolte.'],
      ['Que signifie le mot « Hanouka » ?', 'La nouvelle inauguration de l’autel et du Temple', ['Le repos', 'La lumière', 'L’huile'], 'Après la victoire, on a purifié le Temple et inauguré de nouveau l’autel.']
    ],
    mevugarim: [
      ['Dans quel traité de la Guemara figure le récit du miracle de la fiole ?', 'Chabbat', ['Berakhot', 'Méguila', 'Pessahim'], 'Traité Chabbat, page 21b : « מאי חנוכה? » (Qu’est-ce que Hanouka ?)'],
      ['Selon l’école de Hillel, comment allume-t-on ?', 'On ajoute une bougie chaque soir', ['On commence à huit et on diminue', 'Une bougie chaque soir', 'Huit bougies chaque soir'], 'L’école de Hillel : « on ajoute progressivement ». C’est l’usage.'],
      ['Et selon l’école de Chammaï ?', 'On commence à huit et on diminue', ['On ajoute une bougie chaque soir', 'Une bougie chaque soir', 'Seulement deux bougies'], 'L’école de Chammaï : « le premier jour on allume huit, puis on diminue ».'],
      ['Quel est l’essentiel de la mitsva d’après la Guemara ?', 'Une bougie par foyer chaque soir', ['Huit bougies par personne', 'Une bougie à la synagogue seulement', 'Une bougie le premier soir seulement'], '« La mitsva de Hanouka : une bougie par homme et sa maison ». Le reste est un embellissement (hidour).'],
      ['Combien de jours récite-t-on le Hallel complet à Hanouka ?', 'Les huit jours', ['Le premier jour seulement', 'Seulement Chabbat', 'Aucun jour'], 'Les huit jours, on récite le Hallel en entier.'],
      ['Quel nom est signé en acrostiche dans les strophes de « Maoz Tsour » ?', 'Mordekhaï', ['Yehouda', 'Abraham', 'Matityahou'], 'Le repère dans le siddour : « מרדכי חזק » (Mordekhaï, sois fort) – מ, ר, ד, כ, י, puis ח, ז, ק.'],
      ['« Mizmor chir ‘hanoukat habayit » : quel chapitre des Psaumes ?', 'Psaume 30', ['Psaume 23', 'Psaume 91', 'Psaume 150'], 'Psaume 30, « ארוממך יי כי דליתני » (Je T’exalte, Éternel, car Tu m’as relevé).'],
      ['Que signifie « pirsoumé nissa » ?', 'Proclamer le miracle', ['Conserver l’huile', 'Prier en communauté', 'Manger des beignets'], 'Les bougies sont là pour raconter le miracle à tous ceux qui les voient.'],
      ['Selon la coutume marocaine, allume-t-on avant ou après Arvit ?', 'Après Arvit', ['Avant Arvit', 'Seulement le matin', 'Au milieu d’Arvit'], 'Au Maroc, on allumait toujours après Arvit, et l’on priait tôt, au coucher du soleil.'],
      ['Selon la coutume marocaine, que fait-on le neuvième jour ?', 'Un feu où l’on brûle les mèches et l’huile restantes', ['On jeûne', 'On allume une bougie de plus', 'On lit la Méguila'], 'Un grand feu, en public et dans la joie.'],
      ['Comment se salue-t-on à Hanouka selon la coutume marocaine ?', '« Hanouka bénie »', ['« Guemar ‘hatima tova »', '« Fête cachère et joyeuse »', '« Chana tova »'], 'C’est ainsi qu’on avait coutume de se saluer.'],
      ['Que répond-on, selon la coutume marocaine, après les bénédictions de l’allumage ?', 'Un « amen » long et chantant', ['On se tait', 'Seulement « Baroukh hou ouvaroukh chemo »', 'On applaudit'], 'C’est ainsi que répondent les Marocains depuis des générations.'],
      ['Selon la coutume marocaine, à quelle hauteur plaçait-on la hanoukia ?', 'Au-dessus de dix téfa’him, à l’intérieur de la maison', ['Uniquement par terre', 'Uniquement hors de la maison', 'Précisément sous trois téfa’him'], 'Comme on allumait à l’intérieur, on ne tenait pas à allumer sous les dix téfa’him.']
    ]
  };
  var LV = { ktanim: 'Jeunes enfants', gdolim: 'Grands enfants', mevugarim: 'Adultes' };
  var game = null;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function start(lv) {
    var teams = $('cd-teams').checked;
    game = { lv: lv, list: shuffle(Q[lv]).slice(0, 10), i: 0, score: [0, 0], teams: teams };
    if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'add' });
    ask();
  }
  function who() { return game.teams ? (game.i % 2 === 0 ? 'Équipe A' : 'Équipe B') : ''; }
  function ask() {
    var q = game.list[game.i], opts = shuffle([q[1]].concat(q[2]));
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + ' · Question' + (game.i + 1) + ' sur' + game.list.length + (game.teams ? ' · au tour de <b>' + who() + '</b>' : '') + '</p>' +
      '<h2 class="cd-q">' + esc(q[0]) + '</h2><div class="cd-opts">' +
      opts.map(function (o) { return '<button type="button" class="cd-o">' + esc(o) + '</button>'; }).join('') + '</div><div id="cd-fb"></div>';
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.onclick = function () { answer(b, q); }; });
  }
  function answer(btn, q) {
    var ok = btn.textContent === q[1];
    if (ok) game.score[game.teams ? game.i % 2 : 0]++;
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.disabled = true; if (b.textContent === q[1]) b.classList.add('ok'); });
    if (!ok) btn.classList.add('no');
    var last = game.i === game.list.length - 1;
    $('cd-fb').innerHTML = '<p class="cd-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Exact ! 🎉' : 'Pas cette fois.') + '</b> ' + esc(q[3]) + '</p>' +
      '<button type="button" class="btn btn-gold" id="cd-next">' + (last ? 'Voir le résultat' : 'Question suivante') + '</button>';
    $('cd-next').onclick = function () { game.i++; if (last) end(); else ask(); };
    $('cd-next').focus();
  }
  function end() {
    var s = game.score, txt, msg;
    if (game.teams) {
      txt = 'Équipe A :' + s[0] + ' · Équipe B :' + s[1];
      msg = s[0] === s[1] ? 'Égalité ! Tout le monde gagne 🕎' : (s[0] > s[1] ? 'L’équipe A a gagné ! 🕎' : 'L’équipe B a gagné ! 🕎');
    } else {
      txt = s[0] + ' sur' + game.list.length;
      msg = s[0] >= 9 ? 'Champions de Hanouka ! 🕎' : (s[0] >= 6 ? 'Très bien ! 🕎' : 'Chaque bougie ajoute de la lumière – on recommence ? 🕎');
    }
    var share = 'Nous avons fait un quiz de Hanouka (' + LV[game.lv] + '): ' + txt + '. Qui fera mieux ? 🕎\n' + location.origin + '/kodesh/chanuka/chidon/';
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + '</p><h2 class="cd-q">' + msg + '</h2><p class="cd-score">' + txt + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-gold" id="cd-again">Rejouer</button>' +
      '<button type="button" class="btn btn-line" id="cd-lv">Changer de niveau</button>' +
      '<a class="btn btn-line" id="cd-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '"><svg class="ic"><use href="#wa"/></svg> Défier une autre famille</a></div>';
    $('cd-again').onclick = function () { start(game.lv); };
    $('cd-lv').onclick = menu;
    $('cd-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'wa' }); };
  }
  function menu() {
    $('cd-app').innerHTML = '<h2 class="cd-q">Choisissez un niveau</h2><div class="cd-lvls">' +
      Object.keys(LV).map(function (k) { return '<button type="button" class="cd-lv" data-lv="' + k + '"><b>' + LV[k] + '</b><span>' + Q[k].length + ' questions, 10 par manche</span></button>'; }).join('') + '</div>';
    [].forEach.call(document.querySelectorAll('.cd-lv'), function (b) { b.onclick = function () { start(b.getAttribute('data-lv')); }; });
  }
  window.CHANUKA_CHIDON = Q;
  menu();
})();
