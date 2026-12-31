// כלים ללימודים – תרגול מתמטיקה צעד אחרי צעד (/limudim/matematika/).
// לכל נושא: שיעור קצר שמתנגן כמו סרטון (שלבים + קריינות), ותרגול שבו פותרים פעולה אחת בכל פעם.
// שלושה שלבי קושי. שלושה תרגילים נכונים ברצף מעלים שלב. ההתקדמות נשמרת רק בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  // בדף מסלול התרגול (/limudim/maslul/) ובדף הדו-קרב הקובץ נטען רק בשביל הנושאים והמחוללים
  var DATA_ONLY = !$('mx-app');
  if (DATA_ONLY && !$('ms-app') && !$('mx-data')) return; // mx-data: דף הדו-קרב (/limudim/krav/) צריך רק את המחוללים
  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function used(extra) { if (window.toolUsed) window.toolUsed('matematika', extra); }
  function R(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { var x; do { x = R(a, b); } while (x === 0); return x; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function num(n) { return typeof n === 'number' && n < 0 ? '−' + (-n) : String(n); }
  function p(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function F(n, d) { return '<span class="fr"><span>' + num(n) + '</span><span>' + num(d) + '</span></span>'; }
  function M(s) { return '<mark>' + s + '</mark>'; }
  function he(s) { return '<span class="he" dir="rtl">' + s + '</span>'; }
  function heB(s) { return '<div class="he" dir="rtl">' + s + '</div>'; }
  function fracVal(n, d) { var g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : F(n, d); }
  function lin(a, b, v) {
    v = v || 'x'; var s = '';
    if (a) s = (a === 1 ? '' : a === -1 ? '−' : num(a)) + v;
    if (b) s += s ? (b < 0 ? ' − ' + (-b) : ' + ' + b) : num(b);
    return s || '0';
  }
  function quad(a, b, c) {
    var s = (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x²';
    if (b) s += (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) s += (c < 0 ? ' − ' : ' + ') + Math.abs(c);
    return s + ' = 0';
  }
  function r1(x) { return Math.round(x * 10) / 10; }
  // קריאת תשובה: 7, −3, 2.5, 3/4, 1 1/2, x=4, 25%
  function parseVal(s) {
    s = String(s).trim().replace(/[−–—]/g, '-').replace(/^[a-zA-Zא-ת₁₂]+\s*=\s*/, '').replace(/%$/, '').trim();
    var m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (m) { var w = +m[1]; return (w < 0 ? -1 : 1) * (Math.abs(w) + (+m[2]) / (+m[3])); }
    s = s.replace(/\s+/g, '').replace(/,/g, '.');
    m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) return +m[2] === 0 ? NaN : (+m[1]) / (+m[2]);
    if (/^-?\d*\.?\d+$/.test(s)) return +s;
    return NaN;
  }

  // ---------- ציורים לשיעורים ----------
  function bars(parts) { // [[n,d,'צבע'],...]
    return '<div class="mx-bars">' + parts.map(function (q) {
      var c = ''; for (var i = 0; i < q[1]; i++) c += '<i' + (i < q[0] ? ' class="on' + (q[2] || '') + '"' : '') + '></i>';
      return '<div class="mx-bar">' + c + '</div><div class="mx-bar-l">' + F(q[0], q[1]) + '</div>';
    }).join('') + '</div>';
  }
  function grid100(n) { var c = ''; for (var i = 0; i < 100; i++) c += '<i' + (i < n ? ' class="on"' : '') + '></i>'; return '<div class="mx-grid">' + c + '</div>'; }
  var TRI = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L190 140 L30 20 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M30 124 h16 v16" fill="none" stroke="#dcb769" stroke-width="2"/><text x="110" y="162" fill="#eef1f8" font-size="18" text-anchor="middle">b = 4</text><text x="8" y="85" fill="#eef1f8" font-size="18">a = 3</text><text x="122" y="70" fill="#ecca83" font-size="18">c = ?</text><text x="100" y="40" fill="#a1abc2" font-size="12">hypotenuse</text></svg>';
  var SQ = '<svg viewBox="0 0 260 250" class="mx-svg" aria-hidden="true"><g transform="translate(60,40)"><path d="M0 120 L80 120 L0 60 Z" fill="none" stroke="#86c5e6" stroke-width="2.5"/><rect x="-60" y="60" width="60" height="60" fill="rgba(127,209,168,.25)" stroke="#7fd1a8"/><text x="-30" y="96" fill="#eef1f8" font-size="15" text-anchor="middle">9</text><rect x="0" y="120" width="80" height="80" fill="rgba(134,197,230,.22)" stroke="#86c5e6"/><text x="40" y="165" fill="#eef1f8" font-size="15" text-anchor="middle">16</text><path d="M0 60 L80 120 L140 40 L60 -20 Z" fill="rgba(220,183,105,.22)" stroke="#dcb769"/><text x="70" y="55" fill="#ecca83" font-size="16" text-anchor="middle">25</text></g></svg>';

  // =====================================================================
  //  הנושאים
  // =====================================================================
  var T = [];

  // ---------- 1. סדר פעולות חשבון ----------
  T.push({ id: 'seder', em: '🧮', name: 'Order of Operations', grade: 'Grades 3–6',
    lesson: [
      { m: '3 + 4 × 2 = ?', t: 'What is three plus four times two? Many people answer fourteen. Let\'s see why the answer is eleven.' },
      { m: heB('<ol class="mx-rules"><li><b>Parentheses</b> ( )</li><li><b>Multiplication and division</b> × ÷</li><li><b>Addition and subtraction</b> + −</li></ol>'), t: 'There is a set order. First, whatever is inside the parentheses. Then multiplication and division. Only at the end, addition and subtraction.' },
      { m: '3 + ' + M('4 × 2'), t: 'Our problem has no parentheses, so we start with the multiplication: four times two.' },
      { m: '3 + ' + M('8'), t: 'Four times two is eight. We replace the multiplication with its result.' },
      { m: '3 + 8 = <b class="ok">11</b>', t: 'And only now we add: three plus eight, eleven.' },
      { m: M('(3 + 4)') + ' × 2 = 7 × 2 = <b class="ok">14</b>', t: 'And if we want to add first? We put in parentheses. Parentheses say: calculate me first. Now we get fourteen.' },
      { m: '20 − ' + M('6 ÷ 2') + ' + 1<br>20 − 3 + 1 = <b class="ok">18</b>', t: 'One more rule: when there are several operations on the same level, like subtraction and addition, we go in the order the problem is written, from left to right.' },
      { m: he('Your turn! One operation at each step.'), t: 'Now it\'s your turn. At each step, calculate just one operation, and the problem gets shorter on its own.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 20), b = R(2, 9), c = R(2, 9);
        if (Math.random() < .5) return { ex: a + ' + ' + b + ' × ' + c, steps: [
          { show: a + ' + ' + M(b + ' × ' + c), q: 'What do we calculate first? What is ' + b + ' × ' + c + '?', a: b * c, hint: 'Multiplication comes before addition. Start with ' + b + ' × ' + c + '.' },
          { show: a + ' + ' + M(b * c), q: 'And now: ' + a + ' + ' + (b * c) + ' = ?', a: a + b * c, hint: 'Only addition is left.' }] };
        a = R(1, b * c - 1);
        return { ex: b + ' × ' + c + ' − ' + a, steps: [
          { show: M(b + ' × ' + c) + ' − ' + a, q: 'What do we calculate first? What is ' + b + ' × ' + c + '?', a: b * c, hint: 'Multiplication comes before subtraction.' },
          { show: M(b * c) + ' − ' + a, q: (b * c) + ' − ' + a + ' = ?', a: b * c - a, hint: 'Only subtraction is left.' }] };
      }
      if (lv === 2) {
        var x = R(2, 12), y = R(2, 12), z = R(2, 6), w = R(1, (x + y) * z - 1);
        return { ex: '(' + x + ' + ' + y + ') × ' + z + ' − ' + w, steps: [
          { show: M('(' + x + ' + ' + y + ')') + ' × ' + z + ' − ' + w, q: 'Parentheses first: ' + x + ' + ' + y + ' = ?', a: x + y, hint: 'What\'s inside the parentheses always comes first.' },
          { show: M((x + y) + ' × ' + z) + ' − ' + w, q: 'Now the multiplication: ' + (x + y) + ' × ' + z + ' = ?', a: (x + y) * z, hint: 'Multiplication before subtraction.' },
          { show: M((x + y) * z) + ' − ' + w, q: ((x + y) * z) + ' − ' + w + ' = ?', a: (x + y) * z - w, hint: 'Only subtraction is left.' }] };
      }
      var e = R(2, 9), d = e * R(2, 9), bb = R(5, 15), cc = R(1, bb - 1), aa = R(2, 6);
      return { ex: aa + ' × (' + bb + ' − ' + cc + ') + ' + d + ' ÷ ' + e, steps: [
        { show: aa + ' × ' + M('(' + bb + ' − ' + cc + ')') + ' + ' + d + ' ÷ ' + e, q: 'Parentheses first: ' + bb + ' − ' + cc + ' = ?', a: bb - cc, hint: 'Parentheses first.' },
        { show: M(aa + ' × ' + (bb - cc)) + ' + ' + d + ' ÷ ' + e, q: 'Multiplication: ' + aa + ' × ' + (bb - cc) + ' = ?', a: aa * (bb - cc), hint: 'Multiplication and division come before addition. Start with the leftmost one.' },
        { show: (aa * (bb - cc)) + ' + ' + M(d + ' ÷ ' + e), q: 'Division: ' + d + ' ÷ ' + e + ' = ?', a: d / e, hint: 'Division also comes before addition.' },
        { show: M((aa * (bb - cc)) + ' + ' + (d / e)), q: 'And finally: ' + (aa * (bb - cc)) + ' + ' + (d / e) + ' = ?', a: aa * (bb - cc) + d / e, hint: 'Only addition is left.' }] };
    } });

  // ---------- 2. חיבור וחיסור שברים ----------
  function simplifyStep(n, d) {
    var g = gcd(n, d);
    if (g === 1) return null;
    return { show: F(n, d), q: 'We can simplify: divide the numerator and denominator by ' + g + '. What is the simplified fraction?', a: n / d, fr: [n / g, d / g], hint: n + ' ÷ ' + g + ' = ' + (n / g) + ', and ' + d + ' ÷ ' + g + ' = ' + (d / g) + '. We write it like this: ' + (n / g) + '/' + (d / g) };
  }
  T.push({ id: 'shvarim', em: '🍕', name: 'Adding and subtracting fractions', grade: 'Grades 4–6',
    lesson: [
      { m: F(1, 2) + ' + ' + F(1, 3) + ' = ?', t: 'What is a half plus a third? We can\'t add the numbers as they are, because the pieces are different sizes.' },
      { m: bars([[1, 2], [1, 3, ' b']]), t: 'A half is a big piece, and a third is a smaller one. To add them, we need to cut both into pieces of the same size.' },
      { m: bars([[3, 6], [2, 6, ' b']]) + he('Common denominator: <b>6</b>'), t: 'Six is divisible by both two and three. That\'s the common denominator. A half is three sixths, and a third is two sixths.' },
      { m: F(1, 2) + ' = ' + F('1 × 3', '2 × 3') + ' = ' + F(3, 6), t: 'Whatever we do to the denominator, we also do to the numerator. We multiplied the denominator by three, so we multiply the numerator by three too.' },
      { m: F(3, 6) + ' + ' + F(2, 6) + ' = ' + F(M(5), 6), t: 'Now the pieces are the same size. We add only the numerators: three plus two, five. The denominator stays six.' },
      { m: F(2, 8) + ' = ' + F('2 ÷ 2', '8 ÷ 2') + ' = ' + F(1, 4), t: 'At the end, check whether you can simplify: divide the numerator and the denominator by the same number. Two eighths is a quarter.' },
      { m: heB('<ol class="mx-rules"><li>Common denominator</li><li>Expand each fraction</li><li>Add the numerators</li><li>Simplify</li></ol>'), t: 'The order: find a common denominator, expand each fraction, add the numerators, and simplify.' }
    ],
    gen: function (lv) {
      var a, b, c, d, st = [], s;
      if (lv === 1) {
        d = R(3, 12); do { a = R(1, d - 1); c = R(1, d - 1); } while (gcd(a, d) !== 1 || gcd(c, d) !== 1);
        st.push({ show: F(a, d) + ' + ' + F(c, d), q: 'The denominator is the same. What is ' + a + ' + ' + c + ' (the sum of the numerators)?', a: a + c, hint: 'When the denominators are equal, add only the numerators. The denominator stays ' + d + '.' });
        s = simplifyStep(a + c, d); if (s) st.push(s);
        return { ex: F(a, d) + ' + ' + F(c, d), steps: st, fin: fracVal(a + c, d) };
      }
      var minus = lv === 3 && Math.random() < .5;
      if (lv === 2) { b = R(2, 6); var k = R(2, 4); d = b * k; do { a = R(1, b - 1); c = R(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1); }
      else { do { b = R(2, 9); d = R(2, 9); } while (b === d || lcm(b, d) === Math.max(b, d)); do { a = R(1, b - 1); c = R(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1); }
      if (minus && a * d < c * b) { var t1 = a; a = c; c = t1; t1 = b; b = d; d = t1; }
      if (minus && a * d <= c * b) minus = false;
      var L = lcm(b, d), op = minus ? ' − ' : ' + ', n1 = a * L / b, n2 = c * L / d, sum = minus ? n1 - n2 : n1 + n2;
      if (lv === 2) {
        st.push({ show: F(a, b) + op + F(c, d), q: 'The common denominator is ' + d + '. What do we multiply ' + b + ' by to get ' + d + '?', a: L / b, hint: d + ' ÷ ' + b + ' = ?' });
      } else {
        st.push({ show: F(a, b) + op + F(c, d), q: 'What is the lowest common denominator of ' + b + ' and ' + d + '?', a: L, hint: 'The smallest number divisible by both ' + b + ' and ' + d + '. Try the multiples of ' + Math.max(b, d) + '.' });
      }
      st.push({ show: F(a, b) + ' = ' + F(a + ' × ' + (L / b), b + ' × ' + (L / b)), q: 'What is the new numerator of ' + a + '/' + b + '?', a: n1, hint: 'Multiply the numerator ' + a + ' by the same number we multiplied the denominator by: ' + (L / b) + '.' });
      if (L !== d) st.push({ show: F(c, d) + ' = ' + F(c + ' × ' + (L / d), d + ' × ' + (L / d)), q: 'And what is the new numerator of ' + c + '/' + d + '?', a: n2, hint: 'Multiply ' + c + ' in ' + (L / d) + '.' });
      st.push({ show: F(n1, L) + op + F(n2, L), q: (minus ? 'Subtract' : 'Add') + ' the numerators: ' + n1 + op + n2 + ' = ?', a: sum, hint: 'The denominator stays ' + L + '. We work only on the numerators.' });
      s = simplifyStep(sum, L); if (s) st.push(s);
      return { ex: F(a, b) + op + F(c, d), steps: st, fin: fracVal(sum, L) };
    } });

  // ---------- 3. אחוזים ----------
  T.push({ id: 'achuzim', em: '％', name: 'Percentages', grade: 'Grades 6 and 8', q: ['35172', '35371'],
    lesson: [
      { m: '25% ' + he('out of') + ' 80 = ?', t: 'Percent means parts of a hundred. Twenty-five percent is twenty-five parts out of a hundred.' },
      { m: grid100(25), t: 'Think of the number as a hundred squares. Twenty-five percent is twenty-five squares out of the hundred.' },
      { m: '1% = 80 ÷ 100 = ' + M('0.8'), t: 'Start with one percent: divide by a hundred. One percent of eighty is zero point eight.' },
      { m: '25% = 0.8 × 25 = <b class="ok">20</b>', t: 'Now multiply by the number of percents. Zero point eight times twenty-five is twenty.' },
      { m: '10% → ÷10<br>50% → ÷2<br>25% → ÷4', t: 'Shortcuts: ten percent means dividing by ten, fifty percent is a half, and twenty-five percent is a quarter.' },
      { m: he('A 20% discount on ₪150') + '<br>150 − 30 = <b class="ok">120 ₪</b>', t: 'With a discount, we calculate how many shekels come off and subtract that from the price. Twenty percent of a hundred and fifty is thirty, leaving a hundred and twenty.' },
      { m: he('What percent is 12 out of 48?') + '<br>12 ÷ 48 = 0.25 → <b class="ok">25%</b>', t: 'And the other way around: what percent is one number of another? Divide, then multiply by a hundred.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var X = pick([10, 20, 25, 50, 5, 15, 30, 40, 75]), Y = (100 / gcd(X, 100)) * R(1, 12);
        if (Y < 20) Y *= 10;
        return { ex: X + '% ' + he('out of') + ' ' + Y, steps: [
          { show: '1% = ' + Y + ' ÷ 100', q: 'What is one percent of ' + Y + '? (' + Y + ' ÷ 100)', a: Y / 100, hint: 'Divide by a hundred: move the decimal point two places to the left.' },
          { show: X + '% = ' + (Y / 100) + ' × ' + X, q: 'Now multiply by ' + X + ': ' + (Y / 100) + ' × ' + X + ' = ?', a: Y * X / 100, hint: 'You can multiply ' + Y + ' × ' + X + ' and divide by a hundred.' }] };
      }
      if (lv === 2) {
        var Xp = pick([10, 15, 20, 25, 30, 40, 50]), P = (100 / gcd(Xp, 100)) * R(2, 20), off = P * Xp / 100;
        return { ex: he('Price ' + P + ' ₪, a discount of ' + Xp + '%. How much do you pay?'), steps: [
          { show: Xp + '% ' + he('out of') + ' ' + P, q: 'How many shekels come off? (' + Xp + '% of ' + P + ')', a: off, hint: 'One percent is ' + (P / 100) + '. Multiply by ' + Xp + '.' },
          { show: P + ' − ' + off, q: 'How much do you pay after the discount?', a: P - off, hint: 'Subtract the discount from the price.' }] };
      }
      var B = pick([20, 25, 40, 50, 80, 200, 250, 400]), pc = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), A = B * pc / 100;
      if (A !== Math.round(A)) { B = 200; A = 2 * pc; }
      return { ex: he('What percent is ' + A + ' of ' + B + '?'), steps: [
        { show: A + ' ÷ ' + B, q: 'Divide: ' + A + ' ÷ ' + B + ' = ? (a fraction is fine too)', a: A / B, hint: 'You can write ' + A + '/' + B + ', or calculate it as a decimal.' },
        { show: (A / B) + ' × 100', q: 'Multiply by a hundred. What percent is it?', a: pc, hint: 'Move the decimal point two places to the right.' }] };
    } });

  // ---------- 4. משוואה ממעלה ראשונה ----------
  T.push({ id: 'mishvaa', em: '⚖️', name: 'Equations with one unknown', grade: 'Grades 7–8', q: ['35172'],
    lesson: [
      { m: '2x + 3 = 11', t: 'An equation is like a balance scale. What\'s to the left of the equals sign weighs exactly the same as what\'s to the right.' },
      { m: '<span class="mx-scale">⚖️</span><br>2x + 3 = 11', t: 'The goal: get x by itself. And whatever we do to one side, we also do to the other, so the scale stays balanced.' },
      { m: '2x + 3 ' + M('− 3') + ' = 11 ' + M('− 3'), t: 'First, get rid of the three: subtract three from both sides.' },
      { m: '2x = 8', t: 'We\'re left with: two x equals eight.' },
      { m: '2x ' + M('÷ 2') + ' = 8 ' + M('÷ 2'), t: 'Two x is two times x. The inverse of multiplication is division, so we divide both sides by two.' },
      { m: 'x = <b class="ok">4</b>', t: 'x equals four.' },
      { m: he('Check:') + ' 2·4 + 3 = 11 ✓', t: 'You can always check: substitute four for x, and you get eleven. Correct!' },
      { m: '5x + 2 = 3x + 10<br>5x − 3x = 10 − 2<br>2x = 8', t: 'When there\'s an x on both sides, move all the x\'s to one side and all the numbers to the other. Whatever switches sides changes its sign.' }
    ],
    gen: function (lv) {
      var x = nz(-9, 9);
      if (lv === 1) {
        var b = nz(-15, 15), c = x + b;
        return { ex: lin(1, b) + ' = ' + num(c), steps: [
          { show: lin(1, b) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)) + ' = ' + num(c) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)), q: (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ' to both sides. x = ?', a: x, hint: 'x = ' + num(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var a = R(2, 9) * (Math.random() < .2 ? -1 : 1), bb = nz(-15, 15), cc = a * x + bb;
        return { ex: lin(a, bb) + ' = ' + num(cc), steps: [
          { show: lin(a, bb) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)) + ' = ' + num(cc) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)), q: 'Get rid of ' + num(bb) + '. ' + lin(a, 0) + ' = ?', a: cc - bb, hint: num(cc) + (bb > 0 ? ' − ' + bb : ' + ' + (-bb)) + ' = ?' },
          { show: lin(a, 0) + ' = ' + num(cc - bb), q: 'Divide both sides by ' + num(a) + '. x = ?', a: x, hint: num(cc - bb) + ' ÷ ' + p(a) + ' = ?' }], fin: 'x = ' + num(x) };
      }
      var A, C; do { A = nz(-6, 9); C = nz(-6, 9); } while (A === C);
      var B1 = nz(-12, 12), D = (A - C) * x + B1;
      return { ex: lin(A, B1) + ' = ' + lin(C, D), steps: [
        { show: lin(A, 0) + ' ' + M(C < 0 ? '+ ' + lin(-C, 0) : '− ' + lin(C, 0)) + ' = ' + num(D) + ' ' + M(B1 < 0 ? '+ ' + (-B1) : '− ' + B1), q: 'Move the x\'s to the left and the numbers to the right. How many x\'s are left? (' + num(A) + ' − ' + p(C) + ')', a: A - C, hint: 'Subtract the number of x\'s on the right side from the number on the left side.' },
        { show: lin(A - C, 0) + ' = ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1), q: 'What is ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1) + '?', a: D - B1, hint: 'The number ' + num(B1) + ' switched sides and changed its sign.' },
        { show: lin(A - C, 0) + ' = ' + num(D - B1), q: 'Divide by ' + num(A - C) + '. x = ?', a: x, hint: num(D - B1) + ' ÷ ' + p(A - C) + ' = ?' }], fin: 'x = ' + num(x) };
    } });

  // ---------- 5. פתיחת סוגריים וכינוס איברים ----------
  T.push({ id: 'pilug', em: '🔓', name: 'Expanding parentheses and combining like terms', grade: 'Grades 7 and 9',
    lesson: [
      { m: '3(x + 4)', t: 'A number right next to parentheses means multiplication: three times what\'s inside the parentheses.' },
      { m: '(x + 4) + (x + 4) + (x + 4)', t: 'Three times x plus four. If we count, there are three x\'s here, and three times four.' },
      { m: M('3·x') + ' + ' + M('3·4') + ' = 3x + 12', t: 'This is the distributive property: multiply the number outside by each of the terms inside.' },
      { m: '−2(x − 5) = −2x ' + M('+ 10'), t: 'Careful with the minus: minus two times minus five is plus ten. Minus times minus gives plus.' },
      { m: M('3x') + ' + 12 + ' + M('2x') + ' + 1', t: 'After expanding, combine like terms: x\'s with x\'s, and numbers with numbers.' },
      { m: '= <b class="ok">5x + 13</b>', t: 'Three x plus two x is five x. Twelve plus one is thirteen.' }
    ],
    gen: function (lv) {
      var a = R(2, 9), b = nz(-9, 9);
      if (lv === 1) return { ex: num(a) + '(' + lin(1, b) + ')', steps: [
        { show: M(a + '·x') + ' + ' + a + '·' + p(b), q: 'What is ' + a + ' times x? (the coefficient of x)', a: a, hint: a + ' times x is ' + a + 'x. The number before the x is ' + a + '.' },
        { show: a + 'x + ' + M(a + '·' + p(b)), q: 'What is ' + a + ' × ' + p(b) + '?', a: a * b, hint: b < 0 ? 'Positive times negative gives negative.' : 'Regular multiplication.' }], fin: lin(a, a * b) };
      var c = nz(-6, 9), d = nz(-12, 12);
      if (lv === 2) return { ex: a + '(' + lin(1, b) + ') ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Expand the parentheses: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiply ' + a + ' times the number inside the parentheses.' },
        { show: M(a + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + ' ' + M(c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Combine the x\'s: ' + a + ' + ' + p(c) + ' = ?', a: a + c, hint: 'Only the numbers in front of the x.' },
        { show: lin(a + c, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (d < 0 ? ' − ' + (-d) : ' + ' + d)), q: 'And now the numbers: ' + num(a * b) + ' + ' + p(d) + ' = ?', a: a * b + d, hint: 'Only the numbers without x.' }], fin: lin(a + c, a * b + d) };
      var c3 = R(2, 6), d3 = nz(-8, 8);
      return { ex: a + '(' + lin(1, b) + ') − ' + c3 + '(' + lin(1, d3) + ')', steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' − ' + c3 + '(' + lin(1, d3) + ')', q: 'Expand the first parentheses: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Regular multiplication.' },
        { show: lin(a, a * b) + ' ' + M('−' + c3 + 'x') + ' ' + M('−' + c3 + '·' + p(d3)), q: 'In the second parentheses, multiply by ' + num(-c3) + ' (including the minus!). What is ' + num(-c3) + ' × ' + p(d3) + '?', a: -c3 * d3, hint: d3 < 0 ? 'Minus times minus gives plus.' : 'Minus times plus gives minus.' },
        { show: M(a + 'x − ' + c3 + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3)), q: 'Combine the x\'s: ' + a + ' − ' + c3 + ' = ?', a: a - c3, hint: 'Only the coefficients of x.' },
        { show: lin(a - c3, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3))), q: 'And now the numbers: ' + num(a * b) + ' + ' + p(-c3 * d3) + ' = ?', a: a * b - c3 * d3, hint: 'Only the numbers without x.' }], fin: lin(a - c3, a * b - c3 * d3) };
    } });

  // ---------- 6. משפט פיתגורס ----------
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
  T.push({ id: 'pitagoras', em: '📐', name: 'Pythagorean Theorem', grade: 'Grades 7–9', q: ['35172'],
    lesson: [
      { m: TRI, t: 'In a right triangle, the long side opposite the right angle is called the hypotenuse. The other two sides are called legs.' },
      { m: SQ, t: 'If you build a square on each side, the area of the square on the hypotenuse exactly equals the sum of the other two squares. Nine plus sixteen, twenty-five.' },
      { m: 'a² + b² = c²', t: 'This is the Pythagorean theorem: a squared plus b squared equals c squared. c is always the hypotenuse.' },
      { m: '3² + 4² = 9 + 16 = ' + M('25'), t: 'In our example: three squared is nine, four squared is sixteen. Together, twenty-five.' },
      { m: 'c = √25 = <b class="ok">5</b>', t: 'c squared is twenty-five, so c is the square root of twenty-five: five.' },
      { m: he('Missing leg:') + '<br>b² = c² − a²', t: 'And what if a leg is missing instead? Subtract: the hypotenuse squared minus the leg squared, then take the square root.' }
    ],
    gen: function (lv) {
      var t = pick(TRIPLES), k = lv === 1 ? R(1, 2) : 1, a = t[0] * k, b = t[1] * k, c = t[2] * k;
      if (Math.random() < .5) { var s = a; a = b; b = s; }
      if (lv === 1) return { ex: he('Legs ' + a + ' and ' + b + '. How long is the hypotenuse?'), steps: [
        { show: M(a + '²') + ' + ' + b + '² = c²', q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: (a * a) + ' + ' + M(b + '²') + ' = c²', q: b + '² = ?', a: b * b, hint: b + ' × ' + b },
        { show: M((a * a) + ' + ' + (b * b)) + ' = c²', q: 'What is c²?', a: c * c, hint: 'Add them.' },
        { show: 'c = √' + (c * c), q: 'c = √' + (c * c) + ' = ?', a: c, hint: 'Which number times itself gives ' + (c * c) + '?' }], fin: 'c = ' + c };
      if (lv === 2) return { ex: he('Hypotenuse ' + c + ', leg ' + a + '. How long is the other leg?'), steps: [
        { show: 'b² = ' + M(c + '²') + ' − ' + a + '²', q: c + '² = ?', a: c * c, hint: c + ' × ' + c },
        { show: 'b² = ' + (c * c) + ' − ' + M(a + '²'), q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: 'b² = ' + M((c * c) + ' − ' + (a * a)), q: 'What is b²?', a: b * b, hint: 'Subtract: the hypotenuse squared minus the leg squared.' },
        { show: 'b = √' + (b * b), q: 'b = √' + (b * b) + ' = ?', a: b, hint: 'Which number times itself gives ' + (b * b) + '?' }], fin: 'b = ' + b };
      var x = R(2, 9), y; do { y = R(2, 12); } while (TRIPLES.some(function (q) { return (q[0] === x && q[1] === y) || (q[1] === x && q[0] === y); }));
      var cc = Math.sqrt(x * x + y * y);
      return { ex: he('Legs ' + x + ' and ' + y + '. How long is the hypotenuse? (rounded to one decimal place)'), steps: [
        { show: M(x + '²') + ' + ' + M(y + '²'), q: x + '² + ' + y + '² = ?', a: x * x + y * y, hint: (x * x) + ' + ' + (y * y) },
        { show: 'c = √' + (x * x + y * y), q: 'c = √' + (x * x + y * y) + ' ≈ ? (one decimal place)', a: r1(cc), tol: 0.051, hint: 'The root is between ' + Math.floor(cc) + ' For ' + Math.ceil(cc) + '. You can use the calculator.' }], fin: 'c ≈ ' + r1(cc) };
    } });

  // ---------- 7. נוסחת השורשים ----------
  T.push({ id: 'shorashim', em: '√', name: 'Quadratic equations and the quadratic formula', grade: 'Grades 9–10', q: ['35172'],
    lesson: [
      { m: 'x² − 5x + 6 = 0', t: 'A quadratic equation is an equation with x squared in it. We write it like this: a times x squared, plus b times x, plus c, equals zero.' },
      { m: 'a = 1 &nbsp; b = ' + M('−5') + ' &nbsp; c = 6', t: 'First, identify the coefficients. Watch the sign: here b is negative five, not five.' },
      { m: 'x = ' + F('−b ± √(b² − 4ac)', '2a'), t: 'This is the quadratic formula. It looks scary, but we take it in small steps.' },
      { m: 'Δ = b² − 4ac = 25 − 24 = ' + M('1'), t: 'Step one: what\'s under the square root. It\'s called the discriminant. Negative five squared is twenty-five. Four times one times six is twenty-four. The discriminant equals one.' },
      { m: '√Δ = √1 = 1', t: 'The square root of one is one.' },
      { m: 'x₁ = ' + F('5 + 1', '2') + ' = <b class="ok">3</b> &nbsp; x₂ = ' + F('5 − 1', '2') + ' = <b class="ok">2</b>', t: 'Now substitute. Negative b is five. Once with plus: five plus one, divided by two, is three. And once with minus: five minus one, divided by two, is two.' },
      { m: 'Δ < 0 → ' + he('No solution') + '<br>Δ = 0 → ' + he('One solution'), t: 'If the discriminant is negative, there is no solution. If it is zero, there is only one solution.' },
      { m: he('Check:') + ' 3² − 5·3 + 6 = 0 ✓', t: 'Now check: three squared, minus five times three, plus six. You get zero. Correct.' }
    ],
    gen: function (lv) {
      var a, b, c, x1, x2;
      if (lv === 3) {
        var P = pick([2, 3]), m, n; do { m = nz(-7, 7); n = nz(-6, 6); } while (gcd(m, P) !== 1 || m === P * n);
        a = P; b = -(m + P * n); c = m * n;
        var ra = m / P, rb = n; x1 = Math.max(ra, rb); x2 = Math.min(ra, rb);
      } else {
        var r = nz(-8, 8), s; do { s = nz(-8, 8); } while (s === r);
        a = lv === 1 ? 1 : pick([2, -1, 3]); b = -a * (r + s); c = a * r * s;
        x1 = a > 0 ? Math.max(r, s) : Math.min(r, s); x2 = a > 0 ? Math.min(r, s) : Math.max(r, s);
      }
      var D = b * b - 4 * a * c, sq = Math.round(Math.sqrt(D));
      var st = [
        { show: quad(a, b, c), q: 'What is b? (with its sign)', a: b, hint: 'b is the number in front of x (not x squared). If there\'s a minus sign, b is negative.' },
        { show: 'Δ = ' + M(p(b) + '²') + ' − 4·' + p(a) + '·' + p(c), q: p(b) + '² = ?', a: b * b, hint: 'A number squared is always positive.' },
        { show: 'Δ = ' + (b * b) + ' − ' + M('4·' + p(a) + '·' + p(c)), q: '4 × ' + p(a) + ' × ' + p(c) + ' = ?', a: 4 * a * c, hint: 'Watch the signs.' },
        { show: 'Δ = ' + M((b * b) + ' − ' + p(4 * a * c)), q: 'Δ = ?', a: D, hint: (b * b) + ' − ' + p(4 * a * c) },
        { show: '√Δ = √' + D, q: '√' + D + ' = ?', a: sq, hint: 'Which number times itself gives ' + D + '?' },
        { show: 'x₁ = ' + F(num(-b) + ' + ' + sq, '2·' + p(a)), q: 'x₁ = (' + num(-b) + ' + ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b + sq) / (2 * a), hint: 'Negative b is ' + num(-b) + '. Add the square root and divide by ' + num(2 * a) + '. You may answer with a fraction, for example 1/2.' },
        { show: 'x₂ = ' + F(num(-b) + ' − ' + sq, '2·' + p(a)), q: 'x₂ = (' + num(-b) + ' − ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b - sq) / (2 * a), hint: 'Now with a minus before the square root.' }
      ];
      var fx = function (v) { return Number.isInteger(v) ? num(v) : fracVal(Math.round(v * 2 * Math.abs(a)), 2 * Math.abs(a)); };
      return { ex: quad(a, b, c), steps: st, fin: 'x₁ = ' + fx((-b + sq) / (2 * a)) + ' &nbsp; x₂ = ' + fx((-b - sq) / (2 * a)) };
    } });

  // ---------- ציורים נוספים ----------
  function dots(r, c) { var s = ''; for (var i = 0; i < r * c; i++) s += '<i></i>'; return '<div class="mx-dots" style="grid-template-columns:repeat(' + c + ',1fr);width:' + (c * 1.7) + 'rem">' + s + '</div>'; }
  function rect(w, h, cut) { var s = ''; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += '<i' + (cut && x >= w - cut[0] && y < cut[1] ? ' class="cut"' : '') + '></i>'; return '<div class="mx-rect" style="grid-template-columns:repeat(' + w + ',1fr);width:' + (w * 1.6) + 'rem">' + s + '</div>'; }
  function pw(b, n) { return p(b) + '<sup>' + n + '</sup>'; }

  // ---------- לוח הכפל ----------
  T.push({ id: 'kefel', em: '✖️', name: 'Multiplication table', grade: 'Grades 2–3',
    lesson: [
      { m: dots(3, 4), t: 'How many dots are there? You can count them one by one, but there\'s a faster way: three rows, with four dots in each row.' },
      { m: '4 + 4 + 4 = 12<br>3 × 4 = <b class="ok">12</b>', t: 'Three times four. Multiplication is adding the same number several times. Three times four is four plus four plus four, which is twelve.' },
      { m: '3 × 4 = 4 × 3', t: 'And if you turn the picture, there are four rows of three. The result is the same. So you only need to memorize half of the times table.' },
      { m: '7 × 8 = 7 × 5 + 7 × 3<br>= 35 + 21 = <b class="ok">56</b>', t: 'Break a hard multiplication into two easy ones. Seven times eight is seven times five, plus seven times three. Thirty-five plus twenty-one is fifty-six.' },
      { m: '23 × 4 = 20 × 4 + 3 × 4<br>= 80 + 12 = <b class="ok">92</b>', t: 'You can multiply a big number this way too: break it into tens and ones. Twenty times four is eighty, three times four is twelve. Together that\'s ninety-two.' },
      { m: '× 2 → ' + he('Times 2: double it') + '<br>× 10 → ' + he('Add a zero') + '<br>× 5 → ' + he('Half of times 10'), t: 'Shortcuts: times two means doubling. Times ten means adding a zero. And times five is half of what you get with times ten.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 5), b = R(2, 9), st = [], sum = b, line = String(b);
        for (var i = 2; i <= a; i++) { st.push({ show: line + ' + ' + M(b), q: (i === 2 ? b + ' + ' + b : sum + ' + ' + b) + ' = ?', a: sum + b, hint: 'Add another ' + b + '. That\'s time number ' + i + ' of ' + a + '.' }); sum += b; line = String(sum); }
        return { ex: a + ' × ' + b, steps: st, fin: a + ' × ' + b + ' = ' + a * b };
      }
      if (lv === 2) {
        var x = R(6, 9), y = R(6, 9);
        return { ex: x + ' × ' + y, steps: [
          { show: M(x + ' × 5') + ' + ' + x + ' × ' + (y - 5), q: 'Split ' + y + ' into 5 plus ' + (y - 5) + '. What is ' + x + ' × 5?', a: x * 5, hint: 'Half of ' + x + ' × 10 = ' + x * 10 + '.' },
          { show: (x * 5) + ' + ' + M(x + ' × ' + (y - 5)), q: 'What is ' + x + ' × ' + (y - 5) + '?', a: x * (y - 5), hint: (y - 5) === 1 ? 'Multiplying by one changes nothing.' : 'You can add ' + x + ' several times.' },
          { show: M((x * 5) + ' + ' + x * (y - 5)), q: 'Add: ' + (x * 5) + ' + ' + x * (y - 5) + ' = ?', a: x * y, hint: 'Simple addition.' }], fin: x + ' × ' + y + ' = ' + x * y };
      }
      var t = R(1, 9), u = R(1, 9), m = R(3, 9), n = t * 10 + u;
      return { ex: n + ' × ' + m, steps: [
        { show: M(t * 10 + ' × ' + m) + ' + ' + u + ' × ' + m, q: 'Break it apart: ' + n + ' = ' + t * 10 + ' + ' + u + '. What is ' + t * 10 + ' × ' + m + '?', a: t * 10 * m, hint: t + ' × ' + m + ' and add a zero.' },
        { show: t * 10 * m + ' + ' + M(u + ' × ' + m), q: u + ' × ' + m + ' = ?', a: u * m, hint: 'From the times table.' },
        { show: M(t * 10 * m + ' + ' + u * m), q: 'Add: ' + t * 10 * m + ' + ' + u * m + ' = ?', a: n * m, hint: 'Simple addition.' }], fin: n + ' × ' + m + ' = ' + n * m };
    } });

  // ---------- שטח והיקף ----------
  T.push({ id: 'shetach', em: '▭', name: 'Area and perimeter', grade: 'Grades 4–7', q: ['35172'],
    lesson: [
      { m: rect(5, 3), t: 'This is a rectangle five long and three high. Each square is one centimeter by one centimeter.' },
      { m: he('Perimeter = the way around') + '<br>5 + 3 + 5 + 3 = <b class="ok">16</b>', t: 'The perimeter is the distance around a shape, like a fence. Add all the sides: five plus three plus five plus three is sixteen centimeters.' },
      { m: '(5 + 3) × 2 = <b class="ok">16</b>', t: 'A rectangle has two pairs of equal sides, so there\'s a shortcut: length plus width, times two.' },
      { m: he('Area = how many squares are inside') + '<br>5 × 3 = <b class="ok">15</b> ' + he('cm²'), t: 'Area is how much space there is inside, like a rug. Count the squares: three rows of five, fifteen. Length times width. We measure it in square centimeters.' },
      { m: he('Triangle:') + '<br>' + F('base × height', '2'), t: 'A triangle is half of a rectangle. So its area is base times height, divided by two.' },
      { m: rect(6, 4, [2, 2]) + '24 − 4 = <b class="ok">20</b>', t: 'And a complex shape? Calculate a big rectangle and subtract the missing part. Six times four is twenty-four, minus a two-by-two corner, is twenty.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(3, 15), b = R(2, 12);
        return { ex: he('A rectangle ' + a + ' on ' + b + ' cm. What are its perimeter and area?'), steps: [
          { show: he('Circumference:') + ' (' + M(a + ' + ' + b) + ') × 2', q: 'For the perimeter, first length plus width: ' + a + ' + ' + b + ' = ?', a: a + b, hint: 'Simple addition.' },
          { show: he('Circumference:') + ' ' + M((a + b) + ' × 2'), q: 'Times two. What is the perimeter?', a: 2 * (a + b), hint: 'There are two lengths and two widths.' },
          { show: he('Area:') + ' ' + M(a + ' × ' + b), q: 'Now the area: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Length times width.' }], fin: he('Circumference ' + 2 * (a + b) + ' cm · Area ' + a * b + ' cm²') };
      }
      if (lv === 2) {
        var bs = R(3, 14), h = R(2, 12); if (bs * h % 2) bs++;
        return { ex: he('A triangle with base ' + bs + ' cm and height ' + h + ' cm. What is the area?'), steps: [
          { show: F(M(bs + ' × ' + h), '2'), q: 'Base times height: ' + bs + ' × ' + h + ' = ?', a: bs * h, hint: 'Regular multiplication.' },
          { show: F(bs * h, '2'), q: 'Divided by two. What is the area?', a: bs * h / 2, hint: 'A triangle is half of a rectangle.' }], fin: he('Area ' + bs * h / 2 + ' cm²') };
      }
      var W = R(7, 14), H = R(5, 10), cw = R(2, W - 3), ch = R(2, H - 2);
      return { ex: he('A rectangle ' + W + ' on ' + H + ' with a corner cut out of it measuring ' + cw + ' on ' + ch + '. What area is left?'), steps: [
        { show: M(W + ' × ' + H) + ' − ' + cw + ' × ' + ch, q: 'Area of the big rectangle: ' + W + ' × ' + H + ' = ?', a: W * H, hint: 'Length times width.' },
        { show: W * H + ' − ' + M(cw + ' × ' + ch), q: 'Area of the cut-out corner: ' + cw + ' × ' + ch + ' = ?', a: cw * ch, hint: 'The corner is a rectangle too.' },
        { show: M(W * H + ' − ' + cw * ch), q: 'Subtract. How much is left?', a: W * H - cw * ch, hint: 'The big one minus the corner.' }], fin: he('Area ' + (W * H - cw * ch) + ' cm²') };
    } });

  // ---------- כפל וחילוק שברים ----------
  function coprime(lo, hi) { var a, b; do { b = R(lo, hi); a = R(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; }
  T.push({ id: 'kefel-shvarim', em: '🍰', name: 'Multiplying and dividing fractions', grade: '6th grade',
    lesson: [
      { m: F(1, 2) + ' × ' + F(2, 3) + ' = ?', t: 'Multiplying fractions is easier than adding them. No common denominator needed!' },
      { m: bars([[2, 3], [1, 3, ' b']]), t: 'Half times two thirds means half of two thirds. Half of two pieces is one piece, one third.' },
      { m: F(M('1 × 2'), M('2 × 3')) + ' = ' + F(2, 6) + ' = ' + F(1, 3), t: 'The rule: numerator times numerator, and denominator times denominator. One times two is two. Two times three is six. Two sixths, which reduces to one third.' },
      { m: '3 × ' + F(2, 5) + ' = ' + F('3 × 2', '5') + ' = ' + F(6, 5), t: 'A whole number times a fraction: multiply only the numerator.' },
      { m: he('The reciprocal of') + ' ' + F(3, 4) + ' ' + he('He') + ' ' + F(4, 3), t: 'For division you need to know what a reciprocal is: flip the fraction, so the numerator goes to the bottom and the denominator to the top.' },
      { m: F(1, 2) + ' ÷ ' + F(3, 4) + ' = ' + F(1, 2) + ' × ' + M(F(4, 3)) + ' = ' + F(4, 6) + ' = ' + F(2, 3), t: 'Dividing by a fraction means multiplying by its reciprocal. Half divided by three quarters is half times four thirds, which is four sixths, or two thirds.' }
    ],
    gen: function (lv) {
      var f1 = coprime(2, 9), f2 = coprime(2, 9), a = f1[0], b = f1[1], c = f2[0], d = f2[1], st = [], s;
      if (lv === 2) {
        var n = R(2, 9);
        st.push({ show: F(M(n + ' × ' + a), b), q: 'A whole number times a fraction: multiply only the numerator. ' + n + ' × ' + a + ' = ?', a: n * a, hint: 'The denominator stays ' + b + '.' });
        s = simplifyStep(n * a, b); if (s) st.push(s);
        return { ex: n + ' × ' + F(a, b), steps: st, fin: fracVal(n * a, b) };
      }
      var div = lv === 3, C = c, D = d;
      if (div) {
        st.push({ show: F(a, b) + ' ÷ ' + M(F(c, d)), q: 'What is the reciprocal of ' + c + '/' + d + '? (write it as a fraction)', a: d / c, fr: [d, c], hint: 'Flip it: the numerator ' + c + ' goes to the bottom, and the denominator ' + d + ' goes to the top.' });
        C = d; D = c;
      }
      var pre = div ? F(a, b) + ' × ' + F(C, D) : F(a, b) + ' × ' + F(c, d);
      st.push({ show: F(M(a + ' × ' + C), b + ' × ' + D), q: (div ? 'Now multiply. ' : '') + 'Numerator times numerator: ' + a + ' × ' + C + ' = ?', a: a * C, hint: 'Multiply the top numbers.' });
      st.push({ show: F(a * C, M(b + ' × ' + D)), q: 'Denominator times denominator: ' + b + ' × ' + D + ' = ?', a: b * D, hint: 'Multiply the bottom numbers.' });
      s = simplifyStep(a * C, b * D); if (s) st.push(s);
      return { ex: F(a, b) + (div ? ' ÷ ' + F(c, d) : ' × ' + F(c, d)), steps: st, fin: fracVal(a * C, b * D), pre: pre };
    } });

  // ---------- חזקות ----------
  T.push({ id: 'chezkot', em: '⚡', name: 'Exponents', grade: 'Grades 7 and 9',
    lesson: [
      { m: pw(2, 3) + ' = 2 × 2 × 2 = <b class="ok">8</b>', t: 'A power is a number multiplied by itself several times. Two to the power of three is two times two times two, which is eight.' },
      { m: he('Base') + ' 2<sup>3</sup> ' + he('Exponent'), t: 'The big number is called the base: what you multiply. The small raised number is called the exponent: how many times.' },
      { m: pw(2, 3) + ' × ' + pw(2, 2) + ' = 2<sup>' + M('3 + 2') + '</sup> = ' + pw(2, 5), t: 'When you multiply powers with the same base, add the exponents. Three twos plus two twos make five twos.' },
      { m: pw(3, 5) + ' ÷ ' + pw(3, 2) + ' = 3<sup>' + M('5 − 2') + '</sup> = ' + pw(3, 3), t: 'When you divide, subtract the exponents.' },
      { m: '(' + pw(2, 3) + ')<sup>2</sup> = 2<sup>' + M('3 × 2') + '</sup> = ' + pw(2, 6), t: 'And for a power of a power: multiply the exponents.' },
      { m: pw(5, 0) + ' = 1<br>(−2)<sup>2</sup> = 4 &nbsp; (−2)<sup>3</sup> = −8', t: 'Any nonzero number to the power of zero equals one. A negative number to an even power is positive, and to an odd power is negative.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var b = R(2, 5), n = b > 3 ? R(2, 3) : R(2, 4), st = [], v = b;
        for (var i = 2; i <= n; i++) { st.push({ show: (i === 2 ? b : v) + ' × ' + M(b), q: (i === 2 ? b : v) + ' × ' + b + ' = ?', a: v * b, hint: 'Multiply again by ' + b + '. That\'s time ' + i + ' of ' + n + '.' }); v *= b; }
        if (Math.random() < .3) { var nb = -b; return { ex: '(' + num(nb) + ')<sup>' + n + '</sup>', steps: st.concat([{ show: '(' + num(nb) + ')<sup>' + n + '</sup>', q: 'Now with the sign: what is the result of (' + num(nb) + ')^' + n + '?', a: Math.pow(nb, n), hint: n % 2 ? 'Odd exponent: the result is negative.' : 'Even exponent: the result is positive.' }]), fin: num(Math.pow(nb, n)) }; }
        return { ex: pw(b, n), steps: st, fin: pw(b, n) + ' = ' + Math.pow(b, n) };
      }
      var B = pick([2, 2, 3, 10]), m, k, kind = lv === 2 ? pick(['mul', 'div']) : pick(['pow', 'div', 'mul']);
      if (kind === 'mul') { m = R(2, B === 2 ? 5 : 3); k = R(2, B === 2 ? 5 : 3); }
      else if (kind === 'div') { m = R(4, B === 2 ? 9 : 6); k = R(1, m - 1); }
      else { m = R(2, 3); k = R(2, B === 2 ? 3 : 2); }
      var e = kind === 'mul' ? m + k : kind === 'div' ? m - k : m * k;
      var ex = kind === 'pow' ? '(' + pw(B, m) + ')<sup>' + k + '</sup>' : pw(B, m) + (kind === 'mul' ? ' × ' : ' ÷ ') + pw(B, k);
      var rule = kind === 'mul' ? 'Multiplying: add the exponents. ' + m + ' + ' + k : kind === 'div' ? 'Dividing: subtract the exponents. ' + m + ' − ' + k : 'Power of a power: multiply the exponents. ' + m + ' × ' + k;
      return { ex: ex, steps: [
        { show: B + '<sup>' + M(kind === 'mul' ? m + ' + ' + k : kind === 'div' ? m + ' − ' + k : m + ' × ' + k) + '</sup>', q: 'What is the new exponent?', a: e, hint: rule },
        { show: pw(B, e), q: B + ' to the power of ' + e + ' = ?', a: Math.pow(B, e), hint: B === 10 ? 'A one followed by ' + e + ' zeros.' : 'Multiply ' + B + ' by itself ' + e + ' times.' }], fin: pw(B, e) + ' = ' + Math.pow(B, e) };
    } });

  // ---------- מערכת משוואות ----------
  T.push({ id: 'maarechet', em: '🔗', name: 'System of equations', grade: 'Grades 8–9',
    lesson: [
      { m: 'x + y = 10<br>x − y = 4', t: 'A system of equations: two unknowns and two equations that must both be true. We look for a pair of numbers that fits both.' },
      { m: 'x + ' + M('y') + ' = 10<br>x ' + M('− y') + ' = 4', t: 'Notice: the first has plus y and the second has minus y. If we add the equations, y will disappear.' },
      { m: '2x = 14', t: 'Add: x plus x is 2x. y minus y is zero. Ten plus four is fourteen. We\'re left with a simple equation.' },
      { m: 'x = <b class="ok">7</b>', t: 'Divide by two: x equals seven.' },
      { m: '7 + y = 10 → y = <b class="ok">3</b>', t: 'Substitute seven into one of the equations and find y: three.' },
      { m: he('Another way, substitution:') + '<br>y = 2x + 1<br>3x + y = 11 → 3x + (2x + 1) = 11', t: 'Another way is substitution. If you already know what y equals, put it in its place in the other equation, and only x is left.' },
      { m: he('Check:') + ' 7 + 3 = 10 ✓ &nbsp; 7 − 3 = 4 ✓', t: 'Finally, check both equations. If both are true, we\'ve solved it.' }
    ],
    gen: function (lv) {
      var x = nz(-6, 9), y = nz(-6, 9);
      if (lv === 1) {
        var s = x + y, d = x - y;
        return { ex: 'x + y = ' + num(s) + '<br>x − y = ' + num(d), steps: [
          { show: '2x = ' + M(num(s) + ' + ' + p(d)), q: 'Add the equations. y disappears. 2x = ?', a: s + d, hint: num(s) + ' + ' + p(d) },
          { show: '2x = ' + num(s + d), q: 'x = ?', a: x, hint: 'Divide by two.' },
          { show: num(x) + ' + y = ' + num(s), q: 'Substitute into the first one. y = ?', a: y, hint: 'y = ' + num(s) + ' − ' + p(x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      if (lv === 2) {
        var a, b; do { a = R(2, 7); b = R(1, 6); } while (a === b);
        var c1 = a * x + y, c2 = b * x + y;
        return { ex: lin(a, 0) + ' + y = ' + num(c1) + '<br>' + lin(b, 0) + ' + y = ' + num(c2), steps: [
          { show: M(lin(a, 0) + ' − ' + lin(b, 0)) + ' = ' + num(c1) + ' − ' + p(c2), q: 'Subtract the second from the first, and y disappears. How many x\'s are left? (' + a + ' − ' + b + ')', a: a - b, hint: 'Only the coefficients of x.' },
          { show: lin(a - b, 0) + ' = ' + M(num(c1) + ' − ' + p(c2)), q: num(c1) + ' − ' + p(c2) + ' = ?', a: c1 - c2, hint: 'The numbers on the right side.' },
          { show: lin(a - b, 0) + ' = ' + num(c1 - c2), q: 'x = ?', a: x, hint: 'Divide by ' + num(a - b) + '.' },
          { show: a + '·' + p(x) + ' + y = ' + num(c1), q: 'Substitute into the first one. y = ?', a: y, hint: 'y = ' + num(c1) + ' − ' + num(a * x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      var m, k, A, Bc; do { m = nz(-3, 4); A = nz(-4, 5); Bc = nz(-3, 4); } while (A + Bc * m === 0);
      k = y - m * x; var C = A * x + Bc * y;
      return { ex: 'y = ' + lin(m, k) + '<br>' + lin(A, 0) + (Bc < 0 ? ' − ' : ' + ') + lin(Math.abs(Bc), 0, 'y') + ' = ' + num(C), steps: [
        { show: lin(A, 0) + ' + ' + p(Bc) + '·' + M('(' + lin(m, k) + ')') + ' = ' + num(C), q: 'Substitute y into the second equation and open the parentheses. How many x\'s are there in all? (' + num(A) + ' + ' + p(Bc) + '·' + p(m) + ')', a: A + Bc * m, hint: p(Bc) + ' × ' + p(m) + ' = ' + num(Bc * m) + ', plus ' + num(A) + '.' },
        { show: lin(A + Bc * m, 0) + ' + ' + M(p(Bc) + '·' + p(k)) + ' = ' + num(C), q: 'And the number that came out of the parentheses: ' + p(Bc) + ' × ' + p(k) + ' = ?', a: Bc * k, hint: 'Watch the signs.' },
        { show: lin(A + Bc * m, Bc * k) + ' = ' + num(C), q: 'x = ?', a: x, hint: 'Move ' + num(Bc * k) + ' to the other side and divide by ' + num(A + Bc * m) + '.' },
        { show: 'y = ' + num(m) + '·' + p(x) + (k < 0 ? ' − ' + (-k) : ' + ' + k), q: 'Substitute x into the first equation. y = ?', a: y, hint: num(m * x) + (k < 0 ? ' − ' + (-k) : ' + ' + k) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
    } });

  // ---------- סבב 3: עזרים ----------
  function fx(n, pl) { return (n / Math.pow(10, pl)).toFixed(pl); }
  var GRAPH = '<svg viewBox="0 0 200 200" class="mx-svg" aria-hidden="true"><g stroke="rgba(255,255,255,.12)">' +
    [20, 40, 60, 80, 120, 140, 160, 180].map(function (v) { return '<line x1="' + v + '" y1="10" x2="' + v + '" y2="190"/><line x1="10" y1="' + v + '" x2="190" y2="' + v + '"/>'; }).join('') +
    '</g><line x1="10" y1="100" x2="190" y2="100" stroke="#a1abc2" stroke-width="1.5"/><line x1="100" y1="10" x2="100" y2="190" stroke="#a1abc2" stroke-width="1.5"/>' +
    '<text x="186" y="94" fill="#a1abc2" font-size="11">x</text><text x="105" y="18" fill="#a1abc2" font-size="11">y</text>' +
    '<line x1="50" y1="180" x2="130" y2="20" stroke="#dcb769" stroke-width="3"/><circle cx="100" cy="80" r="5" fill="#7fd1a8"/><text x="64" y="76" fill="#7fd1a8" font-size="12">(0,1)</text>' +
    '<path d="M100 80 h20 v-40" fill="none" stroke="#86c5e6" stroke-width="2" stroke-dasharray="4 3"/><text x="104" y="94" fill="#86c5e6" font-size="11">1</text><text x="124" y="64" fill="#86c5e6" font-size="11">2</text></svg>';

  // ---------- חילוק ארוך ----------
  function longDiv(n, d) {
    var s = String(n), st = [], rem = 0, started = false, carried = false;
    for (var i = 0; i < s.length; i++) {
      var dig = +s[i], cur = rem * 10 + dig;
      if (!started && cur < d && i < s.length - 1) { rem = cur; carried = true; continue; }
      var pre = i > 0 && started ? 'Bring down the digit ' + dig + ' and you get ' + cur + '. ' : (carried ? 'The first digit is smaller than ' + d + ', so take two digits: ' + cur + '. ' : '');
      started = true;
      var qd = Math.floor(cur / d), r = cur - qd * d;
      st.push({ show: M(cur) + ' ÷ ' + d, q: pre + 'How many times does ' + d + ' go into ' + cur + '?', a: qd, hint: 'Find the largest number such that ' + d + ' times it is no more than ' + cur + '. For example ' + d + ' × ' + qd + ' = ' + d * qd + '.' });
      if (r && i < s.length - 1) st.push({ show: cur + ' − ' + M(d + ' × ' + qd), q: 'How much is left? ' + cur + ' − ' + d * qd + ' = ?', a: r, hint: d + ' × ' + qd + ' = ' + d * qd + '. Subtract from ' + cur + '.' });
      rem = r; carried = false;
    }
    st.push({ show: n + ' ÷ ' + d, q: 'Write the digits you found in order. What is the answer?', a: n / d, hint: 'Each answer to "how many times does it go in" is one digit of the answer.' });
    return st;
  }
  T.push({ id: 'hiluk', em: '➗', name: 'Long division', grade: 'Grades 4–5',
    lesson: [
      { m: '84 ÷ 4 = ?', t: 'Long division is a way to divide a big number, digit by digit, from left to right.' },
      { m: M('8') + '4 ÷ 4 → 8 ÷ 4 = ' + M('2'), t: 'Start with the first digit: eight. How many times does four go into eight? Twice. That\'s the first digit of the answer.' },
      { m: '8' + M('4') + ' ÷ 4 → 4 ÷ 4 = ' + M('1'), t: 'Now the next digit: four. Four goes into four once. That\'s the second digit.' },
      { m: '84 ÷ 4 = <b class="ok">21</b>', t: 'Write the digits in order: two and one, twenty-one.' },
      { m: '72 ÷ 3<br>7 ÷ 3 = 2, ' + he('Left') + ' ' + M('1'), t: 'And what if it doesn\'t divide evenly? Seventy-two divided by three. Three goes into seven twice, making six, with one left over.' },
      { m: M('1') + '2 ÷ 3 = 4', t: 'Attach the remainder to the next digit: one and two make twelve. Three goes into twelve four times.' },
      { m: '72 ÷ 3 = <b class="ok">24</b>', t: 'The answer: twenty-four. Check it: twenty-four times three is seventy-two.' }
    ],
    gen: function (lv) {
      var d, q;
      if (lv === 1) { d = R(2, 4); var a1 = R(1, Math.floor(9 / d)), a2 = R(0, Math.floor(9 / d)); q = a1 * 10 + a2; }
      else if (lv === 2) { d = R(3, 8); q = R(12, Math.floor(99 / d)); }
      else { d = R(3, 9); q = R(Math.ceil(100 / d), Math.floor(999 / d)); }
      var n = d * q;
      return { ex: n + ' ÷ ' + d, steps: longDiv(n, d), fin: n + ' ÷ ' + d + ' = ' + q };
    } });

  // ---------- מספרים עשרוניים ----------
  T.push({ id: 'asroni', em: '🔢', name: 'Decimals', grade: 'Grades 5–6',
    lesson: [
      { m: '0.3 = ' + F(3, 10), t: 'A decimal is another way to write a fraction of ten, a hundred or a thousand. Zero point three is three tenths.' },
      { m: '2.<span class="ok">3</span><span style="color:#86c5e6">5</span><br>' + he('<small>3 tenths · 5 hundredths</small>'), t: 'Each digit after the point is worth ten times less than the one before: first tenths, then hundredths.' },
      { m: '2.5 + 1.35<br>2.' + M('50') + ' + 1.35 = <b class="ok">3.85</b>', t: 'When adding, line up the decimal points. You can add a zero at the end, two and a half is two point five zero, then add as usual.' },
      { m: '0.3 × 0.4<br>3 × 4 = 12 → 0.' + M('12'), t: 'When multiplying, multiply as if there were no point: three times four is twelve. Count the digits after the points in both numbers, here two, and place the point in the answer that way.' },
      { m: '3.7 × 10 = 37<br>3.7 ÷ 10 = 0.37', t: 'Times ten, the point moves one step right. Divided by ten, one step left.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(11, 99), b = R(11, 99), minus = Math.random() < .4 && a !== b;
        if (minus && a < b) { var t0 = a; a = b; b = t0; }
        var res = minus ? a - b : a + b;
        return { ex: fx(a, 1) + (minus ? ' − ' : ' + ') + fx(b, 1), steps: [
          { show: M(fx(a, 1)) + (minus ? ' − ' : ' + ') + fx(b, 1), q: 'How many tenths are in ' + fx(a, 1) + '?', a: a, hint: 'Remove the point: ' + fx(a, 1) + ' means ' + a + ' tenths.' },
          { show: a + (minus ? ' − ' : ' + ') + M(b), q: 'And how many tenths are in ' + fx(b, 1) + '?', a: b, hint: 'Remove the point.' },
          { show: M(a + (minus ? ' − ' : ' + ') + b), q: a + (minus ? ' − ' : ' + ') + b + ' = ? (tenths)', a: res, hint: 'Ordinary arithmetic.' },
          { show: res + ' ' + he('tenths'), q: 'Put the point back: ' + res + ' tenths is how much?', a: res / 10, hint: 'The point goes before the last digit.' }], fin: fx(res, 1) };
      }
      if (lv === 2) {
        var x = R(11, 99), y; do { y = R(101, 999); } while (y % 10 === 0); var xs = x * 10, minus2 = Math.random() < .4;
        if (minus2 && xs < y) { minus2 = false; }
        var r2 = minus2 ? xs - y : xs + y;
        return { ex: fx(x, 1) + (minus2 ? ' − ' : ' + ') + fx(y, 2), steps: [
          { show: M(fx(xs, 2)) + (minus2 ? ' − ' : ' + ') + fx(y, 2), q: 'Add a zero so that both numbers are in hundredths: ' + fx(x, 1) + ' = ' + fx(xs, 2) + '. How many hundredths is that?', a: xs, hint: 'Remove the point from ' + fx(xs, 2) + '.' },
          { show: xs + (minus2 ? ' − ' : ' + ') + M(y), q: 'And how many hundredths are in ' + fx(y, 2) + '?', a: y, hint: 'Remove the point.' },
          { show: M(xs + (minus2 ? ' − ' : ' + ') + y), q: xs + (minus2 ? ' − ' : ' + ') + y + ' = ?', a: r2, hint: 'Ordinary arithmetic.' },
          { show: r2 + ' ' + he('hundredths'), q: 'Put the point back, two digits from the end. How much is it?', a: r2 / 100, hint: 'Two digits after the point.' }], fin: fx(r2, 2) };
      }
      var p1 = R(1, 2), A = p1 === 1 ? R(2, 9) : R(11, 99), B = R(2, 9), p2 = Math.random() < .5 ? 1 : 0, tot = p1 + p2;
      return { ex: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), steps: [
        { show: M(A + ' × ' + B), q: 'Multiply without the points: ' + A + ' × ' + B + ' = ?', a: A * B, hint: 'Regular multiplication.' },
        { show: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), q: 'How many digits after the point are there in both numbers together?', a: tot, hint: 'Count: in ' + fx(A, p1) + ' There are ' + p1 + (p2 ? ', and in ' + fx(B, 1) + ' there is 1.' : ', and in ' + B + ' there are none.') },
        { show: (A * B) + ' → ' + tot + ' ' + he('digits after the point'), q: 'Place the point. What is the answer?', a: A * B / Math.pow(10, tot), hint: 'Count ' + tot + ' digits from the end and place the point. If digits are missing, add a zero in front.' }], fin: String(+(A * B / Math.pow(10, tot)).toFixed(tot)) };
    } });

  // ---------- ממוצע ----------
  T.push({ id: 'memutza', em: '📊', name: 'Average', grade: 'Grades 5–6 and 8', q: ['35172'],
    lesson: [
      { m: '80, 90, 70', t: 'Three tests: eighty, ninety and seventy. What is the average score?' },
      { m: '<div class="mx-cols"><i style="height:80%"></i><i style="height:90%"></i><i style="height:70%"></i></div>', t: 'Think of it as three towers. The average is the height they would all have if we moved blocks from the tall ones to the short ones until all are equal.' },
      { m: '80 + 90 + 70 = ' + M('240'), t: 'In numbers: first add them all up. Two hundred forty.' },
      { m: '240 ÷ ' + M('3') + ' = <b class="ok">80</b>', t: 'Then divide by how many numbers there are. Three tests, so divide by three. The average is eighty.' },
      { m: he('An average of 85 on four tests?') + '<br>85 × 4 = 340', t: 'And if you want to reach a certain average? Multiply the average by the number of tests to get what the total needs to be.' },
      { m: '340 − 240 = <b class="ok">100</b>', t: 'Subtract what you already have, and you know what you need on the last test. Here you need one hundred.' }
    ],
    gen: function (lv) {
      var cnt = lv === 1 ? R(3, 4) : R(4, 6), avg = R(lv === 1 ? 5 : 60, lv === 1 ? 20 : 90), arr = [], s = 0, i;
      for (i = 0; i < cnt - 1; i++) { var v = avg + R(lv === 1 ? -4 : -15, lv === 1 ? 4 : 10); arr.push(v); s += v; }
      var last = avg * cnt - s;
      if (lv < 3) {
        if (last < 0 || last > (lv === 1 ? 40 : 100)) return this.gen(lv);
        arr.push(last);
        return { ex: he((lv === 1 ? 'What is the average of ' : 'Scores: ') + arr.join(', ') + (lv === 1 ? '?' : '. What is the average?')), steps: [
          { show: M(arr.join(' + ')), q: 'Add them all. What do you get?', a: avg * cnt, hint: 'You can add them two at a time.' },
          { show: (avg * cnt) + ' ÷ ?', q: 'How many numbers are there?', a: cnt, hint: 'Count them.' },
          { show: (avg * cnt) + ' ÷ ' + cnt, q: (avg * cnt) + ' ÷ ' + cnt + ' = ?', a: avg, hint: 'Division.' }], fin: he('Average ' + avg) };
      }
      var target = R(75, 92), have = arr.slice(0, 3), sh = have[0] + have[1] + have[2], need = target * 4 - sh;
      if (need < 40 || need > 100) return this.gen(lv);
      return { ex: he('Scores: ' + have.join(', ') + '. What do you need on the fourth test for the average to be ' + target + '?'), steps: [
        { show: M(target + ' × 4'), q: 'What should the total of the four tests be? ' + target + ' × 4 = ?', a: target * 4, hint: 'The average times the number of tests.' },
        { show: M(have.join(' + ')), q: 'How much do you already have? ' + have.join(' + ') + ' = ?', a: sh, hint: 'Add the three scores.' },
        { show: M((target * 4) + ' − ' + sh), q: 'How much is missing?', a: need, hint: 'What you need minus what you have.' }], fin: he('You need ' + need) };
    } });

  // ---------- יחס ופרופורציה ----------
  T.push({ id: 'yachas', em: '🍹', name: 'Ratio and proportion', grade: 'Grades 6 and 8', q: ['35371'],
    lesson: [
      { m: he('3 notebooks = ₪12') + '<br>' + he('5 notebooks = ?'), t: 'Three notebooks cost twelve shekels. How much will five cost?' },
      { m: he('One notebook:') + ' 12 ÷ 3 = ' + M('4'), t: 'The safest way: first work out what one costs. Twelve divided by three is four shekels.' },
      { m: '4 × 5 = <b class="ok">20</b> ₪', t: 'Now multiply by as many as you want: four times five is twenty shekels.' },
      { m: '2 : 3', t: 'A ratio of two to three means: for every two of the first kind, there are three of the second. Five parts in all.' },
      { m: he('40 in a 2:3 ratio') + '<br>40 ÷ 5 = 8 → 16 , 24', t: 'To divide forty in a ratio of two to three: five parts, each part is eight. Two parts are sixteen, three parts are twenty-four.' },
      { m: F(3, 4) + ' = ' + F(9, 'x') + ' → x = ' + F('4 × 9', '3') + ' = <b class="ok">12</b>', t: 'And a proportion: two equal ratios. Cross-multiply: four times nine is thirty-six, divided by three. x equals twelve.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var item = pick([['notebooks', '₪'], ['pens', '₪'], ['kg of apples', '₪'], ['tickets', '₪']]), n1 = R(2, 6), u = R(2, 15), n2; do { n2 = R(2, 12); } while (n2 === n1);
        return { ex: he(n1 + ' ' + item[0] + ' cost ' + n1 * u + ' ' + item[1] + '. How much do these cost: ' + n2 + '?'), steps: [
          { show: M(n1 * u + ' ÷ ' + n1), q: 'How much does one cost? ' + n1 * u + ' ÷ ' + n1 + ' = ?', a: u, hint: 'Divide the price by the quantity.' },
          { show: M(u + ' × ' + n2), q: 'And how much do these cost: ' + n2 + '?', a: u * n2, hint: 'The price of one times the quantity.' }], fin: he(u * n2 + ' ' + item[1]) };
      }
      if (lv === 2) {
        var a = R(1, 5), b; do { b = R(2, 7); } while (gcd(a, b) !== 1 || a === b); var part = R(2, 12), tot = (a + b) * part;
        return { ex: he('Divide ' + tot + ' candies between Dana and Yossi in a ratio of ' + a + ':' + b + '. How many does each one get?'), steps: [
          { show: M(a + ' + ' + b), q: 'How many parts are there in all?', a: a + b, hint: 'Add the numbers in the ratio.' },
          { show: M(tot + ' ÷ ' + (a + b)), q: 'How many candies are in each part?', a: part, hint: 'Divide the total by the number of parts.' },
          { show: M(a + ' × ' + part), q: 'How many does Dana get (' + a + ' parts)?', a: a * part, hint: 'Her number of parts times the size of one part.' },
          { show: M(b + ' × ' + part), q: 'And how many does Yossi get (' + b + ' parts)?', a: b * part, hint: 'Check: together they should make ' + tot + '.' }], fin: he('Dana ' + a * part + ', Yossi ' + b * part) };
      }
      var A = R(2, 9), B = R(2, 9), k = R(2, 6); if (A === B) B++;
      var C = A * k, X = B * k;
      return { ex: F(A, B) + ' = ' + F(C, 'x'), steps: [
        { show: 'x = ' + F(M(B + ' × ' + C), A), q: 'Cross-multiply: ' + B + ' × ' + C + ' = ?', a: B * C, hint: 'The denominator of the first fraction times the numerator of the second.' },
        { show: 'x = ' + F(B * C, M(A)), q: 'Divide by ' + A + '. x = ?', a: X, hint: (B * C) + ' ÷ ' + A }], fin: 'x = ' + X };
    } });

  // ---------- הסתברות ----------
  T.push({ id: 'histabrut', em: '🎲', name: 'Probability', grade: 'Grades 7–9', q: ['35172', '35371'],
    lesson: [
      { m: '🪙 → ' + F(1, 2), t: 'Probability is how likely it is that something will happen. A coin has two possible outcomes, and the chance of getting heads is one out of two, or one half.' },
      { m: F(he('Matching outcomes'), he('All outcomes')), t: 'The rule: the number of outcomes that match what we want, divided by the number of all outcomes.' },
      { m: '🎲 P(3) = ' + F(1, 6), t: 'A die has six possible outcomes. The chance of getting a three is one out of six.' },
      { m: '🎲 ' + he('Even') + ': 2, 4, 6 → ' + F(3, 6) + ' = ' + F(1, 2), t: 'The chance of getting an even number: two, four or six. Three out of six, which is one half.' },
      { m: '🔴🔴🔴🔵🔵 → P(🔴) = ' + F(3, 5), t: 'A bag has three red balls and two blue ones. The chance of drawing a red one is three out of five.' },
      { m: 'P(' + he('Not red') + ') = 1 − ' + F(3, 5) + ' = ' + F(2, 5), t: 'And the chance that it won\'t happen: one minus the chance that it will. All the probabilities together equal one.' }
    ],
    gen: function (lv) {
      if (lv === 2) {
        var ev = pick([['an even number', 3], ['an odd number', 3], ['a number greater than 4', 2], ['a number less than 3', 2], ['a number divisible by 3', 2], ['6', 1], ['a number greater than 1', 5]]);
        var g = gcd(ev[1], 6);
        return { ex: he('You roll a die. What is the chance of getting ' + ev[0] + '?'), steps: [
          { show: '1, 2, 3, 4, 5, 6', q: 'How many outcomes match "' + ev[0] + '"?', a: ev[1], hint: 'Go through 1 to 6 and count.' },
          { show: F(ev[1], 6), q: 'What is the probability? (reduced fraction)', a: ev[1] / 6, fr: [ev[1] / g, 6 / g], hint: 'Matching outcomes divided by 6, and reduce if possible.' }], fin: fracVal(ev[1], 6) };
      }
      var r = R(1, 8), b = R(1, 8), gr = lv === 3 ? R(0, 5) : 0, tot = r + b + gr, col = lv === 3 ? 'Not red' : 'Red', fav = lv === 3 ? tot - r : r, gg = gcd(fav, tot);
      var bag = he(r + ' red, ' + b + ' blue' + (gr ? ' and ' + gr + ' green' : ''));
      var st = [{ show: bag, q: 'How many balls are in the bag altogether?', a: tot, hint: 'Add up all the colors.' }];
      if (lv === 3) {
        st.push({ show: 'P(🔴) = ' + F(r, tot), q: 'What is the chance of drawing a red one? (fraction)', a: r / tot, fr: [r / gcd(r, tot), tot / gcd(r, tot)], hint: r + ' red out of ' + tot + '. Reduce if possible.' });
        st.push({ show: '1 − ' + F(r, tot), q: 'And what is the chance of not red? (reduced fraction)', a: fav / tot, fr: [fav / gg, tot / gg], hint: '1 = ' + tot + '/' + tot + '. Subtract ' + r + '/' + tot + '.' });
      } else st.push({ show: F(r, tot), q: 'What is the chance of drawing a red ball? (reduced fraction)', a: r / tot, fr: [r / gg, tot / gg], hint: 'The number of red balls divided by all the balls: ' + r + '/' + tot + '.' });
      return { ex: he('A bag has ' + r + ' red balls, ' + b + ' blue' + (gr ? ' and ' + gr + ' green' : '') + '. What is the chance of drawing ' + col + '?'), steps: st, fin: fracVal(fav, tot) };
    } });

  // ---------- פונקציה קווית ----------
  T.push({ id: 'kav', em: '📈', name: 'Linear Function and Graph', grade: 'Grades 8–9', q: ['35172', '35372'],
    lesson: [
      { m: 'y = 2x + 1', t: 'A linear function is a rule that takes x and returns y. Here: multiply x by two and add one. On a graph it looks like a straight line.' },
      { m: GRAPH, t: 'This is the graph of y equals two x plus one. The green point is where the line crosses the y-axis, at a height of one.' },
      { m: 'y = ' + M('m') + 'x + ' + M('b'), t: 'In the general form, y equals m x plus b. b is where the line crosses the y-axis. m is the slope: how much the line rises when you move one step to the right.' },
      { m: 'm = 2 → ' + he('One step right, two up'), t: 'In our example the slope is two: with every step to the right, the line rises by two. A negative slope means the line goes down.' },
      { m: '(1, 3) , (3, 7)<br>m = ' + F('7 − 3', '3 − 1') + ' = ' + F(4, 2) + ' = <b class="ok">2</b>', t: 'If there are two points on the line, the slope is the difference between the y values divided by the difference between the x values. Seven minus three is four. Three minus one is two. Four divided by two is two.' },
      { m: '3 = 2·1 + b → b = <b class="ok">1</b>', t: 'And this is how to find b: substitute one point into the equation. Three equals two times one plus b, so b is one.' }
    ],
    gen: function (lv) {
      var m = nz(-4, 5), b = R(-8, 8), x1 = R(-4, 5);
      var eq = 'y = ' + lin(m, b);
      if (lv === 1) {
        return { ex: he('Function') + ' ' + eq + '<br>' + he('What is y when ') + 'x = ' + num(x1) + '?', steps: [
          { show: 'y = ' + M(num(m) + '·' + p(x1)) + (b ? (b < 0 ? ' − ' + (-b) : ' + ' + b) : ''), q: 'Substitute: ' + num(m) + ' × ' + p(x1) + ' = ?', a: m * x1, hint: 'Watch the signs.' },
          { show: 'y = ' + M(num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b)), q: 'Now add b. y = ?', a: m * x1 + b, hint: num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b) }], fin: 'y = ' + num(m * x1 + b) };
      }
      var dx = R(1, 4), x2 = x1 + dx, y1 = m * x1 + b, y2 = m * x2 + b;
      var st = [
        { show: 'm = ' + F(M(num(y2) + ' − ' + p(y1)), num(x2) + ' − ' + p(x1)), q: 'The difference between the y values: ' + num(y2) + ' − ' + p(y1) + ' = ?', a: y2 - y1, hint: 'The y of the second point minus the y of the first.' },
        { show: 'm = ' + F(num(y2 - y1), M(num(x2) + ' − ' + p(x1))), q: 'The difference between the x values: ' + num(x2) + ' − ' + p(x1) + ' = ?', a: dx, hint: 'In the same order as for y.' },
        { show: 'm = ' + F(num(y2 - y1), dx), q: 'The slope m = ?', a: m, hint: 'Divide.' }];
      var ex = he('The line passes through the points') + '<br>(' + num(x1) + ', ' + num(y1) + ') , (' + num(x2) + ', ' + num(y2) + ')<br>' + he(lv === 2 ? 'What is the slope?' : 'What is the equation of the line?');
      if (lv === 2) return { ex: ex, steps: st, fin: 'm = ' + num(m) };
      st.push({ show: num(y1) + ' = ' + num(m) + '·' + p(x1) + ' + ' + M('b'), q: 'Substitute the first point. b = ?', a: b, hint: 'b = ' + num(y1) + ' − ' + p(m * x1) });
      return { ex: ex, steps: st, fin: eq };
    } });

  // ---------- סבב 9: נושאים מפריסות משרד החינוך (תשפ"ז) שלא היו כאן ----------
  function abs(n) { return Math.abs(n); }
  function sg(n) { return n < 0 ? ' − ' + (-n) : ' + ' + n; } // "+ 3" / "− 3" בתוך ביטוי
  function deg(n) { return n + '°'; }
  var SV_NLINE = '<svg viewBox="0 0 260 70" class="mx-svg" aria-hidden="true"><line x1="10" y1="35" x2="250" y2="35" stroke="#a1abc2" stroke-width="2"/>' +
    [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(function (v, i) { var x = 30 + i * 20; return '<line x1="' + x + '" y1="29" x2="' + x + '" y2="41" stroke="#a1abc2"/><text x="' + x + '" y="60" fill="' + (v < 0 ? '#ff9b9b' : v > 0 ? '#7fd1a8' : '#eef1f8') + '" font-size="11" text-anchor="middle">' + (v < 0 ? '−' + (-v) : v) + '</text>'; }).join('') +
    '<path d="M150 22 Q120 4 90 22" fill="none" stroke="#dcb769" stroke-width="2"/><path d="M90 22 l6 -1 l-3 -5" fill="none" stroke="#dcb769" stroke-width="2"/><text x="120" y="12" fill="#dcb769" font-size="11" text-anchor="middle">−3</text></svg>';
  var SV_ANG = '<svg viewBox="0 0 240 150" class="mx-svg" aria-hidden="true"><line x1="10" y1="110" x2="230" y2="110" stroke="#86c5e6" stroke-width="3"/><line x1="60" y1="150" x2="180" y2="10" stroke="#86c5e6" stroke-width="3"/>' +
    '<path d="M155 110 A30 30 0 0 0 135 87" fill="none" stroke="#dcb769" stroke-width="2.5"/><text x="160" y="96" fill="#dcb769" font-size="14">α</text>' +
    '<path d="M105 110 A30 30 0 0 1 135 87" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><text x="96" y="92" fill="#7fd1a8" font-size="14">β</text>' +
    '<path d="M95 110 A30 30 0 0 0 108 132" fill="none" stroke="#dcb769" stroke-width="2.5" stroke-dasharray="3 2"/><text x="76" y="134" fill="#dcb769" font-size="14">γ</text></svg>';
  var SV_AXES = '<svg viewBox="0 0 200 200" class="mx-svg" aria-hidden="true"><g stroke="rgba(255,255,255,.12)">' +
    [20, 40, 60, 80, 120, 140, 160, 180].map(function (v) { return '<line x1="' + v + '" y1="10" x2="' + v + '" y2="190"/><line x1="10" y1="' + v + '" x2="190" y2="' + v + '"/>'; }).join('') +
    '</g><line x1="10" y1="100" x2="190" y2="100" stroke="#a1abc2" stroke-width="1.5"/><line x1="100" y1="10" x2="100" y2="190" stroke="#a1abc2" stroke-width="1.5"/>' +
    '<text x="186" y="94" fill="#a1abc2" font-size="11">x</text><text x="105" y="18" fill="#a1abc2" font-size="11">y</text>' +
    '<path d="M100 100 h60 v-40" fill="none" stroke="#86c5e6" stroke-width="2" stroke-dasharray="4 3"/><circle cx="160" cy="60" r="5" fill="#dcb769"/><text x="140" y="50" fill="#dcb769" font-size="12">(3, 2)</text>' +
    '<circle cx="60" cy="140" r="5" fill="#7fd1a8"/><text x="30" y="160" fill="#7fd1a8" font-size="12">(−2, −2)</text></svg>';
  var SV_BOX = '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M30 60 L140 60 L140 140 L30 140 Z M30 60 L70 25 L180 25 L140 60 M180 25 L180 105 L140 140" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/>' +
    '<text x="85" y="156" fill="#dcb769" font-size="13" text-anchor="middle">a</text><text x="168" y="130" fill="#dcb769" font-size="13">b</text><text x="16" y="104" fill="#dcb769" font-size="13">c</text></svg>';
  var SV_CIRC = '<svg viewBox="0 0 200 170" class="mx-svg" aria-hidden="true"><circle cx="100" cy="85" r="65" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><circle cx="100" cy="85" r="3.5" fill="#eef1f8"/>' +
    '<line x1="100" y1="85" x2="165" y2="85" stroke="#dcb769" stroke-width="2.5"/><text x="130" y="78" fill="#dcb769" font-size="14" text-anchor="middle">r</text>' +
    '<line x1="35" y1="120" x2="165" y2="120" stroke="#7fd1a8" stroke-width="2" stroke-dasharray="5 3"/><text x="100" y="138" fill="#7fd1a8" font-size="12" text-anchor="middle">d = 2r</text></svg>';
  var SV_QUADS = '<svg viewBox="0 0 260 120" class="mx-svg" aria-hidden="true"><path d="M20 90 L90 90 L110 30 L40 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/><text x="65" y="112" fill="#a1abc2" font-size="11" text-anchor="middle">Parallelogram</text>' +
    '<path d="M175 15 L210 60 L175 105 L140 60 Z" fill="rgba(127,209,168,.12)" stroke="#7fd1a8" stroke-width="2.5"/><line x1="140" y1="60" x2="210" y2="60" stroke="#dcb769" stroke-dasharray="4 3"/><line x1="175" y1="15" x2="175" y2="105" stroke="#dcb769" stroke-dasharray="4 3"/><text x="230" y="64" fill="#a1abc2" font-size="11" text-anchor="middle">Rhombus</text></svg>';

  // ---------- מספרים מכוונים ----------
  T.push({ id: 'mechuvanim', em: '➖', name: 'Signed Numbers: Add, Subtract, Multiply and Divide', grade: '7th grade',
    lesson: [
      { m: SV_NLINE, t: 'On the number line, the positive numbers are to the right of zero and the negative numbers are to the left. The farther left you go, the smaller the number.' },
      { m: '3 ↔ −3 &nbsp; |−3| = ' + M('3'), t: 'Every number has an opposite, the same distance from zero on the other side: three and negative three. The distance from zero is called absolute value, and it is always positive.' },
      { m: '−4 + (−3) = <b class="ok">−7</b>', t: 'Adding two numbers with the same sign: add their absolute values and keep the sign. Four plus three is seven, and both are negative, so negative seven.' },
      { m: '−8 + 5 = <b class="ok">−3</b>', t: 'Adding numbers with different signs: subtract the smaller from the larger, without the signs, and take the sign of the number with the larger absolute value. Eight minus five is three. Eight is larger and it is negative, so negative three.' },
      { m: '5 − (−2) = 5 + ' + M('2') + ' = <b class="ok">7</b>', t: 'Subtracting is adding the opposite number. Five minus negative two is five plus two, which is seven.' },
      { m: '(−) · (−) = + &nbsp; (−) · (+) = −', t: 'In multiplication and division: work with the numbers without their signs. If the signs are the same, the result is positive. If the signs are different, the result is negative.' },
      { m: '(−6) · (−3) = <b class="ok">18</b> &nbsp; 20 ÷ (−4) = <b class="ok">−5</b>', t: 'Negative six times negative three: same signs, eighteen. Twenty divided by negative four: different signs, negative five.' }
    ],
    gen: function (lv) {
      function addSteps(a, b) { // a + b
        if ((a < 0) === (b < 0)) return [
          { show: '|' + num(a) + '| + |' + num(b) + '|', q: 'Same sign: add without the signs. ' + abs(a) + ' + ' + abs(b) + ' = ?', a: abs(a) + abs(b), hint: 'Ignore the minus signs for a moment, and add.' },
          { show: num(a) + ' + ' + p(b), q: 'And keep the shared sign. What is the result?', a: a + b, hint: a < 0 ? 'Both are negative, so the result is negative.' : 'Both are positive, so the result is positive.' }];
        var big = abs(a) >= abs(b) ? a : b;
        return [
          { show: '|' + num(big) + '| − |' + num(big === a ? b : a) + '|', q: 'Different signs: subtract the smaller from the larger, without the signs. ' + Math.max(abs(a), abs(b)) + ' − ' + Math.min(abs(a), abs(b)) + ' = ?', a: abs(abs(a) - abs(b)), hint: 'The larger minus the smaller, without minus signs.' },
          { show: num(a) + ' + ' + p(b), q: 'The sign is that of ' + num(big) + ' (the larger absolute value). What is the result?', a: a + b, hint: big < 0 ? 'The number with the larger absolute value is negative, so the result is negative.' : 'The number with the larger absolute value is positive, so the result is positive.' }];
      }
      if (lv === 1) {
        var a = nz(-15, 15), b = nz(-15, 15), minus = Math.random() < 0.5;
        if (!minus) { if ((a < 0) === (b < 0) && Math.random() < 0.6) b = -b; return { ex: num(a) + ' + ' + p(b), steps: addSteps(a, b), fin: num(a + b) }; }
        var st = [{ show: num(a) + ' − ' + p(b) + ' = ' + num(a) + ' + ' + M('?'), q: 'Subtracting is adding the opposite. What is the opposite of ' + num(b) + '?', a: -b, hint: 'Flip the sign.' }].concat(addSteps(a, -b));
        return { ex: num(a) + ' − ' + p(b), steps: st, fin: num(a - b) };
      }
      if (lv === 2) {
        var x = nz(-12, 12), y = nz(-9, 9), div = Math.random() < 0.5;
        if (x > 0 && y > 0) x = -x;
        var res = x * y, ex = div ? num(res) + ' ÷ ' + p(y) : p(x) + ' · ' + p(y);
        return { ex: ex, steps: [
          { show: div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' · ' + abs(y), q: 'First without the signs: ' + (div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' × ' + abs(y)) + ' = ?', a: div ? abs(x) : abs(res), hint: div ? 'Regular division, like in the times table.' : 'Regular multiplication.' },
          { show: ex, q: 'Now the sign: same signs give plus, different signs give minus. What is the result?', a: div ? x : res, hint: ((div ? res : x) < 0) === (y < 0) ? 'The two signs are the same, so the result is positive.' : 'The signs are different, so the result is negative.' }], fin: num(div ? x : res) };
      }
      var u = nz(-9, 9), v = nz(-9, 9), c = nz(-20, 20), d = nz(-12, 12);
      if (u > 0 && v > 0) v = -v;
      var pr = u * v, s1 = pr + c, s2 = s1 - d;
      return { ex: p(u) + ' · ' + p(v) + ' + ' + p(c) + ' − ' + p(d), steps: [
        { show: M(p(u) + ' · ' + p(v)) + ' + ' + p(c) + ' − ' + p(d), q: 'Multiply first: ' + p(u) + ' × ' + p(v) + ' = ?', a: pr, hint: 'Same signs: plus. Different: minus.' },
        { show: M(num(pr) + ' + ' + p(c)) + ' − ' + p(d), q: num(pr) + ' + ' + p(c) + ' = ?', a: s1, hint: (pr < 0) === (c < 0) ? 'Same sign: add and keep the sign.' : 'Different signs: subtract the smaller from the larger, and take the sign of the one with the larger absolute value.' },
        { show: M(num(s1) + ' − ' + p(d)), q: 'Subtracting is adding the opposite: ' + num(s1) + ' + ' + p(-d) + ' = ?', a: s2, hint: 'The opposite of ' + num(d) + ' is ' + num(-d) + '.' }], fin: num(s2) };
    } });

  // ---------- זוויות ----------
  T.push({ id: 'zaviot', em: '📐', name: 'Angles: Adjacent, Vertical and in a Triangle', grade: 'Grades 7–8', q: ['35371'],
    lesson: [
      { m: SV_ANG, t: 'When two straight lines cross, four angles are formed. Alpha and beta are next to each other on a straight line. They are called adjacent angles.' },
      { m: 'α + β = ' + M('180°'), t: 'Adjacent angles complete each other to a straight line, so their sum is one hundred and eighty degrees.' },
      { m: 'α = γ', t: 'Alpha and gamma are across from each other, and they are called vertical angles. Vertical angles are equal to each other.' },
      { m: '50° + 60° + ' + M('?') + ' = 180°', t: 'The sum of the angles in a triangle is always one hundred and eighty degrees. If two angles are fifty and sixty, the third is seventy.' },
      { m: he('Parallel lines:') + '<br>' + he('Alternate angles are equal · Corresponding angles are equal'), t: 'When a line crosses two parallel lines, the alternate angles are equal, and the corresponding angles are equal.' },
      { m: '(2x + 20) + (3x + 10) = 180', t: 'Sometimes the angles are written using x. Build an equation from the rule: adjacent angles add up to one hundred and eighty, or vertical angles are equal, and solve.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(3, 16) * 10 + pick([0, 5]);
        return { ex: he('Angle α is ' + al + '°. β is adjacent to α, and γ is vertical to α. Find β and γ.'), steps: [
          { show: 'α + β = 180°', q: 'Adjacent angles: β = 180° − ' + al + '° = ?', a: 180 - al, hint: 'Adjacent angles add up to 180.' },
          { show: 'γ = α', q: 'Vertical angles are equal. γ = ?', a: al, hint: 'A vertical angle equals the angle across from it.' }], fin: 'β = ' + deg(180 - al) + ' · γ = ' + deg(al) };
      }
      if (lv === 2) {
        var A = R(3, 9) * 10 + pick([0, 5]), B = R(2, 9) * 10;
        if (A + B > 160) B = 160 - A;
        return { ex: he('A triangle has two angles: ' + A + '° and ' + B + '°. What is the third angle? And what is the angle adjacent to it?'), steps: [
          { show: A + '° + ' + B + '°', q: 'The sum of the two known angles:', a: A + B, hint: 'Add them.' },
          { show: '180° − ' + (A + B) + '°', q: 'The angles in a triangle add up to 180°. The third angle = ?', a: 180 - A - B, hint: 'Subtract from 180.' },
          { show: '180° − ' + (180 - A - B) + '°', q: 'And the angle adjacent to the third angle (the exterior angle):', a: A + B, hint: 'An adjacent angle completes it to 180. Note: it equals the sum of the other two angles.' }], fin: deg(180 - A - B) + ' · ' + deg(A + B) };
      }
      var eq = Math.random() < 0.5, x, a1 = R(2, 5), b1 = R(1, 4) * 5, a2, b2, ang;
      if (eq) { // קודקודיות או מתחלפות: שוות
        a2 = a1 + R(1, 3); x = R(4, 15); b2 = a1 * x + b1 - a2 * x;
        ang = a1 * x + b1;
        if (ang <= 0 || ang >= 180 || b2 === 0) { a1 = 3; b1 = 10; a2 = 5; x = 15; b2 = -20; ang = 55; }
        return { ex: he('Two alternate angles between parallel lines:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Find x and the size of the angle.'), steps: [
          { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Alternate angles are equal. Move terms across: how many x are left on one side? (' + a2 + ' − ' + a1 + ')', a: a2 - a1, hint: 'Subtract the smaller coefficient from the larger.' },
          { show: (a2 - a1) + 'x = ' + num(b1) + ' − ' + p(b2), q: 'And the numbers? ' + num(b1) + ' − ' + p(b2) + ' = ?', a: b1 - b2, hint: 'The number on the side of ' + lin(a1, b1) + ' minus the number on the other side.' },
          { show: 'x = ' + F(b1 - b2, a2 - a1), q: 'x = ?', a: x, hint: 'Divide.' },
          { show: lin(a1, b1) + ' = ' + a1 + '·' + x + ' + ' + b1, q: 'Substitute x. The size of the angle:', a: ang, hint: 'Multiply and add.' }], fin: 'x = ' + x + ' · ' + deg(ang) };
      }
      x = R(5, 20); a2 = R(2, 5); b2 = pick([0, 5, 10, 20, -10]); ang = a1 * x + b1;
      var tot = (a1 + a2) * x + b1 + b2;
      if (tot !== 180) b2 += 180 - tot;
      var ang2 = a2 * x + b2;
      if (ang2 <= 0 || ang <= 0) { a1 = 2; b1 = 20; a2 = 3; b2 = 10; x = 30; ang = 80; ang2 = 100; }
      return { ex: he('Two adjacent angles:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Find x and the two angles.'), steps: [
        { show: '(' + lin(a1, b1) + ') + (' + lin(a2, b2) + ') = 180', q: 'Adjacent angles: the sum is 180. Combine like terms: how many x are there in total?', a: a1 + a2, hint: a1 + ' + ' + a2 },
        { show: (a1 + a2) + 'x' + sg(b1 + b2) + ' = 180', q: (a1 + a2) + 'x = 180 − ' + p(b1 + b2) + ' = ?', a: 180 - b1 - b2, hint: 'Move the number to the other side.' },
        { show: 'x = ' + F(180 - b1 - b2, a1 + a2), q: 'x = ?', a: x, hint: 'Divide.' },
        { show: lin(a1, b1) + ' = ' + a1 + '·' + x + sg(b1), q: 'The first angle:', a: ang, hint: 'Substitute x.' },
        { show: '180° − ' + ang + '°', q: 'And the second angle:', a: 180 - ang, hint: 'An adjacent angle completes it to 180.' }], fin: 'x = ' + x + ' · ' + deg(ang) + ', ' + deg(180 - ang) };
    } });

  // ---------- ביטויים אלגבריים והצבה ----------
  T.push({ id: 'bituyim', em: '🔤', name: 'Algebraic Expressions and Substitution', grade: '7th grade',
    lesson: [
      { m: '3 · ' + M('x') + ' + 5', t: 'An algebraic expression is a math expression with a variable, a letter that stands for a number. Here: three times x, plus five.' },
      { m: '3x = 3 · x', t: 'When three and x are written right next to each other, it means three times x. The multiplication sign is simply left out.' },
      { m: 'x = 4 → 3 · ' + M('4') + ' + 5', t: 'Substitution: replace the letter with a number. If x equals four, write four in place of every x.' },
      { m: '12 + 5 = <b class="ok">17</b>', t: 'Then calculate using the order of operations: multiplication first, three times four is twelve, and then plus five, seventeen.' },
      { m: 'x = −2 → ' + M('(−2)') + '² = 4', t: 'When you substitute a negative number, put it in parentheses. Negative two squared is four, because minus times minus is plus.' },
      { m: '2a − 3b , a = 5 , b = −1<br>10 − (−3) = <b class="ok">13</b>', t: 'There can be several letters. Substitute each one in its place: two times five is ten. Three times negative one is negative three. Ten minus negative three is thirteen.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 9), b = R(1, 20), x = R(1, 10), op = Math.random() < 0.7;
        var ex = op ? a + 'x + ' + b : a + 'x − ' + b;
        if (!op && a * x < b) x = Math.ceil(b / a) + R(0, 3);
        return { ex: he('Substitute') + ' x = ' + x + ' ' + he('into the expression') + '<br>' + ex, steps: [
          { show: M(a + ' · ' + x) + (op ? ' + ' : ' − ') + b, q: 'Multiplication first: ' + a + ' × ' + x + ' = ?', a: a * x, hint: a + 'x means ' + a + ' times x.' },
          { show: M(a * x + (op ? ' + ' : ' − ') + b), q: 'And now ' + a * x + (op ? ' + ' : ' − ') + b + ' = ?', a: op ? a * x + b : a * x - b, hint: 'Regular addition or subtraction.' }], fin: num(op ? a * x + b : a * x - b) };
      }
      if (lv === 2) {
        var p1 = R(2, 6), q1 = R(2, 6), av = nz(-6, 8), bv = nz(-6, 6), minus = Math.random() < 0.5;
        var t1 = p1 * av, t2 = q1 * bv, res = minus ? t1 - t2 : t1 + t2;
        return { ex: he('Substitute') + ' a = ' + num(av) + ' , b = ' + num(bv) + '<br>' + p1 + 'a ' + (minus ? '−' : '+') + ' ' + q1 + 'b', steps: [
          { show: M(p1 + ' · ' + p(av)) + (minus ? ' − ' : ' + ') + q1 + ' · ' + p(bv), q: p1 + ' × ' + p(av) + ' = ?', a: t1, hint: 'Pay attention to the sign.' },
          { show: num(t1) + (minus ? ' − ' : ' + ') + M(q1 + ' · ' + p(bv)), q: q1 + ' × ' + p(bv) + ' = ?', a: t2, hint: 'Pay attention to the sign.' },
          { show: M(num(t1) + (minus ? ' − ' : ' + ') + p(t2)), q: 'Now calculate: ' + num(t1) + (minus ? ' − ' : ' + ') + p(t2) + ' = ?', a: res, hint: minus ? 'Subtracting is adding the opposite.' : 'Addition of signed numbers.' }], fin: num(res) };
      }
      var xv = nz(-5, 5), bb = nz(-6, 6), cc = R(-9, 9), sq = xv * xv, mid = bb * xv, tot = sq + mid + cc;
      return { ex: he('Substitute') + ' x = ' + num(xv) + '<br>' + quad(1, bb, cc).replace(' = 0', ''), steps: [
        { show: M(p(xv) + '²'), q: 'The exponent first: ' + p(xv) + '² = ?', a: sq, hint: 'A number squared is always positive (or zero).' },
        { show: sq + ' ' + M((bb < 0 ? '−' : '+') + ' ' + abs(bb) + ' · ' + p(xv)) + (cc ? sg(cc) : ''), q: num(bb) + ' × ' + p(xv) + ' = ?', a: mid, hint: 'Multiply, including the sign of the coefficient.' },
        { show: M(sq + ' + ' + p(mid) + (cc ? sg(cc) : '')), q: 'Add everything up. The result:', a: tot, hint: sq + ' + ' + p(mid) + (cc ? sg(cc) : '') }], fin: num(tot) };
    } });

  // ---------- מערכת צירים ----------
  T.push({ id: 'tzirim', em: '🗺️', name: 'Coordinate Plane: Points, Segments and Areas', grade: '7th grade',
    lesson: [
      { m: SV_AXES, t: 'A coordinate plane is made of two number lines: the horizontal x-axis and the vertical y-axis. They meet at zero, at the origin.' },
      { m: '(3, 2)', t: 'Every point is written as an ordered pair: first x, how many steps right or left, and then y, how many steps up or down. The point three, two: three to the right and two up.' },
      { m: '(−2, −2)', t: 'A negative number means the other direction: negative two in x is two to the left, and negative two in y is two down.' },
      { m: 'A(1, 3) , B(6, 3) → AB = 6 − 1 = <b class="ok">5</b>', t: 'A segment parallel to the x-axis: both points have the same y. The length is the difference between the x values, the larger minus the smaller.' },
      { m: 'C(6, −1) → BC = 3 − (−1) = <b class="ok">4</b>', t: 'A segment parallel to the y-axis: both points have the same x, and the length is the difference between the y values. Three minus negative one is four.' },
      { m: '5 · 4 = <b class="ok">20</b>', t: 'From there you can calculate areas: a rectangle with sides five and four has an area of twenty.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var x1 = R(0, 4), x2 = x1 + R(2, 7), y1 = R(0, 4), y2 = y1 + R(2, 6);
        return { ex: he('Rectangle ABCD:') + ' A(' + x1 + ', ' + y1 + ') B(' + x2 + ', ' + y1 + ') C(' + x2 + ', ' + y2 + ') D(' + x1 + ', ' + y2 + ')<br>' + he('What are the side lengths and what is the area?'), steps: [
          { show: 'AB = ' + x2 + ' − ' + x1, q: 'AB is parallel to the x-axis. Its length:', a: x2 - x1, hint: 'The difference between the x values.' },
          { show: 'BC = ' + y2 + ' − ' + y1, q: 'BC is parallel to the y-axis. Its length:', a: y2 - y1, hint: 'The difference between the y values.' },
          { show: (x2 - x1) + ' · ' + (y2 - y1), q: 'Area of the rectangle:', a: (x2 - x1) * (y2 - y1), hint: 'Length times width.' }], fin: he('Area ' + (x2 - x1) * (y2 - y1)) };
      }
      if (lv === 2) {
        var ax = R(-6, -1), bx = R(1, 6), ay = R(-5, 0), cy = R(1, 6), w = bx - ax, h = cy - ay;
        return { ex: he('Rectangle ABCD:') + ' A(' + num(ax) + ', ' + num(ay) + ') B(' + bx + ', ' + num(ay) + ') C(' + bx + ', ' + cy + ')<br>' + he('Find D, the perimeter and the area.'), steps: [
          { show: 'D(' + M('?') + ', ?)', q: 'D is above A. What is the x-coordinate of D?', a: ax, hint: 'Side AD is parallel to the y-axis, so A and D have the same x.' },
          { show: 'D(' + num(ax) + ', ' + M('?') + ')', q: 'And what is the y-coordinate of D?', a: cy, hint: 'D is at the same height as C.' },
          { show: 'AB = ' + bx + ' − ' + p(ax), q: 'Length of AB:', a: w, hint: 'The difference between the x values. Minus a minus is plus.' },
          { show: 'BC = ' + cy + ' − ' + p(ay), q: 'Length of BC:', a: h, hint: 'The difference between the y values.' },
          { show: '2 · (' + w + ' + ' + h + ')', q: 'Perimeter of the rectangle:', a: 2 * (w + h), hint: 'Two long sides and two short ones.' },
          { show: w + ' · ' + h, q: 'Area of the rectangle:', a: w * h, hint: 'Length times width.' }], fin: 'D(' + num(ax) + ', ' + cy + ') · ' + he('Circumference ' + 2 * (w + h) + ' · Area ' + w * h) };
      }
      var px = R(-6, 0), qx = px + R(2, 5) * 2, y0 = R(-4, 1), tx = R(-3, 5), ty = y0 + pick([1, -1]) * R(2, 7), base = qx - px, hh = abs(ty - y0);
      return { ex: he('Triangle:') + ' P(' + num(px) + ', ' + num(y0) + ') Q(' + num(qx) + ', ' + num(y0) + ') R(' + num(tx) + ', ' + num(ty) + ')<br>' + he('What is the area of the triangle?'), steps: [
        { show: 'PQ = ' + num(qx) + ' − ' + p(px), q: 'The base PQ is parallel to the x-axis. Its length:', a: base, hint: 'P and Q have the same y. Subtract the x values.' },
        { show: 'h = |' + num(ty) + ' − ' + p(y0) + '|', q: 'The height: the distance of R from the line y = ' + num(y0) + '.', a: hh, hint: 'The difference between the y of R and ' + num(y0) + ', without the sign.' },
        { show: F(base + ' · ' + hh, 2), q: 'Area of the triangle:', a: base * hh / 2, hint: 'Base times height, divided by 2.' }], fin: he('Area ' + base * hh / 2) };
    } });

  // ---------- פילוג מורחב וכפל מקוצר ----------
  T.push({ id: 'kefel-mekutzar', em: '🧮', name: 'Expanding Brackets and Short Multiplication Formulas', grade: '9th grade',
    lesson: [
      { m: '(a + b)(c + d) = ac + ad + bc + bd', t: 'The extended distributive property: when you multiply two sets of parentheses, each term in the first multiplies each term in the second. Four products.' },
      { m: '(x + 2)(x + 5) = x² + 5x + 2x + 10', t: 'For example: x times x is x squared. x times five is five x. Two times x is two x. And two times five is ten.' },
      { m: '= x² + ' + M('7') + 'x + ' + M('10'), t: 'Then combine like terms: five x plus two x is seven x. Note: seven is the sum of two and five, and ten is their product.' },
      { m: '(a + b)² = a² + ' + M('2ab') + ' + b²', t: 'The first short multiplication formula: a sum squared. The square of the first, plus twice the product, plus the square of the second.' },
      { m: '(a − b)² = a² − 2ab + b²', t: 'A difference squared: the same thing, only the middle term has a minus.' },
      { m: '(a + b)(a − b) = a² − b²', t: 'And a sum times a difference: the square of the first minus the square of the second. The middle terms cancel each other out.' },
      { m: '(x + 3)² = x² + ' + M('6') + 'x + 9', t: 'Example: x plus three, squared. x squared, plus twice three x, which is six x, plus nine.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var m = nz(-9, 9), n = nz(-9, 9);
        return { ex: brk2(m) + brk2(n) + ' = x² + ?x + ?', steps: [
          { show: 'x · x = x²', q: 'What is the coefficient of x after combining like terms? (' + num(m) + ' + ' + p(n) + ')', a: m + n, hint: 'x · ' + p(n) + ' plus ' + p(m) + ' · x: add the coefficients.' },
          { show: p(m) + ' · ' + p(n), q: 'And what is the constant term? (' + p(m) + ' × ' + p(n) + ')', a: m * n, hint: 'Multiply the two numbers, with their signs.' }], fin: quad(1, m + n, m * n).replace(' = 0', '') };
      }
      if (lv === 2) {
        var k = nz(-9, 9), which = R(0, 2);
        if (which === 2) { k = abs(k); return { ex: '(x + ' + k + ')(x − ' + k + ') = x² − ?', steps: [
          { show: '(a + b)(a − b) = a² − b²', q: 'The middle terms cancel out. What is ' + k + '²?', a: k * k, hint: k + ' × ' + k }], fin: 'x² − ' + k * k }; }
        var s = which === 0 ? abs(k) : -abs(k);
        return { ex: '(x ' + (s < 0 ? '− ' : '+ ') + abs(s) + ')² = x² ' + (s < 0 ? '−' : '+') + ' ?x + ?', steps: [
          { show: '2 · x · ' + abs(s), q: 'The middle term: twice the product. 2 × ' + abs(s) + ' = ?', a: 2 * abs(s), hint: (s < 0 ? '(a − b)² = a² − 2ab + b²' : '(a + b)² = a² + 2ab + b²') },
          { show: abs(s) + '²', q: 'And the last term: ' + abs(s) + '² = ?', a: s * s, hint: 'squared: always positive.' }], fin: 'x² ' + (s < 0 ? '−' : '+') + ' ' + 2 * abs(s) + 'x + ' + s * s };
      }
      var a1 = R(2, 5), b1 = nz(-7, 7), a2 = R(1, 4), b2 = nz(-7, 7);
      var A = a1 * a2, B = a1 * b2 + b1 * a2, C = b1 * b2;
      return { ex: '(' + lin(a1, b1) + ')(' + lin(a2, b2) + ')', steps: [
        { show: M(a1 + 'x · ' + (a2 === 1 ? '' : a2) + 'x'), q: 'The coefficient of x²: ' + a1 + ' × ' + a2 + ' = ?', a: A, hint: 'The first times the first.' },
        { show: a1 + 'x · ' + p(b2) + ' + ' + p(b1) + ' · ' + (a2 === 1 ? '' : a2) + 'x', q: 'The coefficient of x after combining like terms: (' + a1 + ' × ' + p(b2) + ') + (' + p(b1) + ' × ' + a2 + ') = ?', a: B, hint: 'The outer plus the inner.' },
        { show: p(b1) + ' · ' + p(b2), q: 'The constant term:', a: C, hint: 'The last term times the last term.' }], fin: quad(A, B, C).replace(' = 0', '') };
    } });
  function brk2(n) { return '(x ' + (n < 0 ? '− ' + (-n) : '+ ' + n) + ')'; }

  // ---------- אי שוויונות ----------
  T.push({ id: 'i-shivyon', em: '↔️', name: 'Linear inequalities', grade: 'Grades 8–9',
    lesson: [
      { m: 'x + 3 > 7', t: 'An inequality is like an equation, but instead of equals there is greater than or less than. The solution isn\'t a single number but a range of numbers.' },
      { m: 'x > ' + M('4'), t: 'Here: every number greater than four is a solution. Five, ten, four and a half. But not four itself.' },
      { m: '2x − 1 ≤ 9 → 2x ≤ 10 → x ≤ <b class="ok">5</b>', t: 'Solve it like an equation: move terms across and divide. Less than or equal to means that five itself is also a solution.' },
      { m: '−3x > 12 → x ' + M('<') + ' −4', t: 'The important rule: when you multiply or divide by a negative number, flip the direction of the sign. Negative three x is greater than twelve, so x is less than negative four.' },
      { m: he('Check:') + ' x = −5 → 15 > 12 ✓', t: 'You can always check: pick a number from the range, such as negative five, and substitute it. Fifteen is greater than twelve, which is true.' }
    ],
    gen: function (lv) {
      var sym = pick(['>', '<', '≥', '≤']), flip = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
      if (lv === 1) {
        var b = R(2, 15), c = R(-5, 20);
        return { ex: 'x + ' + b + ' ' + sym + ' ' + num(c), steps: [
          { show: 'x ' + sym + ' ' + num(c) + ' − ' + b, q: 'Move ' + b + ' to the other side. x ' + sym + ' ?', a: c - b, hint: 'Subtract ' + b + ' from both sides.' }], fin: 'x ' + sym + ' ' + num(c - b) };
      }
      var a = R(2, 7), x0 = R(-6, 8), bb = nz(-12, 12), neg = lv === 3;
      if (neg) a = -a;
      var rhs = a * x0 + bb, s2 = neg ? flip[sym] : sym;
      var st = [
        { show: lin(a, 0) + ' ' + sym + ' ' + num(rhs) + ' − ' + p(bb), q: 'Move the number across: ' + lin(a, 0) + ' ' + sym + ' ?', a: rhs - bb, hint: num(rhs) + ' − ' + p(bb) },
        { show: 'x ' + M(s2) + ' ' + F(num(rhs - bb), num(a)), q: neg ? 'Divide by ' + num(a) + ' is a negative number, so the sign flips to ' + s2 + '. x ' + s2 + ' ?' : 'Divide by ' + a + '. x ' + sym + ' ?', a: x0, hint: neg ? 'Dividing by a negative number? Flip the direction of the sign.' : 'Dividing by a positive number doesn\'t change the sign.' }];
      return { ex: lin(a, bb) + ' ' + sym + ' ' + num(rhs), steps: st, fin: 'x ' + s2 + ' ' + num(x0) };
    } });

  // ---------- משוואות עם מכנה ושברים אלגבריים ----------
  T.push({ id: 'mechanim', em: '➗', name: 'Equations with denominators and the domain', grade: '9th grade',
    lesson: [
      { m: F('x', 3) + ' + 2 = 5', t: 'In an equation with a numerical denominator, you can get rid of the fraction: multiply every term on both sides by the denominator.' },
      { m: F('x', 2) + ' + ' + F('x', 3) + ' = 10 &nbsp; | · ' + M('6'), t: 'When there are several denominators, multiply by the common denominator. For two and three, the common denominator is six.' },
      { m: '3x + 2x = 60 → 5x = 60 → x = <b class="ok">12</b>', t: 'Six divided by two is three, so three x. Six divided by three is two, so two x. Ten times six is sixty. And five x equals sixty, so x is twelve.' },
      { m: F(12, 'x − 2') + ' = 3', t: 'When x is in the denominator, first check the domain: which values can\'t be substituted, because you can\'t divide by zero.' },
      { m: 'x − 2 ≠ 0 → x ≠ ' + M('2'), t: 'Here the denominator is zero when x is two, so x is not equal to two.' },
      { m: '12 = 3(x − 2) → x − 2 = 4 → x = <b class="ok">6</b>', t: 'Now multiply by the denominator and solve. Six is allowed, because it isn\'t two. If the result had been two, the solution would be rejected.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var d = R(2, 9), k = nz(-6, 9), b = R(-8, 8), x = d * k, c = k + b;
        return { ex: F('x', d) + (b ? sg(b) : '') + ' = ' + num(c), steps: [
          { show: F('x', d) + ' = ' + num(c) + (b ? ' − ' + p(b) : ''), q: 'Isolate the fraction: ' + F('x', d) + ' = ?', a: k, hint: 'Move ' + num(b) + ' to the other side.' },
          { show: 'x = ' + num(k) + ' · ' + d, q: 'Multiply by the denominator. x = ?', a: x, hint: 'The fraction x over ' + d + ' equals ' + num(k) + ', so x is ' + num(k) + ' times ' + d + '.' }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var pr = pick([[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6], [2, 6], [3, 5]]), a = pr[0], bb = pr[1], L = lcm(a, bb), co = L / a + L / bb, x2 = (L / gcd(L, co)) * nz(-3, 4), rhs = x2 / a + x2 / bb;
        return { ex: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs), steps: [
          { show: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs) + ' &nbsp; | · ' + M('?'), q: 'What is the common denominator of ' + a + ' and ' + bb + '?', a: L, hint: 'The smallest number divisible by both ' + a + ' and ' + bb + '.' },
          { show: (L / a) + 'x + ' + (L / bb) + 'x = ' + num(rhs) + ' · ' + L, q: 'After multiplying: how many x are on the left side? (' + (L / a) + ' + ' + (L / bb) + ')', a: co, hint: L + ' ÷ ' + a + ' = ' + L / a + ', and ' + L + ' ÷ ' + bb + ' = ' + L / bb + '.' },
          { show: co + 'x = ' + num(rhs * L), q: 'x = ?', a: x2, hint: num(rhs * L) + ' ÷ ' + co }], fin: 'x = ' + num(x2) };
      }
      var m0 = nz(-6, 6), c3 = nz(-5, 5), q = nz(-6, 6), num3 = c3 * q;
      return { ex: F(num(num3), 'x' + sg(-m0)) + ' = ' + num(c3), steps: [
        { show: 'x' + sg(-m0) + ' ≠ 0', q: 'Domain: which x is not allowed? x ≠ ?', a: m0, hint: 'What makes the denominator zero?' },
        { show: num(num3) + ' = ' + p(c3) + '(x' + sg(-m0) + ')', q: 'Multiply by the denominator and divide by ' + num(c3) + ': x' + sg(-m0) + ' = ?', a: q, hint: num(num3) + ' ÷ ' + p(c3) },
        { show: 'x = ' + num(q) + ' + ' + p(m0), q: 'x = ? (and check that it\'s in the domain)', a: q + m0, hint: 'Move ' + num(-m0) + ' to the other side.' }], fin: 'x = ' + num(q + m0) + ' (x ≠ ' + num(m0) + ')' };
    } });

  // ---------- גופים: נפח ושטח פנים ----------
  T.push({ id: 'gufim', em: '📦', name: 'Solids: box, prism, cylinder and cone', grade: 'Grades 6–8', q: ['35372'],
    lesson: [
      { m: SV_BOX, t: 'A box has three dimensions: length, width and height. Every box has six faces, and each face is a rectangle.' },
      { m: 'V = a · b · c', t: 'Volume is how many one-centimeter cubes fit inside. For a box: length times width times height, measured in cubic centimeters.' },
      { m: 'S = 2(ab + bc + ac)', t: 'Surface area is how much paper you need to wrap the box: the sum of the areas of the six faces. There are three pairs of equal faces.' },
      { m: 'V = ' + he('Base area') + ' · h', t: 'For a prism and a cylinder: volume is base area times height. In a triangular prism the base is a triangle, and in a cylinder the base is a circle.' },
      { m: 'V' + he('galil (roll)') + ' = πr²h', t: 'In a cylinder the base area is pi r squared, so the volume is pi r squared times the height.' },
      { m: 'V' + he('Cone') + ' = ' + F('πr²h', 3), t: 'And a cone with the same base and the same height holds exactly one third of the cylinder.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 12), b = R(2, 9), c = R(2, 10);
        return { ex: he('A box measuring ' + a + ' × ' + b + ' × ' + c + ' cm. What is its volume and what is its surface area?'), steps: [
          { show: a + ' · ' + b, q: 'Base area: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Length times width.' },
          { show: a * b + ' · ' + c, q: 'Volume: base area times height.', a: a * b * c, hint: a * b + ' × ' + c },
          { show: a * b + ' + ' + b * c + ' + ' + a * c, q: 'Sum of three different faces: ' + a * b + ' + ' + b * c + ' + ' + a * c + ' = ?', a: a * b + b * c + a * c, hint: 'ab + bc + ac' },
          { show: '2 · ' + (a * b + b * c + a * c), q: 'Surface area: twice that.', a: 2 * (a * b + b * c + a * c), hint: 'Each face appears twice.' }], fin: 'V = ' + a * b * c + ' · S = ' + 2 * (a * b + b * c + a * c) };
      }
      if (lv === 2) {
        var l1 = R(2, 9), l2 = R(1, 6) * 2, h = R(3, 15);
        return { ex: he('A right triangular prism. The base: a right triangle with legs ' + l1 + ' and ' + l2 + ' cm. The height of the prism is ' + h + ' cm. What is the volume?'), steps: [
          { show: F(l1 + ' · ' + l2, 2), q: 'Base area (right triangle):', a: l1 * l2 / 2, hint: 'Leg times leg, divided by 2.' },
          { show: l1 * l2 / 2 + ' · ' + h, q: 'Volume: base area times height.', a: l1 * l2 / 2 * h, hint: (l1 * l2 / 2) + ' × ' + h }], fin: 'V = ' + l1 * l2 / 2 * h };
      }
      var cone = Math.random() < 0.5, r = R(1, 6), hh = cone ? R(1, 4) * 3 : R(2, 12);
      return { ex: he((cone ? 'Cone' : 'galil (roll)') + ' with base radius ' + r + ' cm and height ' + hh + ' cm. What is the volume? (Write how many times π)'), steps: [
        { show: 'π · ' + r + '²', q: 'The base area is π times what? (' + r + '²)', a: r * r, hint: 'The radius squared.' },
        { show: (cone ? F(r * r + 'π · ' + hh, 3) : r * r + 'π · ' + hh), q: 'The volume is π times what?' + (cone ? ' (for a cone: divide by 3)' : ''), a: cone ? r * r * hh / 3 : r * r * hh, hint: cone ? r * r + ' × ' + hh + ' ÷ 3' : r * r + ' × ' + hh }], fin: 'V = ' + (cone ? r * r * hh / 3 : r * r * hh) + 'π' };
    } });

  // ---------- מרובעים ----------
  T.push({ id: 'merubaim', em: '🔷', name: 'Quadrilaterals: parallelogram, rhombus, kite and trapezoid', grade: '9th grade', q: ['35371'],
    lesson: [
      { m: SV_QUADS, t: 'A parallelogram is a quadrilateral in which both pairs of opposite sides are parallel. A rhombus is a parallelogram with all sides equal.' },
      { m: he('Parallelogram:') + ' α + β = 180°', t: 'In a parallelogram opposite angles are equal, and two adjacent angles add up to one hundred eighty. Area: a side times the height to it.' },
      { m: he('Rhombus, kite:') + ' S = ' + F('d₁ · d₂', 2), t: 'In a rhombus and a kite the diagonals are perpendicular to each other, so the area is the product of the diagonals divided by two.' },
      { m: '3² + 4² = ' + M('5²'), t: 'In a rhombus the diagonals also bisect each other. Half a diagonal, half a diagonal and the side form a right triangle, so you can find the side with the Pythagorean theorem.' },
      { m: he('Trapezoid:') + ' S = ' + F('(a + b) · h', 2), t: 'A trapezoid has one pair of parallel sides, the bases. Area: the sum of the bases times the height, divided by two.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(5, 16) * 5, s = R(4, 15), h = R(2, s - 1);
        return { ex: he('In parallelogram ABCD, angle A is ' + al + '°. Side AB = ' + s + ' cm, and the height to it is ' + h + ' cm. Find B, C and the area.'), steps: [
          { show: '∢B = 180° − ' + al + '°', q: 'Adjacent angle: ∢B = ?', a: 180 - al, hint: 'Adjacent angles in a parallelogram add up to 180.' },
          { show: '∢C = ∢A', q: 'Opposite angle: ∢C = ?', a: al, hint: 'Opposite angles in a parallelogram are equal.' },
          { show: s + ' · ' + h, q: 'Area of the parallelogram:', a: s * h, hint: 'A side times the height to it.' }], fin: '∢B = ' + deg(180 - al) + ' · ∢C = ' + deg(al) + ' · S = ' + s * h };
      }
      if (lv === 2) {
        var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), d1 = 2 * tr[0], d2 = 2 * tr[1], kite = Math.random() < 0.35;
        if (kite) return { ex: he('In a kite the diagonals are ' + d1 + ' and ' + d2 + ' cm. What is the area?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'In a kite the diagonals are perpendicular. Area:', a: d1 * d2 / 2, hint: 'The product of the diagonals divided by 2.' }], fin: 'S = ' + d1 * d2 / 2 };
        return { ex: he('In a rhombus the diagonals are ' + d1 + ' and ' + d2 + ' cm. What is the area, what is the side length and what is the perimeter?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Area:', a: d1 * d2 / 2, hint: 'The product of the diagonals divided by 2.' },
          { show: tr[0] + '² + ' + tr[1] + '² = a²', q: 'Half-diagonals: ' + tr[0] + ' and ' + tr[1] + '. Side length (Pythagorean theorem):', a: tr[2], hint: 'The diagonals bisect each other and are perpendicular. √(' + tr[0] * tr[0] + ' + ' + tr[1] * tr[1] + ')' },
          { show: '4 · ' + tr[2], q: 'Perimeter:', a: 4 * tr[2], hint: 'A rhombus has four equal sides.' }], fin: 'S = ' + d1 * d2 / 2 + ' · a = ' + tr[2] + ' · P = ' + 4 * tr[2] };
      }
      var t3 = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]), small = R(2, 10), big = small + 2 * t3[0], hgt = t3[1];
      return { ex: he('An isosceles trapezoid: the bases are ' + small + ' and ' + big + ' cm, the height is ' + hgt + ' cm. What is the area and what is the leg length?'), steps: [
        { show: small + ' + ' + big, q: 'Sum of the bases:', a: small + big, hint: 'Add the two bases.' },
        { show: F((small + big) + ' · ' + hgt, 2), q: 'Area of the trapezoid:', a: (small + big) * hgt / 2, hint: 'The sum of the bases times the height, divided by 2.' },
        { show: F(big + ' − ' + small, 2), q: 'Drop the heights. How far does the longer base stick out on each side?', a: t3[0], hint: 'The difference between the bases, divided by 2 (the trapezoid is isosceles).' },
        { show: t3[0] + '² + ' + hgt + '² = c²', q: 'Leg length (Pythagorean theorem):', a: t3[2], hint: '√(' + t3[0] * t3[0] + ' + ' + hgt * hgt + ')' }], fin: 'S = ' + (small + big) * hgt / 2 + ' · ' + he('Leg') + ' ' + t3[2] };
    } });

  // ---------- היקף מעגל ושטח עיגול ----------
  T.push({ id: 'igul', em: '⭕', name: 'Circumference and area of a circle', grade: 'Grades 6–7', q: ['35172'],
    lesson: [
      { m: SV_CIRC, t: 'The circle is the line around the outside, and the disk is the whole area inside. The radius is the distance from the center to the line, and the diameter is twice the radius.' },
      { m: 'π ≈ 3.14', t: 'In every circle, the circumference is a little more than three times the diameter. This number is called pi, and it\'s about three point one four.' },
      { m: 'P = 2πr = πd', t: 'Circumference of a circle: pi times the diameter, or two pi r.' },
      { m: 'S = πr²', t: 'Area of a circle: pi times the radius squared.' },
      { m: 'r = 5 → P = 3.14 · 10 = <b class="ok">31.4</b>', t: 'For example, radius five: the diameter is ten, and the circumference is thirty-one point four.' },
      { m: 'S = 3.14 · 25 = <b class="ok">78.5</b>', t: 'And the area: five squared is twenty-five, times three point one four, is seventy-eight point five.' }
    ],
    gen: function (lv) {
      function k(x) { return Math.round(x * 100) / 100; }
      if (lv === 1) {
        var r = R(1, 12);
        return { ex: he('The radius of the circle is ' + r + ' cm. What is the circumference and what is the area? (π ≈ 3.14)'), steps: [
          { show: 'd = 2 · ' + r, q: 'Diameter:', a: 2 * r, hint: 'Twice the radius.' },
          { show: 'P = 3.14 · ' + 2 * r, q: 'Perimeter:', a: k(3.14 * 2 * r), hint: 'π times the diameter.' },
          { show: 'S = 3.14 · ' + r + '²', q: 'Area:', a: k(3.14 * r * r), hint: r + '² = ' + r * r + ', times 3.14.' }], fin: 'P = ' + k(3.14 * 2 * r) + ' · S = ' + k(3.14 * r * r) };
      }
      if (lv === 2) {
        var d = R(1, 10) * 2;
        return { ex: he('The diameter of the circle is ' + d + ' cm. What is the area? And what is the area of a semicircle? (π ≈ 3.14)'), steps: [
          { show: 'r = ' + F(d, 2), q: 'Radius:', a: d / 2, hint: 'Half the diameter.' },
          { show: 'S = 3.14 · ' + (d / 2) + '²', q: 'Area of the circle:', a: k(3.14 * d * d / 4), hint: (d / 2) + '² = ' + d * d / 4 },
          { show: F(k(3.14 * d * d / 4), 2), q: 'Area of the semicircle:', a: k(3.14 * d * d / 8), hint: 'Half the area of the circle.' }], fin: 'S = ' + k(3.14 * d * d / 4) + ' · ' + k(3.14 * d * d / 8) };
      }
      var r3 = R(2, 10), P = k(6.28 * r3);
      return { ex: he('The circumference of the circle is ' + P + ' cm. What is the radius and what is the area of the circle? (π ≈ 3.14)'), steps: [
        { show: 'd = ' + P + ' ÷ 3.14', q: 'Diameter:', a: 2 * r3, hint: 'Circumference divided by π.' },
        { show: 'r = ' + F(2 * r3, 2), q: 'Radius:', a: r3, hint: 'Half the diameter.' },
        { show: 'S = 3.14 · ' + r3 + '²', q: 'Area of the circle:', a: k(3.14 * r3 * r3), hint: r3 + '² = ' + r3 * r3 }], fin: 'r = ' + r3 + ' · S = ' + k(3.14 * r3 * r3) };
    } });

  // ---------- חיבור, חיסור וכפל במאונך ----------
  T.push({ id: 'meunach', em: '🧾', name: 'Column addition, subtraction and multiplication', grade: 'Grades 2–4',
    lesson: [
      { m: '<span class="mx-vert">47<br>+ 38</span>', t: 'In column arithmetic you write the numbers one under the other: ones under ones, tens under tens.' },
      { m: '7 + 8 = 1' + M('5'), t: 'Always start from the right, with the ones. Seven plus eight is fifteen. Write five, and carry the ten to the tens column.' },
      { m: '4 + 3 + ' + M('1') + ' = 8 → <b class="ok">85</b>', t: 'Now the tens: four plus three, plus the ten we carried, is eight. The result is eighty-five.' },
      { m: '52 − 17: 2 − 7 ?', t: 'In subtraction, when the top digit is smaller than the bottom digit, you regroup: take one ten from the tens.' },
      { m: '12 − 7 = 5 · 4 − 1 = 3 → <b class="ok">35</b>', t: 'Two becomes twelve, and twelve minus seven is five. In the tens, four are left, and minus one that\'s three.' },
      { m: '36 × 4: 6 · 4 = 2' + M('4') + ' · 3 · 4 + 2 = <b class="ok">144</b>', t: 'In column multiplication, first multiply the ones: six times four is twenty-four. Write four and carry two. Then three times four is twelve, plus two is fourteen. The result is one hundred forty-four.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ua = R(2, 9), ub = R(10 - ua, 9), ta = R(1, 7), tb = R(1, 8 - ta), a = ta * 10 + ua, b = tb * 10 + ub;
        var u = a % 10 + b % 10, cr = Math.floor(u / 10);
        return { ex: '<span class="mx-vert">' + a + '<br>+ ' + b + '</span>', steps: [
          { show: (a % 10) + ' + ' + (b % 10), q: 'Start with the ones: ' + (a % 10) + ' + ' + (b % 10) + ' = ?', a: u, hint: 'Regular addition. If you get more than 9, write the ones and carry a ten.' },
          { show: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + M(String(cr)), q: 'The tens, including the ten we carried: ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + cr + ' = ?', a: Math.floor(a / 10) + Math.floor(b / 10) + cr, hint: 'Don\'t forget the ' + cr + ' we carried.' },
          { show: a + ' + ' + b, q: 'What is the result?', a: a + b, hint: 'The tens on the left, and the ones (' + u % 10 + ') on the right.' }], fin: String(a + b) };
      }
      if (lv === 2) {
        var x = R(3, 9) * 100 + R(1, 8) * 10 + R(0, 4), y = R(1, 2) * 100 + R(0, 9) * 10 + R(5, 9);
        var ux = x % 10, uy = y % 10, borrow = ux < uy, tx = Math.floor(x / 10) % 10 - (borrow ? 1 : 0), ty = Math.floor(y / 10) % 10;
        var st = [{ show: (borrow ? '1' + ux : ux) + ' − ' + uy, q: borrow ? 'In the ones, ' + ux + ' is less than ' + uy + ', so regroup a ten: ' + (10 + ux) + ' − ' + uy + ' = ?' : 'Ones: ' + ux + ' − ' + uy + ' = ?', a: (borrow ? 10 : 0) + ux - uy, hint: borrow ? 'Take one ten, and the ones go up by 10.' : 'Regular subtraction.' }];
        if (tx >= ty) st.push({ show: tx + ' − ' + ty, q: 'Tens' + (borrow ? ' (after we took one: ' + tx + ')' : '') + ': ' + tx + ' − ' + ty + ' = ?', a: tx - ty, hint: borrow ? 'Remember that the tens went down by one.' : 'Regular subtraction.' });
        else st.push({ show: '1' + tx + ' − ' + ty, q: 'In the tens, ' + tx + ' is less than ' + ty + ', so regroup a hundred: ' + (10 + tx) + ' − ' + ty + ' = ?', a: 10 + tx - ty, hint: 'Take one hundred, and the tens go up by 10.' });
        st.push({ show: x + ' − ' + y, q: 'What is the result?', a: x - y, hint: 'Check: ' + (x - y) + ' + ' + y + ' should give ' + x + '.' });
        return { ex: '<span class="mx-vert">' + x + '<br>− ' + y + '</span>', steps: st, fin: String(x - y) };
      }
      var m = R(3, 9), n = R(12, 98), u3 = (n % 10) * m, c3 = Math.floor(u3 / 10), t3 = Math.floor(n / 10) * m + c3;
      return { ex: '<span class="mx-vert">' + n + '<br>× ' + m + '</span>', steps: [
        { show: (n % 10) + ' · ' + m, q: 'Ones: ' + (n % 10) + ' × ' + m + ' = ?', a: u3, hint: 'Write the ones digit and carry the tens.' },
        { show: Math.floor(n / 10) + ' · ' + m + ' + ' + M(String(c3)), q: 'Tens: ' + Math.floor(n / 10) + ' × ' + m + ' plus ' + c3 + ' that we carried = ?', a: t3, hint: 'First multiply, then add what we carried.' },
        { show: n + ' · ' + m, q: 'What is the result?', a: n * m, hint: t3 + ' and after it ' + u3 % 10 + '.' }], fin: String(n * m) };
    } });

  // ---------- סבב 10: עוד נושאים מהפריסות ----------
  function tblRow(h1, xs, h2, ys) { return '<table class="mx-tbl" dir="rtl"><tr><th>' + h1 + '</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>' + h2 + '</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>'; }
  var SV_ISO = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M110 15 L195 150 L25 150 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/>' +
    '<line x1="110" y1="15" x2="110" y2="150" stroke="#dcb769" stroke-width="2" stroke-dasharray="5 3"/><path d="M58 150 A33 33 0 0 0 43 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><path d="M162 150 A33 33 0 0 1 177 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/>' +
    '<line x1="62" y1="78" x2="72" y2="86" stroke="#eef1f8" stroke-width="2"/><line x1="158" y1="78" x2="148" y2="86" stroke="#eef1f8" stroke-width="2"/><text x="110" y="166" fill="#a1abc2" font-size="12" text-anchor="middle">' + 'Basic' + '</text></svg>';

  // ---------- השוואת שברים וצמצום ----------
  T.push({ id: 'hashvaat-shvarim', em: '⚖️', name: 'Comparing, expanding and simplifying fractions', grade: 'Grades 4–5',
    lesson: [
      { m: bars([[3, 5], [2, 5]]), t: 'When the denominators are equal, the parts are the same size. So the fraction with the larger numerator is larger: three fifths is greater than two fifths.' },
      { m: bars([[1, 3], [1, 4]]), t: 'When the numerators are equal, look at the denominator: a third is greater than a quarter, because when you divide into fewer parts, each part is bigger.' },
      { m: F(2, 3) + ' = ' + F(M('8'), M('12')), t: 'Expanding: multiply the numerator and the denominator by the same number, and the fraction doesn\'t change. Two thirds equals eight twelfths.' },
      { m: F(2, 3) + ' ? ' + F(3, 4) + ' → ' + F(8, 12) + ' < ' + F(9, 12), t: 'To compare fractions with different denominators, expand both to a common denominator. Eight twelfths is less than nine twelfths, so two thirds is less than three quarters.' },
      { m: F(12, 18) + ' = ' + F('12 ÷ 6', '18 ÷ 6') + ' = <b class="ok">' + F(2, 3) + '</b>', t: 'Simplifying: divide the numerator and the denominator by the same number. Twelve and eighteen are both divisible by six, leaving two thirds.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var same = Math.random() < 0.5, d = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), n1, n2;
        do { n1 = R(1, d - 1); } while (gcd(n1, d) !== 1);
        if (same) { if (d < 5) d = pick([5, 7, 8, 9, 11]); do { n1 = R(1, d - 1); n2 = R(1, d - 1); } while (n2 === n1 || gcd(n1, d) !== 1 || gcd(n2, d) !== 1); var big = Math.max(n1, n2);
          return { ex: he('Which fraction is larger?') + '<br>' + F(n1, d) + ' , ' + F(n2, d), steps: [
            { show: F(n1, d) + ' ? ' + F(n2, d), q: 'Same denominator. Write the larger fraction (for example 3/5):', a: big / d, fr: [big, d], hint: 'When the denominators are equal, the larger one is the one with the larger numerator.' }], fin: F(big, d) }; }
        var n = R(1, 5), a, b; do { a = R(n + 1, 9); b = R(n + 1, 12); } while (b === a || gcd(n, a) !== 1 || gcd(n, b) !== 1); var small = Math.min(a, b);
        return { ex: he('Which fraction is larger?') + '<br>' + F(n, a) + ' , ' + F(n, b), steps: [
          { show: F(n, a) + ' ? ' + F(n, b), q: 'Same numerator. Write the larger fraction:', a: n / small, fr: [n, small], hint: 'When the numerators are equal, the larger one is the one with the smaller denominator (bigger parts).' }], fin: F(n, small) };
      }
      if (lv === 2) {
        var d1, d2, a1, a2, L, e1, e2;
        do { d1 = R(2, 8); do { d2 = R(2, 9); } while (d2 === d1); a1 = R(1, d1 - 1); a2 = R(1, d2 - 1); L = lcm(d1, d2); e1 = a1 * L / d1; e2 = a2 * L / d2; } while (e1 === e2 || gcd(a1, d1) !== 1 || gcd(a2, d2) !== 1);
        var g1 = e1 > e2;
        return { ex: he('Which fraction is larger?') + '<br>' + F(a1, d1) + ' , ' + F(a2, d2), steps: [
          { show: F(a1, d1) + ' , ' + F(a2, d2), q: 'What is the lowest common denominator of ' + d1 + ' and ' + d2 + '?', a: L, hint: 'The smallest number divisible by both ' + d1 + ' and ' + d2 + '.' },
          { show: F(a1, d1) + ' = ' + F(M('?'), L), q: 'Expand ' + a1 + '/' + d1 + ': what is the new numerator?', a: e1, hint: 'Multiply by ' + (L / d1) + ' (because ' + d1 + ' × ' + (L / d1) + ' = ' + L + ').' },
          { show: F(a2, d2) + ' = ' + F(M('?'), L), q: 'Expand ' + a2 + '/' + d2 + ': what is the new numerator?', a: e2, hint: 'Multiply by ' + (L / d2) + '.' },
          { show: F(e1, L) + ' ' + (g1 ? '>' : '<') + ' ' + F(e2, L), q: 'Write the larger fraction, as it appeared in the question:', a: g1 ? a1 / d1 : a2 / d2, fr: g1 ? [a1, d1] : [a2, d2], hint: 'Now the denominators are equal: the larger one has the larger numerator.' }], fin: F(g1 ? a1 : a2, g1 ? d1 : d2) };
      }
      var g = R(2, 9), p = R(1, 7), q; do { q = R(p + 1, 11); } while (gcd(p, q) !== 1);
      return { ex: he('Simplify all the way:') + ' ' + F(p * g, q * g), steps: [
        { show: F(p * g, q * g), q: 'What is the largest number that divides both ' + p * g + ' and ' + q * g + '?', a: g, hint: 'Look for a common factor. You can also simplify in steps.' },
        { show: F(p * g + ' ÷ ' + g, q * g + ' ÷ ' + g), q: 'The simplified fraction:', a: p / q, fr: [p, q], hint: p * g + ' ÷ ' + g + ' = ' + p + ', ' + q * g + ' ÷ ' + g + ' = ' + q }], fin: F(p, q) };
    } });

  // ---------- שכיחות ושכיחות יחסית ----------
  T.push({ id: 'shchiut', em: '📋', name: 'Frequency, relative frequency and mode', grade: 'Grades 7–8', q: ['35172'],
    lesson: [
      { m: '2, 3, 2, 1, 2, 3', t: 'Frequency is how many times a value appears in the data. Here the number two appears three times, so its frequency is three.' },
      { m: tblRow(he('Value'), [1, 2, 3], he('Frequency'), [1, 3, 2]), t: 'Arrange the data in a frequency table: for each value, write how many times it appeared. The sum of the frequencies is the total number of data points, six.' },
      { m: he('Mode') + ' = 2', t: 'The mode is the value that appears most often. Here the mode is two.' },
      { m: F(3, 6) + ' = ' + M('0.5') + ' = 50%', t: 'Relative frequency is what part of all the data a value takes up: the frequency divided by the number of data points. Three out of six, a half, fifty percent.' },
      { m: '50% + 33⅓% + 16⅔% = 100%', t: 'The sum of all the relative frequencies is always one, that is, one hundred percent.' }
    ],
    gen: function (lv) {
      var vals = lv === 1 ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], fr = vals.map(function () { return R(1, 7); }), i, mx = Math.max.apply(null, fr);
      while (fr.filter(function (f) { return f === mx; }).length > 1) { fr[fr.indexOf(mx)]++; mx = Math.max.apply(null, fr); }
      var n = fr.reduce(function (s, f) { return s + f; }, 0), k = R(0, vals.length - 1);
      if (lv === 1) {
        var data = []; vals.forEach(function (v, j) { for (i = 0; i < fr[j]; i++) data.push(v); });
        for (i = data.length - 1; i > 0; i--) { var j2 = R(0, i), t2 = data[i]; data[i] = data[j2]; data[j2] = t2; }
        return { ex: he('Number of siblings of the students in the group:') + '<br>' + data.join(', '), steps: [
          { show: data.join(', '), q: 'What is the frequency of the value ' + vals[k] + '? (How many times it appears)', a: fr[k], hint: 'Count every time you see ' + vals[k] + '.' },
          { show: he('How many data points?'), q: 'How many data points are there in total?', a: n, hint: 'Count all the numbers in the list.' },
          { show: he('Mode = ?'), q: 'What is the mode (the value that appears most)?', a: vals[fr.indexOf(mx)], hint: 'Check which value appears most often.' }], fin: he('Mode ' + vals[fr.indexOf(mx)]) };
      }
      var T5 = tblRow(he('Zion'), vals.map(function (v) { return v + 1; }), he('Frequency'), fr);
      if (lv === 2) {
        return { ex: he('Survey results (1 to 5):') + '<br>' + T5, steps: [
          { show: fr.join(' + '), q: 'How many people took the survey? (The sum of the frequencies)', a: n, hint: 'Add up all the frequencies.' },
          { show: F(fr[k], n), q: 'What is the relative frequency of the rating ' + (vals[k] + 1) + '? (As a fraction)', a: fr[k] / n, fr: [fr[k] / gcd(fr[k], n), n / gcd(fr[k], n)], hint: 'The frequency of ' + (vals[k] + 1) + ' divided by ' + n + '.' },
          { show: he('Mode = ?'), q: 'What is the most common rating?', a: vals[fr.indexOf(mx)] + 1, hint: 'The rating with the highest frequency.' }], fin: he('Mode ' + (vals[fr.indexOf(mx)] + 1)) };
      }
      var tot = pick([20, 25, 40, 50]), cnt = [], rem = tot, len = vals.length;
      for (i = 0; i < len - 1; i++) { var mxc = Math.max(1, Math.min(rem - (len - 1 - i), Math.floor(2 * rem / (len - i)) - 1)); cnt.push(R(1, mxc)); rem -= cnt[i]; }
      cnt.push(rem);
      var pc = cnt.map(function (c) { return c * 100 / tot; });
      var miss = R(0, vals.length - 1), shown = pc.map(function (v, j) { return j === miss ? '?' : Math.round(v * 100) / 100 + '%'; });
      return { ex: he('In a class of ' + tot + ' students. Relative frequency of the number of books they read:') + '<br>' + tblRow(he('Books'), vals, he('Relative frequency'), shown), steps: [
        { show: '100% − ' + pc.filter(function (v, j) { return j !== miss; }).map(function (v) { return Math.round(v * 100) / 100 + '%'; }).join(' − '), q: 'What percentage is missing from the table? (Without the % sign)', a: Math.round(pc[miss] * 100) / 100, hint: 'The sum of all the relative frequencies is 100%.' },
        { show: tot + ' · ' + Math.round(pc[miss] * 100) / 100 + '%', q: 'How many students read ' + vals[miss] + ' books?', a: Math.round(tot * pc[miss] / 100), hint: 'The percentage of the ' + tot + ' students.' }], fin: Math.round(pc[miss] * 100) / 100 + '% · ' + Math.round(tot * pc[miss] / 100) };
    } });

  // ---------- קריאת גרפים ומבוא לפונקציות ----------
  T.push({ id: 'grafim', em: '🧭', name: 'Reading tables and graphs, intro to functions', grade: 'Grades 8–9', q: ['35172'],
    lesson: [
      { m: tblRow(he('km'), [0, 1, 2, 3], he('Price ₪'), [12, 15, 18, 21]), t: 'A function is a rule that matches each value with exactly one value. Here, every taxi ride distance has a price.' },
      { m: '15 − 12 = 18 − 15 = ' + M('3'), t: 'With each kilometer the price goes up by three shekels. This is the rate, and it\'s constant. When the rate is constant, the graph is a straight line.' },
      { m: 'y = 12 + 3x', t: 'You can write the rule: start at twelve, the initial fare, and add three for each kilometer.' },
      { m: 'x = 10 → y = 12 + 30 = <b class="ok">42</b>', t: 'And with the rule you can answer questions: a ten-kilometer ride costs forty-two shekels.' },
      { m: '↗ ' + he('goes up') + ' · ↘ ' + he('Decreasing'), t: 'On a graph you can also read when the function increases and when it decreases, and what the highest or lowest value is.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var open = pick([8, 10, 12, 15]), per = R(2, 6), km = R(4, 15), target = R(5, 20);
        return { ex: he('In a taxi you pay ' + open + ' ₪ as the initial fare, plus ' + per + ' ₪ per km.'), steps: [
          { show: open + ' + ' + per + ' · ' + km, q: 'How much does a ride of ' + km + ' km cost?', a: open + per * km, hint: 'First ' + per + ' × ' + km + ', then add ' + open + '.' },
          { show: open + ' + ' + per + 'x = ' + (open + per * target), q: 'A ride cost ' + (open + per * target) + ' ₪. How many km was the ride?', a: target, hint: 'Subtract the initial fare, and divide by ' + per + '.' }], fin: open + per * km + ' ₪ · ' + target + he(' km') };
      }
      if (lv === 2) {
        var b = R(-5, 10), m = nz(-4, 5), xs = [0, 1, 2, 3, 4], ys = xs.map(function (x) { return m * x + b; }), X = R(6, 12);
        return { ex: he('Table of values of a linear function:') + '<br>' + tblRow('x', xs, 'y', ys.map(num)), steps: [
          { show: num(ys[1]) + ' − ' + p(ys[0]), q: 'How much does y change when x increases by 1? (The rate)', a: m, hint: 'Subtract two adjacent y values.' },
          { show: 'x = 0 → y = ?', q: 'What is the value of y when x = 0?', a: b, hint: 'Read it from the table.' },
          { show: 'y = ' + lin(m, b) + ' , x = ' + X, q: 'What will y be when x = ' + X + '?', a: m * X + b, hint: num(m) + ' × ' + X + ' + ' + p(b) }], fin: 'y = ' + lin(m, b) };
      }
      var hrs = [6, 8, 10, 12, 14, 16, 18], peak = R(2, 4), base = R(8, 16), up = R(2, 4), dn = R(1, 3), tmp = hrs.map(function (h, j) { return j <= peak ? base + j * up : base + peak * up - (j - peak) * dn; });
      var mxv = Math.max.apply(null, tmp), at = hrs[tmp.indexOf(mxv)], j1 = R(0, 2);
      return { ex: he('Temperature (degrees) during the day:') + '<br>' + tblRow(he('Time'), hrs, he('°C'), tmp), steps: [
        { show: he('Maximum = ?'), q: 'What is the highest temperature?', a: mxv, hint: 'Look for the largest number in the bottom row.' },
        { show: he('At what time = ?'), q: 'At what time was it measured?', a: at, hint: 'The time above the highest value. The function increases up to it and decreases after it.' },
        { show: tmp[j1 + 1] + ' − ' + tmp[j1], q: 'By how many degrees did it warm up between ' + hrs[j1] + ':00 and ' + hrs[j1 + 1] + ':00?', a: tmp[j1 + 1] - tmp[j1], hint: 'Subtract the earlier value from the later one.' }], fin: he('Maximum ' + mxv + '° at ' + at + ':00') };
    } });

  // ---------- חפיפת משולשים ומשולש שווה שוקיים ----------
  T.push({ id: 'hafifa', em: '🔺', name: 'Congruent triangles and the isosceles triangle', grade: 'Grades 8–9',
    lesson: [
      { m: 'ΔABC ≅ ΔDEF', t: 'Two triangles are congruent if one can be placed exactly on top of the other. Then all corresponding sides and angles are equal.' },
      { m: 'A ↔ D , B ↔ E , C ↔ F', t: 'The order of the letters matters: A corresponds to D, B to E, and C to F. So side AB equals side DE, and angle B equals angle E.' },
      { m: he('SAS · ASA · SSS'), t: 'The congruence theorems: two sides and the angle between them, a side and the two angles next to it, or three sides. Any one of them is enough to show the triangles are congruent.' },
      { m: SV_ISO, t: 'An isosceles triangle has two equal sides, the legs. The base angles are equal to each other.' },
      { m: '180° − 2 · 50° = <b class="ok">80°</b>', t: 'If one base angle is fifty, the other is also fifty, and the vertex angle is one hundred eighty minus one hundred, which is eighty.' },
      { m: he('Vertex angle bisector = altitude = median'), t: 'One more property: in an isosceles triangle, the bisector of the vertex angle is also the altitude to the base and the median to the base. It cuts the base into two halves.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ab = R(4, 15), bc = R(4, 15), aB = R(4, 12) * 5, aC = R(3, 10) * 5;
        if (aB + aC > 160) aC = 160 - aB;
        return { ex: 'ΔABC ≅ ΔDEF<br>AB = ' + ab + ' , BC = ' + bc + ' , ∢B = ' + aB + '° , ∢C = ' + aC + '°', steps: [
          { show: 'DE = ?', q: 'Which side corresponds to DE? What is its length?', a: ab, hint: 'D corresponds to A and E to B, so DE = AB.' },
          { show: '∢E = ?', q: 'What is the measure of angle E?', a: aB, hint: 'E corresponds to B.' },
          { show: '∢D = 180° − ' + aB + '° − ' + aC + '°', q: 'What is the measure of angle D?', a: 180 - aB - aC, hint: '∢D = ∢A, and the angles of a triangle add up to 180°.' }], fin: 'DE = ' + ab + ' · ∢E = ' + deg(aB) + ' · ∢D = ' + deg(180 - aB - aC) };
      }
      if (lv === 2) {
        var top = R(4, 32) * 5, base2 = R(3, 10) * 2;
        if (top % 2) top += 5;
        var bA = (180 - top) / 2;
        return { ex: he('In an isosceles triangle, the vertex angle is ' + top + '°, and the base is ' + base2 + ' cm. An altitude is drawn to the base.'), steps: [
          { show: '180° − ' + top + '°', q: 'Sum of the two base angles:', a: 180 - top, hint: '180 minus the vertex angle.' },
          { show: F((180 - top) + '°', 2), q: 'Each base angle:', a: bA, hint: 'The base angles are equal, so divide by 2.' },
          { show: F(base2, 2), q: 'The altitude to the base is also a median. Into what segments does it divide the base? (length of each segment)', a: base2 / 2, hint: 'A median cuts the base into two equal parts.' }], fin: deg(bA) + ' · ' + base2 / 2 };
      }
      var a1 = R(2, 4), a2 = a1 + R(1, 3), x = R(8, 20), b1 = R(1, 6) * 5, b2 = a1 * x + b1 - a2 * x, ang = a1 * x + b1;
      if (ang >= 90 || ang <= 0) { a1 = 2; a2 = 3; x = 15; b1 = 10; b2 = -5; ang = 40; }
      return { ex: he('In an isosceles triangle, the base angles are') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Find x and the vertex angle.'), steps: [
        { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'The base angles are equal. Rearrange the terms: x = ?', a: x, hint: '(' + a2 + ' − ' + a1 + ')x = ' + num(b1) + ' − ' + p(b2) },
        { show: a1 + '·' + x + ' + ' + b1, q: 'Measure of each base angle:', a: ang, hint: 'Substitute x.' },
        { show: '180° − 2 · ' + ang + '°', q: 'Vertex angle:', a: 180 - 2 * ang, hint: '180 minus the two base angles.' }], fin: 'x = ' + x + ' · ' + deg(180 - 2 * ang) };
    } });

  // ---------- פירוק בהוצאת גורם משותף ----------
  T.push({ id: 'gorem-meshutaf', em: '🧲', name: 'Factoring: taking out a common factor', grade: '9th grade',
    lesson: [
      { m: '6x + 9', t: 'Factoring is the reverse of expanding parentheses: you write the expression as a product.' },
      { m: '6x = ' + M('3') + ' · 2x , 9 = ' + M('3') + ' · 3', t: 'Look for what all the terms have in common. Six x and nine are both divisible by three.' },
      { m: '6x + 9 = <b class="ok">3(2x + 3)</b>', t: 'Take the three outside, and inside the parentheses write what\'s left of each term.' },
      { m: '4x² − 10x = <b class="ok">2x(2x − 5)</b>', t: 'x can also be a common factor: four x squared and ten x share both a two and an x.' },
      { m: 'x² − 5x = 0 → x(x − 5) = 0', t: 'This also helps solve equations: a product equals zero only if one of the factors is zero.' },
      { m: 'x = 0 ' + he('or') + ' x = <b class="ok">5</b>', t: 'So x equals zero, or x minus five equals zero, meaning x equals five.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var g = R(2, 9), a, b;
        do { a = R(1, 9); b = nz(-9, 9); } while (gcd(a, b) !== 1);
        return { ex: lin(g * a, g * b) + ' = ?(' + lin(a, b).replace(/\d+/g, '?') + ')', steps: [
          { show: g * a + 'x , ' + num(g * b), q: 'What is the greatest common factor of ' + g * a + ' and ' + abs(g * b) + '?', a: g, hint: 'The largest number that divides both of them.' },
          { show: g * a + 'x ÷ ' + g, q: 'What is the coefficient of x inside the parentheses?', a: a, hint: g * a + ' ÷ ' + g },
          { show: num(g * b) + ' ÷ ' + g, q: 'And what is the number inside the parentheses (with its sign)?', a: b, hint: num(g * b) + ' ÷ ' + g }], fin: g + '(' + lin(a, b) + ')' };
      }
      if (lv === 2) {
        var h = R(2, 6), c, d;
        do { c = R(1, 7); d = nz(-9, 9); } while (gcd(c, d) !== 1);
        return { ex: (h * c === 1 ? '' : h * c) + 'x²' + sg(h * d).replace(/(\d+)$/, '$1x') + ' = ?x(?x ± ?)', steps: [
          { show: h * c + 'x² , ' + num(h * d) + 'x', q: 'The common factor is a number times x. What is the number?', a: h, hint: 'The greatest common factor of ' + h * c + ' and ' + abs(h * d) + '. And x is also common to both terms.' },
          { show: h * c + 'x² ÷ ' + h + 'x', q: 'What is the coefficient of x inside the parentheses?', a: c, hint: h * c + ' ÷ ' + h + ', and x² ÷ x = x.' },
          { show: num(h * d) + 'x ÷ ' + h + 'x', q: 'And what is the number inside the parentheses (with its sign)?', a: d, hint: num(h * d) + ' ÷ ' + h }], fin: h + 'x(' + lin(c, d) + ')' };
      }
      var k = R(1, 4), r = nz(-9, 9);
      return { ex: (k === 1 ? '' : k) + 'x²' + sg(-k * r).replace(/(\d+)$/, '$1x') + ' = 0', steps: [
        { show: (k === 1 ? '' : k) + 'x(x' + sg(-r) + ') = 0', q: 'Factor out ' + (k === 1 ? '' : k) + 'x as a common factor. What is the first solution (when x itself is zero)?', a: 0, hint: 'A product equals zero if one of the factors is zero.' },
        { show: 'x' + sg(-r) + ' = 0', q: 'And the second solution: x = ?', a: r, hint: 'What makes the parentheses equal zero?' }], fin: 'x = 0 , x = ' + num(r) };
    } });

  // ---------- סבב 11: נושאים מתוכנית הבגרות החדשה (תשפ"ז) ----------
  function sq(n) { return n * n; }
  function comb(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  // ---------- פעולות על פונקציות ----------
  T.push({ id: 'peulot', em: '↔️', name: 'Function transformations: shifts, reflections, and absolute value', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'Start with a familiar function, such as x squared. Its vertex is at the origin, the point zero zero.' },
      { m: 'f(x) + ' + M('3'), t: 'Adding a number outside the function moves the graph up. Plus three: three steps up. Minus: down.' },
      { m: 'f(x − ' + M('2') + ')', t: 'A shift right or left is written inside the parentheses, and works in the opposite direction: x minus two moves it right by two, and x plus two moves it left.' },
      { m: '−f(x)', t: 'A minus sign in front of the function reflects it over the x-axis: everything that was above goes below.' },
      { m: '2 · f(x)', t: 'Multiplying by a number stretches the graph vertically: every y value is multiplied by two.' },
      { m: '|x − 3| = 5 → x = 8 ' + he('or') + ' x = −2', t: 'Absolute value is the distance from zero. The absolute value of x minus three equals five means x is five steps away from three, to the right or to the left.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var h0 = nz(-4, 4), k0 = nz(-5, 5), a = nz(-4, 4), b = nz(-5, 5);
        return { ex: he('For the function') + ' f ' + he('Vertex') + ' (' + num(h0) + ', ' + num(k0) + ').<br>g(x) = f(x' + sg(-a) + ')' + sg(b) + '<br>' + he('What is the vertex of g?'), steps: [
          { show: 'x: ' + num(h0) + ' + ' + p(a), q: 'Horizontal shift: f(x' + sg(-a) + ') shifts ' + (a > 0 ? 'Yamina' : 'To the left') + ' in ' + abs(a) + '. What is the x of the new vertex?', a: h0 + a, hint: 'Inside the parentheses the direction is opposite to the sign: x − a means a units to the right.' },
          { show: 'y: ' + num(k0) + ' + ' + p(b), q: 'Vertical shift by ' + num(b) + '. What is the y of the new vertex?', a: k0 + b, hint: 'Outside the parentheses: plus is up, minus is down.' }], fin: '(' + num(h0 + a) + ', ' + num(k0 + b) + ')' };
      }
      if (lv === 2) {
        var c = R(1, 4), d = nz(-5, 5), m = pick([2, 3, -1, -2]), x0 = nz(-4, 5), inner = x0 - c, f0 = inner * inner;
        return { ex: 'f(x) = x²<br>g(x) = ' + (m === -1 ? '−' : m) + 'f(x − ' + c + ')' + sg(d) + '<br>' + he('Item') + ' g(' + num(x0) + ')?', steps: [
          { show: 'f(' + num(x0) + ' − ' + c + ') = f(' + num(inner) + ')', q: 'First, what\'s inside f: ' + num(x0) + ' − ' + c + ' = ?, then square it. f(' + num(inner) + ') = ?', a: f0, hint: p(inner) + '² = ' + f0 },
          { show: p(m) + ' · ' + f0, q: 'Multiply by ' + num(m) + (m < 0 ? ' (reflection over the x-axis)' : ' (stretch)') + ':', a: m * f0, hint: num(m) + ' × ' + f0 },
          { show: num(m * f0) + sg(d), q: 'Then add ' + num(d) + '. g(' + num(x0) + ') = ?', a: m * f0 + d, hint: 'Vertical shift.' }], fin: 'g(' + num(x0) + ') = ' + num(m * f0 + d) };
      }
      var cc = nz(-6, 6), r = R(1, 9);
      return { ex: '|x' + sg(-cc) + '| = ' + r, steps: [
        { show: 'x' + sg(-cc) + ' = ' + r, q: 'First option: the expression inside the absolute value equals ' + r + '. x = ?', a: cc + r, hint: 'Move ' + num(-cc) + ' to the other side.' },
        { show: 'x' + sg(-cc) + ' = −' + r, q: 'Second option: the expression inside equals −' + r + '. x = ?', a: cc - r, hint: 'Absolute value is a distance: ' + r + ' steps from ' + num(cc) + ' in each direction.' }], fin: 'x = ' + num(cc + r) + ' , x = ' + num(cc - r) };
    } });

  // ---------- רגרסיה לינארית ----------
  T.push({ id: 'regresia', em: '📍', name: 'Regression line and correlation', grade: '', bg: 1, q: ['35471'],
    lesson: [
      { m: he('Scatter plot'), t: 'To examine the relationship between two variables, such as study hours and score, mark a point for each student. This is a scatter plot.' },
      { m: 'r = 0.9 · r = −0.7 · r ≈ 0', t: 'The correlation coefficient r ranges from minus one to one. Close to one: strong positive relationship. Close to minus one: strong negative relationship. Close to zero: almost no linear relationship.' },
      { m: 'ŷ = ax + b', t: 'The regression line is the straight line that best fits the points. It is used to predict a value of y from x.' },
      { m: '(x̄ , ȳ)', t: 'The regression line always passes through the point of means: the mean of x and the mean of y.' },
      { m: 'ŷ = 5x + 50 → x = 6 → <b class="ok">80</b>', t: 'For example, if the line is five x plus fifty, a student who studied six hours is expected to get eighty. The slope, five, means that each hour of study adds five points on average.' }
    ],
    gen: function (lv) {
      var a = pick([2, 3, 4, 5, 6, -2, -3]), b = R(20, 60);
      if (lv === 1) {
        var x = R(2, 10);
        return { ex: he('The regression line of score (y) by study hours (x):') + '<br>ŷ = ' + lin(a, b) + '<br>' + he('What is the expected score of a student who studied ' + x + ' hours?'), steps: [
          { show: num(a) + ' · ' + x + ' + ' + b, q: 'Substitute x = ' + x + ':', a: a * x + b, hint: 'Multiply by the slope and add b.' },
          { show: 'a = ' + num(a), q: 'By how many points does the expected score change for each additional hour of study?', a: a, hint: 'This is the slope of the line.' }], fin: 'ŷ = ' + (a * x + b) };
      }
      var xs = [], i, n = pick([4, 5]); for (i = 0; i < n; i++) xs.push(R(1, 9));
      var mx = xs.reduce(function (s, v) { return s + v; }, 0); while (mx % n) { xs[0]++; mx++; }
      var xbar = mx / n, ybar = a * xbar + b;
      if (lv === 2) return { ex: he('The mean of x is ' + xbar + ' and the mean of y is ' + ybar + '. The slope of the regression line is ' + num(a) + '. What is the equation of the line?'), steps: [
        { show: ybar + ' = ' + num(a) + ' · ' + xbar + ' + b', q: 'The line passes through (x̄, ȳ). Substitute: b = ?', a: b, hint: ybar + ' − ' + p(a * xbar) },
        { show: 'ŷ = ' + lin(a, b) + ' , x = ' + (xbar + 2), q: 'What is the expected y when x = ' + (xbar + 2) + '?', a: a * (xbar + 2) + b, hint: 'Substitute into the equation.' }], fin: 'ŷ = ' + lin(a, b) };
      var xr = R(2, 9), err = nz(-8, 8), real = a * xr + b + err;
      return { ex: he('Regression line:') + ' ŷ = ' + lin(a, b) + '<br>' + he('For a student with x = ' + xr + ' the actual score is ' + real + '. What are the prediction and the residual (actual minus predicted)?'), steps: [
        { show: num(a) + ' · ' + xr + ' + ' + b, q: 'Prediction ŷ:', a: a * xr + b, hint: 'Substitute x.' },
        { show: real + ' − ' + (a * xr + b), q: 'Residual: the actual score minus the prediction.', a: err, hint: 'Positive residual: the student scored higher than expected.' }], fin: he('Prediction ' + (a * xr + b) + ' · Residual ' + num(err)) };
    } });

  // ---------- פונקציות טריגונומטריות ומעגל היחידה ----------
  var TRV = { 0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 45: [Math.SQRT1_2, Math.SQRT1_2], 60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0] };
  T.push({ id: 'trig-yechida', em: '🔄', name: 'Unit circle, identities, and trigonometric equations', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(cos α , sin α)', t: 'On the unit circle, whose radius is one, every angle determines a point on the circle. Its x-coordinate is the cosine of the angle, and its y-coordinate is the sine.' },
      { m: 'sin 30° = 0.5 · cos 60° = 0.5', t: 'Special values worth remembering: sine of thirty is one half, cosine of sixty is one half, and sine of ninety is one.' },
      { m: 'sin²α + cos²α = 1', t: 'The basic identity: sine squared plus cosine squared equals one, for every angle. It is the Pythagorean theorem on the unit circle.' },
      { m: 'sin(180° − α) = sin α', t: 'An angle and its supplement (to one hundred eighty) have the same sine. So the equation sine x equals one half has two solutions per period: thirty and one hundred fifty.' },
      { m: 'sin(kx) → T = ' + F('360°', 'k'), t: 'And the period: the function sine of k x repeats every three hundred sixty divided by k degrees.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), s = pr[0] / pr[2], c = pr[1] / pr[2];
        return { ex: he('Angle α is acute, and ') + 'sin α = ' + pr[0] + '/' + pr[2] + '. ' + he('Find') + ' cos α ' + he('and') + ' tan α.', steps: [
          { show: 'cos²α = 1 − (' + pr[0] + '/' + pr[2] + ')²', q: 'cos²α = ? (fraction)', a: 1 - s * s, fr: [pr[1] * pr[1], pr[2] * pr[2]], hint: '1 − ' + pr[0] * pr[0] + '/' + pr[2] * pr[2] },
          { show: 'cos α = √(' + pr[1] * pr[1] + '/' + pr[2] * pr[2] + ')', q: 'cos α = ? (acute angle: positive)', a: c, fr: [pr[1], pr[2]], hint: 'Take the square root of the numerator and of the denominator.' },
          { show: 'tan α = ' + F('sin α', 'cos α'), q: 'tan α = ?', a: pr[0] / pr[1], fr: [pr[0], pr[1]], hint: pr[0] + '/' + pr[2] + ' ÷ ' + pr[1] + '/' + pr[2] }], fin: 'cos α = ' + pr[1] + '/' + pr[2] + ' · tan α = ' + pr[0] + '/' + pr[1] };
      }
      if (lv === 2) {
        var base = pick([30, 45, 60]), useSin = Math.random() < 0.5, val = useSin ? TRV[base][0] : TRV[base][1], txt = { 30: '1/2', 45: '√2/2', 60: '√3/2' }[useSin ? base : 90 - base];
        var sols = useSin ? [base, 180 - base] : [base, 360 - base];
        return { ex: (useSin ? 'sin' : 'cos') + ' x = ' + txt + ' , 0° ≤ x < 360°', steps: [
          { show: (useSin ? 'sin' : 'cos') + ' x = ' + txt, q: 'The acute solution (in the first quadrant): x = ?', a: base, hint: 'Remember the special values of 30°, 45°, 60°.' },
          { show: useSin ? 'x = 180° − ' + base + '°' : 'x = 360° − ' + base + '°', q: 'The second solution in the period: x = ?', a: sols[1], hint: useSin ? 'sin(180° − x) = sin x' : 'cos(360° − x) = cos x' }], fin: 'x = ' + sols[0] + '° , ' + sols[1] + '°' };
      }
      var k = pick([2, 3, 4, 6]), A = R(2, 5);
      return { ex: 'f(x) = ' + A + 'sin(' + k + 'x)', steps: [
        { show: 'T = ' + F('360°', k), q: 'What is the period of f (in degrees)?', a: 360 / k, hint: 'Divide 360 by the coefficient of x.' },
        { show: '−' + A + ' ≤ f(x) ≤ ' + A, q: 'What is the maximum value of f?', a: A, hint: 'Sine ranges from −1 to 1, and it is multiplied by ' + A + '.' },
        { show: k + 'x = 90°', q: 'At which x (the smallest positive one) is the maximum reached?', a: 90 / k, hint: 'sin equals 1 when the angle is 90°.' }], fin: 'T = ' + 360 / k + '° · max = ' + A };
    } });

  // ---------- משפט תאלס וחוצה זווית ----------
  T.push({ id: 'thales', em: '📐', name: 'Thales\' theorem and the angle bisector theorem', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'DE ∥ BC → ' + F('AD', 'DB') + ' = ' + F('AE', 'EC'), t: 'Thales\' theorem: a line parallel to one side of a triangle cuts the other two sides into proportional segments.' },
      { m: F(4, 6) + ' = ' + F(6, 'EC') + ' → EC = <b class="ok">9</b>', t: 'For example, if AD is four, DB is six, and AE is six, then EC is nine: the ratio of four to six is the same as six to nine.' },
      { m: F('AB', 'AC') + ' = ' + F('BD', 'DC'), t: 'The angle bisector theorem: an angle bisector in a triangle divides the opposite side in the ratio of the two sides next to the angle.' },
      { m: 'AB = 6, AC = 9, BC = 10 → BD = 4', t: 'If the sides are six and nine, the ratio is two to three. A side of ten is divided into four and six.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ad = R(2, 6), db = R(2, 7), k = R(1, 3), ae = ad * k, ec = db * k;
        if (ae === ad && Math.random() < 0.5) { ae = ad * 2; ec = db * 2; }
        return { ex: he('In triangle ABC, segment DE is parallel to BC (D on AB, E on AC).') + '<br>AD = ' + ad + ' , DB = ' + db + ' , AE = ' + ae + '<br>' + he('What is the length of EC?'), steps: [
          { show: F(ad, db) + ' = ' + F(ae, 'EC'), q: 'By Thales: EC = ?', a: ec, hint: 'Cross-multiply: EC = ' + db + ' × ' + ae + ' ÷ ' + ad },
          { show: 'AC = ' + ae + ' + ' + ec, q: 'And what is the length of the whole side AC?', a: ae + ec, hint: 'AE plus EC.' }], fin: 'EC = ' + ec + ' · AC = ' + (ae + ec) };
      }
      if (lv === 2) {
        var m, n, tt, s;
        do { m = R(2, 6); n = R(2, 7); tt = R(2, 4); s = R(1, tt); } while (m === n || gcd(m, n) !== 1 || !((m + n) * s < (m + n) * tt && Math.abs(m - n) * tt < (m + n) * s));
        var AB = m * tt, AC = n * tt, BC = (m + n) * s, BD = m * s;
        return { ex: he('In triangle ABC, AD bisects angle A (D on BC).') + '<br>AB = ' + AB + ' , AC = ' + AC + ' , BC = ' + BC + '<br>' + he('Find BD and DC.'), steps: [
          { show: F(AB, AC) + ' = ' + F(m, n), q: 'The ratio AB : AC in lowest terms is ' + m + ' : ' + n + '. Into how many equal parts is BC divided?', a: m + n, hint: m + ' + ' + n },
          { show: 'BD = ' + BC + ' · ' + F(m, m + n), q: 'BD = ?', a: BD, hint: 'BD is ' + m + ' parts out of ' + (m + n) + '.' },
          { show: 'DC = ' + BC + ' − ' + BD, q: 'DC = ?', a: BC - BD, hint: 'What\'s left of BC.' }], fin: 'BD = ' + BD + ' · DC = ' + (BC - BD) };
      }
      var c, b, e, x;
      do { c = R(2, 9); b = R(2, 9); e = R(1, 6); x = c * b / e; } while (!Number.isInteger(x) || x > 30);
      return { ex: he('DE ∥ BC in triangle ABC.') + '<br>AD = x , AB = x + ' + b + ' , AE = ' + c + ' , AC = ' + (c + e) + '<br>' + he('Find x.'), steps: [
        { show: F('x', 'x + ' + b) + ' = ' + F(c, c + e), q: 'Cross-multiply: x · ' + (c + e) + ' = ' + c + '(x + ' + b + '). After combining like terms, how many x\'s remain?', a: e, hint: (c + e) + 'x − ' + c + 'x' },
        { show: e + 'x = ' + c * b, q: 'x = ?', a: x, hint: c * b + ' ÷ ' + e },
        { show: 'AB = ' + x + ' + ' + b, q: 'AB = ?', a: x + b, hint: 'Substitute x.' }], fin: 'x = ' + x + ' · AB = ' + (x + b) };
    } });

  // ---------- חתכי חרוט ----------
  T.push({ id: 'chatchei-charut', em: '🥚', name: 'Parabola, ellipse, and hyperbola as loci', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'y² = 2px', t: 'A parabola is the set of all points whose distance from a focus equals their distance from a line, the directrix. In this equation the focus is at the point p over two, zero.' },
      { m: he('Moked') + ' (' + F('p', 2) + ', 0) · ' + he('Directrix') + ' x = −' + F('p', 2), t: 'The directrix is the line x equals minus p over two. A point on the parabola is exactly x plus p over two away from the focus.' },
      { m: F('x²', 'a²') + ' + ' + F('y²', 'b²') + ' = 1', t: 'An ellipse is the set of all points whose sum of distances from two foci is constant and equal to two a.' },
      { m: 'c² = a² − b²', t: 'In an ellipse the foci are at plus or minus c on the x-axis, and c squared equals a squared minus b squared.' },
      { m: F('x²', 'a²') + ' − ' + F('y²', 'b²') + ' = 1 → c² = a² + b²', t: 'In a hyperbola the difference of the distances is constant, and c squared equals a squared plus b squared.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pp = R(1, 6) * 2, x0 = R(1, 9);
        return { ex: 'y² = ' + 2 * pp + 'x<br>' + he('Find the focus, and the distance of the point on the parabola where x = ' + x0 + ' from the focus.'), steps: [
          { show: '2p = ' + 2 * pp, q: 'p = ?', a: pp, hint: 'Compare with y² = 2px.' },
          { show: he('Moked') + ' (' + F('p', 2) + ', 0)', q: 'x-coordinate of the focus:', a: pp / 2, hint: 'p divided by 2.' },
          { show: x0 + ' + ' + F(pp, 2), q: 'Distance from the focus (= distance from the directrix):', a: x0 + pp / 2, hint: 'The distance from the directrix x = −' + pp / 2 + ' is x + ' + pp / 2 + '.' }], fin: he('Moked') + ' (' + pp / 2 + ', 0) · ' + (x0 + pp / 2) };
      }
      var tr = pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [10, 6, 8], [17, 15, 8]]);
      if (lv === 2) return { ex: F('x²', tr[0] * tr[0]) + ' + ' + F('y²', tr[1] * tr[1]) + ' = 1<br>' + he('Find the foci and the sum of the distances from a point on the ellipse to the foci.'), steps: [
        { show: 'a = √' + tr[0] * tr[0] + ' , b = √' + tr[1] * tr[1], q: 'a = ?', a: tr[0], hint: 'Square root of the denominator under x².' },
        { show: 'c² = ' + tr[0] * tr[0] + ' − ' + tr[1] * tr[1], q: 'c = ? (the foci are at (±c, 0))', a: tr[2], hint: 'c² = a² − b²' },
        { show: '2a', q: 'Sum of the distances from the foci:', a: 2 * tr[0], hint: 'In an ellipse the sum is 2a.' }], fin: '(±' + tr[2] + ', 0) · 2a = ' + 2 * tr[0] };
      var hy = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return { ex: F('x²', hy[0] * hy[0]) + ' − ' + F('y²', hy[1] * hy[1]) + ' = 1<br>' + he('Find the foci and the difference of the distances from the foci.'), steps: [
        { show: 'c² = ' + hy[0] * hy[0] + ' + ' + hy[1] * hy[1], q: 'In a hyperbola c² = a² + b². c = ?', a: hy[2], hint: '√' + (hy[0] * hy[0] + hy[1] * hy[1]) },
        { show: '|d₁ − d₂| = 2a', q: 'Difference of the distances (absolute value):', a: 2 * hy[0], hint: 'In a hyperbola the difference is 2a.' }], fin: '(±' + hy[2] + ', 0) · 2a = ' + 2 * hy[0] };
    } });

  // ---------- נוסחת ברנולי ----------
  T.push({ id: 'bernoulli', em: '🎯', name: 'Bernoulli\'s formula: probability of successes in repeated trials', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'P(k) = ' + '<sub>n</sub>C<sub>k</sub> · p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'When the same experiment is repeated n times, and the probability of success each time is p, Bernoulli\'s formula gives the probability of exactly k successes.' },
      { m: '<sub>5</sub>C<sub>2</sub> = 10', t: 'The first part counts in how many orders the successes can occur. For example, two successes out of five: ten options.' },
      { m: 'p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'The second part is the probability of a single order: k successes and n minus k failures.' },
      { m: '10 · 0.5² · 0.5³ = <b class="ok">0.3125</b>', t: 'Example: tossing a coin five times, the probability of exactly two heads is ten times one half to the power of five, zero point three one two five.' }
    ],
    gen: function (lv) {
      var n, k, pp, C, P;
      do { n = lv === 1 ? R(3, 5) : R(4, 7); k = R(1, n - 1); pp = lv === 1 ? 0.5 : pick([0.2, 0.3, 0.4, 0.6, 0.25]); C = comb(n, k); P = C * Math.pow(pp, k) * Math.pow(1 - pp, n - k); } while (P < 0.01);
      var st = [
        { show: '<sub>' + n + '</sub>C<sub>' + k + '</sub>', q: 'In how many orders can you get ' + k + ' successes out of ' + n + '?', a: C, hint: n + '! ÷ (' + k + '! · ' + (n - k) + '!)' },
        { show: C + ' · ' + pp + '<sup>' + k + '</sup> · ' + r3(1 - pp) + '<sup>' + (n - k) + '</sup>', q: 'Probability (rounded to 3 decimal places):', a: Math.round(P * 1000) / 1000, tol: 0.0011, hint: 'Use a calculator: ' + C + ' × ' + pp + '^' + k + ' × ' + r3(1 - pp) + '^' + (n - k) }];
      if (lv === 3) st.push({ show: '1 − ' + r3(Math.pow(1 - pp, n)), q: 'And what is the probability of at least one success? (3 digits)', a: Math.round((1 - Math.pow(1 - pp, n)) * 1000) / 1000, tol: 0.0011, hint: 'The complement of "no successes": 1 − ' + r3(1 - pp) + '^' + n });
      return { ex: he(lv === 1 ? 'A coin is tossed ' + n + ' times (success = heads). What is the probability of getting heads exactly ' + k + ' times?' : 'An experiment is repeated ' + n + ' times, and its chance of success is ' + pp + '. What is the probability of exactly ' + k + ' successes?'), steps: st, fin: 'P = ' + r3(P) };
    } });

  // ---------- תכנון לינארי ----------
  T.push({ id: 'tichnun-lineari', em: '🏭', name: 'Linear programming: maximum profit', grade: '', bg: 1, q: ['35372'],
    lesson: [
      { m: 'x + y ≤ 10 · 2x + y ≤ 14', t: 'In linear programming there are constraints, such as how many work hours or how much material is available. Each constraint is an inequality.' },
      { m: he('Feasible region'), t: 'All the points that satisfy all the constraints form a region in the coordinate plane, a polygon.' },
      { m: 'P = 30x + 20y', t: 'The profit is a linear expression, and we want to find where it is greatest.' },
      { m: he('Checking the vertices'), t: 'The rule: the maximum profit is always reached at one of the vertices of the region. Calculate the profit at each vertex and choose the largest.' },
      { m: '(4, 6) → 30·4 + 20·6 = <b class="ok">240</b>', t: 'For example, at the vertex four, six: thirty times four plus twenty times six, two hundred forty.' }
    ],
    gen: function (lv) {
      var x0 = R(2, 8), y0 = R(2, 8), a1 = 1, b1 = 1, a2 = R(2, 3), b2 = 1, c1 = x0 + y0, c2 = a2 * x0 + y0;
      var px = R(2, 9) * 10, py = R(1, 8) * 10, V = [[0, 0], [c2 / a2, 0], [x0, y0], [0, c1]];
      if (lv === 1) {
        var vx = [[0, c1], [x0, y0]], v1 = vx[0];
        return { ex: he('Profit:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he('Vertices of the region:') + ' (0, ' + c1 + ') , (' + x0 + ', ' + y0 + ')', steps: [
          { show: px + '·0 + ' + py + '·' + c1, q: 'Profit at the vertex (0, ' + c1 + '):', a: py * c1, hint: 'Substitute x and y.' },
          { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Profit at the vertex (' + x0 + ', ' + y0 + '):', a: px * x0 + py * y0, hint: 'Substitute x and y.' },
          { show: 'max', q: 'What is the maximum profit of the two?', a: Math.max(py * c1, px * x0 + py * y0), hint: 'Choose the larger one.' }], fin: 'P = ' + Math.max(py * c1, px * x0 + py * y0) };
      }
      var st = [
        { show: 'x + y = ' + c1 + ' , ' + a2 + 'x + y = ' + c2, q: 'Subtract the equations. x = ?', a: x0, hint: '(' + a2 + 'x + y) − (x + y) = ' + c2 + ' − ' + c1 },
        { show: 'y = ' + c1 + ' − ' + x0, q: 'y = ?', a: y0, hint: 'Substitute x into the first equation.' },
        { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Profit at this vertex:', a: px * x0 + py * y0, hint: 'Substitute into the profit expression.' }];
      var vals = V.map(function (v) { return px * v[0] + py * v[1]; }), best = Math.max.apply(null, vals);
      if (lv === 3) st.push({ show: he('Vertices:') + ' (0,0) , (' + r2(c2 / a2) + ', 0) , (' + x0 + ', ' + y0 + ') , (0, ' + c1 + ')', q: 'Check all the vertices. What is the maximum profit?', a: Math.round(best * 100) / 100, hint: 'Calculate P at each vertex and choose the largest.' });
      return { ex: he('Constraints:') + ' x + y ≤ ' + c1 + ' , ' + a2 + 'x + y ≤ ' + c2 + ' , x, y ≥ 0<br>' + he('Profit:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he(lv === 2 ? 'Find the vertex where the two constraints intersect and the profit there.' : 'Find the maximum profit.'), steps: st, fin: lv === 3 ? 'P max = ' + Math.round(best * 100) / 100 : '(' + x0 + ', ' + y0 + ') · P = ' + (px * x0 + py * y0) };
    } });

  // ---------- אי שוויון ריבועי ----------
  T.push({ id: 'i-shivyon-ribui', em: '🌗', name: 'Quadratic inequality', grade: '9th grade and bagrut', q: ['35471', '35571'],
    lesson: [
      { m: 'x² − 5x + 6 < 0', t: 'A quadratic inequality asks when the parabola is below the x-axis, or above it.' },
      { m: 'x² − 5x + 6 = 0 → x = 2 , x = 3', t: 'First find where the parabola crosses the x-axis: solve the equation. Here, two and three.' },
      { m: '∪ → ' + he('Negative between the roots'), t: 'The coefficient of x squared is positive, so the parabola is smiling. It is below the axis only between the two roots.' },
      { m: '2 < x < 3', t: 'So the solution is: x between two and three. If it said greater than zero, the solution would be outside the roots: x less than two or greater than three.' }
    ],
    gen: function (lv) {
      var r1 = R(-6, 4), r2 = r1 + R(2, 7), neg = lv === 3 && Math.random() < 0.6, less = Math.random() < 0.5;
      var b = -(r1 + r2), c = r1 * r2, a = neg ? -1 : 1;
      var exp = quad(a, a * b, a * c).replace(' = 0', '') + (less ? ' < 0' : ' > 0');
      var between = (a > 0) === less, cnt = r2 - r1 - 1;
      var st = [
        { show: quad(a, a * b, a * c), q: 'The smaller root of the equation:', a: r1, hint: 'Factoring or the quadratic formula.' },
        { show: 'x₁ = ' + num(r1) + ' , x₂ = ?', q: 'The larger root:', a: r2, hint: 'The second root.' }];
      if (lv >= 2) st.push({ show: (between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' ' + he('or') + ' x > ' + num(r2)), q: between ? 'The solution is between the roots. How many integers satisfy the inequality?' : 'The solution is outside the roots. How many integers do not satisfy it (including the roots)?', a: between ? cnt : cnt + 2, hint: between ? 'Count the integers between ' + num(r1) + ' For ' + num(r2) + ', excluding the roots.' : 'The integers from ' + num(r1) + ' to ' + num(r2) + ', inclusive.' });
      return { ex: exp, steps: st, fin: between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' , x > ' + num(r2) };
    } });

  // ---------- סבב 4: נושאי בגרות ----------
  var BG = 'Bagrut · 3–4 units';
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  var DEG = Math.PI / 180;
  var TRI2 = '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M20 140 L200 140 L200 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M184 140 v-16 h16" fill="none" stroke="#dcb769" stroke-width="2"/><path d="M52 140 A32 32 0 0 0 48 123" fill="none" stroke="#ecca83" stroke-width="2"/><text x="58" y="134" fill="#ecca83" font-size="15">α</text><text x="205" y="90" fill="#7fd1a8" font-size="13">' + 'Opposite' + '</text><text x="96" y="156" fill="#86c5e6" font-size="13">' + 'Adjacent' + '</text><text x="88" y="76" fill="#dcb769" font-size="13">' + 'Hypotenuse' + '</text></svg>';

  T.push({ id: 'sidra', em: '🪜', name: 'Arithmetic sequence', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 7, 11, 15, ...', t: 'An arithmetic sequence is a list of numbers where you add the same number each time. Here we add four at every step.' },
      { m: 'a₁ = 3 &nbsp; d = ' + M('4'), t: 'The first term is called a one. The number we add is called d, the common difference.' },
      { m: 'a<sub>n</sub> = a₁ + ' + M('(n − 1)') + '·d', t: 'To get to term number n, you add the difference n minus one times. That\'s because from the first term to the second there is one step, to the third two steps, and so on.' },
      { m: 'a₁₀ = 3 + 9·4 = <b class="ok">39</b>', t: 'The tenth term: three plus nine steps of four, thirty-nine.' },
      { m: '1 + 2 + ... + 100<br>(1 + 100) × 50 = <b class="ok">5050</b>', t: 'The sum: add the first and the last, one hundred and one. There are fifty such pairs. So the sum is five thousand fifty.' },
      { m: 'S<sub>n</sub> = ' + F('n·(a₁ + a<sub>n</sub>)', '2'), t: 'And this is the formula: the number of terms times the first plus the last, divided by two.' }
    ],
    gen: function (lv) {
      var a1 = R(-10, 20), d = nz(-6, 9), n = R(6, 30), an = a1 + (n - 1) * d;
      if (lv === 1) return { ex: he('Arithmetic sequence:') + ' a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M('(' + n + ' − 1)') + '·' + p(d), q: 'How many steps from the first term? ' + n + ' − 1 = ?', a: n - 1, hint: 'The term number minus one.' },
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M((n - 1) + '·' + p(d)), q: (n - 1) + ' × ' + p(d) + ' = ?', a: (n - 1) * d, hint: 'Multiplication.' },
        { show: 'a<sub>' + n + '</sub> = ' + M(num(a1) + ' + ' + p((n - 1) * d)), q: 'a' + n + ' = ?', a: an, hint: 'Add the first term.' }], fin: 'a<sub>' + n + '</sub> = ' + num(an) };
      if (lv === 2) return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + n + '</sub> = ' + num(an) + '<br>' + he('What is the difference d?'), steps: [
        { show: M(num(an) + ' − ' + p(a1)) + ' = (' + n + ' − 1)·d', q: 'How much did the sequence grow in total? ' + num(an) + ' − ' + p(a1) + ' = ?', a: an - a1, hint: 'The last term minus the first.' },
        { show: num(an - a1) + ' = ' + M('(' + n + ' − 1)') + '·d', q: 'How many steps? ' + n + ' − 1 = ?', a: n - 1, hint: 'The term number minus one.' },
        { show: 'd = ' + F(num(an - a1), n - 1), q: 'd = ?', a: d, hint: 'Divide the growth by the number of steps.' }], fin: 'd = ' + num(d) };
      return { ex: 'a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>' + he('What is the sum of the first ' + n + ' terms?'), steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + (n - 1) + '·' + p(d), q: 'First the last term: a' + n + ' = ?', a: an, hint: num(a1) + ' + ' + (n - 1) + ' × ' + p(d) },
        { show: 'S = ' + F(n + '·(' + M(num(a1) + ' + ' + p(an)) + ')', 2), q: 'The first plus the last: ' + num(a1) + ' + ' + p(an) + ' = ?', a: a1 + an, hint: 'Addition.' },
        { show: 'S = ' + F(M(n + '·' + p(a1 + an)), 2), q: n + ' × ' + p(a1 + an) + ' = ?', a: n * (a1 + an), hint: 'Multiplication.' },
        { show: 'S = ' + F(num(n * (a1 + an)), 2), q: 'Divided by two. S = ?', a: n * (a1 + an) / 2, hint: 'Division by two.' }], fin: 'S = ' + num(n * (a1 + an) / 2) };
    } });

  T.push({ id: 'merchak', em: '📍', name: 'Distance between points and the midpoint of a segment', grade: '', bg: 1, q: ['35372', '35471', '35571', '35572'],
    lesson: [
      { m: 'A(1, 2) &nbsp; B(7, 10)', t: 'Two points on a coordinate plane. We\'ll learn to find the point halfway between them and the distance between them.' },
      { m: he('Midpoint:') + ' x = ' + F('1 + 7', 2) + ' = 4 &nbsp; y = ' + F('2 + 10', 2) + ' = 6', t: 'The midpoint of a segment is the average: add the x values and divide by two, then add the y values and divide by two. The midpoint is four, six.' },
      { m: 'Δx = 7 − 1 = 6 &nbsp; Δy = 10 − 2 = 8', t: 'For the distance, work out how far you move to the right, six, and how far you go up, eight.' },
      { m: 'd = √(6² + 8²) = √100 = <b class="ok">10</b>', t: 'These are the two legs of a right triangle, and the distance is the hypotenuse. By Pythagoras: six squared plus eight squared, one hundred. The square root: ten.' },
      { m: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', t: 'This is the distance formula. It\'s really the Pythagorean theorem in disguise.' }
    ],
    gen: function (lv) {
      var x1 = R(-8, 8), y1 = R(-8, 8);
      if (lv === 1) {
        var x2 = x1 + 2 * nz(-6, 6), y2 = y1 + 2 * nz(-6, 6), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(x2) + ', ' + num(y2) + ')<br>' + he('What is the midpoint of the segment?'), steps: [
          { show: 'x = ' + F(M(num(x1) + ' + ' + p(x2)), 2), q: 'The x of the midpoint = ?', a: mx, hint: '(' + num(x1) + ' + ' + p(x2) + ') ÷ 2' },
          { show: 'y = ' + F(M(num(y1) + ' + ' + p(y2)), 2), q: 'The y of the midpoint = ?', a: my, hint: '(' + num(y1) + ' + ' + p(y2) + ') ÷ 2' }], fin: 'M(' + num(mx) + ', ' + num(my) + ')' };
      }
      var dx, dy;
      if (lv === 2) { var t = pick(TRIPLES); dx = t[0]; dy = t[1]; if (Math.random() < .5) { dx = t[1]; dy = t[0]; } }
      else { do { dx = R(1, 9); dy = R(1, 9); } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy))); }
      if (Math.random() < .5) dx = -dx; if (Math.random() < .5) dy = -dy;
      var X2 = x1 + dx, Y2 = y1 + dy, D = Math.sqrt(dx * dx + dy * dy);
      return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(X2) + ', ' + num(Y2) + ')<br>' + he('What is the distance AB?' + (lv === 3 ? ' (one digit after the decimal point)' : '')), steps: [
        { show: 'Δx = ' + M(num(X2) + ' − ' + p(x1)), q: 'Δx = ?', a: dx, hint: 'x of B minus x of A.' },
        { show: 'Δy = ' + M(num(Y2) + ' − ' + p(y1)), q: 'Δy = ?', a: dy, hint: 'y of B minus y of A.' },
        { show: 'd² = ' + M(p(dx) + '² + ' + p(dy) + '²'), q: p(dx) + '² + ' + p(dy) + '² = ?', a: dx * dx + dy * dy, hint: 'The square of a negative number comes out positive.' },
        { show: 'd = √' + (dx * dx + dy * dy), q: 'd = ?' + (lv === 3 ? ' (rounded)' : ''), a: lv === 3 ? r1(D) : D, tol: lv === 3 ? 0.051 : 1e-6, hint: lv === 3 ? 'On a calculator: √' + (dx * dx + dy * dy) : 'Which number squared gives ' + (dx * dx + dy * dy) + '?' }], fin: 'AB ' + (lv === 3 ? '≈ ' + r1(D) : '= ' + D) };
    } });

  T.push({ id: 'parabola', em: '🌈', name: 'Quadratic function: vertex and intercepts', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: 'y = x² − 4x + 3', t: 'The graph of a quadratic function is called a parabola. Its lowest or highest point is called the vertex.' },
      { m: 'a > 0 → ' + he('Minimum') + ' ∪ &nbsp; a < 0 → ' + he('Maximum') + ' ∩', t: 'If a is positive, the parabola smiles, and the vertex is a minimum point. If a is negative, it frowns, and the vertex is a maximum.' },
      { m: 'x<sub>v</sub> = ' + F('−b', '2a') + ' = ' + F('4', '2') + ' = ' + M('2'), t: 'The x of the vertex: minus b divided by two a. Here b is minus four, so minus b is four, divided by two, two.' },
      { m: 'y<sub>v</sub> = 2² − 4·2 + 3 = <b class="ok">−1</b>', t: 'The y of the vertex: substitute two into the function. Four minus eight plus three, minus one. The vertex is two, minus one.' },
      { m: he('y-intercept:') + ' (0, ' + M('3') + ')', t: 'The y-intercept is where x equals zero. Only c remains, three.' },
      { m: he('x-intercepts:') + ' x² − 4x + 3 = 0 → x = 1, 3', t: 'And the x-intercepts are where y equals zero, so we solve a quadratic equation. One and three. Notice that the vertex, two, is exactly halfway between them.' }
    ],
    gen: function (lv) {
      var a = lv === 1 ? 1 : pick([2, -1, 3, -2]), xv = nz(-5, 5), c = R(-9, 9), b = -2 * a * xv, yv = a * xv * xv + b * xv + c;
      var eq = 'y = ' + quad(a, b, c).replace(' = 0', '');
      if (lv < 3) {
        var st = [
          { show: 'x<sub>v</sub> = ' + F(M(num(-b)), '2·' + p(a)), q: 'What is minus b?', a: -b, hint: 'b is ' + num(b) + '. Flip the sign.' },
          { show: 'x<sub>v</sub> = ' + F(num(-b), M(num(2 * a))), q: 'x of the vertex = ?', a: xv, hint: num(-b) + ' ÷ ' + p(2 * a) },
          { show: 'y<sub>v</sub> = ' + num(a) + '·' + p(xv) + '² + ' + p(b) + '·' + p(xv) + ' + ' + p(c), q: 'Substitute. y of the vertex = ?', a: yv, hint: 'First the square: ' + p(xv) + '² = ' + xv * xv + '.' }];
        if (lv === 2) st.push({ show: eq + ' , x = 0', q: 'And what is the y of the y-intercept?', a: c, hint: 'Substitute x = 0. Only c remains.' });
        return { ex: eq + '<br>' + he('What is the vertex?' + (lv === 2 ? ' And where does the parabola cross the y-axis?' : '')), steps: st, fin: '(' + num(xv) + ', ' + num(yv) + ')' + (lv === 2 ? ' · (0, ' + num(c) + ')' : '') };
      }
      var r = nz(-7, 7), s; do { s = r + 2 * nz(-4, 4); } while (s === 0 || Math.abs(s) > 9);
      var B = -(r + s), C = r * s, big = Math.max(r, s), small = Math.min(r, s), mid = (r + s) / 2;
      return { ex: 'y = ' + quad(1, B, C).replace(' = 0', '') + '<br>' + he('Where does the parabola cross the x-axis, and what is the x of the vertex?'), steps: [
        { show: quad(1, B, C), q: 'Solve the equation. What is the larger solution?', a: big, hint: 'The quadratic formula, or two numbers whose sum is ' + num(-B) + ' and whose product is ' + num(C) + '.' },
        { show: quad(1, B, C), q: 'And what is the smaller solution?', a: small, hint: 'The second solution of the same equation.' },
        { show: 'x<sub>v</sub> = ' + F(M(num(big) + ' + ' + p(small)), 2), q: 'The vertex is halfway between the two intercepts. x of the vertex = ?', a: mid, hint: 'The average of the two solutions.' }], fin: 'x = ' + num(small) + ', ' + num(big) + ' · x<sub>v</sub> = ' + num(mid) };
    } });

  T.push({ id: 'trigo', em: '📏', name: 'Trigonometry in a right triangle', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: TRI2, t: 'In a right triangle we pick an angle and call it alpha. The side across from it is called the opposite, the side next to it is called the adjacent, and the longest one is the hypotenuse.' },
      { m: 'sin α = ' + F(he('Opposite'), he('Hypotenuse')) + ' &nbsp; cos α = ' + F(he('Adjacent'), he('Hypotenuse')) + ' &nbsp; tan α = ' + F(he('Opposite'), he('Adjacent')), t: 'Three ratios: sine is opposite over hypotenuse. Cosine is adjacent over hypotenuse. Tangent is opposite over adjacent.' },
      { m: he('Opposite 3, adjacent 4, hypotenuse 5') + '<br>sin α = ' + F(3, 5) + ' = <b class="ok">0.6</b>', t: 'In a triangle with sides three, four and five, if three is across from the angle, then sine alpha is three fifths, zero point six.' },
      { m: he('Hypotenuse 10, angle 30°, opposite = ?') + '<br>x = 10 · sin 30° = 10 · 0.5 = <b class="ok">5</b>', t: 'Finding a side: if you know the angle and the hypotenuse, the opposite equals the hypotenuse times the sine of the angle. The sine of thirty degrees is one half, so it\'s five.' },
      { m: 'tan α = ' + F(3, 4) + ' = 0.75 → α = tan⁻¹(0.75) ≈ <b class="ok">36.9°</b>', t: 'And finding an angle: work out the ratio, then press the inverse function on the calculator, Shift and tangent. You get about thirty-six point nine degrees.' },
      { m: he('Calculator in degree mode: DEG'), t: 'Important: the calculator must be in degree mode, DEG. Otherwise you\'ll get different answers.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), o = t[0], ad = t[1], h = t[2]; if (Math.random() < .5) { o = t[1]; ad = t[0]; }
        var f = pick(['sin', 'cos', 'tan']), nn = f === 'cos' ? ad : o, dd = f === 'tan' ? ad : h;
        return { ex: he('In a right triangle: the side opposite angle α is ' + o + ', the adjacent side ' + ad + ', the hypotenuse ' + h + '.') + '<br>' + f + ' α = ?', steps: [
          { show: f + ' α = ' + F(he(f === 'cos' ? 'Adjacent' : 'Opposite'), he(f === 'tan' ? 'Adjacent' : 'Hypotenuse')), q: 'What goes on top of the fraction? (side length)', a: nn, hint: f === 'cos' ? 'For cosine, the adjacent goes on top.' : 'In the ' + (f === 'sin' ? 'Sine' : 'Tangent') + ' the opposite goes on top.' },
          { show: f + ' α = ' + F(nn, he(f === 'tan' ? 'Adjacent' : 'Hypotenuse')), q: 'And what goes on the bottom?', a: dd, hint: f === 'tan' ? 'For tangent, the adjacent goes on the bottom.' : 'The hypotenuse goes on the bottom.' },
          { show: f + ' α = ' + F(nn, dd), q: f + ' α = ? (fraction or decimal)', a: nn / dd, hint: 'Divide, or leave it as a fraction.' }], fin: f + ' α = ' + fracVal(nn, dd) };
      }
      if (lv === 2) {
        var ang = R(20, 70), hyp = R(5, 30), kind = pick(['sin', 'cos']), sv = r3(kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG)), side = hyp * (kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG));
        return { ex: he('Hypotenuse ' + hyp + ', angle α = ' + ang + '°. What is the length of the side ' + (kind === 'sin' ? 'opposite' : 'adjacent') + '?') + '<br>' + he('(one digit after the decimal point)'), steps: [
          { show: kind + ' ' + ang + '° = ' + F('x', hyp), q: 'On a calculator: ' + kind + ' ' + ang + '° ≈ ? (3 digits after the decimal point)', a: sv, tol: 0.0015, hint: 'The calculator is in degree mode (DEG). Press ' + kind + ' and then ' + ang + '.' },
          { show: 'x = ' + hyp + ' · ' + kind + ' ' + ang + '°', q: 'x = ' + hyp + ' × ' + sv + ' ≈ ?', a: r1(side), tol: 0.11, hint: 'Multiply the hypotenuse by the result, and round to one decimal place.' }], fin: 'x ≈ ' + r1(side) };
      }
      var op = R(2, 12), adj = R(2, 12), ratio = op / adj, angle = Math.atan(ratio) / DEG;
      return { ex: he('Legs: opposite α ' + op + ', adjacent to α ' + adj + '. What is the size of angle α?') + '<br>' + he('(one digit after the decimal point)'), steps: [
        { show: 'tan α = ' + F(op, adj), q: 'tan α = ? (decimal, 3 digits)', a: r3(ratio), tol: 0.0015, hint: op + ' ÷ ' + adj },
        { show: 'α = tan⁻¹(' + r3(ratio) + ')', q: 'α ≈ ? (degrees)', a: r1(angle), tol: 0.15, hint: 'On a calculator: Shift, then tan, then the number.' }], fin: 'α ≈ ' + r1(angle) + '°' };
    } });

  T.push({ id: 'gdila', em: '💰', name: 'Growth and decay (interest)', grade: '', bg: 1, q: ['35371', '35472', '35572'],
    lesson: [
      { m: '1000 ₪, +10% ' + he('Per year'), t: 'There are one thousand shekels in the bank, and they grow by ten percent every year. How much will there be after three years?' },
      { m: '1000 × ' + M('1.1') + ' = 1100', t: 'Adding ten percent is the same as multiplying by one point one. The hundred percent you had, plus another ten. After one year: one thousand one hundred.' },
      { m: '1000 × 1.1 × 1.1 × 1.1 = 1000 × 1.1³ = <b class="ok">1331</b>', t: 'And every year you multiply again, because the percentage is calculated on the new amount. After three years: one thousand times one point one to the power of three, one thousand three hundred thirty-one.' },
      { m: 'M = M₀ · q<sup>t</sup>', t: 'This is the formula: the starting amount, times q to the power of the number of years. q is the multiplier.' },
      { m: he('Growth') + ' p% → q = 1 + ' + F('p', 100) + '<br>' + he('Decay') + ' p% → q = 1 − ' + F('p', 100), t: 'In growth, q is greater than one: one plus the percentage. In decay, like a car losing value, q is less than one: one minus the percentage.' }
    ],
    gen: function (lv) {
      var M0 = pick([100, 200, 500, 1000, 2000, 5000, 10000]), pc = lv === 3 ? pick([10, 15, 20, 25]) : pick([5, 10, 20, 50]), dec = lv === 3, t = lv === 1 ? 1 : R(2, 3);
      var q = dec ? 1 - pc / 100 : 1 + pc / 100, qt = Math.pow(q, t), res = M0 * qt;
      var st = [{ show: 'q = 1 ' + (dec ? '−' : '+') + ' ' + F(pc, 100), q: 'What is the multiplier q?', a: r2(q), hint: dec ? 'One minus ' + pc / 100 : 'One plus ' + pc / 100 }];
      if (t > 1) st.push({ show: 'q<sup>' + t + '</sup> = ' + r2(q) + '<sup>' + t + '</sup>', q: r2(q) + ' to the power of ' + t + ' = ?', a: r3(qt), tol: 0.0015, hint: 'Multiply ' + r2(q) + ' by itself ' + t + ' times. You can use a calculator.' });
      st.push({ show: 'M = ' + M0 + ' · ' + (t > 1 ? r3(qt) : r2(q)), q: 'How much will there be at the end? (up to 2 digits after the decimal point)', a: r2(res), tol: M0 * 0.0006 + 0.011, hint: M0 + ' × ' + (t > 1 ? r3(qt) : r2(q)) });
      return { ex: he((dec ? 'A car worth ' + M0 + ' ₪ loses ' + pc + '% of its value every year. How much will it be worth' : 'A sum of ' + M0 + ' ₪ grows by ' + pc + '% every year. How much will there be') + ' after ' + (t === 1 ? 'A year' : t + ' years') + '?'), steps: st, fin: r2(res) + ' ₪' };
    } });

  T.push({ id: 'stiya', em: '📉', name: 'Median, mode and standard deviation', grade: '', bg: 1, q: ['35172', '35371', '35471'],
    lesson: [
      { m: '7, 3, 9, 3, 8', t: 'Five grades. We\'ll learn three measures: median, mode and standard deviation.' },
      { m: '3, 3, ' + M('7') + ', 8, 9', t: 'Median: sort from smallest to largest and take the one in the middle. Here it\'s seven. If there is an even number of values, take the average of the two middle ones.' },
      { m: he('Mode') + ' = ' + M('3'), t: 'Mode: the value that appears most often. Three appears twice, so it is the mode.' },
      { m: he('Mean 6') + '<br>(−3)², (−3)², 1², 2², 3² → 9 + 9 + 1 + 4 + 9 = 32', t: 'Standard deviation measures how spread out the values are around the mean. First the mean, six. Then for each value: how far it is from the mean, squared. Add them up: thirty-two.' },
      { m: 'σ = √(32 ÷ 5) = √6.4 ≈ <b class="ok">2.53</b>', t: 'Divide by the number of values and take the square root. The standard deviation is about two point fifty-three. A small number means they are all close to the mean.' }
    ],
    gen: function (lv) {
      var i, arr = [];
      if (lv < 3) {
        var n = lv === 1 ? pick([5, 7]) : pick([4, 6]);
        for (i = 0; i < n; i++) arr.push(R(50, 100));
        var srt = arr.slice().sort(function (x, y) { return x - y; });
        if (lv === 1) {
          var mid = (n + 1) / 2;
          return { ex: he('Scores: ' + arr.join(', ') + '. What is the median?'), steps: [
            { show: srt.join(', '), q: 'Sort from smallest to largest. What is the smallest value?', a: srt[0], hint: 'Look for the smallest number.' },
            { show: srt.join(', '), q: 'There are ' + n + ' values. In which position is the middle?', a: mid, hint: '(' + n + ' + 1) ÷ 2' },
            { show: srt.map(function (v, k) { return k === mid - 1 ? M(v) : v; }).join(', '), q: 'What is the median?', a: srt[mid - 1], hint: 'The value in position ' + mid + ' of the sorted list.' }], fin: he('Median ' + srt[mid - 1]) };
        }
        var m1 = srt[n / 2 - 1], m2 = srt[n / 2];
        return { ex: he('Scores: ' + arr.join(', ') + '. What is the median?'), steps: [
          { show: srt.map(function (v, k) { return k === n / 2 - 1 ? M(v) : v; }).join(', '), q: 'The number of values is even, so there are two middle values. What is the first of them?', a: m1, hint: 'The value in position ' + n / 2 + ' of the sorted list.' },
          { show: srt.map(function (v, k) { return k === n / 2 ? M(v) : v; }).join(', '), q: 'And the second?', a: m2, hint: 'The value in position ' + (n / 2 + 1) + '.' },
          { show: F(m1 + ' + ' + m2, 2), q: 'The median is their average. How much is it?', a: (m1 + m2) / 2, hint: 'Add them and divide by two.' }], fin: he('Median ' + (m1 + m2) / 2) };
      }
      var mu = R(5, 15), devs = pick([[-2, 0, 2], [-3, 1, 2], [-1, -1, 2], [-4, 1, 3], [-2, -1, 3], [-3, -1, 1, 3], [-2, -2, 1, 3], [-4, 0, 1, 3], [-1, -1, 1, 1]]);
      arr = devs.map(function (dv) { return mu + dv; }).sort(function () { return Math.random() - .5; });
      var ss = devs.reduce(function (s0, dv) { return s0 + dv * dv; }, 0), N = arr.length, sd = Math.sqrt(ss / N);
      return { ex: he('Data: ' + arr.join(', ') + '. What is the standard deviation? (2 digits after the decimal point)'), steps: [
        { show: F(arr.join(' + '), N), q: 'First the mean. How much is it?', a: mu, hint: 'Add everything up and divide by ' + N + '.' },
        { show: arr.map(function (v) { return '(' + v + ' − ' + mu + ')²'; }).join(' + '), q: 'Add up the squared distances from the mean. What do you get?', a: ss, hint: arr.map(function (v) { return p(v - mu) + '² = ' + (v - mu) * (v - mu); }).join(', ') },
        { show: F(ss, N), q: 'Divide by the number of values (' + N + '). How much? (This is the variance)', a: r3(ss / N), tol: 0.006, hint: ss + ' ÷ ' + N },
        { show: 'σ = √' + r3(ss / N), q: 'Take the square root. σ ≈ ?', a: r2(sd), tol: 0.011, hint: 'On a calculator: √' + r3(ss / N) }], fin: 'σ ≈ ' + r2(sd) };
    } });

  // ---------- סבב 5: לפי השאלונים ----------
  function poly(cs) { // מקדמים מהחזקה הגבוהה לנמוכה
    var deg = cs.length - 1, s = '';
    cs.forEach(function (c, i) {
      var k = deg - i; if (!c) return;
      var ac = Math.abs(c), body = (k === 0 ? String(ac) : (ac === 1 ? '' : ac) + 'x' + (k > 1 ? (k === 2 ? '²' : k === 3 ? '³' : '<sup>' + k + '</sup>') : ''));
      s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
    });
    return s || '0';
  }
  function pv(cs, x) { return cs.reduce(function (acc, c) { return acc * x + c; }, 0); }
  function sinD(a) { return Math.sin(a * DEG); } function cosD(a) { return Math.cos(a * DEG); }

  T.push({ id: 'nigzeret', em: '🧭', name: 'Derivative of a polynomial', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'The derivative measures how steep the graph is at each point: the slope of the graph there. If the derivative is positive, the graph goes up. If negative, it goes down.' },
      { m: '(x<sup>' + M('n') + '</sup>)′ = ' + M('n') + '·x<sup>n − 1</sup>', t: 'The main rule: the exponent comes down and multiplies, and the exponent itself decreases by one.' },
      { m: '(x³)′ = 3x² &nbsp; (5x²)′ = 10x &nbsp; (7x)′ = 7 &nbsp; (4)′ = 0', t: 'x cubed gives three x squared. Five x squared gives ten x. Seven x gives seven. And a number on its own gives zero, because a flat line goes neither up nor down.' },
      { m: 'f(x) = 3x² + 5x − 7<br>f′(x) = <b class="ok">6x + 5</b>', t: 'In a polynomial you differentiate each term separately. Three x squared gives six x, five x gives five, and minus seven disappears.' },
      { m: 'f′(2) = 6·2 + 5 = <b class="ok">17</b>', t: 'And if you want the slope at a specific point, substitute it into the derivative. At the point where x equals two, the slope is seventeen.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-9, 9), n = R(2, 6);
        return { ex: 'f(x) = ' + poly([a].concat(new Array(n).fill(0))) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([a].concat(new Array(n).fill(0))) + ')′ = ' + M(n + '·' + p(a)) + 'x<sup>' + (n - 1) + '</sup>', q: 'The exponent comes down and multiplies. What is the new coefficient?', a: a * n, hint: n + ' × ' + p(a) },
          { show: num(a * n) + 'x<sup>' + M(n + ' − 1') + '</sup>', q: 'And what is the new exponent?', a: n - 1, hint: 'The exponent decreases by one.' }], fin: "f′(x) = " + poly([a * n].concat(new Array(n - 1).fill(0))) };
      }
      if (lv === 2) {
        var A = nz(-6, 6), B = nz(-9, 9), C = R(-9, 9);
        return { ex: 'f(x) = ' + poly([A, B, C]) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([A, 0, 0]) + ')′', q: 'Derivative of ' + poly([A, 0, 0]) + ': what is the coefficient of x?', a: 2 * A, hint: '2 × ' + p(A) },
          { show: '(' + poly([B, 0]) + ')′', q: 'Derivative of ' + poly([B, 0]) + ' = ?', a: B, hint: 'x to the power of one: only the coefficient remains.' }], fin: "f′(x) = " + poly([2 * A, B]) };
      }
      var a3 = nz(-3, 4), b2 = R(-6, 6), c1 = R(-9, 9), d0 = R(-9, 9), x0 = nz(-3, 3), cs = [a3, b2, c1, d0], der = [3 * a3, 2 * b2, c1];
      return { ex: 'f(x) = ' + poly(cs) + '<br>f′(' + num(x0) + ') = ?', steps: [
        { show: "f′(x) = " + M('?') + 'x² + ...', q: 'The coefficient of x² in the derivative?', a: 3 * a3, hint: '3 × ' + p(a3) },
        { show: "f′(x) = " + num(3 * a3) + 'x² ' + M('+ ?x') + ' + ...', q: 'The coefficient of x in the derivative?', a: 2 * b2, hint: '2 × ' + p(b2) },
        { show: "f′(x) = " + poly([3 * a3, 2 * b2, 0]) + M(' + ?'), q: 'And the constant term in the derivative?', a: c1, hint: 'The derivative of ' + poly([c1, 0]) + ' is its coefficient. The number ' + num(d0) + ' disappears.' },
        { show: "f′(" + num(x0) + ') = ' + num(3 * a3) + '·' + p(x0) + '² + ' + p(2 * b2) + '·' + p(x0) + ' + ' + p(c1), q: 'Substitute x = ' + num(x0) + '. f′(' + num(x0) + ') = ?', a: pv(der, x0), hint: p(x0) + '² = ' + x0 * x0 }], fin: "f′(" + num(x0) + ') = ' + num(pv(der, x0)) };
    } });

  T.push({ id: 'mashik', em: '↗️', name: 'Equation of a tangent line', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² &nbsp; x = 3', t: 'A tangent is a straight line that touches the graph at one point, heading in the same direction. We\'ll find the tangent to the graph of x squared at the point where x equals three.' },
      { m: 'y = f(3) = 9 → (3, 9)', t: 'Step one: the point. Substitute three into the function and you get nine. The point of tangency is three, nine.' },
      { m: 'm = f′(3) = 2·3 = ' + M('6'), t: 'Step two: the slope. The slope of the tangent is the derivative at the point. The derivative is two x, and at three it is six.' },
      { m: 'y = 6x + n<br>9 = 6·3 + n → n = <b class="ok">−9</b>', t: 'Step three: the equation of the line. y equals six x plus n. Substitute the point: nine equals eighteen plus n, so n is minus nine.' },
      { m: 'y = <b class="ok">6x − 9</b>', t: 'The tangent equation: y equals six x minus nine. Always the same three steps: point, slope, equation.' }
    ],
    gen: function (lv) {
      var cs = lv === 3 ? [nz(-2, 2), 0, R(-6, 6), R(-6, 6)] : [lv === 1 ? 1 : nz(-3, 3), R(-8, 8), R(-9, 9)];
      var der = cs.slice(0, -1).map(function (c, i) { return c * (cs.length - 1 - i); }), x0 = nz(-3, 3), y0 = pv(cs, x0), m = pv(der, x0), n = y0 - m * x0;
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he('The equation of the tangent at ') + 'x = ' + num(x0), steps: [
        { show: 'f(' + num(x0) + ') = ?', q: 'The point: what is y when x = ' + num(x0) + '?', a: y0, hint: 'Substitute ' + num(x0) + ' into the function.' },
        { show: "f′(x) = " + poly(der), q: 'The slope: f′(' + num(x0) + ') = ?', a: m, hint: 'The derivative is ' + poly(der).replace(/<[^>]+>/g, '') + '. Substitute ' + num(x0) + '.' },
        { show: num(y0) + ' = ' + num(m) + '·' + p(x0) + ' + ' + M('n'), q: 'Substitute the point into the line equation. n = ?', a: n, hint: 'n = ' + num(y0) + ' − ' + p(m * x0) }], fin: 'y = ' + lin(m, n) };
    } });

  T.push({ id: 'kitzon', em: '⛰️', name: 'Extreme points', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: he('At an extreme point the slope is 0') + '<br>f′(x) = 0', t: 'At the top of a mountain, or at the bottom of a valley, the graph is flat for a moment: the slope is zero. So we look for where the derivative equals zero.' },
      { m: 'f(x) = x³ − 3x<br>f′(x) = 3x² − 3', t: 'Example: x cubed minus three x. The derivative: three x squared minus three.' },
      { m: '3x² − 3 = 0 → x = ' + M('1') + ', ' + M('−1'), t: 'Set it equal to zero: x squared equals one. x equals one or minus one.' },
      { m: 'f(1) = −2 &nbsp; f(−1) = 2', t: 'Substitute into the original function to find the height. At one: minus two. At minus one: two.' },
      { m: '(−1, 2) ' + he('Maximum') + ' &nbsp; (1, −2) ' + he('Minimum'), t: 'And how do you know which is a peak and which is a valley? Check the sign of the derivative on both sides, or remember: in a third-degree polynomial with a positive coefficient, the left point is a maximum and the right one a minimum.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-3, 3), xv = nz(-5, 5), b = -2 * a * xv, c = R(-9, 9);
        return { ex: 'f(x) = ' + poly([a, b, c]) + '<br>' + he('What is the extreme point?'), steps: [
          { show: "f′(x) = " + M('?') + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b), q: 'Differentiate. What is the coefficient of x in the derivative?', a: 2 * a, hint: '2 × ' + p(a) },
          { show: poly([2 * a, b]) + ' = 0', q: 'Set it equal to zero. x = ?', a: xv, hint: 'Move ' + num(b) + ' to the other side and divide by ' + num(2 * a) + '.' },
          { show: 'f(' + num(xv) + ') = ?', q: 'Substitute into the function. y = ?', a: pv([a, b, c], xv), hint: 'Substitute ' + num(xv) + ' into f, not into the derivative.' }], fin: '(' + num(xv) + ', ' + num(pv([a, b, c], xv)) + ') ' + he(a > 0 ? 'Minimum' : 'Maximum') };
      }
      var u, v; do { u = R(-4, 4); v = R(-4, 4); } while (u === v || (u + v) % 2);
      var big = Math.max(u, v), small = Math.min(u, v), P = -3 * (u + v) / 2, Q = 3 * u * v, r = R(-9, 9), cs = [1, P, Q, r];
      var st = [
        { show: "f′(x) = 3x² " + M('+ ?x') + ' + ...', q: 'Differentiate. What is the coefficient of x in the derivative?', a: 2 * P, hint: '2 × ' + p(P) },
        { show: "f′(x) = " + poly([3, 2 * P, Q]) + ' = 0', q: 'Set it equal to zero. What is the larger solution?', a: big, hint: 'You can divide everything by 3 and then use the quadratic formula.' },
        { show: poly([3, 2 * P, Q]) + ' = 0', q: 'And what is the smaller solution?', a: small, hint: 'The second solution of the same equation.' }];
      if (lv === 3) st.push({ show: 'f(' + num(big) + ') = ?', q: 'The right-hand point is a minimum. What is its y?', a: pv(cs, big), hint: 'Substitute ' + num(big) + ' into the original function.' });
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he(lv === 2 ? 'Where does the derivative equal zero?' : 'What is the minimum point?'), steps: st, fin: lv === 2 ? 'x = ' + num(small) + ', ' + num(big) : '(' + num(big) + ', ' + num(pv(cs, big)) + ') ' + he('Minimum') };
    } });

  T.push({ id: 'integral', em: '∫', name: 'Integrals and area under a graph', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: '∫ ' + he('= the reverse of differentiation'), t: 'An integral is the way back from the derivative: we look for a function whose derivative is what we were given.' },
      { m: '∫x<sup>n</sup> dx = ' + F('x<sup>' + M('n + 1') + '</sup>', M('n + 1')) + ' + C', t: 'The rule: the exponent goes up by one, and we divide by the new exponent. At the end we add a constant, C.' },
      { m: '∫6x² dx = 6·' + F('x³', 3) + ' = <b class="ok">2x³</b> + C', t: 'For example, six x squared: x cubed divided by three, times six, two x cubed. And we check: the derivative of two x cubed really is six x squared.' },
      { m: '∫<sub>1</sub><sup>3</sup> 2x dx = [x²]<sub>1</sub><sup>3</sup> = 9 − 1 = <b class="ok">8</b>', t: 'A definite integral, between two limits, gives the area under the graph. Substitute the upper limit and subtract the lower one. Nine minus one, eight.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var n = R(1, 4), k = nz(-4, 5), a = k * (n + 1);
        return { ex: '∫ ' + poly([a].concat(new Array(n).fill(0))) + ' dx', steps: [
          { show: F('x<sup>' + M(n + ' + 1') + '</sup>', n + 1), q: 'What is the new exponent?', a: n + 1, hint: 'The exponent goes up by one.' },
          { show: num(a) + '·' + F('x<sup>' + (n + 1) + '</sup>', M(n + 1)), q: 'What is the coefficient? (' + num(a) + ' ÷ ' + (n + 1) + ')', a: k, hint: 'Divide ' + num(a) + ' by the new exponent.' }], fin: poly([k].concat(new Array(n + 1).fill(0))) + ' + C' };
      }
      if (lv === 2) {
        var pp = 2 * nz(-3, 4), qq = R(-5, 9), b = R(1, 6), F2 = function (x) { return pp / 2 * x * x + qq * x; };
        return { ex: '∫<sub>0</sub><sup>' + b + '</sup> (' + lin(pp, qq) + ') dx', steps: [
          { show: 'F(x) = ' + M('?') + 'x² ' + (qq < 0 ? '− ' : '+ ') + Math.abs(qq) + 'x', q: 'The antiderivative: what is the coefficient of x²?', a: pp / 2, hint: num(pp) + 'x → ' + num(pp) + '·x²/2' },
          { show: 'F(' + b + ') − F(0)', q: 'F(' + b + ') = ?', a: F2(b), hint: 'Substitute ' + b + ' in ' + poly([pp / 2, qq, 0]).replace(/<[^>]+>/g, '') + '. And F(0) = 0.' }], fin: num(F2(b)) };
      }
      var c = R(-3, 6), lo = R(0, 2), hi = lo + R(1, 3), F3 = function (x) { return x * x * x + c * x; };
      return { ex: '∫<sub>' + lo + '</sub><sup>' + hi + '</sup> (' + poly([3, 0, c]) + ') dx', steps: [
        { show: 'F(x) = x³ ' + (c < 0 ? '− ' : '+ ') + M(Math.abs(c) + 'x'), q: 'The antiderivative of ' + num(c) + ' is ?·x. What is the coefficient?', a: c, hint: 'A number on its own becomes the number times x.' },
        { show: 'F(' + hi + ') = ' + hi + '³ + ' + p(c) + '·' + hi, q: 'F(' + hi + ') = ?', a: F3(hi), hint: hi + '³ = ' + hi * hi * hi },
        { show: 'F(' + lo + ') = ' + lo + '³ + ' + p(c) + '·' + lo, q: 'F(' + lo + ') = ?', a: F3(lo), hint: lo + '³ = ' + lo * lo * lo },
        { show: F3(hi) + ' − ' + p(F3(lo)), q: 'The integral = ?', a: F3(hi) - F3(lo), hint: 'Upper minus lower.' }], fin: num(F3(hi) - F3(lo)) };
    } });

  T.push({ id: 'maagal', em: '⭕', name: 'Equation of a circle', grade: '', bg: 1, q: ['35471', '35571', '35572'],
    lesson: [
      { m: '(x − ' + M('a') + ')² + (y − ' + M('b') + ')² = ' + M('R') + '²', t: 'A circle is all the points at the same distance from the center. The center is a, b, and the distance is the radius R.' },
      { m: '(x − 3)² + (y + 2)² = 25<br>' + he('Center') + ' (3, −2) &nbsp; R = 5', t: 'Pay attention to the signs: x minus three means the center is at three. y plus two means the center is at minus two. And twenty-five is the radius squared, so the radius is five.' },
      { m: '(x − a)² + (y − b)² = R² ' + he('= Pythagoras'), t: 'The equation is really the distance formula: every point on the circle is exactly R away from the center.' },
      { m: 'x² + y² − 6x + 4y − 12 = 0<br>a = ' + F('6', 2) + ' = 3 &nbsp; b = ' + F('−4', 2) + ' = −2', t: 'And sometimes the equation is expanded. Then the center is half the coefficient of x with the opposite sign, and half the coefficient of y with the opposite sign.' },
      { m: 'R² = 3² + (−2)² + 12 = <b class="ok">25</b>', t: 'And the radius squared: a squared plus b squared, minus the constant term. Here it\'s minus negative twelve, which means plus twelve. Twenty-five.' }
    ],
    gen: function (lv) {
      var a = R(-6, 6), b = R(-6, 6), Rr = R(2, 9), sq = function (v, c) { return c === 0 ? v + '²' : '(' + v + (c > 0 ? ' − ' + c : ' + ' + (-c)) + ')²'; };
      if (lv === 1) return { ex: sq('x', a) + ' + ' + sq('y', b) + ' = ' + Rr * Rr + '<br>' + he('What are the center and the radius?'), steps: [
        { show: M(sq('x', a)), q: 'The x of the center?', a: a, hint: 'The opposite sign of what\'s written in the parentheses.' },
        { show: M(sq('y', b)), q: 'The y of the center?', a: b, hint: 'The opposite sign of what\'s written in the parentheses.' },
        { show: 'R² = ' + Rr * Rr, q: 'The radius R = ?', a: Rr, hint: 'Square root of ' + Rr * Rr + '.' }], fin: he('Center') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
      if (lv === 2) {
        var px = a + R(-6, 6), py = b + R(-6, 6); if (px === a && py === b) px++;
        var R2 = (px - a) * (px - a) + (py - b) * (py - b);
        return { ex: he('Center of the circle') + ' (' + num(a) + ', ' + num(b) + ') ' + he('and it passes through the point') + ' (' + num(px) + ', ' + num(py) + ').<br>' + he('What is the equation of the circle?'), steps: [
          { show: M('(' + num(px) + ' − ' + p(a) + ')²'), q: '(' + num(px) + ' − ' + p(a) + ')² = ?', a: (px - a) * (px - a), hint: 'The difference squared.' },
          { show: M('(' + num(py) + ' − ' + p(b) + ')²'), q: '(' + num(py) + ' − ' + p(b) + ')² = ?', a: (py - b) * (py - b), hint: 'The difference squared.' },
          { show: 'R² = ' + (px - a) * (px - a) + ' + ' + (py - b) * (py - b), q: 'R² = ?', a: R2, hint: 'Add them.' }], fin: sq('x', a) + ' + ' + sq('y', b) + ' = ' + R2 };
      }
      var D = -2 * a, E = -2 * b, Fc = a * a + b * b - Rr * Rr;
      var eq = 'x² + y²' + (D ? (D < 0 ? ' − ' : ' + ') + Math.abs(D) + 'x' : '') + (E ? (E < 0 ? ' − ' : ' + ') + Math.abs(E) + 'y' : '') + (Fc ? (Fc < 0 ? ' − ' : ' + ') + Math.abs(Fc) : '') + ' = 0';
      return { ex: eq + '<br>' + he('What are the center and the radius?'), steps: [
        { show: 'a = ' + F(num(-D), 2), q: 'The x of the center: half the coefficient of x, with the opposite sign. a = ?', a: a, hint: num(D) + ' ÷ (−2)' },
        { show: 'b = ' + F(num(-E), 2), q: 'The y of the center. b = ?', a: b, hint: num(E) + ' ÷ (−2)' },
        { show: 'R² = ' + p(a) + '² + ' + p(b) + '² − ' + p(Fc), q: 'R² = ?', a: Rr * Rr, hint: 'a² + b² minus the constant term.' },
        { show: 'R = √' + Rr * Rr, q: 'R = ?', a: Rr, hint: 'Square root.' }], fin: he('Center') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
    } });

  var NSEG = [34.13, 13.59, 2.14, 0.13];
  function nArea(z1, z2) { // אחוז בין שני ערכי z שלמים (‎-4 = מינוס אינסוף, 4 = אינסוף)
    var s = 0;
    for (var k = -4; k < 4; k++) { if (k >= z1 && k + 1 <= z2) s += NSEG[k >= 0 ? k : -k - 1]; }
    return Math.round(s * 100) / 100;
  }
  T.push({ id: 'normalit', em: '🔔', name: 'Normal distribution', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: '<svg viewBox="0 0 240 110" class="mx-svg" aria-hidden="true"><path d="M10 100 C60 100 80 10 120 10 C160 10 180 100 230 100" fill="rgba(220,183,105,.15)" stroke="#dcb769" stroke-width="2.5"/><line x1="120" y1="10" x2="120" y2="100" stroke="#86c5e6" stroke-dasharray="3 3"/><text x="112" y="108" fill="#a1abc2" font-size="9">μ</text></svg>', t: 'Many things in nature are distributed like a bell: heights, grades, weights. Most people are close to the average, and few are far from it.' },
      { m: 'μ = 170 &nbsp; σ = 10', t: 'A bell curve has two numbers: the mean, mu, which is the middle, and the standard deviation, sigma, which determines how wide it is.' },
      { m: 'Z = ' + F('x − μ', 'σ') + ' = ' + F('190 − 170', 10) + ' = <b class="ok">2</b>', t: 'A standard score, Z, tells how many standard deviations a value is from the mean. One hundred ninety is two standard deviations above the mean.' },
      { m: '34.13% · 13.59% · 2.14% · 0.13%', t: 'And on each side of the bell: between the mean and one standard deviation there\'s about thirty-four percent. Between one and two, thirteen and a half. Between two and three, two percent. And beyond three, almost nothing.' },
      { m: 'P(x > 190) = 2.14 + 0.13 = <b class="ok">2.27%</b>', t: 'So the percentage of people taller than one hundred ninety is the two outermost bands, two point two seven percent. The exam includes a graph with these percentages.' }
    ],
    gen: function (lv) {
      var mu = pick([50, 60, 70, 100, 150, 170, 500]), sg = pick([2, 4, 5, 8, 10, 15, 20]), k1 = nz(-3, 3), x1 = mu + k1 * sg;
      if (lv === 1) return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('What is the standard score of') + ' ' + x1 + '?', steps: [
        { show: M(x1 + ' − ' + mu), q: 'How far from the mean? ' + x1 + ' − ' + mu + ' = ?', a: x1 - mu, hint: 'The value minus the mean.' },
        { show: 'Z = ' + F(num(x1 - mu), sg), q: 'Z = ?', a: k1, hint: 'Divide by the standard deviation.' }], fin: 'Z = ' + num(k1) };
      if (lv === 2) {
        var up = Math.random() < .5, pct = up ? nArea(k1, 4) : nArea(-4, k1);
        return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('What percentage of values are ' + (up ? 'greater than ' : 'less than ') + x1 + '?'), steps: [
          { show: 'Z = ' + F(x1 + ' − ' + mu, sg), q: 'Z = ?', a: k1, hint: '(' + x1 + ' − ' + mu + ') ÷ ' + sg },
          { show: 'P(Z ' + (up ? '>' : '<') + ' ' + num(k1) + ')', q: 'Add the percentages of the relevant bands. What percentage?', a: pct, tol: 0.011, hint: 'The bands from the mean outward: 34.13, 13.59, 2.14, 0.13. Each side totals 50%.' }], fin: pct + '%' };
      }
      var k2; do { k2 = R(-3, 3); } while (k2 === k1); var lo = Math.min(k1, k2), hi = Math.max(k1, k2), xl = mu + lo * sg, xh = mu + hi * sg, pc = nArea(lo, hi), N = pick([200, 500, 1000]);
      return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Out of ' + N + ', how many have a value between ' + xl + ' For ' + xh + '?'), steps: [
        { show: 'Z₁ = ' + F(xl + ' − ' + mu, sg), q: 'Z of ' + xl + ' = ?', a: lo, hint: '(' + xl + ' − ' + mu + ') ÷ ' + sg },
        { show: 'Z₂ = ' + F(xh + ' − ' + mu, sg), q: 'Z of ' + xh + ' = ?', a: hi, hint: '(' + xh + ' − ' + mu + ') ÷ ' + sg },
        { show: 'P(' + num(lo) + ' < Z < ' + num(hi) + ')', q: 'What percentage is between the two values?', a: pc, tol: 0.011, hint: 'Add the bands between ' + num(lo) + ' For ' + num(hi) + ': 34.13 next to the middle, then 13.59, 2.14.' },
        { show: N + ' × ' + pc + '%', q: 'About how many people is that?', a: Math.round(N * pc / 100), tol: 1.01, hint: N + ' × ' + pc + ' ÷ 100, then round.' }], fin: '≈ ' + Math.round(N * pc / 100) };
    } });

  T.push({ id: 'handasit', em: '✖', name: 'Geometric sequence', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 6, 12, 24, ...', t: 'In a geometric sequence you multiply by the same number each time. Here you multiply by two.' },
      { m: 'a₁ = 3 &nbsp; q = ' + M('2'), t: 'The number you multiply by is called q, the common ratio. You find it by dividing a term by the one before it.' },
      { m: 'a<sub>n</sub> = a₁ · q<sup>' + M('n − 1') + '</sup>', t: 'The nth term: the first term times q to the power of n minus one. As in an arithmetic sequence, there are n minus one steps.' },
      { m: 'a₆ = 3 · 2⁵ = 3 · 32 = <b class="ok">96</b>', t: 'The sixth term: three times two to the power of five, thirty-two. Ninety-six.' },
      { m: 'S<sub>n</sub> = ' + F('a₁(q<sup>n</sup> − 1)', 'q − 1'), t: 'And the sum formula: the first term times q to the power of n minus one, divided by q minus one.' }
    ],
    gen: function (lv) {
      var a1 = nz(-5, 6), q = pick([2, 3, -2, 2, 3]), n = R(3, q === 3 || q === -3 ? 5 : 7), qn1 = Math.pow(q, n - 1);
      if (lv === 1) return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' · ' + p(q) + '<sup>' + M(n + ' − 1') + '</sup>', q: 'What is the exponent? ' + n + ' − 1 = ?', a: n - 1, hint: 'The term number minus one.' },
        { show: p(q) + '<sup>' + (n - 1) + '</sup>', q: p(q) + ' to the power of ' + (n - 1) + ' = ?', a: qn1, hint: q < 0 ? 'An even exponent gives a positive result, an odd one gives a negative result.' : 'Multiply ' + q + ' itself.' },
        { show: num(a1) + ' · ' + p(qn1), q: 'a' + n + ' = ?', a: a1 * qn1, hint: 'Multiplication.' }], fin: 'a<sub>' + n + '</sub> = ' + num(a1 * qn1) };
      if (lv === 2) {
        var k = R(3, 4), ak = a1 * Math.pow(q, k - 1);
        return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + k + '</sub> = ' + num(ak) + '<br>' + he('What is the common ratio q?'), steps: [
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + F(num(ak), num(a1)), q: 'q to the power of ' + (k - 1) + ' = ?', a: Math.pow(q, k - 1), hint: num(ak) + ' ÷ ' + p(a1) },
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + num(Math.pow(q, k - 1)), q: 'q = ?' + (k - 1 === 2 ? ' (if there are two options, enter the positive one)' : ''), a: k - 1 === 2 ? Math.abs(q) : q, hint: 'Which number to the power of ' + (k - 1) + ' gives ' + num(Math.pow(q, k - 1)) + '?' }], fin: 'q = ' + num(k - 1 === 2 ? Math.abs(q) : q) };
      }
      var qn = Math.pow(q, n), S = a1 * (qn - 1) / (q - 1);
      return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>' + he('Sum ' + n + ' terms?'), steps: [
        { show: p(q) + '<sup>' + n + '</sup>', q: p(q) + ' to the power of ' + n + ' = ?', a: qn, hint: 'Multiply ' + p(q) + ' by itself ' + n + ' times.' },
        { show: 'S = ' + F(num(a1) + '·(' + M(num(qn) + ' − 1') + ')', p(q) + ' − 1'), q: num(qn) + ' − 1 = ?', a: qn - 1, hint: 'Subtraction.' },
        { show: 'S = ' + F(num(a1 * (qn - 1)), num(q - 1)), q: 'S = ?', a: S, hint: num(a1) + ' × ' + p(qn - 1) + ' ÷ ' + p(q - 1) }], fin: 'S = ' + num(S) };
    } });

  T.push({ id: 'sinusim', em: '🔺', name: 'Law of sines, law of cosines, and triangle area', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'S = ½ · a · b · sin γ', t: 'The area of any triangle, not just a right triangle: half, times two sides, times the sine of the angle between them.' },
      { m: '½ · 6 · 8 · sin 30° = ½ · 48 · 0.5 = <b class="ok">12</b>', t: 'For example, sides six and eight with a thirty-degree angle between them. The sine of thirty is one half. The area: twelve.' },
      { m: 'c² = a² + b² − 2ab·cos γ', t: 'The law of cosines finds a third side when you know two sides and the angle between them. It\'s Pythagoras with a correction: minus two a b cosine gamma.' },
      { m: F('a', 'sin α') + ' = ' + F('b', 'sin β') + ' = 2R', t: 'And the law of sines: each side divided by the sine of the angle opposite it is always the same number. That\'s how you find a side if you know two angles and a side.' },
      { m: 'b = ' + F('a · sin β', 'sin α'), t: 'Rearrange: b equals a times sine beta, divided by sine alpha. Calculator in degree mode.' }
    ],
    gen: function (lv) {
      var a = R(4, 15), b = R(4, 15), g = R(25, 140);
      if (lv === 1) {
        var sg = r3(sinD(g)), area = 0.5 * a * b * sinD(g);
        return { ex: he('Sides ' + a + ' and ' + b + ', and the angle between them ' + g + '°. What is the area of the triangle?') + '<br>' + he('(one digit after the decimal point)'), steps: [
          { show: 'sin ' + g + '°', q: 'On the calculator: sin ' + g + '° ≈ ? (3 digits)', a: sg, tol: 0.0015, hint: 'Degree mode (DEG).' },
          { show: '½ · ' + a + ' · ' + b + ' · ' + sg, q: 'The area ≈ ?', a: r1(area), tol: 0.11, hint: a + ' × ' + b + ' ÷ 2 × ' + sg }], fin: 'S ≈ ' + r1(area) };
      }
      if (lv === 2) {
        var cg = r3(cosD(g)), c2 = a * a + b * b - 2 * a * b * cosD(g);
        return { ex: he('Sides ' + a + ' and ' + b + ', and the angle between them ' + g + '°. What is the length of the third side?') + '<br>' + he('(one digit after the decimal point)'), steps: [
          { show: M(a + '² + ' + b + '²'), q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '2·' + a + '·' + b + '·cos ' + g + '°', q: '2 × ' + a + ' × ' + b + ' × cos ' + g + '° ≈ ? (one digit)', a: r1(2 * a * b * cosD(g)), tol: Math.max(0.15, a * b * 0.003), hint: 'cos ' + g + '° ≈ ' + cg + '. If the angle is greater than 90°, you get a negative number.' },
          { show: 'c = √(' + (a * a + b * b) + ' − ' + p(r1(2 * a * b * cosD(g))) + ')', q: 'c ≈ ?', a: r1(Math.sqrt(c2)), tol: 0.15, hint: 'Subtract, then take the square root.' }], fin: 'c ≈ ' + r1(Math.sqrt(c2)) };
      }
      var al = R(30, 80), be = R(30, 150 - al), sa = r3(sinD(al)), sb = r3(sinD(be)), bb = a * sinD(be) / sinD(al);
      return { ex: he('In a triangle: a = ' + a + ', α = ' + al + '°, β = ' + be + '°. What is the length of b?') + '<br>' + he('(one digit after the decimal point)'), steps: [
        { show: 'sin ' + al + '°', q: 'sin ' + al + '° ≈ ? (3 digits)', a: sa, tol: 0.0015, hint: 'On the calculator, degree mode.' },
        { show: 'sin ' + be + '°', q: 'sin ' + be + '° ≈ ? (3 digits)', a: sb, tol: 0.0015, hint: 'On the calculator.' },
        { show: 'b = ' + F(a + ' · ' + sb, sa), q: 'b ≈ ?', a: r1(bb), tol: 0.11, hint: a + ' × ' + sb + ' ÷ ' + sa }], fin: 'b ≈ ' + r1(bb) };
    } });

  // ---------- סבב 6: השלמות ל-4 יח"ל ----------
  T.push({ id: 'tnua', em: '🚗', name: 'Motion and work problems', grade: '', bg: 1, q: ['35172'],
    lesson: [
      { m: 'd = v · t', t: 'Motion problems have one formula: distance equals speed times time. If one of the three is missing, you find it from the other two.' },
      { m: '240 ' + he('km') + ' ÷ 80 ' + he('km/h') + ' = <b class="ok">3</b> ' + he('Hours'), t: 'Two hundred forty kilometers at a speed of eighty: the time is distance divided by speed, three hours.' },
      { m: '🚗 → ← 🚙<br>v₁ + v₂', t: 'Two cars driving toward each other: the distance between them shrinks by the sum of their speeds. So you divide the distance by the sum.' },
      { m: '🚗 → 🚙 →<br>v₁ − v₂', t: 'And if one is chasing the other in the same direction, the distance shrinks by the difference of their speeds.' },
      { m: he('Work: ') + F(1, 3) + ' + ' + F(1, 6) + ' = ' + F(1, 2) + ' → <b class="ok">2</b> ' + he('Hours'), t: 'In work problems you calculate how much gets done in one hour. Someone who finishes in three hours does a third per hour. Someone who finishes in six does a sixth. Together they do half per hour, so they\'ll finish in two hours.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var v = pick([40, 50, 60, 80, 90, 100]), t = R(2, 6), d = v * t, dv = pick([10, 20]), t2 = d / (v + dv);
        if (Math.abs(t2 * 2 - Math.round(t2 * 2)) > 1e-9) return this.gen(1);
        return { ex: he('A car drove ' + d + ' km at ' + v + ' km/h. How long did it drive? And how long would it have driven at a speed higher by ' + dv + ' km/h?'), steps: [
          { show: 't = ' + F(d, v), q: 'The time in hours = ?', a: t, hint: 'Distance divided by speed.' },
          { show: 'v = ' + v + ' + ' + dv, q: 'What is the new speed?', a: v + dv, hint: 'Addition.' },
          { show: 't = ' + F(d, v + dv), q: 'The new time in hours = ? (halves are OK, e.g. 2.5)', a: t2, hint: d + ' ÷ ' + (v + dv) }], fin: t + ' → ' + t2 + ' ' + he('Hours') };
      }
      if (lv === 2) {
        var v1 = pick([40, 50, 60, 70, 80]), v2 = pick([30, 40, 50, 60, 90]), tt = pick([1.5, 2, 2.5, 3, 4]), D = (v1 + v2) * tt;
        return { ex: he('Two cars set out toward each other from two cities ' + D + ' km apart, at speeds of ' + v1 + ' and ' + v2 + ' km/h. When will they meet, and how far did the first one travel?'), steps: [
          { show: v1 + ' + ' + v2, q: 'By how much does the distance between them shrink each hour?', a: v1 + v2, hint: 'Driving toward each other: add the speeds.' },
          { show: 't = ' + F(D, v1 + v2), q: 'After how many hours will they meet?', a: tt, hint: D + ' ÷ ' + (v1 + v2) },
          { show: v1 + ' · ' + tt, q: 'How many km did the first one travel?', a: v1 * tt, hint: 'Speed times time.' }], fin: tt + ' ' + he('Hours') + ' · ' + v1 * tt + ' ' + he('km') };
      }
      var pr = pick([[3, 6], [4, 12], [6, 12], [2, 6], [4, 4], [10, 15], [12, 6], [20, 30], [6, 3], [5, 20], [12, 4]]), A = pr[0], B = pr[1], tot = A * B / (A + B), g = gcd(A + B, A * B);
      return { ex: he('Worker A finishes a job in ' + A + ' hours, and worker B in ' + B + ' hours. How many hours will it take them together?'), steps: [
        { show: F(1, A), q: 'What part of the job does worker A do in an hour? (fraction)', a: 1 / A, fr: [1, A], hint: 'One divided by ' + A + '.' },
        { show: F(1, B), q: 'And worker B? (fraction)', a: 1 / B, fr: [1, B], hint: 'One divided by ' + B + '.' },
        { show: F(1, A) + ' + ' + F(1, B), q: 'How much do they do together in an hour? (reduced fraction)', a: (A + B) / (A * B), fr: [(A + B) / g, A * B / g], hint: 'Common denominator ' + A * B / gcd(A, B) + '.' },
        { show: 't = 1 ÷ ' + F((A + B) / g, A * B / g), q: 'In how many hours will they finish? (flip the fraction)', a: tot, hint: 'If they do ' + (A + B) / g + '/' + A * B / g + ' per hour, the time is ' + A * B / g + '/' + (A + B) / g + '.' }], fin: tot + ' ' + he('Hours') };
    } });

  var BOX = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [2, 10, 11], [3, 4, 12]];
  T.push({ id: 'merchav', em: '📦', name: 'Trigonometry in space: the box', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M30 130 L150 130 L190 100 L70 100 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M30 130 L30 50 M150 130 L150 50 M190 100 L190 20 M70 100 L70 20 M30 50 L150 50 L190 20 L70 20 Z" fill="none" stroke="#86c5e6" stroke-width="2"/><line x1="30" y1="130" x2="190" y2="100" stroke="#7fd1a8" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="30" y1="130" x2="190" y2="20" stroke="#dcb769" stroke-width="3"/></svg>', t: 'A box is like a shoebox: length, width, and height. The green line is the diagonal of the base. The gold line is the diagonal of the box, from corner to corner through the air.' },
      { m: he('Base diagonal:') + ' √(a² + b²)', t: 'The base diagonal is the hypotenuse of a right triangle on the floor, so by Pythagoras: the square root of a squared plus b squared.' },
      { m: he('Box diagonal:') + ' √(a² + b² + c²)', t: 'And the box diagonal is the hypotenuse of an upright triangle: the base diagonal and the height. You get the square root of all three squares together.' },
      { m: '2 × 3 × 6 → √(4 + 9 + 36) = √49 = <b class="ok">7</b>', t: 'For example, a box two by three by six: four plus nine plus thirty-six, forty-nine. The square root is seven.' },
      { m: 'tan α = ' + F(he('Altitude'), he('Base diagonal')), t: 'And the angle between the box diagonal and the base: in the upright triangle, the height is the opposite side and the base diagonal is the adjacent side. So the tangent of the angle is the height divided by the base diagonal.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), k = R(1, 2), a = t[0] * k, b = t[1] * k;
        return { ex: he('The box\'s base is ' + a + ' on ' + b + '. What is the length of the base diagonal?'), steps: [
          { show: a + '² + ' + b + '²', q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '√' + (a * a + b * b), q: 'Base diagonal = ?', a: t[2] * k, hint: 'Square root.' }], fin: t[2] * k };
      }
      if (lv === 2) {
        var bx = pick(BOX), m = R(1, 2), s = bx.map(function (x) { return x * m; }).sort(function () { return Math.random() - .5; });
        var ab = s[0] * s[0] + s[1] * s[1], all = ab + s[2] * s[2];
        return { ex: he('A box ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' (height ' + s[2] + '). What is the length of the box diagonal?'), steps: [
          { show: s[0] + '² + ' + s[1] + '²', q: 'Base first: ' + s[0] + '² + ' + s[1] + '² = ?', a: ab, hint: 'The squares of the length and the width.' },
          { show: ab + ' + ' + s[2] + '²', q: 'Add the height squared. How much?', a: all, hint: ab + ' + ' + s[2] * s[2] },
          { show: '√' + all, q: 'Box diagonal = ?', a: Math.round(Math.sqrt(all)), hint: 'Square root of ' + all + '.' }], fin: Math.round(Math.sqrt(all)) };
      }
      var A = R(3, 12), B2 = R(3, 12), H = R(2, 15), dg = Math.sqrt(A * A + B2 * B2), tn = H / r1(dg), ang = Math.atan(H / dg) / DEG;
      return { ex: he('A box ' + A + ' × ' + B2 + ', height ' + H + '. What is the angle between the box diagonal and the base?') + '<br>' + he('(one digit after the decimal point)'), steps: [
        { show: 'd = √(' + A + '² + ' + B2 + '²)', q: 'Base diagonal ≈ ? (one digit)', a: r1(dg), tol: 0.051, hint: 'Square root of ' + (A * A + B2 * B2) + '.' },
        { show: 'tan α = ' + F(H, r1(dg)), q: 'tan α ≈ ? (3 digits)', a: r3(tn), tol: 0.004, hint: H + ' ÷ ' + r1(dg) },
        { show: 'α = tan⁻¹(' + r3(tn) + ')', q: 'α ≈ ? (degrees)', a: r1(ang), tol: 0.25, hint: 'On the calculator: Shift, then tan.' }], fin: 'α ≈ ' + r1(ang) + '°' };
    } });

  T.push({ id: 'rationalit', em: '🎢', name: 'Rational function: domain and asymptotes', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = ' + F('2x + 1', 'x − 3'), t: 'A rational function is a fraction of two expressions. The first thing to check: where the denominator equals zero, because you can\'t divide by zero.' },
      { m: 'x − 3 ≠ 0 → x ≠ <b class="ok">3</b>', t: 'The denominator equals zero when x equals three. So the domain is every x except three.' },
      { m: he('Vertical asymptote:') + ' x = 3', t: 'Near three the graph shoots up or down, and never touches. The line x equals three is called a vertical asymptote.' },
      { m: he('Horizontal asymptote:') + ' y = ' + F(2, 1) + ' = <b class="ok">2</b>', t: 'And when x gets very large, the graph approaches a horizontal line. When the powers in the numerator and denominator are equal, it\'s the coefficient of x in the numerator divided by the one in the denominator. Here, two.' },
      { m: he('x-intercepts:') + ' 2x + 1 = 0 → x = −' + F(1, 2), t: 'The x-intercept: a fraction equals zero only when the numerator is zero. Two x plus one equals zero, x equals negative one half.' }
    ],
    gen: function (lv) {
      var c = nz(-6, 6), a = lv === 1 ? 0 : nz(-4, 5), b = nz(-9, 9);
      if (a * c + b === 0) b++;
      var top = a ? lin(a, b) : num(b), den = lin(1, -c), ex = 'f(x) = ' + F(top, den);
      if (lv === 1) return { ex: ex + '<br>' + he('Which x is not in the domain?'), steps: [
        { show: den + ' = 0', q: 'When does the denominator equal zero? x = ?', a: c, hint: 'Solve ' + den + ' = 0.' }], fin: 'x ≠ ' + num(c) };
      var st = [
        { show: den + ' = 0', q: 'The vertical asymptote: x = ?', a: c, hint: 'Where the denominator equals zero.' },
        { show: 'y = ' + F(num(a), 1), q: 'The horizontal asymptote: y = ?', a: a, hint: 'The coefficient of x in the numerator divided by the coefficient of x in the denominator (1).' }];
      if (lv === 3) {
        st.push({ show: lin(a, b) + ' = 0', q: 'x-intercept: x = ? (a fraction is OK)', a: -b / a, hint: 'The numerator equals zero. x = ' + num(-b) + ' ÷ ' + p(a) + '.' });
        st.push({ show: 'f(0) = ' + F(num(b), num(-c)), q: 'y-intercept: f(0) = ? (a fraction is OK)', a: b / -c, hint: 'Substitute 0: ' + num(b) + ' ÷ ' + p(-c) + '.' });
      }
      return { ex: ex + '<br>' + he(lv === 2 ? 'What are the asymptotes?' : 'Asymptotes and intercepts with the axes'), steps: st, fin: 'x = ' + num(c) + ' · y = ' + num(a) };
    } });

  T.push({ id: 'shoresh-f', em: '🌱', name: 'Square root function: domain and derivative', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = √(2x − 6)', t: 'In a square root function, what\'s inside the root can\'t be negative.' },
      { m: '2x − 6 ≥ 0 → x ≥ <b class="ok">3</b>', t: 'So the domain is: two x minus six is greater than or equal to zero. x is greater than or equal to three.' },
      { m: '(√u)′ = ' + F('u′', '2√u'), t: 'The derivative of a square root: the derivative of what\'s inside, divided by twice the root.' },
      { m: 'f′(x) = ' + F(2, '2√(2x − 6)') + ' = ' + F(1, '√(2x − 6)'), t: 'Here the derivative of what\'s inside is two. Two divided by twice the root: one divided by the root.' },
      { m: 'f′(5) = ' + F(1, '√4') + ' = <b class="ok">½</b>', t: 'And at x equals five: inside you get four, the root is two, and the derivative is one half.' }
    ],
    gen: function (lv) {
      var a = R(1, 5), x0 = R(-6, 4), b = -a * x0;
      var ex = 'f(x) = √(' + lin(a, b) + ')';
      if (lv === 1) return { ex: ex + '<br>' + he('What is the domain?'), steps: [
        { show: lin(a, b) + ' ≥ 0', q: 'x ≥ ?', a: x0, hint: 'Solve ' + lin(a, b) + ' = 0.' }], fin: 'x ≥ ' + num(x0) };
      var r = R(1, 6), xp = x0 + 0, inside = r * r; // מחפשים x שבו בפנים ריבוע שלם
      var xv = (inside - b) / a; if (!Number.isInteger(xv)) { a = 1; b = -x0; ex = 'f(x) = √(' + lin(1, b) + ')'; xv = inside - b; }
      if (lv === 2) return { ex: ex + '<br>f(' + num(xv) + ') = ?', steps: [
        { show: lin(a, b).replace('x', '·' + p(xv)).replace(/^·/, ''), q: 'What do you get inside the root?', a: inside, hint: 'Substitute ' + num(xv) + ' in place of x.' },
        { show: '√' + inside, q: 'f(' + num(xv) + ') = ?', a: r, hint: 'Square root.' }], fin: 'f(' + num(xv) + ') = ' + r };
      return { ex: ex + '<br>f′(' + num(xv) + ') = ?', steps: [
        { show: 'f′(x) = ' + F(M(String(a)), '2√(' + lin(a, b) + ')'), q: 'What is the derivative of what\'s inside the root?', a: a, hint: 'The derivative of ' + lin(a, b) + '.' },
        { show: '√(' + lin(a, b) + ') , x = ' + num(xv), q: 'What is the value of the root when x = ' + num(xv) + '?', a: r, hint: 'Inside you get ' + inside + '.' },
        { show: "f′(" + num(xv) + ') = ' + F(a, '2·' + r), q: 'f′(' + num(xv) + ') = ? (a fraction is OK)', a: a / (2 * r), hint: a + ' ÷ ' + (2 * r) }], fin: "f′ = " + fracVal(a, 2 * r) };
    } });

  T.push({ id: 'etz', em: '🌳', name: 'Probability: tree diagrams and conditional probability', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: 'P(A ' + he('and also') + ' B) = P(A) · P(B)', t: 'When two things happen one after the other, with neither affecting the other, the chance that both happen is the product of their probabilities.' },
      { m: '<svg viewBox="0 0 220 130" class="mx-svg" aria-hidden="true"><g stroke="#86c5e6" stroke-width="2" fill="none"><path d="M20 65 L90 30 M20 65 L90 100 M100 30 L170 12 M100 30 L170 48 M100 100 L170 82 M100 100 L170 118"/></g><g fill="#eef1f8" font-size="11"><text x="40" y="38">0.6</text><text x="40" y="100">0.4</text><text x="125" y="14">0.5</text><text x="125" y="52">0.5</text><text x="125" y="86">0.25</text><text x="125" y="124">0.75</text><text x="92" y="26">A</text><text x="92" y="114">A′</text><text x="174" y="16">B</text><text x="174" y="86">B</text></g></svg>', t: 'In a tree diagram, each branch shows a probability. To calculate a path, multiply along the branches. To combine several paths, add them.' },
      { m: 'P(B) = 0.6·0.5 + 0.4·0.25 = 0.3 + 0.1 = <b class="ok">0.4</b>', t: 'Here two paths lead to B: through A, zero point six times one half, and through not A, zero point four times one quarter. Together, zero point four.' },
      { m: 'P(A | B) = ' + F('P(A ∩ B)', 'P(B)') + ' = ' + F('0.3', '0.4') + ' = <b class="ok">0.75</b>', t: 'Conditional probability: if we know B happened, what\'s the chance it was through A? The path of A and B, divided by all of B. Three quarters.' },
      { m: he('Without replacement:') + ' ' + F(3, 5) + ' · ' + F(2, 4), t: 'And when drawing without replacement, there\'s one ball fewer at the second stage. So the probabilities change.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var p1 = R(1, 9) / 10, p2 = R(1, 9) / 10;
        return { ex: he('The chance of rain on Sunday is ' + p1 + ', and on Monday ' + p2 + ' (independent). What is the chance that both days will have no rain?'), steps: [
          { show: '1 − ' + p1, q: 'The chance that it won\'t rain on Sunday?', a: r2(1 - p1), hint: 'One minus the chance of rain.' },
          { show: '1 − ' + p2, q: 'And on Monday?', a: r2(1 - p2), hint: 'One minus.' },
          { show: r2(1 - p1) + ' · ' + r2(1 - p2), q: 'Both without rain = ?', a: r2((1 - p1) * (1 - p2)), hint: 'Multiply along the branches.' }], fin: r2((1 - p1) * (1 - p2)) };
      }
      if (lv === 2) {
        var rd = R(2, 6), bl = R(2, 6), n = rd + bl, g = gcd(rd * (rd - 1), n * (n - 1));
        return { ex: he('A bag has ' + rd + ' red balls and ' + bl + ' blue balls. Two are drawn without replacement. What is the chance that both are red?'), steps: [
          { show: F(rd, n), q: 'The chance that the first is red? (fraction)', a: rd / n, fr: [rd / gcd(rd, n), n / gcd(rd, n)], hint: rd + ' of ' + n + '.' },
          { show: F(rd - 1, n - 1), q: 'If the first is red, the chance that the second is also red? (fraction)', a: (rd - 1) / (n - 1), fr: [(rd - 1) / gcd(rd - 1, n - 1), (n - 1) / gcd(rd - 1, n - 1)], hint: 'Time left: ' + (rd - 1) + ' red out of ' + (n - 1) + '.' },
          { show: F(rd, n) + ' · ' + F(rd - 1, n - 1), q: 'Both red = ? (reduced fraction)', a: rd * (rd - 1) / (n * (n - 1)), fr: [rd * (rd - 1) / g, n * (n - 1) / g], hint: 'Numerator times numerator, denominator times denominator.' }], fin: fracVal(rd * (rd - 1), n * (n - 1)) };
      }
      var pA = pick([0.2, 0.4, 0.5, 0.6, 0.8]), pBA = pick([0.25, 0.5, 0.75, 0.1, 0.9]), pBn = pick([0.25, 0.5, 0.1, 0.2]);
      var ab = r3(pA * pBA), nb = r3((1 - pA) * pBn), pb = r3(ab + nb), cond = ab / pb;
      return { ex: he('On ' + Math.round(pA * 100) + '% of days there is a test. On a day with a test the chance of being late is ' + pBA + ', and on a day without a test ' + pBn + '. A student is seen arriving late. What is the chance there was a test?'), steps: [
        { show: pA + ' · ' + pBA, q: 'Test and also late = ?', a: ab, tol: 0.0006, hint: 'Multiply along the branch.' },
        { show: r2(1 - pA) + ' · ' + pBn, q: 'No test and also late = ?', a: nb, tol: 0.0006, hint: 'The second branch: ' + r2(1 - pA) + ' times ' + pBn + '.' },
        { show: ab + ' + ' + nb, q: 'The total chance of being late?', a: pb, tol: 0.0006, hint: 'Add the two paths.' },
        { show: F(ab, pb), q: 'The chance there was a test, given that the student was late? (2 digits)', a: r2(cond), tol: 0.0051, hint: ab + ' ÷ ' + pb }], fin: '≈ ' + r2(cond) };
    } });

  T.push({ id: 'trig-nigzeret', em: '〰️', name: 'Derivative of sin and cos', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(sin x)′ = cos x<br>(cos x)′ = −sin x', t: 'Two rules to remember: the derivative of sine is cosine. The derivative of cosine is minus sine.' },
      { m: '(sin ' + M('3') + 'x)′ = ' + M('3') + 'cos 3x', t: 'When there\'s a number inside the parentheses, it comes out and multiplies. That\'s the chain rule.' },
      { m: '(5cos 2x)′ = 5 · (−2 sin 2x) = <b class="ok">−10 sin 2x</b>', t: 'Five cosine two x: the cosine becomes minus sine, the two comes out. Five times negative two, negative ten.' },
      { m: 'sin 0 = 0 &nbsp; cos 0 = 1', t: 'And it\'s worth remembering: at zero, sine is zero and cosine is one. That makes substituting easy.' }
    ],
    gen: function (lv) {
      var a = nz(-6, 6), b = R(2, 6), fa = function (k) { return (k === 1 ? '' : k === -1 ? '−' : num(k)); };
      if (lv === 1) return { ex: 'f(x) = ' + fa(a) + 'sin ' + b + 'x<br>f′(x) = ?·cos ' + b + 'x', steps: [
        { show: p(a) + '·' + M(b) + '·cos ' + b + 'x', q: 'What is the coefficient in front of cos ' + b + 'x?', a: a * b, hint: num(a) + ' × ' + b }], fin: "f′(x) = " + fa(a * b) + 'cos ' + b + 'x' };
      if (lv === 2) return { ex: 'f(x) = ' + fa(a) + 'cos ' + b + 'x<br>f′(x) = ?·sin ' + b + 'x', steps: [
        { show: p(a) + '·(−' + b + ' sin ' + b + 'x)', q: 'What is the coefficient in front of sin ' + b + 'x? (watch the minus sign)', a: -a * b, hint: 'The derivative of cos is minus sin. ' + num(a) + ' × (−' + b + ')' }], fin: "f′(x) = " + fa(-a * b) + 'sin ' + b + 'x' };
      var c = nz(-6, 6);
      return { ex: 'f(x) = ' + fa(a) + 'sin x ' + (c < 0 ? '− ' : '+ ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'cos x<br>f′(0) = ?', steps: [
        { show: "f′(x) = " + fa(a) + 'cos x ' + M((c < 0 ? '+ ' : '− ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'sin x'), q: 'In the derivative: what is the coefficient in front of cos x?', a: a, hint: 'The derivative of sin is cos, and the coefficient stays.' },
        { show: "f′(0) = " + num(a) + '·cos 0 − ' + p(c) + '·sin 0', q: 'Substitute 0 (cos 0 = 1, sin 0 = 0). f′(0) = ?', a: a, hint: 'The sin term disappears.' }], fin: "f′(0) = " + num(a) };
    } });

  // ---------- סבב 7: 5 יח"ל ----------
  function vec(v) { return '(' + v.map(num).join(', ') + ')'; }
  T.push({ id: 'vektor', em: '➡️', name: 'Vectors', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'u = (2, 3, 6)', t: 'A vector is an arrow: it has a direction and a length. In space it\'s written with three numbers: how far you move in the x, y, and z directions.' },
      { m: '(1, 2, 3) + (4, 0, −1) = (5, 2, 2)', t: 'Adding vectors: add each component separately. One plus four, two plus zero, three plus negative one.' },
      { m: '|u| = √(2² + 3² + 6²) = √49 = <b class="ok">7</b>', t: 'The length of a vector is Pythagoras in three dimensions: the square root of the sum of the squares. Here it\'s seven.' },
      { m: 'u · v = x₁x₂ + y₁y₂ + z₁z₂', t: 'Dot product: multiply component by component and add. You get a number, not a vector.' },
      { m: 'u · v = 0 → u ⊥ v', t: 'If the dot product is zero, the vectors are perpendicular to each other.' },
      { m: 'cos θ = ' + F('u · v', '|u| · |v|'), t: 'And the angle between two vectors: the dot product divided by the product of the lengths. That\'s the cosine of the angle.' }
    ],
    gen: function (lv) {
      function rv() { return [R(-6, 6), R(-6, 6), R(-6, 6)]; }
      if (lv === 1) {
        var u = rv(), v = rv(), s = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
        return { ex: 'u = ' + vec(u) + ', v = ' + vec(v) + '<br>u + v = ?', steps: ['x', 'y', 'z'].map(function (c, i) { return { show: M(num(u[i]) + ' + ' + p(v[i])), q: 'The ' + c + ' component of the sum?', a: s[i], hint: 'Add the components along ' + c + '.' }; }), fin: vec(s) };
      }
      function bv() { var b = pick(BOX).slice(), m = R(1, 2); b = b.map(function (x) { return x * m * (Math.random() < .5 ? -1 : 1); }); return b.sort(function () { return Math.random() - .5; }); }
      if (lv === 2) {
        var w = bv(), sq = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        return { ex: 'u = ' + vec(w) + '<br>|u| = ?', steps: [
          { show: M(p(w[0]) + '² + ' + p(w[1]) + '² + ' + p(w[2]) + '²'), q: 'Sum of the squares = ?', a: sq, hint: (w[0] * w[0]) + ' + ' + (w[1] * w[1]) + ' + ' + (w[2] * w[2]) },
          { show: '√' + sq, q: '|u| = ?', a: Math.round(Math.sqrt(sq)), hint: 'Square root.' }], fin: '|u| = ' + Math.round(Math.sqrt(sq)) };
      }
      var a = bv(), b = bv(), dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], la = Math.round(Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])), lb = Math.round(Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2])), cs = dot / (la * lb), ang = Math.acos(cs) / DEG;
      return { ex: 'u = ' + vec(a) + ', v = ' + vec(b) + '<br>' + he('What is the angle between the vectors? (one digit)'), steps: [
        { show: 'u · v = ' + M(p(a[0]) + '·' + p(b[0]) + ' + ' + p(a[1]) + '·' + p(b[1]) + ' + ' + p(a[2]) + '·' + p(b[2])), q: 'u · v = ?', a: dot, hint: 'Multiply component by component and add.' },
        { show: '|u| = √(' + p(a[0]) + '² + ' + p(a[1]) + '² + ' + p(a[2]) + '²)', q: '|u| = ?', a: la, hint: 'Square root of the sum of the squares.' },
        { show: '|v| = √(' + p(b[0]) + '² + ' + p(b[1]) + '² + ' + p(b[2]) + '²)', q: '|v| = ?', a: lb, hint: 'Square root of the sum of the squares.' },
        { show: 'cos θ = ' + F(num(dot), la + '·' + lb), q: 'cos θ ≈ ? (3 digits)', a: r3(cs), tol: 0.0015, hint: num(dot) + ' ÷ ' + la * lb },
        { show: 'θ = cos⁻¹(' + r3(cs) + ')', q: 'θ ≈ ? (degrees)', a: r1(ang), tol: 0.3, hint: 'On the calculator: Shift, then cos.' }], fin: 'θ ≈ ' + r1(ang) + '°' };
    } });

  function cx(a, b) { return (a || !b ? num(a) : '') + (b ? (a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : ''); }
  T.push({ id: 'merukav', em: '🌀', name: 'Complex numbers', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'i² = −1', t: 'No ordinary number gives negative one when squared. So a new number was invented, i, whose square equals negative one.' },
      { m: 'z = ' + M('3') + ' + ' + M('4') + 'i', t: 'A complex number is a real part plus an imaginary part. Here three is the real part, and four is the imaginary part.' },
      { m: '(3 + 4i) + (1 − 2i) = 4 + 2i', t: 'In addition, add real to real and imaginary to imaginary.' },
      { m: '(2 + i)(3 + 4i) = 6 + 8i + 3i + 4' + M('i²') + '<br>= 6 − 4 + 11i = <b class="ok">2 + 11i</b>', t: 'When multiplying, open the parentheses as usual, and at the end remember that i squared is minus one. Four i squared becomes minus four.' },
      { m: '|3 + 4i| = √(3² + 4²) = <b class="ok">5</b>', t: 'The absolute value is the distance from the origin: the square root of the sum of the squares. Just like Pythagoras.' },
      { m: 'z̄ = 3 − 4i', t: 'And the conjugate: flip the sign of the imaginary part. A number times its conjugate always gives a real number.' }
    ],
    gen: function (lv) {
      var a = R(-7, 7), b = nz(-7, 7), c = R(-7, 7), d = nz(-7, 7);
      if (lv === 1) {
        var minus = Math.random() < .4, re = minus ? a - c : a + c, im = minus ? b - d : b + d;
        return { ex: '(' + cx(a, b) + ')' + (minus ? ' − ' : ' + ') + '(' + cx(c, d) + ')', steps: [
          { show: M(num(a) + (minus ? ' − ' : ' + ') + p(c)), q: 'Real part = ?', a: re, hint: 'Only the numbers without i.' },
          { show: M('(' + num(b) + (minus ? ' − ' : ' + ') + p(d) + ')i'), q: 'Imaginary part (the coefficient of i) = ?', a: im, hint: 'Only the coefficients of i.' }], fin: cx(re, im) };
      }
      if (lv === 2) return { ex: '(' + cx(a, b) + ')(' + cx(c, d) + ')', steps: [
        { show: M(num(a) + '·' + p(c)) + ' + ' + p(b) + 'i·' + p(d) + 'i', q: 'First: ' + num(a) + ' × ' + p(c) + ' = ?', a: a * c, hint: 'Real times real.' },
        { show: p(b) + '·' + p(d) + '·' + M('i²'), q: p(b) + 'i × ' + p(d) + 'i = ? (remember that i² = −1, write a real number)', a: -b * d, hint: p(b) + ' × ' + p(d) + ' = ' + b * d + ', and then times minus one.' },
        { show: M(num(a * c) + ' + ' + p(-b * d)), q: 'Real part of the result = ?', a: a * c - b * d, hint: 'Add the two real numbers.' },
        { show: '(' + M(num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c)) + ')i', q: 'Imaginary part = ?', a: a * d + b * c, hint: 'The terms with a single i: ' + num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c) + '.' }], fin: cx(a * c - b * d, a * d + b * c) };
      var t = pick(TRIPLES), k = R(1, 2), x = t[0] * k * (Math.random() < .5 ? -1 : 1), y = t[1] * k * (Math.random() < .5 ? -1 : 1);
      return { ex: 'z = ' + cx(x, y) + '<br>|z| = ? &nbsp; z · z̄ = ?', steps: [
        { show: 'z̄ = ' + cx(x, -y), q: 'What is the coefficient of i in the conjugate z̄?', a: -y, hint: 'Flip the sign of the imaginary part.' },
        { show: p(x) + '² + ' + p(y) + '²', q: 'z · z̄ = ' + p(x) + '² + ' + p(y) + '² = ?', a: x * x + y * y, hint: 'A number times its conjugate: the sum of the squares.' },
        { show: '|z| = √' + (x * x + y * y), q: '|z| = ?', a: t[2] * k, hint: 'Square root.' }], fin: '|z| = ' + t[2] * k + ' · z·z̄ = ' + (x * x + y * y) };
    } });

  T.push({ id: 'logaritm', em: '🔍', name: 'Logarithms and exponential equations', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'log₂ 8 = ?', t: 'A logarithm asks a question: to what power must the base be raised to get the number?' },
      { m: '2<sup>' + M('3') + '</sup> = 8 → log₂ 8 = <b class="ok">3</b>', t: 'Two to the power of three is eight. So the base-two logarithm of eight is three.' },
      { m: 'log(a·b) = log a + log b<br>log(a<sup>n</sup>) = n·log a', t: 'Two important rules: the logarithm of a product is the sum of the logarithms. And for the logarithm of a power, the exponent comes out front and multiplies.' },
      { m: '3<sup>x + 1</sup> = 81 = 3<sup>' + M('4') + '</sup> → x + 1 = 4 → x = <b class="ok">3</b>', t: 'An exponential equation: write both sides with the same base. Eighty-one is three to the power of four. So the exponents are equal, and x equals three.' },
      { m: '2<sup>x</sup> = 20 → x = ' + F('ln 20', 'ln 2') + ' ≈ <b class="ok">4.32</b>', t: 'And when there\'s no common base, use a calculator: x equals the logarithm of twenty divided by the logarithm of two.' }
    ],
    gen: function (lv) {
      var b = pick([2, 3, 5, 10]), k = R(1, b === 10 ? 5 : b === 2 ? 7 : 4), N = Math.pow(b, k);
      if (lv === 1) return { ex: 'log<sub>' + b + '</sub> ' + N + ' = ?', steps: [
        { show: b + '<sup>?</sup> = ' + N, q: b + ' to what power gives ' + N + '?', a: k, hint: 'Multiply ' + b + ' by itself and count how many times.' }], fin: k };
      if (lv === 2) {
        var c = nz(-3, 3);
        return { ex: b + '<sup>' + lin(1, c) + '</sup> = ' + N, steps: [
          { show: N + ' = ' + b + '<sup>?</sup>', q: 'Write ' + N + ' as a power of ' + b + '. What is the exponent?', a: k, hint: b + ' to what power gives ' + N + '?' },
          { show: lin(1, c) + ' = ' + k, q: 'The exponents are equal. x = ?', a: k - c, hint: k + (c < 0 ? ' + ' + (-c) : ' − ' + c) }], fin: 'x = ' + num(k - c) };
      }
      var A = R(2, 6), base = pick([2, 3, 1.5, 1.1]), N2 = R(20, 200), rhs = N2 / A, x = Math.log(rhs) / Math.log(base);
      return { ex: A + ' · ' + base + '<sup>x</sup> = ' + N2 + '<br>' + he('(2 decimal places)'), steps: [
        { show: base + '<sup>x</sup> = ' + F(N2, A), q: 'Divide by ' + A + '. ' + base + '^x = ? (2 decimals)', a: r2(rhs), tol: 0.006, hint: N2 + ' ÷ ' + A },
        { show: 'x = ' + F('ln ' + r2(rhs), 'ln ' + base), q: 'x ≈ ?', a: r2(x), tol: 0.02, hint: 'On a calculator: ln(' + r2(rhs) + ') ÷ ln(' + base + ').' }], fin: 'x ≈ ' + r2(x) };
    } });

  T.push({ id: 'exp-ln', em: '🧪', name: 'The derivative of e and ln', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'e ≈ 2.718', t: 'e is a special number, about two point seven. The function e to the x is the only one whose derivative equals itself.' },
      { m: '(e<sup>x</sup>)′ = e<sup>x</sup> &nbsp; (e<sup>' + M('3') + 'x</sup>)′ = ' + M('3') + 'e<sup>3x</sup>', t: 'The derivative of e to the x is e to the x. And if there\'s a number in the exponent, it comes out front and multiplies.' },
      { m: '(ln x)′ = ' + F(1, 'x') + ' &nbsp; (ln(' + M('2') + 'x + 1))′ = ' + F(M('2'), '2x + 1'), t: 'The derivative of ln x is one over x. And if there\'s an expression inside, its derivative goes up to the numerator.' },
      { m: 'ln(u): u > 0', t: 'And be careful: ln is defined only for positive numbers. So the domain is where the expression inside is positive.' },
      { m: 'f(x) = e<sup>x</sup> − 5x<br>f′ = e<sup>x</sup> − 5 = 0 → x = ln 5', t: 'Extremum point: set the derivative equal to zero. e to the x equals five, so x equals ln five.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = nz(-6, 6), a = nz(-5, 5), ea = 'e<sup>' + (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x</sup>';
        return { ex: 'f(x) = ' + (k === 1 ? '' : k === -1 ? '−' : num(k)) + ea + '<br>f′(x) = ?·' + ea, steps: [
          { show: p(k) + '·' + M(p(a)) + '·' + ea, q: 'What is the coefficient in front of ' + ea.replace(/<[^>]+>/g, '') + '?', a: k * a, hint: num(k) + ' × ' + p(a) }], fin: "f′(x) = " + (k * a === 1 ? '' : k * a === -1 ? '−' : num(k * a)) + ea };
      }
      if (lv === 2) {
        var A = R(1, 5), x0 = R(-6, 4), B = -A * x0, x1 = x0 + R(1, 5), den = A * x1 + B;
        return { ex: 'f(x) = ln(' + lin(A, B) + ')<br>' + he('What is the domain? And ') + "f′(" + num(x1) + ') = ?', steps: [
          { show: lin(A, B) + ' > 0', q: 'The domain: x > ?', a: x0, hint: 'Solve ' + lin(A, B) + ' = 0.' },
          { show: "f′(x) = " + F(A, lin(A, B)), q: "f′(" + num(x1) + ') = ? (a fraction is OK)', a: A / den, hint: A + ' ÷ (' + lin(A, B).replace('x', '·' + p(x1)).replace(/^·/, '') + ') = ' + A + ' ÷ ' + den }], fin: 'x > ' + num(x0) + ' · ' + "f′ = " + fracVal(A, den) };
      }
      var K = R(2, 9), xm = Math.log(K), fm = K - K * xm;
      return { ex: 'f(x) = e<sup>x</sup> − ' + K + 'x<br>' + he('What is the extremum point? (2 decimals)'), steps: [
        { show: "f′(x) = e<sup>x</sup> − " + M(K), q: 'The derivative is e^x minus a number. Which number?', a: K, hint: 'The derivative of ' + K + 'x is ' + K + '.' },
        { show: 'e<sup>x</sup> = ' + K + ' → x = ln ' + K, q: 'x ≈ ? (2 decimals)', a: r2(xm), tol: 0.006, hint: 'On a calculator: ln ' + K + '.' },
        { show: 'f(ln ' + K + ') = ' + K + ' − ' + K + '·ln ' + K, q: 'y ≈ ? (2 decimals)', a: r2(fm), tol: 0.03, hint: 'e to the power of ln ' + K + ' is exactly ' + K + '. So y = ' + K + ' − ' + K + ' × ' + r2(xm) + '.' }], fin: '(' + r2(xm) + ', ' + r2(fm) + ') ' + he('Minimum') };
    } });

  T.push({ id: 'piramida', em: '⛺', name: 'Pyramid: edge, height and angles', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L150 140 L190 110 L70 110 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M110 20 L30 140 M110 20 L150 140 M110 20 L190 110 M110 20 L70 110" stroke="#86c5e6" stroke-width="2" fill="none"/><line x1="110" y1="20" x2="110" y2="125" stroke="#dcb769" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="110" y1="125" x2="150" y2="140" stroke="#7fd1a8" stroke-width="2"/><line x1="110" y1="125" x2="90" y2="140" stroke="#ecca83" stroke-width="2"/></svg>', t: 'A right pyramid with a square base. The golden dashed line is the height: from the apex straight down to the center of the base.' },
      { m: he('Half the base diagonal:') + ' ' + F('a√2', 2), t: 'The center of the base is at the middle of the diagonal. A square\'s diagonal is the side times root two, so half of it is the side times root two divided by two.' },
      { m: he('Lateral edge:') + ' √(H² + (' + F('a√2', 2) + ')²)', t: 'The lateral edge, from the apex to a corner, is the hypotenuse of a triangle made with the height and half the diagonal.' },
      { m: 'tan α = ' + F('H', F('a√2', 2)), t: 'The angle between a lateral edge and the base: the height divided by half the diagonal.' },
      { m: 'tan β = ' + F('H', F('a', 2)), t: 'And the angle between a lateral face and the base: the height divided by half the side, because from the middle of a side to the center is half a side.' },
      { m: 'V = ' + F('a² · H', 3), t: 'And the volume: the base area times the height, divided by three.' }
    ],
    gen: function (lv) {
      var a = 2 * R(2, 8), H = R(3, 15);
      if (lv === 1) {
        var tb = H / (a / 2), ang = Math.atan(tb) / DEG;
        return { ex: he('Square pyramid: base side ' + a + ', height ' + H + '. What is the angle between a lateral face and the base? (1 decimal)'), steps: [
          { show: F(a, 2), q: 'Half the side = ?', a: a / 2, hint: a + ' ÷ 2' },
          { show: 'tan β = ' + F(H, a / 2), q: 'tan β ≈ ? (3 decimals)', a: r3(tb), tol: 0.0015, hint: H + ' ÷ ' + a / 2 },
          { show: 'β = tan⁻¹(' + r3(tb) + ')', q: 'β ≈ ? (degrees)', a: r1(ang), tol: 0.2, hint: 'On the calculator: Shift, then tan.' }], fin: 'β ≈ ' + r1(ang) + '°' };
      }
      var hd = a * Math.SQRT2 / 2;
      if (lv === 2) {
        var edge = Math.sqrt(H * H + r1(hd) * r1(hd));
        return { ex: he('Square pyramid: base side ' + a + ', height ' + H + '. What is the length of the lateral edge? (1 decimal)'), steps: [
          { show: F(a + '√2', 2), q: 'Half the base diagonal ≈ ? (1 decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
          { show: '√(' + H + '² + ' + r1(hd) + '²)', q: 'Lateral edge ≈ ?', a: r1(edge), tol: 0.11, hint: (H * H) + ' + ' + r2(r1(hd) * r1(hd)) + ', then take the square root.' }], fin: '≈ ' + r1(edge) };
      }
      var Hh = 3 * R(1, 5), V = a * a * Hh / 3, ta = Hh / r1(hd), angA = Math.atan(Hh / hd) / DEG;
      return { ex: he('Square pyramid: side ' + a + ', height ' + Hh + '. What is the volume, and what is the angle between a lateral edge and the base?'), steps: [
        { show: 'V = ' + F(a + '² · ' + Hh, 3), q: 'Volume = ?', a: V, hint: a * a + ' × ' + Hh + ' ÷ 3' },
        { show: F(a + '√2', 2), q: 'Half the base diagonal ≈ ? (1 decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
        { show: 'tan α = ' + F(Hh, r1(hd)), q: 'tan α ≈ ? (3 digits)', a: r3(ta), tol: 0.004, hint: Hh + ' ÷ ' + r1(hd) },
        { show: 'α = tan⁻¹(' + r3(ta) + ')', q: 'α ≈ ? (degrees)', a: r1(angA), tol: 0.3, hint: 'On the calculator: Shift, then tan.' }], fin: 'V = ' + V + ' · α ≈ ' + r1(angA) + '°' };
    } });

  // השיוך לשאלונים (q) נקבע לפי השאלונים של תשפ"ז, ישירות בכל נושא

  // ---------- סבב 8: גאומטריה במישור ונושאים שנשארו ----------
  var CIRC = '<svg viewBox="0 0 200 180" class="mx-svg" aria-hidden="true"><circle cx="100" cy="95" r="70" fill="none" stroke="#86c5e6" stroke-width="2"/><circle cx="100" cy="95" r="3" fill="#eef1f8"/><path d="M45 52 L100 95 L155 52" fill="none" stroke="#dcb769" stroke-width="2.5"/><path d="M45 52 L100 165 L155 52" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><text x="92" y="86" fill="#dcb769" font-size="13">2α</text><text x="94" y="150" fill="#7fd1a8" font-size="13">α</text><text x="104" y="102" fill="#a1abc2" font-size="10">O</text></svg>';
  T.push({ id: 'dimyon', em: '🪞', name: 'Similar Triangles', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: '△ABC ∼ △DEF', t: 'Two triangles are similar if they have the same angles. Then they\'re the same shape in different sizes, like an enlarged picture.' },
      { m: F('DE', 'AB') + ' = ' + F('EF', 'BC') + ' = ' + F('DF', 'AC') + ' = ' + M('k'), t: 'In similar triangles, all corresponding sides are in the same ratio. This ratio is called the similarity ratio, k.' },
      { m: 'AB = 4, DE = 10 → k = 2.5<br>BC = 6 → EF = 6 · 2.5 = <b class="ok">15</b>', t: 'If a side of four became ten, the ratio is two and a half. So a side of six becomes fifteen.' },
      { m: he('Ratio of areas') + ' = k²', t: 'And be careful: the area grows by the similarity ratio squared. If the sides doubled, the area is four times as large.' },
      { m: 'DE ∥ BC → ' + F('AD', 'AB') + ' = ' + F('DE', 'BC'), t: 'An important case: a line parallel to a side inside a triangle creates a small triangle similar to the big one. This is the extended Thales theorem.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), m = R(1, 3), k = pick([2, 3, 1.5, 2.5, 4]), s1 = t[0] * m * 2, s2 = t[1] * m * 2;
        return { ex: he('△ABC ∼ △DEF. ‏AB = ' + s1 + ', ‏BC = ' + s2 + ', ‏DE = ' + s1 * k + '. What is EF?'), steps: [
          { show: 'k = ' + F(s1 * k, s1), q: 'Similarity ratio k = ?', a: k, hint: s1 * k + ' ÷ ' + s1 },
          { show: 'EF = ' + s2 + ' · ' + k, q: 'EF = ?', a: s2 * k, hint: 'The corresponding side times k.' }], fin: 'EF = ' + s2 * k };
      }
      if (lv === 2) {
        var d = R(2, 8), e = R(2, 8), kk = R(1, 4), BC = kk * (d + e), DE = kk * d;
        return { ex: he('In triangle ABC, DE ∥ BC. AD = ' + d + ', ‏DB = ' + e + ', ‏BC = ' + BC + '. What is DE?'), steps: [
          { show: 'AB = ' + d + ' + ' + e, q: 'AB = ?', a: d + e, hint: 'AD plus DB.' },
          { show: F('AD', 'AB') + ' = ' + F(d, d + e), q: 'DE = BC × AD ÷ AB = ?', a: DE, hint: BC + ' × ' + d + ' ÷ ' + (d + e) }], fin: 'DE = ' + DE };
      }
      var a = R(2, 9), b = a * pick([2, 3, 4]), S = R(3, 20), K = b / a;
      return { ex: he('Two similar triangles. A side in the small triangle is ' + a + ', and the corresponding side in the big one is ' + b + '. The area of the small one is ' + S + '. What is the area of the big one?'), steps: [
        { show: 'k = ' + F(b, a), q: 'k = ?', a: K, hint: b + ' ÷ ' + a },
        { show: 'k² = ' + K + '²', q: 'Ratio of areas k² = ?', a: K * K, hint: 'The area grows by the similarity ratio squared.' },
        { show: S + ' · ' + K * K, q: 'Area of the big one = ?', a: S * K * K, hint: 'Multiplication.' }], fin: S * K * K };
    } });

  T.push({ id: 'zaviot-maagal', em: '🎯', name: 'Angles in a circle', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: CIRC, t: 'A central angle, whose vertex is at the center of the circle, is twice as large as an inscribed angle on the same arc.' },
      { m: he('Inscribed on a diameter') + ' = <b class="ok">90°</b>', t: 'A special case: an inscribed angle that subtends a diameter is always a right angle, ninety degrees. That\'s because the central angle there is one hundred eighty.' },
      { m: he('Inscribed angles on the same arc are equal'), t: 'All inscribed angles that subtend the same arc are equal to each other.' },
      { m: he('Cyclic quadrilateral:') + ' α + γ = 180°', t: 'In a quadrilateral with all its vertices on the circle, opposite angles add up to one hundred eighty.' },
      { m: he('Tangent ⊥ radius'), t: 'And a tangent to a circle is perpendicular to the radius at the point of tangency.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ins = R(15, 85), toCentral = Math.random() < .5;
        return toCentral ? { ex: he('An inscribed angle of ' + ins + '° subtends an arc. What is the central angle that subtends the same arc?'), steps: [
          { show: '2 · ' + ins + '°', q: 'Central angle = ?', a: 2 * ins, hint: 'The central angle is twice the inscribed angle.' }], fin: 2 * ins + '°' }
          : { ex: he('A central angle of ' + 2 * ins + '°. What is an inscribed angle that subtends the same arc?'), steps: [
          { show: F(2 * ins + '°', 2), q: 'Inscribed angle = ?', a: ins, hint: 'The inscribed angle is half the central angle.' }], fin: ins + '°' };
      }
      if (lv === 2) {
        var al = R(40, 140), be = R(40, 140);
        return { ex: he('In cyclic quadrilateral ABCD: ∠A = ' + al + '°, ‏∠B = ' + be + '°. What is ∠C and what is ∠D?'), steps: [
          { show: '∠C = 180° − ' + al + '°', q: '∠C = ?', a: 180 - al, hint: 'C is opposite A.' },
          { show: '∠D = 180° − ' + be + '°', q: '∠D = ?', a: 180 - be, hint: 'D is opposite B.' }], fin: '∠C = ' + (180 - al) + '°, ∠D = ' + (180 - be) + '°' };
      }
      var x = R(15, 75);
      return { ex: he('AB is a diameter of a circle, C is a point on the circle. ∠CAB = ' + x + '°. What is ∠ABC, and what is the central angle ∠COB?'), steps: [
        { show: '∠ACB', q: 'How many degrees is ∠ACB?', a: 90, hint: 'An inscribed angle that subtends a diameter.' },
        { show: '∠ABC = 180° − 90° − ' + x + '°', q: '∠ABC = ?', a: 90 - x, hint: 'The angles in a triangle add up to 180°.' },
        { show: '∠COB = 2 · ∠CAB', q: '∠COB = ?', a: 2 * x, hint: '∠CAB is an inscribed angle on arc CB, and the central angle is twice as large.' }], fin: '∠ABC = ' + (90 - x) + '°, ∠COB = ' + 2 * x + '°' };
    } });

  T.push({ id: 'parametr', em: '🎛️', name: 'Function analysis with a parameter', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² + ' + M('a') + 'x + 3', t: 'Sometimes a function contains a letter, a parameter, and we don\'t know its value. We\'re given information about the graph, and from it we find the parameter.' },
      { m: he('Extremum at ') + 'x = 2 → f′(2) = 0', t: 'For example: it\'s given that there\'s an extremum when x equals two. At an extremum point the derivative is zero.' },
      { m: 'f′(x) = 2x + a → 2·2 + a = 0 → a = <b class="ok">−4</b>', t: 'Differentiate, substitute two, and set equal to zero. Four plus a equals zero, so a equals minus four.' },
      { m: he('Slope of the tangent at ') + 'x₀ = m → f′(x₀) = m', t: 'The same method: if the slope of a tangent is given, set the derivative at the point equal to that slope.' },
      { m: he('The point on the graph') + ' → f(x₀) = y₀', t: 'And if it\'s given that a point lies on the graph, substitute it into the function itself.' }
    ],
    gen: function (lv) {
      var x0 = nz(-4, 4);
      if (lv === 1) {
        var c = R(-9, 9);
        return { ex: 'f(x) = x² + ax ' + (c < 0 ? '− ' + (-c) : '+ ' + c) + '<br>' + he('The function has an extremum at ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2x + a → f′(" + num(x0) + ') = ' + M('2·' + p(x0)) + ' + a', q: 'What is 2 × ' + p(x0) + '?', a: 2 * x0, hint: 'Multiplication.' },
          { show: num(2 * x0) + ' + a = 0', q: 'a = ?', a: -2 * x0, hint: 'Move it to the other side.' }], fin: 'a = ' + num(-2 * x0) };
      }
      if (lv === 2) {
        var A = nz(-4, 4), B = -2 * A * x0;
        return { ex: 'f(x) = ax² ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + 'x<br>' + he('The function has an extremum at ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2ax " + (B < 0 ? '− ' : '+ ') + Math.abs(B), q: 'Substitute x = ' + num(x0) + ': f′ = ?·a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + '. What is the coefficient of a?', a: 2 * x0, hint: '2 × ' + p(x0) },
          { show: num(2 * x0) + 'a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + ' = 0', q: 'a = ?', a: A, hint: num(-B) + ' ÷ ' + p(2 * x0) }], fin: 'a = ' + num(A) };
      }
      var cc = R(-9, 9), aa = -3 * x0 * x0;
      return { ex: 'f(x) = x³ + ax ' + (cc < 0 ? '− ' + (-cc) : '+ ' + cc) + '<br>' + he('The function has an extremum at ') + 'x = ' + num(x0) + '. What is a, and where is the second extremum point?', steps: [
        { show: "f′(x) = 3x² + a → 3·" + p(x0) + '² + a = 0', q: '3 × ' + p(x0) + '² = ?', a: 3 * x0 * x0, hint: 'First the square: ' + x0 * x0 + '.' },
        { show: num(3 * x0 * x0) + ' + a = 0', q: 'a = ?', a: aa, hint: 'Move it to the other side.' },
        { show: '3x² ' + (aa < 0 ? '− ' + (-aa) : '+ ' + aa) + ' = 0', q: 'What is the x of the second extremum point?', a: -x0, hint: 'x² = ' + x0 * x0 + ', and there are two solutions.' }], fin: 'a = ' + num(aa) + ' · x = ' + num(-x0) };
    } });

  var IND = [
    { name: '1 + 3 + 5 + ... + (2n − 1) = n²', term: function (n) { return 2 * n - 1; }, S: function (n) { return n * n; }, Sname: 'n²' },
    { name: '1 + 2 + 3 + ... + n = ' + F('n(n + 1)', 2), term: function (n) { return n; }, S: function (n) { return n * (n + 1) / 2; }, Sname: 'n(n+1)/2' },
    { name: '1 + 2 + 4 + ... + 2<sup>n − 1</sup> = 2<sup>n</sup> − 1', term: function (n) { return Math.pow(2, n - 1); }, S: function (n) { return Math.pow(2, n) - 1; }, Sname: '2ⁿ − 1' }];
  T.push({ id: 'induktzia', em: '🁢', name: 'Induction', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '🁢🁢🁢🁢🁢', t: 'Induction is like a row of dominoes. If the first one falls, and each one that falls knocks down the next, then they all fall.' },
      { m: he('Step 1: check for ') + 'n = 1', t: 'The first step: check that the statement is true for n equals one. This is the first domino.' },
      { m: he('Step 2: assume for ') + 'n = k ' + he('and prove for ') + 'n = k + 1', t: 'The second step: assume the statement is true for some number k, and show that it\'s then also true for k plus one. Each domino knocks down the next.' },
      { m: '1 + 3 + ... + (2k − 1) = k²<br>k² + (2k + 1) = (k + 1)² ✓', t: 'For example, the sum of the odd numbers. If up to k the sum is k squared, add the next term, two k plus one, and you get exactly k plus one, squared.' },
      { m: he('In practice: check the step with numbers'), t: 'In the practice we\'ll check this step with real numbers, to see why it works.' }
    ],
    gen: function (lv) {
      var f = IND[lv - 1], k = R(3, lv === 3 ? 7 : 9);
      return { ex: he('The statement:') + ' ' + f.name + '<br>' + he('Check the induction step for k = ' + k), steps: [
        { show: 'n = 1', q: 'Check for n = 1: what is the right-hand side (the formula)?', a: f.S(1), hint: 'Substitute 1 into the formula ' + f.Sname + '.' },
        { show: 'S(' + k + ') = ' + f.Sname.replace(/n/g, k), q: 'Assume it\'s true for k = ' + k + '. What is the sum according to the formula?', a: f.S(k), hint: 'Substitute ' + k + ' into the formula.' },
        { show: he('Term number ' + (k + 1)), q: 'What is the next term, number ' + (k + 1) + '?', a: f.term(k + 1), hint: 'Substitute ' + (k + 1) + ' into the expression for the term.' },
        { show: f.S(k) + ' + ' + f.term(k + 1), q: 'Add them. What is the new sum?', a: f.S(k) + f.term(k + 1), hint: 'Addition.' },
        { show: f.Sname.replace(/n/g, k + 1), q: 'And what does the formula give for n = ' + (k + 1) + '? (you should get the same number)', a: f.S(k + 1), hint: 'Substitute ' + (k + 1) + '.' }], fin: f.S(k) + ' + ' + f.term(k + 1) + ' = ' + f.S(k + 1) + ' ✓' };
    } });

  T.push({ id: 'nefach-sivuv', em: '🏺', name: 'Volume of a solid of revolution', grade: '', bg: 1, q: [],
    lesson: [
      { m: 'V = π ∫<sub>a</sub><sup>b</sup> f(x)² dx', t: 'When you rotate the area under a graph around the x-axis, you get a solid, like a jug on a potter\'s wheel. Its volume: pi times the integral of the function squared.' },
      { m: he('Each slice is a circle:') + ' π·f(x)²', t: 'Why? Each thin slice of the solid is a circle whose radius is f of x. Its area is pi r squared. Add up all the slices, and that\'s the integral.' },
      { m: 'f(x) = √x, 0 ≤ x ≤ 4<br>V = π∫<sub>0</sub><sup>4</sup> x dx = π·8 = <b class="ok">8π</b>', t: 'Example: the square root of x, from zero to four. Squared, it\'s simply x. The integral: x squared over two, which at four gives eight. The volume: eight pi.' },
      { m: he('Cylinder:') + ' f(x) = r → V = πr²·h', t: 'And a check: a constant function creates a cylinder, and the formula gives exactly the cylinder\'s volume.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = R(1, 6), b = 2 * R(1, 4);
        return { ex: 'f(x) = √(' + lin(k, 0) + '), 0 ≤ x ≤ ' + b + '<br>' + he('What is the volume? (write the number in front of π)'), steps: [
          { show: 'f(x)² = ' + lin(k, 0), q: 'f(x)² = ?·x. What is the coefficient?', a: k, hint: 'Squaring cancels the square root.' },
          { show: '∫<sub>0</sub><sup>' + b + '</sup> ' + lin(k, 0) + ' dx = ' + F(k + 'x²', 2), q: 'The integral from 0 to ' + b + ' = ?', a: k * b * b / 2, hint: k + ' × ' + b + '² ÷ 2' }], fin: 'V = ' + k * b * b / 2 + 'π' };
      }
      if (lv === 2) {
        var r = R(1, 6), a0 = R(0, 3), b2 = a0 + R(1, 6);
        return { ex: 'f(x) = ' + r + ', ' + a0 + ' ≤ x ≤ ' + b2 + '<br>' + he('What is the volume? (the number in front of π)'), steps: [
          { show: 'f(x)² = ' + r + '²', q: 'f(x)² = ?', a: r * r, hint: r + ' × ' + r },
          { show: b2 + ' − ' + a0, q: 'Length of the interval (the height of the cylinder) = ?', a: b2 - a0, hint: 'The upper limit minus the lower limit.' },
          { show: 'π · ' + r * r + ' · ' + (b2 - a0), q: 'The number in front of π = ?', a: r * r * (b2 - a0), hint: 'Multiplication.' }], fin: 'V = ' + r * r * (b2 - a0) + 'π' };
      }
      var B = 3 * R(1, 3);
      return { ex: 'f(x) = x, 0 ≤ x ≤ ' + B + '<br>' + he('What is the volume? (the number in front of π, then approximately)'), steps: [
        { show: '∫<sub>0</sub><sup>' + B + '</sup> x² dx = ' + F('x³', 3), q: 'The integral from 0 to ' + B + ' = ?', a: B * B * B / 3, hint: B + '³ ÷ 3' },
        { show: 'V = ' + B * B * B / 3 + 'π', q: 'V ≈ ? (1 decimal, π ≈ 3.14159)', a: r1(Math.PI * B * B * B / 3), tol: 0.11, hint: B * B * B / 3 + ' × 3.14159' }], fin: 'V = ' + B * B * B / 3 + 'π ≈ ' + r1(Math.PI * B * B * B / 3) };
    } });

  // סדר הרשימה לפי כיתות
  var ORD = ['kefel', 'hiluk', 'seder', 'shetach', 'asroni', 'shvarim', 'kefel-shvarim', 'memutza', 'achuzim', 'yachas', 'histabrut', 'pilug', 'mishvaa', 'chezkot', 'kav', 'pitagoras', 'maarechet', 'shorashim', 'sidra', 'merchak', 'parabola', 'trigo', 'gdila', 'stiya', 'nigzeret', 'mashik', 'kitzon', 'integral', 'maagal', 'normalit', 'handasit', 'sinusim', 'etz', 'tnua', 'rationalit', 'shoresh-f', 'merchav', 'trig-nigzeret', 'piramida', 'vektor', 'merukav', 'logaritm', 'exp-ln', 'dimyon', 'zaviot-maagal', 'parametr', 'induktzia', 'nefach-sivuv'];
  T.forEach(function (t) { if (t.bg) t.grade = 'Exam ' + t.q.join(' · '); });
  T.sort(function (a, b) { return ORD.indexOf(a.id) - ORD.indexOf(b.id); });

  // =====================================================================
  //  המצב, הרשימה, השיעור והתרגול
  // =====================================================================
  var KEY = 'limudim-math', st = load(KEY, { t: {}, sound: 1 });
  function ts(id) { st.t[id] = st.t[id] || { lv: 1, streak: 0, done: 0, max: 0, seen: 0 }; return st.t[id]; }
  var cur = null;

  // =====================================================================
  //  שאלות בגרות ארוכות, כמו בשאלון האמיתי: סיפור קצר ו-4–7 סעיפים שנבנים זה על זה.
  //  כל סעיף מחזיר תשובה מספרית אחת. נתון שמתווסף באמצע השאלה יושב ב-given של הסעיף.
  //  נכתבו בסגנון שאלוני תשפ״ו–תשפ״ז במאגר משרד החינוך, בלי להעתיק שאלות.
  // =====================================================================
  var LQ = {};
  function lq(o) { LQ[o.id] = o; }
  function mth(s) { return '<bdi dir="ltr">' + s + '</bdi>'; }
  function P(sec, show, q, a, hint, x) { var o = { sec: sec, show: show, q: q, a: a, hint: hint || '' }; if (x) for (var kk in x) o[kk] = x[kk]; return o; }
  function PF(sec, show, q, n, d, hint, x) {
    var g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; }
    var o = P(sec, show, q, n / d, hint, x); if (d !== 1) o.fr = [n, d]; return o;
  }
  function pt(x, y, z) { return '(' + num(x) + ', ' + num(y) + (z === undefined ? '' : ', ' + num(z)) + ')'; }
  function rd(x, k) { var f = Math.pow(10, k || 0); return Math.round(x * f) / f; }
  function lqT(rows) { return '<table class="mx-tbl" dir="rtl">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th>' + r.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  function shuf(a) { return a.sort(function () { return Math.random() - .5; }); }
  function sgn(n, body) { return (n < 0 ? ' − ' : ' + ') + body; }
  function zs(a, b) { return num(a) + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i'; }
  function choose(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }

  // ---------- סטטיסטיקה והסתברות ----------
  lq({ id: 'lq-normal', em: '🔔', name: 'Normal distribution', topic: 'normalit', gen: function () {
    var c = pick([['The weight of a bag of coffee filled by a machine at a factory', 'Grams', 240, 260, 4, 8, 'the bags', 'bags', 1], ['The height of 17-year-old teenagers in a certain city', 'cm', 168, 176, 5, 8, 'the teenagers', 'teenagers', 0], ['The travel time of a bus on a certain route', 'Minutes', 35, 50, 3, 6, 'the trips', 'trips', 1], ['The score on a national exam', 'Points', 62, 70, 6, 10, 'the examinees', 'examinees', 0]]);
    var mu = R(c[2], c[3]), sd = R(c[4], c[5]), u = c[1], N = pick([400, 500, 800, 1000, 1200, 2000]);
    var k = pick([1, 2]), up = Math.random() < .5, pA = k === 1 ? 15.87 : 2.27, v = up ? mu + k * sd : mu - k * sd, p = pA / 100;
    var rg = pick([[-1, 1, 68.26], [-2, 1, 81.85], [-1, 2, 81.85], [-2, 2, 95.44], [0, 2, 47.72], [-2, 0, 47.72]]);
    var lo = mu + rg[0] * sd, hi = mu + rg[1] * sd, g = pick([[2.27, -2], [15.87, -1], [15.87, 1], [2.27, 2]]), w = mu + g[1] * sd;
    var cmp = function (gt) { return gt ? 'greater than ' : 'less than '; };
    return { ex: c[0] + ' is normally distributed, with a mean of ' + mth(mu) + ' ' + u + ' and a standard deviation of ' + mth(sd) + ' ' + u + '.<br>Use the normal distribution graph in the formula sheets.', steps: [
      P('U', 'P(X ' + (up ? '>' : '<') + ' ' + v + ')', 'What percentage of ' + c[6] + ' have a value ' + cmp(up) + mth(v) + ' ' + u + '?', pA, 'Calculate how many standard deviations the value is from the mean, and add up the percentages on the graph.', { tol: 0.02 }),
      P('b (1)', 'P(' + lo + ' < X < ' + hi + ')', 'What percentage of ' + c[6] + ' are between ' + mth(lo) + ' For ' + mth(hi) + ' ' + u + '?', rg[2], 'Convert each value to a number of standard deviations from the mean, and add up the bands between them.', { tol: 0.02 }),
      P('b (2)', N + ' · ' + rg[2] + '%', 'We checked ' + mth(N) + ' ' + c[7] + '. What is the expected number of ' + c[7] + ' with a value between ' + mth(lo) + ' For ' + mth(hi) + ' ' + u + '?', N * rg[2] / 100, 'Multiply the number of ' + c[6] + ' by the percentage from part b (1).', { tol: 1 }),
      P('C', 'P(X ' + (g[1] > 0 ? '>' : '<') + ' w) = ' + g[0] + '%', 'It is known that ' + mth(g[0] + '%') + ' from ' + c[6] + ' have a value ' + cmp(g[1] > 0) + mth('w') + '. Find ' + mth('w') + '.', w, 'Find on the graph how many standard deviations match this percentage.'),
      P('D', '2 · p · (1 − p)', 'We randomly choose 2 ' + c[7] + '. What is the probability that exactly ' + (c[8] ? 'one of them' : 'one of them') + ' have a value ' + cmp(up) + mth(v) + ' ' + u + '? (4 decimal places)', 2 * p * (1 - p), 'p is the probability from part a (as a decimal). Exactly one: p(1 − p) + (1 − p)p.', { tol: 0.001 })] };
  } });

  lq({ id: 'lq-regression', em: '📍', name: 'Regression line and correlation', topic: 'regresia', gen: function () {
    var pos = Math.random() < .5, h = pick([2, 4]), x0 = pos ? R(14, 20) : R(20, 30), b1 = pos ? R(2, 5) : -R(2, 4), b0 = pos ? R(5, 30) : R(200, 260);
    var cx = pos ? ['Temperature at noon (°C)', 'Number of ice creams sold', 'A kiosk near the beach recorded, over six days, the temperature at noon (x) and the number of ice creams sold that day (y).'] : ['Ticket price (₪)', 'Number of tickets sold', 'A theater tried six different ticket prices for a play (x), and recorded how many tickets were sold each evening (y).'];
    var sc = R(3, 6), e = shuf([-2, -1, 0, 0, 1, 2]).map(function (v) { return v * sc; }), xs = [], ys = [], i;
    for (i = 0; i < 6; i++) { xs.push(x0 + i * h); ys.push(b0 + b1 * xs[i] + e[i]); }
    var mx = x0 + 2.5 * h, my = b0 + b1 * mx, sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < 6; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); sxy += (xs[i] - mx) * (ys[i] - my); }
    var sx = rd(Math.sqrt(sxx / 6), 2), sy = rd(Math.sqrt(syy / 6), 2), r = rd(sxy / Math.sqrt(sxx * syy), 3);
    if (Math.abs(r) < 0.75 || Math.abs(r) > 0.985) return LQ['lq-regression'].gen(); // מתאם חזק אבל לא מושלם, כמו בבחינות
    var slope = r * sy / sx, sl2 = rd(slope, 2), icp = my - sl2 * mx, xq = x0 + h * R(0, 4) + h / 2;
    return { ex: cx[2] + lqT([['x · ' + cx[0]].concat(xs), ['y · ' + cx[1]].concat(ys)]), steps: [
      P('a (1)', 'x̄ = Σx / 6', 'Find the mean of x.', mx, 'Add the six values and divide by 6.'),
      P('a (2)', 'ȳ = Σy / 6', 'Find the mean of y.', my, 'Add the six values and divide by 6.'),
      P('In the ', 'b = r · σ<sub>y</sub> / σ<sub>x</sub>', 'Find the slope of the regression line of y on x (2 decimal places).', slope, 'Multiply r by σy and divide by σx.', { tol: 0.03, given: 'Given: ' + mth('σ<sub>x</sub> = ' + sx) + ', ' + mth('σ<sub>y</sub> = ' + sy) + ', ' + mth('r = ' + num(r)) + '.' }),
      P('C', 'a = ȳ − b · x̄', 'Find the y-intercept of the regression line (the value a in the equation y = bx + a).', icp, 'Substitute the point of means (x̄, ȳ), which is always on the regression line.', { tol: 0.4 }),
      P('D', 'ŷ = b · ' + xq + ' + a', 'According to the regression line, what is the expected value of y when x = ' + mth(xq) + '?', icp + sl2 * xq, 'Substitute x into the regression line equation.', { tol: 0.6 })] };
  } });

  lq({ id: 'lq-prob-tree', em: '🌳', name: 'Probability: tree diagrams and conditional probability', topic: 'etz', gen: function () {
    var pA = pick([20, 30, 40, 60, 70]), qA = R(5, 9) * 10, qB; do { qB = R(4, 8) * 10; } while (qB === qA);
    var both = pA * qA, pass = both + (100 - pA) * qB, pp = pass / 10000;
    var c = pick([['study in the science track', 'passed the placement exam for the honors program', 'passed the placement exam', 'studies in the science track'], ['come to school by bus', 'arrive on time for first period', 'arrives on time for first period', 'comes by bus'], ['take part in a sports club', 'passed the fitness test', 'passed the fitness test', 'takes part in a sports club']]);
    return { ex: 'At a large school, ' + mth(pA + '%') + ' of the students ' + c[0] + '.<br>Of the students who ' + c[0] + ', ' + mth(qA + '%') + ' ' + c[1] + '.<br>Of the remaining students, ' + mth(qB + '%') + ' ' + c[1] + '.<br>One student is chosen at random.', steps: [
      P('U', pA / 100 + ' · ' + qA / 100, 'What is the probability that the student ' + c[3] + ' and also ' + c[2] + '?', both / 10000, 'Multiply along the branch of the tree.'),
      P('In the ', 'P(' + c[2] + ')', 'What is the probability that the student ' + c[2] + '?', pp, 'Add the two branches in which the student ' + c[2] + '.'),
      PF('C', 'P(A | B) = P(A ∩ B) / P(B)', 'It is known that the chosen student ' + c[2] + '. What is the probability that this student ' + c[3] + '?', both, pass, 'Divide the answer to part a by the answer to part b.', { tol: 0.005 }),
      P('D', '2 · p · (1 − p)', '2 students are chosen at random. What is the probability that exactly one of them ' + c[2] + '? (4 decimal places)', 2 * pp * (1 - pp), 'p is the answer to part b. Exactly one: p(1 − p) + (1 − p)p.', { tol: 0.0006 })] };
  } });

  lq({ id: 'lq-bernoulli', em: '🎯', name: 'Bernoulli\'s formula', topic: 'bernoulli', gen: function () {
    var p = pick([.2, .3, .4, .6, .7, .8]), n = pick([4, 5, 6]), k = R(1, n - 1);
    var pk = choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k), p1 = 1 - Math.pow(1 - p, n), m = Math.ceil(Math.log(0.01) / Math.log(1 - p) - 1e-9);
    return { ex: 'A basketball player makes each free throw with probability ' + mth(p) + ', independently of her other throws.<br>In one game she takes ' + mth(n) + ' free throws.', steps: [
      P('U', 'P(X = ' + k + ') = C(' + n + ',' + k + ') · ' + p + '<sup>' + k + '</sup> · ' + rd(1 - p, 1) + '<sup>' + (n - k) + '</sup>', 'What is the probability that she makes exactly ' + mth(k) + ' shots? (3 decimal places)', pk, 'Bernoulli\'s formula: the number of combinations times p to the power of the successes times (1 − p) to the power of the failures.', { tol: 0.0011 }),
      P('In the ', '1 − P(X = 0)', 'What is the probability that she makes at least one shot? (3 decimal places)', p1, 'The complement of "at least one" is "none".', { tol: 0.0011 }),
      P('C', 'P(X = ' + k + ' | X ≥ 1)', 'It is known that she made at least one shot. What is the probability that she made exactly ' + mth(k) + '? (3 decimal places)', pk / p1, 'Divide the answer to part a by the answer to part b.', { tol: 0.002 }),
      P('D', '1 − ' + rd(1 - p, 1) + '<sup>m</sup> > 0.99', 'What is the smallest number of shots she needs to take so that the probability of making at least one is greater than 0.99?', m, 'Solve ' + rd(1 - p, 1) + '^m < 0.01 using a logarithm, and round up.')] };
  } });

  lq({ id: 'lq-cards', em: '🃏', name: 'Probability: choosing cards', topic: 'histabrut', gen: function () {
    var n = R(3, 5), m = R(2, 4), pairs = [], i, j;
    for (i = 1; i <= n; i++) for (j = 0; j < m; j++) pairs.push([i, j]);
    var N = n * m, x = R(1, n), y = R(0, m - 1), same = pairs.filter(function (q) { return q[0] === q[1]; }).length;
    var sums = {}; pairs.forEach(function (q) { sums[q[0] + q[1]] = (sums[q[0] + q[1]] || 0) + 1; });
    var ss = Object.keys(sums).filter(function (s) { return sums[s] >= 2; }), s = +(ss.length ? pick(ss) : pick(Object.keys(sums)));
    var t = R(3, n + m - 2), ge = pairs.filter(function (q) { return q[0] + q[1] >= t; }).length;
    var cards = function (a) { return a.map(function (v) { return '<b style="display:inline-block;border:1px solid currentColor;border-radius:6px;padding:0 .4em;margin:0 .1em">' + v + '</b>'; }).join(''); };
    var A = [], B = []; for (i = 1; i <= n; i++) A.push(i); for (j = 0; j < m; j++) B.push(j);
    return { ex: 'Roni has ' + mth(n) + ' cards: ' + mth(cards(A)) + '. Shira has ' + mth(m) + ' cards: ' + mth(cards(B)) + '.<br>Roni randomly chooses one of his cards, and then Shira randomly chooses one of her cards.', steps: [
      PF('U', 'P = ' + F(1, n) + ' · ' + F(1, m), 'What is the probability that Roni chooses the card ' + mth(x) + ' and Shira chooses the card ' + mth(y) + '?', 1, N, 'Multiply the two probabilities, because the choices are independent.'),
      PF('In the ', 'Number of pairs: ' + n + ' · ' + m + ' = ' + N, 'What is the probability that they both choose a card with the same number?', same, N, 'Count the pairs with equal numbers, and divide by the total number of pairs.'),
      PF('C', 'Sum = ' + s, 'What is the probability that the sum of the two numbers is ' + mth(s) + '?', sums[s], N, 'Make a table of all the pairs and count those whose sum is ' + s + '.'),
      PF('D', 'Sum ≥ ' + t, 'What is the probability that the sum of the two numbers is ' + mth(t) + ' or more?', ge, N, 'In the table, count the pairs whose sum is ' + t + ' or more.')] };
  } });

  lq({ id: 'lq-seker', em: '📋', name: 'Data from a table and a survey', topic: 'histabrut', gen: function () {
    var by = R(15, 60), bn = R(15, 60), gy = R(15, 60), gn = R(15, 60), N = by + bn + gy + gn;
    var qq = pick(['Do you volunteer in the community?', 'Do you walk to school?', 'Do you play sports at least twice a week?']);
    return { ex: 'In a school survey, 11th-grade students were asked: "' + qq + '". The results are in the table:' + lqT([['', 'Yes', 'No'], ['Boys', by, bn], ['Girls', gy, gn]]), steps: [
      P('U', by + ' + ' + bn + ' + ' + gy + ' + ' + gn, 'How many students took part in the survey?', N, 'Add up all the numbers in the table.'),
      P('In the ', F(gy, gy + gn) + ' · 100', 'What percentage of the girls answered "yes"? (1 decimal place)', 100 * gy / (gy + gn), 'Divide the number of girls who answered yes by the total number of girls, and multiply by 100.', { tol: 0.06 }),
      PF('C', 'P = ' + F('Boys who answered no', 'All students'), 'A student who took part in the survey is chosen at random. What is the probability that it is a boy who answered "no"?', bn, N, 'The number of boys who answered no, divided by the total number of students.', { tol: 0.005 }),
      PF('D', 'P = ' + F('Girls who answered yes', 'Everyone who answered yes'), 'It is known that the chosen student answered "yes". What is the probability that it is a girl?', gy, gy + by, 'Look only at the "yes" column.', { tol: 0.005 })] };
  } });

  lq({ id: 'lq-stat6', em: '📊', name: 'Mean and median', topic: 'memutza', gen: function () {
    var ts = [], i; for (i = 0; i < 5; i++) ts.push(R(80, 99));
    var pc = pick([5, 10]); ts[0] = pc === 5 ? pick([80, 100]) : pick([80, 90, 100]);
    var s5 = ts.reduce(function (a, b) { return a + b; }, 0), t6 = rd(ts[0] * (1 - pc / 100), 2), all = ts.concat([t6]).sort(function (a, b) { return a - b; });
    var s6 = s5 + t6, med = (all[2] + all[3]) / 2, G = Math.floor(s6 / 6) - 1, need = rd(7 * G - s6, 2);
    return { ex: 'Noa is training for the 400-meter run. The table shows her times (in seconds) in five runs:' + lqT([['ritzah (running)', 1, 2, 3, 4, 5], ['Time (seconds)'].concat(ts)]), steps: [
      P('U', '(' + ts.join(' + ') + ') / 5', 'Find the average time of the five runs.', s5 / 5, 'Add them up and divide by 5.'),
      P('In the ', ts[0] + ' · ' + rd(1 - pc / 100, 2), 'In the sixth run, Noa\'s time was ' + mth(pc + '%') + ' shorter than her time in the first run. What was her time in the sixth run?', t6, 'Shorter by ' + pc + '% means ' + (100 - pc) + '% of the first time.'),
      P('C', 'Put the 6 times in order', 'Find the median of the six runs.', med, 'With an even number of data values, the median is the average of the two middle ones.'),
      P('D', '7 · ' + G + ' − ' + rd(s6, 2), 'Noa wants the average of seven runs to be ' + mth(G) + ' seconds. What does her time in the seventh run need to be?', need, 'The sum of the 7 times must be 7 times the desired average. Subtract the sum of the six times.')] };
  } });

  lq({ id: 'lq-stiya', em: '📉', name: 'Frequency, median and standard deviation', topic: 'stiya', gen: function () {
    var v0 = R(0, 2), vs = [0, 1, 2, 3, 4].map(function (i) { return v0 + i; }), fs = vs.map(function () { return R(2, 9); });
    var N = fs.reduce(function (a, b) { return a + b; }, 0), S = 0, i; for (i = 0; i < 5; i++) S += vs[i] * fs[i];
    var mean = S / N, ss = 0; for (i = 0; i < 5; i++) ss += fs[i] * (vs[i] - mean) * (vs[i] - mean);
    var sd = Math.sqrt(ss / N), list = []; for (i = 0; i < 5; i++) for (var j = 0; j < fs[i]; j++) list.push(vs[i]);
    var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2, add = R(1, 3);
    return { ex: 'Students in a class were asked how many books they read in the last month. The results are in the table:' + lqT([['Number of books'].concat(vs), ['Number of students'].concat(fs)]), steps: [
      P('U', fs.join(' + '), 'How many students answered the question?', N, 'Add up the frequencies.'),
      PF('In the ', 'x̄ = Σx·f / N', 'Find the mean number of books (2 decimal places).', S, N, 'Multiply each value by its frequency, add, and divide by the number of students.', { tol: 0.011 }),
      P('C', 'The middle term out of ' + N, 'Find the median.', med, 'Arrange in order of size. ' + (N % 2 ? 'The middle term is in position ' + (N + 1) / 2 + '.' : 'Average of the terms in positions ' + N / 2 + ' and ' + (N / 2 + 1) + '.')),
      P('D', 'σ = √(Σ(x − x̄)²·f / N)', 'Find the standard deviation (2 decimal places).', sd, 'For each value: the squared difference from the mean, times the frequency. Add, divide by N and take the square root.', { tol: 0.02 }),
      P('e (1)', 'x̄ + ' + add, 'The next month, each student read exactly ' + mth(add) + ' more books. What is the new mean? (2 decimal places)', mean + add, 'When the same number is added to all the data values, the mean also increases by it.', { tol: 0.011 }),
      P('e (2)', 'New σ = ?', 'And what is the new standard deviation? (2 decimal places)', sd, 'The spread around the mean has not changed.', { tol: 0.02 })] };
  } });

  // ---------- גאומטריה אנליטית ומעגל ----------
  lq({ id: 'lq-circle', em: '⭕', name: 'Circle and tangent', topic: 'maagal', gen: function () {
    var a = R(-4, 5), b = R(-4, 5), k = pick([1, 1, 2]), bs = pick([[3, 4], [4, 3]]), dx = bs[0] * k * pick([1, -1]), dy = bs[1] * k * pick([1, -1]);
    var r = 5 * k, xA = a + dx, yA = b + dy;
    return { ex: 'Given a circle with its center at the point ' + mth('M' + pt(a, b)) + '. The circle passes through the point ' + mth('A' + pt(xA, yA)) + '.<br>The segment ' + mth('AB') + ' is a diameter of the circle.', steps: [
      P('U', 'R = MA = √((' + xA + ' − ' + p(a) + ')² + (' + yA + ' − ' + p(b) + ')²)', 'Find the radius of the circle.', r, 'The radius is the distance between the center M and point A.'),
      P('In the ', '(x ' + (a < 0 ? '+ ' + (-a) : '− ' + a) + ')² + (y ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')² = ?', 'Write the equation of the circle. What is the number on the right side?', r * r, 'The right side is R².'),
      P('c (1)', 'M = midpoint of AB', 'Find the x-coordinate of point B.', 2 * a - xA, 'M is the midpoint of the diameter, so x_B = 2·x_M − x_A.'),
      P('c (2)', 'y<sub>B</sub> = 2y<sub>M</sub> − y<sub>A</sub>', 'Find the y-coordinate of point B.', 2 * b - yA, 'The same way as for the x-coordinate.'),
      PF('D', 'm<sub>MA</sub> · m<sub>tangent</sub> = −1', 'A tangent to the circle is drawn through point A. What is the slope of the tangent?', -dx, dy, 'The tangent is perpendicular to the radius MA. Find the slope of MA, take its reciprocal and change the sign.'),
      PF('A ', 'y − ' + p(yA) + ' = m(x − ' + p(xA) + ')', 'The tangent crosses the y-axis at point K. Find the y-coordinate of K.', yA * dy + dx * xA, dy, 'Substitute x = 0 into the equation of the tangent.')] };
  } });

  lq({ id: 'lq-anakh', em: '📐', name: 'Perpendicular bisector and rhombus', topic: 'merchak', gen: function () {
    var d = R(-3, 6), bs = pick([[3, 4], [4, 3]]), pp = bs[0] * pick([1, -1]), q = bs[1] * pick([1, -1]), t = pick([1, 2, -1, -2]), s = pick([1, 1, 2]);
    var Mx = -q * t, My = d + pp * t, xA = Mx - s * pp, yA = My - s * q, xB = Mx + s * pp, yB = My + s * q;
    return { ex: 'Given the points ' + mth('A' + pt(xA, yA)) + ' and ' + mth('B' + pt(xB, yB)) + '.<br>The line ' + mth('ℓ') + ' is the perpendicular bisector of the segment ' + mth('AB') + '. The line ' + mth('ℓ') + ' crosses the y-axis at the point ' + mth('D') + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Find the slope of the segment AB.', yB - yA, xB - xA, 'The difference in y divided by the difference in x.'),
      P('b (1)', 'M = midpoint of AB', 'Find the x-coordinate of M, the midpoint of segment AB.', Mx, 'The average of the x-coordinates of A and B.'),
      P('b (2)', 'y<sub>M</sub> = ' + F('y<sub>A</sub> + y<sub>B</sub>', 2), 'Find the y-coordinate of M.', My, 'The average of the y-coordinates.'),
      PF('C', 'm<sub>ℓ</sub> · m<sub>AB</sub> = −1', 'What is the slope of the line ℓ?', -pp, q, 'ℓ is perpendicular to AB: flip the fraction and change the sign.'),
      P('D', 'y − ' + p(My) + ' = m<sub>ℓ</sub>(x − ' + p(Mx) + ')', 'Find the y-coordinate of point D.', d, 'ℓ passes through M. Substitute x = 0.'),
      P('e (1)', 'AB = √(Δx² + Δy²)', 'Find the length of segment AB.', 10 * s, 'The distance formula between two points.'),
      P('e (2)', 'S = ' + F('AB · MD', 2), 'Calculate the area of triangle ABD.', 25 * s * Math.abs(t), 'DM is the height to side AB, because ℓ is perpendicular to AB. Find the length of DM.'),
      P('and', 'M = midpoint of DE', 'Point E is located so that the quadrilateral ADBE is a rhombus. Find the x-coordinate of E.', 2 * Mx, 'The diagonals of a rhombus bisect each other, so M is also the midpoint of DE.')] };
  } });

  lq({ id: 'lq-kav3', em: '📈', name: 'The straight line', topic: 'kav', gen: function () {
    var x1 = R(-4, 4), y1 = R(-4, 5), k = pick([1, 2]), bs = pick([[3, 4], [4, 3], [3, -4], [4, -3]]), x2 = x1 + bs[0] * k, y2 = y1 + bs[1] * k, c = nz(-6, 8);
    return { ex: 'The line ' + mth('ℓ') + ' passes through the points ' + mth('A' + pt(x1, y1)) + ' and ' + mth('B' + pt(x2, y2)) + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Find the slope of the line ℓ.', y2 - y1, x2 - x1, 'The difference in y divided by the difference in x.'),
      PF('In the ', 'y = mx + n', 'The equation of the line is y = mx + n. Find n.', y1 * (x2 - x1) - (y2 - y1) * x1, x2 - x1, 'Substitute point A and the slope, and find n.'),
      P('C', 'AB = √(Δx² + Δy²)', 'Find the length of segment AB.', 5 * k, 'The distance formula between two points.'),
      P('D', 'x<sub>M</sub> = ' + F('x<sub>A</sub> + x<sub>B</sub>', 2), 'Find the x-coordinate of the midpoint of segment AB.', (x1 + x2) / 2, 'The average of the x-coordinates.'),
      PF('A ', 'y = mx + ' + num(c), 'Through the point ' + mth('C' + pt(0, c)) + ' a line parallel to ℓ is drawn. Find the x-coordinate of the point where it crosses the x-axis.', -c * (x2 - x1), y2 - y1, 'Parallel lines have the same slope. Substitute y = 0.')] };
  } });

  lq({ id: 'lq-lp', em: '🏭', name: 'Linear programming', topic: 'tichnun-lineari', gen: function () {
    var a1, b1, a2, b2, cx, cy, T1, T2, yA, xB, p1, p2, ok = false, n;
    for (n = 0; n < 2000 && !ok; n++) {
      a1 = R(1, 6); b1 = R(1, 6); a2 = R(1, 6); b2 = R(1, 6); cx = R(3, 20); cy = R(3, 20);
      T1 = a1 * cx + b1 * cy; T2 = a2 * cx + b2 * cy;
      var cross = (T1 / b1 < T2 / b2 && T1 / a1 > T2 / a2) || (T1 / b1 > T2 / b2 && T1 / a1 < T2 / a2);
      if (!cross) continue;
      yA = Math.min(T1 / b1, T2 / b2); xB = Math.min(T1 / a1, T2 / a2);
      if (yA % 1 || xB % 1) continue;
      p1 = 5 * R(2, 16); p2 = 5 * R(2, 16);
      var vC = p1 * cx + p2 * cy; ok = vC > p2 * yA + 5 && vC > p1 * xB + 5;
    }
    var c = pick([['Tables', 'Chairs', 'carpentry', 'painting'], ['chocolate cakes', 'cheesecakes', 'dough preparation', 'baking'], ['backpacks', 'pencil cases', 'cutting', 'sewing']]);
    return { ex: 'A small factory makes ' + c[0] + ' and ' + c[1] + '. Let x be the number of ' + c[0] + ' and y the number of ' + c[1] + ' made per week.<br>' +
      lqT([['', 'Hours of ' + c[2], 'Hours of ' + c[3], 'Profit (₪)'], [c[0], a1, a2, p1], [c[1], b1, b2, p2], ['Available per week', T1, T2, '']]) +
      'The feasible region has four vertices: ' + mth('O(0, 0)') + ', ' + mth('A') + ' on the y-axis, ' + mth('B') + ' on the x-axis, and ' + mth('C') + ' the intersection point of the two constraints.', steps: [
      P('U', a1 + 'x + ' + b1 + 'y ≤ ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y ≤ ' + T2, 'Find the y-coordinate of vertex A.', yA, 'Substitute x = 0 into both constraints. The constraint that gives the smaller value is the binding one.'),
      P('In the ', 'y = 0', 'Find the x-coordinate of vertex B.', xB, 'Substitute y = 0 into both constraints and take the smaller value.'),
      P('c (1)', a1 + 'x + ' + b1 + 'y = ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y = ' + T2, 'Solve the system of equations. What is the x-coordinate of C?', cx, 'Solve a system of two equations (elimination or substitution).'),
      P('c (2)', 'C(' + cx + ', ?)', 'And what is the y-coordinate of C?', cy, 'Substitute x into one of the equations.'),
      P('D', 'P = ' + p1 + 'x + ' + p2 + 'y', 'The objective function is the profit. What is the maximum weekly profit?', p1 * cx + p2 * cy, 'Substitute each vertex into the profit function and choose the largest.'),
      P('A ', 'P(A) = ' + p2 + ' · ' + yA, 'If the factory makes only ' + c[1] + ', as many as possible, what will the profit be?', p2 * yA, 'This is vertex A.')] };
  } });

  // ---------- חשבון דיפרנציאלי ואינטגרלי ----------
  lq({ id: 'lq-poly', em: '⛰️', name: 'Polynomial analysis', topic: 'kitzon', gen: function () {
    var pp = R(-3, 1), j = pick([1, 2]), q = pp + 2 * j, a = -3 * (pp + q) / 2, c = 3 * pp * q, d = R(-6, 6);
    var cs = [1, a, c, d], f = function (x) { return pv(cs, x); };
    var shown = 'x³ + ax²' + (c ? sgn(c, (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x') : '') + (d ? sgn(d, Math.abs(d)) : '');
    return { ex: 'Given the function ' + mth('f(x) = ' + shown) + '. ' + mth('a') + ' is a parameter.<br>The function has an extreme point where ' + mth('x = ' + num(pp)) + '.', steps: [
      P('U', "f′(x) = 3x² + 2ax" + (c ? sgn(c, Math.abs(c)) : '') + ' , f′(' + num(pp) + ') = 0', 'Find the value of a.', a, 'At an extreme point the derivative is zero. Substitute x = ' + num(pp) + ' into the derivative.'),
      P('In the ', "f′(x) = " + poly([3, 2 * a, c]) + ' = 0', 'Find the x-coordinate of the second extreme point.', q, 'Solve the quadratic equation. One solution is already known.'),
      P('c (1)', 'f(' + num(pp) + ') = ?', 'Find the y-coordinate of the maximum point.', f(pp), 'The coefficient of x³ is positive, so the maximum is at the left point. Substitute into the function.'),
      P('c (2)', 'f(' + num(q) + ') = ?', 'Find the y-coordinate of the minimum point.', f(q), 'Substitute the x-coordinate of the minimum into the function.'),
      P('D', 'g(x) = ' + poly([3, 2 * a, c]), 'Given the function g(x) = f′(x). Calculate the area bounded between the graph of g and the x-axis.', 4 * j * j * j, 'g is zero at the two extreme points of f. The area is |f(' + num(q) + ') − f(' + num(pp) + ')|, because f is an antiderivative of g.')] };
  } });

  lq({ id: 'lq-rational', em: '🎢', name: 'Rational function analysis', topic: 'rationalit', gen: function () {
    var k = R(1, 5), h = pick([1, 2]), a = h === 1 ? pick([2, 3, 4, 6, 8]) : pick([4, 8, 12, 16]), s = h === 1 ? -2 * a : -a / 4;
    return { ex: 'Given the function ' + mth('f(x) = ' + F('a', '(x − ' + k + ')²')) + ', defined on the domain ' + mth('x ≠ ' + k) + '. ' + mth('a') + ' is a positive parameter.<br>It is given that at the point where ' + mth('x = ' + (k + h)) + ', the slope of the tangent to the graph of the function is ' + mth(num(s)) + '.', steps: [
      P('U', "f′(x) = " + F('−2a', '(x − ' + k + ')³'), 'Find the value of a.', a, 'Substitute x = ' + (k + h) + ' into the derivative and set it equal to ' + num(s) + '.'),
      P('b (1)', 'x = ?', 'What is the equation of the vertical asymptote? Write the number (x = ?).', k, 'The denominator equals zero.'),
      P('b (2)', 'y = ?', 'What is the equation of the horizontal asymptote? Write the number (y = ?).', 0, 'What happens to f as x gets very large?'),
      PF('C', 'f(0) = ' + F(a, '(0 − ' + k + ')²'), 'Find the y-coordinate of the point where the graph crosses the y-axis.', a, k * k, 'Substitute x = 0.'),
      PF('D', 'y − f(' + (k + h) + ') = ' + num(s) + '(x − ' + (k + h) + ')', 'The tangent to the graph at the point where x = ' + mth(k + h) + ' crosses the x-axis. Find the x-coordinate of the intersection point.', 2 * k + 3 * h, 2, 'Find f(' + (k + h) + '), write the equation of the tangent and substitute y = 0.'),
      PF('A ', '∫<sub>' + (k + 1) + '</sub><sup>' + (k + 2) + '</sup> ' + F(a, '(x − ' + k + ')²') + ' dx', 'Calculate the area bounded by the graph of the function, the x-axis and the lines x = ' + mth(k + 1) + ' and x = ' + mth(k + 2) + '.', a, 2, 'Antiderivative: −a/(x − ' + k + ').')] };
  } });

  lq({ id: 'lq-kitzon', em: '▭', name: 'Optimization problem: rectangle under a parabola', topic: 'kitzon', gen: function () {
    var m = pick([2, 3]), c = 3 * m * m;
    return { ex: 'Given the function ' + mth('f(x) = ' + c + ' − x²') + '.<br>The rectangle ' + mth('ABCD') + ' is constructed so that the vertices ' + mth('A') + ' and ' + mth('B') + ' are on the x-axis, and the vertices ' + mth('C') + ' and ' + mth('D') + ' are on the graph of the function (' + mth('C') + ' in the first quadrant, ' + mth('D') + ' in the second quadrant).<br>Let ' + mth('t') + ' be the x-coordinate of vertex ' + mth('C') + '.', steps: [
      P('U', 'S = 2t · (' + c + ' − t²)', 'What is the area of the rectangle when t = 1?', 2 * (c - 1), 'The width of the rectangle is 2t, and the height is f(t).'),
      P('In the ', "S′(t) = " + 2 * c + ' − 6t² = 0', 'Find the value of t for which the area of the rectangle is maximal.', m, 'Differentiate S(t), set it equal to zero and solve (t is positive).'),
      P('C', 'S(' + m + ') = ?', 'What is the maximum area of the rectangle?', 4 * m * m * m, 'Substitute t into the area expression.'),
      P('D', 'P = 2 · 2t + 2(' + c + ' − t²)', 'What is the perimeter of the rectangle with the maximum area?', 4 * m + 4 * m * m, 'Two widths and two heights.'),
      P('e (1)', "P′(t) = 4 − 4t = 0", 'Find the value of t for which the perimeter of the rectangle is maximal.', 1, 'Differentiate the perimeter function and set it equal to zero.'),
      P('e (2)', 'P(1) = ?', 'What is the maximum perimeter?', 2 * c + 2, 'Substitute t = 1 into the perimeter function.')] };
  } });

  lq({ id: 'lq-sqrt', em: '🌱', name: 'Square root function analysis', topic: 'shoresh-f', gen: function () {
    var m = R(1, 5), a = 3 * m, s; do { s = R(-2, 8); } while (s === 2 * m);
    var k = 2 * m - s;
    return { ex: 'Given the function ' + mth('f(x) = x · √(' + a + ' − x)') + '.', steps: [
      P('U', a + ' − x ≥ 0', 'The domain of the function is x ≤ ?. Write the number.', a, 'The expression under the square root cannot be negative.'),
      P('b (1)', "f′(x) = " + F(2 * a + ' − 3x', '2√(' + a + ' − x)'), 'Find the x-coordinate of the interior extreme point of f.', 2 * m, 'Differentiate as a product, bring to a common denominator and set the numerator equal to zero.'),
      P('b (2)', 'f(' + 2 * m + ') = ' + 2 * m + ' · √' + m, 'Find the y-coordinate of the extreme point (2 decimal places).', 2 * m * Math.sqrt(m), 'Substitute into the function.', { tol: 0.011 }),
      P('C', 'g(x) = f(x + k)', 'Given the function g(x) = f(x + k), where k is a parameter. The function g has an interior maximum at the point where x = ' + mth(num(s)) + '. Find k.', k, 'The graph of g is the graph of f shifted k to the left. The maximum point moves from ' + 2 * m + ' For ' + num(s) + '.'),
      P('D', 'x + ' + p(k) + ' ≤ ' + a, 'The domain of g is x ≤ ?. Write the number.', a - k, 'Substitute x + k for x in the condition from part a.')] };
  } });

  lq({ id: 'lq-trigf', em: '〰️', name: 'Trigonometric function analysis', topic: 'trig-nigzeret', gen: function () {
    var A = pick([2, 4, 6]), fmax = A * (Math.sqrt(3) / 2 - Math.PI / 6), I = 2 * A - A * Math.PI * Math.PI / 4;
    return { ex: 'Given the function ' + mth('f(x) = ' + A + 'sin x − ' + (A / 2 === 1 ? '' : A / 2) + 'x') + ' on the domain ' + mth('0 ≤ x ≤ 2π') + '.', steps: [
      P('U', "f′(x) = " + A + 'cos x − ' + A / 2, 'What is the slope of the tangent to the graph of the function at the point where x = 0?', A / 2, 'Substitute x = 0 into the derivative. cos 0 = 1.'),
      PF('b (1)', 'cos x = ' + F(1, 2), 'Find the x-coordinate of the first extreme point. Write how many times π (for example, 1/4 for π/4).', 1, 3, 'There are two solutions in the domain: π/3 and 2π − π/3.'),
      PF('b (2)', 'x = 2π − ' + F('π', 3), 'Find the x-coordinate of the second extreme point, as a multiple of π.', 5, 3, 'The second solution of cos x = 1/2 in the domain.'),
      P('C', 'f(' + F('π', 3) + ') = ' + A + ' · ' + F('√3', 2) + ' − ' + F(A / 2 + 'π', 3), 'Find the y-coordinate of the maximum point (2 decimal places).', fmax, 'f′ is positive before π/3 and negative after it, so this is a maximum. Substitute.', { tol: 0.011 }),
      P('D', '∫<sub>0</sub><sup>π</sup> f(x) dx', 'Calculate the integral of f from 0 to π (2 decimal places).', I, 'Antiderivative: −' + A + 'cos x − ' + F(A / 2 + 'x²', 2) + '.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-exp', em: '🧪', name: 'Exponential function', topic: 'exp-ln', gen: function () {
    var a = R(1, 3), e = Math.E;
    return { ex: 'Given the function ' + mth('f(x) = (x − ' + a + ') · e<sup>x</sup>') + '.<br>It is given that ' + mth('F(x) = (x − ' + (a + 1) + ') · e<sup>x</sup>') + ' is an antiderivative of ' + mth('f(x)') + '.', steps: [
      P('U', 'f(x) = 0', 'Find the x-coordinate of the point where the graph crosses the x-axis.', a, 'e^x is never zero.'),
      P('In the ', 'f(0) = ?', 'Find the y-coordinate of the point where the graph crosses the y-axis.', -a, 'e⁰ = 1.'),
      P('c (1)', "f′(x) = (x − " + (a - 1) + ') · e<sup>x</sup>', 'Find the x-coordinate of the extreme point.', a - 1, 'Differentiate as a product: e^x + (x − ' + a + ')e^x.'),
      P('c (2)', 'f(' + (a - 1) + ') = −e<sup>' + (a - 1) + '</sup>', 'Find the y-coordinate of the extreme point (2 decimal places).', -Math.pow(e, a - 1), 'Substitute into the function.', { tol: 0.011 }),
      P('D', "f′(" + a + ') = ?', 'What is the slope of the tangent to the graph at the point where it crosses the x-axis? (2 decimal places)', Math.pow(e, a), 'Substitute x = ' + a + ' into the derivative.', { tol: 0.011 }),
      P('A ', '|F(' + a + ') − F(0)|', 'Calculate the area bounded by the graph of the function, the x-axis and the y-axis (2 decimal places).', Math.pow(e, a) - a - 1, 'Between 0 and ' + a + ' the graph is below the x-axis. Use the given antiderivative.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-ln', em: '🔍', name: 'Logarithmic function', topic: 'exp-ln', gen: function () {
    var a = R(2, 5);
    return { ex: 'Given the function ' + mth('f(x) = x − ' + a + 'ln x') + ', defined on the domain ' + mth('x > 0') + '.', steps: [
      P('U', "f′(x) = 1 − " + F(a, 'x'), 'Find the x-coordinate of the extreme point.', a, 'Set the derivative equal to zero.'),
      P('In the ', 'f(' + a + ') = ' + a + ' − ' + a + 'ln ' + a, 'Find the y-coordinate of the extreme point (2 decimal places).', a - a * Math.log(a), 'Substitute into the function. On the calculator: ln.', { tol: 0.011 }),
      P('C', "f′(1) = ?", 'What is the slope of the tangent to the graph at the point where x = 1?', 1 - a, 'Substitute x = 1 into the derivative.'),
      P('D', 'y − 1 = ' + num(1 - a) + '(x − 1)', 'The tangent at the point where x = 1 crosses the y-axis. Find the y-coordinate of the intersection point.', a, 'f(1) = 1, because ln 1 = 0. Substitute x = 0 into the equation of the tangent.'),
      P('A ', '∫<sub>' + a + '</sub><sup>' + a + 'e</sup> (1 − ' + F(a, 'x') + ') dx', 'Given the function g(x) = f′(x). Calculate the area bounded between the graph of g, the x-axis and the line x = ' + mth(a + 'e') + ' (2 decimal places).', a * (Math.E - 2), 'g is zero at x = ' + a + '. An antiderivative of g is f itself.', { tol: 0.011 })] };
  } });

  // ---------- סדרות וגדילה ודעיכה ----------
  lq({ id: 'lq-sidra', em: '🪜', name: 'Geometric and arithmetic sequences', topic: 'handasit', gen: function () {
    var q = pick([2, 2, 3]), n = q === 3 ? pick([4, 5]) : pick([5, 6, 7]), a = 5 * R(2, 12), T3 = a * (1 + q + q * q), price = pick([20, 30, 40, 50]);
    var tot = a * (Math.pow(q, n) - 1) / (q - 1), rev = tot * price, k, d, x1, ok = false, t;
    for (t = 0; t < 600 && !ok; t++) { k = R(4, 10); d = 10 * R(1, 30); var rem = rev - d * k * (k - 1); if (rem > 0 && rem % (2 * k) === 0) { x1 = rem / (2 * k); ok = x1 >= 20; } }
    var half = ok;
    if (!ok) { k = R(4, 8); d = 50 * R(1, 4); x1 = 100 * R(2, 9); }
    var D = k * x1 + d * k * (k - 1) / 2;
    return { ex: 'A book fair lasts ' + mth(n) + ' days. Each day, the number of books sold was multiplied by ' + mth(q) + ' books than on the day before.<br>In the first three days, total sales came to ' + mth(T3) + ' books.', steps: [
      P('U', 'a₁ + a₁·' + q + ' + a₁·' + q * q + ' = ' + T3, 'How many books were sold on the first day?', a, 'This is a geometric sequence with ratio ' + q + '. Take out a₁ as a common factor.'),
      P('In the ', 'a<sub>' + n + '</sub> = a₁ · ' + q + '<sup>' + (n - 1) + '</sup>', 'How many books were sold on the last day of the fair?', a * Math.pow(q, n - 1), 'The general term of a geometric sequence.'),
      P('C', 'S<sub>' + n + '</sub> · ' + price, 'Each book was sold for ' + mth(price) + ' shekels. What was the total revenue from all the days of the fair?', rev, 'Sum of the geometric series: a₁(q^n − 1)/(q − 1), times the price.'),
      P('D', F('k', 2) + '(2·' + x1 + ' + (k − 1)·' + d + ') = ' + D, 'Over how many months did the fair manager make the donation?', k, 'This is an arithmetic sequence. Substitute into the sum formula and solve a quadratic equation (k is positive).', { given: (half ? 'The fair manager donated half of all the revenue' : 'The fair manager donated ' + mth(D) + ' shekels') + ' in monthly payments: in the first month ' + mth(x1) + ' shekels, and in each month after that ' + mth(d) + ' shekels more than in the month before.' }),
      P('A ', 'a<sub>k</sub> = ' + x1 + ' + (k − 1)·' + d, 'How many shekels did the manager donate in the last month?', x1 + (k - 1) * d, 'The general term of an arithmetic sequence.')] };
  } });

  lq({ id: 'lq-gdila', em: '🦠', name: 'Growth and decay: two cultures', topic: 'gdila', gen: function () {
    var A0 = 50 * R(4, 16), B0 = A0 * R(3, 8), g = pick([10, 15, 20, 25]), r = pick([5, 10, 15, 20]), G = 1 + g / 100, Q = 1 - r / 100;
    var A4 = A0 * Math.pow(G, 4), B4 = B0 * Math.pow(Q, 4), te = Math.log(B0 / A0) / Math.log(G / Q), Ve = A0 * Math.pow(G, te), r3 = 100 * (1 - Math.pow(A0 / B0, 1 / 3) * G);
    var tolV = function (v) { return Math.max(1, v * 0.006); };
    return { ex: 'Two bacterial cultures were grown in a lab.<br>Culture A started with ' + mth(A0) + ' bacteria, and their number grows by ' + mth(g + '%') + ' every hour.<br>Culture B started with ' + mth(B0) + ' bacteria. A drug was added to culture B, and the number of bacteria in it decreases by ' + mth(r + '%') + ' every hour.', steps: [
      P('U', 'A(4) = ' + A0 + ' · ' + G + '<sup>4</sup>', 'How many bacteria were in culture A after 4 hours? (Round to a whole number)', A4, 'Growth of ' + g + '% means multiplying by ' + G + ' every hour.', { tol: 1 }),
      P('In the ', 'B(4) = ' + B0 + ' · ' + Q + '<sup>4</sup>', 'How many bacteria were in culture B after 4 hours? (Round to a whole number)', B4, 'Decay of ' + r + '% means multiplying by ' + Q + ' every hour.', { tol: 1 }),
      P('C', A0 + ' · ' + G + '<sup>t</sup> = ' + B0 + ' · ' + Q + '<sup>t</sup>', 'After how many hours will the two cultures have the same number of bacteria? (2 decimal places)', te, 'Rearrange: (' + G + '/' + Q + ')^t = ' + B0 / A0 + ', and solve using a logarithm.', { tol: 0.02 }),
      P('D', 'A(t) = ' + A0 + ' · ' + G + '<sup>t</sup>', 'How many bacteria will there be in each culture at that time? (Round to a whole number)', Ve, 'Substitute t from part 3.', { tol: tolV(Ve) }),
      P('A ', A0 + ' · ' + G + '<sup>3</sup> = ' + B0 + ' · q<sup>3</sup>', 'By what percentage per hour would culture B have needed to decrease for the cultures to be equal after just 3 hours? (1 decimal place)', r3, 'Find q using a cube root. The decay percentage is (1 − q)·100.', { tol: 0.15 })] };
  } });

  lq({ id: 'lq-gdila3', em: '🚗', name: 'Decay: depreciation', topic: 'gdila', gen: function () {
    var P0 = 5000 * R(16, 30), r = R(8, 15), Q = 1 - r / 100, n2 = Math.ceil(Math.log(.5) / Math.log(Q) - 1e-9), Q0 = 5000 * R(10, 24), s = R(6, 18), Q3 = Math.round(Q0 * Math.pow(1 - s / 100, 3));
    return { ex: 'A new car was bought for ' + mth(P0.toLocaleString('en-US')) + ' ₪. Each year the car\'s value drops by ' + mth(r + '%') + ' of its value at the start of that year.', steps: [
      P('U', P0 + ' · ' + rd(Q, 2), 'What is the car worth after one year?', P0 * Q, 'A drop of ' + r + '% means ' + (100 - r) + '% of the value.'),
      P('In the ', P0 + ' · ' + rd(Q, 2) + '<sup>4</sup>', 'What is the car worth after 4 years? (Round to the nearest shekel)', P0 * Math.pow(Q, 4), 'Multiply 4 times by ' + rd(Q, 2) + '.', { tol: 1 }),
      P('C', rd(Q, 2) + '<sup>n</sup> < 0.5', 'After how many full years (at the earliest) will the car be worth less than half its purchase price?', n2, 'You can try year by year, or solve using a logarithm and round up.'),
      P('D', Q0 + ' · q<sup>3</sup> = ' + Q3, 'Another car was bought for ' + mth(Q0.toLocaleString('en-US')) + ' ₪, and after 3 years it was worth ' + mth(Q3.toLocaleString('en-US')) + ' ₪. By what percentage did its value drop each year? (1 decimal place)', 100 * (1 - Math.pow(Q3 / Q0, 1 / 3)), 'Divide, take the cube root, and calculate the percentage drop.', { tol: 0.15 })] };
  } });

  // ---------- גאומטריה במישור ובמרחב ----------
  lq({ id: 'lq-merchav', em: '📦', name: 'Rectangular box: diagonals, angle and volume', topic: 'merchav', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]]), k = Q4[3] <= 9 ? pick([1, 2]) : 1;
    var dims = shuf(Q4.slice(0, 3)).map(function (v) { return v * k; }), a = dims[0], b = dims[1], c = dims[2], dd = Q4[3] * k, V = a * b * c;
    return { ex: 'Given a rectangular box ' + mth('ABCDA′B′C′D′') + ' whose base is the rectangle ' + mth('ABCD') + '.<br>' + mth('AB = ' + a) + ' cm, ' + mth('BC = ' + b) + ' cm, and the height of the box is ' + mth('AA′ = ' + c) + ' cm.', steps: [
      P('U', 'AC = √(' + a + '² + ' + b + '²)', 'Find the length of the base diagonal AC (2 decimal places).', Math.sqrt(a * a + b * b), 'The Pythagorean theorem in triangle ABC.', { tol: 0.011 }),
      P('In the ', 'AC′ = √(AC² + CC′²)', 'Find the length of the box\'s space diagonal AC′.', dd, 'The Pythagorean theorem in triangle ACC′, where angle C is a right angle.'),
      P('C', 'sin∢C′AC = ' + F('CC′', 'AC′'), 'Find the angle between the diagonal AC′ and the base of the box (in degrees, 1 decimal place).', Math.asin(c / dd) * 180 / Math.PI, 'The projection of AC′ onto the base is AC. The side opposite the angle is CC′.', { tol: 0.15 }),
      P('D', 'V = ' + a + ' · ' + b + ' · ' + c, 'What is the volume of the box (in cm³)?', V, 'Length times width times height.'),
      PF('A ', 'V = ⅓ · S<sub>ABCD</sub> · CC′', 'What is the volume of the pyramid C′ABCD (apex C′ and base ABCD)?', V, 3, 'The pyramid and the box have the same base and the same height.')] };
  } });

  lq({ id: 'lq-trig-tri', em: '🔺', name: 'Law of cosines and triangle area', topic: 'sinusim', gen: function () {
    var b = R(4, 12), c = R(4, 12), al; do { al = 5 * R(7, 26); } while (al === 90);
    var ar = al * Math.PI / 180, a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(ar)), B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / Math.PI;
    var S = b * c * Math.sin(ar) / 2, Rr = a / (2 * Math.sin(ar)), hC = b * Math.sin(ar);
    return { ex: 'In triangle ' + mth('ABC') + ' it is given: ' + mth('AB = ' + c) + ' cm, ' + mth('AC = ' + b) + ' cm, ' + mth('∢BAC = ' + al + '°') + '.', steps: [
      P('U', 'BC² = ' + c + '² + ' + b + '² − 2·' + c + '·' + b + '·cos' + al + '°', 'Find the length of side BC (2 decimal places).', a, 'The law of cosines.', { tol: 0.011 }),
      P('In the ', 'cos∢B = ' + F('BC² + AB² − AC²', '2 · BC · AB'), 'Find the measure of angle ABC (in degrees, 1 decimal place).', B, 'The law of cosines in reverse (safer than the law of sines, since there aren\'t two possibilities).', { tol: 0.2 }),
      P('C', 'S = ½ · ' + c + ' · ' + b + ' · sin' + al + '°', 'Calculate the area of the triangle (2 decimal places).', S, 'Half the product of two sides times the sine of the angle between them.', { tol: 0.011 }),
      P('D', '2R = ' + F('BC', 'sin∢A'), 'Find the radius of the circle circumscribed about the triangle (2 decimal places).', Rr, 'The law of sines.', { tol: 0.02 }),
      P('A ', 'h = ' + F('2S', 'AB'), 'Find the length of the altitude from vertex C to side AB (2 decimal places).', hC, 'The area equals half a side times the altitude to it.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-trig3', em: '🪜', name: 'Trigonometry: a ladder and a wall', topic: 'trigo', gen: function () {
    var L = pick([4, 5, 6, 8, 10]), al = R(60, 75), dl = pick([0.5, 1]), ar = al * Math.PI / 180;
    var h1 = L * Math.sin(ar), x1 = L * Math.cos(ar), be = Math.acos((x1 + dl) / L), h2 = L * Math.sin(be);
    return { ex: 'A ladder of length ' + mth(L) + ' meters leans against a vertical wall. The angle between the ladder and the floor is ' + mth(al + '°') + '.', steps: [
      P('U', 'h = ' + L + ' · sin' + al + '°', 'How high up the wall does the ladder reach? (2 decimal places)', h1, 'The height is the leg opposite the angle.', { tol: 0.011 }),
      P('In the ', 'd = ' + L + ' · cos' + al + '°', 'What is the distance between the foot of the ladder and the wall? (2 decimal places)', x1, 'The leg adjacent to the angle.', { tol: 0.011 }),
      P('C', 'cos β = ' + F('d + ' + dl, L), 'The foot of the ladder slipped and moved away from the wall by ' + mth(dl) + ' meters. What is the new angle between the ladder and the floor? (in degrees, 1 decimal place)', be * 180 / Math.PI, 'The new distance from the wall is the answer to part 2 plus ' + dl + '.', { tol: 0.2 }),
      P('D', 'h − ' + L + ' · sin β', 'By how many meters did the top of the ladder drop? (2 decimal places)', h1 - h2, 'Calculate the new height and subtract it from the height in part 1.', { tol: 0.02 })] };
  } });

  lq({ id: 'lq-dimyon', em: '🪞', name: 'Similar Triangles', topic: 'dimyon', gen: function () {
    var pp = R(2, 6), q = R(2, 6), g = gcd(pp, q), r = (pp / g) * R(1, 4), e = (pp / g) * R(1, 4), S = pp * pp * R(1, 3);
    if (r < 2) r *= 2;
    var BC = r * (pp + q) / pp, EC = e * q / pp, trap = S * q * (2 * pp + q) / (pp * pp);
    return { ex: 'In triangle ' + mth('ABC') + ' Point ' + mth('D') + ' is on side ' + mth('AB') + ' and point ' + mth('E') + ' is on side ' + mth('AC') + ', such that ' + mth('DE ∥ BC') + '.<br>' + mth('AD = ' + pp) + ' cm, ' + mth('DB = ' + q) + ' cm, ' + mth('DE = ' + r) + ' cm, ' + mth('AE = ' + e) + ' cm.', steps: [
      PF('U', 'k = ' + F('AD', 'AB'), 'What is the similarity ratio between triangle ADE and triangle ABC?', pp, pp + q, 'The triangles are similar (a shared angle and corresponding angles). AB = AD + DB.'),
      P('In the ', F('DE', 'BC') + ' = ' + F(pp, pp + q), 'Find the length of side BC.', BC, 'All corresponding sides are in the same ratio.'),
      P('C', F('AE', 'AC') + ' = ' + F(pp, pp + q), 'Find the length of segment EC.', EC, 'Find AC and subtract AE.'),
      PF('D', F('S<sub>ADE</sub>', 'S<sub>ABC</sub>') + ' = k²', 'What is the ratio of the area of triangle ADE to the area of triangle ABC?', pp * pp, (pp + q) * (pp + q), 'The ratio of the areas equals the square of the similarity ratio.'),
      P('A ', 'S<sub>DBCE</sub> = S<sub>ABC</sub> − S<sub>ADE</sub>', 'Given that the area of triangle ADE is ' + mth(S) + ' cm². Find the area of trapezoid DBCE.', trap, 'Find the area of ABC using the area ratio, then subtract.')] };
  } });

  lq({ id: 'lq-shetach', em: '🌳', name: 'Area, perimeter and Pythagoras', topic: 'pitagoras', gen: function () {
    var tr = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]]), sw = Math.random() < .5, a = sw ? tr[1] : tr[0], b = sw ? tr[0] : tr[1], c = tr[2];
    var fp = pick([25, 30, 40, 45]), gp = pick([12, 15, 20]);
    return { ex: 'A rectangular yard ' + mth('ABCD') + '. ' + mth('AB = ' + a) + ' meters, ' + mth('BC = ' + b) + ' meters.<br>Along the diagonal ' + mth('AC') + ' a path was paved, dividing the yard into two triangles.', steps: [
      P('U', a + ' · ' + b, 'What is the area of the yard (in m²)?', a * b, 'Length times width.'),
      P('In the ', 'AC = √(' + a + '² + ' + b + '²)', 'What is the length of the path AC?', c, 'The Pythagorean theorem in triangle ABC.'),
      P('C', a + ' + ' + b + ' + AC', 'What is the perimeter of triangle ABC?', a + b + c, 'Add the three sides.'),
      P('D', '2(' + a + ' + ' + b + ') · ' + fp, 'The whole yard is being fenced. Each meter of fence costs ' + mth(fp) + ' ₪. How much will the fence cost?', 2 * (a + b) * fp, 'The perimeter of the rectangle times the price per meter.'),
      P('A ', F(a + ' · ' + b, 2) + ' · ' + gp, 'Grass is being planted in triangle ABC. Each m² of grass costs ' + mth(gp) + ' ₪. How much will the grass cost?', a * b / 2 * gp, 'The area of the triangle is half the area of the rectangle.')] };
  } });

  // ---------- אחוזים ומודל קווי ----------
  lq({ id: 'lq-ahuzim', em: '％', name: 'Percentages: comparing prices', topic: 'achuzim', gen: function () {
    var P0 = 100 * R(10, 60), d = pick([10, 15, 20, 25]), u = pick([10, 20]), w = pick([10, 15, 20, 25]), A = P0 * (1 - d / 100), B = P0 * (1 + u / 100) * (1 - w / 100);
    if (Math.abs(A - B) < 1) w += 5, B = P0 * (1 + u / 100) * (1 - w / 100);
    var lo = Math.min(A, B), hi = Math.max(A, B), n = pick([3, 4, 6, 10, 12]), f = pick([2, 3, 5]);
    return { ex: 'The price of an electrical appliance is ' + mth(P0.toLocaleString('en-US')) + ' ₪.<br>Store A gives a discount of ' + mth(d + '%') + ' off the price.<br>Store B raised the price by ' + mth(u + '%') + ', and then gave a discount of ' + mth(w + '%') + ' off the new price.', steps: [
      P('U', P0 + ' · ' + rd(1 - d / 100, 2), 'What is the price of the appliance at store A?', A, 'A discount of ' + d + '% means ' + (100 - d) + '% off the price.'),
      P('In the ', P0 + ' · ' + rd(1 + u / 100, 2) + ' · ' + rd(1 - w / 100, 2), 'What is the price of the appliance at store B?', B, 'First raise the price, then take the discount off the new price.', { tol: 0.011 }),
      P('C', F(rd(hi - lo, 2), rd(lo, 2)) + ' · 100', 'By what percentage is the price at the more expensive store higher than the price at the cheaper one? (1 decimal place)', 100 * (hi - lo) / lo, 'Divide the difference by the lower price (the basis for comparison) and multiply by 100.', { tol: 0.06 }),
      P('D', F(rd(lo, 2) + ' · ' + rd(1 + f / 100, 2), n), 'At the cheaper store you can pay in ' + mth(n) + ' equal installments, with a surcharge of ' + mth(f + '%') + ' on the price. How much will each installment be? (2 decimal places)', lo * (1 + f / 100) / n, 'Add ' + f + '% to the lower price, and divide by the number of installments.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-linear', em: '📈', name: 'Linear model: comparing plans', topic: 'kav', gen: function () {
    var c1 = R(5, 15), dl = R(3, 8), c2 = c1 + dl, F2 = 10 * R(0, 5), x0 = R(8, 20), F1 = F2 + dl * x0, u; do { u = R(4, 24); } while (u === x0);
    var Bd = F2 + c2 * R(6, 15) + R(0, c2 - 1);
    return { ex: 'A gym offers two plans:<br>Plan A: a membership fee of ' + mth(F1) + ' ₪ a month, plus ' + mth(c1) + ' ₪ per visit.<br>Plan B: ' + (F2 ? 'a membership fee of ' + mth(F2) + ' ₪ a month, plus ' : '') + mth(c2) + ' ₪ per visit.<br>Let ' + mth('x') + ' be the number of visits per month.', steps: [
      P('U', 'y = ' + F1 + ' + ' + c1 + 'x', 'How much will a Plan A member pay for ' + mth(u) + ' visits a month?', F1 + c1 * u, 'Substitute x = ' + u + '.'),
      P('In the ', 'y = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'How much will a Plan B member pay for ' + mth(u) + ' visits?', F2 + c2 * u, 'Substitute x = ' + u + '.'),
      P('C', F1 + ' + ' + c1 + 'x = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'At a certain number of visits, both plans cost the same. What is that number of visits?', x0, 'Set the two expressions equal and solve.'),
      P('D', (F2 ? F2 + ' + ' : '') + c2 + 'x ≤ ' + Bd, 'A Plan B user has a budget of ' + mth(Bd) + ' ₪ a month. What is the greatest number of visits they can buy?', Math.floor((Bd - F2) / c2), 'Solve the inequality and take the largest whole number.')] };
  } });

  lq({ id: 'lq-quad', em: '🏀', name: 'Quadratic model: throwing a ball', topic: 'parabola', gen: function () {
    var v = pick([10, 20, 30]), h0 = 5 * R(1, 5), tm = v / 10, hm = v * v / 20 + h0, tg = (v + Math.sqrt(v * v + 20 * h0)) / 10;
    return { ex: 'A ball is thrown upward from the roof of a building. The height of the ball above the ground (in meters) after ' + mth('t') + ' seconds is ' + mth('h(t) = −5t² + ' + v + 't + ' + h0) + '.', steps: [
      P('U', 'h(1) = −5 + ' + v + ' + ' + h0, 'What is the height of the ball after one second?', -5 + v + h0, 'Substitute t = 1.'),
      P('In the ', 't = ' + F('−b', '2a') + ' = ' + F(-v, -10), 'After how many seconds does the ball reach its maximum height?', tm, 'The t-coordinate of the parabola\'s vertex.'),
      P('C', 'h(' + tm + ') = ?', 'What is the maximum height of the ball?', hm, 'Substitute the answer from part 2.'),
      P('D', '−5t² + ' + v + 't + ' + h0 + ' = 0', 'After how many seconds does the ball hit the ground? (2 decimal places)', tg, 'Solve the quadratic equation and take the positive solution.', { tol: 0.011 }),
      P('A ', 'h(t) = ' + h0, 'The ball was thrown from a height of ' + mth(h0) + ' meters. How long was the ball above this height?', v / 5, 'Solve h(t) = ' + h0 + ': one of the solutions is t = 0.')] };
  } });

  // ---------- וקטורים ומספרים מרוכבים ----------
  lq({ id: 'lq-vector', em: '➡️', name: 'Vectors in space', topic: 'vektor', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]), u = shuf(Q4.slice(0, 3)).map(function (x) { return x * pick([1, -1]); }), dd = Q4[3], v, cr;
    do { v = [R(-4, 4), R(-4, 4), R(-4, 4)]; cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; } while (!(cr[0] || cr[1] || cr[2]));
    var A = [R(-3, 3), R(-3, 3), R(-3, 3)], B = [A[0] + u[0], A[1] + u[1], A[2] + u[2]], C = [A[0] + v[0], A[1] + v[1], A[2] + v[2]];
    var dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], lv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), ang = Math.acos(dot / (dd * lv)) * 180 / Math.PI;
    var area = Math.sqrt(cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]) / 2;
    return { ex: 'Given the points ' + mth('A' + pt(A[0], A[1], A[2])) + ', ' + mth('B' + pt(B[0], B[1], B[2])) + ', ' + mth('C' + pt(C[0], C[1], C[2])) + '.', steps: [
      P('U', '|AB| = √(' + u.map(p).join('² + ') + '²)', 'Find the length of vector AB.', dd, 'Calculate the components of AB = B − A, then take the square root of the sum of the squares.'),
      P('In the ', 'AB · AC', 'Calculate the dot product of AB and AC.', dot, 'Multiply component by component and add.'),
      P('C', 'cos α = ' + F('AB · AC', '|AB| · |AC|'), 'Find the measure of angle BAC (in degrees, 1 decimal place).', ang, 'Divide the dot product by the product of the lengths.', { tol: 0.15 }),
      P('D', 'S = ½ · |AB| · |AC| · sin α', 'Calculate the area of triangle ABC (2 decimal places).', area, 'Half the product of the lengths times the sine of the angle from part 3.', { tol: 0.03 }),
      P('A ', 'D = B + AC', 'Point D is located so that quadrilateral ABDC is a parallelogram. What is the z-coordinate of D?', A[2] + u[2] + v[2], 'In parallelogram ABDC: BD = AC.')] };
  } });

  lq({ id: 'lq-complex', em: '🌀', name: 'Complex numbers', topic: 'merukav', gen: function () {
    var bs = pick([[3, 4], [4, 3], [5, 12], [12, 5], [3, 4], [4, 3]]), k = bs[0] < 5 && Math.random() < .3 ? 2 : 1, a = bs[0] * k * pick([1, -1]), b = bs[1] * k * pick([1, -1]), r = Math.sqrt(a * a + b * b);
    var th = Math.atan2(b, a) * 180 / Math.PI; if (th < 0) th += 360; var th3 = (3 * th) % 360;
    return { ex: 'Given the complex number ' + mth('z = ' + zs(a, b)) + '.', steps: [
      P('U', '|z| = √(' + p(a) + '² + ' + p(b) + '²)', 'Find the absolute value of z.', r, 'The square root of the sum of the squares of the real and imaginary parts.'),
      P('b (1)', 'z² = (' + zs(a, b) + ')²', 'What is the real part of z²?', a * a - b * b, '(a + bi)² = a² − b² + 2abi.'),
      P('b (2)', 'Im(z²) = 2ab', 'What is the imaginary part of z²?', 2 * a * b, 'Twice the product of the real and imaginary parts.'),
      P('C', 'z · z̄ = |z|²', 'Calculate z times its conjugate.', r * r, 'The product of a number and its conjugate is the square of its absolute value.'),
      P('D', 'tan θ = ' + F(b, a), 'Find the argument of z, between 0° and 360° (1 decimal place).', th, 'First determine which quadrant z is in.', { tol: 0.15 }),
      P('A ', 'arg(z³) = 3θ', 'Find the argument of z³, between 0° and 360° (1 decimal place).', th3, 'By De Moivre\'s theorem, multiply the argument by 3 and subtract 360° as needed.', { tol: 0.4 })] };
  } });

  // מבנה המבחן לדוגמה לכל שאלון, לפי השאלונים של חורף תשפ״ו (תוכנית חדשה): הפרקים, כמה שאלות עונים ונקודות לשאלה.
  // 'short' = שאלה של פרק השאלות הקצרות (שני תרגילים קצרים מנושאי השאלון).
  var LQX = {
    '35172': { pts: 20, n: 6, ch: [['', ['lq-stat6', 'lq-cards', 'lq-ahuzim', 'lq-linear', 'lq-shetach', 'lq-seker']]] },
    '35371': { pts: 22, n: 6, ch: [['', ['lq-gdila3', 'lq-stiya', 'lq-cards', 'lq-prob-tree', 'lq-trig3', 'lq-dimyon']]] },
    '35372': { pts: 27, n: 4, ch: [['Section 1 – Linear programming, analytic geometry', ['lq-lp', 'lq-kav3']], ['Section 2 – Normal distribution, quadratic model, solids in space', ['lq-normal', 'lq-quad', 'lq-merchav']]] },
    '35471': { pts: 20, n: 5, ch: [['Section 1 – Statistics and probability', ['lq-normal', 'lq-regression', 'lq-prob-tree']], ['Section 2 – Geometry', ['lq-circle', 'lq-anakh']], ['Section 3 – Differential and integral calculus', ['lq-poly', 'lq-rational', 'lq-kitzon', 'lq-sqrt']]] },
    '35472': { pts: 100 / 3, n: 3, ch: [['Section 1 – Sequences, solid geometry, growth and decay', ['lq-sidra', 'lq-merchav', 'lq-gdila']], ['Section 2 – Exponential and logarithmic functions', ['lq-exp', 'lq-ln']]] },
    '35571': { pts: 20, n: 5, ch: [['Section 1 – Short questions', ['short']], ['Section 2 – Sequences and probability', ['lq-bernoulli', 'lq-sidra', 'lq-prob-tree']], ['Section 3 – Plane geometry and trigonometry', ['lq-trig-tri', 'lq-circle']], ['Section 4 – Differential and integral calculus', ['lq-trigf', 'lq-sqrt', 'lq-kitzon', 'lq-rational', 'lq-poly']]] },
    '35572': { pts: 100 / 3, n: 3, ch: [['Section 1 – Analytic geometry, vectors, complex numbers', ['lq-vector', 'lq-complex', 'lq-circle']], ['Section 2 – Growth and decay, exponential and logarithmic functions', ['lq-gdila', 'lq-exp', 'lq-ln']]] }
  };
  // בוחר שאלות למבחן: לפחות אחת מכל פרק, ואז משלים באקראי עד מספר השאלות. מחזיר [פרק, מזהה] לפי סדר הפרקים.
  function lqPick(qid) {
    var cfg = LQX[qid], used = {}, out = [], rest = [];
    cfg.ch.forEach(function (c, i) { var id = pick(c[1]); used[id] = 1; out.push([i, id]); });
    cfg.ch.forEach(function (c, i) { c[1].forEach(function (id) { if (!used[id]) rest.push([i, id]); }); });
    shuf(rest);
    while (out.length < cfg.n && rest.length) { var x = rest.pop(); if (used[x[1]]) continue; used[x[1]] = 1; out.push(x); }
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }

  // שאלוני הבגרות, לפי שאלוני קיץ 2025 במאגר משרד החינוך
  var QN = [['35172', '3 units · Exam 35172', 'First exam: data and graphs, statistics and probability, perimeters and areas, Pythagoras, percentages and linear models', 6, 90, 'Six questions, 20 points each. Answer as many as you like and collect up to 100 points. An hour and a half.'],
    ['35371', '3 units · Exam 35371', 'Growth and decay, standard deviation, probability, ratio and similarity, trigonometry, angles and quadrilaterals (including 10th grade material)', 6, 135, 'Six questions, 22 points each. Answer as many as you like and collect up to 100 points. Two and a quarter hours.'],
    ['35372', '3 units · Exam 35372', 'Normal distribution, quadratic model, linear programming, solids in space and the straight line', 4, 135, 'Six questions in two sections. Answer 4, at least one from each section, 27 points per question. Two and a quarter hours.'],
    ['35471', '4 units · Exam 35471', 'Analytic geometry and the circle, functions and derivatives, optimization problems, integrals, trigonometry, statistics, regression, normal distribution and probability', 5, 210, 'Eight questions in three sections. Answer 5, at least one from each section, 20 points per question. Three and a half hours.'],
    ['35472', '4 units · Exam 35472', 'Vectors and solids in space, exponential and logarithmic functions, growth and decay, sequences', 3, 120, 'Five questions in two sections. Answer 3, at least one from each section, 33⅓ points per question. Two hours.'],
    ['35571', '5 units · Exam 35571', 'Analytic geometry and the circle, similarity and Thales, differential and integral calculus, trigonometric functions, sequences and induction, probability and Bernoulli', 5, 225, 'Eight questions in four sections. Answer 5: at least one from the first or second section, and at least one from each of the third and fourth sections. 20 points per question. Three hours and 45 minutes.'],
    ['35572', '5 units · Exam 35572', 'Analytic geometry and conic sections, powers and logarithms, growth and decay, vectors and space, complex numbers', 3, 150, 'Five questions in two sections. Answer 3, at least one from each section, 33⅓ points per question. Two and a half hours.']];
  window.MX = { T: T, QN: QN, LQ: LQ, LQX: LQX, lqPick: lqPick, parseVal: parseVal, gcd: gcd };
  if (DATA_ONLY) return;
  function card(t) {
    var s = st.t[t.id], stars = '';
    for (var i = 1; i <= 3; i++) stars += '<i class="' + (s && s.max >= i ? 'on' : '') + '">★</i>';
    return '<button type="button" class="mx-topic" data-topic="' + t.id + '"><span class="em" aria-hidden="true">' + t.em + '</span><span><b>' + t.name + '</b><small>' + t.grade + (s && s.done ? ' · ' + s.done + ' exercises' : '') + '</small></span><span class="mx-stars" aria-label="Completed steps">' + stars + '</span></button>';
  }
  function renderList() {
    var html = T.filter(function (t) { return !t.bg; }).map(card).join('');
    html += '<h3 class="mx-sec">🎓 For the Bagrut, by exam paper</h3><p class="note">Based on the exam papers for Winter and Summer 5787 (2027, the new curriculum) and on the Ministry of Education\'s teaching recommendations. Before the exam, check this year\'s focus list (mikud). A topic that appears in several exam papers is listed under each of them.</p>';
    QN.forEach(function (qn) {
      var ts2 = T.filter(function (t) { return t.q && t.q.indexOf(qn[0]) > -1; });
      var ex = (st.exams || {})[qn[0]];
      html += '<details class="mx-q"><summary><b>' + qn[1] + '</b><small>' + qn[2] + ' · ' + ts2.length + ' topics</small></summary>' +
        '<p class="note">🕒 On the real exam: ' + qn[5] + '</p>' +
        '<div class="ex-cta"><button type="button" class="btn btn-gold btn-sm" data-exam="' + qn[0] + '">📝 Practice test · ' + LQX[qn[0]].n + ' questions</button>' + (ex ? '<small>Best score: ' + ex.best + '</small>' : '<small>Long questions with parts, like on the exam, with a timer</small>') + '</div>' +
        '<div class="mx-list">' + ts2.map(card).join('') + '</div></details>';
    });
    var old = T.filter(function (t) { return t.bg && !(t.q && t.q.length); });
    if (old.length) html += '<details class="mx-q"><summary><b>Topics from the previous curriculum</b><small>Not on the 5787 exam papers · ' + old.length + ' topics</small></summary><div class="mx-list">' + old.map(card).join('') + '</div></details>';
    $('mx-list').innerHTML = html;
  }
  $('mx-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-topic]'); if (!b) return;
    open(b.dataset.topic, true);
  });
  function open(id, scroll) {
    cur = T.filter(function (t) { return t.id === id; })[0]; if (!cur) return;
    prob = null;
    history.replaceState(null, '', '#' + id);
    $('mx-home').hidden = true; $('mx-topic').hidden = false;
    $('mx-t-name').textContent = cur.name; $('mx-t-grade').textContent = cur.grade;
    $('mx-calc').hidden = !CALC[id];
    var s = ts(id);
    player.load(cur.lesson);
    if (!s.seen) { $('mx-lesson').hidden = false; $('mx-practice').hidden = true; }
    else { $('mx-lesson').hidden = true; $('mx-practice').hidden = false; newProblem(); }
    tabs();
    if (scroll) $('mx-topic').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used({ action: 'open', topic: id });
  }
  // נושאים שבהם צריך מחשבון מדעי: כפתור שפותח מחשבון קטן בתחתית המסך (/limudim/machshevon/?mini=1)
  var CALC = { trigo: 1, gdila: 1, stiya: 1, normalit: 1, handasit: 1, sinusim: 1, merchav: 1, logaritm: 1, 'exp-ln': 1, piramida: 1, 'nefach-sivuv': 1, 'trig-nigzeret': 1, pitagoras: 1, shorashim: 1, etz: 1, vektor: 1, merukav: 1 };
  var calcFrom = null;
  function calcOpen(from) {
    var box = $('mx-calcbox'), fr = $('mx-calcif');
    var want = '/limudim/machshevon/?mini=1' + (from.closest('#mx-exam') ? '&exam=1' : ''); // במבחן: מחשבון כמו בבחינה
    if (fr.getAttribute('src') !== want) fr.setAttribute('src', want);
    calcFrom = from; box.hidden = false; $('mx-calcx').focus();
    used({ action: 'calc_open', topic: cur ? cur.id : 'exam' });
  }
  function calcClose() { $('mx-calcbox').hidden = true; if (calcFrom) calcFrom.focus(); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-calc]'); if (b) calcOpen(b); });
  $('mx-calcx').addEventListener('click', calcClose);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('mx-calcbox').hidden) calcClose(); });
  function tabs() {
    $('mx-tab-l').classList.toggle('on', !$('mx-lesson').hidden);
    $('mx-tab-p').classList.toggle('on', !$('mx-practice').hidden);
  }
  $('mx-tab-l').addEventListener('click', function () { $('mx-practice').hidden = true; $('mx-lesson').hidden = false; tabs(); });
  $('mx-tab-p').addEventListener('click', function () { player.stop(); ts(cur.id).seen = 1; save(KEY, st); $('mx-lesson').hidden = true; $('mx-practice').hidden = false; tabs(); if (!prob) newProblem(); });
  $('mx-back').addEventListener('click', function () { player.stop(); history.replaceState(null, '', location.pathname); $('mx-topic').hidden = true; $('mx-home').hidden = false; prob = null; renderList(); });

  // ---------- נגן השיעור ----------
  var player = (function () {
    var frames = [], i = 0, playing = false, timer = null, voice = null, hasTTS = 'speechSynthesis' in window;
    function pickVoice() {
      if (!hasTTS) return;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^he|^iw/i.test(x.lang); });
      voice = v[0] || null;
      $('mx-snd').hidden = !voice;
      $('mx-novoice').hidden = !!voice;
    }
    if (hasTTS) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } else { $('mx-snd').hidden = true; $('mx-novoice').hidden = false; }
    function show() {
      var f = frames[i];
      var stage = $('mx-stage');
      stage.classList.remove('in'); void stage.offsetWidth;
      stage.innerHTML = '<div class="mx-math" dir="ltr">' + f.m + '</div>';
      stage.classList.add('in');
      $('mx-cap').textContent = f.t;
      $('mx-prog').innerHTML = frames.map(function (x, k) { return '<i class="' + (k < i ? 'd' : k === i ? 'c' : '') + '"></i>'; }).join('');
      $('mx-prev').disabled = i === 0;
      $('mx-next').textContent = i === frames.length - 1 ? 'Practice →' : 'Next ›';
    }
    function sayThenNext() {
      clearTimeout(timer);
      if (!playing) return;
      var t = frames[i].t, done = function () { if (!playing) return; timer = setTimeout(function () { if (i < frames.length - 1) { i++; show(); sayThenNext(); } else { playing = false; btn(); } }, 900); };
      if (voice && st.sound) {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
        var guard = setTimeout(done, t.length * 110 + 4000); // אם הקול נתקע
        u.onend = function () { clearTimeout(guard); done(); };
        speechSynthesis.speak(u);
      } else timer = setTimeout(done, Math.max(2600, t.length * 62));
    }
    function btn() { $('mx-play').textContent = playing ? '⏸ Pause' : (i === frames.length - 1 && !playing ? '↺ Start over' : '▶ Play'); $('mx-play').setAttribute('aria-pressed', playing); }
    function stop() { playing = false; clearTimeout(timer); if (hasTTS) speechSynthesis.cancel(); btn(); }
    $('mx-play').addEventListener('click', function () {
      if (playing) { stop(); return; }
      if (i === frames.length - 1) { i = 0; show(); }
      playing = true; btn(); sayThenNext(); used({ action: 'lesson_play', topic: cur.id });
    });
    $('mx-prev').addEventListener('click', function () { var p2 = playing; stop(); if (i > 0) { i--; show(); } if (p2) { playing = true; btn(); sayThenNext(); } });
    $('mx-next').addEventListener('click', function () {
      var p2 = playing; stop();
      if (i < frames.length - 1) { i++; show(); if (p2) { playing = true; btn(); sayThenNext(); } }
      else $('mx-tab-p').click();
    });
    $('mx-snd').addEventListener('click', function () { st.sound = st.sound ? 0 : 1; save(KEY, st); sndBtn(); if (!st.sound && hasTTS) speechSynthesis.cancel(); });
    function sndBtn() { $('mx-snd').textContent = st.sound ? '🔊 Narration' : '🔇 Sound off'; }
    sndBtn();
    return { load: function (f) { stop(); frames = f; i = 0; show(); btn(); }, stop: stop };
  })();

  // ---------- תרגול ----------
  var prob = null, k = 0, tries = 0, clean = true, busy = false;
  function newProblem() {
    var s = ts(cur.id);
    prob = cur.gen(s.lv); k = 0; tries = 0; clean = true; busy = false;
    $('mx-lv').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-lv="' + n + '" class="' + (n === s.lv ? 'on' : '') + '">Level ' + n + (s.max >= n ? ' ★' : '') + '</button>'; }).join('');
    $('mx-streak').innerHTML = s.lv === 3 && s.max >= 3 ? 'You\'ve completed all the levels! Keep practicing as much as you like.' : '<span>Get ' + (3 - s.streak) + ' more right in a row to reach the next level</span> ' + [0, 1, 2].map(function (n) { return '<i class="' + (n < s.streak ? 'on' : '') + '"></i>'; }).join('');
    $('mx-ex').innerHTML = '<div dir="ltr">' + prob.ex + '</div>';
    $('mx-done').innerHTML = ''; $('mx-end').hidden = true; $('mx-stepbox').hidden = false;
    step();
  }
  function step() {
    var s = prob.steps[k];
    $('mx-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('mx-q').innerHTML = '<span class="pill">Step ' + (k + 1) + ' of ' + prob.steps.length + '</span> ' + s.q;
    $('mx-in').value = ''; $('mx-fb').textContent = ''; $('mx-fb').className = 'mx-fb'; $('mx-hint').hidden = true; tries = 0;
    try { $('mx-in').focus({ preventScroll: true }); } catch (e) {}
  }
  function fmtAns(s) {
    if (s.fr) return s.fr[1] === 1 ? num(s.fr[0]) : s.fr[0] + '/' + s.fr[1];
    if (Number.isInteger(s.a)) return num(s.a);
    var a = Math.round(s.a * 1000) / 1000;
    if (Math.abs(a - s.a) < 1e-9) return num(a);
    for (var d = 2; d <= 24; d++) { var n = Math.round(s.a * d); if (Math.abs(n / d - s.a) < 1e-9) return n + '/' + d; }
    return String(a);
  }
  function finishStep(right) {
    var s = prob.steps[k];
    $('mx-done').insertAdjacentHTML('beforeend', '<li class="' + (right ? '' : 'shown') + '"><div dir="ltr">' + s.show.replace(/<\/?mark>/g, '') + '</div><span>' + (right ? '✓ ' : '👀 ') + '<bdi dir="ltr">' + esc(fmtAns(s).replace(/^-/, '−')) + '</bdi></span></li>');
    k++;
    if (k < prob.steps.length) { step(); return; }
    // סוף התרגיל
    var t = ts(cur.id), msg, up = false;
    t.done++;
    if (clean) {
      t.streak++;
      if (t.streak >= 3) {
        t.streak = 0;
        if (t.lv > t.max) t.max = t.lv;
        up = true;
        if (t.lv < 3) { t.lv++; msg = '🎉 You\'ve moved up to level ' + t.lv + '! The exercises will be a bit more challenging.'; }
        else msg = '🏆 You\'ve completed the highest level in this topic. Well done!';
        used({ action: 'level_up', topic: cur.id, lv: t.lv });
      } else msg = pick(['Excellent! You solved it on your own.', 'Very nice!', 'Correct! Exactly right.', 'Well done!']);
    } else { t.streak = 0; msg = 'You\'ve finished the exercise. In the next one, let\'s try doing all the steps on your own.'; }
    save(KEY, st);
    $('mx-stepbox').hidden = true; $('mx-end').hidden = false;
    $('mx-end-msg').innerHTML = '<div class="mx-fin" dir="ltr">' + (prob.fin || fmtAns(prob.steps[prob.steps.length - 1])) + '</div><p>' + msg + '</p>' +
      (up && cur.bg ? '<div class="mx-support"><p>💛 The tools here are free and take many hours of work to build. If they help you prepare for the Bagrut, you can help keep the project going, even with a small amount.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Support the project</a></div>' : '');
    try { $('mx-nextp').focus({ preventScroll: true }); } catch (e) {}
    used({ action: 'solved', topic: cur.id, clean: clean ? 1 : 0, lv: t.lv });
    // התקדמות יומית: תרגיל שנפתר = יום של תרגול (assets/hitkadmut.js). כשכבר מוצגת בקשת התמיכה של עליית שלב – רק סופרים
    if (window.HK) { if (up && cur.bg) HK.mark('matematika', 5, 'matematika'); else HK.done('matematika', { el: $('mx-hk'), title: 'Another day of practice ✓', help: 'Practice here is free and ad-free', share: 'Today I practiced math step by step, with a short lesson and hints. Free:' }); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  $('mx-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !prob || k >= prob.steps.length) return;
    var s = prob.steps[k], raw = $('mx-in').value;
    if (!raw.trim()) { $('mx-fb').textContent = 'Type a number in the box and click "Check".'; return; }
    var v = parseVal(raw);
    if (isNaN(v)) { $('mx-fb').textContent = 'I couldn\'t read that number. You can type, for example, 12, ‎-3, 2.5 or 3/4.'; $('mx-fb').className = 'mx-fb no'; return; }
    var tol = s.tol || 1e-6;
    // תשובה שהיא שבר שלא נגמר (כמו 20/21): מקבלים גם עיגול לשתי ספרות אחרי הנקודה
    if (!s.tol && Math.abs(Math.round(s.a * 1000) / 1000 - s.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
    if (Math.abs(v - s.a) <= tol) {
      if (s.fr && raw.indexOf('/') > -1) {
        var q = raw.replace(/\s/g, '').replace(/[−–]/g, '-').split('/');
        if (gcd(+q[0], +q[1]) !== 1) { $('mx-fb').textContent = 'That\'s basically right, but it can be reduced further. Divide by the same number again.'; $('mx-fb').className = 'mx-fb no'; return; }
      }
      finishStep(true);
    } else {
      tries++; clean = false;
      if (tries === 1) { $('mx-fb').textContent = 'Not yet. Try again; there\'s a hint below.'; $('mx-hint').hidden = false; $('mx-hint').textContent = '💡 ' + s.hint; }
      else { $('mx-fb').textContent = 'Not that one either. Here\'s the answer, and on to the next step.'; busy = true; setTimeout(function () { busy = false; finishStep(false); }, 1300); }
      $('mx-fb').className = 'mx-fb no';
    }
  });
  $('mx-hintbtn').addEventListener('click', function () { clean = false; $('mx-hint').hidden = false; $('mx-hint').textContent = '💡 ' + prob.steps[k].hint; });
  $('mx-show').addEventListener('click', function () { if (busy || k >= prob.steps.length) return; clean = false; finishStep(false); });
  $('mx-nextp').addEventListener('click', newProblem);
  $('mx-end').addEventListener('click', function (e) { if (e.target.closest('[data-support]')) used({ action: 'support_click', topic: cur.id }); });
  $('mx-lv').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lv]'); if (!b) return;
    var t = ts(cur.id); t.lv = +b.dataset.lv; t.streak = 0; save(KEY, st); newProblem();
  });
  $('mx-reset').addEventListener('click', function () {
    var t = ts(cur.id); t.lv = 1; t.streak = 0; save(KEY, st); newProblem();
  });

  // =====================================================================
  //  מבחן לדוגמה לפי שאלון: שאלות ארוכות עם סעיפים במבנה של הבחינה, בלי רמזים, עם שעון וציון
  // =====================================================================
  var EX = null, exTimer = null;
  var THREE = ['35172', '35371', '35372'];
  function examTopics(qid) { return T.filter(function (t) { return t.q && t.q.indexOf(qid) > -1; }); }
  function mmss(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + pad2(s % 60); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function rightAns(s, raw) {
    var v = parseVal(raw); if (isNaN(v)) return null;
    var tol = s.tol || 1e-6;
    if (!s.tol && Math.abs(Math.round(s.a * 1000) / 1000 - s.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
    return Math.abs(v - s.a) <= tol;
  }
  // שאלה במבחן: שאלה ארוכה מהמאגר (LQ), או שאלת "שאלות קצרות" שבנויה משני תרגילים קצרים מנושאי השאלון
  function lqItem(qid, chName, id, lv) {
    var L = ['U', 'In the '];
    if (id === 'short') {
      var tt = shuf(examTopics(qid).slice()).slice(0, 2), ps = tt.map(function (t) { return t.gen(lv); }), steps = [];
      ps.forEach(function (pr, n) { pr.steps.forEach(function (s, j) { var o = {}; for (var kk in s) o[kk] = s[kk]; o.sec = L[n] + (pr.steps.length > 1 ? ' (' + (j + 1) + ')' : ''); steps.push(o); }); });
      return { t: { id: tt[0].id, em: '✏️', name: 'Short questions: ' + tt[0].name + ' · ' + tt[1].name }, ch: chName, long: 1, p: { steps: steps, ex: ps.map(function (pr, n) { return '<b>' + L[n] + '. ' + tt[n].name + '</b><div class="mx-ex" dir="ltr" style="margin:.3rem 0 .7rem">' + pr.ex + '</div>'; }).join('') }, k: 0, ok: 0, log: [] };
    }
    var o = LQ[id], has = T.some(function (x) { return x.id === o.topic; });
    return { t: { id: has ? o.topic : '', em: o.em, name: o.name }, ch: chName, long: 1, p: o.gen(), k: 0, ok: 0, log: [] };
  }
  function ptsTxt(v) { return Math.abs(v - 100 / 3) < 1e-9 ? '33⅓' : String(Math.round(v * 10) / 10); }
  function startExam(qid) {
    var qn = QN.filter(function (x) { return x[0] === qid; })[0], lv = THREE.indexOf(qid) > -1 ? 2 : 3, cfg = LQX[qid];
    EX = { qid: qid, name: qn[1], lv: lv, i: 0, start: Date.now(), done: false, pts: cfg.pts, items: lqPick(qid).map(function (x) { return lqItem(qid, cfg.ch[x[0]][0], x[1], lv); }) };
    player.stop(); $('mx-home').hidden = true; $('mx-topic').hidden = true; $('mx-exam').hidden = false;
    $('ex-title').textContent = 'Practice test · ' + qn[1];
    $('ex-rec').textContent = 'On the real exam: ' + (qn[5] || '');
    clearInterval(exTimer); exTimer = setInterval(function () { if (EX && !EX.done) $('ex-time').textContent = '⏱ ' + mmss(Date.now() - EX.start); }, 1000);
    $('ex-time').textContent = '⏱ 0:00';
    exRender(); $('mx-exam').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used({ action: 'exam_start', q: qid });
  }
  function exRender() {
    var it = EX.items[EX.i], s = it.p.steps[it.k];
    $('ex-prog').innerHTML = EX.items.map(function (x, n) { return '<i class="' + (n < EX.i ? 'd' : n === EX.i ? 'c' : '') + '"></i>'; }).join('');
    $('ex-head').innerHTML = '<span class="pill">Question ' + (EX.i + 1) + ' of ' + EX.items.length + '</span> ' + (it.ch ? '<small class="muted">' + it.ch + '</small>' : '') + '<br>' + it.t.em + ' ' + it.t.name + ' <small class="muted">· ' + ptsTxt(EX.pts) + ' points</small>';
    var giv = it.p.steps.slice(0, it.k + 1).filter(function (x) { return x.given; }).map(function (x) { return '<p style="margin:.55rem 0 0">📌 ' + x.given + '</p>'; }).join('');
    $('ex-ex').innerHTML = it.long ? '<div class="he" dir="rtl" style="text-align:right">' + it.p.ex + giv + '</div>' : '<div dir="ltr">' + it.p.ex + '</div>';
    $('ex-done').innerHTML = it.log.map(function (l) { return '<li class="' + (l.ok ? '' : 'shown') + '"><div dir="ltr">' + l.show + '</div><span>' + (l.sec ? 'Part ' + l.sec + ': ' : '') + (l.ok ? '✓ ' : '✗ ') + '<bdi dir="ltr">' + esc(l.a) + '</bdi></span></li>'; }).join('');
    $('ex-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('ex-q').innerHTML = '<span class="pill">' + (s.sec ? 'Part ' + s.sec : 'Part ' + (it.k + 1) + ' of ' + it.p.steps.length) + '</span> ' + s.q;
    $('ex-in').value = ''; $('ex-fb').textContent = '';
    try { $('ex-in').focus({ preventScroll: true }); } catch (e) {}
  }
  function exNext() {
    var it = EX.items[EX.i];
    if (it.k < it.p.steps.length) { exRender(); return; }
    EX.i++;
    if (EX.i < EX.items.length) { exRender(); window.scrollTo({ top: $('mx-exam').offsetTop - 10, behavior: 'smooth' }); return; }
    exFinish();
  }
  $('ex-form').addEventListener('submit', function (e) {
    e.preventDefault(); if (!EX || EX.done) return;
    var it = EX.items[EX.i], s = it.p.steps[it.k], raw = $('ex-in').value;
    if (!raw.trim()) { $('ex-fb').textContent = 'Type an answer, or click "Skip".'; return; }
    var r = rightAns(s, raw);
    if (r === null) { $('ex-fb').textContent = 'I couldn\'t read that number. For example: 12, ‎-3, 2.5 or 3/4.'; return; }
    it.log.push({ sec: s.sec, show: s.show.replace(/<\/?mark>/g, ''), a: fmtAns(s).replace(/^-/, '−'), ok: r });
    if (r) it.ok++;
    it.k++; exNext();
  });
  $('ex-skip').addEventListener('click', function () {
    if (!EX || EX.done) return;
    var it = EX.items[EX.i];
    while (it.k < it.p.steps.length) { var s = it.p.steps[it.k]; it.log.push({ sec: s.sec, show: s.show.replace(/<\/?mark>/g, ''), a: fmtAns(s).replace(/^-/, '−'), ok: false }); it.k++; }
    exNext();
  });
  function exFinish() {
    EX.done = true; clearInterval(exTimer);
    var score = 0; // כמו בבחינה: נקודות לשאלה לפי חלק הסעיפים שנפתרו נכון, ועד 100 נקודות
    EX.items.forEach(function (it) { score += EX.pts * it.ok / it.p.steps.length; });
    score = Math.min(100, Math.round(score));
    var time = Date.now() - EX.start;
    st.exams = st.exams || {};
    var prev = st.exams[EX.qid] || {};
    st.exams[EX.qid] = { best: Math.max(prev.best || 0, score), last: score, n: (prev.n || 0) + 1 };
    save(KEY, st);
    var weak = EX.items.filter(function (it) { return it.ok < it.p.steps.length; });
    var msg = score >= 90 ? 'Excellent! You\'re ready for this exam paper.' : score >= 70 ? 'Very nice. A little more practice on the topics below and you\'re there.' : score >= 50 ? 'A good start. Every topic you practice now will raise your score.' : 'That\'s exactly what this is for: knowing where to start. We\'ll practice one topic after another, then come back to the test.';
    $('ex-run').hidden = true; $('ex-end').hidden = false;
    $('ex-end').innerHTML = '<div class="ex-score"><b>' + score + '</b><span>out of 100</span></div>' +
      '<p class="ex-meta">' + EX.name + ' · ' + EX.items.length + ' questions · ⏱ ' + mmss(time) + (prev.best != null ? ' · Your best score so far: ' + st.exams[EX.qid].best : '') + '</p>' +
      '<p class="ex-msg">' + msg + '</p>' +
      '<ul class="ex-res">' + EX.items.map(function (it) {
        var full = it.ok === it.p.steps.length;
        return '<li><span>' + (full ? '✓' : it.ok ? '◐' : '✗') + ' ' + it.t.name + '</span><small>' + it.ok + '/' + it.p.steps.length + ' parts · ' + ptsTxt(EX.pts * it.ok / it.p.steps.length) + ' pts</small>' + (full || !it.t.id ? '' : '<button type="button" class="linkish" data-topic="' + it.t.id + '">Practice</button>') + '</li>';
      }).join('') + '</ul>' +
      (weak.length ? '<p class="note">Clicking "Practice" opens the lesson and exercises for that topic.</p>' : '') +
      '<div class="btns c"><button class="btn btn-gold" type="button" id="ex-again">New test for the same exam paper</button><button class="btn btn-line" type="button" id="ex-home">All topics</button></div>' +
      '<div class="mx-support"><p>💛 The tools here are free and take many hours of work to build. If they help you prepare for the Bagrut, you can help keep the project going, even with a small amount.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Support the project</a></div>';
    window.scrollTo({ top: $('mx-exam').offsetTop - 10, behavior: 'smooth' });
    used({ action: 'exam_done', q: EX.qid, score: score, mins: Math.round(time / 60000) });
  }
  function exExit() { clearInterval(exTimer); EX = null; $('mx-exam').hidden = true; $('mx-home').hidden = false; $('ex-run').hidden = false; $('ex-end').hidden = true; history.replaceState(null, '', location.pathname); renderList(); }
  $('mx-exam').addEventListener('click', function (e) {
    if (e.target.id === 'ex-quit') { if (EX && !EX.done && !confirm('Leave the test? Your progress on this test won\'t be saved.')) return; exExit(); return; }
    if (e.target.id === 'ex-again') { var q = EX.qid; $('ex-run').hidden = false; $('ex-end').hidden = true; startExam(q); return; }
    if (e.target.id === 'ex-home') { exExit(); return; }
    if (e.target.closest('[data-support]')) { used({ action: 'support_click', topic: 'exam' }); return; }
    var b = e.target.closest('[data-topic]'); if (b) { var id = b.dataset.topic; exExit(); open(id, true); }
  });
  $('mx-list').addEventListener('click', function (e) { var b = e.target.closest('[data-exam]'); if (b) startExam(b.dataset.exam); });

  renderList();
  var h = location.hash.slice(1);
  if (h && T.some(function (t) { return t.id === h; })) open(h, false);
  window.__mx = { T: T, parseVal: parseVal, step: function () { return prob && prob.steps[k]; }, exStep: function () { return EX && !EX.done && EX.items[EX.i].p.steps[EX.items[EX.i].k]; } }; // לבדיקות
})();
