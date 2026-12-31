/* הכיתה הווירטואלית – פורטל המורה (/limudim/kita/).
   כל הכיתות וההקבצות של המורה בקישור אישי אחד (#t=), מטלות עם דפי עבודה מועלים, מחשבון / סרטון / שיעור לכל תרגיל,
   שאלות לכיתה עם ניהול, התלמידים והנקודות. השרת: kelim-kita (tools/kita-worker). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('kp-app')) return;
  var API = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('kita-api'):null); if (o) return o; } catch (e) {} return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8796' : 'https://kelim-kita.gilad4049.workers.dev'; })();
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var usedOnce = {};
  function used(a, again) { if (usedOnce[a] && !again) return; usedOnce[a] = 1; if (window.toolUsed) window.toolUsed('kita_portal', { action: a }); }
  function call(path, body) {
    var ctl = window.AbortController ? new AbortController() : null; if (ctl) setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (d) { d._s = r.status; return d; }); })
      .catch(function () { return { _s: 0, error: 'No se puede conectar con el servidor en este momento. Revise su conexión a internet e intente de nuevo.' }; });
  }
  function admin(act, x) { return call('/c/' + C.code + '/admin', Object.assign({ key: C.key, act: act }, x || {})); }
  function ago(t) {
    if (!t) return '—';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'En este momento'; if (m < 60) return '' + m + ' min'; var h = Math.round(m / 60); if (h < 24) return '' + h + ' h';
    var d = Math.round(h / 24); return d < 8 ? '' + d + ' días' : new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric' });
  }
  function toast(msg) { var t = $('kp-toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 4500); }
  function err(id, msg) { var e = $(id); e.hidden = !msg; e.textContent = msg || ''; }
  function copy(text, okMsg) { try { navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, function () { prompt('Copiar:', text); }); } catch (e) { prompt('Copiar:', text); } }
  var TOPICS = [["seder", "Orden de las operaciones"], ["shvarim", "Suma y resta de fracciones"], ["achuzim", "Porcentajes"], ["mishvaa", "Ecuaciones con una incógnita"], ["pilug", "Quitar paréntesis y reducir términos semejantes"], ["pitagoras", "Teorema de Pitágoras"], ["shorashim", "Ecuaciones cuadráticas y la fórmula cuadrática"], ["kefel", "Tabla de multiplicar"], ["shetach", "Área y perímetro"], ["kefel-shvarim", "Multiplicación y división de fracciones"], ["chezkot", "Exponentes"], ["maarechet", "Sistema de ecuaciones"], ["hiluk", "División larga"], ["asroni", "Decimales"], ["memutza", "Promedio"], ["yachas", "Razón y proporción"], ["histabrut", "Probabilidad"], ["kav", "Función lineal y gráfica"], ["sidra", "Progresión aritmética"], ["merchak", "Distancia entre puntos y punto medio de un segmento"], ["parabola", "Función cuadrática: vértice y cortes con los ejes"], ["trigo", "Trigonometría en un triángulo rectángulo"], ["gdila", "Crecimiento y decrecimiento (interés)"], ["stiya", "Mediana, moda y desviación estándar"], ["nigzeret", "Derivada de un polinomio"], ["mashik", "Ecuación de una recta tangente"], ["kitzon", "Puntos extremos"], ["integral", "Integrales y área bajo una gráfica"], ["maagal", "Ecuación de una circunferencia"], ["normalit", "Distribución normal"], ["handasit", "Progresión geométrica"], ["sinusim", "Ley de los senos, ley de los cosenos y área de un triángulo"], ["tnua", "Problemas de movimiento y de trabajo"], ["merchav", "Trigonometría en el espacio: la caja"], ["rationalit", "Función racional: dominio y asíntotas"], ["shoresh-f", "Función raíz cuadrada: dominio y derivada"], ["etz", "Probabilidad: diagramas de árbol y probabilidad condicional"], ["trig-nigzeret", "Derivada de seno y coseno"], ["vektor", "Vectores"], ["merukav", "Números complejos"], ["logaritm", "Logaritmos y ecuaciones exponenciales"], ["exp-ln", "La derivada de e y de ln"], ["piramida", "Pirámide: arista, altura y ángulos"], ["dimyon", "Triángulos semejantes"], ["zaviot-maagal", "Ángulos en una circunferencia"], ["parametr", "Análisis de funciones con parámetro"], ["induktzia", "Inducción"], ["nefach-sivuv", "Volumen de un sólido de revolución"]];

  // ---------- הפורטל האישי: קישור אחד לכל הכיתות (#t=tid.tkey) ----------
  var HUB = lsGet('kita-hub', null), CL = [], C = null, tab = 'hw';
  var hp = new URLSearchParams(location.hash.slice(1));
  var ht = (hp.get('t') || '').match(/^([a-z0-9]{10})\.([a-z0-9]{24})$/);
  if (ht) { HUB = { tid: ht[1], tkey: ht[2] }; lsSet('kita-hub', HUB); }
  var addFromLink = /^\d{6}$/.test(hp.get('c') || '') && /^[a-z0-9]{24}$/.test(hp.get('k') || '') ? { code: hp.get('c'), key: hp.get('k'), name: '' } : null;
  var LOCAL = lsGet('kita-teach', []); // כיתות שנפתחו בדפים הקודמים (מחברת / כיתה משחקת) בטלפון הזה

  function hub(act, x) { return call('/t/x', Object.assign({ tid: HUB.tid, tkey: HUB.tkey, act: act }, x || {})); }
  function myLink() { return location.origin + '/limudim/kita/#t=' + HUB.tid + '.' + HUB.tkey; }
  function ensureHub() {
    if (HUB) return Promise.resolve(true);
    return call('/t/new', {}).then(function (d) { if (!d.ok) { toast(d.error); return false; } HUB = { tid: d.tid, tkey: d.tkey }; lsSet('kita-hub', HUB); used('hub_new'); return true; });
  }
  function loadHub() {
    var extra = LOCAL.slice(); if (addFromLink) extra.unshift(addFromLink);
    if (!HUB && !extra.length) { render(); return; }
    ensureHub().then(function (ok) {
      if (!ok) { CL = extra; render(); return; }
      hub('get').then(function (d) {
        if (!d.ok) { $('kp-hub-err').hidden = false; $('kp-hub-err').textContent = d.error; CL = extra; render(); return; }
        CL = d.classes;
        var missing = extra.filter(function (x) { return !CL.some(function (c) { return c.code === x.code; }); });
        (function next(i) {
          if (i >= missing.length) { render(); return; }
          hub('add', { code: missing[i].code, key: missing[i].key, name: missing[i].name }).then(function (r) { if (r.ok) CL = r.classes; next(i + 1); });
        })(0);
      });
    });
  }

  // ---------- הכיתות ----------
  function render() {
    $('kp-loading').hidden = true;
    var cur = lsGet('kita-portal-cur', '');
    if (addFromLink) cur = addFromLink.code;
    C = CL.filter(function (c) { return c.code === cur; })[0] || CL[0] || null;
    $('kp-classes').innerHTML = CL.map(function (c) { return '<button type="button" class="kp-cl' + (C && c.code === C.code ? ' on' : '') + '" data-code="' + c.code + '"' + (C && c.code === C.code ? ' aria-current="true"' : '') + '><b>' + esc(c.name) + '</b><span dir="ltr">' + c.code + '</span></button>'; }).join('') +
      '<button type="button" class="kp-cl kp-cl-new" id="kp-new-b">➕ Clase / grupo</button>';
    $('kp-mine').hidden = !HUB || !CL.length;
    if (HUB) $('kp-mylink').value = myLink();
    $('kp-start').hidden = !!CL.length; $('kp-new').hidden = !!CL.length;
    if (!CL.length) { $('kp-class').hidden = true; return; }
    openClass();
  }
  $('kp-classes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'kp-new-b') { $('kp-new').hidden = false; $('kp-cname').focus(); return; }
    lsSet('kita-portal-cur', b.dataset.code); addFromLink = null; render();
  });
  $('kp-create').addEventListener('click', function () {
    var b = this; b.disabled = true; err('kp-cerr', '');
    var name = $('kp-cname').value.trim();
    call('/create', { name: name, teacher: $('kp-cteacher').value }).then(function (d) {
      if (!d.ok) { b.disabled = false; return err('kp-cerr', d.error); }
      var c = { code: d.code, key: d.key, name: name };
      LOCAL = [c].concat(LOCAL); lsSet('kita-teach', LOCAL); // גם הדפים הקודמים (מעקב חי, כיתה משחקת) מכירים אותה
      ensureHub().then(function () {
        hub('add', c).then(function (r) {
          b.disabled = false; if (r.ok) CL = r.classes; else CL = [c].concat(CL);
          $('kp-cname').value = ''; $('kp-new').hidden = true; lsSet('kita-portal-cur', c.code); used('class_new', true); render();
          toast('✓ La clase está abierta. Ahora envíe a sus estudiantes el enlace.');
        });
      });
    });
  });
  $('kp-copymine').addEventListener('click', function () { copy(myLink(), '✓ Se copió su enlace personal. Guárdelo en un lugar seguro.'); used('hub_copy'); });
  $('kp-wamine').addEventListener('click', function () { window.open('https://wa.me/?text=' + encodeURIComponent('Mi enlace personal al portal del docente (no lo envíe a los estudiantes):\n' + myLink()), '_blank'); used('hub_wa'); });

  function sLink() { return location.origin + '/limudim/kita/talmidim/?kita=' + C.code; }
  function openClass() {
    $('kp-class').hidden = false;
    $('kp-cl-name').textContent = C.name; $('kp-code').textContent = C.code;
    $('kp-slink').value = sLink();
    $('kp-live').href = '/limudim/machberet/kita/#c=' + C.code + '&k=' + C.key;
    $('kp-gifts').href = '/kelim/chashiva/kita/more/#c=' + C.code + '&k=' + C.key;
    $('kp-proj').href = '/limudim/kita/makren/#c=' + C.code + '&k=' + C.key;
    setTab(tab);
  }
  $('kp-copy').addEventListener('click', function () { copy(sLink(), '✓ Se copió el enlace para estudiantes'); used('slink_copy'); });
  $('kp-wa').addEventListener('click', function () {
    window.open('https://wa.me/?text=' + encodeURIComponent('📚 ' + C.name + ' – nuestro aula virtual\nIngrese aquí, elija un apodo (sin nombres completos) y comience:\n' + sLink() + '\nCódigo de la clase: ' + C.code), '_blank'); used('slink_wa');
  });
  $('kp-rename').addEventListener('click', function () {
    var n = prompt('Nuevo nombre para la clase / grupo:', C.name); if (!n || !n.trim()) return;
    admin('settings', { name: n }).then(function (d) {
      if (!d.ok) return toast(d.error);
      C.name = n.trim(); if (HUB) hub('rename', { code: C.code, name: n }).then(function (r) { if (r.ok) CL = r.classes; render(); }); else render();
    });
  });
  $('kp-remove').addEventListener('click', function () {
    if (!confirm('¿Quitar "' + C.name + '" del portal? La clase no se elimina y puede recuperarla con su enlace de docente.')) return;
    LOCAL = LOCAL.filter(function (c) { return c.code !== C.code; }); lsSet('kita-teach', LOCAL);
    if (HUB) hub('del', { code: C.code }).then(function (r) { if (r.ok) CL = r.classes; render(); });
  });

  // ---------- לשוניות ----------
  var TABS = ['hw', 'forum', 'kids', 'fun', 'par'];
  function setTab(t) {
    tab = t;
    TABS.forEach(function (x) { $('kp-t-' + x).setAttribute('aria-selected', x === t ? 'true' : 'false'); $('kp-p-' + x).hidden = x !== t; });
    if (t === 'hw') loadHw(); else if (t === 'forum') loadForum(); else if (t === 'kids') { loadKids(); loadNotes(); } else if (t === 'fun') { loadKids(); race(); } else loadPar();
  }
  TABS.forEach(function (x) { $('kp-t-' + x).addEventListener('click', function () { setTab(x); used('tab_' + x); }); });
  setInterval(function () { if (!C || document.hidden) return; if (tab === 'forum') loadForum(); else if (tab === 'hw') loadHw(); }, 40000);

  // ---------- מטלה חדשה: דפים ותרגילים ----------
  var PAGES = []; // { data (base64 בלי הקידומת), mime, url }
  function pageThumbs() {
    $('kp-thumbs').innerHTML = PAGES.map(function (p, i) { return '<figure><img src="' + p.url + '" alt="Página ' + (i + 1) + '"><figcaption>Página ' + (i + 1) + ' <button type="button" class="linkish" data-rm="' + i + '" aria-label="Quitar página ' + (i + 1) + '">✕</button></figcaption></figure>'; }).join('');
    $('kp-pgcount').textContent = PAGES.length ? PAGES.length + ' páginas' : '';
    fillPgSelects();
  }
  $('kp-thumbs').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { PAGES.splice(+b.dataset.rm, 1); pageThumbs(); } });
  function shrink(src, cb) { // תמונה -> JPEG ברוחב עד 1500 פיקסלים, עד ~600KB
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, 1500 / w), cv = document.createElement('canvas');
      cv.width = Math.round(w * s); cv.height = Math.round(h * s);
      var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
      var q = 0.82, url = cv.toDataURL('image/jpeg', q);
      while (url.length > 820000 && q > 0.4) { q -= 0.12; url = cv.toDataURL('image/jpeg', q); }
      cb(url);
    };
    img.onerror = function () { cb(null); };
    img.src = src;
  }
  function addUrl(url) { if (url && PAGES.length < 20) PAGES.push({ url: url, data: url.split(',')[1], mime: 'image/jpeg' }); }
  function loadPdfJs(cb) {
    if (window.pdfjsLib) return cb(window.pdfjsLib);
    var s = document.createElement('script'); s.src = '/assets/vendor/pdfjs/pdf.min.js';
    s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js'; cb(window.pdfjsLib); };
    s.onerror = function () { toast('No pude abrir el PDF. Puede tomar una foto de la hoja y subir la imagen.'); };
    document.head.appendChild(s);
  }
  $('kp-files').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files || []); this.value = '';
    $('kp-pgst').textContent = 'Preparando las páginas…';
    (function next(i) {
      if (i >= files.length || PAGES.length >= 20) { $('kp-pgst').textContent = PAGES.length >= 20 ? 'Puede agregar hasta 20 páginas por tarea.' : ''; pageThumbs(); return; }
      var f = files[i];
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
        loadPdfJs(function (pdfjs) {
          f.arrayBuffer().then(function (buf) { return pdfjs.getDocument({ data: buf }).promise; }).then(function (doc) {
            (function pg(n) {
              if (n > doc.numPages || PAGES.length >= 20) { next(i + 1); return; }
              doc.getPage(n).then(function (page) {
                var vp = page.getViewport({ scale: 1 }), sc = Math.min(2.2, 1500 / vp.width), v2 = page.getViewport({ scale: sc });
                var cv = document.createElement('canvas'); cv.width = Math.round(v2.width); cv.height = Math.round(v2.height);
                var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
                page.render({ canvasContext: x, viewport: v2 }).promise.then(function () { shrink(cv.toDataURL('image/png'), function (u) { addUrl(u); pageThumbs(); pg(n + 1); }); });
              });
            })(1);
          }).catch(function () { toast('El archivo ' + f.name + ' no se pudo abrir.'); next(i + 1); });
        });
      } else if (/^image\//.test(f.type)) {
        var r = new FileReader(); r.onload = function () { shrink(r.result, function (u) { addUrl(u); pageThumbs(); next(i + 1); }); }; r.readAsDataURL(f);
      } else next(i + 1);
    })(0);
    used('pages_add');
  });

  function exRow(o) {
    o = o || {};
    var li = document.createElement('li'); li.className = 'kp-exrow';
    li.innerHTML = '<div class="kp-exline"><input class="kh-in kp-exq" dir="ltr" maxlength="200" placeholder="x^2-5x+6=0" aria-label="El ejercicio">' +
      '<label class="kp-frompg"><input type="checkbox" class="kp-pg-on"> De la hoja</label><select class="kh-in kp-pg" aria-label="Qué página" hidden></select>' +
      '<button type="button" class="linkish kp-exdel" aria-label="Eliminar el ejercicio">✕</button></div>' +
      '<details class="kp-exmore"><summary>Calculadora, video, lección, pista y respuesta</summary><div class="kp-exgrid">' +
      '<label>🧮 Calculadora<select class="kh-in kp-tl"><option value="sci">Calculadora científica</option><option value="graph">Calculadora y gráficos</option><option value="exam">Modo examen</option><option value="none">Sin calculadora</option></select></label>' +
      '<label>▶️ Video tutorial (enlace de YouTube)<input class="kh-in kp-v" dir="ltr" placeholder="https://youtu.be/…"></label>' +
      '<label>🎬 Lección corta del sitio<select class="kh-in kp-top"><option value="">— Ninguna —</option>' + TOPICS.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>💡 Pista lista (los estudiantes no la ven hasta que la envíe)<input class="kh-in kp-h" maxlength="300"></label>' +
      '<label>🔓 Respuesta lista<input class="kh-in kp-a" dir="ltr" maxlength="300"></label></div></details>';
    if (o.q) li.querySelector('.kp-exq').value = o.q;
    if (o.pg) { li.querySelector('.kp-pg-on').checked = true; }
    $('kp-exlist').appendChild(li); fillPgSelects(); syncRow(li);
    if (o.pg) li.querySelector('.kp-pg').value = String(o.pg);
    return li;
  }
  function syncRow(li) {
    var on = li.querySelector('.kp-pg-on').checked, q = li.querySelector('.kp-exq');
    li.querySelector('.kp-pg').hidden = !on;
    q.placeholder = on ? 'Opcional: el número de la pregunta en la hoja, p. ej. 3a' : 'x^2-5x+6=0';
    q.dir = on ? 'rtl' : 'ltr';
  }
  function fillPgSelects() {
    var n = Math.max(1, PAGES.length);
    Array.prototype.forEach.call(document.querySelectorAll('.kp-pg'), function (s) {
      var v = s.value || '1'; s.innerHTML = ''; for (var i = 1; i <= n; i++) s.insertAdjacentHTML('beforeend', '<option value="' + i + '">Página ' + i + '</option>'); s.value = +v <= n ? v : '1';
    });
  }
  $('kp-exlist').addEventListener('change', function (e) { if (e.target.classList.contains('kp-pg-on')) syncRow(e.target.closest('li')); });
  $('kp-exlist').addEventListener('click', function (e) { if (e.target.closest('.kp-exdel')) { e.target.closest('li').remove(); if (!$('kp-exlist').children.length) exRow(); } });
  $('kp-exadd').addEventListener('click', function () { exRow().querySelector('.kp-exq').focus(); });
  $('kp-pgadd').addEventListener('click', function () {
    var n = Math.max(1, Math.min(20, +$('kp-pgn').value || 0));
    var first = $('kp-exlist').children[0];
    if ($('kp-exlist').children.length === 1 && !first.querySelector('.kp-exq').value.trim() && !first.querySelector('.kp-pg-on').checked) first.remove();
    for (var i = 0; i < n; i++) exRow({ pg: 1 });
    used('pg_questions');
  });
  exRow();

  var BANK = [["meunach", "🧾", "Suma, resta y multiplicación en columna", "Grados 2–4"], ["kefel", "✖️", "Tabla de multiplicar", "Grados 2–3"], ["seder", "🧮", "Orden de las operaciones", "Grados 3–6"], ["hiluk", "➗", "División larga", "Grados 4–5"], ["shetach", "▭", "Área y perímetro", "Grados 4–7"], ["hashvaat-shvarim", "⚖️", "Comparar, amplificar y simplificar fracciones", "Grados 4–5"], ["shvarim", "🍕", "Suma y resta de fracciones", "Grados 4–6"], ["asroni", "🔢", "Decimales", "Grados 5–6"], ["kefel-shvarim", "🍰", "Multiplicación y división de fracciones", "6.º grado"], ["memutza", "📊", "Promedio", "Grados 5–6 y 8"], ["achuzim", "％", "Porcentajes", "Grados 6 y 8"], ["yachas", "🍹", "Razón y proporción", "Grados 6 y 8"], ["igul", "⭕", "Circunferencia y área de un círculo", "Grados 6–7"], ["gufim", "📦", "Sólidos: caja, prisma, cilindro y cono", "Grados 6–8"], ["mechuvanim", "➖", "Números con signo: sumar, restar, multiplicar y dividir", "Séptimo grado"], ["tzirim", "🗺️", "Plano cartesiano: puntos, segmentos y áreas", "Séptimo grado"], ["zaviot", "📐", "Ángulos adyacentes, opuestos por el vértice y triángulos", "Grados 7–8"], ["bituyim", "🔤", "Expresiones algebraicas y sustitución", "Séptimo grado"], ["shchiut", "📋", "Frecuencia, frecuencia relativa y moda", "Grados 7–8"], ["histabrut", "🎲", "Probabilidad", "Grados 7–9"], ["pilug", "🔓", "Quitar paréntesis y reducir términos semejantes", "Grados 7 y 9"], ["mishvaa", "⚖️", "Ecuaciones con una incógnita", "Grados 7–8"], ["chezkot", "⚡", "Exponentes", "Grados 7 y 9"], ["pitagoras", "📐", "Teorema de Pitágoras", "Grados 7–9"], ["grafim", "🧭", "Lectura de tablas y gráficas, introducción a las funciones", "Grados 8–9"], ["kav", "📈", "Función lineal y gráfica", "Grados 8–9"], ["i-shivyon", "↔️", "Desigualdades lineales", "Grados 8–9"], ["hafifa", "🔺", "Triángulos congruentes y triángulo isósceles", "Grados 8–9"], ["maarechet", "🔗", "Sistema de ecuaciones", "Grados 8–9"], ["kefel-mekutzar", "🧮", "Desarrollo de paréntesis y productos notables", "9.º grado"], ["gorem-meshutaf", "🧲", "Factorización: sacar factor común", "9.º grado"], ["mechanim", "➗", "Ecuaciones con denominadores y dominio", "9.º grado"], ["shorashim", "√", "Ecuaciones cuadráticas y la fórmula cuadrática", "Grados 9–10"], ["i-shivyon-ribui", "🌗", "Desigualdad cuadrática", "9.º grado y bagrut"], ["merubaim", "🔷", "Cuadriláteros: paralelogramo, rombo, cometa y trapecio", "9.º grado"], ["peulot", "↔️", "Transformaciones de funciones: desplazamientos, reflexiones y valor absoluto", "bagrut"], ["regresia", "📍", "Recta de regresión y correlación", "bagrut"], ["trig-yechida", "🔄", "Círculo unitario, identidades y ecuaciones trigonométricas", "bagrut"], ["thales", "📐", "Teorema de Thales y teorema de la bisectriz", "bagrut"], ["chatchei-charut", "🥚", "Parábola, elipse e hipérbola como lugares geométricos", "bagrut"], ["bernoulli", "🎯", "Fórmula de Bernoulli: probabilidad de éxitos en ensayos repetidos", "bagrut"], ["tichnun-lineari", "🏭", "Programación lineal: ganancia máxima", "bagrut"], ["sidra", "🪜", "Progresión aritmética", "bagrut"], ["merchak", "📍", "Distancia entre puntos y punto medio de un segmento", "bagrut"], ["parabola", "🌈", "Función cuadrática: vértice y cortes con los ejes", "bagrut"], ["trigo", "📏", "Trigonometría en un triángulo rectángulo", "bagrut"], ["gdila", "💰", "Crecimiento y decrecimiento (interés)", "bagrut"], ["stiya", "📉", "Mediana, moda y desviación estándar", "bagrut"], ["nigzeret", "🧭", "Derivada de un polinomio", "bagrut"], ["mashik", "↗️", "Ecuación de una recta tangente", "bagrut"], ["kitzon", "⛰️", "Puntos extremos", "bagrut"], ["integral", "∫", "Integrales y área bajo una gráfica", "bagrut"], ["maagal", "⭕", "Ecuación de una circunferencia", "bagrut"], ["normalit", "🔔", "Distribución normal", "bagrut"], ["handasit", "✖", "Progresión geométrica", "bagrut"], ["sinusim", "🔺", "Ley de los senos, ley de los cosenos y área de un triángulo", "bagrut"], ["etz", "🌳", "Probabilidad: diagramas de árbol y probabilidad condicional", "bagrut"], ["tnua", "🚗", "Problemas de movimiento y de trabajo", "bagrut"], ["rationalit", "🎢", "Función racional: dominio y asíntotas", "bagrut"], ["shoresh-f", "🌱", "Función raíz cuadrada: dominio y derivada", "bagrut"], ["merchav", "📦", "Trigonometría en el espacio: la caja", "bagrut"], ["trig-nigzeret", "〰️", "Derivada de seno y coseno", "bagrut"], ["piramida", "⛺", "Pirámide: arista, altura y ángulos", "bagrut"], ["vektor", "➡️", "Vectores", "bagrut"], ["merukav", "🌀", "Números complejos", "bagrut"], ["logaritm", "🔍", "Logaritmos y ecuaciones exponenciales", "bagrut"], ["exp-ln", "🧪", "La derivada de e y de ln", "bagrut"], ["dimyon", "🪞", "Triángulos semejantes", "bagrut"], ["zaviot-maagal", "🎯", "Ángulos en una circunferencia", "bagrut"], ["parametr", "🎛️", "Análisis de funciones con parámetro", "bagrut"], ["induktzia", "🁢", "Inducción", "bagrut"], ["nefach-sivuv", "🏺", "Volumen de un sólido de revolución", "bagrut"]];
  // ---------- מאגר השיעורים של האתר: 72 נושאים, שולחים לכיתה כ"הכנה לשיעור" ----------
  function band(g) { var m = (g || '').match(/כית(?:ות|ה) ([א-ת])/); if (!m) return 'bg'; if ('bcdef'.indexOf(m[1]) >= 0) return 'ys'; return 'ghi'.indexOf(m[1]) >= 0 ? 'zt' : 'bg'; }
  var bandF = 'all';
  function renderBank() {
    var q = $('kp-bq').value.trim();
    var l = BANK.filter(function (t) { return (bandF === 'all' || band(t[3]) === bandF) && (!q || t[2].indexOf(q) >= 0); });
    $('kp-bgrid').innerHTML = l.map(function (t) {
      return '<div class="kp-bk"><span class="kp-bk-e" aria-hidden="true">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + esc(t[3] || 'bagrut') + '</small>' +
        '<span class="btns"><button type="button" class="btn btn-sm btn-gold" data-bsend="' + t[0] + '">📨 Enviar a la clase</button><a class="btn btn-sm" href="/limudim/matematika/#' + t[0] + '" target="_blank" rel="noopener">👀 Vista previa</a></span></div>';
    }).join('') || '<p class="note">No encontramos ese tema. Puede pedirnos que lo agreguemos.</p>';
  }
  $('kp-bfilter').addEventListener('click', function (e) {
    var b = e.target.closest('[data-band]'); if (!b) return; bandF = b.dataset.band;
    Array.prototype.forEach.call(this.querySelectorAll('[data-band]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    renderBank();
  });
  $('kp-bq').addEventListener('input', renderBank);
  $('kp-bank').addEventListener('toggle', function () { if (this.open) { renderBank(); used('bank_open'); } });
  $('kp-bgrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bsend]'); if (!b) return;
    var t = BANK.filter(function (x) { return x[0] === b.dataset.bsend; })[0];
    $('kp-newhw').open = true; document.querySelector('input[name="kp-kind"][value="prep"]').click();
    $('kp-ptop').value = t[0]; $('kp-title').value = 'Lección: ' + t[2];
    $('kp-bank').open = false; $('kp-newhw').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('📚 La lección se agregó a la tarea. Puede agregar una fecha y preguntas, y luego "Entregar a la clase".'); used('bank_pick', true);
  });
  $('kp-ptop').innerHTML = '<option value="">— Ninguno, solo mi video —</option>' + BANK.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + ' ' + t[2] + '</option>'; }).join('');

  // ---------- הכנה לשיעור: סרטון + עד 3 שאלות ----------
  function kind() { var r = document.querySelector('input[name="kp-kind"]:checked'); return r ? r.value : ''; }
  Array.prototype.forEach.call(document.querySelectorAll('input[name="kp-kind"]'), function (r) {
    r.addEventListener('change', function () { var p = kind() === 'prep'; $('kp-prepparts').hidden = !p; $('kp-hwparts').hidden = p; if (p && !$('kp-title').value) $('kp-title').placeholder = 'Por ejemplo: Preparación de clase – derivadas'; used('kind_' + (p ? 'prep' : 'hw')); });
  });
  $('kp-pq').innerHTML = [1, 2, 3].map(function (i) {
    return '<fieldset class="kp-pqrow"><legend>Pregunta ' + i + '</legend><input class="kh-in kp-pq-q" maxlength="200" placeholder="La pregunta, p. ej.: ¿Cuál es la derivada de x²?">' +
      '<div class="kp-2"><input class="kh-in kp-pq-ok" maxlength="80" placeholder="✓ La respuesta correcta"><input class="kh-in kp-pq-no" maxlength="160" placeholder="✗ Respuestas incorrectas, separadas por comas"></div></fieldset>';
  }).join('');
  function prepData() {
    return { v: $('kp-pv').value.trim(), top: $('kp-ptop').value, q: Array.prototype.map.call(document.querySelectorAll('.kp-pqrow'), function (f) {
      var q = f.querySelector('.kp-pq-q').value.trim(), ok = f.querySelector('.kp-pq-ok').value.trim(), no = f.querySelector('.kp-pq-no').value.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      return q && ok && no.length ? { q: q, a: [ok].concat(no.slice(0, 3)) } : null;
    }).filter(Boolean) };
  }
  function resetNew() {
    PAGES = []; pageThumbs(); $('kp-title').value = ''; $('kp-due').value = ''; $('kp-note').value = ''; $('kp-exlist').innerHTML = ''; exRow();
    $('kp-pv').value = ''; $('kp-ptop').value = ''; $('kp-mar').checked = false; $('kp-mar-d').hidden = true; Array.prototype.forEach.call(document.querySelectorAll('.kp-pqrow input'), function (i) { i.value = ''; });
    $('kp-newhw').open = false; loadHw();
  }

  $('kp-mar').addEventListener('change', function () { $('kp-mar-d').hidden = !this.checked; if (this.checked && !$('kp-title').value) $('kp-title').value = 'Maratón de repaso para el examen'; used('mar_toggle'); });
  $('kp-send').addEventListener('click', function () {
    var b = this; err('kp-err', '');
    if (kind() === 'prep') {
      if (!$('kp-title').value.trim()) { err('kp-err', 'Escriba un título, p. ej.: Preparación de clase – derivadas.'); $('kp-title').focus(); return; }
      if (!$('kp-pv').value.trim() && !$('kp-ptop').value) { err('kp-err', 'Elija una lección de la biblioteca o pegue un enlace de video.'); $('kp-ptop').focus(); return; }
      b.disabled = true;
      admin('hw_new', { kind: 'prep', title: $('kp-title').value, due: $('kp-due').value, note: $('kp-note').value, prep: prepData() }).then(function (d) {
        b.disabled = false; if (!d.ok) return err('kp-err', d.error);
        used('prep_new', true); resetNew(); toast('✓ La preparación de clase se envió a la clase');
      });
      return;
    }
    var ex = Array.prototype.map.call($('kp-exlist').children, function (li, i) {
      var pgOn = li.querySelector('.kp-pg-on').checked, q = li.querySelector('.kp-exq').value.trim();
      return { q: pgOn ? (q ? 'Pregunta ' + q + ' de la hoja' : '') : q, pg: pgOn ? +li.querySelector('.kp-pg').value : 0, tl: li.querySelector('.kp-tl').value, v: li.querySelector('.kp-v').value.trim(), top: li.querySelector('.kp-top').value, h: li.querySelector('.kp-h').value.trim(), a: li.querySelector('.kp-a').value.trim() };
    }).filter(function (e) { return e.q || e.pg; });
    if (!$('kp-title').value.trim()) { err('kp-err', 'Escriba un título para la tarea, p. ej.: Hoja de trabajo – ecuaciones.'); $('kp-title').focus(); return; }
    if (!ex.length) { err('kp-err', 'Necesita al menos un ejercicio. Si los ejercicios están en la hoja que subió: "¿Cuántas preguntas tiene la hoja?" ← Agregar.'); return; }
    if (ex.some(function (e) { return e.pg; }) && !PAGES.length) { err('kp-err', 'Marcó ejercicios como "De la hoja", pero aún no ha subido la hoja.'); return; }
    b.disabled = true; $('kp-sendst').textContent = 'Enviando…';
    if ($('kp-mar').checked && !$('kp-due').value) { err('kp-err', 'Un maratón de repaso necesita una fecha: la fecha límite (día del examen).'); $('kp-due').focus(); return; }
    admin('hw_new', { title: $('kp-title').value, due: $('kp-due').value, note: $('kp-note').value, ex: ex, mar: $('kp-mar').checked ? +$('kp-marp').value : 0 }).then(function (d) {
      if (!d.ok) { b.disabled = false; $('kp-sendst').textContent = ''; return err('kp-err', d.error); }
      var id = d.id;
      (function up(i) {
        if (i >= PAGES.length) {
          b.disabled = false; $('kp-sendst').textContent = '';
          used('hw_new', true); resetNew(); toast('✓ La tarea se envió a la clase');
          return;
        }
        $('kp-sendst').textContent = 'Subiendo la hoja de trabajo: página ' + (i + 1) + ' de ' + PAGES.length + '…';
        admin('hw_page', { hw: id, i: i, mime: PAGES[i].mime, data: PAGES[i].data }).then(function (r) {
          if (!r.ok) { b.disabled = false; $('kp-sendst').textContent = ''; err('kp-err', 'La tarea se envió, pero la página ' + (i + 1) + ' no se subió: ' + r.error); loadHw(); return; }
          up(i + 1);
        });
      })(0);
    });
  });

  // ---------- רשימת המטלות ----------
  function loadHw() {
    admin('hw_list').then(function (d) {
      if (!d.ok) { $('kp-hwlist').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; }
      $('kp-nst').textContent = d.students + ' estudiantes en la clase';
      $('kp-hwlist').innerHTML = d.hw.length ? d.hw.map(function (h) {
        var pct = d.students ? Math.round(h.full / d.students * 100) : 0;
        var late = h.due && new Date(h.due + 'T23:59:00') < Date.now(), left = d.students - h.full;
        var acts = '<button type="button" class="btn btn-sm" data-open="' + h.id + '" data-v="' + (h.open ? 0 : 1) + '">' + (h.open ? 'Cerrar' : 'Reabrir') + '</button><button type="button" class="btn btn-sm" data-del="' + h.id + '">Eliminar</button>';
        if (h.open && left > 0) acts = '<button type="button" class="btn btn-sm" data-remind="' + h.id + '">🔔 Enviar un recordatorio a ' + left + ' que no han terminado</button>' + acts;
        if (h.kind === 'prep') {
          return '<div class="kp-card kp-tcard' + (h.open ? '' : ' is-closed') + '"><span class="kp-card-t"><b>' + esc(h.title) + '</b><span class="kp-tag">🎬 Preparación de clase</span>' +
            (h.due ? '<span class="kp-tag' + (late ? ' warn' : '') + '">📅 ' + new Date(h.due + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric' }) + '</span>' : '') + (h.open ? '' : '<span class="kp-tag">Cerrada</span>') + '</span>' +
            '<span class="kp-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="kp-sub">' + h.full + ' de ' + d.students + ' vieron y respondieron' + (h.full ? ' · ' + h.okSum + ' respuestas correctas' : '') + '</span>' +
            '<span class="btns"><button type="button" class="btn btn-sm btn-gold" data-pv="' + h.id + '">👀 Quién vio y qué respondió</button>' + acts + '</span><div class="kp-pvbox" id="pv-' + h.id + '" hidden></div></div>';
        }
        return '<div class="kp-card kp-tcard' + (h.open ? '' : ' is-closed') + '"><span class="kp-card-t"><b>' + esc(h.title) + '</b>' +
          (h.mar ? '<span class="kp-tag">🏃 Maratón · meta ' + h.mar + '%</span>' : '') + (h.np ? '<span class="kp-tag">📄 ' + h.np + ' págs.</span>' : '') + (h.due ? '<span class="kp-tag">📅 ' + new Date(h.due + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric' }) + '</span>' : '') + (h.open ? '' : '<span class="kp-tag">Cerrada</span>') + (h.stuck ? '<span class="kp-tag warn">🙋 ' + h.stuck + ' atascados</span>' : '') + '</span>' +
          '<span class="kp-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="kp-sub">' + h.full + ' de ' + d.students + ' terminaron todo · ' + h.who + ' comenzaron · ' + h.n + ' ejercicios</span>' +
          '<span class="btns"><a class="btn btn-sm btn-gold" href="/limudim/machberet/kita/#c=' + C.code + '&k=' + C.key + '">📊 Seguimiento en vivo y pistas</a>' + acts + '</span></div>';
      }).join('') : '<p class="note">Aún no hay tareas. Haga clic en "Nueva tarea" arriba.</p>';
    });
  }
  $('kp-hwlist').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.remind) { b.disabled = true; admin('remind', { hw: b.dataset.remind }).then(function (d) { toast(d.ok ? '🔔 Se envió un recordatorio personal a ' + d.n + ' estudiantes' : d.error); used('remind', true); }); }
    else if (b.dataset.pv) {
      var box = $('pv-' + b.dataset.pv); if (!box.hidden) { box.hidden = true; return; }
      admin('prep_view', { hw: b.dataset.pv }).then(function (d) {
        if (!d.ok) return toast(d.error);
        var q = d.prep.q || [];
        box.hidden = false;
        box.innerHTML = '<table class="kp-tbl"><thead><tr><th>Apodo</th><th>Vistos</th>' + q.map(function (x, i) { return '<th title="' + esc(x.q) + '">P' + (i + 1) + '</th>'; }).join('') + '</tr></thead><tbody>' + d.rows.map(function (r) {
          return '<tr><td><b>' + esc(r.nick) + '</b></td><td>' + (r.done ? '✓' : '—') + '</td>' + q.map(function (x, i) { var a = r.ans[i]; return '<td>' + (!r.done || a === undefined || a < 0 ? '·' : a === 0 ? '✓' : '✗') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>' + (q.length ? '<p class="note">' + q.map(function (x, i) { var n = d.rows.filter(function (r) { return r.done; }).length, okn = d.rows.filter(function (r) { return r.ans[i] === 0; }).length; return 'S' + (i + 1) + ': ' + esc(x.q) + ' – ' + okn + '/' + n + ' correctas'; }).join('<br>') + '</p>' : '');
      });
    }
    else if (b.dataset.open) admin('hw_open', { hw: b.dataset.open, open: +b.dataset.v }).then(loadHw);
    else if (b.dataset.del && confirm('¿Eliminar la tarea, la hoja de trabajo y el trabajo de los estudiantes en ella?')) admin('hw_del', { hw: b.dataset.del }).then(loadHw);
  });

  // ---------- שאלות לכיתה ----------
  var FD = null;
  function loadForum() { admin('forum').then(function (d) { if (!d.ok) { $('kp-posts').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; } FD = d; renderForum(); }); }
  function pHtml(p) {
    return '<div class="kp-post' + (p.teacher ? ' is-t' : '') + (p.good ? ' is-good' : '') + (p.hid ? ' is-hid' : '') + '"><div class="kp-post-h"><b>' + (p.teacher ? '👩‍🏫 ' : '') + esc(p.nick) + '</b><span>' + ago(p.t) + '</span>' +
      (p.hid ? '<span class="kp-badge warn">🙈 Oculto' + (p.rep ? ' (' + p.rep + ' reportes)' : '') + '</span>' : p.rep ? '<span class="kp-badge warn">🚩 ' + p.rep + '</span>' : '') +
      (p.good ? '<span class="kp-badge">⭐ Excelente</span>' : '') + (p.help ? '<span class="kp-badge">👍 Útil</span>' : '') + '</div>' +
      '<p dir="auto">' + esc(p.text).replace(/\n/g, '<br>') + '</p><div class="kp-post-a">' +
      (!p.teacher && !p.good ? '<button type="button" class="btn btn-sm" data-good="' + p.id + '">⭐ Excelente (+15)</button>' : '') +
      '<button type="button" class="linkish" data-hide="' + p.id + '" data-v="' + (p.hid ? 0 : 1) + '">' + (p.hid ? '👁 Mostrar' : '🙈 Ocultar') + '</button>' +
      '<button type="button" class="linkish" data-del="' + p.id + '">🗑 Eliminar</button></div></div>';
  }
  function renderForum() {
    $('kp-fopen').checked = FD.open;
    var n = FD.posts.length, unans = FD.posts.filter(function (p) { return !p.replies.length && !p.teacher; }).length;
    $('kp-fsum').textContent = n ? n + ' preguntas' + (unans ? ' · ' + unans + ' sin responder' : '') : '';
    $('kp-posts').innerHTML = n ? FD.posts.map(function (p) {
      return '<article class="kp-thread">' + pHtml(p) + '<div class="kp-replies">' + p.replies.map(pHtml).join('') + '</div>' +
        '<div class="kp-reply"><textarea class="kh-in" rows="1" maxlength="600" placeholder="Responder a la clase…" aria-label="Respuesta"></textarea><button type="button" class="btn btn-sm" data-par="' + p.id + '">Responder</button></div></article>';
    }).join('') : '<p class="note">Aún no hay preguntas. Puede empezar con una pregunta para la clase, p. ej. "¿Quién puede explicar por qué dividimos entre 2a?"</p>';
  }
  function fafter(d) { if (!d.ok) { toast(d.error); return false; } FD = d; renderForum(); return true; }
  $('kp-fopen').addEventListener('change', function () { admin('forum_open', { open: this.checked ? 1 : 0 }).then(fafter); used('forum_toggle'); });
  $('kp-fask-b').addEventListener('click', function () {
    var t = $('kp-fask').value.trim(); if (!t) return $('kp-fask').focus();
    admin('post', { text: t }).then(function (d) { if (fafter(d)) { $('kp-fask').value = ''; used('t_post', true); } });
  });
  $('kp-posts').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.par) { var ta = b.parentNode.querySelector('textarea'), t = ta.value.trim(); if (!t) return ta.focus(); admin('post', { text: t, par: +b.dataset.par }).then(function (d) { if (fafter(d)) used('t_reply', true); }); }
    else if (b.dataset.good) admin('post_good', { id: +b.dataset.good }).then(function (d) { if (fafter(d)) { toast('⭐ Marcado. Se sumaron 15 puntos al autor'); used('t_good', true); } });
    else if (b.dataset.hide) admin('post_hide', { id: +b.dataset.hide, hid: +b.dataset.v }).then(fafter);
    else if (b.dataset.del && confirm('¿Eliminar el mensaje (y también sus respuestas)?')) admin('post_del', { id: +b.dataset.del }).then(fafter);
  });

  // ---------- התלמידים ----------
  var KD = null;
  function loadKids() {
    admin('get', {}).then(function (d) {
      if (!d.ok) { $('kp-kids').innerHTML = '<p class="pt-err">' + esc(d.error) + '</p>'; return; }
      KD = d; fillKto(); if (tab === 'kids') fillRoles(); if (tab === 'fun') showBrk(d.brk);
      $('kp-lock').checked = !!d.locked; $('kp-cmsg').value = d.msg || '';
      var act = d.rows.filter(function (r) { return r.last > Date.now() - 7 * 864e5; }).length;
      $('kp-ksum').textContent = d.rows.length + ' estudiantes · ' + act + ' activos esta semana';
      $('kp-kids').innerHTML = d.rows.length ? '<table class="kp-tbl"><thead><tr><th>Puesto</th><th>Apodo</th><th>Puntos</th><th>Última visita</th><th></th></tr></thead><tbody>' + d.rows.map(function (r) {
        return '<tr><td>' + (r.place ? ['🥇', '🥈', '🥉'][r.place - 1] || r.place : '·') + '</td><td><b>' + esc(r.nick) + '</b>' + (r.crown ? ' 👑 ' + esc(r.crown) : '') + '</td><td>' + r.pts + '</td><td>' + ago(r.last) + '</td><td><button type="button" class="linkish" data-kudo="' + r.sid + '" aria-label="Enviar elogio">💐</button> <button type="button" class="linkish" data-rm="' + r.sid + '" data-n="' + esc(r.nick) + '">Quitar</button></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="note">Nadie se ha unido todavía. Envíe a la clase el enlace de arriba.</p>';
    });
  }
  $('kp-kids').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    if (confirm('¿Quitar "' + b.dataset.n + '" de la clase? Sus puntos y trabajos se eliminarán.')) admin('remove', { sid: b.dataset.rm }).then(loadKids);
  });
  $('kp-lock').addEventListener('change', function () { admin('settings', { locked: this.checked }).then(function (d) { toast(d.ok ? (d.locked ? '🔒 Ya no se pueden unir más personas' : '✓ Guardado') : d.error); }); });
  $('kp-cmsg-b').addEventListener('click', function () { admin('settings', { msg: $('kp-cmsg').value }).then(function (d) { toast(d.ok ? '✓ La clase ya puede ver el mensaje' : d.error); if (d.ok) used('class_msg', true); }); });

  // ---------- פרגון ----------
  var KTPL = [['🌟', '¡Qué gran perseverancia esta semana! Estoy orgulloso de ustedes'], ['🚀', '¡Gran mejora en la última semana. Sigan así!'], ['🤝', 'Gracias por ayudar a sus compañeros con sus preguntas para la clase'], ['💯', '¡Todos los ejercicios se resolvieron correctamente. ¡Increíble!'], ['🧠', 'Una forma creativa y original de resolverlo'], ['💐', '¡Bien hecho a toda la clase por el esfuerzo!']];
  var kEmoji = '💐';
  $('kp-ktpl').innerHTML = KTPL.map(function (t, i) { return '<button type="button" class="kp-chip-b" data-k="' + i + '">' + t[0] + ' ' + esc(t[1]) + '</button>'; }).join('');
  $('kp-ktpl').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var t = KTPL[+b.dataset.k]; kEmoji = t[0]; $('kp-ktext').value = t[1]; });
  function fillKto() {
    if (!KD) return; var v = $('kp-kto').value;
    $('kp-kto').innerHTML = '<option value="*">Para toda la clase</option>' + KD.rows.slice().sort(function (a, b) { return a.nick.localeCompare(b.nick, 'he'); }).map(function (r) { return '<option value="' + r.sid + '">' + esc(r.nick) + '</option>'; }).join('');
    if (v) $('kp-kto').value = v;
  }
  $('kp-ksend').addEventListener('click', function () {
    var t = $('kp-ktext').value.trim(), b = this; if (!t) { $('kp-ktext').focus(); return; }
    var to = $('kp-kto').value, nick = to === '*' ? '' : $('kp-kto').selectedOptions[0].textContent;
    b.disabled = true;
    admin('kudos', { sid: to, text: t, emoji: kEmoji, pts: +$('kp-kpts').value }).then(function (d) {
      b.disabled = false; if (!d.ok) return toast(d.error);
      toast('💐 Su elogio se envió' + (+$('kp-kpts').value ? ' con ' + $('kp-kpts').value + ' puntos' : ''));
      var w = $('kp-kpar'); w.hidden = false;
      w.href = 'https://wa.me/?text=' + encodeURIComponent((nick ? 'Hola, quería compartir un elogio merecido para ' + nick + ' 💐\n' : 'Estimados padres, quería felicitar a toda la clase 💐\n') + t + '\n' + (C.name ? '– ' + C.name : ''));
      $('kp-ktext').value = ''; kEmoji = '💐'; used('kudos', true); loadNotes(); loadKids();
    });
  });
  $('kp-kids').addEventListener('click', function (e) { var b = e.target.closest('[data-kudo]'); if (!b) return; $('kp-kto').value = b.dataset.kudo; $('kp-kudos').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('kp-ktext').focus(); });
  function loadNotes() {
    admin('notes').then(function (d) {
      if (!d.ok) return;
      $('kp-klist').innerHTML = d.notes.length ? d.notes.map(function (n) { return '<li>' + esc(n.emoji) + ' <b>' + esc(n.nick) + '</b>: ' + esc(n.text) + (n.pts ? ' (+' + n.pts + ')' : '') + ' <small>' + ago(n.t) + '</small></li>'; }).join('') : '<li class="note">Aún no se ha enviado ningún elogio.</li>';
    });
  }

  // ---------- תפקידים בכיתה (crown) + הצעה: מי עזר/ה הכי הרבה השבוע בשאלות ----------
  function fillRoles() {
    if (!KD) return;
    $('kp-rwho').innerHTML = KD.rows.slice().sort(function (a, b) { return a.nick.localeCompare(b.nick, 'he'); }).map(function (r) { return '<option value="' + r.sid + '">' + esc(r.nick) + (r.crown ? ' – ' + esc(r.crown) : '') + '</option>'; }).join('');
    admin('forum').then(function (d) {
      if (!d.ok) return;
      var cnt = {}, wk = Date.now() - 7 * 864e5;
      d.posts.forEach(function (p) { p.replies.forEach(function (r) { if (r.sid && r.sid !== 'T' && r.t > wk) cnt[r.sid] = (cnt[r.sid] || 0) + 1 + (r.help ? 2 : 0) + (r.good ? 2 : 0); }); });
      var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0], who = best && KD.rows.filter(function (r) { return r.sid === best; })[0];
      var el = $('kp-rsugg'); el.hidden = !who;
      if (who) { el.innerHTML = '💡 El mayor ayudante de la semana con las preguntas de sus compañeros: <b>' + esc(who.nick) + '</b> <button type="button" class="btn btn-sm" id="kp-rsugg-b">Otorgar "Ayudante de la semana"</button>'; $('kp-rsugg-b').onclick = function () { $('kp-rwho').value = who.sid; $('kp-rrole').selectedIndex = 0; $('kp-rgo').click(); }; }
    });
  }
  $('kp-rgo').addEventListener('click', function () {
    var sid = $('kp-rwho').value, role = $('kp-rrole').value; if (!sid) return;
    admin('crown', { sid: sid, label: role }).then(function (d) { if (!d.ok) return toast(d.error); toast(role ? '🦸 Se otorgó el rol' : 'Se quitó el rol'); used('role', true); loadKids(); });
  });

  // ---------- הפסקת חשיבה ----------
  var GAMES = [['sudoku', 'Sudoku'], ['mila', 'Word – Wordle de hebreo'], ['avanim', 'Fichas numéricas'], ['reviiot', 'Cuatro en línea'], ['tzviya-misparim', 'Colorear por números'], ['tashbetz', 'tashbetz (crucigrama)'], ['damka', 'Damas'], ['shachmat', 'Ajedrez']];
  $('kp-bgame').innerHTML = GAMES.map(function (g) { return '<option value="' + g[0] + '">' + g[1] + '</option>'; }).join('');
  var brkT = null;
  function showBrk(k) {
    clearInterval(brkT); $('kp-bstop').hidden = !k; $('kp-bgo').hidden = !!k;
    if (!k) { $('kp-bst').textContent = ''; return; }
    var name = (GAMES.filter(function (g) { return g[0] === k.g; })[0] || [0, k.g])[1];
    var tick = function () { var s = Math.max(0, Math.round((k.until - Date.now()) / 1000)); $('kp-bst').textContent = '🧩 ' + name + ' – tiempo restante: ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) { clearInterval(brkT); showBrk(null); } };
    tick(); brkT = setInterval(tick, 1000);
  }
  $('kp-bgo').addEventListener('click', function () {
    admin('brk', { game: $('kp-bgame').value, min: +$('kp-bmin').value }).then(function (d) { if (!d.ok) return toast(d.error); showBrk(d.brk); toast('🧩 Comenzó el recreo. Los estudiantes lo ven en el portal'); used('brk', true); });
  });
  $('kp-bstop').addEventListener('click', function () { admin('brk', { min: 0 }).then(function (d) { showBrk(null); }); });

  // ---------- תחרות בין הכיתות שלי (לוח השבוע של כל כיתה) ----------
  var RACE = [];
  function race() {
    var el = $('kp-race'); el.innerHTML = '<li class="note">Contando…</li>';
    Promise.all(CL.map(function (c) {
      return fetch(API + '/c/' + c.code + '/board?p=week').then(function (r) { return r.json(); }).then(function (d) {
        var rows = (d && d.rows) || [], pts = rows.reduce(function (s, r) { return s + r.pts; }, 0), act = rows.filter(function (r) { return r.pts > 0; }).length;
        return { name: c.name, pts: pts, n: rows.length, act: act, avg: rows.length ? Math.round(pts / rows.length) : 0, me: c.code === C.code };
      }).catch(function () { return null; });
    })).then(function (l) {
      RACE = l.filter(Boolean).sort(function (a, b) { return b.avg - a.avg; });
      el.innerHTML = RACE.map(function (r, i) { return '<li class="' + (r.me ? 'me' : '') + '"><span>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span><b>' + esc(r.name) + ' <small>(' + r.act + ' de ' + r.n + ' activos)</small></b><em>' + r.avg + '</em></li>'; }).join('') || '<li class="note">Aún no hay puntos esta semana.</li>';
    });
  }
  $('kp-racewa').addEventListener('click', function () {
    if (!RACE.length) return;
    window.open('https://wa.me/?text=' + encodeURIComponent('🏆 Competencia de la clase – esta semana (promedio de puntos por estudiante)\n' + RACE.map(function (r, i) { return (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + r.name + ' – ' + r.avg; }).join('\n') + '\n¡Sigan practicando en el aula virtual!'), '_blank'); used('race_wa');
  });

  // ---------- הורים ----------
  function pLink() { return location.origin + '/limudim/kita/horim/?kita=' + C.code; }
  function loadPar() {
    $('kp-plink').href = pLink(); $('kp-plink').textContent = pLink();
    admin('get', {}).then(function (d) { if (!d.ok) return; KD = d; renderPar(d.pmsgs || []); });
  }
  function renderPar(l) {
    $('kp-plist').innerHTML = l.map(function (m) { return '<li><p dir="auto">' + esc(m.text).replace(/\n/g, '<br>') + '</p><small>' + ago(m.t) + '</small> <button type="button" class="linkish" data-pdel="' + m.id + '">Eliminar</button></li>'; }).join('');
  }
  $('kp-plist').addEventListener('click', function (e) { var b = e.target.closest('[data-pdel]'); if (b && confirm('¿Eliminar el mensaje de la página de padres?')) admin('pmsg_del', { id: b.dataset.pdel }).then(function (d) { if (d.ok) renderPar(d.pmsgs); }); });
  $('kp-psend').addEventListener('click', function () {
    var t = $('kp-ptext').value.trim(), b = this; if (!t) { $('kp-ptext').focus(); return; }
    var w = window.open('', '_blank'); b.disabled = true;
    admin('pmsg', { text: t }).then(function (d) {
      b.disabled = false;
      if (!d.ok) { if (w) w.close(); return toast(d.error); }
      renderPar(d.pmsgs); $('kp-ptext').value = ''; used('pmsg', true);
      var url = 'https://wa.me/?text=' + encodeURIComponent('📣 ' + C.name + '\n' + t + '\n\nTodas las novedades y tareas de la clase:\n' + pLink());
      if (w) w.location = url; else location.href = url;
    });
  });
  $('kp-pweek').addEventListener('click', function () {
    Promise.all([admin('get', { p: 'week' }), admin('hw_list')]).then(function (r) {
      var g = r[0], h = r[1]; if (!g.ok || !h.ok) return;
      var act = g.rows.filter(function (x) { return x.pts > 0; }).length, top = g.rows.filter(function (x) { return x.pts > 0; }).slice(0, 3).map(function (x) { return x.nick; });
      var open = h.hw.filter(function (x) { return x.open; });
      $('kp-ptext').value = 'Estimados padres, este es el resumen de la semana para ' + C.name + ':\n' +
        '• ' + act + ' de ' + g.rows.length + ' estudiantes practicaron en el aula virtual esta semana.\n' +
        (open.length ? '• Abierta ahora: ' + open.map(function (x) { return x.title + (x.due ? ' (hasta ' + new Date(x.due + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'numeric' }) + ')' : ''); }).join(', ') + '.\n' : '') +
        (top.length ? '• ¡Bien hecho a ' + top.join(', ') + ' por el esfuerzo! 🌟\n' : '') +
        'Gracias por el ánimo desde casa. ' + (g.teacher || '');
      $('kp-ptext').focus(); used('pweek', true);
    });
  });

  loadHub();
})();
