// מסביר שגיאות Python, PyTorch ו-CUDA בעברית: מזהה את השגיאה לפי תבניות, מוצא באיזה קובץ ושורה, ומסביר מה לבדוק.
// הכול רץ בדפדפן מתוך מילון קבוע – שום דבר לא נשלח לשרת ולא ל-AI.
(function () {
  var T = window.TICHNUT, $ = function (id) { return document.getElementById(id); };
  // [תבנית, כותרת, מה קרה, מה לבדוק (מופרד ב-|), דוגמת תיקון, קישור לכלי]
  var D = [
    // ---- CUDA / PyTorch ----
    [/CUDA out of memory|OutOfMemoryError|cudaErrorMemoryAllocation|CUBLAS_STATUS_ALLOC_FAILED/i, 'Закончилась память видеокарты (VRAM)',
      'Программа запросила у видеокарты больше памяти, чем у неё свободно. Так бывает, когда модель, batch или контекст слишком велики или когда память уже занимает другой процесс.',
      'Уменьшить batch size (например, вдвое)|Загрузить модель с меньшей точностью: FP16, 8-bit или 4-bit|Запустить nvidia-smi и проверить, не занимает ли память другой процесс|При инференсе (не обучении) обернуть в torch.no_grad()|Сократить длину контекста (max_length)',
      'with torch.no_grad():\n    out = model(x)\ntorch.cuda.empty_cache()', ['/kelim/tichnut/vram/ru/', 'Калькулятор VRAM – сколько памяти нужно']],
    [/device-side assert triggered/i, 'Проверка внутри видеокарты не пройдена (device-side assert)',
      'Что-то в коде, работающем на GPU, сломалось. Почти всегда это выход индекса за пределы – например, метка (label) больше числа классов или токен, которого нет в словаре.',
      'Проверить, что все labels лежат от 0 до числа классов минус 1|Запустить с CUDA_LAUNCH_BLOCKING=1, чтобы увидеть настоящую строку|Запустить один раз на CPU – там ошибка понятнее|После этой ошибки нужно перезапустить программу (или ядро в блокноте Jupyter)',
      'import os\nos.environ["CUDA_LAUNCH_BLOCKING"] = "1"  # до import torch\nprint(labels.min(), labels.max(), num_classes)'],
    [/Expected all tensors to be on the same device|found at least two devices/i, 'Тензоры на разных устройствах (CPU и GPU)',
      'Вы попытались выполнить вычисление между тензором на видеокарте (cuda) и тензором на процессоре (cpu). Они должны находиться в одном месте.',
      'Перенести и модель, и входные данные на один device|Найти тензор, созданный в коде без device=|Проверить с помощью print(x.device, next(model.parameters()).device)',
      'device = "cuda" if torch.cuda.is_available() else "cpu"\nmodel = model.to(device)\nx = x.to(device)'],
    [/shapes cannot be multiplied|size mismatch|mat1 and mat2/i, 'Размерности тензоров не совпадают',
      'При умножении матриц число столбцов первой должно равняться числу строк второй. Обычно слой ожидает не тот размер входа, который получил.',
      'Вывести x.shape перед упавшим слоем|Проверить in_features у слоя Linear|После Conv иногда забывают flatten|Если это происходит при загрузке весов – модель построена не точно так, как та, что их сохранила',
      'print(x.shape)          # например [32, 512]\nself.fc = nn.Linear(512, 10)  # in_features = 512'],
    [/Torch not compiled with CUDA enabled|no CUDA GPUs are available|Found no NVIDIA driver|CUDA driver version is insufficient|cuda\.is_available\(\)\s*(==|returns?|is)\s*False/i, 'PyTorch не видит видеокарту',
      'Либо установлена версия PyTorch без поддержки CUDA (версия для CPU), либо драйвер NVIDIA устарел или отсутствует.',
      'Запустить nvidia-smi – если не работает, проблема в драйвере|Переустановить PyTorch командой для нужной версии CUDA с сайта pytorch.org|Проверить python -c "import torch; print(torch.version.cuda)" – None означает версию для CPU|Обновить драйвер NVIDIA',
      'pip uninstall torch\npip install torch --index-url https://download.pytorch.org/whl/cu124'],
    [/no kernel image is available|sm_\d+ is not compatible|unsupported gpu architecture/i, 'Код собран не для поколения вашей видеокарты',
      'Библиотека скомпилирована под другую Compute Capability. Так бывает с очень новой картой (например, RTX 50) и старой версией PyTorch или с очень старой картой, которая больше не поддерживается.',
      'Обновить PyTorch до новой версии с поддержкой этой карты|Проверить Compute Capability карты|При компиляции nvcc добавить подходящий -arch=sm_XX',
      'nvcc -arch=sm_89 kernel.cu -o kernel   # 8.9 = RTX 40', ['/kelim/tichnut/gpu/ru/', 'Сравнение видеокарт – CC каждой карты']],
    [/illegal memory access|misaligned address|unspecified launch failure/i, 'Недопустимый доступ к памяти видеокарты',
      'Код на GPU пытался читать или писать за пределами выделенной ему памяти. В вашем собственном ядре (kernel) это обычно индекс, не проверенный по размеру.',
      'В ядре: if (i < n) перед каждым обращением к массиву|Запустить compute-sanitizer ./program, чтобы найти строку|Запустить с CUDA_LAUNCH_BLOCKING=1',
      '__global__ void add(float* a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) a[i] += 1.0f;\n}'],
    [/too many resources requested for launch/i, 'Ядро (kernel) запрашивает слишком много ресурсов',
      'Размер блока, умноженный на число регистров на каждый поток, больше, чем может выделить SM.',
      'Уменьшить число потоков в блоке (например, 256 вместо 1024)|Ограничить регистры через __launch_bounds__ или -maxrregcount',
      '__global__ void __launch_bounds__(256) myKernel(...)', ['/kelim/tichnut/occupancy/ru/', 'Калькулятор Occupancy – сколько есть ресурсов']],
    [/invalid device ordinal/i, 'Несуществующий номер видеокарты',
      'Вы запросили карту (например, cuda:1), которой нет в компьютере, или CUDA_VISIBLE_DEVICES её скрывает.',
      'Запустить nvidia-smi и посмотреть, сколько карт есть|Проверить CUDA_VISIBLE_DEVICES|Использовать cuda:0, если карта одна', 'print(torch.cuda.device_count())'],
    [/CUDNN_STATUS|cuDNN error/i, 'Ошибка в библиотеке cuDNN',
      'cuDNN – это библиотека NVIDIA для нейронных сетей. Чаще всего это на самом деле проблема с памятью или несовместимость версий.',
      'Сначала попробовать меньший batch|Проверить, что версии PyTorch и CUDA совместимы|Попробовать torch.backends.cudnn.benchmark = False', 'torch.backends.cudnn.benchmark = False'],
    [/NCCL (error|WARN)|ProcessGroupNCCL/i, 'Ошибка связи между видеокартами (NCCL)',
      'NCCL связывает несколько видеокарт при распределённом обучении. Ошибка означает, что карты не смогли обменяться данными или одна из них упала.',
      'Проверить, что все процессы запущены с одинаковым world_size|Запустить с NCCL_DEBUG=INFO для подробностей|Проверить, не упал ли раньше один из процессов с другой ошибкой (например, по памяти)', 'NCCL_DEBUG=INFO torchrun --nproc_per_node=2 train.py'],
    [/expected scalar type (\w+) but found (\w+)|Input type \(.*\) and weight type \(.*\) should be the same/i, 'Несовпадение типов чисел (dtype)',
      'Часть вычислений идёт во float32, а часть во float16 (или double). PyTorch сам их не смешивает.',
      'Привести входные данные к тому же dtype, что и модель|Помнить, что numpy создаёт float64 – нужен .float()|При обучении в FP16 использовать torch.autocast',
      'x = x.to(model.dtype)\n# или\nx = torch.from_numpy(arr).float()'],
    [/does not require grad and does not have a grad_fn/i, 'Градиент считать не из чего',
      'Вы вызвали backward() для результата, не связанного ни с одним обучаемым параметром – например, потому что всё выполнялось внутри no_grad или параметры заморожены.',
      'Убедиться, что вокруг шага обучения нет torch.no_grad()|Проверить requires_grad у параметров|Не переводить в numpy посреди вычислений', 'model.train()\nfor p in model.parameters():\n    p.requires_grad = True'],
    [/backward through the graph a second time/i, 'backward дважды по одному вычислению',
      'После backward() PyTorch удаляет граф, чтобы сэкономить память. Вы попытались использовать его снова.',
      'Заново вычислять loss на каждом шаге|Если действительно нужно дважды – retain_graph=True|Проверить, нет ли переменной, хранящей результат прошлого шага (нужен .detach())', 'hidden = hidden.detach()'],
    // ---- Python ----
    [/IndentationError|TabError|unexpected indent|unindent does not match/i, 'Проблема с отступами (пробелы в начале строки)',
      'В Python пробелы в начале строки – часть кода. Строка сдвинута на один пробел или смешаны табы и пробелы.',
      'Проверить строку из ошибки и строку перед ней|Использовать только пробелы – 4 на каждый уровень|В редакторе: «преобразовать табы в пробелы»', 'def hello():\n    print("привет")   # 4 пробела'],
    [/unterminated string|EOL while scanning string|EOF while scanning/i, 'Незакрытая строка',
      'Вы открыли кавычки и не закрыли их в той же строке.', 'Искать " или \' без пары|Для текста на несколько строк использовать """ """', 'text = """первая строка\nвторая строка"""'],
    [/expected ':'/i, 'Не хватает двоеточия (:)',
      'После if, for, while, def, class и else обязательно ставится двоеточие.', 'Проверить конец строки, указанной в ошибке', 'if x > 5:\n    print(x)'],
    [/unexpected EOF|was never closed|'\(' was never closed/i, 'Незакрытые скобки',
      'Вы открыли ( или [ или { и не закрыли. Python замечает это только в конце, поэтому строка в ошибке иногда идёт после настоящего места.', 'Посчитать скобки в строке из ошибки и в строках перед ней', 'print(sum([1, 2, 3]))'],
    [/SyntaxError/i, 'Синтаксическая ошибка',
      'Python не может прочитать строку. Обычно не хватает знака, есть лишний знак или слово стоит не на месте.',
      'Посмотреть на стрелку ^, которая отмечает место|Проверить предыдущую строку|Проверить = против == в условиях|«Умные» кавычки, скопированные из Word', ''],
    [/ModuleNotFoundError|No module named/i, 'Библиотека не установлена',
      'import ищет библиотеку, которой нет в окружении Python, запускающем код.',
      'Установить: pip install <имя>|Проверить, что pip и python из одного окружения (python -m pip install)|Иногда имя пакета отличается: cv2 → opencv-python, sklearn → scikit-learn, PIL → pillow',
      'python -m pip install opencv-python'],
    [/ImportError: cannot import name/i, 'В библиотеке такого нет',
      'Библиотека установлена, но запрошенного имени в ней нет – чаще всего версия слишком старая или слишком новая либо ваш файл называется так же, как библиотека.',
      'Проверить версию: pip show <имя>|Убедиться, что в папке нет вашего файла torch.py / numpy.py|Посмотреть документацию установленной версии', 'pip show transformers'],
    [/'NoneType' object (has no attribute|is not subscriptable)/i, 'Пустая переменная (None)',
      'Вы ожидали, что переменная что-то содержит, а там None. Обычно это функция, которая ничего не возвращает (забыли return), или поиск, который ничего не нашёл.',
      'Проверить, что в функции есть return|list.sort() и append возвращают None – не присваивать результат|Вывести переменную перед упавшей строкой', 'nums.sort()      # правильно\n# nums = nums.sort()  # неверно: nums станет None'],
    [/AttributeError/i, 'У объекта нет такого атрибута',
      'Вы обратились через точку к тому, чего у объекта нет – опечатка или переменная другого типа, чем вы думали.',
      'Проверить написание (заглавные и строчные буквы)|print(type(x)) покажет, что это на самом деле|dir(x) покажет все атрибуты', 'print(type(x))\nprint(dir(x))'],
    [/NameError/i, 'Имя не определено',
      'Вы использовали переменную или функцию, которая ещё не определена – опечатка или определение стоит после использования.',
      'Проверить написание|Убедиться, что определение выше|В блокноте: сначала запустить ячейку с определением|Не забыть import', ''],
    [/takes \d+ positional arguments? but \d+ (were|was) given|missing \d+ required positional argument/i, 'Неверное число аргументов',
      'Вы вызвали функцию с большим или меньшим числом значений, чем она ожидает. В методе класса – чаще всего забыли self.',
      'Сравнить определение (def) с вызовом|В классе: первый параметр – self', 'class A:\n    def run(self, x):   # self!\n        return x'],
    [/can only concatenate str|unsupported operand type|must be str, not/i, 'Операция между несовместимыми типами',
      'Например, сложение текста и числа. Python сам не преобразует.', 'Преобразовать через str() или int()|Использовать f-string', 'print(f"Инструментов: {n}")'],
    [/is not callable/i, 'Вызов того, что не является функцией',
      'Вы поставили () после переменной, которая не функция – чаще всего перезаписано имя функции (например, list = [...], а потом list()).',
      'Найти переменную с именем встроенной функции: list, str, dict, sum, max|Проверить, не написали ли x(1) вместо x[1]', ''],
    [/is not subscriptable/i, 'Квадратные скобки для того, что не является списком',
      'Вы написали x[0] для числа, функции или объекта, который этого не поддерживает.', 'print(type(x))|Возможно, вы имели в виду x(0)?', ''],
    [/KeyError/i, 'Такого ключа нет в словаре',
      'Вы запросили у словаря (dict) ключ, которого в нём нет. Обратите внимание на заглавные и строчные буквы и пробелы.',
      'Вывести d.keys()|Использовать d.get("key"), который вернёт None вместо падения|В pandas: проверить df.columns', 'value = d.get("name", "по умолчанию")'],
    [/IndexError|index out of range|out of bounds/i, 'Индекс за пределами',
      'Вы запросили элемент на несуществующей позиции – например, [5] в списке из 5 элементов (счёт начинается с 0).',
      'Последний элемент – len(x)-1 или x[-1]|Проверить, что список не пуст|В цикле: range(len(x))', 'if items:\n    last = items[-1]'],
    [/invalid literal for int\(\)|could not convert string to float/i, 'Текст нельзя превратить в число',
      'Вы попытались преобразовать в число текст вроде "12a", "" или "3.5" (для int).', 'Вывести текст через repr() – иногда там пробел или перенос строки|Использовать .strip()|Для дробного числа: float()', 'n = int(text.strip())'],
    [/too many values to unpack|not enough values to unpack/i, 'Число переменных не совпадает с числом значений',
      'При распаковке вида a, b = x число переменных слева должно равняться числу элементов.', 'Вывести x|В цикле по dict нужен .items()', 'for key, value in d.items():\n    print(key, value)'],
    [/ZeroDivisionError/i, 'Деление на ноль', 'Знаменатель оказался равен 0.', 'Проверять перед делением|Искать пустой список при вычислении среднего', 'avg = total / len(x) if x else 0'],
    [/FileNotFoundError|No such file or directory/i, 'Файл не найден',
      'Путь не ведёт к файлу. Чаще всего программа запущена не из той папки, что вы думали.', 'print(os.getcwd()) – откуда запущено|Использовать полный путь|В Windows: r"C:\\..." или /', 'from pathlib import Path\np = Path(__file__).parent / "data.csv"'],
    [/PermissionError|Access is denied/i, 'Нет доступа к файлу', 'Файл открыт в другой программе (например, Excel) или нет права записи в папку.', 'Закрыть файл в других программах|Сохранить в другую папку', ''],
    [/UnicodeDecodeError|UnicodeEncodeError|codec can't (de|en)code/i, 'Проблема с кодировкой (не латиница!)',
      'Файл или текст в другой кодировке, чем предположил Python. В Windows это часто случается с ивритом и русским.', 'Открывать файлы с encoding="utf-8"|Для файла из старого Excel попробовать "cp1255"|В консоли Windows: set PYTHONIOENCODING=utf-8', 'open("data.txt", encoding="utf-8")'],
    [/JSONDecodeError/i, 'Некорректный JSON', 'Текст, который вы пытались прочитать как JSON, повреждён или вовсе пуст (например, сервер вернул ошибку).', 'Вывести текст перед json.loads|Вставить его в форматировщик JSON', 'print(resp.status_code, resp.text[:200])', ['/kelim/tichnut/json/ru/', 'Форматировщик JSON – показывает, где ошибка']],
    [/RecursionError|maximum recursion depth/i, 'Функция вызывает себя без конца', 'В рекурсии нет условия остановки или оно никогда не выполняется.', 'Проверить условие остановки|Подумать о цикле вместо рекурсии', 'def f(n):\n    if n <= 0:\n        return 0   # условие остановки\n    return n + f(n - 1)']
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
    if (w) html += '<p class="sh-where">📍 Место в вашем коде: <b dir="ltr">' + esc(w[1].split(/[\\/]/).pop()) + '</b>, строка <b>' + w[2] + '</b>' + (w[3] && w[3] !== '<module>' ? ', в функции <b dir="ltr">' + esc(w[3]) + '</b>' : '') + '</p>';
    if (ll) html += '<p class="sh-last" dir="ltr">' + esc(ll) + '</p>';
    if (!hits.length) {
      html += '<div class="sh-card"><h3>Эту ошибку я не распознал</h3><p>Главный совет: прочитайте последнюю строку ошибки (она выше) и строку вашего кода, отмеченную 📍. Если всё равно непонятно – поищите последнюю строку в Google в кавычках.</p></div>';
    }
    hits.forEach(function (d) {
      html += '<div class="sh-card"><h3>' + d[1] + '</h3><p>' + d[2] + '</p><h4>Что проверить</h4><ol>' +
        d[3].split('|').map(function (s) { return '<li>' + bidi(s) + '</li>'; }).join('') + '</ol>' +
        (d[4] ? '<h4>Пример</h4><pre dir="ltr">' + esc(d[4]) + '</pre>' : '') +
        (d[5] ? '<a class="btn btn-line btn-sm" href="' + d[5][0] + '">' + d[5][1] + ' →</a>' : '') + '</div>';
    });
    box.innerHTML = html;
    var sum = hits.length ? hits.map(function (d) { return d[1] + '\n' + d[3].split('|').map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'); }).join('\n\n') : '';
    T.wa($('sh-wa'), (ll ? ll + '\n\n' : '') + sum + '\n\nОбъяснение на русском: https://hakelim.com/kelim/tichnut/shgiot/ru/');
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
