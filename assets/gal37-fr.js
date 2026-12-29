// גל 37: מבחן לחיצות, פאזל מתמונה, ארבע בשורה ומייל לקילומטר. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g37]');
  if (!box) return;
  var kind = box.getAttribute('data-g37');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }

  /* ---------- מבחן לחיצות ---------- */
  function cps() {
    var pad = $('.g37-pad'), times = $$('[data-sec]'), secs = 5, count = 0, start = 0, timer = 0, lock = false;
    var best = load('g37-cps', {});
    function show(t, c) {
      $('[data-time]').textContent = t.toFixed(1);
      $('[data-count]').textContent = c;
      $('[data-cps]').textContent = (start && secs - t > 0.3 ? c / (secs - t) : 0).toFixed(1);
    }
    function secsText(n) { return n === 1 ? '1 seconde' : n + ' secondes'; }
    function secsFor(n) { return n === 1 ? '1 seconde' : '-' + n + ' secondes'; }
    function showBest() { $('[data-best]').textContent = best[secs] ? 'Votre record sur ' + secsFor(secs) + ': ' + best[secs].toFixed(2) + ' clics par seconde' : 'Pas encore de record sur ' + secsFor(secs); }
    function reset() {
      clearInterval(timer); start = 0; count = 0; lock = false; pad.classList.remove('over');
      pad.textContent = 'Cliquez ici pour commencer';
      $('[data-status]').textContent = '';
      $('[data-g37copy]').hidden = true;
      show(secs, 0); showBest();
    }
    function finish() {
      clearInterval(timer); lock = true;
      var r = count / secs;
      var level = r < 4 ? 'Tortue 🐢' : r < 6 ? 'Moyen 🙂' : r < 8 ? 'Rapide 🐇' : r < 11 ? 'Très rapide 🐆' : 'Éclair ⚡';
      $('[data-time]').textContent = '0.0';
      $('[data-cps]').textContent = r.toFixed(2);
      pad.classList.add('over');
      pad.textContent = r.toFixed(2) + ' CPS';
      var record = !best[secs] || r > best[secs];
      if (record) { best[secs] = r; save('g37-cps', best); }
      $('[data-status]').textContent = count + ' clics en ' + secsFor(secs) + '. Niveau : ' + level + (record ? ' Nouveau record !' : '');
      $('[data-g37copy]').hidden = false;
      showBest(); used('finish');
    }
    function hit() {
      if (lock) return;
      if (!start) {
        start = performance.now();
        timer = setInterval(function () {
          var left = secs - (performance.now() - start) / 1000;
          if (left <= 0) finish(); else show(left, count);
        }, 100);
      } else if (performance.now() - start >= secs * 1000) { finish(); return; }
      count++;
      pad.textContent = count;
      $('[data-count]').textContent = count;
    }
    pad.addEventListener('pointerdown', function (e) { if (e.button === 0 || e.button === 2) { e.preventDefault(); hit(); } });
    pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    pad.addEventListener('keydown', function (e) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) hit(); } });
    pad.addEventListener('keyup', function (e) { if (e.code === 'Space') e.preventDefault(); });
    times.forEach(function (b) { b.addEventListener('click', function () { secs = +b.getAttribute('data-sec'); press(times, b); reset(); }); });
    $('[data-again]').addEventListener('click', function () { reset(); pad.focus(); });
    $('[data-g37copy]').addEventListener('click', function () {
      var t = 'J’ai fait ' + (count / secs).toFixed(2) + ' clics par seconde (' + secsText(secs) + '). Essayez de me battre : https://hakelim.com/kelim/machshev/cps/fr/';
      var btn = this;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { btn.textContent = 'Copié ✓'; });
    });
    reset();
  }

  /* ---------- פאזל מתמונה ---------- */
  function puzzle() {
    var stage = $('.g37-stage'), sizes = $$('[data-n]'), scenes = $$('[data-scene]');
    var n = 3, scene = 'house', photo = null, moves = 0, start = 0, clock = 0, pieces = [], seed = 1;

    function drawScene(name) {
      var cv = document.createElement('canvas'); cv.width = 900; cv.height = 900;
      var c = cv.getContext('2d');
      function rect(col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
      function circle(col, x, y, r) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      function poly(col, pts) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
      var g = c.createLinearGradient(0, 0, 0, 900);
      if (name === 'house') {
        g.addColorStop(0, '#2b8ae2'); g.addColorStop(1, '#cdeeff'); rect(g, 0, 0, 900, 900);
        circle('#ffd400', 730, 150, 90);
        [[150, 170], [430, 110]].forEach(function (p) { circle('#fff', p[0], p[1], 55); circle('#fff', p[0] + 60, p[1] - 15, 70); circle('#fff', p[0] + 130, p[1], 50); });
        circle('#3aa655', 150, 900, 420); circle('#2f8f49', 780, 960, 470); rect('#57b84a', 0, 690, 900, 210);
        rect('#fff3da', 280, 430, 330, 300); poly('#c0392b', [250, 440, 445, 270, 640, 440]); rect('#7a4a21', 405, 580, 85, 150);
        rect('#1d6fd1', 310, 490, 75, 70); rect('#1d6fd1', 505, 490, 75, 70); rect('#8e5a2b', 718, 520, 40, 200); circle('#1f7a38', 738, 480, 100);
        ['#e91e63', '#ff7a00', '#8e24aa', '#fff', '#ffd400'].forEach(function (col, i) { circle(col, 80 + i * 45, 790 + (i % 2) * 35, 20); circle(col, 640 + i * 52, 830 - (i % 2) * 40, 20); });
      } else if (name === 'sea') {
        g.addColorStop(0, '#ff8a3d'); g.addColorStop(.55, '#ffd27a'); rect(g, 0, 0, 900, 900);
        circle('#fff176', 450, 430, 130); rect('#1565c0', 0, 500, 900, 400); rect('#0d47a1', 0, 700, 900, 200);
        for (var y = 540; y < 900; y += 70) for (var x = (y % 140) / 2; x < 900; x += 130) { c.strokeStyle = '#90caf9'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 34, Math.PI * .15, Math.PI * .85); c.stroke(); }
        poly('#6d4c41', [220, 610, 660, 610, 580, 720, 300, 720]); rect('#4e342e', 432, 260, 14, 350);
        poly('#fff', [455, 270, 455, 570, 660, 570]); poly('#e53935', [420, 330, 420, 570, 240, 570]); poly('#2e7d32', [446, 260, 520, 282, 446, 304]);
        [[150, 150], [240, 200], [700, 120], [780, 230]].forEach(function (p) { c.strokeStyle = '#4e342e'; c.lineWidth = 8; c.beginPath(); c.arc(p[0] - 24, p[1], 26, Math.PI * 1.15, Math.PI * 1.85); c.arc(p[0] + 24, p[1], 26, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); });
      } else {
        g.addColorStop(0, '#5b2a86'); g.addColorStop(1, '#ff9ec4'); rect(g, 0, 0, 900, 900);
        var cols = ['#e53935', '#1e88e5', '#ffd400', '#43a047', '#ff7a00', '#00bcd4', '#ffffff', '#8e24aa', '#e91e63'];
        for (var i = 0; i < 9; i++) {
          var bx = 150 + (i % 3) * 300 + (i % 2 ? 40 : -20), by = 160 + Math.floor(i / 3) * 270 + (i % 3) * 30;
          c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, by + 110); c.quadraticCurveTo(bx + 45, by + 180, bx, by + 250); c.stroke();
          c.fillStyle = cols[i]; c.beginPath(); c.ellipse(bx, by, 92, 115, 0, 0, 7); c.fill();
          circle('rgba(255,255,255,.55)', bx - 35, by - 50, 20);
        }
      }
      return cv;
    }

    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    // צלע אחת של חלק: ישרה בשוליים, אחרת בליטה (dir 1) או שקע (dir -1) ביחס לכיוון ההתקדמות
    function edge(c, x0, y0, x1, y1, dir) {
      if (!dir) { c.lineTo(x1, y1); return; }
      var dx = x1 - x0, dy = y1 - y0, nx = dy * dir, ny = -dx * dir;
      function pt(a, b) { return [x0 + dx * a + nx * b, y0 + dy * a + ny * b]; }
      function curve(a, b, d) { var p = pt(a[0], a[1]), q = pt(b[0], b[1]), r = pt(d[0], d[1]); c.bezierCurveTo(p[0], p[1], q[0], q[1], r[0], r[1]); }
      curve([.35, 0], [.42, .02], [.40, .08]);
      curve([.30, .26], [.70, .26], [.60, .08]);
      curve([.58, .02], [.65, 0], [1, 0]);
    }

    function place(p, x, y) {
      var W = stage.clientWidth, H = stage.clientHeight;
      p.x = Math.max(-p.pad, Math.min(x, W - p.el.offsetWidth + p.pad));
      p.y = Math.max(-p.pad, Math.min(y, H - p.el.offsetHeight + p.pad));
      p.el.style.left = p.x + 'px'; p.el.style.top = p.y + 'px';
    }

    function status() {
      var ok = pieces.filter(function (p) { return p.done; }).length;
      var sec = start ? Math.round((Date.now() - start) / 1000) : 0;
      var time = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2);
      if (pieces.length && ok === pieces.length) {
        clearInterval(clock);
        $('[data-status]').textContent = '🎉 Bravo ! Puzzle terminé en ' + time + ' et en ' + moves + ' coups';
        used('finish');
      } else $('[data-status]').textContent = ok + ' sur ' + pieces.length + ' pièces en place · ' + time;
    }

    function snap(p) {
      if (Math.abs(p.x - p.tx) < p.cell * .28 && Math.abs(p.y - p.ty) < p.cell * .28) {
        p.done = true; place(p, p.tx, p.ty);
        p.el.classList.add('done'); p.el.style.zIndex = 1; p.el.tabIndex = -1;
      }
      status();
    }

    function begin() { if (!start) { start = Date.now(); clock = setInterval(status, 1000); used('play'); } }

    function build() {
      clearInterval(clock); start = 0; moves = 0; pieces = []; stage.textContent = '';
      var img = photo || drawScene(scene);
      var side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
      var W = stage.clientWidth, B = Math.floor(W * .84), bx = Math.floor((W - B) / 2), by = bx, cell = B / n, pad = cell * .24;
      var H = Math.round(by + B + B * .62 + 12);
      stage.style.height = H + 'px';
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      function canvas(w) { var cv = document.createElement('canvas'); cv.width = cv.height = Math.round(w * dpr); var c = cv.getContext('2d'); c.scale(dpr, dpr); return cv; }
      var board = document.createElement('div'); board.className = 'g37-board';
      board.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + B + 'px;height:' + B + 'px';
      var ghost = canvas(B); ghost.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, B, B);
      ghost.hidden = !$('[data-hint]').checked; board.appendChild(ghost); stage.appendChild(board);
      var hor = [], ver = [], r, col, order = [];
      for (r = 0; r < n; r++) { hor.push([]); ver.push([]); for (col = 0; col < n; col++) { hor[r].push(rnd() < .5 ? 1 : -1); ver[r].push(rnd() < .5 ? 1 : -1); } }
      for (r = 0; r < n * n; r++) order.push(r);
      for (r = order.length - 1; r > 0; r--) { col = Math.floor(rnd() * (r + 1)); var t = order[r]; order[r] = order[col]; order[col] = t; }
      var per = Math.ceil(Math.sqrt(n * n * (B / (B * .62))));
      var rows = Math.ceil(n * n / per);
      order.forEach(function (idx, slot) {
        var pr = Math.floor(idx / n), pc = idx % n, size = cell + pad * 2;
        var el = canvas(size); el.className = 'g37-piece'; el.style.width = el.style.height = size + 'px';
        el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'Pièce ' + (slot + 1) + '. Déplacez-la en la faisant glisser ou avec les flèches');
        var c = el.getContext('2d');
        var a = pad, z = pad + cell;
        c.beginPath(); c.moveTo(a, a);
        edge(c, a, a, z, a, pr ? -hor[pr - 1][pc] : 0);
        edge(c, z, a, z, z, pc < n - 1 ? ver[pr][pc] : 0);
        edge(c, z, z, a, z, pr < n - 1 ? hor[pr][pc] : 0);
        edge(c, a, z, a, a, pc ? -ver[pr][pc - 1] : 0);
        c.closePath();
        c.save(); c.clip(); c.drawImage(img, sx, sy, side, side, pad - pc * cell, pad - pr * cell, B, B); c.restore();
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke();
        var p = { el: el, pad: pad, cell: cell, tx: bx + pc * cell - pad, ty: by + pr * cell - pad, done: false };
        stage.appendChild(el); pieces.push(p);
        var stepX = (W - cell) / Math.max(per - 1, 1), stepY = (H - by - B - cell - 10) / Math.max(rows - 1, 1);
        place(p, (slot % per) * stepX - pad + (rnd() - .5) * 8, by + B + 8 + Math.floor(slot / per) * stepY - pad);
        var drag = null;
        el.addEventListener('pointerdown', function (e) {
          if (p.done) return;
          e.preventDefault(); el.setPointerCapture(e.pointerId); el.style.zIndex = ++build.z; begin();
          drag = { x: e.clientX - p.x, y: e.clientY - p.y };
        });
        el.addEventListener('pointermove', function (e) { if (drag) place(p, e.clientX - drag.x, e.clientY - drag.y); });
        function drop() { if (!drag) return; drag = null; moves++; snap(p); }
        el.addEventListener('pointerup', drop);
        el.addEventListener('pointercancel', drop);
        el.addEventListener('keydown', function (e) {
          var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          if (!d || p.done) return;
          e.preventDefault(); begin(); el.style.zIndex = ++build.z;
          place(p, p.x + d[0] * cell / 6, p.y + d[1] * cell / 6); moves++; snap(p);
        });
      });
      build.z = 10; build.w = W;
      status();
    }
    build.z = 10;

    function fresh() { seed = 1 + Math.floor(Math.random() * 1e9); build(); }
    sizes.forEach(function (b) { b.addEventListener('click', function () { n = +b.getAttribute('data-n'); press(sizes, b); fresh(); }); });
    scenes.forEach(function (b) { b.addEventListener('click', function () { scene = b.getAttribute('data-scene'); photo = null; press(scenes, b); fresh(); }); });
    $('[data-upload]').addEventListener('click', function () { $('.g37-file').click(); });
    $('.g37-file').addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return;
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height));
        var cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url); photo = cv; press(scenes, null); used('photo'); fresh();
      };
      img.onerror = function () { URL.revokeObjectURL(url); $('[data-status]').textContent = 'Impossible d’ouvrir le fichier. Choisissez une image au format JPG ou PNG.'; };
      img.src = url; this.value = '';
    });
    $('[data-hint]').addEventListener('change', function () { var g = stage.querySelector('.g37-board canvas'); if (g) g.hidden = !this.checked; });
    $('[data-again]').addEventListener('click', fresh);
    var wait = 0;
    window.addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { if (Math.abs(stage.clientWidth - build.w) > 8) build(); }, 250); });
    fresh();
  }

  /* ---------- ארבע בשורה ---------- */
  function four() {
    var COLS = 7, ROWS = 6, grid = $('.g37-four'), modes = $$('[data-mode]'), levels = $$('[data-level]');
    var mode = 'cpu', depth = 3, b, turn, over, history, busy = 0, score = load('g37-four', [0, 0]);
    var LINES = [];
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
      var er = r + 3 * d[0], ec = c + 3 * d[1];
      if (er < ROWS && ec >= 0 && ec < COLS) LINES.push([0, 1, 2, 3].map(function (i) { return (r + i * d[0]) * COLS + c + i * d[1]; }));
    });
    var cols = [], cells = [];
    for (c = 0; c < COLS; c++) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'g37-col';
      (function (col) { btn.addEventListener('click', function () { human(col); }); })(c);
      for (r = 0; r < ROWS; r++) { var s = document.createElement('span'); s.className = 'g37-cell'; btn.appendChild(s); cells[r * COLS + c] = s; }
      grid.appendChild(btn); cols.push(btn);
    }
    function rowFor(col) { for (var r = ROWS - 1; r >= 0; r--) if (!b[r * COLS + col]) return r; return -1; }
    function winner() {
      for (var i = 0; i < LINES.length; i++) { var l = LINES[i], v = b[l[0]]; if (v && v === b[l[1]] && v === b[l[2]] && v === b[l[3]]) return l; }
      return null;
    }
    function draw(line) {
      for (var i = 0; i < ROWS * COLS; i++) cells[i].className = 'g37-cell' + (b[i] ? ' p' + b[i] : '') + (line && line.indexOf(i) >= 0 ? ' win' : '');
      cols.forEach(function (el, c) {
        var count = 0; for (var r = 0; r < ROWS; r++) if (b[r * COLS + c]) count++;
        el.setAttribute('aria-label', 'Colonne ' + (c + 1) + ', ' + count + ' cases remplies sur 6');
      });
      $('[data-score1]').textContent = score[0]; $('[data-score2]').textContent = score[1];
    }
    function name(p) { return p === 1 ? 'Rouge' : mode === 'cpu' ? 'L’ordinateur (jaune)' : 'Jaune'; }
    function drop(col) {
      var r = rowFor(col); if (r < 0 || over) return false;
      b[r * COLS + col] = turn; history.push(r * COLS + col);
      var line = winner();
      if (line) { over = true; score[turn - 1]++; save('g37-four', score); $('[data-status]').textContent = '🎉 ' + name(turn) + ' a gagné !'; used('finish'); }
      else if (history.length === ROWS * COLS) { over = true; $('[data-status]').textContent = 'Match nul ! La grille est pleine.'; used('finish'); }
      else { turn = 3 - turn; $('[data-status]').textContent = 'À jouer : ' + name(turn); }
      draw(line); used('play');
      return true;
    }
    function evaluate(me) {
      var s = 0;
      for (var i = 0; i < LINES.length; i++) {
        var l = LINES[i], a = 0, o = 0;
        for (var k = 0; k < 4; k++) { var v = b[l[k]]; if (v === me) a++; else if (v) o++; }
        if (!o) s += [0, 1, 6, 40, 1000][a]; else if (!a) s -= [0, 1, 6, 50, 1000][o];
      }
      for (var r = 0; r < ROWS; r++) { var m = b[r * COLS + 3]; if (m) s += m === me ? 3 : -3; }
      return s;
    }
    var ORDER = [3, 2, 4, 1, 5, 0, 6];
    function search(d, alpha, beta, me) {
      var any = false;
      for (var i = 0; i < COLS; i++) {
        var col = ORDER[i], r = rowFor(col); if (r < 0) continue;
        any = true; b[r * COLS + col] = me;
        var v = winner() ? 100000 + d : d <= 1 ? evaluate(me) : -search(d - 1, -beta, -alpha, 3 - me);
        b[r * COLS + col] = 0;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return any ? alpha : 0;
    }
    function cpuMove() {
      var best = -1e9, pick = [];
      ORDER.forEach(function (col) {
        var r = rowFor(col); if (r < 0) return;
        b[r * COLS + col] = 2;
        var v = winner() ? 1e6 : depth <= 1 ? evaluate(2) : -search(depth - 1, -1e9, 1e9, 1);
        b[r * COLS + col] = 0;
        if (v > best) { best = v; pick = [col]; } else if (v === best) pick.push(col);
      });
      // ברמה הקלה המחשב טועה מדי פעם, כדי שגם ילדים ינצחו
      if (depth <= 1 && best < 1e6 && Math.random() < .45) pick = ORDER.filter(function (c) { return rowFor(c) >= 0; });
      return pick[Math.floor(Math.random() * pick.length)];
    }
    function human(col) {
      if (busy) return;
      if (!drop(col)) return;
      if (mode === 'cpu' && !over && turn === 2) {
        $('[data-status]').textContent = 'L’ordinateur réfléchit...';
        busy = setTimeout(function () { busy = 0; drop(cpuMove()); }, 350);
      }
    }
    function reset() { clearTimeout(busy); busy = 0; b = []; for (var i = 0; i < ROWS * COLS; i++) b.push(0); turn = 1; over = false; history = []; $('[data-status]').textContent = 'Au tour de Rouge. Cliquez sur une colonne.'; draw(); }
    modes.forEach(function (x) { x.addEventListener('click', function () { mode = x.getAttribute('data-mode'); press(modes, x); $('[data-levels]').hidden = mode !== 'cpu'; reset(); }); });
    levels.forEach(function (x) { x.addEventListener('click', function () { depth = +x.getAttribute('data-level'); press(levels, x); reset(); }); });
    $('[data-again]').addEventListener('click', reset);
    $('[data-undo]').addEventListener('click', function () {
      if (busy || !history.length) return;
      var steps = mode === 'cpu' && history.length % 2 === 0 ? 2 : 1;
      if (over && winner()) { score[turn - 1]--; save('g37-four', score); }
      while (steps-- && history.length) b[history.pop()] = 0;
      over = false; turn = history.length % 2 ? 2 : 1; $('[data-status]').textContent = 'À jouer : ' + name(turn); draw();
    });
    reset();
  }

  /* ---------- מייל לקילומטר ---------- */
  function mile() {
    var K = 1.609344;
    var a = $('[data-mi]'), k = $('[data-km]');
    function num(s) { var x = parseFloat(String(s).replace(/,/g, '').trim()); return isFinite(x) ? x : null; }
    function fmt(x) { return (Math.round(x * 1000) / 1000).toLocaleString('en-US'); }
    function update(from, user) {
      var x = num(from.value), to = from === a ? k : a;
      if (x === null) { to.value = ''; $('[data-out]').textContent = 'Saisissez un nombre dans l’un des champs'; return; }
      var y = from === a ? x * K : x / K, mi = from === a ? x : y, km = from === a ? y : x;
      to.value = fmt(y);
      $('[data-out]').textContent = fmt(mi) + ' mile(s) = ' + fmt(km) + ' kilomètres';
      $('[data-extra]').textContent = 'soit ' + fmt(km * 1000) + ' mètres · ' + fmt(mi * 5280) + ' pieds · ' + fmt(km / 1.852) + ' mille marin';
      if (user) used('convert');
    }
    a.addEventListener('input', function () { update(a, true); });
    k.addEventListener('input', function () { update(k, true); });
    $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { a.value = b.getAttribute('data-q'); update(a, true); }); });
    $('[data-g37copy]').addEventListener('click', function () {
      var btn = this;
      if (navigator.clipboard) navigator.clipboard.writeText($('[data-out]').textContent).then(function () { btn.textContent = 'Copié ✓'; });
    });
    update(a);
  }

  ({ cps: cps, puzzle: puzzle, four: four, mile: mile })[kind]();
})();
