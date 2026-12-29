(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var s = String(v).trim().replace(",", "."); if (s === "") return null; var n = Number(s); return isFinite(n) ? n : null; };
  var fmt = function (n) { if (!isFinite(n)) return "Grande demais"; if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6)) return n.toExponential(4); return String(Math.round(n * 1e4) / 1e4); };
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
  var PER_LITER = { "mm": 1e6, "cm": 1000, "m": 0.001 };
  function liters(v, u) { return PER_LITER[u] ? ["Em litros: " + ltr(fmt(v / PER_LITER[u]))] : []; }

  function cube(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, x = val(root, "[data-v]");
      if (!(x > 0)) return bad(out, "Digite um número maior que zero.");
      var a = m === "vol" ? Math.cbrt(x) : m === "area" ? Math.sqrt(x / 6) : x, v = a * a * a;
      show(out, "g17-ok", "<p><b>Aresta: " + ltr(fmt(a)) + " " + u + "; volume: " + ltr(fmt(v)) + " " + u + "³</b></p>" + list(["Cálculo: " + ltr("V = a³ = " + fmt(a) + "³ = " + fmt(v))].concat(liters(v, u), ["Área total: " + ltr("6a² = " + fmt(6 * a * a)) + " " + u + "²", "Diagonal de uma face: " + ltr(fmt(a * Math.SQRT2)) + "; diagonal do cubo: " + ltr(fmt(a * Math.sqrt(3))), "Soma de todas as arestas: " + ltr(fmt(12 * a))])));
    });
  }
  function cone(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, x = val(root, "[data-r]"), h = val(root, "[data-h]");
      if (!(x > 0 && h > 0)) return bad(out, "Digite números maiores que zero.");
      var r = m === "d" ? x / 2 : x, v = Math.PI * r * r * h / 3, l = Math.sqrt(r * r + h * h), lat = Math.PI * r * l;
      show(out, "g17-ok", "<p><b>Volume do cone: " + ltr(fmt(v)) + " " + u + "³</b></p>" + list(["Cálculo: " + ltr("V = π·" + fmt(r) + "²·" + fmt(h) + "/3 = " + fmt(v))].concat(liters(v, u), ["Geratriz: " + ltr(fmt(l)) + " " + u, "Área lateral: " + ltr(fmt(lat)) + " " + u + "²", "Área total: " + ltr(fmt(lat + Math.PI * r * r)) + " " + u + "²"])));
    });
  }
  function prism(root) {
    var out = $("[data-out]", root);
    modeSwitch(root, function () {
      var m = $("[data-mode]", root).value, u = $("[data-u]", root).value, h = val(root, "[data-h]"), a = val(root, "[data-a]"), B, per = null, how;
      if (m === "tri") { var th = val(root, "[data-th]"); if (!(a > 0 && th > 0)) return bad(out, "Digite o lado e a altura do triângulo."); B = a * th / 2; how = fmt(a) + " × " + fmt(th) + " / 2"; }
      else if (m === "right") { var b = val(root, "[data-b]"); if (!(a > 0 && b > 0)) return bad(out, "Digite os dois catetos."); B = a * b / 2; per = a + b + Math.sqrt(a * a + b * b); how = fmt(a) + " × " + fmt(b) + " / 2"; }
      else if (m === "poly") { var n = val(root, "[data-sides]"); if (!(a > 0 && n >= 3 && n === Math.floor(n) && n <= 100)) return bad(out, "Digite o lado e o número de lados (de 3 a 100)."); B = n * a * a / (4 * Math.tan(Math.PI / n)); per = n * a; how = n + " × " + fmt(a) + "² / (4·tan(180°/" + n + "))"; }
      else { B = val(root, "[data-base]"); if (!(B > 0)) return bad(out, "Digite a área da base."); how = fmt(B); }
      if (!(h > 0)) return bad(out, "Digite a altura do prisma.");
      var v = B * h, items = ["Área da base: " + ltr(how + " = " + fmt(B)), "Volume: " + ltr("V = B·h = " + fmt(B) + " × " + fmt(h) + " = " + fmt(v))].concat(liters(v, u));
      if (per !== null) items.push("Área lateral: " + ltr(fmt(per * h)) + "; área total: " + ltr(fmt(per * h + 2 * B)) + " " + u + "²");
      show(out, "g17-ok", "<p><b>Volume do prisma: " + ltr(fmt(v)) + " " + u + "³</b></p>" + list(items));
    });
  }
  function frNums(t, re) { return String(t).split(re).filter(Boolean).reduce(function (a, w) { w = w.replace(/,$/, ""); return a.concat(/^-?\d+,\d+$/.test(w) ? [w.replace(",", ".")] : w.split(",")); }, []).filter(Boolean).map(Number); }
  function parseNums(text) { return frNums(text, /[\s;]+/); }
  function parsePairs(text) {
    return String(text).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { return frNums(l, /[\s;:]+/); });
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
        if (!p.length || p.some(function (x) { return x.length !== 2 || !isFinite(x[0]) || !(x[1] >= 0); })) return bad(out, "Em cada linha escreva a nota e depois o peso, por exemplo: 90 3");
        var w = average(p.map(function (x) { return x[0]; }), p.map(function (x) { return x[1]; }));
        if (!(w.weight > 0)) return bad(out, "A soma dos pesos deve ser maior que zero.");
        return show(out, "g17-ok", "<p><b>Média ponderada: " + ltr(fmt(w.mean)) + "</b></p>" + list(["Soma dos produtos: " + ltr(fmt(w.sum)), "Soma dos pesos: " + ltr(fmt(w.weight))]));
      }
      var n = parseNums($("[data-list]", root).value);
      if (!n.length || n.some(function (x) { return !isFinite(x); })) return bad(out, "Digite números separados por espaço, vírgula ou quebra de linha.");
      var a = average(n), sorted = n.slice().sort(function (x, y) { return x - y; }), k = sorted.length;
      var med = k % 2 ? sorted[(k - 1) / 2] : (sorted[k / 2 - 1] + sorted[k / 2]) / 2;
      show(out, "g17-ok", "<p><b>Média: " + ltr(fmt(a.mean)) + "</b></p>" + list(["Quantidade de valores: " + ltr(String(k)), "Soma: " + ltr(fmt(a.sum)), "Mediana: " + ltr(fmt(med)), "Mínimo: " + ltr(fmt(sorted[0])) + "; máximo: " + ltr(fmt(sorted[k - 1]))]));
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
      if (!(b > 0)) return bad(out, "Digite o valor da conta.");
      if (!(p >= 0 && p <= 100)) return bad(out, "A gorjeta deve estar entre 0 e 100%.");
      if (!(n >= 1 && n === Math.floor(n))) return bad(out, "O número de pessoas deve ser um inteiro, no mínimo 1.");
      var round = $("[data-round]", root).value === "1", r = split(b, p, n, round);
      var money = function (x) { return ltr(fmt(Math.round(x * 100) / 100)) + " ₪"; };
      show(out, "g17-ok", "<p><b>Cada um paga: " + money(r.each) + "</b></p>" + list(["Gorjeta: " + money(r.tip) + (round ? " (" + ltr(fmt(Math.round(r.tip / b * 1000) / 10) + "%") + " após o arredondamento)" : ""), "Total com gorjeta: " + money(r.total), "Gorjeta por pessoa: " + money(r.tip / n)]));
    });
  }
  var MAP = { cube: cube, cone: cone, prism: prism, avg: avg, tip: tipCalc };
  $$("[data-g21]").forEach(function (root) { var f = MAP[root.getAttribute("data-g21")]; if (f) f(root); });
})();
