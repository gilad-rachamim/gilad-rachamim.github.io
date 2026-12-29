// כלים ללימודים – ממיר דיבור בעברית לתרגיל (משותף למחשבון לבגרות ולמסלול התרגול).
// "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2. בלי DOM: רק פונקציות.
(function () {
  'use strict';
  function Err(msg) { this.msg = msg; }
  // =====================================================================
  //  תרגיל במילים (מדיבור או מהקלדה): "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2
  // =====================================================================
  var HE_UNIT = { 'onze': 11, 'douze': 12, 'treize': 13, 'quatorze': 14, 'quinze': 15, 'seize': 16, 'zéro': 0, 'une': 1, 'un': 1, 'deux': 2, 'deux': 2, 'deux': 2, 'deux': 2, 'deux': 2, 'deux': 2, 'trois': 3, 'trois': 3, 'trois': 3, 'trois': 3,
    'quatre': 4, 'quatre': 4, 'quatre': 4, 'cinq': 5, 'cinq': 5, 'cinq': 5, 'cinq': 5, 'six': 6, 'six': 6, 'six': 6, 'six': 6, 'sept': 7, 'sept': 7, 'sept': 7,
    'huit': 8, 'huit': 8, 'neuf': 9, 'neuf': 9, 'neuf': 9 };
  var HE_TENS = { 'vingt': 20, 'trente': 30, 'trente': 30, 'quarante': 40, 'cinquante': 50, 'soixante': 60, 'soixante': 60, 'septante': 70, 'octante': 80, 'nonante': 90 };
  // צירופים של כמה מילים קודם, ואחר כך מילה בודדת
  var HE_PHRASE = [
    [['logarithme', 'népérien'], 'ln'], [['log', 'népérien'], 'ln'],
    [['sinus', 'inverse'], 'asin'], [['cosinus', 'inverse'], 'acos'], [['tangente', 'inverse'], 'atan'],
    [['arc', 'sinus'], 'asin'], [['arc', 'cosinus'], 'acos'], [['arc', 'tangente'], 'atan'],
    [['sinus', 'moins', 'un'], 'asin'], [['cosinus', 'moins', 'un'], 'acos'], [['tangente', 'moins', 'un'], 'atan'],
    [['sinus', 'moins', '1'], 'asin'], [['cosinus', 'moins', '1'], 'acos'], [['tangente', 'moins', '1'], 'atan'],
    [['ouvrez', 'parenthèse'], '('], [['ouvrir', 'parenthèse'], '('], [['ouvre', 'parenthèse'], '('], [['parenthèse', 'ouvrante'], '('],
    [['fermez', 'parenthèse'], ')'], [['fermer', 'parenthèse'], ')'], [['ferme', 'parenthèse'], ')'], [['fin', 'parenthèse'], ')'], [['parenthèse', 'fermante'], ')'],
    [['divisé', 'par'], '/'], [['divisée', 'par'], '/'], [['divise', 'par'], '/'],
    [['puissance', 'trois'], '^ 3'], [['puissance', 'deux'], '^ 2'], [['racine', 'cubique'], 'cbrt'], [['racine', 'carrée'], 'sqrt'],
    [['pourcent', 'de'], '/ 100 *'], [['pourcents', 'de'], '/ 100 *'], [['pourcent', 'de'], '/ 100 *'], [['pourcents', 'de'], '/ 100 *']
  ];
  var HE_WORD = {
    'plus': '+', 'et': '+', 'plus': '+', 'ajouté': '+', 'moins': '-', 'moins': '-', 'fois': '*', 'multiplié': '*', 'fois': '*', 'divisé': '/', 'sur': '/', 'divise': '/',
    'puissance': '^', 'exposant': '^', 'puissance': '^', 'carré': '^ 2', 'carrée': '^ 2', 'cube': '^ 3', 'cubique': '^ 3',
    'racine': 'sqrt', 'sinus': 'sin', 'sin': 'sin', 'cosinus': 'cos', 'cos': 'cos', 'tangente': 'tan', "tan": 'tan', 'tangente': 'tan', 'tg': 'tan', "tg": 'tan', 'tan': 'tan',
    'log': 'log', 'logarithme': 'log', 'ln': 'ln', 'pi': 'pi', 'pie': 'pi', 'factorielle': '!', 'pourcent': '/ 100', 'pourcents': '/ 100', 'fermante': ')', 'réponse': 'ans', 'ans': 'ans', 'égal': '=', 'égale': '=', 'égal à': '=', 'x': 'x', 'ixe': 'x', 'y': 'y', 'ygrec': 'y', 'igrec': 'y', 'puis': ',', 'séparateur': ','
  };
  var HE_SKIP = { 'de': 1, 'degrés': 1, 'degré': 1, 'radians': 1, 'est': 1, 'combien': 1, 'le': 1, 'calcule': 1, 'calculer': 1, 'calculez': 1, 'svp': 1, 'la': 1, 'à': 1, 'au': 1, 'donne': 1, 'précédente': 1, 'quoi': 1, 'alors': 1, 'factorise': 1, 'factoriser': 1, 'factorisez': 1, 'résous': 1, 'résoudre': 1, 'résolvez': 1, 'équation': 1, 'équations': 1, 'système': 1, 'systèmes': 1, 'les': 1, 'moi': 1, 'trouve': 1, 'trouvez': 1, 'inconnue': 1, 'inconnu': 1, 'pour': 1, 'qui': 1, 'quand': 1 };
  function heToExpr(text) {
    var s = String(text).toLowerCase().replace(/\b[ld]['’]/g, '').replace(/pour[ -]?cents?/g, '%').replace(/quatre[ -]vingts?/g, 'octante').replace(/soixante[ -]dix/g, 'septante').replace(/(vingt|trente|quarante|cinquante|soixante)[ -]et[ -](un|une|onze)(?![a-zà-ÿ])/g, '$1 $2').replace(/([a-zà-ÿ])-(?=[a-zà-ÿ\d])/g, '$1 ').replace(/(\d),(\d)/g, '$1.$2').replace(/[״"׳]/g, function (c) { return c === '׳' ? "'" : ''; }).replace(/[?!,،]+(?=\s|$)/g, ' ').replace(/(\d),(\d{3})/g, '$1$2')
      .replace(/([א-ת])-(?=\d)/g, '$1 ').replace(/^([ומבלהש])(?=\d)|\s([ומבלהש])(?=\d)/g, ' $1$2 ')
      .replace(/([+\-*/×÷^()=%])/g, ' $1 ');
    var w = s.split(/\s+/).filter(Boolean), out = [], i = 0, num = null, total = 0, open = 0;
    function flush() { if (num !== null) { out.push(String(total + num)); num = null; total = 0; } }
    function addNum(v) { if (num === null) { num = 0; total = 0; } num += v; }
    function emit(t) { flush(); out.push(t); }
    while (i < w.length) {
      var x = w[i], hit = null;
      for (var p = 0; p < HE_PHRASE.length && !hit; p++) {
        var ph = HE_PHRASE[p][0], ok = true;
        for (var q = 0; q < ph.length; q++) if (w[i + q] !== ph[q]) { ok = false; break; }
        if (ok) hit = HE_PHRASE[p];
      }
      if (hit) { emit(hit[1]); if (hit[1] === '(') open++; if (hit[1] === ')') open--; i += hit[0].length; continue; }
      if (/^\d+(\.\d+)?$/.test(x)) { flush(); out.push(x); i++; continue; }
      if (/^[+\-*/×÷^()%]$/.test(x)) { emit(x === '%' ? '/ 100' : x); if (x === '(') open++; if (x === ')') open--; i++; continue; }
      if (x === '=') { emit('='); i++; continue; }
      // "ושלוש", "וחצי": ו בתחילת מילה של מספר
      var y = x.length > 1 && x[0] === 'ו' && (HE_UNIT[x.slice(1)] != null || HE_TENS[x.slice(1)] != null || /^(חצי|רבע|מאה|מאתיים|אלף|אלפיים|עשר|עשרה)$/.test(x.slice(1))) ? x.slice(1) : x;
      if (HE_UNIT[y] != null) { addNum(HE_UNIT[y]); i++; continue; }
      if (HE_TENS[y] != null) { addNum(HE_TENS[y]); i++; continue; }
      if (y === 'dix' || y === 'dix') { addNum(10); i++; continue; } // "שלוש עשרה" = 3 + 10
      if (y === 'cent') { addNum(100); i++; continue; }
      if (y === 'deuxcents') { addNum(200); i++; continue; }
      if (y === 'cents') { if (num === null) num = 1; num *= 100; i++; continue; }
      if (y === 'mille' || y === 'milles') { if (num === null || num === 0) num = 1; total += num * 1000; num = 0; i++; continue; }
      if (y === 'deuxmille') { if (num === null) num = 0; total += 2000; i++; continue; }
      if (y === 'demi') { if (num === null) { emit('0.5'); } else addNum(0.5); i++; continue; }
      if (y === 'quart') { if (num === null) { emit('0.25'); } else addNum(0.25); i++; continue; }
      if (x === 'virgule') {
        // ספרות אחרי הנקודה: "שתיים נקודה חמש" = 2.5
        var whole = num !== null ? total + num : 0, dec = '';
        num = null; total = 0; i++;
        while (i < w.length) {
          var d = w[i];
          if (/^\d+$/.test(d)) dec += d; else if (HE_UNIT[d] != null) dec += HE_UNIT[d]; else break;
          i++;
        }
        if (!dec) throw new Err('Des chiffres sont attendus après "virgule"');
        out.push(whole + '.' + dec); continue;
      }
      if (x === 'parenthèse') { if (open > 0 && out.length && !/^[+\-*/^(]$/.test(out[out.length - 1]) && num === null) { emit(')'); open--; } else { emit('('); open++; } i++; continue; }
      if (HE_WORD[x] != null) { emit(HE_WORD[x]); i++; continue; }
      if (HE_SKIP[x]) { i++; continue; }
      if (/^[a-zA-Z]+$/.test(x) || x === 'π' || x === '√') { emit(x); i++; continue; }
      throw new Err('Je n’ai pas compris le mot "' + x + '". Vous pouvez le corriger au clavier.');
    }
    flush();
    var e = out.join(' ').trim().replace(/\/ 100 (?=[\d(a-z])/g, '/ 100 * '); // "20 אחוז מ-50"
    if (!e) throw new Err('Je n’ai entendu aucun exercice. Réessayez, par exemple : "racine de 16 plus 3"');
    return e;
  }
  function hasHe(s) { return /[a-zà-ÿ]{2,}/i.test(String(s).replace(/\b(arcsin|arccos|arctan|asin|acos|atan|sqrt|cbrt|root|logb|log|ln|sin|cos|tan|abs|exp|ans|ncr|pi)(?![a-zà-ÿ])/gi, '')); }
  window.HeDibur = { heToExpr: heToExpr, hasHe: hasHe, Err: Err };
})();
