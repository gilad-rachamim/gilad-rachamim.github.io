(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var seen = {};
  function once(n) { if (!seen[n]) { seen[n] = 1; try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s).replace(/["'״׳`\u0591-\u05C7.,!?]/g, "").replace(/\s+/g, " ").trim(); }
  function press(btns, on) { btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === on)); }); }
  function copy(text, btn) {
    var done = function () { var t = btn.textContent; btn.textContent = "Copié ✓"; setTimeout(function () { btn.textContent = t; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
  }

  /* ---------- פתגמים וניבים ---------- */
  function sayings(root) {
    var q = $("[data-q]", root), out = $("[data-res]", root), count = $("[data-count]", root), chips = $$("[data-src-f]", root);
    var data = null, loading = null, src = "";
    function load() {
      if (data) return Promise.resolve();
      if (!loading) loading = fetch(root.getAttribute("data-src")).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { data = j.map(function (x) { return { t: x[0], d: x[1], s: x[2], k: norm(x[0]), m: norm(x[1]) }; }); })
        .catch(function () { loading = null; });
      return loading;
    }
    function row(x) { return "<p><b>" + esc(x.t) + "</b> " + esc(x.d) + "</p>"; }
    function pool() { return src ? data.filter(function (x) { return x.s.indexOf(src) >= 0; }) : data; }
    function run(random) {
      if (!data) { count.textContent = "Chargement de la base…"; load().then(function () { if (data) run(random); else count.textContent = "Le chargement a échoué. Vérifiez la connexion et réessayez."; }); return; }
      once("tochen_pitgamim");
      var list = pool(), v = norm(q.value);
      if (random) {
        var x = list[Math.floor(Math.random() * list.length)];
        count.textContent = "Proverbe ou expression au hasard :"; out.innerHTML = row(x); return;
      }
      if (v) {
        var a = [], b = [];
        list.forEach(function (x) { if (x.k.indexOf(v) >= 0) a.push(x); else if (x.m.indexOf(v) >= 0) b.push(x); });
        list = a.concat(b);
      }
      count.textContent = list.length ? "Résultats : " + list.length.toLocaleString() + " proverbes et expressions" + (list.length > 60 ? ", les 60 premiers sont affichés" : "") : "Aucun résultat. Essayez un seul mot de l’expression.";
      out.innerHTML = list.slice(0, 60).map(row).join("");
    }
    var t;
    q.addEventListener("focus", load);
    q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { run(); }, 180); });
    chips.forEach(function (b) { b.addEventListener("click", function () { src = b.getAttribute("data-src-f"); press(chips, b); run(); }); });
    $$("[data-try]", root).forEach(function (b) { b.addEventListener("click", function () { q.value = b.getAttribute("data-try"); run(); }); });
    $("[data-random]", root).addEventListener("click", function () { run(true); });
  }

  /* ---------- אקרוסטיכון ---------- */
  function acrostic(root) {
    var D = JSON.parse($("[data-json]", root).textContent);
    var name = $("[data-name]", root), out = $("[data-res]", root), count = $("[data-count]", root), acts = $("[data-acts]", root);
    var genders = $$("[data-g]", root), styles = $$("[data-st]", root);
    var g = "m", st = "words", turn = 0, text = "";
    var FINAL = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
    function build() {
      var raw = name.value.replace(/[^א-ת ]/g, "").trim();
      var parts = raw.split("");
      var used = {}, html = "", lines = [];
      var letters = parts.filter(function (c) { return c !== " "; });
      if (!letters.length) { count.textContent = "Écrivez un prénom en lettres hébraïques."; out.innerHTML = ""; acts.hidden = true; return; }
      parts.forEach(function (c) {
        if (c === " ") { html += "<br>"; lines.push(""); return; }
        var k = FINAL[c] || c, n = used[k] || 0; used[k] = n + 1;
        var list = st === "pesukim" ? D.ps[k] : D[g][k];
        var line = list[(turn + n) % list.length];
        html += '<p><b class="g27-cap">' + c + "</b> " + esc(line) + "</p>";
        lines.push(c + " – " + line);
      });
      text = raw + "\n\n" + lines.join("\n");
      out.innerHTML = '<p class="g27-name"><b>' + esc(raw) + '</b></p>' + html;
      count.textContent = st === "pesukim" ? "Versets du psaume 119, selon les lettres du prénom" : "Acrostiche pour le prénom " + raw;
      acts.hidden = false;
    }
    var t;
    name.addEventListener("input", function () { once("tochen_akrostichon"); clearTimeout(t); t = setTimeout(build, 200); });
    genders.forEach(function (b) { b.addEventListener("click", function () { g = b.getAttribute("data-g"); press(genders, b); if (name.value) build(); }); });
    styles.forEach(function (b) { b.addEventListener("click", function () { st = b.getAttribute("data-st"); press(styles, b); once("tochen_akrostichon"); if (name.value) build(); }); });
    $$("[data-try]", root).forEach(function (b) { b.addEventListener("click", function () { name.value = b.getAttribute("data-try"); once("tochen_akrostichon"); build(); }); });
    $("[data-more]", root).addEventListener("click", function () { turn++; build(); });
    $("[data-copy]", root).addEventListener("click", function (e) { copy(text, e.currentTarget); });
    $("[data-wa]", root).addEventListener("click", function () { window.open("https://wa.me/?text=" + encodeURIComponent(text + "\n\nhttps://hakelim.com/kelim/tochen/akrostichon/?utm_source=share"), "_blank", "noopener"); });
    $("[data-print]", root).addEventListener("click", function () { window.print(); });
  }

  /* ---------- משחק חשבון ---------- */
  function sums(root) {
    var q = $("[data-q]", root), box = $("[data-answers]", root), status = $("[data-status]", root), bestEl = $("[data-best]", root);
    var ops = $$("[data-op]", root), levels = $$("[data-level]", root), modes = $$("[data-mode]", root);
    var op = "add", level = 1, mode = "time", right = 0, streak = 0, total = 0, left = 60, timer = null, answer = 0, live = false, round = 0, lock = false;
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function key() { return "g27-cheshbon-" + op + "-" + level; }
    function best() { var b = 0; try { b = +localStorage.getItem(key()) || 0; } catch (e) {} bestEl.textContent = b ? "Votre record pour cette opération et ce niveau : " + b + " en une minute" : ""; return b; }
    function paint() { status.textContent = "Bonnes réponses : " + right + " sur " + total + " · Série : " + streak + (mode === "time" ? " · Temps restant : " + left + " secondes" : ""); }
    function make() {
      var o = op === "mix" ? ["add", "sub", "mul", "div"][rnd(0, 3)] : op, max = [10, 20, 100][level - 1], m = [5, 10, 12][level - 1], a, b, t;
      if (o === "add") { a = rnd(1, max - 1); b = rnd(1, max - a); answer = a + b; t = a + " + " + b; }
      else if (o === "sub") { a = rnd(1, max); b = rnd(0, a); answer = a - b; t = a + " - " + b; }
      else if (o === "mul") { a = rnd(1, m); b = rnd(1, m); answer = a * b; t = a + " × " + b; }
      else { b = rnd(1, m); answer = rnd(1, m); t = (answer * b) + " ÷ " + b; }
      q.textContent = t + " = ?";
      var set = [answer];
      while (set.length < 4) { var x = answer + rnd(-10, 10); if (x >= 0 && set.indexOf(x) < 0) set.push(x); }
      set.sort(function () { return Math.random() - .5; });
      box.innerHTML = set.map(function (v) { return '<button type="button" data-a="' + v + '">' + v + "</button>"; }).join("");
    }
    function stop() { round++; clearInterval(timer); live = false; lock = false; box.innerHTML = ""; }
    function end() {
      stop();
      var old = best();
      if (right > old) { try { localStorage.setItem(key(), right); } catch (e) {} }
      status.textContent = "Temps écoulé ! " + right + " bonnes réponses sur " + total + "." + (right > old ? " Nouveau record !" : "");
      q.textContent = "⭐ " + right; best();
    }
    function start() {
      stop(); once("mischak_cheshbon"); live = true; right = 0; streak = 0; total = 0; left = 60;
      if (mode === "time") timer = setInterval(function () { left--; if (left <= 0) end(); else paint(); }, 1000);
      make(); paint();
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]");
      if (!b || !live || lock) return;
      var ok = +b.getAttribute("data-a") === answer, r = round;
      total++; lock = true;
      if (ok) { right++; streak++; } else streak = 0;
      paint();
      q.textContent = q.textContent.replace("?", answer) + (ok ? " ✓" : " ✗");
      setTimeout(function () { if (r !== round) return; lock = false; make(); }, ok ? 350 : 1400);
    });
    function group(btns, attr, set) { btns.forEach(function (b) { b.addEventListener("click", function () { press(btns, b); set(b.getAttribute(attr)); stop(); status.textContent = "Cliquez sur \"C’est parti\"."; best(); }); }); }
    group(ops, "data-op", function (v) { op = v; });
    group(levels, "data-level", function (v) { level = +v; });
    group(modes, "data-mode", function (v) { mode = v; });
    $("[data-start]", root).addEventListener("click", start);
    best();
  }

  $$('[data-g27="pitgamim"]').forEach(sayings);
  $$('[data-g27="akrostichon"]').forEach(acrostic);
  $$('[data-g27="cheshbon"]').forEach(sums);
})();
