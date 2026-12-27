// קורות חיים: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('ko-form'), card = $('ko-card');
  if (!form || !card) return;
  var KEY = L10N({ he: 'kelim-avoda-korot', fr: 'kelim-avoda-korot-fr', es: 'kelim-avoda-korot-es' }), TOOL = L10N({ he: 'avoda_korot', fr: 'avoda_korot_fr', es: 'avoda_korot_es' });
  var FIELDS = ['name', 'role', 'phone', 'mail', 'city', 'about', 'army', 'skills', 'lang', 'extra'];
  // בכניסה הראשונה: דוגמה מלאה (אדם בדוי), כדי שיהיה ברור איך הדף נראה.
  var EX = L10N({ he: { demo: 1, theme: 'lavan', name: 'יוסי כהן', role: 'מחסנאי או נהג חלוקה, משרה מלאה', phone: '050-0000000', mail: 'yossi@example.com', city: 'אשקלון',
    about: 'אחראי, דייקן ואוהב לעבוד עם אנשים. רגיל לעבודה פיזית ולשעות גמישות. מחפש מקום יציב לאורך זמן.',
    jobs: [
      { yr: L10N({ he: '2023 – היום', fr: '2023 – aujourd\'hui', es: '2023 – hoy' }), t: L10N({ he: 'מחסנאי', fr: 'Magasinier', es: 'Encargado de depósito' }), at: 'רשת חנויות לבית, אשקלון', d: 'קבלת סחורה, ספירת מלאי וסידור המחסן. אחראי על שני עובדים חדשים.' },
      { yr: '2020 – 2023', t: 'שליח', at: 'חברת משלוחים, אזור הדרום', d: 'חלוקה של 60–80 משלוחים ביום, עבודה מול לקוחות.' }
    ],
    edu: [
      { yr: '2024', t: 'קורס מלגזה', at: 'מכללה מקצועית' },
      { yr: '2016 – 2019', t: 'תעודת בגרות', at: 'תיכון מקיף' }
    ],
    army: 'שירות קרבי, 2019–2022. סמל, מפקד צוות.',
    skills: 'רישיון נהיגה B ומלגזה\nעבודה בצוות ופיקוד על אנשים\nאקסל ווורד ברמה בסיסית',
    lang: 'עברית – שפת אם, אנגלית – טובה', extra: 'מתנדב בבנק מזון פעם בשבוע' }, fr: { demo: 1, theme: 'lavan', name: 'Yossi Cohen', role: 'Magasinier ou chauffeur-livreur, temps plein', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ashkelon',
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
    lang: 'Hébreu – langue maternelle, anglais – bon', extra: 'Bénévole dans une banque alimentaire une fois par semaine' }, es: { demo: 1, theme: 'lavan', name: 'Yossi Cohen', role: 'Encargado de depósito o repartidor, tiempo completo', phone: '050-0000000', mail: 'yossi@example.com', city: 'Ashkelon',
    about: 'Responsable, puntual y me gusta trabajar con personas. Acostumbrado al trabajo físico y a horarios flexibles. Busco un puesto estable a largo plazo.',
    jobs: [
      { yr: '2023 – hoy', t: 'Encargado de depósito', at: 'Cadena de tiendas para el hogar, Ashkelon', d: 'Recepción de mercadería, inventario y orden del depósito. A cargo de dos empleados nuevos.' },
      { yr: '2020 – 2023', t: 'Repartidor', at: 'Empresa de envíos, zona sur', d: 'De 60 a 80 entregas al día, trato directo con clientes.' }
    ],
    edu: [
      { yr: '2024', t: 'Curso de operador de montacargas', at: 'Instituto de formación profesional' },
      { yr: '2016 – 2019', t: 'Bachillerato (bagrut)', at: 'Escuela secundaria integral' }
    ],
    army: 'Servicio en una unidad de combate, 2019–2022. Sargento, jefe de equipo.',
    skills: 'Licencia de conducir B y de montacargas\nTrabajo en equipo y manejo de personal\nExcel y Word, nivel básico',
    lang: 'Hebreo – lengua materna, inglés – bueno', extra: 'Voluntario en un banco de alimentos una vez por semana' } });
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
    jobs: { box: 'ko-jobs', f: [['yr', L10N({ he: 'מתי', fr: 'Quand', es: 'Cuándo' }), L10N({ he: '2023 – היום', fr: '2023 – aujourd\'hui', es: '2023 – hoy' })], ['t', L10N({ he: 'התפקיד', fr: 'Poste', es: 'Puesto' }), L10N({ he: 'מחסנאי', fr: 'Magasinier', es: 'Encargado de depósito' })], ['at', L10N({ he: 'איפה', fr: 'Où', es: 'Dónde' }), L10N({ he: 'שם המקום, עיר', fr: 'Nom du lieu, ville', es: 'Nombre del lugar, ciudad' })], ['d', L10N({ he: 'מה עשיתי', fr: 'Ce que j\'ai fait', es: 'Qué hice' }), L10N({ he: 'שורה או שתיים', fr: 'Une ligne ou deux', es: 'Una o dos líneas' }), 1]] },
    edu: { box: 'ko-edu', f: [['yr', L10N({ he: 'מתי', fr: 'Quand', es: 'Cuándo' }), '2024'], ['t', L10N({ he: 'מה למדתי', fr: 'Ce que j\'ai étudié', es: 'Qué estudié' }), L10N({ he: 'קורס, תעודה או תואר', fr: 'Cours, certificat ou diplôme', es: 'Curso, certificado o título' })], ['at', L10N({ he: 'איפה', fr: 'Où', es: 'Dónde' }), L10N({ he: 'שם המקום', fr: 'Nom du lieu', es: 'Nombre del lugar' })]] }
  };
  function rowsHtml(kind) {
    var R = ROWS[kind];
    return st[kind].map(function (r, i) {
      return '<div class="av-row"><button type="button" class="x" data-rm="' + kind + '" data-i="' + i + L10N({ he: '">להסיר</button>', fr: '">Retirer</button>', es: '">Quitar</button>' }) +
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
    var h = '<h3>' + esc(v('name') || L10N({ he: 'השם שלי', fr: 'Mon nom', es: 'Mi nombre' })) + '</h3>' + (v('role') ? '<p class="s2">' + esc(v('role')) + '</p>' : '') +
      (ct.length ? '<p class="ct">' + ct.map(esc).join(' · ') + '</p>' : '');
    if (v('about')) h += L10N({ he: '<h4>עליי</h4><p class="nt">', fr: '<h4>Profil</h4><p class="nt">', es: '<h4>Sobre mí</h4><p class="nt">' }) + esc(v('about')) + '</p>';
    if (jobs.length) h += L10N({ he: '<h4>ניסיון בעבודה</h4>', fr: '<h4>Expérience professionnelle</h4>', es: '<h4>Experiencia laboral</h4>' }) + jobs.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div>' + (r.d ? '<p>' + esc(r.d) + '</p>' : '') + '</div>';
    }).join('');
    if (edu.length) h += L10N({ he: '<h4>השכלה וקורסים</h4>', fr: '<h4>Formation</h4>', es: '<h4>Educación y cursos</h4>' }) + edu.map(function (r) {
      return '<div class="job"><div class="hd"><b>' + esc(r.t) + (r.at ? ' – ' + esc(r.at) : '') + '</b><span class="yr">' + esc(r.yr) + '</span></div></div>';
    }).join('');
    if (v('army')) h += L10N({ he: '<h4>שירות</h4><p class="nt">', fr: '<h4>Service</h4><p class="nt">', es: '<h4>Servicio</h4><p class="nt">' }) + esc(v('army')) + '</p>';
    if (sk.length) h += L10N({ he: '<h4>כישורים</h4><ul>', fr: '<h4>Compétences</h4><ul>', es: '<h4>Habilidades</h4><ul>' }) + sk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (v('lang')) h += L10N({ he: '<h4>שפות</h4><p class="nt">', fr: '<h4>Langues</h4><p class="nt">', es: '<h4>Idiomas</h4><p class="nt">' }) + esc(v('lang')) + '</p>';
    if (v('extra')) h += L10N({ he: '<h4>התנדבות ותחביבים</h4><p class="nt">', fr: '<h4>Bénévolat et loisirs</h4><p class="nt">', es: '<h4>Voluntariado y pasatiempos</h4><p class="nt">' }) + esc(v('extra')) + '</p>';
    card.innerHTML = h;
    text = '*' + (v('name') || L10N({ he: 'קורות חיים', fr: 'CV', es: 'Currículum' })) + '*' + (v('role') ? '\n' + v('role') : '') + (ct.length ? '\n' + ct.join(' · ') : '') +
      (v('about') ? L10N({ he: '\n\n*עליי*\n', fr: '\n\n*Profil*\n', es: '\n\n*Sobre mí*\n' }) + v('about') : '') +
      (jobs.length ? L10N({ he: '\n\n*ניסיון בעבודה*\n', fr: '\n\n*Expérience*\n', es: '\n\n*Experiencia*\n' }) + jobs.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : '') + (r.d ? '\n' + r.d : ''); }).join('\n') : '') +
      (edu.length ? L10N({ he: '\n\n*השכלה וקורסים*\n', fr: '\n\n*Formation*\n', es: '\n\n*Educación y cursos*\n' }) + edu.map(function (r) { return '▫️ ' + r.t + (r.at ? ' – ' + r.at : '') + (r.yr ? ' (' + r.yr + ')' : ''); }).join('\n') : '') +
      (v('army') ? L10N({ he: '\n\n*שירות*\n', fr: '\n\n*Service*\n', es: '\n\n*Servicio*\n' }) + v('army') : '') + (sk.length ? L10N({ he: '\n\n*כישורים*\n', fr: '\n\n*Compétences*\n', es: '\n\n*Habilidades*\n' }) + sk.map(function (x) { return '▫️ ' + x; }).join('\n') : '') +
      (v('lang') ? L10N({ he: '\n\n*שפות*\n', fr: '\n\n*Langues*\n', es: '\n\n*Idiomas*\n' }) + v('lang') : '') + (v('extra') ? L10N({ he: '\n\n*התנדבות ותחביבים*\n', fr: '\n\n*Bénévolat et loisirs*\n', es: '\n\n*Voluntariado y pasatiempos*\n' }) + v('extra') : '');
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
    student: { name: 'נועה לוי', role: 'סטודנטית לחינוך, מחפשת משרה חלקית', phone: '050-0000000', mail: 'noa@example.com', city: 'באר שבע',
      about: 'סטודנטית שנה ב׳ לחינוך. אחראית, מסודרת ואוהבת לעבוד עם אנשים. זמינה בערבים ובסופי שבוע.',
      jobs: [{ yr: L10N({ he: '2023 – היום', fr: '2023 – aujourd\'hui', es: '2023 – hoy' }), t: 'מלצרית', at: 'בית קפה, באר שבע', d: 'שירות ל-30 שולחנות במשמרת, קופה וסגירת משמרת.' }, { yr: '2018 – 2020', t: 'מדריכה (התנדבות)', at: 'תנועת נוער', d: 'הדרכת קבוצה של 25 ילדים, תכנון פעולות וטיולים.' }],
      edu: [{ yr: '2024 – היום', t: 'תואר ראשון בחינוך (בלימודים)', at: 'מכללה אקדמית' }, { yr: '2017 – 2020', t: 'תעודת בגרות מלאה', at: 'תיכון עירוני' }],
      army: 'שירות לאומי, 2020–2022, סייעת בבית ספר יסודי.', skills: 'עבודה מול קהל\nסבלנות וסדר\nוורד, אקסל ו-Canva', lang: 'עברית – שפת אם, אנגלית – טובה מאוד', extra: '' },
    mazkira: { name: 'מיכל אברהם', role: 'מזכירה רפואית / פקידת קבלה', phone: '050-0000000', mail: 'michal@example.com', city: 'פתח תקווה',
      about: 'מזכירה עם 6 שנות ניסיון במרפאה עמוסה. שירותית, מדויקת ורגועה גם בלחץ.',
      jobs: [{ yr: '2019 – היום', t: 'מזכירה רפואית', at: 'מרפאה ראשונית, פתח תקווה', d: 'זימון תורים, קבלת מטופלים, תיאום בדיקות והפניות, ניהול יומן לשלושה רופאים.' }, { yr: '2016 – 2019', t: 'נציגת קבלה', at: 'מלון בתל אביב', d: 'צ׳ק-אין וצ׳ק-אאוט, טיפול בפניות אורחים בעברית ובאנגלית.' }],
      edu: [{ yr: '2018', t: 'קורס מזכירות רפואית', at: 'מכללה מקצועית' }, { yr: '2011 – 2014', t: 'תעודת בגרות', at: 'תיכון מקיף' }],
      army: 'שירות צבאי, 2014–2016, פקידת משאבי אנוש.', skills: 'מערכות זימון תורים\nאופיס ברמה גבוהה\nהקלדה מהירה', lang: 'עברית – שפת אם, אנגלית – טובה, רוסית – טובה', extra: '' },
    sherut: { name: 'דניאל מזרחי', role: 'נציג שירות ומכירות', phone: '050-0000000', mail: 'daniel@example.com', city: 'חיפה',
      about: 'נציג שירות עם יכולת שכנוע ויחס אישי. עמדתי ביעדי המכירות 10 חודשים ברציפות.',
      jobs: [{ yr: '2021 – היום', t: 'נציג שירות ומכירות', at: 'חברת תקשורת, מוקד חיפה', d: 'מענה ל-60 שיחות ביום, שימור לקוחות ומכירת שדרוגים.' }, { yr: '2019 – 2021', t: 'מוכר', at: 'חנות אלקטרוניקה', d: 'ייעוץ ללקוחות, סידור תצוגה וספירת מלאי.' }],
      edu: [{ yr: '2022', t: 'קורס מכירות ושירות', at: 'מכללה מקצועית' }, { yr: '2013 – 2016', t: 'תעודת בגרות', at: 'תיכון מקיף' }],
      army: 'שירות צבאי, 2016–2019, נהג.', skills: 'שירות לקוחות ומכירה\nמערכות CRM\nעבודה במשמרות', lang: 'עברית – שפת אם, ערבית – טובה, אנגלית – בסיסית', extra: '' },
    mitachnet: { name: 'איתי פרץ', role: 'מפתח Full Stack ג׳וניור', phone: '050-0000000', mail: 'itay@example.com', city: 'רמת גן',
      about: 'בוגר קורס פיתוח עם פרויקט אישי שעלה לאוויר. אוהב ללמוד לבד ולפתור בעיות. מחפש תפקיד ראשון בצוות פיתוח.',
      jobs: [{ yr: '2024', t: 'פרויקט גמר: אתר הזמנות למסעדה', at: 'React, Node.js, MongoDB', d: 'בניית ממשק, שרת ובסיס נתונים, עלה לאוויר ומשמש מסעדה אמיתית.' }, { yr: '2021 – 2023', t: 'טכנאי מחשבים', at: 'מעבדת תיקונים', d: 'אבחון ותיקון תקלות, התקנות רשת ושירות ללקוחות.' }],
      edu: [{ yr: '2023 – 2024', t: 'קורס פיתוח Full Stack', at: 'מכללה טכנולוגית' }, { yr: '2014 – 2017', t: 'בגרות 5 יח"ל מתמטיקה ומחשבים', at: 'תיכון מדעי' }],
      army: 'שירות צבאי, 2017–2020, תמיכה טכנית ביחידת תקשוב.', skills: 'JavaScript, React, Node.js\nGit ועבודה בצוות\nSQL בסיסי', lang: 'עברית – שפת אם, אנגלית – טובה מאוד', extra: 'קוד הפרויקטים ב-GitHub (קישור)' },
    gan: { name: 'רחל ביטון', role: 'סייעת בגן ילדים', phone: '050-0000000', mail: 'rachel@example.com', city: 'נתיבות',
      about: 'סייעת חמה וסבלנית עם 8 שנות ניסיון בגני ילדים. אוהבת יצירה ושירים, ושומרת על סדר ובטיחות.',
      jobs: [{ yr: '2018 – היום', t: 'סייעת', at: 'גן עירוני, נתיבות', d: 'עזרה לגננת, ארוחות, פעילויות יצירה וליווי ילדים עם צרכים מיוחדים.' }, { yr: '2015 – 2018', t: 'מטפלת', at: 'מעון יום', d: 'טיפול בפעוטות בגילאי שנה עד שלוש.' }],
      edu: [{ yr: '2017', t: 'קורס סייעות', at: 'משרד החינוך' }, { yr: '2016', t: 'קורס עזרה ראשונה', at: 'מד״א' }],
      army: '', skills: 'עבודה עם ילדים\nיצירה ומוזיקה\nעזרה ראשונה', lang: 'עברית – שפת אם, צרפתית – טובה', extra: 'אמא לשלושה' }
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
  }, es: {
    machsan: EX,
    student: { name: 'Noa Levi', role: 'Estudiante de Educación, busco un puesto de medio tiempo', phone: '050-0000000', mail: 'noa@example.com', city: 'Beer Sheva',
      about: 'Estudiante de segundo año de Educación. Responsable, ordenada y me gusta trabajar con personas. Disponible por las noches y los fines de semana.',
      jobs: [{ yr: '2023 – hoy', t: 'Mesera', at: 'Cafetería, Beer Sheva', d: 'Atención de 30 mesas por turno, caja y cierre de turno.' }, { yr: '2018 – 2020', t: 'Guía (voluntariado)', at: 'Movimiento juvenil', d: 'Guía de un grupo de 25 niños, preparación de actividades y paseos.' }],
      edu: [{ yr: '2024 – hoy', t: 'Licenciatura en Educación (en curso)', at: 'Instituto universitario' }, { yr: '2017 – 2020', t: 'Bachillerato completo (bagrut)', at: 'Escuela secundaria municipal' }],
      army: 'Servicio nacional, 2020–2022, auxiliar en una escuela primaria.', skills: 'Atención al público\nPaciencia y orden\nWord, Excel y Canva', lang: 'Hebreo – lengua materna, inglés – muy bueno', extra: '' },
    mazkira: { name: 'Michal Abraham', role: 'Secretaria médica / recepcionista', phone: '050-0000000', mail: 'michal@example.com', city: 'Petaj Tikva',
      about: 'Secretaria con 6 años de experiencia en una clínica muy concurrida. Servicial, precisa y tranquila incluso bajo presión.',
      jobs: [{ yr: '2019 – hoy', t: 'Secretaria médica', at: 'Clínica de atención primaria, Petaj Tikva', d: 'Asignación de turnos, recepción de pacientes, coordinación de exámenes y derivaciones, agenda de tres médicos.' }, { yr: '2016 – 2019', t: 'Recepcionista', at: 'Hotel en Tel Aviv', d: 'Registro de entrada y salida, atención de huéspedes en hebreo y en inglés.' }],
      edu: [{ yr: '2018', t: 'Curso de secretariado médico', at: 'Instituto de formación profesional' }, { yr: '2011 – 2014', t: 'Bachillerato (bagrut)', at: 'Escuela secundaria integral' }],
      army: 'Servicio militar, 2014–2016, asistente de recursos humanos.', skills: 'Sistemas de asignación de turnos\nOffice, nivel avanzado\nDigitación rápida', lang: 'Hebreo – lengua materna, inglés – bueno, ruso – bueno', extra: '' },
    sherut: { name: 'Daniel Mizrahi', role: 'Representante de servicio y ventas', phone: '050-0000000', mail: 'daniel@example.com', city: 'Haifa',
      about: 'Representante de servicio con capacidad de persuasión y trato personal. Cumplí las metas de venta 10 meses seguidos.',
      jobs: [{ yr: '2021 – hoy', t: 'Representante de servicio y ventas', at: 'Empresa de telecomunicaciones, centro de llamadas de Haifa', d: 'Respuesta a 60 llamadas al día, retención de clientes y venta de mejoras.' }, { yr: '2019 – 2021', t: 'Vendedor', at: 'Tienda de electrónica', d: 'Asesoría a clientes, armado de exhibiciones e inventario.' }],
      edu: [{ yr: '2022', t: 'Curso de ventas y servicio', at: 'Instituto de formación profesional' }, { yr: '2013 – 2016', t: 'Bachillerato (bagrut)', at: 'Escuela secundaria integral' }],
      army: 'Servicio militar, 2016–2019, conductor.', skills: 'Servicio al cliente y ventas\nSistemas CRM\nTrabajo por turnos', lang: 'Hebreo – lengua materna, árabe – bueno, inglés – básico', extra: '' },
    mitachnet: { name: 'Itai Peretz', role: 'Desarrollador Full Stack junior', phone: '050-0000000', mail: 'itay@example.com', city: 'Ramat Gan',
      about: 'Egresado de un curso de desarrollo, con un proyecto personal publicado. Me gusta aprender por mi cuenta y resolver problemas. Busco mi primer puesto en un equipo de desarrollo.',
      jobs: [{ yr: '2024', t: 'Proyecto final: sitio de reservas para un restaurante', at: 'React, Node.js, MongoDB', d: 'Interfaz, servidor y base de datos; publicado y usado por un restaurante real.' }, { yr: '2021 – 2023', t: 'Técnico en computación', at: 'Taller de reparaciones', d: 'Diagnóstico y reparación de fallas, instalación de redes y atención a clientes.' }],
      edu: [{ yr: '2023 – 2024', t: 'Curso de desarrollo Full Stack', at: 'Instituto tecnológico' }, { yr: '2014 – 2017', t: 'Bagrut de 5 unidades en Matemáticas y Computación', at: 'Escuela secundaria científica' }],
      army: 'Servicio militar, 2017–2020, soporte técnico en una unidad de comunicaciones.', skills: 'JavaScript, React, Node.js\nGit y trabajo en equipo\nSQL básico', lang: 'Hebreo – lengua materna, inglés – muy bueno', extra: 'Código de los proyectos en GitHub (enlace)' },
    gan: { name: 'Rajel Bitón', role: 'Auxiliar en jardín de infantes', phone: '050-0000000', mail: 'rachel@example.com', city: 'Netivot',
      about: 'Auxiliar cálida y paciente, con 8 años de experiencia en jardines de infantes. Me gustan las manualidades y las canciones, y cuido el orden y la seguridad.',
      jobs: [{ yr: '2018 – hoy', t: 'Auxiliar', at: 'Jardín de infantes municipal, Netivot', d: 'Apoyo a la maestra, comidas, actividades de manualidades y acompañamiento de niños con necesidades especiales.' }, { yr: '2015 – 2018', t: 'Cuidadora', at: 'Guardería', d: 'Cuidado de niños de uno a tres años.' }],
      edu: [{ yr: '2017', t: 'Curso de auxiliar', at: 'Ministerio de Educación' }, { yr: '2016', t: 'Curso de primeros auxilios', at: 'Magen David Adom' }],
      army: '', skills: 'Trabajo con niños\nManualidades y música\nPrimeros auxilios', lang: 'Hebreo – lengua materna, francés – bueno', extra: 'Madre de tres hijos' }
  } });
  if ($('ko-ex')) $('ko-ex').addEventListener('change', function () {
    var k = this.value; this.value = '';
    if (!EXS[k] || (!st.demo && !confirm(L10N({ he: 'לטעון דוגמה במקום מה שכתבתם? מה שכתבתם יימחק.', fr: 'Charger un exemple à la place de ce que vous avez écrit ? Votre texte sera effacé.', es: '¿Cargar un ejemplo en lugar de lo que escribió? Su texto se borrará.' })))) return;
    var t = st.theme; st = copy(EXS[k]); st.demo = 1; st.theme = t || 'lavan'; save(); fill(); draw(); used('example');
  });
  $('ko-new').addEventListener('click', function () { if (st.demo || confirm(L10N({ he: 'לנקות את כל קורות החיים?', fr: 'Effacer tout le CV ?', es: '¿Borrar todo el currículum?' }))) clear(); });
  $('ko-print').addEventListener('click', function () { used('print'); window.print(); });
  $('ko-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
