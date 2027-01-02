// בודק SQL בדפדפן: SQLite (sql.js, WebAssembly) עם מסד לדוגמה של סטודנטים/קורסים/ציונים, ותרגילים שנבדקים אוטומטית.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sql', $ = function (id) { return document.getElementById(id); };
  var SEED = [
    "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, city TEXT, year INTEGER);",
    "CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, credits REAL, dept TEXT);",
    "CREATE TABLE grades (student_id INTEGER, course_id INTEGER, grade INTEGER);",
    "INSERT INTO students VALUES (1,'Noa','Jerusalén',1),(2,'Iosef','Tel Aviv',2),(3,'Miriam','Haifa',3),(4,'David','Jerusalén',2),(5,'Shira','Beerseba',1),(6,'Abigail','Tel Aviv',3),(7,'Eliahu','Jerusalén',3),(8,'Tamar','Haifa',2),(9,'Yonatan','Beerseba',1),(10,'Rivka','Jerusalén',1);",
    "INSERT INTO courses VALUES (1,'Introducción a la informática',5,'Computación'),(2,'Estructuras de datos',4,'Computación'),(3,'Algoritmos',4,'Computación'),(4,'Bases de datos',3.5,'Computación'),(5,'Arquitectura de computadoras',4,'Ingeniería'),(6,'Matemáticas discretas',5,'Matemáticas');",
    "INSERT INTO grades VALUES (1,1,92),(1,2,88),(1,6,95),(2,1,75),(2,2,81),(2,3,70),(3,2,97),(3,3,94),(3,4,90),(3,5,88),(4,1,64),(4,6,72),(5,1,85),(6,2,91),(6,3,99),(6,4,87),(7,2,78),(7,5,83),(8,1,90),(8,6,85),(9,1,58),(9,6,66),(2,4,93),(8,2,84);"
  ].join('\n');
  // [כותרת, משימה, פתרון, ordered?, רמז]
  var EX = [
    ['Todo', 'Mostrar todos los estudiantes.', 'SELECT * FROM students;', 0, 'SELECT * FROM nombre_tabla'],
    ['Filtrado', 'Nombre y ciudad solo de los estudiantes de Jerusalén.', "SELECT name, city FROM students WHERE city = 'Jerusalén';", 0, "WHERE city = 'Jerusalén' (texto entre comillas simples)"],
    ['Orden', 'Título y créditos de los cursos de más de 4 créditos, de mayor a menor.', 'SELECT title, credits FROM courses WHERE credits > 4 ORDER BY credits DESC, title;', 1, 'ORDER BY credits DESC'],
    ['Agrupación', '¿Cuántos estudiantes hay en cada ciudad? (ciudad, cantidad)', 'SELECT city, COUNT(*) FROM students GROUP BY city;', 0, 'GROUP BY city con COUNT(*)'],
    ['Primer JOIN', 'Para cada calificación: el nombre del estudiante y la calificación.', 'SELECT s.name, g.grade FROM grades g JOIN students s ON s.id = g.student_id;', 0, 'JOIN students ON students.id = grades.student_id'],
    ['Tres tablas', 'Nombre del estudiante, nombre del curso y calificación.', 'SELECT s.name, c.title, g.grade FROM grades g JOIN students s ON s.id = g.student_id JOIN courses c ON c.id = g.course_id;', 0, 'dos JOIN: uno con students y otro con courses'],
    ['Promedio por curso', 'Nombre del curso y su promedio.', 'SELECT c.title, AVG(g.grade) FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id;', 0, 'JOIN + GROUP BY + AVG(grade)'],
    ['HAVING', 'Nombres de los cursos cuyo promedio supera 85.', 'SELECT c.title FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id HAVING AVG(g.grade) > 85;', 0, 'Una condición sobre un grupo se escribe en HAVING, no en WHERE'],
    ['LEFT JOIN', 'Nombres de los estudiantes que no tienen ninguna calificación.', 'SELECT s.name FROM students s LEFT JOIN grades g ON g.student_id = s.id WHERE g.student_id IS NULL;', 0, 'LEFT JOIN y luego WHERE ... IS NULL'],
    ['El mejor', 'Nombre del estudiante con el promedio más alto, y ese promedio.', 'SELECT s.name, AVG(g.grade) AS a FROM grades g JOIN students s ON s.id = g.student_id GROUP BY s.id ORDER BY a DESC LIMIT 1;', 1, 'GROUP BY, ORDER BY ... DESC y LIMIT 1'],
    ['Pregunta de entrevista', 'La segunda mejor calificación del curso «Estructuras de datos» (solo el número).', "SELECT DISTINCT g.grade FROM grades g JOIN courses c ON c.id = g.course_id WHERE c.title = 'Estructuras de datos' ORDER BY g.grade DESC LIMIT 1 OFFSET 1;", 1, 'ORDER BY DESC con LIMIT 1 OFFSET 1, o una subconsulta con MAX'],
    ['Subconsulta', 'Nombres de los estudiantes con una calificación superior al promedio general de todas las calificaciones (sin duplicados).', 'SELECT DISTINCT s.name FROM grades g JOIN students s ON s.id = g.student_id WHERE g.grade > (SELECT AVG(grade) FROM grades);', 0, 'WHERE grade > (SELECT AVG(grade) FROM grades)']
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
    if (!r.columns.length) return '<p class="note">La consulta se ejecutó, pero no devolvió ninguna fila.</p>';
    return '<div class="sq-tw"><table class="sq-t" dir="auto"><thead><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.values.slice(0, 200).map(function (v) { return '<tr>' + v.map(function (x) { return '<td>' + (x === null ? '<i>NULL</i>' : esc(typeof x === 'number' ? Math.round(x * 100) / 100 : x)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="note">' + r.values.length + ' fila(s)</p>';
  }
  function heb(m) {
    if (/no such table/.test(m)) return 'Esa tabla no existe. Las tablas son students, courses, grades.';
    if (/no such column/.test(m)) return 'Esa columna no existe. Revise su nombre en el esquema de arriba (y si hay varias tablas, escriba s.name).';
    if (/syntax error/.test(m)) return 'Error de sintaxis: revise las comas, las comillas y el orden de las palabras (SELECT … FROM … WHERE … GROUP BY … ORDER BY).';
    if (/ambiguous column/.test(m)) return 'Esa columna existe en varias tablas: antepóngale el nombre de la tabla o el alias, por ejemplo g.grade.';
    if (/misuse of aggregate/.test(m)) return 'Función de agregación (AVG, COUNT) en el lugar equivocado: una condición sobre ella se escribe en HAVING, no en WHERE.';
    return 'No se pudo ejecutar la consulta.';
  }
  function exec(check) {
    var q = $('sq-in').value, out = $('sq-out'); st.q[st.i] = q; T.save(KEY, st);
    if (!db) return;
    try {
      var r = run(q); out.innerHTML = table(r);
      if (check) {
        var e = EX[st.i], want = run(e[2]);
        if (/^\s*(insert|update|delete|drop|create|alter)/i.test(q)) fresh();
        if (norm(r, e[3]) === norm(want, e[3])) { st.done[st.i] = 1; out.insertAdjacentHTML('afterbegin', '<p class="sq-ok">✓ ¡Correcto! ' + (st.i < EX.length - 1 ? 'Puede pasar al siguiente ejercicio.' : 'Ha terminado todos los ejercicios 🎉') + '</p>'); T.used('tichnut_sql', 'solved'); }
        else out.insertAdjacentHTML('afterbegin', '<p class="sq-no">✗ Todavía no. ' + (r.values.length !== want.values.length ? 'Obtuvo ' + r.values.length + ' filas; se necesitan ' + want.values.length + '.' : r.columns.length !== want.columns.length ? 'La cantidad de columnas es distinta (se necesitan ' + want.columns.length + ').' : 'Los datos son distintos' + (e[3] ? ' (o el orden).' : '.')) + '</p>');
        T.save(KEY, st); list();
      }
    } catch (x) { out.innerHTML = '<p class="sq-no">✗ ' + heb(x.message) + '</p><p class="note" dir="ltr">' + esc(x.message) + '</p>'; }
  }
  function list() {
    var n = Object.keys(st.done).length;
    $('sq-prog').textContent = n + ' de ' + EX.length;
    $('sq-ex').innerHTML = EX.map(function (e, i) { return '<button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + (st.done[i] ? ' class="ok"' : '') + '>' + (st.done[i] ? '✓ ' : (i + 1) + '. ') + e[0] + '</button>'; }).join('');
  }
  function pick(i) {
    st.i = i; var e = EX[i];
    $('sq-task').innerHTML = '<b>Ejercicio ' + (i + 1) + ':</b> ' + e[1];
    $('sq-hint').hidden = true; $('sq-hint').textContent = '💡 ' + e[4]; $('sq-sol').hidden = true; $('sq-sol').textContent = e[2];
    $('sq-in').value = st.q[i] || ''; $('sq-out').innerHTML = ''; list(); T.save(KEY, st);
  }
  $('sq-ex').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
  $('sq-run').addEventListener('click', function () { exec(false); T.used('tichnut_sql', 'run'); });
  $('sq-check').addEventListener('click', function () { exec(true); });
  $('sq-in').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(true); } });
  $('sq-hint-b').addEventListener('click', function () { $('sq-hint').hidden = false; T.used('tichnut_sql', 'hint'); });
  $('sq-sol-b').addEventListener('click', function () { $('sq-sol').hidden = false; T.used('tichnut_sql', 'solution'); });
  $('sq-reset').addEventListener('click', function () { fresh(); $('sq-out').innerHTML = '<p class="sq-ok">La base de datos volvió a su estado inicial.</p>'; });
  pick(st.i < EX.length ? st.i : 0);
  $('sq-status').textContent = 'Cargando SQLite…';
  // sql.js נטען מכאן ולא בתגית בדף: תגית defer תקועה הייתה עוצרת את כל הסקריפטים בלי הודעה
  var tm = setTimeout(function () { if (!SQL) $('sq-status').textContent = 'No se pudo cargar SQLite: se agotó el tiempo. Vuelva a cargar la página.'; }, 30000);
  function noLoad(e) { clearTimeout(tm); $('sq-status').textContent = 'No se pudo cargar SQLite' + (e && e.message ? ': ' + e.message : '. Vuelva a cargar la página.'); }
  var lib = document.createElement('script');
  lib.src = '/assets/vendor/sqljs/sql-wasm-1.10.3.js';
  lib.onerror = function () { noLoad(); };
  lib.onload = function () {
    if (!window.initSqlJs) { noLoad(); return; }
    initSqlJs({ locateFile: function () { return '/assets/vendor/sqljs/sql-wasm-1.10.3.wasm'; } }).then(function (S) {
      clearTimeout(tm); SQL = S; fresh(); $('sq-status').textContent = '✓ SQLite está listo: todo se ejecuta en su navegador';
      window.TICHNUT.sqlCheck = function (i, q) { var e = EX[i]; return norm(run(q), e[3]) === norm(run(e[2]), e[3]); };
      window.TICHNUT.sqlEx = EX;
    }).catch(noLoad);
  };
  document.head.appendChild(lib);
})();
