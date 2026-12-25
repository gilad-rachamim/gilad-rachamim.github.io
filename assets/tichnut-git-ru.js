// מה לעשות ב-Git: בוחרים מצב ("שכחתי קובץ", "קונפליקט"...) ומקבלים את הפקודות, הסבר לכל אחת, ואזהרה כשמשהו לא הפיך.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_git', $ = function (id) { return document.getElementById(id); };
  // [קבוצה, מצב, פקודות, [[פקודה, הסבר]], אזהרה]
  var S = [
    ['Начало', 'Начать новый проект и сохранить первую версию', 'git init\ngit add .\ngit commit -m "first commit"',
      [['git init', 'Превращает папку в репозиторий Git (создаётся скрытая папка .git).'], ['git add .', 'Отмечает все файлы для сохранения (staging).'], ['git commit -m', 'Сохраняет «снимок» файлов с сообщением, описывающим, что вы сделали.']]],
    ['Начало', 'Подключить проект к GitHub и загрузить', 'git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main',
      [['remote add origin', 'Связывает локальный репозиторий с репозиторием на GitHub (сначала создайте его на сайте, пустым).'], ['branch -M main', 'Называет главную ветку main.'], ['push -u', 'Загружает и запоминает связь, чтобы в следующий раз хватило git push.']]],
    ['Начало', 'Скачать существующий проект с GitHub', 'git clone https://github.com/USER/REPO.git\ncd REPO',
      [['git clone', 'Скачивает весь проект со всей историей в новую папку.']]],
    ['Начало', 'Посмотреть, что изменилось и в каком состоянии файлы', 'git status\ngit diff\ngit log --oneline --graph -15',
      [['git status', 'Какие файлы изменились, что отмечено для сохранения и в какой вы ветке.'], ['git diff', 'Что именно изменилось в каждой строке (из ещё не отмеченного).'], ['log --oneline --graph', 'Список последних 15 commit, по строке на каждый, со схемой веток.']]],
    ['Ежедневная работа', 'Работать над новой функцией в отдельной ветке', 'git switch -c feature/login\n# ...работаем, затем:\ngit add .\ngit commit -m "add login page"\ngit push -u origin feature/login',
      [['switch -c', 'Создаёт новую ветку и переходит в неё. main остаётся чистой.'], ['push -u origin', 'Загружает ветку. На GitHub из неё открывают Pull Request.']]],
    ['Ежедневная работа', 'Подтянуть последние обновления', 'git switch main\ngit pull',
      [['git pull', 'Скачивает то, что загрузили другие, и объединяет с вашим. Стоит делать перед началом работы.']]],
    ['Ежедневная работа', 'Обновить свою ветку изменениями из main', 'git switch feature/login\ngit fetch origin\ngit merge origin/main',
      [['fetch', 'Скачивает изменения, не трогая ваши файлы.'], ['merge origin/main', 'Вливает в вашу ветку всё новое из main. Если есть конфликт – см. «Конфликт при слиянии».']]],
    ['Ежедневная работа', 'Ненадолго отложить изменения (без commit)', 'git stash push -m "half done"\n# ...делаем что-то другое, затем:\ngit stash pop',
      [['stash push', 'Прячет несохранённые изменения и возвращает файлы к последнему состоянию.'], ['stash pop', 'Возвращает их.']]],
    ['Ежедневная работа', 'Чтобы не загружались лишние файлы (.gitignore)', 'printf "__pycache__/\\n.venv/\\nnode_modules/\\n.env\\n*.log\\n.DS_Store\\n" > .gitignore\ngit add .gitignore\ngit commit -m "add gitignore"',
      [['.gitignore', 'Список файлов и папок, которые Git игнорирует: окружения, зависимости, логи и файл .env с паролями.']], 'Файл, уже сохранённый в Git, не перестанет отслеживаться только из-за того, что вы добавили его в .gitignore, – нужен ещё git rm --cached <file>.'],
    ['Ой', 'Отменить изменения в файле (вернуться к сохранённой версии)', 'git restore app.py',
      [['git restore', 'Возвращает файл к состоянию последнего commit.']], 'Несохранённые изменения в этом файле будут стёрты и не вернутся.'],
    ['Ой', 'Случайно отметил файл через add', 'git restore --staged secrets.txt',
      [['restore --staged', 'Убирает файл из списка на сохранение. Сам файл не меняется.']]],
    ['Ой', 'Исправить сообщение последнего commit', 'git commit --amend -m "fix: correct message"',
      [['--amend', 'Заменяет последний commit новым.']], 'Только если ещё не было push. После push это переписывает историю, которую другие уже скачали.'],
    ['Ой', 'Забыл файл в последнем commit', 'git add forgotten.py\ngit commit --amend --no-edit',
      [['--no-edit', 'Добавляет файл в последний commit, не меняя сообщение.']], 'Только до push.'],
    ['Ой', 'Отменить последний commit, но оставить изменения', 'git reset --soft HEAD~1',
      [['reset --soft HEAD~1', 'Удаляет последний commit, а его изменения снова становятся «отмеченными для сохранения».']], 'Только до push. После push используйте git revert.'],
    ['Ой', 'Отменить commit, который уже загружен на GitHub', 'git revert <commit-hash>\ngit push',
      [['git revert', 'Создаёт новый commit, отменяющий изменения старого. История не стирается – безопасно и при работе в команде.'], ['<commit-hash>', 'Идентификатор берут из git log --oneline.']]],
    ['Ой', 'Сделал commit не в ту ветку (main)', 'git switch -c feature/fix\ngit switch main\ngit reset --hard origin/main',
      [['switch -c', 'Создаёт новую ветку, содержащую ваши commit.'], ['reset --hard origin/main', 'Возвращает main к состоянию на GitHub.']], 'reset --hard стирает несохранённые изменения. Сначала убедитесь (git status), что всё сохранено в новой ветке.'],
    ['Ой', 'Что-то удалил и хочу вернуться назад', 'git reflog\ngit switch -c rescue <hash-from-reflog>',
      [['git reflog', 'Журнал всех мест, где побывал HEAD, – включая «удалённые» commit. Из него можно спасти почти всё в Git.'], ['switch -c rescue', 'Создаёт в этой точке новую ветку, чтобы снова не потерять найденное.']]],
    ['Команда', 'Конфликт при слиянии', 'git status\n# открываем каждый файл с пометкой "both modified",\n# ищем <<<<<<< ======= >>>>>>> и оставляем правильное\ngit add .\ngit commit',
      [['<<<<<<< / =======', 'Сверху – ваша версия, снизу – входящая. Удалите маркеры и оставьте нужное (иногда обе части).'], ['git add + commit', 'Отмечает, что конфликт решён, и завершает слияние.'], ['git merge --abort', 'Если хотите всё отменить и вернуться к состоянию до слияния.']]],
    ['Команда', 'Pull Request – общепринятый порядок работы', 'git switch main && git pull\ngit switch -c feature/x\n# ...commits...\ngit push -u origin feature/x\n# на GitHub: Compare & pull request',
      [['Ветка на каждую задачу', 'В команде никогда не работают прямо в main.'], ['Pull Request', 'Просьба влить ветку. Кто-то делает code review, и после одобрения ветку вливают на GitHub.']]],
    ['Команда', 'Удалить ветку после окончания работы', 'git switch main\ngit branch -d feature/login\ngit push origin --delete feature/login',
      [['branch -d', 'Удаляет локальную ветку (только если она уже влита – иначе Git откажет).'], ['push --delete', 'Удаляет её и на GitHub.']]]
  ];
  var st = T.load(KEY, { i: 0 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function list() {
    var q = $('gt-q').value.trim().toLowerCase(), cat = '';
    $('gt-list').innerHTML = S.map(function (s, i) {
      if (q && (s[0] + s[1] + s[2]).toLowerCase().indexOf(q) < 0) return '';
      var h = s[0] !== cat ? '<li class="cat">' + s[0] + '</li>' : ''; cat = s[0];
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + esc(s[1]) + '</button></li>';
    }).join('') || '<li class="cat">Ничего не найдено. Попробуйте другое слово.</li>';
  }
  function show() {
    var s = S[st.i];
    $('gt-t').textContent = s[1];
    $('gt-cmd').textContent = s[2];
    $('gt-e').innerHTML = s[3].map(function (e) { return '<li><code dir="ltr">' + esc(e[0]) + '</code><span>' + esc(e[1]) + '</span></li>'; }).join('');
    $('gt-warn').textContent = s[4] ? '⚠️ ' + s[4] : ''; $('gt-warn').hidden = !s[4];
    T.wa($('gt-wa'), s[1] + ':\n\n' + s[2] + '\n\nhttps://hakelim.com/kelim/tichnut/git/ru/');
    T.save(KEY, st);
  }
  $('gt-list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    st.i = +b.getAttribute('data-i'); list(); show(); T.used('tichnut_git', 'pick');
    if (window.innerWidth < 760) $('gt-t').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('gt-q').addEventListener('input', list);
  $('gt-copy').addEventListener('click', function () {
    var txt = $('gt-cmd').textContent.split('\n').filter(function (l) { return l.indexOf('#') !== 0; }).join('\n');
    try { navigator.clipboard.writeText(txt); $('gt-copy').textContent = 'Скопировано ✓'; setTimeout(function () { $('gt-copy').textContent = 'Скопировать'; }, 1500); } catch (x) {}
    T.used('tichnut_git', 'copy');
  });
  $('gt-wa').addEventListener('click', function () { T.used('tichnut_git', 'wa'); });
  if (!S[st.i]) st.i = 0;
  list(); show();
})();
