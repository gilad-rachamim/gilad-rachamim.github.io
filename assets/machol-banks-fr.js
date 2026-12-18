// בנקי מילים לפי נושא – למחוללים (בינגו, תשבץ, תפזורת). כל שורה: "מילה|הגדרה|ציור".
// עובד בלי שרת. נושא שאין כאן -> עוזר המילים (kelim-machol), ואם אין – מציעים נושא קרוב.
// en:1 = המילים באנגלית וההגדרה בעברית (לתרגול אנגלית).
window.MC_BANKS = [
  { id: 'chanuka', name: 'Hanoucca', em: '🕎', keys: ['hanoucca', 'hanoukia', 'hanouka', 'maccabées', 'sevivon', 'soufganiya', 'kislev'], items: [
    'hanoukia|dans laquelle on allume les bougies de la fête|🕎', 'sevivon|toupie qui tombe sur nun, guimel, hé ou pé|', 'soufganiya|beignet frit, parfois fourré de confiture|🍩', 'latke|galette de pommes de terre frite|',
    'Maccabées|nom donné aux Hasmonéens, héros de la fête|', 'Hasmonéens|la famille qui s’est révoltée contre les Grecs|', 'Matityahou|le père de Yehouda et de ses frères|', 'Yehouda|le Maccabée, chef de la révolte|',
    'chamach|la bougie qui allume toutes les autres|', 'Kislev|le mois où commence la fête|', 'Tevet|le mois où la fête se termine|', 'Grecs|ceux contre qui les Hasmonéens ont combattu|',
    'Temple|là où l’on a allumé la ménorah, à Jérusalem|', 'ménorah|elle avait sept branches dans le Temple|', 'huile|on en a trouvé une seule fiole pure|🫒', 'fiole|petit récipient où l’on a trouvé l’huile pure|',
    'mèche|on la trempe dans l’huile et on l’allume|', 'bougies|on en ajoute une chaque soir|🕯️', 'miracle|« Un grand ___ a eu lieu là-bas »|✨', 'lumières|la fête des ___|💡',
    'Hallel|on le dit à la prière pendant tous les jours de la fête|', 'huit|le nombre de jours de la fête|', 'Modiin|la ville de la famille des Hasmonéens|', 'courage|ce que les Maccabées avaient face à une grande armée|',
    'Antiochus|le roi grec qui a promulgué des décrets|👑', 'fenêtre|c’est près d’elle qu’on allume, pour faire connaître le miracle|🪟', 'confiture|on en fourre la soufganiya|🍓', 'pure|l’huile qu’on a trouvée était ___|'
  ] },
  { id: 'purim', name: 'Pourim', em: '🎭', keys: ['pourim', 'méguila', 'esther', 'déguisement', 'adar', 'michloah manot'], items: [
    'méguila|on la lit deux fois pendant la fête|📜', 'Esther|la reine qui a sauvé les Juifs|👸', 'Mardochée|le cousin d’Esther, assis à la porte du roi|', 'Haman|le méchant qui voulait exterminer les Juifs|',
    'Assuérus|le roi qui régnait de l’Inde à l’Éthiopie|🤴', 'Vashti|la reine qui n’est pas venue au banquet|', 'Suse|la capitale où se déroule l’histoire|', 'crécelle|on la fait tourner quand on entend le nom du méchant|',
    'déguisement|on se déguise avec pendant la fête|🎭', 'manot|on envoie un michloah ___ à ses amis|🎁', 'dons|___ aux pauvres, une mitsva de la fête|', 'festin|repas de fête pris le jour de Pourim|🍽️',
    'Adar|le mois de la fête|', 'sort|le mot « pour » (en hébreu) signifie ___|🎲', 'banquet|grande fête dans le palais du roi|', 'bague|le roi l’a donnée à Haman, puis à Mardochée|💍',
    'cheval|Mardochée l’a monté dans les rues de la ville|🐴', 'jeûne|avant la fête, on observe le « ___ d’Esther »|', 'couronne|la reine l’a posée sur sa tête|👑', 'palais|la maison du roi|🏰',
    'joie|« Dès qu’Adar commence, on augmente la ___ »|😊', 'masque|il cache le visage dans un déguisement|', 'décret|Haman a promulgué un ___ contre les Juifs|', 'Juifs|le peuple sauvé dans l’histoire|',
    'sceptre|le roi l’a tendu à Esther|', 'clown|déguisement drôle avec un nez rouge|🤡'
  ] },
  { id: 'pesach', name: 'Pessah', em: '🍷', keys: ['pessah', 'soir du séder', 'séder', 'matsa', 'haggada', 'exode', 'nissan'], items: [
    'matsa|on la mange à la place du pain|', 'haggada|on la lit le soir du séder|📖', 'séder|la nuit du ___ – la première soirée de la fête|', 'hamets|on s’en débarrasse avant la fête|🍞',
    'maror|herbe amère qui rappelle l’esclavage|🥬', 'harosset|pâte sucrée qui rappelle le mortier|', 'karpas|légume qu’on trempe dans l’eau salée|', 'afikoman|morceau de matsa que les enfants cachent|',
    'coupe|on en boit quatre le soir du séder|🍷', 'Élie|on ouvre la porte en son honneur|', 'Moïse|il a conduit les enfants d’Israël hors d’Égypte|', 'Pharaon|le roi d’Égypte qui refusait de les libérer|',
    'Égypte|le pays d’où sont sortis les enfants d’Israël|', 'plaies|dix ___ ont frappé l’Égypte|', 'grenouille|l’une des plaies : elle sautait partout|🐸', 'sauterelles|plaie où des insectes ont dévoré les plantes|',
    'ténèbres|pendant cette plaie, on n’y voyait rien|🌑', 'mer|elle s’est ouverte en deux devant les enfants d’Israël|🌊', 'Nissan|le mois de la fête|', 'liberté|la fête de la ___ – autre nom de Pessah|',
    'assiette|on y dispose les aliments du séder|', 'zéroa|os posé sur l’assiette, en souvenir du sacrifice|', 'œuf|posé sur l’assiette, en souvenir du sacrifice de la fête|🥚', 'questions|les quatre ___ que pose le plus jeune enfant|',
    'recherche|la ___ du hamets la nuit, à la lumière d’une bougie|🕯️', 'esclaves|« Nous étions des ___ de Pharaon en Égypte »|', 'désert|ils y ont marché pendant quarante ans|🏜️'
  ] },
  { id: 'tishrei', name: 'Roch Hachana et Yom Kippour', em: '🍎', keys: ['roch hachana', 'yom kippour', 'kippour', 'tichri', 'fêtes de tichri', 'chofar', 'selihot', 'yamim noraïm'], items: [
    'chofar|on le sonne à Roch Hachana|📯', 'pomme|on la trempe dans le miel|🍎', 'miel|on y trempe pour souhaiter une année douce|🍯', 'grenade|on souhaite avoir autant de mitsvot que de grains|',
    'Tichri|le mois de Roch Hachana|', 'selihot|on les dit avant les fêtes|', 'tékia|long son du chofar|', 'térouah|neuf sons courts du chofar|',
    'chevarim|trois sons du chofar|', 'tachlikh|on va au bord de l’eau pour y jeter ses fautes|', 'Kippour|le jour du jeûne et du pardon|', 'jeûne|on ne mange pas et on ne boit pas|',
    'néila|la dernière prière de Yom Kippour|', 'poisson|on en mange la tête, « pour que nous soyons la tête »|🐟', 'simanim|aliments spéciaux du repas de fête|', 'hallah|pain rond pour la fête|🍞',
    'téchouva|on revient sur ce qui n’allait pas|', 'année|« Une bonne et douce ___ »|', 'mahzor|le livre de prières des fêtes|📖', 'vœux|on les adresse à toute la famille|',
    'hatima|« Gmar ___ tova »|✍️', 'datte|l’un des simanim du repas|', 'pardon|on le demande à ceux que nous avons blessés|', 'intention|on prie avec elle, de tout son cœur|'
  ] },
  { id: 'sukot', name: 'Souccot et Simhat Torah', em: '🌿', keys: ['souccot', 'soucca', 'simhat torah', 'les quatre espèces', 'loulav', 'étrog'], items: [
    'soucca|on y habite pendant sept jours|🛖', 'sekhakh|le toit de la soucca, fait de branches|🌿', 'loulav|branche de palmier qu’on agite|🌴', 'étrog|fruit jaune et parfumé|🍋',
    'myrte|branche aux petites feuilles qui sent bon|', 'saule|branche qui pousse au bord de l’eau|', 'décorations|on les accroche dans la soucca pour qu’elle soit belle|✨', 'ouchpizin|invités spéciaux qu’on invite dans la soucca|',
    'Hoshana|le septième jour : ___ Rabba|', 'rouleaux|à Simhat Torah, on danse avec les ___|📜', 'hakafot|on danse en cercle avec le rouleau de la Torah|💃', 'récolte|la fête de la ___ – quand on rentre les récoltes|',
    'pluie|après la fête, on commence à prier pour elle|🌧️', 'parois|les murs de la soucca|', 'désert|la soucca rappelle les jours passés dans le ___|🏜️', 'nuage|le ___ de gloire qui accompagnait les enfants d’Israël|☁️',
    'sept|le nombre de jours de la fête en Israël|', 'Tichri|le mois de la fête|', 'joie|« Le temps de notre ___ » – autre nom de la fête|😊', 'étoiles|on les voit à travers le sekhakh|⭐',
    'fruits|on les suspend en décoration dans la soucca|🍇', 'quatre|les ___ espèces|', 'guirlande|décoration en papier coloré|', 'drapeau|les enfants l’agitent à Simhat Torah|🚩'
  ] },
  { id: 'tubishvat', name: 'Tou Bichvat, arbres et nature', em: '🌳', keys: ['tou bichvat', 'tou bichevat', 'tu bishvat', 'arbres', 'nature', 'plantes', 'les sept espèces', 'chevat'], items: [
    'arbres|le Nouvel An des ___|🌳', 'Chevat|le mois du Nouvel An des arbres|', 'amandier|le premier arbre à fleurir en hiver|🌸', 'figue|fruit doux des sept espèces|',
    'datte|fruit doux qui pousse sur le palmier|', 'olive|on en tire l’huile|🫒', 'vigne|c’est là que poussent les raisins|🍇', 'grenade|fruit rouge aux nombreux grains|',
    'blé|céréale dont on fait le pain|🌾', 'orge|céréale des sept espèces|', 'plantation|action de planter un jeune arbre|🌱', 'racine|la partie de l’arbre sous la terre|',
    'tronc|la partie épaisse de l’arbre|🪵', 'branche|elle part du tronc et porte des feuilles|', 'feuille|verte, suspendue à la branche|🍃', 'fleur|belle et parfumée, c’est d’elle que naît le fruit|🌼',
    'graine|c’est d’elle que pousse une nouvelle plante|', 'forêt|beaucoup d’arbres ensemble|🌲', 'caroubier|arbre dont le fruit est brun et sucré|', 'nature|arbres, animaux, rivières et montagnes|🏞️',
    'terre|c’est là qu’on plante|', 'eau|l’arbre en boit|💧', 'soleil|il donne à l’arbre de la lumière et de la chaleur|☀️', 'fruits|on les mange lors du séder de Tou Bichvat|🍎'
  ] },
  { id: 'shavuot', name: 'Chavouot', em: '🌾', keys: ['chavouot', 'don de la torah', 'bikourim', 'bikkourim', 'livre de ruth', 'sivan'], items: [
    'Torah|nous l’avons reçue au mont Sinaï|📜', 'Sinaï|la montagne où la Torah a été donnée|⛰️', 'bikourim|les premiers fruits apportés au Temple|🧺', 'lait|à la fête, on mange des plats au ___|🥛',
    'fromage|on mange du gâteau au ___ pendant la fête|🧀', 'Ruth|la méguila qu’on lit pendant la fête|📖', 'Noémi|la belle-mère de Ruth|', 'Booz|il a épousé Ruth|',
    'Sivan|le mois de la fête|', 'omer|on compte cinquante jours depuis Pessah – le compte de l’___|', 'cinquante|le nombre de jours qu’on compte jusqu’à la fête|', 'moisson|la fête de la ___ – le temps de la récolte du blé|',
    'blé|céréale qu’on moissonne à la fête|🌾', 'couronne|fleurs qu’on pose sur la tête|💐', 'panier|le panier des premiers fruits|🧺', 'tables|les deux ___ de l’Alliance|',
    'commandements|les dix ___|', 'Moïse|il est monté sur la montagne et en est redescendu avec les tables|', 'tikoun|le ___ de la nuit de Chavouot – on étudie toute la nuit|', 'fleurs|on en décore la maison pour la fête|🌸',
    'tonnerres|« Il y eut des ___ et des éclairs »|', 'sept|on compte ___ semaines depuis Pessah|', 'vert|la couleur des décorations de la fête|💚'
  ] },
  { id: 'shabat', name: 'Chabbat', em: '🕯️', keys: ['chabbat', 'chabbat kodech', 'kiddouch', 'havdala', 'veille de chabbat'], items: [
    'bougies|on les allume avant Chabbat|🕯️', 'kiddouch|on bénit le vin au début du repas|🍷', 'hallah|pain tressé du Chabbat|🍞', 'havdala|on y sépare le Chabbat du reste de la semaine|',
    'besamim|on les respire à la havdala|🌿', 'vin|on récite le kiddouch dessus|🍇', 'repos|« Un jour de ___ et de sainteté »|😌', 'chalom|« Chabbat ___ » – c’est ainsi qu’on se salue|',
    'zemirot|chants qu’on chante autour de la table|🎶', 'veille|le vendredi – la ___ de Chabbat|', 'paracha|on la lit à la synagogue chaque semaine|', 'Torah|on la lit à la synagogue|📜',
    'hamin|plat chaud qui mijote toute la nuit|🍲', 'reine|« Chabbat la ___ » – autre nom du Chabbat|👑', 'fiancée|« Viens, mon bien-aimé, à la rencontre de la ___ »|', 'repas|il y en a trois le Chabbat|🍽️',
    'septième|le Chabbat est le ___ jour|', 'création|l’Éternel s’est reposé de l’œuvre de la ___|', 'nappe|on l’étend, blanche, sur la table|', 'invités|on les convie au repas|',
    'travail|on ne fait aucun ___ le Chabbat|', 'sainteté|« Un jour de repos et de ___ »|', 'famille|on s’assoit tous ensemble autour de la table|👨‍👩‍👧'
  ] },
  { id: 'atzmaut', name: 'Jour de l’Indépendance et Israël', em: '✡️', keys: ['yom haatsmaout', 'indépendance', 'israël', 'yom hazikaron', 'drapeau', 'sionisme'], items: [
    'drapeau|bleu et blanc, on l’agite|', 'indépendance|le jour de la création de l’État|🎉', 'Herzl|le visionnaire de l’État : « Si vous le voulez, ce n’est pas un rêve »|', 'ménorah|l’emblème de l’État, avec sept branches|🕎',
    'Knesset|le parlement d’Israël|🏛️', 'Hatikva|l’hymne national|🎵', 'feux d’artifice|ils illuminent le ciel le soir de la fête|🎆', 'barbecue|on y grille de la viande le jour de la fête|🍖',
    'défilé aérien|des avions volent en formation au-dessus du pays|✈️', 'flambeaux|on les allume lors de la cérémonie au mont Herzl|🔥', 'cérémonie|événement solennel avec des discours|', 'Jérusalem|la capitale d’Israël|',
    'soldats|ils protègent le pays|🪖', 'souvenir|le Jour du ___ – la veille de l’Indépendance|🕯️', 'sirène|on l’entend et on se tient au garde-à-vous|', 'gouvernement|il dirige le pays|',
    'président|le chef de l’État, élu par la Knesset|', 'Iyar|le mois du Jour de l’Indépendance|', 'kibboutz|village où tout est partagé|🚜', 'État|Israël est devenue un ___ en 1948|',
    'alyah|des Juifs qui viennent vivre en Israël|✈️', 'bleu|l’une des deux couleurs du drapeau|💙', 'blanc|l’autre couleur du drapeau|🤍', 'étoile|l’___ de David, au milieu du drapeau|✡️'
  ] },
  { id: 'chayot', name: 'Les animaux', em: '🦁', keys: ['animaux', 'bêtes', 'animal', 'animaux sauvages', 'animaux de la ferme', 'animaux de compagnie', 'zoo', 'faune'], items: [
    'lion|le roi des animaux|🦁', 'éléphant|il a une longue trompe|🐘', 'zèbre|un cheval à rayures noires et blanches|🦓', 'tigre|grand félin à rayures ou à taches|🐯',
    'singe|il aime les bananes et saute d’arbre en arbre|🐒', 'ours|il dort tout l’hiver et aime le miel|🐻', 'loup|il vit en meute et hurle à la lune|🐺', 'renard|animal rusé à la queue touffue|🦊',
    'lapin|il saute et a de longues oreilles|🐰', 'chat|il fait miaou|🐱', 'chien|il aboie et garde la maison|🐶', 'cheval|on le monte|🐴',
    'vache|elle nous donne du lait|🐄', 'brebis|elle a de la laine|🐑', 'coq|il chante cocorico le matin|🐓', 'canard|il nage sur l’étang et fait coin-coin|🦆',
    'hibou|oiseau de la nuit|🦉', 'aigle|grand oiseau qui vole très haut|🦅', 'tortue|elle avance lentement et sa maison est sur son dos|🐢', 'serpent|il rampe sans pattes|🐍',
    'crocodile|il vit dans le fleuve et a des dents pointues|🐊', 'dauphin|mammifère intelligent qui vit dans la mer|🐬', 'baleine|le plus grand mammifère de la mer|🐋', 'requin|poisson prédateur avec une nageoire sur le dos|🦈',
    'pingouin|oiseau qui ne vole pas et vit dans le froid|🐧', 'chameau|il vit dans le désert et a une bosse|🐪', 'abeille|elle fabrique le miel|🐝', 'papillon|il a d’abord été une chenille|🦋',
    'fourmi|petit insecte travailleur|🐜', 'hérisson|il a des piquants sur le dos|🦔', 'écureuil|il ramasse des noix pour l’hiver|🐿️', 'grenouille|elle saute près de l’étang|🐸'
  ] },
  { id: 'peirot', name: 'Fruits et légumes', em: '🍎', keys: ['fruits', 'légumes', 'fruits et légumes', 'fruit', 'légume', 'nourriture', 'alimentation', 'alimentation saine'], items: [
    'pomme|fruit rouge ou vert|🍎', 'banane|fruit jaune et allongé|🍌', 'orange|fruit orangé dont on fait du jus|🍊', 'raisin|il pousse en grappes|🍇',
    'pastèque|verte dehors, rouge dedans|🍉', 'melon|fruit rond et sucré de l’été|🍈', 'poire|fruit vert en forme d’ampoule|🍐', 'prune|fruit violet avec un noyau|',
    'pêche|une peau douce comme du velours|🍑', 'cerise|petit fruit rouge avec un noyau|🍒', 'fraise|fruit rouge avec des graines à l’extérieur|🍓', 'citron|fruit jaune et acide|🍋',
    'ananas|fruit surmonté d’une couronne de feuilles|🍍', 'mangue|fruit tropical orange et sucré|🥭', 'kiwi|brun et poilu dehors, vert dedans|🥝', 'tomate|légume rouge pour la salade|🍅',
    'concombre|légume vert et allongé pour la salade|🥒', 'carotte|légume orange que les lapins adorent|🥕', 'oignon|légume qui fait pleurer quand on le coupe|🧅', 'ail|il donne un goût piquant aux plats|🧄',
    'maïs|épi aux grains jaunes|🌽', 'poivron|légume rouge, jaune ou vert|🫑', 'laitue|feuilles vertes pour la salade|🥬', 'brocoli|légume vert qui ressemble à un petit arbre|🥦',
    'aubergine|légume violet|🍆', 'citrouille|grand légume orange|🎃', 'avocat|on en fait une purée verte|🥑', 'noix de coco|grosse noix avec de l’eau à l’intérieur|🥥'
  ] },
  { id: 'guf', name: 'Corps humain', em: '🫀', keys: ['corps humain', 'corps', 'organes', 'santé', 'systèmes du corps', 'biologie'], items: [
    'cœur|il pompe le sang dans tout le corps|❤️', 'poumons|ils servent à respirer|🫁', 'cerveau|on pense avec lui|🧠', 'estomac|c’est là que la nourriture est digérée|',
    'foie|le plus gros organe interne|', 'reins|ils filtrent le sang|', 'os|le squelette en est fait|🦴', 'muscles|ils nous permettent de bouger et de soulever|💪',
    'peau|elle recouvre tout le corps|', 'yeux|ils servent à voir|👀', 'oreilles|elles servent à entendre|👂', 'nez|il sert à sentir|👃',
    'langue|elle sert à goûter|👅', 'dents|elles servent à mâcher ; on les brosse deux fois par jour|🦷', 'sang|liquide rouge qui circule dans le corps|🩸', 'artère|tuyau qui part du cœur|',
    'veine|tuyau qui ramène le sang vers le cœur|', 'genou|l’articulation au milieu de la jambe|🦵', 'coude|l’articulation au milieu du bras|', 'épaule|elle relie le bras au corps|',
    'côtes|os qui protègent le cœur et les poumons|', 'crâne|l’os qui protège le cerveau|', 'nerfs|ils transmettent les messages du cerveau au corps|', 'doigt|on en a cinq à chaque main|☝️',
    'ongle|il pousse au bout du doigt|💅', 'squelette|tous les os réunis|💀', 'pouls|on le sent au poignet|'
  ] },
  { id: 'chalal', name: 'L’espace', em: '🚀', keys: ['espace', 'cosmos', 'étoiles', 'système solaire', 'planètes', 'astronomie', 'univers'], items: [
    'Soleil|l’étoile au centre du système solaire|☀️', 'Lune|elle éclaire la nuit et tourne autour de la Terre|🌙', 'étoile|point lumineux dans le ciel nocturne|⭐', 'Mars|la planète rouge|🔴',
    'Jupiter|la plus grande des planètes|', 'Saturne|planète entourée d’anneaux|🪐', 'Vénus|la planète la plus chaude|', 'Uranus|planète verdâtre qui tourne sur le côté|',
    'Neptune|la planète la plus éloignée du Soleil|', 'astronaute|il part dans l’espace en combinaison spéciale|👩‍🚀', 'fusée|elle lance les vaisseaux dans l’espace|🚀', 'vaisseau spatial|engin qui voyage dans l’espace|',
    'satellite|il tourne autour de la Terre et transmet des signaux|🛰️', 'galaxie|des milliards d’étoiles réunies|🌌', 'météore|pierre qui brûle dans l’air et ressemble à une étoile filante|☄️', 'comète|corps de glace à longue queue|☄️',
    'télescope|on regarde les étoiles à travers lui|🔭', 'orbite|le chemin d’une planète autour du Soleil|', 'gravité|la force qui nous attire vers le sol|', 'atmosphère|la couche d’air autour de la Terre|',
    'éclipse|___ de Soleil – la Lune cache le Soleil|🌒', 'cratère|trou rond à la surface de la Lune|', 'astéroïde|gros rocher qui tourne dans l’espace|', 'Ramon|Ilan ___ – le premier astronaute israélien|',
    'nébuleuse|nuage de gaz et de poussière dans l’espace|'
  ] },
  { id: 'mada', name: 'Sciences', em: '🔬', keys: ['science', 'sciences', 'expériences', 'chimie', 'physique', 'laboratoire', 'science et technologie'], items: [
    'atome|la minuscule particule dont tout est fait|⚛️', 'molécule|plusieurs atomes liés ensemble|', 'oxygène|le gaz que nous respirons|', 'hydrogène|le gaz le plus léger|',
    'carbone|élément présent dans tout être vivant|', 'aimant|il attire le fer|🧲', 'électricité|elle circule dans les câbles et allume la lampe|⚡', 'force|une poussée ou une traction|',
    'énergie|la capacité de produire un travail|🔋', 'laboratoire|c’est là qu’on fait des expériences|🥼', 'expérience|on y teste une hypothèse|🧪', 'hypothèse|supposition scientifique qu’on vérifie|',
    'microscope|il grossit les très petites choses|🔬', 'cellule|la plus petite unité du vivant|', 'bactérie|être minuscule qu’on ne voit qu’au microscope|🦠', 'plante|elle fabrique sa nourriture grâce à la lumière du soleil|🌱',
    'vapeur|eau à l’état gazeux|', 'glace|eau à l’état solide|🧊', 'ébullition|quand l’eau atteint cent degrés|', 'thermomètre|il mesure la température|🌡️',
    'masse|la quantité de matière d’un corps|', 'volume|la place qu’occupe un corps|', 'lumière|elle se déplace plus vite que tout|💡', 'son|onde qui parvient aux oreilles|🔊',
    'conducteur|matière qui transmet l’électricité|', 'éprouvette|tube de verre pour les expériences|🧪'
  ] },
  { id: 'aretz', name: 'La Terre d’Israël', em: '🗺️', keys: ['eretz israël', 'israël', 'villes', 'villes israéliennes', 'lieux du pays', 'géographie', 'geographie', 'patrie'], items: [
    'Jérusalem|la capitale d’Israël|', 'Haïfa|ville sur le Carmel, avec un port|⚓', 'Eilat|la ville du sud, au bord de la mer Rouge|🐠', 'Tibériade|ville au bord du lac de Tibériade|',
    'Safed|la ville des kabbalistes, en Galilée|', 'Néguev|le désert du sud du pays|🏜️', 'Galilée|la région verte du nord|', 'Kinneret|le grand lac d’eau douce|💧',
    'Jourdain|le fleuve qui se jette dans la mer Morte|', 'Hermon|haute montagne enneigée en hiver|🏔️', 'Carmel|montagne près de Haïfa|', 'Massada|forteresse sur une falaise près de la mer Morte|',
    'Golan|le plateau du ___, au nord-est|', 'Arava|vallée aride entre la mer Morte et Eilat|', 'Chéphéla|la région entre les montagnes et la côte|', 'Acre|ville ancienne avec des remparts et un port|',
    'Jaffa|ancien port près de Tel-Aviv|', 'Hébron|la ville du tombeau des Patriarches|', 'Kotel|vestige du Temple, à Jérusalem|', 'Samarie|région montagneuse au centre du pays|',
    'Thabor|montagne ronde dans la vallée de Yizréel|⛰️', 'Netanya|ville au bord de la mer, dans le Sharon|🏖️', 'Ramon|le grand cratère du Néguev|', 'Modiin|ville entre Jérusalem et Tel-Aviv|',
    'Silo|là où se dressait le Tabernacle avant Jérusalem|'
  ] },
  { id: 'tanach', name: 'Personnages de la Bible', em: '📜', keys: ['tanakh', 'tanach', 'bible', 'personnages bibliques', 'torah', 'houmach', 'patriarches', 'prophètes', 'béréchit', 'paracha de la semaine', 'paracha'], items: [
    'Abraham|père de la nation, parti de Haran|', 'Sarah|épouse d’Abraham et mère d’Isaac|', 'Isaac|le fils d’Abraham|', 'Rebecca|elle a abreuvé les chameaux d’Éliézer|🐪',
    'Jacob|père des douze tribus|', 'Rachel|l’épouse bien-aimée de Jacob|', 'Léa|la sœur aînée de Rachel|', 'Joseph|il a reçu une tunique multicolore|🧥',
    'Moïse|il a reçu la Torah au mont Sinaï|', 'Aaron|le grand prêtre, frère de Moïse|', 'Myriam|elle est sortie avec des tambourins et des danses|🥁', 'Josué|il a fait entrer le peuple dans le pays|',
    'Déborah|juge et prophétesse, assise sous un palmier|', 'Gédéon|il a vaincu avec trois cents guerriers|', 'Samson|héros dont la force était dans ses cheveux|💪', 'Samuel|le prophète qui a oint Saül et David|',
    'Saül|le premier roi d’Israël|👑', 'David|il a vaincu Goliath et est devenu roi|', 'Salomon|le roi sage qui a construit le Temple|', 'Élie|le prophète monté au ciel dans un tourbillon|',
    'Jonas|avalé dans le ventre du poisson|🐋', 'Noé|il a construit une arche avant le déluge|🚢', 'Adam|le premier homme|', 'Ève|la première femme|',
    'Ruth|la Moabite, arrière-grand-mère du roi David|', 'Esther|la reine de l’histoire de Pourim|', 'Daniel|sauvé de la fosse aux lions|🦁', 'Hanna|elle a prié à Silo et a eu un fils|'
  ] },
  { id: 'miktzoot', name: 'Métiers', em: '👩‍⚕️', keys: ['métiers', 'métier', 'travail', 'quand je serai grand', 'professions'], items: [
    'médecin|il soigne les malades|👨‍⚕️', 'infirmière|elle soigne les malades et fait des piqûres|💉', 'enseignante|elle enseigne à l’école|👩‍🏫', 'maîtresse|elle s’occupe des enfants à la maternelle|',
    'policier|il fait respecter la loi|👮', 'pompier|il éteint les incendies|👨‍🚒', 'pilote|il pilote des avions|👨‍✈️', 'chauffeur|il conduit un bus ou un taxi|🚌',
    'cuisinier|il cuisine au restaurant|👨‍🍳', 'boulanger|il fait du pain et des gâteaux|🥖', 'menuisier|il construit des meubles en bois|🪚', 'électricien|il répare l’électricité|💡',
    'plombier|il répare les tuyaux et les robinets|🔧', 'coiffeur|c’est chez lui qu’on se fait couper les cheveux|💈', 'photographe|il prend des photos|📸', 'peintre|il peint des tableaux|🎨',
    'chanteur|il chante des chansons|🎤', 'agriculteur|il cultive des fruits et des légumes|👨‍🌾', 'facteur|il apporte les lettres et les colis|📬', 'vétérinaire|le médecin des animaux|🐕',
    'ingénieur|il conçoit des bâtiments et des ponts|🏗️', 'programmeur|il écrit des programmes pour l’ordinateur|👨‍💻', 'juge|il décide au tribunal|⚖️', 'architecte|il dessine les plans des maisons|📐',
    'pharmacien|il donne les médicaments à la pharmacie|💊', 'bibliothécaire|il travaille à la bibliothèque|📚', 'mohel|il pratique la brit mila sur les bébés|', 'soldat|il protège le pays|🪖'
  ] },
  { id: 'sport', name: 'Sport', em: '⚽', keys: ['sport', 'football', 'jeux de balle', 'jeux olympiques', 'éducation physique'], items: [
    'football|on tape dans le ballon pour marquer|⚽', 'basket|on lance le ballon dans le panier|🏀', 'tennis|on frappe la balle avec une raquette, au-dessus du filet|🎾', 'natation|sport qu’on pratique à la piscine|🏊',
    'course|le sport des jambes rapides|🏃', 'vélo|on le monte et on pédale|🚴', 'volley|on se passe le ballon avec les mains par-dessus un filet|🏐', 'gymnastique|sauts, roulades et souplesse|🤸',
    'karaté|art martial japonais|🥋', 'but|on y envoie le ballon pour marquer|🥅', 'arbitre|il siffle et fait respecter les règles|', 'entraîneur|il instruit l’équipe|',
    'équipe|les joueurs qui jouent ensemble|', 'médaille|on la reçoit pour la première, deuxième ou troisième place|🏅', 'coupe|la récompense de l’équipe gagnante|🏆', 'Jeux olympiques|compétition mondiale tous les quatre ans|',
    'terrain|on joue dessus|', 'ballon|rond et rebondissant|', 'marathon|une très longue course|', 'échecs|jeu de réflexion avec un roi et une reine|♟️',
    'ski|on glisse sur la neige|⛷️', 'surf|on glisse sur les vagues avec une planche|🏄', 'sifflet|l’arbitre souffle dedans|', 'stade|grand terrain avec beaucoup de places|🏟️',
    'supporters|ils encouragent l’équipe|📣', 'joueur|il joue dans une équipe|'
  ] },
  { id: 'tachbura', name: 'Transports', em: '🚗', keys: ['transports', 'moyens de transport', 'véhicules', 'voiture', 'voitures', 'prudence sur la route', 'sécurité routière'], items: [
    'voiture|on roule dedans sur la route|🚗', 'bus|il transporte beaucoup de passagers et s’arrête aux stations|🚌', 'train|il roule sur des rails|🚆', 'avion|il vole dans le ciel|✈️',
    'bateau|il navigue sur la mer|🚢', 'barque|elle flotte sur le lac, avec des rames|🚣', 'moto|deux roues et un moteur|🏍️', 'vélo|on le monte et on pédale|🚲',
    'camion|il transporte des marchandises lourdes|🚚', 'taxi|on paie le chauffeur pour qu’il nous emmène|🚕', 'ambulance|elle se précipite vers l’hôpital|🚑', 'hélicoptère|il vole avec des pales au-dessus de la tête|🚁',
    'tracteur|le véhicule puissant de l’agriculteur|🚜', 'route|on roule dessus|🛣️', 'feu tricolore|rouge, orange et vert|🚦', 'volant|on le tourne pour changer de direction|',
    'roue|ronde, elle roule|🛞', 'carburant|on fait le plein à la station|⛽', 'arrêt|on y attend le bus|🚏', 'port|les bateaux y jettent l’ancre|⚓',
    'trottinette|on la pousse du pied ou avec un moteur électrique|🛴', 'téléphérique|cabine qui monte vers la montagne sur un câble|🚡', 'ceinture|on l’attache à chaque trajet|', 'passager|il est assis dans le véhicule et ne conduit pas|',
    'passage|___ piéton – les bandes blanches|🚸', 'casque|on le met sur la tête à vélo|⛑️'
  ] },
  { id: 'choref', name: 'Hiver et météo', em: '🌧️', keys: ['hiver', 'météo', 'le temps', 'saisons', 'les saisons', 'pluie', 'automne'], items: [
    'pluie|des gouttes qui tombent des nuages|🌧️', 'neige|blanche et froide, on en fait un bonhomme|❄️', 'nuage|blanc ou gris dans le ciel|☁️', 'éclair|éclat de lumière pendant l’orage|⚡',
    'tonnerre|le bruit qui suit l’éclair|', 'arc-en-ciel|dans les nuages après la pluie, aux sept couleurs|🌈', 'vent|il souffle et fait voler les feuilles|💨', 'tempête|forte pluie accompagnée de vent|⛈️',
    'parapluie|il nous protège de la pluie|☂️', 'bottes|chaussures hautes pour les flaques|👢', 'flaque|de l’eau sur le trottoir après la pluie|', 'manteau|on le porte quand il fait froid|🧥',
    'gants|ils réchauffent les mains|🧤', 'écharpe|on l’enroule autour du cou|🧣', 'chauffage|il chauffe la maison|', 'grêle|des boules de glace qui tombent du ciel|',
    'brouillard|nuage bas à travers lequel on voit mal|🌫️', 'froid|le contraire de la chaleur|🥶', 'soupe|plat chaud des jours d’hiver|🍲', 'hiver|la saison froide|',
    'automne|la saison où les feuilles tombent|🍂', 'printemps|la saison où les fleurs éclosent|🌷', 'été|la saison chaude|', 'degrés|ils servent à mesurer la température|🌡️',
    'couverture|on s’en couvre la nuit|'
  ] },
  { id: 'kayitz', name: 'Été et vacances', em: '🏖️', keys: ['été', 'vacances', 'grandes vacances', 'congés', 'mer', 'colonie de vacances', 'plage'], items: [
    'mer|on y va pour nager|🌊', 'sable|on y construit des châteaux sur la plage|🏖️', 'soleil|fort et chaud en été|☀️', 'glace|dessert froid et délicieux|🍦',
    'pastèque|le fruit rouge de l’été|🍉', 'chapeau|il protège la tête du soleil|👒', 'lunettes|les ___ de soleil protègent les yeux|🕶️', 'serviette|on s’en sert pour se sécher après la mer|',
    'piscine|on y nage|🏊', 'crème|la ___ solaire qu’on étale avant de s’exposer|🧴', 'brassards|ils aident les petits à flotter|', 'vacances|les grandes ___ scolaires|',
    'colonie|activités pour enfants pendant les vacances|', 'excursion|on part avec un sac à dos et de l’eau|🎒', 'tente|on y dort en pleine nature|⛺', 'méduse|créature marine qui pique|🪼',
    'coquillage|on en trouve sur la plage|🐚', 'vagues|elles se brisent sur la plage|', 'seau|on le remplit de sable et d’eau|🪣', 'esquimau|glace sur un bâtonnet|',
    'ventilateur|il tourne et rafraîchit|', 'climatiseur|il rafraîchit la maison|❄️', 'pique-nique|repas dehors, sur une couverture|🧺', 'sauveteur|il surveille les nageurs sur la plage|🛟'
  ] },
  { id: 'beitsefer', name: 'École', em: '🏫', keys: ['école', 'école primaire', 'rentrée', 'classe', 'études', 'écriture', 'fournitures scolaires'], items: [
    'cartable|sac qu’on porte sur le dos|🎒', 'cahier|on y écrit les devoirs|📓', 'crayon|on écrit avec et on peut effacer|✏️', 'gomme|elle efface ce qu’on a écrit au crayon|',
    'règle|on trace une ligne droite avec|📏', 'taille-crayon|il rend le crayon pointu|', 'trousse|on y range ses crayons|', 'tableau|l’enseignant écrit dessus|',
    'classe|on y apprend ensemble|🏫', 'récréation|le temps de jouer entre les cours|', 'sonnerie|elle annonce la fin de la récréation|🔔', 'contrôle|il vérifie ce que nous avons appris|📝',
    'note|on la reçoit après le contrôle|', 'cours|___ de maths, ___ d’anglais|', 'directrice|la responsable de toute l’école|', 'cour|on y joue pendant la récréation|',
    'bibliothèque|on y emprunte des livres|📚', 'bulletin|on le reçoit à la fin du semestre|📜', 'ciseaux|ils servent à couper le papier|✂️', 'colle|elle fait tenir le papier au papier|',
    'crayons de couleur|on colorie les dessins avec|🖍️', 'maths|on y apprend l’addition et la multiplication|➕', 'élève|il étudie à l’école|🧑‍🎓', 'ordinateur|on y écrit et on y cherche des informations|💻',
    'compas|on y trace un cercle|'
  ] },
  { id: 'muzika', name: 'Musique et instruments', em: '🎵', keys: ['musique', 'instruments de musique', 'jouer de la musique', 'chansons', 'musiques'], items: [
    'guitare|instrument à six cordes|🎸', 'piano|touches noires et blanches|🎹', 'violon|on en joue avec un archet|🎻', 'tambour|on le frappe avec des baguettes|🥁',
    'flûte|instrument à vent percé de trous|🪈', 'trompette|instrument à vent en métal au son puissant|🎺', 'saxophone|instrument à vent courbé, en cuivre|🎷', 'harpe|l’instrument dont jouait le roi David|',
    'orchestre|beaucoup de musiciens ensemble|', 'chef d’orchestre|il se tient devant l’orchestre avec une baguette|', 'chorale|un groupe de chanteurs|', 'chanteur|il chante des chansons|🎤',
    'chanson|elle a des couplets et un refrain|🎶', 'refrain|la partie qui se répète dans la chanson|', 'mélodie|la musique de la chanson|', 'notes|on écrit la musique avec|🎼',
    'corde|fil tendu sur la guitare|', 'rythme|le battement de la chanson|', 'micro|il amplifie la voix|🎙️', 'accordéon|instrument à soufflet et à touches|🪗',
    'triangle|instrument de percussion à trois côtés|🔺', 'cymbales|deux disques de métal qu’on frappe l’un contre l’autre|', 'concert|le chanteur monte sur scène et chante|', 'scène|on s’y tient pendant le concert|',
    'chofar|instrument à vent fait d’une corne de bélier|📯'
  ] },
  { id: 'yomhuledet', name: 'Anniversaire et fête', em: '🎂', keys: ['anniversaire', 'joyeux anniversaire', 'fête', 'fête anniversaire', 'bar mitsva', 'bat mitsva', 'événement'], items: [
    'gâteau|on y met des bougies|🎂', 'bougies|on les souffle en faisant un vœu|🕯️', 'ballons|on les gonfle pour décorer|🎈', 'cadeau|emballé dans du papier coloré|🎁',
    'surprise|quelque chose qu’on n’attendait pas|🎉', 'vœu|on le fait en soufflant les bougies|🌟', 'message|on l’écrit sur une carte|💌', 'chapeau|le ___ de fête pointu|🥳',
    'danse|on bouge en rythme avec la musique|💃', 'amis|on les invite à la fête|👫', 'invitation|on l’envoie avant la fête|✉️', 'chocolat|friandise brune et sucrée|🍫',
    'bonbons|sucreries colorées|🍬', 'décorations|guirlandes et couleurs sur le mur|', 'couronne|on la pose sur l’enfant dont c’est l’anniversaire|👑', 'photo|on se fait photographier en souvenir|📷',
    'chansons|« Joyeux anniversaire » et d’autres ___|🎶', 'chaise|on y soulève l’enfant dont c’est l’anniversaire|🪑', 'âge|le nombre d’années que nous avons|', 'jeux|des ___ de groupe à la fête|',
    'pizza|des triangles avec du fromage|🍕', 'joie|le sentiment qu’on ressent à la fête|😊', 'feux d’artifice|des lumières colorées dans le ciel|🎆', 'friandises|chocolat, bonbons et chewing-gums|🍭'
  ] },
  { id: 'en-chayot', name: 'Anglais : les animaux', em: '🐶', en: 1, keys: ['animaux en anglais', 'anglais animaux', 'animals', 'english animals', 'bêtes en anglais'], items: [
    'CAT|chat|🐱', 'DOG|chien|🐶', 'LION|lion|🦁', 'TIGER|tigre|🐯', 'ELEPHANT|éléphant|🐘', 'MONKEY|singe|🐒', 'HORSE|cheval|🐴', 'COW|vache|🐄',
    'SHEEP|brebis|🐑', 'BIRD|oiseau|🐦', 'FISH|poisson|🐟', 'RABBIT|lapin|🐰', 'BEAR|ours|🐻', 'WOLF|loup|🐺', 'FOX|renard|🦊', 'ZEBRA|zèbre|🦓',
    'GIRAFFE|girafe|🦒', 'MOUSE|souris|🐭', 'DUCK|canard|🦆', 'FROG|grenouille|🐸', 'SNAKE|serpent|🐍', 'TURTLE|tortue|🐢', 'BEE|abeille|🐝', 'BUTTERFLY|papillon|🦋',
    'OWL|hibou|🦉', 'CAMEL|chameau|🐪', 'DOLPHIN|dauphin|🐬', 'SHARK|requin|🦈', 'PENGUIN|pingouin|🐧', 'CHICKEN|poule|🐔'
  ] },
  { id: 'en-basic', name: 'Anglais : premiers mots', em: '🔤', en: 1, keys: ['anglais', 'english', 'mots anglais', 'vocabulaire anglais', 'couleurs en anglais', 'anglais pour enfants'], items: [
    'RED|rouge|🔴', 'BLUE|bleu|🔵', 'GREEN|vert|🟢', 'YELLOW|jaune|🟡', 'BLACK|noir|⚫', 'WHITE|blanc|⚪', 'ORANGE|orange|🟠', 'PINK|rose|🩷',
    'PURPLE|violet|🟣', 'BROWN|marron|🟤', 'BOOK|livre|📕', 'PENCIL|crayon|✏️', 'SCHOOL|école|🏫', 'TEACHER|enseignante|👩‍🏫', 'FRIEND|ami|🤝', 'MOTHER|maman|👩',
    'FATHER|papa|👨', 'SISTER|sœur|👧', 'BROTHER|frère|👦', 'HOUSE|maison|🏠', 'WATER|eau|💧', 'APPLE|pomme|🍎', 'BREAD|pain|🍞', 'HAPPY|heureux|😊',
    'BIG|grand|', 'SMALL|petit|', 'SUN|soleil|☀️', 'MOON|lune|🌙', 'TABLE|table|', 'CHAIR|chaise|🪑', 'BALL|ballon|⚽', 'TREE|arbre|🌳'
  ] }
];
