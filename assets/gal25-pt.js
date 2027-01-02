(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function share(text, url, out) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var all = text + "\n" + url;
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { out.textContent = "Copiado. Você pode colá-lo no WhatsApp."; }, function () { out.textContent = all; });
    else out.textContent = all;
  }

  /* ---------- ראשי תיבות ---------- */
  function rashei(root) {
    function norm(s) { return s.replace(/["'״׳`\u0591-\u05C7.]/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }
    var items = null, index = null, dom = "";
    function load() {
      if (items) return;
      items = []; index = {};
      $$("[data-list] p", root).forEach(function (p) {
        var t = p.firstChild.textContent, d = p.textContent.slice(t.length).trim();
        var it = { t: t, d: d, k: norm(t), m: norm(d), g: (p.getAttribute("data-d") || "") };
        items.push(it); (index[it.k] = index[it.k] || []).push(it);
      });
    }
    function row(it) { return "<p><b>" + esc(it.t) + "</b> " + esc(it.d) + "</p>"; }
    var q = $("[data-q]", root), out = $("[data-res]", root), count = $("[data-count]", root), timer;
    function search() {
      load();
      var v = norm(q.value);
      if (!v && !dom) { out.innerHTML = ""; count.textContent = ""; return; }
      var a = [], b = [], c = [];
      items.forEach(function (it) {
        if (dom && it.g.indexOf(dom) < 0) return;
        if (!v) a.push(it);
        else if (it.k === v) a.push(it);
        else if (it.k.indexOf(v) === 0) b.push(it);
        else if (v.length > 1 && it.m.indexOf(v) >= 0) c.push(it);
      });
      var all = a.concat(b, c);
      count.textContent = all.length ? "Resultados encontrados: " + all.length + (all.length > 150 ? ", são exibidos os primeiros 150" : "") : "Nada encontrado. Tente com menos letras ou com uma palavra da definição.";
      out.innerHTML = all.slice(0, 150).map(row).join("");
    }
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { search(); if (q.value.length > 1) once("rashei_search"); }, 180); });
    var seen = {};
    function once(n) { if (!seen[n]) { seen[n] = 1; track(n); } }
    $$("[data-dom]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        dom = b.getAttribute("data-dom");
        $$("[data-dom]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        search();
      });
    });
    function lookup(w) {
      var k = norm(w);
      if (index[k]) return index[k];
      for (var i = 1; i <= 2 && k.length - i >= 2; i++) {
        if (!/^[והבלמכשד]+$/.test(k.slice(0, i))) break;
        if (index[k.slice(i)]) return index[k.slice(i)];
      }
      return null;
    }
    $("[data-decode]", root).addEventListener("click", function () {
      load();
      var text = $("[data-text]", root).value, res = $("[data-dres]", root), done = {}, rows = "", miss = [];
      var words = text.match(/[א-ת]+(?:["״][א-ת]+)+|[א-ת]{1,5}['׳](?![א-ת])/g) || [];
      words.forEach(function (w) {
        if (done[w]) return; done[w] = 1;
        var f = lookup(w);
        if (f) rows += "<p><b>" + esc(w) + "</b> " + f.map(function (x) { return esc(x.d); }).join(" / ") + "</p>";
        else miss.push(w);
      });
      if (!words.length) res.innerHTML = "<p>Não foi encontrada no texto nenhuma palavra com aspas ou apóstrofo hebraicos. Cole um texto que tenha abreviaturas.</p>";
      else res.innerHTML = rows + (miss.length ? "<p>Não estão na base: " + esc(miss.join(", ")) + "</p>" : "");
      track("rashei_decode");
    });
  }

  /* ---------- ציורים למבחן IQ ---------- */
  function shape(s, x, y, r, f) {
    var fill = f === 2 ? "#14213d" : f === 1 ? "#8ea6e8" : "none", a = ' fill="' + fill + '" stroke="#14213d" stroke-width="3"';
    if (s === "c") return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + a + "/>";
    if (s === "s") return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '"' + a + "/>";
    if (s === "t") return '<polygon points="' + x + "," + (y - r) + " " + (x + r) + "," + (y + r) + " " + (x - r) + "," + (y + r) + '"' + a + "/>";
    return '<polygon points="' + x + "," + (y - r - 2) + " " + (x + r + 2) + "," + y + " " + x + "," + (y + r + 2) + " " + (x - r - 2) + "," + y + '"' + a + "/>";
  }
  var SEG = [[20, 20, 80, 20], [20, 50, 80, 50], [20, 80, 80, 80], [20, 20, 20, 80], [50, 20, 50, 80], [80, 20, 80, 80], [20, 20, 80, 80], [80, 20, 20, 80]];
  function cellInner(c) {
    if (c.seg) return c.seg.map(function (i) { var l = SEG[i]; return '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="#14213d" stroke-width="5" stroke-linecap="round"/>'; }).join("");
    if (c.a != null) return '<g transform="rotate(' + c.a + ' 50 50)"><path d="M50 14 L70 42 H58 V84 H42 V42 H30 Z" fill="' + (c.f === 2 ? "#14213d" : "none") + '" stroke="#14213d" stroke-width="3"/></g>';
    var n = c.n || 1, pos = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[22, 50], [50, 50], [78, 50]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]] }[n];
    var r = n === 1 ? 26 : n === 3 ? 11 : 15;
    return pos.map(function (p) { return shape(c.s, p[0], p[1], r, c.f || 0); }).join("");
  }
  function key(c) { return JSON.stringify([c.s, c.n || 1, c.f || 0, c.a, c.seg && c.seg.slice().sort()]); }
  function cellSvg(c) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + cellInner(c) + "</svg>"; }
  function gridSvg(cells) {
    var h = '<svg class="g25-fig" viewBox="0 0 306 306" role="img" aria-label="Grade de figuras de 3 por 3; falta o quadrado de baixo à direita">';
    for (var i = 0; i < 9; i++) {
      var x = (i % 3) * 102 + 2, y = Math.floor(i / 3) * 102 + 2;
      h += '<rect x="' + x + '" y="' + y + '" width="98" height="98" rx="8" fill="#fff" stroke="#0a5cff" stroke-width="2"/>';
      h += i === 8 ? '<text x="' + (x + 49) + '" y="' + (y + 65) + '" text-anchor="middle" font-size="46" font-weight="800" fill="#0a3fb5">?</text>' : '<g transform="translate(' + x + " " + y + ') scale(.98)">' + cellInner(cells[i]) + "</g>";
    }
    return h + "</svg>";
  }
  /* הטבלה מצוירת משמאל לימין, והמשבצת החסרה היא השלישית בשורה השלישית */
  function matrix(f) { var a = []; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) a.push(f(r, c)); return a; }
  var S = ["c", "s", "t"];
  var M = [
    { c: matrix(function (r, c) { return { s: S[r], n: c + 1 }; }), w: [{ s: "t", n: 2 }, { s: "s", n: 3 }, { s: "c", n: 3 }, { s: "t", n: 1 }, { s: "t", n: 4 }], e: "Cada linha tem a mesma figura e a quantidade de figuras aumenta: 1, 2, 3." },
    { c: matrix(function (r, c) { return { s: S[(r + c) % 3], f: r === 0 ? 0 : r === 1 ? 1 : 2 }; }), w: [{ s: "s", f: 1 }, { s: "c", f: 2 }, { s: "t", f: 2 }, { s: "s", f: 0 }, { s: "d", f: 2 }], e: "Cada linha e cada coluna têm cada figura uma única vez, e cada linha tem o seu próprio tom." },
    { c: matrix(function (r, c) { return { a: r * 90 + c * 45 }; }), w: [{ a: 225 }, { a: 315 }, { a: 180 }, { a: 90 }, { a: 0 }], e: "A seta gira 45 graus no sentido horário em cada quadrado da linha. Terceira linha: 180, 225, 270." },
    { c: matrix(function (r, c) { return { s: S[(c + 2 * r) % 3], n: ((r + c) % 3) + 1 }; }), w: [{ s: "s", n: 3 }, { s: "s", n: 1 }, { s: "s", n: 2 }, { s: "t", n: 2 }, { s: "c", n: 3 }], e: "Cada linha e cada coluna têm cada figura uma vez e cada quantidade uma vez. Falta um círculo, duas vezes." },
    { c: matrix(function (r, c) { var a = [[0], [3], [6]][r], b = [[2], [5], [1]][r]; return { seg: c === 0 ? a : c === 1 ? b : a.concat(b) }; }), w: [{ seg: [6] }, { seg: [1] }, { seg: [6, 2] }, { seg: [7, 1] }, { seg: [6, 1, 4] }], e: "O terceiro quadrado de cada linha reúne os traços dos dois primeiros." },
    { c: matrix(function (r, c) { return { s: ["c", "s", "d"][r], n: r + c + 1 > 5 ? 5 : r + c + 1, f: c }; }), w: [{ s: "d", n: 4, f: 2 }, { s: "d", n: 5, f: 1 }, { s: "s", n: 5, f: 2 }, { s: "d", n: 3, f: 2 }, { s: "c", n: 5, f: 2 }], e: "A figura depende da linha, o tom depende da coluna, e a quantidade aumenta em um a cada passo para a direita e para baixo: 5 losangos cheios." },
    { c: matrix(function (r, c) { var a = [[0, 3, 4], [6, 7, 1], [0, 2, 4]][r], b = [[0, 5], [1, 4], [2, 3]][r]; var x = a.filter(function (i) { return b.indexOf(i) < 0; }).concat(b.filter(function (i) { return a.indexOf(i) < 0; })); return { seg: c === 0 ? a : c === 1 ? b : x }; }), w: [{ seg: [0, 2, 3, 4] }, { seg: [0, 4] }, { seg: [2] }, { seg: [0, 2, 3] }, { seg: [3, 4] }], e: "Na terceira coluna ficam só os traços que estão em apenas um dos dois quadrados, não nos dois. O traço de baixo está nos dois, por isso desaparece." },
    { c: matrix(function (r, c) { return { a: (r * 90 + c * 135) % 360, f: (r + c) % 2 ? 0 : 2 }; }), w: [{ a: 90, f: 0 }, { a: 45, f: 2 }, { a: 135, f: 2 }, { a: 270, f: 2 }, { a: 315, f: 0 }], e: "A seta gira 135 graus em cada passo e a cor alterna. Resposta: 90 graus, cheia." }
  ];
  M.forEach(function (m) { var last = m.c[8]; if (last.a != null) last.a %= 360; m.c.forEach(function (x) { if (x.a != null) x.a %= 360; }); });

  /* ---------- סדרות, אנלוגיות, סיבוב ---------- */
  var SER = [
    ["3, 6, 12, 24, ?", ["36", "48", "30", "42", "46", "50"], 1, "Cada número é multiplicado por 2."],
    ["2, 5, 10, 17, 26, ?", ["35", "36", "37", "39", "34", "41"], 2, "As diferenças são 3, 5, 7, 9, então a próxima é 11."],
    ["81, 27, 9, 3, ?", ["0", "2", "1", "6", "9", "3"], 2, "Divide-se por 3 em cada passo."],
    ["1, 4, 2, 8, 6, 24, 22, ?", ["88", "20", "44", "66", "90", "26"], 0, "Alterna-se: multiplicar por 4 e depois subtrair 2: 22 por 4."],
    ["2, 3, 5, 9, 17, ?", ["31", "33", "34", "26", "29", "35"], 1, "Cada número é o anterior multiplicado por 2, menos 1."],
    ["5, 7, 12, 19, 31, ?", ["43", "48", "50", "52", "46", "62"], 2, "Cada número é a soma dos dois anteriores."]
  ];
  var ANA = [
    ["A chave está para a fechadura assim como a senha está para...", ["o teclado", "a conta", "a tela", "o segredo"], 1, "A chave abre a fechadura, e a senha abre a conta."],
    ["A hora está para o minuto assim como o metro está para...", ["o quilômetro", "o peso", "o centímetro", "o comprimento"], 2, "A unidade grande em relação a uma unidade menor do mesmo tipo."],
    ["A semente está para a árvore assim como o ovo está para...", ["o ninho", "a ave", "a pena", "a gema"], 1, "Daquilo a partir do qual algo se desenvolve para aquilo em que se transforma."],
    ["Qual palavra não pertence ao grupo?", ["violín", "guitarra", "flauta", "arpa"], 2, "Na flauta se sopra. Os outros três produzem som com cordas."],
    ["Todas as flores do jardim são vermelhas. Algumas plantas do jardim não são vermelhas. O que se pode concluir com segurança?", ["Não há flores no jardim", "Algumas plantas do jardim não são flores", "Tudo que é vermelho é uma flor", "Algumas flores não são plantas"], 1, "Uma planta que não é vermelha não pode ser uma flor do jardim."]
  ];
  var SHAPES = [
    [[0, 0], [0, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
    [[0, 0], [1, 0], [0, 1], [0, 2], [0, 3]],
    [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [0, 1]]
  ];
  function normPts(p) {
    var mx = Math.min.apply(null, p.map(function (a) { return a[0]; })), my = Math.min.apply(null, p.map(function (a) { return a[1]; }));
    return p.map(function (a) { return [a[0] - mx, a[1] - my]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  }
  function rot(p, k) { for (var i = 0; i < k; i++) p = p.map(function (a) { return [-a[1], a[0]]; }); return normPts(p); }
  function mirror(p) { return normPts(p.map(function (a) { return [-a[0], a[1]]; })); }
  function polySvg(p, label) {
    var w = Math.max.apply(null, p.map(function (a) { return a[0]; })) + 1, h = Math.max.apply(null, p.map(function (a) { return a[1]; })) + 1, ox = (100 - w * 20) / 2, oy = (100 - h * 20) / 2;
    return '<svg viewBox="0 0 100 100" ' + (label ? 'class="g25-fig" style="max-width:140px" role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + ">" + p.map(function (a) { return '<rect x="' + (ox + a[0] * 20) + '" y="' + (oy + a[1] * 20) + '" width="20" height="20" fill="#8ea6e8" stroke="#14213d" stroke-width="2"/>'; }).join("") + "</svg>";
  }
  function shuffle(n, seed) { var a = [], i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; var j = Math.floor(seed / 233280 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function questions() {
    var Q = [];
    M.forEach(function (m, i) {
      var all = [m.c[8]].concat(m.w), o = shuffle(6, 11 + i * 37);
      Q.push({ type: "Figuras", q: "Qual figura completa a grade?", fig: gridSvg(m.c), opts: o.map(function (k) { return cellSvg(all[k]); }), keys: o.map(function (k) { return key(all[k]); }), a: o.indexOf(0), e: m.e });
    });
    SER.forEach(function (s) { Q.push({ type: "Números", q: "Qual é o próximo número da sequência?", fig: '<p class="g25-seq">' + s[0] + "</p>", opts: s[1], a: s[2], e: s[3] }); });
    ANA.forEach(function (s) { Q.push({ type: "Palavras e lógica", q: s[0], fig: "", opts: s[1], a: s[2], e: s[3], two: true }); });
    SHAPES.forEach(function (p, i) {
      var m = mirror(p), right = rot(p, 1 + (i % 3)), all = [right, rot(m, 0), rot(m, 1), rot(m, 2)], o = shuffle(4, 5 + i * 91);
      Q.push({ type: "Visão espacial", q: "Qual opção é a mesma figura depois de girada, sem espelhá-la?", fig: polySvg(normPts(p), "A figura original"), opts: o.map(function (k) { return polySvg(all[k]); }), keys: o.map(function (k) { return JSON.stringify(all[k]); }), a: o.indexOf(0), e: "As outras três opções são a imagem espelhada da figura: por mais que você as gire, não coincidem com ela.", two: true });
    });
    return Q;
  }

  function iq(root) {
    var Q = questions(), box = $("[data-box]", root), i = 0, ans = [], t0 = 0;
    function show(focus) {
      var q = Q[i];
      box.innerHTML = '<div class="g25-card"><p>Pergunta ' + (i + 1) + " de " + Q.length + " · " + q.type + '</p><div class="g25-bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + q.q + "</p>" + q.fig + '<div class="g25-opts' + (q.two ? " g25-two" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" data-o="' + k + '" aria-label="Opção ' + (k + 1) + (q.keys ? "" : ": " + esc(o)) + '">' + o + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>Pergunta anterior</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-o]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-o"); i++; if (i < Q.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var by = {}, right = 0;
      Q.forEach(function (q, k) { var t = by[q.type] = by[q.type] || [0, 0]; t[1]++; if (ans[k] === q.a) { t[0]++; right++; } });
      var min = Math.max(1, Math.round((Date.now() - t0) / 60000));
      var level = right >= 21 ? "Excelente. Você acertou quase tudo, inclusive as perguntas difíceis." : right >= 16 ? "Muito bem. Você descobriu a maioria das regras." : right >= 10 ? "Bastante bom. Vale a pena praticar alguns tipos de pergunta." : "É um começo. Leia as explicações e tente de novo em alguns dias.";
      var h = '<div class="g25-card"><h3 tabindex="-1" data-h>Respostas corretas: ' + right + " de " + Q.length + "</h3><p>" + level + " Tempo: cerca de " + min + " minutos.</p><ul>";
      Object.keys(by).forEach(function (t) { h += "<li>" + t + ": " + by[t][0] + " de " + by[t][1] + '<div class="g25-bar"><i style="width:' + (by[t][0] / by[t][1] * 100) + '%"></i></div></li>'; });
      h += '</ul><p class="g25-note">Isto é uma prática para diversão, não um diagnóstico. Não é um QI: para isso é preciso um teste padronizado aplicado por um profissional.</p><p><button type="button" class="g25-btn g25-main" data-share>Compartilhar o resultado</button> <button type="button" class="g25-btn" data-again>Começar de novo</button></p><p data-msg role="status"></p></div><h3>Explicações de todas as perguntas</h3>';
      Q.forEach(function (q, k) {
        var ok = ans[k] === q.a;
        h += '<details class="g25-card"><summary>Pergunta ' + (k + 1) + " · " + q.type + ' · <span class="' + (ok ? "g25-ok" : "g25-no") + '">' + (ok ? "Correta" : "Incorreta") + '</span></summary><p class="g25-q">' + q.q + "</p>" + q.fig + '<p>A resposta correta:</p><div class="g25-opts"><button type="button" disabled>' + q.opts[q.a] + "</button></div><p>" + q.e + "</p></details>";
      });
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Você acertou " + right + " de " + Q.length + " no teste. E você, quantas?", "https://hakelim.com/kelim/chashiva/mivchan-iq/pt/?utm_source=share&utm_medium=result", $("[data-msg]", box)); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; t0 = Date.now(); show(true); });
      track("iq_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { t0 = Date.now(); this.parentNode.hidden = true; show(true); track("iq_start"); });
    root.g25 = { questions: Q };
  }

  /* ---------- מבחן אישיות: חמש התכונות הגדולות, פריטי IPIP (נחלת הכלל), תרגום שלנו ---------- */
  var TRAITS = [
    ["Extroversão", "A energia que você recebe das pessoas e da atividade.", "Você tende à calma, à escuta e a um círculo pequeno. É uma vantagem em trabalhos que pedem concentração. Antes de um evento grande, reserve tempo para recarregar as energias.", "Você se adapta: gosta de companhia e também precisa de calma. Observe depois de quais dias fica esgotado(a) e depois de quais fica cheio(a) de energia.", "As pessoas lhe dão energia, você puxa conversas e se sente à vontade no centro. Lembre-se de deixar espaço para quem fala menos."],
    ["Amabilidade", "Sua atenção aos outros e seu gosto por cooperar.", "Você é direto(a) e defende seus interesses. É útil ao negociar. Repare em como a outra pessoa recebe o que você diz.", "Você sabe ceder e também se manter firme. Decida de antemão quando fazer uma coisa ou outra.", "Você é caloroso(a) e atento(a) às emoções. Cuide para não dizer sim quando pensa não."],
    ["Responsabilidade", "A ordem, a constância e terminar o que começa.", "Você é flexível e espontâneo(a). Para que nada lhe escape, coloque um lembrete e um lugar fixo para as suas coisas.", "Você é organizado(a) quando é preciso. Uma lista curta de três coisas por dia vai fortalecer sua constância.", "Você planeja, cuida dos detalhes e termina o que faz. Permita-se não querer que tudo saia perfeito."],
    ["Estabilidade emocional", "Sua facilidade para manter a calma sob pressão.", "Você sente as coisas com intensidade e se preocupa. Dormir, se movimentar e conversar com alguém próximo ajudam. Se isso pesa no dia a dia, converse com um profissional.", "A pressão às vezes afeta você. Identifique o que a provoca e o que acalma você.", "Você mantém a calma na maioria das situações. Lembre-se de que quem está ao seu redor talvez se preocupe mais: vale a pena perguntar."],
    ["Abertura", "A curiosidade, a imaginação e o interesse por ideias novas.", "Você é prático(a) e prefere o conhecido e testado. Isso evita erros. Uma vez por mês, experimente algo novo.", "Você combina o novo e o habitual conforme o caso.", "Você se atrai por ideias, imaginação e pensamento abstrato. Escolha uma ideia e leve-a até o fim."]
  ];
  var ITEMS = [
    "Nas festas costumo ser o centro das atenções", "-O que os outros vivem não me interessa muito", "Chego bem preparado(a)", "-Estresso-me com facilidade", "Tenho um vocabulário amplo",
    "-Não sou de falar muito", "Interesso-me pelas pessoas", "-Deixo minhas coisas espalhadas por toda parte", "Na maior parte do tempo estou relaxado(a)", "-Tenho dificuldade para entender ideias abstratas",
    "Sinto-me à vontade em companhia", "-Às vezes magoo as pessoas com minhas palavras", "Presto atenção aos detalhes", "-Tendo a me preocupar", "Tenho uma imaginação muito viva",
    "-Fico em segundo plano", "Coloco-me facilmente no lugar dos outros", "-Bagunço as coisas", "-Raramente me sinto para baixo(a)|+", "-Ideias abstratas não me interessam",
    "Sou eu quem puxa as conversas", "-Os problemas dos outros não me interessam", "Faço minhas tarefas sem demora", "-Distraio-me e fico agitado(a) com facilidade", "Tenho ótimas ideias",
    "-Não tenho muito o que dizer", "Tenho um coração terno", "-Costumo esquecer de pôr as coisas no lugar", "-Irrito-me com facilidade", "-Minha imaginação não tem nada de extraordinário",
    "Em eventos converso com muitas pessoas diferentes", "-Os outros não me interessam muito", "A ordem é importante para mim", "-Meu humor muda muito", "Entendo as coisas rapidamente",
    "-Não gosto de chamar a atenção", "Dedico tempo aos outros", "-Às vezes fujo das minhas obrigações", "-Tenho mudanças de humor frequentes", "Às vezes uso palavras incomuns",
    "Não me incomoda ser o centro das atenções", "Sinto as emoções dos outros", "Trabalho seguindo um horário", "-Irrito-me com facilidade", "Tomo tempo para refletir sobre as coisas",
    "-Com desconhecidos sou reservado(a)", "As pessoas se sentem à vontade comigo", "Sou meticuloso(a) no meu trabalho", "-Com frequência me sinto triste", "Estou cheio(a) de ideias"
  ];
  /* לכל פריט: תכונה לפי המקום במחזור של חמש, וכיוון */
  var KEYS = ITEMS.map(function (s, i) {
    var t = i % 5, minus = s.charAt(0) === "-", text = s.replace(/^-/, "");
    var plus = /\|\+$/.test(text); text = text.replace(/\|\+$/, "");
    return { t: t, rev: minus && !plus, text: text };
  });
  var LIKERT = ["Nada parecido comigo", "Pouco parecido comigo", "Nem sim nem não", "Bastante parecido comigo", "Totalmente parecido comigo"];
  function score(ans) {
    var s = [0, 0, 0, 0, 0];
    KEYS.forEach(function (k, i) { s[k.t] += k.rev ? 6 - ans[i] : ans[i]; });
    return s.map(function (v) { return Math.round((v - 10) / 40 * 100); });
  }
  function ishiut(root) {
    var box = $("[data-box]", root), i = 0, ans = [], other = null;
    var m = /^#r=(\d{1,3}(?:-\d{1,3}){4})$/.exec(location.hash);
    if (m) other = m[1].split("-").map(function (x) { return Math.min(100, +x); });
    if (other) $("[data-friend]", root).hidden = false;
    function show(focus) {
      var k = KEYS[i];
      box.innerHTML = '<div class="g25-card"><p>Frase ' + (i + 1) + " de " + KEYS.length + '</p><div class="g25-bar"><i style="width:' + (i / KEYS.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + k.text + '</p><div class="g25-likert">' + LIKERT.map(function (l, v) { return '<button type="button" data-v="' + (v + 1) + '">' + l + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>Frase anterior</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-v]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-v"); i++; if (i < KEYS.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var s = score(ans), h = '<div class="g25-card"><h3 tabindex="-1" data-h>Seu perfil</h3><p>A pontuação de cada traço vai de 0 a 100 na escala do próprio questionário. Não é um percentil nem uma comparação com a população.</p></div>';
      TRAITS.forEach(function (t, k) {
        var v = s[k], txt = v < 40 ? t[2] : v > 60 ? t[4] : t[3];
        h += '<div class="g25-card"><h3>' + t[0] + ": " + v + '</h3><div class="g25-bar"><i style="width:' + v + '%"></i></div><p>' + t[1] + "</p><p>" + txt + "</p>" + (other ? "<p><b>A pessoa que compartilhou com você: " + other[k] + "</b>" + (Math.abs(other[k] - v) <= 12 ? " · Aqui vocês se parecem." : " · Aqui são diferentes: um bom tema de conversa.") + '</p><div class="g25-bar"><i style="width:' + other[k] + '%;background:#0a7d3f"></i></div>' : "") + "</div>";
      });
      h += '<p><button type="button" class="g25-btn g25-main" data-share>Enviar para um amigo comparar</button> <button type="button" class="g25-btn" data-again>Começar de novo</button></p><p data-msg role="status"></p>';
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Fiz um teste de personalidade. Faça também e veja em que nos parecemos e em que somos diferentes:", "https://hakelim.com/kelim/chashiva/mivchan-ishiut/pt/?utm_source=share&utm_medium=compare#r=" + s.join("-"), $("[data-msg]", box)); track("ishiut_share"); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; show(true); });
      track("ishiut_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { this.parentNode.hidden = true; show(true); track("ishiut_start"); });
    root.g25 = { keys: KEYS, score: score };
  }

  var map = { rashei: rashei, iq: iq, ishiut: ishiut };
  $$("[data-g25]").forEach(function (el) { var f = map[el.getAttribute("data-g25")]; if (f) f(el); });
})();
