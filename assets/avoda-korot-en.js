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
  var EX = L10N({ he: { demo: 1, theme: 'lavan', name: 'Yossi Cohen', role: 'Warehouse worker or delivery driver, full time', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ashkelon',
    about: 'Responsible, punctual and enjoy working with people. Used to physical work and flexible hours. Looking for a stable long-term position.',
    jobs: [
      { yr: L10N({ he: '2023 – present', fr: '2023 – aujourd\'hui' }), t: L10N({ he: 'Warehouse worker', fr: 'Magasinier' }), at: 'Home goods store chain, Ashkelon', d: 'Receiving goods, stock counts and organizing the warehouse. Responsible for two new employees.' },
      { yr: '2020 – 2023', t: 'Courier', at: 'Delivery company, southern region', d: '60–80 deliveries a day, working directly with customers.' }
    ],
    edu: [
      { yr: '2024', t: 'Forklift course', at: 'Vocational college' },
      { yr: '2016 – 2019', t: 'Bagrut (matriculation) certificate', at: 'Comprehensive high school' }
    ],
    army: 'Combat service, 2019–2022. Sergeant, team commander.',
    skills: 'Driving license B and forklift\nTeamwork and leading people\nBasic Excel and Word',
    lang: 'Hebrew – native, English – good', extra: 'Weekly volunteer at a food bank' }, fr: { demo: 1, theme: 'lavan', name: 'Yossi Cohen', role: 'Magasinier ou chauffeur-livreur, temps plein', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ashkelon',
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
    jobs: { box: 'ko-jobs', f: [['yr', L10N({ he: 'When', fr: 'Quand' }), L10N({ he: '2023 – present', fr: '2023 – aujourd\'hui' })], ['t', L10N({ he: 'Position', fr: 'Poste' }), L10N({ he: 'Warehouse worker', fr: 'Magasinier' })], ['at', L10N({ he: 'Where', fr: 'Où' }), L10N({ he: 'Name of the place, city', fr: 'Nom du lieu, ville' })], ['d', L10N({ he: 'What I did', fr: 'Ce que j\'ai fait' }), L10N({ he: 'A line or two', fr: 'Une ligne ou deux' }), 1]] },
    edu: { box: 'ko-edu', f: [['yr', L10N({ he: 'When', fr: 'Quand' }), '2024'], ['t', L10N({ he: 'What I studied', fr: 'Ce que j\'ai étudié' }), L10N({ he: 'Course, certificate or degree', fr: 'Cours, certificat ou diplôme' })], ['at', L10N({ he: 'Where', fr: 'Où' }), L10N({ he: 'Name of the place', fr: 'Nom du lieu' })]] }
  };
  function rowsHtml(kind) {
    var R = ROWS[kind];
    return st[kind].map(function (r, i) {
      return '<div class="av-row"><button type="button" class="x" data-rm="' + kind + '" data-i="' + i + L10N({ he: '">Remove</button>', fr: '">Retirer</button>' }) +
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
    var h = '<h3>' + esc(v('name') || L10N({ he: 'My name', fr: 'Mon nom' })) + '</h3>' + (v('role') ? '<p class="s2">' + esc(v('role')) + '</p>' : '') +
      (ct.length ? '<p class="ct">' + ct.map(esc).join(' · ') + '</p>' : '');
    if (v('about')) h += L10N({ he: '<h4>About me</h4><p class="nt">', fr: '<h4>Profil</h4><p class="nt">' }) + esc(v('about')) + '</p>';
    if (jobs.length) h += L10N({ he: '<h4>Work experience</h4>', fr: '<h4>Expérience professionnelle</h4>' }) + jobs.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div>' + (r.d ? '<p>' + esc(r.d) + '</p>' : '') + '</div>';
    }).join('');
    if (edu.length) h += L10N({ he: '<h4>Education and courses</h4>', fr: '<h4>Formation</h4>' }) + edu.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div></div>';
    }).join('');
    if (v('army')) h += L10N({ he: '<h4>Service</h4><p class="nt">', fr: '<h4>Service</h4><p class="nt">' }) + esc(v('army')) + '</p>';
    if (sk.length) h += L10N({ he: '<h4>Skills</h4><ul>', fr: '<h4>Compétences</h4><ul>' }) + sk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (v('lang')) h += L10N({ he: '<h4>Languages</h4><p class="nt">', fr: '<h4>Langues</h4><p class="nt">' }) + esc(v('lang')) + '</p>';
    if (v('extra')) h += L10N({ he: '<h4>Volunteering and hobbies</h4><p class="nt">', fr: '<h4>Bénévolat et loisirs</h4><p class="nt">' }) + esc(v('extra')) + '</p>';
    card.innerHTML = h;
    text = '*' + (v('name') || L10N({ he: 'Resume', fr: 'CV' })) + '*' + (v('role') ? '\n' + v('role') : '') + (ct.length ? '\n' + ct.join(' · ') : '') +
      (v('about') ? L10N({ he: '\n\n*About me*\n', fr: '\n\n*Profil*\n' }) + v('about') : '') +
      (jobs.length ? L10N({ he: '\n\n*Work experience*\n', fr: '\n\n*Expérience*\n' }) + jobs.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : '') + (r.d ? '\n' + r.d : ''); }).join('\n') : '') +
      (edu.length ? L10N({ he: '\n\n*Education and courses*\n', fr: '\n\n*Formation*\n' }) + edu.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : ''); }).join('\n') : '') +
      (v('army') ? L10N({ he: '\n\n*Service*\n', fr: '\n\n*Service*\n' }) + v('army') : '') + (sk.length ? L10N({ he: '\n\n*Skills*\n', fr: '\n\n*Compétences*\n' }) + sk.map(function (x) { return '▫️ ' + x; }).join('\n') : '') +
      (v('lang') ? L10N({ he: '\n\n*Languages*\n', fr: '\n\n*Langues*\n' }) + v('lang') : '') + (v('extra') ? L10N({ he: '\n\n*Volunteering and hobbies*\n', fr: '\n\n*Bénévolat et loisirs*\n' }) + v('extra') : '');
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
    student: { name: 'Noa Levi', role: 'Education student looking for a part-time job', phone: '050-0000000', mail: 'noa@example.com', city: 'Beer Sheva',
      about: 'Second-year education student. Responsible, organized and enjoy working with people. Available evenings and weekends.',
      jobs: [{ yr: L10N({ he: '2023 – present', fr: '2023 – aujourd\'hui' }), t: 'Waitress', at: 'Café, Beer Sheva', d: 'Served 30 tables per shift, ran the register and closed the shift.' }, { yr: '2018 – 2020', t: 'Youth leader (volunteer)', at: 'Youth movement', d: 'Led a group of 25 children, planned activities and trips.' }],
      edu: [{ yr: '2024 – present', t: 'B.Ed. in Education (in progress)', at: 'Academic college' }, { yr: '2017 – 2020', t: 'Full bagrut (matriculation) certificate', at: 'Municipal high school' }],
      army: 'National service, 2020–2022, assistant at an elementary school.', skills: 'Working with the public\nPatience and order\nWord, Excel and Canva', lang: 'Hebrew – native, English – very good', extra: '' },
    mazkira: { name: 'Michal Avraham', role: 'Medical secretary / receptionist', phone: '050-0000000', mail: 'michal@example.com', city: 'Petah Tikva',
      about: 'Secretary with 6 years of experience at a busy clinic. Service-minded, accurate and calm under pressure.',
      jobs: [{ yr: '2019 – present', t: 'Medical secretary', at: 'Primary care clinic, Petah Tikva', d: 'Booked appointments, received patients, coordinated tests and referrals, managed the calendars of three doctors.' }, { yr: '2016 – 2019', t: 'Receptionist', at: 'Hotel in Tel Aviv', d: 'Check-in and check-out, handling guest requests in Hebrew and English.' }],
      edu: [{ yr: '2018', t: 'Medical secretary course', at: 'Vocational college' }, { yr: '2011 – 2014', t: 'Bagrut (matriculation) certificate', at: 'Comprehensive high school' }],
      army: 'Military service, 2014–2016, human resources clerk.', skills: 'Appointment booking systems\nAdvanced Office skills\nFast typing', lang: 'Hebrew – native, English – good, Russian – good', extra: '' },
    sherut: { name: 'Daniel Mizrahi', role: 'Customer service and sales representative', phone: '050-0000000', mail: 'daniel@example.com', city: 'Haifa',
      about: 'Service representative with persuasion skills and a personal touch. Met sales targets 10 months in a row.',
      jobs: [{ yr: '2021 – present', t: 'Customer service and sales representative', at: 'Telecom company, Haifa call center', d: 'Handled 60 calls a day, retained customers and sold upgrades.' }, { yr: '2019 – 2021', t: 'Salesperson', at: 'Electronics store', d: 'Advised customers, arranged displays and counted stock.' }],
      edu: [{ yr: '2022', t: 'Sales and service course', at: 'Vocational college' }, { yr: '2013 – 2016', t: 'Bagrut (matriculation) certificate', at: 'Comprehensive high school' }],
      army: 'Military service, 2016–2019, driver.', skills: 'Customer service and sales\nCRM systems\nShift work', lang: 'Hebrew – native, Arabic – good, English – basic', extra: '' },
    mitachnet: { name: 'Itay Peretz', role: 'Junior Full Stack developer', phone: '050-0000000', mail: 'itay@example.com', city: 'Ramat Gan',
      about: 'Development course graduate with a live personal project. Enjoy learning independently and solving problems. Looking for a first role on a development team.',
      jobs: [{ yr: '2024', t: 'Final project: restaurant reservation site', at: 'React, Node.js, MongoDB', d: 'Built the interface, server and database; it is live and used by a real restaurant.' }, { yr: '2021 – 2023', t: 'Computer technician', at: 'Repair lab', d: 'Diagnosed and fixed faults, installed networks and served customers.' }],
      edu: [{ yr: '2023 – 2024', t: 'Full Stack development course', at: 'Technology college' }, { yr: '2014 – 2017', t: 'Bagrut with 5 units of math and computer science', at: 'Science high school' }],
      army: 'Military service, 2017–2020, technical support in a C4I unit.', skills: 'JavaScript, React, Node.js\nGit and teamwork\nBasic SQL', lang: 'Hebrew – native, English – very good', extra: 'Project code on GitHub (link)' },
    gan: { name: 'Rachel Biton', role: 'Kindergarten assistant', phone: '050-0000000', mail: 'rachel@example.com', city: 'Netivot',
      about: 'Warm, patient assistant with 8 years of experience in kindergartens. Love crafts and songs, and keep order and safety.',
      jobs: [{ yr: '2018 – present', t: 'Assistant', at: 'Municipal kindergarten, Netivot', d: 'Helped the teacher with meals and craft activities and supported children with special needs.' }, { yr: '2015 – 2018', t: 'Caregiver', at: 'Daycare center', d: 'Cared for toddlers aged one to three.' }],
      edu: [{ yr: '2017', t: 'Teacher assistant course', at: 'Ministry of Education' }, { yr: '2016', t: 'First aid course', at: 'Magen David Adom' }],
      army: '', skills: 'Working with children\nCrafts and music\nFirst aid', lang: 'Hebrew – native, French – good', extra: 'Mother of three' }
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
    if (!EXS[k] || (!st.demo && !confirm(L10N({ he: 'Load the example instead of what you wrote? Your text will be erased.', fr: 'Charger un exemple à la place de ce que vous avez écrit ? Votre texte sera effacé.' })))) return;
    var t = st.theme; st = copy(EXS[k]); st.demo = 1; st.theme = t || 'lavan'; save(); fill(); draw(); used('example');
  });
  $('ko-new').addEventListener('click', function () { if (st.demo || confirm(L10N({ he: 'Clear the whole resume?', fr: 'Effacer tout le CV ?' }))) clear(); });
  $('ko-print').addEventListener('click', function () { used('print'); window.print(); });
  $('ko-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
