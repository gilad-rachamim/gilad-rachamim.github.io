// כלים ללימודים – ממיר דיבור בעברית לתרגיל (משותף למחשבון לבגרות ולמסלול התרגול).
// "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2. בלי DOM: רק פונקציות.
(function () {
  'use strict';
  function Err(msg) { this.msg = msg; }
  // =====================================================================
  //  תרגיל במילים (מדיבור או מהקלדה): "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2
  // =====================================================================
  var HE_UNIT = { 'cero': 0, 'un': 1, 'uno': 1, 'una': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5, 'seis': 6, 'siete': 7, 'ocho': 8, 'nueve': 9,
    'once': 11, 'doce': 12, 'trece': 13, 'catorce': 14, 'quince': 15, 'dieciseis': 16, 'diecisiete': 17, 'dieciocho': 18, 'diecinueve': 19,
    'veintiun': 21, 'veintiuno': 21, 'veintiuna': 21, 'veintidos': 22, 'veintitres': 23, 'veinticuatro': 24, 'veinticinco': 25, 'veintiseis': 26, 'veintisiete': 27, 'veintiocho': 28, 'veintinueve': 29 };
  var HE_TENS = { 'veinte': 20, 'treinta': 30, 'cuarenta': 40, 'cincuenta': 50, 'sesenta': 60, 'setenta': 70, 'ochenta': 80, 'noventa': 90 };
  var HUNDREDS = { 'cien': 100, 'ciento': 100, 'doscientos': 200, 'trescientos': 300, 'cuatrocientos': 400, 'quinientos': 500, 'seiscientos': 600, 'setecientos': 700, 'ochocientos': 800, 'novecientos': 900 };
  // צירופים של כמה מילים קודם, ואחר כך מילה בודדת (המילים בלי סימני הטעמה)
  var HE_PHRASE = [
    [['logaritmo', 'natural'], 'ln'], [['logaritmo', 'neperiano'], 'ln'], [['log', 'natural'], 'ln'],
    [['seno', 'inverso'], 'asin'], [['coseno', 'inverso'], 'acos'], [['tangente', 'inversa'], 'atan'],
    [['arco', 'seno'], 'asin'], [['arco', 'coseno'], 'acos'], [['arco', 'tangente'], 'atan'],
    [['seno', 'menos', 'uno'], 'asin'], [['coseno', 'menos', 'uno'], 'acos'], [['tangente', 'menos', 'uno'], 'atan'],
    [['seno', 'menos', '1'], 'asin'], [['coseno', 'menos', '1'], 'acos'], [['tangente', 'menos', '1'], 'atan'],
    [['abre', 'parentesis'], '('], [['abrir', 'parentesis'], '('], [['abra', 'parentesis'], '('], [['parentesis', 'abierto'], '('],
    [['cierra', 'parentesis'], ')'], [['cerrar', 'parentesis'], ')'], [['cierre', 'parentesis'], ')'], [['fin', 'parentesis'], ')'], [['parentesis', 'cerrado'], ')'],
    [['dividido', 'por'], '/'], [['dividido', 'entre'], '/'], [['dividida', 'por'], '/'], [['dividida', 'entre'], '/'], [['divide', 'entre'], '/'],
    [['multiplicado', 'por'], '*'], [['elevado', 'al', 'cuadrado'], '^ 2'], [['elevado', 'al', 'cubo'], '^ 3'], [['al', 'cuadrado'], '^ 2'], [['al', 'cubo'], '^ 3'],
    [['elevado', 'a', 'la'], '^'], [['elevado', 'a'], '^'], [['raiz', 'cubica'], 'cbrt'], [['raiz', 'cuadrada'], 'sqrt'], [['y', 'griega'], 'y']
  ];
  var HE_WORD = {
    'mas': '+', 'sumado': '+', 'menos': '-', 'por': '*', 'veces': '*', 'multiplicado': '*', 'dividido': '/', 'entre': '/', 'sobre': '/', 'divide': '/',
    'potencia': '^', 'elevado': '^', 'exponente': '^', 'cuadrado': '^ 2', 'cubo': '^ 3',
    'raiz': 'sqrt', 'seno': 'sin', 'sen': 'sin', 'sin': 'sin', 'coseno': 'cos', 'cos': 'cos', 'tangente': 'tan', 'tg': 'tan', 'tan': 'tan',
    'log': 'log', 'logaritmo': 'log', 'ln': 'ln', 'pi': 'pi', 'factorial': '!', 'porciento': '/ 100', 'respuesta': 'ans', 'ans': 'ans', 'igual': '=', 'x': 'x', 'equis': 'x', 'ye': 'y', 'luego': ',', 'separador': ','
  };
  var HE_SKIP = { 'de': 1, 'del': 1, 'grados': 1, 'grado': 1, 'radianes': 1, 'es': 1, 'cuanto': 1, 'el': 1, 'la': 1, 'los': 1, 'las': 1, 'a': 1, 'al': 1, 'calcula': 1, 'calcular': 1, 'calcule': 1, 'dame': 1, 'anterior': 1, 'que': 1, 'entonces': 1, 'factoriza': 1, 'factorice': 1, 'factorizar': 1, 'resuelve': 1, 'resuelva': 1, 'resolver': 1, 'ecuacion': 1, 'ecuaciones': 1, 'sistema': 1, 'sistemas': 1, 'me': 1, 'encuentra': 1, 'encuentre': 1, 'incognita': 1, 'para': 1, 'cuando': 1 };
  // בלי טעמות (ñ נשארת), כדי שגם "mas" ו-"raiz" יובנו
  function plain(t) { return t.replace(/[áéíóúü]/g, function (c) { return 'aeiouu'.charAt('áéíóúü'.indexOf(c)); }); }
  function isNum(t) { return !!t && (/^\d/.test(t) || HE_UNIT[t] != null || HE_TENS[t] != null || HUNDREDS[t] != null || t === 'diez' || t === 'mil'); }
  function heToExpr(text) {
    var s = plain(String(text).toLowerCase()).replace(/por favor/g, '').replace(/por[ -]?cientos?(?![a-zñ])/g, '%').replace(/(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|veinte) y (un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)(?![a-zñ])/g, '$1 $2').replace(/ y (?=(medio|media|cuarto)(?![a-zñ]))/g, ' ').replace(/([a-zñ])-(?=[a-zñ\d])/g, '$1 ').replace(/(\d),(\d)/g, '$1.$2').replace(/[״"׳]/g, function (c) { return c === '׳' ? "'" : ''; }).replace(/[¿¡?!,،]+(?=\s|$)/g, ' ').replace(/[¿¡]/g, ' ').replace(/(\d),(\d{3})/g, '$1$2')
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
      if (y === 'diez') { addNum(10); i++; continue; } // "שלוש עשרה" = 3 + 10
      if (HUNDREDS[y] != null) { addNum(HUNDREDS[y]); i++; continue; }
      if (y === 'mil') { if (num === null || num === 0) num = 1; total += num * 1000; num = 0; i++; continue; }
      if (y === 'medio' || y === 'media') { if (num === null) { emit('0.5'); } else addNum(0.5); i++; continue; }
      if (y === 'cuarto') { if (num === null) { emit('0.25'); } else addNum(0.25); i++; continue; }
      if (x === 'y') { emit((num !== null || /^\d/.test(out[out.length - 1] || '')) && isNum(w[i + 1]) ? '+' : 'y'); i++; continue; }
      if ((x === 'coma' || x === 'punto') && i + 1 < w.length) {
        // ספרות אחרי הנקודה: "שתיים נקודה חמש" = 2.5
        var whole = num !== null ? total + num : 0, dec = '';
        num = null; total = 0; i++;
        while (i < w.length) {
          var d = w[i];
          if (/^\d+$/.test(d)) dec += d; else if (HE_UNIT[d] != null) dec += HE_UNIT[d]; else break;
          i++;
        }
        if (!dec) throw new Err('Se esperan cifras después de "' + x + '"');
        out.push(whole + '.' + dec); continue;
      }
      if (x === 'parentesis') { if (open > 0 && out.length && !/^[+\-*/^(]$/.test(out[out.length - 1]) && num === null) { emit(')'); open--; } else { emit('('); open++; } i++; continue; }
      if (HE_WORD[x] != null) { emit(HE_WORD[x]); i++; continue; }
      if (HE_SKIP[x]) { i++; continue; }
      if (/^[a-zA-Z]+$/.test(x) || x === 'π' || x === '√') { emit(x); i++; continue; }
      throw new Err('No entendí la palabra "' + x + '". Puede corregirla con el teclado.');
    }
    flush();
    var e = out.join(' ').trim().replace(/\/ 100 (?=[\d(a-z])/g, '/ 100 * '); // "20 אחוז מ-50"
    if (!e) throw new Err('No escuché ningún ejercicio. Intente de nuevo, por ejemplo: "raíz de 16 más 3"');
    return e;
  }
  function hasHe(s) { return /[a-zà-ÿ]{2,}/i.test(plain(String(s).toLowerCase()).replace(/\b(arcsin|arccos|arctan|asin|acos|atan|sqrt|cbrt|root|logb|log|ln|sin|cos|tan|abs|exp|ans|ncr|pi)(?![a-zà-ÿ])/gi, '')); }
  window.HeDibur = { heToExpr: heToExpr, hasHe: hasHe, Err: Err };
})();
