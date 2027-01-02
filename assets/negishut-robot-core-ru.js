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
    win: T({ he: 'Компьютер Windows', fr: 'ordinateur Windows' }), mac: T({ he: 'Компьютер Mac', fr: 'ordinateur Mac' }), ios: T({ he: 'iPhone или iPad', fr: 'iPhone ou iPad' }), and: T({ he: 'Телефон Android', fr: 'téléphone Android' })
  };
  var SR = {
    win: T({ he: 'в программе чтения экрана (NVDA или JAWS)', fr: 'avec votre lecteur d\'écran (NVDA ou JAWS)' }),
    mac: T({ he: 'в VoiceOver', fr: 'avec VoiceOver' }),
    ios: T({ he: 'в VoiceOver', fr: 'avec VoiceOver' }),
    and: T({ he: 'в TalkBack', fr: 'avec TalkBack' })
  };
  var MOVE = {
    win: T({ he: 'дойдите до него клавишей Tab и отметьте пробелом', fr: 'atteignez-la avec la touche Tab et cochez-la avec Espace' }),
    mac: T({ he: 'дойдите до него клавишей Tab (или VO+стрелка вправо) и отметьте с помощью VO+пробел', fr: 'atteignez-la avec Tab (ou VO+flèche droite) et cochez-la avec VO+Espace' }),
    ios: T({ he: 'смахивайте вправо, пока он не прозвучит, и коснитесь дважды', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' }),
    and: T({ he: 'смахивайте вправо, пока он не прозвучит, и коснитесь дважды', fr: 'balayez vers la droite jusqu\'à ce qu\'elle soit annoncée, puis touchez deux fois' })
  };
  var TAP = {
    win: T({ he: 'нажмите Enter или пробел', fr: 'appuyez sur Entrée ou Espace' }),
    mac: T({ he: 'нажмите VO+пробел', fr: 'appuyez sur VO+Espace' }),
    ios: T({ he: 'коснитесь дважды', fr: 'touchez deux fois' }),
    and: T({ he: 'коснитесь дважды', fr: 'touchez deux fois' })
  };

  var APPLE = {
    ios: T({ he: 'На iPhone или iPad: «Настройки», ваше имя вверху списка, «Вход и безопасность» (Sign-In & Security), «Автоматическая проверка» (Automatic Verification). Она включена по умолчанию. Если она выключена на одном устройстве, она выключена и на остальных.', fr: 'Sur iPhone ou iPad : Réglages, votre nom en haut de la liste, Connexion et sécurité (Sign-In & Security), Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' }),
    mac: T({ he: 'На Mac: меню Apple, «Системные настройки», ваше имя, «Вход и безопасность», «Автоматическая проверка» (Automatic Verification). Она включена по умолчанию. Если она выключена на одном устройстве, она выключена и на остальных.', fr: 'Sur Mac : menu Apple, Réglages Système, votre nom, Connexion et sécurité, Vérification automatique (Automatic Verification). Elle est activée par défaut. Quand elle est désactivée sur un appareil, elle l\'est aussi sur les autres.' })
  };

  function steps(dev, sit) {
    var t = '', list = [];
    if (sit === 'box') {
      t = T({ he: 'Флажок «Я не робот»', fr: 'La case à cocher « Je ne suis pas un robot »' });
      list = [
        T({ he: 'Найдите флажок ', fr: 'Trouvez la case ' }) + SR[dev] + ': ' + MOVE[dev] + '.',
        T({ he: 'Отметьте его: ', fr: 'Cochez-la : ' }) + TAP[dev] + T({ he: '. Если вы услышали «You are verified» или флажок отмечен, всё готово.', fr: '. Si vous avez entendu « You are verified » ou si la case est cochée, c\'est terminé.' }),
        T({ he: 'Если открылось задание: смотрите шаги в разделе «Задание с картинками». Выберите его снова во втором вопросе.', fr: 'Si un défi s\'ouvre : reprenez les étapes du « défi d\'images ». Changez la réponse à la deuxième question.' }),
        T({ he: 'Если программа чтения экрана не заходит в поля, включите в ней принудительный режим форм (в Google отмечают, что это помогает).', fr: 'Si le lecteur d\'écran n\'entre pas dans les champs, forcez-y le mode formulaire (Google indique que cela aide).' }),
        T({ he: 'Если проверка истекла («Verification expired»), отметьте флажок заново. Лучше проходить проверку в последнюю очередь, перед нажатием «Отправить».', fr: 'Quand la vérification a expiré (« Verification expired »), cochez de nouveau la case. Mieux vaut faire la vérification en dernier, avant d\'envoyer.' })
      ];
    } else if (sit === 'img') {
      t = T({ he: 'Задание с картинками: переходите к звуковому заданию', fr: 'Défi d\'images : passez au défi audio' });
      list = [
        T({ he: 'В задании найдите кнопку со значком наушников, программа объявит её как «audio» или «get an audio challenge». ', fr: 'Dans le défi, cherchez le bouton avec une icône de casque ; le lecteur l\'annonce comme « audio » ou « get an audio challenge ». ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'Между кнопками можно переходить клавишей Tab.', fr: 'Vous pouvez passer d\'un bouton à l\'autre avec Tab.' }) : T({ he: 'Смахивайте вправо, пока она не прозвучит.', fr: 'Balayez vers la droite jusqu\'à ce qu\'il soit annoncé.' })) + T({ he: ' Выберите её.', fr: ' Choisissez-le.' }),
        T({ he: 'Нажмите Play и прослушайте цифры.', fr: 'Appuyez sur Play et écoutez les chiffres.' }),
        T({ he: 'Введите цифры в текстовое поле после кнопки. Если фокус не там, ', fr: 'Saisissez les chiffres dans le champ de texte qui suit le bouton. Si le curseur n\'y est pas, ' }) + (dev === 'win' || dev === 'mac' ? T({ he: 'нажмите Tab.', fr: 'appuyez sur Tab.' }) : T({ he: 'смахните до поля.', fr: 'balayez jusqu\'au champ.' })),
        T({ he: 'Внутри поля нажмите R, чтобы прослушать сначала (работает с клавиатуры). Есть и кнопка для другого звукового задания.', fr: 'Dans le champ, appuyez sur R pour réécouter depuis le début (au clavier). Un bouton permet aussi d\'obtenir un autre défi audio.' }),
        T({ he: 'Нажмите Enter или «Verify». Неверный ответ даёт новое задание, а верный отмечает флажок.', fr: 'Appuyez sur Entrée ou « Verify ». Une mauvaise réponse donne un nouveau défi, une bonne réponse coche la case.' }),
        T({ he: 'Если звук не играет, можно скачать файл по ссылке в задании.', fr: 'Si le son ne se lance pas, vous pouvez télécharger le fichier avec le lien présent dans le défi.' }),
        T({ he: 'Кнопки звука вообще нет? Не настаивайте. Переходите к трём последним способам: помощь человека, телефонный центр организации или готовое письмо ниже на странице.', fr: 'Aucun bouton audio ? N\'insistez pas. Passez aux trois dernières solutions : l\'aide d\'une personne, le service téléphonique de l\'organisme, ou la lettre prête plus bas sur la page.' })
      ];
    } else if (sit === 'blk') {
      t = T({ he: 'Сообщение о «необычном трафике» или «автоматических запросах»', fr: 'Message « trafic inhabituel » ou « requêtes automatiques »' });
      list = [
        T({ he: 'Это не ваша вина. Google говорит, что сообщение появляется, когда сеть выглядит как источник автоматического трафика, даже если вы настоящий человек.', fr: 'Ce n\'est pas votre faute. Google indique que ce message apparaît quand le réseau semble envoyer du trafic automatisé, même si vous êtes bien une personne.' }),
        T({ he: 'Если включён VPN или прокси, отключите его и попробуйте снова.', fr: 'Si un VPN ou un proxy est actif, déconnectez-le et réessayez.' }),
        T({ he: 'В общей сети (школа, работа, колледж) такое сообщение бывает часто. Попробуйте другую сеть, например мобильный интернет.', fr: 'Sur un réseau partagé (école, entreprise, institut), ce message est fréquent. Essayez un autre réseau, par exemple les données mobiles.' }),
        T({ he: 'Убедитесь, что браузер обновлён и JavaScript включён.', fr: 'Vérifiez que le navigateur est à jour et que JavaScript est activé.' }),
        T({ he: 'Обычно сообщение показывает проверку, и её прохождение убирает его. Если она появилась, смотрите «Задание с картинками».', fr: 'Le message propose en général une vérification, et la réussir le fait disparaître. Si elle apparaît, voyez le « défi d\'images ».' }),
        T({ he: 'Если это повторяется снова и снова: возможно, дело в провайдере или вредоносной программе. Попросите специалиста проверить или обратитесь к провайдеру.', fr: 'Si cela revient sans cesse, la cause peut être le fournisseur ou un logiciel malveillant. Demandez à un technicien de vérifier ou contactez votre fournisseur d\'accès.' })
      ];
    } else if (sit === 'hc') {
      t = T({ he: 'hCaptcha: есть официальный вариант для доступности', fr: 'hCaptcha : il existe une option d\'accessibilité officielle' });
      list = [
        T({ he: 'Вместо задания с картинками на сайтах, где это включено, в меню виджета есть текстовый вариант «Accessibility Challenge».', fr: 'Au lieu du défi d\'images, sur les sites qui l\'ont activé, le menu du widget propose une option « Accessibility Challenge » à base de texte.' }),
        T({ he: 'Второй вариант: зарегистрируйтесь для доступности в hCaptcha на их официальной странице (hcaptcha.com/accessibility). Вы получите зашифрованный cookie, позволяющий проходить несколько раз в день без визуального задания; он время от времени обновляется при входе.', fr: 'Deuxième possibilité : inscrivez-vous à l\'accessibilité auprès d\'hCaptcha sur sa page officielle (hcaptcha.com/accessibility). Vous recevez un cookie chiffré qui permet de passer plusieurs fois par jour sans défi visuel, et qui se renouvelle de temps en temps à la connexion.' }),
        T({ he: 'Регистрация проходит на странице самой hCaptcha, а не у нас; можно также написать на support@hcaptcha.com.', fr: 'L\'inscription se fait sur la page d\'hCaptcha et non chez nous ; vous pouvez aussi écrire à support@hcaptcha.com.' })
      ];
    } else if (sit === 'cf') {
      t = T({ he: 'Cloudflare: «Проверяем, что вы человек»', fr: 'Cloudflare : « Vérifiez que vous êtes humain »' });
      list = [
        T({ he: 'Обычно решать ничего не нужно. По словам Cloudflare, виджет (Turnstile) может быть флажком, вовсе неинтерактивным или невидимым.', fr: 'En général, il n\'y a rien à résoudre. Selon Cloudflare, le widget (Turnstile) peut être une case à cocher, non interactif ou invisible.' }),
        T({ he: 'Если появился флажок, ', fr: 'Si une case à cocher apparaît, ' }) + MOVE[dev] + '.',
        T({ he: 'Cloudflare заявляет, что виджет соответствует WCAG 2.2 уровня AA.', fr: 'Cloudflare déclare que le widget respecte le niveau AA des WCAG 2.2.' }),
        T({ he: 'Если вы застряли на конкретном сайте, используйте готовое письмо и обратитесь к его координатору по доступности.', fr: 'Si vous restez bloqué sur un site, utilisez la lettre prête et contactez son référent accessibilité.' })
      ];
    } else {
      t = T({ he: 'Перетаскивание детали, поворот картинки или задание без звука', fr: 'Pièce à faire glisser, image à tourner ou défi sans son' });
      list = [
        T({ he: 'У нас нет самостоятельного способа решить такое задание, и мы не рекомендуем расширения или сервисы, решающие проверку за вас.', fr: 'Nous n\'avons pas de moyen autonome de résoudre ce type de défi, et nous ne recommandons pas les extensions ou services qui résolvent la vérification à votre place.' }),
        T({ he: 'Попросите близкого человека помочь только в момент проверки.', fr: 'Demandez à un proche de vous aider au moment de la vérification seulement.' }),
        T({ he: 'Позвоните в центр организации (банк, больничная касса, министерство) и попросите выполнить действие по телефону.', fr: 'Appelez le service téléphonique de l\'organisme (banque, caisse maladie, administration) et demandez à effectuer la démarche par téléphone.' }),
        T({ he: 'Отправьте координатору по доступности сайта готовое письмо ниже на странице. Сайт для широкой публики в Израиле должен быть доступным, и по данным «Коль-Зхут» тот, кому сообщили о нарушении, должен исправить его в течение 60 дней.', fr: 'Envoyez au référent accessibilité du site la lettre prête plus bas sur la page. Un site ouvert au public en Israël doit être accessible, et selon Kol Zchout, celui qui est informé d\'un manquement doit le corriger sous 60 jours.' })
      ];
    }
    var extra = '';
    if (APPLE[dev]) {
      extra = APPLE[dev] + T({ he: ' Если проверки всё ещё появляются, убедитесь, что вы вошли в Apple Account и устройство обновлено. Возможно, сайт не поддерживает эту функцию.', fr: ' Si des vérifications apparaissent encore, vérifiez que vous êtes connecté à votre Apple Account et que l\'appareil est à jour. Il se peut que le site ne prenne pas en charge la fonction.' });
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
