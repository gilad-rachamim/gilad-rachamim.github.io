// מסביר שגיאות Python, PyTorch ו-CUDA בעברית: מזהה את השגיאה לפי תבניות, מוצא באיזה קובץ ושורה, ומסביר מה לבדוק.
// הכול רץ בדפדפן מתוך מילון קבוע – שום דבר לא נשלח לשרת ולא ל-AI.
(function () {
  var T = window.TICHNUT, $ = function (id) { return document.getElementById(id); };
  // [תבנית, כותרת, מה קרה, מה לבדוק (מופרד ב-|), דוגמת תיקון, קישור לכלי]
  var D = [
    // ---- CUDA / PyTorch ----
    [/CUDA out of memory|OutOfMemoryError|cudaErrorMemoryAllocation|CUBLAS_STATUS_ALLOC_FAILED/i, 'Out of GPU memory (VRAM)',
      'The program asked the GPU for more memory than it has free. This happens when the model, the batch or the context is too large, or another process is already holding the memory.',
      'Reduce the batch size (for example by half)|Load the model at lower precision: FP16, 8-bit or 4-bit|Run nvidia-smi and check whether another process is using memory|For inference (not training), wrap with torch.no_grad()|Shorten the context length (max_length)',
      'with torch.no_grad():\n    out = model(x)\ntorch.cuda.empty_cache()', ['/kelim/tichnut/vram/', 'VRAM calculator – how much memory you need']],
    [/device-side assert triggered/i, 'A check failed inside the GPU (device-side assert)',
      'Something inside code running on the GPU failed. It is almost always an out-of-range index – for example a label larger than the number of classes, or a token that is not in the vocabulary.',
      'Check that all labels are between 0 and the number of classes minus 1|Run with CUDA_LAUNCH_BLOCKING=1 to see the real line|Run once on the CPU – the error is clearer there|After this error you need to restart the program (or the notebook kernel)',
      'import os\nos.environ["CUDA_LAUNCH_BLOCKING"] = "1"  # before import torch\nprint(labels.min(), labels.max(), num_classes)'],
    [/Expected all tensors to be on the same device|found at least two devices/i, 'Tensors on different devices (CPU vs GPU)',
      'You tried to compute something between a tensor on the GPU (cuda) and a tensor on the CPU. They must be in the same place.',
      'Move both the model and the input to the same device|Look for a tensor created in your code without device=|Check with print(x.device, next(model.parameters()).device)',
      'device = "cuda" if torch.cuda.is_available() else "cpu"\nmodel = model.to(device)\nx = x.to(device)'],
    [/shapes cannot be multiplied|size mismatch|mat1 and mat2/i, 'Tensor dimensions do not match',
      'In matrix multiplication, the number of columns of the first must equal the number of rows of the second. Usually the layer expects a different input size from what arrived.',
      'Print x.shape before the failing layer|Check in_features of the Linear layer|After Conv, flatten is sometimes forgotten|If this happens while loading weights, the model is not built exactly like the one that saved them',
      'print(x.shape)          # e.g. [32, 512]\nself.fc = nn.Linear(512, 10)  # in_features = 512'],
    [/Torch not compiled with CUDA enabled|no CUDA GPUs are available|Found no NVIDIA driver|CUDA driver version is insufficient|cuda\.is_available\(\)\s*(==|returns?|is)\s*False/i, 'PyTorch cannot see the GPU',
      'Either a PyTorch build without CUDA support (CPU version) was installed, or the NVIDIA driver is old or missing.',
      'Run nvidia-smi – if it does not work, the problem is the driver|Reinstall PyTorch with the command for a CUDA version from pytorch.org|Check python -c "import torch; print(torch.version.cuda)" – None means a CPU version|Update the NVIDIA driver',
      'pip uninstall torch\npip install torch --index-url https://download.pytorch.org/whl/cu124'],
    [/no kernel image is available|sm_\d+ is not compatible|unsupported gpu architecture/i, 'The code was not built for your GPU generation',
      'The library was compiled for a different Compute Capability. This happens with a very new card (for example RTX 50) and an old PyTorch, or with a very old card that is no longer supported.',
      'Update PyTorch to a newer version that supports the card|Check the card’s Compute Capability|When compiling with nvcc, add the matching -arch=sm_XX',
      'nvcc -arch=sm_89 kernel.cu -o kernel   # 8.9 = RTX 40', ['/kelim/tichnut/gpu/', 'GPU comparison – the CC of each card']],
    [/illegal memory access|misaligned address|unspecified launch failure/i, 'Illegal memory access on the GPU',
      'Code running on the GPU tried to read or write outside the memory allocated to it. In a kernel you wrote, it is usually an index not checked against the size.',
      'In the kernel: if (i < n) before every array access|Run compute-sanitizer ./program to find the line|Run with CUDA_LAUNCH_BLOCKING=1',
      '__global__ void add(float* a, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) a[i] += 1.0f;\n}'],
    [/too many resources requested for launch/i, 'The kernel asks for too many resources',
      'The block size times the number of registers per thread is larger than what the SM can give.',
      'Reduce the number of threads per block (for example 256 instead of 1024)|Limit registers with __launch_bounds__ or -maxrregcount',
      '__global__ void __launch_bounds__(256) myKernel(...)', ['/kelim/tichnut/occupancy/', 'Occupancy calculator – how many resources there are']],
    [/invalid device ordinal/i, 'A GPU number that does not exist',
      'You asked for a GPU (for example cuda:1) that does not exist in the machine, or CUDA_VISIBLE_DEVICES hides it.',
      'Run nvidia-smi to see how many GPUs there are|Check CUDA_VISIBLE_DEVICES|Use cuda:0 if there is one card', 'print(torch.cuda.device_count())'],
    [/CUDNN_STATUS|cuDNN error/i, 'Error in the cuDNN library',
      'cuDNN is NVIDIA’s library for neural networks. It is usually really a memory problem, or a version mismatch.',
      'First try a smaller batch|Check that the PyTorch and CUDA versions match|Try torch.backends.cudnn.benchmark = False', 'torch.backends.cudnn.benchmark = False'],
    [/NCCL (error|WARN)|ProcessGroupNCCL/i, 'Communication error between GPUs (NCCL)',
      'NCCL connects several GPUs in distributed training. The error means the GPUs could not talk to each other, or one of them crashed.',
      'Check that all processes run with the same world_size|Run with NCCL_DEBUG=INFO for details|Check whether one process crashed earlier with another error (such as memory)', 'NCCL_DEBUG=INFO torchrun --nproc_per_node=2 train.py'],
    [/expected scalar type (\w+) but found (\w+)|Input type \(.*\) and weight type \(.*\) should be the same/i, 'Mismatched number types (dtype)',
      'Part of the computation is in float32 and part in float16 (or double). PyTorch does not mix them by itself.',
      'Convert the input to the model’s dtype|Note that numpy creates float64 – you need .float()|For FP16 training use torch.autocast',
      'x = x.to(model.dtype)\n# or\nx = torch.from_numpy(arr).float()'],
    [/does not require grad and does not have a grad_fn/i, 'No gradient to compute',
      'You called backward() on a result that is not connected to any trainable parameter – for example because everything ran inside no_grad, or the parameters are frozen.',
      'Make sure there is no torch.no_grad() around the training step|Check requires_grad of the parameters|Do not convert to numpy in the middle of the computation', 'model.train()\nfor p in model.parameters():\n    p.requires_grad = True'],
    [/backward through the graph a second time/i, 'backward twice on the same computation',
      'After backward() PyTorch deletes the graph to save memory. You tried to use it again.',
      'Compute the loss again at every step|If you really need it twice – retain_graph=True|Check that no variable keeps a result from an earlier step (you need .detach())', 'hidden = hidden.detach()'],
    // ---- Python ----
    [/IndentationError|TabError|unexpected indent|unindent does not match/i, 'Indentation problem (spaces at the start of a line)',
      'In Python the spaces at the start of a line are part of the code. A line is off by one space, or tabs and spaces were mixed.',
      'Check the line in the error and the one before it|Use only spaces – 4 per level|In the editor: “Convert tabs to spaces”', 'def hello():\n    print("Hello")   # 4 spaces'],
    [/unterminated string|EOL while scanning string|EOF while scanning/i, 'Unterminated string',
      'You opened quotation marks and did not close them on the same line.', 'Look for a " or \' without a pair|For text over several lines use """ """', 'text = """First line\nSecond line"""'],
    [/expected ':'/i, 'Missing colon (:)',
      'A colon is required after if, for, while, def, class and else.', 'Check the end of the line in the error', 'if x > 5:\n    print(x)'],
    [/unexpected EOF|was never closed|'\(' was never closed/i, 'Unclosed brackets',
      'You opened ( or [ or { and did not close it. Python only finds out at the end, so the line in the error is sometimes after the real place.', 'Count the brackets in the error line and the lines before it', 'print(sum([1, 2, 3]))'],
    [/SyntaxError/i, 'Syntax error',
      'Python cannot read the line. Usually a symbol is missing, there is an extra one, or a word is in the wrong place.',
      'Look at the ^ arrow that marks the spot|Check the line before|Check = vs == in conditions|“Smart” quotes copied from Word', ''],
    [/ModuleNotFoundError|No module named/i, 'The library is not installed',
      'The import looks for a library that does not exist in the Python environment running the code.',
      'Install: pip install <name>|Check that pip and python are from the same environment (python -m pip install)|Sometimes the package name differs: cv2 → opencv-python, sklearn → scikit-learn, PIL → pillow',
      'python -m pip install opencv-python'],
    [/ImportError: cannot import name/i, 'No such thing in the library',
      'The library is installed, but the name you asked for does not exist in it – usually because the version is too old or too new, or your file is named like the library.',
      'Check the version: pip show <name>|Make sure you have no file called torch.py / numpy.py in the folder|Check the documentation of the installed version', 'pip show transformers'],
    [/'NoneType' object (has no attribute|is not subscriptable)/i, 'Empty variable (None)',
      'You expected a variable to contain something, but it is None. Usually a function that returns nothing (return was forgotten), or a search that found nothing.',
      'Check that the function has a return|list.sort() and append return None – do not assign the result|Print the variable before the failing line', 'nums.sort()      # right\n# nums = nums.sort()  # wrong: nums becomes None'],
    [/AttributeError/i, 'The object has no such attribute',
      'You tried to use a .something that does not exist on the object – a typo, or the variable is a different type from what you thought.',
      'Check the spelling (upper and lower case)|print(type(x)) to see what it really is|dir(x) shows all attributes', 'print(type(x))\nprint(dir(x))'],
    [/NameError/i, 'Name not defined',
      'You used a variable or function that is not defined yet – a typo, or the definition appears after the use.',
      'Check the spelling|Make sure the definition is above|In a notebook: run the defining cell first|Do not forget import', ''],
    [/takes \d+ positional arguments? but \d+ (were|was) given|missing \d+ required positional argument/i, 'Wrong number of parameters',
      'You called a function with more or fewer values than it expects. In a class method, self was usually forgotten.',
      'Compare the definition (def) with the call|In a class: the first parameter is self', 'class A:\n    def run(self, x):   # self!\n        return x'],
    [/can only concatenate str|unsupported operand type|must be str, not/i, 'Operation between incompatible types',
      'For example joining text and a number. Python does not convert by itself.', 'Convert with str() or int()|Use an f-string', 'print(f"There are {n} tools")'],
    [/is not callable/i, 'Calling something that is not a function',
      'You put () after a variable that is not a function – usually because you overwrote a function name (e.g. list = [...] and then list()).',
      'Look for a variable named like a built-in function: list, str, dict, sum, max|Check you did not write x(1) instead of x[1]', ''],
    [/is not subscriptable/i, 'Square brackets on something that is not a list',
      'You wrote x[0] on a number, function or object that does not support it.', 'print(type(x))|Did you mean x(0)?', ''],
    [/KeyError/i, 'Key not found in the dictionary',
      'You asked the dictionary (dict) for a key it does not have. Watch upper and lower case and spaces.',
      'Print d.keys()|Use d.get("key"), which returns None instead of crashing|In pandas: check df.columns', 'value = d.get("name", "default value")'],
    [/IndexError|index out of range|out of bounds/i, 'Index out of range',
      'You asked for an item at a position that does not exist – for example [5] in a list of 5 items (counting starts at 0).',
      'The last item is len(x)-1 or x[-1]|Check that the list is not empty|In a loop: range(len(x))', 'if items:\n    last = items[-1]'],
    [/invalid literal for int\(\)|could not convert string to float/i, 'Text that cannot be turned into a number',
      'You tried to convert text such as "12a", "" or "3.5" (for int) into a number.', 'Print the text with repr() – sometimes there is a space or a line break|Use .strip()|For a decimal number: float()', 'n = int(text.strip())'],
    [/too many values to unpack|not enough values to unpack/i, 'Number of variables does not match the number of values',
      'When unpacking like a, b = x, the number of variables on the left must equal the number of items.', 'Print x|When looping over a dict you need .items()', 'for key, value in d.items():\n    print(key, value)'],
    [/ZeroDivisionError/i, 'Division by zero', 'The denominator came out 0.', 'Check before dividing|Look for an empty list when computing an average', 'avg = total / len(x) if x else 0'],
    [/FileNotFoundError|No such file or directory/i, 'File not found',
      'The path does not lead to the file. Usually because the program runs from a different folder than you thought.', 'print(os.getcwd()) – where it runs from|Use a full path|On Windows: r"C:\\..." or /', 'from pathlib import Path\np = Path(__file__).parent / "data.csv"'],
    [/PermissionError|Access is denied/i, 'No permission for the file', 'The file is open in another program (such as Excel), or you have no write permission for the folder.', 'Close the file in other programs|Save to another folder', ''],
    [/UnicodeDecodeError|UnicodeEncodeError|codec can't (de|en)code/i, 'Encoding problem (non-English text!)',
      'The file or text is in a different encoding from what Python guessed. This happens a lot with Hebrew on Windows.', 'Open files with encoding="utf-8"|For an old Excel file try "cp1255"|In the Windows console: set PYTHONIOENCODING=utf-8', 'open("data.txt", encoding="utf-8")'],
    [/JSONDecodeError/i, 'Invalid JSON', 'The text you tried to read as JSON is broken, or completely empty (for example a server that returned an error).', 'Print the text before json.loads|Paste it into the JSON formatter', 'print(resp.status_code, resp.text[:200])', ['/kelim/tichnut/json/', 'JSON formatter – shows where the error is']],
    [/RecursionError|maximum recursion depth/i, 'A function that calls itself endlessly', 'The recursion is missing a stop condition, or it is never met.', 'Check the stop condition|Consider a loop instead of recursion', 'def f(n):\n    if n <= 0:\n        return 0   # stop condition\n    return n + f(n - 1)']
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
    if (w) html += '<p class="sh-where">📍 The spot in your code: <b dir="ltr">' + esc(w[1].split(/[\\/]/).pop()) + '</b>, line <b>' + w[2] + '</b>' + (w[3] && w[3] !== '<module>' ? ', in function <b dir="ltr">' + esc(w[3]) + '</b>' : '') + '</p>';
    if (ll) html += '<p class="sh-last" dir="ltr">' + esc(ll) + '</p>';
    if (!hits.length) {
      html += '<div class="sh-card"><h3>I did not recognize this error</h3><p>The most important tip: read the last line of the error (it is above), and the line in your code marked with 📍. If it is still unclear, search Google for the last line in quotation marks.</p></div>';
    }
    hits.forEach(function (d) {
      html += '<div class="sh-card"><h3>' + d[1] + '</h3><p>' + d[2] + '</p><h4>What to check</h4><ol>' +
        d[3].split('|').map(function (s) { return '<li>' + bidi(s) + '</li>'; }).join('') + '</ol>' +
        (d[4] ? '<h4>Example</h4><pre dir="ltr">' + esc(d[4]) + '</pre>' : '') +
        (d[5] ? '<a class="btn btn-line btn-sm" href="' + d[5][0] + '">' + d[5][1] + ' ←</a>' : '') + '</div>';
    });
    box.innerHTML = html;
    var sum = hits.length ? hits.map(function (d) { return d[1] + '\n' + d[3].split('|').map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'); }).join('\n\n') : '';
    T.wa($('sh-wa'), (ll ? ll + '\n\n' : '') + sum + '\n\nExplanation in English: https://hakelim.com/kelim/tichnut/shgiot/');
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
