// מחולל פקודות ל-GPU: בוחרים מה רוצים לעשות (nvidia-smi, Docker, PyTorch, nvcc), ממלאים פרטים,
// ומקבלים פקודה מדויקת ל-Linux או ל-Windows עם הסבר בעברית לכל חלק בה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_pkudot', $ = function (id) { return document.getElementById(id); };
  var F = {
    gpu: ['Номер видеокарты', 'number', '0'], n: ['Интервал, секунд', 'number', '2'], script: ['Имя файла', 'text', 'train.py'],
    file: ['Выходной файл', 'text', 'gpu_log.csv'], w: ['Максимальная мощность (ватт)', 'number', '250'], pid: ['Номер процесса (PID)', 'number', '12345'],
    cu: ['Версия CUDA', 'select', '124', [['118', 'CUDA 11.8'], ['121', 'CUDA 12.1'], ['124', 'CUDA 12.4'], ['126', 'CUDA 12.6'], ['128', 'CUDA 12.8 (RTX 50)']]],
    cc: ['Поколение видеокарты', 'select', '89', [['75', '7.5 – RTX 20, T4'], ['80', '8.0 – A100'], ['86', '8.6 – RTX 30'], ['89', '8.9 – RTX 40, L4'], ['90', '9.0 – H100'], ['120', '12.0 – RTX 50']]],
    src: ['Файл CUDA', 'text', 'kernel.cu'], out: ['Имя программы', 'text', 'kernel'], model: ['Модель', 'text', 'Qwen/Qwen2.5-7B-Instruct'],
    port: ['Порт', 'number', '8000']
  };
  // c=קבוצה, t=כותרת, f=שדות, x(p,win)=הפקודה, e=[[חלק, הסבר]], warn=אזהרה, lin=רק Linux
  var R = [
    { c: 'nvidia-smi', t: 'В каком состоянии карта сейчас', f: [], x: function () { return 'nvidia-smi'; },
      e: [['nvidia-smi', 'Показывает все карты: название, температуру, мощность, занятую память, загрузку в процентах и кто на них работает. Устанавливается вместе с драйвером NVIDIA.']] },
    { c: 'nvidia-smi', t: 'Живой мониторинг с обновлением', f: ['n'], x: function (p, win) { return win ? 'nvidia-smi -l ' + p.n : 'watch -n ' + p.n + ' nvidia-smi'; },
      e: [['watch -n N', 'В Linux: запускает команду заново каждые N секунд и очищает экран. Выход – Ctrl+C.'], ['-l N', 'В Windows: сама nvidia-smi повторяется каждые N секунд (loop).']] },
    { c: 'nvidia-smi', t: 'Кто занимает память видеокарты', f: [], x: function () { return 'nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv'; },
      e: [['--query-compute-apps', 'Список процессов, которые сейчас используют карту.'], ['pid,process_name,used_memory', 'Какие столбцы показывать: номер процесса, имя и объём памяти.'], ['--format=csv', 'Вывод в виде простой таблицы, удобно копировать в Excel.']] },
    { c: 'nvidia-smi', t: 'Сохранить журнал загрузки и температуры', f: ['n', 'file'],
      x: function (p) { return 'nvidia-smi --query-gpu=timestamp,name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw --format=csv -l ' + p.n + ' > ' + p.file; },
      e: [['--query-gpu=...', 'Какие данные записывать: время, название, загрузку, память, температуру и мощность.'], ['-l N', 'Новая строка каждые N секунд.'], ['> file', 'Сохраняет в файл вместо вывода на экран. Остановить – Ctrl+C, открыть – в Excel.']] },
    { c: 'nvidia-smi', t: 'Какие у меня драйвер, CUDA и поколение карты', f: [],
      x: function () { return 'nvidia-smi --query-gpu=name,driver_version,compute_cap,memory.total --format=csv\nnvcc --version'; },
      e: [['driver_version', 'Версия драйвера. В шапке обычного вывода nvidia-smi есть ещё «CUDA Version» – это максимальная версия, которую поддерживает драйвер.'], ['compute_cap', 'Поколение карты (Compute Capability), например 8.9. В старых драйверах этого поля нет.'], ['nvcc --version', 'Версия CUDA Toolkit, установленная для компиляции. Может отличаться от версии драйвера, и это нормально.']] },
    { c: 'nvidia-smi', t: 'Ограничить мощность (меньше нагрева и шума)', f: ['gpu', 'w'], lin: false,
      x: function (p, win) { return (win ? '' : 'sudo ') + 'nvidia-smi -i ' + p.gpu + ' -pl ' + p.w; },
      e: [['sudo', 'В Linux нужны права администратора. В Windows: открыть терминал «от имени администратора».'], ['-i N', 'На какой карте (0 – первая).'], ['-pl W', 'Power Limit в ваттах. Должен быть в диапазоне, который разрешает карта – nvidia-smi -q -d POWER показывает этот диапазон.']],
      warn: 'Меняет настройку карты до перезагрузки. Многие карты GeForce не позволяют её изменить.' },
    { c: 'nvidia-smi', t: 'Завершить процесс, зависший на видеокарте', f: ['pid'],
      x: function (p, win) { return win ? 'taskkill /F /PID ' + p.pid : 'kill -9 ' + p.pid; },
      e: [['PID', 'Номер берут из таблицы nvidia-smi или из раздела «Кто занимает память видеокарты».'], ['kill -9 / taskkill /F', 'Сразу завершает процесс без сохранения. Память карты освобождается.']],
      warn: 'Несохранённая работа этого процесса пропадёт. Дважды проверьте, что номер правильный.' },
    { c: 'PyTorch', t: 'Видит ли PyTorch видеокарту', f: [],
      x: function (p, win) { return 'python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'no GPU\')"'; },
      e: [['torch.version.cuda', 'С какой версией CUDA собран PyTorch. None означает, что установлена только версия для CPU.'], ['torch.cuda.is_available()', 'True, если всё работает. False – проблема в драйвере или установке.'], ['get_device_name(0)', 'Название первой карты.']] },
    { c: 'PyTorch', t: 'Установить PyTorch с поддержкой видеокарты', f: ['cu'],
      x: function (p) { return 'python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu' + p.cu; },
      e: [['python -m pip', 'Гарантирует, что установка идёт в тот Python, который запускает код, а не в другой.'], ['--index-url .../cuXXX', 'Загружает версию, собранную с CUDA. Без этого в Windows получите версию для CPU.'], ['cuXXX', 'Должна быть равна или ниже «CUDA Version» из шапки nvidia-smi. Не каждая версия CUDA есть для каждой версии PyTorch – проверьте на pytorch.org.']] },
    { c: 'PyTorch', t: 'Запустить только на определённой карте', f: ['gpu', 'script'],
      x: function (p, win) { return win ? '$env:CUDA_VISIBLE_DEVICES="' + p.gpu + '"; python ' + p.script : 'CUDA_VISIBLE_DEVICES=' + p.gpu + ' python ' + p.script; },
      e: [['CUDA_VISIBLE_DEVICES', 'Переменная окружения, скрывающая остальные карты. Программа увидит только указанную, и для неё она будет cuda:0.'], ['$env:...', 'Так задают переменную окружения в PowerShell в Windows.']] },
    { c: 'Docker', t: 'Проверить, что Docker видит карту', f: [],
      x: function () { return 'docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi'; },
      e: [['--rm', 'Удалить контейнер после завершения.'], ['--gpus all', 'Отдать контейнеру все карты. Требуется NVIDIA Container Toolkit (в Linux) или Docker Desktop с WSL2 (в Windows).'], ['nvidia/cuda:...-base', 'Небольшой официальный образ NVIDIA. Если видите таблицу nvidia-smi – всё подключено.']] },
    { c: 'Docker', t: 'Запустить код PyTorch в контейнере', f: ['gpu', 'script'],
      x: function (p, win) {
        var g = p.gpu === 'all' ? '--gpus all' : '--gpus \'"device=' + p.gpu + '"\'';
        return 'docker run --rm -it ' + g + ' --shm-size=8g -v "' + (win ? '${PWD}' : '$(pwd)') + '":/work -w /work pytorch/pytorch:2.4.1-cuda12.4-cudnn9-runtime python ' + p.script;
      },
      e: [['--gpus \'"device=N"\'', 'Только определённая карта (двойные кавычки внутри одинарных важны). Введите all в поле номера карты, чтобы отдать все.'], ['--shm-size=8g', 'Больше общей памяти. Без неё DataLoader с num_workers падает.'], ['-v ...:/work', 'Подключает вашу текущую папку внутрь контейнера, чтобы файлы и результаты оставались у вас.'], ['-w /work', 'Начинать работу из этой папки.']] },
    { c: 'Docker', t: 'Сервер языковой модели (vLLM) с API', f: ['model', 'port'],
      x: function (p) { return 'docker run --rm --gpus all --ipc=host -p ' + p.port + ':8000 -v ~/.cache/huggingface:/root/.cache/huggingface vllm/vllm-openai:latest --model ' + p.model; },
      e: [['--ipc=host', 'Общая память с компьютером – она нужна vLLM.'], ['-p PORT:8000', 'Открыть сервер по адресу http://localhost:PORT. API такой же, как у OpenAI.'], ['-v ~/.cache/huggingface', 'Сохранять скачанную модель, чтобы она не загружалась заново при каждом запуске.'], ['--model', 'Название модели с Hugging Face. Проверьте в калькуляторе VRAM, что она помещается в видеокарту.']] },
    { c: 'nvcc', t: 'Скомпилировать файл CUDA', f: ['src', 'out', 'cc'],
      x: function (p, win) { return 'nvcc -O3 -arch=sm_' + p.cc + ' ' + p.src + ' -o ' + p.out + (win ? '.exe' : '') + '\n' + (win ? '.\\' : './') + p.out + (win ? '.exe' : ''); },
      e: [['nvcc', 'Компилятор NVIDIA. Устанавливается вместе с CUDA Toolkit.'], ['-O3', 'Полная оптимизация.'], ['-arch=sm_XX', 'Собрать под поколение вашей карты. Неверное поколение = "no kernel image is available".'], ['-o', 'Имя создаваемого файла. Вторая строка запускает его.']] },
    { c: 'nvcc', t: 'Профилировать ядро (Nsight Compute)', f: ['out'],
      x: function (p, win) { return 'ncu --set full -o report ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['ncu', 'Nsight Compute – измеряет каждое ядро (kernel): occupancy, пропускную способность, где узкое место.'], ['--set full', 'Все метрики (медленнее и подробнее).'], ['-o report', 'Сохраняет report.ncu-rep, который открывается в графической программе Nsight Compute.']] },
    { c: 'nvcc', t: 'Временная шкала всей программы (Nsight Systems)', f: ['script'],
      x: function (p) { return 'nsys profile -o timeline --trace=cuda,nvtx python ' + p.script; },
      e: [['nsys profile', 'Nsight Systems – на временной шкале видно, когда работает CPU, когда GPU и когда ждут копирования.'], ['--trace=cuda,nvtx', 'Что отслеживать: вызовы CUDA и ваши метки в коде.'], ['-o timeline', 'Сохраняет timeline.nsys-rep для открытия в графической программе.']] },
    { c: 'nvcc', t: 'Найти недопустимый доступ к памяти', f: ['out'],
      x: function (p, win) { return 'compute-sanitizer ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['compute-sanitizer', 'Запускает программу и проверяет каждое обращение к памяти видеокарты. Показывает, в каком ядре (kernel) и в каком потоке был выход за границы. Медленно, но экономит часы.']] }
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
    }).join('') || '<li class="cat">Ничего не найдено. Попробуйте другое слово.</li>';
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
    T.wa($('pk-wa'), r.t + ':\n\n' + cmd + '\n\nОбъяснение каждой части: https://hakelim.com/kelim/tichnut/pkudot/ru/');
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
    try { navigator.clipboard.writeText($('pk-cmd').textContent); $('pk-copy').textContent = 'Скопировано ✓'; setTimeout(function () { $('pk-copy').textContent = 'Скопировать'; }, 1500); } catch (e) {}
    T.used('tichnut_pkudot', 'copy');
  });
  $('pk-wa').addEventListener('click', function () { T.used('tichnut_pkudot', 'wa'); });
  $('pk-win').checked = !!st.win; $('pk-lin').checked = !st.win;
  if (!R[st.i]) st.i = 0;
  pick(st.i);
})();
