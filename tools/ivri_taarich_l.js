// דפי ממיר התאריכים בשפות אחרות: src/pages/kodesh/taarich-ivri/ru/ («Еврейская дата сегодня») ו-src/pages/kodesh/taarich-ivri/en/ ("Hebrew Date Today").
// נקרא מתוך tools/ivri_pages.js. התוצאות שבתוך הדף מחושבות מאותו קוד שרץ בדפדפן:
// assets/kodesh-ivri.js (core) + חבילת השפה (assets/kodesh-ivri-ru.js / -en.js) + assets/kodesh-taarich-l.js.
// מילות החיפוש: ~/.claude/state/kelim-seo/runs/2026-11-22-taarich-ru-en/ (еврейская дата сегодня, hebrew date today, hebrew date converter).
'use strict';
module.exports = function (x, lang) {
  const { I, H, L, T, CIV, HY, ROOT, path, write, faqLd, faqHtml, WA, ALT2, LANGNAV } = x;
  const C = I.core(H, L), V = require(path.join(ROOT, 'assets/kodesh-taarich-l.js'))(C, L);
  const Y0 = C.yearInfo(HY), Y1 = C.yearInfo(HY + 1), GY = CIV.getFullYear(), hd = T.hdDay;
  const HYJAN = new H.HDate(C.noon(GY, 0, 1)).getFullYear();       // השנה העברית ב-1 בינואר
  const ex = C.noon(GY - 12, CIV.getMonth(), CIV.getDate()), yex = C.noon(GY - 5, 2, 14);
  const he = s => '<span lang="he" dir="rtl">' + s + '</span>';
  const rhEve = y => C.greg(C.add(y.start, -1));
  const HERE = ALT2[lang], CAL = '/kodesh/luach-ivri/' + lang + '/';
  const P = lang === 'ru' ? ru() : lang === 'fr' ? fr() : en();

  function ru() {
    return {
      tool: 'taarich_ivri_ru', crumbRoot: 'Еврейские инструменты',
      title: 'Еврейская дата сегодня и конвертер дат: бар-мицва, йорцайт',
      description: 'Еврейская дата сегодня по заходу солнца в вашем городе. Конвертер дат, еврейская дата рождения, бар-мицва и йорцайт. Бесплатно, без рекламы.',
      og: 'Еврейская дата сегодня и конвертер дат', crumb: 'Еврейская дата и конвертер',
      h1: 'Еврейская дата сегодня и конвертер дат',
      sub: 'Какое сегодня число по еврейскому календарю, перевод любой даты в еврейскую и обратно, еврейский день рождения, бар-мицва и йорцайт.',
      tabs: ['Обычная → еврейская', 'Еврейская → обычная', 'Бар-мицва', 'Йорцайт', 'Календарь'],
      place: 'Заход солнца по', placeOpt: '(в это время меняется еврейская дата)',
      waToday: 'Отправить еврейскую дату', copy: 'Копировать', send: 'Отправить',
      disc: 'Еврейский день начинается с заходом солнца. Заход рассчитан для выбранного города, на уровне моря. Близко к закату (бейн ха-шмашот) по практическим вопросам обращаются к раввину.',
      g2hH: 'Перевод обычной даты в еврейскую', gdate: 'Обычная дата', gafter: 'После захода солнца (вечером или ночью)',
      h2gH: 'Перевод еврейской даты в обычную', hday: 'День', hmon: 'Месяц', hyear: 'Год',
      hyDisc: 'Год можно написать цифрами (' + HY + ') или еврейскими буквами (' + he(C.gem(HY)) + '). В високосном году есть Адар I и Адар II, в обычном – один Адар.',
      bmH: 'Еврейская дата рождения, бар-мицва и бат-мицва', who: 'Кто родился?', boy: 'Мальчик (бар-мицва, 13)', girl: 'Девочка (бат-мицва, 12)',
      bdate: 'Дата рождения', bafter: 'Рождение было после захода солнца',
      bmDisc: 'Дата рождения хранится только в вашем телефоне и никуда не отправляется. В особых случаях (рождение во время бейн ха-шмашот, 30 адара I) спрашивают раввина.',
      yzH2: 'Йорцайт: годовщина по еврейскому календарю', ydate: 'Дата кончины', yafter: 'Кончина была после захода солнца',
      yzEx: 'Пример: дата ' + C.greg(yex) + '. Введите дату – результат обновится.',
      yzDisc: 'Йорцайт отмечают в еврейскую дату кончины; он начинается накануне вечером. О дне похорон, о годе после кончины и об особых случаях спрашивают раввина.',
      nextH: 'Еврейская дата в ближайшие дни', toCal: 'Полный еврейский календарь →',
      seo: `<h2 id="seo-h">Еврейская дата сегодня: как узнать и как перевести дату</h2>
  <p>Вверху страницы крупно написана сегодняшняя еврейская дата – по-русски и еврейскими буквами, с днём недели и обычной датой. Ниже есть три инструмента: перевод обычной даты в еврейскую, перевод еврейской даты в обычную и расчёт еврейского дня рождения с бар-мицвой или бат-мицвой. Есть и расчёт йорцайта – годовщины кончины по еврейскому календарю. Результат появляется сразу, без нажатия кнопок, и его можно отправить в WhatsApp или скопировать. Страница работает и в телефоне, без рекламы и без регистрации, а данные никуда не отправляются.</p>
  <h3>Какой сейчас день по еврейскому календарю</h3>
  <p>Еврейский календарь лунно-солнечный: месяцы идут по луне, а годы выравниваются по солнцу. Сегодня ${C.heb(hd)} (${he(C.hebHe(hd))}). Сейчас идёт ${HY} год от сотворения мира. Он начался в Рош ха-Шана, ${C.greg(Y0.start)}, а следующий, ${HY + 1} год, начнётся ${C.greg(Y1.start)}. В обычном ${GY} году до сентября шёл ${HYJAN} год, а с Рош ха-Шана – ${HYJAN + 1}.</p>
  <h3>Почему еврейская дата меняется вечером</h3>
  <p>По еврейскому календарю день начинается не в полночь, а с заходом солнца, как сказано в Торе: «и был вечер, и было утро». Поэтому в среду вечером, после заката, уже наступает еврейская дата четверга. Страница проверяет, который час и когда заходит солнце в выбранном городе (или там, где вы находитесь), и показывает правильную дату для этой минуты. В конвертере отметьте «После захода солнца», если ищете еврейскую дату рождения или события, которое было вечером. Около самого заката, во время бейн ха-шмашот, есть сомнение, и по практическим вопросам обращаются к раввину.</p>
  <h3>Как узнать свою дату рождения по еврейскому календарю</h3>
  <p>Введите дату рождения в разделе «Еврейская дата рождения» и отметьте, было ли рождение после захода солнца. Появится еврейская дата рождения, дата бар-мицвы (мальчику 13 лет) или бат-мицвы (девочке 12 лет) по еврейскому и по обычному календарю, суббота после неё с недельной главой Торы и список еврейских дней рождения на ближайшие годы. Калькулятор знает, что происходит в високосном году, когда в году два месяца Адар, и в месяце, где нет 30-го числа. Отдельная страница только о днях рождения, на 30 лет вперёд и с файлом для календаря – <a href="/kodesh/taarich-ivri/ru/den-rozhdeniya/">калькулятор еврейского дня рождения</a>.</p>
  <h3>Перевод еврейской даты в обычную</h3>
  <p>Выберите еврейский день, месяц и год, и страница покажет обычную дату и день недели. Год можно написать цифрами, например ${HY}, или еврейскими буквами, например ${he(C.gem(HY))}. Список месяцев сам меняется в зависимости от года: в високосном году есть Адар I и Адар II. Если выбрать дату, которой в этом году нет, например 30 хешвана в году, где в хешване 29 дней, страница так и скажет и не придумает дату.</p>
  <h3>Йорцайт – годовщина кончины</h3>
  <p>Йорцайт (на иврите – «азкара») отмечают каждый год в еврейскую дату кончины: зажигают свечу, читают кадиш, посещают могилу. Введите обычную дату кончины и отметьте, было ли это после захода солнца. Страница покажет еврейскую дату кончины и даты йорцайта на пять ближайших лет – по еврейскому и по обычному календарю, вместе с вечером, когда йорцайт начинается. Для кончины в месяце Адар или 30-го числа месяца действуют особые правила; расчёт следует принятому обычаю, а в сомнительных случаях спрашивают раввина. Даты на 30 лет вперёд, вечер зажигания свечи и список для всей семьи – в <a href="/kodesh/yahrzeit/ru/">калькуляторе йорцайта</a>.</p>
  <h3>Дни недели на иврите</h3>
  <p>На иврите у дней недели нет отдельных названий, кроме субботы: их считают от субботы. Воскресенье – ${he('יום ראשון')} (йом ришон, «первый день»), понедельник – ${he('יום שני')} (йом шени), вторник – ${he('יום שלישי')} (йом шлиши), среда – ${he('יום רביעי')} (йом ревии), четверг – ${he('יום חמישי')} (йом хамиши), пятница – ${he('יום שישי')} (йом шиши), а суббота – ${he('שבת')} (шаббат).</p>
  <h3>Ещё на русском языке</h3>
  <p>Еврейский календарь на месяц, с праздниками, постами, Рош ходешем и недельными главами: <a href="/kodesh/luach-ivri/ru/">еврейский календарь</a>. Список праздников по годам с коротким рассказом о каждом: <a href="/kodesh/luach-ivri/ru/prazdniki/">еврейские праздники</a>. Молитвы с транслитерацией: <a href="/kodesh/shema-israel/ru/">Шма Исраэль</a>, <a href="/kodesh/birkat-hamazon/ru/">Биркат ха-Мазон</a> и <a href="/kodesh/tefilat-haderech/ru/">дорожная молитва</a>. Для тех, кто проходит гиюр в Израиле: <a href="/kodesh/giur/ru/">подготовка к гиюру</a>.</p>
  <h3>Почему это бесплатно</h3>
  <p>Страница – часть проекта «Инструменты Гилада Рахамима»: простые инструменты, бесплатно, без регистрации и без рекламы. Расчёт делается прямо в вашем телефоне, по обычаю Земли Израиля, с помощью открытой библиотеки, на которой работают многие еврейские календари в мире.</p>`,
      faqT: 'Вопросы и ответы',
      qa: [
        ['Какой сейчас день по еврейскому календарю?', 'Сегодняшняя еврейская дата крупно написана вверху страницы и обновляется сама. Вечером, после захода солнца, страница показывает уже дату следующего дня, потому что еврейский день начинается на закате.'],
        ['Какой сейчас год у евреев в ' + GY + ' году?', 'В ' + GY + ' году до Рош ха-Шана шёл ' + HYJAN + ' год, а с Рош ха-Шана (' + C.greg(Y0.start) + ') идёт ' + HY + ' год. Еврейский год начинается осенью, в первый день месяца Тишрей.'],
        ['Когда Рош ха-Шана?', 'Рош ха-Шана ' + HY + ' года был ' + C.greg(Y0.start) + ' (начался накануне вечером, ' + rhEve(Y0) + '). Рош ха-Шана ' + (HY + 1) + ' года – ' + C.greg(Y1.start) + ', начинается вечером ' + rhEve(Y1) + '.'],
        ['Как узнать свою дату рождения по еврейскому календарю?', 'Введите обычную дату рождения в разделе «Еврейская дата рождения» и отметьте, было ли это после захода солнца. Появится еврейская дата рождения, дата бар-мицвы или бат-мицвы и еврейские дни рождения на ближайшие годы.'],
        ['Какой сегодня день недели на иврите?', 'Дни недели на иврите считают от субботы: воскресенье – йом ришон («первый день»), понедельник – йом шени, вторник – йом шлиши, среда – йом ревии, четверг – йом хамиши, пятница – йом шиши, суббота – шаббат.'],
        ['Когда бар-мицва по еврейскому календарю?', 'Бар-мицва – в 13-й еврейский день рождения мальчика, бат-мицва – в 12-й еврейский день рождения девочки. Введите дату рождения, и калькулятор покажет еврейскую и обычную дату, а также субботу после неё.'],
        ['Как рассчитать йорцайт?', 'Введите дату кончины в разделе «Йорцайт» и отметьте, было ли это после захода солнца. Страница покажет еврейскую дату кончины и даты йорцайта на пять ближайших лет. Йорцайт начинается накануне вечером.'],
        ['Это бесплатно?', 'Да. Все расчёты бесплатны, без регистрации и без рекламы. Даты, которые вы вводите, остаются только в вашем телефоне.']
      ]
    };
  }

  function fr() {
    return {
      tool: 'taarich_ivri_fr', crumbRoot: 'Outils juifs',
      title: 'Date hébraïque aujourd\'hui et convertisseur de date juive',
      description: 'Date hébraïque aujourd\'hui selon le coucher du soleil. Convertisseur de date juive dans les deux sens, bar-mitsva, yahrzeit. Gratuit.',
      og: 'Date hébraïque aujourd\'hui et convertisseur de date juive', crumb: 'Date hébraïque et convertisseur',
      h1: 'Date hébraïque aujourd\'hui et convertisseur de date',
      sub: 'La date d’aujourd’hui dans le calendrier juif, n’importe quelle date convertie en date hébraïque et inversement, anniversaire hébraïque, bar-mitsva et yahrzeit.',
      tabs: ['Civile → hébraïque', 'Hébraïque → civile', 'Bar-mitsva', 'Yahrzeit', 'Calendrier'],
      place: 'Coucher du soleil à', placeOpt: '(c’est à ce moment que la date hébraïque change)',
      waToday: 'Envoyer la date hébraïque', copy: 'Copier', send: 'Envoyer',
      disc: 'Le jour hébraïque commence au coucher du soleil. Le coucher est calculé pour la ville choisie, au niveau de la mer. Près du coucher du soleil (bein hachemachot), pour une question pratique, demandez à un rabbin.',
      g2hH: 'Convertir une date civile en date hébraïque', gdate: 'Date civile', gafter: 'Après le coucher du soleil (soir ou nuit)',
      h2gH: 'Convertir une date hébraïque en date civile', hday: 'Jour', hmon: 'Mois', hyear: 'Année',
      hyDisc: 'Écrivez l’année en chiffres (' + HY + ') ou en lettres hébraïques (' + he(C.gem(HY)) + '). Une année embolismique a Adar I et Adar II ; une année ordinaire n’a qu’un Adar.',
      bmH: 'Anniversaire hébraïque, bar-mitsva et bat-mitsva', who: 'Qui est né(e) ?', boy: 'Garçon (bar-mitsva, 13 ans)', girl: 'Fille (bat-mitsva, 12 ans)',
      bdate: 'Date de naissance', bafter: 'Naissance après le coucher du soleil',
      bmDisc: 'La date de naissance reste sur votre téléphone et n’est envoyée nulle part. Dans les cas particuliers (naissance à bein hachemachot, 30 Adar I), demandez à un rabbin.',
      yzH2: 'Yahrzeit : l’anniversaire du décès dans le calendrier hébraïque', ydate: 'Date du décès', yafter: 'Décès après le coucher du soleil',
      yzEx: 'Exemple : ' + C.greg(yex) + '. Saisissez la date et le résultat s’actualise.',
      yzDisc: 'Le yahrzeit se marque à la date hébraïque du décès et commence la veille au soir. Pour le jour de l’enterrement, la première année et les cas particuliers, demandez à un rabbin.',
      nextH: 'La date hébraïque des prochains jours', toCal: 'Calendrier hébraïque complet →',
      seo: `<h2 id="seo-h">Date hébraïque d’aujourd’hui : comment la connaître et convertir une date</h2>
  <p>En haut de la page, la date hébraïque d’aujourd’hui s’affiche en grand, en français et en lettres hébraïques, avec le jour de la semaine et la date civile. En dessous, trois outils : un convertisseur de date civile en date hébraïque, un convertisseur de date hébraïque en date civile, et un calculateur d’anniversaire hébraïque avec la date de la bar-mitsva ou de la bat-mitsva. Un calculateur de yahrzeit donne aussi la date anniversaire d’un décès. Les résultats apparaissent aussitôt, sans bouton, et vous pouvez les envoyer sur WhatsApp ou les copier. La page fonctionne sur tous les téléphones, sans publicité ni inscription, et rien de ce que vous saisissez n’est envoyé à un serveur.</p>
  <h3>Quelle est l’année hébraïque en ${GY} ?</h3>
  <p>Aujourd’hui, nous sommes le ${C.heb(hd)} (${he(C.hebHe(hd))}), en l’année hébraïque ${HY}. L’année juive commence à l’automne, à Roch Hachana, le 1er Tichri. L’année ${GY} recouvre donc deux années hébraïques : jusqu’à Roch Hachana, c’était ${HYJAN}, et depuis Roch Hachana (${C.greg(Y0.start)}), c’est ${HYJAN + 1}. L’année suivante, ${HY + 1}, commence le ${C.greg(Y1.start)}, à partir de la veille au soir. ${Y0.leap ? 'L’année ' + HY + ' est une année embolismique de 13 mois.' : 'L’année ' + HY + ' est une année ordinaire de 12 mois.'}</p>
  <h3>Pourquoi la date hébraïque change le soir</h3>
  <p>Dans le calendrier juif, le jour commence au coucher du soleil et non à minuit, comme le dit la Torah : « il y eut un soir, il y eut un matin ». Ainsi, le mercredi soir, après le coucher du soleil, nous sommes déjà à la date hébraïque du jeudi. La page vérifie l’heure et le coucher du soleil dans la ville choisie (ou là où vous êtes) et affiche la bonne date hébraïque à cet instant. Dans le convertisseur, cochez « Après le coucher du soleil » quand vous cherchez la date hébraïque d’une naissance ou d’un événement survenu le soir. Tout près du coucher du soleil, pendant bein hachemachot, il y a un doute, et les questions pratiques se posent à un rabbin.</p>
  <h3>Convertisseur de date hébraïque : de la date civile à la date juive, et inversement</h3>
  <p>Choisissez n’importe quelle date civile entre ${I.GY_MIN} et ${I.GY_MAX} et voyez la date hébraïque, le jour de la semaine, ainsi que la fête ou la paracha de ce jour. Pour faire l’inverse, choisissez un jour, un mois et une année hébraïques, et obtenez la date civile. L’année peut s’écrire en chiffres, comme ${HY}, ou en lettres hébraïques, comme ${he(C.gem(HY))}. La liste des mois s’adapte seule : dans une année embolismique, il y a Adar I et Adar II. Si vous choisissez une date qui n’existe pas cette année-là, comme le 30 Hechvan dans une année où Hechvan a 29 jours, la page l’indique et n’invente pas de date.</p>
  <h3>Anniversaire hébraïque et date de la bar-mitsva</h3>
  <p>La bar-mitsva tombe au 13e anniversaire hébraïque d’un garçon, et la bat-mitsva au 12e anniversaire hébraïque d’une fille. Saisissez la date de naissance civile, cochez si la naissance a eu lieu après le coucher du soleil, et vous obtenez la date de naissance hébraïque, la date de la bar-mitsva ou de la bat-mitsva dans les deux calendriers, le Chabbat suivant avec sa paracha (celui où le garçon est généralement appelé à la Torah), et la liste des anniversaires hébraïques des prochaines années. Le calculateur gère les années embolismiques avec deux mois d’Adar et les mois sans 30e jour. Pour une page consacrée uniquement à l’anniversaire, avec 30 ans à venir et un fichier à ajouter au calendrier, utilisez le <a href="/kodesh/taarich-ivri/fr/hebrew-birthday/">calcul de l’anniversaire hébraïque</a>.</p>
  <h3>Calculateur de yahrzeit</h3>
  <p>Le yahrzeit est l’anniversaire annuel d’un décès dans le calendrier hébraïque : on allume une bougie du souvenir, on dit le Kaddish, et la famille se rend souvent sur la tombe. Saisissez la date civile du décès et cochez s’il a eu lieu après le coucher du soleil. La page affiche la date hébraïque du décès et les dates du yahrzeit pour les cinq prochaines années, avec le soir où chacune commence. Un décès en Adar ou le 30 d’un mois obéit à des règles particulières ; le calcul suit l’usage courant, et en cas de doute il faut demander à un rabbin. Pour 30 ans à venir, une liste familiale et un fichier pour le calendrier, utilisez le <a href="/kodesh/yahrzeit/fr/">calculateur de yahrzeit</a> complet.</p>
  <h3>Les 12 mois du calendrier hébraïque</h3>
  <p>Le calendrier hébraïque est luni-solaire : les mois suivent la lune et les années sont ajustées sur le soleil. Chaque mois compte 29 ou 30 jours et commence par Roch Hodech. Les mois sont Tichri, Hechvan, Kislev, Tévet, Chevat, Adar, Nissan, Iyar, Sivan, Tamouz, Av et Eloul. Sept fois en dix-neuf ans, une année embolismique ajoute un 13e mois, et il y a alors Adar I et Adar II. La vue complète mois par mois, avec les fêtes et les jeûnes, se trouve sur la page du <a href="${CAL}">calendrier hébraïque</a>.</p>
  <h3>Plus en français</h3>
  <p>Toutes les fêtes juives de ${CIV.getFullYear()} et ${CIV.getFullYear() + 1} : <a href="/kodesh/luach-ivri/fr/holidays/">fêtes juives ${CIV.getFullYear()}</a>. Vous débutez avec les lettres hébraïques ? Commencez par <a href="/kodesh/alefbet/fr/">le tableau de l’alef-bet</a>. Additionnez les lettres d’un mot ou d’un prénom hébreu avec le <a href="/kodesh/gimatria/fr/">calculateur de guematria</a>. La paracha de la semaine et le calendrier complet des parachiot : <a href="/kodesh/parasha/fr/">paracha de la semaine</a>. Les <a href="/kodesh/shabat/fr/">horaires d’entrée et de sortie du Chabbat</a> pour votre ville ont leur propre page, de même que les <a href="/kodesh/zmanim/fr/">zmanim</a>, les heures halachiques du jour. Pour le Chabbat, voyez aussi la <a href="/kodesh/havdala/fr/">havdala</a>. Pour celles et ceux qui préparent une conversion orthodoxe : <a href="/kodesh/giur/fr/">guide d’étude du guiour</a>.</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>Cette page fait partie de hakelim.com, le projet d’outils de Guilad Rahamim : un projet de bienfaisance, sans but lucratif, d’outils simples, gratuits, sans limite, sans inscription et sans publicité. Le calcul se fait sur votre propre téléphone, selon l’usage de la Terre d’Israël, avec une bibliothèque libre qui sert de base à de nombreux calendriers juifs dans le monde.</p>`,
      faqT: 'Questions et réponses',
      qa: [
        ['Quelle est la date hébraïque d’aujourd’hui ?', 'La date hébraïque d’aujourd’hui s’affiche en grand en haut de la page et se met à jour toute seule. Le soir, après le coucher du soleil, la page affiche déjà la date du lendemain, car le jour hébraïque commence au coucher du soleil.'],
        ['Quelle est l’année hébraïque en ' + GY + ' ?', GY + ' recouvre deux années hébraïques : ' + HYJAN + ' jusqu’à Roch Hachana, puis ' + (HYJAN + 1) + ' à partir de Roch Hachana, le ' + C.greg(C.yearInfo(HYJAN + 1).start) + '. L’année juive commence à l’automne, le 1er Tichri.'],
        ['Dans quelle année hébraïque sommes-nous maintenant ?', 'Nous sommes en l’année hébraïque ' + HY + '. Elle a commencé le ' + C.greg(Y0.start) + ', et ' + (HY + 1) + ' commence le ' + C.greg(Y1.start) + '.'],
        ['Comment convertir une date civile en date hébraïque ?', 'Choisissez la date dans « Convertir une date civile en date hébraïque » et cochez « Après le coucher du soleil » si c’était le soir. La date hébraïque s’affiche aussitôt, avec le jour de la semaine et la fête ou la paracha.'],
        ['Quand tombe la bar-mitsva dans le calendrier hébraïque ?', 'La bar-mitsva tombe au 13e anniversaire hébraïque d’un garçon, la bat-mitsva au 12e d’une fille. Saisissez la date de naissance : le calculateur donne la date hébraïque et civile, ainsi que le Chabbat suivant.'],
        ['Comment calculer un yahrzeit ?', 'Saisissez la date du décès dans la section yahrzeit et cochez si c’était après le coucher du soleil. La page affiche la date hébraïque du décès et les dates du yahrzeit pour les cinq prochaines années. Le yahrzeit commence la veille au soir.'],
        ['Quels sont les 12 mois du calendrier hébraïque ?', 'Tichri, Hechvan, Kislev, Tévet, Chevat, Adar, Nissan, Iyar, Sivan, Tamouz, Av et Eloul. Dans une année embolismique, il y a Adar I et Adar II, donc l’année compte 13 mois.'],
        ['Est-ce gratuit ?', 'Oui. Tout est gratuit, sans inscription et sans publicité. Les dates que vous saisissez restent sur votre téléphone.']
      ]
    };
  }

  function en() {
    return {
      tool: 'taarich_ivri_en', crumbRoot: 'Jewish tools',
      title: 'Hebrew Date Today & Hebrew Date Converter – Bar Mitzvah, Yahrzeit',
      description: "Hebrew date today, by sunset in your city. Free Hebrew date converter both ways, Hebrew birthday, Bar Mitzvah and yahrzeit calculator. No ads, no sign-up.",
      og: 'Hebrew Date Today & Hebrew Date Converter', crumb: 'Hebrew date converter',
      h1: 'Hebrew Date Today and Hebrew Date Converter',
      sub: "Today's date on the Jewish calendar, any date converted to Hebrew and back, Hebrew birthday, Bar Mitzvah and yahrzeit.",
      tabs: ['Gregorian → Hebrew', 'Hebrew → Gregorian', 'Bar Mitzvah', 'Yahrzeit', 'Calendar'],
      place: 'Sunset in', placeOpt: '(when the Hebrew date changes)',
      waToday: 'Send the Hebrew date', copy: 'Copy', send: 'Send',
      disc: 'The Hebrew day begins at sunset. Sunset is calculated for the chosen city, at sea level. Close to sunset (bein hashmashot), ask a rabbi about practical questions.',
      g2hH: 'Convert a Gregorian date to Hebrew', gdate: 'Gregorian date', gafter: 'After sunset (evening or night)',
      h2gH: 'Convert a Hebrew date to Gregorian', hday: 'Day', hmon: 'Month', hyear: 'Year',
      hyDisc: 'Type the year in numbers (' + HY + ') or in Hebrew letters (' + he(C.gem(HY)) + '). A leap year has Adar I and Adar II; a regular year has one Adar.',
      bmH: 'Hebrew birthday, Bar Mitzvah and Bat Mitzvah calculator', who: 'Who was born?', boy: 'Boy (Bar Mitzvah, 13)', girl: 'Girl (Bat Mitzvah, 12)',
      bdate: 'Date of birth', bafter: 'Born after sunset',
      bmDisc: 'The birth date stays on your phone and is not sent anywhere. In special cases (birth at bein hashmashot, 30 Adar I) ask a rabbi.',
      yzH2: 'Yahrzeit calculator: the anniversary on the Hebrew calendar', ydate: 'Date of passing', yafter: 'Passed away after sunset',
      yzEx: 'Example: ' + C.greg(yex) + '. Enter the date and the result updates.',
      yzDisc: 'The yahrzeit is observed on the Hebrew date of passing and begins the evening before. About the day of burial, the first year and special cases, ask a rabbi.',
      nextH: 'The Hebrew date in the coming days', toCal: 'Full Hebrew calendar →',
      seo: `<h2 id="seo-h">Hebrew date today: what it is and how to convert dates</h2>
  <p>The top of the page shows today's Hebrew date in large letters, in English and in Hebrew, with the day of the week and the Gregorian date. Below it are three tools: a Gregorian to Hebrew date converter, a Hebrew to Gregorian converter, and a Hebrew birthday calculator with the Bar Mitzvah or Bat Mitzvah date. There is also a yahrzeit calculator for the anniversary of a passing. Results appear at once, without pressing a button, and you can send them on WhatsApp or copy them. The page works on any phone, with no ads and no sign-up, and nothing you type is sent to a server.</p>
  <h3>Which Hebrew year is ${GY}?</h3>
  <p>Today is ${C.heb(hd)} (${he(C.hebHe(hd))}), in the Hebrew year ${HY}. The Jewish year begins in the autumn, on Rosh Hashanah, the 1st of Tishrei. So ${GY} spans two Hebrew years: until Rosh Hashanah it was ${HYJAN}, and from Rosh Hashanah (${C.greg(Y0.start)}) it is ${HYJAN + 1}. The next year, ${HY + 1}, begins on ${C.greg(Y1.start)}, starting the evening before. ${Y0.leap ? 'The year ' + HY + ' is a leap year with 13 months.' : 'The year ' + HY + ' is a regular year with 12 months.'}</p>
  <h3>Why the Hebrew date changes in the evening</h3>
  <p>On the Jewish calendar a day begins at sunset, not at midnight, as the Torah says: "and there was evening and there was morning". So on Wednesday evening, after sunset, it is already Thursday's Hebrew date. The page checks the time and the sunset in the city you choose (or where you are) and shows the right Hebrew date for this moment. In the converter, tick "After sunset" when you look up the Hebrew date of a birth or an event that happened in the evening. Very close to sunset, in the time called bein hashmashot, there is a doubt, and practical questions go to a rabbi.</p>
  <h3>Hebrew date converter: Gregorian to Hebrew and back</h3>
  <p>Pick any Gregorian date from ${I.GY_MIN} to ${I.GY_MAX} and see the Hebrew date, the day of the week, and the holiday or Torah portion of that day. To go the other way, choose a Hebrew day, month and year, and get the Gregorian date. The year can be typed as a number, like ${HY}, or in Hebrew letters, like ${he(C.gem(HY))}. The list of months changes by itself: in a leap year there are Adar I and Adar II. If you pick a date that does not exist that year, such as 30 Cheshvan in a year when Cheshvan has 29 days, the page says so and does not invent a date.</p>
  <h3>Hebrew birthday and Bar Mitzvah date</h3>
  <p>A Bar Mitzvah is on a boy's 13th Hebrew birthday, and a Bat Mitzvah on a girl's 12th Hebrew birthday. Enter the Gregorian date of birth, tick whether the birth was after sunset, and you get the Hebrew birth date, the Bar or Bat Mitzvah date on both calendars, the Shabbat after it with its Torah portion (when the boy is usually called up to the Torah), and a list of Hebrew birthdays for the coming years. The calculator handles leap years with two months of Adar and months without a 30th day. For a page only about birthdays, with 30 years ahead and an add-to-calendar file, use the <a href="/kodesh/taarich-ivri/en/hebrew-birthday/">Hebrew birthday calculator</a>.</p>
  <h3>Yahrzeit calculator</h3>
  <p>A yahrzeit is the yearly anniversary of a passing on the Hebrew calendar: a memorial candle is lit, Kaddish is said, and the family often visits the grave. Enter the Gregorian date of passing and tick whether it was after sunset. The page shows the Hebrew date of passing and the yahrzeit dates for the next five years, with the evening on which each one begins. A passing in Adar or on the 30th of a month has special rules; the calculation follows the common custom, and in doubtful cases ask a rabbi. For 30 years ahead, a family list and an add-to-calendar file, use the full <a href="/kodesh/yahrzeit/en/">yahrzeit calculator</a>.</p>
  <h3>The 12 months of the Hebrew calendar</h3>
  <p>The Hebrew calendar is lunisolar: months follow the moon and years are aligned with the sun. Each month has 29 or 30 days and begins with Rosh Chodesh. The months are Tishrei, Cheshvan, Kislev, Tevet, Shevat, Adar, Nisan, Iyar, Sivan, Tammuz, Av and Elul. Seven times in nineteen years a leap year adds a 13th month, and then there are Adar I and Adar II. The full month-by-month view, with holidays and fast days, is on the <a href="${CAL}">Hebrew calendar</a> page.</p>
  <h3>More in English</h3>
  <p>Every Jewish holiday of ${CIV.getFullYear()} and ${CIV.getFullYear() + 1}, with the dates for the USA: <a href="/kodesh/luach-ivri/en/holidays/">Jewish holidays ${CIV.getFullYear()}</a>. New to Hebrew letters? Start with <a href="/kodesh/alefbet/en/">the Hebrew alphabet chart</a>. Add up the letters of any Hebrew word or name with the <a href="/kodesh/gimatria/en/">gematria calculator</a>. This week's Torah portion and the full parsha calendar: <a href="/kodesh/parasha/en/">Torah portion this week</a>. This week's <a href="/kodesh/shabat/en/">Shabbat candle lighting times</a> for your city are on their own page. Today's halachic times for your city: <a href="/kodesh/zmanim/en/">zmanim</a>. Prayers in Hebrew with English transliteration: <a href="/kodesh/shema-israel/en/">Shema Israel</a>, <a href="/kodesh/birkat-hamazon/en/">Birkat Hamazon (Grace after Meals)</a> and <a href="/kodesh/tefilat-haderech/en/">Tefilat HaDerech, the Traveler's Prayer</a>. For people going through an Orthodox conversion in Israel: <a href="/kodesh/giur/en/">conversion study guide</a>.</p>
  <h3>Why it is free</h3>
  <p>This page is part of hakelim.com, a free chesed project of simple tools: free, unlimited, no sign-up and no ads. The calculation runs on your own phone, by the custom of the Land of Israel, using an open-source library that powers many Jewish calendars around the world.</p>`,
      faqT: 'Questions and answers',
      qa: [
        ["What is today's Hebrew date?", "Today's Hebrew date is shown in large letters at the top of the page and updates by itself. In the evening, after sunset, the page already shows the next day's date, because the Hebrew day begins at sunset."],
        ['Which Hebrew year is ' + GY + '?', GY + ' spans two Hebrew years: ' + HYJAN + ' until Rosh Hashanah, and ' + (HYJAN + 1) + ' from Rosh Hashanah on ' + C.greg(C.yearInfo(HYJAN + 1).start) + '. The Jewish year begins in the autumn, on the 1st of Tishrei.'],
        ["What's the Hebrew year right now?", 'It is now the Hebrew year ' + HY + '. It began on ' + C.greg(Y0.start) + ', and ' + (HY + 1) + ' begins on ' + C.greg(Y1.start) + '.'],
        ['How do I convert a Gregorian date to a Hebrew date?', 'Choose the date in "Convert a Gregorian date to Hebrew", and tick "After sunset" if it was in the evening. The Hebrew date appears at once, with the day of the week and the holiday or Torah portion.'],
        ['When is a Bar Mitzvah on the Hebrew calendar?', "A Bar Mitzvah is on a boy's 13th Hebrew birthday, and a Bat Mitzvah on a girl's 12th. Enter the date of birth, and the calculator shows the Hebrew and Gregorian date and the Shabbat after it."],
        ['How do I calculate a yahrzeit?', 'Enter the date of passing in the yahrzeit section and tick whether it was after sunset. The page shows the Hebrew date of passing and the yahrzeit dates for the next five years. A yahrzeit begins the evening before.'],
        ['What are the 12 months of the Hebrew calendar?', 'Tishrei, Cheshvan, Kislev, Tevet, Shevat, Adar, Nisan, Iyar, Sivan, Tammuz, Av and Elul. In a leap year there are Adar I and Adar II, so the year has 13 months.'],
        ['Is it free?', 'Yes. Everything is free, with no sign-up and no ads. The dates you type stay on your phone.']
      ]
    };
  }

  const meta = {
    site: 'kodesh', lang, alt: ALT2, crumb_root: P.crumbRoot, tool: P.tool, no_hub: true,
    title: P.title, description: P.description, og_title: P.og, priority: '0.8',
    crumbs: [[P.crumb, null]],
    head: '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-ivri.css"><link rel="stylesheet" href="/assets/lang-switch.css">' + faqLd(P.qa),
    foot: '<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script><script src="/assets/kodesh-ivri-' + lang + '.js" defer></script><script src="/assets/kodesh-taarich-l.js" defer></script><script src="/assets/kodesh-ivri.js" defer></script>'
  };
  const cityOpts = I.CITIES.map(c => `<option value="${c[0]}"${c[0] === 'yerushalaim' ? ' selected' : ''}>${L.TI.CITY[c[0]] ? L.TI.CITY[c[0]][0] : c[1]}</option>`).join('') + `<option value="gps">${L.TI.M.gps}</option>`;
  const dayOpts = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${i + 1 === hd.getDate() ? ' selected' : ''}>${i + 1}</option>`).join('');
  const monOpts = C.hmonths(HY).map(k => `<option value="${k}"${k === hd.getMonth() ? ' selected' : ''}>${C.mon(k, HY)}</option>`).join('');
  const share = (id, gold) => `<div class="share-row"><a class="btn ${gold ? 'btn-gold' : 'btn-line'} btn-sm" href="#" id="${id}-wa" target="_blank" rel="noopener">${WA} ${P.send}</a><button class="btn btn-line btn-sm" type="button" id="${id}-copy">${P.copy}</button></div>`;
  const body = `<header class="k-hero">
  <h1>${P.h1}</h1>
  <p class="sub">${P.sub}</p>
</header>
${LANGNAV(lang, ALT2)}
<div class="tool" id="ti">
  <nav class="iv-tabs" aria-label="${P.h1}"><a href="#ti-g2h-h">${P.tabs[0]}</a><a href="#ti-h2g-h">${P.tabs[1]}</a><a href="#ti-bm-h">${P.tabs[2]}</a><a href="#ti-yz-h">${P.tabs[3]}</a><a href="${CAL}">${P.tabs[4]}</a></nav>
  <div class="res iv-hero" id="ti-today" aria-live="polite">${V.todayHtml(T, true)}</div>
  <form class="k-form" novalidate onsubmit="return false" style="margin-top:.8rem">
    <div class="field"><label for="ti-place">${P.place} <span class="opt">${P.placeOpt}</span></label><select id="ti-place">${cityOpts}</select></div>
    <p class="iv-sub" id="ti-st" role="status"></p>
  </form>
  <div class="share-row">
    <a class="btn btn-gold btn-sm" href="#" id="ti-wa" target="_blank" rel="noopener">${WA} ${P.waToday}</a>
    <button class="btn btn-line btn-sm" type="button" id="ti-copy">${P.copy}</button>
  </div>
  <p class="disclaimer">${P.disc}</p>
</div>

<section class="k-sec" aria-labelledby="ti-g2h-h">
  <h2 id="ti-g2h-h">${P.g2hH}</h2>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><label for="ti-gdate">${P.gdate}</label><input id="ti-gdate" type="date" min="${I.GY_MIN}-01-01" max="${I.GY_MAX}-12-31" value="${C.key(CIV)}"></div>
    <label class="check"><input type="checkbox" id="ti-gafter"> <span>${P.gafter}</span></label>
  </form>
  <div class="res" id="ti-g2h-res" aria-live="polite">${V.g2hHtml(CIV, false)}</div>
  ${share('ti-g2h')}
</section>

<section class="k-sec" aria-labelledby="ti-h2g-h">
  <h2 id="ti-h2g-h">${P.h2gH}</h2>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="iv-row">
      <div class="field"><label for="ti-hday">${P.hday}</label><select id="ti-hday">${dayOpts}</select></div>
      <div class="field"><label for="ti-hmon">${P.hmon}</label><select id="ti-hmon">${monOpts}</select></div>
      <div class="field"><label for="ti-hyear">${P.hyear}</label><input id="ti-hyear" type="text" inputmode="text" autocomplete="off" value="${HY}" aria-describedby="ti-hyear-eq"></div>
    </div>
    <p class="iv-yeq" id="ti-hyear-eq">= ${he(C.gem(HY))} (${HY})${Y0.leap ? L.TI.M.leap : ''}</p>
  </form>
  <div class="res" id="ti-h2g-res" aria-live="polite">${V.h2gHtml(HY, hd.getMonth(), hd.getDate())}</div>
  ${share('ti-h2g')}
  <p class="disclaimer">${P.hyDisc}</p>
</section>

<section class="k-sec" aria-labelledby="ti-bm-h">
  <h2 id="ti-bm-h">${P.bmH}</h2>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><span class="label">${P.who}</span><div class="radios"><label><input type="radio" name="ti-sex" value="boy" checked> ${P.boy}</label><label><input type="radio" name="ti-sex" value="girl"> ${P.girl}</label></div></div>
    <div class="field"><label for="ti-bdate">${P.bdate}</label><input id="ti-bdate" type="date" min="${I.GY_MIN}-01-01" max="${I.GY_MAX - 14}-12-31"></div>
    <label class="check"><input type="checkbox" id="ti-bafter"> <span>${P.bafter}</span></label>
  </form>
  <div id="ti-bm-res" aria-live="polite">${V.bmHtml(ex, false, false, CIV, true)}</div>
  ${share('ti-bm', true)}
  <p class="disclaimer">${P.bmDisc}</p>
</section>

<section class="k-sec" aria-labelledby="ti-yz-h">
  <h2 id="ti-yz-h">${P.yzH2}</h2>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><label for="ti-yz-date">${P.ydate}</label><input id="ti-yz-date" type="date" min="${I.GY_MIN}-01-01" max="${I.GY_MAX}-12-31"></div>
    <label class="check"><input type="checkbox" id="ti-yz-after"> <span>${P.yafter}</span></label>
  </form>
  <div id="ti-yz-res" aria-live="polite"><p class="iv-ex">${P.yzEx}</p>${V.yzHtml(yex, false, CIV)}</div>
  ${share('ti-yz')}
  <p class="disclaimer">${P.yzDisc}</p>
</section>

<section class="k-sec" aria-labelledby="ti-next-h">
  <h2 id="ti-next-h">${P.nextH}</h2>
  <div id="ti-next">${V.nextDaysHtml(CIV, 14, true)}</div>
  <div class="share-row"><a class="btn btn-line btn-sm" href="${CAL}">${P.toCal}</a></div>
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  ${P.seo}
</section>
${faqHtml(P.qa, P.faqT)}
<!--/seo-txt-->
`;
  write(path.join(ROOT, 'src/pages' + HERE), meta, body);
  return HERE;
};
