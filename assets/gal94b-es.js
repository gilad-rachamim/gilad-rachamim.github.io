(function () {
  'use strict';
  var root = document.querySelector('[data-gal94b]');
  if (!root) return;
  var kind = root.getAttribute('data-gal94b');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var el = function (n) { return $('[data-gal94b-' + n + ']'); };
  var on = function (n, ev, f) { $$('[data-gal94b-' + n + ']').forEach(function (e) { e.addEventListener(ev, f); }); };
  var say = function (t) { var e = el('msg'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { say('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('Copiado.'); }, fail);
  };
  var printOnly = function (node) {
    node.classList.add('g94-printme');
    document.body.classList.add('g94-printing');
    window.print();
    document.body.classList.remove('g94-printing');
    node.classList.remove('g94-printme');
  };
  var val = function (n) { return Math.max(0, parseFloat(el(n).value) || 0); };
  var fmt = function (v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  if (kind === 'btl') {
    var LOW = 7703, TOP = 51910, text = '';
    var calc = function () {
      var g = val('gross'), a = Math.min(g, LOW), c = Math.max(0, Math.min(g, TOP) - LOW);
      var ni = a * 0.0104 + c * 0.07, health = a * 0.0323 + c * 0.0517, emp = a * 0.0451 + c * 0.076;
      var total = a * 0.0427 + c * 0.1217;
      el('out').innerHTML = '<p class="g94-big">Descuento al empleado: ' + fmt(total, 2) + ' ₪ por mes</p>' +
        '<table><tr><th>Tramo</th><th>Monto</th><th>Descuento al empleado</th></tr>' +
        '<tr><td>Hasta 7,703 (4.27%)</td><td>' + fmt(a) + ' ₪</td><td>' + fmt(a * 0.0427, 2) + ' ₪</td></tr>' +
        '<tr><td>Más de 7,703 (12.17%)</td><td>' + fmt(c) + ' ₪</td><td>' + fmt(c * 0.1217, 2) + ' ₪</td></tr></table>' +
        '<p>Seguro Nacional: ' + fmt(ni, 2) + ' ₪. Seguro de salud: ' + fmt(health, 2) + ' ₪. Anual para el empleado: ' + fmt(total * 12) + ' ₪.</p>' +
        '<p>Parte del empleador (Seguro Nacional): ' + fmt(emp, 2) + ' ₪.</p>' +
        (g > TOP ? '<p>No se descuentan aportes de seguro sobre los ' + fmt(g - TOP) + ' ₪ por encima del tope no se descuentan cotizaciones al seguro.</p>' : '');
      text = 'Salario ' + fmt(g) + ' ₪: descuento al empleado de Seguro Nacional y salud ' + fmt(total, 2) + ' ₪ por mes (tarifas 2026).';
    };
    on('gross', 'input', calc);
    calc();
    on('copy', 'click', function () { copy(text); });
    on('print', 'click', function () { printOnly(el('out')); });
  }

  if (kind === 'tax') {
    var BR = [[84120, 10], [120720, 14], [228000, 20], [301200, 31], [560280, 35], [721560, 47], [Infinity, 50]], POINT = 242, res = '';
    var tax = function (month, pts) {
      var y = month * 12, low = 0, t = 0;
      BR.forEach(function (b) { t += Math.max(0, Math.min(y, b[0]) - low) * b[1] / 100; low = b[0]; });
      return Math.max(0, t / 12 - pts * POINT);
    };
    var verdict = function () {
      var need = $$('[data-gal94b-need]').some(function (c) { return c.checked; });
      var special = $$('[data-gal94b-special]').some(function (c) { return c.checked; });
      el('verdict').textContent = special ? 'No confíe solo en el seguimiento en línea: comuníquese con la oficina del asesor tributario.'
        : need ? 'Sí, probablemente necesite hacer la coordinación de impuestos.' : 'Según lo que marcó, no parece necesario. Si tiene ingresos adicionales, márquelos.';
    };
    var cmp = function () {
      var m = val('main'), s = val('second'), pts = val('points');
      var no = tax(m, pts) + s * 0.47, yes = tax(m + s, pts), d = no - yes;
      var head = d > 0.5 ? 'Sobredescuento estimado: ' + fmt(d) + ' ₪ por mes' : d < -0.5 ? 'No hay sobredescuento: en realidad podría faltarle alrededor de ' + fmt(-d) + ' ₪ por mes' : 'Sin diferencia significativa';
      el('out').innerHTML = '<p class="g94-big">' + head + '</p><p>Sin coordinación tributaria: ' + fmt(no) + ' ₪ de impuesto por mes (incluido el 47% sobre ' + fmt(s) + ' ₪). Con coordinación: alrededor de ' + fmt(yes) + ' ₪ por mes.</p>';
      res = 'Salarios de ' + fmt(m) + ' y ' + fmt(s) + ' ₪: impuesto sin coordinación de alrededor de ' + fmt(no) + ' ₪, con coordinación de alrededor de ' + fmt(yes) + ' ₪ por mes (estimación).';
    };
    on('need', 'change', verdict);
    on('special', 'change', verdict);
    ['main', 'second', 'points'].forEach(function (n) { on(n, 'input', cmp); });
    verdict();
    cmp();
    on('copy', 'click', function () { copy(res); });
    on('print', 'click', function () { printOnly(root); });
  }

  if (kind === 'mamon') {
    var CL = {
      pre: 'Los bienes que cada parte tenía en la víspera del matrimonio, incluidos los que los hayan reemplazado, seguirán siendo de su propiedad y no se igualarán.',
      gift: 'Los bienes que cualquiera de las partes reciba como regalo o herencia durante el matrimonio seguirán siendo suyos y no se igualarán.',
      half: 'Los demás bienes acumulados durante el matrimonio se igualarán entre las partes en partes iguales.',
      debt: 'Una deuda que una parte contrajo sola y exclusivamente en su beneficio será únicamente su responsabilidad.',
      biz: 'Un negocio que una parte tenía antes del matrimonio, incluidas sus ganancias y su valor, seguirá siendo suyo y no se igualará.',
      pen: 'Los derechos de pensión y ahorro acumulados durante el matrimonio se igualarán en partes iguales.',
      chg: 'Cualquier cambio al acuerdo se hará por escrito y se aprobará según lo exija la ley, igual que el acuerdo mismo.'
    };
    var lines = function (n) {
      var l = el(n).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      return l.length ? l.map(function (s) { return '- ' + s; }).join('\n') : '- (ninguno indicado)';
    };
    var build = function () {
      var a = el('a').value.trim() || '________', b = el('bb').value.trim() || '________';
      var before = el('when').value === 'before';
      var body = [];
      body.push('Borrador para discusión únicamente: acuerdo prematrimonial / de bienes matrimoniales');
      body.push('No es asesoría legal y no es válido como acuerdo de bienes matrimoniales según la ley sin la aprobación correspondiente.\n');
      body.push('Hecho y firmado el ________ en ________');
      body.push('Entre: ' + a + ', documento de identidad n.º ________ (en adelante: Parte A)');
      body.push('Y: ' + b + ', documento de identidad n.º ________ (en adelante: Parte B)\n');
      body.push('Considerando que las partes ' + (before ? 'están por casarse' : 'están casadas entre sí') + ' y desean ordenar las relaciones patrimoniales entre sí;');
      body.push('y que cada parte ha tenido la oportunidad de leer, comprender y buscar asesoramiento;\n');
      body.push('Por lo tanto, se acuerda:');
      var n = 1;
      body.push(n++ + '. El preámbulo forma parte del acuerdo.');
      body.push(n++ + '. Bienes que siguen siendo de la Parte A:\n' + lines('owna'));
      body.push(n++ + '. Bienes que siguen siendo de la Parte B:\n' + lines('ownb'));
      $$('[data-gal94b-clause]').forEach(function (c) { if (c.checked) body.push(n++ + '. ' + CL[c.value]); });
      body.push(n++ + '. Las partes declaran que firmaron por su propia voluntad y comprenden el significado del acuerdo y sus consecuencias.');
      body.push(n++ + '. ' + (before ? 'El acuerdo se presentará para autenticación ante un notario o registrador de matrimonios, o para aprobación ante un tribunal de familia o un beit din (tribunal rabínico) competente.'
        : 'El acuerdo se presentará para aprobación ante un tribunal de familia o un tribunal religioso competente.'));
      body.push('\nFirma de la Parte A: ____________      Firma de la Parte B: ____________');
      el('draft').value = body.join('\n');
      say('');
    };
    ['a', 'bb', 'owna', 'ownb'].forEach(function (n) { on(n, 'input', build); });
    on('when', 'change', build);
    on('clause', 'change', build);
    on('rebuild', 'click', build);
    build();
    on('copy', 'click', function () { copy(el('draft').value); });
    on('print', 'click', function () {
      var pre = document.createElement('div');
      pre.textContent = el('draft').value;
      root.appendChild(pre);
      printOnly(pre);
      pre.remove();
    });
  }

  if (kind === 'eye') {
    var LINES = [60, 36, 24, 18, 12, 9, 6], DIRS = { right: 0, down: 90, left: 180, up: 270 };
    var names = Object.keys(DIRS), line = 0, shown = 0, ok = 0, dir = 'right', passed = null, running = false;
    var cal = el('cal'), ruler = el('ruler'), svg = el('e');
    var pxmm = function () { return +cal.value / 85.6; };
    var heightMm = function (d) { return 2 * (+el('dist').value) * 1000 * Math.tan(2.5 / 60 * Math.PI / 180) * d / 6; };
    var draw = function () {
      var mm = heightMm(LINES[line]), px = mm * pxmm();
      svg.setAttribute('width', px); svg.setAttribute('height', px);
      svg.style.transform = 'rotate(' + DIRS[dir] + 'deg)';
      var warn = px / 5 * (window.devicePixelRatio || 1) < 1 ? ' La pantalla no puede mostrar una letra tan pequeña con precisión: aléjese más.' : px > svg.parentNode.clientWidth ? ' La letra es más ancha que la pantalla: acérquese y elija una distancia menor.' : '';
      el('line').textContent = 'Línea 6/' + LINES[line] + ': altura de letra ' + mm.toFixed(1) + ' mm.' + warn;
    };
    var next = function () {
      var d = dir;
      while (d === dir) d = names[Math.floor(Math.random() * names.length)];
      dir = d;
      draw();
    };
    var finish = function () {
      running = false;
      el('result').textContent = 'Ojo: ' + el('eye').value + '. ' + (passed ? 'Línea más pequeña superada: 6/' + passed + '.' : 'No superó la línea grande (6/60). Revise la calibración y la distancia, y si persiste, consulte a un profesional.') + ' Esta es solo una autoevaluación, no una prueba médica.';
    };
    var answer = function (a) {
      if (!running) { say('Primero toque "Iniciar prueba".'); return; }
      shown++;
      if (a === dir) ok++;
      var rest = 5 - shown;
      if (ok >= 3) {
        passed = LINES[line]; line++; shown = 0; ok = 0;
        if (line >= LINES.length) { line = LINES.length - 1; return finish(); }
      } else if (ok + rest < 3) return finish();
      next();
    };
    var size = function () { ruler.style.height = cal.value + 'px'; draw(); };
    cal.addEventListener('input', size);
    on('dist', 'change', function () { running = false; line = 0; draw(); });
    on('start', 'click', function () {
      line = 0; shown = 0; ok = 0; passed = null; running = true; el('result').textContent = ''; say('');
      next();
      svg.parentNode.scrollIntoView({ block: 'center' });
    });
    $$('[data-gal94b-dir]').forEach(function (btn) { btn.addEventListener('click', function () { answer(btn.getAttribute('data-gal94b-dir')); }); });
    document.addEventListener('keydown', function (e) {
      var k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (running && k) { e.preventDefault(); answer(k); }
    });
    size();
  }

  if (kind === 'back') {
    var steps = [], at = 0, left = 0, timer = null, paused = false, audio = null;
    var chosen = function () { return $$('[data-gal94b-x]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-gal94b-x'); }); };
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var plan = function () {
      var lv = el('level').value.split(',').map(Number), names = chosen(), r = Math.min(4, Math.max(1, Math.round(val('rounds')) || 1));
      var out = [{ phase: 'Prepárese', name: names[0] || '', sec: 5 }];
      for (var i = 0; i < r; i++) names.forEach(function (n, j) {
        out.push({ phase: 'Ejercicio', name: n, sec: lv[0] });
        if (i < r - 1 || j < names.length - 1) out.push({ phase: 'Descanso', name: 'Siguiente: ' + names[(j + 1) % names.length], sec: lv[1] });
      });
      return { list: names.length ? out : [], count: names.length, rounds: r };
    };
    var beep = function () {
      if (!el('sound').checked || !audio) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.connect(g); g.connect(audio.destination); o.frequency.value = 880; g.gain.value = 0.2;
      o.start(); o.stop(audio.currentTime + 0.2);
    };
    var show = function () {
      var s = steps[at];
      if (!s) return;
      el('phase').textContent = s.phase;
      el('name').textContent = s.name;
      el('time').textContent = mmss(left);
    };
    var label = function (t) { el('start').textContent = t; };
    var stop = function () { clearInterval(timer); timer = null; };
    var reset = function () {
      stop(); paused = false;
      var p = plan(); steps = p.list; at = 0;
      var total = steps.reduce(function (a, s) { return a + s.sec; }, 0) - (steps.length ? 5 : 0);
      el('total').textContent = p.count ? p.count + ' ejercicios, ' + (p.rounds === 1 ? 'una ronda' : p.rounds + ' rondas') + ', ' + mmss(total) + ' minutos' : 'Elija al menos un ejercicio';
      el('phase').textContent = '¿Listo?';
      el('time').textContent = mmss(steps.length > 1 ? steps[1].sec : 0);
      el('name').textContent = p.count ? steps[0].name : '';
      label('Iniciar entrenamiento');
    };
    var advance = function () {
      at++;
      if (at >= steps.length) {
        stop(); beep();
        el('phase').textContent = '¡Terminó!'; el('time').textContent = '0:00'; el('name').textContent = 'Muy bien';
        label('Iniciar entrenamiento'); at = 0;
        return;
      }
      left = steps[at].sec; beep(); show();
    };
    var run = function () {
      var end = Date.now() + left * 1000;
      timer = setInterval(function () {
        var now = Math.ceil((end - Date.now()) / 1000);
        if (now <= 0) { advance(); if (timer) { stop(); run(); } return; }
        if (now !== left) { left = now; show(); }
      }, 200);
      label('Pausar');
    };
    on('start', 'click', function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!audio && AC) audio = new AC();
      if (timer) { stop(); paused = true; label('Reanudar'); return; }
      if (!paused) { reset(); if (!steps.length) return; left = steps[0].sec; show(); }
      paused = false;
      run();
    });
    on('skip', 'click', function () {
      if (!timer && !paused) return;
      var was = !!timer;
      stop(); advance();
      if (was && at) run();
      else if (!at) paused = false;
    });
    on('reset', 'click', reset);
    on('x', 'change', reset);
    on('rounds', 'input', reset);
    on('level', 'change', reset);
    reset();
  }
})();
