// גל 40: שמות לקבוצה, שעון שחמט, מגדלי האנוי ואותיות להדפסה. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g40]');
  if (!box) return;
  var kind = box.getAttribute('data-g40');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }
  function press(attr, on) { $$('[' + attr + ']').forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }
  function say(t) { var s = $('[data-g40-status]'); if (s) s.textContent = t; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function on(attr, fn) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[' + attr + ']');
      if (b && box.contains(b)) fn(b, b.getAttribute(attr), e);
    });
  }

  /* ---------- שמות לקבוצה ---------- */
  function names() {
    var data = JSON.parse($('[data-g40-data]').textContent), cat = 'family', list = $('[data-g40-list]'), word = $('[data-g40-word]');
    function draw(all) {
      var w = word.value.trim(), items = data.cats[cat];
      if (w) items = data.tpl.map(function (t) { return t.replace('{x}', w); }).concat(items);
      items = all ? items : (w ? shuffle(items.slice(0, data.tpl.length)).slice(0, 6).concat(shuffle(data.cats[cat]).slice(0, 2)) : shuffle(items).slice(0, 8));
      list.textContent = '';
      items.forEach(function (n) {
        var li = el('li'), b = el('button', 'g40-name', n);
        b.type = 'button'; b.setAttribute('data-g40-pick', '');
        li.appendChild(b); list.appendChild(li);
      });
      say('');
    }
    on('data-g40-cat', function (b, v) { cat = v; press('data-g40-cat', b); draw(); used('category'); });
    on('data-g40-new', function () { draw(); used('new'); });
    on('data-g40-all', function () { draw(true); used('all'); });
    word.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); draw(); used('new'); } });
    on('data-g40-pick', function (b) {
      var t = b.textContent;
      function ok() { say('Copiado: ' + t); }
      function fail() { say('El nombre que eligió: ' + t); }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, fail); else fail();
      used('copy');
    });
  }

  /* ---------- שעון שחמט ---------- */
  function clock() {
    var min = 5, inc = 0, left = [0, 0], moves = [0, 0], turn = -1, paused = false, over = false, last = 0, timer = null, sound = true, lock = null, ac = null;
    function fmt(ms) {
      var s = Math.ceil(ms / 1000);
      if (ms < 10000 && ms > 0) return (ms / 1000).toFixed(1);
      return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2);
    }
    function paint() {
      [0, 1].forEach(function (i) {
        var side = $('[data-g40-side="' + i + '"]');
        $('[data-g40-time="' + i + '"]').textContent = fmt(left[i]);
        $('[data-g40-info="' + i + '"]').textContent = 'Jugador ' + (i ? '2' : '1') + ' · Jugadas: ' + moves[i];
        side.classList.toggle('on', turn === i && !over);
        side.classList.toggle('out', over && left[i] <= 0);
      });
      $('[data-g40-pause]').textContent = paused ? '▶️ Reanudar' : '⏸️ Pausa';
    }
    function beep(freq, len) {
      if (!sound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        var o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = freq; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination);
        o.start(); o.stop(ac.currentTime + len);
      } catch (e) {}
    }
    function awake() { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); }
    function tick() {
      var now = Date.now();
      if (turn > -1 && !paused && !over) {
        left[turn] -= now - last;
        if (left[turn] <= 0) { left[turn] = 0; over = true; stop(); beep(440, 1.2); say('Se acabó el tiempo del jugador ' + (turn ? '2' : '1')); }
        paint();
      }
      last = now;
    }
    function stop() { clearInterval(timer); timer = null; if (lock) { lock.release(); lock = null; } }
    function start() { last = Date.now(); if (!timer) timer = setInterval(tick, 100); awake(); }
    function reset() { stop(); left = [min * 60000, min * 60000]; moves = [0, 0]; turn = -1; paused = false; over = false; say(''); paint(); }
    function hit(i) {
      if (over) return;
      if (paused) { paused = false; start(); paint(); return; }
      if (turn === -1) { turn = 1 - i; start(); }
      else if (turn === i) { tick(); if (over) return; left[i] += inc * 1000; moves[i]++; turn = 1 - i; }
      else return;
      beep(880, 0.05); say(''); paint(); used('play');
    }
    function pause() {
      if (turn === -1 || over) return;
      if (paused) { paused = false; start(); } else { tick(); paused = true; stop(); }
      paint();
    }
    on('data-g40-side', function (b, v) { hit(+v); });
    on('data-g40-pause', pause);
    on('data-g40-reset', reset);
    on('data-g40-min', function (b, v) { min = +v; press('data-g40-min', b); reset(); });
    on('data-g40-inc', function (b, v) { inc = +v; press('data-g40-inc', b); reset(); });
    on('data-g40-sound', function (b) { sound = !sound; b.setAttribute('aria-pressed', String(sound)); });
    on('data-g40-full', function () {
      var board = $('[data-g40-board]');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (board.requestFullscreen) board.requestFullscreen();
      else say('Este dispositivo no admite pantalla completa');
    });
    document.addEventListener('keydown', function (e) {
      if (/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); hit(turn === -1 ? 1 : turn); }
      if (e.code === 'KeyP') pause();
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && timer) awake(); });
    reset();
  }

  /* ---------- מגדלי האנוי ---------- */
  function hanoi() {
    var n = 3, pegs, from = -1, moves, hist, started, timer = null, auto = null, helped, won;
    var colors = ['#c2185b', '#d35400', '#8a6d00', '#2e7d32', '#00695c', '#0a3fb5', '#5e35b1', '#6d4c41'];
    function best() { return load('g40-hanoi-best', {})[n]; }
    function paint() {
      $$('[data-g40-peg]').forEach(function (btn, i) {
        btn.textContent = '';
        btn.classList.toggle('sel', from === i);
        pegs[i].forEach(function (d) {
          var s = el('span', 'g40-disk', d);
          s.style.width = (28 + d * 72 / n) + '%';
          s.style.background = colors[d - 1];
          btn.appendChild(s);
        });
        btn.setAttribute('aria-label', 'Varilla ' + (i + 1) + ': ' + (pegs[i].length ? 'discos ' + pegs[i].join(', ') : 'vacía'));
      });
      $('[data-g40-moves]').textContent = moves;
      $('[data-g40-min]').textContent = Math.pow(2, n) - 1;
      $('[data-g40-best]').textContent = best() ? best() + ' movimientos' : '–';
    }
    function halt() { clearInterval(timer); timer = null; clearTimeout(auto); auto = null; }
    function reset() {
      halt(); pegs = [[], [], []]; for (var d = n; d; d--) pegs[0].push(d);
      from = -1; moves = 0; hist = []; started = 0; helped = false; won = false;
      $('[data-g40-sec]').textContent = '0'; say(''); paint();
    }
    function move(a, b) {
      pegs[b].push(pegs[a].pop()); moves++; hist.push([a, b]);
      if (!started) { started = Date.now(); timer = setInterval(function () { $('[data-g40-sec]').textContent = Math.round((Date.now() - started) / 1000); }, 500); }
      if (pegs[2].length === n) {
        won = true; halt();
        if (!helped) { var all = load('g40-hanoi-best', {}); if (!all[n] || moves < all[n]) { all[n] = moves; save('g40-hanoi-best', all); } }
        say(helped ? 'Esa es la solución. ¡Ahora le toca a usted!' : (moves === Math.pow(2, n) - 1 ? '🏆 ¡Perfecto! Resuelto con el mínimo de movimientos' : '🎉 ¡Muy bien! Resuelto en ' + moves + ' movimientos'));
        used('win');
      }
    }
    on('data-g40-peg', function (b, v) {
      var i = +v;
      if (auto || won) return;
      if (from === -1) { if (pegs[i].length) from = i; }
      else if (from === i) from = -1;
      else if (pegs[i].length && pegs[i][pegs[i].length - 1] < pegs[from][pegs[from].length - 1]) { say('No se puede colocar un disco grande sobre uno pequeño'); from = -1; }
      else { var a = from; from = -1; say(''); move(a, i); used('play'); }
      paint();
    });
    on('data-g40-disks', function (b, v) { n = +v; press('data-g40-disks', b); reset(); });
    on('data-g40-reset', reset);
    on('data-g40-undo', function () {
      if (auto || won || !hist.length) return;
      var m = hist.pop(); pegs[m[0]].push(pegs[m[1]].pop()); moves--; from = -1; say(''); paint();
    });
    on('data-g40-solve', function () {
      reset(); helped = true;
      var list = [];
      (function rec(k, a, b, c) { if (!k) return; rec(k - 1, a, c, b); list.push([a, c]); rec(k - 1, b, a, c); })(n, 0, 1, 2);
      var step = n > 5 ? 250 : 600, k = 0;
      (function next() {
        move(list[k][0], list[k][1]); paint(); k++;
        auto = k < list.length ? setTimeout(next, step) : null;
      })();
      used('solve');
    });
    reset();
  }

  /* ---------- אותיות להדפסה ---------- */
  function letters() {
    var set = 'he', style = 'line', per = 'all', paper = $('[data-g40-paper]'), word = $('[data-g40-word]'), area = null;
    function items() {
      if (set === 'he') return 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
      if (set === 'sofit') return 'ךםןףץ'.split('');
      if (set === 'en') return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      if (set === 'num') return Array.apply(null, Array(21)).map(function (x, i) { return String(i); });
      return Array.from(word.value.replace(/\s/g, '') || 'שבת');
    }
    function draw() {
      paper.className = 'g40-paper ' + style + ' per-' + per + (set === 'num' || set === 'en' || (set === 'own' && !/[א-ת]/.test(word.value)) ? ' ltr' : '');
      paper.textContent = '';
      items().forEach(function (c) { paper.appendChild(el('span', c.length > 1 ? 'two' : null, c)); });
    }
    function clear() { if (area) { area.remove(); area = null; } document.body.classList.remove('g40-printing'); }
    function prepare() {
      clear(); draw();
      area = el('div', 'g40-printarea');
      var spans = [].slice.call(paper.children), size = per === 'all' ? spans.length : +per;
      for (var i = 0; i < spans.length; i += size) {
        var sheet = el('div', paper.className);
        spans.slice(i, i + size).forEach(function (s) { sheet.appendChild(s.cloneNode(true)); });
        area.appendChild(sheet);
      }
      document.body.appendChild(area);
      document.body.classList.add('g40-printing');
    }
    on('data-g40-set', function (b, v) { set = v; press('data-g40-set', b); draw(); used('set'); });
    on('data-g40-style', function (b, v) { style = v; press('data-g40-style', b); draw(); });
    on('data-g40-per', function (b, v) { per = v; press('data-g40-per', b); draw(); });
    word.addEventListener('input', function () {
      var own = $('[data-g40-set="own"]'); set = 'own'; press('data-g40-set', own); draw();
    });
    on('data-g40-print', function () { used('print'); prepare(); window.print(); });
    window.addEventListener('afterprint', clear);
  }

  ({ names: names, clock: clock, hanoi: hanoi, letters: letters })[kind]();
})();
