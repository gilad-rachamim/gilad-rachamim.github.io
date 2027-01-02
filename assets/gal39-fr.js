// גל 39: לוח הכפל להדפסה, חידון דגלים, מחשבון הנחה ואנגרמה. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g39]');
  if (!box) return;
  var kind = box.getAttribute('data-g39');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, x) { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }
  function press(attr, on) { $$('[' + attr + ']').forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }
  function say(t) { var s = $('[data-g39-status]'); if (s) s.textContent = t; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function on(attr, fn) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[' + attr + ']');
      if (b && box.contains(b)) fn(b, b.getAttribute(attr), e);
    });
  }

  /* ---------- לוח הכפל להדפסה ---------- */
  function kefel() {
    var paper = $('[data-g39-paper]'), sheet = 'full10', color = true, answers = false, ex = [], hidden = {};
    function nums() {
      var n = $$('[data-g39-num][aria-pressed="true"]').map(function (b) { return +b.getAttribute('data-g39-num'); });
      return n.length ? n : [2, 3, 4, 5];
    }
    function fresh() {
      var n = nums(), all = [];
      n.forEach(function (a) { for (var b = 1; b <= 10; b++) all.push([a, b]); });
      ex = [];
      while (ex.length < 40) ex = ex.concat(shuffle(all).slice(0, 40 - ex.length));
      ex = ex.map(function (x) { return Math.random() < 0.5 ? x : [x[1], x[0]]; });
      var max = Math.max(10, Math.max.apply(null, n)), cells = [];
      for (var r = 1; r <= max; r++) for (var c = 1; c <= max; c++) if (n.indexOf(r) > -1 || n.indexOf(c) > -1) cells.push(r + '-' + c);
      hidden = {};
      shuffle(cells).slice(0, Math.ceil(cells.length / 2)).forEach(function (k) { hidden[k] = 1; });
    }
    function grid(max, mode, show) {
      var h = '<table class="g39-grid"><tr><th>×</th>', r, c;
      for (c = 1; c <= max; c++) h += '<th>' + c + '</th>';
      h += '</tr>';
      for (r = 1; r <= max; r++) {
        h += '<tr><th>' + r + '</th>';
        for (c = 1; c <= max; c++) {
          var empty = !show && (mode === 'blank' || (mode === 'part' && hidden[r + '-' + c]));
          h += '<td' + (r === c ? ' class="sq"' : '') + '>' + (empty ? '' : r * c) + '</td>';
        }
        h += '</tr>';
      }
      return h + '</table>';
    }
    function html(show) {
      var n = nums(), max = Math.max(10, Math.max.apply(null, n));
      if (sheet === 'full10') return '<h3>Table de multiplication jusqu’à 10</h3>' + grid(10, 'full', show);
      if (sheet === 'full12') return '<h3>Table de multiplication jusqu’à 12</h3>' + grid(12, 'full', show);
      if (sheet === 'blank') return '<h3>' + (show ? 'Table de multiplication : réponses' : 'Table de multiplication : remplissez les cases') + '</h3>' + grid(10, 'blank', show);
      if (sheet === 'part') return '<h3>' + (show ? 'Table de multiplication : réponses' : 'Table de multiplication : complétez') + '</h3>' + grid(max, 'part', show);
      if (sheet === 'cols') {
        return '<h3>Tableau de multiplication</h3><div class="g39-cols n' + (n.length > 8 ? 'many' : n.length > 4 ? 'mid' : 'few') + '">' + n.map(function (a) {
          var s = '<div dir="ltr">';
          for (var b = 1; b <= 10; b++) s += '<p>' + a + ' × ' + b + ' = ' + a * b + '</p>';
          return s + '</div>';
        }).join('') + '</div>';
      }
      return '<h3>' + (show ? 'Corrigé' : 'Fiche d’exercices sur les tables de multiplication') + '</h3><p class="g39-name">Nom : ____________ &nbsp; Date : ________</p><div class="g39-ex">' +
        ex.map(function (x) { return '<span dir="ltr">' + x[0] + ' × ' + x[1] + ' = ' + (show ? '<b>' + x[0] * x[1] + '</b>' : '_____') + '</span>'; }).join('') + '</div>';
    }
    function draw() {
      paper.innerHTML = html(answers);
      paper.className = 'g39-sheet' + (color ? ' color' : '');
    }
    var area = null;
    function clear() { if (area) { area.remove(); area = null; } document.body.classList.remove('g39-printing'); }
    function prepare() {
      clear();
      area = el('div', 'g39-printarea');
      var one = el('div', paper.className);
      one.innerHTML = paper.innerHTML;
      area.appendChild(one);
      if ($('[data-g39-with]').checked && sheet !== 'full10' && sheet !== 'full12' && sheet !== 'cols' && !answers) {
        var two = el('div', paper.className);
        two.innerHTML = html(true);
        area.appendChild(two);
      }
      document.body.appendChild(area);
      document.body.classList.add('g39-printing');
    }
    window.addEventListener('beforeprint', prepare);
    window.addEventListener('afterprint', clear);
    on('data-g39-sheet', function (b, v) { sheet = v; press('data-g39-sheet', b); draw(); used('sheet'); });
    on('data-g39-num', function (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); fresh(); draw(); });
    on('data-g39-color', function (b, v) { color = v === '1'; press('data-g39-color', b); draw(); });
    on('data-g39-again', function () {
      if (sheet !== 'ex' && sheet !== 'part') { say('Une nouvelle page change le tableau partiel et la fiche d’exercices.'); return; }
      fresh(); draw(); say('Nouvelle page prête.');
    });
    on('data-g39-answers', function (b) { answers = !answers; b.setAttribute('aria-pressed', answers ? 'true' : 'false'); draw(); });
    on('data-g39-print', function () { used('print'); prepare(); window.print(); });
    fresh();
  }

  /* ---------- חידון דגלים ---------- */
  function degalim() {
    var all = [].slice.call(document.querySelectorAll('[data-g39-flag]')).map(function (f) {
      return { id: f.getAttribute('data-g39-flag'), land: f.getAttribute('data-g39-land'), sim: f.getAttribute('data-g39-sim'), capq: f.getAttribute('data-g39-capq') === '1',
        name: f.querySelector('b').textContent, cap: f.querySelector('figcaption span').textContent, svg: f.querySelector('svg') };
    });
    var mode = 'country', cont = 'all', qs = [], i = 0, score = 0, open = false;
    function flag(c, labelled) {
      var s = c.svg.cloneNode(true);
      if (!labelled) { s.removeAttribute('role'); s.removeAttribute('aria-label'); s.setAttribute('aria-hidden', 'true'); }
      return s;
    }
    function key() { return 'g39-degalim-' + mode + '-' + cont; }
    function pool() { return all.filter(function (c) { return (cont === 'all' || c.land === cont) && (mode !== 'capital' || c.capq); }); }
    function stat() {
      $('[data-g39-q]').textContent = Math.min(i + 1, qs.length) + '/' + qs.length;
      $('[data-g39-score]').textContent = score;
      $('[data-g39-best]').textContent = load(key(), 0);
    }
    function options(right) {
      var sims = {}, out = [right];
      sims[right.sim] = 1;
      var same = shuffle(pool()), rest = shuffle(all.filter(function (c) { return mode !== 'capital' || c.capq; }));
      same.concat(rest).forEach(function (c) {
        if (out.length < 4 && !sims[c.sim] && out.indexOf(c) < 0) { sims[c.sim] = 1; out.push(c); }
      });
      return shuffle(out);
    }
    function ask() {
      var right = qs[i], a = $('[data-g39-ask]'), o = $('[data-g39-opts]');
      open = true;
      a.textContent = ''; o.textContent = '';
      var prompt = mode === 'country' ? 'Quel est ce pays ?' : mode === 'flag' ? 'Quel drapeau pour : ' + right.name + '?' : 'Quelle capitale pour : ' + right.name + '?';
      a.appendChild(el('p', 'g39-prompt', prompt));
      if (mode !== 'flag') a.appendChild(flag(right, false));
      o.classList.toggle('flags', mode === 'flag');
      options(right).forEach(function (c, k) {
        var b = el('button', 'g39-b');
        b.type = 'button';
        b.setAttribute('data-g39-opt', c.id);
        if (mode === 'flag') { b.appendChild(flag(c, false)); b.setAttribute('aria-label', 'Drapeau numéro ' + (k + 1)); }
        else b.textContent = mode === 'country' ? c.name : c.cap;
        o.appendChild(b);
      });
      $('[data-g39-next]').hidden = true;
      say('');
      stat();
    }
    function start() {
      var p = shuffle(pool());
      qs = p.slice(0, 10); i = 0; score = 0;
      ask();
    }
    on('data-g39-opt', function (b, id) {
      if (!open) return;
      open = false;
      var right = qs[i], ok = id === right.id;
      if (ok) score++;
      $$('[data-g39-opt]').forEach(function (x) {
        if (x.getAttribute('data-g39-opt') === right.id) x.classList.add('good');
        else if (x === b) x.classList.add('bad');
        x.disabled = true;
      });
      var tail = mode === 'capital' ? right.cap : right.name;
      var msg = ok ? 'Exact ! ' + right.name + ', capitale : ' + right.cap + '.' : 'Pas tout à fait. La réponse : ' + tail + '.';
      if (i === qs.length - 1) {
        if (score > load(key(), 0)) save(key(), score);
        msg += ' Vous avez terminé avec ' + score + ' sur ' + qs.length + '.';
      } else $('[data-g39-next]').hidden = false;
      say(msg);
      stat();
      used('answer');
    });
    on('data-g39-next', function () { i++; ask(); });
    on('data-g39-new', start);
    on('data-g39-mode', function (b, v) { mode = v; press('data-g39-mode', b); start(); });
    on('data-g39-cont', function (b, v) { cont = v; press('data-g39-cont', b); start(); });
    start();
  }

  /* ---------- מחשבון הנחה ---------- */
  function hanacha() {
    var tab = 'after';
    function v(n) {
      var s = $('[data-g39-in="' + n + '"]').value.replace(/\s|₪|%/g, '');
      s = /^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
      return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
    }
    function f(x) { return (Math.round(x * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }); }
    function pc(x) { return x >= 0 && x <= 100; }
    function out(main, small) {
      var o = $('[data-g39-panel="' + tab + '"] [data-g39-out]');
      o.textContent = main;
      if (small) o.appendChild(el('small', '', small));
    }
    var bad = 'Saisissez des nombres valides';
    var calc = {
      after: function () {
        var p = v('price'), d = v('pct');
        if (!(p >= 0 && pc(d))) return out(bad);
        out('À payer : ' + f(p * (1 - d / 100)) + ' ₪', 'Vous économisez ' + f(p * d / 100) + ' ₪');
      },
      pct: function () {
        var a = v('was'), b = v('now');
        if (!(a > 0 && b >= 0)) return out(bad);
        if (b > a) return out('Le prix a augmenté de ' + f((b - a) / a * 100) + '%', 'Ce n’est pas une remise');
        out('Remise de ' + f((a - b) / a * 100) + '%', 'Vous économisez ' + f(a - b) + ' ₪');
      },
      before: function () {
        var p = v('paid'), d = v('bpct');
        if (!(p >= 0 && d >= 0 && d < 100)) return out(bad);
        var o = p / (1 - d / 100);
        out('Avant remise : ' + f(o) + ' ₪', 'Vous économisez ' + f(o - p) + ' ₪');
      },
      double: function () {
        var p = v('dprice'), a = v('p1'), b = v('p2');
        if (!(p >= 0 && pc(a) && pc(b))) return out(bad);
        var end = p * (1 - a / 100) * (1 - b / 100);
        out('À payer : ' + f(end) + ' ₪', 'Remise totale : ' + f(100 - (100 - a) * (100 - b) / 100) + '%, vous économisez ' + f(p - end) + ' ₪');
      },
      deals: function () {
        var u = v('unit'), t = v('three');
        if (!(u > 0)) return out(bad);
        var lines = ['1+1 : deux unités pour ' + f(u) + ' ₪ (' + f(u / 2) + ' ₪ l’unité)', 'Le deuxième à moitié prix : deux unités pour ' + f(u * 1.5) + ' ₪ (25 % de remise)'];
        if (t >= 0) lines.push('Trois pour ' + f(t) + ' ₪: ' + f(t / 3) + ' ₪ l’unité, ' + (t <= 3 * u ? f((1 - t / (3 * u)) * 100) + ' % de remise' : 'plus cher qu’un achat normal'));
        var o = $('[data-g39-panel="deals"] [data-g39-out]');
        o.textContent = '';
        lines.forEach(function (l) { o.appendChild(el('small', '', l)); });
      }
    };
    var priceOf = { after: 'price', pct: 'was', before: 'paid', double: 'dprice', deals: 'unit' };
    function table() {
      var p = tab === 'before' ? v('paid') / (1 - v('bpct') / 100) : v(priceOf[tab]), body = $('[data-g39-tbody]');
      if (!(p >= 0 && isFinite(p))) return;
      $('[data-g39-tprice]').textContent = f(p);
      body.textContent = '';
      for (var d = 5; d <= 70; d += 5) {
        var tr = body.insertRow();
        [d + '%', f(p * (1 - d / 100)) + ' ₪', f(p * d / 100) + ' ₪'].forEach(function (t) { tr.insertCell().textContent = t; });
      }
    }
    function run() { calc[tab](); table(); }
    box.addEventListener('input', function () { run(); used('calc'); });
    on('data-g39-tab', function (b, t) {
      tab = t; press('data-g39-tab', b);
      $$('[data-g39-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-g39-panel') !== t; });
      run(); used('tab');
    });
    run();
  }

  /* ---------- אנגרמה ---------- */
  function anagrama() {
    var lists = JSON.parse($('[data-g39-words]').textContent);
    var names = {};
    $$('[data-g39-cat]').forEach(function (b) { names[b.getAttribute('data-g39-cat')] = b.textContent; });
    var FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, BASE = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    function norm(w) { return w.replace(/[ךםןףץ]/g, function (c) { return BASE[c]; }); }
    function final(w) { var l = w.slice(-1); return w.slice(0, -1) + (FIN[l] || l); }
    var dict = {};
    Object.keys(lists).forEach(function (k) { lists[k].forEach(function (w) { dict[norm(w)] = w; }); });
    var cat = 'chayot', level = 1, word = '', letters = [], picked = [], hints = 0, solved = false, score = 0, streak = 0, last = {};
    var daily = null, challenge = false;
    function fits(w) { return level === 1 ? w.length === 3 || w.length === 4 : level === 2 ? w.length === 5 : w.length >= 6; }
    function mix(w) {
      var a = norm(w).split(''), s = a;
      for (var i = 0; i < 30; i++) { s = shuffle(a); if (!dict[s.join('')] && s.join('') !== a.join('')) break; }
      return s;
    }
    function draw() {
      var ans = $('[data-g39-answer]'), t = $('[data-g39-tiles]'), made = picked.map(function (i) { return letters[i]; }).join('');
      if (made.length === letters.length) made = final(made);
      ans.textContent = ''; t.textContent = '';
      for (var k = 0; k < letters.length; k++) ans.appendChild(el('span', '', made.charAt(k)));
      ans.classList.toggle('good', solved);
      letters.forEach(function (c, i) {
        var b = el('button', 'g39-b', c);
        b.type = 'button';
        b.setAttribute('data-g39-tile', i);
        b.disabled = solved || picked.indexOf(i) > -1;
        t.appendChild(b);
      });
      $('[data-g39-score]').textContent = score;
      $('[data-g39-streak]').textContent = streak;
      $('[data-g39-best]').textContent = load('g39-ana-best', 0);
    }
    function set(w, title) {
      word = w; letters = mix(w); picked = []; hints = 0; solved = false;
      $('[data-g39-title]').textContent = title;
      say('');
      draw();
    }
    function next() {
      if (daily) {
        if (daily.i >= daily.words.length) { say('Vous avez terminé le défi du jour : ' + daily.ok + ' sur ' + daily.words.length + '. De nouveaux mots demain.'); return; }
        var d = daily.words[daily.i++];
        set(d.w, 'Défi du jour, mot ' + daily.i + ' sur ' + daily.words.length + ' (' + names[d.c] + ')');
        return;
      }
      challenge = false;
      var pool = lists[cat].filter(fits), k = cat + level, seen = last[k] || [];
      var free = pool.filter(function (w) { return seen.indexOf(w) < 0; });
      if (!free.length) { seen = []; free = pool; }
      var w = shuffle(free)[0];
      seen.push(w); last[k] = seen;
      set(w, 'Indice de catégorie : ' + names[cat]);
    }
    function today() {
      var d = new Date(), key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), seed = 0;
      for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
      var all = [], out = [];
      Object.keys(lists).forEach(function (c) { lists[c].forEach(function (w) { if (w.length >= 4 && w.length <= 6) all.push({ w: w, c: c }); }); });
      while (out.length < 5) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        var x = all[Math.floor(seed / 4294967296 * all.length)];
        if (out.indexOf(x) < 0) out.push(x);
      }
      return out;
    }
    function check() {
      if (picked.length !== letters.length) return;
      var made = picked.map(function (i) { return letters[i]; }).join('');
      if (dict[made] || made === norm(word)) {
        var pts = Math.max(5, made.length * 10 - hints * 5);
        solved = true; score += pts; streak++;
        if (daily) daily.ok++;
        if (score > load('g39-ana-best', 0)) save('g39-ana-best', score);
        say('Bravo ! ' + final(made) + ', ' + pts + ' points.' + (made !== norm(word) ? ' Nous pensions à ' + word + ', et c’est aussi un mot.' : '') + ' Touchez « Mot suivant ».');
        used('solve');
      } else say('Pas encore. Essayez un autre ordre.');
    }
    on('data-g39-tile', function (b, i) {
      if (solved) return;
      picked.push(+i);
      say(''); check(); draw();
      var n = $('[data-g39-tiles] button:not([disabled])') || $('[data-g39-next]');
      if (n) n.focus({ preventScroll: true });
    });
    on('data-g39-back', function () { if (!solved) { picked.pop(); say(''); draw(); } });
    on('data-g39-clear', function () { if (!solved) { picked = []; say(''); draw(); } });
    on('data-g39-shuffle', function () { if (!solved) { letters = shuffle(letters); picked = []; draw(); } });
    on('data-g39-hint', function () {
      if (solved) return;
      var goal = norm(word), k = 0;
      while (k < picked.length && letters[picked[k]] === goal.charAt(k)) k++;
      picked = picked.slice(0, k);
      for (var i = 0; i < letters.length; i++) if (picked.indexOf(i) < 0 && letters[i] === goal.charAt(k)) { picked.push(i); break; }
      hints++;
      say('La lettre suivante a été placée.');
      check(); draw();
    });
    on('data-g39-next', function () { if (!solved) streak = 0; next(); });
    function off() { daily = null; $('[data-g39-daily]').setAttribute('aria-pressed', 'false'); }
    on('data-g39-cat', function (b, v) { cat = v; press('data-g39-cat', b); off(); next(); });
    on('data-g39-level', function (b, v) { level = +v; press('data-g39-level', b); off(); next(); });
    on('data-g39-daily', function (b) {
      if (daily) { off(); next(); return; }
      daily = { words: today(), i: 0, ok: 0 };
      b.setAttribute('aria-pressed', 'true');
      next(); used('daily');
    });

    function enc(w) { return btoa(unescape(encodeURIComponent(w.split('').reverse().join('')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function dec(s) {
      try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))).split('').reverse().join(''); } catch (e) { return ''; }
    }
    function valid(w) { return /^[א-ת]{2,12}$/.test(w); }
    on('data-g39-mix', function () {
      var w = $('[data-g39-word]').value.trim(), out = $('[data-g39-mixed]'), wa = $('[data-g39-wa]');
      if (!valid(w)) { out.textContent = 'Écrivez un seul mot en hébreu, de 2 à 12 lettres, sans espaces.'; wa.hidden = true; return; }
      var seen = {}, list = [];
      for (var i = 0; i < 60 && list.length < 8; i++) {
        var s = final(shuffle(norm(w).split('')).join(''));
        if (!seen[s] && norm(s) !== norm(w)) { seen[s] = 1; list.push(s); }
      }
      out.textContent = list.length ? list.join(' · ') : 'Aucun autre arrangement pour ces lettres.';
      var url = location.origin + location.pathname + '#w=' + enc(w);
      wa.href = 'https://wa.me/?text=' + encodeURIComponent('Défi anagramme : saurez-vous ordonner les lettres ? ' + url);
      wa.hidden = !list.length;
      used('mix');
    });
    function fromHash() {
      var m = /^#w=([\w-]+)$/.exec(location.hash), w = m ? dec(m[1]) : '';
      if (!valid(w)) return false;
      off(); challenge = true;
      set(w, 'Défi d’un ami : ordonnez les lettres pour former le mot');
      return true;
    }
    window.addEventListener('hashchange', fromHash);
    if (!fromHash()) next();
    else box.scrollIntoView();
  }

  var run = { kefel: kefel, degalim: degalim, hanacha: hanacha, anagrama: anagrama }[kind];
  if (run) run();
})();
