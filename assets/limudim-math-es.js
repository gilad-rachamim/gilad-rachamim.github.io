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
  T.push({ id: 'seder', em: '🧮', name: 'Orden de las operaciones', grade: 'Grados 3–6',
    lesson: [
      { m: '3 + 4 × 2 = ?', t: '¿Cuánto es tres más cuatro por dos? Muchas personas responden catorce. Veamos por qué la respuesta es once.' },
      { m: heB('<ol class="mx-rules"><li><b>Paréntesis</b> ( )</li><li><b>Multiplicación y división</b> × ÷</li><li><b>Suma y resta</b> + −</li></ol>'), t: 'Hay un orden establecido. Primero, lo que está dentro de los paréntesis. Luego, multiplicación y división. Solo al final, suma y resta.' },
      { m: '3 + ' + M('4 × 2'), t: 'Nuestro problema no tiene paréntesis, así que empezamos con la multiplicación: cuatro por dos.' },
      { m: '3 + ' + M('8'), t: 'Cuatro por dos es ocho. Reemplazamos la multiplicación por su resultado.' },
      { m: '3 + 8 = <b class="ok">11</b>', t: 'Y solo ahora sumamos: tres más ocho, once.' },
      { m: M('(3 + 4)') + ' × 2 = 7 × 2 = <b class="ok">14</b>', t: '¿Y si queremos sumar primero? Ponemos paréntesis. Los paréntesis dicen: calcule esto primero. Ahora obtenemos catorce.' },
      { m: '20 − ' + M('6 ÷ 2') + ' + 1<br>20 − 3 + 1 = <b class="ok">18</b>', t: 'Una regla más: cuando hay varias operaciones del mismo nivel, como resta y suma, se resuelven en el orden en que está escrito el problema, de izquierda a derecha.' },
      { m: he('¡Su turno! Una operación en cada paso.'), t: 'Ahora es su turno. En cada paso, calcule solo una operación, y el problema se irá acortando solo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 20), b = R(2, 9), c = R(2, 9);
        if (Math.random() < .5) return { ex: a + ' + ' + b + ' × ' + c, steps: [
          { show: a + ' + ' + M(b + ' × ' + c), q: '¿Qué calculamos primero? ¿Cuánto es ' + b + ' × ' + c + '?', a: b * c, hint: 'La multiplicación va antes que la suma. Empiece con ' + b + ' × ' + c + '.' },
          { show: a + ' + ' + M(b * c), q: 'Y ahora: ' + a + ' + ' + (b * c) + ' = ?', a: a + b * c, hint: 'Solo queda la suma.' }] };
        a = R(1, b * c - 1);
        return { ex: b + ' × ' + c + ' − ' + a, steps: [
          { show: M(b + ' × ' + c) + ' − ' + a, q: '¿Qué calculamos primero? ¿Cuánto es ' + b + ' × ' + c + '?', a: b * c, hint: 'La multiplicación va antes que la resta.' },
          { show: M(b * c) + ' − ' + a, q: (b * c) + ' − ' + a + ' = ?', a: b * c - a, hint: 'Solo queda la resta.' }] };
      }
      if (lv === 2) {
        var x = R(2, 12), y = R(2, 12), z = R(2, 6), w = R(1, (x + y) * z - 1);
        return { ex: '(' + x + ' + ' + y + ') × ' + z + ' − ' + w, steps: [
          { show: M('(' + x + ' + ' + y + ')') + ' × ' + z + ' − ' + w, q: 'Primero los paréntesis: ' + x + ' + ' + y + ' = ?', a: x + y, hint: 'Lo que está dentro de los paréntesis siempre va primero.' },
          { show: M((x + y) + ' × ' + z) + ' − ' + w, q: 'Ahora la multiplicación: ' + (x + y) + ' × ' + z + ' = ?', a: (x + y) * z, hint: 'Multiplicación antes que resta.' },
          { show: M((x + y) * z) + ' − ' + w, q: ((x + y) * z) + ' − ' + w + ' = ?', a: (x + y) * z - w, hint: 'Solo queda la resta.' }] };
      }
      var e = R(2, 9), d = e * R(2, 9), bb = R(5, 15), cc = R(1, bb - 1), aa = R(2, 6);
      return { ex: aa + ' × (' + bb + ' − ' + cc + ') + ' + d + ' ÷ ' + e, steps: [
        { show: aa + ' × ' + M('(' + bb + ' − ' + cc + ')') + ' + ' + d + ' ÷ ' + e, q: 'Primero los paréntesis: ' + bb + ' − ' + cc + ' = ?', a: bb - cc, hint: 'Primero los paréntesis.' },
        { show: M(aa + ' × ' + (bb - cc)) + ' + ' + d + ' ÷ ' + e, q: 'Multiplicación: ' + aa + ' × ' + (bb - cc) + ' = ?', a: aa * (bb - cc), hint: 'La multiplicación y la división van antes que la suma. Empiece por la de más a la izquierda.' },
        { show: (aa * (bb - cc)) + ' + ' + M(d + ' ÷ ' + e), q: 'División: ' + d + ' ÷ ' + e + ' = ?', a: d / e, hint: 'La división también va antes que la suma.' },
        { show: M((aa * (bb - cc)) + ' + ' + (d / e)), q: 'Y por último: ' + (aa * (bb - cc)) + ' + ' + (d / e) + ' = ?', a: aa * (bb - cc) + d / e, hint: 'Solo queda la suma.' }] };
    } });

  // ---------- 2. חיבור וחיסור שברים ----------
  function simplifyStep(n, d) {
    var g = gcd(n, d);
    if (g === 1) return null;
    return { show: F(n, d), q: 'Podemos simplificar: divida el numerador y el denominador entre ' + g + '. ¿Cuál es la fracción simplificada?', a: n / d, fr: [n / g, d / g], hint: n + ' ÷ ' + g + ' = ' + (n / g) + ', y ' + d + ' ÷ ' + g + ' = ' + (d / g) + '. Lo escribimos así: ' + (n / g) + '/' + (d / g) };
  }
  T.push({ id: 'shvarim', em: '🍕', name: 'Suma y resta de fracciones', grade: 'Grados 4–6',
    lesson: [
      { m: F(1, 2) + ' + ' + F(1, 3) + ' = ?', t: '¿Cuánto es un medio más un tercio? No podemos sumar los números tal como están, porque las partes son de tamaños distintos.' },
      { m: bars([[1, 2], [1, 3, ' b']]), t: 'Un medio es una parte grande, y un tercio es una más pequeña. Para sumarlos, necesitamos dividir ambos en partes del mismo tamaño.' },
      { m: bars([[3, 6], [2, 6, ' b']]) + he('Denominador común: <b>6</b>'), t: 'Seis es divisible entre dos y entre tres. Ese es el denominador común. Un medio es tres sextos, y un tercio es dos sextos.' },
      { m: F(1, 2) + ' = ' + F('1 × 3', '2 × 3') + ' = ' + F(3, 6), t: 'Lo que hacemos con el denominador, también lo hacemos con el numerador. Multiplicamos el denominador por tres, así que también multiplicamos el numerador por tres.' },
      { m: F(3, 6) + ' + ' + F(2, 6) + ' = ' + F(M(5), 6), t: 'Ahora las partes son del mismo tamaño. Sumamos solo los numeradores: tres más dos, cinco. El denominador se mantiene en seis.' },
      { m: F(2, 8) + ' = ' + F('2 ÷ 2', '8 ÷ 2') + ' = ' + F(1, 4), t: 'Al final, revise si puede simplificar: divida el numerador y el denominador entre el mismo número. Dos octavos es un cuarto.' },
      { m: heB('<ol class="mx-rules"><li>Denominador común</li><li>Amplifique cada fracción</li><li>Sume los numeradores</li><li>Simplifique</li></ol>'), t: 'El orden: encuentre un denominador común, amplifique cada fracción, sume los numeradores y simplifique.' }
    ],
    gen: function (lv) {
      var a, b, c, d, st = [], s;
      if (lv === 1) {
        d = R(3, 12); do { a = R(1, d - 1); c = R(1, d - 1); } while (gcd(a, d) !== 1 || gcd(c, d) !== 1);
        st.push({ show: F(a, d) + ' + ' + F(c, d), q: 'El denominador es el mismo. ¿Cuánto es ' + a + ' + ' + c + ' (la suma de los numeradores)?', a: a + c, hint: 'Cuando los denominadores son iguales, sume solo los numeradores. El denominador se mantiene en ' + d + '.' });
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
        st.push({ show: F(a, b) + op + F(c, d), q: 'El denominador común es ' + d + '. ¿Por qué número multiplicamos ' + b + ' para obtener ' + d + '?', a: L / b, hint: d + ' ÷ ' + b + ' = ?' });
      } else {
        st.push({ show: F(a, b) + op + F(c, d), q: '¿Cuál es el mínimo común denominador de ' + b + ' y ' + d + '?', a: L, hint: 'El menor número divisible entre ' + b + ' y entre ' + d + '. Pruebe los múltiplos de ' + Math.max(b, d) + '.' });
      }
      st.push({ show: F(a, b) + ' = ' + F(a + ' × ' + (L / b), b + ' × ' + (L / b)), q: '¿Cuál es el nuevo numerador de ' + a + '/' + b + '?', a: n1, hint: 'Multiplique el numerador ' + a + ' por el mismo número por el que multiplicamos el denominador: ' + (L / b) + '.' });
      if (L !== d) st.push({ show: F(c, d) + ' = ' + F(c + ' × ' + (L / d), d + ' × ' + (L / d)), q: '¿Y cuál es el nuevo numerador de ' + c + '/' + d + '?', a: n2, hint: 'Multiplique ' + c + ' en ' + (L / d) + '.' });
      st.push({ show: F(n1, L) + op + F(n2, L), q: (minus ? 'Reste' : 'Sume') + ' los numeradores: ' + n1 + op + n2 + ' = ?', a: sum, hint: 'El denominador se mantiene en ' + L + '. Trabajamos solo con los numeradores.' });
      s = simplifyStep(sum, L); if (s) st.push(s);
      return { ex: F(a, b) + op + F(c, d), steps: st, fin: fracVal(sum, L) };
    } });

  // ---------- 3. אחוזים ----------
  T.push({ id: 'achuzim', em: '％', name: 'Porcentajes', grade: 'Grados 6 y 8', q: ['35172', '35371'],
    lesson: [
      { m: '25% ' + he('de') + ' 80 = ?', t: 'Por ciento significa partes de cien. Veinticinco por ciento son veinticinco partes de cien.' },
      { m: grid100(25), t: 'Piense en el número como cien cuadritos. Veinticinco por ciento son veinticinco cuadritos de los cien.' },
      { m: '1% = 80 ÷ 100 = ' + M('0.8'), t: 'Empiece con un uno por ciento: divida entre cien. El uno por ciento de ochenta es cero punto ocho.' },
      { m: '25% = 0.8 × 25 = <b class="ok">20</b>', t: 'Ahora multiplique por la cantidad de por cientos. Cero punto ocho por veinticinco es veinte.' },
      { m: '10% → ÷10<br>50% → ÷2<br>25% → ÷4', t: 'Atajos: diez por ciento es dividir entre diez, cincuenta por ciento es la mitad y veinticinco por ciento es la cuarta parte.' },
      { m: he('Un descuento del 20% sobre ₪150') + '<br>150 − 30 = <b class="ok">120 ₪</b>', t: 'Con un descuento, calculamos cuántos shekels se descuentan y lo restamos del precio. El veinte por ciento de ciento cincuenta es treinta, y queda ciento veinte.' },
      { m: he('¿Qué porcentaje es 12 de 48?') + '<br>12 ÷ 48 = 0.25 → <b class="ok">25%</b>', t: 'Y al revés: ¿qué porcentaje es un número de otro? Divida y luego multiplique por cien.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var X = pick([10, 20, 25, 50, 5, 15, 30, 40, 75]), Y = (100 / gcd(X, 100)) * R(1, 12);
        if (Y < 20) Y *= 10;
        return { ex: X + '% ' + he('de') + ' ' + Y, steps: [
          { show: '1% = ' + Y + ' ÷ 100', q: '¿Cuánto es el uno por ciento de ' + Y + '? (' + Y + ' ÷ 100)', a: Y / 100, hint: 'Divida entre cien: mueva el punto decimal dos lugares a la izquierda.' },
          { show: X + '% = ' + (Y / 100) + ' × ' + X, q: 'Ahora multiplique por ' + X + ': ' + (Y / 100) + ' × ' + X + ' = ?', a: Y * X / 100, hint: 'Puede multiplicar ' + Y + ' × ' + X + ' y dividir entre cien.' }] };
      }
      if (lv === 2) {
        var Xp = pick([10, 15, 20, 25, 30, 40, 50]), P = (100 / gcd(Xp, 100)) * R(2, 20), off = P * Xp / 100;
        return { ex: he('Precio ' + P + ' ₪, con un descuento de ' + Xp + '%. ¿Cuánto paga?'), steps: [
          { show: Xp + '% ' + he('de') + ' ' + P, q: '¿Cuántos shekels se descuentan? (' + Xp + '% de ' + P + ')', a: off, hint: 'El uno por ciento es ' + (P / 100) + '. Multiplique por ' + Xp + '.' },
          { show: P + ' − ' + off, q: '¿Cuánto paga después del descuento?', a: P - off, hint: 'Reste el descuento del precio.' }] };
      }
      var B = pick([20, 25, 40, 50, 80, 200, 250, 400]), pc = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), A = B * pc / 100;
      if (A !== Math.round(A)) { B = 200; A = 2 * pc; }
      return { ex: he('¿Qué porcentaje es ' + A + ' de ' + B + '?'), steps: [
        { show: A + ' ÷ ' + B, q: 'Divida: ' + A + ' ÷ ' + B + ' = ? (también sirve una fracción)', a: A / B, hint: 'Puede escribir ' + A + '/' + B + ', o calcularlo como decimal.' },
        { show: (A / B) + ' × 100', q: 'Multiplique por cien. ¿Qué porcentaje es?', a: pc, hint: 'Mueva el punto decimal dos lugares a la derecha.' }] };
    } });

  // ---------- 4. משוואה ממעלה ראשונה ----------
  T.push({ id: 'mishvaa', em: '⚖️', name: 'Ecuaciones con una incógnita', grade: 'Grados 7–8', q: ['35172'],
    lesson: [
      { m: '2x + 3 = 11', t: 'Una ecuación es como una balanza. Lo que está a la izquierda del signo igual pesa exactamente lo mismo que lo que está a la derecha.' },
      { m: '<span class="mx-scale">⚖️</span><br>2x + 3 = 11', t: 'El objetivo: dejar la x sola. Y lo que hacemos a un lado, también lo hacemos al otro, para que la balanza siga equilibrada.' },
      { m: '2x + 3 ' + M('− 3') + ' = 11 ' + M('− 3'), t: 'Primero, eliminamos el tres: restamos tres en ambos lados.' },
      { m: '2x = 8', t: 'Nos queda: dos x igual a ocho.' },
      { m: '2x ' + M('÷ 2') + ' = 8 ' + M('÷ 2'), t: 'Dos x es dos veces x. La operación inversa de la multiplicación es la división, así que dividimos ambos lados entre dos.' },
      { m: 'x = <b class="ok">4</b>', t: 'x es igual a cuatro.' },
      { m: he('Verifique:') + ' 2·4 + 3 = 11 ✓', t: 'Siempre puede verificar: sustituya x por cuatro, y obtendrá once. ¡Correcto!' },
      { m: '5x + 2 = 3x + 10<br>5x − 3x = 10 − 2<br>2x = 8', t: 'Cuando hay una x en ambos lados, pase todas las x a un lado y todos los números al otro. Lo que cambia de lado cambia de signo.' }
    ],
    gen: function (lv) {
      var x = nz(-9, 9);
      if (lv === 1) {
        var b = nz(-15, 15), c = x + b;
        return { ex: lin(1, b) + ' = ' + num(c), steps: [
          { show: lin(1, b) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)) + ' = ' + num(c) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)), q: (b > 0 ? 'Reste ' + b : 'Sume ' + (-b)) + ' en ambos lados. x = ?', a: x, hint: 'x = ' + num(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var a = R(2, 9) * (Math.random() < .2 ? -1 : 1), bb = nz(-15, 15), cc = a * x + bb;
        return { ex: lin(a, bb) + ' = ' + num(cc), steps: [
          { show: lin(a, bb) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)) + ' = ' + num(cc) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)), q: 'Elimine ' + num(bb) + '. ' + lin(a, 0) + ' = ?', a: cc - bb, hint: num(cc) + (bb > 0 ? ' − ' + bb : ' + ' + (-bb)) + ' = ?' },
          { show: lin(a, 0) + ' = ' + num(cc - bb), q: 'Divida ambos lados entre ' + num(a) + '. x = ?', a: x, hint: num(cc - bb) + ' ÷ ' + p(a) + ' = ?' }], fin: 'x = ' + num(x) };
      }
      var A, C; do { A = nz(-6, 9); C = nz(-6, 9); } while (A === C);
      var B1 = nz(-12, 12), D = (A - C) * x + B1;
      return { ex: lin(A, B1) + ' = ' + lin(C, D), steps: [
        { show: lin(A, 0) + ' ' + M(C < 0 ? '+ ' + lin(-C, 0) : '− ' + lin(C, 0)) + ' = ' + num(D) + ' ' + M(B1 < 0 ? '+ ' + (-B1) : '− ' + B1), q: 'Pase las x a la izquierda y los números a la derecha. ¿Cuántas x quedan? (' + num(A) + ' − ' + p(C) + ')', a: A - C, hint: 'Reste el número de x del lado derecho al número del lado izquierdo.' },
        { show: lin(A - C, 0) + ' = ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1), q: '¿Cuánto es ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1) + '?', a: D - B1, hint: 'El número ' + num(B1) + ' cambió de lado y cambió de signo.' },
        { show: lin(A - C, 0) + ' = ' + num(D - B1), q: 'Divida entre ' + num(A - C) + '. x = ?', a: x, hint: num(D - B1) + ' ÷ ' + p(A - C) + ' = ?' }], fin: 'x = ' + num(x) };
    } });

  // ---------- 5. פתיחת סוגריים וכינוס איברים ----------
  T.push({ id: 'pilug', em: '🔓', name: 'Quitar paréntesis y reducir términos semejantes', grade: 'Grados 7 y 9',
    lesson: [
      { m: '3(x + 4)', t: 'Un número pegado a los paréntesis significa multiplicación: tres veces lo que está dentro de los paréntesis.' },
      { m: '(x + 4) + (x + 4) + (x + 4)', t: 'Tres por x más cuatro. Si contamos, aquí hay tres x y tres por cuatro.' },
      { m: M('3·x') + ' + ' + M('3·4') + ' = 3x + 12', t: 'Esta es la propiedad distributiva: multiplique el número de afuera por cada uno de los términos de adentro.' },
      { m: '−2(x − 5) = −2x ' + M('+ 10'), t: 'Cuidado con el signo menos: menos dos por menos cinco es más diez. Menos por menos da más.' },
      { m: M('3x') + ' + 12 + ' + M('2x') + ' + 1', t: 'Después de quitar paréntesis, reduzca términos semejantes: x con x, y números con números.' },
      { m: '= <b class="ok">5x + 13</b>', t: 'Tres x más dos x es cinco x. Doce más uno es trece.' }
    ],
    gen: function (lv) {
      var a = R(2, 9), b = nz(-9, 9);
      if (lv === 1) return { ex: num(a) + '(' + lin(1, b) + ')', steps: [
        { show: M(a + '·x') + ' + ' + a + '·' + p(b), q: '¿Cuánto es ' + a + ' veces x? (el coeficiente de x)', a: a, hint: a + ' veces x es ' + a + 'x. El número antes de la x es ' + a + '.' },
        { show: a + 'x + ' + M(a + '·' + p(b)), q: '¿Cuánto es ' + a + ' × ' + p(b) + '?', a: a * b, hint: b < 0 ? 'Positivo por negativo da negativo.' : 'Multiplicación normal.' }], fin: lin(a, a * b) };
      var c = nz(-6, 9), d = nz(-12, 12);
      if (lv === 2) return { ex: a + '(' + lin(1, b) + ') ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Quite los paréntesis: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplique ' + a + ' por el número que está dentro de los paréntesis.' },
        { show: M(a + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + ' ' + M(c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Reduzca las x: ' + a + ' + ' + p(c) + ' = ?', a: a + c, hint: 'Solo los números delante de la x.' },
        { show: lin(a + c, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (d < 0 ? ' − ' + (-d) : ' + ' + d)), q: 'Y ahora los números: ' + num(a * b) + ' + ' + p(d) + ' = ?', a: a * b + d, hint: 'Solo los números sin x.' }], fin: lin(a + c, a * b + d) };
      var c3 = R(2, 6), d3 = nz(-8, 8);
      return { ex: a + '(' + lin(1, b) + ') − ' + c3 + '(' + lin(1, d3) + ')', steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' − ' + c3 + '(' + lin(1, d3) + ')', q: 'Quite el primer paréntesis: ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplicación normal.' },
        { show: lin(a, a * b) + ' ' + M('−' + c3 + 'x') + ' ' + M('−' + c3 + '·' + p(d3)), q: 'En el segundo paréntesis, multiplique por ' + num(-c3) + ' (¡incluido el signo menos!). ¿Cuánto es ' + num(-c3) + ' × ' + p(d3) + '?', a: -c3 * d3, hint: d3 < 0 ? 'Menos por menos da más.' : 'Menos por más da menos.' },
        { show: M(a + 'x − ' + c3 + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3)), q: 'Reduzca las x: ' + a + ' − ' + c3 + ' = ?', a: a - c3, hint: 'Solo los coeficientes de x.' },
        { show: lin(a - c3, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3))), q: 'Y ahora los números: ' + num(a * b) + ' + ' + p(-c3 * d3) + ' = ?', a: a * b - c3 * d3, hint: 'Solo los números sin x.' }], fin: lin(a - c3, a * b - c3 * d3) };
    } });

  // ---------- 6. משפט פיתגורס ----------
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
  T.push({ id: 'pitagoras', em: '📐', name: 'Teorema de Pitágoras', grade: 'Grados 7–9', q: ['35172'],
    lesson: [
      { m: TRI, t: 'En un triángulo rectángulo, el lado largo opuesto al ángulo recto se llama hipotenusa. Los otros dos lados se llaman catetos.' },
      { m: SQ, t: 'Si construye un cuadrado sobre cada lado, el área del cuadrado sobre la hipotenusa es exactamente igual a la suma de los otros dos cuadrados. Nueve más dieciséis, veinticinco.' },
      { m: 'a² + b² = c²', t: 'Este es el teorema de Pitágoras: a al cuadrado más b al cuadrado es igual a c al cuadrado. c es siempre la hipotenusa.' },
      { m: '3² + 4² = 9 + 16 = ' + M('25'), t: 'En nuestro ejemplo: tres al cuadrado es nueve, cuatro al cuadrado es dieciséis. Juntos, veinticinco.' },
      { m: 'c = √25 = <b class="ok">5</b>', t: 'c al cuadrado es veinticinco, así que c es la raíz cuadrada de veinticinco: cinco.' },
      { m: he('Cateto faltante:') + '<br>b² = c² − a²', t: '¿Y si falta un cateto? Reste: la hipotenusa al cuadrado menos el cateto al cuadrado, y luego saque la raíz cuadrada.' }
    ],
    gen: function (lv) {
      var t = pick(TRIPLES), k = lv === 1 ? R(1, 2) : 1, a = t[0] * k, b = t[1] * k, c = t[2] * k;
      if (Math.random() < .5) { var s = a; a = b; b = s; }
      if (lv === 1) return { ex: he('Catetos ' + a + ' y ' + b + '. ¿Cuánto mide la hipotenusa?'), steps: [
        { show: M(a + '²') + ' + ' + b + '² = c²', q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: (a * a) + ' + ' + M(b + '²') + ' = c²', q: b + '² = ?', a: b * b, hint: b + ' × ' + b },
        { show: M((a * a) + ' + ' + (b * b)) + ' = c²', q: '¿Cuánto es c²?', a: c * c, hint: 'Súmelos.' },
        { show: 'c = √' + (c * c), q: 'c = √' + (c * c) + ' = ?', a: c, hint: '¿Qué número multiplicado por sí mismo da ' + (c * c) + '?' }], fin: 'c = ' + c };
      if (lv === 2) return { ex: he('Hipotenusa ' + c + ', cateto ' + a + '. ¿Cuánto mide el otro cateto?'), steps: [
        { show: 'b² = ' + M(c + '²') + ' − ' + a + '²', q: c + '² = ?', a: c * c, hint: c + ' × ' + c },
        { show: 'b² = ' + (c * c) + ' − ' + M(a + '²'), q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: 'b² = ' + M((c * c) + ' − ' + (a * a)), q: '¿Cuánto es b²?', a: b * b, hint: 'Reste: la hipotenusa al cuadrado menos el cateto al cuadrado.' },
        { show: 'b = √' + (b * b), q: 'b = √' + (b * b) + ' = ?', a: b, hint: '¿Qué número multiplicado por sí mismo da ' + (b * b) + '?' }], fin: 'b = ' + b };
      var x = R(2, 9), y; do { y = R(2, 12); } while (TRIPLES.some(function (q) { return (q[0] === x && q[1] === y) || (q[1] === x && q[0] === y); }));
      var cc = Math.sqrt(x * x + y * y);
      return { ex: he('Catetos ' + x + ' y ' + y + '. ¿Cuánto mide la hipotenusa? (redondeado a un decimal)'), steps: [
        { show: M(x + '²') + ' + ' + M(y + '²'), q: x + '² + ' + y + '² = ?', a: x * x + y * y, hint: (x * x) + ' + ' + (y * y) },
        { show: 'c = √' + (x * x + y * y), q: 'c = √' + (x * x + y * y) + ' ≈ ? (un decimal)', a: r1(cc), tol: 0.051, hint: 'La raíz está entre ' + Math.floor(cc) + ' Para ' + Math.ceil(cc) + '. Puede usar la calculadora.' }], fin: 'c ≈ ' + r1(cc) };
    } });

  // ---------- 7. נוסחת השורשים ----------
  T.push({ id: 'shorashim', em: '√', name: 'Ecuaciones cuadráticas y la fórmula cuadrática', grade: 'Grados 9–10', q: ['35172'],
    lesson: [
      { m: 'x² − 5x + 6 = 0', t: 'Una ecuación cuadrática es una ecuación con x al cuadrado. Se escribe así: a por x al cuadrado, más b por x, más c, igual a cero.' },
      { m: 'a = 1 &nbsp; b = ' + M('−5') + ' &nbsp; c = 6', t: 'Primero, identifique los coeficientes. Preste atención al signo: aquí b es menos cinco, no cinco.' },
      { m: 'x = ' + F('−b ± √(b² − 4ac)', '2a'), t: 'Esta es la fórmula cuadrática. Parece intimidante, pero la vemos paso a paso.' },
      { m: 'Δ = b² − 4ac = 25 − 24 = ' + M('1'), t: 'Paso uno: lo que está bajo la raíz cuadrada. Se llama discriminante. Menos cinco al cuadrado es veinticinco. Cuatro por uno por seis es veinticuatro. El discriminante es igual a uno.' },
      { m: '√Δ = √1 = 1', t: 'La raíz cuadrada de uno es uno.' },
      { m: 'x₁ = ' + F('5 + 1', '2') + ' = <b class="ok">3</b> &nbsp; x₂ = ' + F('5 − 1', '2') + ' = <b class="ok">2</b>', t: 'Ahora sustituya. Menos b es cinco. Una vez con más: cinco más uno, dividido entre dos, es tres. Y una vez con menos: cinco menos uno, dividido entre dos, es dos.' },
      { m: 'Δ < 0 → ' + he('Sin solución') + '<br>Δ = 0 → ' + he('Una solución'), t: 'Si el discriminante es negativo, no hay solución. Si es cero, hay una sola solución.' },
      { m: he('Verifique:') + ' 3² − 5·3 + 6 = 0 ✓', t: 'Ahora compruebe: tres al cuadrado, menos cinco por tres, más seis. Obtiene cero. Correcto.' }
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
        { show: quad(a, b, c), q: '¿Cuánto vale b? (con su signo)', a: b, hint: 'b es el número delante de x (no x al cuadrado). Si hay un signo menos, b es negativo.' },
        { show: 'Δ = ' + M(p(b) + '²') + ' − 4·' + p(a) + '·' + p(c), q: p(b) + '² = ?', a: b * b, hint: 'Un número al cuadrado siempre es positivo.' },
        { show: 'Δ = ' + (b * b) + ' − ' + M('4·' + p(a) + '·' + p(c)), q: '4 × ' + p(a) + ' × ' + p(c) + ' = ?', a: 4 * a * c, hint: 'Fíjese en los signos.' },
        { show: 'Δ = ' + M((b * b) + ' − ' + p(4 * a * c)), q: 'Δ = ?', a: D, hint: (b * b) + ' − ' + p(4 * a * c) },
        { show: '√Δ = √' + D, q: '√' + D + ' = ?', a: sq, hint: '¿Qué número multiplicado por sí mismo da ' + D + '?' },
        { show: 'x₁ = ' + F(num(-b) + ' + ' + sq, '2·' + p(a)), q: 'x₁ = (' + num(-b) + ' + ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b + sq) / (2 * a), hint: 'Menos b es ' + num(-b) + '. Sume la raíz cuadrada y divida entre ' + num(2 * a) + '. Puede responder con una fracción, por ejemplo 1/2.' },
        { show: 'x₂ = ' + F(num(-b) + ' − ' + sq, '2·' + p(a)), q: 'x₂ = (' + num(-b) + ' − ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b - sq) / (2 * a), hint: 'Ahora con un menos antes de la raíz cuadrada.' }
      ];
      var fx = function (v) { return Number.isInteger(v) ? num(v) : fracVal(Math.round(v * 2 * Math.abs(a)), 2 * Math.abs(a)); };
      return { ex: quad(a, b, c), steps: st, fin: 'x₁ = ' + fx((-b + sq) / (2 * a)) + ' &nbsp; x₂ = ' + fx((-b - sq) / (2 * a)) };
    } });

  // ---------- ציורים נוספים ----------
  function dots(r, c) { var s = ''; for (var i = 0; i < r * c; i++) s += '<i></i>'; return '<div class="mx-dots" style="grid-template-columns:repeat(' + c + ',1fr);width:' + (c * 1.7) + 'rem">' + s + '</div>'; }
  function rect(w, h, cut) { var s = ''; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += '<i' + (cut && x >= w - cut[0] && y < cut[1] ? ' class="cut"' : '') + '></i>'; return '<div class="mx-rect" style="grid-template-columns:repeat(' + w + ',1fr);width:' + (w * 1.6) + 'rem">' + s + '</div>'; }
  function pw(b, n) { return p(b) + '<sup>' + n + '</sup>'; }

  // ---------- לוח הכפל ----------
  T.push({ id: 'kefel', em: '✖️', name: 'Tabla de multiplicar', grade: 'Grados 2–3',
    lesson: [
      { m: dots(3, 4), t: '¿Cuántos puntos hay? Puede contarlos uno por uno, pero hay una forma más rápida: tres filas, con cuatro puntos en cada fila.' },
      { m: '4 + 4 + 4 = 12<br>3 × 4 = <b class="ok">12</b>', t: 'Tres por cuatro. Multiplicar es sumar el mismo número varias veces. Tres por cuatro es cuatro más cuatro más cuatro, que es doce.' },
      { m: '3 × 4 = 4 × 3', t: 'Y si gira la imagen, hay cuatro filas de tres. El resultado es el mismo. Así que solo necesita memorizar la mitad de la tabla de multiplicar.' },
      { m: '7 × 8 = 7 × 5 + 7 × 3<br>= 35 + 21 = <b class="ok">56</b>', t: 'Divida una multiplicación difícil en dos fáciles. Siete por ocho es siete por cinco, más siete por tres. Treinta y cinco más veintiuno es cincuenta y seis.' },
      { m: '23 × 4 = 20 × 4 + 3 × 4<br>= 80 + 12 = <b class="ok">92</b>', t: 'También puede multiplicar un número grande de esta forma: sepárelo en decenas y unidades. Veinte por cuatro es ochenta, tres por cuatro es doce. Juntos, noventa y dos.' },
      { m: '× 2 → ' + he('Por 2: duplíquelo') + '<br>× 10 → ' + he('Agregue un cero') + '<br>× 5 → ' + he('Mitad de por 10'), t: 'Atajos: por dos significa duplicar. Por diez significa agregar un cero. Y por cinco es la mitad de lo que obtiene con por diez.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 5), b = R(2, 9), st = [], sum = b, line = String(b);
        for (var i = 2; i <= a; i++) { st.push({ show: line + ' + ' + M(b), q: (i === 2 ? b + ' + ' + b : sum + ' + ' + b) + ' = ?', a: sum + b, hint: 'Agregue otro ' + b + '. Es la vez número ' + i + ' de ' + a + '.' }); sum += b; line = String(sum); }
        return { ex: a + ' × ' + b, steps: st, fin: a + ' × ' + b + ' = ' + a * b };
      }
      if (lv === 2) {
        var x = R(6, 9), y = R(6, 9);
        return { ex: x + ' × ' + y, steps: [
          { show: M(x + ' × 5') + ' + ' + x + ' × ' + (y - 5), q: 'Separe ' + y + ' en 5 más ' + (y - 5) + '. ¿Cuánto es ' + x + ' × 5?', a: x * 5, hint: 'La mitad de ' + x + ' × 10 = ' + x * 10 + '.' },
          { show: (x * 5) + ' + ' + M(x + ' × ' + (y - 5)), q: '¿Cuánto es ' + x + ' × ' + (y - 5) + '?', a: x * (y - 5), hint: (y - 5) === 1 ? 'Multiplicar por uno no cambia nada.' : 'Puede sumar ' + x + ' varias veces.' },
          { show: M((x * 5) + ' + ' + x * (y - 5)), q: 'Sume: ' + (x * 5) + ' + ' + x * (y - 5) + ' = ?', a: x * y, hint: 'Suma sencilla.' }], fin: x + ' × ' + y + ' = ' + x * y };
      }
      var t = R(1, 9), u = R(1, 9), m = R(3, 9), n = t * 10 + u;
      return { ex: n + ' × ' + m, steps: [
        { show: M(t * 10 + ' × ' + m) + ' + ' + u + ' × ' + m, q: 'Descompóngalo: ' + n + ' = ' + t * 10 + ' + ' + u + '. ¿Cuánto es ' + t * 10 + ' × ' + m + '?', a: t * 10 * m, hint: t + ' × ' + m + ' y agregue un cero.' },
        { show: t * 10 * m + ' + ' + M(u + ' × ' + m), q: u + ' × ' + m + ' = ?', a: u * m, hint: 'De la tabla de multiplicar.' },
        { show: M(t * 10 * m + ' + ' + u * m), q: 'Sume: ' + t * 10 * m + ' + ' + u * m + ' = ?', a: n * m, hint: 'Suma sencilla.' }], fin: n + ' × ' + m + ' = ' + n * m };
    } });

  // ---------- שטח והיקף ----------
  T.push({ id: 'shetach', em: '▭', name: 'Área y perímetro', grade: 'Grados 4–7', q: ['35172'],
    lesson: [
      { m: rect(5, 3), t: 'Este es un rectángulo de cinco de largo y tres de alto. Cada cuadrito mide un centímetro por un centímetro.' },
      { m: he('Perímetro = el contorno') + '<br>5 + 3 + 5 + 3 = <b class="ok">16</b>', t: 'El perímetro es la distancia alrededor de una figura, como una cerca. Sume todos los lados: cinco más tres más cinco más tres es dieciséis centímetros.' },
      { m: '(5 + 3) × 2 = <b class="ok">16</b>', t: 'Un rectángulo tiene dos pares de lados iguales, así que hay un atajo: largo más ancho, por dos.' },
      { m: he('Área = cuántos cuadritos hay dentro') + '<br>5 × 3 = <b class="ok">15</b> ' + he('cm²'), t: 'El área es cuánto espacio hay dentro, como una alfombra. Cuente los cuadritos: tres filas de cinco, quince. Largo por ancho. Se mide en centímetros cuadrados.' },
      { m: he('Triángulo:') + '<br>' + F('base × altura', '2'), t: 'Un triángulo es la mitad de un rectángulo. Por eso su área es base por altura, dividido entre dos.' },
      { m: rect(6, 4, [2, 2]) + '24 − 4 = <b class="ok">20</b>', t: '¿Y una figura compleja? Calcule un rectángulo grande y reste la parte que falta. Seis por cuatro es veinticuatro, menos una esquina de dos por dos, es veinte.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(3, 15), b = R(2, 12);
        return { ex: he('Un rectángulo ' + a + ' en ' + b + ' cm. ¿Cuál es su perímetro y su área?'), steps: [
          { show: he('Circunferencia:') + ' (' + M(a + ' + ' + b) + ') × 2', q: 'Para el perímetro, primero largo más ancho: ' + a + ' + ' + b + ' = ?', a: a + b, hint: 'Suma sencilla.' },
          { show: he('Circunferencia:') + ' ' + M((a + b) + ' × 2'), q: 'Por dos. ¿Cuál es el perímetro?', a: 2 * (a + b), hint: 'Hay dos largos y dos anchos.' },
          { show: he('Área:') + ' ' + M(a + ' × ' + b), q: 'Ahora el área: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Largo por ancho.' }], fin: he('Circunferencia ' + 2 * (a + b) + ' cm · Área ' + a * b + ' cm²') };
      }
      if (lv === 2) {
        var bs = R(3, 14), h = R(2, 12); if (bs * h % 2) bs++;
        return { ex: he('Un triángulo con base ' + bs + ' cm y altura ' + h + ' cm. ¿Cuál es el área?'), steps: [
          { show: F(M(bs + ' × ' + h), '2'), q: 'Base por altura: ' + bs + ' × ' + h + ' = ?', a: bs * h, hint: 'Multiplicación normal.' },
          { show: F(bs * h, '2'), q: 'Dividido entre dos. ¿Cuál es el área?', a: bs * h / 2, hint: 'Un triángulo es la mitad de un rectángulo.' }], fin: he('Área ' + bs * h / 2 + ' cm²') };
      }
      var W = R(7, 14), H = R(5, 10), cw = R(2, W - 3), ch = R(2, H - 2);
      return { ex: he('Un rectángulo ' + W + ' en ' + H + ' con una esquina recortada que mide ' + cw + ' en ' + ch + '. ¿Qué área queda?'), steps: [
        { show: M(W + ' × ' + H) + ' − ' + cw + ' × ' + ch, q: 'Área del rectángulo grande: ' + W + ' × ' + H + ' = ?', a: W * H, hint: 'Largo por ancho.' },
        { show: W * H + ' − ' + M(cw + ' × ' + ch), q: 'Área de la esquina recortada: ' + cw + ' × ' + ch + ' = ?', a: cw * ch, hint: 'La esquina también es un rectángulo.' },
        { show: M(W * H + ' − ' + cw * ch), q: 'Reste. ¿Cuánto queda?', a: W * H - cw * ch, hint: 'El grande menos la esquina.' }], fin: he('Área ' + (W * H - cw * ch) + ' cm²') };
    } });

  // ---------- כפל וחילוק שברים ----------
  function coprime(lo, hi) { var a, b; do { b = R(lo, hi); a = R(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; }
  T.push({ id: 'kefel-shvarim', em: '🍰', name: 'Multiplicación y división de fracciones', grade: '6.º grado',
    lesson: [
      { m: F(1, 2) + ' × ' + F(2, 3) + ' = ?', t: 'Multiplicar fracciones es más fácil que sumarlas. ¡No necesita denominador común!' },
      { m: bars([[2, 3], [1, 3, ' b']]), t: 'Un medio por dos tercios significa la mitad de dos tercios. La mitad de dos piezas es una pieza, un tercio.' },
      { m: F(M('1 × 2'), M('2 × 3')) + ' = ' + F(2, 6) + ' = ' + F(1, 3), t: 'La regla: numerador por numerador, y denominador por denominador. Uno por dos es dos. Dos por tres es seis. Dos sextos, que se simplifica a un tercio.' },
      { m: '3 × ' + F(2, 5) + ' = ' + F('3 × 2', '5') + ' = ' + F(6, 5), t: 'Un número entero por una fracción: multiplique solo el numerador.' },
      { m: he('El recíproco de') + ' ' + F(3, 4) + ' ' + he('Él') + ' ' + F(4, 3), t: 'Para dividir necesita saber qué es un recíproco: invierta la fracción, de modo que el numerador pase abajo y el denominador arriba.' },
      { m: F(1, 2) + ' ÷ ' + F(3, 4) + ' = ' + F(1, 2) + ' × ' + M(F(4, 3)) + ' = ' + F(4, 6) + ' = ' + F(2, 3), t: 'Dividir entre una fracción es multiplicar por su recíproco. Un medio entre tres cuartos es un medio por cuatro tercios, que es cuatro sextos, o dos tercios.' }
    ],
    gen: function (lv) {
      var f1 = coprime(2, 9), f2 = coprime(2, 9), a = f1[0], b = f1[1], c = f2[0], d = f2[1], st = [], s;
      if (lv === 2) {
        var n = R(2, 9);
        st.push({ show: F(M(n + ' × ' + a), b), q: 'Un número entero por una fracción: multiplique solo el numerador. ' + n + ' × ' + a + ' = ?', a: n * a, hint: 'El denominador se mantiene en ' + b + '.' });
        s = simplifyStep(n * a, b); if (s) st.push(s);
        return { ex: n + ' × ' + F(a, b), steps: st, fin: fracVal(n * a, b) };
      }
      var div = lv === 3, C = c, D = d;
      if (div) {
        st.push({ show: F(a, b) + ' ÷ ' + M(F(c, d)), q: '¿Cuál es el recíproco de ' + c + '/' + d + '? (escríbalo como fracción)', a: d / c, fr: [d, c], hint: 'Inviértala: el numerador ' + c + ' pasa abajo, y el denominador ' + d + ' pasa arriba.' });
        C = d; D = c;
      }
      var pre = div ? F(a, b) + ' × ' + F(C, D) : F(a, b) + ' × ' + F(c, d);
      st.push({ show: F(M(a + ' × ' + C), b + ' × ' + D), q: (div ? 'Ahora multiplique. ' : '') + 'Numerador por numerador: ' + a + ' × ' + C + ' = ?', a: a * C, hint: 'Multiplique los números de arriba.' });
      st.push({ show: F(a * C, M(b + ' × ' + D)), q: 'Denominador por denominador: ' + b + ' × ' + D + ' = ?', a: b * D, hint: 'Multiplique los números de abajo.' });
      s = simplifyStep(a * C, b * D); if (s) st.push(s);
      return { ex: F(a, b) + (div ? ' ÷ ' + F(c, d) : ' × ' + F(c, d)), steps: st, fin: fracVal(a * C, b * D), pre: pre };
    } });

  // ---------- חזקות ----------
  T.push({ id: 'chezkot', em: '⚡', name: 'Exponentes', grade: 'Grados 7 y 9',
    lesson: [
      { m: pw(2, 3) + ' = 2 × 2 × 2 = <b class="ok">8</b>', t: 'Una potencia es un número multiplicado por sí mismo varias veces. Dos a la potencia de tres es dos por dos por dos, que es ocho.' },
      { m: he('Base') + ' 2<sup>3</sup> ' + he('Exponente'), t: 'El número grande se llama base: lo que se multiplica. El número pequeño elevado se llama exponente: cuántas veces.' },
      { m: pw(2, 3) + ' × ' + pw(2, 2) + ' = 2<sup>' + M('3 + 2') + '</sup> = ' + pw(2, 5), t: 'Al multiplicar potencias con la misma base, sume los exponentes. Tres doses más dos doses son cinco doses.' },
      { m: pw(3, 5) + ' ÷ ' + pw(3, 2) + ' = 3<sup>' + M('5 − 2') + '</sup> = ' + pw(3, 3), t: 'Al dividir, reste los exponentes.' },
      { m: '(' + pw(2, 3) + ')<sup>2</sup> = 2<sup>' + M('3 × 2') + '</sup> = ' + pw(2, 6), t: 'Y para una potencia de una potencia: multiplique los exponentes.' },
      { m: pw(5, 0) + ' = 1<br>(−2)<sup>2</sup> = 4 &nbsp; (−2)<sup>3</sup> = −8', t: 'Todo número distinto de cero elevado a cero es igual a uno. Un número negativo elevado a un exponente par es positivo, y elevado a uno impar es negativo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var b = R(2, 5), n = b > 3 ? R(2, 3) : R(2, 4), st = [], v = b;
        for (var i = 2; i <= n; i++) { st.push({ show: (i === 2 ? b : v) + ' × ' + M(b), q: (i === 2 ? b : v) + ' × ' + b + ' = ?', a: v * b, hint: 'Multiplique otra vez por ' + b + '. Es la vez ' + i + ' de ' + n + '.' }); v *= b; }
        if (Math.random() < .3) { var nb = -b; return { ex: '(' + num(nb) + ')<sup>' + n + '</sup>', steps: st.concat([{ show: '(' + num(nb) + ')<sup>' + n + '</sup>', q: 'Ahora con el signo: ¿cuál es el resultado de (' + num(nb) + ')^' + n + '?', a: Math.pow(nb, n), hint: n % 2 ? 'Exponente impar: el resultado es negativo.' : 'Exponente par: el resultado es positivo.' }]), fin: num(Math.pow(nb, n)) }; }
        return { ex: pw(b, n), steps: st, fin: pw(b, n) + ' = ' + Math.pow(b, n) };
      }
      var B = pick([2, 2, 3, 10]), m, k, kind = lv === 2 ? pick(['mul', 'div']) : pick(['pow', 'div', 'mul']);
      if (kind === 'mul') { m = R(2, B === 2 ? 5 : 3); k = R(2, B === 2 ? 5 : 3); }
      else if (kind === 'div') { m = R(4, B === 2 ? 9 : 6); k = R(1, m - 1); }
      else { m = R(2, 3); k = R(2, B === 2 ? 3 : 2); }
      var e = kind === 'mul' ? m + k : kind === 'div' ? m - k : m * k;
      var ex = kind === 'pow' ? '(' + pw(B, m) + ')<sup>' + k + '</sup>' : pw(B, m) + (kind === 'mul' ? ' × ' : ' ÷ ') + pw(B, k);
      var rule = kind === 'mul' ? 'Al multiplicar: sume los exponentes. ' + m + ' + ' + k : kind === 'div' ? 'Al dividir: reste los exponentes. ' + m + ' − ' + k : 'Potencia de una potencia: multiplique los exponentes. ' + m + ' × ' + k;
      return { ex: ex, steps: [
        { show: B + '<sup>' + M(kind === 'mul' ? m + ' + ' + k : kind === 'div' ? m + ' − ' + k : m + ' × ' + k) + '</sup>', q: '¿Cuál es el nuevo exponente?', a: e, hint: rule },
        { show: pw(B, e), q: B + ' elevado a ' + e + ' = ?', a: Math.pow(B, e), hint: B === 10 ? 'Un uno seguido de ' + e + ' ceros.' : 'Multiplique ' + B + ' por sí mismo ' + e + ' veces.' }], fin: pw(B, e) + ' = ' + Math.pow(B, e) };
    } });

  // ---------- מערכת משוואות ----------
  T.push({ id: 'maarechet', em: '🔗', name: 'Sistema de ecuaciones', grade: 'Grados 8–9',
    lesson: [
      { m: 'x + y = 10<br>x − y = 4', t: 'Un sistema de ecuaciones: dos incógnitas y dos ecuaciones que deben cumplirse ambas. Buscamos un par de números que cumpla las dos.' },
      { m: 'x + ' + M('y') + ' = 10<br>x ' + M('− y') + ' = 4', t: 'Fíjese: la primera tiene más y y la segunda tiene menos y. Si sumamos las ecuaciones, la y desaparecerá.' },
      { m: '2x = 14', t: 'Sume: x más x es 2x. y menos y es cero. Diez más cuatro es catorce. Nos queda una ecuación simple.' },
      { m: 'x = <b class="ok">7</b>', t: 'Divida entre dos: x es igual a siete.' },
      { m: '7 + y = 10 → y = <b class="ok">3</b>', t: 'Sustituya siete en una de las ecuaciones y encuentre y: tres.' },
      { m: he('Otra forma, sustitución:') + '<br>y = 2x + 1<br>3x + y = 11 → 3x + (2x + 1) = 11', t: 'Otra forma es la sustitución. Si ya sabe cuánto vale y, póngalo en su lugar en la otra ecuación, y solo queda x.' },
      { m: he('Verifique:') + ' 7 + 3 = 10 ✓ &nbsp; 7 − 3 = 4 ✓', t: 'Por último, compruebe ambas ecuaciones. Si las dos son verdaderas, lo resolvió.' }
    ],
    gen: function (lv) {
      var x = nz(-6, 9), y = nz(-6, 9);
      if (lv === 1) {
        var s = x + y, d = x - y;
        return { ex: 'x + y = ' + num(s) + '<br>x − y = ' + num(d), steps: [
          { show: '2x = ' + M(num(s) + ' + ' + p(d)), q: 'Sume las ecuaciones. La y desaparece. 2x = ?', a: s + d, hint: num(s) + ' + ' + p(d) },
          { show: '2x = ' + num(s + d), q: 'x = ?', a: x, hint: 'Divida entre dos.' },
          { show: num(x) + ' + y = ' + num(s), q: 'Sustituya en la primera. y = ?', a: y, hint: 'y = ' + num(s) + ' − ' + p(x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      if (lv === 2) {
        var a, b; do { a = R(2, 7); b = R(1, 6); } while (a === b);
        var c1 = a * x + y, c2 = b * x + y;
        return { ex: lin(a, 0) + ' + y = ' + num(c1) + '<br>' + lin(b, 0) + ' + y = ' + num(c2), steps: [
          { show: M(lin(a, 0) + ' − ' + lin(b, 0)) + ' = ' + num(c1) + ' − ' + p(c2), q: 'Reste la segunda de la primera, y la y desaparece. ¿Cuántas x quedan? (' + a + ' − ' + b + ')', a: a - b, hint: 'Solo los coeficientes de x.' },
          { show: lin(a - b, 0) + ' = ' + M(num(c1) + ' − ' + p(c2)), q: num(c1) + ' − ' + p(c2) + ' = ?', a: c1 - c2, hint: 'Los números del lado derecho.' },
          { show: lin(a - b, 0) + ' = ' + num(c1 - c2), q: 'x = ?', a: x, hint: 'Divida entre ' + num(a - b) + '.' },
          { show: a + '·' + p(x) + ' + y = ' + num(c1), q: 'Sustituya en la primera. y = ?', a: y, hint: 'y = ' + num(c1) + ' − ' + num(a * x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      var m, k, A, Bc; do { m = nz(-3, 4); A = nz(-4, 5); Bc = nz(-3, 4); } while (A + Bc * m === 0);
      k = y - m * x; var C = A * x + Bc * y;
      return { ex: 'y = ' + lin(m, k) + '<br>' + lin(A, 0) + (Bc < 0 ? ' − ' : ' + ') + lin(Math.abs(Bc), 0, 'y') + ' = ' + num(C), steps: [
        { show: lin(A, 0) + ' + ' + p(Bc) + '·' + M('(' + lin(m, k) + ')') + ' = ' + num(C), q: 'Sustituya y en la segunda ecuación y abra el paréntesis. ¿Cuántas x hay en total? (' + num(A) + ' + ' + p(Bc) + '·' + p(m) + ')', a: A + Bc * m, hint: p(Bc) + ' × ' + p(m) + ' = ' + num(Bc * m) + ', más ' + num(A) + '.' },
        { show: lin(A + Bc * m, 0) + ' + ' + M(p(Bc) + '·' + p(k)) + ' = ' + num(C), q: 'Y el número que salió del paréntesis: ' + p(Bc) + ' × ' + p(k) + ' = ?', a: Bc * k, hint: 'Fíjese en los signos.' },
        { show: lin(A + Bc * m, Bc * k) + ' = ' + num(C), q: 'x = ?', a: x, hint: 'Pase ' + num(Bc * k) + ' al otro lado y divida entre ' + num(A + Bc * m) + '.' },
        { show: 'y = ' + num(m) + '·' + p(x) + (k < 0 ? ' − ' + (-k) : ' + ' + k), q: 'Sustituya x en la primera ecuación. y = ?', a: y, hint: num(m * x) + (k < 0 ? ' − ' + (-k) : ' + ' + k) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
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
      var pre = i > 0 && started ? 'Baje el dígito ' + dig + ' y obtiene ' + cur + '. ' : (carried ? 'El primer dígito es menor que ' + d + ', así que tome dos dígitos: ' + cur + '. ' : '');
      started = true;
      var qd = Math.floor(cur / d), r = cur - qd * d;
      st.push({ show: M(cur) + ' ÷ ' + d, q: pre + '¿Cuántas veces cabe ' + d + ' en ' + cur + '?', a: qd, hint: 'Encuentre el mayor número tal que ' + d + ' por él no sea mayor que ' + cur + '. Por ejemplo ' + d + ' × ' + qd + ' = ' + d * qd + '.' });
      if (r && i < s.length - 1) st.push({ show: cur + ' − ' + M(d + ' × ' + qd), q: '¿Cuánto queda? ' + cur + ' − ' + d * qd + ' = ?', a: r, hint: d + ' × ' + qd + ' = ' + d * qd + '. Reste de ' + cur + '.' });
      rem = r; carried = false;
    }
    st.push({ show: n + ' ÷ ' + d, q: 'Escriba los dígitos que encontró en orden. ¿Cuál es el resultado?', a: n / d, hint: 'Cada respuesta a «¿cuántas veces cabe?» es un dígito del resultado.' });
    return st;
  }
  T.push({ id: 'hiluk', em: '➗', name: 'División larga', grade: 'Grados 4–5',
    lesson: [
      { m: '84 ÷ 4 = ?', t: 'La división larga es una forma de dividir un número grande, dígito por dígito, de izquierda a derecha.' },
      { m: M('8') + '4 ÷ 4 → 8 ÷ 4 = ' + M('2'), t: 'Empiece con el primer dígito: ocho. ¿Cuántas veces cabe cuatro en ocho? Dos veces. Ese es el primer dígito del resultado.' },
      { m: '8' + M('4') + ' ÷ 4 → 4 ÷ 4 = ' + M('1'), t: 'Ahora el siguiente dígito: cuatro. Cuatro cabe en cuatro una vez. Ese es el segundo dígito.' },
      { m: '84 ÷ 4 = <b class="ok">21</b>', t: 'Escriba los dígitos en orden: dos y uno, veintiuno.' },
      { m: '72 ÷ 3<br>7 ÷ 3 = 2, ' + he('Quedan') + ' ' + M('1'), t: '¿Y si no divide exactamente? Setenta y dos entre tres. Tres cabe en siete dos veces, da seis, y sobra uno.' },
      { m: M('1') + '2 ÷ 3 = 4', t: 'Baje la cifra siguiente y agréguela al resto: uno y dos forman doce. Tres entra en doce cuatro veces.' },
      { m: '72 ÷ 3 = <b class="ok">24</b>', t: 'La respuesta: veinticuatro. Compruébelo: veinticuatro por tres son setenta y dos.' }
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
  T.push({ id: 'asroni', em: '🔢', name: 'Decimales', grade: 'Grados 5–6',
    lesson: [
      { m: '0.3 = ' + F(3, 10), t: 'Un decimal es otra forma de escribir una fracción de diez, cien o mil. Cero punto tres son tres décimas.' },
      { m: '2.<span class="ok">3</span><span style="color:#86c5e6">5</span><br>' + he('<small>3 décimas · 5 centésimas</small>'), t: 'Cada cifra después del punto vale diez veces menos que la anterior: primero décimas, luego centésimas.' },
      { m: '2.5 + 1.35<br>2.' + M('50') + ' + 1.35 = <b class="ok">3.85</b>', t: 'Al sumar, alinee los puntos decimales. Puede agregar un cero al final: dos y medio es dos punto cinco cero. Luego sume como de costumbre.' },
      { m: '0.3 × 0.4<br>3 × 4 = 12 → 0.' + M('12'), t: 'Al multiplicar, multiplique como si no hubiera punto: tres por cuatro son doce. Cuente las cifras después de los puntos en ambos números, aquí dos, y coloque el punto en el resultado de esa forma.' },
      { m: '3.7 × 10 = 37<br>3.7 ÷ 10 = 0.37', t: 'Por diez, el punto se mueve un lugar a la derecha. Entre diez, un lugar a la izquierda.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(11, 99), b = R(11, 99), minus = Math.random() < .4 && a !== b;
        if (minus && a < b) { var t0 = a; a = b; b = t0; }
        var res = minus ? a - b : a + b;
        return { ex: fx(a, 1) + (minus ? ' − ' : ' + ') + fx(b, 1), steps: [
          { show: M(fx(a, 1)) + (minus ? ' − ' : ' + ') + fx(b, 1), q: '¿Cuántas décimas hay en ' + fx(a, 1) + '?', a: a, hint: 'Quite el punto: ' + fx(a, 1) + ' significa ' + a + ' décimas.' },
          { show: a + (minus ? ' − ' : ' + ') + M(b), q: '¿Y cuántas décimas hay en ' + fx(b, 1) + '?', a: b, hint: 'Quite el punto.' },
          { show: M(a + (minus ? ' − ' : ' + ') + b), q: a + (minus ? ' − ' : ' + ') + b + ' = ? (décimas)', a: res, hint: 'Aritmética común.' },
          { show: res + ' ' + he('décimas'), q: 'Vuelva a poner el punto: ' + res + '¿Cuánto son ', a: res / 10, hint: 'El punto va antes de la última cifra.' }], fin: fx(res, 1) };
      }
      if (lv === 2) {
        var x = R(11, 99), y; do { y = R(101, 999); } while (y % 10 === 0); var xs = x * 10, minus2 = Math.random() < .4;
        if (minus2 && xs < y) { minus2 = false; }
        var r2 = minus2 ? xs - y : xs + y;
        return { ex: fx(x, 1) + (minus2 ? ' − ' : ' + ') + fx(y, 2), steps: [
          { show: M(fx(xs, 2)) + (minus2 ? ' − ' : ' + ') + fx(y, 2), q: 'Agregue un cero para que ambos números estén en centésimas: ' + fx(x, 1) + ' = ' + fx(xs, 2) + '. ¿Cuántas centésimas son?', a: xs, hint: 'Quite el punto de ' + fx(xs, 2) + '.' },
          { show: xs + (minus2 ? ' − ' : ' + ') + M(y), q: '¿Y cuántas centésimas hay en ' + fx(y, 2) + '?', a: y, hint: 'Quite el punto.' },
          { show: M(xs + (minus2 ? ' − ' : ' + ') + y), q: xs + (minus2 ? ' − ' : ' + ') + y + ' = ?', a: r2, hint: 'Aritmética común.' },
          { show: r2 + ' ' + he('centésimas'), q: 'Vuelva a poner el punto, dos cifras desde el final. ¿Cuánto da?', a: r2 / 100, hint: 'Dos cifras después del punto.' }], fin: fx(r2, 2) };
      }
      var p1 = R(1, 2), A = p1 === 1 ? R(2, 9) : R(11, 99), B = R(2, 9), p2 = Math.random() < .5 ? 1 : 0, tot = p1 + p2;
      return { ex: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), steps: [
        { show: M(A + ' × ' + B), q: 'Multiplique sin los puntos: ' + A + ' × ' + B + ' = ?', a: A * B, hint: 'Multiplicación normal.' },
        { show: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), q: '¿Cuántas cifras hay después del punto en ambos números juntos?', a: tot, hint: 'Cuente: en ' + fx(A, p1) + ' Hay ' + p1 + (p2 ? ', y en ' + fx(B, 1) + ' hay 1.' : ', y en ' + B + ' no hay ninguna.') },
        { show: (A * B) + ' → ' + tot + ' ' + he('cifras después del punto'), q: 'Coloque el punto. ¿Cuál es el resultado?', a: A * B / Math.pow(10, tot), hint: 'Cuente ' + tot + ' cifras desde el final y coloque el punto. Si faltan cifras, agregue un cero al frente.' }], fin: String(+(A * B / Math.pow(10, tot)).toFixed(tot)) };
    } });

  // ---------- ממוצע ----------
  T.push({ id: 'memutza', em: '📊', name: 'Promedio', grade: 'Grados 5–6 y 8', q: ['35172'],
    lesson: [
      { m: '80, 90, 70', t: 'Tres exámenes: ochenta, noventa y setenta. ¿Cuál es el promedio?' },
      { m: '<div class="mx-cols"><i style="height:80%"></i><i style="height:90%"></i><i style="height:70%"></i></div>', t: 'Piense en tres torres. El promedio es la altura que tendrían todas si pasáramos bloques de las altas a las bajas hasta igualarlas.' },
      { m: '80 + 90 + 70 = ' + M('240'), t: 'En números: primero sume todos. Doscientos cuarenta.' },
      { m: '240 ÷ ' + M('3') + ' = <b class="ok">80</b>', t: 'Luego divida entre cuántos números hay. Tres exámenes, así que divida entre tres. El promedio es ochenta.' },
      { m: he('¿Un promedio de 85 en cuatro exámenes?') + '<br>85 × 4 = 340', t: '¿Y si quiere alcanzar un promedio determinado? Multiplique el promedio por la cantidad de exámenes para saber cuánto debe sumar el total.' },
      { m: '340 − 240 = <b class="ok">100</b>', t: 'Reste lo que ya tiene y sabrá lo que necesita en el último examen. Aquí necesita cien.' }
    ],
    gen: function (lv) {
      var cnt = lv === 1 ? R(3, 4) : R(4, 6), avg = R(lv === 1 ? 5 : 60, lv === 1 ? 20 : 90), arr = [], s = 0, i;
      for (i = 0; i < cnt - 1; i++) { var v = avg + R(lv === 1 ? -4 : -15, lv === 1 ? 4 : 10); arr.push(v); s += v; }
      var last = avg * cnt - s;
      if (lv < 3) {
        if (last < 0 || last > (lv === 1 ? 40 : 100)) return this.gen(lv);
        arr.push(last);
        return { ex: he((lv === 1 ? '¿Cuál es el promedio de ' : 'Calificaciones: ') + arr.join(', ') + (lv === 1 ? '?' : '. ¿Cuál es el promedio?')), steps: [
          { show: M(arr.join(' + ')), q: 'Súmelas todas. ¿Cuánto obtiene?', a: avg * cnt, hint: 'Puede sumarlas de dos en dos.' },
          { show: (avg * cnt) + ' ÷ ?', q: '¿Cuántos números hay?', a: cnt, hint: 'Cuéntelos.' },
          { show: (avg * cnt) + ' ÷ ' + cnt, q: (avg * cnt) + ' ÷ ' + cnt + ' = ?', a: avg, hint: 'División.' }], fin: he('Promedio ' + avg) };
      }
      var target = R(75, 92), have = arr.slice(0, 3), sh = have[0] + have[1] + have[2], need = target * 4 - sh;
      if (need < 40 || need > 100) return this.gen(lv);
      return { ex: he('Calificaciones: ' + have.join(', ') + '. ¿Qué necesita en el cuarto examen para que el promedio sea ' + target + '?'), steps: [
        { show: M(target + ' × 4'), q: '¿Cuál debe ser el total de los cuatro exámenes? ' + target + ' × 4 = ?', a: target * 4, hint: 'El promedio por la cantidad de exámenes.' },
        { show: M(have.join(' + ')), q: '¿Cuánto tiene ya? ' + have.join(' + ') + ' = ?', a: sh, hint: 'Sume las tres calificaciones.' },
        { show: M((target * 4) + ' − ' + sh), q: '¿Cuánto falta?', a: need, hint: 'Lo que necesita menos lo que tiene.' }], fin: he('Necesita ' + need) };
    } });

  // ---------- יחס ופרופורציה ----------
  T.push({ id: 'yachas', em: '🍹', name: 'Razón y proporción', grade: 'Grados 6 y 8', q: ['35371'],
    lesson: [
      { m: he('3 cuadernos = ₪12') + '<br>' + he('5 cuadernos = ?'), t: 'Tres cuadernos cuestan doce shekels. ¿Cuánto costarán cinco?' },
      { m: he('Un cuaderno:') + ' 12 ÷ 3 = ' + M('4'), t: 'La forma más segura: primero calcule cuánto cuesta uno. Doce entre tres son cuatro shekels.' },
      { m: '4 × 5 = <b class="ok">20</b> ₪', t: 'Ahora multiplique por la cantidad que quiera: cuatro por cinco son veinte shekels.' },
      { m: '2 : 3', t: 'Una razón de dos a tres significa: por cada dos de la primera clase, hay tres de la segunda. Cinco partes en total.' },
      { m: he('40 en una razón 2:3') + '<br>40 ÷ 5 = 8 → 16 , 24', t: 'Para repartir cuarenta en una razón de dos a tres: cinco partes, cada parte es ocho. Dos partes son dieciséis, tres partes son veinticuatro.' },
      { m: F(3, 4) + ' = ' + F(9, 'x') + ' → x = ' + F('4 × 9', '3') + ' = <b class="ok">12</b>', t: 'Y una proporción: dos razones iguales. Multiplique en cruz: cuatro por nueve son treinta y seis, dividido entre tres. x es igual a doce.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var item = pick([['cuadernos', '₪'], ['bolígrafos', '₪'], ['kg de manzanas', '₪'], ['boletos', '₪']]), n1 = R(2, 6), u = R(2, 15), n2; do { n2 = R(2, 12); } while (n2 === n1);
        return { ex: he(n1 + ' ' + item[0] + ' cuestan ' + n1 * u + ' ' + item[1] + '. ¿Cuánto cuestan estos: ' + n2 + '?'), steps: [
          { show: M(n1 * u + ' ÷ ' + n1), q: '¿Cuánto cuesta uno? ' + n1 * u + ' ÷ ' + n1 + ' = ?', a: u, hint: 'Divida el precio entre la cantidad.' },
          { show: M(u + ' × ' + n2), q: '¿Y cuánto cuestan estos: ' + n2 + '?', a: u * n2, hint: 'El precio de uno por la cantidad.' }], fin: he(u * n2 + ' ' + item[1]) };
      }
      if (lv === 2) {
        var a = R(1, 5), b; do { b = R(2, 7); } while (gcd(a, b) !== 1 || a === b); var part = R(2, 12), tot = (a + b) * part;
        return { ex: he('Reparta ' + tot + ' caramelos entre Dana y Yossi en una razón de ' + a + ':' + b + '. ¿Cuántos recibe cada uno?'), steps: [
          { show: M(a + ' + ' + b), q: '¿Cuántas partes hay en total?', a: a + b, hint: 'Sume los números de la razón.' },
          { show: M(tot + ' ÷ ' + (a + b)), q: '¿Cuántos caramelos hay en cada parte?', a: part, hint: 'Divida el total entre la cantidad de partes.' },
          { show: M(a + ' × ' + part), q: '¿Cuántos recibe Dana (' + a + ' partes)?', a: a * part, hint: 'Su número de partes por el tamaño de una parte.' },
          { show: M(b + ' × ' + part), q: '¿Y cuántos recibe Yossi (' + b + ' partes)?', a: b * part, hint: 'Compruebe: juntos deben sumar ' + tot + '.' }], fin: he('Dana ' + a * part + ', Yossi ' + b * part) };
      }
      var A = R(2, 9), B = R(2, 9), k = R(2, 6); if (A === B) B++;
      var C = A * k, X = B * k;
      return { ex: F(A, B) + ' = ' + F(C, 'x'), steps: [
        { show: 'x = ' + F(M(B + ' × ' + C), A), q: 'Multiplique en cruz: ' + B + ' × ' + C + ' = ?', a: B * C, hint: 'El denominador de la primera fracción por el numerador de la segunda.' },
        { show: 'x = ' + F(B * C, M(A)), q: 'Divida entre ' + A + '. x = ?', a: X, hint: (B * C) + ' ÷ ' + A }], fin: 'x = ' + X };
    } });

  // ---------- הסתברות ----------
  T.push({ id: 'histabrut', em: '🎲', name: 'Probabilidad', grade: 'Grados 7–9', q: ['35172', '35371'],
    lesson: [
      { m: '🪙 → ' + F(1, 2), t: 'La probabilidad indica qué tan probable es que algo ocurra. Una moneda tiene dos resultados posibles, y la probabilidad de obtener cara es uno de cada dos, o una mitad.' },
      { m: F(he('Resultados favorables'), he('Todos los resultados')), t: 'La regla: la cantidad de resultados que coinciden con lo que queremos, dividida entre la cantidad de todos los resultados.' },
      { m: '🎲 P(3) = ' + F(1, 6), t: 'Un dado tiene seis resultados posibles. La probabilidad de obtener un tres es uno de cada seis.' },
      { m: '🎲 ' + he('Par') + ': 2, 4, 6 → ' + F(3, 6) + ' = ' + F(1, 2), t: 'La probabilidad de obtener un número par: dos, cuatro o seis. Tres de seis, que es una mitad.' },
      { m: '🔴🔴🔴🔵🔵 → P(🔴) = ' + F(3, 5), t: 'Una bolsa tiene tres bolas rojas y dos azules. La probabilidad de sacar una roja es tres de cinco.' },
      { m: 'P(' + he('No roja') + ') = 1 − ' + F(3, 5) + ' = ' + F(2, 5), t: 'Y la probabilidad de que no ocurra: uno menos la probabilidad de que ocurra. Todas las probabilidades juntas suman uno.' }
    ],
    gen: function (lv) {
      if (lv === 2) {
        var ev = pick([['un número par', 3], ['un número impar', 3], ['un número mayor que 4', 2], ['un número menor que 3', 2], ['un número divisible entre 3', 2], ['6', 1], ['un número mayor que 1', 5]]);
        var g = gcd(ev[1], 6);
        return { ex: he('Se lanza un dado. ¿Cuál es la probabilidad de obtener ' + ev[0] + '?'), steps: [
          { show: '1, 2, 3, 4, 5, 6', q: '¿Cuántos resultados coinciden con "' + ev[0] + '"?', a: ev[1], hint: 'Revise del 1 al 6 y cuente.' },
          { show: F(ev[1], 6), q: '¿Cuál es la probabilidad? (fracción reducida)', a: ev[1] / 6, fr: [ev[1] / g, 6 / g], hint: 'Resultados favorables entre 6, y simplifique si es posible.' }], fin: fracVal(ev[1], 6) };
      }
      var r = R(1, 8), b = R(1, 8), gr = lv === 3 ? R(0, 5) : 0, tot = r + b + gr, col = lv === 3 ? 'No roja' : 'Rojo', fav = lv === 3 ? tot - r : r, gg = gcd(fav, tot);
      var bag = he(r + ' rojas, ' + b + ' azules' + (gr ? ' y ' + gr + ' verdes' : ''));
      var st = [{ show: bag, q: '¿Cuántas bolas hay en la bolsa en total?', a: tot, hint: 'Sume todos los colores.' }];
      if (lv === 3) {
        st.push({ show: 'P(🔴) = ' + F(r, tot), q: '¿Cuál es la probabilidad de sacar una roja? (fracción)', a: r / tot, fr: [r / gcd(r, tot), tot / gcd(r, tot)], hint: r + ' rojas de ' + tot + '. Simplifique si es posible.' });
        st.push({ show: '1 − ' + F(r, tot), q: '¿Y cuál es la probabilidad de no sacar una roja? (fracción reducida)', a: fav / tot, fr: [fav / gg, tot / gg], hint: '1 = ' + tot + '/' + tot + '. Reste ' + r + '/' + tot + '.' });
      } else st.push({ show: F(r, tot), q: '¿Cuál es la probabilidad de sacar una bola roja? (fracción reducida)', a: r / tot, fr: [r / gg, tot / gg], hint: 'La cantidad de bolas rojas entre todas las bolas: ' + r + '/' + tot + '.' });
      return { ex: he('Una bolsa tiene ' + r + ' bolas rojas, ' + b + ' azules' + (gr ? ' y ' + gr + ' verdes' : '') + '. ¿Cuál es la probabilidad de sacar ' + col + '?'), steps: st, fin: fracVal(fav, tot) };
    } });

  // ---------- פונקציה קווית ----------
  T.push({ id: 'kav', em: '📈', name: 'Función lineal y gráfica', grade: 'Grados 8–9', q: ['35172', '35372'],
    lesson: [
      { m: 'y = 2x + 1', t: 'Una función lineal es una regla que toma x y devuelve y. Aquí: multiplique x por dos y sume uno. En una gráfica se ve como una línea recta.' },
      { m: GRAPH, t: 'Esta es la gráfica de y igual a dos x más uno. El punto verde es donde la recta corta el eje y, a una altura de uno.' },
      { m: 'y = ' + M('m') + 'x + ' + M('b'), t: 'En la forma general, y es igual a m x más b. b es donde la recta corta el eje y. m es la pendiente: cuánto sube la recta al avanzar un paso a la derecha.' },
      { m: 'm = 2 → ' + he('Un paso a la derecha, dos arriba'), t: 'En nuestro ejemplo la pendiente es dos: por cada paso a la derecha, la recta sube dos. Una pendiente negativa significa que la recta baja.' },
      { m: '(1, 3) , (3, 7)<br>m = ' + F('7 − 3', '3 − 1') + ' = ' + F(4, 2) + ' = <b class="ok">2</b>', t: 'Si hay dos puntos en la recta, la pendiente es la diferencia entre los valores de y dividida entre la diferencia entre los valores de x. Siete menos tres son cuatro. Tres menos uno son dos. Cuatro entre dos es dos.' },
      { m: '3 = 2·1 + b → b = <b class="ok">1</b>', t: 'Así se calcula b: sustituya un punto en la ecuación. Tres es igual a dos por uno más b, así que b es uno.' }
    ],
    gen: function (lv) {
      var m = nz(-4, 5), b = R(-8, 8), x1 = R(-4, 5);
      var eq = 'y = ' + lin(m, b);
      if (lv === 1) {
        return { ex: he('Función') + ' ' + eq + '<br>' + he('¿Cuánto vale y cuando ') + 'x = ' + num(x1) + '?', steps: [
          { show: 'y = ' + M(num(m) + '·' + p(x1)) + (b ? (b < 0 ? ' − ' + (-b) : ' + ' + b) : ''), q: 'Sustituya: ' + num(m) + ' × ' + p(x1) + ' = ?', a: m * x1, hint: 'Fíjese en los signos.' },
          { show: 'y = ' + M(num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b)), q: 'Ahora sume b. y = ?', a: m * x1 + b, hint: num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b) }], fin: 'y = ' + num(m * x1 + b) };
      }
      var dx = R(1, 4), x2 = x1 + dx, y1 = m * x1 + b, y2 = m * x2 + b;
      var st = [
        { show: 'm = ' + F(M(num(y2) + ' − ' + p(y1)), num(x2) + ' − ' + p(x1)), q: 'La diferencia entre los valores de y: ' + num(y2) + ' − ' + p(y1) + ' = ?', a: y2 - y1, hint: 'La y del segundo punto menos la y del primero.' },
        { show: 'm = ' + F(num(y2 - y1), M(num(x2) + ' − ' + p(x1))), q: 'La diferencia entre los valores de x: ' + num(x2) + ' − ' + p(x1) + ' = ?', a: dx, hint: 'En el mismo orden que para y.' },
        { show: 'm = ' + F(num(y2 - y1), dx), q: '¿La pendiente m = ?', a: m, hint: 'Divida.' }];
      var ex = he('La recta pasa por los puntos') + '<br>(' + num(x1) + ', ' + num(y1) + ') , (' + num(x2) + ', ' + num(y2) + ')<br>' + he(lv === 2 ? '¿Cuál es la pendiente?' : '¿Cuál es la ecuación de la recta?');
      if (lv === 2) return { ex: ex, steps: st, fin: 'm = ' + num(m) };
      st.push({ show: num(y1) + ' = ' + num(m) + '·' + p(x1) + ' + ' + M('b'), q: 'Sustituya el primer punto. b = ?', a: b, hint: 'b = ' + num(y1) + ' − ' + p(m * x1) });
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
    '<path d="M175 15 L210 60 L175 105 L140 60 Z" fill="rgba(127,209,168,.12)" stroke="#7fd1a8" stroke-width="2.5"/><line x1="140" y1="60" x2="210" y2="60" stroke="#dcb769" stroke-dasharray="4 3"/><line x1="175" y1="15" x2="175" y2="105" stroke="#dcb769" stroke-dasharray="4 3"/><text x="230" y="64" fill="#a1abc2" font-size="11" text-anchor="middle">Rombo</text></svg>';

  // ---------- מספרים מכוונים ----------
  T.push({ id: 'mechuvanim', em: '➖', name: 'Números con signo: sumar, restar, multiplicar y dividir', grade: 'Séptimo grado',
    lesson: [
      { m: SV_NLINE, t: 'En la recta numérica, los números positivos están a la derecha del cero y los negativos a la izquierda. Mientras más a la izquierda, menor es el número.' },
      { m: '3 ↔ −3 &nbsp; |−3| = ' + M('3'), t: 'Cada número tiene un opuesto, a la misma distancia del cero pero del otro lado: tres y menos tres. La distancia al cero se llama valor absoluto, y siempre es positiva.' },
      { m: '−4 + (−3) = <b class="ok">−7</b>', t: 'Al sumar dos números con el mismo signo: sume sus valores absolutos y conserve el signo. Cuatro más tres son siete, y ambos son negativos, así que menos siete.' },
      { m: '−8 + 5 = <b class="ok">−3</b>', t: 'Al sumar números con signos distintos: reste el menor del mayor, sin los signos, y tome el signo del número con mayor valor absoluto. Ocho menos cinco son tres. Ocho es mayor y es negativo, así que menos tres.' },
      { m: '5 − (−2) = 5 + ' + M('2') + ' = <b class="ok">7</b>', t: 'Restar es sumar el número opuesto. Cinco menos menos dos es cinco más dos, que son siete.' },
      { m: '(−) · (−) = + &nbsp; (−) · (+) = −', t: 'En la multiplicación y la división: trabaje con los números sin sus signos. Si los signos son iguales, el resultado es positivo. Si los signos son distintos, el resultado es negativo.' },
      { m: '(−6) · (−3) = <b class="ok">18</b> &nbsp; 20 ÷ (−4) = <b class="ok">−5</b>', t: 'Menos seis por menos tres: mismo signo, dieciocho. Veinte entre menos cuatro: signos distintos, menos cinco.' }
    ],
    gen: function (lv) {
      function addSteps(a, b) { // a + b
        if ((a < 0) === (b < 0)) return [
          { show: '|' + num(a) + '| + |' + num(b) + '|', q: 'Mismo signo: sume sin los signos. ' + abs(a) + ' + ' + abs(b) + ' = ?', a: abs(a) + abs(b), hint: 'Ignore los signos menos por un momento, y sume.' },
          { show: num(a) + ' + ' + p(b), q: 'Y conserve el signo común. ¿Cuál es el resultado?', a: a + b, hint: a < 0 ? 'Ambos son negativos, así que el resultado es negativo.' : 'Ambos son positivos, así que el resultado es positivo.' }];
        var big = abs(a) >= abs(b) ? a : b;
        return [
          { show: '|' + num(big) + '| − |' + num(big === a ? b : a) + '|', q: 'Signos distintos: reste el menor del mayor, sin los signos. ' + Math.max(abs(a), abs(b)) + ' − ' + Math.min(abs(a), abs(b)) + ' = ?', a: abs(abs(a) - abs(b)), hint: 'El mayor menos el menor, sin signos menos.' },
          { show: num(a) + ' + ' + p(b), q: 'El signo es el de ' + num(big) + ' (el de mayor valor absoluto). ¿Cuál es el resultado?', a: a + b, hint: big < 0 ? 'El número de mayor valor absoluto es negativo, así que el resultado es negativo.' : 'El número de mayor valor absoluto es positivo, así que el resultado es positivo.' }];
      }
      if (lv === 1) {
        var a = nz(-15, 15), b = nz(-15, 15), minus = Math.random() < 0.5;
        if (!minus) { if ((a < 0) === (b < 0) && Math.random() < 0.6) b = -b; return { ex: num(a) + ' + ' + p(b), steps: addSteps(a, b), fin: num(a + b) }; }
        var st = [{ show: num(a) + ' − ' + p(b) + ' = ' + num(a) + ' + ' + M('?'), q: 'Restar es sumar el opuesto. ¿Cuál es el opuesto de ' + num(b) + '?', a: -b, hint: 'Cambie el signo.' }].concat(addSteps(a, -b));
        return { ex: num(a) + ' − ' + p(b), steps: st, fin: num(a - b) };
      }
      if (lv === 2) {
        var x = nz(-12, 12), y = nz(-9, 9), div = Math.random() < 0.5;
        if (x > 0 && y > 0) x = -x;
        var res = x * y, ex = div ? num(res) + ' ÷ ' + p(y) : p(x) + ' · ' + p(y);
        return { ex: ex, steps: [
          { show: div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' · ' + abs(y), q: 'Primero sin los signos: ' + (div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' × ' + abs(y)) + ' = ?', a: div ? abs(x) : abs(res), hint: div ? 'División normal, como en la tabla de multiplicar.' : 'Multiplicación normal.' },
          { show: ex, q: 'Ahora el signo: signos iguales dan más, signos distintos dan menos. ¿Cuál es el resultado?', a: div ? x : res, hint: ((div ? res : x) < 0) === (y < 0) ? 'Los dos signos son iguales, así que el resultado es positivo.' : 'Los signos son distintos, así que el resultado es negativo.' }], fin: num(div ? x : res) };
      }
      var u = nz(-9, 9), v = nz(-9, 9), c = nz(-20, 20), d = nz(-12, 12);
      if (u > 0 && v > 0) v = -v;
      var pr = u * v, s1 = pr + c, s2 = s1 - d;
      return { ex: p(u) + ' · ' + p(v) + ' + ' + p(c) + ' − ' + p(d), steps: [
        { show: M(p(u) + ' · ' + p(v)) + ' + ' + p(c) + ' − ' + p(d), q: 'Multiplique primero: ' + p(u) + ' × ' + p(v) + ' = ?', a: pr, hint: 'Signos iguales: más. Distintos: menos.' },
        { show: M(num(pr) + ' + ' + p(c)) + ' − ' + p(d), q: num(pr) + ' + ' + p(c) + ' = ?', a: s1, hint: (pr < 0) === (c < 0) ? 'Mismo signo: sume y conserve el signo.' : 'Signos distintos: reste el menor del mayor y tome el signo del de mayor valor absoluto.' },
        { show: M(num(s1) + ' − ' + p(d)), q: 'Restar es sumar el opuesto: ' + num(s1) + ' + ' + p(-d) + ' = ?', a: s2, hint: 'El opuesto de ' + num(d) + ' es ' + num(-d) + '.' }], fin: num(s2) };
    } });

  // ---------- זוויות ----------
  T.push({ id: 'zaviot', em: '📐', name: 'Ángulos adyacentes, opuestos por el vértice y triángulos', grade: 'Grados 7–8', q: ['35371'],
    lesson: [
      { m: SV_ANG, t: 'Cuando dos rectas se cruzan, se forman cuatro ángulos. Alfa y beta están uno al lado del otro sobre una recta. Se llaman ángulos adyacentes.' },
      { m: 'α + β = ' + M('180°'), t: 'Los ángulos adyacentes se completan hasta formar una recta, así que su suma es ciento ochenta grados.' },
      { m: 'α = γ', t: 'Alfa y gamma están uno frente al otro y se llaman ángulos opuestos por el vértice. Estos ángulos son iguales entre sí.' },
      { m: '50° + 60° + ' + M('?') + ' = 180°', t: 'La suma de los ángulos de un triángulo siempre es ciento ochenta grados. Si dos ángulos miden cincuenta y sesenta, el tercero mide setenta.' },
      { m: he('Rectas paralelas:') + '<br>' + he('Los ángulos alternos internos son iguales · Los ángulos correspondientes son iguales'), t: 'Cuando una recta corta a dos paralelas, los ángulos alternos internos son iguales, y los ángulos correspondientes también son iguales.' },
      { m: '(2x + 20) + (3x + 10) = 180', t: 'A veces los ángulos se escriben con x. Plantee una ecuación con la regla: los ángulos adyacentes suman ciento ochenta, o los ángulos opuestos por el vértice son iguales, y resuelva.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(3, 16) * 10 + pick([0, 5]);
        return { ex: he('El ángulo α mide ' + al + '°. β es adyacente a α, y γ es opuesto por el vértice a α. Halle β y γ.'), steps: [
          { show: 'α + β = 180°', q: 'Adyacentes: β = 180° − ' + al + '° = ?', a: 180 - al, hint: 'Los ángulos adyacentes suman 180.' },
          { show: 'γ = α', q: 'Los ángulos opuestos por el vértice son iguales. γ = ?', a: al, hint: 'Un ángulo opuesto por el vértice es igual al ángulo que está frente a él.' }], fin: 'β = ' + deg(180 - al) + ' · γ = ' + deg(al) };
      }
      if (lv === 2) {
        var A = R(3, 9) * 10 + pick([0, 5]), B = R(2, 9) * 10;
        if (A + B > 160) B = 160 - A;
        return { ex: he('Un triángulo tiene dos ángulos: ' + A + '° y ' + B + '°. ¿Cuánto mide el tercer ángulo? ¿Y cuál es el ángulo adyacente a él?'), steps: [
          { show: A + '° + ' + B + '°', q: 'La suma de los dos ángulos conocidos:', a: A + B, hint: 'Súmelos.' },
          { show: '180° − ' + (A + B) + '°', q: 'Los ángulos de un triángulo suman 180°. El tercer ángulo = ?', a: 180 - A - B, hint: 'Reste de 180.' },
          { show: '180° − ' + (180 - A - B) + '°', q: 'Y el ángulo adyacente al tercer ángulo (el ángulo exterior):', a: A + B, hint: 'Un ángulo adyacente lo completa hasta 180. Nota: es igual a la suma de los otros dos ángulos.' }], fin: deg(180 - A - B) + ' · ' + deg(A + B) };
      }
      var eq = Math.random() < 0.5, x, a1 = R(2, 5), b1 = R(1, 4) * 5, a2, b2, ang;
      if (eq) { // קודקודיות או מתחלפות: שוות
        a2 = a1 + R(1, 3); x = R(4, 15); b2 = a1 * x + b1 - a2 * x;
        ang = a1 * x + b1;
        if (ang <= 0 || ang >= 180 || b2 === 0) { a1 = 3; b1 = 10; a2 = 5; x = 15; b2 = -20; ang = 55; }
        return { ex: he('Dos ángulos alternos internos entre paralelas:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Halle x y la medida del ángulo.'), steps: [
          { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Los ángulos alternos internos son iguales. Pase términos al otro lado: ¿cuántas x quedan en un lado? (' + a2 + ' − ' + a1 + ')', a: a2 - a1, hint: 'Reste el coeficiente menor del mayor.' },
          { show: (a2 - a1) + 'x = ' + num(b1) + ' − ' + p(b2), q: '¿Y los números? ' + num(b1) + ' − ' + p(b2) + ' = ?', a: b1 - b2, hint: 'El número del lado de ' + lin(a1, b1) + ' menos el número del otro lado.' },
          { show: 'x = ' + F(b1 - b2, a2 - a1), q: 'x = ?', a: x, hint: 'Divida.' },
          { show: lin(a1, b1) + ' = ' + a1 + '·' + x + ' + ' + b1, q: 'Sustituya x. La medida del ángulo:', a: ang, hint: 'Multiplique y sume.' }], fin: 'x = ' + x + ' · ' + deg(ang) };
      }
      x = R(5, 20); a2 = R(2, 5); b2 = pick([0, 5, 10, 20, -10]); ang = a1 * x + b1;
      var tot = (a1 + a2) * x + b1 + b2;
      if (tot !== 180) b2 += 180 - tot;
      var ang2 = a2 * x + b2;
      if (ang2 <= 0 || ang <= 0) { a1 = 2; b1 = 20; a2 = 3; b2 = 10; x = 30; ang = 80; ang2 = 100; }
      return { ex: he('Dos ángulos adyacentes:') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Halle x y los dos ángulos.'), steps: [
        { show: '(' + lin(a1, b1) + ') + (' + lin(a2, b2) + ') = 180', q: 'Ángulos adyacentes: la suma es 180. Reduzca términos semejantes: ¿cuántas x hay en total?', a: a1 + a2, hint: a1 + ' + ' + a2 },
        { show: (a1 + a2) + 'x' + sg(b1 + b2) + ' = 180', q: (a1 + a2) + 'x = 180 − ' + p(b1 + b2) + ' = ?', a: 180 - b1 - b2, hint: 'Pase el número al otro lado.' },
        { show: 'x = ' + F(180 - b1 - b2, a1 + a2), q: 'x = ?', a: x, hint: 'Divida.' },
        { show: lin(a1, b1) + ' = ' + a1 + '·' + x + sg(b1), q: 'El primer ángulo:', a: ang, hint: 'Sustituya x.' },
        { show: '180° − ' + ang + '°', q: 'Y el segundo ángulo:', a: 180 - ang, hint: 'Un ángulo adyacente lo completa hasta 180.' }], fin: 'x = ' + x + ' · ' + deg(ang) + ', ' + deg(180 - ang) };
    } });

  // ---------- ביטויים אלגבריים והצבה ----------
  T.push({ id: 'bituyim', em: '🔤', name: 'Expresiones algebraicas y sustitución', grade: 'Séptimo grado',
    lesson: [
      { m: '3 · ' + M('x') + ' + 5', t: 'Una expresión algebraica es una expresión matemática con una variable, una letra que representa un número. Aquí: tres por x, más cinco.' },
      { m: '3x = 3 · x', t: 'Cuando tres y x se escriben uno junto al otro, significa tres por x. El signo de multiplicación simplemente se omite.' },
      { m: 'x = 4 → 3 · ' + M('4') + ' + 5', t: 'Sustitución: reemplace la letra por un número. Si x vale cuatro, escriba cuatro en lugar de cada x.' },
      { m: '12 + 5 = <b class="ok">17</b>', t: 'Luego calcule según el orden de las operaciones: primero la multiplicación, tres por cuatro es doce, y luego más cinco, diecisiete.' },
      { m: 'x = −2 → ' + M('(−2)') + '² = 4', t: 'Cuando sustituya un número negativo, enciérrelo entre paréntesis. Menos dos al cuadrado es cuatro, porque menos por menos es más.' },
      { m: '2a − 3b , a = 5 , b = −1<br>10 − (−3) = <b class="ok">13</b>', t: 'Puede haber varias letras. Sustituya cada una en su lugar: dos por cinco es diez. Tres por menos uno es menos tres. Diez menos menos tres es trece.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 9), b = R(1, 20), x = R(1, 10), op = Math.random() < 0.7;
        var ex = op ? a + 'x + ' + b : a + 'x − ' + b;
        if (!op && a * x < b) x = Math.ceil(b / a) + R(0, 3);
        return { ex: he('Sustituya') + ' x = ' + x + ' ' + he('en la expresión') + '<br>' + ex, steps: [
          { show: M(a + ' · ' + x) + (op ? ' + ' : ' − ') + b, q: 'Primero la multiplicación: ' + a + ' × ' + x + ' = ?', a: a * x, hint: a + 'x significa ' + a + ' por x.' },
          { show: M(a * x + (op ? ' + ' : ' − ') + b), q: 'Y ahora ' + a * x + (op ? ' + ' : ' − ') + b + ' = ?', a: op ? a * x + b : a * x - b, hint: 'Suma o resta comunes.' }], fin: num(op ? a * x + b : a * x - b) };
      }
      if (lv === 2) {
        var p1 = R(2, 6), q1 = R(2, 6), av = nz(-6, 8), bv = nz(-6, 6), minus = Math.random() < 0.5;
        var t1 = p1 * av, t2 = q1 * bv, res = minus ? t1 - t2 : t1 + t2;
        return { ex: he('Sustituya') + ' a = ' + num(av) + ' , b = ' + num(bv) + '<br>' + p1 + 'a ' + (minus ? '−' : '+') + ' ' + q1 + 'b', steps: [
          { show: M(p1 + ' · ' + p(av)) + (minus ? ' − ' : ' + ') + q1 + ' · ' + p(bv), q: p1 + ' × ' + p(av) + ' = ?', a: t1, hint: 'Preste atención al signo.' },
          { show: num(t1) + (minus ? ' − ' : ' + ') + M(q1 + ' · ' + p(bv)), q: q1 + ' × ' + p(bv) + ' = ?', a: t2, hint: 'Preste atención al signo.' },
          { show: M(num(t1) + (minus ? ' − ' : ' + ') + p(t2)), q: 'Ahora calcule: ' + num(t1) + (minus ? ' − ' : ' + ') + p(t2) + ' = ?', a: res, hint: minus ? 'Restar es sumar el opuesto.' : 'Suma de números con signo.' }], fin: num(res) };
      }
      var xv = nz(-5, 5), bb = nz(-6, 6), cc = R(-9, 9), sq = xv * xv, mid = bb * xv, tot = sq + mid + cc;
      return { ex: he('Sustituya') + ' x = ' + num(xv) + '<br>' + quad(1, bb, cc).replace(' = 0', ''), steps: [
        { show: M(p(xv) + '²'), q: 'Primero la potencia: ' + p(xv) + '² = ?', a: sq, hint: 'Un número al cuadrado siempre es positivo (o cero).' },
        { show: sq + ' ' + M((bb < 0 ? '−' : '+') + ' ' + abs(bb) + ' · ' + p(xv)) + (cc ? sg(cc) : ''), q: num(bb) + ' × ' + p(xv) + ' = ?', a: mid, hint: 'Multiplique, incluyendo el signo del coeficiente.' },
        { show: M(sq + ' + ' + p(mid) + (cc ? sg(cc) : '')), q: 'Sume todo. El resultado:', a: tot, hint: sq + ' + ' + p(mid) + (cc ? sg(cc) : '') }], fin: num(tot) };
    } });

  // ---------- מערכת צירים ----------
  T.push({ id: 'tzirim', em: '🗺️', name: 'Plano cartesiano: puntos, segmentos y áreas', grade: 'Séptimo grado',
    lesson: [
      { m: SV_AXES, t: 'Un plano cartesiano está formado por dos rectas numéricas: el eje horizontal x y el eje vertical y. Se cruzan en cero, en el origen.' },
      { m: '(3, 2)', t: 'Cada punto se escribe como un par ordenado: primero x, cuántos pasos a la derecha o a la izquierda, y luego y, cuántos pasos hacia arriba o hacia abajo. El punto tres, dos: tres a la derecha y dos arriba.' },
      { m: '(−2, −2)', t: 'Un número negativo indica la dirección contraria: menos dos en x es dos a la izquierda, y menos dos en y es dos hacia abajo.' },
      { m: 'A(1, 3) , B(6, 3) → AB = 6 − 1 = <b class="ok">5</b>', t: 'Un segmento paralelo al eje x: ambos puntos tienen la misma y. La longitud es la diferencia entre los valores de x, el mayor menos el menor.' },
      { m: 'C(6, −1) → BC = 3 − (−1) = <b class="ok">4</b>', t: 'Un segmento paralelo al eje y: ambos puntos tienen la misma x, y la longitud es la diferencia entre los valores de y. Tres menos menos uno es cuatro.' },
      { m: '5 · 4 = <b class="ok">20</b>', t: 'A partir de ahí se pueden calcular áreas: un rectángulo de lados cinco y cuatro tiene un área de veinte.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var x1 = R(0, 4), x2 = x1 + R(2, 7), y1 = R(0, 4), y2 = y1 + R(2, 6);
        return { ex: he('Rectángulo ABCD:') + ' A(' + x1 + ', ' + y1 + ') B(' + x2 + ', ' + y1 + ') C(' + x2 + ', ' + y2 + ') D(' + x1 + ', ' + y2 + ')<br>' + he('¿Cuánto miden los lados y cuál es el área?'), steps: [
          { show: 'AB = ' + x2 + ' − ' + x1, q: 'AB es paralelo al eje x. Su longitud:', a: x2 - x1, hint: 'La diferencia entre los valores de x.' },
          { show: 'BC = ' + y2 + ' − ' + y1, q: 'BC es paralelo al eje y. Su longitud:', a: y2 - y1, hint: 'La diferencia entre los valores de y.' },
          { show: (x2 - x1) + ' · ' + (y2 - y1), q: 'Área del rectángulo:', a: (x2 - x1) * (y2 - y1), hint: 'Largo por ancho.' }], fin: he('Área ' + (x2 - x1) * (y2 - y1)) };
      }
      if (lv === 2) {
        var ax = R(-6, -1), bx = R(1, 6), ay = R(-5, 0), cy = R(1, 6), w = bx - ax, h = cy - ay;
        return { ex: he('Rectángulo ABCD:') + ' A(' + num(ax) + ', ' + num(ay) + ') B(' + bx + ', ' + num(ay) + ') C(' + bx + ', ' + cy + ')<br>' + he('Halle D, el perímetro y el área.'), steps: [
          { show: 'D(' + M('?') + ', ?)', q: 'D está arriba de A. ¿Cuál es la coordenada x de D?', a: ax, hint: 'El lado AD es paralelo al eje y, así que A y D tienen la misma x.' },
          { show: 'D(' + num(ax) + ', ' + M('?') + ')', q: '¿Y cuál es la coordenada y de D?', a: cy, hint: 'D está a la misma altura que C.' },
          { show: 'AB = ' + bx + ' − ' + p(ax), q: 'Longitud de AB:', a: w, hint: 'La diferencia entre los valores de x. Menos por menos es más.' },
          { show: 'BC = ' + cy + ' − ' + p(ay), q: 'Longitud de BC:', a: h, hint: 'La diferencia entre los valores de y.' },
          { show: '2 · (' + w + ' + ' + h + ')', q: 'Perímetro del rectángulo:', a: 2 * (w + h), hint: 'Dos lados largos y dos cortos.' },
          { show: w + ' · ' + h, q: 'Área del rectángulo:', a: w * h, hint: 'Largo por ancho.' }], fin: 'D(' + num(ax) + ', ' + cy + ') · ' + he('Circunferencia ' + 2 * (w + h) + ' · Área ' + w * h) };
      }
      var px = R(-6, 0), qx = px + R(2, 5) * 2, y0 = R(-4, 1), tx = R(-3, 5), ty = y0 + pick([1, -1]) * R(2, 7), base = qx - px, hh = abs(ty - y0);
      return { ex: he('Triángulo:') + ' P(' + num(px) + ', ' + num(y0) + ') Q(' + num(qx) + ', ' + num(y0) + ') R(' + num(tx) + ', ' + num(ty) + ')<br>' + he('¿Cuál es el área del triángulo?'), steps: [
        { show: 'PQ = ' + num(qx) + ' − ' + p(px), q: 'La base PQ es paralela al eje x. Su longitud:', a: base, hint: 'P y Q tienen la misma y. Reste los valores de x.' },
        { show: 'h = |' + num(ty) + ' − ' + p(y0) + '|', q: 'La altura: la distancia de R a la recta y = ' + num(y0) + '.', a: hh, hint: 'La diferencia entre la y de R y ' + num(y0) + ', sin el signo.' },
        { show: F(base + ' · ' + hh, 2), q: 'Área del triángulo:', a: base * hh / 2, hint: 'Base por altura, dividido entre 2.' }], fin: he('Área ' + base * hh / 2) };
    } });

  // ---------- פילוג מורחב וכפל מקוצר ----------
  T.push({ id: 'kefel-mekutzar', em: '🧮', name: 'Desarrollo de paréntesis y productos notables', grade: '9.º grado',
    lesson: [
      { m: '(a + b)(c + d) = ac + ad + bc + bd', t: 'La propiedad distributiva extendida: al multiplicar dos paréntesis, cada término del primero multiplica a cada término del segundo. Cuatro productos.' },
      { m: '(x + 2)(x + 5) = x² + 5x + 2x + 10', t: 'Por ejemplo: x por x es x al cuadrado. x por cinco es cinco x. Dos por x es dos x. Y dos por cinco es diez.' },
      { m: '= x² + ' + M('7') + 'x + ' + M('10'), t: 'Luego reduzca términos semejantes: cinco x más dos x es siete x. Nota: siete es la suma de dos y cinco, y diez es su producto.' },
      { m: '(a + b)² = a² + ' + M('2ab') + ' + b²', t: 'La primera fórmula notable: el cuadrado de una suma. El cuadrado del primero, más el doble del producto, más el cuadrado del segundo.' },
      { m: '(a − b)² = a² − 2ab + b²', t: 'El cuadrado de una diferencia: lo mismo, solo que el término del medio tiene un signo menos.' },
      { m: '(a + b)(a − b) = a² − b²', t: 'Y una suma por una diferencia: el cuadrado del primero menos el cuadrado del segundo. Los términos del medio se cancelan entre sí.' },
      { m: '(x + 3)² = x² + ' + M('6') + 'x + 9', t: 'Ejemplo: x más tres, al cuadrado. x al cuadrado, más el doble de tres x, que es seis x, más nueve.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var m = nz(-9, 9), n = nz(-9, 9);
        return { ex: brk2(m) + brk2(n) + ' = x² + ?x + ?', steps: [
          { show: 'x · x = x²', q: '¿Cuál es el coeficiente de x después de reducir términos semejantes? (' + num(m) + ' + ' + p(n) + ')', a: m + n, hint: 'x · ' + p(n) + ' más ' + p(m) + ' · x: sume los coeficientes.' },
          { show: p(m) + ' · ' + p(n), q: '¿Y cuál es el término independiente? (' + p(m) + ' × ' + p(n) + ')', a: m * n, hint: 'Multiplique los dos números, con sus signos.' }], fin: quad(1, m + n, m * n).replace(' = 0', '') };
      }
      if (lv === 2) {
        var k = nz(-9, 9), which = R(0, 2);
        if (which === 2) { k = abs(k); return { ex: '(x + ' + k + ')(x − ' + k + ') = x² − ?', steps: [
          { show: '(a + b)(a − b) = a² − b²', q: 'Los términos del medio se cancelan. ¿Cuánto es ' + k + '²?', a: k * k, hint: k + ' × ' + k }], fin: 'x² − ' + k * k }; }
        var s = which === 0 ? abs(k) : -abs(k);
        return { ex: '(x ' + (s < 0 ? '− ' : '+ ') + abs(s) + ')² = x² ' + (s < 0 ? '−' : '+') + ' ?x + ?', steps: [
          { show: '2 · x · ' + abs(s), q: 'El término del medio: el doble del producto. 2 × ' + abs(s) + ' = ?', a: 2 * abs(s), hint: (s < 0 ? '(a − b)² = a² − 2ab + b²' : '(a + b)² = a² + 2ab + b²') },
          { show: abs(s) + '²', q: 'Y el último término: ' + abs(s) + '² = ?', a: s * s, hint: 'al cuadrado: siempre es positivo.' }], fin: 'x² ' + (s < 0 ? '−' : '+') + ' ' + 2 * abs(s) + 'x + ' + s * s };
      }
      var a1 = R(2, 5), b1 = nz(-7, 7), a2 = R(1, 4), b2 = nz(-7, 7);
      var A = a1 * a2, B = a1 * b2 + b1 * a2, C = b1 * b2;
      return { ex: '(' + lin(a1, b1) + ')(' + lin(a2, b2) + ')', steps: [
        { show: M(a1 + 'x · ' + (a2 === 1 ? '' : a2) + 'x'), q: 'El coeficiente de x²: ' + a1 + ' × ' + a2 + ' = ?', a: A, hint: 'Lo primero por lo primero.' },
        { show: a1 + 'x · ' + p(b2) + ' + ' + p(b1) + ' · ' + (a2 === 1 ? '' : a2) + 'x', q: 'El coeficiente de x después de reducir términos semejantes: (' + a1 + ' × ' + p(b2) + ') + (' + p(b1) + ' × ' + a2 + ') = ?', a: B, hint: 'Lo externo más lo interno.' },
        { show: p(b1) + ' · ' + p(b2), q: 'El término independiente:', a: C, hint: 'El último término por el último término.' }], fin: quad(A, B, C).replace(' = 0', '') };
    } });
  function brk2(n) { return '(x ' + (n < 0 ? '− ' + (-n) : '+ ' + n) + ')'; }

  // ---------- אי שוויונות ----------
  T.push({ id: 'i-shivyon', em: '↔️', name: 'Desigualdades lineales', grade: 'Grados 8–9',
    lesson: [
      { m: 'x + 3 > 7', t: 'Una desigualdad es como una ecuación, pero en lugar de igual hay mayor que o menor que. La solución no es un solo número sino un rango de números.' },
      { m: 'x > ' + M('4'), t: 'Aquí: todo número mayor que cuatro es solución. Cinco, diez, cuatro y medio. Pero no el cuatro en sí.' },
      { m: '2x − 1 ≤ 9 → 2x ≤ 10 → x ≤ <b class="ok">5</b>', t: 'Resuélvala como una ecuación: pase términos al otro lado y divida. Menor o igual que significa que el cinco también es solución.' },
      { m: '−3x > 12 → x ' + M('<') + ' −4', t: 'La regla importante: al multiplicar o dividir por un número negativo, invierta el sentido del signo. Menos tres x es mayor que doce, así que x es menor que menos cuatro.' },
      { m: he('Verifique:') + ' x = −5 → 15 > 12 ✓', t: 'Siempre puede comprobar: elija un número del rango, por ejemplo menos cinco, y sustitúyalo. Quince es mayor que doce, lo cual es verdadero.' }
    ],
    gen: function (lv) {
      var sym = pick(['>', '<', '≥', '≤']), flip = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
      if (lv === 1) {
        var b = R(2, 15), c = R(-5, 20);
        return { ex: 'x + ' + b + ' ' + sym + ' ' + num(c), steps: [
          { show: 'x ' + sym + ' ' + num(c) + ' − ' + b, q: 'Pase ' + b + ' al otro lado. x ' + sym + ' ?', a: c - b, hint: 'Reste ' + b + ' en ambos lados.' }], fin: 'x ' + sym + ' ' + num(c - b) };
      }
      var a = R(2, 7), x0 = R(-6, 8), bb = nz(-12, 12), neg = lv === 3;
      if (neg) a = -a;
      var rhs = a * x0 + bb, s2 = neg ? flip[sym] : sym;
      var st = [
        { show: lin(a, 0) + ' ' + sym + ' ' + num(rhs) + ' − ' + p(bb), q: 'Pase el número al otro lado: ' + lin(a, 0) + ' ' + sym + ' ?', a: rhs - bb, hint: num(rhs) + ' − ' + p(bb) },
        { show: 'x ' + M(s2) + ' ' + F(num(rhs - bb), num(a)), q: neg ? 'Divida entre ' + num(a) + ' es un número negativo, así que el signo cambia a ' + s2 + '. x ' + s2 + ' ?' : 'Divida entre ' + a + '. x ' + sym + ' ?', a: x0, hint: neg ? '¿Divide por un número negativo? Invierta el sentido del signo.' : 'Al dividir por un número positivo, el signo no cambia.' }];
      return { ex: lin(a, bb) + ' ' + sym + ' ' + num(rhs), steps: st, fin: 'x ' + s2 + ' ' + num(x0) };
    } });

  // ---------- משוואות עם מכנה ושברים אלגבריים ----------
  T.push({ id: 'mechanim', em: '➗', name: 'Ecuaciones con denominadores y dominio', grade: '9.º grado',
    lesson: [
      { m: F('x', 3) + ' + 2 = 5', t: 'En una ecuación con denominador numérico, puede eliminar la fracción: multiplique cada término de ambos lados por el denominador.' },
      { m: F('x', 2) + ' + ' + F('x', 3) + ' = 10 &nbsp; | · ' + M('6'), t: 'Cuando hay varios denominadores, multiplique por el mínimo común denominador. Para dos y tres, el mínimo común denominador es seis.' },
      { m: '3x + 2x = 60 → 5x = 60 → x = <b class="ok">12</b>', t: 'Seis dividido entre dos es tres, así que tres x. Seis dividido entre tres es dos, así que dos x. Diez por seis es sesenta. Y cinco x igual a sesenta, así que x es doce.' },
      { m: F(12, 'x − 2') + ' = 3', t: 'Cuando x está en el denominador, primero revise el dominio: qué valores no se pueden sustituir, porque no se puede dividir entre cero.' },
      { m: 'x − 2 ≠ 0 → x ≠ ' + M('2'), t: 'Aquí el denominador es cero cuando x es dos, así que x no es igual a dos.' },
      { m: '12 = 3(x − 2) → x − 2 = 4 → x = <b class="ok">6</b>', t: 'Ahora multiplique por el denominador y resuelva. Seis está permitido, porque no es dos. Si el resultado hubiera sido dos, la solución se rechazaría.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var d = R(2, 9), k = nz(-6, 9), b = R(-8, 8), x = d * k, c = k + b;
        return { ex: F('x', d) + (b ? sg(b) : '') + ' = ' + num(c), steps: [
          { show: F('x', d) + ' = ' + num(c) + (b ? ' − ' + p(b) : ''), q: 'Aísle la fracción: ' + F('x', d) + ' = ?', a: k, hint: 'Pase ' + num(b) + ' al otro lado.' },
          { show: 'x = ' + num(k) + ' · ' + d, q: 'Multiplique por el denominador. x = ?', a: x, hint: 'La fracción x sobre ' + d + ' es igual a ' + num(k) + ', así que x es ' + num(k) + ' por ' + d + '.' }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var pr = pick([[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6], [2, 6], [3, 5]]), a = pr[0], bb = pr[1], L = lcm(a, bb), co = L / a + L / bb, x2 = (L / gcd(L, co)) * nz(-3, 4), rhs = x2 / a + x2 / bb;
        return { ex: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs), steps: [
          { show: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs) + ' &nbsp; | · ' + M('?'), q: '¿Cuál es el común denominador de ' + a + ' y ' + bb + '?', a: L, hint: 'El menor número divisible entre ' + a + ' y entre ' + bb + '.' },
          { show: (L / a) + 'x + ' + (L / bb) + 'x = ' + num(rhs) + ' · ' + L, q: 'Después de multiplicar: ¿cuántas x hay en el lado izquierdo? (' + (L / a) + ' + ' + (L / bb) + ')', a: co, hint: L + ' ÷ ' + a + ' = ' + L / a + ', y ' + L + ' ÷ ' + bb + ' = ' + L / bb + '.' },
          { show: co + 'x = ' + num(rhs * L), q: 'x = ?', a: x2, hint: num(rhs * L) + ' ÷ ' + co }], fin: 'x = ' + num(x2) };
      }
      var m0 = nz(-6, 6), c3 = nz(-5, 5), q = nz(-6, 6), num3 = c3 * q;
      return { ex: F(num(num3), 'x' + sg(-m0)) + ' = ' + num(c3), steps: [
        { show: 'x' + sg(-m0) + ' ≠ 0', q: 'Dominio: ¿qué x no está permitida? x ≠ ?', a: m0, hint: '¿Qué hace que el denominador sea cero?' },
        { show: num(num3) + ' = ' + p(c3) + '(x' + sg(-m0) + ')', q: 'Multiplique por el denominador y divida entre ' + num(c3) + ': x' + sg(-m0) + ' = ?', a: q, hint: num(num3) + ' ÷ ' + p(c3) },
        { show: 'x = ' + num(q) + ' + ' + p(m0), q: 'x = ? (y verifique que esté en el dominio)', a: q + m0, hint: 'Pase ' + num(-m0) + ' al otro lado.' }], fin: 'x = ' + num(q + m0) + ' (x ≠ ' + num(m0) + ')' };
    } });

  // ---------- גופים: נפח ושטח פנים ----------
  T.push({ id: 'gufim', em: '📦', name: 'Sólidos: caja, prisma, cilindro y cono', grade: 'Grados 6–8', q: ['35372'],
    lesson: [
      { m: SV_BOX, t: 'Una caja tiene tres dimensiones: largo, ancho y alto. Toda caja tiene seis caras, y cada cara es un rectángulo.' },
      { m: 'V = a · b · c', t: 'El volumen es cuántos cubos de un centímetro caben en el interior. Para una caja: largo por ancho por alto, medido en centímetros cúbicos.' },
      { m: 'S = 2(ab + bc + ac)', t: 'El área superficial es cuánto papel necesita para envolver la caja: la suma de las áreas de las seis caras. Hay tres pares de caras iguales.' },
      { m: 'V = ' + he('Área de la base') + ' · h', t: 'Para un prisma y un cilindro: el volumen es el área de la base por la altura. En un prisma triangular la base es un triángulo, y en un cilindro la base es un círculo.' },
      { m: 'V' + he('galil (rollo)') + ' = πr²h', t: 'En un cilindro el área de la base es π r al cuadrado, así que el volumen es π r al cuadrado por la altura.' },
      { m: 'V' + he('Cono') + ' = ' + F('πr²h', 3), t: 'Y un cono con la misma base y la misma altura tiene exactamente un tercio del volumen del cilindro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 12), b = R(2, 9), c = R(2, 10);
        return { ex: he('Una caja que mide ' + a + ' × ' + b + ' × ' + c + ' cm. ¿Cuál es su volumen y cuál es su área superficial?'), steps: [
          { show: a + ' · ' + b, q: 'Área de la base: ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Largo por ancho.' },
          { show: a * b + ' · ' + c, q: 'Volumen: área de la base por la altura.', a: a * b * c, hint: a * b + ' × ' + c },
          { show: a * b + ' + ' + b * c + ' + ' + a * c, q: 'Suma de tres caras diferentes: ' + a * b + ' + ' + b * c + ' + ' + a * c + ' = ?', a: a * b + b * c + a * c, hint: 'ab + bc + ac' },
          { show: '2 · ' + (a * b + b * c + a * c), q: 'Área superficial: el doble de eso.', a: 2 * (a * b + b * c + a * c), hint: 'Cada cara aparece dos veces.' }], fin: 'V = ' + a * b * c + ' · S = ' + 2 * (a * b + b * c + a * c) };
      }
      if (lv === 2) {
        var l1 = R(2, 9), l2 = R(1, 6) * 2, h = R(3, 15);
        return { ex: he('Un prisma triangular recto. La base: un triángulo rectángulo con catetos ' + l1 + ' y ' + l2 + ' cm. La altura del prisma es ' + h + ' cm. ¿Cuál es el volumen?'), steps: [
          { show: F(l1 + ' · ' + l2, 2), q: 'Área de la base (triángulo rectángulo):', a: l1 * l2 / 2, hint: 'Cateto por cateto, dividido entre 2.' },
          { show: l1 * l2 / 2 + ' · ' + h, q: 'Volumen: área de la base por la altura.', a: l1 * l2 / 2 * h, hint: (l1 * l2 / 2) + ' × ' + h }], fin: 'V = ' + l1 * l2 / 2 * h };
      }
      var cone = Math.random() < 0.5, r = R(1, 6), hh = cone ? R(1, 4) * 3 : R(2, 12);
      return { ex: he((cone ? 'Cono' : 'galil (rollo)') + ' con radio de la base ' + r + ' cm y altura ' + hh + ' cm. ¿Cuál es el volumen? (Escriba cuántas veces π)'), steps: [
        { show: 'π · ' + r + '²', q: 'El área de la base es π por ¿qué? (' + r + '²)', a: r * r, hint: 'El radio al cuadrado.' },
        { show: (cone ? F(r * r + 'π · ' + hh, 3) : r * r + 'π · ' + hh), q: 'El volumen es π por ¿qué?' + (cone ? ' (para un cono: divida entre 3)' : ''), a: cone ? r * r * hh / 3 : r * r * hh, hint: cone ? r * r + ' × ' + hh + ' ÷ 3' : r * r + ' × ' + hh }], fin: 'V = ' + (cone ? r * r * hh / 3 : r * r * hh) + 'π' };
    } });

  // ---------- מרובעים ----------
  T.push({ id: 'merubaim', em: '🔷', name: 'Cuadriláteros: paralelogramo, rombo, cometa y trapecio', grade: '9.º grado', q: ['35371'],
    lesson: [
      { m: SV_QUADS, t: 'Un paralelogramo es un cuadrilátero en el que ambos pares de lados opuestos son paralelos. Un rombo es un paralelogramo con todos los lados iguales.' },
      { m: he('Paralelogramo:') + ' α + β = 180°', t: 'En un paralelogramo los ángulos opuestos son iguales, y dos ángulos contiguos suman ciento ochenta. Área: un lado por la altura hacia él.' },
      { m: he('Rombo, cometa:') + ' S = ' + F('d₁ · d₂', 2), t: 'En un rombo y en una cometa las diagonales son perpendiculares entre sí, así que el área es el producto de las diagonales dividido entre dos.' },
      { m: '3² + 4² = ' + M('5²'), t: 'En un rombo las diagonales también se cortan en su punto medio. La mitad de una diagonal, la mitad de la otra y el lado forman un triángulo rectángulo, así que puede hallar el lado con el teorema de Pitágoras.' },
      { m: he('Trapecio:') + ' S = ' + F('(a + b) · h', 2), t: 'Un trapecio tiene un par de lados paralelos, las bases. Área: la suma de las bases por la altura, dividida entre dos.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(5, 16) * 5, s = R(4, 15), h = R(2, s - 1);
        return { ex: he('En el paralelogramo ABCD, el ángulo A es ' + al + '°. El lado AB = ' + s + ' cm, y la altura hacia él es ' + h + ' cm. Halle B, C y el área.'), steps: [
          { show: '∢B = 180° − ' + al + '°', q: 'Ángulo contiguo: ∢B = ?', a: 180 - al, hint: 'Los ángulos contiguos de un paralelogramo suman 180.' },
          { show: '∢C = ∢A', q: 'Ángulo opuesto: ∢C = ?', a: al, hint: 'Los ángulos opuestos de un paralelogramo son iguales.' },
          { show: s + ' · ' + h, q: 'Área del paralelogramo:', a: s * h, hint: 'Un lado por la altura hacia él.' }], fin: '∢B = ' + deg(180 - al) + ' · ∢C = ' + deg(al) + ' · S = ' + s * h };
      }
      if (lv === 2) {
        var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), d1 = 2 * tr[0], d2 = 2 * tr[1], kite = Math.random() < 0.35;
        if (kite) return { ex: he('En una cometa las diagonales son ' + d1 + ' y ' + d2 + ' cm. ¿Cuál es el área?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'En una cometa las diagonales son perpendiculares. Área:', a: d1 * d2 / 2, hint: 'El producto de las diagonales dividido entre 2.' }], fin: 'S = ' + d1 * d2 / 2 };
        return { ex: he('En un rombo las diagonales miden ' + d1 + ' y ' + d2 + ' cm. ¿Cuál es el área, cuánto mide el lado y cuál es el perímetro?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Área:', a: d1 * d2 / 2, hint: 'El producto de las diagonales dividido entre 2.' },
          { show: tr[0] + '² + ' + tr[1] + '² = a²', q: 'Semidiagonales: ' + tr[0] + ' y ' + tr[1] + '. Lado (teorema de Pitágoras):', a: tr[2], hint: 'Las diagonales se cortan en su punto medio y son perpendiculares. √(' + tr[0] * tr[0] + ' + ' + tr[1] * tr[1] + ')' },
          { show: '4 · ' + tr[2], q: 'Perímetro:', a: 4 * tr[2], hint: 'Un rombo tiene cuatro lados iguales.' }], fin: 'S = ' + d1 * d2 / 2 + ' · a = ' + tr[2] + ' · P = ' + 4 * tr[2] };
      }
      var t3 = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]), small = R(2, 10), big = small + 2 * t3[0], hgt = t3[1];
      return { ex: he('Un trapecio isósceles: las bases miden ' + small + ' y ' + big + ' cm, la altura mide ' + hgt + ' cm. ¿Cuál es el área y cuánto mide el lado no paralelo?'), steps: [
        { show: small + ' + ' + big, q: 'Suma de las bases:', a: small + big, hint: 'Sume las dos bases.' },
        { show: F((small + big) + ' · ' + hgt, 2), q: 'Área del trapecio:', a: (small + big) * hgt / 2, hint: 'La suma de las bases por la altura, dividida entre 2.' },
        { show: F(big + ' − ' + small, 2), q: 'Trace las alturas. ¿Cuánto sobresale la base mayor a cada lado?', a: t3[0], hint: 'La diferencia entre las bases, dividida entre 2 (el trapecio es isósceles).' },
        { show: t3[0] + '² + ' + hgt + '² = c²', q: 'Longitud del lado no paralelo (teorema de Pitágoras):', a: t3[2], hint: '√(' + t3[0] * t3[0] + ' + ' + hgt * hgt + ')' }], fin: 'S = ' + (small + big) * hgt / 2 + ' · ' + he('Lado') + ' ' + t3[2] };
    } });

  // ---------- היקף מעגל ושטח עיגול ----------
  T.push({ id: 'igul', em: '⭕', name: 'Circunferencia y área de un círculo', grade: 'Grados 6–7', q: ['35172'],
    lesson: [
      { m: SV_CIRC, t: 'El círculo es la línea alrededor, y el disco es toda el área interior. El radio es la distancia del centro a la línea, y el diámetro es el doble del radio.' },
      { m: 'π ≈ 3.14', t: 'En todo círculo, la circunferencia es un poco más de tres veces el diámetro. Este número se llama pi, y es aproximadamente tres punto catorce.' },
      { m: 'P = 2πr = πd', t: 'Circunferencia de un círculo: pi por el diámetro, o dos pi r.' },
      { m: 'S = πr²', t: 'Área de un círculo: pi por el radio al cuadrado.' },
      { m: 'r = 5 → P = 3.14 · 10 = <b class="ok">31.4</b>', t: 'Por ejemplo, radio cinco: el diámetro es diez, y la circunferencia es treinta y uno punto cuatro.' },
      { m: 'S = 3.14 · 25 = <b class="ok">78.5</b>', t: 'Y el área: cinco al cuadrado es veinticinco, por tres punto catorce, es setenta y ocho punto cinco.' }
    ],
    gen: function (lv) {
      function k(x) { return Math.round(x * 100) / 100; }
      if (lv === 1) {
        var r = R(1, 12);
        return { ex: he('El radio del círculo es ' + r + ' cm. ¿Cuál es la circunferencia y cuál es el área? (π ≈ 3.14)'), steps: [
          { show: 'd = 2 · ' + r, q: 'Diámetro:', a: 2 * r, hint: 'El doble del radio.' },
          { show: 'P = 3.14 · ' + 2 * r, q: 'Perímetro:', a: k(3.14 * 2 * r), hint: 'π por el diámetro.' },
          { show: 'S = 3.14 · ' + r + '²', q: 'Área:', a: k(3.14 * r * r), hint: r + '² = ' + r * r + ', por 3.14.' }], fin: 'P = ' + k(3.14 * 2 * r) + ' · S = ' + k(3.14 * r * r) };
      }
      if (lv === 2) {
        var d = R(1, 10) * 2;
        return { ex: he('El diámetro del círculo es ' + d + ' cm. ¿Cuál es el área? ¿Y cuál es el área de un semicírculo? (π ≈ 3.14)'), steps: [
          { show: 'r = ' + F(d, 2), q: 'Radio:', a: d / 2, hint: 'La mitad del diámetro.' },
          { show: 'S = 3.14 · ' + (d / 2) + '²', q: 'Área del círculo:', a: k(3.14 * d * d / 4), hint: (d / 2) + '² = ' + d * d / 4 },
          { show: F(k(3.14 * d * d / 4), 2), q: 'Área del semicírculo:', a: k(3.14 * d * d / 8), hint: 'La mitad del área del círculo.' }], fin: 'S = ' + k(3.14 * d * d / 4) + ' · ' + k(3.14 * d * d / 8) };
      }
      var r3 = R(2, 10), P = k(6.28 * r3);
      return { ex: he('La circunferencia del círculo es ' + P + ' cm. ¿Cuál es el radio y cuál es el área del círculo? (π ≈ 3.14)'), steps: [
        { show: 'd = ' + P + ' ÷ 3.14', q: 'Diámetro:', a: 2 * r3, hint: 'Circunferencia dividida entre π.' },
        { show: 'r = ' + F(2 * r3, 2), q: 'Radio:', a: r3, hint: 'La mitad del diámetro.' },
        { show: 'S = 3.14 · ' + r3 + '²', q: 'Área del círculo:', a: k(3.14 * r3 * r3), hint: r3 + '² = ' + r3 * r3 }], fin: 'r = ' + r3 + ' · S = ' + k(3.14 * r3 * r3) };
    } });

  // ---------- חיבור, חיסור וכפל במאונך ----------
  T.push({ id: 'meunach', em: '🧾', name: 'Suma, resta y multiplicación en columna', grade: 'Grados 2–4',
    lesson: [
      { m: '<span class="mx-vert">47<br>+ 38</span>', t: 'En las operaciones en columna escriba los números uno debajo del otro: unidades debajo de unidades, decenas debajo de decenas.' },
      { m: '7 + 8 = 1' + M('5'), t: 'Empiece siempre por la derecha, con las unidades. Siete más ocho es quince. Escriba cinco y lleve la decena a la columna de las decenas.' },
      { m: '4 + 3 + ' + M('1') + ' = 8 → <b class="ok">85</b>', t: 'Ahora las decenas: cuatro más tres, más la decena que llevamos, es ocho. El resultado es ochenta y cinco.' },
      { m: '52 − 17: 2 − 7 ?', t: 'En la resta, cuando el dígito de arriba es menor que el de abajo, desagrupe: tome una decena de las decenas.' },
      { m: '12 − 7 = 5 · 4 − 1 = 3 → <b class="ok">35</b>', t: 'Dos se convierte en doce, y doce menos siete es cinco. En las decenas quedan cuatro, y menos uno son tres.' },
      { m: '36 × 4: 6 · 4 = 2' + M('4') + ' · 3 · 4 + 2 = <b class="ok">144</b>', t: 'En la multiplicación en columna, primero multiplique las unidades: seis por cuatro es veinticuatro. Escriba cuatro y lleve dos. Luego tres por cuatro es doce, más dos es catorce. El resultado es ciento cuarenta y cuatro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ua = R(2, 9), ub = R(10 - ua, 9), ta = R(1, 7), tb = R(1, 8 - ta), a = ta * 10 + ua, b = tb * 10 + ub;
        var u = a % 10 + b % 10, cr = Math.floor(u / 10);
        return { ex: '<span class="mx-vert">' + a + '<br>+ ' + b + '</span>', steps: [
          { show: (a % 10) + ' + ' + (b % 10), q: 'Empiece con las unidades: ' + (a % 10) + ' + ' + (b % 10) + ' = ?', a: u, hint: 'Suma normal. Si obtiene más de 9, escriba las unidades y lleve una decena.' },
          { show: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + M(String(cr)), q: 'Las decenas, incluida la decena que llevamos: ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + cr + ' = ?', a: Math.floor(a / 10) + Math.floor(b / 10) + cr, hint: 'No olvide las ' + cr + ' que llevamos.' },
          { show: a + ' + ' + b, q: '¿Cuál es el resultado?', a: a + b, hint: 'Las decenas a la izquierda, y las unidades (' + u % 10 + ') a la derecha.' }], fin: String(a + b) };
      }
      if (lv === 2) {
        var x = R(3, 9) * 100 + R(1, 8) * 10 + R(0, 4), y = R(1, 2) * 100 + R(0, 9) * 10 + R(5, 9);
        var ux = x % 10, uy = y % 10, borrow = ux < uy, tx = Math.floor(x / 10) % 10 - (borrow ? 1 : 0), ty = Math.floor(y / 10) % 10;
        var st = [{ show: (borrow ? '1' + ux : ux) + ' − ' + uy, q: borrow ? 'En las unidades, ' + ux + ' es menor que ' + uy + ', así que desagrupe una decena: ' + (10 + ux) + ' − ' + uy + ' = ?' : 'Unidades: ' + ux + ' − ' + uy + ' = ?', a: (borrow ? 10 : 0) + ux - uy, hint: borrow ? 'Tome una decena, y las unidades suben en 10.' : 'Resta normal.' }];
        if (tx >= ty) st.push({ show: tx + ' − ' + ty, q: 'Decenas' + (borrow ? ' (después de tomar una: ' + tx + ')' : '') + ': ' + tx + ' − ' + ty + ' = ?', a: tx - ty, hint: borrow ? 'Recuerde que las decenas bajaron en uno.' : 'Resta normal.' });
        else st.push({ show: '1' + tx + ' − ' + ty, q: 'En las decenas, ' + tx + ' es menor que ' + ty + ', así que desagrupe una centena: ' + (10 + tx) + ' − ' + ty + ' = ?', a: 10 + tx - ty, hint: 'Tome una centena, y las decenas suben en 10.' });
        st.push({ show: x + ' − ' + y, q: '¿Cuál es el resultado?', a: x - y, hint: 'Verificación: ' + (x - y) + ' + ' + y + ' debe dar ' + x + '.' });
        return { ex: '<span class="mx-vert">' + x + '<br>− ' + y + '</span>', steps: st, fin: String(x - y) };
      }
      var m = R(3, 9), n = R(12, 98), u3 = (n % 10) * m, c3 = Math.floor(u3 / 10), t3 = Math.floor(n / 10) * m + c3;
      return { ex: '<span class="mx-vert">' + n + '<br>× ' + m + '</span>', steps: [
        { show: (n % 10) + ' · ' + m, q: 'Unidades: ' + (n % 10) + ' × ' + m + ' = ?', a: u3, hint: 'Escriba la cifra de las unidades y lleve las decenas.' },
        { show: Math.floor(n / 10) + ' · ' + m + ' + ' + M(String(c3)), q: 'Decenas: ' + Math.floor(n / 10) + ' × ' + m + ' más ' + c3 + ' que llevamos = ?', a: t3, hint: 'Primero multiplique, luego sume lo que llevamos.' },
        { show: n + ' · ' + m, q: '¿Cuál es el resultado?', a: n * m, hint: t3 + ' y después ' + u3 % 10 + '.' }], fin: String(n * m) };
    } });

  // ---------- סבב 10: עוד נושאים מהפריסות ----------
  function tblRow(h1, xs, h2, ys) { return '<table class="mx-tbl" dir="rtl"><tr><th>' + h1 + '</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>' + h2 + '</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>'; }
  var SV_ISO = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M110 15 L195 150 L25 150 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/>' +
    '<line x1="110" y1="15" x2="110" y2="150" stroke="#dcb769" stroke-width="2" stroke-dasharray="5 3"/><path d="M58 150 A33 33 0 0 0 43 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><path d="M162 150 A33 33 0 0 1 177 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/>' +
    '<line x1="62" y1="78" x2="72" y2="86" stroke="#eef1f8" stroke-width="2"/><line x1="158" y1="78" x2="148" y2="86" stroke="#eef1f8" stroke-width="2"/><text x="110" y="166" fill="#a1abc2" font-size="12" text-anchor="middle">' + 'Básico' + '</text></svg>';

  // ---------- השוואת שברים וצמצום ----------
  T.push({ id: 'hashvaat-shvarim', em: '⚖️', name: 'Comparar, amplificar y simplificar fracciones', grade: 'Grados 4–5',
    lesson: [
      { m: bars([[3, 5], [2, 5]]), t: 'Cuando los denominadores son iguales, las partes tienen el mismo tamaño. Así que la fracción con el numerador mayor es mayor: tres quintos es mayor que dos quintos.' },
      { m: bars([[1, 3], [1, 4]]), t: 'Cuando los numeradores son iguales, mire el denominador: un tercio es mayor que un cuarto, porque al dividir en menos partes, cada parte es más grande.' },
      { m: F(2, 3) + ' = ' + F(M('8'), M('12')), t: 'Amplificar: multiplique el numerador y el denominador por el mismo número, y la fracción no cambia. Dos tercios es igual a ocho doceavos.' },
      { m: F(2, 3) + ' ? ' + F(3, 4) + ' → ' + F(8, 12) + ' < ' + F(9, 12), t: 'Para comparar fracciones con denominadores distintos, amplíe ambas a un común denominador. Ocho doceavos es menor que nueve doceavos, así que dos tercios es menor que tres cuartos.' },
      { m: F(12, 18) + ' = ' + F('12 ÷ 6', '18 ÷ 6') + ' = <b class="ok">' + F(2, 3) + '</b>', t: 'Simplificar: divida el numerador y el denominador entre el mismo número. Doce y dieciocho son divisibles entre seis, lo que deja dos tercios.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var same = Math.random() < 0.5, d = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), n1, n2;
        do { n1 = R(1, d - 1); } while (gcd(n1, d) !== 1);
        if (same) { if (d < 5) d = pick([5, 7, 8, 9, 11]); do { n1 = R(1, d - 1); n2 = R(1, d - 1); } while (n2 === n1 || gcd(n1, d) !== 1 || gcd(n2, d) !== 1); var big = Math.max(n1, n2);
          return { ex: he('¿Cuál fracción es mayor?') + '<br>' + F(n1, d) + ' , ' + F(n2, d), steps: [
            { show: F(n1, d) + ' ? ' + F(n2, d), q: 'Mismo denominador. Escriba la fracción mayor (por ejemplo 3/5):', a: big / d, fr: [big, d], hint: 'Cuando los denominadores son iguales, la mayor es la que tiene el numerador mayor.' }], fin: F(big, d) }; }
        var n = R(1, 5), a, b; do { a = R(n + 1, 9); b = R(n + 1, 12); } while (b === a || gcd(n, a) !== 1 || gcd(n, b) !== 1); var small = Math.min(a, b);
        return { ex: he('¿Cuál fracción es mayor?') + '<br>' + F(n, a) + ' , ' + F(n, b), steps: [
          { show: F(n, a) + ' ? ' + F(n, b), q: 'Mismo numerador. Escriba la fracción mayor:', a: n / small, fr: [n, small], hint: 'Cuando los numeradores son iguales, la mayor es la que tiene el denominador menor (partes más grandes).' }], fin: F(n, small) };
      }
      if (lv === 2) {
        var d1, d2, a1, a2, L, e1, e2;
        do { d1 = R(2, 8); do { d2 = R(2, 9); } while (d2 === d1); a1 = R(1, d1 - 1); a2 = R(1, d2 - 1); L = lcm(d1, d2); e1 = a1 * L / d1; e2 = a2 * L / d2; } while (e1 === e2 || gcd(a1, d1) !== 1 || gcd(a2, d2) !== 1);
        var g1 = e1 > e2;
        return { ex: he('¿Cuál fracción es mayor?') + '<br>' + F(a1, d1) + ' , ' + F(a2, d2), steps: [
          { show: F(a1, d1) + ' , ' + F(a2, d2), q: '¿Cuál es el mínimo común denominador de ' + d1 + ' y ' + d2 + '?', a: L, hint: 'El menor número divisible entre ' + d1 + ' y entre ' + d2 + '.' },
          { show: F(a1, d1) + ' = ' + F(M('?'), L), q: 'Amplifique ' + a1 + '/' + d1 + ': ¿cuál es el nuevo numerador?', a: e1, hint: 'Multiplique por ' + (L / d1) + ' (porque ' + d1 + ' × ' + (L / d1) + ' = ' + L + ').' },
          { show: F(a2, d2) + ' = ' + F(M('?'), L), q: 'Amplifique ' + a2 + '/' + d2 + ': ¿cuál es el nuevo numerador?', a: e2, hint: 'Multiplique por ' + (L / d2) + '.' },
          { show: F(e1, L) + ' ' + (g1 ? '>' : '<') + ' ' + F(e2, L), q: 'Escriba la fracción mayor, tal como aparecía en la pregunta:', a: g1 ? a1 / d1 : a2 / d2, fr: g1 ? [a1, d1] : [a2, d2], hint: 'Ahora los denominadores son iguales: la mayor es la que tiene el numerador mayor.' }], fin: F(g1 ? a1 : a2, g1 ? d1 : d2) };
      }
      var g = R(2, 9), p = R(1, 7), q; do { q = R(p + 1, 11); } while (gcd(p, q) !== 1);
      return { ex: he('Simplifique hasta el final:') + ' ' + F(p * g, q * g), steps: [
        { show: F(p * g, q * g), q: '¿Cuál es el mayor número que divide tanto a ' + p * g + ' como a ' + q * g + '?', a: g, hint: 'Busque un factor común. También puede simplificar por pasos.' },
        { show: F(p * g + ' ÷ ' + g, q * g + ' ÷ ' + g), q: 'La fracción simplificada:', a: p / q, fr: [p, q], hint: p * g + ' ÷ ' + g + ' = ' + p + ', ' + q * g + ' ÷ ' + g + ' = ' + q }], fin: F(p, q) };
    } });

  // ---------- שכיחות ושכיחות יחסית ----------
  T.push({ id: 'shchiut', em: '📋', name: 'Frecuencia, frecuencia relativa y moda', grade: 'Grados 7–8', q: ['35172'],
    lesson: [
      { m: '2, 3, 2, 1, 2, 3', t: 'La frecuencia es cuántas veces aparece un valor en los datos. Aquí el número dos aparece tres veces, así que su frecuencia es tres.' },
      { m: tblRow(he('Valor'), [1, 2, 3], he('Frecuencia'), [1, 3, 2]), t: 'Ordene los datos en una tabla de frecuencias: para cada valor, escriba cuántas veces apareció. La suma de las frecuencias es el número total de datos, seis.' },
      { m: he('Moda') + ' = 2', t: 'La moda es el valor que más veces aparece. Aquí la moda es dos.' },
      { m: F(3, 6) + ' = ' + M('0.5') + ' = 50%', t: 'La frecuencia relativa es qué parte de todos los datos representa un valor: la frecuencia dividida entre el número de datos. Tres de seis, una mitad, cincuenta por ciento.' },
      { m: '50% + 33⅓% + 16⅔% = 100%', t: 'La suma de todas las frecuencias relativas siempre es uno, es decir, cien por ciento.' }
    ],
    gen: function (lv) {
      var vals = lv === 1 ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], fr = vals.map(function () { return R(1, 7); }), i, mx = Math.max.apply(null, fr);
      while (fr.filter(function (f) { return f === mx; }).length > 1) { fr[fr.indexOf(mx)]++; mx = Math.max.apply(null, fr); }
      var n = fr.reduce(function (s, f) { return s + f; }, 0), k = R(0, vals.length - 1);
      if (lv === 1) {
        var data = []; vals.forEach(function (v, j) { for (i = 0; i < fr[j]; i++) data.push(v); });
        for (i = data.length - 1; i > 0; i--) { var j2 = R(0, i), t2 = data[i]; data[i] = data[j2]; data[j2] = t2; }
        return { ex: he('Número de hermanos de los estudiantes del grupo:') + '<br>' + data.join(', '), steps: [
          { show: data.join(', '), q: '¿Cuál es la frecuencia del valor ' + vals[k] + '? (Cuántas veces aparece)', a: fr[k], hint: 'Cuente cada vez que vea ' + vals[k] + '.' },
          { show: he('¿Cuántos datos hay?'), q: '¿Cuántos datos hay en total?', a: n, hint: 'Cuente todos los números de la lista.' },
          { show: he('Moda = ?'), q: '¿Cuál es la moda (el valor que más se repite)?', a: vals[fr.indexOf(mx)], hint: 'Revise cuál valor aparece con más frecuencia.' }], fin: he('Moda ' + vals[fr.indexOf(mx)]) };
      }
      var T5 = tblRow(he('Sion'), vals.map(function (v) { return v + 1; }), he('Frecuencia'), fr);
      if (lv === 2) {
        return { ex: he('Resultados de la encuesta (del 1 al 5):') + '<br>' + T5, steps: [
          { show: fr.join(' + '), q: '¿Cuántas personas respondieron la encuesta? (La suma de las frecuencias)', a: n, hint: 'Sume todas las frecuencias.' },
          { show: F(fr[k], n), q: '¿Cuál es la frecuencia relativa de la calificación ' + (vals[k] + 1) + '? (Como fracción)', a: fr[k] / n, fr: [fr[k] / gcd(fr[k], n), n / gcd(fr[k], n)], hint: 'La frecuencia de ' + (vals[k] + 1) + ' dividida entre ' + n + '.' },
          { show: he('Moda = ?'), q: '¿Cuál es la calificación más frecuente?', a: vals[fr.indexOf(mx)] + 1, hint: 'La calificación con la frecuencia más alta.' }], fin: he('Moda ' + (vals[fr.indexOf(mx)] + 1)) };
      }
      var tot = pick([20, 25, 40, 50]), cnt = [], rem = tot, len = vals.length;
      for (i = 0; i < len - 1; i++) { var mxc = Math.max(1, Math.min(rem - (len - 1 - i), Math.floor(2 * rem / (len - i)) - 1)); cnt.push(R(1, mxc)); rem -= cnt[i]; }
      cnt.push(rem);
      var pc = cnt.map(function (c) { return c * 100 / tot; });
      var miss = R(0, vals.length - 1), shown = pc.map(function (v, j) { return j === miss ? '?' : Math.round(v * 100) / 100 + '%'; });
      return { ex: he('En una clase de ' + tot + ' estudiantes. Frecuencia relativa de la cantidad de libros que leyeron:') + '<br>' + tblRow(he('Libros'), vals, he('Frecuencia relativa'), shown), steps: [
        { show: '100% − ' + pc.filter(function (v, j) { return j !== miss; }).map(function (v) { return Math.round(v * 100) / 100 + '%'; }).join(' − '), q: '¿Qué porcentaje falta en la tabla? (Sin el signo %)', a: Math.round(pc[miss] * 100) / 100, hint: 'La suma de todas las frecuencias relativas es 100%.' },
        { show: tot + ' · ' + Math.round(pc[miss] * 100) / 100 + '%', q: '¿Cuántos estudiantes leyeron ' + vals[miss] + ' libros?', a: Math.round(tot * pc[miss] / 100), hint: 'El porcentaje de los ' + tot + ' estudiantes.' }], fin: Math.round(pc[miss] * 100) / 100 + '% · ' + Math.round(tot * pc[miss] / 100) };
    } });

  // ---------- קריאת גרפים ומבוא לפונקציות ----------
  T.push({ id: 'grafim', em: '🧭', name: 'Lectura de tablas y gráficas, introducción a las funciones', grade: 'Grados 8–9', q: ['35172'],
    lesson: [
      { m: tblRow(he('km'), [0, 1, 2, 3], he('Precio ₪'), [12, 15, 18, 21]), t: 'Una función es una regla que asigna a cada valor exactamente un valor. Aquí, cada distancia de viaje en taxi tiene un precio.' },
      { m: '15 − 12 = 18 − 15 = ' + M('3'), t: 'Por cada kilómetro, el precio sube tres shekels. Esta es la tarifa, y es constante. Cuando la tarifa es constante, la gráfica es una línea recta.' },
      { m: 'y = 12 + 3x', t: 'Puede escribir la regla: comience en doce, la tarifa inicial, y sume tres por cada kilómetro.' },
      { m: 'x = 10 → y = 12 + 30 = <b class="ok">42</b>', t: 'Y con la regla puede responder preguntas: un viaje de diez kilómetros cuesta cuarenta y dos shekels.' },
      { m: '↗ ' + he('sube') + ' · ↘ ' + he('Decreciente'), t: 'En una gráfica también puede leer cuándo la función crece y cuándo decrece, y cuál es el valor más alto o más bajo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var open = pick([8, 10, 12, 15]), per = R(2, 6), km = R(4, 15), target = R(5, 20);
        return { ex: he('En un taxi paga ' + open + ' ₪ como tarifa inicial, más ' + per + ' ₪ por km.'), steps: [
          { show: open + ' + ' + per + ' · ' + km, q: '¿Cuánto cuesta un viaje de ' + km + ' km?', a: open + per * km, hint: 'Primero ' + per + ' × ' + km + ', luego sume ' + open + '.' },
          { show: open + ' + ' + per + 'x = ' + (open + per * target), q: 'Un viaje costó ' + (open + per * target) + ' ₪. ¿Cuántos km recorrió el viaje?', a: target, hint: 'Reste la tarifa inicial y divida entre ' + per + '.' }], fin: open + per * km + ' ₪ · ' + target + he(' km') };
      }
      if (lv === 2) {
        var b = R(-5, 10), m = nz(-4, 5), xs = [0, 1, 2, 3, 4], ys = xs.map(function (x) { return m * x + b; }), X = R(6, 12);
        return { ex: he('Tabla de valores de una función lineal:') + '<br>' + tblRow('x', xs, 'y', ys.map(num)), steps: [
          { show: num(ys[1]) + ' − ' + p(ys[0]), q: '¿Cuánto cambia y cuando x aumenta en 1? (La tasa de cambio)', a: m, hint: 'Reste dos valores consecutivos de y.' },
          { show: 'x = 0 → y = ?', q: '¿Cuál es el valor de y cuando x = 0?', a: b, hint: 'Léalo en la tabla.' },
          { show: 'y = ' + lin(m, b) + ' , x = ' + X, q: '¿Cuánto valdrá y cuando x = ' + X + '?', a: m * X + b, hint: num(m) + ' × ' + X + ' + ' + p(b) }], fin: 'y = ' + lin(m, b) };
      }
      var hrs = [6, 8, 10, 12, 14, 16, 18], peak = R(2, 4), base = R(8, 16), up = R(2, 4), dn = R(1, 3), tmp = hrs.map(function (h, j) { return j <= peak ? base + j * up : base + peak * up - (j - peak) * dn; });
      var mxv = Math.max.apply(null, tmp), at = hrs[tmp.indexOf(mxv)], j1 = R(0, 2);
      return { ex: he('Temperatura (grados) durante el día:') + '<br>' + tblRow(he('Hora'), hrs, he('°C'), tmp), steps: [
        { show: he('Máximo = ?'), q: '¿Cuál es la temperatura más alta?', a: mxv, hint: 'Busque el número más grande en la fila de abajo.' },
        { show: he('¿A qué hora = ?'), q: '¿A qué hora se midió?', a: at, hint: 'La hora del valor más alto. La función crece hasta ese momento y decrece después.' },
        { show: tmp[j1 + 1] + ' − ' + tmp[j1], q: '¿Cuántos grados subió la temperatura entre las ' + hrs[j1] + ':00 y las ' + hrs[j1 + 1] + ':00?', a: tmp[j1 + 1] - tmp[j1], hint: 'Reste el valor anterior del posterior.' }], fin: he('Máximo ' + mxv + '° a las ' + at + ':00') };
    } });

  // ---------- חפיפת משולשים ומשולש שווה שוקיים ----------
  T.push({ id: 'hafifa', em: '🔺', name: 'Triángulos congruentes y triángulo isósceles', grade: 'Grados 8–9',
    lesson: [
      { m: 'ΔABC ≅ ΔDEF', t: 'Dos triángulos son congruentes si uno puede colocarse exactamente encima del otro. Entonces, todos los lados y ángulos correspondientes son iguales.' },
      { m: 'A ↔ D , B ↔ E , C ↔ F', t: 'El orden de las letras importa: A corresponde a D, B a E y C a F. Así, el lado AB es igual al lado DE, y el ángulo B es igual al ángulo E.' },
      { m: he('LLL · LAL · ALA'), t: 'Los criterios de congruencia: dos lados y el ángulo entre ellos, un lado y los dos ángulos junto a él, o tres lados. Basta con cualquiera de ellos para demostrar que los triángulos son congruentes.' },
      { m: SV_ISO, t: 'Un triángulo isósceles tiene dos lados iguales, llamados catetos. Los ángulos de la base son iguales entre sí.' },
      { m: '180° − 2 · 50° = <b class="ok">80°</b>', t: 'Si un ángulo de la base mide cincuenta, el otro también mide cincuenta, y el ángulo del vértice es ciento ochenta menos cien, que es ochenta.' },
      { m: he('Bisectriz del vértice = altura = mediana'), t: 'Una propiedad más: en un triángulo isósceles, la bisectriz del ángulo del vértice también es la altura sobre la base y la mediana de la base. Divide la base en dos mitades.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ab = R(4, 15), bc = R(4, 15), aB = R(4, 12) * 5, aC = R(3, 10) * 5;
        if (aB + aC > 160) aC = 160 - aB;
        return { ex: 'ΔABC ≅ ΔDEF<br>AB = ' + ab + ' , BC = ' + bc + ' , ∢B = ' + aB + '° , ∢C = ' + aC + '°', steps: [
          { show: 'DE = ?', q: '¿Qué lado corresponde a DE? ¿Cuál es su longitud?', a: ab, hint: 'D corresponde a A y E a B, así que DE = AB.' },
          { show: '∢E = ?', q: '¿Cuánto mide el ángulo E?', a: aB, hint: 'E corresponde a B.' },
          { show: '∢D = 180° − ' + aB + '° − ' + aC + '°', q: '¿Cuánto mide el ángulo D?', a: 180 - aB - aC, hint: '∢D = ∢A, y los ángulos de un triángulo suman 180°.' }], fin: 'DE = ' + ab + ' · ∢E = ' + deg(aB) + ' · ∢D = ' + deg(180 - aB - aC) };
      }
      if (lv === 2) {
        var top = R(4, 32) * 5, base2 = R(3, 10) * 2;
        if (top % 2) top += 5;
        var bA = (180 - top) / 2;
        return { ex: he('En un triángulo isósceles, el ángulo del vértice es ' + top + '°, y la base es ' + base2 + ' cm. Se traza una altura sobre la base.'), steps: [
          { show: '180° − ' + top + '°', q: 'Suma de los dos ángulos de la base:', a: 180 - top, hint: '180 menos el ángulo del vértice.' },
          { show: F((180 - top) + '°', 2), q: 'Cada ángulo de la base:', a: bA, hint: 'Los ángulos de la base son iguales, así que divida entre 2.' },
          { show: F(base2, 2), q: 'La altura sobre la base también es una mediana. ¿En qué segmentos divide la base? (longitud de cada segmento)', a: base2 / 2, hint: 'Una mediana divide la base en dos partes iguales.' }], fin: deg(bA) + ' · ' + base2 / 2 };
      }
      var a1 = R(2, 4), a2 = a1 + R(1, 3), x = R(8, 20), b1 = R(1, 6) * 5, b2 = a1 * x + b1 - a2 * x, ang = a1 * x + b1;
      if (ang >= 90 || ang <= 0) { a1 = 2; a2 = 3; x = 15; b1 = 10; b2 = -5; ang = 40; }
      return { ex: he('En un triángulo isósceles, los ángulos de la base son') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Encuentre x y el ángulo del vértice.'), steps: [
        { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Los ángulos de la base son iguales. Reorganice los términos: x = ?', a: x, hint: '(' + a2 + ' − ' + a1 + ')x = ' + num(b1) + ' − ' + p(b2) },
        { show: a1 + '·' + x + ' + ' + b1, q: 'Medida de cada ángulo de la base:', a: ang, hint: 'Sustituya x.' },
        { show: '180° − 2 · ' + ang + '°', q: 'Ángulo del vértice:', a: 180 - 2 * ang, hint: '180 menos los dos ángulos de la base.' }], fin: 'x = ' + x + ' · ' + deg(180 - 2 * ang) };
    } });

  // ---------- פירוק בהוצאת גורם משותף ----------
  T.push({ id: 'gorem-meshutaf', em: '🧲', name: 'Factorización: sacar factor común', grade: '9.º grado',
    lesson: [
      { m: '6x + 9', t: 'Factorizar es lo inverso de desarrollar paréntesis: se escribe la expresión como un producto.' },
      { m: '6x = ' + M('3') + ' · 2x , 9 = ' + M('3') + ' · 3', t: 'Busque lo que tienen en común todos los términos. Seis x y nueve son divisibles entre tres.' },
      { m: '6x + 9 = <b class="ok">3(2x + 3)</b>', t: 'Saque el tres afuera, y dentro del paréntesis escriba lo que queda de cada término.' },
      { m: '4x² − 10x = <b class="ok">2x(2x − 5)</b>', t: 'x también puede ser factor común: cuatro x al cuadrado y diez x comparten un dos y una x.' },
      { m: 'x² − 5x = 0 → x(x − 5) = 0', t: 'Esto también sirve para resolver ecuaciones: un producto es igual a cero solo si uno de los factores es cero.' },
      { m: 'x = 0 ' + he('o') + ' x = <b class="ok">5</b>', t: 'Entonces x es igual a cero, o x menos cinco es igual a cero, es decir, x es igual a cinco.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var g = R(2, 9), a, b;
        do { a = R(1, 9); b = nz(-9, 9); } while (gcd(a, b) !== 1);
        return { ex: lin(g * a, g * b) + ' = ?(' + lin(a, b).replace(/\d+/g, '?') + ')', steps: [
          { show: g * a + 'x , ' + num(g * b), q: '¿Cuál es el máximo común divisor de ' + g * a + ' y ' + abs(g * b) + '?', a: g, hint: 'El número más grande que divide a ambos.' },
          { show: g * a + 'x ÷ ' + g, q: '¿Cuál es el coeficiente de x dentro del paréntesis?', a: a, hint: g * a + ' ÷ ' + g },
          { show: num(g * b) + ' ÷ ' + g, q: '¿Y cuál es el número dentro del paréntesis (con su signo)?', a: b, hint: num(g * b) + ' ÷ ' + g }], fin: g + '(' + lin(a, b) + ')' };
      }
      if (lv === 2) {
        var h = R(2, 6), c, d;
        do { c = R(1, 7); d = nz(-9, 9); } while (gcd(c, d) !== 1);
        return { ex: (h * c === 1 ? '' : h * c) + 'x²' + sg(h * d).replace(/(\d+)$/, '$1x') + ' = ?x(?x ± ?)', steps: [
          { show: h * c + 'x² , ' + num(h * d) + 'x', q: 'El factor común es un número por x. ¿Cuál es el número?', a: h, hint: 'El máximo común divisor de ' + h * c + ' y ' + abs(h * d) + '. Y x también es común a ambos términos.' },
          { show: h * c + 'x² ÷ ' + h + 'x', q: '¿Cuál es el coeficiente de x dentro del paréntesis?', a: c, hint: h * c + ' ÷ ' + h + ', y x² ÷ x = x.' },
          { show: num(h * d) + 'x ÷ ' + h + 'x', q: '¿Y cuál es el número dentro del paréntesis (con su signo)?', a: d, hint: num(h * d) + ' ÷ ' + h }], fin: h + 'x(' + lin(c, d) + ')' };
      }
      var k = R(1, 4), r = nz(-9, 9);
      return { ex: (k === 1 ? '' : k) + 'x²' + sg(-k * r).replace(/(\d+)$/, '$1x') + ' = 0', steps: [
        { show: (k === 1 ? '' : k) + 'x(x' + sg(-r) + ') = 0', q: 'Saque factor común ' + (k === 1 ? '' : k) + 'x como factor común. ¿Cuál es la primera solución (cuando la x misma es cero)?', a: 0, hint: 'Un producto es igual a cero si uno de los factores es cero.' },
        { show: 'x' + sg(-r) + ' = 0', q: 'Y la segunda solución: x = ?', a: r, hint: '¿Qué hace que el paréntesis sea igual a cero?' }], fin: 'x = 0 , x = ' + num(r) };
    } });

  // ---------- סבב 11: נושאים מתוכנית הבגרות החדשה (תשפ"ז) ----------
  function sq(n) { return n * n; }
  function comb(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  // ---------- פעולות על פונקציות ----------
  T.push({ id: 'peulot', em: '↔️', name: 'Transformaciones de funciones: desplazamientos, reflexiones y valor absoluto', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'Parta de una función conocida, como x al cuadrado. Su vértice está en el origen, el punto cero, cero.' },
      { m: 'f(x) + ' + M('3'), t: 'Sumar un número fuera de la función mueve la gráfica hacia arriba. Más tres: tres unidades arriba. Menos: abajo.' },
      { m: 'f(x − ' + M('2') + ')', t: 'Un desplazamiento a la derecha o a la izquierda se escribe dentro del paréntesis, y actúa en sentido contrario: x menos dos la mueve dos unidades a la derecha, y x más dos la mueve a la izquierda.' },
      { m: '−f(x)', t: 'Un signo menos delante de la función refleja la gráfica respecto al eje x: todo lo que estaba arriba pasa abajo.' },
      { m: '2 · f(x)', t: 'Multiplicar por un número estira la gráfica verticalmente: cada valor de y se multiplica por dos.' },
      { m: '|x − 3| = 5 → x = 8 ' + he('o') + ' x = −2', t: 'El valor absoluto es la distancia al cero. El valor absoluto de x menos tres igual a cinco significa que x está a cinco unidades de tres, a la derecha o a la izquierda.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var h0 = nz(-4, 4), k0 = nz(-5, 5), a = nz(-4, 4), b = nz(-5, 5);
        return { ex: he('Para la función') + ' f ' + he('Vértice') + ' (' + num(h0) + ', ' + num(k0) + ').<br>g(x) = f(x' + sg(-a) + ')' + sg(b) + '<br>' + he('¿Cuál es el vértice de g?'), steps: [
          { show: 'x: ' + num(h0) + ' + ' + p(a), q: 'Desplazamiento horizontal: f(x' + sg(-a) + ') desplaza ' + (a > 0 ? 'Yamina' : 'A la izquierda') + ' en ' + abs(a) + '. ¿Cuál es la x del nuevo vértice?', a: h0 + a, hint: 'Dentro del paréntesis la dirección es opuesta al signo: x − a significa a unidades a la derecha.' },
          { show: 'y: ' + num(k0) + ' + ' + p(b), q: 'Desplazamiento vertical de ' + num(b) + '. ¿Cuál es la y del nuevo vértice?', a: k0 + b, hint: 'Fuera del paréntesis: más es arriba, menos es abajo.' }], fin: '(' + num(h0 + a) + ', ' + num(k0 + b) + ')' };
      }
      if (lv === 2) {
        var c = R(1, 4), d = nz(-5, 5), m = pick([2, 3, -1, -2]), x0 = nz(-4, 5), inner = x0 - c, f0 = inner * inner;
        return { ex: 'f(x) = x²<br>g(x) = ' + (m === -1 ? '−' : m) + 'f(x − ' + c + ')' + sg(d) + '<br>' + he('Concepto') + ' g(' + num(x0) + ')?', steps: [
          { show: 'f(' + num(x0) + ' − ' + c + ') = f(' + num(inner) + ')', q: 'Primero, lo que va dentro de f: ' + num(x0) + ' − ' + c + ' = ?, luego elévelo al cuadrado. f(' + num(inner) + ') = ?', a: f0, hint: p(inner) + '² = ' + f0 },
          { show: p(m) + ' · ' + f0, q: 'Multiplique por ' + num(m) + (m < 0 ? ' (reflexión respecto al eje x)' : ' (estiramiento)') + ':', a: m * f0, hint: num(m) + ' × ' + f0 },
          { show: num(m * f0) + sg(d), q: 'Luego sume ' + num(d) + '. g(' + num(x0) + ') = ?', a: m * f0 + d, hint: 'Desplazamiento vertical.' }], fin: 'g(' + num(x0) + ') = ' + num(m * f0 + d) };
      }
      var cc = nz(-6, 6), r = R(1, 9);
      return { ex: '|x' + sg(-cc) + '| = ' + r, steps: [
        { show: 'x' + sg(-cc) + ' = ' + r, q: 'Primera opción: la expresión dentro del valor absoluto es igual a ' + r + '. x = ?', a: cc + r, hint: 'Pase ' + num(-cc) + ' al otro lado.' },
        { show: 'x' + sg(-cc) + ' = −' + r, q: 'Segunda opción: la expresión dentro es igual a −' + r + '. x = ?', a: cc - r, hint: 'El valor absoluto es una distancia: ' + r + ' unidades desde ' + num(cc) + ' en cada dirección.' }], fin: 'x = ' + num(cc + r) + ' , x = ' + num(cc - r) };
    } });

  // ---------- רגרסיה לינארית ----------
  T.push({ id: 'regresia', em: '📍', name: 'Recta de regresión y correlación', grade: '', bg: 1, q: ['35471'],
    lesson: [
      { m: he('Diagrama de dispersión'), t: 'Para examinar la relación entre dos variables, como horas de estudio y calificación, marque un punto por cada estudiante. Esto es un diagrama de dispersión.' },
      { m: 'r = 0.9 · r = −0.7 · r ≈ 0', t: 'El coeficiente de correlación r va de menos uno a uno. Cercano a uno: relación positiva fuerte. Cercano a menos uno: relación negativa fuerte. Cercano a cero: casi no hay relación lineal.' },
      { m: 'ŷ = ax + b', t: 'La recta de regresión es la línea recta que mejor se ajusta a los puntos. Se usa para predecir un valor de y a partir de x.' },
      { m: '(x̄ , ȳ)', t: 'La recta de regresión siempre pasa por el punto de medias: la media de x y la media de y.' },
      { m: 'ŷ = 5x + 50 → x = 6 → <b class="ok">80</b>', t: 'Por ejemplo, si la recta es cinco x más cincuenta, se espera que un estudiante que estudió seis horas obtenga ochenta. La pendiente, cinco, significa que cada hora de estudio suma cinco puntos en promedio.' }
    ],
    gen: function (lv) {
      var a = pick([2, 3, 4, 5, 6, -2, -3]), b = R(20, 60);
      if (lv === 1) {
        var x = R(2, 10);
        return { ex: he('La recta de regresión de la calificación (y) por horas de estudio (x):') + '<br>ŷ = ' + lin(a, b) + '<br>' + he('¿Cuál es la calificación esperada de un estudiante que estudió ' + x + ' horas?'), steps: [
          { show: num(a) + ' · ' + x + ' + ' + b, q: 'Sustituya x = ' + x + ':', a: a * x + b, hint: 'Multiplique por la pendiente y sume b.' },
          { show: 'a = ' + num(a), q: '¿En cuántos puntos cambia la calificación esperada por cada hora adicional de estudio?', a: a, hint: 'Esta es la pendiente de la recta.' }], fin: 'ŷ = ' + (a * x + b) };
      }
      var xs = [], i, n = pick([4, 5]); for (i = 0; i < n; i++) xs.push(R(1, 9));
      var mx = xs.reduce(function (s, v) { return s + v; }, 0); while (mx % n) { xs[0]++; mx++; }
      var xbar = mx / n, ybar = a * xbar + b;
      if (lv === 2) return { ex: he('La media de x es ' + xbar + ' y la media de y es ' + ybar + '. La pendiente de la recta de regresión es ' + num(a) + '. ¿Cuál es la ecuación de la recta?'), steps: [
        { show: ybar + ' = ' + num(a) + ' · ' + xbar + ' + b', q: 'La recta pasa por (x̄, ȳ). Sustituya: b = ?', a: b, hint: ybar + ' − ' + p(a * xbar) },
        { show: 'ŷ = ' + lin(a, b) + ' , x = ' + (xbar + 2), q: '¿Cuál es el valor esperado de y cuando x = ' + (xbar + 2) + '?', a: a * (xbar + 2) + b, hint: 'Sustituya en la ecuación.' }], fin: 'ŷ = ' + lin(a, b) };
      var xr = R(2, 9), err = nz(-8, 8), real = a * xr + b + err;
      return { ex: he('Recta de regresión:') + ' ŷ = ' + lin(a, b) + '<br>' + he('Para un estudiante con x = ' + xr + ' la calificación real es ' + real + '. ¿Cuáles son la predicción y el residuo (real menos predicha)?'), steps: [
        { show: num(a) + ' · ' + xr + ' + ' + b, q: 'Predicción ŷ:', a: a * xr + b, hint: 'Sustituya x.' },
        { show: real + ' − ' + (a * xr + b), q: 'Residuo: la calificación real menos la predicción.', a: err, hint: 'Residuo positivo: el estudiante obtuvo más de lo esperado.' }], fin: he('Predicción ' + (a * xr + b) + ' · Residuo ' + num(err)) };
    } });

  // ---------- פונקציות טריגונומטריות ומעגל היחידה ----------
  var TRV = { 0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 45: [Math.SQRT1_2, Math.SQRT1_2], 60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0] };
  T.push({ id: 'trig-yechida', em: '🔄', name: 'Círculo unitario, identidades y ecuaciones trigonométricas', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(cos α , sin α)', t: 'En el círculo unitario, cuyo radio es uno, cada ángulo determina un punto del círculo. Su coordenada x es el coseno del ángulo, y su coordenada y es el seno.' },
      { m: 'sin 30° = 0.5 · cos 60° = 0.5', t: 'Valores especiales que conviene recordar: el seno de treinta es un medio, el coseno de sesenta es un medio, y el seno de noventa es uno.' },
      { m: 'sin²α + cos²α = 1', t: 'La identidad básica: seno al cuadrado más coseno al cuadrado es igual a uno, para todo ángulo. Es el teorema de Pitágoras en el círculo unitario.' },
      { m: 'sin(180° − α) = sin α', t: 'Un ángulo y su suplementario (hasta ciento ochenta) tienen el mismo seno. Así, la ecuación seno de x igual a un medio tiene dos soluciones por periodo: treinta y ciento cincuenta.' },
      { m: 'sin(kx) → T = ' + F('360°', 'k'), t: 'Y el periodo: la función seno de k x se repite cada trescientos sesenta dividido entre k grados.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), s = pr[0] / pr[2], c = pr[1] / pr[2];
        return { ex: he('El ángulo α es agudo, y ') + 'sin α = ' + pr[0] + '/' + pr[2] + '. ' + he('Calcule') + ' cos α ' + he('y') + ' tan α.', steps: [
          { show: 'cos²α = 1 − (' + pr[0] + '/' + pr[2] + ')²', q: 'cos²α = ? (fracción)', a: 1 - s * s, fr: [pr[1] * pr[1], pr[2] * pr[2]], hint: '1 − ' + pr[0] * pr[0] + '/' + pr[2] * pr[2] },
          { show: 'cos α = √(' + pr[1] * pr[1] + '/' + pr[2] * pr[2] + ')', q: 'cos α = ? (ángulo agudo: positivo)', a: c, fr: [pr[1], pr[2]], hint: 'Saque la raíz cuadrada del numerador y del denominador.' },
          { show: 'tan α = ' + F('sin α', 'cos α'), q: 'tan α = ?', a: pr[0] / pr[1], fr: [pr[0], pr[1]], hint: pr[0] + '/' + pr[2] + ' ÷ ' + pr[1] + '/' + pr[2] }], fin: 'cos α = ' + pr[1] + '/' + pr[2] + ' · tan α = ' + pr[0] + '/' + pr[1] };
      }
      if (lv === 2) {
        var base = pick([30, 45, 60]), useSin = Math.random() < 0.5, val = useSin ? TRV[base][0] : TRV[base][1], txt = { 30: '1/2', 45: '√2/2', 60: '√3/2' }[useSin ? base : 90 - base];
        var sols = useSin ? [base, 180 - base] : [base, 360 - base];
        return { ex: (useSin ? 'sin' : 'cos') + ' x = ' + txt + ' , 0° ≤ x < 360°', steps: [
          { show: (useSin ? 'sin' : 'cos') + ' x = ' + txt, q: 'La solución aguda (en el primer cuadrante): x = ?', a: base, hint: 'Recuerde los valores especiales de 30°, 45° y 60°.' },
          { show: useSin ? 'x = 180° − ' + base + '°' : 'x = 360° − ' + base + '°', q: 'La segunda solución en el período: x = ?', a: sols[1], hint: useSin ? 'sin(180° − x) = sin x' : 'cos(360° − x) = cos x' }], fin: 'x = ' + sols[0] + '° , ' + sols[1] + '°' };
      }
      var k = pick([2, 3, 4, 6]), A = R(2, 5);
      return { ex: 'f(x) = ' + A + 'sin(' + k + 'x)', steps: [
        { show: 'T = ' + F('360°', k), q: '¿Cuál es el período de f (en grados)?', a: 360 / k, hint: 'Divida 360 entre el coeficiente de x.' },
        { show: '−' + A + ' ≤ f(x) ≤ ' + A, q: '¿Cuál es el valor máximo de f?', a: A, hint: 'El seno va de −1 a 1, y se multiplica por ' + A + '.' },
        { show: k + 'x = 90°', q: '¿En qué x (la más pequeña positiva) se alcanza el máximo?', a: 90 / k, hint: 'El seno vale 1 cuando el ángulo es 90°.' }], fin: 'T = ' + 360 / k + '° · max = ' + A };
    } });

  // ---------- משפט תאלס וחוצה זווית ----------
  T.push({ id: 'thales', em: '📐', name: 'Teorema de Thales y teorema de la bisectriz', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'DE ∥ BC → ' + F('AD', 'DB') + ' = ' + F('AE', 'EC'), t: 'Teorema de Thales: una recta paralela a uno de los lados de un triángulo corta a los otros dos lados en segmentos proporcionales.' },
      { m: F(4, 6) + ' = ' + F(6, 'EC') + ' → EC = <b class="ok">9</b>', t: 'Por ejemplo, si AD es cuatro, DB es seis y AE es seis, entonces EC es nueve: la razón de cuatro a seis es la misma que la de seis a nueve.' },
      { m: F('AB', 'AC') + ' = ' + F('BD', 'DC'), t: 'Teorema de la bisectriz: la bisectriz de un ángulo en un triángulo divide al lado opuesto en la razón de los dos lados adyacentes al ángulo.' },
      { m: 'AB = 6, AC = 9, BC = 10 → BD = 4', t: 'Si los lados son seis y nueve, la razón es dos a tres. Un lado de diez se divide en cuatro y seis.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ad = R(2, 6), db = R(2, 7), k = R(1, 3), ae = ad * k, ec = db * k;
        if (ae === ad && Math.random() < 0.5) { ae = ad * 2; ec = db * 2; }
        return { ex: he('En el triángulo ABC, el segmento DE es paralelo a BC (D en AB, E en AC).') + '<br>AD = ' + ad + ' , DB = ' + db + ' , AE = ' + ae + '<br>' + he('¿Cuál es la longitud de EC?'), steps: [
          { show: F(ad, db) + ' = ' + F(ae, 'EC'), q: 'Por Thales: EC = ?', a: ec, hint: 'Multiplique en cruz: EC = ' + db + ' × ' + ae + ' ÷ ' + ad },
          { show: 'AC = ' + ae + ' + ' + ec, q: '¿Y cuál es la longitud del lado completo AC?', a: ae + ec, hint: 'AE más EC.' }], fin: 'EC = ' + ec + ' · AC = ' + (ae + ec) };
      }
      if (lv === 2) {
        var m, n, tt, s;
        do { m = R(2, 6); n = R(2, 7); tt = R(2, 4); s = R(1, tt); } while (m === n || gcd(m, n) !== 1 || !((m + n) * s < (m + n) * tt && Math.abs(m - n) * tt < (m + n) * s));
        var AB = m * tt, AC = n * tt, BC = (m + n) * s, BD = m * s;
        return { ex: he('En el triángulo ABC, AD es la bisectriz del ángulo A (D en BC).') + '<br>AB = ' + AB + ' , AC = ' + AC + ' , BC = ' + BC + '<br>' + he('Calcule BD y DC.'), steps: [
          { show: F(AB, AC) + ' = ' + F(m, n), q: 'La razón AB : AC en su forma más simple es ' + m + ' : ' + n + '. ¿En cuántas partes iguales se divide BC?', a: m + n, hint: m + ' + ' + n },
          { show: 'BD = ' + BC + ' · ' + F(m, m + n), q: 'BD = ?', a: BD, hint: 'BD es ' + m + ' partes de ' + (m + n) + '.' },
          { show: 'DC = ' + BC + ' − ' + BD, q: 'DC = ?', a: BC - BD, hint: 'Lo que queda de BC.' }], fin: 'BD = ' + BD + ' · DC = ' + (BC - BD) };
      }
      var c, b, e, x;
      do { c = R(2, 9); b = R(2, 9); e = R(1, 6); x = c * b / e; } while (!Number.isInteger(x) || x > 30);
      return { ex: he('DE ∥ BC en el triángulo ABC.') + '<br>AD = x , AB = x + ' + b + ' , AE = ' + c + ' , AC = ' + (c + e) + '<br>' + he('Calcule x.'), steps: [
        { show: F('x', 'x + ' + b) + ' = ' + F(c, c + e), q: 'Multiplique en cruz: x · ' + (c + e) + ' = ' + c + '(x + ' + b + '). Después de reducir términos semejantes, ¿cuántas x quedan?', a: e, hint: (c + e) + 'x − ' + c + 'x' },
        { show: e + 'x = ' + c * b, q: 'x = ?', a: x, hint: c * b + ' ÷ ' + e },
        { show: 'AB = ' + x + ' + ' + b, q: 'AB = ?', a: x + b, hint: 'Sustituya x.' }], fin: 'x = ' + x + ' · AB = ' + (x + b) };
    } });

  // ---------- חתכי חרוט ----------
  T.push({ id: 'chatchei-charut', em: '🥚', name: 'Parábola, elipse e hipérbola como lugares geométricos', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'y² = 2px', t: 'Una parábola es el conjunto de todos los puntos cuya distancia a un foco es igual a su distancia a una recta, la directriz. En esta ecuación el foco está en el punto p entre dos, cero.' },
      { m: he('Moked') + ' (' + F('p', 2) + ', 0) · ' + he('Directriz') + ' x = −' + F('p', 2), t: 'La directriz es la recta x igual a menos p entre dos. Un punto de la parábola está exactamente a x más p entre dos del foco.' },
      { m: F('x²', 'a²') + ' + ' + F('y²', 'b²') + ' = 1', t: 'Una elipse es el conjunto de todos los puntos cuya suma de distancias a dos focos es constante e igual a dos a.' },
      { m: 'c² = a² − b²', t: 'En una elipse los focos están en más o menos c sobre el eje x, y c al cuadrado es igual a a al cuadrado menos b al cuadrado.' },
      { m: F('x²', 'a²') + ' − ' + F('y²', 'b²') + ' = 1 → c² = a² + b²', t: 'En una hipérbola la diferencia de las distancias es constante, y c al cuadrado es igual a a al cuadrado más b al cuadrado.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pp = R(1, 6) * 2, x0 = R(1, 9);
        return { ex: 'y² = ' + 2 * pp + 'x<br>' + he('Halle el foco y la distancia del punto de la parábola donde x = ' + x0 + ' al foco.'), steps: [
          { show: '2p = ' + 2 * pp, q: 'p = ?', a: pp, hint: 'Compare con y² = 2px.' },
          { show: he('Moked') + ' (' + F('p', 2) + ', 0)', q: 'Coordenada x del foco:', a: pp / 2, hint: 'p dividido entre 2.' },
          { show: x0 + ' + ' + F(pp, 2), q: 'Distancia al foco (= distancia a la directriz):', a: x0 + pp / 2, hint: 'La distancia a la directriz x = −' + pp / 2 + ' es x + ' + pp / 2 + '.' }], fin: he('Moked') + ' (' + pp / 2 + ', 0) · ' + (x0 + pp / 2) };
      }
      var tr = pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [10, 6, 8], [17, 15, 8]]);
      if (lv === 2) return { ex: F('x²', tr[0] * tr[0]) + ' + ' + F('y²', tr[1] * tr[1]) + ' = 1<br>' + he('Halle los focos y la suma de las distancias desde un punto de la elipse a los focos.'), steps: [
        { show: 'a = √' + tr[0] * tr[0] + ' , b = √' + tr[1] * tr[1], q: 'a = ?', a: tr[0], hint: 'Raíz cuadrada del denominador bajo x².' },
        { show: 'c² = ' + tr[0] * tr[0] + ' − ' + tr[1] * tr[1], q: 'c = ? (los focos están en (±c, 0))', a: tr[2], hint: 'c² = a² − b²' },
        { show: '2a', q: 'Suma de las distancias a los focos:', a: 2 * tr[0], hint: 'En una elipse la suma es 2a.' }], fin: '(±' + tr[2] + ', 0) · 2a = ' + 2 * tr[0] };
      var hy = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return { ex: F('x²', hy[0] * hy[0]) + ' − ' + F('y²', hy[1] * hy[1]) + ' = 1<br>' + he('Halle los focos y la diferencia de las distancias a los focos.'), steps: [
        { show: 'c² = ' + hy[0] * hy[0] + ' + ' + hy[1] * hy[1], q: 'En una hipérbola c² = a² + b². ¿c = ?', a: hy[2], hint: '√' + (hy[0] * hy[0] + hy[1] * hy[1]) },
        { show: '|d₁ − d₂| = 2a', q: 'Diferencia de las distancias (valor absoluto):', a: 2 * hy[0], hint: 'En una hipérbola la diferencia es 2a.' }], fin: '(±' + hy[2] + ', 0) · 2a = ' + 2 * hy[0] };
    } });

  // ---------- נוסחת ברנולי ----------
  T.push({ id: 'bernoulli', em: '🎯', name: 'Fórmula de Bernoulli: probabilidad de éxitos en ensayos repetidos', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'P(k) = ' + '<sub>n</sub>C<sub>k</sub> · p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'Cuando el mismo experimento se repite n veces, y la probabilidad de éxito en cada una es p, la fórmula de Bernoulli da la probabilidad de exactamente k éxitos.' },
      { m: '<sub>5</sub>C<sub>2</sub> = 10', t: 'La primera parte cuenta de cuántos órdenes pueden darse los éxitos. Por ejemplo, dos éxitos de cinco: diez opciones.' },
      { m: 'p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'La segunda parte es la probabilidad de un solo orden: k éxitos y n menos k fracasos.' },
      { m: '10 · 0.5² · 0.5³ = <b class="ok">0.3125</b>', t: 'Ejemplo: al lanzar una moneda cinco veces, la probabilidad de exactamente dos caras es diez veces un medio elevado a la quinta, cero punto tres uno dos cinco.' }
    ],
    gen: function (lv) {
      var n, k, pp, C, P;
      do { n = lv === 1 ? R(3, 5) : R(4, 7); k = R(1, n - 1); pp = lv === 1 ? 0.5 : pick([0.2, 0.3, 0.4, 0.6, 0.25]); C = comb(n, k); P = C * Math.pow(pp, k) * Math.pow(1 - pp, n - k); } while (P < 0.01);
      var st = [
        { show: '<sub>' + n + '</sub>C<sub>' + k + '</sub>', q: '¿En cuántos órdenes se pueden obtener ' + k + ' éxitos de ' + n + '?', a: C, hint: n + '! ÷ (' + k + '! · ' + (n - k) + '!)' },
        { show: C + ' · ' + pp + '<sup>' + k + '</sup> · ' + r3(1 - pp) + '<sup>' + (n - k) + '</sup>', q: 'Probabilidad (redondeada a 3 decimales):', a: Math.round(P * 1000) / 1000, tol: 0.0011, hint: 'Use la calculadora: ' + C + ' × ' + pp + '^' + k + ' × ' + r3(1 - pp) + '^' + (n - k) }];
      if (lv === 3) st.push({ show: '1 − ' + r3(Math.pow(1 - pp, n)), q: '¿Y cuál es la probabilidad de al menos un éxito? (3 dígitos)', a: Math.round((1 - Math.pow(1 - pp, n)) * 1000) / 1000, tol: 0.0011, hint: 'El complemento de "ningún éxito": 1 − ' + r3(1 - pp) + '^' + n });
      return { ex: he(lv === 1 ? 'Se lanza una moneda ' + n + ' veces (éxito = cara). ¿Cuál es la probabilidad de obtener cara exactamente ' + k + ' veces?' : 'Un experimento se repite ' + n + ' veces, y su probabilidad de éxito es ' + pp + '. ¿Cuál es la probabilidad de exactamente ' + k + ' éxitos?'), steps: st, fin: 'P = ' + r3(P) };
    } });

  // ---------- תכנון לינארי ----------
  T.push({ id: 'tichnun-lineari', em: '🏭', name: 'Programación lineal: ganancia máxima', grade: '', bg: 1, q: ['35372'],
    lesson: [
      { m: 'x + y ≤ 10 · 2x + y ≤ 14', t: 'En programación lineal hay restricciones, como cuántas horas de trabajo o cuánto material está disponible. Cada restricción es una desigualdad.' },
      { m: he('Región factible'), t: 'Todos los puntos que cumplen todas las restricciones forman una región en el plano, un polígono.' },
      { m: 'P = 30x + 20y', t: 'La ganancia es una expresión lineal, y queremos hallar dónde es mayor.' },
      { m: he('Revisión de los vértices'), t: 'La regla: la ganancia máxima siempre se alcanza en uno de los vértices de la región. Calcule la ganancia en cada vértice y elija la mayor.' },
      { m: '(4, 6) → 30·4 + 20·6 = <b class="ok">240</b>', t: 'Por ejemplo, en el vértice cuatro, seis: treinta por cuatro más veinte por seis, doscientos cuarenta.' }
    ],
    gen: function (lv) {
      var x0 = R(2, 8), y0 = R(2, 8), a1 = 1, b1 = 1, a2 = R(2, 3), b2 = 1, c1 = x0 + y0, c2 = a2 * x0 + y0;
      var px = R(2, 9) * 10, py = R(1, 8) * 10, V = [[0, 0], [c2 / a2, 0], [x0, y0], [0, c1]];
      if (lv === 1) {
        var vx = [[0, c1], [x0, y0]], v1 = vx[0];
        return { ex: he('Ganancia:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he('Vértices de la región:') + ' (0, ' + c1 + ') , (' + x0 + ', ' + y0 + ')', steps: [
          { show: px + '·0 + ' + py + '·' + c1, q: 'Ganancia en el vértice (0, ' + c1 + '):', a: py * c1, hint: 'Sustituya x e y.' },
          { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Ganancia en el vértice (' + x0 + ', ' + y0 + '):', a: px * x0 + py * y0, hint: 'Sustituya x e y.' },
          { show: 'max', q: '¿Cuál es la ganancia máxima de las dos?', a: Math.max(py * c1, px * x0 + py * y0), hint: 'Elija la mayor.' }], fin: 'P = ' + Math.max(py * c1, px * x0 + py * y0) };
      }
      var st = [
        { show: 'x + y = ' + c1 + ' , ' + a2 + 'x + y = ' + c2, q: 'Reste las ecuaciones. ¿x = ?', a: x0, hint: '(' + a2 + 'x + y) − (x + y) = ' + c2 + ' − ' + c1 },
        { show: 'y = ' + c1 + ' − ' + x0, q: 'y = ?', a: y0, hint: 'Sustituya x en la primera ecuación.' },
        { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Ganancia en este vértice:', a: px * x0 + py * y0, hint: 'Sustituya en la expresión de la ganancia.' }];
      var vals = V.map(function (v) { return px * v[0] + py * v[1]; }), best = Math.max.apply(null, vals);
      if (lv === 3) st.push({ show: he('Vértices:') + ' (0,0) , (' + r2(c2 / a2) + ', 0) , (' + x0 + ', ' + y0 + ') , (0, ' + c1 + ')', q: 'Revise todos los vértices. ¿Cuál es la ganancia máxima?', a: Math.round(best * 100) / 100, hint: 'Calcule P en cada vértice y elija el mayor.' });
      return { ex: he('Restricciones:') + ' x + y ≤ ' + c1 + ' , ' + a2 + 'x + y ≤ ' + c2 + ' , x, y ≥ 0<br>' + he('Ganancia:') + ' P = ' + px + 'x + ' + py + 'y<br>' + he(lv === 2 ? 'Halle el vértice donde se cruzan las dos restricciones y la ganancia allí.' : 'Halle la ganancia máxima.'), steps: st, fin: lv === 3 ? 'P max = ' + Math.round(best * 100) / 100 : '(' + x0 + ', ' + y0 + ') · P = ' + (px * x0 + py * y0) };
    } });

  // ---------- אי שוויון ריבועי ----------
  T.push({ id: 'i-shivyon-ribui', em: '🌗', name: 'Desigualdad cuadrática', grade: '9.º grado y bagrut', q: ['35471', '35571'],
    lesson: [
      { m: 'x² − 5x + 6 < 0', t: 'Una desigualdad cuadrática pregunta cuándo la parábola está debajo del eje x, o por encima de él.' },
      { m: 'x² − 5x + 6 = 0 → x = 2 , x = 3', t: 'Primero halle dónde la parábola corta al eje x: resuelva la ecuación. Aquí, dos y tres.' },
      { m: '∪ → ' + he('Negativa entre las raíces'), t: 'El coeficiente de x al cuadrado es positivo, así que la parábola sonríe. Está debajo del eje solo entre las dos raíces.' },
      { m: '2 < x < 3', t: 'Entonces la solución es: x entre dos y tres. Si dijera mayor que cero, la solución estaría fuera de las raíces: x menor que dos o mayor que tres.' }
    ],
    gen: function (lv) {
      var r1 = R(-6, 4), r2 = r1 + R(2, 7), neg = lv === 3 && Math.random() < 0.6, less = Math.random() < 0.5;
      var b = -(r1 + r2), c = r1 * r2, a = neg ? -1 : 1;
      var exp = quad(a, a * b, a * c).replace(' = 0', '') + (less ? ' < 0' : ' > 0');
      var between = (a > 0) === less, cnt = r2 - r1 - 1;
      var st = [
        { show: quad(a, a * b, a * c), q: 'La raíz menor de la ecuación:', a: r1, hint: 'Factorización o fórmula cuadrática.' },
        { show: 'x₁ = ' + num(r1) + ' , x₂ = ?', q: 'La raíz mayor:', a: r2, hint: 'La segunda raíz.' }];
      if (lv >= 2) st.push({ show: (between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' ' + he('o') + ' x > ' + num(r2)), q: between ? 'La solución está entre las raíces. ¿Cuántos enteros cumplen la desigualdad?' : 'La solución está fuera de las raíces. ¿Cuántos enteros no la cumplen (incluyendo las raíces)?', a: between ? cnt : cnt + 2, hint: between ? 'Cuente los enteros entre ' + num(r1) + ' Para ' + num(r2) + ', excluyendo las raíces.' : 'Los enteros desde ' + num(r1) + ' a ' + num(r2) + ', inclusive.' });
      return { ex: exp, steps: st, fin: between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' , x > ' + num(r2) };
    } });

  // ---------- סבב 4: נושאי בגרות ----------
  var BG = 'Bagrut · 3–4 unidades';
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  var DEG = Math.PI / 180;
  var TRI2 = '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M20 140 L200 140 L200 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M184 140 v-16 h16" fill="none" stroke="#dcb769" stroke-width="2"/><path d="M52 140 A32 32 0 0 0 48 123" fill="none" stroke="#ecca83" stroke-width="2"/><text x="58" y="134" fill="#ecca83" font-size="15">α</text><text x="205" y="90" fill="#7fd1a8" font-size="13">' + 'Opuesto' + '</text><text x="96" y="156" fill="#86c5e6" font-size="13">' + 'Adyacente' + '</text><text x="88" y="76" fill="#dcb769" font-size="13">' + 'Hipotenusa' + '</text></svg>';

  T.push({ id: 'sidra', em: '🪜', name: 'Progresión aritmética', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 7, 11, 15, ...', t: 'Una sucesión aritmética es una lista de números a la que se le suma el mismo número en cada paso. Aquí sumamos cuatro en cada paso.' },
      { m: 'a₁ = 3 &nbsp; d = ' + M('4'), t: 'El primer término se llama a uno. El número que se suma se llama d, la diferencia común.' },
      { m: 'a<sub>n</sub> = a₁ + ' + M('(n − 1)') + '·d', t: 'Para llegar al término número n, se suma la diferencia n menos uno veces. Esto es porque del primer término al segundo hay un paso, al tercero dos pasos, y así sucesivamente.' },
      { m: 'a₁₀ = 3 + 9·4 = <b class="ok">39</b>', t: 'El décimo término: tres más nueve pasos de cuatro, treinta y nueve.' },
      { m: '1 + 2 + ... + 100<br>(1 + 100) × 50 = <b class="ok">5050</b>', t: 'La suma: sume el primero y el último, ciento uno. Hay cincuenta de estos pares. Así que la suma es cinco mil cincuenta.' },
      { m: 'S<sub>n</sub> = ' + F('n·(a₁ + a<sub>n</sub>)', '2'), t: 'Y esta es la fórmula: la cantidad de términos por el primero más el último, dividido entre dos.' }
    ],
    gen: function (lv) {
      var a1 = R(-10, 20), d = nz(-6, 9), n = R(6, 30), an = a1 + (n - 1) * d;
      if (lv === 1) return { ex: he('Sucesión aritmética:') + ' a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M('(' + n + ' − 1)') + '·' + p(d), q: '¿Cuántos pasos desde el primer término? ' + n + ' − 1 = ?', a: n - 1, hint: 'El número del término menos uno.' },
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M((n - 1) + '·' + p(d)), q: (n - 1) + ' × ' + p(d) + ' = ?', a: (n - 1) * d, hint: 'Multiplicación.' },
        { show: 'a<sub>' + n + '</sub> = ' + M(num(a1) + ' + ' + p((n - 1) * d)), q: 'a' + n + ' = ?', a: an, hint: 'Sume el primer término.' }], fin: 'a<sub>' + n + '</sub> = ' + num(an) };
      if (lv === 2) return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + n + '</sub> = ' + num(an) + '<br>' + he('¿Cuál es la diferencia d?'), steps: [
        { show: M(num(an) + ' − ' + p(a1)) + ' = (' + n + ' − 1)·d', q: '¿Cuánto creció la sucesión en total? ' + num(an) + ' − ' + p(a1) + ' = ?', a: an - a1, hint: 'El último término menos el primero.' },
        { show: num(an - a1) + ' = ' + M('(' + n + ' − 1)') + '·d', q: '¿Cuántos pasos? ' + n + ' − 1 = ?', a: n - 1, hint: 'El número del término menos uno.' },
        { show: 'd = ' + F(num(an - a1), n - 1), q: 'd = ?', a: d, hint: 'Divida el crecimiento entre la cantidad de pasos.' }], fin: 'd = ' + num(d) };
      return { ex: 'a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>' + he('¿Cuál es la suma de los primeros ' + n + ' términos?'), steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + (n - 1) + '·' + p(d), q: 'Primero el último término: a' + n + ' = ?', a: an, hint: num(a1) + ' + ' + (n - 1) + ' × ' + p(d) },
        { show: 'S = ' + F(n + '·(' + M(num(a1) + ' + ' + p(an)) + ')', 2), q: 'El primero más el último: ' + num(a1) + ' + ' + p(an) + ' = ?', a: a1 + an, hint: 'Suma.' },
        { show: 'S = ' + F(M(n + '·' + p(a1 + an)), 2), q: n + ' × ' + p(a1 + an) + ' = ?', a: n * (a1 + an), hint: 'Multiplicación.' },
        { show: 'S = ' + F(num(n * (a1 + an)), 2), q: 'Dividido entre dos. S = ?', a: n * (a1 + an) / 2, hint: 'División entre dos.' }], fin: 'S = ' + num(n * (a1 + an) / 2) };
    } });

  T.push({ id: 'merchak', em: '📍', name: 'Distancia entre puntos y punto medio de un segmento', grade: '', bg: 1, q: ['35372', '35471', '35571', '35572'],
    lesson: [
      { m: 'A(1, 2) &nbsp; B(7, 10)', t: 'Dos puntos en el plano de coordenadas. Aprenderemos a hallar el punto a mitad de camino entre ellos y la distancia entre ellos.' },
      { m: he('Punto medio:') + ' x = ' + F('1 + 7', 2) + ' = 4 &nbsp; y = ' + F('2 + 10', 2) + ' = 6', t: 'El punto medio de un segmento es el promedio: sume los valores de x y divida entre dos, luego sume los valores de y y divida entre dos. El punto medio es cuatro, seis.' },
      { m: 'Δx = 7 − 1 = 6 &nbsp; Δy = 10 − 2 = 8', t: 'Para la distancia, calcule cuánto se desplaza a la derecha, seis, y cuánto sube, ocho.' },
      { m: 'd = √(6² + 8²) = √100 = <b class="ok">10</b>', t: 'Estos son los dos catetos de un triángulo rectángulo, y la distancia es la hipotenusa. Por Pitágoras: seis al cuadrado más ocho al cuadrado, cien. La raíz cuadrada: diez.' },
      { m: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', t: 'Esta es la fórmula de la distancia. En realidad es el teorema de Pitágoras disfrazado.' }
    ],
    gen: function (lv) {
      var x1 = R(-8, 8), y1 = R(-8, 8);
      if (lv === 1) {
        var x2 = x1 + 2 * nz(-6, 6), y2 = y1 + 2 * nz(-6, 6), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(x2) + ', ' + num(y2) + ')<br>' + he('¿Cuál es el punto medio del segmento?'), steps: [
          { show: 'x = ' + F(M(num(x1) + ' + ' + p(x2)), 2), q: '¿La x del punto medio = ?', a: mx, hint: '(' + num(x1) + ' + ' + p(x2) + ') ÷ 2' },
          { show: 'y = ' + F(M(num(y1) + ' + ' + p(y2)), 2), q: '¿La y del punto medio = ?', a: my, hint: '(' + num(y1) + ' + ' + p(y2) + ') ÷ 2' }], fin: 'M(' + num(mx) + ', ' + num(my) + ')' };
      }
      var dx, dy;
      if (lv === 2) { var t = pick(TRIPLES); dx = t[0]; dy = t[1]; if (Math.random() < .5) { dx = t[1]; dy = t[0]; } }
      else { do { dx = R(1, 9); dy = R(1, 9); } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy))); }
      if (Math.random() < .5) dx = -dx; if (Math.random() < .5) dy = -dy;
      var X2 = x1 + dx, Y2 = y1 + dy, D = Math.sqrt(dx * dx + dy * dy);
      return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(X2) + ', ' + num(Y2) + ')<br>' + he('¿Cuál es la distancia AB?' + (lv === 3 ? ' (un dígito después del punto decimal)' : '')), steps: [
        { show: 'Δx = ' + M(num(X2) + ' − ' + p(x1)), q: 'Δx = ?', a: dx, hint: 'x de B menos x de A.' },
        { show: 'Δy = ' + M(num(Y2) + ' − ' + p(y1)), q: 'Δy = ?', a: dy, hint: 'y de B menos y de A.' },
        { show: 'd² = ' + M(p(dx) + '² + ' + p(dy) + '²'), q: p(dx) + '² + ' + p(dy) + '² = ?', a: dx * dx + dy * dy, hint: 'El cuadrado de un número negativo resulta positivo.' },
        { show: 'd = √' + (dx * dx + dy * dy), q: 'd = ?' + (lv === 3 ? ' (redondeada)' : ''), a: lv === 3 ? r1(D) : D, tol: lv === 3 ? 0.051 : 1e-6, hint: lv === 3 ? 'En la calculadora: √' + (dx * dx + dy * dy) : '¿Qué número elevado al cuadrado da ' + (dx * dx + dy * dy) + '?' }], fin: 'AB ' + (lv === 3 ? '≈ ' + r1(D) : '= ' + D) };
    } });

  T.push({ id: 'parabola', em: '🌈', name: 'Función cuadrática: vértice y cortes con los ejes', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: 'y = x² − 4x + 3', t: 'La gráfica de una función cuadrática se llama parábola. Su punto más bajo o más alto se llama vértice.' },
      { m: 'a > 0 → ' + he('Mínimo') + ' ∪ &nbsp; a < 0 → ' + he('Máximo') + ' ∩', t: 'Si a es positivo, la parábola sonríe, y el vértice es un punto mínimo. Si a es negativo, frunce el ceño, y el vértice es un máximo.' },
      { m: 'x<sub>v</sub> = ' + F('−b', '2a') + ' = ' + F('4', '2') + ' = ' + M('2'), t: 'La x del vértice: menos b entre dos a. Aquí b es menos cuatro, así que menos b es cuatro, entre dos, dos.' },
      { m: 'y<sub>v</sub> = 2² − 4·2 + 3 = <b class="ok">−1</b>', t: 'La y del vértice: sustituya dos en la función. Cuatro menos ocho más tres, menos uno. El vértice es dos, menos uno.' },
      { m: he('Ordenada al origen:') + ' (0, ' + M('3') + ')', t: 'La ordenada al origen es donde x es cero. Solo queda c, tres.' },
      { m: he('Cortes con el eje x:') + ' x² − 4x + 3 = 0 → x = 1, 3', t: 'Y los cortes con el eje x son donde y es cero, así que resolvemos una ecuación cuadrática. Uno y tres. Observe que el vértice, dos, está exactamente a mitad de camino entre ellos.' }
    ],
    gen: function (lv) {
      var a = lv === 1 ? 1 : pick([2, -1, 3, -2]), xv = nz(-5, 5), c = R(-9, 9), b = -2 * a * xv, yv = a * xv * xv + b * xv + c;
      var eq = 'y = ' + quad(a, b, c).replace(' = 0', '');
      if (lv < 3) {
        var st = [
          { show: 'x<sub>v</sub> = ' + F(M(num(-b)), '2·' + p(a)), q: '¿Cuánto es menos b?', a: -b, hint: 'b es ' + num(b) + '. Cambie el signo.' },
          { show: 'x<sub>v</sub> = ' + F(num(-b), M(num(2 * a))), q: '¿La x del vértice = ?', a: xv, hint: num(-b) + ' ÷ ' + p(2 * a) },
          { show: 'y<sub>v</sub> = ' + num(a) + '·' + p(xv) + '² + ' + p(b) + '·' + p(xv) + ' + ' + p(c), q: 'Sustituya. ¿La y del vértice = ?', a: yv, hint: 'Primero el cuadrado: ' + p(xv) + '² = ' + xv * xv + '.' }];
        if (lv === 2) st.push({ show: eq + ' , x = 0', q: '¿Y cuál es la y de la ordenada al origen?', a: c, hint: 'Sustituya x = 0. Solo queda c.' });
        return { ex: eq + '<br>' + he('¿Cuál es el vértice?' + (lv === 2 ? ' ¿Y en qué punto la parábola corta el eje y?' : '')), steps: st, fin: '(' + num(xv) + ', ' + num(yv) + ')' + (lv === 2 ? ' · (0, ' + num(c) + ')' : '') };
      }
      var r = nz(-7, 7), s; do { s = r + 2 * nz(-4, 4); } while (s === 0 || Math.abs(s) > 9);
      var B = -(r + s), C = r * s, big = Math.max(r, s), small = Math.min(r, s), mid = (r + s) / 2;
      return { ex: 'y = ' + quad(1, B, C).replace(' = 0', '') + '<br>' + he('¿Dónde corta la parábola el eje x, y cuál es la x del vértice?'), steps: [
        { show: quad(1, B, C), q: 'Resuelva la ecuación. ¿Cuál es la solución mayor?', a: big, hint: 'La fórmula cuadrática, o dos números cuya suma es ' + num(-B) + ' y cuyo producto es ' + num(C) + '.' },
        { show: quad(1, B, C), q: '¿Y cuál es la solución menor?', a: small, hint: 'La segunda solución de la misma ecuación.' },
        { show: 'x<sub>v</sub> = ' + F(M(num(big) + ' + ' + p(small)), 2), q: 'El vértice está a mitad de camino entre las dos intersecciones. ¿x del vértice = ?', a: mid, hint: 'El promedio de las dos soluciones.' }], fin: 'x = ' + num(small) + ', ' + num(big) + ' · x<sub>v</sub> = ' + num(mid) };
    } });

  T.push({ id: 'trigo', em: '📏', name: 'Trigonometría en un triángulo rectángulo', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: TRI2, t: 'En un triángulo rectángulo elegimos un ángulo y lo llamamos alfa. El lado opuesto a él se llama cateto opuesto, el lado junto a él se llama cateto adyacente, y el más largo es la hipotenusa.' },
      { m: 'sin α = ' + F(he('Opuesto'), he('Hipotenusa')) + ' &nbsp; cos α = ' + F(he('Adyacente'), he('Hipotenusa')) + ' &nbsp; tan α = ' + F(he('Opuesto'), he('Adyacente')), t: 'Tres razones: el seno es cateto opuesto sobre hipotenusa. El coseno es cateto adyacente sobre hipotenusa. La tangente es cateto opuesto sobre cateto adyacente.' },
      { m: he('Opuesto 3, adyacente 4, hipotenusa 5') + '<br>sin α = ' + F(3, 5) + ' = <b class="ok">0.6</b>', t: 'En un triángulo con lados tres, cuatro y cinco, si el tres está frente al ángulo, entonces el seno de alfa es tres quintos, cero coma seis.' },
      { m: he('Hipotenusa 10, ángulo 30°, opuesto = ?') + '<br>x = 10 · sin 30° = 10 · 0.5 = <b class="ok">5</b>', t: 'Para hallar un lado: si conoce el ángulo y la hipotenusa, el cateto opuesto es igual a la hipotenusa por el seno del ángulo. El seno de treinta grados es un medio, así que da cinco.' },
      { m: 'tan α = ' + F(3, 4) + ' = 0.75 → α = tan⁻¹(0.75) ≈ <b class="ok">36.9°</b>', t: 'Y para hallar un ángulo: calcule la razón y luego presione la función inversa en la calculadora, Shift y tangente. Obtiene unos treinta y seis coma nueve grados.' },
      { m: he('Calculadora en modo grados: DEG'), t: 'Importante: la calculadora debe estar en modo grados, DEG. De lo contrario obtendrá resultados distintos.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), o = t[0], ad = t[1], h = t[2]; if (Math.random() < .5) { o = t[1]; ad = t[0]; }
        var f = pick(['sin', 'cos', 'tan']), nn = f === 'cos' ? ad : o, dd = f === 'tan' ? ad : h;
        return { ex: he('En un triángulo rectángulo: el cateto opuesto al ángulo α es ' + o + ', el cateto adyacente ' + ad + ', la hipotenusa ' + h + '.') + '<br>' + f + ' α = ?', steps: [
          { show: f + ' α = ' + F(he(f === 'cos' ? 'Adyacente' : 'Opuesto'), he(f === 'tan' ? 'Adyacente' : 'Hipotenusa')), q: '¿Qué va arriba en la fracción? (longitud del lado)', a: nn, hint: f === 'cos' ? 'Para el coseno, el cateto adyacente va arriba.' : 'En el ' + (f === 'sin' ? 'Seno' : 'Tangente') + ' el cateto opuesto va arriba.' },
          { show: f + ' α = ' + F(nn, he(f === 'tan' ? 'Adyacente' : 'Hipotenusa')), q: '¿Y qué va abajo?', a: dd, hint: f === 'tan' ? 'Para la tangente, el cateto adyacente va abajo.' : 'La hipotenusa va abajo.' },
          { show: f + ' α = ' + F(nn, dd), q: f + ' α = ? (fracción o decimal)', a: nn / dd, hint: 'Divida, o deje la fracción como está.' }], fin: f + ' α = ' + fracVal(nn, dd) };
      }
      if (lv === 2) {
        var ang = R(20, 70), hyp = R(5, 30), kind = pick(['sin', 'cos']), sv = r3(kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG)), side = hyp * (kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG));
        return { ex: he('Hipotenusa ' + hyp + ', ángulo α = ' + ang + '°. ¿Cuál es la longitud del lado ' + (kind === 'sin' ? 'opuesto' : 'adyacente') + '?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
          { show: kind + ' ' + ang + '° = ' + F('x', hyp), q: 'En la calculadora: ' + kind + ' ' + ang + '° ≈ ? (3 dígitos después del punto decimal)', a: sv, tol: 0.0015, hint: 'La calculadora está en modo grados (DEG). Presione ' + kind + ' y luego ' + ang + '.' },
          { show: 'x = ' + hyp + ' · ' + kind + ' ' + ang + '°', q: 'x = ' + hyp + ' × ' + sv + ' ≈ ?', a: r1(side), tol: 0.11, hint: 'Multiplique la hipotenusa por el resultado y redondee a un decimal.' }], fin: 'x ≈ ' + r1(side) };
      }
      var op = R(2, 12), adj = R(2, 12), ratio = op / adj, angle = Math.atan(ratio) / DEG;
      return { ex: he('Catetos: opuesto a α ' + op + ', adyacente a α ' + adj + '. ¿Cuál es la medida del ángulo α?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
        { show: 'tan α = ' + F(op, adj), q: 'tan α = ? (decimal, 3 dígitos)', a: r3(ratio), tol: 0.0015, hint: op + ' ÷ ' + adj },
        { show: 'α = tan⁻¹(' + r3(ratio) + ')', q: 'α ≈ ? (grados)', a: r1(angle), tol: 0.15, hint: 'En la calculadora: Shift, luego tan, luego el número.' }], fin: 'α ≈ ' + r1(angle) + '°' };
    } });

  T.push({ id: 'gdila', em: '💰', name: 'Crecimiento y decrecimiento (interés)', grade: '', bg: 1, q: ['35371', '35472', '35572'],
    lesson: [
      { m: '1000 ₪, +10% ' + he('Por año'), t: 'En el banco hay mil shekels, y crecen diez por ciento cada año. ¿Cuánto habrá después de tres años?' },
      { m: '1000 × ' + M('1.1') + ' = 1100', t: 'Sumar diez por ciento es lo mismo que multiplicar por uno coma uno. El cien por ciento que tenía, más diez más. Después de un año: mil cien.' },
      { m: '1000 × 1.1 × 1.1 × 1.1 = 1000 × 1.1³ = <b class="ok">1331</b>', t: 'Y cada año vuelve a multiplicar, porque el porcentaje se calcula sobre la nueva cantidad. Después de tres años: mil por uno coma uno elevado a la tercera, mil trescientos treinta y uno.' },
      { m: 'M = M₀ · q<sup>t</sup>', t: 'Esta es la fórmula: la cantidad inicial, por q elevado al número de años. q es el multiplicador.' },
      { m: he('Crecimiento') + ' p% → q = 1 + ' + F('p', 100) + '<br>' + he('Decrecimiento') + ' p% → q = 1 − ' + F('p', 100), t: 'En el crecimiento, q es mayor que uno: uno más el porcentaje. En el decrecimiento, como un auto que pierde valor, q es menor que uno: uno menos el porcentaje.' }
    ],
    gen: function (lv) {
      var M0 = pick([100, 200, 500, 1000, 2000, 5000, 10000]), pc = lv === 3 ? pick([10, 15, 20, 25]) : pick([5, 10, 20, 50]), dec = lv === 3, t = lv === 1 ? 1 : R(2, 3);
      var q = dec ? 1 - pc / 100 : 1 + pc / 100, qt = Math.pow(q, t), res = M0 * qt;
      var st = [{ show: 'q = 1 ' + (dec ? '−' : '+') + ' ' + F(pc, 100), q: '¿Cuál es el multiplicador q?', a: r2(q), hint: dec ? 'Uno menos ' + pc / 100 : 'Uno más ' + pc / 100 }];
      if (t > 1) st.push({ show: 'q<sup>' + t + '</sup> = ' + r2(q) + '<sup>' + t + '</sup>', q: r2(q) + ' elevado a ' + t + ' = ?', a: r3(qt), tol: 0.0015, hint: 'Multiplique ' + r2(q) + ' por sí mismo ' + t + ' veces. Puede usar la calculadora.' });
      st.push({ show: 'M = ' + M0 + ' · ' + (t > 1 ? r3(qt) : r2(q)), q: '¿Cuánto habrá al final? (hasta 2 dígitos después del punto decimal)', a: r2(res), tol: M0 * 0.0006 + 0.011, hint: M0 + ' × ' + (t > 1 ? r3(qt) : r2(q)) });
      return { ex: he((dec ? 'Un auto que vale ' + M0 + ' ₪ pierde ' + pc + '% de su valor cada año. ¿Cuánto valdrá' : 'Una suma de ' + M0 + ' ₪ crece ' + pc + '% cada año. ¿Cuánto habrá') + ' después de ' + (t === 1 ? 'Un año' : t + ' años') + '?'), steps: st, fin: r2(res) + ' ₪' };
    } });

  T.push({ id: 'stiya', em: '📉', name: 'Mediana, moda y desviación estándar', grade: '', bg: 1, q: ['35172', '35371', '35471'],
    lesson: [
      { m: '7, 3, 9, 3, 8', t: 'Cinco calificaciones. Aprenderemos tres medidas: mediana, moda y desviación estándar.' },
      { m: '3, 3, ' + M('7') + ', 8, 9', t: 'Mediana: ordene de menor a mayor y tome el valor del medio. Aquí es siete. Si hay una cantidad par de valores, tome el promedio de los dos del medio.' },
      { m: he('Moda') + ' = ' + M('3'), t: 'Moda: el valor que más se repite. El tres aparece dos veces, así que es la moda.' },
      { m: he('Media 6') + '<br>(−3)², (−3)², 1², 2², 3² → 9 + 9 + 1 + 4 + 9 = 32', t: 'La desviación estándar mide qué tan dispersos están los valores alrededor de la media. Primero la media, seis. Luego, para cada valor: qué tan lejos está de la media, al cuadrado. Súmelos: treinta y dos.' },
      { m: 'σ = √(32 ÷ 5) = √6.4 ≈ <b class="ok">2.53</b>', t: 'Divida por la cantidad de valores y tome la raíz cuadrada. La desviación estándar es aproximadamente dos coma cincuenta y tres. Un número pequeño significa que todos están cerca de la media.' }
    ],
    gen: function (lv) {
      var i, arr = [];
      if (lv < 3) {
        var n = lv === 1 ? pick([5, 7]) : pick([4, 6]);
        for (i = 0; i < n; i++) arr.push(R(50, 100));
        var srt = arr.slice().sort(function (x, y) { return x - y; });
        if (lv === 1) {
          var mid = (n + 1) / 2;
          return { ex: he('Calificaciones: ' + arr.join(', ') + '. ¿Cuál es la mediana?'), steps: [
            { show: srt.join(', '), q: 'Ordene de menor a mayor. ¿Cuál es el valor más pequeño?', a: srt[0], hint: 'Busque el número más pequeño.' },
            { show: srt.join(', '), q: 'Hay ' + n + ' valores. ¿En qué posición está el del medio?', a: mid, hint: '(' + n + ' + 1) ÷ 2' },
            { show: srt.map(function (v, k) { return k === mid - 1 ? M(v) : v; }).join(', '), q: '¿Cuál es la mediana?', a: srt[mid - 1], hint: 'El valor en la posición ' + mid + ' de la lista ordenada.' }], fin: he('Mediana ' + srt[mid - 1]) };
        }
        var m1 = srt[n / 2 - 1], m2 = srt[n / 2];
        return { ex: he('Calificaciones: ' + arr.join(', ') + '. ¿Cuál es la mediana?'), steps: [
          { show: srt.map(function (v, k) { return k === n / 2 - 1 ? M(v) : v; }).join(', '), q: 'La cantidad de valores es par, así que hay dos valores del medio. ¿Cuál es el primero de ellos?', a: m1, hint: 'El valor en la posición ' + n / 2 + ' de la lista ordenada.' },
          { show: srt.map(function (v, k) { return k === n / 2 ? M(v) : v; }).join(', '), q: '¿Y el segundo?', a: m2, hint: 'El valor en la posición ' + (n / 2 + 1) + '.' },
          { show: F(m1 + ' + ' + m2, 2), q: 'La mediana es su promedio. ¿Cuánto es?', a: (m1 + m2) / 2, hint: 'Súmelos y divida entre dos.' }], fin: he('Mediana ' + (m1 + m2) / 2) };
      }
      var mu = R(5, 15), devs = pick([[-2, 0, 2], [-3, 1, 2], [-1, -1, 2], [-4, 1, 3], [-2, -1, 3], [-3, -1, 1, 3], [-2, -2, 1, 3], [-4, 0, 1, 3], [-1, -1, 1, 1]]);
      arr = devs.map(function (dv) { return mu + dv; }).sort(function () { return Math.random() - .5; });
      var ss = devs.reduce(function (s0, dv) { return s0 + dv * dv; }, 0), N = arr.length, sd = Math.sqrt(ss / N);
      return { ex: he('Datos: ' + arr.join(', ') + '. ¿Cuál es la desviación estándar? (2 dígitos después del punto decimal)'), steps: [
        { show: F(arr.join(' + '), N), q: 'Primero la media. ¿Cuánto es?', a: mu, hint: 'Sume todo y divida entre ' + N + '.' },
        { show: arr.map(function (v) { return '(' + v + ' − ' + mu + ')²'; }).join(' + '), q: 'Sume las distancias al cuadrado desde la media. ¿Cuánto obtiene?', a: ss, hint: arr.map(function (v) { return p(v - mu) + '² = ' + (v - mu) * (v - mu); }).join(', ') },
        { show: F(ss, N), q: 'Divida entre la cantidad de valores (' + N + '). ¿Cuánto da? (Esta es la varianza)', a: r3(ss / N), tol: 0.006, hint: ss + ' ÷ ' + N },
        { show: 'σ = √' + r3(ss / N), q: 'Tome la raíz cuadrada. σ ≈ ?', a: r2(sd), tol: 0.011, hint: 'En la calculadora: √' + r3(ss / N) }], fin: 'σ ≈ ' + r2(sd) };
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

  T.push({ id: 'nigzeret', em: '🧭', name: 'Derivada de un polinomio', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'La derivada mide qué tan empinada es la gráfica en cada punto: la pendiente de la gráfica allí. Si la derivada es positiva, la gráfica sube. Si es negativa, baja.' },
      { m: '(x<sup>' + M('n') + '</sup>)′ = ' + M('n') + '·x<sup>n − 1</sup>', t: 'La regla principal: el exponente baja y multiplica, y el exponente mismo disminuye en uno.' },
      { m: '(x³)′ = 3x² &nbsp; (5x²)′ = 10x &nbsp; (7x)′ = 7 &nbsp; (4)′ = 0', t: 'x al cubo da tres x al cuadrado. Cinco x al cuadrado da diez x. Siete x da siete. Y un número solo da cero, porque una recta horizontal no sube ni baja.' },
      { m: 'f(x) = 3x² + 5x − 7<br>f′(x) = <b class="ok">6x + 5</b>', t: 'En un polinomio se deriva cada término por separado. Tres x al cuadrado da seis x, cinco x da cinco, y menos siete desaparece.' },
      { m: 'f′(2) = 6·2 + 5 = <b class="ok">17</b>', t: 'Y si quiere la pendiente en un punto específico, sustituya ese valor en la derivada. En el punto donde x es dos, la pendiente es diecisiete.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-9, 9), n = R(2, 6);
        return { ex: 'f(x) = ' + poly([a].concat(new Array(n).fill(0))) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([a].concat(new Array(n).fill(0))) + ')′ = ' + M(n + '·' + p(a)) + 'x<sup>' + (n - 1) + '</sup>', q: 'El exponente baja y multiplica. ¿Cuál es el nuevo coeficiente?', a: a * n, hint: n + ' × ' + p(a) },
          { show: num(a * n) + 'x<sup>' + M(n + ' − 1') + '</sup>', q: '¿Y cuál es el nuevo exponente?', a: n - 1, hint: 'El exponente disminuye en uno.' }], fin: "f′(x) = " + poly([a * n].concat(new Array(n - 1).fill(0))) };
      }
      if (lv === 2) {
        var A = nz(-6, 6), B = nz(-9, 9), C = R(-9, 9);
        return { ex: 'f(x) = ' + poly([A, B, C]) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([A, 0, 0]) + ')′', q: 'Derivada de ' + poly([A, 0, 0]) + ': ¿cuál es el coeficiente de x?', a: 2 * A, hint: '2 × ' + p(A) },
          { show: '(' + poly([B, 0]) + ')′', q: 'Derivada de ' + poly([B, 0]) + ' = ?', a: B, hint: 'x elevado a la uno: solo queda el coeficiente.' }], fin: "f′(x) = " + poly([2 * A, B]) };
      }
      var a3 = nz(-3, 4), b2 = R(-6, 6), c1 = R(-9, 9), d0 = R(-9, 9), x0 = nz(-3, 3), cs = [a3, b2, c1, d0], der = [3 * a3, 2 * b2, c1];
      return { ex: 'f(x) = ' + poly(cs) + '<br>f′(' + num(x0) + ') = ?', steps: [
        { show: "f′(x) = " + M('?') + 'x² + ...', q: '¿El coeficiente de x² en la derivada?', a: 3 * a3, hint: '3 × ' + p(a3) },
        { show: "f′(x) = " + num(3 * a3) + 'x² ' + M('+ ?x') + ' + ...', q: '¿El coeficiente de x en la derivada?', a: 2 * b2, hint: '2 × ' + p(b2) },
        { show: "f′(x) = " + poly([3 * a3, 2 * b2, 0]) + M(' + ?'), q: '¿Y el término constante de la derivada?', a: c1, hint: 'La derivada de ' + poly([c1, 0]) + ' es su coeficiente. El número ' + num(d0) + ' desaparece.' },
        { show: "f′(" + num(x0) + ') = ' + num(3 * a3) + '·' + p(x0) + '² + ' + p(2 * b2) + '·' + p(x0) + ' + ' + p(c1), q: 'Sustituya x = ' + num(x0) + '. f′(' + num(x0) + ') = ?', a: pv(der, x0), hint: p(x0) + '² = ' + x0 * x0 }], fin: "f′(" + num(x0) + ') = ' + num(pv(der, x0)) };
    } });

  T.push({ id: 'mashik', em: '↗️', name: 'Ecuación de una recta tangente', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² &nbsp; x = 3', t: 'Una tangente es una recta que toca la gráfica en un punto, con la misma dirección. Encontraremos la tangente a la gráfica de x al cuadrado en el punto donde x es tres.' },
      { m: 'y = f(3) = 9 → (3, 9)', t: 'Paso uno: el punto. Sustituya tres en la función y obtiene nueve. El punto de tangencia es (tres, nueve).' },
      { m: 'm = f′(3) = 2·3 = ' + M('6'), t: 'Paso dos: la pendiente. La pendiente de la tangente es la derivada en el punto. La derivada es dos x, y en tres vale seis.' },
      { m: 'y = 6x + n<br>9 = 6·3 + n → n = <b class="ok">−9</b>', t: 'Paso tres: la ecuación de la recta. y igual a seis x más n. Sustituya el punto: nueve igual a dieciocho más n, así que n es menos nueve.' },
      { m: 'y = <b class="ok">6x − 9</b>', t: 'La ecuación de la tangente: y igual a seis x menos nueve. Siempre los mismos tres pasos: punto, pendiente, ecuación.' }
    ],
    gen: function (lv) {
      var cs = lv === 3 ? [nz(-2, 2), 0, R(-6, 6), R(-6, 6)] : [lv === 1 ? 1 : nz(-3, 3), R(-8, 8), R(-9, 9)];
      var der = cs.slice(0, -1).map(function (c, i) { return c * (cs.length - 1 - i); }), x0 = nz(-3, 3), y0 = pv(cs, x0), m = pv(der, x0), n = y0 - m * x0;
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he('La ecuación de la tangente en ') + 'x = ' + num(x0), steps: [
        { show: 'f(' + num(x0) + ') = ?', q: 'El punto: ¿cuánto vale y cuando x = ' + num(x0) + '?', a: y0, hint: 'Sustituya ' + num(x0) + ' en la función.' },
        { show: "f′(x) = " + poly(der), q: 'La pendiente: f′(' + num(x0) + ') = ?', a: m, hint: 'La derivada es ' + poly(der).replace(/<[^>]+>/g, '') + '. Sustituya ' + num(x0) + '.' },
        { show: num(y0) + ' = ' + num(m) + '·' + p(x0) + ' + ' + M('n'), q: 'Sustituya el punto en la ecuación de la recta. n = ?', a: n, hint: 'n = ' + num(y0) + ' − ' + p(m * x0) }], fin: 'y = ' + lin(m, n) };
    } });

  T.push({ id: 'kitzon', em: '⛰️', name: 'Puntos extremos', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: he('En un punto extremo la pendiente es 0') + '<br>f′(x) = 0', t: 'En la cima de una montaña, o en el fondo de un valle, la gráfica está plana por un momento: la pendiente es cero. Por eso buscamos dónde la derivada es igual a cero.' },
      { m: 'f(x) = x³ − 3x<br>f′(x) = 3x² − 3', t: 'Ejemplo: x al cubo menos tres x. La derivada: tres x al cuadrado menos tres.' },
      { m: '3x² − 3 = 0 → x = ' + M('1') + ', ' + M('−1'), t: 'Igualela a cero: x al cuadrado es igual a uno. x es uno o menos uno.' },
      { m: 'f(1) = −2 &nbsp; f(−1) = 2', t: 'Sustituya en la función original para hallar la altura. En uno: menos dos. En menos uno: dos.' },
      { m: '(−1, 2) ' + he('Máximo') + ' &nbsp; (1, −2) ' + he('Mínimo'), t: '¿Y cómo saber cuál es un máximo y cuál un mínimo? Revise el signo de la derivada a ambos lados, o recuerde: en un polinomio de tercer grado con coeficiente positivo, el punto de la izquierda es un máximo y el de la derecha un mínimo.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-3, 3), xv = nz(-5, 5), b = -2 * a * xv, c = R(-9, 9);
        return { ex: 'f(x) = ' + poly([a, b, c]) + '<br>' + he('¿Cuál es el punto extremo?'), steps: [
          { show: "f′(x) = " + M('?') + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b), q: 'Derive. ¿Cuál es el coeficiente de x en la derivada?', a: 2 * a, hint: '2 × ' + p(a) },
          { show: poly([2 * a, b]) + ' = 0', q: 'Igualela a cero. x = ?', a: xv, hint: 'Pase ' + num(b) + ' al otro lado y divida entre ' + num(2 * a) + '.' },
          { show: 'f(' + num(xv) + ') = ?', q: 'Sustituya en la función. y = ?', a: pv([a, b, c], xv), hint: 'Sustituya ' + num(xv) + ' en f, no en la derivada.' }], fin: '(' + num(xv) + ', ' + num(pv([a, b, c], xv)) + ') ' + he(a > 0 ? 'Mínimo' : 'Máximo') };
      }
      var u, v; do { u = R(-4, 4); v = R(-4, 4); } while (u === v || (u + v) % 2);
      var big = Math.max(u, v), small = Math.min(u, v), P = -3 * (u + v) / 2, Q = 3 * u * v, r = R(-9, 9), cs = [1, P, Q, r];
      var st = [
        { show: "f′(x) = 3x² " + M('+ ?x') + ' + ...', q: 'Derive. ¿Cuál es el coeficiente de x en la derivada?', a: 2 * P, hint: '2 × ' + p(P) },
        { show: "f′(x) = " + poly([3, 2 * P, Q]) + ' = 0', q: 'Igualela a cero. ¿Cuál es la solución mayor?', a: big, hint: 'Puede dividir todo entre 3 y luego usar la fórmula cuadrática.' },
        { show: poly([3, 2 * P, Q]) + ' = 0', q: '¿Y cuál es la solución menor?', a: small, hint: 'La segunda solución de la misma ecuación.' }];
      if (lv === 3) st.push({ show: 'f(' + num(big) + ') = ?', q: 'El punto de la derecha es un mínimo. ¿Cuál es su y?', a: pv(cs, big), hint: 'Sustituya ' + num(big) + ' en la función original.' });
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he(lv === 2 ? '¿Dónde la derivada es igual a cero?' : '¿Cuál es el punto mínimo?'), steps: st, fin: lv === 2 ? 'x = ' + num(small) + ', ' + num(big) : '(' + num(big) + ', ' + num(pv(cs, big)) + ') ' + he('Mínimo') };
    } });

  T.push({ id: 'integral', em: '∫', name: 'Integrales y área bajo una gráfica', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: '∫ ' + he('= el proceso inverso de la derivada'), t: 'Una integral es el camino de regreso desde la derivada: buscamos una función cuya derivada sea la que nos dieron.' },
      { m: '∫x<sup>n</sup> dx = ' + F('x<sup>' + M('n + 1') + '</sup>', M('n + 1')) + ' + C', t: 'La regla: el exponente sube en uno, y dividimos entre el nuevo exponente. Al final sumamos una constante, C.' },
      { m: '∫6x² dx = 6·' + F('x³', 3) + ' = <b class="ok">2x³</b> + C', t: 'Por ejemplo, seis x al cuadrado: x al cubo dividido entre tres, por seis, dos x al cubo. Y comprobamos: la derivada de dos x al cubo es realmente seis x al cuadrado.' },
      { m: '∫<sub>1</sub><sup>3</sup> 2x dx = [x²]<sub>1</sub><sup>3</sup> = 9 − 1 = <b class="ok">8</b>', t: 'Una integral definida, entre dos límites, da el área bajo la gráfica. Sustituya el límite superior y reste el inferior. Nueve menos uno, ocho.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var n = R(1, 4), k = nz(-4, 5), a = k * (n + 1);
        return { ex: '∫ ' + poly([a].concat(new Array(n).fill(0))) + ' dx', steps: [
          { show: F('x<sup>' + M(n + ' + 1') + '</sup>', n + 1), q: '¿Cuál es el nuevo exponente?', a: n + 1, hint: 'El exponente sube en uno.' },
          { show: num(a) + '·' + F('x<sup>' + (n + 1) + '</sup>', M(n + 1)), q: '¿Cuál es el coeficiente? (' + num(a) + ' ÷ ' + (n + 1) + ')', a: k, hint: 'Divida ' + num(a) + ' entre el nuevo exponente.' }], fin: poly([k].concat(new Array(n + 1).fill(0))) + ' + C' };
      }
      if (lv === 2) {
        var pp = 2 * nz(-3, 4), qq = R(-5, 9), b = R(1, 6), F2 = function (x) { return pp / 2 * x * x + qq * x; };
        return { ex: '∫<sub>0</sub><sup>' + b + '</sup> (' + lin(pp, qq) + ') dx', steps: [
          { show: 'F(x) = ' + M('?') + 'x² ' + (qq < 0 ? '− ' : '+ ') + Math.abs(qq) + 'x', q: 'La antiderivada: ¿cuál es el coeficiente de x²?', a: pp / 2, hint: num(pp) + 'x → ' + num(pp) + '·x²/2' },
          { show: 'F(' + b + ') − F(0)', q: 'F(' + b + ') = ?', a: F2(b), hint: 'Sustituya ' + b + ' en ' + poly([pp / 2, qq, 0]).replace(/<[^>]+>/g, '') + '. Y F(0) = 0.' }], fin: num(F2(b)) };
      }
      var c = R(-3, 6), lo = R(0, 2), hi = lo + R(1, 3), F3 = function (x) { return x * x * x + c * x; };
      return { ex: '∫<sub>' + lo + '</sub><sup>' + hi + '</sup> (' + poly([3, 0, c]) + ') dx', steps: [
        { show: 'F(x) = x³ ' + (c < 0 ? '− ' : '+ ') + M(Math.abs(c) + 'x'), q: 'La antiderivada de ' + num(c) + ' es ?·x. ¿Cuál es el coeficiente?', a: c, hint: 'Un número solo se convierte en el número por x.' },
        { show: 'F(' + hi + ') = ' + hi + '³ + ' + p(c) + '·' + hi, q: 'F(' + hi + ') = ?', a: F3(hi), hint: hi + '³ = ' + hi * hi * hi },
        { show: 'F(' + lo + ') = ' + lo + '³ + ' + p(c) + '·' + lo, q: 'F(' + lo + ') = ?', a: F3(lo), hint: lo + '³ = ' + lo * lo * lo },
        { show: F3(hi) + ' − ' + p(F3(lo)), q: 'La integral = ?', a: F3(hi) - F3(lo), hint: 'Superior menos inferior.' }], fin: num(F3(hi) - F3(lo)) };
    } });

  T.push({ id: 'maagal', em: '⭕', name: 'Ecuación de una circunferencia', grade: '', bg: 1, q: ['35471', '35571', '35572'],
    lesson: [
      { m: '(x − ' + M('a') + ')² + (y − ' + M('b') + ')² = ' + M('R') + '²', t: 'Un círculo es el conjunto de todos los puntos que están a la misma distancia del centro. El centro es a, b, y la distancia es el radio R.' },
      { m: '(x − 3)² + (y + 2)² = 25<br>' + he('Centro') + ' (3, −2) &nbsp; R = 5', t: 'Preste atención a los signos: x menos tres significa que el centro está en tres. y más dos significa que el centro está en menos dos. Y veinticinco es el radio al cuadrado, así que el radio es cinco.' },
      { m: '(x − a)² + (y − b)² = R² ' + he('= Pitágoras'), t: 'La ecuación es en realidad la fórmula de la distancia: cada punto del círculo está exactamente a R del centro.' },
      { m: 'x² + y² − 6x + 4y − 12 = 0<br>a = ' + F('6', 2) + ' = 3 &nbsp; b = ' + F('−4', 2) + ' = −2', t: 'Y a veces la ecuación está desarrollada. Entonces el centro es la mitad del coeficiente de x con signo contrario, y la mitad del coeficiente de y con signo contrario.' },
      { m: 'R² = 3² + (−2)² + 12 = <b class="ok">25</b>', t: 'Y el radio al cuadrado: a al cuadrado más b al cuadrado, menos el término independiente. Aquí es menos negativo doce, lo que significa más doce. Veinticinco.' }
    ],
    gen: function (lv) {
      var a = R(-6, 6), b = R(-6, 6), Rr = R(2, 9), sq = function (v, c) { return c === 0 ? v + '²' : '(' + v + (c > 0 ? ' − ' + c : ' + ' + (-c)) + ')²'; };
      if (lv === 1) return { ex: sq('x', a) + ' + ' + sq('y', b) + ' = ' + Rr * Rr + '<br>' + he('¿Cuáles son el centro y el radio?'), steps: [
        { show: M(sq('x', a)), q: '¿La x del centro?', a: a, hint: 'El signo contrario de lo que está escrito entre paréntesis.' },
        { show: M(sq('y', b)), q: '¿La y del centro?', a: b, hint: 'El signo contrario de lo que está escrito entre paréntesis.' },
        { show: 'R² = ' + Rr * Rr, q: '¿El radio R = ?', a: Rr, hint: 'Raíz cuadrada de ' + Rr * Rr + '.' }], fin: he('Centro') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
      if (lv === 2) {
        var px = a + R(-6, 6), py = b + R(-6, 6); if (px === a && py === b) px++;
        var R2 = (px - a) * (px - a) + (py - b) * (py - b);
        return { ex: he('Centro del círculo') + ' (' + num(a) + ', ' + num(b) + ') ' + he('y pasa por el punto') + ' (' + num(px) + ', ' + num(py) + ').<br>' + he('¿Cuál es la ecuación del círculo?'), steps: [
          { show: M('(' + num(px) + ' − ' + p(a) + ')²'), q: '(' + num(px) + ' − ' + p(a) + ')² = ?', a: (px - a) * (px - a), hint: 'La diferencia al cuadrado.' },
          { show: M('(' + num(py) + ' − ' + p(b) + ')²'), q: '(' + num(py) + ' − ' + p(b) + ')² = ?', a: (py - b) * (py - b), hint: 'La diferencia al cuadrado.' },
          { show: 'R² = ' + (px - a) * (px - a) + ' + ' + (py - b) * (py - b), q: 'R² = ?', a: R2, hint: 'Súmelos.' }], fin: sq('x', a) + ' + ' + sq('y', b) + ' = ' + R2 };
      }
      var D = -2 * a, E = -2 * b, Fc = a * a + b * b - Rr * Rr;
      var eq = 'x² + y²' + (D ? (D < 0 ? ' − ' : ' + ') + Math.abs(D) + 'x' : '') + (E ? (E < 0 ? ' − ' : ' + ') + Math.abs(E) + 'y' : '') + (Fc ? (Fc < 0 ? ' − ' : ' + ') + Math.abs(Fc) : '') + ' = 0';
      return { ex: eq + '<br>' + he('¿Cuáles son el centro y el radio?'), steps: [
        { show: 'a = ' + F(num(-D), 2), q: 'La x del centro: la mitad del coeficiente de x, con signo contrario. a = ?', a: a, hint: num(D) + ' ÷ (−2)' },
        { show: 'b = ' + F(num(-E), 2), q: 'La y del centro. b = ?', a: b, hint: num(E) + ' ÷ (−2)' },
        { show: 'R² = ' + p(a) + '² + ' + p(b) + '² − ' + p(Fc), q: 'R² = ?', a: Rr * Rr, hint: 'a² + b² menos el término independiente.' },
        { show: 'R = √' + Rr * Rr, q: 'R = ?', a: Rr, hint: 'Raíz cuadrada.' }], fin: he('Centro') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
    } });

  var NSEG = [34.13, 13.59, 2.14, 0.13];
  function nArea(z1, z2) { // אחוז בין שני ערכי z שלמים (‎-4 = מינוס אינסוף, 4 = אינסוף)
    var s = 0;
    for (var k = -4; k < 4; k++) { if (k >= z1 && k + 1 <= z2) s += NSEG[k >= 0 ? k : -k - 1]; }
    return Math.round(s * 100) / 100;
  }
  T.push({ id: 'normalit', em: '🔔', name: 'Distribución normal', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: '<svg viewBox="0 0 240 110" class="mx-svg" aria-hidden="true"><path d="M10 100 C60 100 80 10 120 10 C160 10 180 100 230 100" fill="rgba(220,183,105,.15)" stroke="#dcb769" stroke-width="2.5"/><line x1="120" y1="10" x2="120" y2="100" stroke="#86c5e6" stroke-dasharray="3 3"/><text x="112" y="108" fill="#a1abc2" font-size="9">μ</text></svg>', t: 'Muchas cosas en la naturaleza se distribuyen como una campana: estaturas, calificaciones, pesos. La mayoría de las personas están cerca del promedio, y pocas están lejos de él.' },
      { m: 'μ = 170 &nbsp; σ = 10', t: 'Una curva normal tiene dos números: la media, mu, que es el centro, y la desviación estándar, sigma, que determina qué tan ancha es.' },
      { m: 'Z = ' + F('x − μ', 'σ') + ' = ' + F('190 − 170', 10) + ' = <b class="ok">2</b>', t: 'Una puntuación típica, Z, indica a cuántas desviaciones estándar está un valor de la media. Ciento noventa está dos desviaciones estándar por encima de la media.' },
      { m: '34.13% · 13.59% · 2.14% · 0.13%', t: 'Y a cada lado de la campana: entre la media y una desviación estándar hay alrededor de treinta y cuatro por ciento. Entre una y dos, trece y medio. Entre dos y tres, dos por ciento. Y más allá de tres, casi nada.' },
      { m: 'P(x > 190) = 2.14 + 0.13 = <b class="ok">2.27%</b>', t: 'Así que el porcentaje de personas más altas que ciento noventa son las dos franjas extremas, 2,27 %. El examen incluye un gráfico con estos porcentajes.' }
    ],
    gen: function (lv) {
      var mu = pick([50, 60, 70, 100, 150, 170, 500]), sg = pick([2, 4, 5, 8, 10, 15, 20]), k1 = nz(-3, 3), x1 = mu + k1 * sg;
      if (lv === 1) return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('¿Cuál es la puntuación típica de') + ' ' + x1 + '?', steps: [
        { show: M(x1 + ' − ' + mu), q: '¿A qué distancia de la media? ' + x1 + ' − ' + mu + ' = ?', a: x1 - mu, hint: 'El valor menos la media.' },
        { show: 'Z = ' + F(num(x1 - mu), sg), q: 'Z = ?', a: k1, hint: 'Divida entre la desviación estándar.' }], fin: 'Z = ' + num(k1) };
      if (lv === 2) {
        var up = Math.random() < .5, pct = up ? nArea(k1, 4) : nArea(-4, k1);
        return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('¿Qué porcentaje de los valores son ' + (up ? 'mayores que ' : 'menores que ') + x1 + '?'), steps: [
          { show: 'Z = ' + F(x1 + ' − ' + mu, sg), q: 'Z = ?', a: k1, hint: '(' + x1 + ' − ' + mu + ') ÷ ' + sg },
          { show: 'P(Z ' + (up ? '>' : '<') + ' ' + num(k1) + ')', q: 'Sume los porcentajes de las franjas correspondientes. ¿Qué porcentaje?', a: pct, tol: 0.011, hint: 'Las franjas desde la media hacia afuera: 34,13; 13,59; 2,14; 0,13. Cada lado suma 50 %.' }], fin: pct + '%' };
      }
      var k2; do { k2 = R(-3, 3); } while (k2 === k1); var lo = Math.min(k1, k2), hi = Math.max(k1, k2), xl = mu + lo * sg, xh = mu + hi * sg, pc = nArea(lo, hi), N = pick([200, 500, 1000]);
      return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('De ' + N + ', ¿cuántos tienen un valor entre ' + xl + ' Para ' + xh + '?'), steps: [
        { show: 'Z₁ = ' + F(xl + ' − ' + mu, sg), q: 'Z de ' + xl + ' = ?', a: lo, hint: '(' + xl + ' − ' + mu + ') ÷ ' + sg },
        { show: 'Z₂ = ' + F(xh + ' − ' + mu, sg), q: 'Z de ' + xh + ' = ?', a: hi, hint: '(' + xh + ' − ' + mu + ') ÷ ' + sg },
        { show: 'P(' + num(lo) + ' < Z < ' + num(hi) + ')', q: '¿Qué porcentaje está entre los dos valores?', a: pc, tol: 0.011, hint: 'Sume las franjas entre ' + num(lo) + ' Para ' + num(hi) + ': 34,13 junto al centro, luego 13,59 y 2,14.' },
        { show: N + ' × ' + pc + '%', q: '¿Aproximadamente cuántas personas son?', a: Math.round(N * pc / 100), tol: 1.01, hint: N + ' × ' + pc + ' ÷ 100, y luego redondee.' }], fin: '≈ ' + Math.round(N * pc / 100) };
    } });

  T.push({ id: 'handasit', em: '✖', name: 'Progresión geométrica', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 6, 12, 24, ...', t: 'En una progresión geométrica se multiplica por el mismo número en cada paso. Aquí se multiplica por dos.' },
      { m: 'a₁ = 3 &nbsp; q = ' + M('2'), t: 'El número por el que se multiplica se llama q, la razón común. Se obtiene dividiendo un término entre el anterior.' },
      { m: 'a<sub>n</sub> = a₁ · q<sup>' + M('n − 1') + '</sup>', t: 'El n-ésimo término: el primer término por q elevado a n menos uno. Igual que en una progresión aritmética, hay n menos uno pasos.' },
      { m: 'a₆ = 3 · 2⁵ = 3 · 32 = <b class="ok">96</b>', t: 'El sexto término: tres por dos elevado a la quinta, treinta y dos. Noventa y seis.' },
      { m: 'S<sub>n</sub> = ' + F('a₁(q<sup>n</sup> − 1)', 'q − 1'), t: 'Y la fórmula de la suma: el primer término por q elevado a n menos uno, dividido entre q menos uno.' }
    ],
    gen: function (lv) {
      var a1 = nz(-5, 6), q = pick([2, 3, -2, 2, 3]), n = R(3, q === 3 || q === -3 ? 5 : 7), qn1 = Math.pow(q, n - 1);
      if (lv === 1) return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' · ' + p(q) + '<sup>' + M(n + ' − 1') + '</sup>', q: '¿Cuál es el exponente? ' + n + ' − 1 = ?', a: n - 1, hint: 'El número del término menos uno.' },
        { show: p(q) + '<sup>' + (n - 1) + '</sup>', q: p(q) + ' elevado a ' + (n - 1) + ' = ?', a: qn1, hint: q < 0 ? 'Un exponente par da un resultado positivo, uno impar da un resultado negativo.' : 'Multiplique ' + q + ' en sí mismo.' },
        { show: num(a1) + ' · ' + p(qn1), q: 'a' + n + ' = ?', a: a1 * qn1, hint: 'Multiplicación.' }], fin: 'a<sub>' + n + '</sub> = ' + num(a1 * qn1) };
      if (lv === 2) {
        var k = R(3, 4), ak = a1 * Math.pow(q, k - 1);
        return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + k + '</sub> = ' + num(ak) + '<br>' + he('¿Cuál es la razón común q?'), steps: [
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + F(num(ak), num(a1)), q: 'q elevado a ' + (k - 1) + ' = ?', a: Math.pow(q, k - 1), hint: num(ak) + ' ÷ ' + p(a1) },
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + num(Math.pow(q, k - 1)), q: 'q = ?' + (k - 1 === 2 ? ' (si hay dos opciones, escriba la positiva)' : ''), a: k - 1 === 2 ? Math.abs(q) : q, hint: '¿Qué número elevado a ' + (k - 1) + ' da ' + num(Math.pow(q, k - 1)) + '?' }], fin: 'q = ' + num(k - 1 === 2 ? Math.abs(q) : q) };
      }
      var qn = Math.pow(q, n), S = a1 * (qn - 1) / (q - 1);
      return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>' + he('Suma ' + n + ' términos?'), steps: [
        { show: p(q) + '<sup>' + n + '</sup>', q: p(q) + ' elevado a ' + n + ' = ?', a: qn, hint: 'Multiplique ' + p(q) + ' por sí mismo ' + n + ' veces.' },
        { show: 'S = ' + F(num(a1) + '·(' + M(num(qn) + ' − 1') + ')', p(q) + ' − 1'), q: num(qn) + ' − 1 = ?', a: qn - 1, hint: 'Resta.' },
        { show: 'S = ' + F(num(a1 * (qn - 1)), num(q - 1)), q: 'S = ?', a: S, hint: num(a1) + ' × ' + p(qn - 1) + ' ÷ ' + p(q - 1) }], fin: 'S = ' + num(S) };
    } });

  T.push({ id: 'sinusim', em: '🔺', name: 'Ley de los senos, ley de los cosenos y área de un triángulo', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'S = ½ · a · b · sin γ', t: 'El área de cualquier triángulo, no solo de uno rectángulo: la mitad, por dos lados, por el seno del ángulo entre ellos.' },
      { m: '½ · 6 · 8 · sin 30° = ½ · 48 · 0.5 = <b class="ok">12</b>', t: 'Por ejemplo, lados seis y ocho con un ángulo de treinta grados entre ellos. El seno de treinta es un medio. El área: doce.' },
      { m: 'c² = a² + b² − 2ab·cos γ', t: 'La ley de los cosenos calcula un tercer lado cuando se conocen dos lados y el ángulo entre ellos. Es el teorema de Pitágoras con una corrección: menos dos a b por el coseno de gamma.' },
      { m: F('a', 'sin α') + ' = ' + F('b', 'sin β') + ' = 2R', t: 'Y la ley de los senos: cada lado dividido entre el seno del ángulo opuesto es siempre el mismo número. Así se calcula un lado si se conocen dos ángulos y un lado.' },
      { m: 'b = ' + F('a · sin β', 'sin α'), t: 'Despeje: b es igual a a por el seno de beta, dividido entre el seno de alfa. Calculadora en modo grados.' }
    ],
    gen: function (lv) {
      var a = R(4, 15), b = R(4, 15), g = R(25, 140);
      if (lv === 1) {
        var sg = r3(sinD(g)), area = 0.5 * a * b * sinD(g);
        return { ex: he('Lados ' + a + ' y ' + b + ', y el ángulo entre ellos ' + g + '°. ¿Cuál es el área del triángulo?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
          { show: 'sin ' + g + '°', q: 'En la calculadora: sen ' + g + '° ≈ ? (3 cifras)', a: sg, tol: 0.0015, hint: 'Modo grados (DEG).' },
          { show: '½ · ' + a + ' · ' + b + ' · ' + sg, q: 'El área ≈ ?', a: r1(area), tol: 0.11, hint: a + ' × ' + b + ' ÷ 2 × ' + sg }], fin: 'S ≈ ' + r1(area) };
      }
      if (lv === 2) {
        var cg = r3(cosD(g)), c2 = a * a + b * b - 2 * a * b * cosD(g);
        return { ex: he('Lados ' + a + ' y ' + b + ', y el ángulo entre ellos ' + g + '°. ¿Cuál es la longitud del tercer lado?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
          { show: M(a + '² + ' + b + '²'), q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '2·' + a + '·' + b + '·cos ' + g + '°', q: '2 × ' + a + ' × ' + b + ' × cos ' + g + '° ≈ ? (una cifra)', a: r1(2 * a * b * cosD(g)), tol: Math.max(0.15, a * b * 0.003), hint: 'cos ' + g + '° ≈ ' + cg + '. Si el ángulo es mayor que 90°, obtendrá un número negativo.' },
          { show: 'c = √(' + (a * a + b * b) + ' − ' + p(r1(2 * a * b * cosD(g))) + ')', q: 'c ≈ ?', a: r1(Math.sqrt(c2)), tol: 0.15, hint: 'Reste y luego saque la raíz cuadrada.' }], fin: 'c ≈ ' + r1(Math.sqrt(c2)) };
      }
      var al = R(30, 80), be = R(30, 150 - al), sa = r3(sinD(al)), sb = r3(sinD(be)), bb = a * sinD(be) / sinD(al);
      return { ex: he('En un triángulo: a = ' + a + ', α = ' + al + '°, β = ' + be + '°. ¿Cuál es la longitud de b?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
        { show: 'sin ' + al + '°', q: 'sin ' + al + '° ≈ ? (3 cifras)', a: sa, tol: 0.0015, hint: 'En la calculadora, modo grados.' },
        { show: 'sin ' + be + '°', q: 'sin ' + be + '° ≈ ? (3 cifras)', a: sb, tol: 0.0015, hint: 'En la calculadora.' },
        { show: 'b = ' + F(a + ' · ' + sb, sa), q: 'b ≈ ?', a: r1(bb), tol: 0.11, hint: a + ' × ' + sb + ' ÷ ' + sa }], fin: 'b ≈ ' + r1(bb) };
    } });

  // ---------- סבב 6: השלמות ל-4 יח"ל ----------
  T.push({ id: 'tnua', em: '🚗', name: 'Problemas de movimiento y de trabajo', grade: '', bg: 1, q: ['35172'],
    lesson: [
      { m: 'd = v · t', t: 'Los problemas de movimiento tienen una sola fórmula: distancia igual a velocidad por tiempo. Si falta uno de los tres, se calcula a partir de los otros dos.' },
      { m: '240 ' + he('km') + ' ÷ 80 ' + he('km/h') + ' = <b class="ok">3</b> ' + he('Horas'), t: 'Doscientos cuarenta kilómetros a una velocidad de ochenta: el tiempo es la distancia entre la velocidad, tres horas.' },
      { m: '🚗 → ← 🚙<br>v₁ + v₂', t: 'Dos autos que se dirigen uno hacia el otro: la distancia entre ellos disminuye en la suma de sus velocidades. Por eso se divide la distancia entre la suma.' },
      { m: '🚗 → 🚙 →<br>v₁ − v₂', t: 'Y si uno persigue al otro en la misma dirección, la distancia disminuye en la diferencia de sus velocidades.' },
      { m: he('Trabajo: ') + F(1, 3) + ' + ' + F(1, 6) + ' = ' + F(1, 2) + ' → <b class="ok">2</b> ' + he('Horas'), t: 'En los problemas de trabajo se calcula cuánto se hace en una hora. Quien termina en tres horas hace un tercio por hora. Quien termina en seis hace un sexto. Juntos hacen medio por hora, así que terminarán en dos horas.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var v = pick([40, 50, 60, 80, 90, 100]), t = R(2, 6), d = v * t, dv = pick([10, 20]), t2 = d / (v + dv);
        if (Math.abs(t2 * 2 - Math.round(t2 * 2)) > 1e-9) return this.gen(1);
        return { ex: he('Un auto recorrió ' + d + ' km a ' + v + ' km/h. ¿Cuánto tiempo manejó? ¿Y cuánto tiempo habría manejado a una velocidad mayor en ' + dv + ' km/h?'), steps: [
          { show: 't = ' + F(d, v), q: '¿El tiempo en horas = ?', a: t, hint: 'Distancia entre velocidad.' },
          { show: 'v = ' + v + ' + ' + dv, q: '¿Cuál es la nueva velocidad?', a: v + dv, hint: 'Suma.' },
          { show: 't = ' + F(d, v + dv), q: '¿El nuevo tiempo en horas = ? (se aceptan medias horas, p. ej. 2,5)', a: t2, hint: d + ' ÷ ' + (v + dv) }], fin: t + ' → ' + t2 + ' ' + he('Horas') };
      }
      if (lv === 2) {
        var v1 = pick([40, 50, 60, 70, 80]), v2 = pick([30, 40, 50, 60, 90]), tt = pick([1.5, 2, 2.5, 3, 4]), D = (v1 + v2) * tt;
        return { ex: he('Dos autos salen uno hacia el otro desde dos ciudades separadas por ' + D + ' km, a velocidades de ' + v1 + ' y ' + v2 + ' km/h. ¿Cuándo se encontrarán y cuántos kilómetros recorrió el primero?'), steps: [
          { show: v1 + ' + ' + v2, q: '¿En cuánto disminuye cada hora la distancia entre ellos?', a: v1 + v2, hint: 'Si se dirigen uno hacia el otro: sume las velocidades.' },
          { show: 't = ' + F(D, v1 + v2), q: '¿Después de cuántas horas se encontrarán?', a: tt, hint: D + ' ÷ ' + (v1 + v2) },
          { show: v1 + ' · ' + tt, q: '¿Cuántos km recorrió el primero?', a: v1 * tt, hint: 'Velocidad por tiempo.' }], fin: tt + ' ' + he('Horas') + ' · ' + v1 * tt + ' ' + he('km') };
      }
      var pr = pick([[3, 6], [4, 12], [6, 12], [2, 6], [4, 4], [10, 15], [12, 6], [20, 30], [6, 3], [5, 20], [12, 4]]), A = pr[0], B = pr[1], tot = A * B / (A + B), g = gcd(A + B, A * B);
      return { ex: he('El trabajador A termina una obra en ' + A + ' horas, y el trabajador B en ' + B + ' horas. ¿Cuántas horas tardarán juntos?'), steps: [
        { show: F(1, A), q: '¿Qué parte de la obra hace el trabajador A en una hora? (fracción)', a: 1 / A, fr: [1, A], hint: 'Uno dividido entre ' + A + '.' },
        { show: F(1, B), q: '¿Y el trabajador B? (fracción)', a: 1 / B, fr: [1, B], hint: 'Uno dividido entre ' + B + '.' },
        { show: F(1, A) + ' + ' + F(1, B), q: '¿Cuánto hacen juntos en una hora? (fracción simplificada)', a: (A + B) / (A * B), fr: [(A + B) / g, A * B / g], hint: 'Común denominador ' + A * B / gcd(A, B) + '.' },
        { show: 't = 1 ÷ ' + F((A + B) / g, A * B / g), q: '¿En cuántas horas terminarán? (invierta la fracción)', a: tot, hint: 'Si hacen ' + (A + B) / g + '/' + A * B / g + ' por hora, el tiempo es ' + A * B / g + '/' + (A + B) / g + '.' }], fin: tot + ' ' + he('Horas') };
    } });

  var BOX = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [2, 10, 11], [3, 4, 12]];
  T.push({ id: 'merchav', em: '📦', name: 'Trigonometría en el espacio: la caja', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M30 130 L150 130 L190 100 L70 100 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M30 130 L30 50 M150 130 L150 50 M190 100 L190 20 M70 100 L70 20 M30 50 L150 50 L190 20 L70 20 Z" fill="none" stroke="#86c5e6" stroke-width="2"/><line x1="30" y1="130" x2="190" y2="100" stroke="#7fd1a8" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="30" y1="130" x2="190" y2="20" stroke="#dcb769" stroke-width="3"/></svg>', t: 'Una caja es como una caja de zapatos: largo, ancho y alto. La línea verde es la diagonal de la base. La línea dorada es la diagonal de la caja, de esquina a esquina atravesando el aire.' },
      { m: he('Diagonal de la base:') + ' √(a² + b²)', t: 'La diagonal de la base es la hipotenusa de un triángulo rectángulo en el piso, así que por Pitágoras: la raíz cuadrada de a al cuadrado más b al cuadrado.' },
      { m: he('Diagonal de la caja:') + ' √(a² + b² + c²)', t: 'Y la diagonal de la caja es la hipotenusa de un triángulo vertical: la diagonal de la base y la altura. Se obtiene la raíz cuadrada de la suma de los tres cuadrados.' },
      { m: '2 × 3 × 6 → √(4 + 9 + 36) = √49 = <b class="ok">7</b>', t: 'Por ejemplo, una caja de dos por tres por seis: cuatro más nueve más treinta y seis, cuarenta y nueve. La raíz cuadrada es siete.' },
      { m: 'tan α = ' + F(he('Altitud'), he('Diagonal de la base')), t: 'Y el ángulo entre la diagonal de la caja y la base: en el triángulo vertical, la altura es el cateto opuesto y la diagonal de la base es el cateto contiguo. Así, la tangente del ángulo es la altura dividida entre la diagonal de la base.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), k = R(1, 2), a = t[0] * k, b = t[1] * k;
        return { ex: he('La base de la caja es ' + a + ' en ' + b + '. ¿Cuál es la longitud de la diagonal de la base?'), steps: [
          { show: a + '² + ' + b + '²', q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '√' + (a * a + b * b), q: 'Diagonal de la base = ?', a: t[2] * k, hint: 'Raíz cuadrada.' }], fin: t[2] * k };
      }
      if (lv === 2) {
        var bx = pick(BOX), m = R(1, 2), s = bx.map(function (x) { return x * m; }).sort(function () { return Math.random() - .5; });
        var ab = s[0] * s[0] + s[1] * s[1], all = ab + s[2] * s[2];
        return { ex: he('Una caja ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' (altura ' + s[2] + '). ¿Cuál es la longitud de la diagonal de la caja?'), steps: [
          { show: s[0] + '² + ' + s[1] + '²', q: 'Primero la base: ' + s[0] + '² + ' + s[1] + '² = ?', a: ab, hint: 'Los cuadrados del largo y del ancho.' },
          { show: ab + ' + ' + s[2] + '²', q: 'Sume el cuadrado de la altura. ¿Cuánto da?', a: all, hint: ab + ' + ' + s[2] * s[2] },
          { show: '√' + all, q: 'Diagonal de la caja = ?', a: Math.round(Math.sqrt(all)), hint: 'Raíz cuadrada de ' + all + '.' }], fin: Math.round(Math.sqrt(all)) };
      }
      var A = R(3, 12), B2 = R(3, 12), H = R(2, 15), dg = Math.sqrt(A * A + B2 * B2), tn = H / r1(dg), ang = Math.atan(H / dg) / DEG;
      return { ex: he('Una caja ' + A + ' × ' + B2 + ', altura ' + H + '. ¿Cuál es el ángulo entre la diagonal de la caja y la base?') + '<br>' + he('(un dígito después del punto decimal)'), steps: [
        { show: 'd = √(' + A + '² + ' + B2 + '²)', q: 'Diagonal de la base ≈ ? (una cifra)', a: r1(dg), tol: 0.051, hint: 'Raíz cuadrada de ' + (A * A + B2 * B2) + '.' },
        { show: 'tan α = ' + F(H, r1(dg)), q: 'tan α ≈ ? (3 cifras)', a: r3(tn), tol: 0.004, hint: H + ' ÷ ' + r1(dg) },
        { show: 'α = tan⁻¹(' + r3(tn) + ')', q: 'α ≈ ? (grados)', a: r1(ang), tol: 0.25, hint: 'En la calculadora: Shift y luego tan.' }], fin: 'α ≈ ' + r1(ang) + '°' };
    } });

  T.push({ id: 'rationalit', em: '🎢', name: 'Función racional: dominio y asíntotas', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = ' + F('2x + 1', 'x − 3'), t: 'Una función racional es una fracción de dos expresiones. Lo primero que hay que revisar: dónde el denominador es igual a cero, porque no se puede dividir entre cero.' },
      { m: 'x − 3 ≠ 0 → x ≠ <b class="ok">3</b>', t: 'El denominador es cero cuando x es igual a tres. Así que el dominio son todos los valores de x excepto tres.' },
      { m: he('Asíntota vertical:') + ' x = 3', t: 'Cerca de tres la gráfica se dispara hacia arriba o hacia abajo, y nunca toca la recta. La recta x igual a tres se llama asíntota vertical.' },
      { m: he('Asíntota horizontal:') + ' y = ' + F(2, 1) + ' = <b class="ok">2</b>', t: 'Y cuando x crece mucho, la gráfica se acerca a una recta horizontal. Cuando las potencias del numerador y del denominador son iguales, es el coeficiente de x del numerador dividido entre el del denominador. Aquí, dos.' },
      { m: he('Cortes con el eje x:') + ' 2x + 1 = 0 → x = −' + F(1, 2), t: 'La intersección con el eje x: una fracción es cero solo cuando el numerador es cero. Dos x más uno es cero, x es igual a menos un medio.' }
    ],
    gen: function (lv) {
      var c = nz(-6, 6), a = lv === 1 ? 0 : nz(-4, 5), b = nz(-9, 9);
      if (a * c + b === 0) b++;
      var top = a ? lin(a, b) : num(b), den = lin(1, -c), ex = 'f(x) = ' + F(top, den);
      if (lv === 1) return { ex: ex + '<br>' + he('¿Qué x no está en el dominio?'), steps: [
        { show: den + ' = 0', q: '¿Cuándo el denominador es igual a cero? x = ?', a: c, hint: 'Resuelva ' + den + ' = 0.' }], fin: 'x ≠ ' + num(c) };
      var st = [
        { show: den + ' = 0', q: 'La asíntota vertical: x = ?', a: c, hint: 'Donde el denominador es igual a cero.' },
        { show: 'y = ' + F(num(a), 1), q: 'La asíntota horizontal: y = ?', a: a, hint: 'El coeficiente de x del numerador dividido entre el coeficiente de x del denominador (1).' }];
      if (lv === 3) {
        st.push({ show: lin(a, b) + ' = 0', q: 'Intersección con el eje x: x = ? (se acepta una fracción)', a: -b / a, hint: 'El numerador es igual a cero. x = ' + num(-b) + ' ÷ ' + p(a) + '.' });
        st.push({ show: 'f(0) = ' + F(num(b), num(-c)), q: 'Intersección con el eje y: f(0) = ? (se acepta una fracción)', a: b / -c, hint: 'Sustituya 0: ' + num(b) + ' ÷ ' + p(-c) + '.' });
      }
      return { ex: ex + '<br>' + he(lv === 2 ? '¿Cuáles son las asíntotas?' : 'Asíntotas e intersecciones con los ejes'), steps: st, fin: 'x = ' + num(c) + ' · y = ' + num(a) };
    } });

  T.push({ id: 'shoresh-f', em: '🌱', name: 'Función raíz cuadrada: dominio y derivada', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = √(2x − 6)', t: 'En una función raíz cuadrada, lo que está dentro de la raíz no puede ser negativo.' },
      { m: '2x − 6 ≥ 0 → x ≥ <b class="ok">3</b>', t: 'Entonces el dominio es: dos x menos seis es mayor o igual que cero. x es mayor o igual que tres.' },
      { m: '(√u)′ = ' + F('u′', '2√u'), t: 'La derivada de una raíz cuadrada: la derivada de lo que está dentro, dividida entre el doble de la raíz.' },
      { m: 'f′(x) = ' + F(2, '2√(2x − 6)') + ' = ' + F(1, '√(2x − 6)'), t: 'Aquí la derivada de lo que está dentro es dos. Dos dividido entre el doble de la raíz: uno dividido entre la raíz.' },
      { m: 'f′(5) = ' + F(1, '√4') + ' = <b class="ok">½</b>', t: 'Y en x igual a cinco: dentro se obtiene cuatro, la raíz es dos, y la derivada es un medio.' }
    ],
    gen: function (lv) {
      var a = R(1, 5), x0 = R(-6, 4), b = -a * x0;
      var ex = 'f(x) = √(' + lin(a, b) + ')';
      if (lv === 1) return { ex: ex + '<br>' + he('¿Cuál es el dominio?'), steps: [
        { show: lin(a, b) + ' ≥ 0', q: 'x ≥ ?', a: x0, hint: 'Resuelva ' + lin(a, b) + ' = 0.' }], fin: 'x ≥ ' + num(x0) };
      var r = R(1, 6), xp = x0 + 0, inside = r * r; // מחפשים x שבו בפנים ריבוע שלם
      var xv = (inside - b) / a; if (!Number.isInteger(xv)) { a = 1; b = -x0; ex = 'f(x) = √(' + lin(1, b) + ')'; xv = inside - b; }
      if (lv === 2) return { ex: ex + '<br>f(' + num(xv) + ') = ?', steps: [
        { show: lin(a, b).replace('x', '·' + p(xv)).replace(/^·/, ''), q: '¿Qué obtiene dentro de la raíz?', a: inside, hint: 'Sustituya ' + num(xv) + ' en lugar de x.' },
        { show: '√' + inside, q: 'f(' + num(xv) + ') = ?', a: r, hint: 'Raíz cuadrada.' }], fin: 'f(' + num(xv) + ') = ' + r };
      return { ex: ex + '<br>f′(' + num(xv) + ') = ?', steps: [
        { show: 'f′(x) = ' + F(M(String(a)), '2√(' + lin(a, b) + ')'), q: '¿Cuál es la derivada de lo que está dentro de la raíz?', a: a, hint: 'La derivada de ' + lin(a, b) + '.' },
        { show: '√(' + lin(a, b) + ') , x = ' + num(xv), q: '¿Cuál es el valor de la raíz cuando x = ' + num(xv) + '?', a: r, hint: 'Dentro se obtiene ' + inside + '.' },
        { show: "f′(" + num(xv) + ') = ' + F(a, '2·' + r), q: 'f′(' + num(xv) + ') = ? (se admite una fracción)', a: a / (2 * r), hint: a + ' ÷ ' + (2 * r) }], fin: "f′ = " + fracVal(a, 2 * r) };
    } });

  T.push({ id: 'etz', em: '🌳', name: 'Probabilidad: diagramas de árbol y probabilidad condicional', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: 'P(A ' + he('y además') + ' B) = P(A) · P(B)', t: 'Cuando dos cosas ocurren una después de otra, sin que una afecte a la otra, la probabilidad de que ambas ocurran es el producto de sus probabilidades.' },
      { m: '<svg viewBox="0 0 220 130" class="mx-svg" aria-hidden="true"><g stroke="#86c5e6" stroke-width="2" fill="none"><path d="M20 65 L90 30 M20 65 L90 100 M100 30 L170 12 M100 30 L170 48 M100 100 L170 82 M100 100 L170 118"/></g><g fill="#eef1f8" font-size="11"><text x="40" y="38">0.6</text><text x="40" y="100">0.4</text><text x="125" y="14">0.5</text><text x="125" y="52">0.5</text><text x="125" y="86">0.25</text><text x="125" y="124">0.75</text><text x="92" y="26">A</text><text x="92" y="114">A′</text><text x="174" y="16">B</text><text x="174" y="86">B</text></g></svg>', t: 'En un diagrama de árbol, cada rama muestra una probabilidad. Para calcular un camino, multiplique a lo largo de las ramas. Para combinar varios caminos, sume.' },
      { m: 'P(B) = 0.6·0.5 + 0.4·0.25 = 0.3 + 0.1 = <b class="ok">0.4</b>', t: 'Aquí dos caminos llevan a B: por A, cero coma seis por un medio, y por no A, cero coma cuatro por un cuarto. En total, cero coma cuatro.' },
      { m: 'P(A | B) = ' + F('P(A ∩ B)', 'P(B)') + ' = ' + F('0.3', '0.4') + ' = <b class="ok">0.75</b>', t: 'Probabilidad condicional: si sabemos que ocurrió B, ¿cuál es la probabilidad de que haya sido por A? El camino de A y B, dividido entre todo B. Tres cuartos.' },
      { m: he('Sin reemplazo:') + ' ' + F(3, 5) + ' · ' + F(2, 4), t: 'Y al extraer sin reemplazo, en la segunda etapa hay una bola menos. Por eso las probabilidades cambian.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var p1 = R(1, 9) / 10, p2 = R(1, 9) / 10;
        return { ex: he('La probabilidad de lluvia el domingo es ' + p1 + ', y el lunes ' + p2 + ' (independientes). ¿Cuál es la probabilidad de que ambos días no llueva?'), steps: [
          { show: '1 − ' + p1, q: '¿La probabilidad de que el domingo no llueva?', a: r2(1 - p1), hint: 'Uno menos la probabilidad de lluvia.' },
          { show: '1 − ' + p2, q: '¿Y el lunes?', a: r2(1 - p2), hint: 'Uno menos.' },
          { show: r2(1 - p1) + ' · ' + r2(1 - p2), q: '¿Ambos sin lluvia = ?', a: r2((1 - p1) * (1 - p2)), hint: 'Multiplique a lo largo de las ramas.' }], fin: r2((1 - p1) * (1 - p2)) };
      }
      if (lv === 2) {
        var rd = R(2, 6), bl = R(2, 6), n = rd + bl, g = gcd(rd * (rd - 1), n * (n - 1));
        return { ex: he('Una bolsa tiene ' + rd + ' bolas rojas y ' + bl + ' bolas azules. Se extraen dos sin reemplazo. ¿Cuál es la probabilidad de que ambas sean rojas?'), steps: [
          { show: F(rd, n), q: '¿Cuál es la probabilidad de que la primera sea roja? (fracción)', a: rd / n, fr: [rd / gcd(rd, n), n / gcd(rd, n)], hint: rd + ' de ' + n + '.' },
          { show: F(rd - 1, n - 1), q: 'Si la primera es roja, ¿cuál es la probabilidad de que la segunda también sea roja? (fracción)', a: (rd - 1) / (n - 1), fr: [(rd - 1) / gcd(rd - 1, n - 1), (n - 1) / gcd(rd - 1, n - 1)], hint: 'Tiempo restante: ' + (rd - 1) + ' rojas de ' + (n - 1) + '.' },
          { show: F(rd, n) + ' · ' + F(rd - 1, n - 1), q: '¿Ambas rojas = ? (fracción reducida)', a: rd * (rd - 1) / (n * (n - 1)), fr: [rd * (rd - 1) / g, n * (n - 1) / g], hint: 'Numerador por numerador, denominador por denominador.' }], fin: fracVal(rd * (rd - 1), n * (n - 1)) };
      }
      var pA = pick([0.2, 0.4, 0.5, 0.6, 0.8]), pBA = pick([0.25, 0.5, 0.75, 0.1, 0.9]), pBn = pick([0.25, 0.5, 0.1, 0.2]);
      var ab = r3(pA * pBA), nb = r3((1 - pA) * pBn), pb = r3(ab + nb), cond = ab / pb;
      return { ex: he('En el ' + Math.round(pA * 100) + '% de los días hay examen. En un día con examen la probabilidad de llegar tarde es ' + pBA + ', y en un día sin examen ' + pBn + '. Se ve llegar tarde a un estudiante. ¿Cuál es la probabilidad de que hubiera examen?'), steps: [
        { show: pA + ' · ' + pBA, q: '¿Examen y también tarde = ?', a: ab, tol: 0.0006, hint: 'Multiplique a lo largo de la rama.' },
        { show: r2(1 - pA) + ' · ' + pBn, q: '¿Sin examen y también tarde = ?', a: nb, tol: 0.0006, hint: 'La segunda rama: ' + r2(1 - pA) + ' por ' + pBn + '.' },
        { show: ab + ' + ' + nb, q: '¿La probabilidad total de llegar tarde?', a: pb, tol: 0.0006, hint: 'Sume los dos caminos.' },
        { show: F(ab, pb), q: '¿La probabilidad de que hubiera examen, dado que el estudiante llegó tarde? (2 dígitos)', a: r2(cond), tol: 0.0051, hint: ab + ' ÷ ' + pb }], fin: '≈ ' + r2(cond) };
    } });

  T.push({ id: 'trig-nigzeret', em: '〰️', name: 'Derivada de seno y coseno', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(sin x)′ = cos x<br>(cos x)′ = −sin x', t: 'Dos reglas para recordar: la derivada del seno es el coseno. La derivada del coseno es menos seno.' },
      { m: '(sin ' + M('3') + 'x)′ = ' + M('3') + 'cos 3x', t: 'Cuando hay un número dentro del paréntesis, sale y multiplica. Esa es la regla de la cadena.' },
      { m: '(5cos 2x)′ = 5 · (−2 sin 2x) = <b class="ok">−10 sin 2x</b>', t: 'Cinco coseno de dos x: el coseno se convierte en menos seno, el dos sale. Cinco por menos dos, menos diez.' },
      { m: 'sin 0 = 0 &nbsp; cos 0 = 1', t: 'Y conviene recordar: en cero, el seno es cero y el coseno es uno. Eso facilita la sustitución.' }
    ],
    gen: function (lv) {
      var a = nz(-6, 6), b = R(2, 6), fa = function (k) { return (k === 1 ? '' : k === -1 ? '−' : num(k)); };
      if (lv === 1) return { ex: 'f(x) = ' + fa(a) + 'sin ' + b + 'x<br>f′(x) = ?·cos ' + b + 'x', steps: [
        { show: p(a) + '·' + M(b) + '·cos ' + b + 'x', q: '¿Cuál es el coeficiente delante de cos ' + b + 'x?', a: a * b, hint: num(a) + ' × ' + b }], fin: "f′(x) = " + fa(a * b) + 'cos ' + b + 'x' };
      if (lv === 2) return { ex: 'f(x) = ' + fa(a) + 'cos ' + b + 'x<br>f′(x) = ?·sin ' + b + 'x', steps: [
        { show: p(a) + '·(−' + b + ' sin ' + b + 'x)', q: '¿Cuál es el coeficiente delante de sen ' + b + 'x? (cuidado con el signo menos)', a: -a * b, hint: 'La derivada de cos es menos sen. ' + num(a) + ' × (−' + b + ')' }], fin: "f′(x) = " + fa(-a * b) + 'sin ' + b + 'x' };
      var c = nz(-6, 6);
      return { ex: 'f(x) = ' + fa(a) + 'sin x ' + (c < 0 ? '− ' : '+ ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'cos x<br>f′(0) = ?', steps: [
        { show: "f′(x) = " + fa(a) + 'cos x ' + M((c < 0 ? '+ ' : '− ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'sin x'), q: 'En la derivada: ¿cuál es el coeficiente delante de cos x?', a: a, hint: 'La derivada de sen es cos, y el coeficiente se mantiene.' },
        { show: "f′(0) = " + num(a) + '·cos 0 − ' + p(c) + '·sin 0', q: 'Sustituya 0 (cos 0 = 1, sen 0 = 0). f′(0) = ?', a: a, hint: 'El término con sen desaparece.' }], fin: "f′(0) = " + num(a) };
    } });

  // ---------- סבב 7: 5 יח"ל ----------
  function vec(v) { return '(' + v.map(num).join(', ') + ')'; }
  T.push({ id: 'vektor', em: '➡️', name: 'Vectores', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'u = (2, 3, 6)', t: 'Un vector es una flecha: tiene una dirección y una longitud. En el espacio se escribe con tres números: cuánto se mueve en las direcciones x, y y z.' },
      { m: '(1, 2, 3) + (4, 0, −1) = (5, 2, 2)', t: 'Suma de vectores: sume cada componente por separado. Uno más cuatro, dos más cero, tres más menos uno.' },
      { m: '|u| = √(2² + 3² + 6²) = √49 = <b class="ok">7</b>', t: 'La longitud de un vector es el teorema de Pitágoras en tres dimensiones: la raíz cuadrada de la suma de los cuadrados. Aquí es siete.' },
      { m: 'u · v = x₁x₂ + y₁y₂ + z₁z₂', t: 'Producto escalar: multiplique componente por componente y sume. Se obtiene un número, no un vector.' },
      { m: 'u · v = 0 → u ⊥ v', t: 'Si el producto escalar es cero, los vectores son perpendiculares entre sí.' },
      { m: 'cos θ = ' + F('u · v', '|u| · |v|'), t: 'Y el ángulo entre dos vectores: el producto escalar dividido entre el producto de las longitudes. Ese es el coseno del ángulo.' }
    ],
    gen: function (lv) {
      function rv() { return [R(-6, 6), R(-6, 6), R(-6, 6)]; }
      if (lv === 1) {
        var u = rv(), v = rv(), s = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
        return { ex: 'u = ' + vec(u) + ', v = ' + vec(v) + '<br>u + v = ?', steps: ['x', 'y', 'z'].map(function (c, i) { return { show: M(num(u[i]) + ' + ' + p(v[i])), q: 'La componente ' + c + ' de la suma?', a: s[i], hint: 'Sume las componentes en ' + c + '.' }; }), fin: vec(s) };
      }
      function bv() { var b = pick(BOX).slice(), m = R(1, 2); b = b.map(function (x) { return x * m * (Math.random() < .5 ? -1 : 1); }); return b.sort(function () { return Math.random() - .5; }); }
      if (lv === 2) {
        var w = bv(), sq = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        return { ex: 'u = ' + vec(w) + '<br>|u| = ?', steps: [
          { show: M(p(w[0]) + '² + ' + p(w[1]) + '² + ' + p(w[2]) + '²'), q: '¿Suma de los cuadrados = ?', a: sq, hint: (w[0] * w[0]) + ' + ' + (w[1] * w[1]) + ' + ' + (w[2] * w[2]) },
          { show: '√' + sq, q: '|u| = ?', a: Math.round(Math.sqrt(sq)), hint: 'Raíz cuadrada.' }], fin: '|u| = ' + Math.round(Math.sqrt(sq)) };
      }
      var a = bv(), b = bv(), dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], la = Math.round(Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])), lb = Math.round(Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2])), cs = dot / (la * lb), ang = Math.acos(cs) / DEG;
      return { ex: 'u = ' + vec(a) + ', v = ' + vec(b) + '<br>' + he('¿Cuál es el ángulo entre los vectores? (un dígito)'), steps: [
        { show: 'u · v = ' + M(p(a[0]) + '·' + p(b[0]) + ' + ' + p(a[1]) + '·' + p(b[1]) + ' + ' + p(a[2]) + '·' + p(b[2])), q: 'u · v = ?', a: dot, hint: 'Multiplique componente por componente y sume.' },
        { show: '|u| = √(' + p(a[0]) + '² + ' + p(a[1]) + '² + ' + p(a[2]) + '²)', q: '|u| = ?', a: la, hint: 'Raíz cuadrada de la suma de los cuadrados.' },
        { show: '|v| = √(' + p(b[0]) + '² + ' + p(b[1]) + '² + ' + p(b[2]) + '²)', q: '|v| = ?', a: lb, hint: 'Raíz cuadrada de la suma de los cuadrados.' },
        { show: 'cos θ = ' + F(num(dot), la + '·' + lb), q: 'cos θ ≈ ? (3 dígitos)', a: r3(cs), tol: 0.0015, hint: num(dot) + ' ÷ ' + la * lb },
        { show: 'θ = cos⁻¹(' + r3(cs) + ')', q: 'θ ≈ ? (grados)', a: r1(ang), tol: 0.3, hint: 'En la calculadora: Shift, luego cos.' }], fin: 'θ ≈ ' + r1(ang) + '°' };
    } });

  function cx(a, b) { return (a || !b ? num(a) : '') + (b ? (a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : ''); }
  T.push({ id: 'merukav', em: '🌀', name: 'Números complejos', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'i² = −1', t: 'Ningún número ordinario al cuadrado da menos uno. Por eso se inventó un nuevo número, i, cuyo cuadrado es igual a menos uno.' },
      { m: 'z = ' + M('3') + ' + ' + M('4') + 'i', t: 'Un número complejo es una parte real más una parte imaginaria. Aquí el tres es la parte real, y el cuatro es la parte imaginaria.' },
      { m: '(3 + 4i) + (1 − 2i) = 4 + 2i', t: 'En la suma, sume lo real con lo real y lo imaginario con lo imaginario.' },
      { m: '(2 + i)(3 + 4i) = 6 + 8i + 3i + 4' + M('i²') + '<br>= 6 − 4 + 11i = <b class="ok">2 + 11i</b>', t: 'Al multiplicar, desarrolle los paréntesis como de costumbre, y al final recuerde que i al cuadrado es menos uno. Cuatro i al cuadrado se convierte en menos cuatro.' },
      { m: '|3 + 4i| = √(3² + 4²) = <b class="ok">5</b>', t: 'El valor absoluto es la distancia al origen: la raíz cuadrada de la suma de los cuadrados. Igual que Pitágoras.' },
      { m: 'z̄ = 3 − 4i', t: 'Y el conjugado: cambie el signo de la parte imaginaria. Un número por su conjugado siempre da un número real.' }
    ],
    gen: function (lv) {
      var a = R(-7, 7), b = nz(-7, 7), c = R(-7, 7), d = nz(-7, 7);
      if (lv === 1) {
        var minus = Math.random() < .4, re = minus ? a - c : a + c, im = minus ? b - d : b + d;
        return { ex: '(' + cx(a, b) + ')' + (minus ? ' − ' : ' + ') + '(' + cx(c, d) + ')', steps: [
          { show: M(num(a) + (minus ? ' − ' : ' + ') + p(c)), q: '¿Parte real = ?', a: re, hint: 'Solo los números sin i.' },
          { show: M('(' + num(b) + (minus ? ' − ' : ' + ') + p(d) + ')i'), q: '¿Parte imaginaria (el coeficiente de i) = ?', a: im, hint: 'Solo los coeficientes de i.' }], fin: cx(re, im) };
      }
      if (lv === 2) return { ex: '(' + cx(a, b) + ')(' + cx(c, d) + ')', steps: [
        { show: M(num(a) + '·' + p(c)) + ' + ' + p(b) + 'i·' + p(d) + 'i', q: 'Primero: ' + num(a) + ' × ' + p(c) + ' = ?', a: a * c, hint: 'Real por real.' },
        { show: p(b) + '·' + p(d) + '·' + M('i²'), q: p(b) + 'i × ' + p(d) + 'i = ? (recuerde que i² = −1, escriba un número real)', a: -b * d, hint: p(b) + ' × ' + p(d) + ' = ' + b * d + ', y luego por menos uno.' },
        { show: M(num(a * c) + ' + ' + p(-b * d)), q: '¿Parte real del resultado = ?', a: a * c - b * d, hint: 'Sume los dos números reales.' },
        { show: '(' + M(num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c)) + ')i', q: '¿Parte imaginaria = ?', a: a * d + b * c, hint: 'Los términos con una sola i: ' + num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c) + '.' }], fin: cx(a * c - b * d, a * d + b * c) };
      var t = pick(TRIPLES), k = R(1, 2), x = t[0] * k * (Math.random() < .5 ? -1 : 1), y = t[1] * k * (Math.random() < .5 ? -1 : 1);
      return { ex: 'z = ' + cx(x, y) + '<br>|z| = ? &nbsp; z · z̄ = ?', steps: [
        { show: 'z̄ = ' + cx(x, -y), q: '¿Cuál es el coeficiente de i en el conjugado z̄?', a: -y, hint: 'Cambie el signo de la parte imaginaria.' },
        { show: p(x) + '² + ' + p(y) + '²', q: 'z · z̄ = ' + p(x) + '² + ' + p(y) + '² = ?', a: x * x + y * y, hint: 'Un número por su conjugado: la suma de los cuadrados.' },
        { show: '|z| = √' + (x * x + y * y), q: '|z| = ?', a: t[2] * k, hint: 'Raíz cuadrada.' }], fin: '|z| = ' + t[2] * k + ' · z·z̄ = ' + (x * x + y * y) };
    } });

  T.push({ id: 'logaritm', em: '🔍', name: 'Logaritmos y ecuaciones exponenciales', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'log₂ 8 = ?', t: 'Un logaritmo hace una pregunta: ¿a qué potencia hay que elevar la base para obtener el número?' },
      { m: '2<sup>' + M('3') + '</sup> = 8 → log₂ 8 = <b class="ok">3</b>', t: 'Dos elevado a la tres es ocho. Por lo tanto, el logaritmo en base dos de ocho es tres.' },
      { m: 'log(a·b) = log a + log b<br>log(a<sup>n</sup>) = n·log a', t: 'Dos reglas importantes: el logaritmo de un producto es la suma de los logaritmos. Y para el logaritmo de una potencia, el exponente sale delante y multiplica.' },
      { m: '3<sup>x + 1</sup> = 81 = 3<sup>' + M('4') + '</sup> → x + 1 = 4 → x = <b class="ok">3</b>', t: 'Una ecuación exponencial: escriba ambos lados con la misma base. Ochenta y uno es tres elevado a la cuarta. Entonces los exponentes son iguales, y x es tres.' },
      { m: '2<sup>x</sup> = 20 → x = ' + F('ln 20', 'ln 2') + ' ≈ <b class="ok">4.32</b>', t: 'Y cuando no hay una base común, use la calculadora: x es el logaritmo de veinte dividido entre el logaritmo de dos.' }
    ],
    gen: function (lv) {
      var b = pick([2, 3, 5, 10]), k = R(1, b === 10 ? 5 : b === 2 ? 7 : 4), N = Math.pow(b, k);
      if (lv === 1) return { ex: 'log<sub>' + b + '</sub> ' + N + ' = ?', steps: [
        { show: b + '<sup>?</sup> = ' + N, q: b + ' elevado a qué potencia da ' + N + '?', a: k, hint: 'Multiplique ' + b + ' por sí solo y cuente cuántas veces.' }], fin: k };
      if (lv === 2) {
        var c = nz(-3, 3);
        return { ex: b + '<sup>' + lin(1, c) + '</sup> = ' + N, steps: [
          { show: N + ' = ' + b + '<sup>?</sup>', q: 'Escriba ' + N + ' como potencia de ' + b + '. ¿Cuál es el exponente?', a: k, hint: b + ' elevado a qué potencia da ' + N + '?' },
          { show: lin(1, c) + ' = ' + k, q: 'Los exponentes son iguales. x = ?', a: k - c, hint: k + (c < 0 ? ' + ' + (-c) : ' − ' + c) }], fin: 'x = ' + num(k - c) };
      }
      var A = R(2, 6), base = pick([2, 3, 1.5, 1.1]), N2 = R(20, 200), rhs = N2 / A, x = Math.log(rhs) / Math.log(base);
      return { ex: A + ' · ' + base + '<sup>x</sup> = ' + N2 + '<br>' + he('(2 decimales)'), steps: [
        { show: base + '<sup>x</sup> = ' + F(N2, A), q: 'Divida entre ' + A + '. ' + base + '^x = ? (2 decimales)', a: r2(rhs), tol: 0.006, hint: N2 + ' ÷ ' + A },
        { show: 'x = ' + F('ln ' + r2(rhs), 'ln ' + base), q: 'x ≈ ?', a: r2(x), tol: 0.02, hint: 'En la calculadora: ln(' + r2(rhs) + ') ÷ ln(' + base + ').' }], fin: 'x ≈ ' + r2(x) };
    } });

  T.push({ id: 'exp-ln', em: '🧪', name: 'La derivada de e y de ln', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'e ≈ 2.718', t: 'e es un número especial, aproximadamente dos coma setenta y uno. La función e elevada a x es la única cuya derivada es igual a sí misma.' },
      { m: '(e<sup>x</sup>)′ = e<sup>x</sup> &nbsp; (e<sup>' + M('3') + 'x</sup>)′ = ' + M('3') + 'e<sup>3x</sup>', t: 'La derivada de e elevada a x es e elevada a x. Y si hay un número en el exponente, sale delante y multiplica.' },
      { m: '(ln x)′ = ' + F(1, 'x') + ' &nbsp; (ln(' + M('2') + 'x + 1))′ = ' + F(M('2'), '2x + 1'), t: 'La derivada de ln x es uno entre x. Y si hay una expresión dentro, su derivada pasa al numerador.' },
      { m: 'ln(u): u > 0', t: 'Y cuidado: ln solo está definido para números positivos. Así que el dominio es donde la expresión de adentro es positiva.' },
      { m: 'f(x) = e<sup>x</sup> − 5x<br>f′ = e<sup>x</sup> − 5 = 0 → x = ln 5', t: 'Punto extremo: iguale la derivada a cero. e elevada a x es igual a cinco, así que x es ln cinco.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = nz(-6, 6), a = nz(-5, 5), ea = 'e<sup>' + (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x</sup>';
        return { ex: 'f(x) = ' + (k === 1 ? '' : k === -1 ? '−' : num(k)) + ea + '<br>f′(x) = ?·' + ea, steps: [
          { show: p(k) + '·' + M(p(a)) + '·' + ea, q: '¿Cuál es el coeficiente delante de ' + ea.replace(/<[^>]+>/g, '') + '?', a: k * a, hint: num(k) + ' × ' + p(a) }], fin: "f′(x) = " + (k * a === 1 ? '' : k * a === -1 ? '−' : num(k * a)) + ea };
      }
      if (lv === 2) {
        var A = R(1, 5), x0 = R(-6, 4), B = -A * x0, x1 = x0 + R(1, 5), den = A * x1 + B;
        return { ex: 'f(x) = ln(' + lin(A, B) + ')<br>' + he('¿Cuál es el dominio? Y ') + "f′(" + num(x1) + ') = ?', steps: [
          { show: lin(A, B) + ' > 0', q: 'El dominio: x > ?', a: x0, hint: 'Resuelva ' + lin(A, B) + ' = 0.' },
          { show: "f′(x) = " + F(A, lin(A, B)), q: "f′(" + num(x1) + ') = ? (se admite una fracción)', a: A / den, hint: A + ' ÷ (' + lin(A, B).replace('x', '·' + p(x1)).replace(/^·/, '') + ') = ' + A + ' ÷ ' + den }], fin: 'x > ' + num(x0) + ' · ' + "f′ = " + fracVal(A, den) };
      }
      var K = R(2, 9), xm = Math.log(K), fm = K - K * xm;
      return { ex: 'f(x) = e<sup>x</sup> − ' + K + 'x<br>' + he('¿Cuál es el punto extremo? (2 decimales)'), steps: [
        { show: "f′(x) = e<sup>x</sup> − " + M(K), q: 'La derivada es e^x menos un número. ¿Cuál número?', a: K, hint: 'La derivada de ' + K + 'x es ' + K + '.' },
        { show: 'e<sup>x</sup> = ' + K + ' → x = ln ' + K, q: 'x ≈ ? (2 decimales)', a: r2(xm), tol: 0.006, hint: 'En la calculadora: ln ' + K + '.' },
        { show: 'f(ln ' + K + ') = ' + K + ' − ' + K + '·ln ' + K, q: 'y ≈ ? (2 decimales)', a: r2(fm), tol: 0.03, hint: 'e elevado a la potencia de ln ' + K + ' es exactamente ' + K + '. Entonces y = ' + K + ' − ' + K + ' × ' + r2(xm) + '.' }], fin: '(' + r2(xm) + ', ' + r2(fm) + ') ' + he('Mínimo') };
    } });

  T.push({ id: 'piramida', em: '⛺', name: 'Pirámide: arista, altura y ángulos', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L150 140 L190 110 L70 110 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M110 20 L30 140 M110 20 L150 140 M110 20 L190 110 M110 20 L70 110" stroke="#86c5e6" stroke-width="2" fill="none"/><line x1="110" y1="20" x2="110" y2="125" stroke="#dcb769" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="110" y1="125" x2="150" y2="140" stroke="#7fd1a8" stroke-width="2"/><line x1="110" y1="125" x2="90" y2="140" stroke="#ecca83" stroke-width="2"/></svg>', t: 'Una pirámide recta de base cuadrada. La línea punteada dorada es la altura: desde el vértice directamente hacia abajo hasta el centro de la base.' },
      { m: he('La mitad de la diagonal de la base:') + ' ' + F('a√2', 2), t: 'El centro de la base está en el punto medio de la diagonal. La diagonal de un cuadrado es el lado por la raíz de dos, así que la mitad es el lado por la raíz de dos dividido entre dos.' },
      { m: he('Arista lateral:') + ' √(H² + (' + F('a√2', 2) + ')²)', t: 'La arista lateral, desde el vértice hasta una esquina, es la hipotenusa de un triángulo formado por la altura y la mitad de la diagonal.' },
      { m: 'tan α = ' + F('H', F('a√2', 2)), t: 'El ángulo entre una arista lateral y la base: la altura dividida entre la mitad de la diagonal.' },
      { m: 'tan β = ' + F('H', F('a', 2)), t: 'Y el ángulo entre una cara lateral y la base: la altura dividida entre la mitad del lado, porque del punto medio de un lado al centro hay media arista.' },
      { m: 'V = ' + F('a² · H', 3), t: 'Y el volumen: el área de la base por la altura, dividido entre tres.' }
    ],
    gen: function (lv) {
      var a = 2 * R(2, 8), H = R(3, 15);
      if (lv === 1) {
        var tb = H / (a / 2), ang = Math.atan(tb) / DEG;
        return { ex: he('Pirámide cuadrangular: lado de la base ' + a + ', altura ' + H + '. ¿Cuál es el ángulo entre una cara lateral y la base? (1 decimal)'), steps: [
          { show: F(a, 2), q: '¿La mitad del lado = ?', a: a / 2, hint: a + ' ÷ 2' },
          { show: 'tan β = ' + F(H, a / 2), q: 'tan β ≈ ? (3 decimales)', a: r3(tb), tol: 0.0015, hint: H + ' ÷ ' + a / 2 },
          { show: 'β = tan⁻¹(' + r3(tb) + ')', q: 'β ≈ ? (grados)', a: r1(ang), tol: 0.2, hint: 'En la calculadora: Shift y luego tan.' }], fin: 'β ≈ ' + r1(ang) + '°' };
      }
      var hd = a * Math.SQRT2 / 2;
      if (lv === 2) {
        var edge = Math.sqrt(H * H + r1(hd) * r1(hd));
        return { ex: he('Pirámide cuadrangular: lado de la base ' + a + ', altura ' + H + '. ¿Cuál es la longitud de la arista lateral? (1 decimal)'), steps: [
          { show: F(a + '√2', 2), q: 'Mitad de la diagonal de la base ≈ ? (1 decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
          { show: '√(' + H + '² + ' + r1(hd) + '²)', q: 'Arista lateral ≈ ?', a: r1(edge), tol: 0.11, hint: (H * H) + ' + ' + r2(r1(hd) * r1(hd)) + ', y luego saque la raíz cuadrada.' }], fin: '≈ ' + r1(edge) };
      }
      var Hh = 3 * R(1, 5), V = a * a * Hh / 3, ta = Hh / r1(hd), angA = Math.atan(Hh / hd) / DEG;
      return { ex: he('Pirámide cuadrangular: lado ' + a + ', altura ' + Hh + '. ¿Cuál es el volumen y cuál es el ángulo entre una arista lateral y la base?'), steps: [
        { show: 'V = ' + F(a + '² · ' + Hh, 3), q: 'Volumen = ?', a: V, hint: a * a + ' × ' + Hh + ' ÷ 3' },
        { show: F(a + '√2', 2), q: 'Mitad de la diagonal de la base ≈ ? (1 decimal)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
        { show: 'tan α = ' + F(Hh, r1(hd)), q: 'tan α ≈ ? (3 cifras)', a: r3(ta), tol: 0.004, hint: Hh + ' ÷ ' + r1(hd) },
        { show: 'α = tan⁻¹(' + r3(ta) + ')', q: 'α ≈ ? (grados)', a: r1(angA), tol: 0.3, hint: 'En la calculadora: Shift y luego tan.' }], fin: 'V = ' + V + ' · α ≈ ' + r1(angA) + '°' };
    } });

  // השיוך לשאלונים (q) נקבע לפי השאלונים של תשפ"ז, ישירות בכל נושא

  // ---------- סבב 8: גאומטריה במישור ונושאים שנשארו ----------
  var CIRC = '<svg viewBox="0 0 200 180" class="mx-svg" aria-hidden="true"><circle cx="100" cy="95" r="70" fill="none" stroke="#86c5e6" stroke-width="2"/><circle cx="100" cy="95" r="3" fill="#eef1f8"/><path d="M45 52 L100 95 L155 52" fill="none" stroke="#dcb769" stroke-width="2.5"/><path d="M45 52 L100 165 L155 52" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><text x="92" y="86" fill="#dcb769" font-size="13">2α</text><text x="94" y="150" fill="#7fd1a8" font-size="13">α</text><text x="104" y="102" fill="#a1abc2" font-size="10">O</text></svg>';
  T.push({ id: 'dimyon', em: '🪞', name: 'Triángulos semejantes', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: '△ABC ∼ △DEF', t: 'Dos triángulos son semejantes si tienen los mismos ángulos. Entonces son la misma forma en distinto tamaño, como una foto ampliada.' },
      { m: F('DE', 'AB') + ' = ' + F('EF', 'BC') + ' = ' + F('DF', 'AC') + ' = ' + M('k'), t: 'En triángulos semejantes, todos los lados correspondientes están en la misma razón. Esta razón se llama razón de semejanza, k.' },
      { m: 'AB = 4, DE = 10 → k = 2.5<br>BC = 6 → EF = 6 · 2.5 = <b class="ok">15</b>', t: 'Si un lado de cuatro pasó a ser diez, la razón es dos y medio. Entonces un lado de seis pasa a ser quince.' },
      { m: he('Razón de áreas') + ' = k²', t: 'Y cuidado: el área crece según la razón de semejanza al cuadrado. Si los lados se duplicaron, el área es cuatro veces mayor.' },
      { m: 'DE ∥ BC → ' + F('AD', 'AB') + ' = ' + F('DE', 'BC'), t: 'Un caso importante: una recta paralela a un lado dentro de un triángulo crea un triángulo pequeño semejante al grande. Es el teorema de Thales extendido.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), m = R(1, 3), k = pick([2, 3, 1.5, 2.5, 4]), s1 = t[0] * m * 2, s2 = t[1] * m * 2;
        return { ex: he('△ABC ∼ △DEF. ‏AB = ' + s1 + ', ‏BC = ' + s2 + ', ‏DE = ' + s1 * k + '. ¿Cuánto mide EF?'), steps: [
          { show: 'k = ' + F(s1 * k, s1), q: 'Razón de semejanza k = ?', a: k, hint: s1 * k + ' ÷ ' + s1 },
          { show: 'EF = ' + s2 + ' · ' + k, q: 'EF = ?', a: s2 * k, hint: 'El lado correspondiente por k.' }], fin: 'EF = ' + s2 * k };
      }
      if (lv === 2) {
        var d = R(2, 8), e = R(2, 8), kk = R(1, 4), BC = kk * (d + e), DE = kk * d;
        return { ex: he('En el triángulo ABC, DE ∥ BC. AD = ' + d + ', ‏DB = ' + e + ', ‏BC = ' + BC + '. ¿Cuánto mide DE?'), steps: [
          { show: 'AB = ' + d + ' + ' + e, q: 'AB = ?', a: d + e, hint: 'AD más DB.' },
          { show: F('AD', 'AB') + ' = ' + F(d, d + e), q: 'DE = BC × AD ÷ AB = ?', a: DE, hint: BC + ' × ' + d + ' ÷ ' + (d + e) }], fin: 'DE = ' + DE };
      }
      var a = R(2, 9), b = a * pick([2, 3, 4]), S = R(3, 20), K = b / a;
      return { ex: he('Dos triángulos semejantes. Un lado del triángulo pequeño es ' + a + ', y el lado correspondiente del grande es ' + b + '. El área del pequeño es ' + S + '¿Cuál es el área de la grande?'), steps: [
        { show: 'k = ' + F(b, a), q: 'k = ?', a: K, hint: b + ' ÷ ' + a },
        { show: 'k² = ' + K + '²', q: 'Razón de áreas k² = ?', a: K * K, hint: 'El área crece en el cuadrado de la razón de semejanza.' },
        { show: S + ' · ' + K * K, q: 'Área de la grande = ?', a: S * K * K, hint: 'Multiplicación.' }], fin: S * K * K };
    } });

  T.push({ id: 'zaviot-maagal', em: '🎯', name: 'Ángulos en una circunferencia', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: CIRC, t: 'Un ángulo central, cuyo vértice está en el centro de la circunferencia, es el doble de grande que un ángulo inscrito que abarca el mismo arco.' },
      { m: he('Inscrito en un diámetro') + ' = <b class="ok">90°</b>', t: 'Un caso especial: un ángulo inscrito que abarca un diámetro siempre es un ángulo recto, de noventa grados. Esto se debe a que el ángulo central correspondiente mide ciento ochenta.' },
      { m: he('Los ángulos inscritos en el mismo arco son iguales'), t: 'Todos los ángulos inscritos que abarcan el mismo arco son iguales entre sí.' },
      { m: he('Cuadrilátero cíclico:') + ' α + γ = 180°', t: 'En un cuadrilátero con todos sus vértices sobre la circunferencia, los ángulos opuestos suman ciento ochenta.' },
      { m: he('Tangente ⊥ radio'), t: 'Y una tangente a una circunferencia es perpendicular al radio en el punto de tangencia.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ins = R(15, 85), toCentral = Math.random() < .5;
        return toCentral ? { ex: he('Un ángulo inscrito de ' + ins + '° abarca un arco. ¿Cuál es el ángulo central que abarca el mismo arco?'), steps: [
          { show: '2 · ' + ins + '°', q: 'Ángulo central = ?', a: 2 * ins, hint: 'El ángulo central es el doble del ángulo inscrito.' }], fin: 2 * ins + '°' }
          : { ex: he('Un ángulo central de ' + 2 * ins + '°. ¿Cuál es un ángulo inscrito que abarca el mismo arco?'), steps: [
          { show: F(2 * ins + '°', 2), q: 'Ángulo inscrito = ?', a: ins, hint: 'El ángulo inscrito es la mitad del ángulo central.' }], fin: ins + '°' };
      }
      if (lv === 2) {
        var al = R(40, 140), be = R(40, 140);
        return { ex: he('En el cuadrilátero cíclico ABCD: ∠A = ' + al + '°, ‏∠B = ' + be + '°. ¿Cuánto mide ∠C y cuánto mide ∠D?'), steps: [
          { show: '∠C = 180° − ' + al + '°', q: '∠C = ?', a: 180 - al, hint: 'C está opuesto a A.' },
          { show: '∠D = 180° − ' + be + '°', q: '∠D = ?', a: 180 - be, hint: 'D está opuesto a B.' }], fin: '∠C = ' + (180 - al) + '°, ∠D = ' + (180 - be) + '°' };
      }
      var x = R(15, 75);
      return { ex: he('AB es un diámetro de una circunferencia, C es un punto de la circunferencia. ∠CAB = ' + x + '°. ¿Cuánto mide ∠ABC y cuánto mide el ángulo central ∠COB?'), steps: [
        { show: '∠ACB', q: '¿Cuántos grados mide ∠ACB?', a: 90, hint: 'Un ángulo inscrito que abarca un diámetro.' },
        { show: '∠ABC = 180° − 90° − ' + x + '°', q: '∠ABC = ?', a: 90 - x, hint: 'Los ángulos de un triángulo suman 180°.' },
        { show: '∠COB = 2 · ∠CAB', q: '∠COB = ?', a: 2 * x, hint: '∠CAB es un ángulo inscrito en el arco CB, y el ángulo central es el doble de grande.' }], fin: '∠ABC = ' + (90 - x) + '°, ∠COB = ' + 2 * x + '°' };
    } });

  T.push({ id: 'parametr', em: '🎛️', name: 'Análisis de funciones con parámetro', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² + ' + M('a') + 'x + 3', t: 'A veces una función contiene una letra, un parámetro, cuyo valor desconocemos. Se nos dan datos sobre la gráfica y, a partir de ellos, hallamos el parámetro.' },
      { m: he('Extremo en ') + 'x = 2 → f′(2) = 0', t: 'Por ejemplo: se dice que hay un extremo cuando x vale dos. En un punto extremo la derivada es cero.' },
      { m: 'f′(x) = 2x + a → 2·2 + a = 0 → a = <b class="ok">−4</b>', t: 'Derive, sustituya dos e iguale a cero. Cuatro más a es igual a cero, así que a es igual a menos cuatro.' },
      { m: he('Pendiente de la tangente en ') + 'x₀ = m → f′(x₀) = m', t: 'El mismo método: si se da la pendiente de una tangente, iguale la derivada en ese punto a esa pendiente.' },
      { m: he('El punto en la gráfica') + ' → f(x₀) = y₀', t: 'Y si se dice que un punto pertenece a la gráfica, sustitúyalo en la propia función.' }
    ],
    gen: function (lv) {
      var x0 = nz(-4, 4);
      if (lv === 1) {
        var c = R(-9, 9);
        return { ex: 'f(x) = x² + ax ' + (c < 0 ? '− ' + (-c) : '+ ' + c) + '<br>' + he('La función tiene un extremo en ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2x + a → f′(" + num(x0) + ') = ' + M('2·' + p(x0)) + ' + a', q: '¿Cuánto es 2 × ' + p(x0) + '?', a: 2 * x0, hint: 'Multiplicación.' },
          { show: num(2 * x0) + ' + a = 0', q: 'a = ?', a: -2 * x0, hint: 'Páselo al otro lado.' }], fin: 'a = ' + num(-2 * x0) };
      }
      if (lv === 2) {
        var A = nz(-4, 4), B = -2 * A * x0;
        return { ex: 'f(x) = ax² ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + 'x<br>' + he('La función tiene un extremo en ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2ax " + (B < 0 ? '− ' : '+ ') + Math.abs(B), q: 'Sustituya x = ' + num(x0) + ': f′ = ?·a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + '. ¿Cuál es el coeficiente de a?', a: 2 * x0, hint: '2 × ' + p(x0) },
          { show: num(2 * x0) + 'a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + ' = 0', q: 'a = ?', a: A, hint: num(-B) + ' ÷ ' + p(2 * x0) }], fin: 'a = ' + num(A) };
      }
      var cc = R(-9, 9), aa = -3 * x0 * x0;
      return { ex: 'f(x) = x³ + ax ' + (cc < 0 ? '− ' + (-cc) : '+ ' + cc) + '<br>' + he('La función tiene un extremo en ') + 'x = ' + num(x0) + '. ¿Cuánto vale a y dónde está el segundo punto extremo?', steps: [
        { show: "f′(x) = 3x² + a → 3·" + p(x0) + '² + a = 0', q: '3 × ' + p(x0) + '² = ?', a: 3 * x0 * x0, hint: 'Primero el cuadrado: ' + x0 * x0 + '.' },
        { show: num(3 * x0 * x0) + ' + a = 0', q: 'a = ?', a: aa, hint: 'Páselo al otro lado.' },
        { show: '3x² ' + (aa < 0 ? '− ' + (-aa) : '+ ' + aa) + ' = 0', q: '¿Cuál es la x del segundo punto extremo?', a: -x0, hint: 'x² = ' + x0 * x0 + ', y hay dos soluciones.' }], fin: 'a = ' + num(aa) + ' · x = ' + num(-x0) };
    } });

  var IND = [
    { name: '1 + 3 + 5 + ... + (2n − 1) = n²', term: function (n) { return 2 * n - 1; }, S: function (n) { return n * n; }, Sname: 'n²' },
    { name: '1 + 2 + 3 + ... + n = ' + F('n(n + 1)', 2), term: function (n) { return n; }, S: function (n) { return n * (n + 1) / 2; }, Sname: 'n(n+1)/2' },
    { name: '1 + 2 + 4 + ... + 2<sup>n − 1</sup> = 2<sup>n</sup> − 1', term: function (n) { return Math.pow(2, n - 1); }, S: function (n) { return Math.pow(2, n) - 1; }, Sname: '2ⁿ − 1' }];
  T.push({ id: 'induktzia', em: '🁢', name: 'Inducción', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '🁢🁢🁢🁢🁢', t: 'La inducción es como una fila de fichas de dominó. Si cae la primera, y cada una que cae derriba a la siguiente, entonces caen todas.' },
      { m: he('Paso 1: verificar para ') + 'n = 1', t: 'El primer paso: verifique que la afirmación es verdadera para n igual a uno. Esta es la primera ficha.' },
      { m: he('Paso 2: suponer para ') + 'n = k ' + he('y demostrar para ') + 'n = k + 1', t: 'El segundo paso: suponga que la afirmación es verdadera para algún número k, y demuestre que entonces también lo es para k más uno. Cada ficha derriba a la siguiente.' },
      { m: '1 + 3 + ... + (2k − 1) = k²<br>k² + (2k + 1) = (k + 1)² ✓', t: 'Por ejemplo, la suma de los números impares. Si hasta k la suma es k al cuadrado, sume el siguiente término, dos k más uno, y obtendrá exactamente k más uno al cuadrado.' },
      { m: he('En la práctica: verifique el paso con números'), t: 'En la práctica verificaremos este paso con números reales, para ver por qué funciona.' }
    ],
    gen: function (lv) {
      var f = IND[lv - 1], k = R(3, lv === 3 ? 7 : 9);
      return { ex: he('La afirmación:') + ' ' + f.name + '<br>' + he('Verifique el paso de inducción para k = ' + k), steps: [
        { show: 'n = 1', q: 'Verifique para n = 1: ¿cuál es el lado derecho (la fórmula)?', a: f.S(1), hint: 'Sustituya 1 en la fórmula ' + f.Sname + '.' },
        { show: 'S(' + k + ') = ' + f.Sname.replace(/n/g, k), q: 'Suponga que es verdadera para k = ' + k + '. ¿Cuánto da la suma según la fórmula?', a: f.S(k), hint: 'Sustituya ' + k + ' en la fórmula.' },
        { show: he('Término número ' + (k + 1)), q: '¿Cuál es el siguiente término, el número ' + (k + 1) + '?', a: f.term(k + 1), hint: 'Sustituya ' + (k + 1) + ' en la expresión del término.' },
        { show: f.S(k) + ' + ' + f.term(k + 1), q: 'Súmelos. ¿Cuál es la nueva suma?', a: f.S(k) + f.term(k + 1), hint: 'Suma.' },
        { show: f.Sname.replace(/n/g, k + 1), q: '¿Y qué da la fórmula para n = ' + (k + 1) + '? (debería obtener el mismo número)', a: f.S(k + 1), hint: 'Sustituya ' + (k + 1) + '.' }], fin: f.S(k) + ' + ' + f.term(k + 1) + ' = ' + f.S(k + 1) + ' ✓' };
    } });

  T.push({ id: 'nefach-sivuv', em: '🏺', name: 'Volumen de un sólido de revolución', grade: '', bg: 1, q: [],
    lesson: [
      { m: 'V = π ∫<sub>a</sub><sup>b</sup> f(x)² dx', t: 'Al girar el área bajo una gráfica alrededor del eje x, se obtiene un sólido, como una vasija en el torno de un alfarero. Su volumen: pi por la integral de la función al cuadrado.' },
      { m: he('Cada rebanada es un círculo:') + ' π·f(x)²', t: '¿Por qué? Cada rebanada delgada del sólido es un círculo cuyo radio es f de x. Su área es pi r al cuadrado. Sume todas las rebanadas y eso es la integral.' },
      { m: 'f(x) = √x, 0 ≤ x ≤ 4<br>V = π∫<sub>0</sub><sup>4</sup> x dx = π·8 = <b class="ok">8π</b>', t: 'Ejemplo: la raíz cuadrada de x, de cero a cuatro. Al cuadrado, es simplemente x. La integral: x al cuadrado entre dos, que en cuatro da ocho. El volumen: ocho pi.' },
      { m: he('Cilindro:') + ' f(x) = r → V = πr²·h', t: 'Y una comprobación: una función constante crea un cilindro, y la fórmula da exactamente el volumen del cilindro.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = R(1, 6), b = 2 * R(1, 4);
        return { ex: 'f(x) = √(' + lin(k, 0) + '), 0 ≤ x ≤ ' + b + '<br>' + he('¿Cuál es el volumen? (escriba el número delante de π)'), steps: [
          { show: 'f(x)² = ' + lin(k, 0), q: 'f(x)² = ?·x. ¿Cuál es el coeficiente?', a: k, hint: 'Al elevar al cuadrado se cancela la raíz cuadrada.' },
          { show: '∫<sub>0</sub><sup>' + b + '</sup> ' + lin(k, 0) + ' dx = ' + F(k + 'x²', 2), q: 'La integral de 0 a ' + b + ' = ?', a: k * b * b / 2, hint: k + ' × ' + b + '² ÷ 2' }], fin: 'V = ' + k * b * b / 2 + 'π' };
      }
      if (lv === 2) {
        var r = R(1, 6), a0 = R(0, 3), b2 = a0 + R(1, 6);
        return { ex: 'f(x) = ' + r + ', ' + a0 + ' ≤ x ≤ ' + b2 + '<br>' + he('¿Cuál es el volumen? (el número delante de π)'), steps: [
          { show: 'f(x)² = ' + r + '²', q: 'f(x)² = ?', a: r * r, hint: r + ' × ' + r },
          { show: b2 + ' − ' + a0, q: 'Longitud del intervalo (la altura del cilindro) = ?', a: b2 - a0, hint: 'El límite superior menos el límite inferior.' },
          { show: 'π · ' + r * r + ' · ' + (b2 - a0), q: 'El número delante de π = ?', a: r * r * (b2 - a0), hint: 'Multiplicación.' }], fin: 'V = ' + r * r * (b2 - a0) + 'π' };
      }
      var B = 3 * R(1, 3);
      return { ex: 'f(x) = x, 0 ≤ x ≤ ' + B + '<br>' + he('¿Cuál es el volumen? (el número delante de π, y luego aproximadamente)'), steps: [
        { show: '∫<sub>0</sub><sup>' + B + '</sup> x² dx = ' + F('x³', 3), q: 'La integral de 0 a ' + B + ' = ?', a: B * B * B / 3, hint: B + '³ ÷ 3' },
        { show: 'V = ' + B * B * B / 3 + 'π', q: 'V ≈ ? (1 decimal, π ≈ 3.14159)', a: r1(Math.PI * B * B * B / 3), tol: 0.11, hint: B * B * B / 3 + ' × 3.14159' }], fin: 'V = ' + B * B * B / 3 + 'π ≈ ' + r1(Math.PI * B * B * B / 3) };
    } });

  // סדר הרשימה לפי כיתות
  var ORD = ['kefel', 'hiluk', 'seder', 'shetach', 'asroni', 'shvarim', 'kefel-shvarim', 'memutza', 'achuzim', 'yachas', 'histabrut', 'pilug', 'mishvaa', 'chezkot', 'kav', 'pitagoras', 'maarechet', 'shorashim', 'sidra', 'merchak', 'parabola', 'trigo', 'gdila', 'stiya', 'nigzeret', 'mashik', 'kitzon', 'integral', 'maagal', 'normalit', 'handasit', 'sinusim', 'etz', 'tnua', 'rationalit', 'shoresh-f', 'merchav', 'trig-nigzeret', 'piramida', 'vektor', 'merukav', 'logaritm', 'exp-ln', 'dimyon', 'zaviot-maagal', 'parametr', 'induktzia', 'nefach-sivuv'];
  T.forEach(function (t) { if (t.bg) t.grade = 'Examen ' + t.q.join(' · '); });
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
  lq({ id: 'lq-normal', em: '🔔', name: 'Distribución normal', topic: 'normalit', gen: function () {
    var c = pick([['El peso de una bolsa de café llenada por una máquina en una fábrica', 'Gramos', 240, 260, 4, 8, 'las bolsas', 'bolsas', 1], ['La estatura de adolescentes de 17 años en cierta ciudad', 'cm', 168, 176, 5, 8, 'los adolescentes', 'adolescentes', 0], ['El tiempo de viaje de un autobús en cierta ruta', 'Minutos', 35, 50, 3, 6, 'los viajes', 'viajes', 1], ['La puntuación en un examen nacional', 'Puntos', 62, 70, 6, 10, 'los examinados', 'examinados', 0]]);
    var mu = R(c[2], c[3]), sd = R(c[4], c[5]), u = c[1], N = pick([400, 500, 800, 1000, 1200, 2000]);
    var k = pick([1, 2]), up = Math.random() < .5, pA = k === 1 ? 15.87 : 2.27, v = up ? mu + k * sd : mu - k * sd, p = pA / 100;
    var rg = pick([[-1, 1, 68.26], [-2, 1, 81.85], [-1, 2, 81.85], [-2, 2, 95.44], [0, 2, 47.72], [-2, 0, 47.72]]);
    var lo = mu + rg[0] * sd, hi = mu + rg[1] * sd, g = pick([[2.27, -2], [15.87, -1], [15.87, 1], [2.27, 2]]), w = mu + g[1] * sd;
    var cmp = function (gt) { return gt ? 'mayor que ' : 'menor que '; };
    return { ex: c[0] + ' se distribuye normalmente, con una media de ' + mth(mu) + ' ' + u + ' y una desviación estándar de ' + mth(sd) + ' ' + u + '.<br>Use la gráfica de la distribución normal de las hojas de fórmulas.', steps: [
      P('U', 'P(X ' + (up ? '>' : '<') + ' ' + v + ')', '¿Qué porcentaje de ' + c[6] + ' tiene un valor ' + cmp(up) + mth(v) + ' ' + u + '?', pA, 'Calcule cuántas desviaciones estándar se aleja el valor de la media, y sume los porcentajes de la gráfica.', { tol: 0.02 }),
      P('b (1)', 'P(' + lo + ' < X < ' + hi + ')', '¿Qué porcentaje de ' + c[6] + ' está entre ' + mth(lo) + ' Para ' + mth(hi) + ' ' + u + '?', rg[2], 'Convierta cada valor en un número de desviaciones estándar respecto de la media, y sume las franjas que hay entre ellos.', { tol: 0.02 }),
      P('b (2)', N + ' · ' + rg[2] + '%', 'Verificamos ' + mth(N) + ' ' + c[7] + '. ¿Cuál es el número esperado de ' + c[7] + ' con un valor entre ' + mth(lo) + ' Para ' + mth(hi) + ' ' + u + '?', N * rg[2] / 100, 'Multiplique el número de ' + c[6] + ' por el porcentaje de la parte b (1).', { tol: 1 }),
      P('C', 'P(X ' + (g[1] > 0 ? '>' : '<') + ' w) = ' + g[0] + '%', 'Se sabe que ' + mth(g[0] + '%') + ' de ' + c[6] + ' tiene un valor ' + cmp(g[1] > 0) + mth('w') + '. Halle ' + mth('w') + '.', w, 'Busque en la gráfica cuántas desviaciones estándar corresponden a este porcentaje.'),
      P('D', '2 · p · (1 − p)', 'Elegimos al azar 2 ' + c[7] + '. ¿Cuál es la probabilidad de que exactamente ' + (c[8] ? 'uno de ellos' : 'uno de ellos') + ' tiene un valor ' + cmp(up) + mth(v) + ' ' + u + '? (4 decimales)', 2 * p * (1 - p), 'p es la probabilidad de la parte a (como decimal). Exactamente uno: p(1 − p) + (1 − p)p.', { tol: 0.001 })] };
  } });

  lq({ id: 'lq-regression', em: '📍', name: 'Recta de regresión y correlación', topic: 'regresia', gen: function () {
    var pos = Math.random() < .5, h = pick([2, 4]), x0 = pos ? R(14, 20) : R(20, 30), b1 = pos ? R(2, 5) : -R(2, 4), b0 = pos ? R(5, 30) : R(200, 260);
    var cx = pos ? ['Temperatura al mediodía (°C)', 'Cantidad de helados vendidos', 'Un quiosco cerca de la playa registró, durante seis días, la temperatura al mediodía (x) y la cantidad de helados vendidos ese día (y).'] : ['Precio de la entrada (₪)', 'Cantidad de entradas vendidas', 'Un teatro probó seis precios distintos de entrada para una obra (x), y registró cuántas entradas se vendieron cada noche (y).'];
    var sc = R(3, 6), e = shuf([-2, -1, 0, 0, 1, 2]).map(function (v) { return v * sc; }), xs = [], ys = [], i;
    for (i = 0; i < 6; i++) { xs.push(x0 + i * h); ys.push(b0 + b1 * xs[i] + e[i]); }
    var mx = x0 + 2.5 * h, my = b0 + b1 * mx, sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < 6; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); sxy += (xs[i] - mx) * (ys[i] - my); }
    var sx = rd(Math.sqrt(sxx / 6), 2), sy = rd(Math.sqrt(syy / 6), 2), r = rd(sxy / Math.sqrt(sxx * syy), 3);
    if (Math.abs(r) < 0.75 || Math.abs(r) > 0.985) return LQ['lq-regression'].gen(); // מתאם חזק אבל לא מושלם, כמו בבחינות
    var slope = r * sy / sx, sl2 = rd(slope, 2), icp = my - sl2 * mx, xq = x0 + h * R(0, 4) + h / 2;
    return { ex: cx[2] + lqT([['x · ' + cx[0]].concat(xs), ['y · ' + cx[1]].concat(ys)]), steps: [
      P('a (1)', 'x̄ = Σx / 6', 'Halle la media de x.', mx, 'Sume los seis valores y divídalos entre 6.'),
      P('a (2)', 'ȳ = Σy / 6', 'Halle la media de y.', my, 'Sume los seis valores y divídalos entre 6.'),
      P('En el ', 'b = r · σ<sub>y</sub> / σ<sub>x</sub>', 'Halle la pendiente de la recta de regresión de y sobre x (2 decimales).', slope, 'Multiplique r por σy y divida entre σx.', { tol: 0.03, given: 'Dado: ' + mth('σ<sub>x</sub> = ' + sx) + ', ' + mth('σ<sub>y</sub> = ' + sy) + ', ' + mth('r = ' + num(r)) + '.' }),
      P('C', 'a = ȳ − b · x̄', 'Halle la ordenada al origen de la recta de regresión (el valor a en la ecuación y = bx + a).', icp, 'Sustituya el punto de medias (x̄, ȳ), que siempre está sobre la recta de regresión.', { tol: 0.4 }),
      P('D', 'ŷ = b · ' + xq + ' + a', 'Según la recta de regresión, ¿cuál es el valor esperado de y cuando x = ' + mth(xq) + '?', icp + sl2 * xq, 'Sustituya x en la ecuación de la recta de regresión.', { tol: 0.6 })] };
  } });

  lq({ id: 'lq-prob-tree', em: '🌳', name: 'Probabilidad: diagramas de árbol y probabilidad condicional', topic: 'etz', gen: function () {
    var pA = pick([20, 30, 40, 60, 70]), qA = R(5, 9) * 10, qB; do { qB = R(4, 8) * 10; } while (qB === qA);
    var both = pA * qA, pass = both + (100 - pA) * qB, pp = pass / 10000;
    var c = pick([['estudia en la especialidad de ciencias', 'aprobó el examen de ubicación para el programa de honores', 'aprobó el examen de ubicación', 'estudia en la especialidad de ciencias'], ['llega a la escuela en autobús', 'llega a tiempo a la primera hora de clase', 'llega a tiempo a la primera hora de clase', 'llega en autobús'], ['participa en un club deportivo', 'aprobó la prueba de condición física', 'aprobó la prueba de condición física', 'participa en un club deportivo']]);
    return { ex: 'En una escuela grande, ' + mth(pA + '%') + ' de los estudiantes ' + c[0] + '.<br>De los estudiantes que ' + c[0] + ', ' + mth(qA + '%') + ' ' + c[1] + '.<br>De los estudiantes restantes, ' + mth(qB + '%') + ' ' + c[1] + '.<br>Se elige un estudiante al azar.', steps: [
      P('U', pA / 100 + ' · ' + qA / 100, '¿Cuál es la probabilidad de que el estudiante ' + c[3] + ' y también ' + c[2] + '?', both / 10000, 'Multiplique a lo largo de la rama del árbol.'),
      P('En el ', 'P(' + c[2] + ')', '¿Cuál es la probabilidad de que el estudiante ' + c[2] + '?', pp, 'Sume las dos ramas en las que el estudiante ' + c[2] + '.'),
      PF('C', 'P(A | B) = P(A ∩ B) / P(B)', 'Se sabe que el estudiante elegido ' + c[2] + '. ¿Cuál es la probabilidad de que este estudiante ' + c[3] + '?', both, pass, 'Divida la respuesta de la parte a entre la respuesta de la parte b.', { tol: 0.005 }),
      P('D', '2 · p · (1 − p)', 'Se eligen 2 estudiantes al azar. ¿Cuál es la probabilidad de que exactamente uno de ellos ' + c[2] + '? (4 decimales)', 2 * pp * (1 - pp), 'p es la respuesta de la parte b. Exactamente uno: p(1 − p) + (1 − p)p.', { tol: 0.0006 })] };
  } });

  lq({ id: 'lq-bernoulli', em: '🎯', name: 'Fórmula de Bernoulli', topic: 'bernoulli', gen: function () {
    var p = pick([.2, .3, .4, .6, .7, .8]), n = pick([4, 5, 6]), k = R(1, n - 1);
    var pk = choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k), p1 = 1 - Math.pow(1 - p, n), m = Math.ceil(Math.log(0.01) / Math.log(1 - p) - 1e-9);
    return { ex: 'Una jugadora de baloncesto anota cada tiro libre con probabilidad ' + mth(p) + ', de forma independiente de sus otros tiros.<br>En un partido lanza ' + mth(n) + ' tiros libres.', steps: [
      P('U', 'P(X = ' + k + ') = C(' + n + ',' + k + ') · ' + p + '<sup>' + k + '</sup> · ' + rd(1 - p, 1) + '<sup>' + (n - k) + '</sup>', '¿Cuál es la probabilidad de que anote exactamente ' + mth(k) + ' tiros? (3 decimales)', pk, 'Fórmula de Bernoulli: el número de combinaciones por p elevado a los éxitos por (1 − p) elevado a los fracasos.', { tol: 0.0011 }),
      P('En el ', '1 − P(X = 0)', '¿Cuál es la probabilidad de que anote al menos un tiro? (3 decimales)', p1, 'El complemento de "al menos uno" es "ninguno".', { tol: 0.0011 }),
      P('C', 'P(X = ' + k + ' | X ≥ 1)', 'Se sabe que anotó al menos un tiro. ¿Cuál es la probabilidad de que haya anotado exactamente ' + mth(k) + '? (3 decimales)', pk / p1, 'Divida la respuesta de la parte a entre la respuesta de la parte b.', { tol: 0.002 }),
      P('D', '1 − ' + rd(1 - p, 1) + '<sup>m</sup> > 0.99', '¿Cuál es el menor número de tiros que debe lanzar para que la probabilidad de anotar al menos uno sea mayor que 0.99?', m, 'Resuelva ' + rd(1 - p, 1) + '^m < 0.01 usando logaritmos, y redondee hacia arriba.')] };
  } });

  lq({ id: 'lq-cards', em: '🃏', name: 'Probabilidad: elegir cartas', topic: 'histabrut', gen: function () {
    var n = R(3, 5), m = R(2, 4), pairs = [], i, j;
    for (i = 1; i <= n; i++) for (j = 0; j < m; j++) pairs.push([i, j]);
    var N = n * m, x = R(1, n), y = R(0, m - 1), same = pairs.filter(function (q) { return q[0] === q[1]; }).length;
    var sums = {}; pairs.forEach(function (q) { sums[q[0] + q[1]] = (sums[q[0] + q[1]] || 0) + 1; });
    var ss = Object.keys(sums).filter(function (s) { return sums[s] >= 2; }), s = +(ss.length ? pick(ss) : pick(Object.keys(sums)));
    var t = R(3, n + m - 2), ge = pairs.filter(function (q) { return q[0] + q[1] >= t; }).length;
    var cards = function (a) { return a.map(function (v) { return '<b style="display:inline-block;border:1px solid currentColor;border-radius:6px;padding:0 .4em;margin:0 .1em">' + v + '</b>'; }).join(''); };
    var A = [], B = []; for (i = 1; i <= n; i++) A.push(i); for (j = 0; j < m; j++) B.push(j);
    return { ex: 'Roni tiene ' + mth(n) + ' cartas: ' + mth(cards(A)) + '. Shira tiene ' + mth(m) + ' cartas: ' + mth(cards(B)) + '.<br>Roni elige al azar una de sus cartas, y luego Shira elige al azar una de las suyas.', steps: [
      PF('U', 'P = ' + F(1, n) + ' · ' + F(1, m), '¿Cuál es la probabilidad de que Roni elija la carta ' + mth(x) + ' y Shira elija la carta ' + mth(y) + '?', 1, N, 'Multiplique las dos probabilidades, porque las elecciones son independientes.'),
      PF('En el ', 'Número de pares: ' + n + ' · ' + m + ' = ' + N, '¿Cuál es la probabilidad de que ambos elijan una carta con el mismo número?', same, N, 'Cuente los pares con números iguales y divídalos entre el número total de pares.'),
      PF('C', 'Suma = ' + s, '¿Cuál es la probabilidad de que la suma de los dos números sea ' + mth(s) + '?', sums[s], N, 'Haga una tabla con todos los pares y cuente los que suman ' + s + '.'),
      PF('D', '¿Suma ≥ ' + t, '¿Cuál es la probabilidad de que la suma de los dos números sea ' + mth(t) + ' o más?', ge, N, 'En la tabla, cuente los pares cuya suma sea ' + t + ' o más.')] };
  } });

  lq({ id: 'lq-seker', em: '📋', name: 'Datos de una tabla y una encuesta', topic: 'histabrut', gen: function () {
    var by = R(15, 60), bn = R(15, 60), gy = R(15, 60), gn = R(15, 60), N = by + bn + gy + gn;
    var qq = pick(['¿Hace voluntariado en la comunidad?', '¿Camina hasta la escuela?', '¿Practica deporte al menos dos veces por semana?']);
    return { ex: 'En una encuesta escolar, se preguntó a estudiantes de 11.º grado: "' + qq + '". Los resultados están en la tabla:' + lqT([['', 'Sí', 'No'], ['Niños', by, bn], ['Niñas', gy, gn]]), steps: [
      P('U', by + ' + ' + bn + ' + ' + gy + ' + ' + gn, '¿Cuántos estudiantes participaron en la encuesta?', N, 'Sume todos los números de la tabla.'),
      P('En el ', F(gy, gy + gn) + ' · 100', '¿Qué porcentaje de las niñas respondió "sí"? (1 decimal)', 100 * gy / (gy + gn), 'Divida el número de niñas que respondieron sí entre el total de niñas, y multiplique por 100.', { tol: 0.06 }),
      PF('C', 'P = ' + F('Niños que respondieron no', 'Todos los estudiantes'), 'Se elige al azar a un estudiante que participó en la encuesta. ¿Cuál es la probabilidad de que sea un niño que respondió "no"?', bn, N, 'El número de niños que respondieron no, dividido entre el total de estudiantes.', { tol: 0.005 }),
      PF('D', 'P = ' + F('Niñas que respondieron sí', 'Todos los que respondieron sí'), 'Se sabe que el estudiante elegido respondió "sí". ¿Cuál es la probabilidad de que sea una niña?', gy, gy + by, 'Mire solo la columna de "sí".', { tol: 0.005 })] };
  } });

  lq({ id: 'lq-stat6', em: '📊', name: 'Media y mediana', topic: 'memutza', gen: function () {
    var ts = [], i; for (i = 0; i < 5; i++) ts.push(R(80, 99));
    var pc = pick([5, 10]); ts[0] = pc === 5 ? pick([80, 100]) : pick([80, 90, 100]);
    var s5 = ts.reduce(function (a, b) { return a + b; }, 0), t6 = rd(ts[0] * (1 - pc / 100), 2), all = ts.concat([t6]).sort(function (a, b) { return a - b; });
    var s6 = s5 + t6, med = (all[2] + all[3]) / 2, G = Math.floor(s6 / 6) - 1, need = rd(7 * G - s6, 2);
    return { ex: 'Noa se prepara para la carrera de 400 metros. La tabla muestra sus tiempos (en segundos) en cinco carreras:' + lqT([['ritzah (carrera)', 1, 2, 3, 4, 5], ['Tiempo (segundos)'].concat(ts)]), steps: [
      P('U', '(' + ts.join(' + ') + ') / 5', 'Calcule el tiempo promedio de las cinco carreras.', s5 / 5, 'Sume los tiempos y divida entre 5.'),
      P('En el ', ts[0] + ' · ' + rd(1 - pc / 100, 2), 'En la sexta carrera, el tiempo de Noa fue ' + mth(pc + '%') + ' menor que su tiempo en la primera carrera. ¿Cuál fue su tiempo en la sexta carrera?', t6, 'Menor en ' + pc + '% significa ' + (100 - pc) + '% del primer tiempo.'),
      P('C', 'Ordene los 6 tiempos', 'Calcule la mediana de las seis carreras.', med, 'Con un número par de datos, la mediana es el promedio de los dos valores centrales.'),
      P('D', '7 · ' + G + ' − ' + rd(s6, 2), 'Noa quiere que el promedio de siete carreras sea de ' + mth(G) + ' segundos. ¿Cuánto debe durar su tiempo en la séptima carrera?', need, 'La suma de los 7 tiempos debe ser 7 veces el promedio deseado. Reste la suma de los seis tiempos.')] };
  } });

  lq({ id: 'lq-stiya', em: '📉', name: 'Frecuencia, mediana y desviación estándar', topic: 'stiya', gen: function () {
    var v0 = R(0, 2), vs = [0, 1, 2, 3, 4].map(function (i) { return v0 + i; }), fs = vs.map(function () { return R(2, 9); });
    var N = fs.reduce(function (a, b) { return a + b; }, 0), S = 0, i; for (i = 0; i < 5; i++) S += vs[i] * fs[i];
    var mean = S / N, ss = 0; for (i = 0; i < 5; i++) ss += fs[i] * (vs[i] - mean) * (vs[i] - mean);
    var sd = Math.sqrt(ss / N), list = []; for (i = 0; i < 5; i++) for (var j = 0; j < fs[i]; j++) list.push(vs[i]);
    var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2, add = R(1, 3);
    return { ex: 'A los estudiantes de una clase se les preguntó cuántos libros leyeron el mes pasado. Los resultados están en la tabla:' + lqT([['Número de libros'].concat(vs), ['Número de estudiantes'].concat(fs)]), steps: [
      P('U', fs.join(' + '), '¿Cuántos estudiantes respondieron la pregunta?', N, 'Sume las frecuencias.'),
      PF('En el ', 'x̄ = Σx·f / N', 'Calcule la media de libros (2 decimales).', S, N, 'Multiplique cada valor por su frecuencia, sume y divida entre el número de estudiantes.', { tol: 0.011 }),
      P('C', 'El término central de ' + N, 'Calcule la mediana.', med, 'Ordene de menor a mayor. ' + (N % 2 ? 'El término central está en la posición ' + (N + 1) / 2 + '.' : 'Promedio de los términos en las posiciones ' + N / 2 + ' y ' + (N / 2 + 1) + '.')),
      P('D', 'σ = √(Σ(x − x̄)²·f / N)', 'Calcule la desviación estándar (2 decimales).', sd, 'Para cada valor: la diferencia al cuadrado respecto a la media, multiplicada por la frecuencia. Sume, divida entre N y saque la raíz cuadrada.', { tol: 0.02 }),
      P('e (1)', 'x̄ + ' + add, 'Al mes siguiente, cada estudiante leyó exactamente ' + mth(add) + ' libros más. ¿Cuál es la nueva media? (2 decimales)', mean + add, 'Cuando se suma el mismo número a todos los datos, la media también aumenta en ese número.', { tol: 0.011 }),
      P('e (2)', '¿Nueva σ = ?', '¿Y cuál es la nueva desviación estándar? (2 decimales)', sd, 'La dispersión alrededor de la media no ha cambiado.', { tol: 0.02 })] };
  } });

  // ---------- גאומטריה אנליטית ומעגל ----------
  lq({ id: 'lq-circle', em: '⭕', name: 'Circunferencia y tangente', topic: 'maagal', gen: function () {
    var a = R(-4, 5), b = R(-4, 5), k = pick([1, 1, 2]), bs = pick([[3, 4], [4, 3]]), dx = bs[0] * k * pick([1, -1]), dy = bs[1] * k * pick([1, -1]);
    var r = 5 * k, xA = a + dx, yA = b + dy;
    return { ex: 'Dada una circunferencia con centro en el punto ' + mth('M' + pt(a, b)) + '. La circunferencia pasa por el punto ' + mth('A' + pt(xA, yA)) + '.<br>El segmento ' + mth('AB') + ' es un diámetro de la circunferencia.', steps: [
      P('U', 'R = MA = √((' + xA + ' − ' + p(a) + ')² + (' + yA + ' − ' + p(b) + ')²)', 'Calcule el radio de la circunferencia.', r, 'El radio es la distancia entre el centro M y el punto A.'),
      P('En el ', '(x ' + (a < 0 ? '+ ' + (-a) : '− ' + a) + ')² + (y ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')² = ?', 'Escriba la ecuación de la circunferencia. ¿Cuál es el número del lado derecho?', r * r, 'El lado derecho es R².'),
      P('c (1)', 'M = punto medio de AB', 'Calcule la coordenada x del punto B.', 2 * a - xA, 'M es el punto medio del diámetro, así que x_B = 2·x_M − x_A.'),
      P('c (2)', 'y<sub>B</sub> = 2y<sub>M</sub> − y<sub>A</sub>', 'Calcule la coordenada y del punto B.', 2 * b - yA, 'De la misma manera que para la coordenada x.'),
      PF('D', 'm<sub>MA</sub> · m<sub>tangente</sub> = −1', 'Por el punto A se traza una tangente a la circunferencia. ¿Cuál es la pendiente de la tangente?', -dx, dy, 'La tangente es perpendicular al radio MA. Calcule la pendiente de MA, tome su recíproco y cambie el signo.'),
      PF('Un ', 'y − ' + p(yA) + ' = m(x − ' + p(xA) + ')', 'La tangente corta el eje y en el punto K. Calcule la coordenada y de K.', yA * dy + dx * xA, dy, 'Sustituya x = 0 en la ecuación de la tangente.')] };
  } });

  lq({ id: 'lq-anakh', em: '📐', name: 'Mediatriz y rombo', topic: 'merchak', gen: function () {
    var d = R(-3, 6), bs = pick([[3, 4], [4, 3]]), pp = bs[0] * pick([1, -1]), q = bs[1] * pick([1, -1]), t = pick([1, 2, -1, -2]), s = pick([1, 1, 2]);
    var Mx = -q * t, My = d + pp * t, xA = Mx - s * pp, yA = My - s * q, xB = Mx + s * pp, yB = My + s * q;
    return { ex: 'Dados los puntos ' + mth('A' + pt(xA, yA)) + ' y ' + mth('B' + pt(xB, yB)) + '.<br>La recta ' + mth('ℓ') + ' es la mediatriz del segmento ' + mth('AB') + '. La recta ' + mth('ℓ') + ' corta el eje y en el punto ' + mth('D') + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Calcule la pendiente del segmento AB.', yB - yA, xB - xA, 'La diferencia en y dividida entre la diferencia en x.'),
      P('b (1)', 'M = punto medio de AB', 'Calcule la coordenada x de M, el punto medio del segmento AB.', Mx, 'El promedio de las coordenadas x de A y B.'),
      P('b (2)', 'y<sub>M</sub> = ' + F('y<sub>A</sub> + y<sub>B</sub>', 2), 'Calcule la coordenada y de M.', My, 'El promedio de las coordenadas y.'),
      PF('C', 'm<sub>ℓ</sub> · m<sub>AB</sub> = −1', '¿Cuál es la pendiente de la recta ℓ?', -pp, q, 'ℓ es perpendicular a AB: invierta la fracción y cambie el signo.'),
      P('D', 'y − ' + p(My) + ' = m<sub>ℓ</sub>(x − ' + p(Mx) + ')', 'Calcule la coordenada y del punto D.', d, 'ℓ pasa por M. Sustituya x = 0.'),
      P('e (1)', 'AB = √(Δx² + Δy²)', 'Calcule la longitud del segmento AB.', 10 * s, 'La fórmula de distancia entre dos puntos.'),
      P('e (2)', 'S = ' + F('AB · MD', 2), 'Calcule el área del triángulo ABD.', 25 * s * Math.abs(t), 'DM es la altura al lado AB, porque ℓ es perpendicular a AB. Calcule la longitud de DM.'),
      P('y', 'M = punto medio de DE', 'El punto E se ubica de modo que el cuadrilátero ADBE sea un rombo. Calcule la coordenada x de E.', 2 * Mx, 'Las diagonales de un rombo se cortan en su punto medio, así que M también es el punto medio de DE.')] };
  } });

  lq({ id: 'lq-kav3', em: '📈', name: 'La recta', topic: 'kav', gen: function () {
    var x1 = R(-4, 4), y1 = R(-4, 5), k = pick([1, 2]), bs = pick([[3, 4], [4, 3], [3, -4], [4, -3]]), x2 = x1 + bs[0] * k, y2 = y1 + bs[1] * k, c = nz(-6, 8);
    return { ex: 'La recta ' + mth('ℓ') + ' pasa por los puntos ' + mth('A' + pt(x1, y1)) + ' y ' + mth('B' + pt(x2, y2)) + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Calcule la pendiente de la recta ℓ.', y2 - y1, x2 - x1, 'La diferencia en y dividida entre la diferencia en x.'),
      PF('En el ', 'y = mx + n', 'La ecuación de la recta es y = mx + n. Calcule n.', y1 * (x2 - x1) - (y2 - y1) * x1, x2 - x1, 'Sustituya el punto A y la pendiente, y calcule n.'),
      P('C', 'AB = √(Δx² + Δy²)', 'Calcule la longitud del segmento AB.', 5 * k, 'La fórmula de distancia entre dos puntos.'),
      P('D', 'x<sub>M</sub> = ' + F('x<sub>A</sub> + x<sub>B</sub>', 2), 'Calcule la coordenada x del punto medio del segmento AB.', (x1 + x2) / 2, 'El promedio de las coordenadas x.'),
      PF('Un ', 'y = mx + ' + num(c), 'Por el punto ' + mth('C' + pt(0, c)) + ' se traza una recta paralela a ℓ. Calcule la coordenada x del punto donde corta el eje x.', -c * (x2 - x1), y2 - y1, 'Las rectas paralelas tienen la misma pendiente. Sustituya y = 0.')] };
  } });

  lq({ id: 'lq-lp', em: '🏭', name: 'Programación lineal', topic: 'tichnun-lineari', gen: function () {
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
    var c = pick([['Mesas', 'Sillas', 'carpintería', 'pintura'], ['pasteles de chocolate', 'pasteles de queso', 'preparación de masa', 'horneado'], ['mochilas', 'estuches', 'corte', 'costura']]);
    return { ex: 'Una pequeña fábrica produce ' + c[0] + ' y ' + c[1] + '. Sea x el número de ' + c[0] + ' y y el número de ' + c[1] + ' producidos por semana.<br>' +
      lqT([['', 'Horas de ' + c[2], 'Horas de ' + c[3], 'Ganancia (₪)'], [c[0], a1, a2, p1], [c[1], b1, b2, p2], ['Disponible por semana', T1, T2, '']]) +
      'La región factible tiene cuatro vértices: ' + mth('O(0, 0)') + ', ' + mth('A') + ' en el eje y, ' + mth('B') + ' en el eje x, y ' + mth('C') + ' el punto de intersección de las dos restricciones.', steps: [
      P('U', a1 + 'x + ' + b1 + 'y ≤ ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y ≤ ' + T2, 'Calcule la coordenada y del vértice A.', yA, 'Sustituya x = 0 en ambas restricciones. La restricción que da el valor menor es la que limita.'),
      P('En el ', 'y = 0', 'Calcule la coordenada x del vértice B.', xB, 'Sustituya y = 0 en ambas restricciones y tome el valor menor.'),
      P('c (1)', a1 + 'x + ' + b1 + 'y = ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y = ' + T2, 'Resuelva el sistema de ecuaciones. ¿Cuál es la coordenada x de C?', cx, 'Resuelva un sistema de dos ecuaciones (eliminación o sustitución).'),
      P('c (2)', 'C(' + cx + ', ?)', '¿Y cuál es la coordenada y de C?', cy, 'Sustituya x en una de las ecuaciones.'),
      P('D', 'P = ' + p1 + 'x + ' + p2 + 'y', 'La función objetivo es la ganancia. ¿Cuál es la ganancia semanal máxima?', p1 * cx + p2 * cy, 'Sustituya cada vértice en la función de ganancia y elija el mayor.'),
      P('Un ', 'P(A) = ' + p2 + ' · ' + yA, 'Si la fábrica produce solo ' + c[1] + ', tantos como sea posible, ¿cuál será la ganancia?', p2 * yA, 'Este es el vértice A.')] };
  } });

  // ---------- חשבון דיפרנציאלי ואינטגרלי ----------
  lq({ id: 'lq-poly', em: '⛰️', name: 'Análisis de polinomios', topic: 'kitzon', gen: function () {
    var pp = R(-3, 1), j = pick([1, 2]), q = pp + 2 * j, a = -3 * (pp + q) / 2, c = 3 * pp * q, d = R(-6, 6);
    var cs = [1, a, c, d], f = function (x) { return pv(cs, x); };
    var shown = 'x³ + ax²' + (c ? sgn(c, (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x') : '') + (d ? sgn(d, Math.abs(d)) : '');
    return { ex: 'Dada la función ' + mth('f(x) = ' + shown) + '. ' + mth('a') + ' es un parámetro.<br>La función tiene un punto extremo donde ' + mth('x = ' + num(pp)) + '.', steps: [
      P('U', "f′(x) = 3x² + 2ax" + (c ? sgn(c, Math.abs(c)) : '') + ' , f′(' + num(pp) + ') = 0', 'Calcule el valor de a.', a, 'En un punto extremo la derivada es cero. Sustituya x = ' + num(pp) + ' en la derivada.'),
      P('En el ', "f′(x) = " + poly([3, 2 * a, c]) + ' = 0', 'Calcule la coordenada x del segundo punto extremo.', q, 'Resuelva la ecuación cuadrática. Una solución ya es conocida.'),
      P('c (1)', 'f(' + num(pp) + ') = ?', 'Calcule la coordenada y del punto máximo.', f(pp), 'El coeficiente de x³ es positivo, así que el máximo está en el punto de la izquierda. Sustituya en la función.'),
      P('c (2)', 'f(' + num(q) + ') = ?', 'Calcule la coordenada y del punto mínimo.', f(q), 'Sustituya la coordenada x del mínimo en la función.'),
      P('D', 'g(x) = ' + poly([3, 2 * a, c]), 'Dada la función g(x) = f′(x). Calcule el área delimitada entre la gráfica de g y el eje x.', 4 * j * j * j, 'g es cero en los dos puntos extremos de f. El área es |f(' + num(q) + ') − f(' + num(pp) + ')|, porque f es una primitiva de g.')] };
  } });

  lq({ id: 'lq-rational', em: '🎢', name: 'Análisis de funciones racionales', topic: 'rationalit', gen: function () {
    var k = R(1, 5), h = pick([1, 2]), a = h === 1 ? pick([2, 3, 4, 6, 8]) : pick([4, 8, 12, 16]), s = h === 1 ? -2 * a : -a / 4;
    return { ex: 'Dada la función ' + mth('f(x) = ' + F('a', '(x − ' + k + ')²')) + ', definida en el dominio ' + mth('x ≠ ' + k) + '. ' + mth('a') + ' es un parámetro positivo.<br>Se sabe que en el punto donde ' + mth('x = ' + (k + h)) + ', la pendiente de la tangente a la gráfica de la función es ' + mth(num(s)) + '.', steps: [
      P('U', "f′(x) = " + F('−2a', '(x − ' + k + ')³'), 'Calcule el valor de a.', a, 'Sustituya x = ' + (k + h) + ' en la derivada y iguálela a ' + num(s) + '.'),
      P('b (1)', 'x = ?', '¿Cuál es la ecuación de la asíntota vertical? Escriba el número (x = ?).', k, 'El denominador es igual a cero.'),
      P('b (2)', 'y = ?', '¿Cuál es la ecuación de la asíntota horizontal? Escriba el número (y = ?).', 0, '¿Qué le ocurre a f cuando x crece mucho?'),
      PF('C', 'f(0) = ' + F(a, '(0 − ' + k + ')²'), 'Calcule la coordenada y del punto donde la gráfica corta el eje y.', a, k * k, 'Sustituya x = 0.'),
      PF('D', 'y − f(' + (k + h) + ') = ' + num(s) + '(x − ' + (k + h) + ')', 'La tangente a la gráfica en el punto donde x = ' + mth(k + h) + ' corta el eje x. Calcule la coordenada x del punto de intersección.', 2 * k + 3 * h, 2, 'Calcule f(' + (k + h) + '), escriba la ecuación de la tangente y sustituya y = 0.'),
      PF('Un ', '∫<sub>' + (k + 1) + '</sub><sup>' + (k + 2) + '</sup> ' + F(a, '(x − ' + k + ')²') + ' dx', 'Calcule el área delimitada por la gráfica de la función, el eje x y las rectas x = ' + mth(k + 1) + ' y x = ' + mth(k + 2) + '.', a, 2, 'Primitiva: −a/(x − ' + k + ').')] };
  } });

  lq({ id: 'lq-kitzon', em: '▭', name: 'Problema de optimización: rectángulo bajo una parábola', topic: 'kitzon', gen: function () {
    var m = pick([2, 3]), c = 3 * m * m;
    return { ex: 'Dada la función ' + mth('f(x) = ' + c + ' − x²') + '.<br>El rectángulo ' + mth('ABCD') + ' se construye de modo que los vértices ' + mth('A') + ' y ' + mth('B') + ' estén sobre el eje x, y los vértices ' + mth('C') + ' y ' + mth('D') + ' estén sobre la gráfica de la función (' + mth('C') + ' en el primer cuadrante, ' + mth('D') + ' en el segundo cuadrante).<br>Sea ' + mth('t') + ' la coordenada x del vértice ' + mth('C') + '.', steps: [
      P('U', 'S = 2t · (' + c + ' − t²)', '¿Cuál es el área del rectángulo cuando t = 1?', 2 * (c - 1), 'El ancho del rectángulo es 2t, y la altura es f(t).'),
      P('En el ', "S′(t) = " + 2 * c + ' − 6t² = 0', 'Calcule el valor de t para el cual el área del rectángulo es máxima.', m, 'Derive S(t), iguálela a cero y resuelva (t es positivo).'),
      P('C', 'S(' + m + ') = ?', '¿Cuál es el área máxima del rectángulo?', 4 * m * m * m, 'Sustituya t en la expresión del área.'),
      P('D', 'P = 2 · 2t + 2(' + c + ' − t²)', '¿Cuál es el perímetro del rectángulo de área máxima?', 4 * m + 4 * m * m, 'Dos anchos y dos alturas.'),
      P('e (1)', "P′(t) = 4 − 4t = 0", 'Calcule el valor de t para el cual el perímetro del rectángulo es máximo.', 1, 'Derive la función del perímetro e iguálela a cero.'),
      P('e (2)', 'P(1) = ?', '¿Cuál es el perímetro máximo?', 2 * c + 2, 'Sustituya t = 1 en la función del perímetro.')] };
  } });

  lq({ id: 'lq-sqrt', em: '🌱', name: 'Análisis de la función raíz cuadrada', topic: 'shoresh-f', gen: function () {
    var m = R(1, 5), a = 3 * m, s; do { s = R(-2, 8); } while (s === 2 * m);
    var k = 2 * m - s;
    return { ex: 'Dada la función ' + mth('f(x) = x · √(' + a + ' − x)') + '.', steps: [
      P('U', a + ' − x ≥ 0', 'El dominio de la función es x ≤ ?. Escriba el número.', a, 'La expresión bajo la raíz cuadrada no puede ser negativa.'),
      P('b (1)', "f′(x) = " + F(2 * a + ' − 3x', '2√(' + a + ' − x)'), 'Calcule la coordenada x del punto extremo interior de f.', 2 * m, 'Derive como producto, lleve a denominador común e iguale el numerador a cero.'),
      P('b (2)', 'f(' + 2 * m + ') = ' + 2 * m + ' · √' + m, 'Encuentre la coordenada y del punto extremo (2 decimales).', 2 * m * Math.sqrt(m), 'Sustituya en la función.', { tol: 0.011 }),
      P('C', 'g(x) = f(x + k)', 'Dada la función g(x) = f(x + k), donde k es un parámetro. La función g tiene un máximo interior en el punto donde x = ' + mth(num(s)) + '. Encuentre k.', k, 'La gráfica de g es la gráfica de f desplazada k unidades a la izquierda. El punto máximo se desplaza de ' + 2 * m + ' Para ' + num(s) + '.'),
      P('D', 'x + ' + p(k) + ' ≤ ' + a, 'El dominio de g es x ≤ ?. Escriba el número.', a - k, 'Sustituya x + k por x en la condición de la parte a.')] };
  } });

  lq({ id: 'lq-trigf', em: '〰️', name: 'Análisis de una función trigonométrica', topic: 'trig-nigzeret', gen: function () {
    var A = pick([2, 4, 6]), fmax = A * (Math.sqrt(3) / 2 - Math.PI / 6), I = 2 * A - A * Math.PI * Math.PI / 4;
    return { ex: 'Dada la función ' + mth('f(x) = ' + A + 'sin x − ' + (A / 2 === 1 ? '' : A / 2) + 'x') + ' en el dominio ' + mth('0 ≤ x ≤ 2π') + '.', steps: [
      P('U', "f′(x) = " + A + 'cos x − ' + A / 2, '¿Cuál es la pendiente de la recta tangente a la gráfica de la función en el punto donde x = 0?', A / 2, 'Sustituya x = 0 en la derivada. cos 0 = 1.'),
      PF('b (1)', 'cos x = ' + F(1, 2), 'Encuentre la coordenada x del primer punto extremo. Escriba cuántas veces π (por ejemplo, 1/4 para π/4).', 1, 3, 'Hay dos soluciones en el dominio: π/3 y 2π − π/3.'),
      PF('b (2)', 'x = 2π − ' + F('π', 3), 'Encuentre la coordenada x del segundo punto extremo, como múltiplo de π.', 5, 3, 'La segunda solución de cos x = 1/2 en el dominio.'),
      P('C', 'f(' + F('π', 3) + ') = ' + A + ' · ' + F('√3', 2) + ' − ' + F(A / 2 + 'π', 3), 'Encuentre la coordenada y del punto máximo (2 decimales).', fmax, 'f′ es positiva antes de π/3 y negativa después, así que es un máximo. Sustituya.', { tol: 0.011 }),
      P('D', '∫<sub>0</sub><sup>π</sup> f(x) dx', 'Calcule la integral de f desde 0 hasta π (2 decimales).', I, 'Antiderivada: −' + A + 'cos x − ' + F(A / 2 + 'x²', 2) + '.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-exp', em: '🧪', name: 'Función exponencial', topic: 'exp-ln', gen: function () {
    var a = R(1, 3), e = Math.E;
    return { ex: 'Dada la función ' + mth('f(x) = (x − ' + a + ') · e<sup>x</sup>') + '.<br>Se sabe que ' + mth('F(x) = (x − ' + (a + 1) + ') · e<sup>x</sup>') + ' es una antiderivada de ' + mth('f(x)') + '.', steps: [
      P('U', 'f(x) = 0', 'Encuentre la coordenada x del punto donde la gráfica corta el eje x.', a, 'e^x nunca es cero.'),
      P('En el ', 'f(0) = ?', 'Encuentre la coordenada y del punto donde la gráfica corta el eje y.', -a, 'e⁰ = 1.'),
      P('c (1)', "f′(x) = (x − " + (a - 1) + ') · e<sup>x</sup>', 'Encuentre la coordenada x del punto extremo.', a - 1, 'Derive como un producto: e^x + (x − ' + a + ')e^x.'),
      P('c (2)', 'f(' + (a - 1) + ') = −e<sup>' + (a - 1) + '</sup>', 'Encuentre la coordenada y del punto extremo (2 decimales).', -Math.pow(e, a - 1), 'Sustituya en la función.', { tol: 0.011 }),
      P('D', "f′(" + a + ') = ?', '¿Cuál es la pendiente de la recta tangente a la gráfica en el punto donde corta el eje x? (2 decimales)', Math.pow(e, a), 'Sustituya x = ' + a + ' en la derivada.', { tol: 0.011 }),
      P('Un ', '|F(' + a + ') − F(0)|', 'Calcule el área delimitada por la gráfica de la función, el eje x y el eje y (2 decimales).', Math.pow(e, a) - a - 1, 'Entre 0 y ' + a + ' la gráfica está por debajo del eje x. Use la antiderivada dada.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-ln', em: '🔍', name: 'Función logarítmica', topic: 'exp-ln', gen: function () {
    var a = R(2, 5);
    return { ex: 'Dada la función ' + mth('f(x) = x − ' + a + 'ln x') + ', definida en el dominio ' + mth('x > 0') + '.', steps: [
      P('U', "f′(x) = 1 − " + F(a, 'x'), 'Encuentre la coordenada x del punto extremo.', a, 'Iguale la derivada a cero.'),
      P('En el ', 'f(' + a + ') = ' + a + ' − ' + a + 'ln ' + a, 'Encuentre la coordenada y del punto extremo (2 decimales).', a - a * Math.log(a), 'Sustituya en la función. En la calculadora: ln.', { tol: 0.011 }),
      P('C', "f′(1) = ?", '¿Cuál es la pendiente de la recta tangente a la gráfica en el punto donde x = 1?', 1 - a, 'Sustituya x = 1 en la derivada.'),
      P('D', 'y − 1 = ' + num(1 - a) + '(x − 1)', 'La tangente en el punto donde x = 1 corta el eje y. Encuentre la coordenada y del punto de intersección.', a, 'f(1) = 1, porque ln 1 = 0. Sustituya x = 0 en la ecuación de la tangente.'),
      P('Un ', '∫<sub>' + a + '</sub><sup>' + a + 'e</sup> (1 − ' + F(a, 'x') + ') dx', 'Dada la función g(x) = f′(x). Calcule el área delimitada entre la gráfica de g, el eje x y la recta x = ' + mth(a + 'e') + ' (2 decimales).', a * (Math.E - 2), 'g es cero en x = ' + a + '. Una antiderivada de g es la propia f.', { tol: 0.011 })] };
  } });

  // ---------- סדרות וגדילה ודעיכה ----------
  lq({ id: 'lq-sidra', em: '🪜', name: 'Sucesiones geométricas y aritméticas', topic: 'handasit', gen: function () {
    var q = pick([2, 2, 3]), n = q === 3 ? pick([4, 5]) : pick([5, 6, 7]), a = 5 * R(2, 12), T3 = a * (1 + q + q * q), price = pick([20, 30, 40, 50]);
    var tot = a * (Math.pow(q, n) - 1) / (q - 1), rev = tot * price, k, d, x1, ok = false, t;
    for (t = 0; t < 600 && !ok; t++) { k = R(4, 10); d = 10 * R(1, 30); var rem = rev - d * k * (k - 1); if (rem > 0 && rem % (2 * k) === 0) { x1 = rem / (2 * k); ok = x1 >= 20; } }
    var half = ok;
    if (!ok) { k = R(4, 8); d = 50 * R(1, 4); x1 = 100 * R(2, 9); }
    var D = k * x1 + d * k * (k - 1) / 2;
    return { ex: 'Una feria del libro dura ' + mth(n) + ' días. Cada día, la cantidad de libros vendidos se multiplicó por ' + mth(q) + ' libros que el día anterior.<br>En los primeros tres días, las ventas totales llegaron a ' + mth(T3) + ' libros.', steps: [
      P('U', 'a₁ + a₁·' + q + ' + a₁·' + q * q + ' = ' + T3, '¿Cuántos libros se vendieron el primer día?', a, 'Esta es una sucesión geométrica con razón ' + q + '. Saque a₁ como factor común.'),
      P('En el ', 'a<sub>' + n + '</sub> = a₁ · ' + q + '<sup>' + (n - 1) + '</sup>', '¿Cuántos libros se vendieron el último día de la feria?', a * Math.pow(q, n - 1), 'El término general de una sucesión geométrica.'),
      P('C', 'S<sub>' + n + '</sub> · ' + price, 'Cada libro se vendió a ' + mth(price) + ' shéqeles. ¿Cuál fue la recaudación total de todos los días de la feria?', rev, 'Suma de la serie geométrica: a₁(qⁿ − 1)/(q − 1), por el precio.'),
      P('D', F('k', 2) + '(2·' + x1 + ' + (k − 1)·' + d + ') = ' + D, '¿Durante cuántos meses hizo el gerente de la feria la donación?', k, 'Esta es una sucesión aritmética. Sustituya en la fórmula de la suma y resuelva una ecuación cuadrática (k es positivo).', { given: (half ? 'El gerente de la feria donó la mitad de toda la recaudación' : 'El gerente de la feria donó ' + mth(D) + ' shekels') + ' en pagos mensuales: en el primer mes ' + mth(x1) + ' shéqeles, y en cada mes siguiente ' + mth(d) + ' shéqeles más que en el mes anterior.' }),
      P('Un ', 'a<sub>k</sub> = ' + x1 + ' + (k − 1)·' + d, '¿Cuántos shéqeles donó el gerente en el último mes?', x1 + (k - 1) * d, 'El término general de una sucesión aritmética.')] };
  } });

  lq({ id: 'lq-gdila', em: '🦠', name: 'Crecimiento y decaimiento: dos cultivos', topic: 'gdila', gen: function () {
    var A0 = 50 * R(4, 16), B0 = A0 * R(3, 8), g = pick([10, 15, 20, 25]), r = pick([5, 10, 15, 20]), G = 1 + g / 100, Q = 1 - r / 100;
    var A4 = A0 * Math.pow(G, 4), B4 = B0 * Math.pow(Q, 4), te = Math.log(B0 / A0) / Math.log(G / Q), Ve = A0 * Math.pow(G, te), r3 = 100 * (1 - Math.pow(A0 / B0, 1 / 3) * G);
    var tolV = function (v) { return Math.max(1, v * 0.006); };
    return { ex: 'Se cultivaron dos cultivos bacterianos en un laboratorio.<br>El cultivo A comenzó con ' + mth(A0) + ' bacterias, y su número crece en ' + mth(g + '%') + ' cada hora.<br>El cultivo B comenzó con ' + mth(B0) + ' bacterias. Se añadió un fármaco al cultivo B, y el número de bacterias en él disminuye en ' + mth(r + '%') + ' cada hora.', steps: [
      P('U', 'A(4) = ' + A0 + ' · ' + G + '<sup>4</sup>', '¿Cuántas bacterias había en el cultivo A después de 4 horas? (Redondee al número entero)', A4, 'Crecimiento de ' + g + '% significa multiplicar por ' + G + ' cada hora.', { tol: 1 }),
      P('En el ', 'B(4) = ' + B0 + ' · ' + Q + '<sup>4</sup>', '¿Cuántas bacterias había en el cultivo B después de 4 horas? (Redondee al número entero)', B4, 'Decaimiento de ' + r + '% significa multiplicar por ' + Q + ' cada hora.', { tol: 1 }),
      P('C', A0 + ' · ' + G + '<sup>t</sup> = ' + B0 + ' · ' + Q + '<sup>t</sup>', '¿Después de cuántas horas tendrán los dos cultivos el mismo número de bacterias? (2 decimales)', te, 'Reordene: (' + G + '/' + Q + ')^t = ' + B0 / A0 + ', y resuelva usando un logaritmo.', { tol: 0.02 }),
      P('D', 'A(t) = ' + A0 + ' · ' + G + '<sup>t</sup>', '¿Cuántas bacterias habrá en cada cultivo en ese momento? (Redondee al número entero)', Ve, 'Sustituya t de la parte 3.', { tol: tolV(Ve) }),
      P('Un ', A0 + ' · ' + G + '<sup>3</sup> = ' + B0 + ' · q<sup>3</sup>', '¿En qué porcentaje por hora tendría que haber disminuido el cultivo B para que los cultivos fueran iguales después de solo 3 horas? (1 decimal)', r3, 'Encuentre q usando una raíz cúbica. El porcentaje de decaimiento es (1 − q)·100.', { tol: 0.15 })] };
  } });

  lq({ id: 'lq-gdila3', em: '🚗', name: 'Decaimiento: depreciación', topic: 'gdila', gen: function () {
    var P0 = 5000 * R(16, 30), r = R(8, 15), Q = 1 - r / 100, n2 = Math.ceil(Math.log(.5) / Math.log(Q) - 1e-9), Q0 = 5000 * R(10, 24), s = R(6, 18), Q3 = Math.round(Q0 * Math.pow(1 - s / 100, 3));
    return { ex: 'Se compró un auto nuevo por ' + mth(P0.toLocaleString('en-US')) + ' ₪. Cada año el valor del auto baja ' + mth(r + '%') + ' de su valor al inicio de ese año.', steps: [
      P('U', P0 + ' · ' + rd(Q, 2), '¿Cuánto vale el auto después de un año?', P0 * Q, 'Una baja de ' + r + '% significa ' + (100 - r) + '% del valor.'),
      P('En el ', P0 + ' · ' + rd(Q, 2) + '<sup>4</sup>', '¿Cuánto vale el auto después de 4 años? (Redondee al shéquel más cercano)', P0 * Math.pow(Q, 4), 'Multiplique 4 por ' + rd(Q, 2) + '.', { tol: 1 }),
      P('C', rd(Q, 2) + '<sup>n</sup> < 0.5', '¿Después de cuántos años completos (como mínimo) el auto valdrá menos de la mitad de su precio de compra?', n2, 'Puede probar año por año, o resolver con un logaritmo y redondear hacia arriba.'),
      P('D', Q0 + ' · q<sup>3</sup> = ' + Q3, 'Se compró otro auto por ' + mth(Q0.toLocaleString('en-US')) + ' ₪, y después de 3 años valía ' + mth(Q3.toLocaleString('en-US')) + ' ₪. ¿En qué porcentaje bajó su valor cada año? (1 decimal)', 100 * (1 - Math.pow(Q3 / Q0, 1 / 3)), 'Divida, saque la raíz cúbica y calcule el porcentaje de baja.', { tol: 0.15 })] };
  } });

  // ---------- גאומטריה במישור ובמרחב ----------
  lq({ id: 'lq-merchav', em: '📦', name: 'Caja rectangular: diagonales, ángulo y volumen', topic: 'merchav', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]]), k = Q4[3] <= 9 ? pick([1, 2]) : 1;
    var dims = shuf(Q4.slice(0, 3)).map(function (v) { return v * k; }), a = dims[0], b = dims[1], c = dims[2], dd = Q4[3] * k, V = a * b * c;
    return { ex: 'Dada una caja rectangular ' + mth('ABCDA′B′C′D′') + ' cuya base es el rectángulo ' + mth('ABCD') + '.<br>' + mth('AB = ' + a) + ' cm, ' + mth('BC = ' + b) + ' cm, y la altura de la caja es ' + mth('AA′ = ' + c) + ' cm.', steps: [
      P('U', 'AC = √(' + a + '² + ' + b + '²)', 'Encuentre la longitud de la diagonal de la base AC (2 decimales).', Math.sqrt(a * a + b * b), 'El teorema de Pitágoras en el triángulo ABC.', { tol: 0.011 }),
      P('En el ', 'AC′ = √(AC² + CC′²)', 'Encuentre la longitud de la diagonal espacial de la caja AC′.', dd, 'El teorema de Pitágoras en el triángulo ACC′, donde el ángulo C es recto.'),
      P('C', 'sin∢C′AC = ' + F('CC′', 'AC′'), 'Encuentre el ángulo entre la diagonal AC′ y la base de la caja (en grados, 1 decimal).', Math.asin(c / dd) * 180 / Math.PI, 'La proyección de AC′ sobre la base es AC. El lado opuesto al ángulo es CC′.', { tol: 0.15 }),
      P('D', 'V = ' + a + ' · ' + b + ' · ' + c, '¿Cuál es el volumen de la caja (en cm³)?', V, 'Largo por ancho por altura.'),
      PF('Un ', 'V = ⅓ · S<sub>ABCD</sub> · CC′', '¿Cuál es el volumen de la pirámide C′ABCD (vértice C′ y base ABCD)?', V, 3, 'La pirámide y la caja tienen la misma base y la misma altura.')] };
  } });

  lq({ id: 'lq-trig-tri', em: '🔺', name: 'Ley de cosenos y área de un triángulo', topic: 'sinusim', gen: function () {
    var b = R(4, 12), c = R(4, 12), al; do { al = 5 * R(7, 26); } while (al === 90);
    var ar = al * Math.PI / 180, a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(ar)), B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / Math.PI;
    var S = b * c * Math.sin(ar) / 2, Rr = a / (2 * Math.sin(ar)), hC = b * Math.sin(ar);
    return { ex: 'En el triángulo ' + mth('ABC') + ' se da: ' + mth('AB = ' + c) + ' cm, ' + mth('AC = ' + b) + ' cm, ' + mth('∢BAC = ' + al + '°') + '.', steps: [
      P('U', 'BC² = ' + c + '² + ' + b + '² − 2·' + c + '·' + b + '·cos' + al + '°', 'Encuentre la longitud del lado BC (2 decimales).', a, 'La ley de cosenos.', { tol: 0.011 }),
      P('En el ', 'cos∢B = ' + F('BC² + AB² − AC²', '2 · BC · AB'), 'Encuentre la medida del ángulo ABC (en grados, 1 decimal).', B, 'La ley de cosenos al revés (más seguro que la ley de senos, porque no hay dos posibilidades).', { tol: 0.2 }),
      P('C', 'S = ½ · ' + c + ' · ' + b + ' · sin' + al + '°', 'Calcule el área del triángulo (2 decimales).', S, 'La mitad del producto de dos lados por el seno del ángulo entre ellos.', { tol: 0.011 }),
      P('D', '2R = ' + F('BC', 'sin∢A'), 'Encuentre el radio de la circunferencia circunscrita al triángulo (2 decimales).', Rr, 'La ley de senos.', { tol: 0.02 }),
      P('Un ', 'h = ' + F('2S', 'AB'), 'Encuentre la longitud de la altura desde el vértice C al lado AB (2 decimales).', hC, 'El área es igual a la mitad de un lado por la altura correspondiente.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-trig3', em: '🪜', name: 'Trigonometría: una escalera y una pared', topic: 'trigo', gen: function () {
    var L = pick([4, 5, 6, 8, 10]), al = R(60, 75), dl = pick([0.5, 1]), ar = al * Math.PI / 180;
    var h1 = L * Math.sin(ar), x1 = L * Math.cos(ar), be = Math.acos((x1 + dl) / L), h2 = L * Math.sin(be);
    return { ex: 'Una escalera de ' + mth(L) + ' metros está apoyada contra una pared vertical. El ángulo entre la escalera y el piso es ' + mth(al + '°') + '.', steps: [
      P('U', 'h = ' + L + ' · sin' + al + '°', '¿Hasta qué altura de la pared llega la escalera? (2 decimales)', h1, 'La altura es el cateto opuesto al ángulo.', { tol: 0.011 }),
      P('En el ', 'd = ' + L + ' · cos' + al + '°', '¿Cuál es la distancia entre el pie de la escalera y la pared? (2 decimales)', x1, 'El cateto adyacente al ángulo.', { tol: 0.011 }),
      P('C', 'cos β = ' + F('d + ' + dl, L), 'El pie de la escalera se resbaló y se alejó de la pared ' + mth(dl) + ' metros. ¿Cuál es el nuevo ángulo entre la escalera y el piso? (en grados, 1 decimal)', be * 180 / Math.PI, 'La nueva distancia a la pared es la respuesta de la parte 2 más ' + dl + '.', { tol: 0.2 }),
      P('D', 'h − ' + L + ' · sin β', '¿Cuántos metros bajó la parte superior de la escalera? (2 decimales)', h1 - h2, 'Calcule la nueva altura y réstela de la altura de la parte 1.', { tol: 0.02 })] };
  } });

  lq({ id: 'lq-dimyon', em: '🪞', name: 'Triángulos semejantes', topic: 'dimyon', gen: function () {
    var pp = R(2, 6), q = R(2, 6), g = gcd(pp, q), r = (pp / g) * R(1, 4), e = (pp / g) * R(1, 4), S = pp * pp * R(1, 3);
    if (r < 2) r *= 2;
    var BC = r * (pp + q) / pp, EC = e * q / pp, trap = S * q * (2 * pp + q) / (pp * pp);
    return { ex: 'En el triángulo ' + mth('ABC') + ' El punto ' + mth('D') + ' está sobre el lado ' + mth('AB') + ' y el punto ' + mth('E') + ' está sobre el lado ' + mth('AC') + ', de modo que ' + mth('DE ∥ BC') + '.<br>' + mth('AD = ' + pp) + ' cm, ' + mth('DB = ' + q) + ' cm, ' + mth('DE = ' + r) + ' cm, ' + mth('AE = ' + e) + ' cm.', steps: [
      PF('U', 'k = ' + F('AD', 'AB'), '¿Cuál es la razón de semejanza entre el triángulo ADE y el triángulo ABC?', pp, pp + q, 'Los triángulos son semejantes (un ángulo común y ángulos correspondientes). AB = AD + DB.'),
      P('En el ', F('DE', 'BC') + ' = ' + F(pp, pp + q), 'Encuentre la longitud del lado BC.', BC, 'Todos los lados correspondientes están en la misma razón.'),
      P('C', F('AE', 'AC') + ' = ' + F(pp, pp + q), 'Encuentre la longitud del segmento EC.', EC, 'Calcule AC y reste AE.'),
      PF('D', F('S<sub>ADE</sub>', 'S<sub>ABC</sub>') + ' = k²', '¿Cuál es la razón entre el área del triángulo ADE y el área del triángulo ABC?', pp * pp, (pp + q) * (pp + q), 'La razón de las áreas es igual al cuadrado de la razón de semejanza.'),
      P('Un ', 'S<sub>DBCE</sub> = S<sub>ABC</sub> − S<sub>ADE</sub>', 'Sabiendo que el área del triángulo ADE es ' + mth(S) + ' cm². Encuentre el área del trapecio DBCE.', trap, 'Encuentre el área de ABC usando la razón de áreas, y luego reste.')] };
  } });

  lq({ id: 'lq-shetach', em: '🌳', name: 'Área, perímetro y Pitágoras', topic: 'pitagoras', gen: function () {
    var tr = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]]), sw = Math.random() < .5, a = sw ? tr[1] : tr[0], b = sw ? tr[0] : tr[1], c = tr[2];
    var fp = pick([25, 30, 40, 45]), gp = pick([12, 15, 20]);
    return { ex: 'Un patio rectangular ' + mth('ABCD') + '. ' + mth('AB = ' + a) + ' metros, ' + mth('BC = ' + b) + ' metros.<br>A lo largo de la diagonal ' + mth('AC') + ' se pavimentó un camino, que divide el patio en dos triángulos.', steps: [
      P('U', a + ' · ' + b, '¿Cuál es el área del patio (en m²)?', a * b, 'Largo por ancho.'),
      P('En el ', 'AC = √(' + a + '² + ' + b + '²)', '¿Cuál es la longitud del camino AC?', c, 'El teorema de Pitágoras en el triángulo ABC.'),
      P('C', a + ' + ' + b + ' + AC', '¿Cuál es el perímetro del triángulo ABC?', a + b + c, 'Sume los tres lados.'),
      P('D', '2(' + a + ' + ' + b + ') · ' + fp, 'Se va a cercar todo el patio. Cada metro de cerca cuesta ' + mth(fp) + ' ₪. ¿Cuánto costará la cerca?', 2 * (a + b) * fp, 'El perímetro del rectángulo por el precio por metro.'),
      P('Un ', F(a + ' · ' + b, 2) + ' · ' + gp, 'Se va a sembrar césped en el triángulo ABC. Cada m² de césped cuesta ' + mth(gp) + ' ₪. ¿Cuánto costará el césped?', a * b / 2 * gp, 'El área del triángulo es la mitad del área del rectángulo.')] };
  } });

  // ---------- אחוזים ומודל קווי ----------
  lq({ id: 'lq-ahuzim', em: '％', name: 'Porcentajes: comparación de precios', topic: 'achuzim', gen: function () {
    var P0 = 100 * R(10, 60), d = pick([10, 15, 20, 25]), u = pick([10, 20]), w = pick([10, 15, 20, 25]), A = P0 * (1 - d / 100), B = P0 * (1 + u / 100) * (1 - w / 100);
    if (Math.abs(A - B) < 1) w += 5, B = P0 * (1 + u / 100) * (1 - w / 100);
    var lo = Math.min(A, B), hi = Math.max(A, B), n = pick([3, 4, 6, 10, 12]), f = pick([2, 3, 5]);
    return { ex: 'El precio de un electrodoméstico es ' + mth(P0.toLocaleString('en-US')) + ' ₪.<br>La tienda A ofrece un descuento de ' + mth(d + '%') + ' sobre el precio.<br>La tienda B subió el precio ' + mth(u + '%') + ', y luego ofreció un descuento de ' + mth(w + '%') + ' sobre el nuevo precio.', steps: [
      P('U', P0 + ' · ' + rd(1 - d / 100, 2), '¿Cuál es el precio del electrodoméstico en la tienda A?', A, 'Un descuento de ' + d + '% significa ' + (100 - d) + '% sobre el precio.'),
      P('En el ', P0 + ' · ' + rd(1 + u / 100, 2) + ' · ' + rd(1 - w / 100, 2), '¿Cuál es el precio del electrodoméstico en la tienda B?', B, 'Primero suba el precio, y luego aplique el descuento sobre el nuevo precio.', { tol: 0.011 }),
      P('C', F(rd(hi - lo, 2), rd(lo, 2)) + ' · 100', '¿En qué porcentaje es más alto el precio de la tienda más cara que el de la más barata? (1 decimal)', 100 * (hi - lo) / lo, 'Divida la diferencia entre el precio más bajo (la base de comparación) y multiplique por 100.', { tol: 0.06 }),
      P('D', F(rd(lo, 2) + ' · ' + rd(1 + f / 100, 2), n), 'En la tienda más barata puede pagar en ' + mth(n) + ' cuotas iguales, con un recargo de ' + mth(f + '%') + ' sobre el precio. ¿Cuánto costará cada cuota? (2 decimales)', lo * (1 + f / 100) / n, 'Sume ' + f + '% sobre el precio más bajo, y divida entre la cantidad de cuotas.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-linear', em: '📈', name: 'Modelo lineal: comparación de planes', topic: 'kav', gen: function () {
    var c1 = R(5, 15), dl = R(3, 8), c2 = c1 + dl, F2 = 10 * R(0, 5), x0 = R(8, 20), F1 = F2 + dl * x0, u; do { u = R(4, 24); } while (u === x0);
    var Bd = F2 + c2 * R(6, 15) + R(0, c2 - 1);
    return { ex: 'Un gimnasio ofrece dos planes:<br>Plan A: una cuota de membresía de ' + mth(F1) + ' ₪ al mes, más ' + mth(c1) + ' ₪ por visita.<br>Plan B: ' + (F2 ? 'una cuota de membresía de ' + mth(F2) + ' ₪ al mes, más ' : '') + mth(c2) + ' ₪ por visita.<br>Sea ' + mth('x') + ' la cantidad de visitas por mes.', steps: [
      P('U', 'y = ' + F1 + ' + ' + c1 + 'x', '¿Cuánto pagará un miembro del Plan A por ' + mth(u) + ' visitas al mes?', F1 + c1 * u, 'Sustituya x = ' + u + '.'),
      P('En el ', 'y = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', '¿Cuánto pagará un miembro del Plan B por ' + mth(u) + ' visitas?', F2 + c2 * u, 'Sustituya x = ' + u + '.'),
      P('C', F1 + ' + ' + c1 + 'x = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'Con cierta cantidad de visitas, ambos planes cuestan lo mismo. ¿Cuál es esa cantidad de visitas?', x0, 'Iguale las dos expresiones y resuelva.'),
      P('D', (F2 ? F2 + ' + ' : '') + c2 + 'x ≤ ' + Bd, 'Un usuario del Plan B tiene un presupuesto de ' + mth(Bd) + ' ₪ al mes. ¿Cuál es la mayor cantidad de visitas que puede comprar?', Math.floor((Bd - F2) / c2), 'Resuelva la desigualdad y tome el mayor número entero.')] };
  } });

  lq({ id: 'lq-quad', em: '🏀', name: 'Modelo cuadrático: lanzamiento de una pelota', topic: 'parabola', gen: function () {
    var v = pick([10, 20, 30]), h0 = 5 * R(1, 5), tm = v / 10, hm = v * v / 20 + h0, tg = (v + Math.sqrt(v * v + 20 * h0)) / 10;
    return { ex: 'Una pelota se lanza hacia arriba desde el techo de un edificio. La altura de la pelota sobre el suelo (en metros) después de ' + mth('t') + ' segundos es ' + mth('h(t) = −5t² + ' + v + 't + ' + h0) + '.', steps: [
      P('U', 'h(1) = −5 + ' + v + ' + ' + h0, '¿Cuál es la altura de la pelota después de un segundo?', -5 + v + h0, 'Sustituya t = 1.'),
      P('En el ', 't = ' + F('−b', '2a') + ' = ' + F(-v, -10), '¿Después de cuántos segundos la pelota alcanza su altura máxima?', tm, 'La coordenada t del vértice de la parábola.'),
      P('C', 'h(' + tm + ') = ?', '¿Cuál es la altura máxima de la pelota?', hm, 'Sustituya el resultado de la parte 2.'),
      P('D', '−5t² + ' + v + 't + ' + h0 + ' = 0', '¿Después de cuántos segundos la pelota toca el suelo? (2 decimales)', tg, 'Resuelva la ecuación cuadrática y tome la solución positiva.', { tol: 0.011 }),
      P('Un ', 'h(t) = ' + h0, 'La pelota se lanzó desde una altura de ' + mth(h0) + ' metros. ¿Cuánto tiempo estuvo la pelota por encima de esta altura?', v / 5, 'Resuelva h(t) = ' + h0 + ': una de las soluciones es t = 0.')] };
  } });

  // ---------- וקטורים ומספרים מרוכבים ----------
  lq({ id: 'lq-vector', em: '➡️', name: 'Vectores en el espacio', topic: 'vektor', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]), u = shuf(Q4.slice(0, 3)).map(function (x) { return x * pick([1, -1]); }), dd = Q4[3], v, cr;
    do { v = [R(-4, 4), R(-4, 4), R(-4, 4)]; cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; } while (!(cr[0] || cr[1] || cr[2]));
    var A = [R(-3, 3), R(-3, 3), R(-3, 3)], B = [A[0] + u[0], A[1] + u[1], A[2] + u[2]], C = [A[0] + v[0], A[1] + v[1], A[2] + v[2]];
    var dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], lv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), ang = Math.acos(dot / (dd * lv)) * 180 / Math.PI;
    var area = Math.sqrt(cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]) / 2;
    return { ex: 'Dados los puntos ' + mth('A' + pt(A[0], A[1], A[2])) + ', ' + mth('B' + pt(B[0], B[1], B[2])) + ', ' + mth('C' + pt(C[0], C[1], C[2])) + '.', steps: [
      P('U', '|AB| = √(' + u.map(p).join('² + ') + '²)', 'Calcule la longitud del vector AB.', dd, 'Calcule las componentes de AB = B − A y luego la raíz cuadrada de la suma de sus cuadrados.'),
      P('En el ', 'AB · AC', 'Calcule el producto escalar de AB y AC.', dot, 'Multiplique componente por componente y sume.'),
      P('C', 'cos α = ' + F('AB · AC', '|AB| · |AC|'), 'Calcule la medida del ángulo BAC (en grados, 1 decimal).', ang, 'Divida el producto escalar entre el producto de las longitudes.', { tol: 0.15 }),
      P('D', 'S = ½ · |AB| · |AC| · sin α', 'Calcule el área del triángulo ABC (2 decimales).', area, 'La mitad del producto de las longitudes por el seno del ángulo de la parte 3.', { tol: 0.03 }),
      P('Un ', 'D = B + AC', 'El punto D se ubica de modo que el cuadrilátero ABDC sea un paralelogramo. ¿Cuál es la coordenada z de D?', A[2] + u[2] + v[2], 'En el paralelogramo ABDC: BD = AC.')] };
  } });

  lq({ id: 'lq-complex', em: '🌀', name: 'Números complejos', topic: 'merukav', gen: function () {
    var bs = pick([[3, 4], [4, 3], [5, 12], [12, 5], [3, 4], [4, 3]]), k = bs[0] < 5 && Math.random() < .3 ? 2 : 1, a = bs[0] * k * pick([1, -1]), b = bs[1] * k * pick([1, -1]), r = Math.sqrt(a * a + b * b);
    var th = Math.atan2(b, a) * 180 / Math.PI; if (th < 0) th += 360; var th3 = (3 * th) % 360;
    return { ex: 'Dado el número complejo ' + mth('z = ' + zs(a, b)) + '.', steps: [
      P('U', '|z| = √(' + p(a) + '² + ' + p(b) + '²)', 'Calcule el valor absoluto de z.', r, 'La raíz cuadrada de la suma de los cuadrados de las partes real e imaginaria.'),
      P('b (1)', 'z² = (' + zs(a, b) + ')²', '¿Cuál es la parte real de z²?', a * a - b * b, '(a + bi)² = a² − b² + 2abi.'),
      P('b (2)', 'Im(z²) = 2ab', '¿Cuál es la parte imaginaria de z²?', 2 * a * b, 'El doble del producto de las partes real e imaginaria.'),
      P('C', 'z · z̄ = |z|²', 'Calcule z por su conjugado.', r * r, 'El producto de un número por su conjugado es el cuadrado de su valor absoluto.'),
      P('D', 'tan θ = ' + F(b, a), 'Calcule el argumento de z, entre 0° y 360° (1 decimal).', th, 'Primero determine en qué cuadrante está z.', { tol: 0.15 }),
      P('Un ', 'arg(z³) = 3θ', 'Calcule el argumento de z³, entre 0° y 360° (1 decimal).', th3, 'Por el teorema de De Moivre, multiplique el argumento por 3 y reste 360° si es necesario.', { tol: 0.4 })] };
  } });

  // מבנה המבחן לדוגמה לכל שאלון, לפי השאלונים של חורף תשפ״ו (תוכנית חדשה): הפרקים, כמה שאלות עונים ונקודות לשאלה.
  // 'short' = שאלה של פרק השאלות הקצרות (שני תרגילים קצרים מנושאי השאלון).
  var LQX = {
    '35172': { pts: 20, n: 6, ch: [['', ['lq-stat6', 'lq-cards', 'lq-ahuzim', 'lq-linear', 'lq-shetach', 'lq-seker']]] },
    '35371': { pts: 22, n: 6, ch: [['', ['lq-gdila3', 'lq-stiya', 'lq-cards', 'lq-prob-tree', 'lq-trig3', 'lq-dimyon']]] },
    '35372': { pts: 27, n: 4, ch: [['Sección 1 – Programación lineal, geometría analítica', ['lq-lp', 'lq-kav3']], ['Sección 2 – Distribución normal, modelo cuadrático, cuerpos en el espacio', ['lq-normal', 'lq-quad', 'lq-merchav']]] },
    '35471': { pts: 20, n: 5, ch: [['Sección 1 – Estadística y probabilidad', ['lq-normal', 'lq-regression', 'lq-prob-tree']], ['Sección 2 – Geometría', ['lq-circle', 'lq-anakh']], ['Sección 3 – Cálculo diferencial e integral', ['lq-poly', 'lq-rational', 'lq-kitzon', 'lq-sqrt']]] },
    '35472': { pts: 100 / 3, n: 3, ch: [['Sección 1 – Sucesiones, geometría del espacio, crecimiento y decrecimiento', ['lq-sidra', 'lq-merchav', 'lq-gdila']], ['Sección 2 – Funciones exponenciales y logarítmicas', ['lq-exp', 'lq-ln']]] },
    '35571': { pts: 20, n: 5, ch: [['Sección 1 – Preguntas cortas', ['short']], ['Sección 2 – Sucesiones y probabilidad', ['lq-bernoulli', 'lq-sidra', 'lq-prob-tree']], ['Sección 3 – Geometría plana y trigonometría', ['lq-trig-tri', 'lq-circle']], ['Sección 4 – Cálculo diferencial e integral', ['lq-trigf', 'lq-sqrt', 'lq-kitzon', 'lq-rational', 'lq-poly']]] },
    '35572': { pts: 100 / 3, n: 3, ch: [['Sección 1 – Geometría analítica, vectores, números complejos', ['lq-vector', 'lq-complex', 'lq-circle']], ['Sección 2 – Crecimiento y decrecimiento, funciones exponenciales y logarítmicas', ['lq-gdila', 'lq-exp', 'lq-ln']]] }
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
  var QN = [['35172', '3 unidades · Examen 35172', 'Primer examen: datos y gráficos, estadística y probabilidad, perímetros y áreas, Pitágoras, porcentajes y modelos lineales', 6, 90, 'Seis preguntas, 20 puntos cada una. Responda todas las que quiera y reúna hasta 100 puntos. Una hora y media.'],
    ['35371', '3 unidades · Examen 35371', 'Crecimiento y decrecimiento, desviación estándar, probabilidad, razón y semejanza, trigonometría, ángulos y cuadriláteros (incluido material de décimo grado)', 6, 135, 'Seis preguntas, 22 puntos cada una. Responda todas las que quiera y reúna hasta 100 puntos. Dos horas y cuarto.'],
    ['35372', '3 unidades · Examen 35372', 'Distribución normal, modelo cuadrático, programación lineal, cuerpos en el espacio y la recta', 4, 135, 'Seis preguntas en dos secciones. Responda 4, al menos una de cada sección, 27 puntos por pregunta. Dos horas y cuarto.'],
    ['35471', '4 unidades · Examen 35471', 'Geometría analítica y la circunferencia, funciones y derivadas, problemas de optimización, integrales, trigonometría, estadística, regresión, distribución normal y probabilidad', 5, 210, 'Ocho preguntas en tres secciones. Responda 5, al menos una de cada sección, 20 puntos por pregunta. Tres horas y media.'],
    ['35472', '4 unidades · Examen 35472', 'Vectores y cuerpos en el espacio, funciones exponenciales y logarítmicas, crecimiento y decrecimiento, sucesiones', 3, 120, 'Cinco preguntas en dos secciones. Responda 3, al menos una de cada sección, 33⅓ puntos por pregunta. Dos horas.'],
    ['35571', '5 unidades · Examen 35571', 'Geometría analítica y la circunferencia, semejanza y Thales, cálculo diferencial e integral, funciones trigonométricas, sucesiones e inducción, probabilidad y Bernoulli', 5, 225, 'Ocho preguntas en cuatro secciones. Responda 5: al menos una de la primera o la segunda sección, al menos una de la tercera sección y al menos una de la cuarta sección. 20 puntos por pregunta. Tres horas y 45 minutos.'],
    ['35572', '5 unidades · Examen 35572', 'Geometría analítica y cónicas, potencias y logaritmos, crecimiento y decrecimiento, vectores y espacio, números complejos', 3, 150, 'Cinco preguntas en dos secciones. Responda 3, al menos una de cada sección, 33⅓ puntos por pregunta. Dos horas y media.']];
  window.MX = { T: T, QN: QN, LQ: LQ, LQX: LQX, lqPick: lqPick, parseVal: parseVal, gcd: gcd };
  if (DATA_ONLY) return;
  function card(t) {
    var s = st.t[t.id], stars = '';
    for (var i = 1; i <= 3; i++) stars += '<i class="' + (s && s.max >= i ? 'on' : '') + '">★</i>';
    return '<button type="button" class="mx-topic" data-topic="' + t.id + '"><span class="em" aria-hidden="true">' + t.em + '</span><span><b>' + t.name + '</b><small>' + t.grade + (s && s.done ? ' · ' + s.done + ' ejercicios' : '') + '</small></span><span class="mx-stars" aria-label="Pasos completados">' + stars + '</span></button>';
  }
  function renderList() {
    var html = T.filter(function (t) { return !t.bg; }).map(card).join('');
    html += '<h3 class="mx-sec">🎓 Para la Bagrut, por examen</h3><p class="note">Basado en los exámenes de invierno y verano de 5787 (2027, el nuevo programa) y en las recomendaciones didácticas del Ministerio de Educación. Antes del examen, revise la lista de temas de este año (mikud). Un tema que aparece en varios exámenes se incluye en cada uno de ellos.</p>';
    QN.forEach(function (qn) {
      var ts2 = T.filter(function (t) { return t.q && t.q.indexOf(qn[0]) > -1; });
      var ex = (st.exams || {})[qn[0]];
      html += '<details class="mx-q"><summary><b>' + qn[1] + '</b><small>' + qn[2] + ' · ' + ts2.length + ' temas</small></summary>' +
        '<p class="note">🕒 En el examen real: ' + qn[5] + '</p>' +
        '<div class="ex-cta"><button type="button" class="btn btn-gold btn-sm" data-exam="' + qn[0] + '">📝 Prueba de práctica · ' + LQX[qn[0]].n + ' preguntas</button>' + (ex ? '<small>Mejor puntaje: ' + ex.best + '</small>' : '<small>Preguntas largas con partes, como en el examen, con temporizador</small>') + '</div>' +
        '<div class="mx-list">' + ts2.map(card).join('') + '</div></details>';
    });
    var old = T.filter(function (t) { return t.bg && !(t.q && t.q.length); });
    if (old.length) html += '<details class="mx-q"><summary><b>Temas del programa anterior</b><small>No están en los exámenes de 5787 · ' + old.length + ' temas</small></summary><div class="mx-list">' + old.map(card).join('') + '</div></details>';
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
      $('mx-next').textContent = i === frames.length - 1 ? 'Practicar →' : 'Siguiente ›';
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
    function btn() { $('mx-play').textContent = playing ? '⏸ Pausar' : (i === frames.length - 1 && !playing ? '↺ Empezar de nuevo' : '▶ Reproducir'); $('mx-play').setAttribute('aria-pressed', playing); }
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
    function sndBtn() { $('mx-snd').textContent = st.sound ? '🔊 Narración' : '🔇 Desactivar sonido'; }
    sndBtn();
    return { load: function (f) { stop(); frames = f; i = 0; show(); btn(); }, stop: stop };
  })();

  // ---------- תרגול ----------
  var prob = null, k = 0, tries = 0, clean = true, busy = false;
  function newProblem() {
    var s = ts(cur.id);
    prob = cur.gen(s.lv); k = 0; tries = 0; clean = true; busy = false;
    $('mx-lv').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-lv="' + n + '" class="' + (n === s.lv ? 'on' : '') + '">Nivel ' + n + (s.max >= n ? ' ★' : '') + '</button>'; }).join('');
    $('mx-streak').innerHTML = s.lv === 3 && s.max >= 3 ? '¡Ha completado todos los niveles! Siga practicando todo lo que quiera.' : '<span>Acierte ' + (3 - s.streak) + ' más seguidas para llegar al siguiente nivel</span> ' + [0, 1, 2].map(function (n) { return '<i class="' + (n < s.streak ? 'on' : '') + '"></i>'; }).join('');
    $('mx-ex').innerHTML = '<div dir="ltr">' + prob.ex + '</div>';
    $('mx-done').innerHTML = ''; $('mx-end').hidden = true; $('mx-stepbox').hidden = false;
    step();
  }
  function step() {
    var s = prob.steps[k];
    $('mx-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('mx-q').innerHTML = '<span class="pill">Paso ' + (k + 1) + ' de ' + prob.steps.length + '</span> ' + s.q;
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
        if (t.lv < 3) { t.lv++; msg = '🎉 ¡Ha subido al nivel ' + t.lv + '! Los ejercicios serán un poco más difíciles.'; }
        else msg = '🏆 Ha completado el nivel más alto de este tema. ¡Felicitaciones!';
        used({ action: 'level_up', topic: cur.id, lv: t.lv });
      } else msg = pick(['¡Excelente! Lo resolvió usted solo.', '¡Muy bien!', '¡Correcto! Exactamente.', '¡Bien hecho!']);
    } else { t.streak = 0; msg = 'Ha terminado el ejercicio. En el siguiente, intente hacer todos los pasos por su cuenta.'; }
    save(KEY, st);
    $('mx-stepbox').hidden = true; $('mx-end').hidden = false;
    $('mx-end-msg').innerHTML = '<div class="mx-fin" dir="ltr">' + (prob.fin || fmtAns(prob.steps[prob.steps.length - 1])) + '</div><p>' + msg + '</p>' +
      (up && cur.bg ? '<div class="mx-support"><p>💛 Las herramientas de aquí son gratuitas y requieren muchas horas de trabajo. Si le ayudan a prepararse para la Bagrut, puede ayudar a mantener el proyecto, aunque sea con una pequeña cantidad.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoyar el proyecto</a></div>' : '');
    try { $('mx-nextp').focus({ preventScroll: true }); } catch (e) {}
    used({ action: 'solved', topic: cur.id, clean: clean ? 1 : 0, lv: t.lv });
    // התקדמות יומית: תרגיל שנפתר = יום של תרגול (assets/hitkadmut.js). כשכבר מוצגת בקשת התמיכה של עליית שלב – רק סופרים
    if (window.HK) { if (up && cur.bg) HK.mark('matematika', 5, 'matematika'); else HK.done('matematika', { el: $('mx-hk'), title: 'Otro día de práctica ✓', help: 'La práctica aquí es gratuita y sin anuncios', share: 'Hoy practiqué matemáticas paso a paso, con una breve lección y pistas. Gratis:' }); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  $('mx-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !prob || k >= prob.steps.length) return;
    var s = prob.steps[k], raw = $('mx-in').value;
    if (!raw.trim()) { $('mx-fb').textContent = 'Escriba un número en el recuadro y haga clic en "Comprobar".'; return; }
    var v = parseVal(raw);
    if (isNaN(v)) { $('mx-fb').textContent = 'No pude leer ese número. Puede escribir, por ejemplo, 12, ‎-3, 2.5 o 3/4.'; $('mx-fb').className = 'mx-fb no'; return; }
    var tol = s.tol || 1e-6;
    // תשובה שהיא שבר שלא נגמר (כמו 20/21): מקבלים גם עיגול לשתי ספרות אחרי הנקודה
    if (!s.tol && Math.abs(Math.round(s.a * 1000) / 1000 - s.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
    if (Math.abs(v - s.a) <= tol) {
      if (s.fr && raw.indexOf('/') > -1) {
        var q = raw.replace(/\s/g, '').replace(/[−–]/g, '-').split('/');
        if (gcd(+q[0], +q[1]) !== 1) { $('mx-fb').textContent = 'Está prácticamente bien, pero se puede simplificar más. Divida otra vez entre el mismo número.'; $('mx-fb').className = 'mx-fb no'; return; }
      }
      finishStep(true);
    } else {
      tries++; clean = false;
      if (tries === 1) { $('mx-fb').textContent = 'Todavía no. Intente de nuevo; hay una pista abajo.'; $('mx-hint').hidden = false; $('mx-hint').textContent = '💡 ' + s.hint; }
      else { $('mx-fb').textContent = 'Tampoco es esa. Aquí está la respuesta, y pasamos al siguiente paso.'; busy = true; setTimeout(function () { busy = false; finishStep(false); }, 1300); }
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
    var L = ['U', 'En el '];
    if (id === 'short') {
      var tt = shuf(examTopics(qid).slice()).slice(0, 2), ps = tt.map(function (t) { return t.gen(lv); }), steps = [];
      ps.forEach(function (pr, n) { pr.steps.forEach(function (s, j) { var o = {}; for (var kk in s) o[kk] = s[kk]; o.sec = L[n] + (pr.steps.length > 1 ? ' (' + (j + 1) + ')' : ''); steps.push(o); }); });
      return { t: { id: tt[0].id, em: '✏️', name: 'Preguntas cortas: ' + tt[0].name + ' · ' + tt[1].name }, ch: chName, long: 1, p: { steps: steps, ex: ps.map(function (pr, n) { return '<b>' + L[n] + '. ' + tt[n].name + '</b><div class="mx-ex" dir="ltr" style="margin:.3rem 0 .7rem">' + pr.ex + '</div>'; }).join('') }, k: 0, ok: 0, log: [] };
    }
    var o = LQ[id], has = T.some(function (x) { return x.id === o.topic; });
    return { t: { id: has ? o.topic : '', em: o.em, name: o.name }, ch: chName, long: 1, p: o.gen(), k: 0, ok: 0, log: [] };
  }
  function ptsTxt(v) { return Math.abs(v - 100 / 3) < 1e-9 ? '33⅓' : String(Math.round(v * 10) / 10); }
  function startExam(qid) {
    var qn = QN.filter(function (x) { return x[0] === qid; })[0], lv = THREE.indexOf(qid) > -1 ? 2 : 3, cfg = LQX[qid];
    EX = { qid: qid, name: qn[1], lv: lv, i: 0, start: Date.now(), done: false, pts: cfg.pts, items: lqPick(qid).map(function (x) { return lqItem(qid, cfg.ch[x[0]][0], x[1], lv); }) };
    player.stop(); $('mx-home').hidden = true; $('mx-topic').hidden = true; $('mx-exam').hidden = false;
    $('ex-title').textContent = 'Prueba de práctica · ' + qn[1];
    $('ex-rec').textContent = 'En el examen real: ' + (qn[5] || '');
    clearInterval(exTimer); exTimer = setInterval(function () { if (EX && !EX.done) $('ex-time').textContent = '⏱ ' + mmss(Date.now() - EX.start); }, 1000);
    $('ex-time').textContent = '⏱ 0:00';
    exRender(); $('mx-exam').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used({ action: 'exam_start', q: qid });
  }
  function exRender() {
    var it = EX.items[EX.i], s = it.p.steps[it.k];
    $('ex-prog').innerHTML = EX.items.map(function (x, n) { return '<i class="' + (n < EX.i ? 'd' : n === EX.i ? 'c' : '') + '"></i>'; }).join('');
    $('ex-head').innerHTML = '<span class="pill">Pregunta ' + (EX.i + 1) + ' de ' + EX.items.length + '</span> ' + (it.ch ? '<small class="muted">' + it.ch + '</small>' : '') + '<br>' + it.t.em + ' ' + it.t.name + ' <small class="muted">· ' + ptsTxt(EX.pts) + ' puntos</small>';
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
    if (!raw.trim()) { $('ex-fb').textContent = 'Escriba una respuesta o haga clic en "Omitir".'; return; }
    var r = rightAns(s, raw);
    if (r === null) { $('ex-fb').textContent = 'No pude leer ese número. Por ejemplo: 12, ‎-3, 2.5 o 3/4.'; return; }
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
    var msg = score >= 90 ? '¡Excelente! Está listo para este examen.' : score >= 70 ? 'Muy bien. Un poco más de práctica en los temas de abajo y lo logrará.' : score >= 50 ? 'Un buen comienzo. Cada tema que practique ahora mejorará su puntaje.' : 'Para eso sirve esto: saber por dónde empezar. Practicaremos un tema tras otro y luego volveremos a la prueba.';
    $('ex-run').hidden = true; $('ex-end').hidden = false;
    $('ex-end').innerHTML = '<div class="ex-score"><b>' + score + '</b><span>de 100</span></div>' +
      '<p class="ex-meta">' + EX.name + ' · ' + EX.items.length + ' preguntas · ⏱ ' + mmss(time) + (prev.best != null ? ' · Su mejor puntaje hasta ahora: ' + st.exams[EX.qid].best : '') + '</p>' +
      '<p class="ex-msg">' + msg + '</p>' +
      '<ul class="ex-res">' + EX.items.map(function (it) {
        var full = it.ok === it.p.steps.length;
        return '<li><span>' + (full ? '✓' : it.ok ? '◐' : '✗') + ' ' + it.t.name + '</span><small>' + it.ok + '/' + it.p.steps.length + ' partes · ' + ptsTxt(EX.pts * it.ok / it.p.steps.length) + ' pts</small>' + (full || !it.t.id ? '' : '<button type="button" class="linkish" data-topic="' + it.t.id + '">Practicar</button>') + '</li>';
      }).join('') + '</ul>' +
      (weak.length ? '<p class="note">Al hacer clic en "Practicar" se abren la lección y los ejercicios de ese tema.</p>' : '') +
      '<div class="btns c"><button class="btn btn-gold" type="button" id="ex-again">Nueva prueba del mismo examen</button><button class="btn btn-line" type="button" id="ex-home">Todos los temas</button></div>' +
      '<div class="mx-support"><p>💛 Las herramientas de aquí son gratuitas y requieren muchas horas de trabajo. Si le ayudan a prepararse para la Bagrut, puede ayudar a mantener el proyecto, aunque sea con una pequeña cantidad.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Apoyar el proyecto</a></div>';
    window.scrollTo({ top: $('mx-exam').offsetTop - 10, behavior: 'smooth' });
    used({ action: 'exam_done', q: EX.qid, score: score, mins: Math.round(time / 60000) });
  }
  function exExit() { clearInterval(exTimer); EX = null; $('mx-exam').hidden = true; $('mx-home').hidden = false; $('ex-run').hidden = false; $('ex-end').hidden = true; history.replaceState(null, '', location.pathname); renderList(); }
  $('mx-exam').addEventListener('click', function (e) {
    if (e.target.id === 'ex-quit') { if (EX && !EX.done && !confirm('¿Salir de la prueba? Su progreso en esta prueba no se guardará.')) return; exExit(); return; }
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
