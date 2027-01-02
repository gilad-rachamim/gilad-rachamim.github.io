(function () {
  'use strict';
  var root = document.querySelector('[data-gal96]');
  if (!root) return;
  var kind = root.getAttribute('data-gal96');
  var el = function (name) { return root.querySelector('[data-gal96-' + name + ']'); };
  var on = function (name, ev, f) { var e = el(name); if (e) e.addEventListener(ev, f); };
  var say = function (t, name) { var e = el(name || 'msg'); if (e) e.textContent = t; };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var json = root.querySelector('script[data-json]');
  var data = json ? JSON.parse(json.textContent) : null;
  var fmt = function (v, d) { return v.toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); };
  var fill = function (list, lines) { list.textContent = ''; lines.forEach(function (t) { list.appendChild(make('li', '', t)); }); };

  if (kind === 'galil') {
    var lines = [];
    var calc = function () {
      var x = parseFloat(el('r').value), h = parseFloat(el('h').value), u = el('unit').value, k = +el('shape').value;
      lines = [];
      if (!(x > 0 && h > 0 && x < 1e9 && h < 1e9)) {
        say('כתבו מידה וגובה גדולים מאפס.', 'total');
        fill(el('steps'), []);
        return;
      }
      var r = el('kind').value === 'd' ? x / 2 : x, side = 2 * Math.PI * r * h, base = Math.PI * r * r, total = side + k * base;
      if (el('kind').value === 'd') lines.push('רדיוס: ' + fmt(x, 4) + ' ÷ 2 = ' + fmt(r, 4));
      lines.push('שטח מעטפת: 2 × π × ' + fmt(r, 4) + ' × ' + fmt(h, 4) + ' = ' + fmt(side));
      lines.push('בסיס אחד: π × ' + fmt(r, 4) + '² = ' + fmt(base));
      lines.push('סך הכול: ' + fmt(side) + (k ? ' + ' + (k > 1 ? '2 × ' : '') + fmt(base) : '') + ' = ' + fmt(total));
      say('השטח: ' + fmt(total) + ' ' + u + ' רבוע', 'total');
      fill(el('steps'), lines);
      say('');
    };
    ['r', 'h'].forEach(function (n) { on(n, 'input', calc); });
    ['kind', 'unit', 'shape'].forEach(function (n) { on(n, 'change', calc); });
    on('copy', 'click', function () {
      calc();
      var text = lines.concat([el('total').textContent]).join('\n');
      var fail = function () { say('לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(text).then(function () { say('הדרך הועתקה.'); }, fail);
    });
  }

  if (kind === 'etzem') {
    var i = 0, box = el('words');
    var words = function () { return [].slice.call(box.children); };
    var bind = function () {
      words().forEach(function (w) {
        w.addEventListener('click', function () {
          w.classList.remove('g96-ok', 'g96-no');
          w.setAttribute('aria-pressed', w.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
          say('');
        });
      });
    };
    var draw = function () {
      box.textContent = '';
      data[i].w.forEach(function (t, j) {
        var w = make('button', 'g96-w', t);
        w.type = 'button';
        w.setAttribute('data-gal96-w', j);
        w.setAttribute('aria-pressed', 'false');
        box.appendChild(w);
      });
      bind();
      say('משפט ' + (i + 1) + ' מתוך ' + data.length, 'count');
      say('');
    };
    var answer = function () { return data[i].n.map(function (j) { return data[i].w[j]; }).join(', '); };
    bind();
    on('check', 'click', function () {
      var bad = 0;
      words().forEach(function (w, j) {
        var picked = w.getAttribute('aria-pressed') === 'true', right = data[i].n.indexOf(j) > -1;
        w.classList.remove('g96-ok', 'g96-no');
        if (picked) w.classList.add(right ? 'g96-ok' : 'g96-no');
        if (picked !== right) bad++;
      });
      say(bad ? 'עוד לא. יש ' + data[i].n.length + ' מילים עם שם עצם במשפט. נסו שוב.' : 'נכון! שמות העצם: ' + answer() + '.');
    });
    on('show', 'click', function () {
      words().forEach(function (w, j) {
        var right = data[i].n.indexOf(j) > -1;
        w.classList.remove('g96-ok', 'g96-no');
        w.setAttribute('aria-pressed', right ? 'true' : 'false');
        if (right) w.classList.add('g96-ok');
      });
      say('שמות העצם: ' + answer() + '.');
    });
    on('next', 'click', function () { i = (i + 1) % data.length; draw(); });
  }

  if (kind === 'mone') {
    var draw2 = function () {
      var a = Math.floor(+el('a').value), b = Math.floor(+el('b').value), bars = el('bars'), f = el('frac');
      bars.textContent = '';
      if (!(a >= 0 && a <= 60 && b >= 1 && b <= 30)) {
        say('מונה בין 0 ל-60, מכנה בין 1 ל-30.', 'say');
        return;
      }
      f.children[0].textContent = a;
      f.children[1].textContent = b;
      f.setAttribute('aria-label', a + ' חלקי ' + b);
      var whole = Math.max(1, Math.ceil(a / b));
      for (var w = 0; w < Math.min(whole, 12); w++) {
        var bar = make('div', 'g96-bar');
        for (var k = 0; k < b; k++) bar.appendChild(make('i', w * b + k < a ? 'on' : ''));
        bars.appendChild(bar);
      }
      var text = (b === 1 ? 'כל שלם הוא חלק אחד, ולוקחים ' + a + '.' : 'שלמים מחולקים ל-' + b + ' חלקים שווים, ולוקחים ' + a + ' מהם.');
      if (a > b) text += ' המספר המעורב: ' + Math.floor(a / b) + (a % b ? ' ועוד ' + (a % b) + ' מתוך ' + b : '') + '.';
      else if (a === b) text += ' זה בדיוק שלם אחד.';
      if (whole > 12) text += ' בציור מוצגים 12 שלמים.';
      say(text, 'say');
    };
    on('a', 'input', draw2);
    on('b', 'input', draw2);
    on('quiz', 'click', function () {
      var b = 2 + rnd(9), a = 1 + rnd(b * 2);
      if (a === b) a++;
      var askTop = rnd(2) === 0, right = askTop ? a : b, opts = [a, b];
      el('a').value = a;
      el('b').value = b;
      draw2();
      say('בשבר ' + a + ' חלקי ' + b + ', מהו ' + (askTop ? 'המונה' : 'המכנה') + '?', 'q');
      say('');
      var box = el('opts');
      box.textContent = '';
      if (rnd(2)) opts.reverse();
      opts.forEach(function (v) {
        var btn = make('button', 'g73-b', String(v));
        btn.type = 'button';
        btn.setAttribute('data-gal96-opt', '');
        btn.addEventListener('click', function () {
          say(v === right ? 'נכון! המונה למעלה והמכנה למטה.' : 'לא. המונה הוא המספר העליון, המכנה התחתון.');
        });
        box.appendChild(btn);
      });
    });
  }

  if (kind === 'gdila') {
    var rows = { f0: el('row-f0'), p: el('row-p'), t: el('row-t'), ft: el('row-ft') };
    var go = function () {
      var find = el('find').value, dir = +el('dir').value;
      var need = { ft: ['f0', 'p', 't'], f0: ['ft', 'p', 't'], p: ['f0', 'ft', 't'], t: ['f0', 'ft', 'p'] }[find];
      Object.keys(rows).forEach(function (k) { rows[k].hidden = need.indexOf(k) < 0; });
      el('dir').parentNode.hidden = find === 'p';
      var f0 = parseFloat(el('f0').value), p = parseFloat(el('p').value), t = parseFloat(el('t').value), ft = parseFloat(el('ft').value);
      var q = 1 + dir * p / 100, steps = [], total, bad = '';
      var has = function (k, v) { return need.indexOf(k) < 0 || (isFinite(v) && v >= 0); };
      if (!has('f0', f0) || !has('p', p) || !has('t', t) || !has('ft', ft)) bad = 'מלאו את כל השדות במספרים שאינם שליליים.';
      else if (need.indexOf('p') > -1 && !(q > 0)) bad = 'בדעיכה האחוז חייב להיות קטן מ-100.';
      if (!bad && need.indexOf('p') > -1) steps.push('q = 1 ' + (dir > 0 ? '+' : '−') + ' ' + p + '/100 = ' + fmt(q, 6));
      if (!bad && find === 'ft') {
        ft = f0 * Math.pow(q, t);
        steps.push('f(' + t + ') = ' + f0 + ' × ' + fmt(q, 6) + '^' + t + ' = ' + fmt(ft));
        total = 'הכמות אחרי ' + t + ' יחידות זמן: ' + fmt(ft);
      } else if (!bad && find === 'f0') {
        f0 = ft / Math.pow(q, t);
        steps.push('f(0) = ' + ft + ' ÷ ' + fmt(q, 6) + '^' + t + ' = ' + fmt(f0));
        total = 'הכמות ההתחלתית: ' + fmt(f0);
      } else if (!bad && find === 'p') {
        if (!(f0 > 0 && ft > 0 && t > 0)) bad = 'כמות התחלתית, כמות בסוף וזמן חייבים להיות גדולים מאפס.';
        else {
          q = Math.pow(ft / f0, 1 / t);
          p = Math.abs(q - 1) * 100;
          steps.push('q = (' + ft + ' ÷ ' + f0 + ')^(1/' + t + ') = ' + fmt(q, 6));
          steps.push('p = |q − 1| × 100 = ' + fmt(p));
          total = (q >= 1 ? 'גדילה של ' : 'דעיכה של ') + fmt(p) + '% בכל יחידת זמן';
        }
      } else if (!bad) {
        if (!(f0 > 0 && ft > 0) || q === 1 || (ft / f0 - 1) * (q - 1) < 0) bad = 'עם הנתונים האלה לא מגיעים לכמות הסופית. בדקו אם זו גדילה או דעיכה.';
        else {
          t = Math.log(ft / f0) / Math.log(q);
          steps.push('t = log(' + ft + ' ÷ ' + f0 + ') ÷ log(' + fmt(q, 6) + ') = ' + fmt(t));
          total = 'הזמן הדרוש: ' + fmt(t) + ' יחידות זמן';
        }
      }
      var table = el('table');
      table.textContent = '';
      if (!bad && !isFinite(f0 * Math.pow(q, t))) bad = 'המספרים גדולים מדי.';
      if (bad) {
        say(bad, 'total');
        fill(el('steps'), []);
        return;
      }
      say(total, 'total');
      fill(el('steps'), steps);
      var head = table.insertRow();
      ['זמן', 'כמות'].forEach(function (h) { head.appendChild(make('th', '', h)); });
      var last = Math.min(Math.ceil(t - 1e-9), 30);
      for (var n = 0; n <= last; n++) {
        var tr = table.insertRow();
        tr.insertCell().textContent = n;
        tr.insertCell().textContent = fmt(f0 * Math.pow(q, n));
      }
    };
    ['f0', 'p', 't', 'ft'].forEach(function (n) { on(n, 'input', go); });
    on('find', 'change', go);
    on('dir', 'change', go);
    go();
  }

  if (kind === 'israel') {
    var show = function (key) {
      var list = el('list');
      list.textContent = '';
      data[key][1].forEach(function (x) {
        var li = make('li'), bar = make('i');
        bar.style.width = x[1] + '%';
        li.appendChild(make('span', '', x[0]));
        li.appendChild(make('b', '', x[1] + '%'));
        li.appendChild(bar);
        list.appendChild(li);
      });
      ['d', 'l', 'w'].forEach(function (k) { el(k).classList.toggle('g73-main', k === key); });
    };
    ['d', 'l', 'w'].forEach(function (k) { on(k, 'click', function () { show(k); }); });
    on('unit', 'change', function (e) {
      say({ k: '22,072 קמ"ר', d: '22,072,000 דונם', h: '2,207,200 הקטאר', m: 'כ-8,522 מייל רבוע' }[e.target.value], 'conv');
    });
  }

  if (kind === 'chess') {
    var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
    var NAMES = { k: 'מלך', q: 'מלכה', r: 'צריח', b: 'רץ', n: 'פרש', p: 'רגלי' };
    var list = [], idx = 0, P, board, sel, step, line, done, hint;
    var at = function (s) { return (8 - +s[1]) * 8 + 'abcdefgh'.indexOf(s[0]); };
    var name = function (i) { return 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)); };
    var readFen = function (f) {
      var out = [];
      f.split(' ')[0].replace(/\//g, '').split('').forEach(function (c) {
        if (c >= '1' && c <= '8') for (var k = 0; k < +c; k++) out.push('');
        else out.push(c);
      });
      return out;
    };
    var move = function (m) { board[at(m.slice(2))] = board[at(m.slice(0, 2))]; board[at(m.slice(0, 2))] = ''; };
    var cells = [];
    var host = el('board');
    for (var c = 0; c < 64; c++) {
      var cell = make('button', 'g96-sq' + ((Math.floor(c / 8) + c) % 2 ? ' g96-dark' : ''));
      cell.type = 'button';
      cell.setAttribute('data-gal96-sq', c);
      host.appendChild(cell);
      cells.push(cell);
    }
    var paint = function () {
      cells.forEach(function (cell, i) {
        var p = board[i];
        cell.textContent = '';
        var label = name(i) + (p ? ', ' + NAMES[p.toLowerCase()] + (p === p.toUpperCase() ? ' לבן' : ' שחור') : ', ריקה');
        cell.setAttribute('aria-label', label);
        if (p) cell.appendChild(make('span', p === p.toUpperCase() ? 'g96-pw' : 'g96-pb', GLYPH[p.toLowerCase()] + '\uFE0E'));
        if (i % 8 === 0) cell.appendChild(make('small', 'g96-rank', String(8 - i / 8)));
        if (i > 55) cell.appendChild(make('small', 'g96-file', 'abcdefgh'[i - 56]));
        cell.classList.toggle('g96-sel', i === sel);
        cell.classList.toggle('g96-hint', i === hint);
      });
    };
    var load = function () {
      P = list[idx];
      board = readFen(P.fen);
      sel = -1; hint = -1; step = 0; line = null; done = false;
      say('חידה ' + (idx + 1) + ' מתוך ' + list.length, 'count');
      say(P.n === 1 ? 'הלבן מתחיל ועושה מט במסע אחד' : 'הלבן מתחיל ועושה מט בשני מסעים', 'task');
      say('לחצו על כלי לבן, ואז על משבצת היעד.');
      paint();
    };
    var setLevel = function () {
      var n = +el('level').value;
      list = data.filter(function (x) { return x.n === n; });
      idx = 0;
      load();
    };
    var keyMove = function () {
      move(P.key);
      if (P.n === 1) { done = true; say('מט! כל הכבוד. המסע: ' + P.key.slice(0, 2) + ' אל ' + P.key.slice(2) + '.'); return; }
      line = P.lines[rnd(P.lines.length)];
      move(line.r);
      step = 1;
      say('מצוין. השחור ענה ' + line.r.slice(0, 2) + ' אל ' + line.r.slice(2) + '. עכשיו תנו מט.');
    };
    var mateMove = function (m) { move(m); done = true; say('מט! פתרתם את החידה.'); };
    var tryMove = function (m) {
      if (step === 0) {
        if (m === P.key) return keyMove();
        if (P.moves ? P.moves.indexOf(m) < 0 : !P.refute[m]) return say('המסע הזה אינו חוקי. נסו אחר.');
        if (P.n === 1) return say('זה לא מט. נסו שוב.');
        var r = P.refute[m];
        if (r === 'stale') return say('זה פט, לא מט. נסו שוב.');
        if (r === 'mate') return mateMove(m);
        return say('אין כך מט בשני מסעים: השחור עונה ' + r.slice(0, 2) + ' אל ' + r.slice(2) + '. נסו שוב.');
      }
      if (line.mates.indexOf(m) > -1) return mateMove(m);
      say(line.moves.indexOf(m) < 0 ? 'המסע הזה אינו חוקי. נסו אחר.' : 'זה עדיין לא מט. נסו שוב.');
    };
    cells.forEach(function (cell, i) {
      cell.addEventListener('click', function () {
        if (done) return;
        var p = board[i];
        if (p && p === p.toUpperCase()) { sel = sel === i ? -1 : i; hint = -1; paint(); return; }
        if (sel < 0) { say('קודם בוחרים כלי לבן.'); return; }
        var m = name(sel) + name(i);
        sel = -1;
        tryMove(m);
        paint();
      });
    });
    on('level', 'change', setLevel);
    on('next', 'click', function () { idx = (idx + 1) % list.length; load(); });
    on('prev', 'click', function () { idx = (idx + list.length - 1) % list.length; load(); });
    on('retry', 'click', load);
    on('hint', 'click', function () {
      if (done) return;
      var m = step ? line.mates[0] : P.key;
      hint = at(m.slice(0, 2));
      sel = -1;
      say('רמז: הזיזו את הכלי שב-' + m.slice(0, 2) + '.');
      paint();
    });
    on('solve', 'click', function () {
      if (done) return;
      var text = [];
      if (step === 0) {
        text.push(P.key.slice(0, 2) + ' אל ' + P.key.slice(2));
        keyMove();
      }
      if (!done) {
        var m = line.mates[0];
        text.push('השחור ' + line.r.slice(0, 2) + ' אל ' + line.r.slice(2));
        text.push(m.slice(0, 2) + ' אל ' + m.slice(2));
        move(m);
        done = true;
      }
      sel = -1; hint = -1;
      say('הפתרון: ' + text.join(', ') + '. מט.');
      paint();
    });
    setLevel();
  }
})();
