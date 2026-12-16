/* אני לא רובוט: תוכן הצעדים לפי מכשיר ומצב, במקום אחד. משמש את הדף (assets/negishut-robot.js)
   ואת קו הטלפון (tools/phone-worker). כל עובדה כאן נבדקה מול דפי העזרה הרשמיים של גוגל, אפל, hCaptcha ו-Cloudflare
   (ראו הסימון "נבדק לאחרונה" בדף /kelim/negishut/ani-lo-robot/). לא נוגעים בנוסח בלי לבדוק מחדש מול המקור.
   עובד בדפדפן (window.NegishutRobotCore) וב-node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NegishutRobotCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LANG = typeof document !== 'undefined' && document.documentElement.lang === 'fr' ? 'fr' : 'he';
  function T(o) { return o[LANG] || o.he; }
  var DEV = {
    win: T({ he: 'מחשב Windows', fr: 'ordinateur Windows' }), mac: T({ he: 'מחשב Mac', fr: 'ordinateur Mac' }), ios: T({ he: 'אייפון או אייפד', fr: 'iPhone ou iPad' }), and: T({ he: 'טלפון אנדרואיד', fr: 'téléphone Android' })
  };
  var SR = {
    win: T({ he: 'בקורא המסך (NVDA או JAWS)', fr: 'avec votre lecteur d\'écran (NVDA ou JAWS)' }),
    mac: T({ he: 'ב-VoiceOver', fr: 'avec VoiceOver' }),
    ios: T({ he: 'ב-VoiceOver', fr: 'avec VoiceOver' }),
    and: T({ he: 'ב-TalkBack', fr: 'avec TalkBack' })
  };
  var MOVE = {
    win: T({ he: 'מגיעים אליה עם מקש Tab ומסמנים ברווח', fr: 'atteignez-la avec la touche Tab et cochez-la avec Espace' }),
    mac: T({ he: 'מגיעים אליה עם Tab (או עם VO+חץ ימינה) ומסמנים עם VO+רווח', fr: 'atteignez-la avec Tab (ou VO+flèche droite) et cochez-la avec VO+Espace' }),
    ios: T({ he: 'מחליקים ימינה עד שהיא מוקראת ומקישים פעמיים', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' }),
    and: T({ he: 'מחליקים ימינה עד שהיא מוקראת ומקישים פעמיים', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' })
  };
  var TAP = {
    win: T({ he: 'לוחצים Enter או רווח', fr: 'appuyez sur Entrée ou Espace' }),
    mac: T({ he: 'לוחצים VO+רווח', fr: 'appuyez sur VO+Espace' }),
    ios: T({ he: 'מקישים פעמיים', fr: 'touchez deux fois' }),
    and: T({ he: 'מקישים פעמיים', fr: 'touchez deux fois' })
  };

  var APPLE = {
    ios: T({ he: 'באייפון או באייפד: הגדרות, השם שלכם בראש הרשימה, כניסה ואבטחה (Sign-In & Security), אימות אוטומטי (Automatic Verification). הוא פעיל כברירת מחדל. כשהוא כבוי במכשיר אחד, הוא כבוי גם בשאר המכשירים.', fr: 'Sur iPhone ou iPad : Réglages, votre nom en haut de la liste, Connexion et sécurité (Sign-In & Security), Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' }),
    mac: T({ he: 'במק: תפריט Apple, הגדרות מערכת, השם שלכם, כניסה ואבטחה, אימות אוטומטי (Automatic Verification). הוא פעיל כברירת מחדל. כשהוא כבוי במכשיר אחד, הוא כבוי גם בשאר המכשירים.', fr: 'Sur Mac : menu Apple, Réglages Système, votre nom, Connexion et sécurité, Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' })
  };

  function steps(dev, sit) {
    var t = '', list = [];
    if (sit === 'box') {
      t = T({ he: 'תיבת הסימון "אני לא רובוט"', fr: 'La case à cocher « Je ne suis pas un robot »' });
      list = [
        T({ he: 'מוצאים את התיבה ', fr: 'Trouvez la case ' }) + SR[dev] + ': ' + MOVE[dev] + '.',
        T({ he: 'מסמנים אותה: ', fr: 'Cochez-la : ' }) + TAP[dev] + T({ he: '. אם שמעתם "You are verified" או שהתיבה מסומנת, סיימתם.', fr: '. Si vous avez entendu « You are verified » ou si la case est cochée, c\'est terminé.' }),
        T({ he: 'אם נפתח אתגר: ראו את הצעדים שמופיעים תחת "אתגר תמונות". בחרו שוב בשאלה השנייה.', fr: 'Si un défi s\'ouvre : reprenez les étapes du « défi d\'images ». Changez la réponse à la deuxième question.' }),
        T({ he: 'אם קורא המסך לא נכנס לשדות, הפעילו בו מצב טפסים בכוח (בגוגל מציינים שזה עוזר).', fr: 'Si le lecteur d\'écran n\'entre pas dans les champs, forcez-y le mode formulaire (Google indique que cela aide).' }),
        T({ he: 'אחרי שהאימות פג ("Verification expired") מסמנים את התיבה מחדש. כדאי להשלים אימות אחרון לפני לחיצה על שליחה.', fr: 'Quand la vérification a expiré (« Verification expired »), cochez de nouveau la case. Mieux vaut faire la vérification en dernier, avant d\'envoyer.' })
      ];
    } else if (sit === 'img') {
      t = T({ he: 'אתגר תמונות: עוברים לאתגר הקולי', fr: 'Défi d\'images : passez au défi audio' });
      list = [
        T({ he: 'באתגר מחפשים כפתור עם סמל אוזניות, והקורא מכריז עליו כ"audio" או "get an audio challenge". ', fr: 'Dans le défi, cherchez le bouton avec une icône de casque ; le lecteur l\'annonce comme « audio » ou « get an audio challenge ». ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'אפשר לעבור בין הכפתורים עם Tab.', fr: 'Vous pouvez passer d\'un bouton à l\'autre avec Tab.' }) : T({ he: 'מחליקים ימינה עד שהוא מוקרא.', fr: 'Balayez vers la droite jusqu\'à ce qu\'il soit annoncé.' })) + T({ he: ' בוחרים בו.', fr: ' Choisissez-le.' }),
        T({ he: 'לוחצים על Play, ומקשיבים לספרות.', fr: 'Appuyez sur Play et écoutez les chiffres.' }),
        T({ he: 'מקלידים את הספרות בשדה הטקסט שאחרי הכפתור. אם הפוקוס לא שם, ', fr: 'Saisissez les chiffres dans le champ de texte qui suit le bouton. Si le curseur n\'y est pas, ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'לוחצים Tab.', fr: 'appuyez sur Tab.' }) : T({ he: 'מחליקים עד השדה.', fr: 'balayez jusqu\'au champ.' })),
        T({ he: 'בתוך השדה לוחצים R כדי לשמוע שוב מההתחלה (עובד במקלדת). יש גם כפתור לאתגר קולי אחר.', fr: 'Dans le champ, appuyez sur R pour réécouter depuis le début (au clavier). Un bouton permet aussi d\'obtenir un autre défi audio.' }),
        T({ he: 'לוחצים Enter או "Verify". תשובה שגויה מביאה אתגר חדש, ותשובה נכונה מסמנת את התיבה.', fr: 'Appuyez sur Entrée ou « Verify ». Une mauvaise réponse donne un nouveau défi, une bonne réponse coche la case.' }),
        T({ he: 'אם הקול לא מתנגן, אפשר להוריד את הקובץ דרך הקישור שבאתגר.', fr: 'Si le son ne se lance pas, vous pouvez télécharger le fichier avec le lien présent dans le défi.' }),
        T({ he: 'אין כפתור שמע בכלל? אל תתעקשו. עברו לשלוש הדרכים האחרונות: עזרה של אדם, מוקד טלפוני של הגוף, או המכתב המוכן שבהמשך הדף.', fr: 'Aucun bouton audio ? N\'insistez pas. Passez aux trois dernières solutions : l\'aide d\'une personne, le service téléphonique de l\'organisme, ou la lettre prête plus bas sur la page.' })
      ];
    } else if (sit === 'blk') {
      t = T({ he: 'הודעת "תנועה חריגה" או "שאילתות אוטומטיות"', fr: 'Message « trafic inhabituel » ou « requêtes automatiques »' });
      list = [
        T({ he: 'זו לא אשמתכם. גוגל אומרת שההודעה מופיעה כשהרשת נראית כמי ששולחת תנועה אוטומטית, גם כשאתם אדם אמיתי.', fr: 'Ce n\'est pas votre faute. Google indique que ce message apparaît quand le réseau semble envoyer du trafic automatisé, même si vous êtes bien une personne.' }),
        T({ he: 'אם יש VPN או שירות פרוקסי פעיל, מנתקים אותו ומנסים שוב.', fr: 'Si un VPN ou un proxy est actif, déconnectez-le et réessayez.' }),
        T({ he: 'ברשת משותפת (בית ספר, עסק, מכללה) ההודעה שכיחה. נסו רשת אחרת, למשל נתונים סלולריים.', fr: 'Sur un réseau partagé (école, entreprise, institut), ce message est fréquent. Essayez un autre réseau, par exemple les données mobiles.' }),
        T({ he: 'מוודאים שהדפדפן מעודכן ושה-JavaScript פעיל.', fr: 'Vérifiez que le navigateur est à jour et que JavaScript est activé.' }),
        T({ he: 'ההודעה בדרך כלל מציגה אימות, ופתרון שלו מסיר אותה. אם הוא מופיע, ראו "אתגר תמונות".', fr: 'Le message propose en général une vérification, et la réussir le fait disparaître. Si elle apparaît, voyez le « défi d\'images ».' }),
        T({ he: 'אם זה חוזר שוב ושוב: ייתכן שזה הספק או תוכנה זדונית. בקשו מאיש טכני לבדוק, או פנו לספק האינטרנט.', fr: 'Si cela revient sans cesse, la cause peut être le fournisseur ou un logiciel malveillant. Demandez à un technicien de vérifier ou contactez votre fournisseur d\'accès.' })
      ];
    } else if (sit === 'hc') {
      t = T({ he: 'hCaptcha: יש אפשרות נגישות רשמית', fr: 'hCaptcha : il existe une option d\'accessibilité officielle' });
      list = [
        T({ he: 'במקום אתגר התמונות, באתרים שהפעילו זאת יש בתפריט של הווידג\'ט אפשרות "Accessibility Challenge" שמבוססת על טקסט.', fr: 'Au lieu du défi d\'images, sur les sites qui l\'ont activé, le menu du widget propose une option « Accessibility Challenge » à base de texte.' }),
        T({ he: 'אפשרות שנייה: נרשמים לנגישות אצל hCaptcha בדף הנגישות הרשמי שלהם (hcaptcha.com/accessibility). מקבלים עוגייה מוצפנת שמאפשרת לעבור כמה פעמים ביום בלי אתגר חזותי, והיא מתחדשת מדי פעם בכניסה.', fr: 'Deuxième possibilité : inscrivez-vous à l\'accessibilité auprès d\'hCaptcha sur sa page officielle (hcaptcha.com/accessibility). Vous recevez un cookie chiffré qui permet de passer plusieurs fois par jour sans défi visuel, et qui se renouvelle de temps en temps à la connexion.' }),
        T({ he: 'ההרשמה היא בדף של hCaptcha עצמם ולא אצלנו, ואפשר לפנות גם בכתובת support@hcaptcha.com.', fr: 'L\'inscription se fait sur la page d\'hCaptcha et non chez nous ; vous pouvez aussi écrire à support@hcaptcha.com.' })
      ];
    } else if (sit === 'cf') {
      t = T({ he: 'Cloudflare: "מאמת שאתה אנושי"', fr: 'Cloudflare : « Vérifiez que vous êtes humain »' });
      list = [
        T({ he: 'בדרך כלל אין מה לפתור. לפי Cloudflare, הווידג\'ט (Turnstile) יכול להיות תיבת סימון, לא אינטראקטיבי בכלל, או בלתי נראה.', fr: 'En général, il n\'y a rien à résoudre. Selon Cloudflare, le widget (Turnstile) peut être une case à cocher, non interactif ou invisible.' }),
        T({ he: 'אם מופיעה תיבת סימון, ', fr: 'Si une case à cocher apparaît, ' }) + MOVE[dev] + '.',
        T({ he: 'Cloudflare מצהירה שהווידג\'ט עומד ב-WCAG 2.2 ברמה AA.', fr: 'Cloudflare déclare que le widget respecte le niveau AA des WCAG 2.2.' }),
        T({ he: 'אם אתם נתקעים באתר מסוים, השתמשו במכתב המוכן ופנו לרכז הנגישות שלו.', fr: 'Si vous restez bloqué sur un site, utilisez la lettre prête et contactez son référent accessibilité.' })
      ];
    } else {
      t = T({ he: 'גרירת חלק, סיבוב תמונה, או אתגר בלי שמע', fr: 'Pièce à faire glisser, image à tourner ou défi sans son' });
      list = [
        T({ he: 'אין לנו דרך עצמאית לפתור אתגר כזה, ואנחנו לא ממליצים על תוספים או שירותים שפותרים אימות במקומכם.', fr: 'Nous n\'avons pas de moyen autonome de résoudre ce type de défi, et nous ne recommandons pas les extensions ou services qui résolvent la vérification à votre place.' }),
        T({ he: 'מבקשים מאדם קרוב לעזור ברגע האימות בלבד.', fr: 'Demandez à un proche de vous aider au moment de la vérification seulement.' }),
        T({ he: 'מתקשרים למוקד של הגוף (בנק, קופת חולים, משרד) ומבקשים לבצע את הפעולה בטלפון.', fr: 'Appelez le service téléphonique de l\'organisme (banque, caisse maladie, administration) et demandez à effectuer la démarche par téléphone.' }),
        T({ he: 'שולחים לרכז הנגישות של האתר את המכתב המוכן שבהמשך הדף. אתר שפונה לציבור בישראל צריך להיות נגיש, ולפי כל-זכות מי שנודע לו על הפרה צריך לתקן תוך 60 יום.', fr: 'Envoyez au référent accessibilité du site la lettre prête plus bas sur la page. Un site ouvert au public en Israël doit être accessible, et selon Kol Zchout, celui qui est informé d\'un manquement doit le corriger sous 60 jours.' })
      ];
    }
    var extra = '';
    if (APPLE[dev]) {
      extra = APPLE[dev] + T({ he: ' אם עדיין מופיעים אימותים, וודאו שאתם מחוברים ל-Apple Account ושהמכשיר מעודכן. ייתכן שהאתר לא תומך בתכונה.', fr: ' Si des vérifications apparaissent encore, vérifiez que vous êtes connecté à votre Apple Account et que l\'appareil est à jour. Il se peut que le site ne prenne pas en charge la fonction.' });
    }
    return { title: t, device: DEV[dev], items: list, extra: extra };
  }

  return {
    DEV: DEV,
    DEV_KEYS: ['win', 'mac', 'ios', 'and'],
    SIT_KEYS: ['box', 'img', 'blk', 'hc', 'cf', 'stk'],
    steps: steps
  };
}));
