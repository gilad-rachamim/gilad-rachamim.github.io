/* גל 47, קבוצה a: חידות גפרורים וחידות בציורים. */
(function (root) {
  'use strict';

  /* ========== 1. מנוע הגפרורים ========== */
  var DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  var OPS = { '-': 'm', '+': 'mv', '=': 'mt' };

  function eqSet(s) {
    var out = [];
    s.split('').forEach(function (c, i) {
      (/\d/.test(c) ? DIGITS[+c] : OPS[c]).split('').forEach(function (x) { out.push(i + x); });
    });
    return out;
  }
  function eqSlots(s) {
    var out = [];
    s.split('').forEach(function (c, i) {
      (/\d/.test(c) ? 'abcdefg' : 'tmv').split('').forEach(function (x) { out.push(i + x); });
    });
    return out;
  }
  function sortStr(s) { return s.split('').sort().join(''); }
  function eqRead(p, set) {
    var out = '';
    for (var i = 0; i < p.s.length; i++) {
      var got = '';
      set.forEach(function (x) { if (parseInt(x, 10) === i) got += x.slice(-1); });
      got = sortStr(got);
      var found = null;
      if (/\d/.test(p.s.charAt(i))) {
        for (var d = 0; d < 10; d++) if (sortStr(DIGITS[d]) === got) found = String(d);
      } else {
        Object.keys(OPS).forEach(function (o) { if (sortStr(OPS[o]) === got) found = o; });
      }
      if (found === null) return null;
      out += found;
    }
    return out;
  }
  function side(s) {
    if (!/^\d+([+-]\d+)*$/.test(s) || /(^|[+-])0\d/.test(s)) return null;
    return s.match(/[+-]?\d+/g).reduce(function (a, b) { return a + Number(b); }, 0);
  }
  function eqTrue(e) {
    if (!e || e.split('=').length !== 2) return false;
    var l = side(e.split('=')[0]), r = side(e.split('=')[1]);
    return l !== null && l === r;
  }

  function sqEdges(cells) {
    var out = [];
    cells.forEach(function (c) {
      var x = c[0], y = c[1];
      ['h' + x + ',' + y, 'h' + x + ',' + (y + 1), 'v' + x + ',' + y, 'v' + (x + 1) + ',' + y].forEach(function (e) {
        if (out.indexOf(e) < 0) out.push(e);
      });
    });
    return out;
  }
  function triShape(i, j, s, up) {
    var e = [];
    for (var k = 0; k < s; k++) {
      e.push('r' + (i + k) + ',' + (j + s - 1 - k));
      if (up) e.push('h' + (i + k) + ',' + j, 'l' + i + ',' + (j + k));
      else e.push('h' + (i + k) + ',' + (j + s), 'l' + (i + s) + ',' + (j + k));
    }
    return e;
  }
  function triEdges(list) {
    var out = [];
    list.forEach(function (t) {
      triShape(t[0], t[1], 1, t[2]).forEach(function (e) { if (out.indexOf(e) < 0) out.push(e); });
    });
    return out;
  }
  var CACHE = {};
  function candidates(kind) {
    if (CACHE[kind]) return CACHE[kind];
    var res = [], s, x, y, u, k, e;
    for (s = 1; s <= 5; s++) for (x = -3; x < 7; x++) for (y = -2; y < 6; y++) {
      if (kind === 'sq') {
        e = [];
        for (k = 0; k < s; k++) e.push('h' + (x + k) + ',' + y, 'h' + (x + k) + ',' + (y + s), 'v' + x + ',' + (y + k), 'v' + (x + s) + ',' + (y + k));
        res.push(e);
      } else {
        for (u = 0; u < 2; u++) res.push(triShape(x, y, s, u));
      }
    }
    CACHE[kind] = res;
    return res;
  }
  function figures(kind, has) {
    return candidates(kind).filter(function (e) { return e.every(has); });
  }
  function inspect(p, set) {
    var map = {};
    set.forEach(function (x) { map[x] = 1; });
    var figs = figures(p.t, function (x) { return map[x] === 1; });
    var used = {};
    figs.forEach(function (f) { f.forEach(function (x) { used[x] = 1; }); });
    return { n: figs.length, loose: set.filter(function (x) { return !used[x]; }).length };
  }

  function startSet(p) { return p.t === 'eq' ? eqSet(p.s) : p.edges.slice(); }
  function slots(p) {
    if (p.t === 'eq') return eqSlots(p.s);
    if (p.mode === 'remove') return p.edges.slice();
    var xs = [], ys = [], out = [], x, y;
    p.edges.forEach(function (e) {
      var c = e.slice(1).split(',');
      xs.push(+c[0]); ys.push(+c[1]);
    });
    var x0 = Math.min.apply(null, xs) - 1, x1 = Math.max.apply(null, xs) + 1;
    var y0 = Math.min.apply(null, ys) - 1, y1 = Math.max.apply(null, ys) + 1;
    for (x = x0; x <= x1; x++) for (y = y0; y <= y1; y++) {
      if (x < x1) out.push('h' + x + ',' + y);
      if (y < y1) out.push('v' + x + ',' + y);
    }
    return out;
  }
  function moved(p, set) {
    var start = startSet(p);
    var gone = start.filter(function (x) { return set.indexOf(x) < 0; }).length;
    var added = set.filter(function (x) { return start.indexOf(x) < 0; }).length;
    return { gone: gone, added: added };
  }
  function check(p, set) {
    var m = moved(p, set);
    if (m.gone !== p.k || m.added !== (p.mode === 'remove' ? 0 : p.k)) return { ok: false, why: 'count' };
    if (p.t === 'eq') {
      var e = eqRead(p, set);
      if (e === null) return { ok: false, why: 'sign' };
      return { ok: eqTrue(e), why: 'false', eq: e };
    }
    var r = inspect(p, set);
    if (r.loose) return { ok: false, why: 'loose', n: r.n };
    return { ok: r.n === p.n, why: 'n', n: r.n };
  }
  function combos(a, k, from) {
    if (k === 0) return [[]];
    var out = [];
    for (var i = from || 0; i <= a.length - k; i++) {
      var rest = combos(a, k - 1, i + 1);
      for (var j = 0; j < rest.length; j++) out.push([a[i]].concat(rest[j]));
    }
    return out;
  }
  function solve(p) {
    var start = startSet(p);
    var free = slots(p).filter(function (x) { return start.indexOf(x) < 0; });
    var outs = combos(start, p.k), ins = p.mode === 'remove' ? [[]] : combos(free, p.k);
    for (var i = 0; i < outs.length; i++) {
      var base = start.filter(function (x) { return outs[i].indexOf(x) < 0; });
      for (var j = 0; j < ins.length; j++) {
        var set = base.concat(ins[j]);
        if (check(p, set).ok) return set;
      }
    }
    return null;
  }

  function cells(w, h) {
    var out = [];
    for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) out.push([x, y]);
    return out;
  }
  function eq(s, k, level) { return { t: 'eq', s: s, k: k, mode: 'move', level: level }; }
  function sh(t, edges, mode, k, n, name, level) { return { t: t, edges: edges, mode: mode, k: k, n: n, name: name, level: level }; }
  var PLUS = sqEdges([[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]);
  var TRI9 = triEdges([[0, 0, 1], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]]);
  var PUZZLES = [
    eq('3+2=6', 1, 'Fácil'),
    eq('6+9=9', 1, 'Fácil'),
    sh('sq', sqEdges(cells(2, 2)), 'remove', 2, 2, 'Janela de quatro casas', 'Fácil'),
    eq('8-3=9', 1, 'Fácil'),
    eq('9-2=8', 1, 'Fácil'),
    sh('sq', sqEdges([[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]]), 'move', 1, 6, 'A ponte', 'Médio'),
    eq('6-4=9', 1, 'Médio'),
    sh('tri', triEdges([[0, 0, 1], [0, 0, 0], [1, 0, 1], [1, 0, 0], [2, 0, 1]]), 'remove', 3, 3, 'A faixa de triângulos', 'Médio'),
    sh('sq', sqEdges(cells(3, 2)), 'remove', 3, 2, 'Retângulo de seis casas', 'Médio'),
    eq('2-3=5', 2, 'Médio'),
    sh('sq', PLUS, 'move', 2, 4, 'A cruz', 'Médio'),
    sh('tri', triEdges([[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [1, 1, 1]]), 'remove', 3, 3, 'O hexágono', 'Médio'),
    eq('1-2=2', 2, 'Difícil'),
    sh('sq', sqEdges(cells(3, 3)), 'remove', 4, 5, 'Grade de nove casas', 'Difícil'),
    eq('4-9=2', 2, 'Difícil'),
    sh('sq', sqEdges([[0, 0], [1, 0], [2, 0], [1, 1]]), 'move', 2, 4, 'O martelo', 'Difícil'),
    sh('tri', TRI9, 'remove', 4, 4, 'O grande triângulo', 'Difícil'),
    eq('7+8=4', 2, 'Difícil')
  ];

  function task(p) {
    var m = p.k === 1 ? 'um palito' : p.k + ' palitos';
    if (p.t === 'eq') return 'Mova ' + m + ' para que a conta fique correta';
    return (p.mode === 'remove' ? 'Remova ' : 'Mova ') + m + ' para que fiquem exatamente ' + p.n + ' ' + (p.t === 'sq' ? 'cuadrados' : 'triángulos');
  }

  /* ========== 2. חידות בציורים: ציור|תשובה|רמז|תשובות נוספות ========== */
  var CATS = [['words', 'Expressões'], ['tanach', 'Histórias do Tanach'], ['moed', 'Festas e datas'], ['pitgam', 'Expressões e provérbios']];
  var R = {
    words: [
      '🏠📚|escola|sai de manhã com uma mochila|colégio', '🏠🤒|hospital|ali trabalham médicos e enfermeiras', '☀️👓|óculos de sol|protegem os olhos no verão|lentes de sol|óculos escuros',
      '🌧️🧥|impermeável|veste-se quando chove|capa de chuva', '🐎🌊|cavalo-marinho|peixe pequeno cuja cabeça lembra um animal de fazenda|hipocampo|cavalo do mar', '⭐🌊|estrela-do-mar|vive no fundo e tem braços',
      '🦷🖌️|escova de dentes|de manhã e à noite|escova dental', '🍯🌙|lua de mel|o primeiro mês depois do casamento', '✈️🏟️|aeroporto|de lá decolam os aviões|aeródromo',
      '🚦🚶|faixa de pedestres|listras brancas na rua|faixa de segurança|travessia de pedestres', '📮📦|caixa de correio|ali espera a correspondência|caixa de correspondência|caixa de cartas', '🧊📦|geladeira|móvel para guardar os alimentos frios|refrigerador|frigorífico',
      '🕰️🏖️|ampulheta|uns grãos medem ali o tempo', '🔑🎹|clave de sol|sinal no início da pauta|chave de sol'
    ],
    tanach: [
      '🌧️🚢🐘🐘🌈|arca de Noé|entraram de dois em dois|Noé e o dilúvio|o dilúvio', '🧱🗼🗣️|torre de Babel|de repente ninguém entendia o próximo', '🧥🌈👦|túnica de cores|presente de um pai que despertou inveja|túnica de José|José|túnica multicolorida',
      '🪜👼😴|sonho de Jacó|seu topo chega ao céu|escada de Jacó', '🧺👶🌊|Moisés no cesto|um cestinho entre os juncos|Moisés salvo das águas|Moisés no cesto', '🔥🌿👞|a sarça ardente|tira as sandálias dos pés|sarça ardente|sarça',
      '🌊↔️🚶|a travessia do mar Vermelho|caminharam em seco pelo meio do mar|mar Vermelho|abertura do mar Vermelho', '⛰️⚡📜📜|a entrega da Torá|trovões e relâmpagos sobre a montanha|monte Sinai|Torá no Sinai', '📯🧱💥|as muralhas de Jericó|caíram depois de sete dias|Jericó',
      '🧒🪨🗿|Davi e Golias|um pequeno diante de um gigante', '🌊👨🐋|Jonas e a baleia|três dias nas entranhas|o profeta Jonas|Jonas', '🦁🦁🙏|Daniel na cova dos leões|uma noite na cova, e saiu são e salvo|cova dos leões|Daniel',
      '☀️✋⚔️|o sol para em Gibeão|Josué pediu que o dia não terminasse|sol em Gibeão|o sol para'
    ],
    moed: [
      '🍎🍯📯|Rosh Hashaná|início do mês de Tishrei', '🌿🍋🛖|Sucot|senta-se sob um teto de ramos|Sukot', '🕎🫒🍩|Chanucá|oito noites|Chanucá|Chanucah', '🎭📜🎁|Purim|envio de iguarias',
      '🫓🍷🪑|Pessach|a noite do Sêder|noite do Sêder', '🌳🌰🍇|Tu BiShvat|o ano novo das árvores', '🌾🧀⛰️|Shavuot|a festa das primícias', '🕯️🕯️🍞🍷|Shabat|uma vez por semana|santo Shabat|sábado',
      '⚖️🤍🙏|Yom Kipur|jejum e oração|Dia do Perdão|Kipur', '🔥🏹🌳|Lag BaÔmer|fogueiras de alegria', '🌙🆕📅|Rosh Chôdesh|a lua se renova', '📜💃🚩|Simchat Torá|as rodas com a Torá'
    ],
    pitgam: [
      '💔❤️|coração partido|o que sente quem está muito decepcionado', '🥇❤️|coração de ouro|diz-se de uma pessoa generosa', '🪨❤️|coração de pedra|alguém que nada comove',
      '🐺🐑🧥|um lobo em pele de ovelha|perigoso, mas de aparência inocente|lobo em pele de cordeiro|lobo disfarçado de cordeiro', '🐘🏺🏪|um elefante em uma loja de cristais|que empurra e quebra sem querer|elefante em loja de porcelana', '💧💧🪨|a gota fura a pedra|a constância vence o mais duro|gota a gota fura a pedra',
      '🐜👀🦥|vai ver a formiga, preguiçoso|livro de Provérbios|olha a formiga, preguiçoso', '🍎⬇️🌳|a maçã não cai longe da árvore|os filhos se parecem com os pais|tal pai, tal filho',
      '🐦✋🌳🐦🐦|mais vale um pássaro na mão do que cem voando|melhor pouco, mas seguro|mais vale um pássaro na mão|mais vale um pássaro na mão do que cem voando', '🐝🍯🌵|nem o seu mel nem o seu ferrão|abrir mão do bom para evitar o ruim',
      '🌊💧|uma gota no mar|uma quantia ínfima diante da necessidade|gota d\'água no mar', '⏰🥇|quem chega primeiro, é servido primeiro|quem chega antes dos outros|a Deus ajuda quem cedo madruga', '🧱👂👂|as paredes ouvem|cuidado, alguém pode estar escutando|as paredes têm ouvidos',
      '🐟🐟🚫🗣️|mudo como um peixe|não diz nem uma palavra'
    ]
  };
  var RIDDLES = [];
  CATS.forEach(function (c) {
    R[c[0]].forEach(function (line, i) {
      var x = line.split('|');
      RIDDLES.push({ id: c[0] + i, cat: c[0], pic: x[0], a: x[1], hint: x[2], alt: x.slice(3) });
    });
  });
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019'-]/g, ' ').replace(/[^a-z0-9\s]/g, '').trim().replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '');
  }
  function right(r, guess) {
    var g = norm(guess);
    return g !== '' && [r.a].concat(r.alt).some(function (x) { return norm(x) === g; });
  }

  var API = { PUZZLES: PUZZLES, RIDDLES: RIDDLES, CATS: CATS, task: task, check: check, solve: solve, startSet: startSet, slots: slots, inspect: inspect, eqRead: eqRead, right: right };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  /* ========== 3. ממשק ========== */
  function load(key) { try { return JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(key, v) { try { root.localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* בלי שמירה */ } }

  function line(p, id) {
    var i, c, x, y;
    if (p.t === 'eq') {
      i = parseInt(id, 10); c = id.slice(-1);
      var seg = /\d/.test(p.s.charAt(i))
        ? { a: [0, 0, 50, 0], b: [50, 0, 50, 50], c: [50, 50, 50, 100], d: [0, 100, 50, 100], e: [0, 50, 0, 100], f: [0, 0, 0, 50], g: [0, 50, 50, 50] }[c]
        : { t: [0, 24, 50, 24], m: [0, 52, 50, 52], v: [25, 27, 25, 77] }[c];
      return [seg[0] + i * 75, seg[1], seg[2] + i * 75, seg[3]];
    }
    var xy = id.slice(1).split(',');
    x = +xy[0]; y = +xy[1];
    if (p.t === 'sq') {
      return id.charAt(0) === 'h' ? [x * 70, y * 70, (x + 1) * 70, y * 70] : [x * 70, y * 70, x * 70, (y + 1) * 70];
    }
    function pt(a, b) { return [(a + b / 2) * 90, -b * 78]; }
    var ends = id.charAt(0) === 'h' ? [pt(x, y), pt(x + 1, y)] : id.charAt(0) === 'l' ? [pt(x, y), pt(x, y + 1)] : [pt(x + 1, y), pt(x, y + 1)];
    return ends[0].concat(ends[1]);
  }

  function initMatches(box) {
    var key = 'g47a-gafr', st = load(key);
    st.done = st.done || {};
    var cur = Math.min(st.cur || 0, PUZZLES.length - 1), set, sel, shown;
    var q = function (s) { return box.querySelector(s); };
    var svg = q('[data-g47-board]'), msg = q('[data-g47-msg]');

    function count() {
      var p = PUZZLES[cur], m = moved(p, set);
      q('[data-g47-count]').textContent = (p.mode === 'remove' ? 'Removidos: ' : 'Movidos: ') + m.gone + ' de ' + p.k;
      q('[data-g47-score]').textContent = 'Resolvidos: ' + Object.keys(st.done).length + ' de ' + PUZZLES.length;
    }
    function draw() {
      var p = PUZZLES[cur], start = startSet(p), all = slots(p), pts = [];
      all.forEach(function (id) { var l = line(p, id); pts.push([l[0], l[1]], [l[2], l[3]]); });
      var xs = pts.map(function (a) { return a[0]; }), ys = pts.map(function (a) { return a[1]; });
      var x0 = Math.min.apply(null, xs) - 14, y0 = Math.min.apply(null, ys) - 14;
      var w = Math.max.apply(null, xs) + 14 - x0, h = Math.max.apply(null, ys) + 14 - y0;
      svg.setAttribute('viewBox', x0 + ' ' + y0 + ' ' + w + ' ' + h);
      svg.style.maxWidth = Math.round(w * 1.3) + 'px';
      var ghosts = '', sticks = '';
      all.forEach(function (id) {
        var l = line(p, id), on = set.indexOf(id) >= 0;
        var dx = (l[2] - l[0]) * 0.09, dy = (l[3] - l[1]) * 0.09;
        var a = 'x1="' + (l[0] + dx) + '" y1="' + (l[1] + dy) + '" x2="' + (l[2] - dx) + '" y2="' + (l[3] - dy) + '"';
        var hit = '<line x1="' + (l[0] + dx * 2) + '" y1="' + (l[1] + dy * 2) + '" x2="' + (l[2] - dx * 2) + '" y2="' + (l[3] - dy * 2) + '" stroke="transparent" stroke-width="22" stroke-linecap="round"/>';
        var label = on ? 'fósforo' : 'lugar livre';
        var g = '<g class="gm' + (on ? ' gm-on' : ' gm-off') + (id === sel ? ' gm-sel' : '') + (on && start.indexOf(id) < 0 ? ' gm-new' : '') +
          '" data-id="' + id + '" role="button" tabindex="0" aria-label="' + label + '" aria-pressed="' + (id === sel) + '">';
        if (on) sticks += g + '<line class="gm-stick" ' + a + '/><circle class="gm-head" cx="' + (l[2] - dx) + '" cy="' + (l[3] - dy) + '" r="6.5"/>' + hit + '</g>';
        else ghosts += g + '<line class="gm-ghost" ' + a + '/>' + hit + '</g>';
      });
      svg.innerHTML = ghosts + sticks;
      count();
    }
    function open(i) {
      cur = (i + PUZZLES.length) % PUZZLES.length;
      var p = PUZZLES[cur];
      set = startSet(p); sel = null; shown = false;
      st.cur = cur; save(key, st);
      q('[data-g47-num]').textContent = 'Enigma ' + (cur + 1) + ' de ' + PUZZLES.length + ' · ' + p.level + (p.name ? ' · ' + p.name : '') + (st.done[cur] ? ' · resolvido ✓' : '');
      q('[data-g47-task]').textContent = task(p);
      q('[data-g47-pick]').value = String(cur);
      msg.textContent = p.mode === 'remove' ? 'Toque em um palito para removê-lo.' : 'Toque em um palito para pegá-lo e depois em um lugar livre.';
      draw();
    }
    function verify(forced) {
      var p = PUZZLES[cur], r = check(p, set);
      if (r.ok) {
        st.done[cur] = 1; save(key, st);
        msg.textContent = 'Muito bem! ' + (p.t === 'eq' ? 'Resultado: \u2066' + r.eq.split('').join(' ') + '\u2069' : 'Ficam exatamente ' + p.n) + '. Toque em «Próximo enigma».';
      } else if (r.why === 'count') {
        if (forced) msg.textContent = 'Ainda não: é preciso mudar exatamente ' + p.k + '.';
      } else if (r.why === 'sign') msg.textContent = 'Aqui há uma forma que não é nem número nem sinal. Tente outro lugar.';
      else if (r.why === 'false') msg.textContent = 'A igualdade \u2066' + r.eq + '\u2069 ainda não está correta. Tente novamente.';
      else if (r.why === 'loose') msg.textContent = 'Sobra um palito fora de uma figura completa. Tente novamente.';
      else msg.textContent = 'Agora há ' + r.n + ' e são necessários ' + p.n + '. Tente novamente.';
      count();
    }
    function tap(id) {
      var p = PUZZLES[cur];
      if (shown) return;
      var on = set.indexOf(id) >= 0;
      if (p.mode === 'remove') {
        if (on) {
          if (moved(p, set).gone >= p.k) { msg.textContent = 'Palitos já removidos: ' + p.k + '. Recoloque um ou toque em «Desde o início».'; return; }
          set.splice(set.indexOf(id), 1);
        } else set.push(id);
      } else if (on) {
        sel = sel === id ? null : id;
        msg.textContent = sel ? 'Você está com o palito na mão. Toque em um lugar livre.' : 'O palito voltou ao seu lugar.';
        draw(); return;
      } else {
        if (!sel) { msg.textContent = 'Primeiro toque no palito que quer mover.'; return; }
        var next = set.slice();
        next[next.indexOf(sel)] = id;
        var m = moved(p, next);
        if (m.gone > p.k) { msg.textContent = 'Máximo de movimentos permitidos: ' + p.k + '. Toque em «Desde o início» ou devolva um palito.'; return; }
        set = next; sel = null;
      }
      msg.textContent = 'Continue.';
      draw(); verify(false);
    }
    function pick(e) {
      var g = e.target.closest('g[data-id]');
      if (!g) return;
      if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
      var id = g.getAttribute('data-id');
      tap(id);
      if (e.type === 'keydown') { var n = svg.querySelector('g[data-id="' + id + '"]'); if (n) n.focus(); }
    }
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', pick);
    q('[data-g47-pick]').innerHTML = PUZZLES.map(function (p, i) { return '<option value="' + i + '">' + (i + 1) + ' · ' + p.level + '</option>'; }).join('');
    q('[data-g47-pick]').addEventListener('change', function (e) { open(+e.target.value); });
    q('[data-g47-prev]').addEventListener('click', function () { open(cur - 1); });
    q('[data-g47-next]').addEventListener('click', function () { open(cur + 1); });
    q('[data-g47-again]').addEventListener('click', function () { open(cur); });
    q('[data-g47-check]').addEventListener('click', function () { if (!shown) verify(true); });
    q('[data-g47-solve]').addEventListener('click', function () {
      var res = solve(PUZZLES[cur]);
      if (!res) return;
      set = res; sel = null; shown = true; draw();
      var p = PUZZLES[cur];
      msg.textContent = 'Esta é uma solução' + (p.t === 'eq' ? ': \u2066' + eqRead(p, set) + '\u2069' : '. Em verde: o que foi movido') + '. Toque em «Desde o início» para tentar você mesmo.';
    });
    open(cur);
  }

  function initPictures(box) {
    var key = 'g47a-tziur', st = load(key);
    st.pts = st.pts || {}; st.hint = st.hint || {};
    var q = function (s) { return box.querySelector(s); };
    var cat = 'all', list = RIDDLES, cur = 0;
    var msg = q('[data-g47-msg]'), input = q('[data-g47-guess]');

    function score() {
      var total = 0, n = 0;
      Object.keys(st.pts).forEach(function (k) { total += st.pts[k]; if (st.pts[k]) n++; });
      q('[data-g47-score]').textContent = 'Pontuação: ' + total + ' · resolvidos: ' + n + ' de ' + RIDDLES.length;
    }
    function show(i) {
      cur = (i + list.length) % list.length;
      var r = list[cur], name = CATS.filter(function (c) { return c[0] === r.cat; })[0][1];
      q('[data-g47-num]').textContent = name + ' · enigma ' + (cur + 1) + ' de ' + list.length;
      q('[data-g47-pic]').textContent = r.pic;
      q('[data-g47-words]').textContent = 'Resposta de ' + (r.a.split(' ').length === 1 ? 'uma palavra' : r.a.split(' ').length + ' palavras');
      input.value = '';
      msg.textContent = st.pts[r.id] > 0 ? 'Já resolvido: ' + r.a : st.pts[r.id] === 0 ? 'Resposta: ' + r.a : 'O que a imagem esconde?';
      score();
    }
    q('[data-g47-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      var r = list[cur];
      if (right(r, input.value)) {
        if (st.pts[r.id] === undefined) { st.pts[r.id] = st.hint[r.id] ? 5 : 10; save(key, st); }
        msg.textContent = 'Excelente! ' + r.a + '. Toque em «Próximo».';
        score();
      } else msg.textContent = input.value.trim() ? 'Não é isso. Tente novamente ou peça uma dica.' : 'Digite uma resposta.';
    });
    q('[data-g47-hint]').addEventListener('click', function () {
      var r = list[cur];
      st.hint[r.id] = 1; save(key, st);
      msg.textContent = 'Dica: ' + r.hint;
    });
    q('[data-g47-reveal]').addEventListener('click', function () {
      var r = list[cur];
      if (st.pts[r.id] === undefined) { st.pts[r.id] = 0; save(key, st); }
      msg.textContent = 'Resposta: ' + r.a;
      score();
    });
    q('[data-g47-prev]').addEventListener('click', function () { show(cur - 1); });
    q('[data-g47-next]').addEventListener('click', function () { show(cur + 1); });
    q('[data-g47-cat]').addEventListener('change', function (e) {
      cat = e.target.value;
      list = cat === 'all' ? RIDDLES : RIDDLES.filter(function (r) { return r.cat === cat; });
      show(0);
    });
    q('[data-g47-zero]').addEventListener('click', function () {
      st.pts = {}; st.hint = {}; save(key, st); show(0);
    });
    show(0);
  }

  var doc = root.document;
  var m = doc.querySelector('[data-g47="matches"]'), t = doc.querySelector('[data-g47="pictures"]');
  if (m) initMatches(m);
  if (t) initPictures(t);
})(typeof window !== 'undefined' ? window : this);
