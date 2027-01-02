/* אימות זהות לעיוורים באפליקציות: אשף בחירה ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('ni-out');
  if (!out) return;

  /* כל פריט כאן נבדק מול דף רשמי של השירות ב-23.11.2026. מה שלא נמצא במקור לא נכתב. */
  var DATA = {
    bank: {
      title: 'Banques : Hapoalim et Leumi',
      items: [
        '<b>Banque Hapoalim.</b> Selon sa déclaration d’accessibilité, le site et l’appli respectent la norme israélienne 5568 au niveau AA, et la banque recommande la dernière version de NVDA. Trois opérations de l’appli sont actuellement exemptées d’accessibilité : l’ouverture de compte, le dépôt de chèque et le scan de la carte d’identité dans bit. Alternatives selon la banque : ouverture de compte lors de la visite d’un banquier chez vous (rendez-vous via la boîte du référent accessibilité), dépôt de chèque sur les automates en agence ou auprès d’un banquier, et pour la carte d’identité dans bit : appelez le *6428 pour convenir d’une visite.',
        '<b>Référent accessibilité chez Hapoalim.</b> mailbox.negishut@poalim.co.il (réponse sous 2 jours ouvrables selon la banque), téléphone *2407 ou 03-6532407. Le format accessible est fourni gratuitement aux personnes en situation de handicap.',
        '<b>Banque Leumi.</b> Selon la déclaration d’accessibilité (mise à jour le 30.03.2025), le site est adapté aux lecteurs d’écran et testé avec NVDA et JAWS. Le dépôt de chèque dans l’appli et la signature graphique sont exemptés d’accessibilité. Pour signer : appelez le *5522 ou le 03-9545522, un banquier vous aide.',
        '<b>Référent accessibilité chez Leumi.</b> Negishut.Leumi@BankLeumi.co.il, pour les signalements et les demandes d’informations en format accessible.',
        '<b>Ce que nous n’avons pas trouvé.</b> Aucune des deux banques ne détaille, dans sa déclaration d’accessibilité, d’alternative non visuelle au code à usage unique ou à la vérification dans l’appli. Si vous êtes bloqué, envoyez au référent accessibilité la lettre ci-dessous et demandez une alternative.'
      ],
      src: [
        ['Déclaration d’accessibilité de la banque Hapoalim (en hébreu)', 'https://www.bankhapoalim.co.il/he/accessibility'],
        ['Déclaration d’accessibilité de la banque Leumi (en hébreu)', 'https://www.leumi.co.il/he/Articles/10221']
      ]
    },
    hmo: {
      title: 'Koupot holim : Leumit et Maccabi',
      items: [
        '<b>Leumit.</b> Le code de connexion à usage unique est envoyé par SMS au numéro de portable enregistré chez Leumit. Saisissez la carte d’identité et le portable, puis le code. Selon Leumit, le code est valable pour une durée limitée (non précisée). Sans portable enregistré : appelez le *507 ou rendez-vous en agence. Les personnes sans portable enregistré peuvent pour l’instant se connecter avec un mot de passe. Assistance : 1-700-550-800 (dimanche à jeudi de 7 h à 19 h 30, vendredi et veilles de fête de 7 h à 12 h 30). Si le code n’arrive pas, Leumit conseille de vérifier la réception mobile et la connexion au réseau.',
        '<b>Maccabi.</b> Depuis le 10.02.2025, plus besoin de mot de passe personnel. On se connecte avec sa carte d’identité, en choisissant la connexion par code à usage unique puis SMS ou message vocal. Le code est valable 5 minutes. On peut choisir un autre numéro enregistré chez Maccabi. Dans l’appli, la connexion rapide par empreinte digitale ou reconnaissance faciale est aussi possible. La ligne de service « Maccabi sans interruption » est le *3555 (la page n’indique pas qu’elle gère le code à usage unique).',
        '<b>Référent accessibilité chez Maccabi.</b> negishut@mac.org.il ; Maccabi indique répondre sous 14 jours et demande le nom complet et le numéro de carte d’identité. Selon Maccabi, les bornes vocales « Maccabi Li » ont une prise casque pour les aveugles, la ligne téléphonique a un menu vocal, et l’appli respecte le niveau AA, mais tous les écrans et fichiers ne sont pas encore accessibles. Déclaration mise à jour le 13.02.2023.',
        '<b>Référent accessibilité chez Leumit.</b> Selon la déclaration d’accessibilité, on passe par le formulaire du site ou le centre d’appels *507. Aucune coordonnée directe d’un référent n’y figure.',
        '<b>Clalit.</b> Nous n’avons pas trouvé de page officielle adaptée, nous n’avons donc rien écrit ici à son sujet.'
      ],
      src: [
        ['Leumit : connexion par code à usage unique (en hébreu)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Leumit : déclaration d’accessibilité (en hébreu)', 'https://www.leumit.co.il/en/accessability/regarding-accessability/'],
        ['Maccabi : connexion par code à usage unique (en hébreu)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/'],
        ['Maccabi : déclaration d’accessibilité (en hébreu)', 'https://www.maccabi4u.co.il/31276/23554/accessibility/access_services/']
      ]
    },
    gov: {
      title: 'gov.il et identification nationale',
      items: [
        'Selon un guide publié sur gov.il (guide de connexion au service du permis de conduite sportif, et non la page d’aide générale), le système national d’identification propose deux modes de connexion : numéro de carte d’identité et code court par SMS, ou numéro de carte d’identité et mot de passe permanent choisi à l’inscription. Si vous vous souvenez du mot de passe, vous pouvez donc vous connecter sans attendre de message.',
        'Si le code SMS n’arrive pas, la page de connexion comporte un bouton « Assistance ». Il ouvre un formulaire : nom, téléphone, adresse e-mail et courte description du problème, puis un conseiller vous recontacte.',
        '<b>Ce que nous n’avons pas pu vérifier.</b> La déclaration d’accessibilité de gov.il a bloqué notre lecture automatique, et les numéros de l’assistance n’ont pas été vérifiés sur une page officielle ; ils ne figurent donc pas ici. Si vous avez besoin d’un numéro, cherchez-le sur la page de connexion elle-même.'
      ],
      src: [
        ['Guide de connexion sur gov.il (PDF, en hébreu)', 'https://www.gov.il/BlobFolder/service/sport_driving_license_renewal_application/he/identification_system_guide.pdf']
      ]
    },
    sms: {
      title: 'Code SMS qui n’arrive pas ou difficile à saisir',
      items: [
        '<b>Sur iPhone.</b> Selon Apple, quand un code arrive par message, il apparaît au-dessus du clavier et il suffit de le toucher pour l’utiliser. Cela ne fonctionne que sur « certains sites et applis », qu’Apple ne précise pas. Vous évitez ainsi de taper le code à voix haute.',
        '<b>Chez Leumit.</b> Si le code n’arrive pas, vérifiez la réception mobile et la connexion au réseau ; sans numéro enregistré, appelez le *507.',
        '<b>Chez Maccabi.</b> Vous pouvez choisir un message vocal au lieu du SMS ; le code est valable 5 minutes. Vous pouvez aussi choisir un autre numéro enregistré chez eux.',
        '<b>Identification nationale.</b> Si le code n’arrive pas, le bouton « Assistance » de la page de connexion ouvre un formulaire.',
        '<b>Sur Android.</b> Nous n’avons pas trouvé de document officiel à jour sur la saisie automatique des codes SMS, nous n’avons donc rien écrit à ce sujet.',
        'Ne donnez jamais le code à quelqu’un qui vous appelle pour le demander, même s’il parle comme un conseiller de la banque ou de la koupat holim. Le code est pour vous seul.'
      ],
      src: [
        ['Apple : saisie automatique d’un code reçu par message', 'https://support.apple.com/guide/iphone/iphc89a3a3af/ios'],
        ['Leumit : code à usage unique (en hébreu)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Maccabi : connexion par code à usage unique (en hébreu)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/']
      ]
    },
    twostep: {
      title: 'Double authentification (compte Google)',
      items: [
        'Selon Google, la seconde étape peut être l’une de ces méthodes : notification Google sur l’appareil, clé d’accès (passkey) ou clé de sécurité, application de codes comme Google Authenticator, code par SMS ou appel vocal, code QR et codes de secours. Vous pouvez donc choisir celle qui convient à votre lecteur d’écran.',
        '<b>Codes de secours.</b> Vous pouvez à tout moment créer un nouveau jeu de 10 codes à 8 chiffres. Chaque code cesse de fonctionner après une utilisation, et la validation en deux étapes doit être activée. Créez-les dans Compte Google, Sécurité, Validation en deux étapes, Codes de secours. Conservez-les en lieu sûr.',
        '<b>Clé de sécurité.</b> Selon Google, une clé FIDO1 ou FIDO2 convient comme seconde étape. Si vous ne pouvez pas utiliser de clé, générez un code sur g.co/sc depuis un appareil déjà connecté au compte.',
        'La page ne tranche pas quelle méthode est « la plus accessible », car Google ne le dit pas. Essayez les méthodes avec votre lecteur d’écran quand vous êtes connecté et sans précipitation.'
      ],
      src: [
        ['Google : validation en deux étapes', 'https://support.google.com/accounts/answer/185839'],
        ['Google : codes de secours', 'https://support.google.com/accounts/answer/1187538'],
        ['Google : clé de sécurité', 'https://support.google.com/accounts/answer/6103523']
      ]
    },
    face: {
      title: 'Reconnaissance faciale sur iPhone (Face ID)',
      items: [
        'Selon Apple, un réglage de l’iPhone supprime l’obligation de regarder l’appareil les yeux ouverts : Réglages, Accessibilité (Accessibility), Face ID et attention (Face ID & Attention), puis désactivez « Exiger l’attention pour Face ID » (Require Attention for Face ID). Apple précise que ces réglages sont désactivés par défaut si vous avez activé VoiceOver lors de la première configuration de l’iPhone.',
        'Important : ce réglage est différent des « Fonctionnalités liées à l’attention » (Attention Aware), situées dans Réglages, Face ID et code.',
        '<b>Chez Maccabi.</b> La connexion par reconnaissance faciale ou empreinte dans l’appli est une option pratique, pas une obligation. Vous pouvez utiliser un code à usage unique à la place.',
        '<b>Ce que nous n’avons pas trouvé.</b> Rien dans les pages d’Apple n’indique que le code de l’appareil remplace Face ID dans cette fonction, nous ne l’avons donc pas écrit. Pour les applis bancaires, aucune explication officielle sur une alternative à la reconnaissance faciale ou à la photo d’un document. Si une appli exige un scan ou une photo du visage et que c’est impossible, contactez le référent accessibilité et demandez une opération par téléphone ou une visite.'
      ],
      src: [
        ['Apple : Face ID et accessibilité sur iPhone', 'https://support.apple.com/guide/iphone/iph646624222/ios'],
        ['Apple : fonctionnalités liées à l’attention', 'https://support.apple.com/en-us/102216']
      ]
    }
  };

  function show(key, move) {
    var d = DATA[key];
    if (!d) return;
    var h = '<h3>' + d.title + '</h3><ul>';
    for (var i = 0; i < d.items.length; i++) h += '<li>' + d.items[i] + '</li>';
    h += '</ul><p class="nr-hint">Sources officielles (vérifiées le 23.11.2026) : ';
    for (var j = 0; j < d.src.length; j++) {
      h += (j ? ', ' : '') + '<a href="' + d.src[j][1] + '" rel="noopener">' + d.src[j][0] + '</a>';
    }
    h += '.</p>';
    out.innerHTML = h;
    if (move) out.focus();
  }
  var radios = document.querySelectorAll('input[name=ni-svc]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { show(this.value, false); });
  }

  /* ---------- מכתב ---------- */
  var TO = {
    poalim: { n: 'Banque Hapoalim', m: 'mailbox.negishut@poalim.co.il' },
    leumi: { n: 'Banque Leumi', m: 'Negishut.Leumi@BankLeumi.co.il' },
    maccabi: { n: 'Maccabi Services de santé', m: 'negishut@mac.org.il' },
    leumit: { n: 'Leumit Services de santé', m: '' },
    other: { n: '', m: '' }
  };
  var WHAT = {
    otp: 'Je suis bloqué à la vérification par code à usage unique et aucune alternative n’est utilisable avec un lecteur d’écran',
    face: 'L’application exige une reconnaissance faciale ou une photo, impossible sans la vue',
    id: 'L’application exige le scan ou la photo d’une carte d’identité ou d’un chèque, impossible sans la vue',
    screen: 'Certains écrans de l’application sont mal lus par le lecteur d’écran et je ne parviens pas à terminer la vérification'
  };
  function letter() {
    var who = $('ni-who').value;
    var site = $('ni-site').value.trim() || TO[who].n || '[Nom du service]';
    var name = $('ni-name').value.trim();
    var t = 'Bonjour,\n\n' +
      'Je suis une personne aveugle et j’utilise un lecteur d’écran. J’ai essayé d’utiliser le service numérique de « ' + site + ' » et j’ai rencontré un problème : ' + WHAT[$('ni-what').value] + '.\n\n' +
      'De ce fait, je ne peux pas terminer l’opération de façon autonome.\n\n' +
      'Je demande :\n' +
      '1. Une solution de vérification accessible, utilisable avec un lecteur d’écran.\n' +
      '2. En attendant, un moyen humain de terminer l’opération, par exemple par téléphone ou lors d’une visite.\n' +
      '3. Un accusé de réception et une date de correction.\n\n' +
      'Je ne demande pas à contourner la vérification, mais à l’effectuer de manière accessible. Un service destiné au public doit être accessible selon la norme israélienne 5568, c’est pourquoi je m’adresse à vous.\n\n' +
      'Merci d’avance pour le traitement,\n' + (name || '[Nom]');
    $('ni-letter').value = t;
    links(t);
    var hint = $('ni-to');
    if (TO[who].m) {
      hint.textContent = 'Adresse du référent, selon la déclaration d’accessibilité du service : ' + TO[who].m + '. ' + (who === 'maccabi' ? 'Maccabi demande le nom complet et le numéro de carte d’identité. Ajoutez-les vous-même avant l’envoi, nous ne les conservons pas.' : '');
    } else if (who === 'leumit') {
      hint.textContent = 'Leumit : passez par le formulaire de la déclaration d’accessibilité du site ou le centre d’appels *507. Aucune coordonnée directe d’un référent n’y figure.';
    } else {
      hint.textContent = 'Les coordonnées du référent figurent généralement dans la déclaration d’accessibilité du service.';
    }
  }
  function links(t) {
    var enc = encodeURIComponent(t), who = $('ni-who').value;
    $('ni-mail').href = 'mailto:' + (TO[who].m || '') + '?subject=' + encodeURIComponent('Demande d’une solution de vérification accessible') + '&body=' + enc;
    $('ni-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['ni-who', 'ni-site', 'ni-what', 'ni-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('ni-letter').addEventListener('input', function () { links(this.value); });
  $('ni-copy').addEventListener('click', function () {
    var m = $('ni-lt-msg'), ta = $('ni-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'La lettre a été copiée.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'La copie automatique n’a pas fonctionné. Le texte est sélectionné, appuyez sur Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
