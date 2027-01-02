(function () {
  function all(el, s) { return [].slice.call(el.querySelectorAll(s)); }
  function press(root, sel, b) { all(root, sel).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }

  function list(root) {
    var items = all(root, '.g4-list li'), key = root.dataset.key, cat = '', mine = false, q = '', saved = [];
    try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    function name(li) { return li.querySelector('.t').textContent; }
    function full(li) {
      var p = li.querySelector('p') || li.querySelector('span');
      return name(li) + ' – ' + p.textContent;
    }
    function visible() { return items.filter(function (li) { return !li.hidden; }); }
    function paint() {
      items.forEach(function (li) {
        var on = saved.indexOf(name(li)) > -1;
        li.hidden = !((!cat || li.dataset.cat === cat) && (!mine || on) && (!q || li.textContent.indexOf(q) > -1));
        li.querySelector('[data-save]').textContent = on ? '✓ В моём списке' : 'Сохранить';
      });
      root.querySelector('[data-n]').textContent = saved.length;
      root.querySelector('[data-count]').textContent = visible().length + ' результ.';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-cat')) { cat = b.dataset.cat; press(root, '[data-cat]', b); }
      else if (b.hasAttribute('data-mine')) { mine = !mine; b.setAttribute('aria-pressed', mine); }
      else if (b.hasAttribute('data-save')) {
        var n = name(b.closest('li')), i = saved.indexOf(n);
        if (i > -1) saved.splice(i, 1); else saved.push(n);
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (err) {}
      } else if (b.hasAttribute('data-rand')) {
        var v = visible(), box = root.querySelector('[data-pick]');
        box.hidden = false;
        if (!v.length) { box.textContent = 'Подходящих результатов нет. Попробуйте сбросить фильтр.'; return; }
        var li = v[Math.floor(Math.random() * v.length)];
        box.textContent = name(li);
        var d = li.querySelector('details');
        if (d) {
          var det = d.cloneNode(true);
          det.open = false;
          box.appendChild(det);
        } else {
          box.textContent = full(li);
        }
        return;
      } else if (b.hasAttribute('data-share')) {
        var pick = saved.length ? items.filter(function (li) { return saved.indexOf(name(li)) > -1; }) : visible().slice(0, 5);
        window.open('https://wa.me/?text=' + encodeURIComponent(pick.map(full).join('\n\n') + '\n\n' + location.origin + location.pathname), '_blank', 'noopener');
        return;
      } else if (b.hasAttribute('data-print')) { window.print(); return; }
      else return;
      paint();
    });
    root.querySelector('input[type=search]').addEventListener('input', function () { q = this.value.trim(); paint(); });
    paint();
  }

  function tags(root) {
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-print]')) return window.print();
      if (!e.target.closest('[data-tags]')) return;
      var from = root.querySelector('#g4-from').value.trim(), out = root.querySelector('[data-out]');
      out.textContent = '';
      root.querySelector('textarea').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (n) {
        var d = document.createElement('div');
        d.textContent = 'Весёлого Пурима, ' + n + '! 🎭' + (from ? ' С любовью, ' + from : '');
        out.appendChild(d);
      });
    });
  }

  function ttt(root) {
    var board = root.querySelector('[data-board]'), msg = root.querySelector('[data-msg]');
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    var cells = [], s, turn, over, mode = 'easy', score = { x: 0, o: 0, d: 0 }, timer;
    function winner(b) {
      for (var i = 0; i < 8; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]]; }
      return b.indexOf('') < 0 ? 'd' : '';
    }
    function minimax(b, p) {
      var w = winner(b);
      if (w) return { s: w === 'O' ? 1 : w === 'X' ? -1 : 0 };
      var best = null;
      for (var i = 0; i < 9; i++) {
        if (b[i]) continue;
        b[i] = p;
        var v = minimax(b, p === 'O' ? 'X' : 'O').s;
        b[i] = '';
        if (!best || (p === 'O' ? v > best.s : v < best.s)) best = { s: v, i: i };
      }
      return best;
    }
    function put(i) {
      s[i] = turn;
      cells[i].textContent = turn;
      var w = winner(s);
      if (w) {
        over = true;
        score[w === 'd' ? 'd' : w.toLowerCase()]++;
        msg.textContent = w === 'd' ? 'Ничья!' : w + ' — победа! 🎉';
        ['x','o','d'].forEach(function (k) { root.querySelector('[data-' + k + ']').textContent = score[k]; });
        return;
      }
      turn = turn === 'X' ? 'O' : 'X';
      msg.textContent = 'Ход: ' + turn;
      if (turn === 'O' && mode !== 'two') timer = setTimeout(computer, 350);
    }
    function computer() {
      var free = s.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i > -1; });
      put(mode === 'hard' || Math.random() < 0.35 ? minimax(s.slice(), 'O').i : free[Math.floor(Math.random() * free.length)]);
    }
    function reset() {
      clearTimeout(timer);
      s = ['','','','','','','','','']; turn = 'X'; over = false; msg.textContent = 'Ход: X';
      cells.forEach(function (c) { c.textContent = ''; });
    }
    for (var i = 0; i < 9; i++) {
      (function (i) {
        var c = document.createElement('button');
        c.type = 'button';
        c.setAttribute('aria-label', 'Клетка ' + (i + 1));
        c.onclick = function () { if (!over && !s[i] && (mode === 'two' || turn === 'X')) put(i); };
        cells.push(c); board.appendChild(c);
      })(i);
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.mode) { mode = b.dataset.mode; press(root, '[data-mode]', b); reset(); }
      else if (b.hasAttribute('data-again')) reset();
    });
    reset();
  }

  function hang(root) {
    var words = JSON.parse(root.dataset.words), cat = '', word, got, miss;
    var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    var base = function (c) { c = c.toLowerCase(); return c === 'ё' ? 'е' : c; };
    var PARTS = ['  +---+', '  |   |', '  O   |', ' /|\\  |', ' / \\  |', '      |', '========='];
    var el = function (s) { return root.querySelector(s); };
    var isLetter = function (c) { return /[а-яё]/i.test(c); };
    function paint() {
      el('[data-man]').textContent = PARTS.slice(0, miss).join('\n') || ' ';
      var lost = miss >= 7, won = word.split('').every(function (c) { return !isLetter(c) || got[base(c)]; });
      el('[data-word]').textContent = word.split('').map(function (c) { return !isLetter(c) || got[base(c)] || lost ? c : '_'; }).join('');
      el('[data-msg]').textContent = won ? 'Отлично! 🎉' : lost ? 'Попытки закончились. Слово: ' + word : 'Осталось ошибок: ' + (7 - miss) + ' ';
      all(root, '[data-keys] button').forEach(function (b) { b.disabled = won || lost || !!got[b.textContent]; });
    }
    function start(w) {
      if (!w) {
        var pool = cat ? words[cat] : [].concat.apply([], Object.keys(words).map(function (k) { return words[k]; }));
        w = pool[Math.floor(Math.random() * pool.length)];
      }
      word = w; got = {}; miss = 0; paint();
    }
    'абвгдежзийклмнопрстуфхцчшщъыьэюя'.split('').forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = c;
      b.onclick = function () {
        got[c] = true;
        if (word.split('').every(function (x) { return base(x) !== c; })) miss++;
        paint();
      };
      el('[data-keys]').appendChild(b);
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-hcat')) { cat = b.dataset.hcat; press(root, '[data-hcat]', b); start(); }
      else if (b.hasAttribute('data-again')) start();
      else if (b.hasAttribute('data-own')) {
        var v = el('#g4-own').value.trim();
        if (/[а-яё]{2}/i.test(v)) { el('#g4-own').value = ''; start(v); }
        else el('[data-msg]').textContent = 'Напишите слово по-русски, не меньше двух букв';
      }
    });
    start();
  }

  var kinds = { list: list, tags: tags, ttt: ttt, hang: hang };
  all(document, '[data-g4]').forEach(function (r) { kinds[r.dataset.g4](r); });
})();
