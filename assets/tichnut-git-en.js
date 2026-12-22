// מה לעשות ב-Git: בוחרים מצב ("שכחתי קובץ", "קונפליקט"...) ומקבלים את הפקודות, הסבר לכל אחת, ואזהרה כשמשהו לא הפיך.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_git', $ = function (id) { return document.getElementById(id); };
  // [קבוצה, מצב, פקודות, [[פקודה, הסבר]], אזהרה]
  var S = [
    ['Beginners', 'Start a new project and save a first version', 'git init\ngit add .\ngit commit -m "first commit"',
      [['git init', 'Turns the folder into a Git repository (creates a hidden .git folder).'], ['git add .', 'Marks all files to be committed (staging).'], ['git commit -m', 'Saves a "snapshot" of the files with a message describing what you did.']]],
    ['Beginners', 'Connect the project to GitHub and upload it', 'git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main',
      [['remote add origin', 'Links the local repository to one on GitHub (create it on the website first, empty).'], ['branch -M main', 'Names the main branch main.'], ['push -u', 'Uploads and remembers the link, so next time git push is enough.']]],
    ['Beginners', 'Download an existing project from GitHub', 'git clone https://github.com/USER/REPO.git\ncd REPO',
      [['git clone', 'Downloads the whole project with all its history into a new folder.']]],
    ['Beginners', 'See what changed and the state of your files', 'git status\ngit diff\ngit log --oneline --graph -15',
      [['git status', 'Which files changed, what is staged, and which branch you\'re on.'], ['git diff', 'Exactly what changed in each line (not yet staged).'], ['log --oneline --graph', 'The last 15 commits, one line each, with a drawing of the branches.']]],
    ['Daily work', 'Work on a feature in a separate branch', 'git switch -c feature/login\n# ...work, then:\ngit add .\ngit commit -m "add login page"\ngit push -u origin feature/login',
      [['switch -c', 'Creates a new branch and moves to it. main stays clean.'], ['push -u origin', 'Uploads the branch. On GitHub, open a pull request from it.']]],
    ['Daily work', 'Pull the latest updates', 'git switch main\ngit pull',
      [['git pull', 'Downloads what others pushed and merges it into yours. Worth doing before you start working.']]],
    ['Daily work', 'Update my branch with what\'s new in main', 'git switch feature/login\ngit fetch origin\ngit merge origin/main',
      [['fetch', 'Downloads changes without touching your files.'], ['merge origin/main', 'Brings what\'s new in main into your branch. If there\'s a conflict, see "Merge conflict".']]],
    ['Daily work', 'Set changes aside for a moment (without a commit)', 'git stash push -m "half done"\n# ...do something else, then:\ngit stash pop',
      [['stash push', 'Hides uncommitted changes and returns the files to the last state.'], ['stash pop', 'Brings them back.']]],
    ['Daily work', 'Keep unwanted files out (.gitignore)', 'printf "__pycache__/\\n.venv/\\nnode_modules/\\n.env\\n*.log\\n.DS_Store\\n" > .gitignore\ngit add .gitignore\ngit commit -m "add gitignore"',
      [['.gitignore', 'A list of files and folders Git ignores: environments, dependencies, logs and the .env file with passwords.']], 'A file already committed to Git won\'t be removed just because you added it to .gitignore; you also need git rm --cached <file>.'],
    ['Oops', 'Discard changes in a file (back to the saved version)', 'git restore app.py',
      [['git restore', 'Returns the file to the state of the last commit.']], 'Uncommitted changes in this file will be deleted and won\'t come back.'],
    ['Oops', 'I added a file by mistake', 'git restore --staged secrets.txt',
      [['restore --staged', 'Removes the file from the staged list. The file itself doesn\'t change.']]],
    ['Oops', 'Fix the last commit message', 'git commit --amend -m "fix: correct message"',
      [['--amend', 'Replaces the last commit with a new one.']], 'Only if you haven\'t pushed. After a push this rewrites history others have already downloaded.'],
    ['Oops', 'I forgot a file in the last commit', 'git add forgotten.py\ngit commit --amend --no-edit',
      [['--no-edit', 'Adds the file to the last commit without changing the message.']], 'Only before push.'],
    ['Oops', 'Undo the last commit but keep the changes', 'git reset --soft HEAD~1',
      [['reset --soft HEAD~1', 'Removes the last commit, and its changes go back to being staged.']], 'Only before push. After a push, use git revert.'],
    ['Oops', 'Undo a commit already pushed to GitHub', 'git revert <commit-hash>\ngit push',
      [['git revert', 'Creates a new commit that reverses an old one. History isn\'t deleted, so it\'s safe for teamwork too.'], ['<commit-hash>', 'Get the ID from git log --oneline.']]],
    ['Oops', 'I committed to the wrong branch (main)', 'git switch -c feature/fix\ngit switch main\ngit reset --hard origin/main',
      [['switch -c', 'Creates a new branch containing your commits.'], ['reset --hard origin/main', 'Returns main to GitHub\'s state.']], 'reset --hard deletes uncommitted changes. First make sure (git status) that everything is saved in the new branch.'],
    ['Oops', 'I deleted something and want to go back', 'git reflog\ngit switch -c rescue <hash-from-reflog>',
      [['git reflog', 'A log of everywhere HEAD has been, including "deleted" commits. Almost anything in Git can be rescued from it.'], ['switch -c rescue', 'Creates a new branch at that point, so you don\'t lose it again.']]],
    ['Team', 'Merge conflict', 'git status\n# Open each file marked "both modified",\n# find <<<<<<< ======= >>>>>>> and keep the right one\ngit add .\ngit commit',
      [['<<<<<<< / =======', 'Top: your version; bottom: the incoming one. Delete the markers and keep what you need (sometimes both).'], ['git add + commit', 'Marks the conflict as resolved and completes the merge.'], ['git merge --abort', 'If you want to give up and go back to before the merge.']]],
    ['Team', 'Pull request – the usual flow', 'git switch main && git pull\ngit switch -c feature/x\n# ...commits...\ngit push -u origin feature/x\n# On GitHub: Compare & pull request',
      [['A branch for every task', 'Never work directly on main in a team.'], ['Pull Request', 'A request to merge the branch. Someone does a code review, and after approval you merge on GitHub.']]],
    ['Team', 'Delete a branch I\'m done with', 'git switch main\ngit branch -d feature/login\ngit push origin --delete feature/login',
      [['branch -d', 'Deletes the local branch (only if already merged; otherwise Git refuses).'], ['push --delete', 'Deletes it on GitHub too.']]]
  ];
  var st = T.load(KEY, { i: 0 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function list() {
    var q = $('gt-q').value.trim().toLowerCase(), cat = '';
    $('gt-list').innerHTML = S.map(function (s, i) {
      if (q && (s[0] + s[1] + s[2]).toLowerCase().indexOf(q) < 0) return '';
      var h = s[0] !== cat ? '<li class="cat">' + s[0] + '</li>' : ''; cat = s[0];
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + esc(s[1]) + '</button></li>';
    }).join('') || '<li class="cat">Not found. Try another word.</li>';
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
    try { navigator.clipboard.writeText(txt); $('gt-copy').textContent = 'Copied ✓'; setTimeout(function () { $('gt-copy').textContent = 'Copy'; }, 1500); } catch (x) {}
    T.used('tichnut_git', 'copy');
  });
  $('gt-wa').addEventListener('click', function () { T.used('tichnut_git', 'wa'); });
  if (!S[st.i]) st.i = 0;
  list(); show();
})();
