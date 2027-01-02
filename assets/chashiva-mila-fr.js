// מילה ביום – /kelim/chashiva/mila/
// מנחשים מילה בת חמש אותיות בשישה ניסיונות. זהב = האות במקום, טורקיז = האות במילה אבל במקום אחר.
// לכל מילה יש הגדרה קצרה: אפשר לבקש אותה כרמז, והיא מופיעה בסוף בכל מקרה.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_mila', G = 'mila';
  function $(id) { return document.getElementById(id); }
  if (!$('ml-grid')) return;

  var WORDS = [
    ['table', 'Un meuble sur lequel on mange'], ['cahier', 'On écrit dessus en classe'], ['Parapluie', 'Protège de la pluie'], ['Élève', 'Étudie à l\'école'],
    ['Hanouka', 'Fête des Lumières'], ['Famille', 'Parents, enfants, grands-parents'], ['Lapin', 'Un animal aux longues oreilles'], ['glace', 'Un dessert froid dans un pot'],
    ['Cookie', 'Une petite friandise croustillante cuite au four'], ['douche', 'On s\'y lave le matin ou le soir'], ['balcon', 'On y sort du salon pour prendre l\'air'], ['Escalier', 'On la monte, l\'une après l\'autre'],
    ['grenouille', 'Saute au bord de la piscine et coasse'], ['abeille', 'Produit du miel ; son nom hébreu est aussi celui d\'une prophétesse'], ['Boîte', 'On y range des objets et on referme le couvercle'], ['Enveloppe', 'On y met une lettre'],
    ['Sac à dos', 'Un sac que l\'on porte sur le dos en randonnée'], ['Appareil photo', 'On y prend des photos'], ['téléphone', 'On y passe des appels'], ['Clavier', 'On y tape sur l\'ordinateur'],
    ['Cadre', 'On y met une photo accrochée au mur'], ['tableau', 'On l\'accroche au mur'], ['Histoire', 'On la raconte au coucher'], ['Leçon', 'On y apprend en classe'],
    ['Chiffres', 'Poèmes, romans et contes'], ['Maths', 'Plus, moins, fois et divisé par'], ['Géométrie', 'Triangles, carrés et cercles'], ['source', 'Eau qui jaillit du sol'],
    ['coucher du soleil', 'Le soleil se couche le soir'], ['lever du soleil', 'Le soleil se lève le matin'], ['Repas', 'Petit-déjeuner, déjeuner ou dîner'], ['Festin', 'Un repas de fête, comme à Chabbat'],
    ['omelette', 'Un œuf frit à la poêle'], ['boulette de viande', 'Il est fait de viande hachée'], ['falafel', 'Boulettes de pois chiches dans une pita'], ['houmous', 'Une purée de pois chiches au tahini'],
    ['tahini', 'Une sauce à base de sésame'], ['bourekas', 'Une pâte feuilletée au fromage ou aux pommes de terre'], ['latkes', 'On le fait frire à Hanoucca'], ['lampe', 'On l\'allume quand il fait sombre'],
    ['Mèche', 'Elle brûle dans l\'huile'], ['Souccot', 'Une fête où l\'on s\'assied dehors'], ['Pourim', 'Une fête avec des déguisements et des mishloach manot (cadeaux de nourriture)'], ['Méguilla', 'On la lit à Pourim'],
    ['Office de prière', 'Cha\'harit, Min\'ha ou Arvit'], ['Siddour', 'On y prie'], ['Mézouza', 'Elle est fixée sur le montant de la porte'], ['Mariage', 'Houppa, mariée et marié'],
    ['Invitation', 'On la reçoit avant un événement'], ['Célébration', 'Une grande occasion joyeuse avec beaucoup de monde'], ['Danse', 'Se mouvoir au rythme de la musique'], ['Guitare', 'Un instrument de musique à six cordes'],
    ['Natation', 'On la pratique dans une piscine ou la mer'], ['Camion', 'Un grand véhicule qui transporte des marchandises'], ['Bateau', 'Navigue sur la mer, plus grand qu\'une barque'], ['Feu de signalisation', 'Rouge, jaune et vert'],
    ['Trottoir', 'On marche dessus à côté de la route'], ['Quartier', 'Quelques rues voisines dans une ville'], ['Dispensaire', 'On y va quand on ne se sent pas bien'], ['Médicament', 'On le prend pour aller mieux'],
    ['Vaccin', 'Une piqûre qui protège contre une maladie'], ['couverture', 'On s\'en couvre la nuit'], ['tiroir', 'Sort d\'un bureau ou d\'un placard'], ['Brosse', 'On s\'y brosse les dents'],
    ['machine', 'Travaille à notre place'], ['Linge', 'Vêtements à nettoyer'], ['balai', 'On nettoie le sol avec'], ['Centre commercial', 'De nombreux magasins sous un même toit'],
    ['Travail', 'On s\'y rend le matin et on y touche un salaire'], ['Réunion', 'On s\'y retrouve à l\'heure fixée'], ['Pensée', 'Traverse l\'esprit'], ['Idée', 'Surgit soudain dans la tête'],
    ['Espoir', 'Attendre et croire que les choses iront bien'], ['Foi', 'Confiance en ce que l\'on ne voit pas'], ['Sérénité', 'Calme et paix dans le cœur'], ['Amitié', 'Le lien entre de bons amis'],
    ['Baiser', 'On le donne sur la joue'], ['Câlin', 'Enlacer quelqu\'un dans ses bras'], ['Héroïsme', 'Grand courage dans un moment difficile'], ['Liberté', 'À Pessa\'h, on passe de l\'esclavage à celle-ci'],
    ['Pays', 'Il a un drapeau, un hymne et des frontières'], ['Gouvernement', 'Le Premier ministre et les ministres'], ['Soldate', 'Une femme qui sert dans l\'armée'], ['Enregistrer', 'On le monte la nuit pour que chacun dorme en paix'],
    ['Palais', 'Un roi y habite'], ['Princesse', 'La fille d\'un roi'], ['Dragon', 'Créature de conte de fées qui crache du feu'], ['Pirate', 'Un brigand des mers avec un bandeau sur l\'œil'],
    ['serrure', 'Ne s\'ouvre qu\'avec une clé'], ['oiseau', 'Vole et chante dans l\'arbre'], ['hibou', 'Un oiseau éveillé la nuit'], ['pieuvre', 'Un animal marin à huit bras'],
    ['méduse', 'Transparent, vit dans la mer et pique'], ['araignée', 'Tisse une toile'], ['Escargot', 'Rampe lentement avec sa maison sur le dos'], ['ver', 'Vit dans la terre et aussi dans les pommes'],
    ['Lys', 'Une fleur épineuse, et un prénom de fille'], ['chrysanthème', 'Une fleur jaune et blanche dans le champ'], ['anémone', 'Une fleur d\'hiver rouge en Israël'], ['narcisse', 'Une fleur d\'hiver blanche et parfumée'],
    ['grenade', 'Un fruit avec beaucoup de graines rouges'], ['raisin', 'Ils poussent en grappes sur la vigne'], ['pastèque', 'Un fruit vert à l\'extérieur et rouge à l\'intérieur'], ['levure', 'On l\'ajoute à la pâte pour la faire lever'],
    ['dessert', 'Arrive à la fin du repas, et c\'est sucré'], ['Sefarim', 'Il y en a beaucoup dans la bibliothèque'], ['Jardinage', 'Planter, arroser et entretenir'], ['Fête', 'Musique, amis et amusement'],
    ['Vols', 'On décolle avec pour partir à l\'étranger'], ['Matelas', 'On s\'allonge dessus dans le lit']
  ].filter(function (w) { return w[0].length === 5; });
  // 13.11.2026: עוד 110 מילים. נכנסות אחרי הרשימה הראשונה, כך שהמילה היומית של הימים הקודמים לא משתנה.
  var MORE = [
    ['citron', 'Un fruit jaune et acide'], ['pêche', 'Un fruit velouté avec un noyau'], ['Figues', 'Un fruit sucré, l\'une des Sept Espèces'], ['Dattes', 'Un fruit sucré qui pousse sur un palmier'],
    ['Olives', 'On en fait de l\'huile'], ['lentilles', 'Légumineuses utilisées pour faire une soupe'], ['escalope panée', 'Blanc de poulet pané et frit'], ['Grille-pain', 'Un appareil qui grille le pain'],
    ['fauteuil', 'Un fauteuil doux et confortable avec accoudoirs'], ['rideau', 'Un tissu que l\'on accroche à la fenêtre'], ['Ascenseur', 'On le prend pour se déplacer entre les étages'], ['hérisson', 'Un petit animal avec des piquants sur le dos'],
    ['Chouette effraie', 'Un oiseau de nuit, parent de la chouette'], ['cigogne', 'Un oiseau migrateur aux longues pattes et au long bec'], ['canard', 'Un oiseau aquatique qui fait coin-coin'], ['Chiot', 'Un petit chien mignon'],
    ['Caméléon', 'Un lézard qui change de couleur'], ['Sauterelle', 'Un insecte qui saute et stridule'], ['Iris', 'Une grande fleur violette'], ['séneçon', 'Une petite fleur jaune qui fleurit en hiver'],
    ['Champignon', 'Pousse dans la forêt après la pluie'], ['Cactus', 'Une plante épineuse du désert'], ['Amandier', 'Un arbre qui fleurit en blanc à Tou BiShvat'], ['Parasol de plage', 'Vous protège du soleil à la plage'],
    ['Chemise', 'On la porte sur le haut du corps'], ['Jupe', 'Un vêtement qui descend de la taille'], ['Bijoux', 'Une bague, un collier ou un bracelet'], ['Collier', 'Bijou porté autour du cou'],
    ['Cravate', 'On la noue sous le col'], ['Ceinture', 'Maintient le pantalon'], ['Moufles', 'Elles vous gardent les mains au chaud par temps froid'], ['Bulletin scolaire', 'On le reçoit à la fin de l\'année scolaire'],
    ['Pause', 'Récréation entre deux cours'], ['Imprimante', 'Imprime les pages de l\'ordinateur'], ['Directrice', 'Elle dirige l\'école'], ['médecin (femme)', 'Soigne les malades'],
    ['ingénieur', 'Conçoit des bâtiments et des ponts'], ['Policière', 'Fait respecter la loi'], ['Camion de pompiers', 'Un véhicule rouge qui éteint les incendies'], ['Trottinette', 'Une petite moto'],
    ['Taxi', 'On y monte et on paie le chauffeur'], ['Tunnel', 'Une route qui passe sous une montagne'], ['Parking', 'Un endroit où les voitures sont garées'], ['Kippour', 'La grande journée de jeûne'],
    ['Etrog', 'L\'une des Quatre Espèces'], ['Décoration', 'On l\'accroche dans la soukka'], ['Livraison', 'À Pourim, on envoie des ___ manot'], ['Kiddouch', 'Récité sur le vin le vendredi soir'],
    ['Havdala', 'Récitée après Chabbat, avec une bougie et des épices'], ['Épices', 'On les sent à la Havdala'], ['Yeshiva', 'Lieu où l\'on étudie la Torah'], ['Mitzva', 'À 13 ans : Bar ___'],
    ['Action de grâces', 'Un mot plus formel pour merci'], ['Humilité', 'Modestie, sans orgueil'], ['Unité', 'Quand tout le monde est ensemble, comme un seul'], ['Réussite', 'Quand on atteint ce que l\'on voulait'],
    ['Compétition', 'Lieu où l\'on se dispute la première place'], ['Larmes', 'Elles coulent des yeux quand on pleure'], ['Nostalgie', 'Le sentiment quand on manque quelqu\'un'], ['Surprise', 'Quelque chose de bien qu\'on n\'attendait pas'],
    ['Billet', 'On le montre à l\'entrée d\'un spectacle'], ['Spectacle', 'Un chanteur sur scène devant un public'], ['Violon', 'Instrument de musique joué avec un archet'], ['Batterie', 'On les frappe en rythme'],
    ['Piano', 'Instrument de musique aux touches noires et blanches'], ['Chorale', 'Groupe qui chante ensemble'], ['Pinceau', 'On peint avec à l\'aquarelle'], ['Feu de joie', 'Grand feu de joie à Lag BaOmer'],
    ['Trésor', 'Un trésor caché'], ['Monstre', 'Créature effrayante des contes'], ['Message', 'On l\'envoie par téléphone'], ['Pile', 'Alimente la télécommande'],
    ['Haut-parleur', 'Rend le son plus fort'], ['Robot', 'Machine qui travaille toute seule'], ['Kibboutz', 'Communauté coopérative'], ['Restaurant', 'Lieu où l\'on mange à l\'extérieur'],
    ['Épicerie', 'Petit commerce de quartier'], ['Petits-enfants', 'Les enfants de vos enfants'], ['Neveu', 'Fils d\'un frère ou d\'une sœur'], ['Bébé', 'Né il y a peu de temps'],
    ['Berceau', 'Petit lit pour bébé'], ['Couche', 'On la change pour un bébé'], ['Écriture', 'Ce que l\'on fait avec un stylo'], ['Lecture', 'Ce que l\'on fait avec un livre'],
    ['Compter', 'Un, deux, trois…'], ['Marche', 'Se déplacer à pied'], ['Sauter', 'Ce que l\'on fait avec une corde à sauter'], ['Grimper', 'Monter sur un mur ou une montagne'],
    ['Cuisiner', 'Préparer à manger sur la cuisinière'], ['Faire de la pâtisserie', 'Faire un gâteau au four'], ['Jouer de la musique', 'Ce que l\'on fait avec un instrument de musique'], ['Colorier', 'Ce que l\'on fait avec des pages à colorier'],
    ['Photographie', 'Ce que l\'on fait avec un appareil photo'], ['Sentier', 'Le chemin que l\'on suit lors d\'une randonnée'], ['vase', 'Un contenant pour les fleurs'], ['Légumes', 'Tomate, concombre et carotte'],
    ['Fruits', 'Pomme, banane et poire'], ['Salades', 'Servies à côté du repas'], ['Chapeau à bords larges', 'Un chapeau avec un large bord'], ['Royaume', 'Un pays qui a un roi'],
    ['Contes de fées', 'Histoires de princesses et de dragons'], ['Bâtons', 'Petites branches sèches'], ['Lanternes', 'Ils éclairent l\'obscurité'], ['Belvédères', 'Un point d\'observation'],
    ['Nageoire', 'Les poissons et les requins en ont une'], ['Mouettes', 'Oiseaux de mer blancs'], ['Coquillages', 'On les ramasse sur la plage'], ['Corail', 'Pousse sur un récif dans la mer'],
    ['Grottes', 'Cavités creusées dans la roche'], ['Forêts', 'Beaucoup d\'arbres ensemble']
  ].filter(function (w) { return w[0].length === 5; });
  // 22.11.2026: עוד 47 מילים, בסוף הרשימה כדי שהמילה היומית של הימים הקודמים לא תשתנה.
  var MORE2 = [
    ['Bananes', 'Un fruit jaune que l\'on épluche'],
    ['Poires', 'Un fruit juteux en forme de goutte'],
    ['Oignons', 'Ils font pleurer quand on les coupe'],
    ['Carottes', 'Un légume orange que les lapins adorent'],
    ['saucisse', 'On le mange dans un petit pain'],
    ['petits pois', 'Graines vertes dans une gousse'],
    ['Chewing-gum', 'On le mâche sans l\'avaler'],
    ['Cadeaux', 'Offerts pour les anniversaires'],
    ['Cloche', 'Sonne à l\'école'],
    ['Bateau', 'Navigue sur la mer'],
    ['Trains', 'Ils roulent sur des rails'],
    ['Arrêts', 'Endroit où l\'on attend le bus'],
    ['Journal', 'On y lit les nouvelles'],
    ['milon', 'Endroit où l\'on cherche la définition d\'un mot'],
    ['Tournevis', 'Visse et dévisse les vis'],
    ['Crayon', 'On écrit avec et on peut gommer'],
    ['Quiz', 'Questions et réponses pour un concours'],
    ['Dé', 'On le lance au backgammon'],
    ['Thermomètre', 'On prend la température avec'],
    ['Vague de chaleur', 'Une journée chaude et sèche'],
    ['Éclairs', 'Une lumière dans le ciel avant le tonnerre'],
    ['Tonnerre', 'Un bruit fort dans le ciel'],
    ['Pluies', 'Tombe des nuages'],
    ['Les nuages', 'Choses blanches dans le ciel'],
    ['Dune', 'Une colline de sable'],
    ['Ruisseaux', 'Eau qui coule entre les montagnes'],
    ['Lacs', 'Grandes étendues d\'eau à l\'intérieur des terres'],
    ['Vallées', 'Terrain bas entre les montagnes'],
    ['Rochers', 'Grosses pierres'],
    ['Ashdod', 'Ville portuaire du sud'],
    ['Netanya', 'Ville située sur la côte'],
    ['Holon', 'Ville proche de Tel Aviv'],
    ['Tibériade', 'Ville au bord du lac de Tibériade'],
    ['Lévitique', 'Le troisième livre de la Torah'],
    ['Dans le désert', 'Le quatrième livre de la Torah'],
    ['Deutéronome', 'Le cinquième livre de la Torah'],
    ['Abraham', 'Père de la nation'],
    ['Aaron', 'Frère de Moïse, le premier Cohen'],
    ['Samuel', 'Un prophète et juge'],
    ['Élie', 'Le prophète qui monte au ciel dans un tourbillon'],
    ['Samson', 'Un héros très fort'],
    ['Mordekhaï', 'Oncle d\'Esther']
  ];
  var FIN = { 'ך': 'Kaf', 'ם': 'Mem', 'ן': 'Noun', 'ף': 'Pé', 'ץ': 'Tsadi' }, TOFIN = { 'Kaf': 'ך', 'Mem': 'ם', 'Noun': 'ן', 'Pé': 'ף', 'Tsadi': 'ץ' };
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function show(ch, pos) { return pos === 4 && TOFIN[ch] ? TOFIN[ch] : ch; }
  var ORDER = CH.shuffle(WORDS, CH.rng('mila-order-v1')).concat(CH.shuffle(MORE, CH.rng('mila-order-v2'))).concat(CH.shuffle(MORE2, CH.rng('mila-order-v3')));
  function todayIdx() { var i = (CH.dayNum() - 1) % ORDER.length; return i < 0 ? i + ORDER.length : i; }

  // ---------- מצב ----------
  var data = CH.load(G); data.dist = data.dist || [0, 0, 0, 0, 0, 0, 0];
  var W = null, guesses = [], cur = '', won = false, lost = false, mode = 'daily', hint = false, keys = {};
  function say(t) { $('ml-msg').textContent = t || ''; }
  function persist() {
    var s = CH.load(G); s.dist = data.dist;
    s.cur = { key: W.key, g: guesses, h: hint, done: won || lost };
    data.cur = s.cur; CH.save(G, s);
  }
  function start(m, vi) {
    if (m !== 'vs') CH.vsReset();
    mode = m; guesses = []; cur = ''; won = false; lost = false; hint = false; keys = {}; $('ml-win').innerHTML = ''; say('');
    var key, w, i;
    if (m === 'daily') { i = todayIdx(); key = 'mila-daily-' + CH.today(); }
    else if (m === 'vs') { i = vi; key = 'mila-vs-' + vi + '-' + Date.now(); }
    else { i = Math.floor(Math.random() * ORDER.length); key = 'mila-practice-' + Date.now(); }
    w = ORDER[i];
    W = { word: norm(w[0]), raw: w[0], clue: w[1], key: key, i: i };
    var sv = data.cur;
    if (m === 'daily' && sv && sv.key === key) { guesses = sv.g || []; hint = !!sv.h; guesses.forEach(function (g) { score(g).forEach(function (s, k) { mark(g[k], s); }); }); won = guesses.indexOf(W.word) > -1; lost = !won && guesses.length >= 6; }
    $('ml-label').textContent = m === 'daily' ? 'Mot du jour · n°' + CH.dayNum() : m === 'vs' ? 'Défi du créateur' : 'Illimité · Mot aléatoire';
    $('ml-clue').hidden = !hint; $('ml-clue').textContent = '💡 ' + W.clue;
    draw();
    if (won || lost) { say(won ? 'Vous avez trouvé le mot du jour ✓ Un nouveau mot vous attend demain.' : 'Le mot du jour était : ' + W.raw + '. Un nouveau mot vous attend demain.'); $('ml-clue').hidden = false; }
    persist();
  }

  // ---------- ניקוד: זהב = במקום, טורקיז = במילה, כהה = לא במילה ----------
  function score(g) {
    var res = [0, 0, 0, 0, 0], left = {};
    for (var i = 0; i < 5; i++) { if (g[i] === W.word[i]) res[i] = 2; else left[W.word[i]] = (left[W.word[i]] || 0) + 1; }
    for (var j = 0; j < 5; j++) if (res[j] !== 2 && left[g[j]]) { res[j] = 1; left[g[j]]--; }
    return res;
  }
  function mark(ch, s) { if ((keys[ch] || -1) < s) keys[ch] = s; }

  // ---------- ציור ----------
  var CLS = ['no', 'in', 'ok'];
  function draw() {
    var h = '';
    for (var r = 0; r < 6; r++) {
      var g = guesses[r], sc = g ? score(g) : null, row = g || (r === guesses.length ? cur : '');
      h += '<div class="ml-row' + (r === guesses.length && !won && !lost ? ' now' : '') + '">';
      for (var c = 0; c < 5; c++) h += '<span class="' + (sc ? CLS[sc[c]] : row[c] ? 'typed' : '') + '">' + (row[c] ? show(row[c], c) : '') + '</span>';
      h += '</div>';
    }
    $('ml-grid').innerHTML = h;
    $('ml-kb').querySelectorAll('[data-l]').forEach(function (b) {
      var l = norm(b.getAttribute('data-l')); if (l.length !== 1) return;
      b.className = keys[l] === 2 ? 'ok' : keys[l] === 1 ? 'in' : keys[l] === 0 ? 'no' : '';
    });
    $('ml-hint').disabled = hint || won || lost;
  }

  // ---------- קלט ----------
  var startedUse = false;
  function type(ch) { if (won || lost || cur.length >= 5) return; cur += norm(ch); draw(); }
  function back() { if (won || lost) return; cur = cur.slice(0, -1); draw(); }
  function enter() {
    if (won || lost) return;
    if (cur.length < 5) { say('Cinq lettres requises'); shake(); return; }
    if (!startedUse) { startedUse = true; CH.used(TOOL, 'start', { mode: mode }); }
    var g = cur; guesses.push(g); cur = '';
    score(g).forEach(function (s, k) { mark(g[k], s); });
    won = g === W.word; lost = !won && guesses.length >= 6;
    draw(); persist(); say('');
    if (won || lost) finish();
  }
  function shake() { var r = $('ml-grid').querySelector('.now'); if (!r) return; r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); }
  $('ml-kb').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-l');
    if (k === 'del') back(); else if (k === 'enter') enter(); else type(k);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (/^[א-ת]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
    else if (e.key === 'Enter') { enter(); e.preventDefault(); }
  });
  $('ml-hint').onclick = function () { if (hint || won || lost) return; hint = true; $('ml-clue').hidden = false; draw(); persist(); CH.used(TOOL, 'hint', { mode: mode }); };

  // ---------- סיום ----------
  function finish() {
    $('ml-clue').hidden = false;
    var daily = mode === 'daily', st = CH.stats(G);
    if (won) { st = CH.record(G, daily, 1, hint ? 1 : 0); if (daily) data.dist[guesses.length - 1]++; }
    else if (daily) data.dist[6]++;
    persist();
    CH.used(TOOL, won ? 'solve' : 'fail', { mode: mode, tries: guesses.length, hint: hint ? 1 : 0 });
    var dots = guesses.map(function (g) { return score(g).map(function (s) { return ['⚫', '🔵', '🟡'][s]; }).join(''); }).join('\n');
    var share = '🔤 Wordle hébreu' + (daily ? ' #' + CH.dayNum() : mode === 'vs' ? ' · Défi du créateur' : ' · Illimité') + '\n' + (won ? 'Je l\'ai trouvé en ' + guesses.length + ' sur 6' : 'Je ne l\'ai pas trouvé cette fois') + (hint ? ' (avec un indice)' : '') + '\n' + dots + (daily && won && st.streak ? '\n🔥 Série ' + CH.days(st.streak) : '') + '\nEt vous ? 😉';
    var max = Math.max.apply(0, data.dist) || 1;
    var bars = '<div class="ml-dist"><b>Vos essais pour le mot du jour</b>' + data.dist.map(function (n, i) {
      return '<div><span>' + (i < 6 ? i + 1 : '✕') + '</span><i style="width:' + Math.max(6, Math.round(n / max * 100)) + '%"' + (won && daily && i === guesses.length - 1 ? ' class="me"' : '') + '>' + n + '</i></div>';
    }).join('') + '</div>';
    var next = [{ label: daily ? 'Un autre mot, illimité →' : 'Un autre mot →', fn: function () { tab('practice'); } }];
    CH.win({ tool: TOOL, el: $('ml-win'), daily: daily && won, stats: st,
      title: won ? (guesses.length <= 2 ? 'Incroyable ! 🎉' : guesses.length <= 4 ? 'Très bien ! 🎉' : 'Bravo, vous l\'avez trouvé ! 🎉') : 'Presque ! Le mot était ' + W.raw,
      line: '<span>Le mot : <b>' + W.raw + '</b></span><span>' + W.clue + '</span>',
      extra: daily ? bars : '', share: share, next: next,
      vs: { g: 'mila', i: W.i }, vsMine: { t: won ? guesses.length : 7, h: hint ? 1 : 0, q: 'tries' }, vsWhat: 'Même mot',
      vsMsg: won ? '⚔️ Défi du mot du jour : j\'ai trouvé ce mot en ' + guesses.length + ' essais' + (hint ? ' (avec un indice)' : '') + '. Pouvez-vous faire mieux ?' : '⚔️ Défi du mot du jour : ce mot m\'a battu. Saurez-vous le trouver ?' });
  }

  // ---------- לשוניות ----------
  function tab(m) {
    CH.vsReset();
    document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    start(m);
  }
  document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });
  var V = CH.vsIn && CH.vsIn.g === 'mila' && ORDER[CH.vsIn.i] ? CH.vsIn : null;
  if (V && V.i === todayIdx()) { tab('daily'); CH.vsStart(TOOL, 'Ce mot'); }
  else if (V) { document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V.i); CH.vsStart(TOOL, 'Ce mot'); }
  else tab('daily');

  // התראה יומית "המילה של היום מחכה" - רק באפליקציית אנדרואיד (window.HakelimApp)
  (function () {
    var box = $('ml-rem'), A = window.HakelimApp; if (!box || !A || !A.setReminder) return;
    var on = $('ml-rem-on'), tm = $('ml-rem-time'), K = 'kelim_mila_rem', s = { on: false, h: 20, m: 0 };
    try { s = JSON.parse(localStorage.getItem(K)) || s; } catch (e) {}
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    box.hidden = false; on.checked = !!s.on; tm.value = pad(s.h) + ':' + pad(s.m);
    function apply() {
      var p = (tm.value || '20:00').split(':'); s = { on: on.checked, h: +p[0] || 0, m: +p[1] || 0 };
      try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
      try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
      CH.used(TOOL, s.on ? 'reminder_on' : 'reminder_off', {});
    }
    on.addEventListener('change', apply); tm.addEventListener('change', apply);
    try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
  })();
})();
