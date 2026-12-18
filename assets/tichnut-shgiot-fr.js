// מסביר שגיאות Python, PyTorch ו-CUDA בעברית: מזהה את השגיאה לפי תבניות, מוצא באיזה קובץ ושורה, ומסביר מה לבדוק.
// הכול רץ בדפדפן מתוך מילון קבוע – שום דבר לא נשלח לשרת ולא ל-AI.
(function () {
  var T = window.TICHNUT, $ = function (id) { return document.getElementById(id); };
  // [תבנית, כותרת, מה קרה, מה לבדוק (מופרד ב-|), דוגמת תיקון, קישור לכלי]
  var D = [
    // ---- CUDA / PyTorch ----
    [/CUDA out of memory|OutOfMemoryError|cudaErrorMemoryAllocation|CUBLAS_STATUS_ALLOC_FAILED/i, 'Mémoire de la carte graphique saturée (VRAM)',
      'Le programme a demandé à la carte plus de mémoire qu’elle n’en a de libre. Cela arrive quand le modèle, le batch ou le contexte sont trop grands, ou quand un autre processus occupe déjà la mémoire.',
      'Réduire la batch size (par exemple de moitié)|Charger le modèle avec une précision plus faible : FP16, 8-bit ou 4-bit|Lancer nvidia-smi et vérifier si un autre processus occupe la mémoire|En inférence (pas en entraînement), entourer avec torch.no_grad()|Raccourcir la longueur du contexte (max_length)',
      'with torch.no_grad():\n    out = model(x)\ntorch.cuda.empty_cache()', ['/kelim/tichnut/vram/', 'Calculateur de VRAM : combien de mémoire il faut']],
    [/device-side assert triggered/i, 'Échec d’une assertion à l’intérieur de la carte (device-side assert)',
      'Quelque chose a échoué dans le code qui s’exécute sur le GPU. Presque toujours, c’est un index hors limites, par exemple une étiquette (label) supérieure au nombre de classes, ou un token absent du dictionnaire.',
      'Vérifier que tous les labels sont compris entre 0 et le nombre de classes moins 1|Relancer avec CUDA_LAUNCH_BLOCKING=1 pour voir la vraie ligne|Exécuter une fois sur CPU : l’erreur y est plus claire|Après cette erreur, il faut relancer le programme (ou le kernel du notebook)',
      'import os\nos.environ["CUDA_LAUNCH_BLOCKING"] = "1"  # avant import torch\nprint(labels.min(), labels.max(), num_classes)'],
    [/Expected all tensors to be on the same device|found at least two devices/i, 'Tenseurs sur des appareils différents (CPU et GPU)',
      'Vous avez essayé de calculer entre un tenseur situé sur la carte graphique (cuda) et un tenseur situé sur le processeur (cpu). Ils doivent se trouver au même endroit.',
      'Déplacer le modèle et l’entrée vers le même device|Chercher un tenseur créé dans le code sans device=|Vérifier avec print(x.device, next(model.parameters()).device)',
      'device = "cuda" if torch.cuda.is_available() else "cpu"\nmodel = model.to(device)\nx = x.to(device)'],
    [/shapes cannot be multiplied|size mismatch|mat1 and mat2/i, 'Les dimensions des tenseurs ne correspondent pas',
      'Dans une multiplication de matrices, le nombre de colonnes de la première doit être égal au nombre de lignes de la seconde. En général, la couche attend une taille d’entrée différente de celle qui lui arrive.',
      'Afficher x.shape avant la couche qui échoue|Vérifier in_features de la couche Linear|Après un Conv, on oublie parfois le flatten|Si cela arrive au chargement des poids : le modèle n’est pas construit exactement comme celui qui les a sauvegardés',
      'print(x.shape)          # par exemple [32, 512]\nself.fc = nn.Linear(512, 10)  # in_features = 512'],
    [/Torch not compiled with CUDA enabled|no CUDA GPUs are available|Found no NVIDIA driver|CUDA driver version is insufficient|cuda\.is_available\(\)\s*(==|returns?|is)\s*False/i, 'PyTorch ne voit pas la carte graphique',
      'Soit une version de PyTorch sans prise en charge de CUDA (version CPU) a été installée, soit le pilote NVIDIA est ancien ou absent.',
      'Lancer nvidia-smi : si cela ne fonctionne pas, le problème vient du pilote|Réinstaller PyTorch avec la commande correspondant à votre version de CUDA, depuis pytorch.org|Vérifier python -c "import torch; print(torch.version.cuda)" – None signifie version CPU|Mettre à jour le pilote NVIDIA',
      'pip uninstall torch\npip install torch --index-url https://download.pytorch.org/whl/cu124'],
    [/no kernel image is available|sm_\d+ is not compatible|unsupported gpu architecture/i, 'Le code n’a pas été compilé pour la génération de votre carte',
      'La bibliothèque a été compilée pour une autre Compute Capability. Cela arrive avec une carte très récente (par exemple RTX 50) et une ancienne version de PyTorch, ou avec une carte très ancienne qui n’est plus prise en charge.',
      'Mettre PyTorch à jour vers une version récente qui prend en charge la carte|Vérifier la Compute Capability de la carte|À la compilation avec nvcc, ajouter le -arch=sm_XX adapté',
      'nvcc -arch=sm_89 kernel.cu -o kernel   # 8.9 = RTX 40', ['/kelim/tichnut/gpu/', 'Comparatif de cartes : la CC de chaque carte']],
    [/illegal memory access|misaligned address|unspecified launch failure/i, 'Accès mémoire illégal sur la carte',
      'Le code qui s’exécute sur le GPU a essayé de lire ou d’écrire en dehors de la mémoire qui lui a été allouée. Dans un kernel que vous avez écrit, c’est en général un index qui n’a pas été vérifié par rapport à la taille.',
      'Dans le kernel : if (i < n) avant chaque accès au tableau|Lancer compute-sanitizer ./program pour trouver la ligne|Lancer avec CUDA_LAUNCH_BLOCKING=1',
      '__global__ void add(float* a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) a[i] += 1.0f;\n}'],
    [/too many resources requested for launch/i, 'Le kernel demande trop de ressources',
      'La taille du bloc multipliée par le nombre de registres par thread dépasse ce que le SM peut fournir.',
      'Réduire le nombre de threads par bloc (par exemple 256 au lieu de 1024)|Limiter les registres avec __launch_bounds__ ou -maxrregcount',
      '__global__ void __launch_bounds__(256) myKernel(...)', ['/kelim/tichnut/occupancy/', 'Calculateur d’occupancy : combien de ressources sont disponibles']],
    [/invalid device ordinal/i, 'Numéro de carte inexistant',
      'Vous avez demandé une carte (par exemple cuda:1) qui n’existe pas sur la machine, ou CUDA_VISIBLE_DEVICES la masque.',
      'Lancer nvidia-smi pour voir combien de cartes il y a|Vérifier CUDA_VISIBLE_DEVICES|Utiliser cuda:0 s’il n’y a qu’une seule carte', 'print(torch.cuda.device_count())'],
    [/CUDNN_STATUS|cuDNN error/i, 'Erreur dans la bibliothèque cuDNN',
      'cuDNN est la bibliothèque de NVIDIA pour les réseaux de neurones. Le plus souvent, il s’agit en réalité d’un problème de mémoire ou d’une incompatibilité de versions.',
      'Essayer d’abord un batch plus petit|Vérifier que les versions de PyTorch et de CUDA sont compatibles|Essayer torch.backends.cudnn.benchmark = False', 'torch.backends.cudnn.benchmark = False'],
    [/NCCL (error|WARN)|ProcessGroupNCCL/i, 'Erreur de communication entre cartes (NCCL)',
      'NCCL relie plusieurs cartes lors d’un entraînement distribué. L’erreur signifie que les cartes n’ont pas réussi à communiquer entre elles, ou que l’une d’elles a planté.',
      'Vérifier que tous les processus s’exécutent avec le même world_size|Lancer avec NCCL_DEBUG=INFO pour plus de détails|Vérifier si l’un des processus a planté plus tôt avec une autre erreur (par exemple la mémoire)', 'NCCL_DEBUG=INFO torchrun --nproc_per_node=2 train.py'],
    [/expected scalar type (\w+) but found (\w+)|Input type \(.*\) and weight type \(.*\) should be the same/i, 'Types de nombres incompatibles (dtype)',
      'Une partie du calcul est en float32 et une autre en float16 (ou double). PyTorch ne les mélange pas automatiquement.',
      'Convertir l’entrée vers le même dtype que le modèle|Attention : numpy crée du float64, il faut .float()|En entraînement FP16, utiliser torch.autocast',
      'x = x.to(model.dtype)\n# ou\nx = torch.from_numpy(arr).float()'],
    [/does not require grad and does not have a grad_fn/i, 'Aucun gradient à calculer',
      'Vous avez appelé backward() sur un résultat qui n’est relié à aucun paramètre entraînable, par exemple parce que tout s’exécute dans no_grad, ou que les paramètres sont gelés.',
      'Vérifier qu’il n’y a pas de torch.no_grad() autour de l’étape d’entraînement|Vérifier requires_grad des paramètres|Ne pas convertir en numpy au milieu du calcul', 'model.train()\nfor p in model.parameters():\n    p.requires_grad = True'],
    [/backward through the graph a second time/i, 'backward deux fois sur le même calcul',
      'Après backward(), PyTorch supprime le graphe pour économiser de la mémoire. Vous avez essayé de le réutiliser.',
      'Recalculer la loss à chaque étape|Si vous en avez vraiment besoin deux fois : retain_graph=True|Vérifier qu’aucune variable ne conserve un résultat d’une étape précédente (il faut .detach())', 'hidden = hidden.detach()'],
    // ---- Python ----
    [/IndentationError|TabError|unexpected indent|unindent does not match/i, 'Problème d’indentation (espaces en début de ligne)',
      'En Python, les espaces en début de ligne font partie du code. Une ligne est décalée d’un espace, ou des tabulations et des espaces ont été mélangés.',
      'Vérifier la ligne de l’erreur et celle qui la précède|Utiliser uniquement des espaces : 4 par niveau|Dans l’éditeur : « Convertir les tabulations en espaces »', 'def hello():\n    print("Bonjour")   # 4 espaces'],
    [/unterminated string|EOL while scanning string|EOF while scanning/i, 'Chaîne de caractères non fermée',
      'Vous avez ouvert des guillemets sans les fermer sur la même ligne.', 'Chercher un " ou un \' sans son pendant|Pour un texte sur plusieurs lignes, utiliser """ """', 'text = """première ligne\ndeuxième ligne"""'],
    [/expected ':'/i, 'Deux-points (:) manquants',
      'Après if, for, while, def, class et else, les deux-points sont obligatoires.', 'Vérifier la fin de la ligne indiquée dans l’erreur', 'if x > 5:\n    print(x)'],
    [/unexpected EOF|was never closed|'\(' was never closed/i, 'Parenthèses non fermées',
      'Vous avez ouvert ( ou [ ou { sans le fermer. Python ne le détecte qu’à la fin, donc la ligne indiquée dans l’erreur se trouve parfois après l’endroit réel.', 'Compter les parenthèses dans la ligne de l’erreur et dans les lignes qui la précèdent', 'print(sum([1, 2, 3]))'],
    [/SyntaxError/i, 'Erreur de syntaxe',
      'Python n’arrive pas à lire la ligne. En général, il manque un signe, il y en a un en trop, ou un mot est mal placé.',
      'Regarder la flèche ^ qui marque l’endroit|Vérifier la ligne précédente|Vérifier = contre == dans les conditions|Guillemets « intelligents » copiés depuis Word', ''],
    [/ModuleNotFoundError|No module named/i, 'Bibliothèque non installée',
      'L’import cherche une bibliothèque qui n’existe pas dans l’environnement Python qui exécute le code.',
      'Installer : pip install <nom>|Vérifier que pip et python viennent du même environnement (python -m pip install)|Parfois le nom du paquet est différent : cv2 → opencv-python, sklearn → scikit-learn, PIL → pillow',
      'python -m pip install opencv-python'],
    [/ImportError: cannot import name/i, 'Ce nom n’existe pas dans la bibliothèque',
      'La bibliothèque est installée, mais le nom demandé n’y existe pas : le plus souvent parce que la version est trop ancienne ou trop récente, ou parce que votre fichier porte le même nom que la bibliothèque.',
      'Vérifier la version : pip show <nom>|S’assurer qu’il n’y a pas dans le dossier un fichier nommé torch.py / numpy.py|Consulter la documentation de la version installée', 'pip show transformers'],
    [/'NoneType' object (has no attribute|is not subscriptable)/i, 'Variable vide (None)',
      'Vous attendiez qu’une variable contienne quelque chose, mais elle vaut None. En général, c’est une fonction qui ne renvoie rien (return oublié), ou une recherche qui n’a rien trouvé.',
      'Vérifier qu’il y a un return dans la fonction|list.sort() et append renvoient None : ne pas affecter leur résultat|Afficher la variable avant la ligne qui échoue', 'nums.sort()      # correct\n# nums = nums.sort()  # faux : nums devient None'],
    [/AttributeError/i, 'Cet objet n’a pas cet attribut',
      'Vous avez essayé d’utiliser un .quelquechose qui n’existe pas sur l’objet : faute de frappe, ou la variable n’est pas du type que vous pensiez.',
      'Vérifier l’orthographe (majuscules et minuscules)|print(type(x)) pour voir ce que c’est vraiment|dir(x) affiche tous les attributs', 'print(type(x))\nprint(dir(x))'],
    [/NameError/i, 'Nom non défini',
      'Vous avez utilisé une variable ou une fonction qui n’est pas encore définie : faute de frappe, ou définition placée après l’utilisation.',
      'Vérifier l’orthographe|S’assurer que la définition est plus haut|Dans un notebook : exécuter d’abord la cellule qui définit|Ne pas oublier l’import', ''],
    [/takes \d+ positional arguments? but \d+ (were|was) given|missing \d+ required positional argument/i, 'Mauvais nombre de paramètres',
      'Vous avez appelé une fonction avec plus ou moins de valeurs que prévu. Dans une méthode de classe, on a souvent oublié self.',
      'Comparer la définition (def) et l’appel|Dans une classe : le premier paramètre est self', 'class A:\n    def run(self, x):   # self!\n        return x'],
    [/can only concatenate str|unsupported operand type|must be str, not/i, 'Opération entre des types incompatibles',
      'Par exemple, additionner du texte et un nombre. Python ne convertit pas automatiquement.', 'Convertir avec str() ou int()|Utiliser une f-string', 'print(f"Il y a {n} outils")'],
    [/is not callable/i, 'Appel de quelque chose qui n’est pas une fonction',
      'Vous avez mis () après une variable qui n’est pas une fonction, le plus souvent parce que vous avez écrasé le nom d’une fonction (par exemple list = [...] puis list()).',
      'Chercher une variable portant le nom d’une fonction intégrée : list, str, dict, sum, max|Vérifier que vous n’avez pas écrit x(1) au lieu de x[1]', ''],
    [/is not subscriptable/i, 'Crochets utilisés sur autre chose qu’une liste',
      'Vous avez écrit x[0] sur un nombre, une fonction ou un objet qui ne le gère pas.', 'print(type(x))|Vouliez-vous écrire x(0) ?', ''],
    [/KeyError/i, 'Clé absente du dictionnaire',
      'Vous avez demandé au dictionnaire (dict) une clé qui n’y figure pas. Attention aux majuscules/minuscules et aux espaces.',
      'Afficher d.keys()|Utiliser d.get("key"), qui renvoie None au lieu de planter|Avec pandas : vérifier df.columns', 'value = d.get("name", "valeur par défaut")'],
    [/IndexError|index out of range|out of bounds/i, 'Index hors limites',
      'Vous avez demandé un élément à un endroit qui n’existe pas, par exemple [5] dans une liste de 5 éléments (le comptage commence à 0).',
      'Le dernier élément est len(x)-1 ou x[-1]|Vérifier que la liste n’est pas vide|Dans une boucle : range(len(x))', 'if items:\n    last = items[-1]'],
    [/invalid literal for int\(\)|could not convert string to float/i, 'Texte impossible à convertir en nombre',
      'Vous avez essayé de convertir en nombre un texte comme "12a", "" ou "3.5" (pour int).', 'Afficher le texte avec repr() : il y a parfois un espace ou un retour à la ligne|Utiliser .strip()|Pour un nombre décimal : float()', 'n = int(text.strip())'],
    [/too many values to unpack|not enough values to unpack/i, 'Le nombre de variables ne correspond pas au nombre de valeurs',
      'Dans un dépaquetage comme a, b = x, le nombre de variables à gauche doit être égal au nombre d’éléments.', 'Afficher x|Dans une boucle sur un dict, il faut .items()', 'for key, value in d.items():\n    print(key, value)'],
    [/ZeroDivisionError/i, 'Division par zéro', 'Le dénominateur vaut 0.', 'Vérifier avant la division|Chercher une liste vide quand vous calculez une moyenne', 'avg = total / len(x) if x else 0'],
    [/FileNotFoundError|No such file or directory/i, 'Fichier introuvable',
      'Le chemin ne mène à aucun fichier. Le plus souvent, le programme s’exécute depuis un autre dossier que celui que vous pensiez.', 'print(os.getcwd()) : d’où cela s’exécute|Utiliser un chemin complet|Sous Windows : r"C:\\..." ou /', 'from pathlib import Path\np = Path(__file__).parent / "data.csv"'],
    [/PermissionError|Access is denied/i, 'Pas d’autorisation sur le fichier', 'Le fichier est ouvert dans un autre logiciel (par exemple Excel), ou vous n’avez pas l’autorisation d’écrire dans le dossier.', 'Fermer le fichier dans les autres logiciels|Enregistrer dans un autre dossier', ''],
    [/UnicodeDecodeError|UnicodeEncodeError|codec can't (de|en)code/i, 'Problème d’encodage (hébreu !)',
      'Le fichier ou le texte est dans un encodage différent de celui que Python a deviné. Cela arrive souvent avec l’hébreu sous Windows.', 'Ouvrir les fichiers avec encoding="utf-8"|Pour un ancien fichier Excel, essayer "cp1255"|Dans la console Windows : set PYTHONIOENCODING=utf-8', 'open("data.txt", encoding="utf-8")'],
    [/JSONDecodeError/i, 'JSON invalide', 'Le texte que vous avez essayé de lire comme du JSON est corrompu, ou même vide (par exemple un serveur qui a renvoyé une erreur).', 'Afficher le texte avant json.loads|Le coller dans le formateur JSON', 'print(resp.status_code, resp.text[:200])', ['/kelim/tichnut/json/', 'Formateur JSON : montre où se trouve l’erreur']],
    [/RecursionError|maximum recursion depth/i, 'Fonction qui s’appelle elle-même sans fin', 'Dans la récursion, il manque une condition d’arrêt, ou elle n’est jamais remplie.', 'Vérifier la condition d’arrêt|Envisager une boucle plutôt que la récursion', 'def f(n):\n    if n <= 0:\n        return 0   # condition d’arrêt\n    return n + f(n - 1)']
  ];
  var EX = {
    oom: 'Traceback (most recent call last):\n  File "train.py", line 42, in <module>\n    loss = model(batch).loss\ntorch.OutOfMemoryError: CUDA out of memory. Tried to allocate 2.00 GiB. GPU 0 has a total capacity of 7.75 GiB of which 1.12 GiB is free.',
    dev: 'Traceback (most recent call last):\n  File "app.py", line 18, in predict\n    y = model(x)\nRuntimeError: Expected all tensors to be on the same device, but found at least two devices, cuda:0 and cpu!',
    none: 'Traceback (most recent call last):\n  File "main.py", line 7, in <module>\n    print(names[0])\nTypeError: \'NoneType\' object is not subscriptable',
    mod: 'Traceback (most recent call last):\n  File "cam.py", line 1, in <module>\n    import cv2\nModuleNotFoundError: No module named \'cv2\''
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // קטעי קוד באנגלית בתוך משפט בעברית – עוטפים ב-bdi כדי שלא יתהפכו
  function bidi(s) {
    var out = '', at = 0, re = /\(?[A-Za-z_](?:[^֐-׿]*[A-Za-z0-9_)\]])?/g, m;
    while ((m = re.exec(s))) { out += esc(s.slice(at, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + '</bdi>'; at = m.index + m[0].length; }
    return out + esc(s.slice(at));
  }
  function where(text) {
    var re = /File "([^"]+)", line (\d+)(?:, in (\S+))?/g, m, last = null;
    while ((m = re.exec(text))) { if (!/site-packages|dist-packages|[\\/]lib[\\/]python|<frozen/.test(m[1])) last = m; }
    return last;
  }
  function lastLine(text) {
    var ls = text.trim().split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    for (var i = ls.length - 1; i >= 0; i--) if (/^[\w.]*(Error|Exception|Interrupt)\b|^error:|^RuntimeError/.test(ls[i])) return ls[i];
    return ls[ls.length - 1] || '';
  }
  function run(track) {
    var text = $('sh-in').value, box = $('sh-out');
    if (!text.trim()) { box.innerHTML = ''; return; }
    var hits = D.filter(function (d) { return d[0].test(text); });
    // המילון מסודר מהספציפי לכללי – לוקחים את ההתאמה הראשונה
    hits = hits.slice(0, 1);
    var w = where(text), ll = lastLine(text), html = '';
    if (w) html += '<p class="sh-where">📍 Emplacement dans votre code : <b dir="ltr">' + esc(w[1].split(/[\\/]/).pop()) + '</b>, ligne <b>' + w[2] + '</b>' + (w[3] && w[3] !== '<module>' ? ', dans la fonction <b dir="ltr">' + esc(w[3]) + '</b>' : '') + '</p>';
    if (ll) html += '<p class="sh-last" dir="ltr">' + esc(ll) + '</p>';
    if (!hits.length) {
      html += '<div class="sh-card"><h3>Je n’ai pas reconnu cette erreur</h3><p>Le conseil le plus important : lisez la dernière ligne de l’erreur (elle est affichée au-dessus) et la ligne de votre code marquée par 📍. Si ce n’est toujours pas clair, cherchez cette dernière ligne sur Google, entre guillemets.</p></div>';
    }
    hits.forEach(function (d) {
      html += '<div class="sh-card"><h3>' + d[1] + '</h3><p>' + d[2] + '</p><h4>Quoi vérifier</h4><ol>' +
        d[3].split('|').map(function (s) { return '<li>' + bidi(s) + '</li>'; }).join('') + '</ol>' +
        (d[4] ? '<h4>Exemple</h4><pre dir="ltr">' + esc(d[4]) + '</pre>' : '') +
        (d[5] ? '<a class="btn btn-line btn-sm" href="' + d[5][0] + '">' + d[5][1] + ' ←</a>' : '') + '</div>';
    });
    box.innerHTML = html;
    var sum = hits.length ? hits.map(function (d) { return d[1] + '\n' + d[3].split('|').map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'); }).join('\n\n') : '';
    T.wa($('sh-wa'), (ll ? ll + '\n\n' : '') + sum + '\n\nExplication en français : https://hakelim.com/kelim/tichnut/shgiot/fr/');
    if (track) T.used('tichnut_shgiot', hits.length ? 'add' : 'miss');
  }
  $('sh-go').addEventListener('click', function () { run(true); });
  $('sh-in').addEventListener('input', function () { run(false); });
  $('sh-in').addEventListener('paste', function () { setTimeout(function () { run(true); }, 0); });
  $('sh-ex').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ex]'); if (!b) return;
    $('sh-in').value = EX[b.getAttribute('data-ex')]; run(false); T.used('tichnut_shgiot', 'example');
  });
  $('sh-wa').addEventListener('click', function () { T.used('tichnut_shgiot', 'wa'); });
  $('sh-clear').addEventListener('click', function () { $('sh-in').value = ''; run(false); $('sh-in').focus(); });
  $('sh-n').textContent = D.length;
  $('sh-in').value = EX.oom; run(false);
})();
