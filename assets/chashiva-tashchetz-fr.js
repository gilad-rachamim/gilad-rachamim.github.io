// תשחצים (תשבץ היגיון) – /kelim/chashiva/tashchetz/
// כל ההגדרות נכתבו במיוחד לאתר. לכל הגדרה: התשובה, סוג החידה, והסבר שמופיע אחרי הפתרון.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_tash', G = 'tash';
  function $(id) { return document.getElementById(id); }
  if (!$('ts-grid')) return;

  // [תשובה, הגדרה, סוג, הסבר]
  var POOL = [
    ['soleil', 'Brille le jour, et à la synagogue veille sur les siddourim', 'Double définition', 'Deux définitions pour le même mot hébreu, shemesh : le soleil dans le ciel, et le shamash (bedeau) d\'une synagogue.'],
    ['lune', 'Une odeur mélangée (reiach) brille la nuit', 'Anagramme', '« Mélangée » = réarranger les lettres. Les lettres hébraïques R-Y-CH dans un autre ordre donnent Y-R-CH (yareach, lune).'],
    ['levanah', 'Brille la nuit, et l\'on bâtit un mur avec', 'Double définition', 'Levanah est la lune, et leveinah est aussi une brique de construction.'],
    ['eau', 'On le boit, et il se lit dans les deux sens', 'Palindrome', 'Le mot hébreu mayim (eau), M-Y-M, se lit de droite à gauche comme de gauche à droite.'],
    ['abba', 'Un parent qui se lit aussi dans les deux sens', 'Palindrome', 'A-B-A (abba, papa) se lit dans les deux sens.'],
    ['livre', 'À la bibliothèque il est sur l\'étagère, et chez le barbier il est avec les ciseaux', 'Double définition', 'Sefer, un livre à lire, et sapar, le barbier qui coupe les cheveux. Les mêmes lettres hébraïques.'],
    ['Roi', 'Tous (kulam, en graphie abrégée) recule et monte sur le trône', 'Inversion', '« Kulam » (tous) en graphie abrégée hébraïque s\'écrit K-L-M. Lisez-le à l\'envers : M-L-K, soit melech (roi).'],
    ['regel', 'On monte à Jérusalem pour elle, et on marche dessus', 'Double définition', 'Aliyah la-regel (pèlerinage) lors des trois fêtes de pèlerinage, et aussi le regel (pied) sur lequel on marche.'],
    ['hallah', 'Pain du Chabbat, et aussi se sentit mal', 'Double définition', 'Hallah pour le Chabbat, et « chalah » = était malade.'],
    ['Chabbat', 'Retour (shouv), et au début de tanouah (tu te reposeras) : un jour de sainteté', 'Combinaison', '« Shav » (revenu) + tav (la première lettre de « tanouah ») = Chabbat.'],
    ['kanar', 'Comme une bougie, et joue de la musique', 'Combinaison', 'Kaf (= comme) + ner (bougie) = kanar, quelqu\'un qui joue du violon.'],
    ['Hanouka', 'Ils campèrent (chanu) ainsi (ko), et éclairent pendant huit jours', 'Combinaison', '« Chanu » + « ko » = Hanoucca. Certains expliquent effectivement ainsi le nom de la fête : ils se reposèrent le 25 de Kislev.'],
    ['degel', 'Un poisson (dag) et une lamed, qui flotte le jour de l\'Indépendance', 'Combinaison', 'Dag (poisson) + lamed = degel (drapeau).'],
    ['pluie', '« Gam » (aussi) enlace un tibia, et tombe du ciel', 'Contenant', 'Mettez un tibia dans « gam » : G-SH-M (guechem, pluie).'],
    ['neige', 'Un « galash » (surfé) mélangé tombe blanc du ciel', 'Anagramme', 'G-L-SH dans un autre ordre = SH-L-G (sheleg, neige). Bonus : on peut aussi glisser dessus.'],
    ['maison', 'On y habite, et c\'est aussi le nom de la deuxième lettre', 'Double définition', 'Un bayit (maison) où habiter, et la deuxième lettre hébraïque s\'appelle « bet ».'],
    ['elef', 'Un nombre avec trois zéros, et aussi la première lettre', 'Double définition', 'Elef = 1 000, et alef est le nom de la première lettre hébraïque.'],
    ['colombe', 'Un prophète avalé, et celui qui apporte une feuille d\'olivier', 'Double définition', 'Yonah (Jonas) le prophète, avalé par un poisson, et la yonah (colombe) qui revint à l\'arche de Noé avec une feuille d\'olivier.'],
    ['pain', 'Sel (melach) mélangé, et il n\'y a pas de repas sans lui', 'Anagramme', 'M-L-CH dans un autre ordre = L-CH-M (lechem, pain).'],
    ['kesef', 'Un trône royal (kes) et un pé final : on paie avec', 'Combinaison', 'Kes (trône royal) + pé final = kesef (argent).'],
    ['rosh', 'Un « she\'ar » (reste) mélangé, posé au-dessus des épaules', 'Anagramme', 'SH-A-R dans un autre ordre = R-A-SH (rosh, tête).'],
    ['ayin', 'On voit avec, et on boit aussi dedans', 'Double définition', 'Un ayin (œil) pour voir, et un ayin d\'eau (source), comme à Ein Guedi.'],
    ['chaver', 'Un « rachav » (large) mélangé, toujours à vos côtés', 'Anagramme', 'R-CH-B dans un autre ordre = CH-B-R (chaver, ami).'],
    ['Torah', 'Vous avez fait la queue (tor), ajouté un hé, et obtenu quelque chose à apprendre', 'Combinaison', 'Tor (file d\'attente) + hé = Torah.'],
    ['mer', 'Qui (mi) recule ? Il est salé', 'Inversion', 'Lire « mi » (qui) à l\'envers : yam (mer).'],
    ['David', 'Un roi, l\'oncle de papa, et il chauffe l\'eau de la douche', 'Triangulaire', 'Le roi David, le dod (oncle) de la famille, et le dud shemesh (chauffe-eau solaire) sur le toit.'],
    ['Maccabi', 'Les initiales de « Mi chamocha ba\'elim » plus le yod du Nom de Dieu : un surnom de Juda', 'Acronyme', 'M-K-B-Y : Mi, chamocha, ba\'elim, et le yod du Nom de Dieu.'],
    ['huile', 'On s\'en est servi pour allumer la menorah, et il n\'est pas vraiment mince', 'Double définition', 'Huile d\'olive (shemen) pour la menorah, et « shamen » = pas mince.'],
    ['nes', 'Un miracle, et aussi un drapeau en hébreu biblique', 'Double définition', 'Nes = un miracle, et aussi « se\'u nes », lever un étendard.'],
    ['fleur', 'Pousse dans le jardin, et s\'est aussi envolé', 'Double définition', 'Un perach (fleur) dans le jardin, et « parach » = s\'est envolé et a disparu.'],
    ['chien', 'Comme un cœur, et il aboie', 'Combinaison', 'Kaf (= comme) + lev (cœur) = kelev (chien).'],
    ['éclair', 'Éclaire pendant l\'orage, et a combattu aux côtés de Devora', 'Double définition', 'Barak (éclair) dans le ciel, et Barak fils d\'Avinoam, qui combattit avec la prophétesse Devora.'],
    ['stylo', 'Fond sur sa proie, et on écrit avec', 'Double définition', '« At » = fondre (le faucon fond sur sa proie), et et est un stylo pour écrire.'],
    ['feu', 'Sa (soulève) ! Recule, ça brûle', 'Inversion', '« Sa » (= soulever) à l\'envers : esh (feu).'],
    ['vague', 'Un log, ancienne mesure sans le vav, revient en arrière et s\'écrase sur le rivage', 'Inversion', 'LG (le log, une mesure du temps du Temple) à l\'envers = GL (gal, vague).'],
    ['bougie', '« Ran » recule, et brille à Hanoucca', 'Inversion', '« Ran » (chanta de joie) à l\'envers = ner (bougie).'],
    ['shir', 'Un « yashar » (droit) mélangé, et la chorale le chante', 'Anagramme', 'Y-SH-R dans un autre ordre = SH-Y-R (shir, chant).'],
    ['Couronne', 'Comme « cherche », et les rois le portent', 'Combinaison', 'Kaf (= comme) + tar (= cherche) = keter (couronne).'],
    ['Parapluie', 'La pluie (matar), suivie de la fin de « oniyah » (navire) : voilà comment rester au sec', 'Combinaison', 'Matar (= pluie) + yah (les deux dernières lettres de « oniyah ») = mitriyah (parapluie).'],
    ['ordinateur', 'Un cerveau (en écriture courte) revenu à la maison, et qui travaille face à un écran', 'Combinaison', 'Mach (= moah, cerveau) + shav (= revenu) = machshev (ordinateur).'],
    ['papillon', 'Deux taureaux qui volent parmi les fleurs', 'Combinaison', 'Par (taureau) + par = parpar (papillon).'],
    ['Élève', 'Un ancien tertre, et tout de suite ! Il étudie', 'Combinaison', 'Tel (ancien tertre) + miyad (= tout de suite) = talmid (élève).'],
    ['bracha', 'On la dit avant de manger, et on nage dedans', 'Double définition', 'Une bracha (bénédiction) sur la nourriture, et une breicha (piscine) d\'eau.'],
    ['migdal', 'Un bâtiment haut, et aussi ce qu\'un agriculteur fait aux tomates', 'Double définition', 'Un migdal (tour) haut, et un agriculteur megadel (fait pousser) des tomates.'],
    ['chalom', 'Un « machol » (danse) mélangé, que l\'on voit en dormant', 'Anagramme', 'M-CH-V-L dans un autre ordre = CH-L-V-M (chalom, rêve).'],
    ['four', 'Un « notar » (resté) mélangé, et on y cuit un gâteau', 'Anagramme', 'N-V-T-R dans un autre ordre = T-N-V-R (tanour, four).'],
    ['porte', 'On y entre, et c\'est aussi le nom de la quatrième lettre', 'Double définition', 'Le delet (porte) d\'une maison, et la quatrième lettre hébraïque s\'appelle « dalet ».'],
    ['chamah', 'Le soleil, et aussi la mère de son mari', 'Double définition', 'Chamah est le soleil, et chamah est aussi la mère du mari.'],
    ['datte', 'Un fruit sucré qui pousse sur un palmier, et aussi un prénom de fille', 'Double définition', 'Le fruit du tamar (palmier dattier), et le prénom Tamar.'],
    ['Noé', 'A construit une arche, et se repose après le travail', 'Double définition', 'Noah (Noé), qui a construit l\'arche, et « nah » = s\'est reposé.'],
    ['table', 'Envoie (sholeah) et un noun final, et on mange dessus', 'Combinaison', 'Sholeah (envoie) + noun = shulhan (table).'],
    ['Train', 'Un véhicule (rechev) avec un tav à la fin, roule sur des rails', 'Combinaison', 'Rechev (véhicule) + tav = rakevet (train).'],
    ['luah', 'Sable (hol) mélangé, et on écrit dessus en classe', 'Anagramme', 'CH-V-L dans un autre ordre = L-V-CH (luah, tableau).'],
    ['adam', 'Rouge (adom) sans le vav, et fait de poussière', 'Soustraction', 'Retirez le vav de « adom » (rouge) et vous obtenez Adam, créé à partir de l\'adamah (terre).'],
    ['yeled', 'Un seau (dli) mélangé, et toujours petit', 'Anagramme', 'D-L-Y dans un autre ordre = Y-L-D (yeled, enfant).'],
    ['serpent', 'Rampe dans l\'herbe, et aussi : essayer de répondre sans savoir', 'Double définition', 'Un nahash (serpent) qui rampe, et « nahech ! » = devine.'],
    ['arc-en-ciel', 'Apparaît après la pluie, et on tire des flèches avec', 'Double définition', 'Le keshet (arc-en-ciel) dans le nuage, et le keshet (arc) de l\'arc et des flèches.'],
    ['chameau', '« Gam » (aussi) avec le début de « lavan » (blanc) : navire du désert', 'Combinaison', 'Gam + lamed (la première lettre de « lavan ») = gamal (chameau).']
  ];
  var KIND_HELP = { 'Double définition': 'Deux définitions pour le même mot', 'Triangulaire': 'Trois définitions pour le même mot', 'Anagramme': 'Réarrangez les lettres', 'Palindrome': 'Se lit dans les deux sens', 'Inversion': 'Se lit de la fin vers le début', 'Combinaison': 'Assemblez les parties en un seul mot', 'Contenant': 'Un mot à l\'intérieur d\'un autre', 'Acronyme': 'Les premières lettres de plusieurs mots', 'Soustraction': 'Retirez une lettre' };

  var FIN = { 'ך': 'Kaf', 'ם': 'Mem', 'ן': 'Noun', 'ף': 'Pé', 'ץ': 'Tsadi' }, TOFIN = { 'Kaf': 'ך', 'Mem': 'ם', 'Noun': 'ן', 'Pé': 'ף', 'Tsadi': 'ץ' };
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
    $('ts-label').textContent = m === 'vs' ? 'Défi du créateur' : m === 'daily' ? 'Défi du jour · ' + CH.shortDate() : 'Problème ' + level + ' sur ' + LEVELS.length;
    var st = CH.stats(G);
    $('ts-today').hidden = !(m === 'daily' && st.doneToday);
    if (m === 'daily' && st.doneToday) $('ts-today').textContent = 'Vous avez déjà résolu les mots croisés du jour dans ' + CH.fmt(st.todaySec) + ' ✓ Série : ' + st.streak + '. De nouveaux indices vous attendent demain.';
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
      h += '<button type="button" data-k="' + k + '" class="' + cls + '" aria-label="' + 'Ligne ' + (r + 1) + ' colonne ' + (c + 1) + (P.starts[k] ? ', numéro ' + P.starts[k] : '') + ': ' + (shown(k) || 'Vide') + '">' + (P.starts[k] ? '<sup>' + P.starts[k] + '</sup>' : '') + shown(k) + '</button>';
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
    $('ts-cur').innerHTML = cur ? '<b>' + cur.p.n + ' ' + (cur.p.h ? 'Horizontal' : 'Vertical') + ':</b> ' + cur.p.x[1] + ' <small>(' + cur.p.w.length + ')</small>' : '';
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
    else if (ks.every(function (x) { return vals[x]; })) say('Le mot est complet, mais quelque chose ne va pas. Réessayez 🙂');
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
    CH.used(TOOL, 'hint', { mode: mode }); say('💡 J\'ai révélé une lettre');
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
    if (!bad.length) { say('Aucune erreur pour l\'instant ✓'); return; }
    bad.forEach(function (k) { var b = $('ts-grid').querySelector('[data-k="' + k + '"]'); if (b) b.classList.add('bad'); });
    setTimeout(draw, 2000);
    say(bad.length === 1 ? 'Une lettre est fausse (en rouge)' : bad.length + ' lettres sont fausses (en rouge)');
  };

  // ---------- ניצחון ----------
  function finish() {
    if (won) return; won = true; clock.on = false; cur = null; draw();
    var daily = mode === 'daily', already = daily && CH.stats(G).doneToday;
    var st = CH.record(G, daily && !already, clock.sec, hints);
    if (mode === 'level') { data.done[level] = 1; data.lvl = Math.max(data.lvl, level + 1); }
    persist(); drawLevels();
    CH.used(TOOL, 'solve', { mode: mode, level: level, sec: clock.sec, hints: hints });
    var share = '🧩 Mots croisés · ' + (daily ? 'Défi du jour n° ' + CH.dayNum() : mode === 'vs' ? 'Défi du créateur' : 'Problème ' + level) + '\n' + P.placed.map(function () { return '🟩'; }).join('') + '\n⏱ ' + CH.fmt(clock.sec) + (hints ? ' · 💡 ' + hints + ' indices' : ' · sans indice') + (daily && st.streak ? '\n🔥 Série ' + CH.days(st.streak) : '') + '\nSix indices, un seul cerveau. Vous voulez essayer ? 😉';
    var why = '<ol class="ts-why-list">' + P.placed.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return '<li><b>' + p.x[0] + '</b> · ' + p.x[2] + ': ' + p.x[3] + '</li>'; }).join('') + '</ol>';
    var next = [];
    if (mode === 'level' && level < LEVELS.length) next.push({ label: 'Énigmes ' + (level + 1) + ' ←', fn: function () { start('level', level + 1); drawLevels(); } });
    else if (mode === 'daily') next.push({ label: 'Plus d\'énigmes ←', fn: function () { tab('level'); } });
    CH.win({ tool: TOOL, el: $('ts-win'), daily: daily && !already, stats: st,
      title: hints ? 'Vous l\'avez résolue ! 🎉' : 'Vous l\'avez résolue sans aucun indice ! 🎉',
      line: '<span>⏱ <b>' + CH.fmt(clock.sec) + '</b></span>' + (hints ? '<span>💡 ' + hints + '</span>' : ''),
      extra: (mode === 'level' && level >= LEVELS.length ? '<p class="ch-hint">Vous avez résolu toutes les énigmes disponibles pour l\'instant. Les mots croisés du jour continuent chaque jour.</p>' : '') + '<details class="ch-how" open><summary>Comment fonctionne chaque indice</summary>' + why + '</details>',
      share: share, next: next,
      vs: /^tash-level-/.test(P.key) ? { g: 'tash', k: 'l', l: level } : { g: 'tash', k: 'd', d: P.key.slice(11) }, vsMine: { t: clock.sec, h: hints, q: 'time' }, vsWhat: 'Les mêmes mots croisés',
      vsMsg: '⚔️ Défi mots croisés : j\'ai résolu cette grille en ' + CH.fmt(clock.sec) + (hints ? ' (avec ' + hints + ' indices)' : '') + '. Pouvez-vous faire mieux ?' });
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
  if (V && V.k === 'd' && V.d === CH.today()) { tab('daily'); CH.vsStart(TOOL, 'Cette grille de mots croisés'); }
  else if (V) { document.querySelectorAll('#ts-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V); CH.vsStart(TOOL, 'Cette grille de mots croisés'); }
  else tab(data.cur && /^tash-level-/.test(data.cur.key) ? 'level' : 'daily');
})();
