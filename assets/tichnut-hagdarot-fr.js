// בונה הגדרות להרצת מודל אצלכם: בוחרים מודל, כרטיס וכמה משתמשים – והכלי בוחר דיוק ואורך הקשר שנכנסים לזיכרון,
// ומוציא הגדרות מוכנות ל-Ollama, ל-vLLM ול-llama.cpp, עם הסבר לכל החלטה.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_hagdarot', $ = function (id) { return document.getElementById(id); };
  // [שם, B, שכבות, KV heads, head dim, תג Ollama, שם ב-Hugging Face, גרסת AWQ רשמית/מוכרת]
  var M = [
    ['Llama 3.2 3B', 3.2, 28, 8, 128, 'llama3.2:3b-instruct', 'meta-llama/Llama-3.2-3B-Instruct', ''],
    ['Mistral 7B', 7.2, 32, 8, 128, 'mistral:7b-instruct', 'mistralai/Mistral-7B-Instruct-v0.3', ''],
    ['Llama 3.1 8B', 8, 32, 8, 128, 'llama3.1:8b-instruct', 'meta-llama/Llama-3.1-8B-Instruct', 'hugging-quants/Meta-Llama-3.1-8B-Instruct-AWQ-INT4'],
    ['Gemma 2 9B', 9.2, 42, 8, 256, 'gemma2:9b-instruct', 'google/gemma-2-9b-it', ''],
    ['Qwen2.5 14B', 14.8, 48, 8, 128, 'qwen2.5:14b-instruct', 'Qwen/Qwen2.5-14B-Instruct', 'Qwen/Qwen2.5-14B-Instruct-AWQ'],
    ['Qwen2.5 32B', 32.8, 64, 8, 128, 'qwen2.5:32b-instruct', 'Qwen/Qwen2.5-32B-Instruct', 'Qwen/Qwen2.5-32B-Instruct-AWQ'],
    ['Llama 3.3 70B', 70.6, 80, 8, 128, 'llama3.3:70b-instruct', 'meta-llama/Llama-3.3-70B-Instruct', '']
  ];
  var Q = [ // [מפתח, תווית, bytes לפרמטר, סיומת Ollama, קוונטיזציה ב-llama.cpp]
    ['fp16', 'FP16 – précision complète', 2, 'fp16', 'F16'], ['q8', '8 bits – presque aucune différence de qualité', 1.07, 'q8_0', 'Q8_0'], ['q4', '4 bits – la qualité baisse un peu', 0.6, 'q4_K_M', 'Q4_K_M']
  ];
  var CTX = [32768, 16384, 8192, 4096, 2048];
  var USERS = { 1: ['Juste moi', 1], 4: ['Plusieurs personnes (jusqu’à 4)', 4], 16: ['Serveur d’équipe (16 en parallèle)', 16] };
  var GP = T.gpus.filter(function (g) { return g.cc !== '6.1'; });
  var def = { m: 2, g: 'RTX 4090', n: 1, u: 1, eng: 'ollama' };
  var st = T.load(KEY, def);
  var ms = $('hg-model'), gs = $('hg-gpu');
  M.forEach(function (m, i) { var o = document.createElement('option'); o.value = i; o.textContent = m[0]; ms.appendChild(o); });
  GP.forEach(function (g) { var o = document.createElement('option'); o.value = g.name; o.textContent = g.name + ' – ' + g.vram + ' GB'; gs.appendChild(o); });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function plan() {
    var m = M[st.m], g = GP.filter(function (x) { return x.name === st.g; })[0] || GP[0], vram = g.vram * st.n * 0.9, users = USERS[st.u][1];
    var kvTok = 2 * m[2] * m[3] * m[4] * 2 / 1073741824; // GB לטוקן, FP16
    for (var qi = 0; qi < Q.length; qi++) {
      var w = m[1] * Q[qi][2] + 1;
      for (var ci = 0; ci < CTX.length; ci++) {
        var need = w + kvTok * CTX[ci] * users;
        // מעדיפים דיוק גבוה, אבל לא אם הוא מכריח הקשר קצר מ-8K
        if (need <= vram && (CTX[ci] >= 8192 || qi === Q.length - 1)) return { q: Q[qi], ctx: CTX[ci], need: need, vram: vram, g: g, m: m, users: users };
      }
    }
    return { fail: true, need: m[1] * Q[2][2] + 1 + kvTok * 2048 * users, vram: vram, g: g, m: m, users: users };
  }
  function block(title, code, note) {
    return '<div class="hg-blk"><div class="hg-bh"><b>' + title + '</b><button type="button" class="btn btn-line btn-sm" data-copy>Copier</button></div><pre dir="ltr">' + esc(code) + '</pre>' + (note ? '<p class="note">' + note + '</p>' : '') + '</div>';
  }
  function render() {
    [].forEach.call(document.querySelectorAll('#hg-eng button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-e') === st.eng); });
    var p = plan(), out = '', why = '';
    if (p.fail) {
      $('hg-why').innerHTML = '<li>⚠️ ' + p.m[0] + ' ne tient pas, même en 4 bits : il faut environ ' + Math.round(p.need) + ' GB, alors que ' + Math.round(p.vram) + ' GB sont utilisables. Il faut plus de cartes, une carte plus grande ou un modèle plus petit. <a class="gold" href="/kelim/tichnut/vram/">Calculateur de VRAM ←</a></li>';
      $('hg-out').innerHTML = ''; T.save(KEY, st); return;
    }
    var k = p.ctx >= 1024 ? p.ctx / 1024 + 'K' : p.ctx;
    why += '<li><b>Précision : ' + p.q[1] + '.</b> ' + (p.q[0] === 'fp16' ? 'Il y a assez de mémoire, donc aucune raison de sacrifier la qualité.' : p.q[0] === 'q8' ? 'Le FP16 ne tient pas avec un contexte raisonnable, et le 8 bits est presque identique en qualité.' : 'Seul le 4 bits tient en mémoire avec un contexte utile.') + '</li>';
    why += '<li><b>Contexte : ' + k + ' jetons</b> ' + (p.users > 1 ? 'pour chacun des ' + p.users + ' utilisateurs' : '') + ' – le plus long qui tienne encore. Environ ' + Math.round(p.ctx * 0.75).toLocaleString('fr-FR') + ' mots en anglais.</li>';
    why += '<li><b>Mémoire : environ ' + Math.round(p.need) + ' GB sur ' + Math.round(p.vram) + ' GB utilisables</b> (j’ai laissé 10 % de marge pour la surcharge).</li>';
    if (st.n > 1) why += '<li><b>' + st.n + ' cartes :</b> le modèle est réparti entre elles (tensor parallel).</li>';
    $('hg-why').innerHTML = why;
    var m = p.m, ot = m[5] + '-' + p.q[3], tp = st.n;
    if (st.eng === 'ollama') {
      out += block('1. Télécharger et lancer', 'ollama pull ' + ot + '\nollama run ' + ot, 'Si le tag est introuvable, vérifiez le nom exact sur la page du modèle, dans ollama.com/library.');
      out += block('2. Fichier Modelfile – pour que le contexte long soit conservé', 'FROM ' + ot + '\nPARAMETER num_ctx ' + p.ctx + '\nPARAMETER temperature 0.7', 'Dans Ollama, le contexte par défaut est court : sans la ligne num_ctx, le modèle « oublie » les longues conversations.');
      out += block('3. Créer votre propre modèle avec ces réglages', 'ollama create my-' + m[5].split(':')[0] + ' -f Modelfile\nollama run my-' + m[5].split(':')[0]);
      if (p.users > 1) out += block('4. Autoriser plusieurs utilisateurs en parallèle', 'OLLAMA_NUM_PARALLEL=' + p.users + ' ollama serve', 'Sous Windows (PowerShell) : $env:OLLAMA_NUM_PARALLEL="' + p.users + '"; ollama serve. Chaque utilisateur en parallèle reçoit son propre contexte – c’est pourquoi j’ai calculé la mémoire pour tous.');
    } else if (st.eng === 'vllm') {
      var model = m[6], qa = '';
      if (p.q[0] === 'q4') { if (m[7]) model = m[7]; else qa = ' --quantization fp8'; }
      if (p.q[0] === 'q8') qa = ' --quantization fp8';
      out += block('Serveur vLLM (API compatible OpenAI)', 'vllm serve ' + model + qa + ' \\\n  --max-model-len ' + p.ctx + ' \\\n  --gpu-memory-utilization 0.90 \\\n  --max-num-seqs ' + Math.max(p.users, 4) + (tp > 1 ? ' \\\n  --tensor-parallel-size ' + tp : ''),
        (qa ? 'fp8 réduit les poids de moitié au chargement. C’est le plus rapide sur les cartes de génération 8.9 ou supérieure (RTX 40, L4, H100).' + (p.q[0] === 'q4' ? ' Pour un vrai 4 bits, cherchez une version AWQ du modèle sur Hugging Face.' : '') + ' ' : '') +
        (model !== m[6] ? 'Il s’agit d’une version AWQ (4 bits) du modèle. ' : '') + 'Les modèles Llama et Gemma exigent d’accepter la licence sur Hugging Face et d’avoir un HF_TOKEN.');
      out += block('Vérifier que le serveur répond', 'curl http://localhost:8000/v1/chat/completions \\\n  -H "Content-Type: application/json" \\\n  -d \'{"model": "' + model + '", "messages": [{"role": "user", "content": "Bonjour"}]}\'');
    } else {
      out += block('Serveur llama.cpp', 'llama-server -m ./' + m[0].replace(/\s+/g, '-') + '-' + p.q[4] + '.gguf \\\n  -c ' + p.ctx * p.users + ' -np ' + p.users + ' -ngl 99 --port 8080',
        'Le fichier GGUF se télécharge sur Hugging Face (cherchez « ' + m[0] + ' GGUF » et choisissez ' + p.q[4] + '). ' + (p.users > 1 ? 'Dans llama.cpp, le contexte -c est réparti entre les utilisateurs (-np), c’est pourquoi je l’ai multiplié. ' : '') + '-ngl 99 envoie toutes les couches vers la carte graphique.');
      out += block('Ouvrir dans le navigateur', 'http://localhost:8080', 'llama-server dispose d’une interface de chat intégrée à cette adresse.');
    }
    $('hg-out').innerHTML = out;
    T.wa($('hg-wa'), 'Réglages pour ' + m[0] + ' sur ' + st.n + ' × ' + p.g.name + ': ' + p.q[1] + ', contexte ' + k + '\n\n' + [].map.call(document.querySelectorAll('#hg-out pre'), function (x) { return x.textContent; }).join('\n\n') + '\n\nhttps://hakelim.com/kelim/tichnut/hagdarot/');
    T.save(KEY, st);
  }
  function fill() { ms.value = String(st.m); gs.value = st.g; $('hg-n').value = st.n; $('hg-u').value = String(st.u); }
  fill(); render();
  $('hg-form').addEventListener('input', function () {
    st.m = +ms.value; st.g = gs.value; st.n = Math.max(1, Math.min(8, parseInt($('hg-n').value, 10) || 1)); st.u = +$('hg-u').value; render();
  });
  $('hg-form').addEventListener('change', function () { T.used('tichnut_hagdarot', 'add'); });
  $('hg-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('hg-eng').addEventListener('click', function (e) { var b = e.target.closest('button[data-e]'); if (!b) return; st.eng = b.getAttribute('data-e'); render(); T.used('tichnut_hagdarot', st.eng); });
  $('hg-out').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-copy]'); if (!b) return;
    try { navigator.clipboard.writeText(b.closest('.hg-blk').querySelector('pre').textContent); b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1500); } catch (x) {}
    T.used('tichnut_hagdarot', 'copy');
  });
  $('hg-wa').addEventListener('click', function () { T.used('tichnut_hagdarot', 'wa'); });
})();
