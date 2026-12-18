// מה לעשות ב-Git: בוחרים מצב ("שכחתי קובץ", "קונפליקט"...) ומקבלים את הפקודות, הסבר לכל אחת, ואזהרה כשמשהו לא הפיך.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_git', $ = function (id) { return document.getElementById(id); };
  // [קבוצה, מצב, פקודות, [[פקודה, הסבר]], אזהרה]
  var S = [
    ['Débuter', 'Démarrer un nouveau projet et enregistrer une première version', 'git init\ngit add .\ngit commit -m "first commit"',
      [['git init', 'Transforme le dossier en dépôt Git (un dossier caché .git est créé).'], ['git add .', 'Marque tous les fichiers à enregistrer (staging).'], ['git commit -m', 'Enregistre un « instantané » des fichiers avec un message qui décrit ce que vous avez fait.']]],
    ['Débuter', 'Relier le projet à GitHub et l’envoyer', 'git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main',
      [['remote add origin', 'Relie le dépôt local à un dépôt sur GitHub (créez-le d’abord sur le site, vide).'], ['branch -M main', 'Nomme la branche principale main.'], ['push -u', 'Envoie le code et mémorise la connexion : la prochaine fois, git push suffira.']]],
    ['Débuter', 'Télécharger un projet existant depuis GitHub', 'git clone https://github.com/USER/REPO.git\ncd REPO',
      [['git clone', 'Télécharge tout le projet avec tout son historique dans un nouveau dossier.']]],
    ['Débuter', 'Voir ce qui a changé et l’état des fichiers', 'git status\ngit diff\ngit log --oneline --graph -15',
      [['git status', 'Quels fichiers ont changé, ce qui est marqué pour l’enregistrement, et sur quelle branche vous êtes.'], ['git diff', 'Ce qui a changé exactement, ligne par ligne (pour ce qui n’est pas encore marqué par add).'], ['log --oneline --graph', 'Les 15 derniers commits, une ligne chacun, avec un dessin des branches.']]],
    ['Au quotidien', 'Travailler sur une fonctionnalité dans une branche séparée', 'git switch -c feature/login\n# ...vous travaillez, puis :\ngit add .\ngit commit -m "add login page"\ngit push -u origin feature/login',
      [['switch -c', 'Crée une nouvelle branche et bascule dessus. main reste propre.'], ['push -u origin', 'Envoie la branche. Sur GitHub, vous ouvrez ensuite une Pull Request à partir d’elle.']]],
    ['Au quotidien', 'Récupérer les dernières mises à jour', 'git switch main\ngit pull',
      [['git pull', 'Télécharge ce que les autres ont envoyé et le fusionne chez vous. À faire avant de commencer à travailler.']]],
    ['Au quotidien', 'Mettre à jour ma branche avec les nouveautés de main', 'git switch feature/login\ngit fetch origin\ngit merge origin/main',
      [['fetch', 'Télécharge les changements sans toucher à vos fichiers.'], ['merge origin/main', 'Intègre à votre branche les nouveautés de main. En cas de conflit, voir « Conflit de fusion ».']]],
    ['Au quotidien', 'Mettre des modifications de côté un instant (sans commit)', 'git stash push -m "half done"\n# ...vous faites autre chose, puis :\ngit stash pop',
      [['stash push', 'Met de côté les modifications non enregistrées et remet les fichiers dans leur dernier état.'], ['stash pop', 'Les rétablit.']]],
    ['Au quotidien', 'Éviter d’envoyer des fichiers inutiles (.gitignore)', 'printf "__pycache__/\\n.venv/\\nnode_modules/\\n.env\\n*.log\\n.DS_Store\\n" > .gitignore\ngit add .gitignore\ngit commit -m "add gitignore"',
      [['.gitignore', 'Liste des fichiers et dossiers que Git ignore : environnements, dépendances, journaux, et le fichier .env avec les mots de passe.']], 'Un fichier déjà suivi par Git n’en sera pas retiré simplement parce que vous l’avez ajouté à .gitignore : il faut aussi git rm --cached <file>.'],
    ['Oups', 'Annuler les modifications d’un fichier (revenir à la version enregistrée)', 'git restore app.py',
      [['git restore', 'Remet le fichier dans l’état du dernier commit.']], 'Les modifications non enregistrées de ce fichier seront supprimées et ne reviendront pas.'],
    ['Oups', 'J’ai marqué un fichier avec add par erreur', 'git restore --staged secrets.txt',
      [['restore --staged', 'Retire le fichier de la liste à enregistrer. Le fichier lui-même ne change pas.']]],
    ['Oups', 'Corriger le message du dernier commit', 'git commit --amend -m "fix: correct message"',
      [['--amend', 'Remplace le dernier commit par un nouveau.']], 'Seulement si vous n’avez pas encore fait de push. Après un push, cela réécrit un historique que d’autres ont déjà téléchargé.'],
    ['Oups', 'J’ai oublié un fichier dans le dernier commit', 'git add forgotten.py\ngit commit --amend --no-edit',
      [['--no-edit', 'Ajoute le fichier au dernier commit sans changer le message.']], 'Seulement avant un push.'],
    ['Oups', 'Annuler le dernier commit mais garder les modifications', 'git reset --soft HEAD~1',
      [['reset --soft HEAD~1', 'Supprime le dernier commit ; ses modifications redeviennent « marquées pour l’enregistrement ».']], 'Seulement avant un push. Après un push, utilisez git revert.'],
    ['Oups', 'Annuler un commit déjà envoyé sur GitHub', 'git revert <commit-hash>\ngit push',
      [['git revert', 'Crée un nouveau commit qui inverse les modifications d’un ancien commit. L’historique n’est pas effacé – sûr aussi en équipe.'], ['<commit-hash>', 'L’identifiant se trouve avec git log --oneline.']]],
    ['Oups', 'J’ai commité sur la mauvaise branche (main)', 'git switch -c feature/fix\ngit switch main\ngit reset --hard origin/main',
      [['switch -c', 'Crée une nouvelle branche qui contient vos commits.'], ['reset --hard origin/main', 'Remet main dans l’état de GitHub.']], 'reset --hard supprime les modifications non enregistrées. Vérifiez d’abord (git status) que tout est bien sauvegardé dans la nouvelle branche.'],
    ['Oups', 'J’ai supprimé quelque chose et je veux revenir en arrière', 'git reflog\ngit switch -c rescue <hash-from-reflog>',
      [['git reflog', 'Journal de tous les endroits où HEAD est passé – y compris les commits « supprimés ». On peut presque tout récupérer dans Git.'], ['switch -c rescue', 'Crée une nouvelle branche à cet endroit, pour ne plus le perdre.']]],
    ['En équipe', 'Conflit de fusion', 'git status\n# ouvrez chaque fichier marqué "both modified",\n# cherchez <<<<<<< ======= >>>>>>> et gardez la bonne version\ngit add .\ngit commit',
      [['<<<<<<< / =======', 'En haut : votre version ; en bas : la version entrante. Supprimez les marqueurs et gardez ce qu’il faut (parfois les deux).'], ['git add + commit', 'Marque le conflit comme résolu et termine la fusion.'], ['git merge --abort', 'Si vous voulez abandonner et revenir à l’état d’avant la fusion.']]],
    ['En équipe', 'Pull Request – le flux habituel', 'git switch main && git pull\ngit switch -c feature/x\n# ...commits...\ngit push -u origin feature/x\n# Sur GitHub : Compare & pull request',
      [['Une branche par tâche', 'En équipe, on ne travaille jamais directement sur main.'], ['Pull Request', 'Demande de fusion de la branche. Quelqu’un fait une code review et, après approbation, on fusionne sur GitHub.']]],
    ['En équipe', 'Supprimer une branche dont j’ai fini', 'git switch main\ngit branch -d feature/login\ngit push origin --delete feature/login',
      [['branch -d', 'Supprime la branche locale (seulement si elle est déjà fusionnée – sinon Git refuse).'], ['push --delete', 'La supprime aussi sur GitHub.']]]
  ];
  var st = T.load(KEY, { i: 0 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function list() {
    var q = $('gt-q').value.trim().toLowerCase(), cat = '';
    $('gt-list').innerHTML = S.map(function (s, i) {
      if (q && (s[0] + s[1] + s[2]).toLowerCase().indexOf(q) < 0) return '';
      var h = s[0] !== cat ? '<li class="cat">' + s[0] + '</li>' : ''; cat = s[0];
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + esc(s[1]) + '</button></li>';
    }).join('') || '<li class="cat">Aucun résultat. Essayez un autre mot.</li>';
  }
  function show() {
    var s = S[st.i];
    $('gt-t').textContent = s[1];
    $('gt-cmd').textContent = s[2];
    $('gt-e').innerHTML = s[3].map(function (e) { return '<li><code dir="ltr">' + esc(e[0]) + '</code><span>' + esc(e[1]) + '</span></li>'; }).join('');
    $('gt-warn').textContent = s[4] ? '⚠️ ' + s[4] : ''; $('gt-warn').hidden = !s[4];
    T.wa($('gt-wa'), s[1] + ':\n\n' + s[2] + '\n\nhttps://hakelim.com/kelim/tichnut/git/');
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
    try { navigator.clipboard.writeText(txt); $('gt-copy').textContent = 'Copié ✓'; setTimeout(function () { $('gt-copy').textContent = 'Copier'; }, 1500); } catch (x) {}
    T.used('tichnut_git', 'copy');
  });
  $('gt-wa').addEventListener('click', function () { T.used('tichnut_git', 'wa'); });
  if (!S[st.i]) st.i = 0;
  list(); show();
})();
