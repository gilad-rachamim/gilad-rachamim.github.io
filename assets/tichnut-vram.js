var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
// מחשבון VRAM: כמה זיכרון כרטיס מסך צריך כדי להריץ / לאמן מודל שפה, ואיזה כרטיס NVIDIA מספיק.
// הערכה בלבד: משקלות + KV cache + הפעלות + תקורה של CUDA.
(function () {
  var T = window.TICHNUT, KEY = 'tichnut_vram';
  // [שם, מיליארדי פרמטרים, שכבות, KV heads, head dim, hidden]
  var M = [
    ['Llama 3.2 3B', 3.2, 28, 8, 128, 3072],
    ['Mistral 7B', 7.2, 32, 8, 128, 4096],
    ['Llama 3.1 8B', 8.0, 32, 8, 128, 4096],
    ['Gemma 2 9B', 9.2, 42, 8, 256, 3584],
    ['Qwen2.5 14B', 14.8, 48, 8, 128, 5120],
    ['Qwen2.5 32B', 32.8, 64, 8, 128, 5120],
    ['Mixtral 8x7B', 46.7, 32, 8, 128, 4096],
    ['Llama 3.3 70B', 70.6, 80, 8, 128, 8192],
    ['Llama 3.1 405B', 405, 126, 8, 128, 16384]
  ];
  var $ = function (id) { return document.getElementById(id); };
  var GB = 1073741824;
  var def = { m: 2, p: 0.5, kv: 2, ctx: 8192, batch: 1, mode: 'inf', P: 8, L: 32, kvh: 8, hd: 128, hid: 4096 };
  var st = T.load(KEY, def);

  var sel = $('vr-model');
  M.forEach(function (m, i) { var o = document.createElement('option'); o.value = i; o.textContent = m[0] + ' (' + m[1] + 'B)'; sel.appendChild(o); });
  var oc = document.createElement('option'); oc.value = 'c'; oc.textContent = L10N({ he: 'מודל אחר – אמלא בעצמי', fr: 'Autre modèle : je saisis les valeurs', es: 'Otro modelo: ingresar los valores' }); sel.appendChild(oc);

  function fill() {
    sel.value = String(st.m); $('vr-prec').value = String(st.p); $('vr-kv').value = String(st.kv);
    $('vr-ctx').value = st.ctx; $('vr-batch').value = st.batch;
    ['P', 'L', 'kvh', 'hd', 'hid'].forEach(function (k) { $('vr-' + k).value = st[k]; });
    var r = document.querySelector('input[name=vr-mode][value=' + st.mode + ']'); if (r) r.checked = true;
    $('vr-custom').hidden = st.m !== 'c';
  }
  function read() {
    st.m = sel.value === 'c' ? 'c' : +sel.value;
    st.p = +$('vr-prec').value; st.kv = +$('vr-kv').value;
    st.ctx = Math.max(1, +$('vr-ctx').value || 1); st.batch = Math.max(1, +$('vr-batch').value || 1);
    var r = document.querySelector('input[name=vr-mode]:checked'); st.mode = r ? r.value : 'inf';
    if (st.m !== 'c') { var m = M[st.m]; st.P = m[1]; st.L = m[2]; st.kvh = m[3]; st.hd = m[4]; st.hid = m[5]; }
    else ['P', 'L', 'kvh', 'hd', 'hid'].forEach(function (k) { st[k] = Math.max(0, +$('vr-' + k).value || 0); });
  }
  function f(x) { return x < 10 ? x.toFixed(1) : Math.round(x).toString(); }

  function calc() {
    var P = st.P * 1e9, parts = [];
    var wBytes = st.mode === 'full' ? 2 : st.p;
    var w = P * wBytes / GB;
    parts.push([L10N({ he: 'משקלות המודל', fr: 'Poids du modèle', es: 'Pesos del modelo' }), w]);
    if (st.mode === 'inf') {
      var kv = 2 * st.L * st.kvh * st.hd * st.ctx * st.batch * st.kv / GB;
      parts.push([L10N({ he: 'KV cache (זיכרון ההקשר)', fr: 'KV cache (mémoire du contexte)', es: 'KV cache (memoria del contexto)' }), kv]);
      parts.push([L10N({ he: 'הפעלות זמניות', fr: 'Activations temporaires', es: 'Activaciones temporales' }), st.ctx * st.batch * st.hid * 2 * 4 / GB]);
    } else {
      var act = st.ctx * st.batch * st.hid * (2 * st.L + 34) / GB;
      if (st.mode === 'lora') parts.push([L10N({ he: 'מתאמי LoRA + אופטימייזר', fr: 'Adaptateurs LoRA + optimiseur', es: 'Adaptadores LoRA + optimizador' }), P * 0.01 * 16 / GB]);
      else parts.push([L10N({ he: 'גרדיאנטים + Adam (FP32)', fr: 'Gradients + Adam (FP32)', es: 'Gradientes + Adam (FP32)' }), P * 14 / GB]);
      parts.push([L10N({ he: 'הפעלות (עם gradient checkpointing)', fr: 'Activations (avec gradient checkpointing)', es: 'Activaciones (con gradient checkpointing)' }), act]);
    }
    var sub = parts.reduce(function (a, b) { return a + b[1]; }, 0);
    parts.push([L10N({ he: 'תקורה של CUDA וספריות', fr: 'Surcoût de CUDA et des bibliothèques', es: 'Sobrecarga de CUDA y bibliotecas' }), 0.8 + sub * 0.05]);
    var tot = parts.reduce(function (a, b) { return a + b[1]; }, 0);
    return { parts: parts, tot: tot };
  }

  function render() {
    var r = calc(), name = st.m === 'c' ? L10N({ he: 'מודל ', fr: 'Modèle ', es: 'Modelo ' }) + st.P + 'B' : M[st.m][0];
    $('vr-total').textContent = f(r.tot) + L10N({ he: ' GB', fr: ' Go', es: ' GB' });
    var mode = { inf: L10N({ he: 'הרצה (inference)', fr: 'Inférence', es: 'Inferencia' }), lora: L10N({ he: 'אימון LoRA / QLoRA', fr: 'Entraînement LoRA / QLoRA', es: 'Entrenamiento LoRA / QLoRA' }), full: L10N({ he: 'אימון מלא', fr: 'Entraînement complet', es: 'Entrenamiento completo' }) }[st.mode];
    $('vr-what').textContent = name + ' · ' + mode + L10N({ he: ' · הקשר ', fr: ' · contexte ', es: ' · contexto ' }) + st.ctx.toLocaleString('he-IL') + L10N({ he: ' טוקנים', fr: ' tokens', es: ' tokens' });
    $('vr-bars').innerHTML = r.parts.map(function (p) {
      return '<li><span>' + p[0] + '</span><b>' + f(p[1]) + L10N({ he: ' GB', fr: ' Go', es: ' GB' }) + '</b><i style="width:' + Math.max(2, p[1] / r.tot * 100).toFixed(1) + '%"></i></li>';
    }).join('');
    var fit = T.gpus.filter(function (g) { return g.vram >= r.tot; }).sort(function (a, b) { return a.vram - b.vram || a.w - b.w; });
    var html = fit.slice(0, 8).map(function (g) {
      return '<li><b>' + g.name + '</b><span><bdi>' + g.vram + L10N({ he: ' GB', fr: ' Go', es: ' GB' }) + '</bdi> · ' + T.fam[g.fam] + '</span></li>';
    }).join('');
    if (!fit.length) {
      var big = T.gpus.filter(function (g) { return g.fam === 'dc'; }).sort(function (a, b) { return b.vram - a.vram; }).slice(0, 3);
      html = big.map(function (g) {
        return '<li><b>' + Math.ceil(r.tot / (g.vram * 0.9)) + ' × ' + g.name + '</b><span><bdi>' + g.vram + L10N({ he: ' GB</bdi> כל אחד, מחולק בין כמה כרטיסים</span></li>', fr: ' Go</bdi> chacune, réparti entre plusieurs cartes</span></li>', es: ' GB</bdi> cada una, repartido entre varias tarjetas</span></li>' });
      }).join('');
      $('vr-fit-h').textContent = L10N({ he: 'אין כרטיס יחיד שמספיק. צריך כמה:', fr: 'Aucune carte seule ne suffit. Il en faut plusieurs :', es: 'Ninguna tarjeta por sí sola alcanza. Se necesitan varias:' });
    } else $('vr-fit-h').textContent = L10N({ he: 'כרטיסים שמספיקים (הקטן ביותר ראשון):', fr: 'Cartes suffisantes (la plus petite d\'abord) :', es: 'Tarjetas suficientes (la más pequeña primero):' });
    $('vr-fit').innerHTML = html;
    T.wa($('vr-wa'), L10N({ he: 'מחשבון VRAM: ', fr: 'Calculateur VRAM : ', es: 'Calculadora de VRAM: ' }) + name + ', ' + mode + L10N({ he: ' – צריך בערך ', fr: ' : il faut environ ', es: ': se necesitan aproximadamente ' }) + f(r.tot) + L10N({ he: ' GB זיכרון בכרטיס מסך.\n', fr: ' Go de mémoire graphique.\\n', es: ' GB de memoria gráfica.\n' }) +
      (fit.length ? L10N({ he: 'מספיק למשל: ', fr: 'Par exemple, suffisant : ', es: 'Por ejemplo, alcanza con: ' }) + fit.slice(0, 3).map(function (g) { return g.name; }).join(', ') + '\n' : '') +
      L10N({ he: 'חישבתי כאן: https://hakelim.com/kelim/tichnut/vram/', fr: 'Calculé ici : https://hakelim.com/kelim/tichnut/vram/fr/', es: 'Calculado aquí: https://hakelim.com/kelim/tichnut/vram/es/' }));
    T.save(KEY, st);
  }

  fill(); render();
  $('vr-form').addEventListener('input', function () { read(); $('vr-custom').hidden = st.m !== 'c'; render(); });
  $('vr-form').addEventListener('change', function () { read(); render(); T.used('tichnut_vram', 'add'); });
  $('vr-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('vr-wa').addEventListener('click', function () { T.used('tichnut_vram', 'wa'); });
  $('vr-reset').addEventListener('click', function () { st = JSON.parse(JSON.stringify(def)); fill(); render(); });
})();
