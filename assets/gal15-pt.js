(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 100) / 100); };
  function track(name) { try { if (window.gtag) window.gtag("event", name); } catch (e) {} }

  /* ---- בדיקת תו נכה לפי מספר רכב (מאגר פתוח של משרד התחבורה) ---- */
  function tav(root) {
    var inp = $("[data-car]", root), out = $("[data-out]", root);
    var API = "https://data.gov.il/api/3/action/datastore_search?resource_id=c8b9f9c8-4612-4068-934f-d4acd2e3c06e&limit=5&filters=";
    function show(cls, html) { out.className = "g15-out " + cls; out.innerHTML = html; }
    function date(n) { var s = String(n); return s.length === 8 ? s.slice(6) + "." + s.slice(4, 6) + "." + s.slice(0, 4) : s; }
    function run() {
      var v = inp.value.replace(/\D/g, "");
      if (v.length < 5 || v.length > 8) { show("g15-bad", "Digite um número de veículo de 5 a 8 dígitos."); return; }
      show("g15-wait", "Buscando no banco de dados do Ministério dos Transportes...");
      var q = encodeURIComponent(JSON.stringify({ "MISPAR RECHEV": Number(v) }));
      var ac = window.AbortController ? new AbortController() : null, timer = ac && setTimeout(function () { ac.abort(); }, 15000);
      fetch(API + q, ac ? { signal: ac.signal } : {}).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        clearTimeout(timer);
        var rows = (j && j.result && j.result.records) || [];
        track("tav_check");
        if (rows.length) {
          var d = rows[0]["TAARICH HAFAKAT TAG"];
          show("g15-yes", "<b>Encontrado:</b> o veículo " + v + " consta na lista de veículos autorizados a usar a credencial de estacionamento para pessoas com deficiência." + (d ? "<br>Data de emissão da credencial segundo o banco de dados: " + date(d) + "." : ""));
        } else {
          show("g15-no", "<b>Não encontrado:</b> o veículo " + v + " não consta na lista atual do Ministério dos Transportes. Se você trocou de veículo há pouco tempo, é possível que o banco de dados ainda não esteja atualizado.");
        }
      }).catch(function () { clearTimeout(timer); show("g15-bad", "O banco de dados do governo não responde no momento. Tente de novo em um minuto ou consulte o site gov.il."); });
    }
    $("[data-go]", root).addEventListener("click", run);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });
    $("[data-ex]", root).addEventListener("click", function () { inp.value = "1234"; inp.focus(); show("g15-wait", "Este é apenas um exemplo: digite um número de veículo de 5 a 8 dígitos e clique em «Verificar»."); });
  }

  /* ---- קוד מורס ---- */
  var HEB = { "א": ".-", "ב": "-...", "ג": "--.", "ד": "-..", "ה": "---", "ו": ".", "ז": "--..", "ח": "....", "ט": "..-", "י": "..", "כ": "-.-", "ך": "-.-", "ל": ".-..", "מ": "--", "ם": "--", "נ": "-.", "ן": "-.", "ס": "-.-.", "ע": ".---", "פ": ".--.", "ף": ".--.", "צ": ".--", "ץ": ".--", "ק": "--.-", "ר": ".-.", "ש": "...", "ת": "-" };
  var LAT = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", "Ñ": "--.--", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.", "-": "-....-", "@": ".--.-.", ":": "---...", "'": ".----.", "=": "-...-", "+": ".-.-." };
  var REV = {}, REVH = {};
  Object.keys(LAT).forEach(function (k) { REV[LAT[k]] = k; });
  ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"].forEach(function (k) { REVH[HEB[k]] = k; });
  var FIN = { "כ": "ך", "מ": "ם", "נ": "ן", "פ": "ף", "צ": "ץ" };
  function morse(root) {
    var src = $("[data-src]", root), res = $("[data-res]", root), mode = $("[data-mode]", root), ctx = null, stop = false;
    function toMorse(t) {
      return t.normalize("NFC").toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "Ñ").split("\n").map(function (line) {
        return line.split(/\s+/).filter(Boolean).map(function (w) {
          return Array.prototype.map.call(w, function (c) { return HEB[c] || LAT[c] || ""; }).filter(Boolean).join(" ");
        }).join(" / ");
      }).join("\n");
    }
    function fromMorse(t, heb) {
      var map = heb ? REVH : REV;
      t = t.replace(/[•·]/g, ".").replace(/[–—−_]/g, "-");
      return t.split("\n").map(function (line) {
        return line.split(/\s*\/\s*|\s{3,}/).map(function (w) {
          return w.trim().split(/\s+/).filter(Boolean).map(function (s) { return map[s] || "?"; }).join("");
        }).join(" ");
      }).join("\n");
    }
    function conv() {
      var v = src.value, m = mode.value;
      if (m === "to") res.value = toMorse(v);
      else {
        var out = fromMorse(v, m === "fromheb");
        res.value = m === "fromheb" ? out.replace(/([כמנפצ])(?=( |\n|$))/g, function (a) { return FIN[a]; }) : out;
      }
    }
    src.addEventListener("input", conv); mode.addEventListener("change", conv);
    $("[data-swap]", root).addEventListener("click", function () {
      var m = mode.value; src.value = res.value; mode.value = m === "to" ? "fromheb" : "to"; conv();
    });
    $("[data-copy]", root).addEventListener("click", function () {
      try { navigator.clipboard.writeText(res.value); $("[data-msg]", root).textContent = "Copiado."; } catch (e) { res.select(); }
    });
    $("[data-ex]", root).addEventListener("click", function () { mode.value = "to"; src.value = "oi a todos"; conv(); });
    function beep(t0, len) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 600; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.01);
      g.gain.setValueAtTime(0.4, t0 + len - 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      o.start(t0); o.stop(t0 + len);
    }
    $("[data-play]", root).addEventListener("click", function () {
      var code = mode.value === "to" ? res.value : src.value;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !code.trim()) return;
      ctx = ctx || new AC(); stop = false;
      var u = 60 / (num($("[data-wpm]", root).value) || 15) / 50 * 1.2, t = ctx.currentTime + 0.1;
      for (var i = 0; i < code.length; i++) {
        var c = code[i];
        if (c === "." || c === "•") { beep(t, u); t += 2 * u; }
        else if (c === "-" || c === "–") { beep(t, 3 * u); t += 4 * u; }
        else if (c === " ") t += 2 * u;
        else if (c === "/") t += 3 * u;
      }
    });
    $("[data-stop]", root).addEventListener("click", function () { if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } });
    var tb = $("[data-table]", root);
    if (tb) tb.innerHTML = Object.keys(REVH).map(function (c) { return REVH[c]; }).sort().map(function (k) { return "<li><b>" + k + "</b> <span>" + HEB[k] + "</span></li>"; }).join("");
    var tl = $("[data-table-lat]", root);
    if (tl) tl.innerHTML = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789".split("").map(function (k) { return "<li><b>" + k + "</b> <span>" + LAT[k] + "</span></li>"; }).join("");
    conv();
  }

  /* ---- שטח משולש ---- */
  function svgTri(a, b, c) {
    /* a,b,c אורכי צלעות; בסיס c על הציר */
    var x = (b * b + c * c - a * a) / (2 * c), h2 = b * b - x * x;
    if (h2 <= 0) return "";
    var h = Math.sqrt(h2), W = 260, H = 150, m = 16, s = Math.min((W - 2 * m) / Math.max(c, x, c - x, 1e-9, Math.abs(x) + 0, c), (H - 2 * m) / h);
    var minx = Math.min(0, x), maxx = Math.max(c, x), sc = Math.min((W - 2 * m) / (maxx - minx), (H - 2 * m) / h);
    var px = function (v) { return m + (v - minx) * sc; }, py = function (v) { return H - m - v * sc; };
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Desenho do triângulo"><polygon points="' + px(0) + "," + py(0) + " " + px(c) + "," + py(0) + " " + px(x) + "," + py(h) + '" fill="#e8f0ff" stroke="#0a5cff" stroke-width="3"/><line x1="' + px(x) + '" y1="' + py(h) + '" x2="' + px(x) + '" y2="' + py(0) + '" stroke="#e07a00" stroke-dasharray="5 4" stroke-width="2"/></svg>';
  }
  function triangle(root) {
    var out = $("[data-out]", root), mode = $("[data-mode]", root);
    function vis() { $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== mode.value; }); }
    function val(n) { var i = $("[data-" + n + "]", root); return i ? num(i.value) : null; }
    function calc() {
      var m = mode.value, area = null, steps = "", draw = "", ok = true;
      if (m === "bh") {
        var b = val("b"), h = val("h");
        if (b > 0 && h > 0) { area = b * h / 2; steps = "Área = (base × altura) ÷ 2 = (" + fmt(b) + " × " + fmt(h) + ") ÷ 2 = " + fmt(area); draw = svgTri(Math.sqrt(h * h + b * b / 4), Math.sqrt(h * h + b * b / 4), b); } else ok = false;
      } else if (m === "sss") {
        var a1 = val("sa"), b1 = val("sb"), c1 = val("sc");
        if (a1 > 0 && b1 > 0 && c1 > 0) {
          if (a1 + b1 <= c1 || a1 + c1 <= b1 || b1 + c1 <= a1) { out.innerHTML = "<p>Esse triângulo não existe: a soma de dois lados deve ser maior que o terceiro.</p>"; return; }
          var s = (a1 + b1 + c1) / 2; area = Math.sqrt(s * (s - a1) * (s - b1) * (s - c1));
          steps = "Semiperímetro s = " + fmt(s) + ". Área = √[s(s−a)(s−b)(s−c)] = √[" + fmt(s) + "×" + fmt(s - a1) + "×" + fmt(s - b1) + "×" + fmt(s - c1) + "] = " + fmt(area); draw = svgTri(a1, b1, c1);
        } else ok = false;
      } else if (m === "sas") {
        var p = val("p"), q = val("q"), g = val("g");
        if (p > 0 && q > 0 && g > 0 && g < 180) { area = 0.5 * p * q * Math.sin(g * Math.PI / 180); steps = "Área = ½ × " + fmt(p) + " × " + fmt(q) + " × sin(" + fmt(g) + "°) = " + fmt(area); var third = Math.sqrt(p * p + q * q - 2 * p * q * Math.cos(g * Math.PI / 180)); draw = svgTri(q, third, p); } else ok = false;
      } else {
        var x1 = val("x1"), y1 = val("y1"), x2 = val("x2"), y2 = val("y2"), x3 = val("x3"), y3 = val("y3");
        if ([x1, y1, x2, y2, x3, y3].every(function (z) { return z !== null; })) { area = Math.abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2; steps = "Área = |x1(y2−y3) + x2(y3−y1) + x3(y1−y2)| ÷ 2 = " + fmt(area); } else ok = false;
      }
      if (!ok) { out.innerHTML = "<p>Preencha todos os campos com números positivos.</p>"; return; }
      out.innerHTML = '<p class="g15-big">Área do triângulo: ' + fmt(area) + " (unidades quadradas)</p><p>" + steps + "</p>" + (draw ? '<div class="g15-svg">' + draw + "</div>" : "");
      track("triangle_calc");
    }
    mode.addEventListener("change", function () { vis(); calc(); });
    $$("input", root).forEach(function (i) { i.addEventListener("input", calc); });
    vis(); calc();
  }

  /* ---- שטח טרפז ---- */
  function trapezoid(root) {
    var out = $("[data-out]", root), mode = $("[data-mode]", root);
    function vis() { $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== mode.value; }); }
    function val(n) { var i = $("[data-" + n + "]", root); return i ? num(i.value) : null; }
    function draw(a, b, h, off) {
      var W = 280, H = 150, m = 18, minx = Math.min(0, off), maxx = Math.max(a, off + b), sc = Math.min((W - 2 * m) / (maxx - minx), (H - 2 * m) / h);
      var px = function (v) { return m + (v - minx) * sc; }, py = function (v) { return H - m - v * sc; };
      return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Desenho do trapézio"><polygon points="' + px(0) + "," + py(0) + " " + px(a) + "," + py(0) + " " + px(off + b) + "," + py(h) + " " + px(off) + "," + py(h) + '" fill="#e8f0ff" stroke="#0a5cff" stroke-width="3"/><line x1="' + px(off) + '" y1="' + py(h) + '" x2="' + px(off) + '" y2="' + py(0) + '" stroke="#e07a00" stroke-dasharray="5 4" stroke-width="2"/></svg>';
    }
    function calc() {
      var m = mode.value, html = "";
      if (m === "abh") {
        var a = val("a"), b = val("b"), h = val("h");
        if (!(a > 0 && b > 0 && h > 0)) { out.innerHTML = "<p>Digite as duas bases e a altura com números positivos.</p>"; return; }
        var A = (a + b) / 2 * h;
        html = '<p class="g15-big">Área do trapézio: ' + fmt(A) + " (unidades quadradas)</p><p>Área = ((base maior + base menor) ÷ 2) × altura = ((" + fmt(a) + " + " + fmt(b) + ") ÷ 2) × " + fmt(h) + " = " + fmt(A) + "</p><p>Base média do trapézio: " + fmt((a + b) / 2) + "</p>" + '<div class="g15-svg">' + draw(a, b, h, Math.max(0, (a - b) / 2)) + "</div>";
      } else if (m === "legs") {
        var a2 = val("la"), b2 = val("lb"), c2 = val("lc"), d2 = val("ld");
        if (!(a2 > 0 && b2 > 0 && c2 > 0 && d2 > 0)) { out.innerHTML = "<p>Digite os quatro lados com números positivos.</p>"; return; }
        var big = Math.max(a2, b2), small = Math.min(a2, b2), diff = big - small;
        if (diff < 1e-9) { out.innerHTML = "<p>Quando as duas bases são iguais, a figura é um paralelogramo e a altura não pode ser deduzida só pelos lados. Use o cálculo com a altura.</p>"; return; }
        var s2 = (diff + c2 + d2) / 2, t = s2 * (s2 - diff) * (s2 - c2) * (s2 - d2);
        if (t <= 0) { out.innerHTML = "<p>Esse trapézio não existe: os lados não fecham a figura. Confira se as bases e os lados foram digitados corretamente.</p>"; return; }
        var hh = 2 * Math.sqrt(t) / diff, A2 = (a2 + b2) / 2 * hh;
        html = '<p class="g15-big">Área do trapézio: ' + fmt(A2) + " (unidades quadradas)</p><p>Primeiro calcula-se a altura com um triângulo auxiliar de lados " + fmt(diff) + ", " + fmt(c2) + " e " + fmt(d2) + ": altura = " + fmt(hh) + ". Depois, área = ((" + fmt(a2) + " + " + fmt(b2) + ") ÷ 2) × " + fmt(hh) + " = " + fmt(A2) + "</p>";
      } else {
        var A3 = val("area"), a3 = val("sa"), b3 = val("sb");
        if (!(A3 > 0 && a3 > 0 && b3 > 0)) { out.innerHTML = "<p>Digite a área e as duas bases com números positivos.</p>"; return; }
        var h3 = 2 * A3 / (a3 + b3);
        html = '<p class="g15-big">Altura: ' + fmt(h3) + "</p><p>Altura = (2 × área) ÷ (base maior + base menor) = (2 × " + fmt(A3) + ") ÷ (" + fmt(a3) + " + " + fmt(b3) + ") = " + fmt(h3) + "</p>";
      }
      out.innerHTML = html; track("trapezoid_calc");
    }
    mode.addEventListener("change", function () { vis(); calc(); });
    $$("input", root).forEach(function (i) { i.addEventListener("input", calc); });
    vis(); calc();
  }

  /* ---- לוח שנה להדפסה, עם תאריך עברי וחגים ---- */
  var ONES = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"], TENS = ["", "י", "כ", "ל"];
  function gem(n) { if (n === 15) return "ט״ו"; if (n === 16) return "ט״ז"; var s = TENS[Math.floor(n / 10)] + ONES[n % 10]; return s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳"; }
  var HF = typeof Intl !== "undefined" ? new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" }) : null;
  var HM = { Tishri: "Tishrei", Heshvan: "Cheshvan", Kislev: "Kislev", Tevet: "Tevet", Shevat: "Shevat", Adar: "Adar", "Adar I": "Adar I", "Adar II": "Adar II", Nisan: "Nissan", Iyar: "Iyar", Sivan: "Sivan", Tamuz: "Tamuz", Av: "Av", Elul: "Elul" };
  function heb(d) {
    if (!HF) return null;
    var o = {}; HF.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { d: parseInt(o.day, 10), m: ALIAS[o.month] || o.month, y: parseInt(o.year, 10) };
  }
  var ALIAS = { Tishrei: "Tishri", Cheshvan: "Heshvan", Marcheshvan: "Heshvan", Teves: "Tevet", Shvat: "Shevat", Tamuz: "Tamuz", Tammuz: "Tamuz", Nissan: "Nisan", Iyyar: "Iyar", Sivan: "Sivan" };
  function holiday(dt, h) {
    var dow = dt.getDay(), m = h.m, d = h.d;
    if (m === "Tishri") { if (d === 1 || d === 2) return "Rosh Hashaná"; if ((d === 3 && dow !== 6) || (d === 4 && dow === 0)) return "Jejum de Guedalias"; if (d === 10) return "Yom Kipur"; if (d === 15) return "Sucot"; if (d > 15 && d < 22) return "Chol HaMoed Sucot"; if (d === 22) return "Sheminí Atzéret"; }
    if (m === "Kislev" && d >= 25) return "Chanucá";
    if (m === "Tevet") {
      if (d === 10) return "Jejum de 10 de Tevet";
      if (d <= 3) { var last = heb(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - d, 12)); if (d <= 2 || (last && last.d === 29)) return "Chanucá"; }
    }
    if (m === "Shevat" && d === 15) return "Tu BiShvat";
    if (m === "Adar" || m === "Adar II") { if ((d === 13 && dow !== 6) || (d === 11 && dow === 4)) return "Jejum de Ester"; if (d === 14) return "Purim"; if (d === 15) return "Shushan Purim"; }
    if (m === "Nisan") { if (d === 15) return "Pessach"; if (d > 15 && d < 21) return "Chol HaMoed Pessach"; if (d === 21) return "Sétimo dia de Pessach"; if ((d === 27 && dow !== 5 && dow !== 0) || (d === 26 && dow === 4) || (d === 28 && dow === 1)) return "Yom HaShoá"; }
    if (m === "Iyar") {
      if ((d === 4 && dow === 2) || (d === 3 && dow === 3) || (d === 2 && dow === 3) || (d === 5 && dow === 1)) return "Yom HaZikaron";
      if ((d === 5 && dow === 3) || (d === 4 && dow === 4) || (d === 3 && dow === 4) || (d === 6 && dow === 2)) return "Yom HaAtzmaut";
      if (d === 18) return "Lag BaÔmer";
      if (d === 28) return "Yom Yerushalaim";
    }
    if (m === "Sivan" && d === 6) return "Shavuot";
    if (m === "Tamuz" && ((d === 17 && dow !== 6) || (d === 18 && dow === 0))) return "Jejum de 17 de Tamuz";
    if (m === "Av" && ((d === 9 && dow !== 6) || (d === 10 && dow === 0))) return "Tishá BeAv";
    return "";
  }
  var GM = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var DN = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "Shabat"];
  function calendar(root) {
    var yr = $("[data-year]", root), sc = $("[data-scope]", root), out = $("[data-cal]", root), showH = $("[data-heb]", root), showHol = $("[data-hol]", root), mon = $("[data-month]", root);
    var now = new Date(); yr.value = now.getFullYear(); mon.value = now.getMonth();
    $("[data-month-wrap]", root).hidden = false;
    function month(y, mo) {
      var first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate(), lead = first.getDay(), cells = "";
            var hs = {}, hl = false;
      for (var i = 0; i < lead; i++) cells += '<td class="g15-e"></td>';
      for (var d = 1; d <= days; d++) {
        var dt = new Date(y, mo, d, 12), hd = heb(dt), hol = "";
        if (hd) hs[HM[hd.m]] = 1;
        if (hd && showHol.checked) { hol = holiday(dt, hd); }
        var wd = dt.getDay();
        cells += '<td class="' + (wd === 6 ? "g15-sh " : "") + (hol ? "g15-hl" : "") + '"><b>' + d + "</b>" + (showH.checked && hd ? "<i>" + (hd.d === 1 ? "1 " + (HM[hd.m] || "") : gem(hd.d)) + "</i>" : "") + (hol ? "<u>" + hol + "</u>" : "") + "</td>";
        if (wd === 6 && d < days) cells += "</tr><tr>";
      }
      var tail = (lead + days) % 7; if (tail) for (var k = tail; k < 7; k++) cells += '<td class="g15-e"></td>';
      var names = Object.keys(hs).join(" · ");
      return '<section class="g15-month"><h3>' + GM[mo] + " " + y + (showH.checked && names ? "<small>" + names + "</small>" : "") + "</h3><table><thead><tr>" + DN.map(function (n) { return "<th>" + (n === "Shabat" ? n : n.charAt(0).toUpperCase() + n.slice(1, 3)) + "</th>"; }).join("") + "</tr></thead><tbody><tr>" + cells + "</tr></tbody></table></section>";
    }
    function render() {
      var y = parseInt(yr.value, 10); if (!(y >= 1900 && y <= 2200)) { out.innerHTML = "<p>Digite um ano entre 1900 e 2200.</p>"; return; }
      var html = "";
      if (sc.value === "year") for (var i = 0; i < 12; i++) html += month(y, i); else html = month(y, parseInt(mon.value, 10));
      out.innerHTML = html; out.className = "g15-cal " + (sc.value === "year" ? "g15-year" : "g15-one");
      $("[data-month-wrap]", root).hidden = sc.value === "year";
    }
    [yr, sc, showH, showHol, mon].forEach(function (e) { e.addEventListener("input", render); e.addEventListener("change", render); });
    $("[data-print]", root).addEventListener("click", function () { track("calendar_print"); window.print(); });
    $("[data-ex]", root).addEventListener("click", function () { yr.value = now.getFullYear() + (now.getMonth() > 8 ? 1 : 0); sc.value = "year"; showH.checked = true; showHol.checked = true; render(); });
    render();
  }

  var map = { tav: tav, morse: morse, triangle: triangle, trapezoid: trapezoid, calendar: calendar };
  $$("[data-g15]").forEach(function (r) { var f = map[r.getAttribute("data-g15")]; if (f) f(r); });
})();
