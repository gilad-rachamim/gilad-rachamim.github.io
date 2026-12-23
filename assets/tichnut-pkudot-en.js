// מחולל פקודות ל-GPU: בוחרים מה רוצים לעשות (nvidia-smi, Docker, PyTorch, nvcc), ממלאים פרטים,
// ומקבלים פקודה מדויקת ל-Linux או ל-Windows עם הסבר בעברית לכל חלק בה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_pkudot', $ = function (id) { return document.getElementById(id); };
  var F = {
    gpu: ['Card number', 'number', '0'], n: ['Every how many seconds', 'number', '2'], script: ['File name', 'text', 'train.py'],
    file: ['Output file', 'text', 'gpu_log.csv'], w: ['Maximum power (watts)', 'number', '250'], pid: ['Process number (PID)', 'number', '12345'],
    cu: ['CUDA version', 'select', '124', [['118', 'CUDA 11.8'], ['121', 'CUDA 12.1'], ['124', 'CUDA 12.4'], ['126', 'CUDA 12.6'], ['128', 'CUDA 12.8 (RTX 50)']]],
    cc: ['Card generation', 'select', '89', [['75', '7.5 – RTX 20, T4'], ['80', '8.0 – A100'], ['86', '8.6 – RTX 30'], ['89', '8.9 – RTX 40, L4'], ['90', '9.0 – H100'], ['120', '12.0 – RTX 50']]],
    src: ['CUDA file', 'text', 'kernel.cu'], out: ['Program name', 'text', 'kernel'], model: ['Model', 'text', 'Qwen/Qwen2.5-7B-Instruct'],
    port: ['Port', 'number', '8000']
  };
  // c=קבוצה, t=כותרת, f=שדות, x(p,win)=הפקודה, e=[[חלק, הסבר]], warn=אזהרה, lin=רק Linux
  var R = [
    { c: 'nvidia-smi', t: 'What is the card doing right now', f: [], x: function () { return 'nvidia-smi'; },
      e: [['nvidia-smi', 'Shows all cards: name, temperature, power, memory in use, utilization, and what is running on them. Comes with the NVIDIA driver.']] },
    { c: 'nvidia-smi', t: 'Live monitoring that updates', f: ['n'], x: function (p, win) { return win ? 'nvidia-smi -l ' + p.n : 'watch -n ' + p.n + ' nvidia-smi'; },
      e: [['watch -n N', 'On Linux: reruns the command every N seconds and clears the screen. Exit with Ctrl+C.'], ['-l N', 'On Windows: nvidia-smi itself repeats every N seconds (loop).']] },
    { c: 'nvidia-smi', t: 'Who is using the card’s memory', f: [], x: function () { return 'nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv'; },
      e: [['--query-compute-apps', 'A list of the processes using the card right now.'], ['pid,process_name,used_memory', 'Which columns to show: process number, name and memory used.'], ['--format=csv', 'Output as a plain table, easy to copy into Excel.']] },
    { c: 'nvidia-smi', t: 'Save a log of usage and temperature', f: ['n', 'file'],
      x: function (p) { return 'nvidia-smi --query-gpu=timestamp,name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw --format=csv -l ' + p.n + ' > ' + p.file; },
      e: [['--query-gpu=...', 'Which data to record: time, name, utilization, memory, temperature and power.'], ['-l N', 'A new row every N seconds.'], ['> file', 'Saves to a file instead of printing to the screen. Stop with Ctrl+C and open in Excel.']] },
    { c: 'nvidia-smi', t: 'Which driver, CUDA and card generation do I have', f: [],
      x: function () { return 'nvidia-smi --query-gpu=name,driver_version,compute_cap,memory.total --format=csv\nnvcc --version'; },
      e: [['driver_version', 'Driver version. The header of plain nvidia-smi also shows "CUDA Version" – the highest version the driver supports.'], ['compute_cap', 'The card generation (Compute Capability), for example 8.9. The field does not exist in old drivers.'], ['nvcc --version', 'The CUDA Toolkit version installed for compiling. It can differ from the driver’s, and that is fine.']] },
    { c: 'nvidia-smi', t: 'Limit power (less heat and noise)', f: ['gpu', 'w'], lin: false,
      x: function (p, win) { return (win ? '' : 'sudo ') + 'nvidia-smi -i ' + p.gpu + ' -pl ' + p.w; },
      e: [['sudo', 'Linux needs administrator rights. On Windows: open the terminal "as administrator".'], ['-i N', 'Which card (0 is the first).'], ['-pl W', 'Power Limit in watts. It must be within the range the card allows – nvidia-smi -q -d POWER shows the range.']],
      warn: 'Changes a card setting until reboot. Many GeForce cards do not allow it.' },
    { c: 'nvidia-smi', t: 'Kill a process stuck on the card', f: ['pid'],
      x: function (p, win) { return win ? 'taskkill /F /PID ' + p.pid : 'kill -9 ' + p.pid; },
      e: [['PID', 'Take the number from the nvidia-smi table or from "Who is using the memory".'], ['kill -9 / taskkill /F', 'Kills the process immediately, without saving. The card’s memory is freed.']],
      warn: 'Unsaved work in this process will be lost. Check twice that the number is correct.' },
    { c: 'PyTorch', t: 'Does PyTorch see the card', f: [],
      x: function (p, win) { return 'python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'no GPU\')"'; },
      e: [['torch.version.cuda', 'Which CUDA version PyTorch was built with. None means the CPU-only build is installed.'], ['torch.cuda.is_available()', 'True if everything works. False – check the driver or the installation.'], ['get_device_name(0)', 'Name of the first card.']] },
    { c: 'PyTorch', t: 'Install PyTorch with GPU support', f: ['cu'],
      x: function (p) { return 'python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu' + p.cu; },
      e: [['python -m pip', 'Makes sure the install goes to the Python that runs your code, not another one.'], ['--index-url .../cuXXX', 'Downloads the build made with CUDA. Without this, Windows gets the CPU version.'], ['cuXXX', 'Must be equal to or lower than the "CUDA Version" in the nvidia-smi header. Not every CUDA version exists for every PyTorch version – check pytorch.org.']] },
    { c: 'PyTorch', t: 'Run on a specific card only', f: ['gpu', 'script'],
      x: function (p, win) { return win ? '$env:CUDA_VISIBLE_DEVICES="' + p.gpu + '"; python ' + p.script : 'CUDA_VISIBLE_DEVICES=' + p.gpu + ' python ' + p.script; },
      e: [['CUDA_VISIBLE_DEVICES', 'An environment variable that hides the other cards. The program sees only what is listed, and it becomes cuda:0 for it.'], ['$env:...', 'This is how you set an environment variable in Windows PowerShell.']] },
    { c: 'Docker', t: 'Check that Docker sees the card', f: [],
      x: function () { return 'docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi'; },
      e: [['--rm', 'Delete the container when it finishes.'], ['--gpus all', 'Give the container all the cards. Requires the NVIDIA Container Toolkit (on Linux) or Docker Desktop with WSL2 (on Windows).'], ['nvidia/cuda:...-base', 'A small official NVIDIA image. If you see the nvidia-smi table, everything is connected.']] },
    { c: 'Docker', t: 'Run PyTorch code in a container', f: ['gpu', 'script'],
      x: function (p, win) {
        var g = p.gpu === 'all' ? '--gpus all' : '--gpus \'"device=' + p.gpu + '"\'';
        return 'docker run --rm -it ' + g + ' --shm-size=8g -v "' + (win ? '${PWD}' : '$(pwd)') + '":/work -w /work pytorch/pytorch:2.4.1-cuda12.4-cudnn9-runtime python ' + p.script;
      },
      e: [['--gpus \'"device=N"\'', 'A specific card only (the double quotes inside the single quotes matter). Type all as the card number to pass all of them.'], ['--shm-size=8g', 'Larger shared memory. Without it, a DataLoader with num_workers crashes.'], ['-v ...:/work', 'Mounts your current folder inside the container, so files and results stay with you.'], ['-w /work', 'Start running from inside that folder.']] },
    { c: 'Docker', t: 'Language model server (vLLM) with an API', f: ['model', 'port'],
      x: function (p) { return 'docker run --rm --gpus all --ipc=host -p ' + p.port + ':8000 -v ~/.cache/huggingface:/root/.cache/huggingface vllm/vllm-openai:latest --model ' + p.model; },
      e: [['--ipc=host', 'Shared memory from the host – vLLM needs it.'], ['-p PORT:8000', 'Opens the server at http://localhost:PORT. The API is the same as OpenAI’s.'], ['-v ~/.cache/huggingface', 'Keeps the downloaded model so it is not downloaded again on every run.'], ['--model', 'Model name from Hugging Face. Check in the VRAM calculator that it fits your card.']] },
    { c: 'nvcc', t: 'Compile a CUDA file', f: ['src', 'out', 'cc'],
      x: function (p, win) { return 'nvcc -O3 -arch=sm_' + p.cc + ' ' + p.src + ' -o ' + p.out + (win ? '.exe' : '') + '\n' + (win ? '.\\' : './') + p.out + (win ? '.exe' : ''); },
      e: [['nvcc', 'NVIDIA’s compiler. Comes with the CUDA Toolkit.'], ['-O3', 'Full optimization.'], ['-arch=sm_XX', 'Build for your card’s generation. The wrong generation = "no kernel image is available".'], ['-o', 'Name of the file to create. The second line runs it.']] },
    { c: 'nvcc', t: 'Profile a kernel (Nsight Compute)', f: ['out'],
      x: function (p, win) { return 'ncu --set full -o report ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['ncu', 'Nsight Compute – measures each kernel: occupancy, bandwidth, where the bottleneck is.'], ['--set full', 'All metrics (slower, more detailed).'], ['-o report', 'Saves report.ncu-rep, which opens in the Nsight Compute graphical app.']] },
    { c: 'nvcc', t: 'Timeline of the whole program (Nsight Systems)', f: ['script'],
      x: function (p) { return 'nsys profile -o timeline --trace=cuda,nvtx python ' + p.script; },
      e: [['nsys profile', 'Nsight Systems – shows on a timeline when the CPU works, when the GPU works, and when they wait for copies.'], ['--trace=cuda,nvtx', 'What to trace: CUDA calls and your own markers in the code.'], ['-o timeline', 'Saves timeline.nsys-rep to open in the graphical app.']] },
    { c: 'nvcc', t: 'Find invalid memory access', f: ['out'],
      x: function (p, win) { return 'compute-sanitizer ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['compute-sanitizer', 'Runs the program and checks every memory access on the card. Shows which kernel and thread went out of bounds. Slow, but saves hours.']] }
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
    }).join('') || '<li class="cat">Nothing found. Try another word.</li>';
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
    T.wa($('pk-wa'), r.t + ':\n\n' + cmd + '\n\nEvery part explained: https://hakelim.com/kelim/tichnut/pkudot/');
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
    try { navigator.clipboard.writeText($('pk-cmd').textContent); $('pk-copy').textContent = 'Copied ✓'; setTimeout(function () { $('pk-copy').textContent = 'Copy'; }, 1500); } catch (e) {}
    T.used('tichnut_pkudot', 'copy');
  });
  $('pk-wa').addEventListener('click', function () { T.used('tichnut_pkudot', 'wa'); });
  $('pk-win').checked = !!st.win; $('pk-lin').checked = !st.win;
  if (!R[st.i]) st.i = 0;
  pick(st.i);
})();
