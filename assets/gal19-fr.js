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
  var UM = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
  var UF = ["", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
  var TM = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  var TF = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  var TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingts", "quatre-vingt-dix"];
  var CONST = ["", "", "", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
  function join(parts) {
    if (parts.length > 1) parts[parts.length - 1] = "" + parts[parts.length - 1];
    return parts.join(" ");
  }
  function group(n, fem) {
    var U = fem ? UF : UM, T = fem ? TF : TM, p = [], h = Math.floor(n / 100), r = n % 100;
    if (h === 1) p.push("cent"); else if (h === 2) p.push("deux cents"); else if (h > 2) p.push(UF[h] + " cents");
    if (r >= 20) { p.push(TENS[Math.floor(r / 10)]); if (r % 10) p.push(U[r % 10]); }
    else if (r >= 10) p.push(T[r - 10]);
    else if (r > 0) p.push(U[r]);
    return p;
  }
  function words(n, fem) {
    if (n === 0) return "zéro";
    var parts = [], b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, t = Math.floor(n / 1000) % 1000, r = n % 1000;
    if (b) parts.push(b === 1 ? "milliard" : b === 2 ? "deux milliards" : join(group(b, false)) + " milliards");
    if (m) parts.push(m === 1 ? "million" : m === 2 ? "deux millions" : join(group(m, false)) + " millions");
    if (t) parts.push(t === 1 ? "mille" : t === 2 ? "deux mille" : (t >= 3 && t <= 10) ? CONST[t] + " mille" : join(group(t, false)) + " mille");
    if (r) parts.push(join(group(r, fem)));
    if (parts.length > 1) { var last = parts[parts.length - 1]; if (last.charAt(0) !== "ו") parts[parts.length - 1] = "" + last; }
    return parts.join(" ");
  }
  function numwords(root) {
    var out = $("[data-out]", root);
    function money(n, unit1, unit2, unitN, fem) {
      if (n === 1) return fem ? unit1 + " (une)" : unit1 + " (un)";
      if (n === 2) return fem ? "deux " + unitN : "deux " + unitN;
      return words(n, fem) + " " + unitN;
    }
    function run() {
      var raw = String($("[data-n]", root).value).replace(/[,\s]/g, "").replace("−", "-"), m = $("[data-mode]", root).value;
      if (!/^-?\d+(\.\d+)?$/.test(raw)) { bad(out, "Saisissez un nombre, par exemple 1234 ou 56.75."); return; }
      var neg = raw.charAt(0) === "-"; if (neg) raw = raw.slice(1);
      var ip = raw.split(".")[0].replace(/^0+(?=\d)/, ""), fp = raw.split(".")[1] || "";
      if (ip.length > 12) { bad(out, "L’outil accepte les nombres jusqu’à 999,999,999,999."); return; }
      var n = parseInt(ip, 10), txt;
      if (m === "nis") {
        var ag = parseInt((fp + "00").slice(0, 2), 10);
        txt = n === 0 && ag === 0 ? "zéro shekel" : (n > 0 || ag === 0 ? money(n, "shekel", "", "shekels", false) : "");
        if (n === 0 && ag > 0) txt = "";
        if (ag > 0) txt += (txt ? " et " : "") + money(ag, "agora", "", "agorot", true);
        txt += " seulement";
        if (neg) txt = "moins " + txt;
        show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>À écrire sur un chèque ou une facture : " + esc(Number(ip).toLocaleString("en-US")) + (ag ? "." + (fp + "00").slice(0, 2) : "") + " ₪.</p>");
        return;
      }
      var fem = m === "f"; txt = words(n, fem);
      if (fp) txt += " virgule " + fp.split("").map(function (d) { return d === "0" ? "zéro" : (fem ? UF : UM)[+d]; }).join(" ");
      if (neg) txt = "moins " + txt;
      show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>" + (fem ? "Au féminin, par exemple devant un nom féminin comme heures ou lignes." : "Au masculin, par exemple devant un nom masculin comme jours ou shekels.") + "</p>");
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
        if (a === null || a !== Math.floor(a) || a < 1 || a > 1000) { bad(out, "Saisissez une base entière entre 1 et 1000."); return; }
        var rows = ""; for (var i = 0; i <= 10; i++) rows += "<tr><td>" + sup(a, i) + "</td><td>" + (BigInt(a) ** BigInt(i)).toString() + "</td></tr>";
        show(out, "g17-yes", '<table class="g17-tb"><tr><th>Puissance</th><th>Résultat</th></tr>' + rows + "</table>");
        return;
      }
      if (a === null || n === null) { bad(out, "Saisissez une base et un exposant."); return; }
      if (m === "root") {
        if (n <= 0 || n !== Math.floor(n) || n > 100) { bad(out, "Saisissez un indice de racine entier entre 1 et 100."); return; }
        if (a < 0 && n % 2 === 0) { bad(out, "Un nombre négatif n’a pas de racine d’ordre pair."); return; }
        var rt = a < 0 ? -Math.pow(-a, 1 / n) : Math.pow(a, 1 / n);
        show(out, "g17-yes", '<p class="g17-big">Racine ' + (n === 2 ? "carrée" : n === 3 ? "cubique" : "d’ordre " + n) + " de " + fmt(a) + " est " + fmt(rt) + "</p>" + steps([fmt(rt) + " puissance " + n + " = " + fmt(Math.pow(rt, n)), "Une racine est une puissance d’exposant 1/" + n]));
        return;
      }
      if (n !== Math.floor(n) || Math.abs(n) > 1000) { bad(out, "Saisissez un exposant entier entre -1000 et 1000."); return; }
      if (a === 0 && n < 0) { bad(out, "Division par zéro impossible : 0 à une puissance négative n’est pas défini."); return; }
      var exact = a === Math.floor(a) && Math.abs(a) < 1e6, res, st = [];
      var an = Math.abs(n);
      if (exact && an <= 400) {
        var big = BigInt(a) ** BigInt(an), s = big.toString();
        if (n >= 0) res = s.length > 60 ? s.slice(0, 1) + "." + s.slice(1, 8) + " × 10<sup>" + (s.length - 1) + "</sup> (" + s.length + " chiffres)" : s;
        else res = "1 ÷ " + (s.length > 40 ? "10<sup>" + (s.length - 1) + "</sup> environ" : s) + " ≈ " + (Math.pow(a, n) < 1e-6 ? Math.pow(a, n).toExponential(4) : fmt(Math.pow(a, n)));
      } else { var v = Math.pow(a, n); res = !isFinite(v) ? "trop grand pour être affiché" : (Math.abs(v) >= 1e15 || (v !== 0 && Math.abs(v) < 1e-6) ? v.toExponential(6) : String(Math.round(v * 1e9) / 1e9)); }
      if (n === 0) st = [sup(fmt(a), 0) + " = 1, car tout nombre (non nul) à la puissance zéro vaut 1"];
      else if (n > 0 && n <= 6) st = [fmt(a) + " × " + Array(n).fill("(" + fmt(a) + ")").slice(1).join(" × ") + " = " + res].map(function (x) { return n === 1 ? fmt(a) + " à la puissance 1 est le nombre lui-même" : x; });
      else if (n < 0) st = [sup(fmt(a), n) + " = 1 ÷ " + sup(fmt(a), an), "Une puissance négative est l’inverse de la puissance positive"];
      else st = [sup(fmt(a), n) + " : on multiplie " + fmt(a) + " par lui-même, soit " + n + " facteurs"];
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
        if (n === null || n !== Math.floor(n) || n < 1 || n > 3999) { bad(out, "Saisissez un nombre entier entre 1 et 3999."); return; }
        var parts = []; RV.forEach(function (p) { var k = 0; while (n >= p[0]) { n -= p[0]; k++; } if (k) parts.push(p[1] + (k > 1 ? " × " + k : "")); });
        var nn = val(root, "[data-n]");
        show(out, "g17-yes", '<p class="g17-big" dir="ltr">' + toRoman(nn) + "</p><p>" + nn + " en chiffres romains.</p>" + steps(["On décompose le nombre par valeurs : " + parts.join(" + ")]));
      } else {
        var s = String($("[data-r]", root).value).toUpperCase().replace(/\s/g, "");
        if (!/^[IVXLCDM]+$/.test(s)) { bad(out, "Saisissez uniquement des lettres romaines : I V X L C D M."); return; }
        var k = fromRoman(s);
        if (k < 1 || k > 3999 || toRoman(k) !== s) { bad(out, "La suite n’est pas écrite correctement. La forme correcte de " + k + " est " + toRoman(k) + "."); return; }
        show(out, "g17-yes", '<p class="g17-big">' + s + " = " + k + "</p>" + steps(["On lit de gauche à droite", "Un petit signe placé avant un grand se soustrait, sinon on additionne", "La somme est " + k]));
      }
    }
    modeSwitch(root, run);
  }

  /* ---- נפח כדור ---- */
  function sphere(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, v = val(root, "[data-v]"), u = $("[data-u]", root).value, r;
      if (v === null || v <= 0) { bad(out, "Saisissez un nombre supérieur à zéro."); return; }
      if (m === "r") r = v; else if (m === "d") r = v / 2; else if (m === "vol") r = Math.cbrt(3 * v / (4 * Math.PI)); else r = Math.sqrt(v / (4 * Math.PI));
      var V = 4 / 3 * Math.PI * r * r * r, A = 4 * Math.PI * r * r;
      show(out, "g17-yes", '<p class="g17-big">Volume de la sphère : ' + fmt(V) + " " + u + "<sup>3</sup></p><p>Rayon : " + fmt(r) + " · Diamètre : " + fmt(2 * r) + " · Aire de la surface : " + fmt(A) + " " + u + "<sup>2</sup></p>" +
        '<div class="g17-svg"><svg viewBox="0 0 200 140" role="img" aria-label="Sphère"><circle cx="100" cy="70" r="55" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><ellipse cx="100" cy="70" rx="55" ry="15" fill="none" stroke="#0a5cff" stroke-dasharray="5 4"/><line x1="100" y1="70" x2="155" y2="70" stroke="#d92d20" stroke-width="3"/><text x="127" y="64" font-size="14" fill="#14213d">r</text></svg></div>' +
        steps(["Volume = 4/3 × π × r³", "4/3 × π × " + fmt(r) + "³ = " + fmt(V), "Aire de la surface = 4 × π × r² = " + fmt(A)]));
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
        html = '<p class="g17-big">' + six.join(" · ") + "</p><p>Le numéro complémentaire : " + st + "</p>";
      } else if (m === "pin") {
        var d = val(root, "[data-len]");
        if (d === null || d !== Math.floor(d) || d < 1 || d > 20) { bad(out, "Saisissez une longueur entre 1 et 20 chiffres."); return; }
        html = '<p class="g17-big" dir="ltr">' + pick(0, 9, d, false).join("") + "</p><p>Code de " + d + " chiffres.</p>";
      } else {
        var lo = val(root, "[data-min]"), hi = val(root, "[data-max]"), c = val(root, "[data-cnt]"), u = $("[data-uniq]", root).checked, so = $("[data-sort]", root).checked;
        if (lo === null || hi === null || c === null || lo !== Math.floor(lo) || hi !== Math.floor(hi) || c !== Math.floor(c)) { bad(out, "Saisissez des nombres entiers dans tous les champs."); return; }
        if (hi < lo) { bad(out, "Le nombre maximal doit être supérieur ou égal au minimal."); return; }
        if (Math.abs(lo) > 1e9 || Math.abs(hi) > 1e9) { bad(out, "La plage maximale va de moins un milliard à un milliard."); return; }
        if (c < 1 || c > 1000) { bad(out, "Quantité de nombres : entre 1 et 1000."); return; }
        if (u && c > hi - lo + 1) { bad(out, "Impossible de tirer " + c + " nombres différents dans une plage de " + (hi - lo + 1) + " nombres seulement."); return; }
        var r = pick(lo, hi, c, u); if (so) r.sort(function (a, b) { return a - b; });
        html = c === 1 ? '<p class="g17-big">' + r[0] + "</p><p>Nombre aléatoire entre " + lo + " et " + hi + ".</p>" : '<p class="g17-big">' + r.join(", ") + "</p><p>" + c + " nombres entre " + lo + " et " + hi + (u ? ", sans répétition" : "") + ".</p>";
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
