/* מאגר שאלות למחולל החידונים (limudim/kahoot). שורה = נושא|רמה|שאלה|תשובה נכונה|שגויה|שגויה|שגויה
   רמה: 1 קל, 2 בינוני, 3 מאתגר. שאלה עד 95 תווים, תשובה עד 60 (מגבלות Kahoot). */
window.KAHOOT_TOPICS = [
  { g: 'Fêtes et dates', items: [
    ['rh', 'Roch Hachana', '🍎'], ['yk', 'Yom Kippour', '🕊'], ['sukkot', 'Souccot et Simhat Torah', '🌿'],
    ['chanuka', 'Hanoucca', '🕎'], ['tubishvat', 'Tou Bichvat', '🌳'], ['purim', 'Pourim', '🎭'],
    ['pesach', 'Pessah', '🍷'], ['omer', 'Le compte du Omer et Lag BaOmer', '🔥'], ['shavuot', 'Chavouot', '⛰'],
    ['tzomot', 'Ticha BeAv et les jeûnes', '🕯'], ['shabbat', 'Chabbat', '🕯']
  ] },
  { g: 'La Terre d’Israël', items: [
    ['eretz', 'La Terre d’Israël', '🗺'], ['yerushalayim', 'Jérusalem', '🏛'], ['atzmaut', 'Jour de l’Indépendance et sionisme', '✡']
  ] },
  { g: 'Torah et Tanakh', items: [
    ['bereshit', 'Le livre de la Genèse', '📜'], ['shemot', 'Moïse et la sortie d’Égypte', '🌊'], ['navi', 'Prophètes et rois', '👑']
  ] },
  { g: 'Mitsvot', items: [
    ['brachot', 'Bénédictions et mitsvot', '🙏']
  ] }
];

window.KAHOOT_BANK = `
rh|1|Pendant quel mois hébraïque tombe Roch Hachana ?|Tichri|Nissan|Eloul|Hechvan
rh|1|Combien de jours dure Roch Hachana en Terre d'Israël ?|Deux jours|Un jour|Trois jours|Sept jours
rh|1|Que mange-t-on à Roch Hachana pour avoir une année douce ?|Une pomme dans du miel|De la matsa|Des latkès|Des oreilles d'Haman
rh|1|Dans quel instrument souffle-t-on à Roch Hachana ?|Le chofar|La trompette|La flûte|Le tambour
rh|1|En quel mois sonne-t-on le chofar chaque matin avant Roch Hachana ?|Eloul|Adar|Tévet|Sivan
rh|2|Comment s'appelle la coutume d'aller près d'un point d'eau à Roch Hachana ?|Tachlikh|Kapparot|Hakafot|La destruction du hamets
rh|2|Quels sont les trois sons du chofar ?|Tékia, Chevarim, Teroua|Tékia, sonnerie, écho|Voix, éclair, tonnerre|Chant, mélodie, musique
rh|2|Que sont les « simanim » (signes) du soir de Roch Hachana ?|Des aliments mangés en bon présage|Des pancartes à la synagogue|Des prières spéciales|Des cadeaux aux enfants
rh|2|Que sont les « dix jours de repentir » ?|Les jours de Roch Hachana à Yom Kippour|Dix jours avant Pessah|Dix jours après Souccot|Dix jours du mois d'Eloul
rh|3|Quel récit lit-on dans la Torah le second jour de Roch Hachana ?|La ligature d'Isaac|La création du monde|L'ouverture de la mer|Le don de la Torah
rh|3|Selon la tradition, qu'est-ce qui fut créé à Roch Hachana ?|Le premier homme|La lumière|La mer|Les étoiles
rh|3|De qui lit-on la prière dans la haftara de Roch Hachana ?|Hanna|Sarah|Rachel|Ruth
yk|1|À quelle date tombe Yom Kippour ?|10 Tichri|1er Tichri|15 Tichri|10 Tévet
yk|1|Combien de temps dure le jeûne de Yom Kippour ?|Environ 25 heures|12 heures|48 heures|6 heures
yk|1|Que signifie le mot « Kippour » ?|Expiation, pardon des fautes|Le ménage de la maison|Une grande joie|Un jeûne public
yk|1|Par quoi se termine Yom Kippour à la synagogue ?|La sonnerie du chofar|L'allumage des bougies|La lecture de la Méguila|L'agitation du loulav
yk|2|Comment s'appelle la dernière prière de Yom Kippour ?|Néïla|Moussaf|Kol Nidré|Havdala
yk|2|Quel livre du Tanakh lit-on à Minha de Yom Kippour ?|Jonas|Ruth|Esther|Les Lamentations
yk|2|Quelle couleur a-t-on coutume de porter à Yom Kippour ?|Le blanc|Le noir|Le bleu|Le rouge
yk|2|Quelle chaussure est-il interdit de porter à Yom Kippour ?|Une chaussure en cuir|Une chaussure en toile|Une chaussure en caoutchouc|Une chaussure en plastique
yk|2|Que faire avant Yom Kippour si nous avons blessé un ami ?|Lui demander pardon|Faire un don à la synagogue|Jeûner un jour de plus|Prier suffit
yk|3|Qui entrait dans le Saint des Saints à Yom Kippour au temps du Temple ?|Le Grand Prêtre|Le roi|Le prophète|Tous les Lévites
yk|3|Que dit-on à voix haute après le « Chema Israël » seulement à Yom Kippour ?|ברוך שם כבוד מלכותו לעולם ועד|אין כאלוקינו|אדון עולם|ה' מלך ה' מלך
sukkot|1|Combien d'espèces prend-on à Souccot ?|Quatre|Trois|Sept|Deux
sukkot|1|Combien de jours réside-t-on dans la soucca ?|Sept|Huit|Trois|Dix
sukkot|1|Que célèbre-t-on à Simhat Torah ?|La fin de la Torah et sa reprise|Le don de la Torah|L'écriture d'un rouleau de Torah|L'inauguration du Temple
sukkot|1|Lequel n'est pas l'une des quatre espèces ?|La figue|L'etrog|La myrte|Le saule
sukkot|2|Quelle espèce a à la fois du goût et une odeur ?|L'etrog|Le saule|La myrte|Le loulav
sukkot|2|De quoi doit être fait le toit de la soucca (skhakh) ?|De végétaux poussés de la terre|Une bâche en plastique|De la tôle|Un tissu coloré
sukkot|2|Comment s'appellent les invités qu'on convie chaque jour dans la soucca ?|Ouchpizin|Chérubins|Gardiens|Messagers
sukkot|2|Combien de hakafot (tours) fait-on à Simhat Torah ?|Sept|Quatre|Dix|Trois
sukkot|2|À quelle date commence Souccot ?|15 Tichri|15 Nissan|10 Tichri|25 Kislev
sukkot|2|En souvenir de quoi réside-t-on dans la soucca ?|Des cabanes où nous étions au désert|La destruction du Temple|Le miracle de la fiole d'huile|La manne tombée au désert
sukkot|3|Que fait-on des branches de saule à Hochana Rabba ?|On les frappe sur le sol|On les brûle|On les suspend dans la soucca|On les garde pour Pessah
sukkot|3|Quelle Méguila a-t-on coutume de lire à Souccot ?|L'Ecclésiaste|Ruth|Le Cantique des Cantiques|Esther
sukkot|3|Quel autre nom la Torah donne-t-elle à Souccot ?|La fête de la Récolte|La fête de la Moisson|La fête du Printemps|La fête des Prémices
chanuka|1|Combien de jours dure Hanoucca ?|Huit|Sept|Dix|Trois
chanuka|1|À quelle date commence Hanoucca ?|25 Kislev|14 Adar|15 Chevat|1er Tévet
chanuka|1|Comment s'appelle la bougie qui sert à allumer les autres ?|Chamach|Serviteur|Luminaire|Chef
chanuka|1|Quel aliment frit dans l'huile mange-t-on à Hanoucca ?|Des soufganiyot (beignets)|Des oreilles d'Haman|De la matsa|Du karpas
chanuka|1|Quelles lettres figurent sur une toupie en Terre d'Israël ?|נ ג ה פ|נ ג ה ש|א ב ג ד|ש מ ח ה
chanuka|2|Contre qui les Maccabées ont-ils combattu ?|Les Grecs|Les Romains|Les Babyloniens|Les Perses
chanuka|2|Qui était le père de la famille des Hasmonéens ?|Mattityahou|Yéhouda|Yohanan|Chimon
chanuka|2|Quel fut le miracle de la fiole d'huile ?|L'huile d'un jour brûla huit jours|La fiole se remplit toute seule|On trouva cent fioles|L'huile ne s'épuisa jamais
chanuka|2|Selon la halakha, où place-t-on la hanoukia ?|À la porte ou à la fenêtre, pour publier le miracle|Dans la chambre à coucher|Dans la cuisine|Dans la cave
chanuka|3|Combien de bougies allume-t-on en tout à Hanoucca, sans le chamach ?|36|44|8|28
chanuka|3|Quel texte ajoute-t-on à Hanoucca dans la prière et le Birkat Hamazon ?|Al Hanissim|Yaalé Véyavo|Anénou|Avinou Malkénou
chanuka|3|Que signifie le nom « Hanoucca » ?|La réinauguration de l'autel et du Temple|L'allumage des bougies|La victoire à la guerre|La fête de la Lumière
tubishvat|1|Que célèbre-t-on à Tou Bichvat ?|Le Nouvel An des arbres|Le Nouvel An des rois|Le Nouvel An des années|Le jour de l'Indépendance
tubishvat|1|Que fait-on par coutume à Tou Bichvat ?|Planter des arbres|Construire une soucca|Lire une Méguila|Allumer des bougies
tubishvat|1|Combien sont les « sept espèces » ?|Sept|Cinq|Quatre|Dix
tubishvat|1|En quelle saison tombe Tou Bichvat ?|L'hiver|Le printemps|L'été|L'automne
tubishvat|2|Lequel ne fait pas partie des sept espèces ?|La pomme|La grenade|L'olive|La figue
tubishvat|2|Lequel fait partie des sept espèces ?|L'orge|Le riz|La pomme|La poire
tubishvat|2|Quelle est la coutume du soir de Tou Bichvat ?|Un séder de Tou Bichvat avec des fruits|La lecture de la Haggada|Les hakafot|Tachlikh
tubishvat|3|Pourquoi Tou Bichvat compte-t-il dans la halakha ?|Il ouvre l'année de dîme des fruits de l'arbre|L'année de la chemita commence ce jour|On y apporte les prémices|La moisson commence ce jour
purim|1|Quelle Méguila lit-on à Pourim ?|La Méguila d'Esther|La Méguila de Ruth|Le livre des Lamentations|Le Cantique des Cantiques
purim|1|Qui était le méchant de la Méguila d'Esther ?|Haman|Assuérus|Mardochée|Harbona
purim|1|Qu'envoie-t-on à ses amis à Pourim ?|Des michloah manot (mets offerts)|Des bougies|Les quatre espèces|Des matsot
purim|1|Quelle reine a sauvé le peuple d'Israël ?|Esther|Vashti|Débora|Ruth
purim|1|Quel aliment triangulaire mange-t-on à Pourim ?|Les oreilles d'Haman|Les soufganiyot|Les latkès|La hallah
purim|2|Quelles sont les quatre mitsvot de Pourim ?|Méguila, mets aux amis, dons aux pauvres, festin|Méguila, chofar, soucca, matsa|Prière, jeûne, charité, bougies|Mets aux amis, bougies, Hallel, Tachlikh
purim|2|À quelle date tombe Pourim dans la plupart des lieux ?|14 Adar|15 Adar|13 Adar|25 Kislev
purim|2|Que célèbre-t-on à Jérusalem le 15 Adar ?|Chouchan Pourim|Le jeûne d'Esther|Pourim Katan|Lag BaOmer
purim|2|Comment s'appelait la capitale d'Assuérus ?|Suse (Chouchan)|Babylone|Ninive|Jérusalem
purim|2|Que signifie le mot « Pour » ?|Un sort (tirage au sort)|Une fête|Un roi|La joie
purim|2|Qui ne s'est pas prosterné devant Haman ?|Mardochée|Assuérus|Zérech|Tous les serviteurs du roi
purim|3|Combien de fils Haman avait-il ?|Dix|Sept|Douze|Trois
purim|3|Quel jeûne précède Pourim ?|Le jeûne d'Esther|Le jeûne de Guedalia|Le 10 Tévet|Ticha BeAv
pesach|1|À quelle date a lieu le soir du Séder ?|15 Nissan|15 Tichri|14 Adar|6 Sivan
pesach|1|Que mange-t-on à Pessah à la place du pain ?|De la matsa|De la pita|Un petit pain|Du gâteau
pesach|1|Combien de coupes de vin boit-on le soir du Séder ?|Quatre|Trois|Sept|Deux
pesach|1|Combien de plaies Dieu a-t-il envoyées sur l'Égypte ?|Dix|Sept|Douze|Cinq
pesach|1|Qui pose en général la question « Ma Nichtana » ?|Le plus jeune enfant|Le grand-père|Le rabbin|L'invité
pesach|2|Quelle fut la dernière plaie ?|La mort des premiers-nés|Les sauterelles|Les ténèbres|La grêle
pesach|2|Que nous rappelle le maror (herbe amère) ?|L'amertume de l'esclavage en Égypte|La manne au désert|L'ouverture de la mer Rouge|La joie de la fête
pesach|2|Que rappelle le harosset ?|Le mortier avec lequel on bâtissait en Égypte|La manne au désert|Le sang des plaies|Le miel de la Terre d'Israël
pesach|2|Que fait-on le matin de la veille de Pessah du hamets restant ?|On le brûle|On le mange au Séder|On le cache|On le garde pour Chavouot
pesach|2|Combien de fils sont mentionnés dans la Haggada ?|Quatre|Trois|Deux|Sept
pesach|2|Qui a tiré Moïse du Nil ?|La fille de Pharaon|Myriam|Yokhéved|Tsippora
pesach|2|Quelle mer s'est ouverte pour les enfants d'Israël ?|La mer Rouge|La mer Morte|La mer Méditerranée|Le lac de Tibériade
pesach|3|Comment s'appelle la matsa mangée à la fin du repas ?|Afikoman|Korekh|Karpas|Zeroa
pesach|3|Quel chant à la fin de la Haggada parle d'un chevreau, d'un chat et d'un chien ?|Had Gadya|Éhad Mi Yodéa|Dayénou|Adir Hou
omer|1|Combien de jours du Omer compte-t-on ?|49|50|40|7
omer|1|Qu'allume-t-on à Lag BaOmer ?|Des feux de joie|Des hanoukiot|Les bougies de Chabbat|Des lampes de poche
omer|2|De quelle fête à quelle fête compte-t-on le Omer ?|De Pessah à Chavouot|De Souccot à Hanoucca|De Pourim à Pessah|De Chavouot à Ticha BeAv
omer|2|Sur la tombe de qui monte-t-on à Méron à Lag BaOmer ?|Rabbi Chimon bar Yohaï|Rabbi Akiva|Maïmonide|Le roi David
omer|2|Les disciples de qui sont morts pendant les jours du Omer ?|Rabbi Akiva|Rabbi Chimon|Hillel l'Ancien|Moïse
omer|3|Qu'était l'offrande du Omer au temps du Temple ?|Une oblation de farine d'orge|Un agneau en holocauste|Deux pains de blé|Du vin de libation
omer|3|Combien vaut ל"ג en guématria ?|33|30|3|13
omer|3|Quel livre de Kabbale est attribué à Rabbi Chimon bar Yohaï ?|Le Zohar|Le Michné Torah|Le Choulhan Aroukh|Le Kouzari
shavuot|1|Qu'ont reçu les enfants d'Israël à Chavouot ?|La Torah|La manne|La Terre d'Israël|Le Tabernacle
shavuot|1|Sur quelle montagne la Torah fut-elle donnée ?|Le mont Sinaï|Le mont du Temple|Le mont Carmel|Le mont Nébo
shavuot|1|Quels aliments a-t-on coutume de manger à Chavouot ?|Des mets lactés|Des soufganiyot|Des matsot|De la pomme au miel
shavuot|1|Combien de commandements furent donnés au mont Sinaï ?|Dix|Sept|Douze|Treize
shavuot|2|Quelle Méguila lit-on à Chavouot ?|Ruth|Esther|L'Ecclésiaste|Les Lamentations
shavuot|2|Qu'apporte-t-on au Temple à partir de Chavouot ?|Les prémices (bikourim)|Les quatre espèces|Le sacrifice pascal|Le demi-sicle
shavuot|2|À quelle date tombe Chavouot ?|6 Sivan|15 Nissan|1er Eloul|9 Av
shavuot|2|Que fait-on par coutume la nuit de Chavouot ?|Étudier la Torah toute la nuit|S'asseoir dans la soucca|Allumer un feu de joie|Sonner du chofar
shavuot|2|Comment s'appelle la belle-mère de Ruth ?|Noémi|Orpa|Myriam|Hanna
shavuot|3|Quel roi célèbre descend de Ruth la Moabite ?|Le roi David|Le roi Saül|Josué fils de Noun|Le roi Ézéchias
shavuot|3|Quel autre nom la Torah donne-t-elle à Chavouot ?|La fête de la Moisson|La fête de la Récolte|La fête des Matsot|La fête des Lumières
tzomot|1|De quoi se souvient-on à Ticha BeAv ?|La destruction du Temple|La sortie d'Égypte|Le don de la Torah|Le miracle de Hanoucca
tzomot|2|Quelle Méguila lit-on à Ticha BeAv ?|Les Lamentations (Eikha)|Esther|Ruth|L'Ecclésiaste
tzomot|2|Combien de Temples furent détruits à Ticha BeAv ?|Deux|Un|Trois|Aucun
tzomot|2|Quel jeûne marque le début du siège de Jérusalem ?|Le 10 Tévet|Le jeûne de Guedalia|Le jeûne d'Esther|Ticha BeAv
tzomot|2|Comment s'appellent les semaines entre le 17 Tamouz et Ticha BeAv ?|Bein Hametsarim (les trois semaines)|Les jours redoutables|Le compte du Omer|Les jours des Seli'hot
tzomot|2|De qui pleure-t-on la mort lors du jeûne de Guedalia ?|Guedalia fils d'Ahikam|Le prophète Jérémie|Le roi Sédécias|Ezra le Scribe
tzomot|2|Qu'ont fait les explorateurs, qui a causé les pleurs de Ticha BeAv ?|Dire du mal de la Terre d'Israël|Adorer le veau d'or|Combattre Amalek|Fuir en Égypte
tzomot|3|Quel empire a détruit le Second Temple ?|Rome|Babylone|La Grèce|La Perse
tzomot|3|Quel empire a détruit le Premier Temple ?|Babylone|Rome|La Grèce|L'Assyrie
tzomot|3|Quel jour de joie tombe six jours après Ticha BeAv ?|Tou BeAv|Tou Bichvat|Lag BaOmer|Roch Hodech Eloul
shabbat|1|Combien de bougies au moins a-t-on coutume d'allumer à l'entrée de Chabbat ?|Deux|Une|Sept|Trois
shabbat|1|Sur quoi récite-t-on le Kiddouch le vendredi soir ?|Une coupe de vin|Un verre d'eau|Un verre de lait|Une part de gâteau
shabbat|1|Combien de hallot pose-t-on au repas de Chabbat ?|Deux|Une|Trois|Quatre
shabbat|1|Comment s'appelle la cérémonie de séparation d'avec Chabbat ?|Havdala|Kiddouch|Birkat Hamazon|Kabbalat Chabbat
shabbat|1|Quel jour de la Création Dieu s'est-il reposé ?|Le septième|Le sixième|Le premier|Le troisième
shabbat|2|En souvenir de quoi pose-t-on deux hallot ?|La double portion de manne du vendredi|Les deux Temples|Les deux premiers patriarches|Avoir assez pour les invités
shabbat|2|À la Havdala, que bénit-on en plus du vin et de la bougie ?|Les aromates (bessamim)|Le pain|L'eau|Le sel
shabbat|2|Selon la Michna, combien de travaux principaux sont interdits à Chabbat ?|39|36|40|18
shabbat|2|Quel chant de Kabbalat Chabbat appelle Chabbat une « fiancée » ?|Lekha Dodi|Adon Olam|Echet Hayil|Yedid Néfech
shabbat|3|Que permet l'érouv à Chabbat ?|Porter des objets dans l'espace entouré|Cuisiner à Chabbat|Rouler en voiture|Allumer la lumière
shabbat|3|Par quels mots s'ouvre le commandement du Chabbat dans les deux versions des Dix Paroles ?|זכור ושמור|קדש ושבות|נוח ושבות|כבד ואהוב
eretz|1|Quel est le grand fleuve de la Terre d'Israël ?|Le Jourdain|Le Nil|L'Euphrate|Le Yarkon
eretz|1|Quel est le lieu émergé le plus bas du monde ?|La mer Morte|Le lac de Tibériade|Eilat|La vallée de Jezréel
eretz|1|Dans quelle ville se trouve le caveau de Makhpéla ?|Hébron|Bethléem|Safed|Sichem
eretz|1|Quel est le plus grand lac d'eau douce d'Israël ?|Le lac de Tibériade|La mer Morte|La mer Rouge|Le lac Houla
eretz|2|Quelle ville les enfants d'Israël ont-ils conquise la première dans le pays ?|Jéricho|Aï|Hébron|Jérusalem
eretz|2|Lequel n'est pas enterré au caveau de Makhpéla ?|Notre matriarche Rachel|Abraham|Sarah|Isaac
eretz|2|Où est enterrée notre matriarche Rachel ?|Sur la route de Bethléem|À Hébron|À Jérusalem|À Tibériade
eretz|2|Quelle est la plus haute montagne sous contrôle israélien ?|Le mont Hermon|Le mont Méron|Le mont Thabor|Le mont Carmel
eretz|2|Quelle ville est appelée la « ville des kabbalistes » ?|Safed|Tibériade|Hébron|Jérusalem
eretz|2|Sur quelle montagne Élie a-t-il affronté les prophètes de Baal ?|Le mont Carmel|Le mont Sinaï|Le mont Thabor|Le mont Garizim
eretz|2|Quelle tribu n'a pas reçu de territoire dans le pays ?|Lévi|Juda|Dan|Aser
eretz|2|De quelle montagne Moïse a-t-il vu le pays avant de mourir ?|Le mont Nébo|Le mont Sinaï|Le mont des Oliviers|Le mont Méron
eretz|3|Que signifie « un pays ruisselant de lait et de miel » ?|Un pays fertile et béni|Un pays avec beaucoup de vaches|Un pays très chaud|Un très grand pays
eretz|3|Que fait-on de la terre pendant l'année de la chemita ?|On ne la sème pas et on ne la travaille pas|On la sème deux fois|On en apporte les prémices|On la vend
yerushalayim|1|Comment s'appelle le mur restant du mont du Temple, où l'on prie ?|Le Mur occidental (Kotel)|Le tombeau de David|La tour de David|La porte de Jaffa
yerushalayim|1|Qui a construit le Premier Temple ?|Le roi Salomon|Le roi David|Hérode|Ezra le Scribe
yerushalayim|1|Que dit-on à la fin du soir du Séder ?|לשנה הבאה בירושלים הבנויה|שנה טובה ומתוקה|חג שמח|שבת שלום
yerushalayim|2|Qui a conquis Jérusalem et en a fait la capitale ?|Le roi David|Le roi Saül|Josué|Le roi Salomon
yerushalayim|2|Sur quelle montagne le Temple fut-il construit ?|Le mont Moriah|Le mont des Oliviers|Le mont Scopus|Le mont Carmel
yerushalayim|2|Qui a beaucoup agrandi et embelli le Second Temple ?|Hérode|Néhémie|Juda Maccabée|Cyrus
yerushalayim|2|En quelle année Jérusalem fut-elle réunifiée ?|1967|1948|1973|1956
yerushalayim|2|Combien de fois par an montait-on en pèlerinage à Jérusalem ?|Trois|Une|Sept|Quatre
yerushalayim|3|Quel roi perse a permis de reconstruire le Temple ?|Cyrus|Assuérus|Nabuchodonosor|Titus
yerushalayim|3|Comment s'appelle l'antique source de Jérusalem ?|La source du Guihon|Ein Guédi|Beer-Sheva|La source de Harod
atzmaut|1|À quelle date hébraïque tombe le jour de l'Indépendance ?|5 Iyar|5 Nissan|14 Nissan|28 Iyar
atzmaut|1|Qui a proclamé la création de l'État d'Israël ?|David Ben Gourion|Theodor Herzl|Haïm Weizmann|Menahem Begin
atzmaut|1|En quelle année l'État d'Israël fut-il créé ?|1948|1967|1917|1897
atzmaut|1|Que voit-on au centre du drapeau d'Israël ?|Une étoile de David|Une ménora|Une couronne|Un lion
atzmaut|2|Qui est appelé le « visionnaire de l'État » ?|Theodor Herzl|David Ben Gourion|Zeev Jabotinsky|Golda Meir
atzmaut|2|Comment s'appelle l'hymne national d'Israël ?|Hatikva|Jérusalem d'or|Hava Naguila|Ani Maamin
atzmaut|2|Que voit-on sur l'emblème de l'État ?|Une ménora et deux branches d'olivier|Une étoile de David et une épée|Un lion et une couronne|Les Tables de l'Alliance
atzmaut|2|À quelle date tombe le jour de Jérusalem ?|28 Iyar|5 Iyar|9 Av|27 Nissan
atzmaut|2|Quel jour tombe la veille du jour de l'Indépendance ?|Jour du Souvenir des soldats tombés d'Israël|Le jour de la Shoah|Le jour de Jérusalem|Lag BaOmer
atzmaut|3|Dans quelle ville s'est tenu le premier Congrès sioniste ?|Bâle|Vienne|Paris|Londres
atzmaut|3|Dans quelle ville l'État fut-il proclamé ?|Tel-Aviv|Jérusalem|Haïfa|Rehovot
bereshit|1|En combien de jours Dieu a-t-il créé le monde ?|Six|Sept|Quatre|Dix
bereshit|1|Qui fut le premier homme ?|Adam|Noé|Abraham|Caïn
bereshit|1|Qui a construit l'arche ?|Noé|Moïse|Abraham|Jacob
bereshit|1|Combien de fils Jacob avait-il ?|Douze|Dix|Sept|Trois
bereshit|2|Qu'a vu Jacob dans son rêve à Béthel ?|Une échelle où des anges montent et descendent|Sept vaches|Des gerbes qui se prosternent|Le soleil et la lune
bereshit|2|Qui a vendu Joseph ?|Ses frères|Son père|Potiphar|Pharaon
bereshit|2|Quel fut le nouveau nom de Jacob ?|Israël|Abraham|Juda|Édom
bereshit|2|Qui était la femme d'Isaac ?|Rébecca|Rachel|Léa|Sarah
bereshit|2|Qu'a donné Jacob à Joseph, ce qui rendit ses frères jaloux ?|Une tunique multicolore|Un anneau d'or|Une épée|Un chameau
bereshit|2|Qui a interprété les rêves de Pharaon ?|Joseph|Moïse|Daniel|Jacob
bereshit|2|Quel fut le signe qu'il n'y aurait plus de déluge ?|L'arc-en-ciel dans la nuée|Une colombe|Une étoile|Un éclair
bereshit|3|Qu'a promis Dieu à Abraham lors de l'alliance entre les morceaux ?|La Terre à sa descendance|Qu'il serait roi|Qu'il vivrait deux cents ans|Qu'il n'y aurait plus de déluge
bereshit|3|Quel frère a proposé de vendre Joseph au lieu de le tuer ?|Juda|Ruben|Siméon|Benjamin
bereshit|3|Quel âge avait Abraham à la naissance d'Isaac ?|100|90|75|120
shemot|1|Qui a fait sortir les enfants d'Israël d'Égypte ?|Moïse|Josué|Aaron|Joseph
shemot|1|Qu'est-il tombé du ciel pour les enfants d'Israël au désert ?|La manne|Du pain|Des raisins|De la neige
shemot|1|Combien d'années les enfants d'Israël ont-ils marché dans le désert ?|Quarante|Sept|Vingt|Cent
shemot|1|Combien de livres compte la Torah ?|Cinq|Trois|Sept|Dix
shemot|2|Qu'a vu Moïse quand Dieu lui est apparu la première fois ?|Un buisson ardent|Une colonne de nuée|Un arc-en-ciel dans la nuée|Un ange avec une épée
shemot|2|Qu'ont fait les enfants d'Israël quand Moïse tardait sur la montagne ?|Un veau d'or|La tour de Babel|Ils sont retournés en Égypte|Ils ont bâti le Tabernacle
shemot|2|Comment s'appelait le frère de Moïse ?|Aaron|Jéthro|Josué|Caleb
shemot|2|Qu'a fait Moïse des Tables quand il a vu le veau ?|Il les a brisées|Il les a cachées|Il les a données à Aaron|Il les a enterrées
shemot|2|Qui était le beau-père de Moïse ?|Jéthro|Laban|Balaam|Pharaon
shemot|2|Qu'était-il écrit sur les Tables ?|Les Dix Commandements|Les noms des tribus|Le livre de la Genèse|Le cantique de la mer
shemot|2|Comment s'appelait le sanctuaire qu'ils portaient avec eux au désert ?|Le Tabernacle (Michkan)|Le Hékhal|La bama (haut lieu)|La soucca
shemot|3|Qui est sortie en dansant avec les femmes après l'ouverture de la mer ?|Myriam|Débora|Yokhéved|Tsippora
shemot|3|Qui commandait la guerre contre Amalek à Réfidim ?|Josué|Caleb|Aaron|Hour
navi|1|Qui fut le premier roi d'Israël ?|Saül|David|Salomon|Samuel
navi|1|Qui David a-t-il vaincu avec une pierre de sa fronde ?|Goliath|Saül|Absalom|Sennachérib
navi|2|Quel prophète a oint Saül et David ?|Samuel|Nathan|Élie|Isaïe
navi|2|Quel prophète est monté au ciel dans un tourbillon ?|Élie|Élisée|Jonas|Jérémie
navi|2|Quelle prophétesse et juge siégeait sous un palmier ?|Débora|Houlda|Yaël|Myriam
navi|2|Qu'est-ce qui a avalé le prophète Jonas ?|Un grand poisson|Un lion|Un serpent|Un aigle
navi|2|Qui a dirigé le peuple après la mort de Moïse ?|Josué|Caleb|Aaron|Gédéon
navi|2|Qu'a demandé Salomon à Dieu en rêve ?|La sagesse et un cœur qui écoute|Une grande richesse|La victoire sur ses ennemis|Une longue vie
navi|2|Ce héros biblique avait sa force dans les cheveux. Qui est-ce ?|Samson|Gédéon|David|Jephté
navi|2|Combien de psaumes compte le livre des Psaumes ?|150|120|100|613
navi|3|Dans quelle ville Jonas fut-il envoyé pour avertir ses habitants ?|Ninive|Babylone|Tyr|Tarsis
navi|3|En combien de royaumes le peuple s'est-il divisé après la mort de Salomon ?|Deux|Trois|Quatre|Douze
navi|3|Quel roi a détruit le Premier Temple ?|Nabuchodonosor|Titus|Cyrus|Antiochus
navi|3|Quel prophète a vu des ossements desséchés reprendre vie ?|Ézéchiel|Isaïe|Jérémie|Osée
navi|3|Combien de livres compte le Tanakh selon le compte traditionnel ?|24|39|12|50
brachot|1|Quelle bénédiction dit-on sur une pomme ?|בורא פרי העץ|בורא פרי האדמה|המוציא לחם מן הארץ|שהכל נהיה בדברו
brachot|1|Quelle bénédiction dit-on sur le pain ?|המוציא לחם מן הארץ|בורא מיני מזונות|בורא פרי העץ|שהכל נהיה בדברו
brachot|1|Quelle bénédiction dit-on sur l'eau ?|שהכל נהיה בדברו|בורא פרי הגפן|בורא פרי העץ|בורא מיני מזונות
brachot|1|Que fixe-t-on à la porte de la maison et qui contient des versets ?|La mézouza|Les téfilines|Les tsitsit|Le parokhet (rideau)
brachot|2|Quelle bénédiction dit-on sur une banane ?|בורא פרי האדמה|בורא פרי העץ|שהכל נהיה בדברו|בורא מיני מזונות
brachot|2|Quelle bénédiction dit-on sur un gâteau ?|בורא מיני מזונות|המוציא לחם מן הארץ|שהכל נהיה בדברו|בורא פרי האדמה
brachot|2|Quelle bénédiction dit-on la première fois à une fête ou sur un fruit nouveau ?|Chéhéhéyanou|Hagomel|Hatov Véhamétiv|Chéassa Nissim
brachot|2|De quel côté de la porte fixe-t-on la mézouza ?|À droite en entrant|À gauche en entrant|Au milieu du linteau|Sur le sol
brachot|2|Combien de franges (tsitsit) compte un talit ?|Quatre|Deux|Huit|Six
brachot|2|Quelle bénédiction dit-on après avoir mangé du pain ?|Le Birkat Hamazon|La bénédiction « trois en une »|Boré Néfachot|La Havdala
brachot|3|Quels passages sont écrits dans une mézouza ?|Chema Israël, Véhaya im chamoa|Les Dix Commandements|Le cantique de la mer|La bénédiction des Cohanim
brachot|3|Combien de bénédictions compte aujourd'hui la prière des Chemoné Esré ?|19|18|7|13
brachot|3|Quel commandement promet une longue vie ?|כבד את אביך ואת אמך|לא תגנוב|זכור את יום השבת|לא תרצח
`;
