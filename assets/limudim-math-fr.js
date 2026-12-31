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
  var TRI = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L190 140 L30 20 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M30 124 h16 v16" fill="none" stroke="#dcb769" stroke-width="2"/><text x="110" y="162" fill="#eef1f8" font-size="18" text-anchor="middle">b = 4</text><text x="8" y="85" fill="#eef1f8" font-size="18">a = 3</text><text x="122" y="70" fill="#ecca83" font-size="18">c = ?</text><text x="100" y="40" fill="#a1abc2" font-size="12">hypoténuse</text></svg>';
  var SQ = '<svg viewBox="0 0 260 250" class="mx-svg" aria-hidden="true"><g transform="translate(60,40)"><path d="M0 120 L80 120 L0 60 Z" fill="none" stroke="#86c5e6" stroke-width="2.5"/><rect x="-60" y="60" width="60" height="60" fill="rgba(127,209,168,.25)" stroke="#7fd1a8"/><text x="-30" y="96" fill="#eef1f8" font-size="15" text-anchor="middle">9</text><rect x="0" y="120" width="80" height="80" fill="rgba(134,197,230,.22)" stroke="#86c5e6"/><text x="40" y="165" fill="#eef1f8" font-size="15" text-anchor="middle">16</text><path d="M0 60 L80 120 L140 40 L60 -20 Z" fill="rgba(220,183,105,.22)" stroke="#dcb769"/><text x="70" y="55" fill="#ecca83" font-size="16" text-anchor="middle">25</text></g></svg>';

  // =====================================================================
  //  הנושאים
  // =====================================================================
  var T = [];

  // ---------- 1. סדר פעולות חשבון ----------
  T.push({ id: 'seder', em: '🧮', name: 'Ordre des opérations', grade: 'Niveaux 3–6',
    lesson: [
      { m: '3 + 4 × 2 = ?', t: 'Combien font trois plus quatre fois deux ? Beaucoup de gens répondent quatorze. Voyons pourquoi la réponse est onze.' },
      { m: heB('<ol class="mx-rules"><li><b>Parenthèses</b> ( )</li><li><b>Multiplication et division</b> × ÷</li><li><b>Addition et soustraction</b> + −</li></ol>'), t: 'Il existe un ordre précis. D\'abord, ce qui est entre parenthèses. Ensuite, la multiplication et la division. Seulement à la fin, l\'addition et la soustraction.' },
      { m: '3 + ' + M('4 × 2'), t: 'Notre problème n\'a pas de parenthèses, donc on commence par la multiplication : quatre fois deux.' },
      { m: '3 + ' + M('8'), t: 'Quatre fois deux font huit. On remplace la multiplication par son résultat.' },
      { m: '3 + 8 = <b class="ok">11</b>', t: 'Et seulement maintenant on additionne : trois plus huit, onze.' },
      { m: M('(3 + 4)') + ' × 2 = 7 × 2 = <b class="ok">14</b>', t: 'Et si on veut additionner d\'abord ? On met des parenthèses. Les parenthèses signifient : calcule-moi en premier. On obtient alors quatorze.' },
      { m: '20 − ' + M('6 ÷ 2') + ' + 1<br>20 − 3 + 1 = <b class="ok">18</b>', t: 'Une règle de plus : quand plusieurs opérations sont au même niveau, comme soustraction et addition, on suit l\'ordre d\'écriture, de gauche à droite.' },
      { m: he('À toi ! Une opération à chaque étape.'), t: 'À toi de jouer. À chaque étape, calcule une seule opération, et le problème se raccourcit tout seul.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 20), b = R(2, 9), c = R(2, 9);
        if (Math.random() < .5) return { ex: a + ' + ' + b + ' × ' + c, steps: [
          { show: a + ' + ' + M(b + ' × ' + c), q: 'Que calcule-t-on en premier ? Combien font ' + b + ' × ' + c + '?', a: b * c, hint: 'La multiplication passe avant l\'addition. Commence par ' + b + ' × ' + c + '.' },
          { show: a + ' + ' + M(b * c), q: 'Et maintenant : ' + a + ' + ' + (b * c) + ' = ?', a: a + b * c, hint: 'Il ne reste que l\'addition.' }] };
        a = R(1, b * c - 1);
        return { ex: b + ' × ' + c + ' − ' + a, steps: [
          { show: M(b + ' × ' + c) + ' − ' + a, q: 'Que calcule-t-on en premier ? Combien font ' + b + ' × ' + c + '?', a: b * c, hint: 'La multiplication passe avant la soustraction.' },
          { show: M(b * c) + ' − ' + a, q: (b * c) + ' − ' + a + ' = ?', a: b * c - a, hint: 'Il ne reste que la soustraction.' }] };
      }
      if (lv === 2) {
        var x = R(2, 12), y = R(2, 12), z = R(2, 6), w = R(1, (x + y) * z - 1);
        return { ex: '(' + x + ' + ' + y + ') × ' + z + ' − ' + w, steps: [
          { show: M('(' + x + ' + ' + y + ')') + ' × ' + z + ' − ' + w, q: 'D\'abord les parenthèses : ' + x + ' + ' + y + ' = ?', a: x + y, hint: 'Ce qui est entre parenthèses passe toujours en premier.' },
          { show: M((x + y) + ' × ' + z) + ' − ' + w, q: 'Maintenant la multiplication : ' + (x + y) + ' × ' + z + ' = ?', a: (x + y) * z, hint: 'La multiplication passe avant la soustraction.' },
          { show: M((x + y) * z) + ' − ' + w, q: ((x + y) * z) + ' − ' + w + ' = ?', a: (x + y) * z - w, hint: 'Il ne reste que la soustraction.' }] };
      }
      var e = R(2, 9), d = e * R(2, 9), bb = R(5, 15), cc = R(1, bb - 1), aa = R(2, 6);
      return { ex: aa + ' × (' + bb + ' − ' + cc + ') + ' + d + ' ÷ ' + e, steps: [
        { show: aa + ' × ' + M('(' + bb + ' − ' + cc + ')') + ' + ' + d + ' ÷ ' + e, q: 'D\'abord les parenthèses : ' + bb + ' − ' + cc + ' = ?', a: bb - cc, hint: 'D\'abord les parenthèses.' },
        { show: M(aa + ' × ' + (bb - cc)) + ' + ' + d + ' ÷ ' + e, q: 'Multiplication : ' + aa + ' × ' + (bb - cc) + ' = ?', a: aa * (bb - cc), hint: 'La multiplication et la division passent avant l\'addition. Commence par la plus à gauche.' },
        { show: (aa * (bb - cc)) + ' + ' + M(d + ' ÷ ' + e), q: 'Division : ' + d + ' ÷ ' + e + ' = ?', a: d / e, hint: 'La division passe aussi avant l\'addition.' },
        { show: M((aa * (bb - cc)) + ' + ' + (d / e)), q: 'Et enfin : ' + (aa * (bb - cc)) + ' + ' + (d / e) + ' = ?', a: aa * (bb - cc) + d / e, hint: 'Il ne reste que l\'addition.' }] };
    } });

  // ---------- 2. חיבור וחיסור שברים ----------
  function simplifyStep(n, d) {
    var g = gcd(n, d);
    if (g === 1) return null;
    return { show: F(n, d), q: 'On peut simplifier : divise le numérateur et le dénominateur par ' + g + '. Quelle est la fraction simplifiée ?', a: n / d, fr: [n / g, d / g], hint: n + ' ÷ ' + g + ' = ' + (n / g) + ', et ' + d + ' ÷ ' + g + ' = ' + (d / g) + '. On l\'écrit ainsi : ' + (n / g) + '/' + (d / g) };
  }
  T.push({ id: 'shvarim', em: '🍕', name: 'Addition et soustraction de fractions', grade: 'Niveaux 4–6',
    lesson: [
      { m: F(1, 2) + ' + ' + F(1, 3) + ' = ?', t: 'Combien font un demi plus un tiers ? On ne peut pas additionner les nombres tels quels, car les parts n\'ont pas la même taille.' },
      { m: bars([[1, 2], [1, 3, ' b']]), t: 'Un demi est une grosse part, et un tiers une plus petite. Pour les additionner, il faut découper les deux en parts de même taille.' },
      { m: bars([[3, 6], [2, 6, ' b']]) + he('Dénominateur commun : <b>6</b>'), t: 'Six est divisible à la fois par deux et par trois. C\'est le dénominateur commun. Un demi vaut trois sixièmes, et un tiers vaut deux sixièmes.' },
      { m: F(1, 2) + ' = ' + F('1 × 3', '2 × 3') + ' = ' + F(3, 6), t: 'Tout ce qu\'on fait au dénominateur, on le fait aussi au numérateur. On a multiplié le dénominateur par trois, donc on multiplie aussi le numérateur par trois.' },
      { m: F(3, 6) + ' + ' + F(2, 6) + ' = ' + F(M(5), 6), t: 'Maintenant les parts ont la même taille. On additionne seulement les numérateurs : trois plus deux, cinq. Le dénominateur reste six.' },
      { m: F(2, 8) + ' = ' + F('2 ÷ 2', '8 ÷ 2') + ' = ' + F(1, 4), t: 'À la fin, vérifie si tu peux simplifier : divise le numérateur et le dénominateur par le même nombre. Deux huitièmes font un quart.' },
      { m: heB('<ol class="mx-rules"><li>Dénominateur commun</li><li>Convertir chaque fraction</li><li>Additionner les numérateurs</li><li>Simplifier</li></ol>'), t: 'L\'ordre : trouver un dénominateur commun, convertir chaque fraction, additionner les numérateurs, puis simplifier.' }
    ],
    gen: function (lv) {
      var a, b, c, d, st = [], s;
      if (lv === 1) {
        d = R(3, 12); do { a = R(1, d - 1); c = R(1, d - 1); } while (gcd(a, d) !== 1 || gcd(c, d) !== 1);
        st.push({ show: F(a, d) + ' + ' + F(c, d), q: 'Le dénominateur est le même. Combien font ' + a + ' + ' + c + ' (la somme des numérateurs) ?', a: a + c, hint: 'Quand les dénominateurs sont égaux, on additionne seulement les numérateurs. Le dénominateur reste ' + d + '.' });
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
        st.push({ show: F(a, b) + op + F(c, d), q: 'Le dénominateur commun est ' + d + '. Par quoi multiplie-t-on ' + b + ' pour obtenir ' + d + '?', a: L / b, hint: d + ' ÷ ' + b + ' = ?' });
      } else {
        st.push({ show: F(a, b) + op + F(c, d), q: 'Quel est le plus petit dénominateur commun de ' + b + ' et ' + d + '?', a: L, hint: 'Le plus petit nombre divisible à la fois par ' + b + ' et par ' + d + '. Essaie les multiples de ' + Math.max(b, d) + '.' });
      }
      st.push({ show: F(a, b) + ' = ' + F(a + ' × ' + (L / b), b + ' × ' + (L / b)), q: 'Quel est le nouveau numérateur de ' + a + '/' + b + '?', a: n1, hint: 'Multiplie le numérateur ' + a + ' par le même nombre que celui par lequel on a multiplié le dénominateur : ' + (L / b) + '.' });
      if (L !== d) st.push({ show: F(c, d) + ' = ' + F(c + ' × ' + (L / d), d + ' × ' + (L / d)), q: 'Et quel est le nouveau numérateur de ' + c + '/' + d + '?', a: n2, hint: 'Multiplie ' + c + ' en ' + (L / d) + '.' });
      st.push({ show: F(n1, L) + op + F(n2, L), q: (minus ? 'Soustraire' : 'Additionner') + ' les numérateurs : ' + n1 + op + n2 + ' = ?', a: sum, hint: 'Le dénominateur reste ' + L + '. On ne travaille que sur les numérateurs.' });
      s = simplifyStep(sum, L); if (s) st.push(s);
      return { ex: F(a, b) + op + F(c, d), steps: st, fin: fracVal(sum, L) };
    } });

  // ---------- 3. אחוזים ----------
  T.push({ id: 'achuzim', em: '％', name: 'Pourcentages', grade: 'Niveaux 6 et 8', q: ['35172', '35371'],
    lesson: [
      { m: '25% ' + he('sur') + ' 80 = ?', t: 'Pourcentage signifie parts sur cent. Vingt-cinq pour cent, c\'est vingt-cinq parties sur cent.' },
      { m: grid100(25), t: 'Imagine cent carrés. Vingt-cinq pour cent, ce sont vingt-cinq carrés sur les cent.' },
      { m: '1% = 80 ÷ 100 = ' + M('0.8'), t: 'Commence par un pour cent : divise par cent. Un pour cent de quatre-vingts fait zéro virgule huit.' },
      { m: '25% = 0.8 × 25 = <b class="ok">20</b>', t: 'Multiplie ensuite par le nombre de pour cent. Zéro virgule huit fois vingt-cinq font vingt.' },
      { m: '10% → ÷10<br>50% → ÷2<br>25% → ÷4', t: 'Raccourcis : dix pour cent revient à diviser par dix, cinquante pour cent équivaut à une moitié, et vingt-cinq pour cent à un quart.' },
      { m: he('Une remise de 20 % sur 150 ₪') + '<br>150 − 30 = <b class="ok">120 ₪</b>', t: 'Avec une remise, on calcule combien de shekels sont déduits et on soustrait ce montant du prix. Vingt pour cent de cent cinquante font trente, il reste cent vingt.' },
      { m: he('Quel pourcentage représente 12 sur 48 ?') + '<br>12 ÷ 48 = 0.25 → <b class="ok">25%</b>', t: 'Et dans l\'autre sens : quel pourcentage un nombre représente-t-il par rapport à un autre ? Divise, puis multiplie par cent.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var X = pick([10, 20, 25, 50, 5, 15, 30, 40, 75]), Y = (100 / gcd(X, 100)) * R(1, 12);
        if (Y < 20) Y *= 10;
        return { ex: X + '% ' + he('sur') + ' ' + Y, steps: [
          { show: '1% = ' + Y + ' ÷ 100', q: 'Quel est un pour cent de ' + Y + '? (' + Y + ' ÷ 100)', a: Y / 100, hint: 'Divise par cent : décale la virgule de deux rangs vers la gauche.' },
          { show: X + '% = ' + (Y / 100) + ' × ' + X, q: 'Multiplie maintenant par ' + X + ': ' + (Y / 100) + ' × ' + X + ' = ?', a: Y * X / 100, hint: 'Tu peux multiplier ' + Y + ' × ' + X + ' et diviser par cent.' }] };
      }
      if (lv === 2) {
        var Xp = pick([10, 15, 20, 25, 30, 40, 50]), P = (100 / gcd(Xp, 100)) * R(2, 20), off = P * Xp / 100;
        return { ex: he('Prix ' + P + ' ₪, une remise de ' + Xp + ' %. Combien paies-tu ?'), steps: [
          { show: Xp + '% ' + he('sur') + ' ' + P, q: 'Combien de shekels sont déduits ? (' + Xp + '% de ' + P + ')', a: off, hint: 'Un pour cent vaut ' + (P / 100) + '. Multiplie par ' + Xp + '.' },
          { show: P + ' − ' + off, q: 'Combien paies-tu après la remise ?', a: P - off, hint: 'Soustrais la remise du prix.' }] };
      }
      var B = pick([20, 25, 40, 50, 80, 200, 250, 400]), pc = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), A = B * pc / 100;
      if (A !== Math.round(A)) { B = 200; A = 2 * pc; }
      return { ex: he('Quel pourcentage représente ' + A + ' sur ' + B + '?'), steps: [
        { show: A + ' ÷ ' + B, q: 'Divise : ' + A + ' ÷ ' + B + ' = ? (une fraction convient aussi)', a: A / B, hint: 'Tu peux écrire ' + A + '/' + B + ', ou le calculer en décimal.' },
        { show: (A / B) + ' × 100', q: 'Multiplie par cent. Quel pourcentage cela donne-t-il ?', a: pc, hint: 'Décale la virgule de deux rangs vers la droite.' }] };
    } });

  // ---------- 4. משוואה ממעלה ראשונה ----------
  T.push({ id: 'mishvaa', em: '⚖️', name: 'Équations à une inconnue', grade: 'Niveaux 7–8', q: ['35172'],
    lesson: [
      { m: '2x + 3 = 11', t: 'Une équation ressemble à une balance. Ce qui est à gauche du signe égal pèse exactement autant que ce qui est à droite.' },
      { m: '<span class="mx-scale">⚖️</span><br>2x + 3 = 11', t: 'Le but : isoler x. Ce qu\'on fait d\'un côté, on le fait aussi de l\'autre, pour que la balance reste équilibrée.' },
      { m: '2x + 3 ' + M('− 3') + ' = 11 ' + M('− 3'), t: 'D\'abord, on se débarrasse du trois : on soustrait trois des deux côtés.' },
      { m: '2x = 8', t: 'Il reste : deux x égalent huit.' },
      { m: '2x ' + M('÷ 2') + ' = 8 ' + M('÷ 2'), t: 'Deux x, c\'est deux fois x. L\'inverse de la multiplication est la division, donc on divise les deux côtés par deux.' },
      { m: 'x = <b class="ok">4</b>', t: 'x égale quatre.' },
      { m: he('Vérification :') + ' 2·4 + 3 = 11 ✓', t: 'Tu peux toujours vérifier : remplace x par quatre, et tu obtiens onze. Correct !' },
      { m: '5x + 2 = 3x + 10<br>5x − 3x = 10 − 2<br>2x = 8', t: 'Quand il y a un x des deux côtés, regroupe tous les x d\'un côté et tous les nombres de l\'autre. Ce qui change de côté change de signe.' }
    ],
    gen: function (lv) {
      var x = nz(-9, 9);
      if (lv === 1) {
        var b = nz(-15, 15), c = x + b;
        return { ex: lin(1, b) + ' = ' + num(c), steps: [
          { show: lin(1, b) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)) + ' = ' + num(c) + ' ' + M(b > 0 ? '− ' + b : '+ ' + (-b)), q: (b > 0 ? 'Soustrais ' + b : 'Ajoute ' + (-b)) + ' aux deux côtés. x = ?', a: x, hint: 'x = ' + num(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var a = R(2, 9) * (Math.random() < .2 ? -1 : 1), bb = nz(-15, 15), cc = a * x + bb;
        return { ex: lin(a, bb) + ' = ' + num(cc), steps: [
          { show: lin(a, bb) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)) + ' = ' + num(cc) + ' ' + M(bb > 0 ? '− ' + bb : '+ ' + (-bb)), q: 'Élimine ' + num(bb) + '. ' + lin(a, 0) + ' = ?', a: cc - bb, hint: num(cc) + (bb > 0 ? ' − ' + bb : ' + ' + (-bb)) + ' = ?' },
          { show: lin(a, 0) + ' = ' + num(cc - bb), q: 'Divise les deux côtés par ' + num(a) + '. x = ?', a: x, hint: num(cc - bb) + ' ÷ ' + p(a) + ' = ?' }], fin: 'x = ' + num(x) };
      }
      var A, C; do { A = nz(-6, 9); C = nz(-6, 9); } while (A === C);
      var B1 = nz(-12, 12), D = (A - C) * x + B1;
      return { ex: lin(A, B1) + ' = ' + lin(C, D), steps: [
        { show: lin(A, 0) + ' ' + M(C < 0 ? '+ ' + lin(-C, 0) : '− ' + lin(C, 0)) + ' = ' + num(D) + ' ' + M(B1 < 0 ? '+ ' + (-B1) : '− ' + B1), q: 'Place les x à gauche et les nombres à droite. Combien de x reste-t-il ? (' + num(A) + ' − ' + p(C) + ')', a: A - C, hint: 'Soustrais le coefficient de x à droite de celui à gauche.' },
        { show: lin(A - C, 0) + ' = ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1), q: 'Combien font ' + num(D) + (B1 < 0 ? ' + ' + (-B1) : ' − ' + B1) + '?', a: D - B1, hint: 'Le nombre ' + num(B1) + ' a changé de côté et de signe.' },
        { show: lin(A - C, 0) + ' = ' + num(D - B1), q: 'Divise par ' + num(A - C) + '. x = ?', a: x, hint: num(D - B1) + ' ÷ ' + p(A - C) + ' = ?' }], fin: 'x = ' + num(x) };
    } });

  // ---------- 5. פתיחת סוגריים וכינוס איברים ----------
  T.push({ id: 'pilug', em: '🔓', name: 'Développer les parenthèses et réduire les termes semblables', grade: 'Niveaux 7 et 9',
    lesson: [
      { m: '3(x + 4)', t: 'Un nombre placé juste devant une parenthèse signifie une multiplication : trois fois ce qui se trouve entre parenthèses.' },
      { m: '(x + 4) + (x + 4) + (x + 4)', t: 'Trois fois x plus quatre. Si on compte, il y a trois x ici, et trois fois quatre.' },
      { m: M('3·x') + ' + ' + M('3·4') + ' = 3x + 12', t: 'C\'est la distributivité : on multiplie le nombre extérieur par chacun des termes intérieurs.' },
      { m: '−2(x − 5) = −2x ' + M('+ 10'), t: 'Attention au signe moins : moins deux fois moins cinq font plus dix. Moins fois moins donne plus.' },
      { m: M('3x') + ' + 12 + ' + M('2x') + ' + 1', t: 'Après développement, réduis les termes semblables : les x avec les x, et les nombres avec les nombres.' },
      { m: '= <b class="ok">5x + 13</b>', t: 'Trois x plus deux x font cinq x. Douze plus un font treize.' }
    ],
    gen: function (lv) {
      var a = R(2, 9), b = nz(-9, 9);
      if (lv === 1) return { ex: num(a) + '(' + lin(1, b) + ')', steps: [
        { show: M(a + '·x') + ' + ' + a + '·' + p(b), q: 'Combien font ' + a + ' fois x ? (le coefficient de x)', a: a, hint: a + ' fois x font ' + a + 'x. Le nombre devant le x est ' + a + '.' },
        { show: a + 'x + ' + M(a + '·' + p(b)), q: 'Combien font ' + a + ' × ' + p(b) + '?', a: a * b, hint: b < 0 ? 'Positif fois négatif donne négatif.' : 'Multiplication habituelle.' }], fin: lin(a, a * b) };
      var c = nz(-6, 9), d = nz(-12, 12);
      if (lv === 2) return { ex: a + '(' + lin(1, b) + ') ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' ' + (c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Développe les parenthèses : ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplie ' + a + ' fois le nombre entre parenthèses.' },
        { show: M(a + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + ' ' + M(c < 0 ? '− ' + lin(-c, 0) : '+ ' + lin(c, 0)) + (d < 0 ? ' − ' + (-d) : ' + ' + d), q: 'Réduis les x : ' + a + ' + ' + p(c) + ' = ?', a: a + c, hint: 'Seulement les nombres devant le x.' },
        { show: lin(a + c, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (d < 0 ? ' − ' + (-d) : ' + ' + d)), q: 'Et maintenant les nombres : ' + num(a * b) + ' + ' + p(d) + ' = ?', a: a * b + d, hint: 'Seulement les nombres sans x.' }], fin: lin(a + c, a * b + d) };
      var c3 = R(2, 6), d3 = nz(-8, 8);
      return { ex: a + '(' + lin(1, b) + ') − ' + c3 + '(' + lin(1, d3) + ')', steps: [
        { show: a + 'x + ' + M(a + '·' + p(b)) + ' − ' + c3 + '(' + lin(1, d3) + ')', q: 'Développe la première parenthèse : ' + a + ' × ' + p(b) + ' = ?', a: a * b, hint: 'Multiplication habituelle.' },
        { show: lin(a, a * b) + ' ' + M('−' + c3 + 'x') + ' ' + M('−' + c3 + '·' + p(d3)), q: 'Dans la deuxième parenthèse, multiplie par ' + num(-c3) + ' (y compris le signe moins !). Combien font ' + num(-c3) + ' × ' + p(d3) + '?', a: -c3 * d3, hint: d3 < 0 ? 'Moins fois moins donne plus.' : 'Moins fois plus donne moins.' },
        { show: M(a + 'x − ' + c3 + 'x') + (a * b < 0 ? ' − ' + (-a * b) : ' + ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3)), q: 'Réduis les x : ' + a + ' − ' + c3 + ' = ?', a: a - c3, hint: 'Seuls les coefficients de x.' },
        { show: lin(a - c3, 0) + ' ' + M((a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b) + (-c3 * d3 < 0 ? ' − ' + (c3 * d3) : ' + ' + (-c3 * d3))), q: 'Et maintenant les nombres : ' + num(a * b) + ' + ' + p(-c3 * d3) + ' = ?', a: a * b - c3 * d3, hint: 'Seulement les nombres sans x.' }], fin: lin(a - c3, a * b - c3 * d3) };
    } });

  // ---------- 6. משפט פיתגורס ----------
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]];
  T.push({ id: 'pitagoras', em: '📐', name: 'Théorème de Pythagore', grade: 'Niveaux 7 à 9', q: ['35172'],
    lesson: [
      { m: TRI, t: 'Dans un triangle rectangle, le plus grand côté, opposé à l\'angle droit, s\'appelle l\'hypoténuse. Les deux autres côtés s\'appellent les côtés de l\'angle droit.' },
      { m: SQ, t: 'Si l\'on construit un carré sur chaque côté, l\'aire du carré sur l\'hypoténuse est exactement égale à la somme des deux autres carrés. Neuf plus seize, vingt-cinq.' },
      { m: 'a² + b² = c²', t: 'C\'est le théorème de Pythagore : a au carré plus b au carré égale c au carré. c est toujours l\'hypoténuse.' },
      { m: '3² + 4² = 9 + 16 = ' + M('25'), t: 'Dans notre exemple : trois au carré vaut neuf, quatre au carré vaut seize. Ensemble, vingt-cinq.' },
      { m: 'c = √25 = <b class="ok">5</b>', t: 'c au carré vaut vingt-cinq, donc c est la racine carrée de vingt-cinq : cinq.' },
      { m: he('Côté manquant :') + '<br>b² = c² − a²', t: 'Et si c\'est un côté de l\'angle droit qui manque ? On soustrait : le carré de l\'hypoténuse moins le carré du côté connu, puis on prend la racine carrée.' }
    ],
    gen: function (lv) {
      var t = pick(TRIPLES), k = lv === 1 ? R(1, 2) : 1, a = t[0] * k, b = t[1] * k, c = t[2] * k;
      if (Math.random() < .5) { var s = a; a = b; b = s; }
      if (lv === 1) return { ex: he('Côtés ' + a + ' et ' + b + '. Quelle est la longueur de l\'hypoténuse ?'), steps: [
        { show: M(a + '²') + ' + ' + b + '² = c²', q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: (a * a) + ' + ' + M(b + '²') + ' = c²', q: b + '² = ?', a: b * b, hint: b + ' × ' + b },
        { show: M((a * a) + ' + ' + (b * b)) + ' = c²', q: 'Combien vaut c² ?', a: c * c, hint: 'Additionne-les.' },
        { show: 'c = √' + (c * c), q: 'c = √' + (c * c) + ' = ?', a: c, hint: 'Quel nombre multiplié par lui-même donne ' + (c * c) + '?' }], fin: 'c = ' + c };
      if (lv === 2) return { ex: he('Hypoténuse ' + c + ', côté ' + a + '. Quelle est la longueur de l\'autre côté ?'), steps: [
        { show: 'b² = ' + M(c + '²') + ' − ' + a + '²', q: c + '² = ?', a: c * c, hint: c + ' × ' + c },
        { show: 'b² = ' + (c * c) + ' − ' + M(a + '²'), q: a + '² = ?', a: a * a, hint: a + ' × ' + a },
        { show: 'b² = ' + M((c * c) + ' − ' + (a * a)), q: 'Combien vaut b² ?', a: b * b, hint: 'Soustrais : le carré de l\'hypoténuse moins le carré du côté connu.' },
        { show: 'b = √' + (b * b), q: 'b = √' + (b * b) + ' = ?', a: b, hint: 'Quel nombre multiplié par lui-même donne ' + (b * b) + '?' }], fin: 'b = ' + b };
      var x = R(2, 9), y; do { y = R(2, 12); } while (TRIPLES.some(function (q) { return (q[0] === x && q[1] === y) || (q[1] === x && q[0] === y); }));
      var cc = Math.sqrt(x * x + y * y);
      return { ex: he('Côtés ' + x + ' et ' + y + '. Quelle est la longueur de l\'hypoténuse ? (arrondie au dixième)'), steps: [
        { show: M(x + '²') + ' + ' + M(y + '²'), q: x + '² + ' + y + '² = ?', a: x * x + y * y, hint: (x * x) + ' + ' + (y * y) },
        { show: 'c = √' + (x * x + y * y), q: 'c = √' + (x * x + y * y) + ' ≈ ? (au dixième près)', a: r1(cc), tol: 0.051, hint: 'La racine est comprise entre ' + Math.floor(cc) + ' Pour ' + Math.ceil(cc) + '. Tu peux utiliser la calculatrice.' }], fin: 'c ≈ ' + r1(cc) };
    } });

  // ---------- 7. נוסחת השורשים ----------
  T.push({ id: 'shorashim', em: '√', name: 'Équations du second degré et formule quadratique', grade: 'Niveaux 9 à 10', q: ['35172'],
    lesson: [
      { m: 'x² − 5x + 6 = 0', t: 'Une équation du second degré est une équation qui contient x au carré. On l\'écrit ainsi : a fois x au carré, plus b fois x, plus c, égale zéro.' },
      { m: 'a = 1 &nbsp; b = ' + M('−5') + ' &nbsp; c = 6', t: 'D\'abord, identifie les coefficients. Fais attention au signe : ici b vaut moins cinq, et non cinq.' },
      { m: 'x = ' + F('−b ± √(b² − 4ac)', '2a'), t: 'C\'est la formule quadratique. Elle paraît intimidante, mais on la fait pas à pas.' },
      { m: 'Δ = b² − 4ac = 25 − 24 = ' + M('1'), t: 'Étape un : ce qui se trouve sous la racine carrée. On l\'appelle le discriminant. Moins cinq au carré vaut vingt-cinq. Quatre fois un fois six vaut vingt-quatre. Le discriminant vaut un.' },
      { m: '√Δ = √1 = 1', t: 'La racine carrée de un vaut un.' },
      { m: 'x₁ = ' + F('5 + 1', '2') + ' = <b class="ok">3</b> &nbsp; x₂ = ' + F('5 − 1', '2') + ' = <b class="ok">2</b>', t: 'Maintenant on remplace. Moins b vaut cinq. Avec le plus : cinq plus un, divisé par deux, donne trois. Et avec le moins : cinq moins un, divisé par deux, donne deux.' },
      { m: 'Δ < 0 → ' + he('Aucune solution') + '<br>Δ = 0 → ' + he('Une solution'), t: 'Si le discriminant est négatif, il n\'y a aucune solution. S\'il est nul, il n\'y a qu\'une seule solution.' },
      { m: he('Vérification :') + ' 3² − 5·3 + 6 = 0 ✓', t: 'Vérifions : trois au carré, moins cinq fois trois, plus six. On obtient zéro. C\'est correct.' }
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
        { show: quad(a, b, c), q: 'Combien vaut b ? (avec son signe)', a: b, hint: 'b est le nombre devant x (et non x au carré). S\'il y a un signe moins, b est négatif.' },
        { show: 'Δ = ' + M(p(b) + '²') + ' − 4·' + p(a) + '·' + p(c), q: p(b) + '² = ?', a: b * b, hint: 'Un nombre au carré est toujours positif.' },
        { show: 'Δ = ' + (b * b) + ' − ' + M('4·' + p(a) + '·' + p(c)), q: '4 × ' + p(a) + ' × ' + p(c) + ' = ?', a: 4 * a * c, hint: 'Fais attention aux signes.' },
        { show: 'Δ = ' + M((b * b) + ' − ' + p(4 * a * c)), q: 'Δ = ?', a: D, hint: (b * b) + ' − ' + p(4 * a * c) },
        { show: '√Δ = √' + D, q: '√' + D + ' = ?', a: sq, hint: 'Quel nombre multiplié par lui-même donne ' + D + '?' },
        { show: 'x₁ = ' + F(num(-b) + ' + ' + sq, '2·' + p(a)), q: 'x₁ = (' + num(-b) + ' + ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b + sq) / (2 * a), hint: 'Moins b vaut ' + num(-b) + '. Additionne la racine carrée et divise par ' + num(2 * a) + '. Tu peux répondre sous forme de fraction, par exemple 1/2.' },
        { show: 'x₂ = ' + F(num(-b) + ' − ' + sq, '2·' + p(a)), q: 'x₂ = (' + num(-b) + ' − ' + sq + ') ÷ ' + p(2 * a) + ' = ?', a: (-b - sq) / (2 * a), hint: 'Maintenant avec un moins devant la racine carrée.' }
      ];
      var fx = function (v) { return Number.isInteger(v) ? num(v) : fracVal(Math.round(v * 2 * Math.abs(a)), 2 * Math.abs(a)); };
      return { ex: quad(a, b, c), steps: st, fin: 'x₁ = ' + fx((-b + sq) / (2 * a)) + ' &nbsp; x₂ = ' + fx((-b - sq) / (2 * a)) };
    } });

  // ---------- ציורים נוספים ----------
  function dots(r, c) { var s = ''; for (var i = 0; i < r * c; i++) s += '<i></i>'; return '<div class="mx-dots" style="grid-template-columns:repeat(' + c + ',1fr);width:' + (c * 1.7) + 'rem">' + s + '</div>'; }
  function rect(w, h, cut) { var s = ''; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += '<i' + (cut && x >= w - cut[0] && y < cut[1] ? ' class="cut"' : '') + '></i>'; return '<div class="mx-rect" style="grid-template-columns:repeat(' + w + ',1fr);width:' + (w * 1.6) + 'rem">' + s + '</div>'; }
  function pw(b, n) { return p(b) + '<sup>' + n + '</sup>'; }

  // ---------- לוח הכפל ----------
  T.push({ id: 'kefel', em: '✖️', name: 'Table de multiplication', grade: 'Niveaux 2 à 3',
    lesson: [
      { m: dots(3, 4), t: 'Combien y a-t-il de points ? Tu peux les compter un par un, mais il existe une méthode plus rapide : trois rangées, avec quatre points dans chaque rangée.' },
      { m: '4 + 4 + 4 = 12<br>3 × 4 = <b class="ok">12</b>', t: 'Trois fois quatre. La multiplication consiste à additionner plusieurs fois le même nombre. Trois fois quatre, c\'est quatre plus quatre plus quatre, soit douze.' },
      { m: '3 × 4 = 4 × 3', t: 'Et si tu tournes l\'image, il y a quatre rangées de trois. Le résultat est le même. Tu n\'as donc besoin de mémoriser que la moitié de la table de multiplication.' },
      { m: '7 × 8 = 7 × 5 + 7 × 3<br>= 35 + 21 = <b class="ok">56</b>', t: 'Décompose une multiplication difficile en deux faciles. Sept fois huit, c\'est sept fois cinq, plus sept fois trois. Trente-cinq plus vingt-et-un font cinquante-six.' },
      { m: '23 × 4 = 20 × 4 + 3 × 4<br>= 80 + 12 = <b class="ok">92</b>', t: 'Tu peux aussi multiplier un grand nombre de cette façon : décompose-le en dizaines et en unités. Vingt fois quatre font quatre-vingts, trois fois quatre font douze. Au total, quatre-vingt-douze.' },
      { m: '× 2 → ' + he('Fois 2 : double le nombre') + '<br>× 10 → ' + he('Ajoute un zéro') + '<br>× 5 → ' + he('Moitié de fois 10'), t: 'Astuces : fois deux, c\'est doubler. Fois dix, c\'est ajouter un zéro. Et fois cinq, c\'est la moitié de ce qu\'on obtient avec fois dix.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 5), b = R(2, 9), st = [], sum = b, line = String(b);
        for (var i = 2; i <= a; i++) { st.push({ show: line + ' + ' + M(b), q: (i === 2 ? b + ' + ' + b : sum + ' + ' + b) + ' = ?', a: sum + b, hint: 'Ajoute encore ' + b + '. C\'est la fois numéro ' + i + ' sur ' + a + '.' }); sum += b; line = String(sum); }
        return { ex: a + ' × ' + b, steps: st, fin: a + ' × ' + b + ' = ' + a * b };
      }
      if (lv === 2) {
        var x = R(6, 9), y = R(6, 9);
        return { ex: x + ' × ' + y, steps: [
          { show: M(x + ' × 5') + ' + ' + x + ' × ' + (y - 5), q: 'Décompose ' + y + ' en 5 plus ' + (y - 5) + '. Combien vaut ' + x + ' × 5?', a: x * 5, hint: 'Moitié de ' + x + ' × 10 = ' + x * 10 + '.' },
          { show: (x * 5) + ' + ' + M(x + ' × ' + (y - 5)), q: 'Combien font ' + x + ' × ' + (y - 5) + '?', a: x * (y - 5), hint: (y - 5) === 1 ? 'Multiplier par un ne change rien.' : 'Tu peux ajouter ' + x + ' plusieurs fois.' },
          { show: M((x * 5) + ' + ' + x * (y - 5)), q: 'Additionne : ' + (x * 5) + ' + ' + x * (y - 5) + ' = ?', a: x * y, hint: 'Simple addition.' }], fin: x + ' × ' + y + ' = ' + x * y };
      }
      var t = R(1, 9), u = R(1, 9), m = R(3, 9), n = t * 10 + u;
      return { ex: n + ' × ' + m, steps: [
        { show: M(t * 10 + ' × ' + m) + ' + ' + u + ' × ' + m, q: 'Décompose : ' + n + ' = ' + t * 10 + ' + ' + u + '. Combien vaut ' + t * 10 + ' × ' + m + '?', a: t * 10 * m, hint: t + ' × ' + m + ' et ajoute un zéro.' },
        { show: t * 10 * m + ' + ' + M(u + ' × ' + m), q: u + ' × ' + m + ' = ?', a: u * m, hint: 'D\'après la table de multiplication.' },
        { show: M(t * 10 * m + ' + ' + u * m), q: 'Additionne : ' + t * 10 * m + ' + ' + u * m + ' = ?', a: n * m, hint: 'Simple addition.' }], fin: n + ' × ' + m + ' = ' + n * m };
    } });

  // ---------- שטח והיקף ----------
  T.push({ id: 'shetach', em: '▭', name: 'Aire et périmètre', grade: 'Niveaux 4 à 7', q: ['35172'],
    lesson: [
      { m: rect(5, 3), t: 'Voici un rectangle long de cinq et haut de trois. Chaque carré mesure un centimètre sur un centimètre.' },
      { m: he('Périmètre = le tour de la figure') + '<br>5 + 3 + 5 + 3 = <b class="ok">16</b>', t: 'Le périmètre est la distance tout autour d\'une forme, comme une clôture. Additionne tous les côtés : cinq plus trois plus cinq plus trois, soit seize centimètres.' },
      { m: '(5 + 3) × 2 = <b class="ok">16</b>', t: 'Un rectangle a deux paires de côtés égaux, donc il existe un raccourci : longueur plus largeur, le tout fois deux.' },
      { m: he('Aire = le nombre de carrés à l\'intérieur') + '<br>5 × 3 = <b class="ok">15</b> ' + he('cm²'), t: 'L\'aire est la place qu\'il y a à l\'intérieur, comme un tapis. Compte les carrés : trois rangées de cinq, soit quinze. Longueur fois largeur. On la mesure en centimètres carrés.' },
      { m: he('Triangle :') + '<br>' + F('base × hauteur', '2'), t: 'Un triangle est la moitié d\'un rectangle. Son aire vaut donc base fois hauteur, divisé par deux.' },
      { m: rect(6, 4, [2, 2]) + '24 − 4 = <b class="ok">20</b>', t: 'Et une forme complexe ? Calcule un grand rectangle puis soustrais la partie manquante. Six fois quatre font vingt-quatre, moins un coin de deux sur deux, cela donne vingt.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(3, 15), b = R(2, 12);
        return { ex: he('Un rectangle ' + a + ' sur ' + b + ' cm. Quels sont son périmètre et son aire ?'), steps: [
          { show: he('Circonférence :') + ' (' + M(a + ' + ' + b) + ') × 2', q: 'Pour le périmètre, d\'abord longueur plus largeur : ' + a + ' + ' + b + ' = ?', a: a + b, hint: 'Simple addition.' },
          { show: he('Circonférence :') + ' ' + M((a + b) + ' × 2'), q: 'Fois deux. Quel est le périmètre ?', a: 2 * (a + b), hint: 'Il y a deux longueurs et deux largeurs.' },
          { show: he('Aire :') + ' ' + M(a + ' × ' + b), q: 'Maintenant l\'aire : ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Longueur fois largeur.' }], fin: he('Circonférence ' + 2 * (a + b) + ' cm · Aire ' + a * b + ' cm²') };
      }
      if (lv === 2) {
        var bs = R(3, 14), h = R(2, 12); if (bs * h % 2) bs++;
        return { ex: he('Un triangle de base ' + bs + ' cm et hauteur ' + h + ' cm. Quelle est l\'aire ?'), steps: [
          { show: F(M(bs + ' × ' + h), '2'), q: 'Base fois hauteur : ' + bs + ' × ' + h + ' = ?', a: bs * h, hint: 'Multiplication habituelle.' },
          { show: F(bs * h, '2'), q: 'Divisé par deux. Quelle est l\'aire ?', a: bs * h / 2, hint: 'Un triangle est la moitié d\'un rectangle.' }], fin: he('Aire ' + bs * h / 2 + ' cm²') };
      }
      var W = R(7, 14), H = R(5, 10), cw = R(2, W - 3), ch = R(2, H - 2);
      return { ex: he('Un rectangle ' + W + ' sur ' + H + ' avec un coin découpé mesurant ' + cw + ' sur ' + ch + '. Quelle aire reste-t-il ?'), steps: [
        { show: M(W + ' × ' + H) + ' − ' + cw + ' × ' + ch, q: 'Aire du grand rectangle : ' + W + ' × ' + H + ' = ?', a: W * H, hint: 'Longueur fois largeur.' },
        { show: W * H + ' − ' + M(cw + ' × ' + ch), q: 'Aire du coin découpé : ' + cw + ' × ' + ch + ' = ?', a: cw * ch, hint: 'Le coin est lui aussi un rectangle.' },
        { show: M(W * H + ' − ' + cw * ch), q: 'Soustrais. Quelle aire reste-t-il ?', a: W * H - cw * ch, hint: 'Le grand moins le coin.' }], fin: he('Aire ' + (W * H - cw * ch) + ' cm²') };
    } });

  // ---------- כפל וחילוק שברים ----------
  function coprime(lo, hi) { var a, b; do { b = R(lo, hi); a = R(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; }
  T.push({ id: 'kefel-shvarim', em: '🍰', name: 'Multiplier et diviser des fractions', grade: '6e',
    lesson: [
      { m: F(1, 2) + ' × ' + F(2, 3) + ' = ?', t: 'Multiplier des fractions est plus simple que les additionner. Pas besoin de dénominateur commun !' },
      { m: bars([[2, 3], [1, 3, ' b']]), t: 'Une demie fois deux tiers, c\'est la moitié de deux tiers. La moitié de deux parts fait une part, un tiers.' },
      { m: F(M('1 × 2'), M('2 × 3')) + ' = ' + F(2, 6) + ' = ' + F(1, 3), t: 'La règle : numérateur fois numérateur, et dénominateur fois dénominateur. Un fois deux font deux. Deux fois trois font six. Deux sixièmes, qui se simplifie en un tiers.' },
      { m: '3 × ' + F(2, 5) + ' = ' + F('3 × 2', '5') + ' = ' + F(6, 5), t: 'Un nombre entier fois une fraction : on ne multiplie que le numérateur.' },
      { m: he('L\'inverse de') + ' ' + F(3, 4) + ' ' + he('Lui') + ' ' + F(4, 3), t: 'Pour diviser, il faut connaître l\'inverse : on retourne la fraction, le numérateur passe en bas et le dénominateur en haut.' },
      { m: F(1, 2) + ' ÷ ' + F(3, 4) + ' = ' + F(1, 2) + ' × ' + M(F(4, 3)) + ' = ' + F(4, 6) + ' = ' + F(2, 3), t: 'Diviser par une fraction revient à multiplier par son inverse. Une demie divisée par trois quarts, c\'est une demie fois quatre tiers, soit quatre sixièmes, ou deux tiers.' }
    ],
    gen: function (lv) {
      var f1 = coprime(2, 9), f2 = coprime(2, 9), a = f1[0], b = f1[1], c = f2[0], d = f2[1], st = [], s;
      if (lv === 2) {
        var n = R(2, 9);
        st.push({ show: F(M(n + ' × ' + a), b), q: 'Un nombre entier fois une fraction : on ne multiplie que le numérateur. ' + n + ' × ' + a + ' = ?', a: n * a, hint: 'Le dénominateur reste ' + b + '.' });
        s = simplifyStep(n * a, b); if (s) st.push(s);
        return { ex: n + ' × ' + F(a, b), steps: st, fin: fracVal(n * a, b) };
      }
      var div = lv === 3, C = c, D = d;
      if (div) {
        st.push({ show: F(a, b) + ' ÷ ' + M(F(c, d)), q: 'Quel est l\'inverse de ' + c + '/' + d + ' ? (écris-le sous forme de fraction)', a: d / c, fr: [d, c], hint: 'Retourne-la : le numérateur ' + c + ' passe en bas, et le dénominateur ' + d + ' passe en haut.' });
        C = d; D = c;
      }
      var pre = div ? F(a, b) + ' × ' + F(C, D) : F(a, b) + ' × ' + F(c, d);
      st.push({ show: F(M(a + ' × ' + C), b + ' × ' + D), q: (div ? 'Multiplie maintenant. ' : '') + 'Numérateur fois numérateur : ' + a + ' × ' + C + ' = ?', a: a * C, hint: 'Multiplie les nombres du haut.' });
      st.push({ show: F(a * C, M(b + ' × ' + D)), q: 'Dénominateur fois dénominateur : ' + b + ' × ' + D + ' = ?', a: b * D, hint: 'Multiplie les nombres du bas.' });
      s = simplifyStep(a * C, b * D); if (s) st.push(s);
      return { ex: F(a, b) + (div ? ' ÷ ' + F(c, d) : ' × ' + F(c, d)), steps: st, fin: fracVal(a * C, b * D), pre: pre };
    } });

  // ---------- חזקות ----------
  T.push({ id: 'chezkot', em: '⚡', name: 'Puissances', grade: 'Niveaux 7 et 9',
    lesson: [
      { m: pw(2, 3) + ' = 2 × 2 × 2 = <b class="ok">8</b>', t: 'Une puissance est un nombre multiplié par lui-même plusieurs fois. Deux à la puissance trois, c\'est deux fois deux fois deux, soit huit.' },
      { m: he('Base') + ' 2<sup>3</sup> ' + he('Exposant'), t: 'Le grand nombre s\'appelle la base : ce que l\'on multiplie. Le petit nombre en haut s\'appelle l\'exposant : le nombre de fois.' },
      { m: pw(2, 3) + ' × ' + pw(2, 2) + ' = 2<sup>' + M('3 + 2') + '</sup> = ' + pw(2, 5), t: 'Quand on multiplie des puissances de même base, on additionne les exposants. Trois deux plus deux deux font cinq deux.' },
      { m: pw(3, 5) + ' ÷ ' + pw(3, 2) + ' = 3<sup>' + M('5 − 2') + '</sup> = ' + pw(3, 3), t: 'Lorsqu\'on divise, on soustrait les exposants.' },
      { m: '(' + pw(2, 3) + ')<sup>2</sup> = 2<sup>' + M('3 × 2') + '</sup> = ' + pw(2, 6), t: 'Et pour une puissance de puissance : on multiplie les exposants.' },
      { m: pw(5, 0) + ' = 1<br>(−2)<sup>2</sup> = 4 &nbsp; (−2)<sup>3</sup> = −8', t: 'Tout nombre non nul à la puissance zéro vaut un. Un nombre négatif à une puissance paire est positif, et à une puissance impaire il est négatif.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var b = R(2, 5), n = b > 3 ? R(2, 3) : R(2, 4), st = [], v = b;
        for (var i = 2; i <= n; i++) { st.push({ show: (i === 2 ? b : v) + ' × ' + M(b), q: (i === 2 ? b : v) + ' × ' + b + ' = ?', a: v * b, hint: 'Multiplie encore par ' + b + '. C\'est la fois ' + i + ' sur ' + n + '.' }); v *= b; }
        if (Math.random() < .3) { var nb = -b; return { ex: '(' + num(nb) + ')<sup>' + n + '</sup>', steps: st.concat([{ show: '(' + num(nb) + ')<sup>' + n + '</sup>', q: 'Maintenant avec le signe : quel est le résultat de (' + num(nb) + ')^' + n + '?', a: Math.pow(nb, n), hint: n % 2 ? 'Exposant impair : le résultat est négatif.' : 'Exposant pair : le résultat est positif.' }]), fin: num(Math.pow(nb, n)) }; }
        return { ex: pw(b, n), steps: st, fin: pw(b, n) + ' = ' + Math.pow(b, n) };
      }
      var B = pick([2, 2, 3, 10]), m, k, kind = lv === 2 ? pick(['mul', 'div']) : pick(['pow', 'div', 'mul']);
      if (kind === 'mul') { m = R(2, B === 2 ? 5 : 3); k = R(2, B === 2 ? 5 : 3); }
      else if (kind === 'div') { m = R(4, B === 2 ? 9 : 6); k = R(1, m - 1); }
      else { m = R(2, 3); k = R(2, B === 2 ? 3 : 2); }
      var e = kind === 'mul' ? m + k : kind === 'div' ? m - k : m * k;
      var ex = kind === 'pow' ? '(' + pw(B, m) + ')<sup>' + k + '</sup>' : pw(B, m) + (kind === 'mul' ? ' × ' : ' ÷ ') + pw(B, k);
      var rule = kind === 'mul' ? 'Multiplication : additionne les exposants. ' + m + ' + ' + k : kind === 'div' ? 'Division : soustrais les exposants. ' + m + ' − ' + k : 'Puissance de puissance : multiplie les exposants. ' + m + ' × ' + k;
      return { ex: ex, steps: [
        { show: B + '<sup>' + M(kind === 'mul' ? m + ' + ' + k : kind === 'div' ? m + ' − ' + k : m + ' × ' + k) + '</sup>', q: 'Quel est le nouvel exposant ?', a: e, hint: rule },
        { show: pw(B, e), q: B + ' à la puissance ' + e + ' = ?', a: Math.pow(B, e), hint: B === 10 ? 'Un un suivi de ' + e + ' zéros.' : 'Multiplie ' + B + ' par lui-même ' + e + ' fois.' }], fin: pw(B, e) + ' = ' + Math.pow(B, e) };
    } });

  // ---------- מערכת משוואות ----------
  T.push({ id: 'maarechet', em: '🔗', name: 'Système d\'équations', grade: 'Niveaux 8 à 9',
    lesson: [
      { m: 'x + y = 10<br>x − y = 4', t: 'Un système d\'équations : deux inconnues et deux équations qui doivent être vraies toutes les deux. On cherche une paire de nombres qui satisfait les deux.' },
      { m: 'x + ' + M('y') + ' = 10<br>x ' + M('− y') + ' = 4', t: 'Remarque : la première contient plus y et la seconde moins y. Si on additionne les équations, y disparaîtra.' },
      { m: '2x = 14', t: 'Additionne : x plus x font 2x. y moins y font zéro. Dix plus quatre font quatorze. Il ne reste qu\'une équation simple.' },
      { m: 'x = <b class="ok">7</b>', t: 'Divise par deux : x égale sept.' },
      { m: '7 + y = 10 → y = <b class="ok">3</b>', t: 'Remplace sept dans l\'une des équations pour trouver y : trois.' },
      { m: he('Autre méthode, la substitution :') + '<br>y = 2x + 1<br>3x + y = 11 → 3x + (2x + 1) = 11', t: 'Une autre méthode est la substitution. Si l\'on connaît déjà la valeur de y, on la remplace dans l\'autre équation, et il ne reste que x.' },
      { m: he('Vérification :') + ' 7 + 3 = 10 ✓ &nbsp; 7 − 3 = 4 ✓', t: 'Enfin, vérifie les deux équations. Si elles sont toutes deux vraies, le système est résolu.' }
    ],
    gen: function (lv) {
      var x = nz(-6, 9), y = nz(-6, 9);
      if (lv === 1) {
        var s = x + y, d = x - y;
        return { ex: 'x + y = ' + num(s) + '<br>x − y = ' + num(d), steps: [
          { show: '2x = ' + M(num(s) + ' + ' + p(d)), q: 'Additionne les équations. y disparaît. 2x = ?', a: s + d, hint: num(s) + ' + ' + p(d) },
          { show: '2x = ' + num(s + d), q: 'x = ?', a: x, hint: 'Divise par deux.' },
          { show: num(x) + ' + y = ' + num(s), q: 'Remplace dans la première. y = ?', a: y, hint: 'y = ' + num(s) + ' − ' + p(x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      if (lv === 2) {
        var a, b; do { a = R(2, 7); b = R(1, 6); } while (a === b);
        var c1 = a * x + y, c2 = b * x + y;
        return { ex: lin(a, 0) + ' + y = ' + num(c1) + '<br>' + lin(b, 0) + ' + y = ' + num(c2), steps: [
          { show: M(lin(a, 0) + ' − ' + lin(b, 0)) + ' = ' + num(c1) + ' − ' + p(c2), q: 'Soustrais la seconde à la première, et y disparaît. Combien reste-t-il de x ? (' + a + ' − ' + b + ')', a: a - b, hint: 'Seuls les coefficients de x.' },
          { show: lin(a - b, 0) + ' = ' + M(num(c1) + ' − ' + p(c2)), q: num(c1) + ' − ' + p(c2) + ' = ?', a: c1 - c2, hint: 'Les nombres du membre de droite.' },
          { show: lin(a - b, 0) + ' = ' + num(c1 - c2), q: 'x = ?', a: x, hint: 'Divise par ' + num(a - b) + '.' },
          { show: a + '·' + p(x) + ' + y = ' + num(c1), q: 'Remplace dans la première. y = ?', a: y, hint: 'y = ' + num(c1) + ' − ' + num(a * x) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
      }
      var m, k, A, Bc; do { m = nz(-3, 4); A = nz(-4, 5); Bc = nz(-3, 4); } while (A + Bc * m === 0);
      k = y - m * x; var C = A * x + Bc * y;
      return { ex: 'y = ' + lin(m, k) + '<br>' + lin(A, 0) + (Bc < 0 ? ' − ' : ' + ') + lin(Math.abs(Bc), 0, 'y') + ' = ' + num(C), steps: [
        { show: lin(A, 0) + ' + ' + p(Bc) + '·' + M('(' + lin(m, k) + ')') + ' = ' + num(C), q: 'Remplace y dans la seconde équation et développe les parenthèses. Combien y a-t-il de x en tout ? (' + num(A) + ' + ' + p(Bc) + '·' + p(m) + ')', a: A + Bc * m, hint: p(Bc) + ' × ' + p(m) + ' = ' + num(Bc * m) + ', plus ' + num(A) + '.' },
        { show: lin(A + Bc * m, 0) + ' + ' + M(p(Bc) + '·' + p(k)) + ' = ' + num(C), q: 'Et le nombre qui sort des parenthèses : ' + p(Bc) + ' × ' + p(k) + ' = ?', a: Bc * k, hint: 'Fais attention aux signes.' },
        { show: lin(A + Bc * m, Bc * k) + ' = ' + num(C), q: 'x = ?', a: x, hint: 'Passe ' + num(Bc * k) + ' de l\'autre côté et divise par ' + num(A + Bc * m) + '.' },
        { show: 'y = ' + num(m) + '·' + p(x) + (k < 0 ? ' − ' + (-k) : ' + ' + k), q: 'Remplace x dans la première équation. y = ?', a: y, hint: num(m * x) + (k < 0 ? ' − ' + (-k) : ' + ' + k) }], fin: 'x = ' + num(x) + ', y = ' + num(y) };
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
      var pre = i > 0 && started ? 'Abaisse le chiffre ' + dig + ' et tu obtiens ' + cur + '. ' : (carried ? 'Le premier chiffre est plus petit que ' + d + ', prends donc deux chiffres : ' + cur + '. ' : '');
      started = true;
      var qd = Math.floor(cur / d), r = cur - qd * d;
      st.push({ show: M(cur) + ' ÷ ' + d, q: pre + 'Combien de fois ' + d + ' entre-t-il dans ' + cur + '?', a: qd, hint: 'Trouve le plus grand nombre tel que ' + d + ' fois ce nombre ne dépasse pas ' + cur + '. Par exemple ' + d + ' × ' + qd + ' = ' + d * qd + '.' });
      if (r && i < s.length - 1) st.push({ show: cur + ' − ' + M(d + ' × ' + qd), q: 'Combien reste-t-il ? ' + cur + ' − ' + d * qd + ' = ?', a: r, hint: d + ' × ' + qd + ' = ' + d * qd + '. Soustrais de ' + cur + '.' });
      rem = r; carried = false;
    }
    st.push({ show: n + ' ÷ ' + d, q: 'Écris les chiffres trouvés dans l\'ordre. Quelle est la réponse ?', a: n / d, hint: 'Chaque réponse à « combien de fois ça entre » est un chiffre du résultat.' });
    return st;
  }
  T.push({ id: 'hiluk', em: '➗', name: 'Division longue', grade: 'Niveaux 4 à 5',
    lesson: [
      { m: '84 ÷ 4 = ?', t: 'La division posée est une méthode pour diviser un grand nombre, chiffre par chiffre, de gauche à droite.' },
      { m: M('8') + '4 ÷ 4 → 8 ÷ 4 = ' + M('2'), t: 'Commence par le premier chiffre : huit. Combien de fois quatre entre-t-il dans huit ? Deux fois. C\'est le premier chiffre du résultat.' },
      { m: '8' + M('4') + ' ÷ 4 → 4 ÷ 4 = ' + M('1'), t: 'Passe au chiffre suivant : quatre. Quatre entre une fois dans quatre. C\'est le deuxième chiffre.' },
      { m: '84 ÷ 4 = <b class="ok">21</b>', t: 'Écris les chiffres dans l\'ordre : deux et un, vingt-et-un.' },
      { m: '72 ÷ 3<br>7 ÷ 3 = 2, ' + he('Reste') + ' ' + M('1'), t: 'Et si la division ne tombe pas juste ? Soixante-douze divisé par trois. Trois entre deux fois dans sept, ce qui fait six, avec un reste de un.' },
      { m: M('1') + '2 ÷ 3 = 4', t: 'Abaissez le reste sur le chiffre suivant : un et deux font douze. Trois dans douze, quatre fois.' },
      { m: '72 ÷ 3 = <b class="ok">24</b>', t: 'La réponse : vingt-quatre. Vérifiez : vingt-quatre fois trois font soixante-douze.' }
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
  T.push({ id: 'asroni', em: '🔢', name: 'Nombres décimaux', grade: 'Niveaux 5e–4e',
    lesson: [
      { m: '0.3 = ' + F(3, 10), t: 'Un nombre décimal est une autre façon d\'écrire une fraction de dix, de cent ou de mille. Zéro virgule trois, c\'est trois dixièmes.' },
      { m: '2.<span class="ok">3</span><span style="color:#86c5e6">5</span><br>' + he('<small>3 dixièmes · 5 centièmes</small>'), t: 'Chaque chiffre après la virgule vaut dix fois moins que le précédent : d\'abord les dixièmes, puis les centièmes.' },
      { m: '2.5 + 1.35<br>2.' + M('50') + ' + 1.35 = <b class="ok">3.85</b>', t: 'Pour additionner, alignez les virgules. Vous pouvez ajouter un zéro à la fin : deux et demi s\'écrit deux virgule cinq zéro, puis additionnez comme d\'habitude.' },
      { m: '0.3 × 0.4<br>3 × 4 = 12 → 0.' + M('12'), t: 'Pour multiplier, multipliez comme s\'il n\'y avait pas de virgule : trois fois quatre font douze. Comptez les chiffres après la virgule dans les deux nombres, ici deux, et placez la virgule dans le résultat en conséquence.' },
      { m: '3.7 × 10 = 37<br>3.7 ÷ 10 = 0.37', t: 'Multiplié par dix, la virgule se déplace d\'un rang vers la droite. Divisé par dix, d\'un rang vers la gauche.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(11, 99), b = R(11, 99), minus = Math.random() < .4 && a !== b;
        if (minus && a < b) { var t0 = a; a = b; b = t0; }
        var res = minus ? a - b : a + b;
        return { ex: fx(a, 1) + (minus ? ' − ' : ' + ') + fx(b, 1), steps: [
          { show: M(fx(a, 1)) + (minus ? ' − ' : ' + ') + fx(b, 1), q: 'Combien y a-t-il de dixièmes dans ' + fx(a, 1) + '?', a: a, hint: 'Enlevez la virgule : ' + fx(a, 1) + ' signifie ' + a + ' dixièmes.' },
          { show: a + (minus ? ' − ' : ' + ') + M(b), q: 'Et combien y a-t-il de dixièmes dans ' + fx(b, 1) + '?', a: b, hint: 'Enlevez la virgule.' },
          { show: M(a + (minus ? ' − ' : ' + ') + b), q: a + (minus ? ' − ' : ' + ') + b + ' = ? (dixièmes)', a: res, hint: 'Simple calcul.' },
          { show: res + ' ' + he('dixièmes'), q: 'Remettez la virgule : ' + res + ' dixièmes, cela donne combien ?', a: res / 10, hint: 'La virgule se place avant le dernier chiffre.' }], fin: fx(res, 1) };
      }
      if (lv === 2) {
        var x = R(11, 99), y; do { y = R(101, 999); } while (y % 10 === 0); var xs = x * 10, minus2 = Math.random() < .4;
        if (minus2 && xs < y) { minus2 = false; }
        var r2 = minus2 ? xs - y : xs + y;
        return { ex: fx(x, 1) + (minus2 ? ' − ' : ' + ') + fx(y, 2), steps: [
          { show: M(fx(xs, 2)) + (minus2 ? ' − ' : ' + ') + fx(y, 2), q: 'Ajoutez un zéro pour que les deux nombres soient en centièmes : ' + fx(x, 1) + ' = ' + fx(xs, 2) + '. Combien cela fait-il de centièmes ?', a: xs, hint: 'Enlevez la virgule de ' + fx(xs, 2) + '.' },
          { show: xs + (minus2 ? ' − ' : ' + ') + M(y), q: 'Et combien y a-t-il de centièmes dans ' + fx(y, 2) + '?', a: y, hint: 'Enlevez la virgule.' },
          { show: M(xs + (minus2 ? ' − ' : ' + ') + y), q: xs + (minus2 ? ' − ' : ' + ') + y + ' = ?', a: r2, hint: 'Simple calcul.' },
          { show: r2 + ' ' + he('centièmes'), q: 'Remettez la virgule, à deux chiffres de la fin. Combien cela fait-il ?', a: r2 / 100, hint: 'Deux chiffres après la virgule.' }], fin: fx(r2, 2) };
      }
      var p1 = R(1, 2), A = p1 === 1 ? R(2, 9) : R(11, 99), B = R(2, 9), p2 = Math.random() < .5 ? 1 : 0, tot = p1 + p2;
      return { ex: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), steps: [
        { show: M(A + ' × ' + B), q: 'Multipliez sans les virgules : ' + A + ' × ' + B + ' = ?', a: A * B, hint: 'Multiplication habituelle.' },
        { show: fx(A, p1) + ' × ' + (p2 ? fx(B, 1) : B), q: 'Combien de chiffres après la virgule y a-t-il au total dans les deux nombres ?', a: tot, hint: 'Comptez : dans ' + fx(A, p1) + ' Il y a ' + p1 + (p2 ? ', et dans ' + fx(B, 1) + ' il y a 1.' : ', et dans ' + B + ' il n\'y en a aucun.') },
        { show: (A * B) + ' → ' + tot + ' ' + he('chiffres après la virgule'), q: 'Placez la virgule. Quel est le résultat ?', a: A * B / Math.pow(10, tot), hint: 'Comptez ' + tot + ' chiffres depuis la fin et placez la virgule. S\'il manque des chiffres, ajoutez un zéro devant.' }], fin: String(+(A * B / Math.pow(10, tot)).toFixed(tot)) };
    } });

  // ---------- ממוצע ----------
  T.push({ id: 'memutza', em: '📊', name: 'Moyenne', grade: 'Niveaux 5e–4e et 3e', q: ['35172'],
    lesson: [
      { m: '80, 90, 70', t: 'Trois contrôles : quatre-vingts, quatre-vingt-dix et soixante-dix. Quelle est la moyenne ?' },
      { m: '<div class="mx-cols"><i style="height:80%"></i><i style="height:90%"></i><i style="height:70%"></i></div>', t: 'Imaginez trois tours. La moyenne est la hauteur qu\'elles auraient toutes si l\'on déplaçait des cubes des plus hautes vers les plus basses jusqu\'à ce qu\'elles soient égales.' },
      { m: '80 + 90 + 70 = ' + M('240'), t: 'En chiffres : d\'abord additionnez-les toutes. Deux cent quarante.' },
      { m: '240 ÷ ' + M('3') + ' = <b class="ok">80</b>', t: 'Puis divisez par le nombre de notes. Trois contrôles, donc divisez par trois. La moyenne est quatre-vingts.' },
      { m: he('Une moyenne de 85 sur quatre contrôles ?') + '<br>85 × 4 = 340', t: 'Et si vous voulez atteindre une certaine moyenne ? Multipliez la moyenne par le nombre de contrôles pour obtenir le total nécessaire.' },
      { m: '340 − 240 = <b class="ok">100</b>', t: 'Soustrayez ce que vous avez déjà, et vous savez ce qu\'il vous faut au dernier contrôle. Ici, il faut cent.' }
    ],
    gen: function (lv) {
      var cnt = lv === 1 ? R(3, 4) : R(4, 6), avg = R(lv === 1 ? 5 : 60, lv === 1 ? 20 : 90), arr = [], s = 0, i;
      for (i = 0; i < cnt - 1; i++) { var v = avg + R(lv === 1 ? -4 : -15, lv === 1 ? 4 : 10); arr.push(v); s += v; }
      var last = avg * cnt - s;
      if (lv < 3) {
        if (last < 0 || last > (lv === 1 ? 40 : 100)) return this.gen(lv);
        arr.push(last);
        return { ex: he((lv === 1 ? 'Quelle est la moyenne de ' : 'Notes : ') + arr.join(', ') + (lv === 1 ? '?' : '. Quelle est la moyenne ?')), steps: [
          { show: M(arr.join(' + ')), q: 'Additionnez-les toutes. Quel résultat obtenez-vous ?', a: avg * cnt, hint: 'Vous pouvez les additionner deux par deux.' },
          { show: (avg * cnt) + ' ÷ ?', q: 'Combien y a-t-il de notes ?', a: cnt, hint: 'Comptez-les.' },
          { show: (avg * cnt) + ' ÷ ' + cnt, q: (avg * cnt) + ' ÷ ' + cnt + ' = ?', a: avg, hint: 'Division.' }], fin: he('Moyenne ' + avg) };
      }
      var target = R(75, 92), have = arr.slice(0, 3), sh = have[0] + have[1] + have[2], need = target * 4 - sh;
      if (need < 40 || need > 100) return this.gen(lv);
      return { ex: he('Notes : ' + have.join(', ') + '. Quelle note faut-il au quatrième contrôle pour que la moyenne soit ' + target + '?'), steps: [
        { show: M(target + ' × 4'), q: 'Quel doit être le total des quatre contrôles ? ' + target + ' × 4 = ?', a: target * 4, hint: 'La moyenne multipliée par le nombre de contrôles.' },
        { show: M(have.join(' + ')), q: 'Combien avez-vous déjà ? ' + have.join(' + ') + ' = ?', a: sh, hint: 'Additionnez les trois notes.' },
        { show: M((target * 4) + ' − ' + sh), q: 'Combien manque-t-il ?', a: need, hint: 'Ce qu\'il faut moins ce que vous avez.' }], fin: he('Il vous faut ' + need) };
    } });

  // ---------- יחס ופרופורציה ----------
  T.push({ id: 'yachas', em: '🍹', name: 'Rapport et proportionnalité', grade: 'Niveaux 6 et 8', q: ['35371'],
    lesson: [
      { m: he('3 cahiers = 12 ₪') + '<br>' + he('5 cahiers = ?'), t: 'Trois cahiers coûtent douze shekels. Combien coûteront cinq cahiers ?' },
      { m: he('Un cahier :') + ' 12 ÷ 3 = ' + M('4'), t: 'La méthode la plus sûre : calculez d\'abord le prix d\'un cahier. Douze divisé par trois font quatre shekels.' },
      { m: '4 × 5 = <b class="ok">20</b> ₪', t: 'Multipliez ensuite par le nombre souhaité : quatre fois cinq font vingt shekels.' },
      { m: '2 : 3', t: 'Un rapport de deux à trois signifie : pour deux du premier type, il y a trois du second. Cinq parts au total.' },
      { m: he('Quarante répartis selon un rapport de 2:3') + '<br>40 ÷ 5 = 8 → 16 , 24', t: 'Pour partager quarante selon un rapport de deux à trois : cinq parts, chaque part vaut huit. Deux parts font seize, trois parts font vingt-quatre.' },
      { m: F(3, 4) + ' = ' + F(9, 'x') + ' → x = ' + F('4 × 9', '3') + ' = <b class="ok">12</b>', t: 'Et une proportion : deux rapports égaux. Produit en croix : quatre fois neuf font trente-six, divisés par trois. x égale douze.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var item = pick([['cahiers', '₪'], ['stylos', '₪'], ['kg de pommes', '₪'], ['billets', '₪']]), n1 = R(2, 6), u = R(2, 15), n2; do { n2 = R(2, 12); } while (n2 === n1);
        return { ex: he(n1 + ' ' + item[0] + ' coûtent ' + n1 * u + ' ' + item[1] + '. Combien coûtent ceux-ci : ' + n2 + '?'), steps: [
          { show: M(n1 * u + ' ÷ ' + n1), q: 'Combien coûte un seul ? ' + n1 * u + ' ÷ ' + n1 + ' = ?', a: u, hint: 'Divisez le prix par la quantité.' },
          { show: M(u + ' × ' + n2), q: 'Et combien coûtent ceux-ci : ' + n2 + '?', a: u * n2, hint: 'Le prix d\'un multiplié par la quantité.' }], fin: he(u * n2 + ' ' + item[1]) };
      }
      if (lv === 2) {
        var a = R(1, 5), b; do { b = R(2, 7); } while (gcd(a, b) !== 1 || a === b); var part = R(2, 12), tot = (a + b) * part;
        return { ex: he('Partagez ' + tot + ' bonbons entre Dana et Yossi selon un rapport de ' + a + ':' + b + '. Combien chacun reçoit-il ?'), steps: [
          { show: M(a + ' + ' + b), q: 'Combien y a-t-il de parts au total ?', a: a + b, hint: 'Additionnez les nombres du rapport.' },
          { show: M(tot + ' ÷ ' + (a + b)), q: 'Combien de bonbons y a-t-il dans chaque part ?', a: part, hint: 'Divisez le total par le nombre de parts.' },
          { show: M(a + ' × ' + part), q: 'Combien Dana reçoit-elle (' + a + ' parts) ?', a: a * part, hint: 'Son nombre de parts multiplié par la valeur d\'une part.' },
          { show: M(b + ' × ' + part), q: 'Et combien Yossi reçoit-il (' + b + ' parts) ?', a: b * part, hint: 'Vérification : ensemble, ils doivent faire ' + tot + '.' }], fin: he('Dana ' + a * part + ', Yossi ' + b * part) };
      }
      var A = R(2, 9), B = R(2, 9), k = R(2, 6); if (A === B) B++;
      var C = A * k, X = B * k;
      return { ex: F(A, B) + ' = ' + F(C, 'x'), steps: [
        { show: 'x = ' + F(M(B + ' × ' + C), A), q: 'Produit en croix : ' + B + ' × ' + C + ' = ?', a: B * C, hint: 'Le dénominateur de la première fraction multiplié par le numérateur de la seconde.' },
        { show: 'x = ' + F(B * C, M(A)), q: 'Divise par ' + A + '. x = ?', a: X, hint: (B * C) + ' ÷ ' + A }], fin: 'x = ' + X };
    } });

  // ---------- הסתברות ----------
  T.push({ id: 'histabrut', em: '🎲', name: 'Probabilités', grade: 'Niveaux 7 à 9', q: ['35172', '35371'],
    lesson: [
      { m: '🪙 → ' + F(1, 2), t: 'La probabilité mesure la chance qu\'un événement se produise. Une pièce a deux issues possibles, et la chance d\'obtenir face est un sur deux, soit un demi.' },
      { m: F(he('Issues favorables'), he('Toutes les issues')), t: 'La règle : le nombre d\'issues favorables, divisé par le nombre total d\'issues.' },
      { m: '🎲 P(3) = ' + F(1, 6), t: 'Un dé a six issues possibles. La chance d\'obtenir un trois est d\'un sur six.' },
      { m: '🎲 ' + he('Pair') + ': 2, 4, 6 → ' + F(3, 6) + ' = ' + F(1, 2), t: 'La chance d\'obtenir un nombre pair : deux, quatre ou six. Trois sur six, soit un demi.' },
      { m: '🔴🔴🔴🔵🔵 → P(🔴) = ' + F(3, 5), t: 'Un sac contient trois boules rouges et deux boules bleues. La chance de tirer une boule rouge est de trois sur cinq.' },
      { m: 'P(' + he('Pas rouge') + ') = 1 − ' + F(3, 5) + ' = ' + F(2, 5), t: 'Et la chance que cela ne se produise pas : un moins la chance que cela se produise. Toutes les probabilités additionnées font un.' }
    ],
    gen: function (lv) {
      if (lv === 2) {
        var ev = pick([['un nombre pair', 3], ['un nombre impair', 3], ['un nombre supérieur à 4', 2], ['un nombre inférieur à 3', 2], ['un nombre divisible par 3', 2], ['6', 1], ['un nombre supérieur à 1', 5]]);
        var g = gcd(ev[1], 6);
        return { ex: he('On lance un dé. Quelle est la chance d\'obtenir ' + ev[0] + '?'), steps: [
          { show: '1, 2, 3, 4, 5, 6', q: 'Combien d\'issues correspondent à « ' + ev[0] + '"?', a: ev[1], hint: 'Parcourez de 1 à 6 et comptez.' },
          { show: F(ev[1], 6), q: 'Quelle est la probabilité ? (fraction simplifiée)', a: ev[1] / 6, fr: [ev[1] / g, 6 / g], hint: 'Issues favorables divisées par 6, et simplifiez si possible.' }], fin: fracVal(ev[1], 6) };
      }
      var r = R(1, 8), b = R(1, 8), gr = lv === 3 ? R(0, 5) : 0, tot = r + b + gr, col = lv === 3 ? 'Pas rouge' : 'Rouge', fav = lv === 3 ? tot - r : r, gg = gcd(fav, tot);
      var bag = he(r + ' rouges, ' + b + ' bleues' + (gr ? ' et ' + gr + ' vertes' : ''));
      var st = [{ show: bag, q: 'Combien y a-t-il de boules dans le sac au total ?', a: tot, hint: 'Additionnez toutes les couleurs.' }];
      if (lv === 3) {
        st.push({ show: 'P(🔴) = ' + F(r, tot), q: 'Quelle est la chance de tirer une boule rouge ? (fraction)', a: r / tot, fr: [r / gcd(r, tot), tot / gcd(r, tot)], hint: r + ' rouges sur ' + tot + '. Simplifiez si possible.' });
        st.push({ show: '1 − ' + F(r, tot), q: 'Et quelle est la chance de ne pas tirer une boule rouge ? (fraction simplifiée)', a: fav / tot, fr: [fav / gg, tot / gg], hint: '1 = ' + tot + '/' + tot + '. Retranchez ' + r + '/' + tot + '.' });
      } else st.push({ show: F(r, tot), q: 'Quelle est la chance de tirer une boule rouge ? (fraction simplifiée)', a: r / tot, fr: [r / gg, tot / gg], hint: 'Le nombre de boules rouges divisé par l\'ensemble des boules : ' + r + '/' + tot + '.' });
      return { ex: he('Un sac contient ' + r + ' boules rouges, ' + b + ' bleues' + (gr ? ' et ' + gr + ' vertes' : '') + '. Quelle est la chance de tirer ' + col + '?'), steps: st, fin: fracVal(fav, tot) };
    } });

  // ---------- פונקציה קווית ----------
  T.push({ id: 'kav', em: '📈', name: 'Fonction linéaire et graphique', grade: 'Niveaux 8 à 9', q: ['35172', '35372'],
    lesson: [
      { m: 'y = 2x + 1', t: 'Une fonction linéaire est une règle qui prend x et renvoie y. Ici : multipliez x par deux et ajoutez un. Sur un graphique, cela forme une droite.' },
      { m: GRAPH, t: 'Voici le graphique de y égale deux x plus un. Le point vert est l\'endroit où la droite coupe l\'axe des ordonnées, à la hauteur un.' },
      { m: 'y = ' + M('m') + 'x + ' + M('b'), t: 'Dans la forme générale, y égale m x plus b. b est le point où la droite coupe l\'axe des ordonnées. m est la pente : de combien la droite monte lorsqu\'on avance d\'un pas vers la droite.' },
      { m: 'm = 2 → ' + he('Un pas à droite, deux en haut'), t: 'Dans notre exemple, la pente est deux : à chaque pas vers la droite, la droite monte de deux. Une pente négative signifie que la droite descend.' },
      { m: '(1, 3) , (3, 7)<br>m = ' + F('7 − 3', '3 − 1') + ' = ' + F(4, 2) + ' = <b class="ok">2</b>', t: 'Si deux points appartiennent à la droite, la pente est la différence des y divisée par la différence des x. Sept moins trois font quatre. Trois moins un font deux. Quatre divisé par deux font deux.' },
      { m: '3 = 2·1 + b → b = <b class="ok">1</b>', t: 'Et voici comment trouver b : remplacez un point dans l\'équation. Trois égale deux fois un plus b, donc b vaut un.' }
    ],
    gen: function (lv) {
      var m = nz(-4, 5), b = R(-8, 8), x1 = R(-4, 5);
      var eq = 'y = ' + lin(m, b);
      if (lv === 1) {
        return { ex: he('Fonction') + ' ' + eq + '<br>' + he('Quelle est la valeur de y lorsque ') + 'x = ' + num(x1) + '?', steps: [
          { show: 'y = ' + M(num(m) + '·' + p(x1)) + (b ? (b < 0 ? ' − ' + (-b) : ' + ' + b) : ''), q: 'Remplacez : ' + num(m) + ' × ' + p(x1) + ' = ?', a: m * x1, hint: 'Fais attention aux signes.' },
          { show: 'y = ' + M(num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b)), q: 'Ajoutez maintenant b. y = ?', a: m * x1 + b, hint: num(m * x1) + (b < 0 ? ' − ' + (-b) : ' + ' + b) }], fin: 'y = ' + num(m * x1 + b) };
      }
      var dx = R(1, 4), x2 = x1 + dx, y1 = m * x1 + b, y2 = m * x2 + b;
      var st = [
        { show: 'm = ' + F(M(num(y2) + ' − ' + p(y1)), num(x2) + ' − ' + p(x1)), q: 'La différence des valeurs de y : ' + num(y2) + ' − ' + p(y1) + ' = ?', a: y2 - y1, hint: 'Le y du second point moins le y du premier.' },
        { show: 'm = ' + F(num(y2 - y1), M(num(x2) + ' − ' + p(x1))), q: 'La différence des valeurs de x : ' + num(x2) + ' − ' + p(x1) + ' = ?', a: dx, hint: 'Dans le même ordre que pour y.' },
        { show: 'm = ' + F(num(y2 - y1), dx), q: 'La pente m = ?', a: m, hint: 'Divisez.' }];
      var ex = he('La droite passe par les points') + '<br>(' + num(x1) + ', ' + num(y1) + ') , (' + num(x2) + ', ' + num(y2) + ')<br>' + he(lv === 2 ? 'Quelle est la pente ?' : 'Quelle est l\'équation de la droite ?');
      if (lv === 2) return { ex: ex, steps: st, fin: 'm = ' + num(m) };
      st.push({ show: num(y1) + ' = ' + num(m) + '·' + p(x1) + ' + ' + M('b'), q: 'Remplacez par le premier point. b = ?', a: b, hint: 'b = ' + num(y1) + ' − ' + p(m * x1) });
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
  var SV_QUADS = '<svg viewBox="0 0 260 120" class="mx-svg" aria-hidden="true"><path d="M20 90 L90 90 L110 30 L40 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2.5"/><text x="65" y="112" fill="#a1abc2" font-size="11" text-anchor="middle">Parallélogramme</text>' +
    '<path d="M175 15 L210 60 L175 105 L140 60 Z" fill="rgba(127,209,168,.12)" stroke="#7fd1a8" stroke-width="2.5"/><line x1="140" y1="60" x2="210" y2="60" stroke="#dcb769" stroke-dasharray="4 3"/><line x1="175" y1="15" x2="175" y2="105" stroke="#dcb769" stroke-dasharray="4 3"/><text x="230" y="64" fill="#a1abc2" font-size="11" text-anchor="middle">Losange</text></svg>';

  // ---------- מספרים מכוונים ----------
  T.push({ id: 'mechuvanim', em: '➖', name: 'Nombres relatifs : additionner, soustraire, multiplier et diviser', grade: 'Classe de 7e',
    lesson: [
      { m: SV_NLINE, t: 'Sur la droite numérique, les nombres positifs se trouvent à droite de zéro et les nombres négatifs à gauche. Plus on va vers la gauche, plus le nombre est petit.' },
      { m: '3 ↔ −3 &nbsp; |−3| = ' + M('3'), t: 'Chaque nombre a un opposé, à la même distance de zéro de l\'autre côté : trois et moins trois. La distance à zéro s\'appelle la valeur absolue, et elle est toujours positive.' },
      { m: '−4 + (−3) = <b class="ok">−7</b>', t: 'Additionner deux nombres de même signe : additionnez leurs valeurs absolues et gardez le signe. Quatre plus trois font sept, et les deux sont négatifs, donc moins sept.' },
      { m: '−8 + 5 = <b class="ok">−3</b>', t: 'Additionner des nombres de signes différents : soustrayez le plus petit du plus grand, sans les signes, et prenez le signe du nombre dont la valeur absolue est la plus grande. Huit moins cinq font trois. Huit est le plus grand et il est négatif, donc moins trois.' },
      { m: '5 − (−2) = 5 + ' + M('2') + ' = <b class="ok">7</b>', t: 'Soustraire revient à additionner le nombre opposé. Cinq moins moins deux, c\'est cinq plus deux, ce qui fait sept.' },
      { m: '(−) · (−) = + &nbsp; (−) · (+) = −', t: 'En multiplication et en division : travaillez avec les nombres sans leurs signes. Si les signes sont identiques, le résultat est positif. Si les signes sont différents, le résultat est négatif.' },
      { m: '(−6) · (−3) = <b class="ok">18</b> &nbsp; 20 ÷ (−4) = <b class="ok">−5</b>', t: 'Moins six fois moins trois : même signe, dix-huit. Vingt divisé par moins quatre : signes différents, moins cinq.' }
    ],
    gen: function (lv) {
      function addSteps(a, b) { // a + b
        if ((a < 0) === (b < 0)) return [
          { show: '|' + num(a) + '| + |' + num(b) + '|', q: 'Même signe : additionnez sans les signes. ' + abs(a) + ' + ' + abs(b) + ' = ?', a: abs(a) + abs(b), hint: 'Ignorez un instant les signes moins, et additionnez.' },
          { show: num(a) + ' + ' + p(b), q: 'Et gardez le signe commun. Quel est le résultat ?', a: a + b, hint: a < 0 ? 'Les deux sont négatifs, donc le résultat est négatif.' : 'Les deux sont positifs, donc le résultat est positif.' }];
        var big = abs(a) >= abs(b) ? a : b;
        return [
          { show: '|' + num(big) + '| − |' + num(big === a ? b : a) + '|', q: 'Signes différents : soustraire le plus petit du plus grand, sans les signes.' + Math.max(abs(a), abs(b)) + ' − ' + Math.min(abs(a), abs(b)) + ' = ?', a: abs(abs(a) - abs(b)), hint: 'Le plus grand moins le plus petit, sans signes moins.' },
          { show: num(a) + ' + ' + p(b), q: 'Le signe est celui de ' + num(big) + ' (la valeur absolue la plus grande). Quel est le résultat ?', a: a + b, hint: big < 0 ? 'Le nombre de plus grande valeur absolue est négatif, donc le résultat est négatif.' : 'Le nombre de plus grande valeur absolue est positif, donc le résultat est positif.' }];
      }
      if (lv === 1) {
        var a = nz(-15, 15), b = nz(-15, 15), minus = Math.random() < 0.5;
        if (!minus) { if ((a < 0) === (b < 0) && Math.random() < 0.6) b = -b; return { ex: num(a) + ' + ' + p(b), steps: addSteps(a, b), fin: num(a + b) }; }
        var st = [{ show: num(a) + ' − ' + p(b) + ' = ' + num(a) + ' + ' + M('?'), q: 'Soustraire revient à additionner l\'opposé. Quel est l\'opposé de ' + num(b) + '?', a: -b, hint: 'Changer le signe.' }].concat(addSteps(a, -b));
        return { ex: num(a) + ' − ' + p(b), steps: st, fin: num(a - b) };
      }
      if (lv === 2) {
        var x = nz(-12, 12), y = nz(-9, 9), div = Math.random() < 0.5;
        if (x > 0 && y > 0) x = -x;
        var res = x * y, ex = div ? num(res) + ' ÷ ' + p(y) : p(x) + ' · ' + p(y);
        return { ex: ex, steps: [
          { show: div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' · ' + abs(y), q: 'D\'abord sans les signes : ' + (div ? abs(res) + ' ÷ ' + abs(y) : abs(x) + ' × ' + abs(y)) + ' = ?', a: div ? abs(x) : abs(res), hint: div ? 'Division classique, comme dans la table de multiplication.' : 'Multiplication habituelle.' },
          { show: ex, q: 'Maintenant le signe : des signes identiques donnent plus, des signes différents donnent moins. Quel est le résultat ?', a: div ? x : res, hint: ((div ? res : x) < 0) === (y < 0) ? 'Les deux signes sont identiques, donc le résultat est positif.' : 'Les signes sont différents, donc le résultat est négatif.' }], fin: num(div ? x : res) };
      }
      var u = nz(-9, 9), v = nz(-9, 9), c = nz(-20, 20), d = nz(-12, 12);
      if (u > 0 && v > 0) v = -v;
      var pr = u * v, s1 = pr + c, s2 = s1 - d;
      return { ex: p(u) + ' · ' + p(v) + ' + ' + p(c) + ' − ' + p(d), steps: [
        { show: M(p(u) + ' · ' + p(v)) + ' + ' + p(c) + ' − ' + p(d), q: 'Multiplier d\'abord : ' + p(u) + ' × ' + p(v) + ' = ?', a: pr, hint: 'Signes identiques : plus. Différents : moins.' },
        { show: M(num(pr) + ' + ' + p(c)) + ' − ' + p(d), q: num(pr) + ' + ' + p(c) + ' = ?', a: s1, hint: (pr < 0) === (c < 0) ? 'Même signe : additionner et garder le signe.' : 'Signes différents : soustraire le plus petit du plus grand, et prendre le signe de celui de plus grande valeur absolue.' },
        { show: M(num(s1) + ' − ' + p(d)), q: 'Soustraire revient à additionner l\'opposé : ' + num(s1) + ' + ' + p(-d) + ' = ?', a: s2, hint: 'L\'opposé de ' + num(d) + ' est ' + num(-d) + '.' }], fin: num(s2) };
    } });

  // ---------- זוויות ----------
  T.push({ id: 'zaviot', em: '📐', name: 'Angles : adjacents, opposés par le sommet et dans un triangle', grade: 'Niveaux 7–8', q: ['35371'],
    lesson: [
      { m: SV_ANG, t: 'Lorsque deux droites se croisent, quatre angles se forment. Alpha et bêta sont côte à côte sur une droite. Ce sont des angles adjacents.' },
      { m: 'α + β = ' + M('180°'), t: 'Les angles adjacents se complètent pour former une droite, donc leur somme vaut cent quatre-vingts degrés.' },
      { m: 'α = γ', t: 'Alpha et gamma sont opposés l\'un à l\'autre : ce sont des angles opposés par le sommet. Les angles opposés par le sommet sont égaux entre eux.' },
      { m: '50° + 60° + ' + M('?') + ' = 180°', t: 'La somme des angles d\'un triangle vaut toujours cent quatre-vingts degrés. Si deux angles mesurent cinquante et soixante, le troisième mesure soixante-dix.' },
      { m: he('Droites parallèles :') + '<br>' + he('Les angles alternes-internes sont égaux · Les angles correspondants sont égaux'), t: 'Lorsqu\'une droite coupe deux droites parallèles, les angles alternes-internes sont égaux, et les angles correspondants sont égaux.' },
      { m: '(2x + 20) + (3x + 10) = 180', t: 'Parfois les angles sont notés avec x. Construisez une équation à partir de la règle : les angles adjacents s\'additionnent pour donner cent quatre-vingts, ou les angles opposés par le sommet sont égaux, puis résolvez.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(3, 16) * 10 + pick([0, 5]);
        return { ex: he('L\'angle α vaut ' + al + '°. β est adjacent à α, et γ est opposé par le sommet à α. Trouvez β et γ.'), steps: [
          { show: 'α + β = 180°', q: 'Angles adjacents : β = 180° − ' + al + '° = ?', a: 180 - al, hint: 'Les angles adjacents s\'additionnent à 180.' },
          { show: 'γ = α', q: 'Les angles opposés par le sommet sont égaux. γ = ?', a: al, hint: 'Un angle opposé par le sommet est égal à l\'angle qui lui fait face.' }], fin: 'β = ' + deg(180 - al) + ' · γ = ' + deg(al) };
      }
      if (lv === 2) {
        var A = R(3, 9) * 10 + pick([0, 5]), B = R(2, 9) * 10;
        if (A + B > 160) B = 160 - A;
        return { ex: he('Un triangle a deux angles : ' + A + '° et ' + B + '°. Quel est le troisième angle ? Et quel est l\'angle adjacent à celui-ci ?'), steps: [
          { show: A + '° + ' + B + '°', q: 'La somme des deux angles connus :', a: A + B, hint: 'Additionne-les.' },
          { show: '180° − ' + (A + B) + '°', q: 'Les angles d\'un triangle s\'additionnent à 180°. Le troisième angle = ?', a: 180 - A - B, hint: 'Soustraire de 180.' },
          { show: '180° − ' + (180 - A - B) + '°', q: 'Et l\'angle adjacent au troisième angle (l\'angle extérieur) :', a: A + B, hint: 'Un angle adjacent le complète à 180. Remarque : il est égal à la somme des deux autres angles.' }], fin: deg(180 - A - B) + ' · ' + deg(A + B) };
      }
      var eq = Math.random() < 0.5, x, a1 = R(2, 5), b1 = R(1, 4) * 5, a2, b2, ang;
      if (eq) { // קודקודיות או מתחלפות: שוות
        a2 = a1 + R(1, 3); x = R(4, 15); b2 = a1 * x + b1 - a2 * x;
        ang = a1 * x + b1;
        if (ang <= 0 || ang >= 180 || b2 === 0) { a1 = 3; b1 = 10; a2 = 5; x = 15; b2 = -20; ang = 55; }
        return { ex: he('Deux angles alternes-internes entre des droites parallèles :') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Trouvez x et la mesure de l\'angle.'), steps: [
          { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Les angles alternes-internes sont égaux. Faites passer les termes de l\'autre côté : combien de x restent d\'un côté ? (' + a2 + ' − ' + a1 + ')', a: a2 - a1, hint: 'Soustraire le plus petit coefficient du plus grand.' },
          { show: (a2 - a1) + 'x = ' + num(b1) + ' − ' + p(b2), q: 'Et les nombres ? ' + num(b1) + ' − ' + p(b2) + ' = ?', a: b1 - b2, hint: 'Le nombre du côté de ' + lin(a1, b1) + ' moins le nombre de l\'autre côté.' },
          { show: 'x = ' + F(b1 - b2, a2 - a1), q: 'x = ?', a: x, hint: 'Divisez.' },
          { show: lin(a1, b1) + ' = ' + a1 + '·' + x + ' + ' + b1, q: 'Remplacez x. La mesure de l\'angle :', a: ang, hint: 'Multipliez et additionnez.' }], fin: 'x = ' + x + ' · ' + deg(ang) };
      }
      x = R(5, 20); a2 = R(2, 5); b2 = pick([0, 5, 10, 20, -10]); ang = a1 * x + b1;
      var tot = (a1 + a2) * x + b1 + b2;
      if (tot !== 180) b2 += 180 - tot;
      var ang2 = a2 * x + b2;
      if (ang2 <= 0 || ang <= 0) { a1 = 2; b1 = 20; a2 = 3; b2 = 10; x = 30; ang = 80; ang2 = 100; }
      return { ex: he('Deux angles adjacents :') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Trouvez x et les deux angles.'), steps: [
        { show: '(' + lin(a1, b1) + ') + (' + lin(a2, b2) + ') = 180', q: 'Angles adjacents : la somme vaut 180. Regroupez les termes semblables : combien de x y a-t-il au total ?', a: a1 + a2, hint: a1 + ' + ' + a2 },
        { show: (a1 + a2) + 'x' + sg(b1 + b2) + ' = 180', q: (a1 + a2) + 'x = 180 − ' + p(b1 + b2) + ' = ?', a: 180 - b1 - b2, hint: 'Faites passer le nombre de l\'autre côté.' },
        { show: 'x = ' + F(180 - b1 - b2, a1 + a2), q: 'x = ?', a: x, hint: 'Divisez.' },
        { show: lin(a1, b1) + ' = ' + a1 + '·' + x + sg(b1), q: 'Le premier angle :', a: ang, hint: 'Remplacez x.' },
        { show: '180° − ' + ang + '°', q: 'Et le second angle :', a: 180 - ang, hint: 'Un angle adjacent le complète à 180.' }], fin: 'x = ' + x + ' · ' + deg(ang) + ', ' + deg(180 - ang) };
    } });

  // ---------- ביטויים אלגבריים והצבה ----------
  T.push({ id: 'bituyim', em: '🔤', name: 'Expressions algébriques et substitution', grade: 'Classe de 7e',
    lesson: [
      { m: '3 · ' + M('x') + ' + 5', t: 'Une expression algébrique est une expression mathématique contenant une variable, une lettre qui représente un nombre. Ici : trois fois x, plus cinq.' },
      { m: '3x = 3 · x', t: 'Lorsque trois et x sont écrits l\'un à côté de l\'autre, cela signifie trois fois x. Le signe de multiplication est simplement omis.' },
      { m: 'x = 4 → 3 · ' + M('4') + ' + 5', t: 'Substitution : remplacez la lettre par un nombre. Si x vaut quatre, écrivez quatre à la place de chaque x.' },
      { m: '12 + 5 = <b class="ok">17</b>', t: 'Puis calculez en respectant l\'ordre des opérations : la multiplication d\'abord, trois fois quatre font douze, puis plus cinq, dix-sept.' },
      { m: 'x = −2 → ' + M('(−2)') + '² = 4', t: 'Lorsque vous substituez un nombre négatif, mettez-le entre parenthèses. Moins deux au carré vaut quatre, car moins fois moins donne plus.' },
      { m: '2a − 3b , a = 5 , b = −1<br>10 − (−3) = <b class="ok">13</b>', t: 'Il peut y avoir plusieurs lettres. Substituez chacune à sa place : deux fois cinq font dix. Trois fois moins un font moins trois. Dix moins moins trois font treize.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 9), b = R(1, 20), x = R(1, 10), op = Math.random() < 0.7;
        var ex = op ? a + 'x + ' + b : a + 'x − ' + b;
        if (!op && a * x < b) x = Math.ceil(b / a) + R(0, 3);
        return { ex: he('Substituez') + ' x = ' + x + ' ' + he('dans l\'expression') + '<br>' + ex, steps: [
          { show: M(a + ' · ' + x) + (op ? ' + ' : ' − ') + b, q: 'Multiplication d\'abord : ' + a + ' × ' + x + ' = ?', a: a * x, hint: a + 'x signifie ' + a + ' fois x.' },
          { show: M(a * x + (op ? ' + ' : ' − ') + b), q: 'Et maintenant ' + a * x + (op ? ' + ' : ' − ') + b + ' = ?', a: op ? a * x + b : a * x - b, hint: 'Addition ou soustraction classique.' }], fin: num(op ? a * x + b : a * x - b) };
      }
      if (lv === 2) {
        var p1 = R(2, 6), q1 = R(2, 6), av = nz(-6, 8), bv = nz(-6, 6), minus = Math.random() < 0.5;
        var t1 = p1 * av, t2 = q1 * bv, res = minus ? t1 - t2 : t1 + t2;
        return { ex: he('Substituez') + ' a = ' + num(av) + ' , b = ' + num(bv) + '<br>' + p1 + 'a ' + (minus ? '−' : '+') + ' ' + q1 + 'b', steps: [
          { show: M(p1 + ' · ' + p(av)) + (minus ? ' − ' : ' + ') + q1 + ' · ' + p(bv), q: p1 + ' × ' + p(av) + ' = ?', a: t1, hint: 'Faites attention au signe.' },
          { show: num(t1) + (minus ? ' − ' : ' + ') + M(q1 + ' · ' + p(bv)), q: q1 + ' × ' + p(bv) + ' = ?', a: t2, hint: 'Faites attention au signe.' },
          { show: M(num(t1) + (minus ? ' − ' : ' + ') + p(t2)), q: 'Calculez maintenant : ' + num(t1) + (minus ? ' − ' : ' + ') + p(t2) + ' = ?', a: res, hint: minus ? 'Soustraire revient à additionner l\'opposé.' : 'Addition de nombres signés.' }], fin: num(res) };
      }
      var xv = nz(-5, 5), bb = nz(-6, 6), cc = R(-9, 9), sq = xv * xv, mid = bb * xv, tot = sq + mid + cc;
      return { ex: he('Substituez') + ' x = ' + num(xv) + '<br>' + quad(1, bb, cc).replace(' = 0', ''), steps: [
        { show: M(p(xv) + '²'), q: 'L\'exposant d\'abord : ' + p(xv) + '² = ?', a: sq, hint: 'Un nombre au carré est toujours positif (ou nul).' },
        { show: sq + ' ' + M((bb < 0 ? '−' : '+') + ' ' + abs(bb) + ' · ' + p(xv)) + (cc ? sg(cc) : ''), q: num(bb) + ' × ' + p(xv) + ' = ?', a: mid, hint: 'Multipliez, en tenant compte du signe du coefficient.' },
        { show: M(sq + ' + ' + p(mid) + (cc ? sg(cc) : '')), q: 'Additionnez le tout. Le résultat :', a: tot, hint: sq + ' + ' + p(mid) + (cc ? sg(cc) : '') }], fin: num(tot) };
    } });

  // ---------- מערכת צירים ----------
  T.push({ id: 'tzirim', em: '🗺️', name: 'Plan de coordonnées : points, segments et aires', grade: 'Classe de 7e',
    lesson: [
      { m: SV_AXES, t: 'Un plan de coordonnées est formé de deux droites graduées : l\'axe horizontal des x et l\'axe vertical des y. Elles se croisent en zéro, à l\'origine.' },
      { m: '(3, 2)', t: 'Chaque point s\'écrit comme un couple ordonné : d\'abord x, le nombre de pas à droite ou à gauche, puis y, le nombre de pas vers le haut ou vers le bas. Le point trois, deux : trois vers la droite et deux vers le haut.' },
      { m: '(−2, −2)', t: 'Un nombre négatif indique l\'autre sens : moins deux en x signifie deux vers la gauche, et moins deux en y signifie deux vers le bas.' },
      { m: 'A(1, 3) , B(6, 3) → AB = 6 − 1 = <b class="ok">5</b>', t: 'Un segment parallèle à l\'axe des x : les deux points ont le même y. La longueur est la différence entre les valeurs de x, le plus grand moins le plus petit.' },
      { m: 'C(6, −1) → BC = 3 − (−1) = <b class="ok">4</b>', t: 'Un segment parallèle à l\'axe des y : les deux points ont le même x, et la longueur est la différence entre les valeurs de y. Trois moins moins un font quatre.' },
      { m: '5 · 4 = <b class="ok">20</b>', t: 'On peut en déduire des aires : un rectangle de côtés cinq et quatre a une aire de vingt.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var x1 = R(0, 4), x2 = x1 + R(2, 7), y1 = R(0, 4), y2 = y1 + R(2, 6);
        return { ex: he('Rectangle ABCD :') + ' A(' + x1 + ', ' + y1 + ') B(' + x2 + ', ' + y1 + ') C(' + x2 + ', ' + y2 + ') D(' + x1 + ', ' + y2 + ')<br>' + he('Quelles sont les longueurs des côtés et quelle est l\'aire ?'), steps: [
          { show: 'AB = ' + x2 + ' − ' + x1, q: 'AB est parallèle à l\'axe des x. Sa longueur :', a: x2 - x1, hint: 'La différence entre les valeurs de x.' },
          { show: 'BC = ' + y2 + ' − ' + y1, q: 'BC est parallèle à l\'axe des y. Sa longueur :', a: y2 - y1, hint: 'La différence entre les valeurs de y.' },
          { show: (x2 - x1) + ' · ' + (y2 - y1), q: 'Aire du rectangle :', a: (x2 - x1) * (y2 - y1), hint: 'Longueur fois largeur.' }], fin: he('Aire ' + (x2 - x1) * (y2 - y1)) };
      }
      if (lv === 2) {
        var ax = R(-6, -1), bx = R(1, 6), ay = R(-5, 0), cy = R(1, 6), w = bx - ax, h = cy - ay;
        return { ex: he('Rectangle ABCD :') + ' A(' + num(ax) + ', ' + num(ay) + ') B(' + bx + ', ' + num(ay) + ') C(' + bx + ', ' + cy + ')<br>' + he('Trouvez D, le périmètre et l\'aire.'), steps: [
          { show: 'D(' + M('?') + ', ?)', q: 'D est au-dessus de A. Quelle est l\'abscisse de D ?', a: ax, hint: 'Le côté AD est parallèle à l\'axe des y, donc A et D ont le même x.' },
          { show: 'D(' + num(ax) + ', ' + M('?') + ')', q: 'Et quelle est l\'ordonnée de D ?', a: cy, hint: 'D est à la même hauteur que C.' },
          { show: 'AB = ' + bx + ' − ' + p(ax), q: 'Longueur de AB :', a: w, hint: 'La différence entre les valeurs de x. Moins fois moins donne plus.' },
          { show: 'BC = ' + cy + ' − ' + p(ay), q: 'Longueur de BC :', a: h, hint: 'La différence entre les valeurs de y.' },
          { show: '2 · (' + w + ' + ' + h + ')', q: 'Périmètre du rectangle :', a: 2 * (w + h), hint: 'Deux grands côtés et deux petits.' },
          { show: w + ' · ' + h, q: 'Aire du rectangle :', a: w * h, hint: 'Longueur fois largeur.' }], fin: 'D(' + num(ax) + ', ' + cy + ') · ' + he('Circonférence ' + 2 * (w + h) + ' · Aire ' + w * h) };
      }
      var px = R(-6, 0), qx = px + R(2, 5) * 2, y0 = R(-4, 1), tx = R(-3, 5), ty = y0 + pick([1, -1]) * R(2, 7), base = qx - px, hh = abs(ty - y0);
      return { ex: he('Triangle :') + ' P(' + num(px) + ', ' + num(y0) + ') Q(' + num(qx) + ', ' + num(y0) + ') R(' + num(tx) + ', ' + num(ty) + ')<br>' + he('Quelle est l\'aire du triangle ?'), steps: [
        { show: 'PQ = ' + num(qx) + ' − ' + p(px), q: 'La base PQ est parallèle à l\'axe des x. Sa longueur :', a: base, hint: 'P et Q ont le même y. Soustrayez les valeurs de x.' },
        { show: 'h = |' + num(ty) + ' − ' + p(y0) + '|', q: 'La hauteur : la distance de R à la droite y = ' + num(y0) + '.', a: hh, hint: 'La différence entre le y de R et ' + num(y0) + ', sans le signe.' },
        { show: F(base + ' · ' + hh, 2), q: 'Aire du triangle :', a: base * hh / 2, hint: 'Base fois hauteur, divisé par 2.' }], fin: he('Aire ' + base * hh / 2) };
    } });

  // ---------- פילוג מורחב וכפל מקוצר ----------
  T.push({ id: 'kefel-mekutzar', em: '🧮', name: 'Développement des parenthèses et identités remarquables', grade: 'Troisième',
    lesson: [
      { m: '(a + b)(c + d) = ac + ad + bc + bd', t: 'La distributivité étendue : lorsque vous multipliez deux parenthèses, chaque terme du premier multiplie chaque terme du second. Quatre produits.' },
      { m: '(x + 2)(x + 5) = x² + 5x + 2x + 10', t: 'Par exemple : x fois x fait x au carré. x fois cinq fait cinq x. Deux fois x fait deux x. Et deux fois cinq font dix.' },
      { m: '= x² + ' + M('7') + 'x + ' + M('10'), t: 'Puis regroupez les termes semblables : cinq x plus deux x font sept x. Remarque : sept est la somme de deux et cinq, et dix est leur produit.' },
      { m: '(a + b)² = a² + ' + M('2ab') + ' + b²', t: 'La première identité remarquable : le carré d\'une somme. Le carré du premier, plus le double du produit, plus le carré du second.' },
      { m: '(a − b)² = a² − 2ab + b²', t: 'Le carré d\'une différence : la même chose, mais le terme du milieu est précédé d\'un moins.' },
      { m: '(a + b)(a − b) = a² − b²', t: 'Et une somme multipliée par une différence : le carré du premier moins le carré du second. Les termes du milieu s\'annulent.' },
      { m: '(x + 3)² = x² + ' + M('6') + 'x + 9', t: 'Exemple : (x plus trois) au carré. x au carré, plus le double de trois x, soit six x, plus neuf.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var m = nz(-9, 9), n = nz(-9, 9);
        return { ex: brk2(m) + brk2(n) + ' = x² + ?x + ?', steps: [
          { show: 'x · x = x²', q: 'Quel est le coefficient de x après regroupement des termes semblables ? (' + num(m) + ' + ' + p(n) + ')', a: m + n, hint: 'x · ' + p(n) + ' plus ' + p(m) + ' · x : additionnez les coefficients.' },
          { show: p(m) + ' · ' + p(n), q: 'Et quel est le terme constant ? (' + p(m) + ' × ' + p(n) + ')', a: m * n, hint: 'Multipliez les deux nombres, avec leurs signes.' }], fin: quad(1, m + n, m * n).replace(' = 0', '') };
      }
      if (lv === 2) {
        var k = nz(-9, 9), which = R(0, 2);
        if (which === 2) { k = abs(k); return { ex: '(x + ' + k + ')(x − ' + k + ') = x² − ?', steps: [
          { show: '(a + b)(a − b) = a² − b²', q: 'Les termes du milieu s\'annulent. Quel est ' + k + '²?', a: k * k, hint: k + ' × ' + k }], fin: 'x² − ' + k * k }; }
        var s = which === 0 ? abs(k) : -abs(k);
        return { ex: '(x ' + (s < 0 ? '− ' : '+ ') + abs(s) + ')² = x² ' + (s < 0 ? '−' : '+') + ' ?x + ?', steps: [
          { show: '2 · x · ' + abs(s), q: 'Le terme du milieu : le double du produit. 2 × ' + abs(s) + ' = ?', a: 2 * abs(s), hint: (s < 0 ? '(a − b)² = a² − 2ab + b²' : '(a + b)² = a² + 2ab + b²') },
          { show: abs(s) + '²', q: 'Et le dernier terme : ' + abs(s) + '² = ?', a: s * s, hint: 'au carré : toujours positif.' }], fin: 'x² ' + (s < 0 ? '−' : '+') + ' ' + 2 * abs(s) + 'x + ' + s * s };
      }
      var a1 = R(2, 5), b1 = nz(-7, 7), a2 = R(1, 4), b2 = nz(-7, 7);
      var A = a1 * a2, B = a1 * b2 + b1 * a2, C = b1 * b2;
      return { ex: '(' + lin(a1, b1) + ')(' + lin(a2, b2) + ')', steps: [
        { show: M(a1 + 'x · ' + (a2 === 1 ? '' : a2) + 'x'), q: 'Le coefficient de x² : ' + a1 + ' × ' + a2 + ' = ?', a: A, hint: 'Le premier fois le premier.' },
        { show: a1 + 'x · ' + p(b2) + ' + ' + p(b1) + ' · ' + (a2 === 1 ? '' : a2) + 'x', q: 'Le coefficient de x après regroupement des termes semblables : (' + a1 + ' × ' + p(b2) + ') + (' + p(b1) + ' × ' + a2 + ') = ?', a: B, hint: 'L\'extérieur plus l\'intérieur.' },
        { show: p(b1) + ' · ' + p(b2), q: 'Le terme constant :', a: C, hint: 'Le dernier terme fois le dernier terme.' }], fin: quad(A, B, C).replace(' = 0', '') };
    } });
  function brk2(n) { return '(x ' + (n < 0 ? '− ' + (-n) : '+ ' + n) + ')'; }

  // ---------- אי שוויונות ----------
  T.push({ id: 'i-shivyon', em: '↔️', name: 'Inéquations du premier degré', grade: 'Niveaux 8 à 9',
    lesson: [
      { m: 'x + 3 > 7', t: 'Une inéquation ressemble à une équation, mais au lieu du signe égal on trouve « plus grand que » ou « plus petit que ». La solution n\'est pas un nombre unique mais un intervalle de nombres.' },
      { m: 'x > ' + M('4'), t: 'Ici : tout nombre plus grand que quatre est solution. Cinq, dix, quatre et demi. Mais pas quatre lui-même.' },
      { m: '2x − 1 ≤ 9 → 2x ≤ 10 → x ≤ <b class="ok">5</b>', t: 'Résolvez-la comme une équation : faites passer les termes et divisez. Inférieur ou égal signifie que cinq lui-même est aussi solution.' },
      { m: '−3x > 12 → x ' + M('<') + ' −4', t: 'La règle importante : lorsque vous multipliez ou divisez par un nombre négatif, inversez le sens du signe. Moins trois x est supérieur à douze, donc x est inférieur à moins quatre.' },
      { m: he('Vérification :') + ' x = −5 → 15 > 12 ✓', t: 'Vous pouvez toujours vérifier : choisissez un nombre de l\'intervalle, par exemple moins cinq, et substituez-le. Quinze est supérieur à douze, c\'est vrai.' }
    ],
    gen: function (lv) {
      var sym = pick(['>', '<', '≥', '≤']), flip = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };
      if (lv === 1) {
        var b = R(2, 15), c = R(-5, 20);
        return { ex: 'x + ' + b + ' ' + sym + ' ' + num(c), steps: [
          { show: 'x ' + sym + ' ' + num(c) + ' − ' + b, q: 'Passe ' + b + ' de l\'autre côté. x ' + sym + ' ?', a: c - b, hint: 'Soustrais ' + b + ' des deux côtés.' }], fin: 'x ' + sym + ' ' + num(c - b) };
      }
      var a = R(2, 7), x0 = R(-6, 8), bb = nz(-12, 12), neg = lv === 3;
      if (neg) a = -a;
      var rhs = a * x0 + bb, s2 = neg ? flip[sym] : sym;
      var st = [
        { show: lin(a, 0) + ' ' + sym + ' ' + num(rhs) + ' − ' + p(bb), q: 'Faites passer le nombre de l\'autre côté : ' + lin(a, 0) + ' ' + sym + ' ?', a: rhs - bb, hint: num(rhs) + ' − ' + p(bb) },
        { show: 'x ' + M(s2) + ' ' + F(num(rhs - bb), num(a)), q: neg ? 'Divise par ' + num(a) + ' est un nombre négatif, donc le signe s\'inverse en ' + s2 + '. x ' + s2 + ' ?' : 'Divise par ' + a + '. x ' + sym + ' ?', a: x0, hint: neg ? 'Division par un nombre négatif ? Inversez le sens du signe.' : 'Division par un nombre positif : le signe ne change pas.' }];
      return { ex: lin(a, bb) + ' ' + sym + ' ' + num(rhs), steps: st, fin: 'x ' + s2 + ' ' + num(x0) };
    } });

  // ---------- משוואות עם מכנה ושברים אלגבריים ----------
  T.push({ id: 'mechanim', em: '➗', name: 'Équations avec dénominateurs et domaine', grade: 'Troisième',
    lesson: [
      { m: F('x', 3) + ' + 2 = 5', t: 'Dans une équation dont le dénominateur est numérique, vous pouvez supprimer la fraction : multipliez chaque terme des deux côtés par le dénominateur.' },
      { m: F('x', 2) + ' + ' + F('x', 3) + ' = 10 &nbsp; | · ' + M('6'), t: 'Lorsqu\'il y a plusieurs dénominateurs, multipliez par le dénominateur commun. Pour deux et trois, le dénominateur commun est six.' },
      { m: '3x + 2x = 60 → 5x = 60 → x = <b class="ok">12</b>', t: 'Six divisé par deux font trois, donc trois x. Six divisé par trois font deux, donc deux x. Dix fois six font soixante. Et cinq x égale soixante, donc x vaut douze.' },
      { m: F(12, 'x − 2') + ' = 3', t: 'Lorsque x est au dénominateur, vérifiez d\'abord le domaine : quelles valeurs ne peuvent pas être substituées, car on ne peut pas diviser par zéro.' },
      { m: 'x − 2 ≠ 0 → x ≠ ' + M('2'), t: 'Ici le dénominateur est nul lorsque x vaut deux, donc x est différent de deux.' },
      { m: '12 = 3(x − 2) → x − 2 = 4 → x = <b class="ok">6</b>', t: 'Multipliez maintenant par le dénominateur et résolvez. Six est admis, car il est différent de deux. Si le résultat avait été deux, la solution aurait été rejetée.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var d = R(2, 9), k = nz(-6, 9), b = R(-8, 8), x = d * k, c = k + b;
        return { ex: F('x', d) + (b ? sg(b) : '') + ' = ' + num(c), steps: [
          { show: F('x', d) + ' = ' + num(c) + (b ? ' − ' + p(b) : ''), q: 'Isolez la fraction : ' + F('x', d) + ' = ?', a: k, hint: 'Passe ' + num(b) + ' de l\'autre côté.' },
          { show: 'x = ' + num(k) + ' · ' + d, q: 'Multipliez par le dénominateur. x = ?', a: x, hint: 'La fraction x sur ' + d + ' est égale à ' + num(k) + ', donc x vaut ' + num(k) + ' fois ' + d + '.' }], fin: 'x = ' + num(x) };
      }
      if (lv === 2) {
        var pr = pick([[2, 3], [2, 5], [3, 4], [2, 4], [3, 6], [4, 6], [2, 6], [3, 5]]), a = pr[0], bb = pr[1], L = lcm(a, bb), co = L / a + L / bb, x2 = (L / gcd(L, co)) * nz(-3, 4), rhs = x2 / a + x2 / bb;
        return { ex: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs), steps: [
          { show: F('x', a) + ' + ' + F('x', bb) + ' = ' + num(rhs) + ' &nbsp; | · ' + M('?'), q: 'Quel est le dénominateur commun de ' + a + ' et ' + bb + '?', a: L, hint: 'Le plus petit nombre divisible à la fois par ' + a + ' et par ' + bb + '.' },
          { show: (L / a) + 'x + ' + (L / bb) + 'x = ' + num(rhs) + ' · ' + L, q: 'Après la multiplication : combien de x y a-t-il dans le membre de gauche ? (' + (L / a) + ' + ' + (L / bb) + ')', a: co, hint: L + ' ÷ ' + a + ' = ' + L / a + ', et ' + L + ' ÷ ' + bb + ' = ' + L / bb + '.' },
          { show: co + 'x = ' + num(rhs * L), q: 'x = ?', a: x2, hint: num(rhs * L) + ' ÷ ' + co }], fin: 'x = ' + num(x2) };
      }
      var m0 = nz(-6, 6), c3 = nz(-5, 5), q = nz(-6, 6), num3 = c3 * q;
      return { ex: F(num(num3), 'x' + sg(-m0)) + ' = ' + num(c3), steps: [
        { show: 'x' + sg(-m0) + ' ≠ 0', q: 'Domaine : quel x n\'est pas autorisé ? x ≠ ?', a: m0, hint: 'Qu\'est-ce qui rend le dénominateur nul ?' },
        { show: num(num3) + ' = ' + p(c3) + '(x' + sg(-m0) + ')', q: 'Multipliez par le dénominateur puis divisez par ' + num(c3) + ': x' + sg(-m0) + ' = ?', a: q, hint: num(num3) + ' ÷ ' + p(c3) },
        { show: 'x = ' + num(q) + ' + ' + p(m0), q: 'x = ? (et vérifiez qu\'il appartient au domaine)', a: q + m0, hint: 'Passe ' + num(-m0) + ' de l\'autre côté.' }], fin: 'x = ' + num(q + m0) + ' (x ≠ ' + num(m0) + ')' };
    } });

  // ---------- גופים: נפח ושטח פנים ----------
  T.push({ id: 'gufim', em: '📦', name: 'Solides : pavé, prisme, cylindre et cône', grade: 'Niveaux 6e–5e', q: ['35372'],
    lesson: [
      { m: SV_BOX, t: 'Un pavé a trois dimensions : longueur, largeur et hauteur. Chaque pavé possède six faces, et chaque face est un rectangle.' },
      { m: 'V = a · b · c', t: 'Le volume correspond au nombre de cubes d\'un centimètre que l\'on peut placer à l\'intérieur. Pour un pavé : longueur fois largeur fois hauteur, exprimé en centimètres cubes.' },
      { m: 'S = 2(ab + bc + ac)', t: 'L\'aire totale correspond à la quantité de papier nécessaire pour envelopper le pavé : la somme des aires des six faces. Il y a trois paires de faces égales.' },
      { m: 'V = ' + he('Aire de la base') + ' · h', t: 'Pour un prisme et un cylindre : le volume est égal à l\'aire de la base fois la hauteur. Dans un prisme triangulaire, la base est un triangle, et dans un cylindre, la base est un disque.' },
      { m: 'V' + he('galil (rouleau)') + ' = πr²h', t: 'Dans un cylindre, l\'aire de la base est pi r carré, donc le volume est pi r carré fois la hauteur.' },
      { m: 'V' + he('Cône') + ' = ' + F('πr²h', 3), t: 'Et un cône de même base et de même hauteur a un volume exactement égal au tiers de celui du cylindre.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = R(2, 12), b = R(2, 9), c = R(2, 10);
        return { ex: he('Un pavé mesurant ' + a + ' × ' + b + ' × ' + c + ' cm. Quel est son volume et quelle est son aire totale ?'), steps: [
          { show: a + ' · ' + b, q: 'Aire de la base : ' + a + ' × ' + b + ' = ?', a: a * b, hint: 'Longueur fois largeur.' },
          { show: a * b + ' · ' + c, q: 'Volume : aire de la base fois la hauteur.', a: a * b * c, hint: a * b + ' × ' + c },
          { show: a * b + ' + ' + b * c + ' + ' + a * c, q: 'Somme de trois faces différentes : ' + a * b + ' + ' + b * c + ' + ' + a * c + ' = ?', a: a * b + b * c + a * c, hint: 'ab + bc + ac' },
          { show: '2 · ' + (a * b + b * c + a * c), q: 'Aire totale : le double de ce résultat.', a: 2 * (a * b + b * c + a * c), hint: 'Chaque face apparaît deux fois.' }], fin: 'V = ' + a * b * c + ' · S = ' + 2 * (a * b + b * c + a * c) };
      }
      if (lv === 2) {
        var l1 = R(2, 9), l2 = R(1, 6) * 2, h = R(3, 15);
        return { ex: he('Un prisme droit à base triangulaire. La base : un triangle rectangle de côtés de l\'angle droit ' + l1 + ' et ' + l2 + ' cm. La hauteur du prisme est de ' + h + ' cm. Quel est le volume ?'), steps: [
          { show: F(l1 + ' · ' + l2, 2), q: 'Aire de la base (triangle rectangle) :', a: l1 * l2 / 2, hint: 'Côté fois côté, divisé par 2.' },
          { show: l1 * l2 / 2 + ' · ' + h, q: 'Volume : aire de la base fois la hauteur.', a: l1 * l2 / 2 * h, hint: (l1 * l2 / 2) + ' × ' + h }], fin: 'V = ' + l1 * l2 / 2 * h };
      }
      var cone = Math.random() < 0.5, r = R(1, 6), hh = cone ? R(1, 4) * 3 : R(2, 12);
      return { ex: he((cone ? 'Cône' : 'galil (rouleau)') + ' de rayon de base ' + r + ' cm et hauteur ' + hh + ' cm. Quel est le volume ? (Exprimez le résultat en fonction de π)'), steps: [
        { show: 'π · ' + r + '²', q: 'L\'aire de la base est π fois quoi ? (' + r + '²)', a: r * r, hint: 'Le rayon au carré.' },
        { show: (cone ? F(r * r + 'π · ' + hh, 3) : r * r + 'π · ' + hh), q: 'Le volume est π fois quoi ?' + (cone ? ' (pour un cône : divisez par 3)' : ''), a: cone ? r * r * hh / 3 : r * r * hh, hint: cone ? r * r + ' × ' + hh + ' ÷ 3' : r * r + ' × ' + hh }], fin: 'V = ' + (cone ? r * r * hh / 3 : r * r * hh) + 'π' };
    } });

  // ---------- מרובעים ----------
  T.push({ id: 'merubaim', em: '🔷', name: 'Quadrilatères : parallélogramme, losange, cerf-volant et trapèze', grade: 'Troisième', q: ['35371'],
    lesson: [
      { m: SV_QUADS, t: 'Un parallélogramme est un quadrilatère dont les deux paires de côtés opposés sont parallèles. Un losange est un parallélogramme dont tous les côtés sont égaux.' },
      { m: he('Parallélogramme :') + ' α + β = 180°', t: 'Dans un parallélogramme, les angles opposés sont égaux, et deux angles consécutifs ont une somme de cent quatre-vingts. Aire : un côté fois la hauteur relative à ce côté.' },
      { m: he('Losange, cerf-volant :') + ' S = ' + F('d₁ · d₂', 2), t: 'Dans un losange et un cerf-volant, les diagonales sont perpendiculaires, donc l\'aire est égale au produit des diagonales divisé par deux.' },
      { m: '3² + 4² = ' + M('5²'), t: 'Dans un losange, les diagonales se coupent également en leur milieu. La moitié d\'une diagonale, la moitié de l\'autre et le côté forment un triangle rectangle, donc on peut trouver le côté avec le théorème de Pythagore.' },
      { m: he('Trapèze :') + ' S = ' + F('(a + b) · h', 2), t: 'Un trapèze a une paire de côtés parallèles, les bases. Aire : la somme des bases fois la hauteur, divisée par deux.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var al = R(5, 16) * 5, s = R(4, 15), h = R(2, s - 1);
        return { ex: he('Dans le parallélogramme ABCD, l\'angle A vaut ' + al + '°. Le côté AB = ' + s + ' cm, et la hauteur relative à ce côté est de ' + h + ' cm. Calculez B, C et l\'aire.'), steps: [
          { show: '∢B = 180° − ' + al + '°', q: 'Angle consécutif : ∢B = ?', a: 180 - al, hint: 'Les angles adjacents d\'un parallélogramme totalisent 180.' },
          { show: '∢C = ∢A', q: 'Angle opposé : ∢C = ?', a: al, hint: 'Dans un parallélogramme, les angles opposés sont égaux.' },
          { show: s + ' · ' + h, q: 'Aire du parallélogramme :', a: s * h, hint: 'Un côté fois la hauteur relative à ce côté.' }], fin: '∢B = ' + deg(180 - al) + ' · ∢C = ' + deg(al) + ' · S = ' + s * h };
      }
      if (lv === 2) {
        var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), d1 = 2 * tr[0], d2 = 2 * tr[1], kite = Math.random() < 0.35;
        if (kite) return { ex: he('Dans un cerf-volant, les diagonales sont ' + d1 + ' et ' + d2 + ' cm. Quelle est l\'aire ?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Dans un cerf-volant, les diagonales sont perpendiculaires. Aire :', a: d1 * d2 / 2, hint: 'Le produit des diagonales divisé par 2.' }], fin: 'S = ' + d1 * d2 / 2 };
        return { ex: he('Dans un losange, les diagonales font ' + d1 + ' et ' + d2 + ' cm. Quelle est l\'aire, quelle est la longueur du côté et quel est le périmètre ?'), steps: [
          { show: F(d1 + ' · ' + d2, 2), q: 'Aire :', a: d1 * d2 / 2, hint: 'Le produit des diagonales divisé par 2.' },
          { show: tr[0] + '² + ' + tr[1] + '² = a²', q: 'Demi-diagonales : ' + tr[0] + ' et ' + tr[1] + '. Longueur du côté (théorème de Pythagore) :', a: tr[2], hint: 'Les diagonales se coupent en leur milieu et sont perpendiculaires. √(' + tr[0] * tr[0] + ' + ' + tr[1] * tr[1] + ')' },
          { show: '4 · ' + tr[2], q: 'Périmètre :', a: 4 * tr[2], hint: 'Un losange a quatre côtés égaux.' }], fin: 'S = ' + d1 * d2 / 2 + ' · a = ' + tr[2] + ' · P = ' + 4 * tr[2] };
      }
      var t3 = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]), small = R(2, 10), big = small + 2 * t3[0], hgt = t3[1];
      return { ex: he('Un trapèze isocèle : les bases mesurent ' + small + ' et ' + big + ' cm, la hauteur est de ' + hgt + ' cm. Quelle est l\'aire et quelle est la longueur d\'un côté non parallèle ?'), steps: [
        { show: small + ' + ' + big, q: 'Somme des bases :', a: small + big, hint: 'Additionnez les deux bases.' },
        { show: F((small + big) + ' · ' + hgt, 2), q: 'Aire du trapèze :', a: (small + big) * hgt / 2, hint: 'La somme des bases fois la hauteur, divisée par 2.' },
        { show: F(big + ' − ' + small, 2), q: 'Abaissez les hauteurs. De combien la base la plus longue dépasse-t-elle de chaque côté ?', a: t3[0], hint: 'La différence entre les bases, divisée par 2 (le trapèze est isocèle).' },
        { show: t3[0] + '² + ' + hgt + '² = c²', q: 'Longueur du côté (théorème de Pythagore) :', a: t3[2], hint: '√(' + t3[0] * t3[0] + ' + ' + hgt * hgt + ')' }], fin: 'S = ' + (small + big) * hgt / 2 + ' · ' + he('Côté') + ' ' + t3[2] };
    } });

  // ---------- היקף מעגל ושטח עיגול ----------
  T.push({ id: 'igul', em: '⭕', name: 'Circonférence et aire d\'un cercle', grade: 'Niveaux 6e–5e', q: ['35172'],
    lesson: [
      { m: SV_CIRC, t: 'Le cercle est la ligne qui fait le tour, et le disque est toute la surface à l\'intérieur. Le rayon est la distance du centre à la ligne, et le diamètre vaut deux fois le rayon.' },
      { m: 'π ≈ 3.14', t: 'Dans chaque cercle, la circonférence vaut un peu plus de trois fois le diamètre. Ce nombre s\'appelle pi, et il vaut environ trois virgule un quatre.' },
      { m: 'P = 2πr = πd', t: 'Circonférence d\'un cercle : pi fois le diamètre, soit deux pi r.' },
      { m: 'S = πr²', t: 'Aire d\'un cercle : pi fois le rayon au carré.' },
      { m: 'r = 5 → P = 3.14 · 10 = <b class="ok">31.4</b>', t: 'Par exemple, rayon cinq : le diamètre vaut dix, et la circonférence vaut trente et un virgule quatre.' },
      { m: 'S = 3.14 · 25 = <b class="ok">78.5</b>', t: 'Et l\'aire : cinq au carré vaut vingt-cinq, fois trois virgule un quatre, cela donne soixante-dix-huit virgule cinq.' }
    ],
    gen: function (lv) {
      function k(x) { return Math.round(x * 100) / 100; }
      if (lv === 1) {
        var r = R(1, 12);
        return { ex: he('Le rayon du cercle est de ' + r + ' cm. Quelle est la circonférence et quelle est l\'aire ? (π ≈ 3,14)'), steps: [
          { show: 'd = 2 · ' + r, q: 'Diamètre :', a: 2 * r, hint: 'Deux fois le rayon.' },
          { show: 'P = 3.14 · ' + 2 * r, q: 'Périmètre :', a: k(3.14 * 2 * r), hint: 'π fois le diamètre.' },
          { show: 'S = 3.14 · ' + r + '²', q: 'Aire :', a: k(3.14 * r * r), hint: r + '² = ' + r * r + ', fois 3,14.' }], fin: 'P = ' + k(3.14 * 2 * r) + ' · S = ' + k(3.14 * r * r) };
      }
      if (lv === 2) {
        var d = R(1, 10) * 2;
        return { ex: he('Le diamètre du cercle est de ' + d + ' cm. Quelle est l\'aire ? Et quelle est l\'aire d\'un demi-cercle ? (π ≈ 3,14)'), steps: [
          { show: 'r = ' + F(d, 2), q: 'Rayon :', a: d / 2, hint: 'La moitié du diamètre.' },
          { show: 'S = 3.14 · ' + (d / 2) + '²', q: 'Aire du cercle :', a: k(3.14 * d * d / 4), hint: (d / 2) + '² = ' + d * d / 4 },
          { show: F(k(3.14 * d * d / 4), 2), q: 'Aire du demi-cercle :', a: k(3.14 * d * d / 8), hint: 'La moitié de l\'aire du cercle.' }], fin: 'S = ' + k(3.14 * d * d / 4) + ' · ' + k(3.14 * d * d / 8) };
      }
      var r3 = R(2, 10), P = k(6.28 * r3);
      return { ex: he('La circonférence du cercle est de ' + P + ' cm. Quels sont le rayon et l\'aire du cercle ? (π ≈ 3,14)'), steps: [
        { show: 'd = ' + P + ' ÷ 3.14', q: 'Diamètre :', a: 2 * r3, hint: 'Circonférence divisée par π.' },
        { show: 'r = ' + F(2 * r3, 2), q: 'Rayon :', a: r3, hint: 'La moitié du diamètre.' },
        { show: 'S = 3.14 · ' + r3 + '²', q: 'Aire du cercle :', a: k(3.14 * r3 * r3), hint: r3 + '² = ' + r3 * r3 }], fin: 'r = ' + r3 + ' · S = ' + k(3.14 * r3 * r3) };
    } });

  // ---------- חיבור, חיסור וכפל במאונך ----------
  T.push({ id: 'meunach', em: '🧾', name: 'Addition, soustraction et multiplication en colonnes', grade: 'Niveaux CP–CE2',
    lesson: [
      { m: '<span class="mx-vert">47<br>+ 38</span>', t: 'En calcul posé, on écrit les nombres les uns sous les autres : les unités sous les unités, les dizaines sous les dizaines.' },
      { m: '7 + 8 = 1' + M('5'), t: 'Commencez toujours par la droite, par les unités. Sept plus huit font quinze. Écrivez cinq et retenez une dizaine pour la colonne des dizaines.' },
      { m: '4 + 3 + ' + M('1') + ' = 8 → <b class="ok">85</b>', t: 'Passons aux dizaines : quatre plus trois, plus la dizaine retenue, font huit. Le résultat est quatre-vingt-cinq.' },
      { m: '52 − 17: 2 − 7 ?', t: 'En soustraction, quand le chiffre du haut est plus petit que celui du bas, on emprunte : on prend une dizaine aux dizaines.' },
      { m: '12 − 7 = 5 · 4 − 1 = 3 → <b class="ok">35</b>', t: 'Deux devient douze, et douze moins sept font cinq. Aux dizaines, il reste quatre, moins un cela fait trois.' },
      { m: '36 × 4: 6 · 4 = 2' + M('4') + ' · 3 · 4 + 2 = <b class="ok">144</b>', t: 'En multiplication posée, multipliez d\'abord les unités : six fois quatre font vingt-quatre. Écrivez quatre et retenez deux. Puis trois fois quatre font douze, plus deux font quatorze. Le résultat est cent quarante-quatre.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ua = R(2, 9), ub = R(10 - ua, 9), ta = R(1, 7), tb = R(1, 8 - ta), a = ta * 10 + ua, b = tb * 10 + ub;
        var u = a % 10 + b % 10, cr = Math.floor(u / 10);
        return { ex: '<span class="mx-vert">' + a + '<br>+ ' + b + '</span>', steps: [
          { show: (a % 10) + ' + ' + (b % 10), q: 'Commencez par les unités : ' + (a % 10) + ' + ' + (b % 10) + ' = ?', a: u, hint: 'Addition classique. Si vous obtenez plus de 9, écrivez les unités et retenez une dizaine.' },
          { show: Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + M(String(cr)), q: 'Les dizaines, y compris la dizaine retenue : ' + Math.floor(a / 10) + ' + ' + Math.floor(b / 10) + ' + ' + cr + ' = ?', a: Math.floor(a / 10) + Math.floor(b / 10) + cr, hint: 'N\'oubliez pas les ' + cr + ' retenus.' },
          { show: a + ' + ' + b, q: 'Quel est le résultat ?', a: a + b, hint: 'Les dizaines à gauche, et les unités (' + u % 10 + ') à droite.' }], fin: String(a + b) };
      }
      if (lv === 2) {
        var x = R(3, 9) * 100 + R(1, 8) * 10 + R(0, 4), y = R(1, 2) * 100 + R(0, 9) * 10 + R(5, 9);
        var ux = x % 10, uy = y % 10, borrow = ux < uy, tx = Math.floor(x / 10) % 10 - (borrow ? 1 : 0), ty = Math.floor(y / 10) % 10;
        var st = [{ show: (borrow ? '1' + ux : ux) + ' − ' + uy, q: borrow ? 'Aux unités, ' + ux + ' est inférieur à ' + uy + ', donc on emprunte une dizaine : ' + (10 + ux) + ' − ' + uy + ' = ?' : 'Unités : ' + ux + ' − ' + uy + ' = ?', a: (borrow ? 10 : 0) + ux - uy, hint: borrow ? 'On prend une dizaine, et les unités gagnent 10.' : 'Soustraction classique.' }];
        if (tx >= ty) st.push({ show: tx + ' − ' + ty, q: 'Dizaines' + (borrow ? ' (après avoir pris une dizaine : ' + tx + ')' : '') + ': ' + tx + ' − ' + ty + ' = ?', a: tx - ty, hint: borrow ? 'Rappelez-vous que les dizaines ont diminué d\'une unité.' : 'Soustraction classique.' });
        else st.push({ show: '1' + tx + ' − ' + ty, q: 'Aux dizaines, ' + tx + ' est inférieur à ' + ty + ', donc on emprunte une centaine : ' + (10 + tx) + ' − ' + ty + ' = ?', a: 10 + tx - ty, hint: 'On prend une centaine, et les dizaines gagnent 10.' });
        st.push({ show: x + ' − ' + y, q: 'Quel est le résultat ?', a: x - y, hint: 'Vérification : ' + (x - y) + ' + ' + y + ' doit donner ' + x + '.' });
        return { ex: '<span class="mx-vert">' + x + '<br>− ' + y + '</span>', steps: st, fin: String(x - y) };
      }
      var m = R(3, 9), n = R(12, 98), u3 = (n % 10) * m, c3 = Math.floor(u3 / 10), t3 = Math.floor(n / 10) * m + c3;
      return { ex: '<span class="mx-vert">' + n + '<br>× ' + m + '</span>', steps: [
        { show: (n % 10) + ' · ' + m, q: 'Unités : ' + (n % 10) + ' × ' + m + ' = ?', a: u3, hint: 'Écrivez le chiffre des unités et retenez les dizaines.' },
        { show: Math.floor(n / 10) + ' · ' + m + ' + ' + M(String(c3)), q: 'Dizaines : ' + Math.floor(n / 10) + ' × ' + m + ' plus ' + c3 + ' retenus = ?', a: t3, hint: 'D\'abord multipliez, puis ajoutez ce qui a été retenu.' },
        { show: n + ' · ' + m, q: 'Quel est le résultat ?', a: n * m, hint: t3 + ' et après cela ' + u3 % 10 + '.' }], fin: String(n * m) };
    } });

  // ---------- סבב 10: עוד נושאים מהפריסות ----------
  function tblRow(h1, xs, h2, ys) { return '<table class="mx-tbl" dir="rtl"><tr><th>' + h1 + '</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>' + h2 + '</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>'; }
  var SV_ISO = '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M110 15 L195 150 L25 150 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/>' +
    '<line x1="110" y1="15" x2="110" y2="150" stroke="#dcb769" stroke-width="2" stroke-dasharray="5 3"/><path d="M58 150 A33 33 0 0 0 43 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><path d="M162 150 A33 33 0 0 1 177 122" fill="none" stroke="#7fd1a8" stroke-width="2.5"/>' +
    '<line x1="62" y1="78" x2="72" y2="86" stroke="#eef1f8" stroke-width="2"/><line x1="158" y1="78" x2="148" y2="86" stroke="#eef1f8" stroke-width="2"/><text x="110" y="166" fill="#a1abc2" font-size="12" text-anchor="middle">' + 'Standard' + '</text></svg>';

  // ---------- השוואת שברים וצמצום ----------
  T.push({ id: 'hashvaat-shvarim', em: '⚖️', name: 'Comparer, élargir et simplifier des fractions', grade: 'Niveaux 4 à 5',
    lesson: [
      { m: bars([[3, 5], [2, 5]]), t: 'Quand les dénominateurs sont égaux, les parts ont la même taille. La fraction au numérateur le plus grand est donc la plus grande : trois cinquièmes est plus grand que deux cinquièmes.' },
      { m: bars([[1, 3], [1, 4]]), t: 'Quand les numérateurs sont égaux, regardez le dénominateur : un tiers est plus grand qu\'un quart, car lorsqu\'on divise en moins de parts, chaque part est plus grande.' },
      { m: F(2, 3) + ' = ' + F(M('8'), M('12')), t: 'Élargir : multipliez le numérateur et le dénominateur par le même nombre, et la fraction ne change pas. Deux tiers égalent huit douzièmes.' },
      { m: F(2, 3) + ' ? ' + F(3, 4) + ' → ' + F(8, 12) + ' < ' + F(9, 12), t: 'Pour comparer des fractions de dénominateurs différents, ramenez-les au même dénominateur. Huit douzièmes est inférieur à neuf douzièmes, donc deux tiers est inférieur à trois quarts.' },
      { m: F(12, 18) + ' = ' + F('12 ÷ 6', '18 ÷ 6') + ' = <b class="ok">' + F(2, 3) + '</b>', t: 'Simplifier : divisez le numérateur et le dénominateur par le même nombre. Douze et dix-huit sont tous deux divisibles par six, ce qui donne deux tiers.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var same = Math.random() < 0.5, d = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), n1, n2;
        do { n1 = R(1, d - 1); } while (gcd(n1, d) !== 1);
        if (same) { if (d < 5) d = pick([5, 7, 8, 9, 11]); do { n1 = R(1, d - 1); n2 = R(1, d - 1); } while (n2 === n1 || gcd(n1, d) !== 1 || gcd(n2, d) !== 1); var big = Math.max(n1, n2);
          return { ex: he('Quelle fraction est la plus grande ?') + '<br>' + F(n1, d) + ' , ' + F(n2, d), steps: [
            { show: F(n1, d) + ' ? ' + F(n2, d), q: 'Même dénominateur. Écrivez la fraction la plus grande (par exemple 3/5) :', a: big / d, fr: [big, d], hint: 'Quand les dénominateurs sont égaux, la plus grande est celle dont le numérateur est le plus grand.' }], fin: F(big, d) }; }
        var n = R(1, 5), a, b; do { a = R(n + 1, 9); b = R(n + 1, 12); } while (b === a || gcd(n, a) !== 1 || gcd(n, b) !== 1); var small = Math.min(a, b);
        return { ex: he('Quelle fraction est la plus grande ?') + '<br>' + F(n, a) + ' , ' + F(n, b), steps: [
          { show: F(n, a) + ' ? ' + F(n, b), q: 'Même numérateur. Écrivez la fraction la plus grande :', a: n / small, fr: [n, small], hint: 'Quand les numérateurs sont égaux, la plus grande est celle dont le dénominateur est le plus petit (parts plus grandes).' }], fin: F(n, small) };
      }
      if (lv === 2) {
        var d1, d2, a1, a2, L, e1, e2;
        do { d1 = R(2, 8); do { d2 = R(2, 9); } while (d2 === d1); a1 = R(1, d1 - 1); a2 = R(1, d2 - 1); L = lcm(d1, d2); e1 = a1 * L / d1; e2 = a2 * L / d2; } while (e1 === e2 || gcd(a1, d1) !== 1 || gcd(a2, d2) !== 1);
        var g1 = e1 > e2;
        return { ex: he('Quelle fraction est la plus grande ?') + '<br>' + F(a1, d1) + ' , ' + F(a2, d2), steps: [
          { show: F(a1, d1) + ' , ' + F(a2, d2), q: 'Quel est le plus petit dénominateur commun de ' + d1 + ' et ' + d2 + '?', a: L, hint: 'Le plus petit nombre divisible à la fois par ' + d1 + ' et par ' + d2 + '.' },
          { show: F(a1, d1) + ' = ' + F(M('?'), L), q: 'Élargissez ' + a1 + '/' + d1 + ' : quel est le nouveau numérateur ?', a: e1, hint: 'Multipliez par ' + (L / d1) + ' (car ' + d1 + ' × ' + (L / d1) + ' = ' + L + ').' },
          { show: F(a2, d2) + ' = ' + F(M('?'), L), q: 'Élargissez ' + a2 + '/' + d2 + ' : quel est le nouveau numérateur ?', a: e2, hint: 'Multipliez par ' + (L / d2) + '.' },
          { show: F(e1, L) + ' ' + (g1 ? '>' : '<') + ' ' + F(e2, L), q: 'Écrivez la fraction la plus grande, telle qu\'elle apparaît dans la question :', a: g1 ? a1 / d1 : a2 / d2, fr: g1 ? [a1, d1] : [a2, d2], hint: 'Maintenant les dénominateurs sont égaux : la plus grande est celle dont le numérateur est le plus grand.' }], fin: F(g1 ? a1 : a2, g1 ? d1 : d2) };
      }
      var g = R(2, 9), p = R(1, 7), q; do { q = R(p + 1, 11); } while (gcd(p, q) !== 1);
      return { ex: he('Simplifiez au maximum :') + ' ' + F(p * g, q * g), steps: [
        { show: F(p * g, q * g), q: 'Quel est le plus grand nombre qui divise à la fois ' + p * g + ' et ' + q * g + '?', a: g, hint: 'Cherchez un facteur commun. Vous pouvez aussi simplifier par étapes.' },
        { show: F(p * g + ' ÷ ' + g, q * g + ' ÷ ' + g), q: 'La fraction simplifiée :', a: p / q, fr: [p, q], hint: p * g + ' ÷ ' + g + ' = ' + p + ', ' + q * g + ' ÷ ' + g + ' = ' + q }], fin: F(p, q) };
    } });

  // ---------- שכיחות ושכיחות יחסית ----------
  T.push({ id: 'shchiut', em: '📋', name: 'Fréquence, fréquence relative et mode', grade: 'Niveaux 7–8', q: ['35172'],
    lesson: [
      { m: '2, 3, 2, 1, 2, 3', t: 'La fréquence est le nombre de fois où une valeur apparaît dans les données. Ici, le nombre deux apparaît trois fois, donc sa fréquence est trois.' },
      { m: tblRow(he('Valeur'), [1, 2, 3], he('Fréquence'), [1, 3, 2]), t: 'Disposez les données dans un tableau de fréquences : pour chaque valeur, indiquez combien de fois elle est apparue. La somme des fréquences est le nombre total de données, six.' },
      { m: he('Mode') + ' = 2', t: 'Le mode est la valeur qui apparaît le plus souvent. Ici, le mode est deux.' },
      { m: F(3, 6) + ' = ' + M('0.5') + ' = 50%', t: 'La fréquence relative est la part que représente une valeur dans l\'ensemble des données : la fréquence divisée par le nombre de données. Trois sur six, soit un demi, cinquante pour cent.' },
      { m: '50% + 33⅓% + 16⅔% = 100%', t: 'La somme de toutes les fréquences relatives vaut toujours un, soit cent pour cent.' }
    ],
    gen: function (lv) {
      var vals = lv === 1 ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], fr = vals.map(function () { return R(1, 7); }), i, mx = Math.max.apply(null, fr);
      while (fr.filter(function (f) { return f === mx; }).length > 1) { fr[fr.indexOf(mx)]++; mx = Math.max.apply(null, fr); }
      var n = fr.reduce(function (s, f) { return s + f; }, 0), k = R(0, vals.length - 1);
      if (lv === 1) {
        var data = []; vals.forEach(function (v, j) { for (i = 0; i < fr[j]; i++) data.push(v); });
        for (i = data.length - 1; i > 0; i--) { var j2 = R(0, i), t2 = data[i]; data[i] = data[j2]; data[j2] = t2; }
        return { ex: he('Nombre de frères et sœurs des élèves du groupe :') + '<br>' + data.join(', '), steps: [
          { show: data.join(', '), q: 'Quelle est la fréquence de la valeur ' + vals[k] + ' ? (Combien de fois elle apparaît)', a: fr[k], hint: 'Comptez chaque fois que vous voyez ' + vals[k] + '.' },
          { show: he('Combien de données ?'), q: 'Combien de données y a-t-il au total ?', a: n, hint: 'Comptez tous les nombres de la liste.' },
          { show: he('Mode = ?'), q: 'Quel est le mode (la valeur qui apparaît le plus souvent) ?', a: vals[fr.indexOf(mx)], hint: 'Vérifiez quelle valeur apparaît le plus souvent.' }], fin: he('Mode ' + vals[fr.indexOf(mx)]) };
      }
      var T5 = tblRow(he('Sion'), vals.map(function (v) { return v + 1; }), he('Fréquence'), fr);
      if (lv === 2) {
        return { ex: he('Résultats du sondage (de 1 à 5) :') + '<br>' + T5, steps: [
          { show: fr.join(' + '), q: 'Combien de personnes ont participé au sondage ? (La somme des fréquences)', a: n, hint: 'Additionnez toutes les fréquences.' },
          { show: F(fr[k], n), q: 'Quelle est la fréquence relative de la note ' + (vals[k] + 1) + ' ? (Sous forme de fraction)', a: fr[k] / n, fr: [fr[k] / gcd(fr[k], n), n / gcd(fr[k], n)], hint: 'La fréquence de ' + (vals[k] + 1) + ' divisée par ' + n + '.' },
          { show: he('Mode = ?'), q: 'Quelle est la note la plus fréquente ?', a: vals[fr.indexOf(mx)] + 1, hint: 'La note ayant la fréquence la plus élevée.' }], fin: he('Mode ' + (vals[fr.indexOf(mx)] + 1)) };
      }
      var tot = pick([20, 25, 40, 50]), cnt = [], rem = tot, len = vals.length;
      for (i = 0; i < len - 1; i++) { var mxc = Math.max(1, Math.min(rem - (len - 1 - i), Math.floor(2 * rem / (len - i)) - 1)); cnt.push(R(1, mxc)); rem -= cnt[i]; }
      cnt.push(rem);
      var pc = cnt.map(function (c) { return c * 100 / tot; });
      var miss = R(0, vals.length - 1), shown = pc.map(function (v, j) { return j === miss ? '?' : Math.round(v * 100) / 100 + '%'; });
      return { ex: he('Dans une classe de ' + tot + ' élèves. Fréquence relative du nombre de livres qu\'ils ont lus :') + '<br>' + tblRow(he('Livres'), vals, he('Fréquence relative'), shown), steps: [
        { show: '100% − ' + pc.filter(function (v, j) { return j !== miss; }).map(function (v) { return Math.round(v * 100) / 100 + '%'; }).join(' − '), q: 'Quel pourcentage manque dans le tableau ? (Sans le signe %)', a: Math.round(pc[miss] * 100) / 100, hint: 'La somme de toutes les fréquences relatives est de 100 %.' },
        { show: tot + ' · ' + Math.round(pc[miss] * 100) / 100 + '%', q: 'Combien d\'élèves ont lu ' + vals[miss] + ' livres ?', a: Math.round(tot * pc[miss] / 100), hint: 'Le pourcentage des ' + tot + ' élèves.' }], fin: Math.round(pc[miss] * 100) / 100 + '% · ' + Math.round(tot * pc[miss] / 100) };
    } });

  // ---------- קריאת גרפים ומבוא לפונקציות ----------
  T.push({ id: 'grafim', em: '🧭', name: 'Lecture de tableaux et de graphiques, introduction aux fonctions', grade: 'Niveaux 8 à 9', q: ['35172'],
    lesson: [
      { m: tblRow(he('km'), [0, 1, 2, 3], he('Prix ₪'), [12, 15, 18, 21]), t: 'Une fonction est une règle qui associe à chaque valeur exactement une valeur. Ici, chaque distance de trajet en taxi a un prix.' },
      { m: '15 − 12 = 18 − 15 = ' + M('3'), t: 'À chaque kilomètre, le prix augmente de trois shekels. C\'est le taux, et il est constant. Lorsque le taux est constant, le graphique est une droite.' },
      { m: 'y = 12 + 3x', t: 'Vous pouvez écrire la règle : partez de douze, le prix de prise en charge, et ajoutez trois par kilomètre.' },
      { m: 'x = 10 → y = 12 + 30 = <b class="ok">42</b>', t: 'Et grâce à la règle, vous pouvez répondre aux questions : une course de dix kilomètres coûte quarante-deux shekels.' },
      { m: '↗ ' + he('monte') + ' · ↘ ' + he('Décroissante'), t: 'Sur un graphique, vous pouvez aussi lire quand la fonction croît et quand elle décroît, ainsi que la valeur maximale ou minimale.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var open = pick([8, 10, 12, 15]), per = R(2, 6), km = R(4, 15), target = R(5, 20);
        return { ex: he('En taxi, vous payez ' + open + ' ₪ de prise en charge, plus ' + per + ' ₪ par km.'), steps: [
          { show: open + ' + ' + per + ' · ' + km, q: 'Combien coûte une course de ' + km + ' km ?', a: open + per * km, hint: 'D\'abord ' + per + ' × ' + km + ', puis ajoutez ' + open + '.' },
          { show: open + ' + ' + per + 'x = ' + (open + per * target), q: 'Une course a coûté ' + (open + per * target) + ' ₪. Combien de km la course a-t-elle fait ?', a: target, hint: 'Soustrayez le prix de prise en charge, puis divisez par ' + per + '.' }], fin: open + per * km + ' ₪ · ' + target + he(' km') };
      }
      if (lv === 2) {
        var b = R(-5, 10), m = nz(-4, 5), xs = [0, 1, 2, 3, 4], ys = xs.map(function (x) { return m * x + b; }), X = R(6, 12);
        return { ex: he('Tableau de valeurs d\'une fonction linéaire :') + '<br>' + tblRow('x', xs, 'y', ys.map(num)), steps: [
          { show: num(ys[1]) + ' − ' + p(ys[0]), q: 'De combien y change-t-il lorsque x augmente de 1 ? (Le taux)', a: m, hint: 'Soustrayez deux valeurs de y consécutives.' },
          { show: 'x = 0 → y = ?', q: 'Quelle est la valeur de y lorsque x = 0 ?', a: b, hint: 'Lisez-la dans le tableau.' },
          { show: 'y = ' + lin(m, b) + ' , x = ' + X, q: 'Que vaut y lorsque x = ' + X + '?', a: m * X + b, hint: num(m) + ' × ' + X + ' + ' + p(b) }], fin: 'y = ' + lin(m, b) };
      }
      var hrs = [6, 8, 10, 12, 14, 16, 18], peak = R(2, 4), base = R(8, 16), up = R(2, 4), dn = R(1, 3), tmp = hrs.map(function (h, j) { return j <= peak ? base + j * up : base + peak * up - (j - peak) * dn; });
      var mxv = Math.max.apply(null, tmp), at = hrs[tmp.indexOf(mxv)], j1 = R(0, 2);
      return { ex: he('Température (degrés) au cours de la journée :') + '<br>' + tblRow(he('Heure'), hrs, he('°C'), tmp), steps: [
        { show: he('Maximum = ?'), q: 'Quelle est la température la plus élevée ?', a: mxv, hint: 'Cherchez le plus grand nombre sur la ligne du bas.' },
        { show: he('À quelle heure = ?'), q: 'À quelle heure a-t-elle été mesurée ?', a: at, hint: 'L\'heure correspondant à la valeur la plus élevée. La fonction croît jusqu\'à elle, puis décroît après.' },
        { show: tmp[j1 + 1] + ' − ' + tmp[j1], q: 'De combien de degrés la température a-t-elle augmenté entre ' + hrs[j1] + ' h00 et ' + hrs[j1 + 1] + ':00?', a: tmp[j1 + 1] - tmp[j1], hint: 'Soustrayez la valeur antérieure de la valeur postérieure.' }], fin: he('Maximum ' + mxv + '° à ' + at + ':00') };
    } });

  // ---------- חפיפת משולשים ומשולש שווה שוקיים ----------
  T.push({ id: 'hafifa', em: '🔺', name: 'Triangles isométriques et triangle isocèle', grade: 'Niveaux 8 à 9',
    lesson: [
      { m: 'ΔABC ≅ ΔDEF', t: 'Deux triangles sont isométriques si l\'un peut être posé exactement sur l\'autre. Alors tous les côtés et angles correspondants sont égaux.' },
      { m: 'A ↔ D , B ↔ E , C ↔ F', t: 'L\'ordre des lettres compte : A correspond à D, B à E et C à F. Ainsi le côté AB est égal au côté DE, et l\'angle B est égal à l\'angle E.' },
      { m: he('CAC · ACA · CCC'), t: 'Les théorèmes d\'isométrie : deux côtés et l\'angle compris entre eux, un côté et les deux angles qui lui sont adjacents, ou trois côtés. L\'un quelconque d\'entre eux suffit pour montrer que les triangles sont isométriques.' },
      { m: SV_ISO, t: 'Un triangle isocèle a deux côtés égaux, les côtés égaux. Les angles à la base sont égaux entre eux.' },
      { m: '180° − 2 · 50° = <b class="ok">80°</b>', t: 'Si un angle à la base vaut cinquante, l\'autre vaut aussi cinquante, et l\'angle au sommet vaut cent quatre-vingts moins cent, soit quatre-vingts.' },
      { m: he('Bissectrice de l\'angle au sommet = hauteur = médiane'), t: 'Une propriété de plus : dans un triangle isocèle, la bissectrice de l\'angle au sommet est aussi la hauteur issue du sommet et la médiane relative à la base. Elle partage la base en deux moitiés.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ab = R(4, 15), bc = R(4, 15), aB = R(4, 12) * 5, aC = R(3, 10) * 5;
        if (aB + aC > 160) aC = 160 - aB;
        return { ex: 'ΔABC ≅ ΔDEF<br>AB = ' + ab + ' , BC = ' + bc + ' , ∢B = ' + aB + '° , ∢C = ' + aC + '°', steps: [
          { show: 'DE = ?', q: 'Quel côté correspond à DE ? Quelle est sa longueur ?', a: ab, hint: 'D correspond à A et E à B, donc DE = AB.' },
          { show: '∢E = ?', q: 'Quelle est la mesure de l\'angle E ?', a: aB, hint: 'E correspond à B.' },
          { show: '∢D = 180° − ' + aB + '° − ' + aC + '°', q: 'Quelle est la mesure de l\'angle D ?', a: 180 - aB - aC, hint: '∢D = ∢A, et les angles d\'un triangle totalisent 180°.' }], fin: 'DE = ' + ab + ' · ∢E = ' + deg(aB) + ' · ∢D = ' + deg(180 - aB - aC) };
      }
      if (lv === 2) {
        var top = R(4, 32) * 5, base2 = R(3, 10) * 2;
        if (top % 2) top += 5;
        var bA = (180 - top) / 2;
        return { ex: he('Dans un triangle isocèle, l\'angle au sommet vaut ' + top + '°, et la base mesure ' + base2 + ' cm. Une hauteur est tracée sur la base.'), steps: [
          { show: '180° − ' + top + '°', q: 'Somme des deux angles à la base :', a: 180 - top, hint: '180 moins l\'angle au sommet.' },
          { show: F((180 - top) + '°', 2), q: 'Chaque angle à la base :', a: bA, hint: 'Les angles à la base sont égaux, donc divisez par 2.' },
          { show: F(base2, 2), q: 'La hauteur issue du sommet est aussi une médiane. En quels segments partage-t-elle la base ? (longueur de chaque segment)', a: base2 / 2, hint: 'Une médiane coupe la base en deux parties égales.' }], fin: deg(bA) + ' · ' + base2 / 2 };
      }
      var a1 = R(2, 4), a2 = a1 + R(1, 3), x = R(8, 20), b1 = R(1, 6) * 5, b2 = a1 * x + b1 - a2 * x, ang = a1 * x + b1;
      if (ang >= 90 || ang <= 0) { a1 = 2; a2 = 3; x = 15; b1 = 10; b2 = -5; ang = 40; }
      return { ex: he('Dans un triangle isocèle, les angles à la base sont') + '<br>' + lin(a1, b1) + ' , ' + lin(a2, b2) + '<br>' + he('Trouvez x et l\'angle au sommet.'), steps: [
        { show: lin(a1, b1) + ' = ' + lin(a2, b2), q: 'Les angles à la base sont égaux. Réorganisez les termes : x = ?', a: x, hint: '(' + a2 + ' − ' + a1 + ')x = ' + num(b1) + ' − ' + p(b2) },
        { show: a1 + '·' + x + ' + ' + b1, q: 'Mesure de chaque angle à la base :', a: ang, hint: 'Remplacez x.' },
        { show: '180° − 2 · ' + ang + '°', q: 'Angle au sommet :', a: 180 - 2 * ang, hint: '180 moins les deux angles à la base.' }], fin: 'x = ' + x + ' · ' + deg(180 - 2 * ang) };
    } });

  // ---------- פירוק בהוצאת גורם משותף ----------
  T.push({ id: 'gorem-meshutaf', em: '🧲', name: 'Factorisation : mise en facteur commun', grade: 'Troisième',
    lesson: [
      { m: '6x + 9', t: 'Factoriser est l\'inverse de développer : on écrit l\'expression sous forme de produit.' },
      { m: '6x = ' + M('3') + ' · 2x , 9 = ' + M('3') + ' · 3', t: 'Cherchez ce que tous les termes ont en commun. Six x et neuf sont tous deux divisibles par trois.' },
      { m: '6x + 9 = <b class="ok">3(2x + 3)</b>', t: 'Sortez le trois en facteur, et à l\'intérieur des parenthèses écrivez ce qui reste de chaque terme.' },
      { m: '4x² − 10x = <b class="ok">2x(2x − 5)</b>', t: 'x peut aussi être un facteur commun : quatre x au carré et dix x partagent un deux et un x.' },
      { m: 'x² − 5x = 0 → x(x − 5) = 0', t: 'Cela aide aussi à résoudre des équations : un produit est nul seulement si l\'un des facteurs est nul.' },
      { m: 'x = 0 ' + he('ou') + ' x = <b class="ok">5</b>', t: 'Donc x égale zéro, ou x moins cinq égale zéro, c\'est-à-dire x égale cinq.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var g = R(2, 9), a, b;
        do { a = R(1, 9); b = nz(-9, 9); } while (gcd(a, b) !== 1);
        return { ex: lin(g * a, g * b) + ' = ?(' + lin(a, b).replace(/\d+/g, '?') + ')', steps: [
          { show: g * a + 'x , ' + num(g * b), q: 'Quel est le plus grand commun diviseur de ' + g * a + ' et ' + abs(g * b) + '?', a: g, hint: 'Le plus grand nombre qui divise les deux.' },
          { show: g * a + 'x ÷ ' + g, q: 'Quel est le coefficient de x à l\'intérieur des parenthèses ?', a: a, hint: g * a + ' ÷ ' + g },
          { show: num(g * b) + ' ÷ ' + g, q: 'Et quel est le nombre à l\'intérieur des parenthèses (avec son signe) ?', a: b, hint: num(g * b) + ' ÷ ' + g }], fin: g + '(' + lin(a, b) + ')' };
      }
      if (lv === 2) {
        var h = R(2, 6), c, d;
        do { c = R(1, 7); d = nz(-9, 9); } while (gcd(c, d) !== 1);
        return { ex: (h * c === 1 ? '' : h * c) + 'x²' + sg(h * d).replace(/(\d+)$/, '$1x') + ' = ?x(?x ± ?)', steps: [
          { show: h * c + 'x² , ' + num(h * d) + 'x', q: 'Le facteur commun est un nombre multiplié par x. Quel est ce nombre ?', a: h, hint: 'Le plus grand commun diviseur de ' + h * c + ' et ' + abs(h * d) + '. Et x est aussi commun aux deux termes.' },
          { show: h * c + 'x² ÷ ' + h + 'x', q: 'Quel est le coefficient de x à l\'intérieur des parenthèses ?', a: c, hint: h * c + ' ÷ ' + h + ', et x² ÷ x = x.' },
          { show: num(h * d) + 'x ÷ ' + h + 'x', q: 'Et quel est le nombre à l\'intérieur des parenthèses (avec son signe) ?', a: d, hint: num(h * d) + ' ÷ ' + h }], fin: h + 'x(' + lin(c, d) + ')' };
      }
      var k = R(1, 4), r = nz(-9, 9);
      return { ex: (k === 1 ? '' : k) + 'x²' + sg(-k * r).replace(/(\d+)$/, '$1x') + ' = 0', steps: [
        { show: (k === 1 ? '' : k) + 'x(x' + sg(-r) + ') = 0', q: 'Mettez ' + (k === 1 ? '' : k) + 'x en facteur commun. Quelle est la première solution (lorsque x lui-même est nul) ?', a: 0, hint: 'Un produit est nul si l\'un des facteurs est nul.' },
        { show: 'x' + sg(-r) + ' = 0', q: 'Et la seconde solution : x = ?', a: r, hint: 'Qu\'est-ce qui rend les parenthèses égales à zéro ?' }], fin: 'x = 0 , x = ' + num(r) };
    } });

  // ---------- סבב 11: נושאים מתוכנית הבגרות החדשה (תשפ"ז) ----------
  function sq(n) { return n * n; }
  function comb(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  // ---------- פעולות על פונקציות ----------
  T.push({ id: 'peulot', em: '↔️', name: 'Transformations de fonctions : translations, symétries et valeur absolue', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'Partez d\'une fonction familière, comme x au carré. Son sommet est à l\'origine, au point zéro zéro.' },
      { m: 'f(x) + ' + M('3'), t: 'Ajouter un nombre à l\'extérieur de la fonction déplace le graphe vers le haut. Plus trois : trois crans vers le haut. Moins : vers le bas.' },
      { m: 'f(x − ' + M('2') + ')', t: 'Une translation vers la droite ou vers la gauche s\'écrit à l\'intérieur des parenthèses, et agit dans le sens opposé : x moins deux le déplace de deux vers la droite, et x plus deux le déplace vers la gauche.' },
      { m: '−f(x)', t: 'Un signe moins devant la fonction réfléchit le graphe par rapport à l\'axe des x : tout ce qui était au-dessus passe en dessous.' },
      { m: '2 · f(x)', t: 'Multiplier par un nombre étire le graphe verticalement : chaque valeur de y est multipliée par deux.' },
      { m: '|x − 3| = 5 → x = 8 ' + he('ou') + ' x = −2', t: 'La valeur absolue est la distance à zéro. La valeur absolue de x moins trois égale cinq signifie que x est à cinq crans de trois, vers la droite ou vers la gauche.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var h0 = nz(-4, 4), k0 = nz(-5, 5), a = nz(-4, 4), b = nz(-5, 5);
        return { ex: he('Pour la fonction') + ' f ' + he('Sommet') + ' (' + num(h0) + ', ' + num(k0) + ').<br>g(x) = f(x' + sg(-a) + ')' + sg(b) + '<br>' + he('Quel est le sommet de g ?'), steps: [
          { show: 'x: ' + num(h0) + ' + ' + p(a), q: 'Translation horizontale : f(x' + sg(-a) + ') translate ' + (a > 0 ? 'Yamina' : 'À gauche') + ' en ' + abs(a) + '. Quel est le x du nouveau sommet ?', a: h0 + a, hint: 'À l\'intérieur des parenthèses, le sens est opposé au signe : x − a signifie a unités vers la droite.' },
          { show: 'y: ' + num(k0) + ' + ' + p(b), q: 'Translation verticale de ' + num(b) + '. Quel est le y du nouveau sommet ?', a: k0 + b, hint: 'À l\'extérieur des parenthèses : plus signifie vers le haut, moins vers le bas.' }], fin: '(' + num(h0 + a) + ', ' + num(k0 + b) + ')' };
      }
      if (lv === 2) {
        var c = R(1, 4), d = nz(-5, 5), m = pick([2, 3, -1, -2]), x0 = nz(-4, 5), inner = x0 - c, f0 = inner * inner;
        return { ex: 'f(x) = x²<br>g(x) = ' + (m === -1 ? '−' : m) + 'f(x − ' + c + ')' + sg(d) + '<br>' + he('Élément') + ' g(' + num(x0) + ')?', steps: [
          { show: 'f(' + num(x0) + ' − ' + c + ') = f(' + num(inner) + ')', q: 'D\'abord, la valeur de ce qui est dans f : ' + num(x0) + ' − ' + c + ' = ?, puis élevez-la au carré. f(' + num(inner) + ') = ?', a: f0, hint: p(inner) + '² = ' + f0 },
          { show: p(m) + ' · ' + f0, q: 'Multipliez par ' + num(m) + (m < 0 ? ' (symétrie par rapport à l\'axe des x)' : ' (étirement)') + ':', a: m * f0, hint: num(m) + ' × ' + f0 },
          { show: num(m * f0) + sg(d), q: 'Puis ajoutez ' + num(d) + '. g(' + num(x0) + ') = ?', a: m * f0 + d, hint: 'Translation verticale.' }], fin: 'g(' + num(x0) + ') = ' + num(m * f0 + d) };
      }
      var cc = nz(-6, 6), r = R(1, 9);
      return { ex: '|x' + sg(-cc) + '| = ' + r, steps: [
        { show: 'x' + sg(-cc) + ' = ' + r, q: 'Première possibilité : l\'expression à l\'intérieur de la valeur absolue égale ' + r + '. x = ?', a: cc + r, hint: 'Passe ' + num(-cc) + ' de l\'autre côté.' },
        { show: 'x' + sg(-cc) + ' = −' + r, q: 'Seconde possibilité : l\'expression à l\'intérieur égale −' + r + '. x = ?', a: cc - r, hint: 'La valeur absolue est une distance : ' + r + ' crans à partir de ' + num(cc) + ' dans chaque sens.' }], fin: 'x = ' + num(cc + r) + ' , x = ' + num(cc - r) };
    } });

  // ---------- רגרסיה לינארית ----------
  T.push({ id: 'regresia', em: '📍', name: 'Droite de régression et corrélation', grade: '', bg: 1, q: ['35471'],
    lesson: [
      { m: he('Nuage de points'), t: 'Pour étudier la relation entre deux variables, comme les heures d\'étude et la note, placez un point pour chaque élève. C\'est un nuage de points.' },
      { m: 'r = 0.9 · r = −0.7 · r ≈ 0', t: 'Le coefficient de corrélation r varie de moins un à un. Proche de un : forte relation positive. Proche de moins un : forte relation négative. Proche de zéro : presque aucune relation linéaire.' },
      { m: 'ŷ = ax + b', t: 'La droite de régression est la droite qui s\'ajuste le mieux aux points. Elle sert à prédire une valeur de y à partir de x.' },
      { m: '(x̄ , ȳ)', t: 'La droite de régression passe toujours par le point moyen : la moyenne de x et la moyenne de y.' },
      { m: 'ŷ = 5x + 50 → x = 6 → <b class="ok">80</b>', t: 'Par exemple, si la droite est cinq x plus cinquante, un élève ayant étudié six heures devrait obtenir quatre-vingts. La pente, cinq, signifie que chaque heure d\'étude ajoute en moyenne cinq points.' }
    ],
    gen: function (lv) {
      var a = pick([2, 3, 4, 5, 6, -2, -3]), b = R(20, 60);
      if (lv === 1) {
        var x = R(2, 10);
        return { ex: he('Droite de régression de la note (y) en fonction des heures d\'étude (x) :') + '<br>ŷ = ' + lin(a, b) + '<br>' + he('Quelle est la note attendue d\'un élève ayant étudié ' + x + ' heures ?'), steps: [
          { show: num(a) + ' · ' + x + ' + ' + b, q: 'Remplacez x par ' + x + ':', a: a * x + b, hint: 'Multipliez par la pente et ajoutez b.' },
          { show: 'a = ' + num(a), q: 'De combien de points la note attendue change-t-elle pour chaque heure d\'étude supplémentaire ?', a: a, hint: 'C\'est la pente de la droite.' }], fin: 'ŷ = ' + (a * x + b) };
      }
      var xs = [], i, n = pick([4, 5]); for (i = 0; i < n; i++) xs.push(R(1, 9));
      var mx = xs.reduce(function (s, v) { return s + v; }, 0); while (mx % n) { xs[0]++; mx++; }
      var xbar = mx / n, ybar = a * xbar + b;
      if (lv === 2) return { ex: he('La moyenne de x est ' + xbar + ' et la moyenne de y est ' + ybar + '. La pente de la droite de régression est ' + num(a) + '. Quelle est l\'équation de la droite ?'), steps: [
        { show: ybar + ' = ' + num(a) + ' · ' + xbar + ' + b', q: 'La droite passe par (x̄, ȳ). Remplacez : b = ?', a: b, hint: ybar + ' − ' + p(a * xbar) },
        { show: 'ŷ = ' + lin(a, b) + ' , x = ' + (xbar + 2), q: 'Quelle est la valeur attendue de y lorsque x = ' + (xbar + 2) + '?', a: a * (xbar + 2) + b, hint: 'Remplacez dans l\'équation.' }], fin: 'ŷ = ' + lin(a, b) };
      var xr = R(2, 9), err = nz(-8, 8), real = a * xr + b + err;
      return { ex: he('Droite de régression :') + ' ŷ = ' + lin(a, b) + '<br>' + he('Pour un élève avec x = ' + xr + ' la note réelle est ' + real + '. Quelles sont la prédiction et le résidu (réel moins prédit) ?'), steps: [
        { show: num(a) + ' · ' + xr + ' + ' + b, q: 'Prédiction ŷ :', a: a * xr + b, hint: 'Remplacez x.' },
        { show: real + ' − ' + (a * xr + b), q: 'Résidu : la note réelle moins la prédiction.', a: err, hint: 'Résidu positif : l\'élève a obtenu une note supérieure à celle attendue.' }], fin: he('Prédiction ' + (a * xr + b) + ' · Résidu ' + num(err)) };
    } });

  // ---------- פונקציות טריגונומטריות ומעגל היחידה ----------
  var TRV = { 0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 45: [Math.SQRT1_2, Math.SQRT1_2], 60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0] };
  T.push({ id: 'trig-yechida', em: '🔄', name: 'Cercle trigonométrique, identités et équations trigonométriques', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(cos α , sin α)', t: 'Sur le cercle trigonométrique, de rayon un, chaque angle détermine un point du cercle. Son abscisse est le cosinus de l\'angle, et son ordonnée est le sinus.' },
      { m: 'sin 30° = 0.5 · cos 60° = 0.5', t: 'Valeurs remarquables à retenir : sinus de trente est un demi, cosinus de soixante est un demi, et sinus de quatre-vingt-dix est un.' },
      { m: 'sin²α + cos²α = 1', t: 'L\'identité de base : sinus carré plus cosinus carré égale un, pour tout angle. C\'est le théorème de Pythagore sur le cercle trigonométrique.' },
      { m: 'sin(180° − α) = sin α', t: 'Un angle et son supplémentaire (par rapport à cent quatre-vingts) ont le même sinus. Ainsi, l\'équation sinus x égale un demi a deux solutions par période : trente et cent cinquante.' },
      { m: 'sin(kx) → T = ' + F('360°', 'k'), t: 'Et la période : la fonction sinus de k x se répète tous les trois cent soixante divisés par k degrés.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), s = pr[0] / pr[2], c = pr[1] / pr[2];
        return { ex: he('L\'angle α est aigu, et ') + 'sin α = ' + pr[0] + '/' + pr[2] + '. ' + he('Trouvez') + ' cos α ' + he('et') + ' tan α.', steps: [
          { show: 'cos²α = 1 − (' + pr[0] + '/' + pr[2] + ')²', q: 'cos²α = ? (fraction)', a: 1 - s * s, fr: [pr[1] * pr[1], pr[2] * pr[2]], hint: '1 − ' + pr[0] * pr[0] + '/' + pr[2] * pr[2] },
          { show: 'cos α = √(' + pr[1] * pr[1] + '/' + pr[2] * pr[2] + ')', q: 'cos α = ? (angle aigu : positif)', a: c, fr: [pr[1], pr[2]], hint: 'Prenez la racine carrée du numérateur et du dénominateur.' },
          { show: 'tan α = ' + F('sin α', 'cos α'), q: 'tan α = ?', a: pr[0] / pr[1], fr: [pr[0], pr[1]], hint: pr[0] + '/' + pr[2] + ' ÷ ' + pr[1] + '/' + pr[2] }], fin: 'cos α = ' + pr[1] + '/' + pr[2] + ' · tan α = ' + pr[0] + '/' + pr[1] };
      }
      if (lv === 2) {
        var base = pick([30, 45, 60]), useSin = Math.random() < 0.5, val = useSin ? TRV[base][0] : TRV[base][1], txt = { 30: '1/2', 45: '√2/2', 60: '√3/2' }[useSin ? base : 90 - base];
        var sols = useSin ? [base, 180 - base] : [base, 360 - base];
        return { ex: (useSin ? 'sin' : 'cos') + ' x = ' + txt + ' , 0° ≤ x < 360°', steps: [
          { show: (useSin ? 'sin' : 'cos') + ' x = ' + txt, q: 'La solution aiguë (dans le premier quadrant) : x = ?', a: base, hint: 'Rappelle-toi les valeurs particulières de 30°, 45° et 60°.' },
          { show: useSin ? 'x = 180° − ' + base + '°' : 'x = 360° − ' + base + '°', q: 'La deuxième solution dans la période : x = ?', a: sols[1], hint: useSin ? 'sin(180° − x) = sin x' : 'cos(360° − x) = cos x' }], fin: 'x = ' + sols[0] + '° , ' + sols[1] + '°' };
      }
      var k = pick([2, 3, 4, 6]), A = R(2, 5);
      return { ex: 'f(x) = ' + A + 'sin(' + k + 'x)', steps: [
        { show: 'T = ' + F('360°', k), q: 'Quelle est la période de f (en degrés) ?', a: 360 / k, hint: 'Divise 360 par le coefficient de x.' },
        { show: '−' + A + ' ≤ f(x) ≤ ' + A, q: 'Quelle est la valeur maximale de f ?', a: A, hint: 'Le sinus varie de −1 à 1, et il est multiplié par ' + A + '.' },
        { show: k + 'x = 90°', q: 'Pour quel x (le plus petit positif) le maximum est-il atteint ?', a: 90 / k, hint: 'sin vaut 1 lorsque l\'angle est de 90°.' }], fin: 'T = ' + 360 / k + '° · max = ' + A };
    } });

  // ---------- משפט תאלס וחוצה זווית ----------
  T.push({ id: 'thales', em: '📐', name: 'Théorème de Thalès et théorème de la bissectrice', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'DE ∥ BC → ' + F('AD', 'DB') + ' = ' + F('AE', 'EC'), t: 'Théorème de Thalès : une droite parallèle à un côté d\'un triangle coupe les deux autres côtés en segments proportionnels.' },
      { m: F(4, 6) + ' = ' + F(6, 'EC') + ' → EC = <b class="ok">9</b>', t: 'Par exemple, si AD vaut quatre, DB vaut six et AE vaut six, alors EC vaut neuf : le rapport de quatre à six est le même que celui de six à neuf.' },
      { m: F('AB', 'AC') + ' = ' + F('BD', 'DC'), t: 'Le théorème de la bissectrice : la bissectrice d\'un angle dans un triangle divise le côté opposé selon le rapport des deux côtés adjacents à cet angle.' },
      { m: 'AB = 6, AC = 9, BC = 10 → BD = 4', t: 'Si les côtés valent six et neuf, le rapport est deux sur trois. Un côté de dix est divisé en quatre et six.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ad = R(2, 6), db = R(2, 7), k = R(1, 3), ae = ad * k, ec = db * k;
        if (ae === ad && Math.random() < 0.5) { ae = ad * 2; ec = db * 2; }
        return { ex: he('Dans le triangle ABC, le segment DE est parallèle à BC (D sur AB, E sur AC).') + '<br>AD = ' + ad + ' , DB = ' + db + ' , AE = ' + ae + '<br>' + he('Quelle est la longueur de EC ?'), steps: [
          { show: F(ad, db) + ' = ' + F(ae, 'EC'), q: 'Par Thalès : EC = ?', a: ec, hint: 'Produit en croix : EC = ' + db + ' × ' + ae + ' ÷ ' + ad },
          { show: 'AC = ' + ae + ' + ' + ec, q: 'Et quelle est la longueur du côté entier AC ?', a: ae + ec, hint: 'AE plus EC.' }], fin: 'EC = ' + ec + ' · AC = ' + (ae + ec) };
      }
      if (lv === 2) {
        var m, n, tt, s;
        do { m = R(2, 6); n = R(2, 7); tt = R(2, 4); s = R(1, tt); } while (m === n || gcd(m, n) !== 1 || !((m + n) * s < (m + n) * tt && Math.abs(m - n) * tt < (m + n) * s));
        var AB = m * tt, AC = n * tt, BC = (m + n) * s, BD = m * s;
        return { ex: he('Dans le triangle ABC, AD est la bissectrice de l\'angle A (D sur BC).') + '<br>AB = ' + AB + ' , AC = ' + AC + ' , BC = ' + BC + '<br>' + he('Trouve BD et DC.'), steps: [
          { show: F(AB, AC) + ' = ' + F(m, n), q: 'Le rapport AB : AC sous forme irréductible est ' + m + ' : ' + n + '. En combien de parties égales BC est-il divisé ?', a: m + n, hint: m + ' + ' + n },
          { show: 'BD = ' + BC + ' · ' + F(m, m + n), q: 'BD = ?', a: BD, hint: 'BD vaut ' + m + ' parties sur ' + (m + n) + '.' },
          { show: 'DC = ' + BC + ' − ' + BD, q: 'DC = ?', a: BC - BD, hint: 'Ce qui reste de BC.' }], fin: 'BD = ' + BD + ' · DC = ' + (BC - BD) };
      }
      var c, b, e, x;
      do { c = R(2, 9); b = R(2, 9); e = R(1, 6); x = c * b / e; } while (!Number.isInteger(x) || x > 30);
      return { ex: he('DE ∥ BC dans le triangle ABC.') + '<br>AD = x , AB = x + ' + b + ' , AE = ' + c + ' , AC = ' + (c + e) + '<br>' + he('Trouve x.'), steps: [
        { show: F('x', 'x + ' + b) + ' = ' + F(c, c + e), q: 'Produit en croix : x · ' + (c + e) + ' = ' + c + '(x + ' + b + '). Après réduction des termes semblables, combien de x restent ?', a: e, hint: (c + e) + 'x − ' + c + 'x' },
        { show: e + 'x = ' + c * b, q: 'x = ?', a: x, hint: c * b + ' ÷ ' + e },
        { show: 'AB = ' + x + ' + ' + b, q: 'AB = ?', a: x + b, hint: 'Remplacez x.' }], fin: 'x = ' + x + ' · AB = ' + (x + b) };
    } });

  // ---------- חתכי חרוט ----------
  T.push({ id: 'chatchei-charut', em: '🥚', name: 'Parabole, ellipse et hyperbole comme lieux géométriques', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'y² = 2px', t: 'Une parabole est l\'ensemble des points dont la distance à un foyer est égale à leur distance à une droite, la directrice. Dans cette équation, le foyer est au point p sur deux, zéro.' },
      { m: he('Moked') + ' (' + F('p', 2) + ', 0) · ' + he('Directrice') + ' x = −' + F('p', 2), t: 'La directrice est la droite d\'équation x égale moins p sur deux. Un point de la parabole est exactement à x plus p sur deux du foyer.' },
      { m: F('x²', 'a²') + ' + ' + F('y²', 'b²') + ' = 1', t: 'Une ellipse est l\'ensemble des points dont la somme des distances à deux foyers est constante et égale à deux a.' },
      { m: 'c² = a² − b²', t: 'Dans une ellipse, les foyers sont en plus ou moins c sur l\'axe des x, et c au carré égale a au carré moins b au carré.' },
      { m: F('x²', 'a²') + ' − ' + F('y²', 'b²') + ' = 1 → c² = a² + b²', t: 'Dans une hyperbole, la différence des distances est constante, et c au carré égale a au carré plus b au carré.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var pp = R(1, 6) * 2, x0 = R(1, 9);
        return { ex: 'y² = ' + 2 * pp + 'x<br>' + he('Trouve le foyer, et la distance du point de la parabole où x = ' + x0 + ' au foyer.'), steps: [
          { show: '2p = ' + 2 * pp, q: 'p = ?', a: pp, hint: 'Compare avec y² = 2px.' },
          { show: he('Moked') + ' (' + F('p', 2) + ', 0)', q: 'Abscisse du foyer :', a: pp / 2, hint: 'p divisé par 2.' },
          { show: x0 + ' + ' + F(pp, 2), q: 'Distance au foyer (= distance à la directrice) :', a: x0 + pp / 2, hint: 'La distance à la directrice x = −' + pp / 2 + ' vaut x + ' + pp / 2 + '.' }], fin: he('Moked') + ' (' + pp / 2 + ', 0) · ' + (x0 + pp / 2) };
      }
      var tr = pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [10, 6, 8], [17, 15, 8]]);
      if (lv === 2) return { ex: F('x²', tr[0] * tr[0]) + ' + ' + F('y²', tr[1] * tr[1]) + ' = 1<br>' + he('Trouve les foyers et la somme des distances d\'un point de l\'ellipse aux foyers.'), steps: [
        { show: 'a = √' + tr[0] * tr[0] + ' , b = √' + tr[1] * tr[1], q: 'a = ?', a: tr[0], hint: 'Racine carrée du dénominateur sous x².' },
        { show: 'c² = ' + tr[0] * tr[0] + ' − ' + tr[1] * tr[1], q: 'c = ? (les foyers sont en (±c, 0))', a: tr[2], hint: 'c² = a² − b²' },
        { show: '2a', q: 'Somme des distances aux foyers :', a: 2 * tr[0], hint: 'Dans une ellipse, la somme vaut 2a.' }], fin: '(±' + tr[2] + ', 0) · 2a = ' + 2 * tr[0] };
      var hy = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return { ex: F('x²', hy[0] * hy[0]) + ' − ' + F('y²', hy[1] * hy[1]) + ' = 1<br>' + he('Trouve les foyers et la différence des distances aux foyers.'), steps: [
        { show: 'c² = ' + hy[0] * hy[0] + ' + ' + hy[1] * hy[1], q: 'Dans une hyperbole, c² = a² + b². c = ?', a: hy[2], hint: '√' + (hy[0] * hy[0] + hy[1] * hy[1]) },
        { show: '|d₁ − d₂| = 2a', q: 'Différence des distances (valeur absolue) :', a: 2 * hy[0], hint: 'Dans une hyperbole, la différence vaut 2a.' }], fin: '(±' + hy[2] + ', 0) · 2a = ' + 2 * hy[0] };
    } });

  // ---------- נוסחת ברנולי ----------
  T.push({ id: 'bernoulli', em: '🎯', name: 'Formule de Bernoulli : probabilité de succès dans des épreuves répétées', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: 'P(k) = ' + '<sub>n</sub>C<sub>k</sub> · p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'Lorsqu\'une même expérience est répétée n fois, et que la probabilité de succès à chaque fois est p, la formule de Bernoulli donne la probabilité d\'obtenir exactement k succès.' },
      { m: '<sub>5</sub>C<sub>2</sub> = 10', t: 'La première partie compte de combien de façons les succès peuvent se produire. Par exemple, deux succès sur cinq : dix possibilités.' },
      { m: 'p<sup>k</sup> · (1 − p)<sup>n − k</sup>', t: 'La seconde partie est la probabilité d\'un seul ordre : k succès et n moins k échecs.' },
      { m: '10 · 0.5² · 0.5³ = <b class="ok">0.3125</b>', t: 'Exemple : on lance une pièce cinq fois, la probabilité d\'obtenir exactement deux fois face est dix fois un demi à la puissance cinq, zéro virgule trois cent douze cinq.' }
    ],
    gen: function (lv) {
      var n, k, pp, C, P;
      do { n = lv === 1 ? R(3, 5) : R(4, 7); k = R(1, n - 1); pp = lv === 1 ? 0.5 : pick([0.2, 0.3, 0.4, 0.6, 0.25]); C = comb(n, k); P = C * Math.pow(pp, k) * Math.pow(1 - pp, n - k); } while (P < 0.01);
      var st = [
        { show: '<sub>' + n + '</sub>C<sub>' + k + '</sub>', q: 'De combien de façons peut-on obtenir ' + k + ' succès sur ' + n + '?', a: C, hint: n + '! ÷ (' + k + '! · ' + (n - k) + '!)' },
        { show: C + ' · ' + pp + '<sup>' + k + '</sup> · ' + r3(1 - pp) + '<sup>' + (n - k) + '</sup>', q: 'Probabilité (arrondie à 3 décimales) :', a: Math.round(P * 1000) / 1000, tol: 0.0011, hint: 'Utilise une calculatrice : ' + C + ' × ' + pp + '^' + k + ' × ' + r3(1 - pp) + '^' + (n - k) }];
      if (lv === 3) st.push({ show: '1 − ' + r3(Math.pow(1 - pp, n)), q: 'Et quelle est la probabilité d\'au moins un succès ? (3 chiffres)', a: Math.round((1 - Math.pow(1 - pp, n)) * 1000) / 1000, tol: 0.0011, hint: 'Le complémentaire de « aucun succès » : 1 − ' + r3(1 - pp) + '^' + n });
      return { ex: he(lv === 1 ? 'Une pièce est lancée ' + n + ' fois (succès = face). Quelle est la probabilité d\'obtenir face exactement ' + k + ' fois ?' : 'Une expérience est répétée ' + n + ' fois, et sa chance de succès est ' + pp + '. Quelle est la probabilité d\'obtenir exactement ' + k + ' succès ?'), steps: st, fin: 'P = ' + r3(P) };
    } });

  // ---------- תכנון לינארי ----------
  T.push({ id: 'tichnun-lineari', em: '🏭', name: 'Programmation linéaire : profit maximal', grade: '', bg: 1, q: ['35372'],
    lesson: [
      { m: 'x + y ≤ 10 · 2x + y ≤ 14', t: 'En programmation linéaire, il existe des contraintes, comme le nombre d\'heures de travail ou la quantité de matière disponible. Chaque contrainte est une inégalité.' },
      { m: he('Région admissible'), t: 'Tous les points qui satisfont toutes les contraintes forment une région du plan de coordonnées, un polygone.' },
      { m: 'P = 30x + 20y', t: 'Le profit est une expression linéaire, et l\'on cherche où il est le plus grand.' },
      { m: he('Vérification des sommets'), t: 'La règle : le profit maximal est toujours atteint en l\'un des sommets de la région. Calcule le profit à chaque sommet et choisis le plus grand.' },
      { m: '(4, 6) → 30·4 + 20·6 = <b class="ok">240</b>', t: 'Par exemple, au sommet quatre, six : trente fois quatre plus vingt fois six, deux cent quarante.' }
    ],
    gen: function (lv) {
      var x0 = R(2, 8), y0 = R(2, 8), a1 = 1, b1 = 1, a2 = R(2, 3), b2 = 1, c1 = x0 + y0, c2 = a2 * x0 + y0;
      var px = R(2, 9) * 10, py = R(1, 8) * 10, V = [[0, 0], [c2 / a2, 0], [x0, y0], [0, c1]];
      if (lv === 1) {
        var vx = [[0, c1], [x0, y0]], v1 = vx[0];
        return { ex: he('Profit :') + ' P = ' + px + 'x + ' + py + 'y<br>' + he('Sommets de la région :') + ' (0, ' + c1 + ') , (' + x0 + ', ' + y0 + ')', steps: [
          { show: px + '·0 + ' + py + '·' + c1, q: 'Profit au sommet (0, ' + c1 + '):', a: py * c1, hint: 'Remplace x et y.' },
          { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Profit au sommet (' + x0 + ', ' + y0 + '):', a: px * x0 + py * y0, hint: 'Remplace x et y.' },
          { show: 'max', q: 'Quel est le profit maximal des deux ?', a: Math.max(py * c1, px * x0 + py * y0), hint: 'Choisis le plus grand.' }], fin: 'P = ' + Math.max(py * c1, px * x0 + py * y0) };
      }
      var st = [
        { show: 'x + y = ' + c1 + ' , ' + a2 + 'x + y = ' + c2, q: 'Soustrais les équations. x = ?', a: x0, hint: '(' + a2 + 'x + y) − (x + y) = ' + c2 + ' − ' + c1 },
        { show: 'y = ' + c1 + ' − ' + x0, q: 'y = ?', a: y0, hint: 'Remplace x dans la première équation.' },
        { show: px + '·' + x0 + ' + ' + py + '·' + y0, q: 'Profit à ce sommet :', a: px * x0 + py * y0, hint: 'Remplace dans l\'expression du profit.' }];
      var vals = V.map(function (v) { return px * v[0] + py * v[1]; }), best = Math.max.apply(null, vals);
      if (lv === 3) st.push({ show: he('Sommets :') + ' (0,0) , (' + r2(c2 / a2) + ', 0) , (' + x0 + ', ' + y0 + ') , (0, ' + c1 + ')', q: 'Vérifie tous les sommets. Quel est le profit maximal ?', a: Math.round(best * 100) / 100, hint: 'Calcule P à chaque sommet et choisis le plus grand.' });
      return { ex: he('Contraintes :') + ' x + y ≤ ' + c1 + ' , ' + a2 + 'x + y ≤ ' + c2 + ' , x, y ≥ 0<br>' + he('Profit :') + ' P = ' + px + 'x + ' + py + 'y<br>' + he(lv === 2 ? 'Trouve le sommet où les deux contraintes se coupent, et le profit en ce point.' : 'Trouve le profit maximal.'), steps: st, fin: lv === 3 ? 'P max = ' + Math.round(best * 100) / 100 : '(' + x0 + ', ' + y0 + ') · P = ' + (px * x0 + py * y0) };
    } });

  // ---------- אי שוויון ריבועי ----------
  T.push({ id: 'i-shivyon-ribui', em: '🌗', name: 'Inéquation du second degré', grade: 'Classe de 3e et baccalauréat', q: ['35471', '35571'],
    lesson: [
      { m: 'x² − 5x + 6 < 0', t: 'Une inéquation du second degré demande quand la parabole est sous l\'axe des x, ou au-dessus.' },
      { m: 'x² − 5x + 6 = 0 → x = 2 , x = 3', t: 'Trouve d\'abord où la parabole coupe l\'axe des x : résous l\'équation. Ici, deux et trois.' },
      { m: '∪ → ' + he('Négatif entre les racines'), t: 'Le coefficient de x au carré est positif, donc la parabole est souriante. Elle est sous l\'axe uniquement entre les deux racines.' },
      { m: '2 < x < 3', t: 'La solution est donc : x compris entre deux et trois. Si l\'énoncé disait supérieur à zéro, la solution serait en dehors des racines : x inférieur à deux ou supérieur à trois.' }
    ],
    gen: function (lv) {
      var r1 = R(-6, 4), r2 = r1 + R(2, 7), neg = lv === 3 && Math.random() < 0.6, less = Math.random() < 0.5;
      var b = -(r1 + r2), c = r1 * r2, a = neg ? -1 : 1;
      var exp = quad(a, a * b, a * c).replace(' = 0', '') + (less ? ' < 0' : ' > 0');
      var between = (a > 0) === less, cnt = r2 - r1 - 1;
      var st = [
        { show: quad(a, a * b, a * c), q: 'La plus petite racine de l\'équation :', a: r1, hint: 'Factorisation ou formule du discriminant.' },
        { show: 'x₁ = ' + num(r1) + ' , x₂ = ?', q: 'La plus grande racine :', a: r2, hint: 'La seconde racine.' }];
      if (lv >= 2) st.push({ show: (between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' ' + he('ou') + ' x > ' + num(r2)), q: between ? 'La solution est entre les racines. Combien d\'entiers vérifient l\'inéquation ?' : 'La solution est en dehors des racines. Combien d\'entiers ne la vérifient pas (racines comprises) ?', a: between ? cnt : cnt + 2, hint: between ? 'Compte les entiers entre ' + num(r1) + ' Pour ' + num(r2) + ', racines exclues.' : 'Les entiers de ' + num(r1) + ' à ' + num(r2) + ', inclus.' });
      return { ex: exp, steps: st, fin: between ? num(r1) + ' < x < ' + num(r2) : 'x < ' + num(r1) + ' , x > ' + num(r2) };
    } });

  // ---------- סבב 4: נושאי בגרות ----------
  var BG = 'Baccalauréat · 3 à 4 unités';
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  var DEG = Math.PI / 180;
  var TRI2 = '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M20 140 L200 140 L200 30 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="3"/><path d="M184 140 v-16 h16" fill="none" stroke="#dcb769" stroke-width="2"/><path d="M52 140 A32 32 0 0 0 48 123" fill="none" stroke="#ecca83" stroke-width="2"/><text x="58" y="134" fill="#ecca83" font-size="15">α</text><text x="205" y="90" fill="#7fd1a8" font-size="13">' + 'Opposé' + '</text><text x="96" y="156" fill="#86c5e6" font-size="13">' + 'Adjacent' + '</text><text x="88" y="76" fill="#dcb769" font-size="13">' + 'Hypoténuse' + '</text></svg>';

  T.push({ id: 'sidra', em: '🪜', name: 'Suite arithmétique', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 7, 11, 15, ...', t: 'Une suite arithmétique est une liste de nombres où l\'on ajoute chaque fois le même nombre. Ici, on ajoute quatre à chaque étape.' },
      { m: 'a₁ = 3 &nbsp; d = ' + M('4'), t: 'Le premier terme s\'appelle a un. Le nombre que l\'on ajoute s\'appelle d, la raison.' },
      { m: 'a<sub>n</sub> = a₁ + ' + M('(n − 1)') + '·d', t: 'Pour obtenir le terme numéro n, on ajoute la raison n moins un fois. En effet, du premier terme au deuxième il y a une étape, jusqu\'au troisième deux étapes, et ainsi de suite.' },
      { m: 'a₁₀ = 3 + 9·4 = <b class="ok">39</b>', t: 'Le dixième terme : trois plus neuf étapes de quatre, trente-neuf.' },
      { m: '1 + 2 + ... + 100<br>(1 + 100) × 50 = <b class="ok">5050</b>', t: 'La somme : on additionne le premier et le dernier, cent un. Il y a cinquante paires de ce type. La somme vaut donc cinq mille cinquante.' },
      { m: 'S<sub>n</sub> = ' + F('n·(a₁ + a<sub>n</sub>)', '2'), t: 'Et voici la formule : le nombre de termes multiplié par la somme du premier et du dernier, divisé par deux.' }
    ],
    gen: function (lv) {
      var a1 = R(-10, 20), d = nz(-6, 9), n = R(6, 30), an = a1 + (n - 1) * d;
      if (lv === 1) return { ex: he('Suite arithmétique :') + ' a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M('(' + n + ' − 1)') + '·' + p(d), q: 'Combien d\'étapes depuis le premier terme ? ' + n + ' − 1 = ?', a: n - 1, hint: 'Le numéro du terme moins un.' },
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + M((n - 1) + '·' + p(d)), q: (n - 1) + ' × ' + p(d) + ' = ?', a: (n - 1) * d, hint: 'Multiplication.' },
        { show: 'a<sub>' + n + '</sub> = ' + M(num(a1) + ' + ' + p((n - 1) * d)), q: 'a' + n + ' = ?', a: an, hint: 'Ajoute le premier terme.' }], fin: 'a<sub>' + n + '</sub> = ' + num(an) };
      if (lv === 2) return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + n + '</sub> = ' + num(an) + '<br>' + he('Quelle est la raison d ?'), steps: [
        { show: M(num(an) + ' − ' + p(a1)) + ' = (' + n + ' − 1)·d', q: 'De combien la suite a-t-elle augmenté au total ? ' + num(an) + ' − ' + p(a1) + ' = ?', a: an - a1, hint: 'Le dernier terme moins le premier.' },
        { show: num(an - a1) + ' = ' + M('(' + n + ' − 1)') + '·d', q: 'Combien d\'étapes ? ' + n + ' − 1 = ?', a: n - 1, hint: 'Le numéro du terme moins un.' },
        { show: 'd = ' + F(num(an - a1), n - 1), q: 'd = ?', a: d, hint: 'Divise l\'augmentation par le nombre d\'étapes.' }], fin: 'd = ' + num(d) };
      return { ex: 'a₁ = ' + num(a1) + ', d = ' + num(d) + '<br>' + he('Quelle est la somme des ' + n + ' premiers termes ?'), steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' + ' + (n - 1) + '·' + p(d), q: 'D\'abord le dernier terme : a' + n + ' = ?', a: an, hint: num(a1) + ' + ' + (n - 1) + ' × ' + p(d) },
        { show: 'S = ' + F(n + '·(' + M(num(a1) + ' + ' + p(an)) + ')', 2), q: 'Le premier plus le dernier : ' + num(a1) + ' + ' + p(an) + ' = ?', a: a1 + an, hint: 'Addition.' },
        { show: 'S = ' + F(M(n + '·' + p(a1 + an)), 2), q: n + ' × ' + p(a1 + an) + ' = ?', a: n * (a1 + an), hint: 'Multiplication.' },
        { show: 'S = ' + F(num(n * (a1 + an)), 2), q: 'Divisé par deux. S = ?', a: n * (a1 + an) / 2, hint: 'Division par deux.' }], fin: 'S = ' + num(n * (a1 + an) / 2) };
    } });

  T.push({ id: 'merchak', em: '📍', name: 'Distance entre deux points et milieu d\'un segment', grade: '', bg: 1, q: ['35372', '35471', '35571', '35572'],
    lesson: [
      { m: 'A(1, 2) &nbsp; B(7, 10)', t: 'Deux points dans le plan de coordonnées. Nous apprendrons à trouver le point situé à mi-chemin entre eux, ainsi que la distance qui les sépare.' },
      { m: he('Milieu :') + ' x = ' + F('1 + 7', 2) + ' = 4 &nbsp; y = ' + F('2 + 10', 2) + ' = 6', t: 'Le milieu d\'un segment est la moyenne : additionne les abscisses et divise par deux, puis additionne les ordonnées et divise par deux. Le milieu est quatre, six.' },
      { m: 'Δx = 7 − 1 = 6 &nbsp; Δy = 10 − 2 = 8', t: 'Pour la distance, calcule le déplacement horizontal vers la droite, six, et le déplacement vertical vers le haut, huit.' },
      { m: 'd = √(6² + 8²) = √100 = <b class="ok">10</b>', t: 'Ce sont les deux côtés de l\'angle droit d\'un triangle rectangle, et la distance est l\'hypoténuse. Par Pythagore : six au carré plus huit au carré, cent. La racine carrée : dix.' },
      { m: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', t: 'C\'est la formule de la distance. Il s\'agit en fait du théorème de Pythagore déguisé.' }
    ],
    gen: function (lv) {
      var x1 = R(-8, 8), y1 = R(-8, 8);
      if (lv === 1) {
        var x2 = x1 + 2 * nz(-6, 6), y2 = y1 + 2 * nz(-6, 6), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(x2) + ', ' + num(y2) + ')<br>' + he('Quel est le milieu du segment ?'), steps: [
          { show: 'x = ' + F(M(num(x1) + ' + ' + p(x2)), 2), q: 'L\'abscisse du milieu = ?', a: mx, hint: '(' + num(x1) + ' + ' + p(x2) + ') ÷ 2' },
          { show: 'y = ' + F(M(num(y1) + ' + ' + p(y2)), 2), q: 'L\'ordonnée du milieu = ?', a: my, hint: '(' + num(y1) + ' + ' + p(y2) + ') ÷ 2' }], fin: 'M(' + num(mx) + ', ' + num(my) + ')' };
      }
      var dx, dy;
      if (lv === 2) { var t = pick(TRIPLES); dx = t[0]; dy = t[1]; if (Math.random() < .5) { dx = t[1]; dy = t[0]; } }
      else { do { dx = R(1, 9); dy = R(1, 9); } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy))); }
      if (Math.random() < .5) dx = -dx; if (Math.random() < .5) dy = -dy;
      var X2 = x1 + dx, Y2 = y1 + dy, D = Math.sqrt(dx * dx + dy * dy);
      return { ex: 'A(' + num(x1) + ', ' + num(y1) + ') &nbsp; B(' + num(X2) + ', ' + num(Y2) + ')<br>' + he('Quelle est la distance AB ?' + (lv === 3 ? ' (une décimale après la virgule)' : '')), steps: [
        { show: 'Δx = ' + M(num(X2) + ' − ' + p(x1)), q: 'Δx = ?', a: dx, hint: 'x de B moins x de A.' },
        { show: 'Δy = ' + M(num(Y2) + ' − ' + p(y1)), q: 'Δy = ?', a: dy, hint: 'y de B moins y de A.' },
        { show: 'd² = ' + M(p(dx) + '² + ' + p(dy) + '²'), q: p(dx) + '² + ' + p(dy) + '² = ?', a: dx * dx + dy * dy, hint: 'Le carré d\'un nombre négatif est positif.' },
        { show: 'd = √' + (dx * dx + dy * dy), q: 'd = ?' + (lv === 3 ? ' (arrondi)' : ''), a: lv === 3 ? r1(D) : D, tol: lv === 3 ? 0.051 : 1e-6, hint: lv === 3 ? 'À la calculatrice : √' + (dx * dx + dy * dy) : 'Quel nombre élevé au carré donne ' + (dx * dx + dy * dy) + '?' }], fin: 'AB ' + (lv === 3 ? '≈ ' + r1(D) : '= ' + D) };
    } });

  T.push({ id: 'parabola', em: '🌈', name: 'Fonction quadratique : sommet et points d\'intersection', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: 'y = x² − 4x + 3', t: 'La courbe d\'une fonction quadratique s\'appelle une parabole. Son point le plus bas ou le plus haut s\'appelle le sommet.' },
      { m: 'a > 0 → ' + he('Minimum') + ' ∪ &nbsp; a < 0 → ' + he('Maximum') + ' ∩', t: 'Si a est positif, la parabole est souriante et le sommet est un point minimum. Si a est négatif, elle est triste, et le sommet est un maximum.' },
      { m: 'x<sub>v</sub> = ' + F('−b', '2a') + ' = ' + F('4', '2') + ' = ' + M('2'), t: 'L\'abscisse du sommet : moins b divisé par deux a. Ici b vaut moins quatre, donc moins b vaut quatre, divisé par deux, deux.' },
      { m: 'y<sub>v</sub> = 2² − 4·2 + 3 = <b class="ok">−1</b>', t: 'L\'ordonnée du sommet : remplace x par deux dans la fonction. Quatre moins huit plus trois, moins un. Le sommet est (deux ; moins un).' },
      { m: he('Ordonnée à l\'origine :') + ' (0, ' + M('3') + ')', t: 'L\'ordonnée à l\'origine est le point où x vaut zéro. Il ne reste que c, trois.' },
      { m: he('Points d\'intersection avec l\'axe des abscisses :') + ' x² − 4x + 3 = 0 → x = 1, 3', t: 'Les points d\'intersection avec l\'axe des abscisses sont là où y vaut zéro : on résout donc une équation du second degré. Un et trois. Remarque que le sommet, deux, est exactement à mi-chemin entre eux.' }
    ],
    gen: function (lv) {
      var a = lv === 1 ? 1 : pick([2, -1, 3, -2]), xv = nz(-5, 5), c = R(-9, 9), b = -2 * a * xv, yv = a * xv * xv + b * xv + c;
      var eq = 'y = ' + quad(a, b, c).replace(' = 0', '');
      if (lv < 3) {
        var st = [
          { show: 'x<sub>v</sub> = ' + F(M(num(-b)), '2·' + p(a)), q: 'Combien vaut moins b ?', a: -b, hint: 'b vaut ' + num(b) + '. Change le signe.' },
          { show: 'x<sub>v</sub> = ' + F(num(-b), M(num(2 * a))), q: 'L\'abscisse du sommet = ?', a: xv, hint: num(-b) + ' ÷ ' + p(2 * a) },
          { show: 'y<sub>v</sub> = ' + num(a) + '·' + p(xv) + '² + ' + p(b) + '·' + p(xv) + ' + ' + p(c), q: 'Remplace. L\'ordonnée du sommet = ?', a: yv, hint: 'D\'abord le carré : ' + p(xv) + '² = ' + xv * xv + '.' }];
        if (lv === 2) st.push({ show: eq + ' , x = 0', q: 'Et quelle est l\'ordonnée de l\'ordonnée à l\'origine ?', a: c, hint: 'Remplace x par 0. Il ne reste que c.' });
        return { ex: eq + '<br>' + he('Quel est le sommet ?' + (lv === 2 ? ' Et où la parabole coupe-t-elle l\'axe des ordonnées ?' : '')), steps: st, fin: '(' + num(xv) + ', ' + num(yv) + ')' + (lv === 2 ? ' · (0, ' + num(c) + ')' : '') };
      }
      var r = nz(-7, 7), s; do { s = r + 2 * nz(-4, 4); } while (s === 0 || Math.abs(s) > 9);
      var B = -(r + s), C = r * s, big = Math.max(r, s), small = Math.min(r, s), mid = (r + s) / 2;
      return { ex: 'y = ' + quad(1, B, C).replace(' = 0', '') + '<br>' + he('Où la parabole coupe-t-elle l\'axe des abscisses, et quelle est l\'abscisse du sommet ?'), steps: [
        { show: quad(1, B, C), q: 'Résolvez l\'équation. Quelle est la plus grande solution ?', a: big, hint: 'La formule du discriminant, ou deux nombres dont la somme est ' + num(-B) + ' et dont le produit est ' + num(C) + '.' },
        { show: quad(1, B, C), q: 'Et quelle est la plus petite solution ?', a: small, hint: 'La deuxième solution de la même équation.' },
        { show: 'x<sub>v</sub> = ' + F(M(num(big) + ' + ' + p(small)), 2), q: 'Le sommet se situe à mi-chemin entre les deux points d\'intersection. Abscisse du sommet = ?', a: mid, hint: 'La moyenne des deux solutions.' }], fin: 'x = ' + num(small) + ', ' + num(big) + ' · x<sub>v</sub> = ' + num(mid) };
    } });

  T.push({ id: 'trigo', em: '📏', name: 'Trigonométrie dans un triangle rectangle', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: TRI2, t: 'Dans un triangle rectangle, on choisit un angle et on l\'appelle alpha. Le côté opposé à cet angle s\'appelle le côté opposé, le côté qui le touche s\'appelle le côté adjacent, et le plus long s\'appelle l\'hypoténuse.' },
      { m: 'sin α = ' + F(he('Opposé'), he('Hypoténuse')) + ' &nbsp; cos α = ' + F(he('Adjacent'), he('Hypoténuse')) + ' &nbsp; tan α = ' + F(he('Opposé'), he('Adjacent')), t: 'Trois rapports : le sinus est côté opposé sur hypoténuse. Le cosinus est côté adjacent sur hypoténuse. La tangente est côté opposé sur côté adjacent.' },
      { m: he('Opposé 3, adjacent 4, hypoténuse 5') + '<br>sin α = ' + F(3, 5) + ' = <b class="ok">0.6</b>', t: 'Dans un triangle de côtés trois, quatre et cinq, si trois est opposé à l\'angle, alors le sinus de alpha vaut trois cinquièmes, soit zéro virgule six.' },
      { m: he('Hypoténuse 10, angle 30°, côté opposé = ?') + '<br>x = 10 · sin 30° = 10 · 0.5 = <b class="ok">5</b>', t: 'Pour trouver un côté : si vous connaissez l\'angle et l\'hypoténuse, le côté opposé est égal à l\'hypoténuse multipliée par le sinus de l\'angle. Le sinus de trente degrés vaut un demi, donc cela fait cinq.' },
      { m: 'tan α = ' + F(3, 4) + ' = 0.75 → α = tan⁻¹(0.75) ≈ <b class="ok">36.9°</b>', t: 'Et pour trouver un angle : calculez le rapport, puis appuyez sur la fonction inverse de la calculatrice, Shift puis tangente. Vous obtenez environ trente-six virgule neuf degrés.' },
      { m: he('Calculatrice en mode degrés : DEG'), t: 'Important : la calculatrice doit être en mode degrés, DEG. Sinon, vous obtiendrez des résultats différents.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), o = t[0], ad = t[1], h = t[2]; if (Math.random() < .5) { o = t[1]; ad = t[0]; }
        var f = pick(['sin', 'cos', 'tan']), nn = f === 'cos' ? ad : o, dd = f === 'tan' ? ad : h;
        return { ex: he('Dans un triangle rectangle : le côté opposé à l\'angle α est ' + o + ', le côté adjacent ' + ad + ', l\'hypoténuse ' + h + '.') + '<br>' + f + ' α = ?', steps: [
          { show: f + ' α = ' + F(he(f === 'cos' ? 'Adjacent' : 'Opposé'), he(f === 'tan' ? 'Adjacent' : 'Hypoténuse')), q: 'Que met-on au numérateur de la fraction ? (longueur du côté)', a: nn, hint: f === 'cos' ? 'Pour le cosinus, le côté adjacent va au numérateur.' : 'Dans le ' + (f === 'sin' ? 'Sinus' : 'Tangente') + ' le côté opposé va au numérateur.' },
          { show: f + ' α = ' + F(nn, he(f === 'tan' ? 'Adjacent' : 'Hypoténuse')), q: 'Et que met-on au dénominateur ?', a: dd, hint: f === 'tan' ? 'Pour la tangente, le côté adjacent va au dénominateur.' : 'L\'hypoténuse va au dénominateur.' },
          { show: f + ' α = ' + F(nn, dd), q: f + ' α = ? (fraction ou décimal)', a: nn / dd, hint: 'Divisez, ou gardez la fraction.' }], fin: f + ' α = ' + fracVal(nn, dd) };
      }
      if (lv === 2) {
        var ang = R(20, 70), hyp = R(5, 30), kind = pick(['sin', 'cos']), sv = r3(kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG)), side = hyp * (kind === 'sin' ? Math.sin(ang * DEG) : Math.cos(ang * DEG));
        return { ex: he('Hypoténuse ' + hyp + ', l\'angle α = ' + ang + '°. Quelle est la longueur du côté ' + (kind === 'sin' ? 'opposé' : 'adjacent') + '?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
          { show: kind + ' ' + ang + '° = ' + F('x', hyp), q: 'Sur la calculatrice : ' + kind + ' ' + ang + '° ≈ ? (3 chiffres après la virgule)', a: sv, tol: 0.0015, hint: 'La calculatrice est en mode degrés (DEG). Appuyez sur ' + kind + ' puis sur ' + ang + '.' },
          { show: 'x = ' + hyp + ' · ' + kind + ' ' + ang + '°', q: 'x = ' + hyp + ' × ' + sv + ' ≈ ?', a: r1(side), tol: 0.11, hint: 'Multipliez l\'hypoténuse par le résultat, et arrondissez à un chiffre après la virgule.' }], fin: 'x ≈ ' + r1(side) };
      }
      var op = R(2, 12), adj = R(2, 12), ratio = op / adj, angle = Math.atan(ratio) / DEG;
      return { ex: he('Côtés : opposé à α ' + op + ', adjacent à α ' + adj + '. Quelle est la mesure de l\'angle α ?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
        { show: 'tan α = ' + F(op, adj), q: 'tan α = ? (décimal, 3 chiffres)', a: r3(ratio), tol: 0.0015, hint: op + ' ÷ ' + adj },
        { show: 'α = tan⁻¹(' + r3(ratio) + ')', q: 'α ≈ ? (degrés)', a: r1(angle), tol: 0.15, hint: 'Sur la calculatrice : Shift, puis tan, puis le nombre.' }], fin: 'α ≈ ' + r1(angle) + '°' };
    } });

  T.push({ id: 'gdila', em: '💰', name: 'Croissance et décroissance (intérêts)', grade: '', bg: 1, q: ['35371', '35472', '35572'],
    lesson: [
      { m: '1000 ₪, +10% ' + he('Par an'), t: 'Il y a mille shekels à la banque, et ils augmentent de dix pour cent chaque année. Combien y aura-t-il après trois ans ?' },
      { m: '1000 × ' + M('1.1') + ' = 1100', t: 'Ajouter dix pour cent revient à multiplier par un virgule un. Les cent pour cent que vous aviez, plus dix de plus. Après un an : mille cent.' },
      { m: '1000 × 1.1 × 1.1 × 1.1 = 1000 × 1.1³ = <b class="ok">1331</b>', t: 'Et chaque année, on multiplie de nouveau, car le pourcentage est calculé sur le nouveau montant. Après trois ans : mille multiplié par un virgule un à la puissance trois, mille trois cent trente et un.' },
      { m: 'M = M₀ · q<sup>t</sup>', t: 'Voici la formule : le montant de départ, multiplié par q à la puissance du nombre d\'années. q est le multiplicateur.' },
      { m: he('Croissance') + ' p% → q = 1 + ' + F('p', 100) + '<br>' + he('Décroissance') + ' p% → q = 1 − ' + F('p', 100), t: 'En croissance, q est supérieur à un : un plus le pourcentage. En décroissance, comme une voiture qui perd de sa valeur, q est inférieur à un : un moins le pourcentage.' }
    ],
    gen: function (lv) {
      var M0 = pick([100, 200, 500, 1000, 2000, 5000, 10000]), pc = lv === 3 ? pick([10, 15, 20, 25]) : pick([5, 10, 20, 50]), dec = lv === 3, t = lv === 1 ? 1 : R(2, 3);
      var q = dec ? 1 - pc / 100 : 1 + pc / 100, qt = Math.pow(q, t), res = M0 * qt;
      var st = [{ show: 'q = 1 ' + (dec ? '−' : '+') + ' ' + F(pc, 100), q: 'Quel est le multiplicateur q ?', a: r2(q), hint: dec ? 'Un moins ' + pc / 100 : 'Un plus ' + pc / 100 }];
      if (t > 1) st.push({ show: 'q<sup>' + t + '</sup> = ' + r2(q) + '<sup>' + t + '</sup>', q: r2(q) + ' à la puissance ' + t + ' = ?', a: r3(qt), tol: 0.0015, hint: 'Multipliez ' + r2(q) + ' par lui-même ' + t + ' fois. Vous pouvez utiliser une calculatrice.' });
      st.push({ show: 'M = ' + M0 + ' · ' + (t > 1 ? r3(qt) : r2(q)), q: 'Combien y aura-t-il à la fin ? (jusqu\'à 2 chiffres après la virgule)', a: r2(res), tol: M0 * 0.0006 + 0.011, hint: M0 + ' × ' + (t > 1 ? r3(qt) : r2(q)) });
      return { ex: he((dec ? 'Une voiture valant ' + M0 + ' ₪ perd ' + pc + ' % de sa valeur chaque année. Combien vaudra-t-elle' : 'Une somme de ' + M0 + ' ₪ augmente de ' + pc + ' % chaque année. Combien y aura-t-il') + ' après ' + (t === 1 ? 'Un an' : t + ' ans') + '?'), steps: st, fin: r2(res) + ' ₪' };
    } });

  T.push({ id: 'stiya', em: '📉', name: 'Médiane, mode et écart type', grade: '', bg: 1, q: ['35172', '35371', '35471'],
    lesson: [
      { m: '7, 3, 9, 3, 8', t: 'Cinq notes. Nous allons étudier trois mesures : la médiane, le mode et l\'écart type.' },
      { m: '3, 3, ' + M('7') + ', 8, 9', t: 'Médiane : triez du plus petit au plus grand et prenez celle du milieu. Ici, c\'est sept. S\'il y a un nombre pair de valeurs, prenez la moyenne des deux valeurs centrales.' },
      { m: he('Mode') + ' = ' + M('3'), t: 'Mode : la valeur qui apparaît le plus souvent. Trois apparaît deux fois, c\'est donc le mode.' },
      { m: he('Moyenne 6') + '<br>(−3)², (−3)², 1², 2², 3² → 9 + 9 + 1 + 4 + 9 = 32', t: 'L\'écart type mesure la dispersion des valeurs autour de la moyenne. D\'abord la moyenne, six. Ensuite, pour chaque valeur : son écart à la moyenne, au carré. Additionnez-les : trente-deux.' },
      { m: 'σ = √(32 ÷ 5) = √6.4 ≈ <b class="ok">2.53</b>', t: 'Divisez par le nombre de valeurs et prenez la racine carrée. L\'écart type vaut environ deux virgule cinquante-trois. Un petit nombre signifie que toutes les valeurs sont proches de la moyenne.' }
    ],
    gen: function (lv) {
      var i, arr = [];
      if (lv < 3) {
        var n = lv === 1 ? pick([5, 7]) : pick([4, 6]);
        for (i = 0; i < n; i++) arr.push(R(50, 100));
        var srt = arr.slice().sort(function (x, y) { return x - y; });
        if (lv === 1) {
          var mid = (n + 1) / 2;
          return { ex: he('Notes : ' + arr.join(', ') + '. Quelle est la médiane ?'), steps: [
            { show: srt.join(', '), q: 'Triez du plus petit au plus grand. Quelle est la plus petite valeur ?', a: srt[0], hint: 'Cherchez le plus petit nombre.' },
            { show: srt.join(', '), q: 'Il y a ' + n + ' valeurs. À quelle position se trouve le milieu ?', a: mid, hint: '(' + n + ' + 1) ÷ 2' },
            { show: srt.map(function (v, k) { return k === mid - 1 ? M(v) : v; }).join(', '), q: 'Quelle est la médiane ?', a: srt[mid - 1], hint: 'La valeur en position ' + mid + ' de la liste triée.' }], fin: he('Médiane ' + srt[mid - 1]) };
        }
        var m1 = srt[n / 2 - 1], m2 = srt[n / 2];
        return { ex: he('Notes : ' + arr.join(', ') + '. Quelle est la médiane ?'), steps: [
          { show: srt.map(function (v, k) { return k === n / 2 - 1 ? M(v) : v; }).join(', '), q: 'Le nombre de valeurs est pair, il y a donc deux valeurs centrales. Quelle est la première ?', a: m1, hint: 'La valeur en position ' + n / 2 + ' de la liste triée.' },
          { show: srt.map(function (v, k) { return k === n / 2 ? M(v) : v; }).join(', '), q: 'Et la deuxième ?', a: m2, hint: 'La valeur en position ' + (n / 2 + 1) + '.' },
          { show: F(m1 + ' + ' + m2, 2), q: 'La médiane est leur moyenne. Combien vaut-elle ?', a: (m1 + m2) / 2, hint: 'Additionnez-les et divisez par deux.' }], fin: he('Médiane ' + (m1 + m2) / 2) };
      }
      var mu = R(5, 15), devs = pick([[-2, 0, 2], [-3, 1, 2], [-1, -1, 2], [-4, 1, 3], [-2, -1, 3], [-3, -1, 1, 3], [-2, -2, 1, 3], [-4, 0, 1, 3], [-1, -1, 1, 1]]);
      arr = devs.map(function (dv) { return mu + dv; }).sort(function () { return Math.random() - .5; });
      var ss = devs.reduce(function (s0, dv) { return s0 + dv * dv; }, 0), N = arr.length, sd = Math.sqrt(ss / N);
      return { ex: he('Données : ' + arr.join(', ') + '. Quel est l\'écart type ? (2 chiffres après la virgule)'), steps: [
        { show: F(arr.join(' + '), N), q: 'D\'abord la moyenne. Combien vaut-elle ?', a: mu, hint: 'Additionnez tout et divisez par ' + N + '.' },
        { show: arr.map(function (v) { return '(' + v + ' − ' + mu + ')²'; }).join(' + '), q: 'Additionnez les écarts au carré par rapport à la moyenne. Que trouvez-vous ?', a: ss, hint: arr.map(function (v) { return p(v - mu) + '² = ' + (v - mu) * (v - mu); }).join(', ') },
        { show: F(ss, N), q: 'Divisez par le nombre de valeurs (' + N + '). Combien ? (C\'est la variance)', a: r3(ss / N), tol: 0.006, hint: ss + ' ÷ ' + N },
        { show: 'σ = √' + r3(ss / N), q: 'Prenez la racine carrée. σ ≈ ?', a: r2(sd), tol: 0.011, hint: 'À la calculatrice : √' + r3(ss / N) }], fin: 'σ ≈ ' + r2(sd) };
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

  T.push({ id: 'nigzeret', em: '🧭', name: 'Dérivée d\'un polynôme', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x²', t: 'La dérivée mesure la pente du graphe en chaque point : la pente de la courbe à cet endroit. Si la dérivée est positive, la courbe monte. Si elle est négative, elle descend.' },
      { m: '(x<sup>' + M('n') + '</sup>)′ = ' + M('n') + '·x<sup>n − 1</sup>', t: 'La règle principale : l\'exposant descend et multiplie, et l\'exposant lui-même diminue d\'un.' },
      { m: '(x³)′ = 3x² &nbsp; (5x²)′ = 10x &nbsp; (7x)′ = 7 &nbsp; (4)′ = 0', t: 'x au cube donne trois x au carré. Cinq x au carré donne dix x. Sept x donne sept. Et un nombre seul donne zéro, car une droite horizontale ne monte ni ne descend.' },
      { m: 'f(x) = 3x² + 5x − 7<br>f′(x) = <b class="ok">6x + 5</b>', t: 'Dans un polynôme, on dérive chaque terme séparément. Trois x au carré donne six x, cinq x donne cinq, et moins sept disparaît.' },
      { m: 'f′(2) = 6·2 + 5 = <b class="ok">17</b>', t: 'Et si vous voulez la pente en un point précis, remplacez-le dans la dérivée. Au point où x vaut deux, la pente vaut dix-sept.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-9, 9), n = R(2, 6);
        return { ex: 'f(x) = ' + poly([a].concat(new Array(n).fill(0))) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([a].concat(new Array(n).fill(0))) + ')′ = ' + M(n + '·' + p(a)) + 'x<sup>' + (n - 1) + '</sup>', q: 'L\'exposant descend et multiplie. Quel est le nouveau coefficient ?', a: a * n, hint: n + ' × ' + p(a) },
          { show: num(a * n) + 'x<sup>' + M(n + ' − 1') + '</sup>', q: 'Et quel est le nouvel exposant ?', a: n - 1, hint: 'L\'exposant diminue d\'un.' }], fin: "f′(x) = " + poly([a * n].concat(new Array(n - 1).fill(0))) };
      }
      if (lv === 2) {
        var A = nz(-6, 6), B = nz(-9, 9), C = R(-9, 9);
        return { ex: 'f(x) = ' + poly([A, B, C]) + '<br>f′(x) = ?', steps: [
          { show: '(' + poly([A, 0, 0]) + ')′', q: 'Dérivée de ' + poly([A, 0, 0]) + ' : quel est le coefficient de x ?', a: 2 * A, hint: '2 × ' + p(A) },
          { show: '(' + poly([B, 0]) + ')′', q: 'Dérivée de ' + poly([B, 0]) + ' = ?', a: B, hint: 'x à la puissance un : seul le coefficient subsiste.' }], fin: "f′(x) = " + poly([2 * A, B]) };
      }
      var a3 = nz(-3, 4), b2 = R(-6, 6), c1 = R(-9, 9), d0 = R(-9, 9), x0 = nz(-3, 3), cs = [a3, b2, c1, d0], der = [3 * a3, 2 * b2, c1];
      return { ex: 'f(x) = ' + poly(cs) + '<br>f′(' + num(x0) + ') = ?', steps: [
        { show: "f′(x) = " + M('?') + 'x² + ...', q: 'Le coefficient de x² dans la dérivée ?', a: 3 * a3, hint: '3 × ' + p(a3) },
        { show: "f′(x) = " + num(3 * a3) + 'x² ' + M('+ ?x') + ' + ...', q: 'Le coefficient de x dans la dérivée ?', a: 2 * b2, hint: '2 × ' + p(b2) },
        { show: "f′(x) = " + poly([3 * a3, 2 * b2, 0]) + M(' + ?'), q: 'Et le terme constant dans la dérivée ?', a: c1, hint: 'La dérivée de ' + poly([c1, 0]) + ' est son coefficient. Le nombre ' + num(d0) + ' disparaît.' },
        { show: "f′(" + num(x0) + ') = ' + num(3 * a3) + '·' + p(x0) + '² + ' + p(2 * b2) + '·' + p(x0) + ' + ' + p(c1), q: 'Remplacez x par ' + num(x0) + '. f′(' + num(x0) + ') = ?', a: pv(der, x0), hint: p(x0) + '² = ' + x0 * x0 }], fin: "f′(" + num(x0) + ') = ' + num(pv(der, x0)) };
    } });

  T.push({ id: 'mashik', em: '↗️', name: 'Équation d\'une tangente', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² &nbsp; x = 3', t: 'Une tangente est une droite qui touche le graphe en un seul point, dans la même direction. Nous allons trouver la tangente au graphe de x au carré au point où x vaut trois.' },
      { m: 'y = f(3) = 9 → (3, 9)', t: 'Étape un : le point. Remplacez x par trois dans la fonction, vous obtenez neuf. Le point de tangence est (trois ; neuf).' },
      { m: 'm = f′(3) = 2·3 = ' + M('6'), t: 'Étape deux : la pente. La pente de la tangente est la dérivée au point. La dérivée est deux x, et en trois elle vaut six.' },
      { m: 'y = 6x + n<br>9 = 6·3 + n → n = <b class="ok">−9</b>', t: 'Étape trois : l\'équation de la droite. y égale six x plus n. Remplaçons le point : neuf égale dix-huit plus n, donc n vaut moins neuf.' },
      { m: 'y = <b class="ok">6x − 9</b>', t: 'L\'équation de la tangente : y égale six x moins neuf. Toujours les mêmes trois étapes : point, pente, équation.' }
    ],
    gen: function (lv) {
      var cs = lv === 3 ? [nz(-2, 2), 0, R(-6, 6), R(-6, 6)] : [lv === 1 ? 1 : nz(-3, 3), R(-8, 8), R(-9, 9)];
      var der = cs.slice(0, -1).map(function (c, i) { return c * (cs.length - 1 - i); }), x0 = nz(-3, 3), y0 = pv(cs, x0), m = pv(der, x0), n = y0 - m * x0;
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he('L\'équation de la tangente en ') + 'x = ' + num(x0), steps: [
        { show: 'f(' + num(x0) + ') = ?', q: 'Le point : quelle est la valeur de y quand x = ' + num(x0) + '?', a: y0, hint: 'Remplacez ' + num(x0) + ' dans la fonction.' },
        { show: "f′(x) = " + poly(der), q: 'La pente : f′(' + num(x0) + ') = ?', a: m, hint: 'La dérivée est ' + poly(der).replace(/<[^>]+>/g, '') + '. Remplacez ' + num(x0) + '.' },
        { show: num(y0) + ' = ' + num(m) + '·' + p(x0) + ' + ' + M('n'), q: 'Remplacez le point dans l\'équation de la droite. n = ?', a: n, hint: 'n = ' + num(y0) + ' − ' + p(m * x0) }], fin: 'y = ' + lin(m, n) };
    } });

  T.push({ id: 'kitzon', em: '⛰️', name: 'Points extrêmes', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: he('En un point extrême, la pente vaut 0') + '<br>f′(x) = 0', t: 'Au sommet d\'une montagne, ou au fond d\'une vallée, la courbe est plate un instant : la pente est nulle. On cherche donc où la dérivée s\'annule.' },
      { m: 'f(x) = x³ − 3x<br>f′(x) = 3x² − 3', t: 'Exemple : x au cube moins trois x. La dérivée : trois x au carré moins trois.' },
      { m: '3x² − 3 = 0 → x = ' + M('1') + ', ' + M('−1'), t: 'Posez-la égale à zéro : x au carré égale un. x égale un ou moins un.' },
      { m: 'f(1) = −2 &nbsp; f(−1) = 2', t: 'Remplacez dans la fonction d\'origine pour trouver la hauteur. En un : moins deux. En moins un : deux.' },
      { m: '(−1, 2) ' + he('Maximum') + ' &nbsp; (1, −2) ' + he('Minimum'), t: 'Et comment savoir lequel est un sommet et lequel est un creux ? Vérifiez le signe de la dérivée de part et d\'autre, ou retenez : dans un polynôme de degré trois avec un coefficient positif, le point de gauche est un maximum et celui de droite un minimum.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var a = nz(-3, 3), xv = nz(-5, 5), b = -2 * a * xv, c = R(-9, 9);
        return { ex: 'f(x) = ' + poly([a, b, c]) + '<br>' + he('Quel est le point extrême ?'), steps: [
          { show: "f′(x) = " + M('?') + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b), q: 'Dérivez. Quel est le coefficient de x dans la dérivée ?', a: 2 * a, hint: '2 × ' + p(a) },
          { show: poly([2 * a, b]) + ' = 0', q: 'Posez-la égale à zéro. x = ?', a: xv, hint: 'Passe ' + num(b) + ' de l\'autre côté et divisez par ' + num(2 * a) + '.' },
          { show: 'f(' + num(xv) + ') = ?', q: 'Remplacez dans la fonction. y = ?', a: pv([a, b, c], xv), hint: 'Remplacez ' + num(xv) + ' dans f, et non dans la dérivée.' }], fin: '(' + num(xv) + ', ' + num(pv([a, b, c], xv)) + ') ' + he(a > 0 ? 'Minimum' : 'Maximum') };
      }
      var u, v; do { u = R(-4, 4); v = R(-4, 4); } while (u === v || (u + v) % 2);
      var big = Math.max(u, v), small = Math.min(u, v), P = -3 * (u + v) / 2, Q = 3 * u * v, r = R(-9, 9), cs = [1, P, Q, r];
      var st = [
        { show: "f′(x) = 3x² " + M('+ ?x') + ' + ...', q: 'Dérivez. Quel est le coefficient de x dans la dérivée ?', a: 2 * P, hint: '2 × ' + p(P) },
        { show: "f′(x) = " + poly([3, 2 * P, Q]) + ' = 0', q: 'Posez-la égale à zéro. Quelle est la plus grande solution ?', a: big, hint: 'Vous pouvez diviser tout par 3, puis utiliser la formule du discriminant.' },
        { show: poly([3, 2 * P, Q]) + ' = 0', q: 'Et quelle est la plus petite solution ?', a: small, hint: 'La deuxième solution de la même équation.' }];
      if (lv === 3) st.push({ show: 'f(' + num(big) + ') = ?', q: 'Le point de droite est un minimum. Quelle est son y ?', a: pv(cs, big), hint: 'Remplacez ' + num(big) + ' dans la fonction d\'origine.' });
      return { ex: 'f(x) = ' + poly(cs) + '<br>' + he(lv === 2 ? 'Où la dérivée s\'annule-t-elle ?' : 'Quel est le point minimum ?'), steps: st, fin: lv === 2 ? 'x = ' + num(small) + ', ' + num(big) : '(' + num(big) + ', ' + num(pv(cs, big)) + ') ' + he('Minimum') };
    } });

  T.push({ id: 'integral', em: '∫', name: 'Intégrales et aire sous une courbe', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: '∫ ' + he('= l\'inverse de la dérivation'), t: 'Une intégrale est le chemin inverse de la dérivée : on cherche une fonction dont la dérivée est celle qui nous a été donnée.' },
      { m: '∫x<sup>n</sup> dx = ' + F('x<sup>' + M('n + 1') + '</sup>', M('n + 1')) + ' + C', t: 'La règle : l\'exposant augmente d\'un, et on divise par le nouvel exposant. À la fin, on ajoute une constante, C.' },
      { m: '∫6x² dx = 6·' + F('x³', 3) + ' = <b class="ok">2x³</b> + C', t: 'Par exemple, six x au carré : x au cube divisé par trois, multiplié par six, cela fait deux x au cube. Et on vérifie : la dérivée de deux x au cube vaut bien six x au carré.' },
      { m: '∫<sub>1</sub><sup>3</sup> 2x dx = [x²]<sub>1</sub><sup>3</sup> = 9 − 1 = <b class="ok">8</b>', t: 'Une intégrale définie, entre deux bornes, donne l\'aire sous la courbe. On remplace la borne supérieure et on soustrait la borne inférieure. Neuf moins un, huit.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var n = R(1, 4), k = nz(-4, 5), a = k * (n + 1);
        return { ex: '∫ ' + poly([a].concat(new Array(n).fill(0))) + ' dx', steps: [
          { show: F('x<sup>' + M(n + ' + 1') + '</sup>', n + 1), q: 'Quel est le nouvel exposant ?', a: n + 1, hint: 'L\'exposant augmente d\'un.' },
          { show: num(a) + '·' + F('x<sup>' + (n + 1) + '</sup>', M(n + 1)), q: 'Quel est le coefficient ? (' + num(a) + ' ÷ ' + (n + 1) + ')', a: k, hint: 'Divisez ' + num(a) + ' par le nouvel exposant.' }], fin: poly([k].concat(new Array(n + 1).fill(0))) + ' + C' };
      }
      if (lv === 2) {
        var pp = 2 * nz(-3, 4), qq = R(-5, 9), b = R(1, 6), F2 = function (x) { return pp / 2 * x * x + qq * x; };
        return { ex: '∫<sub>0</sub><sup>' + b + '</sup> (' + lin(pp, qq) + ') dx', steps: [
          { show: 'F(x) = ' + M('?') + 'x² ' + (qq < 0 ? '− ' : '+ ') + Math.abs(qq) + 'x', q: 'La primitive : quel est le coefficient de x² ?', a: pp / 2, hint: num(pp) + 'x → ' + num(pp) + '·x²/2' },
          { show: 'F(' + b + ') − F(0)', q: 'F(' + b + ') = ?', a: F2(b), hint: 'Remplacez ' + b + ' en ' + poly([pp / 2, qq, 0]).replace(/<[^>]+>/g, '') + '. Et F(0) = 0.' }], fin: num(F2(b)) };
      }
      var c = R(-3, 6), lo = R(0, 2), hi = lo + R(1, 3), F3 = function (x) { return x * x * x + c * x; };
      return { ex: '∫<sub>' + lo + '</sub><sup>' + hi + '</sup> (' + poly([3, 0, c]) + ') dx', steps: [
        { show: 'F(x) = x³ ' + (c < 0 ? '− ' : '+ ') + M(Math.abs(c) + 'x'), q: 'La primitive de ' + num(c) + ' est ?·x. Quel est le coefficient ?', a: c, hint: 'Un nombre seul devient ce nombre multiplié par x.' },
        { show: 'F(' + hi + ') = ' + hi + '³ + ' + p(c) + '·' + hi, q: 'F(' + hi + ') = ?', a: F3(hi), hint: hi + '³ = ' + hi * hi * hi },
        { show: 'F(' + lo + ') = ' + lo + '³ + ' + p(c) + '·' + lo, q: 'F(' + lo + ') = ?', a: F3(lo), hint: lo + '³ = ' + lo * lo * lo },
        { show: F3(hi) + ' − ' + p(F3(lo)), q: 'L\'intégrale = ?', a: F3(hi) - F3(lo), hint: 'Borne supérieure moins borne inférieure.' }], fin: num(F3(hi) - F3(lo)) };
    } });

  T.push({ id: 'maagal', em: '⭕', name: 'Équation d’un cercle', grade: '', bg: 1, q: ['35471', '35571', '35572'],
    lesson: [
      { m: '(x − ' + M('a') + ')² + (y − ' + M('b') + ')² = ' + M('R') + '²', t: 'Un cercle est l\'ensemble des points situés à la même distance du centre. Le centre a pour coordonnées a, b, et la distance est le rayon R.' },
      { m: '(x − 3)² + (y + 2)² = 25<br>' + he('Centre') + ' (3, −2) &nbsp; R = 5', t: 'Faites attention aux signes : x moins trois signifie que le centre est en trois. y plus deux signifie que le centre est en moins deux. Et vingt-cinq est le rayon au carré, donc le rayon est cinq.' },
      { m: '(x − a)² + (y − b)² = R² ' + he('= Pythagore'), t: 'L\'équation est en fait la formule de la distance : chaque point du cercle est exactement à la distance R du centre.' },
      { m: 'x² + y² − 6x + 4y − 12 = 0<br>a = ' + F('6', 2) + ' = 3 &nbsp; b = ' + F('−4', 2) + ' = −2', t: 'Et parfois l\'équation est développée. Le centre est alors égal à l\'opposé de la moitié du coefficient de x, et à l\'opposé de la moitié du coefficient de y.' },
      { m: 'R² = 3² + (−2)² + 12 = <b class="ok">25</b>', t: 'Et le rayon au carré : a au carré plus b au carré, moins le terme constant. Ici, moins moins douze fait plus douze. Vingt-cinq.' }
    ],
    gen: function (lv) {
      var a = R(-6, 6), b = R(-6, 6), Rr = R(2, 9), sq = function (v, c) { return c === 0 ? v + '²' : '(' + v + (c > 0 ? ' − ' + c : ' + ' + (-c)) + ')²'; };
      if (lv === 1) return { ex: sq('x', a) + ' + ' + sq('y', b) + ' = ' + Rr * Rr + '<br>' + he('Quels sont le centre et le rayon ?'), steps: [
        { show: M(sq('x', a)), q: 'L\'abscisse du centre ?', a: a, hint: 'L\'opposé de ce qui est écrit entre parenthèses.' },
        { show: M(sq('y', b)), q: 'L\'ordonnée du centre ?', a: b, hint: 'L\'opposé de ce qui est écrit entre parenthèses.' },
        { show: 'R² = ' + Rr * Rr, q: 'Le rayon R = ?', a: Rr, hint: 'Racine carrée de ' + Rr * Rr + '.' }], fin: he('Centre') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
      if (lv === 2) {
        var px = a + R(-6, 6), py = b + R(-6, 6); if (px === a && py === b) px++;
        var R2 = (px - a) * (px - a) + (py - b) * (py - b);
        return { ex: he('Centre du cercle') + ' (' + num(a) + ', ' + num(b) + ') ' + he('et il passe par le point') + ' (' + num(px) + ', ' + num(py) + ').<br>' + he('Quelle est l\'équation du cercle ?'), steps: [
          { show: M('(' + num(px) + ' − ' + p(a) + ')²'), q: '(' + num(px) + ' − ' + p(a) + ')² = ?', a: (px - a) * (px - a), hint: 'Le carré de la différence.' },
          { show: M('(' + num(py) + ' − ' + p(b) + ')²'), q: '(' + num(py) + ' − ' + p(b) + ')² = ?', a: (py - b) * (py - b), hint: 'Le carré de la différence.' },
          { show: 'R² = ' + (px - a) * (px - a) + ' + ' + (py - b) * (py - b), q: 'R² = ?', a: R2, hint: 'Additionne-les.' }], fin: sq('x', a) + ' + ' + sq('y', b) + ' = ' + R2 };
      }
      var D = -2 * a, E = -2 * b, Fc = a * a + b * b - Rr * Rr;
      var eq = 'x² + y²' + (D ? (D < 0 ? ' − ' : ' + ') + Math.abs(D) + 'x' : '') + (E ? (E < 0 ? ' − ' : ' + ') + Math.abs(E) + 'y' : '') + (Fc ? (Fc < 0 ? ' − ' : ' + ') + Math.abs(Fc) : '') + ' = 0';
      return { ex: eq + '<br>' + he('Quels sont le centre et le rayon ?'), steps: [
        { show: 'a = ' + F(num(-D), 2), q: 'L\'abscisse du centre : moitié du coefficient de x, avec le signe opposé. a = ?', a: a, hint: num(D) + ' ÷ (−2)' },
        { show: 'b = ' + F(num(-E), 2), q: 'L\'ordonnée du centre. b = ?', a: b, hint: num(E) + ' ÷ (−2)' },
        { show: 'R² = ' + p(a) + '² + ' + p(b) + '² − ' + p(Fc), q: 'R² = ?', a: Rr * Rr, hint: 'a² + b² moins le terme constant.' },
        { show: 'R = √' + Rr * Rr, q: 'R = ?', a: Rr, hint: 'Racine carrée.' }], fin: he('Centre') + ' (' + num(a) + ', ' + num(b) + ') · R = ' + Rr };
    } });

  var NSEG = [34.13, 13.59, 2.14, 0.13];
  function nArea(z1, z2) { // אחוז בין שני ערכי z שלמים (‎-4 = מינוס אינסוף, 4 = אינסוף)
    var s = 0;
    for (var k = -4; k < 4; k++) { if (k >= z1 && k + 1 <= z2) s += NSEG[k >= 0 ? k : -k - 1]; }
    return Math.round(s * 100) / 100;
  }
  T.push({ id: 'normalit', em: '🔔', name: 'Loi normale', grade: '', bg: 1, q: ['35372', '35471'],
    lesson: [
      { m: '<svg viewBox="0 0 240 110" class="mx-svg" aria-hidden="true"><path d="M10 100 C60 100 80 10 120 10 C160 10 180 100 230 100" fill="rgba(220,183,105,.15)" stroke="#dcb769" stroke-width="2.5"/><line x1="120" y1="10" x2="120" y2="100" stroke="#86c5e6" stroke-dasharray="3 3"/><text x="112" y="108" fill="#a1abc2" font-size="9">μ</text></svg>', t: 'De nombreux phénomènes naturels suivent une répartition en cloche : tailles, notes, poids. La plupart des gens sont proches de la moyenne, et peu s\'en éloignent beaucoup.' },
      { m: 'μ = 170 &nbsp; σ = 10', t: 'Une courbe en cloche comporte deux nombres : la moyenne, mu, qui est le centre, et l\'écart type, sigma, qui détermine sa largeur.' },
      { m: 'Z = ' + F('x − μ', 'σ') + ' = ' + F('190 − 170', 10) + ' = <b class="ok">2</b>', t: 'Un score standard, Z, indique à combien d\'écarts types une valeur se trouve de la moyenne. Cent quatre-vingt-dix se situe à deux écarts types au-dessus de la moyenne.' },
      { m: '34.13% · 13.59% · 2.14% · 0.13%', t: 'Et de chaque côté de la cloche : entre la moyenne et un écart type, il y a environ trente-quatre pour cent. Entre un et deux écarts types, treize virgule cinq pour cent. Entre deux et trois, deux pour cent. Au-delà de trois, presque rien.' },
      { m: 'P(x > 190) = 2.14 + 0.13 = <b class="ok">2.27%</b>', t: 'Le pourcentage de personnes plus grandes que cent quatre-vingt-dix correspond aux deux bandes extrêmes, soit deux virgule vingt-sept pour cent. L\'examen comprend un graphique avec ces pourcentages.' }
    ],
    gen: function (lv) {
      var mu = pick([50, 60, 70, 100, 150, 170, 500]), sg = pick([2, 4, 5, 8, 10, 15, 20]), k1 = nz(-3, 3), x1 = mu + k1 * sg;
      if (lv === 1) return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Quel est le score standard de') + ' ' + x1 + '?', steps: [
        { show: M(x1 + ' − ' + mu), q: 'À quelle distance de la moyenne ? ' + x1 + ' − ' + mu + ' = ?', a: x1 - mu, hint: 'La valeur moins la moyenne.' },
        { show: 'Z = ' + F(num(x1 - mu), sg), q: 'Z = ?', a: k1, hint: 'Diviser par l\'écart type.' }], fin: 'Z = ' + num(k1) };
      if (lv === 2) {
        var up = Math.random() < .5, pct = up ? nArea(k1, 4) : nArea(-4, k1);
        return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Quel pourcentage de valeurs sont ' + (up ? 'supérieures à ' : 'inférieures à ') + x1 + '?'), steps: [
          { show: 'Z = ' + F(x1 + ' − ' + mu, sg), q: 'Z = ?', a: k1, hint: '(' + x1 + ' − ' + mu + ') ÷ ' + sg },
          { show: 'P(Z ' + (up ? '>' : '<') + ' ' + num(k1) + ')', q: 'Additionnez les pourcentages des bandes concernées. Quel pourcentage ?', a: pct, tol: 0.011, hint: 'Les bandes à partir de la moyenne vers l\'extérieur : 34,13, 13,59, 2,14, 0,13. Chaque côté totalise 50 %.' }], fin: pct + '%' };
      }
      var k2; do { k2 = R(-3, 3); } while (k2 === k1); var lo = Math.min(k1, k2), hi = Math.max(k1, k2), xl = mu + lo * sg, xh = mu + hi * sg, pc = nArea(lo, hi), N = pick([200, 500, 1000]);
      return { ex: 'μ = ' + mu + ', σ = ' + sg + '<br>' + he('Sur ' + N + ', combien ont une valeur comprise entre ' + xl + ' Pour ' + xh + '?'), steps: [
        { show: 'Z₁ = ' + F(xl + ' − ' + mu, sg), q: 'Z de ' + xl + ' = ?', a: lo, hint: '(' + xl + ' − ' + mu + ') ÷ ' + sg },
        { show: 'Z₂ = ' + F(xh + ' − ' + mu, sg), q: 'Z de ' + xh + ' = ?', a: hi, hint: '(' + xh + ' − ' + mu + ') ÷ ' + sg },
        { show: 'P(' + num(lo) + ' < Z < ' + num(hi) + ')', q: 'Quel pourcentage se situe entre les deux valeurs ?', a: pc, tol: 0.011, hint: 'Additionnez les bandes comprises entre ' + num(lo) + ' Pour ' + num(hi) + ' : 34,13 à côté du centre, puis 13,59, 2,14.' },
        { show: N + ' × ' + pc + '%', q: 'Environ combien de personnes cela représente-t-il ?', a: Math.round(N * pc / 100), tol: 1.01, hint: N + ' × ' + pc + ' ÷ 100, puis arrondir.' }], fin: '≈ ' + Math.round(N * pc / 100) };
    } });

  T.push({ id: 'handasit', em: '✖', name: 'Suite géométrique', grade: '', bg: 1, q: ['35472', '35571'],
    lesson: [
      { m: '3, 6, 12, 24, ...', t: 'Dans une suite géométrique, on multiplie par le même nombre à chaque fois. Ici, on multiplie par deux.' },
      { m: 'a₁ = 3 &nbsp; q = ' + M('2'), t: 'Le nombre par lequel on multiplie s\'appelle q, la raison. On le trouve en divisant un terme par le précédent.' },
      { m: 'a<sub>n</sub> = a₁ · q<sup>' + M('n − 1') + '</sup>', t: 'Le n-ième terme : le premier terme multiplié par q puissance n moins un. Comme dans une suite arithmétique, il y a n moins un pas.' },
      { m: 'a₆ = 3 · 2⁵ = 3 · 32 = <b class="ok">96</b>', t: 'Le sixième terme : trois fois deux puissance cinq, soit trente-deux. Quatre-vingt-seize.' },
      { m: 'S<sub>n</sub> = ' + F('a₁(q<sup>n</sup> − 1)', 'q − 1'), t: 'Et la formule de la somme : le premier terme multiplié par q puissance n moins un, divisé par q moins un.' }
    ],
    gen: function (lv) {
      var a1 = nz(-5, 6), q = pick([2, 3, -2, 2, 3]), n = R(3, q === 3 || q === -3 ? 5 : 7), qn1 = Math.pow(q, n - 1);
      if (lv === 1) return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>a<sub>' + n + '</sub> = ?', steps: [
        { show: 'a<sub>' + n + '</sub> = ' + num(a1) + ' · ' + p(q) + '<sup>' + M(n + ' − 1') + '</sup>', q: 'Quel est l\'exposant ? ' + n + ' − 1 = ?', a: n - 1, hint: 'Le numéro du terme moins un.' },
        { show: p(q) + '<sup>' + (n - 1) + '</sup>', q: p(q) + ' à la puissance ' + (n - 1) + ' = ?', a: qn1, hint: q < 0 ? 'Un exposant pair donne un résultat positif, un exposant impair donne un résultat négatif.' : 'Multipliez ' + q + ' lui-même.' },
        { show: num(a1) + ' · ' + p(qn1), q: 'a' + n + ' = ?', a: a1 * qn1, hint: 'Multiplication.' }], fin: 'a<sub>' + n + '</sub> = ' + num(a1 * qn1) };
      if (lv === 2) {
        var k = R(3, 4), ak = a1 * Math.pow(q, k - 1);
        return { ex: 'a₁ = ' + num(a1) + ', a<sub>' + k + '</sub> = ' + num(ak) + '<br>' + he('Quelle est la raison q ?'), steps: [
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + F(num(ak), num(a1)), q: 'q puissance ' + (k - 1) + ' = ?', a: Math.pow(q, k - 1), hint: num(ak) + ' ÷ ' + p(a1) },
          { show: 'q<sup>' + (k - 1) + '</sup> = ' + num(Math.pow(q, k - 1)), q: 'q = ?' + (k - 1 === 2 ? ' (s\'il y a deux réponses, saisissez la positive)' : ''), a: k - 1 === 2 ? Math.abs(q) : q, hint: 'Quel nombre élevé à la puissance ' + (k - 1) + ' donne ' + num(Math.pow(q, k - 1)) + '?' }], fin: 'q = ' + num(k - 1 === 2 ? Math.abs(q) : q) };
      }
      var qn = Math.pow(q, n), S = a1 * (qn - 1) / (q - 1);
      return { ex: 'a₁ = ' + num(a1) + ', q = ' + num(q) + '<br>' + he('Somme ' + n + ' premiers termes ?'), steps: [
        { show: p(q) + '<sup>' + n + '</sup>', q: p(q) + ' à la puissance ' + n + ' = ?', a: qn, hint: 'Multipliez ' + p(q) + ' par lui-même ' + n + ' fois.' },
        { show: 'S = ' + F(num(a1) + '·(' + M(num(qn) + ' − 1') + ')', p(q) + ' − 1'), q: num(qn) + ' − 1 = ?', a: qn - 1, hint: 'Soustraction.' },
        { show: 'S = ' + F(num(a1 * (qn - 1)), num(q - 1)), q: 'S = ?', a: S, hint: num(a1) + ' × ' + p(qn - 1) + ' ÷ ' + p(q - 1) }], fin: 'S = ' + num(S) };
    } });

  T.push({ id: 'sinusim', em: '🔺', name: 'Loi des sinus, loi des cosinus et aire d\'un triangle', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'S = ½ · a · b · sin γ', t: 'L\'aire de n\'importe quel triangle, pas seulement rectangle : la moitié, multipliée par deux côtés, multipliée par le sinus de l\'angle compris entre eux.' },
      { m: '½ · 6 · 8 · sin 30° = ½ · 48 · 0.5 = <b class="ok">12</b>', t: 'Par exemple, des côtés de six et huit avec un angle de trente degrés entre eux. Le sinus de trente est un demi. L\'aire : douze.' },
      { m: 'c² = a² + b² − 2ab·cos γ', t: 'La loi des cosinus permet de trouver un troisième côté lorsqu\'on connaît deux côtés et l\'angle compris entre eux. C\'est Pythagore avec une correction : moins deux a b cos gamma.' },
      { m: F('a', 'sin α') + ' = ' + F('b', 'sin β') + ' = 2R', t: 'Et la loi des sinus : chaque côté divisé par le sinus de l\'angle opposé est toujours le même nombre. C\'est ainsi qu\'on trouve un côté si l\'on connaît deux angles et un côté.' },
      { m: 'b = ' + F('a · sin β', 'sin α'), t: 'Réarrangez : b est égal à a fois sin bêta, divisé par sin alpha. Calculatrice en mode degrés.' }
    ],
    gen: function (lv) {
      var a = R(4, 15), b = R(4, 15), g = R(25, 140);
      if (lv === 1) {
        var sg = r3(sinD(g)), area = 0.5 * a * b * sinD(g);
        return { ex: he('Côtés ' + a + ' et ' + b + ', et l\'angle compris entre eux ' + g + '° . Quelle est l\'aire du triangle ?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
          { show: 'sin ' + g + '°', q: 'À la calculatrice : sin ' + g + '° ≈ ? (3 chiffres)', a: sg, tol: 0.0015, hint: 'Mode degrés (DEG).' },
          { show: '½ · ' + a + ' · ' + b + ' · ' + sg, q: 'L\'aire ≈ ?', a: r1(area), tol: 0.11, hint: a + ' × ' + b + ' ÷ 2 × ' + sg }], fin: 'S ≈ ' + r1(area) };
      }
      if (lv === 2) {
        var cg = r3(cosD(g)), c2 = a * a + b * b - 2 * a * b * cosD(g);
        return { ex: he('Côtés ' + a + ' et ' + b + ', et l\'angle compris entre eux ' + g + '°. Quelle est la longueur du troisième côté ?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
          { show: M(a + '² + ' + b + '²'), q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '2·' + a + '·' + b + '·cos ' + g + '°', q: '2 × ' + a + ' × ' + b + ' × cos ' + g + '° ≈ ? (un chiffre)', a: r1(2 * a * b * cosD(g)), tol: Math.max(0.15, a * b * 0.003), hint: 'cos ' + g + '° ≈ ' + cg + '. Si l\'angle est supérieur à 90°, on obtient un nombre négatif.' },
          { show: 'c = √(' + (a * a + b * b) + ' − ' + p(r1(2 * a * b * cosD(g))) + ')', q: 'c ≈ ?', a: r1(Math.sqrt(c2)), tol: 0.15, hint: 'Soustrayez, puis prenez la racine carrée.' }], fin: 'c ≈ ' + r1(Math.sqrt(c2)) };
      }
      var al = R(30, 80), be = R(30, 150 - al), sa = r3(sinD(al)), sb = r3(sinD(be)), bb = a * sinD(be) / sinD(al);
      return { ex: he('Dans un triangle : a = ' + a + ', α = ' + al + '°, β = ' + be + '°. Quelle est la longueur de b ?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
        { show: 'sin ' + al + '°', q: 'sin ' + al + '° ≈ ? (3 chiffres)', a: sa, tol: 0.0015, hint: 'À la calculatrice, en mode degrés.' },
        { show: 'sin ' + be + '°', q: 'sin ' + be + '° ≈ ? (3 chiffres)', a: sb, tol: 0.0015, hint: 'À la calculatrice.' },
        { show: 'b = ' + F(a + ' · ' + sb, sa), q: 'b ≈ ?', a: r1(bb), tol: 0.11, hint: a + ' × ' + sb + ' ÷ ' + sa }], fin: 'b ≈ ' + r1(bb) };
    } });

  // ---------- סבב 6: השלמות ל-4 יח"ל ----------
  T.push({ id: 'tnua', em: '🚗', name: 'Problèmes de mouvement et de travail', grade: '', bg: 1, q: ['35172'],
    lesson: [
      { m: 'd = v · t', t: 'Les problèmes de mouvement reposent sur une seule formule : distance égale vitesse multipliée par temps. Si l\'une des trois grandeurs manque, on la calcule à partir des deux autres.' },
      { m: '240 ' + he('km') + ' ÷ 80 ' + he('km/h') + ' = <b class="ok">3</b> ' + he('Heures'), t: 'Deux cent quarante kilomètres à une vitesse de quatre-vingts : le temps est la distance divisée par la vitesse, soit trois heures.' },
      { m: '🚗 → ← 🚙<br>v₁ + v₂', t: 'Deux voitures qui roulent l\'une vers l\'autre : la distance qui les sépare diminue de la somme de leurs vitesses. On divise donc la distance par la somme.' },
      { m: '🚗 → 🚙 →<br>v₁ − v₂', t: 'Et si l\'une rattrape l\'autre dans le même sens, la distance diminue de la différence de leurs vitesses.' },
      { m: he('Travail : ') + F(1, 3) + ' + ' + F(1, 6) + ' = ' + F(1, 2) + ' → <b class="ok">2</b> ' + he('Heures'), t: 'Dans les problèmes de travail, on calcule la part de travail effectuée en une heure. Quelqu\'un qui termine en trois heures fait un tiers par heure. Quelqu\'un qui termine en six heures fait un sixième. Ensemble, ils font une moitié par heure, donc ils termineront en deux heures.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var v = pick([40, 50, 60, 80, 90, 100]), t = R(2, 6), d = v * t, dv = pick([10, 20]), t2 = d / (v + dv);
        if (Math.abs(t2 * 2 - Math.round(t2 * 2)) > 1e-9) return this.gen(1);
        return { ex: he('Une voiture a parcouru ' + d + ' km à ' + v + ' km/h. Combien de temps a-t-elle roulé ? Et combien de temps aurait-elle roulé à une vitesse supérieure de ' + dv + ' km/h ?'), steps: [
          { show: 't = ' + F(d, v), q: 'Le temps en heures = ?', a: t, hint: 'Distance divisée par vitesse.' },
          { show: 'v = ' + v + ' + ' + dv, q: 'Quelle est la nouvelle vitesse ?', a: v + dv, hint: 'Addition.' },
          { show: 't = ' + F(d, v + dv), q: 'Le nouveau temps en heures = ? (les demi-heures sont acceptées, p. ex. 2,5)', a: t2, hint: d + ' ÷ ' + (v + dv) }], fin: t + ' → ' + t2 + ' ' + he('Heures') };
      }
      if (lv === 2) {
        var v1 = pick([40, 50, 60, 70, 80]), v2 = pick([30, 40, 50, 60, 90]), tt = pick([1.5, 2, 2.5, 3, 4]), D = (v1 + v2) * tt;
        return { ex: he('Deux voitures partent l\'une vers l\'autre depuis deux villes distantes de ' + D + ' km, à des vitesses de ' + v1 + ' et ' + v2 + ' km/h. Quand se rencontreront-elles, et quelle distance la première a-t-elle parcourue ?'), steps: [
          { show: v1 + ' + ' + v2, q: 'De combien la distance qui les sépare diminue-t-elle chaque heure ?', a: v1 + v2, hint: 'Roulant l\'une vers l\'autre : additionnez les vitesses.' },
          { show: 't = ' + F(D, v1 + v2), q: 'Au bout de combien d\'heures se rencontreront-elles ?', a: tt, hint: D + ' ÷ ' + (v1 + v2) },
          { show: v1 + ' · ' + tt, q: 'Combien de km la première a-t-elle parcourus ?', a: v1 * tt, hint: 'Vitesse multipliée par temps.' }], fin: tt + ' ' + he('Heures') + ' · ' + v1 * tt + ' ' + he('km') };
      }
      var pr = pick([[3, 6], [4, 12], [6, 12], [2, 6], [4, 4], [10, 15], [12, 6], [20, 30], [6, 3], [5, 20], [12, 4]]), A = pr[0], B = pr[1], tot = A * B / (A + B), g = gcd(A + B, A * B);
      return { ex: he('L\'ouvrier A termine un travail en ' + A + ' heures, et l\'ouvrier B en ' + B + ' heures. Combien d\'heures leur faudra-t-il ensemble ?'), steps: [
        { show: F(1, A), q: 'Quelle part du travail l\'ouvrier A fait-il en une heure ? (fraction)', a: 1 / A, fr: [1, A], hint: 'Un divisé par ' + A + '.' },
        { show: F(1, B), q: 'Et l\'ouvrier B ? (fraction)', a: 1 / B, fr: [1, B], hint: 'Un divisé par ' + B + '.' },
        { show: F(1, A) + ' + ' + F(1, B), q: 'Quelle part font-ils ensemble en une heure ? (fraction simplifiée)', a: (A + B) / (A * B), fr: [(A + B) / g, A * B / g], hint: 'Dénominateur commun ' + A * B / gcd(A, B) + '.' },
        { show: 't = 1 ÷ ' + F((A + B) / g, A * B / g), q: 'En combien d\'heures termineront-ils ? (inverser la fraction)', a: tot, hint: 'S\'ils font ' + (A + B) / g + '/' + A * B / g + ' par heure, le temps est ' + A * B / g + '/' + (A + B) / g + '.' }], fin: tot + ' ' + he('Heures') };
    } });

  var BOX = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [6, 6, 7], [2, 10, 11], [3, 4, 12]];
  T.push({ id: 'merchav', em: '📦', name: 'Trigonométrie dans l\'espace : la boîte', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 160" class="mx-svg" aria-hidden="true"><path d="M30 130 L150 130 L190 100 L70 100 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M30 130 L30 50 M150 130 L150 50 M190 100 L190 20 M70 100 L70 20 M30 50 L150 50 L190 20 L70 20 Z" fill="none" stroke="#86c5e6" stroke-width="2"/><line x1="30" y1="130" x2="190" y2="100" stroke="#7fd1a8" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="30" y1="130" x2="190" y2="20" stroke="#dcb769" stroke-width="3"/></svg>', t: 'Une boîte ressemble à une boîte à chaussures : longueur, largeur et hauteur. La ligne verte est la diagonale de la base. La ligne dorée est la diagonale de la boîte, d\'un coin à l\'autre à travers l\'espace.' },
      { m: he('Diagonale de la base :') + ' √(a² + b²)', t: 'La diagonale de la base est l\'hypoténuse d\'un triangle rectangle posé au sol, donc par Pythagore : la racine carrée de a au carré plus b au carré.' },
      { m: he('Diagonale de la boîte :') + ' √(a² + b² + c²)', t: 'Et la diagonale de la boîte est l\'hypoténuse d\'un triangle vertical : la diagonale de la base et la hauteur. On obtient la racine carrée de la somme des trois carrés.' },
      { m: '2 × 3 × 6 → √(4 + 9 + 36) = √49 = <b class="ok">7</b>', t: 'Par exemple, une boîte de deux sur trois sur six : quatre plus neuf plus trente-six, soit quarante-neuf. La racine carrée est sept.' },
      { m: 'tan α = ' + F(he('Altitude'), he('Diagonale de la base')), t: 'Et l\'angle entre la diagonale de la boîte et la base : dans le triangle vertical, la hauteur est le côté opposé et la diagonale de la base le côté adjacent. La tangente de l\'angle est donc la hauteur divisée par la diagonale de la base.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), k = R(1, 2), a = t[0] * k, b = t[1] * k;
        return { ex: he('La base de la boîte mesure ' + a + ' sur ' + b + '. Quelle est la longueur de la diagonale de la base ?'), steps: [
          { show: a + '² + ' + b + '²', q: a + '² + ' + b + '² = ?', a: a * a + b * b, hint: (a * a) + ' + ' + (b * b) },
          { show: '√' + (a * a + b * b), q: 'Diagonale de la base = ?', a: t[2] * k, hint: 'Racine carrée.' }], fin: t[2] * k };
      }
      if (lv === 2) {
        var bx = pick(BOX), m = R(1, 2), s = bx.map(function (x) { return x * m; }).sort(function () { return Math.random() - .5; });
        var ab = s[0] * s[0] + s[1] * s[1], all = ab + s[2] * s[2];
        return { ex: he('Une boîte ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' (hauteur ' + s[2] + '). Quelle est la longueur de la diagonale de la boîte ?'), steps: [
          { show: s[0] + '² + ' + s[1] + '²', q: 'D\'abord la base : ' + s[0] + '² + ' + s[1] + '² = ?', a: ab, hint: 'Les carrés de la longueur et de la largeur.' },
          { show: ab + ' + ' + s[2] + '²', q: 'Ajoutez le carré de la hauteur. Combien ?', a: all, hint: ab + ' + ' + s[2] * s[2] },
          { show: '√' + all, q: 'Diagonale de la boîte = ?', a: Math.round(Math.sqrt(all)), hint: 'Racine carrée de ' + all + '.' }], fin: Math.round(Math.sqrt(all)) };
      }
      var A = R(3, 12), B2 = R(3, 12), H = R(2, 15), dg = Math.sqrt(A * A + B2 * B2), tn = H / r1(dg), ang = Math.atan(H / dg) / DEG;
      return { ex: he('Une boîte ' + A + ' × ' + B2 + ', hauteur ' + H + '. Quel est l\'angle entre la diagonale de la boîte et la base ?') + '<br>' + he('(un chiffre après la virgule)'), steps: [
        { show: 'd = √(' + A + '² + ' + B2 + '²)', q: 'Diagonale de la base ≈ ? (un chiffre)', a: r1(dg), tol: 0.051, hint: 'Racine carrée de ' + (A * A + B2 * B2) + '.' },
        { show: 'tan α = ' + F(H, r1(dg)), q: 'tan α ≈ ? (3 chiffres)', a: r3(tn), tol: 0.004, hint: H + ' ÷ ' + r1(dg) },
        { show: 'α = tan⁻¹(' + r3(tn) + ')', q: 'α ≈ ? (degrés)', a: r1(ang), tol: 0.25, hint: 'À la calculatrice : Shift, puis tan.' }], fin: 'α ≈ ' + r1(ang) + '°' };
    } });

  T.push({ id: 'rationalit', em: '🎢', name: 'Fonction rationnelle : domaine et asymptotes', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = ' + F('2x + 1', 'x − 3'), t: 'Une fonction rationnelle est une fraction de deux expressions. Première chose à vérifier : là où le dénominateur est nul, car on ne peut pas diviser par zéro.' },
      { m: 'x − 3 ≠ 0 → x ≠ <b class="ok">3</b>', t: 'Le dénominateur est nul lorsque x vaut trois. Le domaine est donc tous les x sauf trois.' },
      { m: he('Asymptote verticale :') + ' x = 3', t: 'Au voisinage de trois, la courbe monte ou descend brutalement sans jamais toucher la droite. La droite d\'équation x = 3 est appelée asymptote verticale.' },
      { m: he('Asymptote horizontale :') + ' y = ' + F(2, 1) + ' = <b class="ok">2</b>', t: 'Et lorsque x devient très grand, la courbe se rapproche d\'une droite horizontale. Quand les puissances au numérateur et au dénominateur sont égales, c\'est le coefficient de x au numérateur divisé par celui du dénominateur. Ici, deux.' },
      { m: he('Points d\'intersection avec l\'axe des abscisses :') + ' 2x + 1 = 0 → x = −' + F(1, 2), t: 'L\'abscisse à l\'origine (intersection avec l\'axe des x) : une fraction est nulle seulement lorsque son numérateur est nul. Deux x plus un égale zéro, donc x égale moins un demi.' }
    ],
    gen: function (lv) {
      var c = nz(-6, 6), a = lv === 1 ? 0 : nz(-4, 5), b = nz(-9, 9);
      if (a * c + b === 0) b++;
      var top = a ? lin(a, b) : num(b), den = lin(1, -c), ex = 'f(x) = ' + F(top, den);
      if (lv === 1) return { ex: ex + '<br>' + he('Quel x n\'appartient pas au domaine ?'), steps: [
        { show: den + ' = 0', q: 'Quand le dénominateur est-il nul ? x = ?', a: c, hint: 'Résoudre ' + den + ' = 0.' }], fin: 'x ≠ ' + num(c) };
      var st = [
        { show: den + ' = 0', q: 'L\'asymptote verticale : x = ?', a: c, hint: 'Là où le dénominateur est nul.' },
        { show: 'y = ' + F(num(a), 1), q: 'L\'asymptote horizontale : y = ?', a: a, hint: 'Le coefficient de x au numérateur divisé par le coefficient de x au dénominateur (1).' }];
      if (lv === 3) {
        st.push({ show: lin(a, b) + ' = 0', q: 'Abscisse à l\'origine : x = ? (une fraction est acceptée)', a: -b / a, hint: 'Le numérateur est nul. x = ' + num(-b) + ' ÷ ' + p(a) + '.' });
        st.push({ show: 'f(0) = ' + F(num(b), num(-c)), q: 'Ordonnée à l\'origine : f(0) = ? (une fraction est acceptée)', a: b / -c, hint: 'Remplacer par 0 : ' + num(b) + ' ÷ ' + p(-c) + '.' });
      }
      return { ex: ex + '<br>' + he(lv === 2 ? 'Quelles sont les asymptotes ?' : 'Asymptotes et intersections avec les axes'), steps: st, fin: 'x = ' + num(c) + ' · y = ' + num(a) };
    } });

  T.push({ id: 'shoresh-f', em: '🌱', name: 'Fonction racine carrée : domaine et dérivée', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = √(2x − 6)', t: 'Dans une fonction racine carrée, ce qui se trouve sous la racine ne peut pas être négatif.' },
      { m: '2x − 6 ≥ 0 → x ≥ <b class="ok">3</b>', t: 'Le domaine est donc : deux x moins six est supérieur ou égal à zéro. x est supérieur ou égal à trois.' },
      { m: '(√u)′ = ' + F('u′', '2√u'), t: 'La dérivée d\'une racine carrée : la dérivée de ce qui est sous la racine, divisée par le double de la racine.' },
      { m: 'f′(x) = ' + F(2, '2√(2x − 6)') + ' = ' + F(1, '√(2x − 6)'), t: 'Ici, la dérivée de ce qui est sous la racine vaut deux. Deux divisé par le double de la racine : un divisé par la racine.' },
      { m: 'f′(5) = ' + F(1, '√4') + ' = <b class="ok">½</b>', t: 'Et pour x égal à cinq : sous la racine on obtient quatre, la racine vaut deux, et la dérivée vaut un demi.' }
    ],
    gen: function (lv) {
      var a = R(1, 5), x0 = R(-6, 4), b = -a * x0;
      var ex = 'f(x) = √(' + lin(a, b) + ')';
      if (lv === 1) return { ex: ex + '<br>' + he('Quel est le domaine de définition ?'), steps: [
        { show: lin(a, b) + ' ≥ 0', q: 'x ≥ ?', a: x0, hint: 'Résoudre ' + lin(a, b) + ' = 0.' }], fin: 'x ≥ ' + num(x0) };
      var r = R(1, 6), xp = x0 + 0, inside = r * r; // מחפשים x שבו בפנים ריבוע שלם
      var xv = (inside - b) / a; if (!Number.isInteger(xv)) { a = 1; b = -x0; ex = 'f(x) = √(' + lin(1, b) + ')'; xv = inside - b; }
      if (lv === 2) return { ex: ex + '<br>f(' + num(xv) + ') = ?', steps: [
        { show: lin(a, b).replace('x', '·' + p(xv)).replace(/^·/, ''), q: 'Que obtient-on sous la racine ?', a: inside, hint: 'Remplacez ' + num(xv) + ' à la place de x.' },
        { show: '√' + inside, q: 'f(' + num(xv) + ') = ?', a: r, hint: 'Racine carrée.' }], fin: 'f(' + num(xv) + ') = ' + r };
      return { ex: ex + '<br>f′(' + num(xv) + ') = ?', steps: [
        { show: 'f′(x) = ' + F(M(String(a)), '2√(' + lin(a, b) + ')'), q: 'Quelle est la dérivée de ce qui est sous la racine ?', a: a, hint: 'La dérivée de ' + lin(a, b) + '.' },
        { show: '√(' + lin(a, b) + ') , x = ' + num(xv), q: 'Quelle est la valeur de la racine lorsque x = ' + num(xv) + '?', a: r, hint: 'Sous la racine, on obtient ' + inside + '.' },
        { show: "f′(" + num(xv) + ') = ' + F(a, '2·' + r), q: 'f′(' + num(xv) + ') = ? (une fraction est acceptée)', a: a / (2 * r), hint: a + ' ÷ ' + (2 * r) }], fin: "f′ = " + fracVal(a, 2 * r) };
    } });

  T.push({ id: 'etz', em: '🌳', name: 'Probabilités : arbres pondérés et probabilité conditionnelle', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: 'P(A ' + he('et aussi') + ' B) = P(A) · P(B)', t: 'Lorsque deux événements se succèdent, sans que l\'un influence l\'autre, la probabilité que les deux se réalisent est le produit de leurs probabilités.' },
      { m: '<svg viewBox="0 0 220 130" class="mx-svg" aria-hidden="true"><g stroke="#86c5e6" stroke-width="2" fill="none"><path d="M20 65 L90 30 M20 65 L90 100 M100 30 L170 12 M100 30 L170 48 M100 100 L170 82 M100 100 L170 118"/></g><g fill="#eef1f8" font-size="11"><text x="40" y="38">0.6</text><text x="40" y="100">0.4</text><text x="125" y="14">0.5</text><text x="125" y="52">0.5</text><text x="125" y="86">0.25</text><text x="125" y="124">0.75</text><text x="92" y="26">A</text><text x="92" y="114">A′</text><text x="174" y="16">B</text><text x="174" y="86">B</text></g></svg>', t: 'Dans un arbre pondéré, chaque branche porte une probabilité. Pour calculer un chemin, on multiplie le long des branches. Pour combiner plusieurs chemins, on additionne.' },
      { m: 'P(B) = 0.6·0.5 + 0.4·0.25 = 0.3 + 0.1 = <b class="ok">0.4</b>', t: 'Ici, deux chemins mènent à B : par A, zéro virgule six fois un demi, et par non-A, zéro virgule quatre fois un quart. Au total, zéro virgule quatre.' },
      { m: 'P(A | B) = ' + F('P(A ∩ B)', 'P(B)') + ' = ' + F('0.3', '0.4') + ' = <b class="ok">0.75</b>', t: 'Probabilité conditionnelle : si l\'on sait que B s\'est produit, quelle est la chance que ce soit par A ? Le chemin A et B, divisé par tout B. Trois quarts.' },
      { m: he('Sans remise :') + ' ' + F(3, 5) + ' · ' + F(2, 4), t: 'Et lorsqu\'on tire sans remise, il reste une boule de moins à la deuxième étape. Les probabilités changent donc.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var p1 = R(1, 9) / 10, p2 = R(1, 9) / 10;
        return { ex: he('La probabilité de pluie dimanche est ' + p1 + ', et lundi ' + p2 + ' (indépendants). Quelle est la probabilité que les deux jours soient sans pluie ?'), steps: [
          { show: '1 − ' + p1, q: 'La probabilité qu\'il ne pleuve pas dimanche ?', a: r2(1 - p1), hint: 'Un moins la probabilité de pluie.' },
          { show: '1 − ' + p2, q: 'Et lundi ?', a: r2(1 - p2), hint: 'Un moins.' },
          { show: r2(1 - p1) + ' · ' + r2(1 - p2), q: 'Les deux sans pluie = ?', a: r2((1 - p1) * (1 - p2)), hint: 'Multiplier le long des branches.' }], fin: r2((1 - p1) * (1 - p2)) };
      }
      if (lv === 2) {
        var rd = R(2, 6), bl = R(2, 6), n = rd + bl, g = gcd(rd * (rd - 1), n * (n - 1));
        return { ex: he('Un sac contient ' + rd + ' boules rouges et ' + bl + ' boules bleues. On tire deux boules sans remise. Quelle est la probabilité que les deux soient rouges ?'), steps: [
          { show: F(rd, n), q: 'La probabilité que la première soit rouge ? (fraction)', a: rd / n, fr: [rd / gcd(rd, n), n / gcd(rd, n)], hint: rd + ' sur ' + n + '.' },
          { show: F(rd - 1, n - 1), q: 'Si la première est rouge, la probabilité que la deuxième soit aussi rouge ? (fraction)', a: (rd - 1) / (n - 1), fr: [(rd - 1) / gcd(rd - 1, n - 1), (n - 1) / gcd(rd - 1, n - 1)], hint: 'Temps restant : ' + (rd - 1) + ' rouges sur ' + (n - 1) + '.' },
          { show: F(rd, n) + ' · ' + F(rd - 1, n - 1), q: 'Les deux rouges = ? (fraction simplifiée)', a: rd * (rd - 1) / (n * (n - 1)), fr: [rd * (rd - 1) / g, n * (n - 1) / g], hint: 'Numérateur fois numérateur, dénominateur fois dénominateur.' }], fin: fracVal(rd * (rd - 1), n * (n - 1)) };
      }
      var pA = pick([0.2, 0.4, 0.5, 0.6, 0.8]), pBA = pick([0.25, 0.5, 0.75, 0.1, 0.9]), pBn = pick([0.25, 0.5, 0.1, 0.2]);
      var ab = r3(pA * pBA), nb = r3((1 - pA) * pBn), pb = r3(ab + nb), cond = ab / pb;
      return { ex: he('Sur ' + Math.round(pA * 100) + ' % des jours, il y a un contrôle. Un jour avec contrôle, la probabilité d\'être en retard est ' + pBA + ', et un jour sans contrôle ' + pBn + '. Un élève arrive en retard. Quelle est la probabilité qu\'il y ait eu un contrôle ?'), steps: [
        { show: pA + ' · ' + pBA, q: 'Contrôle et aussi en retard = ?', a: ab, tol: 0.0006, hint: 'Multiplier le long de la branche.' },
        { show: r2(1 - pA) + ' · ' + pBn, q: 'Pas de contrôle et aussi en retard = ?', a: nb, tol: 0.0006, hint: 'La deuxième branche : ' + r2(1 - pA) + ' fois ' + pBn + '.' },
        { show: ab + ' + ' + nb, q: 'La probabilité totale d\'être en retard ?', a: pb, tol: 0.0006, hint: 'Additionner les deux chemins.' },
        { show: F(ab, pb), q: 'La probabilité qu\'il y ait eu un contrôle, sachant que l\'élève était en retard ? (2 chiffres)', a: r2(cond), tol: 0.0051, hint: ab + ' ÷ ' + pb }], fin: '≈ ' + r2(cond) };
    } });

  T.push({ id: 'trig-nigzeret', em: '〰️', name: 'Dérivée de sin et cos', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '(sin x)′ = cos x<br>(cos x)′ = −sin x', t: 'Deux règles à retenir : la dérivée du sinus est le cosinus. La dérivée du cosinus est moins le sinus.' },
      { m: '(sin ' + M('3') + 'x)′ = ' + M('3') + 'cos 3x', t: 'Quand il y a un nombre dans la parenthèse, il sort et se multiplie. C\'est la règle de la chaîne.' },
      { m: '(5cos 2x)′ = 5 · (−2 sin 2x) = <b class="ok">−10 sin 2x</b>', t: 'Cinq cosinus de deux x : le cosinus devient moins sinus, le deux sort. Cinq fois moins deux, moins dix.' },
      { m: 'sin 0 = 0 &nbsp; cos 0 = 1', t: 'Et il est utile de retenir : en zéro, le sinus vaut zéro et le cosinus vaut un. Cela facilite le calcul.' }
    ],
    gen: function (lv) {
      var a = nz(-6, 6), b = R(2, 6), fa = function (k) { return (k === 1 ? '' : k === -1 ? '−' : num(k)); };
      if (lv === 1) return { ex: 'f(x) = ' + fa(a) + 'sin ' + b + 'x<br>f′(x) = ?·cos ' + b + 'x', steps: [
        { show: p(a) + '·' + M(b) + '·cos ' + b + 'x', q: 'Quel est le coefficient devant cos ' + b + 'x?', a: a * b, hint: num(a) + ' × ' + b }], fin: "f′(x) = " + fa(a * b) + 'cos ' + b + 'x' };
      if (lv === 2) return { ex: 'f(x) = ' + fa(a) + 'cos ' + b + 'x<br>f′(x) = ?·sin ' + b + 'x', steps: [
        { show: p(a) + '·(−' + b + ' sin ' + b + 'x)', q: 'Quel est le coefficient devant sin ' + b + 'x ? (attention au signe moins)', a: -a * b, hint: 'La dérivée de cos est moins sin. ' + num(a) + ' × (−' + b + ')' }], fin: "f′(x) = " + fa(-a * b) + 'sin ' + b + 'x' };
      var c = nz(-6, 6);
      return { ex: 'f(x) = ' + fa(a) + 'sin x ' + (c < 0 ? '− ' : '+ ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'cos x<br>f′(0) = ?', steps: [
        { show: "f′(x) = " + fa(a) + 'cos x ' + M((c < 0 ? '+ ' : '− ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'sin x'), q: 'Dans la dérivée : quel est le coefficient devant cos x ?', a: a, hint: 'La dérivée de sin est cos, et le coefficient reste.' },
        { show: "f′(0) = " + num(a) + '·cos 0 − ' + p(c) + '·sin 0', q: 'Remplacer x par 0 (cos 0 = 1, sin 0 = 0). f′(0) = ?', a: a, hint: 'Le terme en sin disparaît.' }], fin: "f′(0) = " + num(a) };
    } });

  // ---------- סבב 7: 5 יח"ל ----------
  function vec(v) { return '(' + v.map(num).join(', ') + ')'; }
  T.push({ id: 'vektor', em: '➡️', name: 'Vecteurs', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'u = (2, 3, 6)', t: 'Un vecteur est une flèche : il a une direction et une longueur. Dans l\'espace, on l\'écrit avec trois nombres : le déplacement selon x, y et z.' },
      { m: '(1, 2, 3) + (4, 0, −1) = (5, 2, 2)', t: 'Addition de vecteurs : on additionne chaque composante séparément. Un plus quatre, deux plus zéro, trois plus moins un.' },
      { m: '|u| = √(2² + 3² + 6²) = √49 = <b class="ok">7</b>', t: 'La longueur d\'un vecteur, c\'est Pythagore en trois dimensions : la racine carrée de la somme des carrés. Ici, cela donne sept.' },
      { m: 'u · v = x₁x₂ + y₁y₂ + z₁z₂', t: 'Produit scalaire : on multiplie composante par composante, puis on additionne. On obtient un nombre, pas un vecteur.' },
      { m: 'u · v = 0 → u ⊥ v', t: 'Si le produit scalaire est nul, les vecteurs sont perpendiculaires.' },
      { m: 'cos θ = ' + F('u · v', '|u| · |v|'), t: 'Et l\'angle entre deux vecteurs : le produit scalaire divisé par le produit des longueurs. C\'est le cosinus de l\'angle.' }
    ],
    gen: function (lv) {
      function rv() { return [R(-6, 6), R(-6, 6), R(-6, 6)]; }
      if (lv === 1) {
        var u = rv(), v = rv(), s = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
        return { ex: 'u = ' + vec(u) + ', v = ' + vec(v) + '<br>u + v = ?', steps: ['x', 'y', 'z'].map(function (c, i) { return { show: M(num(u[i]) + ' + ' + p(v[i])), q: 'La composante ' + c + ' de la somme ?', a: s[i], hint: 'Additionner les composantes selon ' + c + '.' }; }), fin: vec(s) };
      }
      function bv() { var b = pick(BOX).slice(), m = R(1, 2); b = b.map(function (x) { return x * m * (Math.random() < .5 ? -1 : 1); }); return b.sort(function () { return Math.random() - .5; }); }
      if (lv === 2) {
        var w = bv(), sq = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        return { ex: 'u = ' + vec(w) + '<br>|u| = ?', steps: [
          { show: M(p(w[0]) + '² + ' + p(w[1]) + '² + ' + p(w[2]) + '²'), q: 'Somme des carrés = ?', a: sq, hint: (w[0] * w[0]) + ' + ' + (w[1] * w[1]) + ' + ' + (w[2] * w[2]) },
          { show: '√' + sq, q: '|u| = ?', a: Math.round(Math.sqrt(sq)), hint: 'Racine carrée.' }], fin: '|u| = ' + Math.round(Math.sqrt(sq)) };
      }
      var a = bv(), b = bv(), dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], la = Math.round(Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])), lb = Math.round(Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2])), cs = dot / (la * lb), ang = Math.acos(cs) / DEG;
      return { ex: 'u = ' + vec(a) + ', v = ' + vec(b) + '<br>' + he('Quel est l\'angle entre les vecteurs ? (un chiffre)'), steps: [
        { show: 'u · v = ' + M(p(a[0]) + '·' + p(b[0]) + ' + ' + p(a[1]) + '·' + p(b[1]) + ' + ' + p(a[2]) + '·' + p(b[2])), q: 'u · v = ?', a: dot, hint: 'Multiplier composante par composante, puis additionner.' },
        { show: '|u| = √(' + p(a[0]) + '² + ' + p(a[1]) + '² + ' + p(a[2]) + '²)', q: '|u| = ?', a: la, hint: 'Racine carrée de la somme des carrés.' },
        { show: '|v| = √(' + p(b[0]) + '² + ' + p(b[1]) + '² + ' + p(b[2]) + '²)', q: '|v| = ?', a: lb, hint: 'Racine carrée de la somme des carrés.' },
        { show: 'cos θ = ' + F(num(dot), la + '·' + lb), q: 'cos θ ≈ ? (3 chiffres)', a: r3(cs), tol: 0.0015, hint: num(dot) + ' ÷ ' + la * lb },
        { show: 'θ = cos⁻¹(' + r3(cs) + ')', q: 'θ ≈ ? (degrés)', a: r1(ang), tol: 0.3, hint: 'À la calculatrice : Shift, puis cos.' }], fin: 'θ ≈ ' + r1(ang) + '°' };
    } });

  function cx(a, b) { return (a || !b ? num(a) : '') + (b ? (a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : ''); }
  T.push({ id: 'merukav', em: '🌀', name: 'Nombres complexes', grade: '', bg: 1, q: ['35572'],
    lesson: [
      { m: 'i² = −1', t: 'Aucun nombre ordinaire, élevé au carré, ne donne moins un. On a donc inventé un nouveau nombre, i, dont le carré vaut moins un.' },
      { m: 'z = ' + M('3') + ' + ' + M('4') + 'i', t: 'Un nombre complexe est une partie réelle plus une partie imaginaire. Ici, trois est la partie réelle, et quatre est la partie imaginaire.' },
      { m: '(3 + 4i) + (1 − 2i) = 4 + 2i', t: 'Pour l\'addition, on additionne le réel avec le réel et l\'imaginaire avec l\'imaginaire.' },
      { m: '(2 + i)(3 + 4i) = 6 + 8i + 3i + 4' + M('i²') + '<br>= 6 − 4 + 11i = <b class="ok">2 + 11i</b>', t: 'Pour la multiplication, on développe comme d\'habitude, et à la fin on se rappelle que i au carré vaut moins un. Quatre i au carré devient moins quatre.' },
      { m: '|3 + 4i| = √(3² + 4²) = <b class="ok">5</b>', t: 'Le module est la distance à l\'origine : la racine carrée de la somme des carrés. Comme Pythagore.' },
      { m: 'z̄ = 3 − 4i', t: 'Et le conjugué : on change le signe de la partie imaginaire. Un nombre multiplié par son conjugué donne toujours un nombre réel.' }
    ],
    gen: function (lv) {
      var a = R(-7, 7), b = nz(-7, 7), c = R(-7, 7), d = nz(-7, 7);
      if (lv === 1) {
        var minus = Math.random() < .4, re = minus ? a - c : a + c, im = minus ? b - d : b + d;
        return { ex: '(' + cx(a, b) + ')' + (minus ? ' − ' : ' + ') + '(' + cx(c, d) + ')', steps: [
          { show: M(num(a) + (minus ? ' − ' : ' + ') + p(c)), q: 'Partie réelle = ?', a: re, hint: 'Seulement les nombres sans i.' },
          { show: M('(' + num(b) + (minus ? ' − ' : ' + ') + p(d) + ')i'), q: 'Partie imaginaire (le coefficient de i) = ?', a: im, hint: 'Seulement les coefficients de i.' }], fin: cx(re, im) };
      }
      if (lv === 2) return { ex: '(' + cx(a, b) + ')(' + cx(c, d) + ')', steps: [
        { show: M(num(a) + '·' + p(c)) + ' + ' + p(b) + 'i·' + p(d) + 'i', q: 'D\'abord : ' + num(a) + ' × ' + p(c) + ' = ?', a: a * c, hint: 'Réel fois réel.' },
        { show: p(b) + '·' + p(d) + '·' + M('i²'), q: p(b) + 'i × ' + p(d) + 'i = ? (rappelez-vous que i² = −1, écrivez un nombre réel)', a: -b * d, hint: p(b) + ' × ' + p(d) + ' = ' + b * d + ', puis fois moins un.' },
        { show: M(num(a * c) + ' + ' + p(-b * d)), q: 'Partie réelle du résultat = ?', a: a * c - b * d, hint: 'Additionner les deux nombres réels.' },
        { show: '(' + M(num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c)) + ')i', q: 'Partie imaginaire = ?', a: a * d + b * c, hint: 'Les termes avec un seul i : ' + num(a) + '·' + p(d) + ' + ' + p(b) + '·' + p(c) + '.' }], fin: cx(a * c - b * d, a * d + b * c) };
      var t = pick(TRIPLES), k = R(1, 2), x = t[0] * k * (Math.random() < .5 ? -1 : 1), y = t[1] * k * (Math.random() < .5 ? -1 : 1);
      return { ex: 'z = ' + cx(x, y) + '<br>|z| = ? &nbsp; z · z̄ = ?', steps: [
        { show: 'z̄ = ' + cx(x, -y), q: 'Quel est le coefficient de i dans le conjugué z̄ ?', a: -y, hint: 'Changer le signe de la partie imaginaire.' },
        { show: p(x) + '² + ' + p(y) + '²', q: 'z · z̄ = ' + p(x) + '² + ' + p(y) + '² = ?', a: x * x + y * y, hint: 'Un nombre multiplié par son conjugué : la somme des carrés.' },
        { show: '|z| = √' + (x * x + y * y), q: '|z| = ?', a: t[2] * k, hint: 'Racine carrée.' }], fin: '|z| = ' + t[2] * k + ' · z·z̄ = ' + (x * x + y * y) };
    } });

  T.push({ id: 'logaritm', em: '🔍', name: 'Logarithmes et équations exponentielles', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'log₂ 8 = ?', t: 'Un logarithme pose une question : à quelle puissance faut-il élever la base pour obtenir le nombre ?' },
      { m: '2<sup>' + M('3') + '</sup> = 8 → log₂ 8 = <b class="ok">3</b>', t: 'Deux puissance trois font huit. Donc le logarithme de base deux de huit vaut trois.' },
      { m: 'log(a·b) = log a + log b<br>log(a<sup>n</sup>) = n·log a', t: 'Deux règles importantes : le logarithme d\'un produit est la somme des logarithmes. Et pour le logarithme d\'une puissance, l\'exposant passe devant et se multiplie.' },
      { m: '3<sup>x + 1</sup> = 81 = 3<sup>' + M('4') + '</sup> → x + 1 = 4 → x = <b class="ok">3</b>', t: 'Une équation exponentielle : on écrit les deux membres avec la même base. Quatre-vingt-un est trois puissance quatre. Les exposants sont donc égaux, et x vaut trois.' },
      { m: '2<sup>x</sup> = 20 → x = ' + F('ln 20', 'ln 2') + ' ≈ <b class="ok">4.32</b>', t: 'Et lorsqu\'il n\'y a pas de base commune, on utilise la calculatrice : x vaut le logarithme de vingt divisé par le logarithme de deux.' }
    ],
    gen: function (lv) {
      var b = pick([2, 3, 5, 10]), k = R(1, b === 10 ? 5 : b === 2 ? 7 : 4), N = Math.pow(b, k);
      if (lv === 1) return { ex: 'log<sub>' + b + '</sub> ' + N + ' = ?', steps: [
        { show: b + '<sup>?</sup> = ' + N, q: b + ' à quelle puissance donne ' + N + '?', a: k, hint: 'Multipliez ' + b + ' seul, et compter combien de fois.' }], fin: k };
      if (lv === 2) {
        var c = nz(-3, 3);
        return { ex: b + '<sup>' + lin(1, c) + '</sup> = ' + N, steps: [
          { show: N + ' = ' + b + '<sup>?</sup>', q: 'Écrire ' + N + ' comme puissance de ' + b + '. Quel est l\'exposant ?', a: k, hint: b + ' à quelle puissance donne ' + N + '?' },
          { show: lin(1, c) + ' = ' + k, q: 'Les exposants sont égaux. x = ?', a: k - c, hint: k + (c < 0 ? ' + ' + (-c) : ' − ' + c) }], fin: 'x = ' + num(k - c) };
      }
      var A = R(2, 6), base = pick([2, 3, 1.5, 1.1]), N2 = R(20, 200), rhs = N2 / A, x = Math.log(rhs) / Math.log(base);
      return { ex: A + ' · ' + base + '<sup>x</sup> = ' + N2 + '<br>' + he('(2 décimales)'), steps: [
        { show: base + '<sup>x</sup> = ' + F(N2, A), q: 'Divise par ' + A + '. ' + base + '^x = ? (2 décimales)', a: r2(rhs), tol: 0.006, hint: N2 + ' ÷ ' + A },
        { show: 'x = ' + F('ln ' + r2(rhs), 'ln ' + base), q: 'x ≈ ?', a: r2(x), tol: 0.02, hint: 'À la calculatrice : ln(' + r2(rhs) + ') ÷ ln(' + base + ').' }], fin: 'x ≈ ' + r2(x) };
    } });

  T.push({ id: 'exp-ln', em: '🧪', name: 'La dérivée de e et de ln', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: 'e ≈ 2.718', t: 'e est un nombre particulier, environ deux virgule sept. La fonction e puissance x est la seule dont la dérivée est égale à elle-même.' },
      { m: '(e<sup>x</sup>)′ = e<sup>x</sup> &nbsp; (e<sup>' + M('3') + 'x</sup>)′ = ' + M('3') + 'e<sup>3x</sup>', t: 'La dérivée de e puissance x est e puissance x. Et s\'il y a un nombre dans l\'exposant, il sort et se multiplie.' },
      { m: '(ln x)′ = ' + F(1, 'x') + ' &nbsp; (ln(' + M('2') + 'x + 1))′ = ' + F(M('2'), '2x + 1'), t: 'La dérivée de ln x est un sur x. Et s\'il y a une expression à l\'intérieur, sa dérivée monte au numérateur.' },
      { m: 'ln(u): u > 0', t: 'Attention : ln n\'est défini que pour les nombres strictement positifs. Le domaine est donc l\'ensemble où l\'expression à l\'intérieur est positive.' },
      { m: 'f(x) = e<sup>x</sup> − 5x<br>f′ = e<sup>x</sup> − 5 = 0 → x = ln 5', t: 'Point extrême : on pose la dérivée égale à zéro. e puissance x égale cinq, donc x vaut ln cinq.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = nz(-6, 6), a = nz(-5, 5), ea = 'e<sup>' + (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x</sup>';
        return { ex: 'f(x) = ' + (k === 1 ? '' : k === -1 ? '−' : num(k)) + ea + '<br>f′(x) = ?·' + ea, steps: [
          { show: p(k) + '·' + M(p(a)) + '·' + ea, q: 'Quel est le coefficient devant ' + ea.replace(/<[^>]+>/g, '') + '?', a: k * a, hint: num(k) + ' × ' + p(a) }], fin: "f′(x) = " + (k * a === 1 ? '' : k * a === -1 ? '−' : num(k * a)) + ea };
      }
      if (lv === 2) {
        var A = R(1, 5), x0 = R(-6, 4), B = -A * x0, x1 = x0 + R(1, 5), den = A * x1 + B;
        return { ex: 'f(x) = ln(' + lin(A, B) + ')<br>' + he('Quel est le domaine de définition ? Et ') + "f′(" + num(x1) + ') = ?', steps: [
          { show: lin(A, B) + ' > 0', q: 'Le domaine : x > ?', a: x0, hint: 'Résoudre ' + lin(A, B) + ' = 0.' },
          { show: "f′(x) = " + F(A, lin(A, B)), q: "f′(" + num(x1) + ') = ? (une fraction est acceptée)', a: A / den, hint: A + ' ÷ (' + lin(A, B).replace('x', '·' + p(x1)).replace(/^·/, '') + ') = ' + A + ' ÷ ' + den }], fin: 'x > ' + num(x0) + ' · ' + "f′ = " + fracVal(A, den) };
      }
      var K = R(2, 9), xm = Math.log(K), fm = K - K * xm;
      return { ex: 'f(x) = e<sup>x</sup> − ' + K + 'x<br>' + he('Quel est le point extrême ? (2 décimales)'), steps: [
        { show: "f′(x) = e<sup>x</sup> − " + M(K), q: 'La dérivée vaut e^x moins un nombre. Lequel ?', a: K, hint: 'La dérivée de ' + K + 'x vaut ' + K + '.' },
        { show: 'e<sup>x</sup> = ' + K + ' → x = ln ' + K, q: 'x ≈ ? (2 décimales)', a: r2(xm), tol: 0.006, hint: 'À la calculatrice : ln ' + K + '.' },
        { show: 'f(ln ' + K + ') = ' + K + ' − ' + K + '·ln ' + K, q: 'y ≈ ? (2 décimales)', a: r2(fm), tol: 0.03, hint: 'e puissance ln ' + K + ' vaut exactement ' + K + '. Donc y = ' + K + ' − ' + K + ' × ' + r2(xm) + '.' }], fin: '(' + r2(xm) + ', ' + r2(fm) + ') ' + he('Minimum') };
    } });

  T.push({ id: 'piramida', em: '⛺', name: 'Pyramide : arête, hauteur et angles', grade: '', bg: 1, q: ['35472', '35572'],
    lesson: [
      { m: '<svg viewBox="0 0 220 170" class="mx-svg" aria-hidden="true"><path d="M30 140 L150 140 L190 110 L70 110 Z" fill="rgba(134,197,230,.12)" stroke="#86c5e6" stroke-width="2"/><path d="M110 20 L30 140 M110 20 L150 140 M110 20 L190 110 M110 20 L70 110" stroke="#86c5e6" stroke-width="2" fill="none"/><line x1="110" y1="20" x2="110" y2="125" stroke="#dcb769" stroke-width="2.5" stroke-dasharray="5 3"/><line x1="110" y1="125" x2="150" y2="140" stroke="#7fd1a8" stroke-width="2"/><line x1="110" y1="125" x2="90" y2="140" stroke="#ecca83" stroke-width="2"/></svg>', t: 'Une pyramide droite à base carrée. La ligne pointillée dorée est la hauteur : du sommet verticalement jusqu\'au centre de la base.' },
      { m: he('La moitié de la diagonale de la base :') + ' ' + F('a√2', 2), t: 'Le centre de la base est au milieu de la diagonale. La diagonale d\'un carré vaut le côté fois racine de deux, donc sa moitié vaut le côté fois racine de deux divisé par deux.' },
      { m: he('Arête latérale :') + ' √(H² + (' + F('a√2', 2) + ')²)', t: 'L\'arête latérale, du sommet à un coin, est l\'hypoténuse d\'un triangle formé avec la hauteur et la moitié de la diagonale.' },
      { m: 'tan α = ' + F('H', F('a√2', 2)), t: 'L\'angle entre une arête latérale et la base : la hauteur divisée par la moitié de la diagonale.' },
      { m: 'tan β = ' + F('H', F('a', 2)), t: 'Et l\'angle entre une face latérale et la base : la hauteur divisée par la moitié du côté, car du milieu d\'un côté jusqu\'au centre, la distance vaut la moitié du côté.' },
      { m: 'V = ' + F('a² · H', 3), t: 'Et le volume : l\'aire de la base fois la hauteur, divisé par trois.' }
    ],
    gen: function (lv) {
      var a = 2 * R(2, 8), H = R(3, 15);
      if (lv === 1) {
        var tb = H / (a / 2), ang = Math.atan(tb) / DEG;
        return { ex: he('Pyramide carrée : côté de la base ' + a + ', hauteur ' + H + '. Quel est l\'angle entre une face latérale et la base ? (1 décimale)'), steps: [
          { show: F(a, 2), q: 'La moitié du côté = ?', a: a / 2, hint: a + ' ÷ 2' },
          { show: 'tan β = ' + F(H, a / 2), q: 'tan β ≈ ? (3 décimales)', a: r3(tb), tol: 0.0015, hint: H + ' ÷ ' + a / 2 },
          { show: 'β = tan⁻¹(' + r3(tb) + ')', q: 'β ≈ ? (degrés)', a: r1(ang), tol: 0.2, hint: 'À la calculatrice : Shift, puis tan.' }], fin: 'β ≈ ' + r1(ang) + '°' };
      }
      var hd = a * Math.SQRT2 / 2;
      if (lv === 2) {
        var edge = Math.sqrt(H * H + r1(hd) * r1(hd));
        return { ex: he('Pyramide carrée : côté de la base ' + a + ', hauteur ' + H + '. Quelle est la longueur de l\'arête latérale ? (1 décimale)'), steps: [
          { show: F(a + '√2', 2), q: 'Moitié de la diagonale de la base ≈ ? (1 décimale)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
          { show: '√(' + H + '² + ' + r1(hd) + '²)', q: 'Arête latérale ≈ ?', a: r1(edge), tol: 0.11, hint: (H * H) + ' + ' + r2(r1(hd) * r1(hd)) + ', puis prendre la racine carrée.' }], fin: '≈ ' + r1(edge) };
      }
      var Hh = 3 * R(1, 5), V = a * a * Hh / 3, ta = Hh / r1(hd), angA = Math.atan(Hh / hd) / DEG;
      return { ex: he('Pyramide carrée : côté ' + a + ', hauteur ' + Hh + '. Quel est le volume, et quel est l\'angle entre une arête latérale et la base ?'), steps: [
        { show: 'V = ' + F(a + '² · ' + Hh, 3), q: 'Volume = ?', a: V, hint: a * a + ' × ' + Hh + ' ÷ 3' },
        { show: F(a + '√2', 2), q: 'Moitié de la diagonale de la base ≈ ? (1 décimale)', a: r1(hd), tol: 0.051, hint: a + ' × 1.414 ÷ 2' },
        { show: 'tan α = ' + F(Hh, r1(hd)), q: 'tan α ≈ ? (3 chiffres)', a: r3(ta), tol: 0.004, hint: Hh + ' ÷ ' + r1(hd) },
        { show: 'α = tan⁻¹(' + r3(ta) + ')', q: 'α ≈ ? (degrés)', a: r1(angA), tol: 0.3, hint: 'À la calculatrice : Shift, puis tan.' }], fin: 'V = ' + V + ' · α ≈ ' + r1(angA) + '°' };
    } });

  // השיוך לשאלונים (q) נקבע לפי השאלונים של תשפ"ז, ישירות בכל נושא

  // ---------- סבב 8: גאומטריה במישור ונושאים שנשארו ----------
  var CIRC = '<svg viewBox="0 0 200 180" class="mx-svg" aria-hidden="true"><circle cx="100" cy="95" r="70" fill="none" stroke="#86c5e6" stroke-width="2"/><circle cx="100" cy="95" r="3" fill="#eef1f8"/><path d="M45 52 L100 95 L155 52" fill="none" stroke="#dcb769" stroke-width="2.5"/><path d="M45 52 L100 165 L155 52" fill="none" stroke="#7fd1a8" stroke-width="2.5"/><text x="92" y="86" fill="#dcb769" font-size="13">2α</text><text x="94" y="150" fill="#7fd1a8" font-size="13">α</text><text x="104" y="102" fill="#a1abc2" font-size="10">O</text></svg>';
  T.push({ id: 'dimyon', em: '🪞', name: 'Triangles semblables', grade: '', bg: 1, q: ['35371', '35471', '35571'],
    lesson: [
      { m: '△ABC ∼ △DEF', t: 'Deux triangles sont semblables s\'ils ont les mêmes angles. Ce sont alors la même forme, à des tailles différentes, comme une photo agrandie.' },
      { m: F('DE', 'AB') + ' = ' + F('EF', 'BC') + ' = ' + F('DF', 'AC') + ' = ' + M('k'), t: 'Dans des triangles semblables, tous les côtés correspondants sont dans le même rapport. Ce rapport s\'appelle le rapport de similitude, k.' },
      { m: 'AB = 4, DE = 10 → k = 2.5<br>BC = 6 → EF = 6 · 2.5 = <b class="ok">15</b>', t: 'Si un côté de quatre devient dix, le rapport vaut deux et demi. Donc un côté de six devient quinze.' },
      { m: he('Rapport des aires') + ' = k²', t: 'Attention : l\'aire est multipliée par le carré du rapport de similitude. Si les côtés sont doublés, l\'aire est quatre fois plus grande.' },
      { m: 'DE ∥ BC → ' + F('AD', 'AB') + ' = ' + F('DE', 'BC'), t: 'Un cas important : une droite parallèle à un côté à l\'intérieur d\'un triangle crée un petit triangle semblable au grand. C\'est le théorème de Thalès étendu.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var t = pick(TRIPLES), m = R(1, 3), k = pick([2, 3, 1.5, 2.5, 4]), s1 = t[0] * m * 2, s2 = t[1] * m * 2;
        return { ex: he('△ABC ∼ △DEF. ‏AB = ' + s1 + ', ‏BC = ' + s2 + ', ‏DE = ' + s1 * k + '. Quelle est EF ?'), steps: [
          { show: 'k = ' + F(s1 * k, s1), q: 'Rapport de similitude k = ?', a: k, hint: s1 * k + ' ÷ ' + s1 },
          { show: 'EF = ' + s2 + ' · ' + k, q: 'EF = ?', a: s2 * k, hint: 'Le côté correspondant fois k.' }], fin: 'EF = ' + s2 * k };
      }
      if (lv === 2) {
        var d = R(2, 8), e = R(2, 8), kk = R(1, 4), BC = kk * (d + e), DE = kk * d;
        return { ex: he('Dans le triangle ABC, DE ∥ BC. AD = ' + d + ', ‏DB = ' + e + ', ‏BC = ' + BC + '. Quelle est DE ?'), steps: [
          { show: 'AB = ' + d + ' + ' + e, q: 'AB = ?', a: d + e, hint: 'AD plus DB.' },
          { show: F('AD', 'AB') + ' = ' + F(d, d + e), q: 'DE = BC × AD ÷ AB = ?', a: DE, hint: BC + ' × ' + d + ' ÷ ' + (d + e) }], fin: 'DE = ' + DE };
      }
      var a = R(2, 9), b = a * pick([2, 3, 4]), S = R(3, 20), K = b / a;
      return { ex: he('Deux triangles semblables. Un côté du petit triangle vaut ' + a + ', et le côté correspondant du grand vaut ' + b + '. L\'aire du petit est ' + S + '. Quelle est l\'aire de la grande figure ?'), steps: [
        { show: 'k = ' + F(b, a), q: 'k = ?', a: K, hint: b + ' ÷ ' + a },
        { show: 'k² = ' + K + '²', q: 'Rapport des aires k² = ?', a: K * K, hint: 'L\'aire est multipliée par le carré du rapport de similitude.' },
        { show: S + ' · ' + K * K, q: 'Aire de la grande figure = ?', a: S * K * K, hint: 'Multiplication.' }], fin: S * K * K };
    } });

  T.push({ id: 'zaviot-maagal', em: '🎯', name: 'Angles dans un cercle', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: CIRC, t: 'Un angle au centre, dont le sommet est au centre du cercle, est deux fois plus grand qu\'un angle inscrit qui intercepte le même arc.' },
      { m: he('Angle inscrit sur un diamètre') + ' = <b class="ok">90°</b>', t: 'Cas particulier : un angle inscrit qui intercepte un diamètre est toujours un angle droit, soit quatre-vingt-dix degrés. En effet, l\'angle au centre correspondant vaut cent quatre-vingts.' },
      { m: he('Les angles inscrits sur le même arc sont égaux'), t: 'Tous les angles inscrits qui interceptent le même arc sont égaux entre eux.' },
      { m: he('Quadrilatère inscriptible :') + ' α + γ = 180°', t: 'Dans un quadrilatère dont tous les sommets sont sur le cercle, les angles opposés ont une somme égale à cent quatre-vingts.' },
      { m: he('Tangente ⊥ rayon'), t: 'Et une tangente à un cercle est perpendiculaire au rayon au point de contact.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var ins = R(15, 85), toCentral = Math.random() < .5;
        return toCentral ? { ex: he('Un angle inscrit de ' + ins + '° intercepte un arc. Quel est l\'angle au centre qui intercepte le même arc ?'), steps: [
          { show: '2 · ' + ins + '°', q: 'Angle au centre = ?', a: 2 * ins, hint: 'L\'angle au centre est le double de l\'angle inscrit.' }], fin: 2 * ins + '°' }
          : { ex: he('Un angle au centre de ' + 2 * ins + '°. Quel est un angle inscrit qui intercepte le même arc ?'), steps: [
          { show: F(2 * ins + '°', 2), q: 'Angle inscrit = ?', a: ins, hint: 'L\'angle inscrit est la moitié de l\'angle au centre.' }], fin: ins + '°' };
      }
      if (lv === 2) {
        var al = R(40, 140), be = R(40, 140);
        return { ex: he('Dans le quadrilatère inscriptible ABCD : ∠A = ' + al + '°, ‏∠B = ' + be + '°. Quels sont ∠C et ∠D ?'), steps: [
          { show: '∠C = 180° − ' + al + '°', q: '∠C = ?', a: 180 - al, hint: 'C est opposé à A.' },
          { show: '∠D = 180° − ' + be + '°', q: '∠D = ?', a: 180 - be, hint: 'D est opposé à B.' }], fin: '∠C = ' + (180 - al) + '°, ∠D = ' + (180 - be) + '°' };
      }
      var x = R(15, 75);
      return { ex: he('AB est un diamètre du cercle, C est un point du cercle. ∠CAB = ' + x + '°. Quels sont ∠ABC et l\'angle au centre ∠COB ?'), steps: [
        { show: '∠ACB', q: 'Combien de degrés mesure ∠ACB ?', a: 90, hint: 'Un angle inscrit qui intercepte un diamètre.' },
        { show: '∠ABC = 180° − 90° − ' + x + '°', q: '∠ABC = ?', a: 90 - x, hint: 'La somme des angles d\'un triangle vaut 180°.' },
        { show: '∠COB = 2 · ∠CAB', q: '∠COB = ?', a: 2 * x, hint: '∠CAB est un angle inscrit sur l\'arc CB, et l\'angle au centre est deux fois plus grand.' }], fin: '∠ABC = ' + (90 - x) + '°, ∠COB = ' + 2 * x + '°' };
    } });

  T.push({ id: 'parametr', em: '🎛️', name: 'Étude de fonction avec paramètre', grade: '', bg: 1, q: ['35471', '35571'],
    lesson: [
      { m: 'f(x) = x² + ' + M('a') + 'x + 3', t: 'Parfois une fonction contient une lettre, un paramètre, dont on ne connaît pas la valeur. On dispose d\'informations sur le graphe, et on en déduit le paramètre.' },
      { m: he('Extremum en ') + 'x = 2 → f′(2) = 0', t: 'Par exemple : on sait qu\'il y a un extremum lorsque x vaut deux. En un point extremum, la dérivée est nulle.' },
      { m: 'f′(x) = 2x + a → 2·2 + a = 0 → a = <b class="ok">−4</b>', t: 'Dérivons, remplaçons par deux, et égalons à zéro. Quatre plus a égale zéro, donc a égale moins quatre.' },
      { m: he('Pente de la tangente en ') + 'x₀ = m → f′(x₀) = m', t: 'Même méthode : si la pente d\'une tangente est donnée, on égale la dérivée au point à cette pente.' },
      { m: he('Le point sur le graphe') + ' → f(x₀) = y₀', t: 'Et si l\'on sait qu\'un point appartient au graphe, on remplace ses coordonnées dans la fonction elle-même.' }
    ],
    gen: function (lv) {
      var x0 = nz(-4, 4);
      if (lv === 1) {
        var c = R(-9, 9);
        return { ex: 'f(x) = x² + ax ' + (c < 0 ? '− ' + (-c) : '+ ' + c) + '<br>' + he('La fonction a un extremum en ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2x + a → f′(" + num(x0) + ') = ' + M('2·' + p(x0)) + ' + a', q: 'Combien vaut 2 × ' + p(x0) + '?', a: 2 * x0, hint: 'Multiplication.' },
          { show: num(2 * x0) + ' + a = 0', q: 'a = ?', a: -2 * x0, hint: 'Passons-le de l\'autre côté.' }], fin: 'a = ' + num(-2 * x0) };
      }
      if (lv === 2) {
        var A = nz(-4, 4), B = -2 * A * x0;
        return { ex: 'f(x) = ax² ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + 'x<br>' + he('La fonction a un extremum en ') + 'x = ' + num(x0) + '. a = ?', steps: [
          { show: "f′(x) = 2ax " + (B < 0 ? '− ' : '+ ') + Math.abs(B), q: 'Remplacez x par ' + num(x0) + ': f′ = ?·a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + '. Quel est le coefficient de a ?', a: 2 * x0, hint: '2 × ' + p(x0) },
          { show: num(2 * x0) + 'a ' + (B < 0 ? '− ' : '+ ') + Math.abs(B) + ' = 0', q: 'a = ?', a: A, hint: num(-B) + ' ÷ ' + p(2 * x0) }], fin: 'a = ' + num(A) };
      }
      var cc = R(-9, 9), aa = -3 * x0 * x0;
      return { ex: 'f(x) = x³ + ax ' + (cc < 0 ? '− ' + (-cc) : '+ ' + cc) + '<br>' + he('La fonction a un extremum en ') + 'x = ' + num(x0) + '. Quelles sont la valeur de a et l\'abscisse du second point extremum ?', steps: [
        { show: "f′(x) = 3x² + a → 3·" + p(x0) + '² + a = 0', q: '3 × ' + p(x0) + '² = ?', a: 3 * x0 * x0, hint: 'D\'abord le carré : ' + x0 * x0 + '.' },
        { show: num(3 * x0 * x0) + ' + a = 0', q: 'a = ?', a: aa, hint: 'Passons-le de l\'autre côté.' },
        { show: '3x² ' + (aa < 0 ? '− ' + (-aa) : '+ ' + aa) + ' = 0', q: 'Quelle est l\'abscisse x du second point extremum ?', a: -x0, hint: 'x² = ' + x0 * x0 + ', et il y a deux solutions.' }], fin: 'a = ' + num(aa) + ' · x = ' + num(-x0) };
    } });

  var IND = [
    { name: '1 + 3 + 5 + ... + (2n − 1) = n²', term: function (n) { return 2 * n - 1; }, S: function (n) { return n * n; }, Sname: 'n²' },
    { name: '1 + 2 + 3 + ... + n = ' + F('n(n + 1)', 2), term: function (n) { return n; }, S: function (n) { return n * (n + 1) / 2; }, Sname: 'n(n+1)/2' },
    { name: '1 + 2 + 4 + ... + 2<sup>n − 1</sup> = 2<sup>n</sup> − 1', term: function (n) { return Math.pow(2, n - 1); }, S: function (n) { return Math.pow(2, n) - 1; }, Sname: '2ⁿ − 1' }];
  T.push({ id: 'induktzia', em: '🁢', name: 'Récurrence', grade: '', bg: 1, q: ['35571'],
    lesson: [
      { m: '🁢🁢🁢🁢🁢', t: 'La récurrence ressemble à une rangée de dominos. Si le premier tombe, et que chaque domino qui tombe fait tomber le suivant, alors ils tombent tous.' },
      { m: he('Étape 1 : vérifier pour ') + 'n = 1', t: 'La première étape : vérifier que l\'énoncé est vrai pour n égal un. C\'est le premier domino.' },
      { m: he('Étape 2 : supposer pour ') + 'n = k ' + he('et démontrer pour ') + 'n = k + 1', t: 'La deuxième étape : supposer que l\'énoncé est vrai pour un certain entier k, et montrer qu\'il est alors vrai pour k plus un. Chaque domino fait tomber le suivant.' },
      { m: '1 + 3 + ... + (2k − 1) = k²<br>k² + (2k + 1) = (k + 1)² ✓', t: 'Par exemple, la somme des nombres impairs. Si jusqu\'à k la somme vaut k au carré, on ajoute le terme suivant, deux k plus un, et l\'on obtient exactement (k plus un) au carré.' },
      { m: he('En pratique : vérifier l\'étape avec des nombres'), t: 'En pratique, nous vérifierons cette étape avec des nombres concrets, pour voir pourquoi cela fonctionne.' }
    ],
    gen: function (lv) {
      var f = IND[lv - 1], k = R(3, lv === 3 ? 7 : 9);
      return { ex: he('L\'énoncé :') + ' ' + f.name + '<br>' + he('Vérifier l\'étape de récurrence pour k = ' + k), steps: [
        { show: 'n = 1', q: 'Vérifier pour n = 1 : quel est le membre de droite (la formule) ?', a: f.S(1), hint: 'Remplacer 1 dans la formule ' + f.Sname + '.' },
        { show: 'S(' + k + ') = ' + f.Sname.replace(/n/g, k), q: 'Supposons que ce soit vrai pour k = ' + k + '. Quelle est la somme selon la formule ?', a: f.S(k), hint: 'Remplacez ' + k + ' dans la formule.' },
        { show: he('Terme numéro ' + (k + 1)), q: 'Quel est le terme suivant, numéro ' + (k + 1) + '?', a: f.term(k + 1), hint: 'Remplacez ' + (k + 1) + ' dans l\'expression du terme.' },
        { show: f.S(k) + ' + ' + f.term(k + 1), q: 'Additionnons-les. Quelle est la nouvelle somme ?', a: f.S(k) + f.term(k + 1), hint: 'Addition.' },
        { show: f.Sname.replace(/n/g, k + 1), q: 'Et que donne la formule pour n = ' + (k + 1) + ' ? (vous devez obtenir le même nombre)', a: f.S(k + 1), hint: 'Remplacez ' + (k + 1) + '.' }], fin: f.S(k) + ' + ' + f.term(k + 1) + ' = ' + f.S(k + 1) + ' ✓' };
    } });

  T.push({ id: 'nefach-sivuv', em: '🏺', name: 'Volume d\'un solide de révolution', grade: '', bg: 1, q: [],
    lesson: [
      { m: 'V = π ∫<sub>a</sub><sup>b</sup> f(x)² dx', t: 'Lorsqu\'on fait tourner l\'aire sous une courbe autour de l\'axe des x, on obtient un solide, comme une cruche tournée sur un tour de potier. Son volume : pi fois l\'intégrale du carré de la fonction.' },
      { m: he('Chaque tranche est un disque :') + ' π·f(x)²', t: 'Pourquoi ? Chaque fine tranche du solide est un disque de rayon f(x). Son aire vaut pi r au carré. En additionnant toutes les tranches, on obtient l\'intégrale.' },
      { m: 'f(x) = √x, 0 ≤ x ≤ 4<br>V = π∫<sub>0</sub><sup>4</sup> x dx = π·8 = <b class="ok">8π</b>', t: 'Exemple : la racine carrée de x, de zéro à quatre. Au carré, cela donne simplement x. L\'intégrale : x au carré sur deux, qui vaut huit en quatre. Le volume : huit pi.' },
      { m: he('Cylindre :') + ' f(x) = r → V = πr²·h', t: 'Et une vérification : une fonction constante donne un cylindre, et la formule donne exactement le volume du cylindre.' }
    ],
    gen: function (lv) {
      if (lv === 1) {
        var k = R(1, 6), b = 2 * R(1, 4);
        return { ex: 'f(x) = √(' + lin(k, 0) + '), 0 ≤ x ≤ ' + b + '<br>' + he('Quel est le volume ? (écrire le nombre devant π)'), steps: [
          { show: 'f(x)² = ' + lin(k, 0), q: 'f(x)² = ?·x. Quel est le coefficient ?', a: k, hint: 'Le carré annule la racine carrée.' },
          { show: '∫<sub>0</sub><sup>' + b + '</sup> ' + lin(k, 0) + ' dx = ' + F(k + 'x²', 2), q: 'L\'intégrale de 0 à ' + b + ' = ?', a: k * b * b / 2, hint: k + ' × ' + b + '² ÷ 2' }], fin: 'V = ' + k * b * b / 2 + 'π' };
      }
      if (lv === 2) {
        var r = R(1, 6), a0 = R(0, 3), b2 = a0 + R(1, 6);
        return { ex: 'f(x) = ' + r + ', ' + a0 + ' ≤ x ≤ ' + b2 + '<br>' + he('Quel est le volume ? (le nombre devant π)'), steps: [
          { show: 'f(x)² = ' + r + '²', q: 'f(x)² = ?', a: r * r, hint: r + ' × ' + r },
          { show: b2 + ' − ' + a0, q: 'Longueur de l\'intervalle (la hauteur du cylindre) = ?', a: b2 - a0, hint: 'La borne supérieure moins la borne inférieure.' },
          { show: 'π · ' + r * r + ' · ' + (b2 - a0), q: 'Le nombre devant π = ?', a: r * r * (b2 - a0), hint: 'Multiplication.' }], fin: 'V = ' + r * r * (b2 - a0) + 'π' };
      }
      var B = 3 * R(1, 3);
      return { ex: 'f(x) = x, 0 ≤ x ≤ ' + B + '<br>' + he('Quel est le volume ? (le nombre devant π, puis la valeur approchée)'), steps: [
        { show: '∫<sub>0</sub><sup>' + B + '</sup> x² dx = ' + F('x³', 3), q: 'L\'intégrale de 0 à ' + B + ' = ?', a: B * B * B / 3, hint: B + '³ ÷ 3' },
        { show: 'V = ' + B * B * B / 3 + 'π', q: 'V ≈ ? (une décimale, π ≈ 3,14159)', a: r1(Math.PI * B * B * B / 3), tol: 0.11, hint: B * B * B / 3 + ' × 3.14159' }], fin: 'V = ' + B * B * B / 3 + 'π ≈ ' + r1(Math.PI * B * B * B / 3) };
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
  lq({ id: 'lq-normal', em: '🔔', name: 'Loi normale', topic: 'normalit', gen: function () {
    var c = pick([['Le poids d\'un sac de café rempli par une machine dans une usine', 'Grammes', 240, 260, 4, 8, 'les sacs', 'sacs', 1], ['La taille des adolescents de 17 ans dans une certaine ville', 'cm', 168, 176, 5, 8, 'les adolescents', 'adolescents', 0], ['La durée de trajet d\'un bus sur une certaine ligne', 'Minutes', 35, 50, 3, 6, 'les trajets', 'trajets', 1], ['La note à un examen national', 'Points', 62, 70, 6, 10, 'les candidats', 'candidats', 0]]);
    var mu = R(c[2], c[3]), sd = R(c[4], c[5]), u = c[1], N = pick([400, 500, 800, 1000, 1200, 2000]);
    var k = pick([1, 2]), up = Math.random() < .5, pA = k === 1 ? 15.87 : 2.27, v = up ? mu + k * sd : mu - k * sd, p = pA / 100;
    var rg = pick([[-1, 1, 68.26], [-2, 1, 81.85], [-1, 2, 81.85], [-2, 2, 95.44], [0, 2, 47.72], [-2, 0, 47.72]]);
    var lo = mu + rg[0] * sd, hi = mu + rg[1] * sd, g = pick([[2.27, -2], [15.87, -1], [15.87, 1], [2.27, 2]]), w = mu + g[1] * sd;
    var cmp = function (gt) { return gt ? 'supérieur à ' : 'inférieur à '; };
    return { ex: c[0] + ' suit une loi normale, de moyenne ' + mth(mu) + ' ' + u + ' et d\'écart type ' + mth(sd) + ' ' + u + '.<br>Utilisez le graphe de la loi normale dans les formulaires.', steps: [
      P('U', 'P(X ' + (up ? '>' : '<') + ' ' + v + ')', 'Quel pourcentage de ' + c[6] + ' ont une valeur ' + cmp(up) + mth(v) + ' ' + u + '?', pA, 'Calculez à combien d\'écarts types la valeur se situe de la moyenne, et additionnez les pourcentages du graphe.', { tol: 0.02 }),
      P('b (1)', 'P(' + lo + ' < X < ' + hi + ')', 'Quel pourcentage de ' + c[6] + ' se situent entre ' + mth(lo) + ' Pour ' + mth(hi) + ' ' + u + '?', rg[2], 'Convertissez chaque valeur en nombre d\'écarts types par rapport à la moyenne, et additionnez les bandes situées entre elles.', { tol: 0.02 }),
      P('b (2)', N + ' · ' + rg[2] + '%', 'Nous avons vérifié ' + mth(N) + ' ' + c[7] + '. Quel est le nombre attendu de ' + c[7] + ' ayant une valeur comprise entre ' + mth(lo) + ' Pour ' + mth(hi) + ' ' + u + '?', N * rg[2] / 100, 'Multipliez le nombre de ' + c[6] + ' par le pourcentage de la partie b (1).', { tol: 1 }),
      P('C', 'P(X ' + (g[1] > 0 ? '>' : '<') + ' w) = ' + g[0] + '%', 'On sait que ' + mth(g[0] + '%') + ' de ' + c[6] + ' ont une valeur ' + cmp(g[1] > 0) + mth('w') + '. Déterminer ' + mth('w') + '.', w, 'Repérez sur le graphe combien d\'écarts types correspondent à ce pourcentage.'),
      P('D', '2 · p · (1 − p)', 'On choisit au hasard 2 ' + c[7] + '. Quelle est la probabilité qu\'exactement ' + (c[8] ? 'l\'un d\'eux' : 'l\'un d\'eux') + ' ont une valeur ' + cmp(up) + mth(v) + ' ' + u + ' ? (4 décimales)', 2 * p * (1 - p), 'p est la probabilité de la partie a (sous forme décimale). Exactement un : p(1 − p) + (1 − p)p.', { tol: 0.001 })] };
  } });

  lq({ id: 'lq-regression', em: '📍', name: 'Droite de régression et corrélation', topic: 'regresia', gen: function () {
    var pos = Math.random() < .5, h = pick([2, 4]), x0 = pos ? R(14, 20) : R(20, 30), b1 = pos ? R(2, 5) : -R(2, 4), b0 = pos ? R(5, 30) : R(200, 260);
    var cx = pos ? ['Température à midi (°C)', 'Nombre de glaces vendues', 'Un kiosque près de la plage a relevé, pendant six jours, la température à midi (x) et le nombre de glaces vendues ce jour-là (y).'] : ['Prix du billet (₪)', 'Nombre de billets vendus', 'Un théâtre a testé six prix de billets différents pour une pièce (x), et a relevé chaque soir le nombre de billets vendus (y).'];
    var sc = R(3, 6), e = shuf([-2, -1, 0, 0, 1, 2]).map(function (v) { return v * sc; }), xs = [], ys = [], i;
    for (i = 0; i < 6; i++) { xs.push(x0 + i * h); ys.push(b0 + b1 * xs[i] + e[i]); }
    var mx = x0 + 2.5 * h, my = b0 + b1 * mx, sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < 6; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); sxy += (xs[i] - mx) * (ys[i] - my); }
    var sx = rd(Math.sqrt(sxx / 6), 2), sy = rd(Math.sqrt(syy / 6), 2), r = rd(sxy / Math.sqrt(sxx * syy), 3);
    if (Math.abs(r) < 0.75 || Math.abs(r) > 0.985) return LQ['lq-regression'].gen(); // מתאם חזק אבל לא מושלם, כמו בבחינות
    var slope = r * sy / sx, sl2 = rd(slope, 2), icp = my - sl2 * mx, xq = x0 + h * R(0, 4) + h / 2;
    return { ex: cx[2] + lqT([['x · ' + cx[0]].concat(xs), ['y · ' + cx[1]].concat(ys)]), steps: [
      P('a (1)', 'x̄ = Σx / 6', 'Calculer la moyenne de x.', mx, 'Additionnez les six valeurs et divisez par 6.'),
      P('a (2)', 'ȳ = Σy / 6', 'Calculer la moyenne de y.', my, 'Additionnez les six valeurs et divisez par 6.'),
      P('Dans le ', 'b = r · σ<sub>y</sub> / σ<sub>x</sub>', 'Calculer la pente de la droite de régression de y en fonction de x (2 décimales).', slope, 'Multipliez r par σy puis divisez par σx.', { tol: 0.03, given: 'Donné : ' + mth('σ<sub>x</sub> = ' + sx) + ', ' + mth('σ<sub>y</sub> = ' + sy) + ', ' + mth('r = ' + num(r)) + '.' }),
      P('C', 'a = ȳ − b · x̄', 'Calculer l\'ordonnée à l\'origine de la droite de régression (la valeur a dans l\'équation y = bx + a).', icp, 'Remplacez par le point des moyennes (x̄, ȳ), qui appartient toujours à la droite de régression.', { tol: 0.4 }),
      P('D', 'ŷ = b · ' + xq + ' + a', 'Selon la droite de régression, quelle est la valeur attendue de y pour x = ' + mth(xq) + '?', icp + sl2 * xq, 'Remplacez x dans l\'équation de la droite de régression.', { tol: 0.6 })] };
  } });

  lq({ id: 'lq-prob-tree', em: '🌳', name: 'Probabilités : arbres pondérés et probabilité conditionnelle', topic: 'etz', gen: function () {
    var pA = pick([20, 30, 40, 60, 70]), qA = R(5, 9) * 10, qB; do { qB = R(4, 8) * 10; } while (qB === qA);
    var both = pA * qA, pass = both + (100 - pA) * qB, pp = pass / 10000;
    var c = pick([['étudie dans la filière scientifique', 'a réussi l\'examen d\'entrée du programme d\'excellence', 'a réussi l\'examen d\'entrée', 'étudie dans la filière scientifique'], ['vient à l\'école en bus', 'arrive à l\'heure pour le premier cours', 'arrive à l\'heure pour le premier cours', 'vient en bus'], ['participe à un club sportif', 'a réussi le test de condition physique', 'a réussi le test de condition physique', 'participe à un club sportif']]);
    return { ex: 'Dans un grand lycée, ' + mth(pA + '%') + ' des élèves ' + c[0] + '.<br>Parmi les élèves qui ' + c[0] + ', ' + mth(qA + '%') + ' ' + c[1] + '.<br>Parmi les élèves restants, ' + mth(qB + '%') + ' ' + c[1] + '.<br>On choisit un élève au hasard.', steps: [
      P('U', pA / 100 + ' · ' + qA / 100, 'Quelle est la probabilité que l\'élève ' + c[3] + ' et aussi ' + c[2] + '?', both / 10000, 'Multipliez le long de la branche de l\'arbre.'),
      P('Dans le ', 'P(' + c[2] + ')', 'Quelle est la probabilité que l\'élève ' + c[2] + '?', pp, 'Additionnez les deux branches dans lesquelles l\'élève ' + c[2] + '.'),
      PF('C', 'P(A | B) = P(A ∩ B) / P(B)', 'On sait que l\'élève choisi ' + c[2] + '. Quelle est la probabilité que cet élève ' + c[3] + '?', both, pass, 'Divisez la réponse de la question a par la réponse de la question b.', { tol: 0.005 }),
      P('D', '2 · p · (1 − p)', 'On choisit 2 élèves au hasard. Quelle est la probabilité qu\'exactement l\'un d\'eux ' + c[2] + ' ? (4 décimales)', 2 * pp * (1 - pp), 'p est la réponse de la question b. Exactement un : p(1 − p) + (1 − p)p.', { tol: 0.0006 })] };
  } });

  lq({ id: 'lq-bernoulli', em: '🎯', name: 'Formule de Bernoulli', topic: 'bernoulli', gen: function () {
    var p = pick([.2, .3, .4, .6, .7, .8]), n = pick([4, 5, 6]), k = R(1, n - 1);
    var pk = choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k), p1 = 1 - Math.pow(1 - p, n), m = Math.ceil(Math.log(0.01) / Math.log(1 - p) - 1e-9);
    return { ex: 'Une joueuse de basket réussit chaque lancer franc avec une probabilité ' + mth(p) + ', indépendamment de ses autres lancers.<br>Lors d\'un match, elle tire ' + mth(n) + ' lancers francs.', steps: [
      P('U', 'P(X = ' + k + ') = C(' + n + ',' + k + ') · ' + p + '<sup>' + k + '</sup> · ' + rd(1 - p, 1) + '<sup>' + (n - k) + '</sup>', 'Quelle est la probabilité qu\'elle réussisse exactement ' + mth(k) + ' tirs ? (3 décimales)', pk, 'Formule de Bernoulli : le nombre de combinaisons fois p à la puissance des succès fois (1 − p) à la puissance des échecs.', { tol: 0.0011 }),
      P('Dans le ', '1 − P(X = 0)', 'Quelle est la probabilité qu\'elle réussisse au moins un tir ? (3 décimales)', p1, 'Le contraire de « au moins un » est « aucun ».', { tol: 0.0011 }),
      P('C', 'P(X = ' + k + ' | X ≥ 1)', 'On sait qu\'elle a réussi au moins un tir. Quelle est la probabilité qu\'elle en ait réussi exactement ' + mth(k) + ' ? (3 décimales)', pk / p1, 'Divisez la réponse de la question a par la réponse de la question b.', { tol: 0.002 }),
      P('D', '1 − ' + rd(1 - p, 1) + '<sup>m</sup> > 0.99', 'Quel est le plus petit nombre de tirs qu\'elle doit effectuer pour que la probabilité de réussir au moins un tir soit supérieure à 0,99 ?', m, 'Résoudre ' + rd(1 - p, 1) + '^m < 0,01 à l\'aide d\'un logarithme, puis arrondissez au supérieur.')] };
  } });

  lq({ id: 'lq-cards', em: '🃏', name: 'Probabilités : tirages de cartes', topic: 'histabrut', gen: function () {
    var n = R(3, 5), m = R(2, 4), pairs = [], i, j;
    for (i = 1; i <= n; i++) for (j = 0; j < m; j++) pairs.push([i, j]);
    var N = n * m, x = R(1, n), y = R(0, m - 1), same = pairs.filter(function (q) { return q[0] === q[1]; }).length;
    var sums = {}; pairs.forEach(function (q) { sums[q[0] + q[1]] = (sums[q[0] + q[1]] || 0) + 1; });
    var ss = Object.keys(sums).filter(function (s) { return sums[s] >= 2; }), s = +(ss.length ? pick(ss) : pick(Object.keys(sums)));
    var t = R(3, n + m - 2), ge = pairs.filter(function (q) { return q[0] + q[1] >= t; }).length;
    var cards = function (a) { return a.map(function (v) { return '<b style="display:inline-block;border:1px solid currentColor;border-radius:6px;padding:0 .4em;margin:0 .1em">' + v + '</b>'; }).join(''); };
    var A = [], B = []; for (i = 1; i <= n; i++) A.push(i); for (j = 0; j < m; j++) B.push(j);
    return { ex: 'Roni a ' + mth(n) + ' cartes : ' + mth(cards(A)) + '. Shira a ' + mth(m) + ' cartes : ' + mth(cards(B)) + '.<br>Roni choisit au hasard une de ses cartes, puis Shira choisit au hasard une de ses cartes.', steps: [
      PF('U', 'P = ' + F(1, n) + ' · ' + F(1, m), 'Quelle est la probabilité que Roni choisisse la carte ' + mth(x) + ' et que Shira choisisse la carte ' + mth(y) + '?', 1, N, 'Multipliez les deux probabilités, car les choix sont indépendants.'),
      PF('Dans le ', 'Nombre de couples : ' + n + ' · ' + m + ' = ' + N, 'Quelle est la probabilité qu\'ils choisissent tous deux une carte portant le même numéro ?', same, N, 'Comptez les couples de numéros égaux, puis divisez par le nombre total de couples.'),
      PF('C', 'Somme = ' + s, 'Quelle est la probabilité que la somme des deux numéros soit ' + mth(s) + '?', sums[s], N, 'Établissez un tableau de tous les couples et comptez ceux dont la somme vaut ' + s + '.'),
      PF('D', 'Somme ≥ ' + t, 'Quelle est la probabilité que la somme des deux numéros soit ' + mth(t) + ' ou plus ?', ge, N, 'Dans le tableau, comptez les paires dont la somme est ' + t + ' ou plus.')] };
  } });

  lq({ id: 'lq-seker', em: '📋', name: 'Données d\'un tableau et d\'une enquête', topic: 'histabrut', gen: function () {
    var by = R(15, 60), bn = R(15, 60), gy = R(15, 60), gn = R(15, 60), N = by + bn + gy + gn;
    var qq = pick(['Faites-vous du bénévolat dans la communauté ?', 'Allez-vous à l\'école à pied ?', 'Pratiquez-vous un sport au moins deux fois par semaine ?']);
    return { ex: 'Dans une enquête scolaire, on a demandé aux élèves de 11e année : « ' + qq + ' ». Les résultats sont dans le tableau :' + lqT([['', 'Oui', 'Non'], ['Garçons', by, bn], ['Filles', gy, gn]]), steps: [
      P('U', by + ' + ' + bn + ' + ' + gy + ' + ' + gn, 'Combien d\'élèves ont participé à l\'enquête ?', N, 'Additionnez tous les nombres du tableau.'),
      P('Dans le ', F(gy, gy + gn) + ' · 100', 'Quel pourcentage des filles a répondu « oui » ? (1 décimale)', 100 * gy / (gy + gn), 'Divisez le nombre de filles ayant répondu oui par le nombre total de filles, puis multipliez par 100.', { tol: 0.06 }),
      PF('C', 'P = ' + F('Garçons ayant répondu non', 'Tous les élèves'), 'On choisit au hasard un élève ayant participé à l\'enquête. Quelle est la probabilité que ce soit un garçon ayant répondu « non » ?', bn, N, 'Le nombre de garçons ayant répondu non, divisé par le nombre total d\'élèves.', { tol: 0.005 }),
      PF('D', 'P = ' + F('Filles ayant répondu oui', 'Tous ceux qui ont répondu oui'), 'On sait que l\'élève choisi a répondu « oui ». Quelle est la probabilité que ce soit une fille ?', gy, gy + by, 'Ne regardez que la colonne « oui ».', { tol: 0.005 })] };
  } });

  lq({ id: 'lq-stat6', em: '📊', name: 'Moyenne et médiane', topic: 'memutza', gen: function () {
    var ts = [], i; for (i = 0; i < 5; i++) ts.push(R(80, 99));
    var pc = pick([5, 10]); ts[0] = pc === 5 ? pick([80, 100]) : pick([80, 90, 100]);
    var s5 = ts.reduce(function (a, b) { return a + b; }, 0), t6 = rd(ts[0] * (1 - pc / 100), 2), all = ts.concat([t6]).sort(function (a, b) { return a - b; });
    var s6 = s5 + t6, med = (all[2] + all[3]) / 2, G = Math.floor(s6 / 6) - 1, need = rd(7 * G - s6, 2);
    return { ex: 'Noa s\'entraîne pour le 400 mètres. Le tableau indique ses temps (en secondes) sur cinq courses :' + lqT([['ritzah (course)', 1, 2, 3, 4, 5], ['Temps (secondes)'].concat(ts)]), steps: [
      P('U', '(' + ts.join(' + ') + ') / 5', 'Calculez le temps moyen des cinq courses.', s5 / 5, 'Additionnez-les et divisez par 5.'),
      P('Dans le ', ts[0] + ' · ' + rd(1 - pc / 100, 2), 'Lors de la sixième course, le temps de Noa était ' + mth(pc + '%') + ' plus court que son temps lors de la première course. Quel était son temps lors de la sixième course ?', t6, 'Plus court de ' + pc + '% signifie ' + (100 - pc) + '% du premier temps.'),
      P('C', 'Classez les 6 temps par ordre croissant', 'Trouvez la médiane des six courses.', med, 'Pour un nombre pair de valeurs, la médiane est la moyenne des deux valeurs centrales.'),
      P('D', '7 · ' + G + ' − ' + rd(s6, 2), 'Noa veut que la moyenne de sept courses soit de ' + mth(G) + ' secondes. Quel doit être son temps lors de la septième course ?', need, 'La somme des 7 temps doit être égale à 7 fois la moyenne souhaitée. Soustrayez la somme des six temps.')] };
  } });

  lq({ id: 'lq-stiya', em: '📉', name: 'Fréquence, médiane et écart type', topic: 'stiya', gen: function () {
    var v0 = R(0, 2), vs = [0, 1, 2, 3, 4].map(function (i) { return v0 + i; }), fs = vs.map(function () { return R(2, 9); });
    var N = fs.reduce(function (a, b) { return a + b; }, 0), S = 0, i; for (i = 0; i < 5; i++) S += vs[i] * fs[i];
    var mean = S / N, ss = 0; for (i = 0; i < 5; i++) ss += fs[i] * (vs[i] - mean) * (vs[i] - mean);
    var sd = Math.sqrt(ss / N), list = []; for (i = 0; i < 5; i++) for (var j = 0; j < fs[i]; j++) list.push(vs[i]);
    var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2, add = R(1, 3);
    return { ex: 'Des élèves d\'une classe ont été interrogés sur le nombre de livres qu\'ils ont lus le mois dernier. Les résultats sont dans le tableau :' + lqT([['Nombre de livres'].concat(vs), ['Nombre d\'élèves'].concat(fs)]), steps: [
      P('U', fs.join(' + '), 'Combien d\'élèves ont répondu à la question ?', N, 'Additionnez les effectifs.'),
      PF('Dans le ', 'x̄ = Σx·f / N', 'Calculez le nombre moyen de livres (2 décimales).', S, N, 'Multipliez chaque valeur par son effectif, additionnez et divisez par le nombre d\'élèves.', { tol: 0.011 }),
      P('C', 'Le terme central sur ' + N, 'Trouvez la médiane.', med, 'Rangez par ordre de grandeur. ' + (N % 2 ? 'Le terme central est à la position ' + (N + 1) / 2 + '.' : 'Moyenne des termes aux positions ' + N / 2 + ' et ' + (N / 2 + 1) + '.')),
      P('D', 'σ = √(Σ(x − x̄)²·f / N)', 'Calculez l\'écart type (2 décimales).', sd, 'Pour chaque valeur : le carré de l\'écart à la moyenne, multiplié par l\'effectif. Additionnez, divisez par N et prenez la racine carrée.', { tol: 0.02 }),
      P('e (1)', 'x̄ + ' + add, 'Le mois suivant, chaque élève a lu exactement ' + mth(add) + ' livres de plus. Quelle est la nouvelle moyenne ? (2 décimales)', mean + add, 'Lorsqu\'on ajoute le même nombre à toutes les valeurs, la moyenne augmente également de ce nombre.', { tol: 0.011 }),
      P('e (2)', 'Nouveau σ = ?', 'Et quel est le nouvel écart type ? (2 décimales)', sd, 'La dispersion autour de la moyenne n\'a pas changé.', { tol: 0.02 })] };
  } });

  // ---------- גאומטריה אנליטית ומעגל ----------
  lq({ id: 'lq-circle', em: '⭕', name: 'Cercle et tangente', topic: 'maagal', gen: function () {
    var a = R(-4, 5), b = R(-4, 5), k = pick([1, 1, 2]), bs = pick([[3, 4], [4, 3]]), dx = bs[0] * k * pick([1, -1]), dy = bs[1] * k * pick([1, -1]);
    var r = 5 * k, xA = a + dx, yA = b + dy;
    return { ex: 'Soit un cercle de centre le point ' + mth('M' + pt(a, b)) + '. Le cercle passe par le point ' + mth('A' + pt(xA, yA)) + '.<br>Le segment ' + mth('AB') + ' est un diamètre du cercle.', steps: [
      P('U', 'R = MA = √((' + xA + ' − ' + p(a) + ')² + (' + yA + ' − ' + p(b) + ')²)', 'Trouvez le rayon du cercle.', r, 'Le rayon est la distance entre le centre M et le point A.'),
      P('Dans le ', '(x ' + (a < 0 ? '+ ' + (-a) : '− ' + a) + ')² + (y ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')² = ?', 'Écrivez l\'équation du cercle. Quel est le nombre à droite de l\'égalité ?', r * r, 'Le membre de droite est R².'),
      P('c (1)', 'M = milieu de AB', 'Trouvez l\'abscisse du point B.', 2 * a - xA, 'M est le milieu du diamètre, donc x_B = 2·x_M − x_A.'),
      P('c (2)', 'y<sub>B</sub> = 2y<sub>M</sub> − y<sub>A</sub>', 'Trouvez l\'ordonnée du point B.', 2 * b - yA, 'De la même façon que pour l\'abscisse.'),
      PF('D', 'm<sub>MA</sub> · m<sub>tangente</sub> = −1', 'Une tangente au cercle est tracée par le point A. Quel est le coefficient directeur de la tangente ?', -dx, dy, 'La tangente est perpendiculaire au rayon MA. Trouvez le coefficient directeur de MA, prenez son inverse et changez le signe.'),
      PF('Un ', 'y − ' + p(yA) + ' = m(x − ' + p(xA) + ')', 'La tangente coupe l\'axe des ordonnées au point K. Trouvez l\'ordonnée de K.', yA * dy + dx * xA, dy, 'Substituez x = 0 dans l\'équation de la tangente.')] };
  } });

  lq({ id: 'lq-anakh', em: '📐', name: 'Médiatrice et losange', topic: 'merchak', gen: function () {
    var d = R(-3, 6), bs = pick([[3, 4], [4, 3]]), pp = bs[0] * pick([1, -1]), q = bs[1] * pick([1, -1]), t = pick([1, 2, -1, -2]), s = pick([1, 1, 2]);
    var Mx = -q * t, My = d + pp * t, xA = Mx - s * pp, yA = My - s * q, xB = Mx + s * pp, yB = My + s * q;
    return { ex: 'Soient les points ' + mth('A' + pt(xA, yA)) + ' et ' + mth('B' + pt(xB, yB)) + '.<br>La droite ' + mth('ℓ') + ' est la médiatrice du segment ' + mth('AB') + '. La droite ' + mth('ℓ') + ' coupe l\'axe des ordonnées au point ' + mth('D') + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Trouvez le coefficient directeur du segment AB.', yB - yA, xB - xA, 'La différence des ordonnées divisée par la différence des abscisses.'),
      P('b (1)', 'M = milieu de AB', 'Trouvez l\'abscisse de M, le milieu du segment AB.', Mx, 'La moyenne des abscisses de A et B.'),
      P('b (2)', 'y<sub>M</sub> = ' + F('y<sub>A</sub> + y<sub>B</sub>', 2), 'Trouvez l\'ordonnée de M.', My, 'La moyenne des ordonnées.'),
      PF('C', 'm<sub>ℓ</sub> · m<sub>AB</sub> = −1', 'Quel est le coefficient directeur de la droite ℓ ?', -pp, q, 'ℓ est perpendiculaire à AB : retournez la fraction et changez le signe.'),
      P('D', 'y − ' + p(My) + ' = m<sub>ℓ</sub>(x − ' + p(Mx) + ')', 'Trouvez l\'ordonnée du point D.', d, 'ℓ passe par M. Substituez x = 0.'),
      P('e (1)', 'AB = √(Δx² + Δy²)', 'Trouvez la longueur du segment AB.', 10 * s, 'La formule de distance entre deux points.'),
      P('e (2)', 'S = ' + F('AB · MD', 2), 'Calculez l\'aire du triangle ABD.', 25 * s * Math.abs(t), 'DM est la hauteur relative au côté AB, car ℓ est perpendiculaire à AB. Trouvez la longueur de DM.'),
      P('et', 'M = milieu de DE', 'Le point E est placé de sorte que le quadrilatère ADBE soit un losange. Trouvez l\'abscisse de E.', 2 * Mx, 'Les diagonales d\'un losange se coupent en leur milieu, donc M est aussi le milieu de DE.')] };
  } });

  lq({ id: 'lq-kav3', em: '📈', name: 'La droite', topic: 'kav', gen: function () {
    var x1 = R(-4, 4), y1 = R(-4, 5), k = pick([1, 2]), bs = pick([[3, 4], [4, 3], [3, -4], [4, -3]]), x2 = x1 + bs[0] * k, y2 = y1 + bs[1] * k, c = nz(-6, 8);
    return { ex: 'La droite ' + mth('ℓ') + ' passe par les points ' + mth('A' + pt(x1, y1)) + ' et ' + mth('B' + pt(x2, y2)) + '.', steps: [
      PF('U', 'm = ' + F('y<sub>B</sub> − y<sub>A</sub>', 'x<sub>B</sub> − x<sub>A</sub>'), 'Trouvez le coefficient directeur de la droite ℓ.', y2 - y1, x2 - x1, 'La différence des ordonnées divisée par la différence des abscisses.'),
      PF('Dans le ', 'y = mx + n', 'L\'équation de la droite est y = mx + n. Trouvez n.', y1 * (x2 - x1) - (y2 - y1) * x1, x2 - x1, 'Substituez le point A et le coefficient directeur, puis trouvez n.'),
      P('C', 'AB = √(Δx² + Δy²)', 'Trouvez la longueur du segment AB.', 5 * k, 'La formule de distance entre deux points.'),
      P('D', 'x<sub>M</sub> = ' + F('x<sub>A</sub> + x<sub>B</sub>', 2), 'Trouvez l\'abscisse du milieu du segment AB.', (x1 + x2) / 2, 'La moyenne des abscisses.'),
      PF('Un ', 'y = mx + ' + num(c), 'Par le point ' + mth('C' + pt(0, c)) + ' on trace une droite parallèle à ℓ. Trouvez l\'abscisse du point où elle coupe l\'axe des abscisses.', -c * (x2 - x1), y2 - y1, 'Des droites parallèles ont le même coefficient directeur. Substituez y = 0.')] };
  } });

  lq({ id: 'lq-lp', em: '🏭', name: 'Programmation linéaire', topic: 'tichnun-lineari', gen: function () {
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
    var c = pick([['Tables', 'Chaises', 'menuiserie', 'peinture'], ['gâteaux au chocolat', 'gâteaux au fromage', 'préparation de la pâte', 'cuisson'], ['sacs à dos', 'trousses', 'découpe', 'couture']]);
    return { ex: 'Une petite usine fabrique ' + c[0] + ' et ' + c[1] + '. Soit x le nombre de ' + c[0] + ' et y le nombre de ' + c[1] + ' fabriqués par semaine.<br>' +
      lqT([['', 'Heures de ' + c[2], 'Heures de ' + c[3], 'Bénéfice (₪)'], [c[0], a1, a2, p1], [c[1], b1, b2, p2], ['Disponible par semaine', T1, T2, '']]) +
      'La région admissible a quatre sommets : ' + mth('O(0, 0)') + ', ' + mth('A') + ' sur l\'axe des ordonnées, ' + mth('B') + ' sur l\'axe des abscisses, et ' + mth('C') + ' le point d\'intersection des deux contraintes.', steps: [
      P('U', a1 + 'x + ' + b1 + 'y ≤ ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y ≤ ' + T2, 'Trouvez l\'ordonnée du sommet A.', yA, 'Substituez x = 0 dans les deux contraintes. La contrainte qui donne la plus petite valeur est la contrainte active.'),
      P('Dans le ', 'y = 0', 'Trouvez l\'abscisse du sommet B.', xB, 'Substituez y = 0 dans les deux contraintes et prenez la plus petite valeur.'),
      P('c (1)', a1 + 'x + ' + b1 + 'y = ' + T1 + ' , ' + a2 + 'x + ' + b2 + 'y = ' + T2, 'Résolvez le système d\'équations. Quelle est l\'abscisse de C ?', cx, 'Résolvez un système de deux équations (par combinaison ou substitution).'),
      P('c (2)', 'C(' + cx + ', ?)', 'Et quelle est l\'ordonnée de C ?', cy, 'Substituez x dans l\'une des équations.'),
      P('D', 'P = ' + p1 + 'x + ' + p2 + 'y', 'La fonction objectif est le bénéfice. Quel est le bénéfice hebdomadaire maximal ?', p1 * cx + p2 * cy, 'Substituez chaque sommet dans la fonction bénéfice et choisissez la plus grande valeur.'),
      P('Un ', 'P(A) = ' + p2 + ' · ' + yA, 'Si l\'usine ne fabrique que ' + c[1] + ', le plus possible, quel sera le bénéfice ?', p2 * yA, 'C\'est le sommet A.')] };
  } });

  // ---------- חשבון דיפרנציאלי ואינטגרלי ----------
  lq({ id: 'lq-poly', em: '⛰️', name: 'Analyse de polynôme', topic: 'kitzon', gen: function () {
    var pp = R(-3, 1), j = pick([1, 2]), q = pp + 2 * j, a = -3 * (pp + q) / 2, c = 3 * pp * q, d = R(-6, 6);
    var cs = [1, a, c, d], f = function (x) { return pv(cs, x); };
    var shown = 'x³ + ax²' + (c ? sgn(c, (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x') : '') + (d ? sgn(d, Math.abs(d)) : '');
    return { ex: 'Soit la fonction ' + mth('f(x) = ' + shown) + '. ' + mth('a') + ' est un paramètre.<br>La fonction admet un point extrême où ' + mth('x = ' + num(pp)) + '.', steps: [
      P('U', "f′(x) = 3x² + 2ax" + (c ? sgn(c, Math.abs(c)) : '') + ' , f′(' + num(pp) + ') = 0', 'Trouvez la valeur de a.', a, 'En un point extrême, la dérivée est nulle. Substituez x = ' + num(pp) + ' dans la dérivée.'),
      P('Dans le ', "f′(x) = " + poly([3, 2 * a, c]) + ' = 0', 'Trouvez l\'abscisse du second point extrême.', q, 'Résolvez l\'équation du second degré. Une solution est déjà connue.'),
      P('c (1)', 'f(' + num(pp) + ') = ?', 'Trouvez l\'ordonnée du point maximum.', f(pp), 'Le coefficient de x³ est positif, donc le maximum est au point de gauche. Substituez dans la fonction.'),
      P('c (2)', 'f(' + num(q) + ') = ?', 'Trouvez l\'ordonnée du point minimum.', f(q), 'Substituez l\'abscisse du minimum dans la fonction.'),
      P('D', 'g(x) = ' + poly([3, 2 * a, c]), 'Soit la fonction g(x) = f′(x). Calculez l\'aire comprise entre la courbe de g et l\'axe des abscisses.', 4 * j * j * j, 'g s\'annule aux deux points extrêmes de f. L\'aire vaut |f(' + num(q) + ') − f(' + num(pp) + ')|, car f est une primitive de g.')] };
  } });

  lq({ id: 'lq-rational', em: '🎢', name: 'Analyse de fonction rationnelle', topic: 'rationalit', gen: function () {
    var k = R(1, 5), h = pick([1, 2]), a = h === 1 ? pick([2, 3, 4, 6, 8]) : pick([4, 8, 12, 16]), s = h === 1 ? -2 * a : -a / 4;
    return { ex: 'Soit la fonction ' + mth('f(x) = ' + F('a', '(x − ' + k + ')²')) + ', définie sur le domaine ' + mth('x ≠ ' + k) + '. ' + mth('a') + ' est un paramètre positif.<br>On sait qu\'au point où ' + mth('x = ' + (k + h)) + ', le coefficient directeur de la tangente à la courbe de la fonction est ' + mth(num(s)) + '.', steps: [
      P('U', "f′(x) = " + F('−2a', '(x − ' + k + ')³'), 'Trouvez la valeur de a.', a, 'Remplacez x par ' + (k + h) + ' dans la dérivée et posez-la égale à ' + num(s) + '.'),
      P('b (1)', 'x = ?', 'Quelle est l\'équation de l\'asymptote verticale ? Écrivez le nombre (x = ?).', k, 'Le dénominateur est nul.'),
      P('b (2)', 'y = ?', 'Quelle est l\'équation de l\'asymptote horizontale ? Écrivez le nombre (y = ?).', 0, 'Que devient f lorsque x devient très grand ?'),
      PF('C', 'f(0) = ' + F(a, '(0 − ' + k + ')²'), 'Trouvez l\'ordonnée du point où la courbe coupe l\'axe des ordonnées.', a, k * k, 'Substituez x = 0.'),
      PF('D', 'y − f(' + (k + h) + ') = ' + num(s) + '(x − ' + (k + h) + ')', 'La tangente à la courbe au point d\'abscisse x = ' + mth(k + h) + ' coupe l\'axe des abscisses. Trouvez l\'abscisse du point d\'intersection.', 2 * k + 3 * h, 2, 'Calculez f(' + (k + h) + '), écrivez l\'équation de la tangente et substituez y = 0.'),
      PF('Un ', '∫<sub>' + (k + 1) + '</sub><sup>' + (k + 2) + '</sup> ' + F(a, '(x − ' + k + ')²') + ' dx', 'Calculez l\'aire délimitée par la courbe de la fonction, l\'axe des abscisses et les droites x = ' + mth(k + 1) + ' et x = ' + mth(k + 2) + '.', a, 2, 'Primitive : −a/(x − ' + k + ').')] };
  } });

  lq({ id: 'lq-kitzon', em: '▭', name: 'Problème d\'optimisation : rectangle sous une parabole', topic: 'kitzon', gen: function () {
    var m = pick([2, 3]), c = 3 * m * m;
    return { ex: 'Soit la fonction ' + mth('f(x) = ' + c + ' − x²') + '.<br>Le rectangle ' + mth('ABCD') + ' est construit de sorte que les sommets ' + mth('A') + ' et ' + mth('B') + ' soient sur l\'axe des abscisses, et les sommets ' + mth('C') + ' et ' + mth('D') + ' soient sur la courbe de la fonction (' + mth('C') + ' dans le premier quadrant, ' + mth('D') + ' dans le second quadrant).<br>Soit ' + mth('t') + ' l\'abscisse du sommet ' + mth('C') + '.', steps: [
      P('U', 'S = 2t · (' + c + ' − t²)', 'Quelle est l\'aire du rectangle pour t = 1 ?', 2 * (c - 1), 'La largeur du rectangle est 2t, et la hauteur est f(t).'),
      P('Dans le ', "S′(t) = " + 2 * c + ' − 6t² = 0', 'Trouvez la valeur de t pour laquelle l\'aire du rectangle est maximale.', m, 'Dérivez S(t), posez-la égale à zéro et résolvez (t est positif).'),
      P('C', 'S(' + m + ') = ?', 'Quelle est l\'aire maximale du rectangle ?', 4 * m * m * m, 'Substituez t dans l\'expression de l\'aire.'),
      P('D', 'P = 2 · 2t + 2(' + c + ' − t²)', 'Quel est le périmètre du rectangle d\'aire maximale ?', 4 * m + 4 * m * m, 'Deux largeurs et deux hauteurs.'),
      P('e (1)', "P′(t) = 4 − 4t = 0", 'Trouvez la valeur de t pour laquelle le périmètre du rectangle est maximal.', 1, 'Dérivez la fonction périmètre et posez-la égale à zéro.'),
      P('e (2)', 'P(1) = ?', 'Quel est le périmètre maximal ?', 2 * c + 2, 'Substituez t = 1 dans la fonction périmètre.')] };
  } });

  lq({ id: 'lq-sqrt', em: '🌱', name: 'Analyse de fonction racine carrée', topic: 'shoresh-f', gen: function () {
    var m = R(1, 5), a = 3 * m, s; do { s = R(-2, 8); } while (s === 2 * m);
    var k = 2 * m - s;
    return { ex: 'Soit la fonction ' + mth('f(x) = x · √(' + a + ' − x)') + '.', steps: [
      P('U', a + ' − x ≥ 0', 'Le domaine de la fonction est x ≤ ?. Écrivez le nombre.', a, 'L\'expression sous la racine carrée ne peut pas être négative.'),
      P('b (1)', "f′(x) = " + F(2 * a + ' − 3x', '2√(' + a + ' − x)'), 'Trouvez l\'abscisse du point extrême intérieur de f.', 2 * m, 'Dérivez en produit, mettez au même dénominateur et posez le numérateur égal à zéro.'),
      P('b (2)', 'f(' + 2 * m + ') = ' + 2 * m + ' · √' + m, 'Trouvez l\'ordonnée du point extrême (2 décimales).', 2 * m * Math.sqrt(m), 'Substituez dans la fonction.', { tol: 0.011 }),
      P('C', 'g(x) = f(x + k)', 'Soit la fonction g(x) = f(x + k), où k est un paramètre. La fonction g admet un maximum intérieur au point où x = ' + mth(num(s)) + '. Trouvez k.', k, 'Le graphe de g est le graphe de f décalé de k vers la gauche. Le point de maximum se déplace de ' + 2 * m + ' Pour ' + num(s) + '.'),
      P('D', 'x + ' + p(k) + ' ≤ ' + a, 'Le domaine de g est x ≤ ?. Écrivez le nombre.', a - k, 'Remplacez x par x + k dans la condition de la partie a.')] };
  } });

  lq({ id: 'lq-trigf', em: '〰️', name: 'Étude d\'une fonction trigonométrique', topic: 'trig-nigzeret', gen: function () {
    var A = pick([2, 4, 6]), fmax = A * (Math.sqrt(3) / 2 - Math.PI / 6), I = 2 * A - A * Math.PI * Math.PI / 4;
    return { ex: 'Soit la fonction ' + mth('f(x) = ' + A + 'sin x − ' + (A / 2 === 1 ? '' : A / 2) + 'x') + ' sur le domaine ' + mth('0 ≤ x ≤ 2π') + '.', steps: [
      P('U', "f′(x) = " + A + 'cos x − ' + A / 2, 'Quelle est la pente de la tangente au graphe de la fonction au point où x = 0 ?', A / 2, 'Substituez x = 0 dans la dérivée. cos 0 = 1.'),
      PF('b (1)', 'cos x = ' + F(1, 2), 'Trouvez l\'abscisse du premier point extrême. Écrivez combien de fois π (par exemple, 1/4 pour π/4).', 1, 3, 'Il y a deux solutions dans le domaine : π/3 et 2π − π/3.'),
      PF('b (2)', 'x = 2π − ' + F('π', 3), 'Trouvez l\'abscisse du second point extrême, en fonction de π.', 5, 3, 'La seconde solution de cos x = 1/2 dans le domaine.'),
      P('C', 'f(' + F('π', 3) + ') = ' + A + ' · ' + F('√3', 2) + ' − ' + F(A / 2 + 'π', 3), 'Trouvez l\'ordonnée du point de maximum (2 décimales).', fmax, 'f′ est positive avant π/3 et négative après, donc c\'est un maximum. Substituez.', { tol: 0.011 }),
      P('D', '∫<sub>0</sub><sup>π</sup> f(x) dx', 'Calculez l\'intégrale de f de 0 à π (2 décimales).', I, 'Primitive : −' + A + 'cos x − ' + F(A / 2 + 'x²', 2) + '.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-exp', em: '🧪', name: 'Fonction exponentielle', topic: 'exp-ln', gen: function () {
    var a = R(1, 3), e = Math.E;
    return { ex: 'Soit la fonction ' + mth('f(x) = (x − ' + a + ') · e<sup>x</sup>') + '.<br>On donne que ' + mth('F(x) = (x − ' + (a + 1) + ') · e<sup>x</sup>') + ' est une primitive de ' + mth('f(x)') + '.', steps: [
      P('U', 'f(x) = 0', 'Trouvez l\'abscisse du point où le graphe coupe l\'axe des abscisses.', a, 'e^x n\'est jamais nul.'),
      P('Dans le ', 'f(0) = ?', 'Trouvez l\'ordonnée du point où le graphe coupe l\'axe des ordonnées.', -a, 'e⁰ = 1.'),
      P('c (1)', "f′(x) = (x − " + (a - 1) + ') · e<sup>x</sup>', 'Trouvez l\'abscisse du point extrême.', a - 1, 'Dérivez comme un produit : e^x + (x − ' + a + ')e^x.'),
      P('c (2)', 'f(' + (a - 1) + ') = −e<sup>' + (a - 1) + '</sup>', 'Trouvez l\'ordonnée du point extrême (2 décimales).', -Math.pow(e, a - 1), 'Substituez dans la fonction.', { tol: 0.011 }),
      P('D', "f′(" + a + ') = ?', 'Quelle est la pente de la tangente au graphe au point où il coupe l\'axe des abscisses ? (2 décimales)', Math.pow(e, a), 'Remplacez x par ' + a + ' dans la dérivée.', { tol: 0.011 }),
      P('Un ', '|F(' + a + ') − F(0)|', 'Calculez l\'aire délimitée par le graphe de la fonction, l\'axe des abscisses et l\'axe des ordonnées (2 décimales).', Math.pow(e, a) - a - 1, 'Entre 0 et ' + a + ' le graphe est sous l\'axe des abscisses. Utilisez la primitive donnée.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-ln', em: '🔍', name: 'Fonction logarithmique', topic: 'exp-ln', gen: function () {
    var a = R(2, 5);
    return { ex: 'Soit la fonction ' + mth('f(x) = x − ' + a + 'ln x') + ', définie sur le domaine ' + mth('x > 0') + '.', steps: [
      P('U', "f′(x) = 1 − " + F(a, 'x'), 'Trouvez l\'abscisse du point extrême.', a, 'Posez la dérivée égale à zéro.'),
      P('Dans le ', 'f(' + a + ') = ' + a + ' − ' + a + 'ln ' + a, 'Trouvez l\'ordonnée du point extrême (2 décimales).', a - a * Math.log(a), 'Substituez dans la fonction. À la calculatrice : ln.', { tol: 0.011 }),
      P('C', "f′(1) = ?", 'Quelle est la pente de la tangente au graphe au point où x = 1 ?', 1 - a, 'Substituez x = 1 dans la dérivée.'),
      P('D', 'y − 1 = ' + num(1 - a) + '(x − 1)', 'La tangente au point où x = 1 coupe l\'axe des ordonnées. Trouvez l\'ordonnée du point d\'intersection.', a, 'f(1) = 1, car ln 1 = 0. Substituez x = 0 dans l\'équation de la tangente.'),
      P('Un ', '∫<sub>' + a + '</sub><sup>' + a + 'e</sup> (1 − ' + F(a, 'x') + ') dx', 'Soit la fonction g(x) = f′(x). Calculez l\'aire comprise entre le graphe de g, l\'axe des abscisses et la droite d\'équation x = ' + mth(a + 'e') + ' (2 décimales).', a * (Math.E - 2), 'g est nulle en x = ' + a + '. Une primitive de g est f elle-même.', { tol: 0.011 })] };
  } });

  // ---------- סדרות וגדילה ודעיכה ----------
  lq({ id: 'lq-sidra', em: '🪜', name: 'Suites géométriques et arithmétiques', topic: 'handasit', gen: function () {
    var q = pick([2, 2, 3]), n = q === 3 ? pick([4, 5]) : pick([5, 6, 7]), a = 5 * R(2, 12), T3 = a * (1 + q + q * q), price = pick([20, 30, 40, 50]);
    var tot = a * (Math.pow(q, n) - 1) / (q - 1), rev = tot * price, k, d, x1, ok = false, t;
    for (t = 0; t < 600 && !ok; t++) { k = R(4, 10); d = 10 * R(1, 30); var rem = rev - d * k * (k - 1); if (rem > 0 && rem % (2 * k) === 0) { x1 = rem / (2 * k); ok = x1 >= 20; } }
    var half = ok;
    if (!ok) { k = R(4, 8); d = 50 * R(1, 4); x1 = 100 * R(2, 9); }
    var D = k * x1 + d * k * (k - 1) / 2;
    return { ex: 'Une foire aux livres dure ' + mth(n) + ' jours. Chaque jour, le nombre de livres vendus était multiplié par ' + mth(q) + ' livres que la veille.<br>Les trois premiers jours, les ventes totales ont atteint ' + mth(T3) + ' livres.', steps: [
      P('U', 'a₁ + a₁·' + q + ' + a₁·' + q * q + ' = ' + T3, 'Combien de livres ont été vendus le premier jour ?', a, 'Il s\'agit d\'une suite géométrique de raison ' + q + '. Mettez a₁ en facteur.'),
      P('Dans le ', 'a<sub>' + n + '</sub> = a₁ · ' + q + '<sup>' + (n - 1) + '</sup>', 'Combien de livres ont été vendus le dernier jour de la foire ?', a * Math.pow(q, n - 1), 'Le terme général d\'une suite géométrique.'),
      P('C', 'S<sub>' + n + '</sub> · ' + price, 'Chaque livre a été vendu ' + mth(price) + ' shekels. Quel a été le chiffre d\'affaires total de tous les jours de la foire ?', rev, 'Somme de la suite géométrique : a₁(q^n − 1)/(q − 1), multipliée par le prix.'),
      P('D', F('k', 2) + '(2·' + x1 + ' + (k − 1)·' + d + ') = ' + D, 'Sur combien de mois le responsable de la foire a-t-il effectué le don ?', k, 'Il s\'agit d\'une suite arithmétique. Substituez dans la formule de la somme et résolvez une équation du second degré (k est positif).', { given: (half ? 'Le responsable de la foire a fait don de la moitié de tout le chiffre d\'affaires' : 'Le responsable de la foire a fait don de ' + mth(D) + ' shekels') + ' en versements mensuels : le premier mois ' + mth(x1) + ' shekels, puis chaque mois ' + mth(d) + ' shekels de plus que le mois précédent.' }),
      P('Un ', 'a<sub>k</sub> = ' + x1 + ' + (k − 1)·' + d, 'Combien de shekels le responsable a-t-il donnés le dernier mois ?', x1 + (k - 1) * d, 'Le terme général d\'une suite arithmétique.')] };
  } });

  lq({ id: 'lq-gdila', em: '🦠', name: 'Croissance et décroissance : deux cultures', topic: 'gdila', gen: function () {
    var A0 = 50 * R(4, 16), B0 = A0 * R(3, 8), g = pick([10, 15, 20, 25]), r = pick([5, 10, 15, 20]), G = 1 + g / 100, Q = 1 - r / 100;
    var A4 = A0 * Math.pow(G, 4), B4 = B0 * Math.pow(Q, 4), te = Math.log(B0 / A0) / Math.log(G / Q), Ve = A0 * Math.pow(G, te), r3 = 100 * (1 - Math.pow(A0 / B0, 1 / 3) * G);
    var tolV = function (v) { return Math.max(1, v * 0.006); };
    return { ex: 'Deux cultures bactériennes ont été cultivées en laboratoire.<br>La culture A a débuté avec ' + mth(A0) + ' bactéries, et leur nombre augmente de ' + mth(g + '%') + ' chaque heure.<br>La culture B a débuté avec ' + mth(B0) + ' bactéries. Un médicament a été ajouté à la culture B, et le nombre de bactéries diminue de ' + mth(r + '%') + ' chaque heure.', steps: [
      P('U', 'A(4) = ' + A0 + ' · ' + G + '<sup>4</sup>', 'Combien de bactéries y avait-il dans la culture A après 4 heures ? (Arrondir à l\'entier)', A4, 'Croissance de ' + g + '% signifie multiplier par ' + G + ' chaque heure.', { tol: 1 }),
      P('Dans le ', 'B(4) = ' + B0 + ' · ' + Q + '<sup>4</sup>', 'Combien de bactéries y avait-il dans la culture B après 4 heures ? (Arrondir à l\'entier)', B4, 'Décroissance de ' + r + '% signifie multiplier par ' + Q + ' chaque heure.', { tol: 1 }),
      P('C', A0 + ' · ' + G + '<sup>t</sup> = ' + B0 + ' · ' + Q + '<sup>t</sup>', 'Au bout de combien d\'heures les deux cultures auront-elles le même nombre de bactéries ? (2 décimales)', te, 'Réarrangez : (' + G + '/' + Q + ')^t = ' + B0 / A0 + ', et résolvez à l\'aide d\'un logarithme.', { tol: 0.02 }),
      P('D', 'A(t) = ' + A0 + ' · ' + G + '<sup>t</sup>', 'Combien de bactéries y aura-t-il dans chaque culture à ce moment-là ? (Arrondir à l\'entier)', Ve, 'Substituez t de la partie 3.', { tol: tolV(Ve) }),
      P('Un ', A0 + ' · ' + G + '<sup>3</sup> = ' + B0 + ' · q<sup>3</sup>', 'De quel pourcentage par heure la culture B aurait-elle dû diminuer pour que les cultures soient égales après seulement 3 heures ? (1 décimale)', r3, 'Trouvez q à l\'aide d\'une racine cubique. Le pourcentage de décroissance est (1 − q)·100.', { tol: 0.15 })] };
  } });

  lq({ id: 'lq-gdila3', em: '🚗', name: 'Décroissance : dépréciation', topic: 'gdila', gen: function () {
    var P0 = 5000 * R(16, 30), r = R(8, 15), Q = 1 - r / 100, n2 = Math.ceil(Math.log(.5) / Math.log(Q) - 1e-9), Q0 = 5000 * R(10, 24), s = R(6, 18), Q3 = Math.round(Q0 * Math.pow(1 - s / 100, 3));
    return { ex: 'Une voiture neuve a été achetée ' + mth(P0.toLocaleString('en-US')) + ' ₪. Chaque année, la valeur de la voiture baisse de ' + mth(r + '%') + ' de sa valeur au début de cette année-là.', steps: [
      P('U', P0 + ' · ' + rd(Q, 2), 'Quelle est la valeur de la voiture après un an ?', P0 * Q, 'Une baisse de ' + r + '% signifie ' + (100 - r) + '% de la valeur.'),
      P('Dans le ', P0 + ' · ' + rd(Q, 2) + '<sup>4</sup>', 'Quelle est la valeur de la voiture après 4 ans ? (Arrondir au shekel le plus proche)', P0 * Math.pow(Q, 4), 'Multipliez 4 par ' + rd(Q, 2) + '.', { tol: 1 }),
      P('C', rd(Q, 2) + '<sup>n</sup> < 0.5', 'Au bout de combien d\'années entières (au plus tôt) la voiture vaudra-t-elle moins de la moitié de son prix d\'achat ?', n2, 'Vous pouvez procéder année par année, ou résoudre à l\'aide d\'un logarithme et arrondir par excès.'),
      P('D', Q0 + ' · q<sup>3</sup> = ' + Q3, 'Une autre voiture a été achetée ' + mth(Q0.toLocaleString('en-US')) + ' ₪, et après 3 ans elle valait ' + mth(Q3.toLocaleString('en-US')) + ' ₪. De quel pourcentage sa valeur a-t-elle baissé chaque année ? (1 décimale)', 100 * (1 - Math.pow(Q3 / Q0, 1 / 3)), 'Divisez, prenez la racine cubique, puis calculez le pourcentage de baisse.', { tol: 0.15 })] };
  } });

  // ---------- גאומטריה במישור ובמרחב ----------
  lq({ id: 'lq-merchav', em: '📦', name: 'Pavé droit : diagonales, angle et volume', topic: 'merchav', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]]), k = Q4[3] <= 9 ? pick([1, 2]) : 1;
    var dims = shuf(Q4.slice(0, 3)).map(function (v) { return v * k; }), a = dims[0], b = dims[1], c = dims[2], dd = Q4[3] * k, V = a * b * c;
    return { ex: 'Soit un pavé droit ' + mth('ABCDA′B′C′D′') + ' dont la base est le rectangle ' + mth('ABCD') + '.<br>' + mth('AB = ' + a) + ' cm, ' + mth('BC = ' + b) + ' cm, et la hauteur du pavé est ' + mth('AA′ = ' + c) + ' cm.', steps: [
      P('U', 'AC = √(' + a + '² + ' + b + '²)', 'Trouvez la longueur de la diagonale de base AC (2 décimales).', Math.sqrt(a * a + b * b), 'Le théorème de Pythagore dans le triangle ABC.', { tol: 0.011 }),
      P('Dans le ', 'AC′ = √(AC² + CC′²)', 'Trouvez la longueur de la diagonale du pavé AC′.', dd, 'Le théorème de Pythagore dans le triangle ACC′, où l\'angle C est droit.'),
      P('C', 'sin∢C′AC = ' + F('CC′', 'AC′'), 'Trouvez l\'angle entre la diagonale AC′ et la base du pavé (en degrés, 1 décimale).', Math.asin(c / dd) * 180 / Math.PI, 'La projection de AC′ sur la base est AC. Le côté opposé à l\'angle est CC′.', { tol: 0.15 }),
      P('D', 'V = ' + a + ' · ' + b + ' · ' + c, 'Quel est le volume du pavé (en cm³) ?', V, 'Longueur multipliée par largeur multipliée par hauteur.'),
      PF('Un ', 'V = ⅓ · S<sub>ABCD</sub> · CC′', 'Quel est le volume de la pyramide C′ABCD (sommet C′ et base ABCD) ?', V, 3, 'La pyramide et le pavé ont la même base et la même hauteur.')] };
  } });

  lq({ id: 'lq-trig-tri', em: '🔺', name: 'Loi des cosinus et aire d\'un triangle', topic: 'sinusim', gen: function () {
    var b = R(4, 12), c = R(4, 12), al; do { al = 5 * R(7, 26); } while (al === 90);
    var ar = al * Math.PI / 180, a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(ar)), B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / Math.PI;
    var S = b * c * Math.sin(ar) / 2, Rr = a / (2 * Math.sin(ar)), hC = b * Math.sin(ar);
    return { ex: 'Dans le triangle ' + mth('ABC') + ' on donne : ' + mth('AB = ' + c) + ' cm, ' + mth('AC = ' + b) + ' cm, ' + mth('∢BAC = ' + al + '°') + '.', steps: [
      P('U', 'BC² = ' + c + '² + ' + b + '² − 2·' + c + '·' + b + '·cos' + al + '°', 'Trouvez la longueur du côté BC (2 décimales).', a, 'La loi des cosinus.', { tol: 0.011 }),
      P('Dans le ', 'cos∢B = ' + F('BC² + AB² − AC²', '2 · BC · AB'), 'Trouvez la mesure de l\'angle ABC (en degrés, 1 décimale).', B, 'La loi des cosinus à l\'envers (plus sûre que la loi des sinus, car il n\'y a pas deux possibilités).', { tol: 0.2 }),
      P('C', 'S = ½ · ' + c + ' · ' + b + ' · sin' + al + '°', 'Calculez l\'aire du triangle (2 décimales).', S, 'La moitié du produit de deux côtés par le sinus de l\'angle compris entre eux.', { tol: 0.011 }),
      P('D', '2R = ' + F('BC', 'sin∢A'), 'Trouvez le rayon du cercle circonscrit au triangle (2 décimales).', Rr, 'La loi des sinus.', { tol: 0.02 }),
      P('Un ', 'h = ' + F('2S', 'AB'), 'Trouvez la longueur de la hauteur issue du sommet C sur le côté AB (2 décimales).', hC, 'L\'aire vaut la moitié d\'un côté multipliée par la hauteur relative à ce côté.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-trig3', em: '🪜', name: 'Trigonométrie : une échelle et un mur', topic: 'trigo', gen: function () {
    var L = pick([4, 5, 6, 8, 10]), al = R(60, 75), dl = pick([0.5, 1]), ar = al * Math.PI / 180;
    var h1 = L * Math.sin(ar), x1 = L * Math.cos(ar), be = Math.acos((x1 + dl) / L), h2 = L * Math.sin(be);
    return { ex: 'Une échelle de ' + mth(L) + ' mètres est appuyée contre un mur vertical. L\'angle entre l\'échelle et le sol est ' + mth(al + '°') + '.', steps: [
      P('U', 'h = ' + L + ' · sin' + al + '°', 'Quelle hauteur l\'échelle atteint-elle sur le mur ? (2 décimales)', h1, 'La hauteur est le côté opposé à l\'angle.', { tol: 0.011 }),
      P('Dans le ', 'd = ' + L + ' · cos' + al + '°', 'Quelle est la distance entre le pied de l\'échelle et le mur ? (2 décimales)', x1, 'Le côté adjacent à l\'angle.', { tol: 0.011 }),
      P('C', 'cos β = ' + F('d + ' + dl, L), 'Le pied de l\'échelle a glissé et s\'est éloigné du mur de ' + mth(dl) + ' mètres. Quel est le nouvel angle entre l\'échelle et le sol ? (en degrés, 1 décimale)', be * 180 / Math.PI, 'La nouvelle distance au mur est la réponse à la question 2 plus ' + dl + '.', { tol: 0.2 }),
      P('D', 'h − ' + L + ' · sin β', 'De combien de mètres le haut de l\'échelle est-il descendu ? (2 décimales)', h1 - h2, 'Calculez la nouvelle hauteur et soustrayez-la de la hauteur de la partie 1.', { tol: 0.02 })] };
  } });

  lq({ id: 'lq-dimyon', em: '🪞', name: 'Triangles semblables', topic: 'dimyon', gen: function () {
    var pp = R(2, 6), q = R(2, 6), g = gcd(pp, q), r = (pp / g) * R(1, 4), e = (pp / g) * R(1, 4), S = pp * pp * R(1, 3);
    if (r < 2) r *= 2;
    var BC = r * (pp + q) / pp, EC = e * q / pp, trap = S * q * (2 * pp + q) / (pp * pp);
    return { ex: 'Dans le triangle ' + mth('ABC') + ' Le point ' + mth('D') + ' est sur le côté ' + mth('AB') + ' et le point ' + mth('E') + ' est sur le côté ' + mth('AC') + ', tel que ' + mth('DE ∥ BC') + '.<br>' + mth('AD = ' + pp) + ' cm, ' + mth('DB = ' + q) + ' cm, ' + mth('DE = ' + r) + ' cm, ' + mth('AE = ' + e) + ' cm.', steps: [
      PF('U', 'k = ' + F('AD', 'AB'), 'Quel est le rapport de similitude entre le triangle ADE et le triangle ABC ?', pp, pp + q, 'Les triangles sont semblables (un angle commun et des angles correspondants). AB = AD + DB.'),
      P('Dans le ', F('DE', 'BC') + ' = ' + F(pp, pp + q), 'Trouvez la longueur du côté BC.', BC, 'Tous les côtés correspondants sont dans le même rapport.'),
      P('C', F('AE', 'AC') + ' = ' + F(pp, pp + q), 'Trouvez la longueur du segment EC.', EC, 'Calculez AC et soustrayez AE.'),
      PF('D', F('S<sub>ADE</sub>', 'S<sub>ABC</sub>') + ' = k²', 'Quel est le rapport entre l\'aire du triangle ADE et l\'aire du triangle ABC ?', pp * pp, (pp + q) * (pp + q), 'Le rapport des aires est égal au carré du rapport de similitude.'),
      P('Un ', 'S<sub>DBCE</sub> = S<sub>ABC</sub> − S<sub>ADE</sub>', 'Sachant que l\'aire du triangle ADE est ' + mth(S) + ' cm². Trouvez l\'aire du trapèze DBCE.', trap, 'Trouvez l\'aire de ABC à l\'aide du rapport des aires, puis soustrayez.')] };
  } });

  lq({ id: 'lq-shetach', em: '🌳', name: 'Aire, périmètre et Pythagore', topic: 'pitagoras', gen: function () {
    var tr = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]]), sw = Math.random() < .5, a = sw ? tr[1] : tr[0], b = sw ? tr[0] : tr[1], c = tr[2];
    var fp = pick([25, 30, 40, 45]), gp = pick([12, 15, 20]);
    return { ex: 'Une cour rectangulaire ' + mth('ABCD') + '. ' + mth('AB = ' + a) + ' mètres, ' + mth('BC = ' + b) + ' mètres.<br>Le long de la diagonale ' + mth('AC') + ' un chemin a été pavé, divisant la cour en deux triangles.', steps: [
      P('U', a + ' · ' + b, 'Quelle est l\'aire de la cour (en m²) ?', a * b, 'Longueur fois largeur.'),
      P('Dans le ', 'AC = √(' + a + '² + ' + b + '²)', 'Quelle est la longueur du chemin AC ?', c, 'Le théorème de Pythagore dans le triangle ABC.'),
      P('C', a + ' + ' + b + ' + AC', 'Quel est le périmètre du triangle ABC ?', a + b + c, 'Additionnez les trois côtés.'),
      P('D', '2(' + a + ' + ' + b + ') · ' + fp, 'La cour entière va être clôturée. Chaque mètre de clôture coûte ' + mth(fp) + ' ₪. Combien coûtera la clôture ?', 2 * (a + b) * fp, 'Le périmètre du rectangle multiplié par le prix au mètre.'),
      P('Un ', F(a + ' · ' + b, 2) + ' · ' + gp, 'Du gazon va être planté dans le triangle ABC. Chaque m² de gazon coûte ' + mth(gp) + ' ₪. Combien coûtera le gazon ?', a * b / 2 * gp, 'L\'aire du triangle est la moitié de l\'aire du rectangle.')] };
  } });

  // ---------- אחוזים ומודל קווי ----------
  lq({ id: 'lq-ahuzim', em: '％', name: 'Pourcentages : comparaison de prix', topic: 'achuzim', gen: function () {
    var P0 = 100 * R(10, 60), d = pick([10, 15, 20, 25]), u = pick([10, 20]), w = pick([10, 15, 20, 25]), A = P0 * (1 - d / 100), B = P0 * (1 + u / 100) * (1 - w / 100);
    if (Math.abs(A - B) < 1) w += 5, B = P0 * (1 + u / 100) * (1 - w / 100);
    var lo = Math.min(A, B), hi = Math.max(A, B), n = pick([3, 4, 6, 10, 12]), f = pick([2, 3, 5]);
    return { ex: 'Le prix d\'un appareil électrique est de ' + mth(P0.toLocaleString('en-US')) + ' ₪.<br>Le magasin A accorde une remise de ' + mth(d + '%') + ' sur le prix.<br>Le magasin B a augmenté le prix de ' + mth(u + '%') + ', puis a accordé une remise de ' + mth(w + '%') + ' sur le nouveau prix.', steps: [
      P('U', P0 + ' · ' + rd(1 - d / 100, 2), 'Quel est le prix de l\'appareil au magasin A ?', A, 'Une remise de ' + d + '% signifie ' + (100 - d) + '% sur le prix.'),
      P('Dans le ', P0 + ' · ' + rd(1 + u / 100, 2) + ' · ' + rd(1 - w / 100, 2), 'Quel est le prix de l\'appareil au magasin B ?', B, 'Augmentez d\'abord le prix, puis appliquez la remise sur le nouveau prix.', { tol: 0.011 }),
      P('C', F(rd(hi - lo, 2), rd(lo, 2)) + ' · 100', 'De quel pourcentage le prix du magasin le plus cher est-il supérieur au prix du magasin le moins cher ? (1 décimale)', 100 * (hi - lo) / lo, 'Divisez la différence par le prix le plus bas (la base de comparaison) et multipliez par 100.', { tol: 0.06 }),
      P('D', F(rd(lo, 2) + ' · ' + rd(1 + f / 100, 2), n), 'Dans le magasin le moins cher, vous pouvez payer en ' + mth(n) + ' mensualités égales, avec une majoration de ' + mth(f + '%') + ' sur le prix. Quel sera le montant de chaque mensualité ? (2 décimales)', lo * (1 + f / 100) / n, 'Ajoute ' + f + '% sur le prix le plus bas, puis divisez par le nombre de mensualités.', { tol: 0.011 })] };
  } });

  lq({ id: 'lq-linear', em: '📈', name: 'Modèle linéaire : comparer les formules', topic: 'kav', gen: function () {
    var c1 = R(5, 15), dl = R(3, 8), c2 = c1 + dl, F2 = 10 * R(0, 5), x0 = R(8, 20), F1 = F2 + dl * x0, u; do { u = R(4, 24); } while (u === x0);
    var Bd = F2 + c2 * R(6, 15) + R(0, c2 - 1);
    return { ex: 'Une salle de sport propose deux formules :<br>Formule A : des frais d’adhésion de ' + mth(F1) + ' ₪ par mois, plus ' + mth(c1) + ' ₪ par séance.<br>Formule B : ' + (F2 ? 'des frais d’adhésion de ' + mth(F2) + ' ₪ par mois, plus ' : '') + mth(c2) + ' ₪ par séance.<br>Soit ' + mth('x') + ' le nombre de séances par mois.', steps: [
      P('U', 'y = ' + F1 + ' + ' + c1 + 'x', 'Combien paiera un abonné à la formule A pour ' + mth(u) + ' séances par mois ?', F1 + c1 * u, 'Remplacez x par ' + u + '.'),
      P('Dans le ', 'y = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'Combien paiera un abonné à la formule B pour ' + mth(u) + ' séances ?', F2 + c2 * u, 'Remplacez x par ' + u + '.'),
      P('C', F1 + ' + ' + c1 + 'x = ' + (F2 ? F2 + ' + ' : '') + c2 + 'x', 'Pour un certain nombre de séances, les deux formules coûtent le même prix. Quel est ce nombre de séances ?', x0, 'Égalisez les deux expressions et résolvez.'),
      P('D', (F2 ? F2 + ' + ' : '') + c2 + 'x ≤ ' + Bd, 'Un abonné à la formule B a un budget de ' + mth(Bd) + ' ₪ par mois. Quel est le plus grand nombre de séances qu’il peut acheter ?', Math.floor((Bd - F2) / c2), 'Résolvez l’inégalité et prenez le plus grand nombre entier.')] };
  } });

  lq({ id: 'lq-quad', em: '🏀', name: 'Modèle quadratique : lancer une balle', topic: 'parabola', gen: function () {
    var v = pick([10, 20, 30]), h0 = 5 * R(1, 5), tm = v / 10, hm = v * v / 20 + h0, tg = (v + Math.sqrt(v * v + 20 * h0)) / 10;
    return { ex: 'Une balle est lancée vers le haut depuis le toit d’un immeuble. La hauteur de la balle au-dessus du sol (en mètres) après ' + mth('t') + ' secondes est ' + mth('h(t) = −5t² + ' + v + 't + ' + h0) + '.', steps: [
      P('U', 'h(1) = −5 + ' + v + ' + ' + h0, 'Quelle est la hauteur de la balle après une seconde ?', -5 + v + h0, 'Remplacez t = 1.'),
      P('Dans le ', 't = ' + F('−b', '2a') + ' = ' + F(-v, -10), 'Au bout de combien de secondes la balle atteint-elle sa hauteur maximale ?', tm, 'La coordonnée t du sommet de la parabole.'),
      P('C', 'h(' + tm + ') = ?', 'Quelle est la hauteur maximale de la balle ?', hm, 'Remplacez par la réponse de la partie 2.'),
      P('D', '−5t² + ' + v + 't + ' + h0 + ' = 0', 'Au bout de combien de secondes la balle touche-t-elle le sol ? (2 décimales)', tg, 'Résolvez l’équation du second degré et prenez la solution positive.', { tol: 0.011 }),
      P('Un ', 'h(t) = ' + h0, 'La balle a été lancée depuis une hauteur de ' + mth(h0) + ' mètres. Combien de temps la balle est-elle restée au-dessus de cette hauteur ?', v / 5, 'Résolvez h(t) = ' + h0 + ' : l’une des solutions est t = 0.')] };
  } });

  // ---------- וקטורים ומספרים מרוכבים ----------
  lq({ id: 'lq-vector', em: '➡️', name: 'Vecteurs dans l’espace', topic: 'vektor', gen: function () {
    var Q4 = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]), u = shuf(Q4.slice(0, 3)).map(function (x) { return x * pick([1, -1]); }), dd = Q4[3], v, cr;
    do { v = [R(-4, 4), R(-4, 4), R(-4, 4)]; cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; } while (!(cr[0] || cr[1] || cr[2]));
    var A = [R(-3, 3), R(-3, 3), R(-3, 3)], B = [A[0] + u[0], A[1] + u[1], A[2] + u[2]], C = [A[0] + v[0], A[1] + v[1], A[2] + v[2]];
    var dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], lv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), ang = Math.acos(dot / (dd * lv)) * 180 / Math.PI;
    var area = Math.sqrt(cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]) / 2;
    return { ex: 'Soient les points ' + mth('A' + pt(A[0], A[1], A[2])) + ', ' + mth('B' + pt(B[0], B[1], B[2])) + ', ' + mth('C' + pt(C[0], C[1], C[2])) + '.', steps: [
      P('U', '|AB| = √(' + u.map(p).join('² + ') + '²)', 'Calculez la longueur du vecteur AB.', dd, 'Calculez les coordonnées de AB = B − A, puis prenez la racine carrée de la somme des carrés.'),
      P('Dans le ', 'AB · AC', 'Calculez le produit scalaire de AB et AC.', dot, 'Multipliez composante par composante, puis additionnez.'),
      P('C', 'cos α = ' + F('AB · AC', '|AB| · |AC|'), 'Calculez la mesure de l’angle BAC (en degrés, 1 décimale).', ang, 'Divisez le produit scalaire par le produit des longueurs.', { tol: 0.15 }),
      P('D', 'S = ½ · |AB| · |AC| · sin α', 'Calculez l’aire du triangle ABC (2 décimales).', area, 'La moitié du produit des longueurs multipliée par le sinus de l’angle de la partie 3.', { tol: 0.03 }),
      P('Un ', 'D = B + AC', 'Le point D est placé de sorte que le quadrilatère ABDC soit un parallélogramme. Quelle est la cote z de D ?', A[2] + u[2] + v[2], 'Dans le parallélogramme ABDC : BD = AC.')] };
  } });

  lq({ id: 'lq-complex', em: '🌀', name: 'Nombres complexes', topic: 'merukav', gen: function () {
    var bs = pick([[3, 4], [4, 3], [5, 12], [12, 5], [3, 4], [4, 3]]), k = bs[0] < 5 && Math.random() < .3 ? 2 : 1, a = bs[0] * k * pick([1, -1]), b = bs[1] * k * pick([1, -1]), r = Math.sqrt(a * a + b * b);
    var th = Math.atan2(b, a) * 180 / Math.PI; if (th < 0) th += 360; var th3 = (3 * th) % 360;
    return { ex: 'Soit le nombre complexe ' + mth('z = ' + zs(a, b)) + '.', steps: [
      P('U', '|z| = √(' + p(a) + '² + ' + p(b) + '²)', 'Calculez le module de z.', r, 'La racine carrée de la somme des carrés des parties réelle et imaginaire.'),
      P('b (1)', 'z² = (' + zs(a, b) + ')²', 'Quelle est la partie réelle de z² ?', a * a - b * b, '(a + bi)² = a² − b² + 2abi.'),
      P('b (2)', 'Im(z²) = 2ab', 'Quelle est la partie imaginaire de z² ?', 2 * a * b, 'Le double du produit des parties réelle et imaginaire.'),
      P('C', 'z · z̄ = |z|²', 'Calculez z multiplié par son conjugué.', r * r, 'Le produit d’un nombre par son conjugué est le carré de son module.'),
      P('D', 'tan θ = ' + F(b, a), 'Calculez l’argument de z, entre 0° et 360° (1 décimale).', th, 'Déterminez d’abord dans quel quadrant se trouve z.', { tol: 0.15 }),
      P('Un ', 'arg(z³) = 3θ', 'Calculez l’argument de z³, entre 0° et 360° (1 décimale).', th3, 'D’après la formule de Moivre, multipliez l’argument par 3 et retranchez 360° si nécessaire.', { tol: 0.4 })] };
  } });

  // מבנה המבחן לדוגמה לכל שאלון, לפי השאלונים של חורף תשפ״ו (תוכנית חדשה): הפרקים, כמה שאלות עונים ונקודות לשאלה.
  // 'short' = שאלה של פרק השאלות הקצרות (שני תרגילים קצרים מנושאי השאלון).
  var LQX = {
    '35172': { pts: 20, n: 6, ch: [['', ['lq-stat6', 'lq-cards', 'lq-ahuzim', 'lq-linear', 'lq-shetach', 'lq-seker']]] },
    '35371': { pts: 22, n: 6, ch: [['', ['lq-gdila3', 'lq-stiya', 'lq-cards', 'lq-prob-tree', 'lq-trig3', 'lq-dimyon']]] },
    '35372': { pts: 27, n: 4, ch: [['Partie 1 – Programmation linéaire, géométrie analytique', ['lq-lp', 'lq-kav3']], ['Partie 2 – Loi normale, modèle quadratique, solides dans l’espace', ['lq-normal', 'lq-quad', 'lq-merchav']]] },
    '35471': { pts: 20, n: 5, ch: [['Partie 1 – Statistiques et probabilités', ['lq-normal', 'lq-regression', 'lq-prob-tree']], ['Partie 2 – Géométrie', ['lq-circle', 'lq-anakh']], ['Partie 3 – Calcul différentiel et intégral', ['lq-poly', 'lq-rational', 'lq-kitzon', 'lq-sqrt']]] },
    '35472': { pts: 100 / 3, n: 3, ch: [['Partie 1 – Suites, géométrie dans l’espace, croissance et décroissance', ['lq-sidra', 'lq-merchav', 'lq-gdila']], ['Partie 2 – Fonctions exponentielles et logarithmiques', ['lq-exp', 'lq-ln']]] },
    '35571': { pts: 20, n: 5, ch: [['Partie 1 – Questions courtes', ['short']], ['Partie 2 – Suites et probabilités', ['lq-bernoulli', 'lq-sidra', 'lq-prob-tree']], ['Partie 3 – Géométrie plane et trigonométrie', ['lq-trig-tri', 'lq-circle']], ['Partie 4 – Calcul différentiel et intégral', ['lq-trigf', 'lq-sqrt', 'lq-kitzon', 'lq-rational', 'lq-poly']]] },
    '35572': { pts: 100 / 3, n: 3, ch: [['Partie 1 – Géométrie analytique, vecteurs, nombres complexes', ['lq-vector', 'lq-complex', 'lq-circle']], ['Partie 2 – Croissance et décroissance, fonctions exponentielles et logarithmiques', ['lq-gdila', 'lq-exp', 'lq-ln']]] }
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
  var QN = [['35172', '3 unités · Examen 35172', 'Premier examen : données et graphiques, statistiques et probabilités, périmètres et aires, Pythagore, pourcentages et modèles linéaires', 6, 90, 'Six questions, 20 points chacune. Répondez à autant de questions que vous voulez et obtenez jusqu’à 100 points. Une heure et demie.'],
    ['35371', '3 unités · Examen 35371', 'Croissance et décroissance, écart type, probabilités, rapport et similitude, trigonométrie, angles et quadrilatères (y compris le programme de 10e année)', 6, 135, 'Six questions, 22 points chacune. Répondez à autant de questions que vous voulez et obtenez jusqu’à 100 points. Deux heures et quart.'],
    ['35372', '3 unités · Examen 35372', 'Loi normale, modèle quadratique, programmation linéaire, solides dans l’espace et la droite', 4, 135, 'Six questions en deux parties. Répondez à 4, dont au moins une de chaque partie, 27 points par question. Deux heures et quart.'],
    ['35471', '4 unités · Examen 35471', 'Géométrie analytique et cercle, fonctions et dérivées, problèmes d’optimisation, intégrales, trigonométrie, statistiques, régression, loi normale et probabilités', 5, 210, 'Huit questions en trois parties. Répondez à 5, dont au moins une de chaque partie, 20 points par question. Trois heures et demie.'],
    ['35472', '4 unités · Examen 35472', 'Vecteurs et solides dans l’espace, fonctions exponentielles et logarithmiques, croissance et décroissance, suites', 3, 120, 'Cinq questions en deux parties. Répondez à 3, dont au moins une de chaque partie, 33⅓ points par question. Deux heures.'],
    ['35571', '5 unités · Examen 35571', 'Géométrie analytique et cercle, similitude et Thalès, calcul différentiel et intégral, fonctions trigonométriques, suites et raisonnement par récurrence, probabilités et Bernoulli', 5, 225, 'Huit questions en quatre parties. Répondez à 5 : au moins une de la première ou de la deuxième partie, et au moins une de chacune des troisième et quatrième parties. 20 points par question. Trois heures et 45 minutes.'],
    ['35572', '5 unités · Examen 35572', 'Géométrie analytique et coniques, puissances et logarithmes, croissance et décroissance, vecteurs et espace, nombres complexes', 3, 150, 'Cinq questions en deux parties. Répondez à 3, dont au moins une de chaque partie, 33⅓ points par question. Deux heures et demie.']];
  window.MX = { T: T, QN: QN, LQ: LQ, LQX: LQX, lqPick: lqPick, parseVal: parseVal, gcd: gcd };
  if (DATA_ONLY) return;
  function card(t) {
    var s = st.t[t.id], stars = '';
    for (var i = 1; i <= 3; i++) stars += '<i class="' + (s && s.max >= i ? 'on' : '') + '">★</i>';
    return '<button type="button" class="mx-topic" data-topic="' + t.id + '"><span class="em" aria-hidden="true">' + t.em + '</span><span><b>' + t.name + '</b><small>' + t.grade + (s && s.done ? ' · ' + s.done + ' exercices' : '') + '</small></span><span class="mx-stars" aria-label="Étapes réussies">' + stars + '</span></button>';
  }
  function renderList() {
    var html = T.filter(function (t) { return !t.bg; }).map(card).join('');
    html += '<h3 class="mx-sec">🎓 Pour le Bagrut, par sujet d’examen</h3><p class="note">Basé sur les sujets d’examen des sessions d’hiver et d’été 5787 (2027, le nouveau programme) et sur les recommandations pédagogiques du ministère de l’Éducation. Avant l’examen, consultez la liste de priorités de cette année (mikoud). Un sujet qui apparaît dans plusieurs sujets d’examen est indiqué sous chacun d’eux.</p>';
    QN.forEach(function (qn) {
      var ts2 = T.filter(function (t) { return t.q && t.q.indexOf(qn[0]) > -1; });
      var ex = (st.exams || {})[qn[0]];
      html += '<details class="mx-q"><summary><b>' + qn[1] + '</b><small>' + qn[2] + ' · ' + ts2.length + ' sujets</small></summary>' +
        '<p class="note">🕒 À l’examen réel : ' + qn[5] + '</p>' +
        '<div class="ex-cta"><button type="button" class="btn btn-gold btn-sm" data-exam="' + qn[0] + '">📝 Test d’entraînement · ' + LQX[qn[0]].n + ' questions</button>' + (ex ? '<small>Meilleur score : ' + ex.best + '</small>' : '<small>Questions longues avec parties, comme à l’examen, avec un chronomètre</small>') + '</div>' +
        '<div class="mx-list">' + ts2.map(card).join('') + '</div></details>';
    });
    var old = T.filter(function (t) { return t.bg && !(t.q && t.q.length); });
    if (old.length) html += '<details class="mx-q"><summary><b>Sujets du programme précédent</b><small>Absents des sujets d’examen 5787 · ' + old.length + ' sujets</small></summary><div class="mx-list">' + old.map(card).join('') + '</div></details>';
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
      $('mx-next').textContent = i === frames.length - 1 ? 'Entraînement →' : 'Suivant ›';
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
    function btn() { $('mx-play').textContent = playing ? '⏸ Pause' : (i === frames.length - 1 && !playing ? '↺ Recommencer' : '▶ Lecture'); $('mx-play').setAttribute('aria-pressed', playing); }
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
    function sndBtn() { $('mx-snd').textContent = st.sound ? '🔊 Narration' : '🔇 Couper le son'; }
    sndBtn();
    return { load: function (f) { stop(); frames = f; i = 0; show(); btn(); }, stop: stop };
  })();

  // ---------- תרגול ----------
  var prob = null, k = 0, tries = 0, clean = true, busy = false;
  function newProblem() {
    var s = ts(cur.id);
    prob = cur.gen(s.lv); k = 0; tries = 0; clean = true; busy = false;
    $('mx-lv').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-lv="' + n + '" class="' + (n === s.lv ? 'on' : '') + '">Niveau ' + n + (s.max >= n ? ' ★' : '') + '</button>'; }).join('');
    $('mx-streak').innerHTML = s.lv === 3 && s.max >= 3 ? 'Vous avez terminé tous les niveaux ! Continuez à vous entraîner autant que vous le souhaitez.' : '<span>Encore ' + (3 - s.streak) + ' bonnes réponses d’affilée pour atteindre le niveau suivant</span> ' + [0, 1, 2].map(function (n) { return '<i class="' + (n < s.streak ? 'on' : '') + '"></i>'; }).join('');
    $('mx-ex').innerHTML = '<div dir="ltr">' + prob.ex + '</div>';
    $('mx-done').innerHTML = ''; $('mx-end').hidden = true; $('mx-stepbox').hidden = false;
    step();
  }
  function step() {
    var s = prob.steps[k];
    $('mx-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('mx-q').innerHTML = '<span class="pill">Étape ' + (k + 1) + ' sur ' + prob.steps.length + '</span> ' + s.q;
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
        if (t.lv < 3) { t.lv++; msg = '🎉 Vous êtes passé au niveau ' + t.lv + ' ! Les exercices seront un peu plus difficiles.'; }
        else msg = '🏆 Vous avez atteint le niveau le plus élevé de ce sujet. Bravo !';
        used({ action: 'level_up', topic: cur.id, lv: t.lv });
      } else msg = pick(['Excellent ! Vous l’avez résolu seul.', 'Très bien !', 'Correct ! Exactement juste.', 'Bravo !']);
    } else { t.streak = 0; msg = 'Vous avez terminé l’exercice. Dans le suivant, essayez de faire toutes les étapes seul.'; }
    save(KEY, st);
    $('mx-stepbox').hidden = true; $('mx-end').hidden = false;
    $('mx-end-msg').innerHTML = '<div class="mx-fin" dir="ltr">' + (prob.fin || fmtAns(prob.steps[prob.steps.length - 1])) + '</div><p>' + msg + '</p>' +
      (up && cur.bg ? '<div class="mx-support"><p>💛 Les outils ici sont gratuits et demandent de nombreuses heures de travail pour être créés. S’ils vous aident à préparer le Bagrut, vous pouvez soutenir le projet, même avec un petit montant.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Soutenir le projet</a></div>' : '');
    try { $('mx-nextp').focus({ preventScroll: true }); } catch (e) {}
    used({ action: 'solved', topic: cur.id, clean: clean ? 1 : 0, lv: t.lv });
    // התקדמות יומית: תרגיל שנפתר = יום של תרגול (assets/hitkadmut.js). כשכבר מוצגת בקשת התמיכה של עליית שלב – רק סופרים
    if (window.HK) { if (up && cur.bg) HK.mark('matematika', 5, 'matematika'); else HK.done('matematika', { el: $('mx-hk'), title: 'Un autre jour d’entraînement ✓', help: 'L’entraînement ici est gratuit et sans publicité', share: 'Aujourd’hui, j’ai travaillé les mathématiques étape par étape, avec une courte leçon et des indices. Gratuit :' }); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  $('mx-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !prob || k >= prob.steps.length) return;
    var s = prob.steps[k], raw = $('mx-in').value;
    if (!raw.trim()) { $('mx-fb').textContent = 'Saisissez un nombre dans la case et cliquez sur « Vérifier ».'; return; }
    var v = parseVal(raw);
    if (isNaN(v)) { $('mx-fb').textContent = 'Je n’ai pas pu lire ce nombre. Vous pouvez saisir, par exemple, 12, ‎-3, 2.5 ou 3/4.'; $('mx-fb').className = 'mx-fb no'; return; }
    var tol = s.tol || 1e-6;
    // תשובה שהיא שבר שלא נגמר (כמו 20/21): מקבלים גם עיגול לשתי ספרות אחרי הנקודה
    if (!s.tol && Math.abs(Math.round(s.a * 1000) / 1000 - s.a) > 1e-9 && /[.,]\d{2,}/.test(raw)) tol = 0.0051;
    if (Math.abs(v - s.a) <= tol) {
      if (s.fr && raw.indexOf('/') > -1) {
        var q = raw.replace(/\s/g, '').replace(/[−–]/g, '-').split('/');
        if (gcd(+q[0], +q[1]) !== 1) { $('mx-fb').textContent = 'C’est presque juste, mais on peut encore simplifier. Divisez encore par le même nombre.'; $('mx-fb').className = 'mx-fb no'; return; }
      }
      finishStep(true);
    } else {
      tries++; clean = false;
      if (tries === 1) { $('mx-fb').textContent = 'Pas encore. Essayez à nouveau ; un indice est proposé ci-dessous.'; $('mx-hint').hidden = false; $('mx-hint').textContent = '💡 ' + s.hint; }
      else { $('mx-fb').textContent = 'Pas celle-là non plus. Voici la réponse, et on passe à l’étape suivante.'; busy = true; setTimeout(function () { busy = false; finishStep(false); }, 1300); }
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
    var L = ['U', 'Dans le '];
    if (id === 'short') {
      var tt = shuf(examTopics(qid).slice()).slice(0, 2), ps = tt.map(function (t) { return t.gen(lv); }), steps = [];
      ps.forEach(function (pr, n) { pr.steps.forEach(function (s, j) { var o = {}; for (var kk in s) o[kk] = s[kk]; o.sec = L[n] + (pr.steps.length > 1 ? ' (' + (j + 1) + ')' : ''); steps.push(o); }); });
      return { t: { id: tt[0].id, em: '✏️', name: 'Questions courtes : ' + tt[0].name + ' · ' + tt[1].name }, ch: chName, long: 1, p: { steps: steps, ex: ps.map(function (pr, n) { return '<b>' + L[n] + '. ' + tt[n].name + '</b><div class="mx-ex" dir="ltr" style="margin:.3rem 0 .7rem">' + pr.ex + '</div>'; }).join('') }, k: 0, ok: 0, log: [] };
    }
    var o = LQ[id], has = T.some(function (x) { return x.id === o.topic; });
    return { t: { id: has ? o.topic : '', em: o.em, name: o.name }, ch: chName, long: 1, p: o.gen(), k: 0, ok: 0, log: [] };
  }
  function ptsTxt(v) { return Math.abs(v - 100 / 3) < 1e-9 ? '33⅓' : String(Math.round(v * 10) / 10); }
  function startExam(qid) {
    var qn = QN.filter(function (x) { return x[0] === qid; })[0], lv = THREE.indexOf(qid) > -1 ? 2 : 3, cfg = LQX[qid];
    EX = { qid: qid, name: qn[1], lv: lv, i: 0, start: Date.now(), done: false, pts: cfg.pts, items: lqPick(qid).map(function (x) { return lqItem(qid, cfg.ch[x[0]][0], x[1], lv); }) };
    player.stop(); $('mx-home').hidden = true; $('mx-topic').hidden = true; $('mx-exam').hidden = false;
    $('ex-title').textContent = 'Test d’entraînement · ' + qn[1];
    $('ex-rec').textContent = 'À l’examen réel : ' + (qn[5] || '');
    clearInterval(exTimer); exTimer = setInterval(function () { if (EX && !EX.done) $('ex-time').textContent = '⏱ ' + mmss(Date.now() - EX.start); }, 1000);
    $('ex-time').textContent = '⏱ 0:00';
    exRender(); $('mx-exam').scrollIntoView({ behavior: 'smooth', block: 'start' });
    used({ action: 'exam_start', q: qid });
  }
  function exRender() {
    var it = EX.items[EX.i], s = it.p.steps[it.k];
    $('ex-prog').innerHTML = EX.items.map(function (x, n) { return '<i class="' + (n < EX.i ? 'd' : n === EX.i ? 'c' : '') + '"></i>'; }).join('');
    $('ex-head').innerHTML = '<span class="pill">Question ' + (EX.i + 1) + ' sur ' + EX.items.length + '</span> ' + (it.ch ? '<small class="muted">' + it.ch + '</small>' : '') + '<br>' + it.t.em + ' ' + it.t.name + ' <small class="muted">· ' + ptsTxt(EX.pts) + ' points</small>';
    var giv = it.p.steps.slice(0, it.k + 1).filter(function (x) { return x.given; }).map(function (x) { return '<p style="margin:.55rem 0 0">📌 ' + x.given + '</p>'; }).join('');
    $('ex-ex').innerHTML = it.long ? '<div class="he" dir="rtl" style="text-align:right">' + it.p.ex + giv + '</div>' : '<div dir="ltr">' + it.p.ex + '</div>';
    $('ex-done').innerHTML = it.log.map(function (l) { return '<li class="' + (l.ok ? '' : 'shown') + '"><div dir="ltr">' + l.show + '</div><span>' + (l.sec ? 'Partie ' + l.sec + ': ' : '') + (l.ok ? '✓ ' : '✗ ') + '<bdi dir="ltr">' + esc(l.a) + '</bdi></span></li>'; }).join('');
    $('ex-cur').innerHTML = '<div dir="ltr">' + s.show + '</div>';
    $('ex-q').innerHTML = '<span class="pill">' + (s.sec ? 'Partie ' + s.sec : 'Partie ' + (it.k + 1) + ' sur ' + it.p.steps.length) + '</span> ' + s.q;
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
    if (!raw.trim()) { $('ex-fb').textContent = 'Saisissez une réponse, ou cliquez sur « Passer ».'; return; }
    var r = rightAns(s, raw);
    if (r === null) { $('ex-fb').textContent = 'Je n’ai pas pu lire ce nombre. Par exemple : 12, ‎-3, 2.5 ou 3/4.'; return; }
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
    var msg = score >= 90 ? 'Excellent ! Vous êtes prêt pour ce sujet d’examen.' : score >= 70 ? 'Très bien. Un peu plus d’entraînement sur les sujets ci-dessous et vous y serez.' : score >= 50 ? 'Un bon début. Chaque sujet travaillé maintenant fera monter votre score.' : 'C’est exactement à ça que sert cet outil : savoir par où commencer. Nous travaillerons un sujet après l’autre, puis nous reviendrons au test.';
    $('ex-run').hidden = true; $('ex-end').hidden = false;
    $('ex-end').innerHTML = '<div class="ex-score"><b>' + score + '</b><span>sur 100</span></div>' +
      '<p class="ex-meta">' + EX.name + ' · ' + EX.items.length + ' questions · ⏱ ' + mmss(time) + (prev.best != null ? ' · Votre meilleur score jusqu’ici : ' + st.exams[EX.qid].best : '') + '</p>' +
      '<p class="ex-msg">' + msg + '</p>' +
      '<ul class="ex-res">' + EX.items.map(function (it) {
        var full = it.ok === it.p.steps.length;
        return '<li><span>' + (full ? '✓' : it.ok ? '◐' : '✗') + ' ' + it.t.name + '</span><small>' + it.ok + '/' + it.p.steps.length + ' parties · ' + ptsTxt(EX.pts * it.ok / it.p.steps.length) + ' pts</small>' + (full || !it.t.id ? '' : '<button type="button" class="linkish" data-topic="' + it.t.id + '">Entraînement</button>') + '</li>';
      }).join('') + '</ul>' +
      (weak.length ? '<p class="note">Cliquer sur « Entraînement » ouvre la leçon et les exercices de ce sujet.</p>' : '') +
      '<div class="btns c"><button class="btn btn-gold" type="button" id="ex-again">Nouveau test pour le même sujet d’examen</button><button class="btn btn-line" type="button" id="ex-home">Tous les sujets</button></div>' +
      '<div class="mx-support"><p>💛 Les outils ici sont gratuits et demandent de nombreuses heures de travail pour être créés. S’ils vous aident à préparer le Bagrut, vous pouvez soutenir le projet, même avec un petit montant.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Soutenir le projet</a></div>';
    window.scrollTo({ top: $('mx-exam').offsetTop - 10, behavior: 'smooth' });
    used({ action: 'exam_done', q: EX.qid, score: score, mins: Math.round(time / 60000) });
  }
  function exExit() { clearInterval(exTimer); EX = null; $('mx-exam').hidden = true; $('mx-home').hidden = false; $('ex-run').hidden = false; $('ex-end').hidden = true; history.replaceState(null, '', location.pathname); renderList(); }
  $('mx-exam').addEventListener('click', function (e) {
    if (e.target.id === 'ex-quit') { if (EX && !EX.done && !confirm('Quitter le test ? Votre progression sur ce test ne sera pas enregistrée.')) return; exExit(); return; }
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
