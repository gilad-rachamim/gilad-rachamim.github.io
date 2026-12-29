// מסביר שגיאות Python, PyTorch ו-CUDA בעברית: מזהה את השגיאה לפי תבניות, מוצא באיזה קובץ ושורה, ומסביר מה לבדוק.
// הכול רץ בדפדפן מתוך מילון קבוע – שום דבר לא נשלח לשרת ולא ל-AI.
(function () {
  var T = window.TICHNUT, $ = function (id) { return document.getElementById(id); };
  // [תבנית, כותרת, מה קרה, מה לבדוק (מופרד ב-|), דוגמת תיקון, קישור לכלי]
  var D = [
    // ---- CUDA / PyTorch ----
    [/CUDA out of memory|OutOfMemoryError|cudaErrorMemoryAllocation|CUBLAS_STATUS_ALLOC_FAILED/i, 'Se agotó la memoria de la tarjeta gráfica (VRAM)',
      'El programa le pidió a la tarjeta más memoria de la que tiene libre. Pasa cuando el modelo, el batch o el contexto son demasiado grandes, o cuando otro proceso ya está ocupando la memoria.',
      'Reducir el batch size (por ejemplo, a la mitad)|Cargar el modelo con menor precisión: FP16, 8-bit o 4-bit|Ejecutar nvidia-smi y revisar si otro proceso está ocupando la memoria|En inferencia (no en entrenamiento), envolver con torch.no_grad()|Acortar la longitud del contexto (max_length)',
      'with torch.no_grad():\n    out = model(x)\ntorch.cuda.empty_cache()', ['/kelim/tichnut/vram/', 'Calculadora de VRAM: cuánta memoria hace falta']],
    [/device-side assert triggered/i, 'Falló una aserción dentro de la tarjeta (device-side assert)',
      'Algo falló en el código que se ejecuta en la GPU. Casi siempre es un índice fuera de rango, por ejemplo una etiqueta (label) mayor que el número de clases, o un token que no está en el vocabulario.',
      'Verificar que todos los labels estén entre 0 y el número de clases menos 1|Volver a ejecutar con CUDA_LAUNCH_BLOCKING=1 para ver la línea real|Ejecutar una vez en CPU: allí el error es más claro|Después de este error hay que reiniciar el programa (o el kernel del notebook)',
      'import os\nos.environ["CUDA_LAUNCH_BLOCKING"] = "1"  # antes de import torch\nprint(labels.min(), labels.max(), num_classes)'],
    [/Expected all tensors to be on the same device|found at least two devices/i, 'Tensores en dispositivos distintos (CPU y GPU)',
      'Intentó calcular entre un tensor que está en la tarjeta gráfica (cuda) y otro que está en el procesador (cpu). Deben estar en el mismo lugar.',
      'Mover el modelo y la entrada al mismo device|Buscar un tensor creado en el código sin device=|Revisar con print(x.device, next(model.parameters()).device)',
      'device = "cuda" if torch.cuda.is_available() else "cpu"\nmodel = model.to(device)\nx = x.to(device)'],
    [/shapes cannot be multiplied|size mismatch|mat1 and mat2/i, 'Las dimensiones de los tensores no coinciden',
      'En una multiplicación de matrices, el número de columnas de la primera debe ser igual al número de filas de la segunda. Por lo general, la capa espera un tamaño de entrada distinto del que recibe.',
      'Mostrar x.shape antes de la capa que falla|Revisar in_features de la capa Linear|Después de un Conv a veces se olvida el flatten|Si pasa al cargar los pesos: el modelo no está construido exactamente como el que los guardó',
      'print(x.shape)          # por ejemplo [32, 512]\nself.fc = nn.Linear(512, 10)  # in_features = 512'],
    [/Torch not compiled with CUDA enabled|no CUDA GPUs are available|Found no NVIDIA driver|CUDA driver version is insufficient|cuda\.is_available\(\)\s*(==|returns?|is)\s*False/i, 'PyTorch no ve la tarjeta gráfica',
      'O se instaló una versión de PyTorch sin soporte para CUDA (versión CPU), o el controlador de NVIDIA es antiguo o no está.',
      'Ejecutar nvidia-smi: si no funciona, el problema es el controlador|Reinstalar PyTorch con el comando que corresponde a su versión de CUDA, desde pytorch.org|Revisar python -c "import torch; print(torch.version.cuda)": None significa versión CPU|Actualizar el controlador de NVIDIA',
      'pip uninstall torch\npip install torch --index-url https://download.pytorch.org/whl/cu124'],
    [/no kernel image is available|sm_\d+ is not compatible|unsupported gpu architecture/i, 'El código no se compiló para la generación de su tarjeta',
      'La biblioteca se compiló para otra Compute Capability. Pasa con una tarjeta muy nueva (por ejemplo RTX 50) y una versión antigua de PyTorch, o con una tarjeta muy antigua que ya no tiene soporte.',
      'Actualizar PyTorch a una versión reciente que admita la tarjeta|Revisar la Compute Capability de la tarjeta|Al compilar con nvcc, añadir el -arch=sm_XX que corresponde',
      'nvcc -arch=sm_89 kernel.cu -o kernel   # 8.9 = RTX 40', ['/kelim/tichnut/gpu/', 'Comparación de tarjetas: la CC de cada una']],
    [/illegal memory access|misaligned address|unspecified launch failure/i, 'Acceso ilegal a la memoria de la tarjeta',
      'El código que se ejecuta en la GPU intentó leer o escribir fuera de la memoria que se le asignó. En un kernel escrito por usted, suele ser un índice que no se comparó con el tamaño.',
      'En el kernel: if (i < n) antes de cada acceso al arreglo|Ejecutar compute-sanitizer ./program para encontrar la línea|Ejecutar con CUDA_LAUNCH_BLOCKING=1',
      '__global__ void add(float* a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) a[i] += 1.0f;\n}'],
    [/too many resources requested for launch/i, 'El kernel pide demasiados recursos',
      'El tamaño del bloque multiplicado por el número de registros por hilo supera lo que el SM puede ofrecer.',
      'Reducir el número de hilos por bloque (por ejemplo, 256 en vez de 1024)|Limitar los registros con __launch_bounds__ o -maxrregcount',
      '__global__ void __launch_bounds__(256) myKernel(...)', ['/kelim/tichnut/occupancy/', 'Calculadora de occupancy: cuántos recursos hay disponibles']],
    [/invalid device ordinal/i, 'Número de tarjeta que no existe',
      'Pidió una tarjeta (por ejemplo cuda:1) que no existe en el equipo, o CUDA_VISIBLE_DEVICES la oculta.',
      'Ejecutar nvidia-smi para ver cuántas tarjetas hay|Revisar CUDA_VISIBLE_DEVICES|Usar cuda:0 si hay una sola tarjeta', 'print(torch.cuda.device_count())'],
    [/CUDNN_STATUS|cuDNN error/i, 'Error en la biblioteca cuDNN',
      'cuDNN es la biblioteca de NVIDIA para redes neuronales. Casi siempre en realidad es un problema de memoria o versiones incompatibles.',
      'Probar primero con un batch más pequeño|Verificar que las versiones de PyTorch y CUDA sean compatibles|Probar torch.backends.cudnn.benchmark = False', 'torch.backends.cudnn.benchmark = False'],
    [/NCCL (error|WARN)|ProcessGroupNCCL/i, 'Error de comunicación entre tarjetas (NCCL)',
      'NCCL conecta varias tarjetas en un entrenamiento distribuido. El error significa que las tarjetas no lograron comunicarse entre sí, o que una de ellas se cayó.',
      'Verificar que todos los procesos se ejecuten con el mismo world_size|Ejecutar con NCCL_DEBUG=INFO para ver más detalles|Revisar si alguno de los procesos se cayó antes con otro error (por ejemplo, de memoria)', 'NCCL_DEBUG=INFO torchrun --nproc_per_node=2 train.py'],
    [/expected scalar type (\w+) but found (\w+)|Input type \(.*\) and weight type \(.*\) should be the same/i, 'Tipos de números incompatibles (dtype)',
      'Una parte del cálculo está en float32 y otra en float16 (o double). PyTorch no los mezcla automáticamente.',
      'Convertir la entrada al mismo dtype que el modelo|Atención: numpy crea float64, hace falta .float()|En entrenamiento FP16, usar torch.autocast',
      'x = x.to(model.dtype)\n# o\nx = torch.from_numpy(arr).float()'],
    [/does not require grad and does not have a grad_fn/i, 'No hay gradiente que calcular',
      'Llamó a backward() sobre un resultado que no está conectado a ningún parámetro entrenable, por ejemplo porque todo se ejecuta dentro de no_grad, o los parámetros están congelados.',
      'Verificar que no haya un torch.no_grad() alrededor del paso de entrenamiento|Revisar requires_grad de los parámetros|No convertir a numpy en medio del cálculo', 'model.train()\nfor p in model.parameters():\n    p.requires_grad = True'],
    [/backward through the graph a second time/i, 'backward dos veces sobre el mismo cálculo',
      'Después de backward(), PyTorch borra el grafo para ahorrar memoria. Usted intentó usarlo de nuevo.',
      'Calcular la loss de nuevo en cada paso|Si de verdad la necesita dos veces: retain_graph=True|Revisar que ninguna variable conserve un resultado de un paso anterior (hace falta .detach())', 'hidden = hidden.detach()'],
    // ---- Python ----
    [/IndentationError|TabError|unexpected indent|unindent does not match/i, 'Problema de sangría (espacios al inicio de la línea)',
      'En Python, los espacios al inicio de la línea son parte del código. Una línea está corrida un espacio, o se mezclaron tabulaciones y espacios.',
      'Revisar la línea del error y la anterior|Usar solo espacios: 4 por nivel|En el editor: «Convertir tabulaciones en espacios»', 'def hello():\n    print("Hola")   # 4 espacios'],
    [/unterminated string|EOL while scanning string|EOF while scanning/i, 'Cadena de texto sin cerrar',
      'Abrió comillas y no las cerró en la misma línea.', 'Buscar una " o una \' sin pareja|Para un texto de varias líneas, usar """ """', 'text = """primera línea\nsegunda línea"""'],
    [/expected ':'/i, 'Faltan los dos puntos (:)',
      'Después de if, for, while, def, class y else, los dos puntos son obligatorios.', 'Revisar el final de la línea que indica el error', 'if x > 5:\n    print(x)'],
    [/unexpected EOF|was never closed|'\(' was never closed/i, 'Paréntesis sin cerrar',
      'Abrió ( o [ o { y no lo cerró. Python solo lo descubre al final, así que a veces la línea que indica el error está después del lugar real.', 'Contar los paréntesis en la línea del error y en las anteriores', 'print(sum([1, 2, 3]))'],
    [/SyntaxError/i, 'Error de sintaxis',
      'Python no logra leer la línea. Por lo general falta un signo, sobra uno o hay una palabra fuera de lugar.',
      'Mirar la flecha ^ que marca el lugar|Revisar la línea anterior|Revisar = frente a == en las condiciones|Comillas «inteligentes» copiadas desde Word', ''],
    [/ModuleNotFoundError|No module named/i, 'Biblioteca no instalada',
      'El import busca una biblioteca que no existe en el entorno de Python que ejecuta el código.',
      'Instalar: pip install <nombre>|Verificar que pip y python sean del mismo entorno (python -m pip install)|A veces el paquete tiene otro nombre: cv2 → opencv-python, sklearn → scikit-learn, PIL → pillow',
      'python -m pip install opencv-python'],
    [/ImportError: cannot import name/i, 'Ese nombre no existe en la biblioteca',
      'La biblioteca está instalada, pero el nombre que pidió no está en ella: casi siempre porque la versión es muy antigua o muy nueva, o porque un archivo suyo se llama igual que la biblioteca.',
      'Revisar la versión: pip show <nombre>|Asegurarse de que en la carpeta no haya un archivo llamado torch.py / numpy.py|Consultar la documentación de la versión instalada', 'pip show transformers'],
    [/'NoneType' object (has no attribute|is not subscriptable)/i, 'Variable vacía (None)',
      'Esperaba que una variable tuviera algo, pero vale None. Por lo general es una función que no devuelve nada (olvidó el return), o una búsqueda que no encontró nada.',
      'Verificar que la función tenga un return|list.sort() y append devuelven None: no asigne su resultado|Mostrar la variable antes de la línea que falla', 'nums.sort()      # correcto\n# nums = nums.sort()  # mal: nums pasa a ser None'],
    [/AttributeError/i, 'Este objeto no tiene ese atributo',
      'Intentó usar un .algo que no existe en el objeto: un error de escritura, o la variable no es del tipo que usted pensaba.',
      'Revisar la ortografía (mayúsculas y minúsculas)|print(type(x)) para ver qué es en realidad|dir(x) muestra todos los atributos', 'print(type(x))\nprint(dir(x))'],
    [/NameError/i, 'Nombre no definido',
      'Usó una variable o función que todavía no está definida: un error de escritura, o la definición está después del uso.',
      'Revisar la ortografía|Asegurarse de que la definición esté más arriba|En un notebook: ejecutar primero la celda que la define|No olvidar el import', ''],
    [/takes \d+ positional arguments? but \d+ (were|was) given|missing \d+ required positional argument/i, 'Número de parámetros incorrecto',
      'Llamó a una función con más o menos valores de los esperados. En un método de clase, muchas veces se olvida self.',
      'Comparar la definición (def) con la llamada|En una clase: el primer parámetro es self', 'class A:\n    def run(self, x):   # ¡self!\n        return x'],
    [/can only concatenate str|unsupported operand type|must be str, not/i, 'Operación entre tipos incompatibles',
      'Por ejemplo, sumar texto y un número. Python no convierte automáticamente.', 'Convertir con str() o int()|Usar una f-string', 'print(f"Hay {n} herramientas")'],
    [/is not callable/i, 'Llamada a algo que no es una función',
      'Puso () después de una variable que no es una función, casi siempre porque sobrescribió el nombre de una función (por ejemplo, list = [...] y luego list()).',
      'Buscar una variable con el nombre de una función integrada: list, str, dict, sum, max|Verificar que no haya escrito x(1) en lugar de x[1]', ''],
    [/is not subscriptable/i, 'Corchetes usados en algo que no es una lista',
      'Escribió x[0] sobre un número, una función o un objeto que no lo admite.', 'print(type(x))|¿Quería escribir x(0)?', ''],
    [/KeyError/i, 'La clave no está en el diccionario',
      'Le pidió al diccionario (dict) una clave que no tiene. Cuidado con las mayúsculas/minúsculas y los espacios.',
      'Mostrar d.keys()|Usar d.get("key"), que devuelve None en vez de fallar|Con pandas: revisar df.columns', 'value = d.get("name", "valor por defecto")'],
    [/IndexError|index out of range|out of bounds/i, 'Índice fuera de rango',
      'Pidió un elemento en una posición que no existe, por ejemplo [5] en una lista de 5 elementos (se cuenta desde 0).',
      'El último elemento es len(x)-1 o x[-1]|Verificar que la lista no esté vacía|En un bucle: range(len(x))', 'if items:\n    last = items[-1]'],
    [/invalid literal for int\(\)|could not convert string to float/i, 'Texto que no se puede convertir en número',
      'Intentó convertir en número un texto como "12a", "" o "3.5" (para int).', 'Mostrar el texto con repr(): a veces hay un espacio o un salto de línea|Usar .strip()|Para un número decimal: float()', 'n = int(text.strip())'],
    [/too many values to unpack|not enough values to unpack/i, 'El número de variables no coincide con el número de valores',
      'En un desempaquetado como a, b = x, el número de variables a la izquierda debe ser igual al número de elementos.', 'Mostrar x|En un bucle sobre un dict hace falta .items()', 'for key, value in d.items():\n    print(key, value)'],
    [/ZeroDivisionError/i, 'División entre cero', 'El denominador vale 0.', 'Verificar antes de dividir|Buscar una lista vacía cuando calcula un promedio', 'avg = total / len(x) if x else 0'],
    [/FileNotFoundError|No such file or directory/i, 'No se encontró el archivo',
      'La ruta no lleva a ningún archivo. Casi siempre el programa se ejecuta desde una carpeta distinta de la que usted pensaba.', 'print(os.getcwd()): desde dónde se ejecuta|Usar una ruta completa|En Windows: r"C:\\..." o /', 'from pathlib import Path\np = Path(__file__).parent / "data.csv"'],
    [/PermissionError|Access is denied/i, 'Sin permiso sobre el archivo', 'El archivo está abierto en otro programa (por ejemplo, Excel), o usted no tiene permiso para escribir en la carpeta.', 'Cerrar el archivo en los demás programas|Guardar en otra carpeta', ''],
    [/UnicodeDecodeError|UnicodeEncodeError|codec can't (de|en)code/i, 'Problema de codificación (¡hebreo!)',
      'El archivo o el texto tiene una codificación distinta de la que Python supuso. Pasa a menudo con el hebreo en Windows.', 'Abrir los archivos con encoding="utf-8"|Para un archivo antiguo de Excel, probar "cp1255"|En la consola de Windows: set PYTHONIOENCODING=utf-8', 'open("data.txt", encoding="utf-8")'],
    [/JSONDecodeError/i, 'JSON no válido', 'El texto que intentó leer como JSON está dañado, o incluso vacío (por ejemplo, un servidor que devolvió un error).', 'Mostrar el texto antes de json.loads|Pegarlo en el formateador JSON', 'print(resp.status_code, resp.text[:200])', ['/kelim/tichnut/json/', 'Formateador JSON: muestra dónde está el error']],
    [/RecursionError|maximum recursion depth/i, 'Función que se llama a sí misma sin fin', 'En la recursión falta una condición de parada, o nunca se cumple.', 'Revisar la condición de parada|Considerar un bucle en lugar de recursión', 'def f(n):\n    if n <= 0:\n        return 0   # condición de parada\n    return n + f(n - 1)']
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
    if (w) html += '<p class="sh-where">📍 Lugar en su código: <b dir="ltr">' + esc(w[1].split(/[\\/]/).pop()) + '</b>, línea <b>' + w[2] + '</b>' + (w[3] && w[3] !== '<module>' ? ', en la función <b dir="ltr">' + esc(w[3]) + '</b>' : '') + '</p>';
    if (ll) html += '<p class="sh-last" dir="ltr">' + esc(ll) + '</p>';
    if (!hits.length) {
      html += '<div class="sh-card"><h3>No reconocí este error</h3><p>El consejo más importante: lea la última línea del error (se muestra arriba) y la línea de su código marcada con 📍. Si aún no queda claro, busque esa última línea en Google, entre comillas.</p></div>';
    }
    hits.forEach(function (d) {
      html += '<div class="sh-card"><h3>' + d[1] + '</h3><p>' + d[2] + '</p><h4>Qué revisar</h4><ol>' +
        d[3].split('|').map(function (s) { return '<li>' + bidi(s) + '</li>'; }).join('') + '</ol>' +
        (d[4] ? '<h4>Ejemplo</h4><pre dir="ltr">' + esc(d[4]) + '</pre>' : '') +
        (d[5] ? '<a class="btn btn-line btn-sm" href="' + d[5][0] + '">' + d[5][1] + ' ←</a>' : '') + '</div>';
    });
    box.innerHTML = html;
    var sum = hits.length ? hits.map(function (d) { return d[1] + '\n' + d[3].split('|').map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'); }).join('\n\n') : '';
    T.wa($('sh-wa'), (ll ? ll + '\n\n' : '') + sum + '\n\nExplicación en español: https://hakelim.com/kelim/tichnut/shgiot/es/');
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
