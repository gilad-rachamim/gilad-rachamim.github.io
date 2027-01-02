// מחולל פקודות ל-GPU: בוחרים מה רוצים לעשות (nvidia-smi, Docker, PyTorch, nvcc), ממלאים פרטים,
// ומקבלים פקודה מדויקת ל-Linux או ל-Windows עם הסבר בעברית לכל חלק בה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_pkudot', $ = function (id) { return document.getElementById(id); };
  var F = {
    gpu: ['Número de la tarjeta', 'number', '0'], n: ['Intervalo en segundos', 'number', '2'], script: ['Nombre del archivo', 'text', 'train.py'],
    file: ['Archivo de salida', 'text', 'gpu_log.csv'], w: ['Potencia máxima (vatios)', 'number', '250'], pid: ['Número del proceso (PID)', 'number', '12345'],
    cu: ['Versión de CUDA', 'select', '124', [['118', 'CUDA 11.8'], ['121', 'CUDA 12.1'], ['124', 'CUDA 12.4'], ['126', 'CUDA 12.6'], ['128', 'CUDA 12.8 (RTX 50)']]],
    cc: ['Generación de la tarjeta', 'select', '89', [['75', '7.5 – RTX 20, T4'], ['80', '8.0 – A100'], ['86', '8.6 – RTX 30'], ['89', '8.9 – RTX 40, L4'], ['90', '9.0 – H100'], ['120', '12.0 – RTX 50']]],
    src: ['Archivo CUDA', 'text', 'kernel.cu'], out: ['Nombre del programa', 'text', 'kernel'], model: ['Modelo', 'text', 'Qwen/Qwen2.5-7B-Instruct'],
    port: ['Puerto', 'number', '8000']
  };
  // c=קבוצה, t=כותרת, f=שדות, x(p,win)=הפקודה, e=[[חלק, הסבר]], warn=אזהרה, lin=רק Linux
  var R = [
    { c: 'nvidia-smi', t: 'Estado actual de la tarjeta', f: [], x: function () { return 'nvidia-smi'; },
      e: [['nvidia-smi', 'Muestra todas las tarjetas: nombre, temperatura, potencia, memoria usada, porcentaje de uso y qué se está ejecutando en ellas. Viene con el controlador de NVIDIA.']] },
    { c: 'nvidia-smi', t: 'Monitoreo en vivo, actualizado continuamente', f: ['n'], x: function (p, win) { return win ? 'nvidia-smi -l ' + p.n : 'watch -n ' + p.n + ' nvidia-smi'; },
      e: [['watch -n N', 'En Linux: repite el comando cada N segundos y limpia la pantalla. Se sale con Ctrl+C.'], ['-l N', 'En Windows: nvidia-smi se repite solo cada N segundos (bucle).']] },
    { c: 'nvidia-smi', t: 'Quién está usando la memoria de la tarjeta', f: [], x: function () { return 'nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv'; },
      e: [['--query-compute-apps', 'Lista de los procesos que usan la tarjeta en este momento.'], ['pid,process_name,used_memory', 'Qué columnas mostrar: número de proceso, nombre y memoria usada.'], ['--format=csv', 'Salida en forma de tabla simple, fácil de copiar a Excel.']] },
    { c: 'nvidia-smi', t: 'Guardar un registro de uso y temperatura', f: ['n', 'file'],
      x: function (p) { return 'nvidia-smi --query-gpu=timestamp,name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw --format=csv -l ' + p.n + ' > ' + p.file; },
      e: [['--query-gpu=...', 'Qué datos guardar: hora, nombre, porcentaje de uso, memoria, temperatura y potencia.'], ['-l N', 'Una línea nueva cada N segundos.'], ['> file', 'Guarda en un archivo en lugar de mostrarlo en pantalla. Se detiene con Ctrl+C y se abre el archivo en Excel.']] },
    { c: 'nvidia-smi', t: 'Qué controlador, qué CUDA y qué generación de tarjeta tengo', f: [],
      x: function () { return 'nvidia-smi --query-gpu=name,driver_version,compute_cap,memory.total --format=csv\nnvcc --version'; },
      e: [['driver_version', 'Versión del controlador. El encabezado de nvidia-smi muestra también «CUDA Version»: es la versión máxima que admite el controlador.'], ['compute_cap', 'Generación de la tarjeta (Compute Capability), por ejemplo 8.9. En controladores antiguos este campo no existe.'], ['nvcc --version', 'Versión del CUDA Toolkit instalada para compilar. Puede ser distinta de la del controlador, y es normal.']] },
    { c: 'nvidia-smi', t: 'Limitar la potencia (menos calor y ruido)', f: ['gpu', 'w'], lin: false,
      x: function (p, win) { return (win ? '' : 'sudo ') + 'nvidia-smi -i ' + p.gpu + ' -pl ' + p.w; },
      e: [['sudo', 'En Linux se necesitan permisos de administrador. En Windows: abra la terminal «como administrador».'], ['-i N', 'En qué tarjeta (0 es la primera).'], ['-pl W', 'Power Limit en vatios. Debe estar dentro del rango permitido por la tarjeta: nvidia-smi -q -d POWER muestra el rango.']],
      warn: 'Cambia un ajuste de la tarjeta hasta que se reinicie. Muchas tarjetas GeForce no permiten modificarlo.' },
    { c: 'nvidia-smi', t: 'Cerrar un proceso trabado en la tarjeta', f: ['pid'],
      x: function (p, win) { return win ? 'taskkill /F /PID ' + p.pid : 'kill -9 ' + p.pid; },
      e: [['PID', 'El número se toma de la tabla de nvidia-smi o de «Quién está usando la memoria de la tarjeta».'], ['kill -9 / taskkill /F', 'Cierra el proceso de inmediato, sin guardar. La memoria de la tarjeta queda libre.']],
      warn: 'El trabajo no guardado de ese proceso se perderá. Verifique dos veces que sea el número correcto.' },
    { c: 'PyTorch', t: '¿PyTorch detecta la tarjeta?', f: [],
      x: function (p, win) { return 'python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'no GPU\')"'; },
      e: [['torch.version.cuda', 'Con qué versión de CUDA se compiló PyTorch. None significa que se instaló una versión solo para procesador.'], ['torch.cuda.is_available()', 'True si todo funciona. False: el problema es el controlador o la instalación.'], ['get_device_name(0)', 'Nombre de la primera tarjeta.']] },
    { c: 'PyTorch', t: 'Instalar PyTorch con soporte para la tarjeta', f: ['cu'],
      x: function (p) { return 'python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu' + p.cu; },
      e: [['python -m pip', 'Asegura que la instalación vaya al Python que ejecuta el código y no a otro.'], ['--index-url .../cuXXX', 'Descarga la versión compilada con CUDA. Sin esto, en Windows se obtiene la versión solo para procesador.'], ['cuXXX', 'Debe ser igual o menor que «CUDA Version» en el encabezado de nvidia-smi. No todas las versiones de CUDA existen para todas las versiones de PyTorch: verifique en pytorch.org.']] },
    { c: 'PyTorch', t: 'Ejecutar solo en una tarjeta específica', f: ['gpu', 'script'],
      x: function (p, win) { return win ? '$env:CUDA_VISIBLE_DEVICES="' + p.gpu + '"; python ' + p.script : 'CUDA_VISIBLE_DEVICES=' + p.gpu + ' python ' + p.script; },
      e: [['CUDA_VISIBLE_DEVICES', 'Variable de entorno que oculta las demás tarjetas. El programa solo verá lo indicado, y para él será cuda:0.'], ['$env:...', 'En PowerShell de Windows así se define una variable de entorno.']] },
    { c: 'Docker', t: 'Comprobar que Docker detecta la tarjeta', f: [],
      x: function () { return 'docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi'; },
      e: [['--rm', 'Elimina el contenedor cuando termina.'], ['--gpus all', 'Entrega todas las tarjetas al contenedor. Requiere NVIDIA Container Toolkit (en Linux) o Docker Desktop con WSL2 (en Windows).'], ['nvidia/cuda:...-base', 'Imagen oficial pequeña de NVIDIA. Si ve la tabla de nvidia-smi, todo está conectado.']] },
    { c: 'Docker', t: 'Ejecutar código PyTorch en un contenedor', f: ['gpu', 'script'],
      x: function (p, win) {
        var g = p.gpu === 'all' ? '--gpus all' : '--gpus \'"device=' + p.gpu + '"\'';
        return 'docker run --rm -it ' + g + ' --shm-size=8g -v "' + (win ? '${PWD}' : '$(pwd)') + '":/work -w /work pytorch/pytorch:2.4.1-cuda12.4-cudnn9-runtime python ' + p.script;
      },
      e: [['--gpus \'"device=N"\'', 'Una sola tarjeta específica (las comillas dobles dentro de las simples son importantes). Escriba all en lugar del número de tarjeta para entregarlas todas.'], ['--shm-size=8g', 'Más memoria compartida. Sin ella, un DataLoader con num_workers falla.'], ['-v ...:/work', 'Monta la carpeta actual dentro del contenedor, para que los archivos y resultados queden en su equipo.'], ['-w /work', 'Comenzar desde esa carpeta.']] },
    { c: 'Docker', t: 'Servidor de modelo de lenguaje (vLLM) con API', f: ['model', 'port'],
      x: function (p) { return 'docker run --rm --gpus all --ipc=host -p ' + p.port + ':8000 -v ~/.cache/huggingface:/root/.cache/huggingface vllm/vllm-openai:latest --model ' + p.model; },
      e: [['--ipc=host', 'Memoria compartida del equipo: vLLM la necesita.'], ['-p PORT:8000', 'Abre el servidor en http://localhost:PORT. La API es igual a la de OpenAI.'], ['-v ~/.cache/huggingface', 'Conserva el modelo descargado para que no se vuelva a descargar en cada ejecución.'], ['--model', 'Nombre del modelo en Hugging Face. Compruebe en la calculadora de VRAM que quepa en la tarjeta.']] },
    { c: 'nvcc', t: 'Compilar un archivo CUDA', f: ['src', 'out', 'cc'],
      x: function (p, win) { return 'nvcc -O3 -arch=sm_' + p.cc + ' ' + p.src + ' -o ' + p.out + (win ? '.exe' : '') + '\n' + (win ? '.\\' : './') + p.out + (win ? '.exe' : ''); },
      e: [['nvcc', 'El compilador de NVIDIA. Viene con el CUDA Toolkit.'], ['-O3', 'Optimización máxima.'], ['-arch=sm_XX', 'Compila para la generación de su tarjeta. Generación equivocada = «no kernel image is available».'], ['-o', 'Nombre del archivo que se creará. La segunda línea lo ejecuta.']] },
    { c: 'nvcc', t: 'Medir un kernel (Nsight Compute)', f: ['out'],
      x: function (p, win) { return 'ncu --set full -o report ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['ncu', 'Nsight Compute: mide cada kernel (occupancy, ancho de banda, dónde está el cuello de botella).'], ['--set full', 'Todas las métricas (más lento, más detallado).'], ['-o report', 'Guarda report.ncu-rep, que se abre en la aplicación gráfica de Nsight Compute.']] },
    { c: 'nvcc', t: 'Línea de tiempo de todo el programa (Nsight Systems)', f: ['script'],
      x: function (p) { return 'nsys profile -o timeline --trace=cuda,nvtx python ' + p.script; },
      e: [['nsys profile', 'Nsight Systems: en una línea de tiempo se ve cuándo trabaja la CPU, cuándo trabaja la GPU y cuándo se esperan las copias.'], ['--trace=cuda,nvtx', 'Qué rastrear: las llamadas a CUDA y sus marcadores en el código.'], ['-o timeline', 'Guarda timeline.nsys-rep, para abrirlo en la aplicación gráfica.']] },
    { c: 'nvcc', t: 'Encontrar un acceso ilegal a memoria', f: ['out'],
      x: function (p, win) { return 'compute-sanitizer ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['compute-sanitizer', 'Ejecuta el programa y revisa cada acceso a la memoria de la tarjeta. Muestra en qué kernel y en qué hilo hubo un acceso fuera de límites. Lento, pero ahorra horas.']] }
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
    }).join('') || '<li class="cat">Sin resultados. Pruebe con otra palabra.</li>';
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
    T.wa($('pk-wa'), r.t + ':\n\n' + cmd + '\n\nExplicación de cada parte: https://hakelim.com/kelim/tichnut/pkudot/es/');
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
    try { navigator.clipboard.writeText($('pk-cmd').textContent); $('pk-copy').textContent = 'Copiado ✓'; setTimeout(function () { $('pk-copy').textContent = 'Copiar'; }, 1500); } catch (e) {}
    T.used('tichnut_pkudot', 'copy');
  });
  $('pk-wa').addEventListener('click', function () { T.used('tichnut_pkudot', 'wa'); });
  $('pk-win').checked = !!st.win; $('pk-lin').checked = !st.win;
  if (!R[st.i]) st.i = 0;
  pick(st.i);
})();
