// תשחצים (תשבץ היגיון) – /kelim/chashiva/tashchetz/
// כל ההגדרות נכתבו במיוחד לאתר. לכל הגדרה: התשובה, סוג החידה, והסבר שמופיע אחרי הפתרון.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_tash', G = 'tash';
  function $(id) { return document.getElementById(id); }
  if (!$('ts-grid')) return;

  // [תשובה, הגדרה, סוג, הסבר]
  var POOL = [
    ['sol', 'Brilla de día, y en la sinagoga cuida los sidurim', 'Doble definición', 'Dos definiciones para la misma palabra hebrea, shemesh: el sol en el cielo, y el shamash (encargado) de una sinagoga.'],
    ['luna', 'Un olor revuelto (reiaj) brilla de noche', 'Anagrama', '"Revuelto" = reordenar las letras. Las letras hebreas R-Y-CH en otro orden dan Y-R-CH (yareaj, luna).'],
    ['levaná', 'Brilla de noche, y con ella se construye una pared', 'Doble definición', 'Levaná es la luna, y levená también es un ladrillo de construcción.'],
    ['agua', 'Se bebe, y se lee igual de ambos lados', 'Palíndromo', 'La palabra hebrea mayim (agua), M-Y-M, se lee igual de derecha a izquierda y de izquierda a derecha.'],
    ['abba', 'Un padre que también se lee igual desde el final', 'Palíndromo', 'A-B-A (abba, papá) se lee igual en ambas direcciones.'],
    ['libro', 'En la biblioteca está en el estante, y en la barbería está con las tijeras', 'Doble definición', 'Sefer, un libro para leer, y sapar, el barbero que corta el pelo. Las mismas letras hebreas.'],
    ['Rey', 'Todos (kulam, en escritura abreviada) va hacia atrás y asciende al trono', 'Inversión', '"Kulam" (todos) en escritura hebrea abreviada es K-L-M. Léala desde el final: M-L-K, que significa melej (rey).'],
    ['regel', 'Se sube a Jerusalén por ella, y se camina sobre ella', 'Doble definición', 'Aliyá la-regel (peregrinación) en las tres festividades de peregrinación, y también el regel (pie) sobre el que se camina.'],
    ['jalá', 'Pan de Shabat, y también se sintió mal', 'Doble definición', 'Jalá para Shabat, y "jalá" = estuvo enfermo.'],
    ['Shabat', 'Regresar (shuv), y al inicio de tanuaj (descansará): un día de santidad', 'Combinación', '"Shav" (regresó) + tav (la primera letra de "tanuaj") = Shabat.'],
    ['kanar', 'Como una vela, y toca música', 'Combinación', 'Kaf (= como) + ner (vela) = kanar, alguien que toca el violín.'],
    ['Janucá', 'Acamparon (janu) así que (koh), y encienden durante ocho días', 'Combinación', '"Janu" + "koh" = Janucá. Algunos explican así el nombre de la festividad: descansaron el 25 de Kislev.'],
    ['degel', 'Un pez (dag) y una lamed, ondeando en el Día de la Independencia', 'Combinación', 'Dag (pez) + lamed = degel (bandera).'],
    ['lluvia', '"Gam" (también) se enrolla en una espinilla, y cae del cielo', 'Contenedor', 'Ponga una espinilla dentro de "gam": G-SH-M (geshem, lluvia).'],
    ['nieve', 'Un "galash" (surfeó) revuelto cae blanco del cielo', 'Anagrama', 'G-L-SH en otro orden = SH-L-G (sheleg, nieve). Dato extra: también se puede deslizar sobre ella.'],
    ['casa', 'Uno vive en ella, y también es el nombre de la segunda letra', 'Doble definición', 'Un bayit (casa) para vivir, y la segunda letra hebrea se llama "bet".'],
    ['elef', 'Un número con tres ceros, y también la primera letra', 'Doble definición', 'Elef = 1.000, y alef es el nombre de la primera letra hebrea.'],
    ['paloma', 'Un profeta que fue tragado, y uno que trae una hoja de olivo', 'Doble definición', 'Yoná (Jonás) el profeta, tragado por un pez, y la yoná (paloma) que regresó al arca de Noé con una hoja de olivo.'],
    ['pan', 'Sal revuelta (melaj), y no hay comida sin ella', 'Anagrama', 'M-L-CH en otro orden = L-CH-M (lejem, pan).'],
    ['kesef', 'Un trono real (kes) y una pe final: con él se paga', 'Combinación', 'Kes (trono real) + pe final = kesef (dinero).'],
    ['rosh', 'Un "she\'ar" (resto) revuelto, sentado sobre los hombros', 'Anagrama', 'SH-A-R en otro orden = R-A-SH (rosh, cabeza).'],
    ['ayin', 'Con él se ve, y también se bebe de él', 'Doble definición', 'Un ayin (ojo) para ver, y un ayin de agua (manantial), como en Ein Gedi.'],
    ['javer', 'Un "rajav" (ancho) revuelto, siempre a tu lado', 'Anagrama', 'R-CH-B en otro orden = CH-B-R (javer, amigo).'],
    ['Torá', 'Hiciste fila (tor), agregaste una he y obtuviste algo para aprender', 'Combinación', 'Tor (fila) + he = Torá.'],
    ['mar', '¿Quién (mi) va hacia atrás? Es salada', 'Inversión', 'Lea "mi" (quién) desde el final: yam (mar).'],
    ['David', 'Un rey, el hermano de papá, y calienta el agua de la ducha', 'Triangular', 'El rey David, el dod (tío) de la familia, y el dud shemesh (calentador solar de agua) en el techo.'],
    ['Macabi', 'Las iniciales de "Mi jamocha ba\'elim" más el Nombre de Dios: un apodo para Yehudá', 'Sigla', 'M-K-B-Y: Mi, jamocha, ba\'elim, y la yud del Nombre de Dios.'],
    ['aceite', 'Con él encendieron la menorá, y no es precisamente flaco', 'Doble definición', 'Shemen (aceite de oliva) para la menorá, y "shamen" = no flaco.'],
    ['nes', 'Un milagro, y también una bandera en hebreo bíblico', 'Doble definición', 'Nes = milagro, y también "se\'u nes", que significa levantar una bandera.'],
    ['flor', 'Crece en el jardín, y también voló', 'Doble definición', 'Un perach (flor) en el jardín, y "parach" = voló y se fue.'],
    ['perro', 'Como un corazón, y ladra', 'Combinación', 'Kaf (= como) + lev (corazón) = kelev (perro).'],
    ['relámpago', 'Destella en la tormenta, y fue a la guerra con Devorá', 'Doble definición', 'Barak (relámpago) en el cielo, y Barak hijo de Avinoam, que luchó junto a Devorá la profetisa.'],
    ['pluma', 'Se abalanzó sobre la presa, y con él se escribe', 'Doble definición', '"At" = se abalanzó (el halcón se abalanzó sobre la presa), y et es una pluma para escribir.'],
    ['fuego', '¡Sa (levanta)! Ve hacia atrás, quema', 'Inversión', '"Sa" (= levanta) desde el final: esh (fuego).'],
    ['ola', 'Un log, una antigua medida sin la vav, da la vuelta y se rompe en la orilla', 'Inversión', 'LG (el log, una medida de la época del Templo) desde el final = GL (gal, ola).'],
    ['vela', '"Ran" va hacia atrás, y brilla en Janucá', 'Inversión', '"Ran" (cantó con alegría) desde el final = ner (vela).'],
    ['shir', 'Un "yashar" (recto) revuelto, y el coro lo canta', 'Anagrama', 'Y-SH-R en otro orden = SH-Y-R (shir, canción).'],
    ['Corona', 'Como "busca", y los reyes la usan', 'Combinación', 'Kaf (= como) + tar (= busca) = keter (corona).'],
    ['Paraguas', 'Lluvia (matar), seguida del final de "oniyá" (barco): así uno no se moja', 'Combinación', 'Matar (= lluvia) + yah (las últimas dos letras de "oniyá") = mitriyá (paraguas).'],
    ['computadora', 'Un cerebro (en escritura corta) que volvió a casa, y trabaja frente a una pantalla', 'Combinación', 'Mach (= moaj, cerebro) + shav (= volvió) = majshev (computadora).'],
    ['mariposa', 'Dos toros volando entre las flores', 'Combinación', 'Par (toro) + par = parpar (mariposa).'],
    ['Estudiante', '¡Un antiguo montículo, y en este mismo momento! Estudia', 'Combinación', 'Tel (antiguo montículo) + miyad (= en este momento) = talmid (estudiante).'],
    ['brajá', 'Se dice antes de comer, y en ella se nada', 'Doble definición', 'Una brajá (bendición) sobre la comida, y una berejá (piscina) de agua.'],
    ['migdal', 'Un edificio alto, y también lo que hace un agricultor con los tomates', 'Doble definición', 'Un migdal (torre) alto, y un agricultor megadel (hace crecer) tomates.'],
    ['jalom', 'Un "majol" (baile) revuelto que ves en tu sueño', 'Anagrama', 'M-CH-V-L en otro orden = CH-L-V-M (jalom, sueño).'],
    ['horno', 'Un "notar" (quedó) revuelto, y en él horneas un pastel', 'Anagrama', 'N-V-T-R en otro orden = T-N-V-R (tanur, horno).'],
    ['puerta', 'Por ella entras, y también es el nombre de la cuarta letra', 'Doble definición', 'La delet (puerta) de una casa, y la cuarta letra hebrea se llama "dalet".'],
    ['jamá', 'El sol, y también la madre de su esposo', 'Doble definición', 'Jamá es el sol, y jamá también es la madre del esposo.'],
    ['dátil', 'Un fruto dulce que crece en una palmera, y también un nombre de mujer', 'Doble definición', 'El fruto de la tamar (palmera datilera), y el nombre Tamar.'],
    ['Noé', 'Construyó un arca, y descansa después del trabajo', 'Doble definición', 'Noaj (Noé), que construyó el arca, y "naj" = descansó.'],
    ['mesa', 'Envía (sholeaj) y una nun final, y se come sobre ella', 'Combinación', 'Sholeaj (envía) + nun = shulján (mesa).'],
    ['Tren', 'Un vehículo (rejev) con una tav al final, viaja sobre rieles', 'Combinación', 'Rejev (vehículo) + tav = rakévet (tren).'],
    ['luaj', 'Arena (jol) revuelta, y en ella escribes en clase', 'Anagrama', 'CH-V-L en otro orden = L-V-CH (luaj, pizarra).'],
    ['adam', 'Rojo (adom) sin la vav, y hecho de polvo', 'Resta', 'Quite la vav de "adom" (rojo) y obtendrá Adam, que fue creado de la adamá (tierra).'],
    ['yeled', 'Un balde revuelto (dli), y todavía pequeño', 'Anagrama', 'D-L-Y en otro orden = Y-L-D (yeled, niño).'],
    ['serpiente', 'Repta en el pasto, y también: intenta responder sin saber', 'Doble definición', 'Un najash (serpiente) que repta, y "¡najesh!" = adivina.'],
    ['arcoíris', 'Aparece después de la lluvia, y con él se disparan flechas', 'Doble definición', 'El keshet (arcoíris) en la nube, y el keshet (arco) de arco y flecha.'],
    ['camello', '"Gam" (también) con el inicio de "lavan" (blanco): barco del desierto', 'Combinación', 'Gam + lamed (la primera letra de "lavan") = gamal (camello).']
  ];
  var KIND_HELP = { 'Doble definición': 'Dos definiciones para la misma palabra', 'Triangular': 'Tres definiciones para la misma palabra', 'Anagrama': 'Reordene las letras', 'Palíndromo': 'Se lee igual en ambos sentidos', 'Inversión': 'Lea de final a principio', 'Combinación': 'Una partes en una sola palabra', 'Contenedor': 'Una palabra dentro de otra', 'Sigla': 'Las primeras letras de varias palabras', 'Resta': 'Quite una letra' };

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
    $('ts-label').textContent = m === 'vs' ? 'Desafío del creador' : m === 'daily' ? 'Desafío diario · ' + CH.shortDate() : 'Problema ' + level + ' de ' + LEVELS.length;
    var st = CH.stats(G);
    $('ts-today').hidden = !(m === 'daily' && st.doneToday);
    if (m === 'daily' && st.doneToday) $('ts-today').textContent = 'Ya resolvió el crucigrama de hoy en ' + CH.fmt(st.todaySec) + ' ✓ Racha: ' + st.streak + '. Mañana le esperan nuevas pistas.';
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
      h += '<button type="button" data-k="' + k + '" class="' + cls + '" aria-label="' + 'Fila ' + (r + 1) + ' columna ' + (c + 1) + (P.starts[k] ? ', número ' + P.starts[k] : '') + ': ' + (shown(k) || 'Vacío') + '">' + (P.starts[k] ? '<sup>' + P.starts[k] + '</sup>' : '') + shown(k) + '</button>';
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
    $('ts-cur').innerHTML = cur ? '<b>' + cur.p.n + ' ' + (cur.p.h ? 'Horizontales' : 'Verticales') + ':</b> ' + cur.p.x[1] + ' <small>(' + cur.p.w.length + ')</small>' : '';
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
    else if (ks.every(function (x) { return vals[x]; })) say('La palabra está completa, pero algo no encaja. Intente de nuevo 🙂');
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
    CH.used(TOOL, 'hint', { mode: mode }); say('💡 Revelé una letra');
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
    if (!bad.length) { say('Sin errores hasta ahora ✓'); return; }
    bad.forEach(function (k) { var b = $('ts-grid').querySelector('[data-k="' + k + '"]'); if (b) b.classList.add('bad'); });
    setTimeout(draw, 2000);
    say(bad.length === 1 ? 'Una letra está mal (en rojo)' : bad.length + ' letras están mal (en rojo)');
  };

  // ---------- ניצחון ----------
  function finish() {
    if (won) return; won = true; clock.on = false; cur = null; draw();
    var daily = mode === 'daily', already = daily && CH.stats(G).doneToday;
    var st = CH.record(G, daily && !already, clock.sec, hints);
    if (mode === 'level') { data.done[level] = 1; data.lvl = Math.max(data.lvl, level + 1); }
    persist(); drawLevels();
    CH.used(TOOL, 'solve', { mode: mode, level: level, sec: clock.sec, hints: hints });
    var share = '🧩 Crucigrama · ' + (daily ? 'Desafío diario n.º ' + CH.dayNum() : mode === 'vs' ? 'Desafío del creador' : 'Problema ' + level) + '\n' + P.placed.map(function () { return '🟩'; }).join('') + '\n⏱ ' + CH.fmt(clock.sec) + (hints ? ' · 💡 ' + hints + ' pistas' : ' · sin pistas') + (daily && st.streak ? '\n🔥 Racha ' + CH.days(st.streak) : '') + '\nSeis pistas, un solo cerebro. ¿Quiere intentarlo? 😉';
    var why = '<ol class="ts-why-list">' + P.placed.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return '<li><b>' + p.x[0] + '</b> · ' + p.x[2] + ': ' + p.x[3] + '</li>'; }).join('') + '</ol>';
    var next = [];
    if (mode === 'level' && level < LEVELS.length) next.push({ label: 'Para resolver ' + (level + 1) + ' ←', fn: function () { start('level', level + 1); drawLevels(); } });
    else if (mode === 'daily') next.push({ label: 'Más rompecabezas ←', fn: function () { tab('level'); } });
    CH.win({ tool: TOOL, el: $('ts-win'), daily: daily && !already, stats: st,
      title: hints ? '¡Lo resolvió! 🎉' : '¡Lo resolvió sin pistas! 🎉',
      line: '<span>⏱ <b>' + CH.fmt(clock.sec) + '</b></span>' + (hints ? '<span>💡 ' + hints + '</span>' : ''),
      extra: (mode === 'level' && level >= LEVELS.length ? '<p class="ch-hint">Ya resolvió todos los rompecabezas disponibles por ahora. El crucigrama diario continúa todos los días.</p>' : '') + '<details class="ch-how" open><summary>Cómo funciona cada pista</summary>' + why + '</details>',
      share: share, next: next,
      vs: /^tash-level-/.test(P.key) ? { g: 'tash', k: 'l', l: level } : { g: 'tash', k: 'd', d: P.key.slice(11) }, vsMine: { t: clock.sec, h: hints, q: 'time' }, vsWhat: 'El mismo crucigrama',
      vsMsg: '⚔️ Desafío de crucigrama: resolví este crucigrama en ' + CH.fmt(clock.sec) + (hints ? ' (con ' + hints + ' pistas)' : '') + '. ¿Puede resolverlo más rápido?' });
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
  if (V && V.k === 'd' && V.d === CH.today()) { tab('daily'); CH.vsStart(TOOL, 'Este crucigrama'); }
  else if (V) { document.querySelectorAll('#ts-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V); CH.vsStart(TOOL, 'Este crucigrama'); }
  else tab(data.cur && /^tash-level-/.test(data.cur.key) ? 'level' : 'daily');
})();
