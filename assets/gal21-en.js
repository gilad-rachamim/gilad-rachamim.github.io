(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var s = String(v).trim().replace(",", "."); if (s === "") return null; var n = Number(s); return isFinite(n) ? n : null; };
  var fmt = function (n) { if (!isFinite(n)) return "Too large"; if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6)) return n.toExponential(4); return String(Math.round(n * 1e4) / 1e4); };
  var ltr = function (s) { return '<bdi dir="ltr">' + s + "</bdi>"; };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function bad(out, msg) { show(out, "g17-bad", msg); }
  function val(root, sel) { var el = $(sel, root); return el ? num(el.value) : null; }
  function list(a) { return "<ul>" + a.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>"; }
  function modeSwitch(root, run) {
    var sel = $("[data-mode]", root);
    function sync() { if (!sel) return; $$("[data-pane]", root).forEach(function (p) { p.hidden = (" " + p.getAttribute("data-pane") + " ").indexOf(" " + sel.value + " ") < 0; }); }
    if (sel) sel.addEventListener("change", function () { sync(); run(); });
    $$("input,textarea,select", root).forEach(function (i) { if (i !== sel) { i.addEventListener("input", run); i.addEventListener("change", run); } });
    sync(); run();
  }
  var UL = { "מ״מ": "mm", "ס״מ": "cm", "מ׳": "m", "אינץ׳": "in" };
  var PER_LITER = { "מ״מ": 1e6, "ס״מ": 1000, "מ׳": 0.001 };
  function liters(v, u) { return PER_LITER[u] ? ["In liters: " + ltr(fmt(v / PER_LITER[u]))] : []; }

  function cube(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, x = val(root, "[data-v]");
      if (!(x > 0)) return bad(out, "Enter a number greater than zero.");
      var a = m === "vol" ? Math.cbrt(x) : m === "area" ? Math.sqrt(x / 6) : x, v = a * a * a;
      show(out, "g17-ok", "<p><b>Side: " + ltr(fmt(a)) + " " + (UL[u] || u) + " ; Volume: " + ltr(fmt(v)) + " " + (UL[u] || u) + "³</b></p>" + list(["Calculation: " + ltr("V = a³ = " + fmt(a) + "³ = " + fmt(v))].concat(liters(v, u), ["Surface area: " + ltr("6a² = " + fmt(6 * a * a)) + " " + (UL[u] || u) + "²", "Face diagonal: " + ltr(fmt(a * Math.SQRT2)) + " ; Cube diagonal: " + ltr(fmt(a * Math.sqrt(3))), "Total edge length: " + ltr(fmt(12 * a))])));
    });
  }
  function cone(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, x = val(root, "[data-r]"), h = val(root, "[data-h]");
      if (!(x > 0 && h > 0)) return bad(out, "Enter numbers greater than zero.");
      var r = m === "d" ? x / 2 : x, v = Math.PI * r * r * h / 3, l = Math.sqrt(r * r + h * h), lat = Math.PI * r * l;
      show(out, "g17-ok", "<p><b>Cone volume: " + ltr(fmt(v)) + " " + (UL[u] || u) + "³</b></p>" + list(["Calculation: " + ltr("V = π·" + fmt(r) + "²·" + fmt(h) + "/3 = " + fmt(v))].concat(liters(v, u), ["Slant height: " + ltr(fmt(l)) + " " + (UL[u] || u), "Lateral surface area: " + ltr(fmt(lat)) + " " + (UL[u] || u) + "²", "Total surface area: " + ltr(fmt(lat + Math.PI * r * r)) + " " + (UL[u] || u) + "²"])));
    });
  }
  function prism(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, h = val(root, "[data-h]"), a = val(root, "[data-a]"), B, per = null, how;
      if (m === "tri") { var th = val(root, "[data-th]"); if (!(a > 0 && th > 0)) return bad(out, "Enter the side and height of the triangle."); B = a * th / 2; how = fmt(a) + " × " + fmt(th) + " / 2"; }
      else if (m === "right") { var b = val(root, "[data-b]"); if (!(a > 0 && b > 0)) return bad(out, "Enter the two legs."); B = a * b / 2; per = a + b + Math.sqrt(a * a + b * b); how = fmt(a) + " × " + fmt(b) + " / 2"; }
      else if (m === "poly") { var n = val(root, "[data-sides]"); if (!(a > 0 && n >= 3 && n === Math.floor(n) && n <= 100)) return bad(out, "Enter the side length and the number of sides (3 to 100)."); B = n * a * a / (4 * Math.tan(Math.PI / n)); per = n * a; how = n + " × " + fmt(a) + "² / (4·tan(180°/" + n + "))"; }
      else { B = val(root, "[data-base]"); if (!(B > 0)) return bad(out, "Enter the base area."); how = fmt(B); }
      if (!(h > 0)) return bad(out, "Enter the height of the prism.");
      var v = B * h, items = ["Base area: " + ltr(how + " = " + fmt(B)), "Volume: " + ltr("V = B·h = " + fmt(B) + " × " + fmt(h) + " = " + fmt(v))].concat(liters(v, u));
      if (per !== null) items.push("Lateral surface area: " + ltr(fmt(per * h)) + " ; Total surface area: " + ltr(fmt(per * h + 2 * B)) + " " + (UL[u] || u) + "²");
      show(out, "g17-ok", "<p><b>Prism volume: " + ltr(fmt(v)) + " " + (UL[u] || u) + "³</b></p>" + list(items));
    });
  }
  function parseNums(text) { return String(text).split(/[\s;,]+/).filter(Boolean).map(Number); }
  function parsePairs(text) {
    return String(text).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { return l.split(/[\s;,:]+/).map(Number); });
  }
  function average(values, weights) {
    var sw = 0, s = 0;
    values.forEach(function (v, i) { var w = weights ? weights[i] : 1; s += v * w; sw += w; });
    return { mean: s / sw, sum: s, weight: sw };
  }
  function avg(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      if ($("[data-mode]", root).value === "weighted") {
        var p = parsePairs($("[data-pairs]", root).value);
        if (!p.length || p.some(function (x) { return x.length !== 2 || !isFinite(x[0]) || !(x[1] >= 0); })) return bad(out, "On each line type a score followed by its weight, for example: 90 3");
        var w = average(p.map(function (x) { return x[0]; }), p.map(function (x) { return x[1]; }));
        if (!(w.weight > 0)) return bad(out, "The total of the weights must be greater than zero.");
        return show(out, "g17-ok", "<p><b>Weighted average: " + ltr(fmt(w.mean)) + "</b></p>" + list(["Sum of the products: " + ltr(fmt(w.sum)), "Total of the weights: " + ltr(fmt(w.weight))]));
      }
      var n = parseNums($("[data-list]", root).value);
      if (!n.length || n.some(function (x) { return !isFinite(x); })) return bad(out, "Enter numbers separated by spaces, commas or new lines.");
      var a = average(n), sorted = n.slice().sort(function (x, y) { return x - y; }), k = sorted.length;
      var med = k % 2 ? sorted[(k - 1) / 2] : (sorted[k / 2 - 1] + sorted[k / 2]) / 2;
      show(out, "g17-ok", "<p><b>Average: " + ltr(fmt(a.mean)) + "</b></p>" + list(["Count of numbers: " + ltr(String(k)), "Sum: " + ltr(fmt(a.sum)), "Median: " + ltr(fmt(med)), "Smallest: " + ltr(fmt(sorted[0])) + " ; Largest: " + ltr(fmt(sorted[k - 1]))]));
    });
  }
  function split(bill, pct, people, round) {
    var tip = bill * pct / 100, total = bill + tip, each = total / people;
    if (round) { each = Math.ceil(each - 1e-9); total = each * people; tip = total - bill; }
    return { tip: tip, total: total, each: each };
  }
  function tipCalc(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var b = val(root, "[data-bill]"), p = val(root, "[data-pct]"), n = val(root, "[data-people]");
      if (!(b > 0)) return bad(out, "Enter the bill amount.");
      if (!(p >= 0 && p <= 100)) return bad(out, "The tip percentage must be between 0 and 100.");
      if (!(n >= 1 && n === Math.floor(n))) return bad(out, "The number of diners must be a whole number, at least 1.");
      var round = $("[data-round]", root).value === "1", r = split(b, p, n, round);
      var money = function (x) { return ltr(fmt(Math.round(x * 100) / 100)) + " ₪"; };
      show(out, "g17-ok", "<p><b>Each person pays: " + money(r.each) + "</b></p>" + list(["Tip: " + money(r.tip) + (round ? " (" + ltr(fmt(Math.round(r.tip / b * 1000) / 10) + "%") + " after rounding)" : ""), "Total with tip: " + money(r.total), "Tip per person: " + money(r.tip / n)]));
    });
  }
  var MAP = { cube: cube, cone: cone, prism: prism, avg: avg, tip: tipCalc };
  $$("[data-g21]").forEach(function (root) { var f = MAP[root.getAttribute("data-g21")]; if (f) f(root); });
})();
