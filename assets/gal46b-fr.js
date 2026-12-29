/* גל 46, קבוצה b: מחוללי ברכות (חברה, אישה, בת, חתונה קצרה). */
(function (root) {
  'use strict';

  /* [מפתח, שם הסגנון, ברכות] */
  var DATA = {
    chavera: [
      ['cham', 'Chaleureux et sincère', [
        'Il y a des personnes à côté de qui il fait bon s’asseoir, même sans parler, et tu en fais partie. Je te souhaite une année douce, en bonne santé et remplie de bonnes nouvelles.',
        'Merci pour toutes les fois où tu as demandé « comment ça va ? » et où tu as vraiment attendu la réponse. Mazal tov, et qu’il y ait toujours quelqu’un pour t’écouter comme ça.',
        'Cette année, tu mérites du repos sans culpabilité, de la joie sans raison et beaucoup de beaux moments de calme.',
        'Tu fais partie des amies qui illuminent une pièce avant même d’avoir posé leur sac. Que cette lumière te revienne au double.',
        'Pour ton jour, je te souhaite ce que tu offres aux autres : de la patience, un regard bienveillant et une épaule disponible.',
        'Que tu découvres cette année des forces que tu ne te connaissais pas, et que tu n’aies à t’en servir que pour de belles choses.',
        'Quelle chance qu’il existe quelqu’un qu’on peut appeler à dix heures du soir pour s’entendre dire « alors, raconte ». Joyeux anniversaire !',
        'Que ta maison soit pleine de rires, que la marmite sur le feu soit toujours réussie et que ton cœur se repose.',
        'Je ne le dis pas souvent, alors c’est le moment : ton amitié est un cadeau que je ne considère jamais comme acquis.'
      ]],
      ['ktzara', 'Court, pour un message', [
        'Mazal tov, ma chère ! Une année de joie simple et immense.',
        'Encore une année de toi. Quelle chance pour le monde.',
        'Santé, parnassa et sérénité, et entre tout ça un café avec moi.',
        'Que chaque porte où tu frapperas cette année s’ouvre avec le sourire.',
        'Joyeux anniversaire ! Aujourd’hui, tu ne fais pas la vaisselle. C’est un verdict.',
        'Une année légère sur les épaules et pleine dans le cœur.',
        'Je te souhaite des jours encore meilleurs que ceux que tu avais prévus.',
        'Je t’aime, je t’admire et tu me manques. Mazal tov !',
        'Que tu te lèves chaque matin avec une raison de sourire.'
      ]],
      ['matzchik', 'Drôle', [
        'Mazal tov ! J’ai vérifié dans toutes les sources : il est permis de manger du gâteau deux fois le jour de son anniversaire, et personne ne fera de remarque.',
        'Une année de plus, et tu ne réponds toujours pas à temps sur WhatsApp. Je t’aime malgré tout.',
        'Je ne dirai pas ton âge. Je dirai seulement que les bougies du gâteau ont demandé l’aide des pompiers.',
        'Je te souhaite une année où le linge se plie tout seul et où aucune chaussette ne disparaît.',
        'Joyeux anniversaire à l’amie qui dit « encore cinq minutes et je pars » alors qu’elle est toujours en pyjama.',
        'Que tu trouves cette année une place de parking du premier coup, tes clés du deuxième, et que tu ne cherches plus jamais la télécommande.',
        'Mon cadeau cette année, c’est moi. Oui, encore. Ni repris ni échangé.',
        'Que le régime commence dimanche, comme toujours, et qu’il ne gêne pas le gâteau d’aujourd’hui.',
        'Tu as un an de plus. Ne t’inquiète pas, côté sagesse ça ne se voit toujours pas 😉'
      ]],
      ['mekorot', 'Avec un verset', [
        '« בכל עת אהב הרע » (Proverbes 17, 17). Tu es comme ça, les jours faciles comme les jours difficiles. Mazal tov !',
        '« ומתק רעהו מעצת נפש » (Proverbes 27, 9). Tes conseils me sont doux, et que ton année le soit aussi.',
        '« יתן לך כלבבך וכל עצתך ימלא » (Psaumes 20, 5). Que tout ce que tu prépares en silence se réalise au grand jour.',
        '« יברכך יי וישמרך » (Nombres 6, 24). Une bénédiction ancienne pour ton nouveau jour.',
        '« יי ישמר צאתך ובואך מעתה ועד עולם » (Psaumes 121, 8). Protection sur les routes et à la maison.',
        '« והתענג על יי ויתן לך משאלת לבך » (Psaumes 37, 4). Que les souhaits de ton cœur s’accomplissent pour le bien.',
        '« דרכיה דרכי נעם וכל נתיבותיה שלום » (Proverbes 3, 17). Que tes chemins aussi soient agréables et paisibles cette année.',
        '« פיה פתחה בחכמה ותורת חסד על לשונה » (Proverbes 31, 26). C’est ainsi que tu parles, continue.',
        '« למנות ימינו כן הודע » (Psaumes 90, 12). Que tu saches profiter de chaque jour de cette nouvelle année.'
      ]],
      ['vatika', 'Pour une amie de longue date', [
        'On a traversé ensemble des cours ennuyeux, des examens, des mariages et des nuits blanches. Pour tout cela : merci, et mazal tov.',
        'Tu te souviens de coiffures à moi que je préférerais oublier, et tu es restée. Ça, c’est de la fidélité. Joyeux anniversaire !',
        'Même quand des mois passent sans qu’on se parle, une phrase suffit et nous en sommes au même point. Que ça ne s’arrête jamais.',
        'De la petite fille aux tresses à la femme que je regarde avec estime. Quel privilège de grandir à tes côtés.',
        'Nous avons des blagues que personne d’autre ne comprendra, et je compte bien les continuer jusqu’à cent vingt ans.',
        'La distance a grandi, la vie s’est remplie, et notre amitié est restée à sa meilleure place. Mazal tov, de loin comme de près.',
        'Du banc de la classe jusqu’à aujourd’hui, je n’ai jamais regretté une seule fois de m’être assise à côté de toi.',
        'Des années de secrets bien gardés. Que cette année t’apporte des secrets heureux à raconter.',
        'S’il existait un diplôme de longue amitié, je t’encadrerais le tien et je l’accrocherais dans le salon.'
      ]]
    ],
    isha: [
      ['ahava', 'Amoureux', [
        'Des années à tes côtés, et j’attends toujours d’entendre ta clé dans la porte. Mazal tov, mon amour.',
        'Ma maison, c’est toi. Ni les murs ni les meubles : toi. Que cette année te rende toute ta chaleur.',
        'Quand tu ris, même une journée chargée paraît légère. Je prie pour beaucoup de rires comme ceux-là cette année.',
        'Je t’ai choisie une fois sous la houppa, et je te choisis de nouveau chaque matin.',
        'Mon cœur est paisible quand tu es près de moi. Joyeux anniversaire à la femme qui est mon repos.',
        'Tu vois en moi de belles choses avant que je les voie. Merci, et que je te regarde toujours ainsi, moi aussi.',
        'Je n’ai pas de mots aussi grands que ton cœur, alors je le dis simplement : je t’aime très fort.',
        'Puissions-nous vieillir ensemble, nous disputer pour la climatisation et nous réconcilier autour d’un thé.',
        'Tout ce que nous avons construit repose sur ta patience. Aujourd’hui, à toi de recevoir et à moi de donner.'
      ]],
      ['ktzara', 'Court, pour un mot ou un bouquet', [
        'Ma femme, mon amour : mazal tov. Je suis à toi.',
        'Des fleurs pour un jour, un merci pour toute l’année.',
        'Joyeux anniversaire à la reine de la maison.',
        'Grâce à toi, il fait bon rentrer à la maison.',
        'Une année de plus avec toi, une raison de plus de dire merci.',
        'Sois en bonne santé, heureuse et sereine. C’est tout ce qu’il me faut.',
        'À ma femme, de tout cœur : mazal tov.',
        'Tu es la lumière de la table et de toute la semaine.',
        'Je t’aime aujourd’hui, demain et jusqu’à cent vingt ans.'
      ]],
      ['toda', 'Remerciement et reconnaissance', [
        'Merci pour les repas arrivés à l’heure sur la table, même quand ta journée était longue. Aujourd’hui, c’est moi à la cuisine.',
        'J’ai vu comment tu portes à la fois le travail, les enfants et les parents, et tu me demandes encore comment je vais. Rien de tout ça n’est acquis.',
        'Pour les nuits au chevet d’un enfant malade, sans une seule plainte, aucun cadeau ne suffirait. Mazal tov.',
        'Tu te souviens des anniversaires de tout le monde, alors cette année j’ai veillé à ne pas oublier au moins le tien.',
        'Chaque invité qui repart de chez nous rassasié et souriant, c’est grâce à toi.',
        'Merci de me dire la vérité avec douceur et d’attendre que je sois prêt à l’entendre.',
        'Les enfants apprennent de toi ce que veut dire donner. J’apprends avec eux.',
        'Pour avoir cru en moi quand je n’y croyais pas, un immense merci.',
        'Cette année, je m’engage à te dire merci un jour ordinaire, et pas seulement à cette date.'
      ]],
      ['mekorot', 'Avec un verset', [
        '« אשת חיל מי ימצא » (Proverbes 31, 10). Je l’ai trouvée, et j’en rends grâce. Mazal tov !',
        '« בטח בה לב בעלה » (Proverbes 31, 11). Mon cœur est en confiance auprès de toi, aujourd’hui et toujours.',
        '« עז והדר לבושה ותשחק ליום אחרון » (Proverbes 31, 25). Continue à rire face à tout ce qui viendra.',
        '« רבות בנות עשו חיל ואת עלית על כלנה » (Proverbes 31, 29). Chez nous, c’est tout simplement une évidence.',
        '« מצא אשה מצא טוב » (Proverbes 18, 22). Ce bonheur est assis en face de moi chaque Chabbat. Joyeux anniversaire !',
        '« אשתך כגפן פריה בירכתי ביתך » (Psaumes 128, 3). Que la maison continue de fleurir grâce à toi.',
        '« אני לדודי ודודי לי » (Cantique des cantiques 6, 3). Comme le jour où nous nous sommes tenus ensemble, aujourd’hui encore.',
        '« מים רבים לא יוכלו לכבות את האהבה » (Cantique des cantiques 8, 7). Nous avons traversé des vagues, et l’amour est là.',
        '« כלך יפה רעיתי ומום אין בך » (Cantique des cantiques 4, 7). C’est ainsi que tu es à mes yeux, même en peignoir et sans maquillage.'
      ]],
      ['kalil', 'Avec le sourire', [
        'Mazal tov ! Aujourd’hui, je trouve tout seul ce qu’il y a dans le frigo. Bon, je ne demanderai que deux fois.',
        'Je t’ai acheté un cadeau, j’ai gardé le ticket et je ne serai pas vexé. Presque pas.',
        'Tu ne vieillis pas, tu passes juste à une nouvelle version. Et moi j’en suis encore à l’ancienne, désolé.',
        'Aujourd’hui, c’est toi qui décides ce qu’on mange. Attends, c’est toujours toi.',
        'Je promets de refermer aujourd’hui tous les placards que j’ai ouverts cette semaine.',
        'J’ai mis un rappel dans l’agenda, et un rappel du rappel. Tu vois l’effort ?',
        'Si tu trouves de la vaisselle dans l’évier, c’est une illusion. Ne vérifie pas.',
        'Une journée entière sans « où sont mes chaussettes ? ». Voilà le vrai cadeau.',
        'Tu as raison. Je l’ai dit d’avance, c’est mon cadeau, valable jusqu’à minuit 🎁'
      ]]
    ],
    bat: [
      ['ktana', 'Pour une petite fille', [
        'Notre petite fille, que grandissent avec toi la curiosité, le sourire et la collection de questions sans fin.',
        'Mazal tov, petite princesse ! Cours, saute, dessine et laisse des paillettes dans toute la maison.',
        'Quand tu es née, la maison a reçu une nouvelle voix. Que cette voix chante toujours dans la joie.',
        'Je te souhaite une année de bonnes copines au gan, d’histoires avant de dormir et de genoux sans égratignures.',
        'Tu dis « toute seule » et nous sommes émerveillés. Que tu réussisses toute seule, en sachant toujours que nous sommes derrière toi.',
        'Joyeux anniversaire ! Aujourd’hui, c’est toi qui choisis l’assiette rose, et personne ne discute.',
        'Que tes yeux continuent de s’émerveiller devant chaque fourmi, chaque nuage et la première pluie.',
        'Un énorme câlin à celle qui fait les câlins les plus forts de notre monde.',
        'Que tu apprennes cette année de nouvelles lettres, et que tu écrives avec elles de belles choses.'
      ]],
      ['naara', 'Pour une adolescente', [
        'Tu es à l’âge où tout change vite. Une chose ne change pas : la maison t’est ouverte, sans conditions.',
        'Nous t’avons vue cette année affronter une épreuve sans abandonner. Nous étions fiers en silence, et aujourd’hui nous le disons à voix haute.',
        'Choisis des amies qui te font du bien, et sois toi-même une amie comme ça.',
        'Tu n’es pas obligée de tout nous raconter. Sache seulement que tu peux, à toute heure. Mazal tov !',
        'Tu n’as besoin de ressembler à personne. Ce qu’il y a en toi a été choisi avec soin.',
        'Une année de réussite dans les études, et surtout de joie d’être qui tu es.',
        'Même quand tu lèves les yeux au ciel, nous voyons le cœur d’or qui est derrière.',
        'Ose essayer, pardonne-toi tes erreurs et relève-toi plus sage.',
        'Du bébé qui dormait sur nous à la jeune fille qui a ses propres opinions. Quel beau chemin tu as parcouru.'
      ]],
      ['bogeret', 'Pour une fille adulte', [
        'Aujourd’hui, tu construis ta propre vie, et nous te regardons avec admiration. Que tout ce que tu entreprends réussisse.',
        'On ne te lace plus tes chaussures, on prie seulement pour toi. C’est la même chose, autrement.',
        'Tu seras toujours notre petite fille, même quand c’est toi qui nous expliques comment marche le téléphone.',
        'Que tu trouves de l’intérêt dans ton travail, la paix à la maison et le repos dans ton cœur.',
        'Nos conseils sont disponibles, et tu n’es pas obligée de les suivre. L’amour, lui, arrive dans tous les cas.',
        'Quand nous t’entendons parler aux autres avec respect, nous savons que nous avons réussi quelque chose.',
        'Que le chemin que tu as choisi te sourie, et que tu ne cesses jamais de te réjouir des petites choses.',
        'Tu nous as apporté du bonheur depuis le premier jour. Puisses-tu en être comblée toi aussi.',
        'Même de loin, ta place se fait sentir à la table de Chabbat. Mazal tov, ma chérie.'
      ]],
      ['ktzara', 'Court', [
        'Ma chère fille, nous t’aimons jusqu’au ciel et retour.',
        'Mazal tov, ma douce ! Grandis en bonne santé et dans la lumière.',
        'Tu es notre bonheur. Joyeux anniversaire !',
        'Que chacun de tes beaux rêves trouve son chemin jusqu’à toi.',
        'Une fille unique comme toi, et mille mercis.',
        'Que tu aies toujours une raison de chanter.',
        'Fiers, aimants et avec un gros câlin. Mazal tov !',
        'Une année douce comme le gâteau, et plus longue.',
        'Souris, la journée est toute à toi.'
      ]],
      ['mekorot', 'Avec un verset', [
        '« יברכך יי וישמרך » (Nombres 6, 24). La bénédiction que nous murmurons sur toi, et qu’aujourd’hui nous disons à voix haute.',
        '« כל כבודה בת מלך פנימה » (Psaumes 45, 14). Ta beauté commence à l’intérieur : qu’elle y reste et grandisse.',
        '« בנותינו כזוית מחטבות תבנית היכל » (Psaumes 144, 12). Tu es l’un des piliers de la maison. Mazal tov !',
        '« כי אשת חיל את » (Ruth 3, 11). On le voit déjà en toi.',
        '« יי ישמר צאתך ובואך מעתה ועד עולם » (Psaumes 121, 8). Partout où tu iras.',
        '« יתן לך כלבבך וכל עצתך ימלא » (Psaumes 20, 5). Que ton cœur te mène vers le bien.',
        '« דרכיה דרכי נעם וכל נתיבותיה שלום » (Proverbes 3, 17). Choisis toujours le chemin agréable.',
        '« פיה פתחה בחכמה ותורת חסד על לשונה » (Proverbes 31, 26). Que l’on parle ainsi de toi.',
        '« והתענג על יי ויתן לך משאלת לבך » (Psaumes 37, 4). Amen, pour l’année qui vient et pour toute la vie.'
      ]]
    ],
    chatuna: [
      ['tzeira', 'Très court', [
        'Mazal tov ! Un foyer de paix et de joie.',
        'Construisez ensemble une maison pleine de lumière.',
        'Un amour qui grandit avec chaque année.',
        'Nous partageons votre joie de tout cœur.',
        'Besha’a tova et mazal tov !',
        'Que votre route à deux soit douce et sûre.',
        'Nous vous souhaitons une vie de bonheur paisible.',
        'Toujours ensemble, dans le bien et en bonne santé.'
      ]],
      ['maatafa', 'Pour l’enveloppe et le chèque', [
        'Pour le jour de votre mariage, une petite contribution à la construction du foyer. Que la parnassa soit abondante et digne.',
        'Ci-joint un petit quelque chose pour la bouilloire, le frigo ou ce que vous voudrez. Les vœux, eux, ne s’échangent pas.',
        'Que ce soit la première brique sur mille de votre maison. Mazal tov !',
        'Recevez-le avec affection, et servez-vous-en pour quelque chose qui vous fera sourire tous les deux.',
        'Le cadeau finira en courses, et nous espérons que la joie, elle, ne finira jamais.',
        'Au nouveau couple : un peu de notre part, et beaucoup de bénédictions du Ciel.',
        'Que l’argent ne manque jamais, et que la paix abonde encore plus.',
        'Avec l’enveloppe vient une prière : que rien ne vous manque, et que vous sachiez vous réjouir de ce que vous avez.'
      ]],
      ['mishpacha', 'De la part de la famille', [
        'Depuis l’enfance, nous attendions de vous voir dans cette joie. Maintenant qu’elle est là, nos cœurs débordent.',
        'Bienvenue à chacun dans la famille de l’autre. Désormais, bien plus de gens veillent sur vous.',
        'Poursuivez le bien que les deux foyers vous ont donné, et ajoutez-y quelque chose qui ne soit qu’à vous.',
        'Grand-mère disait : un bon foyer se construit avec de petites concessions. Qu’elles vous soient faciles.',
        'Frère, sœur, cousins et tous les autres dansent pour vous jusqu’à ce que leurs jambes demandent grâce.',
        'Notre table de Chabbat s’est agrandie d’une chaise, et notre cœur de plusieurs tailles. Mazal tov !',
        'Nous vous avons vus ensemble et nous avons tout de suite compris : c’est la bonne. Que cette évidence vous accompagne toute la vie.',
        'Notre porte vous est ouverte, même sans prévenir, même avec le linge sale.'
      ]],
      ['chaverim', 'Des amis, des collègues et des voisins', [
        'Du bureau d’à côté jusqu’à ta houppa, quel joyeux saut. Mazal tov !',
        'Chers voisins, toute la cage d’escalier se réjouit avec vous. Que votre maison soit paisible et qu’on n’en entende que des chants.',
        'Toute l’équipe vous souhaite des réunions courtes au travail et de longs repas à la maison.',
        'Notre ami est marié ! Nous n’appellerons plus à une heure du matin. Probablement.',
        'Nous t’avons vu chercher, attendre et espérer. Quel bonheur de te voir trouver.',
        'Nous avons perdu une colocataire et gagné un mariage. Excellente affaire.',
        'Sachez vous écouter, vous complimenter et rire ensemble, comme nous vous connaissons.',
        'Nous sommes du côté des danses. Vous, du côté du bonheur. On se retrouve au milieu.'
      ]],
      ['mekorot', 'Avec un verset', [
        '« קול ששון וקול שמחה קול חתן וקול כלה » (Jérémie 33, 11). Que ces voix résonnent dans votre maison.',
        '« וארשתיך לי לעולם » (Osée 2, 21). Que votre lien soit pour toujours.',
        '« ומשוש חתן על כלה ישיש עליך אלהיך » (Isaïe 62, 5). Réjouissez-vous ainsi l’un de l’autre.',
        '« טובים השנים מן האחד » (Ecclésiaste 4, 9). Et désormais, vous êtes deux.',
        '« את היי לאלפי רבבה » (Genèse 24, 60). Une bénédiction pour la mariée et pour la descendance.',
        '« יתן יי את האשה הבאה אל ביתך כרחל וכלאה » (Ruth 4, 11). Puissiez-vous construire un foyer en Israël.',
        '« מצא אשה מצא טוב » (Proverbes 18, 22). Heureux le marié, et heureuse la mariée qui a un mari qui le sait.',
        '« מים רבים לא יוכלו לכבות את האהבה » (Cantique des cantiques 8, 7). Un petit feu que l’on entretient ne s’éteint pas.',
        '« יברכך יי וישמרך » (Nombres 6, 24). Et qu’Il vous accorde la paix partout où vous irez.'
      ]]
    ]
  };

  var TRAITS = [
    ['makshiva', 'À l’écoute', 'Et merci pour ton oreille, qui ne se fatigue jamais.'],
    ['matzchika', 'Drôle', 'Et continue à me faire rire aux moments les moins appropriés.'],
    ['ozeret', 'Toujours prête à aider', 'Que toute l’aide que tu as distribuée te revienne, avec un supplément.'],
    ['mashkiana', 'Appliquée', 'Tout le soin que tu mets dans les petits détails ne m’échappe pas.'],
    ['optimit', 'Optimiste', 'Ton regard bienveillant est contagieux, et je l’ai attrapé avec joie.'],
    ['chachama', 'Sage', 'Et que ta sagesse continue d’éclairer aussi mon chemin.']
  ];

  var COMPLIMENTS = {
    'א': ['אהובה', 'אצילית', 'אמיצה'], 'ב': ['ברוכה', 'בטוחה בדרכה', 'בעלת לב רחב'], 'ג': ['גיבורה', 'גאווה של הבית', 'גומלת חסד'],
    'ד': ['דואגת', 'דייקנית', 'דוברת אמת'], 'ה': ['הגונה', 'הרמונית', 'הלב של הבית'], 'ו': ['ותרנית', 'ורד בגינה', 'ואין כמוה'],
    'ז': ['זוהרת', 'זריזה למצוות', 'זהב טהור'], 'ח': ['חכמה', 'חרוצה', 'חייכנית'], 'ט': ['טובת לב', 'טהורה', 'טעם של שמחה'],
    'י': ['ישרה', 'יצירתית', 'יקרה מפז'], 'כ': ['כנה', 'כישרונית', 'כובשת לבבות'], 'ל': ['לבבית', 'לומדת מכל אדם', 'לא מוותרת'],
    'מ': ['מתוקה', 'מאירת פנים', 'מסורה'], 'נ': ['נדיבה', 'נעימה', 'נאמנה'], 'ס': ['סבלנית', 'סקרנית', 'סולחת'],
    'ע': ['עדינה', 'עצמאית', 'עליזה'], 'פ': ['פיקחית', 'פורחת', 'פותחת דלתות'], 'צ': ['צנועה', 'צוחקת', 'צלולה במחשבה'],
    'ק': ['קשובה', 'קורנת', 'קלת רגליים'], 'ר': ['רגישה', 'רחומה', 'רבת חסד'], 'ש': ['שמחה', 'שקדנית', 'שופעת אור'],
    'ת': ['תמימה', 'תוססת', 'תומכת']
  };

  var VERSES = [
    'אשת חיל מי ימצא ורחק מפנינים מכרה', 'בטח בה לב בעלה ושלל לא יחסר', 'גמלתהו טוב ולא רע כל ימי חייה', 'דרשה צמר ופשתים ותעש בחפץ כפיה',
    'היתה כאניות סוחר ממרחק תביא לחמה', 'ותקם בעוד לילה ותתן טרף לביתה וחק לנערתיה', 'זממה שדה ותקחהו מפרי כפיה נטעה כרם', 'חגרה בעוז מתניה ותאמץ זרועתיה',
    'טעמה כי טוב סחרה לא יכבה בלילה נרה', 'ידיה שלחה בכישור וכפיה תמכו פלך', 'כפה פרשה לעני וידיה שלחה לאביון', 'לא תירא לביתה משלג כי כל ביתה לבש שנים',
    'מרבדים עשתה לה שש וארגמן לבושה', 'נודע בשערים בעלה בשבתו עם זקני ארץ', 'סדין עשתה ותמכר וחגור נתנה לכנעני', 'עז והדר לבושה ותשחק ליום אחרון',
    'פיה פתחה בחכמה ותורת חסד על לשונה', 'צופיה הליכות ביתה ולחם עצלות לא תאכל', 'קמו בניה ויאשרוה בעלה ויהללה', 'רבות בנות עשו חיל ואת עלית על כלנה',
    'שקר החן והבל היפי אשה יראת יי היא תתהלל', 'תנו לה מפרי ידיה ויהללוה בשערים מעשיה'
  ];
  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var PSUK_NUM = ['י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'יח', 'יט', 'כ', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל', 'לא'];

  function letters(name) {
    var out = [];
    String(name || '').split('').forEach(function (c) {
      c = FINALS[c] || c;
      if (ABC.indexOf(c) >= 0) out.push(c);
    });
    return out;
  }
  function nameVerses(name) {
    return letters(name).map(function (c) {
      var i = ABC.indexOf(c);
      return { letter: c, text: VERSES[i], ref: 'Proverbes 31, ' + PSUK_NUM[i] };
    });
  }
  function acrostic(name) {
    var seen = {};
    return letters(name).map(function (c) {
      var n = seen[c] || 0; seen[c] = n + 1;
      return { letter: c, word: COMPLIMENTS[c][n % 3] };
    });
  }
  function pool(kind, style) {
    var cats = DATA[kind];
    for (var i = 0; i < cats.length; i++) if (cats[i][0] === style) return cats[i][2];
    return cats[0][2];
  }
  function cleanAge(v) {
    var n = parseInt(v, 10);
    return n > 0 && n <= 120 ? n : 0;
  }
  function words(t) { return (String(t).match(/\S+/g) || []).length; }

  /* o: {style, i, name, age, traits:[], verses, acro, from, chatan, kala} */
  function compose(kind, o) {
    var list = pool(kind, o.style), body = list[((o.i || 0) % list.length + list.length) % list.length];
    var name = String(o.name || '').trim(), age = cleanAge(o.age), lines = [];
    if (kind === 'chatuna') {
      var a = String(o.chatan || '').trim(), b = String(o.kala || '').trim();
      lines.push(a && b ? a + ' et ' + b + ', chers amis,' : 'Aux mariés,');
      lines.push(body);
      var from = String(o.from || '').trim();
      if (from) lines.push('Avec affection, ' + from);
      return lines.join('\n');
    }
    var head = { chavera: ['', ', ma chère,', 'Chère amie,'], isha: ['', ', ma chérie,', 'Ma chère femme,'], bat: ['', ', notre chérie,', 'Notre chère fille,'] }[kind];
    lines.push(name ? name + head[1] : head[2]);
    if (age) lines.push(age === 1 ? 'Mazal tov pour ton premier anniversaire !' : 'Mazal tov pour tes ' + age + ' ans !');
    lines.push(body);
    if (kind === 'chavera') (o.traits || []).forEach(function (k) {
      TRAITS.forEach(function (t) { if (t[0] === k) lines.push(t[2]); });
    });
    if (kind === 'isha' && o.verses) nameVerses(name).forEach(function (v) { lines.push(v.letter + ' – "' + v.text + '" (' + v.ref + ')'); });
    if (kind === 'bat') {
      if (o.acro) acrostic(name).forEach(function (x) { lines.push(x.letter + ' – ' + x.word); });
      var sign = { both: 'Avec tout notre amour, maman et papa', ima: 'Avec tout mon amour, maman', aba: 'Avec tout mon amour, papa', mishpacha: 'Avec amour, toute la famille' }[o.from];
      if (sign) lines.push(sign);
    }
    return lines.join('\n');
  }
  function waUrl(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  var api = { DATA: DATA, TRAITS: TRAITS, COMPLIMENTS: COMPLIMENTS, VERSES: VERSES, compose: compose, nameVerses: nameVerses, acrostic: acrostic, words: words, waUrl: waUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="chavera"],[data-g46="isha"],[data-g46="bat"],[data-g46="chatuna"]');
  if (!box) return;
  var kind = box.getAttribute('data-g46');
  function $(n) { return box.querySelector('[data-g46-' + n + ']'); }
  function val(n) { var el = $(n); return el ? el.value : ''; }
  function on(n) { var el = $(n); return !!(el && el.checked); }
  var pressed = box.querySelector('[data-g46-style][aria-pressed=true]');
  var style = pressed ? pressed.getAttribute('data-g46-style') : DATA[kind][0][0], idx = 0;
  var traits = Array.prototype.map.call(box.querySelectorAll('[data-g46-trait][aria-pressed=true]'), function (b) { return b.getAttribute('data-g46-trait'); });
  var out = $('out'), wa = $('send');

  function run() {
    var o = { style: style, i: idx, name: val('name'), age: val('age'), traits: traits, verses: on('verses'), acro: on('acro'),
      from: val('from'), chatan: val('chatan'), kala: val('kala') };
    var text = compose(kind, o);
    out.textContent = text;
    wa.href = waUrl(text);
    var box2 = $('extra');
    if (box2 && kind === 'isha') fill(box2, nameVerses(o.name).map(function (v) { return [v.letter, v.text + ' (' + v.ref + ')']; }));
    if (box2 && kind === 'bat') fill(box2, acrostic(o.name).map(function (x) { return [x.letter, x.word]; }));
    var meter = $('meter');
    if (meter) {
      var n = words(text);
      meter.textContent = n + ' mots · ' + (n <= 12 ? 'Tient sur un petit mot ou sur un chèque' : n <= 25 ? 'Tient à l’aise sur une carte de vœux' : 'Convient à une page de vœux ou à un message');
    }
  }
  function fill(el, rows) {
    el.textContent = '';
    rows.forEach(function (r) {
      var li = document.createElement('li'), b = document.createElement('b');
      b.textContent = r[0] + ' – ';
      li.appendChild(b); li.appendChild(document.createTextNode(r[1]));
      el.appendChild(li);
    });
    if (!rows.length) { var li = document.createElement('li'); li.textContent = 'Écrivez un prénom en hébreu et les lignes apparaîtront ici.'; el.appendChild(li); }
  }
  function each(sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), fn); }

  each('[data-g46-style]', function (b) {
    b.addEventListener('click', function () {
      style = b.getAttribute('data-g46-style'); idx = 0;
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      run();
    });
  });
  each('[data-g46-trait]', function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-g46-trait'), at = traits.indexOf(k);
      if (at >= 0) traits.splice(at, 1); else traits.push(k);
      b.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
      run();
    });
  });
  each('input,select', function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  $('next').addEventListener('click', function () { idx++; run(); });

  function copy(text, btn) {
    if (root.kelimCopy) root.kelimCopy(text, btn, 'Copié ✓');
    else if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copié ✓'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g46-copy]');
    if (b) {
      var holder = b.closest('[data-g46-item]');
      copy(holder ? holder.querySelector('p').textContent : out.textContent, b);
      return;
    }
    var s = e.target.closest('[data-g46-use]');
    if (s) {
      /* לקחת ברכה מהרשימה אל המחולל, עם השם */
      style = s.getAttribute('data-g46-use'); idx = +s.getAttribute('data-g46-i');
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-g46-style') === style ? 'true' : 'false'); });
      run();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  run();
})(typeof window !== 'undefined' ? window : this);
