// בודק SQL בדפדפן: SQLite (sql.js, WebAssembly) עם מסד לדוגמה של סטודנטים/קורסים/ציונים, ותרגילים שנבדקים אוטומטית.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_sql', $ = function (id) { return document.getElementById(id); };
  var SEED = [
    "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, city TEXT, year INTEGER);",
    "CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, credits REAL, dept TEXT);",
    "CREATE TABLE grades (student_id INTEGER, course_id INTEGER, grade INTEGER);",
    "INSERT INTO students VALUES (1,'Ноа','Иерусалим',1),(2,'Йосеф','Тель-Авив',2),(3,'Мирьям','Хайфа',3),(4,'Давид','Иерусалим',2),(5,'Шира','Беэр-Шева',1),(6,'Авигаиль','Тель-Авив',3),(7,'Элияу','Иерусалим',3),(8,'Тамар','Хайфа',2),(9,'Йонатан','Беэр-Шева',1),(10,'Ривка','Иерусалим',1);",
    "INSERT INTO courses VALUES (1,'Введение в информатику',5,'информатика'),(2,'Структуры данных',4,'информатика'),(3,'Алгоритмы',4,'информатика'),(4,'Базы данных',3.5,'информатика'),(5,'Архитектура компьютера',4,'инженерия'),(6,'Дискретная математика',5,'математика');",
    "INSERT INTO grades VALUES (1,1,92),(1,2,88),(1,6,95),(2,1,75),(2,2,81),(2,3,70),(3,2,97),(3,3,94),(3,4,90),(3,5,88),(4,1,64),(4,6,72),(5,1,85),(6,2,91),(6,3,99),(6,4,87),(7,2,78),(7,5,83),(8,1,90),(8,6,85),(9,1,58),(9,6,66),(2,4,93),(8,2,84);"
  ].join('\n');
  // [כותרת, משימה, פתרון, ordered?, רמז]
  var EX = [
    ['Всё', 'Выведите всех студентов.', 'SELECT * FROM students;', 0, 'SELECT * FROM имя_таблицы'],
    ['Фильтр', 'Имя и город только тех студентов, что из Иерусалима.', "SELECT name, city FROM students WHERE city = 'Иерусалим';", 0, "WHERE city = 'Иерусалим' (строка в одинарных кавычках)"],
    ['Сортировка', 'Название и число зачётных единиц курсов, у которых больше 4 единиц, от большего к меньшему.', 'SELECT title, credits FROM courses WHERE credits > 4 ORDER BY credits DESC, title;', 1, 'ORDER BY credits DESC'],
    ['Группировка', 'Сколько студентов в каждом городе? (город, число)', 'SELECT city, COUNT(*) FROM students GROUP BY city;', 0, 'GROUP BY city с COUNT(*)'],
    ['Первый JOIN', 'Для каждой оценки: имя студента и оценка.', 'SELECT s.name, g.grade FROM grades g JOIN students s ON s.id = g.student_id;', 0, 'JOIN students ON students.id = grades.student_id'],
    ['Три таблицы', 'Имя студента, название курса и оценка.', 'SELECT s.name, c.title, g.grade FROM grades g JOIN students s ON s.id = g.student_id JOIN courses c ON c.id = g.course_id;', 0, 'Два JOIN: один к students и один к courses'],
    ['Средний балл по курсу', 'Название курса и его средний балл.', 'SELECT c.title, AVG(g.grade) FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id;', 0, 'JOIN + GROUP BY + AVG(grade)'],
    ['HAVING', 'Названия курсов, где средний балл выше 85.', 'SELECT c.title FROM grades g JOIN courses c ON c.id = g.course_id GROUP BY c.id HAVING AVG(g.grade) > 85;', 0, 'Условие на группу пишут в HAVING, а не в WHERE'],
    ['LEFT JOIN', 'Имена студентов, у которых нет ни одной оценки.', 'SELECT s.name FROM students s LEFT JOIN grades g ON g.student_id = s.id WHERE g.student_id IS NULL;', 0, 'LEFT JOIN, затем WHERE ... IS NULL'],
    ['Лучший', 'Имя студента с самым высоким средним баллом и сам средний балл.', 'SELECT s.name, AVG(g.grade) AS a FROM grades g JOIN students s ON s.id = g.student_id GROUP BY s.id ORDER BY a DESC LIMIT 1;', 1, 'GROUP BY, ORDER BY ... DESC и LIMIT 1'],
    ['Вопрос с собеседования', 'Вторая по величине оценка на курсе «Структуры данных» (только число).', "SELECT DISTINCT g.grade FROM grades g JOIN courses c ON c.id = g.course_id WHERE c.title = 'Структуры данных' ORDER BY g.grade DESC LIMIT 1 OFFSET 1;", 1, 'ORDER BY DESC с LIMIT 1 OFFSET 1 – или подзапрос с MAX'],
    ['Подзапрос', 'Имена студентов, получивших оценку выше общего среднего по всем оценкам (без повторов).', 'SELECT DISTINCT s.name FROM grades g JOIN students s ON s.id = g.student_id WHERE g.grade > (SELECT AVG(grade) FROM grades);', 0, 'WHERE grade > (SELECT AVG(grade) FROM grades)']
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
    if (!r.columns.length) return '<p class="note">Запрос выполнился, но не вернул строк.</p>';
    return '<div class="sq-tw"><table class="sq-t" dir="auto"><thead><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.values.slice(0, 200).map(function (v) { return '<tr>' + v.map(function (x) { return '<td>' + (x === null ? '<i>NULL</i>' : esc(typeof x === 'number' ? Math.round(x * 100) / 100 : x)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="note">Строк: ' + r.values.length + '</p>';
  }
  function heb(m) {
    if (/no such table/.test(m)) return 'Такой таблицы нет. Есть таблицы students, courses, grades.';
    if (/no such column/.test(m)) return 'Такого столбца нет. Проверьте имя на схеме выше (а если таблиц несколько, пишите s.name).';
    if (/syntax error/.test(m)) return 'Синтаксическая ошибка – проверьте запятые, кавычки и порядок слов (SELECT … FROM … WHERE … GROUP BY … ORDER BY).';
    if (/ambiguous column/.test(m)) return 'Такой столбец есть в нескольких таблицах – напишите перед ним имя таблицы или псевдоним, например g.grade.';
    if (/misuse of aggregate/.test(m)) return 'Агрегатная функция (AVG, COUNT) не на месте – условие на неё пишут в HAVING.';
    return 'Запрос не выполнился.';
  }
  function exec(check) {
    var q = $('sq-in').value, out = $('sq-out'); st.q[st.i] = q; T.save(KEY, st);
    if (!db) return;
    try {
      var r = run(q); out.innerHTML = table(r);
      if (check) {
        var e = EX[st.i], want = run(e[2]);
        if (/^\s*(insert|update|delete|drop|create|alter)/i.test(q)) fresh();
        if (norm(r, e[3]) === norm(want, e[3])) { st.done[st.i] = 1; out.insertAdjacentHTML('afterbegin', '<p class="sq-ok">✓ Верно! ' + (st.i < EX.length - 1 ? 'Можно переходить к следующей задаче.' : 'Вы решили все задачи 🎉') + '</p>'); T.used('tichnut_sql', 'solved'); }
        else out.insertAdjacentHTML('afterbegin', '<p class="sq-no">✗ Пока нет. ' + (r.values.length !== want.values.length ? 'Получено строк: ' + r.values.length + ', а нужно ' + want.values.length + '.' : r.columns.length !== want.columns.length ? 'Число столбцов отличается (нужно ' + want.columns.length + ').' : 'Данные отличаются' + (e[3] ? ' (или порядок).' : '.')) + '</p>');
        T.save(KEY, st); list();
      }
    } catch (x) { out.innerHTML = '<p class="sq-no">✗ ' + heb(x.message) + '</p><p class="note" dir="ltr">' + esc(x.message) + '</p>'; }
  }
  function list() {
    var n = Object.keys(st.done).length;
    $('sq-prog').textContent = n + ' из ' + EX.length;
    $('sq-ex').innerHTML = EX.map(function (e, i) { return '<button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + (st.done[i] ? ' class="ok"' : '') + '>' + (st.done[i] ? '✓ ' : (i + 1) + '. ') + e[0] + '</button>'; }).join('');
  }
  function pick(i) {
    st.i = i; var e = EX[i];
    $('sq-task').innerHTML = '<b>Задача ' + (i + 1) + ':</b> ' + e[1];
    $('sq-hint').hidden = true; $('sq-hint').textContent = '💡 ' + e[4]; $('sq-sol').hidden = true; $('sq-sol').textContent = e[2];
    $('sq-in').value = st.q[i] || ''; $('sq-out').innerHTML = ''; list(); T.save(KEY, st);
  }
  $('sq-ex').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
  $('sq-run').addEventListener('click', function () { exec(false); T.used('tichnut_sql', 'run'); });
  $('sq-check').addEventListener('click', function () { exec(true); });
  $('sq-in').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(true); } });
  $('sq-hint-b').addEventListener('click', function () { $('sq-hint').hidden = false; T.used('tichnut_sql', 'hint'); });
  $('sq-sol-b').addEventListener('click', function () { $('sq-sol').hidden = false; T.used('tichnut_sql', 'solution'); });
  $('sq-reset').addEventListener('click', function () { fresh(); $('sq-out').innerHTML = '<p class="sq-ok">База вернулась в исходное состояние.</p>'; });
  pick(st.i < EX.length ? st.i : 0);
  $('sq-status').textContent = 'Загружаем SQLite…';
  // sql.js נטען מכאן ולא בתגית בדף: תגית defer תקועה הייתה עוצרת את כל הסקריפטים בלי הודעה
  var tm = setTimeout(function () { if (!SQL) $('sq-status').textContent = 'Не удалось загрузить SQLite: время ожидания истекло. Обновите страницу.'; }, 30000);
  function noLoad(e) { clearTimeout(tm); $('sq-status').textContent = 'Не удалось загрузить SQLite' + (e && e.message ? ': ' + e.message : '. Обновите страницу.'); }
  var lib = document.createElement('script');
  lib.src = '/assets/vendor/sqljs/sql-wasm-1.10.3.js';
  lib.onerror = function () { noLoad(); };
  lib.onload = function () {
    if (!window.initSqlJs) { noLoad(); return; }
    initSqlJs({ locateFile: function () { return '/assets/vendor/sqljs/sql-wasm-1.10.3.wasm'; } }).then(function (S) {
      clearTimeout(tm); SQL = S; fresh(); $('sq-status').textContent = '✓ SQLite готов – всё работает в вашем браузере';
      window.TICHNUT.sqlCheck = function (i, q) { var e = EX[i]; return norm(run(q), e[3]) === norm(run(e[2]), e[3]); };
      window.TICHNUT.sqlEx = EX;
    }).catch(noLoad);
  };
  document.head.appendChild(lib);
})();
