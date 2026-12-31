// כלים ללימודים – ממיר דיבור בעברית לתרגיל (משותף למחשבון לבגרות ולמסלול התרגול).
// "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2. בלי DOM: רק פונקציות.
(function () {
  'use strict';
  function Err(msg) { this.msg = msg; }
  // =====================================================================
  //  תרגיל במילים (מדיבור או מהקלדה): "שורש של 16 ועוד שלוש כפול שתיים" ← sqrt 16 + 3 * 2
  // =====================================================================
  var HE_UNIT = { 'zero': 0, 'Um': 1, 'Uma': 1, 'dois': 2, 'dois': 2, 'Duas': 2, 'Anos': 2, 'Dois': 2, 'Segunda-feira': 2, 'shalosh': 3, 'três': 3, 'três': 3, 'três': 3,
    'quatro': 4, 'Quatro': 4, 'quatro': 4, 'cinco': 5, 'cinco': 5, 'cinco': 5, 'cinco': 5, 'seis': 6, 'seis': 6, 'seis': 6, 'seis': 6, 'sete': 7, 'Sete': 7, 'sete': 7,
    'Oito': 8, 'oito': 8, 'nove': 9, 'Nove': 9, 'nove': 9 };
  var HE_TENS = { 'vinte': 20, 'trinta': 30, 'trinta': 30, 'Quarenta': 40, 'Cinquenta': 50, 'sessenta': 60, 'sessenta': 60, 'Setenta': 70, 'oitenta': 80, 'noventa': 90 };
  // צירופים של כמה מילים קודם, ואחר כך מילה בודדת
  var HE_PHRASE = [
    [['logaritmo', 'Natural'], 'ln'], [['log', 'Natural'], 'ln'],
    [['Seno', 'Invertido'], 'asin'], [['Cosseno', 'Invertido'], 'acos'], [['Tangente', 'Invertido'], 'atan'],
    [['arco', 'Seno'], 'asin'], [['arco', 'Cosseno'], 'acos'], [['arco', 'Tangente'], 'atan'],
    [['Seno', 'menos', 'Um'], 'asin'], [['Cosseno', 'menos', 'Um'], 'acos'], [['Tangente', 'menos', 'Um'], 'atan'],
    [['Seno', 'menos', '1'], 'asin'], [['Cosseno', 'menos', '1'], 'acos'], [['Tangente', 'menos', '1'], 'atan'],
    [['Patach', 'Parênteses'], '('], [['Abra', 'Parênteses'], '('], [['abrir', 'Parênteses'], '('], [['Esfíncter', 'abrir'], '('],
    [['fechada', 'Parênteses'], ')'], [['parênteses', 'Parênteses'], ')'], [['Esfíncter', 'Parênteses'], ')'], [['Fim', 'Parênteses'], ')'], [['Esfíncter', 'Esfíncter'], ')'],
    [['dividir', 'No '], '/'], [['dividido', 'No '], '/'], [['Parcial', 'No '], '/'],
    [['potência', 'terceira'], '^ 3'], [['potência', '1 segundo'], '^ 2'], [['Uma raiz', 'Terça-feira'], 'cbrt'], [['Uma raiz', 'ao quadrado'], 'sqrt'],
    [['Percentual', 'M'], '/ 100 *'], [['Porcentagens', 'M'], '/ 100 *'], [['Percentual', 'shel'], '/ 100 *'], [['Porcentagens', 'shel'], '/ 100 *']
  ];
  var HE_WORD = {
    'mais': '+', 'e': '+', 'mais': '+', 'Mais': '+', 'Menos': '-', 'menos': '-', 'Vezes': '*', 'Multiplicação': '*', 'vezes': '*', 'Parcial': '/', 'Parte': '/', 'dividir': '/',
    'Elevado a': '^', 'potência': '^', 'Forte': '^', 'Ao quadrado': '^ 2', 'Quadrado': '^ 2', 'ao cubo': '^ 3', 'ao cubo': '^ 3',
    'Uma raiz': 'sqrt', 'Seno': 'sin', 'China': 'sin', 'Cosseno': 'cos', 'cos': 'cos', 'Tangente': 'tan', "tan": 'tan', 'tan': 'tan', 'tangente': 'tan', "tangente": 'tan', 'tan': 'tan',
    'log': 'log', 'logaritmo': 'log', 'ln': 'ln', 'Pi': 'pi', 'pi': 'pi', 'Fatorial': '!', 'Percentual': '/ 100', 'Porcentagens': '/ 100', 'Esfíncter': ')', 'Responder': 'ans', 'ans': 'ans', 'Igual': '=', 'igual': '=', 'Equivale a': '=', 'x': 'x', 'ex': 'x', 'y': 'y', 'wye': 'y', 'why': 'y', 'e também': ',', 'Vírgula': ','
  };
  var HE_SKIP = { 'shel': 1, 'graus': 1, 'grau': 1, 'Radianos': 1, 'Este é': 1, 'Quanto': 1, 'Você pode verificar seus': 1, 'calcular': 1, 'computar': 1, 'calcular': 1, 'por favor': 1, 'Um ': 1, 'No ': 1, 'M': 1, 'Saídas': 1, 'anterior': 1, 'Item': 1, 'então': 1, 'fatorar': 1, 'fatorizar': 1, 'em fatores': 1, 'resolver': 1, 'resolver': 1, 'resolver': 1, 'A equação': 1, 'Equação': 1, 'sistema': 1, 'Sistema': 1, 'equações': 1, 'li': 1, 'encontrar': 1, 'encontrar': 1, 'incógnita': 1, 'incógnita': 1, 'L': 1, 'que é': 1, 'quando': 1 };
  function heToExpr(text) {
    var s = String(text).replace(/[״"׳]/g, function (c) { return c === '׳' ? "'" : ''; }).replace(/[?!,،]+(?=\s|$)/g, ' ').replace(/(\d),(\d{3})/g, '$1$2')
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
      var y = x.length > 1 && x[0] === 'e' && (HE_UNIT[x.slice(1)] != null || HE_TENS[x.slice(1)] != null || /^(חצי|רבע|מאה|מאתיים|אלף|אלפיים|עשר|עשרה)$/.test(x.slice(1))) ? x.slice(1) : x;
      if (HE_UNIT[y] != null) { addNum(HE_UNIT[y]); i++; continue; }
      if (HE_TENS[y] != null) { addNum(HE_TENS[y]); i++; continue; }
      if (y === 'dez' || y === 'Dez') { addNum(10); i++; continue; } // "שלוש עשרה" = 3 + 10
      if (y === 'cem') { addNum(100); i++; continue; }
      if (y === 'duzentos') { addNum(200); i++; continue; }
      if (y === 'centenas') { if (num === null) num = 1; num *= 100; i++; continue; }
      if (y === 'Alef' || y === 'milhares') { if (num === null || num === 0) num = 1; total += num * 1000; num = 0; i++; continue; }
      if (y === 'dois mil') { if (num === null) num = 0; total += 2000; i++; continue; }
      if (y === 'metade') { if (num === null) { emit('0.5'); } else addNum(0.5); i++; continue; }
      if (y === 'Semínima') { if (num === null) { emit('0.25'); } else addNum(0.25); i++; continue; }
      if (x === 'nekudah (ponto)') {
        // ספרות אחרי הנקודה: "שתיים נקודה חמש" = 2.5
        var whole = num !== null ? total + num : 0, dec = '';
        num = null; total = 0; i++;
        while (i < w.length) {
          var d = w[i];
          if (/^\d+$/.test(d)) dec += d; else if (HE_UNIT[d] != null) dec += HE_UNIT[d]; else break;
          i++;
        }
        if (!dec) throw new Err('São necessários dígitos depois de "ponto"');
        out.push(whole + '.' + dec); continue;
      }
      if (x === 'Parênteses') { if (open > 0 && out.length && !/^[+\-*/^(]$/.test(out[out.length - 1]) && num === null) { emit(')'); open--; } else { emit('('); open++; } i++; continue; }
      if (HE_WORD[x] != null) { emit(HE_WORD[x]); i++; continue; }
      if (HE_SKIP[x]) { i++; continue; }
      if (/^[a-zA-Z]+$/.test(x) || x === 'π' || x === '√') { emit(x); i++; continue; }
      throw new Err('Não entendi a palavra "' + x + '". Você pode corrigi-la digitando.');
    }
    flush();
    var e = out.join(' ').trim().replace(/\/ 100 (?=[\d(a-z])/g, '/ 100 * '); // "20 אחוז מ-50"
    if (!e) throw new Err('Não recebi um problema de matemática. Tente de novo, por exemplo: "raiz quadrada de 16 mais 3"');
    return e;
  }
  function hasHe(s) { return /[א-ת]/.test(s); }
  window.HeDibur = { heToExpr: heToExpr, hasHe: hasHe, Err: Err };
})();
