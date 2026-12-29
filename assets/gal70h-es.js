(function () {
  var root = document.querySelector('[data-g70]');
  if (!root) return;
  var kind = root.getAttribute('data-g70');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var copy = function (t, b) {
    navigator.clipboard.writeText(t).then(function () {
      var o = b.textContent; b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = o; }, 1500);
    });
  };
  var say = function (t) {
    if (!window.speechSynthesis) { status('Su navegador no permite reproducir audio'); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.speak(u);
  };

  if (kind === 'quotes') {
    var all = $$('.g70-q p');
    $('[data-g70-random]').onclick = function () { $('[data-pick]').textContent = all[rnd(all.length)].textContent; };
  }

  if (kind === 'chalomot') {
    var f = $('[data-g70-filter]');
    f.addEventListener('input', function () {
      var q = f.value.trim(), n = 0;
      $$('[data-item]').forEach(function (e) {
        var hit = !q || e.textContent.indexOf(q) > -1; e.hidden = !hit; if (hit) n++;
      });
      status(q ? (n ? n + ' resultados' : 'No aparece en este texto. Pruebe con otra palabra.') : '');
    });
  }

  if (kind === 'maadif') {
    var data = JSON.parse($('[data-q]').textContent), cats = Object.keys(data), cat = cats[0], cur, used = {};
    var opts = $$('[data-g70-opt]');
    var next = function () {
      var list = data[cat], u = used[cat] = used[cat] || [];
      if (u.length >= list.length) u.length = 0;
      var i; do { i = rnd(list.length); } while (u.indexOf(i) > -1);
      u.push(i); cur = list[i];
      opts.forEach(function (b, k) { b.textContent = cur[k]; b.setAttribute('aria-pressed', 'false'); });
      status('Pregunta ' + u.length + ' de ' + list.length);
    };
    var pick = function (name) {
      cat = name;
      $$('[data-g70-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g70-cat') === name); });
      next();
    };
    $$('[data-g70-cat]').forEach(function (b) { b.onclick = function () { pick(b.getAttribute('data-g70-cat')); }; });
    opts.forEach(function (b) {
      b.onclick = function () {
        opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        status('Usted eligió: ' + b.textContent + '. Ahora explique por qué.');
      };
    });
    $('[data-g70-next]').onclick = next;
    $('[data-g70-share]').onclick = function () { copy('¿Qué prefiere usted: ' + cur[0] + ' o ' + cur[1] + '?', this); };
    pick(cat);
  }

  $$('[data-g70-say]').forEach(function (b) { b.onclick = function () { say(b.getAttribute('data-g70-say')); }; });

  if (kind === 'days') {
    var pairs = JSON.parse($('[data-quiz]').textContent);
    var ask = function () {
      var i = rnd(pairs.length), opts2 = [i];
      while (opts2.length < 3) { var j = rnd(pairs.length); if (opts2.indexOf(j) < 0) opts2.push(j); }
      opts2.sort(function () { return Math.random() - 0.5; });
      $('[data-quiz-q]').textContent = '¿Qué significa ' + pairs[i][0] + '?';
      var box = $('[data-quiz-a]'); box.textContent = ''; status('');
      opts2.forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'g70-b'; b.textContent = pairs[k][1];
        b.onclick = function () { status(k === i ? '¡Correcto! ✓' : 'No. Inténtelo de nuevo.'); };
        box.appendChild(b);
      });
    };
    $('[data-g70-quiz]').onclick = ask; ask();
  }

  if (kind === 'numbers') {
    var O = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    var T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    var small = function (n) {
      var r = [];
      if (n >= 100) { r.push(O[Math.floor(n / 100)] + ' hundred'); n %= 100; }
      if (n >= 20) { r.push(T[Math.floor(n / 10)] + (n % 10 ? '-' + O[n % 10] : '')); } else if (n) { r.push(O[n]); }
      return r.join(' ');
    };
    var words = function (n) {
      if (!n) return 'zero';
      var r = [];
      [[1e6, 'million'], [1e3, 'thousand']].forEach(function (s) {
        if (n >= s[0]) { r.push(small(Math.floor(n / s[0])) + ' ' + s[1]); n %= s[0]; }
      });
      if (n) r.push(small(n));
      return r.join(' ');
    };
    var inp = $('[data-g70-num]'), out = $('[data-num-out]');
    var run = function () {
      var v = Number(inp.value);
      out.textContent = inp.value !== '' && v >= 0 && v <= 999999999 && v % 1 === 0 ? words(v) : '–';
    };
    inp.addEventListener('input', run); run();
    $('[data-g70-numsay]').onclick = function () { say(out.textContent); };
    $('[data-g70-numcopy]').onclick = function () { copy(out.textContent, this); };
  }

  if (kind === 'bracha') {
    var nm = $('[data-g70-name]');
    $$('[data-g70-bracha]').forEach(function (b) {
      b.onclick = function () {
        var n = nm.value.trim(), t = b.parentNode.querySelector('[data-bracha]').textContent;
        copy(n ? n + ', ' + t : t, b);
      };
    });
  }

  if (kind === 'cats') {
    var sel = 'all';
    var filter = function (k) {
      sel = k;
      $$('[data-kind]').forEach(function (e) { e.hidden = k !== 'all' && e.getAttribute('data-kind') !== k; });
      $$('[data-g70-kind]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g70-kind') === k); });
    };
    $$('[data-g70-kind]').forEach(function (b) { b.onclick = function () { filter(b.getAttribute('data-g70-kind')); }; });
    $('[data-g70-draw]').onclick = function () {
      var l = $$('[data-kind]').filter(function (e) { return !e.hidden; });
      $('[data-name-out]').textContent = l[rnd(l.length)].textContent;
    };
    filter('all');
  }

  if (kind === 'guitar') {
    var ctx, NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
    var audio = function () { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); return ctx; };
    $$('[data-g70-tone]').forEach(function (b) {
      b.onclick = function () {
        var c = audio(), o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.value = Number(b.getAttribute('data-g70-tone'));
        g.gain.setValueAtTime(0.4, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2.5);
        o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 2.5);
        status('Nota tocada: ' + b.textContent);
      };
    });
    var detect = function (buf, rate) {
      var n = buf.length, rms = 0, i, lag;
      for (i = 0; i < n; i++) rms += buf[i] * buf[i];
      if (Math.sqrt(rms / n) < 0.01) return 0;
      var half = n >> 1, min = Math.floor(rate / 500), max = Math.min(half, Math.floor(rate / 60)), d = [], sum = 0;
      for (lag = 1; lag <= max; lag++) {
        var s = 0;
        for (i = 0; i < half; i++) { var x = buf[i] - buf[i + lag]; s += x * x; }
        sum += s; d[lag] = s * lag / (sum || 1);
      }
      for (lag = min; lag < max; lag++) {
        if (d[lag] < 0.15) {
          while (lag + 1 < max && d[lag + 1] < d[lag]) lag++;
          var a = d[lag - 1], b = d[lag], c = d[lag + 1], den = a - 2 * b + c;
          return rate / (lag + (den ? (a - c) / (2 * den) : 0));
        }
      }
      return 0;
    };
    var running = false;
    $('[data-g70-mic]').onclick = function () {
      if (running) return;
      var c = audio();
      if (!navigator.mediaDevices) { status('Su navegador no admite el micrófono'); return; }
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
        running = true;
        var an = c.createAnalyser(); an.fftSize = 4096; c.createMediaStreamSource(stream).connect(an);
        var buf = new Float32Array(an.fftSize);
        status('Pulse una sola cuerda');
        setInterval(function () {
          an.getFloatTimeDomainData(buf);
          var f = detect(buf, c.sampleRate);
          if (!f) return;
          var m = 69 + 12 * Math.log(f / 440) / Math.LN2, near = Math.round(m), cents = Math.round((m - near) * 100);
          $('[data-note]').textContent = NAMES[near % 12] + ' · ' + f.toFixed(1) + ' Hz';
          $('[data-needle]').style.left = (50 + Math.max(-50, Math.min(50, cents))) + '%';
          status(Math.abs(cents) <= 5 ? '¡Afinada! ✓' : (cents < 0 ? 'Muy grave: tense la cuerda' : 'Muy aguda: afloje la cuerda'));
        }, 120);
      }, function () { status('No hay acceso al micrófono. Autorícelo en el navegador.'); });
    };
  }

  if (kind === 'pdf') {
    var V = '/assets/vendor/', file, btn2 = $('[data-g70-compress]'), input = $('[data-g70-file]'), drop = $('[data-drop]');
    var load = function (src) {
      return new Promise(function (ok, no) {
        var s = document.createElement('script'), t = setTimeout(no, 45000); s.src = src; s.onload = function () { clearTimeout(t); ok(); }; s.onerror = function () { clearTimeout(t); no(); }; document.head.appendChild(s);
      });
    };
    var mb = function (n) { return (n / 1048576).toFixed(2) + ' MB'; };
    var choose = function (f) {
      if (!f) return;
      file = f; btn2.disabled = false; status(f.name + ' · ' + mb(f.size)); $('[data-result]').textContent = '';
    };
    input.onchange = function () { choose(input.files[0]); };
    drop.ondragover = function (e) { e.preventDefault(); };
    drop.ondrop = function (e) { e.preventDefault(); choose(e.dataTransfer.files[0]); };
    var libs;
    btn2.onclick = async function () {
      btn2.disabled = true;
      try {
        status('Cargando…');
        libs = libs || Promise.all([load(V + 'pdfjs/pdf.min.js'), load(V + 'pdf-lib/pdf-lib.min.js')]);
        await libs;
        pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js';
        var lv = { light: [2, 0.8], mid: [1.5, 0.65], strong: [1.1, 0.5] }[$('[data-g70-level]').value];
        var doc = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        var src = await Promise.race([doc, new Promise(function (ok, no) { setTimeout(no, 60000); })]);
        var out = await PDFLib.PDFDocument.create();
        for (var i = 1; i <= src.numPages; i++) {
          status('Página ' + i + ' de ' + src.numPages);
          var page = await src.getPage(i), base = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: lv[0] });
          var cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
          var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvasContext: g, viewport: vp }).promise;
          var img = await out.embedJpg(cv.toDataURL('image/jpeg', lv[1]));
          out.addPage([base.width, base.height]).drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
        }
        var bytes = await out.save(), res = $('[data-result]');
        res.textContent = '';
        if (bytes.length >= file.size) {
          status('El archivo ya es liviano: la compresión no lo redujo (' + mb(file.size) + '). Es mejor conservar el original.');
        } else {
          status('Reducido de ' + mb(file.size) + ' a ' + mb(bytes.length));
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          a.download = file.name.replace(/\.pdf$/i, '') + '-small.pdf';
          a.className = 'g70-b g70-main'; a.textContent = 'Descargar el archivo comprimido';
          res.appendChild(a);
        }
      } catch (e) {
        libs = null;
        status('No se pudo abrir el archivo. Si está protegido con contraseña, quítela primero.');
      }
      btn2.disabled = false;
    };
  }
})();
