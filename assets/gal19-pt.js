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
  var U = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
  var TENS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
  var HUND = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
  /* fem: gênero feminino (uma, duas, duzentas) */
  function one(n, fem) {
    if (fem && n === 1) return "uma";
    if (fem && n === 2) return "duas";
    return U[n];
  }
  function group(n, fem) {
    if (n === 100) return "cem";
    var p = [], h = Math.floor(n / 100), r = n % 100;
    if (h) p.push(fem && h > 1 ? HUND[h].replace(/os$/, "as") : HUND[h]);
    if (r >= 20) p.push(TENS[Math.floor(r / 10)] + (r % 10 ? " e " + one(r % 10, fem) : ""));
    else if (r > 0) p.push(one(r, fem));
    return p.join(" e ");
  }
  /* "e" antes do último grupo quando é menor que 100 ou uma centena exata */
  function link(r) { while (r && r % 1000 === 0) r /= 1000; return r < 100 || (r < 1000 && r % 100 === 0) ? " e " : " "; }
  function upToMillion(n, fem) {
    var t = Math.floor(n / 1000), r = n % 1000, head = t ? (t === 1 ? "mil" : group(t, fem) + " mil") : "";
    if (!r) return head;
    return head ? head + link(r) + group(r, fem) : group(r, fem);
  }
  function upToBillions(n, fem) {
    var m = Math.floor(n / 1e6), r = n % 1000000;
    var b = Math.floor(m / 1000), mm = m % 1000, parts = [];
    if (b) parts.push(b === 1 ? "um bilhão" : group(b, false) + " bilhões");
    if (mm) parts.push(mm === 1 ? "um milhão" : group(mm, false) + " milhões");
    var head = parts.join(mm && (mm < 100 || mm % 100 === 0) ? " e " : " ");
    if (!r) return head;
    return head ? head + link(r) + upToMillion(r, fem) : upToMillion(r, fem);
  }
  function words(n, fem) {
    return n === 0 ? "zero" : upToBillions(n, fem);
  }
  function numwords(root) {
    var out = $("[data-out]", root);
    function money(n, unit1, unitN, fem) {
      var de = n >= 1000000 && n % 1000000 === 0 ? "de " : "";

      return words(n, fem) + " " + de + (n === 1 ? unit1 : unitN);
    }
    function run() {
      var raw = String($("[data-n]", root).value).replace(/[,\s]/g, "").replace("−", "-"), m = $("[data-mode]", root).value;
      if (!/^-?\d+(\.\d+)?$/.test(raw)) { bad(out, "Digite um número, por exemplo 1234 ou 56,75."); return; }
      var neg = raw.charAt(0) === "-"; if (neg) raw = raw.slice(1);
      var ip = raw.split(".")[0].replace(/^0+(?=\d)/, ""), fp = raw.split(".")[1] || "";
      if (ip.length > 12) { bad(out, "A ferramenta aceita números até 999.999.999.999."); return; }
      var n = parseInt(ip, 10), txt;
      if (m === "nis") {
        var ag = parseInt((fp + "00").slice(0, 2), 10);
        txt = n === 0 && ag === 0 ? "zero shekels" : (n > 0 || ag === 0 ? money(n, "shekel", "shekels", false) : "");
        if (n === 0 && ag > 0) txt = "";
        if (ag > 0) txt += (txt ? " com " : "") + money(ag, "agora", "agorot", true);
        txt += " exatamente";
        if (neg) txt = "menos " + txt;
        show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>Para escrever em um cheque ou uma fatura: " + esc(Number(ip).toLocaleString("en-US")) + (ag ? "." + (fp + "00").slice(0, 2) : "") + " ₪.</p>");
        return;
      }
      var fem = m === "f"; txt = words(n, fem);
      if (fp) txt += " ponto " + fp.split("").map(function (d) { return one(+d, fem); }).join(" ");
      if (neg) txt = "menos " + txt;
      show(out, "g17-yes", '<p class="g17-big" data-copy>' + esc(txt) + "</p><p>" + (fem ? "No feminino, por exemplo com um substantivo feminino como horas ou linhas (antes do substantivo)." : "No masculino. Antes de um substantivo masculino, a forma é \"um\" (vinte e um dias).") + "</p>");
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
        if (a === null || a !== Math.floor(a) || a < 1 || a > 1000) { bad(out, "Digite uma base inteira entre 1 e 1000."); return; }
        var rows = ""; for (var i = 0; i <= 10; i++) rows += "<tr><td>" + sup(a, i) + "</td><td>" + (BigInt(a) ** BigInt(i)).toString() + "</td></tr>";
        show(out, "g17-yes", '<table class="g17-tb"><tr><th>Potência</th><th>Resultado</th></tr>' + rows + "</table>");
        return;
      }
      if (a === null || n === null) { bad(out, "Digite uma base e um expoente."); return; }
      if (m === "root") {
        if (n <= 0 || n !== Math.floor(n) || n > 100) { bad(out, "Digite um índice de raiz inteiro entre 1 e 100."); return; }
        if (a < 0 && n % 2 === 0) { bad(out, "Um número negativo não tem raiz de ordem par."); return; }
        var rt = a < 0 ? -Math.pow(-a, 1 / n) : Math.pow(a, 1 / n);
        show(out, "g17-yes", '<p class="g17-big">Raiz ' + (n === 2 ? "quadrada" : n === 3 ? "cúbica" : "de ordem " + n) + " de " + fmt(a) + " é " + fmt(rt) + "</p>" + steps([fmt(rt) + " elevado a " + n + " = " + fmt(Math.pow(rt, n)), "Uma raiz é uma potência de expoente 1/" + n]));
        return;
      }
      if (n !== Math.floor(n) || Math.abs(n) > 1000) { bad(out, "Digite um expoente inteiro entre -1000 e 1000."); return; }
      if (a === 0 && n < 0) { bad(out, "Não se pode dividir por zero: 0 elevado a uma potência negativa não está definido."); return; }
      var exact = a === Math.floor(a) && Math.abs(a) < 1e6, res, st = [];
      var an = Math.abs(n);
      if (exact && an <= 400) {
        var big = BigInt(a) ** BigInt(an), s = big.toString();
        if (n >= 0) res = s.length > 60 ? s.slice(0, 1) + "." + s.slice(1, 8) + " × 10<sup>" + (s.length - 1) + "</sup> (" + s.length + " algarismos)" : s;
        else res = "1 ÷ " + (s.length > 40 ? "10<sup>" + (s.length - 1) + "</sup> aprox." : s) + " ≈ " + (Math.pow(a, n) < 1e-6 ? Math.pow(a, n).toExponential(4) : fmt(Math.pow(a, n)));
      } else { var v = Math.pow(a, n); res = !isFinite(v) ? "grande demais para mostrar" : (Math.abs(v) >= 1e15 || (v !== 0 && Math.abs(v) < 1e-6) ? v.toExponential(6) : String(Math.round(v * 1e9) / 1e9)); }
      if (n === 0) st = [sup(fmt(a), 0) + " = 1, porque todo número (diferente de zero) elevado a zero é 1"];
      else if (n > 0 && n <= 6) st = [fmt(a) + " × " + Array(n).fill("(" + fmt(a) + ")").slice(1).join(" × ") + " = " + res].map(function (x) { return n === 1 ? fmt(a) + " elevado a 1 é o mesmo número" : x; });
      else if (n < 0) st = [sup(fmt(a), n) + " = 1 ÷ " + sup(fmt(a), an), "Uma potência negativa é o inverso da potência positiva"];
      else st = [sup(fmt(a), n) + ": multiplica-se " + fmt(a) + " por si mesmo, ou seja, " + n + " fatores"];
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
        if (n === null || n !== Math.floor(n) || n < 1 || n > 3999) { bad(out, "Digite um número inteiro entre 1 e 3999."); return; }
        var parts = []; RV.forEach(function (p) { var k = 0; while (n >= p[0]) { n -= p[0]; k++; } if (k) parts.push(p[1] + (k > 1 ? " × " + k : "")); });
        var nn = val(root, "[data-n]");
        show(out, "g17-yes", '<p class="g17-big" dir="ltr">' + toRoman(nn) + "</p><p>" + nn + " em números romanos.</p>" + steps(["Decompõe-se o número por valores: " + parts.join(" + ")]));
      } else {
        var s = String($("[data-r]", root).value).toUpperCase().replace(/\s/g, "");
        if (!/^[IVXLCDM]+$/.test(s)) { bad(out, "Digite somente letras romanas: I V X L C D M."); return; }
        var k = fromRoman(s);
        if (k < 1 || k > 3999 || toRoman(k) !== s) { bad(out, "A sequência não está bem escrita. A forma correta de " + k + " é " + toRoman(k) + "."); return; }
        show(out, "g17-yes", '<p class="g17-big">' + s + " = " + k + "</p>" + steps(["Lê-se da esquerda para a direita", "Um sinal menor antes de um maior subtrai; caso contrário, soma", "A soma é " + k]));
      }
    }
    modeSwitch(root, run);
  }

  /* ---- נפח כדור ---- */
  function sphere(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, v = val(root, "[data-v]"), u = $("[data-u]", root).value, r;
      if (v === null || v <= 0) { bad(out, "Digite um número maior que zero."); return; }
      if (m === "r") r = v; else if (m === "d") r = v / 2; else if (m === "vol") r = Math.cbrt(3 * v / (4 * Math.PI)); else r = Math.sqrt(v / (4 * Math.PI));
      var V = 4 / 3 * Math.PI * r * r * r, A = 4 * Math.PI * r * r;
      show(out, "g17-yes", '<p class="g17-big">Volume da esfera: ' + fmt(V) + " " + u + "<sup>3</sup></p><p>Raio: " + fmt(r) + "  · Diâmetro: " + fmt(2 * r) + "  · Área da superfície: " + fmt(A) + " " + u + "<sup>2</sup></p>" +
        '<div class="g17-svg"><svg viewBox="0 0 200 140" role="img" aria-label="Esfera"><circle cx="100" cy="70" r="55" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><ellipse cx="100" cy="70" rx="55" ry="15" fill="none" stroke="#0a5cff" stroke-dasharray="5 4"/><line x1="100" y1="70" x2="155" y2="70" stroke="#d92d20" stroke-width="3"/><text x="127" y="64" font-size="14" fill="#14213d">r</text></svg></div>' +
        steps(["Volume = 4/3 × π × r³", "4/3 × π × " + fmt(r) + "³ = " + fmt(V), "Área da superfície = 4 × π × r² = " + fmt(A)]));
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
        html = '<p class="g17-big">' + six.join(" · ") + "</p><p>O número forte: " + st + "</p>";
      } else if (m === "pin") {
        var d = val(root, "[data-len]");
        if (d === null || d !== Math.floor(d) || d < 1 || d > 20) { bad(out, "Digite um comprimento entre 1 e 20 algarismos."); return; }
        html = '<p class="g17-big" dir="ltr">' + pick(0, 9, d, false).join("") + "</p><p>Código de " + d + " algarismos.</p>";
      } else {
        var lo = val(root, "[data-min]"), hi = val(root, "[data-max]"), c = val(root, "[data-cnt]"), u = $("[data-uniq]", root).checked, so = $("[data-sort]", root).checked;
        if (lo === null || hi === null || c === null || lo !== Math.floor(lo) || hi !== Math.floor(hi) || c !== Math.floor(c)) { bad(out, "Digite números inteiros em todos os campos."); return; }
        if (hi < lo) { bad(out, "O número máximo deve ser maior ou igual ao mínimo."); return; }
        if (Math.abs(lo) > 1e9 || Math.abs(hi) > 1e9) { bad(out, "O intervalo máximo vai de menos um bilhão a um bilhão."); return; }
        if (c < 1 || c > 1000) { bad(out, "Quantidade de números: entre 1 e 1000."); return; }
        if (u && c > hi - lo + 1) { bad(out, "Não é possível sortear " + c + " números diferentes de um intervalo de apenas " + (hi - lo + 1) + " números."); return; }
        var r = pick(lo, hi, c, u); if (so) r.sort(function (a, b) { return a - b; });
        html = c === 1 ? '<p class="g17-big">' + r[0] + "</p><p>Número aleatório entre " + lo + " e " + hi + ".</p>" : '<p class="g17-big">' + r.join(", ") + "</p><p>" + c + " números entre " + lo + " e " + hi + (u ? ", sem repetir" : "") + ".</p>";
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
