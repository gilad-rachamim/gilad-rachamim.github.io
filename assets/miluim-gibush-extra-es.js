// הכנה לגיבוש – שלושה כלים קטנים שמשלימים את התוכנית היומית (miluim-gibush.js):
// 1. בדיקת מוכנות מנטלית (#gx-check): 10 משפטים על חמשת הדברים שמפילים בגיבוש, ציון לכל תחום והמלצה לימים בתוכנית.
// 2. נשימה להרגעה (#gx-breath): נשימת קופסה 4-4-4-4 או נשיפה ארוכה 4-6, עם עיגול, טיימר ורטט.
// 3. מה לקחת לגיבוש (#gx-pack): רשימה לסמן בטלפון, פריטים משלכם, הדפסה ושליחה.
// כל כלי נדלק רק אם יש לו מקום בדף. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var used = {};
  function track(tool, how, extra) { var k = tool + how; if (used[k]) return; used[k] = 1; if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }
  var PLAN = '/kelim/miluim/gibush/';
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  // ================= 1. בדיקת מוכנות מנטלית =================
  var AREAS = [
    { id: 'lama', n: 'Mi «para qué»', days: [2, 32], f: 1, tip: 'Construya un «para qué» personal: pregunte cinco veces «¿por qué?» hasta llegar a la roca, escríbalo en una frase y cuélguelo junto a la cama.' },
    { id: 'yeda', n: 'Saber lo que le espera', days: [8, 9], f: 2, tip: 'Informarse sobre el guibush: en el sitio «Mitgaisim» de Tzáhal (en hebreo), con alguien que ya lo pasó, con un entrenador serio. Lo que no sorprende no quiebra.' },
    { id: 'hergel', n: 'Hábito diario', days: [1, 10, 14], f: 3, tip: 'Elija un solo hábito y marque cada día. No agregue un segundo antes de que el primero esté firme.' },
    { id: 'nefila', n: 'Levantarse después de una caída', days: [22, 24, 12], f: 4, tip: 'Decida de antemano: nunca dos días seguidos. Y en el guibush: solo la siguiente misión, no todo el guibush.' },
    { id: 'zrizut', n: 'Presteza y sueño', days: [4, 15, 18], f: 5, tip: 'Levantarse sin negociar con el colchón, moverse primero y dormir de 7 a 8 horas. El cuerpo entrena la mente.' }
  ];
  var QS = [
    ['lama', 'Puedo decir en una frase por qué quiero este guibush: por mí, no para impresionar a nadie.'],
    ['lama', 'Mi «para qué» está escrito y colgado en un lugar que veo cada día.'],
    ['yeda', 'Sé cuánto dura mi guibush, más o menos cuánto se duerme allí y qué se evalúa.'],
    ['yeda', 'Hablé con alguien que pasó este guibush y le pregunté qué fue lo más difícil.'],
    ['hergel', 'Tengo un hábito que cumplo cada día desde hace al menos dos semanas.'],
    ['hergel', 'Incluso en una semana cargada (exámenes, un evento, invierno), no fallo más de un día.'],
    ['nefila', 'Cuando pierdo un entrenamiento o un día, retomo al día siguiente sin abandonar todo el plan.'],
    ['nefila', 'Tengo una frase lista para decirme cuando lleguen las ganas de abandonar.'],
    ['zrizut', 'Me levanto por la mañana sin posponer el despertador.'],
    ['zrizut', 'Duermo de 7 a 8 horas la mayoría de las noches.']
  ];
  var ANS = [['No', 0], ['En parte', 1], ['Sí', 2]];
  function check() {
    var box = $('gx-check'); if (!box) return;
    var KEY = 'kelim-gibush-check', a = {};
    try { a = JSON.parse(get(KEY) || '{}') || {}; } catch (e) {}
    box.innerHTML = '<ol class="gx-qs">' + QS.map(function (q, i) {
      return '<li><p id="gx-q' + i + '">' + esc(q[1]) + '</p><div class="gx-opts" role="radiogroup" aria-labelledby="gx-q' + i + '">' +
        ANS.map(function (o) { return '<label><input type="radio" name="gx' + i + '" value="' + o[1] + '"' + (a[i] === o[1] ? ' checked' : '') + '><span>' + o[0] + '</span></label>'; }).join('') + '</div></li>';
    }).join('') + '</ol><p class="gx-left" id="gx-left" aria-live="polite"></p><div class="gx-res" id="gx-res" aria-live="polite" hidden></div>';
    box.addEventListener('change', function (e) {
      if (!e.target.name) return;
      a[+e.target.name.slice(2)] = +e.target.value; set(KEY, JSON.stringify(a));
      show(true);
    });
    function show(fresh) {
      var n = Object.keys(a).length, res = $('gx-res');
      $('gx-left').textContent = n < QS.length ? 'Respondió a ' + n + ' de ' + QS.length + '. El resultado aparecerá cuando termine.' : '';
      if (n < QS.length) { res.hidden = true; return; }
      var sc = {}, tot = 0;
      AREAS.forEach(function (ar) { sc[ar.id] = 0; });
      QS.forEach(function (q, i) { sc[q[0]] += a[i]; tot += a[i]; });
      var pct = Math.round(100 * tot / (QS.length * 2));
      var sorted = AREAS.slice().sort(function (x, y) { return sc[x.id] - sc[y.id]; });
      var weak = sorted[0], strong = sorted[sorted.length - 1];
      var level = pct >= 80 ? 'Nivel de preparación alto. Falta conservar lo que construyó hasta el guibush.' : pct >= 55 ? 'Buena base. Hay una o dos áreas que reforzar en las próximas semanas.' : 'Hay trabajo, y este es justamente el momento. La preparación mental se construye día tras día, y se puede empezar hoy.';
      res.hidden = false;
      res.innerHTML = '<div class="gx-score"><b>' + pct + '%</b><span>preparación mental</span></div><p class="gx-level">' + level + '</p>' +
        '<ul class="gx-bars">' + AREAS.map(function (ar) {
          var p = Math.round(100 * sc[ar.id] / 4);
          return '<li' + (ar === weak && sc[weak.id] < 4 ? ' class="weak"' : '') + '><span>' + ar.n + '</span><i aria-hidden="true"><em style="width:' + p + '%"></em></i><b>' + p + '%</b></li>';
        }).join('') + '</ul>' +
        (sc[weak.id] < 4 ? '<div class="gx-focus"><p><b>Para reforzar primero: ' + weak.n + '.</b> ' + weak.tip + '</p><p>En el plan diario, vea: ' + weak.days.map(function (d) { return 'día ' + d; }).join(', ') + ' · <a class="gold" href="' + PLAN + '#gb-f' + weak.f + '">En la guía: cómo no caer en esto</a></p></div>' : '') +
        (sc[strong.id] >= 3 && strong !== weak ? '<p class="gx-strong">Su punto fuerte: ' + strong.n + '. Apóyese en él el día difícil.</p>' : '') +
        '<div class="actions"><a class="btn btn-gold btn-sm" href="' + PLAN + '#gb-form">Crear un plan diario hasta el guibush</a>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="' + wa('Hice el test de preparación mental para el guibush: ' + pct + '%. Mi punto más fuerte: ' + strong.n + '. Para reforzar: ' + weak.n + '. Pruébelo también:\n' + location.origin + PLAN + '#gx-check') + '"><svg class="ic"><use href="#wa"/></svg> Enviar el resultado</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-again">Repetir el test</button></div>' +
        '<p class="note">El test ayuda a ver dónde reforzarse. No es un test psicológico y no predice su éxito.</p>';
      $('gx-again').addEventListener('click', function () { a = {}; set(KEY, null); check(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (fresh) { track('miluim_gibush', 'check', { pct: pct, weak: weak.id }); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    show(false);
  }

  // ================= 2. נשימה להרגעה =================
  var MODES = {
    box: { n: 'Respiración cuadrada 4-4-4-4', ph: [['Inhale por la nariz', 4, 1], ['Sostenga', 4, 1], ['Exhale lentamente por la boca', 4, 0], ['Sostenga', 4, 0]] },
    long: { n: 'Exhalación larga 4-6', ph: [['Inhale por la nariz', 4, 1], ['Exhale lento y largo', 6, 0]] }
  };
  function breath() {
    var box = $('gx-breath'); if (!box) return;
    var mode = 'box', mins = 2, timer = null, endAt = 0, pi = 0, left = 0;
    box.innerHTML = '<div class="gx-bmode" role="radiogroup" aria-label="Tipo de respiración">' +
      Object.keys(MODES).map(function (k) { return '<label><input type="radio" name="gxm" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + MODES[k].n + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-bmode" role="radiogroup" aria-label="Duración">' + [1, 2, 4].map(function (m) { return '<label><input type="radio" name="gxt" value="' + m + '"' + (m === mins ? ' checked' : '') + '><span>' + m + (m === 1 ? ' minuto' : ' minutos') + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-orb-wrap"><div class="gx-orb" id="gx-orb"><b id="gx-ph">¿Listo?</b><span id="gx-cnt"></span></div></div>' +
      '<p class="gx-btime" id="gx-btime" aria-live="off"></p>' +
      '<button class="btn btn-gold btn-block" type="button" id="gx-bgo">Empezar a respirar</button>' +
      '<p class="gx-sr" id="gx-blive" aria-live="assertive"></p>';
    var orb = $('gx-orb');
    box.addEventListener('change', function (e) {
      if (e.target.name === 'gxm') mode = e.target.value;
      if (e.target.name === 'gxt') mins = +e.target.value;
      if (timer) stop();
    });
    function stop(done) {
      clearInterval(timer); timer = null;
      orb.className = 'gx-orb'; orb.style.transitionDuration = '';
      $('gx-ph').textContent = done ? '¡Muy bien! ❤' : '¿Listo?'; $('gx-cnt').textContent = '';
      $('gx-btime').textContent = done ? 'Ahora, solo la siguiente misión.' : '';
      $('gx-bgo').textContent = done ? 'Una serie más' : 'Empezar a respirar';
    }
    function phase() {
      var ph = MODES[mode].ph[pi % MODES[mode].ph.length];
      left = ph[1];
      $('gx-ph').textContent = ph[0]; $('gx-cnt').textContent = left;
      $('gx-blive').textContent = ph[0];
      orb.style.transitionDuration = ph[1] + 's';
      orb.className = 'gx-orb on ' + (ph[2] ? 'big' : 'small');
      if (navigator.vibrate) try { navigator.vibrate(ph[2] ? 40 : [20, 60, 20]); } catch (e) {}
    }
    $('gx-bgo').addEventListener('click', function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + mins * 60000; pi = 0; phase();
      $('gx-bgo').textContent = 'Detener';
      track(box.getAttribute('data-tool') || 'miluim_gibush', 'breath', { mode: mode, mins: mins });
      timer = setInterval(function () {
        var rest = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $('gx-btime').textContent = 'Tiempo restante: ' + Math.floor(rest / 60) + ':' + ('0' + rest % 60).slice(-2);
        left--;
        if (left > 0) { $('gx-cnt').textContent = left; return; }
        pi++;
        if (Date.now() >= endAt && pi % MODES[mode].ph.length === 0) { stop(true); return; }
        phase();
      }, 1000);
    });
    // המשפט לרגע הקשה
    var m = $('gx-mishpat');
    if (m) {
      m.value = get('kelim-gibush-mishpat');
      m.addEventListener('input', function () { set('kelim-gibush-mishpat', m.value); });
      var big = $('gx-big');
      $('gx-show').addEventListener('click', function () {
        if (!m.value.trim()) { m.focus(); return; }
        big.querySelector('p').textContent = m.value.trim(); big.hidden = false; big.focus();
        track('miluim_gibush_pachad', 'mishpat');
      });
      big.addEventListener('click', function () { big.hidden = true; });
      big.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') big.hidden = true; });
    }
  }

  // ================= 3. מה לקחת לגיבוש =================
  var PACK = [
    ['Documentos', ['Documento de identidad', 'Citación al guibush (impresa o en el celular)', 'Certificados médicos, si la citación los pide', 'Lista de medicamentos habituales, si los hay']],
    ['Calzado y ropa', ['Zapatillas para correr ya usadas (¡no nuevas!)', 'Un segundo par de calzado de repuesto', 'Muchos pares de medias', 'Ropa deportiva de repuesto', 'Ropa abrigada para la noche', 'Gorra']],
    ['Para el cuerpo', ['Botella grande de agua', 'Protector solar', 'Medicamentos habituales, si los hay', 'Curitas para las ampollas', 'Algo para comer en el camino']],
    ['Noche e higiene', ['Artículos de aseo y toalla', 'Bolsas de plástico para la ropa mojada y sucia', 'Cargador de celular']],
    ['Para la mente', ['Mi ficha del «para qué», doblada en el bolso', 'Mi frase para el momento difícil', 'El teléfono de los padres anotado en un papel']]
  ];
  function pack() {
    var box = $('gx-pack'); if (!box) return;
    var KEY = 'kelim-gibush-pack', s = { c: {}, mine: [] };
    try { s = JSON.parse(get(KEY) || 'null') || s; } catch (e) {}
    s.c = s.c || {}; s.mine = s.mine || [];
    function save() { set(KEY, JSON.stringify(s)); }
    function all() { return PACK.concat(s.mine.length ? [['Agregados por mí', s.mine]] : []); }
    function draw() {
      var tot = 0, got = 0;
      box.innerHTML = '<div class="gx-pprog"><b id="gx-pn"></b><i aria-hidden="true"><em id="gx-pbar"></em></i></div>' +
        all().map(function (g, gi) {
          return '<fieldset class="gx-pg"><legend>' + esc(g[0]) + '</legend>' + g[1].map(function (it) {
            var k = it, on = !!s.c[k]; tot++; if (on) got++;
            return '<label class="gx-pi' + (on ? ' on' : '') + '"><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span>' +
              (g[0] === 'Agregados por mí' ? '<button type="button" class="gx-del" data-del="' + esc(k) + '" aria-label="Eliminar ' + esc(it) + '">✕</button>' : '') + '</label>';
          }).join('') + '</fieldset>';
        }).join('') +
        '<form class="gx-add" id="gx-add"><label for="gx-new" class="gx-sr">Agregar un objeto</label><input id="gx-new" type="text" maxlength="60" placeholder="Agregar un objeto (ej.: anteojos)"><button class="btn btn-line btn-sm" type="submit">Agregar</button></form>' +
        '<div class="actions"><button class="btn btn-gold btn-sm" type="button" id="gx-pprint">🖨 Imprimir la lista</button>' +
        '<a class="btn btn-line btn-sm" id="gx-pwa" target="_blank" rel="noopener" href="#"><svg class="ic"><use href="#wa"/></svg> Enviar la lista</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-pclear">Borrar las marcas</button></div>';
      $('gx-pn').textContent = got === tot ? '✓ Todo está en el bolso. Mucha suerte ❤' : 'En el bolso: ' + got + ' de ' + tot;
      $('gx-pbar').style.width = Math.round(100 * got / tot) + '%';
      var txt = 'Qué llevar al guibush – mi lista:\n' + all().map(function (g) { return '\n' + g[0] + ':\n' + g[1].map(function (it) { return (s.c[it] ? '✅ ' : '⬜ ') + it; }).join('\n'); }).join('\n') + '\n\nLo que está escrito en la citación es lo que vale. La lista es de: ' + location.origin + '/kelim/miluim/gibush/ma-lakachat/';
      $('gx-pwa').href = wa(txt);
      $('gx-add').addEventListener('submit', function (e) {
        e.preventDefault(); var v = $('gx-new').value.trim(); if (!v) return;
        if (s.mine.indexOf(v) < 0) s.mine.push(v); save(); draw(); $('gx-new').focus(); track('miluim_gibush_pack', 'add_item');
      });
      $('gx-pprint').addEventListener('click', function () { track('miluim_gibush_pack', 'print'); window.print(); });
      $('gx-pclear').addEventListener('click', function () { s.c = {}; save(); draw(); });
      $('gx-pwa').addEventListener('click', function () { track('miluim_gibush_pack', 'share'); });
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (k == null) return;
      if (e.target.checked) s.c[k] = 1; else delete s.c[k];
      save(); track('miluim_gibush_pack', 'check');
      var y = window.scrollY; draw(); window.scrollTo(0, y);
      var el = box.querySelector('input[data-k="' + k.replace(/"/g, '\\"') + '"]'); if (el) el.focus();
    });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-del'); if (d == null) return;
      e.preventDefault(); s.mine = s.mine.filter(function (x) { return x !== d; }); delete s.c[d]; save(); draw();
    });
    draw();
  }

  check(); breath(); pack();
})();
