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
    win: T({ he: 'Windows computer', fr: 'ordinateur Windows' }), mac: T({ he: 'Mac computer', fr: 'ordinateur Mac' }), ios: T({ he: 'iPhone or iPad', fr: 'iPhone ou iPad' }), and: T({ he: 'Android phone', fr: 'téléphone Android' })
  };
  var SR = {
    win: T({ he: 'in your screen reader (NVDA or JAWS)', fr: 'avec votre lecteur d\'écran (NVDA ou JAWS)' }),
    mac: T({ he: 'in VoiceOver', fr: 'avec VoiceOver' }),
    ios: T({ he: 'in VoiceOver', fr: 'avec VoiceOver' }),
    and: T({ he: 'in TalkBack', fr: 'avec TalkBack' })
  };
  var MOVE = {
    win: T({ he: 'Reach it with the Tab key and check it with Space', fr: 'atteignez-la avec la touche Tab et cochez-la avec Espace' }),
    mac: T({ he: 'Reach it with Tab (or with VO+Right Arrow) and check it with VO+Space', fr: 'atteignez-la avec Tab (ou VO+flèche droite) et cochez-la avec VO+Espace' }),
    ios: T({ he: 'Swipe right until it is read out, then double-tap', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' }),
    and: T({ he: 'Swipe right until it is read out, then double-tap', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' })
  };
  var TAP = {
    win: T({ he: 'press Enter or Space', fr: 'appuyez sur Entrée ou Espace' }),
    mac: T({ he: 'press VO+Space', fr: 'appuyez sur VO+Espace' }),
    ios: T({ he: 'double-tap', fr: 'touchez deux fois' }),
    and: T({ he: 'double-tap', fr: 'touchez deux fois' })
  };

  var APPLE = {
    ios: T({ he: 'On iPhone or iPad: Settings, your name at the top of the list, Sign-In & Security, Automatic Verification. It is on by default. When it is off on one device, it is off on your other devices too.', fr: 'Sur iPhone ou iPad : Réglages, votre nom en haut de la liste, Connexion et sécurité (Sign-In & Security), Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' }),
    mac: T({ he: 'On a Mac: Apple menu, System Settings, your name, Sign-In & Security, Automatic Verification. It is on by default. When it is off on one device, it is off on your other devices too.', fr: 'Sur Mac : menu Apple, Réglages Système, votre nom, Connexion et sécurité, Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' })
  };

  function steps(dev, sit) {
    var t = '', list = [];
    if (sit === 'box') {
      t = T({ he: 'The “I’m not a robot” checkbox', fr: 'La case à cocher « Je ne suis pas un robot »' });
      list = [
        T({ he: 'Find the box ', fr: 'Trouvez la case ' }) + SR[dev] + ': ' + MOVE[dev] + '.',
        T({ he: 'Check it: ', fr: 'Cochez-la : ' }) + TAP[dev] + T({ he: '. If you heard “You are verified” or the box is checked, you’re done.', fr: '. Si vous avez entendu « You are verified » ou si la case est cochée, c\'est terminé.' }),
        T({ he: 'If a challenge opened: see the steps under “picture challenge”. Choose again in the second question.', fr: 'Si un défi s\'ouvre : reprenez les étapes du « défi d\'images ». Changez la réponse à la deuxième question.' }),
        T({ he: 'If your screen reader doesn’t enter the fields, force forms mode in it (Google notes that this helps).', fr: 'Si le lecteur d\'écran n\'entre pas dans les champs, forcez-y le mode formulaire (Google indique que cela aide).' }),
        T({ he: 'After the verification expires (“Verification expired”), check the box again. It’s best to complete verification last, before pressing submit.', fr: 'Quand la vérification a expiré (« Verification expired »), cochez de nouveau la case. Mieux vaut faire la vérification en dernier, avant d\'envoyer.' })
      ];
    } else if (sit === 'img') {
      t = T({ he: 'Picture challenge: switch to the audio challenge', fr: 'Défi d\'images : passez au défi audio' });
      list = [
        T({ he: 'In the challenge, look for a button with a headphones icon; the screen reader announces it as “audio” or “get an audio challenge”. ', fr: 'Dans le défi, cherchez le bouton avec une icône de casque ; le lecteur l\'annonce comme « audio » ou « get an audio challenge ». ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'You can move between the buttons with Tab.', fr: 'Vous pouvez passer d\'un bouton à l\'autre avec Tab.' }) : T({ he: 'Swipe right until it is read out.', fr: 'Balayez vers la droite jusqu\'à ce qu\'il soit annoncé.' })) + T({ he: ' Select it.', fr: ' Choisissez-le.' }),
        T({ he: 'Press Play and listen to the digits.', fr: 'Appuyez sur Play et écoutez les chiffres.' }),
        T({ he: 'Type the digits into the text field after the button. If focus isn’t there, ', fr: 'Saisissez les chiffres dans le champ de texte qui suit le bouton. Si le curseur n\'y est pas, ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'press Tab.', fr: 'appuyez sur Tab.' }) : T({ he: 'swipe to the field.', fr: 'balayez jusqu\'au champ.' })),
        T({ he: 'Inside the field, press R to hear it again from the start (works with a keyboard). There is also a button for a different audio challenge.', fr: 'Dans le champ, appuyez sur R pour réécouter depuis le début (au clavier). Un bouton permet aussi d\'obtenir un autre défi audio.' }),
        T({ he: 'Press Enter or “Verify”. A wrong answer brings a new challenge, and a correct one checks the box.', fr: 'Appuyez sur Entrée ou « Verify ». Une mauvaise réponse donne un nouveau défi, une bonne réponse coche la case.' }),
        T({ he: 'If the audio doesn’t play, you can download the file through the link in the challenge.', fr: 'Si le son ne se lance pas, vous pouvez télécharger le fichier avec le lien présent dans le défi.' }),
        T({ he: 'No audio button at all? Don’t struggle on. Go to the last three routes: help from a person, the organization’s phone line, or the ready letter further down the page.', fr: 'Aucun bouton audio ? N\'insistez pas. Passez aux trois dernières solutions : l\'aide d\'une personne, le service téléphonique de l\'organisme, ou la lettre prête plus bas sur la page.' })
      ];
    } else if (sit === 'blk') {
      t = T({ he: '“Unusual traffic” or “automated queries” message', fr: 'Message « trafic inhabituel » ou « requêtes automatiques »' });
      list = [
        T({ he: 'This is not your fault. Google says the message appears when the network looks like it is sending automated traffic, even when you are a real person.', fr: 'Ce n\'est pas votre faute. Google indique que ce message apparaît quand le réseau semble envoyer du trafic automatisé, même si vous êtes bien une personne.' }),
        T({ he: 'If a VPN or proxy service is on, disconnect it and try again.', fr: 'Si un VPN ou un proxy est actif, déconnectez-le et réessayez.' }),
        T({ he: 'The message is common on shared networks (school, business, college). Try another network, for example mobile data.', fr: 'Sur un réseau partagé (école, entreprise, institut), ce message est fréquent. Essayez un autre réseau, par exemple les données mobiles.' }),
        T({ he: 'Make sure your browser is up to date and JavaScript is on.', fr: 'Vérifiez que le navigateur est à jour et que JavaScript est activé.' }),
        T({ he: 'The message usually shows a verification, and solving it removes the message. If one appears, see “picture challenge”.', fr: 'Le message propose en général une vérification, et la réussir le fait disparaître. Si elle apparaît, voyez le « défi d\'images ».' }),
        T({ he: 'If it keeps happening: it may be the provider or malware. Ask a technician to check, or contact your internet provider.', fr: 'Si cela revient sans cesse, la cause peut être le fournisseur ou un logiciel malveillant. Demandez à un technicien de vérifier ou contactez votre fournisseur d\'accès.' })
      ];
    } else if (sit === 'hc') {
      t = T({ he: 'hCaptcha: there is an official accessibility option', fr: 'hCaptcha : il existe une option d\'accessibilité officielle' });
      list = [
        T({ he: 'Instead of the picture challenge, sites that have turned it on offer a text-based “Accessibility Challenge” option in the widget menu.', fr: 'Au lieu du défi d\'images, sur les sites qui l\'ont activé, le menu du widget propose une option « Accessibility Challenge » à base de texte.' }),
        T({ he: 'Second option: sign up for accessibility with hCaptcha on their official accessibility page (hcaptcha.com/accessibility). You get an encrypted cookie that lets you pass several times a day without a visual challenge, and it is renewed from time to time when you log in.', fr: 'Deuxième possibilité : inscrivez-vous à l\'accessibilité auprès d\'hCaptcha sur sa page officielle (hcaptcha.com/accessibility). Vous recevez un cookie chiffré qui permet de passer plusieurs fois par jour sans défi visuel, et qui se renouvelle de temps en temps à la connexion.' }),
        T({ he: 'The sign-up is on hCaptcha’s own page, not ours, and you can also contact them at support@hcaptcha.com.', fr: 'L\'inscription se fait sur la page d\'hCaptcha et non chez nous ; vous pouvez aussi écrire à support@hcaptcha.com.' })
      ];
    } else if (sit === 'cf') {
      t = T({ he: 'Cloudflare: “Verifying you are human”', fr: 'Cloudflare : « Vérifiez que vous êtes humain »' });
      list = [
        T({ he: 'Usually there is nothing to solve. According to Cloudflare, the widget (Turnstile) can be a checkbox, fully non-interactive, or invisible.', fr: 'En général, il n\'y a rien à résoudre. Selon Cloudflare, le widget (Turnstile) peut être une case à cocher, non interactif ou invisible.' }),
        T({ he: 'If a checkbox appears, ', fr: 'Si une case à cocher apparaît, ' }) + MOVE[dev] + '.',
        T({ he: 'Cloudflare states that the widget meets WCAG 2.2 level AA.', fr: 'Cloudflare déclare que le widget respecte le niveau AA des WCAG 2.2.' }),
        T({ he: 'If you are stuck on a particular site, use the ready letter and contact its accessibility coordinator.', fr: 'Si vous restez bloqué sur un site, utilisez la lettre prête et contactez son référent accessibilité.' })
      ];
    } else {
      t = T({ he: 'Dragging a piece, rotating an image, or a challenge without audio', fr: 'Pièce à faire glisser, image à tourner ou défi sans son' });
      list = [
        T({ he: 'We have no independent way to solve a challenge like this, and we do not recommend extensions or services that solve verification for you.', fr: 'Nous n\'avons pas de moyen autonome de résoudre ce type de défi, et nous ne recommandons pas les extensions ou services qui résolvent la vérification à votre place.' }),
        T({ he: 'Ask someone close to you to help with the verification moment only.', fr: 'Demandez à un proche de vous aider au moment de la vérification seulement.' }),
        T({ he: 'Call the organization’s service line (bank, health fund, office) and ask to complete the action by phone.', fr: 'Appelez le service téléphonique de l\'organisme (banque, caisse maladie, administration) et demandez à effectuer la démarche par téléphone.' }),
        T({ he: 'Send the site’s accessibility coordinator the ready letter further down the page. A site serving the public in Israel must be accessible, and according to Kol-Zchut, whoever is notified of a violation must fix it within 60 days.', fr: 'Envoyez au référent accessibilité du site la lettre prête plus bas sur la page. Un site ouvert au public en Israël doit être accessible, et selon Kol Zchout, celui qui est informé d\'un manquement doit le corriger sous 60 jours.' })
      ];
    }
    var extra = '';
    if (APPLE[dev]) {
      extra = APPLE[dev] + T({ he: ' If verifications still appear, make sure you are signed in to your Apple Account and the device is up to date. The site may not support the feature.', fr: ' Si des vérifications apparaissent encore, vérifiez que vous êtes connecté à votre Apple Account et que l\'appareil est à jour. Il se peut que le site ne prenne pas en charge la fonction.' });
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
