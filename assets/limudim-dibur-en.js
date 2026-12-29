// כלים ללימודים – ממיר דיבור בעברית לתרגיל (משותף למחשבון לבגרות ולמסלול התרגול).
// "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2. בלי DOM: רק פונקציות.
(function () {
  'use strict';
  function Err(msg) { this.msg = msg; }
  // =====================================================================
  //  תרגיל במילים (מדיבור או מהקלדה): "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2
  // =====================================================================
  var HE_UNIT = { 'zero': 0, 'one': 1, 'one': 1, 'two': 2, 'two': 2, 'two': 2, 'two': 2, 'two': 2, 'two': 2, 'three': 3, 'three': 3, 'three': 3, 'three': 3,
    'four': 4, 'four': 4, 'four': 4, 'five': 5, 'five': 5, 'five': 5, 'five': 5, 'six': 6, 'six': 6, 'six': 6, 'six': 6, 'seven': 7, 'seven': 7, 'seven': 7,
    'eight': 8, 'eight': 8, 'nine': 9, 'nine': 9, 'nine': 9 };
  var HE_TENS = { 'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90 };
  // צירופים של כמה מילים קודם, ואחר כך מילה בודדת
  var HE_PHRASE = [
    [['natural', 'log'], 'ln'], [['natural', 'logarithm'], 'ln'],
    [['inverse', 'sine'], 'asin'], [['inverse', 'cosine'], 'acos'], [['inverse', 'tangent'], 'atan'],
    [['arc', 'sine'], 'asin'], [['arc', 'cosine'], 'acos'], [['arc', 'tangent'], 'atan'],
    [['inverse', 'sine', 'one'], 'asin'], [['inverse', 'cosine', 'one'], 'acos'], [['inverse', 'tangent', 'one'], 'atan'],
    [['inverse', 'sine', '1'], 'asin'], [['inverse', 'cosine', '1'], 'acos'], [['inverse', 'tangent', '1'], 'atan'],
    [['open', 'parentheses'], '('], [['open', 'brackets'], '('], [['open', 'parenthesis'], '('], [['bracket', 'open'], '('],
    [['close', 'parentheses'], ')'], [['close', 'brackets'], ')'], [['close', 'parenthesis'], ')'], [['end', 'parentheses'], ')'], [['close', 'bracket'], ')'],
    [['divide', 'by'], '/'], [['divided', 'by'], '/'], [['over', 'by'], '/'],
    [['power', 'three'], '^ 3'], [['power', 'two'], '^ 2'], [['cube', 'root'], 'cbrt'], [['square', 'root'], 'sqrt'],
    [['percent', 'from'], '/ 100 *'], [['percent', 'from'], '/ 100 *'], [['percent', 'of'], '/ 100 *'], [['percent', 'of'], '/ 100 *']
  ];
  var HE_WORD = {
    'plus': '+', 'and': '+', 'plus': '+', 'add': '+', 'minus': '-', 'minus': '-', 'times': '*', 'multiplied': '*', 'times': '*', 'over': '/', 'divide': '/', 'divided': '/',
    'power': '^', 'powers': '^', 'exponent': '^', 'squared': '^ 2', 'square': '^ 2', 'cubed': '^ 3', 'cube': '^ 3',
    'root': 'sqrt', 'sine': 'sin', 'sin': 'sin', 'cosine': 'cos', 'cos': 'cos', 'tangent': 'tan', "tan": 'tan', 'tangens': 'tan', 'tangent': 'tan', "tangent": 'tan', 'tan': 'tan',
    'log': 'log', 'logarithm': 'log', 'ln': 'ln', 'pi': 'pi', 'pie': 'pi', 'factorial': '!', 'percent': '/ 100', 'percents': '/ 100', 'close': ')', 'answer': 'ans', 'ans': 'ans', 'equals': '=', 'equal': '=', 'equal to': '=', 'ex': 'x', 'eks': 'x', 'why': 'y', 'wye': 'y', 'y': 'y', 'also': ',', 'comma': ','
  };
  var HE_SKIP = { 'of': 1, 'degrees': 1, 'degree': 1, 'radians': 1, 'this': 1, 'what': 1, 'the': 1, 'calculate': 1, 'calc': 1, 'compute': 1, 'please': 1, 'the': 1, 'by': 1, 'from': 1, 'gives': 1, 'previous': 1, 'what': 1, 'so': 1, 'factor': 1, 'factorize': 1, 'factors': 1, 'solve': 1, 'solving': 1, 'find': 1, 'equation': 1, 'equation': 1, 'system': 1, 'system': 1, 'equations': 1, 'me': 1, 'find': 1, 'finds': 1, 'unknown': 1, 'unknown': 1, 'to': 1, 'that': 1, 'when': 1 };
  function heToExpr(text) {
    var s = String(text).toLowerCase().replace(/([a-z])-(?=[a-z])/g, '$1 ').replace(/[״"׳]/g, function (c) { return c === '׳' ? "'" : ''; }).replace(/[?!,،]+(?=\s|$)/g, ' ').replace(/(\d),(\d{3})/g, '$1$2')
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
      var y = x.length > 1 && x[0] === 'and' && (HE_UNIT[x.slice(1)] != null || HE_TENS[x.slice(1)] != null || /^(חצי|רבע|מאה|מאתיים|אלף|אלפיים|עשר|עשרה)$/.test(x.slice(1))) ? x.slice(1) : x;
      if (HE_UNIT[y] != null) { addNum(HE_UNIT[y]); i++; continue; }
      if (HE_TENS[y] != null) { addNum(HE_TENS[y]); i++; continue; }
      if (y === 'ten' || y === 'ten') { addNum(10); i++; continue; } // "שלוש עשרה" = 3 + 10
      if (y === 'hundred') { num = (num || 1) * 100; i++; continue; }
      if (y === 'two hundred') { addNum(200); i++; continue; }
      if (y === 'hundreds') { if (num === null) num = 1; num *= 100; i++; continue; }
      if (y === 'thousand' || y === 'thousands') { if (num === null || num === 0) num = 1; total += num * 1000; num = 0; i++; continue; }
      if (y === 'two thousand') { if (num === null) num = 0; total += 2000; i++; continue; }
      if (y === 'half') { if (num === null) { emit('0.5'); } else addNum(0.5); i++; continue; }
      if (y === 'quarter') { if (num === null) { emit('0.25'); } else addNum(0.25); i++; continue; }
      if (x === 'point') {
        // ספרות אחרי הנקודה: "שתיים נקודה חמש" = 2.5
        var whole = num !== null ? total + num : 0, dec = '';
        num = null; total = 0; i++;
        while (i < w.length) {
          var d = w[i];
          if (/^\d+$/.test(d)) dec += d; else if (HE_UNIT[d] != null) dec += HE_UNIT[d]; else break;
          i++;
        }
        if (!dec) throw new Err('After "point" you need digits');
        out.push(whole + '.' + dec); continue;
      }
      if (x === 'parentheses') { if (open > 0 && out.length && !/^[+\-*/^(]$/.test(out[out.length - 1]) && num === null) { emit(')'); open--; } else { emit('('); open++; } i++; continue; }
      if (HE_WORD[x] != null) { emit(HE_WORD[x]); i++; continue; }
      if (HE_SKIP[x]) { i++; continue; }
      if (/^[a-zA-Z]+$/.test(x) || x === 'π' || x === '√') { emit(x); i++; continue; }
      throw new Err('I did not understand the word "' + x + '". You can fix it by typing.');
    }
    flush();
    var e = out.join(' ').trim().replace(/\/ 100 (?=[\d(a-z])/g, '/ 100 * '); // "20 אחוז מ-50"
    if (!e) throw new Err('I did not hear a problem. Try again, for example: "square root of 16 plus 3"');
    return e;
  }
  function hasHe(s) { return /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[a-z]+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|half|quarter|point|plus|minus|times|multiplied|divided|over|squared|cubed|power|root|sine|cosine|tangent|percent|factorial|equals)\b/i.test(s); }
  window.HeDibur = { heToExpr: heToExpr, hasHe: hasHe, Err: Err };
})();
