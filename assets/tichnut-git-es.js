// מה לעשות ב-Git: בוחרים מצב ("שכחתי קובץ", "קונפליקט"...) ומקבלים את הפקודות, הסבר לכל אחת, ואזהרה כשמשהו לא הפיך.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_git', $ = function (id) { return document.getElementById(id); };
  // [קבוצה, מצב, פקודות, [[פקודה, הסבר]], אזהרה]
  var S = [
    ['Para empezar', 'Iniciar un proyecto nuevo y guardar una primera versión', 'git init\ngit add .\ngit commit -m "first commit"',
      [['git init', 'Convierte la carpeta en un repositorio Git (se crea una carpeta oculta .git).'], ['git add .', 'Marca todos los archivos para guardar (staging).'], ['git commit -m', 'Guarda una «foto» de los archivos con un mensaje que describe lo que hizo.']]],
    ['Para empezar', 'Conectar el proyecto con GitHub y subirlo', 'git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main',
      [['remote add origin', 'Conecta el repositorio local con uno en GitHub (créelo antes en el sitio, vacío).'], ['branch -M main', 'Nombra main a la rama principal.'], ['push -u', 'Sube el código y recuerda la conexión: la próxima vez bastará con git push.']]],
    ['Para empezar', 'Descargar un proyecto existente desde GitHub', 'git clone https://github.com/USER/REPO.git\ncd REPO',
      [['git clone', 'Descarga todo el proyecto con todo su historial en una carpeta nueva.']]],
    ['Para empezar', 'Ver qué cambió y el estado de los archivos', 'git status\ngit diff\ngit log --oneline --graph -15',
      [['git status', 'Qué archivos cambiaron, cuáles están marcados para guardar y en qué rama está.'], ['git diff', 'Qué cambió exactamente, línea por línea (en lo que todavía no se marcó con add).'], ['log --oneline --graph', 'Los últimos 15 commits, uno por línea, con un dibujo de las ramas.']]],
    ['En el día a día', 'Trabajar en una función en una rama aparte', 'git switch -c feature/login\n# ...usted trabaja y luego:\ngit add .\ngit commit -m "add login page"\ngit push -u origin feature/login',
      [['switch -c', 'Crea una rama nueva y cambia a ella. main se mantiene limpia.'], ['push -u origin', 'Sube la rama. En GitHub, luego abre un Pull Request a partir de ella.']]],
    ['En el día a día', 'Traer las últimas novedades', 'git switch main\ngit pull',
      [['git pull', 'Descarga lo que subieron los demás y lo fusiona en su copia. Hágalo antes de empezar a trabajar.']]],
    ['En el día a día', 'Actualizar mi rama con las novedades de main', 'git switch feature/login\ngit fetch origin\ngit merge origin/main',
      [['fetch', 'Descarga los cambios sin tocar sus archivos.'], ['merge origin/main', 'Incorpora a su rama las novedades de main. Si hay un conflicto, vea «Conflicto de fusión».']]],
    ['En el día a día', 'Apartar cambios por un momento (sin commit)', 'git stash push -m "half done"\n# ...usted hace otra cosa y luego:\ngit stash pop',
      [['stash push', 'Aparta los cambios sin guardar y deja los archivos en su último estado.'], ['stash pop', 'Los recupera.']]],
    ['En el día a día', 'Evitar subir archivos innecesarios (.gitignore)', 'printf "__pycache__/\\n.venv/\\nnode_modules/\\n.env\\n*.log\\n.DS_Store\\n" > .gitignore\ngit add .gitignore\ngit commit -m "add gitignore"',
      [['.gitignore', 'Lista de archivos y carpetas que Git ignora: entornos, dependencias, registros y el archivo .env con las contraseñas.']], 'Un archivo que Git ya sigue no sale por añadirlo a .gitignore: además necesita git rm --cached <file>.'],
    ['Uy', 'Deshacer los cambios de un archivo (volver a la versión guardada)', 'git restore app.py',
      [['git restore', 'Devuelve el archivo al estado del último commit.']], 'Los cambios sin guardar de ese archivo se borrarán y no volverán.'],
    ['Uy', 'Marqué un archivo con add por error', 'git restore --staged secrets.txt',
      [['restore --staged', 'Saca el archivo de la lista para guardar. El archivo en sí no cambia.']]],
    ['Uy', 'Corregir el mensaje del último commit', 'git commit --amend -m "fix: correct message"',
      [['--amend', 'Reemplaza el último commit por uno nuevo.']], 'Solo si todavía no hizo push. Después de un push, esto reescribe un historial que otros ya descargaron.'],
    ['Uy', 'Olvidé un archivo en el último commit', 'git add forgotten.py\ngit commit --amend --no-edit',
      [['--no-edit', 'Añade el archivo al último commit sin cambiar el mensaje.']], 'Solo antes de un push.'],
    ['Uy', 'Deshacer el último commit pero conservar los cambios', 'git reset --soft HEAD~1',
      [['reset --soft HEAD~1', 'Elimina el último commit; sus cambios vuelven a quedar «marcados para guardar».']], 'Solo antes de un push. Después de un push, use git revert.'],
    ['Uy', 'Deshacer un commit que ya subí a GitHub', 'git revert <commit-hash>\ngit push',
      [['git revert', 'Crea un commit nuevo que invierte los cambios de uno anterior. El historial no se borra, así que es seguro también en equipo.'], ['<commit-hash>', 'El identificador se ve con git log --oneline.']]],
    ['Uy', 'Hice commit en la rama equivocada (main)', 'git switch -c feature/fix\ngit switch main\ngit reset --hard origin/main',
      [['switch -c', 'Crea una rama nueva que contiene sus commits.'], ['reset --hard origin/main', 'Devuelve main al estado de GitHub.']], 'reset --hard borra los cambios sin guardar. Primero compruebe (git status) que todo quedó a salvo en la rama nueva.'],
    ['Uy', 'Borré algo y quiero recuperarlo', 'git reflog\ngit switch -c rescue <hash-from-reflog>',
      [['git reflog', 'Registro de todos los lugares por donde pasó HEAD, incluidos los commits «borrados». En Git casi todo se puede recuperar.'], ['switch -c rescue', 'Crea una rama nueva en ese punto para no volver a perderlo.']]],
    ['En equipo', 'Conflicto de fusión', 'git status\n# abra cada archivo marcado "both modified",\n# busque <<<<<<< ======= >>>>>>> y deje la versión correcta\ngit add .\ngit commit',
      [['<<<<<<< / =======', 'Arriba: su versión; abajo: la que llega. Borre las marcas y deje lo que corresponda (a veces las dos).'], ['git add + commit', 'Marca el conflicto como resuelto y termina la fusión.'], ['git merge --abort', 'Si quiere abandonar y volver al estado anterior a la fusión.']]],
    ['En equipo', 'Pull Request: el flujo habitual', 'git switch main && git pull\ngit switch -c feature/x\n# ...commits...\ngit push -u origin feature/x\n# En GitHub: Compare & pull request',
      [['Una rama por tarea', 'En equipo nunca se trabaja directamente en main.'], ['Pull Request', 'Solicitud para fusionar la rama. Alguien hace code review y, tras aprobarla, se fusiona en GitHub.']]],
    ['En equipo', 'Eliminar una rama que ya terminé', 'git switch main\ngit branch -d feature/login\ngit push origin --delete feature/login',
      [['branch -d', 'Elimina la rama local (solo si ya está fusionada; si no, Git se niega).'], ['push --delete', 'La elimina también en GitHub.']]]
  ];
  var st = T.load(KEY, { i: 0 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function list() {
    var q = $('gt-q').value.trim().toLowerCase(), cat = '';
    $('gt-list').innerHTML = S.map(function (s, i) {
      if (q && (s[0] + s[1] + s[2]).toLowerCase().indexOf(q) < 0) return '';
      var h = s[0] !== cat ? '<li class="cat">' + s[0] + '</li>' : ''; cat = s[0];
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + esc(s[1]) + '</button></li>';
    }).join('') || '<li class="cat">Sin resultados. Pruebe con otra palabra.</li>';
  }
  function show() {
    var s = S[st.i];
    $('gt-t').textContent = s[1];
    $('gt-cmd').textContent = s[2];
    $('gt-e').innerHTML = s[3].map(function (e) { return '<li><code dir="ltr">' + esc(e[0]) + '</code><span>' + esc(e[1]) + '</span></li>'; }).join('');
    $('gt-warn').textContent = s[4] ? '⚠️ ' + s[4] : ''; $('gt-warn').hidden = !s[4];
    T.wa($('gt-wa'), s[1] + ':\n\n' + s[2] + '\n\nhttps://hakelim.com/kelim/tichnut/git/es/');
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
    try { navigator.clipboard.writeText(txt); $('gt-copy').textContent = 'Copiado ✓'; setTimeout(function () { $('gt-copy').textContent = 'Copiar'; }, 1500); } catch (x) {}
    T.used('tichnut_git', 'copy');
  });
  $('gt-wa').addEventListener('click', function () { T.used('tichnut_git', 'wa'); });
  if (!S[st.i]) st.i = 0;
  list(); show();
})();
