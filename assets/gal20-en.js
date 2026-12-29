(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var s = String(v).trim().replace(",", "."); if (s === "") return null; var n = Number(s); return isFinite(n) ? n : null; };
  var fmt = function (n) {
    if (!isFinite(n)) return "Number too large";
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
    return '<svg viewBox="0 0 300 180" style="max-width:320px;width:100%;display:block;margin:8px auto" role="img" aria-label="Graph of the parabola"><line x1="0" x2="300" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="currentColor" stroke-width="1" opacity=".5"/><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2.5"/>' + dots + "</svg>";
  }
  function quadratic(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      if ($("[data-mode]", root).value === "roots") {
        var p = val(root, "[data-r1]"), q = val(root, "[data-r2]");
        if (p === null || q === null) return bad(out, "Enter two solutions.");
        var bb = -(p + q), cc = p * q;
        return show(out, "g17-ok", "<p>Equation: " + ltr(poly(1, bb, cc) + " = 0") + "</p>" + steps(["Sum of the solutions: " + ltr(fmt(p + q)), "Product of the solutions: " + ltr(fmt(p * q)), "By Vieta: b equals minus the sum, and c equals the product (when a=1)"]));
      }
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), c = val(root, "[data-c]");
      if (a === null || b === null || c === null) return bad(out, "Fill in a, b and c (b and c may be 0).");
      if (a === 0) return bad(out, "When a equals 0 this is not a quadratic equation but a linear one." + (b !== 0 ? " Its solution: " + ltr("x = " + fmt(-c / b)) : ""));
      var r = solve(a, b, c), head, list = ["Equation: " + ltr(poly(a, b, c) + " = 0"), "Discriminant: " + ltr("Δ = (" + fmt(b) + ")² - 4·(" + fmt(a) + ")·(" + fmt(c) + ") = " + fmt(r.d))];
      if (r.d > 0) {
        head = "Two solutions: " + ltr("x₁ = " + fmt(r.roots[0])) + " , " + ltr("x₂ = " + fmt(r.roots[1]));
        list.push("Quadratic formula: " + ltr("x = (" + fmt(-b) + " ± √" + fmt(r.d) + ") / " + fmt(2 * a)));
        var f = function (x) { return x === 0 ? "x" : "(x " + (x > 0 ? "- " : "+ ") + fmt(Math.abs(x)) + ")"; };
        list.push("Factored form: " + ltr((a === 1 ? "" : a === -1 ? "-" : fmt(a)) + f(r.roots[0]) + f(r.roots[1]) + " = 0"));
        list.push("Vieta check: sum " + ltr(fmt(-b / a)) + " and product " + ltr(fmt(c / a)));
      } else if (r.d === 0) {
        head = "One solution (double root): " + ltr("x = " + fmt(r.roots[0]));
        list.push("When the discriminant is zero: " + ltr("x = -b / 2a"));
      } else {
        head = "No real solution. The complex solutions: " + ltr("x = " + fmt(r.re) + " ± " + fmt(r.im) + "i");
        list.push("The square root of a negative number is not a real number, so the parabola does not cross the x-axis");
      }
      list.push("Vertex of the parabola: " + ltr("(" + fmt(r.vx) + " , " + fmt(r.vy) + ")") + (a > 0 ? " (minimum)" : " (maximum)"));
      show(out, "g17-ok", "<p><b>" + head + "</b></p>" + steps(list) + parabola(a, b, c, r));
    });
  }

  /* ---- סדרות ---- */
  function series(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var geo = $("[data-mode]", root).value === "geo";
      var a = val(root, "[data-a1]"), d = val(root, geo ? "[data-q]" : "[data-d]"), n = val(root, "[data-n]");
      if (a === null || d === null || n === null) return bad(out, "Fill in all the fields.");
      if (n < 1 || n !== Math.floor(n) || n > 10000) return bad(out, "n is a whole number between 1 and 10,000.");
      var term = function (k) { return geo ? a * Math.pow(d, k - 1) : a + (k - 1) * d; };
      var an = term(n), sum = geo ? (d === 1 ? a * n : a * (Math.pow(d, n) - 1) / (d - 1)) : n * (a + an) / 2;
      var first = [];
      for (var k = 1; k <= Math.min(n, 12); k++) first.push(fmt(term(k)));
      var list = geo
        ? ["General term: " + ltr("aₙ = a₁·qⁿ⁻¹ = " + fmt(a) + "·(" + fmt(d) + ")^" + (n - 1) + " = " + fmt(an)), "Sum: " + (d === 1 ? "When q equals 1 the sum is " + ltr("n·a₁ = " + fmt(sum)) : ltr("Sₙ = a₁(qⁿ-1)/(q-1) = " + fmt(sum)))]
        : ["General term: " + ltr("aₙ = a₁+(n-1)d = " + fmt(a) + " + " + (n - 1) + "·(" + fmt(d) + ") = " + fmt(an)), "Sum: " + ltr("Sₙ = n(a₁+aₙ)/2 = " + n + "·(" + fmt(a) + " + (" + fmt(an) + "))/2 = " + fmt(sum))];
      if (geo && Math.abs(d) < 1) list.push("Sum of the infinite series (because |q| is less than 1): " + ltr("S = a₁/(1-q) = " + fmt(a / (1 - d))));
      show(out, "g17-ok", "<p><b>" + ltr("a(" + n + ") = " + fmt(an)) + " , " + ltr("S(" + n + ") = " + fmt(sum)) + "</b></p>" + steps(list) + "<p>First terms: " + ltr(first.join(", ") + (n > 12 ? ", ..." : "")) + "</p>");
    });
  }

  /* ---- תיבה ---- */
  var PER_LITER = { "מ״מ": 1e6, "ס״מ": 1000, "מ׳": 0.001 };
  function liters(v, u) { return PER_LITER[u] ? "<li>In liters: " + ltr(fmt(v / PER_LITER[u])) + "</li>" : ""; }
  function box(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var u = $("[data-u]", root).value, rev = $("[data-mode]", root).value === "height";
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), c = val(root, rev ? "[data-v]" : "[data-c]");
      if (!(a > 0 && b > 0 && c > 0)) return bad(out, "Enter numbers greater than zero.");
      if (rev) return show(out, "g17-ok", "<p><b>Height: " + ltr(fmt(c / (a * b))) + " " + u + "</b></p>" + steps(["Base area: " + ltr(fmt(a) + " × " + fmt(b) + " = " + fmt(a * b)), "Height = volume divided by base area: " + ltr(fmt(c) + " / " + fmt(a * b) + " = " + fmt(c / (a * b)))]));
      var v = a * b * c, s = 2 * (a * b + a * c + b * c), diag = Math.sqrt(a * a + b * b + c * c);
      show(out, "g17-ok", "<p><b>Volume of the box: " + ltr(fmt(v)) + " " + u + "³</b></p><ul><li>Calculation: " + ltr(fmt(a) + " × " + fmt(b) + " × " + fmt(c)) + "</li>" + liters(v, u) + "<li>Surface area: " + ltr(fmt(s)) + " " + u + "²</li><li>Diagonal of the box: " + ltr(fmt(diag)) + " " + u + "</li></ul>");
    });
  }

  /* ---- פירמידה ---- */
  function pyramid(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, h = val(root, "[data-h]");
      var a = val(root, "[data-a]"), b = val(root, "[data-b]"), th = val(root, "[data-th]"), n = val(root, "[data-sides]"), B, how;
      if (m === "square") { if (!(a > 0)) return bad(out, "Enter the side of the base."); B = a * a; how = fmt(a) + "² = " + fmt(B); }
      else if (m === "rect") { if (!(a > 0 && b > 0)) return bad(out, "Enter length and width."); B = a * b; how = fmt(a) + " × " + fmt(b) + " = " + fmt(B); }
      else if (m === "tri") { if (!(a > 0 && th > 0)) return bad(out, "Enter a side of the triangle and its height."); B = a * th / 2; how = fmt(a) + " × " + fmt(th) + " / 2 = " + fmt(B); }
      else if (m === "poly") { if (!(a > 0 && n >= 3 && n === Math.floor(n) && n <= 100)) return bad(out, "Enter the side length and the number of sides (3 to 100)."); B = n * a * a / (4 * Math.tan(Math.PI / n)); how = n + " × " + fmt(a) + "² / (4·tan(180°/" + n + ")) = " + fmt(B); }
      else { B = val(root, "[data-base]"); if (!(B > 0)) return bad(out, "Enter the base area."); how = fmt(B); }
      if (!(h > 0)) return bad(out, "Enter the height of the pyramid.");
      var v = B * h / 3, list = ["Base area: " + ltr(how), "Volume: " + ltr("V = B·h/3 = " + fmt(B) + " × " + fmt(h) + " / 3 = " + fmt(v))];
      if (m === "square") {
        var sl = Math.sqrt(h * h + a * a / 4), edge = Math.sqrt(h * h + a * a / 2), lat = 2 * a * sl;
        list.push("Slant height of a side face: " + ltr(fmt(sl)) + " ; lateral edge: " + ltr(fmt(edge)));
        list.push("Lateral surface area: " + ltr(fmt(lat)) + " ; total surface area: " + ltr(fmt(lat + B)) + " " + u + "²");
      }
      show(out, "g17-ok", "<p><b>Volume of the pyramid: " + ltr(fmt(v)) + " " + u + "³</b></p>" + steps(list) + (PER_LITER[u] ? "<ul>" + liters(v, u) + "</ul>" : ""));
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
      if (!whole(n)) return bad(out, "Enter a whole number between 2 and one trillion.");
      var f = factor(n);
      if (two) {
        var k = val(root, "[data-m]");
        if (!whole(k)) return bad(out, "Enter two whole numbers between 2 and one trillion.");
        var g = gcd(n, k), l = n / g * k;
        return show(out, "g17-ok", "<p><b>Greatest common factor: " + ltr(String(g)) + " ; least common multiple: " + ltr(String(l)) + "</b></p>" + steps([ltr(n + " = " + powStr(powers(f))), ltr(k + " = " + powStr(powers(factor(k)))), g === 1 ? "There is no shared prime factor, so the numbers are coprime" : "Shared factors: " + ltr(g + " = " + powStr(powers(factor(g))))]));
      }
      var m = powers(f), d = divisors(m), rest = n, ladder = f.slice(0, 40).map(function (p) { var line = rest + " ÷ " + p + " = " + rest / p; rest /= p; return ltr(line); });
      show(out, "g17-ok", "<p><b>" + ltr(n + " = " + powStr(m)) + "</b></p>" + (f.length === 1 ? "<p>" + n + " is a prime number: divisible only by 1 and itself.</p>" : "<p>Division ladder:</p>" + steps(ladder)) + "<p>Number of divisors: " + d.length + ". " + (d.length <= 200 ? ltr(d.join(", ")) : "") + "</p>");
    });
  }

  var MAP = { quad: quadratic, series: series, box: box, pyramid: pyramid, factor: factors };
  $$("[data-g20]").forEach(function (root) { var f = MAP[root.getAttribute("data-g20")]; if (f) f(root); });
  if (typeof module !== "undefined") module.exports = { solve: solve, factor: factor, divisors: divisors, powers: powers, gcd: gcd };
})();
