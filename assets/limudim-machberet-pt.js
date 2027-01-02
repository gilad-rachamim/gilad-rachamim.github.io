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
    alg: ['Álgebra', [
      ['fórmula de Bhaskara', 'ax^2+bx+c=0 \\;\\Rightarrow\\; x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}'],
      ['Viète', 'x_1+x_2=-\\frac{b}{a}\\qquad x_1\\cdot x_2=\\frac{c}{a}'],
      ['Produtos notáveis', '(a\\pm b)^2=a^2\\pm 2ab+b^2'],
      ['Diferença de quadrados', 'a^2-b^2=(a-b)(a+b)'],
      ['Cubo', '(a\\pm b)^3=a^3\\pm 3a^2b+3ab^2\\pm b^3'],
      ['Soma e diferença de cubos', 'a^3\\pm b^3=(a\\pm b)(a^2\\mp ab+b^2)'],
      ['valor absoluto', '|x|<a \\iff -a<x<a\\qquad |x|>a \\iff x>a \\text{ ou } x<-a'],
      ['Equação com raiz quadrada', '\\sqrt{A}=B \\;\\Rightarrow\\; A=B^2,\\; B\\ge 0 \\;(\\text{verifique substituindo})']
    ]],
    log: ['Potências e Logaritmos', [
      ['Multiplicação e divisão de potências', 'a^m\\cdot a^n=a^{m+n}\\qquad \\frac{a^m}{a^n}=a^{m-n}'],
      ['Potência de potência', '(a^m)^n=a^{mn}\\qquad (ab)^n=a^nb^n'],
      ['Expoente negativo e fração', 'a^{-n}=\\frac{1}{a^n}\\qquad a^{\\frac{m}{n}}=\\sqrt[n]{a^m}'],
      ['Definição de logaritmo', '\\log_a b=c \\iff a^c=b\\qquad (a>0,\\;a\\ne1,\\;b>0)'],
      ['Multiplicação e divisão', '\\log_a(xy)=\\log_a x+\\log_a y\\qquad \\log_a\\frac{x}{y}=\\log_a x-\\log_a y'],
      ['Forte', '\\log_a x^n=n\\log_a x'],
      ['Mudança de base', '\\log_a b=\\frac{\\log b}{\\log a}=\\frac{\\ln b}{\\ln a}'],
      ['e e ln', '\\ln e=1\\qquad e^{\\ln x}=x\\qquad \\ln e^{x}=x']
    ]],
    trig: ['Trigonometria', [
      ['Em um triângulo retângulo', '\\sin\\alpha=\\frac{\\text{cateto oposto}}{\\text{hipotenusa}}\\quad \\cos\\alpha=\\frac{\\text{cateto adjacente}}{\\text{hipotenusa}}\\quad \\tan\\alpha=\\frac{\\text{cateto oposto}}{\\text{cateto adjacente}}'],
      ['Identidade fundamental', '\\sin^2\\alpha+\\cos^2\\alpha=1\\qquad \\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}'],
      ['Ângulo suplementar', '\\sin(180^\\circ-\\alpha)=\\sin\\alpha\\qquad \\cos(180^\\circ-\\alpha)=-\\cos\\alpha'],
      ['Ângulo complementar (até 90°)', '\\sin(90^\\circ-\\alpha)=\\cos\\alpha'],
      ['Soma e diferença de ângulos', '\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta'],
      ['', '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta'],
      ['Arco duplo', '\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha'],
      ['', '\\cos 2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1'],
      ['Solução geral – seno', '\\sin x=\\sin\\alpha \\Rightarrow x=\\alpha+360^\\circ k \\;\\text{ ou }\\; x=180^\\circ-\\alpha+360^\\circ k'],
      ['Solução geral – cosseno', '\\cos x=\\cos\\alpha \\Rightarrow x=\\pm\\alpha+360^\\circ k'],
      ['Solução geral – tangente', '\\tan x=\\tan\\alpha \\Rightarrow x=\\alpha+180^\\circ k'],
      ['Em radianos', '180^\\circ=\\pi\\qquad 360^\\circ k=2\\pi k']
    ]],
    tri: ['Triângulo: lei dos senos e dos cossenos', [
      ['Lei dos senos', '\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}=2R'],
      ['Lei dos cossenos', 'c^2=a^2+b^2-2ab\\cos\\gamma'],
      ['Área do triângulo', 'S=\\frac{1}{2}ab\\sin\\gamma=\\frac{a\\cdot h_a}{2}'],
      ['Pitágoras', 'a^2+b^2=c^2\\quad(\\text{c é a hipotenusa})'],
      ['Qual teorema usar e quando?', null, 'Dois lados e o ângulo entre eles, ou três lados: lei dos cossenos. Um lado e seu ângulo oposto (mais um dado): lei dos senos. R é o raio circunscrito.']
    ]],
    deriv: ['Derivadas', [
      ['Forte', '(x^n)\'=nx^{n-1}\\qquad (c)\'=0'],
      ['Raiz quadrada e fração', '(\\sqrt{x})\'=\\frac{1}{2\\sqrt{x}}\\qquad \\left(\\frac{1}{x}\\right)\'=-\\frac{1}{x^2}'],
      ['Exponencial e logaritmo', '(e^x)\'=e^x\\qquad (a^x)\'=a^x\\ln a\\qquad (\\ln x)\'=\\frac{1}{x}'],
      ['Funções trigonométricas', '(\\sin x)\'=\\cos x\\qquad (\\cos x)\'=-\\sin x\\qquad (\\tan x)\'=\\frac{1}{\\cos^2x}'],
      ['Produto', '(u\\cdot v)\'=u\'v+uv\''],
      ['Porção', '\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^2}'],
      ['Regra da cadeia (função composta)', '\\big(f(g(x))\\big)\'=f\'(g(x))\\cdot g\'(x)'],
      ['Equação da reta tangente', 'y-y_1=m(x-x_1)\\qquad m=f\'(x_1)'],
      ['análise de funções', null, 'Possíveis pontos de extremo: f\'(x)=0. Crescente quando f\'(x)>0, decrescente quando f\'(x)<0. Inflexão: f\'\'(x)=0 com mudança de sinal.']
    ]],
    integ: ['Integrais', [
      ['Forte', '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)'],
      ['1/x e e', '\\int\\frac{1}{x}\\,dx=\\ln|x|+C\\qquad \\int e^x\\,dx=e^x+C'],
      ['Funções trigonométricas', '\\int\\sin x\\,dx=-\\cos x+C\\qquad \\int\\cos x\\,dx=\\sin x+C'],
      ['Função linear dentro', '\\int f(ax+b)\\,dx=\\frac{1}{a}F(ax+b)+C'],
      ['Integral definida', '\\int_a^b f(x)\\,dx=F(b)-F(a)'],
      ['Área entre dois gráficos', 'S=\\int_a^b\\big(f(x)-g(x)\\big)\\,dx\\quad(f\\ \\text{acima}\\ g)'],
      ['Volume de um sólido de revolução', 'V=\\pi\\int_a^b f^2(x)\\,dx']
    ]],
    seq: ['Sequências', [
      ['Aritmética – termo', 'a_n=a_1+(n-1)d'],
      ['Aritmética – soma', 'S_n=\\frac{n(a_1+a_n)}{2}=\\frac{n\\big(2a_1+(n-1)d\\big)}{2}'],
      ['Geométrica – termo', 'a_n=a_1\\cdot q^{n-1}'],
      ['Geométrica – soma', 'S_n=\\frac{a_1(q^n-1)}{q-1}'],
      ['Geométrica infinita', 'S=\\frac{a_1}{1-q}\\quad(|q|<1)'],
      ['Juros compostos', 'M_n=M_0\\cdot\\left(1+\\frac{p}{100}\\right)^n']
    ]],
    anal: ['Geometria Analítica', [
      ['distância entre pontos', 'd=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'],
      ['Ponto médio de um segmento', 'M=\\left(\\frac{x_1+x_2}{2},\\;\\frac{y_1+y_2}{2}\\right)'],
      ['Inclinação', 'm=\\frac{y_2-y_1}{x_2-x_1}\\qquad m_1=m_2 \\;(\\parallel)\\qquad m_1\\cdot m_2=-1\\;(\\perp)'],
      ['Em frente', 'y-y_1=m(x-x_1)'],
      ['Círculo', '(x-a)^2+(y-b)^2=R^2']
    ]],
    prob: ['Probabilidade', [
      ['Probabilidade condicional', 'P(A|B)=\\frac{P(A\\cap B)}{P(B)}'],
      ['Mesclar', 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'],
      ['Bernoulli (binomial)', 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'],
      ['Eventos independentes', 'P(A\\cap B)=P(A)\\cdot P(B)']
    ]],
    geo: ['Teoremas de geometria', null] // נבנה מרשימת הנימוקים
  };
  var REASONS = [
    ['Básico', ['Dados', 'Definição', 'Linhas anteriores (propriedade transitiva)', 'Somando ou subtraindo igualdades', 'Cálculo', 'Lado comum', 'Ângulo comum']],
    ['Ângulos e retas paralelas', ['Ângulos opostos pelo vértice são iguais', 'Ângulos adjacentes em uma reta somam 180°', 'Ângulos alternos internos entre retas paralelas são iguais', 'Ângulos correspondentes entre retas paralelas são iguais', 'Ângulos colaterais internos entre retas paralelas somam 180°', 'Se ângulos alternos (ou correspondentes) são iguais, as retas são paralelas']],
    ['Triângulos', ['Os ângulos de um triângulo somam 180°', 'Um ângulo externo de um triângulo é igual à soma dos dois ângulos internos não adjacentes', 'Em um triângulo isósceles, os ângulos da base são iguais', 'Ângulos opostos a lados iguais são iguais (e vice-versa)', 'Em um triângulo isósceles, a bissetriz do ângulo do vértice também é mediana e altura', 'O maior ângulo está oposto ao maior lado', 'A base média de um triângulo é paralela ao terceiro lado e mede metade dele', 'Teorema de Pitágoras', 'Em um triângulo retângulo, a mediana relativa à hipotenusa é igual à metade da hipotenusa', 'Em um triângulo retângulo, o cateto oposto a um ângulo de 30° é igual à metade da hipotenusa', 'A bissetriz de um ângulo em um triângulo divide o lado oposto na razão dos lados que formam esse ângulo']],
    ['Congruência e semelhança', ['Congruência de triângulos por LAL', 'Congruência de triângulos por ALA', 'Congruência de triângulos por LLL', 'Congruência de triângulos por LLA (ângulo oposto ao maior lado)', 'Em triângulos congruentes, lados opostos a ângulos iguais são iguais', 'Em triângulos congruentes, ângulos opostos a lados iguais são iguais', 'Semelhança de triângulos por AA', 'Semelhança de triângulos por LAL', 'Semelhança de triângulos por LLL', 'Em triângulos semelhantes, a razão entre lados correspondentes é igual à razão de semelhança', 'Teorema de Tales (retas paralelas cortam segmentos proporcionais)']],
    ['Quadriláteros', ['Em um paralelogramo, lados opostos são iguais', 'Em um paralelogramo, ângulos opostos são iguais', 'Em um paralelogramo, as diagonais se cortam ao meio', 'Um quadrilátero com um par de lados opostos iguais e paralelos é um paralelogramo', 'Em um retângulo, as diagonais são iguais', 'Em um losango, as diagonais são perpendiculares entre si e bissetrizam os ângulos', 'Em um trapézio isósceles, os ângulos da base são iguais', 'A base média de um trapézio é paralela às bases e mede a metade da soma delas']],
    ['Círculo', ['Os raios de um círculo são iguais', 'Ângulos inscritos que subtendem o mesmo arco são iguais', 'Um ângulo central é o dobro de um ângulo inscrito que subtende o mesmo arco', 'Um ângulo inscrito que subtende um diâmetro é reto (90°)', 'Uma tangente a um círculo é perpendicular ao raio no ponto de tangência', 'Duas tangentes a um círculo traçadas do mesmo ponto são iguais', 'Em um quadrilátero inscritível, ângulos opostos somam 180°', 'A perpendicular do centro a uma corda divide a corda ao meio', 'Cordas iguais estão à mesma distância do centro', 'O ângulo entre uma tangente e uma corda é igual ao ângulo inscrito que subtende a corda do outro lado']],
    ['Trigonometria', ['Lei dos senos', 'Lei dos cossenos', 'Área de um triângulo: metade do produto de dois lados pelo seno do ângulo entre eles', 'Definição de seno, cosseno ou tangente em um triângulo retângulo', 'Identidade: sen²α+cos²α=1', 'Identidade: tgα=senα/cosα', 'sin(180°−α)=sinα', 'cos(180°−α)=−cosα', 'Seno ou cosseno da soma de ângulos', 'Arco duplo']]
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
    ['·', '*'], ['ou', ' ou '], ['◀', '{l}', 'o'], ['▶', '{r}', 'o'], ['↵', '{enter}', 'eq'], ['🎤', '{mic}', 'o'],
    ['<', '<'], ['>', '>'], ['≠', '≠'], [';', ' ; '], ['±', '±'], ['e também', ' e também ']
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
      b.setAttribute('aria-label', k[1] === '{bs}' ? 'Excluir' : k[1] === '{enter}' ? 'Nova linha' : k[1] === '{mic}' ? 'Diga em voz alta' : k[1] === '{l}' ? '\'al al-yamin' : k[1] === '{r}' ? 'Yamina' : k[0]);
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
      return pre + parts.map(function (p) { return window.HeDibur.heToExpr(p).replace(/\s+/g, ' ').replace(/\s*\^\s*/g, '^').replace(/ \( /g, '(').replace(/ \)/g, ')'); }).join(' ou ');
    } catch (e) { return null; }
  }
  function micFor(btn, inp, onDone) {
    if (!SR) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      if (rec) { try { rec.stop(); } catch (_) {} if (recBtn === btn) return; }
      rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false; rec.continuous = false; recBtn = btn;
      btn.classList.add('on'); btn.textContent = '⏹';
      rec.onresult = function (e) {
        var t = e.results[0][0].transcript, line = onDone.conv ? speechToLine(t) : t;
        if (line == null) { inp.value = t; onDone(t, true); } else { inp.value = line; onDone(line, false); }
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onend = function () { btn.classList.remove('on'); btn.textContent = '🎤'; rec = null; recBtn = null; };
      rec.onerror = function (e) { if (e.error === 'not-allowed') flash('Você precisa permitir o acesso ao microfone no seu navegador.'); };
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
    li.innerHTML = '<span class="mb-n">' + (i === 0 ? 'O exercício' : i) + '</span>' +
      '<div class="mb-cell"><input class="mb-in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" inputmode="' + (kbOnly ? 'none' : 'text') + '">' +
      '<div class="mb-prev" dir="ltr"></div><p class="mb-msg"></p><div class="mb-chip"></div></div>' +
      '<span class="mb-mk" aria-live="polite"></span>' +
      '<span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Dizer a linha em voz alta">🎤</button><button type="button" class="mb-del" aria-label="Apagar a linha">✕</button></span>';
    var inp = li.querySelector('.mb-in');
    inp.value = v;
    if (i === 0 && HW) { inp.readOnly = true; inp.title = 'O exercício do professor'; }
    inp.placeholder = i === 0 ? 'O exercício, por exemplo: 2(x+3)=x+10' : i === 1 ? 'O primeiro passo, por exemplo: 2x+6=x+10' : 'Próxima etapa';
    inp.setAttribute('aria-label', i === 0 ? 'O exercício' : 'Passo ' + i);
    var done = function (line, failed) { if (failed) flash('Não entendi tudo. Você pode corrigir digitando.'); };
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
      mk.setAttribute('aria-label', r.mark === 'ok' ? 'Correto' : r.mark === 'warn' ? 'Vale conferir aqui' : '');
      msg.textContent = r.mark === 'bad' ? (I.kind === 'bad' && li.querySelector('.mb-in') !== document.activeElement ? 'Não consegui ler: ' + r.msg : '') : (r.msg || '');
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
    c.innerHTML = '<button type="button" class="mb-chipb no-print">📐 Fórmulas que podem ajudar: ' + esc(F[tab][0]) + '</button>';
    c.firstChild.addEventListener('mousedown', function (e) { e.preventDefault(); });
    c.firstChild.addEventListener('click', function () { openF(tab); used('formula_chip'); });
  }

  function showSupport() { var s = $('mb-support'); if (s.hidden && !shared) { s.hidden = false; used('support_shown'); } }
  $('mb-support').addEventListener('click', function (e) { if (e.target.closest('[data-support]')) used('support_click'); });
  function save() {
    if (shared) return;
    if (HW) { hwSave(); return; }
    clearTimeout(saveT);
    saveT = setTimeout(function () { store('mb-alg', JSON.stringify(A)); $('mb-saved').textContent = '✓ Salvo no seu celular'; }, 400);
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
      b.type = 'button'; b.textContent = (o.rows[0] || '(sem exercício)') + ' · ' + d.toLocaleDateString('pt-BR') + ' · ' + o.rows.filter(function (r) { return r.trim(); }).length + ' linhas';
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
    if (lastI < 0) return { t: 'Escreva o exercício na primeira linha. Você também pode tocar em um dos exemplos acima ou tirar uma foto de um exercício da sua folha.', end: true };
    for (var w = 1; w < res.length; w++) if (res[w].mark === 'warn' && !/פתרון זר/.test(res[w].msg)) {
      return { t: 'Linha ' + w + ' tem um ponto de interrogação: algo mudou em relação à linha anterior. O que você fez ali?', t2: 'Tente substituir um número pequeno (por exemplo x=1) na linha ' + w + ' e na linha anterior, para ver onde falha. Erros comuns: um sinal que não foi trocado corretamente ao passar um termo para o outro lado, uma multiplicação que não alcançou todos os termos dos parênteses, ou dividir só parte de um lado.', fix: w };
    }
    var r = res[lastI], I = r.info, tp = M.topics(I);
    if (I.kind === 'bad') return { t: 'O caderno não conseguiu ler ' + (lastI ? 'Linha ' + lastI : 'a linha do exercício') + ' (' + r.msg + '). Verifique se todos os parênteses estão fechados e se há multiplicação entre um número e parênteses, por exemplo 2*(x+1) ou 2(x+1).', end: true };
    if (I.kind === 'sol' && r.mark === 'ok' && /🎉/.test(r.msg || '')) return { t: 'Você terminou! 🎉 Uma última verificação, como na prova de Bagrut: substitua a solução no exercício original e veja se os dois lados ficam iguais.', end: true };
    if (I.kind === 'text') return { t: 'Uma linha em palavras é ótima para explicar. Escreva o próximo passo como uma fórmula, para o caderno poder conferir.', end: true };
    if (I.kind === 'ineq') {
      var quadI = I.groups && I.groups.length === 1 && I.groups[0].length === 1 && (function (a) { var g = M.eqFn(a.L, a.R), nm = M.namesOf(g); return nm.length === 1 && M.polyDeg(g, nm[0]) === 2; })(I.groups[0][0]);
      if (quadI) return { t: 'Inequação do segundo grau. Onde a expressão é igual a zero?', t2: 'Escreva uma equação auxiliar: troque o sinal por = e resolva. Depois desenhe uma parábola (ou um quadro de sinais) e verifique em que intervalo a expressão é positiva e em que é negativa.', f: 'alg' };
      return { t: 'Resolva uma inequação como uma equação: exatamente os mesmos passos.', t2: 'Lembre-se: ao multiplicar ou dividir por um número negativo, o sinal inverte (< vira >). No final, escreva a resposta como x<3 ou -1<x≤4.' };
    }
    if (I.kind === 'sys') return { t: 'Um sistema de duas equações. Como você elimina uma das incógnitas?', t2: 'Duas formas: isole uma incógnita em uma equação (por exemplo y=…) e substitua na outra, ou some/subtraia as equações para que uma incógnita se cancele. Depois substitua de volta e encontre a segunda incógnita.' };
    if (I.kind === 'def') return { t: 'Quer analisar a função? O que você faz primeiro?', t2: 'Comece pelo domínio e depois derive: na linha seguinte escreva f\'(x)= seguido da derivada. Derive cada termo separadamente: (xⁿ)′=n·xⁿ⁻¹.', f: 'deriv' };
    if (I.kind === 'deriv') return { t: 'Você tem a derivada. Como usá-la para encontrar os pontos extremos?', t2: 'Iguale a 0: na linha seguinte, escreva a derivada seguida de =0 e resolva.', f: 'deriv' };
    if (I.kind === 'expr' || I.kind === 'chain') {
      if (tp.frac) return { t: 'Há frações aqui. O que você precisa para somá-las?', t2: 'Obtenha um denominador comum: multiplique cada fração pelo que falta no denominador dela.', f: 'alg' };
      if (tp.trig) return { t: 'Procure uma identidade trigonométrica que se encaixe na expressão.', t2: 'Em uma expressão com sen e cos, procure sen²x+cos²x=1 ou um ângulo duplo.', f: 'trig' };
      return { t: 'Você consegue desenvolver os parênteses ou reduzir termos semelhantes?', t2: 'Desenvolva os parênteses (usando produtos notáveis, se necessário) e reduza os termos semelhantes. Comece a linha seguinte com = seguido da nova expressão.', f: 'alg' };
    }
    if (I.kind === 'eq' || I.kind === 'sol') {
      var g = I.kind === 'eq' ? M.eqFn(I.L, I.R) : null, names = g ? M.namesOf(g) : [];
      if (names.length > 1) return { t: 'Há mais de uma incógnita aqui. Qual delas é a mais fácil de isolar?', t2: 'Isole uma incógnita (por exemplo, y) de um lado e substitua na outra equação.' };
      var v = names[0] || 'x';
      if (tp.trig) return { t: 'O que precisa ficar sozinho de um lado?', t2: 'Isole sen (ou cos) de um lado: sen(x)=número. Depois use a solução geral e não esqueça a segunda solução (180° menos o ângulo).', f: 'trig' };
      if (tp.log) return { t: 'Como você elimina o logaritmo?', t2: 'Transforme o logaritmo em potência: log_a(b)=c é o mesmo que a^c=b. E antes de tudo: o que está dentro do logaritmo precisa ser positivo.', f: 'log' };
      if (tp.exp) return { t: 'A ' + v + ' está no expoente. Como você o tira de lá?', t2: 'Reescreva os dois lados com a mesma base, ou tire o ln dos dois lados.', f: 'log' };
      if (tp.root) return { t: 'Como você elimina a raiz?', t2: 'Isole a raiz de um lado e depois eleve os dois lados ao quadrado. No final você deve verificar por substituição, porque elevar ao quadrado pode introduzir uma solução estranha.', f: 'alg' };
      if (tp.frac) return { t: 'Há ' + v + ' está no denominador. Como você elimina a fração?', t2: 'Multiplique os dois lados pelo denominador comum. Mas antes anote para quais valores o denominador é igual a zero, porque esses valores não podem ser solução.', f: 'alg' };
      var d = g ? M.polyDeg(g, v) : -1, hasParen = g && (M.has(I.L, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }) || M.has(I.R, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }));
      var lv = g ? M.namesOf(I.L).length : 0, rv = g ? M.namesOf(I.R).length : 0;
      if (hasParen && d === 1) return { t: 'Qual é o primeiro passo quando há parênteses?', t2: 'Desenvolva os parênteses: multiplique o que está fora por cada termo de dentro. Atenção aos sinais.' };
      if (d === 1) {
        if (lv && rv) return { t: 'Onde você deve colocar todos os termos com ' + v + '?', t2: 'Passe todos os termos com ' + v + ' para um lado e os números para o outro. Tudo o que muda de lado troca de sinal.' };
        return { t: 'Quase lá! Falta apenas um passo.', t2: 'Divida os dois lados pelo coeficiente de ' + v + ' (o número que o acompanha).' };
      }
      if (d === 2) {
        var R0 = I.R.t === 'n' && I.R.v === 0, L0 = I.L.t === 'n' && I.L.v === 0;
        if (!R0 && !L0) return { t: 'Esta é uma equação do segundo grau. O que você faz primeiro com uma equação assim?', t2: 'Passe tudo para um lado, deixando 0 do outro. Organize do maior expoente para o menor.', f: 'alg' };
        if (I.L.t === '*' || I.L.t === '^') return { t: 'Um produto é igual a 0. O que isso diz sobre os fatores?', t2: 'Um produto é igual a 0 quando um dos fatores é igual a 0. Iguale cada parêntese a 0 e escreva as soluções com "ou" entre elas.', f: 'alg' };
        var z = {}; z[v] = 0; var c0 = NaN; try { z.$deg = false; c0 = M.ev(g, z); } catch (_) {}
        if (Math.abs(c0) < 1e-12) return { t: 'Repare: não há termo independente aqui. O que todos os termos têm em comum?', t2: 'Coloque em evidência ' + v + ' como fator comum: ' + v + '(…)=0. E um produto é igual a 0 quando um dos fatores é igual a 0.', f: 'alg' };
        return { t: 'Uma equação do segundo grau com 0 de um lado. Qual método de resolução se encaixa?', t2: 'Identifique a, b e c e substitua na fórmula de Bhaskara. Você também pode tentar fatorar: dois números cujo produto é c e cuja soma é b (quando a=1).', f: 'alg' };
      }
      if (d >= 3) return { t: 'Uma equação de grau ' + d + '. Dá para colocar algum fator em evidência?', t2: 'Tente colocar um fator comum em evidência, ou chute uma solução inteira pequena (1, −1, 2) e substitua. Para uma equação biquadrada (x⁴ e x²): faça t=x².' };
    }
    return { t: 'Qual é o próximo passo pequeno que você pode dar?', t2: 'Desenvolva parênteses, passe um termo para o outro lado ou substitua. Escreva em uma nova linha, e o caderno vai conferir.' };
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
      if (s && s.fix) { box.insertBefore(el('p', 'mb-ht', '👀 Primeiro corrija a linha ' + s.fix + ' (o que tem o ponto de interrogação). Depois de corrigi-la, você pode pedir o próximo passo de novo.'), bt); return; }
      if (s && s.done) { box.insertBefore(el('p', 'mb-ht', s.simp ? '👀 A expressão já está totalmente simplificada. Muito bem!' : '👀 Não há mais nenhum passo: você chegou ao fim. 🎉'), bt); return; }
      if (s && s.line) { showStep(s.line, s.why, !!s.text); return; }
      // אין צעד מקומי – העזרה החכמה כותבת את השורה הבאה
      var wait = el('p', 'mb-ht', '⏳ Procurando o próximo passo…'); box.insertBefore(wait, bt);
      var lines = [], marks = [];
      A.rows.forEach(function (r, i) { if (r.trim()) { lines.push(r); marks.push((lastRes[i] && lastRes[i].mark) || ''); } });
      post('/hint', { mode: 'alg', level: 'next', question: lines[0] + (A.ask ? '  (' + A.ask + ')' : ''), lines: lines.slice(1), marks: marks.slice(1) }).then(function (x) {
        wait.remove(); var j = x.j || {};
        if (x.s !== 200 || j.error) { box.insertBefore(el('p', 'mb-aierr', esc(aiErr(x))), bt); return; }
        if (j.step) showStep(j.step, j.hint, false, true);
        else if (j.hint) box.insertBefore(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>'), bt);
      }).catch(function () { wait.remove(); box.insertBefore(el('p', 'mb-aierr', 'Sem conexão com a internet. A verificação linha por linha funciona sem ela também.'), bt); });
    }
    function showStep(line, why, isText, ai) {
      var d = el('div', 'mb-next');
      d.appendChild(el('p', 'mb-ht', (ai ? '🤖 ' : '👀 ') + 'Próximo passo' + (why ? ': ' + esc(why) : ':')));
      var m = el('div', 'mb-fm');
      if (isText) { m.textContent = line; }
      else { m.setAttribute('dir', 'ltr'); var RI = M.readLine(line, { deg: A.deg }); if (RI.tex) tex(m, RI.tex, true); else m.textContent = line; }
      d.appendChild(m);
      if (!isText) {
        var ins = el('button', 'btn btn-sm', '✏️ Escreva isto na próxima linha'); ins.type = 'button';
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
    var mb = hintBtn(bt, 'mb-more', '💡 Outra dica', function () {
      used('hint2'); mb.remove(); addF();
      box.insertBefore(el('p', 'mb-ht', '💡💡 ' + esc(h.t2 || h.t)), bt);
      nb = hintBtn(bt, 'mb-nextb', '👀 Mostre-me o próximo passo', step3);
      ab = hintBtn(bt, 'mb-ai', '🤖 Dica mais inteligente', function () { aiHintAlg(box, ab); });
    });
    if (!h.t2) mb.click();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function showHint(h, box, aiFn) {
    box.hidden = false; box.innerHTML = '';
    box.appendChild(el('p', 'mb-ht', '💡 ' + esc(h.t)));
    var bt = el('div', 'btns');
    if (h.f) { var fb = el('button', 'btn btn-sm', '📐 ' + esc(F[h.f][0])); fb.type = 'button'; fb.addEventListener('click', function () { openF(h.f); }); bt.appendChild(fb); }
    if (aiFn) { var ab = el('button', 'btn btn-sm mb-ai', '🤖 Dica mais inteligente'); ab.type = 'button'; ab.addEventListener('click', function () { aiFn(box, ab); }); bt.appendChild(ab); }
    box.appendChild(bt);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('mb-hintb').addEventListener('click', function () { used('hint'); showAlgHint(); });

  // ---------- בינה מלאכותית (השרת של הפותר) ----------
  function post(path, body) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 20000);
    return fetch(API + path, { signal: c.signal, method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: JSON.stringify(body) })
      .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) { j = { error: 'bad' }; } return { s: r.status, j: j }; }); })
      .finally(function () { clearTimeout(t); });
  }
  function aiErr(x) {
    var j = x.j || {};
    if (x.s === 429 || j.error === 'quota') return 'Você atingiu o limite diário de ajuda inteligente. Você pode usá-la de novo amanhã. A dica comum e a verificação linha por linha sempre funcionam.';
    if (j.name && !j.error) return 'A ajuda inteligente ainda não está ativa. A dica comum e a verificação linha por linha sempre funcionam.';
    return j.busy ? 'A ajuda inteligente está ocupada agora. Você pode tentar de novo em alguns minutos.' : 'A ajuda inteligente não está disponível agora. Tente de novo em instantes.';
  }
  function aiBox(box, btn, path, body, render) {
    btn.disabled = true; btn.textContent = '⏳ Pensando…';
    used('ai_' + path.slice(1));
    post(path, body).then(function (x) {
      btn.remove();
      var j = x.j || {};
      if (x.s !== 200 || j.error || !render(j)) { box.appendChild(el('p', 'mb-aierr', esc(aiErr(x)))); }
    }).catch(function () { btn.disabled = false; btn.textContent = '🤖 Tentar de novo'; box.appendChild(el('p', 'mb-aierr', 'Sem conexão com a internet. A verificação linha por linha funciona sem ela também.')); });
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
    img.onerror = function () { URL.revokeObjectURL(url); flash('Não consegui abrir a imagem. Tente outra foto.'); };
    img.src = url;
  }
  function sendPhoto(dataUrl) {
    hintEl.hidden = false; hintEl.innerHTML = '';
    var top = el('div', 'mb-camp'), im = el('img'); im.src = dataUrl; im.alt = 'A foto'; top.appendChild(im);
    var st = el('p', 'mb-ht', '⏳ Lendo o exercício da foto…'); top.appendChild(st); hintEl.appendChild(top);
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    camB.disabled = true; used('photo');
    post('/read', { image: { mime: 'image/jpeg', data: dataUrl.split(',')[1] } }).then(function (x) {
      camB.disabled = false;
      var j = x.j || {};
      if (x.s === 429 || j.error === 'quota') { st.textContent = 'Você atingiu o limite diário de fotos. Você pode usá-lo de novo amanhã; enquanto isso, digite o exercício na primeira linha.'; return; }
      if (x.s !== 200 || j.error) { st.textContent = j.busy ? 'A leitura de fotos está ocupada agora. Tente de novo em alguns minutos ou digite o exercício.' : 'Não consegui ler a foto agora. Tente de novo ou digite o exercício.'; return; }
      var its = j.items || [];
      if (!j.readable || !its.length) { st.textContent = (j.why ? j.why + ' ' : '') + 'Não encontrei um exercício na foto. Fotografe de perto, bem de cima da página e com boa luz. Você também pode digitá-lo.'; return; }
      if (its.length === 1) { useRead(its[0]); return; }
      st.textContent = 'Encontrei ' + its.length + ' exercícios. Qual deles vamos resolver?';
      var list = el('div', 'mb-pick');
      its.forEach(function (it) {
        var b = el('button', ''); b.type = 'button';
        b.innerHTML = (it.label ? '<small>' + esc(it.label) + '.</small>' : '') + '<bdi dir="ltr">' + esc(it.line) + '</bdi>' + (it.ask ? '<small>' + esc(it.ask) + '</small>' : '');
        var RI = M.readLine(it.line, { deg: A.deg }); if (RI.tex) tex(b.querySelector('bdi'), RI.tex);
        b.addEventListener('click', function () { useRead(it); });
        list.appendChild(b);
      });
      hintEl.appendChild(list);
    }).catch(function () { camB.disabled = false; st.textContent = 'Sem conexão com a internet. Você pode digitar o exercício; a verificação linha por linha funciona sem ela também.'; });
  }
  function useRead(it) {
    archive(); A.rows = [it.line, '']; A.ask = it.ask || ''; renderRows(1); save(); used('photo_used');
    var bad = M.readLine(it.line, { deg: A.deg }).kind === 'bad';
    hintEl.hidden = false; hintEl.innerHTML = '';
    hintEl.appendChild(el('p', 'mb-ht', esc(bad ? '📷 O exercício foi copiado, mas parte dele não ficou legível. Corrija a linha do exercício para que fique igual à página.' : '📷 ✓ O exercício foi copiado da foto' + (it.ask ? ' (' + it.ask + ')' : '') + '. Confira se está igual à página e comece a resolver na linha seguinte.')));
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
    hintEl.hidden = false; hintEl.innerHTML = '<p class="mb-ht">⏳ Carregando o banco de exercícios…</p>';
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    loadMx().then(function (MX) {
      var qs = MX.QN.filter(function (q) { return bagTopics(MX, q[0]).length; });
      var cur = store('mb-bq') || '*';
      hintEl.innerHTML = '';
      hintEl.appendChild(el('p', 'mb-ht', '🎓 Exercício de Bagrut (vestibular israelense): escolha uma prova e um tema, e o exercício vai para a primeira linha.'));
      var row = el('div', 'mb-bagsel');
      var sq = el('select'); sq.setAttribute('aria-label', 'Prova');
      sq.innerHTML = '<option value="*">Todas as provas</option><option value="base">Básico: equações, parênteses e sistemas</option>' + qs.map(function (q) { return '<option value="' + q[0] + '">' + esc(q[1]) + '</option>'; }).join('');
      sq.value = cur; if (sq.value !== cur) sq.value = '*';
      var stp = el('select'); stp.setAttribute('aria-label', 'Tema');
      function fillT() { stp.innerHTML = '<option value="*">Todos os temas</option>' + bagTopics(MX, sq.value).map(function (t) { return '<option value="' + t.id + '">' + esc(t.em + ' ' + t.name) + '</option>'; }).join(''); var lt = store('mb-bt'); if (lt) { stp.value = lt; if (stp.value !== lt) stp.value = '*'; } }
      fillT();
      sq.addEventListener('change', function () { store('mb-bq', sq.value); fillT(); });
      stp.addEventListener('change', function () { store('mb-bt', stp.value); });
      row.appendChild(sq); row.appendChild(stp); hintEl.appendChild(row);
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, 'btn-gold', '✏️ Ir para o exercício', function () { bagGo(MX, sq.value, stp.value); });
    }).catch(function () { hintEl.innerHTML = '<p class="mb-aierr">Não consegui carregar o banco de exercícios. Verifique sua conexão com a internet e tente de novo.</p>'; });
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
      hintEl.appendChild(el('p', 'mb-ht', '🎓 ' + esc(t.name) + (c.ask ? ': ' + esc(c.ask) : '. Resolva linha por linha.')));
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, '', '🎲 Outro exercício', function () { bagGo(MX, q, tid); });
      hintBtn(bt, '', '⚙️ Prova e tema', bagPanel);
      used('bagrut_ex');
      return;
    }
    flash('Não encontrei um exercício correspondente. Tente outro tema.');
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
    var s = el('select', 'mb-reason'), h = '<option value="">Escolha um motivo…</option>';
    REASONS.forEach(function (g) { h += '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('') + '</optgroup>'; });
    h += '<option value="__o">Outro motivo (digite-o)</option>';
    s.innerHTML = h; s.setAttribute('aria-label', 'Justificativa'); return s;
  }
  function prenderRows(focusI) {
    prowsEl.innerHTML = '';
    P.rows.forEach(function (row, i) { prowsEl.appendChild(prowEl(row, i)); });
    if (focusI != null) { var c = prowsEl.children[focusI] && prowsEl.children[focusI].querySelector('.mb-claim'); if (c) setCaret(c, c.value.length); }
  }
  function prowEl(row, i) {
    var li = el('li', 'mb-prow');
    li.innerHTML = '<span class="mb-n">' + (i + 1) + '</span><div class="mb-pc"><input class="mb-claim" dir="auto" autocomplete="off" spellcheck="false" aria-label="Afirmação ' + (i + 1) + '" placeholder="Afirmação, por exemplo: AB=AC"><div class="mb-prev" dir="ltr"></div></div>' +
      '<div class="mb-pr"></div><span class="mb-mk"></span><span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Diga a afirmação em voz alta">🎤</button><button type="button" class="mb-del" aria-label="Apague a linha">✕</button></span><p class="mb-msg"></p>';
    var c = li.querySelector('.mb-claim'), sel = reasonSelect(), oth = el('input', 'mb-other'), pr = li.querySelector('.mb-pr');
    c.value = row.c || '';
    oth.placeholder = 'O motivo com suas próprias palavras'; oth.setAttribute('aria-label', 'Outro motivo'); oth.hidden = true;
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
  $('mb-dclr').addEventListener('click', function () { if (dItems().length && confirm('Apagar o desenho inteiro?')) { P.draw = { i: [] }; setLet('A'); dSave(); } });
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
        if (pre === '∠' || pre === 'ângulo') return '∠' + (c ? (a < c ? a + b + c : c + b + a) : a + b);
        if (pre === '△' || pre === 'Triádica') return '△' + [a, b, c].filter(Boolean).sort().join('');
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
        r.mark = ok ? 'ok' : 'warn'; r.msg = ok ? 'O cálculo está correto.' : 'Confira o cálculo: você obtém ' + vals.map(M.nice).join(' x ') + '.';
        return;
      }
      if (names.length === 1 && sides.length === 2) {
        var u = names[0], g = M.eqFn(sides[0], sides[1]);
        var rs = posRoots(function (x) { var e = {}; for (var q in env) e[q] = env[q]; e[u] = x; try { return M.ev(g, e); } catch (_) { return NaN; } });
        if (rs.length === 1) { known[u] = rs[0]; if (sides[0].t !== 'v' || M.namesOf(sides[1]).length) r.msg = 'Daqui: ⁦' + varName(u) + ' ≈ ' + M.nice(rs[0]) + '⁩.'; }
        else if (rs.length > 1) r.msg = 'Há mais de uma solução aqui (' + rs.slice(0, 3).map(M.nice).join(', ') + '). Confira qual delas serve.';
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
      if (!(row.c || '').trim()) { n.mark = 'warn'; msgs.push('Falta a afirmação.'); }
      if (!rs) { n.mark = 'warn'; msgs.push('Falta um motivo. Na prova de Bagrut, toda afirmação precisa de um motivo.'); }
      if (rs === 'Dados' && (row.c || '').trim() && P.given.trim() && !inGiven(row.c, P.given)) msgs.push('Não encontrei isto nos dados. Se não estiver dito em um dado, é preciso outro motivo.');
      if (/^חפיפת משולשים/.test(rs)) { if (i < 3) msgs.push('A congruência exige três informações (lados ou ângulos) nas linhas anteriores.'); anyCong = i; }
      if (/^דמיון משולשים/.test(rs)) { if (i < 2) msgs.push('A semelhança exige pelo menos dois ângulos iguais (ou uma razão entre lados) nas linhas anteriores.'); anySim = i; }
      if (/במשולשים חופפים/.test(rs) && anyCong < 0) { n.mark = 'warn'; msgs.push('Primeiro você precisa de uma linha que prove que os triângulos são congruentes.'); }
      if (/במשולשים דומים/.test(rs) && anySim < 0) { n.mark = 'warn'; msgs.push('Primeiro você precisa de uma linha que prove que os triângulos são semelhantes.'); }
      // נימוק שלא מתאים לצורת הנוסחה (סינוסים מול קוסינוסים)
      var cc = String(row.c || '');
      if (rs === 'Lei dos senos' && /cos/.test(cc) && !/sin/.test(cc)) { n.mark = 'warn'; msgs.push('A afirmação tem o cos de um ângulo e quadrados de lados. Isso é a Lei dos Cossenos, não a Lei dos Senos.'); }
      if (rs === 'Lei dos cossenos' && /sin/.test(cc) && !/cos/.test(cc)) { n.mark = 'warn'; msgs.push('A afirmação tem uma razão entre um lado e o seno. Isso é a Lei dos Senos, não a Lei dos Cossenos.'); }
      if (rs === 'Teorema de Pitágoras' && /sin|cos/.test(cc)) { n.mark = 'warn'; msgs.push('O Teorema de Pitágoras não tem seno nem cosseno. Você quis dizer a Lei dos Cossenos?'); }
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
    if (!res.rows.length) { pres.appendChild(el('p', 'mb-ht', 'Ainda não há linhas na demonstração. Comece pelos dados: cada dado em sua linha, com o motivo "Dado".')); return; }
    if (res.reached && !res.warn) showSupport();
    var head = res.reached && !res.warn ? '🎉 Muito bem! Você chegou ao que precisava provar, e toda linha tem um motivo.' :
      res.reached ? 'Você chegou ao que precisava provar. ' + (res.warn === 1 ? 'Uma linha ainda tem ponto de interrogação. Vale revisá-la.' : 'Tempo restante: ' + res.warn + ' linhas têm ponto de interrogação. Vale revisá-las.') :
      P.prove.trim() ? 'A última linha ainda não é o que precisa ser provado (' + P.prove.trim() + '). ' + (res.warn ? 'além de ' + plural(res.warn, 'uma linha', 'linhas') + ' com ponto de interrogação.' : 'Até aqui está tudo em ordem. Continue.') :
      'Escreva no topo o que precisa ser provado, para eu conferir se você chegou até lá.';
    pres.appendChild(el('p', 'mb-ht', esc(head)));
    pres.appendChild(el('p', 'note', 'Esta verificação cobre a estrutura, os motivos e os cálculos. Ela não entende desenhos. A "verificação inteligente" lê a demonstração inteira e confere a lógica.'));
    var bt = el('div', 'btns'), ab = el('button', 'btn btn-sm mb-ai', '🤖 Verificação inteligente da demonstração'); ab.type = 'button';
    ab.addEventListener('click', function () {
      aiBox(pres, ab, '/check-proof', { given: P.given, prove: P.prove, rows: res.rows.map(function (r) { return { claim: r.c, reason: reasonOf(r) }; }) }, function (j) {
        if (!j.rows && !j.summary) return false;
        paintProof(res, j.rows || []);
        var d = el('div', 'mb-aih');
        var localWarn = res.notes.some(function (n) { return n.mark === 'warn'; });
        if (j.ok && localWarn) d.appendChild(el('p', '', '🤖 A lógica da demonstração está boa. Mas algumas linhas da página ainda têm ponto de interrogação (por exemplo, um motivo que não corresponde à fórmula). Corrija-as, porque a prova de Bagrut também dá pontos pelos motivos.'));
        else d.appendChild(el('p', '', (j.ok ? '🤖 ✓ ' : '🤖 ') + esc(j.summary || '')));
        if (j.missing) d.appendChild(el('p', 'note', 'O que falta: ' + esc(j.missing)));
        pres.appendChild(d); return true;
      });
    });
    bt.appendChild(ab); pres.appendChild(bt);
    pres.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function localProofHint() {
    var res = localProof(), rows = res.rows, prove = P.prove || '', last = rows[rows.length - 1];
    if (!P.given.trim()) return { t: 'Primeiro escreva o dado e o que precisa ser provado. Você também pode tocar em um dos exemplos.' };
    if (!rows.length) return { t: 'Comece pelos dados: cada dado em sua linha, com o motivo "Dado". Depois pergunte: o que você pode concluir a partir deles?' };
    if (res.reached) return { t: 'Você chegou ao que precisava provar! 🎉 Toque em "Verificar demonstração" para confirmar que toda linha tem um motivo.' };
    var cong = rows.some(function (r) { return /^חפיפת/.test(reasonOf(r)); }), sim = rows.some(function (r) { return /^דמיון/.test(reasonOf(r)); });
    if (cong) return { t: 'Os triângulos são congruentes. Agora conclua o que você precisa: "Em triângulos congruentes, lados iguais opõem-se a ângulos iguais" (ou o contrário).', f: 'geo' };
    if (sim) return { t: 'Os triângulos são semelhantes. Agora escreva a razão entre os lados correspondentes e substitua o que você já sabe.', f: 'geo' };
    if (/sin|cos|[0-9]/.test(prove) && /[0-9]/.test(P.given)) return { t: 'Há números aqui: dois lados e o ângulo entre eles, ou três lados? Use a Lei dos Cossenos. Um lado e o ângulo oposto a ele? Use a Lei dos Senos. Escreva a lei como uma afirmação com os números.', f: 'tri' };
    if (/∥/.test(prove)) return { t: 'Para provar que retas são paralelas, procure ângulos alternos ou correspondentes iguais.', f: 'geo' };
    if (/∠|90|⊥/.test(prove)) return { t: 'Para provar que ângulos são iguais ou retos: triângulos congruentes, ângulos da base de um triângulo isósceles, retas paralelas ou ângulos inscritos em uma circunferência.', f: 'geo' };
    if (/[A-Z]{2}\s*=\s*[A-Z]{2}/.test(prove)) return { t: 'Para provar que dois segmentos são iguais, encontre dois triângulos que tenham esses segmentos como lados e prove que são congruentes (LAL, ALA ou LLL).', f: 'geo' };
    return { t: 'O que você pode concluir da última linha (' + (last && last.c || '') + ')? Procure um teorema que a conecte ao que precisa ser provado.', f: 'geo' };
  }
  function aiHintProof(box, btn) {
    var rows = P.rows.filter(function (r) { return (r.c || '').trim(); }).map(function (r) { return { claim: r.c, reason: reasonOf(r) }; });
    aiBox(box, btn, '/hint', { mode: 'proof', question: 'Dado: ' + P.given + '\nPara provar: ' + P.prove, rows: rows }, function (j) {
      if (!j.hint) return false;
      box.appendChild(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>')); return true;
    });
  }
  $('mb-phint').addEventListener('click', function () { used('proof_hint'); showHint(localProofHint(), pres, aiHintProof); });
  $('mb-pform').addEventListener('click', function () { openF(/sin|cos|[0-9]/.test(P.given + P.prove) ? 'tri' : 'geo'); });
  $('mb-pprint').addEventListener('click', function () { used('print'); window.print(); });
  $('mb-pnew').addEventListener('click', function () { P = { given: '', prove: '', rows: [{ c: '', r: '', o: '' }], draw: { i: [] } }; $('mb-given').value = ''; $('mb-prove').value = ''; prenderRows(); psave(); pres.hidden = true; dLoad(); });
  var EXP = {
    shok: ['No triângulo ABC, dado AB=AC. AD é a bissetriz do ângulo BAC, e o ponto D está no lado BC.', 'BD=DC'],
    kos: ['No triângulo ABC, dados: AB=8, AC=5, ∠A=60°.', 'BC=7'],
    makbilit: ['ABCD é um paralelogramo. As diagonais AC e BD se cruzam no ponto O.', 'AO=OC'],
    maagal: ['AB é um diâmetro de uma circunferência de centro O. O ponto C está na circunferência (diferente de A e B).', '∠ACB=90°']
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
    P = { given: EXP.kos[0], prove: EXP.kos[1], rows: [{ c: 'AB=8', r: 'Dados' }, { c: 'AC=5', r: 'Dados' }, { c: '∠A=60°', r: 'Dados' }, { c: 'BC^2=AB^2+AC^2-2*AB*AC*cos(∠A)', r: 'Lei dos cossenos' }, { c: 'BC^2=49', r: 'Cálculo' }, { c: 'BC=7', r: 'Cálculo' }] };
    $('mb-given').value = P.given; $('mb-prove').value = P.prove; used('demo');
  }
  // ---------- שיעורי בית מהמורה (השרת של "כיתה משחקת": kelim-kita) ----------
  var KAPI = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('kita-api'):null); if (o) return o; } catch (e) {} return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8796' : 'https://kelim-kita.gilad4049.workers.dev'; })();
  function kcall(path, body) {
    return fetch(KAPI + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { d._s = r.status; if (r.status === 404 && d.error === 'Não encontrado') d.error = 'A lição de casa no caderno chega em breve.'; return d; }); })
      .catch(function () { return { _s: 0, error: 'Sem conexão com a internet. O que você escreveu está salvo no seu celular e será enviado ao seu professor quando a conexão voltar.' }; });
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
    if (!/^\d{6}$/.test(code)) { e.hidden = false; e.textContent = 'O código da turma tem 6 dígitos, como o seu professor enviou.'; return; }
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
      $('mb-hwme').textContent = 'Meu apelido: ' + KME.nick;
      d.hw = d.hw.filter(function (h) { return h.ex && h.ex.length; }); // "הכנה לשיעור" (סרטון) נמצאת בפורטל הכיתה, לא במחברת
      $('mb-hwul').innerHTML = d.hw.length ? d.hw.map(function (h) {
        var mine = d.work.filter(function (w) { return w.hw === h.id; }), done = mine.filter(function (w) { return w.done; }).length;
        return '<li><button type="button" class="kh-hw" data-hw="' + h.id + '"><b>' + esc(h.title) + '</b><span>' + h.ex.length + ' exercícios · ' + (done === h.ex.length ? 'Todos resolvidos ✓' : done + ' ✓') + '</span></button></li>';
      }).join('') : '<li class="note">Ainda não há tarefas do seu professor. Quando houver, elas aparecerão aqui.</li>';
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
    $('mb-hwtitle').textContent = '📚 ' + h.title + ' · Exercício ' + (ex + 1) + ' de ' + h.ex.length + (fromPage ? ' · ' + h.ex[ex].q + ' (página ' + h.ex[ex].pg + ') – copie o exercício para a primeira linha' : '');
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
    box.innerHTML = ms.map(function (m) { return '<p class="mb-hwm ' + m.kind + '">' + (m.kind === 'answer' ? '🔓 Resposta do seu professor: ' : '💬 Professor' + (m.sid === '*' ? ' (para toda a turma)' : '') + ': ') + '<span dir="auto">' + esc(m.text) + '</span></p>'; }).join('');
    var fresh = ms.filter(function (m) { return !seenMsg[m.id]; });
    fresh.forEach(function (m) { seenMsg[m.id] = 1; });
    if (fresh.length && hwPoll) { flash(fresh[fresh.length - 1].kind === 'answer' ? '🔓 Seu professor liberou uma resposta' : '💬 Seu professor enviou uma dica'); setStuck(false); }
  }
  function setStuck(on) { if (!HW) return; HW.stuck = on; var b = $('mb-stuck'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '🙋 Seu professor sabe que estou travado (cancelar)' : '🙋 Estou travado, preciso de ajuda'; }
  $('mb-stuck').addEventListener('click', function () { setStuck(!HW.stuck); used('hw_stuck'); hwSave(true); });
  function hwState() {
    var ok = 0, w = 0, done = false;
    lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; if (r.mark === 'ok' && /🎉/.test(r.msg || '')) done = true; });
    return { ok: ok, warn: w, done: done };
  }
  function hwSave(now) {
    if (!HW || !KME) return;
    var loc = hwLocal(); loc[HW.id + ':' + HW.ex] = { rows: A.rows.slice(), t: Date.now() }; store('mb-hw-' + KME.code, JSON.stringify(loc));
    $('mb-hwsaved').textContent = '✓ Salvo no seu celular';
    clearTimeout(hwSaveT); hwSaveT = setTimeout(hwFlush, now ? 50 : 2500);
  }
  function hwFlush() {
    clearTimeout(hwSaveT); if (!HW || !KME) return;
    var s = hwState(), cur = HW;
    kcall('/c/' + KME.code + '/hwsave', { sid: KME.sid, token: KME.token, hw: cur.id, ex: cur.ex, rows: A.rows, ok: s.ok, warn: s.warn, done: s.done, stuck: cur.stuck }).then(function (d) {
      if (!d.ok) { $('mb-hwsaved').textContent = d.error; return; }
      $('mb-hwsaved').textContent = '✓ Seu professor pode ver o seu trabalho';
      if (d.pts) flash('⭐ +' + d.pts + ' pontos para a turma! Muito bem');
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
      if (sharedTab) { shared = true; $('mb-shared').hidden = false; if (so.n) $('mb-shared-t').textContent = 'Enviado para você: "⁨' + String(so.n).slice(0, 80) + '⁩". Você está vendo a solução como foi escrita, com cada linha verificada. As alterações feitas aqui não são salvas.'; used('shared_open'); }
    }
  } catch (e) { flash('O link não abriu. Ele pode ter sido cortado ao ser copiado.'); }
  $('mb-keep').addEventListener('click', function () {
    shared = false;
    if (sharedTab === 'p') { store('mb-prf', JSON.stringify(P)); } else { var me = load('mb-alg', null); if (me) { A2 = A; A = me; archive(); A = A2; } store('mb-alg', JSON.stringify(A)); }
    $('mb-shared').hidden = true; history.replaceState(null, '', location.pathname); flash('✓ Salvo no seu caderno'); used('shared_keep');
  });
  var A2 = null;
  function shareLink(proof) {
    var o = proof ? { t: 'p', g: P.given, v: P.prove, rows: P.rows.filter(function (r) { return (r.c || '').trim() || r.r; }).map(function (r) { return [r.c, r.r, r.o || '']; }), dr: shareDraw() }
      : { t: 'a', d: A.deg ? 1 : 0, rows: A.rows.filter(function (r, i) { return r.trim() || i === 0; }), q: A.ask || undefined };
    if (!(o.rows.length && (proof ? o.rows.length : o.rows[0].trim()))) { flash(proof ? 'Ainda não há linhas na demonstração.' : 'Ainda não há exercício no caderno.'); return; }
    var name = proof ? (P.prove ? 'Demonstração: ' + P.prove : 'Prova') : 'Exercício: ' + A.rows[0];
    o.n = name.slice(0, 80);
    var url = location.origin + '/limudim/machberet/#s=' + enc(o);
    var marks = proof ? '' : (function () { var ok = 0, w = 0; lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; }); return ' (' + ok + ' ✓' + (w ? ', ' + w + ' ?' : '') + ')'; })();
    var text = 'Minha solução no caderno' + marks + ' – ' + name + '\n' + url;
    used(proof ? 'share_proof' : 'share');
    if (navigator.share && window.matchMedia && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: 'O caderno', text: 'Minha solução no caderno' + marks + ' – ' + name, url: url }).catch(function () {}); return; }
    var done = function () { flash('✓ Link copiado. Cole no WhatsApp ou em um e-mail para o seu professor.'); };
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
