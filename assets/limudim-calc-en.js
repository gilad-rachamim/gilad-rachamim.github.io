// כלים ללימודים – מחשבון לבגרות (/limudim/machshevon/).
// מחשבון מדעי בעברית ללימוד בבית: מעלות/רדיאנים בולט, הסבר לכל מקש, פירוק החישוב, שבר ועיגול, היסטוריה, הקראה.
// ועוד: פותר משוואות עם שלבים, גרף ללמידה, מדריך "במחשבון שלכם" וטעויות נפוצות.
// ?mini=1 = רק המקשים (נפתח מתוך התרגול במתמטיקה). הכול נשמר רק בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cx-app') || !window.HeDibur) return;
  var KEY = 'limudim-calc';
  function load() { try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var st = load();
  st.ang = st.ang === 'rad' ? 'rad' : 'deg';
  if (st.fix == null) st.fix = 2;
  st.hist = Array.isArray(st.hist) ? st.hist.slice(0, 30) : [];
  st.model = st.model || 'es';
  var usedOnce = {};
  function used(action) { if (usedOnce[action]) return; usedOnce[action] = 1; if (window.toolUsed) window.toolUsed('machshevon', { action: action }); }
  var MINI = /[?&]mini=1/.test(location.search);
  if (MINI) document.body.classList.add('cx-mini');

  // =====================================================================
  //  מנוע החישוב: קורא תרגיל, בונה עץ, ומחשב (עם רישום של כל פעולה)
  // =====================================================================
  var Err = window.HeDibur.Err; // אותה מחלקת שגיאה כמו בממיר הדיבור
  var FN = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, ln: 1, log: 1, sqrt: 1, cbrt: 1, abs: 1, exp: 1, logb: 2, root: 2, ncr: 2 };
  var NAMES = ['arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'root', 'logb', 'log', 'ln', 'sin', 'cos', 'tan', 'abs', 'exp', 'ans', 'ncr', 'pi', 'a', 'b', 'c', 'e', 'x', 'y'];
  function norm(s) {
    return String(s)
      .replace(/sin⁻¹/g, 'asin').replace(/cos⁻¹/g, 'acos').replace(/tan⁻¹/g, 'atan')
      .replace(/⁻¹/g, '^(-1)').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/[×·∙]/g, '*').replace(/[÷:]/g, '/').replace(/[−–—]/g, '-')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/°/g, '')
      .replace(/Ans/g, 'ans').replace(/nCr/g, 'ncr').replace(/;/g, ',')
      .toLowerCase();
  }
  function tokenize(s) {
    var t = [], i = 0, m;
    s = norm(s);
    while (i < s.length) {
      var ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if ((m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/))) { t.push({ k: 'n', v: parseFloat(m[1]) }); i += m[1].length; continue; }
      if (/[a-z]/.test(ch)) {
        var hit = null;
        for (var j = 0; j < NAMES.length; j++) if (s.substr(i, NAMES[j].length) === NAMES[j]) { hit = NAMES[j]; break; }
        if (!hit) throw new Err('I did not recognize "' + s.slice(i).match(/^[a-z]+/)[0] + '"');
        i += hit.length;
        t.push({ k: 'id', v: { arcsin: 'asin', arccos: 'acos', arctan: 'atan', c: 'ncr' }[hit] || hit });
        continue;
      }
      if ('+-*/^!(),'.indexOf(ch) >= 0) { t.push({ k: ch }); i++; continue; }
      throw new Err('The character "' + ch + '" is not recognized by the calculator');
    }
    return t;
  }
  function parse(src) {
    var t = tokenize(src), p = 0, open = 0;
    if (!t.length) throw new Err('');
    function peek() { return t[p] || { k: 'end' }; }
    function eat(k) { if (peek().k === k) { p++; return true; } return false; }
    function startsValue(tk) { return tk.k === 'n' || tk.k === 'id' || tk.k === '('; }
    function expr() {
      var a = term();
      for (;;) {
        if (eat('+')) a = { t: 'op', op: '+', a: a, b: term() };
        else if (eat('-')) a = { t: 'op', op: '-', a: a, b: term() };
        else return a;
      }
    }
    function term() {
      var a = unary();
      for (;;) {
        if (eat('*')) a = { t: 'op', op: '*', a: a, b: unary() };
        else if (eat('/')) a = { t: 'op', op: '/', a: a, b: unary() };
        else if (startsValue(peek())) a = { t: 'op', op: '*', a: a, b: unary(), imp: 1 };
        else return a;
      }
    }
    function unary() {
      if (eat('-')) return { t: 'neg', a: unary() };
      if (eat('+')) return unary();
      return power();
    }
    function power() {
      var a = postfix();
      if (eat('^')) { if (peek().k === 'end') throw new Err('A number is missing after the power'); return { t: 'op', op: '^', a: a, b: unary() }; }
      return a;
    }
    function postfix() {
      var a = primary();
      while (peek().k === '!') { p++; a = { t: 'fact', a: a }; }
      return a;
    }
    function close() {
      if (eat(')')) { open--; return; }
      if (peek().k === 'end') return; // כמו במחשבון: סוגר שחסר בסוף נסגר לבד
      throw new Err('A closing bracket ")" is missing');
    }
    function primary() {
      var tk = peek();
      if (tk.k === 'n') { p++; return { t: 'num', v: tk.v }; }
      if (tk.k === '(') { p++; open++; var e = expr(); close(); return { t: 'par', a: e }; }
      if (tk.k === 'id') {
        p++;
        if (tk.v === 'pi') return { t: 'const', n: 'pi', v: Math.PI };
        if (tk.v === 'e') return { t: 'const', n: 'e', v: Math.E };
        if (tk.v === 'ans') return { t: 'ans' };
        if (tk.v === 'x' || tk.v === 'y') return { t: 'var', n: tk.v };
        if (tk.v === 'a' || tk.v === 'b') return { t: 'mem', n: tk.v };
        var n = FN[tk.v], args = [];
        if (eat('(')) {
          open++;
          if (peek().k !== 'end') {
            args.push(expr());
            while (eat(',')) args.push(expr());
          }
          close();
        } else {
          if (peek().k === 'end') throw new Err('A number is missing after ' + shown(tk.v));
          args.push(power());
        }
        if (args.length !== n) throw new Err(n === 2 ? shown(tk.v) + ' needs two numbers with a comma between them, for example ' + ({ logb: 'logb(2, 8)', root: 'root(3, 8)', ncr: 'C(5, 2)' })[tk.v] : 'A number is missing inside ' + shown(tk.v) + '( )');
        return { t: 'fn', f: tk.v, args: args };
      }
      if (tk.k === 'end') throw new Err('The expression is not finished');
      if (tk.k === ')') throw new Err('There is a closing bracket ")" with no opening bracket');
      throw new Err('A number is missing before "' + ({ '*': '×', '/': '÷' }[tk.k] || tk.k) + '"');
    }
    var tree = expr();
    if (p < t.length) throw new Err(t[p].k === ')' ? 'There is a closing bracket ")" with no opening bracket' : 'Something is out of place in the expression');
    return tree;
  }
  function shown(f) { return { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', sqrt: '√', cbrt: '∛', ncr: 'nCr', logb: 'log', root: 'ⁿ√', exp: 'e^' }[f] || f; }
  function clean(v) { if (!isFinite(v)) return v; if (Math.abs(v) < 1e-11) return 0; return +v.toPrecision(12); }
  function fact(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }

  // מחשב עץ. env: { ang, ans, x, rec } – rec אוסף "איך הגעתי לזה"
  function ev(n, env) {
    var v, a, b;
    switch (n.t) {
      case 'num': return n.v;
      case 'const': return n.v;
      case 'ans': return env.ans || 0;
      case 'mem': if (!st.mem || st.mem[n.n] == null) throw new Err('Nothing is saved yet in' + n.n.toUpperCase() + '. Calculate, then press →' + n.n.toUpperCase()); return st.mem[n.n];
      case 'var': if (env.x == null) throw new Err('There is ' + (n.n || 'x') + 'here. To solve, write an equation with =, for example 2x + 3 = 7'); return n.n === 'y' ? (env.y || 0) : env.x;
      case 'par': return ev(n.a, env);
      case 'neg': return -ev(n.a, env);
      case 'fact':
        a = ev(n.a, env);
        if (a < 0 || a !== Math.round(a)) throw new Err('Factorial (!) works only on a positive whole number');
        if (a > 170) throw new Err('The number is too large for factorial');
        v = fact(a); rec(env, n, v, a); return v;
      case 'op':
        a = ev(n.a, env); b = ev(n.b, env);
        if (n.op === '/' && b === 0) throw new Err('You cannot divide by 0');
        if (n.op !== '^') { v = clean(n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : a / b); rec(env, n, v, a, b); return v; }
        if (n.op === '^') {
          if (a < 0 && b !== Math.round(b)) {
            var q = 1 / b, qi = Math.round(q);
            if (Math.abs(q - qi) < 1e-9 && qi % 2) v = -Math.pow(-a, b);
            else throw new Err('There is no such power of a negative number (in real numbers)');
          } else v = Math.pow(a, b);
          if (a === 0 && b < 0) throw new Err('You cannot divide by 0 (0 to a negative power)');
          v = clean(v);
          rec(env, n, v, a, b);
          return v;
        }
        break;
      case 'fn':
        var x = ev(n.args[0], env), y = n.args[1] ? ev(n.args[1], env) : null, deg = env.ang === 'deg', f = n.f;
        var toR = deg ? Math.PI / 180 : 1;
        if (f === 'sin') v = Math.sin(x * toR);
        else if (f === 'cos') v = Math.cos(x * toR);
        else if (f === 'tan') {
          if (deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-9) throw new Err('tan of ' + fmtN(x) + '° is undefined (cos is 0 there)');
          v = Math.tan(x * toR); if (Math.abs(v) > 1e13) throw new Err('tan is undefined here (cos is 0)');
        }
        else if (f === 'asin' || f === 'acos') {
          if (x < -1 - 1e-12 || x > 1 + 1e-12) throw new Err(shown(f) + ' accepts only a number between -1 and 1. Got ' + fmtN(x));
          x = Math.max(-1, Math.min(1, x)); v = (f === 'asin' ? Math.asin(x) : Math.acos(x)) / toR;
        }
        else if (f === 'atan') v = Math.atan(x) / toR;
        else if (f === 'ln' || f === 'log') {
          if (x <= 0) throw new Err(f + ' works only for a positive number. ' + f + '(' + fmtN(x) + ') does not exist');
          v = f === 'ln' ? Math.log(x) : Math.log10(x);
        }
        else if (f === 'logb') {
          if (x <= 0 || x === 1) throw new Err('The log base must be positive and different from 1');
          if (y <= 0) throw new Err('log works only for a positive number');
          v = Math.log(y) / Math.log(x);
        }
        else if (f === 'sqrt') { if (x < 0) throw new Err('A negative number has no square root (in real numbers)'); v = Math.sqrt(x); }
        else if (f === 'cbrt') v = Math.cbrt(x);
        else if (f === 'root') {
          if (x === 0) throw new Err('A root of order 0 does not exist');
          if (y < 0) { if (x === Math.round(x) && Math.abs(x) % 2 === 1) v = -Math.pow(-y, 1 / x); else throw new Err('An even root of a negative number does not exist'); }
          else v = Math.pow(y, 1 / x);
        }
        else if (f === 'abs') v = Math.abs(x);
        else if (f === 'exp') v = Math.exp(x);
        else if (f === 'ncr') {
          if (x !== Math.round(x) || y !== Math.round(y) || x < 0 || y < 0) throw new Err('nCr works only for positive whole numbers');
          if (y > x) throw new Err('In C(n, k), k must be less than or equal to n');
          v = 1; for (var i = 1; i <= y; i++) v = v * (x - y + i) / i; v = Math.round(v);
        }
        v = clean(v);
        if (!isFinite(v)) throw new Err('The number came out too large');
        rec(env, n, v, x, y);
        return v;
    }
    throw new Err('Something is out of place in the expression');
  }
  function rec(env, n, v, x, y) { if (env.rec && env.rec.length < 14) env.rec.push({ n: n, v: v, x: x, y: y }); }

  // הצגת עץ בחזרה כטקסט קריא
  function fmtN(v) {
    if (typeof v !== 'number') return String(v);
    if (!isFinite(v)) return '∞';
    var s = Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(6).replace(/\.?0+e/, 'e') : String(+v.toPrecision(10));
    return s.replace(/^-/, '−');
  }
  function show(n, ang) {
    switch (n.t) {
      case 'num': return fmtN(n.v);
      case 'const': return n.n === 'pi' ? 'π' : 'e';
      case 'ans': return 'Ans';
      case 'var': return n.n || 'x';
      case 'mem': return n.n.toUpperCase();
      case 'par': return '(' + show(n.a, ang) + ')';
      case 'neg': return '−' + show(n.a, ang);
      case 'fact': return show(n.a, ang) + '!';
      case 'op':
        if (n.op === '^') return show(n.a, ang) + (n.b.t === 'num' && n.b.v === 2 ? '²' : n.b.t === 'neg' && n.b.a.t === 'num' && n.b.a.v === 1 ? '⁻¹' : '^' + show(n.b, ang));
        if (n.imp && n.b.t !== 'num') return show(n.a, ang) + show(n.b, ang);
        return show(n.a, ang) + ' ' + { '+': '+', '-': '−', '*': '×', '/': '÷' }[n.op] + ' ' + show(n.b, ang);
      case 'fn':
        var deg = ang === 'deg' && /^(sin|cos|tan)$/.test(n.f) ? '°' : '';
        if (n.f === 'ncr') return 'C(' + show(n.args[0], ang) + ', ' + show(n.args[1], ang) + ')';
        if (n.f === 'logb') return 'log' + sub(show(n.args[0], ang)) + '(' + show(n.args[1], ang) + ')';
        if (n.f === 'root') return show(n.args[0], ang) + '√(' + show(n.args[1], ang) + ')';
        return shown(n.f) + '(' + show(n.args[0], ang) + deg + ')';
    }
    return '';
  }
  function sub(s) { var m = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' }; return /^\d+$/.test(s) ? s.replace(/\d/g, function (d) { return m[d]; }) : '_' + s; }
  function words(n) { // תיאור במילים לשורת "איך הגעתי לזה"
    var f = n.t === 'fn' ? n.f : n.t === 'fact' ? '!' : n.op;
    return { sin: 'sine', cos: 'cosine', tan: 'tangent', asin: 'the angle whose sine is', acos: 'the angle whose cosine is', atan: 'the angle whose tangent is', ln: 'natural logarithm', log: 'base-10 logarithm', logb: 'logarithm', sqrt: 'root', cbrt: 'cube root', root: 'root', abs: 'absolute value', exp: 'e to a power', ncr: 'combinations', '!': 'factorial', '^': 'power' }[f] || '';
  }

  // שבר מתוך מספר עשרוני (שברים משולבים), עד מכנה 1000
  function toFrac(v) {
    if (!isFinite(v) || v === Math.round(v) || Math.abs(v) > 1e6) return null;
    var s = v < 0 ? -1 : 1, x = Math.abs(v), h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
    for (var i = 0; i < 20; i++) {
      var a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > 1000) break;
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      if (Math.abs(x - h1 / k1) < 1e-9 * Math.max(1, x)) return [s * h1, k1];
      b = 1 / (b - a); if (!isFinite(b)) break;
    }
    return null;
  }
  function evalStr(src, env) { return ev(parse(src), env); }

  // תרגיל במילים (מדיבור או מהקלדה): בקובץ המשותף /assets/limudim-dibur.js
  var heToExpr = window.HeDibur.heToExpr, hasHe = window.HeDibur.hasHe;

  // =====================================================================
  //  מסך המחשבון
  // =====================================================================
  var inp = $('cx-in'), res = $('cx-res'), extra = $('cx-extra'), why = $('cx-why');
  var ans = typeof st.ans === 'number' ? st.ans : 0, justEval = false, lastTree = null, lastVal = null;

  // הסבר לכל מקש + איפה הוא במחשבון רגיל [כותרת, הסבר, קסיו ES, קסיו ClassWiz, TI]
  var INFO = {
    'sin(': ['sin – sine', 'In a right triangle: the side opposite the angle divided by the hypotenuse. You enter an angle and get a number between -1 and 1. sin(30°) = 0.5.', 'sin', 'sin', 'SIN'],
    'cos(': ['cos – cosine', 'The side next to the angle divided by the hypotenuse. cos(60°) = 0.5.', 'cos', 'cos', 'COS'],
    'tan(': ['tan – tangent', 'The side opposite the angle divided by the side next to it. tan(45°) = 1. At 90° it is undefined.', 'tan', 'tan', 'TAN'],
    'sin⁻¹(': ['sin⁻¹ – the angle whose sine is the number', 'The reverse of sin: enter a number between -1 and 1 and get an angle. sin⁻¹(0.5) = 30°. It is not "1 divided by sin".', 'SHIFT then sin', 'SHIFT then sin', '2nd then SIN'],
    'cos⁻¹(': ['cos⁻¹ – the angle whose cosine is the number', 'The reverse of cos. cos⁻¹(0.5) = 60°. This is how you find an angle with the law of cosines.', 'SHIFT then cos', 'SHIFT then cos', '2nd then COS'],
    'tan⁻¹(': ['tan⁻¹ – the angle whose tangent is the number', 'The reverse of tan. Accepts any number. tan⁻¹(1) = 45°. This is how you find an angle from the slope of a line.', 'SHIFT then tan', 'SHIFT then tan', '2nd then TAN'],
    'ln(': ['ln – natural logarithm', 'The power you must raise e (about 2.718) to in order to get the number. ln(e) = 1 and ln(1) = 0. Positive numbers only.', 'ln', 'ln', 'LN'],
    'log(': ['log – base-10 logarithm', 'The power you must raise 10 to in order to get the number. log(1000) = 3.', 'log', 'log', 'LOG'],
    'logb(': ['Logarithm with any base', 'Write the base first, a comma, then the number: logb(2, 8) = 3, because 2³ = 8. If there is no such key: log(8) ÷ log(2).', 'The log■□ key (on fx-82MS: log(8) ÷ log(2))', 'The log■□ key', 'LOG(8) ÷ LOG(2)'],
    'e^(': ['eˣ – e to the power of', 'The reverse of ln. e^(1) = 2.718..., and e^(ln 5) = 5. Used in growth and decay.', 'SHIFT then ln', 'SHIFT then ln', '2nd then LN'],
    '√(': ['√ – square root', 'The number whose square gives what is under the root. √(16) = 4. When there is an expression under the root, all of it goes inside the brackets.', '√■', '√■', '2nd then x²'],
    '²': ['x² – squared', 'Multiplies the number by itself. Note: ‎−3² = ‎−9, but (‎−3)² = 9.', 'x²', 'x²', 'x²'],
    '^': ['xʸ – power', 'Any power: 2^5 = 32. A negative power means "one divided by": 2^(−1) = 0.5. A power of one half is a root.', 'x■ (on fx-82MS: ^)', 'x■', '^'],
    'root(': ['ⁿ√ – nth root', 'Write the order of the root, a comma, then the number: root(3, 8) = 2, because 2³ = 8.', 'SHIFT then x■ (shows ■√□)', 'SHIFT then x■', '2nd then ^ (ˣ√)'],
    '⁻¹': ['x⁻¹ – one divided by', '5⁻¹ = 1 ÷ 5 = 0.2. Handy for flipping a fraction.', 'x⁻¹', 'x⁻¹', 'x⁻¹'],
    '(': ['Parentheses', 'What is inside the parentheses is calculated first. Every bracket you open must be closed.', '( )', '( )', '( )'],
    ')': ['Closing bracket', 'Closes what was opened. If you forget it at the end, the calculator closes it for you. In the middle of an expression it already changes the answer.', ')', ')', ')'],
    'π': ['π – pi', 'The ratio of a circle\'s circumference to its diameter, about 3.14159. Area of a circle: πr². Use the key rather than 3.14 so you do not lose precision.', 'SHIFT then ×10ˣ', 'SHIFT then ×10ˣ', 'π'],
    'e': ['e – Euler\'s number', 'About 2.71828. The base of ln and of eˣ.', 'SHIFT ln then 1 (that is, e¹)', 'SHIFT ln then 1, or ALPHA ×10ˣ', '2nd LN then 1'],
    'C(': ['nCr – number of combinations', 'In how many ways you can choose k out of n when order does not matter. Write C(n, k): C(5, 2) = 10. Used in the binomial distribution.', 'n, then SHIFT ÷ (nCr), then k', 'n, then SHIFT ÷ (nCr), then k', 'n, then PRB → nCr, then k'],
    '!': ['x! – factorial', '4! = 4·3·2·1 = 24. The number of ways to line up 4 things.', 'SHIFT then x⁻¹ (x!)', 'SHIFT then x⁻¹ (x!)', 'PRB ← !'],
    'Ans': ['Ans – previous result', 'Continue from the full result, without copying and without rounding in the middle, so you do not lose precision.', 'Ans', 'Ans', '2nd then (−) (ANS)'],
    '×': ['× – times', 'Multiplication. You can also write 2π or 3sin(30) without a multiplication sign.', '×', '×', '×'],
    '÷': ['÷ – divided by', 'Division. When the denominator is an expression, put it in parentheses: 1 ÷ (2 × 4).', '÷ (or the fraction key ■/□)', '÷ (or the fraction key)', '÷ (or n/d)'],
    '−': ['− – minus', 'Subtraction. For a negative number (like ‎−3) a regular calculator has a separate key: (−).', '− to subtract, (−) for a negative number', '− to subtract, (−) for a negative number', '− to subtract, (−) for a negative number'],
    '+': ['+ – plus', 'Addition.', '+', '+', '+'],
    '=': ['= – calculate', 'Calculates the expression and saves the result in Ans and in the history.', '=', 'EXE', 'enter'],
    'del': ['⌫ – delete', 'Deletes the character or operation before the cursor.', 'DEL', 'DEL', 'delete'],
    'ac': ['AC – clear', 'Clears the expression. Ans and the history stay.', 'AC', 'AC', 'clear']
  };
  var MODELS = { es: 2, ex: 3, ti: 4 }, whyKey = null;
  var MODEL_NAME = { es: 'On Casio (fx-82ES / fx-991ES)', ex: 'On Casio ClassWiz', ti: 'On Texas TI-30' };
  function showWhy(k) {
    var i = INFO[k]; if (!i) return; whyKey = k;
    why.innerHTML = '<b>' + esc(i[0]) + '</b> ' + esc(i[1]) + '<span class="cx-mk">' + MODEL_NAME[st.model] + ': <kbd>' + esc(i[MODELS[st.model]]) + '</kbd></span>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var MULTI = ['sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'sin(', 'cos(', 'tan(', 'logb(', 'log(', 'ln(', 'root(', 'e^(', '√(', 'C(', 'Ans', '⁻¹'];
  function caret() { var s = inp.selectionStart, e = inp.selectionEnd; if (s == null) s = e = inp.value.length; return [s, e]; }
  function put(txt) {
    var c = caret(), v = inp.value;
    inp.value = v.slice(0, c[0]) + txt + v.slice(c[1]);
    var pos = c[0] + txt.length;
    try { inp.setSelectionRange(pos, pos); } catch (e) {}
  }
  function del() {
    var c = caret(), v = inp.value;
    if (c[0] !== c[1]) { inp.value = v.slice(0, c[0]) + v.slice(c[1]); try { inp.setSelectionRange(c[0], c[0]); } catch (e) {} return; }
    if (!c[0]) return;
    var before = v.slice(0, c[0]), cut = 1;
    for (var i = 0; i < MULTI.length; i++) if (before.slice(-MULTI[i].length) === MULTI[i]) { cut = MULTI[i].length; break; }
    inp.value = v.slice(0, c[0] - cut) + v.slice(c[0]);
    try { inp.setSelectionRange(c[0] - cut, c[0] - cut); } catch (e) {}
  }
  function press(k) {
    if ((k !== '=' && k !== ')') || !whyKey) showWhy(k);
    if (k === '=') return commit();
    if (k === 'ac') { inp.value = ''; justEval = false; preview(); return; }
    if (k === 'del') { if (justEval) { justEval = false; inp.setSelectionRange(inp.value.length, inp.value.length); } del(); preview(); return; }
    if (justEval) {
      // אחרי "=": פעולה ממשיכה מהתוצאה, ומספר מתחיל תרגיל חדש
      if (/^[+−×÷^²!]$|^⁻¹$/.test(k)) inp.value = 'Ans';
      else inp.value = '';
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      justEval = false;
    }
    if (k === 'logb(' || k === 'root(' || k === 'C(') { put(k + ', )'); var c = caret(); try { inp.setSelectionRange(c[0] - 3, c[0] - 3); } catch (e) {} }
    else put(k);
    preview();
  }
  function compute(src) {
    var env = { ang: st.ang, ans: ans, rec: [] };
    if (hasHe(src)) src = heToExpr(src);
    src = src.replace(/=\s*$/, '');
    var tree = parse(src), v = ev(tree, env);
    return { tree: tree, v: v, rec: env.rec };
  }
  function fixed(v) {
    if (st.fix < 0 || v === Math.round(v)) return null;
    var r = +v.toFixed(st.fix);
    if (r === v) return null;
    return r.toFixed(st.fix).replace(/^-/, '−');
  }
  function isAngleOut(tree) { return tree.t === 'fn' && /^a(sin|cos|tan)$/.test(tree.f) && st.ang === 'deg'; }
  function trigHints(tree) {
    var h = [];
    (function walk(n) {
      if (!n || typeof n !== 'object') return;
      if (n.t === 'fn' && /^(sin|cos|tan)$/.test(n.f)) {
        var a = n.args[0], hasPi = JSON.stringify(a).indexOf('"pi"') >= 0;
        if (st.ang === 'rad' && a.t === 'num' && a.v >= 15 && a.v <= 360 && a.v % 15 === 0) h.push('rad');
        if (st.ang === 'deg' && hasPi) h.push('deg');
      }
      ['a', 'b'].forEach(function (k) { walk(n[k]); }); (n.args || []).forEach(walk);
    })(tree);
    return h;
  }
  function preview() {
    var src = inp.value.trim();
    res.classList.remove('err'); res.classList.add('soft');
    extra.innerHTML = '';
    if (!src) { res.textContent = ''; return; }
    try { var r = compute(src); res.textContent = '= ' + fmtN(r.v) + (isAngleOut(r.tree) ? '°' : ''); }
    catch (e) { res.textContent = ''; }
  }
  function commit(byVoice) {
    if (!byVoice) lastHeard = null;
    var src = inp.value.trim();
    if (!src) return;
    res.classList.remove('soft');
    try {
      if (trySolve(src, byVoice)) { if (!byVoice) lastHeard = null; return; }
      var r = compute(src), said = hasHe(src) ? src : null;
      if (said) { src = show(r.tree, st.ang); inp.value = src; }
      ans = r.v; st.ans = ans; lastTree = r.tree; lastVal = r.v;
      var deg = isAngleOut(r.tree) ? '°' : '';
      res.classList.remove('err');
      res.textContent = '= ' + fmtN(r.v) + deg;
      var ex = [], fr = toFrac(r.v), fx = fixed(r.v);
      if (fx && (MINI || EXAM)) ex.push('<span>Rounded to' + (st.fix === 1 ? 'one decimal place' : st.fix + ' decimal places') + ': <b dir="ltr">' + fx + deg + '</b></span>'); void fr;
      trigHints(r.tree).forEach(function (h) {
        ex.push(h === 'rad'
          ? '<span class="cx-alert">⚠️ The calculator is in <b>radians</b> mode. If you meant degrees (as in most Bagrut questions), the answer is different. <button type="button" class="linkish" data-setang="deg">Switch to degrees</button></span>'
          : '<span class="cx-alert">⚠️ There is π inside an angle, which usually means radians. The calculator is in <b>degrees</b> mode. <button type="button" class="linkish" data-setang="rad">Switch to radians</button></span>');
      });
      if (said) ex.unshift('<span>' + (byVoice ? '🎤 I heard' : '✍️ I understood') + ': "' + esc(said) + '"</span>');
      extra.innerHTML = ex.join('');
      if (byVoice) speak(sayExpr(src) + ' equals ' + sayNum(r.v) + (deg ? ' degrees' : ''));
      steps(r);
      afterCommit(r, byVoice);
      st.hist.unshift({ e: src, r: fmtN(r.v) + deg, a: st.ang });
      st.hist = st.hist.slice(0, 30); save(); hist();
      justEval = true;
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      used('calc');
    } catch (e) {
      if (!(e instanceof Err)) throw e;
      res.classList.add('err');
      res.textContent = e.msg || '';
      extra.innerHTML = '';
      $('cx-steps-p').hidden = true;
      afterError(e.msg);
    }
  }
  function hist() {
    var ol = $('cx-hist');
    ol.innerHTML = st.hist.map(function (h, i) {
      return '<li><button type="button" data-h="' + i + '"><span dir="ltr" class="e">' + esc(h.e) + '</span><span dir="ltr" class="r">= ' + esc(h.r) + '</span>' + (h.a === 'rad' ? '<small>RAD</small>' : '') + '</button></li>';
    }).join('');
    $('cx-hempty').hidden = st.hist.length > 0;
    $('cx-hclear').hidden = !st.hist.length;
  }
  $('cx-hist').addEventListener('click', function (e) {
    var b = e.target.closest('[data-h]'); if (!b) return;
    var h = st.hist[+b.dataset.h]; if (!h) return;
    inp.value = h.e; justEval = false; preview();
    $('cx-app').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('cx-hclear').addEventListener('click', function () { st.hist = []; save(); hist(); });

  $('cx-keys').addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    press(b.dataset.k);
  });
  inp.addEventListener('input', function () { justEval = false; preview(); });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); commit(); }
    else if (e.key === 'Escape') { e.preventDefault(); press('ac'); }
  });
  extra.addEventListener('click', function (e) { var b = e.target.closest('[data-setang]'); if (b) { setAng(b.dataset.setang); commit(); } });

  // מעלות / רדיאנים
  function setAng(a) {
    st.ang = a; save();
    var b = $('cx-ang');
    b.querySelectorAll('[data-a]').forEach(function (s) { s.classList.toggle('on', s.dataset.a === a); });
    b.classList.toggle('rad', a === 'rad');
    b.setAttribute('aria-label', 'Angle mode: ' + (a === 'deg' ? 'degrees' : 'radians') + '. Press to switch');
    $('cx-ang-d').textContent = a === 'deg' ? 'In the Bagrut it is almost always degrees' : 'Radians: for functions like sin(x) in function analysis';
    preview();
  }
  $('cx-ang').addEventListener('click', function () {
    setAng(st.ang === 'deg' ? 'rad' : 'deg');
    why.innerHTML = '<b>Degrees or radians.</b> This is the most common Bagrut mistake: sin(30) in degrees is 0.5, and in radians ‎−0.988. In triangle questions it is always degrees.<span class="cx-mk">' + MODEL_NAME[st.model] + ': <kbd>' + esc(GUIDE[0][2 + MODELS[st.model] - 2]) + '</kbd></span>';
    if (inp.value.trim() && !justEval) preview(); else if (justEval) commit();
  });
  $('cx-fix').value = String(st.fix);
  $('cx-fix').addEventListener('change', function () { st.fix = +this.value; save(); if (justEval) commit(); });
  $('cx-kb').addEventListener('click', function () {
    var on = inp.getAttribute('inputmode') === 'none';
    inp.setAttribute('inputmode', on ? 'text' : 'none');
    this.setAttribute('aria-pressed', on ? 'true' : 'false');
    inp.blur(); inp.focus();
  });

  // ---------- הקראה ----------
  var voice = null;
  function pickVoice() { try { var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); }); voice = v[0] || null; } catch (e) {} }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } else $('cx-say').hidden = true;
  function sayNum(v) { return fmtN(v).replace('−', 'minus ').replace('.', ' point '); }
  function sayExpr(s) {
    return ' ' + s.replace(/sin⁻¹/g, ' the angle whose sine is ').replace(/cos⁻¹/g, ' the angle whose cosine is ').replace(/tan⁻¹/g, ' the angle whose tangent is ')
      .replace(/sin/g, ' sine ').replace(/cos/g, ' cosine ').replace(/tan/g, ' tangent ').replace(/ln/g, ' natural logarithm of ').replace(/log/g, ' log ')
      .replace(/√/g, ' root ').replace(/²/g, ' squared ').replace(/⁻¹/g, ' to the power of minus one ').replace(/\^/g, ' to the power of ').replace(/×|\*/g, ' times ')
      .replace(/÷|\//g, ' divided by ').replace(/[−-]/g, ' minus ').replace(/\+/g, ' plus ').replace(/π/g, ' pi ').replace(/Ans/g, ' the previous result ')
      .replace(/\(/g, ' ').replace(/\)/g, ' ').replace(/\./g, ' point ').replace(/!/g, ' factorial ').replace(/C/g, ' combinations ');
  }
  $('cx-say').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) return;
    var t = inp.value.trim() ? sayExpr(inp.value) : '';
    if (lastVal != null && justEval) t += ' equals ' + sayNum(lastVal) + (isAngleOut(lastTree) ? ' degrees' : '');
    else if (!t) t = why.textContent;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t.replace(/\s+/g, ' ')); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = 0.95;
    speechSynthesis.speak(u);
    used('say');
  });


  // ---------- להגיד תרגיל בקול (זיהוי דיבור של הדפדפן, עברית) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, recog = null, listening = false, mic = $('cx-mic');
  function speak(t) {
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t.replace(/\s+/g, ' ')); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function micUi(on) {
    listening = on; mic.classList.toggle('on', on); mic.setAttribute('aria-pressed', on ? 'true' : 'false');
    mic.textContent = on ? '⏹ Listening… stop' : '🎤 Say it aloud';
  }
  function heard(alts) {
    // עוברים על האפשרויות שהדפדפן שמע, עד אחת שהיא תרגיל תקין
    var firstErr = null;
    lastHeard = alts[0] || ''; alts = alts.map(applyFix);
    for (var i = 0; i < alts.length; i++) {
      try { var e0 = (hasHe(alts[i]) ? heToExpr(alts[i]) : alts[i]).replace(/=\s*$/, ''), v0 = varsIn(e0); if (!(v0.x || v0.y || e0.indexOf('=') >= 0)) compute(alts[i]); inp.value = alts[i]; justEval = false; commit(true); return; }
      catch (e) { if (!(e instanceof Err)) throw e; if (!firstErr) firstErr = e; }
    }
    inp.value = alts[0] || ''; justEval = false;
    res.classList.remove('soft'); res.classList.add('err');
    res.textContent = (firstErr && firstErr.msg) || 'I did not understand. Try again';
    extra.innerHTML = '<span>🎤 I heard: "' + esc(alts[0] || '') + '". You can correct it by typing and press =</span><span><button type="button" class="linkish" data-vfix>✏️ Fix it and remember for next time</button></span>';
  }
  mic.addEventListener('click', function () {
    used('voice');
    if (!SR) {
      why.innerHTML = '<b>Speech recognition is not available here.</b> It works in Chrome on an Android phone or on a computer. Meanwhile you can type the problem in words, for example <span dir="ltr">"square root of 16 plus 3"</span>, or press "⌨ Phone keyboard" and use the keyboard microphone.';
      return;
    }
    if (listening && recog) { recog.stop(); return; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    recog = new SR(); recog.lang = 'en-US'; recog.interimResults = true; recog.maxAlternatives = 4; recog.continuous = false;
    var got = false;
    recog.onresult = function (e) {
      var r = e.results[e.results.length - 1];
      if (!r.isFinal) { res.classList.remove('err'); res.classList.add('soft'); res.textContent = '🎤 ' + r[0].transcript; return; }
      got = true;
      var alts = []; for (var i = 0; i < r.length; i++) alts.push(r[i].transcript.trim());
      heard(alts);
    };
    recog.onerror = function (e) {
      var m = { 'not-allowed': 'Please allow the calculator to use the microphone (in the popup, or in the site settings).', 'service-not-allowed': 'Please allow the calculator to use the microphone.', 'no-speech': 'I did not hear anything. Press 🎤 again and speak.', 'network': 'Speech recognition needs an internet connection.', 'audio-capture': 'No microphone found.' }[e.error];
      if (m) { res.classList.remove('soft'); res.classList.add('err'); res.textContent = m; }
      got = true;
    };
    recog.onend = function () { micUi(false); if (!got && /^🎤/.test(res.textContent)) res.textContent = ''; };
    try { recog.start(); micUi(true); res.classList.remove('err'); res.classList.add('soft'); res.textContent = '🎤 Listening… say the problem'; extra.innerHTML = ''; }
    catch (e) { micUi(false); }
  });

  // =====================================================================
  //  לשוניות
  // =====================================================================
  var TABS = ['calc', 'solve', 'stat', 'tri', 'cv', 'graph', 'bank', 'guide', 'err'];
  function tab(name) {
    TABS.forEach(function (t) {
      var on = t === name;
      $('cx-p-' + t).hidden = !on;
      var b = $('cx-t-' + t); b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    });
    if (name === 'graph') setTimeout(plot, 0);
    if (name !== 'calc') used('tab_' + name);
  }
  document.querySelector('.cx-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { tab(b.dataset.tab); history.replaceState(null, '', b.dataset.tab === 'calc' ? location.pathname + location.search : '#' + b.dataset.tab); } });
  document.querySelector('.cx-tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf((e.target.dataset || {}).tab); if (i < 0) return;
    var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
    var n = TABS[(i + d + TABS.length) % TABS.length]; tab(n); $('cx-t-' + n).focus(); e.preventDefault();
  });
  function tryIt(expr, ang) {
    if (ang) setAng(ang);
    tab('calc'); inp.value = expr; justEval = false; commit();
    $('cx-app').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // =====================================================================
  //  משוואות
  // =====================================================================
  function numIn(id) {
    var s = $(id).value.trim(); if (!s) return NaN;
    try { return evalStr(s, { ang: st.ang, ans: ans }); } catch (e) { return NaN; }
  }
  function P(v) { return v < 0 ? '(' + fmtN(v) + ')' : fmtN(v); }
  function F(v) { var f = toFrac(v); return f && f[1] <= 100 ? fmtN(v) + ' <small>(' + (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + '/' + f[1] + ')</small>' : fmtN(v); }
  function L(s) { return '<span dir="ltr">' + s + '</span>'; }
  $('sq-go').addEventListener('click', function () {
    var a = numIn('sq-a'), b = numIn('sq-b'), c = numIn('sq-c'), out = [], o = $('sq-out');
    if ([a, b, c].some(isNaN)) { o.innerHTML = '<li class="bad">Enter a number in every box (0, a fraction like 1/2 or a negative number are fine).</li>'; return; }
    used('solve_quad');
    out.push('Identify the coefficients: ' + L('a = ' + fmtN(a) + ',  b = ' + fmtN(b) + ',  c = ' + fmtN(c)));
    if (a === 0) {
      if (b === 0) { out.push(c === 0 ? 'Every x works (0 = 0).' : 'No solution: we get ' + L(fmtN(c) + ' = 0') + '.'); o.innerHTML = out.map(li).join(''); return; }
      out.push('a = 0, so this is really a linear equation: ' + L(fmtN(b) + 'x + ' + P(c) + ' = 0'));
      out.push('Move terms and divide: ' + L('x = ' + fmtN(-c) + ' ÷ ' + P(b) + ' = ' + '<b>' + F(clean(-c / b)) + '</b>'));
      o.innerHTML = out.map(li).join(''); return;
    }
    var D = clean(b * b - 4 * a * c);
    out.push('Calculate the discriminant (what is under the root): ' + L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(clean(b * b)) + ' − ' + P(clean(4 * a * c)) + ' = ' + '<b>' + fmtN(D) + '</b>'));
    if (D < 0) { out.push('Δ is negative, and a negative number has no square root. So there is <b>no solution</b> (the parabola does not cross the x-axis).'); }
    else if (D === 0) {
      var x0 = clean(-b / (2 * a));
      out.push('Δ = 0, so there is <b>one solution</b>: ' + L('x = −b ÷ 2a = ' + fmtN(-b) + ' ÷ ' + fmtN(2 * a) + ' = ' + '<b>' + F(x0) + '</b>'));
    } else {
      var s = Math.sqrt(D), x1 = clean((-b + s) / (2 * a)), x2 = clean((-b - s) / (2 * a));
      out.push('Δ is positive, so there are <b>two solutions</b>. ' + L('√Δ = √' + fmtN(D) + ' = ' + fmtN(clean(s))));
      out.push('The quadratic formula: ' + L('x₁,₂ = (−b ± √Δ) ÷ 2a = (' + fmtN(-b) + ' ± ' + fmtN(clean(s)) + ') ÷ ' + fmtN(2 * a)));
      out.push(L('x₁ = <b>' + F(x1) + '</b>, &nbsp; x₂ = <b>' + F(x2) + '</b>'));
      var chk = clean(a * x1 * x1 + b * x1 + c);
      out.push('Check: substitute ' + L('x = ' + fmtN(x1)) + ' and get ' + L(fmtN(chk)) + (Math.abs(chk) < 1e-6 ? ' ✓' : ' (about 0 because of rounding)'));
    }
    o.innerHTML = out.map(li).join('');
  });
  function li(s) { return '<li>' + s + '</li>'; }
  $('sys-go').addEventListener('click', function () {
    var a1 = numIn('s-a1'), b1 = numIn('s-b1'), c1 = numIn('s-c1'), a2 = numIn('s-a2'), b2 = numIn('s-b2'), c2 = numIn('s-c2'), o = $('sys-out'), out = [];
    if ([a1, b1, c1, a2, b2, c2].some(isNaN)) { o.innerHTML = '<li class="bad">Enter a number in every box.</li>'; return; }
    used('solve_sys');
    function co(v) { return v === 1 ? '' : v === -1 ? '−' : fmtN(v); }
    function eq(a, b, c) { return L(co(a) + 'x ' + (b < 0 ? '− ' + co(-b) : '+ ' + co(b)) + 'y = ' + fmtN(c)); }
    out.push('The equations: (1) ' + eq(a1, b1, c1) + ' &nbsp; (2) ' + eq(a2, b2, c2));
    var D = clean(a1 * b2 - a2 * b1);
    if (D === 0) {
      var same = clean(a1 * c2 - a2 * c1) === 0 && clean(b1 * c2 - b2 * c1) === 0;
      out.push(same ? 'The two equations are really the same line, so there are <b>infinitely many solutions</b>.' : 'The lines are parallel and never meet, so there is <b>no solution</b>.');
      o.innerHTML = out.map(li).join(''); return;
    }
    if (a1 === 0 || a2 === 0) {
      // אחת המשוואות בלי x: מוצאים y ממנה ישר
      var oneY = a1 === 0 ? [b1, c1, 1] : [b2, c2, 2];
      var y0 = clean(oneY[1] / oneY[0]);
      out.push('Equation (' + oneY[2] + ') has no x, so we get y from it directly: ' + L('y = ' + fmtN(oneY[1]) + ' ÷ ' + P(oneY[0]) + ' = ' + '<b>' + F(y0) + '</b>'));
      var o2 = a1 === 0 ? [a2, b2, c2, 2] : [a1, b1, c1, 1], x0 = clean((o2[2] - o2[1] * y0) / o2[0]);
      out.push('Substitute into equation (' + o2[3] + '): ' + L('x = (' + fmtN(o2[2]) + ' − ' + P(o2[1]) + '·' + P(y0) + ') ÷ ' + P(o2[0]) + ' = ' + '<b>' + F(x0) + '</b>'));
      out.push('The solution: ' + L('(x, y) = (' + fmtN(x0) + ', ' + fmtN(y0) + ')'));
      o.innerHTML = out.map(li).join(''); return;
    }
    out.push('Eliminate x: multiply (1) by' + fmtN(a2) + ' and (2) by' + fmtN(a1) + ', then subtract.');
    out.push(eq(clean(a1 * a2), clean(b1 * a2), clean(c1 * a2)) + ' &nbsp;minus&nbsp; ' + eq(clean(a2 * a1), clean(b2 * a1), clean(c2 * a1)));
    var ky = clean(b1 * a2 - b2 * a1), kc = clean(c1 * a2 - c2 * a1), y = clean(kc / ky);
    out.push('We are left with: ' + L(fmtN(ky) + 'y = ' + fmtN(kc)) + ', so ' + L('y = <b>' + F(y) + '</b>'));
    var x = clean((c1 - b1 * y) / a1);
    out.push('Substitute y into equation (1): ' + L(fmtN(a1) + 'x = ' + fmtN(c1) + ' − ' + P(b1) + '·' + P(y)) + ', so ' + L('x = <b>' + F(x) + '</b>'));
    out.push('Check in equation (2): ' + L(fmtN(a2) + '·' + P(x) + ' + ' + P(b2) + '·' + P(y) + ' = ' + fmtN(clean(a2 * x + b2 * y))) + (Math.abs(clean(a2 * x + b2 * y) - c2) < 1e-6 ? ' ✓' : ''));
    o.innerHTML = out.map(li).join('');
  });
  // פתרון מספרי של כל משוואה: סורקים את הטווח ומחפשים מעבר סימן
  function makeF(src, ang) {
    var tree = parse(src);
    return function (x) { try { return ev(tree, { ang: ang, ans: ans, x: x }); } catch (e) { return NaN; } };
  }
  function roots(f, a, b) {
    var N = 4000, h = (b - a) / N, out = [], x0 = a, y0 = f(a);
    function add(r) { r = clean(+r.toPrecision(10)); if (!out.some(function (q) { return Math.abs(q - r) < h; })) out.push(r); }
    if (y0 === 0) add(a);
    for (var i = 1; i <= N && out.length < 20; i++) {
      var x1 = a + i * h, y1 = f(x1);
      if (isFinite(y0) && isFinite(y1)) {
        if (y1 === 0) add(x1);
        else if (y0 * y1 < 0) {
          var lo = x0, hi = x1, flo = y0;
          for (var k = 0; k < 80; k++) { var m = (lo + hi) / 2, fm = f(m); if (!isFinite(fm)) break; if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
          var r = (lo + hi) / 2;
          if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(y0), Math.abs(y1))) add(r); // לא קפיצה של אסימפטוטה
        } else if (i > 1) {
          // נגיעה בציר (בלי מעבר סימן): מינימום של |f| קרוב ל-0
          var yp = f(x0 - h);
          if (Math.abs(y0) < Math.abs(yp) && Math.abs(y0) < Math.abs(y1) && Math.abs(y0) < 1e-3) {
            var l2 = x0 - h, r2 = x1;
            for (var j = 0; j < 80; j++) { var m1 = l2 + (r2 - l2) / 3, m2 = r2 - (r2 - l2) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) r2 = m2; else l2 = m1; }
            if (Math.abs(f((l2 + r2) / 2)) < 1e-9) add((l2 + r2) / 2);
          }
        }
      }
      x0 = x1; y0 = y1;
    }
    return out.sort(function (p, q) { return p - q; });
  }
  $('g-go').addEventListener('click', function () {
    var s = $('g-eq').value.trim(), o = $('g-out'), from = numIn('g-from'), to = numIn('g-to');
    if (!s) return;
    if (isNaN(from) || isNaN(to) || from >= to) { o.innerHTML = '<p class="bad">Invalid range: "from" must be smaller than "to".</p>'; return; }
    var parts = s.split('=');
    if (parts.length > 2) { o.innerHTML = '<p class="bad">Exactly one = sign is needed.</p>'; return; }
    var src = parts.length === 2 ? '(' + parts[0] + ')-(' + parts[1] + ')' : s;
    try { var f = makeF(src, st.ang); parse(src); } catch (e) { o.innerHTML = '<p class="bad">' + esc(e.msg || 'I could not read the equation') + '</p>'; return; }
    used('solve_any');
    var r = roots(f, from, to), mode = /sin|cos|tan/.test(s) ? ' (angles in' + (st.ang === 'deg' ? 'degrees' : 'radians') + ', according to the calculator mode)' : '';
    if (!r.length) { o.innerHTML = '<p>I found no solution between ' + fmtN(from) + ' and' + fmtN(to) + mode + '. You can widen the range.</p>'; return; }
    o.innerHTML = '<p>I found ' + (r.length === 1 ? 'one solution' : r.length + ' solutions') + mode + ':</p><ul class="cx-roots">' + r.map(function (x) { return '<li dir="ltr">x ≈ ' + fmtN(+x.toFixed(6)) + '</li>'; }).join('') + '</ul>' +
      (r.length >= 20 ? '<p class="note">There are more. You can narrow the range.</p>' : '') + '<p class="note">The solutions are rounded. In the Bagrut you write out the method; the calculator only checks.</p>';
  });

  // =====================================================================
  //  גרף (ללמידה)
  // =====================================================================
  // הגרף מצויר ביחידות של פיקסל CSS (setTransform מטפל במסכים חדים)
  var cv = $('gr-cv'), ctx = cv.getContext('2d'), view = { cx: 2, cy: 0, s: 0 }, fns = [], marks = [], cw = 0, chh = 0;
  function sx(x) { return cw / 2 + (x - view.cx) * view.s; } function sy(y) { return chh / 2 - (y - view.cy) * view.s; }
  function wx(px) { return (px - cw / 2) / view.s + view.cx; }
  function niceStep() { var raw = 45 / view.s, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 2 ? 2 : m < 5 ? 5 : 10) * p; }
  function buildFns() {
    fns = []; var err = [];
    [['gr-f', '#dcb769'], ['gr-g', '#86c5e6']].forEach(function (q) {
      var s = $(q[0]).value.trim(); if (!s) return;
      s = s.replace(/^y\s*=\s*/i, '');
      try { parse(s); fns.push({ f: makeF(s, 'rad'), c: q[1], s: s }); } catch (e) { err.push(esc(e.msg || 'I could not read it')); }
    });
    return err;
  }
  function draw() {
    var r = cv.getBoundingClientRect(); if (!r.width) return false;
    var dpr = window.devicePixelRatio || 1;
    cw = r.width; chh = Math.round(r.width * 0.75);
    if (!view.s) view.s = cw / 12;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(chh * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0f1522'; ctx.fillRect(0, 0, cw, chh);
    var step = niceStep(), x0 = wx(0), x1 = wx(cw), yTop = view.cy + chh / 2 / view.s, yBot = view.cy - chh / 2 / view.s, gx, gy;
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.font = '12px Assistant, Arial'; ctx.direction = 'ltr'; ctx.fillStyle = '#a1abc2';
    for (gx = Math.ceil(x0 / step) * step; gx <= x1; gx += step) { ctx.beginPath(); ctx.moveTo(sx(gx), 0); ctx.lineTo(sx(gx), chh); ctx.stroke(); }
    for (gy = Math.ceil(yBot / step) * step; gy <= yTop; gy += step) { ctx.beginPath(); ctx.moveTo(0, sy(gy)); ctx.lineTo(cw, sy(gy)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(238,241,248,.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(cw, sy(0)); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), chh); ctx.stroke();
    var ay = Math.min(Math.max(sy(0) + 15, 14), chh - 4), ax = Math.min(Math.max(sx(0) + 4, 4), cw - 36);
    ctx.textAlign = 'center';
    for (gx = Math.ceil(x0 / step) * step; gx <= x1; gx += step) if (Math.abs(gx) > step / 2) ctx.fillText(fmtN(+gx.toPrecision(6)), sx(gx), ay);
    ctx.textAlign = 'left';
    for (gy = Math.ceil(yBot / step) * step; gy <= yTop; gy += step) if (Math.abs(gy) > step / 2) ctx.fillText(fmtN(+gy.toPrecision(6)), ax, sy(gy) + 4);
    fns.forEach(function (F) {
      ctx.strokeStyle = F.c; ctx.lineWidth = 2.6; ctx.beginPath();
      var pen = false, prev = null;
      for (var px = 0; px <= cw; px += 0.5) {
        var y = F.f(wx(px)), py = sy(y);
        if (!isFinite(y) || Math.abs(py) > chh * 20 || (prev != null && Math.abs(py - prev) > chh * 2)) { pen = false; prev = isFinite(y) ? py : null; continue; }
        if (pen) ctx.lineTo(px, py); else { ctx.moveTo(px, py); pen = true; }
        prev = py;
      }
      ctx.stroke();
    });
    ctx.fillStyle = '#eef1f8';
    marks.forEach(function (m) { ctx.beginPath(); ctx.arc(sx(m.x), sy(m.y), 4.5, 0, 7); ctx.fill(); });
    return true;
  }
  function analyse() {
    marks = []; var rows = [];
    if (!fns.length) { $('gr-pts').innerHTML = ''; $('gr-tbl').innerHTML = ''; return; }
    var span = cw / view.s, a = view.cx - span / 2, b = view.cx + span / 2, F0 = fns[0], f = F0.f;
    function pt(x, y) { return '(' + fmtN(+x.toFixed(3)) + ', ' + fmtN(+y.toFixed(3)) + ')'; }
    var z = roots(f, a, b).slice(0, 8);
    z.forEach(function (x) { marks.push({ x: x, y: 0 }); });
    rows.push('<li>Intersection with the x-axis: ' + (z.length ? L(z.map(function (x) { return pt(x, 0); }).join('  ')) : 'none on screen') + '</li>');
    var y0 = f(0); if (isFinite(y0)) { marks.push({ x: 0, y: y0 }); rows.push('<li>Intersection with the y-axis: ' + L(pt(0, y0)) + '</li>'); }
    var hh = 1e-5, d = function (x) { return (f(x + hh) - f(x - hh)) / (2 * hh); };
    roots(d, a, b).filter(function (x) { return isFinite(f(x)); }).slice(0, 6).forEach(function (x) {
      var y = f(x), c = (f(x + 1e-3) + f(x - 1e-3) - 2 * y);
      if (Math.abs(c) < 1e-12) return;
      marks.push({ x: x, y: y }); rows.push('<li>' + (c > 0 ? 'Minimum point' : 'Maximum point') + ': ' + L(pt(x, y)) + '</li>');
    });
    if (fns[1]) {
      var g = fns[1].f, cut = roots(function (x) { return f(x) - g(x); }, a, b).slice(0, 6);
      cut.forEach(function (x) { marks.push({ x: x, y: f(x) }); });
      rows.push('<li>Intersection between the two graphs: ' + (cut.length ? L(cut.map(function (x) { return pt(x, f(x)); }).join('  ')) : 'none on screen') + '</li>');
    }
    $('gr-pts').innerHTML = '<p class="note">The points on screen (rounded):</p><ul class="cx-roots">' + rows.join('') + '</ul>' + (/sin|cos|tan/.test(F0.s) ? '<p class="note">On the graph, sin and cos are in radians, as in function analysis.</p>' : '');
    var tb = '<table class="plan"><tr><td>x</td>' + fns.map(function (q) { return '<td dir="ltr">' + esc(q.s) + '</td>'; }).join('') + '</tr>';
    for (var x = -5; x <= 5; x++) tb += '<tr><td>' + fmtN(x) + '</td>' + fns.map(function (q) { var v = q.f(x); return '<td dir="ltr">' + (isFinite(v) ? fmtN(+v.toFixed(4)) : 'undefined') + '</td>'; }).join('') + '</tr>';
    $('gr-tbl').innerHTML = tb + '</table>';
  }
  function plot() {
    var err = buildFns();
    if (err.length) { $('gr-pts').innerHTML = '<p class="bad">' + err.join('<br>') + '</p>'; marks = []; draw(); return; }
    if (!draw()) return;
    analyse(); draw();
    cv.setAttribute('aria-label', 'Graph of ' + fns.map(function (q) { return 'y = ' + q.s; }).join(' and of ') + '. The key points are listed below the graph.');
  }
  $('gr-go').addEventListener('click', function () { plot(); used('graph'); });
  ['gr-f', 'gr-g'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); plot(); used('graph'); } }); });
  function zoom(k) { view.s *= k; draw(); analyse(); draw(); }
  $('gr-in').addEventListener('click', function () { zoom(1.5); });
  $('gr-out').addEventListener('click', function () { zoom(1 / 1.5); });
  $('gr-home').addEventListener('click', function () { view.cx = 0; view.cy = 0; view.s = cw / 12; draw(); analyse(); draw(); });
  var drag = null, tip = $('gr-tip');
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (drag.moved) { view.cx = drag.cx - dx / view.s; view.cy = drag.cy + dy / view.s; tip.hidden = true; draw(); }
  });
  cv.addEventListener('pointerup', function (e) {
    if (!drag) return;
    if (drag.moved) { analyse(); draw(); }
    else if (fns.length) {
      var r = cv.getBoundingClientRect(), x = wx(e.clientX - r.left), y = fns[0].f(x);
      if (isFinite(y)) { tip.hidden = false; tip.textContent = '(' + fmtN(+x.toFixed(2)) + ', ' + fmtN(+y.toFixed(3)) + ')'; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = Math.max(0, Math.min(chh, sy(y))) + 'px'; }
    }
    drag = null;
  });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });
  window.addEventListener('resize', function () { if (!$('cx-p-graph').hidden) { draw(); } });

  // =====================================================================
  //  במחשבון שלכם
  // =====================================================================
  // [כותרת, מה זה, קסיו ES, קסיו ClassWiz, TI-30, תרגיל לנסות, מצב]
  var GUIDE = [
    ['Degree mode (DEG)', 'Before any triangle question. Check that D or DEG appears at the top of the screen.', 'SHIFT then MODE (SETUP), then 3 (Deg). On fx-82MS: MODE several times until Deg, then 1', 'SHIFT then MENU (SETUP) → Angle Unit → Degree', 'MODE, choose DEG with the arrows, then enter', 'sin(30)', 'deg'],
    ['Radian mode (RAD)', 'Only when the question is in radians, such as analyzing sin(x) or an angle like π/3. Switch back to degrees at the end.', 'SHIFT then MODE (SETUP), then 4 (Rad)', 'SHIFT then MENU (SETUP) → Angle Unit → Radian', 'MODE, choose RAD with the arrows, then enter', 'sin(π÷6)', 'rad'],
    ['Angle from sin', 'sin⁻¹. For example, sin x = 0.6, and you want x.', 'SHIFT then sin, then 0.6 and =', 'SHIFT then sin, then 0.6 and EXE', '2nd then SIN, then 0.6 and enter', 'sin⁻¹(0.6)', 'deg'],
    ['Angle from tan (slope)', 'tan⁻¹. For example, the angle of a line with slope 2.', 'SHIFT then tan', 'SHIFT then tan', '2nd then TAN', 'tan⁻¹(2)', 'deg'],
    ['Square root', 'When there is an expression under the root, the whole expression goes inside it.', '√■ then the expression, then right arrow to leave the root', '√■ then the expression, then right arrow', '2nd then x² (√), then close the bracket at the end', '√(3²+4²)'],
    ['Power', 'Any power, including fractions and negatives.', 'x■ then the power, then right arrow', 'x■ then the power', '^ then the power', '1.05^10'],
    ['nth root', 'For example, the fifth root of 32.', 'SHIFT then x■ (■√□)', 'SHIFT then x■', '2nd then ^ (ˣ√)', 'root(5, 32)'],
    ['Logarithm (ln and log)', 'ln is base e and log is base 10. For any other base: log of the number divided by log of the base.', 'ln or log. Other base: log■□', 'ln or log. Other base: log■□', 'LN or LOG. Other base: LOG(b) ÷ LOG(a)', 'logb(2, 50)'],
    ['e to the power of', 'For growth and decay and for analyzing eˣ.', 'SHIFT then ln', 'SHIFT then ln', '2nd then LN', 'e^(0.3×5)'],
    ['Combinations nCr', 'For the binomial distribution. For example, C(10, 3).', '10, SHIFT then ÷ (nCr), then 3', '10, SHIFT then ÷ (nCr), then 3', '10, PRB → nCr, then 3', 'C(10, 3)×0.2^3×0.8^7'],
    ['Fraction to decimal and back', 'When the answer comes out as a fraction and you want a decimal, or the other way around.', 'S⇔D', 'S⇔D (or FORMAT)', 'The ◄► key (n/d ↔ decimal)', '3÷8'],
    ['Previous result (Ans)', 'Continue calculating without rounding in the middle.', 'Ans', 'Ans', '2nd then (−)', ''],
    ['Negative number', 'At the start of an expression or after a power, use the (−) key, not the subtraction key.', '(−)', '(−)', '(−)', '(-3)²'],
    ['Mean and standard deviation', 'Enter a list of data and get the mean and standard deviation. In the Bagrut it is usually σx (of the whole population).', 'MODE → STAT → 1-VAR, enter the data, AC, then SHIFT 1 (STAT) → Var', 'MENU → Statistics → 1-Variable, then OPTN', 'DATA to enter, then 2nd DATA (STATVAR)', ''],
    ['Fixed rounding (Fix)', 'Optional. It is better to round only the final answer.', 'SHIFT then MODE (SETUP), then 6 (Fix)', 'SHIFT then MENU → Number Format → Fix', 'MODE → FLOAT, and choose the number of digits', ''],
    ['Reset (when something looks odd)', 'Restores the default settings. After a reset, check again that it is in degrees.', 'SHIFT then 9 (CLR) → 3 (All) → = → AC', 'SHIFT then 9 (RESET) → Initialize All', 'ON and CLEAR together', '']
  ];
  function guide() {
    var col = MODELS[st.model];
    $('cx-guide').innerHTML = GUIDE.map(function (g, i) {
      return '<div class="cx-g"><b>' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p><p class="k">🔑 ' + esc(g[col]) + '</p>' +
        (g[5] ? '<button type="button" class="linkish" data-try="' + i + '">Try here: <span dir="ltr">' + esc(g[5]) + '</span></button>' : '') + '</div>';
    }).join('') + '<p class="note">The keys were checked against the makers\' manuals, but models differ a little. If something does not work, check your calculator\'s booklet or ask your teacher before the exam.</p>';
    document.querySelectorAll('.cx-model [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === st.model); b.setAttribute('aria-pressed', b.dataset.m === st.model ? 'true' : 'false'); });
  }
  document.querySelector('.cx-model').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; st.model = b.dataset.m; save(); guide(); });
  $('cx-guide').addEventListener('click', function (e) { var b = e.target.closest('[data-try]'); if (!b) return; var g = GUIDE[+b.dataset.try]; tryIt(g[5], g[6]); });

  // =====================================================================
  //  טעויות נפוצות
  // =====================================================================
  var ERRS = [
    ['Radian mode instead of degrees', 'sin(30) should give 0.5. If you get ‎−0.988, the calculator is in radian mode. Check this at the start of every exam.', [['sin(30) in degrees', 'sin(30)', 'deg'], ['sin(30) in radians', 'sin(30)', 'rad']]],
    ['Minus and powers', 'The calculator applies the power before the minus sign. When raising a negative number to a power, put it in parentheses.', [['−3²', '−3²'], ['(−3)²', '(−3)²']]],
    ['A fraction with no brackets in the denominator', 'To calculate 1 divided by (2 times 4) you need parentheses. Without them the calculator divides by 2 and then multiplies by 4.', [['1÷2×4', '1÷2×4'], ['1÷(2×4)', '1÷(2×4)']]],
    ['A root with no brackets', 'The root applies only to what is inside it. √9+16 is 3 plus 16.', [['√(9)+16', '√(9)+16'], ['√(9+16)', '√(9+16)']]],
    ['sin squared', 'sin²(30) means (sin 30)². It is not sin of 30 squared.', [['sin(30)²', 'sin(30)²', 'deg'], ['sin(30²)', 'sin(30²)', 'deg']]],
    ['sin⁻¹ is not 1 divided by sin', 'sin⁻¹ returns an angle. 1 divided by sin is a completely different number.', [['sin⁻¹(0.5)', 'sin⁻¹(0.5)', 'deg'], ['1÷sin(0.5)', '1÷sin(0.5)', 'deg']]],
    ['Rounding in the middle', 'Round only the final answer. Rounding at an intermediate step shifts the result. Continue with Ans.', [['1.41²', '1.41²'], ['√(2)²', '√(2)²']]],
    ['log or ln', 'log is base 10, and ln is base e. They are not the same.', [['log(100)', 'log(100)'], ['ln(100)', 'ln(100)']]],
    ['Percentage as a factor', 'A 5% increase means multiplying by 1.05, and a 5% decrease means multiplying by 0.95, not by 0.05.', [['1000×1.05^3', '1000×1.05^3'], ['1000×0.05^3', '1000×0.05^3']]]
  ];
  $('cx-errs').innerHTML = ERRS.map(function (er, i) {
    return '<div class="cx-g"><b>' + esc(er[0]) + '</b><p>' + esc(er[1]) + '</p><div class="btns">' + er[2].map(function (t, j) {
      return '<button type="button" class="btn btn-line btn-sm" data-err="' + i + ',' + j + '"><span dir="ltr">' + esc(t[0].replace(/ (במעלות|ברדיאנים)$/, '')) + '</span>' + (/ (במעלות|ברדיאנים)$/.test(t[0]) ? ' ' + t[0].match(/(במעלות|ברדיאנים)$/)[0] : '') + '</button>';
    }).join('') + '</div></div>';
  }).join('');
  $('cx-errs').addEventListener('click', function (e) { var b = e.target.closest('[data-err]'); if (!b) return; var ij = b.dataset.err.split(','), t = ERRS[+ij[0]][2][+ij[1]]; tryIt(t[1], t[2]); });


  // =====================================================================
  //  תוספות: צורה מדויקת, מקשים לפי הסדר, שיעור מתאים, זיכרון, שיתוף,
  //  מצב בחינה, מצב נגיש, יחידות, תיקוני דיבור, סטטיסטיקה, משולשים, מרוכבים ווקטורים
  // =====================================================================
  function gcdI(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function sqrtSimp(n) { var k = 1; for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; }
  // צורה מדויקת: √3/2, 2√2, π/3
  function exact(v) {
    if (!isFinite(v) || v === Math.round(v) || toFrac(v) || Math.abs(v) > 1e6) return null;
    var s = v < 0 ? '−' : '', a = Math.abs(v), f = toFrac(a * a);
    if (f && f[1] <= 200) {
      var p = f[0], q = f[1], km = sqrtSimp(p * q);
      if (km[1] > 1) {
        var k = km[0], g = gcdI(k, q); k /= g; q /= g;
        return s + (k === 1 ? '' : k) + '√' + km[1] + (q > 1 ? '/' + q : '');
      }
    }
    f = toFrac(a / Math.PI);
    if (f && f[1] <= 12 && f[0] <= 50) return s + (f[0] === 1 ? '' : f[0]) + 'π' + (f[1] > 1 ? '/' + f[1] : '');
    return null;
  }

  // רצף המקשים במחשבון של התלמיד
  var KS = {
    es: { pi: 'SHIFT ×10ˣ', e: 'ALPHA ×10ˣ', ans: 'Ans', neg: '(−)', fact: 'SHIFT x⁻¹', sq: 'x²', inv: 'x⁻¹', pow: 'x■', out: '→', sqrt: '√■', root: 'SHIFT x■', logb: 'log■□', ncr: 'SHIFT ÷', exp: 'SHIFT ln', a: 'ALPHA (−)', b: 'ALPHA °′″', eq: '=', inv2: 'SHIFT' },
    ex: { pi: 'SHIFT ×10ˣ', e: 'ALPHA ×10ˣ', ans: 'Ans', neg: '(−)', fact: 'SHIFT x⁻¹', sq: 'x²', inv: 'x⁻¹', pow: 'x■', out: '→', sqrt: '√■', root: 'SHIFT x■', logb: 'log■□', ncr: 'SHIFT ÷', exp: 'SHIFT ln', a: 'ALPHA (−)', b: 'ALPHA °′″', eq: 'EXE', inv2: 'SHIFT' },
    ti: { pi: 'π', e: '2nd LN', ans: '2nd (−)', neg: '(−)', fact: 'PRB ← !', sq: 'x²', inv: 'x⁻¹', pow: '^', out: '→', sqrt: '2nd x²', root: '2nd ^', logb: null, ncr: 'PRB ← nCr', exp: '2nd LN', a: 'x yzt abc ← A', b: 'x yzt abc ← B', eq: 'enter', inv2: '2nd' }
  };
  function keySeq(n, m) {
    var K = KS[m], o = [];
    function go(n) {
      switch (n.t) {
        case 'num': o.push(fmtN(n.v).replace('−', '')); if (n.v < 0) o.splice(o.length - 1, 0, K.neg); break;
        case 'const': if (n.n === 'pi') o.push(K.pi); else if (m === 'ti') { o.push(K.e, '1', ')'); } else o.push(K.e); break;
        case 'ans': o.push(K.ans); break;
        case 'mem': o.push(K[n.n]); break;
        case 'par': o.push('('); go(n.a); o.push(')'); break;
        case 'neg': o.push(K.neg); go(n.a); break;
        case 'fact': go(n.a); o.push(K.fact); break;
        case 'op':
          if (n.op === '^') {
            go(n.a);
            if (n.b.t === 'num' && n.b.v === 2) o.push(K.sq);
            else if (n.b.t === 'neg' && n.b.a.t === 'num' && n.b.a.v === 1) o.push(K.inv);
            else { o.push(K.pow); go(n.b); o.push(K.out); }
            break;
          }
          go(n.a); if (!n.imp) o.push({ '+': '+', '-': '−', '*': '×', '/': '÷' }[n.op]); go(n.b); break;
        case 'fn':
          var f = n.f, A = n.args;
          if (/^(sin|cos|tan)$/.test(f)) { o.push(m === 'ti' ? f.toUpperCase() : f); go(A[0]); o.push(')'); }
          else if (/^a(sin|cos|tan)$/.test(f)) { o.push(K.inv2 + ' ' + (m === 'ti' ? f.slice(1).toUpperCase() : f.slice(1))); go(A[0]); o.push(')'); }
          else if (f === 'ln' || f === 'log') { o.push(m === 'ti' ? f.toUpperCase() : f); go(A[0]); o.push(')'); }
          else if (f === 'sqrt') { o.push(K.sqrt); go(A[0]); o.push(m === 'ti' ? ')' : K.out); }
          else if (f === 'root') { if (m === 'ti') { go(A[0]); o.push(K.root); go(A[1]); } else { o.push(K.root); go(A[0]); o.push(K.out); go(A[1]); o.push(K.out); } }
          else if (f === 'logb') { if (m === 'ti') { o.push('LOG'); go(A[1]); o.push(')', '÷', 'LOG'); go(A[0]); o.push(')'); } else { o.push(K.logb); go(A[0]); o.push(K.out); go(A[1]); o.push(K.out); } }
          else if (f === 'ncr') { go(A[0]); o.push(K.ncr); go(A[1]); }
          else if (f === 'exp') { o.push(K.exp); go(A[0]); o.push(m === 'ti' ? ')' : K.out); }
          else { o.push(f); go(A[0]); o.push(')'); }
          break;
        default: o.push('?');
      }
    }
    go(n); o.push(K.eq);
    // מספרים צמודים (2 ואז 5) מתאחדים לכרטיס אחד
    var r = [];
    o.forEach(function (k) { if (r.length && /^[\d.]+$/.test(k) && /^[\d.]+$/.test(r[r.length - 1]) && false) r[r.length - 1] += k; else r.push(k); });
    return r;
  }
  function usesTrig(n) { return JSON.stringify(n).search(/"f":"a?(sin|cos|tan)"/) >= 0; }
  function showKeys(tree) {
    var box = $('cx-keyseq'); if (!box) return;
    var seq = keySeq(tree, st.model);
    box.innerHTML = '<p><b>🔑 ' + MODEL_NAME[st.model] + ' Type:</b> <button type="button" class="linkish" data-gotab="guide">Change model</button></p>' +
      (usesTrig(tree) ? '<p class="note">First check that the top of the screen shows ' + (st.ang === 'deg' ? 'D (degrees)' : 'R (radians)') + '.</p>' : '') +
      '<div class="cx-kbd" dir="ltr">' + seq.map(function (k) { return '<kbd>' + esc(k) + '</kbd>'; }).join('') + '</div>';
  }

  // שיעור מתאים בתרגול המתמטיקה
  var LESSON = { trig: ['trigo', 'Right triangle trigonometry'], log: ['logaritm', 'Logarithms and exponential equations'], pow: ['chezkot', 'Powers'], prob: ['histabrut', 'Probability'], sq: ['shorashim', 'Quadratic equations and the quadratic formula'], frac: ['shvarim', 'Fractions'], order: ['seder', 'Order of operations'], stat: ['stiya', 'Median, mode and standard deviation'], norm: ['normalit', 'Normal distribution'], sin: ['sinusim', 'Law of sines and cosines'], z: ['merukav', 'Complex numbers'], vec: ['vektor', 'Vectors'], pit: ['pitagoras', 'Pythagorean theorem'], eq: ['mishvaa', 'Equation with one unknown'], sys: ['maarechet', 'System of equations'] };
  function lessonKey(tree) {
    var j = JSON.stringify(tree);
    if (/"f":"a?(sin|cos|tan)"/.test(j)) return 'trig';
    if (/"f":"(ln|log|logb|exp)"/.test(j)) return 'log';
    if (/"f":"ncr"|"t":"fact"/.test(j)) return 'prob';
    if (/"op":"\^"|"f":"(sqrt|root)"/.test(j)) return 'pow';
    if (/"op":"\/"/.test(j)) return 'frac';
    return 'order';
  }
  function lessonLink(key, lead) {
    var L2 = LESSON[key]; if (!L2) return '';
    return '<p class="cx-lessn">📚 ' + (lead || 'Want to review the basics?') + ' <a class="gold" href="/limudim/matematika/#' + L2[0] + '" target="_blank" rel="noopener">Short lesson: ' + esc(L2[1]) + '</a></p>';
  }
  function errLesson(msg) {
    if (/tan|sin|cos/.test(msg)) return lessonLink('trig', 'Worth reviewing:');
    if (/log|ln|לוג/.test(msg)) return lessonLink('log', 'Worth reviewing:');
    if (/שורש|חזקה/.test(msg)) return lessonLink('pow', 'Worth reviewing:');
    if (/סוגר|לא גמור|לא במקום/.test(msg)) return lessonLink('order', 'Worth reviewing:');
    if (/עצרת|nCr/.test(msg)) return lessonLink('prob', 'Worth reviewing:');
    return '';
  }

  // אחרי כל חישוב: צורה מדויקת, מקשים, שיעור, דיבור במצב נגיש
  function afterCommit(r, byVoice) {

    if (byVoice) extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Heard wrong? Fix it and remember</button></span>');
    if (/rad/.test(trigHints(r.tree).join())) extra.insertAdjacentHTML('beforeend', lessonLink('trig', 'Mixing up degrees and radians?'));
    showKeys(r.tree);
    $('cx-lesson').innerHTML = lessonLink(lessonKey(r.tree));
    if (MINI || EXAM) $('cx-steps-p').hidden = true;
    if (st.big && !byVoice) speak('equals ' + sayNum(r.v) + (isAngleOut(r.tree) ? ' degrees' : ''));
  }
  function afterError(msg) {
    var l = errLesson(msg || '');
    if (l) extra.innerHTML = l;
    if (lastHeard) extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Heard wrong? Fix it and remember</button></span>');
    if (st.big) speak(msg || '');
  }

  // ---------- זיכרון A ו-B ----------
  st.mem = st.mem || {};
  function memShow() {
    var s = ['a', 'b'].filter(function (k) { return st.mem[k] != null; }).map(function (k) { return k.toUpperCase() + ' = ' + fmtN(st.mem[k]); });
    $('cx-memv').textContent = s.join('   ');
  }
  document.querySelector('.cx-mem').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sto]'); if (!b) { var k = e.target.closest('[data-k]'); if (k) press(k.dataset.k); return; }
    if (!justEval) commit();
    if (lastVal == null) return;
    st.mem[b.dataset.sto] = lastVal; save(); memShow();
    why.innerHTML = '<b>Saved in' + b.dataset.sto.toUpperCase() + '.</b> You can use it in any expression. ' + MODEL_NAME[st.model] + ': <kbd>' + (st.model === 'ti' ? 'sto→' : 'SHIFT RCL (STO)') + '</kbd> then ' + b.dataset.sto.toUpperCase() + '.';
    used('mem');
  });

  // ---------- לשתף תרגיל בקישור ----------
  $('cx-share').addEventListener('click', function () {
    var e = inp.value.trim(); if (!e) { why.innerHTML = '<b>No expression yet.</b> Write one, then share it.'; return; }
    var url = location.origin + location.pathname + '?e=' + encodeURIComponent(e) + '&a=' + st.ang;
    var text = 'Problem in the Bagrut calculator: ' + e + (lastVal != null && justEval ? ' = ' + fmtN(lastVal) : '');
    used('share');
    if (navigator.share) { navigator.share({ title: 'Bagrut calculator', text: text, url: url }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text + '\n' + url).then(function () { why.innerHTML = '<b>Link copied.</b> Paste it in WhatsApp, and whoever opens it sees the problem with all the steps.'; }); }
    catch (er) { prompt('Link to the problem:', url); }
  });

  // ---------- מצב בחינה ----------
  var EXAM = false, exT0 = 0, exTimer = null;
  function examSet(on) {
    EXAM = on;
    document.body.classList.toggle('cx-exammode', on);
    $('cx-exambar').hidden = !on || MINI;
    $('cx-exam-on').setAttribute('aria-pressed', on ? 'true' : 'false');
    clearInterval(exTimer);
    if (on) {
      tab('calc'); extra.innerHTML = ''; $('cx-steps-p').hidden = true;
      why.textContent = '';
      exT0 = Date.now(); exTick(); exTimer = setInterval(exTick, 1000);
      used('exam_mode');
    }
  }
  function exTick() {
    var dur = +$('cx-dur').value * 60, s = Math.floor((Date.now() - exT0) / 1000), o = $('cx-time');
    var show2 = dur ? Math.max(0, dur - s) : s;
    o.textContent = (show2 >= 3600 ? Math.floor(show2 / 3600) + ':' + ('0' + Math.floor(show2 % 3600 / 60)).slice(-2) : Math.floor(show2 / 60)) + ':' + ('0' + show2 % 60).slice(-2);
    o.classList.toggle('end', !!dur && s >= dur);
    if (dur && s === dur) { o.textContent = '⏰ Time is up'; try { navigator.vibrate && navigator.vibrate([300, 200, 300]); } catch (e) {} }
  }
  $('cx-exam-on').addEventListener('click', function () { examSet(!EXAM); });
  $('cx-exam-off').addEventListener('click', function () { examSet(false); });
  $('cx-dur').addEventListener('change', function () { exT0 = Date.now(); exTick(); });

  // ---------- מצב גדול ונגיש ----------
  function bigSet(on) {
    st.big = on ? 1 : 0; save();
    document.body.classList.toggle('cx-bigmode', on);
    $('cx-big').setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  $('cx-big').addEventListener('click', function () { bigSet(!st.big); if (st.big) speak('Large accessible mode. Every key is read aloud'); used('big'); });
  $('cx-keys').addEventListener('click', function (e) {
    if (!st.big) return;
    var b = e.target.closest('[data-k]'); if (!b || b.dataset.k === '=') return;
    speak(b.getAttribute('aria-label') || b.textContent);
  });

  // ---------- כמה יחידות ----------
  var QS = { 3: '35172, 35371, 35372', 4: '35471, 35472', 5: '35571, 35572' };
  function lvSet(lv) {
    st.lv = lv; save();
    document.querySelectorAll('.cx-lv [data-lv]').forEach(function (b) { var on = +b.dataset.lv === lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('cx-t-cv').hidden = lv !== 5;
    if (lv !== 5 && !$('cx-p-cv').hidden) tab('calc');
    var n = $('cx-lvnote');
    if (lv) { n.hidden = false; n.innerHTML = 'Your exam papers: <b dir="ltr">' + QS[lv] + '</b>. <a class="gold" href="/limudim/matematika/">Practice and sample test by exam paper</a>' + (lv === 5 ? ' · A complex numbers and vectors tab was added' : ''); }
  }
  document.querySelector('.cx-lv').addEventListener('click', function (e) { var b = e.target.closest('[data-lv]'); if (b) { lvSet(+b.dataset.lv); used('lv_' + b.dataset.lv); } });

  // ---------- תיקוני דיבור שנשמרים בטלפון ----------
  st.vfix = st.vfix || { w: {}, p: {} };
  var lastHeard = null;
  function applyFix(t) {
    var key = t.trim();
    if (st.vfix.p[key]) return st.vfix.p[key];
    return key.split(/\s+/).map(function (w) { return st.vfix.w[w] || (st.gfix && st.gfix[w]) || w; }).join(' ');
  }
  extra.addEventListener('click', function (e) {
    if (!e.target.closest('[data-vfix]') || !lastHeard) return;
    extra.innerHTML = '<div class="cx-vfix"><label for="cx-vfx">What did you say? Correct the words:</label><input id="cx-vfx" type="text" value="' + esc(lastHeard) + '"><button type="button" class="btn btn-gold btn-sm" id="cx-vfs">Calculate and remember</button></div>';
    var f = $('cx-vfx'); f.focus(); f.select();
    f.addEventListener('keydown', function (k) { if (k.key === 'Enter') { k.preventDefault(); $('cx-vfs').click(); } });
    $('cx-vfs').addEventListener('click', function () {
      var nw = f.value.trim(); if (!nw) return;
      var a = lastHeard.trim().split(/\s+/), b = nw.split(/\s+/), learned = [];
      var pairs = [];
      if (a.length === b.length) a.forEach(function (w, i) { if (w !== b[i]) { st.vfix.w[w] = b[i]; pairs.push([w, b[i]]); learned.push('"' + w + '" ← "' + b[i] + '"'); } });
      else { st.vfix.p[lastHeard.trim()] = nw; learned.push('"' + lastHeard.trim() + '" ← "' + nw + '"'); }
      sendFixes(pairs);
      save(); used('voice_fix');
      inp.value = nw; justEval = false; var h = lastHeard; lastHeard = null; commit();
      if (learned.length) extra.insertAdjacentHTML('afterbegin', '<span>✓ Remembered: ' + esc(learned.join(', ')) + '. Next time I will understand. (Saved only on this phone)</span>');
      lastHeard = null; void h;
    });
  });
  extra.addEventListener('click', function (e) { var g = e.target.closest('[data-gotab]'); if (g) tab(g.dataset.gotab); });
  $('cx-keyseq').addEventListener('click', function (e) { var g = e.target.closest('[data-gotab]'); if (g) { tab(g.dataset.gotab); $('cx-app').scrollIntoView({ behavior: 'smooth' }); } });

  // =====================================================================
  //  סטטיסטיקה
  // =====================================================================
  function nums(s) {
    var p = String(s).replace(/[−–]/g, '-').split(/[\s,;]+/).filter(Boolean), out = [];
    for (var i = 0; i < p.length; i++) { var v = Number(p[i]); if (!isFinite(v)) throw new Err('"' + p[i] + '" is not a number'); out.push(v); }
    return out;
  }
  function r4(v) { return fmtN(+v.toFixed(4)); }
  function err(o, e) { $(o).innerHTML = '<li class="bad">' + esc(e.msg || 'Something is not valid') + '</li>'; }
  $('st-go').addEventListener('click', function () {
    var o = $('st-out'), out = [];
    try {
      var x = nums($('st-x').value), f = $('st-f').value.trim() ? nums($('st-f').value) : null;
      if (!x.length) throw new Err('At least one number is needed');
      if (f && f.length !== x.length) throw new Err('Each value needs a frequency (' + x.length + ' values, ' + f.length + ' frequencies)');
      if (f && f.some(function (q) { return q < 0 || q !== Math.round(q); })) throw new Err('A frequency is a positive whole number');
      used('stat');
      var pairs = x.map(function (v, i) { return [v, f ? f[i] : 1]; }), N = 0, S = 0;
      pairs.forEach(function (p) { N += p[1]; S += p[0] * p[1]; });
      if (!N) throw new Err('The sum of the frequencies is 0');
      var mean = S / N;
      out.push('Number of values: <b>' + L('N = ' + N) + '</b>');
      out.push('Mean: add up ' + (f ? 'each value times its frequency' : 'all the values') + ' and divide by how many there are. ' + L('x̄ = ' + fmtN(clean(S)) + ' ÷ ' + N + ' = <b>' + r4(mean) + '</b>'));
      // חציון
      var srt = pairs.slice().sort(function (a, b) { return a[0] - b[0]; }), flat = [];
      if (N <= 400) srt.forEach(function (p) { for (var j = 0; j < p[1]; j++) flat.push(p[0]); });
      if (flat.length) {
        var med = N % 2 ? flat[(N - 1) / 2] : (flat[N / 2 - 1] + flat[N / 2]) / 2;
        out.push('Median: sort from smallest to largest' + (N <= 30 ? ' (' + L(flat.map(fmtN).join(', ')) + ')' : '') + ' and take ' + (N % 2 ? 'the middle one, in position' + ((N + 1) / 2) : 'the average of the two middle ones, in positions ' + N / 2 + ' and' + (N / 2 + 1)) + ': <b>' + L(r4(med)) + '</b>');
      }
      // שכיח
      var cnt = {}; srt.forEach(function (p) { cnt[p[0]] = (cnt[p[0]] || 0) + p[1]; });
      var mx = Math.max.apply(null, Object.keys(cnt).map(function (k) { return cnt[k]; })), modes = Object.keys(cnt).filter(function (k) { return cnt[k] === mx; });
      out.push(modes.length === Object.keys(cnt).length && Object.keys(cnt).length > 1 ? 'Mode: <b>none</b> (every value appears the same number of times)' : 'Mode (the most frequent value, ' + mx + ' times): <b>' + L(modes.map(function (k) { return fmtN(+k); }).join(', ')) + '</b>');
      out.push('Range: largest minus smallest: ' + L(fmtN(srt[srt.length - 1][0]) + ' − ' + P(srt[0][0]) + ' = <b>' + fmtN(clean(srt[srt.length - 1][0] - srt[0][0])) + '</b>'));
      // סטיית תקן
      var SS = 0; pairs.forEach(function (p) { SS += p[1] * (p[0] - mean) * (p[0] - mean); });
      var vr = SS / N, sd = Math.sqrt(vr);
      var keysU = Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; });
      if (keysU.length <= 12) {
        out.push('For each value: how far it is from the mean, squared' + (f ? ', times the frequency' : '') + ':<table class="plan cx-tb"><tr><td>x</td>' + (f ? '<td>f</td>' : '') + '<td dir="ltr">x − x̄</td><td dir="ltr">(x − x̄)²</td></tr>' + keysU.map(function (k) {
          return '<tr><td dir="ltr">' + fmtN(k) + '</td>' + (f ? '<td>' + cnt[k] + '</td>' : '') + '<td dir="ltr">' + r4(k - mean) + '</td><td dir="ltr">' + r4((k - mean) * (k - mean)) + (cnt[k] > 1 && !f ? ' ×' + cnt[k] : '') + '</td></tr>';
        }).join('') + '</table>');
      }
      out.push('Variance: the sum divided by N. ' + L('σ² = ' + r4(SS) + ' ÷ ' + N + ' = ' + r4(vr)));
      out.push('Standard deviation: the square root of the variance. ' + L('σ = √' + r4(vr) + ' = <b>' + r4(sd) + '</b>'));
      if (N > 1) out.push('<small>If asked for the sample standard deviation (s), divide by N − 1: ' + L('s = ' + r4(Math.sqrt(SS / (N - 1)))) + '. The Bagrut usually uses σ.</small>');
      out.push(lessonLink('stat'));
      o.innerHTML = out.map(li).join('');
    } catch (e) { if (!(e instanceof Err)) throw e; err('st-out', e); }
  });
  // התפלגות נורמלית: Φ לפי קירוב erf (דיוק של 7 ספרות)
  function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function PhiInv(p) { var lo = -8, hi = 8; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  $('nm-t').addEventListener('change', function () { var t = this.value; $('nm-bw').hidden = t !== 'bt'; $('nm-al').textContent = t === 'inv' ? 'The percentile (for example 90)' : 'a'; if (t === 'inv' && +$('nm-a').value > 100) $('nm-a').value = '90'; });
  $('nm-go').addEventListener('click', function () {
    var o = $('nm-out'), out = [], mu = numIn('nm-mu'), sg = numIn('nm-s'), a = numIn('nm-a'), b = numIn('nm-b'), t = $('nm-t').value;
    if ([mu, sg, a].some(isNaN) || (t === 'bt' && isNaN(b))) { o.innerHTML = '<li class="bad">Enter a number in every box.</li>'; return; }
    if (sg <= 0) { o.innerHTML = '<li class="bad">The standard deviation must be positive.</li>'; return; }
    used('normal');
    function z(x) { var v = (x - mu) / sg; out.push('Standard score: ' + L('Z = (x − μ) ÷ σ = (' + fmtN(x) + ' − ' + P(mu) + ') ÷ ' + fmtN(sg) + ' = <b>' + r4(v) + '</b>')); return Math.round(v * 100) / 100; }
    function ph(zz) { var v = Phi(zz); out.push('In the standard normal table: ' + L('Φ(' + zz.toFixed(2) + ') = ' + v.toFixed(4))); return v; }
    if (t === 'inv') {
      var p = a > 1 ? a / 100 : a;
      if (p <= 0 || p >= 1) { o.innerHTML = '<li class="bad">The percentage must be between 0 and 100.</li>'; return; }
      var zz = PhiInv(p);
      out.push('Find in the table the Z for which' + L('Φ(Z) = ' + fmtN(+p.toFixed(4))) + ': ' + L('Z ≈ <b>' + zz.toFixed(2) + '</b>'));
      out.push('Convert from Z back to a value: ' + L('x = μ + Z·σ = ' + fmtN(mu) + ' + ' + P(+zz.toFixed(2)) + '·' + fmtN(sg) + ' = <b>' + r4(mu + +zz.toFixed(2) * sg) + '</b>'));
      out.push('that is, ' + fmtN(+(p * 100).toFixed(2)) + '% of the values are smaller than' + L(r4(mu + +zz.toFixed(2) * sg)) + '.');
    } else if (t === 'bt') {
      if (b < a) { var tt = a; a = b; b = tt; }
      var za = z(a), zb = z(b), pa = ph(za), pb = ph(zb);
      out.push('The probability between the two values is the difference: ' + L(pb.toFixed(4) + ' − ' + pa.toFixed(4) + ' = <b>' + (pb - pa).toFixed(4) + '</b>') + ' (' + fmtN(+((pb - pa) * 100).toFixed(2)) + '%)');
    } else {
      var p1 = ph(z(a));
      if (t === 'lt') out.push('The probability of less than' + fmtN(a) + ' is <b>' + L(p1.toFixed(4)) + '</b> (' + fmtN(+(p1 * 100).toFixed(2)) + '%)');
      else out.push('Of more than' + fmtN(a) + ' subtract from 1: ' + L('1 − ' + p1.toFixed(4) + ' = <b>' + (1 - p1).toFixed(4) + '</b>') + ' (' + fmtN(+((1 - p1) * 100).toFixed(2)) + '%)');
    }
    out.push(lessonLink('norm'));
    o.innerHTML = out.map(li).join('');
  });
  // בינומית
  function nCr(n, k) { var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v); }
  $('bn-go').addEventListener('click', function () {
    var o = $('bn-out'), out = [], n = numIn('bn-n'), p = numIn('bn-p'), k = numIn('bn-k'), t = $('bn-t').value;
    if ([n, p, k].some(isNaN)) { o.innerHTML = '<li class="bad">Enter a number in every box.</li>'; return; }
    if (n !== Math.round(n) || k !== Math.round(k) || n < 1 || k < 0 || k > n || n > 200) { o.innerHTML = '<li class="bad">n and k are whole numbers, with k between 0 and n.</li>'; return; }
    if (p < 0 || p > 1) { o.innerHTML = '<li class="bad">p is a probability, a number between 0 and 1.</li>'; return; }
    used('binom');
    var q = clean(1 - p);
    function term(j, showIt) {
      var c = nCr(n, j), v = c * Math.pow(p, j) * Math.pow(q, n - j);
      if (showIt) out.push(L('P(X = ' + j + ') = C(' + n + ', ' + j + ') · ' + fmtN(p) + '^' + j + ' · ' + fmtN(q) + '^' + (n - j) + ' = ' + c + ' · ' + r4(Math.pow(p, j)) + ' · ' + r4(Math.pow(q, n - j)) + ' = <b>' + v.toFixed(4) + '</b>'));
      return v;
    }
    out.push('The formula: ' + L('P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ') + ', and' + L('1 − p = ' + fmtN(q)));
    if (t === 'eq') { term(k, true); }
    else {
      var js = []; for (var j = (t === 'le' ? 0 : k); j <= (t === 'le' ? k : n); j++) js.push(j);
      var useC = js.length > n / 2 + 1 && js.length > 6, total = 0;
      if (useC) {
        var cj = []; for (var i2 = (t === 'le' ? k + 1 : 0); i2 <= (t === 'le' ? n : k - 1); i2++) cj.push(i2);
        out.push('Shorter with the complement: ' + L('1 − P(X ' + (t === 'le' ? '> ' : '< ') + k + ')'));
        var sc = 0; cj.forEach(function (j2) { sc += term(j2, cj.length <= 8); });
        total = 1 - sc;
        out.push(L('1 − ' + sc.toFixed(4) + ' = <b>' + total.toFixed(4) + '</b>'));
      } else {
        js.forEach(function (j2) { total += term(j2, js.length <= 8); });
        out.push('Add: <b>' + L(total.toFixed(4)) + '</b>');
      }
    }
    out.push(lessonLink('prob'));
    o.innerHTML = out.map(li).join('');
  });

  // =====================================================================
  //  פותר משולשים
  // =====================================================================
  var D2R = Math.PI / 180;
  function triSolve(S, A) {
    // S = [a,b,c], A = [α,β,γ] במעלות, null = לא ידוע. מחזיר רשימת פתרונות, לכל אחד שלבים
    var nm = ['a', 'b', 'c'], an = ['α', 'β', 'γ'];
    var ns = S.filter(function (v) { return v != null; }).length, na = A.filter(function (v) { return v != null; }).length;
    if (S.some(function (v) { return v != null && v <= 0; })) throw new Err('A side must be positive');
    if (A.some(function (v) { return v != null && (v <= 0 || v >= 180); })) throw new Err('An angle in a triangle is between 0° and 180°');
    if (ns + na < 3) throw new Err('At least 3 values are needed');
    if (!ns) throw new Err('With angles only there are infinitely many similar triangles. At least one side is needed');
    if (ns + na > 3) throw new Err('There are more than 3 values. Keep only 3 so they do not contradict');
    var sol = [{ S: S.slice(), A: A.slice(), st: [] }];
    function third(o) {
      var k = o.A.indexOf(null), sum = o.A.reduce(function (s, v) { return s + (v || 0); }, 0);
      if (sum >= 180) throw new Err('The angles already add up to ' + fmtN(sum) + '°, but in a triangle the sum is 180°');
      o.A[k] = 180 - sum; o.st.push('The angles of a triangle add up to 180°: ' + L(an[k] + ' = 180° − ' + o.A.filter(function (v, i) { return i !== k; }).map(r4).join('° − ') + '° = <b>' + r4(o.A[k]) + '°</b>'));
    }
    var o = sol[0];
    if (na === 2) third(o);
    if (ns === 3) {
      var a = S[0], b = S[1], c = S[2];
      if (a + b <= c || a + c <= b || b + c <= a) throw new Err('No such triangle: each side must be smaller than the sum of the other two');
      [0, 1].forEach(function (k) {
        var x = S[k], y = S[(k + 1) % 3], z = S[(k + 2) % 3], cs = (y * y + z * z - x * x) / (2 * y * z);
        o.A[k] = Math.acos(cs) / D2R;
        o.st.push('Law of cosines: ' + L(nm[k] + '² = ' + nm[(k + 1) % 3] + '² + ' + nm[(k + 2) % 3] + '² − 2·' + nm[(k + 1) % 3] + '·' + nm[(k + 2) % 3] + '·cos ' + an[k]) + ', so ' + L('cos ' + an[k] + ' = (' + fmtN(y) + '² + ' + fmtN(z) + '² − ' + fmtN(x) + '²) ÷ (2·' + fmtN(y) + '·' + fmtN(z) + ') = ' + r4(cs)) + ', and' + L(an[k] + ' = cos⁻¹(' + r4(cs) + ') = <b>' + r4(o.A[k]) + '°</b>'));
      });
      o.A[2] = null; third(o);
    } else if (ns === 2) {
      var miss = S.indexOf(null);
      if (o.A[miss] != null) {
        // שתי צלעות והזווית שביניהן
        var i1 = (miss + 1) % 3, i2 = (miss + 2) % 3, g = o.A[miss], x2 = S[i1] * S[i1] + S[i2] * S[i2] - 2 * S[i1] * S[i2] * Math.cos(g * D2R);
        o.S[miss] = Math.sqrt(x2);
        o.st.push('There are two sides and the angle between them, so use the law of cosines: ' + L(nm[miss] + '² = ' + fmtN(S[i1]) + '² + ' + fmtN(S[i2]) + '² − 2·' + fmtN(S[i1]) + '·' + fmtN(S[i2]) + '·cos ' + fmtN(g) + '° = ' + r4(x2)) + ', so ' + L(nm[miss] + ' = <b>' + r4(o.S[miss]) + '</b>'));
        if (Math.abs(g - 90) < 1e-9) o.st.push('<small>The angle is right, so this is exactly the Pythagorean theorem.</small>');
        if (na === 1) {
          var k2 = S[i1] <= S[i2] ? i1 : i2, sn = S[k2] * Math.sin(g * D2R) / o.S[miss];
          o.A[k2] = Math.asin(Math.min(1, sn)) / D2R;
          o.st.push('Law of sines, opposite the smaller side (so the angle is surely acute): ' + L('sin ' + an[k2] + ' = ' + fmtN(S[k2]) + '·sin ' + fmtN(g) + '° ÷ ' + r4(o.S[miss]) + ' = ' + r4(sn)) + ', ' + L(an[k2] + ' = <b>' + r4(o.A[k2]) + '°</b>'));
          third(o);
        }
      } else {
        // צלע-צלע-זווית שלא ביניהן: אולי שני משולשים
        var ka = o.A.findIndex(function (v) { return v != null; });
        if (o.S[ka] == null) throw new Err('You need the side opposite the known angle, or the angle between the two sides');
        var kb = [0, 1, 2].filter(function (i) { return i !== ka && S[i] != null; })[0];
        var sb = S[kb] * Math.sin(o.A[ka] * D2R) / S[ka];
        o.st.push('Law of sines: ' + L(nm[kb] + ' ÷ sin ' + an[kb] + ' = ' + nm[ka] + ' ÷ sin ' + an[ka]) + ', so ' + L('sin ' + an[kb] + ' = ' + fmtN(S[kb]) + '·sin ' + fmtN(o.A[ka]) + '° ÷ ' + fmtN(S[ka]) + ' = ' + r4(sb)));
        if (sb > 1 + 1e-12) throw new Err('We get sin ' + an[kb] + ' = ' + r4(sb) + ', which is more than 1. No such triangle');
        var b1 = Math.asin(Math.min(1, sb)) / D2R, b2 = 180 - b1, base = JSON.parse(JSON.stringify(o));
        o.A[kb] = b1; o.st.push(L(an[kb] + ' = sin⁻¹(' + r4(sb) + ') = <b>' + r4(b1) + '°</b>'));
        if (b2 + o.A[ka] < 180 - 1e-9 && Math.abs(b1 - 90) > 1e-9) {
          var o2 = base; o2.A[kb] = b2; o2.st.push('Also ' + L(an[kb] + ' = 180° − ' + r4(b1) + '° = <b>' + r4(b2) + '°</b>') + ' works (a sine has two angles), so there are <b>two triangles</b>.');
          sol.push(o2);
        }
        sol.forEach(function (q) { third(q); });
      }
    } else {
      // צלע אחת ושתי זוויות (כבר השלמנו את השלישית)
    }
    // משלימים צלעות חסרות במשפט הסינוסים
    sol.forEach(function (q) {
      var kk = [0, 1, 2].filter(function (i) { return q.S[i] != null && q.A[i] != null; })[0];
      if (kk == null) return;
      var ratio = q.S[kk] / Math.sin(q.A[kk] * D2R);
      [0, 1, 2].forEach(function (i) {
        if (q.S[i] != null) return;
        q.S[i] = ratio * Math.sin(q.A[i] * D2R);
        q.st.push('Law of sines: ' + L(nm[i] + ' = ' + nm[kk] + '·sin ' + an[i] + ' ÷ sin ' + an[kk] + ' = ' + r4(q.S[kk]) + '·sin ' + r4(q.A[i]) + '° ÷ sin ' + r4(q.A[kk]) + '° = <b>' + r4(q.S[i]) + '</b>'));
      });
      var ar = 0.5 * q.S[0] * q.S[1] * Math.sin(q.A[2] * D2R);
      q.st.push('Area: ' + L('S = ½·a·b·sin γ = ½·' + r4(q.S[0]) + '·' + r4(q.S[1]) + '·sin ' + r4(q.A[2]) + '° = <b>' + r4(ar) + '</b>'));
      q.st.push('Circumscribed circle radius: ' + L('R = a ÷ (2 sin α) = <b>' + r4(q.S[0] / (2 * Math.sin(q.A[0] * D2R))) + '</b>'));
    });
    return sol;
  }
  function triSvg(q) {
    var a = q.S[0], b = q.S[1], c = q.S[2], al = q.A[0] * D2R;
    var P1 = [0, 0], P2 = [c, 0], P3 = [b * Math.cos(al), b * Math.sin(al)];
    var xs = [P1[0], P2[0], P3[0]], ys = [P1[1], P2[1], P3[1]], mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mxy = Math.max.apply(null, ys);
    var sc = Math.min(250 / (mxx - mnx), 150 / mxy), tr = function (p) { return [30 + (p[0] - mnx) * sc, 175 - p[1] * sc]; };
    var A1 = tr(P1), B1 = tr(P2), C1 = tr(P3);
    function mid(p, r, dx, dy) { return [(p[0] + r[0]) / 2 + (dx || 0), (p[1] + r[1]) / 2 + (dy || 0)]; }
    var mc = mid(A1, B1, 0, 16), ma = mid(B1, C1, 10, 0), mb = mid(A1, C1, -14, 0);
    return '<svg viewBox="0 0 310 200" class="cx-trisvg" role="img" aria-label="Triangle sketch"><path d="M' + A1 + 'L' + B1 + 'L' + C1 + 'Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/>' +
      '<g fill="#eef1f8" font-size="14" text-anchor="middle"><text x="' + (A1[0] - 10) + '" y="' + (A1[1] + 14) + '">A</text><text x="' + (B1[0] + 10) + '" y="' + (B1[1] + 14) + '">B</text><text x="' + C1[0] + '" y="' + (C1[1] - 8) + '">C</text></g>' +
      '<g fill="#ecca83" font-size="13" text-anchor="middle"><text x="' + mc[0] + '" y="' + mc[1] + '">c=' + r4(c) + '</text><text x="' + ma[0] + '" y="' + ma[1] + '" text-anchor="start">a=' + r4(a) + '</text><text x="' + mb[0] + '" y="' + mb[1] + '" text-anchor="end">b=' + r4(b) + '</text></g>' +
      '<g fill="#a1abc2" font-size="11" text-anchor="middle"><text x="' + (A1[0] + 22) + '" y="' + (A1[1] - 6) + '">α=' + r4(q.A[0]) + '°</text><text x="' + (B1[0] - 24) + '" y="' + (B1[1] - 6) + '">β=' + r4(q.A[1]) + '°</text><text x="' + C1[0] + '" y="' + (C1[1] + 20) + '">γ=' + r4(q.A[2]) + '°</text></g></svg>';
  }
  $('tr-go').addEventListener('click', function () {
    var o = $('tr-out');
    function g(id) { var s = $(id).value.trim(); if (!s) return null; var v = numIn(id); if (isNaN(v)) throw new Err('"' + s + '" is not a number'); return v; }
    try {
      var sol = triSolve([g('tr-a'), g('tr-b'), g('tr-c')], [g('tr-A'), g('tr-B'), g('tr-C')]);
      used('triangle');
      o.innerHTML = sol.map(function (q, i) {
        return (sol.length > 1 ? '<h4 class="cx-h4">Triangle ' + (i + 1) + '</h4>' : '') + triSvg(q) + '<ol class="cx-steps">' + q.st.map(li).join('') + '</ol>';
      }).join('') + lessonLink('sin');
    } catch (e) { if (!(e instanceof Err)) throw e; o.innerHTML = '<p class="bad">' + esc(e.msg) + '</p>'; }
  });
  $('tr-clr').addEventListener('click', function () { ['tr-a', 'tr-b', 'tr-c', 'tr-A', 'tr-B', 'tr-C'].forEach(function (id) { $(id).value = ''; }); $('tr-out').innerHTML = ''; $('tr-a').focus(); });

  // =====================================================================
  //  מספרים מרוכבים ווקטורים (5 יח"ל)
  // =====================================================================
  function parseZ(s) {
    s = String(s).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/j/g, 'i');
    if (!s) throw new Err('A complex number is missing');
    var re = 0, im = 0, terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== s.replace(/^\+/, '') && terms.join('') !== s) throw new Err('I did not understand "' + s + '". Write it like 3+4i');
    terms.forEach(function (t) {
      if (/i$/.test(t)) { var c = t.slice(0, -1).replace(/\*$/, ''); var v = c === '' || c === '+' ? 1 : c === '-' ? -1 : Number(c); if (!isFinite(v)) throw new Err('I did not understand "' + t + '"'); im += v; }
      else { var w = Number(t); if (!isFinite(w)) throw new Err('I did not understand "' + t + '"'); re += w; }
    });
    return [re, im];
  }
  function fz(z) { var a = clean(+z[0].toFixed(6)), b = clean(+z[1].toFixed(6)); if (!b) return fmtN(a); return (a ? fmtN(a) + (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : fmtN(Math.abs(b))) + 'i'; }
  function argD(z) { return Math.atan2(z[1], z[0]) / D2R; }
  $('z-go').addEventListener('click', function () {
    var o = $('z-out'), out = [];
    try {
      var z1 = parseZ($('z-1').value), z2 = parseZ($('z-2').value), n = numIn('z-n');
      var a = z1[0], b = z1[1], c = z2[0], d = z2[1];
      used('complex');
      out.push('Addition: real with real, imaginary with imaginary. ' + L('z₁ + z₂ = <b>' + fz([a + c, b + d]) + '</b>') + ', &nbsp;' + L('z₁ − z₂ = <b>' + fz([a - c, b - d]) + '</b>'));
      out.push('Multiplication: every term by every term, and' + L('i² = −1') + ': ' + L('(' + fz(z1) + ')(' + fz(z2) + ') = ' + fmtN(clean(a * c)) + ' + ' + P(clean(a * d)) + 'i + ' + P(clean(b * c)) + 'i + ' + P(clean(b * d)) + 'i² = <b>' + fz([a * c - b * d, a * d + b * c]) + '</b>'));
      var m2 = c * c + d * d;
      if (m2) out.push('Division: multiply numerator and denominator by the conjugate of z₂, ' + L('z̄₂ = ' + fz([c, -d])) + ': the denominator ' + L(fmtN(c) + '² + ' + P(d) + '² = ' + fmtN(clean(m2))) + ', so ' + L('z₁ ÷ z₂ = <b>' + fz([(a * c + b * d) / m2, (b * c - a * d) / m2]) + '</b>'));
      var r = Math.sqrt(a * a + b * b), th = argD(z1);
      out.push('Modulus: ' + L('|z₁| = √(' + P(a) + '² + ' + P(b) + '²) = <b>' + r4(r) + '</b>') + (exact(r) ? ' ' + L('= ' + exact(r)) : ''));
      out.push('Angle: ' + L('θ = ' + r4(th) + '°') + ' <small>(' + (a < 0 ? 'In quadrant ' + (b >= 0 ? 'II' : 'III') + ', so tan⁻¹(b/a) is not enough: add or subtract 180°' : 'tan⁻¹(b ÷ a)') + ')</small>');
      out.push('In polar form: ' + L('z₁ = <b>' + r4(r) + ' cis ' + r4(th) + '°</b>'));
      if (!isNaN(n) && n === Math.round(n) && Math.abs(n) <= 50) {
        var rn = Math.pow(r, n), tn = th * n, zn = [rn * Math.cos(tn * D2R), rn * Math.sin(tn * D2R)];
        out.push('De Moivre: ' + L('z₁^' + fmtN(n) + ' = ' + r4(r) + '^' + fmtN(n) + ' cis(' + fmtN(n) + '·' + r4(th) + '°) = ' + r4(rn) + ' cis ' + r4(tn) + '° = <b>' + fz(zn) + '</b>'));
      }
      out.push(lessonLink('z'));
      o.innerHTML = out.map(li).join('');
    } catch (e) { if (!(e instanceof Err)) throw e; err('z-out', e); }
  });
  function parseV(s) {
    var p = String(s).replace(/[()\[\]{}]/g, '').replace(/[−–]/g, '-').split(/[,;\s]+/).filter(Boolean).map(Number);
    if (p.length < 2 || p.length > 3 || p.some(function (v) { return !isFinite(v); })) throw new Err('Write a vector like (1, 2, 2)');
    return p;
  }
  $('v-go').addEventListener('click', function () {
    var o = $('v-out'), out = [];
    try {
      var u = parseV($('v-1').value), v = parseV($('v-2').value);
      if (u.length !== v.length) throw new Err('Both vectors need the same number of components');
      used('vector');
      function vs(x) { return '(' + x.map(function (q) { return fmtN(clean(q)); }).join(', ') + ')'; }
      function len(x, nm2) { var s2 = x.reduce(function (s, q) { return s + q * q; }, 0), l = Math.sqrt(s2); out.push('Length: ' + L('|' + nm2 + '| = √(' + x.map(function (q) { return P(q) + '²'; }).join(' + ') + ') = √' + fmtN(clean(s2)) + ' = <b>' + r4(l) + '</b>')); return l; }
      out.push(L('u + v = <b>' + vs(u.map(function (q, i) { return q + v[i]; })) + '</b>') + ', &nbsp;' + L('u − v = <b>' + vs(u.map(function (q, i) { return q - v[i]; })) + '</b>'));
      var lu = len(u, 'u'), lv = len(v, 'v'), dot = clean(u.reduce(function (s, q, i) { return s + q * v[i]; }, 0));
      out.push('Dot product: component times component, then add. ' + L('u·v = ' + u.map(function (q, i) { return P(q) + '·' + P(v[i]); }).join(' + ') + ' = <b>' + fmtN(dot) + '</b>'));
      if (lu && lv) {
        var cs = dot / (lu * lv), ang = Math.acos(Math.max(-1, Math.min(1, cs))) / D2R;
        out.push('The angle between them: ' + L('cos θ = u·v ÷ (|u|·|v|) = ' + fmtN(dot) + ' ÷ (' + r4(lu) + '·' + r4(lv) + ') = ' + r4(cs)) + ', ' + L('θ = <b>' + r4(ang) + '°</b>') + (dot === 0 ? ' — <b>they are perpendicular</b> (the dot product is 0).' : ''));
      }
      out.push(lessonLink('vec'));
      o.innerHTML = out.map(li).join('');
    } catch (e) { if (!(e instanceof Err)) throw e; err('v-out', e); }
  });


  // =====================================================================
  //  מאגר משותף: תרגילים שתלמידים משתפים (שרת limudim-calc). התשובה מחושבת כאן בטלפון.
  // =====================================================================
  var API = 'https://limudim-calc.gilad4049.workers.dev';
  if (/^(localhost|127.0.0.1)$/.test(location.hostname) && /[?&]api=/.test(location.search)) API = decodeURIComponent(location.search.match(/[?&]api=([^&]+)/)[1]); // בדיקה מקומית
  if (!st.uid) { st.uid = ''; var abc = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var ui = 0; ui < 20; ui++) st.uid += abc[Math.floor(Math.random() * abc.length)]; save(); }
  var TOPICS = [['trigo', 'Trigonometry'], ['sinusim', 'Law of sines and cosines'], ['chezkot', 'Powers and roots'], ['logaritm', 'Logarithms'], ['gdila', 'Growth and decay'], ['histabrut', 'Probability'], ['stiya', 'Statistics'], ['normalit', 'Normal distribution'], ['shorashim', 'Quadratic equation'], ['seder', 'Order of operations'], ['shvarim', 'Fractions'], ['other', 'Other']];
  var TOPIC_OF = { trig: 'trigo', log: 'logaritm', pow: 'chezkot', prob: 'histabrut', frac: 'shvarim', order: 'seder' };
  function tName(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i][0] === id) return TOPICS[i][1]; return 'Other'; }
  function api(path, body) {
    var o = body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ uid: st.uid }, body)) } : {};
    return fetch(API + path, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Err(j.error || 'Something went wrong'); return j; }); }, function () { throw new Err('No connection to the shared bank right now. Try again in a moment.'); });
  }
  // תשובה מחושבת מקומית, במצב הזוויות של התרגיל
  function answerOf(e, ang) {
    try { var save0 = st.ang; st.ang = ang; var r = compute(e); st.ang = save0; return fmtN(r.v) + (isAngleOut(r.tree) ? '°' : ''); }
    catch (er) { st.ang = save0; return '?'; }
  }
  // ---------- לשלוח למאגר ----------
  $('cx-tobank').addEventListener('click', function () {
    var e = inp.value.trim();
    if (!e || !justEval || lastVal == null) { why.innerHTML = '<b>Calculate first.</b> Write an expression, press =, then share it in the bank.'; return; }
    if (/Ans|\bA\b|\bB\b/.test(e)) { why.innerHTML = '<b>Ans, A and B are saved only on your phone.</b> To share, write the problem with the actual numbers.'; return; }
    var guess = TOPIC_OF[lessonKey(lastTree)] || 'other';
    extra.innerHTML = '<div class="cx-vfix"><b>📤 Share to the shared bank</b>' +
      '<label for="bk-topic">Topic</label><select id="bk-topic">' + TOPICS.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === guess ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>' +
      '<label for="bk-title">Short title <span class="opt">(optional, for example "angle in a triangle")</span></label><input id="bk-title" type="text" maxlength="60" autocomplete="off">' +
      '<button type="button" class="btn btn-gold btn-sm" id="bk-send">Share</button><small>Only the expression is shared, with no name or details. The answer is recalculated for each person.</small></div>';
    $('bk-send').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      api('/add', { e: e, ang: st.ang, topic: $('bk-topic').value, lv: st.lv || 0, title: $('bk-title').value.trim() }).then(function (j) {
        used('bank_add');
        extra.innerHTML = '<span>✓ ' + (j.dup ? 'This problem is already in the bank. Thank you!' : 'Added to the bank. Thank you for helping everyone!') + ' <button type="button" class="linkish" data-gotab="bank">See the bank</button></span>';
      }).catch(function (er) { btn.disabled = false; extra.insertAdjacentHTML('beforeend', '<span class="bad">' + esc(er.msg || '') + '</span>'); });
    });
  });
  // ---------- לשונית המאגר ----------
  var ADMIN = (location.search.match(/[?&]admin=([^&]+)/) || [])[1] || '';
  $('bk-topic-f').innerHTML = '<option value="">All topics</option>' + TOPICS.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('');
  var bankItems = [];
  function bankLoad() {
    var box = $('bk-list'), q = '?topic=' + $('bk-topic-f').value + '&sort=' + $('bk-sort').value + ($('bk-mine').checked && st.lv ? '&lv=' + st.lv : '');
    box.innerHTML = '<p class="note">Loading…</p>';
    api('/list' + q).then(function (j) {
      bankItems = j.items || [];
      $('bk-count').textContent = j.total ? 'The bank has ' + j.total + ' problems' : '';
      if (!bankItems.length) { box.innerHTML = '<p class="note">No problems here yet. You can be the first: calculate a problem and press "📤 To the bank".</p>'; return; }
      box.innerHTML = bankItems.map(function (it, i) {
        return '<div class="cx-g cx-bk"><div class="cx-bkh"><span class="pill">' + esc(tName(it.topic)) + (it.lv ? ' · ' + it.lv + ' units' : '') + '</span>' + (it.ang === 'rad' ? '<span class="pill">Radians</span>' : '') + '</div>' +
          (it.title ? '<b>' + esc(it.title) + '</b>' : '') +
          '<p dir="ltr" class="cx-bke">' + esc(it.e) + ' = <b>' + esc(answerOf(it.e, it.ang)) + '</b></p>' +
          '<div class="btns"><button type="button" class="btn btn-line btn-sm" data-bk="open" data-i="' + i + '">🧮 Open with the steps</button><button type="button" class="linkish" data-bk="like" data-i="' + i + '" aria-label="Like">👍 ' + (it.likes || 0) + '</button><button type="button" class="linkish" data-bk="report" data-i="' + i + '">🚩 Report</button></div></div>';
      }).join('');
    }).catch(function (er) { box.innerHTML = '<p class="note">' + esc(er.msg || '') + '</p>'; });
  }
  $('bk-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bk]'); if (!b) return;
    var it = bankItems[+b.dataset.i]; if (!it) return;
    if (b.dataset.bk === 'open') { tryIt(it.e, it.ang); used('bank_open'); return; }
    if (b.dataset.bk === 'report' && !confirm('Report this problem? After a few reports it is removed from the bank.')) return;
    b.disabled = true;
    api('/' + b.dataset.bk, { id: it.id }).then(function (j) {
      if (b.dataset.bk === 'like') { if (!j.again) it.likes = (it.likes || 0) + 1; b.textContent = '👍 ' + it.likes; }
      else b.textContent = '✓ Thank you, reported';
    }).catch(function () { b.disabled = false; });
  });
  ['bk-topic-f', 'bk-sort', 'bk-mine'].forEach(function (id) { $(id).addEventListener('change', bankLoad); });
  $('cx-t-bank').addEventListener('click', function () { if (!bankItems.length) bankLoad(); });
  // ניהול (רק עם המפתח של גילעד בקישור): התרגילים שדווחו
  if (ADMIN) {
    $('bk-admin').hidden = false;
    var adm = function () {
      fetch(API + '/admin/list?key=' + encodeURIComponent(ADMIN)).then(function (r) { return r.json(); }).then(function (j) {
        $('bk-admin').innerHTML = '<h3>Admin: reported problems</h3><p class="note">Total in the bank: ' + (j.total || 0) + '</p>' + ((j.items || []).map(function (it) {
          return '<div class="cx-g"><p dir="ltr">' + esc(it.e) + '</p><p>' + esc(it.title || '') + ' · ' + it.reports + ' reports' + (it.hidden ? ' · hidden' : '') + '</p><div class="btns"><button type="button" class="btn btn-line btn-sm" data-adm="keep" data-id="' + it.id + '">Keep</button><button type="button" class="btn btn-no btn-sm" data-adm="delete" data-id="' + it.id + '">Delete</button></div></div>';
        }).join('') || '<p>No reports. 🙂</p>');
      });
    };
    $('bk-admin').addEventListener('click', function (e) {
      var b = e.target.closest('[data-adm]'); if (!b) return;
      fetch(API + '/admin/' + b.dataset.adm, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uid: st.uid, key: ADMIN, id: b.dataset.id }) }).then(adm);
    });
    adm();
  }
  // ---------- תיקוני דיבור של כולם ----------
  st.gfix = st.gfix || {};
  function sendFixes(pairs) { if (pairs.length) api('/fix', { pairs: pairs }).catch(function () {}); }
  if (SR) fetch(API + '/fixes').then(function (r) { return r.json(); }).then(function (j) { if (j && j.w) { st.gfix = j.w; save(); } }).catch(function () {});


  // =====================================================================
  //  דף פתרון כמו בבגרות + משוואות עם x ו-y + פירוק לגורמים (גם בקול)
  // =====================================================================
  function fS(v) { return fmtN(+(+v).toPrecision(7)); }
  function recLine(s) {
    var n = s.n, x = s.x, y = s.y, f = n.f, deg = st.ang === 'deg';
    var left;
    if (n.t === 'op') left = n.op === '^' ? (y === 2 ? P(x) + '²' : P(x) + '^' + P(y)) : P(x) + ' ' + { '+': '+', '-': '−', '*': '×', '/': '÷' }[n.op] + ' ' + P(y);
    else if (n.t === 'fact') left = fS(x) + '!';
    else if (/^(sin|cos|tan)$/.test(f)) left = f + '(' + fS(x) + (deg ? '°' : '') + ')';
    else if (/^a(sin|cos|tan)$/.test(f)) left = shown(f) + '(' + fS(x) + ')';
    else if (f === 'sqrt') left = '√' + P(x);
    else if (f === 'root') left = fS(x) + '√' + P(y);
    else if (f === 'logb') left = 'log' + sub(fS(x)) + '(' + fS(y) + ')';
    else if (f === 'ncr') left = 'C(' + fS(x) + ', ' + fS(y) + ')';
    else if (f === 'exp') left = 'e^' + P(x);
    else left = shown(f) + '(' + fS(x) + ')';
    var degOut = n.t === 'fn' && /^a(sin|cos|tan)$/.test(f) && deg ? '°' : '';
    var w = words(n);
    return '<span dir="ltr">' + esc(left) + ' = ' + fS(s.v) + degOut + '</span>' + (w ? ' <small>' + w + '</small>' : '');
  }
  function P(v) { return typeof v === 'number' && v < 0 ? '(' + fS(v) + ')' : fS(v); }
  // הדף עצמו: שורות ממוספרות + תיבת "תשובה"
  function sheet(lines, finalHtml, lessonK, noKeys) {
    $('cx-steps').innerHTML = lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    $('cx-final').innerHTML = finalHtml || '';
    $('cx-final').hidden = !finalHtml;
    $('cx-steps-p').hidden = MINI || EXAM || (!lines.length && !finalHtml);
    if (noKeys) $('cx-keyseq').innerHTML = '<p class="note">🔑 A regular calculator cannot solve equations. In the exam you write these steps yourself and use the calculator only for the arithmetic.</p>';
    if (lessonK) $('cx-lesson').innerHTML = lessonLink(lessonK);
  }
  function finalBox(main, more) { return '<div class="cx-ans"><span>Answer:</span> <b dir="ltr">' + main + '</b></div>' + (more || ''); }
  // שלבים לחישוב רגיל
  function steps(r) {
    var lines = [];
    if (r.rec.length > 1 || (r.rec.length === 1 && r.rec[0].n !== r.tree && !(r.tree.t === 'par' && r.tree.a === r.rec[0].n))) {
      lines.push('The problem: ' + L(esc(show(r.tree, st.ang))));
      r.rec.forEach(function (s, i) { lines.push('Step ' + (i + 1) + ': ' + recLine(s)); });
      if (r.rec.length >= 14) lines.push('<small>More steps of the same kind…</small>');
    } else if (r.rec.length === 1) lines.push(recLine(r.rec[0]));
    var deg = isAngleOut(r.tree) ? '°' : '', fx = fixed(r.v), ex = exact(r.v), fr = toFrac(r.v);
    var more = '';
    if (fx) more += '<p>Rounded to' + (st.fix === 1 ? 'one decimal place' : st.fix + ' decimal places') + ' after the point: <b dir="ltr">' + fx + deg + '</b></p>';
    if (ex) more += '<p>Exact form: <b dir="ltr">' + ex + '</b></p>';
    else if (fr) more += '<p>As a fraction: <b dir="ltr">' + (fr[0] < 0 ? '−' : '') + Math.abs(fr[0]) + '/' + fr[1] + '</b></p>';
    if (lines.length > 1) more += '<p class="note">💡 As in the Bagrut: write the expression, substitute, and round only the final answer.</p>';
    sheet(lines, lines.length ? finalBox(fmtN(r.v) + deg, more) : '', null, false);
  }

  // ---------- משוואות ופירוק ----------
  function varsIn(s) {
    var vs = {};
    try { tokenize(s.replace(/[=;]/g, '+')).forEach(function (t) { if (t.k === 'id' && (t.v === 'x' || t.v === 'y')) vs[t.v] = 1; }); } catch (e) { }
    return vs;
  }
  function side(s) {
    var tree = parse(s);
    return { tree: tree, f: function (x, y) { try { return ev(tree, { ang: st.ang, ans: ans, x: x, y: y == null ? 0 : y }); } catch (e) { return NaN; } } };
  }
  function near(a, b) { return Math.abs(a - b) <= 1e-7 * (1 + Math.abs(a) + Math.abs(b)); }
  // מקדמים של פולינום עד מעלה 2 במשתנה אחד, או null
  function snap(v) { var r = Math.round(v); if (Math.abs(v - r) < 1e-8) return r; var f = toFrac(v); if (f && Math.abs(v - f[0] / f[1]) < 1e-8 * (1 + Math.abs(v))) return f[0] / f[1]; return clean(v); }
  function poly2(g) {
    // אינטרפולציה בשלוש נקודות שלא נופלות על מכנה 0, ובדיקה בעוד ארבע
    var T = [0.37, 1.93, -1.21], Y = T.map(g);
    if (!Y.every(isFinite)) { T = [0.53, 2.47, -2.71]; Y = T.map(g); if (!Y.every(isFinite)) return null; }
    var a = 0, b = 0, c = 0;
    for (var i = 0; i < 3; i++) {
      var j = (i + 1) % 3, k = (i + 2) % 3, den = (T[i] - T[j]) * (T[i] - T[k]), w = Y[i] / den;
      a += w; b += -w * (T[j] + T[k]); c += w * T[j] * T[k];
    }
    a = snap(a); b = snap(b); c = snap(c);
    var ok = [2, 3.3, -2.5, 7.1, 0].every(function (t) { var v = g(t); return !isFinite(v) || near(v, a * t * t + b * t + c); }) && [2, 3.3, -2.5].some(function (t) { return isFinite(g(t)); });
    return ok ? [a, b, c] : null;
  }
  function coef(k, v, first) { // 3x, −x, + 2x
    var s = k < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + '), m = Math.abs(k);
    return s + (m === 1 && v ? '' : fmtN(m)) + v;
  }
  function polyS(a, b, c, v) {
    var out = '', first = true;
    if (a) { out += coef(a, v + '²', first); first = false; }
    if (b) { out += coef(b, v, first); first = false; }
    if (c || first) out += first ? fmtN(c) : (c < 0 ? ' − ' : ' + ') + fmtN(Math.abs(c));
    return out;
  }
  function fracS(v) { var f = toFrac(v); return f && f[1] > 1 ? (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + '/' + f[1] : fmtN(v); }
  function ratRoot(r) { if (r === Math.round(r)) return [r, 1]; var f = toFrac(r); return f && f[1] <= 50 ? f : null; }
  function linF(q, p, v) { // (q·v − p)
    var g = gcdI(q, p) || 1; q /= g; p /= g;
    return (q === 1 ? '' : q === -1 ? '−' : fmtN(q)) + v + (p === 0 ? '' : p > 0 ? ' − ' + fmtN(p) : ' + ' + fmtN(-p));
  }
  // פירוק פולינום ריבועי/קווי לגורמים. מחזיר { s: מחרוזת, how: הסבר } או null
  function factorPoly(a, b, c, v) {
    if (!a) {
      if (!b) return null;
      var ints = [b, c].every(function (k) { return k === Math.round(k); }), g = ints ? gcdI(b, c) : 1;
      if (b < 0 && g) g = -g;
      if (ints && Math.abs(g) > 1) return { s: fmtN(g) + '(' + polyS(0, b / g, c / g, v) + ')', how: 'Take out a common factor ' + fmtN(g) };
      return null;
    }
    if (!c) {
      var g2 = [a, b].every(function (k) { return k === Math.round(k); }) ? gcdI(a, b) : 1; if (a < 0) g2 = -g2;
      var pre = (Math.abs(g2) === 1 ? (g2 < 0 ? '−' : '') : fmtN(g2)) + v;
      return { s: pre + '(' + polyS(0, a / g2, b / g2, v) + ')', how: 'Every term contains ' + v + ', so take out ' + pre + ' as a common factor' };
    }
    var D = b * b - 4 * a * c;
    if (D < 0) return null;
    var r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a);
    if (r1 > r2) { var tq = r1; r1 = r2; r2 = tq; }
    var f1 = ratRoot(clean(r1)), f2 = ratRoot(clean(r2));
    if (!f1 || !f2) return null;
    var k = clean(a / (f1[1] * f2[1]));
    var A = linF(f1[1], f1[0], v), B = linF(f2[1], f2[0], v);
    var lead = k === 1 ? '' : k === -1 ? '−' : fmtN(k);
    var s = D === 0 ? lead + '(' + A + ')²' : lead + '(' + A + ')(' + B + ')';
    var how = a === 1 && D > 0 && [b, c].every(function (q) { return q === Math.round(q); })
      ? 'Look for two numbers whose product is ' + L(fmtN(c)) + ' and whose sum is ' + L(fmtN(b)) + ': ' + L(fmtN(clean(-r1))) + ' and' + L(fmtN(clean(-r2)))
      : (!b && a > 0 && c < 0 ? 'This is a difference of squares: ' + L('A² − B² = (A − B)(A + B)') : 'Find the roots with the formula, ' + L(v + ' = ' + fracS(clean(r1)) + (D ? ', ' + fracS(clean(r2)) : '')) + ', then ' + L(polyS(a, b, c, v) + ' = a(' + v + ' − ' + v + '₁)(' + v + ' − ' + v + '₂)'));
    return { s: s, how: how };
  }
  function solveOne(Ls, Rs, v) {
    var Ls2 = side(Ls), Rs2 = side(Rs), g = function (t) { return v === 'y' ? Ls2.f(0, t) - Rs2.f(0, t) : Ls2.f(t) - Rs2.f(t); };
    var lines = ['The equation: ' + L(esc(show(Ls2.tree, st.ang)) + ' = ' + esc(show(Rs2.tree, st.ang)))], pc = poly2(g), ansS, lk = 'eq';
    if (pc) {
      var a = pc[0], b = pc[1], c = pc[2];
      if (!a && !b) { lines.push('After rearranging, the' + v + ' cancels and we are left with ' + L(fmtN(-c) + ' = 0') + '.'); ansS = c ? 'No solution' : 'Every ' + v + ' works'; sheet(lines, finalBox(ansS), lk, true); return ansS; }
      if (!a) {
        lines.push('Move terms: the ones with ' + v + ' to one side and the numbers to the other: ' + L(coef(b, v, true) + ' = ' + fmtN(-c)));
        var x0 = clean(-c / b);
        lines.push('Divide by' + fmtN(b) + ': ' + L(v + ' = ' + fmtN(-c) + ' ÷ ' + P(b) + ' = <b>' + fracS(x0) + '</b>'));
        lines.push('Check: substitute ' + L(v + ' = ' + fmtN(x0)) + ' into both sides and get ' + L(fS(v === 'y' ? Ls2.f(0, x0) : Ls2.f(x0)) + ' = ' + fS(v === 'y' ? Rs2.f(0, x0) : Rs2.f(x0))) + ' ✓');
        ansS = v + ' = ' + fracS(x0);
        sheet(lines, finalBox(ansS, x0 !== Math.round(x0) ? '<p>As a decimal: <b dir="ltr">' + fS(x0) + '</b></p>' : ''), lk, true); return ansS;
      }
      lk = 'sq';
      lines.push('Move everything to one side and arrange: ' + L(polyS(a, b, c, v) + ' = 0'));
      var D = clean(b * b - 4 * a * c), fp = factorPoly(a, b, c, v);
      if (D < 0) {
        lines.push('The discriminant: ' + L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(D)) + '. It is negative, so there is no solution.');
        ansS = 'No solution'; sheet(lines, finalBox(ansS, '<p class="note">The parabola does not cross the axis ' + v + '.</p>'), lk, true); return ansS;
      }
      var r1 = clean((-b + Math.sqrt(D)) / (2 * a)), r2 = clean((-b - Math.sqrt(D)) / (2 * a)), lo = Math.min(r1, r2), hi = Math.max(r1, r2);
      if (fp) {
        lines.push('Factorize. ' + fp.how + ':');
        lines.push(L(fp.s + ' = 0'));
        lines.push('A product equals 0 when one of the factors equals 0, so:');
      } else {
        lines.push('There is no simple factorization, so we use the quadratic formula. ' + L('a = ' + fmtN(a) + ', b = ' + fmtN(b) + ', c = ' + fmtN(c)));
        lines.push(L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(D)));
        lines.push(L(v + '₁,₂ = (−b ± √Δ) ÷ 2a = (' + fmtN(-b) + ' ± √' + fmtN(D) + ') ÷ ' + fmtN(2 * a)));
      }
      var irr = !fp && !(ratRoot(lo) && ratRoot(hi)), r3 = function (q) { return irr ? fmtN(+q.toFixed(3)) : fracS(q); }, eqs = irr ? ' ≈ ' : ' = ';
      ansS = D === 0 ? v + eqs + r3(r1) : v + '₁' + eqs + r3(lo) + ',  ' + v + '₂' + eqs + r3(hi);
      lines.push(L('<b>' + ansS + '</b>'));
      var km = sqrtSimp(Math.round(D)), sq = D === Math.round(D) ? (km[0] === 1 ? '' : km[0]) + '√' + km[1] : '√' + fmtN(D);
      var more = irr ? '<p>Exact form: <b dir="ltr">' + v + ' = (' + fmtN(-b) + ' ± ' + sq + ') ÷ ' + fmtN(2 * a) + '</b></p><p class="note">Rounded to 3 digits. In the Bagrut round as the question asks, and only at the end.</p>' : '';
      sheet(lines, finalBox(ansS, more), lk, true); return ansS;
    }
    // יש x במכנה: מכפילים במכנים (תחום הגדרה: מכנה ≠ 0)
    var dens = [], seen = {};
    [Ls2.tree, Rs2.tree].forEach(function walk(n) {
      if (!n || typeof n !== 'object') return;
      if (n.t === 'op' && n.op === '/' && JSON.stringify(n.b).indexOf('"t":"var"') >= 0) { var k = show(n.b, st.ang); if (!seen[k]) { seen[k] = 1; dens.push(n.b); } }
      ['a', 'b'].forEach(function (q) { walk(n[q]); }); (n.args || []).forEach(walk);
    });
    if (dens.length) {
      var dv = function (t) { return dens.reduce(function (m, d) { try { return m * ev(d, { ang: st.ang, ans: ans, x: v === 'y' ? 0 : t, y: v === 'y' ? t : 0 }); } catch (e) { return NaN; } }, 1); };
      var hc = poly2(function (t) { return g(t) * dv(t); });
      if (hc && (hc[0] || hc[1])) {
        // מקדמים שלמים, כמו בבגרות: כופלים גם במכנה המספרי, ומקדם מוביל חיובי
        var lc = hc.reduce(function (m, q) { var f = toFrac(q); return f ? m / gcdI(m, f[1]) * f[1] : m; }, 1);
        hc = hc.map(function (q) { return clean(q * lc); });
        if (hc[0] < 0 || (!hc[0] && hc[1] < 0)) hc = hc.map(function (q) { return -q || 0; });
        var gg = hc.reduce(function (m, q) { return q === Math.round(q) ? gcdI(m, q) : 1; }, 0);
        if (gg > 1) hc = hc.map(function (q) { return q / gg; });
        lines.push('There is ' + v + ' in the denominator. Domain: ' + dens.map(function (d) { return L(esc(show(d, st.ang)) + ' ≠ 0'); }).join(', ') + '.');
        lines.push('Multiply both sides by' + (dens.length > 1 ? 'the common denominator ' : 'the denominator ') + L(dens.map(function (d) { var q = show(d, st.ang); return /^\(.*\)$/.test(q) ? esc(q) : '(' + esc(q) + ')'; }).join('')) + ' and arrange: ' + L(polyS(hc[0], hc[1], hc[2], v) + ' = 0'));
        var A2 = hc[0], B2 = hc[1], C2 = hc[2], cand = [];
        if (!A2) cand = [clean(-C2 / B2)];
        else { var DD = clean(B2 * B2 - 4 * A2 * C2); if (DD >= 0) { cand = [clean((-B2 - Math.sqrt(DD)) / (2 * A2)), clean((-B2 + Math.sqrt(DD)) / (2 * A2))].sort(function (p, q) { return p - q; }); if (DD === 0) cand = [cand[0]]; } lines.push(L('Δ = ' + fmtN(DD)) + (DD < 0 ? ', negative: no solution.' : ', so ' + L(cand.map(function (c) { return v + ' = ' + fracS(c); }).join(', ')))); }
        var good = cand.filter(function (c) { return Math.abs(dv(c)) > 1e-9; }), bad = cand.filter(function (c) { return Math.abs(dv(c)) <= 1e-9; });
        if (bad.length) lines.push('we reject ' + L(bad.map(function (c) { return v + ' = ' + fracS(c); }).join(', ')) + ', because it makes a denominator zero (outside the domain).');
        ansS = good.length ? good.map(function (c, i) { return v + (good.length > 1 ? '₁₂'[i] : '') + ' = ' + fracS(c); }).join(',  ') : 'No solution';
        lines.push(L('<b>' + ansS + '</b>'));
        sheet(lines, finalBox(ansS, '<p class="note">💡 Always check that the solution does not make a denominator zero.</p>'), 'eq', true); return ansS;
      }
    }
    // לא קווית ולא ריבועית: פתרון מספרי
    var trig = /sin|cos|tan/.test(Ls + Rs), from = trig && st.ang === 'deg' ? 0 : -100, to = trig && st.ang === 'deg' ? 360 : 100;
    var rs = roots(g, from, to).slice(0, 8);
    lines.push('This is not a linear or quadratic equation. The calculator looks for numerical solutions between ' + fmtN(from) + ' and' + fmtN(to) + (trig ? ' (in degrees, over one turn)' : '') + '.');
    if (/\^/.test(Ls + Rs) && !trig) lines.push('<small>In an exponential equation like ' + L('aˣ = b') + ', in the Bagrut you write ' + L('x = log(b) ÷ log(a)') + '.</small>');
    if (trig) lines.push('<small>In the Bagrut you write the general solution, for example ' + L('x = α + 360°k') + ' or ' + L('x = 180° − α + 360°k') + '.</small>');
    ansS = rs.length ? rs.map(function (r, i) { var rr = ratRoot(clean(+r.toPrecision(9))), ex = rr && Math.abs(g(rr[0] / rr[1])) < 1e-9; return v + (rs.length > 1 ? '₁₂₃₄₅₆₇₈'[i] : '') + (ex ? ' = ' + fracS(rr[0] / rr[1]) : ' ≈ ' + fmtN(+r.toFixed(4))); }).join(',  ') : 'No solution found in the range';
    sheet(lines, finalBox(ansS), 'eq', true); return ansS;
  }
  function linCoef(eq) {
    var pr = eq.split('='), A = side(pr[0]), B = side(pr[1]), g = function (x, y) { return A.f(x, y) - B.f(x, y); };
    var c0 = g(0, 0), a = clean(g(1, 0) - c0), b = clean(g(0, 1) - c0);
    var ok = isFinite(c0) && [[2, 3], [-1.5, 0.5], [4, -2]].every(function (p) { var v = g(p[0], p[1]); return isFinite(v) && near(v, a * p[0] + b * p[1] + c0); });
    return { ok: ok && (a || b), a: a, b: b, c: clean(-c0), g: g, txt: show(A.tree, st.ang) + ' = ' + show(B.tree, st.ang) };
  }
  function linS(m, k, v) { // m·v + k עם שברים
    var s = m ? (m === 1 ? '' : m === -1 ? '−' : fracS(m)) + v : '';
    if (k) s += s ? (k < 0 ? ' − ' + fracS(-k) : ' + ' + fracS(k)) : fracS(k);
    return s || '0';
  }
  function solveSubst(L1, Q, iL) {
    var lines = ['The equations: (1) ' + L(esc(iL === 0 ? L1.txt : Q.txt)) + ' &nbsp; (2) ' + L(esc(iL === 0 ? Q.txt : L1.txt))];
    var byY = L1.b !== 0, m, k, other, h;
    if (byY) { m = clean(-L1.a / L1.b); k = clean(L1.c / L1.b); lines.push('Equation (' + (iL + 1) + ') is linear. Isolate y from it: ' + L('y = ' + linS(m, k, 'x'))); h = function (t) { return Q.g(t, m * t + k); }; }
    else { k = clean(L1.c / L1.a); lines.push('From equation (' + (iL + 1) + '): ' + L('x = ' + fracS(k))); h = function (t) { return Q.g(k, t); }; }
    var u = byY ? 'x' : 'y', pc = poly2(h);
    if (!pc) throw new Err('After substituting, the equation has a degree higher than 2. Here we solve systems where substitution gives a linear or quadratic equation');
    lines.push('Substitute into equation (' + (2 - iL) + ') and arrange. This gives an equation with one unknown: ' + L(polyS(pc[0], pc[1], pc[2], u) + ' = 0'));
    var sols = [], A = pc[0], B = pc[1], C = pc[2];
    if (!A) { if (!B) throw new Err(C ? 'The system has no solution' : 'There are infinitely many solutions'); sols = [clean(-C / B)]; lines.push(L(u + ' = ' + fracS(sols[0]))); }
    else {
      var D = clean(B * B - 4 * A * C), fp = factorPoly(A, B, C, u);
      if (D < 0) { lines.push(L('Δ = ' + fmtN(D)) + ', negative: the system has <b>no solution</b> (the line does not cross the curve).'); sheet(lines, finalBox('No solution'), 'sys', true); return 'No solution'; }
      sols = D === 0 ? [clean(-B / (2 * A))] : [clean((-B - Math.sqrt(D)) / (2 * A)), clean((-B + Math.sqrt(D)) / (2 * A))].sort(function (p, q) { return p - q; });
      lines.push(fp ? 'Factorize: ' + L(fp.s + ' = 0') : 'With the quadratic formula: ' + L('Δ = ' + fmtN(D)));
      lines.push(L(sols.map(function (x, i) { return u + (sols.length > 1 ? '₁₂'[i] : '') + ' = ' + fracS(x); }).join(',  ')));
    }
    var pts = sols.map(function (t) { return byY ? [t, clean(m * t + k)] : [k, t]; });
    lines.push('Substitute each ' + u + ' into the linear equation to find ' + (byY ? 'y' : 'x') + ': ' + pts.map(function (p) { return L(byY ? 'x = ' + fracS(p[0]) + ' ⇐ y = ' + fracS(p[1]) : 'y = ' + fracS(p[1]) + ' ⇐ x = ' + fracS(p[0])); }).join(' ; '));
    var bad = pts.filter(function (p) { return Math.abs(Q.g(p[0], p[1])) > 1e-6; });
    lines.push('Check in both equations' + (bad.length ? ': one point does not fit, so it is rejected.' : ' ✓'));
    pts = pts.filter(function (p) { return Math.abs(Q.g(p[0], p[1])) <= 1e-6; });
    var ansS = pts.length ? pts.map(function (p) { return '(' + fracS(p[0]) + ', ' + fracS(p[1]) + ')'; }).join('  ') : 'No solution';
    sheet(lines, finalBox(ansS, '<p class="note">' + (pts.length > 1 ? 'The two intersection points' : 'The intersection point') + ' of the line and the curve, as (x, y).</p>'), 'sys', true);
    return ansS;
  }
  function solveSys(e1, e2) {
    var c1 = linCoef(e1), c2 = linCoef(e2);
    if (!c1.ok && !c2.ok) throw new Err('Neither equation is linear. Here we solve systems where at least one equation is linear (as in most Bagrut exams)');
    if (!c1.ok || !c2.ok) return c1.ok ? solveSubst(c1, c2, 0) : solveSubst(c2, c1, 1);
    function lin(eq, i) {
      var pr = eq.split('=');
      var A = side(pr[0]), B = side(pr[1]), g = function (x, y) { return A.f(x, y) - B.f(x, y); };
      var c0 = g(0, 0), a = clean(g(1, 0) - c0), b = clean(g(0, 1) - c0);
      var ok = [[2, 3], [-1.5, 0.5], [4, -2]].every(function (p) { var v = g(p[0], p[1]); return isFinite(v) && near(v, a * p[0] + b * p[1] + c0); });
      if (!ok) throw new Err('Equation ' + (i + 1) + ' is not linear. Here we solve systems of two linear equations');
      return { a: a, b: b, c: clean(-c0), txt: show(A.tree, st.ang) + ' = ' + show(B.tree, st.ang) };
    }
    var q1 = lin(e1, 0), q2 = lin(e2, 1), lines = [];
    function eqS(q) { return L((q.a ? coef(q.a, 'x', true) : '') + (q.b ? coef(q.b, 'y', !q.a) : '') + ' = ' + fmtN(q.c)); }
    lines.push('The equations: (1) ' + L(esc(q1.txt)) + ' &nbsp; (2) ' + L(esc(q2.txt)));
    lines.push('Arrange each equation: (1) ' + eqS(q1) + ' &nbsp; (2) ' + eqS(q2));
    var D = clean(q1.a * q2.b - q2.a * q1.b), ansS;
    if (D === 0) {
      var same = clean(q1.a * q2.c - q2.a * q1.c) === 0 && clean(q1.b * q2.c - q2.b * q1.c) === 0;
      ansS = same ? 'Infinitely many solutions' : 'No solution';
      lines.push(same ? 'The two equations are the same line.' : 'The lines are parallel and never meet.');
      sheet(lines, finalBox(ansS), 'sys', true); return ansS;
    }
    var x, y;
    if (q1.a && q2.a) {
      lines.push('Eliminate x: multiply (1) by' + fmtN(q2.a) + ' and (2) by' + fmtN(q1.a) + ', and subtract.');
      var ky = clean(q1.b * q2.a - q2.b * q1.a), kc = clean(q1.c * q2.a - q2.c * q1.a);
      y = clean(kc / ky);
      lines.push('We are left with: ' + L(coef(ky, 'y', true) + ' = ' + fmtN(kc)) + ', so ' + L('y = <b>' + fracS(y) + '</b>'));
      x = clean((q1.c - q1.b * y) / q1.a);
      lines.push('Substitute y into equation (1): ' + L(coef(q1.a, 'x', true) + ' = ' + fmtN(q1.c) + ' − ' + P(q1.b) + '·' + P(y)) + ', so ' + L('x = <b>' + fracS(x) + '</b>'));
    } else {
      var qa = q1.a ? q2 : q1, qb = q1.a ? q1 : q2; // qa בלי x
      y = clean(qa.c / qa.b);
      lines.push('One of the equations has no x, so we get y from it: ' + L('y = ' + fmtN(qa.c) + ' ÷ ' + P(qa.b) + ' = <b>' + fracS(y) + '</b>'));
      x = clean((qb.c - qb.b * y) / qb.a);
      lines.push('Substitute into the second: ' + L('x = (' + fmtN(qb.c) + ' − ' + P(qb.b) + '·' + P(y) + ') ÷ ' + P(qb.a) + ' = <b>' + fracS(x) + '</b>'));
    }
    lines.push('Check in equation (2): ' + L(fS(q2.a * x + q2.b * y) + ' = ' + fmtN(q2.c)) + ' ✓');
    ansS = 'x = ' + fracS(x) + ',  y = ' + fracS(y);
    sheet(lines, finalBox(ansS, '<p class="note">Intersection point of the two lines: <b dir="ltr">(' + fracS(x) + ', ' + fracS(y) + ')</b></p>'), 'sys', true);
    return ansS;
  }
  function factorExpr(e, v) {
    var S = side(e), g = function (t) { return v === 'y' ? S.f(0, t) : S.f(t); }, pc = poly2(g);
    var lines = ['The expression: ' + L(esc(show(S.tree, st.ang)))];
    if (!pc || (!pc[0] && !pc[1])) throw new Err('You can factorize a linear or quadratic expression in' + v + '. To solve, write an equation with =');
    var a = pc[0], b = pc[1], c = pc[2];
    lines.push('Arrange: ' + L(polyS(a, b, c, v)));
    var fp = factorPoly(a, b, c, v), ansS;
    if (fp) { lines.push(fp.how + '.'); ansS = fp.s; lines.push('Check: expand the brackets and get back to' + L(polyS(a, b, c, v)) + ' ✓'); }
    else {
      var D = clean(b * b - 4 * a * c);
      lines.push(a ? 'The discriminant ' + L('Δ = ' + fmtN(D)) + (D < 0 ? ' is negative, so it cannot be factorized.' : ' is not the square of a rational number, so there is no simple factorization.') : 'There is no common factor.');
      ansS = 'Cannot be factorized';
    }
    sheet(lines, finalBox(ansS), 'sq', true);
    return ansS;
  }
  // נקרא מ-commit: אם יש x / y / = מטפלים כאן ומחזירים true
  function trySolve(src, byVoice) {
    var said = hasHe(src) ? src : null, e = said ? heToExpr(src) : src;
    e = e.replace(/=\s*$/, '').trim();
    var vs = varsIn(e), hasEq = e.indexOf('=') >= 0;
    if (!vs.x && !vs.y && !hasEq) return false;
    var parts = e.split(/\s*[,;]\s*(?![^()]*\))/).filter(Boolean), ansS, shownE;
    if (!vs.x && !vs.y) {
      if (parts.length > 1 || e.split('=').length !== 2) throw new Err('I did not understand the expression');
      var pr0 = e.split('='), A0 = side(pr0[0]), B0 = side(pr0[1]), va = A0.f(0), vb = B0.f(0);
      var okEq = near(va, vb);
      sheet([L(esc(show(A0.tree, st.ang)) + ' = ' + fS(va)), L(esc(show(B0.tree, st.ang)) + ' = ' + fS(vb))], finalBox(okEq ? '✓ Correct' : '✗ Not equal'), null, false);
      ansS = okEq ? '✓ Correct, both sides are equal' : '✗ Not equal: ' + fS(va) + ' ≠ ' + fS(vb);
      shownE = show(A0.tree, st.ang) + ' = ' + show(B0.tree, st.ang);
    } else if (vs.x && vs.y) {
      if (parts.length !== 2 || parts.some(function (p) { return p.split('=').length !== 2; })) throw new Err('With x and y you need two equations, with a comma between them. For example: 2x + 3y = 12, x − y = 1');
      ansS = solveSys(parts[0], parts[1]);
      shownE = parts.map(function (p) { var q = p.split('='); return show(side(q[0]).tree, st.ang) + ' = ' + show(side(q[1]).tree, st.ang); }).join(',  ');
      used('solve_sys_inline');
    } else {
      var v = vs.x ? 'x' : 'y';
      if (parts.length !== 1) throw new Err('With one unknown, write one equation');
      if (hasEq) {
        var pr = e.split('=');
        if (pr.length !== 2) throw new Err('Exactly one = sign is needed');
        ansS = solveOne(pr[0], pr[1], v);
        shownE = show(side(pr[0]).tree, st.ang) + ' = ' + show(side(pr[1]).tree, st.ang);
        used('solve_inline');
      } else {
        ansS = factorExpr(e, v);
        shownE = show(side(e).tree, st.ang);
        used('factor_inline');
      }
    }
    inp.value = shownE;
    res.classList.remove('err', 'soft');
    res.textContent = ansS;
    extra.innerHTML = said ? '<span>' + (byVoice ? '🎤 I heard' : '✍️ I understood') + ': "' + esc(said) + '"</span>' : '';
    if (byVoice) { extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Heard wrong? Fix it and remember</button></span>'); speak(sayExpr(ansS.replace(/[₁₂]/g, ''))); }
    else if (st.big) speak(sayExpr(ansS.replace(/[₁₂]/g, '')));
    lastVal = null; lastTree = null; justEval = true;
    st.hist.unshift({ e: shownE, r: ansS, a: st.ang }); st.hist = st.hist.slice(0, 30); save(); hist();
    return true;
  }

  // ---------- התחלה ----------
  setAng(st.ang); hist(); guide(); memShow(); bigSet(!!st.big); lvSet(st.lv || 0);
  var h = location.hash.slice(1);
  tab(TABS.indexOf(h) >= 0 && !MINI ? h : 'calc');
  var q = location.search.match(/[?&]e=([^&]+)/);
  var qa = location.search.match(/[?&]a=(deg|rad)/); if (qa) setAng(qa[1]);
  if (q) { try { inp.value = decodeURIComponent(q[1].replace(/\+/g, ' ')); commit(); used('shared_open'); } catch (e) {} }
  if (/[?&]exam=1/.test(location.search)) examSet(true);
})();
