/* גל 51, קבוצה b: סודוקו קילר - מחולל, פותר ומשחק */
(function () {
  'use strict';

  /* T[k*46+s][used] = איחוד הספרות בכל הצירופים של k ספרות שונות שסכומן s ואינן ב-used */
  var T = [], COMBOS = [], BITS = [];
  (function () {
    var i, m, u;
    for (i = 0; i < 10 * 46; i++) { T[i] = new Uint16Array(512); COMBOS[i] = []; }
    for (m = 0; m < 512; m++) {
      var k = 0, s = 0;
      for (i = 0; i < 9; i++) if (m >> i & 1) { k++; s += i + 1; }
      BITS[m] = k;
      COMBOS[k * 46 + s].push(m);
      var free = 511 ^ m;
      for (u = free; ; u = (u - 1) & free) { T[k * 46 + s][u] |= m; if (!u) break; }
    }
  })();

  var UNITS = [], PEERS = [];
  (function () {
    var i, j;
    for (i = 0; i < 9; i++) {
      var r = [], c = [], b = [];
      for (j = 0; j < 9; j++) {
        r.push(i * 9 + j); c.push(j * 9 + i);
        b.push((Math.floor(i / 3) * 3 + Math.floor(j / 3)) * 9 + (i % 3) * 3 + j % 3);
      }
      UNITS.push(r, c, b);
    }
    for (i = 0; i < 81; i++) {
      PEERS[i] = [];
      for (j = 0; j < 81; j++) {
        if (i !== j && UNITS.some(function (un) { return un.indexOf(i) > -1 && un.indexOf(j) > -1; })) PEERS[i].push(j);
      }
    }
  })();

  /* כלל ה-45: בכל שורה, עמודה וריבוע, התאים שאינם בכלוב שלם הם כלוב נוסף */
  function withInnies(cages) {
    var out = cages.slice();
    UNITS.forEach(function (un) {
      var rest = un.slice(), sum = 45;
      cages.forEach(function (cg) {
        if (cg.cells.every(function (x) { return un.indexOf(x) > -1; })) {
          sum -= cg.sum;
          rest = rest.filter(function (x) { return cg.cells.indexOf(x) < 0; });
        }
      });
      if (rest.length && rest.length < 9) out.push({ cells: rest, sum: sum });
    });
    return out;
  }

  /* מחזיר {sols: עד 2 פתרונות, over: חרגנו ממכסת הצעדים} */
  function solve(cages, maxNodes) {
    var all = withInnies(cages), of = [], g = [], sols = [], nodes = 0, over = false, i;
    var used = new Int32Array(27), cu = new Int32Array(all.length), rem = [], left = [];
    for (i = 0; i < 81; i++) { of[i] = []; g[i] = 0; }
    all.forEach(function (cg, n) {
      rem[n] = cg.sum; left[n] = cg.cells.length;
      cg.cells.forEach(function (x) { of[x].push(n); });
    });
    function units(x) { var r = x / 9 | 0, c = x % 9; return [r, 9 + c, 18 + (r / 3 | 0) * 3 + (c / 3 | 0)]; }
    var UN = []; for (i = 0; i < 81; i++) UN[i] = units(i);
    function cand(x) {
      var u = UN[x], m = 511 & ~(used[u[0]] | used[u[1]] | used[u[2]]), a = of[x], j;
      for (j = 0; j < a.length && m; j++) {
        var n = a[j];
        m &= rem[n] >= 0 && rem[n] < 46 ? T[left[n] * 46 + rem[n]][cu[n]] : 0;
      }
      return m;
    }
    function set(x, d, on) {
      var bit = 1 << (d - 1), u = UN[x], a = of[x], j;
      g[x] = on ? d : 0;
      used[u[0]] ^= bit; used[u[1]] ^= bit; used[u[2]] ^= bit;
      for (j = 0; j < a.length; j++) { cu[a[j]] ^= bit; rem[a[j]] += on ? -d : d; left[a[j]] += on ? -1 : 1; }
    }
    function rec(todo) {
      if (over || sols.length > 1) return;
      if (!todo) { sols.push(g.slice()); return; }
      if (++nodes > maxNodes) { over = true; return; }
      var best = -1, bm = 0, bn = 10, x, m, C = [];
      for (x = 0; x < 81; x++) {
        if (g[x]) { C[x] = 0; continue; }
        m = C[x] = cand(x);
        if (BITS[m] < bn) { bn = BITS[m]; best = x; bm = m; if (!bn) return; }
      }
      if (bn > 1) {
        for (var n = 0; n < 27 && bn > 1; n++) {
          var un = UNITS[n], once = 0, twice = 0, j;
          for (j = 0; j < 9; j++) { m = C[un[j]]; twice |= once & m; once |= m; }
          var have = 0;
          for (j = 0; j < 9; j++) if (g[un[j]]) have |= 1 << (g[un[j]] - 1);
          if ((once | have) !== 511) return;
          var one = once & ~twice;
          if (one) {
            one &= -one;
            for (j = 0; j < 9; j++) if (C[un[j]] & one) { best = un[j]; bm = one; bn = 1; break; }
          }
        }
      }
      while (bm) {
        var b = bm & -bm, d = 32 - Math.clz32(b);
        bm ^= b;
        set(best, d, true); rec(todo - 1); set(best, d, false);
      }
    }
    rec(81);
    return { sols: sols, over: over, nodes: nodes };
  }

  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fullGrid(rnd) {
    function order() {
      var out = [];
      shuffle([0, 1, 2], rnd).forEach(function (b) { shuffle([0, 1, 2], rnd).forEach(function (x) { out.push(b * 3 + x); }); });
      return out;
    }
    var R = order(), C = order(), D = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rnd), g = [];
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) g.push(D[(R[r] * 3 + (R[r] / 3 | 0) + C[c]) % 9]);
    return g;
  }
  function near(x) {
    var out = [];
    if (x > 8) out.push(x - 9);
    if (x < 72) out.push(x + 9);
    if (x % 9) out.push(x - 1);
    if (x % 9 < 8) out.push(x + 1);
    return out;
  }

  var LEVELS = {
    easy: { name: 'Fácil', sizes: [2, 2, 2, 3], singles: 8, max: 22 },
    medium: { name: 'Médio', sizes: [2, 2, 3, 3, 4], singles: 2, max: 11 },
    hard: { name: 'Difícil', sizes: [2, 3, 3, 4, 4], singles: 0, max: 6 }
  };

  function partition(sol, L, rnd) {
    var owner = [], cages = [];
    for (var i = 0; i < 81; i++) owner[i] = -1;
    shuffle(Array.apply(null, Array(81)).map(function (_, k) { return k; }), rnd).forEach(function (start, n) {
      if (owner[start] > -1) return;
      var size = n < L.singles ? 1 : L.sizes[rnd() * L.sizes.length | 0];
      var cells = [start], digits = [sol[start]];
      owner[start] = cages.length;
      while (cells.length < size) {
        var opts = [];
        cells.forEach(function (x) {
          near(x).forEach(function (y) { if (owner[y] < 0 && digits.indexOf(sol[y]) < 0) opts.push(y); });
        });
        if (!opts.length) break;
        var pick = opts[rnd() * opts.length | 0];
        owner[pick] = cages.length; cells.push(pick); digits.push(sol[pick]);
      }
      cages.push(cells);
    });
    return cages;
  }

  function components(cells) {
    var out = [], rest = cells.slice();
    while (rest.length) {
      var comp = [rest.shift()];
      for (var i = 0; i < comp.length; i++) {
        near(comp[i]).forEach(function (y) {
          var k = rest.indexOf(y);
          if (k > -1) { rest.splice(k, 1); comp.push(y); }
        });
      }
      out.push(comp);
    }
    return out;
  }
  /* פיצול כלוב כך שהתא x יקבל אילוץ חזק יותר */
  function split(cages, n, x) {
    var cells = cages[n], half = cells.length >= 4 ? 2 : 1, part = [x];
    for (var i = 0; i < part.length && part.length < half; i++) {
      near(part[i]).forEach(function (y) { if (part.length < half && cells.indexOf(y) > -1 && part.indexOf(y) < 0) part.push(y); });
    }
    var rest = cells.filter(function (y) { return part.indexOf(y) < 0; });
    cages.splice.apply(cages, [n, 1, part].concat(components(rest)));
  }
  function toCages(list, sol) {
    return list.map(function (cells) {
      var c = cells.slice().sort(function (a, b) { return a - b; });
      return { cells: c, sum: c.reduce(function (s, x) { return s + sol[x]; }, 0) };
    });
  }

  /* לוח חדש. הפתרון יחיד: הפותר סרק את כל האפשרויות ומצא אחת בלבד */
  function generate(level, seed) {
    var L = LEVELS[level], rnd = makeRng(seed);
    for (;;) {
      var sol = fullGrid(rnd), list = partition(sol, L, rnd);
      for (var step = 0; step < 80; step++) {
        var cages = toCages(list, sol), res = solve(cages, 4000);
        if (!res.over && res.sols.length === 1) {
          if (list.filter(function (c) { return c.length === 1; }).length > L.max) break;
          return { level: level, cages: cages, sol: sol };
        }
        var diff = [];
        if (res.sols.length > 1) {
          var other = res.sols[0].join() === sol.join() ? res.sols[1] : res.sols[0];
          for (var x = 0; x < 81; x++) if (other[x] !== sol[x]) diff.push(x);
        }
        var n, at;
        if (diff.length) {
          diff = shuffle(diff, rnd);
          var size = function (y) { return list.findIndex(function (c) { return c.indexOf(y) > -1; }); };
          diff.sort(function (a, b) { return list[size(b)].length - list[size(a)].length; });
          at = diff[0]; n = size(at);
        } else {
          var big = Math.max.apply(null, list.map(function (c) { return c.length; }));
          var idx = list.map(function (c, k) { return c.length === big ? k : -1; }).filter(function (k) { return k > -1; });
          n = idx[rnd() * idx.length | 0]; at = list[n][rnd() * big | 0];
        }
        if (list[n].length < 2) break;
        split(list, n, at);
      }
    }
  }

  function combos(sum, size) {
    return (COMBOS[size * 46 + sum] || []).map(function (m) {
      var out = [];
      for (var i = 0; i < 9; i++) if (m >> i & 1) out.push(i + 1);
      return out.join('+');
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { generate: generate, solve: solve, combos: combos };
  if (typeof document === 'undefined') return;

  var root = document.querySelector('[data-g51="killer"]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-g51-' + n + ']'); };
  var cells = Array.prototype.slice.call(root.querySelectorAll('[data-g51-cell]'));
  var P, cageOf, val, notes, wrong, hist, sel = -1, pencil = false, done = false, busy = false;

  function load(pz) {
    P = pz; cageOf = []; val = []; notes = []; wrong = {}; hist = []; sel = -1; done = false;
    P.cages.forEach(function (cg) { cg.cells.forEach(function (x) { cageOf[x] = cg; }); });
    for (var i = 0; i < 81; i++) { val[i] = 0; notes[i] = 0; }
    cells.forEach(function (el, x) {
      var cg = cageOf[x], r = x / 9 | 0, c = x % 9, cls = ['g51k-c'];
      if (r === 0 || cg.cells.indexOf(x - 9) < 0) cls.push('ct');
      if (r === 8 || cg.cells.indexOf(x + 9) < 0) cls.push('cb');
      if (c === 0 || cg.cells.indexOf(x - 1) < 0) cls.push('cl');
      if (c === 8 || cg.cells.indexOf(x + 1) < 0) cls.push('cr');
      el.className = cls.join(' ');
      el.querySelector('.g51k-s').textContent = cg.cells[0] === x ? cg.sum : '';
    });
    draw();
  }

  function conflicts() {
    var bad = {};
    for (var x = 0; x < 81; x++) {
      if (!val[x]) continue;
      PEERS[x].concat(cageOf[x].cells).forEach(function (y) { if (y !== x && val[y] === val[x]) bad[x] = bad[y] = 1; });
    }
    P.cages.forEach(function (cg) {
      var s = 0, full = true;
      cg.cells.forEach(function (x) { s += val[x]; if (!val[x]) full = false; });
      if (s > cg.sum || (full && s !== cg.sum)) cg.cells.forEach(function (x) { if (val[x]) bad[x] = 1; });
    });
    return bad;
  }

  function draw() {
    var bad = conflicts(), sc = sel > -1 ? cageOf[sel] : null;
    cells.forEach(function (el, x) {
      el.classList.toggle('sel', x === sel);
      el.classList.toggle('cage', !!sc && x !== sel && sc.cells.indexOf(x) > -1);
      el.classList.toggle('bad', !!(bad[x] || wrong[x]));
      el.setAttribute('aria-pressed', x === sel ? 'true' : 'false');
      el.querySelector('.g51k-v').textContent = val[x] || '';
      var box = el.querySelector('.g51k-n'), html = '';
      if (!val[x] && notes[x]) for (var d = 1; d <= 9; d++) html += '<i>' + (notes[x] >> (d - 1) & 1 ? d : '') + '</i>';
      box.innerHTML = html;
      el.setAttribute('aria-label', 'Linha ' + ((x / 9 | 0) + 1) + ' coluna ' + (x % 9 + 1) + ', ' + (val[x] || 'vazia') + ', gaiola com soma de ' + cageOf[x].sum);
    });
    $('combos').textContent = sc
      ? 'Gaiola com soma de ' + sc.sum + ' com ' + sc.cells.length + (sc.cells.length === 1 ? ' célula' : ' células') + '. Combinações possíveis: ' + combos(sc.sum, sc.cells.length).join(' , ')
      : 'Selecione uma célula para ver aqui as combinações possíveis para a sua gaiola.';
  }

  function msg(t) { $('msg').textContent = t; }
  function save() { hist.push([val.slice(), notes.slice()]); if (hist.length > 300) hist.shift(); }
  function checkWin() {
    if (val.every(function (v, x) { return v === P.sol[x]; })) { done = true; msg('Parabéns! Você resolveu o tabuleiro.'); }
  }
  function put(d) {
    if (busy || done) return;
    if (sel < 0) { msg('Primeiro selecione uma célula no tabuleiro.'); return; }
    if (pencil && d) {
      if (val[sel]) { msg('Esta célula já tem um dígito. Apague-o para adicionar anotações.'); return; }
      save(); notes[sel] ^= 1 << (d - 1);
    } else {
      save(); val[sel] = d; wrong = {};
      if (!d) notes[sel] = 0;
      else PEERS[sel].concat(cageOf[sel].cells).forEach(function (y) { notes[y] &= ~(1 << (d - 1)); });
    }
    msg(''); draw(); if (d && !pencil) checkWin();
  }
  function check() {
    var n = 0, f = 0;
    wrong = {};
    val.forEach(function (v, x) { if (v) { f++; if (v !== P.sol[x]) { wrong[x] = 1; n++; } } });
    draw();
    msg(!f ? 'Você ainda não preencheu nenhuma célula.' : n === 1 ? 'Há um dígito errado, marcado em vermelho.' : n ? 'Há ' + n + ' dígitos errados, marcados em vermelho.' : 'Até agora está tudo certo. Faltam preencher: ' + (81 - f) + ' células.');
  }
  function hint() {
    if (busy || done) return;
    var x = sel;
    if (x < 0 || val[x] === P.sol[x]) {
      var opts = [];
      val.forEach(function (v, k) { if (v !== P.sol[k]) opts.push(k); });
      if (!opts.length) return;
      opts.sort(function (a, b) { return cageOf[a].cells.length - cageOf[b].cells.length; });
      x = opts[0];
    }
    sel = x; save(); val[x] = P.sol[x]; wrong = {};
    PEERS[x].concat(cageOf[x].cells).forEach(function (y) { notes[y] &= ~(1 << (val[x] - 1)); });
    msg('Dica: na linha ' + ((x / 9 | 0) + 1) + ', coluna ' + (x % 9 + 1) + ' a partir da esquerda deve ser ' + val[x] + '.');
    draw(); checkWin();
  }
  function setLevel(level) {
    if (busy) return;
    busy = true;
    root.querySelectorAll('[data-g51-level]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g51-level') === level ? 'true' : 'false'); });
    msg('Preparando um tabuleiro, nível: ' + (level === 'easy' ? 'fácil' : level === 'medium' ? 'Médio' : 'Difícil') + ', e verificando se ele tem uma única solução…');
    setTimeout(function () {
      var seed = (Date.now() ^ (Math.random() * 4294967296)) >>> 0;
      load(generate(level, seed)); busy = false; msg('Um novo tabuleiro está pronto. Boa sorte!');
    }, 40);
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-g51-cell')) { sel = cells.indexOf(t); draw(); }
    else if (t.hasAttribute('data-g51-d')) put(+t.getAttribute('data-g51-d'));
    else if (t.hasAttribute('data-g51-level')) setLevel(t.getAttribute('data-g51-level'));
    else if (t.hasAttribute('data-g51-pencil')) { pencil = !pencil; t.setAttribute('aria-pressed', pencil ? 'true' : 'false'); }
    else if (t.hasAttribute('data-g51-erase')) put(0);
    else if (t.hasAttribute('data-g51-undo')) {
      var h = busy ? null : hist.pop();
      if (h) { val = h[0]; notes = h[1]; wrong = {}; done = false; msg(''); draw(); }
    } else if (t.hasAttribute('data-g51-check')) check();
    else if (t.hasAttribute('data-g51-hint')) hint();
    else if (t.hasAttribute('data-g51-print')) window.print();
  });
  root.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var move = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (move && sel > -1) {
      var to = sel + move;
      if (to >= 0 && to < 81 && (Math.abs(move) === 9 || (to / 9 | 0) === (sel / 9 | 0))) { sel = to; cells[sel].focus(); draw(); }
      e.preventDefault();
    } else if (/^[1-9]$/.test(e.key)) { put(+e.key); e.preventDefault(); }
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { put(0); e.preventDefault(); }
  });

  load(JSON.parse(root.getAttribute('data-g51-puzzle')));
})();
