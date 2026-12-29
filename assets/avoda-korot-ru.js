// קורות חיים: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('ko-form'), card = $('ko-card');
  if (!form || !card) return;
  var KEY = L10N({ he: 'kelim-avoda-korot', fr: 'kelim-avoda-korot-fr' }), TOOL = L10N({ he: 'avoda_korot', fr: 'avoda_korot_fr' });
  var FIELDS = ['name', 'role', 'phone', 'mail', 'city', 'about', 'army', 'skills', 'lang', 'extra'];
  // בכניסה הראשונה: דוגמה מלאה (אדם בדוי), כדי שיהיה ברור איך הדף נראה.
  var EX = L10N({ he: { demo: 1, theme: 'lavan', name: 'Йоси Коэн', role: 'Кладовщик или водитель доставки, полная занятость', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ашкелон',
    about: 'Ответственный, пунктуальный, люблю работать с людьми. Привык к физическому труду и гибким часам. Ищу стабильное место надолго.',
    jobs: [
      { yr: L10N({ he: '2023 – сегодня', fr: '2023 – aujourd\'hui' }), t: L10N({ he: 'Кладовщик', fr: 'Magasinier' }), at: 'Сеть магазинов товаров для дома, Ашкелон', d: 'Приёмка товара, инвентаризация и порядок на складе. Отвечал за двух новых сотрудников.' },
      { yr: '2020 – 2023', t: 'Курьер', at: 'Служба доставки, южный район', d: '60–80 доставок в день, работа с клиентами.' }
    ],
    edu: [
      { yr: '2024', t: 'Курс водителя погрузчика', at: 'Профессиональный колледж' },
      { yr: '2016 – 2019', t: 'Аттестат зрелости (багрут)', at: 'Общеобразовательная старшая школа' }
    ],
    army: 'Боевая служба, 2019–2022. Сержант, командир группы.',
    skills: 'Водительские права категории B и на погрузчик\nРабота в команде и руководство людьми\nExcel и Word на базовом уровне',
    lang: 'Иврит – родной, английский – хороший', extra: 'Раз в неделю волонтёр в продовольственном банке' }, fr: { demo: 1, theme: 'lavan', name: 'Yossi Cohen', role: 'Magasinier ou chauffeur-livreur, temps plein', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ashkelon',
    about: 'Responsable, ponctuel, j\'aime travailler en équipe. Habitué au travail physique et aux horaires flexibles. Je cherche un poste stable à long terme.',
    jobs: [
      { yr: '2023 – aujourd\'hui', t: 'Magasinier', at: 'Chaîne de magasins de maison, Ashkelon', d: 'Réception des marchandises, inventaire et rangement de l\'entrepôt. Responsable de deux nouveaux employés.' },
      { yr: '2020 – 2023', t: 'Coursier', at: 'Société de livraison, région Sud', d: '60 à 80 livraisons par jour, contact avec les clients.' }
    ],
    edu: [
      { yr: '2024', t: 'Formation cariste', at: 'Centre de formation professionnelle' },
      { yr: '2016 – 2019', t: 'Baccalauréat (bagrout)', at: 'Lycée polyvalent' }
    ],
    army: 'Service en unité combattante, 2019–2022. Sergent, chef d\'équipe.',
    skills: 'Permis B et cariste\nTravail en équipe et encadrement\nExcel et Word, niveau de base',
    lang: 'Hébreu – langue maternelle, anglais – bon', extra: 'Bénévole dans une banque alimentaire une fois par semaine' } });
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  st.jobs = st.jobs || []; st.edu = st.edu || [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  // שורות שחוזרות: ניסיון והשכלה
  var ROWS = {
    jobs: { box: 'ko-jobs', f: [['yr', L10N({ he: 'Когда', fr: 'Quand' }), L10N({ he: '2023 – сегодня', fr: '2023 – aujourd\'hui' })], ['t', L10N({ he: 'Должность', fr: 'Poste' }), L10N({ he: 'Кладовщик', fr: 'Magasinier' })], ['at', L10N({ he: 'Где', fr: 'Où' }), L10N({ he: 'Название места, город', fr: 'Nom du lieu, ville' })], ['d', L10N({ he: 'Что я делал(а)', fr: 'Ce que j\'ai fait' }), L10N({ he: 'Одна-две строки', fr: 'Une ligne ou deux' }), 1]] },
    edu: { box: 'ko-edu', f: [['yr', L10N({ he: 'Когда', fr: 'Quand' }), '2024'], ['t', L10N({ he: 'Что я изучал(а)', fr: 'Ce que j\'ai étudié' }), L10N({ he: 'Курс, сертификат или степень', fr: 'Cours, certificat ou diplôme' })], ['at', L10N({ he: 'Где', fr: 'Où' }), L10N({ he: 'Название места', fr: 'Nom du lieu' })]] }
  };
  function rowsHtml(kind) {
    var R = ROWS[kind];
    return st[kind].map(function (r, i) {
      return '<div class="av-row"><button type="button" class="x" data-rm="' + kind + '" data-i="' + i + L10N({ he: '">Убрать</button>', fr: '">Retirer</button>' }) +
        R.f.map(function (f) {
          var id = 'ko-' + kind + '-' + i + '-' + f[0];
          var inp = f[3] ? '<textarea id="' + id + '" data-k="' + kind + '" data-i="' + i + '" data-f="' + f[0] + '" maxlength="300" placeholder="' + f[2] + '">' + esc(r[f[0]]) + '</textarea>'
            : '<input id="' + id + '" type="text" data-k="' + kind + '" data-i="' + i + '" data-f="' + f[0] + '" maxlength="80" placeholder="' + f[2] + '" value="' + esc(r[f[0]]) + '">';
          return '<div class="field"><label for="' + id + '">' + f[1] + '</label>' + inp + '</div>';
        }).join('') + '</div>';
    }).join('');
  }
  function fillRows() { $('ko-jobs').innerHTML = rowsHtml('jobs'); $('ko-edu').innerHTML = rowsHtml('edu'); }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); fillRows(); }
  function filled(r) { return (r.t || '').trim() || (r.at || '').trim(); }
  var text = '';
  function draw() {
    $('ko-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('ko-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var ct = [v('phone'), v('mail'), v('city')].filter(Boolean);
    var jobs = st.jobs.filter(filled), edu = st.edu.filter(filled), sk = lines(st.skills);
    var h = '<h3>' + esc(v('name') || L10N({ he: 'Моё имя', fr: 'Mon nom' })) + '</h3>' + (v('role') ? '<p class="s2">' + esc(v('role')) + '</p>' : '') +
      (ct.length ? '<p class="ct">' + ct.map(esc).join(' · ') + '</p>' : '');
    if (v('about')) h += L10N({ he: '<h4>О себе</h4><p class="nt">', fr: '<h4>Profil</h4><p class="nt">' }) + esc(v('about')) + '</p>';
    if (jobs.length) h += L10N({ he: '<h4>Опыт работы</h4>', fr: '<h4>Expérience professionnelle</h4>' }) + jobs.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div>' + (r.d ? '<p>' + esc(r.d) + '</p>' : '') + '</div>';
    }).join('');
    if (edu.length) h += L10N({ he: '<h4>Образование и курсы</h4>', fr: '<h4>Formation</h4>' }) + edu.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div></div>';
    }).join('');
    if (v('army')) h += L10N({ he: '<h4>Служба</h4><p class="nt">', fr: '<h4>Service</h4><p class="nt">' }) + esc(v('army')) + '</p>';
    if (sk.length) h += L10N({ he: '<h4>Навыки</h4><ul>', fr: '<h4>Compétences</h4><ul>' }) + sk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (v('lang')) h += L10N({ he: '<h4>Языки</h4><p class="nt">', fr: '<h4>Langues</h4><p class="nt">' }) + esc(v('lang')) + '</p>';
    if (v('extra')) h += L10N({ he: '<h4>Волонтёрство и хобби</h4><p class="nt">', fr: '<h4>Bénévolat et loisirs</h4><p class="nt">' }) + esc(v('extra')) + '</p>';
    card.innerHTML = h;
    text = '*' + (v('name') || L10N({ he: 'Резюме', fr: 'CV' })) + '*' + (v('role') ? '\n' + v('role') : '') + (ct.length ? '\n' + ct.join(' · ') : '') +
      (v('about') ? L10N({ he: '\n\n*О себе*\n', fr: '\n\n*Profil*\n' }) + v('about') : '') +
      (jobs.length ? L10N({ he: '\n\n*Опыт работы*\n', fr: '\n\n*Expérience*\n' }) + jobs.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : '') + (r.d ? '\n' + r.d : ''); }).join('\n') : '') +
      (edu.length ? L10N({ he: '\n\n*Образование и курсы*\n', fr: '\n\n*Formation*\n' }) + edu.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : ''); }).join('\n') : '') +
      (v('army') ? L10N({ he: '\n\n*Служба*\n', fr: '\n\n*Service*\n' }) + v('army') : '') + (sk.length ? L10N({ he: '\n\n*Навыки*\n', fr: '\n\n*Compétences*\n' }) + sk.map(function (x) { return '▫️ ' + x; }).join('\n') : '') +
      (v('lang') ? L10N({ he: '\n\n*Языки*\n', fr: '\n\n*Langues*\n' }) + v('lang') : '') + (v('extra') ? L10N({ he: '\n\n*Волонтёрство и хобби*\n', fr: '\n\n*Bénévolat et loisirs*\n' }) + v('extra') : '');
    $('ko-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-k')) st[t.getAttribute('data-k')][+t.getAttribute('data-i')][t.getAttribute('data-f')] = t.value;
    else if (t.name && FIELDS.indexOf(t.name) > -1) st[t.name] = t.value;
    st.demo = 0; save(); draw();
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    st[b.getAttribute('data-rm')].splice(+b.getAttribute('data-i'), 1); st.demo = 0; save(); fillRows(); draw();
  });
  $('ko-add-job').addEventListener('click', function () { st.jobs.push({ yr: '', t: '', at: '', d: '' }); save(); fillRows(); draw(); used('add'); });
  $('ko-add-edu').addEventListener('click', function () { st.edu.push({ yr: '', t: '', at: '' }); save(); fillRows(); draw(); used('add'); });
  $('ko-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, jobs: [{ yr: '', t: '', at: '', d: '' }], edu: [{ yr: '', t: '', at: '' }] }; save(); fill(); draw(); }
  $('ko-clear').addEventListener('click', clear);
  // 13.11.2026: "קורות חיים לדוגמא" – דוגמה מלאה לפי מקצוע (אנשים בדויים). נטענת רק אחרי אישור אם יש כבר פרטים אמיתיים.
  var EXS = L10N({ he: {
    machsan: EX,
    student: { name: 'Ноа Леви', role: 'Студентка педагогики, ищу частичную занятость', phone: '050-0000000', mail: 'noa@example.com', city: 'Беэр-Шева',
      about: 'Студентка второго курса педагогики. Ответственная, организованная, люблю работать с людьми. Свободна по вечерам и в выходные.',
      jobs: [{ yr: L10N({ he: '2023 – сегодня', fr: '2023 – aujourd\'hui' }), t: 'Официантка', at: 'Кафе, Беэр-Шева', d: 'Обслуживание 30 столов за смену, касса и закрытие смены.' }, { yr: '2018 – 2020', t: 'Вожатая (волонтёрство)', at: 'Молодёжное движение', d: 'Руководство группой из 25 детей, планирование мероприятий и походов.' }],
      edu: [{ yr: '2024 – сегодня', t: 'Первая степень по педагогике (учусь)', at: 'Академический колледж' }, { yr: '2017 – 2020', t: 'Полный аттестат зрелости', at: 'Городская старшая школа' }],
      army: 'Национальная служба, 2020–2022, помощница в начальной школе.', skills: 'Работа с людьми\nТерпение и порядок\nWord, Excel и Canva', lang: 'Иврит – родной, английский – очень хороший', extra: '' },
    mazkira: { name: 'Михаль Авраам', role: 'Медицинский секретарь / администратор', phone: '050-0000000', mail: 'michal@example.com', city: 'Петах-Тиква',
      about: 'Секретарь с 6-летним опытом в загруженной поликлинике. Внимательна к людям, точна и спокойна даже под давлением.',
      jobs: [{ yr: '2019 – сегодня', t: 'Медицинский секретарь', at: 'Первичная поликлиника, Петах-Тиква', d: 'Запись на приём, приём пациентов, согласование обследований и направлений, ведение расписания трёх врачей.' }, { yr: '2016 – 2019', t: 'Администратор на ресепшене', at: 'Гостиница в Тель-Авиве', d: 'Заселение и выселение, обращения гостей на иврите и английском.' }],
      edu: [{ yr: '2018', t: 'Курс медицинских секретарей', at: 'Профессиональный колледж' }, { yr: '2011 – 2014', t: 'Аттестат зрелости (багрут)', at: 'Общеобразовательная старшая школа' }],
      army: 'Армейская служба, 2014–2016, секретарь отдела кадров.', skills: 'Системы записи на приём\nOffice на высоком уровне\nБыстрая печать', lang: 'Иврит – родной, английский – хороший, русский – хороший', extra: '' },
    sherut: { name: 'Даниэль Мизрахи', role: 'Менеджер по сервису и продажам', phone: '050-0000000', mail: 'daniel@example.com', city: 'Хайфа',
      about: 'Менеджер по сервису с умением убеждать и личным подходом. Выполнял планы продаж 10 месяцев подряд.',
      jobs: [{ yr: '2021 – сегодня', t: 'Менеджер по сервису и продажам', at: 'Телекоммуникационная компания, колл-центр в Хайфе', d: 'Ответы на 60 звонков в день, удержание клиентов и продажа улучшенных тарифов.' }, { yr: '2019 – 2021', t: 'Продавец', at: 'Магазин электроники', d: 'Консультации клиентов, оформление витрин и инвентаризация.' }],
      edu: [{ yr: '2022', t: 'Курс продаж и сервиса', at: 'Профессиональный колледж' }, { yr: '2013 – 2016', t: 'Аттестат зрелости (багрут)', at: 'Общеобразовательная старшая школа' }],
      army: 'Армейская служба, 2016–2019, водитель.', skills: 'Клиентский сервис и продажи\nCRM-системы\nРабота по сменам', lang: 'Иврит – родной, арабский – хороший, английский – базовый', extra: '' },
    mitachnet: { name: 'Итай Перец', role: 'Младший Full Stack разработчик', phone: '050-0000000', mail: 'itay@example.com', city: 'Рамат-Ган',
      about: 'Выпускник курса разработки с личным запущенным проектом. Люблю учиться самостоятельно и решать задачи. Ищу первую должность в команде разработки.',
      jobs: [{ yr: '2024', t: 'Дипломный проект: сайт бронирования для ресторана', at: 'React, Node.js, MongoDB', d: 'Разработал интерфейс, сервер и базу данных; сайт запущен и используется настоящим рестораном.' }, { yr: '2021 – 2023', t: 'Техник по компьютерам', at: 'Ремонтная мастерская', d: 'Диагностика и устранение неполадок, настройка сетей и обслуживание клиентов.' }],
      edu: [{ yr: '2023 – 2024', t: 'Курс разработки Full Stack', at: 'Технологический колледж' }, { yr: '2014 – 2017', t: 'Багрут 5 единиц по математике и информатике', at: 'Естественно-научная старшая школа' }],
      army: 'Армейская служба, 2017–2020, техподдержка в подразделении связи.', skills: 'JavaScript, React, Node.js\nGit и работа в команде\nSQL на базовом уровне', lang: 'Иврит – родной, английский – очень хороший', extra: 'Код проектов на GitHub (ссылка)' },
    gan: { name: 'Рахель Битон', role: 'Помощница воспитателя в детском саду', phone: '050-0000000', mail: 'rachel@example.com', city: 'Нетивот',
      about: 'Тёплая и терпеливая помощница с 8-летним опытом в детских садах. Люблю творчество и песни, слежу за порядком и безопасностью.',
      jobs: [{ yr: '2018 – сегодня', t: 'Помощница воспитателя', at: 'Городской детский сад, Нетивот', d: 'Помощь воспитательнице, питание, творческие занятия и сопровождение детей с особыми потребностями.' }, { yr: '2015 – 2018', t: 'Няня', at: 'Ясли', d: 'Уход за малышами от года до трёх.' }],
      edu: [{ yr: '2017', t: 'Курс помощников воспитателя', at: 'Министерство просвещения' }, { yr: '2016', t: 'Курс первой помощи', at: 'МАДА (скорая помощь Израиля)' }],
      army: '', skills: 'Работа с детьми\nТворчество и музыка\nПервая помощь', lang: 'Иврит – родной, французский – хороший', extra: 'Мама троих детей' }
  }, fr: {
    machsan: EX,
    student: { name: 'Noa Lévy', role: 'Étudiante en sciences de l\'éducation, cherche un temps partiel', phone: '050-0000000', mail: 'noa@example.com', city: 'Beer-Sheva',
      about: 'Étudiante en 2e année de sciences de l\'éducation. Responsable, organisée, j\'aime le contact. Disponible les soirs et week-ends.',
      jobs: [{ yr: '2023 – aujourd\'hui', t: 'Serveuse', at: 'Café, Beer-Sheva', d: 'Service de 30 tables par service, caisse et fermeture.' }, { yr: '2018 – 2020', t: 'Animatrice (bénévolat)', at: 'Mouvement de jeunesse', d: 'Encadrement d\'un groupe de 25 enfants, préparation d\'activités et de sorties.' }],
      edu: [{ yr: '2024 – aujourd\'hui', t: 'Licence en sciences de l\'éducation (en cours)', at: 'Collège universitaire' }, { yr: '2017 – 2020', t: 'Baccalauréat complet (bagrout)', at: 'Lycée municipal' }],
      army: 'Service civil, 2020–2022, aide dans une école primaire.', skills: 'Contact avec le public\nPatience et organisation\nWord, Excel et Canva', lang: 'Hébreu – langue maternelle, anglais – très bon', extra: '' },
    mazkira: { name: 'Michal Abraham', role: 'Secrétaire médicale / réceptionniste', phone: '050-0000000', mail: 'michal@example.com', city: 'Petah Tikva',
      about: 'Secrétaire avec 6 ans d\'expérience dans un cabinet très fréquenté. Serviable, précise et calme sous pression.',
      jobs: [{ yr: '2019 – aujourd\'hui', t: 'Secrétaire médicale', at: 'Centre de santé, Petah Tikva', d: 'Prise de rendez-vous, accueil des patients, coordination des examens et ordonnances, agenda de trois médecins.' }, { yr: '2016 – 2019', t: 'Réceptionniste', at: 'Hôtel à Tel-Aviv', d: 'Arrivées et départs, demandes des clients en hébreu et en anglais.' }],
      edu: [{ yr: '2018', t: 'Formation de secrétariat médical', at: 'Centre de formation professionnelle' }, { yr: '2011 – 2014', t: 'Baccalauréat (bagrout)', at: 'Lycée polyvalent' }],
      army: 'Service militaire, 2014–2016, secrétaire des ressources humaines.', skills: 'Logiciels de prise de rendez-vous\nTrès bonne maîtrise d\'Office\nSaisie rapide', lang: 'Hébreu – langue maternelle, anglais – bon, russe – bon', extra: '' },
    sherut: { name: 'Daniel Mizrahi', role: 'Conseiller service et vente', phone: '050-0000000', mail: 'daniel@example.com', city: 'Haïfa',
      about: 'Conseiller clientèle, sens de la persuasion et approche personnelle. Objectifs de vente atteints 10 mois d\'affilée.',
      jobs: [{ yr: '2021 – aujourd\'hui', t: 'Conseiller service et vente', at: 'Opérateur télécom, centre d\'appels de Haïfa', d: '60 appels par jour, fidélisation et vente d\'options.' }, { yr: '2019 – 2021', t: 'Vendeur', at: 'Magasin d\'électronique', d: 'Conseil aux clients, mise en rayon et inventaire.' }],
      edu: [{ yr: '2022', t: 'Formation vente et service', at: 'Centre de formation professionnelle' }, { yr: '2013 – 2016', t: 'Baccalauréat (bagrout)', at: 'Lycée polyvalent' }],
      army: 'Service militaire, 2016–2019, chauffeur.', skills: 'Service client et vente\nLogiciels CRM\nTravail posté', lang: 'Hébreu – langue maternelle, arabe – bon, anglais – notions', extra: '' },
    mitachnet: { name: 'Itaï Perez', role: 'Développeur Full Stack junior', phone: '050-0000000', mail: 'itay@example.com', city: 'Ramat Gan',
      about: 'Diplômé d\'une formation en développement, avec un projet personnel en ligne. J\'aime apprendre seul et résoudre des problèmes. Je cherche un premier poste dans une équipe.',
      jobs: [{ yr: '2024', t: 'Projet de fin : site de réservation pour un restaurant', at: 'React, Node.js, MongoDB', d: 'Interface, serveur et base de données ; mis en ligne et utilisé par un vrai restaurant.' }, { yr: '2021 – 2023', t: 'Technicien informatique', at: 'Atelier de réparation', d: 'Diagnostic et réparation de pannes, installation de réseaux et service client.' }],
      edu: [{ yr: '2023 – 2024', t: 'Formation développeur Full Stack', at: 'Institut technologique' }, { yr: '2014 – 2017', t: 'Bagrout 5 unités en mathématiques et informatique', at: 'Lycée scientifique' }],
      army: 'Service militaire, 2017–2020, support technique dans une unité de transmissions.', skills: 'JavaScript, React, Node.js\nGit et travail en équipe\nSQL, niveau de base', lang: 'Hébreu – langue maternelle, anglais – très bon', extra: 'Code des projets sur GitHub (lien)' },
    gan: { name: 'Rachel Bitton', role: 'Auxiliaire en maternelle', phone: '050-0000000', mail: 'rachel@example.com', city: 'Netivot',
      about: 'Auxiliaire chaleureuse et patiente, 8 ans d\'expérience en maternelle. J\'aime les activités créatives et les chansons, et je veille à l\'ordre et à la sécurité.',
      jobs: [{ yr: '2018 – aujourd\'hui', t: 'Auxiliaire', at: 'Jardin d\'enfants municipal, Netivot', d: 'Aide à l\'enseignante, repas, ateliers créatifs et accompagnement d\'enfants à besoins particuliers.' }, { yr: '2015 – 2018', t: 'Puéricultrice', at: 'Crèche', d: 'Soins aux enfants de un à trois ans.' }],
      edu: [{ yr: '2017', t: 'Formation d\'auxiliaire', at: 'Ministère de l\'Éducation' }, { yr: '2016', t: 'Formation aux premiers secours', at: 'Magen David Adom' }],
      army: '', skills: 'Travail avec les enfants\nCréation et musique\nPremiers secours', lang: 'Hébreu – langue maternelle, français – bon', extra: 'Mère de trois enfants' }
  } });
  if ($('ko-ex')) $('ko-ex').addEventListener('change', function () {
    var k = this.value; this.value = '';
    if (!EXS[k] || (!st.demo && !confirm(L10N({ he: 'Загрузить пример вместо написанного вами? Ваш текст будет удалён.', fr: 'Charger un exemple à la place de ce que vous avez écrit ? Votre texte sera effacé.' })))) return;
    var t = st.theme; st = copy(EXS[k]); st.demo = 1; st.theme = t || 'lavan'; save(); fill(); draw(); used('example');
  });
  $('ko-new').addEventListener('click', function () { if (st.demo || confirm(L10N({ he: 'Очистить всё резюме?', fr: 'Effacer tout le CV ?' }))) clear(); });
  $('ko-print').addEventListener('click', function () { used('print'); window.print(); });
  $('ko-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
