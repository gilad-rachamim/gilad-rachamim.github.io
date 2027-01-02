// בודק SQL בדפדפן: SQLite (sql.js, WebAssembly) עם מסד לדוגמה של סטודנטים/קורסים/ציונים, ותרגילים שנבדקים אוטומטית.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sql', $ = function (id) { return document.getElementById(id); };
  var SEED = [
    "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, city TEXT, year INTEGER);",
    "CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, credits REAL, dept TEXT);",
    "CREATE TABLE grades (student_id INTEGER, course_id INTEGER, grade INTEGER);",
    "INSERT INTO students VALUES (1,'Noa','Jérusalem',1),(2,'Yossef','Tel Aviv',2),(3,'Myriam','Haïfa',3),(4,'David','Jérusalem',2),(5,'Shira','Beer-Sheva',1),(6,'Avigaïl','Tel Aviv',3),(7,'Eliahou','Jérusalem',3),(8,'Tamar','Haïfa',2),(9,'Yonatan','Beer-Sheva',1),(10,'Rivka','Jérusalem',1);",
    "INSERT INTO courses VALUES (1,'Introduction à l’informatique',5,'Info'),(2,'Structures de données',4,'Info'),(3,'Algorithmes',4,'Info'),(4,'Bases de données',3.5,'Info'),(5,'Architecture des ordinateurs',4,'Ingénierie'),(6,'Mathématiques discrètes',5,'Maths');",
    "INSERT INTO grades VALUES (1,1,92),(1,2,88),(1,6,95),(2,1,75),(2,2,81),(2,3,70),(3,2,97),(3,3,94),(3,4,90),(3,5,88),(4,1,64),(4,6,72),(5,1,85),(6,2,91),(6,3,99),(6,4,87),(7,2,78),(7,5,83),(8,1,90),(8,6,85),(9,1,58),(9,6,66),(2,4,93),(8,2,84);"
  ].join('\n');
  // [כותרת, משימה, פתרון, ordered?, רמז]
  var EX = [
    ['Tout', 'Afficher tous les étudiants.', 'SELECT * FROM students;', 0, 'SELECT * FROM nom_table'],
    ['Filtrage', 'Nom et ville des étudiants de Jérusalem uniquement.', "SELECT name, city FROM students WHERE city = 'Jérusalem';", 0, "WHERE city = 'Jérusalem' (chaîne entre apostrophes)"],
    ['Tri', 'Titre et crédits des cours de plus de 4 crédits, du plus élevé au plus bas.', 'SELECT title, credits FROM courses WHERE credits > 4 ORDER BY credits DESC, title;', 1, 'ORDER BY credits DESC'],
    ['Regroupement', 'Combien d’étudiants y a-t-il dans chaque ville ? (ville, nombre)', 'SELECT city, COUNT(*) FROM students GROUP BY city;', 0, 'GROUP BY city avec COUNT(*)'],
    ['Premier JOIN', 'Pour chaque note : le nom de l’étudiant et la note.', 'SELECT s.name, g.grade FROM grades g JOIN students s ON s.id = g.student_id;', 0, 'JOIN students ON students.id = grades.student_id'],
    ['Trois tables', 'Nom de l’étudiant, nom du cours et note.', 'SELECT s.name, c.title, g.grade FROM grades g JOIN students s ON s.id = g.student_id JOIN courses c ON c.id = g.course_id;', 0, 'deux JOIN : un vers students et un vers courses'],
    ['Moyenne par cours', 'Nom du cours et sa moyenne.', 'SELECT c.title, AVG(g.grade) FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id;', 0, 'JOIN + GROUP BY + AVG(grade)'],
    ['HAVING', 'Noms des cours dont la moyenne dépasse 85.', 'SELECT c.title FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id HAVING AVG(g.grade) > 85;', 0, 'Une condition sur un groupe s’écrit dans HAVING, pas dans WHERE'],
    ['LEFT JOIN', 'Noms des étudiants qui n’ont aucune note.', 'SELECT s.name FROM students s LEFT JOIN grades g ON g.student_id = s.id WHERE g.student_id IS NULL;', 0, 'LEFT JOIN, puis WHERE ... IS NULL'],
    ['Le meilleur', 'Nom de l’étudiant ayant la moyenne la plus élevée, et cette moyenne.', 'SELECT s.name, AVG(g.grade) AS a FROM grades g JOIN students s ON s.id = g.student_id GROUP BY s.id ORDER BY a DESC LIMIT 1;', 1, 'GROUP BY, ORDER BY ... DESC et LIMIT 1'],
    ['Question d’entretien', 'La deuxième meilleure note du cours « Structures de données » (uniquement le nombre).', "SELECT DISTINCT g.grade FROM grades g JOIN courses c ON c.id = g.course_id WHERE c.title = 'Structures de données' ORDER BY g.grade DESC LIMIT 1 OFFSET 1;", 1, 'ORDER BY DESC avec LIMIT 1 OFFSET 1 – ou une sous-requête avec MAX'],
    ['Sous-requête', 'Noms des étudiants ayant une note supérieure à la moyenne générale de toutes les notes (sans doublons).', 'SELECT DISTINCT s.name FROM grades g JOIN students s ON s.id = g.student_id WHERE g.grade > (SELECT AVG(grade) FROM grades);', 0, 'WHERE grade > (SELECT AVG(grade) FROM grades)']
  ];
  var st = T.load(KEY, { i: 0, done: {}, q: {} }), SQL = null, db = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fresh() { if (db) db.close(); db = new SQL.Database(); db.run(SEED); }
  function run(q) { var r = db.exec(q); return r.length ? r[r.length - 1] : { columns: [], values: [] }; }
  function norm(r, ordered) {
    var rows = r.values.map(function (v) { return JSON.stringify(v.map(function (x) { return typeof x === 'number' ? Math.round(x * 100) / 100 : x; })); });
    if (!ordered) rows.sort(); return r.columns.length + '|' + rows.join('\n');
  }
  function table(r) {
    if (!r.columns.length) return '<p class="note">La requête s’est exécutée, mais n’a renvoyé aucune ligne.</p>';
    return '<div class="sq-tw"><table class="sq-t" dir="auto"><thead><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.values.slice(0, 200).map(function (v) { return '<tr>' + v.map(function (x) { return '<td>' + (x === null ? '<i>NULL</i>' : esc(typeof x === 'number' ? Math.round(x * 100) / 100 : x)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="note">' + r.values.length + ' ligne(s)</p>';
  }
  function heb(m) {
    if (/no such table/.test(m)) return 'Cette table n’existe pas. Les tables sont students, courses, grades.';
    if (/no such column/.test(m)) return 'Cette colonne n’existe pas. Vérifiez son nom dans le schéma ci-dessus (et s’il y a plusieurs tables, écrivez s.name).';
    if (/syntax error/.test(m)) return 'Erreur de syntaxe – vérifiez les virgules, les apostrophes et l’ordre des mots (SELECT … FROM … WHERE … GROUP BY … ORDER BY).';
    if (/ambiguous column/.test(m)) return 'Cette colonne existe dans plusieurs tables – faites-la précéder du nom de la table ou de l’alias, par exemple g.grade.';
    if (/misuse of aggregate/.test(m)) return 'Fonction d’agrégation (AVG, COUNT) au mauvais endroit – une condition sur elle s’écrit dans HAVING, pas dans WHERE.';
    return 'La requête n’a pas pu s’exécuter.';
  }
  function exec(check) {
    var q = $('sq-in').value, out = $('sq-out'); st.q[st.i] = q; T.save(KEY, st);
    if (!db) return;
    try {
      var r = run(q); out.innerHTML = table(r);
      if (check) {
        var e = EX[st.i], want = run(e[2]);
        if (/^\s*(insert|update|delete|drop|create|alter)/i.test(q)) fresh();
        if (norm(r, e[3]) === norm(want, e[3])) { st.done[st.i] = 1; out.insertAdjacentHTML('afterbegin', '<p class="sq-ok">✓ Correct ! ' + (st.i < EX.length - 1 ? 'Vous pouvez passer à l’exercice suivant.' : 'Vous avez terminé tous les exercices 🎉') + '</p>'); T.used('tichnut_sql', 'solved'); }
        else out.insertAdjacentHTML('afterbegin', '<p class="sq-no">✗ Pas encore. ' + (r.values.length !== want.values.length ? 'Vous avez obtenu ' + r.values.length + ' lignes, il en faut ' + want.values.length + '.' : r.columns.length !== want.columns.length ? 'Le nombre de colonnes est différent (il en faut ' + want.columns.length + ').' : 'Les données sont différentes' + (e[3] ? ' (ou l’ordre).' : '.')) + '</p>');
        T.save(KEY, st); list();
      }
    } catch (x) { out.innerHTML = '<p class="sq-no">✗ ' + heb(x.message) + '</p><p class="note" dir="ltr">' + esc(x.message) + '</p>'; }
  }
  function list() {
    var n = Object.keys(st.done).length;
    $('sq-prog').textContent = n + ' sur ' + EX.length;
    $('sq-ex').innerHTML = EX.map(function (e, i) { return '<button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + (st.done[i] ? ' class="ok"' : '') + '>' + (st.done[i] ? '✓ ' : (i + 1) + '. ') + e[0] + '</button>'; }).join('');
  }
  function pick(i) {
    st.i = i; var e = EX[i];
    $('sq-task').innerHTML = '<b>Exercice ' + (i + 1) + ':</b> ' + e[1];
    $('sq-hint').hidden = true; $('sq-hint').textContent = '💡 ' + e[4]; $('sq-sol').hidden = true; $('sq-sol').textContent = e[2];
    $('sq-in').value = st.q[i] || ''; $('sq-out').innerHTML = ''; list(); T.save(KEY, st);
  }
  $('sq-ex').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
  $('sq-run').addEventListener('click', function () { exec(false); T.used('tichnut_sql', 'run'); });
  $('sq-check').addEventListener('click', function () { exec(true); });
  $('sq-in').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(true); } });
  $('sq-hint-b').addEventListener('click', function () { $('sq-hint').hidden = false; T.used('tichnut_sql', 'hint'); });
  $('sq-sol-b').addEventListener('click', function () { $('sq-sol').hidden = false; T.used('tichnut_sql', 'solution'); });
  $('sq-reset').addEventListener('click', function () { fresh(); $('sq-out').innerHTML = '<p class="sq-ok">La base est revenue à son état initial.</p>'; });
  pick(st.i < EX.length ? st.i : 0);
  $('sq-status').textContent = 'Chargement de SQLite…';
  // sql.js נטען מכאן ולא בתגית בדף: תגית defer תקועה הייתה עוצרת את כל הסקריפטים בלי הודעה
  var tm = setTimeout(function () { if (!SQL) $('sq-status').textContent = 'Impossible de charger SQLite: délai dépassé. Rechargez la page.'; }, 30000);
  function noLoad(e) { clearTimeout(tm); $('sq-status').textContent = 'Impossible de charger SQLite' + (e && e.message ? ': ' + e.message : '. Rechargez la page.'); }
  var lib = document.createElement('script');
  lib.src = '/assets/vendor/sqljs/sql-wasm-1.10.3.js';
  lib.onerror = function () { noLoad(); };
  lib.onload = function () {
    if (!window.initSqlJs) { noLoad(); return; }
    initSqlJs({ locateFile: function () { return '/assets/vendor/sqljs/sql-wasm-1.10.3.wasm'; } }).then(function (S) {
      clearTimeout(tm); SQL = S; fresh(); $('sq-status').textContent = '✓ SQLite est prêt – tout s’exécute dans votre navigateur';
      window.TICHNUT.sqlCheck = function (i, q) { var e = EX[i]; return norm(run(q), e[3]) === norm(run(e[2]), e[3]); };
      window.TICHNUT.sqlEx = EX;
    }).catch(noLoad);
  };
  document.head.appendChild(lib);
})();
