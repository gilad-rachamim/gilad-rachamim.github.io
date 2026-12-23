/* גל 46, קבוצה c: משפטים לחיים, שמות של כוח, חידון חברות. ללא שרת וללא ספריות. */
(function (root) {
  'use strict';

  var QUOTES = [["איזהו חכם? הלומד מכל אדם","l","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו גבור? הכובש את יצרו","m","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו עשיר? השמח בחלקו","s","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו מכובד? המכבד את הבריות","c","Avot 4, 1","Pirkei_Avot_4.1"],
  ["אם אין אני לי, מי לי? וכשאני לעצמי, מה אני? ואם לא עכשיו, אימתי?","a","Avot 1, 14","Pirkei_Avot_1.14"],
  ["אמור מעט ועשה הרבה","a","Avot 1, 15","Pirkei_Avot_1.15"],
  ["והוי מקבל את כל האדם בסבר פנים יפות","c","Avot 1, 15","Pirkei_Avot_1.15"],
  ["עשה לך רב, וקנה לך חבר, והוי דן את כל האדם לכף זכות","c","Avot 1, 6","Pirkei_Avot_1.6"],
  ["על שלשה דברים העולם עומד: על התורה ועל העבודה ועל גמילות חסדים","e","Avot 1, 2","Pirkei_Avot_1.2"],
  ["יהי ביתך פתוח לרוחה","f","Avot 1, 5","Pirkei_Avot_1.5"],
  ["הוי מתלמידיו של אהרן, אוהב שלום ורודף שלום","c","Avot 1, 12","Pirkei_Avot_1.12"],
  ["ולא מצאתי לגוף טוב אלא שתיקה","d","Avot 1, 17","Pirkei_Avot_1.17"],
  ["ולא המדרש הוא העיקר, אלא המעשה","a","Avot 1, 17","Pirkei_Avot_1.17"],
  ["אל תדין את חברך עד שתגיע למקומו","c","Avot 2, 4","Pirkei_Avot_2.4"],
  ["ובמקום שאין אנשים, השתדל להיות איש","m","Avot 2, 5","Pirkei_Avot_2.5"],
  ["מרבה תורה, מרבה חיים","l","Avot 2, 7","Pirkei_Avot_2.7"],
  ["יהי ממון חברך חביב עליך כשלך","c","Avot 2, 12","Pirkei_Avot_2.12"],
  ["לא עליך המלאכה לגמור, ולא אתה בן חורין לבטל ממנה","a","Avot 2, 16","Pirkei_Avot_2.16"],
  ["סיג לחכמה, שתיקה","d","Avot 3, 13","Pirkei_Avot_3.13"],
  ["אם אין דרך ארץ, אין תורה","m","Avot 3, 17","Pirkei_Avot_3.17"],
  ["חביב אדם שנברא בצלם","e","Avot 3, 14","Pirkei_Avot_3.14"],
  ["הוי זנב לאריות, ואל תהי ראש לשועלים","m","Avot 4, 15","Pirkei_Avot_4.15"],
  ["אל תסתכל בקנקן, אלא במה שיש בו","m","Avot 4, 20","Pirkei_Avot_4.20"],
  ["הביישן למד ולא הקפדן מלמד","l","Avot 2, 5","Pirkei_Avot_2.5"],
  ["יהי כבוד חברך חביב עליך כשלך","c","Avot 2, 10","Pirkei_Avot_2.10"],
  ["לפום צערא אגרא","a","Avot 5, 23","Pirkei_Avot_5.23"],
  ["הפך בה והפך בה, דכלא בה","l","Avot 5, 22","Pirkei_Avot_5.22"],
  ["מענה רך ישיב חמה","d","Proverbes 15, 1","Proverbs_15.1"],
  ["לב שמח ייטיב גהה","s","Proverbes 17, 22","Proverbs_17.22"],
  ["בכל עת אהב הרע, ואח לצרה יולד","c","Proverbes 17, 17","Proverbs_17.17"],
  ["מות וחיים ביד לשון","d","Proverbes 18, 21","Proverbs_18.21"],
  ["כי שבע יפול צדיק וקם","t","Proverbes 24, 16","Proverbs_24.16"],
  ["חנך לנער על פי דרכו","f","Proverbes 22, 6","Proverbs_22.6"],
  ["נבחר שם מעשר רב","m","Proverbes 22, 1","Proverbs_22.1"],
  ["בטח אל ה' בכל לבך, ואל בינתך אל תשען","e","Proverbes 3, 5","Proverbs_3.5"],
  ["בכל דרכיך דעהו, והוא יישר ארחתיך","e","Proverbes 3, 6","Proverbs_3.6"],
  ["לך אל נמלה עצל, ראה דרכיה וחכם","a","Proverbes 6, 6","Proverbs_6.6"],
  ["ראשית חכמה קנה חכמה","l","Proverbes 4, 7","Proverbs_4.7"],
  ["מכל משמר נצר לבך, כי ממנו תוצאות חיים","m","Proverbes 4, 23","Proverbs_4.23"],
  ["שמע בני מוסר אביך, ואל תטש תורת אמך","f","Proverbes 1, 8","Proverbs_1.8"],
  ["עטרת זקנים בני בנים, ותפארת בנים אבותם","f","Proverbes 17, 6","Proverbs_17.6"],
  ["אשת חיל מי ימצא","f","Proverbes 31, 10","Proverbs_31.10"],
  ["חכמת נשים בנתה ביתה","f","Proverbes 14, 1","Proverbs_14.1"],
  ["טוב ארחת ירק ואהבה שם, משור אבוס ושנאה בו","f","Proverbes 15, 17","Proverbs_15.17"],
  ["לפני שבר גאון","m","Proverbes 16, 18","Proverbs_16.18"],
  ["טוב ארך אפים מגבור","m","Proverbes 16, 32","Proverbs_16.32"],
  ["גל אל ה' מעשיך, ויכנו מחשבתיך","e","Proverbes 16, 3","Proverbs_16.3"],
  ["דאגה בלב איש ישחנה, ודבר טוב ישמחנה","c","Proverbes 12, 25","Proverbs_12.25"],
  ["שפת אמת תכון לעד","d","Proverbes 12, 19","Proverbs_12.19"],
  ["הולך את חכמים יחכם","l","Proverbes 13, 20","Proverbs_13.20"],
  ["תוחלת ממשכה מחלה לב, ועץ חיים תאוה באה","t","Proverbes 13, 12","Proverbs_13.12"],
  ["לב שמח ייטב פנים","s","Proverbes 15, 13","Proverbs_15.13"],
  ["נפש ברכה תדשן, ומרוה גם הוא יורא","c","Proverbes 11, 25","Proverbs_11.25"],
  ["ברזל בברזל יחד, ואיש יחד פני רעהו","c","Proverbes 27, 17","Proverbs_27.17"],
  ["יהללך זר ולא פיך","m","Proverbes 27, 2","Proverbs_27.2"],
  ["שמר פיו ולשונו, שמר מצרות נפשו","d","Proverbes 21, 23","Proverbs_21.23"],
  ["לכל זמן, ועת לכל חפץ תחת השמים","t","Ecclésiaste 3, 1","Ecclesiastes_3.1"],
  ["טובים השנים מן האחד","c","Ecclésiaste 4, 9","Ecclesiastes_4.9"],
  ["והחוט המשלש לא במהרה ינתק","f","Ecclésiaste 4, 12","Ecclesiastes_4.12"],
  ["טוב אחרית דבר מראשיתו","t","Ecclésiaste 7, 8","Ecclesiastes_7.8"],
  ["שלח לחמך על פני המים, כי ברב הימים תמצאנו","c","Ecclésiaste 11, 1","Ecclesiastes_11.1"],
  ["בבקר זרע את זרעך, ולערב אל תנח ידך","a","Ecclésiaste 11, 6","Ecclesiastes_11.6"],
  ["טוב מלא כף נחת ממלא חפנים עמל ורעות רוח","s","Ecclésiaste 4, 6","Ecclesiastes_4.6"],
  ["דברי חכמים בנחת נשמעים","d","Ecclésiaste 9, 17","Ecclesiastes_9.17"],
  ["כל אשר תמצא ידך לעשות בכחך עשה","a","Ecclésiaste 9, 10","Ecclesiastes_9.10"],
  ["עבדו את יי בשמחה","s","Psaumes 100, 2","Psalms_100.2"],
  ["הזרעים בדמעה ברנה יקצרו","t","Psaumes 126, 5","Psalms_126.5"],
  ["בערב ילין בכי ולבקר רנה","t","Psaumes 30, 6","Psalms_30.6"],
  ["קוה אל יי, חזק ויאמץ לבך","t","Psaumes 27, 14","Psalms_27.14"],
  ["השלך על ה' יהבך והוא יכלכלך","e","Psaumes 55, 23","Psalms_55.23"],
  ["גם כי אלך בגיא צלמות לא אירא רע כי אתה עמדי","t","Psaumes 23, 4","Psalms_23.4"],
  ["סור מרע ועשה טוב, בקש שלום ורדפהו","m","Psaumes 34, 15","Psalms_34.15"],
  ["נצר לשונך מרע ושפתיך מדבר מרמה","d","Psaumes 34, 14","Psalms_34.14"],
  ["זה היום עשה יי, נגילה ונשמחה בו","s","Psaumes 118, 24","Psalms_118.24"],
  ["מן המצר קראתי יה, ענני במרחב יה","e","Psaumes 118, 5","Psalms_118.5"],
  ["אשא עיני אל ההרים, מאין יבא עזרי","e","Psaumes 121, 1","Psalms_121.1"],
  ["עולם חסד יבנה","c","Psaumes 89, 3","Psalms_89.3"],
  ["ואהבת לרעך כמוך","c","Lévitique 19, 18","Leviticus_19.18"],
  ["צדק צדק תרדף","m","Deutéronome 16, 20","Deuteronomy_16.20"],
  ["חזק ואמץ, אל תערץ ואל תחת","t","Josué 1, 9","Joshua_1.9"],
  ["וקוי יי יחליפו כח","t","Isaïe 40, 31","Isaiah_40.31"],
  ["הגיד לך אדם מה טוב","m","Michée 6, 8","Micah_6.8"],
  ["כל ישראל ערבים זה בזה","c","Chevouot 39a","Shevuot_39a"],
  ["יגעתי ומצאתי, תאמין","a","Méguila 6b","Megillah_6b"],
  ["תפסת מרובה לא תפסת, תפסת מועט תפסת","a","Yoma 80a","Yoma_80a"],
  ["גם זו לטובה","e","Taanit 21a","Taanit_21a"],
  ["כל דעביד רחמנא לטב עביד","e","Berakhot 60b","Berakhot_60b"],
  ["ומתלמידי יותר מכולן","l","Taanit 7a","Taanit_7a"],
  ["דעלך סני לחברך לא תעביד","c","Chabbat 31a","Shabbat_31a"],
  ["או חברותא או מיתותא","c","Taanit 23a","Taanit_23a"],
  ["יותר ממה שהעגל רוצה לינק פרה רוצה להניק","f","Pessahim 112a","Pesachim_112a"],
  ["טוב שם משמן טוב","m","Ecclésiaste 7, 1","Ecclesiastes_7.1"],
  ["Celui qui croit que tout ne dépend pas de lui dort mieux la nuit.","e"],
  ["Une courte prière le matin change la couleur de toute la journée.","e"],
  ["Même quand le chemin n’est pas clair, on peut faire le pas suivant avec foi.","e"],
  ["Remercier pour les petites choses prépare le cœur à recevoir les grandes.","e"],
  ["L’effort est entre nos mains, et le résultat entre des mains meilleures que les nôtres.","e"],
  ["Toute porte qui s’est fermée n’était pas forcément la nôtre.","e"],
  ["La foi n’est pas l’absence de questions, mais la décision de continuer à avancer avec elles.","e"],
  ["Qui compte ses bénédictions découvre que la liste est longue.","e"],
  ["La joie n’attend pas que tout s’arrange : elle aide les choses à s’arranger.","s"],
  ["Un sourire à la maison vaut mieux que dix remarques.","s"],
  ["Le bonheur, c’est savoir savourer une tasse de thé avant qu’elle refroidisse.","s"],
  ["Qui se compare aux autres perd ce qu’il a.","s"],
  ["Le repos n’est pas du temps perdu, il fait partie du travail.","s"],
  ["Parfois, le plus beau moment de la journée est une conversation sans téléphone à la main.","s"],
  ["Ne remettez pas la joie au jour où vous aurez le temps.","s"],
  ["Un cœur apaisé voit des solutions qu’un cœur tendu laisse passer.","s"],
  ["Un grand homme est celui auprès de qui les autres se sentent grands.","m"],
  ["L’honnêteté se mesure justement quand personne ne vérifie.","m"],
  ["Demander pardon ne diminue pas, cela fait de la place.","m"],
  ["L’humilité, c’est connaître sa force sans la proclamer.","m"],
  ["Une bonne qualité s’acquiert dans les petites occasions, pas dans les grands discours.","m"],
  ["Qui reconnaît son erreur a déjà commencé à la réparer.","m"],
  ["La colère passe vite, mais les mots dits en colère restent.","m"],
  ["Mieux vaut avoir raison avec calme qu’avec des cris.","m"],
  ["Avant de parler de quelqu’un, imaginez qu’il se tient derrière vous.","d"],
  ["Un mot gentil ne coûte rien et se garde des années.","d"],
  ["Écouter jusqu’au bout est un cadeau que peu de gens offrent.","d"],
  ["Un message écrit sous la colère gagne à attendre jusqu’au matin.","d"],
  ["Toute vérité n’est pas bonne à dire, mais tout ce qu’on dit doit être vrai.","d"],
  ["Une question sincère ouvre des cœurs qu’un conseil trop rapide referme.","d"],
  ["Un silence au bon endroit est une réponse complète.","d"],
  ["Un compliment précis vaut mieux que dix compliments vagues.","d"],
  ["Celui qui pose une question paraît naïf un instant et comprend pour toute la vie.","l"],
  ["Une page par jour fait un livre à la fin du mois.","l"],
  ["Une erreur dont on a tiré la leçon est un cours payé qui n’a pas été perdu.","l"],
  ["Enseigner aux autres est le meilleur moyen de découvrir ce que l’on n’a pas encore compris.","l"],
  ["La curiosité est la clé, et la persévérance est la main qui la tourne.","l"],
  ["Il n’y a pas d’âge trop tardif pour commencer à apprendre quelque chose de bon.","l"],
  ["La sagesse, c’est aussi savoir de qui ne pas prendre conseil.","l"],
  ["Une étude courte et régulière construit davantage qu’un grand effort ponctuel.","l"],
  ["Un petit début aujourd’hui vaut mieux qu’un plan parfait pour l’an prochain.","a"],
  ["Qui attend l’envie découvre que l’envie attend l’action.","a"],
  ["On gravit une grande montagne à petits pas.","a"],
  ["Une tâche remise à plus tard pèse plus lourd qu’une tâche accomplie.","a"],
  ["Une régularité tranquille l’emporte sur un enthousiasme bruyant.","a"],
  ["Terminer une chose vaut mieux qu’en commencer cinq.","a"],
  ["Même un jour de faiblesse, on peut faire quelque chose de petit.","a"],
  ["La réussite de demain se prépare dans les habitudes d’aujourd’hui.","a"],
  ["Un vrai ami se réjouit de votre réussite comme si c’était la sienne.","c"],
  ["L’aide donnée sans bruit s’entend le plus fort dans le cœur.","c"],
  ["Celui qui pense à demander comment vous allez, et attend la réponse, veille sur vous.","c"],
  ["Un petit geste à temps vaut mieux qu’un grand cadeau en retard.","c"],
  ["Parfois, tout ce qu’il faut, c’est quelqu’un assis à vos côtés en silence.","c"],
  ["Un seul appel à une personne seule peut la porter toute une semaine.","c"],
  ["L’amitié se construit dans les moments ordinaires, pas seulement lors des événements.","c"],
  ["Donnez aux gens une seconde chance, vous aussi en avez reçu une.","c"],
  ["Les enfants oublient ce que nous avons dit, mais se souviennent de ce qu’ils ont ressenti près de nous.","f"],
  ["Un foyer chaleureux se mesure à la patience, pas à la taille du salon.","f"],
  ["Une seule table de Chabbat peut rassembler toute une semaine de dispersion.","f"],
  ["Dites merci aux vôtres, même pour ce qui paraît évident.","f"],
  ["L’éducation, c’est d’abord l’exemple, ensuite l’explication.","f"],
  ["Les parents n’ont pas à être parfaits, ils ont à être présents.","f"],
  ["La paix du foyer commence par une petite concession que personne ne remarque.","f"],
  ["Grand-père et grand-mère sont un livre à lire tant qu’il est ouvert.","f"],
  ["Même la nuit la plus longue s’achève dans la lumière.","t"],
  ["Un jour difficile n’est pas une vie difficile.","t"],
  ["On a le droit de se reposer en chemin, pourvu qu’on n’oublie pas où l’on va.","t"],
  ["Demander de l’aide est un courage, pas une faiblesse.","t"],
  ["Ce qui semble aujourd’hui une fin se révèle parfois un tournant.","t"],
  ["Une respiration, puis une autre, et l’on traverse la vague.","t"],
  ["Vous êtes plus forts que la pensée qui vous traverse dans un moment de fatigue.","t"],
  ["L’espoir n’a pas besoin d’être grand pour vous porter.","t"]];
  var NAMES = [["Oz","bg","m","d","Force et puissance ; un mot du verset « יי עז לעמו יתן » (Dieu donnera la force à Son peuple)","Psaumes 29, 11","Psalms_29.11"],
  ["Ouzi","b","t","d","« Ma force »","I Chroniques 5, 31","I_Chronicles_5.31"],
  ["Ouziya","b","t","d","Sa force est Dieu","II Rois 15, 13","II_Kings_15.13"],
  ["Ouziel","b","t","d","Ma force est Dieu","Exode 6, 18","Exodus_6.18"],
  ["Eitan","b","t","d","Fort, stable et solide","I Rois 5, 11","I_Kings_5.11"],
  ["Amotz","b","t","d","De la racine א־מ־ץ, force et courage ; père du prophète Isaïe","Isaïe 1, 1","Isaiah_1.1"],
  ["Amatsia","b","t","d","Dieu donne courage et force","II Rois 14, 1","II_Kings_14.1"],
  ["Amtsi","b","t","d","Fort, courageux","I Chroniques 6, 31","I_Chronicles_6.31"],
  ["Amits","b","m","d","Courageux, à l’esprit fort","Amos 2, 16","Amos_2.16"],
  ["Hizkiya","b","t","d","Dieu fortifie","II Rois 18, 1","II_Kings_18.1"],
  ["Yehezkel (Ézéchiel)","b","t","d","Dieu fortifiera","Ézéchiel 1, 3","Ezekiel_1.3"],
  ["Hizki","b","t","d","De la racine ח־ז־ק, la force","I Chroniques 8, 17","I_Chronicles_8.17"],
  ["Gavriel","b","t","d","Ma force est Dieu, l’homme de Dieu héroïque","Daniel 8, 16","Daniel_8.16"],
  ["Guever","b","t","d","Homme fort ; de la même racine que la bravoure","I Rois 4, 19","I_Kings_4.19"],
  ["Guideon (Gédéon)","b","t","s","D’après le juge que l’ange appela « vaillant héros » ; le prénom lui-même vient de la racine ג־ד־ע, abattre et soumettre","Juges 6, 11","Judges_6.11"],
  ["Chimchon (Samson)","b","t","s","D’après le juge réputé pour sa force ; le prénom lui-même est lié au soleil","Juges 13, 24","Judges_13.24"],
  ["Boaz","b","t","s","Beaucoup l’expliquent « bo oz », en lui la force","Ruth 2, 1","Ruth_2.1"],
  ["Otniel","b","t","s","D’après le premier juge, qui sauva Israël ; le sens du prénom est incertain","Juges 3, 9","Judges_3.9"],
  ["Arié","b","m","s","Symbole de bravoure, comme dans la bénédiction « Yehouda est un jeune lion »","Genèse 49, 9","Genesis_49.9"],
  ["Ari","b","m","s","Lion, symbole de bravoure","Amos 3, 12","Amos_3.12"],
  ["Ariel","bg","t","s","Lion de Dieu ; dans la Bible, aussi un surnom de Jérusalem","Esdras 8, 16","Ezra_8.16"],
  ["Kfir","b","m","s","Jeune lion, « les justes sont confiants comme un jeune lion »","Proverbes 28, 1","Proverbs_28.1"],
  ["Lavi","b","m","s","Lion, d’après la bénédiction de Yehouda","Genèse 49, 9","Genesis_49.9"],
  ["Zeev","b","m","s","Animal courageux et fort, d’après la bénédiction de Binyamin","Genèse 49, 27","Genesis_49.27"],
  ["Tsour","b","t","s","Rocher solide ; aussi un nom de Dieu","I Chroniques 8, 30","I_Chronicles_8.30"],
  ["Tsouriel","b","t","s","Dieu est mon rocher","Nombres 3, 35","Numbers_3.35"],
  ["Sela","b","m","s","Pierre solide sur laquelle on peut s’appuyer","Psaumes 18, 3","Psalms_18.3"],
  ["Avir","b","m","d","Fort et puissant ; « le Puissant de Yaakov »","Genèse 49, 24","Genesis_49.24"],
  ["Adir","b","m","d","Grand et d’une grande force","Psaumes 8, 2","Psalms_8.2"],
  ["Eyal","b","m","d","La force ; « כגבר אין איל » signifie comme un homme sans force","Psaumes 88, 5","Psalms_88.5"],
  ["Maoz","bg","m","d","Forteresse et refuge, « Dieu est la forteresse de ma vie »","Psaumes 27, 1","Psalms_27.1"],
  ["Hossen","bg","m","d","Stabilité et résistance","Isaïe 33, 6","Isaiah_33.6"],
  ["Yakhin","b","t","s","Il établira et affermira ; nom d’une colonne du Temple à côté de « Boaz »","I Rois 7, 21","I_Kings_7.21"],
  ["Nahchon","b","t","s","D’après le prince de Yehouda, que nos Sages décrivent sautant le premier dans la mer (Sota 37a)","Nombres 1, 7","Numbers_1.7"],
  ["Avihayil","bg","t","d","Mon père est la force ; prénom d’homme dans la Bible, aussi donné aujourd’hui aux filles","Nombres 3, 35","Numbers_3.35"],
  ["Ouzit","g","m","d","Ma force, au féminin ; « Dieu est ma force et mon chant »","Exode 15, 2","Exodus_15.2"],
  ["Eitana","g","m","d","Forte et stable, féminin d’Eitan","Genèse 49, 24","Genesis_49.24"],
  ["Otsma","g","m","d","Grande force","Isaïe 40, 29","Isaiah_40.29"],
  ["Teouza","g","m","d","Le courage d’oser","Proverbes 21, 22","Proverbs_21.22"],
  ["Amitsa","g","m","d","Courageuse ; la femme de valeur « affermit ses bras »","Proverbes 31, 17","Proverbs_31.17"],
  ["Gavriela","g","m","d","Ma force est Dieu, féminin de Gavriel","Daniel 9, 21","Daniel_9.21"],
  ["Adira","g","m","d","Forte et sublime","Exode 15, 10","Exodus_15.10"],
  ["Ariela","g","m","s","Lionne de Dieu, féminin d’Ariel","Isaïe 29, 1","Isaiah_29.1"],
  ["Levia","g","m","s","La lionne","Ézéchiel 19, 2","Ezekiel_19.2"],
  ["Tsourit","g","m","s","Du mot tsour, rocher","Deutéronome 32, 4","Deuteronomy_32.4"],
  ["Ayala","g","m","s","Biche agile et sûre sur les hauteurs ; « Il égale mes pieds à ceux des biches »","Psaumes 18, 34","Psalms_18.34"],
  ["Devora","g","t","s","D’après la prophétesse qui guida Israël « jusqu’à ce que je me lève, moi Devora »","Juges 5, 7","Judges_5.7"],
  ["Yaël","g","t","s","D’après la femme courageuse du cantique de Devora","Juges 5, 24","Judges_5.24"],
  ["Miriam","g","t","s","D’après la prophétesse qui mena les femmes dans le chant ; le sens du prénom est incertain","Exode 15, 20","Exodus_15.20"],
  ["Esther","g","t","s","D’après la reine qui dit « et si je dois périr, je périrai »","Esther 2, 7","Esther_2.7"]];
  // אין להזיז או למחוק שאלות: המספר הסידורי מקודד בקישורים ששותפו. מוסיפים רק בסוף.
  var QUIZ = [["Le plat qui me fait le plus plaisir",["Pizza","Schnitzel et purée","Sushi","La dafina de Chabbat"]],
  ["Ma boisson du matin",["Café","Thé","Chocolat chaud","Eau"]],
  ["La douceur à laquelle je résiste mal",["Chocolat","Glace","Gâteau au fromage","Bamba et biscuits salés"]],
  ["La saison que je préfère",["L’été","L’hiver","Le printemps","L’automne"]],
  ["La couleur qui m’attire",["Bleu","Vert","Rose","Noir"]],
  ["La fête que j’attends",["Pessah","Souccot","Hanoucca","Pourim"]],
  ["La première chose que je fais le matin",["Modé Ani","Je regarde mon téléphone","Je bois quelque chose","J’appuie sur « snooze »"]],
  ["Pendant mon temps libre, j’adore",["Lire","Me promener","Cuisiner ou pâtisser","Dormir"]],
  ["Les vacances que je choisirais",["Le Nord et les sources","La mer","Jérusalem","Une maison calme, sans programme"]],
  ["L’animal que j’aimerais avoir",["Un chien","Un chat","Des poissons","Aucun animal"]],
  ["La matière que je préférais à l’école",["Le calcul","La Bible","L’anglais","La récréation"]],
  ["Quand je suis en colère, je",["Me tais","Parle vite","Vais me calmer","Ris au bout d’une minute"]],
  ["Quand je suis triste, ce qui m’aide",["Une conversation avec un ami","Rester seul","La musique","Quelque chose de bon à manger"]],
  ["Sur le groupe WhatsApp, je",["Réponds tout de suite","Lis sans rien dire","Envoie des stickers","Coupe les notifications"]],
  ["La ponctualité, chez moi, c’est",["Toujours en avance","À la minute près","Un petit retard","Un retard chic"]],
  ["Ma chambre, en général",["Impeccable","Plutôt rangée","Un tas organisé","Ne demandez pas"]],
  ["Si je gagne une grosse somme, d’abord",["J’épargne","Je prends l’avion","Je donne à la tsedaka","J’achète ou je rénove une maison"]],
  ["La qualité que j’apprécie le plus chez les autres",["La droiture","La générosité","Le sens de l’humour","La patience"]],
  ["Ma petite peur",["Les cafards","Le vide","Parler en public","Le noir"]],
  ["À la table de Chabbat, je",["Chante des zemirot","Dis un mot de Torah","Sers","Me concentre sur le repas"]],
  ["Le loisir que j’aimerais développer",["La musique (instrument)","Le dessin","Le sport","La photo"]],
  ["Un cadeau qui me ferait plaisir",["Un livre","Un vêtement","Une expérience à partager","Une lettre personnelle"]],
  ["Avant un examen ou une tâche importante, je",["Me prépare à l’avance","Révise la dernière nuit","Prie","Stresse"]],
  ["En excursion, je suis celui qui",["Mène avec la carte","Apporte à manger","Prend les photos","Demande quand on arrive"]],
  ["Mon humeur la plupart du temps",["Calme","Énergique","Drôle","Pensive"]],
  ["La chose qu’on ne peut pas me retirer",["Mon téléphone","Mon café","Mon sommeil","Mes amis"]],
  ["Quand on me demande un service",["Je dis oui tout de suite","Je vérifie si c’est possible","Je dis oui puis je vois que je n’ai pas le temps","Je pose plein de questions"]],
  ["Comment je préfère parler",["En face à face","Au téléphone","Par message écrit","Par message vocal"]],
  ["En cuisine, je suis",["Un vrai chef","Capable d’une bonne omelette","L’aide à l’épluchage","Celui qui commande à emporter"]],
  ["L’épice de mon caractère",["Piquant","Sucré","Salé","Un peu de tout"]],
  ["Le livre que j’emporterais dans un lieu isolé",["Les Téhilim","Un roman","Un polar","Un livre documentaire"]],
  ["Le jeu que j’aime",["Les jeux de société","Les jeux de ballon","Les casse-têtes","Les jeux de mots"]],
  ["Pour mon anniversaire, je veux",["Une fête","Un repas en famille","Une excursion","Qu’on n’en fasse pas toute une histoire"]],
  ["Quand je me trompe de chemin",["Je demande aux gens","J’ouvre le GPS","Je continue avec assurance","J’appelle à la maison"]],
  ["Mon heure de pointe",["Tôt le matin","Midi","Le soir","Après minuit"]],
  ["Ce qui me fait rire",["Les jeux de mots","Les imitations","Les petites chutes","Les histoires vécues"]],
  ["Mes courses",["Une liste bien organisée","Ce qui me tombe sous la main","Seulement les promotions","Quelqu’un d’autre s’en charge"]],
  ["Mon rêve",["Une famille heureuse","Ma propre entreprise","Apprendre et progresser","Aider beaucoup de gens"]],
  ["Quand on me fait un compliment",["Je dis merci","Je rougis","Je rends le compliment","Je nie"]],
  ["Ce que je sais le mieux faire",["Écouter","Organiser","Faire rire","Réparer des choses"]],
  ["La musique, pour moi",["Les chants qui touchent l’âme","Des chansons rythmées","Des mélodies calmes","Plutôt le silence"]],
  ["Avant de dormir, je",["Lis le Chema et m’endors","Fais défiler mon téléphone","Lis un livre","Pense au lendemain"]],
  ["Le fruit que je choisis",["La pastèque","La mangue","La pomme","Le raisin"]],
  ["Dans un travail en groupe, je",["Dirige","Exécute","Propose des idées","Encourage"]],
  ["Si j’ai une heure au calme",["Je dors","Je range","J’appelle un ami","J’apprends quelque chose"]],
  ["Ce qui me fait perdre mon calme",["Le bruit","Les retards","Le désordre","Les promesses non tenues"]],
  ["J’économise surtout pour",["Un logement","Un voyage","Une fête de famille","Un jour de pluie"]],
  ["L’amitié, pour moi, c’est avant tout",["La loyauté","S’amuser","L’écoute","L’aide dans les moments difficiles"]]];

  var TOPICS = { e: 'Foi et confiance', s: 'Joie et sérénité', m: 'Bonnes qualités', d: 'Parole et silence', l: 'Étude et sagesse', a: 'Action et persévérance', c: 'Amitié et bonté', f: 'Maison et famille', t: 'Espoir dans les moments difficiles' };
  var SITE = 'https://hakelim.com';

  /* ---------- משפטים ---------- */
  function quoteList(topic, type) {
    return QUOTES.filter(function (q) { return (!topic || q[1] === topic) && (!type || (type === 'src') === !!q[2]); });
  }
  function daily(y, m, d, n) {
    var day = Math.round(Date.UTC(y, m - 1, d) / 864e5);
    return ((day * 37) % n + n) % n;
  }
  function quoteText(q) { return '״' + q[0] + '״' + (q[2] ? ' (' + q[2] + ')' : ''); }
  function wrap(text, max, measure) {
    var lines = [], line = '';
    text.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && measure(t) > max) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---------- שמות ---------- */
  function names(f) {
    return NAMES.filter(function (n) {
      return (!f.sex || n[1].indexOf(f.sex) >= 0) && (!f.era || n[2] === f.era) && (!f.kind || n[3] === f.kind) && (!f.letter || n[0].charAt(0) === f.letter);
    });
  }

  /* ---------- קידוד החידון: 1.<שאלה בבסיס 36, 2 תווים><תשובה>...<שם ב-base64url> ---------- */
  function cleanName(s) {
    return String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
  }
  function encode(name, pairs) {
    var bytes = new TextEncoder().encode(cleanName(name)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return '1.' + pairs.map(function (p) { return ('0' + p[0].toString(36)).slice(-2) + p[1]; }).join('') + '.' +
      btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(s) {
    var m = /^1\.((?:[0-9a-z]{2}[0-3]){3,20})\.([A-Za-z0-9_-]{0,120})$/.exec(String(s || ''));
    if (!m) return null;
    var pairs = [], seen = {};
    for (var i = 0; i < m[1].length; i += 3) {
      var id = parseInt(m[1].substr(i, 2), 36), a = +m[1].charAt(i + 2);
      if (!(id < QUIZ.length) || seen[id]) return null;
      seen[id] = 1; pairs.push([id, a]);
    }
    try {
      var bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      return { name: cleanName(new TextDecoder('utf-8', { fatal: true }).decode(bytes)), pairs: pairs };
    } catch (e) { return null; }
  }
  function score(pairs, given) {
    return pairs.reduce(function (n, p, i) { return n + (given[i] === p[1] ? 1 : 0); }, 0);
  }
  function verdict(s, n) {
    var r = s / n;
    return r === 1 ? 'Parfait ! Vous lisez dans les pensées.' : r >= 0.7 ? 'Amis proches : vous vous connaissez très bien.' : r >= 0.4 ? 'Pas mal du tout, et il y a de quoi discuter.' : 'Il est temps de vous asseoir ensemble autour d’une boisson chaude.';
  }

  var api = { QUOTES: QUOTES, NAMES: NAMES, QUIZ: QUIZ, TOPICS: TOPICS, quoteList: quoteList, daily: daily, quoteText: quoteText, wrap: wrap,
    names: names, cleanName: cleanName, encode: encode, decode: decode, score: score, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="mishpatim"],[data-g46="koach"],[data-g46="chidon"]');
  if (!box) return;
  // הפונקציות המקוריות של הדפדפן, שנשמרו בראש הדף לפני מקצר הקישורים של האתר: כאן שום קישור לא נשלח לשרת
  var nat = root.g46Native || {};
  function $(s) { return box.querySelector('[data-g46-' + s + ']'); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll('[data-g46-' + s + ']')); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, fn, cls) { var b = el('button', text, 'g46-b' + (cls ? ' ' + cls : '')); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function used(how) { try { if (root.toolUsed) root.toolUsed(document.body.getAttribute('data-tool'), { how: how }); } catch (e) {} }
  function done(b, text) {
    var old = b.g46Old || (b.g46Old = b.textContent);
    b.textContent = text; setTimeout(function () { b.textContent = old; }, 2500);
  }
  function legacy(t, b) {
    var a = el('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove(); done(b, ok ? 'Copié ✓' : 'La copie a échoué, sélectionnez et copiez à la main');
  }
  function copy(t, b) {
    if (nat.write) nat.write(t).then(function () { done(b, 'Copié ✓'); }, function () { legacy(t, b); });
    else legacy(t, b);
    used('copy');
  }
  function share(t) {
    used('share');
    var wa = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
    var open = function () { if (!(nat.open || root.open)(wa, '_blank')) location.href = wa; };
    if (nat.share) nat.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') open(); });
    else open();
  }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }

  function mishpatim() {
    var topic = '', type = '', cur, deck = [];
    var out = $('out'), src = $('src'), canvas = $('canvas'), dl = $('dl');
    function today() { var d = new Date(), l = quoteList('', ''); return l[daily(d.getFullYear(), d.getMonth() + 1, d.getDate(), l.length)]; }
    function show(q, label) {
      cur = q;
      out.textContent = '״' + q[0] + '״';
      src.textContent = (label ? label + ' · ' : '') + TOPICS[q[1]] + ' · ';
      if (q[2]) {
        var a = el('a', 'Source : ' + q[2], 'gold'); a.href = 'https://www.sefaria.org.il/' + q[3] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
      } else src.appendChild(document.createTextNode('Phrase originale du site'));
      canvas.hidden = true; dl.hidden = true;
    }
    function next() {
      if (!deck.length) deck = quoteList(topic, type).slice();
      if (deck.length > 1) deck = deck.filter(function (q) { return q !== cur; });
      var i = Math.floor(Math.random() * deck.length);
      show(deck.splice(i, 1)[0]);
    }
    function image() {
      var x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a3fb5'); g.addColorStop(1, '#0a7cff');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff'; x.fillRect(60, 60, W - 120, H - 120);
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      var size = 96, lines;
      do {
        x.font = '800 ' + size + 'px Arial, sans-serif';
        lines = wrap(cur[0], W - 240, function (t) { return x.measureText(t).width; });
        size -= 4;
      } while (lines.length * size * 1.35 > H - 520 && size > 40);
      var lh = size * 1.4, y = H / 2 - (lines.length - 1) * lh / 2 - 30;
      x.fillStyle = '#0b1330';
      lines.forEach(function (l, i) { x.fillText(l, W / 2, y + i * lh); });
      x.fillStyle = '#0a3fb5';
      if (cur[2]) { x.font = '600 46px Arial, sans-serif'; x.fillText(cur[2], W / 2, H - 230); }
      x.font = '700 40px Arial, sans-serif'; x.fillText('hakelim.com', W / 2, H - 130);
      dl.href = canvas.toDataURL('image/png'); canvas.hidden = false; dl.hidden = false;
      used('image');
    }
    all('topic').forEach(function (b) {
      b.addEventListener('click', function () { topic = b.getAttribute('data-g46-topic'); deck = []; press(all('topic'), b); next(); used('topic'); });
    });
    all('type').forEach(function (b) {
      b.addEventListener('click', function () { type = b.getAttribute('data-g46-type'); deck = []; press(all('type'), b); next(); used('type'); });
    });
    $('next').addEventListener('click', function () { next(); used('next'); });
    $('daily').addEventListener('click', function () { show(today(), 'La phrase du jour'); used('daily'); });
    $('copy').addEventListener('click', function () { copy(quoteText(cur), this); });
    $('share').addEventListener('click', function () { share(quoteText(cur) + '\n' + SITE + location.pathname); });
    $('image').addEventListener('click', image);
    show(today(), 'La phrase du jour');
  }

  function koach() {
    var f = { sex: '', era: '', kind: '', letter: '' }, shown = [];
    var list = $('list'), count = $('count'), letters = $('letters');
    function card(n) {
      var d = el('div', undefined, 'g46-name');
      d.appendChild(el('b', n[0]));
      d.appendChild(el('span', n[4]));
      var s = el('small', (n[1] === 'b' ? 'Garçon' : n[1] === 'g' ? 'Fille' : 'Garçon ou fille') + ' · ' + (n[2] === 't' ? 'Prénom de la Bible' : 'Prénom moderne') + ' · ' + (n[3] === 'd' ? 'La force dans le prénom même' : 'Sens symbolique') + ' · ');
      var a = el('a', n[5], 'gold'); a.href = 'https://www.sefaria.org.il/' + n[6] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener';
      s.appendChild(a); d.appendChild(s);
      return d;
    }
    function render() {
      shown = names(f);
      count.textContent = 'Trouvé : ' + shown.length + ' prénoms';
      list.textContent = '';
      shown.forEach(function (n) { list.appendChild(card(n)); });
      if (!shown.length) list.appendChild(el('p', 'Aucun prénom ne correspond à tous les filtres. Retirez-en un et réessayez.'));
    }
    function chips(key) {
      all(key).forEach(function (b) {
        b.addEventListener('click', function () { f[key] = b.getAttribute('data-g46-' + key); press(all(key), b); render(); used(key); });
      });
    }
    var abc = [''].concat('אבגדהוזחטיכלמנסעפצקרשת'.split('').filter(function (l) { return NAMES.some(function (n) { return n[0].charAt(0) === l; }); }));
    letters.textContent = '';
    abc.forEach(function (l) {
      var b = button(l || 'Toutes les lettres', function () {});
      b.setAttribute('data-g46-letter', l); b.setAttribute('aria-pressed', !l); letters.appendChild(b);
    });
    chips('sex'); chips('era'); chips('kind'); chips('letter');
    $('rand').addEventListener('click', function () {
      var p = $('pick'); p.textContent = '';
      if (!shown.length) return;
      p.appendChild(card(shown[Math.floor(Math.random() * shown.length)])); p.hidden = false; used('random');
    });
    $('copy').addEventListener('click', function () {
      copy('Prénoms dont le sens évoque la force :\n' + shown.map(function (n) { return n[0] + ': ' + n[4]; }).join('\n'), this);
    });
    render();
  }

  function chidon() {
    var stage = $('stage'), LEN = 10;
    function options(q, fn) {
      var w = el('div', undefined, 'g46-opts');
      QUIZ[q][1].forEach(function (o, i) { w.appendChild(button(o, function () { fn(i); })); });
      return w;
    }
    function reset(focus) {
      stage.textContent = '';
      if (focus) { stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true }); stage.scrollIntoView({ block: 'nearest' }); }
    }
    function create(focus) {
      var name = '', pairs = [], order = QUIZ.map(function (x, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      function ask() {
        reset(true);
        if (pairs.length === LEN) return finish();
        var q = order[0];
        stage.appendChild(el('p', 'Question ' + (pairs.length + 1) + ' sur ' + LEN + ' : répondez pour vous-même', 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(options(q, function (a) { order.shift(); pairs.push([q, a]); ask(); }));
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Changer de question', function () { order.push(order.shift()); ask(); }));
        stage.appendChild(row);
      }
      function finish() {
        var url = SITE + location.pathname + '#q=' + encode(name, pairs);
        var msg = 'Que savez-vous de ' + (cleanName(name) || 'moi') + ' ? Répondez à mon quiz :\n' + url;
        stage.appendChild(el('p', 'Le quiz est prêt ! Envoyez le lien à vos amis.', 'g46-out'));
        var input = el('input', undefined, 'g46-in g46-link'); input.readOnly = true; input.value = url; input.dir = 'ltr';
        input.setAttribute('aria-label', 'Le lien du quiz'); input.addEventListener('focus', function () { input.select(); });
        stage.appendChild(input);
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Envoyer à des amis', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copier le lien', function () { copy(url, this); }));
        row.appendChild(button('Essayez vous-même', function () { play(decode(encode(name, pairs))); }));
        row.appendChild(button('Nouveau quiz', function () { create(true); }));
        stage.appendChild(row);
        used('create');
      }
      reset(focus);
      stage.appendChild(el('p', 'Vos amis vous connaissent-ils bien ? Écrivez un prénom, répondez à ' + LEN + ' questions et obtenez un lien.', 'g46-note'));
      var label = el('label', 'Comment vous appelez-vous ? (facultatif)', 'g46-f');
      var input = el('input', undefined, 'g46-in'); input.maxLength = 20; input.placeholder = 'Par exemple : Noa'; input.autocomplete = 'off';
      label.appendChild(input); stage.appendChild(label);
      var row = el('div', undefined, 'g46-btns');
      row.appendChild(button('Commencer à créer un quiz', function () { name = input.value; ask(); used('start'); }, 'g46-main'));
      stage.appendChild(row);
      var ex = el('div', undefined, 'g46-ex');
      ex.appendChild(el('p', 'Voici à quoi cela ressemble : ' + QUIZ[0][0]));
      var w = el('div', undefined, 'g46-opts');
      QUIZ[0][1].forEach(function (o, i) { w.appendChild(el('span', o + (i === 3 ? ' ✓' : ''))); });
      ex.appendChild(w); stage.appendChild(ex);
    }
    function play(quiz) {
      var given = [], who = quiz.name || 'la personne qui vous a envoyé le lien';
      function ask() {
        reset(true);
        if (given.length === quiz.pairs.length) return end();
        var q = quiz.pairs[given.length][0];
        stage.appendChild(el('p', 'Que savez-vous de ' + who + ' ? Question ' + (given.length + 1) + ' sur ' + quiz.pairs.length, 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(el('p', 'Quelle est la réponse de ' + who + '?', 'g46-note'));
        stage.appendChild(options(q, function (a) { given.push(a); ask(); }));
      }
      function end() {
        var s = score(quiz.pairs, given), n = quiz.pairs.length;
        stage.appendChild(el('p', 'Votre score : ' + s + ' sur ' + n + ' (' + Math.round(s / n * 100) + '%)', 'g46-out'));
        stage.appendChild(el('p', verdict(s, n), 'g46-note'));
        var ol = el('ol', undefined, 'g46-review');
        quiz.pairs.forEach(function (p, i) {
          var li = el('li');
          li.appendChild(el('b', QUIZ[p[0]][0]));
          li.appendChild(el('span', (given[i] === p[1] ? '✓ Vous avez trouvé : ' : '✗ Vous avez répondu : ' + QUIZ[p[0]][1][given[i]] + '. La bonne réponse : ') + QUIZ[p[0]][1][p[1]]));
          ol.appendChild(li);
        });
        stage.appendChild(ol);
        var msg = 'J’ai obtenu ' + s + ' sur ' + n + ' au quiz d’amitié' + (quiz.name ? ' de ' + quiz.name : '') + ' !\nCréez aussi votre quiz : ' + SITE + location.pathname;
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Envoyer le score', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copier le score', function () { copy(msg, this); }));
        row.appendChild(button('Créez votre propre quiz', function () { history.replaceState(null, '', location.pathname); create(true); }));
        stage.appendChild(row);
        used('finish');
      }
      ask();
    }
    function load() {
      var raw = history.state && history.state.g46q;
      if (location.hash.indexOf('#q=') === 0) { raw = location.hash.slice(3); history.replaceState({ g46q: raw }, '', location.pathname + location.search); }
      if (!raw) return create(false);
      var quiz = decode(raw);
      if (quiz) return play(quiz);
      create(false);
      stage.insertBefore(el('p', 'Le lien du quiz est abîmé ou incomplet. Demandez qu’on vous le renvoie, ou créez un nouveau quiz.', 'g46-out'), stage.firstChild);
    }
    window.addEventListener('hashchange', function () { if (location.hash.indexOf('#q=') === 0) load(); });
    load();
  }

  var kind = box.getAttribute('data-g46');
  if (kind === 'mishpatim') mishpatim(); else if (kind === 'koach') koach(); else chidon();
})(typeof window !== 'undefined' ? window : this);
