(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function share(text, url, out) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var all = text + "\n" + url;
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { out.textContent = "Copiado. Puede pegarlo en WhatsApp."; }, function () { out.textContent = all; });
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
      count.textContent = all.length ? "Resultados encontrados: " + all.length + (all.length > 150 ? ", se muestran los primeros 150" : "") : "No se encontró nada. Pruebe con menos letras o con una palabra de la definición.";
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
      if (!words.length) res.innerHTML = "<p>No se encontró en el texto ninguna palabra con comillas o apóstrofo hebreos. Pegue un texto que tenga abreviaturas.</p>";
      else res.innerHTML = rows + (miss.length ? "<p>No están en la base: " + esc(miss.join(", ")) + "</p>" : "");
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
    var h = '<svg class="g25-fig" viewBox="0 0 306 306" role="img" aria-label="Cuadrícula de figuras de 3 por 3; falta la casilla de abajo a la derecha">';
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
    { c: matrix(function (r, c) { return { s: S[r], n: c + 1 }; }), w: [{ s: "t", n: 2 }, { s: "s", n: 3 }, { s: "c", n: 3 }, { s: "t", n: 1 }, { s: "t", n: 4 }], e: "Cada fila tiene la misma figura y la cantidad de figuras aumenta: 1, 2, 3." },
    { c: matrix(function (r, c) { return { s: S[(r + c) % 3], f: r === 0 ? 0 : r === 1 ? 1 : 2 }; }), w: [{ s: "s", f: 1 }, { s: "c", f: 2 }, { s: "t", f: 2 }, { s: "s", f: 0 }, { s: "d", f: 2 }], e: "Cada fila y cada columna tiene cada figura una sola vez, y cada fila tiene su propio tono." },
    { c: matrix(function (r, c) { return { a: r * 90 + c * 45 }; }), w: [{ a: 225 }, { a: 315 }, { a: 180 }, { a: 90 }, { a: 0 }], e: "La flecha gira 45 grados en el sentido de las agujas del reloj en cada casilla de la fila. Tercera fila: 180, 225, 270." },
    { c: matrix(function (r, c) { return { s: S[(c + 2 * r) % 3], n: ((r + c) % 3) + 1 }; }), w: [{ s: "s", n: 3 }, { s: "s", n: 1 }, { s: "s", n: 2 }, { s: "t", n: 2 }, { s: "c", n: 3 }], e: "Cada fila y cada columna tiene cada figura una vez y cada cantidad una vez. Falta un círculo, dos veces." },
    { c: matrix(function (r, c) { var a = [[0], [3], [6]][r], b = [[2], [5], [1]][r]; return { seg: c === 0 ? a : c === 1 ? b : a.concat(b) }; }), w: [{ seg: [6] }, { seg: [1] }, { seg: [6, 2] }, { seg: [7, 1] }, { seg: [6, 1, 4] }], e: "La tercera casilla de cada fila reúne los trazos de las dos primeras." },
    { c: matrix(function (r, c) { return { s: ["c", "s", "d"][r], n: r + c + 1 > 5 ? 5 : r + c + 1, f: c }; }), w: [{ s: "d", n: 4, f: 2 }, { s: "d", n: 5, f: 1 }, { s: "s", n: 5, f: 2 }, { s: "d", n: 3, f: 2 }, { s: "c", n: 5, f: 2 }], e: "La figura depende de la fila, el tono depende de la columna, y la cantidad aumenta en uno con cada paso hacia la derecha y hacia abajo: 5 rombos llenos." },
    { c: matrix(function (r, c) { var a = [[0, 3, 4], [6, 7, 1], [0, 2, 4]][r], b = [[0, 5], [1, 4], [2, 3]][r]; var x = a.filter(function (i) { return b.indexOf(i) < 0; }).concat(b.filter(function (i) { return a.indexOf(i) < 0; })); return { seg: c === 0 ? a : c === 1 ? b : x }; }), w: [{ seg: [0, 2, 3, 4] }, { seg: [0, 4] }, { seg: [2] }, { seg: [0, 2, 3] }, { seg: [3, 4] }], e: "En la tercera columna quedan solo los trazos que están en una sola de las dos casillas, no en ambas. El trazo de abajo está en las dos, por eso desaparece." },
    { c: matrix(function (r, c) { return { a: (r * 90 + c * 135) % 360, f: (r + c) % 2 ? 0 : 2 }; }), w: [{ a: 90, f: 0 }, { a: 45, f: 2 }, { a: 135, f: 2 }, { a: 270, f: 2 }, { a: 315, f: 0 }], e: "La flecha gira 135 grados en cada paso y el color se alterna. Respuesta: 90 grados, llena." }
  ];
  M.forEach(function (m) { var last = m.c[8]; if (last.a != null) last.a %= 360; m.c.forEach(function (x) { if (x.a != null) x.a %= 360; }); });

  /* ---------- סדרות, אנלוגיות, סיבוב ---------- */
  var SER = [
    ["3, 6, 12, 24, ?", ["36", "48", "30", "42", "46", "50"], 1, "Cada número se multiplica por 2."],
    ["2, 5, 10, 17, 26, ?", ["35", "36", "37", "39", "34", "41"], 2, "Las diferencias son 3, 5, 7, 9, así que la siguiente es 11."],
    ["81, 27, 9, 3, ?", ["0", "2", "1", "6", "9", "3"], 2, "Se divide entre 3 en cada paso."],
    ["1, 4, 2, 8, 6, 24, 22, ?", ["88", "20", "44", "66", "90", "26"], 0, "Se alterna: multiplicar por 4 y luego restar 2: 22 por 4."],
    ["2, 3, 5, 9, 17, ?", ["31", "33", "34", "26", "29", "35"], 1, "Cada número es el anterior multiplicado por 2, menos 1."],
    ["5, 7, 12, 19, 31, ?", ["43", "48", "50", "52", "46", "62"], 2, "Cada número es la suma de los dos anteriores."]
  ];
  var ANA = [
    ["La llave es a la cerradura lo que la contraseña es a...", ["el teclado", "la cuenta", "la pantalla", "el secreto"], 1, "La llave abre la cerradura y la contraseña abre la cuenta."],
    ["La hora es al minuto lo que el metro es a...", ["el kilómetro", "el peso", "el centímetro", "la longitud"], 2, "La unidad grande frente a una unidad menor del mismo tipo."],
    ["La semilla es al árbol lo que el huevo es a...", ["el nido", "el ave", "la pluma", "la yema"], 1, "De aquello a partir de lo cual algo se desarrolla a aquello en lo que se convierte."],
    ["¿Qué palabra no pertenece al grupo?", ["violín", "guitarra", "flauta", "arpa"], 2, "En la flauta se sopla. Los otros tres producen sonido con cuerdas."],
    ["Todas las flores del jardín son rojas. Algunas plantas del jardín no son rojas. ¿Qué se puede concluir con seguridad?", ["No hay flores en el jardín", "Algunas plantas del jardín no son flores", "Todo lo rojo es una flor", "Algunas flores no son plantas"], 1, "Una planta que no es roja no puede ser una flor del jardín."]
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
      Q.push({ type: "Figuras", q: "¿Qué figura completa la cuadrícula?", fig: gridSvg(m.c), opts: o.map(function (k) { return cellSvg(all[k]); }), keys: o.map(function (k) { return key(all[k]); }), a: o.indexOf(0), e: m.e });
    });
    SER.forEach(function (s) { Q.push({ type: "Números", q: "¿Cuál es el siguiente número de la serie?", fig: '<p class="g25-seq">' + s[0] + "</p>", opts: s[1], a: s[2], e: s[3] }); });
    ANA.forEach(function (s) { Q.push({ type: "Palabras y lógica", q: s[0], fig: "", opts: s[1], a: s[2], e: s[3], two: true }); });
    SHAPES.forEach(function (p, i) {
      var m = mirror(p), right = rot(p, 1 + (i % 3)), all = [right, rot(m, 0), rot(m, 1), rot(m, 2)], o = shuffle(4, 5 + i * 91);
      Q.push({ type: "Visión espacial", q: "¿Qué opción es la misma figura después de girarla, sin voltearla?", fig: polySvg(normPts(p), "La figura original"), opts: o.map(function (k) { return polySvg(all[k]); }), keys: o.map(function (k) { return JSON.stringify(all[k]); }), a: o.indexOf(0), e: "Las otras tres opciones son la imagen en espejo de la figura: las gire como las gire, no coinciden con ella.", two: true });
    });
    return Q;
  }

  function iq(root) {
    var Q = questions(), box = $("[data-box]", root), i = 0, ans = [], t0 = 0;
    function show(focus) {
      var q = Q[i];
      box.innerHTML = '<div class="g25-card"><p>Pregunta ' + (i + 1) + " de " + Q.length + " · " + q.type + '</p><div class="g25-bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + q.q + "</p>" + q.fig + '<div class="g25-opts' + (q.two ? " g25-two" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" data-o="' + k + '" aria-label="Opción ' + (k + 1) + (q.keys ? "" : ": " + esc(o)) + '">' + o + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>Pregunta anterior</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-o]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-o"); i++; if (i < Q.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var by = {}, right = 0;
      Q.forEach(function (q, k) { var t = by[q.type] = by[q.type] || [0, 0]; t[1]++; if (ans[k] === q.a) { t[0]++; right++; } });
      var min = Math.max(1, Math.round((Date.now() - t0) / 60000));
      var level = right >= 21 ? "Excelente. Acertó casi todo, incluso las preguntas difíciles." : right >= 16 ? "Muy bien. Descubrió la mayoría de las reglas." : right >= 10 ? "Bastante bien. Vale la pena practicar algunos tipos de preguntas." : "Es un comienzo. Lea las explicaciones e inténtelo de nuevo en unos días.";
      var h = '<div class="g25-card"><h3 tabindex="-1" data-h>Respuestas correctas: ' + right + " de " + Q.length + "</h3><p>" + level + " Tiempo: unos " + min + " minutos.</p><ul>";
      Object.keys(by).forEach(function (t) { h += "<li>" + t + ": " + by[t][0] + " de " + by[t][1] + '<div class="g25-bar"><i style="width:' + (by[t][0] / by[t][1] * 100) + '%"></i></div></li>'; });
      h += '</ul><p class="g25-note">Esto es una práctica por diversión, no un diagnóstico. No es un coeficiente intelectual: para eso se necesita una prueba estandarizada aplicada por un profesional.</p><p><button type="button" class="g25-btn g25-main" data-share>Compartir el resultado</button> <button type="button" class="g25-btn" data-again>Empezar de nuevo</button></p><p data-msg role="status"></p></div><h3>Explicaciones de todas las preguntas</h3>';
      Q.forEach(function (q, k) {
        var ok = ans[k] === q.a;
        h += '<details class="g25-card"><summary>Pregunta ' + (k + 1) + " · " + q.type + ' · <span class="' + (ok ? "g25-ok" : "g25-no") + '">' + (ok ? "Correcta" : "Incorrecta") + '</span></summary><p class="g25-q">' + q.q + "</p>" + q.fig + '<p>La respuesta correcta:</p><div class="g25-opts"><button type="button" disabled>' + q.opts[q.a] + "</button></div><p>" + q.e + "</p></details>";
      });
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Acerté " + right + " de " + Q.length + " en la prueba. ¿Y usted, cuántas?", "https://hakelim.com/kelim/chashiva/mivchan-iq/es/?utm_source=share&utm_medium=result", $("[data-msg]", box)); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; t0 = Date.now(); show(true); });
      track("iq_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { t0 = Date.now(); this.parentNode.hidden = true; show(true); track("iq_start"); });
    root.g25 = { questions: Q };
  }

  /* ---------- מבחן אישיות: חמש התכונות הגדולות, פריטי IPIP (נחלת הכלל), תרגום שלנו ---------- */
  var TRAITS = [
    ["Extraversión", "La energía que le dan las personas y la actividad.", "Usted se inclina hacia la calma, la escucha y un círculo pequeño. Es una ventaja en trabajos que piden concentración. Antes de un evento grande, reserve tiempo para recargar energías.", "Usted se adapta: disfruta la compañía y también necesita calma. Observe después de qué días queda agotado(a) y después de cuáles queda lleno(a) de energía.", "Las personas le dan energía, usted inicia conversaciones y se siente a gusto en el centro. Recuerde dejar espacio a quienes hablan menos."],
    ["Amabilidad", "Su atención a los demás y su gusto por cooperar.", "Usted es directo(a) y defiende sus intereses. Es útil al negociar. Fíjese en cómo recibe la otra persona lo que usted dice.", "Usted sabe ceder y también mantenerse firme. Decida de antemano cuándo hacer una cosa o la otra.", "Usted es cálido(a) y atento(a) a las emociones. Cuide de no decir que sí cuando piensa que no."],
    ["Responsabilidad", "El orden, la constancia y terminar lo que se empieza.", "Usted es flexible y espontáneo(a). Para que nada se le pase, ponga un recordatorio y un lugar fijo para sus cosas.", "Usted es organizado(a) cuando hace falta. Una lista corta de tres cosas al día fortalecerá su constancia.", "Usted planifica, cuida los detalles y termina lo que hace. Permítase no querer que todo salga perfecto."],
    ["Estabilidad emocional", "Su facilidad para mantener la calma bajo presión.", "Usted siente las cosas con intensidad y se preocupa. Dormir, moverse y conversar con alguien cercano ayudan. Si esto le pesa en el día a día, hable con un profesional.", "La presión a veces le afecta. Identifique qué la provoca y qué le calma.", "Usted mantiene la calma en la mayoría de las situaciones. Recuerde que quienes le rodean tal vez se preocupen más: vale la pena preguntar."],
    ["Apertura", "La curiosidad, la imaginación y el interés por las ideas nuevas.", "Usted es práctico(a) y prefiere lo conocido y probado. Eso evita errores. Una vez al mes, pruebe algo nuevo.", "Usted combina lo nuevo y lo habitual según el caso.", "Le atraen las ideas, la imaginación y el pensamiento abstracto. Elija una idea y llévela hasta el final."]
  ];
  var ITEMS = [
    "En las fiestas suelo ser el centro de atención", "-Lo que viven los demás no me interesa mucho", "Llego bien preparado(a)", "-Me estreso con facilidad", "Tengo un vocabulario amplio",
    "-No soy alguien que hable mucho", "Me interesan las personas", "-Dejo mis cosas tiradas por todas partes", "La mayor parte del tiempo estoy relajado(a)", "-Me cuesta entender las ideas abstractas",
    "Me siento a gusto en compañía", "-A veces hiero a las personas con mis palabras", "Presto atención a los detalles", "-Tiendo a preocuparme", "Tengo una imaginación muy viva",
    "-Me quedo en segundo plano", "Me pongo fácilmente en el lugar de los demás", "-Desordeno las cosas", "-Rara vez me siento decaído(a)|+", "-Las ideas abstractas no me interesan",
    "Soy yo quien inicia las conversaciones", "-Los problemas de los demás no me interesan", "Hago mis tareas sin demora", "-Me distraigo y me altero con facilidad", "Tengo excelentes ideas",
    "-No tengo mucho que decir", "Tengo un corazón tierno", "-Suelo olvidar poner las cosas en su lugar", "-Me enojo con facilidad", "-Mi imaginación no tiene nada de extraordinario",
    "En los eventos hablo con muchas personas distintas", "-No me interesan mucho los demás", "El orden es importante para mí", "-Mi estado de ánimo cambia mucho", "Entiendo las cosas rápidamente",
    "-No me gusta llamar la atención", "Dedico tiempo a los demás", "-A veces eludo mis obligaciones", "-Tengo cambios de humor frecuentes", "A veces uso palabras poco comunes",
    "No me molesta ser el centro de atención", "Siento las emociones de los demás", "Trabajo siguiendo un horario", "-Me irrito con facilidad", "Me tomo tiempo para reflexionar sobre las cosas",
    "-Con desconocidos soy reservado(a)", "Las personas se sienten a gusto conmigo", "Soy meticuloso(a) en mi trabajo", "-A menudo me siento triste", "Estoy lleno(a) de ideas"
  ];
  /* לכל פריט: תכונה לפי המקום במחזור של חמש, וכיוון */
  var KEYS = ITEMS.map(function (s, i) {
    var t = i % 5, minus = s.charAt(0) === "-", text = s.replace(/^-/, "");
    var plus = /\|\+$/.test(text); text = text.replace(/\|\+$/, "");
    return { t: t, rev: minus && !plus, text: text };
  });
  var LIKERT = ["Nada como yo", "Poco como yo", "Ni sí ni no", "Bastante como yo", "Totalmente como yo"];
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
      var s = score(ans), h = '<div class="g25-card"><h3 tabindex="-1" data-h>Su perfil</h3><p>La puntuación de cada rasgo va de 0 a 100 en la escala del propio cuestionario. No es un percentil ni una comparación con la población.</p></div>';
      TRAITS.forEach(function (t, k) {
        var v = s[k], txt = v < 40 ? t[2] : v > 60 ? t[4] : t[3];
        h += '<div class="g25-card"><h3>' + t[0] + ": " + v + '</h3><div class="g25-bar"><i style="width:' + v + '%"></i></div><p>' + t[1] + "</p><p>" + txt + "</p>" + (other ? "<p><b>La persona que compartió con usted: " + other[k] + "</b>" + (Math.abs(other[k] - v) <= 12 ? " · Aquí se parecen." : " · Aquí son distintos: un buen tema de conversación.") + '</p><div class="g25-bar"><i style="width:' + other[k] + '%;background:#0a7d3f"></i></div>' : "") + "</div>";
      });
      h += '<p><button type="button" class="g25-btn g25-main" data-share>Enviar a un amigo para comparar</button> <button type="button" class="g25-btn" data-again>Empezar de nuevo</button></p><p data-msg role="status"></p>';
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Hice una prueba de personalidad. Hágala también y vea en qué nos parecemos y en qué somos distintos:", "https://hakelim.com/kelim/chashiva/mivchan-ishiut/es/?utm_source=share&utm_medium=compare#r=" + s.join("-"), $("[data-msg]", box)); track("ishiut_share"); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; show(true); });
      track("ishiut_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { this.parentNode.hidden = true; show(true); track("ishiut_start"); });
    root.g25 = { keys: KEYS, score: score };
  }

  var map = { rashei: rashei, iq: iq, ishiut: ishiut };
  $$("[data-g25]").forEach(function (el) { var f = map[el.getAttribute("data-g25")]; if (f) f(el); });
})();
