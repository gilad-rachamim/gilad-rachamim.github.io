// מחולל פקודות ל-GPU: בוחרים מה רוצים לעשות (nvidia-smi, Docker, PyTorch, nvcc), ממלאים פרטים,
// ומקבלים פקודה מדויקת ל-Linux או ל-Windows עם הסבר בעברית לכל חלק בה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_pkudot', $ = function (id) { return document.getElementById(id); };
  var F = {
    gpu: ['Numéro de la carte', 'number', '0'], n: ['Intervalle en secondes', 'number', '2'], script: ['Nom du fichier', 'text', 'train.py'],
    file: ['Fichier de sortie', 'text', 'gpu_log.csv'], w: ['Puissance maximale (watts)', 'number', '250'], pid: ['Numéro du processus (PID)', 'number', '12345'],
    cu: ['Version de CUDA', 'select', '124', [['118', 'CUDA 11.8'], ['121', 'CUDA 12.1'], ['124', 'CUDA 12.4'], ['126', 'CUDA 12.6'], ['128', 'CUDA 12.8 (RTX 50)']]],
    cc: ['Génération de la carte', 'select', '89', [['75', '7.5 – RTX 20, T4'], ['80', '8.0 – A100'], ['86', '8.6 – RTX 30'], ['89', '8.9 – RTX 40, L4'], ['90', '9.0 – H100'], ['120', '12.0 – RTX 50']]],
    src: ['Fichier CUDA', 'text', 'kernel.cu'], out: ['Nom du programme', 'text', 'kernel'], model: ['Modèle', 'text', 'Qwen/Qwen2.5-7B-Instruct'],
    port: ['Port', 'number', '8000']
  };
  // c=קבוצה, t=כותרת, f=שדות, x(p,win)=הפקודה, e=[[חלק, הסבר]], warn=אזהרה, lin=רק Linux
  var R = [
    { c: 'nvidia-smi', t: 'État actuel de la carte', f: [], x: function () { return 'nvidia-smi'; },
      e: [['nvidia-smi', 'Affiche toutes les cartes : nom, température, puissance, mémoire utilisée, taux d’utilisation et ce qui tourne dessus. Fourni avec le pilote NVIDIA.']] },
    { c: 'nvidia-smi', t: 'Suivi en direct, mis à jour en continu', f: ['n'], x: function (p, win) { return win ? 'nvidia-smi -l ' + p.n : 'watch -n ' + p.n + ' nvidia-smi'; },
      e: [['watch -n N', 'Sous Linux : relance la commande toutes les N secondes et efface l’écran. On quitte avec Ctrl+C.'], ['-l N', 'Sous Windows : nvidia-smi se répète tout seul toutes les N secondes (boucle).']] },
    { c: 'nvidia-smi', t: 'Qui occupe la mémoire de la carte', f: [], x: function () { return 'nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv'; },
      e: [['--query-compute-apps', 'Liste des processus qui utilisent la carte en ce moment.'], ['pid,process_name,used_memory', 'Quelles colonnes afficher : numéro de processus, nom et mémoire utilisée.'], ['--format=csv', 'Sortie sous forme de tableau simple, facile à copier dans Excel.']] },
    { c: 'nvidia-smi', t: 'Enregistrer un journal d’utilisation et de température', f: ['n', 'file'],
      x: function (p) { return 'nvidia-smi --query-gpu=timestamp,name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw --format=csv -l ' + p.n + ' > ' + p.file; },
      e: [['--query-gpu=...', 'Quelles données enregistrer : heure, nom, taux d’utilisation, mémoire, température et puissance.'], ['-l N', 'Une nouvelle ligne toutes les N secondes.'], ['> file', 'Enregistre dans un fichier au lieu d’afficher à l’écran. On arrête avec Ctrl+C et on ouvre le fichier dans Excel.']] },
    { c: 'nvidia-smi', t: 'Quel pilote, quel CUDA et quelle génération de carte j’ai', f: [],
      x: function () { return 'nvidia-smi --query-gpu=name,driver_version,compute_cap,memory.total --format=csv\nnvcc --version'; },
      e: [['driver_version', 'Version du pilote. L’en-tête de nvidia-smi affiche aussi « CUDA Version » : c’est la version maximale prise en charge par le pilote.'], ['compute_cap', 'Génération de la carte (Compute Capability), par exemple 8.9. Sur les anciens pilotes, ce champ n’existe pas.'], ['nvcc --version', 'Version du CUDA Toolkit installée pour la compilation. Elle peut différer de celle du pilote, et c’est normal.']] },
    { c: 'nvidia-smi', t: 'Limiter la puissance (moins de chaleur et de bruit)', f: ['gpu', 'w'], lin: false,
      x: function (p, win) { return (win ? '' : 'sudo ') + 'nvidia-smi -i ' + p.gpu + ' -pl ' + p.w; },
      e: [['sudo', 'Sous Linux, il faut les droits d’administrateur. Sous Windows : ouvrir le terminal « en tant qu’administrateur ».'], ['-i N', 'Sur quelle carte (0 est la première).'], ['-pl W', 'Power Limit en watts. Doit être dans la plage autorisée par la carte : nvidia-smi -q -d POWER indique la plage.']],
      warn: 'Modifie un réglage de la carte jusqu’au redémarrage. De nombreuses cartes GeForce ne permettent pas de le modifier.' },
    { c: 'nvidia-smi', t: 'Fermer un processus bloqué sur la carte', f: ['pid'],
      x: function (p, win) { return win ? 'taskkill /F /PID ' + p.pid : 'kill -9 ' + p.pid; },
      e: [['PID', 'Le numéro se prend dans le tableau de nvidia-smi ou dans « Qui occupe la mémoire de la carte ».'], ['kill -9 / taskkill /F', 'Ferme le processus immédiatement, sans sauvegarder. La mémoire de la carte est libérée.']],
      warn: 'Le travail non enregistré dans ce processus sera perdu. Vérifiez deux fois que c’est le bon numéro.' },
    { c: 'PyTorch', t: 'PyTorch voit-il la carte', f: [],
      x: function (p, win) { return 'python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'no GPU\')"'; },
      e: [['torch.version.cuda', 'Avec quelle version de CUDA PyTorch a été construit. None signifie qu’une version pour processeur seul a été installée.'], ['torch.cuda.is_available()', 'True si tout fonctionne. False : le pilote ou l’installation.'], ['get_device_name(0)', 'Nom de la première carte.']] },
    { c: 'PyTorch', t: 'Installer PyTorch avec prise en charge de la carte', f: ['cu'],
      x: function (p) { return 'python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu' + p.cu; },
      e: [['python -m pip', 'S’assure que l’installation va dans le Python qui exécute le code, et pas dans un autre.'], ['--index-url .../cuXXX', 'Télécharge la version construite avec CUDA. Sans cela, sous Windows, on obtient la version pour processeur seul.'], ['cuXXX', 'Doit être égale ou inférieure à « CUDA Version » dans l’en-tête de nvidia-smi. Toutes les versions de CUDA n’existent pas pour toutes les versions de PyTorch : vérifiez sur pytorch.org.']] },
    { c: 'PyTorch', t: 'Exécuter sur une carte précise uniquement', f: ['gpu', 'script'],
      x: function (p, win) { return win ? '$env:CUDA_VISIBLE_DEVICES="' + p.gpu + '"; python ' + p.script : 'CUDA_VISIBLE_DEVICES=' + p.gpu + ' python ' + p.script; },
      e: [['CUDA_VISIBLE_DEVICES', 'Variable d’environnement qui masque les autres cartes. Le programme ne verra que ce qui est indiqué, et ce sera pour lui cuda:0.'], ['$env:...', 'Dans PowerShell sous Windows, on définit ainsi une variable d’environnement.']] },
    { c: 'Docker', t: 'Vérifier que Docker voit la carte', f: [],
      x: function () { return 'docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi'; },
      e: [['--rm', 'Supprimer le conteneur quand il se termine.'], ['--gpus all', 'Donner toutes les cartes au conteneur. Nécessite NVIDIA Container Toolkit (sous Linux) ou Docker Desktop avec WSL2 (sous Windows).'], ['nvidia/cuda:...-base', 'Petite image officielle de NVIDIA. Si vous voyez le tableau de nvidia-smi, tout est connecté.']] },
    { c: 'Docker', t: 'Exécuter du code PyTorch dans un conteneur', f: ['gpu', 'script'],
      x: function (p, win) {
        var g = p.gpu === 'all' ? '--gpus all' : '--gpus \'"device=' + p.gpu + '"\'';
        return 'docker run --rm -it ' + g + ' --shm-size=8g -v "' + (win ? '${PWD}' : '$(pwd)') + '":/work -w /work pytorch/pytorch:2.4.1-cuda12.4-cudnn9-runtime python ' + p.script;
      },
      e: [['--gpus \'"device=N"\'', 'Une seule carte précise (les guillemets doubles à l’intérieur des guillemets simples sont importants). Écrivez all à la place du numéro de carte pour les donner toutes.'], ['--shm-size=8g', 'Mémoire partagée plus grande. Sans elle, un DataLoader avec num_workers plante.'], ['-v ...:/work', 'Monte le dossier actuel dans le conteneur, pour que les fichiers et les résultats restent chez vous.'], ['-w /work', 'Démarrer depuis ce dossier.']] },
    { c: 'Docker', t: 'Serveur de modèle de langage (vLLM) avec API', f: ['model', 'port'],
      x: function (p) { return 'docker run --rm --gpus all --ipc=host -p ' + p.port + ':8000 -v ~/.cache/huggingface:/root/.cache/huggingface vllm/vllm-openai:latest --model ' + p.model; },
      e: [['--ipc=host', 'Mémoire partagée de la machine : vLLM en a besoin.'], ['-p PORT:8000', 'Ouvre le serveur à l’adresse http://localhost:PORT. L’API est identique à celle d’OpenAI.'], ['-v ~/.cache/huggingface', 'Conserve le modèle téléchargé, pour qu’il ne soit pas retéléchargé à chaque lancement.'], ['--model', 'Nom du modèle sur Hugging Face. Vérifiez dans le calculateur de VRAM qu’il tient dans la carte.']] },
    { c: 'nvcc', t: 'Compiler un fichier CUDA', f: ['src', 'out', 'cc'],
      x: function (p, win) { return 'nvcc -O3 -arch=sm_' + p.cc + ' ' + p.src + ' -o ' + p.out + (win ? '.exe' : '') + '\n' + (win ? '.\\' : './') + p.out + (win ? '.exe' : ''); },
      e: [['nvcc', 'Le compilateur de NVIDIA. Fourni avec le CUDA Toolkit.'], ['-O3', 'Optimisation maximale.'], ['-arch=sm_XX', 'Compiler pour la génération de votre carte. Mauvaise génération = « no kernel image is available ».'], ['-o', 'Nom du fichier qui sera créé. La deuxième ligne l’exécute.']] },
    { c: 'nvcc', t: 'Mesurer un kernel (Nsight Compute)', f: ['out'],
      x: function (p, win) { return 'ncu --set full -o report ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['ncu', 'Nsight Compute : mesure chaque kernel (occupancy, bande passante, où se trouve le goulot d’étranglement).'], ['--set full', 'Toutes les métriques (plus lent, plus détaillé).'], ['-o report', 'Enregistre report.ncu-rep, qui s’ouvre dans l’application graphique de Nsight Compute.']] },
    { c: 'nvcc', t: 'Chronologie de tout le programme (Nsight Systems)', f: ['script'],
      x: function (p) { return 'nsys profile -o timeline --trace=cuda,nvtx python ' + p.script; },
      e: [['nsys profile', 'Nsight Systems : on voit sur une chronologie quand le CPU travaille, quand le GPU travaille et quand on attend les copies.'], ['--trace=cuda,nvtx', 'Quoi suivre : les appels CUDA et vos marqueurs dans le code.'], ['-o timeline', 'Enregistre timeline.nsys-rep, à ouvrir dans l’application graphique.']] },
    { c: 'nvcc', t: 'Trouver un accès mémoire illégal', f: ['out'],
      x: function (p, win) { return 'compute-sanitizer ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['compute-sanitizer', 'Exécute le programme et vérifie chaque accès à la mémoire de la carte. Montre dans quel kernel et dans quel thread il y a eu un accès hors limites. Lent, mais fait gagner des heures.']] }
  ];
  var st = T.load(KEY, { i: 0, win: false, p: {} });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(k) { return st.p[k] != null && st.p[k] !== '' ? st.p[k] : F[k][2]; }

  function list() {
    var q = $('pk-q').value.trim().toLowerCase(), cat = '';
    $('pk-list').innerHTML = R.map(function (r, i) {
      if (q && (r.t + ' ' + r.c + ' ' + r.x(defaults(r), st.win)).toLowerCase().indexOf(q) < 0) return '';
      var h = r.c !== cat ? '<li class="cat">' + r.c + '</li>' : ''; cat = r.c;
      return h + '<li><button type="button" data-i="' + i + '"' + (i === st.i ? ' aria-current="true"' : '') + '>' + r.t + '</button></li>';
    }).join('') || '<li class="cat">Aucun résultat. Essayez un autre mot.</li>';
  }
  function defaults(r) { var p = {}; r.f.forEach(function (k) { p[k] = val(k); }); return p; }
  function fields() {
    var r = R[st.i];
    $('pk-f').innerHTML = r.f.map(function (k) {
      var d = F[k], v = esc(val(k));
      if (d[1] === 'select') return '<div class="field"><label for="pk-' + k + '">' + d[0] + '</label><select id="pk-' + k + '" data-k="' + k + '">' +
        d[3].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val(k) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
      return '<div class="field"><label for="pk-' + k + '">' + d[0] + '</label><input id="pk-' + k + '" data-k="' + k + '" type="text" inputmode="' + (d[1] === 'number' ? 'numeric' : 'text') + '" dir="ltr" value="' + v + '"></div>';
    }).join('');
  }
  function render() {
    var r = R[st.i], cmd = r.x(defaults(r), st.win);
    $('pk-t').textContent = r.t;
    $('pk-cmd').textContent = cmd;
    $('pk-e').innerHTML = r.e.map(function (e) { return '<li><code dir="ltr">' + esc(e[0]) + '</code><span>' + esc(e[1]) + '</span></li>'; }).join('');
    $('pk-warn').textContent = r.warn ? '⚠️ ' + r.warn : ''; $('pk-warn').hidden = !r.warn;
    T.wa($('pk-wa'), r.t + ':\n\n' + cmd + '\n\nExplication de chaque partie : https://hakelim.com/kelim/tichnut/pkudot/fr/');
    T.save(KEY, st);
  }
  function pick(i) { st.i = i; fields(); list(); render(); }

  $('pk-list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    pick(+b.getAttribute('data-i')); T.used('tichnut_pkudot', 'pick');
    if (window.innerWidth < 760) $('pk-t').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('pk-f').addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'); if (k) { st.p[k] = e.target.value.trim(); render(); } });
  $('pk-os').addEventListener('change', function () { st.win = $('pk-win').checked; list(); render(); });
  $('pk-q').addEventListener('input', list);
  $('pk-copy').addEventListener('click', function () {
    try { navigator.clipboard.writeText($('pk-cmd').textContent); $('pk-copy').textContent = 'Copié ✓'; setTimeout(function () { $('pk-copy').textContent = 'Copier'; }, 1500); } catch (e) {}
    T.used('tichnut_pkudot', 'copy');
  });
  $('pk-wa').addEventListener('click', function () { T.used('tichnut_pkudot', 'wa'); });
  $('pk-win').checked = !!st.win; $('pk-lin').checked = !st.win;
  if (!R[st.i]) st.i = 0;
  pick(st.i);
})();
