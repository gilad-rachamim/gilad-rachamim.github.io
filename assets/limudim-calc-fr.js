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
        if (!hit) throw new Err('Je ne reconnais pas "' + s.slice(i).match(/^[a-z]+/)[0] + '"');
        i += hit.length;
        t.push({ k: 'id', v: { arcsin: 'asin', arccos: 'acos', arctan: 'atan', c: 'ncr' }[hit] || hit });
        continue;
      }
      if ('+-*/^!(),'.indexOf(ch) >= 0) { t.push({ k: ch }); i++; continue; }
      throw new Err('Le caractère "' + ch + '" n’est pas reconnu par la calculatrice');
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
      if (eat('^')) { if (peek().k === 'end') throw new Err('Il manque un nombre après la puissance'); return { t: 'op', op: '^', a: a, b: unary() }; }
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
      throw new Err('Il manque une parenthèse ")"');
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
          if (peek().k === 'end') throw new Err('Il manque un nombre après ' + shown(tk.v));
          args.push(power());
        }
        if (args.length !== n) throw new Err(n === 2 ? shown(tk.v) + ' demande deux nombres séparés par une virgule, par exemple ' + ({ logb: 'logb(2, 8)', root: 'root(3, 8)', ncr: 'C(5, 2)' })[tk.v] : 'Il manque un nombre dans ' + shown(tk.v) + '( )');
        return { t: 'fn', f: tk.v, args: args };
      }
      if (tk.k === 'end') throw new Err('L’exercice n’est pas terminé');
      if (tk.k === ')') throw new Err('Il y a une parenthèse ")" sans parenthèse ouvrante');
      throw new Err('Il manque un nombre avant "' + ({ '*': '×', '/': '÷' }[tk.k] || tk.k) + '"');
    }
    var tree = expr();
    if (p < t.length) throw new Err(t[p].k === ')' ? 'Il y a une parenthèse ")" sans parenthèse ouvrante' : 'Quelque chose n’est pas à sa place dans l’exercice');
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
      case 'mem': if (!st.mem || st.mem[n.n] == null) throw new Err('Vous n’avez encore rien enregistré dans' + n.n.toUpperCase() + '. Faites un calcul, puis appuyez sur →' + n.n.toUpperCase()); return st.mem[n.n];
      case 'var': if (env.x == null) throw new Err('Il y a ici ' + (n.n || 'x') + '. Pour résoudre, écrivez une équation avec =, par exemple 2x + 3 = 7'); return n.n === 'y' ? (env.y || 0) : env.x;
      case 'par': return ev(n.a, env);
      case 'neg': return -ev(n.a, env);
      case 'fact':
        a = ev(n.a, env);
        if (a < 0 || a !== Math.round(a)) throw new Err('La factorielle (!) n’existe que pour un entier positif ou nul');
        if (a > 170) throw new Err('Le nombre est trop grand pour une factorielle');
        v = fact(a); rec(env, n, v, a); return v;
      case 'op':
        a = ev(n.a, env); b = ev(n.b, env);
        if (n.op === '/' && b === 0) throw new Err('Impossible de diviser par 0');
        if (n.op !== '^') { v = clean(n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : a / b); rec(env, n, v, a, b); return v; }
        if (n.op === '^') {
          if (a < 0 && b !== Math.round(b)) {
            var q = 1 / b, qi = Math.round(q);
            if (Math.abs(q - qi) < 1e-9 && qi % 2) v = -Math.pow(-a, b);
            else throw new Err('Cette puissance n’existe pas pour un nombre négatif (dans les réels)');
          } else v = Math.pow(a, b);
          if (a === 0 && b < 0) throw new Err('Impossible de diviser par 0 (0 à une puissance négative)');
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
          if (deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-9) throw new Err('La tangente de ' + fmtN(x) + '° n’est pas définie (le cosinus y vaut 0)');
          v = Math.tan(x * toR); if (Math.abs(v) > 1e13) throw new Err('tan n’est pas définie ici (cos vaut 0)');
        }
        else if (f === 'asin' || f === 'acos') {
          if (x < -1 - 1e-12 || x > 1 + 1e-12) throw new Err(shown(f) + ' n’accepte qu’un nombre entre -1 et 1. Reçu : ' + fmtN(x));
          x = Math.max(-1, Math.min(1, x)); v = (f === 'asin' ? Math.asin(x) : Math.acos(x)) / toR;
        }
        else if (f === 'atan') v = Math.atan(x) / toR;
        else if (f === 'ln' || f === 'log') {
          if (x <= 0) throw new Err(f + ' n’existe que pour un nombre positif. ' + f + '(' + fmtN(x) + ') n’existe pas');
          v = f === 'ln' ? Math.log(x) : Math.log10(x);
        }
        else if (f === 'logb') {
          if (x <= 0 || x === 1) throw new Err('La base du logarithme doit être positive et différente de 1');
          if (y <= 0) throw new Err('log n’existe que pour un nombre positif');
          v = Math.log(y) / Math.log(x);
        }
        else if (f === 'sqrt') { if (x < 0) throw new Err('La racine carrée d’un nombre négatif n’existe pas (dans les réels)'); v = Math.sqrt(x); }
        else if (f === 'cbrt') v = Math.cbrt(x);
        else if (f === 'root') {
          if (x === 0) throw new Err('La racine d’ordre 0 n’existe pas');
          if (y < 0) { if (x === Math.round(x) && Math.abs(x) % 2 === 1) v = -Math.pow(-y, 1 / x); else throw new Err('La racine paire d’un nombre négatif n’existe pas'); }
          else v = Math.pow(y, 1 / x);
        }
        else if (f === 'abs') v = Math.abs(x);
        else if (f === 'exp') v = Math.exp(x);
        else if (f === 'ncr') {
          if (x !== Math.round(x) || y !== Math.round(y) || x < 0 || y < 0) throw new Err('nCr ne fonctionne qu’avec des entiers positifs');
          if (y > x) throw new Err('Dans C(n, k), k doit être inférieur ou égal à n');
          v = 1; for (var i = 1; i <= y; i++) v = v * (x - y + i) / i; v = Math.round(v);
        }
        v = clean(v);
        if (!isFinite(v)) throw new Err('Le résultat est trop grand');
        rec(env, n, v, x, y);
        return v;
    }
    throw new Err('Quelque chose n’est pas à sa place dans l’exercice');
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
    return { sin: 'sinus', cos: 'cosinus', tan: 'tangente', asin: 'l’angle dont le sinus est', acos: 'l’angle dont le cosinus est', atan: 'l’angle dont la tangente est', ln: 'logarithme népérien', log: 'logarithme de base 10', logb: 'logarithme', sqrt: 'racine', cbrt: 'racine cubique', root: 'racine', abs: 'valeur absolue', exp: 'e puissance', ncr: 'combinaisons', '!': 'factorielle', '^': 'puissance' }[f] || '';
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
    'sin(': ['sin – sinus', 'Dans un triangle rectangle : le côté opposé à l’angle divisé par l’hypoténuse. On donne un angle et on obtient un nombre entre -1 et 1. sin(30°) = 0.5.', 'sin', 'sin', 'SIN'],
    'cos(': ['cos – cosinus', 'Le côté adjacent à l’angle divisé par l’hypoténuse. cos(60°) = 0.5.', 'cos', 'cos', 'COS'],
    'tan(': ['tan – tangente', 'Le côté opposé divisé par le côté adjacent. tan(45°) = 1. À 90°, elle n’est pas définie.', 'tan', 'tan', 'TAN'],
    'sin⁻¹(': ['sin⁻¹ – l’angle dont le sinus est le nombre', 'L’inverse de sin : on donne un nombre entre -1 et 1 et on obtient un angle. sin⁻¹(0.5) = 30°. Ce n’est pas « 1 divisé par sin ».', 'SHIFT puis sin', 'SHIFT puis sin', '2nd puis SIN'],
    'cos⁻¹(': ['cos⁻¹ – l’angle dont le cosinus est le nombre', 'L’inverse de cos. cos⁻¹(0.5) = 60°. C’est ainsi qu’on trouve un angle avec la loi des cosinus.', 'SHIFT puis cos', 'SHIFT puis cos', '2nd puis COS'],
    'tan⁻¹(': ['tan⁻¹ – l’angle dont la tangente est le nombre', 'L’inverse de tan. Accepte tout nombre. tan⁻¹(1) = 45°. C’est ainsi qu’on trouve un angle à partir de la pente d’une droite.', 'SHIFT puis tan', 'SHIFT puis tan', '2nd puis TAN'],
    'ln(': ['ln – logarithme népérien', 'À quelle puissance faut-il élever e (environ 2.718) pour obtenir le nombre ? ln(e) = 1 et ln(1) = 0. Uniquement pour un nombre positif.', 'ln', 'ln', 'LN'],
    'log(': ['log – logarithme de base 10', 'À quelle puissance faut-il élever 10 pour obtenir le nombre ? log(1000) = 3.', 'log', 'log', 'LOG'],
    'logb(': ['Logarithme de base quelconque', 'Écrivez d’abord la base, une virgule, puis le nombre : logb(2, 8) = 3, car 2³ = 8. Sans cette touche : log(8) ÷ log(2).', 'Touche log■□ (sur fx-82MS : log(8) ÷ log(2))', 'Touche log■□', 'LOG(8) ÷ LOG(2)'],
    'e^(': ['eˣ – e puissance', 'L’inverse de ln. e^(1) = 2.718..., et e^(ln 5) = 5. Sert pour la croissance et la décroissance.', 'SHIFT puis ln', 'SHIFT puis ln', '2nd puis LN'],
    '√(': ['√ – racine carrée', 'Le nombre qui, mis au carré, donne ce qui est sous la racine. √(16) = 4. S’il y a un calcul sous la racine, tout est entre les parenthèses.', '√■', '√■', '2nd puis x²'],
    '²': ['x² – au carré', 'Multiplie le nombre par lui-même. Attention : ‎−3² = ‎−9, mais (‎−3)² = 9.', 'x²', 'x²', 'x²'],
    '^': ['xʸ – puissance', 'Toute puissance : 2^5 = 32. Une puissance négative revient à « un sur » : 2^(−1) = 0.5. La puissance un demi est la racine.', 'x■ (sur fx-82MS : ^)', 'x■', '^'],
    'root(': ['ⁿ√ – racine n-ième', 'Écrivez l’ordre de la racine, une virgule, puis le nombre : root(3, 8) = 2, car 2³ = 8.', 'SHIFT puis x■ (donne ■√□)', 'SHIFT puis x■', '2nd puis ^ (ˣ√)'],
    '⁻¹': ['x⁻¹ – un sur', '5⁻¹ = 1 ÷ 5 = 0.2. Pratique pour inverser une fraction.', 'x⁻¹', 'x⁻¹', 'x⁻¹'],
    '(': ['Parenthèses', 'Ce qui est entre parenthèses se calcule en premier. Toute parenthèse ouverte doit être fermée.', '( )', '( )', '( )'],
    ')': ['Parenthèse fermante', 'Ferme ce qui a été ouvert. Si on l’oublie à la fin, la calculatrice la ferme seule. Au milieu de l’exercice, cela change la réponse.', ')', ')', ')'],
    'π': ['π – pi', 'Le rapport entre le périmètre d’un cercle et son diamètre, environ 3.14159. Aire d’un disque : πr². Préférez la touche à 3.14 pour ne pas perdre en précision.', 'SHIFT puis ×10ˣ', 'SHIFT puis ×10ˣ', 'π'],
    'e': ['e – nombre d’Euler', 'Environ 2.71828. La base de ln et de eˣ.', 'SHIFT ln puis 1 (soit e¹)', 'SHIFT ln puis 1, ou ALPHA ×10ˣ', '2nd LN puis 1'],
    'C(': ['nCr – nombre de combinaisons', 'De combien de façons peut-on choisir k parmi n quand l’ordre ne compte pas ? Écrivez C(n, k) : C(5, 2) = 10. Sert pour la loi binomiale.', 'n, puis SHIFT ÷ (nCr), puis k', 'n, puis SHIFT ÷ (nCr), puis k', 'n, puis PRB ← nCr, puis k'],
    '!': ['x! – factorielle', '4! = 4·3·2·1 = 24. Le nombre de façons de ranger 4 objets en ligne.', 'SHIFT puis x⁻¹ (x!)', 'SHIFT puis x⁻¹ (x!)', 'PRB ← !'],
    'Ans': ['Ans – résultat précédent', 'On continue avec le résultat complet, sans le recopier ni l’arrondir en cours de route. On ne perd ainsi aucune précision.', 'Ans', 'Ans', '2nd puis (−) (ANS)'],
    '×': ['× – multiplier', 'Multiplication. On peut aussi écrire 2π ou 3sin(30) sans le signe.', '×', '×', '×'],
    '÷': ['÷ – diviser', 'Division. Si le dénominateur est un calcul, mettez-le entre parenthèses : 1 ÷ (2 × 4).', '÷ (ou la touche fraction ■/□)', '÷ (ou la touche fraction)', '÷ (ou n/d)'],
    '−': ['− – moins', 'Soustraction. Pour un nombre négatif (comme ‎−3), une calculatrice ordinaire a une touche à part : (−).', '− pour soustraire, (−) pour un nombre négatif', '− pour soustraire, (−) pour un nombre négatif', '− pour soustraire, (−) pour un nombre négatif'],
    '+': ['+ – plus', 'Addition.', '+', '+', '+'],
    '=': ['= – calculer', 'Calcule l’exercice et garde le résultat dans Ans et dans l’historique.', '=', 'EXE', 'enter'],
    'del': ['⌫ – effacer', 'Efface le caractère ou l’opération avant le curseur.', 'DEL', 'DEL', 'delete'],
    'ac': ['AC – tout effacer', 'Efface l’exercice. Ans et l’historique sont conservés.', 'AC', 'AC', 'clear']
  };
  var MODELS = { es: 2, ex: 3, ti: 4 }, whyKey = null;
  var MODEL_NAME = { es: 'Sur Casio (fx-82ES / fx-991ES)', ex: 'Sur Casio ClassWiz', ti: 'Sur Texas TI-30' };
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
      if (fx && (MINI || EXAM)) ex.push('<span>Arrondi à' + (st.fix === 1 ? '1 chiffre' : st.fix + ' chiffres') + ': <b dir="ltr">' + fx + deg + '</b></span>'); void fr;
      trigHints(r.tree).forEach(function (h) {
        ex.push(h === 'rad'
          ? '<span class="cx-alert">⚠️ La calculatrice est en mode <b>radians</b>. Si vous vouliez des degrés (comme dans la plupart des bagrouts), la réponse est différente. <button type="button" class="linkish" data-setang="deg">Passer en degrés</button></span>'
          : '<span class="cx-alert">⚠️ Il y a π dans un angle, ce qui indique en général des radians. La calculatrice est en mode <b>degrés</b>. <button type="button" class="linkish" data-setang="rad">Passer en radians</button></span>');
      });
      if (said) ex.unshift('<span>' + (byVoice ? '🎤 J’ai entendu' : '✍️ J’ai compris') + ': "' + esc(said) + '"</span>');
      extra.innerHTML = ex.join('');
      if (byVoice) speak(sayExpr(src) + ' égale ' + sayNum(r.v) + (deg ? ' degrés' : ''));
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
    b.setAttribute('aria-label', 'Mode d’angle : ' + (a === 'deg' ? 'degrés' : 'radians') + '. Appuyez pour changer');
    $('cx-ang-d').textContent = a === 'deg' ? 'Au bagrout, presque toujours en degrés' : 'Radians : pour des fonctions comme sin(x) en étude de fonctions';
    preview();
  }
  $('cx-ang').addEventListener('click', function () {
    setAng(st.ang === 'deg' ? 'rad' : 'deg');
    why.innerHTML = '<b>Degrés ou radians.</b> C’est l’erreur la plus fréquente au bagrout : sin(30) vaut 0.5 en degrés et ‎−0.988 en radians. Pour les triangles, toujours en degrés.<span class="cx-mk">' + MODEL_NAME[st.model] + ': <kbd>' + esc(GUIDE[0][2 + MODELS[st.model] - 2]) + '</kbd></span>';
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
  function pickVoice() { try { var v = speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); }); voice = v[0] || null; } catch (e) {} }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } else $('cx-say').hidden = true;
  function sayNum(v) { return fmtN(v).replace('−', 'moins ').replace('.', ' virgule '); }
  function sayExpr(s) {
    return ' ' + s.replace(/sin⁻¹/g, ' l’angle dont le sinus est ').replace(/cos⁻¹/g, ' l’angle dont le cosinus est ').replace(/tan⁻¹/g, ' l’angle dont la tangente est ')
      .replace(/sin(?!us)/g, ' sinus ').replace(/cos(?!inus)/g, ' cosinus ').replace(/tan(?!g)/g, ' tangente ').replace(/ln/g, ' logarithme népérien de ').replace(/log(?!a)/g, ' logarithme ')
      .replace(/√/g, ' racine ').replace(/²/g, ' au carré ').replace(/⁻¹/g, ' puissance moins un ').replace(/\^/g, ' puissance ').replace(/×|\*/g, ' fois ')
      .replace(/÷|\//g, ' divisé par ').replace(/[−-]/g, ' moins ').replace(/\+/g, ' plus ').replace(/π/g, ' pi ').replace(/Ans/g, ' résultat précédent ')
      .replace(/\(/g, ' ').replace(/\)/g, ' ').replace(/\./g, ' virgule ').replace(/!/g, ' factorielle ').replace(/C/g, ' combinaisons ');
  }
  $('cx-say').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) return;
    var t = inp.value.trim() ? sayExpr(inp.value) : '';
    if (lastVal != null && justEval) t += ' égale ' + sayNum(lastVal) + (isAngleOut(lastTree) ? ' degrés' : '');
    else if (!t) t = why.textContent;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t.replace(/\s+/g, ' ')); u.lang = 'fr-FR'; if (voice) u.voice = voice; u.rate = 0.95;
    speechSynthesis.speak(u);
    used('say');
  });


  // ---------- להגיד תרגיל בקול (זיהוי דיבור של הדפדפן, עברית) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, recog = null, listening = false, mic = $('cx-mic');
  function speak(t) {
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t.replace(/\s+/g, ' ')); u.lang = 'fr-FR'; if (voice) u.voice = voice; u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function micUi(on) {
    listening = on; mic.classList.toggle('on', on); mic.setAttribute('aria-pressed', on ? 'true' : 'false');
    mic.textContent = on ? '⏹ J’écoute… Arrêter' : '🎤 Dicter';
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
    res.textContent = (firstErr && firstErr.msg) || 'Je n’ai pas compris. Réessayez';
    extra.innerHTML = '<span>🎤 J’ai entendu : "' + esc(alts[0] || '') + '". Vous pouvez corriger au clavier puis appuyer sur =</span><span><button type="button" class="linkish" data-vfix>✏️ Corriger et mémoriser pour la prochaine fois</button></span>';
  }
  mic.addEventListener('click', function () {
    used('voice');
    if (!SR) {
      why.innerHTML = '<b>Pas de reconnaissance vocale ici.</b> Elle fonctionne dans Chrome sur un téléphone Android ou un ordinateur. En attendant, écrivez l’exercice en mots, par exemple <span dir="ltr">"racine de 16 plus 3"</span>, ou appuyez sur "⌨ Clavier du téléphone" et utilisez le micro du clavier.';
      return;
    }
    if (listening && recog) { recog.stop(); return; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    recog = new SR(); recog.lang = 'fr-FR'; recog.interimResults = true; recog.maxAlternatives = 4; recog.continuous = false;
    var got = false;
    recog.onresult = function (e) {
      var r = e.results[e.results.length - 1];
      if (!r.isFinal) { res.classList.remove('err'); res.classList.add('soft'); res.textContent = '🎤 ' + r[0].transcript; return; }
      got = true;
      var alts = []; for (var i = 0; i < r.length; i++) alts.push(r[i].transcript.trim());
      heard(alts);
    };
    recog.onerror = function (e) {
      var m = { 'not-allowed': 'Autorisez la calculatrice à utiliser le micro (dans la fenêtre qui s’ouvre ou dans les réglages du site).', 'service-not-allowed': 'Autorisez la calculatrice à utiliser le micro.', 'no-speech': 'Je n’ai rien entendu. Appuyez de nouveau sur 🎤 et parlez.', 'network': 'La reconnaissance vocale nécessite Internet.', 'audio-capture': 'Aucun micro trouvé.' }[e.error];
      if (m) { res.classList.remove('soft'); res.classList.add('err'); res.textContent = m; }
      got = true;
    };
    recog.onend = function () { micUi(false); if (!got && /^🎤/.test(res.textContent)) res.textContent = ''; };
    try { recog.start(); micUi(true); res.classList.remove('err'); res.classList.add('soft'); res.textContent = '🎤 J’écoute… Dites l’exercice'; extra.innerHTML = ''; }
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
    if ([a, b, c].some(isNaN)) { o.innerHTML = '<li class="bad">Il faut un nombre dans chaque case (0, une fraction comme 1/2 ou un nombre négatif sont possibles).</li>'; return; }
    used('solve_quad');
    out.push('On repère les coefficients : ' + L('a = ' + fmtN(a) + ',  b = ' + fmtN(b) + ',  c = ' + fmtN(c)));
    if (a === 0) {
      if (b === 0) { out.push(c === 0 ? 'Tout x convient (0 = 0).' : 'Aucune solution : on obtient ' + L(fmtN(c) + ' = 0') + '.'); o.innerHTML = out.map(li).join(''); return; }
      out.push('a = 0, c’est donc une équation du premier degré : ' + L(fmtN(b) + 'x + ' + P(c) + ' = 0'));
      out.push('On change de membre et on divise : ' + L('x = ' + fmtN(-c) + ' ÷ ' + P(b) + ' = ' + '<b>' + F(clean(-c / b)) + '</b>'));
      o.innerHTML = out.map(li).join(''); return;
    }
    var D = clean(b * b - 4 * a * c);
    out.push('On calcule le discriminant (ce qui est sous la racine) : ' + L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(clean(b * b)) + ' − ' + P(clean(4 * a * c)) + ' = ' + '<b>' + fmtN(D) + '</b>'));
    if (D < 0) { out.push('Δ est négatif et un nombre négatif n’a pas de racine. Il n’y a donc <b>pas de solution</b> (la parabole ne coupe pas l’axe des x).'); }
    else if (D === 0) {
      var x0 = clean(-b / (2 * a));
      out.push('Δ = 0, il y a donc <b>une seule solution</b> : ' + L('x = −b ÷ 2a = ' + fmtN(-b) + ' ÷ ' + fmtN(2 * a) + ' = ' + '<b>' + F(x0) + '</b>'));
    } else {
      var s = Math.sqrt(D), x1 = clean((-b + s) / (2 * a)), x2 = clean((-b - s) / (2 * a));
      out.push('Δ est positif, il y a donc <b>deux solutions</b>. ' + L('√Δ = √' + fmtN(D) + ' = ' + fmtN(clean(s))));
      out.push('Formule des racines : ' + L('x₁,₂ = (−b ± √Δ) ÷ 2a = (' + fmtN(-b) + ' ± ' + fmtN(clean(s)) + ') ÷ ' + fmtN(2 * a)));
      out.push(L('x₁ = <b>' + F(x1) + '</b>, &nbsp; x₂ = <b>' + F(x2) + '</b>'));
      var chk = clean(a * x1 * x1 + b * x1 + c);
      out.push('Vérification : on remplace ' + L('x = ' + fmtN(x1)) + ' et on obtient ' + L(fmtN(chk)) + (Math.abs(chk) < 1e-6 ? ' ✓' : ' (environ 0 à cause de l’arrondi)'));
    }
    o.innerHTML = out.map(li).join('');
  });
  function li(s) { return '<li>' + s + '</li>'; }
  $('sys-go').addEventListener('click', function () {
    var a1 = numIn('s-a1'), b1 = numIn('s-b1'), c1 = numIn('s-c1'), a2 = numIn('s-a2'), b2 = numIn('s-b2'), c2 = numIn('s-c2'), o = $('sys-out'), out = [];
    if ([a1, b1, c1, a2, b2, c2].some(isNaN)) { o.innerHTML = '<li class="bad">Il faut un nombre dans chaque case.</li>'; return; }
    used('solve_sys');
    function co(v) { return v === 1 ? '' : v === -1 ? '−' : fmtN(v); }
    function eq(a, b, c) { return L(co(a) + 'x ' + (b < 0 ? '− ' + co(-b) : '+ ' + co(b)) + 'y = ' + fmtN(c)); }
    out.push('Les équations : (1) ' + eq(a1, b1, c1) + ' &nbsp; (2) ' + eq(a2, b2, c2));
    var D = clean(a1 * b2 - a2 * b1);
    if (D === 0) {
      var same = clean(a1 * c2 - a2 * c1) === 0 && clean(b1 * c2 - b2 * c1) === 0;
      out.push(same ? 'Les deux équations représentent la même droite : il y a donc <b>une infinité de solutions</b>.' : 'Les droites sont parallèles et ne se coupent pas : il n’y a donc <b>pas de solution</b>.');
      o.innerHTML = out.map(li).join(''); return;
    }
    if (a1 === 0 || a2 === 0) {
      // אחת המשוואות בלי x: מוצאים y ממנה ישר
      var oneY = a1 === 0 ? [b1, c1, 1] : [b2, c2, 2];
      var y0 = clean(oneY[1] / oneY[0]);
      out.push('L’équation (' + oneY[2] + ') n’a pas de x : on en tire directement y : ' + L('y = ' + fmtN(oneY[1]) + ' ÷ ' + P(oneY[0]) + ' = ' + '<b>' + F(y0) + '</b>'));
      var o2 = a1 === 0 ? [a2, b2, c2, 2] : [a1, b1, c1, 1], x0 = clean((o2[2] - o2[1] * y0) / o2[0]);
      out.push('On remplace dans l’équation (' + o2[3] + '): ' + L('x = (' + fmtN(o2[2]) + ' − ' + P(o2[1]) + '·' + P(y0) + ') ÷ ' + P(o2[0]) + ' = ' + '<b>' + F(x0) + '</b>'));
      out.push('La solution : ' + L('(x, y) = (' + fmtN(x0) + ', ' + fmtN(y0) + ')'));
      o.innerHTML = out.map(li).join(''); return;
    }
    out.push('On élimine x : on multiplie (1) par' + fmtN(a2) + ' et (2) par' + fmtN(a1) + ', puis on soustrait.');
    out.push(eq(clean(a1 * a2), clean(b1 * a2), clean(c1 * a2)) + ' &nbsp;moins&nbsp; ' + eq(clean(a2 * a1), clean(b2 * a1), clean(c2 * a1)));
    var ky = clean(b1 * a2 - b2 * a1), kc = clean(c1 * a2 - c2 * a1), y = clean(kc / ky);
    out.push('Il reste : ' + L(fmtN(ky) + 'y = ' + fmtN(kc)) + ', donc ' + L('y = <b>' + F(y) + '</b>'));
    var x = clean((c1 - b1 * y) / a1);
    out.push('On remplace y dans l’équation (1) : ' + L(fmtN(a1) + 'x = ' + fmtN(c1) + ' − ' + P(b1) + '·' + P(y)) + ', donc ' + L('x = <b>' + F(x) + '</b>'));
    out.push('Vérification dans l’équation (2) : ' + L(fmtN(a2) + '·' + P(x) + ' + ' + P(b2) + '·' + P(y) + ' = ' + fmtN(clean(a2 * x + b2 * y))) + (Math.abs(clean(a2 * x + b2 * y) - c2) < 1e-6 ? ' ✓' : ''));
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
    if (isNaN(from) || isNaN(to) || from >= to) { o.innerHTML = '<p class="bad">Intervalle non valide : « De » doit être inférieur à « Jusqu’à ».</p>'; return; }
    var parts = s.split('=');
    if (parts.length > 2) { o.innerHTML = '<p class="bad">Il faut un seul signe =.</p>'; return; }
    var src = parts.length === 2 ? '(' + parts[0] + ')-(' + parts[1] + ')' : s;
    try { var f = makeF(src, st.ang); parse(src); } catch (e) { o.innerHTML = '<p class="bad">' + esc(e.msg || 'Impossible de lire l’équation') + '</p>'; return; }
    used('solve_any');
    var r = roots(f, from, to), mode = /sin|cos|tan/.test(s) ? ' (angles en' + (st.ang === 'deg' ? 'degrés' : 'radians') + ', selon le mode de la calculatrice)' : '';
    if (!r.length) { o.innerHTML = '<p>Aucune solution trouvée entre ' + fmtN(from) + ' et' + fmtN(to) + mode + '. Vous pouvez élargir l’intervalle.</p>'; return; }
    o.innerHTML = '<p>J’ai trouvé ' + (r.length === 1 ? 'une solution' : r.length + ' solutions') + mode + ':</p><ul class="cx-roots">' + r.map(function (x) { return '<li dir="ltr">x ≈ ' + fmtN(+x.toFixed(6)) + '</li>'; }).join('') + '</ul>' +
      (r.length >= 20 ? '<p class="note">Il y en a d’autres. Vous pouvez réduire l’intervalle.</p>' : '') + '<p class="note">Les solutions sont arrondies. Au bagrout, on écrit la démarche et la calculatrice sert seulement à vérifier.</p>';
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
      try { parse(s); fns.push({ f: makeF(s, 'rad'), c: q[1], s: s }); } catch (e) { err.push(esc(e.msg || 'Lecture impossible')); }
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
    rows.push('<li>Intersection avec l’axe des x : ' + (z.length ? L(z.map(function (x) { return pt(x, 0); }).join('  ')) : 'aucune à l’écran') + '</li>');
    var y0 = f(0); if (isFinite(y0)) { marks.push({ x: 0, y: y0 }); rows.push('<li>Intersection avec l’axe des y : ' + L(pt(0, y0)) + '</li>'); }
    var hh = 1e-5, d = function (x) { return (f(x + hh) - f(x - hh)) / (2 * hh); };
    roots(d, a, b).filter(function (x) { return isFinite(f(x)); }).slice(0, 6).forEach(function (x) {
      var y = f(x), c = (f(x + 1e-3) + f(x - 1e-3) - 2 * y);
      if (Math.abs(c) < 1e-12) return;
      marks.push({ x: x, y: y }); rows.push('<li>' + (c > 0 ? 'Point minimum' : 'Point maximum') + ': ' + L(pt(x, y)) + '</li>');
    });
    if (fns[1]) {
      var g = fns[1].f, cut = roots(function (x) { return f(x) - g(x); }, a, b).slice(0, 6);
      cut.forEach(function (x) { marks.push({ x: x, y: f(x) }); });
      rows.push('<li>Intersection des deux graphiques : ' + (cut.length ? L(cut.map(function (x) { return pt(x, f(x)); }).join('  ')) : 'aucune à l’écran') + '</li>');
    }
    $('gr-pts').innerHTML = '<p class="note">Les points visibles à l’écran (arrondis) :</p><ul class="cx-roots">' + rows.join('') + '</ul>' + (/sin|cos|tan/.test(F0.s) ? '<p class="note">Sur le graphique, sin et cos sont en radians, comme dans l’étude de fonctions.</p>' : '');
    var tb = '<table class="plan"><tr><td>x</td>' + fns.map(function (q) { return '<td dir="ltr">' + esc(q.s) + '</td>'; }).join('') + '</tr>';
    for (var x = -5; x <= 5; x++) tb += '<tr><td>' + fmtN(x) + '</td>' + fns.map(function (q) { var v = q.f(x); return '<td dir="ltr">' + (isFinite(v) ? fmtN(+v.toFixed(4)) : 'non défini') + '</td>'; }).join('') + '</tr>';
    $('gr-tbl').innerHTML = tb + '</table>';
  }
  function plot() {
    var err = buildFns();
    if (err.length) { $('gr-pts').innerHTML = '<p class="bad">' + err.join('<br>') + '</p>'; marks = []; draw(); return; }
    if (!draw()) return;
    analyse(); draw();
    cv.setAttribute('aria-label', 'Graphique de ' + fns.map(function (q) { return 'y = ' + q.s; }).join(' et de ') + '. Les points importants sont indiqués sous le graphique.');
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
    ['Mode degrés (DEG)', 'Avant toute question sur les triangles. Vérifiez que D ou DEG est affiché en haut de l’écran.', 'SHIFT puis MODE (SETUP), puis 3 (Deg). Sur fx-82MS : MODE plusieurs fois jusqu’à Deg, puis 1', 'SHIFT puis MENU (SETUP) ← Angle Unit ← Degree', 'MODE, choisir DEG avec les flèches, puis enter', 'sin(30)', 'deg'],
    ['Mode radians (RAD)', 'Seulement si la question est en radians, par exemple l’étude de sin(x) ou un angle comme π/3. Revenez ensuite en degrés.', 'SHIFT puis MODE (SETUP), puis 4 (Rad)', 'SHIFT puis MENU (SETUP) ← Angle Unit ← Radian', 'MODE, choisir RAD avec les flèches, puis enter', 'sin(π÷6)', 'rad'],
    ['Angle à partir du sin', 'sin⁻¹. Par exemple sin x = 0.6 et on cherche x.', 'SHIFT puis sin, puis 0.6 et =', 'SHIFT puis sin, puis 0.6 et EXE', '2nd puis SIN, puis 0.6 et enter', 'sin⁻¹(0.6)', 'deg'],
    ['Angle à partir de la tan (pente)', 'tan⁻¹. Par exemple l’angle d’une droite de pente 2.', 'SHIFT puis tan', 'SHIFT puis tan', '2nd puis TAN', 'tan⁻¹(2)', 'deg'],
    ['Racine carrée', 'Si la racine contient un calcul, tout le calcul va à l’intérieur.', '√■, puis le calcul, puis flèche droite pour sortir de la racine', '√■, puis le calcul, puis flèche droite', '2nd puis x² (√), puis fermez la parenthèse à la fin', '√(3²+4²)'],
    ['Puissance', 'Toute puissance, y compris fractionnaire ou négative.', 'x■ puis l’exposant, puis flèche droite', 'x■ puis l’exposant', '^ puis l’exposant', '1.05^10'],
    ['Racine n-ième', 'Par exemple la racine cinquième de 32.', 'SHIFT puis x■ (■√□)', 'SHIFT puis x■', '2nd puis ^ (ˣ√)', 'root(5, 32)'],
    ['Logarithme (ln et log)', 'ln en base e et log en base 10. Pour une autre base : log du nombre divisé par log de la base.', 'ln ou log. Autre base : log■□', 'ln ou log. Autre base : log■□', 'LN ou LOG. Autre base : LOG(b) ÷ LOG(a)', 'logb(2, 50)'],
    ['e puissance', 'Pour la croissance, la décroissance et l’étude de eˣ.', 'SHIFT puis ln', 'SHIFT puis ln', '2nd puis LN', 'e^(0.3×5)'],
    ['Nombre de combinaisons nCr', 'Pour la loi binomiale. Par exemple C(10, 3).', '10, SHIFT puis ÷ (nCr), puis 3', '10, SHIFT puis ÷ (nCr), puis 3', '10, PRB ← nCr, puis 3', 'C(10, 3)×0.2^3×0.8^7'],
    ['De la fraction au décimal et inversement', 'Quand la réponse est une fraction et que vous voulez un décimal, ou l’inverse.', 'S⇔D', 'S⇔D (ou FORMAT)', 'Touche ◄► (n/d ↔ décimal)', '3÷8'],
    ['Résultat précédent (Ans)', 'Continuer un calcul sans arrondir en cours de route.', 'Ans', 'Ans', '2nd puis (−)', ''],
    ['Nombre négatif', 'En début de calcul ou après une puissance, utilisez la touche (−), pas la touche de soustraction.', '(−)', '(−)', '(−)', '(-3)²'],
    ['Moyenne et écart type', 'Saisissez une liste de données pour obtenir la moyenne et l’écart type. Au bagrout, en général σx (de toute la population).', 'MODE ← STAT ← 1-VAR, saisir les données, AC, puis SHIFT 1 (STAT) ← Var', 'MENU ← Statistics ← 1-Variable, puis OPTN', 'DATA pour saisir, puis 2nd DATA (STATVAR)', ''],
    ['Arrondi fixe (Fix)', 'Facultatif. Mieux vaut arrondir seulement la réponse finale.', 'SHIFT puis MODE (SETUP), puis 6 (Fix)', 'SHIFT puis MENU ← Number Format ← Fix', 'MODE ← FLOAT, puis choisir le nombre de chiffres', ''],
    ['Réinitialisation (si quelque chose semble bizarre)', 'Remet la calculatrice aux réglages d’origine. Après une réinitialisation, vérifiez qu’elle est bien en degrés.', 'SHIFT puis 9 (CLR) ← 3 (All) ← = ← AC', 'SHIFT puis 9 (RESET) ← Initialize All', 'ON et CLEAR ensemble', '']
  ];
  function guide() {
    var col = MODELS[st.model];
    $('cx-guide').innerHTML = GUIDE.map(function (g, i) {
      return '<div class="cx-g"><b>' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p><p class="k">🔑 ' + esc(g[col]) + '</p>' +
        (g[5] ? '<button type="button" class="linkish" data-try="' + i + '">Essayer ici : <span dir="ltr">' + esc(g[5]) + '</span></button>' : '') + '</div>';
    }).join('') + '<p class="note">Les touches ont été vérifiées avec les notices des fabricants, mais les modèles varient un peu. Si quelque chose ne marche pas, consultez la notice de votre calculatrice ou demandez à votre professeur avant l’examen.</p>';
    document.querySelectorAll('.cx-model [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === st.model); b.setAttribute('aria-pressed', b.dataset.m === st.model ? 'true' : 'false'); });
  }
  document.querySelector('.cx-model').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; st.model = b.dataset.m; save(); guide(); });
  $('cx-guide').addEventListener('click', function (e) { var b = e.target.closest('[data-try]'); if (!b) return; var g = GUIDE[+b.dataset.try]; tryIt(g[5], g[6]); });

  // =====================================================================
  //  טעויות נפוצות
  // =====================================================================
  var ERRS = [
    ['Mode radians au lieu des degrés', 'sin(30) doit donner 0.5. Si vous obtenez ‎−0.988, la calculatrice est en radians. Vérifiez-le au début de chaque examen.', [['sin(30) en degrés', 'sin(30)', 'deg'], ['sin(30) en radians', 'sin(30)', 'rad']]],
    ['Signe moins et puissance', 'La calculatrice applique la puissance avant le signe moins. Pour élever un nombre négatif à une puissance, mettez-le entre parenthèses.', [['−3²', '−3²'], ['(−3)²', '(−3)²']]],
    ['Fraction sans parenthèses au dénominateur', 'Pour calculer 1 divisé par (2 fois 4), les parenthèses sont obligatoires. Sans elles, la calculatrice divise par 2 puis multiplie par 4.', [['1÷2×4', '1÷2×4'], ['1÷(2×4)', '1÷(2×4)']]],
    ['Racine sans parenthèses', 'La racine ne s’applique qu’à ce qu’elle contient. √9+16 vaut 3 plus 16.', [['√(9)+16', '√(9)+16'], ['√(9+16)', '√(9+16)']]],
    ['sin au carré', 'sin²(30) signifie (sin 30)². Ce n’est pas le sinus de 30 au carré.', [['sin(30)²', 'sin(30)²', 'deg'], ['sin(30²)', 'sin(30²)', 'deg']]],
    ['sin⁻¹ n’est pas 1 divisé par sin', 'sin⁻¹ renvoie un angle. 1 divisé par sin est un tout autre nombre.', [['sin⁻¹(0.5)', 'sin⁻¹(0.5)', 'deg'], ['1÷sin(0.5)', '1÷sin(0.5)', 'deg']]],
    ['Arrondir en cours de route', 'On n’arrondit que la réponse finale. Un arrondi intermédiaire fausse le résultat. Continuez avec Ans.', [['1.41²', '1.41²'], ['√(2)²', '√(2)²']]],
    ['log ou ln', 'log est en base 10 et ln en base e. Ce n’est pas la même chose.', [['log(100)', 'log(100)'], ['ln(100)', 'ln(100)']]],
    ['Pourcentage comme coefficient', 'Une hausse de 5% revient à multiplier par 1.05, une baisse de 5% par 0.95, et non par 0.05.', [['1000×1.05^3', '1000×1.05^3'], ['1000×0.05^3', '1000×0.05^3']]]
  ];
  $('cx-errs').innerHTML = ERRS.map(function (er, i) {
    return '<div class="cx-g"><b>' + esc(er[0]) + '</b><p>' + esc(er[1]) + '</p><div class="btns">' + er[2].map(function (t, j) {
      return '<button type="button" class="btn btn-line btn-sm" data-err="' + i + ',' + j + '"><span dir="ltr">' + esc(t[0].replace(/ (en degrés|en radians)$/, '')) + '</span>' + (/ (en degrés|en radians)$/.test(t[0]) ? ' ' + t[0].match(/(en degrés|en radians)$/)[0] : '') + '</button>';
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
    box.innerHTML = '<p><b>🔑 ' + MODEL_NAME[st.model] + ' à taper :</b> <button type="button" class="linkish" data-gotab="guide">Changer de modèle</button></p>' +
      (usesTrig(tree) ? '<p class="note">Vérifiez d’abord qu’en haut de l’écran est affiché ' + (st.ang === 'deg' ? 'D (degrés)' : 'R (radians)') + '.</p>' : '') +
      '<div class="cx-kbd" dir="ltr">' + seq.map(function (k) { return '<kbd>' + esc(k) + '</kbd>'; }).join('') + '</div>';
  }

  // שיעור מתאים בתרגול המתמטיקה
  var LESSON = { trig: ['trigo', 'Trigonométrie dans le triangle rectangle'], log: ['logaritm', 'Logarithmes et équations exponentielles'], pow: ['chezkot', 'Puissances'], prob: ['histabrut', 'Probabilités'], sq: ['shorashim', 'Équation du second degré et formule des racines'], frac: ['shvarim', 'Fractions'], order: ['seder', 'Priorité des opérations'], stat: ['stiya', 'Médiane, mode et écart type'], norm: ['normalit', 'Loi normale'], sin: ['sinusim', 'Lois des sinus et des cosinus'], z: ['merukav', 'Nombres complexes'], vec: ['vektor', 'Vecteurs'], pit: ['pitagoras', 'Théorème de Pythagore'], eq: ['mishvaa', 'Équation à une inconnue'], sys: ['maarechet', 'Système d’équations'] };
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
    return '<p class="cx-lessn">📚 ' + (lead || 'Envie de revoir les bases ?') + ' <a class="gold" href="/limudim/matematika/#' + L2[0] + '" target="_blank" rel="noopener">Leçon courte (en hébreu) : ' + esc(L2[1]) + '</a></p>';
  }
  function errLesson(msg) {
    if (/tan|sin|cos/.test(msg)) return lessonLink('trig', 'À revoir :');
    if (/log|ln/.test(msg)) return lessonLink('log', 'À revoir :');
    if (/racine|puissance/.test(msg)) return lessonLink('pow', 'À revoir :');
    if (/parenthèse|pas terminé|pas à sa place/.test(msg)) return lessonLink('order', 'À revoir :');
    if (/factorielle|nCr/.test(msg)) return lessonLink('prob', 'À revoir :');
    return '';
  }

  // אחרי כל חישוב: צורה מדויקת, מקשים, שיעור, דיבור במצב נגיש
  function afterCommit(r, byVoice) {

    if (byVoice) extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Mal entendu ? Corriger et mémoriser</button></span>');
    if (/rad/.test(trigHints(r.tree).join())) extra.insertAdjacentHTML('beforeend', lessonLink('trig', 'Vous confondez degrés et radians ?'));
    showKeys(r.tree);
    $('cx-lesson').innerHTML = lessonLink(lessonKey(r.tree));
    if (MINI || EXAM) $('cx-steps-p').hidden = true;
    if (st.big && !byVoice) speak('égale ' + sayNum(r.v) + (isAngleOut(r.tree) ? ' degrés' : ''));
  }
  function afterError(msg) {
    var l = errLesson(msg || '');
    if (l) extra.innerHTML = l;
    if (lastHeard) extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Mal entendu ? Corriger et mémoriser</button></span>');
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
    why.innerHTML = '<b>Enregistré dans' + b.dataset.sto.toUpperCase() + '.</b> Vous pouvez l’utiliser dans n’importe quel exercice. ' + MODEL_NAME[st.model] + ': <kbd>' + (st.model === 'ti' ? 'sto→' : 'SHIFT RCL (STO)') + '</kbd> puis ' + b.dataset.sto.toUpperCase() + '.';
    used('mem');
  });

  // ---------- לשתף תרגיל בקישור ----------
  $('cx-share').addEventListener('click', function () {
    var e = inp.value.trim(); if (!e) { why.innerHTML = '<b>Pas encore d’exercice.</b> Écrivez un exercice, puis partagez-le.'; return; }
    var url = location.origin + location.pathname + '?e=' + encodeURIComponent(e) + '&a=' + st.ang;
    var text = 'Exercice sur la calculatrice du bagrout : ' + e + (lastVal != null && justEval ? ' = ' + fmtN(lastVal) : '');
    used('share');
    if (navigator.share) { navigator.share({ title: 'Calculatrice pour le bagrout', text: text, url: url }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text + '\n' + url).then(function () { why.innerHTML = '<b>Lien copié.</b> Collez-le dans WhatsApp : celui qui l’ouvre voit l’exercice avec toutes les étapes.'; }); }
    catch (er) { prompt('Lien vers l’exercice :', url); }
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
    if (dur && s === dur) { o.textContent = '⏰ Temps écoulé'; try { navigator.vibrate && navigator.vibrate([300, 200, 300]); } catch (e) {} }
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
  $('cx-big').addEventListener('click', function () { bigSet(!st.big); if (st.big) speak('Mode grand et lisible. Chaque touche est lue à voix haute'); used('big'); });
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
    if (lv) { n.hidden = false; n.innerHTML = 'Vos questionnaires : <b dir="ltr">' + QS[lv] + '</b>. <a class="gold" href="/limudim/matematika/">S’entraîner et passer un examen blanc par questionnaire (en hébreu)</a>' + (lv === 5 ? ' · Onglet complexes et vecteurs ajouté' : ''); }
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
    extra.innerHTML = '<div class="cx-vfix"><label for="cx-vfx">Qu’avez-vous dit ? Corrigez les mots :</label><input id="cx-vfx" type="text" value="' + esc(lastHeard) + '"><button type="button" class="btn btn-gold btn-sm" id="cx-vfs">Calculer et mémoriser</button></div>';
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
      if (learned.length) extra.insertAdjacentHTML('afterbegin', '<span>✓ Mémorisé : ' + esc(learned.join(', ')) + '. La prochaine fois, je comprendrai. (Enregistré uniquement sur ce téléphone)</span>');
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
    for (var i = 0; i < p.length; i++) { var v = Number(p[i]); if (!isFinite(v)) throw new Err('"' + p[i] + '" n’est pas un nombre'); out.push(v); }
    return out;
  }
  function r4(v) { return fmtN(+v.toFixed(4)); }
  function err(o, e) { $(o).innerHTML = '<li class="bad">' + esc(e.msg || 'Quelque chose ne va pas') + '</li>'; }
  $('st-go').addEventListener('click', function () {
    var o = $('st-out'), out = [];
    try {
      var x = nums($('st-x').value), f = $('st-f').value.trim() ? nums($('st-f').value) : null;
      if (!x.length) throw new Err('Il faut au moins un nombre');
      if (f && f.length !== x.length) throw new Err('Il faut un effectif par donnée (' + x.length + ' données, ' + f.length + ' effectifs)');
      if (f && f.some(function (q) { return q < 0 || q !== Math.round(q); })) throw new Err('Un effectif est un entier positif');
      used('stat');
      var pairs = x.map(function (v, i) { return [v, f ? f[i] : 1]; }), N = 0, S = 0;
      pairs.forEach(function (p) { N += p[1]; S += p[0] * p[1]; });
      if (!N) throw new Err('La somme des effectifs est 0');
      var mean = S / N;
      out.push('Nombre de données : <b>' + L('N = ' + N) + '</b>');
      out.push('Moyenne : on additionne ' + (f ? 'chaque valeur fois son effectif' : 'toutes les données') + ' et on divise par leur nombre. ' + L('x̄ = ' + fmtN(clean(S)) + ' ÷ ' + N + ' = <b>' + r4(mean) + '</b>'));
      // חציון
      var srt = pairs.slice().sort(function (a, b) { return a[0] - b[0]; }), flat = [];
      if (N <= 400) srt.forEach(function (p) { for (var j = 0; j < p[1]; j++) flat.push(p[0]); });
      if (flat.length) {
        var med = N % 2 ? flat[(N - 1) / 2] : (flat[N / 2 - 1] + flat[N / 2]) / 2;
        out.push('Médiane : on range de la plus petite à la plus grande' + (N <= 30 ? ' (' + L(flat.map(fmtN).join(', ')) + ')' : '') + ' et on prend ' + (N % 2 ? 'la valeur du milieu, à la place' + ((N + 1) / 2) : 'la moyenne des deux valeurs du milieu, aux places ' + N / 2 + ' et' + (N / 2 + 1)) + ': <b>' + L(r4(med)) + '</b>');
      }
      // שכיח
      var cnt = {}; srt.forEach(function (p) { cnt[p[0]] = (cnt[p[0]] || 0) + p[1]; });
      var mx = Math.max.apply(null, Object.keys(cnt).map(function (k) { return cnt[k]; })), modes = Object.keys(cnt).filter(function (k) { return cnt[k] === mx; });
      out.push(modes.length === Object.keys(cnt).length && Object.keys(cnt).length > 1 ? 'Mode : <b>aucun</b> (chaque valeur apparaît autant de fois)' : 'Mode (la valeur la plus fréquente, ' + mx + ' fois) : <b>' + L(modes.map(function (k) { return fmtN(+k); }).join(', ')) + '</b>');
      out.push('Étendue : la plus grande moins la plus petite : ' + L(fmtN(srt[srt.length - 1][0]) + ' − ' + P(srt[0][0]) + ' = <b>' + fmtN(clean(srt[srt.length - 1][0] - srt[0][0])) + '</b>'));
      // סטיית תקן
      var SS = 0; pairs.forEach(function (p) { SS += p[1] * (p[0] - mean) * (p[0] - mean); });
      var vr = SS / N, sd = Math.sqrt(vr);
      var keysU = Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; });
      if (keysU.length <= 12) {
        out.push('Pour chaque valeur : son écart à la moyenne, au carré' + (f ? ', fois l’effectif' : '') + ':<table class="plan cx-tb"><tr><td>x</td>' + (f ? '<td>f</td>' : '') + '<td dir="ltr">x − x̄</td><td dir="ltr">(x − x̄)²</td></tr>' + keysU.map(function (k) {
          return '<tr><td dir="ltr">' + fmtN(k) + '</td>' + (f ? '<td>' + cnt[k] + '</td>' : '') + '<td dir="ltr">' + r4(k - mean) + '</td><td dir="ltr">' + r4((k - mean) * (k - mean)) + (cnt[k] > 1 && !f ? ' ×' + cnt[k] : '') + '</td></tr>';
        }).join('') + '</table>');
      }
      out.push('Variance : la somme divisée par N. ' + L('σ² = ' + r4(SS) + ' ÷ ' + N + ' = ' + r4(vr)));
      out.push('Écart type : la racine de la variance. ' + L('σ = √' + r4(vr) + ' = <b>' + r4(sd) + '</b>'));
      if (N > 1) out.push('<small>Si l’on demande l’écart type d’un échantillon (s), on divise par N − 1 : ' + L('s = ' + r4(Math.sqrt(SS / (N - 1)))) + '. Au bagrout, en général σ.</small>');
      out.push(lessonLink('stat'));
      o.innerHTML = out.map(li).join('');
    } catch (e) { if (!(e instanceof Err)) throw e; err('st-out', e); }
  });
  // התפלגות נורמלית: Φ לפי קירוב erf (דיוק של 7 ספרות)
  function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function PhiInv(p) { var lo = -8, hi = 8; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  $('nm-t').addEventListener('change', function () { var t = this.value; $('nm-bw').hidden = t !== 'bt'; $('nm-al').textContent = t === 'inv' ? 'Le pourcentage (par exemple 90)' : 'a'; if (t === 'inv' && +$('nm-a').value > 100) $('nm-a').value = '90'; });
  $('nm-go').addEventListener('click', function () {
    var o = $('nm-out'), out = [], mu = numIn('nm-mu'), sg = numIn('nm-s'), a = numIn('nm-a'), b = numIn('nm-b'), t = $('nm-t').value;
    if ([mu, sg, a].some(isNaN) || (t === 'bt' && isNaN(b))) { o.innerHTML = '<li class="bad">Il faut un nombre dans chaque case.</li>'; return; }
    if (sg <= 0) { o.innerHTML = '<li class="bad">L’écart type doit être positif.</li>'; return; }
    used('normal');
    function z(x) { var v = (x - mu) / sg; out.push('Cote Z : ' + L('Z = (x − μ) ÷ σ = (' + fmtN(x) + ' − ' + P(mu) + ') ÷ ' + fmtN(sg) + ' = <b>' + r4(v) + '</b>')); return Math.round(v * 100) / 100; }
    function ph(zz) { var v = Phi(zz); out.push('Dans la table de la loi normale : ' + L('Φ(' + zz.toFixed(2) + ') = ' + v.toFixed(4))); return v; }
    if (t === 'inv') {
      var p = a > 1 ? a / 100 : a;
      if (p <= 0 || p >= 1) { o.innerHTML = '<li class="bad">Le pourcentage doit être entre 0 et 100.</li>'; return; }
      var zz = PhiInv(p);
      out.push('On cherche dans la table le Z tel que' + L('Φ(Z) = ' + fmtN(+p.toFixed(4))) + ': ' + L('Z ≈ <b>' + zz.toFixed(2) + '</b>'));
      out.push('On revient de Z à la valeur : ' + L('x = μ + Z·σ = ' + fmtN(mu) + ' + ' + P(+zz.toFixed(2)) + '·' + fmtN(sg) + ' = <b>' + r4(mu + +zz.toFixed(2) * sg) + '</b>'));
      out.push('soit ' + fmtN(+(p * 100).toFixed(2)) + '% des valeurs sont inférieures à' + L(r4(mu + +zz.toFixed(2) * sg)) + '.');
    } else if (t === 'bt') {
      if (b < a) { var tt = a; a = b; b = tt; }
      var za = z(a), zb = z(b), pa = ph(za), pb = ph(zb);
      out.push('La probabilité entre les deux valeurs est la différence : ' + L(pb.toFixed(4) + ' − ' + pa.toFixed(4) + ' = <b>' + (pb - pa).toFixed(4) + '</b>') + ' (' + fmtN(+((pb - pa) * 100).toFixed(2)) + '%)');
    } else {
      var p1 = ph(z(a));
      if (t === 'lt') out.push('La probabilité d’être inférieur à' + fmtN(a) + ' est <b>' + L(p1.toFixed(4)) + '</b> (' + fmtN(+(p1 * 100).toFixed(2)) + '%)');
      else out.push('d’être supérieur à' + fmtN(a) + ' on soustrait de 1 : ' + L('1 − ' + p1.toFixed(4) + ' = <b>' + (1 - p1).toFixed(4) + '</b>') + ' (' + fmtN(+((1 - p1) * 100).toFixed(2)) + '%)');
    }
    out.push(lessonLink('norm'));
    o.innerHTML = out.map(li).join('');
  });
  // בינומית
  function nCr(n, k) { var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v); }
  $('bn-go').addEventListener('click', function () {
    var o = $('bn-out'), out = [], n = numIn('bn-n'), p = numIn('bn-p'), k = numIn('bn-k'), t = $('bn-t').value;
    if ([n, p, k].some(isNaN)) { o.innerHTML = '<li class="bad">Il faut un nombre dans chaque case.</li>'; return; }
    if (n !== Math.round(n) || k !== Math.round(k) || n < 1 || k < 0 || k > n || n > 200) { o.innerHTML = '<li class="bad">n et k sont des entiers, avec k entre 0 et n.</li>'; return; }
    if (p < 0 || p > 1) { o.innerHTML = '<li class="bad">p est une probabilité, un nombre entre 0 et 1.</li>'; return; }
    used('binom');
    var q = clean(1 - p);
    function term(j, showIt) {
      var c = nCr(n, j), v = c * Math.pow(p, j) * Math.pow(q, n - j);
      if (showIt) out.push(L('P(X = ' + j + ') = C(' + n + ', ' + j + ') · ' + fmtN(p) + '^' + j + ' · ' + fmtN(q) + '^' + (n - j) + ' = ' + c + ' · ' + r4(Math.pow(p, j)) + ' · ' + r4(Math.pow(q, n - j)) + ' = <b>' + v.toFixed(4) + '</b>'));
      return v;
    }
    out.push('La formule : ' + L('P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ') + ', et' + L('1 − p = ' + fmtN(q)));
    if (t === 'eq') { term(k, true); }
    else {
      var js = []; for (var j = (t === 'le' ? 0 : k); j <= (t === 'le' ? k : n); j++) js.push(j);
      var useC = js.length > n / 2 + 1 && js.length > 6, total = 0;
      if (useC) {
        var cj = []; for (var i2 = (t === 'le' ? k + 1 : 0); i2 <= (t === 'le' ? n : k - 1); i2++) cj.push(i2);
        out.push('Plus court par l’événement contraire : ' + L('1 − P(X ' + (t === 'le' ? '> ' : '< ') + k + ')'));
        var sc = 0; cj.forEach(function (j2) { sc += term(j2, cj.length <= 8); });
        total = 1 - sc;
        out.push(L('1 − ' + sc.toFixed(4) + ' = <b>' + total.toFixed(4) + '</b>'));
      } else {
        js.forEach(function (j2) { total += term(j2, js.length <= 8); });
        out.push('On additionne : <b>' + L(total.toFixed(4)) + '</b>');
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
    if (S.some(function (v) { return v != null && v <= 0; })) throw new Err('Un côté doit être positif');
    if (A.some(function (v) { return v != null && (v <= 0 || v >= 180); })) throw new Err('Un angle de triangle est compris entre 0° et 180°');
    if (ns + na < 3) throw new Err('Il faut au moins 3 données');
    if (!ns) throw new Err('Avec des angles seuls, il y a une infinité de triangles semblables. Il faut au moins un côté');
    if (ns + na > 3) throw new Err('Il y a plus de 3 données. N’en laissez que 3 pour éviter les contradictions');
    var sol = [{ S: S.slice(), A: A.slice(), st: [] }];
    function third(o) {
      var k = o.A.indexOf(null), sum = o.A.reduce(function (s, v) { return s + (v || 0); }, 0);
      if (sum >= 180) throw new Err('La somme des angles vaut déjà ' + fmtN(sum) + '°, alors qu’elle est de 180° dans un triangle');
      o.A[k] = 180 - sum; o.st.push('La somme des angles d’un triangle est 180° : ' + L(an[k] + ' = 180° − ' + o.A.filter(function (v, i) { return i !== k; }).map(r4).join('° − ') + '° = <b>' + r4(o.A[k]) + '°</b>'));
    }
    var o = sol[0];
    if (na === 2) third(o);
    if (ns === 3) {
      var a = S[0], b = S[1], c = S[2];
      if (a + b <= c || a + c <= b || b + c <= a) throw new Err('Ce triangle n’existe pas : chaque côté doit être plus petit que la somme des deux autres');
      [0, 1].forEach(function (k) {
        var x = S[k], y = S[(k + 1) % 3], z = S[(k + 2) % 3], cs = (y * y + z * z - x * x) / (2 * y * z);
        o.A[k] = Math.acos(cs) / D2R;
        o.st.push('Loi des cosinus : ' + L(nm[k] + '² = ' + nm[(k + 1) % 3] + '² + ' + nm[(k + 2) % 3] + '² − 2·' + nm[(k + 1) % 3] + '·' + nm[(k + 2) % 3] + '·cos ' + an[k]) + ', donc ' + L('cos ' + an[k] + ' = (' + fmtN(y) + '² + ' + fmtN(z) + '² − ' + fmtN(x) + '²) ÷ (2·' + fmtN(y) + '·' + fmtN(z) + ') = ' + r4(cs)) + ', et' + L(an[k] + ' = cos⁻¹(' + r4(cs) + ') = <b>' + r4(o.A[k]) + '°</b>'));
      });
      o.A[2] = null; third(o);
    } else if (ns === 2) {
      var miss = S.indexOf(null);
      if (o.A[miss] != null) {
        // שתי צלעות והזווית שביניהן
        var i1 = (miss + 1) % 3, i2 = (miss + 2) % 3, g = o.A[miss], x2 = S[i1] * S[i1] + S[i2] * S[i2] - 2 * S[i1] * S[i2] * Math.cos(g * D2R);
        o.S[miss] = Math.sqrt(x2);
        o.st.push('Deux côtés et l’angle entre eux : on utilise la loi des cosinus : ' + L(nm[miss] + '² = ' + fmtN(S[i1]) + '² + ' + fmtN(S[i2]) + '² − 2·' + fmtN(S[i1]) + '·' + fmtN(S[i2]) + '·cos ' + fmtN(g) + '° = ' + r4(x2)) + ', donc ' + L(nm[miss] + ' = <b>' + r4(o.S[miss]) + '</b>'));
        if (Math.abs(g - 90) < 1e-9) o.st.push('<small>L’angle est droit : c’est exactement le théorème de Pythagore.</small>');
        if (na === 1) {
          var k2 = S[i1] <= S[i2] ? i1 : i2, sn = S[k2] * Math.sin(g * D2R) / o.S[miss];
          o.A[k2] = Math.asin(Math.min(1, sn)) / D2R;
          o.st.push('Loi des sinus, face au plus petit côté (l’angle est ainsi forcément aigu) : ' + L('sin ' + an[k2] + ' = ' + fmtN(S[k2]) + '·sin ' + fmtN(g) + '° ÷ ' + r4(o.S[miss]) + ' = ' + r4(sn)) + ', ' + L(an[k2] + ' = <b>' + r4(o.A[k2]) + '°</b>'));
          third(o);
        }
      } else {
        // צלע-צלע-זווית שלא ביניהן: אולי שני משולשים
        var ka = o.A.findIndex(function (v) { return v != null; });
        if (o.S[ka] == null) throw new Err('Il faut le côté opposé à l’angle connu, ou l’angle entre les deux côtés');
        var kb = [0, 1, 2].filter(function (i) { return i !== ka && S[i] != null; })[0];
        var sb = S[kb] * Math.sin(o.A[ka] * D2R) / S[ka];
        o.st.push('Loi des sinus : ' + L(nm[kb] + ' ÷ sin ' + an[kb] + ' = ' + nm[ka] + ' ÷ sin ' + an[ka]) + ', donc ' + L('sin ' + an[kb] + ' = ' + fmtN(S[kb]) + '·sin ' + fmtN(o.A[ka]) + '° ÷ ' + fmtN(S[ka]) + ' = ' + r4(sb)));
        if (sb > 1 + 1e-12) throw new Err('On obtient sin ' + an[kb] + ' = ' + r4(sb) + ', supérieur à 1. Ce triangle n’existe pas');
        var b1 = Math.asin(Math.min(1, sb)) / D2R, b2 = 180 - b1, base = JSON.parse(JSON.stringify(o));
        o.A[kb] = b1; o.st.push(L(an[kb] + ' = sin⁻¹(' + r4(sb) + ') = <b>' + r4(b1) + '°</b>'));
        if (b2 + o.A[ka] < 180 - 1e-9 && Math.abs(b1 - 90) > 1e-9) {
          var o2 = base; o2.A[kb] = b2; o2.st.push('L’angle ' + L(an[kb] + ' = 180° − ' + r4(b1) + '° = <b>' + r4(b2) + '°</b>') + ' convient aussi (un sinus correspond à deux angles) : il y a donc <b>deux triangles</b>.');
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
        q.st.push('Loi des sinus : ' + L(nm[i] + ' = ' + nm[kk] + '·sin ' + an[i] + ' ÷ sin ' + an[kk] + ' = ' + r4(q.S[kk]) + '·sin ' + r4(q.A[i]) + '° ÷ sin ' + r4(q.A[kk]) + '° = <b>' + r4(q.S[i]) + '</b>'));
      });
      var ar = 0.5 * q.S[0] * q.S[1] * Math.sin(q.A[2] * D2R);
      q.st.push('Aire : ' + L('S = ½·a·b·sin γ = ½·' + r4(q.S[0]) + '·' + r4(q.S[1]) + '·sin ' + r4(q.A[2]) + '° = <b>' + r4(ar) + '</b>'));
      q.st.push('Rayon du cercle circonscrit : ' + L('R = a ÷ (2 sin α) = <b>' + r4(q.S[0] / (2 * Math.sin(q.A[0] * D2R))) + '</b>'));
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
    return '<svg viewBox="0 0 310 200" class="cx-trisvg" role="img" aria-label="Schéma du triangle"><path d="M' + A1 + 'L' + B1 + 'L' + C1 + 'Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/>' +
      '<g fill="#eef1f8" font-size="14" text-anchor="middle"><text x="' + (A1[0] - 10) + '" y="' + (A1[1] + 14) + '">A</text><text x="' + (B1[0] + 10) + '" y="' + (B1[1] + 14) + '">B</text><text x="' + C1[0] + '" y="' + (C1[1] - 8) + '">C</text></g>' +
      '<g fill="#ecca83" font-size="13" text-anchor="middle"><text x="' + mc[0] + '" y="' + mc[1] + '">c=' + r4(c) + '</text><text x="' + ma[0] + '" y="' + ma[1] + '" text-anchor="start">a=' + r4(a) + '</text><text x="' + mb[0] + '" y="' + mb[1] + '" text-anchor="end">b=' + r4(b) + '</text></g>' +
      '<g fill="#a1abc2" font-size="11" text-anchor="middle"><text x="' + (A1[0] + 22) + '" y="' + (A1[1] - 6) + '">α=' + r4(q.A[0]) + '°</text><text x="' + (B1[0] - 24) + '" y="' + (B1[1] - 6) + '">β=' + r4(q.A[1]) + '°</text><text x="' + C1[0] + '" y="' + (C1[1] + 20) + '">γ=' + r4(q.A[2]) + '°</text></g></svg>';
  }
  $('tr-go').addEventListener('click', function () {
    var o = $('tr-out');
    function g(id) { var s = $(id).value.trim(); if (!s) return null; var v = numIn(id); if (isNaN(v)) throw new Err('"' + s + '" n’est pas un nombre'); return v; }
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
    if (!s) throw new Err('Nombre complexe manquant');
    var re = 0, im = 0, terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== s.replace(/^\+/, '') && terms.join('') !== s) throw new Err('Je n’ai pas compris "' + s + '". Écrivez par exemple 3+4i');
    terms.forEach(function (t) {
      if (/i$/.test(t)) { var c = t.slice(0, -1).replace(/\*$/, ''); var v = c === '' || c === '+' ? 1 : c === '-' ? -1 : Number(c); if (!isFinite(v)) throw new Err('Je n’ai pas compris "' + t + '"'); im += v; }
      else { var w = Number(t); if (!isFinite(w)) throw new Err('Je n’ai pas compris "' + t + '"'); re += w; }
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
      out.push('Addition : réel avec réel, imaginaire avec imaginaire. ' + L('z₁ + z₂ = <b>' + fz([a + c, b + d]) + '</b>') + ', &nbsp;' + L('z₁ − z₂ = <b>' + fz([a - c, b - d]) + '</b>'));
      out.push('Multiplication : chaque terme par chaque terme, et' + L('i² = −1') + ': ' + L('(' + fz(z1) + ')(' + fz(z2) + ') = ' + fmtN(clean(a * c)) + ' + ' + P(clean(a * d)) + 'i + ' + P(clean(b * c)) + 'i + ' + P(clean(b * d)) + 'i² = <b>' + fz([a * c - b * d, a * d + b * c]) + '</b>'));
      var m2 = c * c + d * d;
      if (m2) out.push('Division : on multiplie numérateur et dénominateur par le conjugué de z₂, ' + L('z̄₂ = ' + fz([c, -d])) + ': le dénominateur ' + L(fmtN(c) + '² + ' + P(d) + '² = ' + fmtN(clean(m2))) + ', donc ' + L('z₁ ÷ z₂ = <b>' + fz([(a * c + b * d) / m2, (b * c - a * d) / m2]) + '</b>'));
      var r = Math.sqrt(a * a + b * b), th = argD(z1);
      out.push('Module : ' + L('|z₁| = √(' + P(a) + '² + ' + P(b) + '²) = <b>' + r4(r) + '</b>') + (exact(r) ? ' ' + L('= ' + exact(r)) : ''));
      out.push('Argument : ' + L('θ = ' + r4(th) + '°') + ' <small>(' + (a < 0 ? 'Dans le quadrant ' + (b >= 0 ? '2' : '3') + ', donc tan⁻¹(b/a) ne suffit pas : on ajoute ou on retire 180°' : 'tan⁻¹(b ÷ a)') + ')</small>');
      out.push('Sous forme polaire : ' + L('z₁ = <b>' + r4(r) + ' cis ' + r4(th) + '°</b>'));
      if (!isNaN(n) && n === Math.round(n) && Math.abs(n) <= 50) {
        var rn = Math.pow(r, n), tn = th * n, zn = [rn * Math.cos(tn * D2R), rn * Math.sin(tn * D2R)];
        out.push('Formule de De Moivre : ' + L('z₁^' + fmtN(n) + ' = ' + r4(r) + '^' + fmtN(n) + ' cis(' + fmtN(n) + '·' + r4(th) + '°) = ' + r4(rn) + ' cis ' + r4(tn) + '° = <b>' + fz(zn) + '</b>'));
      }
      out.push(lessonLink('z'));
      o.innerHTML = out.map(li).join('');
    } catch (e) { if (!(e instanceof Err)) throw e; err('z-out', e); }
  });
  function parseV(s) {
    var p = String(s).replace(/[()\[\]{}]/g, '').replace(/[−–]/g, '-').split(/[,;\s]+/).filter(Boolean).map(Number);
    if (p.length < 2 || p.length > 3 || p.some(function (v) { return !isFinite(v); })) throw new Err('Écrivez un vecteur comme (1, 2, 2)');
    return p;
  }
  $('v-go').addEventListener('click', function () {
    var o = $('v-out'), out = [];
    try {
      var u = parseV($('v-1').value), v = parseV($('v-2').value);
      if (u.length !== v.length) throw new Err('Les deux vecteurs doivent avoir le même nombre de composantes');
      used('vector');
      function vs(x) { return '(' + x.map(function (q) { return fmtN(clean(q)); }).join(', ') + ')'; }
      function len(x, nm2) { var s2 = x.reduce(function (s, q) { return s + q * q; }, 0), l = Math.sqrt(s2); out.push('Norme : ' + L('|' + nm2 + '| = √(' + x.map(function (q) { return P(q) + '²'; }).join(' + ') + ') = √' + fmtN(clean(s2)) + ' = <b>' + r4(l) + '</b>')); return l; }
      out.push(L('u + v = <b>' + vs(u.map(function (q, i) { return q + v[i]; })) + '</b>') + ', &nbsp;' + L('u − v = <b>' + vs(u.map(function (q, i) { return q - v[i]; })) + '</b>'));
      var lu = len(u, 'u'), lv = len(v, 'v'), dot = clean(u.reduce(function (s, q, i) { return s + q * v[i]; }, 0));
      out.push('Produit scalaire : composante par composante, puis on additionne. ' + L('u·v = ' + u.map(function (q, i) { return P(q) + '·' + P(v[i]); }).join(' + ') + ' = <b>' + fmtN(dot) + '</b>'));
      if (lu && lv) {
        var cs = dot / (lu * lv), ang = Math.acos(Math.max(-1, Math.min(1, cs))) / D2R;
        out.push('Angle entre eux : ' + L('cos θ = u·v ÷ (|u|·|v|) = ' + fmtN(dot) + ' ÷ (' + r4(lu) + '·' + r4(lv) + ') = ' + r4(cs)) + ', ' + L('θ = <b>' + r4(ang) + '°</b>') + (dot === 0 ? ' — <b>ils sont perpendiculaires</b> (produit scalaire nul).' : ''));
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
  var TOPICS = [['trigo', 'Trigonométrie'], ['sinusim', 'Lois des sinus et des cosinus'], ['chezkot', 'Puissances et racines'], ['logaritm', 'Logarithmes'], ['gdila', 'Croissance et décroissance'], ['histabrut', 'Probabilités'], ['stiya', 'Statistiques'], ['normalit', 'Loi normale'], ['shorashim', 'Équation du second degré'], ['seder', 'Priorité des opérations'], ['shvarim', 'Fractions'], ['other', 'Autre']];
  var TOPIC_OF = { trig: 'trigo', log: 'logaritm', pow: 'chezkot', prob: 'histabrut', frac: 'shvarim', order: 'seder' };
  function tName(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i][0] === id) return TOPICS[i][1]; return 'Autre'; }
  function api(path, body) {
    var o = body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ uid: st.uid }, body)) } : {};
    return fetch(API + path, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Err(j.error || 'Un problème est survenu'); return j; }); }, function () { throw new Err('La banque commune est injoignable pour le moment. Réessayez dans un instant.'); });
  }
  // תשובה מחושבת מקומית, במצב הזוויות של התרגיל
  function answerOf(e, ang) {
    try { var save0 = st.ang; st.ang = ang; var r = compute(e); st.ang = save0; return fmtN(r.v) + (isAngleOut(r.tree) ? '°' : ''); }
    catch (er) { st.ang = save0; return '?'; }
  }
  // ---------- לשלוח למאגר ----------
  $('cx-tobank').addEventListener('click', function () {
    var e = inp.value.trim();
    if (!e || !justEval || lastVal == null) { why.innerHTML = '<b>Calculez d’abord.</b> Écrivez un exercice, appuyez sur =, puis partagez-le dans la banque.'; return; }
    if (/Ans|\bA\b|\bB\b/.test(e)) { why.innerHTML = '<b>Ans, A et B ne sont enregistrés que sur votre téléphone.</b> Pour partager, écrivez l’exercice avec les nombres eux-mêmes.'; return; }
    var guess = TOPIC_OF[lessonKey(lastTree)] || 'other';
    extra.innerHTML = '<div class="cx-vfix"><b>📤 Partager dans la banque commune</b>' +
      '<label for="bk-topic">Sujet</label><select id="bk-topic">' + TOPICS.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === guess ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>' +
      '<label for="bk-title">Titre court <span class="opt">(facultatif, par exemple « Angle dans un triangle »)</span></label><input id="bk-title" type="text" maxlength="60" autocomplete="off">' +
      '<button type="button" class="btn btn-gold btn-sm" id="bk-send">Partager</button><small>Seul l’exercice est partagé, sans nom ni détails. La réponse est recalculée chez chacun.</small></div>';
    $('bk-send').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      api('/add', { e: e, ang: st.ang, topic: $('bk-topic').value, lv: st.lv || 0, title: $('bk-title').value.trim() }).then(function (j) {
        used('bank_add');
        extra.innerHTML = '<span>✓ ' + (j.dup ? 'Cet exercice est déjà dans la banque. Merci !' : 'Ajouté à la banque. Merci d’aider tout le monde !') + ' <button type="button" class="linkish" data-gotab="bank">Voir la banque</button></span>';
      }).catch(function (er) { btn.disabled = false; extra.insertAdjacentHTML('beforeend', '<span class="bad">' + esc(er.msg || '') + '</span>'); });
    });
  });
  // ---------- לשונית המאגר ----------
  var ADMIN = (location.search.match(/[?&]admin=([^&]+)/) || [])[1] || '';
  $('bk-topic-f').innerHTML = '<option value="">Tous les sujets</option>' + TOPICS.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('');
  var bankItems = [];
  function bankLoad() {
    var box = $('bk-list'), q = '?topic=' + $('bk-topic-f').value + '&sort=' + $('bk-sort').value + ($('bk-mine').checked && st.lv ? '&lv=' + st.lv : '');
    box.innerHTML = '<p class="note">Chargement…</p>';
    api('/list' + q).then(function (j) {
      bankItems = j.items || [];
      $('bk-count').textContent = j.total ? 'La banque contient ' + j.total + ' exercices' : '';
      if (!bankItems.length) { box.innerHTML = '<p class="note">Pas encore d’exercices ici. Soyez les premiers : calculez un exercice et appuyez sur « 📤 Vers la banque ».</p>'; return; }
      box.innerHTML = bankItems.map(function (it, i) {
        return '<div class="cx-g cx-bk"><div class="cx-bkh"><span class="pill">' + esc(tName(it.topic)) + (it.lv ? ' · ' + it.lv + ' unités' : '') + '</span>' + (it.ang === 'rad' ? '<span class="pill">Radians</span>' : '') + '</div>' +
          (it.title ? '<b>' + esc(it.title) + '</b>' : '') +
          '<p dir="ltr" class="cx-bke">' + esc(it.e) + ' = <b>' + esc(answerOf(it.e, it.ang)) + '</b></p>' +
          '<div class="btns"><button type="button" class="btn btn-line btn-sm" data-bk="open" data-i="' + i + '">🧮 Ouvrir avec les étapes</button><button type="button" class="linkish" data-bk="like" data-i="' + i + '" aria-label="J’aime">👍 ' + (it.likes || 0) + '</button><button type="button" class="linkish" data-bk="report" data-i="' + i + '">🚩 Signaler</button></div></div>';
      }).join('');
    }).catch(function (er) { box.innerHTML = '<p class="note">' + esc(er.msg || '') + '</p>'; });
  }
  $('bk-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bk]'); if (!b) return;
    var it = bankItems[+b.dataset.i]; if (!it) return;
    if (b.dataset.bk === 'open') { tryIt(it.e, it.ang); used('bank_open'); return; }
    if (b.dataset.bk === 'report' && !confirm('Signaler cet exercice ? Après plusieurs signalements, il est retiré de la banque.')) return;
    b.disabled = true;
    api('/' + b.dataset.bk, { id: it.id }).then(function (j) {
      if (b.dataset.bk === 'like') { if (!j.again) it.likes = (it.likes || 0) + 1; b.textContent = '👍 ' + it.likes; }
      else b.textContent = '✓ Merci, signalé';
    }).catch(function () { b.disabled = false; });
  });
  ['bk-topic-f', 'bk-sort', 'bk-mine'].forEach(function (id) { $(id).addEventListener('change', bankLoad); });
  $('cx-t-bank').addEventListener('click', function () { if (!bankItems.length) bankLoad(); });
  // ניהול (רק עם המפתח של גילעד בקישור): התרגילים שדווחו
  if (ADMIN) {
    $('bk-admin').hidden = false;
    var adm = function () {
      fetch(API + '/admin/list?key=' + encodeURIComponent(ADMIN)).then(function (r) { return r.json(); }).then(function (j) {
        $('bk-admin').innerHTML = '<h3>Gestion : exercices signalés</h3><p class="note">Total dans la banque : ' + (j.total || 0) + '</p>' + ((j.items || []).map(function (it) {
          return '<div class="cx-g"><p dir="ltr">' + esc(it.e) + '</p><p>' + esc(it.title || '') + ' · ' + it.reports + ' signalements' + (it.hidden ? ' · Masqué' : '') + '</p><div class="btns"><button type="button" class="btn btn-line btn-sm" data-adm="keep" data-id="' + it.id + '">Conserver</button><button type="button" class="btn btn-no btn-sm" data-adm="delete" data-id="' + it.id + '">Supprimer</button></div></div>';
        }).join('') || '<p>Aucun signalement. 🙂</p>');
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
    if (noKeys) $('cx-keyseq').innerHTML = '<p class="note">🔑 Une calculatrice ordinaire ne résout pas les équations. À l’examen, écrivez ces étapes vous-même et utilisez la calculatrice seulement pour les calculs.</p>';
    if (lessonK) $('cx-lesson').innerHTML = lessonLink(lessonK);
  }
  function finalBox(main, more) { return '<div class="cx-ans"><span>Réponse :</span> <b dir="ltr">' + main + '</b></div>' + (more || ''); }
  // שלבים לחישוב רגיל
  function steps(r) {
    var lines = [];
    if (r.rec.length > 1 || (r.rec.length === 1 && r.rec[0].n !== r.tree && !(r.tree.t === 'par' && r.tree.a === r.rec[0].n))) {
      lines.push('L’exercice : ' + L(esc(show(r.tree, st.ang))));
      r.rec.forEach(function (s, i) { lines.push('Étape ' + (i + 1) + ': ' + recLine(s)); });
      if (r.rec.length >= 14) lines.push('<small>D’autres étapes suivent la même méthode…</small>');
    } else if (r.rec.length === 1) lines.push(recLine(r.rec[0]));
    var deg = isAngleOut(r.tree) ? '°' : '', fx = fixed(r.v), ex = exact(r.v), fr = toFrac(r.v);
    var more = '';
    if (fx) more += '<p>Arrondi à' + (st.fix === 1 ? '1 chiffre' : st.fix + ' chiffres') + ' après la virgule : <b dir="ltr">' + fx + deg + '</b></p>';
    if (ex) more += '<p>Valeur exacte : <b dir="ltr">' + ex + '</b></p>';
    else if (fr) more += '<p>En fraction : <b dir="ltr">' + (fr[0] < 0 ? '−' : '') + Math.abs(fr[0]) + '/' + fr[1] + '</b></p>';
    if (lines.length > 1) more += '<p class="note">💡 Comme au bagrout : écrivez l’exercice, remplacez les valeurs et n’arrondissez que la réponse finale.</p>';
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
      if (ints && Math.abs(g) > 1) return { s: fmtN(g) + '(' + polyS(0, b / g, c / g, v) + ')', how: 'On met en facteur ' + fmtN(g) };
      return null;
    }
    if (!c) {
      var g2 = [a, b].every(function (k) { return k === Math.round(k); }) ? gcdI(a, b) : 1; if (a < 0) g2 = -g2;
      var pre = (Math.abs(g2) === 1 ? (g2 < 0 ? '−' : '') : fmtN(g2)) + v;
      return { s: pre + '(' + polyS(0, a / g2, b / g2, v) + ')', how: 'Tous les termes contiennent ' + v + ', on met donc ' + pre + ' en facteur commun' };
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
      ? 'On cherche deux nombres dont le produit est ' + L(fmtN(c)) + ' et la somme ' + L(fmtN(b)) + ': ' + L(fmtN(clean(-r1))) + ' et' + L(fmtN(clean(-r2)))
      : (!b && a > 0 && c < 0 ? 'C’est une différence de deux carrés : ' + L('A² − B² = (A − B)(A + B)') : 'On trouve les racines avec la formule, ' + L(v + ' = ' + fracS(clean(r1)) + (D ? ', ' + fracS(clean(r2)) : '')) + ', puis ' + L(polyS(a, b, c, v) + ' = a(' + v + ' − ' + v + '₁)(' + v + ' − ' + v + '₂)'));
    return { s: s, how: how };
  }
  function solveOne(Ls, Rs, v) {
    var Ls2 = side(Ls), Rs2 = side(Rs), g = function (t) { return v === 'y' ? Ls2.f(0, t) - Rs2.f(0, t) : Ls2.f(t) - Rs2.f(t); };
    var lines = ['L’équation : ' + L(esc(show(Ls2.tree, st.ang)) + ' = ' + esc(show(Rs2.tree, st.ang)))], pc = poly2(g), ansS, lk = 'eq';
    if (pc) {
      var a = pc[0], b = pc[1], c = pc[2];
      if (!a && !b) { lines.push('Après simplification, le terme en' + v + ' s’annule et il reste ' + L(fmtN(-c) + ' = 0') + '.'); ansS = c ? 'Aucune solution' : 'Tout ' + v + ' convient'; sheet(lines, finalBox(ansS), lk, true); return ansS; }
      if (!a) {
        lines.push('On change de membre : les termes en ' + v + ' d’un côté et les nombres de l’autre : ' + L(coef(b, v, true) + ' = ' + fmtN(-c)));
        var x0 = clean(-c / b);
        lines.push('On divise par' + fmtN(b) + ': ' + L(v + ' = ' + fmtN(-c) + ' ÷ ' + P(b) + ' = <b>' + fracS(x0) + '</b>'));
        lines.push('Vérification : on remplace ' + L(v + ' = ' + fmtN(x0)) + ' dans les deux membres et on obtient ' + L(fS(v === 'y' ? Ls2.f(0, x0) : Ls2.f(x0)) + ' = ' + fS(v === 'y' ? Rs2.f(0, x0) : Rs2.f(x0))) + ' ✓');
        ansS = v + ' = ' + fracS(x0);
        sheet(lines, finalBox(ansS, x0 !== Math.round(x0) ? '<p>En décimal : <b dir="ltr">' + fS(x0) + '</b></p>' : ''), lk, true); return ansS;
      }
      lk = 'sq';
      lines.push('On passe tout dans un membre et on ordonne : ' + L(polyS(a, b, c, v) + ' = 0'));
      var D = clean(b * b - 4 * a * c), fp = factorPoly(a, b, c, v);
      if (D < 0) {
        lines.push('Le discriminant : ' + L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(D)) + '. Il est négatif, il n’y a donc pas de solution.');
        ansS = 'Aucune solution'; sheet(lines, finalBox(ansS, '<p class="note">La parabole ne coupe pas l’axe ' + v + '.</p>'), lk, true); return ansS;
      }
      var r1 = clean((-b + Math.sqrt(D)) / (2 * a)), r2 = clean((-b - Math.sqrt(D)) / (2 * a)), lo = Math.min(r1, r2), hi = Math.max(r1, r2);
      if (fp) {
        lines.push('On factorise. ' + fp.how + ':');
        lines.push(L(fp.s + ' = 0'));
        lines.push('Un produit est nul quand l’un de ses facteurs est nul, donc :');
      } else {
        lines.push('Pas de factorisation simple : on utilise la formule des racines. ' + L('a = ' + fmtN(a) + ', b = ' + fmtN(b) + ', c = ' + fmtN(c)));
        lines.push(L('Δ = b² − 4ac = ' + P(b) + '² − 4·' + P(a) + '·' + P(c) + ' = ' + fmtN(D)));
        lines.push(L(v + '₁,₂ = (−b ± √Δ) ÷ 2a = (' + fmtN(-b) + ' ± √' + fmtN(D) + ') ÷ ' + fmtN(2 * a)));
      }
      var irr = !fp && !(ratRoot(lo) && ratRoot(hi)), r3 = function (q) { return irr ? fmtN(+q.toFixed(3)) : fracS(q); }, eqs = irr ? ' ≈ ' : ' = ';
      ansS = D === 0 ? v + eqs + r3(r1) : v + '₁' + eqs + r3(lo) + ',  ' + v + '₂' + eqs + r3(hi);
      lines.push(L('<b>' + ansS + '</b>'));
      var km = sqrtSimp(Math.round(D)), sq = D === Math.round(D) ? (km[0] === 1 ? '' : km[0]) + '√' + km[1] : '√' + fmtN(D);
      var more = irr ? '<p>Valeur exacte : <b dir="ltr">' + v + ' = (' + fmtN(-b) + ' ± ' + sq + ') ÷ ' + fmtN(2 * a) + '</b></p><p class="note">Arrondi à 3 chiffres. Au bagrout, on arrondit selon la consigne, et seulement à la fin.</p>' : '';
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
        lines.push('Il y a ' + v + ' au dénominateur. Domaine de définition : ' + dens.map(function (d) { return L(esc(show(d, st.ang)) + ' ≠ 0'); }).join(', ') + '.');
        lines.push('On multiplie les deux membres par' + (dens.length > 1 ? 'le dénominateur commun ' : 'le dénominateur ') + L(dens.map(function (d) { var q = show(d, st.ang); return /^\(.*\)$/.test(q) ? esc(q) : '(' + esc(q) + ')'; }).join('')) + ' et on ordonne : ' + L(polyS(hc[0], hc[1], hc[2], v) + ' = 0'));
        var A2 = hc[0], B2 = hc[1], C2 = hc[2], cand = [];
        if (!A2) cand = [clean(-C2 / B2)];
        else { var DD = clean(B2 * B2 - 4 * A2 * C2); if (DD >= 0) { cand = [clean((-B2 - Math.sqrt(DD)) / (2 * A2)), clean((-B2 + Math.sqrt(DD)) / (2 * A2))].sort(function (p, q) { return p - q; }); if (DD === 0) cand = [cand[0]]; } lines.push(L('Δ = ' + fmtN(DD)) + (DD < 0 ? ', négatif : aucune solution.' : ', donc ' + L(cand.map(function (c) { return v + ' = ' + fracS(c); }).join(', ')))); }
        var good = cand.filter(function (c) { return Math.abs(dv(c)) > 1e-9; }), bad = cand.filter(function (c) { return Math.abs(dv(c)) <= 1e-9; });
        if (bad.length) lines.push('On rejette ' + L(bad.map(function (c) { return v + ' = ' + fracS(c); }).join(', ')) + ', car il annule un dénominateur (hors du domaine).');
        ansS = good.length ? good.map(function (c, i) { return v + (good.length > 1 ? '₁₂'[i] : '') + ' = ' + fracS(c); }).join(',  ') : 'Aucune solution';
        lines.push(L('<b>' + ansS + '</b>'));
        sheet(lines, finalBox(ansS, '<p class="note">💡 Vérifiez toujours que la solution n’annule pas un dénominateur.</p>'), 'eq', true); return ansS;
      }
    }
    // לא קווית ולא ריבועית: פתרון מספרי
    var trig = /sin|cos|tan/.test(Ls + Rs), from = trig && st.ang === 'deg' ? 0 : -100, to = trig && st.ang === 'deg' ? 360 : 100;
    var rs = roots(g, from, to).slice(0, 8);
    lines.push('Ce n’est pas une équation du premier ou du second degré. La calculatrice cherche des solutions numériques entre ' + fmtN(from) + ' et' + fmtN(to) + (trig ? ' (en degrés, sur un tour)' : '') + '.');
    if (/\^/.test(Ls + Rs) && !trig) lines.push('<small>Dans une équation exponentielle comme ' + L('aˣ = b') + ', au bagrout on écrit ' + L('x = log(b) ÷ log(a)') + '.</small>');
    if (trig) lines.push('<small>Au bagrout, on écrit la solution générale, par exemple ' + L('x = α + 360°k') + ' ou ' + L('x = 180° − α + 360°k') + '.</small>');
    ansS = rs.length ? rs.map(function (r, i) { var rr = ratRoot(clean(+r.toPrecision(9))), ex = rr && Math.abs(g(rr[0] / rr[1])) < 1e-9; return v + (rs.length > 1 ? '₁₂₃₄₅₆₇₈'[i] : '') + (ex ? ' = ' + fracS(rr[0] / rr[1]) : ' ≈ ' + fmtN(+r.toFixed(4))); }).join(',  ') : 'aucune solution trouvée dans l’intervalle';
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
    var lines = ['Les équations : (1) ' + L(esc(iL === 0 ? L1.txt : Q.txt)) + ' &nbsp; (2) ' + L(esc(iL === 0 ? Q.txt : L1.txt))];
    var byY = L1.b !== 0, m, k, other, h;
    if (byY) { m = clean(-L1.a / L1.b); k = clean(L1.c / L1.b); lines.push('L’équation (' + (iL + 1) + ') est du premier degré. On en isole y : ' + L('y = ' + linS(m, k, 'x'))); h = function (t) { return Q.g(t, m * t + k); }; }
    else { k = clean(L1.c / L1.a); lines.push('De l’équation (' + (iL + 1) + '): ' + L('x = ' + fracS(k))); h = function (t) { return Q.g(k, t); }; }
    var u = byY ? 'x' : 'y', pc = poly2(h);
    if (!pc) throw new Err('Après substitution, on obtient une équation de degré supérieur à 2. Cet outil résout les systèmes où la substitution donne une équation du premier ou du second degré');
    lines.push('On remplace dans l’équation (' + (2 - iL) + ') et on ordonne. On obtient une équation à une inconnue : ' + L(polyS(pc[0], pc[1], pc[2], u) + ' = 0'));
    var sols = [], A = pc[0], B = pc[1], C = pc[2];
    if (!A) { if (!B) throw new Err(C ? 'Le système n’a pas de solution' : 'Il y a une infinité de solutions'); sols = [clean(-C / B)]; lines.push(L(u + ' = ' + fracS(sols[0]))); }
    else {
      var D = clean(B * B - 4 * A * C), fp = factorPoly(A, B, C, u);
      if (D < 0) { lines.push(L('Δ = ' + fmtN(D)) + ', négatif : le système <b>n’a pas de solution</b> (la droite ne coupe pas la courbe).'); sheet(lines, finalBox('Aucune solution'), 'sys', true); return 'Aucune solution'; }
      sols = D === 0 ? [clean(-B / (2 * A))] : [clean((-B - Math.sqrt(D)) / (2 * A)), clean((-B + Math.sqrt(D)) / (2 * A))].sort(function (p, q) { return p - q; });
      lines.push(fp ? 'On factorise : ' + L(fp.s + ' = 0') : 'Avec la formule des racines : ' + L('Δ = ' + fmtN(D)));
      lines.push(L(sols.map(function (x, i) { return u + (sols.length > 1 ? '₁₂'[i] : '') + ' = ' + fracS(x); }).join(',  ')));
    }
    var pts = sols.map(function (t) { return byY ? [t, clean(m * t + k)] : [k, t]; });
    lines.push('On remplace chaque ' + u + ' dans l’équation du premier degré pour trouver ' + (byY ? 'y' : 'x') + ': ' + pts.map(function (p) { return L(byY ? 'x = ' + fracS(p[0]) + ' ⇐ y = ' + fracS(p[1]) : 'y = ' + fracS(p[1]) + ' ⇐ x = ' + fracS(p[0])); }).join(' ; '));
    var bad = pts.filter(function (p) { return Math.abs(Q.g(p[0], p[1])) > 1e-6; });
    lines.push('Vérification dans les deux équations' + (bad.length ? ': un point ne convient pas et il est rejeté.' : ' ✓'));
    pts = pts.filter(function (p) { return Math.abs(Q.g(p[0], p[1])) <= 1e-6; });
    var ansS = pts.length ? pts.map(function (p) { return '(' + fracS(p[0]) + ', ' + fracS(p[1]) + ')'; }).join('  ') : 'Aucune solution';
    sheet(lines, finalBox(ansS, '<p class="note">' + (pts.length > 1 ? 'Les deux points d’intersection' : 'Le point d’intersection') + ' de la droite et de la courbe, sous la forme (x, y).</p>'), 'sys', true);
    return ansS;
  }
  function solveSys(e1, e2) {
    var c1 = linCoef(e1), c2 = linCoef(e2);
    if (!c1.ok && !c2.ok) throw new Err('Aucune des deux équations n’est du premier degré. Cet outil résout les systèmes dont au moins une équation est du premier degré (comme dans la plupart des bagrouts)');
    if (!c1.ok || !c2.ok) return c1.ok ? solveSubst(c1, c2, 0) : solveSubst(c2, c1, 1);
    function lin(eq, i) {
      var pr = eq.split('=');
      var A = side(pr[0]), B = side(pr[1]), g = function (x, y) { return A.f(x, y) - B.f(x, y); };
      var c0 = g(0, 0), a = clean(g(1, 0) - c0), b = clean(g(0, 1) - c0);
      var ok = [[2, 3], [-1.5, 0.5], [4, -2]].every(function (p) { var v = g(p[0], p[1]); return isFinite(v) && near(v, a * p[0] + b * p[1] + c0); });
      if (!ok) throw new Err('L’équation ' + (i + 1) + ' n’est pas du premier degré. Cet outil résout ici les systèmes de deux équations du premier degré');
      return { a: a, b: b, c: clean(-c0), txt: show(A.tree, st.ang) + ' = ' + show(B.tree, st.ang) };
    }
    var q1 = lin(e1, 0), q2 = lin(e2, 1), lines = [];
    function eqS(q) { return L((q.a ? coef(q.a, 'x', true) : '') + (q.b ? coef(q.b, 'y', !q.a) : '') + ' = ' + fmtN(q.c)); }
    lines.push('Les équations : (1) ' + L(esc(q1.txt)) + ' &nbsp; (2) ' + L(esc(q2.txt)));
    lines.push('On ordonne chaque équation : (1) ' + eqS(q1) + ' &nbsp; (2) ' + eqS(q2));
    var D = clean(q1.a * q2.b - q2.a * q1.b), ansS;
    if (D === 0) {
      var same = clean(q1.a * q2.c - q2.a * q1.c) === 0 && clean(q1.b * q2.c - q2.b * q1.c) === 0;
      ansS = same ? 'Une infinité de solutions' : 'Aucune solution';
      lines.push(same ? 'Les deux équations représentent la même droite.' : 'Les droites sont parallèles et ne se coupent pas.');
      sheet(lines, finalBox(ansS), 'sys', true); return ansS;
    }
    var x, y;
    if (q1.a && q2.a) {
      lines.push('On élimine x : on multiplie (1) par' + fmtN(q2.a) + ' et (2) par' + fmtN(q1.a) + ', puis on soustrait.');
      var ky = clean(q1.b * q2.a - q2.b * q1.a), kc = clean(q1.c * q2.a - q2.c * q1.a);
      y = clean(kc / ky);
      lines.push('Il reste : ' + L(coef(ky, 'y', true) + ' = ' + fmtN(kc)) + ', donc ' + L('y = <b>' + fracS(y) + '</b>'));
      x = clean((q1.c - q1.b * y) / q1.a);
      lines.push('On remplace y dans l’équation (1) : ' + L(coef(q1.a, 'x', true) + ' = ' + fmtN(q1.c) + ' − ' + P(q1.b) + '·' + P(y)) + ', donc ' + L('x = <b>' + fracS(x) + '</b>'));
    } else {
      var qa = q1.a ? q2 : q1, qb = q1.a ? q1 : q2; // qa בלי x
      y = clean(qa.c / qa.b);
      lines.push('L’une des équations n’a pas de x : on en tire y : ' + L('y = ' + fmtN(qa.c) + ' ÷ ' + P(qa.b) + ' = <b>' + fracS(y) + '</b>'));
      x = clean((qb.c - qb.b * y) / qb.a);
      lines.push('On remplace dans l’autre : ' + L('x = (' + fmtN(qb.c) + ' − ' + P(qb.b) + '·' + P(y) + ') ÷ ' + P(qb.a) + ' = <b>' + fracS(x) + '</b>'));
    }
    lines.push('Vérification dans l’équation (2) : ' + L(fS(q2.a * x + q2.b * y) + ' = ' + fmtN(q2.c)) + ' ✓');
    ansS = 'x = ' + fracS(x) + ',  y = ' + fracS(y);
    sheet(lines, finalBox(ansS, '<p class="note">Point d’intersection des deux droites : <b dir="ltr">(' + fracS(x) + ', ' + fracS(y) + ')</b></p>'), 'sys', true);
    return ansS;
  }
  function factorExpr(e, v) {
    var S = side(e), g = function (t) { return v === 'y' ? S.f(0, t) : S.f(t); }, pc = poly2(g);
    var lines = ['L’expression : ' + L(esc(show(S.tree, st.ang)))];
    if (!pc || (!pc[0] && !pc[1])) throw new Err('On peut factoriser une expression du premier ou du second degré en' + v + '. Pour résoudre, écrivez une équation avec =');
    var a = pc[0], b = pc[1], c = pc[2];
    lines.push('On ordonne : ' + L(polyS(a, b, c, v)));
    var fp = factorPoly(a, b, c, v), ansS;
    if (fp) { lines.push(fp.how + '.'); ansS = fp.s; lines.push('Vérification : on développe et on retrouve' + L(polyS(a, b, c, v)) + ' ✓'); }
    else {
      var D = clean(b * b - 4 * a * c);
      lines.push(a ? 'Le discriminant ' + L('Δ = ' + fmtN(D)) + (D < 0 ? ' est négatif : pas de factorisation.' : ' n’est pas le carré d’un nombre rationnel : pas de factorisation simple.') : 'Pas de facteur commun.');
      ansS = 'Ne se factorise pas';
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
      if (parts.length > 1 || e.split('=').length !== 2) throw new Err('Je n’ai pas compris l’exercice');
      var pr0 = e.split('='), A0 = side(pr0[0]), B0 = side(pr0[1]), va = A0.f(0), vb = B0.f(0);
      var okEq = near(va, vb);
      sheet([L(esc(show(A0.tree, st.ang)) + ' = ' + fS(va)), L(esc(show(B0.tree, st.ang)) + ' = ' + fS(vb))], finalBox(okEq ? '✓ Correct' : '✗ Pas égal'), null, false);
      ansS = okEq ? '✓ Correct, les deux membres sont égaux' : '✗ Pas égal : ' + fS(va) + ' ≠ ' + fS(vb);
      shownE = show(A0.tree, st.ang) + ' = ' + show(B0.tree, st.ang);
    } else if (vs.x && vs.y) {
      if (parts.length !== 2 || parts.some(function (p) { return p.split('=').length !== 2; })) throw new Err('Avec x et y, il faut deux équations séparées par une virgule. Par exemple : 2x + 3y = 12, x − y = 1');
      ansS = solveSys(parts[0], parts[1]);
      shownE = parts.map(function (p) { var q = p.split('='); return show(side(q[0]).tree, st.ang) + ' = ' + show(side(q[1]).tree, st.ang); }).join(',  ');
      used('solve_sys_inline');
    } else {
      var v = vs.x ? 'x' : 'y';
      if (parts.length !== 1) throw new Err('Avec une seule inconnue, écrivez une seule équation');
      if (hasEq) {
        var pr = e.split('=');
        if (pr.length !== 2) throw new Err('Il faut un seul signe =');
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
    extra.innerHTML = said ? '<span>' + (byVoice ? '🎤 J’ai entendu' : '✍️ J’ai compris') + ': "' + esc(said) + '"</span>' : '';
    if (byVoice) { extra.insertAdjacentHTML('beforeend', '<span><button type="button" class="linkish" data-vfix>✏️ Mal entendu ? Corriger et mémoriser</button></span>'); speak(sayExpr(ansS.replace(/[₁₂]/g, ''))); }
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
