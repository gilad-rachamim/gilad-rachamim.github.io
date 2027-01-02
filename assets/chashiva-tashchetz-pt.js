// תשחצים (תשבץ היגיון) – /kelim/chashiva/tashchetz/
// כל ההגדרות נכתבו במיוחד לאתר. לכל הגדרה: התשובה, סוג החידה, והסבר שמופיע אחרי הפתרון.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_tash', G = 'tash';
  function $(id) { return document.getElementById(id); }
  if (!$('ts-grid')) return;

  // [תשובה, הגדרה, סוג, הסבר]
  var POOL = [
    ['sol', 'Brilha de dia, e na sinagoga cuida dos sidurim', 'Dupla definição', 'Duas definições para a mesma palavra hebraica, shemesh: o sol no céu, e o shamash (zelador) de uma sinagoga.'],
    ['lua', 'Um cheiro embaralhado (reiach) brilha à noite', 'Anagrama', '"Embaralhado" = reorganizar as letras. As letras hebraicas R-Y-CH em outra ordem formam Y-R-CH (yareach, lua).'],
    ['levanah', 'Brilha à noite, e com ela você constrói uma parede', 'Dupla definição', 'Levanah é a lua, e leveinah também é um tijolo de construção.'],
    ['água', 'Você bebe, e ele se lê nos dois sentidos', 'Palíndromo', 'A palavra hebraica mayim (água), M-Y-M, se lê igual da direita para a esquerda e da esquerda para a direita.'],
    ['abba', 'Um pai que também se lê nos dois sentidos', 'Palíndromo', 'A-B-A (abba, pai) se lê igual nos dois sentidos.'],
    ['livro', 'Na biblioteca fica na prateleira, e na barbearia está com a tesoura', 'Dupla definição', 'Sefer, um livro para ler, e sapar, o barbeiro que corta o cabelo. As mesmas letras hebraicas.'],
    ['Rei', 'Todos (kulam, na grafia abreviada) voltam ao contrário e sobem ao trono', 'Inversão', '"Kulam" (todos) na grafia hebraica abreviada é K-L-M. Leia de trás para frente: M-L-K, que significa melech (rei).'],
    ['regel', 'Você sobe a Jerusalém por causa dele, e anda sobre ele', 'Dupla definição', 'Aliyá la-regel (peregrinação) nas três festas de peregrinação, e também o regel (pé) sobre o qual você anda.'],
    ['chalá', 'Pão de Shabat, e também se sentiu mal', 'Dupla definição', 'Chalá para Shabat, e "chalah" = estava doente.'],
    ['Shabat', 'Retorno (shuv), e no início de tanuach (você descansará): um dia de santidade', 'Combinação', '"Shav" (voltou) + tav (a primeira letra de "tanuach") = Shabat.'],
    ['kanar', 'Como uma vela, e toca música', 'Combinação', 'Kaf (= como) + ner (vela) = kanar, alguém que toca violino.'],
    ['Chanucá', 'Acamparam (chanu) assim (koh), e acendem luz por oito dias', 'Combinação', '"Chanu" + "koh" = Chanucá. Há quem explique assim o nome da festa: eles descansaram no dia 25 de Kislev.'],
    ['degel', 'Um peixe (dag) e um lamed, tremulando no Dia da Independência', 'Combinação', 'Dag (peixe) + lamed = degel (bandeira).'],
    ['chuva', '"Gam" (também) envolve um shin, e cai do céu', 'Recipiente', 'Coloque um shin dentro de "gam": G-SH-M (geshem, chuva).'],
    ['neve', 'Um "galash" (surfou) embaralhado cai branco do céu', 'Anagrama', 'G-L-SH em outra ordem = SH-L-G (sheleg, neve). Bônus: você também pode deslizar nela.'],
    ['casa', 'Você mora nela, e também é o nome da segunda letra', 'Dupla definição', 'Um bayit (casa) para morar, e a segunda letra hebraica se chama "bet".'],
    ['elef', 'Um número com três zeros, e também a primeira letra', 'Dupla definição', 'Elef = 1.000, e alef é o nome da primeira letra hebraica.'],
    ['pomba', 'Um profeta que foi engolido, e aquele que traz uma folha de oliveira', 'Dupla definição', 'Yonah (Jonas) o profeta, engolido por um peixe, e a yonah (pomba) que voltou à arca de Noé com uma folha de oliveira.'],
    ['pão', 'Sal embaralhado (melach), e não existe refeição sem ele', 'Anagrama', 'M-L-CH em outra ordem = L-CH-M (lechem, pão).'],
    ['kesef', 'Um trono real (kes) e um pe final: é com ele que você paga', 'Combinação', 'Kes (trono real) + pe final = kesef (dinheiro).'],
    ['rosh', 'Um "she\'ar" (resto) embaralhado, sentado acima dos ombros', 'Anagrama', 'SH-A-R em outra ordem = R-A-SH (rosh, cabeça).'],
    ['ayin', 'Com ele você enxerga, e também bebe dele', 'Dupla definição', 'Um ayin (olho) para enxergar, e um ayin de água (uma fonte), como em Ein Gedi.'],
    ['chaver', 'Um "rachav" (amplo) embaralhado, sempre ao seu lado', 'Anagrama', 'R-CH-B em outra ordem = CH-B-R (chaver, amigo).'],
    ['Torá', 'Você formou fila (tor), acrescentou um hei e ganhou algo para estudar', 'Combinação', 'Tor (fila) + hei = Torá.'],
    ['mar', 'Quem (mi) anda para trás? É salgado', 'Inversão', 'Leia "mi" (quem) de trás para frente: yam (mar).'],
    ['Davi', 'Um rei, o irmão do pai, e aquece a água do chuveiro', 'Triangular', 'Rei Davi, o dod (tio) da família e o dud shemesh (aquecedor solar de água) no telhado.'],
    ['Macabeu', 'As iniciais de "Mi chamocha ba\'elim" mais o Nome de Deus: um apelido para Judá', 'Sigla', 'M-K-B-Y: Mi, chamocha, ba\'elim e o yud do Nome de Deus.'],
    ['óleo', 'Com ele acenderam a menorá, e ele não é nada magro', 'Dupla definição', 'Shemen (azeite de oliva) para a menorá, e "shamen" = gordo (não magro).'],
    ['nes', 'Um milagre, e também uma bandeira no hebraico bíblico', 'Dupla definição', 'Nes = milagre, e também "se\'u nes", que significa erguer uma bandeira.'],
    ['flor', 'Cresce no jardim, e também voou embora', 'Dupla definição', 'Uma perach (flor) no jardim, e "parach" = voou e sumiu.'],
    ['cachorro', 'Como um coração, e late', 'Combinação', 'Kaf (= como) + lev (coração) = kelev (cão).'],
    ['relâmpago', 'Relampeja na tempestade e foi à guerra com Devorá', 'Dupla definição', 'Barak (relâmpago) no céu, e Barak filho de Avinoam, que lutou ao lado da profetisa Devorá.'],
    ['caneta', 'Atacou a presa, e com ele você escreve', 'Dupla definição', '"At" = atacou (o falcão atacou a presa), e et é uma caneta para escrever.'],
    ['fogo', 'Sa (erga)! Leia ao contrário, ele queima', 'Inversão', '"Sa" (= erga) de trás para frente: esh (fogo).'],
    ['onda', 'Um log, antiga medida sem o vav, volta e arrebenta na praia', 'Inversão', 'LG (o log, medida dos tempos do Templo) de trás para frente = GL (gal, onda).'],
    ['vela', '"Ran" ao contrário, e brilha em Chanucá', 'Inversão', '"Ran" (cantou com alegria) de trás para frente = ner (vela).'],
    ['shir', 'Um "yashar" (reto) embaralhado, e o coral o canta', 'Anagrama', 'Y-SH-R em outra ordem = SH-Y-R (shir, canção).'],
    ['Coroa', 'Como "procura" e reis a usam', 'Combinação', 'Kaf (= como) + tar (= procura) = keter (coroa).'],
    ['Guarda-chuva', 'Chuva (matar), seguida do fim de "oniyah" (navio): é assim que você fica seco', 'Combinação', 'Matar (= chuva) + yah (as duas últimas letras de "oniyah") = mitriyah (guarda-chuva).'],
    ['computador', 'Um cérebro (em grafia curta) que voltou para casa, e trabalha olhando para uma tela', 'Combinação', 'Mach (= moach, cérebro) + shav (= voltou) = machshev (computador).'],
    ['borboleta', 'Dois touros voando entre as flores', 'Combinação', 'Par (touro) + par = parpar (borboleta).'],
    ['Estudante', 'Um antigo monte, e agora mesmo! Ele estuda', 'Combinação', 'Tel (antigo monte) + miyad (= agora mesmo) = talmid (aluno).'],
    ['bracha', 'Você a diz antes de comer, e nada nela', 'Dupla definição', 'Uma bracha (bênção) sobre a comida, e uma breicha (piscina) de água.'],
    ['migdal', 'Um prédio alto, e também o que o agricultor faz com os tomates', 'Dupla definição', 'Um migdal (torre) alto, e um agricultor megadel (faz crescer) tomates.'],
    ['chalom', 'Um "machol" (dança) embaralhado que você vê enquanto dorme', 'Anagrama', 'M-CH-V-L em outra ordem = CH-L-V-M (chalom, sonho).'],
    ['forno', 'Um "notar" (restou) embaralhado, e você assa um bolo nele', 'Anagrama', 'N-V-T-R em outra ordem = T-N-V-R (tanur, forno).'],
    ['porta', 'Você entra por ele, e também é o nome da quarta letra', 'Dupla definição', 'A delet (porta) de uma casa, e a quarta letra do hebraico se chama "dalet".'],
    ['chamah', 'O sol, e também a mãe do marido', 'Dupla definição', 'Chamah é o sol, e chamah também é a mãe do marido.'],
    ['tâmara', 'Um fruto doce que cresce na palmeira, e também um nome de menina', 'Dupla definição', 'O fruto da tamar (tâmara), e o nome Tamar.'],
    ['Noé', 'Construiu uma arca e descansa depois do trabalho', 'Dupla definição', 'Noach (Noé), que construiu a arca, e "nach" = descansou.'],
    ['mesa', 'Envia (sholeach) e um nun final, e você come sobre ele', 'Combinação', 'Sholeach (envia) + nun = shulchan (mesa).'],
    ['Trem', 'Um veículo (rechev) com um tav no fim, anda sobre trilhos', 'Combinação', 'Rechev (veículo) + tav = rakevet (trem).'],
    ['luach', 'Areia (chol) embaralhada, e você escreve nela na aula', 'Anagrama', 'CH-V-L em outra ordem = L-V-CH (luach, quadro).'],
    ['adam', 'Vermelho (adom) sem o vav, e feito de pó', 'Subtração', 'Tire o vav de "adom" (vermelho) e você tem Adam, que foi criado da adamá (terra).'],
    ['yeled', 'Um balde (dli) embaralhado, e ainda pequeno', 'Anagrama', 'D-L-Y em outra ordem = Y-L-D (yeled, criança).'],
    ['cobra', 'Rasteja na grama, e também: tente responder sem saber', 'Dupla definição', 'Um nachash (serpente) que rasteja, e "nachesh!" = adivinhe.'],
    ['arco-íris', 'Aparece depois da chuva, e com ele você atira flechas', 'Dupla definição', 'O keshet (arco-íris) na nuvem, e o keshet (arco) do arco e flecha.'],
    ['camelo', '"Gam" (também) com o início de "lavan" (branco): navio do deserto', 'Combinação', 'Gam + lamed (a primeira letra de "lavan") = gamal (camelo).']
  ];
  var KIND_HELP = { 'Dupla definição': 'Duas definições para a mesma palavra', 'Triangular': 'Três definições para a mesma palavra', 'Anagrama': 'Reordene as letras', 'Palíndromo': 'Lê-se igual nos dois sentidos', 'Inversão': 'Leia do fim para o começo', 'Combinação': 'Junte partes em uma só palavra', 'Recipiente': 'Uma palavra dentro de outra', 'Sigla': 'As primeiras letras de várias palavras', 'Subtração': 'Remova uma letra' };

  var FIN = { 'ך': 'Kaf', 'ם': 'Mem', 'ן': 'Nun', 'ף': 'Pe', 'ץ': 'Tsadi' }, TOFIN = { 'Kaf': 'ך', 'Mem': 'ם', 'Nun': 'ן', 'Pe': 'ף', 'Tsadi': 'ץ' };
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }

  // ---------- בניית הלוח ----------
  // עוברים על המועמדות לפי הסדר, ומכניסים כל מילה שמצטלבת עם מה שכבר בלוח, עד want מילים.
  // הלוח מוגבל ל-9 עמודות ו-11 שורות, כדי שייכנס יפה במסך של טלפון.
  var MAXC = 9, MAXR = 11;
  function build(cands, want, rnd) {
    var best = null;
    for (var attempt = 0; attempt < 24; attempt++) {
      var order = attempt ? CH.shuffle(cands.slice(0, Math.max(want * 3, 18)), rnd) : cands.slice();
      var grid = {}, placed = [], used = {}, ext = { r0: 0, r1: 0, c0: 0, c1: 0 }, crosses = 0;
      var get = function (r, c) { return grid[r + ',' + c]; };
      var can = function (w, r, c, h) {
        var dr = h ? 0 : 1, dc = h ? 1 : 0, cross = 0;
        var r1 = r + dr * (w.length - 1), c1 = c + dc * (w.length - 1);
        if (Math.max(ext.c1, c1) - Math.min(ext.c0, c) + 1 > MAXC || Math.max(ext.r1, r1) - Math.min(ext.r0, r) + 1 > MAXR) return -1;
        if (get(r - dr, c - dc) || get(r + dr * w.length, c + dc * w.length)) return -1;
        for (var i = 0; i < w.length; i++) {
          var rr = r + dr * i, cc = c + dc * i, e = get(rr, cc);
          if (e) { if (e !== w[i]) return -1; cross++; }
          else if (get(rr + dc, cc + dr) || get(rr - dc, cc - dr)) return -1;
        }
        return cross === w.length ? -1 : cross;
      };
      var put = function (x, r, c, h) {
        var w = norm(x[0]);
        for (var i = 0; i < w.length; i++) { var rr = h ? r : r + i, cc = h ? c + i : c; grid[rr + ',' + cc] = w[i]; ext.r0 = Math.min(ext.r0, rr); ext.r1 = Math.max(ext.r1, rr); ext.c0 = Math.min(ext.c0, cc); ext.c1 = Math.max(ext.c1, cc); }
        placed.push({ x: x, w: w, r: r, c: c, h: h }); used[x[0]] = 1;
      };
      var first = order.filter(function (x) { return x[0].length >= 4; })[0] || order[0];
      put(first, 0, 0, true);
      var progress = true;
      while (placed.length < want && progress) {
        progress = false;
        for (var k = 0; k < order.length && !progress; k++) {
          if (used[order[k][0]]) continue;
          var w = norm(order[k][0]), opts = [];
          placed.forEach(function (p) {
            for (var i = 0; i < p.w.length; i++) for (var j = 0; j < w.length; j++) {
              if (p.w[i] !== w[j]) continue;
              var h = !p.h, pr = p.h ? p.r : p.r + i, pc = p.h ? p.c + i : p.c;
              var r = h ? pr : pr - j, c = h ? pc - j : pc, s = can(w, r, c, h);
              if (s > 0) opts.push([s + rnd() * .5, r, c, h, s]);
            }
          });
          if (opts.length) { opts.sort(function (a, b) { return b[0] - a[0]; }); put(order[k], opts[0][1], opts[0][2], opts[0][3]); crosses += opts[0][4]; progress = true; }
        }
      }
      var rows = ext.r1 - ext.r0 + 1, cols = ext.c1 - ext.c0 + 1;
      var downs = placed.filter(function (p) { return !p.h; }).length;
      var score = placed.length * 100 + crosses * 8 + Math.min(downs, placed.length - downs) * 15 - rows * 2;
      if (!best || score > best.score) best = { score: score, placed: placed, R0: ext.r0, C0: ext.c0, rows: rows, cols: cols };
      if (placed.length >= want && crosses > want) break;
    }
    best.placed.forEach(function (p) { p.r -= best.R0; p.c -= best.C0; });
    // מספור: לפי שורה, ובכל שורה מימין לשמאל (עמודה 0 בצד ימין)
    var starts = {}, n = 0;
    best.placed.slice().sort(function (a, b) { return a.r - b.r || a.c - b.c; }).forEach(function (p) { var k = p.r + ',' + p.c; if (!starts[k]) starts[k] = ++n; p.n = starts[k]; });
    best.starts = starts;
    return best;
  }

  // ---------- חידות ----------
  // השלבים: עוברים על המאגר בסדר קבוע, וכל חידה לוקחת 6 מילים שמצטלבות. אותו סדר לכל המשחקים.
  // האתגר היומי: 6 הגדרות לפי התאריך.
  var LEVELS = (function () {
    var left = CH.shuffle(POOL, CH.rng('tash-levels-v1')), out = [], rnd = CH.rng('tash-levels-grid-v1');
    while (left.length >= 5 && out.length < 20) {
      var b = build(left, 6, rnd);
      if (b.placed.length < 5) break;
      var used = {}; b.placed.forEach(function (p) { used[p.x[0]] = 1; });
      out.push(b);
      left = left.filter(function (x) { return !used[x[0]]; });
    }
    return out;
  })();
  var data = CH.load(G); data.lvl = data.lvl || 1; data.done = data.done || {};
  var P = null, cells = {}, vals = {}, rev = {}, cur = null, dirH = true, won = false, mode = 'daily', level = 1, hints = 0, started = false;
  var clock = CH.clock($('ts-time'));
  function say(t) { $('ts-msg').textContent = t || ''; }
  function persist() {
    var s = CH.load(G); s.lvl = data.lvl; s.done = data.done;
    s.cur = won ? null : { key: P.key, v: vals, rv: Object.keys(rev), sec: clock.sec, hints: hints };
    data.cur = s.cur; CH.save(G, s);
  }

  function start(m, lv) {
    if (m !== 'vs') CH.vsReset();
    mode = m; level = lv || 1; won = false; hints = 0; started = false; vals = {}; rev = {}; cur = null; $('ts-win').innerHTML = ''; say('');
    var seed;
    if (m === 'daily') { seed = 'tash-daily-' + CH.today(); P = build(CH.shuffle(POOL, CH.rng(seed)), 6, CH.rng(seed + '-grid')); }
    else if (m === 'vs') { if (lv.k === 'l') { level = +lv.l; seed = 'tash-level-' + level; P = LEVELS[level - 1]; } else { level = 1; seed = 'tash-daily-' + lv.d; P = build(CH.shuffle(POOL, CH.rng(seed)), 6, CH.rng(seed + '-grid')); } }
    else { seed = 'tash-level-' + level; P = LEVELS[level - 1]; }
    P.key = seed;
    cells = {};
    P.placed.forEach(function (p) { for (var i = 0; i < p.w.length; i++) { var k = (p.h ? p.r : p.r + i) + ',' + (p.h ? p.c + i : p.c); cells[k] = cells[k] || { ch: p.w[i], words: [], end: false }; cells[k].words.push(p); if (i === p.w.length - 1) cells[k].end = true; } });
    var sv = data.cur;
    if (sv && sv.key === seed) { vals = sv.v || {}; (sv.rv || []).forEach(function (k) { rev[k] = 1; }); hints = sv.hints || 0; clock.set(sv.sec); } else clock.set(0);
    clock.on = true;
    $('ts-label').textContent = m === 'vs' ? 'Desafio do criador' : m === 'daily' ? 'Desafio diário · ' + CH.shortDate() : 'Problema ' + level + ' de ' + LEVELS.length;
    var st = CH.stats(G);
    $('ts-today').hidden = !(m === 'daily' && st.doneToday);
    if (m === 'daily' && st.doneToday) $('ts-today').textContent = 'Você já resolveu a palavra cruzada de hoje em ' + CH.fmt(st.todaySec) + ' ✓ Sequência: ' + st.streak + '. Novas pistas esperam amanhã.';
    select(P.placed.slice().sort(function (a, b) { return a.n - b.n; })[0], 0);
    persist();
  }

  // ---------- ציור ----------
  function wordOk(p) { for (var i = 0; i < p.w.length; i++) { var k = (p.h ? p.r : p.r + i) + ',' + (p.h ? p.c + i : p.c); if (norm(vals[k] || '') !== p.w[i]) return false; } return true; }
  function keysOf(p) { var a = []; for (var i = 0; i < p.w.length; i++) a.push((p.h ? p.r : p.r + i) + ',' + (p.h ? p.c + i : p.c)); return a; }
  function shown(k) { var v = vals[k] || ''; return v && cells[k].end && TOFIN[v] ? TOFIN[v] : v; }
  function draw() {
    var g = $('ts-grid'), ps = getComputedStyle(g.parentNode), W = Math.min((g.parentNode.clientWidth - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0)) || window.innerWidth - 32, 520); if (W < 240) W = 340;
    var size = Math.max(22, Math.min(48, Math.floor((W - (P.cols - 1) * 2) / P.cols)));
    g.style.gridTemplateColumns = 'repeat(' + P.cols + ',' + size + 'px)';
    g.style.gridAutoRows = size + 'px'; g.style.fontSize = Math.round(size * 0.55) + 'px';
    var curKeys = cur ? keysOf(cur.p) : [], okKeys = {};
    P.placed.forEach(function (p) { if (wordOk(p)) keysOf(p).forEach(function (k) { okKeys[k] = 1; }); });
    var h = '';
    for (var r = 0; r < P.rows; r++) for (var c = 0; c < P.cols; c++) {
      var k = r + ',' + c;
      if (!cells[k]) { h += '<div class="e"></div>'; continue; }
      var cls = (okKeys[k] ? 'ok ' : '') + (rev[k] ? 'rev ' : '') + (curKeys.indexOf(k) > -1 ? 'word ' : '') + (cur && curKeys[cur.i] === k ? 'cur' : '');
      h += '<button type="button" data-k="' + k + '" class="' + cls + '" aria-label="' + 'Linha ' + (r + 1) + ' coluna ' + (c + 1) + (P.starts[k] ? ', número ' + P.starts[k] : '') + ': ' + (shown(k) || 'Vazio') + '">' + (P.starts[k] ? '<sup>' + P.starts[k] + '</sup>' : '') + shown(k) + '</button>';
    }
    g.innerHTML = h;
    function li(p) {
      var ok = wordOk(p);
      return '<li data-n="' + p.n + '" data-h="' + (p.h ? 1 : 0) + '" class="' + (cur && cur.p === p ? 'on ' : '') + (ok ? 'ok' : '') + '"><b>' + p.n + '.</b> ' + p.x[1] + ' <small>(' + p.w.length + ')</small>' +
        (ok ? '<span class="why">✓ ' + p.x[0] + ' · ' + p.x[2] + ': ' + p.x[3] + '</span>' : '') + '</li>';
    }
    var acr = P.placed.filter(function (p) { return p.h; }).sort(function (a, b) { return a.n - b.n; }), dn = P.placed.filter(function (p) { return !p.h; }).sort(function (a, b) { return a.n - b.n; });
    $('ts-across').innerHTML = acr.map(li).join(''); $('ts-down').innerHTML = dn.map(li).join('');
    $('ts-down-h').hidden = !dn.length;
    $('ts-cur').innerHTML = cur ? '<b>' + cur.p.n + ' ' + (cur.p.h ? 'Horizontais' : 'Verticais') + ':</b> ' + cur.p.x[1] + ' <small>(' + cur.p.w.length + ')</small>' : '';
  }
  function select(p, i) { cur = { p: p, i: i || 0 }; dirH = p.h; draw(); }

  // ---------- קלט ----------
  $('ts-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b || won) return;
    var k = b.getAttribute('data-k'), ws = cells[k].words;
    var p = ws.length > 1 && cur && keysOf(cur.p).indexOf(k) > -1 && cur.i === keysOf(cur.p).indexOf(k) ? ws.filter(function (x) { return x !== cur.p; })[0] : (ws.filter(function (x) { return x.h === dirH; })[0] || ws[0]);
    select(p, keysOf(p).indexOf(k));
  });
  function onList(e) {
    var li = e.target.closest('li'); if (!li || won) return;
    var n = +li.getAttribute('data-n'), h = li.getAttribute('data-h') === '1';
    var p = P.placed.filter(function (x) { return x.n === n && x.h === h; })[0];
    var ks = keysOf(p), first = 0; for (var i = 0; i < ks.length; i++) if (!vals[ks[i]]) { first = i; break; }
    select(p, first); $('ts-grid').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('ts-across').addEventListener('click', onList); $('ts-down').addEventListener('click', onList);
  function type(ch) {
    if (won || !cur) return;
    if (!started) { started = true; CH.used(TOOL, 'start', { mode: mode }); }
    var ks = keysOf(cur.p), k = ks[cur.i];
    if (!rev[k] || norm(vals[k] || '') !== cells[k].ch) vals[k] = norm(ch);
    var wasOk = wordOk(cur.p);
    if (cur.i < ks.length - 1) cur.i++;
    draw(); persist();
    if (wasOk) say('✓ ' + cur.p.x[0] + '! ' + cur.p.x[3]);
    else if (ks.every(function (x) { return vals[x]; })) say('A palavra está completa, mas algo não encaixa. Tente de novo 🙂');
    else say('');
    if (P.placed.every(wordOk)) finish();
  }
  function back() {
    if (won || !cur) return;
    var ks = keysOf(cur.p);
    if (vals[ks[cur.i]] && !(rev[ks[cur.i]])) delete vals[ks[cur.i]];
    else if (cur.i > 0) { cur.i--; if (!rev[ks[cur.i]]) delete vals[ks[cur.i]]; }
    draw(); persist();
  }
  $('ts-kb').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-l'); if (k === 'del') back(); else type(k); });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (/^[א-ת]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
  });

  // ---------- רמז, גילוי, בדיקה ----------
  $('ts-hint').onclick = function () {
    if (won || !cur) return;
    var ks = keysOf(cur.p), k = ks.filter(function (x) { return norm(vals[x] || '') !== cells[x].ch; })[0]; if (!k) return;
    vals[k] = cells[k].ch; rev[k] = 1; hints++; cur.i = ks.indexOf(k);
    CH.used(TOOL, 'hint', { mode: mode }); say('💡 Revelei uma letra');
    draw(); persist(); if (P.placed.every(wordOk)) finish();
  };
  $('ts-reveal').onclick = function () {
    if (won || !cur) return;
    keysOf(cur.p).forEach(function (k) { if (norm(vals[k] || '') !== cells[k].ch) { vals[k] = cells[k].ch; rev[k] = 1; hints++; } });
    CH.used(TOOL, 'reveal', { mode: mode }); say('✓ ' + cur.p.x[0] + ': ' + cur.p.x[3]);
    draw(); persist(); if (P.placed.every(wordOk)) finish();
  };
  $('ts-check').onclick = function () {
    if (won) return;
    var bad = Object.keys(vals).filter(function (k) { return vals[k] && norm(vals[k]) !== cells[k].ch; });
    CH.used(TOOL, 'check', { mode: mode });
    if (!bad.length) { say('Nenhum erro até agora ✓'); return; }
    bad.forEach(function (k) { var b = $('ts-grid').querySelector('[data-k="' + k + '"]'); if (b) b.classList.add('bad'); });
    setTimeout(draw, 2000);
    say(bad.length === 1 ? 'Uma letra está errada (em vermelho)' : bad.length + ' letras estão erradas (em vermelho)');
  };

  // ---------- ניצחון ----------
  function finish() {
    if (won) return; won = true; clock.on = false; cur = null; draw();
    var daily = mode === 'daily', already = daily && CH.stats(G).doneToday;
    var st = CH.record(G, daily && !already, clock.sec, hints);
    if (mode === 'level') { data.done[level] = 1; data.lvl = Math.max(data.lvl, level + 1); }
    persist(); drawLevels();
    CH.used(TOOL, 'solve', { mode: mode, level: level, sec: clock.sec, hints: hints });
    var share = '🧩 Palavra cruzada · ' + (daily ? 'Desafio diário nº ' + CH.dayNum() : mode === 'vs' ? 'Desafio do criador' : 'Problema ' + level) + '\n' + P.placed.map(function () { return '🟩'; }).join('') + '\n⏱ ' + CH.fmt(clock.sec) + (hints ? ' · 💡 ' + hints + ' dicas' : ' · sem dicas') + (daily && st.streak ? '\n🔥 Sequência ' + CH.days(st.streak) : '') + '\nSeis pistas, um cérebro. Quer tentar? 😉';
    var why = '<ol class="ts-why-list">' + P.placed.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return '<li><b>' + p.x[0] + '</b> · ' + p.x[2] + ': ' + p.x[3] + '</li>'; }).join('') + '</ol>';
    var next = [];
    if (mode === 'level' && level < LEVELS.length) next.push({ label: 'Para resolver ' + (level + 1) + ' ←', fn: function () { start('level', level + 1); drawLevels(); } });
    else if (mode === 'daily') next.push({ label: 'Mais quebra-cabeças ←', fn: function () { tab('level'); } });
    CH.win({ tool: TOOL, el: $('ts-win'), daily: daily && !already, stats: st,
      title: hints ? 'Você resolveu! 🎉' : 'Você resolveu sem dicas! 🎉',
      line: '<span>⏱ <b>' + CH.fmt(clock.sec) + '</b></span>' + (hints ? '<span>💡 ' + hints + '</span>' : ''),
      extra: (mode === 'level' && level >= LEVELS.length ? '<p class="ch-hint">Você resolveu todos os quebra-cabeças disponíveis agora. A palavra cruzada diária continua todos os dias.</p>' : '') + '<details class="ch-how" open><summary>Como funciona cada pista</summary>' + why + '</details>',
      share: share, next: next,
      vs: /^tash-level-/.test(P.key) ? { g: 'tash', k: 'l', l: level } : { g: 'tash', k: 'd', d: P.key.slice(11) }, vsMine: { t: clock.sec, h: hints, q: 'time' }, vsWhat: 'A mesma palavra cruzada',
      vsMsg: '⚔️ Desafio de palavra cruzada: resolvi esta palavra cruzada em ' + CH.fmt(clock.sec) + (hints ? ' (com ' + hints + ' dicas)' : '') + '. Você consegue resolver mais rápido?' });
  }

  // ---------- לשוניות ----------
  function drawLevels() {
    var h = '';
    for (var l = 1; l <= LEVELS.length; l++) { var open = l <= data.lvl; h += '<button type="button" data-l="' + l + '"' + (open ? '' : ' disabled') + ' class="' + (data.done[l] ? 'done' : '') + (mode === 'level' && level === l ? ' on' : '') + '">' + (open ? (data.done[l] ? '✓' + l : l) : '🔒') + '</button>'; }
    $('ts-levels').innerHTML = h;
    $('ts-levels').querySelectorAll('button').forEach(function (b) { b.onclick = function () { start('level', +b.getAttribute('data-l')); drawLevels(); }; });
  }
  function tab(m) {
    CH.vsReset();
    document.querySelectorAll('#ts-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    $('ts-lvlbox').hidden = m !== 'level';
    if (m === 'daily') start('daily');
    else { var l = data.cur && /^tash-level-(\d+)$/.test(data.cur.key) ? +RegExp.$1 : Math.min(data.lvl, LEVELS.length); start('level', l); drawLevels(); }
  }
  document.querySelectorAll('#ts-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });
  var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (P) draw(); }, 200); });
  var V = CH.vsIn && CH.vsIn.g === 'tash' && ((CH.vsIn.k === 'l' && LEVELS[CH.vsIn.l - 1]) || (CH.vsIn.k === 'd' && /^\d{4}-\d\d-\d\d$/.test(CH.vsIn.d))) ? CH.vsIn : null;
  if (V && V.k === 'd' && V.d === CH.today()) { tab('daily'); CH.vsStart(TOOL, 'Esta palavra cruzada'); }
  else if (V) { document.querySelectorAll('#ts-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V); CH.vsStart(TOOL, 'Esta palavra cruzada'); }
  else tab(data.cur && /^tash-level-/.test(data.cur.key) ? 'level' : 'daily');
})();
