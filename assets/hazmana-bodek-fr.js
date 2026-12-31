/* "בודק הזמנה" (בדף קבוצות הווטסאפ): מסמן סימנים מחשידים בהודעה או בקישור. הבדיקה בדפדפן בלבד, ההודעה לא נשלחת ולא נשמרת.
   לעולם לא אומרים "בטוח": גם כשלא נמצא כלום. */
(function (root) {
  'use strict';
  var SHORT = /^(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|goo\.gl|ow\.ly|shorturl\.at|tiny\.cc|rebrand\.ly|did\.li|lnk\.to|s\.id)$/;
  var OFFICIAL = /(^|\.)(whatsapp\.com|whatsapp\.net|wa\.me)$/;
  var TEXT = [
    ['bad', /(שלח[וי]?|תשלח[וי]?|העביר[וי]?|תעביר[וי]?|הקרא[וי]?|תגיד[וי]?)[^.\n]{0,30}(קוד|ספרות)|קוד (האימות|אימות|שקיבלת|בן 6|6 ספרות)|הקוד ש(קיבלת|נשלח)/, 'On vous demande un code. Ne transmettez jamais un code reçu par SMS : c\'est ainsi que les comptes WhatsApp sont piratés.'],
    ['bad', /רווח (מובטח|בטוח|יומי|קבוע)|תשואה (מובטחת|יומית|של \d)|להכפיל את הכסף|הכנסה מובטחת|בלי (שום )?סיכון|ללא סיכון/, 'On vous promet un bénéfice. Aucun investissement n\'offre un bénéfice garanti.'],
    ['bad', /(העבר(ה|ת)|להעביר|תעביר[וי]?|שלח[וי]?)[^.\n]{0,25}(כסף|ביט|פייבוקס|תשלום|מקדמה|דמי)|דמי (הצטרפות|רישום|טיפול|משלוח)|שלמו? \d/, 'On vous demande de l\'argent. Ne payez pas avant d\'être certain de qui se trouve de l\'autre côté.'],
    ['bad', /(תעודת זהות|ת\.?ז\.?|כרטיס אשראי|פרטי אשראי|פרטי בנק|מספר חשבון|סיסמ)/, 'On vous demande des informations personnelles, des coordonnées bancaires ou un mot de passe.'],
    ['warn', /קריפטו|ביטקוין|bitcoin|crypto|USDT|פורקס|מט"ח|מסחר במניות|איתותים/i, 'Il s\'agit d\'investissements ou de cryptomonnaies. Beaucoup de groupes de ce type sont des arnaques.'],
    ['warn', /עבודה מהבית|הרוויחו? \d|\d+ ?₪ (ביום|לשעה)|על כל לייק|דירוג (מלונות|מוצרים|סרטונים)|משרה חלקית מהטלפון/, 'On propose de l\'argent facile ou un travail depuis votre téléphone. C\'est une arnaque courante.'],
    ['warn', /מהרו|רק היום|תוך (\d+ )?(שעה|שעות|דקות)|נשארו (רק )?\d|לפני שייסגר|דחוף/, 'On vous presse. Quelqu\'un qui fait pression ne veut pas que vous vérifiiez.'],
    ['warn', /זכית|זכייה|פרס|מתנה בחינם|מענק שמחכה|החזר כספי שמגיע/, 'On vous promet un gain, un prix ou de l\'argent qui vous attend.'],
    ['warn', /apk|התקינ|להתקין|הורידו את האפליקציה/i, 'On vous demande d\'installer quelque chose. N\'installez pas de fichier ou d\'application depuis un lien reçu dans un message.']
  ];

  /* en / fr / ru / es לפי <html lang>. הסדר של TEXT למעלה נשמר; שפה אחרת: עברית, כמו שהיה. */
  var LANG = typeof document !== 'undefined' ? (document.documentElement.lang || 'he').slice(0, 2) : 'he';
  var MORE = {
    en: [
      /(send|forward|tell|read|share)[^.\n]{0,30}(code|digits)|(verification|6[- ]digit|sms) code|code (you (got|received)|that was sent)/i,
      /(guaranteed|daily|fixed|sure) (profit|return|income)|double your money|no risk|risk[- ]free/i,
      /(send|transfer|pay)[^.\n]{0,25}(money|payment|deposit|fee|usd|\$|€)|(joining|registration|handling|delivery) fee/i,
      /\b(id card|id number|passport number|credit card|bank details|account number|password)/i,
      /forex|trading signals|stock trading/i,
      /work from home|earn \$?\d|(\$|€|₪)\s?\d+ (a|per) (day|hour)|per like|(hotel|product|video) rating|part[- ]time job (from|on) your phone/i,
      /hurry|today only|within (\d+ )?(hours?|minutes?)|only \d+ (spots?|places?) left|before it closes|urgent/i,
      /you('ve| have)? won|winner|prize|free gift|grant waiting|refund (you are|is) (owed|waiting)/i,
      /install (the|this|our) app|download (the|this|our) app/i
    ],
    es: [
      /(env[ií]|reenv[ií]|manda|p[aá]s[ae]|d[ií]game|dime|comparta|comparte|lee)[^.\n]{0,30}(c[oó]digo|d[ií]gitos)|c[oó]digo (de verificaci[oó]n|de 6 d[ií]gitos|sms|que (recibi[oó]|recibiste|le lleg[oó]|te lleg[oó]))/i,
      /(ganancia|beneficio|rendimiento|ingreso|rentabilidad)s? (garantizad|asegurad|diari|fij)[oa]|duplicar? (su|tu) dinero|sin (ning[uú]n )?riesgo/i,
      /(env[ií]|transfi|deposit|pag[au])[^.\n]{0,25}(dinero|pago|dep[oó]sito|anticipo|cuota|usd|\$|€)|(cuota|tarifa|costo|gastos) de (inscripci[oó]n|registro|gesti[oó]n|env[ií]o)/i,
      /documento de identidad|n[uú]mero de (identidad|pasaporte|cuenta)|tarjeta de (cr[eé]dito|d[eé]bito)|datos bancarios|contraseña|clave bancaria/i,
      /forex|se[nñ]ales de (trading|inversi[oó]n)|bolsa en l[ií]nea/i,
      /trabajo (desde|en) casa|gane \$?\d|gana \$?\d|(\$|€|₪)\s?\d+ (al|por) (d[ií]a|hora)|por (cada )?like|calificar (hoteles|productos|videos)|empleo (desde|con) (el|su|tu) (celular|tel[eé]fono|m[oó]vil)/i,
      /ap[uú]r[ae]|d[eé] prisa|solo (por )?hoy|en (\d+ )?(horas?|minutos?)|quedan (solo )?\d+|antes de que cierre|urgente/i,
      /(usted |t[uú] )?(ha|has) ganado|ganaste|gan[oó] un|¡gan[oó]|ganador|premio|regalo gratis|subsidio que (le|te) espera|reembolso (pendiente|que (le|te) corresponde)/i,
      /instal[ae] (la|esta|nuestra) (app|aplicaci[oó]n)|descarg[ue][ea]? (la|esta|nuestra) (app|aplicaci[oó]n)/i
    ],
    fr: [
      /(envoy|transf[ée]r|communiqu|donne|partage)[^.\n]{0,30}(code|chiffres)|code (de v[ée]rification|[àa] 6 chiffres|re[çc]u|sms)/i,
      /(gain|profit|revenu|rendement)s? (garanti|assur[ée]|quotidien|fixe)|doubler? votre argent|sans (aucun )?risque/i,
      /(envoy|vers|transf[ée]r|vire[rz]|paye[rz]?)[^.\n]{0,25}(argent|paiement|acompte|frais|€|euros)|frais (d'|d’|de )(inscription|adh[ée]sion|dossier|livraison)/i,
      /carte d('|’)identit[ée]|num[ée]ro (d('|’)identit[ée]|de passeport|de compte)|carte bancaire|carte de cr[ée]dit|coordonn[ée]es bancaires|mot de passe/i,
      /forex|signaux de trading|bourse en ligne/i,
      /travail [àa] domicile|gagne[rz] \d|\d+ ?(€|₪|euros) ?(par|\/) ?(jour|heure)|par like|noter des (h[ôo]tels|produits|vid[ée]os)/i,
      /d[ée]p[êe]chez|aujourd('|’)hui seulement|dans (les )?\d+ (heures?|minutes?)|plus que \d+ places|avant la fermeture|urgent/i,
      /vous avez gagn[ée]|gagnant|cadeau gratuit|un prix|subvention qui vous attend|remboursement (qui vous est d[ûu]|en attente)/i,
      /install(ez|er) (l('|’)|cette |notre )appli|t[ée]l[ée]charg(ez|er) (l('|’)|cette |notre )appli/i
    ],
    ru: [
      /(пришл|отправ|перешл|сообщ|назов|продикт)[^.\n]{0,30}(код|цифр)|код (подтверждения|из смс|из SMS)|6-значный код/i,
      /(гарантированн|ежедневн|фиксированн|верн)\S* (доход|прибыль|заработок)|удвоить деньги|без (всякого )?риска/i,
      /(переве|перечисл|отправ|оплат|заплат)[^.\n]{0,25}(деньг|плат|предоплат|взнос|руб|шекел|\$|₪)|(вступительный взнос|плата за (вступление|регистрацию|оформление|доставку))/i,
      /удостоверени[ея] личности|теудат|номер (паспорта|сч[её]та)|кредитн\S+ карт|банковск\S+ (реквизит|данн)|пароль/i,
      /крипт|биткоин|форекс|торгов\S+ сигнал|торговл\S+ акци/i,
      /работа (на дому|из дома)|зарабатывайте \d|\d+ ?(₪|\$|шекел\S*|руб\S*) (в день|в час)|за каждый лайк|оцен(ка|ивать) (отел|товар|видео)/i,
      /спешите|только сегодня|в течение (\d+ )?(час|минут)|осталось (всего |только )?\d|пока не закрыли|срочно/i,
      /вы выиграли|выигрыш|приз|подарок бесплатно|бесплатный подарок|грант ждет|грант ждёт|возврат денег/i,
      /установите|скачайте приложение/i
    ]
  };
  var L = {
    en: {
      text: [
        'They are asking you for a code. Never pass on a code that arrives by SMS: that is how WhatsApp accounts are taken over.',
        'They promise profit. There is no guaranteed profit in investing.',
        'They are asking for money. Do not pay before you know for certain who is on the other side.',
        'They are asking for personal details, bank details or a password.',
        'This is about investments or crypto. Many groups like this are a scam.',
        'They offer easy money or work from your phone. This is a common scam.',
        'They are rushing you. Someone who rushes you does not want you to check.',
        'They promise a win, a prize or money waiting for you.',
        'They ask you to install something. Do not install a file or an app from a link in a message.'
      ],
      wa: function (h) { return 'The link ' + h + ' is built like a real WhatsApp group link. That does not mean the group or whoever opened it can be trusted.'; },
      channel: ': a link to a WhatsApp channel, not a group.', direct: ': opens a private chat with a person, not a group.', official: ': a WhatsApp address.',
      fake: ' imitates a WhatsApp address. Do not tap it.',
      short: ' is a shortened link: you cannot see where it really leads.',
      tg: function (h) { return 'A Telegram link (' + h + '). Moving to another app is a common step in scams.'; },
      apk: 'The link downloads an install file (APK). Do not download it.',
      other: ' is not a WhatsApp group link. A real group invitation starts with chat.whatsapp.com.',
      bad: '🚫 Strong warning signs', warn: '⚠️ There are warning signs', none: 'We found no known signs. That does not mean the invitation is safe',
      foot: 'Check it yourself too, free: ',
      empty: 'Paste the message or the link here, and press "Check".',
      note: 'The check only spots signs. Before joining: ask the sender whether they really sent it, and do not pass on a code or money.',
      title: 'Invitation checker', sheet: 'Group invitation check',
      demo: 'You won! Closed investment group, guaranteed profit of 800 ₪ a day. Hurry, only 3 places left: https://whatsapp-vip-group.top/join'
    },
    fr: {
      text: [
        'On vous demande un code. Ne transmettez à personne un code reçu par SMS : c’est ainsi qu’on prend le contrôle d’un compte WhatsApp.',
        'On vous promet un gain. En investissement, aucun gain n’est garanti.',
        'On vous demande de l’argent. Ne payez pas avant de savoir avec certitude qui est en face.',
        'On vous demande des données personnelles, des coordonnées bancaires ou un mot de passe.',
        'Il s’agit d’investissements ou de crypto. Beaucoup de groupes de ce genre sont des arnaques.',
        'On vous propose de l’argent facile ou un travail sur téléphone. C’est une arnaque courante.',
        'On vous presse. Celui qui vous presse ne veut pas que vous vérifiiez.',
        'On vous promet un gain, un prix ou de l’argent qui vous attend.',
        'On vous demande d’installer quelque chose. N’installez aucun fichier ni application à partir d’un lien reçu dans un message.'
      ],
      wa: function (h) { return 'Le lien ' + h + ' a la forme d’un vrai lien de groupe WhatsApp. Cela ne veut pas dire que le groupe ou son créateur sont fiables.'; },
      channel: ' : lien vers une chaîne WhatsApp, pas vers un groupe.', direct: ' : ouvre une discussion privée avec une personne, pas un groupe.', official: ' : une adresse de WhatsApp.',
      fake: ' imite une adresse de WhatsApp. N’appuyez pas.',
      short: ' est un lien raccourci : on ne voit pas où il mène réellement.',
      tg: function (h) { return 'Lien vers Telegram (' + h + '). Passer à une autre application est une étape fréquente dans les arnaques.'; },
      apk: 'Le lien télécharge un fichier d’installation (APK). Ne le téléchargez pas.',
      other: ' n’est pas un lien de groupe WhatsApp. Une vraie invitation à un groupe commence par chat.whatsapp.com.',
      bad: '🚫 Signes très suspects', warn: '⚠️ Il y a des signes suspects', none: 'Aucun signe connu trouvé. Cela ne veut pas dire que l’invitation est sûre',
      foot: 'Vérifiez vous aussi, gratuitement : ',
      empty: 'Collez ici le message ou le lien, puis appuyez sur « Vérifier ».',
      note: 'La vérification repère seulement des signes. Avant de rejoindre : demandez à l’expéditeur si c’est bien lui qui a envoyé, et ne transmettez ni code ni argent.',
      title: 'Vérificateur d’invitation', sheet: 'Vérification d’une invitation à un groupe',
      demo: 'Vous avez gagné ! Groupe d’investissement fermé, gain garanti de 800 ₪ par jour. Dépêchez-vous, plus que 3 places : https://whatsapp-vip-group.top/join'
    },
    es: {
      text: [
        'Le piden un código. Nunca pase a nadie un código que llega por SMS: así se apoderan de las cuentas de WhatsApp.',
        'Prometen ganancias. En las inversiones no hay ganancia garantizada.',
        'Le piden dinero. No pague antes de saber con certeza quién está del otro lado.',
        'Le piden datos personales, datos bancarios o una contraseña.',
        'Se trata de inversiones o criptomonedas. Muchos grupos así son una estafa.',
        'Ofrecen dinero fácil o trabajo desde el celular. Es una estafa común.',
        'Lo están apurando. Quien apura no quiere que usted revise.',
        'Prometen un premio o dinero que lo está esperando.',
        'Piden instalar algo. No instale un archivo o una aplicación desde un enlace de un mensaje.'
      ],
      wa: function (h) { return 'El enlace ' + h + ' tiene la forma de un enlace real de grupo de WhatsApp. Eso no significa que el grupo o quien lo creó sean de confianza.'; },
      channel: ': enlace a un canal de WhatsApp, no a un grupo.', direct: ': abre un chat privado con una persona, no un grupo.', official: ': una dirección de WhatsApp.',
      fake: ' imita una dirección de WhatsApp. No lo toque.',
      short: ' es un enlace acortado: no se ve a dónde lleva en realidad.',
      tg: function (h) { return 'Un enlace de Telegram (' + h + '). Pasar a otra aplicación es un paso frecuente en las estafas.'; },
      apk: 'El enlace descarga un archivo de instalación (APK). No lo descargue.',
      other: ' no es un enlace de grupo de WhatsApp. Una invitación real a un grupo empieza con chat.whatsapp.com.',
      bad: '🚫 Señales muy sospechosas', warn: '⚠️ Hay señales sospechosas', none: 'No encontramos señales conocidas. Eso no significa que la invitación sea segura',
      foot: 'Revísela también usted, gratis: ',
      empty: 'Pegue aquí el mensaje o el enlace y pulse «Revisar».',
      note: 'La revisión solo detecta señales. Antes de unirse: pregunte a quien lo envió si de verdad lo envió, y no pase ningún código ni dinero.',
      title: 'Revisor de invitaciones', sheet: 'Revisión de una invitación a un grupo',
      demo: '¡Ganó! Grupo de inversión cerrado, ganancia garantizada de 800 ₪ al día. Apúrese, quedan solo 3 lugares: https://whatsapp-vip-group.top/join'
    },
    ru: {
      text: [
        'У вас просят код. Код из SMS никому не передают: так захватывают аккаунт WhatsApp.',
        'Обещают прибыль. Гарантированной прибыли от вложений не бывает.',
        'Просят деньги. Не платите, пока точно не знаете, кто на той стороне.',
        'Просят личные данные, банковские реквизиты или пароль.',
        'Речь о вложениях или криптовалюте. Многие такие группы оказываются обманом.',
        'Предлагают лёгкие деньги или работу с телефона. Это распространённый обман.',
        'Торопят. Тот, кто торопит, не хочет, чтобы вы проверяли.',
        'Обещают выигрыш, приз или деньги, которые вас ждут.',
        'Просят что-то установить. Не устанавливайте файл или приложение по ссылке из сообщения.'
      ],
      wa: function (h) { return 'Ссылка ' + h + ' устроена как настоящая ссылка на группу WhatsApp. Это не значит, что группе или тому, кто её создал, можно доверять.'; },
      channel: ': ссылка на канал WhatsApp, а не на группу.', direct: ': открывает личный чат с человеком, а не группу.', official: ': адрес WhatsApp.',
      fake: ' выдаёт себя за адрес WhatsApp. Не нажимайте.',
      short: ' — это сокращённая ссылка: не видно, куда она ведёт на самом деле.',
      tg: function (h) { return 'Ссылка на Telegram (' + h + '). Переход в другое приложение — частый шаг у мошенников.'; },
      apk: 'Ссылка скачивает установочный файл (APK). Не скачивайте.',
      other: ' — это не ссылка на группу WhatsApp. Настоящее приглашение в группу начинается с chat.whatsapp.com.',
      bad: '🚫 Есть серьёзные подозрительные признаки', warn: '⚠️ Есть подозрительные признаки', none: 'Известных признаков не нашли. Это не значит, что приглашение безопасно',
      foot: 'Проверьте и вы, бесплатно: ',
      empty: 'Вставьте сюда сообщение или ссылку и нажмите «Проверить».',
      note: 'Проверка только замечает признаки. Прежде чем вступать, спросите отправителя, действительно ли это отправил он, и не передавайте ни код, ни деньги.',
      title: 'Проверка приглашения', sheet: 'Проверка приглашения в группу',
      demo: 'Вы выиграли! Закрытая инвестиционная группа, гарантированный доход 800 ₪ в день. Спешите, осталось только 3 места: https://whatsapp-vip-group.top/join'
    }
  };
  var t = L[LANG] || {
    wa: function (h) { return 'Le lien ' + h + ' est construit comme un vrai lien de groupe WhatsApp. Cela ne signifie pas que le groupe ou la personne qui l\'a ouvert est digne de confiance.'; },
    channel: ' : un lien vers une chaîne WhatsApp, et non vers un groupe.', direct: ' : ouvre une conversation privée avec une personne, et non un groupe.', official: ' : une adresse WhatsApp.',
    fake: ' imite une adresse WhatsApp. Ne cliquez pas.',
    short: ' est un lien raccourci : vous ne pouvez pas voir où il mène réellement.',
    tg: function (h) { return 'Lien Telegram (' + h + '). Passer sur une autre application est une étape courante des arnaques.'; },
    apk: 'Le lien télécharge un fichier d\'installation (APK). Ne le téléchargez pas.',
    other: ' n\'est pas un lien de groupe WhatsApp. Une véritable invitation de groupe commence par chat.whatsapp.com.',
    bad: '🚫 Il existe de forts signaux d\'alerte', warn: '⚠️ Il existe des signaux d\'alerte', none: 'Nous n\'avons relevé aucun signe connu. Cela ne signifie pas que l\'invitation est sûre',
    foot: 'בדקו גם אתם, בחינם: ',
    empty: 'מדביקים כאן את ההודעה או את הקישור, ולוחצים "לבדוק".',
    note: 'הבדיקה מזהה סימנים בלבד. לפני שמצטרפים: שואלים את מי ששלח אם הוא באמת שלח, ולא מעבירים קוד או כסף.',
    title: 'Vérificateur d\'invitation', sheet: 'בדיקת הזמנה לקבוצה',
    demo: 'Vous avez gagné ! Groupe d\'investissement privé, bénéfice garanti de 800 ₪ par jour. Dépêchez-vous, il ne reste que 3 places : https://whatsapp-vip-group.top/join'
  };

  function urls(s) {
    var m = String(s).match(/(https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|me|ly|gl|co|cc|xyz|top|info|link|site|online|club|shop|app|il|ru|cn)\b(\/[^\s<>"']*)?/gi);
    return (m || []).map(function (u) { return u.replace(/[.,;:!?)\]]+$/, ''); });
  }
  function host(u) { try { return new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return ''; } }
  function linkSign(u) {
    var h = host(u), path = u.replace(/^(https?:\/\/)?[^\/]*/i, '');
    if (!h) return null;
    if (h === 'chat.whatsapp.com') return { lv: 'info', t: t.wa(h) };
    if (OFFICIAL.test(h)) return { lv: 'info', t: h + (/^\/channel\//.test(path) ? t.channel : h === 'wa.me' ? t.direct : t.official) };
    if (/wh?ats?-?app|watsap|wahts|vvhatsapp|whatssap/.test(h) || /^xn--/.test(h) || h.indexOf('.xn--') >= 0) return { lv: 'bad', t: h + t.fake };
    if (SHORT.test(h)) return { lv: 'warn', t: h + t.short };
    if (h === 't.me' || h === 'telegram.me') return { lv: 'warn', t: t.tg(h) };
    if (/\.apk(\?|$)/i.test(path)) return { lv: 'bad', t: t.apk };
    return { lv: 'warn', t: h + t.other };
  }
  function check(msg) {
    var s = String(msg || '').trim(), out = [], seen = {};
    if (!s) return null;
    var list = urls(s), noUrls = s;
    list.forEach(function (u) {
      noUrls = noUrls.split(u).join(' ');
      var g = linkSign(u); if (g && !seen[g.t]) { seen[g.t] = 1; out.push(g); }
    });
    TEXT.forEach(function (r, i) {
      if (r[1].test(noUrls) || (MORE[LANG] && MORE[LANG][i].test(noUrls))) out.push({ lv: r[0], t: t.text ? t.text[i] : r[2] });
    });
    var order = { bad: 0, warn: 1, info: 2 };
    out.sort(function (a, b) { return order[a.lv] - order[b.lv]; });
    var bad = out.filter(function (x) { return x.lv === 'bad'; }).length, warn = out.filter(function (x) { return x.lv === 'warn'; }).length;
    var level = bad ? 'bad' : warn ? 'warn' : 'none';
    var head = level === 'bad' ? t.bad : level === 'warn' ? t.warn : t.none;
    return { level: level, head: head, signs: out, links: list.length };
  }

  var API = { check: check };
  if (typeof module === 'object' && module.exports) { module.exports = API; return; }
  root.HazmanaBodek = API;

  var inp = document.getElementById('hb-in');
  if (!inp) return;
  var res = document.getElementById('hb-res'), tools = document.getElementById('hb-tools');
  var PAGE = 'https://hakelim.com/kelim/kehila/kvutzot-whatsapp/' + (L[LANG] ? LANG + '/' : '') + '#bodek';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function summary(r) { return r.head + '\n' + r.signs.map(function (x) { return '• ' + x.t; }).join('\n') + '\n' + t.foot + PAGE; }
  var TOOL = 'kehila_kvutzot' + (L[LANG] ? '_' + LANG : '');
  function run() {
    var r = check(inp.value);
    if (!r) { res.innerHTML = '<p class="kv-hint">' + t.empty + '</p>'; tools.textContent = ''; return; }
    res.innerHTML = '<div class="hb-box hb-' + r.level + '"><p class="hb-head">' + esc(r.head) + '</p><ul>' +
      r.signs.map(function (x) { return '<li class="hb-' + x.lv + '">' + esc(x.t) + '</li>'; }).join('') + '</ul>' +
      '<p class="kv-hint">' + t.note + '</p></div>';
    if (window.HKResult) window.HKResult.bar(tools, {
      id: 'hazmana', tool: TOOL, title: t.title, text: function () { return summary(r); },
      sheet: function () { return '<h1>' + t.sheet + '</h1>' + res.innerHTML + '<p>' + esc(PAGE) + '</p>'; }
    });
    if (window.toolUsed) window.toolUsed(TOOL, { how: 'bodek', level: r.level });
  }
  document.getElementById('hb-go').addEventListener('click', run);
  document.getElementById('hb-demo').addEventListener('click', function () {
    inp.value = t.demo;
    run();
  });
})(typeof window !== 'undefined' ? window : this);
