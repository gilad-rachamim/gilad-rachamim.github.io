/* הפותר – שאלות בגרות במתמטיקה עם דרך מלאה ובדיקה (/limudim/poter/)
   השרת: Cloudflare Worker limudim-poter (tools/poter-worker). כאן רק קלט, המתנה ותצוגה. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('pt-app')) return;

  var API = 'https://limudim-poter.gilad4049.workers.dev';
  try { // בדיקה מקומית: ?api=http://127.0.0.1:8899
    var qa = new URLSearchParams(location.search).get('api');
    if (qa && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(qa)) API = qa;
  } catch (_) {}

  var usedOnce = {};
  function used(action) { if (usedOnce[action]) return; usedOnce[action] = 1; if (window.toolUsed) window.toolUsed('poter', { action: action }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- רמה ----------
  var level = +(store('pt-lv') || 5);
  var lvBtns = document.querySelectorAll('#pt-app .cx-lv button');
  function setLv(n) {
    level = n; store('pt-lv', String(n));
    for (var i = 0; i < lvBtns.length; i++) { var on = +lvBtns[i].getAttribute('data-lv') === n; lvBtns[i].classList.toggle('on', on); lvBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  for (var i = 0; i < lvBtns.length; i++) lvBtns[i].addEventListener('click', function () { setLv(+this.getAttribute('data-lv')); });
  setLv(level);

  // ---------- דוגמאות לפי נושא (רק ממלאות את התיבה; שלוש הראשונות כבר נפתרו ונבדקו – מגיעות מהזיכרון מיד) ----------
  var EX = {
    rakevet: [3, 'Un tren sale de la ciudad A hacia la ciudad B a 80 km/h. Una hora más tarde, un segundo tren sale de la ciudad A hacia la ciudad B, por el mismo trayecto, a 100 km/h.\na. ¿Cuántas horas después de su salida alcanzará el segundo tren al primero?\nb. ¿A qué distancia de la ciudad A ocurrirá?\nc. La distancia entre la ciudad A y la ciudad B es de 600 km. ¿Qué tren llegará primero a la ciudad B y con cuánta ventaja sobre el otro?'],
    ahuzim: [3, 'El precio de un producto aumentó un 20 % y luego bajó un 20 %. Después de estos cambios es de 480 shekels.\na. ¿Cuál era el precio inicial del producto?\nb. ¿En qué porcentaje varió el precio en total y en qué sentido?\nc. Se deposita una suma en un plan de ahorro con interés compuesto del 3 % anual. ¿Después de cuántos años completos la suma se habrá multiplicado por primera vez por al menos 1,5?'],
    mashik: [4, 'Sea la función f(x) = x^3 - 3x^2 + 4.\na. Halle los extremos de la función, indique su tipo y los intervalos de crecimiento y de decrecimiento.\nb. Halle el punto de inflexión de la función.\nc. Halle la ecuación de la recta tangente a la curva en el punto de inflexión.\nd. Calcule el área limitada por la curva de la función y el eje de las abscisas.'],
    shetach: [5, 'Sean las funciones f(x) = e^x y g(x) = e^(-x).\na. Halle el punto de intersección de las dos curvas.\nb. Calcule el área limitada por las dos curvas y la recta x = 1.'],
    sidra: [4, 'En una progresión aritmética, el primer término es 5 y la diferencia es 3.\na. Halle el término 20 de la progresión.\nb. Halle la suma de los primeros 20 términos.\nc. ¿Cuántos términos hay que sumar desde el inicio de la progresión para que la suma sea igual a 440?'],
    hastabrut: [3, 'Una urna contiene 5 bolas rojas y 3 bolas azules. Se extraen dos bolas una tras otra, sin reposición.\na. ¿Cuál es la probabilidad de que las dos bolas sean rojas?\nb. ¿Cuál es la probabilidad de que las bolas sean de colores distintos?\nc. Se sabe que la segunda bola es azul. ¿Cuál es la probabilidad de que la primera sea roja?'],
    trigo: [4, 'En el triángulo ABC se dan: AB = 8 cm, AC = 5 cm y el ángulo BAC igual a 60°.\na. Calcule la longitud del lado BC.\nb. Calcule el área del triángulo.\nc. Calcule la medida del ángulo ABC.'],
    avoda: [3, 'Dos obreros terminan juntos un trabajo en 6 horas. Solo, el primero tarda 5 horas menos que el segundo solo.\na. ¿Cuántas horas necesita cada uno para terminar el trabajo solo?\nb. El primero trabajó solo durante 3 horas y luego se le unió el segundo. ¿Cuánto tiempo trabajaron juntos hasta el final?']
  };
  var exBtns = document.querySelectorAll('#pt-app .pt-topics button');
  for (var e = 0; e < exBtns.length; e++) exBtns[e].addEventListener('click', function () {
    var x = EX[this.getAttribute('data-ex')]; if (!x) return;
    setLv(x[0]); $('pt-q').value = x[1]; $('pt-q').focus(); used('example');
  });

  // ---------- צילום ----------
  var image = null; // {mime, data}
  function loadImage(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', 0.88);
      image = { mime: 'image/jpeg', data: d.split(',')[1] };
      $('pt-imgp').src = d; $('pt-img').hidden = false;
      URL.revokeObjectURL(url); used('photo');
    };
    img.onerror = function () { showErr('No se puede abrir la imagen. Pruebe con otra foto o escriba la pregunta.'); };
    img.src = url;
  }
  $('pt-file').addEventListener('change', function () { loadImage(this.files && this.files[0]); this.value = ''; });
  $('pt-imgx').addEventListener('click', function () { image = null; $('pt-img').hidden = true; $('pt-imgp').removeAttribute('src'); });
  $('pt-q').addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var j = 0; j < items.length; j++) if (items[j].kind === 'file' && /^image\//.test(items[j].type)) { e.preventDefault(); loadImage(items[j].getAsFile()); return; }
  });

  // ---------- קול ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  var mic = $('pt-mic'), micNote = $('pt-mic-note');
  if (!SR) { mic.hidden = true; }
  mic.addEventListener('click', function () {
    if (listening) { rec && rec.stop(); return; }
    rec = new SR(); rec.lang = 'es-419'; rec.interimResults = false; rec.continuous = true;
    var ta = $('pt-q');
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
        var t = e.results[k][0].transcript.trim();
        ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t;
      }
    };
    rec.onend = function () { listening = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Dictar'; micNote.hidden = true; };
    rec.onerror = function (e) { if (e.error === 'not-allowed') { micNote.hidden = false; micNote.textContent = 'Por favor, permita el acceso al micrófono en el navegador.'; } };
    try { rec.start(); } catch (_) { return; }
    listening = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Detener';
    micNote.hidden = false; micNote.textContent = 'Escuchando… Diga la pregunta despacio, con todas sus partes. Por ejemplo: «sea la función f de x igual a x al cuadrado menos cuatro».';
    used('voice');
  });

  // ---------- שליחה ----------
  var timers = [];
  function stage(n) {
    var lis = document.querySelectorAll('#pt-stages li');
    for (var k = 0; k < lis.length; k++) { var s = +lis[k].getAttribute('data-s'); lis[k].className = s < n ? 'done' : s === n ? 'now' : ''; }
    $('pt-stage').textContent = ['Leyendo la pregunta…', 'Resolviendo inciso por inciso…', 'Reemplazando y comprobando con la calculadora…', 'El segundo verificador resuelve y compara…', 'Corrigiendo y volviendo a verificar…'][n] || '';
  }
  function busy(on) {
    $('pt-wait').hidden = !on; $('pt-go').disabled = on;
    timers.forEach(clearTimeout); timers = [];
    if (on) {
      stage(0);
      [[5000, 1], [60000, 2], [70000, 3], [170000, 4]].forEach(function (t) { timers.push(setTimeout(function () { stage(t[1]); }, t[0])); });
    }
  }
  function showErr(msg) { var e = $('pt-err'); e.hidden = !msg; e.textContent = msg || ''; }

  $('pt-go').addEventListener('click', function () {
    var text = $('pt-q').value.trim();
    showErr('');
    if (!text && !image) { showErr('Escriba, fotografíe o dicte una pregunta.'); $('pt-q').focus(); return; }
    if (listening && rec) rec.stop();
    busy(true); $('pt-out').innerHTML = '';
    used('solve');
    var payload = JSON.stringify({ text: text, image: image, level: level });
    // השרת שולח רווחים בזמן העבודה ("סימן חיים") ואת התשובה בסוף. אם החיבור נקטע – מנסים שוב:
    // השרת ממשיך לפתור גם בלי הדפדפן, והניסיון הבא מקבל את הפתרון מהזיכרון.
    function attempt(n) {
      fetch(API + '/solve', { method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: payload })
        .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) {} return { s: r.status, j: j }; }); })
        .then(function (x) {
          var j = x.j || {};
          if (x.s === 200 && !j.error && !j.parts && j.readable !== false && n < 3) return retry(n); // תשובה ריקה = נקטע באמצע
          busy(false);
          if (x.s === 429 || j.error === 'quota') return showErr('Ha llegado a las 12 preguntas del día. Podrá continuar mañana. Así el servicio sigue siendo gratuito para todos.' + (document.documentElement.classList.contains('in-app') ? '' : ' Socios del proyecto: sin límite, con el código de socio que está arriba.'));
          if (x.s !== 200 || j.error) return showErr(j.busy ? 'El solucionador está muy solicitado en este momento, o se agotó el cupo gratuito del día. Vuelva a intentarlo en unos minutos y, si vuelve a ocurrir, mañana por la mañana.' : 'Ocurrió un error. Vuelva a intentarlo en un momento.');
          render(j);
        })
        .catch(function () { if (n < 3) return retry(n); busy(false); showErr('No hay conexión con el servidor. Revise su conexión a internet y vuelva a intentarlo.'); });
    }
    function retry(n) { $('pt-stage').textContent = 'La conexión se interrumpió un momento; sigo esperando la solución…'; setTimeout(function () { attempt(n + 1); }, 4000); }
    attempt(0);
  });

  function demo(scroll) {
    showErr(''); used('demo');
    fetch('/assets/limudim-poter-demo-es.json').then(function (r) { return r.json(); }).then(function (j) { render(j, true, scroll); }).catch(function () { showErr('No se pudo cargar el ejemplo.'); });
  }
  $('pt-demo').addEventListener('click', function () { demo(true); });
  if (/[?&]demo=1/.test(location.search)) demo(false); // קישור ישיר לדוגמה

  // ---------- תצוגה ----------
  function tex(el, s) {
    if (window.katex) { try { window.katex.render(String(s), el, { throwOnError: false, displayMode: false, output: 'html' }); return; } catch (_) {} }
    el.textContent = s;
  }
  function verdictHtml(v) {
    if (!v) return '';
    if (v.ok) return '<div class="pt-badge ok"><b>✓ Verificado</b><span>Un segundo verificador obtuvo las mismas respuestas' + (v.passed ? ', y ' + v.passed + ' verificación(es) con la calculadora son correctas' : '') + '.</span></div>';
    var why = [];
    if (v.disagree) why.push('Desacuerdo del segundo verificador en ' + (v.disagree === 1 ? 'un inciso' : v.disagree + ' incisos'));
    if (v.failed) why.push((v.failed === 1 ? 'una verificación' : v.failed + ' verificaciones') + ' con la calculadora fallida(s)');
    return '<div class="pt-badge warn"><b>⚠️ Para revisar con el profesor</b><span>' + esc(why.join(', ') || 'No pudimos verificar todos los incisos') + '. El inciso en cuestión indica exactamente qué.</span></div>';
  }

  function render(d, demo, scroll) {
    var out = $('pt-out'); out.innerHTML = '';
    if (!d || d.readable === false) {
      showErr('No se pudo leer la pregunta. ' + (d && d.question_text ? d.question_text : 'Vuelva a tomar la foto con buena iluminación, o escriba la pregunta.'));
      return;
    }
    var vparts = {}, checks = d.checks || [];
    ((d.verdict && d.verdict.parts) || []).forEach(function (p) { vparts[p.label] = p; });
    var sheet = document.createElement('article'); sheet.className = 'cx-sheet pt-sheet';
    var h = (demo ? '<p class="pt-demo-tag">Ejemplo – 35482, verano 2024, pregunta 5</p>' : '') + verdictHtml(d.verdict);
    if (d.topic) h += '<p class="pt-topic">' + esc(d.topic) + '</p>';
    h += '<details class="pt-qtext"' + (image ? '' : '') + '><summary>La pregunta tal como la entendió el solucionador</summary><p>' + esc(d.question_text).replace(/\n/g, '<br>') + '</p></details>';
    if ((d.given || []).length) h += '<h3>Datos</h3><ul class="pt-given">' + d.given.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
    sheet.innerHTML = h;

    (d.parts || []).forEach(function (p) {
      var sec = document.createElement('section'); sec.className = 'pt-part';
      var vp = vparts[p.label];
      var mark = vp ? (vp.agree === false ? '<span class="pt-mk warn" title="El segundo verificador no está de acuerdo">⚠️</span>' : (vp.checks_bad ? '<span class="pt-mk warn">⚠️</span>' : '<span class="pt-mk ok" title="Verificado">✓</span>')) : '';
      sec.innerHTML = '<h3>Inciso ' + esc(p.label) + ' ' + mark + '</h3>' + (p.ask ? '<p class="pt-ask">' + esc(p.ask) + '</p>' : '');
      var ol = document.createElement('ol'); ol.className = 'cx-steps';
      (p.steps || []).forEach(function (s) {
        var li = document.createElement('li');
        li.appendChild(document.createTextNode(s.say || ''));
        if (s.math) { var m = document.createElement('div'); m.className = 'pt-math'; m.setAttribute('dir', 'ltr'); tex(m, s.math); li.appendChild(m); }
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      var ans = document.createElement('div'); ans.className = 'cx-ans pt-ans';
      ans.innerHTML = '<span>Respuesta:</span> <b dir="auto"></b>'; ans.querySelector('b').textContent = p.answer || '';
      sec.appendChild(ans);
      if (vp && vp.agree === false) {
        var w = document.createElement('p'); w.className = 'pt-dis';
        w.textContent = 'El segundo verificador obtuvo: ' + (vp.other || '—') + (vp.why ? '. ' + vp.why : '');
        sec.appendChild(w);
      }
      var mine = checks.filter(function (c) { return String(c.part) === String(p.label); });
      if (mine.length) {
        var ul = document.createElement('ul'); ul.className = 'pt-checks';
        mine.forEach(function (c) {
          var li = document.createElement('li');
          li.className = c.pass === true ? 'ok' : c.pass === false ? 'bad' : 'skip';
          li.textContent = (c.pass === true ? '✓ ' : c.pass === false ? '✗ ' : '– ') + (c.what || 'Verificación con la calculadora') + (c.pass === false ? ' (fallida)' : c.skip ? ' (no verificado)' : '');
          ul.appendChild(li);
        });
        var cap = document.createElement('p'); cap.className = 'pt-chcap'; cap.textContent = 'Verificaciones con la calculadora:';
        sec.appendChild(cap); sec.appendChild(ul);
      }
      sheet.appendChild(sec);
    });
    if (d.tip) { var tp = document.createElement('p'); tp.className = 'note pt-tip'; tp.textContent = '💡 ' + d.tip; sheet.appendChild(tp); }
    out.appendChild(sheet);

    var act = document.createElement('div'); act.className = 'btns pt-act';
    act.innerHTML = '<button type="button" class="btn" id="pt-again">Nueva pregunta</button><button type="button" class="btn" id="pt-print">Imprimir</button>';
    out.appendChild(act);
    $('pt-again').addEventListener('click', function () { $('pt-q').value = ''; $('pt-imgx').click(); out.innerHTML = ''; $('pt-q').focus(); window.scrollTo({ top: $('pt-in').offsetTop - 20, behavior: 'smooth' }); });
    $('pt-print').addEventListener('click', function () { used('print'); window.print(); });
    if (!demo) {
      var sp = document.createElement('div'); sp.className = 'mx-support no-print';
      sp.innerHTML = '<p>💛 El solucionador es gratuito y requirió muchas horas de trabajo. Si le ayuda, puede contribuir a mantener el proyecto, aunque sea con una pequeña suma.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoyar el proyecto</a>';
      sp.querySelector('a').addEventListener('click', function () { used('support_click'); });
      out.appendChild(sp);
    }
    if (d.cached) { var cf = document.createElement('p'); cf.className = 'note'; cf.textContent = '⚡ Alguien ya hizo esta pregunta: la solución verificada llegó de inmediato (y no se cuenta en su cupo).'; out.appendChild(cf); }
    if (typeof d.left === 'number') { var lf = document.createElement('p'); lf.className = 'note'; lf.textContent = 'Le quedan hoy ' + d.left + ' pregunta(s).'; out.appendChild(lf); }
    if (scroll !== false) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
