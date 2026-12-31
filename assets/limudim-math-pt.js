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
  var TRI = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L190 140 L30 20 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M30 124 h16 v16" fill="none" stroke="#dcb769" stroke-width="2"/><text x="110" y="162" fill="#eef1f8" font-size="18" text-anchor="middle">b = 4</text><text x="8" y="85" fill="#eef1f8" font-size="18">a = 3</text><text x="122" y="70" fill="#ecca83" font-size="18">c = ?</text><text x="100" y="40" fill="#a1abc2" font-size="12">hipotenusa</text></svg>';
  var SQ = '<svg viewBox="0 0 260 250" class="mx-svg" aria-hidden="true"><g transform="translate(60,40)"><path d="M0 120 L80 120 L0 60 Z" fill="none" stroke="#86c5e6" stroke-width="2.5"/><rect x="-60" y="60" width="60" height="60" fill="rgba(127,209,168,.25)" stroke="#7fd1a8"/><text x="-30" y="96" fill="#eef1f8" font-size="15" text-anchor="middle">9</text><rect x="0" y="120" width="80" height="80" fill="rgba(134,197,230,.22)" stroke="#86c5e6"/><text x="40" y="165" fill="#eef1f8" font-size="15" text-anchor="middle">16</text><path d="M0 60 L80 120 L140 40 L60 -20 Z" fill="rgba(220,183,105,.22)" stroke="#dcb769"/><text x="70" y="55" fill="#ecca83" font-size="16" text-anchor="middle">25</text></g></svg>';

  // =====================================================================
  //  הנושאים
  // =====================================================================
  var T = [];

  // ---------- 1. סדר פעולות חשבון ----------
  T.push({ id: 'seder', em: '🧮', name: 'Ordem das Operações', grade: 'Anos 3–6',
    lesson: [
      { m: '3 + 4 × 2 = ?', t: 'Quanto é três mais quatro vezes dois? Muita gente responde catorze. Vamos ver por que a resposta é onze.' },
      { m: heB('<ol class="mx-rules"><li><b>Parênteses</b> ( )</li><li><b>Multiplicação e divisão</b> × ÷</li><li><b>Adição e subtração</b> + −</li></ol>'), t: 'Há uma ordem definida. Primeiro, o que está dentro dos parênteses. Depois, multiplicação e divisão. Só no final, adição e subtração.' },
      { m: '3 + ' + M('4 × 2'), t: 'Nosso problema não tem parênteses, então começamos pela multiplicação: quatro vezes dois.' },
      { m: '3 + ' + M('8'), t: 'Quatro vezes dois é oito. Substituímos a multiplicação pelo resultado.' },
      { m: '3 + 8 = <b class="ok">11</b>', t: 'E só agora somamos: três mais oito, onze.' },
      { m: M('(3 + 4)') + ' × 2 = 7 × 2 = <b class="ok">14</b>', t: 'E se quisermos somar primeiro? Colocamos parênteses. Os parênteses dizem: calcule isto primeiro. Agora obtemos catorze.' },
      { m: '20 − ' + M('6 ÷ 2') + ' + 1<br>20 − 3 + 1 = <b class="ok">18</b>', t: 'Mais uma regra: quando há várias operações no mesmo nível, como subtração e adição, seguimos a ordem em que o problema está escrito, da esquerda para a direita.' },
      { m: he('Sua vez! Uma operação em cada passo.'), t: 'Agora é sua vez. Em cada passo, calcule apenas uma operação, e o problema fica mais curto sozinho.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 20), b = R(2, 9), c = R(2, 9);
        if (Math.random() < .5) return { ex: a + ' + ' + b + ' × ' + c, steps: [
          { show: a + ' + ' + M(b + ' × ' + c), q: 'O que calculamos primeiro? Qual é ' + b + ' × ' + c + '?', a: b * c, hint: 'A multiplicação vem antes da adição. Comece com ' + b + ' × ' + c + '.' },
          { show: a + ' + ' + M(b * c), q: 'E agora: ' + a + ' + ' + (b * c) + ' = ?', a: a + b * c, hint: 'Só falta a adição.' }] };
        a = R(1, b * c - 1);
        return { ex: b + ' × ' + c + ' − ' + a, steps: [
          { show: M(b + ' × ' + c) + ' − ' + a, q: 'O que calculamos primeiro? Qual é ' + b + ' × ' + c + '?', a: b * c, hint: 'A multiplicação vem antes da subtração.' },
          { show: M(b * c) + ' − ' + a, q: (b * c) + ' − ' + a + ' = ?', a: b * c - a, hint: 'Só falta a subtração.' }] };
      }
      if (lv === 2) {
        var x = R(2, 12), y = R(2, 12), z = R(2, 6), w = R(1, (x + y) * z - 1);
        return { ex: '(' + x + ' + ' + y + ') × ' + z + ' − ' + w, steps: [
          { show: M('(' + x + ' + ' + y + ')') + ' × ' + z + ' − ' + w, q: 'Primeiro os parênteses: ' + x + ' + ' + y + ' = ?', a: x + y, hint: 'O que está dentro dos parênteses vem sempre primeiro.' },
          { show: M((x + y) + ' × ' + z) + ' − ' + w, q: 'Agora a multiplicação: ' + (x + y) + ' × ' + z + ' = ?', a: (x + y) * z, hint: 'Multiplicação antes da subtração.' },
          { show: M((x + y) * z) + ' − ' + w, q: ((x + y) * z) + ' − ' + w + ' = ?', a: (x + y) * z - w, hint: 'Só falta a subtração.' }] };
      }
      var e = R(2, 9), d = e * R(2, 9), bb = R(5, 15), cc = R(1, bb - 1), aa = R(2, 6);
      return { ex: aa + ' × (' + bb + ' − ' + cc + ') + ' + d + ' ÷ ' + e, steps: [
        { show: aa + ' × ' + M('(' + bb + ' − ' + cc + ')') + ' + ' + d + ' ÷ ' + e, q: 'Primeiro os parênteses: ' + bb + ' − ' + cc + ' = ?', a: bb - cc, hint: 'Primeiro os parênteses.' },
        { show: M(aa + ' × ' + (bb - cc)) + ' + ' + d + ' ÷ ' + e, q: 'Multiplicação: ' + aa + ' × ' + (bb - cc) + ' = ?', a: aa * (bb - cc), hint: 'Multiplicação e divisão vêm antes da adição. Comece pela que está mais à esquerda.' },
        { show: (aa * (bb - cc)) + ' + ' + M(d + ' ÷ ' + e), q: 'Divisão: ' + d + ' ÷ ' + e + ' = ?', a: d / e, hint: 'A divisão também vem antes da adição.' },
        { show: M((aa * (bb - cc)) + ' + ' + (d / e)), q: 'E por fim: ' + (aa * (bb - cc)) + ' + ' + (d / e) + ' = ?', a: aa * (bb - cc) + d / e, hint: 'Só falta a adição.' }] };
    } });

  // ---------- 2. חיבור וחיסור שברים ----------
  function simplifyStep(n, d) {
    var g = gcd(n, d);
    if (g === 1) return null;
    return { show: F(n, d), q: 'Podemos simplificar: divida o numerador e o denominador por ' + g + '. Qual é a fração simplificada?', a: n / d, fr: [n / g, d / g], hint: n + ' ÷ ' + g + ' = ' + (n / g) + ', e ' + d + ' ÷ ' + g + ' = ' + (d / g) + '. Escrevemos assim: ' + (n / g) + '/' + (d / g) };
  }
  T.push({ id: 'shvarim', em: '🍕', name: 'Adição e subtração de frações', grade: 'Anos 4–6',
    lesson: [
      { m: F(1, 2) + ' + ' + F(1, 3) + ' = ?', t: 'Quanto é meio mais um terço? Não podemos somar os números como estão, porque as partes têm tamanhos diferentes.' },
      { m: bars([[1, 2], [1, 3, ' b']]), t: 'Meio é uma parte grande, e um terço é menor. Para somar, precisamos cortar as duas em partes do mesmo tamanho.' },
      { m: bars([[3, 6], [2, 6, ' b']]) + he('Denominador comum: <b>6</b>'), t: 'Seis é divisível por dois e por três. Esse é o denominador comum. Meio é três sextos, e um terço é dois sextos.' },
      { m: F(1, 2) + ' = ' + F('1 × 3', '2 × 3') + ' = ' + F(3, 6), t: 'O que fazemos com o denominador, fazemos também com o numerador. Multiplicamos o denominador por três, então multiplicamos o numerador por três também.' },
      { m: F(3, 6) + ' + ' + F(2, 6) + ' = ' + F(M(5), 6), t: 'Agora as partes têm o mesmo tamanho. Somamos apenas os numeradores: três mais dois, cinco. O denominador continua seis.' },
      { m: F(2, 8) + ' = ' + F('2 ÷ 2', '8 ÷ 2') + ' = ' + F(1, 4), t: 'No final, verifique se é possível simplificar: divida o numerador e o denominador pelo mesmo número. Dois oitavos é um quarto.' },
      { m: heB('<ol class="mx-rules"><li>Denominador comum</li><li>Expandir cada fração</li><li>Somar os numeradores</li><li>Simplificar</li></ol>'), t: 'A ordem: encontre um denominador comum, expanda cada fração, some os numeradores e simplifique.' }
    ],
    gen: function (lv) {
      var a, b, c, d, st = [], s;
      if (lv === 1) {
        d = R(3, 12); do { a = R(1, d - 1); c = R(1, d - 1); } while (gcd(a, d) !== 1 || gcd(c, d) !== 1);
        st.push({ show: F(a, d) + ' + ' + F(c, d), q: 'O denominador é o mesmo. Qual é ' + a + ' + ' + c + ' (a soma dos numeradores)?', a: a + c, hint: 'Quando os denominadores são iguais, somamos apenas os numeradores. O denominador continua ' + d + '.' });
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
        st.push({ show: F(a, b) + op + F(c, d), q: 'O denominador comum é ' + d + '. Por quanto multiplicamos ' + b + ' para obter ' + d + '?', a: L / b, hint: d + ' ÷ ' + b + ' = ?' });
      } else {
        st.push({ show: F(a, b) + op + F(c, d), q: 'Qual é o menor denominador comum de ' + b + ' e ' + d + '?', a: L, hint: 'O menor número divisível por ' + b + ' e ' + d + '. Tente os múltiplos de ' + Math.max(b, d) + '.' });
      }
      st.push({ show: F(a, b) + ' = ' + F(a + ' × ' + (L / b), b + ' × ' + (L / b)), q: 'Qual é o novo numerador de ' + a + '/' + b + '?', a: n1, hint: 'Multiplique o numerador ' + a + ' pelo mesmo número pelo qual multiplicamos o denominador: ' + (L / b) + '.' });
      if (L !== d) st.push({ show: F(c, d) + ' = ' + F(c + ' × ' + (L / d), d + ' × ' + (L / d)), q: 'E qual é o novo numerador de ' + c + '/' + d + '?', a: n2, hint: 'Multiplique ' + c + ' em ' + (L / d) + '.' });
      st.push({ show: F(n1, L) + op + F(n2, L), q: (minus ? 'Subtrair' : 'Somar') + ' os numeradores: ' + n1 + op + n2 + ' = ?', a: sum, hint: 'O denominador continua ' + L + '. Trabalhamos apenas com os numeradores.' });
      s = simplifyStep(sum, L); if (s) st.push(s);
      return { ex: F(a, b) + op + F(c, d), steps: st, fin: fracVal(sum, L) };
    } });

  // ---------- 3. אחוזים ----------
  T.push({ id: 'achuzim', em: '％', name: 'Porcentagens', grade: 'Anos 6 e 8', q: ['35172', '35371'],
    lesson: [
      { m: '25% ' + he('de') + ' 80 = ?', t: 'Porcentagem significa partes de cem. Vinte e cinco por cento são vinte e cinco partes de cem.' },
      { m: grid100(25), t: 'Imagine o número como cem quadradinhos. Vinte e cinco por cento são vinte e cinco quadradinhos dos cem.' },
      { m: '1% = 80 ÷ 100 = ' + M('0.8'), t: 'Comece com um por cento: divida por cem. Um por cento de oitenta é zero vírgula oito.' },
      { m: '25% = 0.8 × 25 = <b class="ok">20</b>', t: 'Agora multiplique pelo número de por cento. Zero vírgula oito vezes vinte e cinco é vinte.' },
      { m: '10% → ÷10<br>50% → ÷2<br>25% → ÷4', t: 'Atalhos: dez por cento significa dividir por dez, cinquenta por cento é a metade, e vinte e cinco por cento é um quarto.' },
      { m: he('Um desconto de 20% em ₪150') + '<br>150 − 30 = <b class="ok">120 ₪</b>', t: 'Com desconto, calculamos quantos shekels saem e subtraímos esse valor do preço. Vinte por cento de cento e cinquenta é trinta, restando cento e vinte.' },
      { m: he('Quanto por cento é 12 de 48?') + '<br>12 ÷ 48 = 0.25 → <b class="ok">25%</b>', t: 'E ao contrário: quanto por cento um número é de outro? Divida e depois multiplique por cem.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var X = pick([10, 20, 25, 50, 5, 15, 30, 40, 75]), Y = (100 / gcd(X, 100)) * R(1, 12);
        if (Y < 20) Y *= 10;
        return { ex: X + '% ' + he('de') + ' ' + Y, steps: [
          { show: '1% = ' + Y + ' ÷ 100', q: 'Qual é um por cento de ' + Y + '? (' + Y + ' ÷ 100)', a: Y / 100, hint: 'Divida por cem: mova a vírgula duas casas para a esquerda.' },
          { show: X + '% = ' + (Y / 100) + ' × ' + X, q: 'Agora multiplique por ' + X + ': ' + (Y / 100) + ' × ' + X + ' = ?', a: Y * X / 100, hint: 'Você pode multiplicar ' + Y + ' × ' + X + ' e dividir por cem.' }] };
      }
      if (lv === 2) {
        var Xp = pick([10, 15, 20, 25, 30, 40, 50]), P = (100 / gcd(Xp, 100)) * R(2, 20), off = P * Xp / 100;
        return { ex: he('Preço ' + P + ' ₪, desconto de ' + Xp + '%. Quanto você paga?'), steps: [
          { show: Xp + '% ' + he('de') + ' ' + P, q: 'Quantos shekels saem? (' + Xp + '% de ' + P + ')', a: off, hint: 'Um por cento é ' + (P / 100) + '. Multiplique por ' + Xp + '.' },
          { show: P + ' − ' + off, q: 'Quanto você paga depois do desconto?', a: P - off, hint: 'Subtraia o desconto do preço.' }] };
      }
      var B = pick([20, 25, 40, 50, 80, 200, 250, 400]), pc = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), A = B * pc / 100;
      if (A !== Math.round(A)) { B = 200; A = 2 * pc; }
      return { ex: he('Quanto por cento é ' + A + ' de ' + B + '?'), steps: [
        { show: A + ' ÷ ' + B, q: 'Divida: ' + A + ' ÷ ' + B + ' = ? (uma fração também serve)', a: A / B, hint: 'Você pode escrever ' + A + '/' + B + ', ou calcular como decimal.' },
        { show: (A / B) + ' × 100', q: 'Multiplique por cem. Quanto por cento é?', a: pc, hint: 'Mova a vírgula duas casas para a direita.' }] };
    } });

  // ---------- 4. משוואה ממעלה ראשונה ----------
  T.push({ id: 'mishvaa', em: '⚖️', name: 'Equações com uma incógnita', grade: 'Anos 7–8', q: ['35172'],
    lesson: [
      { m: '2x + 3 = 11', t: 'Uma equação é como uma balança. O que está à esquerda do sinal de igual pesa exatamente o mesmo que o que está à direita.' },
      { m: '<span class="mx-scale">⚖️</span><br>2x + 3 = 11', t: 'O objetivo: isolar o x. E o que fazemos de um lado, fazemos também do outro, para a balança continuar em equilíbrio.' },
      { m: '2x + 3 ' + M('− 3') + ' = 11 ' + M('− 3'), t: 'Primeiro, eliminamos o três: subtraia três dos dois lados.' },
      { m: '2x = 8', t: 'Sobra: dois x é igual a oito.' },
      { m: '2x ' + M('÷ 2') + ' = 8 ' + M('÷ 2'), t: 'Dois x é dois vezes x. A operação inversa da multiplicação é a divisão, então dividimos os dois lados por dois.' },
      { m: 'x = <b class="ok">4</b>', t: 'x é igual a quatro.' },
      { m: he('Verificação:') + ' 2·4 + 3 = 11 ✓', t: 'Você sempre pode conferir: substitua x por quatro, e obtém onze. Correto!' },
      { m: '5x + 2 = 3x + 10<br>5x − 3x = 10 − 2<br>2x = 8', t: 'Quando há x dos dois lados, passe todos os x para um lado e todos os números para o outro. O que troca de lado muda de sinal.' }
    ],
    gen: function (lv) {
      var x = nz(-9, 9);
      if (lv === 1) {
        var b = nz(-15, 15), c = x + b;
        return { ex: lin(1, b) + ' = ' + num(c), steps: [
          { show: lin(1, b) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)) + ' = ' + num(c) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)), q: (b > 0 ? 'Subtraia ' + b : 'Some ' + (-b)) + ' dos dois lados. x = ?', a: x, hint: 'x = ' + num(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var a = R(2, 9) * (Math.random() < .2 ? -1 : 1), bb = nz(-15, 15), cc = a * x + bb;
        return { ex: lin(a, bb) + ' = ' + num(cc), steps: [
          { show: lin(a, bb) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)) + ' = ' + num(cc) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)), q: 'Elimine ' + num(bb) + '. ' + lin(a, 0) + ' = ?', a: cc - bb, hint: num(cc) + (bb > 0 ? ' − ' + bb : ' + ' + (-bb)) + ' = ?' },
          { show: lin(a, 0) + ' = ' + num(cc - bb), q: 'Divida os dois lados por ' + num(a) + '. x = ?', a: x, hint: num(cc - bb) + ' ÷ ' + p(a) + ' = ?' }], fin: 'x = ' + num(x) };
      }
      var A, C; do { A = nz(-6, 9); C = nz(-6, 9); } while (A === C);
      var B1 = nz(-12, 12), D = (A - C) * x + B1;
      return { ex: lin(A, B1) + ' = ' + lin(C, D), steps: [
        { show: lin(A, 0) + ' ' + M(C < 0 ? '+ ' + lin(-C, 0) : '− ' + lin(C, 0)) + ' = ' + num(D) + ' ' + M(B1 < 0 ? '+ ' + (-B1) : '− ' + B1), q: 'Passe os x para a esquerda e os números para a direita. Quantos x sobram? (' + num(A) + ' − ' + p(C) + ')', a: A - C, hint: 'Subtraia a quantidade de x do lado direito da quantidade do lado esquerdo.' },
        { show: lin(A - C, 0) + ' = ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1), q: 'Qual é ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1) + '?', a: D - B1, hint: 'O número ' + num(B1) + ' trocou de lado e mudou de sinal.' },
        { show: lin(A - C, 0) + ' = ' + num(D - B1), q: 'Divida por ' + num(A - C) + '. x = ?', a: x, hint: num(D - B1) + ' ÷ ' + p(A - C) + ' = ?' }], fin: 'x = ' + num(x) };
    } });

  // ---------- 5. פתיחת סוגריים וכינוס איברים ----------
  T.push({ id: 'pilug', em: '🔓', name: 'Eliminar parênteses e juntar termos semelhantes', grade: 'Anos 7 e 9',
    lesson: [
      { m: '3(x + 4)', t: 'Um número colado a parênteses significa multiplicação: três vezes o que está dentro dos parênteses.' },
      { m: '(x + 4) + (x + 4) + (x + 4)', t: 'Três vezes x mais quatro. Se contarmos, há três x aqui, e três vezes quatro.' },
      { m: M('3·x') + ' + ' + M('3·4') + ' = 3x + 12', t: 'Esta é a propriedade distributiva: multiplique o número de fora por cada termo de dentro.' },
      { m: '−2(x − 5) = −2x ' + M('+ 10'), t: 'Cuidado com o menos: menos dois vezes menos cinco é mais dez. Menos vezes menos dá mais.' },
      { m: M('3x') + ' + 12 + ' + M('2x') + ' + 1', t: 'Depois de eliminar os parênteses, junte os termos semelhantes: x com x, e números com números.' },
      { m: '= <b class="ok">5x + 13</b>', t: 'Três x mais dois x é cinco x. Doze mais um é treze.' }
    ],
    gen: function (lv) {
      var a = R(2, 9), b = nz(-9, 9);
      if (lv === 1) return { ex: num(a) + '(' + lin(1, b) + ')', steps: [
        { show: M(a + '·x') + ' + ' + a + '·' + p(b), q: 'Qual é ' + a + ' vezes x? (o coeficiente de x)', a: a, hint: a + ' vezes x é ' + a + 'x. O número antes do x é ' + a + '.' },
        { show: a + 'x + ' + M(a + '·' + p(b)), q: 'Qual é ' + a + ' × ' + p(b) + '?', a: a * b, hint: b < 0 ? 'Positivo vezes negativo dá negativo.' : 'Multiplicação comum.' }], fin: lin(a, a * b) };
      var c = nz(-6, 9), d = nz(-12, 12);
      if (lv === 2) return { ex: a + '(' + lin(1, b) + ') ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Elimine os parênteses: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplique ' + a + ' vezes o número dentro dos parênteses.' },
        { show: M(a + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + ' ' + M(c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Junte os x: ' + a + ' + ' + p(c) + ' = ?', a: a + c, hint: 'Apenas os números na frente do x.' },
        { show: lin(a + c, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (d < 0 ? ' − ' + (-d) : ' + ' + d)), q: 'E agora os números: ' + num(a * b) + ' + ' + p(d) + ' = ?', a: a * b + d, hint: 'Apenas os números sem x.' }], fin: lin(a + c, a * b + d) };
      var c3 = R(2, 6), d3 = nz(-8, 8);
      return { ex: a + '(' + lin(1, b) + ') − ' + c3 + '(' + lin(1, d3) + ')', steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' − ' + c3 + '(' + lin(1, d3) + ')', q: 'Elimine os primeiros parênteses: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplicação comum.' },
        { show: lin(a, a * b) + ' ' + M('−' + c3 + 'x') + ' ' + M('−' + c3 + '·' + p(d3)), q: 'Nos segundos parênteses, multiplique por ' + num(-c3) + ' (incluindo o menos!). Qual é ' + num(-c3) + ' × ' + p(d3) + '?', a: -c3 * d3, hint: d3 < 0 ? 'Menos vezes menos dá mais.' : 'Menos vezes mais dá menos.' },
        { show: M(a + 'x − ' + c3 + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3)), q: 'Junte os x: ' + a + ' − ' + c3 + ' = ?', a: a - c3, hint: 'Apenas os coeficientes de x.' },
        { show: lin(a - c3, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3))), q: 'E agora os números: ' + num(a * b) + ' + ' + p(-c3 * d3) + ' = ?', a: a * b - c3 * d3, hint: 'Apenas os números sem x.' }], fin: lin(a - c3, a * b - c3 * d3) };
    } });

  // ---------- 6. משפט פיתגורס ----------
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
  T.push({ id: 'pitagoras', em: '📐', name: 'Teorema de Pitágoras', grade: '7º–9º ano', q: ['35172'],
    lesson: [
      { m: TRI, t: 'Em um triângulo retângulo, o lado maior, oposto ao ângulo reto, chama-se hipotenusa. Os outros dois lados chamam-se catetos.' },
      { m: SQ, t: 'Se você construir um quadrado sobre cada lado, a área do quadrado sobre a hipotenusa é exatamente igual à soma dos outros dois quadrados. Nove mais dezesseis, vinte e cinco.' },
      { m: 'a² + b² = c²', t: 'Este é o teorema de Pitágoras: a ao quadrado mais b ao quadrado é igual a c ao quadrado. c é sempre a hipotenusa.' },
      { m: '3² + 4² = 9 + 16 = ' + M('25'), t: 'No nosso exemplo: três ao quadrado é nove, quatro ao quadrado é dezesseis. Juntos, vinte e cinco.' },
      { m: 'c = √25 = <b class="ok">5</b>', t: 'c ao quadrado é vinte e cinco, então c é a raiz quadrada de vinte e cinco: cinco.' },
      { m: he('Cateto faltando:') + '<br>b² = c² − a²', t: 'E se, em vez disso, faltar um cateto? Subtraia: a hipotenusa ao quadrado menos o cateto ao quadrado, e depois tire a raiz quadrada.' }
    ],
    gen: function (lv) {
      var t = pick(TRIPLES), k = lv === 1 ? R(1, 2) : 1, a = t[0] * k, b = t[1] * k, c = t[2] * k;
      if (Math.random() < .5) { var s = a; a = b; b = s; }
      if (lv === 1) return { ex: he('Catetos ' + a + ' e ' + b + '. Quanto mede a hipotenusa?'), steps: [
        { show: M(a + '²') + ' + ' + b + '² = c²', q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: (a * a) + ' + ' + M(b + '²') + ' = c²', q: b + '² = ?', a: b * b, hint: b + ' × ' + b },
        { show: M((a * a) + ' + ' + (b * b)) + ' = c²', q: 'Quanto vale c²?', a: c * c, hint: 'Some-os.' },
        { show: 'c = √' + (c * c), q: 'c = √' + (c * c) + ' = ?', a: c, hint: 'Qual número multiplicado por ele mesmo dá ' + (c * c) + '?' }], fin: 'c = ' + c };
      if (lv === 2) return { ex: he('Hipotenusa ' + c + ', cateto ' + a + '. Quanto mede o outro cateto?'), steps: [
        { show: 'b² = ' + M(c + '²') + ' − ' + a + '²', q: c + '² = ?', a: c * c, hint: c + ' × ' + c },
        { show: 'b² = ' + (c * c) + ' − ' + M(a + '²'), q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: 'b² = ' + M((c * c) + ' − ' + (a * a)), q: 'Quanto vale b²?', a: b * b, hint: 'Subtraia: a hipotenusa ao quadrado menos o cateto ao quadrado.' },
        { show: 'b = √' + (b * b), q: 'b = √' + (b * b) + ' = ?', a: b, hint: 'Qual número multiplicado por ele mesmo dá ' + (b * b) + '?' }], fin: 'b = ' + b };
      var x = R(2, 9), y; do { y = R(2, 12); } while (TRIPLES.some(function (q) { return (q[0] === x && q[1] === y) || (q[1] === x && q[0] === y); }));
      var cc = Math.sqrt(x * x + y * y);
      return { ex: he('Catetos ' + x + ' e ' + y + '. Quanto mede a hipotenusa? (arredondado para uma casa decimal)'), steps: [
        { show: M(x + '²') + ' + ' + M(y + '²'), q: x + '² + ' + y + '² = ?', a: x * x + y * y, hint: (x * x) + ' + ' + (y * y) },
        { show: 'c = √' + (x * x + y * y), q: 'c = √' + (x * x + y * y) + ' ≈ ? (uma casa decimal)', a: r1(cc), tol: 0.051, hint: 'A raiz está entre ' + Math.floor(cc) + ' Para ' + Math.ceil(cc) + '. Você pode usar a calculadora.' }], fin: 'c ≈ ' + r1(cc) };
    } });

  // ---------- 7. נוסחת השורשים ----------
  T.push({ id: 'shorashim', em: '√', name: 'Equações do 2º grau e a fórmula de Bhaskara', grade: '9º ano–1º ano do ensino médio', q: ['35172'],
    lesson: [
      { m: 'x² − 5x + 6 = 0', t: 'Uma equação do 2º grau é uma equação com x ao quadrado. Escrevemos assim: a vezes x ao quadrado, mais b vezes x, mais c, igual a zero.' },
      { m: 'a = 1 &nbsp; b = ' + M('−5') + ' &nbsp; c = 6', t: 'Primeiro, identifique os coeficientes. Preste atenção no sinal: aqui b é menos cinco, e não cinco.' },
      { m: 'x = ' + F('−b ± √(b² − 4ac)', '2a'), t: 'Esta é a fórmula de Bhaskara. Parece assustadora, mas vamos por partes pequenas.' },
      { m: 'Δ = b² − 4ac = 25 − 24 = ' + M('1'), t: 'Passo um: o que fica dentro da raiz quadrada. Chama-se discriminante. Menos cinco ao quadrado é vinte e cinco. Quatro vezes um vezes seis é vinte e quatro. O discriminante é igual a um.' },
      { m: '√Δ = √1 = 1', t: 'A raiz quadrada de um é um.' },
      { m: 'x₁ = ' + F('5 + 1', '2') + ' = <b class="ok">3</b> &nbsp; x₂ = ' + F('5 − 1', '2') + ' = <b class="ok">2</b>', t: 'Agora substitua. Menos b é cinco. Com o sinal de mais: cinco mais um, dividido por dois, dá três. E com o sinal de menos: cinco menos um, dividido por dois, dá dois.' },
      { m: 'Δ < 0 → ' + he('Nenhuma solução') + '<br>Δ = 0 → ' + he('Uma solução'), t: 'Se o discriminante for negativo, não há solução. Se for zero, há apenas uma solução.' },
      { m: he('Verificação:') + ' 3² − 5·3 + 6 = 0 ✓', t: 'Agora confira: três ao quadrado, menos cinco vezes três, mais seis. Dá zero. Correto.' }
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
        { show: quad(a, b, c), q: 'Quanto vale b? (com o sinal)', a: b, hint: 'b é o número que está na frente de x (e não de x ao quadrado). Se houver um sinal de menos, b é negativo.' },
        { show: 'Δ = ' + M(p(b) + '²') + ' − 4·' + p(a) + '·' + p(c), q: p(b) + '² = ?', a: b * b, hint: 'Um número elevado ao quadrado é sempre positivo.' },
        { show: 'Δ = ' + (b * b) + ' − ' + M('4·' + p(a) + '·' + p(c)), q: '4 × ' + p(a) + ' × ' + p(c) + ' = ?', a: 4 * a * c, hint: 'Atenção aos sinais.' },
        { show: 'Δ = ' + M((b * b) + ' − ' + p(4 * a * c)), q: 'Δ = ?', a: D, hint: (b * b) + ' − ' + p(4 * a * c) },
        { show: '√Δ = √' + D, q: '√' + D + ' = ?', a: sq, hint: 'Qual número multiplicado por ele mesmo dá ' + D + '?' },
        { show: 'x₁ = ' + F(num(-b) + ' + ' + sq, '2·' + p(a)), q: 'x₁ = (' + num(-b) + ' + ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b + sq) / (2 * a), hint: 'Menos b é ' + num(-b) + '. Some a raiz quadrada e divida por ' + num(2 * a) + '. Você pode responder com uma fração, por exemplo 1/2.' },
        { show: 'x₂ = ' + F(num(-b) + ' − ' + sq, '2·' + p(a)), q: 'x₂ = (' + num(-b) + ' − ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b - sq) / (2 * a), hint: 'Agora com o sinal de menos antes da raiz quadrada.' }
      ];
      var fx = function (v) { return Number.isInteger(v) ? num(v) : fracVal(Math.round(v * 2 * Math.abs(a)), 2 * Math.abs(a)); };
      return { ex: quad(a, b, c), steps: st, fin: 'x₁ = ' + fx((-b + sq) / (2 * a)) + ' &nbsp; x₂ = ' + fx((-b - sq) / (2 * a)) };
    } });

  // ---------- ציורים נוספים ----------
  function dots(r, c) { var s = ''; for (var i = 0; i < r * c; i++) s += '<i></i>'; return '<div class="mx-dots" style="grid-template-columns:repeat(' + c + ',1fr);width:' + (c * 1.7) + 'rem">' + s + '</div>'; }
  function rect(w, h, cut) { var s = ''; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += '<i' + (cut && x >= w - cut[0] && y < cut[1] ? ' class="cut"' : '') + '></i>'; return '<div class="mx-rect" style="grid-template-columns:repeat(' + w + ',1fr);width:' + (w * 1.6) + 'rem">' + s + '</div>'; }
  function pw(b, n) { return p(b) + '<sup>' + n + '</sup>'; }

  // ---------- לוח הכפל ----------
  T.push({ id: 'kefel', em: '✖️', name: 'Tabuada', grade: '2º–3º ano',
    lesson: [
      { m: dots(3, 4), t: 'Quantos pontos há? Você pode contar um a um, mas há um jeito mais rápido: três linhas, com quatro pontos em cada linha.' },
      { m: '4 + 4 + 4 = 12<br>3 × 4 = <b class="ok">12</b>', t: 'Três vezes quatro. Multiplicar é somar o mesmo número várias vezes. Três vezes quatro é quatro mais quatro mais quatro, que dá doze.' },
      { m: '3 × 4 = 4 × 3', t: 'E se você girar a figura, há quatro linhas de três. O resultado é o mesmo. Assim, você só precisa memorizar metade da tabuada.' },
      { m: '7 × 8 = 7 × 5 + 7 × 3<br>= 35 + 21 = <b class="ok">56</b>', t: 'Divida uma multiplicação difícil em duas fáceis. Sete vezes oito é sete vezes cinco, mais sete vezes três. Trinta e cinco mais vinte e um dá cinquenta e seis.' },
      { m: '23 × 4 = 20 × 4 + 3 × 4<br>= 80 + 12 = <b class="ok">92</b>', t: 'Você pode multiplicar um número grande desse jeito também: separe em dezenas e unidades. Vinte vezes quatro é oitenta, três vezes quatro é doze. Juntos, dá noventa e dois.' },
      { m: '× 2 → ' + he('Vezes 2: dobre') + '<br>× 10 → ' + he('Acrescente um zero') + '<br>× 5 → ' + he('Metade de vezes 10'), t: 'Atalhos: vezes dois significa dobrar. Vezes dez significa acrescentar um zero. E vezes cinco é a metade do que você obtém com vezes dez.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 5), b = R(2, 9), st = [], sum = b, line = String(b);
        for (var i = 2; i <= a; i++) { st.push({ show: line + ' + ' + M(b), q: (i === 2 ? b + ' + ' + b : sum + ' + ' + b) + ' = ?', a: sum + b, hint: 'Some mais ' + b + '. Essa é a vez número ' + i + ' de ' + a + '.' }); sum += b; line = String(sum); }
        return { ex: a + ' × ' + b, steps: st, fin: a + ' × ' + b + ' = ' + a * b };
      }
      if (lv === 2) {
        var x = R(6, 9), y = R(6, 9);
        return { ex: x + ' × ' + y, steps: [
          { show: M(x + ' × 5') + ' + ' + x + ' × ' + (y - 5), q: 'Divida ' + y + ' em 5 mais ' + (y - 5) + '. Quanto é ' + x + ' × 5?', a: x * 5, hint: 'Metade de ' + x + ' × 10 = ' + x * 10 + '.' },
          { show: (x * 5) + ' + ' + M(x + ' × ' + (y - 5)), q: 'Qual é ' + x + ' × ' + (y - 5) + '?', a: x * (y - 5), hint: (y - 5) === 1 ? 'Multiplicar por um não muda nada.' : 'Você pode somar ' + x + ' várias vezes.' },
          { show: M((x * 5) + ' + ' + x * (y - 5)), q: 'Some: ' + (x * 5) + ' + ' + x * (y - 5) + ' = ?', a: x * y, hint: 'Soma simples.' }], fin: x + ' × ' + y + ' = ' + x * y };
      }
      var t = R(1, 9), u = R(1, 9), m = R(3, 9), n = t * 10 + u;
      return { ex: n + ' × ' + m, steps: [
        { show: M(t * 10 + ' × ' + m) + ' + ' + u + ' × ' + m, q: 'Separe assim: ' + n + ' = ' + t * 10 + ' + ' + u + '. Quanto é ' + t * 10 + ' × ' + m + '?', a: t * 10 * m, hint: t + ' × ' + m + ' e acrescente um zero.' },
        { show: t * 10 * m + ' + ' + M(u + ' × ' + m), q: u + ' × ' + m + ' = ?', a: u * m, hint: 'Da tabuada.' },
        { show: M(t * 10 * m + ' + ' + u * m), q: 'Some: ' + t * 10 * m + ' + ' + u * m + ' = ?', a: n * m, hint: 'Soma simples.' }], fin: n + ' × ' + m + ' = ' + n * m };
    } });

  // ---------- שטח והיקף ----------
  T.push({ id: 'shetach', em: '▭', name: 'Área e perímetro', grade: '4º–7º ano', q: ['35172'],
    lesson: [
      { m: rect(5, 3), t: 'Este é um retângulo de cinco de comprimento e três de altura. Cada quadradinho tem um centímetro por um centímetro.' },
      { m: he('Perímetro = o contorno') + '<br>5 + 3 + 5 + 3 = <b class="ok">16</b>', t: 'O perímetro é a distância em volta de uma figura, como uma cerca. Some todos os lados: cinco mais três mais cinco mais três dá dezesseis centímetros.' },
      { m: '(5 + 3) × 2 = <b class="ok">16</b>', t: 'Um retângulo tem dois pares de lados iguais, então há um atalho: comprimento mais largura, vezes dois.' },
      { m: he('Área = quantos quadradinhos cabem dentro') + '<br>5 × 3 = <b class="ok">15</b> ' + he('cm²'), t: 'Área é quanto espaço há por dentro, como um tapete. Conte os quadradinhos: três linhas de cinco, quinze. Comprimento vezes largura. Medimos em centímetros quadrados.' },
      { m: he('Triângulo:') + '<br>' + F('base × altura', '2'), t: 'Um triângulo é metade de um retângulo. Então sua área é base vezes altura, dividido por dois.' },
      { m: rect(6, 4, [2, 2]) + '24 − 4 = <b class="ok">20</b>', t: 'E uma figura complexa? Calcule um retângulo grande e subtraia a parte que falta. Seis vezes quatro é vinte e quatro, menos um canto de dois por dois, é vinte.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(3, 15), b = R(2, 12);
        return { ex: he('Um retângulo ' + a + ' em ' + b + ' cm. Qual é o perímetro e a área?'), steps: [
          { show: he('Circunferência:') + ' (' + M(a + ' + ' + b) + ') × 2', q: 'Para o perímetro, primeiro comprimento mais largura: ' + a + ' + ' + b + ' = ?', a: a + b, hint: 'Soma simples.' },
          { show: he('Circunferência:') + ' ' + M((a + b) + ' × 2'), q: 'Vezes dois. Qual é o perímetro?', a: 2 * (a + b), hint: 'Há dois comprimentos e duas larguras.' },
          { show: he('Área:') + ' ' + M(a + ' × ' + b), q: 'Agora a área: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Comprimento vezes largura.' }], fin: he('Circunferência ' + 2 * (a + b) + ' cm · Área ' + a * b + ' cm²') };
      }
      if (lv === 2) {
        var bs = R(3, 14), h = R(2, 12); if (bs * h % 2) bs++;
        return { ex: he('Um triângulo com base ' + bs + ' cm e altura ' + h + ' cm. Qual é a área?'), steps: [
          { show: F(M(bs + ' × ' + h), '2'), q: 'Base vezes altura: ' + bs + ' × ' + h + ' = ?', a: bs * h, hint: 'Multiplicação comum.' },
          { show: F(bs * h, '2'), q: 'Dividido por dois. Qual é a área?', a: bs * h / 2, hint: 'Um triângulo é metade de um retângulo.' }], fin: he('Área ' + bs * h / 2 + ' cm²') };
      }
      var W = R(7, 14), H = R(5, 10), cw = R(2, W - 3), ch = R(2, H - 2);
      return { ex: he('Um retângulo ' + W + ' em ' + H + ' com um canto recortado medindo ' + cw + ' em ' + ch + '. Qual área sobra?'), steps: [
        { show: M(W + ' × ' + H) + ' − ' + cw + ' × ' + ch, q: 'Área do retângulo grande: ' + W + ' × ' + H + ' = ?', a: W * H, hint: 'Comprimento vezes largura.' },
        { show: W * H + ' − ' + M(cw + ' × ' + ch), q: 'Área do canto recortado: ' + cw + ' × ' + ch + ' = ?', a: cw * ch, hint: 'O canto também é um retângulo.' },
        { show: M(W * H + ' − ' + cw * ch), q: 'Subtraia. Quanto sobra?', a: W * H - cw * ch, hint: 'O grande menos o canto.' }], fin: he('Área ' + (W * H - cw * ch) + ' cm²') };
    } });

  // ---------- כפל וחילוק שברים ----------
  function coprime(lo, hi) { var a, b; do { b = R(lo, hi); a = R(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; }
  T.push({ id: 'kefel-shvarim', em: '🍰', name: 'Multiplicação e divisão de frações', grade: '6º ano',
    lesson: [
      { m: F(1, 2) + ' × ' + F(2, 3) + ' = ?', t: 'Multiplicar frações é mais fácil do que somá-las. Não é preciso denominador comum!' },
      { m: bars([[2, 3], [1, 3, ' b']]), t: 'Metade vezes dois terços significa metade de dois terços. Metade de duas partes é uma parte, um terço.' },
      { m: F(M('1 × 2'), M('2 × 3')) + ' = ' + F(2, 6) + ' = ' + F(1, 3), t: 'A regra: numerador vezes numerador, e denominador vezes denominador. Um vezes dois é dois. Dois vezes três é seis. Dois sextos, que simplifica para um terço.' },
      { m: '3 × ' + F(2, 5) + ' = ' + F('3 × 2', '5') + ' = ' + F(6, 5), t: 'Número inteiro vezes uma fração: multiplique apenas o numerador.' },
      { m: he('O inverso de') + ' ' + F(3, 4) + ' ' + he('Ele') + ' ' + F(4, 3), t: 'Para dividir, você precisa saber o que é o inverso: inverta a fração, de modo que o numerador vá para baixo e o denominador para cima.' },
      { m: F(1, 2) + ' ÷ ' + F(3, 4) + ' = ' + F(1, 2) + ' × ' + M(F(4, 3)) + ' = ' + F(4, 6) + ' = ' + F(2, 3), t: 'Dividir por uma fração é multiplicar pelo seu inverso. Metade dividido por três quartos é metade vezes quatro terços, que dá quatro sextos, ou dois terços.' }
    ],
    gen: function (lv) {
      var f1 = coprime(2, 9), f2 = coprime(2, 9), a = f1[0], b = f1[1], c = f2[0], d = f2[1], st = [], s;
      if (lv === 2) {
        var n = R(2, 9);
        st.push({ show: F(M(n + ' × ' + a), b), q: 'Número inteiro vezes uma fração: multiplique apenas o numerador. ' + n + ' × ' + a + ' = ?', a: n * a, hint: 'O denominador continua ' + b + '.' });
        s = simplifyStep(n * a, b); if (s) st.push(s);
        return { ex: n + ' × ' + F(a, b), steps: st, fin: fracVal(n * a, b) };
      }
      var div = lv === 3, C = c, D = d;
      if (div) {
        st.push({ show: F(a, b) + ' ÷ ' + M(F(c, d)), q: 'Qual é o inverso de ' + c + '/' + d + '? (escreva como fração)', a: d / c, fr: [d, c], hint: 'Inverta: o numerador ' + c + ' vai para baixo, e o denominador ' + d + ' vai para cima.' });
        C = d; D = c;
      }
      var pre = div ? F(a, b) + ' × ' + F(C, D) : F(a, b) + ' × ' + F(c, d);
      st.push({ show: F(M(a + ' × ' + C), b + ' × ' + D), q: (div ? 'Agora multiplique. ' : '') + 'Numerador vezes numerador: ' + a + ' × ' + C + ' = ?', a: a * C, hint: 'Multiplique os números de cima.' });
      st.push({ show: F(a * C, M(b + ' × ' + D)), q: 'Denominador vezes denominador: ' + b + ' × ' + D + ' = ?', a: b * D, hint: 'Multiplique os números de baixo.' });
      s = simplifyStep(a * C, b * D); if (s) st.push(s);
      return { ex: F(a, b) + (div ? ' ÷ ' + F(c, d) : ' × ' + F(c, d)), steps: st, fin: fracVal(a * C, b * D), pre: pre };
    } });

  // ---------- חזקות ----------
  T.push({ id: 'chezkot', em: '⚡', name: 'Potências', grade: 'Anos 7 e 9',
    lesson: [
      { m: pw(2, 3) + ' = 2 × 2 × 2 = <b class="ok">8</b>', t: 'Uma potência é um número multiplicado por ele mesmo várias vezes. Dois elevado a três é dois vezes dois vezes dois, que dá oito.' },
      { m: he('Base') + ' 2<sup>3</sup> ' + he('Expoente'), t: 'O número grande chama-se base: o que se multiplica. O número pequeno elevado chama-se expoente: quantas vezes.' },
      { m: pw(2, 3) + ' × ' + pw(2, 2) + ' = 2<sup>' + M('3 + 2') + '</sup> = ' + pw(2, 5), t: 'Ao multiplicar potências de mesma base, some os expoentes. Dois elevado a três, vezes dois elevado a dois, dá dois elevado a cinco.' },
      { m: pw(3, 5) + ' ÷ ' + pw(3, 2) + ' = 3<sup>' + M('5 − 2') + '</sup> = ' + pw(3, 3), t: 'Ao dividir, subtraia os expoentes.' },
      { m: '(' + pw(2, 3) + ')<sup>2</sup> = 2<sup>' + M('3 × 2') + '</sup> = ' + pw(2, 6), t: 'E para uma potência de potência: multiplique os expoentes.' },
      { m: pw(5, 0) + ' = 1<br>(−2)<sup>2</sup> = 4 &nbsp; (−2)<sup>3</sup> = −8', t: 'Qualquer número diferente de zero elevado a zero é igual a um. Um número negativo elevado a expoente par é positivo, e a expoente ímpar é negativo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var b = R(2, 5), n = b > 3 ? R(2, 3) : R(2, 4), st = [], v = b;
        for (var i = 2; i <= n; i++) { st.push({ show: (i === 2 ? b : v) + ' × ' + M(b), q: (i === 2 ? b : v) + ' × ' + b + ' = ?', a: v * b, hint: 'Multiplique de novo por ' + b + '. Essa é a vez ' + i + ' de ' + n + '.' }); v *= b; }
        if (Math.random() < .3) { var nb = -b; return { ex: '(' + num(nb) + ')<sup>' + n + '</sup>', steps: st.concat([{ show: '(' + num(nb) + ')<sup>' + n + '</sup>', q: 'Agora com o sinal: qual é o resultado de (' + num(nb) + ')^' + n + '?', a: Math.pow(nb, n), hint: n % 2 ? 'Expoente ímpar: o resultado é negativo.' : 'Expoente par: o resultado é positivo.' }]), fin: num(Math.pow(nb, n)) }; }
        return { ex: pw(b, n), steps: st, fin: pw(b, n) + ' = ' + Math.pow(b, n) };
      }
      var B = pick([2, 2, 3, 10]), m, k, kind = lv === 2 ? pick(['mul', 'div']) : pick(['pow', 'div', 'mul']);
      if (kind === 'mul') { m = R(2, B === 2 ? 5 : 3); k = R(2, B === 2 ? 5 : 3); }
      else if (kind === 'div') { m = R(4, B === 2 ? 9 : 6); k = R(1, m - 1); }
      else { m = R(2, 3); k = R(2, B === 2 ? 3 : 2); }
      var e = kind === 'mul' ? m + k : kind === 'div' ? m - k : m * k;
      var ex = kind === 'pow' ? '(' + pw(B, m) + ')<sup>' + k + '</sup>' : pw(B, m) + (kind === 'mul' ? ' × ' : ' ÷ ') + pw(B, k);
      var rule = kind === 'mul' ? 'Multiplicando: some os expoentes. ' + m + ' + ' + k : kind === 'div' ? 'Dividindo: subtraia os expoentes. ' + m + ' − ' + k : 'Potência de potência: multiplique os expoentes. ' + m + ' × ' + k;
      return { ex: ex, steps: [
        { show: B + '<sup>' + M(kind === 'mul' ? m + ' + ' + k : kind === 'div' ? m + ' − ' + k : m + ' × ' + k) + '</sup>', q: 'Qual é o novo expoente?', a: e, hint: rule },
        { show: pw(B, e), q: B + ' elevado a ' + e + ' = ?', a: Math.pow(B, e), hint: B === 10 ? 'Um seguido de ' + e + ' zeros.' : 'Multiplique ' + B + ' por ele mesmo ' + e + ' vezes.' }], fin: pw(B, e) + ' = ' + Math.pow(B, e) };
    } });

  // ---------- מערכת משוואות ----------
  T.push({ id: 'maarechet', em: '🔗', name: 'Sistema de equações', grade: '8º–9º ano',
    lesson: [
      { m: 'x + y = 10<br>x − y = 4', t: 'Um sistema de equações: duas incógnitas e duas equações que devem ser verdadeiras ao mesmo tempo. Procuramos um par de números que sirva nas duas.' },
      { m: 'x + ' + M('y') + ' = 10<br>x ' + M('− y') + ' = 4', t: 'Repare: a primeira tem mais y e a segunda tem menos y. Se somarmos as equações, o y vai desaparecer.' },
      { m: '2x = 14', t: 'Some: x mais x é 2x. y menos y é zero. Dez mais quatro é quatorze. Sobra uma equação simples.' },
      { m: 'x = <b class="ok">7</b>', t: 'Divida por dois: x é igual a sete.' },
      { m: '7 + y = 10 → y = <b class="ok">3</b>', t: 'Substitua sete em uma das equações e encontre y: três.' },
      { m: he('Outro jeito, substituição:') + '<br>y = 2x + 1<br>3x + y = 11 → 3x + (2x + 1) = 11', t: 'Outra forma é a substituição. Se você já sabe quanto vale y, coloque esse valor no lugar dele na outra equação, e só sobra x.' },
      { m: he('Verificação:') + ' 7 + 3 = 10 ✓ &nbsp; 7 − 3 = 4 ✓', t: 'Por fim, confira as duas equações. Se as duas forem verdadeiras, resolvemos.' }
    ],
    gen: function (lv) {
      var x = nz(-6, 9), y = nz(-6, 9);
      if (lv === 1) {
        var s = x + y, d = x - y;
        return { ex: 'x + y = ' + num(s) + '<br>x − y = ' + num(d), steps: [
          { show: '2x = ' + M(num(s) + ' + ' + p(d)), q: 'Some as equações. O y desaparece. 2x = ?', a: s + d, hint: num(s) + ' + ' + p(d) },
          { show: '2x = ' + num(s + d), q: 'x = ?', a: x, hint: 'Divida por dois.' },
          { show: num(x) + ' + y = ' + num(s), q: 'Substitua na primeira. y = ?', a: y, hint: 'y = ' + num(s) + ' − ' + p(x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      if (lv === 2) {
        var a, b; do { a = R(2, 7); b = R(1, 6); } while (a === b);
        var c1 = a * x + y, c2 = b * x + y;
        return { ex: lin(a, 0) + ' + y = ' + num(c1) + '<br>' + lin(b, 0) + ' + y = ' + num(c2), steps: [
          { show: M(lin(a, 0) + ' − ' + lin(b, 0)) + ' = ' + num(c1) + ' − ' + p(c2), q: 'Subtraia a segunda da primeira, e o y desaparece. Quantos x sobram? (' + a + ' − ' + b + ')', a: a - b, hint: 'Apenas os coeficientes de x.' },
          { show: lin(a - b, 0) + ' = ' + M(num(c1) + ' − ' + p(c2)), q: num(c1) + ' − ' + p(c2) + ' = ?', a: c1 - c2, hint: 'Os números do lado direito.' },
          { show: lin(a - b, 0) + ' = ' + num(c1 - c2), q: 'x = ?', a: x, hint: 'Divida por ' + num(a - b) + '.' },
          { show: a + '·' + p(x) + ' + y = ' + num(c1), q: 'Substitua na primeira. y = ?', a: y, hint: 'y = ' + num(c1) + ' − ' + num(a * x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      var m, k, A, Bc; do { m = nz(-3, 4); A = nz(-4, 5); Bc = nz(-3, 4); } while (A + Bc * m === 0);
      k = y - m * x; var C = A * x + Bc * y;
      return { ex: 'y = ' + lin(m, k) + '<br>' + lin(A, 0) + (Bc < 0 ? ' − ' : ' + ') + lin(Math.abs(Bc), 0, 'y') + ' = ' + num(C), steps: [
        { show: lin(A, 0) + ' + ' + p(Bc) + '·' + M('(' + lin(m, k) + ')') + ' = ' + num(C), q: 'Substitua y na segunda equação e desenvolva os parênteses. Quantos x há ao todo? (' + num(A) + ' + ' + p(Bc) + '·' + p(m) + ')', a: A + Bc * m, hint: p(Bc) + ' × ' + p(m) + ' = ' + num(Bc * m) + ', mais ' + num(A) + '.' },
        { show: lin(A + Bc * m, 0) + ' + ' + M(p(Bc) + '·' + p(k)) + ' = ' + num(C), q: 'E o número que saiu dos parênteses: ' + p(Bc) + ' × ' + p(k) + ' = ?', a: Bc * k, hint: 'Atenção aos sinais.' },
        { show: lin(A + Bc * m, Bc * k) + ' = ' + num(C), q: 'x = ?', a: x, hint: 'Passe ' + num(Bc * k) + ' para o outro lado e divida por ' + num(A + Bc * m) + '.' },
        { show: 'y = ' + num(m) + '·' + p(x) + (k < 0 ? ' − ' + (-k) : ' + ' + k), q: 'Substitua x na primeira equação. y = ?', a: y, hint: num(m * x) + (k < 0 ? ' − ' + (-k) : ' + ' + k) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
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
      var pre = i > 0 && started ? 'Baixe o algarismo ' + dig + ' e você obtém ' + cur + '. ' : (carried ? 'O primeiro algarismo é menor que ' + d + ', então pegue dois algarismos: ' + cur + '. ' : '');
      started = true;
      var qd = Math.floor(cur / d), r = cur - qd * d;
      st.push({ show: M(cur) + ' ÷ ' + d, q: pre + 'Quantas vezes ' + d + ' cabe em ' + cur + '?', a: qd, hint: 'Encontre o maior número tal que ' + d + ' vezes ele não seja maior que ' + cur + '. Por exemplo ' + d + ' × ' + qd + ' = ' + d * qd + '.' });
      if (r && i < s.length - 1) st.push({ show: cur + ' − ' + M(d + ' × ' + qd), q: 'Quanto sobra? ' + cur + ' − ' + d * qd + ' = ?', a: r, hint: d + ' × ' + qd + ' = ' + d * qd + '. Subtraia de ' + cur + '.' });
      rem = r; carried = false;
    }
    st.push({ show: n + ' ÷ ' + d, q: 'Escreva os algarismos encontrados em ordem. Qual é a resposta?', a: n / d, hint: 'Cada resposta para "quantas vezes cabe" é um algarismo do resultado.' });
    return st;
  }
  T.push({ id: 'hiluk', em: '➗', name: 'Divisão longa', grade: '4º–5º ano',
    lesson: [
      { m: '84 ÷ 4 = ?', t: 'A divisão longa é uma forma de dividir um número grande, algarismo por algarismo, da esquerda para a direita.' },
      { m: M('8') + '4 ÷ 4 → 8 ÷ 4 = ' + M('2'), t: 'Comece com o primeiro algarismo: oito. Quantas vezes o quatro cabe no oito? Duas vezes. Esse é o primeiro algarismo do resultado.' },
      { m: '8' + M('4') + ' ÷ 4 → 4 ÷ 4 = ' + M('1'), t: 'Agora o próximo algarismo: quatro. O quatro cabe no quatro uma vez. Esse é o segundo algarismo.' },
      { m: '84 ÷ 4 = <b class="ok">21</b>', t: 'Escreva os algarismos em ordem: dois e um, vinte e um.' },
      { m: '72 ÷ 3<br>7 ÷ 3 = 2, ' + he('Saldo') + ' ' + M('1'), t: 'E se não der uma divisão exata? Setenta e dois dividido por três. O três cabe no sete duas vezes, dando seis, com um de resto.' },
      { m: M('1') + '2 ÷ 3 = 4', t: 'Anexe o resto ao próximo algarismo: um e dois formam doze. Três cabe em doze quatro vezes.' },
      { m: '72 ÷ 3 = <b class="ok">24</b>', t: 'A resposta: vinte e quatro. Confira: vinte e quatro vezes três é setenta e dois.' }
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
  T.push({ id: 'asroni', em: '🔢', name: 'Decimais', grade: '5º–6º ano',
    lesson: [
      { m: '0.3 = ' + F(3, 10), t: 'Um decimal é outra forma de escrever uma fração de dez, de cem ou de mil. Zero vírgula três é três décimos.' },
      { m: '2.<span class="ok">3</span><span style="color:#86c5e6">5</span><br>' + he('<small>3 décimos · 5 centésimos</small>'), t: 'Cada algarismo depois da vírgula vale dez vezes menos que o anterior: primeiro décimos, depois centésimos.' },
      { m: '2.5 + 1.35<br>2.' + M('50') + ' + 1.35 = <b class="ok">3.85</b>', t: 'Ao somar, alinhe as vírgulas. Você pode acrescentar um zero no final: dois e meio é 2,50. Depois some normalmente.' },
      { m: '0.3 × 0.4<br>3 × 4 = 12 → 0.' + M('12'), t: 'Ao multiplicar, multiplique como se não houvesse vírgula: três vezes quatro é doze. Conte os algarismos depois das vírgulas nos dois números, aqui dois, e coloque a vírgula na resposta dessa forma.' },
      { m: '3.7 × 10 = 37<br>3.7 ÷ 10 = 0.37', t: 'Vezes dez, a vírgula anda uma casa para a direita. Dividido por dez, uma casa para a esquerda.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(11, 99), b = R(11, 99), minus = Math.random() < .4 && a !== b;
        if (minus && a < b) { var t0 = a; a = b; b = t0; }
        var res = minus ? a - b : a + b;
        return { ex: fx(a, 1) + (minus ? ' − ' : ' + ') + fx(b, 1), steps: [
          { show: M(fx(a, 1)) + (minus ? ' − ' : ' + ') + fx(b, 1), q: 'Quantos décimos há em ' + fx(a, 1) + '?', a: a, hint: 'Retire a vírgula: ' + fx(a, 1) + ' significa ' + a + ' décimos.' },
          { show: a + (minus ? ' − ' : ' + ') + M(b), q: 'E quantos décimos há em ' + fx(b, 1) + '?', a: b, hint: 'Retire a vírgula.' },
          { show: M(a + (minus ? ' − ' : ' + ') + b), q: a + (minus ? ' − ' : ' + ') + b + ' = ? (décimos)', a: res, hint: 'Aritmética comum.' },
          { show: res + ' ' + he('décimos'), q: 'Coloque a vírgula de volta: ' + res + ' décimos é quanto?', a: res / 10, hint: 'A vírgula vai antes do último algarismo.' }], fin: fx(res, 1) };
      }
      if (lv === 2) {
        var x = R(11, 99), y; do { y = R(101, 999); } while (y % 10 === 0); var xs = x * 10, minus2 = Math.random() < .4;
        if (minus2 && xs < y) { minus2 = false; }
        var r2 = minus2 ? xs - y : xs + y;
        return { ex: fx(x, 1) + (minus2 ? ' − ' : ' + ') + fx(y, 2), steps: [
          { show: M(fx(xs, 2)) + (minus2 ? ' − ' : ' + ') + fx(y, 2), q: 'Acrescente um zero para que os dois números estejam em centésimos: ' + fx(x, 1) + ' = ' + fx(xs, 2) + '. Quantos centésimos isso dá?', a: xs, hint: 'Retire a vírgula de ' + fx(xs, 2) + '.' },
          { show: xs + (minus2 ? ' − ' : ' + ') + M(y), q: 'E quantos centésimos há em ' + fx(y, 2) + '?', a: y, hint: 'Retire a vírgula.' },
          { show: M(xs + (minus2 ? ' − ' : ' + ') + y), q: xs + (minus2 ? ' − ' : ' + ') + y + ' = ?', a: r2, hint: 'Aritmética comum.' },
          { show: r2 + ' ' + he('centésimos'), q: 'Coloque a vírgula de volta, dois algarismos a partir do fim. Quanto dá?', a: r2 / 100, hint: 'Dois algarismos depois da vírgula.' }], fin: fx(r2, 2) };
      }
      var p1 = R(1, 2), A = p1 === 1 ? R(2, 9) : R(11, 99), B = R(2, 9), p2 = Math.random() < .5 ? 1 : 0, tot = p1 + p2;
      return { ex: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), steps: [
        { show: M(A + ' × ' + B), q: 'Multiplique sem as vírgulas: ' + A + ' × ' + B + ' = ?', a: A * B, hint: 'Multiplicação comum.' },
        { show: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), q: 'Quantos algarismos depois da vírgula existem nos dois números juntos?', a: tot, hint: 'Conte: em ' + fx(A, p1) + ' Há ' + p1 + (p2 ? ', e em ' + fx(B, 1) + ' há 1.' : ', e em ' + B + ' não há nenhum.') },
        { show: (A * B) + ' → ' + tot + ' ' + he('algarismos depois da vírgula'), q: 'Coloque a vírgula. Qual é a resposta?', a: A * B / Math.pow(10, tot), hint: 'Conte ' + tot + ' algarismos a partir do fim e coloque a vírgula. Se faltarem algarismos, acrescente um zero na frente.' }], fin: String(+(A * B / Math.pow(10, tot)).toFixed(tot)) };
    } });

  // ---------- ממוצע ----------
  T.push({ id: 'memutza', em: '📊', name: 'Média', grade: '5º–6º ano e 8º ano', q: ['35172'],
    lesson: [
      { m: '80, 90, 70', t: 'Três provas: oitenta, noventa e setenta. Qual é a média das notas?' },
      { m: '<div class="mx-cols"><i style="height:80%"></i><i style="height:90%"></i><i style="height:70%"></i></div>', t: 'Pense nelas como três torres. A média é a altura que todas teriam se passássemos blocos das mais altas para as mais baixas até ficarem iguais.' },
      { m: '80 + 90 + 70 = ' + M('240'), t: 'Em números: primeiro some todas. Duzentos e quarenta.' },
      { m: '240 ÷ ' + M('3') + ' = <b class="ok">80</b>', t: 'Depois divida pela quantidade de números. São três provas, então divida por três. A média é oitenta.' },
      { m: he('Uma média de 85 em quatro provas?') + '<br>85 × 4 = 340', t: 'E se você quiser atingir uma certa média? Multiplique a média pelo número de provas para saber quanto o total precisa ser.' },
      { m: '340 − 240 = <b class="ok">100</b>', t: 'Subtraia o que você já tem e saberá o que precisa na última prova. Aqui você precisa de cem.' }
    ],
    gen: function (lv) {
      var cnt = lv === 1 ? R(3, 4) : R(4, 6), avg = R(lv === 1 ? 5 : 60, lv === 1 ? 20 : 90), arr = [], s = 0, i;
      for (i = 0; i < cnt - 1; i++) { var v = avg + R(lv === 1 ? -4 : -15, lv === 1 ? 4 : 10); arr.push(v); s += v; }
      var last = avg * cnt - s;
      if (lv < 3) {
        if (last < 0 || last > (lv === 1 ? 40 : 100)) return this.gen(lv);
        arr.push(last);
        return { ex: he((lv === 1 ? 'Qual é a média de ' : 'Notas: ') + arr.join(', ') + (lv === 1 ? '?' : '. Qual é a média?')), steps: [
          { show: M(arr.join(' + ')), q: 'Some todas. O que você obtém?', a: avg * cnt, hint: 'Você pode somá-las duas a duas.' },
          { show: (avg * cnt) + ' ÷ ?', q: 'Quantos números há?', a: cnt, hint: 'Conte-os.' },
          { show: (avg * cnt) + ' ÷ ' + cnt, q: (avg * cnt) + ' ÷ ' + cnt + ' = ?', a: avg, hint: 'Divisão.' }], fin: he('Média ' + avg) };
      }
      var target = R(75, 92), have = arr.slice(0, 3), sh = have[0] + have[1] + have[2], need = target * 4 - sh;
      if (need < 40 || need > 100) return this.gen(lv);
      return { ex: he('Notas: ' + have.join(', ') + '. O que você precisa na quarta prova para que a média seja ' + target + '?'), steps: [
        { show: M(target + ' × 4'), q: 'Qual deve ser o total das quatro provas? ' + target + ' × 4 = ?', a: target * 4, hint: 'A média vezes o número de provas.' },
        { show: M(have.join(' + ')), q: 'Quanto você já tem? ' + have.join(' + ') + ' = ?', a: sh, hint: 'Some as três notas.' },
        { show: M((target * 4) + ' − ' + sh), q: 'Quanto falta?', a: need, hint: 'O que você precisa menos o que você tem.' }], fin: he('Você precisa ' + need) };
    } });

  // ---------- יחס ופרופורציה ----------
  T.push({ id: 'yachas', em: '🍹', name: 'Razão e proporção', grade: 'Anos 6 e 8', q: ['35371'],
    lesson: [
      { m: he('3 cadernos = ₪12') + '<br>' + he('5 cadernos = ?'), t: 'Três cadernos custam doze shekels. Quanto custarão cinco?' },
      { m: he('Um caderno:') + ' 12 ÷ 3 = ' + M('4'), t: 'O jeito mais seguro: primeiro descubra quanto custa um. Doze dividido por três são quatro shekels.' },
      { m: '4 × 5 = <b class="ok">20</b> ₪', t: 'Agora multiplique pela quantidade que quiser: quatro vezes cinco são vinte shekels.' },
      { m: '2 : 3', t: 'Uma razão de dois para três significa: para cada dois do primeiro tipo, há três do segundo. Cinco partes no total.' },
      { m: he('40 na razão 2:3') + '<br>40 ÷ 5 = 8 → 16 , 24', t: 'Para dividir quarenta na razão de dois para três: cinco partes, cada parte é oito. Duas partes são dezesseis, três partes são vinte e quatro.' },
      { m: F(3, 4) + ' = ' + F(9, 'x') + ' → x = ' + F('4 × 9', '3') + ' = <b class="ok">12</b>', t: 'E uma proporção: duas razões iguais. Multiplique em cruz: quatro vezes nove são trinta e seis, dividido por três. x é igual a doze.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var item = pick([['cadernos', '₪'], ['canetas', '₪'], ['kg de maçãs', '₪'], ['ingressos', '₪']]), n1 = R(2, 6), u = R(2, 15), n2; do { n2 = R(2, 12); } while (n2 === n1);
        return { ex: he(n1 + ' ' + item[0] + ' custam ' + n1 * u + ' ' + item[1] + '. Quanto custam estes: ' + n2 + '?'), steps: [
          { show: M(n1 * u + ' ÷ ' + n1), q: 'Quanto custa um? ' + n1 * u + ' ÷ ' + n1 + ' = ?', a: u, hint: 'Divida o preço pela quantidade.' },
          { show: M(u + ' × ' + n2), q: 'E quanto custam estes: ' + n2 + '?', a: u * n2, hint: 'O preço de um vezes a quantidade.' }], fin: he(u * n2 + ' ' + item[1]) };
      }
      if (lv === 2) {
        var a = R(1, 5), b; do { b = R(2, 7); } while (gcd(a, b) !== 1 || a === b); var part = R(2, 12), tot = (a + b) * part;
        return { ex: he('Divida ' + tot + ' balas entre Dana e Yossi na razão de ' + a + ':' + b + '. Quantas cada um recebe?'), steps: [
          { show: M(a + ' + ' + b), q: 'Quantas partes há no total?', a: a + b, hint: 'Some os números da razão.' },
          { show: M(tot + ' ÷ ' + (a + b)), q: 'Quantas balas há em cada parte?', a: part, hint: 'Divida o total pelo número de partes.' },
          { show: M(a + ' × ' + part), q: 'Quantas Dana recebe (' + a + ' partes)?', a: a * part, hint: 'O número de partes dela vezes o tamanho de uma parte.' },
          { show: M(b + ' × ' + part), q: 'E quantas Yossi recebe (' + b + ' partes)?', a: b * part, hint: 'Confira: juntos devem somar ' + tot + '.' }], fin: he('Dana ' + a * part + ', Yossi ' + b * part) };
      }
      var A = R(2, 9), B = R(2, 9), k = R(2, 6); if (A === B) B++;
      var C = A * k, X = B * k;
      return { ex: F(A, B) + ' = ' + F(C, 'x'), steps: [
        { show: 'x = ' + F(M(B + ' × ' + C), A), q: 'Multiplique em cruz: ' + B + ' × ' + C + ' = ?', a: B * C, hint: 'O denominador da primeira fração vezes o numerador da segunda.' },
        { show: 'x = ' + F(B * C, M(A)), q: 'Divida por ' + A + '. x = ?', a: X, hint: (B * C) + ' ÷ ' + A }], fin: 'x = ' + X };
    } });

  // ---------- הסתברות ----------
  T.push({ id: 'histabrut', em: '🎲', name: 'Probabilidade', grade: '7º–9º ano', q: ['35172', '35371'],
    lesson: [
      { m: '🪙 → ' + F(1, 2), t: 'Probabilidade é a chance de algo acontecer. Uma moeda tem dois resultados possíveis, e a chance de sair cara é um em dois, ou metade.' },
      { m: F(he('Resultados favoráveis'), he('Todos os resultados')), t: 'A regra: o número de resultados favoráveis ao que queremos, dividido pelo número de todos os resultados.' },
      { m: '🎲 P(3) = ' + F(1, 6), t: 'Um dado tem seis resultados possíveis. A chance de sair um três é um em seis.' },
      { m: '🎲 ' + he('Par') + ': 2, 4, 6 → ' + F(3, 6) + ' = ' + F(1, 2), t: 'A chance de sair um número par: dois, quatro ou seis. Três em seis, que é metade.' },
      { m: '🔴🔴🔴🔵🔵 → P(🔴) = ' + F(3, 5), t: 'Uma sacola tem três bolas vermelhas e duas azuis. A chance de tirar uma vermelha é três em cinco.' },
      { m: 'P(' + he('Não vermelha') + ') = 1 − ' + F(3, 5) + ' = ' + F(2, 5), t: 'E a chance de que não aconteça: um menos a chance de que aconteça. Todas as probabilidades juntas somam um.' }
    ],
    gen: function (lv) {
      if (lv === 2) {
        var ev = pick([['um número par', 3], ['um número ímpar', 3], ['um número maior que 4', 2], ['um número menor que 3', 2], ['um número divisível por 3', 2], ['6', 1], ['um número maior que 1', 5]]);
        var g = gcd(ev[1], 6);
        return { ex: he('Você joga um dado. Qual é a chance de sair ' + ev[0] + '?'), steps: [
          { show: '1, 2, 3, 4, 5, 6', q: 'Quantos resultados correspondem a "' + ev[0] + '"?', a: ev[1], hint: 'Percorra de 1 a 6 e conte.' },
          { show: F(ev[1], 6), q: 'Qual é a probabilidade? (fração simplificada)', a: ev[1] / 6, fr: [ev[1] / g, 6 / g], hint: 'Resultados favoráveis divididos por 6, e simplifique se possível.' }], fin: fracVal(ev[1], 6) };
      }
      var r = R(1, 8), b = R(1, 8), gr = lv === 3 ? R(0, 5) : 0, tot = r + b + gr, col = lv === 3 ? 'Não vermelha' : 'Vermelho', fav = lv === 3 ? tot - r : r, gg = gcd(fav, tot);
      var bag = he(r + ' vermelhas, ' + b + ' azuis' + (gr ? ' e ' + gr + ' verdes' : ''));
      var st = [{ show: bag, q: 'Quantas bolas há na sacola no total?', a: tot, hint: 'Some todas as cores.' }];
      if (lv === 3) {
        st.push({ show: 'P(🔴) = ' + F(r, tot), q: 'Qual é a chance de tirar uma vermelha? (fração)', a: r / tot, fr: [r / gcd(r, tot), tot / gcd(r, tot)], hint: r + ' vermelhas de ' + tot + '. Simplifique se possível.' });
        st.push({ show: '1 − ' + F(r, tot), q: 'E qual é a chance de não ser vermelha? (fração simplificada)', a: fav / tot, fr: [fav / gg, tot / gg], hint: '1 = ' + tot + '/' + tot + '. Subtraia ' + r + '/' + tot + '.' });
      } else st.push({ show: F(r, tot), q: 'Qual é a chance de tirar uma bola vermelha? (fração simplificada)', a: r / tot, fr: [r / gg, tot / gg], hint: 'O número de bolas vermelhas dividido por todas as bolas: ' + r + '/' + tot + '.' });
      return { ex: he('Uma sacola tem ' + r + ' bolas vermelhas, ' + b + ' azuis' + (gr ? ' e ' + gr + ' verdes' : '') + '. Qual é a chance de tirar ' + col + '?'), steps: st, fin: fracVal(fav, tot) };
    } });

  // ---------- פונקציה קווית ----------
  T.push({ id: 'kav', em: '📈', name: 'Função linear e gráfico', grade: '8º–9º ano', q: ['35172', '35372'],
    lesson: [
      { m: 'y = 2x + 1', t: 'Uma função linear é uma regra que recebe x e devolve y. Aqui: multiplique x por dois e some um. No gráfico, ela parece uma reta.' },
      { m: GRAPH, t: 'Este é o gráfico de y igual a dois x mais um. O ponto verde é onde a reta cruza o eixo y, na altura um.' },
      { m: 'y = ' + M('m') + 'x + ' + M('b'), t: 'Na forma geral, y igual a m x mais b. b é onde a reta cruza o eixo y. m é a inclinação: quanto a reta sobe quando você anda uma casa para a direita.' },
      { m: 'm = 2 → ' + he('Uma casa para a direita, duas para cima'), t: 'No nosso exemplo a inclinação é dois: a cada passo para a direita, a reta sobe dois. Uma inclinação negativa significa que a reta desce.' },
      { m: '(1, 3) , (3, 7)<br>m = ' + F('7 − 3', '3 − 1') + ' = ' + F(4, 2) + ' = <b class="ok">2</b>', t: 'Se houver dois pontos na reta, a inclinação é a diferença entre os valores de y dividida pela diferença entre os valores de x. Sete menos três é quatro. Três menos um é dois. Quatro dividido por dois é dois.' },
      { m: '3 = 2·1 + b → b = <b class="ok">1</b>', t: 'E assim se encontra b: substitua um ponto na equação. Três é igual a dois vezes um mais b, então b é um.' }
    ],
    gen: function (lv) {
      var m = nz(-4, 5), b = R(-8, 8), x1 = R(-4, 5);
      var eq = 'y = ' + lin(m, b);
      if (lv === 1) {
        return { ex: he('Função') + ' ' + eq + '<br>' + he('Quanto vale y quando ') + 'x = ' + num(x1) + '?', steps: [
          { show: 'y = ' + M(num(m) + '·' + p(x1)) + (b ? (b < 0 ? ' − ' + (-b) : ' + ' + b) : ''), q: 'Substitua: ' + num(m) + ' × ' + p(x1) + ' = ?', a: m * x1, hint: 'Atenção aos sinais.' },
          { show: 'y = ' + M(num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b)), q: 'Agora some b. y = ?', a: m * x1 + b, hint: num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b) }], fin: 'y = ' + num(m * x1 + b) };
      }
      var dx = R(1, 4), x2 = x1 + dx, y1 = m * x1 + b, y2 = m * x2 + b;
      var st = [
        { show: 'm = ' + F(M(num(y2) + ' − ' + p(y1)), num(x2) + ' − ' + p(x1)), q: 'A diferença entre os valores de y: ' + num(y2) + ' − ' + p(y1) + ' = ?', a: y2 - y1, hint: 'O y do segundo ponto menos o y do primeiro.' },
        { show: 'm = ' + F(num(y2 - y1), M(num(x2) + ' − ' + p(x1))), q: 'A diferença entre os valores de x: ' + num(x2) + ' − ' + p(x1) + ' = ?', a: dx, hint: 'Na mesma ordem usada para y.' },
        { show: 'm = ' + F(num(y2 - y1), dx), q: 'A inclinação m = ?', a: m, hint: 'Divida.' }];
      var ex = he('A reta passa pelos pontos') + '<br>(' + num(x1) + ', ' + num(y1) + ') , (' + num(x2) + ', ' + num(y2) + ')<br>' + he(lv === 2 ? 'Qual é a inclinação?' : 'Qual é a equação da reta?');
      if (lv === 2) return { ex: ex, steps: st, fin: 'm = ' + num(m) };
      st.push({ show: num(y1) + ' = ' + num(m) + '·' + p(x1) + ' + ' + M('b'), q: 'Substitua o primeiro ponto. b = ?', a: b, hint: 'b = ' + num(y1) + ' − ' + p(m * x1) });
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
  var SV_QUADS = '<svg viewBox="0 0 260 120" class="mx-svg" aria-hidden="true"><path d="M20 90 L90 90 L110 30 L40 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/><text x="65" y="112" fill="#a1abc2" font-size="11" text-anchor="middle">Paralelogramo</text>' +
    '<path d="M175 15 L210 60 L175 105 L140 60 Z" fill="rgba(127,209,168,.12)" stroke="#7fd1a8" stroke-width="2.5"/><line x1="140" y1="60" x2="210" y2="60" stroke="#dcb769" stroke-dasharray="4 3"/><line x1="175" y1="15" x2="175" y2="105" stroke="#dcb769" stroke-dasharray="4 3"/><text x="230" y="64" fill="#a1abc2" font-size="11" text-anchor="middle">Losango</text></svg>';

  // ---------- מספרים מכוונים ----------
  T.push({ id: 'mechuvanim', em: '➖', name: 'Números com sinal: somar, subtrair, multiplicar e dividir', grade: '7º ano',
    lesson: [
      { m: SV_NLINE, t: 'Na reta numérica, os números positivos ficam à direita do zero e os negativos à esquerda. Quanto mais à esquerda, menor o número.' },
      { m: '3 ↔ −3 &nbsp; |−3| = ' + M('3'), t: 'Todo número tem um oposto, à mesma distância do zero do outro lado: três e negativo três. A distância até o zero chama-se valor absoluto, e ele é sempre positivo.' },
      { m: '−4 + (−3) = <b class="ok">−7</b>', t: 'Somando dois números com o mesmo sinal: some os valores absolutos e mantenha o sinal. Quatro mais três é sete, e ambos são negativos, então negativo sete.' },
      { m: '−8 + 5 = <b class="ok">−3</b>', t: 'Somando números com sinais diferentes: subtraia o menor do maior, sem os sinais, e fique com o sinal do número de maior valor absoluto. Oito menos cinco é três. Oito é maior e é negativo, então negativo três.' },
      { m: '5 − (−2) = 5 + ' + M('2') + ' = <b class="ok">7</b>', t: 'Subtrair é somar o número oposto. Cinco menos negativo dois é cinco mais dois, que é sete.' },
      { m: '(−) · (−) = + &nbsp; (−) · (+) = −', t: 'Na multiplicação e na divisão: trabalhe com os números sem os sinais. Se os sinais forem iguais, o resultado é positivo. Se forem diferentes, o resultado é negativo.' },
      { m: '(−6) · (−3) = <b class="ok">18</b> &nbsp; 20 ÷ (−4) = <b class="ok">−5</b>', t: 'Negativo seis vezes negativo três: sinais iguais, dezoito. Vinte dividido por negativo quatro: sinais diferentes, negativo cinco.' }
    ],
    gen: function (lv) {
      function addSteps(a, b) { // a + b
        if ((a < 0) === (b < 0)) return [
          { show: '|' + num(a) + '| + |' + num(b) + '|', q: 'Mesmo sinal: some sem os sinais. ' + abs(a) + ' + ' + abs(b) + ' = ?', a: abs(a) + abs(b), hint: 'Ignore os sinais de menos por um momento e some.' },
          { show: num(a) + ' + ' + p(b), q: 'E mantenha o sinal comum. Qual é o resultado?', a: a + b, hint: a < 0 ? 'Os dois são negativos, então o resultado é negativo.' : 'Os dois são positivos, então o resultado é positivo.' }];
        var big = abs(a) >= abs(b) ? a : b;
        return [
          { show: '|' + num(big) + '| − |' + num(big === a ? b : a) + '|', q: 'Sinais diferentes: subtraia o menor do maior, sem os sinais. ' + Math.max(abs(a), abs(b)) + ' − ' + Math.min(abs(a), abs(b)) + ' = ?', a: abs(abs(a) - abs(b)), hint: 'O maior menos o menor, sem os sinais de menos.' },
          { show: num(a) + ' + ' + p(b), q: 'O sinal é o de ' + num(big) + ' (o de maior valor absoluto). Qual é o resultado?', a: a + b, hint: big < 0 ? 'O número de maior valor absoluto é negativo, então o resultado é negativo.' : 'O número de maior valor absoluto é positivo, então o resultado é positivo.' }];
      }
      if (lv === 1) {
        var a = nz(-15, 15), b = nz(-15, 15), minus = Math.random() < 0.5;
        if (!minus) { if ((a < 0) === (b < 0) && Math.random() < 0.6) b = -b; return { ex: num(a) + ' + ' + p(b), steps: addSteps(a, b), fin: num(a + b) }; }
        var st = [{ show: num(a) + ' − ' + p(b) + ' = ' + num(a) + ' + ' + M('?'), q: 'Subtrair é somar o oposto. Qual é o oposto de ' + num(b) + '?', a: -b, hint: 'Inverta o sinal.' }].concat(addSteps(a, -b));
        return { ex: num(a) + ' − ' + p(b), steps: st, fin: num(a - b) };
      }
      if (lv === 2) {
        var x = nz(-12, 12), y = nz(-9, 9), div = Math.random() < 0.5;
        if (x > 0 && y > 0) x = -x;
        var res = x * y, ex = div ? num(res) + ' ÷ ' + p(y) : p(x) + ' · ' + p(y);
        return { ex: ex, steps: [
          { show: div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' · ' + abs(y), q: 'Primeiro sem os sinais: ' + (div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' × ' + abs(y)) + ' = ?', a: div ? abs(x) : abs(res), hint: div ? 'Divisão normal, como na tabuada.' : 'Multiplicação comum.' },
          { show: ex, q: 'Agora o sinal: sinais iguais dão mais, sinais diferentes dão menos. Qual é o resultado?', a: div ? x : res, hint: ((div ? res : x) < 0) === (y < 0) ? 'Os dois sinais são iguais, então o resultado é positivo.' : 'Os sinais são diferentes, então o resultado é negativo.' }], fin: num(div ? x : res) };
      }
      var u = nz(-9, 9), v = nz(-9, 9), c = nz(-20, 20), d = nz(-12, 12);
      if (u > 0 && v > 0) v = -v;
      var pr = u * v, s1 = pr + c, s2 = s1 - d;
      return { ex: p(u) + ' · ' + p(v) + ' + ' + p(c) + ' − ' + p(d), steps: [
        { show: M(p(u) + ' · ' + p(v)) + ' + ' + p(c) + ' − ' + p(d), q: 'Multiplique primeiro: ' + p(u) + ' × ' + p(v) + ' = ?', a: pr, hint: 'Sinais iguais: mais. Diferentes: menos.' },
        { show: M(num(pr) + ' + ' + p(c)) + ' − ' + p(d), q: num(pr) + ' + ' + p(c) + ' = ?', a: s1, hint: (pr < 0) === (c < 0) ? 'Sinal igual: some e mantenha o sinal.' : 'Sinais diferentes: subtraia o menor do maior e use o sinal do número de maior valor absoluto.' },
        { show: M(num(s1) + ' − ' + p(d)), q: 'Subtrair é somar o oposto: ' + num(s1) + ' + ' + p(-d) + ' = ?', a: s2, hint: 'O oposto de ' + num(d) + ' é ' + num(-d) + '.' }], fin: num(s2) };
    } });

  // ---------- זוויות ----------
  T.push({ id: 'zaviot', em: '📐', name: 'Ângulos: adjacentes, opostos pelo vértice e no triângulo', grade: 'Anos 7–8', q: ['35371'],
    lesson: [
      { m: SV_ANG, t: 'Quando duas retas se cruzam, formam-se quatro ângulos. Alfa e beta estão um ao lado do outro sobre uma reta. Eles são chamados de ângulos adjacentes.' },
      { m: 'α + β = ' + M('180°'), t: 'Ângulos adjacentes se completam formando uma reta, então a soma deles é cento e oitenta graus.' },
      { m: 'α = γ', t: 'Alfa e gama estão um em frente ao outro, e são chamados de ângulos opostos pelo vértice. Ângulos opostos pelo vértice são iguais entre si.' },
      { m: '50° + 60° + ' + M('?') + ' = 180°', t: 'A soma dos ângulos de um triângulo é sempre cento e oitenta graus. Se dois ângulos são cinquenta e sessenta, o terceiro é setenta.' },
      { m: he('Retas paralelas:') + '<br>' + he('Ângulos alternos são iguais · Ângulos correspondentes são iguais'), t: 'Quando uma reta corta duas retas paralelas, os ângulos alternos são iguais, e os ângulos correspondentes são iguais.' },
      { m: '(2x + 20) + (3x + 10) = 180', t: 'Às vezes os ângulos são escritos usando x. Monte uma equação com a regra: ângulos adjacentes somam cento e oitenta, ou ângulos opostos pelo vértice são iguais, e resolva.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(3, 16) * 10 + pick([0, 5]);
        return { ex: he('O ângulo α é ' + al + '°. β é adjacente a α, e γ é oposto pelo vértice a α. Encontre β e γ.'), steps: [
          { show: 'α + β = 180°', q: 'Ângulos adjacentes: β = 180° − ' + al + '° = ?', a: 180 - al, hint: 'Ângulos adjacentes somam 180.' },
          { show: 'γ = α', q: 'Ângulos opostos pelo vértice são iguais. γ = ?', a: al, hint: 'Um ângulo oposto pelo vértice é igual ao ângulo que está em frente a ele.' }], fin: 'β = ' + deg(180 - al) + ' · γ = ' + deg(al) };
      }
      if (lv === 2) {
        var A = R(3, 9) * 10 + pick([0, 5]), B = R(2, 9) * 10;
        if (A + B > 160) B = 160 - A;
        return { ex: he('Um triângulo tem dois ângulos: ' + A + '° e ' + B + '°. Qual é o terceiro ângulo? E qual é o ângulo adjacente a ele?'), steps: [
          { show: A + '° + ' + B + '°', q: 'A soma dos dois ângulos conhecidos:', a: A + B, hint: 'Some-os.' },
          { show: '180° − ' + (A + B) + '°', q: 'Os ângulos de um triângulo somam 180°. O terceiro ângulo = ?', a: 180 - A - B, hint: 'Subtraia de 180.' },
          { show: '180° − ' + (180 - A - B) + '°', q: 'E o ângulo adjacente ao terceiro ângulo (o ângulo externo):', a: A + B, hint: 'Um ângulo adjacente completa para 180. Observação: ele é igual à soma dos outros dois ângulos.' }], fin: deg(180 - A - B) + ' · ' + deg(A + B) };
      }
      var eq = Math.random() < 0.5, x, a1 = R(2, 5), b1 = R(1, 4) * 5, a2, b2, ang;
      if (eq) { // קודקודיות או מתחלפות: שוות
        a2 = a1 + R(1, 3); x = R(4, 15); b2 = a1 * x + b1 - a2 * x;
        ang = a1 * x + b1;
        if (ang <= 0 || ang >= 180 || b2 === 0) { a1 = 3; b1 = 10; a2 = 5; x = 15; b2 = -20; ang = 55; }
        return { ex: he('Dois ângulos alternos entre retas paralelas:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Encontre x e a medida do ângulo.'), steps: [
          { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Ângulos alternos são iguais. Passe os termos para o outro lado: quantos x sobram de um lado? (' + a2 + ' − ' + a1 + ')', a: a2 - a1, hint: 'Subtraia o coeficiente menor do maior.' },
          { show: (a2 - a1) + 'x = ' + num(b1) + ' − ' + p(b2), q: 'E os números? ' + num(b1) + ' − ' + p(b2) + ' = ?', a: b1 - b2, hint: 'O número do lado de ' + lin(a1, b1) + ' menos o número do outro lado.' },
          { show: 'x = ' + F(b1 - b2, a2 - a1), q: 'x = ?', a: x, hint: 'Divida.' },
          { show: lin(a1, b1) + ' = ' + a1 + '·' + x + ' + ' + b1, q: 'Substitua x. A medida do ângulo:', a: ang, hint: 'Multiplique e some.' }], fin: 'x = ' + x + ' · ' + deg(ang) };
      }
      x = R(5, 20); a2 = R(2, 5); b2 = pick([0, 5, 10, 20, -10]); ang = a1 * x + b1;
      var tot = (a1 + a2) * x + b1 + b2;
      if (tot !== 180) b2 += 180 - tot;
      var ang2 = a2 * x + b2;
      if (ang2 <= 0 || ang <= 0) { a1 = 2; b1 = 20; a2 = 3; b2 = 10; x = 30; ang = 80; ang2 = 100; }
      return { ex: he('Dois ângulos adjacentes:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Encontre x e os dois ângulos.'), steps: [
        { show: '(' + lin(a1, b1) + ') + (' + lin(a2, b2) + ') = 180', q: 'Ângulos adjacentes: a soma é 180. Some os termos semelhantes: quantos x há no total?', a: a1 + a2, hint: a1 + ' + ' + a2 },
        { show: (a1 + a2) + 'x' + sg(b1 + b2) + ' = 180', q: (a1 + a2) + 'x = 180 − ' + p(b1 + b2) + ' = ?', a: 180 - b1 - b2, hint: 'Passe o número para o outro lado.' },
        { show: 'x = ' + F(180 - b1 - b2, a1 + a2), q: 'x = ?', a: x, hint: 'Divida.' },
        { show: lin(a1, b1) + ' = ' + a1 + '·' + x + sg(b1), q: 'O primeiro ângulo:', a: ang, hint: 'Substitua x.' },
        { show: '180° − ' + ang + '°', q: 'E o segundo ângulo:', a: 180 - ang, hint: 'Um ângulo adjacente completa para 180.' }], fin: 'x = ' + x + ' · ' + deg(ang) + ', ' + deg(180 - ang) };
    } });

  // ---------- ביטויים אלגבריים והצבה ----------
  T.push({ id: 'bituyim', em: '🔤', name: 'Expressões algébricas e substituição', grade: '7º ano',
    lesson: [
      { m: '3 · ' + M('x') + ' + 5', t: 'Uma expressão algébrica é uma expressão matemática com uma variável, uma letra que representa um número. Aqui: três vezes x, mais cinco.' },
      { m: '3x = 3 · x', t: 'Quando três e x são escritos um ao lado do outro, significa três vezes x. O sinal de multiplicação simplesmente é omitido.' },
      { m: 'x = 4 → 3 · ' + M('4') + ' + 5', t: 'Substituição: troque a letra por um número. Se x vale quatro, escreva quatro no lugar de cada x.' },
      { m: '12 + 5 = <b class="ok">17</b>', t: 'Depois calcule seguindo a ordem das operações: primeiro a multiplicação, três vezes quatro é doze, e depois mais cinco, dezessete.' },
      { m: 'x = −2 → ' + M('(−2)') + '² = 4', t: 'Ao substituir um número negativo, coloque-o entre parênteses. Menos dois ao quadrado é quatro, porque menos vezes menos é mais.' },
      { m: '2a − 3b , a = 5 , b = −1<br>10 − (−3) = <b class="ok">13</b>', t: 'Podem existir várias letras. Substitua cada uma no seu lugar: dois vezes cinco é dez. Três vezes menos um é menos três. Dez menos menos três é treze.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 9), b = R(1, 20), x = R(1, 10), op = Math.random() < 0.7;
        var ex = op ? a + 'x + ' + b : a + 'x − ' + b;
        if (!op && a * x < b) x = Math.ceil(b / a) + R(0, 3);
        return { ex: he('Substitua') + ' x = ' + x + ' ' + he('na expressão') + '<br>' + ex, steps: [
          { show: M(a + ' · ' + x) + (op ? ' + ' : ' − ') + b, q: 'Primeiro a multiplicação: ' + a + ' × ' + x + ' = ?', a: a * x, hint: a + 'x significa ' + a + ' vezes x.' },
          { show: M(a * x + (op ? ' + ' : ' − ') + b), q: 'E agora ' + a * x + (op ? ' + ' : ' − ') + b + ' = ?', a: op ? a * x + b : a * x - b, hint: 'Adição ou subtração normal.' }], fin: num(op ? a * x + b : a * x - b) };
      }
      if (lv === 2) {
        var p1 = R(2, 6), q1 = R(2, 6), av = nz(-6, 8), bv = nz(-6, 6), minus = Math.random() < 0.5;
        var t1 = p1 * av, t2 = q1 * bv, res = minus ? t1 - t2 : t1 + t2;
        return { ex: he('Substitua') + ' a = ' + num(av) + ' , b = ' + num(bv) + '<br>' + p1 + 'a ' + (minus ? '−' : '+') + ' ' + q1 + 'b', steps: [
          { show: M(p1 + ' · ' + p(av)) + (minus ? ' − ' : ' + ') + q1 + ' · ' + p(bv), q: p1 + ' × ' + p(av) + ' = ?', a: t1, hint: 'Preste atenção no sinal.' },
          { show: num(t1) + (minus ? ' − ' : ' + ') + M(q1 + ' · ' + p(bv)), q: q1 + ' × ' + p(bv) + ' = ?', a: t2, hint: 'Preste atenção no sinal.' },
          { show: M(num(t1) + (minus ? ' − ' : ' + ') + p(t2)), q: 'Agora calcule: ' + num(t1) + (minus ? ' − ' : ' + ') + p(t2) + ' = ?', a: res, hint: minus ? 'Subtrair é somar o oposto.' : 'Adição de números com sinal.' }], fin: num(res) };
      }
      var xv = nz(-5, 5), bb = nz(-6, 6), cc = R(-9, 9), sq = xv * xv, mid = bb * xv, tot = sq + mid + cc;
      return { ex: he('Substitua') + ' x = ' + num(xv) + '<br>' + quad(1, bb, cc).replace(' = 0', ''), steps: [
        { show: M(p(xv) + '²'), q: 'Primeiro a potência: ' + p(xv) + '² = ?', a: sq, hint: 'Um número ao quadrado é sempre positivo (ou zero).' },
        { show: sq + ' ' + M((bb < 0 ? '−' : '+') + ' ' + abs(bb) + ' · ' + p(xv)) + (cc ? sg(cc) : ''), q: num(bb) + ' × ' + p(xv) + ' = ?', a: mid, hint: 'Multiplique, incluindo o sinal do coeficiente.' },
        { show: M(sq + ' + ' + p(mid) + (cc ? sg(cc) : '')), q: 'Some tudo. O resultado:', a: tot, hint: sq + ' + ' + p(mid) + (cc ? sg(cc) : '') }], fin: num(tot) };
    } });

  // ---------- מערכת צירים ----------
  T.push({ id: 'tzirim', em: '🗺️', name: 'Plano cartesiano: pontos, segmentos e áreas', grade: '7º ano',
    lesson: [
      { m: SV_AXES, t: 'Um plano cartesiano é formado por duas retas numéricas: o eixo x horizontal e o eixo y vertical. Eles se encontram no zero, na origem.' },
      { m: '(3, 2)', t: 'Cada ponto é escrito como um par ordenado: primeiro x, quantos passos para a direita ou para a esquerda, e depois y, quantos passos para cima ou para baixo. O ponto três, dois: três para a direita e dois para cima.' },
      { m: '(−2, −2)', t: 'Um número negativo significa a direção oposta: menos dois em x é dois para a esquerda, e menos dois em y é dois para baixo.' },
      { m: 'A(1, 3) , B(6, 3) → AB = 6 − 1 = <b class="ok">5</b>', t: 'Um segmento paralelo ao eixo x: os dois pontos têm o mesmo y. O comprimento é a diferença entre os valores de x, o maior menos o menor.' },
      { m: 'C(6, −1) → BC = 3 − (−1) = <b class="ok">4</b>', t: 'Um segmento paralelo ao eixo y: os dois pontos têm o mesmo x, e o comprimento é a diferença entre os valores de y. Três menos menos um é quatro.' },
      { m: '5 · 4 = <b class="ok">20</b>', t: 'A partir daí você pode calcular áreas: um retângulo com lados cinco e quatro tem área de vinte.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var x1 = R(0, 4), x2 = x1 + R(2, 7), y1 = R(0, 4), y2 = y1 + R(2, 6);
        return { ex: he('Retângulo ABCD:') + ' A(' + x1 + ', ' + y1 + ') B(' + x2 + ', ' + y1 + ') C(' + x2 + ', ' + y2 + ') D(' + x1 + ', ' + y2 + ')<br>' + he('Quais são as medidas dos lados e qual é a área?'), steps: [
          { show: 'AB = ' + x2 + ' − ' + x1, q: 'AB é paralelo ao eixo x. Seu comprimento:', a: x2 - x1, hint: 'A diferença entre os valores de x.' },
          { show: 'BC = ' + y2 + ' − ' + y1, q: 'BC é paralelo ao eixo y. Seu comprimento:', a: y2 - y1, hint: 'A diferença entre os valores de y.' },
          { show: (x2 - x1) + ' · ' + (y2 - y1), q: 'Área do retângulo:', a: (x2 - x1) * (y2 - y1), hint: 'Comprimento vezes largura.' }], fin: he('Área ' + (x2 - x1) * (y2 - y1)) };
      }
      if (lv === 2) {
        var ax = R(-6, -1), bx = R(1, 6), ay = R(-5, 0), cy = R(1, 6), w = bx - ax, h = cy - ay;
        return { ex: he('Retângulo ABCD:') + ' A(' + num(ax) + ', ' + num(ay) + ') B(' + bx + ', ' + num(ay) + ') C(' + bx + ', ' + cy + ')<br>' + he('Encontre D, o perímetro e a área.'), steps: [
          { show: 'D(' + M('?') + ', ?)', q: 'D está acima de A. Qual é a coordenada x de D?', a: ax, hint: 'O lado AD é paralelo ao eixo y, então A e D têm o mesmo x.' },
          { show: 'D(' + num(ax) + ', ' + M('?') + ')', q: 'E qual é a coordenada y de D?', a: cy, hint: 'D está na mesma altura que C.' },
          { show: 'AB = ' + bx + ' − ' + p(ax), q: 'Comprimento de AB:', a: w, hint: 'A diferença entre os valores de x. Menos com menos dá mais.' },
          { show: 'BC = ' + cy + ' − ' + p(ay), q: 'Comprimento de BC:', a: h, hint: 'A diferença entre os valores de y.' },
          { show: '2 · (' + w + ' + ' + h + ')', q: 'Perímetro do retângulo:', a: 2 * (w + h), hint: 'Dois lados longos e dois curtos.' },
          { show: w + ' · ' + h, q: 'Área do retângulo:', a: w * h, hint: 'Comprimento vezes largura.' }], fin: 'D(' + num(ax) + ', ' + cy + ') · ' + he('Circunferência ' + 2 * (w + h) + ' · Área ' + w * h) };
      }
      var px = R(-6, 0), qx = px + R(2, 5) * 2, y0 = R(-4, 1), tx = R(-3, 5), ty = y0 + pick([1, -1]) * R(2, 7), base = qx - px, hh = abs(ty - y0);
      return { ex: he('Triângulo:') + ' P(' + num(px) + ', ' + num(y0) + ') Q(' + num(qx) + ', ' + num(y0) + ') R(' + num(tx) + ', ' + num(ty) + ')<br>' + he('Qual é a área do triângulo?'), steps: [
        { show: 'PQ = ' + num(qx) + ' − ' + p(px), q: 'A base PQ é paralela ao eixo x. Seu comprimento:', a: base, hint: 'P e Q têm o mesmo y. Subtraia os valores de x.' },
        { show: 'h = |' + num(ty) + ' − ' + p(y0) + '|', q: 'A altura: a distância de R até a reta y = ' + num(y0) + '.', a: hh, hint: 'A diferença entre o y de R e ' + num(y0) + ', sem o sinal.' },
        { show: F(base + ' · ' + hh, 2), q: 'Área do triângulo:', a: base * hh / 2, hint: 'Base vezes altura, dividido por 2.' }], fin: he('Área ' + base * hh / 2) };
    } });

  // ---------- פילוג מורחב וכפל מקוצר ----------
  T.push({ id: 'kefel-mekutzar', em: '🧮', name: 'Expansão de parênteses e fórmulas de multiplicação abreviada', grade: '9º ano',
    lesson: [
      { m: '(a + b)(c + d) = ac + ad + bc + bd', t: 'A propriedade distributiva estendida: quando você multiplica dois conjuntos de parênteses, cada termo do primeiro multiplica cada termo do segundo. Quatro produtos.' },
      { m: '(x + 2)(x + 5) = x² + 5x + 2x + 10', t: 'Por exemplo: x vezes x é x ao quadrado. x vezes cinco é cinco x. Dois vezes x é dois x. E dois vezes cinco é dez.' },
      { m: '= x² + ' + M('7') + 'x + ' + M('10'), t: 'Depois some os termos semelhantes: cinco x mais dois x é sete x. Observação: sete é a soma de dois e cinco, e dez é o produto deles.' },
      { m: '(a + b)² = a² + ' + M('2ab') + ' + b²', t: 'A primeira fórmula de multiplicação abreviada: o quadrado de uma soma. O quadrado do primeiro, mais duas vezes o produto, mais o quadrado do segundo.' },
      { m: '(a − b)² = a² − 2ab + b²', t: 'O quadrado de uma diferença: a mesma coisa, só que o termo do meio tem um sinal de menos.' },
      { m: '(a + b)(a − b) = a² − b²', t: 'E a soma vezes a diferença: o quadrado do primeiro menos o quadrado do segundo. Os termos do meio se cancelam.' },
      { m: '(x + 3)² = x² + ' + M('6') + 'x + 9', t: 'Exemplo: x mais três, ao quadrado. x ao quadrado, mais duas vezes três x, que é seis x, mais nove.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var m = nz(-9, 9), n = nz(-9, 9);
        return { ex: brk2(m) + brk2(n) + ' = x² + ?x + ?', steps: [
          { show: 'x · x = x²', q: 'Qual é o coeficiente de x depois de somar os termos semelhantes? (' + num(m) + ' + ' + p(n) + ')', a: m + n, hint: 'x · ' + p(n) + ' mais ' + p(m) + ' · x: some os coeficientes.' },
          { show: p(m) + ' · ' + p(n), q: 'E qual é o termo independente? (' + p(m) + ' × ' + p(n) + ')', a: m * n, hint: 'Multiplique os dois números, com os seus sinais.' }], fin: quad(1, m + n, m * n).replace(' = 0', '') };
      }
      if (lv === 2) {
        var k = nz(-9, 9), which = R(0, 2);
        if (which === 2) { k = abs(k); return { ex: '(x + ' + k + ')(x − ' + k + ') = x² − ?', steps: [
          { show: '(a + b)(a − b) = a² − b²', q: 'Os termos do meio se cancelam. Qual é ' + k + '²?', a: k * k, hint: k + ' × ' + k }], fin: 'x² − ' + k * k }; }
        var s = which === 0 ? abs(k) : -abs(k);
        return { ex: '(x ' + (s < 0 ? '− ' : '+ ') + abs(s) + ')² = x² ' + (s < 0 ? '−' : '+') + ' ?x + ?', steps: [
          { show: '2 · x · ' + abs(s), q: 'O termo do meio: duas vezes o produto. 2 × ' + abs(s) + ' = ?', a: 2 * abs(s), hint: (s < 0 ? '(a − b)² = a² − 2ab + b²' : '(a + b)² = a² + 2ab + b²') },
          { show: abs(s) + '²', q: 'E o último termo: ' + abs(s) + '² = ?', a: s * s, hint: 'ao quadrado: sempre positivo.' }], fin: 'x² ' + (s < 0 ? '−' : '+') + ' ' + 2 * abs(s) + 'x + ' + s * s };
      }
      var a1 = R(2, 5), b1 = nz(-7, 7), a2 = R(1, 4), b2 = nz(-7, 7);
      var A = a1 * a2, B = a1 * b2 + b1 * a2, C = b1 * b2;
      return { ex: '(' + lin(a1, b1) + ')(' + lin(a2, b2) + ')', steps: [
        { show: M(a1 + 'x · ' + (a2 === 1 ? '' : a2) + 'x'), q: 'O coeficiente de x²: ' + a1 + ' × ' + a2 + ' = ?', a: A, hint: 'O primeiro vezes o primeiro.' },
        { show: a1 + 'x · ' + p(b2) + ' + ' + p(b1) + ' · ' + (a2 === 1 ? '' : a2) + 'x', q: 'O coeficiente de x depois de somar os termos semelhantes: (' + a1 + ' × ' + p(b2) + ') + (' + p(b1) + ' × ' + a2 + ') = ?', a: B, hint: 'O externo mais o interno.' },
        { show: p(b1) + ' · ' + p(b2), q: 'O termo independente:', a: C, hint: 'O último termo vezes o último termo.' }], fin: quad(A, B, C).replace(' = 0', '') };
    } });
  function brk2(n) { return '(x ' + (n < 0 ? '− ' + (-n) : '+ ' + n) + ')'; }

  // ---------- אי שוויונות ----------
  T.push({ id: 'i-shivyon', em: '↔️', name: 'Inequações lineares', grade: '8º–9º ano',
    lesson: [
      { m: 'x + 3 > 7', t: 'Uma inequação é como uma equação, mas em vez de igual há maior que ou menor que. A solução não é um único número, mas um intervalo de números.' },
      { m: 'x > ' + M('4'), t: 'Aqui: todo número maior que quatro é solução. Cinco, dez, quatro e meio. Mas não o quatro em si.' },
      { m: '2x − 1 ≤ 9 → 2x ≤ 10 → x ≤ <b class="ok">5</b>', t: 'Resolva como uma equação: passe os termos para o outro lado e divida. Menor ou igual significa que o próprio cinco também é solução.' },
      { m: '−3x > 12 → x ' + M('<') + ' −4', t: 'A regra importante: quando você multiplica ou divide por um número negativo, inverta o sentido do sinal. Menos três x é maior que doze, então x é menor que menos quatro.' },
      { m: he('Verificação:') + ' x = −5 → 15 > 12 ✓', t: 'Você sempre pode conferir: escolha um número do intervalo, como menos cinco, e substitua. Quinze é maior que doze, o que é verdade.' }
    ],
    gen: function (lv) {
      var sym = pick(['>', '<', '≥', '≤']), flip = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
      if (lv === 1) {
        var b = R(2, 15), c = R(-5, 20);
        return { ex: 'x + ' + b + ' ' + sym + ' ' + num(c), steps: [
          { show: 'x ' + sym + ' ' + num(c) + ' − ' + b, q: 'Passe ' + b + ' para o outro lado. x ' + sym + ' ?', a: c - b, hint: 'Subtraia ' + b + ' dos dois lados.' }], fin: 'x ' + sym + ' ' + num(c - b) };
      }
      var a = R(2, 7), x0 = R(-6, 8), bb = nz(-12, 12), neg = lv === 3;
      if (neg) a = -a;
      var rhs = a * x0 + bb, s2 = neg ? flip[sym] : sym;
      var st = [
        { show: lin(a, 0) + ' ' + sym + ' ' + num(rhs) + ' − ' + p(bb), q: 'Passe o número para o outro lado: ' + lin(a, 0) + ' ' + sym + ' ?', a: rhs - bb, hint: num(rhs) + ' − ' + p(bb) },
        { show: 'x ' + M(s2) + ' ' + F(num(rhs - bb), num(a)), q: neg ? 'Divida por ' + num(a) + ' é um número negativo, então o sinal inverte para ' + s2 + '. x ' + s2 + ' ?' : 'Divida por ' + a + '. x ' + sym + ' ?', a: x0, hint: neg ? 'Dividindo por um número negativo? Inverta o sentido do sinal.' : 'Dividir por um número positivo não muda o sinal.' }];
      return { ex: lin(a, bb) + ' ' + sym + ' ' + num(rhs), steps: st, fin: 'x ' + s2 + ' ' + num(x0) };
    } });

  // ---------- משוואות עם מכנה ושברים אלגבריים ----------
  T.push({ id: 'mechanim', em: '➗', name: 'Equações com denominadores e o domínio', grade: '9º ano',
    lesson: [
      { m: F('x', 3) + ' + 2 = 5', t: 'Em uma equação com denominador numérico, você pode eliminar a fração: multiplique todos os termos dos dois lados pelo denominador.' },
      { m: F('x', 2) + ' + ' + F('x', 3) + ' = 10 &nbsp; | · ' + M('6'), t: 'Quando há vários denominadores, multiplique pelo mínimo múltiplo comum. Para dois e três, o mínimo múltiplo comum é seis.' },
      { m: '3x + 2x = 60 → 5x = 60 → x = <b class="ok">12</b>', t: 'Seis dividido por dois é três, então três x. Seis dividido por três é dois, então dois x. Dez vezes seis é sessenta. E cinco x igual a sessenta, então x é doze.' },
      { m: F(12, 'x − 2') + ' = 3', t: 'Quando x está no denominador, primeiro verifique o domínio: quais valores não podem ser substituídos, porque não é possível dividir por zero.' },
      { m: 'x − 2 ≠ 0 → x ≠ ' + M('2'), t: 'Aqui o denominador é zero quando x é dois, então x é diferente de dois.' },
      { m: '12 = 3(x − 2) → x − 2 = 4 → x = <b class="ok">6</b>', t: 'Agora multiplique pelo denominador e resolva. Seis é permitido, porque não é dois. Se o resultado tivesse sido dois, a solução seria rejeitada.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var d = R(2, 9), k = nz(-6, 9), b = R(-8, 8), x = d * k, c = k + b;
        return { ex: F('x', d) + (b ? sg(b) : '') + ' = ' + num(c), steps: [
          { show: F('x', d) + ' = ' + num(c) + (b ? ' − ' + p(b) : ''), q: 'Isole a fração: ' + F('x', d) + ' = ?', a: k, hint: 'Passe ' + num(b) + ' para o outro lado.' },
          { show: 'x = ' + num(k) + ' · ' + d, q: 'Multiplique pelo denominador. x = ?', a: x, hint: 'A fração x sobre ' + d + ' é igual a ' + num(k) + ', então x é ' + num(k) + ' vezes ' + d + '.' }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var pr = pick([[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6], [2, 6], [3, 5]]), a = pr[0], bb = pr[1], L = lcm(a, bb), co = L / a + L / bb, x2 = (L / gcd(L, co)) * nz(-3, 4), rhs = x2 / a + x2 / bb;
        return { ex: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs), steps: [
          { show: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs) + ' &nbsp; | · ' + M('?'), q: 'Qual é o denominador comum de ' + a + ' e ' + bb + '?', a: L, hint: 'O menor número divisível por ' + a + ' e ' + bb + '.' },
          { show: (L / a) + 'x + ' + (L / bb) + 'x = ' + num(rhs) + ' · ' + L, q: 'Depois de multiplicar: quantos x há no lado esquerdo? (' + (L / a) + ' + ' + (L / bb) + ')', a: co, hint: L + ' ÷ ' + a + ' = ' + L / a + ', e ' + L + ' ÷ ' + bb + ' = ' + L / bb + '.' },
          { show: co + 'x = ' + num(rhs * L), q: 'x = ?', a: x2, hint: num(rhs * L) + ' ÷ ' + co }], fin: 'x = ' + num(x2) };
      }
      var m0 = nz(-6, 6), c3 = nz(-5, 5), q = nz(-6, 6), num3 = c3 * q;
      return { ex: F(num(num3), 'x' + sg(-m0)) + ' = ' + num(c3), steps: [
        { show: 'x' + sg(-m0) + ' ≠ 0', q: 'Domínio: qual x não é permitido? x ≠ ?', a: m0, hint: 'O que torna o denominador zero?' },
        { show: num(num3) + ' = ' + p(c3) + '(x' + sg(-m0) + ')', q: 'Multiplique pelo denominador e divida por ' + num(c3) + ': x' + sg(-m0) + ' = ?', a: q, hint: num(num3) + ' ÷ ' + p(c3) },
        { show: 'x = ' + num(q) + ' + ' + p(m0), q: 'x = ? (e confira se está no domínio)', a: q + m0, hint: 'Passe ' + num(-m0) + ' para o outro lado.' }], fin: 'x = ' + num(q + m0) + ' (x ≠ ' + num(m0) + ')' };
    } });

  // ---------- גופים: נפח ושטח פנים ----------
  T.push({ id: 'gufim', em: '📦', name: 'Sólidos: caixa, prisma, cilindro e cone', grade: '6º ao 8º ano', q: ['35372'],
    lesson: [
      { m: SV_BOX, t: 'Uma caixa tem três dimensões: comprimento, largura e altura. Toda caixa tem seis faces, e cada face é um retângulo.' },
      { m: 'V = a · b · c', t: 'Volume é quantos cubinhos de um centímetro cabem dentro. Para uma caixa: comprimento vezes largura vezes altura, medido em centímetros cúbicos.' },
      { m: 'S = 2(ab + bc + ac)', t: 'Área da superfície é quanto papel você precisa para embrulhar a caixa: a soma das áreas das seis faces. Há três pares de faces iguais.' },
      { m: 'V = ' + he('Área da base') + ' · h', t: 'Para um prisma e um cilindro: volume é área da base vezes altura. Em um prisma triangular, a base é um triângulo, e em um cilindro, a base é um círculo.' },
      { m: 'V' + he('galil (rolo)') + ' = πr²h', t: 'Em um cilindro, a área da base é π r², então o volume é π r² vezes a altura.' },
      { m: 'V' + he('Cone') + ' = ' + F('πr²h', 3), t: 'E um cone com a mesma base e a mesma altura tem exatamente um terço do volume do cilindro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 12), b = R(2, 9), c = R(2, 10);
        return { ex: he('Uma caixa medindo ' + a + ' × ' + b + ' × ' + c + ' cm. Qual é o volume e qual é a área da superfície?'), steps: [
          { show: a + ' · ' + b, q: 'Área da base: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Comprimento vezes largura.' },
          { show: a * b + ' · ' + c, q: 'Volume: área da base vezes altura.', a: a * b * c, hint: a * b + ' × ' + c },
          { show: a * b + ' + ' + b * c + ' + ' + a * c, q: 'Soma de três faces diferentes: ' + a * b + ' + ' + b * c + ' + ' + a * c + ' = ?', a: a * b + b * c + a * c, hint: 'ab + bc + ac' },
          { show: '2 · ' + (a * b + b * c + a * c), q: 'Área da superfície: o dobro disso.', a: 2 * (a * b + b * c + a * c), hint: 'Cada face aparece duas vezes.' }], fin: 'V = ' + a * b * c + ' · S = ' + 2 * (a * b + b * c + a * c) };
      }
      if (lv === 2) {
        var l1 = R(2, 9), l2 = R(1, 6) * 2, h = R(3, 15);
        return { ex: he('Um prisma triangular reto. A base: um triângulo retângulo com catetos ' + l1 + ' e ' + l2 + ' cm. A altura do prisma é ' + h + ' cm. Qual é o volume?'), steps: [
          { show: F(l1 + ' · ' + l2, 2), q: 'Área da base (triângulo retângulo):', a: l1 * l2 / 2, hint: 'Cateto vezes cateto, dividido por 2.' },
          { show: l1 * l2 / 2 + ' · ' + h, q: 'Volume: área da base vezes altura.', a: l1 * l2 / 2 * h, hint: (l1 * l2 / 2) + ' × ' + h }], fin: 'V = ' + l1 * l2 / 2 * h };
      }
      var cone = Math.random() < 0.5, r = R(1, 6), hh = cone ? R(1, 4) * 3 : R(2, 12);
      return { ex: he((cone ? 'Cone' : 'galil (rolo)') + ' com raio da base ' + r + ' cm e altura ' + hh + ' cm. Qual é o volume? (Escreva quantas vezes π)'), steps: [
        { show: 'π · ' + r + '²', q: 'A área da base é π vezes o quê? (' + r + '²)', a: r * r, hint: 'O raio ao quadrado.' },
        { show: (cone ? F(r * r + 'π · ' + hh, 3) : r * r + 'π · ' + hh), q: 'O volume é π vezes o quê?' + (cone ? ' (para um cone: divida por 3)' : ''), a: cone ? r * r * hh / 3 : r * r * hh, hint: cone ? r * r + ' × ' + hh + ' ÷ 3' : r * r + ' × ' + hh }], fin: 'V = ' + (cone ? r * r * hh / 3 : r * r * hh) + 'π' };
    } });

  // ---------- מרובעים ----------
  T.push({ id: 'merubaim', em: '🔷', name: 'Quadriláteros: paralelogramo, losango, pipa e trapézio', grade: '9º ano', q: ['35371'],
    lesson: [
      { m: SV_QUADS, t: 'Um paralelogramo é um quadrilátero em que os dois pares de lados opostos são paralelos. Um losango é um paralelogramo com todos os lados iguais.' },
      { m: he('Paralelogramo:') + ' α + β = 180°', t: 'Em um paralelogramo os ângulos opostos são iguais, e dois ângulos adjacentes somam cento e oitenta. Área: um lado vezes a altura relativa a ele.' },
      { m: he('Losango, pipa:') + ' S = ' + F('d₁ · d₂', 2), t: 'Em um losango e em uma pipa as diagonais são perpendiculares entre si, então a área é o produto das diagonais dividido por dois.' },
      { m: '3² + 4² = ' + M('5²'), t: 'Em um losango as diagonais também se cortam ao meio. Metade de uma diagonal, metade da outra e o lado formam um triângulo retângulo, então você pode encontrar o lado com o teorema de Pitágoras.' },
      { m: he('Trapézio:') + ' S = ' + F('(a + b) · h', 2), t: 'Um trapézio tem um par de lados paralelos, as bases. Área: a soma das bases vezes a altura, dividido por dois.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(5, 16) * 5, s = R(4, 15), h = R(2, s - 1);
        return { ex: he('No paralelogramo ABCD, o ângulo A é ' + al + '°. Lado AB = ' + s + ' cm, e a altura até ele é ' + h + ' cm. Encontre B, C e a área.'), steps: [
          { show: '∢B = 180° − ' + al + '°', q: 'Ângulo adjacente: ∢B = ?', a: 180 - al, hint: 'Ângulos adjacentes em um paralelogramo somam 180.' },
          { show: '∢C = ∢A', q: 'Ângulo oposto: ∢C = ?', a: al, hint: 'Ângulos opostos em um paralelogramo são iguais.' },
          { show: s + ' · ' + h, q: 'Área do paralelogramo:', a: s * h, hint: 'Um lado vezes a altura relativa a ele.' }], fin: '∢B = ' + deg(180 - al) + ' · ∢C = ' + deg(al) + ' · S = ' + s * h };
      }
      if (lv === 2) {
        var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), d1 = 2 * tr[0], d2 = 2 * tr[1], kite = Math.random() < 0.35;
        if (kite) return { ex: he('Em uma pipa, as diagonais são ' + d1 + ' e ' + d2 + ' cm. Qual é a área?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Em uma pipa as diagonais são perpendiculares. Área:', a: d1 * d2 / 2, hint: 'O produto das diagonais dividido por 2.' }], fin: 'S = ' + d1 * d2 / 2 };
        return { ex: he('Em um losango, as diagonais são ' + d1 + ' e ' + d2 + ' cm. Qual é a área, qual é a medida do lado e qual é o perímetro?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Área:', a: d1 * d2 / 2, hint: 'O produto das diagonais dividido por 2.' },
          { show: tr[0] + '² + ' + tr[1] + '² = a²', q: 'Semidiagonais: ' + tr[0] + ' e ' + tr[1] + '. Medida do lado (teorema de Pitágoras):', a: tr[2], hint: 'As diagonais se cortam ao meio e são perpendiculares. √(' + tr[0] * tr[0] + ' + ' + tr[1] * tr[1] + ')' },
          { show: '4 · ' + tr[2], q: 'Perímetro:', a: 4 * tr[2], hint: 'Um losango tem quatro lados iguais.' }], fin: 'S = ' + d1 * d2 / 2 + ' · a = ' + tr[2] + ' · P = ' + 4 * tr[2] };
      }
      var t3 = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]), small = R(2, 10), big = small + 2 * t3[0], hgt = t3[1];
      return { ex: he('Um trapézio isósceles: as bases medem ' + small + ' e ' + big + ' cm, a altura é ' + hgt + ' cm. Qual é a área e qual é a medida do lado oblíquo?'), steps: [
        { show: small + ' + ' + big, q: 'Soma das bases:', a: small + big, hint: 'Some as duas bases.' },
        { show: F((small + big) + ' · ' + hgt, 2), q: 'Área do trapézio:', a: (small + big) * hgt / 2, hint: 'A soma das bases vezes a altura, dividido por 2.' },
        { show: F(big + ' − ' + small, 2), q: 'Trace as alturas. Quanto a base maior ultrapassa de cada lado?', a: t3[0], hint: 'A diferença entre as bases, dividida por 2 (o trapézio é isósceles).' },
        { show: t3[0] + '² + ' + hgt + '² = c²', q: 'Medida do lado oblíquo (teorema de Pitágoras):', a: t3[2], hint: '√(' + t3[0] * t3[0] + ' + ' + hgt * hgt + ')' }], fin: 'S = ' + (small + big) * hgt / 2 + ' · ' + he('Lado oblíquo') + ' ' + t3[2] };
    } });

  // ---------- היקף מעגל ושטח עיגול ----------
  T.push({ id: 'igul', em: '⭕', name: 'Circunferência e área de um círculo', grade: '6º ao 7º ano', q: ['35172'],
    lesson: [
      { m: SV_CIRC, t: 'A circunferência é a linha em volta, e o círculo é toda a área interna. O raio é a distância do centro até a linha, e o diâmetro é o dobro do raio.' },
      { m: 'π ≈ 3.14', t: 'Em qualquer circunferência, o comprimento é um pouco mais que três vezes o diâmetro. Esse número se chama π e vale cerca de três vírgula catorze.' },
      { m: 'P = 2πr = πd', t: 'Circunferência de um círculo: π vezes o diâmetro, ou 2 π r.' },
      { m: 'S = πr²', t: 'Área de um círculo: π vezes o raio ao quadrado.' },
      { m: 'r = 5 → P = 3.14 · 10 = <b class="ok">31.4</b>', t: 'Por exemplo, raio cinco: o diâmetro é dez, e a circunferência é trinta e um vírgula quatro.' },
      { m: 'S = 3.14 · 25 = <b class="ok">78.5</b>', t: 'E a área: cinco ao quadrado é vinte e cinco, vezes três vírgula catorze, é setenta e oito vírgula cinco.' }
    ],
    gen: function (lv) {
      function k(x) { return Math.round(x * 100) / 100; }
      if (lv === 1) {
        var r = R(1, 12);
        return { ex: he('O raio do círculo é ' + r + ' cm. Qual é a circunferência e qual é a área? (π ≈ 3,14)'), steps: [
          { show: 'd = 2 · ' + r, q: 'Diâmetro:', a: 2 * r, hint: 'O dobro do raio.' },
          { show: 'P = 3.14 · ' + 2 * r, q: 'Perímetro:', a: k(3.14 * 2 * r), hint: 'π vezes o diâmetro.' },
          { show: 'S = 3.14 · ' + r + '²', q: 'Área:', a: k(3.14 * r * r), hint: r + '² = ' + r * r + ', vezes 3,14.' }], fin: 'P = ' + k(3.14 * 2 * r) + ' · S = ' + k(3.14 * r * r) };
      }
      if (lv === 2) {
        var d = R(1, 10) * 2;
        return { ex: he('O diâmetro do círculo é ' + d + ' cm. Qual é a área? E qual é a área de um semicírculo? (π ≈ 3,14)'), steps: [
          { show: 'r = ' + F(d, 2), q: 'Raio:', a: d / 2, hint: 'Metade do diâmetro.' },
          { show: 'S = 3.14 · ' + (d / 2) + '²', q: 'Área do círculo:', a: k(3.14 * d * d / 4), hint: (d / 2) + '² = ' + d * d / 4 },
          { show: F(k(3.14 * d * d / 4), 2), q: 'Área do semicírculo:', a: k(3.14 * d * d / 8), hint: 'Metade da área do círculo.' }], fin: 'S = ' + k(3.14 * d * d / 4) + ' · ' + k(3.14 * d * d / 8) };
      }
      var r3 = R(2, 10), P = k(6.28 * r3);
      return { ex: he('A circunferência do círculo é ' + P + ' cm. Qual é o raio e qual é a área do círculo? (π ≈ 3,14)'), steps: [
        { show: 'd = ' + P + ' ÷ 3.14', q: 'Diâmetro:', a: 2 * r3, hint: 'Circunferência dividida por π.' },
        { show: 'r = ' + F(2 * r3, 2), q: 'Raio:', a: r3, hint: 'Metade do diâmetro.' },
        { show: 'S = 3.14 · ' + r3 + '²', q: 'Área do círculo:', a: k(3.14 * r3 * r3), hint: r3 + '² = ' + r3 * r3 }], fin: 'r = ' + r3 + ' · S = ' + k(3.14 * r3 * r3) };
    } });

  // ---------- חיבור, חיסור וכפל במאונך ----------
  T.push({ id: 'meunach', em: '🧾', name: 'Adição, subtração e multiplicação em colunas', grade: '2º ao 4º ano',
    lesson: [
      { m: '<span class="mx-vert">47<br>+ 38</span>', t: 'Na conta armada você escreve os números um embaixo do outro: unidades embaixo de unidades, dezenas embaixo de dezenas.' },
      { m: '7 + 8 = 1' + M('5'), t: 'Sempre comece pela direita, com as unidades. Sete mais oito é quinze. Escreva cinco e leve o dez para a coluna das dezenas.' },
      { m: '4 + 3 + ' + M('1') + ' = 8 → <b class="ok">85</b>', t: 'Agora as dezenas: quatro mais três, mais o dez que levamos, é oito. O resultado é oitenta e cinco.' },
      { m: '52 − 17: 2 − 7 ?', t: 'Na subtração, quando o algarismo de cima é menor que o de baixo, você pede emprestada uma dezena das dezenas.' },
      { m: '12 − 7 = 5 · 4 − 1 = 3 → <b class="ok">35</b>', t: 'Dois vira doze, e doze menos sete é cinco. Nas dezenas, sobram quatro, menos um dá três.' },
      { m: '36 × 4: 6 · 4 = 2' + M('4') + ' · 3 · 4 + 2 = <b class="ok">144</b>', t: 'Na multiplicação em colunas, primeiro multiplique as unidades: seis vezes quatro é vinte e quatro. Escreva quatro e leve dois. Depois três vezes quatro é doze, mais dois é catorze. O resultado é cento e quarenta e quatro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ua = R(2, 9), ub = R(10 - ua, 9), ta = R(1, 7), tb = R(1, 8 - ta), a = ta * 10 + ua, b = tb * 10 + ub;
        var u = a % 10 + b % 10, cr = Math.floor(u / 10);
        return { ex: '<span class="mx-vert">' + a + '<br>+ ' + b + '</span>', steps: [
          { show: (a % 10) + ' + ' + (b % 10), q: 'Comece pelas unidades: ' + (a % 10) + ' + ' + (b % 10) + ' = ?', a: u, hint: 'Adição comum. Se der mais que 9, escreva as unidades e leve uma dezena.' },
          { show: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + M(String(cr)), q: 'As dezenas, incluindo a dezena que levamos: ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + cr + ' = ?', a: Math.floor(a / 10) + Math.floor(b / 10) + cr, hint: 'Não esqueça do ' + cr + ' que levamos.' },
          { show: a + ' + ' + b, q: 'Qual é o resultado?', a: a + b, hint: 'As dezenas à esquerda, e as unidades (' + u % 10 + ') à direita.' }], fin: String(a + b) };
      }
      if (lv === 2) {
        var x = R(3, 9) * 100 + R(1, 8) * 10 + R(0, 4), y = R(1, 2) * 100 + R(0, 9) * 10 + R(5, 9);
        var ux = x % 10, uy = y % 10, borrow = ux < uy, tx = Math.floor(x / 10) % 10 - (borrow ? 1 : 0), ty = Math.floor(y / 10) % 10;
        var st = [{ show: (borrow ? '1' + ux : ux) + ' − ' + uy, q: borrow ? 'Nas unidades, ' + ux + ' é menor que ' + uy + ', então pedimos emprestada uma dezena: ' + (10 + ux) + ' − ' + uy + ' = ?' : 'Unidades: ' + ux + ' − ' + uy + ' = ?', a: (borrow ? 10 : 0) + ux - uy, hint: borrow ? 'Tire uma dezena, e as unidades aumentam em 10.' : 'Subtração comum.' }];
        if (tx >= ty) st.push({ show: tx + ' − ' + ty, q: 'Dezenas' + (borrow ? ' (depois de tirar uma: ' + tx + ')' : '') + ': ' + tx + ' − ' + ty + ' = ?', a: tx - ty, hint: borrow ? 'Lembre que as dezenas diminuíram em um.' : 'Subtração comum.' });
        else st.push({ show: '1' + tx + ' − ' + ty, q: 'Nas dezenas, ' + tx + ' é menor que ' + ty + ', então pedimos emprestada uma centena: ' + (10 + tx) + ' − ' + ty + ' = ?', a: 10 + tx - ty, hint: 'Tire uma centena, e as dezenas aumentam em 10.' });
        st.push({ show: x + ' − ' + y, q: 'Qual é o resultado?', a: x - y, hint: 'Confira: ' + (x - y) + ' + ' + y + ' deve dar ' + x + '.' });
        return { ex: '<span class="mx-vert">' + x + '<br>− ' + y + '</span>', steps: st, fin: String(x - y) };
      }
      var m = R(3, 9), n = R(12, 98), u3 = (n % 10) * m, c3 = Math.floor(u3 / 10), t3 = Math.floor(n / 10) * m + c3;
      return { ex: '<span class="mx-vert">' + n + '<br>× ' + m + '</span>', steps: [
        { show: (n % 10) + ' · ' + m, q: 'Unidades: ' + (n % 10) + ' × ' + m + ' = ?', a: u3, hint: 'Escreva o algarismo das unidades e leve as dezenas.' },
        { show: Math.floor(n / 10) + ' · ' + m + ' + ' + M(String(c3)), q: 'Dezenas: ' + Math.floor(n / 10) + ' × ' + m + ' mais ' + c3 + ' que levamos = ?', a: t3, hint: 'Primeiro multiplique, depois some o que levamos.' },
        { show: n + ' · ' + m, q: 'Qual é o resultado?', a: n * m, hint: t3 + ' e depois ' + u3 % 10 + '.' }], fin: String(n * m) };
    } });

  // ---------- סבב 10: עוד נושאים מהפריסות ----------
  function tblRow(h1, xs, h2, ys) { return '<table class="mx-tbl" dir="rtl"><tr><th>' + h1 + '</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>' + h2 + '</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>'; }
  var SV_ISO = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M110 15 L195 150 L25 150 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/>' +
    '<line x1="110" y1="15" x2="110" y2="150" stroke="#dcb769" stroke-width="2" stroke-dasharray="5 3"/><path d="M58 150 A33 33 0 0 0 43 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><path d="M162 150 A33 33 0 0 1 177 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/>' +
    '<line x1="62" y1="78" x2="72" y2="86" stroke="#eef1f8" stroke-width="2"/><line x1="158" y1="78" x2="148" y2="86" stroke="#eef1f8" stroke-width="2"/><text x="110" y="166" fill="#a1abc2" font-size="12" text-anchor="middle">' + 'Básico' + '</text></svg>';

  // ---------- השוואת שברים וצמצום ----------
  T.push({ id: 'hashvaat-shvarim', em: '⚖️', name: 'Comparando, ampliando e simplificando frações', grade: '4º–5º ano',
    lesson: [
      { m: bars([[3, 5], [2, 5]]), t: 'Quando os denominadores são iguais, as partes têm o mesmo tamanho. Assim, a fração com o numerador maior é a maior: três quintos é maior que dois quintos.' },
      { m: bars([[1, 3], [1, 4]]), t: 'Quando os numeradores são iguais, observe o denominador: um terço é maior que um quarto, porque ao dividir em menos partes, cada parte é maior.' },
      { m: F(2, 3) + ' = ' + F(M('8'), M('12')), t: 'Ampliando: multiplique o numerador e o denominador pelo mesmo número, e a fração não muda. Dois terços é igual a oito doze avos.' },
      { m: F(2, 3) + ' ? ' + F(3, 4) + ' → ' + F(8, 12) + ' < ' + F(9, 12), t: 'Para comparar frações com denominadores diferentes, amplie as duas para um denominador comum. Oito doze avos é menor que nove doze avos, então dois terços é menor que três quartos.' },
      { m: F(12, 18) + ' = ' + F('12 ÷ 6', '18 ÷ 6') + ' = <b class="ok">' + F(2, 3) + '</b>', t: 'Simplificando: divida o numerador e o denominador pelo mesmo número. Doze e dezoito são ambos divisíveis por seis, resultando em dois terços.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var same = Math.random() < 0.5, d = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), n1, n2;
        do { n1 = R(1, d - 1); } while (gcd(n1, d) !== 1);
        if (same) { if (d < 5) d = pick([5, 7, 8, 9, 11]); do { n1 = R(1, d - 1); n2 = R(1, d - 1); } while (n2 === n1 || gcd(n1, d) !== 1 || gcd(n2, d) !== 1); var big = Math.max(n1, n2);
          return { ex: he('Qual fração é maior?') + '<br>' + F(n1, d) + ' , ' + F(n2, d), steps: [
            { show: F(n1, d) + ' ? ' + F(n2, d), q: 'Mesmo denominador. Escreva a fração maior (por exemplo 3/5):', a: big / d, fr: [big, d], hint: 'Quando os denominadores são iguais, a maior é a que tem o numerador maior.' }], fin: F(big, d) }; }
        var n = R(1, 5), a, b; do { a = R(n + 1, 9); b = R(n + 1, 12); } while (b === a || gcd(n, a) !== 1 || gcd(n, b) !== 1); var small = Math.min(a, b);
        return { ex: he('Qual fração é maior?') + '<br>' + F(n, a) + ' , ' + F(n, b), steps: [
          { show: F(n, a) + ' ? ' + F(n, b), q: 'Mesmo numerador. Escreva a fração maior:', a: n / small, fr: [n, small], hint: 'Quando os numeradores são iguais, a maior é a que tem o denominador menor (partes maiores).' }], fin: F(n, small) };
      }
      if (lv === 2) {
        var d1, d2, a1, a2, L, e1, e2;
        do { d1 = R(2, 8); do { d2 = R(2, 9); } while (d2 === d1); a1 = R(1, d1 - 1); a2 = R(1, d2 - 1); L = lcm(d1, d2); e1 = a1 * L / d1; e2 = a2 * L / d2; } while (e1 === e2 || gcd(a1, d1) !== 1 || gcd(a2, d2) !== 1);
        var g1 = e1 > e2;
        return { ex: he('Qual fração é maior?') + '<br>' + F(a1, d1) + ' , ' + F(a2, d2), steps: [
          { show: F(a1, d1) + ' , ' + F(a2, d2), q: 'Qual é o menor denominador comum de ' + d1 + ' e ' + d2 + '?', a: L, hint: 'O menor número divisível por ' + d1 + ' e ' + d2 + '.' },
          { show: F(a1, d1) + ' = ' + F(M('?'), L), q: 'Amplie ' + a1 + '/' + d1 + ': qual é o novo numerador?', a: e1, hint: 'Multiplique por ' + (L / d1) + ' (porque ' + d1 + ' × ' + (L / d1) + ' = ' + L + ').' },
          { show: F(a2, d2) + ' = ' + F(M('?'), L), q: 'Amplie ' + a2 + '/' + d2 + ': qual é o novo numerador?', a: e2, hint: 'Multiplique por ' + (L / d2) + '.' },
          { show: F(e1, L) + ' ' + (g1 ? '>' : '<') + ' ' + F(e2, L), q: 'Escreva a fração maior, como apareceu na pergunta:', a: g1 ? a1 / d1 : a2 / d2, fr: g1 ? [a1, d1] : [a2, d2], hint: 'Agora os denominadores são iguais: a maior é a que tem o numerador maior.' }], fin: F(g1 ? a1 : a2, g1 ? d1 : d2) };
      }
      var g = R(2, 9), p = R(1, 7), q; do { q = R(p + 1, 11); } while (gcd(p, q) !== 1);
      return { ex: he('Simplifique até o fim:') + ' ' + F(p * g, q * g), steps: [
        { show: F(p * g, q * g), q: 'Qual é o maior número que divide tanto ' + p * g + ' quanto ' + q * g + '?', a: g, hint: 'Procure um fator comum. Você também pode simplificar em etapas.' },
        { show: F(p * g + ' ÷ ' + g, q * g + ' ÷ ' + g), q: 'A fração simplificada:', a: p / q, fr: [p, q], hint: p * g + ' ÷ ' + g + ' = ' + p + ', ' + q * g + ' ÷ ' + g + ' = ' + q }], fin: F(p, q) };
    } });

  // ---------- שכיחות ושכיחות יחסית ----------
  T.push({ id: 'shchiut', em: '📋', name: 'Frequência, frequência relativa e moda', grade: 'Anos 7–8', q: ['35172'],
    lesson: [
      { m: '2, 3, 2, 1, 2, 3', t: 'Frequência é quantas vezes um valor aparece nos dados. Aqui o número dois aparece três vezes, então sua frequência é três.' },
      { m: tblRow(he('Valor'), [1, 2, 3], he('Frequência'), [1, 3, 2]), t: 'Organize os dados em uma tabela de frequências: para cada valor, escreva quantas vezes ele apareceu. A soma das frequências é o número total de dados, seis.' },
      { m: he('Moda') + ' = 2', t: 'A moda é o valor que aparece com mais frequência. Aqui a moda é dois.' },
      { m: F(3, 6) + ' = ' + M('0.5') + ' = 50%', t: 'Frequência relativa é que parte do total de dados um valor representa: a frequência dividida pelo número de dados. Três em seis, metade, cinquenta por cento.' },
      { m: '50% + 33⅓% + 16⅔% = 100%', t: 'A soma de todas as frequências relativas é sempre um, ou seja, cem por cento.' }
    ],
    gen: function (lv) {
      var vals = lv === 1 ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], fr = vals.map(function () { return R(1, 7); }), i, mx = Math.max.apply(null, fr);
      while (fr.filter(function (f) { return f === mx; }).length > 1) { fr[fr.indexOf(mx)]++; mx = Math.max.apply(null, fr); }
      var n = fr.reduce(function (s, f) { return s + f; }, 0), k = R(0, vals.length - 1);
      if (lv === 1) {
        var data = []; vals.forEach(function (v, j) { for (i = 0; i < fr[j]; i++) data.push(v); });
        for (i = data.length - 1; i > 0; i--) { var j2 = R(0, i), t2 = data[i]; data[i] = data[j2]; data[j2] = t2; }
        return { ex: he('Número de irmãos dos alunos do grupo:') + '<br>' + data.join(', '), steps: [
          { show: data.join(', '), q: 'Qual é a frequência do valor ' + vals[k] + '? (Quantas vezes ele aparece)', a: fr[k], hint: 'Conte cada vez que você vê ' + vals[k] + '.' },
          { show: he('Quantos dados?'), q: 'Quantos dados há no total?', a: n, hint: 'Conte todos os números da lista.' },
          { show: he('Moda = ?'), q: 'Qual é a moda (o valor que aparece mais vezes)?', a: vals[fr.indexOf(mx)], hint: 'Verifique qual valor aparece com mais frequência.' }], fin: he('Moda ' + vals[fr.indexOf(mx)]) };
      }
      var T5 = tblRow(he('Sião'), vals.map(function (v) { return v + 1; }), he('Frequência'), fr);
      if (lv === 2) {
        return { ex: he('Resultados da pesquisa (de 1 a 5):') + '<br>' + T5, steps: [
          { show: fr.join(' + '), q: 'Quantas pessoas responderam à pesquisa? (A soma das frequências)', a: n, hint: 'Some todas as frequências.' },
          { show: F(fr[k], n), q: 'Qual é a frequência relativa da avaliação ' + (vals[k] + 1) + '? (Como fração)', a: fr[k] / n, fr: [fr[k] / gcd(fr[k], n), n / gcd(fr[k], n)], hint: 'A frequência de ' + (vals[k] + 1) + ' dividida por ' + n + '.' },
          { show: he('Moda = ?'), q: 'Qual é a avaliação mais comum?', a: vals[fr.indexOf(mx)] + 1, hint: 'A avaliação com a maior frequência.' }], fin: he('Moda ' + (vals[fr.indexOf(mx)] + 1)) };
      }
      var tot = pick([20, 25, 40, 50]), cnt = [], rem = tot, len = vals.length;
      for (i = 0; i < len - 1; i++) { var mxc = Math.max(1, Math.min(rem - (len - 1 - i), Math.floor(2 * rem / (len - i)) - 1)); cnt.push(R(1, mxc)); rem -= cnt[i]; }
      cnt.push(rem);
      var pc = cnt.map(function (c) { return c * 100 / tot; });
      var miss = R(0, vals.length - 1), shown = pc.map(function (v, j) { return j === miss ? '?' : Math.round(v * 100) / 100 + '%'; });
      return { ex: he('Em uma turma de ' + tot + ' alunos. Frequência relativa do número de livros que leram:') + '<br>' + tblRow(he('Livros'), vals, he('Frequência relativa'), shown), steps: [
        { show: '100% − ' + pc.filter(function (v, j) { return j !== miss; }).map(function (v) { return Math.round(v * 100) / 100 + '%'; }).join(' − '), q: 'Qual porcentagem está faltando na tabela? (Sem o sinal de %)', a: Math.round(pc[miss] * 100) / 100, hint: 'A soma de todas as frequências relativas é 100%.' },
        { show: tot + ' · ' + Math.round(pc[miss] * 100) / 100 + '%', q: 'Quantos alunos leram ' + vals[miss] + ' livros?', a: Math.round(tot * pc[miss] / 100), hint: 'A porcentagem de ' + tot + ' alunos.' }], fin: Math.round(pc[miss] * 100) / 100 + '% · ' + Math.round(tot * pc[miss] / 100) };
    } });

  // ---------- קריאת גרפים ומבוא לפונקציות ----------
  T.push({ id: 'grafim', em: '🧭', name: 'Leitura de tabelas e gráficos, introdução a funções', grade: '8º–9º ano', q: ['35172'],
    lesson: [
      { m: tblRow(he('km'), [0, 1, 2, 3], he('Preço ₪'), [12, 15, 18, 21]), t: 'Uma função é uma regra que associa a cada valor exatamente um valor. Aqui, cada distância de corrida de táxi tem um preço.' },
      { m: '15 − 12 = 18 − 15 = ' + M('3'), t: 'A cada quilômetro, o preço aumenta três shekels. Essa é a taxa, e ela é constante. Quando a taxa é constante, o gráfico é uma reta.' },
      { m: 'y = 12 + 3x', t: 'Você pode escrever a regra: comece com doze, a tarifa inicial, e some três para cada quilômetro.' },
      { m: 'x = 10 → y = 12 + 30 = <b class="ok">42</b>', t: 'E com a regra você pode responder perguntas: uma corrida de dez quilômetros custa quarenta e dois shekels.' },
      { m: '↗ ' + he('sobe') + ' · ↘ ' + he('Decrescente'), t: 'No gráfico você também pode ver quando a função cresce e quando decresce, e qual é o maior ou o menor valor.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var open = pick([8, 10, 12, 15]), per = R(2, 6), km = R(4, 15), target = R(5, 20);
        return { ex: he('Em um táxi você paga ' + open + ' ₪ de tarifa inicial, mais ' + per + ' ₪ por km.'), steps: [
          { show: open + ' + ' + per + ' · ' + km, q: 'Quanto custa uma corrida de ' + km + ' km?', a: open + per * km, hint: 'Primeiro ' + per + ' × ' + km + ', depois some ' + open + '.' },
          { show: open + ' + ' + per + 'x = ' + (open + per * target), q: 'Uma corrida custou ' + (open + per * target) + ' ₪. Quantos km tinha a corrida?', a: target, hint: 'Subtraia a tarifa inicial e divida por ' + per + '.' }], fin: open + per * km + ' ₪ · ' + target + he(' km') };
      }
      if (lv === 2) {
        var b = R(-5, 10), m = nz(-4, 5), xs = [0, 1, 2, 3, 4], ys = xs.map(function (x) { return m * x + b; }), X = R(6, 12);
        return { ex: he('Tabela de valores de uma função linear:') + '<br>' + tblRow('x', xs, 'y', ys.map(num)), steps: [
          { show: num(ys[1]) + ' − ' + p(ys[0]), q: 'Quanto y muda quando x aumenta 1? (A taxa)', a: m, hint: 'Subtraia dois valores de y consecutivos.' },
          { show: 'x = 0 → y = ?', q: 'Qual é o valor de y quando x = 0?', a: b, hint: 'Leia na tabela.' },
          { show: 'y = ' + lin(m, b) + ' , x = ' + X, q: 'Quanto será y quando x = ' + X + '?', a: m * X + b, hint: num(m) + ' × ' + X + ' + ' + p(b) }], fin: 'y = ' + lin(m, b) };
      }
      var hrs = [6, 8, 10, 12, 14, 16, 18], peak = R(2, 4), base = R(8, 16), up = R(2, 4), dn = R(1, 3), tmp = hrs.map(function (h, j) { return j <= peak ? base + j * up : base + peak * up - (j - peak) * dn; });
      var mxv = Math.max.apply(null, tmp), at = hrs[tmp.indexOf(mxv)], j1 = R(0, 2);
      return { ex: he('Temperatura (graus) durante o dia:') + '<br>' + tblRow(he('Horário'), hrs, he('°C'), tmp), steps: [
        { show: he('Máxima = ?'), q: 'Qual é a temperatura mais alta?', a: mxv, hint: 'Procure o maior número na linha de baixo.' },
        { show: he('Em que horário = ?'), q: 'Em que horário foi medido?', a: at, hint: 'O horário acima do valor mais alto. A função cresce até ele e decresce depois dele.' },
        { show: tmp[j1 + 1] + ' − ' + tmp[j1], q: 'Quantos graus aumentou entre ' + hrs[j1] + ':00 e ' + hrs[j1 + 1] + ':00?', a: tmp[j1 + 1] - tmp[j1], hint: 'Subtraia o valor anterior do valor posterior.' }], fin: he('Máximo de ' + mxv + '° às ' + at + ':00') };
    } });

  // ---------- חפיפת משולשים ומשולש שווה שוקיים ----------
  T.push({ id: 'hafifa', em: '🔺', name: 'Triângulos congruentes e o triângulo isósceles', grade: '8º–9º ano',
    lesson: [
      { m: 'ΔABC ≅ ΔDEF', t: 'Dois triângulos são congruentes se um pode ser colocado exatamente sobre o outro. Então todos os lados e ângulos correspondentes são iguais.' },
      { m: 'A ↔ D , B ↔ E , C ↔ F', t: 'A ordem das letras importa: A corresponde a D, B a E e C a F. Assim, o lado AB é igual ao lado DE, e o ângulo B é igual ao ângulo E.' },
      { m: he('LAL · ALA · LLL'), t: 'Os teoremas de congruência: dois lados e o ângulo entre eles, um lado e os dois ângulos adjacentes a ele, ou três lados. Qualquer um deles basta para mostrar que os triângulos são congruentes.' },
      { m: SV_ISO, t: 'Um triângulo isósceles tem dois lados iguais, chamados de laterais. Os ângulos da base são iguais entre si.' },
      { m: '180° − 2 · 50° = <b class="ok">80°</b>', t: 'Se um ângulo da base for cinquenta, o outro também será cinquenta, e o ângulo do vértice é cento e oitenta menos cem, que é oitenta.' },
      { m: he('Bissetriz do vértice = altura = mediana'), t: 'Mais uma propriedade: em um triângulo isósceles, a bissetriz do ângulo do vértice também é a altura em relação à base e a mediana em relação à base. Ela divide a base em duas metades.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ab = R(4, 15), bc = R(4, 15), aB = R(4, 12) * 5, aC = R(3, 10) * 5;
        if (aB + aC > 160) aC = 160 - aB;
        return { ex: 'ΔABC ≅ ΔDEF<br>AB = ' + ab + ' , BC = ' + bc + ' , ∢B = ' + aB + '° , ∢C = ' + aC + '°', steps: [
          { show: 'DE = ?', q: 'Qual lado corresponde a DE? Qual é o seu comprimento?', a: ab, hint: 'D corresponde a A e E a B, logo DE = AB.' },
          { show: '∢E = ?', q: 'Qual é a medida do ângulo E?', a: aB, hint: 'E corresponde a B.' },
          { show: '∢D = 180° − ' + aB + '° − ' + aC + '°', q: 'Qual é a medida do ângulo D?', a: 180 - aB - aC, hint: '∢D = ∢A, e os ângulos de um triângulo somam 180°.' }], fin: 'DE = ' + ab + ' · ∢E = ' + deg(aB) + ' · ∢D = ' + deg(180 - aB - aC) };
      }
      if (lv === 2) {
        var top = R(4, 32) * 5, base2 = R(3, 10) * 2;
        if (top % 2) top += 5;
        var bA = (180 - top) / 2;
        return { ex: he('Em um triângulo isósceles, o ângulo do vértice é ' + top + '°, e a base é ' + base2 + ' cm. Traça-se uma altura em relação à base.'), steps: [
          { show: '180° − ' + top + '°', q: 'Soma dos dois ângulos da base:', a: 180 - top, hint: '180 menos o ângulo do vértice.' },
          { show: F((180 - top) + '°', 2), q: 'Cada ângulo da base:', a: bA, hint: 'Os ângulos da base são iguais, então divida por 2.' },
          { show: F(base2, 2), q: 'A altura em relação à base também é uma mediana. Em quais segmentos ela divide a base? (comprimento de cada segmento)', a: base2 / 2, hint: 'Uma mediana divide a base em duas partes iguais.' }], fin: deg(bA) + ' · ' + base2 / 2 };
      }
      var a1 = R(2, 4), a2 = a1 + R(1, 3), x = R(8, 20), b1 = R(1, 6) * 5, b2 = a1 * x + b1 - a2 * x, ang = a1 * x + b1;
      if (ang >= 90 || ang <= 0) { a1 = 2; a2 = 3; x = 15; b1 = 10; b2 = -5; ang = 40; }
      return { ex: he('Em um triângulo isósceles, os ângulos da base são') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Encontre x e o ângulo do vértice.'), steps: [
        { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Os ângulos da base são iguais. Reorganize os termos: x = ?', a: x, hint: '(' + a2 + ' − ' + a1 + ')x = ' + num(b1) + ' − ' + p(b2) },
        { show: a1 + '·' + x + ' + ' + b1, q: 'Medida de cada ângulo da base:', a: ang, hint: 'Substitua x.' },
        { show: '180° − 2 · ' + ang + '°', q: 'Ângulo do vértice:', a: 180 - 2 * ang, hint: '180 menos os dois ângulos da base.' }], fin: 'x = ' + x + ' · ' + deg(180 - 2 * ang) };
    } });

  // ---------- פירוק בהוצאת גורם משותף ----------
  T.push({ id: 'gorem-meshutaf', em: '🧲', name: 'Fatoração: colocando um fator comum em evidência', grade: '9º ano',
    lesson: [
      { m: '6x + 9', t: 'Fatorar é o inverso de expandir parênteses: você escreve a expressão como um produto.' },
      { m: '6x = ' + M('3') + ' · 2x , 9 = ' + M('3') + ' · 3', t: 'Procure o que todos os termos têm em comum. Seis x e nove são ambos divisíveis por três.' },
      { m: '6x + 9 = <b class="ok">3(2x + 3)</b>', t: 'Coloque o três em evidência e, dentro dos parênteses, escreva o que sobra de cada termo.' },
      { m: '4x² − 10x = <b class="ok">2x(2x − 5)</b>', t: 'x também pode ser fator comum: quatro x ao quadrado e dez x têm em comum um dois e um x.' },
      { m: 'x² − 5x = 0 → x(x − 5) = 0', t: 'Isso também ajuda a resolver equações: um produto é igual a zero somente se um dos fatores for zero.' },
      { m: 'x = 0 ' + he('ou') + ' x = <b class="ok">5</b>', t: 'Assim, x é igual a zero, ou x menos cinco é igual a zero, ou seja, x é igual a cinco.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var g = R(2, 9), a, b;
        do { a = R(1, 9); b = nz(-9, 9); } while (gcd(a, b) !== 1);
        return { ex: lin(g * a, g * b) + ' = ?(' + lin(a, b).replace(/\d+/g, '?') + ')', steps: [
          { show: g * a + 'x , ' + num(g * b), q: 'Qual é o máximo divisor comum de ' + g * a + ' e ' + abs(g * b) + '?', a: g, hint: 'O maior número que divide ambos.' },
          { show: g * a + 'x ÷ ' + g, q: 'Qual é o coeficiente de x dentro dos parênteses?', a: a, hint: g * a + ' ÷ ' + g },
          { show: num(g * b) + ' ÷ ' + g, q: 'E qual é o número dentro dos parênteses (com o seu sinal)?', a: b, hint: num(g * b) + ' ÷ ' + g }], fin: g + '(' + lin(a, b) + ')' };
      }
      if (lv === 2) {
        var h = R(2, 6), c, d;
        do { c = R(1, 7); d = nz(-9, 9); } while (gcd(c, d) !== 1);
        return { ex: (h * c === 1 ? '' : h * c) + 'x²' + sg(h * d).replace(/(\d+)$/, '$1x') + ' = ?x(?x ± ?)', steps: [
          { show: h * c + 'x² , ' + num(h * d) + 'x', q: 'O fator comum é um número vezes x. Qual é o número?', a: h, hint: 'O máximo divisor comum de ' + h * c + ' e ' + abs(h * d) + '. E x também é comum aos dois termos.' },
          { show: h * c + 'x² ÷ ' + h + 'x', q: 'Qual é o coeficiente de x dentro dos parênteses?', a: c, hint: h * c + ' ÷ ' + h + ', e x² ÷ x = x.' },
          { show: num(h * d) + 'x ÷ ' + h + 'x', q: 'E qual é o número dentro dos parênteses (com o seu sinal)?', a: d, hint: num(h * d) + ' ÷ ' + h }], fin: h + 'x(' + lin(c, d) + ')' };
      }
      var k = R(1, 4), r = nz(-9, 9);
      return { ex: (k === 1 ? '' : k) + 'x²' + sg(-k * r).replace(/(\d+)$/, '$1x') + ' = 0', steps: [
        { show: (k === 1 ? '' : k) + 'x(x' + sg(-r) + ') = 0', q: 'Coloque em evidência ' + (k === 1 ? '' : k) + 'x como fator comum. Qual é a primeira solução (quando o próprio x é zero)?', a: 0, hint: 'Um produto é igual a zero se um dos fatores for zero.' },
        { show: 'x' + sg(-r) + ' = 0', q: 'E a segunda solução: x = ?', a: r, hint: 'O que faz os parênteses valerem zero?' }], fin: 'x = 0 , x = ' + num(r) };
    } });

  // ---------- סבב 11: נושאים מתוכנית הבגרות החדשה (תשפ"ז) ----------
  function sq(n) { return n * n; }
  function comb(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  // ---------- פעולות על פונקציות ----------
  T.push({ id: 'peulot', em: '↔️', name: 'Transformações de funções: translações, reflexões e valor absoluto', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'Comece com uma função conhecida, como x ao quadrado. Seu vértice está na origem, o ponto zero zero.' },
      { m: 'f(x) + ' + M('3'), t: 'Somar um número fora da função move o gráfico para cima. Mais três: três passos para cima. Menos: para baixo.' },
      { m: 'f(x − ' + M('2') + ')', t: 'Um deslocamento para a direita ou para a esquerda é escrito dentro dos parênteses, e funciona no sentido oposto: x menos dois a move dois para a direita, e x mais dois a move para a esquerda.' },
      { m: '−f(x)', t: 'Um sinal de menos na frente da função reflete o gráfico em relação ao eixo x: tudo o que estava acima passa para baixo.' },
      { m: '2 · f(x)', t: 'Multiplicar por um número estica o gráfico verticalmente: cada valor de y é multiplicado por dois.' },
      { m: '|x − 3| = 5 → x = 8 ' + he('ou') + ' x = −2', t: 'Valor absoluto é a distância até zero. O valor absoluto de x menos três igual a cinco significa que x está a cinco passos de três, para a direita ou para a esquerda.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var h0 = nz(-4, 4), k0 = nz(-5, 5), a = nz(-4, 4), b = nz(-5, 5);
        return { ex: he('Para a função') + ' f ' + he('Vértice') + ' (' + num(h0) + ', ' + num(k0) + ').<br>g(x) = f(x' + sg(-a) + ')' + sg(b) + '<br>' + he('Qual é o vértice de g?'), steps: [
          { show: 'x: ' + num(h0) + ' + ' + p(a), q: 'Translação horizontal: f(x' + sg(-a) + ') desloca ' + (a > 0 ? 'Yamina' : '\'al al-yamin') + ' em ' + abs(a) + '. Qual é o x do novo vértice?', a: h0 + a, hint: 'Dentro dos parênteses, o sentido é oposto ao sinal: x − a significa a unidades para a direita.' },
          { show: 'y: ' + num(k0) + ' + ' + p(b), q: 'Translação vertical de ' + num(b) + '. Qual é o y do novo vértice?', a: k0 + b, hint: 'Fora dos parênteses: mais é para cima, menos é para baixo.' }], fin: '(' + num(h0 + a) + ', ' + num(k0 + b) + ')' };
      }
      if (lv === 2) {
        var c = R(1, 4), d = nz(-5, 5), m = pick([2, 3, -1, -2]), x0 = nz(-4, 5), inner = x0 - c, f0 = inner * inner;
        return { ex: 'f(x) = x²<br>g(x) = ' + (m === -1 ? '−' : m) + 'f(x − ' + c + ')' + sg(d) + '<br>' + he('Item') + ' g(' + num(x0) + ')?', steps: [
          { show: 'f(' + num(x0) + ' − ' + c + ') = f(' + num(inner) + ')', q: 'Primeiro, o que está dentro de f: ' + num(x0) + ' − ' + c + ' = ?, depois eleve ao quadrado. f(' + num(inner) + ') = ?', a: f0, hint: p(inner) + '² = ' + f0 },
          { show: p(m) + ' · ' + f0, q: 'Multiplique por ' + num(m) + (m < 0 ? ' (reflexão em relação ao eixo x)' : ' (estiramento)') + ':', a: m * f0, hint: num(m) + ' × ' + f0 },
          { show: num(m * f0) + sg(d), q: 'Depois some ' + num(d) + '. g(' + num(x0) + ') = ?', a: m * f0 + d, hint: 'Translação vertical.' }], fin: 'g(' + num(x0) + ') = ' + num(m * f0 + d) };
      }
      var cc = nz(-6, 6), r = R(1, 9);
      return { ex: '|x' + sg(-cc) + '| = ' + r, steps: [
        { show: 'x' + sg(-cc) + ' = ' + r, q: 'Primeira opção: a expressão dentro do valor absoluto é igual a ' + r + '. x = ?', a: cc + r, hint: 'Passe ' + num(-cc) + ' para o outro lado.' },
        { show: 'x' + sg(-cc) + ' = −' + r, q: 'Segunda opção: a expressão dentro é igual a −' + r + '. x = ?', a: cc - r, hint: 'Valor absoluto é uma distância: ' + r + ' passos a partir de ' + num(cc) + ' em cada sentido.' }], fin: 'x = ' + num(cc + r) + ' , x = ' + num(cc - r) };
    } });

  // ---------- רגרסיה לינארית ----------
  T.push({ id: 'regresia', em: '📍', name: 'Reta de regressão e correlação', grade: '', bg: 1, q: ['35471'],
    lesson: [
      { m: he('Diagrama de dispersão'), t: 'Para examinar a relação entre duas variáveis, como horas de estudo e nota, marque um ponto para cada aluno. Isso é um diagrama de dispersão.' },
      { m: 'r = 0.9 · r = −0.7 · r ≈ 0', t: 'O coeficiente de correlação r varia de menos um a um. Próximo de um: relação positiva forte. Próximo de menos um: relação negativa forte. Próximo de zero: quase nenhuma relação linear.' },
      { m: 'ŷ = ax + b', t: 'A reta de regressão é a reta que melhor se ajusta aos pontos. Ela é usada para prever um valor de y a partir de x.' },
      { m: '(x̄ , ȳ)', t: 'A reta de regressão sempre passa pelo ponto das médias: a média de x e a média de y.' },
      { m: 'ŷ = 5x + 50 → x = 6 → <b class="ok">80</b>', t: 'Por exemplo, se a reta for cinco x mais cinquenta, um aluno que estudou seis horas deve tirar oitenta. A inclinação, cinco, significa que cada hora de estudo soma, em média, cinco pontos.' }
    ],
    gen: function (lv) {
      var a = pick([2, 3, 4, 5, 6, -2, -3]), b = R(20, 60);
      if (lv === 1) {
        var x = R(2, 10);
        return { ex: he('A reta de regressão de nota (y) por horas de estudo (x):') + '<br>ŷ = ' + lin(a, b) + '<br>' + he('Qual é a nota esperada de um aluno que estudou ' + x + ' horas?'), steps: [
          { show: num(a) + ' · ' + x + ' + ' + b, q: 'Substitua x = ' + x + ':', a: a * x + b, hint: 'Multiplique pela inclinação e some b.' },
          { show: 'a = ' + num(a), q: 'Em quantos pontos a nota esperada muda a cada hora adicional de estudo?', a: a, hint: 'Esta é a inclinação da reta.' }], fin: 'ŷ = ' + (a * x + b) };
      }
      var xs = [], i, n = pick([4, 5]); for (i = 0; i < n; i++) xs.push(R(1, 9));
      var mx = xs.reduce(function (s, v) { return s + v; }, 0); while (mx % n) { xs[0]++; mx++; }
      var xbar = mx / n, ybar = a * xbar + b;
      if (lv === 2) return { ex: he('A média de x é ' + xbar + ' e a média de y é ' + ybar + '. A inclinação da reta de regressão é ' + num(a) + '. Qual é a equação da reta?'), steps: [
        { show: ybar + ' = ' + num(a) + ' · ' + xbar + ' + b', q: 'A reta passa por (x̄, ȳ). Substitua: b = ?', a: b, hint: ybar + ' − ' + p(a * xbar) },
        { show: 'ŷ = ' + lin(a, b) + ' , x = ' + (xbar + 2), q: 'Qual é o y esperado quando x = ' + (xbar + 2) + '?', a: a * (xbar + 2) + b, hint: 'Substitua na equação.' }], fin: 'ŷ = ' + lin(a, b) };
      var xr = R(2, 9), err = nz(-8, 8), real = a * xr + b + err;
      return { ex: he('Reta de regressão:') + ' ŷ = ' + lin(a, b) + '<br>' + he('Para um aluno com x = ' + xr + ' a nota real é ' + real + '. Qual são a previsão e o resíduo (real menos previsto)?'), steps: [
        { show: num(a) + ' · ' + xr + ' + ' + b, q: 'Previsão ŷ:', a: a * xr + b, hint: 'Substitua x.' },
        { show: real + ' − ' + (a * xr + b), q: 'Resíduo: a nota real menos a previsão.', a: err, hint: 'Resíduo positivo: o aluno tirou mais do que o esperado.' }], fin: he('Previsão ' + (a * xr + b) + ' · Resíduo ' + num(err)) };
    } });

  // ---------- פונקציות טריגונומטריות ומעגל היחידה ----------
  var TRV = { 0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 45: [Math.SQRT1_2, Math.SQRT1_2], 60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0] };
  T.push({ id: 'trig-yechida', em: '🔄', name: 'Círculo unitário, identidades e equações trigonométricas', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(cos α , sin α)', t: 'No círculo unitário, cujo raio é um, cada ângulo determina um ponto na circunferência. Sua coordenada x é o cosseno do ângulo, e sua coordenada y é o seno.' },
      { m: 'sin 30° = 0.5 · cos 60° = 0.5', t: 'Valores especiais que vale memorizar: seno de trinta é um meio, cosseno de sessenta é um meio, e seno de noventa é um.' },
      { m: 'sin²α + cos²α = 1', t: 'A identidade básica: seno ao quadrado mais cosseno ao quadrado é igual a um, para qualquer ângulo. É o teorema de Pitágoras no círculo unitário.' },
      { m: 'sin(180° − α) = sin α', t: 'Um ângulo e seu suplementar (para cento e oitenta) têm o mesmo seno. Assim, a equação seno x igual a um meio tem duas soluções por período: trinta e cento e cinquenta.' },
      { m: 'sin(kx) → T = ' + F('360°', 'k'), t: 'E o período: a função seno de k x se repete a cada trezentos e sessenta dividido por k graus.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), s = pr[0] / pr[2], c = pr[1] / pr[2];
        return { ex: he('O ângulo α é agudo, e ') + 'sin α = ' + pr[0] + '/' + pr[2] + '. ' + he('Encontre') + ' cos α ' + he('e') + ' tan α.', steps: [
          { show: 'cos²α = 1 − (' + pr[0] + '/' + pr[2] + ')²', q: 'cos²α = ? (fração)', a: 1 - s * s, fr: [pr[1] * pr[1], pr[2] * pr[2]], hint: '1 − ' + pr[0] * pr[0] + '/' + pr[2] * pr[2] },
          { show: 'cos α = √(' + pr[1] * pr[1] + '/' + pr[2] * pr[2] + ')', q: 'cos α = ? (ângulo agudo: positivo)', a: c, fr: [pr[1], pr[2]], hint: 'Extraia a raiz quadrada do numerador e do denominador.' },
          { show: 'tan α = ' + F('sin α', 'cos α'), q: 'tan α = ?', a: pr[0] / pr[1], fr: [pr[0], pr[1]], hint: pr[0] + '/' + pr[2] + ' ÷ ' + pr[1] + '/' + pr[2] }], fin: 'cos α = ' + pr[1] + '/' + pr[2] + ' · tan α = ' + pr[0] + '/' + pr[1] };
      }
      if (lv === 2) {
        var base = pick([30, 45, 60]), useSin = Math.random() < 0.5, val = useSin ? TRV[base][0] : TRV[base][1], txt = { 30: '1/2', 45: '√2/2', 60: '√3/2' }[useSin ? base : 90 - base];
        var sols = useSin ? [base, 180 - base] : [base, 360 - base];
        return { ex: (useSin ? 'sin' : 'cos') + ' x = ' + txt + ' , 0° ≤ x < 360°', steps: [
          { show: (useSin ? 'sin' : 'cos') + ' x = ' + txt, q: 'A solução aguda (no primeiro quadrante): x = ?', a: base, hint: 'Lembre-se dos valores especiais de 30°, 45° e 60°.' },
          { show: useSin ? 'x = 180° − ' + base + '°' : 'x = 360° − ' + base + '°', q: 'A segunda solução no período: x = ?', a: sols[1], hint: useSin ? 'sin(180° − x) = sin x' : 'cos(360° − x) = cos x' }], fin: 'x = ' + sols[0] + '° , ' + sols[1] + '°' };
      }
      var k = pick([2, 3, 4, 6]), A = R(2, 5);
      return { ex: 'f(x) = ' + A + 'sin(' + k + 'x)', steps: [
        { show: 'T = ' + F('360°', k), q: 'Qual é o período de f (em graus)?', a: 360 / k, hint: 'Divida 360 pelo coeficiente de x.' },
        { show: '−' + A + ' ≤ f(x) ≤ ' + A, q: 'Qual é o valor máximo de f?', a: A, hint: 'O seno varia de −1 a 1, e é multiplicado por ' + A + '.' },
        { show: k + 'x = 90°', q: 'Em qual x (o menor positivo) o máximo é atingido?', a: 90 / k, hint: 'sen igual a 1 quando o ângulo é 90°.' }], fin: 'T = ' + 360 / k + '° · max = ' + A };
    } });

  // ---------- משפט תאלס וחוצה זווית ----------
  T.push({ id: 'thales', em: '📐', name: 'Teorema de Tales e teorema da bissetriz', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'DE ∥ BC → ' + F('AD', 'DB') + ' = ' + F('AE', 'EC'), t: 'Teorema de Tales: uma reta paralela a um lado de um triângulo divide os outros dois lados em segmentos proporcionais.' },
      { m: F(4, 6) + ' = ' + F(6, 'EC') + ' → EC = <b class="ok">9</b>', t: 'Por exemplo, se AD é quatro, DB é seis e AE é seis, então EC é nove: a razão de quatro para seis é a mesma de seis para nove.' },
      { m: F('AB', 'AC') + ' = ' + F('BD', 'DC'), t: 'O teorema da bissetriz: a bissetriz de um ângulo em um triângulo divide o lado oposto na razão dos dois lados adjacentes ao ângulo.' },
      { m: 'AB = 6, AC = 9, BC = 10 → BD = 4', t: 'Se os lados são seis e nove, a razão é dois para três. Um lado de dez é dividido em quatro e seis.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ad = R(2, 6), db = R(2, 7), k = R(1, 3), ae = ad * k, ec = db * k;
        if (ae === ad && Math.random() < 0.5) { ae = ad * 2; ec = db * 2; }
        return { ex: he('No triângulo ABC, o segmento DE é paralelo a BC (D em AB, E em AC).') + '<br>AD = ' + ad + ' , DB = ' + db + ' , AE = ' + ae + '<br>' + he('Qual é o comprimento de EC?'), steps: [
          { show: F(ad, db) + ' = ' + F(ae, 'EC'), q: 'Por Tales: EC = ?', a: ec, hint: 'Multiplique em cruz: EC = ' + db + ' × ' + ae + ' ÷ ' + ad },
          { show: 'AC = ' + ae + ' + ' + ec, q: 'E qual é o comprimento do lado inteiro AC?', a: ae + ec, hint: 'AE mais EC.' }], fin: 'EC = ' + ec + ' · AC = ' + (ae + ec) };
      }
      if (lv === 2) {
        var m, n, tt, s;
        do { m = R(2, 6); n = R(2, 7); tt = R(2, 4); s = R(1, tt); } while (m === n || gcd(m, n) !== 1 || !((m + n) * s < (m + n) * tt && Math.abs(m - n) * tt < (m + n) * s));
        var AB = m * tt, AC = n * tt, BC = (m + n) * s, BD = m * s;
        return { ex: he('No triângulo ABC, AD é a bissetriz do ângulo A (D em BC).') + '<br>AB = ' + AB + ' , AC = ' + AC + ' , BC = ' + BC + '<br>' + he('Encontre BD e DC.'), steps: [
          { show: F(AB, AC) + ' = ' + F(m, n), q: 'A razão AB : AC na forma mais simples é ' + m + ' : ' + n + '. Em quantas partes iguais BC é dividido?', a: m + n, hint: m + ' + ' + n },
          { show: 'BD = ' + BC + ' · ' + F(m, m + n), q: 'BD = ?', a: BD, hint: 'BD é ' + m + ' partes de ' + (m + n) + '.' },
          { show: 'DC = ' + BC + ' − ' + BD, q: 'DC = ?', a: BC - BD, hint: 'O que sobra de BC.' }], fin: 'BD = ' + BD + ' · DC = ' + (BC - BD) };
      }
      var c, b, e, x;
      do { c = R(2, 9); b = R(2, 9); e = R(1, 6); x = c * b / e; } while (!Number.isInteger(x) || x > 30);
      return { ex: he('DE ∥ BC no triângulo ABC.') + '<br>AD = x , AB = x + ' + b + ' , AE = ' + c + ' , AC = ' + (c + e) + '<br>' + he('Encontre x.'), steps: [
        { show: F('x', 'x + ' + b) + ' = ' + F(c, c + e), q: 'Multiplique em cruz: x · ' + (c + e) + ' = ' + c + '(x + ' + b + '). Depois de juntar os termos semelhantes, quantos x restam?', a: e, hint: (c + e) + 'x − ' + c + 'x' },
        { show: e + 'x = ' + c * b, q: 'x = ?', a: x, hint: c * b + ' ÷ ' + e },
        { show: 'AB = ' + x + ' + ' + b, q: 'AB = ?', a: x + b, hint: 'Substitua x.' }], fin: 'x = ' + x + ' · AB = ' + (x + b) };
    } });

  // ---------- חתכי חרוט ----------
  T.push({ id: 'chatchei-charut', em: '🥚', name: 'Parábola, elipse e hipérbole como lugares geométricos', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'y² = 2px', t: 'Uma parábola é o conjunto de todos os pontos cuja distância até um foco é igual à distância até uma reta, a diretriz. Nesta equação, o foco está no ponto (p/2, 0).' },
      { m: he('Moked') + ' (' + F('p', 2) + ', 0) · ' + he('Diretriz') + ' x = −' + F('p', 2), t: 'A diretriz é a reta x = −p/2. Um ponto da parábola está exatamente a x + p/2 de distância do foco.' },
      { m: F('x²', 'a²') + ' + ' + F('y²', 'b²') + ' = 1', t: 'Uma elipse é o conjunto de todos os pontos cuja soma das distâncias a dois focos é constante e igual a 2a.' },
      { m: 'c² = a² − b²', t: 'Em uma elipse os focos estão em ±c sobre o eixo x, e c² = a² − b².' },
      { m: F('x²', 'a²') + ' − ' + F('y²', 'b²') + ' = 1 → c² = a² + b²', t: 'Em uma hipérbole a diferença das distâncias é constante, e c² = a² + b².' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pp = R(1, 6) * 2, x0 = R(1, 9);
        return { ex: 'y² = ' + 2 * pp + 'x<br>' + he('Encontre o foco e a distância do ponto da parábola onde x = ' + x0 + ' até o foco.'), steps: [
          { show: '2p = ' + 2 * pp, q: 'p = ?', a: pp, hint: 'Compare com y² = 2px.' },
          { show: he('Moked') + ' (' + F('p', 2) + ', 0)', q: 'coordenada x do foco:', a: pp / 2, hint: 'p dividido por 2.' },
          { show: x0 + ' + ' + F(pp, 2), q: 'Distância até o foco (= distância até a diretriz):', a: x0 + pp / 2, hint: 'A distância até a diretriz x = −' + pp / 2 + ' é x + ' + pp / 2 + '.' }], fin: he('Moked') + ' (' + pp / 2 + ', 0) · ' + (x0 + pp / 2) };
      }
      var tr = pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [10, 6, 8], [17, 15, 8]]);
      if (lv === 2) return { ex: F('x²', tr[0] * tr[0]) + ' + ' + F('y²', tr[1] * tr[1]) + ' = 1<br>' + he('Encontre os focos e a soma das distâncias de um ponto da elipse até os focos.'), steps: [
        { show: 'a = √' + tr[0] * tr[0] + ' , b = √' + tr[1] * tr[1], q: 'a = ?', a: tr[0], hint: 'Raiz quadrada do denominador sob x².' },
        { show: 'c² = ' + tr[0] * tr[0] + ' − ' + tr[1] * tr[1], q: 'c = ? (os focos estão em (±c, 0))', a: tr[2], hint: 'c² = a² − b²' },
        { show: '2a', q: 'Soma das distâncias até os focos:', a: 2 * tr[0], hint: 'Em uma elipse a soma é 2a.' }], fin: '(±' + tr[2] + ', 0) · 2a = ' + 2 * tr[0] };
      var hy = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return { ex: F('x²', hy[0] * hy[0]) + ' − ' + F('y²', hy[1] * hy[1]) + ' = 1<br>' + he('Encontre os focos e a diferença das distâncias até os focos.'), steps: [
        { show: 'c² = ' + hy[0] * hy[0] + ' + ' + hy[1] * hy[1], q: 'Em uma hipérbole c² = a² + b². c = ?', a: hy[2], hint: '√' + (hy[0] * hy[0] + hy[1] * hy[1]) },
        { show: '|d₁ − d₂| = 2a', q: 'Diferença das distâncias (valor absoluto):', a: 2 * hy[0], hint: 'Em uma hipérbole a diferença é 2a.' }], fin: '(±' + hy[2] + ', 0) · 2a = ' + 2 * hy[0] };
    } });

  // ---------- נוסחת ברנולי ----------
  T.push({ id: 'bernoulli', em: '🎯', name: 'Fórmula de Bernoulli: probabilidade de sucessos em tentativas repetidas', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'P(k) = ' + '<sub>n</sub>C<sub>k</sub> · p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'Quando o mesmo experimento é repetido n vezes, e a probabilidade de sucesso em cada vez é p, a fórmula de Bernoulli dá a probabilidade de exatamente k sucessos.' },
      { m: '<sub>5</sub>C<sub>2</sub> = 10', t: 'A primeira parte conta de quantas ordens os sucessos podem ocorrer. Por exemplo, dois sucessos em cinco: dez opções.' },
      { m: 'p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'A segunda parte é a probabilidade de uma única ordem: k sucessos e n menos k fracassos.' },
      { m: '10 · 0.5² · 0.5³ = <b class="ok">0.3125</b>', t: 'Exemplo: lançando uma moeda cinco vezes, a probabilidade de exatamente duas caras é dez vezes meio elevado a cinco, zero vírgula três um dois cinco.' }
    ],
    gen: function (lv) {
      var n, k, pp, C, P;
      do { n = lv === 1 ? R(3, 5) : R(4, 7); k = R(1, n - 1); pp = lv === 1 ? 0.5 : pick([0.2, 0.3, 0.4, 0.6, 0.25]); C = comb(n, k); P = C * Math.pow(pp, k) * Math.pow(1 - pp, n - k); } while (P < 0.01);
      var st = [
        { show: '<sub>' + n + '</sub>C<sub>' + k + '</sub>', q: 'De quantas ordens você pode obter ' + k + ' sucessos em ' + n + '?', a: C, hint: n + '! ÷ (' + k + '! · ' + (n - k) + '!)' },
        { show: C + ' · ' + pp + '<sup>' + k + '</sup> · ' + r3(1 - pp) + '<sup>' + (n - k) + '</sup>', q: 'Probabilidade (arredondada para 3 casas decimais):', a: Math.round(P * 1000) / 1000, tol: 0.0011, hint: 'Use uma calculadora: ' + C + ' × ' + pp + '^' + k + ' × ' + r3(1 - pp) + '^' + (n - k) }];
      if (lv === 3) st.push({ show: '1 − ' + r3(Math.pow(1 - pp, n)), q: 'E qual é a probabilidade de pelo menos um sucesso? (3 dígitos)', a: Math.round((1 - Math.pow(1 - pp, n)) * 1000) / 1000, tol: 0.0011, hint: 'O complemento de "nenhum sucesso": 1 − ' + r3(1 - pp) + '^' + n });
      return { ex: he(lv === 1 ? 'Uma moeda é lançada ' + n + ' vezes (sucesso = cara). Qual é a probabilidade de sair cara exatamente ' + k + ' vezes?' : 'Um experimento é repetido ' + n + ' vezes, e sua chance de sucesso é ' + pp + '. Qual é a probabilidade de exatamente ' + k + ' sucessos?'), steps: st, fin: 'P = ' + r3(P) };
    } });

  // ---------- תכנון לינארי ----------
  T.push({ id: 'tichnun-lineari', em: '🏭', name: 'Programação linear: lucro máximo', grade: '', bg: 1, q: ['35372'],
    lesson: [
      { m: 'x + y ≤ 10 · 2x + y ≤ 14', t: 'Na programação linear há restrições, como quantas horas de trabalho ou quanto material está disponível. Cada restrição é uma desigualdade.' },
      { m: he('Região viável'), t: 'Todos os pontos que satisfazem todas as restrições formam uma região no plano cartesiano, um polígono.' },
      { m: 'P = 30x + 20y', t: 'O lucro é uma expressão linear, e queremos encontrar onde ele é maior.' },
      { m: he('Verificando os vértices'), t: 'A regra: o lucro máximo é sempre atingido em um dos vértices da região. Calcule o lucro em cada vértice e escolha o maior.' },
      { m: '(4, 6) → 30·4 + 20·6 = <b class="ok">240</b>', t: 'Por exemplo, no vértice (4, 6): 30 vezes 4 mais 20 vezes 6, duzentos e quarenta.' }
    ],
    gen: function (lv) {
      var x0 = R(2, 8), y0 = R(2, 8), a1 = 1, b1 = 1, a2 = R(2, 3), b2 = 1, c1 = x0 + y0, c2 = a2 * x0 + y0;
      var px = R(2, 9) * 10, py = R(1, 8) * 10, V = [[0, 0], [c2 / a2, 0], [x0, y0], [0, c1]];
      if (lv === 1) {
        var vx = [[0, c1], [x0, y0]], v1 = vx[0];
        return { ex: he('Lucro:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he('Vértices da região:') + ' (0, ' + c1 + ') , (' + x0 + ', ' + y0 + ')', steps: [
          { show: px + '·0 + ' + py + '·' + c1, q: 'Lucro no vértice (0, ' + c1 + '):', a: py * c1, hint: 'Substitua x e y.' },
          { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Lucro no vértice (' + x0 + ', ' + y0 + '):', a: px * x0 + py * y0, hint: 'Substitua x e y.' },
          { show: 'max', q: 'Qual é o lucro máximo entre os dois?', a: Math.max(py * c1, px * x0 + py * y0), hint: 'Escolha o maior.' }], fin: 'P = ' + Math.max(py * c1, px * x0 + py * y0) };
      }
      var st = [
        { show: 'x + y = ' + c1 + ' , ' + a2 + 'x + y = ' + c2, q: 'Subtraia as equações. x = ?', a: x0, hint: '(' + a2 + 'x + y) − (x + y) = ' + c2 + ' − ' + c1 },
        { show: 'y = ' + c1 + ' − ' + x0, q: 'y = ?', a: y0, hint: 'Substitua x na primeira equação.' },
        { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Lucro neste vértice:', a: px * x0 + py * y0, hint: 'Substitua na expressão do lucro.' }];
      var vals = V.map(function (v) { return px * v[0] + py * v[1]; }), best = Math.max.apply(null, vals);
      if (lv === 3) st.push({ show: he('Vértices:') + ' (0,0) , (' + r2(c2 / a2) + ', 0) , (' + x0 + ', ' + y0 + ') , (0, ' + c1 + ')', q: 'Verifique todos os vértices. Qual é o lucro máximo?', a: Math.round(best * 100) / 100, hint: 'Calcule P em cada vértice e escolha o maior.' });
      return { ex: he('Restrições:') + ' x + y ≤ ' + c1 + ' , ' + a2 + 'x + y ≤ ' + c2 + ' , x, y ≥ 0<br>' + he('Lucro:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he(lv === 2 ? 'Encontre o vértice onde as duas restrições se cruzam e o lucro ali.' : 'Encontre o lucro máximo.'), steps: st, fin: lv === 3 ? 'P max = ' + Math.round(best * 100) / 100 : '(' + x0 + ', ' + y0 + ') · P = ' + (px * x0 + py * y0) };
    } });

  // ---------- אי שוויון ריבועי ----------
  T.push({ id: 'i-shivyon-ribui', em: '🌗', name: 'Inequação quadrática', grade: '9º ano e bagrut', q: ['35471', '35571'],
    lesson: [
      { m: 'x² − 5x + 6 < 0', t: 'Uma inequação quadrática pergunta quando a parábola está abaixo do eixo x, ou acima dele.' },
      { m: 'x² − 5x + 6 = 0 → x = 2 , x = 3', t: 'Primeiro encontre onde a parábola cruza o eixo x: resolva a equação. Aqui, dois e três.' },
      { m: '∪ → ' + he('Negativa entre as raízes'), t: 'O coeficiente de x² é positivo, então a parábola é voltada para cima. Ela fica abaixo do eixo somente entre as duas raízes.' },
      { m: '2 < x < 3', t: 'Logo, a solução é: x entre dois e três. Se dissesse maior que zero, a solução estaria fora das raízes: x menor que dois ou maior que três.' }
    ],
    gen: function (lv) {
      var r1 = R(-6, 4), r2 = r1 + R(2, 7), neg = lv === 3 && Math.random() < 0.6, less = Math.random() < 0.5;
      var b = -(r1 + r2), c = r1 * r2, a = neg ? -1 : 1;
      var exp = quad(a, a * b, a * c).replace(' = 0', '') + (less ? ' < 0' : ' > 0');
      var between = (a > 0) === less, cnt = r2 - r1 - 1;
      var st = [
        { show: quad(a, a * b, a * c), q: 'A menor raiz da equação:', a: r1, hint: 'Fatoração ou a fórmula de Bhaskara.' },
        { show: 'x₁ = ' + num(r1) + ' , x₂ = ?', q: 'A maior raiz:', a: r2, hint: 'A segunda raiz.' }];
      if (lv >= 2) st.push({ show: (between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' ' + he('ou') + ' x > ' + num(r2)), q: between ? 'A solução está entre as raízes. Quantos inteiros satisfazem a inequação?' : 'A solução está fora das raízes. Quantos inteiros não a satisfazem (incluindo as raízes)?', a: between ? cnt : cnt + 2, hint: between ? 'Conte os inteiros entre ' + num(r1) + ' Para ' + num(r2) + ', excluindo as raízes.' : 'Os inteiros de ' + num(r1) + ' a ' + num(r2) + ', inclusive.' });
      return { ex: exp, steps: st, fin: between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' , x > ' + num(r2) };
    } });

  // ---------- סבב 4: נושאי בגרות ----------
  var BG = 'Bagrut · 3–4 unidades';
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  var DEG = Math.PI / 180;
  var TRI2 = '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M20 140 L200 140 L200 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M184 140 v-16 h16" fill="none" stroke="#dcb769" stroke-width="2"/><path d="M52 140 A32 32 0 0 0 48 123" fill="none" stroke="#ecca83" stroke-width="2"/><text x="58" y="134" fill="#ecca83" font-size="15">α</text><text x="205" y="90" fill="#7fd1a8" font-size="13">' + 'Cateto oposto' + '</text><text x="96" y="156" fill="#86c5e6" font-size="13">' + 'Cateto adjacente' + '</text><text x="88" y="76" fill="#dcb769" font-size="13">' + 'Hipotenusa' + '</text></svg>';

  T.push({ id: 'sidra', em: '🪜', name: 'Progressão aritmética', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 7, 11, 15, ...', t: 'Uma progressão aritmética é uma lista de números em que você soma sempre o mesmo número. Aqui somamos quatro a cada passo.' },
      { m: 'a₁ = 3 &nbsp; d = ' + M('4'), t: 'O primeiro termo é chamado a₁. O número que somamos é chamado d, a diferença comum.' },
      { m: 'a<sub>n</sub> = a₁ + ' + M('(n − 1)') + '·d', t: 'Para chegar ao termo de número n, você soma a diferença n menos um vez. Isso porque do primeiro termo ao segundo há um passo, ao terceiro dois passos, e assim por diante.' },
      { m: 'a₁₀ = 3 + 9·4 = <b class="ok">39</b>', t: 'O décimo termo: três mais nove passos de quatro, trinta e nove.' },
      { m: '1 + 2 + ... + 100<br>(1 + 100) × 50 = <b class="ok">5050</b>', t: 'A soma: some o primeiro com o último, cento e um. Há cinquenta pares assim. Logo, a soma é cinco mil e cinquenta.' },
      { m: 'S<sub>n</sub> = ' + F('n·(a₁ + a<sub>n</sub>)', '2'), t: 'E esta é a fórmula: o número de termos vezes o primeiro mais o último, dividido por dois.' }
    ],
    gen: function (lv) {
      var a1 = R(-10, 20), d = nz(-6, 9), n = R(6, 30), an = a1 + (n - 1) * d;
      if (lv === 1) return { ex: he('Progressão aritmética:') + ' a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M('(' + n + ' − 1)') + '·' + p(d), q: 'Quantos passos desde o primeiro termo? ' + n + ' − 1 = ?', a: n - 1, hint: 'O número do termo menos um.' },
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M((n - 1) + '·' + p(d)), q: (n - 1) + ' × ' + p(d) + ' = ?', a: (n - 1) * d, hint: 'Multiplicação.' },
        { show: 'a<sub>' + n + '</sub> = ' + M(num(a1) + ' + ' + p((n - 1) * d)), q: 'a' + n + ' = ?', a: an, hint: 'Some o primeiro termo.' }], fin: 'a<sub>' + n + '</sub> = ' + num(an) };
      if (lv === 2) return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + n + '</sub> = ' + num(an) + '<br>' + he('Qual é a diferença d?'), steps: [
        { show: M(num(an) + ' − ' + p(a1)) + ' = (' + n + ' − 1)·d', q: 'Quanto a sequência cresceu no total? ' + num(an) + ' − ' + p(a1) + ' = ?', a: an - a1, hint: 'O último termo menos o primeiro.' },
        { show: num(an - a1) + ' = ' + M('(' + n + ' − 1)') + '·d', q: 'Quantos passos? ' + n + ' − 1 = ?', a: n - 1, hint: 'O número do termo menos um.' },
        { show: 'd = ' + F(num(an - a1), n - 1), q: 'd = ?', a: d, hint: 'Divida o crescimento pelo número de passos.' }], fin: 'd = ' + num(d) };
      return { ex: 'a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>' + he('Qual é a soma dos primeiros ' + n + ' termos?'), steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + (n - 1) + '·' + p(d), q: 'Primeiro o último termo: a' + n + ' = ?', a: an, hint: num(a1) + ' + ' + (n - 1) + ' × ' + p(d) },
        { show: 'S = ' + F(n + '·(' + M(num(a1) + ' + ' + p(an)) + ')', 2), q: 'O primeiro mais o último: ' + num(a1) + ' + ' + p(an) + ' = ?', a: a1 + an, hint: 'Adição.' },
        { show: 'S = ' + F(M(n + '·' + p(a1 + an)), 2), q: n + ' × ' + p(a1 + an) + ' = ?', a: n * (a1 + an), hint: 'Multiplicação.' },
        { show: 'S = ' + F(num(n * (a1 + an)), 2), q: 'Dividido por dois. S = ?', a: n * (a1 + an) / 2, hint: 'Divisão por dois.' }], fin: 'S = ' + num(n * (a1 + an) / 2) };
    } });

  T.push({ id: 'merchak', em: '📍', name: 'Distância entre pontos e o ponto médio de um segmento', grade: '', bg: 1, q: ['35372', '35471', '35571', '35572'],
    lesson: [
      { m: 'A(1, 2) &nbsp; B(7, 10)', t: 'Dois pontos em um plano cartesiano. Vamos aprender a encontrar o ponto no meio entre eles e a distância entre eles.' },
      { m: he('Ponto médio:') + ' x = ' + F('1 + 7', 2) + ' = 4 &nbsp; y = ' + F('2 + 10', 2) + ' = 6', t: 'O ponto médio de um segmento é a média: some os valores de x e divida por dois, depois some os valores de y e divida por dois. O ponto médio é (4, 6).' },
      { m: 'Δx = 7 − 1 = 6 &nbsp; Δy = 10 − 2 = 8', t: 'Para a distância, calcule quanto você anda para a direita, seis, e quanto sobe, oito.' },
      { m: 'd = √(6² + 8²) = √100 = <b class="ok">10</b>', t: 'Estes são os dois catetos de um triângulo retângulo, e a distância é a hipotenusa. Por Pitágoras: seis ao quadrado mais oito ao quadrado, cem. A raiz quadrada: dez.' },
      { m: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', t: 'Esta é a fórmula da distância. Na verdade, é o teorema de Pitágoras disfarçado.' }
    ],
    gen: function (lv) {
      var x1 = R(-8, 8), y1 = R(-8, 8);
      if (lv === 1) {
        var x2 = x1 + 2 * nz(-6, 6), y2 = y1 + 2 * nz(-6, 6), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(x2) + ', ' + num(y2) + ')<br>' + he('Qual é o ponto médio do segmento?'), steps: [
          { show: 'x = ' + F(M(num(x1) + ' + ' + p(x2)), 2), q: 'O x do ponto médio = ?', a: mx, hint: '(' + num(x1) + ' + ' + p(x2) + ') ÷ 2' },
          { show: 'y = ' + F(M(num(y1) + ' + ' + p(y2)), 2), q: 'O y do ponto médio = ?', a: my, hint: '(' + num(y1) + ' + ' + p(y2) + ') ÷ 2' }], fin: 'M(' + num(mx) + ', ' + num(my) + ')' };
      }
      var dx, dy;
      if (lv === 2) { var t = pick(TRIPLES); dx = t[0]; dy = t[1]; if (Math.random() < .5) { dx = t[1]; dy = t[0]; } }
      else { do { dx = R(1, 9); dy = R(1, 9); } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy))); }
      if (Math.random() < .5) dx = -dx; if (Math.random() < .5) dy = -dy;
      var X2 = x1 + dx, Y2 = y1 + dy, D = Math.sqrt(dx * dx + dy * dy);
      return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(X2) + ', ' + num(Y2) + ')<br>' + he('Qual é a distância AB?' + (lv === 3 ? ' (uma casa decimal)' : '')), steps: [
        { show: 'Δx = ' + M(num(X2) + ' − ' + p(x1)), q: 'Δx = ?', a: dx, hint: 'x de B menos x de A.' },
        { show: 'Δy = ' + M(num(Y2) + ' − ' + p(y1)), q: 'Δy = ?', a: dy, hint: 'y de B menos y de A.' },
        { show: 'd² = ' + M(p(dx) + '² + ' + p(dy) + '²'), q: p(dx) + '² + ' + p(dy) + '² = ?', a: dx * dx + dy * dy, hint: 'O quadrado de um número negativo dá positivo.' },
        { show: 'd = √' + (dx * dx + dy * dy), q: 'd = ?' + (lv === 3 ? ' (arredondado)' : ''), a: lv === 3 ? r1(D) : D, tol: lv === 3 ? 0.051 : 1e-6, hint: lv === 3 ? 'Na calculadora: √' + (dx * dx + dy * dy) : 'Qual número elevado ao quadrado dá ' + (dx * dx + dy * dy) + '?' }], fin: 'AB ' + (lv === 3 ? '≈ ' + r1(D) : '= ' + D) };
    } });

  T.push({ id: 'parabola', em: '🌈', name: 'Função quadrática: vértice e interseções', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: 'y = x² − 4x + 3', t: 'O gráfico de uma função quadrática é chamado de parábola. Seu ponto mais baixo ou mais alto é chamado de vértice.' },
      { m: 'a > 0 → ' + he('Mínimo') + ' ∪ &nbsp; a < 0 → ' + he('Máximo') + ' ∩', t: 'Se a é positivo, a parábola é voltada para cima, e o vértice é um ponto de mínimo. Se a é negativo, ela é voltada para baixo, e o vértice é um máximo.' },
      { m: 'x<sub>v</sub> = ' + F('−b', '2a') + ' = ' + F('4', '2') + ' = ' + M('2'), t: 'O x do vértice: menos b dividido por dois a. Aqui b é menos quatro, então menos b é quatro, dividido por dois, dois.' },
      { m: 'y<sub>v</sub> = 2² − 4·2 + 3 = <b class="ok">−1</b>', t: 'O y do vértice: substitua dois na função. Quatro menos oito mais três, menos um. O vértice é (2, −1).' },
      { m: he('Interseção com o eixo y:') + ' (0, ' + M('3') + ')', t: 'A interseção com o eixo y está onde x é zero. Resta somente c, três.' },
      { m: he('Interseções com o eixo x:') + ' x² − 4x + 3 = 0 → x = 1, 3', t: 'E as interseções com o eixo x são onde y é zero, então resolvemos uma equação quadrática. Um e três. Repare que o vértice, dois, está exatamente no meio deles.' }
    ],
    gen: function (lv) {
      var a = lv === 1 ? 1 : pick([2, -1, 3, -2]), xv = nz(-5, 5), c = R(-9, 9), b = -2 * a * xv, yv = a * xv * xv + b * xv + c;
      var eq = 'y = ' + quad(a, b, c).replace(' = 0', '');
      if (lv < 3) {
        var st = [
          { show: 'x<sub>v</sub> = ' + F(M(num(-b)), '2·' + p(a)), q: 'Quanto é menos b?', a: -b, hint: 'b é ' + num(b) + '. Troque o sinal.' },
          { show: 'x<sub>v</sub> = ' + F(num(-b), M(num(2 * a))), q: 'x do vértice = ?', a: xv, hint: num(-b) + ' ÷ ' + p(2 * a) },
          { show: 'y<sub>v</sub> = ' + num(a) + '·' + p(xv) + '² + ' + p(b) + '·' + p(xv) + ' + ' + p(c), q: 'Substitua. y do vértice = ?', a: yv, hint: 'Primeiro o quadrado: ' + p(xv) + '² = ' + xv * xv + '.' }];
        if (lv === 2) st.push({ show: eq + ' , x = 0', q: 'E qual é o y da interseção com o eixo y?', a: c, hint: 'Substitua x = 0. Resta somente c.' });
        return { ex: eq + '<br>' + he('Qual é o vértice?' + (lv === 2 ? ' E onde a parábola cruza o eixo y?' : '')), steps: st, fin: '(' + num(xv) + ', ' + num(yv) + ')' + (lv === 2 ? ' · (0, ' + num(c) + ')' : '') };
      }
      var r = nz(-7, 7), s; do { s = r + 2 * nz(-4, 4); } while (s === 0 || Math.abs(s) > 9);
      var B = -(r + s), C = r * s, big = Math.max(r, s), small = Math.min(r, s), mid = (r + s) / 2;
      return { ex: 'y = ' + quad(1, B, C).replace(' = 0', '') + '<br>' + he('Onde a parábola cruza o eixo x, e qual é o x do vértice?'), steps: [
        { show: quad(1, B, C), q: 'Resolva a equação. Qual é a solução maior?', a: big, hint: 'A fórmula de Bhaskara, ou dois números cuja soma é ' + num(-B) + ' e cujo produto é ' + num(C) + '.' },
        { show: quad(1, B, C), q: 'E qual é a solução menor?', a: small, hint: 'A segunda solução da mesma equação.' },
        { show: 'x<sub>v</sub> = ' + F(M(num(big) + ' + ' + p(small)), 2), q: 'O vértice fica no meio entre as duas interseções. x do vértice = ?', a: mid, hint: 'A média das duas soluções.' }], fin: 'x = ' + num(small) + ', ' + num(big) + ' · x<sub>v</sub> = ' + num(mid) };
    } });

  T.push({ id: 'trigo', em: '📏', name: 'Trigonometria em um triângulo retângulo', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: TRI2, t: 'Em um triângulo retângulo escolhemos um ângulo e o chamamos de alfa. O lado oposto a ele é chamado de cateto oposto, o lado ao lado dele é o cateto adjacente, e o mais longo é a hipotenusa.' },
      { m: 'sin α = ' + F(he('Cateto oposto'), he('Hipotenusa')) + ' &nbsp; cos α = ' + F(he('Cateto adjacente'), he('Hipotenusa')) + ' &nbsp; tan α = ' + F(he('Cateto oposto'), he('Cateto adjacente')), t: 'Três razões: o seno é cateto oposto dividido pela hipotenusa. O cosseno é cateto adjacente dividido pela hipotenusa. A tangente é cateto oposto dividido pelo cateto adjacente.' },
      { m: he('Oposto 3, adjacente 4, hipotenusa 5') + '<br>sin α = ' + F(3, 5) + ' = <b class="ok">0.6</b>', t: 'Em um triângulo com lados três, quatro e cinco, se o três está oposto ao ângulo, então seno de alfa é três quintos, zero vírgula seis.' },
      { m: he('Hipotenusa 10, ângulo 30°, oposto = ?') + '<br>x = 10 · sin 30° = 10 · 0.5 = <b class="ok">5</b>', t: 'Para achar um lado: se você conhece o ângulo e a hipotenusa, o oposto é igual à hipotenusa vezes o seno do ângulo. O seno de trinta graus é um meio, então dá cinco.' },
      { m: 'tan α = ' + F(3, 4) + ' = 0.75 → α = tan⁻¹(0.75) ≈ <b class="ok">36.9°</b>', t: 'E para achar um ângulo: calcule a razão e depois aperte a função inversa na calculadora, Shift e tangente. Você obtém cerca de trinta e seis vírgula nove graus.' },
      { m: he('Calculadora no modo de graus: DEG'), t: 'Importante: a calculadora precisa estar no modo de graus, DEG. Caso contrário, você vai obter respostas diferentes.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), o = t[0], ad = t[1], h = t[2]; if (Math.random() < .5) { o = t[1]; ad = t[0]; }
        var f = pick(['sin', 'cos', 'tan']), nn = f === 'cos' ? ad : o, dd = f === 'tan' ? ad : h;
        return { ex: he('Em um triângulo retângulo: o lado oposto ao ângulo α é ' + o + ', o lado adjacente ' + ad + ', a hipotenusa ' + h + '.') + '<br>' + f + ' α = ?', steps: [
          { show: f + ' α = ' + F(he(f === 'cos' ? 'Cateto adjacente' : 'Cateto oposto'), he(f === 'tan' ? 'Cateto adjacente' : 'Hipotenusa')), q: 'O que vai em cima da fração? (medida do lado)', a: nn, hint: f === 'cos' ? 'Para o cosseno, o adjacente vai em cima.' : 'No ' + (f === 'sin' ? 'Seno' : 'Tangente') + ' o oposto vai em cima.' },
          { show: f + ' α = ' + F(nn, he(f === 'tan' ? 'Cateto adjacente' : 'Hipotenusa')), q: 'E o que vai embaixo?', a: dd, hint: f === 'tan' ? 'Para a tangente, o adjacente vai embaixo.' : 'A hipotenusa vai embaixo.' },
          { show: f + ' α = ' + F(nn, dd), q: f + ' α = ? (fração ou decimal)', a: nn / dd, hint: 'Divida, ou deixe como fração.' }], fin: f + ' α = ' + fracVal(nn, dd) };
      }
      if (lv === 2) {
        var ang = R(20, 70), hyp = R(5, 30), kind = pick(['sin', 'cos']), sv = r3(kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG)), side = hyp * (kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG));
        return { ex: he('Hipotenusa ' + hyp + ', ângulo α = ' + ang + '°. Qual é a medida do lado ' + (kind === 'sin' ? 'oposto' : 'adjacente') + '?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
          { show: kind + ' ' + ang + '° = ' + F('x', hyp), q: 'Na calculadora: ' + kind + ' ' + ang + '° ≈ ? (3 casas depois da vírgula)', a: sv, tol: 0.0015, hint: 'A calculadora está no modo de graus (DEG). Aperte ' + kind + ' e depois ' + ang + '.' },
          { show: 'x = ' + hyp + ' · ' + kind + ' ' + ang + '°', q: 'x = ' + hyp + ' × ' + sv + ' ≈ ?', a: r1(side), tol: 0.11, hint: 'Multiplique a hipotenusa pelo resultado e arredonde para uma casa decimal.' }], fin: 'x ≈ ' + r1(side) };
      }
      var op = R(2, 12), adj = R(2, 12), ratio = op / adj, angle = Math.atan(ratio) / DEG;
      return { ex: he('Catetos: oposto a α ' + op + ', adjacente a α ' + adj + '. Qual é a medida do ângulo α?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
        { show: 'tan α = ' + F(op, adj), q: 'tg α = ? (decimal, 3 casas)', a: r3(ratio), tol: 0.0015, hint: op + ' ÷ ' + adj },
        { show: 'α = tan⁻¹(' + r3(ratio) + ')', q: 'α ≈ ? (graus)', a: r1(angle), tol: 0.15, hint: 'Na calculadora: Shift, depois tan, depois o número.' }], fin: 'α ≈ ' + r1(angle) + '°' };
    } });

  T.push({ id: 'gdila', em: '💰', name: 'Crescimento e decaimento (juros)', grade: '', bg: 1, q: ['35371', '35472', '35572'],
    lesson: [
      { m: '1000 ₪, +10% ' + he('Por ano'), t: 'Há mil shekels no banco, e eles crescem dez por cento a cada ano. Quanto haverá depois de três anos?' },
      { m: '1000 × ' + M('1.1') + ' = 1100', t: 'Somar dez por cento é o mesmo que multiplicar por um vírgula um. Os cem por cento que você tinha, mais dez. Depois de um ano: mil e cem.' },
      { m: '1000 × 1.1 × 1.1 × 1.1 = 1000 × 1.1³ = <b class="ok">1331</b>', t: 'E a cada ano você multiplica de novo, porque a porcentagem é calculada sobre o novo valor. Depois de três anos: mil vezes um vírgula um elevado a três, mil trezentos e trinta e um.' },
      { m: 'M = M₀ · q<sup>t</sup>', t: 'Esta é a fórmula: o valor inicial, vezes q elevado ao número de anos. q é o multiplicador.' },
      { m: he('Crescimento') + ' p% → q = 1 + ' + F('p', 100) + '<br>' + he('Decaimento') + ' p% → q = 1 − ' + F('p', 100), t: 'No crescimento, q é maior que um: um mais a porcentagem. No decaimento, como um carro que perde valor, q é menor que um: um menos a porcentagem.' }
    ],
    gen: function (lv) {
      var M0 = pick([100, 200, 500, 1000, 2000, 5000, 10000]), pc = lv === 3 ? pick([10, 15, 20, 25]) : pick([5, 10, 20, 50]), dec = lv === 3, t = lv === 1 ? 1 : R(2, 3);
      var q = dec ? 1 - pc / 100 : 1 + pc / 100, qt = Math.pow(q, t), res = M0 * qt;
      var st = [{ show: 'q = 1 ' + (dec ? '−' : '+') + ' ' + F(pc, 100), q: 'Qual é o multiplicador q?', a: r2(q), hint: dec ? 'Um menos ' + pc / 100 : 'Um mais ' + pc / 100 }];
      if (t > 1) st.push({ show: 'q<sup>' + t + '</sup> = ' + r2(q) + '<sup>' + t + '</sup>', q: r2(q) + ' elevado a ' + t + ' = ?', a: r3(qt), tol: 0.0015, hint: 'Multiplique ' + r2(q) + ' por ele mesmo ' + t + ' vezes. Você pode usar a calculadora.' });
      st.push({ show: 'M = ' + M0 + ' · ' + (t > 1 ? r3(qt) : r2(q)), q: 'Quanto haverá no final? (até 2 casas depois da vírgula)', a: r2(res), tol: M0 * 0.0006 + 0.011, hint: M0 + ' × ' + (t > 1 ? r3(qt) : r2(q)) });
      return { ex: he((dec ? 'Um carro que vale ' + M0 + ' ₪ perde ' + pc + '% do seu valor a cada ano. Quanto ele valerá' : 'Uma quantia de ' + M0 + ' ₪ cresce ' + pc + '% a cada ano. Quanto haverá') + ' depois de ' + (t === 1 ? 'Um ano' : t + ' anos') + '?'), steps: st, fin: r2(res) + ' ₪' };
    } });

  T.push({ id: 'stiya', em: '📉', name: 'Mediana, moda e desvio padrão', grade: '', bg: 1, q: ['35172', '35371', '35471'],
    lesson: [
      { m: '7, 3, 9, 3, 8', t: 'Cinco notas. Vamos aprender três medidas: mediana, moda e desvio padrão.' },
      { m: '3, 3, ' + M('7') + ', 8, 9', t: 'Mediana: ordene do menor para o maior e pegue o valor do meio. Aqui é sete. Se o número de valores for par, tire a média dos dois valores do meio.' },
      { m: he('Moda') + ' = ' + M('3'), t: 'Moda: o valor que aparece mais vezes. O três aparece duas vezes, então ele é a moda.' },
      { m: he('Média 6') + '<br>(−3)², (−3)², 1², 2², 3² → 9 + 9 + 1 + 4 + 9 = 32', t: 'O desvio padrão mede o quanto os valores se espalham em torno da média. Primeiro a média, seis. Depois, para cada valor: a distância até a média, ao quadrado. Some tudo: trinta e dois.' },
      { m: 'σ = √(32 ÷ 5) = √6.4 ≈ <b class="ok">2.53</b>', t: 'Divida pelo número de valores e tire a raiz quadrada. O desvio padrão é cerca de dois vírgula cinquenta e três. Um número pequeno significa que todos estão perto da média.' }
    ],
    gen: function (lv) {
      var i, arr = [];
      if (lv < 3) {
        var n = lv === 1 ? pick([5, 7]) : pick([4, 6]);
        for (i = 0; i < n; i++) arr.push(R(50, 100));
        var srt = arr.slice().sort(function (x, y) { return x - y; });
        if (lv === 1) {
          var mid = (n + 1) / 2;
          return { ex: he('Notas: ' + arr.join(', ') + '. Qual é a mediana?'), steps: [
            { show: srt.join(', '), q: 'Ordene do menor para o maior. Qual é o menor valor?', a: srt[0], hint: 'Procure o menor número.' },
            { show: srt.join(', '), q: 'Há ' + n + ' valores. Em qual posição fica o do meio?', a: mid, hint: '(' + n + ' + 1) ÷ 2' },
            { show: srt.map(function (v, k) { return k === mid - 1 ? M(v) : v; }).join(', '), q: 'Qual é a mediana?', a: srt[mid - 1], hint: 'O valor na posição ' + mid + ' da lista ordenada.' }], fin: he('Mediana ' + srt[mid - 1]) };
        }
        var m1 = srt[n / 2 - 1], m2 = srt[n / 2];
        return { ex: he('Notas: ' + arr.join(', ') + '. Qual é a mediana?'), steps: [
          { show: srt.map(function (v, k) { return k === n / 2 - 1 ? M(v) : v; }).join(', '), q: 'O número de valores é par, então há dois valores do meio. Qual é o primeiro deles?', a: m1, hint: 'O valor na posição ' + n / 2 + ' da lista ordenada.' },
          { show: srt.map(function (v, k) { return k === n / 2 ? M(v) : v; }).join(', '), q: 'E o segundo?', a: m2, hint: 'O valor na posição ' + (n / 2 + 1) + '.' },
          { show: F(m1 + ' + ' + m2, 2), q: 'A mediana é a média deles. Quanto ela vale?', a: (m1 + m2) / 2, hint: 'Some os dois e divida por dois.' }], fin: he('Mediana ' + (m1 + m2) / 2) };
      }
      var mu = R(5, 15), devs = pick([[-2, 0, 2], [-3, 1, 2], [-1, -1, 2], [-4, 1, 3], [-2, -1, 3], [-3, -1, 1, 3], [-2, -2, 1, 3], [-4, 0, 1, 3], [-1, -1, 1, 1]]);
      arr = devs.map(function (dv) { return mu + dv; }).sort(function () { return Math.random() - .5; });
      var ss = devs.reduce(function (s0, dv) { return s0 + dv * dv; }, 0), N = arr.length, sd = Math.sqrt(ss / N);
      return { ex: he('Dados: ' + arr.join(', ') + '. Qual é o desvio padrão? (2 casas depois da vírgula)'), steps: [
        { show: F(arr.join(' + '), N), q: 'Primeiro a média. Quanto ela vale?', a: mu, hint: 'Some tudo e divida por ' + N + '.' },
        { show: arr.map(function (v) { return '(' + v + ' − ' + mu + ')²'; }).join(' + '), q: 'Some as distâncias ao quadrado até a média. O que você obtém?', a: ss, hint: arr.map(function (v) { return p(v - mu) + '² = ' + (v - mu) * (v - mu); }).join(', ') },
        { show: F(ss, N), q: 'Divida pelo número de valores (' + N + '). Quanto dá? (Esta é a variância)', a: r3(ss / N), tol: 0.006, hint: ss + ' ÷ ' + N },
        { show: 'σ = √' + r3(ss / N), q: 'Tire a raiz quadrada. σ ≈ ?', a: r2(sd), tol: 0.011, hint: 'Na calculadora: √' + r3(ss / N) }], fin: 'σ ≈ ' + r2(sd) };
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

  T.push({ id: 'nigzeret', em: '🧭', name: 'Derivada de um polinômio', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'A derivada mede o quão íngreme o gráfico está em cada ponto: a inclinação do gráfico ali. Se a derivada é positiva, o gráfico sobe. Se é negativa, ele desce.' },
      { m: '(x<sup>' + M('n') + '</sup>)′ = ' + M('n') + '·x<sup>n − 1</sup>', t: 'A regra principal: o expoente desce e multiplica, e o próprio expoente diminui em uma unidade.' },
      { m: '(x³)′ = 3x² &nbsp; (5x²)′ = 10x &nbsp; (7x)′ = 7 &nbsp; (4)′ = 0', t: 'x ao cubo dá três x ao quadrado. Cinco x ao quadrado dá dez x. Sete x dá sete. E um número sozinho dá zero, porque uma reta plana não sobe nem desce.' },
      { m: 'f(x) = 3x² + 5x − 7<br>f′(x) = <b class="ok">6x + 5</b>', t: 'Em um polinômio você deriva cada termo separadamente. Três x ao quadrado dá seis x, cinco x dá cinco, e menos sete desaparece.' },
      { m: 'f′(2) = 6·2 + 5 = <b class="ok">17</b>', t: 'E se você quer a inclinação em um ponto específico, substitua o valor na derivada. No ponto em que x é dois, a inclinação é dezessete.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-9, 9), n = R(2, 6);
        return { ex: 'f(x) = ' + poly([a].concat(new Array(n).fill(0))) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([a].concat(new Array(n).fill(0))) + ')′ = ' + M(n + '·' + p(a)) + 'x<sup>' + (n - 1) + '</sup>', q: 'O expoente desce e multiplica. Qual é o novo coeficiente?', a: a * n, hint: n + ' × ' + p(a) },
          { show: num(a * n) + 'x<sup>' + M(n + ' − 1') + '</sup>', q: 'E qual é o novo expoente?', a: n - 1, hint: 'O expoente diminui em uma unidade.' }], fin: "f′(x) = " + poly([a * n].concat(new Array(n - 1).fill(0))) };
      }
      if (lv === 2) {
        var A = nz(-6, 6), B = nz(-9, 9), C = R(-9, 9);
        return { ex: 'f(x) = ' + poly([A, B, C]) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([A, 0, 0]) + ')′', q: 'Derivada de ' + poly([A, 0, 0]) + ': qual é o coeficiente de x?', a: 2 * A, hint: '2 × ' + p(A) },
          { show: '(' + poly([B, 0]) + ')′', q: 'Derivada de ' + poly([B, 0]) + ' = ?', a: B, hint: 'x elevado a um: só sobra o coeficiente.' }], fin: "f′(x) = " + poly([2 * A, B]) };
      }
      var a3 = nz(-3, 4), b2 = R(-6, 6), c1 = R(-9, 9), d0 = R(-9, 9), x0 = nz(-3, 3), cs = [a3, b2, c1, d0], der = [3 * a3, 2 * b2, c1];
      return { ex: 'f(x) = ' + poly(cs) + '<br>f′(' + num(x0) + ') = ?', steps: [
        { show: "f′(x) = " + M('?') + 'x² + ...', q: 'Qual é o coeficiente de x² na derivada?', a: 3 * a3, hint: '3 × ' + p(a3) },
        { show: "f′(x) = " + num(3 * a3) + 'x² ' + M('+ ?x') + ' + ...', q: 'Qual é o coeficiente de x na derivada?', a: 2 * b2, hint: '2 × ' + p(b2) },
        { show: "f′(x) = " + poly([3 * a3, 2 * b2, 0]) + M(' + ?'), q: 'E o termo independente na derivada?', a: c1, hint: 'A derivada de ' + poly([c1, 0]) + ' é o seu coeficiente. O número ' + num(d0) + ' desaparece.' },
        { show: "f′(" + num(x0) + ') = ' + num(3 * a3) + '·' + p(x0) + '² + ' + p(2 * b2) + '·' + p(x0) + ' + ' + p(c1), q: 'Substitua x = ' + num(x0) + '. f′(' + num(x0) + ') = ?', a: pv(der, x0), hint: p(x0) + '² = ' + x0 * x0 }], fin: "f′(" + num(x0) + ') = ' + num(pv(der, x0)) };
    } });

  T.push({ id: 'mashik', em: '↗️', name: 'Equação da reta tangente', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² &nbsp; x = 3', t: 'A tangente é uma reta que toca o gráfico em um ponto, seguindo na mesma direção. Vamos encontrar a tangente ao gráfico de x ao quadrado no ponto em que x é três.' },
      { m: 'y = f(3) = 9 → (3, 9)', t: 'Passo um: o ponto. Substitua três na função e você obtém nove. O ponto de tangência é três, nove.' },
      { m: 'm = f′(3) = 2·3 = ' + M('6'), t: 'Passo dois: a inclinação. A inclinação da tangente é a derivada no ponto. A derivada é dois x, e em três ela vale seis.' },
      { m: 'y = 6x + n<br>9 = 6·3 + n → n = <b class="ok">−9</b>', t: 'Passo três: a equação da reta. y igual a seis x mais n. Substitua o ponto: nove igual a dezoito mais n, então n é menos nove.' },
      { m: 'y = <b class="ok">6x − 9</b>', t: 'A equação da tangente: y igual a seis x menos nove. Sempre os mesmos três passos: ponto, inclinação, equação.' }
    ],
    gen: function (lv) {
      var cs = lv === 3 ? [nz(-2, 2), 0, R(-6, 6), R(-6, 6)] : [lv === 1 ? 1 : nz(-3, 3), R(-8, 8), R(-9, 9)];
      var der = cs.slice(0, -1).map(function (c, i) { return c * (cs.length - 1 - i); }), x0 = nz(-3, 3), y0 = pv(cs, x0), m = pv(der, x0), n = y0 - m * x0;
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he('A equação da tangente em ') + 'x = ' + num(x0), steps: [
        { show: 'f(' + num(x0) + ') = ?', q: 'O ponto: quanto vale y quando x = ' + num(x0) + '?', a: y0, hint: 'Substitua ' + num(x0) + ' na função.' },
        { show: "f′(x) = " + poly(der), q: 'A inclinação: f′(' + num(x0) + ') = ?', a: m, hint: 'A derivada é ' + poly(der).replace(/<[^>]+>/g, '') + '. Substitua ' + num(x0) + '.' },
        { show: num(y0) + ' = ' + num(m) + '·' + p(x0) + ' + ' + M('n'), q: 'Substitua o ponto na equação da reta. n = ?', a: n, hint: 'n = ' + num(y0) + ' − ' + p(m * x0) }], fin: 'y = ' + lin(m, n) };
    } });

  T.push({ id: 'kitzon', em: '⛰️', name: 'Pontos extremos', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: he('Em um ponto extremo a inclinação é 0') + '<br>f′(x) = 0', t: 'No topo de uma montanha, ou no fundo de um vale, o gráfico fica plano por um instante: a inclinação é zero. Então procuramos onde a derivada é igual a zero.' },
      { m: 'f(x) = x³ − 3x<br>f′(x) = 3x² − 3', t: 'Exemplo: x ao cubo menos três x. A derivada: três x ao quadrado menos três.' },
      { m: '3x² − 3 = 0 → x = ' + M('1') + ', ' + M('−1'), t: 'Igualando a zero: x ao quadrado é igual a um. x é igual a um ou menos um.' },
      { m: 'f(1) = −2 &nbsp; f(−1) = 2', t: 'Substitua na função original para achar a altura. Em um: menos dois. Em menos um: dois.' },
      { m: '(−1, 2) ' + he('Máximo') + ' &nbsp; (1, −2) ' + he('Mínimo'), t: 'E como saber qual é pico e qual é vale? Verifique o sinal da derivada dos dois lados, ou lembre: em um polinômio de terceiro grau com coeficiente positivo, o ponto da esquerda é máximo e o da direita é mínimo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-3, 3), xv = nz(-5, 5), b = -2 * a * xv, c = R(-9, 9);
        return { ex: 'f(x) = ' + poly([a, b, c]) + '<br>' + he('Qual é o ponto extremo?'), steps: [
          { show: "f′(x) = " + M('?') + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b), q: 'Derive. Qual é o coeficiente de x na derivada?', a: 2 * a, hint: '2 × ' + p(a) },
          { show: poly([2 * a, b]) + ' = 0', q: 'Iguale a zero. x = ?', a: xv, hint: 'Passe ' + num(b) + ' para o outro lado e divida por ' + num(2 * a) + '.' },
          { show: 'f(' + num(xv) + ') = ?', q: 'Substitua na função. y = ?', a: pv([a, b, c], xv), hint: 'Substitua ' + num(xv) + ' em f, não na derivada.' }], fin: '(' + num(xv) + ', ' + num(pv([a, b, c], xv)) + ') ' + he(a > 0 ? 'Mínimo' : 'Máximo') };
      }
      var u, v; do { u = R(-4, 4); v = R(-4, 4); } while (u === v || (u + v) % 2);
      var big = Math.max(u, v), small = Math.min(u, v), P = -3 * (u + v) / 2, Q = 3 * u * v, r = R(-9, 9), cs = [1, P, Q, r];
      var st = [
        { show: "f′(x) = 3x² " + M('+ ?x') + ' + ...', q: 'Derive. Qual é o coeficiente de x na derivada?', a: 2 * P, hint: '2 × ' + p(P) },
        { show: "f′(x) = " + poly([3, 2 * P, Q]) + ' = 0', q: 'Iguale a zero. Qual é a solução maior?', a: big, hint: 'Você pode dividir tudo por 3 e depois usar a fórmula de Bhaskara.' },
        { show: poly([3, 2 * P, Q]) + ' = 0', q: 'E qual é a solução menor?', a: small, hint: 'A segunda solução da mesma equação.' }];
      if (lv === 3) st.push({ show: 'f(' + num(big) + ') = ?', q: 'O ponto da direita é um mínimo. Qual é o seu y?', a: pv(cs, big), hint: 'Substitua ' + num(big) + ' na função original.' });
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he(lv === 2 ? 'Onde a derivada é igual a zero?' : 'Qual é o ponto de mínimo?'), steps: st, fin: lv === 2 ? 'x = ' + num(small) + ', ' + num(big) : '(' + num(big) + ', ' + num(pv(cs, big)) + ') ' + he('Mínimo') };
    } });

  T.push({ id: 'integral', em: '∫', name: 'Integrais e área sob um gráfico', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: '∫ ' + he('= o inverso da derivação'), t: 'Uma integral é o caminho de volta a partir da derivada: procuramos uma função cuja derivada seja a que nos foi dada.' },
      { m: '∫x<sup>n</sup> dx = ' + F('x<sup>' + M('n + 1') + '</sup>', M('n + 1')) + ' + C', t: 'A regra: o expoente sobe em uma unidade, e dividimos pelo novo expoente. No final somamos uma constante, C.' },
      { m: '∫6x² dx = 6·' + F('x³', 3) + ' = <b class="ok">2x³</b> + C', t: 'Por exemplo, seis x ao quadrado: x ao cubo dividido por três, vezes seis, dois x ao cubo. E conferimos: a derivada de dois x ao cubo realmente é seis x ao quadrado.' },
      { m: '∫<sub>1</sub><sup>3</sup> 2x dx = [x²]<sub>1</sub><sup>3</sup> = 9 − 1 = <b class="ok">8</b>', t: 'Uma integral definida, entre dois limites, dá a área sob o gráfico. Substitua o limite superior e subtraia o inferior. Nove menos um, oito.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var n = R(1, 4), k = nz(-4, 5), a = k * (n + 1);
        return { ex: '∫ ' + poly([a].concat(new Array(n).fill(0))) + ' dx', steps: [
          { show: F('x<sup>' + M(n + ' + 1') + '</sup>', n + 1), q: 'Qual é o novo expoente?', a: n + 1, hint: 'O expoente sobe em uma unidade.' },
          { show: num(a) + '·' + F('x<sup>' + (n + 1) + '</sup>', M(n + 1)), q: 'Qual é o coeficiente? (' + num(a) + ' ÷ ' + (n + 1) + ')', a: k, hint: 'Divida ' + num(a) + ' pelo novo expoente.' }], fin: poly([k].concat(new Array(n + 1).fill(0))) + ' + C' };
      }
      if (lv === 2) {
        var pp = 2 * nz(-3, 4), qq = R(-5, 9), b = R(1, 6), F2 = function (x) { return pp / 2 * x * x + qq * x; };
        return { ex: '∫<sub>0</sub><sup>' + b + '</sup> (' + lin(pp, qq) + ') dx', steps: [
          { show: 'F(x) = ' + M('?') + 'x² ' + (qq < 0 ? '− ' : '+ ') + Math.abs(qq) + 'x', q: 'A primitiva: qual é o coeficiente de x²?', a: pp / 2, hint: num(pp) + 'x → ' + num(pp) + '·x²/2' },
          { show: 'F(' + b + ') − F(0)', q: 'F(' + b + ') = ?', a: F2(b), hint: 'Substitua ' + b + ' em ' + poly([pp / 2, qq, 0]).replace(/<[^>]+>/g, '') + '. E F(0) = 0.' }], fin: num(F2(b)) };
      }
      var c = R(-3, 6), lo = R(0, 2), hi = lo + R(1, 3), F3 = function (x) { return x * x * x + c * x; };
      return { ex: '∫<sub>' + lo + '</sub><sup>' + hi + '</sup> (' + poly([3, 0, c]) + ') dx', steps: [
        { show: 'F(x) = x³ ' + (c < 0 ? '− ' : '+ ') + M(Math.abs(c) + 'x'), q: 'A primitiva de ' + num(c) + ' é ?·x. Qual é o coeficiente?', a: c, hint: 'Um número sozinho vira o número vezes x.' },
        { show: 'F(' + hi + ') = ' + hi + '³ + ' + p(c) + '·' + hi, q: 'F(' + hi + ') = ?', a: F3(hi), hint: hi + '³ = ' + hi * hi * hi },
        { show: 'F(' + lo + ') = ' + lo + '³ + ' + p(c) + '·' + lo, q: 'F(' + lo + ') = ?', a: F3(lo), hint: lo + '³ = ' + lo * lo * lo },
        { show: F3(hi) + ' − ' + p(F3(lo)), q: 'A integral = ?', a: F3(hi) - F3(lo), hint: 'Superior menos inferior.' }], fin: num(F3(hi) - F3(lo)) };
    } });

  T.push({ id: 'maagal', em: '⭕', name: 'Equação do círculo', grade: '', bg: 1, q: ['35471', '35571', '35572'],
    lesson: [
      { m: '(x − ' + M('a') + ')² + (y − ' + M('b') + ')² = ' + M('R') + '²', t: 'Um círculo é o conjunto de todos os pontos à mesma distância do centro. O centro é a, b, e a distância é o raio R.' },
      { m: '(x − 3)² + (y + 2)² = 25<br>' + he('Centro') + ' (3, −2) &nbsp; R = 5', t: 'Preste atenção nos sinais: x menos três significa que o centro está em três. y mais dois significa que o centro está em menos dois. E vinte e cinco é o raio ao quadrado, então o raio é cinco.' },
      { m: '(x − a)² + (y − b)² = R² ' + he('= Pitágoras'), t: 'A equação é, na verdade, a fórmula da distância: cada ponto do círculo está exatamente a R do centro.' },
      { m: 'x² + y² − 6x + 4y − 12 = 0<br>a = ' + F('6', 2) + ' = 3 &nbsp; b = ' + F('−4', 2) + ' = −2', t: 'E às vezes a equação está desenvolvida. Então o centro é metade do coeficiente de x, com o sinal oposto, e metade do coeficiente de y, com o sinal oposto.' },
      { m: 'R² = 3² + (−2)² + 12 = <b class="ok">25</b>', t: 'E o raio ao quadrado: a ao quadrado mais b ao quadrado, menos o termo constante. Aqui é menos menos doze, o que dá mais doze. Vinte e cinco.' }
    ],
    gen: function (lv) {
      var a = R(-6, 6), b = R(-6, 6), Rr = R(2, 9), sq = function (v, c) { return c === 0 ? v + '²' : '(' + v + (c > 0 ? ' − ' + c : ' + ' + (-c)) + ')²'; };
      if (lv === 1) return { ex: sq('x', a) + ' + ' + sq('y', b) + ' = ' + Rr * Rr + '<br>' + he('Quais são o centro e o raio?'), steps: [
        { show: M(sq('x', a)), q: 'O x do centro?', a: a, hint: 'O sinal oposto do que está escrito nos parênteses.' },
        { show: M(sq('y', b)), q: 'O y do centro?', a: b, hint: 'O sinal oposto do que está escrito nos parênteses.' },
        { show: 'R² = ' + Rr * Rr, q: 'O raio R = ?', a: Rr, hint: 'Raiz quadrada de ' + Rr * Rr + '.' }], fin: he('Centro') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
      if (lv === 2) {
        var px = a + R(-6, 6), py = b + R(-6, 6); if (px === a && py === b) px++;
        var R2 = (px - a) * (px - a) + (py - b) * (py - b);
        return { ex: he('Centro do círculo') + ' (' + num(a) + ', ' + num(b) + ') ' + he('e ele passa pelo ponto') + ' (' + num(px) + ', ' + num(py) + ').<br>' + he('Qual é a equação do círculo?'), steps: [
          { show: M('(' + num(px) + ' − ' + p(a) + ')²'), q: '(' + num(px) + ' − ' + p(a) + ')² = ?', a: (px - a) * (px - a), hint: 'A diferença elevada ao quadrado.' },
          { show: M('(' + num(py) + ' − ' + p(b) + ')²'), q: '(' + num(py) + ' − ' + p(b) + ')² = ?', a: (py - b) * (py - b), hint: 'A diferença elevada ao quadrado.' },
          { show: 'R² = ' + (px - a) * (px - a) + ' + ' + (py - b) * (py - b), q: 'R² = ?', a: R2, hint: 'Some-os.' }], fin: sq('x', a) + ' + ' + sq('y', b) + ' = ' + R2 };
      }
      var D = -2 * a, E = -2 * b, Fc = a * a + b * b - Rr * Rr;
      var eq = 'x² + y²' + (D ? (D < 0 ? ' − ' : ' + ') + Math.abs(D) + 'x' : '') + (E ? (E < 0 ? ' − ' : ' + ') + Math.abs(E) + 'y' : '') + (Fc ? (Fc < 0 ? ' − ' : ' + ') + Math.abs(Fc) : '') + ' = 0';
      return { ex: eq + '<br>' + he('Quais são o centro e o raio?'), steps: [
        { show: 'a = ' + F(num(-D), 2), q: 'O x do centro: metade do coeficiente de x, com o sinal oposto. a = ?', a: a, hint: num(D) + ' ÷ (−2)' },
        { show: 'b = ' + F(num(-E), 2), q: 'O y do centro. b = ?', a: b, hint: num(E) + ' ÷ (−2)' },
        { show: 'R² = ' + p(a) + '² + ' + p(b) + '² − ' + p(Fc), q: 'R² = ?', a: Rr * Rr, hint: 'a² + b² menos o termo constante.' },
        { show: 'R = √' + Rr * Rr, q: 'R = ?', a: Rr, hint: 'Raiz quadrada.' }], fin: he('Centro') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
    } });

  var NSEG = [34.13, 13.59, 2.14, 0.13];
  function nArea(z1, z2) { // אחוז בין שני ערכי z שלמים (‎-4 = מינוס אינסוף, 4 = אינסוף)
    var s = 0;
    for (var k = -4; k < 4; k++) { if (k >= z1 && k + 1 <= z2) s += NSEG[k >= 0 ? k : -k - 1]; }
    return Math.round(s * 100) / 100;
  }
  T.push({ id: 'normalit', em: '🔔', name: 'Distribuição normal', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: '<svg viewBox="0 0 240 110" class="mx-svg" aria-hidden="true"><path d="M10 100 C60 100 80 10 120 10 C160 10 180 100 230 100" fill="rgba(220,183,105,.15)" stroke="#dcb769" stroke-width="2.5"/><line x1="120" y1="10" x2="120" y2="100" stroke="#86c5e6" stroke-dasharray="3 3"/><text x="112" y="108" fill="#a1abc2" font-size="9">μ</text></svg>', t: 'Muitas coisas na natureza se distribuem como um sino: alturas, notas, pesos. A maioria das pessoas fica perto da média, e poucas ficam longe dela.' },
      { m: 'μ = 170 &nbsp; σ = 10', t: 'Uma curva em sino tem dois números: a média, mu, que é o centro, e o desvio padrão, sigma, que determina sua largura.' },
      { m: 'Z = ' + F('x − μ', 'σ') + ' = ' + F('190 − 170', 10) + ' = <b class="ok">2</b>', t: 'O escore padrão, Z, mostra quantos desvios padrão um valor está da média. Cento e noventa é dois desvios padrão acima da média.' },
      { m: '34.13% · 13.59% · 2.14% · 0.13%', t: 'E em cada lado do sino: entre a média e um desvio padrão há cerca de trinta e quatro por cento. Entre um e dois, treze e meio por cento. Entre dois e três, dois por cento. E além de três, quase nada.' },
      { m: 'P(x > 190) = 2.14 + 0.13 = <b class="ok">2.27%</b>', t: 'Então, a porcentagem de pessoas mais altas que cento e noventa são as duas faixas mais externas, dois vírgula vinte e sete por cento. A prova inclui um gráfico com essas porcentagens.' }
    ],
    gen: function (lv) {
      var mu = pick([50, 60, 70, 100, 150, 170, 500]), sg = pick([2, 4, 5, 8, 10, 15, 20]), k1 = nz(-3, 3), x1 = mu + k1 * sg;
      if (lv === 1) return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Qual é o escore padrão de') + ' ' + x1 + '?', steps: [
        { show: M(x1 + ' − ' + mu), q: 'Quão longe da média? ' + x1 + ' − ' + mu + ' = ?', a: x1 - mu, hint: 'O valor menos a média.' },
        { show: 'Z = ' + F(num(x1 - mu), sg), q: 'Z = ?', a: k1, hint: 'Divida pelo desvio padrão.' }], fin: 'Z = ' + num(k1) };
      if (lv === 2) {
        var up = Math.random() < .5, pct = up ? nArea(k1, 4) : nArea(-4, k1);
        return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Qual porcentagem dos valores são ' + (up ? 'maiores que ' : 'menores que ') + x1 + '?'), steps: [
          { show: 'Z = ' + F(x1 + ' − ' + mu, sg), q: 'Z = ?', a: k1, hint: '(' + x1 + ' − ' + mu + ') ÷ ' + sg },
          { show: 'P(Z ' + (up ? '>' : '<') + ' ' + num(k1) + ')', q: 'Some as porcentagens das faixas relevantes. Qual porcentagem?', a: pct, tol: 0.011, hint: 'As faixas a partir da média: 34,13, 13,59, 2,14, 0,13. Cada lado soma 50%.' }], fin: pct + '%' };
      }
      var k2; do { k2 = R(-3, 3); } while (k2 === k1); var lo = Math.min(k1, k2), hi = Math.max(k1, k2), xl = mu + lo * sg, xh = mu + hi * sg, pc = nArea(lo, hi), N = pick([200, 500, 1000]);
      return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('De ' + N + ', quantos têm um valor entre ' + xl + ' Para ' + xh + '?'), steps: [
        { show: 'Z₁ = ' + F(xl + ' − ' + mu, sg), q: 'Z de ' + xl + ' = ?', a: lo, hint: '(' + xl + ' − ' + mu + ') ÷ ' + sg },
        { show: 'Z₂ = ' + F(xh + ' − ' + mu, sg), q: 'Z de ' + xh + ' = ?', a: hi, hint: '(' + xh + ' − ' + mu + ') ÷ ' + sg },
        { show: 'P(' + num(lo) + ' < Z < ' + num(hi) + ')', q: 'Qual porcentagem está entre os dois valores?', a: pc, tol: 0.011, hint: 'Some as faixas entre ' + num(lo) + ' Para ' + num(hi) + ': 34,13 ao lado do centro, depois 13,59, 2,14.' },
        { show: N + ' × ' + pc + '%', q: 'Aproximadamente quantas pessoas são?', a: Math.round(N * pc / 100), tol: 1.01, hint: N + ' × ' + pc + ' ÷ 100, depois arredonde.' }], fin: '≈ ' + Math.round(N * pc / 100) };
    } });

  T.push({ id: 'handasit', em: '✖', name: 'Progressão geométrica', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 6, 12, 24, ...', t: 'Em uma progressão geométrica você multiplica sempre pelo mesmo número. Aqui você multiplica por dois.' },
      { m: 'a₁ = 3 &nbsp; q = ' + M('2'), t: 'O número pelo qual você multiplica é chamado q, a razão. Você o encontra dividindo um termo pelo anterior.' },
      { m: 'a<sub>n</sub> = a₁ · q<sup>' + M('n − 1') + '</sup>', t: 'O n-ésimo termo: o primeiro termo vezes q elevado a n menos um. Como em uma progressão aritmética, há n menos um passos.' },
      { m: 'a₆ = 3 · 2⁵ = 3 · 32 = <b class="ok">96</b>', t: 'O sexto termo: três vezes dois elevado a cinco, trinta e dois. Noventa e seis.' },
      { m: 'S<sub>n</sub> = ' + F('a₁(q<sup>n</sup> − 1)', 'q − 1'), t: 'E a fórmula da soma: o primeiro termo vezes q elevado a n menos um, dividido por q menos um.' }
    ],
    gen: function (lv) {
      var a1 = nz(-5, 6), q = pick([2, 3, -2, 2, 3]), n = R(3, q === 3 || q === -3 ? 5 : 7), qn1 = Math.pow(q, n - 1);
      if (lv === 1) return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' · ' + p(q) + '<sup>' + M(n + ' − 1') + '</sup>', q: 'Qual é o expoente? ' + n + ' − 1 = ?', a: n - 1, hint: 'O número do termo menos um.' },
        { show: p(q) + '<sup>' + (n - 1) + '</sup>', q: p(q) + ' elevado a ' + (n - 1) + ' = ?', a: qn1, hint: q < 0 ? 'Um expoente par dá resultado positivo, um ímpar dá resultado negativo.' : 'Multiplique ' + q + ' em si.' },
        { show: num(a1) + ' · ' + p(qn1), q: 'a' + n + ' = ?', a: a1 * qn1, hint: 'Multiplicação.' }], fin: 'a<sub>' + n + '</sub> = ' + num(a1 * qn1) };
      if (lv === 2) {
        var k = R(3, 4), ak = a1 * Math.pow(q, k - 1);
        return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + k + '</sub> = ' + num(ak) + '<br>' + he('Qual é a razão q?'), steps: [
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + F(num(ak), num(a1)), q: 'q elevado a ' + (k - 1) + ' = ?', a: Math.pow(q, k - 1), hint: num(ak) + ' ÷ ' + p(a1) },
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + num(Math.pow(q, k - 1)), q: 'q = ?' + (k - 1 === 2 ? ' (se houver duas opções, digite a positiva)' : ''), a: k - 1 === 2 ? Math.abs(q) : q, hint: 'Qual número elevado a ' + (k - 1) + ' dá ' + num(Math.pow(q, k - 1)) + '?' }], fin: 'q = ' + num(k - 1 === 2 ? Math.abs(q) : q) };
      }
      var qn = Math.pow(q, n), S = a1 * (qn - 1) / (q - 1);
      return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>' + he('Soma ' + n + ' termos?'), steps: [
        { show: p(q) + '<sup>' + n + '</sup>', q: p(q) + ' elevado a ' + n + ' = ?', a: qn, hint: 'Multiplique ' + p(q) + ' por ele mesmo ' + n + ' vezes.' },
        { show: 'S = ' + F(num(a1) + '·(' + M(num(qn) + ' − 1') + ')', p(q) + ' − 1'), q: num(qn) + ' − 1 = ?', a: qn - 1, hint: 'Subtração.' },
        { show: 'S = ' + F(num(a1 * (qn - 1)), num(q - 1)), q: 'S = ?', a: S, hint: num(a1) + ' × ' + p(qn - 1) + ' ÷ ' + p(q - 1) }], fin: 'S = ' + num(S) };
    } });

  T.push({ id: 'sinusim', em: '🔺', name: 'Lei dos senos, lei dos cossenos e área do triângulo', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'S = ½ · a · b · sin γ', t: 'A área de qualquer triângulo, não só de um triângulo retângulo: metade, vezes dois lados, vezes o seno do ângulo entre eles.' },
      { m: '½ · 6 · 8 · sin 30° = ½ · 48 · 0.5 = <b class="ok">12</b>', t: 'Por exemplo, lados seis e oito com um ângulo de trinta graus entre eles. O seno de trinta é metade. A área: doze.' },
      { m: 'c² = a² + b² − 2ab·cos γ', t: 'A lei dos cossenos encontra um terceiro lado quando você conhece dois lados e o ângulo entre eles. É Pitágoras com uma correção: menos dois a b cosseno gama.' },
      { m: F('a', 'sin α') + ' = ' + F('b', 'sin β') + ' = 2R', t: 'E a lei dos senos: cada lado dividido pelo seno do ângulo oposto a ele é sempre o mesmo número. É assim que você encontra um lado se conhece dois ângulos e um lado.' },
      { m: 'b = ' + F('a · sin β', 'sin α'), t: 'Rearranjando: b é igual a a vezes seno beta, dividido por seno alfa. Calculadora em modo de graus.' }
    ],
    gen: function (lv) {
      var a = R(4, 15), b = R(4, 15), g = R(25, 140);
      if (lv === 1) {
        var sg = r3(sinD(g)), area = 0.5 * a * b * sinD(g);
        return { ex: he('Lados ' + a + ' e ' + b + ', e o ângulo entre eles ' + g + '°. Qual é a área do triângulo?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
          { show: 'sin ' + g + '°', q: 'Na calculadora: sen ' + g + '° ≈ ? (3 dígitos)', a: sg, tol: 0.0015, hint: 'Modo de graus (DEG).' },
          { show: '½ · ' + a + ' · ' + b + ' · ' + sg, q: 'A área ≈ ?', a: r1(area), tol: 0.11, hint: a + ' × ' + b + ' ÷ 2 × ' + sg }], fin: 'S ≈ ' + r1(area) };
      }
      if (lv === 2) {
        var cg = r3(cosD(g)), c2 = a * a + b * b - 2 * a * b * cosD(g);
        return { ex: he('Lados ' + a + ' e ' + b + ', e o ângulo entre eles ' + g + '°. Qual é o comprimento do terceiro lado?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
          { show: M(a + '² + ' + b + '²'), q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '2·' + a + '·' + b + '·cos ' + g + '°', q: '2 × ' + a + ' × ' + b + ' × cos ' + g + '° ≈ ? (um dígito)', a: r1(2 * a * b * cosD(g)), tol: Math.max(0.15, a * b * 0.003), hint: 'cos ' + g + '° ≈ ' + cg + '. Se o ângulo for maior que 90°, você obtém um número negativo.' },
          { show: 'c = √(' + (a * a + b * b) + ' − ' + p(r1(2 * a * b * cosD(g))) + ')', q: 'c ≈ ?', a: r1(Math.sqrt(c2)), tol: 0.15, hint: 'Subtraia, depois tire a raiz quadrada.' }], fin: 'c ≈ ' + r1(Math.sqrt(c2)) };
      }
      var al = R(30, 80), be = R(30, 150 - al), sa = r3(sinD(al)), sb = r3(sinD(be)), bb = a * sinD(be) / sinD(al);
      return { ex: he('Em um triângulo: a = ' + a + ', α = ' + al + '°, β = ' + be + '°. Qual é o comprimento de b?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
        { show: 'sin ' + al + '°', q: 'sin ' + al + '° ≈ ? (3 dígitos)', a: sa, tol: 0.0015, hint: 'Na calculadora, modo de graus.' },
        { show: 'sin ' + be + '°', q: 'sin ' + be + '° ≈ ? (3 dígitos)', a: sb, tol: 0.0015, hint: 'Na calculadora.' },
        { show: 'b = ' + F(a + ' · ' + sb, sa), q: 'b ≈ ?', a: r1(bb), tol: 0.11, hint: a + ' × ' + sb + ' ÷ ' + sa }], fin: 'b ≈ ' + r1(bb) };
    } });

  // ---------- סבב 6: השלמות ל-4 יח"ל ----------
  T.push({ id: 'tnua', em: '🚗', name: 'Problemas de movimento e trabalho', grade: '', bg: 1, q: ['35172'],
    lesson: [
      { m: 'd = v · t', t: 'Problemas de movimento têm uma única fórmula: distância é igual a velocidade vezes tempo. Se falta um dos três, você o encontra a partir dos outros dois.' },
      { m: '240 ' + he('km') + ' ÷ 80 ' + he('km/h') + ' = <b class="ok">3</b> ' + he('Horas'), t: 'Duzentos e quarenta quilômetros a uma velocidade de oitenta: o tempo é distância dividida por velocidade, três horas.' },
      { m: '🚗 → ← 🚙<br>v₁ + v₂', t: 'Dois carros dirigindo um em direção ao outro: a distância entre eles diminui pela soma de suas velocidades. Então você divide a distância pela soma.' },
      { m: '🚗 → 🚙 →<br>v₁ − v₂', t: 'E se um estiver alcançando o outro na mesma direção, a distância diminui pela diferença de suas velocidades.' },
      { m: he('Trabalho: ') + F(1, 3) + ' + ' + F(1, 6) + ' = ' + F(1, 2) + ' → <b class="ok">2</b> ' + he('Horas'), t: 'Em problemas de trabalho, você calcula quanto é feito em uma hora. Quem termina em três horas faz um terço por hora. Quem termina em seis faz um sexto. Juntos fazem metade por hora, então terminarão em duas horas.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var v = pick([40, 50, 60, 80, 90, 100]), t = R(2, 6), d = v * t, dv = pick([10, 20]), t2 = d / (v + dv);
        if (Math.abs(t2 * 2 - Math.round(t2 * 2)) > 1e-9) return this.gen(1);
        return { ex: he('Um carro dirigiu ' + d + ' km a ' + v + ' km/h. Quanto tempo dirigiu? E quanto tempo teria dirigido a uma velocidade maior em ' + dv + ' km/h?'), steps: [
          { show: 't = ' + F(d, v), q: 'O tempo em horas = ?', a: t, hint: 'Distância dividida pela velocidade.' },
          { show: 'v = ' + v + ' + ' + dv, q: 'Qual é a nova velocidade?', a: v + dv, hint: 'Adição.' },
          { show: 't = ' + F(d, v + dv), q: 'O novo tempo em horas = ? (metades são aceitas, ex.: 2,5)', a: t2, hint: d + ' ÷ ' + (v + dv) }], fin: t + ' → ' + t2 + ' ' + he('Horas') };
      }
      if (lv === 2) {
        var v1 = pick([40, 50, 60, 70, 80]), v2 = pick([30, 40, 50, 60, 90]), tt = pick([1.5, 2, 2.5, 3, 4]), D = (v1 + v2) * tt;
        return { ex: he('Dois carros saem um em direção ao outro de duas cidades ' + D + ' km de distância, a velocidades de ' + v1 + ' e ' + v2 + ' km/h. Quando vão se encontrar, e quantos km o primeiro percorreu?'), steps: [
          { show: v1 + ' + ' + v2, q: 'Em quanto a distância entre eles diminui a cada hora?', a: v1 + v2, hint: 'Dirigindo um em direção ao outro: some as velocidades.' },
          { show: 't = ' + F(D, v1 + v2), q: 'Depois de quantas horas vão se encontrar?', a: tt, hint: D + ' ÷ ' + (v1 + v2) },
          { show: v1 + ' · ' + tt, q: 'Quantos km o primeiro percorreu?', a: v1 * tt, hint: 'Velocidade vezes tempo.' }], fin: tt + ' ' + he('Horas') + ' · ' + v1 * tt + ' ' + he('km') };
      }
      var pr = pick([[3, 6], [4, 12], [6, 12], [2, 6], [4, 4], [10, 15], [12, 6], [20, 30], [6, 3], [5, 20], [12, 4]]), A = pr[0], B = pr[1], tot = A * B / (A + B), g = gcd(A + B, A * B);
      return { ex: he('O trabalhador A termina um serviço em ' + A + ' horas, e o trabalhador B em ' + B + ' horas. Quantas horas levarão juntos?'), steps: [
        { show: F(1, A), q: 'Que parte do serviço o trabalhador A faz em uma hora? (fração)', a: 1 / A, fr: [1, A], hint: 'Um dividido por ' + A + '.' },
        { show: F(1, B), q: 'E o trabalhador B? (fração)', a: 1 / B, fr: [1, B], hint: 'Um dividido por ' + B + '.' },
        { show: F(1, A) + ' + ' + F(1, B), q: 'Quanto eles fazem juntos em uma hora? (fração reduzida)', a: (A + B) / (A * B), fr: [(A + B) / g, A * B / g], hint: 'Denominador comum ' + A * B / gcd(A, B) + '.' },
        { show: 't = 1 ÷ ' + F((A + B) / g, A * B / g), q: 'Em quantas horas vão terminar? (inverta a fração)', a: tot, hint: 'Se fazem ' + (A + B) / g + '/' + A * B / g + ' por hora, o tempo é ' + A * B / g + '/' + (A + B) / g + '.' }], fin: tot + ' ' + he('Horas') };
    } });

  var BOX = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [2, 10, 11], [3, 4, 12]];
  T.push({ id: 'merchav', em: '📦', name: 'Trigonometria no espaço: a caixa', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M30 130 L150 130 L190 100 L70 100 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M30 130 L30 50 M150 130 L150 50 M190 100 L190 20 M70 100 L70 20 M30 50 L150 50 L190 20 L70 20 Z" fill="none" stroke="#86c5e6" stroke-width="2"/><line x1="30" y1="130" x2="190" y2="100" stroke="#7fd1a8" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="30" y1="130" x2="190" y2="20" stroke="#dcb769" stroke-width="3"/></svg>', t: 'Uma caixa é como uma caixa de sapatos: comprimento, largura e altura. A linha verde é a diagonal da base. A linha dourada é a diagonal da caixa, de canto a canto, atravessando o ar.' },
      { m: he('Diagonal da base:') + ' √(a² + b²)', t: 'A diagonal da base é a hipotenusa de um triângulo retângulo no chão, então por Pitágoras: a raiz quadrada de a ao quadrado mais b ao quadrado.' },
      { m: he('Diagonal da caixa:') + ' √(a² + b² + c²)', t: 'E a diagonal da caixa é a hipotenusa de um triângulo vertical: a diagonal da base e a altura. Você obtém a raiz quadrada da soma dos três quadrados.' },
      { m: '2 × 3 × 6 → √(4 + 9 + 36) = √49 = <b class="ok">7</b>', t: 'Por exemplo, uma caixa de dois por três por seis: quatro mais nove mais trinta e seis, quarenta e nove. A raiz quadrada é sete.' },
      { m: 'tan α = ' + F(he('Altitude'), he('Diagonal da base')), t: 'E o ângulo entre a diagonal da caixa e a base: no triângulo vertical, a altura é o cateto oposto e a diagonal da base é o cateto adjacente. Então a tangente do ângulo é a altura dividida pela diagonal da base.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), k = R(1, 2), a = t[0] * k, b = t[1] * k;
        return { ex: he('A base da caixa é ' + a + ' em ' + b + '. Qual é o comprimento da diagonal da base?'), steps: [
          { show: a + '² + ' + b + '²', q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '√' + (a * a + b * b), q: 'Diagonal da base = ?', a: t[2] * k, hint: 'Raiz quadrada.' }], fin: t[2] * k };
      }
      if (lv === 2) {
        var bx = pick(BOX), m = R(1, 2), s = bx.map(function (x) { return x * m; }).sort(function () { return Math.random() - .5; });
        var ab = s[0] * s[0] + s[1] * s[1], all = ab + s[2] * s[2];
        return { ex: he('Uma caixa ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' (altura ' + s[2] + '). Qual é o comprimento da diagonal da caixa?'), steps: [
          { show: s[0] + '² + ' + s[1] + '²', q: 'Primeiro a base: ' + s[0] + '² + ' + s[1] + '² = ?', a: ab, hint: 'Os quadrados do comprimento e da largura.' },
          { show: ab + ' + ' + s[2] + '²', q: 'Some a altura ao quadrado. Quanto dá?', a: all, hint: ab + ' + ' + s[2] * s[2] },
          { show: '√' + all, q: 'Diagonal da caixa = ?', a: Math.round(Math.sqrt(all)), hint: 'Raiz quadrada de ' + all + '.' }], fin: Math.round(Math.sqrt(all)) };
      }
      var A = R(3, 12), B2 = R(3, 12), H = R(2, 15), dg = Math.sqrt(A * A + B2 * B2), tn = H / r1(dg), ang = Math.atan(H / dg) / DEG;
      return { ex: he('Uma caixa ' + A + ' × ' + B2 + ', altura ' + H + '. Qual é o ângulo entre a diagonal da caixa e a base?') + '<br>' + he('(uma casa depois da vírgula)'), steps: [
        { show: 'd = √(' + A + '² + ' + B2 + '²)', q: 'Diagonal da base ≈ ? (um dígito)', a: r1(dg), tol: 0.051, hint: 'Raiz quadrada de ' + (A * A + B2 * B2) + '.' },
        { show: 'tan α = ' + F(H, r1(dg)), q: 'tan α ≈ ? (3 dígitos)', a: r3(tn), tol: 0.004, hint: H + ' ÷ ' + r1(dg) },
        { show: 'α = tan⁻¹(' + r3(tn) + ')', q: 'α ≈ ? (graus)', a: r1(ang), tol: 0.25, hint: 'Na calculadora: Shift, depois tan.' }], fin: 'α ≈ ' + r1(ang) + '°' };
    } });

  T.push({ id: 'rationalit', em: '🎢', name: 'Função racional: domínio e assíntotas', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = ' + F('2x + 1', 'x − 3'), t: 'Uma função racional é uma fração de duas expressões. A primeira coisa a verificar: onde o denominador é igual a zero, porque não é possível dividir por zero.' },
      { m: 'x − 3 ≠ 0 → x ≠ <b class="ok">3</b>', t: 'O denominador é igual a zero quando x é igual a três. Então o domínio é todo x, exceto três.' },
      { m: he('Assíntota vertical:') + ' x = 3', t: 'Perto de três, o gráfico dispara para cima ou para baixo e nunca toca a reta. A reta x igual a três é chamada de assíntota vertical.' },
      { m: he('Assíntota horizontal:') + ' y = ' + F(2, 1) + ' = <b class="ok">2</b>', t: 'E quando x fica muito grande, o gráfico se aproxima de uma reta horizontal. Quando as potências no numerador e no denominador são iguais, é o coeficiente de x no numerador dividido pelo do denominador. Aqui, dois.' },
      { m: he('Interseções com o eixo x:') + ' 2x + 1 = 0 → x = −' + F(1, 2), t: 'A intersecção com o eixo x: uma fração é igual a zero somente quando o numerador é zero. Dois x mais um é igual a zero, x é igual a menos um meio.' }
    ],
    gen: function (lv) {
      var c = nz(-6, 6), a = lv === 1 ? 0 : nz(-4, 5), b = nz(-9, 9);
      if (a * c + b === 0) b++;
      var top = a ? lin(a, b) : num(b), den = lin(1, -c), ex = 'f(x) = ' + F(top, den);
      if (lv === 1) return { ex: ex + '<br>' + he('Qual x não está no domínio?'), steps: [
        { show: den + ' = 0', q: 'Quando o denominador é igual a zero? x = ?', a: c, hint: 'Resolva ' + den + ' = 0.' }], fin: 'x ≠ ' + num(c) };
      var st = [
        { show: den + ' = 0', q: 'A assíntota vertical: x = ?', a: c, hint: 'Onde o denominador é igual a zero.' },
        { show: 'y = ' + F(num(a), 1), q: 'A assíntota horizontal: y = ?', a: a, hint: 'O coeficiente de x no numerador dividido pelo coeficiente de x no denominador (1).' }];
      if (lv === 3) {
        st.push({ show: lin(a, b) + ' = 0', q: 'Intersecção com o eixo x: x = ? (fração é aceita)', a: -b / a, hint: 'O numerador é igual a zero. x = ' + num(-b) + ' ÷ ' + p(a) + '.' });
        st.push({ show: 'f(0) = ' + F(num(b), num(-c)), q: 'Intersecção com o eixo y: f(0) = ? (fração é aceita)', a: b / -c, hint: 'Substitua 0: ' + num(b) + ' ÷ ' + p(-c) + '.' });
      }
      return { ex: ex + '<br>' + he(lv === 2 ? 'Quais são as assíntotas?' : 'Assíntotas e intersecções com os eixos'), steps: st, fin: 'x = ' + num(c) + ' · y = ' + num(a) };
    } });

  T.push({ id: 'shoresh-f', em: '🌱', name: 'Função raiz quadrada: domínio e derivada', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = √(2x − 6)', t: 'Em uma função raiz quadrada, o que está dentro da raiz não pode ser negativo.' },
      { m: '2x − 6 ≥ 0 → x ≥ <b class="ok">3</b>', t: 'Então o domínio é: dois x menos seis é maior ou igual a zero. x é maior ou igual a três.' },
      { m: '(√u)′ = ' + F('u′', '2√u'), t: 'A derivada de uma raiz quadrada: a derivada do que está dentro, dividida por duas vezes a raiz.' },
      { m: 'f′(x) = ' + F(2, '2√(2x − 6)') + ' = ' + F(1, '√(2x − 6)'), t: 'Aqui a derivada do que está dentro é dois. Dois dividido por duas vezes a raiz: um dividido pela raiz.' },
      { m: 'f′(5) = ' + F(1, '√4') + ' = <b class="ok">½</b>', t: 'E em x igual a cinco: dentro você tem quatro, a raiz é dois, e a derivada é um meio.' }
    ],
    gen: function (lv) {
      var a = R(1, 5), x0 = R(-6, 4), b = -a * x0;
      var ex = 'f(x) = √(' + lin(a, b) + ')';
      if (lv === 1) return { ex: ex + '<br>' + he('Qual é o domínio?'), steps: [
        { show: lin(a, b) + ' ≥ 0', q: 'x ≥ ?', a: x0, hint: 'Resolva ' + lin(a, b) + ' = 0.' }], fin: 'x ≥ ' + num(x0) };
      var r = R(1, 6), xp = x0 + 0, inside = r * r; // מחפשים x שבו בפנים ריבוע שלם
      var xv = (inside - b) / a; if (!Number.isInteger(xv)) { a = 1; b = -x0; ex = 'f(x) = √(' + lin(1, b) + ')'; xv = inside - b; }
      if (lv === 2) return { ex: ex + '<br>f(' + num(xv) + ') = ?', steps: [
        { show: lin(a, b).replace('x', '·' + p(xv)).replace(/^·/, ''), q: 'O que você obtém dentro da raiz?', a: inside, hint: 'Substitua ' + num(xv) + ' no lugar de x.' },
        { show: '√' + inside, q: 'f(' + num(xv) + ') = ?', a: r, hint: 'Raiz quadrada.' }], fin: 'f(' + num(xv) + ') = ' + r };
      return { ex: ex + '<br>f′(' + num(xv) + ') = ?', steps: [
        { show: 'f′(x) = ' + F(M(String(a)), '2√(' + lin(a, b) + ')'), q: 'Qual é a derivada do que está dentro da raiz?', a: a, hint: 'A derivada de ' + lin(a, b) + '.' },
        { show: '√(' + lin(a, b) + ') , x = ' + num(xv), q: 'Qual é o valor da raiz quando x = ' + num(xv) + '?', a: r, hint: 'Dentro você obtém ' + inside + '.' },
        { show: "f′(" + num(xv) + ') = ' + F(a, '2·' + r), q: 'f′(' + num(xv) + ') = ? (uma fração serve)', a: a / (2 * r), hint: a + ' ÷ ' + (2 * r) }], fin: "f′ = " + fracVal(a, 2 * r) };
    } });

  T.push({ id: 'etz', em: '🌳', name: 'Probabilidade: diagramas de árvore e probabilidade condicional', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: 'P(A ' + he('e também') + ' B) = P(A) · P(B)', t: 'Quando duas coisas acontecem uma após a outra, sem que uma afete a outra, a chance de as duas acontecerem é o produto de suas probabilidades.' },
      { m: '<svg viewBox="0 0 220 130" class="mx-svg" aria-hidden="true"><g stroke="#86c5e6" stroke-width="2" fill="none"><path d="M20 65 L90 30 M20 65 L90 100 M100 30 L170 12 M100 30 L170 48 M100 100 L170 82 M100 100 L170 118"/></g><g fill="#eef1f8" font-size="11"><text x="40" y="38">0.6</text><text x="40" y="100">0.4</text><text x="125" y="14">0.5</text><text x="125" y="52">0.5</text><text x="125" y="86">0.25</text><text x="125" y="124">0.75</text><text x="92" y="26">A</text><text x="92" y="114">A′</text><text x="174" y="16">B</text><text x="174" y="86">B</text></g></svg>', t: 'Em um diagrama de árvore, cada ramo mostra uma probabilidade. Para calcular um caminho, multiplique ao longo dos ramos. Para somar vários caminhos, some-os.' },
      { m: 'P(B) = 0.6·0.5 + 0.4·0.25 = 0.3 + 0.1 = <b class="ok">0.4</b>', t: 'Aqui dois caminhos levam a B: pelo A, zero vírgula seis vezes um meio, e pelo não A, zero vírgula quatro vezes um quarto. Juntos, zero vírgula quatro.' },
      { m: 'P(A | B) = ' + F('P(A ∩ B)', 'P(B)') + ' = ' + F('0.3', '0.4') + ' = <b class="ok">0.75</b>', t: 'Probabilidade condicional: se sabemos que B aconteceu, qual é a chance de ter sido pelo A? O caminho de A e B, dividido por todo o B. Três quartos.' },
      { m: he('Sem reposição:') + ' ' + F(3, 5) + ' · ' + F(2, 4), t: 'E ao tirar sem reposição, há uma bola a menos na segunda etapa. Então as probabilidades mudam.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var p1 = R(1, 9) / 10, p2 = R(1, 9) / 10;
        return { ex: he('A chance de chuva no domingo é ' + p1 + ', e na segunda-feira ' + p2 + ' (independentes). Qual é a chance de os dois dias não terem chuva?'), steps: [
          { show: '1 − ' + p1, q: 'Qual é a chance de não chover no domingo?', a: r2(1 - p1), hint: 'Um menos a chance de chuva.' },
          { show: '1 − ' + p2, q: 'E na segunda-feira?', a: r2(1 - p2), hint: 'Um menos.' },
          { show: r2(1 - p1) + ' · ' + r2(1 - p2), q: 'Os dois sem chuva = ?', a: r2((1 - p1) * (1 - p2)), hint: 'Multiplique ao longo dos ramos.' }], fin: r2((1 - p1) * (1 - p2)) };
      }
      if (lv === 2) {
        var rd = R(2, 6), bl = R(2, 6), n = rd + bl, g = gcd(rd * (rd - 1), n * (n - 1));
        return { ex: he('Uma sacola tem ' + rd + ' bolas vermelhas e ' + bl + ' bolas azuis. Duas são tiradas sem reposição. Qual é a chance de que as duas sejam vermelhas?'), steps: [
          { show: F(rd, n), q: 'A chance de a primeira ser vermelha? (fração)', a: rd / n, fr: [rd / gcd(rd, n), n / gcd(rd, n)], hint: rd + ' de ' + n + '.' },
          { show: F(rd - 1, n - 1), q: 'Se a primeira for vermelha, qual é a chance de a segunda também ser vermelha? (fração)', a: (rd - 1) / (n - 1), fr: [(rd - 1) / gcd(rd - 1, n - 1), (n - 1) / gcd(rd - 1, n - 1)], hint: 'Tempo restante: ' + (rd - 1) + ' vermelhas de ' + (n - 1) + '.' },
          { show: F(rd, n) + ' · ' + F(rd - 1, n - 1), q: 'As duas vermelhas = ? (fração reduzida)', a: rd * (rd - 1) / (n * (n - 1)), fr: [rd * (rd - 1) / g, n * (n - 1) / g], hint: 'Numerador vezes numerador, denominador vezes denominador.' }], fin: fracVal(rd * (rd - 1), n * (n - 1)) };
      }
      var pA = pick([0.2, 0.4, 0.5, 0.6, 0.8]), pBA = pick([0.25, 0.5, 0.75, 0.1, 0.9]), pBn = pick([0.25, 0.5, 0.1, 0.2]);
      var ab = r3(pA * pBA), nb = r3((1 - pA) * pBn), pb = r3(ab + nb), cond = ab / pb;
      return { ex: he('Em ' + Math.round(pA * 100) + '% dos dias há prova. Em um dia com prova a chance de chegar atrasado é ' + pBA + ', e em um dia sem prova ' + pBn + '. Um aluno é visto chegando atrasado. Qual é a chance de ter havido prova?'), steps: [
        { show: pA + ' · ' + pBA, q: 'Prova e também atrasado = ?', a: ab, tol: 0.0006, hint: 'Multiplique ao longo do ramo.' },
        { show: r2(1 - pA) + ' · ' + pBn, q: 'Sem prova e também atrasado = ?', a: nb, tol: 0.0006, hint: 'O segundo ramo: ' + r2(1 - pA) + ' vezes ' + pBn + '.' },
        { show: ab + ' + ' + nb, q: 'A chance total de chegar atrasado?', a: pb, tol: 0.0006, hint: 'Some os dois caminhos.' },
        { show: F(ab, pb), q: 'A chance de ter havido prova, dado que houve atraso? (2 dígitos)', a: r2(cond), tol: 0.0051, hint: ab + ' ÷ ' + pb }], fin: '≈ ' + r2(cond) };
    } });

  T.push({ id: 'trig-nigzeret', em: '〰️', name: 'Derivada de seno e cosseno', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(sin x)′ = cos x<br>(cos x)′ = −sin x', t: 'Duas regras para lembrar: a derivada do seno é o cosseno. A derivada do cosseno é menos seno.' },
      { m: '(sin ' + M('3') + 'x)′ = ' + M('3') + 'cos 3x', t: 'Quando há um número dentro dos parênteses, ele sai e multiplica. Essa é a regra da cadeia.' },
      { m: '(5cos 2x)′ = 5 · (−2 sin 2x) = <b class="ok">−10 sin 2x</b>', t: 'Cinco cosseno de dois x: o cosseno vira menos seno, o dois sai. Cinco vezes menos dois, menos dez.' },
      { m: 'sin 0 = 0 &nbsp; cos 0 = 1', t: 'E vale lembrar: em zero, o seno é zero e o cosseno é um. Isso facilita a substituição.' }
    ],
    gen: function (lv) {
      var a = nz(-6, 6), b = R(2, 6), fa = function (k) { return (k === 1 ? '' : k === -1 ? '−' : num(k)); };
      if (lv === 1) return { ex: 'f(x) = ' + fa(a) + 'sin ' + b + 'x<br>f′(x) = ?·cos ' + b + 'x', steps: [
        { show: p(a) + '·' + M(b) + '·cos ' + b + 'x', q: 'Qual é o coeficiente na frente de cos ' + b + 'x?', a: a * b, hint: num(a) + ' × ' + b }], fin: "f′(x) = " + fa(a * b) + 'cos ' + b + 'x' };
      if (lv === 2) return { ex: 'f(x) = ' + fa(a) + 'cos ' + b + 'x<br>f′(x) = ?·sin ' + b + 'x', steps: [
        { show: p(a) + '·(−' + b + ' sin ' + b + 'x)', q: 'Qual é o coeficiente na frente de sen ' + b + 'x? (atenção ao sinal de menos)', a: -a * b, hint: 'A derivada de cos é menos sen. ' + num(a) + ' × (−' + b + ')' }], fin: "f′(x) = " + fa(-a * b) + 'sin ' + b + 'x' };
      var c = nz(-6, 6);
      return { ex: 'f(x) = ' + fa(a) + 'sin x ' + (c < 0 ? '− ' : '+ ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'cos x<br>f′(0) = ?', steps: [
        { show: "f′(x) = " + fa(a) + 'cos x ' + M((c < 0 ? '+ ' : '− ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'sin x'), q: 'Na derivada: qual é o coeficiente na frente de cos x?', a: a, hint: 'A derivada de sen é cos, e o coeficiente permanece.' },
        { show: "f′(0) = " + num(a) + '·cos 0 − ' + p(c) + '·sin 0', q: 'Substitua 0 (cos 0 = 1, sen 0 = 0). f′(0) = ?', a: a, hint: 'O termo com seno desaparece.' }], fin: "f′(0) = " + num(a) };
    } });

  // ---------- סבב 7: 5 יח"ל ----------
  function vec(v) { return '(' + v.map(num).join(', ') + ')'; }
  T.push({ id: 'vektor', em: '➡️', name: 'Vetores', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'u = (2, 3, 6)', t: 'Um vetor é uma seta: tem uma direção e um comprimento. No espaço, é escrito com três números: quanto você se desloca nas direções x, y e z.' },
      { m: '(1, 2, 3) + (4, 0, −1) = (5, 2, 2)', t: 'Somando vetores: some cada componente separadamente. Um mais quatro, dois mais zero, três mais menos um.' },
      { m: '|u| = √(2² + 3² + 6²) = √49 = <b class="ok">7</b>', t: 'O comprimento de um vetor é o teorema de Pitágoras em três dimensões: a raiz quadrada da soma dos quadrados. Aqui dá sete.' },
      { m: 'u · v = x₁x₂ + y₁y₂ + z₁z₂', t: 'Produto escalar: multiplique componente por componente e some. Você obtém um número, não um vetor.' },
      { m: 'u · v = 0 → u ⊥ v', t: 'Se o produto escalar é zero, os vetores são perpendiculares entre si.' },
      { m: 'cos θ = ' + F('u · v', '|u| · |v|'), t: 'E o ângulo entre dois vetores: o produto escalar dividido pelo produto dos comprimentos. Esse é o cosseno do ângulo.' }
    ],
    gen: function (lv) {
      function rv() { return [R(-6, 6), R(-6, 6), R(-6, 6)]; }
      if (lv === 1) {
        var u = rv(), v = rv(), s = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
        return { ex: 'u = ' + vec(u) + ', v = ' + vec(v) + '<br>u + v = ?', steps: ['x', 'y', 'z'].map(function (c, i) { return { show: M(num(u[i]) + ' + ' + p(v[i])), q: 'A componente ' + c + ' da soma?', a: s[i], hint: 'Some as componentes ao longo de ' + c + '.' }; }), fin: vec(s) };
      }
      function bv() { var b = pick(BOX).slice(), m = R(1, 2); b = b.map(function (x) { return x * m * (Math.random() < .5 ? -1 : 1); }); return b.sort(function () { return Math.random() - .5; }); }
      if (lv === 2) {
        var w = bv(), sq = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        return { ex: 'u = ' + vec(w) + '<br>|u| = ?', steps: [
          { show: M(p(w[0]) + '² + ' + p(w[1]) + '² + ' + p(w[2]) + '²'), q: 'Soma dos quadrados = ?', a: sq, hint: (w[0] * w[0]) + ' + ' + (w[1] * w[1]) + ' + ' + (w[2] * w[2]) },
          { show: '√' + sq, q: '|u| = ?', a: Math.round(Math.sqrt(sq)), hint: 'Raiz quadrada.' }], fin: '|u| = ' + Math.round(Math.sqrt(sq)) };
      }
      var a = bv(), b = bv(), dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], la = Math.round(Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])), lb = Math.round(Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2])), cs = dot / (la * lb), ang = Math.acos(cs) / DEG;
      return { ex: 'u = ' + vec(a) + ', v = ' + vec(b) + '<br>' + he('Qual é o ângulo entre os vetores? (um dígito)'), steps: [
        { show: 'u · v = ' + M(p(a[0]) + '·' + p(b[0]) + ' + ' + p(a[1]) + '·' + p(b[1]) + ' + ' + p(a[2]) + '·' + p(b[2])), q: 'u · v = ?', a: dot, hint: 'Multiplique componente por componente e some.' },
        { show: '|u| = √(' + p(a[0]) + '² + ' + p(a[1]) + '² + ' + p(a[2]) + '²)', q: '|u| = ?', a: la, hint: 'Raiz quadrada da soma dos quadrados.' },
        { show: '|v| = √(' + p(b[0]) + '² + ' + p(b[1]) + '² + ' + p(b[2]) + '²)', q: '|v| = ?', a: lb, hint: 'Raiz quadrada da soma dos quadrados.' },
        { show: 'cos θ = ' + F(num(dot), la + '·' + lb), q: 'cos θ ≈ ? (3 dígitos)', a: r3(cs), tol: 0.0015, hint: num(dot) + ' ÷ ' + la * lb },
        { show: 'θ = cos⁻¹(' + r3(cs) + ')', q: 'θ ≈ ? (graus)', a: r1(ang), tol: 0.3, hint: 'Na calculadora: Shift e depois cos.' }], fin: 'θ ≈ ' + r1(ang) + '°' };
    } });

  function cx(a, b) { return (a || !b ? num(a) : '') + (b ? (a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : ''); }
  T.push({ id: 'merukav', em: '🌀', name: 'Números complexos', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'i² = −1', t: 'Nenhum número comum elevado ao quadrado dá menos um. Por isso foi criado um novo número, i, cujo quadrado é igual a menos um.' },
      { m: 'z = ' + M('3') + ' + ' + M('4') + 'i', t: 'Um número complexo é uma parte real mais uma parte imaginária. Aqui o três é a parte real, e o quatro é a parte imaginária.' },
      { m: '(3 + 4i) + (1 − 2i) = 4 + 2i', t: 'Na soma, some real com real e imaginário com imaginário.' },
      { m: '(2 + i)(3 + 4i) = 6 + 8i + 3i + 4' + M('i²') + '<br>= 6 − 4 + 11i = <b class="ok">2 + 11i</b>', t: 'Na multiplicação, desenvolva os parênteses como de costume, e no final lembre que i ao quadrado é menos um. Quatro i ao quadrado vira menos quatro.' },
      { m: '|3 + 4i| = √(3² + 4²) = <b class="ok">5</b>', t: 'O valor absoluto é a distância até a origem: a raiz quadrada da soma dos quadrados. Igual ao teorema de Pitágoras.' },
      { m: 'z̄ = 3 − 4i', t: 'E o conjugado: troque o sinal da parte imaginária. Um número vezes seu conjugado sempre dá um número real.' }
    ],
    gen: function (lv) {
      var a = R(-7, 7), b = nz(-7, 7), c = R(-7, 7), d = nz(-7, 7);
      if (lv === 1) {
        var minus = Math.random() < .4, re = minus ? a - c : a + c, im = minus ? b - d : b + d;
        return { ex: '(' + cx(a, b) + ')' + (minus ? ' − ' : ' + ') + '(' + cx(c, d) + ')', steps: [
          { show: M(num(a) + (minus ? ' − ' : ' + ') + p(c)), q: 'Parte real = ?', a: re, hint: 'Só os números sem i.' },
          { show: M('(' + num(b) + (minus ? ' − ' : ' + ') + p(d) + ')i'), q: 'Parte imaginária (o coeficiente de i) = ?', a: im, hint: 'Só os coeficientes de i.' }], fin: cx(re, im) };
      }
      if (lv === 2) return { ex: '(' + cx(a, b) + ')(' + cx(c, d) + ')', steps: [
        { show: M(num(a) + '·' + p(c)) + ' + ' + p(b) + 'i·' + p(d) + 'i', q: 'Primeiro: ' + num(a) + ' × ' + p(c) + ' = ?', a: a * c, hint: 'Real vezes real.' },
        { show: p(b) + '·' + p(d) + '·' + M('i²'), q: p(b) + 'i × ' + p(d) + 'i = ? (lembre que i² = −1, escreva um número real)', a: -b * d, hint: p(b) + ' × ' + p(d) + ' = ' + b * d + ', e depois vezes menos um.' },
        { show: M(num(a * c) + ' + ' + p(-b * d)), q: 'Parte real do resultado = ?', a: a * c - b * d, hint: 'Some os dois números reais.' },
        { show: '(' + M(num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c)) + ')i', q: 'Parte imaginária = ?', a: a * d + b * c, hint: 'Os termos com um único i: ' + num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c) + '.' }], fin: cx(a * c - b * d, a * d + b * c) };
      var t = pick(TRIPLES), k = R(1, 2), x = t[0] * k * (Math.random() < .5 ? -1 : 1), y = t[1] * k * (Math.random() < .5 ? -1 : 1);
      return { ex: 'z = ' + cx(x, y) + '<br>|z| = ? &nbsp; z · z̄ = ?', steps: [
        { show: 'z̄ = ' + cx(x, -y), q: 'Qual é o coeficiente de i no conjugado z̄?', a: -y, hint: 'Troque o sinal da parte imaginária.' },
        { show: p(x) + '² + ' + p(y) + '²', q: 'z · z̄ = ' + p(x) + '² + ' + p(y) + '² = ?', a: x * x + y * y, hint: 'Um número vezes seu conjugado: a soma dos quadrados.' },
        { show: '|z| = √' + (x * x + y * y), q: '|z| = ?', a: t[2] * k, hint: 'Raiz quadrada.' }], fin: '|z| = ' + t[2] * k + ' · z·z̄ = ' + (x * x + y * y) };
    } });

  T.push({ id: 'logaritm', em: '🔍', name: 'Logaritmos e equações exponenciais', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'log₂ 8 = ?', t: 'Um logaritmo faz uma pergunta: a qual potência a base deve ser elevada para obter o número?' },
      { m: '2<sup>' + M('3') + '</sup> = 8 → log₂ 8 = <b class="ok">3</b>', t: 'Dois elevado a três é oito. Logo, o logaritmo de oito na base dois é três.' },
      { m: 'log(a·b) = log a + log b<br>log(a<sup>n</sup>) = n·log a', t: 'Duas regras importantes: o logaritmo de um produto é a soma dos logaritmos. E no logaritmo de uma potência, o expoente sai na frente e multiplica.' },
      { m: '3<sup>x + 1</sup> = 81 = 3<sup>' + M('4') + '</sup> → x + 1 = 4 → x = <b class="ok">3</b>', t: 'Uma equação exponencial: escreva os dois lados com a mesma base. Oitenta e um é três elevado a quatro. Logo os expoentes são iguais, e x é igual a três.' },
      { m: '2<sup>x</sup> = 20 → x = ' + F('ln 20', 'ln 2') + ' ≈ <b class="ok">4.32</b>', t: 'E quando não há base comum, use a calculadora: x é igual ao logaritmo de vinte dividido pelo logaritmo de dois.' }
    ],
    gen: function (lv) {
      var b = pick([2, 3, 5, 10]), k = R(1, b === 10 ? 5 : b === 2 ? 7 : 4), N = Math.pow(b, k);
      if (lv === 1) return { ex: 'log<sub>' + b + '</sub> ' + N + ' = ?', steps: [
        { show: b + '<sup>?</sup> = ' + N, q: b + ' elevado a qual potência dá ' + N + '?', a: k, hint: 'Multiplique ' + b + ' sozinho e conte quantas vezes.' }], fin: k };
      if (lv === 2) {
        var c = nz(-3, 3);
        return { ex: b + '<sup>' + lin(1, c) + '</sup> = ' + N, steps: [
          { show: N + ' = ' + b + '<sup>?</sup>', q: 'Escreva ' + N + ' como potência de ' + b + '. Qual é o expoente?', a: k, hint: b + ' elevado a qual potência dá ' + N + '?' },
          { show: lin(1, c) + ' = ' + k, q: 'Os expoentes são iguais. x = ?', a: k - c, hint: k + (c < 0 ? ' + ' + (-c) : ' − ' + c) }], fin: 'x = ' + num(k - c) };
      }
      var A = R(2, 6), base = pick([2, 3, 1.5, 1.1]), N2 = R(20, 200), rhs = N2 / A, x = Math.log(rhs) / Math.log(base);
      return { ex: A + ' · ' + base + '<sup>x</sup> = ' + N2 + '<br>' + he('(2 casas decimais)'), steps: [
        { show: base + '<sup>x</sup> = ' + F(N2, A), q: 'Divida por ' + A + '. ' + base + '^x = ? (2 casas decimais)', a: r2(rhs), tol: 0.006, hint: N2 + ' ÷ ' + A },
        { show: 'x = ' + F('ln ' + r2(rhs), 'ln ' + base), q: 'x ≈ ?', a: r2(x), tol: 0.02, hint: 'Na calculadora: ln(' + r2(rhs) + ') ÷ ln(' + base + ').' }], fin: 'x ≈ ' + r2(x) };
    } });

  T.push({ id: 'exp-ln', em: '🧪', name: 'A derivada de e e de ln', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'e ≈ 2.718', t: 'e é um número especial, cerca de dois vírgula sete. A função e elevado a x é a única cuja derivada é igual a ela mesma.' },
      { m: '(e<sup>x</sup>)′ = e<sup>x</sup> &nbsp; (e<sup>' + M('3') + 'x</sup>)′ = ' + M('3') + 'e<sup>3x</sup>', t: 'A derivada de e elevado a x é e elevado a x. E se houver um número no expoente, ele sai na frente e multiplica.' },
      { m: '(ln x)′ = ' + F(1, 'x') + ' &nbsp; (ln(' + M('2') + 'x + 1))′ = ' + F(M('2'), '2x + 1'), t: 'A derivada de ln x é um sobre x. E se houver uma expressão dentro, sua derivada vai para o numerador.' },
      { m: 'ln(u): u > 0', t: 'E cuidado: ln só é definido para números positivos. Então o domínio é onde a expressão dentro é positiva.' },
      { m: 'f(x) = e<sup>x</sup> − 5x<br>f′ = e<sup>x</sup> − 5 = 0 → x = ln 5', t: 'Ponto de extremo: iguale a derivada a zero. e elevado a x igual a cinco, logo x é igual a ln cinco.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = nz(-6, 6), a = nz(-5, 5), ea = 'e<sup>' + (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x</sup>';
        return { ex: 'f(x) = ' + (k === 1 ? '' : k === -1 ? '−' : num(k)) + ea + '<br>f′(x) = ?·' + ea, steps: [
          { show: p(k) + '·' + M(p(a)) + '·' + ea, q: 'Qual é o coeficiente na frente de ' + ea.replace(/<[^>]+>/g, '') + '?', a: k * a, hint: num(k) + ' × ' + p(a) }], fin: "f′(x) = " + (k * a === 1 ? '' : k * a === -1 ? '−' : num(k * a)) + ea };
      }
      if (lv === 2) {
        var A = R(1, 5), x0 = R(-6, 4), B = -A * x0, x1 = x0 + R(1, 5), den = A * x1 + B;
        return { ex: 'f(x) = ln(' + lin(A, B) + ')<br>' + he('Qual é o domínio? E ') + "f′(" + num(x1) + ') = ?', steps: [
          { show: lin(A, B) + ' > 0', q: 'O domínio: x > ?', a: x0, hint: 'Resolva ' + lin(A, B) + ' = 0.' },
          { show: "f′(x) = " + F(A, lin(A, B)), q: "f′(" + num(x1) + ') = ? (uma fração serve)', a: A / den, hint: A + ' ÷ (' + lin(A, B).replace('x', '·' + p(x1)).replace(/^·/, '') + ') = ' + A + ' ÷ ' + den }], fin: 'x > ' + num(x0) + ' · ' + "f′ = " + fracVal(A, den) };
      }
      var K = R(2, 9), xm = Math.log(K), fm = K - K * xm;
      return { ex: 'f(x) = e<sup>x</sup> − ' + K + 'x<br>' + he('Qual é o ponto de extremo? (2 casas decimais)'), steps: [
        { show: "f′(x) = e<sup>x</sup> − " + M(K), q: 'A derivada é e^x menos um número. Qual número?', a: K, hint: 'A derivada de ' + K + 'x é ' + K + '.' },
        { show: 'e<sup>x</sup> = ' + K + ' → x = ln ' + K, q: 'x ≈ ? (2 casas decimais)', a: r2(xm), tol: 0.006, hint: 'Na calculadora: ln ' + K + '.' },
        { show: 'f(ln ' + K + ') = ' + K + ' − ' + K + '·ln ' + K, q: 'y ≈ ? (2 casas decimais)', a: r2(fm), tol: 0.03, hint: 'e elevado à potência de ln ' + K + ' é exatamente ' + K + '. Logo y = ' + K + ' − ' + K + ' × ' + r2(xm) + '.' }], fin: '(' + r2(xm) + ', ' + r2(fm) + ') ' + he('Mínimo') };
    } });

  T.push({ id: 'piramida', em: '⛺', name: 'Pirâmide: aresta, altura e ângulos', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L150 140 L190 110 L70 110 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M110 20 L30 140 M110 20 L150 140 M110 20 L190 110 M110 20 L70 110" stroke="#86c5e6" stroke-width="2" fill="none"/><line x1="110" y1="20" x2="110" y2="125" stroke="#dcb769" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="110" y1="125" x2="150" y2="140" stroke="#7fd1a8" stroke-width="2"/><line x1="110" y1="125" x2="90" y2="140" stroke="#ecca83" stroke-width="2"/></svg>', t: 'Uma pirâmide reta de base quadrada. A linha tracejada dourada é a altura: do vértice reto para baixo até o centro da base.' },
      { m: he('Metade da diagonal da base:') + ' ' + F('a√2', 2), t: 'O centro da base está no meio da diagonal. A diagonal de um quadrado é o lado vezes raiz de dois, então a metade dela é o lado vezes raiz de dois dividido por dois.' },
      { m: he('Aresta lateral:') + ' √(H² + (' + F('a√2', 2) + ')²)', t: 'A aresta lateral, do vértice até um canto, é a hipotenusa de um triângulo formado pela altura e pela metade da diagonal.' },
      { m: 'tan α = ' + F('H', F('a√2', 2)), t: 'O ângulo entre uma aresta lateral e a base: a altura dividida pela metade da diagonal.' },
      { m: 'tan β = ' + F('H', F('a', 2)), t: 'E o ângulo entre uma face lateral e a base: a altura dividida pela metade do lado, porque do meio de um lado até o centro é meio lado.' },
      { m: 'V = ' + F('a² · H', 3), t: 'E o volume: a área da base vezes a altura, dividido por três.' }
    ],
    gen: function (lv) {
      var a = 2 * R(2, 8), H = R(3, 15);
      if (lv === 1) {
        var tb = H / (a / 2), ang = Math.atan(tb) / DEG;
        return { ex: he('Pirâmide quadrada: lado da base ' + a + ', altura ' + H + '. Qual é o ângulo entre uma face lateral e a base? (1 casa decimal)'), steps: [
          { show: F(a, 2), q: 'Metade do lado = ?', a: a / 2, hint: a + ' ÷ 2' },
          { show: 'tan β = ' + F(H, a / 2), q: 'tg β ≈ ? (3 casas decimais)', a: r3(tb), tol: 0.0015, hint: H + ' ÷ ' + a / 2 },
          { show: 'β = tan⁻¹(' + r3(tb) + ')', q: 'β ≈ ? (graus)', a: r1(ang), tol: 0.2, hint: 'Na calculadora: Shift, depois tan.' }], fin: 'β ≈ ' + r1(ang) + '°' };
      }
      var hd = a * Math.SQRT2 / 2;
      if (lv === 2) {
        var edge = Math.sqrt(H * H + r1(hd) * r1(hd));
        return { ex: he('Pirâmide quadrada: lado da base ' + a + ', altura ' + H + '. Qual é o comprimento da aresta lateral? (1 casa decimal)'), steps: [
          { show: F(a + '√2', 2), q: 'Metade da diagonal da base ≈ ? (1 casa decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
          { show: '√(' + H + '² + ' + r1(hd) + '²)', q: 'Aresta lateral ≈ ?', a: r1(edge), tol: 0.11, hint: (H * H) + ' + ' + r2(r1(hd) * r1(hd)) + ', depois tire a raiz quadrada.' }], fin: '≈ ' + r1(edge) };
      }
      var Hh = 3 * R(1, 5), V = a * a * Hh / 3, ta = Hh / r1(hd), angA = Math.atan(Hh / hd) / DEG;
      return { ex: he('Pirâmide quadrada: lado ' + a + ', altura ' + Hh + '. Qual é o volume, e qual é o ângulo entre uma aresta lateral e a base?'), steps: [
        { show: 'V = ' + F(a + '² · ' + Hh, 3), q: 'Volume = ?', a: V, hint: a * a + ' × ' + Hh + ' ÷ 3' },
        { show: F(a + '√2', 2), q: 'Metade da diagonal da base ≈ ? (1 casa decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
        { show: 'tan α = ' + F(Hh, r1(hd)), q: 'tan α ≈ ? (3 dígitos)', a: r3(ta), tol: 0.004, hint: Hh + ' ÷ ' + r1(hd) },
        { show: 'α = tan⁻¹(' + r3(ta) + ')', q: 'α ≈ ? (graus)', a: r1(angA), tol: 0.3, hint: 'Na calculadora: Shift, depois tan.' }], fin: 'V = ' + V + ' · α ≈ ' + r1(angA) + '°' };
    } });

  // השיוך לשאלונים (q) נקבע לפי השאלונים של תשפ"ז, ישירות בכל נושא

  // ---------- סבב 8: גאומטריה במישור ונושאים שנשארו ----------
  var CIRC = '<svg viewBox="0 0 200 180" class="mx-svg" aria-hidden="true"><circle cx="100" cy="95" r="70" fill="none" stroke="#86c5e6" stroke-width="2"/><circle cx="100" cy="95" r="3" fill="#eef1f8"/><path d="M45 52 L100 95 L155 52" fill="none" stroke="#dcb769" stroke-width="2.5"/><path d="M45 52 L100 165 L155 52" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><text x="92" y="86" fill="#dcb769" font-size="13">2α</text><text x="94" y="150" fill="#7fd1a8" font-size="13">α</text><text x="104" y="102" fill="#a1abc2" font-size="10">O</text></svg>';
  T.push({ id: 'dimyon', em: '🪞', name: 'Triângulos Semelhantes', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: '△ABC ∼ △DEF', t: 'Dois triângulos são semelhantes se têm os mesmos ângulos. Então são da mesma forma em tamanhos diferentes, como uma foto ampliada.' },
      { m: F('DE', 'AB') + ' = ' + F('EF', 'BC') + ' = ' + F('DF', 'AC') + ' = ' + M('k'), t: 'Em triângulos semelhantes, todos os lados correspondentes estão na mesma razão. Essa razão é chamada razão de semelhança, k.' },
      { m: 'AB = 4, DE = 10 → k = 2.5<br>BC = 6 → EF = 6 · 2.5 = <b class="ok">15</b>', t: 'Se um lado de quatro virou dez, a razão é dois e meio. Logo um lado de seis vira quinze.' },
      { m: he('Razão das áreas') + ' = k²', t: 'E cuidado: a área cresce pela razão de semelhança ao quadrado. Se os lados dobraram, a área fica quatro vezes maior.' },
      { m: 'DE ∥ BC → ' + F('AD', 'AB') + ' = ' + F('DE', 'BC'), t: 'Um caso importante: uma reta paralela a um lado dentro de um triângulo cria um triângulo pequeno semelhante ao grande. Este é o teorema de Tales estendido.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), m = R(1, 3), k = pick([2, 3, 1.5, 2.5, 4]), s1 = t[0] * m * 2, s2 = t[1] * m * 2;
        return { ex: he('△ABC ∼ △DEF. ‏AB = ' + s1 + ', ‏BC = ' + s2 + ', ‏DE = ' + s1 * k + '. Qual é EF?'), steps: [
          { show: 'k = ' + F(s1 * k, s1), q: 'Razão de semelhança k = ?', a: k, hint: s1 * k + ' ÷ ' + s1 },
          { show: 'EF = ' + s2 + ' · ' + k, q: 'EF = ?', a: s2 * k, hint: 'O lado correspondente vezes k.' }], fin: 'EF = ' + s2 * k };
      }
      if (lv === 2) {
        var d = R(2, 8), e = R(2, 8), kk = R(1, 4), BC = kk * (d + e), DE = kk * d;
        return { ex: he('No triângulo ABC, DE ∥ BC. AD = ' + d + ', ‏DB = ' + e + ', ‏BC = ' + BC + '. Qual é DE?'), steps: [
          { show: 'AB = ' + d + ' + ' + e, q: 'AB = ?', a: d + e, hint: 'AD mais DB.' },
          { show: F('AD', 'AB') + ' = ' + F(d, d + e), q: 'DE = BC × AD ÷ AB = ?', a: DE, hint: BC + ' × ' + d + ' ÷ ' + (d + e) }], fin: 'DE = ' + DE };
      }
      var a = R(2, 9), b = a * pick([2, 3, 4]), S = R(3, 20), K = b / a;
      return { ex: he('Dois triângulos semelhantes. Um lado do triângulo pequeno é ' + a + ', e o lado correspondente no grande é ' + b + '. A área do pequeno é ' + S + '. Qual é a área da figura maior?'), steps: [
        { show: 'k = ' + F(b, a), q: 'k = ?', a: K, hint: b + ' ÷ ' + a },
        { show: 'k² = ' + K + '²', q: 'Razão entre as áreas k² = ?', a: K * K, hint: 'A área cresce pela razão de semelhança elevada ao quadrado.' },
        { show: S + ' · ' + K * K, q: 'Área da figura maior = ?', a: S * K * K, hint: 'Multiplicação.' }], fin: S * K * K };
    } });

  T.push({ id: 'zaviot-maagal', em: '🎯', name: 'Ângulos na circunferência', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: CIRC, t: 'Um ângulo central, cujo vértice está no centro da circunferência, é o dobro de um ângulo inscrito no mesmo arco.' },
      { m: he('Inscrito em um diâmetro') + ' = <b class="ok">90°</b>', t: 'Um caso especial: um ângulo inscrito que subtende um diâmetro é sempre um ângulo reto, de noventa graus. Isso acontece porque o ângulo central correspondente tem cento e oitenta graus.' },
      { m: he('Ângulos inscritos no mesmo arco são iguais'), t: 'Todos os ângulos inscritos que subtendem o mesmo arco são iguais entre si.' },
      { m: he('Quadrilátero inscritível:') + ' α + γ = 180°', t: 'Em um quadrilátero com todos os vértices sobre a circunferência, os ângulos opostos somam cento e oitenta graus.' },
      { m: he('Tangente ⊥ raio'), t: 'E a tangente a uma circunferência é perpendicular ao raio no ponto de tangência.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ins = R(15, 85), toCentral = Math.random() < .5;
        return toCentral ? { ex: he('Um ângulo inscrito de ' + ins + '° subtende um arco. Qual é o ângulo central que subtende o mesmo arco?'), steps: [
          { show: '2 · ' + ins + '°', q: 'Ângulo central = ?', a: 2 * ins, hint: 'O ângulo central é o dobro do ângulo inscrito.' }], fin: 2 * ins + '°' }
          : { ex: he('Um ângulo central de ' + 2 * ins + '°. Qual é um ângulo inscrito que subtende o mesmo arco?'), steps: [
          { show: F(2 * ins + '°', 2), q: 'Ângulo inscrito = ?', a: ins, hint: 'O ângulo inscrito é a metade do ângulo central.' }], fin: ins + '°' };
      }
      if (lv === 2) {
        var al = R(40, 140), be = R(40, 140);
        return { ex: he('No quadrilátero inscritível ABCD: ∠A = ' + al + '°, ‏∠B = ' + be + '°. Quanto valem ∠C e ∠D?'), steps: [
          { show: '∠C = 180° − ' + al + '°', q: '∠C = ?', a: 180 - al, hint: 'C é oposto a A.' },
          { show: '∠D = 180° − ' + be + '°', q: '∠D = ?', a: 180 - be, hint: 'D é oposto a B.' }], fin: '∠C = ' + (180 - al) + '°, ∠D = ' + (180 - be) + '°' };
      }
      var x = R(15, 75);
      return { ex: he('AB é um diâmetro de uma circunferência, e C é um ponto da circunferência. ∠CAB = ' + x + '°. Quanto valem ∠ABC e o ângulo central ∠COB?'), steps: [
        { show: '∠ACB', q: 'Quantos graus tem ∠ACB?', a: 90, hint: 'Um ângulo inscrito que subtende um diâmetro.' },
        { show: '∠ABC = 180° − 90° − ' + x + '°', q: '∠ABC = ?', a: 90 - x, hint: 'Os ângulos de um triângulo somam 180°.' },
        { show: '∠COB = 2 · ∠CAB', q: '∠COB = ?', a: 2 * x, hint: '∠CAB é um ângulo inscrito no arco CB, e o ângulo central é o dobro dele.' }], fin: '∠ABC = ' + (90 - x) + '°, ∠COB = ' + 2 * x + '°' };
    } });

  T.push({ id: 'parametr', em: '🎛️', name: 'Análise de função com parâmetro', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² + ' + M('a') + 'x + 3', t: 'Às vezes uma função contém uma letra, um parâmetro, cujo valor não conhecemos. Recebemos informações sobre o gráfico e, a partir delas, encontramos o parâmetro.' },
      { m: he('Extremo em ') + 'x = 2 → f′(2) = 0', t: 'Por exemplo: sabe-se que há um extremo quando x é igual a dois. Em um ponto de extremo, a derivada é zero.' },
      { m: 'f′(x) = 2x + a → 2·2 + a = 0 → a = <b class="ok">−4</b>', t: 'Derive, substitua dois e iguale a zero. Quatro mais a é igual a zero, logo a é igual a menos quatro.' },
      { m: he('Inclinação da tangente em ') + 'x₀ = m → f′(x₀) = m', t: 'O mesmo método: se a inclinação de uma tangente é dada, iguale a derivada no ponto a essa inclinação.' },
      { m: he('O ponto no gráfico') + ' → f(x₀) = y₀', t: 'E se é dado que um ponto pertence ao gráfico, substitua-o na própria função.' }
    ],
    gen: function (lv) {
      var x0 = nz(-4, 4);
      if (lv === 1) {
        var c = R(-9, 9);
        return { ex: 'f(x) = x² + ax ' + (c < 0 ? '− ' + (-c) : '+ ' + c) + '<br>' + he('A função tem um extremo em ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2x + a → f′(" + num(x0) + ') = ' + M('2·' + p(x0)) + ' + a', q: 'Quanto é 2 × ' + p(x0) + '?', a: 2 * x0, hint: 'Multiplicação.' },
          { show: num(2 * x0) + ' + a = 0', q: 'a = ?', a: -2 * x0, hint: 'Passe para o outro lado.' }], fin: 'a = ' + num(-2 * x0) };
      }
      if (lv === 2) {
        var A = nz(-4, 4), B = -2 * A * x0;
        return { ex: 'f(x) = ax² ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + 'x<br>' + he('A função tem um extremo em ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2ax " + (B < 0 ? '− ' : '+ ') + Math.abs(B), q: 'Substitua x = ' + num(x0) + ': f′ = ?·a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + '. Qual é o coeficiente de a?', a: 2 * x0, hint: '2 × ' + p(x0) },
          { show: num(2 * x0) + 'a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + ' = 0', q: 'a = ?', a: A, hint: num(-B) + ' ÷ ' + p(2 * x0) }], fin: 'a = ' + num(A) };
      }
      var cc = R(-9, 9), aa = -3 * x0 * x0;
      return { ex: 'f(x) = x³ + ax ' + (cc < 0 ? '− ' + (-cc) : '+ ' + cc) + '<br>' + he('A função tem um extremo em ') + 'x = ' + num(x0) + '. Quanto vale a, e onde está o segundo ponto de extremo?', steps: [
        { show: "f′(x) = 3x² + a → 3·" + p(x0) + '² + a = 0', q: '3 × ' + p(x0) + '² = ?', a: 3 * x0 * x0, hint: 'Primeiro o quadrado: ' + x0 * x0 + '.' },
        { show: num(3 * x0 * x0) + ' + a = 0', q: 'a = ?', a: aa, hint: 'Passe para o outro lado.' },
        { show: '3x² ' + (aa < 0 ? '− ' + (-aa) : '+ ' + aa) + ' = 0', q: 'Qual é o x do segundo ponto de extremo?', a: -x0, hint: 'x² = ' + x0 * x0 + ', e há duas soluções.' }], fin: 'a = ' + num(aa) + ' · x = ' + num(-x0) };
    } });

  var IND = [
    { name: '1 + 3 + 5 + ... + (2n − 1) = n²', term: function (n) { return 2 * n - 1; }, S: function (n) { return n * n; }, Sname: 'n²' },
    { name: '1 + 2 + 3 + ... + n = ' + F('n(n + 1)', 2), term: function (n) { return n; }, S: function (n) { return n * (n + 1) / 2; }, Sname: 'n(n+1)/2' },
    { name: '1 + 2 + 4 + ... + 2<sup>n − 1</sup> = 2<sup>n</sup> − 1', term: function (n) { return Math.pow(2, n - 1); }, S: function (n) { return Math.pow(2, n) - 1; }, Sname: '2ⁿ − 1' }];
  T.push({ id: 'induktzia', em: '🁢', name: 'Indução', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '🁢🁢🁢🁢🁢', t: 'A indução é como uma fila de dominós. Se o primeiro cai, e cada um que cai derruba o seguinte, então todos caem.' },
      { m: he('Passo 1: verifique para ') + 'n = 1', t: 'O primeiro passo: verifique que a afirmação é verdadeira para n igual a um. Este é o primeiro dominó.' },
      { m: he('Passo 2: suponha para ') + 'n = k ' + he('e prove para ') + 'n = k + 1', t: 'O segundo passo: suponha que a afirmação é verdadeira para um número k, e mostre que então ela também é verdadeira para k mais um. Cada dominó derruba o seguinte.' },
      { m: '1 + 3 + ... + (2k − 1) = k²<br>k² + (2k + 1) = (k + 1)² ✓', t: 'Por exemplo, a soma dos números ímpares. Se até k a soma é k ao quadrado, some o próximo termo, dois k mais um, e você obtém exatamente (k mais um) ao quadrado.' },
      { m: he('Na prática: verifique o passo com números'), t: 'Na prática, vamos verificar este passo com números concretos, para ver por que funciona.' }
    ],
    gen: function (lv) {
      var f = IND[lv - 1], k = R(3, lv === 3 ? 7 : 9);
      return { ex: he('A afirmação:') + ' ' + f.name + '<br>' + he('Verifique o passo de indução para k = ' + k), steps: [
        { show: 'n = 1', q: 'Verifique para n = 1: qual é o lado direito (a fórmula)?', a: f.S(1), hint: 'Substitua 1 na fórmula ' + f.Sname + '.' },
        { show: 'S(' + k + ') = ' + f.Sname.replace(/n/g, k), q: 'Suponha que é verdadeiro para k = ' + k + '. Qual é a soma segundo a fórmula?', a: f.S(k), hint: 'Substitua ' + k + ' na fórmula.' },
        { show: he('Termo número ' + (k + 1)), q: 'Qual é o próximo termo, número ' + (k + 1) + '?', a: f.term(k + 1), hint: 'Substitua ' + (k + 1) + ' na expressão do termo.' },
        { show: f.S(k) + ' + ' + f.term(k + 1), q: 'Some-os. Qual é a nova soma?', a: f.S(k) + f.term(k + 1), hint: 'Adição.' },
        { show: f.Sname.replace(/n/g, k + 1), q: 'E o que a fórmula dá para n = ' + (k + 1) + '? (você deve obter o mesmo número)', a: f.S(k + 1), hint: 'Substitua ' + (k + 1) + '.' }], fin: f.S(k) + ' + ' + f.term(k + 1) + ' = ' + f.S(k + 1) + ' ✓' };
    } });

  T.push({ id: 'nefach-sivuv', em: '🏺', name: 'Volume de um sólido de revolução', grade: '', bg: 1, q: [],
    lesson: [
      { m: 'V = π ∫<sub>a</sub><sup>b</sup> f(x)² dx', t: 'Quando você gira a área sob um gráfico em torno do eixo x, obtém um sólido, como um jarro feito na roda de oleiro. Seu volume: pi vezes a integral do quadrado da função.' },
      { m: he('Cada fatia é um círculo:') + ' π·f(x)²', t: 'Por quê? Cada fatia fina do sólido é um círculo cujo raio é f de x. Sua área é pi r ao quadrado. Some todas as fatias, e isso é a integral.' },
      { m: 'f(x) = √x, 0 ≤ x ≤ 4<br>V = π∫<sub>0</sub><sup>4</sup> x dx = π·8 = <b class="ok">8π</b>', t: 'Exemplo: a raiz quadrada de x, de zero a quatro. Ao quadrado, fica simplesmente x. A integral: x ao quadrado sobre dois, que em quatro dá oito. O volume: oito pi.' },
      { m: he('Cilindro:') + ' f(x) = r → V = πr²·h', t: 'E uma verificação: uma função constante gera um cilindro, e a fórmula dá exatamente o volume do cilindro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = R(1, 6), b = 2 * R(1, 4);
        return { ex: 'f(x) = √(' + lin(k, 0) + '), 0 ≤ x ≤ ' + b + '<br>' + he('Qual é o volume? (escreva o número na frente de π)'), steps: [
          { show: 'f(x)² = ' + lin(k, 0), q: 'f(x)² = ?·x. Qual é o coeficiente?', a: k, hint: 'Elevar ao quadrado elimina a raiz quadrada.' },
          { show: '∫<sub>0</sub><sup>' + b + '</sup> ' + lin(k, 0) + ' dx = ' + F(k + 'x²', 2), q: 'A integral de 0 a ' + b + ' = ?', a: k * b * b / 2, hint: k + ' × ' + b + '² ÷ 2' }], fin: 'V = ' + k * b * b / 2 + 'π' };
      }
      if (lv === 2) {
        var r = R(1, 6), a0 = R(0, 3), b2 = a0 + R(1, 6);
        return { ex: 'f(x) = ' + r + ', ' + a0 + ' ≤ x ≤ ' + b2 + '<br>' + he('Qual é o volume? (o número na frente de π)'), steps: [
          { show: 'f(x)² = ' + r + '²', q: 'f(x)² = ?', a: r * r, hint: r + ' × ' + r },
          { show: b2 + ' − ' + a0, q: 'Comprimento do intervalo (a altura do cilindro) = ?', a: b2 - a0, hint: 'O limite superior menos o limite inferior.' },
          { show: 'π · ' + r * r + ' · ' + (b2 - a0), q: 'O número na frente de π = ?', a: r * r * (b2 - a0), hint: 'Multiplicação.' }], fin: 'V = ' + r * r * (b2 - a0) + 'π' };
      }
      var B = 3 * R(1, 3);
      return { ex: 'f(x) = x, 0 ≤ x ≤ ' + B + '<br>' + he('Qual é o volume? (o número na frente de π, e depois o valor aproximado)'), steps: [
        { show: '∫<sub>0</sub><sup>' + B + '</sup> x² dx = ' + F('x³', 3), q: 'A integral de 0 a ' + B + ' = ?', a: B * B * B / 3, hint: B + '³ ÷ 3' },
        { show: 'V = ' + B * B * B / 3 + 'π', q: 'V ≈ ? (1 casa decimal, π ≈ 3,14159)', a: r1(Math.PI * B * B * B / 3), tol: 0.11, hint: B * B * B / 3 + ' × 3.14159' }], fin: 'V = ' + B * B * B / 3 + 'π ≈ ' + r1(Math.PI * B * B * B / 3) };
    } });

  // סדר הרשימה לפי כיתות
  var ORD = ['kefel', 'hiluk', 'seder', 'shetach', 'asroni', 'shvarim', 'kefel-shvarim', 'memutza', 'achuzim', 'yachas', 'histabrut', 'pilug', 'mishvaa', 'chezkot', 'kav', 'pitagoras', 'maarechet', 'shorashim', 'sidra', 'merchak', 'parabola', 'trigo', 'gdila', 'stiya', 'nigzeret', 'mashik', 'kitzon', 'integral', 'maagal', 'normalit', 'handasit', 'sinusim', 'etz', 'tnua', 'rationalit', 'shoresh-f', 'merchav', 'trig-nigzeret', 'piramida', 'vektor', 'merukav', 'logaritm', 'exp-ln', 'dimyon', 'zaviot-maagal', 'parametr', 'induktzia', 'nefach-sivuv'];
  T.forEach(function (t) { if (t.bg) t.grade = 'Prova ' + t.q.join(' · '); });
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
  lq({ id: 'lq-normal', em: '🔔', name: 'Distribuição normal', topic: 'normalit', gen: function () {
    var c = pick([['O peso de um pacote de café enchido por uma máquina em uma fábrica', 'Gramas', 240, 260, 4, 8, 'os pacotes', 'pacotes', 1], ['A altura de adolescentes de 17 anos em determinada cidade', 'cm', 168, 176, 5, 8, 'os adolescentes', 'adolescentes', 0], ['O tempo de viagem de um ônibus em determinado trajeto', 'Minutos', 35, 50, 3, 6, 'as viagens', 'viagens', 1], ['A nota em um exame nacional', 'Pontos', 62, 70, 6, 10, 'os candidatos', 'candidatos', 0]]);
    var mu = R(c[2], c[3]), sd = R(c[4], c[5]), u = c[1], N = pick([400, 500, 800, 1000, 1200, 2000]);
    var k = pick([1, 2]), up = Math.random() < .5, pA = k === 1 ? 15.87 : 2.27, v = up ? mu + k * sd : mu - k * sd, p = pA / 100;
    var rg = pick([[-1, 1, 68.26], [-2, 1, 81.85], [-1, 2, 81.85], [-2, 2, 95.44], [0, 2, 47.72], [-2, 0, 47.72]]);
    var lo = mu + rg[0] * sd, hi = mu + rg[1] * sd, g = pick([[2.27, -2], [15.87, -1], [15.87, 1], [2.27, 2]]), w = mu + g[1] * sd;
    var cmp = function (gt) { return gt ? 'maior que ' : 'menor que '; };
    return { ex: c[0] + ' segue distribuição normal, com média de ' + mth(mu) + ' ' + u + ' e desvio padrão de ' + mth(sd) + ' ' + u + '.<br>Use o gráfico da distribuição normal nas folhas de fórmulas.', steps: [
      P('U', 'P(X ' + (up ? '>' : '<') + ' ' + v + ')', 'Qual porcentagem de ' + c[6] + ' têm valor ' + cmp(up) + mth(v) + ' ' + u + '?', pA, 'Calcule quantos desvios padrão o valor está da média e some as porcentagens no gráfico.', { tol: 0.02 }),
      P('b (1)', 'P(' + lo + ' < X < ' + hi + ')', 'Qual porcentagem de ' + c[6] + ' estão entre ' + mth(lo) + ' Para ' + mth(hi) + ' ' + u + '?', rg[2], 'Converta cada valor em um número de desvios padrão da média, e some as faixas entre eles.', { tol: 0.02 }),
      P('b (2)', N + ' · ' + rg[2] + '%', 'Verificamos ' + mth(N) + ' ' + c[7] + '. Qual é o número esperado de ' + c[7] + ' com valor entre ' + mth(lo) + ' Para ' + mth(hi) + ' ' + u + '?', N * rg[2] / 100, 'Multiplique o número de ' + c[6] + ' pela porcentagem da parte b (1).', { tol: 1 }),
      P('C', 'P(X ' + (g[1] > 0 ? '>' : '<') + ' w) = ' + g[0] + '%', 'Sabe-se que ' + mth(g[0] + '%') + ' de ' + c[6] + ' têm valor ' + cmp(g[1] > 0) + mth('w') + '. Encontre ' + mth('w') + '.', w, 'Encontre no gráfico quantos desvios padrão correspondem a essa porcentagem.'),
      P('D', '2 · p · (1 − p)', 'Escolhemos aleatoriamente 2 ' + c[7] + '. Qual é a probabilidade de exatamente ' + (c[8] ? 'um deles' : 'um deles') + ' têm valor ' + cmp(up) + mth(v) + ' ' + u + '? (4 casas decimais)', 2 * p * (1 - p), 'p é a probabilidade da parte a (em forma decimal). Exatamente um: p(1 − p) + (1 − p)p.', { tol: 0.001 })] };
  } });

  lq({ id: 'lq-regression', em: '📍', name: 'Reta de regressão e correlação', topic: 'regresia', gen: function () {
    var pos = Math.random() < .5, h = pick([2, 4]), x0 = pos ? R(14, 20) : R(20, 30), b1 = pos ? R(2, 5) : -R(2, 4), b0 = pos ? R(5, 30) : R(200, 260);
    var cx = pos ? ['Temperatura ao meio-dia (°C)', 'Número de sorvetes vendidos', 'Um quiosque perto da praia registrou, ao longo de seis dias, a temperatura ao meio-dia (x) e o número de sorvetes vendidos naquele dia (y).'] : ['Preço do ingresso (₪)', 'Número de ingressos vendidos', 'Um teatro testou seis preços diferentes de ingresso para uma peça (x) e registrou quantos ingressos foram vendidos a cada noite (y).'];
    var sc = R(3, 6), e = shuf([-2, -1, 0, 0, 1, 2]).map(function (v) { return v * sc; }), xs = [], ys = [], i;
    for (i = 0; i < 6; i++) { xs.push(x0 + i * h); ys.push(b0 + b1 * xs[i] + e[i]); }
    var mx = x0 + 2.5 * h, my = b0 + b1 * mx, sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < 6; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); sxy += (xs[i] - mx) * (ys[i] - my); }
    var sx = rd(Math.sqrt(sxx / 6), 2), sy = rd(Math.sqrt(syy / 6), 2), r = rd(sxy / Math.sqrt(sxx * syy), 3);
    if (Math.abs(r) < 0.75 || Math.abs(r) > 0.985) return LQ['lq-regression'].gen(); // מתאם חזק אבל לא מושלם, כמו בבחינות
    var slope = r * sy / sx, sl2 = rd(slope, 2), icp = my - sl2 * mx, xq = x0 + h * R(0, 4) + h / 2;
    return { ex: cx[2] + lqT([['x · ' + cx[0]].concat(xs), ['y · ' + cx[1]].concat(ys)]), steps: [
      P('a (1)', 'x̄ = Σx / 6', 'Encontre a média de x.', mx, 'Some os seis valores e divida por 6.'),
      P('a (2)', 'ȳ = Σy / 6', 'Encontre a média de y.', my, 'Some os seis valores e divida por 6.'),
      P('No ', 'b = r · σ<sub>y</sub> / σ<sub>x</sub>', 'Encontre a inclinação da reta de regressão de y em função de x (2 casas decimais).', slope, 'Multiplique r por σy e divida por σx.', { tol: 0.03, given: 'Dado: ' + mth('σ<sub>x</sub> = ' + sx) + ', ' + mth('σ<sub>y</sub> = ' + sy) + ', ' + mth('r = ' + num(r)) + '.' }),
      P('C', 'a = ȳ − b · x̄', 'Encontre o intercepto no eixo y da reta de regressão (o valor de a na equação y = bx + a).', icp, 'Substitua o ponto das médias (x̄, ȳ), que está sempre na reta de regressão.', { tol: 0.4 }),
      P('D', 'ŷ = b · ' + xq + ' + a', 'De acordo com a reta de regressão, qual é o valor esperado de y quando x = ' + mth(xq) + '?', icp + sl2 * xq, 'Substitua x na equação da reta de regressão.', { tol: 0.6 })] };
  } });

  lq({ id: 'lq-prob-tree', em: '🌳', name: 'Probabilidade: diagramas de árvore e probabilidade condicional', topic: 'etz', gen: function () {
    var pA = pick([20, 30, 40, 60, 70]), qA = R(5, 9) * 10, qB; do { qB = R(4, 8) * 10; } while (qB === qA);
    var both = pA * qA, pass = both + (100 - pA) * qB, pp = pass / 10000;
    var c = pick([['estuda na trilha de ciências', 'foi aprovado no exame de seleção para o programa de honras', 'foi aprovado no exame de seleção', 'estuda na trilha de ciências'], ['vão à escola de ônibus', 'chegam no horário à primeira aula', 'chega no horário à primeira aula', 'vai de ônibus'], ['participa de um clube esportivo', 'foi aprovado no teste de aptidão física', 'foi aprovado no teste de aptidão física', 'participa de um clube esportivo']]);
    return { ex: 'Em uma escola grande, ' + mth(pA + '%') + ' dos alunos ' + c[0] + '.<br>Dos alunos que ' + c[0] + ', ' + mth(qA + '%') + ' ' + c[1] + '.<br>Dos alunos restantes, ' + mth(qB + '%') + ' ' + c[1] + '.<br>Um aluno é escolhido ao acaso.', steps: [
      P('U', pA / 100 + ' · ' + qA / 100, 'Qual é a probabilidade de que o aluno ' + c[3] + ' e também ' + c[2] + '?', both / 10000, 'Multiplique ao longo do ramo da árvore.'),
      P('No ', 'P(' + c[2] + ')', 'Qual é a probabilidade de que o aluno ' + c[2] + '?', pp, 'Some os dois ramos em que o aluno ' + c[2] + '.'),
      PF('C', 'P(A | B) = P(A ∩ B) / P(B)', 'Sabe-se que o aluno escolhido ' + c[2] + '. Qual é a probabilidade de que esse aluno ' + c[3] + '?', both, pass, 'Divida a resposta da parte a pela resposta da parte b.', { tol: 0.005 }),
      P('D', '2 · p · (1 − p)', '2 alunos são escolhidos ao acaso. Qual é a probabilidade de que exatamente um deles ' + c[2] + '? (4 casas decimais)', 2 * pp * (1 - pp), 'p é a resposta da parte b. Exatamente um: p(1 − p) + (1 − p)p.', { tol: 0.0006 })] };
  } });

  lq({ id: 'lq-bernoulli', em: '🎯', name: 'Fórmula de Bernoulli', topic: 'bernoulli', gen: function () {
    var p = pick([.2, .3, .4, .6, .7, .8]), n = pick([4, 5, 6]), k = R(1, n - 1);
    var pk = choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k), p1 = 1 - Math.pow(1 - p, n), m = Math.ceil(Math.log(0.01) / Math.log(1 - p) - 1e-9);
    return { ex: 'Uma jogadora de basquete converte cada lance livre com probabilidade ' + mth(p) + ', independentemente dos outros lances.<br>Em um jogo, ela faz ' + mth(n) + ' lances livres.', steps: [
      P('U', 'P(X = ' + k + ') = C(' + n + ',' + k + ') · ' + p + '<sup>' + k + '</sup> · ' + rd(1 - p, 1) + '<sup>' + (n - k) + '</sup>', 'Qual é a probabilidade de que ela converta exatamente ' + mth(k) + ' lances? (3 casas decimais)', pk, 'Fórmula de Bernoulli: o número de combinações vezes p elevado à potência dos sucessos vezes (1 − p) elevado à potência dos fracassos.', { tol: 0.0011 }),
      P('No ', '1 − P(X = 0)', 'Qual é a probabilidade de que ela converta pelo menos um lance? (3 casas decimais)', p1, 'O complementar de "pelo menos um" é "nenhum".', { tol: 0.0011 }),
      P('C', 'P(X = ' + k + ' | X ≥ 1)', 'Sabe-se que ela converteu pelo menos um lance. Qual é a probabilidade de que ela tenha convertido exatamente ' + mth(k) + '? (3 casas decimais)', pk / p1, 'Divida a resposta da parte a pela resposta da parte b.', { tol: 0.002 }),
      P('D', '1 − ' + rd(1 - p, 1) + '<sup>m</sup> > 0.99', 'Qual é o menor número de lances que ela precisa arremessar para que a probabilidade de converter pelo menos um seja maior que 0,99?', m, 'Resolva ' + rd(1 - p, 1) + '^m < 0,01 usando logaritmo, e arredonde para cima.')] };
  } });

  lq({ id: 'lq-cards', em: '🃏', name: 'Probabilidade: escolha de cartas', topic: 'histabrut', gen: function () {
    var n = R(3, 5), m = R(2, 4), pairs = [], i, j;
    for (i = 1; i <= n; i++) for (j = 0; j < m; j++) pairs.push([i, j]);
    var N = n * m, x = R(1, n), y = R(0, m - 1), same = pairs.filter(function (q) { return q[0] === q[1]; }).length;
    var sums = {}; pairs.forEach(function (q) { sums[q[0] + q[1]] = (sums[q[0] + q[1]] || 0) + 1; });
    var ss = Object.keys(sums).filter(function (s) { return sums[s] >= 2; }), s = +(ss.length ? pick(ss) : pick(Object.keys(sums)));
    var t = R(3, n + m - 2), ge = pairs.filter(function (q) { return q[0] + q[1] >= t; }).length;
    var cards = function (a) { return a.map(function (v) { return '<b style="display:inline-block;border:1px solid currentColor;border-radius:6px;padding:0 .4em;margin:0 .1em">' + v + '</b>'; }).join(''); };
    var A = [], B = []; for (i = 1; i <= n; i++) A.push(i); for (j = 0; j < m; j++) B.push(j);
    return { ex: 'Roni tem ' + mth(n) + ' cartas: ' + mth(cards(A)) + '. Shira tem ' + mth(m) + ' cartas: ' + mth(cards(B)) + '.<br>Roni escolhe uma de suas cartas ao acaso, e depois Shira escolhe uma de suas cartas ao acaso.', steps: [
      PF('U', 'P = ' + F(1, n) + ' · ' + F(1, m), 'Qual é a probabilidade de que Roni escolha a carta ' + mth(x) + ' e Shira escolha a carta ' + mth(y) + '?', 1, N, 'Multiplique as duas probabilidades, porque as escolhas são independentes.'),
      PF('No ', 'Número de pares: ' + n + ' · ' + m + ' = ' + N, 'Qual é a probabilidade de que os dois escolham uma carta com o mesmo número?', same, N, 'Conte os pares com números iguais e divida pelo número total de pares.'),
      PF('C', 'Soma = ' + s, 'Qual é a probabilidade de que a soma dos dois números seja ' + mth(s) + '?', sums[s], N, 'Faça uma tabela com todos os pares e conte os que têm soma ' + s + '.'),
      PF('D', 'Soma ≥ ' + t, 'Qual é a probabilidade de que a soma dos dois números seja ' + mth(t) + ' ou mais?', ge, N, 'Na tabela, conte os pares cuja soma é ' + t + ' ou mais.')] };
  } });

  lq({ id: 'lq-seker', em: '📋', name: 'Dados de uma tabela e de uma pesquisa', topic: 'histabrut', gen: function () {
    var by = R(15, 60), bn = R(15, 60), gy = R(15, 60), gn = R(15, 60), N = by + bn + gy + gn;
    var qq = pick(['Você faz trabalho voluntário na comunidade?', 'Você vai a pé para a escola?', 'Você pratica esportes pelo menos duas vezes por semana?']);
    return { ex: 'Em uma pesquisa escolar, os alunos do 11º ano foram perguntados: "' + qq + '". Os resultados estão na tabela:' + lqT([['', 'Sim', 'Não'], ['Meninos', by, bn], ['Meninas', gy, gn]]), steps: [
      P('U', by + ' + ' + bn + ' + ' + gy + ' + ' + gn, 'Quantos alunos participaram da pesquisa?', N, 'Some todos os números da tabela.'),
      P('No ', F(gy, gy + gn) + ' · 100', 'Qual porcentagem das meninas respondeu "sim"? (1 casa decimal)', 100 * gy / (gy + gn), 'Divida o número de meninas que respondeu sim pelo total de meninas e multiplique por 100.', { tol: 0.06 }),
      PF('C', 'P = ' + F('Meninos que responderam não', 'Todos os alunos'), 'Um aluno que participou da pesquisa é escolhido ao acaso. Qual é a probabilidade de que seja um menino que respondeu "não"?', bn, N, 'O número de meninos que respondeu não, dividido pelo total de alunos.', { tol: 0.005 }),
      PF('D', 'P = ' + F('Meninas que responderam sim', 'Todos que responderam sim'), 'Sabe-se que o aluno escolhido respondeu "sim". Qual é a probabilidade de que seja uma menina?', gy, gy + by, 'Olhe apenas para a coluna "sim".', { tol: 0.005 })] };
  } });

  lq({ id: 'lq-stat6', em: '📊', name: 'Média e mediana', topic: 'memutza', gen: function () {
    var ts = [], i; for (i = 0; i < 5; i++) ts.push(R(80, 99));
    var pc = pick([5, 10]); ts[0] = pc === 5 ? pick([80, 100]) : pick([80, 90, 100]);
    var s5 = ts.reduce(function (a, b) { return a + b; }, 0), t6 = rd(ts[0] * (1 - pc / 100), 2), all = ts.concat([t6]).sort(function (a, b) { return a - b; });
    var s6 = s5 + t6, med = (all[2] + all[3]) / 2, G = Math.floor(s6 / 6) - 1, need = rd(7 * G - s6, 2);
    return { ex: 'Noa treina para a corrida de 400 metros. A tabela mostra os tempos dela (em segundos) em cinco corridas:' + lqT([['ritzah (corrida)', 1, 2, 3, 4, 5], ['Tempo (segundos)'].concat(ts)]), steps: [
      P('U', '(' + ts.join(' + ') + ') / 5', 'Encontre o tempo médio das cinco corridas.', s5 / 5, 'Some tudo e divida por 5.'),
      P('No ', ts[0] + ' · ' + rd(1 - pc / 100, 2), 'Na sexta corrida, o tempo de Noa foi ' + mth(pc + '%') + ' mais curto que o tempo da primeira corrida. Qual foi o tempo dela na sexta corrida?', t6, 'Mais curto em ' + pc + '% significa ' + (100 - pc) + '% do primeiro tempo.'),
      P('C', 'Coloque os 6 tempos em ordem', 'Encontre a mediana das seis corridas.', med, 'Com um número par de valores, a mediana é a média dos dois valores centrais.'),
      P('D', '7 · ' + G + ' − ' + rd(s6, 2), 'Noa quer que a média de sete corridas seja de ' + mth(G) + ' segundos. Qual deve ser o tempo dela na sétima corrida?', need, 'A soma dos 7 tempos deve ser 7 vezes a média desejada. Subtraia a soma dos seis tempos.')] };
  } });

  lq({ id: 'lq-stiya', em: '📉', name: 'Frequência, mediana e desvio padrão', topic: 'stiya', gen: function () {
    var v0 = R(0, 2), vs = [0, 1, 2, 3, 4].map(function (i) { return v0 + i; }), fs = vs.map(function () { return R(2, 9); });
    var N = fs.reduce(function (a, b) { return a + b; }, 0), S = 0, i; for (i = 0; i < 5; i++) S += vs[i] * fs[i];
    var mean = S / N, ss = 0; for (i = 0; i < 5; i++) ss += fs[i] * (vs[i] - mean) * (vs[i] - mean);
    var sd = Math.sqrt(ss / N), list = []; for (i = 0; i < 5; i++) for (var j = 0; j < fs[i]; j++) list.push(vs[i]);
    var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2, add = R(1, 3);
    return { ex: 'Alunos de uma turma foram perguntados quantos livros leram no último mês. Os resultados estão na tabela:' + lqT([['Número de livros'].concat(vs), ['Número de alunos'].concat(fs)]), steps: [
      P('U', fs.join(' + '), 'Quantos alunos responderam à pergunta?', N, 'Some as frequências.'),
      PF('No ', 'x̄ = Σx·f / N', 'Encontre a média de livros (2 casas decimais).', S, N, 'Multiplique cada valor pela sua frequência, some e divida pelo número de alunos.', { tol: 0.011 }),
      P('C', 'O termo central de ' + N, 'Encontre a mediana.', med, 'Coloque em ordem de grandeza. ' + (N % 2 ? 'O termo central está na posição ' + (N + 1) / 2 + '.' : 'Média dos termos nas posições ' + N / 2 + ' e ' + (N / 2 + 1) + '.')),
      P('D', 'σ = √(Σ(x − x̄)²·f / N)', 'Encontre o desvio padrão (2 casas decimais).', sd, 'Para cada valor: o quadrado da diferença em relação à média, multiplicado pela frequência. Some, divida por N e tire a raiz quadrada.', { tol: 0.02 }),
      P('e (1)', 'x̄ + ' + add, 'No mês seguinte, cada aluno leu exatamente ' + mth(add) + ' livros a mais. Qual é a nova média? (2 casas decimais)', mean + add, 'Quando o mesmo número é somado a todos os valores, a média também aumenta esse mesmo valor.', { tol: 0.011 }),
      P('e (2)', 'Novo σ = ?', 'E qual é o novo desvio padrão? (2 casas decimais)', sd, 'A dispersão em torno da média não mudou.', { tol: 0.02 })] };
  } });

  // ---------- גאומטריה אנליטית ומעגל ----------
  lq({ id: 'lq-circle', em: '⭕', name: 'Circunferência e tangente', topic: 'maagal', gen: function () {
    var a = R(-4, 5), b = R(-4, 5), k = pick([1, 1, 2]), bs = pick([[3, 4], [4, 3]]), dx = bs[0] * k * pick([1, -1]), dy = bs[1] * k * pick([1, -1]);
    var r = 5 * k, xA = a + dx, yA = b + dy;
    return { ex: 'Dada uma circunferência com centro no ponto ' + mth('M' + pt(a, b)) + '. A circunferência passa pelo ponto ' + mth('A' + pt(xA, yA)) + '.<br>O segmento ' + mth('AB') + ' é um diâmetro da circunferência.', steps: [
      P('U', 'R = MA = √((' + xA + ' − ' + p(a) + ')² + (' + yA + ' − ' + p(b) + ')²)', 'Encontre o raio da circunferência.', r, 'O raio é a distância entre o centro M e o ponto A.'),
      P('No ', '(x ' + (a < 0 ? '+ ' + (-a) : '− ' + a) + ')² + (y ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')² = ?', 'Escreva a equação da circunferência. Qual é o número do lado direito?', r * r, 'O lado direito é R².'),
      P('c (1)', 'M = ponto médio de AB', 'Encontre a coordenada x do ponto B.', 2 * a - xA, 'M é o ponto médio do diâmetro, então x_B = 2·x_M − x_A.'),
      P('c (2)', 'y<sub>B</sub> = 2y<sub>M</sub> − y<sub>A</sub>', 'Encontre a coordenada y do ponto B.', 2 * b - yA, 'Da mesma forma que para a coordenada x.'),
      PF('D', 'm<sub>MA</sub> · m<sub>tangente</sub> = −1', 'Uma tangente à circunferência é traçada pelo ponto A. Qual é o coeficiente angular da tangente?', -dx, dy, 'A tangente é perpendicular ao raio MA. Encontre o coeficiente angular de MA, tome o inverso e troque o sinal.'),
      PF('Um ', 'y − ' + p(yA) + ' = m(x − ' + p(xA) + ')', 'A tangente cruza o eixo y no ponto K. Encontre a coordenada y de K.', yA * dy + dx * xA, dy, 'Substitua x = 0 na equação da tangente.')] };
  } });

  lq({ id: 'lq-anakh', em: '📐', name: 'Mediatriz e losango', topic: 'merchak', gen: function () {
    var d = R(-3, 6), bs = pick([[3, 4], [4, 3]]), pp = bs[0] * pick([1, -1]), q = bs[1] * pick([1, -1]), t = pick([1, 2, -1, -2]), s = pick([1, 1, 2]);
    var Mx = -q * t, My = d + pp * t, xA = Mx - s * pp, yA = My - s * q, xB = Mx + s * pp, yB = My + s * q;
    return { ex: 'Dados os pontos ' + mth('A' + pt(xA, yA)) + ' e ' + mth('B' + pt(xB, yB)) + '.<br>A reta ' + mth('ℓ') + ' é a mediatriz do segmento ' + mth('AB') + '. A reta ' + mth('ℓ') + ' cruza o eixo y no ponto ' + mth('D') + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Encontre o coeficiente angular do segmento AB.', yB - yA, xB - xA, 'A diferença em y dividida pela diferença em x.'),
      P('b (1)', 'M = ponto médio de AB', 'Encontre a coordenada x de M, o ponto médio do segmento AB.', Mx, 'A média das coordenadas x de A e B.'),
      P('b (2)', 'y<sub>M</sub> = ' + F('y<sub>A</sub> + y<sub>B</sub>', 2), 'Encontre a coordenada y de M.', My, 'A média das coordenadas y.'),
      PF('C', 'm<sub>ℓ</sub> · m<sub>AB</sub> = −1', 'Qual é o coeficiente angular da reta ℓ?', -pp, q, 'ℓ é perpendicular a AB: inverta a fração e troque o sinal.'),
      P('D', 'y − ' + p(My) + ' = m<sub>ℓ</sub>(x − ' + p(Mx) + ')', 'Encontre a coordenada y do ponto D.', d, 'ℓ passa por M. Substitua x = 0.'),
      P('e (1)', 'AB = √(Δx² + Δy²)', 'Encontre o comprimento do segmento AB.', 10 * s, 'A fórmula da distância entre dois pontos.'),
      P('e (2)', 'S = ' + F('AB · MD', 2), 'Calcule a área do triângulo ABD.', 25 * s * Math.abs(t), 'DM é a altura em relação ao lado AB, porque ℓ é perpendicular a AB. Encontre o comprimento de DM.'),
      P('e', 'M = ponto médio de DE', 'O ponto E está posicionado de modo que o quadrilátero ADBE seja um losango. Encontre a coordenada x de E.', 2 * Mx, 'As diagonais de um losango se cortam ao meio, então M também é o ponto médio de DE.')] };
  } });

  lq({ id: 'lq-kav3', em: '📈', name: 'A reta', topic: 'kav', gen: function () {
    var x1 = R(-4, 4), y1 = R(-4, 5), k = pick([1, 2]), bs = pick([[3, 4], [4, 3], [3, -4], [4, -3]]), x2 = x1 + bs[0] * k, y2 = y1 + bs[1] * k, c = nz(-6, 8);
    return { ex: 'A reta ' + mth('ℓ') + ' passa pelos pontos ' + mth('A' + pt(x1, y1)) + ' e ' + mth('B' + pt(x2, y2)) + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Encontre o coeficiente angular da reta ℓ.', y2 - y1, x2 - x1, 'A diferença em y dividida pela diferença em x.'),
      PF('No ', 'y = mx + n', 'A equação da reta é y = mx + n. Encontre n.', y1 * (x2 - x1) - (y2 - y1) * x1, x2 - x1, 'Substitua o ponto A e o coeficiente angular, e encontre n.'),
      P('C', 'AB = √(Δx² + Δy²)', 'Encontre o comprimento do segmento AB.', 5 * k, 'A fórmula da distância entre dois pontos.'),
      P('D', 'x<sub>M</sub> = ' + F('x<sub>A</sub> + x<sub>B</sub>', 2), 'Encontre a coordenada x do ponto médio do segmento AB.', (x1 + x2) / 2, 'A média das coordenadas x.'),
      PF('Um ', 'y = mx + ' + num(c), 'Pelo ponto ' + mth('C' + pt(0, c)) + ' traça-se uma reta paralela a ℓ. Encontre a coordenada x do ponto onde ela cruza o eixo x.', -c * (x2 - x1), y2 - y1, 'Retas paralelas têm o mesmo coeficiente angular. Substitua y = 0.')] };
  } });

  lq({ id: 'lq-lp', em: '🏭', name: 'Programação linear', topic: 'tichnun-lineari', gen: function () {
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
    var c = pick([['Mesas', 'Cadeiras', 'marcenaria', 'pintura'], ['bolos de chocolate', 'cheesecakes', 'preparo da massa', 'assamento'], ['mochilas', 'estojos', 'corte', 'costura']]);
    return { ex: 'Uma pequena fábrica produz ' + c[0] + ' e ' + c[1] + '. Seja x o número de ' + c[0] + ' e y o número de ' + c[1] + ' produzidos por semana.<br>' +
      lqT([['', 'Horas de ' + c[2], 'Horas de ' + c[3], 'Lucro (₪)'], [c[0], a1, a2, p1], [c[1], b1, b2, p2], ['Disponível por semana', T1, T2, '']]) +
      'A região viável tem quatro vértices: ' + mth('O(0, 0)') + ', ' + mth('A') + ' no eixo y, ' + mth('B') + ' no eixo x, e ' + mth('C') + ' o ponto de interseção das duas restrições.', steps: [
      P('U', a1 + 'x + ' + b1 + 'y ≤ ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y ≤ ' + T2, 'Encontre a coordenada y do vértice A.', yA, 'Substitua x = 0 nas duas restrições. A restrição que dá o menor valor é a que limita.'),
      P('No ', 'y = 0', 'Encontre a coordenada x do vértice B.', xB, 'Substitua y = 0 nas duas restrições e pegue o menor valor.'),
      P('c (1)', a1 + 'x + ' + b1 + 'y = ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y = ' + T2, 'Resolva o sistema de equações. Qual é a coordenada x de C?', cx, 'Resolva um sistema de duas equações (eliminação ou substituição).'),
      P('c (2)', 'C(' + cx + ', ?)', 'E qual é a coordenada y de C?', cy, 'Substitua x em uma das equações.'),
      P('D', 'P = ' + p1 + 'x + ' + p2 + 'y', 'A função objetivo é o lucro. Qual é o lucro semanal máximo?', p1 * cx + p2 * cy, 'Substitua cada vértice na função de lucro e escolha o maior.'),
      P('Um ', 'P(A) = ' + p2 + ' · ' + yA, 'Se a fábrica produzir apenas ' + c[1] + ', o máximo possível, qual será o lucro?', p2 * yA, 'Este é o vértice A.')] };
  } });

  // ---------- חשבון דיפרנציאלי ואינטגרלי ----------
  lq({ id: 'lq-poly', em: '⛰️', name: 'Análise de polinômios', topic: 'kitzon', gen: function () {
    var pp = R(-3, 1), j = pick([1, 2]), q = pp + 2 * j, a = -3 * (pp + q) / 2, c = 3 * pp * q, d = R(-6, 6);
    var cs = [1, a, c, d], f = function (x) { return pv(cs, x); };
    var shown = 'x³ + ax²' + (c ? sgn(c, (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x') : '') + (d ? sgn(d, Math.abs(d)) : '');
    return { ex: 'Dada a função ' + mth('f(x) = ' + shown) + '. ' + mth('a') + ' é um parâmetro.<br>A função tem um ponto extremo onde ' + mth('x = ' + num(pp)) + '.', steps: [
      P('U', "f′(x) = 3x² + 2ax" + (c ? sgn(c, Math.abs(c)) : '') + ' , f′(' + num(pp) + ') = 0', 'Encontre o valor de a.', a, 'Em um ponto extremo a derivada é zero. Substitua x = ' + num(pp) + ' na derivada.'),
      P('No ', "f′(x) = " + poly([3, 2 * a, c]) + ' = 0', 'Encontre a coordenada x do segundo ponto extremo.', q, 'Resolva a equação do segundo grau. Uma solução já é conhecida.'),
      P('c (1)', 'f(' + num(pp) + ') = ?', 'Encontre a coordenada y do ponto de máximo.', f(pp), 'O coeficiente de x³ é positivo, então o máximo está no ponto da esquerda. Substitua na função.'),
      P('c (2)', 'f(' + num(q) + ') = ?', 'Encontre a coordenada y do ponto de mínimo.', f(q), 'Substitua a coordenada x do mínimo na função.'),
      P('D', 'g(x) = ' + poly([3, 2 * a, c]), 'Dada a função g(x) = f′(x). Calcule a área delimitada entre o gráfico de g e o eixo x.', 4 * j * j * j, 'g é zero nos dois pontos extremos de f. A área é |f(' + num(q) + ') − f(' + num(pp) + ')|, porque f é uma primitiva de g.')] };
  } });

  lq({ id: 'lq-rational', em: '🎢', name: 'Análise de função racional', topic: 'rationalit', gen: function () {
    var k = R(1, 5), h = pick([1, 2]), a = h === 1 ? pick([2, 3, 4, 6, 8]) : pick([4, 8, 12, 16]), s = h === 1 ? -2 * a : -a / 4;
    return { ex: 'Dada a função ' + mth('f(x) = ' + F('a', '(x − ' + k + ')²')) + ', definida no domínio ' + mth('x ≠ ' + k) + '. ' + mth('a') + ' é um parâmetro positivo.<br>Sabe-se que no ponto onde ' + mth('x = ' + (k + h)) + ', o coeficiente angular da tangente ao gráfico da função é ' + mth(num(s)) + '.', steps: [
      P('U', "f′(x) = " + F('−2a', '(x − ' + k + ')³'), 'Encontre o valor de a.', a, 'Substitua x = ' + (k + h) + ' na derivada e iguale a ' + num(s) + '.'),
      P('b (1)', 'x = ?', 'Qual é a equação da assíntota vertical? Escreva o número (x = ?).', k, 'O denominador é igual a zero.'),
      P('b (2)', 'y = ?', 'Qual é a equação da assíntota horizontal? Escreva o número (y = ?).', 0, 'O que acontece com f quando x fica muito grande?'),
      PF('C', 'f(0) = ' + F(a, '(0 − ' + k + ')²'), 'Encontre a coordenada y do ponto onde o gráfico cruza o eixo y.', a, k * k, 'Substitua x = 0.'),
      PF('D', 'y − f(' + (k + h) + ') = ' + num(s) + '(x − ' + (k + h) + ')', 'A tangente ao gráfico no ponto onde x = ' + mth(k + h) + ' cruza o eixo x. Encontre a coordenada x do ponto de interseção.', 2 * k + 3 * h, 2, 'Encontre f(' + (k + h) + '), escreva a equação da tangente e substitua y = 0.'),
      PF('Um ', '∫<sub>' + (k + 1) + '</sub><sup>' + (k + 2) + '</sup> ' + F(a, '(x − ' + k + ')²') + ' dx', 'Calcule a área delimitada pelo gráfico da função, pelo eixo x e pelas retas x = ' + mth(k + 1) + ' e x = ' + mth(k + 2) + '.', a, 2, 'Primitiva: −a/(x − ' + k + ').')] };
  } });

  lq({ id: 'lq-kitzon', em: '▭', name: 'Problema de otimização: retângulo sob uma parábola', topic: 'kitzon', gen: function () {
    var m = pick([2, 3]), c = 3 * m * m;
    return { ex: 'Dada a função ' + mth('f(x) = ' + c + ' − x²') + '.<br>O retângulo ' + mth('ABCD') + ' é construído de modo que os vértices ' + mth('A') + ' e ' + mth('B') + ' estejam no eixo x, e os vértices ' + mth('C') + ' e ' + mth('D') + ' estejam sobre o gráfico da função (' + mth('C') + ' no primeiro quadrante, ' + mth('D') + ' no segundo quadrante).<br>Seja ' + mth('t') + ' a coordenada x do vértice ' + mth('C') + '.', steps: [
      P('U', 'S = 2t · (' + c + ' − t²)', 'Qual é a área do retângulo quando t = 1?', 2 * (c - 1), 'A largura do retângulo é 2t, e a altura é f(t).'),
      P('No ', "S′(t) = " + 2 * c + ' − 6t² = 0', 'Encontre o valor de t para o qual a área do retângulo é máxima.', m, 'Derive S(t), iguale a zero e resolva (t é positivo).'),
      P('C', 'S(' + m + ') = ?', 'Qual é a área máxima do retângulo?', 4 * m * m * m, 'Substitua t na expressão da área.'),
      P('D', 'P = 2 · 2t + 2(' + c + ' − t²)', 'Qual é o perímetro do retângulo de área máxima?', 4 * m + 4 * m * m, 'Duas larguras e duas alturas.'),
      P('e (1)', "P′(t) = 4 − 4t = 0", 'Encontre o valor de t para o qual o perímetro do retângulo é máximo.', 1, 'Derive a função do perímetro e iguale a zero.'),
      P('e (2)', 'P(1) = ?', 'Qual é o perímetro máximo?', 2 * c + 2, 'Substitua t = 1 na função do perímetro.')] };
  } });

  lq({ id: 'lq-sqrt', em: '🌱', name: 'Análise de função com raiz quadrada', topic: 'shoresh-f', gen: function () {
    var m = R(1, 5), a = 3 * m, s; do { s = R(-2, 8); } while (s === 2 * m);
    var k = 2 * m - s;
    return { ex: 'Dada a função ' + mth('f(x) = x · √(' + a + ' − x)') + '.', steps: [
      P('U', a + ' − x ≥ 0', 'O domínio da função é x ≤ ?. Escreva o número.', a, 'A expressão dentro da raiz quadrada não pode ser negativa.'),
      P('b (1)', "f′(x) = " + F(2 * a + ' − 3x', '2√(' + a + ' − x)'), 'Encontre a coordenada x do ponto extremo interior de f.', 2 * m, 'Derive como produto, reduza ao mesmo denominador e iguale o numerador a zero.'),
      P('b (2)', 'f(' + 2 * m + ') = ' + 2 * m + ' · √' + m, 'Encontre a coordenada y do ponto extremo (2 casas decimais).', 2 * m * Math.sqrt(m), 'Substitua na função.', { tol: 0.011 }),
      P('C', 'g(x) = f(x + k)', 'Dada a função g(x) = f(x + k), onde k é um parâmetro. A função g tem um máximo interno no ponto em que x = ' + mth(num(s)) + '. Encontre k.', k, 'O gráfico de g é o gráfico de f deslocado k para a esquerda. O ponto de máximo se desloca de ' + 2 * m + ' Para ' + num(s) + '.'),
      P('D', 'x + ' + p(k) + ' ≤ ' + a, 'O domínio de g é x ≤ ?. Escreva o número.', a - k, 'Substitua x por x + k na condição da parte a.')] };
  } });

  lq({ id: 'lq-trigf', em: '〰️', name: 'Análise de função trigonométrica', topic: 'trig-nigzeret', gen: function () {
    var A = pick([2, 4, 6]), fmax = A * (Math.sqrt(3) / 2 - Math.PI / 6), I = 2 * A - A * Math.PI * Math.PI / 4;
    return { ex: 'Dada a função ' + mth('f(x) = ' + A + 'sin x − ' + (A / 2 === 1 ? '' : A / 2) + 'x') + ' no domínio ' + mth('0 ≤ x ≤ 2π') + '.', steps: [
      P('U', "f′(x) = " + A + 'cos x − ' + A / 2, 'Qual é o coeficiente angular da tangente ao gráfico da função no ponto em que x = 0?', A / 2, 'Substitua x = 0 na derivada. cos 0 = 1.'),
      PF('b (1)', 'cos x = ' + F(1, 2), 'Encontre a coordenada x do primeiro ponto extremo. Escreva quantas vezes π (por exemplo, 1/4 para π/4).', 1, 3, 'Há duas soluções no domínio: π/3 e 2π − π/3.'),
      PF('b (2)', 'x = 2π − ' + F('π', 3), 'Encontre a coordenada x do segundo ponto extremo, como múltiplo de π.', 5, 3, 'A segunda solução de cos x = 1/2 no domínio.'),
      P('C', 'f(' + F('π', 3) + ') = ' + A + ' · ' + F('√3', 2) + ' − ' + F(A / 2 + 'π', 3), 'Encontre a coordenada y do ponto de máximo (2 casas decimais).', fmax, 'f′ é positiva antes de π/3 e negativa depois, portanto isto é um máximo. Substitua.', { tol: 0.011 }),
      P('D', '∫<sub>0</sub><sup>π</sup> f(x) dx', 'Calcule a integral de f de 0 a π (2 casas decimais).', I, 'Primitiva: −' + A + 'cos x − ' + F(A / 2 + 'x²', 2) + '.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-exp', em: '🧪', name: 'Função exponencial', topic: 'exp-ln', gen: function () {
    var a = R(1, 3), e = Math.E;
    return { ex: 'Dada a função ' + mth('f(x) = (x − ' + a + ') · e<sup>x</sup>') + '.<br>Sabe-se que ' + mth('F(x) = (x − ' + (a + 1) + ') · e<sup>x</sup>') + ' é uma primitiva de ' + mth('f(x)') + '.', steps: [
      P('U', 'f(x) = 0', 'Encontre a coordenada x do ponto em que o gráfico cruza o eixo x.', a, 'e^x nunca é zero.'),
      P('No ', 'f(0) = ?', 'Encontre a coordenada y do ponto em que o gráfico cruza o eixo y.', -a, 'e⁰ = 1.'),
      P('c (1)', "f′(x) = (x − " + (a - 1) + ') · e<sup>x</sup>', 'Encontre a coordenada x do ponto extremo.', a - 1, 'Derive como um produto: e^x + (x − ' + a + ')e^x.'),
      P('c (2)', 'f(' + (a - 1) + ') = −e<sup>' + (a - 1) + '</sup>', 'Encontre a coordenada y do ponto extremo (2 casas decimais).', -Math.pow(e, a - 1), 'Substitua na função.', { tol: 0.011 }),
      P('D', "f′(" + a + ') = ?', 'Qual é o coeficiente angular da tangente ao gráfico no ponto em que ele cruza o eixo x? (2 casas decimais)', Math.pow(e, a), 'Substitua x = ' + a + ' na derivada.', { tol: 0.011 }),
      P('Um ', '|F(' + a + ') − F(0)|', 'Calcule a área delimitada pelo gráfico da função, pelo eixo x e pelo eixo y (2 casas decimais).', Math.pow(e, a) - a - 1, 'Entre 0 e ' + a + ' o gráfico está abaixo do eixo x. Use a primitiva dada.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-ln', em: '🔍', name: 'Função logarítmica', topic: 'exp-ln', gen: function () {
    var a = R(2, 5);
    return { ex: 'Dada a função ' + mth('f(x) = x − ' + a + 'ln x') + ', definida no domínio ' + mth('x > 0') + '.', steps: [
      P('U', "f′(x) = 1 − " + F(a, 'x'), 'Encontre a coordenada x do ponto extremo.', a, 'Iguale a derivada a zero.'),
      P('No ', 'f(' + a + ') = ' + a + ' − ' + a + 'ln ' + a, 'Encontre a coordenada y do ponto extremo (2 casas decimais).', a - a * Math.log(a), 'Substitua na função. Na calculadora: ln.', { tol: 0.011 }),
      P('C', "f′(1) = ?", 'Qual é o coeficiente angular da tangente ao gráfico no ponto em que x = 1?', 1 - a, 'Substitua x = 1 na derivada.'),
      P('D', 'y − 1 = ' + num(1 - a) + '(x − 1)', 'A tangente no ponto em que x = 1 cruza o eixo y. Encontre a coordenada y do ponto de interseção.', a, 'f(1) = 1, porque ln 1 = 0. Substitua x = 0 na equação da tangente.'),
      P('Um ', '∫<sub>' + a + '</sub><sup>' + a + 'e</sup> (1 − ' + F(a, 'x') + ') dx', 'Dada a função g(x) = f′(x). Calcule a área delimitada entre o gráfico de g, o eixo x e a reta x = ' + mth(a + 'e') + ' (2 casas decimais).', a * (Math.E - 2), 'g é zero em x = ' + a + '. Uma primitiva de g é a própria f.', { tol: 0.011 })] };
  } });

  // ---------- סדרות וגדילה ודעיכה ----------
  lq({ id: 'lq-sidra', em: '🪜', name: 'Progressões geométricas e aritméticas', topic: 'handasit', gen: function () {
    var q = pick([2, 2, 3]), n = q === 3 ? pick([4, 5]) : pick([5, 6, 7]), a = 5 * R(2, 12), T3 = a * (1 + q + q * q), price = pick([20, 30, 40, 50]);
    var tot = a * (Math.pow(q, n) - 1) / (q - 1), rev = tot * price, k, d, x1, ok = false, t;
    for (t = 0; t < 600 && !ok; t++) { k = R(4, 10); d = 10 * R(1, 30); var rem = rev - d * k * (k - 1); if (rem > 0 && rem % (2 * k) === 0) { x1 = rem / (2 * k); ok = x1 >= 20; } }
    var half = ok;
    if (!ok) { k = R(4, 8); d = 50 * R(1, 4); x1 = 100 * R(2, 9); }
    var D = k * x1 + d * k * (k - 1) / 2;
    return { ex: 'Uma feira de livros dura ' + mth(n) + ' dias. A cada dia, o número de livros vendidos era multiplicado por ' + mth(q) + ' livros do que no dia anterior.<br>Nos primeiros três dias, o total de vendas chegou a ' + mth(T3) + ' livros.', steps: [
      P('U', 'a₁ + a₁·' + q + ' + a₁·' + q * q + ' = ' + T3, 'Quantos livros foram vendidos no primeiro dia?', a, 'Esta é uma progressão geométrica de razão ' + q + '. Coloque a₁ em evidência.'),
      P('No ', 'a<sub>' + n + '</sub> = a₁ · ' + q + '<sup>' + (n - 1) + '</sup>', 'Quantos livros foram vendidos no último dia da feira?', a * Math.pow(q, n - 1), 'O termo geral de uma progressão geométrica.'),
      P('C', 'S<sub>' + n + '</sub> · ' + price, 'Cada livro foi vendido por ' + mth(price) + ' shekels. Qual foi a receita total de todos os dias da feira?', rev, 'Soma da progressão geométrica: a₁(q^n − 1)/(q − 1), multiplicada pelo preço.'),
      P('D', F('k', 2) + '(2·' + x1 + ' + (k − 1)·' + d + ') = ' + D, 'Em quantos meses o responsável pela feira fez a doação?', k, 'Esta é uma progressão aritmética. Substitua na fórmula da soma e resolva uma equação do segundo grau (k é positivo).', { given: (half ? 'O responsável pela feira doou metade de toda a receita' : 'O responsável pela feira doou ' + mth(D) + ' shekels') + ' em parcelas mensais: no primeiro mês ' + mth(x1) + ' shekels, e em cada mês seguinte ' + mth(d) + ' shekels a mais do que no mês anterior.' }),
      P('Um ', 'a<sub>k</sub> = ' + x1 + ' + (k − 1)·' + d, 'Quantos shekels o responsável doou no último mês?', x1 + (k - 1) * d, 'O termo geral de uma progressão aritmética.')] };
  } });

  lq({ id: 'lq-gdila', em: '🦠', name: 'Crescimento e decaimento: duas culturas', topic: 'gdila', gen: function () {
    var A0 = 50 * R(4, 16), B0 = A0 * R(3, 8), g = pick([10, 15, 20, 25]), r = pick([5, 10, 15, 20]), G = 1 + g / 100, Q = 1 - r / 100;
    var A4 = A0 * Math.pow(G, 4), B4 = B0 * Math.pow(Q, 4), te = Math.log(B0 / A0) / Math.log(G / Q), Ve = A0 * Math.pow(G, te), r3 = 100 * (1 - Math.pow(A0 / B0, 1 / 3) * G);
    var tolV = function (v) { return Math.max(1, v * 0.006); };
    return { ex: 'Duas culturas bacterianas foram cultivadas em laboratório.<br>A cultura A começou com ' + mth(A0) + ' bactérias, e o número delas cresce ' + mth(g + '%') + ' a cada hora.<br>A cultura B começou com ' + mth(B0) + ' bactérias. Um medicamento foi adicionado à cultura B, e o número de bactérias nela diminui ' + mth(r + '%') + ' a cada hora.', steps: [
      P('U', 'A(4) = ' + A0 + ' · ' + G + '<sup>4</sup>', 'Quantas bactérias havia na cultura A após 4 horas? (Arredonde para um número inteiro)', A4, 'Crescimento de ' + g + '% significa multiplicar por ' + G + ' a cada hora.', { tol: 1 }),
      P('No ', 'B(4) = ' + B0 + ' · ' + Q + '<sup>4</sup>', 'Quantas bactérias havia na cultura B após 4 horas? (Arredonde para um número inteiro)', B4, 'Decaimento de ' + r + '% significa multiplicar por ' + Q + ' a cada hora.', { tol: 1 }),
      P('C', A0 + ' · ' + G + '<sup>t</sup> = ' + B0 + ' · ' + Q + '<sup>t</sup>', 'Após quantas horas as duas culturas terão o mesmo número de bactérias? (2 casas decimais)', te, 'Reorganize: (' + G + '/' + Q + ')^t = ' + B0 / A0 + ', e resolva usando logaritmo.', { tol: 0.02 }),
      P('D', 'A(t) = ' + A0 + ' · ' + G + '<sup>t</sup>', 'Quantas bactérias haverá em cada cultura nesse momento? (Arredonde para um número inteiro)', Ve, 'Substitua t da parte 3.', { tol: tolV(Ve) }),
      P('Um ', A0 + ' · ' + G + '<sup>3</sup> = ' + B0 + ' · q<sup>3</sup>', 'Em que porcentagem por hora a cultura B teria precisado diminuir para que as culturas fossem iguais após apenas 3 horas? (1 casa decimal)', r3, 'Encontre q usando uma raiz cúbica. A porcentagem de decaimento é (1 − q)·100.', { tol: 0.15 })] };
  } });

  lq({ id: 'lq-gdila3', em: '🚗', name: 'Decaimento: depreciação', topic: 'gdila', gen: function () {
    var P0 = 5000 * R(16, 30), r = R(8, 15), Q = 1 - r / 100, n2 = Math.ceil(Math.log(.5) / Math.log(Q) - 1e-9), Q0 = 5000 * R(10, 24), s = R(6, 18), Q3 = Math.round(Q0 * Math.pow(1 - s / 100, 3));
    return { ex: 'Um carro novo foi comprado por ' + mth(P0.toLocaleString('en-US')) + ' ₪. A cada ano, o valor do carro cai ' + mth(r + '%') + ' do seu valor no início daquele ano.', steps: [
      P('U', P0 + ' · ' + rd(Q, 2), 'Quanto vale o carro após um ano?', P0 * Q, 'Uma queda de ' + r + '% significa ' + (100 - r) + '% do valor.'),
      P('No ', P0 + ' · ' + rd(Q, 2) + '<sup>4</sup>', 'Quanto vale o carro após 4 anos? (Arredonde para o shekel mais próximo)', P0 * Math.pow(Q, 4), 'Multiplique 4 vezes por ' + rd(Q, 2) + '.', { tol: 1 }),
      P('C', rd(Q, 2) + '<sup>n</sup> < 0.5', 'Após quantos anos completos (no mínimo) o carro valerá menos que a metade do preço de compra?', n2, 'Você pode tentar ano a ano, ou resolver usando logaritmo e arredondar para cima.'),
      P('D', Q0 + ' · q<sup>3</sup> = ' + Q3, 'Outro carro foi comprado por ' + mth(Q0.toLocaleString('en-US')) + ' ₪, e após 3 anos valia ' + mth(Q3.toLocaleString('en-US')) + ' ₪. Em que porcentagem o valor dele caiu a cada ano? (1 casa decimal)', 100 * (1 - Math.pow(Q3 / Q0, 1 / 3)), 'Divida, tire a raiz cúbica e calcule a porcentagem de queda.', { tol: 0.15 })] };
  } });

  // ---------- גאומטריה במישור ובמרחב ----------
  lq({ id: 'lq-merchav', em: '📦', name: 'Caixa retangular: diagonais, ângulo e volume', topic: 'merchav', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]]), k = Q4[3] <= 9 ? pick([1, 2]) : 1;
    var dims = shuf(Q4.slice(0, 3)).map(function (v) { return v * k; }), a = dims[0], b = dims[1], c = dims[2], dd = Q4[3] * k, V = a * b * c;
    return { ex: 'Dada uma caixa retangular ' + mth('ABCDA′B′C′D′') + ' cuja base é o retângulo ' + mth('ABCD') + '.<br>' + mth('AB = ' + a) + ' cm, ' + mth('BC = ' + b) + ' cm, e a altura da caixa é ' + mth('AA′ = ' + c) + ' cm.', steps: [
      P('U', 'AC = √(' + a + '² + ' + b + '²)', 'Encontre o comprimento da diagonal da base AC (2 casas decimais).', Math.sqrt(a * a + b * b), 'O teorema de Pitágoras no triângulo ABC.', { tol: 0.011 }),
      P('No ', 'AC′ = √(AC² + CC′²)', 'Encontre o comprimento da diagonal espacial da caixa AC′.', dd, 'O teorema de Pitágoras no triângulo ACC′, onde o ângulo C é reto.'),
      P('C', 'sin∢C′AC = ' + F('CC′', 'AC′'), 'Encontre o ângulo entre a diagonal AC′ e a base da caixa (em graus, 1 casa decimal).', Math.asin(c / dd) * 180 / Math.PI, 'A projeção de AC′ sobre a base é AC. O lado oposto ao ângulo é CC′.', { tol: 0.15 }),
      P('D', 'V = ' + a + ' · ' + b + ' · ' + c, 'Qual é o volume da caixa (em cm³)?', V, 'Comprimento vezes largura vezes altura.'),
      PF('Um ', 'V = ⅓ · S<sub>ABCD</sub> · CC′', 'Qual é o volume da pirâmide C′ABCD (vértice C′ e base ABCD)?', V, 3, 'A pirâmide e a caixa têm a mesma base e a mesma altura.')] };
  } });

  lq({ id: 'lq-trig-tri', em: '🔺', name: 'Lei dos cossenos e área do triângulo', topic: 'sinusim', gen: function () {
    var b = R(4, 12), c = R(4, 12), al; do { al = 5 * R(7, 26); } while (al === 90);
    var ar = al * Math.PI / 180, a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(ar)), B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / Math.PI;
    var S = b * c * Math.sin(ar) / 2, Rr = a / (2 * Math.sin(ar)), hC = b * Math.sin(ar);
    return { ex: 'No triângulo ' + mth('ABC') + ' é dado: ' + mth('AB = ' + c) + ' cm, ' + mth('AC = ' + b) + ' cm, ' + mth('∢BAC = ' + al + '°') + '.', steps: [
      P('U', 'BC² = ' + c + '² + ' + b + '² − 2·' + c + '·' + b + '·cos' + al + '°', 'Encontre o comprimento do lado BC (2 casas decimais).', a, 'A lei dos cossenos.', { tol: 0.011 }),
      P('No ', 'cos∢B = ' + F('BC² + AB² − AC²', '2 · BC · AB'), 'Encontre a medida do ângulo ABC (em graus, 1 casa decimal).', B, 'A lei dos cossenos ao contrário (mais seguro que a lei dos senos, pois não há duas possibilidades).', { tol: 0.2 }),
      P('C', 'S = ½ · ' + c + ' · ' + b + ' · sin' + al + '°', 'Calcule a área do triângulo (2 casas decimais).', S, 'Metade do produto de dois lados vezes o seno do ângulo entre eles.', { tol: 0.011 }),
      P('D', '2R = ' + F('BC', 'sin∢A'), 'Encontre o raio da circunferência circunscrita ao triângulo (2 casas decimais).', Rr, 'A lei dos senos.', { tol: 0.02 }),
      P('Um ', 'h = ' + F('2S', 'AB'), 'Encontre o comprimento da altura do vértice C até o lado AB (2 casas decimais).', hC, 'A área é igual à metade de um lado vezes a altura relativa a ele.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-trig3', em: '🪜', name: 'Trigonometria: uma escada e uma parede', topic: 'trigo', gen: function () {
    var L = pick([4, 5, 6, 8, 10]), al = R(60, 75), dl = pick([0.5, 1]), ar = al * Math.PI / 180;
    var h1 = L * Math.sin(ar), x1 = L * Math.cos(ar), be = Math.acos((x1 + dl) / L), h2 = L * Math.sin(be);
    return { ex: 'Uma escada de ' + mth(L) + ' metros está encostada em uma parede vertical. O ângulo entre a escada e o chão é ' + mth(al + '°') + '.', steps: [
      P('U', 'h = ' + L + ' · sin' + al + '°', 'Até que altura na parede a escada alcança? (2 casas decimais)', h1, 'A altura é o cateto oposto ao ângulo.', { tol: 0.011 }),
      P('No ', 'd = ' + L + ' · cos' + al + '°', 'Qual é a distância entre o pé da escada e a parede? (2 casas decimais)', x1, 'O cateto adjacente ao ângulo.', { tol: 0.011 }),
      P('C', 'cos β = ' + F('d + ' + dl, L), 'O pé da escada escorregou e se afastou da parede em ' + mth(dl) + ' metros. Qual é o novo ângulo entre a escada e o chão? (em graus, 1 casa decimal)', be * 180 / Math.PI, 'A nova distância até a parede é a resposta da parte 2 mais ' + dl + '.', { tol: 0.2 }),
      P('D', 'h − ' + L + ' · sin β', 'Em quantos metros o topo da escada desceu? (2 casas decimais)', h1 - h2, 'Calcule a nova altura e subtraia-a da altura da parte 1.', { tol: 0.02 })] };
  } });

  lq({ id: 'lq-dimyon', em: '🪞', name: 'Triângulos Semelhantes', topic: 'dimyon', gen: function () {
    var pp = R(2, 6), q = R(2, 6), g = gcd(pp, q), r = (pp / g) * R(1, 4), e = (pp / g) * R(1, 4), S = pp * pp * R(1, 3);
    if (r < 2) r *= 2;
    var BC = r * (pp + q) / pp, EC = e * q / pp, trap = S * q * (2 * pp + q) / (pp * pp);
    return { ex: 'No triângulo ' + mth('ABC') + ' Ponto ' + mth('D') + ' está sobre o lado ' + mth('AB') + ' e o ponto ' + mth('E') + ' está sobre o lado ' + mth('AC') + ', de modo que ' + mth('DE ∥ BC') + '.<br>' + mth('AD = ' + pp) + ' cm, ' + mth('DB = ' + q) + ' cm, ' + mth('DE = ' + r) + ' cm, ' + mth('AE = ' + e) + ' cm.', steps: [
      PF('U', 'k = ' + F('AD', 'AB'), 'Qual é a razão de semelhança entre o triângulo ADE e o triângulo ABC?', pp, pp + q, 'Os triângulos são semelhantes (um ângulo em comum e ângulos correspondentes). AB = AD + DB.'),
      P('No ', F('DE', 'BC') + ' = ' + F(pp, pp + q), 'Encontre o comprimento do lado BC.', BC, 'Todos os lados correspondentes estão na mesma razão.'),
      P('C', F('AE', 'AC') + ' = ' + F(pp, pp + q), 'Encontre o comprimento do segmento EC.', EC, 'Encontre AC e subtraia AE.'),
      PF('D', F('S<sub>ADE</sub>', 'S<sub>ABC</sub>') + ' = k²', 'Qual é a razão entre a área do triângulo ADE e a área do triângulo ABC?', pp * pp, (pp + q) * (pp + q), 'A razão entre as áreas é igual ao quadrado da razão de semelhança.'),
      P('Um ', 'S<sub>DBCE</sub> = S<sub>ABC</sub> − S<sub>ADE</sub>', 'Sabendo que a área do triângulo ADE é ' + mth(S) + ' cm². Encontre a área do trapézio DBCE.', trap, 'Encontre a área de ABC usando a razão das áreas e depois subtraia.')] };
  } });

  lq({ id: 'lq-shetach', em: '🌳', name: 'Área, perímetro e Pitágoras', topic: 'pitagoras', gen: function () {
    var tr = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]]), sw = Math.random() < .5, a = sw ? tr[1] : tr[0], b = sw ? tr[0] : tr[1], c = tr[2];
    var fp = pick([25, 30, 40, 45]), gp = pick([12, 15, 20]);
    return { ex: 'Um quintal retangular ' + mth('ABCD') + '. ' + mth('AB = ' + a) + ' metros, ' + mth('BC = ' + b) + ' metros.<br>Ao longo da diagonal ' + mth('AC') + ' foi pavimentado um caminho, dividindo o quintal em dois triângulos.', steps: [
      P('U', a + ' · ' + b, 'Qual é a área do quintal (em m²)?', a * b, 'Comprimento vezes largura.'),
      P('No ', 'AC = √(' + a + '² + ' + b + '²)', 'Qual é o comprimento do caminho AC?', c, 'O teorema de Pitágoras no triângulo ABC.'),
      P('C', a + ' + ' + b + ' + AC', 'Qual é o perímetro do triângulo ABC?', a + b + c, 'Some os três lados.'),
      P('D', '2(' + a + ' + ' + b + ') · ' + fp, 'Todo o quintal será cercado. Cada metro de cerca custa ' + mth(fp) + ' ₪. Quanto custará a cerca?', 2 * (a + b) * fp, 'O perímetro do retângulo vezes o preço por metro.'),
      P('Um ', F(a + ' · ' + b, 2) + ' · ' + gp, 'Será plantada grama no triângulo ABC. Cada m² de grama custa ' + mth(gp) + ' ₪. Quanto custará a grama?', a * b / 2 * gp, 'A área do triângulo é metade da área do retângulo.')] };
  } });

  // ---------- אחוזים ומודל קווי ----------
  lq({ id: 'lq-ahuzim', em: '％', name: 'Porcentagens: comparando preços', topic: 'achuzim', gen: function () {
    var P0 = 100 * R(10, 60), d = pick([10, 15, 20, 25]), u = pick([10, 20]), w = pick([10, 15, 20, 25]), A = P0 * (1 - d / 100), B = P0 * (1 + u / 100) * (1 - w / 100);
    if (Math.abs(A - B) < 1) w += 5, B = P0 * (1 + u / 100) * (1 - w / 100);
    var lo = Math.min(A, B), hi = Math.max(A, B), n = pick([3, 4, 6, 10, 12]), f = pick([2, 3, 5]);
    return { ex: 'O preço de um eletrodoméstico é ' + mth(P0.toLocaleString('en-US')) + ' ₪.<br>A loja A dá um desconto de ' + mth(d + '%') + ' sobre o preço.<br>A loja B aumentou o preço em ' + mth(u + '%') + ', e depois deu um desconto de ' + mth(w + '%') + ' sobre o novo preço.', steps: [
      P('U', P0 + ' · ' + rd(1 - d / 100, 2), 'Qual é o preço do eletrodoméstico na loja A?', A, 'Um desconto de ' + d + '% significa ' + (100 - d) + '% sobre o preço.'),
      P('No ', P0 + ' · ' + rd(1 + u / 100, 2) + ' · ' + rd(1 - w / 100, 2), 'Qual é o preço do eletrodoméstico na loja B?', B, 'Primeiro aumente o preço, depois tire o desconto do novo preço.', { tol: 0.011 }),
      P('C', F(rd(hi - lo, 2), rd(lo, 2)) + ' · 100', 'Em que porcentagem o preço na loja mais cara é maior que o preço na mais barata? (1 casa decimal)', 100 * (hi - lo) / lo, 'Divida a diferença pelo preço menor (a base de comparação) e multiplique por 100.', { tol: 0.06 }),
      P('D', F(rd(lo, 2) + ' · ' + rd(1 + f / 100, 2), n), 'Na loja mais barata você pode pagar em ' + mth(n) + ' parcelas iguais, com acréscimo de ' + mth(f + '%') + ' sobre o preço. Quanto será cada parcela? (2 casas decimais)', lo * (1 + f / 100) / n, 'Some ' + f + '% sobre o preço menor e divida pelo número de parcelas.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-linear', em: '📈', name: 'Modelo linear: comparando planos', topic: 'kav', gen: function () {
    var c1 = R(5, 15), dl = R(3, 8), c2 = c1 + dl, F2 = 10 * R(0, 5), x0 = R(8, 20), F1 = F2 + dl * x0, u; do { u = R(4, 24); } while (u === x0);
    var Bd = F2 + c2 * R(6, 15) + R(0, c2 - 1);
    return { ex: 'Uma academia oferece dois planos:<br>Plano A: taxa de adesão de ' + mth(F1) + ' ₪ por mês, mais ' + mth(c1) + ' ₪ por visita.<br>Plano B: ' + (F2 ? 'taxa de adesão de ' + mth(F2) + ' ₪ por mês, mais ' : '') + mth(c2) + ' ₪ por visita.<br>Seja ' + mth('x') + ' o número de visitas por mês.', steps: [
      P('U', 'y = ' + F1 + ' + ' + c1 + 'x', 'Quanto um associado do Plano A pagará por ' + mth(u) + ' visitas no mês?', F1 + c1 * u, 'Substitua x = ' + u + '.'),
      P('No ', 'y = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'Quanto um associado do Plano B pagará por ' + mth(u) + ' visitas?', F2 + c2 * u, 'Substitua x = ' + u + '.'),
      P('C', F1 + ' + ' + c1 + 'x = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'Com um certo número de visitas, os dois planos custam o mesmo. Qual é esse número de visitas?', x0, 'Iguale as duas expressões e resolva.'),
      P('D', (F2 ? F2 + ' + ' : '') + c2 + 'x ≤ ' + Bd, 'Um usuário do Plano B tem orçamento de ' + mth(Bd) + ' ₪ por mês. Qual é o maior número de visitas que ele pode comprar?', Math.floor((Bd - F2) / c2), 'Resolva a inequação e considere o maior número inteiro.')] };
  } });

  lq({ id: 'lq-quad', em: '🏀', name: 'Modelo quadrático: arremessando uma bola', topic: 'parabola', gen: function () {
    var v = pick([10, 20, 30]), h0 = 5 * R(1, 5), tm = v / 10, hm = v * v / 20 + h0, tg = (v + Math.sqrt(v * v + 20 * h0)) / 10;
    return { ex: 'Uma bola é lançada para cima a partir do telhado de um prédio. A altura da bola acima do solo (em metros) após ' + mth('t') + ' segundos é ' + mth('h(t) = −5t² + ' + v + 't + ' + h0) + '.', steps: [
      P('U', 'h(1) = −5 + ' + v + ' + ' + h0, 'Qual é a altura da bola após um segundo?', -5 + v + h0, 'Substitua t = 1.'),
      P('No ', 't = ' + F('−b', '2a') + ' = ' + F(-v, -10), 'Após quantos segundos a bola atinge sua altura máxima?', tm, 'A coordenada t do vértice da parábola.'),
      P('C', 'h(' + tm + ') = ?', 'Qual é a altura máxima da bola?', hm, 'Substitua a resposta da parte 2.'),
      P('D', '−5t² + ' + v + 't + ' + h0 + ' = 0', 'Após quantos segundos a bola atinge o solo? (2 casas decimais)', tg, 'Resolva a equação do segundo grau e considere a solução positiva.', { tol: 0.011 }),
      P('Um ', 'h(t) = ' + h0, 'A bola foi lançada de uma altura de ' + mth(h0) + ' metros. Por quanto tempo a bola ficou acima dessa altura?', v / 5, 'Resolva h(t) = ' + h0 + ': uma das soluções é t = 0.')] };
  } });

  // ---------- וקטורים ומספרים מרוכבים ----------
  lq({ id: 'lq-vector', em: '➡️', name: 'Vetores no espaço', topic: 'vektor', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]), u = shuf(Q4.slice(0, 3)).map(function (x) { return x * pick([1, -1]); }), dd = Q4[3], v, cr;
    do { v = [R(-4, 4), R(-4, 4), R(-4, 4)]; cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; } while (!(cr[0] || cr[1] || cr[2]));
    var A = [R(-3, 3), R(-3, 3), R(-3, 3)], B = [A[0] + u[0], A[1] + u[1], A[2] + u[2]], C = [A[0] + v[0], A[1] + v[1], A[2] + v[2]];
    var dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], lv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), ang = Math.acos(dot / (dd * lv)) * 180 / Math.PI;
    var area = Math.sqrt(cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]) / 2;
    return { ex: 'Dados os pontos ' + mth('A' + pt(A[0], A[1], A[2])) + ', ' + mth('B' + pt(B[0], B[1], B[2])) + ', ' + mth('C' + pt(C[0], C[1], C[2])) + '.', steps: [
      P('U', '|AB| = √(' + u.map(p).join('² + ') + '²)', 'Encontre o comprimento do vetor AB.', dd, 'Calcule as coordenadas de AB = B − A e depois a raiz quadrada da soma dos quadrados.'),
      P('No ', 'AB · AC', 'Calcule o produto escalar de AB e AC.', dot, 'Multiplique coordenada por coordenada e some.'),
      P('C', 'cos α = ' + F('AB · AC', '|AB| · |AC|'), 'Encontre a medida do ângulo BAC (em graus, 1 casa decimal).', ang, 'Divida o produto escalar pelo produto dos comprimentos.', { tol: 0.15 }),
      P('D', 'S = ½ · |AB| · |AC| · sin α', 'Calcule a área do triângulo ABC (2 casas decimais).', area, 'Metade do produto dos comprimentos vezes o seno do ângulo da parte 3.', { tol: 0.03 }),
      P('Um ', 'D = B + AC', 'O ponto D está posicionado de modo que o quadrilátero ABDC seja um paralelogramo. Qual é a coordenada z de D?', A[2] + u[2] + v[2], 'No paralelogramo ABDC: BD = AC.')] };
  } });

  lq({ id: 'lq-complex', em: '🌀', name: 'Números complexos', topic: 'merukav', gen: function () {
    var bs = pick([[3, 4], [4, 3], [5, 12], [12, 5], [3, 4], [4, 3]]), k = bs[0] < 5 && Math.random() < .3 ? 2 : 1, a = bs[0] * k * pick([1, -1]), b = bs[1] * k * pick([1, -1]), r = Math.sqrt(a * a + b * b);
    var th = Math.atan2(b, a) * 180 / Math.PI; if (th < 0) th += 360; var th3 = (3 * th) % 360;
    return { ex: 'Dado o número complexo ' + mth('z = ' + zs(a, b)) + '.', steps: [
      P('U', '|z| = √(' + p(a) + '² + ' + p(b) + '²)', 'Encontre o módulo de z.', r, 'A raiz quadrada da soma dos quadrados das partes real e imaginária.'),
      P('b (1)', 'z² = (' + zs(a, b) + ')²', 'Qual é a parte real de z²?', a * a - b * b, '(a + bi)² = a² − b² + 2abi.'),
      P('b (2)', 'Im(z²) = 2ab', 'Qual é a parte imaginária de z²?', 2 * a * b, 'O dobro do produto das partes real e imaginária.'),
      P('C', 'z · z̄ = |z|²', 'Calcule z vezes seu conjugado.', r * r, 'O produto de um número pelo seu conjugado é o quadrado do seu módulo.'),
      P('D', 'tan θ = ' + F(b, a), 'Encontre o argumento de z, entre 0° e 360° (1 casa decimal).', th, 'Primeiro determine em qual quadrante z está.', { tol: 0.15 }),
      P('Um ', 'arg(z³) = 3θ', 'Encontre o argumento de z³, entre 0° e 360° (1 casa decimal).', th3, 'Pelo teorema de De Moivre, multiplique o argumento por 3 e subtraia 360° quando necessário.', { tol: 0.4 })] };
  } });

  // מבנה המבחן לדוגמה לכל שאלון, לפי השאלונים של חורף תשפ״ו (תוכנית חדשה): הפרקים, כמה שאלות עונים ונקודות לשאלה.
  // 'short' = שאלה של פרק השאלות הקצרות (שני תרגילים קצרים מנושאי השאלון).
  var LQX = {
    '35172': { pts: 20, n: 6, ch: [['', ['lq-stat6', 'lq-cards', 'lq-ahuzim', 'lq-linear', 'lq-shetach', 'lq-seker']]] },
    '35371': { pts: 22, n: 6, ch: [['', ['lq-gdila3', 'lq-stiya', 'lq-cards', 'lq-prob-tree', 'lq-trig3', 'lq-dimyon']]] },
    '35372': { pts: 27, n: 4, ch: [['Seção 1 – Programação linear, geometria analítica', ['lq-lp', 'lq-kav3']], ['Seção 2 – Distribuição normal, modelo quadrático, sólidos no espaço', ['lq-normal', 'lq-quad', 'lq-merchav']]] },
    '35471': { pts: 20, n: 5, ch: [['Seção 1 – Estatística e probabilidade', ['lq-normal', 'lq-regression', 'lq-prob-tree']], ['Seção 2 – Geometria', ['lq-circle', 'lq-anakh']], ['Seção 3 – Cálculo diferencial e integral', ['lq-poly', 'lq-rational', 'lq-kitzon', 'lq-sqrt']]] },
    '35472': { pts: 100 / 3, n: 3, ch: [['Seção 1 – Sequências, geometria espacial, crescimento e decaimento', ['lq-sidra', 'lq-merchav', 'lq-gdila']], ['Seção 2 – Funções exponenciais e logarítmicas', ['lq-exp', 'lq-ln']]] },
    '35571': { pts: 20, n: 5, ch: [['Seção 1 – Questões curtas', ['short']], ['Seção 2 – Sequências e probabilidade', ['lq-bernoulli', 'lq-sidra', 'lq-prob-tree']], ['Seção 3 – Geometria plana e trigonometria', ['lq-trig-tri', 'lq-circle']], ['Seção 4 – Cálculo diferencial e integral', ['lq-trigf', 'lq-sqrt', 'lq-kitzon', 'lq-rational', 'lq-poly']]] },
    '35572': { pts: 100 / 3, n: 3, ch: [['Seção 1 – Geometria analítica, vetores, números complexos', ['lq-vector', 'lq-complex', 'lq-circle']], ['Seção 2 – Crescimento e decaimento, funções exponenciais e logarítmicas', ['lq-gdila', 'lq-exp', 'lq-ln']]] }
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
  var QN = [['35172', '3 unidades · Prova 35172', 'Primeira prova: dados e gráficos, estatística e probabilidade, perímetros e áreas, Pitágoras, porcentagens e modelos lineares', 6, 90, 'Seis questões, 20 pontos cada. Responda quantas quiser e acumule até 100 pontos. Uma hora e meia.'],
    ['35371', '3 unidades · Prova 35371', 'Crescimento e decaimento, desvio padrão, probabilidade, razão e semelhança, trigonometria, ângulos e quadriláteros (incluindo conteúdo do 10º ano)', 6, 135, 'Seis questões, 22 pontos cada. Responda quantas quiser e acumule até 100 pontos. Duas horas e quinze minutos.'],
    ['35372', '3 unidades · Prova 35372', 'Distribuição normal, modelo quadrático, programação linear, sólidos no espaço e a reta', 4, 135, 'Seis questões em duas seções. Responda 4, pelo menos uma de cada seção, 27 pontos por questão. Duas horas e quinze minutos.'],
    ['35471', '4 unidades · Prova 35471', 'Geometria analítica e a circunferência, funções e derivadas, problemas de otimização, integrais, trigonometria, estatística, regressão, distribuição normal e probabilidade', 5, 210, 'Oito questões em três seções. Responda 5, pelo menos uma de cada seção, 20 pontos por questão. Três horas e meia.'],
    ['35472', '4 unidades · Prova 35472', 'Vetores e sólidos no espaço, funções exponenciais e logarítmicas, crescimento e decaimento, sequências', 3, 120, 'Cinco questões em duas seções. Responda 3, pelo menos uma de cada seção, 33⅓ pontos por questão. Duas horas.'],
    ['35571', '5 unidades · Prova 35571', 'Geometria analítica e a circunferência, semelhança e Thales, cálculo diferencial e integral, funções trigonométricas, sequências e indução, probabilidade e Bernoulli', 5, 225, 'Oito questões em quatro seções. Responda 5: pelo menos uma da primeira ou da segunda seção, e pelo menos uma de cada uma da terceira e da quarta seções. 20 pontos por questão. Três horas e 45 minutos.'],
    ['35572', '5 unidades · Prova 35572', 'Geometria analítica e cônicas, potências e logaritmos, crescimento e decaimento, vetores e espaço, números complexos', 3, 150, 'Cinco questões em duas seções. Responda 3, pelo menos uma de cada seção, 33⅓ pontos por questão. Duas horas e meia.']];
  window.MX = { T: T, QN: QN, LQ: LQ, LQX: LQX, lqPick: lqPick, parseVal: parseVal, gcd: gcd };
  if (DATA_ONLY) return;
  function card(t) {
    var s = st.t[t.id], stars = '';
    for (var i = 1; i <= 3; i++) stars += '<i class="' + (s && s.max >= i ? 'on' : '') + '">★</i>';
    return '<button type="button" class="mx-topic" data-topic="' + t.id + '"><span class="em" aria-hidden="true">' + t.em + '</span><span><b>' + t.name + '</b><small>' + t.grade + (s && s.done ? ' · ' + s.done + ' exercícios' : '') + '</small></span><span class="mx-stars" aria-label="Passos concluídos">' + stars + '</span></button>';
  }
  function renderList() {
    var html = T.filter(function (t) { return !t.bg; }).map(card).join('');
    html += '<h3 class="mx-sec">🎓 Para o Bagrut, por prova</h3><p class="note">Com base nas provas de inverno e verão de 5787 (2027, o novo currículo) e nas recomendações de ensino do Ministério da Educação. Antes da prova, confira a lista de foco deste ano (mikud). Um tema que aparece em várias provas está listado em cada uma delas.</p>';
    QN.forEach(function (qn) {
      var ts2 = T.filter(function (t) { return t.q && t.q.indexOf(qn[0]) > -1; });
      var ex = (st.exams || {})[qn[0]];
      html += '<details class="mx-q"><summary><b>' + qn[1] + '</b><small>' + qn[2] + ' · ' + ts2.length + ' tópicos</small></summary>' +
        '<p class="note">🕒 Na prova real: ' + qn[5] + '</p>' +
        '<div class="ex-cta"><button type="button" class="btn btn-gold btn-sm" data-exam="' + qn[0] + '">📝 Simulado · ' + LQX[qn[0]].n + ' questões</button>' + (ex ? '<small>Melhor pontuação: ' + ex.best + '</small>' : '<small>Questões longas com partes, como na prova, com cronômetro</small>') + '</div>' +
        '<div class="mx-list">' + ts2.map(card).join('') + '</div></details>';
    });
    var old = T.filter(function (t) { return t.bg && !(t.q && t.q.length); });
    if (old.length) html += '<details class="mx-q"><summary><b>Temas do currículo anterior</b><small>Não cobrados nas provas de 5787 · ' + old.length + ' tópicos</small></summary><div class="mx-list">' + old.map(card).join('') + '</div></details>';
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
      $('mx-next').textContent = i === frames.length - 1 ? 'Praticar →' : 'Próximo ›';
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
    function btn() { $('mx-play').textContent = playing ? '⏸ Pausar' : (i === frames.length - 1 && !playing ? '↺ Recomeçar' : '▶ Tocar'); $('mx-play').setAttribute('aria-pressed', playing); }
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
    function sndBtn() { $('mx-snd').textContent = st.sound ? '🔊 Narração' : '🔇 Desativar som'; }
    sndBtn();
    return { load: function (f) { stop(); frames = f; i = 0; show(); btn(); }, stop: stop };
  })();

  // ---------- תרגול ----------
  var prob = null, k = 0, tries = 0, clean = true, busy = false;
  function newProblem() {
    var s = ts(cur.id);
    prob = cur.gen(s.lv); k = 0; tries = 0; clean = true; busy = false;
    $('mx-lv').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-lv="' + n + '" class="' + (n === s.lv ? 'on' : '') + '">Nível ' + n + (s.max >= n ? ' ★' : '') + '</button>'; }).join('');
    $('mx-streak').innerHTML = s.lv === 3 && s.max >= 3 ? 'Você concluiu todos os níveis! Continue praticando quanto quiser.' : '<span>Acerte mais ' + (3 - s.streak) + ' seguidas para chegar ao próximo nível</span> ' + [0, 1, 2].map(function (n) { return '<i class="' + (n < s.streak ? 'on' : '') + '"></i>'; }).join('');
    $('mx-ex').innerHTML = '<div dir="ltr">' + prob.ex + '</div>';
    $('mx-done').innerHTML = ''; $('mx-end').hidden = true; $('mx-stepbox').hidden = false;
    step();
  }
  function step() {
    var s = prob.steps[k];
    $('mx-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('mx-q').innerHTML = '<span class="pill">Passo ' + (k + 1) + ' de ' + prob.steps.length + '</span> ' + s.q;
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
        if (t.lv < 3) { t.lv++; msg = '🎉 Você subiu para o nível ' + t.lv + '! Os exercícios serão um pouco mais desafiadores.'; }
        else msg = '🏆 Você concluiu o nível mais alto deste tema. Parabéns!';
        used({ action: 'level_up', topic: cur.id, lv: t.lv });
      } else msg = pick(['Excelente! Você resolveu sozinho.', 'Muito bem!', 'Correto! Exatamente isso.', 'Parabéns!']);
    } else { t.streak = 0; msg = 'Você terminou o exercício. No próximo, vamos tentar fazer todos os passos sozinho.'; }
    save(KEY, st);
    $('mx-stepbox').hidden = true; $('mx-end').hidden = false;
    $('mx-end-msg').innerHTML = '<div class="mx-fin" dir="ltr">' + (prob.fin || fmtAns(prob.steps[prob.steps.length - 1])) + '</div><p>' + msg + '</p>' +
      (up && cur.bg ? '<div class="mx-support"><p>💛 As ferramentas aqui são gratuitas e exigem muitas horas de trabalho para serem criadas. Se elas ajudam você a se preparar para o Bagrut, pode ajudar a manter o projeto, mesmo com um valor pequeno.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoiar o projeto</a></div>' : '');
    try { $('mx-nextp').focus({ preventScroll: true }); } catch (e) {}
    used({ action: 'solved', topic: cur.id, clean: clean ? 1 : 0, lv: t.lv });
    // התקדמות יומית: תרגיל שנפתר = יום של תרגול (assets/hitkadmut.js). כשכבר מוצגת בקשת התמיכה של עליית שלב – רק סופרים
    if (window.HK) { if (up && cur.bg) HK.mark('matematika', 5, 'matematika'); else HK.done('matematika', { el: $('mx-hk'), title: 'Mais um dia de prática ✓', help: 'A prática aqui é grátis e sem anúncios', share: 'Hoje pratiquei matemática passo a passo, com uma lição curta e dicas. Grátis:' }); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  $('mx-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !prob || k >= prob.steps.length) return;
    var s = prob.steps[k], raw = $('mx-in').value;
    if (!raw.trim()) { $('mx-fb').textContent = 'Digite um número na caixa e clique em "Verificar".'; return; }
    var v = parseVal(raw);
    if (isNaN(v)) { $('mx-fb').textContent = 'Não consegui ler esse número. Você pode digitar, por exemplo, 12, ‎-3, 2.5 ou 3/4.'; $('mx-fb').className = 'mx-fb no'; return; }
    var tol = s.tol || 1e-6;
    // תשובה שהיא שבר שלא נגמר (כמו 20/21): מקבלים גם עיגול לשתי ספרות אחרי הנקודה
    if (!s.tol && Math.abs(Math.round(s.a * 1000) / 1000 - s.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
    if (Math.abs(v - s.a) <= tol) {
      if (s.fr && raw.indexOf('/') > -1) {
        var q = raw.replace(/\s/g, '').replace(/[−–]/g, '-').split('/');
        if (gcd(+q[0], +q[1]) !== 1) { $('mx-fb').textContent = 'Quase certo, mas dá para simplificar mais. Divida pelo mesmo número novamente.'; $('mx-fb').className = 'mx-fb no'; return; }
      }
      finishStep(true);
    } else {
      tries++; clean = false;
      if (tries === 1) { $('mx-fb').textContent = 'Ainda não. Tente de novo; há uma dica abaixo.'; $('mx-hint').hidden = false; $('mx-hint').textContent = '💡 ' + s.hint; }
      else { $('mx-fb').textContent = 'Também não é esse. Aqui está a resposta, e vamos para o próximo passo.'; busy = true; setTimeout(function () { busy = false; finishStep(false); }, 1300); }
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
    var L = ['U', 'No '];
    if (id === 'short') {
      var tt = shuf(examTopics(qid).slice()).slice(0, 2), ps = tt.map(function (t) { return t.gen(lv); }), steps = [];
      ps.forEach(function (pr, n) { pr.steps.forEach(function (s, j) { var o = {}; for (var kk in s) o[kk] = s[kk]; o.sec = L[n] + (pr.steps.length > 1 ? ' (' + (j + 1) + ')' : ''); steps.push(o); }); });
      return { t: { id: tt[0].id, em: '✏️', name: 'Questões curtas: ' + tt[0].name + ' · ' + tt[1].name }, ch: chName, long: 1, p: { steps: steps, ex: ps.map(function (pr, n) { return '<b>' + L[n] + '. ' + tt[n].name + '</b><div class="mx-ex" dir="ltr" style="margin:.3rem 0 .7rem">' + pr.ex + '</div>'; }).join('') }, k: 0, ok: 0, log: [] };
    }
    var o = LQ[id], has = T.some(function (x) { return x.id === o.topic; });
    return { t: { id: has ? o.topic : '', em: o.em, name: o.name }, ch: chName, long: 1, p: o.gen(), k: 0, ok: 0, log: [] };
  }
  function ptsTxt(v) { return Math.abs(v - 100 / 3) < 1e-9 ? '33⅓' : String(Math.round(v * 10) / 10); }
  function startExam(qid) {
    var qn = QN.filter(function (x) { return x[0] === qid; })[0], lv = THREE.indexOf(qid) > -1 ? 2 : 3, cfg = LQX[qid];
    EX = { qid: qid, name: qn[1], lv: lv, i: 0, start: Date.now(), done: false, pts: cfg.pts, items: lqPick(qid).map(function (x) { return lqItem(qid, cfg.ch[x[0]][0], x[1], lv); }) };
    player.stop(); $('mx-home').hidden = true; $('mx-topic').hidden = true; $('mx-exam').hidden = false;
    $('ex-title').textContent = 'Simulado · ' + qn[1];
    $('ex-rec').textContent = 'Na prova real: ' + (qn[5] || '');
    clearInterval(exTimer); exTimer = setInterval(function () { if (EX && !EX.done) $('ex-time').textContent = '⏱ ' + mmss(Date.now() - EX.start); }, 1000);
    $('ex-time').textContent = '⏱ 0:00';
    exRender(); $('mx-exam').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used({ action: 'exam_start', q: qid });
  }
  function exRender() {
    var it = EX.items[EX.i], s = it.p.steps[it.k];
    $('ex-prog').innerHTML = EX.items.map(function (x, n) { return '<i class="' + (n < EX.i ? 'd' : n === EX.i ? 'c' : '') + '"></i>'; }).join('');
    $('ex-head').innerHTML = '<span class="pill">Questão ' + (EX.i + 1) + ' de ' + EX.items.length + '</span> ' + (it.ch ? '<small class="muted">' + it.ch + '</small>' : '') + '<br>' + it.t.em + ' ' + it.t.name + ' <small class="muted">· ' + ptsTxt(EX.pts) + ' pontos</small>';
    var giv = it.p.steps.slice(0, it.k + 1).filter(function (x) { return x.given; }).map(function (x) { return '<p style="margin:.55rem 0 0">📌 ' + x.given + '</p>'; }).join('');
    $('ex-ex').innerHTML = it.long ? '<div class="he" dir="rtl" style="text-align:right">' + it.p.ex + giv + '</div>' : '<div dir="ltr">' + it.p.ex + '</div>';
    $('ex-done').innerHTML = it.log.map(function (l) { return '<li class="' + (l.ok ? '' : 'shown') + '"><div dir="ltr">' + l.show + '</div><span>' + (l.sec ? 'Parte ' + l.sec + ': ' : '') + (l.ok ? '✓ ' : '✗ ') + '<bdi dir="ltr">' + esc(l.a) + '</bdi></span></li>'; }).join('');
    $('ex-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('ex-q').innerHTML = '<span class="pill">' + (s.sec ? 'Parte ' + s.sec : 'Parte ' + (it.k + 1) + ' de ' + it.p.steps.length) + '</span> ' + s.q;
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
    if (!raw.trim()) { $('ex-fb').textContent = 'Digite uma resposta ou clique em "Pular".'; return; }
    var r = rightAns(s, raw);
    if (r === null) { $('ex-fb').textContent = 'Não consegui ler esse número. Por exemplo: 12, ‎-3, 2.5 ou 3/4.'; return; }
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
    var msg = score >= 90 ? 'Excelente! Você está pronto para esta prova.' : score >= 70 ? 'Muito bem. Um pouco mais de prática nos temas abaixo e você chega lá.' : score >= 50 ? 'Um bom começo. Cada tema que você praticar agora vai elevar sua pontuação.' : 'É exatamente para isso que serve: saber por onde começar. Vamos praticar um tema após o outro e depois voltar ao teste.';
    $('ex-run').hidden = true; $('ex-end').hidden = false;
    $('ex-end').innerHTML = '<div class="ex-score"><b>' + score + '</b><span>de 100</span></div>' +
      '<p class="ex-meta">' + EX.name + ' · ' + EX.items.length + ' questões · ⏱ ' + mmss(time) + (prev.best != null ? ' · Sua melhor pontuação até agora: ' + st.exams[EX.qid].best : '') + '</p>' +
      '<p class="ex-msg">' + msg + '</p>' +
      '<ul class="ex-res">' + EX.items.map(function (it) {
        var full = it.ok === it.p.steps.length;
        return '<li><span>' + (full ? '✓' : it.ok ? '◐' : '✗') + ' ' + it.t.name + '</span><small>' + it.ok + '/' + it.p.steps.length + ' partes · ' + ptsTxt(EX.pts * it.ok / it.p.steps.length) + ' pts</small>' + (full || !it.t.id ? '' : '<button type="button" class="linkish" data-topic="' + it.t.id + '">Praticar</button>') + '</li>';
      }).join('') + '</ul>' +
      (weak.length ? '<p class="note">Clicar em "Praticar" abre a lição e os exercícios desse tema.</p>' : '') +
      '<div class="btns c"><button class="btn btn-gold" type="button" id="ex-again">Novo teste da mesma prova</button><button class="btn btn-line" type="button" id="ex-home">Todos os temas</button></div>' +
      '<div class="mx-support"><p>💛 As ferramentas aqui são gratuitas e exigem muitas horas de trabalho para serem criadas. Se elas ajudam você a se preparar para o Bagrut, pode ajudar a manter o projeto, mesmo com um valor pequeno.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoiar o projeto</a></div>';
    window.scrollTo({ top: $('mx-exam').offsetTop - 10, behavior: 'smooth' });
    used({ action: 'exam_done', q: EX.qid, score: score, mins: Math.round(time / 60000) });
  }
  function exExit() { clearInterval(exTimer); EX = null; $('mx-exam').hidden = true; $('mx-home').hidden = false; $('ex-run').hidden = false; $('ex-end').hidden = true; history.replaceState(null, '', location.pathname); renderList(); }
  $('mx-exam').addEventListener('click', function (e) {
    if (e.target.id === 'ex-quit') { if (EX && !EX.done && !confirm('Sair do teste? Seu progresso neste teste não será salvo.')) return; exExit(); return; }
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
