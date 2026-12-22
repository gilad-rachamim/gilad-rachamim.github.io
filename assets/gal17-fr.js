(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 1000) / 1000); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function track(name) { try { if (window.gtag) window.gtag("event", name); } catch (e) {} }
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function val(root, sel) { var el = $(sel, root); return el ? num(el.value) : null; }
  function bad(out, msg) { show(out, "g17-bad", msg); }
  function pos(out, list) { for (var i = 0; i < list.length; i++) { if (list[i] === null || list[i] <= 0) { bad(out, "Saisissez des nombres supérieurs à zéro dans tous les champs."); return false; } } return true; }
  function modeSwitch(root, run) {
    var sel = $("[data-mode]", root);
    function sync() { $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== sel.value; }); }
    sel.addEventListener("change", function () { sync(); run(); });
    $$("input", root).forEach(function (i) { i.addEventListener("input", run); });
    sync(); run();
  }

  /* ---- שטח מקבילית ---- */
  function para(root) {
    var out = $("[data-out]", root);
    function draw(b, h, a) {
      var sk = Math.min(60, 120 * (a || 0.3)), W = 260, H = 110, w = Math.min(150, W - sk - 20);
      return '<div class="g17-svg"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Parallélogramme"><polygon points="' + (10 + sk) + ",10 " + (10 + sk + w) + ",10 " + (10 + w) + ",95 10,95" + '" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><line x1="' + (10 + sk) + '" y1="10" x2="' + (10 + sk) + '" y2="95" stroke="#d92d20" stroke-dasharray="5 4" stroke-width="2"/><text x="' + (10 + w / 2) + '" y="108" font-size="12" fill="#14213d" text-anchor="middle">base ' + fmt(b) + '</text><text x="' + (14 + sk) + '" y="58" font-size="12" fill="#d92d20">hauteur ' + fmt(h) + "</text></svg></div>";
    }
    function run() {
      var m = $("[data-mode]", root).value, area, st = [], b = 1, h = 1, per = null;
      if (m === "bh") {
        b = val(root, "[data-b]"); h = val(root, "[data-h]");
        if (!pos(out, [b, h])) return;
        area = b * h; st.push("Aire = base × hauteur = " + fmt(b) + " × " + fmt(h) + " = " + fmt(area));
      } else if (m === "sa") {
        var p = val(root, "[data-p]"), q = val(root, "[data-q]"), g = val(root, "[data-g]");
        if (!pos(out, [p, q, g])) return;
        if (g >= 180) { bad(out, "L’angle doit être inférieur à 180 degrés."); return; }
        var s = Math.sin(g * Math.PI / 180); area = p * q * s; b = p; h = q * s; per = 2 * (p + q);
        st.push("La hauteur relative au côté " + fmt(p) + " est " + fmt(q) + " × sin(" + fmt(g) + "°) = " + fmt(h));
        st.push("Aire = " + fmt(p) + " × " + fmt(q) + " × sin(" + fmt(g) + "°) = " + fmt(area));
      } else {
        var d1 = val(root, "[data-d1]"), d2 = val(root, "[data-d2]"), t = val(root, "[data-t]");
        if (!pos(out, [d1, d2, t])) return;
        if (t >= 180) { bad(out, "L’angle entre les diagonales doit être inférieur à 180 degrés."); return; }
        area = 0.5 * d1 * d2 * Math.sin(t * Math.PI / 180); b = Math.sqrt(area); h = b;
        st.push("Aire = ½ × " + fmt(d1) + " × " + fmt(d2) + " × sin(" + fmt(t) + "°) = " + fmt(area));
      }
      var html = '<p class="g17-big">Aire du parallélogramme : ' + fmt(area) + " (unités au carré)</p>";
      if (m === "bh") { html += draw(b, h, 0.3); } else if (m === "sa") { html += draw(b, h, 0.3); }
      html += st.map(function (x) { return "<p>" + x + "</p>"; }).join("");
      if (per !== null) html += "<p>Périmètre du parallélogramme : 2 × (" + fmt(val(root, "[data-p]")) + " + " + fmt(val(root, "[data-q]")) + ") = " + fmt(per) + "</p>";
      if (m === "bh") { var sd = val(root, "[data-sd]"); if (sd && sd > 0) html += "<p>Périmètre avec côté oblique " + fmt(sd) + ": 2 × (" + fmt(b) + " + " + fmt(sd) + ") = " + fmt(2 * (b + sd)) + "</p>"; }
      show(out, "g17-yes", html); track("g17_makbilit");
    }
    modeSwitch(root, run);
  }

  /* ---- שטח מעגל ---- */
  function circle(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, v = val(root, "[data-v]"), r, st = [];
      if (!pos(out, [v])) return;
      if (m === "r") { r = v; st.push("Le rayon est connu : r = " + fmt(r)); }
      else if (m === "d") { r = v / 2; st.push("Rayon = diamètre ÷ 2 = " + fmt(v) + " ÷ 2 = " + fmt(r)); }
      else if (m === "c") { r = v / (2 * Math.PI); st.push("Rayon = circonférence ÷ (2π) = " + fmt(v) + " ÷ 6.2832 = " + fmt(r)); }
      else { r = Math.sqrt(v / Math.PI); st.push("Rayon = racine carrée de (aire ÷ π) = √(" + fmt(v) + " ÷ 3.1416) = " + fmt(r)); }
      var area = Math.PI * r * r, per = 2 * Math.PI * r;
      st.push("Aire = π × r² = 3.1416 × " + fmt(r) + "² = " + fmt(area));
      var html = '<p class="g17-big">Aire du cercle : ' + fmt(area) + " (unités au carré)</p>" +
        '<div class="g17-svg"><svg viewBox="0 0 200 130" role="img" aria-label="Cercle"><circle cx="100" cy="65" r="55" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><line x1="100" y1="65" x2="155" y2="65" stroke="#d92d20" stroke-width="3"/><circle cx="100" cy="65" r="3" fill="#14213d"/><text x="128" y="58" font-size="12" fill="#d92d20" text-anchor="middle">r ' + fmt(r) + "</text></svg></div>" +
        st.map(function (x) { return "<p>" + x + "</p>"; }).join("") +
        "<p>Diamètre : " + fmt(2 * r) + " · Circonférence : " + fmt(per) + "</p>";
      show(out, "g17-yes", html); track("g17_maagal");
    }
    modeSwitch(root, run);
  }

  /* ---- שטח מעוין ---- */
  function rhombus(root) {
    var out = $("[data-out]", root);
    function run() {
      var m = $("[data-mode]", root).value, area, side = null, st = [];
      if (m === "dd") {
        var d1 = val(root, "[data-d1]"), d2 = val(root, "[data-d2]");
        if (!pos(out, [d1, d2])) return;
        area = d1 * d2 / 2; side = Math.sqrt(d1 * d1 / 4 + d2 * d2 / 4);
        st.push("Aire = (diagonale 1 × diagonale 2) ÷ 2 = (" + fmt(d1) + " × " + fmt(d2) + ") ÷ 2 = " + fmt(area));
        st.push("Côté d’après Pythagore : √((" + fmt(d1) + "÷2)² + (" + fmt(d2) + "÷2)²) = " + fmt(side));
      } else if (m === "bh") {
        var b = val(root, "[data-b]"), h = val(root, "[data-h]");
        if (!pos(out, [b, h])) return;
        area = b * h; side = b;
        st.push("Aire = côté × hauteur = " + fmt(b) + " × " + fmt(h) + " = " + fmt(area));
      } else {
        var a = val(root, "[data-a]"), g = val(root, "[data-g]");
        if (!pos(out, [a, g])) return;
        if (g >= 180) { bad(out, "L’angle doit être inférieur à 180 degrés."); return; }
        area = a * a * Math.sin(g * Math.PI / 180); side = a;
        st.push("Aire = côté² × sin(angle) = " + fmt(a) + "² × sin(" + fmt(g) + "°) = " + fmt(area));
      }
      var html = '<p class="g17-big">Aire du losange : ' + fmt(area) + " (unités au carré)</p>" +
        '<div class="g17-svg"><svg viewBox="0 0 220 130" role="img" aria-label="Losange"><polygon points="110,8 205,65 110,122 15,65" fill="#e7efff" stroke="#0a5cff" stroke-width="3"/><line x1="110" y1="8" x2="110" y2="122" stroke="#d92d20" stroke-dasharray="5 4" stroke-width="2"/><line x1="15" y1="65" x2="205" y2="65" stroke="#d92d20" stroke-dasharray="5 4" stroke-width="2"/></svg></div>' +
        st.map(function (x) { return "<p>" + x + "</p>"; }).join("");
      if (side !== null) html += "<p>Périmètre du losange : 4 × " + fmt(side) + " = " + fmt(4 * side) + "</p>";
      show(out, "g17-yes", html); track("g17_meuyan");
    }
    modeSwitch(root, run);
  }

  /* ---- סטיית תקן ---- */
  function stdev(root) {
    var out = $("[data-out]", root), ta = $("[data-nums]", root), kind = $("[data-kind]", root);
    function run() {
      var raw = ta.value.split(/[\s;]+/).filter(Boolean).reduce(function (a, w) { w = w.replace(/,$/, ""); return a.concat(/^-?\d+,\d+$/.test(w) ? [w.replace(",", ".")] : w.split(",")); }, []).filter(Boolean).map(Number);
      var xs = raw.filter(function (x) { return isFinite(x); });
      if (xs.length !== raw.length) { bad(out, "Un champ contient une valeur qui n’est pas un nombre. Séparez les nombres par un espace, une virgule ou un retour à la ligne."); return; }
      var n = xs.length, samp = kind.value === "s";
      if (n < (samp ? 2 : 1)) { bad(out, samp ? "Un échantillon exige au moins deux nombres." : "Saisissez au moins un nombre."); return; }
      var sum = xs.reduce(function (a, b) { return a + b; }, 0), mean = sum / n;
      var ss = xs.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0);
      var div = samp ? n - 1 : n, vr = ss / div, sd = Math.sqrt(vr);
      var rows = xs.slice(0, 12).map(function (x) { return "<tr><td>" + fmt(x) + "</td><td>" + fmt(x - mean) + "</td><td>" + fmt((x - mean) * (x - mean)) + "</td></tr>"; }).join("");
      var html = '<p class="g17-big">Écart type ' + (samp ? "(échantillon)" : "(population)") + ": " + fmt(sd) + "</p>" +
        "<p>Nombre de valeurs : " + n + " · Somme : " + fmt(sum) + " · Moyenne : " + fmt(mean) + "</p>" +
        "<p>Somme des carrés des écarts : " + fmt(ss) + " · Divisée par " + div + (samp ? " (n−1)" : " (n)") + " · Variance : " + fmt(vr) + "</p>" +
        "<p>Écart type = racine carrée de la variance = √" + fmt(vr) + " = " + fmt(sd) + "</p>" +
        '<table class="g17-tb"><thead><tr><th>Nombre</th><th>Écart à la moyenne</th><th>Écart au carré</th></tr></thead><tbody>' + rows + "</tbody></table>" +
        (n > 12 ? "<p>Le tableau affiche les 12 premiers nombres. Le calcul les inclut tous.</p>" : "");
      show(out, "g17-yes", html); track("g17_stdev");
    }
    kind.addEventListener("change", run); ta.addEventListener("input", run); run();
  }

  /* ---- תרשים גאנט ---- */
  function gantt(root) {
    var KEY = "g17_gantt_fr_v1", tb = $("[data-rows]", root), out = $("[data-out]", root);
    var DAY = 86400000;
    function today() { var d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); }
    function iso(d) { return d.toISOString().slice(0, 10); }
    function dmy(d) { return ("0" + d.getUTCDate()).slice(-2) + "/" + ("0" + (d.getUTCMonth() + 1)).slice(-2); }
    function sample() {
      var t = today(); function add(n) { return iso(new Date(t.getTime() + n * DAY)); }
      return [{ n: "Planification", s: add(0), d: 3, a: false }, { n: "Conception", s: add(3), d: 4, a: true }, { n: "Développement", s: add(7), d: 6, a: true }, { n: "Tests", s: add(13), d: 3, a: true }, { n: "Lancement", s: add(16), d: 1, a: true }];
    }
    var data;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    if (!data || !data.length) data = sample();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
    function rowsHtml() {
      tb.innerHTML = data.map(function (r, i) {
        return '<div class="g17-grow" data-i="' + i + '"><input type="text" data-f="n" value="' + esc(r.n) + '" aria-label="Nom de la tâche" placeholder="Nom de la tâche">' +
          '<input type="date" data-f="s" value="' + esc(r.s) + '" aria-label="Date de début"' + (r.a && i > 0 ? " disabled" : "") + ">" +
          '<input type="number" min="1" step="1" inputmode="numeric" data-f="d" value="' + esc(r.d) + '" aria-label="Jours">' +
          '<label class="g17-aft"><input type="checkbox" data-f="a"' + (r.a && i > 0 ? " checked" : "") + (i === 0 ? " disabled" : "") + "> Après la précédente</label>" +
          '<button type="button" data-del aria-label="Supprimer la tâche">✕</button></div>';
      }).join("");
    }
    function calc() {
      var res = [], prevEnd = null;
      data.forEach(function (r, i) {
        var d = Math.max(1, Math.round(Number(r.d) || 1)), st;
        if (r.a && i > 0 && prevEnd) st = new Date(prevEnd.getTime() + DAY); else st = new Date(r.s + "T00:00:00Z");
        if (isNaN(st.getTime())) st = today();
        var en = new Date(st.getTime() + (d - 1) * DAY);
        res.push({ n: r.n || "Tâche " + (i + 1), st: st, en: en, d: d }); prevEnd = en;
      });
      return res;
    }
    function render() {
      var res = calc();
      if (!res.length) { out.innerHTML = "<p>Ajoutez une tâche pour afficher le diagramme.</p>"; return; }
      var min = Math.min.apply(null, res.map(function (r) { return r.st.getTime(); })), max = Math.max.apply(null, res.map(function (r) { return r.en.getTime(); }));
      var days = Math.round((max - min) / DAY) + 1, LW = 150, RH = 34, HH = 34, dw = Math.max(8, Math.min(40, Math.floor(620 / days)));
      var W = LW + days * dw + 10, H = HH + res.length * RH + 10, s = "";
      var step = days <= 31 ? 1 : (days <= 100 ? 7 : 30);
      for (var k = 0; k <= days; k += step) {
        var x = LW + k * dw;
        s += '<line x1="' + x + '" y1="' + (HH - 6) + '" x2="' + x + '" y2="' + (H - 8) + '" stroke="#d0d7e2" stroke-width="1"/>';
        if (k < days) s += '<text x="' + (x + 2) + '" y="' + (HH - 12) + '" font-size="10" fill="#555">' + dmy(new Date(min + k * DAY)) + "</text>";
      }
      var colors = ["#0a5cff", "#12b76a", "#e07a00", "#7a3cff", "#d92d20"];
      res.forEach(function (r, i) {
        var y = HH + i * RH, x0 = LW + Math.round((r.st.getTime() - min) / DAY) * dw, w = r.d * dw;
        s += '<text x="' + (LW - 8) + '" y="' + (y + 21) + '" font-size="13" fill="#14213d" text-anchor="end">' + esc(r.n.length > 18 ? r.n.slice(0, 17) + "…" : r.n) + "</text>";
        s += '<rect x="' + x0 + '" y="' + (y + 6) + '" width="' + w + '" height="20" rx="5" fill="' + colors[i % 5] + '"/>';
        s += '<text x="' + (x0 + w + 4) + '" y="' + (y + 21) + '" font-size="10" fill="#555">' + r.d + " j</text>";
      });
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (W + 40) + " " + H + '" width="' + (W + 40) + '" height="' + H + '" role="img" aria-label="Diagramme de Gantt"><rect width="100%" height="100%" fill="#fff"/>' + s + "</svg>";
      out.innerHTML = '<div class="g17-gscroll" data-svg>' + svg + "</div><p>Durée du projet : " + days + " jours, du" + dmy(new Date(min)) + " au " + dmy(new Date(max)) + ".</p>";
    }
    function refresh(full) { if (full) rowsHtml(); save(); render(); }
    tb.addEventListener("input", function (e) {
      var row = e.target.closest("[data-i]"); if (!row) return;
      var i = +row.getAttribute("data-i"), f = e.target.getAttribute("data-f");
      if (f === "a") { data[i].a = e.target.checked; refresh(true); return; }
      data[i][f] = f === "d" ? e.target.value : e.target.value; save(); render();
    });
    tb.addEventListener("click", function (e) {
      var b = e.target.closest("[data-del]"); if (!b) return;
      data.splice(+b.parentNode.getAttribute("data-i"), 1); refresh(true);
    });
    $("[data-add]", root).addEventListener("click", function () {
      var res = calc(), last = res.length ? new Date(res[res.length - 1].en.getTime() + DAY) : today();
      data.push({ n: "", s: iso(last), d: 3, a: data.length > 0 }); refresh(true); track("g17_gantt_add");
    });
    $("[data-reset]", root).addEventListener("click", function () { data = sample(); refresh(true); });
    $("[data-png]", root).addEventListener("click", function () {
      var svg = $("svg", out); if (!svg) return;
      var xml = new XMLSerializer().serializeToString(svg), img = new Image(), w = +svg.getAttribute("width"), h = +svg.getAttribute("height");
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "gantt.png"; a.click(); track("g17_gantt_png"); });
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
    $("[data-print]", root).addEventListener("click", function () { track("g17_gantt_print"); window.print(); });
    refresh(true);
  }

  var map = { para: para, circle: circle, rhombus: rhombus, stdev: stdev, gantt: gantt };
  $$("[data-g17]").forEach(function (root) { var f = map[root.getAttribute("data-g17")]; if (f) f(root); });
})();
