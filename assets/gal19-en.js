(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 1000) / 1000); };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function bad(out, msg) { show(out, "g17-bad", msg); }
  function val(root, sel) { var el = $(sel, root); return el ? num(el.value) : null; }
  function steps(list) { return "<ol>" + list.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>"; }
  function modeSwitch(root, run) {
    var sel = $("[data-mode]", root);
    function sync() { if (!sel) return; $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== sel.value; }); }
    if (sel) sel.addEventListener("change", function () { sync(); run(); });
    $$("input,textarea,select", root).forEach(function (i) { if (i !== sel) { i.addEventListener("input", run); i.addEventListener("change", run); } });
    sync(); run();
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* ---- מספר למילים ---- */
  var UM = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  var UF = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  var TM = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  var TF = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  var TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  var CONST = ["", "", "", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  function join(parts) {
    if (parts.length > 1) parts[parts.length - 1] = "and " + parts[parts.length - 1];
    return parts.join(" ");
  }
  function group(n, fem) {
    var U = fem ? UF : UM, T = fem ? TF : TM, p = [], h = Math.floor(n / 100), r = n % 100;
    if (h === 1) p.push("one hundred"); else if (h === 2) p.push("two hundred"); else if (h > 2) p.push(UF[h] + " hundred");
    if (r >= 20) { p.push(TENS[Math.floor(r / 10)]); if (r % 10) p.push(U[r % 10]); }
    else if (r >= 10) p.push(T[r - 10]);
    else if (r > 0) p.push(U[r]);
    return p;
  }
  function words(n, fem) {
    if (n === 0) return "zero";
    var parts = [], b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, t = Math.floor(n / 1000) % 1000, r = n % 1000;
    if (b) parts.push(b === 1 ? "one billion" : b === 2 ? "two billion" : join(group(b, false)) + " billion");
    if (m) parts.push(m === 1 ? "one million" : m === 2 ? "two million" : join(group(m, false)) + " million");
    if (t) parts.push(t === 1 ? "one thousand" : t === 2 ? "two thousand" : (t >= 3 && t <= 10) ? CONST[t] + " thousand" : join(group(t, false)) + " thousand");
    if (r) parts.push(join(group(r, fem)));
    if (parts.length > 1) { var last = parts[parts.length - 1]; if (last.charAt(0) !== "a") parts[parts.length - 1] = "and " + last; }
    return parts.join(" ");
  }
  function numwords(root) {
    var out = $("[data-out]", root);
    function money(n, unit1, unit2, unitN, fem) {
      if (n === 1) return fem ? unit1 + " one" : unit1 + " one";
      if (n === 2) return fem ? "two " + unitN : "two " + unitN;
      return words(n, fem) + " " + unitN;
    }
    function run() {
      var raw = String($("[data-n]", root).value).replace(/[,\s]/g, "").replace("−", "-"), m = $("[data-mode]", root).value;
      if (!/^-?\d+(\.\d+)?$/.test(raw)) { bad(out, "Enter a number, for example 1234 or 56.75."); return; }
      var neg = raw.charAt(0) === "-"; if (neg) raw = raw.slice(1);
      var ip = raw.split(".")[0].replace(/^0+(?=\d)/, ""), fp = raw.split(".")[1] || "";
      if (ip.length > 12) { bad(out, "The tool accepts numbers up to 999,999,999,999."); return; }
      var n = parseInt(ip, 10), txt;
      if (m === "nis") {
        var ag = parseInt((fp + "00").slice(0, 2), 10);
        txt = n === 0 && ag === 0 ? "zero shekels" : (n > 0 || ag === 0 ? money(n, "shekel", "", "shekels", false) : "");
        if (n === 0 && ag > 0) txt = "";
        if (ag > 0) txt += (txt ? " and " : "") + money(ag, "agora", "", "agorot", true);
        txt += " only";
        if (neg) txt = "minus " + txt;
        show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>To write on a check or invoice: " + esc(Number(ip).toLocaleString("en-US")) + (ag ? "." + (fp + "00").slice(0, 2) : "") + " NIS.</p>");
        return;
      }
      var fem = m === "f"; txt = words(n, fem);
      if (fp) txt += " point " + fp.split("").map(function (d) { return d === "0" ? "zero" : (fem ? UF : UM)[+d]; }).join(" ");
      if (neg) txt = "minus " + txt;
      show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>" + (fem ? "Feminine form (Hebrew grammar), for example before nouns like hours or lines." : "Masculine form (Hebrew grammar), for example before nouns like days or shekels.") + "</p>");
    }
    modeSwitch(root, run);
  }

  /* ---- חזקות ---- */
  function powers(root) {
    var out = $("[data-out]", root);
    var sup = function (a, n) { return a + "<sup>" + n + "</sup>"; };
    function run() {
      var m = $("[data-mode]", root).value, a = val(root, "[data-a]"), n = val(root, "[data-n]");
      if (m === "tbl") {
        if (a === null || a !== Math.floor(a) || a < 1 || a > 1000) { bad(out, "Enter a whole base between 1 and 1000."); return; }
        var rows = ""; for (var i = 0; i <= 10; i++) rows += "<tr><td>" + sup(a, i) + "</td><td>" + (BigInt(a) ** BigInt(i)).toString() + "</td></tr>";
        show(out, "g17-yes", '<table class="g17-tb"><tr><th>Power</th><th>Result</th></tr>' + rows + "</table>");
        return;
      }
      if (a === null || n === null) { bad(out, "Enter a base and an exponent."); return; }
      if (m === "root") {
        if (n <= 0 || n !== Math.floor(n) || n > 100) { bad(out, "Enter a whole root degree between 1 and 100."); return; }
        if (a < 0 && n % 2 === 0) { bad(out, "A negative number has no even-degree root."); return; }
        var rt = a < 0 ? -Math.pow(-a, 1 / n) : Math.pow(a, 1 / n);
        show(out, "g17-yes", '<p class="g17-big">The ' + (n === 2 ? "square root" : n === 3 ? "cube root" : "root of degree " + n) + " of " + fmt(a) + " is " + fmt(rt) + "</p>" + steps([fmt(rt) + " to the power of " + n + " = " + fmt(Math.pow(rt, n)), "A root is a power with exponent 1/" + n]));
        return;
      }
      if (n !== Math.floor(n) || Math.abs(n) > 1000) { bad(out, "Enter a whole exponent between -1000 and 1000."); return; }
      if (a === 0 && n < 0) { bad(out, "You cannot divide by zero: 0 to a negative power is undefined."); return; }
      var exact = a === Math.floor(a) && Math.abs(a) < 1e6, res, st = [];
      var an = Math.abs(n);
      if (exact && an <= 400) {
        var big = BigInt(a) ** BigInt(an), s = big.toString();
        if (n >= 0) res = s.length > 60 ? s.slice(0, 1) + "." + s.slice(1, 8) + " × 10<sup>" + (s.length - 1) + "</sup> (" + s.length + " digits)" : s;
        else res = "1 ÷ " + (s.length > 40 ? "10<sup>" + (s.length - 1) + "</sup> approximately" : s) + " ≈ " + (Math.pow(a, n) < 1e-6 ? Math.pow(a, n).toExponential(4) : fmt(Math.pow(a, n)));
      } else { var v = Math.pow(a, n); res = !isFinite(v) ? "Too large to display" : (Math.abs(v) >= 1e15 || (v !== 0 && Math.abs(v) < 1e-6) ? v.toExponential(6) : String(Math.round(v * 1e9) / 1e9)); }
      if (n === 0) st = [sup(fmt(a), 0) + " = 1, because any number (other than zero) to the power of zero is 1"];
      else if (n > 0 && n <= 6) st = [fmt(a) + " × " + Array(n).fill("(" + fmt(a) + ")").slice(1).join(" × ") + " = " + res].map(function (x) { return n === 1 ? fmt(a) + " to the power of 1 is the number itself" : x; });
      else if (n < 0) st = [sup(fmt(a), n) + " = 1 ÷ " + sup(fmt(a), an), "A negative power is the reciprocal of the positive power"];
      else st = [sup(fmt(a), n) + ": multiply " + fmt(a) + " by itself " + n + " times"];
      show(out, "g17-yes", '<p class="g17-big">' + sup(fmt(a), fmt(n)) + " = " + res + "</p>" + steps(st));
    }
    modeSwitch(root, run);
  }

  /* ---- מספרים רומיים ---- */
  var RV = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  function toRoman(n) { var s = ""; RV.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function fromRoman(s) {
    var v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, t = 0, i;
    for (i = 0; i < s.length; i++) { var c = v[s[i]], nx = v[s[i + 1]] || 0; t += c < nx ? -c : c; }
    return t;
  }
  function roman(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value;
      if (m === "toR") {
        var n = val(root, "[data-n]");
        if (n === null || n !== Math.floor(n) || n < 1 || n > 3999) { bad(out, "Enter a whole number between 1 and 3999."); return; }
        var parts = []; RV.forEach(function (p) { var k = 0; while (n >= p[0]) { n -= p[0]; k++; } if (k) parts.push(p[1] + (k > 1 ? " × " + k : "")); });
        var nn = val(root, "[data-n]");
        show(out, "g17-yes", '<p class="g17-big" dir="ltr">' + toRoman(nn) + "</p><p>" + nn + " in Roman numerals.</p>" + steps(["Break the number down by value: " + parts.join(" + ")]));
      } else {
        var s = String($("[data-r]", root).value).toUpperCase().replace(/\s/g, "");
        if (!/^[IVXLCDM]+$/.test(s)) { bad(out, "Enter Roman letters only: I V X L C D M."); return; }
        var k = fromRoman(s);
        if (k < 1 || k > 3999 || toRoman(k) !== s) { bad(out, "This sequence is not written correctly. The standard form of " + k + " is " + toRoman(k) + "."); return; }
        show(out, "g17-yes", '<p class="g17-big">' + s + " = " + k + "</p>" + steps(["Read from left to right", "A smaller symbol before a larger one is subtracted, otherwise add", "The total is " + k]));
      }
    }
    modeSwitch(root, run);
  }

  /* ---- נפח כדור ---- */
  var UL = { "מ״מ": "mm", "ס״מ": "cm", "מ׳": "m", "אינץ׳": "in" };
  function sphere(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, v = val(root, "[data-v]"), u = $("[data-u]", root).value, r;
      if (v === null || v <= 0) { bad(out, "Enter a number greater than zero."); return; }
      if (m === "r") r = v; else if (m === "d") r = v / 2; else if (m === "vol") r = Math.cbrt(3 * v / (4 * Math.PI)); else r = Math.sqrt(v / (4 * Math.PI));
      var V = 4 / 3 * Math.PI * r * r * r, A = 4 * Math.PI * r * r;
      show(out, "g17-yes", '<p class="g17-big">Sphere volume: ' + fmt(V) + " " + (UL[u] || u) + "<sup>3</sup></p><p>Radius: " + fmt(r) + " · Diameter: " + fmt(2 * r) + " · Surface area: " + fmt(A) + " " + (UL[u] || u) + "<sup>2</sup></p>" +
        '<div class="g17-svg"><svg viewBox="0 0 200 140" role="img" aria-label="Sphere"><circle cx="100" cy="70" r="55" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><ellipse cx="100" cy="70" rx="55" ry="15" fill="none" stroke="#0a5cff" stroke-dasharray="5 4"/><line x1="100" y1="70" x2="155" y2="70" stroke="#d92d20" stroke-width="3"/><text x="127" y="64" font-size="14" fill="#14213d">r</text></svg></div>' +
        steps(["Volume = 4/3 × π × r³", "4/3 × π × " + fmt(r) + "³ = " + fmt(V), "Surface area = 4 × π × r² = " + fmt(A)]));
    }
    modeSwitch(root, run);
  }

  /* ---- מספר אקראי ---- */
  function rnd(max) { var a = new Uint32Array(1), lim = 4294967296 - (4294967296 % max); do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % max; }
  function pick(lo, hi, cnt, uniq) {
    var span = hi - lo + 1, res = [], seen = {};
    while (res.length < cnt) { var x = lo + rnd(span); if (uniq) { if (seen[x]) continue; seen[x] = 1; } res.push(x); }
    return res;
  }
  function random(root) {
    var out = $("[data-out]", root), sel = $("[data-mode]", root);
    function sync() { $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== sel.value; }); }
    function run() {
      var m = sel.value, html;
      if (m === "lotto") {
        var six = pick(1, 37, 6, true).sort(function (a, b) { return a - b; }), st = pick(1, 7, 1, false)[0];
        html = '<p class="g17-big">' + six.join(" · ") + "</p><p>Strong number: " + st + "</p>";
      } else if (m === "pin") {
        var d = val(root, "[data-len]");
        if (d === null || d !== Math.floor(d) || d < 1 || d > 20) { bad(out, "Enter a length between 1 and 20 digits."); return; }
        html = '<p class="g17-big" dir="ltr">' + pick(0, 9, d, false).join("") + "</p><p>A code of " + d + " digits.</p>";
      } else {
        var lo = val(root, "[data-min]"), hi = val(root, "[data-max]"), c = val(root, "[data-cnt]"), u = $("[data-uniq]", root).checked, so = $("[data-sort]", root).checked;
        if (lo === null || hi === null || c === null || lo !== Math.floor(lo) || hi !== Math.floor(hi) || c !== Math.floor(c)) { bad(out, "Enter whole numbers in all fields."); return; }
        if (hi < lo) { bad(out, "The highest number must be greater than or equal to the lowest."); return; }
        if (Math.abs(lo) > 1e9 || Math.abs(hi) > 1e9) { bad(out, "The widest range is minus one billion to one billion."); return; }
        if (c < 1 || c > 1000) { bad(out, "Number of numbers: between 1 and 1000."); return; }
        if (u && c > hi - lo + 1) { bad(out, "Cannot draw " + c + " different numbers from a range of only " + (hi - lo + 1) + " numbers."); return; }
        var r = pick(lo, hi, c, u); if (so) r.sort(function (a, b) { return a - b; });
        html = c === 1 ? '<p class="g17-big">' + r[0] + "</p><p>A random number between " + lo + " and " + hi + ".</p>" : '<p class="g17-big">' + r.join(", ") + "</p><p>" + c + " numbers between " + lo + " and " + hi + (u ? ", no repeats" : "") + ".</p>";
      }
      show(out, "g17-yes", html);
    }
    sel.addEventListener("change", function () { sync(); run(); });
    $("[data-go]", root).addEventListener("click", run);
    sync(); run();
  }

  var map = { numwords: numwords, powers: powers, roman: roman, sphere: sphere, random: random };
  $$("[data-g19]").forEach(function (r) { var f = map[r.getAttribute("data-g19")]; if (f) f(r); });
})();
