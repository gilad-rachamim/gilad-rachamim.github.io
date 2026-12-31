/* המחברת – פותרים לבד שלב אחרי שלב (/limudim/machberet/)
   הבדיקה של כל שורה: assets/limudim-machberet-math.js (במכשיר, בלי בינה מלאכותית).
   "רמז חכם" ו"בדיקה חכמה": השרת של הפותר (tools/poter-worker, נתיבים /hint ו-/check-proof). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('mb-app') || !window.MbMath) return;
  var M = window.MbMath;

  var API = 'https://limudim-poter.gilad4049.workers.dev';
  try { var qa = new URLSearchParams(location.search).get('api'); if (qa && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(qa)) API = qa; } catch (_) {}

  var usedOnce = {};
  function used(a) { if (usedOnce[a]) return; usedOnce[a] = 1; if (window.toolUsed) window.toolUsed('machberet', { action: a }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function load(k, d) { try { var s = store(k); return s ? JSON.parse(s) : d; } catch (_) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tex(el, s, display) {
    if (window.katex) { try { window.katex.render(String(s), el, { throwOnError: false, displayMode: !!display, output: 'html' }); return; } catch (_) {} }
    el.textContent = s;
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // =====================================================================
  //  לשוניות
  // =====================================================================
  var tabA = $('mb-t-alg'), tabP = $('mb-t-prf');
  function showTab(p) {
    tabA.setAttribute('aria-selected', p ? 'false' : 'true'); tabP.setAttribute('aria-selected', p ? 'true' : 'false');
    $('mb-t-hw').setAttribute('aria-selected', 'false'); $('mb-hw').hidden = true;
    $('mb-alg').hidden = !!p; $('mb-prf').hidden = !p; store('mb-tab', p ? 'p' : 'a');
    $('mb-kb').hidden = true;
    if (p) { used('proof_tab'); dDraw(); }
  }
  tabA.addEventListener('click', function () { showTab(false); });
  tabP.addEventListener('click', function () { showTab(true); });

  // =====================================================================
  //  נוסחאות ומשפטים (כרטיסים)
  // =====================================================================
  var F = {
    alg: ['Algebra', [
      ['quadratic formula', 'ax^2+bx+c=0 \\;\\Rightarrow\\; x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}'],
      ['Vieta', 'x_1+x_2=-\\frac{b}{a}\\qquad x_1\\cdot x_2=\\frac{c}{a}'],
      ['Special products', '(a\\pm b)^2=a^2\\pm 2ab+b^2'],
      ['Difference of squares', 'a^2-b^2=(a-b)(a+b)'],
      ['Cube', '(a\\pm b)^3=a^3\\pm 3a^2b+3ab^2\\pm b^3'],
      ['Sum and difference of cubes', 'a^3\\pm b^3=(a\\pm b)(a^2\\mp ab+b^2)'],
      ['absolute value', '|x|<a \\iff -a<x<a\\qquad |x|>a \\iff x>a \\text{ or } x<-a'],
      ['Equation with a square root', '\\sqrt{A}=B \\;\\Rightarrow\\; A=B^2,\\; B\\ge 0 \\;(\\text{check by substituting})']
    ]],
    log: ['Powers and Logarithms', [
      ['Multiplying and dividing powers', 'a^m\\cdot a^n=a^{m+n}\\qquad \\frac{a^m}{a^n}=a^{m-n}'],
      ['Power of a power', '(a^m)^n=a^{mn}\\qquad (ab)^n=a^nb^n'],
      ['Negative exponent and fraction', 'a^{-n}=\\frac{1}{a^n}\\qquad a^{\\frac{m}{n}}=\\sqrt[n]{a^m}'],
      ['Definition of the logarithm', '\\log_a b=c \\iff a^c=b\\qquad (a>0,\\;a\\ne1,\\;b>0)'],
      ['Multiplication and division', '\\log_a(xy)=\\log_a x+\\log_a y\\qquad \\log_a\\frac{x}{y}=\\log_a x-\\log_a y'],
      ['Strong', '\\log_a x^n=n\\log_a x'],
      ['Change of base', '\\log_a b=\\frac{\\log b}{\\log a}=\\frac{\\ln b}{\\ln a}'],
      ['e and ln', '\\ln e=1\\qquad e^{\\ln x}=x\\qquad \\ln e^{x}=x']
    ]],
    trig: ['Trigonometry', [
      ['In a right triangle', '\\sin\\alpha=\\frac{\\text{opposite}}{\\text{hypotenuse}}\\quad \\cos\\alpha=\\frac{\\text{adjacent}}{\\text{hypotenuse}}\\quad \\tan\\alpha=\\frac{\\text{opposite}}{\\text{adjacent}}'],
      ['Fundamental identity', '\\sin^2\\alpha+\\cos^2\\alpha=1\\qquad \\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}'],
      ['Supplementary angle', '\\sin(180^\\circ-\\alpha)=\\sin\\alpha\\qquad \\cos(180^\\circ-\\alpha)=-\\cos\\alpha'],
      ['Complementary angle (to 90°)', '\\sin(90^\\circ-\\alpha)=\\cos\\alpha'],
      ['Angle sum and difference', '\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta'],
      ['', '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta'],
      ['Double angle', '\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha'],
      ['', '\\cos 2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1'],
      ['General solution – sine', '\\sin x=\\sin\\alpha \\Rightarrow x=\\alpha+360^\\circ k \\;\\text{ or }\\; x=180^\\circ-\\alpha+360^\\circ k'],
      ['General solution – cosine', '\\cos x=\\cos\\alpha \\Rightarrow x=\\pm\\alpha+360^\\circ k'],
      ['General solution – tangent', '\\tan x=\\tan\\alpha \\Rightarrow x=\\alpha+180^\\circ k'],
      ['In radians', '180^\\circ=\\pi\\qquad 360^\\circ k=2\\pi k']
    ]],
    tri: ['Triangle: law of sines and cosines', [
      ['Law of sines', '\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}=2R'],
      ['Law of cosines', 'c^2=a^2+b^2-2ab\\cos\\gamma'],
      ['Area of a Triangle', 'S=\\frac{1}{2}ab\\sin\\gamma=\\frac{a\\cdot h_a}{2}'],
      ['Pythagoras', 'a^2+b^2=c^2\\quad(\\text{c is the hypotenuse})'],
      ['Which theorem when?', null, 'Two sides and the angle between them, or three sides: law of cosines. A side and its opposite angle (plus one more given): law of sines. R is the circumradius.']
    ]],
    deriv: ['Derivatives', [
      ['Strong', '(x^n)\'=nx^{n-1}\\qquad (c)\'=0'],
      ['Square root and fraction', '(\\sqrt{x})\'=\\frac{1}{2\\sqrt{x}}\\qquad \\left(\\frac{1}{x}\\right)\'=-\\frac{1}{x^2}'],
      ['Exponential and logarithm', '(e^x)\'=e^x\\qquad (a^x)\'=a^x\\ln a\\qquad (\\ln x)\'=\\frac{1}{x}'],
      ['Trigonometric functions', '(\\sin x)\'=\\cos x\\qquad (\\cos x)\'=-\\sin x\\qquad (\\tan x)\'=\\frac{1}{\\cos^2x}'],
      ['Product', '(u\\cdot v)\'=u\'v+uv\''],
      ['Portion', '\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^2}'],
      ['Chain rule (composite function)', '\\big(f(g(x))\\big)\'=f\'(g(x))\\cdot g\'(x)'],
      ['Equation of a tangent line', 'y-y_1=m(x-x_1)\\qquad m=f\'(x_1)'],
      ['function analysis', null, 'Possible extremum points: f\'(x)=0. Increasing when f\'(x)>0, decreasing when f\'(x)<0. Inflection: f\'\'(x)=0 with a sign change.']
    ]],
    integ: ['Integrals', [
      ['Strong', '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)'],
      ['1/x and e', '\\int\\frac{1}{x}\\,dx=\\ln|x|+C\\qquad \\int e^x\\,dx=e^x+C'],
      ['Trigonometric functions', '\\int\\sin x\\,dx=-\\cos x+C\\qquad \\int\\cos x\\,dx=\\sin x+C'],
      ['Linear function inside', '\\int f(ax+b)\\,dx=\\frac{1}{a}F(ax+b)+C'],
      ['Definite integral', '\\int_a^b f(x)\\,dx=F(b)-F(a)'],
      ['Area between two graphs', 'S=\\int_a^b\\big(f(x)-g(x)\\big)\\,dx\\quad(f\\ \\text{above}\\ g)'],
      ['Volume of a solid of revolution', 'V=\\pi\\int_a^b f^2(x)\\,dx']
    ]],
    seq: ['Sequences', [
      ['Arithmetic – term', 'a_n=a_1+(n-1)d'],
      ['Arithmetic – sum', 'S_n=\\frac{n(a_1+a_n)}{2}=\\frac{n\\big(2a_1+(n-1)d\\big)}{2}'],
      ['Geometric – term', 'a_n=a_1\\cdot q^{n-1}'],
      ['Geometric – sum', 'S_n=\\frac{a_1(q^n-1)}{q-1}'],
      ['Infinite geometric', 'S=\\frac{a_1}{1-q}\\quad(|q|<1)'],
      ['Compound interest', 'M_n=M_0\\cdot\\left(1+\\frac{p}{100}\\right)^n']
    ]],
    anal: ['Analytic Geometry', [
      ['distance between points', 'd=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'],
      ['Midpoint of a segment', 'M=\\left(\\frac{x_1+x_2}{2},\\;\\frac{y_1+y_2}{2}\\right)'],
      ['Slope', 'm=\\frac{y_2-y_1}{x_2-x_1}\\qquad m_1=m_2 \\;(\\parallel)\\qquad m_1\\cdot m_2=-1\\;(\\perp)'],
      ['Straight ahead', 'y-y_1=m(x-x_1)'],
      ['Circle', '(x-a)^2+(y-b)^2=R^2']
    ]],
    prob: ['Probability', [
      ['Conditional probability', 'P(A|B)=\\frac{P(A\\cap B)}{P(B)}'],
      ['Merge', 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'],
      ['Bernoulli (binomial)', 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'],
      ['Independent events', 'P(A\\cap B)=P(A)\\cdot P(B)']
    ]],
    geo: ['Geometry theorems', null] // נבנה מרשימת הנימוקים
  };
  var REASONS = [
    ['Basic', ['Given', 'Definition', 'Previous lines (transitive property)', 'Adding or subtracting equalities', 'Calculation', 'Common side', 'Common angle']],
    ['Angles and parallel lines', ['Vertical angles are equal', 'Adjacent angles on a line add up to 180°', 'Alternate angles between parallel lines are equal', 'Corresponding angles between parallel lines are equal', 'Same-side interior angles between parallel lines add up to 180°', 'If alternate (or corresponding) angles are equal, the lines are parallel']],
    ['Triangles', ['The angles of a triangle add up to 180°', 'An exterior angle of a triangle equals the sum of the two non-adjacent interior angles', 'In an isosceles triangle, the base angles are equal', 'Angles opposite equal sides are equal (and vice versa)', 'In an isosceles triangle, the vertex angle bisector is also a median and an altitude', 'The largest angle is opposite the longest side', 'A midsegment of a triangle is parallel to the third side and half its length', 'Pythagorean Theorem', 'In a right triangle, the median to the hypotenuse equals half the hypotenuse', 'In a right triangle, the leg opposite a 30° angle equals half the hypotenuse', 'An angle bisector in a triangle divides the opposite side in the ratio of the sides forming the angle']],
    ['Congruence and similarity', ['Triangle congruence by SAS', 'Triangle congruence by ASA', 'Triangle congruence by SSS', 'Triangle congruence by SSA (angle opposite the longer side)', 'In congruent triangles, sides opposite equal angles are equal', 'In congruent triangles, angles opposite equal sides are equal', 'Triangle similarity by AA', 'Triangle similarity by SAS', 'Triangle similarity by SSS', 'In similar triangles, the ratio of corresponding sides equals the similarity ratio', 'Thales\' theorem (parallel lines cut proportional segments)']],
    ['Quadrilaterals', ['In a parallelogram, opposite sides are equal', 'In a parallelogram, opposite angles are equal', 'In a parallelogram, the diagonals bisect each other', 'A quadrilateral with one pair of opposite sides equal and parallel is a parallelogram', 'In a rectangle, the diagonals are equal', 'In a rhombus, the diagonals are perpendicular to each other and bisect the angles', 'In an isosceles trapezoid, the base angles are equal', 'The midsegment of a trapezoid is parallel to the bases and equals half their sum']],
    ['Circle', ['Radii of a circle are equal', 'Inscribed angles subtending the same arc are equal', 'A central angle is twice an inscribed angle subtending the same arc', 'An inscribed angle subtending a diameter is a right angle (90°)', 'A tangent to a circle is perpendicular to the radius at the point of tangency', 'Two tangents to a circle from the same point are equal', 'In a cyclic quadrilateral, opposite angles add up to 180°', 'A perpendicular from the center to a chord bisects the chord', 'Equal chords are the same distance from the center', 'The angle between a tangent and a chord equals the inscribed angle subtending the chord from the other side']],
    ['Trigonometry', ['Law of sines', 'Law of cosines', 'Area of a triangle: half the product of two sides times the sine of the angle between them', 'Definition of sine, cosine or tangent in a right triangle', 'Identity: sin²α+cos²α=1', 'Identity: tanα=sinα/cosα', 'sin(180°−α)=sinα', 'cos(180°−α)=−cosα', 'Sine or cosine of a sum of angles', 'Double angle']]
  ];
  F.geo[1] = [];
  REASONS.slice(1, 6).forEach(function (g) { F.geo[1].push(['— ' + g[0] + ' —', null, '']); g[1].forEach(function (r) { F.geo[1].push(['', null, r]); }); });
  var FORDER = ['alg', 'log', 'trig', 'tri', 'deriv', 'integ', 'seq', 'geo', 'anal', 'prob'];

  var dlg = $('mb-dlg'), fcur = 'alg';
  function fillTabs() {
    var t = $('mb-ftabs'); t.innerHTML = '';
    FORDER.forEach(function (k) {
      var b = el('button', '', esc(F[k][0])); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === fcur ? 'true' : 'false');
      b.addEventListener('click', function () { openF(k); }); t.appendChild(b);
    });
  }
  function openF(k) {
    fcur = F[k] ? k : 'alg'; fillTabs();
    var body = $('mb-fbody'); body.innerHTML = '';
    F[fcur][1].forEach(function (it) {
      var d = el('div', 'mb-f' + (it[0] && it[0][0] === '—' ? ' mb-fg' : ''));
      if (it[0]) d.appendChild(el('b', '', esc(it[0])));
      if (it[1]) { var m = el('div', 'mb-fm'); m.setAttribute('dir', 'ltr'); tex(m, it[1], true); d.appendChild(m); }
      if (it[2]) d.appendChild(el('p', '', esc(it[2])));
      body.appendChild(d);
    });
    if (!dlg.open) { try { dlg.showModal(); } catch (_) { dlg.setAttribute('open', ''); } }
    used('formulas');
  }
  $('mb-dlg-x').addEventListener('click', function () { try { dlg.close(); } catch (_) { dlg.removeAttribute('open'); } });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) { try { dlg.close(); } catch (_) {} } });
  function topicTab(tp) {
    if (tp.integ) return 'integ'; if (tp.deriv) return 'deriv'; if (tp.trig) return 'trig'; if (tp.log || tp.exp) return 'log'; if (tp.geo) return 'geo';
    if (tp.quad || tp.root || tp.frac) return 'alg'; return null;
  }

  // =====================================================================
  //  מקלדת סימנים
  // =====================================================================
  // [תווית, מה נכנס (| = איפה הסמן), סוג]
  var KEYS_ALG = [
    ['x', 'x'], ['y', 'y'], ['(', '('], [')', ')'], ['=', '='], ['⌫', '{bs}', 'd'],
    ['x²', '^2'], ['xⁿ', '^'], ['a/b', '(|)/()'], ['√', 'sqrt(|)'], ['π', 'pi'], ['°', '°'],
    ['sin', 'sin(|)', 'f'], ['cos', 'cos(|)', 'f'], ['tan', 'tan(|)', 'f'], ['ln', 'ln(|)', 'f'], ['log', 'log(|)', 'f'], ['eˣ', 'e^(|)', 'f'],
    ['f(x)=', 'f(x)=', 'f'], ["f′(x)=", "f'(x)=", 'f'], ['∫', 'int(|,0,1)', 'f'], ['|x|', 'abs(|)', 'f'], ['≤', '≤'], ['≥', '≥'],
    ['·', '*'], ['or', ' or '], ['◀', '{l}', 'o'], ['▶', '{r}', 'o'], ['↵', '{enter}', 'eq'], ['🎤', '{mic}', 'o'],
    ['<', '<'], ['>', '>'], ['≠', '≠'], [';', ' ; '], ['±', '±'], ['and also', ' and also ']
  ];
  var KEYS_NUM = [
    ['7', '7', 'n'], ['8', '8', 'n'], ['9', '9', 'n'], ['+', '+'], ['−', '-'], ['⌨', '{kb}', 'o'],
    ['4', '4', 'n'], ['5', '5', 'n'], ['6', '6', 'n'], ['×', '*'], ['÷', '/'], ['k', 'k'],
    ['1', '1', 'n'], ['2', '2', 'n'], ['3', '3', 'n'], ['0', '0', 'n'], ['.', '.', 'n'], [',', ',']
  ];
  var KEYS_PRF = [
    ['∠', '∠'], ['△', '△'], ['≅', '≅'], ['∼', '∼'], ['∥', '∥'], ['⊥', '⊥'],
    ['=', '='], ['°', '°'], ['²', '^2'], ['√', 'sqrt(|)'], ['sin', 'sin(|)', 'f'], ['cos', 'cos(|)', 'f'],
    ['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D'], ['O', 'O'], ['⌫', '{bs}', 'd'],
    ['·', '*'], ['/', '/'], ['◀', '{l}', 'o'], ['▶', '{r}', 'o'], ['↵', '{enter}', 'eq'], ['🎤', '{mic}', 'o']
  ];
  var kb = $('mb-kb'), keysEl = $('mb-keys'), active = null, kbMode = '';
  var kbOnly = store('mb-kbonly') != null ? store('mb-kbonly') === '1' : !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  function applyKbOnly() {
    $('mb-kbonly').checked = kbOnly;
    Array.prototype.forEach.call(document.querySelectorAll('.mb-in'), function (i) { i.setAttribute('inputmode', kbOnly ? 'none' : 'text'); });
    kbMode = '';
    if (active && !kb.hidden) buildKeys(active.classList.contains('mb-claim') ? 'p' : 'a');
  }
  function buildKeys(mode) {
    var key = mode + (kbOnly ? '1' : '0');
    if (kbMode === key) return; kbMode = key;
    keysEl.innerHTML = '';
    (mode === 'p' ? KEYS_PRF : (kbOnly ? KEYS_NUM.concat(KEYS_ALG) : KEYS_ALG)).forEach(function (k) {
      var b = el('button', k[2] || ''); b.type = 'button'; b.textContent = k[0]; b.setAttribute('data-k', k[1]);
      b.setAttribute('aria-label', k[1] === '{bs}' ? 'Delete' : k[1] === '{enter}' ? 'New line' : k[1] === '{mic}' ? 'Say it aloud' : k[1] === '{l}' ? 'To the left' : k[1] === '{r}' ? 'Yamina' : k[0]);
      keysEl.appendChild(b);
    });
  }
  keysEl.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) e.preventDefault(); }); // לא לאבד את הסמן
  keysEl.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  keysEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !active) return;
    var k = b.getAttribute('data-k'), inp = active, s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, en = inp.selectionEnd == null ? s : inp.selectionEnd;
    used('keys');
    if (k === '{bs}') { if (s === en && s > 0) s--; inp.value = inp.value.slice(0, s) + inp.value.slice(en); setCaret(inp, s); }
    else if (k === '{l}' || k === '{r}') { var p = Math.max(0, Math.min(inp.value.length, s + ((k === '{r}') === (inp.getAttribute('dir') !== 'rtl') ? 1 : -1))); setCaret(inp, p); return; }
    else if (k === '{enter}') { inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return; }
    else if (k === '{kb}') { kbOnly = false; store('mb-kbonly', '0'); applyKbOnly(); inp.blur(); setTimeout(function () { inp.focus(); }, 60); used('kb_native'); return; }
    else if (k === '{mic}') { var mb = inp.closest('li') && inp.closest('li').querySelector('.mb-mic'); if (mb) mb.click(); return; }
    else {
      var sel = inp.value.slice(s, en), ins = k, cur = ins.indexOf('|');
      if (cur >= 0) { ins = ins.replace('|', sel); cur += sel.length; } else cur = ins.length;
      inp.value = inp.value.slice(0, s) + ins + inp.value.slice(en); setCaret(inp, s + cur);
    }
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
  function setCaret(inp, p) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(p, p); } catch (_) {} }
  var hideT = null;
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.classList && (t.classList.contains('mb-in') || t.classList.contains('mb-claim'))) {
      clearTimeout(hideT); active = t; buildKeys(t.classList.contains('mb-claim') ? 'p' : 'a'); kb.hidden = false;
    }
  });
  document.addEventListener('focusout', function () {
    clearTimeout(hideT);
    hideT = setTimeout(function () { var a = document.activeElement; if (!a || !(a.classList.contains('mb-in') || a.classList.contains('mb-claim'))) kb.hidden = true; }, 250);
  });

  // =====================================================================
  //  דיבור
  // =====================================================================
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, recBtn = null;
  function speechToLine(t) {
    t = String(t || '').trim();
    var pre = '', m = t.match(/^(?:אף|f)\s*(תג|גרש|נגזרת)?\s*(?:של\s*)?(?:איקס|x)\s*(?:שווה|=)\s*/);
    if (m) { pre = m[1] ? "f'(x)=" : 'f(x)='; t = t.slice(m[0].length); }
    if (!window.HeDibur) return pre + t;
    try {
      var parts = t.split(/\s+או\s+/);
      return pre + parts.map(function (p) { return window.HeDibur.heToExpr(p).replace(/\s+/g, ' ').replace(/\s*\^\s*/g, '^').replace(/ \( /g, '(').replace(/ \)/g, ')'); }).join(' or ');
    } catch (e) { return null; }
  }
  function micFor(btn, inp, onDone) {
    if (!SR) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      if (rec) { try { rec.stop(); } catch (_) {} if (recBtn === btn) return; }
      rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false; recBtn = btn;
      btn.classList.add('on'); btn.textContent = '⏹';
      rec.onresult = function (e) {
        var t = e.results[0][0].transcript, line = onDone.conv ? speechToLine(t) : t;
        if (line == null) { inp.value = t; onDone(t, true); } else { inp.value = line; onDone(line, false); }
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onend = function () { btn.classList.remove('on'); btn.textContent = '🎤'; rec = null; recBtn = null; };
      rec.onerror = function (e) { if (e.error === 'not-allowed') flash('You need to allow microphone access in your browser.'); };
      try { rec.start(); used('voice'); } catch (_) { btn.classList.remove('on'); btn.textContent = '🎤'; rec = null; }
    });
  }
  function flash(msg) { var s = $('mb-saved'); s.textContent = msg; setTimeout(function () { if (s.textContent === msg) s.textContent = ''; }, 4000); }

  // =====================================================================
  //  תרגיל: שורות
  // =====================================================================
  var A = load('mb-alg', null) || { rows: ['', ''], deg: true };
  if (!A.rows || !A.rows.length) A.rows = ['', ''];
  var rowsEl = $('mb-rows'), checkT = null, saveT = null;
  var degBtn = $('mb-deg');
  function setDeg(d) { A.deg = d; var s = degBtn.querySelectorAll('span'); s[0].classList.toggle('on', d); s[1].classList.toggle('on', !d); degBtn.classList.toggle('rad', !d); }
  degBtn.addEventListener('click', function () { setDeg(!A.deg); recheck(); save(); });
  setDeg(A.deg !== false);

  function renderRows(focusI) {
    var ak = $('mb-ask'); ak.hidden = !A.ask; ak.textContent = A.ask ? '📝 ' + A.ask : '';
    rowsEl.innerHTML = '';
    A.rows.forEach(function (v, i) { rowsEl.appendChild(rowEl(v, i)); });
    recheck(true);
    if (focusI != null) { var inp = rowsEl.children[focusI] && rowsEl.children[focusI].querySelector('.mb-in'); if (inp) setCaret(inp, inp.value.length); }
  }
  function rowEl(v, i) {
    var li = el('li', 'mb-row' + (i === 0 ? ' mb-q' : ''));
    li.innerHTML = '<span class="mb-n">' + (i === 0 ? 'The exercise' : i) + '</span>' +
      '<div class="mb-cell"><input class="mb-in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" inputmode="' + (kbOnly ? 'none' : 'text') + '">' +
      '<div class="mb-prev" dir="ltr"></div><p class="mb-msg"></p><div class="mb-chip"></div></div>' +
      '<span class="mb-mk" aria-live="polite"></span>' +
      '<span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Say the line aloud">🎤</button><button type="button" class="mb-del" aria-label="Delete the line">✕</button></span>';
    var inp = li.querySelector('.mb-in');
    inp.value = v;
    if (i === 0 && HW) { inp.readOnly = true; inp.title = 'The teacher\'s exercise'; }
    inp.placeholder = i === 0 ? 'The exercise, for example: 2(x+3)=x+10' : i === 1 ? 'The first step, for example: 2x+6=x+10' : 'Next stage';
    inp.setAttribute('aria-label', i === 0 ? 'The exercise' : 'Step ' + i);
    var done = function (line, failed) { if (failed) flash('I didn\'t understand everything. You can fix it by typing.'); };
    done.conv = true;
    micFor(li.querySelector('.mb-mic'), inp, done);
    li.querySelector('.mb-del').addEventListener('click', function () {
      var k = idx(li); if (A.rows.length <= 1) { A.rows[0] = ''; } else A.rows.splice(k, 1);
      renderRows(Math.max(0, k - 1)); save();
    });
    return li;
  }
  function idx(li) { return Array.prototype.indexOf.call(rowsEl.children, li); }
  rowsEl.addEventListener('input', function (e) {
    if (!e.target.classList.contains('mb-in')) return;
    var li = e.target.closest('li'); A.rows[idx(li)] = e.target.value;
    clearTimeout(checkT); checkT = setTimeout(recheck, 220); save(); used('write');
  });
  rowsEl.addEventListener('keydown', function (e) {
    if (!e.target.classList.contains('mb-in')) return;
    var li = e.target.closest('li'), k = idx(li);
    if (e.key === 'Enter') { e.preventDefault(); A.rows.splice(k + 1, 0, ''); renderRows(k + 1); save(); }
    else if (e.key === 'Backspace' && !e.target.value && k > 0 && A.rows.length > 1) { e.preventDefault(); A.rows.splice(k, 1); renderRows(k - 1); save(); }
    else if (e.key === 'ArrowUp' && k > 0) { e.preventDefault(); var u = rowsEl.children[k - 1].querySelector('.mb-in'); setCaret(u, u.value.length); }
    else if (e.key === 'ArrowDown' && k < A.rows.length - 1) { e.preventDefault(); var d = rowsEl.children[k + 1].querySelector('.mb-in'); setCaret(d, d.value.length); }
  });
  rowsEl.addEventListener('focusin', function (e) { if (e.target.classList.contains('mb-in')) showChip(e.target.closest('li')); });
  $('mb-add').addEventListener('click', function () { A.rows.push(''); renderRows(A.rows.length - 1); save(); });

  var lastRes = [];
  function recheck() {
    var res = M.checkAll(A.rows, { deg: A.deg });
    lastRes = res;
    Array.prototype.forEach.call(rowsEl.children, function (li, i) {
      var r = res[i] || { info: { kind: 'empty' } }, I = r.info, pv = li.querySelector('.mb-prev'), msg = li.querySelector('.mb-msg'), mk = li.querySelector('.mb-mk');
      var key = (I.tex || I.text || '') + '|' + I.kind;
      if (pv.getAttribute('data-k') !== key) {
        pv.setAttribute('data-k', key);
        if (I.tex) { pv.setAttribute('dir', 'ltr'); pv.style.fontSize = ''; tex(pv, I.tex); pv.className = 'mb-prev'; fit(pv); }
        else if (I.kind === 'text') { pv.setAttribute('dir', 'rtl'); pv.textContent = I.text; pv.className = 'mb-prev mb-txt'; }
        else { pv.textContent = ''; pv.className = 'mb-prev'; }
      }
      li.classList.toggle('ok', r.mark === 'ok'); li.classList.toggle('warn', r.mark === 'warn'); li.classList.toggle('bad', r.mark === 'bad');
      mk.textContent = r.mark === 'ok' ? '✓' : r.mark === 'warn' ? '?' : '';
      mk.setAttribute('aria-label', r.mark === 'ok' ? 'Correct' : r.mark === 'warn' ? 'Worth checking here' : '');
      msg.textContent = r.mark === 'bad' ? (I.kind === 'bad' && li.querySelector('.mb-in') !== document.activeElement ? 'I couldn\'t read: ' + r.msg : '') : (r.msg || '');
      if (r.mark === 'warn') used('warn');
      if (r.mark === 'ok' && /🎉/.test(r.msg || '')) { used('solved'); showSupport(); }
    });
    var a = document.activeElement; if (a && a.classList.contains('mb-in')) showChip(a.closest('li'));
  }
  // נוסחה ארוכה: מקטינים עד שנכנסת ברוחב (לא פחות מ-60%), ואם עדיין לא – גוללים לצד
  function fit(pv) {
    var w = pv.clientWidth, k = pv.scrollWidth;
    if (w && k && k > w) pv.style.fontSize = Math.max(0.55, w / k) * parseFloat(getComputedStyle(pv).fontSize) / 16 + 'rem';
  }
  function fitAll() { Array.prototype.forEach.call(document.querySelectorAll('#mb-rows .mb-prev'), function (pv) { if (pv.querySelector('.katex')) { pv.style.fontSize = ''; fit(pv); } }); }
  try { document.fonts.ready.then(fitAll); } catch (_) {}
  window.addEventListener('load', fitAll);
  var fitT = null; window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitAll, 200); });
  // נוסחה שקופצת לפי מה שכותבים בשורה
  function showChip(li) {
    Array.prototype.forEach.call(rowsEl.querySelectorAll('.mb-chip'), function (c) { if (c.parentNode.parentNode !== li) c.innerHTML = ''; });
    if (!li) return;
    var r = lastRes[idx(li)], c = li.querySelector('.mb-chip'); if (!r) { c.innerHTML = ''; return; }
    var tab = topicTab(M.topics(r.info));
    if (!tab) { c.innerHTML = ''; return; }
    if (c.getAttribute('data-t') === tab && c.innerHTML) return;
    c.setAttribute('data-t', tab);
    c.innerHTML = '<button type="button" class="mb-chipb no-print">📐 Formulas that may help: ' + esc(F[tab][0]) + '</button>';
    c.firstChild.addEventListener('mousedown', function (e) { e.preventDefault(); });
    c.firstChild.addEventListener('click', function () { openF(tab); used('formula_chip'); });
  }

  function showSupport() { var s = $('mb-support'); if (s.hidden && !shared) { s.hidden = false; used('support_shown'); } }
  $('mb-support').addEventListener('click', function (e) { if (e.target.closest('[data-support]')) used('support_click'); });
  function save() {
    if (shared) return;
    if (HW) { hwSave(); return; }
    clearTimeout(saveT);
    saveT = setTimeout(function () { store('mb-alg', JSON.stringify(A)); $('mb-saved').textContent = '✓ Saved on your phone'; }, 400);
  }

  // דוגמאות
  var EXA = {
    lin: ['3(x-2)+4=2x+5', ''], quad: ['x^2-5x+6=0', ''], simp: ['(x+3)^2-(x-3)^2', ''], der: ['f(x)=x^3-3x^2+4', ''],
    trig: ['2sin(x)-1=0', ''], sqrt: ['sqrt(x+2)=x', ''], exp: ['e^(2x)=5', ''], ineq: ['x^2-5x+6<0', ''], sys: ['x+y=5 ; x-y=1', '']
  };
  Array.prototype.forEach.call(document.querySelectorAll('#mb-alg [data-ex]'), function (b) {
    b.addEventListener('click', function () {
      var x = EXA[b.getAttribute('data-ex')]; if (!x) return;
      archive(); A.rows = x.slice(); A.ask = ''; if (b.getAttribute('data-ex') === 'trig') setDeg(true);
      renderRows(1); save(); hideHint(); used('example');
    });
  });

  // דפים קודמים
  function archive() {
    if (!A.rows.some(function (r) { return r.trim(); })) return;
    var old = load('mb-old', []);
    old.unshift({ t: Date.now(), rows: A.rows.slice(), deg: A.deg, ask: A.ask || '' });
    store('mb-old', JSON.stringify(old.slice(0, 30)));
    showOld();
  }
  function showOld() {
    var old = load('mb-old', []), ul = $('mb-oldl');
    $('mb-old').hidden = !old.length; ul.innerHTML = '';
    old.forEach(function (o, k) {
      var li = el('li'), b = el('button', 'linkish'), d = new Date(o.t);
      b.type = 'button'; b.textContent = (o.rows[0] || '(no exercise)') + ' · ' + d.toLocaleDateString('en-US') + ' · ' + o.rows.filter(function (r) { return r.trim(); }).length + ' rows';
      b.setAttribute('dir', 'auto');
      b.addEventListener('click', function () {
        var all = load('mb-old', []), it = all.splice(k, 1)[0];
        store('mb-old', JSON.stringify(all)); archive();
        A.rows = it.rows; A.ask = it.ask || ''; setDeg(it.deg !== false); renderRows(); save(); showOld(); hideHint();
        window.scrollTo({ top: $('mb-sheet').offsetTop - 60, behavior: 'smooth' });
      });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  $('mb-new').addEventListener('click', function () { archive(); A.rows = ['', '']; A.ask = ''; renderRows(0); save(); hideHint(); used('new'); });
  $('mb-print').addEventListener('click', function () { used('print'); window.print(); });
  $('mb-formb').addEventListener('click', function () {
    var last = null; for (var i = lastRes.length - 1; i >= 0 && !last; i--) if (lastRes[i] && lastRes[i].info.kind !== 'empty') last = lastRes[i];
    openF((last && topicTab(M.topics(last.info))) || 'alg');
  });

  // =====================================================================
  //  רמז (בלי בינה מלאכותית קודם, ואז "רמז חכם")
  // =====================================================================
  var hintEl = $('mb-hint');
  function hideHint() { hintEl.hidden = true; hintEl.innerHTML = ''; }
  // שלושה שלבים: רמז קטן (t), רמז גדול יותר (t2), ורק בסוף "הראו לי את הצעד הבא" (M.nextStep)
  function localHint() {
    var res = lastRes, rows = A.rows, lastI = -1;
    for (var i = rows.length - 1; i >= 0; i--) if (rows[i].trim()) { lastI = i; break; }
    if (lastI < 0) return { t: 'Write the exercise in the first line. You can also tap one of the examples above, or take a photo of an exercise from your page.', end: true };
    for (var w = 1; w < res.length; w++) if (res[w].mark === 'warn' && !/פתרון זר/.test(res[w].msg)) {
      return { t: 'Line ' + w + ' has a question mark: something changed from the line before it. What did you do there?', t2: 'Try plugging a small number (for example x=1) into line ' + w + ' and into the line before it, to see where it breaks down. Common mistakes: a sign not flipped correctly when moving a term across, a multiplication that didn\'t reach every term in the parentheses, or dividing only part of a side.', fix: w };
    }
    var r = res[lastI], I = r.info, tp = M.topics(I);
    if (I.kind === 'bad') return { t: 'The notebook couldn\'t read ' + (lastI ? 'Row ' + lastI : 'the exercise line') + ' (' + r.msg + '). Check that every parenthesis is closed, and that there\'s multiplication between a number and parentheses, for example 2*(x+1) or 2(x+1).', end: true };
    if (I.kind === 'sol' && r.mark === 'ok' && /🎉/.test(r.msg || '')) return { t: 'You\'re done! 🎉 One last check, like on the Bagrut exam: substitute the solution into the original exercise and see that both sides come out equal.', end: true };
    if (I.kind === 'text') return { t: 'A line in words is great for explaining. Write the next step as a formula, so the notebook can check it.', end: true };
    if (I.kind === 'ineq') {
      var quadI = I.groups && I.groups.length === 1 && I.groups[0].length === 1 && (function (a) { var g = M.eqFn(a.L, a.R), nm = M.namesOf(g); return nm.length === 1 && M.polyDeg(g, nm[0]) === 2; })(I.groups[0][0]);
      if (quadI) return { t: 'Quadratic inequality. Where does the expression equal zero?', t2: 'Write a helper equation: replace the sign with = and solve. Then draw a parabola (or a sign table) and check in which interval the expression is positive and in which it\'s negative.', f: 'alg' };
      return { t: 'Solve an inequality like an equation: exactly the same steps.', t2: 'Just remember: when you multiply or divide by a negative number, the sign flips (< becomes >). At the end, write the answer like x<3 or -1<x≤4.' };
    }
    if (I.kind === 'sys') return { t: 'A system of two equations. How do you get rid of one of the unknowns?', t2: 'Two ways: isolate an unknown in one equation (for example y=…) and substitute it into the other, or add/subtract the equations so that one unknown cancels out. Then substitute back and find the second unknown.' };
    if (I.kind === 'def') return { t: 'Want to analyze the function? What do you do first?', t2: 'Start with the domain, then differentiate: on the next line write f\'(x)= followed by the derivative. Differentiate each term separately: (xⁿ)′=n·xⁿ⁻¹.', f: 'deriv' };
    if (I.kind === 'deriv') return { t: 'You have the derivative. How do you use it to find the extreme points?', t2: 'Set it equal to 0: on the next line, write the derivative followed by =0, and solve.', f: 'deriv' };
    if (I.kind === 'expr' || I.kind === 'chain') {
      if (tp.frac) return { t: 'There are fractions here. What do you need in order to add them?', t2: 'Get a common denominator: multiply each fraction by whatever its denominator is missing.', f: 'alg' };
      if (tp.trig) return { t: 'Look for a trigonometric identity that fits the expression.', t2: 'In an expression with sin and cos, look for sin²x+cos²x=1 or a double angle.', f: 'trig' };
      return { t: 'Can you expand parentheses or combine terms?', t2: 'Expand the parentheses (using special product formulas if needed) and combine like terms. Start the next line with = followed by the new expression.', f: 'alg' };
    }
    if (I.kind === 'eq' || I.kind === 'sol') {
      var g = I.kind === 'eq' ? M.eqFn(I.L, I.R) : null, names = g ? M.namesOf(g) : [];
      if (names.length > 1) return { t: 'There\'s more than one unknown here. Which one is easiest to isolate?', t2: 'Isolate one unknown (for example, y) on one side, and substitute it into the other equation.' };
      var v = names[0] || 'x';
      if (tp.trig) return { t: 'What needs to be alone on one side?', t2: 'Isolate sin (or cos) on one side: sin(x)=number. Then use the general solution, and don\'t forget the second solution (180° minus the angle).', f: 'trig' };
      if (tp.log) return { t: 'How do you get rid of the logarithm?', t2: 'Turn the logarithm into a power: log_a(b)=c is the same as a^c=b. And before anything else: what\'s inside the logarithm must be positive.', f: 'log' };
      if (tp.exp) return { t: 'The ' + v + ' is in the exponent. How do you bring it down from there?', t2: 'Rewrite both sides with the same base, or take ln of both sides.', f: 'log' };
      if (tp.root) return { t: 'How do you get rid of the root?', t2: 'Isolate the root on one side, then square both sides. At the end you must check by substituting, because squaring can add an extraneous solution.', f: 'alg' };
      if (tp.frac) return { t: 'There are ' + v + ' is in the denominator. How do you get rid of the fraction?', t2: 'Multiply both sides by the common denominator. But first note when the denominator equals zero, because that value can\'t be a solution.', f: 'alg' };
      var d = g ? M.polyDeg(g, v) : -1, hasParen = g && (M.has(I.L, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }) || M.has(I.R, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }));
      var lv = g ? M.namesOf(I.L).length : 0, rv = g ? M.namesOf(I.R).length : 0;
      if (hasParen && d === 1) return { t: 'What\'s the first step when there are parentheses?', t2: 'Expand the parentheses: multiply what\'s outside by each term inside. Watch the signs.' };
      if (d === 1) {
        if (lv && rv) return { t: 'Where should you put all the terms with ' + v + '?', t2: 'Move all the terms with ' + v + ' to one side and the numbers to the other. Anything that crosses sides changes its sign.' };
        return { t: 'Almost there! Just one step left.', t2: 'Divide both sides by the coefficient of ' + v + ' (the number attached to it).' };
      }
      if (d === 2) {
        var R0 = I.R.t === 'n' && I.R.v === 0, L0 = I.L.t === 'n' && I.L.v === 0;
        if (!R0 && !L0) return { t: 'This is a quadratic equation. What do you do first with an equation like this?', t2: 'Move everything to one side, leaving 0 on the other. Arrange from the highest power to the lowest.', f: 'alg' };
        if (I.L.t === '*' || I.L.t === '^') return { t: 'A product equals 0. What does that tell you about the factors?', t2: 'A product equals 0 when one of the factors equals 0. Set each set of parentheses to 0, and write the solutions with "or" between them.', f: 'alg' };
        var z = {}; z[v] = 0; var c0 = NaN; try { z.$deg = false; c0 = M.ev(g, z); } catch (_) {}
        if (Math.abs(c0) < 1e-12) return { t: 'Notice: there\'s no constant term here. What do all the terms have in common?', t2: 'Factor out ' + v + ' as a common factor: ' + v + '(…)=0. And a product equals 0 when one of the factors equals 0.', f: 'alg' };
        return { t: 'A quadratic equation with 0 on one side. Which solving method fits?', t2: 'Identify a, b and c and substitute them into the quadratic formula. You can also try factoring: two numbers whose product is c and whose sum is b (when a=1).', f: 'alg' };
      }
      if (d >= 3) return { t: 'An equation of degree ' + d + '. Can you factor something out?', t2: 'Try factoring out a common factor, or guess a small integer solution (1, −1, 2) and substitute it. For a biquadratic equation (x⁴ and x²): let t=x².' };
    }
    return { t: 'What\'s the next small step you can take?', t2: 'Expand parentheses, move a term to the other side, or substitute. Write it on a new line, and the notebook will check it.' };
  }
  function hintBtn(bt, cls, label, fn) { var b = el('button', 'btn btn-sm ' + cls, label); b.type = 'button'; b.addEventListener('click', fn); bt.appendChild(b); return b; }
  // רמז לתרגיל בשלבים
  function showAlgHint() {
    var h = localHint(), box = hintEl;
    box.hidden = false; box.innerHTML = '';
    box.appendChild(el('p', 'mb-ht', '💡 ' + esc(h.t)));
    var bt = el('div', 'btns'); box.appendChild(bt);
    var nb = null, ab = null;
    function addF() { if (h.f && !bt.querySelector('.mb-fb')) { var fb = hintBtn(bt, 'mb-fb', '📐 ' + esc(F[h.f][0]), function () { openF(h.f); }); bt.insertBefore(fb, bt.firstChild); } }
    function step3() {
      used('hint_next');
      var s = null; try { s = M.nextStep(A.rows, { deg: A.deg }); } catch (_) {}
      nb.remove();
      if (s && s.fix) { box.insertBefore(el('p', 'mb-ht', '👀 First fix line ' + s.fix + ' (the one with the question mark). After fixing it, you can ask for the next step again.'), bt); return; }
      if (s && s.done) { box.insertBefore(el('p', 'mb-ht', s.simp ? '👀 The expression is already fully simplified. Well done!' : '👀 There\'s no further step: you\'ve reached the end. 🎉'), bt); return; }
      if (s && s.line) { showStep(s.line, s.why, !!s.text); return; }
      // אין צעד מקומי – העזרה החכמה כותבת את השורה הבאה
      var wait = el('p', 'mb-ht', '⏳ Looking for the next step…'); box.insertBefore(wait, bt);
      var lines = [], marks = [];
      A.rows.forEach(function (r, i) { if (r.trim()) { lines.push(r); marks.push((lastRes[i] && lastRes[i].mark) || ''); } });
      post('/hint', { mode: 'alg', level: 'next', question: lines[0] + (A.ask ? '  (' + A.ask + ')' : ''), lines: lines.slice(1), marks: marks.slice(1) }).then(function (x) {
        wait.remove(); var j = x.j || {};
        if (x.s !== 200 || j.error) { box.insertBefore(el('p', 'mb-aierr', esc(aiErr(x))), bt); return; }
        if (j.step) showStep(j.step, j.hint, false, true);
        else if (j.hint) box.insertBefore(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>'), bt);
      }).catch(function () { wait.remove(); box.insertBefore(el('p', 'mb-aierr', 'No internet connection. Line-by-line checking works without it too.'), bt); });
    }
    function showStep(line, why, isText, ai) {
      var d = el('div', 'mb-next');
      d.appendChild(el('p', 'mb-ht', (ai ? '🤖 ' : '👀 ') + 'Next step' + (why ? ': ' + esc(why) : ':')));
      var m = el('div', 'mb-fm');
      if (isText) { m.textContent = line; }
      else { m.setAttribute('dir', 'ltr'); var RI = M.readLine(line, { deg: A.deg }); if (RI.tex) tex(m, RI.tex, true); else m.textContent = line; }
      d.appendChild(m);
      if (!isText) {
        var ins = el('button', 'btn btn-sm', '✏️ Write this on the next line'); ins.type = 'button';
        ins.addEventListener('click', function () {
          var k = A.rows.length; while (k > 1 && !A.rows[k - 1].trim()) k--;
          A.rows.splice(k, 0, line); if (A.rows[A.rows.length - 1].trim()) A.rows.push('');
          renderRows(k + 1); save(); hideHint(); used('hint_insert');
        });
        d.appendChild(ins);
      }
      box.insertBefore(d, bt);
    }
    if (h.end) { addF(); return; }
    var mb = hintBtn(bt, 'mb-more', '💡 Another hint', function () {
      used('hint2'); mb.remove(); addF();
      box.insertBefore(el('p', 'mb-ht', '💡💡 ' + esc(h.t2 || h.t)), bt);
      nb = hintBtn(bt, 'mb-nextb', '👀 Show me the next step', step3);
      ab = hintBtn(bt, 'mb-ai', '🤖 Smarter hint', function () { aiHintAlg(box, ab); });
    });
    if (!h.t2) mb.click();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function showHint(h, box, aiFn) {
    box.hidden = false; box.innerHTML = '';
    box.appendChild(el('p', 'mb-ht', '💡 ' + esc(h.t)));
    var bt = el('div', 'btns');
    if (h.f) { var fb = el('button', 'btn btn-sm', '📐 ' + esc(F[h.f][0])); fb.type = 'button'; fb.addEventListener('click', function () { openF(h.f); }); bt.appendChild(fb); }
    if (aiFn) { var ab = el('button', 'btn btn-sm mb-ai', '🤖 Smarter hint'); ab.type = 'button'; ab.addEventListener('click', function () { aiFn(box, ab); }); bt.appendChild(ab); }
    box.appendChild(bt);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('mb-hintb').addEventListener('click', function () { used('hint'); showAlgHint(); });

  // ---------- בינה מלאכותית (השרת של הפותר) ----------
  function post(path, body) {
    return fetch(API + path, { method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: JSON.stringify(body) })
      .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) {} return { s: r.status, j: j }; }); });
  }
  function aiErr(x) {
    var j = x.j || {};
    if (x.s === 429 || j.error === 'quota') return 'You\'ve reached the daily limit for smart help. You can use it again tomorrow. The regular hint and line-by-line checking always work.';
    if (j.name && !j.error) return 'Smart help isn\'t active yet. The regular hint and line-by-line checking always work.';
    return j.busy ? 'Smart help is busy right now. You can try again in a few minutes.' : 'Smart help isn\'t available right now. You can try again in a moment.';
  }
  function aiBox(box, btn, path, body, render) {
    btn.disabled = true; btn.textContent = '⏳ Thinking…';
    used('ai_' + path.slice(1));
    post(path, body).then(function (x) {
      btn.remove();
      var j = x.j || {};
      if (x.s !== 200 || j.error || !render(j)) { box.appendChild(el('p', 'mb-aierr', esc(aiErr(x)))); }
    }).catch(function () { btn.disabled = false; btn.textContent = '🤖 Try again'; box.appendChild(el('p', 'mb-aierr', 'No internet connection. Line-by-line checking works without it too.')); });
  }
  function aiHintAlg(box, btn) {
    var lines = [], marks = [];
    A.rows.forEach(function (r, i) { if (r.trim()) { lines.push(r); marks.push((lastRes[i] && lastRes[i].mark) || ''); } });
    if (!lines.length) return;
    aiBox(box, btn, '/hint', { mode: 'alg', question: lines[0] + (A.ask ? '  (' + A.ask + ')' : ''), lines: lines.slice(1), marks: marks.slice(1) }, function (j) {
      if (!j.hint) return false;
      var d = el('div', 'mb-aih');
      d.appendChild(el('p', '', '🤖 ' + esc(j.hint)));
      if (j.formula) { var m = el('div', 'mb-fm'); m.setAttribute('dir', 'ltr'); tex(m, j.formula, true); d.appendChild(m); }
      box.appendChild(d); return true;
    });
  }

  // ---------- להתחיל מצילום: מעתיקים תרגיל מדף או מספר לשורה הראשונה (השרת של הפותר, /read) ----------
  var camB = $('mb-cam'), camF = $('mb-camf');
  (function () { // הכפתור מופיע רק כשהשרת כבר יודע לקרוא צילומים
    var c = null; try { c = sessionStorage.getItem('mb-read'); } catch (_) {}
    if (c === '1') { camB.hidden = false; return; }
    if (c === '0') return;
    fetch(API + '/ping').then(function (r) { return r.json(); }).then(function (j) {
      try { sessionStorage.setItem('mb-read', j.read ? '1' : '0'); } catch (_) {}
      if (j.read) camB.hidden = false;
    }).catch(function () {});
  })();
  camB.addEventListener('click', function () { camF.click(); });
  camF.addEventListener('change', function () { readPhoto(this.files && this.files[0]); this.value = ''; });
  rowsEl.addEventListener('paste', function (e) { // הדבקת צילום מסך בשורת התרגיל
    if (camB.hidden || HW || !e.target.classList.contains('mb-in')) return;
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var j = 0; j < items.length; j++) if (items[j].kind === 'file' && /^image\//.test(items[j].type)) { e.preventDefault(); readPhoto(items[j].getAsFile()); return; }
  });
  function readPhoto(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url);
      sendPhoto(d);
    };
    img.onerror = function () { URL.revokeObjectURL(url); flash('I couldn\'t open the image. Try a different photo.'); };
    img.src = url;
  }
  function sendPhoto(dataUrl) {
    hintEl.hidden = false; hintEl.innerHTML = '';
    var top = el('div', 'mb-camp'), im = el('img'); im.src = dataUrl; im.alt = 'The photo'; top.appendChild(im);
    var st = el('p', 'mb-ht', '⏳ Reading the exercise from the photo…'); top.appendChild(st); hintEl.appendChild(top);
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    camB.disabled = true; used('photo');
    post('/read', { image: { mime: 'image/jpeg', data: dataUrl.split(',')[1] } }).then(function (x) {
      camB.disabled = false;
      var j = x.j || {};
      if (x.s === 429 || j.error === 'quota') { st.textContent = 'You\'ve reached the daily photo limit. You can use it again tomorrow, and meanwhile type the exercise on the first line.'; return; }
      if (x.s !== 200 || j.error) { st.textContent = j.busy ? 'Photo reading is busy right now. Try again in a few minutes, or type the exercise.' : 'I couldn\'t read the photo right now. Try again, or type the exercise.'; return; }
      var its = j.items || [];
      if (!j.readable || !its.length) { st.textContent = (j.why ? j.why + ' ' : '') + 'I didn\'t find an exercise in the photo. Take it up close, straight above the page, in good light. You can also type it.'; return; }
      if (its.length === 1) { useRead(its[0]); return; }
      st.textContent = 'I found ' + its.length + ' exercises. Which one are we working on?';
      var list = el('div', 'mb-pick');
      its.forEach(function (it) {
        var b = el('button', ''); b.type = 'button';
        b.innerHTML = (it.label ? '<small>' + esc(it.label) + '.</small>' : '') + '<bdi dir="ltr">' + esc(it.line) + '</bdi>' + (it.ask ? '<small>' + esc(it.ask) + '</small>' : '');
        var RI = M.readLine(it.line, { deg: A.deg }); if (RI.tex) tex(b.querySelector('bdi'), RI.tex);
        b.addEventListener('click', function () { useRead(it); });
        list.appendChild(b);
      });
      hintEl.appendChild(list);
    }).catch(function () { camB.disabled = false; st.textContent = 'No internet connection. You can type the exercise, and line-by-line checking works without it too.'; });
  }
  function useRead(it) {
    archive(); A.rows = [it.line, '']; A.ask = it.ask || ''; renderRows(1); save(); used('photo_used');
    var bad = M.readLine(it.line, { deg: A.deg }).kind === 'bad';
    hintEl.hidden = false; hintEl.innerHTML = '';
    hintEl.appendChild(el('p', 'mb-ht', esc(bad ? '📷 The exercise was copied, but part of it didn\'t read well. Fix the exercise line to match the page.' : '📷 ✓ The exercise was copied from the photo' + (it.ask ? ' (' + it.ask + ')' : '') + '. Check that it matches the page, and start solving on the next line.')));
  }

  // ---------- תרגיל מהבגרות בלחיצה: המחוללים של "המסלול שלי" (window.MX מ-limudim-math.js, נטען רק כשצריך) ----------
  // רק נושאים שאפשר לפתור בהם שורה אחרי שורה, ורק השלבים שהמחברת יודעת לקרוא (נבדק ב-test-tricky.js)
  var BAG = { mishvaa: [2, 3], pilug: [2, 3], shorashim: [1, 2, 3], maarechet: [1, 2, 3], chezkot: [2, 3], nigzeret: [1, 2, 3], mashik: [1, 2, 3], kitzon: [1, 2, 3],
    integral: [2, 3], logaritm: [1, 2, 3], parabola: [1, 2, 3], maagal: [1, 3], parametr: [1, 2, 3], 'exp-ln': [1, 2, 3], 'trig-nigzeret': [1, 2, 3], 'shoresh-f': [2, 3], rationalit: [1, 2, 3] };
  var mxWait = null;
  function loadMx() {
    if (window.MX) return Promise.resolve(window.MX);
    if (mxWait) return mxWait;
    mxWait = new Promise(function (ok, no) {
      var sc = document.createElement('script'); sc.src = $('mb-mxsrc').getAttribute('href');
      sc.onload = function () { window.MX ? ok(window.MX) : no(); }; sc.onerror = function () { mxWait = null; no(); };
      document.head.appendChild(sc);
    });
    return mxWait;
  }
  function bagTopics(MX, q) {
    return MX.T.filter(function (t) { return BAG[t.id] && (q === '*' || (q === 'base' ? !t.bg : (t.q || []).indexOf(q) >= 0)); });
  }
  function bagPanel() {
    used('bagrut_open');
    hintEl.hidden = false; hintEl.innerHTML = '<p class="mb-ht">⏳ Loading the exercise bank…</p>';
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    loadMx().then(function (MX) {
      var qs = MX.QN.filter(function (q) { return bagTopics(MX, q[0]).length; });
      var cur = store('mb-bq') || '*';
      hintEl.innerHTML = '';
      hintEl.appendChild(el('p', 'mb-ht', '🎓 Bagrut (Israeli matriculation) exercise: choose an exam paper and a topic, and the exercise goes into the first line.'));
      var row = el('div', 'mb-bagsel');
      var sq = el('select'); sq.setAttribute('aria-label', 'Exam paper');
      sq.innerHTML = '<option value="*">All exam papers</option><option value="base">Basics: equations, parentheses and systems</option>' + qs.map(function (q) { return '<option value="' + q[0] + '">' + esc(q[1]) + '</option>'; }).join('');
      sq.value = cur; if (sq.value !== cur) sq.value = '*';
      var stp = el('select'); stp.setAttribute('aria-label', 'Topic');
      function fillT() { stp.innerHTML = '<option value="*">All topics</option>' + bagTopics(MX, sq.value).map(function (t) { return '<option value="' + t.id + '">' + esc(t.em + ' ' + t.name) + '</option>'; }).join(''); var lt = store('mb-bt'); if (lt) { stp.value = lt; if (stp.value !== lt) stp.value = '*'; } }
      fillT();
      sq.addEventListener('change', function () { store('mb-bq', sq.value); fillT(); });
      stp.addEventListener('change', function () { store('mb-bt', stp.value); });
      row.appendChild(sq); row.appendChild(stp); hintEl.appendChild(row);
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, 'btn-gold', '✏️ Go to exercise', function () { bagGo(MX, sq.value, stp.value); });
    }).catch(function () { hintEl.innerHTML = '<p class="mb-aierr">I couldn\'t load the exercise bank. Check your internet connection and try again.</p>'; });
  }
  function bagGo(MX, q, tid) {
    var pool = bagTopics(MX, q).filter(function (t) { return tid === '*' || t.id === tid; });
    if (!pool.length) pool = bagTopics(MX, '*');
    for (var k = 0; k < 12; k++) {
      var t = pool[Math.floor(Math.random() * pool.length)], lvs = BAG[t.id], lv = lvs[Math.floor(Math.random() * lvs.length)], g;
      try { g = t.gen(lv); } catch (_) { continue; }
      var c = M.fromMx(g.ex), I = M.readLine(c.line, { deg: A.deg });
      if (!c.line || I.kind === 'bad' || I.kind === 'text') continue;
      archive(); A.rows = [c.line, '']; A.ask = (t.em + ' ' + t.name) + (c.ask ? ' · ' + c.ask : ''); renderRows(1); save();
      hintEl.hidden = false; hintEl.innerHTML = '';
      hintEl.appendChild(el('p', 'mb-ht', '🎓 ' + esc(t.name) + (c.ask ? ': ' + esc(c.ask) : '. Solve it line by line.')));
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, '', '🎲 Another exercise', function () { bagGo(MX, q, tid); });
      hintBtn(bt, '', '⚙️ Exam paper and topic', bagPanel);
      used('bagrut_ex');
      return;
    }
    flash('I didn\'t find a matching exercise. Try another topic.');
  }
  $('mb-bag').addEventListener('click', bagPanel);

  // =====================================================================
  //  הוכחה: טענה | נימוק
  // =====================================================================
  var P = load('mb-prf', null) || { given: '', prove: '', rows: [{ c: '', r: '', o: '' }] };
  if (!P.rows || !P.rows.length) P.rows = [{ c: '', r: '', o: '' }];
  var prowsEl = $('mb-prows'), pres = $('mb-presult'), psaveT = null;
  function psave() { if (shared) return; clearTimeout(psaveT); psaveT = setTimeout(function () { store('mb-prf', JSON.stringify(P)); }, 400); }
  $('mb-given').value = P.given || ''; $('mb-prove').value = P.prove || '';
  $('mb-given').addEventListener('input', function () { P.given = this.value; psave(); });
  $('mb-prove').addEventListener('input', function () { P.prove = this.value; psave(); });

  function reasonSelect() {
    var s = el('select', 'mb-reason'), h = '<option value="">Choose a reason…</option>';
    REASONS.forEach(function (g) { h += '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('') + '</optgroup>'; });
    h += '<option value="__o">Other reason (type it)</option>';
    s.innerHTML = h; s.setAttribute('aria-label', 'Reason'); return s;
  }
  function prenderRows(focusI) {
    prowsEl.innerHTML = '';
    P.rows.forEach(function (row, i) { prowsEl.appendChild(prowEl(row, i)); });
    if (focusI != null) { var c = prowsEl.children[focusI] && prowsEl.children[focusI].querySelector('.mb-claim'); if (c) setCaret(c, c.value.length); }
  }
  function prowEl(row, i) {
    var li = el('li', 'mb-prow');
    li.innerHTML = '<span class="mb-n">' + (i + 1) + '</span><div class="mb-pc"><input class="mb-claim" dir="auto" autocomplete="off" spellcheck="false" aria-label="Claim ' + (i + 1) + '" placeholder="Claim, for example: AB=AC"><div class="mb-prev" dir="ltr"></div></div>' +
      '<div class="mb-pr"></div><span class="mb-mk"></span><span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Say the claim aloud">🎤</button><button type="button" class="mb-del" aria-label="Delete the line">✕</button></span><p class="mb-msg"></p>';
    var c = li.querySelector('.mb-claim'), sel = reasonSelect(), oth = el('input', 'mb-other'), pr = li.querySelector('.mb-pr');
    c.value = row.c || '';
    oth.placeholder = 'The reason in your own words'; oth.setAttribute('aria-label', 'Other reason'); oth.hidden = true;
    if (row.r === '__o') { sel.value = '__o'; oth.hidden = false; oth.value = row.o || ''; }
    else if (row.r) { sel.value = row.r; if (sel.value !== row.r) { sel.value = '__o'; oth.hidden = false; oth.value = row.r; } }
    pr.appendChild(sel); pr.appendChild(oth);
    claimPrev(li);
    c.addEventListener('input', function () { P.rows[pidx(li)].c = c.value; claimPrev(li); psave(); used('proof_write'); });
    sel.addEventListener('change', function () { var k = pidx(li); P.rows[k].r = sel.value; oth.hidden = sel.value !== '__o'; if (!oth.hidden) oth.focus(); psave(); });
    oth.addEventListener('input', function () { P.rows[pidx(li)].o = oth.value; psave(); });
    c.addEventListener('keydown', function (e) {
      var k = pidx(li);
      if (e.key === 'Enter') { e.preventDefault(); P.rows.splice(k + 1, 0, { c: '', r: '', o: '' }); prenderRows(k + 1); psave(); }
      else if (e.key === 'Backspace' && !c.value && P.rows.length > 1 && k > 0) { e.preventDefault(); P.rows.splice(k, 1); prenderRows(k - 1); psave(); }
    });
    var done = function () {}; micFor(li.querySelector('.mb-mic'), c, done);
    li.querySelector('.mb-del').addEventListener('click', function () { var k = pidx(li); if (P.rows.length <= 1) P.rows[0] = { c: '', r: '', o: '' }; else P.rows.splice(k, 1); prenderRows(); psave(); });
    return li;
  }
  function pidx(li) { return Array.prototype.indexOf.call(prowsEl.children, li); }
  function claimPrev(li) {
    var c = li.querySelector('.mb-claim').value, pv = li.querySelector('.mb-prev');
    pv.textContent = '';
    if (!/[\^√]|sqrt|sin|cos|tan|\/|\*/.test(c) || /[א-ת]/.test(c)) return; // רק כשיש נוסחה של ממש
    var I = M.readLine(c.replace(/[△≅∼∥⊥]/g, ' '), { deg: true });
    if (I.tex) tex(pv, I.tex);
  }
  $('mb-padd').addEventListener('click', function () { P.rows.push({ c: '', r: '', o: '' }); prenderRows(P.rows.length - 1); psave(); });

  // ---------- שרטוט להוכחה: קווים, יד חופשית ואותיות. נשמר עם ההוכחה (P.draw), במידות 1000×600 ----------
  var DW = 1000, DH = 600, LETTERS = 'ABCDEFGHKMNOP';
  var dcv = $('mb-dcv'), dctx = dcv.getContext('2d'), dTool = 'line', dLet = 'A', dCur = null, dBox = $('mb-draw');
  function dItems() { if (!P.draw || !Array.isArray(P.draw.i)) P.draw = { i: [] }; return P.draw.i; }
  function dSize() {
    var w = dcv.clientWidth; if (!w) return false;
    var r = window.devicePixelRatio || 1, h = Math.round(w * DH / DW);
    if (dcv.width !== Math.round(w * r)) { dcv.width = Math.round(w * r); dcv.height = Math.round(h * r); }
    return true;
  }
  function dDraw() {
    if (!dSize()) return;
    var k = dcv.width / DW, g = dctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, dcv.width, dcv.height); g.setTransform(k, 0, 0, k, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1d2738'; g.fillStyle = '#1d2738';
    var all = dItems().concat(dCur ? [dCur] : []);
    all.forEach(function (it) {
      if (it.t === 'a') { g.font = 'bold 40px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.c, it.p[0], it.p[1]); return; }
      g.lineWidth = it.t === 'l' ? 4 : 3.5; g.beginPath();
      it.p.forEach(function (q, j) { if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
      g.stroke();
      if (it.t === 'l') it.p.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fill(); });
    });
    dBox.classList.toggle('has', !!dItems().length);
  }
  function dPt(e) { var b = dcv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * DW / b.width), Math.round((e.clientY - b.top) * DH / b.height)]; }
  function dSnap(q) { // נצמדים לקצה של קו קיים
    var best = null, bd = 30;
    dItems().forEach(function (it) { if (it.t === 'l') it.p.forEach(function (z) { var d = Math.hypot(z[0] - q[0], z[1] - q[1]); if (d < bd) { bd = d; best = z; } }); });
    return best ? best.slice() : q;
  }
  function dSave() { psave(); dDraw(); used('proof_draw'); }
  dcv.addEventListener('pointerdown', function (e) {
    if (shared) return;
    e.preventDefault(); try { dcv.setPointerCapture(e.pointerId); } catch (_) {}
    var q = dPt(e);
    if (dTool === 'txt') {
      dItems().push({ t: 'a', c: dLet, p: q });
      var used2 = dItems().filter(function (it) { return it.t === 'a'; }).map(function (it) { return it.c; });
      var nx = LETTERS.split('').filter(function (c) { return used2.indexOf(c) < 0; })[0]; if (nx) setLet(nx);
      dSave(); return;
    }
    dCur = dTool === 'line' ? { t: 'l', p: [dSnap(q), q] } : { t: 'f', p: [q] };
    dDraw();
  });
  dcv.addEventListener('pointermove', function (e) {
    if (!dCur) return;
    var q = dPt(e);
    if (dCur.t === 'l') dCur.p[1] = q;
    else { var l = dCur.p[dCur.p.length - 1]; if (Math.hypot(l[0] - q[0], l[1] - q[1]) >= 4) dCur.p.push(q); }
    dDraw();
  });
  function dEnd() {
    if (!dCur) return;
    var it = dCur; dCur = null;
    if (it.t === 'l') { it.p[1] = dSnap(it.p[1]); if (Math.hypot(it.p[0][0] - it.p[1][0], it.p[0][1] - it.p[1][1]) < 12) { dDraw(); return; } }
    else if (it.p.length < 2) { dDraw(); return; }
    dItems().push(it); dSave();
  }
  dcv.addEventListener('pointerup', dEnd); dcv.addEventListener('pointercancel', dEnd);
  function setLet(c) { dLet = c; $('mb-dlet').textContent = c; }
  function setTool(t) { dTool = t; Array.prototype.forEach.call(document.querySelectorAll('.mb-dtools [data-tool]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tool') === t ? 'true' : 'false'); }); }
  Array.prototype.forEach.call(document.querySelectorAll('.mb-dtools [data-tool]'), function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-tool');
      if (t === 'txt' && dTool === 'txt') setLet(LETTERS[(LETTERS.indexOf(dLet) + 1) % LETTERS.length]); // לחיצה נוספת – האות הבאה
      setTool(t);
    });
  });
  $('mb-dtri').addEventListener('click', function () {
    if (shared) return;
    var A1 = [500, 70], B1 = [140, 520], C1 = [860, 520];
    dItems().push({ t: 'l', p: [A1, B1] }, { t: 'l', p: [B1, C1] }, { t: 'l', p: [C1, A1] },
      { t: 'a', c: 'A', p: [500, 32] }, { t: 'a', c: 'B', p: [100, 555] }, { t: 'a', c: 'C', p: [900, 555] });
    setLet('D'); setTool('line'); dSave();
  });
  $('mb-dundo').addEventListener('click', function () { if (dItems().length) { dItems().pop(); dSave(); } });
  $('mb-dclr').addEventListener('click', function () { if (dItems().length && confirm('Delete the whole drawing?')) { P.draw = { i: [] }; setLet('A'); dSave(); } });
  dBox.addEventListener('toggle', function () { if (dBox.open) { dDraw(); used('proof_draw_open'); } });
  window.addEventListener('beforeprint', function () { if (dItems().length) { dBox.open = true; dDraw(); } });
  var dResT = null; window.addEventListener('resize', function () { clearTimeout(dResT); dResT = setTimeout(dDraw, 150); });
  function dLoad() { // אחרי שהוכחה נטענת או מתחלפת
    var has = !!(P.draw && P.draw.i && P.draw.i.length);
    if (has) dBox.open = true;
    var ls = dItems().filter(function (it) { return it.t === 'a'; }).map(function (it) { return it.c; });
    setLet(LETTERS.split('').filter(function (c) { return ls.indexOf(c) < 0; })[0] || 'A');
    dDraw();
  }

  // ---------- בדיקה מקומית ----------
  function normSeg(s) {
    return String(s || '').replace(/\s+/g, '').replace(/[״"׳']/g, '')
      .replace(/(∠|△|זווית|משולש)?([A-Z])([A-Z])([A-Z])?/g, function (m, pre, a, b, c) {
        if (pre === '∠' || pre === 'angle') return '∠' + (c ? (a < c ? a + b + c : c + b + a) : a + b);
        if (pre === '△' || pre === 'Triadic') return '△' + [a, b, c].filter(Boolean).sort().join('');
        if (!c) return [a, b].sort().join('');
        return m;
      }).replace(/°/g, '');
  }
  function sameClaim(a, b) {
    var x = normSeg(a), y = normSeg(b);
    if (!x || !y) return false;
    if (x === y) return true;
    var xs = x.split(/=|≅|∼|∥|⊥/).sort().join('|'), ys = y.split(/=|≅|∼|∥|⊥/).sort().join('|');
    return xs === ys && x.replace(/[^=≅∼∥⊥]/g, '') === y.replace(/[^=≅∼∥⊥]/g, '');
  }
  function inGiven(claim, given) {
    var g = normSeg(given), parts = String(given || '').split(/[.,;:\n]|\sו(?=[A-Z∠△])|\s+וגם\s+|\s+נתון\s+/);
    if (g.indexOf(normSeg(claim)) >= 0) return true;
    return parts.some(function (p) { return sameClaim(p.replace(/^.*?(?=[A-Z∠△])/, ''), claim); });
  }
  function numericProof(rows) { // טענות עם מספרים: מחשבים לפי מה שכבר ידוע
    var known = {}, out = [];
    rows.forEach(function (row) {
      var r = { mark: '', msg: '' }, c = String(row.c || '').replace(/≈/g, '=').replace(/[△≅∼∥⊥]/g, '#');
      out.push(r);
      if (!c.trim() || /#|[א-ת]/.test(c) || c.indexOf('=') < 0) return;
      var sides;
      try { sides = c.split('=').map(function (s) { return M.parse(s.replace(/∠\s*([A-Z]{1,3})/g, function (m, n) { return 'ang_' + angKey(n); }).replace(/\b([A-Z])([A-Z])\b/g, function (m, a, b) { return [a, b].sort().join(''); })); }); } catch (e) { return; }
      if (sides.length < 2) return;
      var names = M.namesOf.apply(null, sides).filter(function (n) { return !(n in known); });
      var env = { $deg: true }; for (var k in known) env[k] = known[k];
      if (!names.length) {
        var vals = sides.map(function (s) { try { return M.ev(s, env); } catch (_) { return NaN; } });
        if (vals.some(function (v) { return !isFinite(v); })) return;
        var ok = vals.every(function (v) { return Math.abs(v - vals[0]) <= 1e-6 * Math.max(1, Math.abs(v)) || roundedClose(sides, vals); });
        r.mark = ok ? 'ok' : 'warn'; r.msg = ok ? 'The calculation is correct.' : 'Check the calculation: you get ' + vals.map(M.nice).join(' vs. ') + '.';
        return;
      }
      if (names.length === 1 && sides.length === 2) {
        var u = names[0], g = M.eqFn(sides[0], sides[1]);
        var rs = posRoots(function (x) { var e = {}; for (var q in env) e[q] = env[q]; e[u] = x; try { return M.ev(g, e); } catch (_) { return NaN; } });
        if (rs.length === 1) { known[u] = rs[0]; if (sides[0].t !== 'v' || M.namesOf(sides[1]).length) r.msg = 'From this: ⁦' + varName(u) + ' ≈ ' + M.nice(rs[0]) + '⁩.'; }
        else if (rs.length > 1) r.msg = 'There\'s more than one solution here (' + rs.slice(0, 3).map(M.nice).join(', ') + '). Check which one fits.';
      }
    });
    return out;
  }
  // שורשים חיוביים בלבד (אורכים וזוויות), סריקה לוגריתמית מהירה מ-0.001 עד 100000
  function posRoots(f) {
    var R = [], px = 0.001, pv = f(px);
    for (var i = 1; i <= 1600 && R.length < 6; i++) {
      var x = Math.pow(10, -3 + 8 * i / 1600), v = f(x);
      if (isFinite(v) && isFinite(pv)) {
        if (v === 0) R.push(x);
        else if ((v < 0) !== (pv < 0) && pv !== 0) {
          var a = px, b = x, fa = pv;
          for (var it = 0; it < 80; it++) { var m = (a + b) / 2, fm = f(m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; }
          var r = (a + b) / 2;
          if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(pv), Math.abs(v))) R.push(r);
        }
      }
      px = x; pv = v;
    }
    return R;
  }
  function plural(n, one, many) { return n === 1 ? one : n + ' ' + many; }
  function angKey(n) { return n.length === 3 ? (n[0] < n[2] ? n : n[2] + n[1] + n[0]) : n; }
  function varName(u) { return /^ang_/.test(u) ? '∠' + u.slice(4) : u; }
  function roundedClose(sides, vals) {
    var last = sides[sides.length - 1], m = last.t === 'n' && String(last.s || '').match(/\.(\d+)$/);
    return !!m && Math.abs(vals[0] - last.v) <= 0.51 * Math.pow(10, -m[1].length);
  }
  function reasonOf(row) { return row.r === '__o' ? (row.o || '') : (row.r || ''); }
  function localProof() {
    var rows = P.rows.filter(function (r) { return (r.c || '').trim() || reasonOf(r); }), notes = rows.map(function () { return { mark: '', msg: '' }; });
    var num = numericProof(rows), anyCong = -1, anySim = -1, ok = 0, warn = 0;
    rows.forEach(function (row, i) {
      var n = notes[i], rs = reasonOf(row), msgs = [];
      if (!(row.c || '').trim()) { n.mark = 'warn'; msgs.push('The claim is missing.'); }
      if (!rs) { n.mark = 'warn'; msgs.push('A reason is missing. On the Bagrut exam, every claim needs a reason.'); }
      if (rs === 'Given' && (row.c || '').trim() && P.given.trim() && !inGiven(row.c, P.given)) msgs.push('I didn\'t find this in the givens. If it isn\'t stated in a given, it needs a different reason.');
      if (/^חפיפת משולשים/.test(rs)) { if (i < 3) msgs.push('Congruence requires three facts (sides or angles) in the earlier lines.'); anyCong = i; }
      if (/^דמיון משולשים/.test(rs)) { if (i < 2) msgs.push('Similarity requires at least two equal angles (or a ratio of sides) in the earlier lines.'); anySim = i; }
      if (/במשולשים חופפים/.test(rs) && anyCong < 0) { n.mark = 'warn'; msgs.push('First you need a line proving that the triangles are congruent.'); }
      if (/במשולשים דומים/.test(rs) && anySim < 0) { n.mark = 'warn'; msgs.push('First you need a line proving that the triangles are similar.'); }
      // נימוק שלא מתאים לצורת הנוסחה (סינוסים מול קוסינוסים)
      var cc = String(row.c || '');
      if (rs === 'Law of sines' && /cos/.test(cc) && !/sin/.test(cc)) { n.mark = 'warn'; msgs.push('The claim has the cos of an angle and squares of sides. That\'s the Law of Cosines, not the Law of Sines.'); }
      if (rs === 'Law of cosines' && /sin/.test(cc) && !/cos/.test(cc)) { n.mark = 'warn'; msgs.push('The claim has a ratio of a side to sin. That\'s the Law of Sines, not the Law of Cosines.'); }
      if (rs === 'Pythagorean Theorem' && /sin|cos/.test(cc)) { n.mark = 'warn'; msgs.push('The Pythagorean theorem has no sin or cos. Did you mean the Law of Cosines?'); }
      if (num[i].mark) { if (num[i].mark === 'warn') n.mark = 'warn'; else if (!n.mark) n.mark = 'ok'; }
      if (num[i].msg) msgs.push(num[i].msg);
      if (!n.mark && (row.c || '').trim() && rs) n.mark = 'ok';
      n.msg = msgs.join(' ');
      if (n.mark === 'ok') ok++; else if (n.mark === 'warn') warn++;
    });
    var last = rows[rows.length - 1], reached = !!(last && P.prove.trim() && sameClaim(last.c, P.prove));
    return { rows: rows, notes: notes, reached: reached, ok: ok, warn: warn };
  }
  function paintProof(res, ai) {
    var map = [], k = 0;
    P.rows.forEach(function (r, i) { if ((r.c || '').trim() || reasonOf(r)) map.push(i); });
    Array.prototype.forEach.call(prowsEl.children, function (li) { li.classList.remove('ok', 'warn'); li.querySelector('.mb-mk').textContent = ''; li.querySelector('.mb-msg').textContent = ''; });
    res.notes.forEach(function (n, j) {
      var li = prowsEl.children[map[j]]; if (!li) return;
      var a = ai && ai[j], mark = n.mark, msg = n.msg;
      if (a) { if (a.ok === false) mark = 'warn'; if (a.note) msg = (msg ? msg + ' ' : '') + '🤖 ' + a.note; }
      li.classList.toggle('ok', mark === 'ok'); li.classList.toggle('warn', mark === 'warn');
      li.querySelector('.mb-mk').textContent = mark === 'ok' ? '✓' : mark === 'warn' ? '?' : '';
      li.querySelector('.mb-msg').textContent = msg;
    });
  }
  $('mb-pcheck').addEventListener('click', function () {
    used('proof_check');
    var res = localProof();
    paintProof(res);
    pres.hidden = false; pres.innerHTML = '';
    if (!res.rows.length) { pres.appendChild(el('p', 'mb-ht', 'There are no lines in the proof yet. Start with the givens: each given on its own line, with the reason "Given".')); return; }
    if (res.reached && !res.warn) showSupport();
    var head = res.reached && !res.warn ? '🎉 Well done! You\'ve reached what you needed to prove, and every line has a reason.' :
      res.reached ? 'You\'ve reached what you needed to prove. ' + (res.warn === 1 ? 'One line still has a question mark. It\'s worth going over it.' : 'Time left: ' + res.warn + ' lines have a question mark. It\'s worth going over them.') :
      P.prove.trim() ? 'The last line isn\'t yet what needs to be proved (' + P.prove.trim() + '). ' + (res.warn ? 'plus ' + plural(res.warn, 'one line', 'lines') + ' with a question mark.' : 'Looks in order so far. Keep going.') :
      'Write what needs to be proved at the top, so I can check whether you\'ve reached it.';
    pres.appendChild(el('p', 'mb-ht', esc(head)));
    pres.appendChild(el('p', 'note', 'This check covers structure, reasons and calculations. It doesn\'t understand drawings. "Smart check" reads the whole proof and checks the logic.'));
    var bt = el('div', 'btns'), ab = el('button', 'btn btn-sm mb-ai', '🤖 Smart check of the proof'); ab.type = 'button';
    ab.addEventListener('click', function () {
      aiBox(pres, ab, '/check-proof', { given: P.given, prove: P.prove, rows: res.rows.map(function (r) { return { claim: r.c, reason: reasonOf(r) }; }) }, function (j) {
        if (!j.rows && !j.summary) return false;
        paintProof(res, j.rows || []);
        var d = el('div', 'mb-aih');
        var localWarn = res.notes.some(function (n) { return n.mark === 'warn'; });
        if (j.ok && localWarn) d.appendChild(el('p', '', '🤖 The logic of the proof looks good. But some lines on the page still have a question mark (for example, a reason that doesn\'t match the formula). Fix them, because the Bagrut exam gives points for reasons too.'));
        else d.appendChild(el('p', '', (j.ok ? '🤖 ✓ ' : '🤖 ') + esc(j.summary || '')));
        if (j.missing) d.appendChild(el('p', 'note', 'What\'s missing: ' + esc(j.missing)));
        pres.appendChild(d); return true;
      });
    });
    bt.appendChild(ab); pres.appendChild(bt);
    pres.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function localProofHint() {
    var res = localProof(), rows = res.rows, prove = P.prove || '', last = rows[rows.length - 1];
    if (!P.given.trim()) return { t: 'First write the given and what needs to be proved. You can also tap one of the examples.' };
    if (!rows.length) return { t: 'Start with the givens: each given on its own line, with the reason "Given". Then ask: what can you conclude from them?' };
    if (res.reached) return { t: 'You\'ve reached what you needed to prove! 🎉 Tap "Check proof" to make sure every line has a reason.' };
    var cong = rows.some(function (r) { return /^חפיפת/.test(reasonOf(r)); }), sim = rows.some(function (r) { return /^דמיון/.test(reasonOf(r)); });
    if (cong) return { t: 'The triangles are congruent. Now conclude what you need: "In congruent triangles, equal sides lie opposite equal angles" (or the reverse).', f: 'geo' };
    if (sim) return { t: 'The triangles are similar. Now write the ratio of the corresponding sides, and substitute what you know.', f: 'geo' };
    if (/sin|cos|[0-9]/.test(prove) && /[0-9]/.test(P.given)) return { t: 'Are there numbers here: two sides and the angle between them, or three sides? Use the Law of Cosines. A side and the angle opposite it? Use the Law of Sines. Write the law as a claim with the numbers.', f: 'tri' };
    if (/∥/.test(prove)) return { t: 'To prove that lines are parallel, look for equal alternate or corresponding angles.', f: 'geo' };
    if (/∠|90|⊥/.test(prove)) return { t: 'To prove that angles are equal or right angles: congruent triangles, base angles of an isosceles triangle, parallel lines, or inscribed angles in a circle.', f: 'geo' };
    if (/[A-Z]{2}\s*=\s*[A-Z]{2}/.test(prove)) return { t: 'To prove that two segments are equal, find two triangles that have these segments as sides, and prove that they\'re congruent (SAS, ASA or SSS).', f: 'geo' };
    return { t: 'What can you conclude from the last line (' + (last && last.c || '') + ')? Look for a theorem that connects it to what needs to be proved.', f: 'geo' };
  }
  function aiHintProof(box, btn) {
    var rows = P.rows.filter(function (r) { return (r.c || '').trim(); }).map(function (r) { return { claim: r.c, reason: reasonOf(r) }; });
    aiBox(box, btn, '/hint', { mode: 'proof', question: 'Given: ' + P.given + '\nTo prove: ' + P.prove, rows: rows }, function (j) {
      if (!j.hint) return false;
      box.appendChild(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>')); return true;
    });
  }
  $('mb-phint').addEventListener('click', function () { used('proof_hint'); showHint(localProofHint(), pres, aiHintProof); });
  $('mb-pform').addEventListener('click', function () { openF(/sin|cos|[0-9]/.test(P.given + P.prove) ? 'tri' : 'geo'); });
  $('mb-pprint').addEventListener('click', function () { used('print'); window.print(); });
  $('mb-pnew').addEventListener('click', function () { P = { given: '', prove: '', rows: [{ c: '', r: '', o: '' }], draw: { i: [] } }; $('mb-given').value = ''; $('mb-prove').value = ''; prenderRows(); psave(); pres.hidden = true; dLoad(); });
  var EXP = {
    shok: ['In triangle ABC, given AB=AC. AD bisects angle BAC, and point D is on side BC.', 'BD=DC'],
    kos: ['In triangle ABC, given: AB=8, AC=5, ∠A=60°.', 'BC=7'],
    makbilit: ['ABCD is a parallelogram. The diagonals AC and BD intersect at point O.', 'AO=OC'],
    maagal: ['AB is a diameter of a circle with center O. Point C is on the circle (different from A and B).', '∠ACB=90°']
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-px]'), function (b) {
    b.addEventListener('click', function () {
      var x = EXP[b.getAttribute('data-px')]; if (!x) return;
      P = { given: x[0], prove: x[1], rows: [{ c: '', r: '', o: '' }], draw: { i: [] } };
      $('mb-given').value = x[0]; $('mb-prove').value = x[1]; prenderRows(0); psave(); pres.hidden = true; dLoad(); used('proof_example');
    });
  });

  // =====================================================================
  //  התחלה
  // =====================================================================
  // ?demo=1 – מחברת לדוגמה (גם לקישור ששולחים לחבר). לא נשמרת עד שמשנים משהו.
  if (/[?&]demo=1/.test(location.search)) {
    A = { rows: ['2(x+3)=x+10', '2x+6=x+10', '2x-x=10+6', 'x=16'], deg: true };
    P = { given: EXP.kos[0], prove: EXP.kos[1], rows: [{ c: 'AB=8', r: 'Given' }, { c: 'AC=5', r: 'Given' }, { c: '∠A=60°', r: 'Given' }, { c: 'BC^2=AB^2+AC^2-2*AB*AC*cos(∠A)', r: 'Law of cosines' }, { c: 'BC^2=49', r: 'Calculation' }, { c: 'BC=7', r: 'Calculation' }] };
    $('mb-given').value = P.given; $('mb-prove').value = P.prove; used('demo');
  }
  // ---------- שיעורי בית מהמורה (השרת של "כיתה משחקת": kelim-kita) ----------
  var KAPI = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('kita-api'):null); if (o) return o; } catch (e) {} return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8796' : 'https://kelim-kita.gilad4049.workers.dev'; })();
  function kcall(path, body) {
    return fetch(KAPI + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { d._s = r.status; if (r.status === 404 && d.error === 'Not found') d.error = 'Homework in the notebook is coming very soon.'; return d; }); })
      .catch(function () { return { _s: 0, error: 'No internet connection. What you wrote is saved on your phone and will be sent to your teacher when the connection returns.' }; });
  }
  var HW = null, KME = load('kita-me', null), HWD = null, hwSaveT = null, hwPoll = null, ownA = null, seenMsg = {};
  var kq = (location.search.match(/[?&]kita=(\d{6})/) || [])[1];
  var tabH = $('mb-t-hw');
  function showHwTab() {
    tabA.setAttribute('aria-selected', 'false'); tabP.setAttribute('aria-selected', 'false'); tabH.setAttribute('aria-selected', 'true');
    $('mb-alg').hidden = true; $('mb-prf').hidden = true; $('mb-hw').hidden = false; $('mb-kb').hidden = true;
    if (KME && (!kq || kq === KME.code)) { $('mb-hwjoin').hidden = true; hwLoad(); }
    else { $('mb-hwjoin').hidden = false; $('mb-hwlist').hidden = true; if (kq) $('mb-jcode').value = kq; }
    used('hw_tab');
  }
  tabH.addEventListener('click', showHwTab);
  $('mb-join').addEventListener('click', function () {
    var code = $('mb-jcode').value.trim(), b = this, e = $('mb-jerr');
    if (!/^\d{6}$/.test(code)) { e.hidden = false; e.textContent = 'The class code is 6 digits, as your teacher sent it.'; return; }
    b.disabled = true;
    kcall('/c/' + code + '/join', { nick: $('mb-jnick').value }).then(function (d) {
      b.disabled = false;
      if (!d.ok) { e.hidden = false; e.textContent = d.error; return; }
      e.hidden = true;
      KME = { code: code, sid: d.sid, token: d.token, nick: d.nick, name: d.name, teacher: d.teacher };
      store('kita-me', JSON.stringify(KME)); used('hw_join'); kq = code; showHwTab();
    });
  });
  function hwLoad(cb) {
    kcall('/c/' + KME.code + '/hw', { sid: KME.sid, token: KME.token }).then(function (d) {
      if (!d.ok) {
        if (d.gone) { try { localStorage.removeItem('kita-me'); } catch (e) {} KME = null; showHwTab(); return; }
        $('mb-hwlist').hidden = false; $('mb-hwul').innerHTML = '<li class="pt-err">' + esc(d.error) + '</li>'; return;
      }
      HWD = d;
      $('mb-hwlist').hidden = false; $('mb-hwcls').textContent = '📚 ' + d.name + (d.teacher ? ' · ' + d.teacher : '');
      $('mb-hwme').textContent = 'My nickname: ' + KME.nick;
      d.hw = d.hw.filter(function (h) { return h.ex && h.ex.length; }); // "הכנה לשיעור" (סרטון) נמצאת בפורטל הכיתה, לא במחברת
      $('mb-hwul').innerHTML = d.hw.length ? d.hw.map(function (h) {
        var mine = d.work.filter(function (w) { return w.hw === h.id; }), done = mine.filter(function (w) { return w.done; }).length;
        return '<li><button type="button" class="kh-hw" data-hw="' + h.id + '"><b>' + esc(h.title) + '</b><span>' + h.ex.length + ' exercises · ' + (done === h.ex.length ? 'All solved ✓' : done + ' ✓') + '</span></button></li>';
      }).join('') : '<li class="note">No assignments from your teacher yet. When there is one, it will appear here.</li>';
      if (cb) cb(d);
    });
  }
  $('mb-hwul').addEventListener('click', function (e) { var b = e.target.closest('[data-hw]'); if (b) hwOpen(b.getAttribute('data-hw'), 0); });
  function hwLocal() { return load('mb-hw-' + KME.code, {}); }
  function hwOpen(id, ex) {
    var h = HWD && HWD.hw.filter(function (x) { return x.id === id; })[0]; if (!h) return;
    if (!HW) ownA = A;
    var loc = hwLocal(), key = id + ':' + ex, srv = HWD.work.filter(function (w) { return w.hw === id && w.ex === ex; })[0];
    var fromPage = !!h.ex[ex].pg; // שאלה מדף העבודה שהמורה העלתה: התלמיד/ה מעתיק/ה את התרגיל לשורה הראשונה
    var rows = (loc[key] && loc[key].rows) || (srv && srv.rows && srv.rows.length ? srv.rows : null) || (fromPage ? ['', ''] : [h.ex[ex].q, '']);
    if (!fromPage) rows[0] = h.ex[ex].q;
    HW = { id: id, ex: ex, h: h, stuck: !!(srv && srv.stuck), done: !!(srv && srv.done) };
    A = { rows: rows.slice(), deg: ownA ? ownA.deg : true };
    showTab(false);
    $('mb-hwbar').hidden = false; $('mb-ex') && ($('mb-ex').hidden = true);
    document.querySelector('#mb-alg .mb-ex').hidden = true; $('mb-new').hidden = true; $('mb-share').hidden = true;
    $('mb-hwtitle').textContent = '📚 ' + h.title + ' · Exercise ' + (ex + 1) + ' of ' + h.ex.length + (fromPage ? ' · ' + h.ex[ex].q + ' (page ' + h.ex[ex].pg + ') – copy the exercise to the first line' : '');
    $('mb-hwex').innerHTML = h.ex.map(function (q, i) {
      var w = HWD.work.filter(function (x) { return x.hw === id && x.ex === i; })[0];
      return '<button type="button" data-ex="' + i + '"' + (i === ex ? ' aria-current="true" class="on"' : '') + '>' + (i + 1) + (w && w.done ? ' ✓' : '') + '</button>';
    }).join('');
    setStuck(HW.stuck);
    renderRows(1); hwMsgs(); $('mb-hwsaved').textContent = '';
    clearInterval(hwPoll); hwPoll = setInterval(function () { if (!document.hidden && HW) hwLoad(function () { hwMsgs(); }); }, 15000);
    window.scrollTo({ top: $('mb-hwbar').offsetTop - 70, behavior: 'smooth' });
    used('hw_open');
  }
  $('mb-hwex').addEventListener('click', function (e) { var b = e.target.closest('[data-ex]'); if (b && HW) { hwFlush(); hwOpen(HW.id, +b.getAttribute('data-ex')); } });
  function hwMsgs() {
    if (!HW || !HWD) return;
    var ms = HWD.msgs.filter(function (m) { return m.hw === HW.id && m.ex === HW.ex; }), box = $('mb-hwmsgs');
    box.innerHTML = ms.map(function (m) { return '<p class="mb-hwm ' + m.kind + '">' + (m.kind === 'answer' ? '🔓 Answer from your teacher: ' : '💬 Teacher' + (m.sid === '*' ? ' (to the whole class)' : '') + ': ') + '<span dir="auto">' + esc(m.text) + '</span></p>'; }).join('');
    var fresh = ms.filter(function (m) { return !seenMsg[m.id]; });
    fresh.forEach(function (m) { seenMsg[m.id] = 1; });
    if (fresh.length && hwPoll) { flash(fresh[fresh.length - 1].kind === 'answer' ? '🔓 Your teacher released an answer' : '💬 Your teacher sent a hint'); setStuck(false); }
  }
  function setStuck(on) { if (!HW) return; HW.stuck = on; var b = $('mb-stuck'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '🙋 Your teacher knows I\'m stuck (cancel)' : '🙋 I\'m stuck, I need help'; }
  $('mb-stuck').addEventListener('click', function () { setStuck(!HW.stuck); used('hw_stuck'); hwSave(true); });
  function hwState() {
    var ok = 0, w = 0, done = false;
    lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; if (r.mark === 'ok' && /🎉/.test(r.msg || '')) done = true; });
    return { ok: ok, warn: w, done: done };
  }
  function hwSave(now) {
    if (!HW || !KME) return;
    var loc = hwLocal(); loc[HW.id + ':' + HW.ex] = { rows: A.rows.slice(), t: Date.now() }; store('mb-hw-' + KME.code, JSON.stringify(loc));
    $('mb-hwsaved').textContent = '✓ Saved on your phone';
    clearTimeout(hwSaveT); hwSaveT = setTimeout(hwFlush, now ? 50 : 2500);
  }
  function hwFlush() {
    clearTimeout(hwSaveT); if (!HW || !KME) return;
    var s = hwState(), cur = HW;
    kcall('/c/' + KME.code + '/hwsave', { sid: KME.sid, token: KME.token, hw: cur.id, ex: cur.ex, rows: A.rows, ok: s.ok, warn: s.warn, done: s.done, stuck: cur.stuck }).then(function (d) {
      if (!d.ok) { $('mb-hwsaved').textContent = d.error; return; }
      $('mb-hwsaved').textContent = '✓ Your teacher can see your work';
      if (d.pts) flash('⭐ +' + d.pts + ' points for the class! Well done');
      if (s.done && !cur.done) { cur.done = true; showSupport(); used('hw_done'); }
    });
  }
  $('mb-hwexit').addEventListener('click', function () {
    hwFlush(); HW = null; clearInterval(hwPoll); hwPoll = null;
    A = ownA || load('mb-alg', null) || { rows: ['', ''], deg: true }; ownA = null;
    $('mb-hwbar').hidden = true; document.querySelector('#mb-alg .mb-ex').hidden = false; $('mb-new').hidden = false; $('mb-share').hidden = false;
    renderRows(); showHwTab();
  });
  if (KME || kq) tabH.hidden = false;

  // ---------- שליחה למורה: כל המחברת בתוך הקישור (#s=...), בלי שרת ובלי הרשמה ----------
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  var shared = false, sharedTab = null;
  try {
    var hs = location.hash.match(/[#&]s=([A-Za-z0-9_-]+)/);
    if (hs) {
      var so = dec(hs[1]);
      if (so.t === 'p' && so.rows) { P = { given: String(so.g || ''), prove: String(so.v || ''), rows: so.rows.map(function (r) { return { c: String(r[0] || ''), r: String(r[1] || ''), o: String(r[2] || '') }; }), draw: { i: Array.isArray(so.dr) ? so.dr.slice(0, 200) : [] } }; $('mb-given').value = P.given; $('mb-prove').value = P.prove; sharedTab = 'p'; }
      else if (so.rows) { A = { rows: so.rows.map(String).slice(0, 80), deg: so.d !== 0, ask: String(so.q || '').slice(0, 200) }; setDeg(A.deg); sharedTab = 'a'; }
      if (sharedTab) { shared = true; $('mb-shared').hidden = false; if (so.n) $('mb-shared-t').textContent = 'Sent to you: "⁨' + String(so.n).slice(0, 80) + '⁩". You\'re seeing the solution as it was written, with each line checked. Changes you make here aren\'t saved.'; used('shared_open'); }
    }
  } catch (e) { flash('The link didn\'t open. It may have been cut off when copied.'); }
  $('mb-keep').addEventListener('click', function () {
    shared = false;
    if (sharedTab === 'p') { store('mb-prf', JSON.stringify(P)); } else { var me = load('mb-alg', null); if (me) { A2 = A; A = me; archive(); A = A2; } store('mb-alg', JSON.stringify(A)); }
    $('mb-shared').hidden = true; history.replaceState(null, '', location.pathname); flash('✓ Saved in your notebook'); used('shared_keep');
  });
  var A2 = null;
  function shareLink(proof) {
    var o = proof ? { t: 'p', g: P.given, v: P.prove, rows: P.rows.filter(function (r) { return (r.c || '').trim() || r.r; }).map(function (r) { return [r.c, r.r, r.o || '']; }), dr: shareDraw() }
      : { t: 'a', d: A.deg ? 1 : 0, rows: A.rows.filter(function (r, i) { return r.trim() || i === 0; }), q: A.ask || undefined };
    if (!(o.rows.length && (proof ? o.rows.length : o.rows[0].trim()))) { flash(proof ? 'There are no lines in the proof yet.' : 'There\'s no exercise in the notebook yet.'); return; }
    var name = proof ? (P.prove ? 'Proof: ' + P.prove : 'Proof') : 'Exercise: ' + A.rows[0];
    o.n = name.slice(0, 80);
    var url = location.origin + '/limudim/machberet/#s=' + enc(o);
    var marks = proof ? '' : (function () { var ok = 0, w = 0; lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; }); return ' (' + ok + ' ✓' + (w ? ', ' + w + ' ?' : '') + ')'; })();
    var text = 'My solution in the notebook' + marks + ' – ' + name + '\n' + url;
    used(proof ? 'share_proof' : 'share');
    if (navigator.share && window.matchMedia && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: 'The notebook', text: 'My solution in the notebook' + marks + ' – ' + name, url: url }).catch(function () {}); return; }
    var done = function () { flash('✓ Link copied. Paste it into WhatsApp or an email to your teacher.'); };
    try { navigator.clipboard.writeText(text).then(done, function () { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); }); }
    catch (e) { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); }
  }
  function shareDraw() { // השרטוט נכנס לקישור; יד חופשית ארוכה מדוללת כדי שהקישור לא יתארך מדי
    var it = dItems(), step = 1, out;
    do { out = it.map(function (x) { return x.t === 'f' ? { t: 'f', p: x.p.filter(function (q, j) { return j % step === 0 || j === x.p.length - 1; }) } : x; }); step++; } while (JSON.stringify(out).length > 3000 && step < 8);
    return out.length ? out : undefined;
  }
  $('mb-share').addEventListener('click', function () { shareLink(false); });
  $('mb-pshare').addEventListener('click', function () { shareLink(true); });
  $('mb-kbonly').addEventListener('change', function () { kbOnly = this.checked; store('mb-kbonly', kbOnly ? '1' : '0'); applyKbOnly(); used(kbOnly ? 'kb_only' : 'kb_native'); });

  renderRows(); showOld(); prenderRows(); applyKbOnly(); dLoad();
  if (sharedTab) { showTab(sharedTab === 'p'); if (sharedTab === 'p') $('mb-pcheck').click(); }
  else if (kq) {
    showHwTab();
    var hh = location.hash.match(/hw=([a-z0-9]{8})(?:&ex=(\d+))?/); // מגיעים מפורטל הכיתה ישר לתרגיל
    if (hh && KME && KME.code === kq) hwLoad(function () { hwOpen(hh[1], Math.max(0, +(hh[2] || 0))); });
  }
  else {
    if (/[?&]demo=1/.test(location.search)) $('mb-pcheck').click();
    if (store('mb-tab') === 'p' || /[?&]tab=proof/.test(location.search)) showTab(true);
  }
})();
