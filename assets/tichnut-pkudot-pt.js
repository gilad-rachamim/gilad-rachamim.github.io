// מחולל פקודות ל-GPU: בוחרים מה רוצים לעשות (nvidia-smi, Docker, PyTorch, nvcc), ממלאים פרטים,
// ומקבלים פקודה מדויקת ל-Linux או ל-Windows עם הסבר בעברית לכל חלק בה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_pkudot', $ = function (id) { return document.getElementById(id); };
  var F = {
    gpu: ['Número da placa', 'number', '0'], n: ['Intervalo em segundos', 'number', '2'], script: ['Nome do arquivo', 'text', 'train.py'],
    file: ['Arquivo de saída', 'text', 'gpu_log.csv'], w: ['Potência máxima (watts)', 'number', '250'], pid: ['Número do processo (PID)', 'number', '12345'],
    cu: ['Versão do CUDA', 'select', '124', [['118', 'CUDA 11.8'], ['121', 'CUDA 12.1'], ['124', 'CUDA 12.4'], ['126', 'CUDA 12.6'], ['128', 'CUDA 12.8 (RTX 50)']]],
    cc: ['Geração da placa', 'select', '89', [['75', '7.5 – RTX 20, T4'], ['80', '8.0 – A100'], ['86', '8.6 – RTX 30'], ['89', '8.9 – RTX 40, L4'], ['90', '9.0 – H100'], ['120', '12.0 – RTX 50']]],
    src: ['Arquivo CUDA', 'text', 'kernel.cu'], out: ['Nome do programa', 'text', 'kernel'], model: ['Modelo', 'text', 'Qwen/Qwen2.5-7B-Instruct'],
    port: ['Porta', 'number', '8000']
  };
  // c=קבוצה, t=כותרת, f=שדות, x(p,win)=הפקודה, e=[[חלק, הסבר]], warn=אזהרה, lin=רק Linux
  var R = [
    { c: 'nvidia-smi', t: 'Estado atual da placa', f: [], x: function () { return 'nvidia-smi'; },
      e: [['nvidia-smi', 'Mostra todas as placas: nome, temperatura, potência, memória usada, porcentagem de uso e o que está sendo executado nelas. Vem com o driver da NVIDIA.']] },
    { c: 'nvidia-smi', t: 'Monitoramento ao vivo, atualizado continuamente', f: ['n'], x: function (p, win) { return win ? 'nvidia-smi -l ' + p.n : 'watch -n ' + p.n + ' nvidia-smi'; },
      e: [['watch -n N', 'No Linux: repete o comando a cada N segundos e limpa a tela. Sai com Ctrl+C.'], ['-l N', 'No Windows: o nvidia-smi se repete sozinho a cada N segundos (loop).']] },
    { c: 'nvidia-smi', t: 'Quem está usando a memória da placa', f: [], x: function () { return 'nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv'; },
      e: [['--query-compute-apps', 'Lista dos processos que usam a placa neste momento.'], ['pid,process_name,used_memory', 'Quais colunas mostrar: número do processo, nome e memória usada.'], ['--format=csv', 'Saída em formato de tabela simples, fácil de copiar para o Excel.']] },
    { c: 'nvidia-smi', t: 'Salvar um registro de uso e temperatura', f: ['n', 'file'],
      x: function (p) { return 'nvidia-smi --query-gpu=timestamp,name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw --format=csv -l ' + p.n + ' > ' + p.file; },
      e: [['--query-gpu=...', 'Quais dados salvar: hora, nome, porcentagem de uso, memória, temperatura e potência.'], ['-l N', 'Uma linha nova a cada N segundos.'], ['> file', 'Salva em um arquivo em vez de mostrar na tela. Para com Ctrl+C e o arquivo se abre no Excel.']] },
    { c: 'nvidia-smi', t: 'Qual driver, qual CUDA e qual geração de placa eu tenho', f: [],
      x: function () { return 'nvidia-smi --query-gpu=name,driver_version,compute_cap,memory.total --format=csv\nnvcc --version'; },
      e: [['driver_version', 'Versão do driver. O cabeçalho do nvidia-smi também mostra «CUDA Version»: é a versão máxima que o driver suporta.'], ['compute_cap', 'Geração da placa (Compute Capability), por exemplo 8.9. Em drivers antigos este campo não existe.'], ['nvcc --version', 'Versão do CUDA Toolkit instalada para compilar. Pode ser diferente da do driver, e é normal.']] },
    { c: 'nvidia-smi', t: 'Limitar a potência (menos calor e ruído)', f: ['gpu', 'w'], lin: false,
      x: function (p, win) { return (win ? '' : 'sudo ') + 'nvidia-smi -i ' + p.gpu + ' -pl ' + p.w; },
      e: [['sudo', 'No Linux são necessárias permissões de administrador. No Windows: abra o terminal «como administrador».'], ['-i N', 'Em qual placa (0 é a primeira).'], ['-pl W', 'Power Limit em watts. Deve estar dentro da faixa permitida pela placa: nvidia-smi -q -d POWER mostra a faixa.']],
      warn: 'Altera uma configuração da placa até ser reiniciada. Muitas placas GeForce não permitem essa alteração.' },
    { c: 'nvidia-smi', t: 'Encerrar um processo travado na placa', f: ['pid'],
      x: function (p, win) { return win ? 'taskkill /F /PID ' + p.pid : 'kill -9 ' + p.pid; },
      e: [['PID', 'O número é obtido da tabela do nvidia-smi ou de «Quem está usando a memória da placa».'], ['kill -9 / taskkill /F', 'Encerra o processo imediatamente, sem salvar. A memória da placa fica livre.']],
      warn: 'O trabalho não salvo desse processo será perdido. Confira duas vezes se é o número correto.' },
    { c: 'PyTorch', t: 'O PyTorch detecta a placa?', f: [],
      x: function (p, win) { return 'python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available()); print(torch.cuda.get_device_name(0) if torch.cuda.is_available() else \'no GPU\')"'; },
      e: [['torch.version.cuda', 'Com qual versão de CUDA o PyTorch foi compilado. None significa que foi instalada uma versão só para processador.'], ['torch.cuda.is_available()', 'True se tudo funciona. False: o problema está no driver ou na instalação.'], ['get_device_name(0)', 'Nome da primeira placa.']] },
    { c: 'PyTorch', t: 'Instalar o PyTorch com suporte à placa', f: ['cu'],
      x: function (p) { return 'python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu' + p.cu; },
      e: [['python -m pip', 'Garante que a instalação vá para o Python que executa o código, e não para outro.'], ['--index-url .../cuXXX', 'Baixa a versão compilada com CUDA. Sem isso, no Windows você obtém a versão só para processador.'], ['cuXXX', 'Deve ser igual ou menor que «CUDA Version» no cabeçalho do nvidia-smi. Nem todas as versões de CUDA existem para todas as versões do PyTorch: confira em pytorch.org.']] },
    { c: 'PyTorch', t: 'Executar somente em uma placa específica', f: ['gpu', 'script'],
      x: function (p, win) { return win ? '$env:CUDA_VISIBLE_DEVICES="' + p.gpu + '"; python ' + p.script : 'CUDA_VISIBLE_DEVICES=' + p.gpu + ' python ' + p.script; },
      e: [['CUDA_VISIBLE_DEVICES', 'Variável de ambiente que oculta as demais placas. O programa só verá a indicada, e para ele será cuda:0.'], ['$env:...', 'No PowerShell do Windows é assim que se define uma variável de ambiente.']] },
    { c: 'Docker', t: 'Verificar se o Docker detecta a placa', f: [],
      x: function () { return 'docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi'; },
      e: [['--rm', 'Remove o contêiner quando termina.'], ['--gpus all', 'Entrega todas as placas ao contêiner. Requer o NVIDIA Container Toolkit (no Linux) ou o Docker Desktop com WSL2 (no Windows).'], ['nvidia/cuda:...-base', 'Imagem oficial pequena da NVIDIA. Se você vir a tabela do nvidia-smi, está tudo conectado.']] },
    { c: 'Docker', t: 'Executar código PyTorch em um contêiner', f: ['gpu', 'script'],
      x: function (p, win) {
        var g = p.gpu === 'all' ? '--gpus all' : '--gpus \'"device=' + p.gpu + '"\'';
        return 'docker run --rm -it ' + g + ' --shm-size=8g -v "' + (win ? '${PWD}' : '$(pwd)') + '":/work -w /work pytorch/pytorch:2.4.1-cuda12.4-cudnn9-runtime python ' + p.script;
      },
      e: [['--gpus \'"device=N"\'', 'Uma única placa específica (as aspas duplas dentro das simples são importantes). Escreva all no lugar do número da placa para entregar todas.'], ['--shm-size=8g', 'Mais memória compartilhada. Sem ela, um DataLoader com num_workers falha.'], ['-v ...:/work', 'Monta a pasta atual dentro do contêiner, para que os arquivos e resultados fiquem no seu computador.'], ['-w /work', 'Começar a partir dessa pasta.']] },
    { c: 'Docker', t: 'Servidor de modelo de linguagem (vLLM) com API', f: ['model', 'port'],
      x: function (p) { return 'docker run --rm --gpus all --ipc=host -p ' + p.port + ':8000 -v ~/.cache/huggingface:/root/.cache/huggingface vllm/vllm-openai:latest --model ' + p.model; },
      e: [['--ipc=host', 'Memória compartilhada do equipamento: o vLLM precisa dela.'], ['-p PORT:8000', 'Abre o servidor em http://localhost:PORT. A API é igual à da OpenAI.'], ['-v ~/.cache/huggingface', 'Mantém o modelo baixado para que não seja baixado de novo a cada execução.'], ['--model', 'Nome do modelo no Hugging Face. Confira na calculadora de VRAM se ele cabe na placa.']] },
    { c: 'nvcc', t: 'Compilar um arquivo CUDA', f: ['src', 'out', 'cc'],
      x: function (p, win) { return 'nvcc -O3 -arch=sm_' + p.cc + ' ' + p.src + ' -o ' + p.out + (win ? '.exe' : '') + '\n' + (win ? '.\\' : './') + p.out + (win ? '.exe' : ''); },
      e: [['nvcc', 'O compilador da NVIDIA. Vem com o CUDA Toolkit.'], ['-O3', 'Otimização máxima.'], ['-arch=sm_XX', 'Compila para a geração da sua placa. Geração errada = «no kernel image is available».'], ['-o', 'Nome do arquivo que será criado. A segunda linha o executa.']] },
    { c: 'nvcc', t: 'Medir um kernel (Nsight Compute)', f: ['out'],
      x: function (p, win) { return 'ncu --set full -o report ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['ncu', 'Nsight Compute: mede cada kernel (occupancy, largura de banda, onde está o gargalo).'], ['--set full', 'Todas as métricas (mais lento, mais detalhado).'], ['-o report', 'Salva report.ncu-rep, que se abre no aplicativo gráfico do Nsight Compute.']] },
    { c: 'nvcc', t: 'Linha do tempo de todo o programa (Nsight Systems)', f: ['script'],
      x: function (p) { return 'nsys profile -o timeline --trace=cuda,nvtx python ' + p.script; },
      e: [['nsys profile', 'Nsight Systems: em uma linha do tempo se vê quando a CPU trabalha, quando a GPU trabalha e quando se esperam as cópias.'], ['--trace=cuda,nvtx', 'O que rastrear: as chamadas ao CUDA e seus marcadores no código.'], ['-o timeline', 'Salva timeline.nsys-rep, para abrir no aplicativo gráfico.']] },
    { c: 'nvcc', t: 'Encontrar um acesso ilegal à memória', f: ['out'],
      x: function (p, win) { return 'compute-sanitizer ' + (win ? '.\\' + p.out + '.exe' : './' + p.out); },
      e: [['compute-sanitizer', 'Executa o programa e verifica cada acesso à memória da placa. Mostra em qual kernel e em qual thread houve um acesso fora dos limites. Lento, mas economiza horas.']] }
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
    }).join('') || '<li class="cat">Sem resultados. Tente outra palavra.</li>';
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
    T.wa($('pk-wa'), r.t + ':\n\n' + cmd + '\n\nExplicação de cada parte: https://hakelim.com/kelim/tichnut/pkudot/pt/');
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
