// גל 36: שלט לדלת, מחשבון BMR, פומודורו ודף שורות להדפסה. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g36]');
  if (!box) return;
  var kind = box.getAttribute('data-g36');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var v = function (n) { return $('[data-' + n + ']').value; };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }

  function printSetup(make, orientation) {
    var holder = el('div'); holder.id = 'g36-print';
    var style = el('style');
    document.head.appendChild(style);
    function prepare() {
      style.textContent = '@page{size:A4 ' + orientation() + ';margin:0}';
      holder.textContent = '';
      holder.appendChild(make());
      if (!holder.parentNode) document.body.appendChild(holder);
      document.body.classList.add('g36-printing');
    }
    window.addEventListener('beforeprint', prepare);
    window.addEventListener('afterprint', function () { document.body.classList.remove('g36-printing'); });
    return function () {
      prepare(); used('print');
      var img = holder.querySelector('img');
      if (img && !img.complete) img.onload = function () { window.print(); }; else window.print();
    };
  }

  /* ---------- שלט לדלת ---------- */
  function sign() {
    var cv = $('canvas'), c = cv.getContext('2d');
    var STYLES = {
      klasi: { bg: '#fdf6e3', ink: '#3b2f1e', line: '#a67c2e', font: 'bold {s}px "David Libre","David","Times New Roman",serif' },
      moderni: { bg: '#ffffff', ink: '#0b1330', line: '#0a5cff', font: 'bold {s}px "Rubik","Arial",sans-serif' },
      kehe: { bg: '#14213d', ink: '#ffffff', line: '#ffd400', font: 'bold {s}px "Arial",sans-serif' },
      yeladim: { bg: '#e0f2fe', ink: '#7c2d92', line: '#f97316', font: 'bold {s}px "Varela Round","Comic Sans MS","Arial",sans-serif' },
      etz: { bg: '#8b5a2b', ink: '#fff7e6', line: '#f3d9a4', font: 'bold {s}px "David","Times New Roman",serif' },
      chalak: { bg: '#ffffff', ink: '#000000', line: '#000000', font: 'bold {s}px "Arial",sans-serif' }
    };
    function path(shape, x, y, w, h) {
      c.beginPath();
      if (shape === 'oval') { c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); return; }
      var r = shape === 'rect' ? 0 : Math.min(w, h) * 0.12;
      if (shape === 'arch') {
        var top = h * 0.42;
        c.moveTo(x, y + h); c.lineTo(x, y + top);
        c.bezierCurveTo(x, y - h * 0.12, x + w, y - h * 0.12, x + w, y + top);
        c.lineTo(x + w, y + h); c.closePath(); return;
      }
      c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    function fit(text, size, y, maxW, font) {
      do { c.font = font.replace('{s}', size); size -= 4; } while (c.measureText(text).width > maxW && size > 30);
      c.fillText(text, cv.width / 2, y);
    }
    function draw() {
      var st = STYLES[v('style')], shape = v('shape');
      var W = cv.width = 1754, H = cv.height = 1240;
      c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      path(shape, 60, 60, W - 120, H - 120); c.fillStyle = st.bg; c.fill();
      c.strokeStyle = st.line; c.lineWidth = 26; c.stroke();
      if ($('[data-frame]').checked) { path(shape, 112, 112, W - 224, H - 224); c.lineWidth = 7; c.stroke(); }
      c.fillStyle = st.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
      var icon = v('icon'), name = v('name').trim(), top = v('top').trim(), bottom = v('bottom').trim();
      var maxW = W * (shape === 'oval' ? 0.66 : 0.76);
      if (icon) { c.font = '190px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillText(icon, W / 2, H * 0.25); }
      if (top) fit(top, 100, H * (icon ? 0.42 : 0.3), maxW, st.font);
      if (name) fit(name, 240, H * (icon || top ? 0.6 : 0.5), maxW, st.font);
      if (bottom) fit(bottom, 90, H * 0.79, maxW * 0.9, st.font);
      cv.setAttribute('aria-label', 'Vista previa del letrero: ' + [top, name, bottom].join(' '));
    }
    box.addEventListener('input', function () { draw(); used('design'); });
    $$('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-preset').split('|');
        ['top', 'name', 'bottom', 'icon', 'style', 'shape'].forEach(function (k, i) { $('[data-' + k + ']').value = p[i]; });
        draw(); used('preset');
      });
    });
    var doPrint = printSetup(function () { var i = el('img'); i.alt = 'Letrero para la puerta'; i.src = cv.toDataURL('image/png'); return i; }, function () { return 'landscape'; });
    $('[data-print]').addEventListener('click', doPrint);
    $('[data-download]').addEventListener('click', function () {
      var a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'letrero-puerta.png';
      document.body.appendChild(a); a.click(); a.remove(); used('download');
    });
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  /* ---------- BMR ---------- */
  function bmr() {
    var ACT = [[1.2, 'Casi ninguna actividad'], [1.375, 'Actividad ligera, de 1 a 3 veces por semana'], [1.55, 'Actividad moderada, de 3 a 5 veces'],
      [1.725, 'Actividad intensa, de 6 a 7 veces'], [1.9, 'Trabajo físico o doble entrenamiento']];
    var fmt = function (n) { return Math.round(n).toLocaleString('es-419'); };
    function calc() {
      var male = v('gender') === 'm', age = +v('age'), w = +v('weight'), h = +v('height'), act = +v('activity');
      var ok = age >= 15 && age <= 100 && w >= 30 && w <= 300 && h >= 120 && h <= 230;
      $('[data-out]').hidden = !ok; $('[data-err]').hidden = ok;
      if (!ok) return;
      var mif = 10 * w + 6.25 * h - 5 * age + (male ? 5 : -161);
      var har = male ? 88.362 + 13.397 * w + 4.799 * h - 5.677 * age : 447.593 + 9.247 * w + 3.098 * h - 4.330 * age;
      var tdee = mif * act;
      $('[data-mif]').textContent = fmt(mif);
      $('[data-har]').textContent = fmt(har);
      $('[data-tdee]').textContent = fmt(tdee);
      $('[data-hour]').textContent = fmt(mif / 24);
      var t = $('[data-levels]'); t.textContent = '';
      ACT.forEach(function (a) {
        var tr = el('tr', a[0] === act ? 'on' : '');
        tr.appendChild(el('td', '', a[1])); tr.appendChild(el('td', '', '×' + a[0])); tr.appendChild(el('td', '', fmt(mif * a[0])));
        t.appendChild(tr);
      });
      var g = $('[data-goals]'); g.textContent = '';
      [['Mantener el peso', 0], ['Bajar de peso moderadamente', -300], ['Bajar de peso más rápido', -500], ['Subir de peso moderadamente', 300]].forEach(function (x) {
        var tr = el('tr'); tr.appendChild(el('td', '', x[0])); tr.appendChild(el('td', '', x[1] ? (x[1] > 0 ? '+' + x[1] : '−' + -x[1]) : '0'));
        tr.appendChild(el('td', '', fmt(tdee + x[1]))); g.appendChild(tr);
      });
      var warn = tdee - 500 < (male ? 1500 : 1200);
      $('[data-warn]').hidden = !warn;
    }
    box.addEventListener('input', function () { calc(); used('calc'); });
    calc();
  }

  /* ---------- פומודורו ---------- */
  function pomo() {
    var names = { work: 'Tiempo de concentración', short: 'Descanso corto', long: 'Descanso largo' };
    var mode = 'work', left = 0, total = 0, end = 0, timer = null, round = 0, audio;
    var today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    var day = load('g36-pomo-day', {}), tasks = load('g36-pomo-tasks', []), title = document.title;
    if (day.d !== today()) day = { d: today(), n: 0, m: 0 };
    var mins = function (m) { var x = Math.round(+v(m)); return Math.min(180, Math.max(1, x || 1)); };
    var cycles = function () { return Math.min(12, Math.max(1, Math.round(+v('cycles')) || 4)); };
    var clock = function (s) { return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); };
    function show() {
      $('[data-time]').textContent = clock(left);
      $('[data-phase]').textContent = names[mode];
      $('[data-round]').textContent = 'Pomodoro ' + (mode === 'work' ? round % cycles() + 1 : (round - 1) % cycles() + 1) + ' de ' + cycles();
      $('[data-clock]').className = 'g36-clock ' + mode;
      $('[data-start]').textContent = timer ? 'Pausar' : (left < total ? 'Continuar' : 'Iniciar');
      $('[data-today]').textContent = 'Hoy: ' + day.n + ' pomodoro(s), ' + day.m + ' minutos de concentración';
      document.title = timer ? clock(left) + ' ' + names[mode] : title;
    }
    function set(m) { mode = m; total = left = mins(m) * 60; show(); }
    function beep() {
      if (!audio) return;
      [0, 0.35, 0.7].forEach(function (t) {
        var o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
        o.frequency.value = mode === 'work' ? 880 : 620;
        g.gain.setValueAtTime(0.35, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
        o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + 0.3);
      });
    }
    function stop() { clearInterval(timer); timer = null; }
    function next(finished) {
      var was = mode;
      stop();
      if (was === 'work') {
        round++;
        if (finished) { day.n++; day.m += Math.round(total / 60); save('g36-pomo-day', day); }
        set(round % cycles() === 0 ? 'long' : 'short');
      } else set('work');
      if (finished && $('[data-auto]').checked) start(); else show();
    }
    function tick() {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      show();
      if (!left) { beep(); next(true); }
    }
    function start() { end = Date.now() + left * 1000; timer = setInterval(tick, 250); show(); }
    $('[data-start]').addEventListener('click', function () {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!audio && C) audio = new C();
      if (audio && audio.state === 'suspended') audio.resume();
      if (timer) { tick(); stop(); show(); } else start();
      used('start');
    });
    $('[data-reset]').addEventListener('click', function () { stop(); set(mode); });
    $('[data-skip]').addEventListener('click', function () { next(false); });
    $$('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = b.getAttribute('data-preset').split(',');
        $('[data-work]').value = x[0]; $('[data-short]').value = x[1]; $('[data-long]').value = x[2];
        $$('[data-preset]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        stop(); set('work');
      });
    });
    ['work', 'short', 'long', 'cycles'].forEach(function (k) {
      $('[data-' + k + ']').addEventListener('change', function () { if (!timer) set(mode); });
    });
    function drawTasks() {
      var ul = $('[data-tasks]'); ul.textContent = '';
      tasks.forEach(function (t, i) {
        var li = el('li', t.done ? 'done' : ''), lab = el('label'), ch = el('input'), del = el('button', 'g36-b', '✕');
        ch.type = 'checkbox'; ch.checked = !!t.done;
        ch.addEventListener('change', function () { t.done = ch.checked; save('g36-pomo-tasks', tasks); drawTasks(); });
        lab.appendChild(ch); lab.appendChild(el('span', '', t.t));
        del.type = 'button'; del.setAttribute('aria-label', 'Eliminar la tarea ' + t.t);
        del.addEventListener('click', function () { tasks.splice(i, 1); save('g36-pomo-tasks', tasks); drawTasks(); });
        li.appendChild(lab); li.appendChild(del); ul.appendChild(li);
      });
    }
    $('[data-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      var t = $('[data-task]').value.trim();
      if (!t) return;
      tasks.push({ t: t }); save('g36-pomo-tasks', tasks); $('[data-task]').value = ''; drawTasks(); used('task');
    });
    set('work'); drawTasks();
  }

  /* ---------- דף שורות ---------- */
  function lines() {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = $('[data-sheet]');
    var orient = function () { return v('orient'); };
    function add(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; }
    function line(x1, y1, x2, y2, color, w) { add('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': w }); }
    function draw() {
      var type = v('type'), gap = +v('gap'), color = v('color'), margin = $('[data-margin]').checked;
      var W = orient() === 'portrait' ? 210 : 297, H = orient() === 'portrait' ? 297 : 210;
      $('[data-gap]').disabled = type === 'mm';
      svg.textContent = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      add('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' });
      var x, y, i;
      if (type === 'lines' || type === 'double') {
        for (y = 20; y <= H - 10; y += gap) {
          if (type === 'double') add('line', { x1: 8, y1: y - gap / 2, x2: W - 8, y2: y - gap / 2, stroke: color, 'stroke-width': 0.18, 'stroke-dasharray': '1.5 1.5' });
          line(8, y, W - 8, y, color, 0.3);
        }
      } else {
        var step = type === 'mm' ? 1 : gap;
        var nx = Math.floor((W - 16) / step), ny = Math.floor((H - 20) / step);
        if (type === 'mm') { nx -= nx % 10; ny -= ny % 10; }
        var x0 = (W - nx * step) / 2, y0 = (H - ny * step) / 2;
        if (type === 'dots') {
          for (i = 0; i <= ny; i++) for (x = 0; x <= nx; x++) add('circle', { cx: x0 + x * step, cy: y0 + i * step, r: 0.35, fill: color });
        } else {
          var width = function (n) { return type !== 'mm' ? 0.25 : n % 10 === 0 ? 0.3 : n % 5 === 0 ? 0.17 : 0.07; };
          for (i = 0; i <= nx; i++) line(x0 + i * step, y0, x0 + i * step, y0 + ny * step, color, width(i));
          for (i = 0; i <= ny; i++) line(x0, y0 + i * step, x0 + nx * step, y0 + i * step, color, width(i));
        }
      }
      if (margin) line(W - 30, 6, W - 30, H - 6, '#e11d48', 0.45);
    }
    box.addEventListener('input', function () { draw(); used('design'); });
    var doPrint = printSetup(function () { return svg.cloneNode(true); }, orient);
    $('[data-print]').addEventListener('click', doPrint);
    $$('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = b.getAttribute('data-preset').split(',');
        $('[data-type]').value = x[0]; $('[data-gap]').value = x[1]; $('[data-margin]').checked = x[2] === '1';
        draw(); used('preset');
      });
    });
    draw();
  }

  ({ sign: sign, bmr: bmr, pomo: pomo, lines: lines })[kind]();
})();
