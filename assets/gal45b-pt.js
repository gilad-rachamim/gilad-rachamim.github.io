/* גל 45, קבוצה b: ששה משחקונים לילדים + מחולל תרגילי חשבון. בלי ספריות, בלי אחסון ובלי שליחת מידע. */
(function (root) {
  'use strict';

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  function shuffle(r, list) {
    const x = list.slice();
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = x[i]; x[i] = x[j]; x[j] = t;
    }
    return x;
  }
  /* ארבע תשובות (או פחות) סביב התשובה הנכונה, בלי שליליים ובלי כפילויות */
  function around(r, ans, n) {
    const set = [ans];
    const span = Math.max(3, Math.round(ans * 0.15));
    while (set.length < n) {
      const v = ans + int(r, -span, span);
      if (v >= 0 && set.indexOf(v) < 0) set.push(v);
    }
    return shuffle(r, set);
  }

  /* ---------------- המשחקונים ---------------- */
  const PICS = ['🍎', '🍌', '🍇', '🍉', '🐶', '🐱', '🐟', '🦋', '🌸', '🌳', '⭐', '🌙', '🚗', '🚲', '⚽', '🔑', '📖', '🏠'];
  const PAIRS = [4, 6, 10];
  function memory(r, level) {
    const chosen = shuffle(r, PICS).slice(0, PAIRS[level]);
    return shuffle(r, chosen.concat(chosen));
  }
  function balloons(r, level) {
    const max = [5, 10, 20][level];
    const count = int(r, level === 0 ? 1 : 3, max);
    const extra = level === 2 ? int(r, 3, 8) : 0;
    const items = [];
    for (let i = 0; i < count; i++) items.push('🎈');
    for (let i = 0; i < extra; i++) items.push('⚽');
    return { items: shuffle(r, items), answer: count, options: around(r, count, 4) };
  }
  const ODD = [
    [['🍎', '🍌'], ['🐟', '🐢'], ['🚗', '🚲'], ['🌳', '🌸'], ['⚽', '🎈']],
    [['🍎', '🍅'], ['🐶', '🐱'], ['🍋', '🍌'], ['🚌', '🚎'], ['🌷', '🌹']],
    [['⭐', '🌟'], ['🍊', '🍑'], ['🌕', '🌝'], ['🕐', '🕑'], ['📗', '📘']]
  ];
  function odd(r, level) {
    const size = [3, 4, 5][level];
    const pair = shuffle(r, pick(r, ODD[level]));
    const index = int(r, 0, size * size - 1);
    const items = [];
    for (let i = 0; i < size * size; i++) items.push(i === index ? pair[1] : pair[0]);
    return { size: size, items: items, answer: index };
  }
  function math(r, level) {
    let a, b, op, ans;
    if (level === 0) {
      op = pick(r, ['+', '−']);
      if (op === '+') { a = int(r, 1, 9); b = int(r, 1, 10 - a); } else { a = int(r, 2, 10); b = int(r, 1, a - 1); }
    } else if (level === 1) {
      op = pick(r, ['+', '−']);
      if (op === '+') { a = int(r, 3, 17); b = int(r, 2, 20 - a); } else { a = int(r, 8, 20); b = int(r, 2, a - 1); }
    } else {
      op = pick(r, ['+', '−', '×']);
      if (op === '×') { a = int(r, 2, 10); b = int(r, 2, 10); }
      else if (op === '+') { a = int(r, 11, 79); b = int(r, 5, 99 - a); }
      else { a = int(r, 21, 99); b = int(r, 5, a - 1); }
    }
    ans = op === '+' ? a + b : op === '−' ? a - b : a * b;
    return { a: a, b: b, op: op, text: a + ' ' + op + ' ' + b, answer: ans, options: around(r, ans, 4) };
  }
  function series(r, level) {
    let list = [];
    let rule;
    if (level === 0) {
      const d = pick(r, [1, 2]); const s = int(r, 1, 8);
      for (let i = 0; i < 5; i++) list.push(s + i * d);
      rule = 'A cada passo adicionamos ' + d;
    } else if (level === 1) {
      const d = pick(r, [3, 4, 5, 10]); const down = r() < 0.5; const s = int(r, 1, 12);
      for (let i = 0; i < 5; i++) list.push(s + i * d);
      if (down) list.reverse();
      rule = (down ? 'A cada passo subtraímos ' : 'A cada passo adicionamos ') + d;
    } else if (r() < 0.5) {
      let v = int(r, 1, 5);
      for (let i = 0; i < 5; i++) { list.push(v); v *= 2; }
      rule = 'A cada passo multiplicamos por 2';
    } else {
      let v = int(r, 1, 9); let d = int(r, 1, 3);
      for (let i = 0; i < 5; i++) { list.push(v); v += d; d += 1; }
      rule = 'A quantidade adicionada aumenta 1 a cada passo';
    }
    const answer = list.pop();
    return { list: list, answer: answer, rule: rule, options: around(r, answer, 4) };
  }
  const ABC = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
  const FINALS = 'ךםןףץ'.split('');
  const WORDS = [
    [['peixe', '🐟'], ['árvore', '🌳'], ['vela', '🕯️'], ['casa', '🏠'], ['cachorro', '🐶'], ['livro', '📖'], ['flor', '🌸'], ['sol', '☀️'], ['lua', '🌙'], ['cenoura', '🥕'], ['pão', '🍞'], ['cavalo', '🐴']],
    [['gato', '🐱'], ['maçã', '🍎'], ['estrela-do-mar', '⭐'], ['coelho', '🐰'], ['Bola', '⚽'], ['relógio', '⏰'], ['chave', '🔑'], ['borboleta', '🦋'], ['abelha', '🐝'], ['Bicicleta', '🚲'], ['Ônibus', '🚌'], ['Guarda-chuva', '☂️']]
  ];
  function letter(r, level) {
    if (level === 0) {
      const s = int(r, 0, ABC.length - 4);
      const part = ABC.slice(s, s + 4);
      const i = int(r, 1, 2);
      const ans = part[i];
      part[i] = '_';
      const others = shuffle(r, ABC.filter(x => x !== ans && part.indexOf(x) < 0)).slice(0, 3);
      return { show: part.join(' '), pic: '', word: '', answer: ans, options: shuffle(r, others.concat(ans)) };
    }
    const item = pick(r, WORDS[level - 1]);
    const chars = item[0].split('');
    const i = int(r, 0, chars.length - 1);
    const ans = chars[i];
    chars[i] = '_';
    const pool = (FINALS.indexOf(ans) >= 0 ? FINALS : ABC).filter(x => x !== ans);
    return { show: chars.join(' '), pic: item[1], word: item[0], answer: ans, options: shuffle(r, shuffle(r, pool).slice(0, 3).concat(ans)) };
  }

  const GAMES = {
    balloons: { q: 'Quantos balões há? Toque no número correto.', make: balloons },
    memory: { q: 'Vire duas cartas e encontre todos os pares.', make: memory },
    odd: { q: 'Encontre a imagem que é diferente e toque nela.', make: odd },
    math: { q: 'Qual é a resposta? Escolha uma.', make: math },
    series: { q: 'Qual número vem depois?', make: series },
    letter: { q: 'Qual letra está faltando?', make: letter }
  };

  const btn = (cls, attr, label, aria) => '<button type="button" class="' + cls + '" ' + attr + (aria ? ' aria-label="' + aria + '"' : '') + '>' + label + '</button>';
  const choices = list => '<div class="g45-btns">' + list.map(v => btn('g45-b mk-opt', 'data-g45-opt="' + v + '"', v)).join('') + '</div>';
  const grid = (n, cells) => '<div class="mk-grid" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr));max-width:' + (n * 72) + 'px">' + cells + '</div>';
  function stage(kind, d) {
    if (kind === 'balloons') return '<div class="mk-field" role="img" aria-label="Imagens de balões para contar">' + d.items.map(x => '<span>' + x + '</span>').join('') + '</div>' + choices(d.options);
    if (kind === 'odd') return grid(d.size, d.items.map((x, i) => btn('mk-cell', 'data-g45-cell="' + i + '"', x, 'Quadrado ' + (i + 1) + ', ' + x)).join(''));
    if (kind === 'math') return '<p class="mk-big"><span class="g45-ltr">' + d.text + ' = ?</span></p>' + choices(d.options);
    if (kind === 'series') return '<p class="mk-big"><span class="g45-ltr">' + d.list.join(' , ') + ' , ?</span></p>' + choices(d.options);
    if (kind === 'letter') return (d.pic ? '<p class="mk-pic">' + d.pic + '</p>' : '') + '<p class="mk-big">' + d.show + '</p>' + choices(d.options);
    return grid(4, d.map((x, i) => btn('mk-cell mk-card', 'data-g45-card="' + i + '"', '?', 'Carta ' + (i + 1) + ', virada para baixo')).join(''));
  }

  /* ---------------- מחולל התרגילים ---------------- */
  const GRADES = ['A', 'Bet', 'Gimel', 'Dalet', 'H', 'e o'];
  const OPS = { add: 'Adição', sub: 'Subtração', mul: 'Multiplicação', div: 'Divisão', mix: 'Misturadas' };
  const dec = (v, k) => String(v / Math.pow(10, k));
  function exercise(r, grade, op) {
    if (op === 'mix') {
      op = pick(r, grade >= 6 ? ['add', 'sub', 'mul', 'div', 'order'] : ['add', 'sub', 'mul', 'div']);
    }
    let a, b, q;
    if (op === 'order') {
      a = int(r, 2, 30); b = int(r, 2, 9); const c = int(r, 2, 9);
      if (r() < 0.5) return { text: a + ' + ' + b + ' × ' + c, answer: String(a + b * c) };
      return { text: '(' + a + ' + ' + b + ') × ' + c, answer: String((a + b) * c) };
    }
    if (op === 'add' || op === 'sub') {
      const k = grade === 6 ? 2 : grade === 5 ? 1 : 0;
      const max = [20, 100, 1000, 10000, 10000, 100000][grade - 1];
      const min = [1, 5, 20, 100, 100, 1000][grade - 1];
      if (op === 'add') { a = int(r, min, max - min); b = int(r, min, max - a); return { text: dec(a, k) + ' + ' + dec(b, k), answer: dec(a + b, k) }; }
      a = int(r, min * 2, max); b = int(r, min, a - min);
      return { text: dec(a, k) + ' − ' + dec(b, k), answer: dec(a - b, k) };
    }
    if (grade === 1) { a = pick(r, [2, 5, 10]); b = int(r, 1, 5); if (op === 'mul') return { text: b + ' × ' + a, answer: String(a * b) }; a = 2; return { text: (a * b) + ' : ' + a, answer: String(b) }; }
    if (grade === 2) { a = pick(r, [2, 3, 4, 5, 10]); b = int(r, 1, 10); }
    else if (grade === 3) { a = int(r, 2, 10); b = int(r, 2, 10); }
    else if (grade === 4) { a = int(r, 2, 9); b = int(r, 12, 99); }
    else if (grade === 5) { a = int(r, 11, 25); b = int(r, 11, 99); }
    else {
      if (op === 'mul') { a = int(r, 3, 25); b = int(r, 11, 99); return { text: dec(b, 1) + ' × ' + a, answer: dec(a * b, 1) }; }
      a = int(r, 12, 48); b = int(r, 15, 250);
    }
    q = a * b;
    if (op === 'mul') return { text: b + ' × ' + a, answer: String(q) };
    return { text: q + ' : ' + a, answer: String(b) };
  }
  function sheet(seed, grade, op, count) {
    const r = rng(seed);
    const list = [];
    const seen = {};
    let guard = 0;
    while (list.length < count) {
      const e = exercise(r, grade, op);
      if (!seen[e.text] || guard > 300) { seen[e.text] = 1; list.push(e); }
      guard++;
    }
    return list;
  }
  function title(grade, op) { return 'Exercícios de matemática para o ano ' + GRADES[grade - 1] + '\u05F3: ' + OPS[op]; }
  function sheetHtml(list, grade, op) {
    return '<h3>' + title(grade, op) + '</h3><p class="tg-name">Nome: ______________ Data: ________</p><ol class="tg-list">' +
      list.map((e, i) => '<li><span class="g45-ltr">' + e.text + ' =</span> <input class="tg-in" type="text" inputmode="decimal" autocomplete="off" data-g45-ans="' + i + '" aria-label="Resposta do exercício ' + (i + 1) + '"><b class="tg-mark" aria-hidden="true"></b></li>').join('') + '</ol>';
  }
  function answersHtml(list) {
    return '<h3>Folha de respostas</h3><ol class="tg-list tg-key">' + list.map(e => '<li><span class="g45-ltr">' + e.text + ' = ' + e.answer + '</span></li>').join('') + '</ol>';
  }
  function hundred(empty) {
    let h = '<h3>Tabela de 1 a 100</h3><table class="tg-100"><tbody>';
    for (let row = 0; row < 10; row++) {
      h += '<tr>';
      for (let col = 1; col <= 10; col++) {
        const n = row * 10 + col;
        h += '<td>' + (empty && n % 11 !== 1 ? '' : n) + '</td>';
      }
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }
  function check(given, answer) {
    const s = String(given).trim().replace(',', '.');
    if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return false;
    return Math.abs(Number(s) - Number(answer)) < 1e-9;
  }

  const api = { rng: rng, GAMES: GAMES, stage: stage, exercise: exercise, sheet: sheet, sheetHtml: sheetHtml, answersHtml: answersHtml, hundred: hundred, check: check, title: title };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  if (!root.document) return;
  const doc = root.document;
  const q = (el, s) => el.querySelector(s);
  const all = (el, s) => Array.prototype.slice.call(el.querySelectorAll(s));

  function games(el) {
    const view = q(el, '[data-g45-stage]');
    const msg = q(el, '[data-g45-msg]');
    const score = q(el, '[data-g45-score]');
    const rand = rng(Date.now());
    let kind = 'balloons', level = 0, data, points = 0, open = [], found = 0, tries = 0, done = false, timer = 0;

    function show() {
      clearTimeout(timer);
      data = GAMES[kind].make(rand, level);
      open = []; found = 0; tries = 0; done = false;
      view.innerHTML = stage(kind, data);
      q(el, '[data-g45-q]').textContent = GAMES[kind].q;
      msg.textContent = 'Boa sorte!';
    }
    function win(text) {
      done = true;
      points++;
      score.textContent = points;
      msg.textContent = text;
    }
    function answer(ok, target) {
      if (done) return;
      if (!ok) { msg.textContent = 'Quase. Tente de novo.'; target.disabled = true; return; }
      target.classList.add('mk-good');
      win('Muito bem!' + (kind === 'series' ? ' ' + data.rule + '.' : kind === 'letter' && data.word ? ' A palavra: ' + data.word + '.' : ''));
      timer = setTimeout(show, 1600);
    }
    function flip(card) {
      const i = Number(card.getAttribute('data-g45-card'));
      if (done || open.length === 2 || card.classList.contains('mk-open')) return;
      card.textContent = data[i];
      card.classList.add('mk-open');
      card.setAttribute('aria-label', 'Carta ' + (i + 1) + ', ' + data[i]);
      open.push(card);
      if (open.length < 2) return;
      tries++;
      if (open[0].textContent === open[1].textContent) {
        open.forEach(c => c.classList.add('mk-good'));
        open = [];
        found++;
        msg.textContent = 'Um par!';
        if (found * 2 === data.length) win('Muito bem! Você encontrou todos os pares. Tentativas: ' + tries + '.');
      } else {
        msg.textContent = 'Não é um par. Lembre-se de onde elas estão.';
        timer = setTimeout(() => {
          open.forEach(c => {
            c.textContent = '?';
            c.classList.remove('mk-open');
            c.setAttribute('aria-label', 'Carta ' + (Number(c.getAttribute('data-g45-card')) + 1) + ', virada para baixo');
          });
          open = [];
        }, 900);
      }
    }
    el.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-g45-game')) {
        kind = t.getAttribute('data-g45-game');
        all(el, '[data-g45-game]').forEach(b => b.setAttribute('aria-pressed', String(b === t)));
        show();
      } else if (t.hasAttribute('data-g45-level')) {
        level = Number(t.getAttribute('data-g45-level'));
        all(el, '[data-g45-level]').forEach(b => b.setAttribute('aria-pressed', String(b === t)));
        show();
      } else if (t.hasAttribute('data-g45-new')) show();
      else if (t.hasAttribute('data-g45-card')) flip(t);
      else if (t.hasAttribute('data-g45-cell')) answer(Number(t.getAttribute('data-g45-cell')) === data.answer, t);
      else if (t.hasAttribute('data-g45-opt')) answer(t.getAttribute('data-g45-opt') === String(data.answer), t);
    });
    show();
  }

  function worksheet(el) {
    const view = q(el, '[data-g45-sheet]');
    const key = q(el, '[data-g45-key]');
    const chart = q(el, '[data-g45-chart]');
    const msg = q(el, '[data-g45-msg]');
    const get = n => q(el, '[data-g45-' + n + ']');
    let seed = Number(view.getAttribute('data-g45-seed')) || 1;
    let list, printChart = false;

    function make() {
      const grade = Number(get('grade').value), op = get('op').value, count = Number(get('count').value);
      list = sheet(seed, grade, op, count);
      view.innerHTML = sheetHtml(list, grade, op);
      key.innerHTML = answersHtml(list);
      msg.textContent = 'Nova folha pronta: ' + count + ' exercícios.';
    }
    /* ה-HTML שבטעינה נבנה מאותו קוד ואותו זרע, כך שהתשובות תואמות בלי לבנות מחדש */
    list = sheet(seed, Number(get('grade').value), get('op').value, Number(get('count').value));
    view.innerHTML = sheetHtml(list, Number(get('grade').value), get('op').value);
    key.innerHTML = answersHtml(list);

    ['grade', 'op', 'count'].forEach(n => get(n).addEventListener('change', () => { seed = (Date.now() % 1000000) + 1; make(); }));
    get('new').addEventListener('click', () => { seed = (Date.now() % 1000000) + 1; make(); });
    get('check').addEventListener('click', () => {
      let good = 0, filled = 0;
      all(view, '[data-g45-ans]').forEach(inp => {
        const i = Number(inp.getAttribute('data-g45-ans'));
        const mark = inp.nextElementSibling;
        if (!inp.value.trim()) { mark.textContent = ''; return; }
        filled++;
        const ok = check(inp.value, list[i].answer);
        if (ok) good++;
        mark.textContent = ok ? '✓' : '✗';
        mark.className = 'tg-mark ' + (ok ? 'tg-ok' : 'tg-no');
        inp.setAttribute('aria-label', 'Resposta do exercício ' + (i + 1) + (ok ? ', correta' : ', incorreta'));
      });
      msg.textContent = filled ? 'Respostas corretas: ' + good + ' de ' + filled + ' que você preencheu (em uma folha de ' + list.length + ').' : 'Você ainda não preencheu nenhuma resposta.';
    });
    get('show').addEventListener('click', e => {
      key.hidden = !key.hidden;
      e.currentTarget.setAttribute('aria-pressed', String(!key.hidden));
    });
    get('empty').addEventListener('change', () => { chart.innerHTML = hundred(get('empty').checked); });

    function clean() {
      const old = doc.getElementById('g45-printroot');
      if (old) old.remove();
      doc.documentElement.classList.remove('g45-printing');
    }
    function prepare() {
      clean();
      const box = doc.createElement('div');
      box.id = 'g45-printroot';
      box.className = 'g45';
      box.dir = 'rtl';
      if (printChart) box.innerHTML = chart.innerHTML;
      else {
        const copy = view.cloneNode(true);
        all(copy, 'input').forEach(i => { const s = doc.createElement('span'); s.className = 'tg-line'; i.replaceWith(s); });
        all(copy, '.tg-mark').forEach(m => m.remove());
        box.innerHTML = copy.innerHTML + (get('withkey').checked ? '<div class="tg-break">' + key.innerHTML + '</div>' : '');
      }
      doc.body.appendChild(box);
      doc.documentElement.classList.add('g45-printing');
    }
    root.addEventListener('beforeprint', prepare);
    root.addEventListener('afterprint', () => { printChart = false; clean(); });
    get('print').addEventListener('click', () => { printChart = false; prepare(); root.print(); });
    get('print100').addEventListener('click', () => { printChart = true; prepare(); root.print(); });
  }

  all(doc, '[data-g45="mk"]').forEach(games);
  all(doc, '[data-g45="tg"]').forEach(worksheet);
})(typeof window !== 'undefined' ? window : globalThis);
