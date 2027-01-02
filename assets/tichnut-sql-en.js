// בודק SQL בדפדפן: SQLite (sql.js, WebAssembly) עם מסד לדוגמה של סטודנטים/קורסים/ציונים, ותרגילים שנבדקים אוטומטית.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sql', $ = function (id) { return document.getElementById(id); };
  var SEED = [
    "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, city TEXT, year INTEGER);",
    "CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, credits REAL, dept TEXT);",
    "CREATE TABLE grades (student_id INTEGER, course_id INTEGER, grade INTEGER);",
    "INSERT INTO students VALUES (1,'Noa','Jerusalem',1),(2,'Yosef','Tel Aviv',2),(3,'Miriam','Haifa',3),(4,'David','Jerusalem',2),(5,'Shira','Beer Sheva',1),(6,'Avigail','Tel Aviv',3),(7,'Eliyahu','Jerusalem',3),(8,'Tamar','Haifa',2),(9,'Yonatan','Beer Sheva',1),(10,'Rivka','Jerusalem',1);",
    "INSERT INTO courses VALUES (1,'Intro to Computer Science',5,'CS'),(2,'Data Structures',4,'CS'),(3,'Algorithms',4,'CS'),(4,'Databases',3.5,'CS'),(5,'Computer Architecture',4,'Engineering'),(6,'Discrete Mathematics',5,'Math');",
    "INSERT INTO grades VALUES (1,1,92),(1,2,88),(1,6,95),(2,1,75),(2,2,81),(2,3,70),(3,2,97),(3,3,94),(3,4,90),(3,5,88),(4,1,64),(4,6,72),(5,1,85),(6,2,91),(6,3,99),(6,4,87),(7,2,78),(7,5,83),(8,1,90),(8,6,85),(9,1,58),(9,6,66),(2,4,93),(8,2,84);"
  ].join('\n');
  // [כותרת, משימה, פתרון, ordered?, רמז]
  var EX = [
    ['All', 'Show all the students.', 'SELECT * FROM students;', 0, 'SELECT * FROM table_name'],
    ['Filtering', 'Name and city of the students from Jerusalem only.', "SELECT name, city FROM students WHERE city = 'Jerusalem';", 0, "WHERE city = 'Jerusalem' (text goes in single quotes)"],
    ['Sorting', 'Name and credits of the courses with more than 4 credits, highest first.', 'SELECT title, credits FROM courses WHERE credits > 4 ORDER BY credits DESC, title;', 1, 'ORDER BY credits DESC'],
    ['Grouping', 'How many students are in each city? (city, count)', 'SELECT city, COUNT(*) FROM students GROUP BY city;', 0, 'GROUP BY city with COUNT(*)'],
    ['First JOIN', 'For every grade: the student name and the grade.', 'SELECT s.name, g.grade FROM grades g JOIN students s ON s.id = g.student_id;', 0, 'JOIN students ON students.id = grades.student_id'],
    ['Three tables', 'Student name, course title and grade.', 'SELECT s.name, c.title, g.grade FROM grades g JOIN students s ON s.id = g.student_id JOIN courses c ON c.id = g.course_id;', 0, 'Two JOINs: one to students and one to courses'],
    ['Course average', 'Each course title and its average.', 'SELECT c.title, AVG(g.grade) FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id;', 0, 'JOIN + GROUP BY + AVG(grade)'],
    ['HAVING', 'Titles of the courses with an average above 85.', 'SELECT c.title FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id HAVING AVG(g.grade) > 85;', 0, 'A condition on a group goes in HAVING, not in WHERE'],
    ['LEFT JOIN', 'Names of the students who have no grades at all.', 'SELECT s.name FROM students s LEFT JOIN grades g ON g.student_id = s.id WHERE g.student_id IS NULL;', 0, 'LEFT JOIN and then WHERE ... IS NULL'],
    ['Top student', 'Name of the student with the highest average, and that average.', 'SELECT s.name, AVG(g.grade) AS a FROM grades g JOIN students s ON s.id = g.student_id GROUP BY s.id ORDER BY a DESC LIMIT 1;', 1, 'GROUP BY, ORDER BY ... DESC and LIMIT 1'],
    ['Interview question', 'The second-highest grade in the "Data Structures" course (just the number).', "SELECT DISTINCT g.grade FROM grades g JOIN courses c ON c.id = g.course_id WHERE c.title = 'Data Structures' ORDER BY g.grade DESC LIMIT 1 OFFSET 1;", 1, 'ORDER BY DESC with LIMIT 1 OFFSET 1 – or a subquery with MAX'],
    ['Subquery', 'Names of the students who got a grade above the overall average of all grades (no duplicates).', 'SELECT DISTINCT s.name FROM grades g JOIN students s ON s.id = g.student_id WHERE g.grade > (SELECT AVG(grade) FROM grades);', 0, 'WHERE grade > (SELECT AVG(grade) FROM grades)']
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
    if (!r.columns.length) return '<p class="note">The query ran but returned no rows.</p>';
    return '<div class="sq-tw"><table class="sq-t" dir="auto"><thead><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.values.slice(0, 200).map(function (v) { return '<tr>' + v.map(function (x) { return '<td>' + (x === null ? '<i>NULL</i>' : esc(typeof x === 'number' ? Math.round(x * 100) / 100 : x)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="note">' + r.values.length + ' rows</p>';
  }
  function heb(m) {
    if (/no such table/.test(m)) return 'There is no such table. The tables are students, courses, grades.';
    if (/no such column/.test(m)) return 'There is no such column. Check the name in the diagram above (and if there are several tables, write s.name).';
    if (/syntax error/.test(m)) return 'Syntax error – check commas, quotes and word order (SELECT … FROM … WHERE … GROUP BY … ORDER BY).';
    if (/ambiguous column/.test(m)) return 'This column exists in more than one table – put the table name or alias before it, for example g.grade.';
    if (/misuse of aggregate/.test(m)) return 'An aggregate function (AVG, COUNT) is in the wrong place – a condition on it goes in HAVING.';
    return 'The query did not run.';
  }
  function exec(check) {
    var q = $('sq-in').value, out = $('sq-out'); st.q[st.i] = q; T.save(KEY, st);
    if (!db) return;
    try {
      var r = run(q); out.innerHTML = table(r);
      if (check) {
        var e = EX[st.i], want = run(e[2]);
        if (/^\s*(insert|update|delete|drop|create|alter)/i.test(q)) fresh();
        if (norm(r, e[3]) === norm(want, e[3])) { st.done[st.i] = 1; out.insertAdjacentHTML('afterbegin', '<p class="sq-ok">✓ Correct! ' + (st.i < EX.length - 1 ? 'You can move on to the next exercise.' : 'You finished all the exercises 🎉') + '</p>'); T.used('tichnut_sql', 'solved'); }
        else out.insertAdjacentHTML('afterbegin', '<p class="sq-no">✗ Not yet. ' + (r.values.length !== want.values.length ? 'You got ' + r.values.length + ' rows, expected ' + want.values.length + '.' : r.columns.length !== want.columns.length ? 'The number of columns is different (expected ' + want.columns.length + ').' : 'The data is different' + (e[3] ? ' (or the order).' : '.')) + '</p>');
        T.save(KEY, st); list();
      }
    } catch (x) { out.innerHTML = '<p class="sq-no">✗ ' + heb(x.message) + '</p><p class="note" dir="ltr">' + esc(x.message) + '</p>'; }
  }
  function list() {
    var n = Object.keys(st.done).length;
    $('sq-prog').textContent = n + ' of ' + EX.length;
    $('sq-ex').innerHTML = EX.map(function (e, i) { return '<button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + (st.done[i] ? ' class="ok"' : '') + '>' + (st.done[i] ? '✓ ' : (i + 1) + '. ') + e[0] + '</button>'; }).join('');
  }
  function pick(i) {
    st.i = i; var e = EX[i];
    $('sq-task').innerHTML = '<b>Exercise ' + (i + 1) + ':</b> ' + e[1];
    $('sq-hint').hidden = true; $('sq-hint').textContent = '💡 ' + e[4]; $('sq-sol').hidden = true; $('sq-sol').textContent = e[2];
    $('sq-in').value = st.q[i] || ''; $('sq-out').innerHTML = ''; list(); T.save(KEY, st);
  }
  $('sq-ex').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
  $('sq-run').addEventListener('click', function () { exec(false); T.used('tichnut_sql', 'run'); });
  $('sq-check').addEventListener('click', function () { exec(true); });
  $('sq-in').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(true); } });
  $('sq-hint-b').addEventListener('click', function () { $('sq-hint').hidden = false; T.used('tichnut_sql', 'hint'); });
  $('sq-sol-b').addEventListener('click', function () { $('sq-sol').hidden = false; T.used('tichnut_sql', 'solution'); });
  $('sq-reset').addEventListener('click', function () { fresh(); $('sq-out').innerHTML = '<p class="sq-ok">The database is back to its starting state.</p>'; });
  pick(st.i < EX.length ? st.i : 0);
  $('sq-status').textContent = 'Loading SQLite…';
  // sql.js נטען מכאן ולא בתגית בדף: תגית defer תקועה הייתה עוצרת את כל הסקריפטים בלי הודעה
  var tm = setTimeout(function () { if (!SQL) $('sq-status').textContent = 'Could not load SQLite: timed out. Reload the page.'; }, 30000);
  function noLoad(e) { clearTimeout(tm); $('sq-status').textContent = 'Could not load SQLite' + (e && e.message ? ': ' + e.message : '. Reload the page.'); }
  var lib = document.createElement('script');
  lib.src = '/assets/vendor/sqljs/sql-wasm-1.10.3.js';
  lib.onerror = function () { noLoad(); };
  lib.onload = function () {
    if (!window.initSqlJs) { noLoad(); return; }
    initSqlJs({ locateFile: function () { return '/assets/vendor/sqljs/sql-wasm-1.10.3.wasm'; } }).then(function (S) {
      clearTimeout(tm); SQL = S; fresh(); $('sq-status').textContent = '✓ SQLite is ready – everything runs in your browser';
      window.TICHNUT.sqlCheck = function (i, q) { var e = EX[i]; return norm(run(q), e[3]) === norm(run(e[2]), e[3]); };
      window.TICHNUT.sqlEx = EX;
    }).catch(noLoad);
  };
  document.head.appendChild(lib);
})();
