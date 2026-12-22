(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function share(text, url, out) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var all = text + "\n" + url;
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { out.textContent = "Copié. Vous pouvez le coller dans WhatsApp."; }, function () { out.textContent = all; });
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
      count.textContent = all.length ? "Résultats trouvés : " + all.length + (all.length > 150 ? ", les 150 premiers sont affichés" : "") : "Rien trouvé. Essayez avec moins de lettres, ou avec un mot de la définition.";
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
      if (!words.length) res.innerHTML = "<p>Aucun mot avec des guillemets ou une apostrophe hébraïques n’a été trouvé dans le texte. Collez un texte contenant des abréviations.</p>";
      else res.innerHTML = rows + (miss.length ? "<p>Introuvables dans la base : " + esc(miss.join(", ")) + "</p>" : "");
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
    var h = '<svg class="g25-fig" viewBox="0 0 306 306" role="img" aria-label="Grille de 3 sur 3 formes, la case en bas à droite est manquante">';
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
    { c: matrix(function (r, c) { return { s: S[r], n: c + 1 }; }), w: [{ s: "t", n: 2 }, { s: "s", n: 3 }, { s: "c", n: 3 }, { s: "t", n: 1 }, { s: "t", n: 4 }], e: "Chaque ligne contient la même forme, et le nombre de formes augmente : 1, 2, 3." },
    { c: matrix(function (r, c) { return { s: S[(r + c) % 3], f: r === 0 ? 0 : r === 1 ? 1 : 2 }; }), w: [{ s: "s", f: 1 }, { s: "c", f: 2 }, { s: "t", f: 2 }, { s: "s", f: 0 }, { s: "d", f: 2 }], e: "Chaque ligne et chaque colonne contient chaque forme une seule fois, et chaque ligne a sa propre teinte." },
    { c: matrix(function (r, c) { return { a: r * 90 + c * 45 }; }), w: [{ a: 225 }, { a: 315 }, { a: 180 }, { a: 90 }, { a: 0 }], e: "La flèche tourne de 45 degrés dans le sens des aiguilles d’une montre à chaque case de la ligne. Troisième ligne : 180, 225, 270." },
    { c: matrix(function (r, c) { return { s: S[(c + 2 * r) % 3], n: ((r + c) % 3) + 1 }; }), w: [{ s: "s", n: 3 }, { s: "s", n: 1 }, { s: "s", n: 2 }, { s: "t", n: 2 }, { s: "c", n: 3 }], e: "Chaque ligne et chaque colonne contient chaque forme une fois et chaque quantité une fois. Il manque un cercle, en double." },
    { c: matrix(function (r, c) { var a = [[0], [3], [6]][r], b = [[2], [5], [1]][r]; return { seg: c === 0 ? a : c === 1 ? b : a.concat(b) }; }), w: [{ seg: [6] }, { seg: [1] }, { seg: [6, 2] }, { seg: [7, 1] }, { seg: [6, 1, 4] }], e: "La troisième case de chaque ligne réunit les traits des deux premières." },
    { c: matrix(function (r, c) { return { s: ["c", "s", "d"][r], n: r + c + 1 > 5 ? 5 : r + c + 1, f: c }; }), w: [{ s: "d", n: 4, f: 2 }, { s: "d", n: 5, f: 1 }, { s: "s", n: 5, f: 2 }, { s: "d", n: 3, f: 2 }, { s: "c", n: 5, f: 2 }], e: "La forme dépend de la ligne, la teinte de la colonne, et la quantité augmente de un à chaque pas vers la droite et vers le bas : 5 losanges pleins." },
    { c: matrix(function (r, c) { var a = [[0, 3, 4], [6, 7, 1], [0, 2, 4]][r], b = [[0, 5], [1, 4], [2, 3]][r]; var x = a.filter(function (i) { return b.indexOf(i) < 0; }).concat(b.filter(function (i) { return a.indexOf(i) < 0; })); return { seg: c === 0 ? a : c === 1 ? b : x }; }), w: [{ seg: [0, 2, 3, 4] }, { seg: [0, 4] }, { seg: [2] }, { seg: [0, 2, 3] }, { seg: [3, 4] }], e: "Dans la troisième colonne ne restent que les traits présents dans une seule des deux cases, et non dans les deux. Le trait du bas figure dans les deux : il disparaît donc." },
    { c: matrix(function (r, c) { return { a: (r * 90 + c * 135) % 360, f: (r + c) % 2 ? 0 : 2 }; }), w: [{ a: 90, f: 0 }, { a: 45, f: 2 }, { a: 135, f: 2 }, { a: 270, f: 2 }, { a: 315, f: 0 }], e: "La flèche tourne de 135 degrés à chaque pas, et la couleur alterne. Réponse : 90 degrés, pleine." }
  ];
  M.forEach(function (m) { var last = m.c[8]; if (last.a != null) last.a %= 360; m.c.forEach(function (x) { if (x.a != null) x.a %= 360; }); });

  /* ---------- סדרות, אנלוגיות, סיבוב ---------- */
  var SER = [
    ["3, 6, 12, 24, ?", ["36", "48", "30", "42", "46", "50"], 1, "Chaque nombre est multiplié par 2."],
    ["2, 5, 10, 17, 26, ?", ["35", "36", "37", "39", "34", "41"], 2, "Les écarts sont 3, 5, 7, 9, le suivant est donc 11."],
    ["81, 27, 9, 3, ?", ["0", "2", "1", "6", "9", "3"], 2, "On divise par 3 à chaque étape."],
    ["1, 4, 2, 8, 6, 24, 22, ?", ["88", "20", "44", "66", "90", "26"], 0, "On alterne : multiplier par 4 puis soustraire 2 : 22 fois 4."],
    ["2, 3, 5, 9, 17, ?", ["31", "33", "34", "26", "29", "35"], 1, "Chaque nombre est le précédent multiplié par 2, moins 1."],
    ["5, 7, 12, 19, 31, ?", ["43", "48", "50", "52", "46", "62"], 2, "Chaque nombre est la somme des deux précédents."]
  ];
  var ANA = [
    ["La clé est à la serrure ce que le mot de passe est au...", ["clavier", "compte", "écran", "secret"], 1, "La clé ouvre la serrure, et le mot de passe ouvre le compte."],
    ["L’heure est à la minute ce que le mètre est au...", ["kilomètre", "poids", "centimètre", "longueur"], 2, "La grande unité face à une unité plus petite du même type."],
    ["La graine est à l’arbre ce que l’œuf est au/à la...", ["nid", "oiseau", "plume", "jaune d’œuf"], 1, "De ce à partir de quoi la chose se développe vers ce qu’elle devient."],
    ["Quel mot est l’intrus ?", ["violon", "guitare", "flûte", "harpe"], 2, "On souffle dans la flûte. Les trois autres produisent un son avec des cordes."],
    ["Toutes les fleurs du jardin sont rouges. Certaines plantes du jardin ne sont pas rouges. Qu’en déduit-on à coup sûr ?", ["Il n’y a pas de fleurs dans le jardin", "Certaines plantes du jardin ne sont pas des fleurs", "Tout ce qui est rouge est une fleur", "Certaines fleurs ne sont pas des plantes"], 1, "Une plante qui n’est pas rouge ne peut pas être une fleur du jardin."]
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
      Q.push({ type: "Formes", q: "Quelle forme complète la grille ?", fig: gridSvg(m.c), opts: o.map(function (k) { return cellSvg(all[k]); }), keys: o.map(function (k) { return key(all[k]); }), a: o.indexOf(0), e: m.e });
    });
    SER.forEach(function (s) { Q.push({ type: "Nombres", q: "Quel est le nombre suivant de la suite ?", fig: '<p class="g25-seq">' + s[0] + "</p>", opts: s[1], a: s[2], e: s[3] }); });
    ANA.forEach(function (s) { Q.push({ type: "Mots et logique", q: s[0], fig: "", opts: s[1], a: s[2], e: s[3], two: true }); });
    SHAPES.forEach(function (p, i) {
      var m = mirror(p), right = rot(p, 1 + (i % 3)), all = [right, rot(m, 0), rot(m, 1), rot(m, 2)], o = shuffle(4, 5 + i * 91);
      Q.push({ type: "Vision spatiale", q: "Quelle option est la même forme après rotation, sans retournement ?", fig: polySvg(normPts(p), "La forme d’origine"), opts: o.map(function (k) { return polySvg(all[k]); }), keys: o.map(function (k) { return JSON.stringify(all[k]); }), a: o.indexOf(0), e: "Les trois autres options sont l’image miroir de la forme : quelle que soit la façon de les tourner, elles ne se superposent pas à elle.", two: true });
    });
    return Q;
  }

  function iq(root) {
    var Q = questions(), box = $("[data-box]", root), i = 0, ans = [], t0 = 0;
    function show(focus) {
      var q = Q[i];
      box.innerHTML = '<div class="g25-card"><p>Question ' + (i + 1) + " sur " + Q.length + " · " + q.type + '</p><div class="g25-bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + q.q + "</p>" + q.fig + '<div class="g25-opts' + (q.two ? " g25-two" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" data-o="' + k + '" aria-label="Option ' + (k + 1) + (q.keys ? "" : ": " + esc(o)) + '">' + o + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>Question précédente</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-o]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-o"); i++; if (i < Q.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var by = {}, right = 0;
      Q.forEach(function (q, k) { var t = by[q.type] = by[q.type] || [0, 0]; t[1]++; if (ans[k] === q.a) { t[0]++; right++; } });
      var min = Math.max(1, Math.round((Date.now() - t0) / 60000));
      var level = right >= 21 ? "Excellent. Vous avez presque tout réussi, y compris les questions difficiles." : right >= 16 ? "Très bien. Vous avez repéré la plupart des règles." : right >= 10 ? "Assez bien. Certains types de questions méritent de l’entraînement." : "C’est un début. Lisez les explications et réessayez dans quelques jours.";
      var h = '<div class="g25-card"><h3 tabindex="-1" data-h>Bonnes réponses : ' + right + " sur " + Q.length + "</h3><p>" + level + " Temps : environ " + min + " minutes.</p><ul>";
      Object.keys(by).forEach(function (t) { h += "<li>" + t + ": " + by[t][0] + " sur " + by[t][1] + '<div class="g25-bar"><i style="width:' + (by[t][0] / by[t][1] * 100) + '%"></i></div></li>'; });
      h += '</ul><p class="g25-note">C’est un entraînement pour le plaisir, pas un diagnostic. Ce n’est pas un quotient intellectuel : il faudrait pour cela un test standardisé administré par un professionnel.</p><p><button type="button" class="g25-btn g25-main" data-share>Partager le résultat</button> <button type="button" class="g25-btn" data-again>Recommencer</button></p><p data-msg role="status"></p></div><h3>Explications de toutes les questions</h3>';
      Q.forEach(function (q, k) {
        var ok = ans[k] === q.a;
        h += '<details class="g25-card"><summary>Question ' + (k + 1) + " · " + q.type + ' · <span class="' + (ok ? "g25-ok" : "g25-no") + '">' + (ok ? "Juste" : "Faux") + '</span></summary><p class="g25-q">' + q.q + "</p>" + q.fig + '<p>La bonne réponse :</p><div class="g25-opts"><button type="button" disabled>' + q.opts[q.a] + "</button></div><p>" + q.e + "</p></details>";
      });
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("J’ai réussi " + right + " sur " + Q.length + " au test. Et vous, combien ?", "https://hakelim.com/kelim/chashiva/mivchan-iq/?utm_source=share&utm_medium=result", $("[data-msg]", box)); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; t0 = Date.now(); show(true); });
      track("iq_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { t0 = Date.now(); this.parentNode.hidden = true; show(true); track("iq_start"); });
    root.g25 = { questions: Q };
  }

  /* ---------- מבחן אישיות: חמש התכונות הגדולות, פריטי IPIP (נחלת הכלל), תרגום שלנו ---------- */
  var TRAITS = [
    ["Extraversion", "L’énergie que vous apportent les gens et l’activité.", "Vous penchez vers le calme, l’écoute et un petit cercle. C’est un atout dans un travail qui demande de la concentration. Avant un grand événement, prévoyez du temps pour recharger vos batteries.", "Vous vous adaptez : vous appréciez la compagnie et avez aussi besoin de calme. Observez après quelles journées vous êtes épuisé(e) et après lesquelles vous êtes plein(e) d’énergie.", "Les gens vous rechargent, vous engagez la conversation et vous êtes à l’aise au centre. Pensez à laisser de la place à ceux qui parlent moins."],
    ["Amabilité", "Votre attention aux autres et votre goût pour la coopération.", "Vous êtes direct(e) et défendez vos intérêts. C’est utile en négociation. Vérifiez comment vos propos sont reçus en face.", "Vous savez céder comme tenir bon. Décidez à l’avance quand faire l’un ou l’autre.", "Vous êtes chaleureux(se) et attentif(ve) aux émotions. Veillez à ne pas dire oui quand vous pensez non."],
    ["Conscience (rigueur)", "L’ordre, la persévérance et le fait de terminer ce qu’on a commencé.", "Vous êtes souple et spontané(e). Pour que rien ne passe à la trappe, fixez un rappel et une place fixe pour vos affaires.", "Vous êtes organisé(e) quand il le faut. Une courte liste de trois choses par jour renforcera votre persévérance.", "Vous planifiez, soignez les détails et finissez ce que vous faites. Autorisez-vous à ne pas tout vouloir parfait."],
    ["Stabilité émotionnelle", "Votre facilité à rester calme sous pression.", "Vous ressentez les choses intensément et vous vous inquiétez. Le sommeil, le mouvement et une conversation avec un proche aident. Si cela pèse au quotidien, parlez-en à un professionnel.", "La pression vous affecte parfois. Repérez ce qui la déclenche et ce qui vous apaise.", "Vous êtes calme dans la plupart des situations. Souvenez-vous que votre entourage s’inquiète peut-être davantage : cela vaut la peine de demander."],
    ["Ouverture", "La curiosité, l’imagination et l’intérêt pour les idées nouvelles.", "Vous êtes pragmatique et préférez le connu et l’éprouvé. Cela évite des erreurs. Une fois par mois, essayez une chose nouvelle.", "Vous combinez nouveauté et habitudes selon les cas.", "Les idées, l’imagination et la pensée abstraite vous attirent. Choisissez une idée et menez-la jusqu’au bout."]
  ];
  var ITEMS = [
    "Dans les soirées, je suis en général au centre de l’attention", "-Ce que vivent les autres ne m’intéresse pas vraiment", "J’arrive bien préparé(e)", "-Je stresse facilement", "J’ai un vocabulaire riche",
    "-Je ne suis pas quelqu’un qui parle beaucoup", "Les gens m’intéressent", "-Mes affaires traînent un peu partout", "La plupart du temps, je suis détendu(e)", "-J’ai du mal à comprendre les idées abstraites",
    "Je suis à l’aise en compagnie", "-Il m’arrive de blesser les gens par mes paroles", "Je fais attention aux détails", "-J’ai tendance à m’inquiéter", "J’ai une imagination débordante",
    "-Je reste en retrait", "Je me mets facilement à la place des autres", "-Je mets du désordre dans les choses", "-J’ai rarement le cafard|+", "-Les idées abstraites ne m’intéressent pas",
    "C’est moi qui engage les conversations", "-Les problèmes des autres ne m’intéressent pas", "Je fais mes tâches sans tarder", "-Je suis facilement distrait(e) et perturbé(e)", "J’ai d’excellentes idées",
    "-Je n’ai pas grand-chose à dire", "J’ai le cœur tendre", "-J’oublie souvent de remettre les choses à leur place", "-Je m’énerve facilement", "-Mon imagination n’a rien d’extraordinaire",
    "Lors d’événements, je parle à beaucoup de personnes différentes", "-Je ne m’intéresse pas vraiment aux autres", "L’ordre est important pour moi", "-Mon humeur change beaucoup", "Je comprends vite les choses",
    "-Je n’aime pas attirer l’attention", "Je prends du temps pour les autres", "-Il m’arrive de me dérober à mes obligations", "-J’ai de fréquentes sautes d’humeur", "Il m’arrive d’employer des mots recherchés",
    "Être au centre de l’attention ne me dérange pas", "Je ressens les émotions des autres", "Je travaille en suivant un emploi du temps", "-On m’agace facilement", "Je prends le temps de réfléchir aux choses",
    "-Avec des inconnus, je suis réservé(e)", "Les gens se sentent à l’aise avec moi", "Je suis méticuleux(se) dans mon travail", "-Je me sens souvent triste", "Je fourmille d’idées"
  ];
  /* לכל פריט: תכונה לפי המקום במחזור של חמש, וכיוון */
  var KEYS = ITEMS.map(function (s, i) {
    var t = i % 5, minus = s.charAt(0) === "-", text = s.replace(/^-/, "");
    var plus = /\|\+$/.test(text); text = text.replace(/\|\+$/, "");
    return { t: t, rev: minus && !plus, text: text };
  });
  var LIKERT = ["Pas du tout moi", "Pas vraiment moi", "Entre les deux", "Plutôt moi", "Tout à fait moi"];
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
      box.innerHTML = '<div class="g25-card"><p>Phrase ' + (i + 1) + " sur " + KEYS.length + '</p><div class="g25-bar"><i style="width:' + (i / KEYS.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + k.text + '</p><div class="g25-likert">' + LIKERT.map(function (l, v) { return '<button type="button" data-v="' + (v + 1) + '">' + l + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>Phrase précédente</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-v]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-v"); i++; if (i < KEYS.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var s = score(ans), h = '<div class="g25-card"><h3 tabindex="-1" data-h>Votre profil</h3><p>Le score de chaque trait va de 0 à 100 sur l’échelle du questionnaire lui-même. Ce n’est ni un percentile ni une comparaison avec la population.</p></div>';
      TRAITS.forEach(function (t, k) {
        var v = s[k], txt = v < 40 ? t[2] : v > 60 ? t[4] : t[3];
        h += '<div class="g25-card"><h3>' + t[0] + ": " + v + '</h3><div class="g25-bar"><i style="width:' + v + '%"></i></div><p>' + t[1] + "</p><p>" + txt + "</p>" + (other ? "<p><b>La personne qui a partagé avec vous : " + other[k] + "</b>" + (Math.abs(other[k] - v) <= 12 ? " · Vous vous ressemblez ici." : " · Ici, vous différez : un bon sujet de conversation.") + '</p><div class="g25-bar"><i style="width:' + other[k] + '%;background:#0a7d3f"></i></div>' : "") + "</div>";
      });
      h += '<p><button type="button" class="g25-btn g25-main" data-share>Envoyer à un ami pour comparer</button> <button type="button" class="g25-btn" data-again>Recommencer</button></p><p data-msg role="status"></p>';
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("J’ai fait un test de personnalité. Faites-le aussi et voyez en quoi nous nous ressemblons et différons :", "https://hakelim.com/kelim/chashiva/mivchan-ishiut/fr/?utm_source=share&utm_medium=compare#r=" + s.join("-"), $("[data-msg]", box)); track("ishiut_share"); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; show(true); });
      track("ishiut_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { this.parentNode.hidden = true; show(true); track("ishiut_start"); });
    root.g25 = { keys: KEYS, score: score };
  }

  var map = { rashei: rashei, iq: iq, ishiut: ishiut };
  $$("[data-g25]").forEach(function (el) { var f = map[el.getAttribute("data-g25")]; if (f) f(el); });
})();
