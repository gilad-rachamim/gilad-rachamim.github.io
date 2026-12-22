(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 1000) / 1000); };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function val(root, sel) { var el = $(sel, root); return el ? num(el.value) : null; }
  function bad(out, msg) { show(out, "g17-bad", msg); }
  function pos(out, list) { for (var i = 0; i < list.length; i++) { if (list[i] === null || list[i] <= 0) { bad(out, "Saisissez des nombres supérieurs à zéro dans tous les champs."); return false; } } return true; }
  function modeSwitch(root, run) {
    var sel = $("[data-mode]", root);
    function sync() { if (!sel) return; $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== sel.value; }); }
    if (sel) sel.addEventListener("change", function () { sync(); run(); });
    $$("input,textarea", root).forEach(function (i) { i.addEventListener("input", run); });
    sync(); run();
  }
  function steps(list) { return "<ol>" + list.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>"; }

  /* ---- שטח מלבן ---- */
  function rect(root) {
    var out = $("[data-out]", root);
    function draw(a, b) {
      var W = 240, H = 120, w = 150, h = Math.max(30, Math.min(80, 150 * b / a));
      return '<div class="g17-svg"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Rectangle"><rect x="45" y="10" width="' + w + '" height="' + h + '" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><text x="' + (45 + w / 2) + '" y="' + (h + 26) + '" font-size="12" fill="#14213d" text-anchor="middle">longueur ' + fmt(a) + '</text><text x="' + (50 + w) + '" y="' + (10 + h / 2) + '" font-size="12" fill="#d92d20">largeur ' + fmt(b) + "</text></svg></div>";
    }
    function run() {
      var m = $("[data-mode]", root).value, a, b, s;
      if (m === "ab") {
        a = val(root, "[data-a]"); b = val(root, "[data-b]");
        if (!pos(out, [a, b])) return;
        show(out, "g17-yes", '<p class="g17-big">Aire du rectangle : ' + fmt(a * b) + "</p><p>Périmètre : " + fmt(2 * (a + b)) + " · Diagonale : " + fmt(Math.sqrt(a * a + b * b)) + "</p>" + draw(a, b) + steps(["Aire = longueur × largeur", fmt(a) + " × " + fmt(b) + " = " + fmt(a * b), "Périmètre = 2 × (" + fmt(a) + " + " + fmt(b) + ") = " + fmt(2 * (a + b))]));
      } else if (m === "sa") {
        s = val(root, "[data-s]"); a = val(root, "[data-sa]");
        if (!pos(out, [s, a])) return;
        b = s / a;
        show(out, "g17-yes", '<p class="g17-big">Côté manquant : ' + fmt(b) + "</p><p>Périmètre : " + fmt(2 * (a + b)) + " · Diagonale : " + fmt(Math.sqrt(a * a + b * b)) + "</p>" + draw(Math.max(a, b), Math.min(a, b)) + steps(["Côté manquant = aire ÷ côté connu", fmt(s) + " ÷ " + fmt(a) + " = " + fmt(b)]));
      } else {
        var d = val(root, "[data-d]"); a = val(root, "[data-da]");
        if (!pos(out, [d, a])) return;
        if (d <= a) { bad(out, "La diagonale doit être plus longue que le côté."); return; }
        b = Math.sqrt(d * d - a * a);
        show(out, "g17-yes", '<p class="g17-big">Aire du rectangle : ' + fmt(a * b) + "</p><p>Second côté : " + fmt(b) + " · Périmètre : " + fmt(2 * (a + b)) + "</p>" + draw(Math.max(a, b), Math.min(a, b)) + steps(["D’après Pythagore : second côté = √(diagonale² − côté²)", "√(" + fmt(d) + "² − " + fmt(a) + "²) = " + fmt(b), "Aire = " + fmt(a) + " × " + fmt(b) + " = " + fmt(a * b)]));
      }
    }
    modeSwitch(root, run);
  }

  /* ---- שטח ריבוע ---- */
  function sq(root) {
    var out = $("[data-out]", root);
    function draw(a) {
      return '<div class="g17-svg"><svg viewBox="0 0 200 130" role="img" aria-label="Carré"><rect x="50" y="8" width="100" height="100" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><line x1="50" y1="8" x2="150" y2="108" stroke="#d92d20" stroke-dasharray="5 4" stroke-width="2"/><text x="100" y="124" font-size="12" fill="#14213d" text-anchor="middle">côté ' + fmt(a) + "</text></svg></div>";
    }
    function run() {
      var m = $("[data-mode]", root).value, a, v;
      v = val(root, "[data-v]");
      if (!pos(out, [v])) return;
      if (m === "s") a = v; else if (m === "a") a = Math.sqrt(v); else if (m === "p") a = v / 4; else a = v / Math.SQRT2;
      show(out, "g17-yes", '<p class="g17-big">Aire du carré : ' + fmt(a * a) + "</p><p>Côté : " + fmt(a) + " · Périmètre : " + fmt(4 * a) + " · Diagonale : " + fmt(a * Math.SQRT2) + "</p>" + draw(a) + steps(["Aire = côté × côté", fmt(a) + " × " + fmt(a) + " = " + fmt(a * a), "Diagonale = côté × √2 = " + fmt(a * Math.SQRT2)]));
    }
    modeSwitch(root, run);
  }

  /* ---- נפח גליל ---- */
  function cyl(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, r = val(root, "[data-r]"), h = val(root, "[data-h]");
      if (!pos(out, [r, h])) return;
      if (m === "d") r = r / 2;
      var base = Math.PI * r * r, vol = base * h, lat = 2 * Math.PI * r * h, tot = lat + 2 * base;
      show(out, "g17-yes", '<p class="g17-big">Volume du cylindre : ' + fmt(vol) + "</p><p>Aire de la base : " + fmt(base) + " · Aire latérale : " + fmt(lat) + " · Aire totale : " + fmt(tot) + "</p><p>En litres : si les longueurs sont en décimètres, le volume est de " + fmt(vol) + " litres. Si elles sont en centimètres, " + fmt(vol / 1000) + " litres.</p>" +
        '<div class="g17-svg"><svg viewBox="0 0 200 150" role="img" aria-label="Cylindre"><ellipse cx="100" cy="30" rx="55" ry="16" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><path d="M45 30 V115 A55 16 0 0 0 155 115 V30" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><line x1="100" y1="30" x2="155" y2="30" stroke="#d92d20" stroke-width="2"/><text x="128" y="24" font-size="11" fill="#d92d20" text-anchor="middle">r=' + fmt(r) + '</text><text x="100" y="105" font-size="12" fill="#14213d" text-anchor="middle">h=' + fmt(h) + "</text></svg></div>" +
        steps(["Volume = π × r² × h", "π × " + fmt(r) + "² × " + fmt(h) + " = " + fmt(vol), "Aire latérale = 2 × π × r × h = " + fmt(lat)]));
    }
    modeSwitch(root, run);
  }

  /* ---- חציון ---- */
  function med(root) {
    var out = $("[data-out]", root);
    function run() {
      var raw = $("[data-nums]", root).value, a = (raw.match(/-?\d+(?:[.,]\d+)?/g) || []).map(num).filter(function (x) { return x !== null; });
      if (a.length < 1) { bad(out, "Saisissez au moins un nombre, séparé par un espace, une virgule ou un retour à la ligne."); return; }
      var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length, md, how;
      if (n % 2) { md = s[(n - 1) / 2]; how = "Il y a " + n + " nombres (quantité impaire), la médiane est donc le nombre du milieu, à la position " + ((n + 1) / 2) + "."; }
      else { md = (s[n / 2 - 1] + s[n / 2]) / 2; how = "Il y a " + n + " nombres (quantité paire), la médiane est donc la moyenne des deux nombres du milieu : (" + fmt(s[n / 2 - 1]) + " + " + fmt(s[n / 2]) + ") ÷ 2."; }
      var sum = s.reduce(function (x, y) { return x + y; }, 0), cnt = {}, best = 0, modes = [];
      s.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > best) best = cnt[x]; });
      Object.keys(cnt).forEach(function (k) { if (cnt[k] === best && best > 1) modes.push(k); });
      show(out, "g17-yes", '<p class="g17-big">Médiane : ' + fmt(md) + "</p><p>Moyenne : " + fmt(sum / n) + " · Quantité : " + n + " · Minimum : " + fmt(s[0]) + " · Maximum : " + fmt(s[n - 1]) + " · Mode : " + (modes.length ? modes.join(", ") : "aucun") + "</p><p>Liste triée : " + s.slice(0, 40).map(fmt).join(", ") + (n > 40 ? " ..." : "") + "</p><p>" + how + "</p>");
    }
    modeSwitch(root, run);
  }

  /* ---- מספרים ראשוניים ---- */
  function primes(root) {
    var out = $("[data-out]", root);
    function isP(n) { if (n < 2) return false; if (n < 4) return true; if (n % 2 === 0) return false; for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; }
    function fac(n) { var f = [], d = 2; while (d * d <= n) { while (n % d === 0) { f.push(d); n = n / d; } d += d === 2 ? 1 : 2; } if (n > 1) f.push(n); return f; }
    function run() {
      var m = $("[data-mode]", root).value;
      if (m === "chk") {
        var n = val(root, "[data-n]");
        if (n === null || n < 1 || n !== Math.floor(n) || n > 1e12) { bad(out, "Saisissez un entier entre 1 et mille milliards."); return; }
        var f = fac(n), p = isP(n), c = [], q;
        if (p) { show(out, "g17-yes", '<p class="g17-big">' + n + " est un nombre premier</p><p>Il n’est divisible que par 1 et par lui-même.</p>"); return; }
        if (n === 1) { show(out, "g17-yes", '<p class="g17-big">1 n’est ni premier ni composé</p><p>Par définition, un nombre premier doit avoir exactement deux diviseurs différents.</p>'); return; }
        for (q = 2; q * q <= n && c.length < 1; q++) if (n % q === 0) c.push(q);
        var grp = {}; f.forEach(function (x) { grp[x] = (grp[x] || 0) + 1; });
        var txt = Object.keys(grp).map(function (k) { return grp[k] > 1 ? k + "<sup>" + grp[k] + "</sup>" : k; }).join(" × ");
        show(out, "g17-bad", '<p class="g17-big">' + n + " n’est pas premier</p><p>Il est aussi divisible par" + c[0] + ".</p><p>Décomposition en facteurs premiers : " + n + " = " + txt + "</p>");
      } else {
        var lim = val(root, "[data-lim]");
        if (lim === null || lim < 2 || lim > 100000) { bad(out, "Saisissez une limite entre 2 et 100 000."); return; }
        var arr = []; for (var i = 2; i <= lim; i++) if (isP(i)) arr.push(i);
        show(out, "g17-yes", '<p class="g17-big">Il y a ' + arr.length + " nombres premiers jusqu’à " + Math.floor(lim) + "</p><p>" + arr.slice(0, 400).join(", ") + (arr.length > 400 ? " ..." : "") + "</p>");
      }
    }
    modeSwitch(root, run);
  }

  var map = { rect: rect, sq: sq, cyl: cyl, med: med, primes: primes };
  $$("[data-g18]").forEach(function (r) { var f = map[r.getAttribute("data-g18")]; if (f) f(r); });
})();
