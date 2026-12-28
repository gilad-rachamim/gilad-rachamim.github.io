// מה לעשות ב-Git: בוחרים מצב ("שכחתי קובץ", "קונפליקט"...) ומקבלים את הפקודות, הסבר לכל אחת, ואזהרה כשמשהו לא הפיך.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_git', $ = function (id) { return document.getElementById(id); };
  // [קבוצה, מצב, פקודות, [[פקודה, הסבר]], אזהרה]
  var S = [
    ['Para começar', 'Iniciar um projeto novo e salvar uma primeira versão', 'git init\ngit add .\ngit commit -m "first commit"',
      [['git init', 'Transforme a pasta em um repositório Git (é criada uma pasta oculta .git).'], ['git add .', 'Marque todos os arquivos para salvar (staging).'], ['git commit -m', 'Salve uma «foto» dos arquivos com uma mensagem que descreve o que foi feito.']]],
    ['Para começar', 'Conectar o projeto ao GitHub e enviá-lo', 'git remote add origin https://github.com/USER/REPO.git\ngit branch -M main\ngit push -u origin main',
      [['remote add origin', 'Conecte o repositório local a um no GitHub (crie-o antes no site, vazio).'], ['branch -M main', 'Dê o nome main ao ramo principal.'], ['push -u', 'Envie o código e guarde a conexão: da próxima vez bastará git push.']]],
    ['Para começar', 'Baixar um projeto existente do GitHub', 'git clone https://github.com/USER/REPO.git\ncd REPO',
      [['git clone', 'Baixe o projeto inteiro com todo o seu histórico em uma pasta nova.']]],
    ['Para começar', 'Ver o que mudou e o estado dos arquivos', 'git status\ngit diff\ngit log --oneline --graph -15',
      [['git status', 'Quais arquivos mudaram, quais estão marcados para salvar e em qual ramo você está.'], ['git diff', 'O que mudou exatamente, linha por linha (no que ainda não foi marcado com add).'], ['log --oneline --graph', 'Os últimos 15 commits, um por linha, com um desenho dos branches.']]],
    ['No dia a dia', 'Trabalhar em uma funcionalidade em um branch separado', 'git switch -c feature/login\n# ...você trabalha e depois:\ngit add .\ngit commit -m "add login page"\ngit push -u origin feature/login',
      [['switch -c', 'Cria um branch novo e muda para ele. A main se mantém limpa.'], ['push -u origin', 'Envia o branch. No GitHub, depois abra um Pull Request a partir dele.']]],
    ['No dia a dia', 'Trazer as últimas novidades', 'git switch main\ngit pull',
      [['git pull', 'Baixa o que os outros enviaram e o mescla na sua cópia. Faça isso antes de começar a trabalhar.']]],
    ['No dia a dia', 'Atualizar meu branch com as novidades da main', 'git switch feature/login\ngit fetch origin\ngit merge origin/main',
      [['fetch', 'Baixa as mudanças sem tocar nos seus arquivos.'], ['merge origin/main', 'Incorpora ao seu branch as novidades da main. Se houver um conflito, veja «Conflito de mesclagem».']]],
    ['No dia a dia', 'Guardar mudanças temporariamente (sem commit)', 'git stash push -m "half done"\n# ...você faz outra coisa e depois:\ngit stash pop',
      [['stash push', 'Guarda as mudanças não salvas e deixa os arquivos no último estado.'], ['stash pop', 'Recupera as mudanças.']]],
    ['No dia a dia', 'Evitar enviar arquivos desnecessários (.gitignore)', 'printf "__pycache__/\\n.venv/\\nnode_modules/\\n.env\\n*.log\\n.DS_Store\\n" > .gitignore\ngit add .gitignore\ngit commit -m "add gitignore"',
      [['.gitignore', 'Lista de arquivos e pastas que o Git ignora: ambientes, dependências, registros e o arquivo .env com as senhas.']], 'Um arquivo que o Git já rastreia não sai da lista ao ser incluído no .gitignore: também é preciso git rm --cached <file>.'],
    ['Ops', 'Desfazer as mudanças de um arquivo (voltar à versão salva)', 'git restore app.py',
      [['git restore', 'Devolve o arquivo ao estado do último commit.']], 'As mudanças não salvas desse arquivo serão apagadas e não voltam.'],
    ['Ops', 'Marquei um arquivo com add por engano', 'git restore --staged secrets.txt',
      [['restore --staged', 'Tira o arquivo da lista para salvar. O arquivo em si não muda.']]],
    ['Ops', 'Corrigir a mensagem do último commit', 'git commit --amend -m "fix: correct message"',
      [['--amend', 'Substitui o último commit por um novo.']], 'Somente se você ainda não fez push. Depois de um push, isso reescreve um histórico que outros já baixaram.'],
    ['Ops', 'Esqueci um arquivo no último commit', 'git add forgotten.py\ngit commit --amend --no-edit',
      [['--no-edit', 'Adiciona o arquivo ao último commit sem mudar a mensagem.']], 'Somente antes de um push.'],
    ['Ops', 'Desfazer o último commit, mas manter as mudanças', 'git reset --soft HEAD~1',
      [['reset --soft HEAD~1', 'Remove o último commit; suas mudanças voltam a ficar «marcadas para salvar».']], 'Somente antes de um push. Depois de um push, use git revert.'],
    ['Ops', 'Desfazer um commit que já enviei ao GitHub', 'git revert <commit-hash>\ngit push',
      [['git revert', 'Cria um commit novo que inverte as mudanças de um anterior. O histórico não é apagado, então é seguro também em equipe.'], ['<commit-hash>', 'O identificador aparece com git log --oneline.']]],
    ['Ops', 'Fiz commit no branch errado (main)', 'git switch -c feature/fix\ngit switch main\ngit reset --hard origin/main',
      [['switch -c', 'Cria um branch novo que contém seus commits.'], ['reset --hard origin/main', 'Devolve a main ao estado do GitHub.']], 'reset --hard apaga as mudanças não salvas. Antes, verifique (git status) que tudo ficou seguro no branch novo.'],
    ['Ops', 'Apaguei algo e quero recuperar', 'git reflog\ngit switch -c rescue <hash-from-reflog>',
      [['git reflog', 'Registro de todos os lugares por onde o HEAD passou, incluindo os commits «apagados». No Git quase tudo pode ser recuperado.'], ['switch -c rescue', 'Cria um branch novo nesse ponto para não perder de novo.']]],
    ['Em equipe', 'Conflito de mesclagem', 'git status\n# abra cada arquivo marcado "both modified",\n# procure <<<<<<< ======= >>>>>>> e deixe a versão correta\ngit add .\ngit commit',
      [['<<<<<<< / =======', 'Em cima: sua versão; embaixo: a que chega. Apague as marcas e deixe o que corresponda (às vezes as duas).'], ['git add + commit', 'Marca o conflito como resolvido e conclui a mesclagem.'], ['git merge --abort', 'Se quiser desistir e voltar ao estado anterior à mesclagem.']]],
    ['Em equipe', 'Pull Request: o fluxo habitual', 'git switch main && git pull\ngit switch -c feature/x\n# ...commits...\ngit push -u origin feature/x\n# No GitHub: Compare & pull request',
      [['Um branch por tarefa', 'Em equipe nunca se trabalha diretamente na main.'], ['Pull Request', 'Pedido para mesclar o branch. Alguém faz code review e, após aprovar, a mesclagem é feita no GitHub.']]],
    ['Em equipe', 'Excluir um branch que já terminei', 'git switch main\ngit branch -d feature/login\ngit push origin --delete feature/login',
      [['branch -d', 'Exclui o branch local (somente se já estiver mesclado; se não, o Git se recusa).'], ['push --delete', 'Exclui também no GitHub.']]]
  ];
  var st = T.load(KEY, { i: 0 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function list() {
    var q = $('gt-q').value.trim().toLowerCase(), cat = '';
    $('gt-list').innerHTML = S.map(function (s, i) {
      if (q && (s[0] + s[1] + s[2]).toLowerCase().indexOf(q) < 0) return '';
      var h = s[0] !== cat ? '<li class="cat">' + s[0] + '</li>' : ''; cat = s[0];
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + esc(s[1]) + '</button></li>';
    }).join('') || '<li class="cat">Sem resultados. Tente outra palavra.</li>';
  }
  function show() {
    var s = S[st.i];
    $('gt-t').textContent = s[1];
    $('gt-cmd').textContent = s[2];
    $('gt-e').innerHTML = s[3].map(function (e) { return '<li><code dir="ltr">' + esc(e[0]) + '</code><span>' + esc(e[1]) + '</span></li>'; }).join('');
    $('gt-warn').textContent = s[4] ? '⚠️ ' + s[4] : ''; $('gt-warn').hidden = !s[4];
    T.wa($('gt-wa'), s[1] + ':\n\n' + s[2] + '\n\nhttps://hakelim.com/kelim/tichnut/git/pt/');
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
