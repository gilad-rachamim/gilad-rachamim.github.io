(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  var seen = {};
  function once(n) { if (!seen[n]) { seen[n] = 1; track(n); } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return s.replace(/["'״׳`\u0591-\u05C7.]/g, "").replace(/\s+/g, " ").trim(); }
  function later(el, fn) { var t; el.addEventListener("input", function () { clearTimeout(t); t = setTimeout(fn, 180); }); }
  function tries(root, q, fn) {
    $$("[data-try]", root).forEach(function (b) {
      b.addEventListener("click", function () { q.value = b.getAttribute("data-try"); fn(); });
    });
  }

  /* ---------- מילון (מילים נרדפות, ארמית) ---------- */
  function dict(root) {
    var items = null, index = null, name = root.getAttribute("data-g26");
    function load() {
      if (items) return;
      items = []; index = Object.create(null);
      $$("[data-list] p", root).forEach(function (p) {
        var t = p.firstChild.textContent, ex = p.querySelector("i");
        var d = p.textContent.slice(t.length, p.textContent.length - (ex ? ex.textContent.length : 0)).trim();
        var it = { t: t, d: d, h: p.innerHTML, k: norm(t), m: " " + norm(d).replace(/[,;:()\/|-]/g, " ").replace(/\s+/g, " ") + " " };
        items.push(it); (index[it.k] = index[it.k] || []).push(it);
      });
    }
    function row(it) { return "<p>" + it.h + "</p>"; }
    var q = $("[data-q]", root), out = $("[data-res]", root), count = $("[data-count]", root);
    var src = root.getAttribute("data-src"), full = !src, loading = null;
    function fetchAll() {
      if (full) return Promise.resolve();
      if (!loading) loading = fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
        items = []; index = Object.create(null);
        j.forEach(function (x) {
          var d = x[1].join(", ") + (x[1].length && x[2].length ? " | " : "") + (x[2].length ? "Contraste: " + x[2].join(", ") : "");
          var it = { t: x[0], h: "<b>" + esc(x[0]) + "</b> " + esc(d), k: norm(x[0]), m: " " + norm(x[1].concat(x[2]).join(" , ")).replace(/[,;:()\/|-]/g, " ").replace(/\s+/g, " ") + " " };
          items.push(it); (index[it.k] = index[it.k] || []).push(it);
        });
        full = true;
      }).catch(function () { loading = null; });
      return loading;
    }
    if (src) q.addEventListener("focus", function () { fetchAll(); });
    function search() {
      if (!full) { count.textContent = "Carregando o dicionário…"; fetchAll().then(function () { if (full) find(); else count.textContent = "Falha ao carregar. Verifique sua conexão e tente novamente."; }); return; }
      find();
    }
    function find() {
      load();
      var v = norm(q.value);
      if (!v) { out.innerHTML = ""; count.textContent = ""; return; }
      var a = [], b = [], c = [];
      items.forEach(function (it) {
        if (it.k === v) a.push(it);
        else if (it.m.indexOf(" " + v + " ") >= 0) b.push(it);
        else if (it.k.indexOf(v) === 0) c.push(it);
      });
      var all = a.concat(b, c);
      count.textContent = all.length ? "Encontrado: " + all.length + (all.length > 120 ? ", mostrando as primeiras 120" : "") : "Não encontrado no banco de dados. Tente a forma base (singular, masculino) ou uma palavra parecida.";
      out.innerHTML = all.slice(0, 120).map(row).join("");
      once(name + "_search");
    }
    later(q, search);
    tries(root, q, search);
    var btn = $("[data-decode]", root);
    if (!btn) return;
    function lookup(w) {
      var k = norm(w);
      if (index[k]) return index[k];
      for (var i = 1; i <= 2 && k.length - i >= 2; i++) {
        if (!/^[ודלבכמהשא]+$/.test(k.slice(0, i))) break;
        if (index[k.slice(i)]) return index[k.slice(i)];
      }
      return null;
    }
    btn.addEventListener("click", function () {
      load();
      var res = $("[data-dres]", root), done = Object.create(null), rows = "", n = 0;
      var words = $("[data-text]", root).value.replace(/[\u0591-\u05C7]/g, "").match(/[א-ת]+(?:["״'׳][א-ת]*)*/g) || [];
      words.forEach(function (w) {
        if (done[w]) return; done[w] = 1;
        var f = lookup(w);
        if (f) { n++; rows += "<p><b>" + esc(w) + "</b> " + f.map(function (x) { return esc(x.d); }).join(" / ") + "</p>"; }
      });
      res.innerHTML = n ? "<p>Encontradas no banco de dados: " + n + " palavras do trecho. Este é um dicionário de palavras, não uma tradução da frase.</p>" + rows : "<p>Nenhuma palavra do banco de dados foi encontrada no trecho.</p>";
      track(name + "_decode");
    });
  }

  /* ---------- חרוזים ---------- */
  function charuzim(root) {
    var q = $("[data-q]", root), out = $("[data-res]", root), count = $("[data-count]", root), pick = $("[data-pick]", root);
    var data = null, loading = null, syl = 0;
    function load() {
      if (data) return Promise.resolve(data);
      if (!loading) loading = fetch(root.getAttribute("data-src")).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { data = j; return j; }).catch(function (e) { loading = null; throw e; });
      return loading;
    }
    /* שורה: [מילה, זנב מוטעם, העיצור שלפניו, מספר הברות] */
    function chips(list) {
      var by = {};
      list.forEach(function (r) { (by[r[3]] = by[r[3]] || []).push(r[0]); });
      return Object.keys(by).sort(function (a, b) { return a - b; }).map(function (n) {
        var l = by[n];
        return "<p><b>" + (n === "1" ? "Uma sílaba" : n + " sílabas") + "</b> " + l.slice(0, 120).map(esc).join(", ") + (l.length > 120 ? " e mais " + (l.length - 120) : "") + "</p>";
      }).join("");
    }
    function show(word, me) {
      var rich = [], full = [];
      data.forEach(function (r) {
        if (norm(r[0]) === norm(word) || r[1] !== me[1]) return;
        if (syl && r[3] !== syl) return;
        (me[2] && r[2] === me[2] ? rich : full).push(r);
      });
      var part = [];
      if (rich.length + full.length < 8 && me[1].length >= 3) {
        var end = me[1].slice(-2);
        data.forEach(function (r) { if (r[1] !== me[1] && r[1].slice(-2) === end && norm(r[0]) !== norm(word) && (!syl || r[3] === syl)) part.push(r); });
      }
      count.textContent = rich.length + full.length + part.length ? "Encontrado: " + (rich.length + full.length + part.length) + " rimas para a palavra " + word : "Nenhuma rima encontrada" + (syl ? " com este número de sílabas" : "") + ".";
      out.innerHTML = (rich.length ? "<h3>Rima rica (a consoante antes da tônica também coincide)</h3>" + chips(rich) : "") + (full.length ? "<h3>Rima completa (da sílaba tônica até o fim)</h3>" + chips(full) : "") + (part.length ? "<h3>Rima parcial (só a terminação coincide)</h3>" + chips(part) : "");
    }
    function search() {
      var v = norm(q.value);
      pick.innerHTML = "";
      if (v.length < 2) { out.innerHTML = ""; count.textContent = v ? "Digite pelo menos duas letras." : ""; return; }
      count.textContent = "Carregando o banco de dados…";
      load().then(function () {
        if (norm(q.value) !== v) return;
        var mine = data.filter(function (r) { return norm(r[0]) === v; }), exact = mine.length > 0;
        if (!exact) {
          for (var n = Math.min(3, v.length); n >= 2 && !mine.length; n--) {
            var end = v.slice(-n);
            mine = data.filter(function (r) { return norm(r[0]).slice(-n) === end; });
          }
        }
        var opts = [], keys = {};
        mine.forEach(function (r) { var k = r[1] + "|" + (exact ? r[2] : ""); if (!keys[k]) { keys[k] = { r: r, n: 0 }; opts.push(keys[k]); } keys[k].n++; });
        if (!opts.length) { out.innerHTML = ""; count.textContent = "Não encontramos uma palavra com essa terminação. Tente outra palavra com o mesmo som."; return; }
        opts.sort(function (a, b) { return b.n - a.n; });
        opts = opts.slice(0, 3);
        var word = q.value.trim();
        function choose(i) {
          var o = opts[i].r;
          show(word, exact ? o : [word, o[1], "", 0]);
          if (!exact) count.textContent += " (a palavra não está no banco de dados, então a pronúncia foi determinada pela grafia)";
          $$("button", pick).forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); });
        }
        if (opts.length > 1) {
          pick.innerHTML = "<span>Como se pronuncia? </span>" + opts.map(function (o) { return '<button type="button" aria-pressed="false">Curtir ' + esc(o.r[0]) + "</button>"; }).join("");
          $$("button", pick).forEach(function (b, i) { b.addEventListener("click", function () { choose(i); }); });
        }
        choose(0);
        once("charuzim_search");
      }).catch(function () { count.textContent = "Falha ao carregar. Verifique sua conexão e tente novamente."; });
    }
    later(q, search);
    q.addEventListener("focus", function () { load().catch(function () {}); });
    tries(root, q, search);
    $$("[data-syl]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        syl = +b.getAttribute("data-syl");
        $$("[data-syl]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        if (q.value) search();
      });
    });
  }

  var map = { nirdafot: dict, arami: dict, charuzim: charuzim };
  $$("[data-g26]").forEach(function (el) { var f = map[el.getAttribute("data-g26")]; if (f) f(el); });
})();
