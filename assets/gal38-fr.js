// גל 38: סוליטר עכביש, פריסל, קאקורו ושמות לכלבים. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g38]');
  if (!box) return;
  var kind = box.getAttribute('data-g38');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }
  function mmss(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function say(t) { $('[data-status]').textContent = t; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var SU = ['♣', '♦', '♥', '♠'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var SUN = ['Trèfle', 'Carreau', 'Cœur', 'Pique'];

  /* ---------- שולחן קלפים: ציור, גרירה ונגיעה ---------- */
  function face(c, extra, attrs) {
    if (!c.up) return '<span class="g38-c back" ' + (extra || '') + '></span>';
    var red = c.s === 1 || c.s === 2;
    return '<button type="button" class="g38-c' + (red ? ' red' : '') + '" ' + (attrs || '') + ' ' + (extra || '') + ' aria-label="' + RK[c.r] + ' ' + SUN[c.s] + '"><b>' + RK[c.r] + SU[c.s] + '</b><i>' + SU[c.s] + '</i></button>';
  }
  function colHTML(cards, i, movable) {
    var y = 0, out = '';
    var tight = cards.length > 12 ? Math.max(0.55, 12 / cards.length) : 1;
    cards.forEach(function (c, k) {
      out += face(c, 'style="top:calc(var(--ch) * ' + y.toFixed(3) + ')"', 'data-src="t" data-i="' + i + '" data-k="' + k + '"' + (movable(k) ? ' data-grab' : ''));
      y += (c.up ? 0.42 : 0.17) * tight;
    });
    var h = cards.length ? y - (cards[cards.length - 1].up ? 0.42 : 0.17) * tight + 1 : 1;
    if (!cards.length) out = '<span class="g38-slot"></span>';
    return '<div class="g38-col" data-drop="t" data-i="' + i + '" style="height:calc(var(--ch) * ' + h.toFixed(3) + ')">' + out + '</div>';
  }
  function sizeCards(table, n) {
    var w = (table.clientWidth - 3 * (n - 1) - 8) / n;
    table.style.setProperty('--cw', w + 'px');
    table.style.setProperty('--ch', (w * 1.45) + 'px');
  }
  // onTap(el) · onDrop(el, target) · group(el) מחזיר את הקלפים שזזים יחד
  function drag(table, onTap, onDrop) {
    var d = null;
    table.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('[data-grab]');
      if (!el || e.button > 0 || d) return;
      d = { el: el, x: e.clientX, y: e.clientY, ghost: null };
    });
    window.addEventListener('pointermove', function (e) {
      if (!d) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.ghost) {
        if (Math.abs(dx) + Math.abs(dy) < 8) return;
        var group = [d.el], n = d.el;
        if (d.el.getAttribute('data-src') === 't') while ((n = n.nextElementSibling)) group.push(n);
        var g = document.createElement('div');
        g.className = 'g38-ghost';
        var r0 = d.el.getBoundingClientRect();
        g.style.setProperty('--cw', r0.width + 'px');
        g.style.setProperty('--ch', r0.height + 'px');
        group.forEach(function (x) {
          var r = x.getBoundingClientRect(), c = x.cloneNode(true);
          c.style.top = (r.top - r0.top) + 'px'; c.style.left = '0';
          g.appendChild(c); x.style.opacity = '.25';
        });
        g.style.left = r0.left + 'px'; g.style.top = r0.top + 'px';
        document.body.appendChild(g);
        d.ghost = g; d.group = group;
      }
      d.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
    function end(e, cancel) {
      if (!d) return;
      var cur = d; d = null;
      if (!cur.ghost) return; // נגיעה רגילה תטופל ב-click
      var g = cur.ghost.getBoundingClientRect();
      cur.ghost.remove();
      cur.group.forEach(function (x) { x.style.opacity = ''; });
      table.setAttribute('data-dragged', '1');
      setTimeout(function () { table.removeAttribute('data-dragged'); }, 60);
      if (cancel) return;
      var hit = document.elementFromPoint(e.clientX, e.clientY);
      var t = hit && hit.closest('[data-drop]');
      if (!t) { hit = document.elementFromPoint(g.left + g.width / 2, g.top + 8); t = hit && hit.closest('[data-drop]'); }
      if (t && table.contains(t)) onDrop(cur.el, t);
    }
    window.addEventListener('pointerup', function (e) { end(e, false); });
    window.addEventListener('pointercancel', function (e) { end(e, true); });
    table.addEventListener('click', function (e) {
      if (table.getAttribute('data-dragged')) return;
      var el = e.target.closest('[data-grab],[data-act]');
      if (el) onTap(el);
    });
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ---------- סוליטר עכביש ---------- */
  function spider() {
    var table = $('.g38-table'), st, hist = [], tick = 0, stats = load('g38-spider-stats', {});
    function deck(suits) {
      var use = suits === 1 ? [3] : suits === 2 ? [3, 2] : [0, 1, 2, 3], d = [];
      for (var i = 0; i < 104 / 13; i++) for (var r = 1; r <= 13; r++) d.push({ s: use[i % use.length], r: r, up: false });
      for (var k = d.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = d[k]; d[k] = d[j]; d[j] = t; }
      return d;
    }
    function deal(suits) {
      var d = deck(suits), cols = [[], [], [], [], [], [], [], [], [], []];
      for (var i = 0; i < 54; i++) cols[i % 10].push(d.pop());
      cols.forEach(function (c) { c[c.length - 1].up = true; });
      st = { suits: suits, cols: cols, stock: d, out: [], score: 500, moves: 0, sec: 0 };
      hist = []; say('Faites glisser une carte, ou touchez-la et elle se déplace toute seule.'); render();
    }
    function movable(col, k) {
      for (var i = k; i < col.length; i++) {
        if (!col[i].up) return false;
        if (i > k && (col[i].s !== col[i - 1].s || col[i].r !== col[i - 1].r - 1)) return false;
      }
      return true;
    }
    function can(card, col) { return !col.length || col[col.length - 1].r === card.r + 1; }
    function snap() { hist.push(JSON.stringify(st)); if (hist.length > 300) hist.shift(); }
    function settle() {
      st.cols.forEach(function (col) {
        if (col.length >= 13) {
          var k = col.length - 13;
          if (col[k].r === 13 && movable(col, k)) { st.out.push(col[k].s); col.length = k; st.score += 100; say('🎉 Une suite complète a quitté la table !'); }
        }
        if (col.length) col[col.length - 1].up = true;
      });
      render();
      if (st.out.length === 8) {
        var key = st.suits, best = stats[key] || { wins: 0, best: 0 };
        best.wins++; if (st.score > best.best) best.best = st.score;
        stats[key] = best; save('g38-spider-stats', stats);
        say('🏆 Gagné ! Score : ' + st.score + ', ' + st.moves + ' coups, ' + mmss(st.sec) + ' minutes.');
        used('win'); showStats(); save('g38-spider', null);
      }
    }
    function move(from, k, to) {
      var a = st.cols[from], b = st.cols[to];
      if (from === to || !movable(a, k) || !can(a[k], b)) return false;
      snap();
      Array.prototype.push.apply(b, a.splice(k));
      st.moves++; st.score = Math.max(0, st.score - 1); used('play');
      settle(); return true;
    }
    // ניקוד ליעד: אותה סדרה עדיף, אחר כך סדרה אחרת, ואחרון עמודה ריקה
    function rank(from, k, to) {
      var a = st.cols[from], b = st.cols[to], c = a[k];
      if (from === to || !can(c, b)) return 0;
      var parent = k ? a[k - 1] : null, joined = parent && parent.up && parent.r === c.r + 1;
      if (!b.length) return k === 0 ? 0 : 1;
      var t = b[b.length - 1];
      if (t.s === c.s) return joined && parent.s === c.s ? 0 : 3;
      return joined ? 0 : 2;
    }
    function bestFor(from, k, any) {
      var best = -1, score = 0;
      for (var to = 0; to < 10; to++) {
        var r = rank(from, k, to);
        if (!r && any && to !== from && can(st.cols[from][k], st.cols[to]) && !(k === 0 && !st.cols[to].length)) r = 0.5;
        if (r > score) { score = r; best = to; }
      }
      return { to: best, score: score };
    }
    function hint() {
      var best = null;
      st.cols.forEach(function (col, i) {
        for (var k = 0; k < col.length; k++) {
          if (!movable(col, k)) continue;
          var m = bestFor(i, k), v = m.score * 10 + (k && !col[k - 1].up ? 5 : 0) + (col.length - k) / 20;
          if (m.score && (!best || v > best.v)) best = { from: i, k: k, to: m.to, v: v };
          break;
        }
      });
      if (!best) { say(st.stock.length ? 'Aucun bon coup sur la table. Distribuez une nouvelle rangée depuis la pioche.' : 'Plus aucun coup utile. Vous pouvez annuler des coups ou recommencer.'); return; }
      var el = table.querySelector('[data-i="' + best.from + '"][data-k="' + best.k + '"]');
      var t = table.querySelector('.g38-col[data-i="' + best.to + '"]');
      if (el) el.classList.add('hint'); if (t) t.classList.add('hint');
      say('💡 Déplacez la carte marquée vers la colonne marquée.');
    }
    function render() {
      sizeCards(table, 10);
      table.innerHTML = '<div class="g38-row">' + st.cols.map(function (col, i) { return colHTML(col, i, function (k) { return movable(col, k); }); }).join('') + '</div>';
      $('[data-score]').textContent = st.score;
      $('[data-moves]').textContent = st.moves;
      $('[data-done]').textContent = st.out.length + '/8';
      $('[data-time]').textContent = mmss(st.sec);
      var left = st.stock.length / 10;
      $('[data-deal]').textContent = left ? '🂠 Distribuer (' + left + ')' : 'Pioche vide';
      $('[data-deal]').disabled = !left;
      $('[data-undo]').disabled = !hist.length;
      if (st.out.length < 8) save('g38-spider', st);
    }
    function showStats() {
      var s = stats[st.suits];
      $('[data-best]').textContent = s ? 'À ce niveau : ' + s.wins + ' victoires, meilleur score ' + s.best : '';
    }
    drag(table, function (el) {
      if (el.getAttribute('data-src') !== 't') return;
      var i = +el.getAttribute('data-i'), k = +el.getAttribute('data-k'), m = bestFor(i, k, true);
      if (m.to < 0 || !move(i, k, m.to)) shake(el);
    }, function (el, t) {
      if (t.getAttribute('data-drop') === 't') move(+el.getAttribute('data-i'), +el.getAttribute('data-k'), +t.getAttribute('data-i'));
    });
    $('[data-deal]').addEventListener('click', function () {
      if (!st.stock.length) return;
      if (st.cols.some(function (c) { return !c.length; })) { say('Avant de distribuer, il faut une carte dans chaque colonne. Remplissez la colonne vide.'); return; }
      snap();
      st.cols.forEach(function (c) { var x = st.stock.pop(); x.up = true; c.push(x); });
      st.moves++; used('play'); say('Nouvelle rangée distribuée.'); settle();
    });
    $('[data-undo]').addEventListener('click', function () {
      if (!hist.length) return;
      var sec = st.sec, moves = st.moves, score = st.score;
      st = JSON.parse(hist.pop()); st.sec = sec; st.moves = moves + 1; st.score = Math.max(0, score - 1);
      say('Coup annulé.'); render();
    });
    $('[data-hint]').addEventListener('click', hint);
    var levels = $$('[data-suits]');
    levels.forEach(function (b) {
      b.addEventListener('click', function () { press(levels, b); deal(+b.getAttribute('data-suits')); showStats(); });
    });
    $('[data-new]').addEventListener('click', function () { deal(st.suits); });
    tick = setInterval(function () {
      if (!document.hidden && st.moves && st.out.length < 8) { st.sec++; $('[data-time]').textContent = mmss(st.sec); }
    }, 1000);
    window.addEventListener('resize', function () { sizeCards(table, 10); });
    var old = load('g38-spider', null);
    if (old && old.cols && old.moves) {
      st = old; levels.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-suits') === st.suits ? 'true' : 'false'); });
      say('La partie précédente a été enregistrée. Reprenez où vous vous êtes arrêté.'); render();
    } else deal(1);
    showStats();
  }

  /* ---------- פריסל ---------- */
  // חלוקה לפי המספור המקובל של Microsoft FreeCell (משחקים 1 עד 32,000)
  function msDeal(n) {
    var seed = n, d = [], cols = [[], [], [], [], [], [], [], []];
    for (var i = 0; i < 52; i++) d.push(i);
    for (i = 0; i < 52; i++) {
      seed = (Math.imul(seed, 214013) + 2531011) & 0x7fffffff;
      var left = 52 - i, j = (seed >> 16) % left, c = d[j];
      d[j] = d[left - 1];
      cols[i % 8].push({ r: (c >> 2) + 1, s: c & 3, up: true });
    }
    return cols;
  }
  function freecell() {
    var table = $('.g38-table'), st, hist = [], stats = load('g38-freecell', { wins: [] });
    var num = $('[data-num]');
    function red(c) { return c.s === 1 || c.s === 2; }
    function deal(n) {
      n = Math.min(32000, Math.max(1, Math.round(n) || 1));
      st = { n: n, cols: msDeal(n), cells: [null, null, null, null], found: [0, 0, 0, 0], moves: 0, sec: 0 };
      hist = []; num.value = n;
      say(n === 11982 ? 'La partie 11982 est réputée insoluble. Bonne chance !' : 'Partie numéro ' + n + '. Faites glisser une carte, ou touchez-la et elle se déplace toute seule.');
      render();
    }
    function ordered(col, k) {
      for (var i = k + 1; i < col.length; i++) if (red(col[i]) === red(col[i - 1]) || col[i].r !== col[i - 1].r - 1) return false;
      return true;
    }
    function room(toEmpty) {
      var cells = st.cells.filter(function (c) { return !c; }).length;
      var cols = st.cols.filter(function (c) { return !c.length; }).length;
      if (toEmpty) cols--;
      return (cells + 1) * Math.pow(2, Math.max(0, cols));
    }
    function canCol(card, col) { if (!col.length) return true; var t = col[col.length - 1]; return red(t) !== red(card) && t.r === card.r + 1; }
    function canHome(card) { return st.found[card.s] === card.r - 1; }
    function snap() { hist.push(JSON.stringify(st)); if (hist.length > 400) hist.shift(); }
    function pick(el) {
      var src = el.getAttribute('data-src'), i = +el.getAttribute('data-i'), k = +el.getAttribute('data-k');
      if (src === 'c') return { src: 'c', i: i, cards: [st.cells[i]] };
      return { src: 't', i: i, k: k, cards: st.cols[i].slice(k) };
    }
    function take(m) { if (m.src === 'c') st.cells[m.i] = null; else st.cols[m.i].splice(m.k); }
    function to(m, kindTo, j, quiet) {
      var c = m.cards[0];
      if (!c) return false;
      if (kindTo === 'f') {
        if (m.cards.length !== 1 || !canHome(c)) return false;
        snap(); take(m); st.found[c.s] = c.r;
      } else if (kindTo === 'c') {
        if (m.cards.length !== 1 || st.cells[j]) return false;
        snap(); take(m); st.cells[j] = c;
      } else {
        var col = st.cols[j];
        if ((m.src === 't' && m.i === j) || !canCol(c, col)) return false;
        if (m.cards.length > room(!col.length)) { if (!quiet) say('Pour déplacer ' + m.cards.length + ' cartes ensemble, il faut plus de cellules ou de colonnes libres.'); return false; }
        snap(); take(m); Array.prototype.push.apply(col, m.cards);
      }
      st.moves++; used('play'); render(); auto(); return true;
    }
    function safe(c) {
      if (!canHome(c)) return false;
      if (c.r <= 2) return true;
      var other = red(c) ? [0, 3] : [1, 2];
      return st.found[other[0]] >= c.r - 1 && st.found[other[1]] >= c.r - 1;
    }
    function auto() {
      var i, c;
      for (i = 0; i < 4; i++) { c = st.cells[i]; if (c && safe(c)) { st.cells[i] = null; st.found[c.s] = c.r; return again(); } }
      for (i = 0; i < 8; i++) { var col = st.cols[i]; c = col[col.length - 1]; if (c && safe(c)) { col.pop(); st.found[c.s] = c.r; return again(); } }
      check();
    }
    function again() { setTimeout(function () { render(); auto(); }, 90); }
    function check() {
      if (st.found.reduce(function (a, b) { return a + b; }, 0) !== 52 || st.won) return;
      st.won = true;
      if (stats.wins.indexOf(st.n) < 0) stats.wins.push(st.n);
      save('g38-freecell', stats);
      say('🏆 Vous avez gagné la partie ' + st.n + '! ' + st.moves + ' coups en ' + mmss(st.sec) + ' minutes.');
      used('win'); showStats();
    }
    function showStats() { $('[data-best]').textContent = stats.wins.length ? 'Parties différentes résolues : ' + stats.wins.length + ' au total' : ''; }
    function render() {
      sizeCards(table, 8);
      var cells = st.cells.map(function (c, i) {
        return '<div class="g38-home" data-drop="c" data-i="' + i + '">' + (c ? face(c, '', 'data-src="c" data-i="' + i + '" data-grab') : '<span class="g38-slot">Case</span>') + '</div>';
      }).join('');
      var found = st.found.map(function (r, s) {
        return '<div class="g38-home" data-drop="f" data-i="' + s + '">' + (r ? face({ r: r, s: s, up: true }) : '<span class="g38-slot">' + SU[s] + '</span>') + '</div>';
      }).join('');
      table.innerHTML = '<div class="g38-row g38-top">' + cells + found + '</div><div class="g38-row">' +
        st.cols.map(function (col, i) { return colHTML(col, i, function (k) { return ordered(col, k); }); }).join('') + '</div>';
      $('[data-moves]').textContent = st.moves;
      $('[data-room]').textContent = room(false);
      $('[data-time]').textContent = mmss(st.sec);
      $('[data-undo]').disabled = !hist.length;
      save('g38-freecell-game', st);
    }
    drag(table, function (el) {
      var m = pick(el), j;
      if (m.cards.length === 1 && to(m, 'f')) return;
      for (j = 0; j < 8; j++) if (st.cols[j].length && to(m, 't', j, true)) return;
      var whole = m.src === 't' && m.k === 0;
      if (!whole) for (j = 0; j < 8; j++) if (!st.cols[j].length && to(m, 't', j, true)) return;
      if (m.src === 't' && m.cards.length === 1) for (j = 0; j < 4; j++) if (to(m, 'c', j)) return;
      shake(el);
    }, function (el, t) {
      to(pick(el), t.getAttribute('data-drop'), +t.getAttribute('data-i'));
    });
    $('[data-undo]').addEventListener('click', function () {
      if (!hist.length) return;
      var sec = st.sec; st = JSON.parse(hist.pop()); st.sec = sec; say('Coup annulé.'); render();
    });
    $('[data-restart]').addEventListener('click', function () { deal(st.n); });
    $('[data-new]').addEventListener('click', function () {
      var n; do { n = 1 + Math.floor(Math.random() * 32000); } while (n === 11982);
      deal(n);
    });
    $('[data-go]').addEventListener('click', function () { deal(+num.value); });
    num.addEventListener('keydown', function (e) { if (e.key === 'Enter') deal(+num.value); });
    setInterval(function () {
      if (!document.hidden && st.moves && !st.won) { st.sec++; $('[data-time]').textContent = mmss(st.sec); }
    }, 1000);
    window.addEventListener('resize', function () { sizeCards(table, 8); });
    var q = +(new URLSearchParams(location.search).get('game')), old = load('g38-freecell-game', null);
    if (q) deal(q);
    else if (old && old.cols && old.moves && !old.won) { st = old; num.value = st.n; say('Reprise de la partie ' + st.n + ' là où vous vous êtes arrêté.'); render(); }
    else deal(1 + Math.floor(Math.random() * 11000));
    showStats();
  }

  /* ---------- קאקורו ---------- */
  function combos(sum, len) {
    var out = [];
    (function rec(start, left, n, mask) {
      if (!n) { if (!left) out.push(mask); return; }
      for (var d = start; d <= 9; d++) if (d <= left) rec(d + 1, left - d, n - 1, mask | (1 << d));
    })(1, sum, len, 0);
    return out;
  }
  function digits(mask) { var a = []; for (var d = 1; d <= 9; d++) if (mask & (1 << d)) a.push(d); return a; }
  var CC = {};
  function comboC(s, n) { var k = s * 16 + n; return CC[k] || (CC[k] = combos(s, n)); }

  function kakuro() {
    var grid = $('.g38-kk'), n = 6, st, sel = -1, pencil = false;
    var levels = $$('[data-size]');

    function fresh() {
      say('Préparation d’une grille à solution unique...');
      setTimeout(function () {
        var p = window.G38Kakuro.make(n);
        st = { n: n, sol: p.sol, clues: p.clues, val: p.sol.map(function () { return 0; }), notes: p.sol.map(function () { return 0; }), sec: 0, won: false };
        sel = -1; say('Touchez une case vide et choisissez un chiffre.'); render();
      }, 30);
    }
    function runs() { return window.G38Kakuro.runs(st.n, st.sol.map(function (v) { return v ? 1 : 0; })); }
    function bad() {
      var out = {};
      runs().forEach(function (r) {
        var seen = {}, sum = 0, full = true, want = r.cells.reduce(function (a, i) { return a + st.sol[i]; }, 0);
        r.cells.forEach(function (i) {
          var v = st.val[i];
          if (!v) { full = false; return; }
          sum += v;
          if (seen[v]) { out[i] = 1; out[seen[v]] = 1; }
          seen[v] = i;
        });
        if (full && sum !== want) r.cells.forEach(function (i) { out[i] = 1; });
      });
      return out;
    }
    function render() {
      var wrong = bad();
      grid.style.gridTemplateColumns = 'repeat(' + st.n + ',1fr)';
      grid.setAttribute('data-n', st.n);
      var html = '';
      for (var i = 0; i < st.n * st.n; i++) {
        if (!st.sol[i]) {
          var c = st.clues[i];
          html += '<span class="g38-kb' + (c ? ' clue' : '') + '">' + (c && c[0] ? '<b class="across">' + c[0] + '</b>' : '') + (c && c[1] ? '<b class="down">' + c[1] + '</b>' : '') + '</span>';
        } else {
          var v = st.val[i], notes = st.notes[i];
          var inner = v ? String(v) : (notes ? '<small>' + digits(notes).join('') + '</small>' : '');
          html += '<button type="button" class="g38-kw' + (i === sel ? ' sel' : '') + (wrong[i] ? ' bad' : '') + '" data-cell="' + i + '" aria-label="Ligne ' + Math.floor(i / st.n) + ' colonne ' + (i % st.n) + (v ? ', ' + v : ', vide') + '">' + inner + '</button>';
        }
      }
      grid.innerHTML = html;
      $('[data-time]').textContent = mmss(st.sec);
      var total = 0, filled = 0, ok = true;
      st.sol.forEach(function (s, i) { if (s) { total++; if (st.val[i]) filled++; if (st.val[i] !== s) ok = false; } });
      $('[data-left]').textContent = total - filled;
      if (ok && !st.won) { st.won = true; say('🏆 Grille résolue en ' + mmss(st.sec) + ' minutes !'); used('win'); }
      save('g38-kakuro', st);
    }
    function put(d) {
      if (sel < 0 || st.won) { say('Touchez d’abord une case blanche.'); return; }
      used('play');
      if (!d) { st.val[sel] = 0; st.notes[sel] = 0; }
      else if (pencil) { st.val[sel] = 0; st.notes[sel] ^= 1 << d; }
      else st.val[sel] = st.val[sel] === d ? 0 : d;
      say(''); render();
    }
    grid.addEventListener('click', function (e) {
      var c = e.target.closest('[data-cell]'); if (!c) return;
      sel = +c.getAttribute('data-cell'); render();
      var again = grid.querySelector('[data-cell="' + sel + '"]'); if (again) again.focus({ preventScroll: true });
    });
    $$('[data-d]').forEach(function (b) { b.addEventListener('click', function () { put(+b.getAttribute('data-d')); }); });
    box.addEventListener('keydown', function (e) {
      if (/INPUT|SELECT/.test(e.target.tagName)) return;
      if (/^[1-9]$/.test(e.key)) put(+e.key);
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { e.preventDefault(); put(0); }
    });
    $('[data-pencil]').addEventListener('click', function () { pencil = !pencil; this.setAttribute('aria-pressed', pencil ? 'true' : 'false'); });
    $('[data-check]').addEventListener('click', function () {
      var w = 0;
      st.sol.forEach(function (s, i) {
        if (s && st.val[i] && st.val[i] !== s) { w++; var el = grid.querySelector('[data-cell="' + i + '"]'); if (el) el.classList.add('bad'); }
      });
      say(w ? 'Il y a ' + w + ' cases fausses, marquées en rouge.' : 'Tout ce que vous avez rempli jusqu’ici est juste.');
    });
    $('[data-reveal]').addEventListener('click', function () {
      if (sel < 0 || !st.sol[sel]) { say('Choisissez une case, puis demandez l’indice.'); return; }
      st.val[sel] = st.sol[sel]; st.notes[sel] = 0; render();
    });
    $('[data-new]').addEventListener('click', fresh);
    $('[data-kkprint]').addEventListener('click', function () { sel = -1; render(); document.body.classList.add('g38-print-kk'); window.print(); used('print'); });
    window.addEventListener('afterprint', function () { document.body.classList.remove('g38-print-kk'); });
    levels.forEach(function (b) { b.addEventListener('click', function () { press(levels, b); n = +b.getAttribute('data-size'); fresh(); }); });

    // עוזר צירופים
    var sumEl = $('[data-csum]'), lenEl = $('[data-clen]');
    function helper() {
      var list = combos(+sumEl.value || 0, +lenEl.value || 0);
      $('[data-combos]').textContent = list.length ? list.map(function (m) { return digits(m).join('+'); }).join('  ·  ') : 'Aucune combinaison possible. Vérifiez la somme et le nombre de cases.';
    }
    sumEl.addEventListener('input', helper); lenEl.addEventListener('change', helper); helper();

    setInterval(function () { if (!document.hidden && st && !st.won && st.val.some(Boolean)) { st.sec++; $('[data-time]').textContent = mmss(st.sec); } }, 1000);
    var old = load('g38-kakuro', null);
    if (old && old.sol && old.val.some(Boolean) && !old.won) {
      st = old; n = st.n; levels.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-size') === n ? 'true' : 'false'); });
      say('Reprise de la grille précédente.'); render();
    } else fresh();
  }

  /* ---------- שמות לכלבים ---------- */
  function dogs() {
    // הרשימות בדף הן מקור השמות היחיד
    var all = [];
    [].slice.call(document.querySelectorAll('[data-names]')).forEach(function (ul) {
      var meta = ul.getAttribute('data-names').split(' '), sex = meta[0], style = meta[1];
      ul.textContent.split('·').forEach(function (t) {
        var name = t.trim();
        if (name) all.push({ n: name, sex: sex, style: style });
      });
    });
    var sexes = $$('[data-sex]'), style = $('[data-style]'), letter = $('[data-letter]'), short = $('[data-short]');
    var favs = load('g38-dogs', []), cur = '', shown = {};
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    letter.innerHTML = '<option value="">Toutes les lettres</option>' + letters.split('').map(function (c) { return '<option>' + c + '</option>'; }).join('');
    function sex() { var on = sexes.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0]; return on ? on.getAttribute('data-sex') : ''; }
    function pool() {
      var s = sex(), seen = {};
      return all.filter(function (x) {
        if (s && x.sex !== s && x.sex !== 'u') return false;
        if (style.value && x.style !== style.value) return false;
        if (letter.value && x.n.charAt(0).normalize('NFD').charAt(0) !== letter.value) return false;
        if (short.checked && x.n.replace(/[^a-zA-ZÀ-ÿ]/g, '').length > 4) return false;
        if (seen[x.n]) return false;
        seen[x.n] = 1; return true;
      });
    }
    function chip(n) { var on = favs.indexOf(n) >= 0; return '<button type="button" class="g38-chip' + (on ? ' on' : '') + '" data-name="' + esc(n) + '">' + (on ? '★ ' : '') + esc(n) + '</button>'; }
    function set(n) { cur = n; $('[data-big]').textContent = n || '—'; $('[data-dfav]').textContent = favs.indexOf(n) >= 0 ? '★ Dans les favoris' : '☆ Ajouter aux favoris'; }
    function draw(keep) {
      var p = pool();
      say(p.length ? p.length + ' noms correspondants' : 'Aucun nom ne correspond à ce filtre. Essayez une autre lettre.');
      var mix = p.slice().sort(function () { return Math.random() - 0.5; });
      if (!keep || !cur) set(mix.length ? mix[0].n : '');
      $('[data-list]').innerHTML = mix.slice(0, 24).map(function (x) { return chip(x.n); }).join('');
      drawFavs();
    }
    function drawFavs() {
      $('[data-favs]').innerHTML = favs.length ? favs.map(chip).join('') : '<span>Rien pour l’instant. Touchez un nom puis l’étoile.</span>';
      $('[data-dshare]').hidden = !favs.length;
    }
    function next() {
      var p = pool().filter(function (x) { return !shown[x.n]; });
      if (!p.length) { shown = {}; p = pool(); }
      if (!p.length) { set(''); return; }
      var x = p[Math.floor(Math.random() * p.length)]; shown[x.n] = 1; set(x.n); used('draw');
    }
    function call() {
      if (!cur) return;
      used('call');
      var s = window.speechSynthesis;
      if (!s) { say('Ce navigateur ne sait pas lire à voix haute. Lisez vous-même : ' + cur + ', viens !'); return; }
      s.cancel();
      var u = new SpeechSynthesisUtterance(cur + '! ' + cur + ', ' + (sex() === 'f' ? 'viens' : 'viens') + ' par ici !');
      u.lang = 'fr-FR'; u.rate = 0.95; s.speak(u);
      say('Voilà ce que ça donne quand on appelle au parc. Si vous n’entendez rien, l’appareil n’a pas de voix en hébreu.');
    }
    function toggleFav() {
      if (!cur) return;
      var i = favs.indexOf(cur);
      if (i >= 0) favs.splice(i, 1); else favs.push(cur);
      save('g38-dogs', favs); set(cur); used('fav');
      $$('[data-name]').forEach(function (b) { var n = b.getAttribute('data-name'), on = favs.indexOf(n) >= 0; b.classList.toggle('on', on); b.textContent = (on ? '★ ' : '') + n; });
      drawFavs();
    }
    sexes.forEach(function (b) { b.addEventListener('click', function () { press(sexes, b); shown = {}; draw(); used('filter'); }); });
    [style, letter, short].forEach(function (el) { el.addEventListener('change', function () { shown = {}; draw(); used('filter'); }); });
    $('[data-next]').addEventListener('click', next);
    $('[data-call]').addEventListener('click', call);
    $('[data-dfav]').addEventListener('click', toggleFav);
    box.addEventListener('click', function (e) { var c = e.target.closest('[data-name]'); if (c) set(c.getAttribute('data-name')); });
    $('[data-dshare]').addEventListener('click', function () {
      var text = 'Les noms de chien que j’ai aimés : ' + favs.join(', ') + '\n' + location.origin + location.pathname;
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { say('Liste copiée.'); });
    });
    draw();
  }

  var run = { spider: spider, freecell: freecell, kakuro: kakuro, dogs: dogs }[kind];
  if (run) run();
})();
