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
    alg: ['Алгебра', [
      ['Формула корней', 'ax^2+bx+c=0 \\;\\Rightarrow\\; x_{1,2}=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}'],
      ['Теорема Виета', 'x_1+x_2=-\\frac{b}{a}\\qquad x_1\\cdot x_2=\\frac{c}{a}'],
      ['Сокращённое умножение', '(a\\pm b)^2=a^2\\pm 2ab+b^2'],
      ['Разность квадратов', 'a^2-b^2=(a-b)(a+b)'],
      ['Куб суммы и разности', '(a\\pm b)^3=a^3\\pm 3a^2b+3ab^2\\pm b^3'],
      ['Сумма и разность кубов', 'a^3\\pm b^3=(a\\pm b)(a^2\\mp ab+b^2)'],
      ['Модуль числа', '|x|<a \\iff -a<x<a\\qquad |x|>a \\iff x>a \\text{ или } x<-a'],
      ['Уравнение с корнем', '\\sqrt{A}=B \\;\\Rightarrow\\; A=B^2,\\; B\\ge 0 \\;(\\text{проверяем подстановкой})']
    ]],
    log: ['Степени и логарифмы', [
      ['Умножение и деление степеней', 'a^m\\cdot a^n=a^{m+n}\\qquad \\frac{a^m}{a^n}=a^{m-n}'],
      ['Степень степени', '(a^m)^n=a^{mn}\\qquad (ab)^n=a^nb^n'],
      ['Отрицательная степень и дробь', 'a^{-n}=\\frac{1}{a^n}\\qquad a^{\\frac{m}{n}}=\\sqrt[n]{a^m}'],
      ['Определение логарифма', '\\log_a b=c \\iff a^c=b\\qquad (a>0,\\;a\\ne1,\\;b>0)'],
      ['Умножение и деление', '\\log_a(xy)=\\log_a x+\\log_a y\\qquad \\log_a\\frac{x}{y}=\\log_a x-\\log_a y'],
      ['Степень', '\\log_a x^n=n\\log_a x'],
      ['Переход к другому основанию', '\\log_a b=\\frac{\\log b}{\\log a}=\\frac{\\ln b}{\\ln a}'],
      ['e и ln', '\\ln e=1\\qquad e^{\\ln x}=x\\qquad \\ln e^{x}=x']
    ]],
    trig: ['Тригонометрия', [
      ['В прямоугольном треугольнике', '\\sin\\alpha=\\frac{\\text{противол. катет}}{\\text{гипотенуза}}\\quad \\cos\\alpha=\\frac{\\text{прилеж. катет}}{\\text{гипотенуза}}\\quad \\tan\\alpha=\\frac{\\text{противол.}}{\\text{прилеж.}}'],
      ['Основное тождество', '\\sin^2\\alpha+\\cos^2\\alpha=1\\qquad \\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}'],
      ['Формулы приведения', '\\sin(180^\\circ-\\alpha)=\\sin\\alpha\\qquad \\cos(180^\\circ-\\alpha)=-\\cos\\alpha'],
      ['Дополнение угла до 90°', '\\sin(90^\\circ-\\alpha)=\\cos\\alpha'],
      ['Сумма и разность углов', '\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta'],
      ['', '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta'],
      ['Двойной угол', '\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha'],
      ['', '\\cos 2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1'],
      ['Общее решение – синус', '\\sin x=\\sin\\alpha \\Rightarrow x=\\alpha+360^\\circ k \\;\\text{ или }\\; x=180^\\circ-\\alpha+360^\\circ k'],
      ['Общее решение – косинус', '\\cos x=\\cos\\alpha \\Rightarrow x=\\pm\\alpha+360^\\circ k'],
      ['Общее решение – тангенс', '\\tan x=\\tan\\alpha \\Rightarrow x=\\alpha+180^\\circ k'],
      ['В радианах', '180^\\circ=\\pi\\qquad 360^\\circ k=2\\pi k']
    ]],
    tri: ['Треугольник: синусы и косинусы', [
      ['Теорема синусов', '\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}=2R'],
      ['Теорема косинусов', 'c^2=a^2+b^2-2ab\\cos\\gamma'],
      ['Площадь треугольника', 'S=\\frac{1}{2}ab\\sin\\gamma=\\frac{a\\cdot h_a}{2}'],
      ['Пифагор', 'a^2+b^2=c^2\\quad(\\text{c – гипотенуза})'],
      ['Когда какая теорема?', null, 'Две стороны и угол между ними или три стороны: теорема косинусов. Сторона и противолежащий ей угол (и ещё одно данное): теорема синусов. R – радиус описанной окружности.']
    ]],
    deriv: ['Производные', [
      ['Степень', '(x^n)\'=nx^{n-1}\\qquad (c)\'=0'],
      ['Корень и дробь', '(\\sqrt{x})\'=\\frac{1}{2\\sqrt{x}}\\qquad \\left(\\frac{1}{x}\\right)\'=-\\frac{1}{x^2}'],
      ['Показательная функция и логарифм', '(e^x)\'=e^x\\qquad (a^x)\'=a^x\\ln a\\qquad (\\ln x)\'=\\frac{1}{x}'],
      ['Тригонометрические', '(\\sin x)\'=\\cos x\\qquad (\\cos x)\'=-\\sin x\\qquad (\\tan x)\'=\\frac{1}{\\cos^2x}'],
      ['Произведение', '(u\\cdot v)\'=u\'v+uv\''],
      ['Частное', '\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^2}'],
      ['Цепное правило (сложная функция)', '\\big(f(g(x))\\big)\'=f\'(g(x))\\cdot g\'(x)'],
      ['Уравнение касательной', 'y-y_1=m(x-x_1)\\qquad m=f\'(x_1)'],
      ['Исследование функции', null, 'Точки, подозрительные на экстремум: f\'(x)=0. Возрастание при f\'(x)>0, убывание при f\'(x)<0. Перегиб: f\'\'(x)=0 и смена знака.']
    ]],
    integ: ['Интегралы', [
      ['Степень', '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)'],
      ['1/x и e', '\\int\\frac{1}{x}\\,dx=\\ln|x|+C\\qquad \\int e^x\\,dx=e^x+C'],
      ['Тригонометрические', '\\int\\sin x\\,dx=-\\cos x+C\\qquad \\int\\cos x\\,dx=\\sin x+C'],
      ['Линейная функция внутри', '\\int f(ax+b)\\,dx=\\frac{1}{a}F(ax+b)+C'],
      ['Определённый интеграл', '\\int_a^b f(x)\\,dx=F(b)-F(a)'],
      ['Площадь между двумя графиками', 'S=\\int_a^b\\big(f(x)-g(x)\\big)\\,dx\\quad(f\\ \\text{выше}\\ g)'],
      ['Объём тела вращения', 'V=\\pi\\int_a^b f^2(x)\\,dx']
    ]],
    seq: ['Прогрессии', [
      ['Арифметическая – член', 'a_n=a_1+(n-1)d'],
      ['Арифметическая – сумма', 'S_n=\\frac{n(a_1+a_n)}{2}=\\frac{n\\big(2a_1+(n-1)d\\big)}{2}'],
      ['Геометрическая – член', 'a_n=a_1\\cdot q^{n-1}'],
      ['Геометрическая – сумма', 'S_n=\\frac{a_1(q^n-1)}{q-1}'],
      ['Бесконечно убывающая геометрическая', 'S=\\frac{a_1}{1-q}\\quad(|q|<1)'],
      ['Сложные проценты', 'M_n=M_0\\cdot\\left(1+\\frac{p}{100}\\right)^n']
    ]],
    anal: ['Аналитическая геометрия', [
      ['Расстояние между точками', 'd=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'],
      ['Середина отрезка', 'M=\\left(\\frac{x_1+x_2}{2},\\;\\frac{y_1+y_2}{2}\\right)'],
      ['Угловой коэффициент', 'm=\\frac{y_2-y_1}{x_2-x_1}\\qquad m_1=m_2 \\;(\\parallel)\\qquad m_1\\cdot m_2=-1\\;(\\perp)'],
      ['Прямая', 'y-y_1=m(x-x_1)'],
      ['Окружность', '(x-a)^2+(y-b)^2=R^2']
    ]],
    prob: ['Вероятность', [
      ['Условная вероятность', 'P(A|B)=\\frac{P(A\\cap B)}{P(B)}'],
      ['Объединение', 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'],
      ['Бернулли (биномиальное)', 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'],
      ['Независимые события', 'P(A\\cap B)=P(A)\\cdot P(B)']
    ]],
    geo: ['Теоремы геометрии', null] // נבנה מרשימת הנימוקים
  };
  var REASONS = [
    ['Основное', ['Дано', 'Определение', 'Предыдущие строки (транзитивность)', 'Сложение или вычитание равенств', 'Вычисление', 'Общая сторона', 'Общий угол']],
    ['Углы и параллельные прямые', ['Вертикальные углы равны', 'Смежные углы в сумме дают 180°', 'Накрест лежащие углы при параллельных прямых равны', 'Соответственные углы при параллельных прямых равны', 'Односторонние углы при параллельных прямых в сумме дают 180°', 'Если накрест лежащие (или соответственные) углы равны, прямые параллельны']],
    ['Треугольники', ['Сумма углов треугольника равна 180°', 'Внешний угол треугольника равен сумме двух внутренних углов, не смежных с ним', 'В равнобедренном треугольнике углы при основании равны', 'Против равных сторон лежат равные углы (и наоборот)', 'В равнобедренном треугольнике биссектриса угла при вершине является также медианой и высотой', 'Против большей стороны лежит больший угол', 'Средняя линия треугольника параллельна третьей стороне и равна её половине', 'Теорема Пифагора', 'В прямоугольном треугольнике медиана к гипотенузе равна половине гипотенузы', 'В прямоугольном треугольнике катет против угла 30° равен половине гипотенузы', 'Биссектриса треугольника делит противоположную сторону в отношении прилежащих сторон']],
    ['Равенство и подобие', ['Равенство треугольников по двум сторонам и углу между ними', 'Равенство треугольников по стороне и двум прилежащим углам', 'Равенство треугольников по трём сторонам', 'Равенство треугольников по двум сторонам и углу против большей из них', 'В равных треугольниках против равных углов лежат равные стороны', 'В равных треугольниках против равных сторон лежат равные углы', 'Подобие треугольников по двум углам', 'Подобие треугольников по двум сторонам и углу между ними', 'Подобие треугольников по трём сторонам', 'В подобных треугольниках отношение соответственных сторон равно коэффициенту подобия', 'Теорема Фалеса (параллельные прямые отсекают пропорциональные отрезки)']],
    ['Четырёхугольники', ['В параллелограмме противоположные стороны равны', 'В параллелограмме противоположные углы равны', 'В параллелограмме диагонали делятся точкой пересечения пополам', 'Четырёхугольник, у которого пара противоположных сторон равна и параллельна, – параллелограмм', 'В прямоугольнике диагонали равны', 'В ромбе диагонали взаимно перпендикулярны и делят углы пополам', 'В равнобедренной трапеции углы при основании равны', 'Средняя линия трапеции параллельна основаниям и равна их полусумме']],
    ['Окружность', ['Радиусы окружности равны', 'Вписанные углы, опирающиеся на одну дугу, равны', 'Центральный угол вдвое больше вписанного, опирающегося на ту же дугу', 'Вписанный угол, опирающийся на диаметр, прямой (90°)', 'Касательная к окружности перпендикулярна радиусу в точке касания', 'Две касательные к окружности, проведённые из одной точки, равны', 'Во вписанном четырёхугольнике сумма противоположных углов равна 180°', 'Перпендикуляр из центра к хорде делит хорду пополам', 'Равные хорды равноудалены от центра', 'Угол между касательной и хордой равен вписанному углу, опирающемуся на эту хорду с другой стороны']],
    ['Тригонометрия', ['Теорема синусов', 'Теорема косинусов', 'Площадь треугольника: половина произведения двух сторон на синус угла между ними', 'Определение синуса, косинуса или тангенса в прямоугольном треугольнике', 'Тождество: sin²α+cos²α=1', 'Тождество: tanα=sinα/cosα', 'sin(180°−α)=sinα', 'cos(180°−α)=−cosα', 'Синус или косинус суммы углов', 'Двойной угол']]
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
    ['·', '*'], ['или', ' или '], ['◀', '{l}', 'o'], ['▶', '{r}', 'o'], ['↵', '{enter}', 'eq'], ['🎤', '{mic}', 'o'],
    ['<', '<'], ['>', '>'], ['≠', '≠'], [';', ' ; '], ['±', '±'], ['и', ' и ']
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
      b.setAttribute('aria-label', k[1] === '{bs}' ? 'Удалить' : k[1] === '{enter}' ? 'Новая строка' : k[1] === '{mic}' ? 'Сказать вслух' : k[1] === '{l}' ? 'Влево' : k[1] === '{r}' ? 'Вправо' : k[0]);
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
    var pre = '', m = t.match(/^(?:производная\s+)?(?:эф|ф|f)\s*(штрих)?\s*(?:от\s*)?(?:икс|x|х)\s*(?:равно|равняется|=)\s*/i);
    if (m) { pre = m[1] || /^производная/i.test(m[0]) ? "f'(x)=" : 'f(x)='; t = t.slice(m[0].length); }
    try {
      var parts = t.split(/\s+(?:или|либо)\s+/i);
      return pre + parts.map(function (p) { return M.ruToExpr(p).replace(/\s+/g, ' ').replace(/\s*\^\s*/g, '^').replace(/ \( /g, '(').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ;/g, ';'); }).join(' или ');
    } catch (e) { return null; }
  }
  function micFor(btn, inp, onDone) {
    if (!SR) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      if (rec) { try { rec.stop(); } catch (_) {} if (recBtn === btn) return; }
      rec = new SR(); rec.lang = 'ru-RU'; rec.interimResults = false; rec.continuous = false; recBtn = btn;
      btn.classList.add('on'); btn.textContent = '⏹';
      rec.onresult = function (e) {
        var t = e.results[0][0].transcript, line = onDone.conv ? speechToLine(t) : t;
        if (line == null) { inp.value = t; onDone(t, true); } else { inp.value = line; onDone(line, false); }
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onend = function () { btn.classList.remove('on'); btn.textContent = '🎤'; rec = null; recBtn = null; };
      rec.onerror = function (e) { if (e.error === 'not-allowed') flash('Нужно разрешить браузеру доступ к микрофону.'); };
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
    li.innerHTML = '<span class="mb-n">' + (i === 0 ? 'Пример' : i) + '</span>' +
      '<div class="mb-cell"><input class="mb-in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" inputmode="' + (kbOnly ? 'none' : 'text') + '">' +
      '<div class="mb-prev" dir="ltr"></div><p class="mb-msg"></p><div class="mb-chip"></div></div>' +
      '<span class="mb-mk" aria-live="polite"></span>' +
      '<span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Продиктовать строку">🎤</button><button type="button" class="mb-del" aria-label="Удалить строку">✕</button></span>';
    var inp = li.querySelector('.mb-in');
    inp.value = v;
    if (i === 0 && HW) { inp.readOnly = true; inp.title = 'Пример от учителя'; }
    inp.placeholder = i === 0 ? 'Пример, например: 2(x+3)=x+10' : i === 1 ? 'Первый шаг, например: 2x+6=x+10' : 'Следующий шаг';
    inp.setAttribute('aria-label', i === 0 ? 'Пример' : 'Шаг ' + i);
    var done = function (line, failed) { if (failed) flash('Понял не всё. Можно исправить текстом.'); };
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
        else if (I.kind === 'text') { pv.setAttribute('dir', 'auto'); pv.textContent = I.text; pv.className = 'mb-prev mb-txt'; }
        else { pv.textContent = ''; pv.className = 'mb-prev'; }
      }
      li.classList.toggle('ok', r.mark === 'ok'); li.classList.toggle('warn', r.mark === 'warn'); li.classList.toggle('bad', r.mark === 'bad');
      mk.textContent = r.mark === 'ok' ? '✓' : r.mark === 'warn' ? '?' : '';
      mk.setAttribute('aria-label', r.mark === 'ok' ? 'Верно' : r.mark === 'warn' ? 'Стоит проверить здесь' : '');
      msg.textContent = r.mark === 'bad' ? (I.kind === 'bad' && li.querySelector('.mb-in') !== document.activeElement ? 'Не удалось прочитать: ' + r.msg : '') : (r.msg || '');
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
    c.innerHTML = '<button type="button" class="mb-chipb no-print">📐 Формулы, которые могут помочь: ' + esc(F[tab][0]) + '</button>';
    c.firstChild.addEventListener('mousedown', function (e) { e.preventDefault(); });
    c.firstChild.addEventListener('click', function () { openF(tab); used('formula_chip'); });
  }

  function showSupport() { var s = $('mb-support'); if (s.hidden && !shared) { s.hidden = false; used('support_shown'); } }
  $('mb-support').addEventListener('click', function (e) { if (e.target.closest('[data-support]')) used('support_click'); });
  function save() {
    if (shared) return;
    if (HW) { hwSave(); return; }
    clearTimeout(saveT);
    saveT = setTimeout(function () { store('mb-alg', JSON.stringify(A)); $('mb-saved').textContent = '✓ Сохранено в телефоне'; }, 400);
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
      b.type = 'button'; b.textContent = (o.rows[0] || '(без примера)') + ' · ' + d.toLocaleDateString('ru-RU') + ' · ' + o.rows.filter(function (r) { return r.trim(); }).length + ' строк';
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
    if (lastI < 0) return { t: 'Напиши пример в первой строке. Можно также нажать на один из образцов выше или сфотографировать пример со страницы.', end: true };
    for (var w = 1; w < res.length; w++) if (res[w].mark === 'warn' && !/посторонн|פתרון זר/i.test(res[w].msg)) {
      return { t: 'В строке ' + w + ' стоит знак вопроса: что-то изменилось при переходе от предыдущей строки. Какое действие там сделано?', t2: 'Попробуй подставить маленькое число (например x=1) в строку ' + w + ' и в строку перед ней и посмотри, где всё расходится. Частые ошибки: не поменялся знак при переносе в другую часть, умножены не все слагаемые в скобках или разделена только часть одной стороны.', fix: w };
    }
    var r = res[lastI], I = r.info, tp = M.topics(I);
    if (I.kind === 'bad') return { t: 'Тетрадь не смогла прочитать ' + (lastI ? 'строку ' + lastI : 'строку с примером') + ' (' + r.msg + '). Проверь, что все скобки закрыты и что между числом и скобками есть умножение, например 2*(x+1) или 2(x+1).', end: true };
    if (I.kind === 'sol' && r.mark === 'ok' && /🎉/.test(r.msg || '')) return { t: 'Готово! 🎉 Последняя проверка, как на багруте: подставь решение в исходный пример и убедись, что обе части равны.', end: true };
    if (I.kind === 'text') return { t: 'Строка словами отлично подходит для объяснения. А следующий шаг напиши формулой, чтобы тетрадь могла его проверить.', end: true };
    if (I.kind === 'ineq') {
      var quadI = I.groups && I.groups.length === 1 && I.groups[0].length === 1 && (function (a) { var g = M.eqFn(a.L, a.R), nm = M.namesOf(g); return nm.length === 1 && M.polyDeg(g, nm[0]) === 2; })(I.groups[0][0]);
      if (quadI) return { t: 'Квадратное неравенство. Где выражение обращается в ноль?', t2: 'Напиши вспомогательное уравнение: замени знак на = и реши. Затем нарисуй параболу (или таблицу знаков) и проверь, на каком промежутке выражение положительно, а на каком отрицательно.', f: 'alg' };
      return { t: 'Неравенство решают как уравнение: те же самые шаги.', t2: 'Только помни: при умножении или делении на отрицательное число знак переворачивается (< меняется на >). В конце запиши ответ, например x<3 или -1<x≤4.' };
    }
    if (I.kind === 'sys') return { t: 'Система двух уравнений. Как избавиться от одного из неизвестных?', t2: 'Есть два способа: выразить неизвестное из одного уравнения (например y=…) и подставить в другое или сложить/вычесть уравнения так, чтобы одно неизвестное исчезло. Затем подставь обратно и найди второе неизвестное.' };
    if (I.kind === 'def') return { t: 'Хочешь исследовать функцию? Что делают сначала?', t2: 'Начни с области определения, а потом найди производную: напиши в следующей строке f\'(x)= и затем производную. Дифференцируй каждое слагаемое отдельно: (xⁿ)′=n·xⁿ⁻¹.', f: 'deriv' };
    if (I.kind === 'deriv') return { t: 'Производная найдена. Что с ней сделать, чтобы найти точки экстремума?', t2: 'Приравняй её к 0: напиши в следующей строке производную и после неё =0, а затем реши.', f: 'deriv' };
    if (I.kind === 'expr' || I.kind === 'chain') {
      if (tp.frac) return { t: 'Здесь есть дроби. Что нужно, чтобы их сложить?', t2: 'Приведи к общему знаменателю: умножь каждую дробь на то, чего не хватает в её знаменателе.', f: 'alg' };
      if (tp.trig) return { t: 'Найди тригонометрическое тождество, подходящее к выражению.', t2: 'В выражении с sin и cos стоит поискать: sin²x+cos²x=1 или двойной угол.', f: 'trig' };
      return { t: 'Можно раскрыть скобки или привести подобные?', t2: 'Раскрой скобки (при необходимости по формулам сокращённого умножения) и приведи подобные. Начни следующую строку с = и напиши после него новое выражение.', f: 'alg' };
    }
    if (I.kind === 'eq' || I.kind === 'sol') {
      var g = I.kind === 'eq' ? M.eqFn(I.L, I.R) : null, names = g ? M.namesOf(g) : [];
      if (names.length > 1) return { t: 'Здесь больше одного неизвестного. Какое из них проще всего выразить?', t2: 'Вырази одно неизвестное (например y) в одной части и подставь его в другое уравнение.' };
      var v = names[0] || 'x';
      if (tp.trig) return { t: 'Что должно остаться одно в одной части?', t2: 'Оставь sin (или cos) отдельно в одной части: sin(x)=число. Затем используй общее решение и не забудь про второе решение (180° минус угол).', f: 'trig' };
      if (tp.log) return { t: 'Как избавиться от логарифма?', t2: 'Логарифм превращают в степень: log_a(b)=c – это то же самое, что a^c=b. И прежде всего: то, что внутри логарифма, должно быть положительным.', f: 'log' };
      if (tp.exp) return { t: 'Неизвестное ' + v + ' стоит в показателе степени. Как его оттуда достать?', t2: 'Приведи обе части к одному основанию или возьми ln от обеих частей.', f: 'log' };
      if (tp.root) return { t: 'Как избавиться от корня?', t2: 'Оставь корень отдельно в одной части, затем возведи обе части в квадрат. В конце обязательно проверь подстановкой, потому что возведение в квадрат может добавить посторонний корень.', f: 'alg' };
      if (tp.frac) return { t: 'Здесь ' + v + ' в знаменателе. Как избавиться от дроби?', t2: 'Умножь обе части на общий знаменатель. Но сначала запиши, когда знаменатель равен нулю, потому что это значение не может быть решением.', f: 'alg' };
      var d = g ? M.polyDeg(g, v) : -1, hasParen = g && (M.has(I.L, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }) || M.has(I.R, function (n) { return n.t === '*' && (n.b.t === '()' || n.a.t === '()'); }));
      var lv = g ? M.namesOf(I.L).length : 0, rv = g ? M.namesOf(I.R).length : 0;
      if (hasParen && d === 1) return { t: 'Какой первый шаг, когда есть скобки?', t2: 'Раскрой скобки: умножь то, что снаружи, на каждое слагаемое внутри. Следи за знаками.' };
      if (d === 1) {
        if (lv && rv) return { t: 'Где должны оказаться все слагаемые с ' + v + '?', t2: 'Переносим все слагаемые с ' + v + ' в одну часть, а числа – в другую. У того, что переходит в другую часть, знак меняется на противоположный.' };
        return { t: 'Почти готово! Остался один шаг.', t2: 'Раздели обе части на коэффициент при ' + v + ' (число, которое стоит рядом).' };
      }
      if (d === 2) {
        var R0 = I.R.t === 'n' && I.R.v === 0, L0 = I.L.t === 'n' && I.L.v === 0;
        if (!R0 && !L0) return { t: 'Это квадратное уравнение. Что сначала делают в таком уравнении?', t2: 'Перенеси всё в одну часть, чтобы в другой остался 0. Расположи слагаемые от старшей степени к младшей.', f: 'alg' };
        if (I.L.t === '*' || I.L.t === '^') return { t: 'Произведение равно 0. Что это говорит о множителях?', t2: 'Произведение равно 0, когда один из множителей равен 0. Приравняй каждую скобку к 0 и запиши решения через «или».', f: 'alg' };
        var z = {}; z[v] = 0; var c0 = NaN; try { z.$deg = false; c0 = M.ev(g, z); } catch (_) {}
        if (Math.abs(c0) < 1e-12) return { t: 'Обрати внимание: здесь нет свободного члена. Что общего у всех слагаемых?', t2: 'Вынеси ' + v + ' как общий множитель: ' + v + '(…)=0. А произведение равно 0, когда один из множителей равен 0.', f: 'alg' };
        return { t: 'Квадратное уравнение, у которого одна часть равна 0. Какой способ решения подойдёт?', t2: 'Определи a, b и c и подставь в формулу корней. Можно также попробовать разложить на множители: два числа, произведение которых равно c, а сумма – b (когда a=1).', f: 'alg' };
      }
      if (d >= 3) return { t: 'Уравнение степени ' + d + '. Можно ли вынести что-то общее?', t2: 'Попробуй вынести общий множитель или угадать маленькое целое решение (1, −1, 2) и подставить. Биквадратное уравнение (x⁴ и x²): замена t=x².' };
    }
    return { t: 'Какой следующий маленький шаг можно сделать?', t2: 'Раскрыть скобки, перенести в другую часть или подставить. Напиши это в новой строке, и тетрадь проверит.' };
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
      if (s && s.fix) { box.insertBefore(el('p', 'mb-ht', '👀 Сначала исправь строку ' + s.fix + ' (со знаком вопроса). После исправления можно снова попросить следующий шаг.'), bt); return; }
      if (s && s.done) { box.insertBefore(el('p', 'mb-ht', s.simp ? '👀 Выражение уже упрощено до конца. Молодец!' : '👀 Больше шагов нет: ты дошёл до конца. 🎉'), bt); return; }
      if (s && s.line) { showStep(s.line, s.why, !!s.text); return; }
      // אין צעד מקומי – העזרה החכמה כותבת את השורה הבאה
      var wait = el('p', 'mb-ht', '⏳ Ищу следующий шаг…'); box.insertBefore(wait, bt);
      var lines = [], marks = [];
      A.rows.forEach(function (r, i) { if (r.trim()) { lines.push(r); marks.push((lastRes[i] && lastRes[i].mark) || ''); } });
      post('/hint', { mode: 'alg', level: 'next', question: lines[0] + (A.ask ? '  (' + A.ask + ')' : ''), lines: lines.slice(1), marks: marks.slice(1) }).then(function (x) {
        wait.remove(); var j = x.j || {};
        if (x.s !== 200 || j.error) { box.insertBefore(el('p', 'mb-aierr', esc(aiErr(x))), bt); return; }
        if (j.step) showStep(j.step, j.hint, false, true);
        else if (j.hint) box.insertBefore(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>'), bt);
      }).catch(function () { wait.remove(); box.insertBefore(el('p', 'mb-aierr', 'Нет соединения с интернетом. Проверка каждой строки работает и без него.'), bt); });
    }
    function showStep(line, why, isText, ai) {
      var d = el('div', 'mb-next');
      d.appendChild(el('p', 'mb-ht', (ai ? '🤖 ' : '👀 ') + 'Следующий шаг' + (why ? ': ' + esc(why) : ':')));
      var m = el('div', 'mb-fm');
      if (isText) { m.textContent = line; }
      else { m.setAttribute('dir', 'ltr'); var RI = M.readLine(line, { deg: A.deg }); if (RI.tex) tex(m, RI.tex, true); else m.textContent = line; }
      d.appendChild(m);
      if (!isText) {
        var ins = el('button', 'btn btn-sm', '✏️ Записать это в следующую строку'); ins.type = 'button';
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
    var mb = hintBtn(bt, 'mb-more', '💡 Ещё подсказка', function () {
      used('hint2'); mb.remove(); addF();
      box.insertBefore(el('p', 'mb-ht', '💡💡 ' + esc(h.t2 || h.t)), bt);
      nb = hintBtn(bt, 'mb-nextb', '👀 Покажи мне следующий шаг', step3);
      ab = hintBtn(bt, 'mb-ai', '🤖 Умная подсказка', function () { aiHintAlg(box, ab); });
    });
    if (!h.t2) mb.click();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function showHint(h, box, aiFn) {
    box.hidden = false; box.innerHTML = '';
    box.appendChild(el('p', 'mb-ht', '💡 ' + esc(h.t)));
    var bt = el('div', 'btns');
    if (h.f) { var fb = el('button', 'btn btn-sm', '📐 ' + esc(F[h.f][0])); fb.type = 'button'; fb.addEventListener('click', function () { openF(h.f); }); bt.appendChild(fb); }
    if (aiFn) { var ab = el('button', 'btn btn-sm mb-ai', '🤖 Умная подсказка'); ab.type = 'button'; ab.addEventListener('click', function () { aiFn(box, ab); }); bt.appendChild(ab); }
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
    if (x.s === 429 || j.error === 'quota') return 'Дневной лимит умной помощи исчерпан. Завтра снова можно. Обычная подсказка и проверка каждой строки работают всегда.';
    if (j.name && !j.error) return 'Умная помощь пока не включена. Обычная подсказка и проверка каждой строки работают всегда.';
    return j.busy ? 'Умная помощь сейчас перегружена. Можно попробовать снова через несколько минут.' : 'Умная помощь сейчас недоступна. Можно попробовать снова чуть позже.';
  }
  function aiBox(box, btn, path, body, render) {
    btn.disabled = true; btn.textContent = '⏳ Думаю…';
    used('ai_' + path.slice(1));
    post(path, body).then(function (x) {
      btn.remove();
      var j = x.j || {};
      if (x.s !== 200 || j.error || !render(j)) { box.appendChild(el('p', 'mb-aierr', esc(aiErr(x)))); }
    }).catch(function () { btn.disabled = false; btn.textContent = '🤖 Попробовать снова'; box.appendChild(el('p', 'mb-aierr', 'Нет соединения с интернетом. Проверка каждой строки работает и без него.')); });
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
    img.onerror = function () { URL.revokeObjectURL(url); flash('Не удалось открыть изображение. Можно попробовать другое фото.'); };
    img.src = url;
  }
  function sendPhoto(dataUrl) {
    hintEl.hidden = false; hintEl.innerHTML = '';
    var top = el('div', 'mb-camp'), im = el('img'); im.src = dataUrl; im.alt = 'Фото'; top.appendChild(im);
    var st = el('p', 'mb-ht', '⏳ Читаю пример с фото…'); top.appendChild(st); hintEl.appendChild(top);
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    camB.disabled = true; used('photo');
    post('/read', { image: { mime: 'image/jpeg', data: dataUrl.split(',')[1] } }).then(function (x) {
      camB.disabled = false;
      var j = x.j || {};
      if (x.s === 429 || j.error === 'quota') { st.textContent = 'Дневной лимит фотографий исчерпан. Завтра снова можно, а пока набери пример в первой строке.'; return; }
      if (x.s !== 200 || j.error) { st.textContent = j.busy ? 'Чтение с фото сейчас перегружено. Можно попробовать снова через несколько минут или набрать пример.' : 'Сейчас не удалось прочитать фото. Можно попробовать снова или набрать пример.'; return; }
      var its = j.items || [];
      if (!j.readable || !its.length) { st.textContent = (j.why ? j.why + ' ' : '') + 'На фото не найден пример. Сфотографируй вблизи, прямо над листом и при хорошем свете. Можно также набрать вручную.'; return; }
      if (its.length === 1) { useRead(its[0]); return; }
      st.textContent = 'Найдено примеров: ' + its.length + '. Какой решаем?';
      var list = el('div', 'mb-pick');
      its.forEach(function (it) {
        var b = el('button', ''); b.type = 'button';
        b.innerHTML = (it.label ? '<small>' + esc(it.label) + '.</small>' : '') + '<bdi dir="ltr">' + esc(it.line) + '</bdi>' + (it.ask ? '<small>' + esc(it.ask) + '</small>' : '');
        var RI = M.readLine(it.line, { deg: A.deg }); if (RI.tex) tex(b.querySelector('bdi'), RI.tex);
        b.addEventListener('click', function () { useRead(it); });
        list.appendChild(b);
      });
      hintEl.appendChild(list);
    }).catch(function () { camB.disabled = false; st.textContent = 'Нет соединения с интернетом. Можно набрать пример, а проверка каждой строки работает и без интернета.'; });
  }
  function useRead(it) {
    archive(); A.rows = [it.line, '']; A.ask = it.ask || ''; renderRows(1); save(); used('photo_used');
    var bad = M.readLine(it.line, { deg: A.deg }).kind === 'bad';
    hintEl.hidden = false; hintEl.innerHTML = '';
    hintEl.appendChild(el('p', 'mb-ht', esc(bad ? '📷 Пример скопирован, но что-то в нём прочиталось плохо. Исправь строку с примером по странице.' : '📷 ✓ Пример скопирован с фото' + (it.ask ? ' (' + it.ask + ')' : '') + '. Проверь, что всё как на странице, и начинай решать в следующей строке.')));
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
    hintEl.hidden = false; hintEl.innerHTML = '<p class="mb-ht">⏳ Загружаю банк примеров…</p>';
    hintEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    loadMx().then(function (MX) {
      var qs = MX.QN.filter(function (q) { return bagTopics(MX, q[0]).length; });
      var cur = store('mb-bq') || '*';
      hintEl.innerHTML = '';
      hintEl.appendChild(el('p', 'mb-ht', '🎓 Пример из багрута: выбери шеэлон и тему, и пример появится в первой строке.'));
      var row = el('div', 'mb-bagsel');
      var sq = el('select'); sq.setAttribute('aria-label', 'Шеэлон');
      sq.innerHTML = '<option value="*">Все шеэлоны</option><option value="base">Основы: уравнения, скобки и системы</option>' + qs.map(function (q) { return '<option value="' + q[0] + '">' + esc(q[1]) + '</option>'; }).join('');
      sq.value = cur; if (sq.value !== cur) sq.value = '*';
      var stp = el('select'); stp.setAttribute('aria-label', 'Тема');
      function fillT() { stp.innerHTML = '<option value="*">Все темы</option>' + bagTopics(MX, sq.value).map(function (t) { return '<option value="' + t.id + '">' + esc(t.em + ' ' + t.name) + '</option>'; }).join(''); var lt = store('mb-bt'); if (lt) { stp.value = lt; if (stp.value !== lt) stp.value = '*'; } }
      fillT();
      sq.addEventListener('change', function () { store('mb-bq', sq.value); fillT(); });
      stp.addEventListener('change', function () { store('mb-bt', stp.value); });
      row.appendChild(sq); row.appendChild(stp); hintEl.appendChild(row);
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, 'btn-gold', '✏️ К примеру', function () { bagGo(MX, sq.value, stp.value); });
    }).catch(function () { hintEl.innerHTML = '<p class="mb-aierr">Не удалось загрузить банк примеров. Проверь соединение с интернетом и попробуй снова.</p>'; });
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
      hintEl.appendChild(el('p', 'mb-ht', '🎓 ' + esc(t.name) + (c.ask ? ': ' + esc(c.ask) : '. Решай строку за строкой.')));
      var bt = el('div', 'btns'); hintEl.appendChild(bt);
      hintBtn(bt, '', '🎲 Другой пример', function () { bagGo(MX, q, tid); });
      hintBtn(bt, '', '⚙️ Шеэлон и тема', bagPanel);
      used('bagrut_ex');
      return;
    }
    flash('Подходящий пример не найден. Попробуй другую тему.');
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
    var s = el('select', 'mb-reason'), h = '<option value="">Выбери обоснование…</option>';
    REASONS.forEach(function (g) { h += '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('') + '</optgroup>'; });
    h += '<option value="__o">Другое обоснование (написать)</option>';
    s.innerHTML = h; s.setAttribute('aria-label', 'Обоснование'); return s;
  }
  function prenderRows(focusI) {
    prowsEl.innerHTML = '';
    P.rows.forEach(function (row, i) { prowsEl.appendChild(prowEl(row, i)); });
    if (focusI != null) { var c = prowsEl.children[focusI] && prowsEl.children[focusI].querySelector('.mb-claim'); if (c) setCaret(c, c.value.length); }
  }
  function prowEl(row, i) {
    var li = el('li', 'mb-prow');
    li.innerHTML = '<span class="mb-n">' + (i + 1) + '</span><div class="mb-pc"><input class="mb-claim" dir="auto" autocomplete="off" spellcheck="false" aria-label="Утверждение ' + (i + 1) + '" placeholder="Утверждение, например: AB=AC"><div class="mb-prev" dir="ltr"></div></div>' +
      '<div class="mb-pr"></div><span class="mb-mk"></span><span class="mb-rb no-print"><button type="button" class="mb-mic" aria-label="Продиктовать утверждение">🎤</button><button type="button" class="mb-del" aria-label="Удалить строку">✕</button></span><p class="mb-msg"></p>';
    var c = li.querySelector('.mb-claim'), sel = reasonSelect(), oth = el('input', 'mb-other'), pr = li.querySelector('.mb-pr');
    c.value = row.c || '';
    oth.placeholder = 'Обоснование своими словами'; oth.setAttribute('aria-label', 'Другое обоснование'); oth.hidden = true;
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
    if (!/[\^√]|sqrt|sin|cos|tan|\/|\*/.test(c) || /[א-ת]|[а-яё]{2}/i.test(c)) return; // רק כשיש נוסחה של ממש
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
  $('mb-dclr').addEventListener('click', function () { if (dItems().length && confirm('Удалить весь чертёж?')) { P.draw = { i: [] }; setLet('A'); dSave(); } });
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
      .replace(/(∠|△|זווית|משולש|[Уу]гл?(?:ол|ла|лу|лом|ле|лы|лов)|[Тт]реугольник(?:а|у|ом|е|и|ов)?)?([A-Z])([A-Z])([A-Z])?/g, function (m, pre, a, b, c) {
        if (pre === '∠' || pre === 'זווית' || /^уг/i.test(pre)) return '∠' + (c ? (a < c ? a + b + c : c + b + a) : a + b);
        if (pre === '△' || pre === 'משולש' || /^треуг/i.test(pre)) return '△' + [a, b, c].filter(Boolean).sort().join('');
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
    var g = normSeg(given), parts = String(given || '').split(/[.,;:\n]|\sו(?=[A-Z∠△])|\s+וגם\s+|\s+נתון\s+|\s+и\s+|\s+(?:[Дд]ано|[Тт]акже)(?:,?\s+что)?\s+/);
    if (g.indexOf(normSeg(claim)) >= 0) return true;
    return parts.some(function (p) { return sameClaim(p.replace(/^.*?(?=[A-Z∠△])/, ''), claim); });
  }
  function numericProof(rows) { // טענות עם מספרים: מחשבים לפי מה שכבר ידוע
    var known = {}, out = [];
    rows.forEach(function (row) {
      var r = { mark: '', msg: '' }, c = String(row.c || '').replace(/≈/g, '=').replace(/[△≅∼∥⊥]/g, '#');
      out.push(r);
      if (!c.trim() || /#|[א-ת]|[а-яё]{2}/i.test(c) || c.indexOf('=') < 0) return;
      var sides;
      try { sides = c.split('=').map(function (s) { return M.parse(s.replace(/∠\s*([A-Z]{1,3})/g, function (m, n) { return 'ang_' + angKey(n); }).replace(/\b([A-Z])([A-Z])\b/g, function (m, a, b) { return [a, b].sort().join(''); })); }); } catch (e) { return; }
      if (sides.length < 2) return;
      var names = M.namesOf.apply(null, sides).filter(function (n) { return !(n in known); });
      var env = { $deg: true }; for (var k in known) env[k] = known[k];
      if (!names.length) {
        var vals = sides.map(function (s) { try { return M.ev(s, env); } catch (_) { return NaN; } });
        if (vals.some(function (v) { return !isFinite(v); })) return;
        var ok = vals.every(function (v) { return Math.abs(v - vals[0]) <= 1e-6 * Math.max(1, Math.abs(v)) || roundedClose(sides, vals); });
        r.mark = ok ? 'ok' : 'warn'; r.msg = ok ? 'Вычисление верно.' : 'Стоит проверить вычисление: получается ' + vals.map(M.nice).join(' против ') + '.';
        return;
      }
      if (names.length === 1 && sides.length === 2) {
        var u = names[0], g = M.eqFn(sides[0], sides[1]);
        var rs = posRoots(function (x) { var e = {}; for (var q in env) e[q] = env[q]; e[u] = x; try { return M.ev(g, e); } catch (_) { return NaN; } });
        if (rs.length === 1) { known[u] = rs[0]; if (sides[0].t !== 'v' || M.namesOf(sides[1]).length) r.msg = 'Отсюда: ⁦' + varName(u) + ' ≈ ' + M.nice(rs[0]) + '⁩.'; }
        else if (rs.length > 1) r.msg = 'Здесь больше одного решения (' + rs.slice(0, 3).map(M.nice).join(', ') + '). Стоит проверить, какое подходит.';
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
      if (!(row.c || '').trim()) { n.mark = 'warn'; msgs.push('Не хватает утверждения.'); }
      if (!rs) { n.mark = 'warn'; msgs.push('Не хватает обоснования. На багруте каждому утверждению нужно обоснование.'); }
      if (rs === 'Дано' && (row.c || '').trim() && P.given.trim() && !inGiven(row.c, P.given)) msgs.push('Этого нет в условии. Если это не написано в «дано», нужно другое обоснование.');
      if (/^(Равенство треугольников|חפיפת משולשים)/i.test(rs)) { if (i < 3) msgs.push('Для равенства треугольников нужны три данных (стороны или углы) в предыдущих строках.'); anyCong = i; }
      if (/^(Подобие треугольников|דמיון משולשים)/i.test(rs)) { if (i < 2) msgs.push('Для подобия нужны хотя бы два равных угла (или отношение сторон) в предыдущих строках.'); anySim = i; }
      if (/[Вв] равных треугольниках|במשולשים חופפים/.test(rs) && anyCong < 0) { n.mark = 'warn'; msgs.push('Сначала нужна строка, доказывающая, что треугольники равны.'); }
      if (/[Вв] подобных треугольниках|במשולשים דומים/.test(rs) && anySim < 0) { n.mark = 'warn'; msgs.push('Сначала нужна строка, доказывающая, что треугольники подобны.'); }
      // נימוק שלא מתאים לצורת הנוסחה (סינוסים מול קוסינוסים)
      var cc = String(row.c || '');
      if (rs === 'Теорема синусов' && /cos/.test(cc) && !/sin/.test(cc)) { n.mark = 'warn'; msgs.push('В утверждении есть cos угла и квадраты сторон. Это теорема косинусов, а не синусов.'); }
      if (rs === 'Теорема косинусов' && /sin/.test(cc) && !/cos/.test(cc)) { n.mark = 'warn'; msgs.push('В утверждении есть отношение стороны к sin. Это теорема синусов, а не косинусов.'); }
      if (rs === 'Теорема Пифагора' && /sin|cos/.test(cc)) { n.mark = 'warn'; msgs.push('В теореме Пифагора нет sin и cos. Может, имелась в виду теорема косинусов?'); }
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
    if (!res.rows.length) { pres.appendChild(el('p', 'mb-ht', 'В доказательстве пока нет строк. Начни с данных: каждое данное в отдельной строке с обоснованием «Дано».')); return; }
    if (res.reached && !res.warn) showSupport();
    var head = res.reached && !res.warn ? '🎉 Отлично! Ты пришёл к тому, что нужно доказать, и у каждой строки есть обоснование.' :
      res.reached ? 'Ты пришёл к тому, что нужно доказать. ' + (res.warn === 1 ? 'Осталась одна строка со знаком вопроса, стоит её перепроверить.' : 'Строк со знаком вопроса: ' + res.warn + ', стоит их перепроверить.') :
      P.prove.trim() ? 'Последняя строка – ещё не то, что нужно доказать (' + P.prove.trim() + '). ' + (res.warn ? 'Есть также ' + plural(res.warn, 'одна строка', 'строк') + ' со знаком вопроса.' : 'Пока всё выглядит в порядке, продолжай.') :
      'Напиши вверху, что нужно доказать, чтобы можно было проверить, получилось ли.';
    pres.appendChild(el('p', 'mb-ht', esc(head)));
    pres.appendChild(el('p', 'note', 'Здешняя проверка смотрит на структуру, обоснования и вычисления. Чертёж она не понимает. «Умная проверка» читает всё доказательство и проверяет логику.'));
    var bt = el('div', 'btns'), ab = el('button', 'btn btn-sm mb-ai', '🤖 Умная проверка доказательства'); ab.type = 'button';
    ab.addEventListener('click', function () {
      aiBox(pres, ab, '/check-proof', { given: P.given, prove: P.prove, rows: res.rows.map(function (r) { return { claim: r.c, reason: reasonOf(r) }; }) }, function (j) {
        if (!j.rows && !j.summary) return false;
        paintProof(res, j.rows || []);
        var d = el('div', 'mb-aih');
        var localWarn = res.notes.some(function (n) { return n.mark === 'warn'; });
        if (j.ok && localWarn) d.appendChild(el('p', '', '🤖 Логика доказательства выглядит хорошо. Но на листе остались строки со знаком вопроса (например, обоснование не подходит к формуле). Их стоит исправить: на багруте баллы дают и за обоснование.'));
        else d.appendChild(el('p', '', (j.ok ? '🤖 ✓ ' : '🤖 ') + esc(j.summary || '')));
        if (j.missing) d.appendChild(el('p', 'note', 'Чего не хватает: ' + esc(j.missing)));
        pres.appendChild(d); return true;
      });
    });
    bt.appendChild(ab); pres.appendChild(bt);
    pres.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function localProofHint() {
    var res = localProof(), rows = res.rows, prove = P.prove || '', last = rows[rows.length - 1];
    if (!P.given.trim()) return { t: 'Сначала запиши, что дано и что нужно доказать. Можно также нажать на один из примеров.' };
    if (!rows.length) return { t: 'Начни с данных: каждое данное в отдельной строке с обоснованием «Дано». Потом спроси себя: что из них можно вывести?' };
    if (res.reached) return { t: 'Ты пришёл к тому, что нужно доказать! 🎉 Нажми «Проверить доказательство», чтобы убедиться, что у каждой строки есть обоснование.' };
    var cong = rows.some(function (r) { return /^(Равенство треугольников|חפיפת)/i.test(reasonOf(r)); }), sim = rows.some(function (r) { return /^(Подобие|דמיון)/i.test(reasonOf(r)); });
    if (cong) return { t: 'Треугольники равны. Теперь выведи то, что нужно: «В равных треугольниках против равных углов лежат равные стороны» (или наоборот).', f: 'geo' };
    if (sim) return { t: 'Треугольники подобны. Теперь запиши отношение соответственных сторон и подставь известное.', f: 'geo' };
    if (/sin|cos|[0-9]/.test(prove) && /[0-9]/.test(P.given)) return { t: 'Здесь есть числа: две стороны и угол между ними или три стороны? Теорема косинусов. Сторона и противолежащий ей угол? Теорема синусов. Запиши теорему как утверждение с числами.', f: 'tri' };
    if (/∥/.test(prove)) return { t: 'Чтобы доказать, что прямые параллельны, ищи равные накрест лежащие или соответственные углы.', f: 'geo' };
    if (/∠|90|⊥/.test(prove)) return { t: 'Чтобы доказать, что углы равны или прямые: равные треугольники, углы при основании равнобедренного треугольника, параллельные прямые или вписанные углы окружности.', f: 'geo' };
    if (/[A-Z]{2}\s*=\s*[A-Z]{2}/.test(prove)) return { t: 'Чтобы доказать, что два отрезка равны, найди два треугольника, сторонами которых они являются, и докажи, что треугольники равны (по двум сторонам и углу, по стороне и двум углам или по трём сторонам).', f: 'geo' };
    return { t: 'Что можно вывести из последней строки (' + (last && last.c || '') + ')? Найди теорему, которая связывает её с тем, что нужно доказать.', f: 'geo' };
  }
  function aiHintProof(box, btn) {
    var rows = P.rows.filter(function (r) { return (r.c || '').trim(); }).map(function (r) { return { claim: r.c, reason: reasonOf(r) }; });
    aiBox(box, btn, '/hint', { mode: 'proof', question: 'Дано: ' + P.given + '\nНужно доказать: ' + P.prove, rows: rows }, function (j) {
      if (!j.hint) return false;
      box.appendChild(el('div', 'mb-aih', '<p>🤖 ' + esc(j.hint) + '</p>')); return true;
    });
  }
  $('mb-phint').addEventListener('click', function () { used('proof_hint'); showHint(localProofHint(), pres, aiHintProof); });
  $('mb-pform').addEventListener('click', function () { openF(/sin|cos|[0-9]/.test(P.given + P.prove) ? 'tri' : 'geo'); });
  $('mb-pprint').addEventListener('click', function () { used('print'); window.print(); });
  $('mb-pnew').addEventListener('click', function () { P = { given: '', prove: '', rows: [{ c: '', r: '', o: '' }], draw: { i: [] } }; $('mb-given').value = ''; $('mb-prove').value = ''; prenderRows(); psave(); pres.hidden = true; dLoad(); });
  var EXP = {
    shok: ['В треугольнике ABC дано AB=AC. AD – биссектриса угла BAC, точка D лежит на стороне BC.', 'BD=DC'],
    kos: ['В треугольнике ABC дано: AB=8, AC=5, ∠A=60°.', 'BC=7'],
    makbilit: ['ABCD – параллелограмм. Диагонали AC и BD пересекаются в точке O.', 'AO=OC'],
    maagal: ['AB – диаметр окружности с центром O. Точка C лежит на окружности (отлична от A и B).', '∠ACB=90°']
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
    P = { given: EXP.kos[0], prove: EXP.kos[1], rows: [{ c: 'AB=8', r: 'Дано' }, { c: 'AC=5', r: 'Дано' }, { c: '∠A=60°', r: 'Дано' }, { c: 'BC^2=AB^2+AC^2-2*AB*AC*cos(∠A)', r: 'Теорема косинусов' }, { c: 'BC^2=49', r: 'Вычисление' }, { c: 'BC=7', r: 'Вычисление' }] };
    $('mb-given').value = P.given; $('mb-prove').value = P.prove; used('demo');
  }
  // ---------- שיעורי בית מהמורה (השרת של "כיתה משחקת": kelim-kita) ----------
  var KAPI = (function () { try { var o = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?localStorage.getItem('kita-api'):null); if (o) return o; } catch (e) {} return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:8796' : 'https://kelim-kita.gilad4049.workers.dev'; })();
  function kcall(path, body) {
    return fetch(KAPI + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { d._s = r.status; if (r.status === 404 && d.error === 'לא נמצא') d.error = 'Домашние задания в тетради заработают совсем скоро.'; return d; }); })
      .catch(function () { return { _s: 0, error: 'Нет соединения с интернетом. То, что ты написал, сохранено в телефоне и отправится учителю, когда связь вернётся.' }; });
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
    if (!/^\d{6}$/.test(code)) { e.hidden = false; e.textContent = 'Код класса – это 6 цифр, как прислал учитель.'; return; }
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
      $('mb-hwme').textContent = 'Мой никнейм: ' + KME.nick;
      d.hw = d.hw.filter(function (h) { return h.ex && h.ex.length; }); // "הכנה לשיעור" (סרטון) נמצאת בפורטל הכיתה, לא במחברת
      $('mb-hwul').innerHTML = d.hw.length ? d.hw.map(function (h) {
        var mine = d.work.filter(function (w) { return w.hw === h.id; }), done = mine.filter(function (w) { return w.done; }).length;
        return '<li><button type="button" class="kh-hw" data-hw="' + h.id + '"><b>' + esc(h.title) + '</b><span>' + h.ex.length + ' прим. · ' + (done === h.ex.length ? 'всё решено ✓' : done + ' ✓') + '</span></button></li>';
      }).join('') : '<li class="note">Заданий от учителя пока нет. Когда появятся, они будут здесь.</li>';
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
    $('mb-hwtitle').textContent = '📚 ' + h.title + ' · пример ' + (ex + 1) + ' из ' + h.ex.length + (fromPage ? ' · ' + h.ex[ex].q + ' (стр. ' + h.ex[ex].pg + ') – перепиши пример в первую строку' : '');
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
    box.innerHTML = ms.map(function (m) { return '<p class="mb-hwm ' + m.kind + '">' + (m.kind === 'answer' ? '🔓 Ответ от учителя: ' : '💬 Учитель' + (m.sid === '*' ? ' (всему классу)' : '') + ': ') + '<span dir="auto">' + esc(m.text) + '</span></p>'; }).join('');
    var fresh = ms.filter(function (m) { return !seenMsg[m.id]; });
    fresh.forEach(function (m) { seenMsg[m.id] = 1; });
    if (fresh.length && hwPoll) { flash(fresh[fresh.length - 1].kind === 'answer' ? '🔓 Учитель открыл ответ' : '💬 Учитель прислал подсказку'); setStuck(false); }
  }
  function setStuck(on) { if (!HW) return; HW.stuck = on; var b = $('mb-stuck'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '🙋 Учитель знает, что мне нужна помощь (отменить)' : '🙋 Не получается, нужна помощь'; }
  $('mb-stuck').addEventListener('click', function () { setStuck(!HW.stuck); used('hw_stuck'); hwSave(true); });
  function hwState() {
    var ok = 0, w = 0, done = false;
    lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; if (r.mark === 'ok' && /🎉/.test(r.msg || '')) done = true; });
    return { ok: ok, warn: w, done: done };
  }
  function hwSave(now) {
    if (!HW || !KME) return;
    var loc = hwLocal(); loc[HW.id + ':' + HW.ex] = { rows: A.rows.slice(), t: Date.now() }; store('mb-hw-' + KME.code, JSON.stringify(loc));
    $('mb-hwsaved').textContent = '✓ Сохранено в телефоне';
    clearTimeout(hwSaveT); hwSaveT = setTimeout(hwFlush, now ? 50 : 2500);
  }
  function hwFlush() {
    clearTimeout(hwSaveT); if (!HW || !KME) return;
    var s = hwState(), cur = HW;
    kcall('/c/' + KME.code + '/hwsave', { sid: KME.sid, token: KME.token, hw: cur.id, ex: cur.ex, rows: A.rows, ok: s.ok, warn: s.warn, done: s.done, stuck: cur.stuck }).then(function (d) {
      if (!d.ok) { $('mb-hwsaved').textContent = d.error; return; }
      $('mb-hwsaved').textContent = '✓ Учитель видит работу';
      if (d.pts) flash('⭐ +' + d.pts + ' к очкам класса! Молодец');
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
      if (sharedTab) { shared = true; $('mb-shared').hidden = false; if (so.n) $('mb-shared-t').textContent = 'Тебе прислали: «⁨' + String(so.n).slice(0, 80) + '⁩». Решение показано так, как его написали, с проверкой каждой строки. Изменения здесь не сохраняются.'; used('shared_open'); }
    }
  } catch (e) { flash('Ссылка не открылась. Возможно, она обрезалась при копировании.'); }
  $('mb-keep').addEventListener('click', function () {
    shared = false;
    if (sharedTab === 'p') { store('mb-prf', JSON.stringify(P)); } else { var me = load('mb-alg', null); if (me) { A2 = A; A = me; archive(); A = A2; } store('mb-alg', JSON.stringify(A)); }
    $('mb-shared').hidden = true; history.replaceState(null, '', location.pathname); flash('✓ Сохранено в твоей тетради'); used('shared_keep');
  });
  var A2 = null;
  function shareLink(proof) {
    var o = proof ? { t: 'p', g: P.given, v: P.prove, rows: P.rows.filter(function (r) { return (r.c || '').trim() || r.r; }).map(function (r) { return [r.c, r.r, r.o || '']; }), dr: shareDraw() }
      : { t: 'a', d: A.deg ? 1 : 0, rows: A.rows.filter(function (r, i) { return r.trim() || i === 0; }), q: A.ask || undefined };
    if (!(o.rows.length && (proof ? o.rows.length : o.rows[0].trim()))) { flash(proof ? 'В доказательстве пока нет строк.' : 'В тетради пока нет примера.'); return; }
    var name = proof ? (P.prove ? 'Доказательство: ' + P.prove : 'Доказательство') : 'Пример: ' + A.rows[0];
    o.n = name.slice(0, 80);
    var url = location.origin + '/limudim/machberet/#s=' + enc(o);
    var marks = proof ? '' : (function () { var ok = 0, w = 0; lastRes.forEach(function (r) { if (r.mark === 'ok') ok++; else if (r.mark === 'warn') w++; }); return ' (' + ok + ' ✓' + (w ? ', ' + w + ' ?' : '') + ')'; })();
    var text = 'Моё решение в тетради' + marks + ' – ' + name + '\n' + url;
    used(proof ? 'share_proof' : 'share');
    if (navigator.share && window.matchMedia && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: 'Тетрадь', text: 'Моё решение в тетради' + marks + ' – ' + name, url: url }).catch(function () {}); return; }
    var done = function () { flash('✓ Ссылка скопирована. Вставь её в WhatsApp или письмо учителю.'); };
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
