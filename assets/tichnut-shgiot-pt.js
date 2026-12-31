// מסביר שגיאות Python, PyTorch ו-CUDA בעברית: מזהה את השגיאה לפי תבניות, מוצא באיזה קובץ ושורה, ומסביר מה לבדוק.
// הכול רץ בדפדפן מתוך מילון קבוע – שום דבר לא נשלח לשרת ולא ל-AI.
(function () {
  var T = window.TICHNUT, $ = function (id) { return document.getElementById(id); };
  // [תבנית, כותרת, מה קרה, מה לבדוק (מופרד ב-|), דוגמת תיקון, קישור לכלי]
  var D = [
    // ---- CUDA / PyTorch ----
    [/CUDA out of memory|OutOfMemoryError|cudaErrorMemoryAllocation|CUBLAS_STATUS_ALLOC_FAILED/i, 'Sem memória da placa de vídeo (VRAM)',
      'O programa pediu à placa mais memória do que ela tem livre. Isso acontece quando o modelo, o lote (batch) ou o contexto é grande demais, ou quando outro processo já está usando a memória.',
      'Reduza o tamanho do lote (por exemplo, pela metade)|Carregue o modelo em precisão menor: FP16, 8 bits ou 4 bits|Execute nvidia-smi e verifique se outro processo está usando memória|Para inferência (não treinamento), use torch.no_grad()|Diminua o comprimento do contexto (max_length)',
      'with torch.no_grad():\n    out = model(x)\ntorch.cuda.empty_cache()', ['/kelim/tichnut/vram/', 'Calculadora de VRAM – quanta memória você precisa']],
    [/device-side assert triggered/i, 'Uma verificação falhou dentro da placa (device-side assert)',
      'Algo no código executado na GPU falhou. Quase sempre é um índice fora do intervalo – por exemplo, um rótulo maior que o número de classes, ou um token que não existe no vocabulário.',
      'Verifique se todos os rótulos estão entre 0 e o número de classes menos 1|Execute com CUDA_LAUNCH_BLOCKING=1 para ver a linha real|Execute uma vez na CPU – o erro fica mais claro lá|Depois desse erro, é preciso reiniciar o programa (ou o kernel, em um notebook)',
      'import os\nos.environ["CUDA_LAUNCH_BLOCKING"] = "1"  # antes de importar o torch\nprint(labels.min(), labels.max(), num_classes)'],
    [/Expected all tensors to be on the same device|found at least two devices/i, 'Tensores em dispositivos diferentes (CPU x GPU)',
      'Você tentou fazer uma operação entre um tensor na placa de vídeo (cuda) e um tensor no processador (cpu). Eles precisam estar no mesmo lugar.',
      'Mova o modelo e a entrada para o mesmo dispositivo|Procure um tensor criado no código sem device=|Verifique com print(x.device, next(model.parameters()).device)',
      'device = "cuda" if torch.cuda.is_available() else "cpu"\nmodel = model.to(device)\nx = x.to(device)'],
    [/shapes cannot be multiplied|size mismatch|mat1 and mat2/i, 'As dimensões do tensor não coincidem',
      'Na multiplicação de matrizes, o número de colunas da primeira deve ser igual ao número de linhas da segunda. Geralmente a camada espera um tamanho de entrada diferente do que recebeu.',
      'Imprima x.shape antes da camada que falhou|Verifique o in_features da camada Linear|Depois de uma Conv, o flatten às vezes é esquecido|Se acontecer ao carregar os pesos, o modelo não foi construído exatamente igual ao que os salvou',
      'print(x.shape)          # ex.: [32, 512]\nself.fc = nn.Linear(512, 10)  # in_features = 512'],
    [/Torch not compiled with CUDA enabled|no CUDA GPUs are available|Found no NVIDIA driver|CUDA driver version is insufficient|cuda\.is_available\(\)\s*(==|returns?|is)\s*False/i, 'O PyTorch não enxerga a placa de vídeo',
      'Ou foi instalada uma versão do PyTorch sem suporte a CUDA (versão CPU), ou o driver NVIDIA está desatualizado ou ausente.',
      'Execute nvidia-smi – se não funcionar, o problema é o driver|Reinstale o PyTorch com o comando para a sua versão de CUDA em pytorch.org|Verifique python -c "import torch; print(torch.version.cuda)" – None significa build de CPU|Atualize o driver NVIDIA',
      'pip uninstall torch\npip install torch --index-url https://download.pytorch.org/whl/cu124'],
    [/no kernel image is available|sm_\d+ is not compatible|unsupported gpu architecture/i, 'O código não foi compilado para a geração da sua placa',
      'A biblioteca foi compilada para uma Compute Capability diferente. Isso acontece com uma placa muito nova (como a RTX 50) e uma versão antiga do PyTorch, ou com uma placa muito antiga que não é mais suportada.',
      'Atualize o PyTorch para uma versão mais nova que suporte a placa|Verifique a Compute Capability da placa|Ao compilar com nvcc, adicione o -arch=sm_XX correspondente',
      'nvcc -arch=sm_89 kernel.cu -o kernel   # 8.9 = RTX 40', ['/kelim/tichnut/gpu/', 'Comparação de placas de vídeo – a CC de cada placa']],
    [/illegal memory access|misaligned address|unspecified launch failure/i, 'Acesso ilegal à memória na placa',
      'O código executado na GPU tentou ler ou escrever fora da memória que lhe foi alocada. Em um kernel que você escreveu, geralmente é um índice que não foi verificado em relação ao tamanho.',
      'No kernel: if (i < n) antes de cada acesso a array|Execute compute-sanitizer ./program para encontrar a linha|Execute com CUDA_LAUNCH_BLOCKING=1',
      '__global__ void add(float* a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) a[i] += 1.0f;\n}'],
    [/too many resources requested for launch/i, 'O kernel solicita recursos demais',
      'O tamanho do bloco multiplicado pelo número de registradores por thread é maior do que o SM consegue oferecer.',
      'Reduza o número de threads por bloco (por exemplo, 256 em vez de 1024)|Limite os registradores com __launch_bounds__ ou -maxrregcount',
      '__global__ void __launch_bounds__(256) myKernel(...)', ['/kelim/tichnut/occupancy/', 'Calculadora de ocupação – quantos recursos existem']],
    [/invalid device ordinal/i, 'O número da placa não existe',
      'Você pediu uma placa (como cuda:1) que não existe no computador, ou a CUDA_VISIBLE_DEVICES a está ocultando.',
      'Execute nvidia-smi para ver quantas placas existem|Verifique a CUDA_VISIBLE_DEVICES|Use cuda:0 se houver apenas uma placa', 'print(torch.cuda.device_count())'],
    [/CUDNN_STATUS|cuDNN error/i, 'Erro na biblioteca cuDNN',
      'A cuDNN é a biblioteca da NVIDIA para redes neurais. Normalmente é um problema de memória ou uma incompatibilidade de versões.',
      'Primeiro tente um batch menor|Verifique se as versões do PyTorch e do CUDA são compatíveis|Tente torch.backends.cudnn.benchmark = False', 'torch.backends.cudnn.benchmark = False'],
    [/NCCL (error|WARN)|ProcessGroupNCCL/i, 'Erro de comunicação entre placas (NCCL)',
      'A NCCL conecta várias placas no treinamento distribuído. O erro significa que as placas não conseguiram se comunicar, ou que uma delas parou de funcionar.',
      'Verifique se todos os processos estão rodando com o mesmo world_size|Execute com NCCL_DEBUG=INFO para ver os detalhes|Verifique se um dos processos travou antes, com outro erro (como falta de memória)', 'NCCL_DEBUG=INFO torchrun --nproc_per_node=2 train.py'],
    [/expected scalar type (\w+) but found (\w+)|Input type \(.*\) and weight type \(.*\) should be the same/i, 'Tipos numéricos incompatíveis (dtype)',
      'Parte do cálculo está em float32 e parte em float16 (ou double). O PyTorch não mistura os dois sozinho.',
      'Converta a entrada para o mesmo dtype do modelo|Lembre que o numpy cria float64 – você precisa de .float()|Para treinamento em FP16, use torch.autocast',
      'x = x.to(model.dtype)\n# ou\nx = torch.from_numpy(arr).float()'],
    [/does not require grad and does not have a grad_fn/i, 'Não há gradiente para calcular',
      'Você chamou backward() em um resultado que não está ligado a nenhum parâmetro treinável – por exemplo, porque tudo rodou dentro de no_grad, ou porque os parâmetros estão congelados.',
      'Verifique se não há torch.no_grad() em volta do passo de treinamento|Verifique o requires_grad dos parâmetros|Não converta para numpy no meio do cálculo', 'model.train()\nfor p in model.parameters():\n    p.requires_grad = True'],
    [/backward through the graph a second time/i, 'backward duas vezes no mesmo cálculo',
      'Depois de backward(), o PyTorch apaga o grafo para economizar memória. Você tentou usá-lo de novo.',
      'Recalcule a perda a cada passo|Se você realmente precisar dele duas vezes – use retain_graph=True|Verifique se nenhuma variável guarda um resultado do passo anterior (ela precisa de .detach())', 'hidden = hidden.detach()'],
    // ---- Python ----
    [/IndentationError|TabError|unexpected indent|unindent does not match/i, 'Problema de indentação (espaços no início da linha)',
      'Em Python, os espaços no início da linha fazem parte do código. Uma linha está com um espaço a mais ou a menos, ou tabs e espaços foram misturados.',
      'Verifique a linha do erro e a anterior|Use apenas espaços – 4 por nível|No seu editor: "Converter tabs em espaços"', 'def hello():\n    print("Hello")   # 4 espaços'],
    [/unterminated string|EOL while scanning string|EOF while scanning/i, 'String não fechada',
      'Você abriu aspas e não as fechou na mesma linha.', 'Procure um " ou \' sem par|Para um texto em várias linhas, use """ """', 'text = """Primeira linha\nSegunda linha"""'],
    [/expected ':'/i, 'Dois-pontos (:) faltando',
      'Deve haver dois-pontos depois de if, for, while, def, class e else.', 'Verifique o final da linha indicada no erro', 'if x > 5:\n    print(x)'],
    [/unexpected EOF|was never closed|'\(' was never closed/i, 'Parênteses ou colchetes não fechados',
      'Você abriu um ( ou [ ou { e não o fechou. O Python só percebe no final, então a linha do erro às vezes fica depois do ponto real.', 'Conte os parênteses na linha do erro e nas linhas anteriores', 'print(sum([1, 2, 3]))'],
    [/SyntaxError/i, 'Erro de sintaxe',
      'O Python não consegue ler a linha. Normalmente falta um símbolo, há um símbolo a mais ou uma palavra está no lugar errado.',
      'Observe a seta ^ que marca o ponto|Verifique a linha anterior|Confira = versus == nas condições|Aspas "inteligentes" copiadas do Word', ''],
    [/ModuleNotFoundError|No module named/i, 'A biblioteca não está instalada',
      'O import procura uma biblioteca que não existe no ambiente Python que está executando o código.',
      'Instale com: pip install <nome>|Verifique se pip e python são do mesmo ambiente (python -m pip install)|Às vezes o nome do pacote é diferente: cv2 → opencv-python, sklearn → scikit-learn, PIL → pillow',
      'python -m pip install opencv-python'],
    [/ImportError: cannot import name/i, 'Não existe esse item na biblioteca',
      'A biblioteca está instalada, mas o nome pedido não existe nela – geralmente porque a versão é antiga ou nova demais, ou porque seu arquivo tem o mesmo nome da biblioteca.',
      'Verifique a versão: pip show <nome>|Confira se não há um arquivo chamado torch.py ou numpy.py na pasta|Consulte a documentação da versão instalada', 'pip show transformers'],
    [/'NoneType' object (has no attribute|is not subscriptable)/i, 'Variável vazia (None)',
      'Você esperava que uma variável tivesse um valor, mas ela é None. Normalmente é uma função que não retorna nada (um return esquecido), ou uma busca que não encontrou nada.',
      'Verifique se a função tem um return|list.sort() e append retornam None – não atribua o resultado|Mostre a variável com print antes da linha que falhou', 'nums.sort()      # correto\n# nums = nums.sort()  # errado: nums vira None'],
    [/AttributeError/i, 'O objeto não tem esse atributo',
      'Você tentou usar um .algo que não existe no objeto – um erro de digitação, ou a variável é de outro tipo do que você imaginava.',
      'Verifique a grafia (maiúsculas e minúsculas)|print(type(x)) para ver o que ela realmente é|dir(x) mostra todos os atributos', 'print(type(x))\nprint(dir(x))'],
    [/NameError/i, 'Nome não definido',
      'Você usou uma variável ou função que ainda não foi definida – um erro de digitação, ou a definição aparece depois do uso.',
      'Verifique a grafia|Confirme que a definição está acima|Em um notebook: execute primeiro a célula que define o item|Não esqueça o import', ''],
    [/takes \d+ positional arguments? but \d+ (were|was) given|missing \d+ required positional argument/i, 'Número errado de argumentos',
      'Você chamou uma função com mais ou menos valores do que ela espera. Em um método de classe, geralmente o self foi esquecido.',
      'Compare a definição (def) com a chamada|Em uma classe: o primeiro parâmetro é self', 'class A:\n    def run(self, x):   # self!\n        return x'],
    [/can only concatenate str|unsupported operand type|must be str, not/i, 'Operação entre tipos incompatíveis',
      'Por exemplo, somar texto com um número. O Python não converte sozinho.', 'Converta com str() ou int()|Use uma f-string', 'print(f"Há {n} ferramentas")'],
    [/is not callable/i, 'Tentativa de chamar algo que não é uma função',
      'Você colocou () depois de uma variável que não é função – geralmente porque sobrescreveu o nome de uma função (por exemplo, list = [...] e depois list()).',
      'Procure uma variável com nome de função embutida: list, str, dict, sum, max|Confira se você não escreveu x(1) em vez de x[1]', ''],
    [/is not subscriptable/i, 'Colchetes usados em algo que não é uma lista',
      'Você escreveu x[0] em um número, uma função ou um objeto que não suporta isso.', 'print(type(x))|Você quis dizer x(0)?', ''],
    [/KeyError/i, 'A chave não existe no dicionário',
      'Você pediu ao dicionário (dict) uma chave que ele não tem. Cuidado com maiúsculas e minúsculas e com espaços.',
      'Mostre d.keys()|Use d.get("chave"), que retorna None em vez de travar|No pandas: confira df.columns', 'valor = d.get("nome", "valor padrão")'],
    [/IndexError|index out of range|out of bounds/i, 'Índice fora do intervalo',
      'Você pediu um item em uma posição que não existe – por exemplo [5] em uma lista de 5 itens (a contagem começa em 0).',
      'O último item é len(x)-1 ou x[-1]|Verifique se a lista não está vazia|Em um loop: range(len(x))', 'if items:\n    last = items[-1]'],
    [/invalid literal for int\(\)|could not convert string to float/i, 'Texto que não pode ser convertido em número',
      'Você tentou converter um texto como "12a", "" ou "3.5" (para int) em número.', 'Mostre o texto com repr() – às vezes há um espaço ou uma quebra de linha|Use .strip()|Para um número decimal: float()', 'n = int(text.strip())'],
    [/too many values to unpack|not enough values to unpack/i, 'Número de variáveis não corresponde ao número de valores',
      'Em uma atribuição como a, b = x, o número de variáveis à esquerda deve ser igual ao número de itens.', 'Mostre x|Ao percorrer um dict, você precisa de .items()', 'for key, value in d.items():\n    print(key, value)'],
    [/ZeroDivisionError/i, 'Divisão por zero', 'O denominador deu 0.', 'Verifique antes de dividir|Procure uma lista vazia ao calcular uma média', 'avg = total / len(x) if x else 0'],
    [/FileNotFoundError|No such file or directory/i, 'Arquivo não encontrado',
      'O caminho não leva a um arquivo. Geralmente porque o programa está rodando em outra pasta do que você imaginava.', 'print(os.getcwd()) – de onde ele está rodando|Use um caminho completo|No Windows: r"C:\\..." ou /', 'from pathlib import Path\np = Path(__file__).parent / "data.csv"'],
    [/PermissionError|Access is denied/i, 'Sem permissão para o arquivo', 'O arquivo está aberto em outro programa (como o Excel), ou não há permissão de gravação na pasta.', 'Feche o arquivo em outros programas|Salve em outra pasta', ''],
    [/UnicodeDecodeError|UnicodeEncodeError|codec can't (de|en)code/i, 'Problema de codificação (hebraico!)',
      'O arquivo ou o texto está em uma codificação diferente da que o Python presumiu. Acontece muito com hebraico no Windows.', 'Abra arquivos com encoding="utf-8"|Para um arquivo de um Excel antigo, tente "cp1255"|No console do Windows: set PYTHONIOENCODING=utf-8', 'open("data.txt", encoding="utf-8")'],
    [/JSONDecodeError/i, 'JSON inválido', 'O texto que você tentou ler como JSON está quebrado ou totalmente vazio (por exemplo, um servidor que devolveu um erro).', 'Mostre o texto com print antes de json.loads|Cole no formatador de JSON', 'print(resp.status_code, resp.text[:200])', ['/kelim/tichnut/json/', 'Formatador de JSON – mostra onde está o erro']],
    [/RecursionError|maximum recursion depth/i, 'Função que chama a si mesma sem parar', 'A recursão não tem uma condição de parada, ou a condição nunca é atingida.', 'Verifique a condição de parada|Considere um loop em vez de recursão', 'def f(n):\n    if n <= 0:\n        return 0   # condição de parada\n    return n + f(n - 1)']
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
    if (w) html += '<p class="sh-where">📍 O ponto no seu código: <b dir="ltr">' + esc(w[1].split(/[\\/]/).pop()) + '</b>, linha <b>' + w[2] + '</b>' + (w[3] && w[3] !== '<module>' ? ', na função <b dir="ltr">' + esc(w[3]) + '</b>' : '') + '</p>';
    if (ll) html += '<p class="sh-last" dir="ltr">' + esc(ll) + '</p>';
    if (!hits.length) {
      html += '<div class="sh-card"><h3>Não reconheci este erro</h3><p>A dica mais importante: leia a última linha do erro (ela está acima) e a linha do seu código marcada com 📍. Se ainda não ficar claro, pesquise no Google a última linha, entre aspas.</p></div>';
    }
    hits.forEach(function (d) {
      html += '<div class="sh-card"><h3>' + d[1] + '</h3><p>' + d[2] + '</p><h4>O que verificar</h4><ol>' +
        d[3].split('|').map(function (s) { return '<li>' + bidi(s) + '</li>'; }).join('') + '</ol>' +
        (d[4] ? '<h4>Exemplo</h4><pre dir="ltr">' + esc(d[4]) + '</pre>' : '') +
        (d[5] ? '<a class="btn btn-line btn-sm" href="' + d[5][0] + '">' + d[5][1] + ' ←</a>' : '') + '</div>';
    });
    box.innerHTML = html;
    var sum = hits.length ? hits.map(function (d) { return d[1] + '\n' + d[3].split('|').map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'); }).join('\n\n') : '';
    T.wa($('sh-wa'), (ll ? ll + '\n\n' : '') + sum + '\n\nExplicação (em hebraico): https://hakelim.com/kelim/tichnut/shgiot/');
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
