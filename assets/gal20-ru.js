(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var s = String(v).trim().replace(",", "."); if (s === "") return null; var n = Number(s); return isFinite(n) ? n : null; };
  var fmt = function (n) {
    if (!isFinite(n)) return "Слишком большое число";
    if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6)) return n.toExponential(4);
    return String(Math.round(n * 1e6) / 1e6);
  };
  var ltr = function (s) { return '<bdi dir="ltr">' + s + "</bdi>"; };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function bad(out, msg) { show(out, "g17-bad", msg); }
  function val(root, sel) { var el = $(sel, root); return el ? num(el.value) : null; }
  function steps(list) { return "<ol>" + list.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>"; }
  function modeSwitch(root, run) {
    var sel = $("[data-mode]", root);
    function sync() { if (!sel) return; $$("[data-pane]", root).forEach(function (p) { p.hidden = (" " + p.getAttribute("data-pane") + " ").indexOf(" " + sel.value + " ") < 0; }); }
    if (sel) sel.addEventListener("change", function () { sync(); run(); });
    $$("input,textarea,select", root).forEach(function (i) { if (i !== sel) { i.addEventListener("input", run); i.addEventListener("change", run); } });
    sync(); run();
  }

  /* ---- משוואה ריבועית ---- */
  function term(coef, name, first) {
    if (coef === 0) return "";
    var sign = coef < 0 ? "-" : (first ? "" : "+");
    var a = Math.abs(coef), body = (a === 1 && name) ? name : fmt(a) + name;
    return (first ? sign : " " + sign + " ") + body;
  }
  function poly(a, b, c) { return term(a, "x²", true) + term(b, "x", false) + term(c, "", false); }
  function solve(a, b, c) {
    var d = b * b - 4 * a * c;
    if (Math.abs(d) < 1e-12 * Math.max(1, b * b)) d = 0;
    var vx = -b / (2 * a), vy = c - b * b / (4 * a);
    if (d < 0) return { d: d, re: vx, im: Math.sqrt(-d) / Math.abs(2 * a), vx: vx, vy: vy, roots: [] };
    if (d === 0) return { d: d, vx: vx, vy: vy, roots: [vx] };
    var s = Math.sqrt(d), q = -(b + (b >= 0 ? s : -s)) / 2;
    var r = [q / a, c / q].sort(function (x, y) { return x - y; });
    return { d: d, vx: vx, vy: vy, roots: r };
  }
  function parabola(a, b, c, r) {
    var span = r.roots.length === 2 ? Math.max(Math.abs(r.roots[1] - r.roots[0]), 2) : 4;
    var x0 = r.vx - span, x1 = r.vx + span, pts = [], ys = [0];
    for (var i = 0; i <= 60; i++) { var x = x0 + (x1 - x0) * i / 60, y = a * x * x + b * x + c; pts.push([x, y]); ys.push(y); }
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    if (!(hi > lo) || !isFinite(hi - lo)) return "";
    var X = function (x) { return (10 + 280 * (x - x0) / (x1 - x0)).toFixed(1); };
    var Y = function (y) { return (170 - 160 * (y - lo) / (hi - lo)).toFixed(1); };
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + X(p[0]) + " " + Y(p[1]); }).join("");
    var dots = r.roots.map(function (x) { return '<circle cx="' + X(x) + '" cy="' + Y(0) + '" r="4" fill="currentColor"/>'; }).join("");
    return '<svg viewBox="0 0 300 180" style="max-width:320px;width:100%;display:block;margin:8px auto" role="img" aria-label="График параболы"><line x1="0" x2="300" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="currentColor" stroke-width="1" opacity=".5"/><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2.5"/>' + dots + "</svg>";
  }
  function quadratic(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      if ($("[data-mode]", root).value === "roots") {
        var p = val(root, "[data-r1]"), q = val(root, "[data-r2]");
        if (p === null || q === null) return bad(out, "Введите два корня.");
        var bb = -(p + q), cc = p * q;
        return show(out, "g17-ok", "<p>Уравнение: " + ltr(poly(1, bb, cc) + " = 0") + "</p>" + steps(["Сумма корней: " + ltr(fmt(p + q)), "Произведение корней: " + ltr(fmt(p * q)), "По теореме Виета: b равно сумме корней с минусом, а c — их произведению (при a=1)"]));
      }
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), c = val(root, "[data-c]");
      if (a === null || b === null || c === null) return bad(out, "Заполните a, b и c (в b и c можно 0).");
      if (a === 0) return bad(out, "При a, равном 0, это не квадратное уравнение, а уравнение первой степени." + (b !== 0 ? " Его корень: " + ltr("x = " + fmt(-c / b)) : ""));
      var r = solve(a, b, c), head, list = ["Уравнение: " + ltr(poly(a, b, c) + " = 0"), "Дискриминант: " + ltr("Δ = (" + fmt(b) + ")² - 4·(" + fmt(a) + ")·(" + fmt(c) + ") = " + fmt(r.d))];
      if (r.d > 0) {
        head = "Два корня: " + ltr("x₁ = " + fmt(r.roots[0])) + " , " + ltr("x₂ = " + fmt(r.roots[1]));
        list.push("Формула корней: " + ltr("x = (" + fmt(-b) + " ± √" + fmt(r.d) + ") / " + fmt(2 * a)));
        var f = function (x) { return x === 0 ? "x" : "(x " + (x > 0 ? "- " : "+ ") + fmt(Math.abs(x)) + ")"; };
        list.push("Разложение на множители: " + ltr((a === 1 ? "" : a === -1 ? "-" : fmt(a)) + f(r.roots[0]) + f(r.roots[1]) + " = 0"));
        list.push("Проверка по Виету: сумма " + ltr(fmt(-b / a)) + " и произведение " + ltr(fmt(c / a)));
      } else if (r.d === 0) {
        head = "Один корень (двукратный): " + ltr("x = " + fmt(r.roots[0]));
        list.push("Если дискриминант равен нулю: " + ltr("x = -b / 2a"));
      } else {
        head = "Действительных корней нет. Комплексные корни: " + ltr("x = " + fmt(r.re) + " ± " + fmt(r.im) + "i");
        list.push("Корень из отрицательного числа не является действительным, поэтому парабола не пересекает ось x");
      }
      list.push("Вершина параболы: " + ltr("(" + fmt(r.vx) + " , " + fmt(r.vy) + ")") + (a > 0 ? " (минимум)" : " (максимум)"));
      show(out, "g17-ok", "<p><b>" + head + "</b></p>" + steps(list) + parabola(a, b, c, r));
    });
  }

  /* ---- סדרות ---- */
  function series(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var geo = $("[data-mode]", root).value === "geo";
      var a = val(root, "[data-a1]"), d = val(root, geo ? "[data-q]" : "[data-d]"), n = val(root, "[data-n]");
      if (a === null || d === null || n === null) return bad(out, "Заполните все поля.");
      if (n < 1 || n !== Math.floor(n) || n > 10000) return bad(out, "n — целое число от 1 до 10 000.");
      var term = function (k) { return geo ? a * Math.pow(d, k - 1) : a + (k - 1) * d; };
      var an = term(n), sum = geo ? (d === 1 ? a * n : a * (Math.pow(d, n) - 1) / (d - 1)) : n * (a + an) / 2;
      var first = [];
      for (var k = 1; k <= Math.min(n, 12); k++) first.push(fmt(term(k)));
      var list = geo
        ? ["Общий член: " + ltr("aₙ = a₁·qⁿ⁻¹ = " + fmt(a) + "·(" + fmt(d) + ")^" + (n - 1) + " = " + fmt(an)), "Сумма: " + (d === 1 ? "При q, равном 1, сумма равна " + ltr("n·a₁ = " + fmt(sum)) : ltr("Sₙ = a₁(qⁿ-1)/(q-1) = " + fmt(sum)))]
        : ["Общий член: " + ltr("aₙ = a₁+(n-1)d = " + fmt(a) + " + " + (n - 1) + "·(" + fmt(d) + ") = " + fmt(an)), "Сумма: " + ltr("Sₙ = n(a₁+aₙ)/2 = " + n + "·(" + fmt(a) + " + (" + fmt(an) + "))/2 = " + fmt(sum))];
      if (geo && Math.abs(d) < 1) list.push("Сумма бесконечной прогрессии (так как |q| меньше 1): " + ltr("S = a₁/(1-q) = " + fmt(a / (1 - d))));
      show(out, "g17-ok", "<p><b>" + ltr("a(" + n + ") = " + fmt(an)) + " , " + ltr("S(" + n + ") = " + fmt(sum)) + "</b></p>" + steps(list) + "<p>Первые члены: " + ltr(first.join(", ") + (n > 12 ? ", ..." : "")) + "</p>");
    });
  }

  /* ---- תיבה ---- */
  var UNRU = { "אינץ׳": "дюйм", "מ״מ": "мм", "ס״מ": "см", "מ׳": "м" };
  var PER_LITER = { "מ״מ": 1e6, "ס״מ": 1000, "מ׳": 0.001 };
  function liters(v, u) { return PER_LITER[u] ? "<li>В литрах: " + ltr(fmt(v / PER_LITER[u])) + "</li>" : ""; }
  function box(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var u = $("[data-u]", root).value, rev = $("[data-mode]", root).value === "height";
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), c = val(root, rev ? "[data-v]" : "[data-c]");
      if (!(a > 0 && b > 0 && c > 0)) return bad(out, "Введите числа больше нуля.");
      if (rev) return show(out, "g17-ok", "<p><b>Высота: " + ltr(fmt(c / (a * b))) + " " + (UNRU[u] || u) + "</b></p>" + steps(["Площадь основания: " + ltr(fmt(a) + " × " + fmt(b) + " = " + fmt(a * b)), "Высота = объём, делённый на площадь основания: " + ltr(fmt(c) + " / " + fmt(a * b) + " = " + fmt(c / (a * b)))]));
      var v = a * b * c, s = 2 * (a * b + a * c + b * c), diag = Math.sqrt(a * a + b * b + c * c);
      show(out, "g17-ok", "<p><b>Объём параллелепипеда: " + ltr(fmt(v)) + " " + (UNRU[u] || u) + "³</b></p><ul><li>Вычисление: " + ltr(fmt(a) + " × " + fmt(b) + " × " + fmt(c)) + "</li>" + liters(v, u) + "<li>Площадь поверхности: " + ltr(fmt(s)) + " " + (UNRU[u] || u) + "²</li><li>Диагональ параллелепипеда: " + ltr(fmt(diag)) + " " + (UNRU[u] || u) + "</li></ul>");
    });
  }

  /* ---- פירמידה ---- */
  function pyramid(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, h = val(root, "[data-h]");
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), th = val(root, "[data-th]"), n = val(root, "[data-sides]"), B, how;
      if (m === "square") { if (!(a > 0)) return bad(out, "Введите сторону основания."); B = a * a; how = fmt(a) + "² = " + fmt(B); }
      else if (m === "rect") { if (!(a > 0 && b > 0)) return bad(out, "Введите длину и ширину."); B = a * b; how = fmt(a) + " × " + fmt(b) + " = " + fmt(B); }
      else if (m === "tri") { if (!(a > 0 && th > 0)) return bad(out, "Введите сторону и высоту треугольника."); B = a * th / 2; how = fmt(a) + " × " + fmt(th) + " / 2 = " + fmt(B); }
      else if (m === "poly") { if (!(a > 0 && n >= 3 && n === Math.floor(n) && n <= 100)) return bad(out, "Введите сторону и число сторон (от 3 до 100)."); B = n * a * a / (4 * Math.tan(Math.PI / n)); how = n + " × " + fmt(a) + "² / (4·tan(180°/" + n + ")) = " + fmt(B); }
      else { B = val(root, "[data-base]"); if (!(B > 0)) return bad(out, "Введите площадь основания."); how = fmt(B); }
      if (!(h > 0)) return bad(out, "Введите высоту пирамиды.");
      var v = B * h / 3, list = ["Площадь основания: " + ltr(how), "Объём: " + ltr("V = B·h/3 = " + fmt(B) + " × " + fmt(h) + " / 3 = " + fmt(v))];
      if (m === "square") {
        var sl = Math.sqrt(h * h + a * a / 4), edge = Math.sqrt(h * h + a * a / 2), lat = 2 * a * sl;
        list.push("Апофема (высота боковой грани): " + ltr(fmt(sl)) + " ; боковое ребро: " + ltr(fmt(edge)));
        list.push("Площадь боковой поверхности: " + ltr(fmt(lat)) + " ; полная площадь поверхности: " + ltr(fmt(lat + B)) + " " + (UNRU[u] || u) + "²");
      }
      show(out, "g17-ok", "<p><b>Объём пирамиды: " + ltr(fmt(v)) + " " + (UNRU[u] || u) + "³</b></p>" + steps(list) + (PER_LITER[u] ? "<ul>" + liters(v, u) + "</ul>" : ""));
    });
  }

  /* ---- פירוק לגורמים ---- */
  function factor(n) {
    var f = [], p = 2;
    while (p * p <= n) { while (n % p === 0) { f.push(p); n /= p; } p += p === 2 ? 1 : 2; }
    if (n > 1) f.push(n);
    return f;
  }
  function powers(f) {
    var m = [];
    f.forEach(function (p) { var l = m[m.length - 1]; if (l && l[0] === p) l[1]++; else m.push([p, 1]); });
    return m;
  }
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function powStr(m) { return m.map(function (x) { return x[0] + (x[1] > 1 ? String(x[1]).split("").map(function (d) { return SUP[d]; }).join("") : ""); }).join(" × "); }
  function divisors(m) {
    var d = [1];
    m.forEach(function (x) { var add = [], k = 1; for (var i = 0; i < x[1]; i++) { k *= x[0]; for (var j = 0; j < d.length; j++) add.push(d[j] * k); } d = d.concat(add); });
    return d.sort(function (a, b) { return a - b; });
  }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  var MAX = 1e12;
  function whole(n) { return n !== null && n === Math.floor(n) && n >= 2 && n <= MAX; }
  function factors(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var two = $("[data-mode]", root).value === "two", n = val(root, "[data-n]");
      if (!whole(n)) return bad(out, "Введите целое число от 2 до триллиона.");
      var f = factor(n);
      if (two) {
        var k = val(root, "[data-m]");
        if (!whole(k)) return bad(out, "Введите два целых числа от 2 до триллиона.");
        var g = gcd(n, k), l = n / g * k;
        return show(out, "g17-ok", "<p><b>Наибольший общий делитель: " + ltr(String(g)) + " ; наименьшее общее кратное: " + ltr(String(l)) + "</b></p>" + steps([ltr(n + " = " + powStr(powers(f))), ltr(k + " = " + powStr(powers(factor(k)))), g === 1 ? "Общих простых множителей нет — числа взаимно простые" : "Общие множители: " + ltr(g + " = " + powStr(powers(factor(g))))]));
      }
      var m = powers(f), d = divisors(m), rest = n, ladder = f.slice(0, 40).map(function (p) { var line = rest + " ÷ " + p + " = " + rest / p; rest /= p; return ltr(line); });
      show(out, "g17-ok", "<p><b>" + ltr(n + " = " + powStr(m)) + "</b></p>" + (f.length === 1 ? "<p>" + n + " — простое число: делится только на 1 и на себя.</p>" : "<p>Разложение столбиком:</p>" + steps(ladder)) + "<p>Количество делителей: " + d.length + ". " + (d.length <= 200 ? ltr(d.join(", ")) : "") + "</p>");
    });
  }

  var MAP = { quad: quadratic, series: series, box: box, pyramid: pyramid, factor: factors };
  $$("[data-g20]").forEach(function (root) { var f = MAP[root.getAttribute("data-g20")]; if (f) f(root); });
  if (typeof module !== "undefined") module.exports = { solve: solve, factor: factor, divisors: divisors, powers: powers, gcd: gcd };
})();
